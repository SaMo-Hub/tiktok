"""Refait les prises de Nina et de la mère (jamais le narrateur) quand elles sonnent « robotiques » : prise trop silencieuse (gain
de calage énorme : la mère +16 dB, Nina +6 dB contre +4 en partie 1 → souffle, métal), aigus parasites (> 8 kHz), F0 plat, éloignée
de Nina en partie 1. Score (bas = mieux) = ressemblance (revoix.score) + 1,5 × excès d'aigus (> 1 %) + 2 × manque de F0 (σ < 2 dt)
+ 0,35 × gain de calage au-delà de 3 dB. Candidates : prise actuelle + `--essais` nouvelles ; on garde la meilleure ; .mp3/.json supprimés.
Usage (venv qwen) : python outils/revoix2.py <ep_ref> <ep> [--essais 3] [--mesure-seule]"""
import argparse, fcntl, gc, json, sys
from pathlib import Path
import numpy as np, librosa, soundfile as sf
sys.path.insert(0, "outils")
from revoix import carac, stats, score, lignes_voix, client, RACINE, FMAX
sys.path.insert(0, str(RACINE / "outils/voix"))
def sonie(x16k):
    from scipy.signal import lfilter
    x = librosa.resample(np.asarray(x16k, np.float32), orig_sr=24000, target_sr=48000); SR = 48000
    y = lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, 0.73248077421585], x)
    y = lfilter([1.0, -2.0, 1.0], [1, -1.99004745483398, 0.99007225036621], y); n = int(0.4 * SR); h = n // 4
    b = np.array([np.mean(y[i:i + n] ** 2) for i in range(0, max(1, len(y) - n), h)]) + 1e-12
    b = b[10 * np.log10(b) > -50] if np.any(10 * np.log10(b) > -50) else b
    return float(10 * np.log10(np.mean(b)))
def extra(w, sr, voix):
    w = np.asarray(w, np.float32); S = np.abs(librosa.stft(w, n_fft=1024)); P = S ** 2; fr = librosa.fft_frequencies(sr=sr, n_fft=1024)
    hf = P[fr > 8000].sum() / P.sum() * 100
    f0, _, _ = librosa.pyin(w, fmin=70, fmax=FMAX.get(voix, 450), sr=sr, frame_length=1024); g = f0[~np.isnan(f0)]
    sd = float(np.std(12 * np.log2(g / np.median(g)))) if len(g) > 8 else 0.0
    return hf, sd
def note(w, sr, voix, R, narr_son):
    c = carac(w, sr, voix); hf, sd = extra(w, sr, voix); gain = narr_son - sonie(w)
    return score(c, R) + 1.5 * max(0, hf - 1.0) + 2 * max(0, 2.0 - sd) + 0.35 * max(0, gain - 3), dict(hf=hf, sd=sd, gain=gain, f0=c["f0"])
if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("ref"); ap.add_argument("ep"); ap.add_argument("--essais", type=int, default=3); ap.add_argument("--mesure-seule", action="store_true"); a = ap.parse_args()
    ref, ep = Path(a.ref), Path(a.ep)
    def lis(e, v):
        out = []
        for i, q, vv, t, k in lignes_voix(e):
            f = e / ".voix-max" / f"{k}.wav"
            if vv == v and f.exists(): w, sr = sf.read(f); out.append((i, t, k, w, sr))
        return out
    narr = [sonie(w) for _, _, _, w, _ in lis(ep, "sacha")]; narr_son = float(np.median(narr)); print(f"sonie médiane du narrateur (brut) : {narr_son:.1f}")
    plan = []
    for v in ("nina", "mere"):
        P1 = lis(ref, v); P2 = lis(ep, v)
        if P1: R = stats([carac(w, sr, v) for _, _, _, w, sr in P1])
        else: w, sr = sf.read(RACINE / "voix" / v / "reference.wav"); R = stats([carac(w, sr, v)])
        print(f"== {v} : réf F0 {R['f0']:.0f} Hz, centroïde {R['cen']:.0f}")
        for i, t, k, w, sr in P2:
            s, d = note(w, sr, v, R, narr_son); print(f"  l{i:>2} avant : score {s:5.2f}  gain de calage {d['gain']:+.1f} dB  >8k {d['hf']:.2f} %  σF0 {d['sd']:.2f}  {t[:36]}")
            plan.append((v, i, t, k, R, s, d))
    if a.mesure_seule: sys.exit()
    import torch
    from qwen_tts import Qwen3TTSModel
    res = []
    with open(Path.home() / ".tiktok-voix.lock", "w") as lk:
        fcntl.flock(lk, fcntl.LOCK_EX)
        device = "mps" if torch.backends.mps.is_available() else "cpu"
        model = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map=device, dtype=torch.float16)
        inv = {}
        for v in ("nina", "mere"):
            rf = RACINE / "voix" / v; inv[v] = model.create_voice_clone_prompt(ref_audio=str(rf / "reference.wav"), ref_text=(rf / "reference.txt").read_text(encoding="utf-8").strip())
        for v, i, texte, k, R, s0, d0 in plan:
            cur = ep / ".voix-max" / f"{k}.wav"; w0, sr0 = sf.read(cur); best = (s0, w0, sr0, "actuelle", d0)
            rg = json.loads((RACINE / "voix" / v / "reglages.json").read_text()) if (RACINE / "voix" / v / "reglages.json").exists() else {}
            from synthese import debit_reference
            prevu = len(texte) / (rg.get("cars_par_s") or debit_reference(RACINE / "voix" / v))
            for n in range(a.essais):
                wavs, sr = model.generate_voice_clone(text=texte, language="French", voice_clone_prompt=inv[v], max_new_tokens=int((prevu * 1.8 + 4) * 12))
                w = np.asarray(wavs[0], np.float32); d = len(w) / sr
                if device == "mps": torch.mps.empty_cache()
                gc.collect()
                if not (0.55 * prevu <= d <= 1.6 * prevu + 2): print(f"  l{i} essai {n + 1} : durée {d:.1f} s hors bornes"); continue
                s, dd = note(w, sr, v, R, narr_son); print(f"  l{i} essai {n + 1} : score {s:5.2f}  gain {dd['gain']:+.1f} dB  >8k {dd['hf']:.2f} %  σF0 {dd['sd']:.2f}  ({d:.1f} s)")
                if s < best[0]: best = (s, w, sr, f"essai {n + 1}", dd)
            print(f"  -> l{i} ({v}) : « {best[3]} » score {best[0]:.2f} gain {best[4]['gain']:+.1f} dB")
            res.append(dict(voix=v, ligne=i, avant=round(s0, 2), apres=round(best[0], 2), choix=best[3], gain_avant=round(d0["gain"], 1), gain_apres=round(best[4]["gain"], 1)))
            if best[3] != "actuelle":
                sf.write(cur, best[1], best[2])
                for ext in (".mp3", ".json"): (ep / ".voix-max" / f"{k}{ext}").unlink(missing_ok=True)
    json.dump(res, open("/tmp/p2v/revoix2.json", "w"), indent=1)
