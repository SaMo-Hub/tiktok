"""Refait les prises de la voix commune d'un épisode qui s'écartent de celles d'un épisode de référence (même locuteurs).
Usage (venv .venv-qwen-tts) : python outils/revoix.py <ep_ref> <ep> [--seuil-q 0.75] [--essais 3] [--mesure-seule]
Pour chaque voix (sacha, nina, mere…) : F0 médian, centroïde spectral et MFCC des prises brutes (.voix-max/<clé>.wav) ; score d'une
prise = |écart de F0 en demi-tons| + 10 × |écart relatif du centroïde| + distance MFCC / dispersion ; référence = les prises de ep_ref
(ou `voix/<nom>/reference.wav` s'il n'y en a pas). Les lignes de ep au score trop haut sont refaites (essais prises, on garde la
meilleure, la prise actuelle comptant comme candidate) ; leurs .mp3/.json sont supprimés pour que l'alignement les refasse."""
import argparse, fcntl, gc, json, sys, time
from pathlib import Path
import numpy as np, librosa, soundfile as sf
RACINE = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(RACINE / "outils/voix")); import client
FMAX = {"sacha": 330, "nina": 550, "mere": 420, "come": 380}
def carac(w, sr, voix):
    w = np.asarray(w, np.float32)
    if sr != 16000: w = librosa.resample(w, orig_sr=sr, target_sr=16000)
    f0, _, _ = librosa.pyin(w, fmin=70, fmax=FMAX.get(voix, 450), sr=16000, frame_length=1024); f0 = f0[~np.isnan(f0)]
    S = np.abs(librosa.stft(w, n_fft=1024)); cen = librosa.feature.spectral_centroid(S=S, sr=16000)[0]
    rms = librosa.feature.rms(S=S, frame_length=1024)[0]; cen = cen[rms > 0.3 * rms.max()]
    return dict(f0=float(np.median(f0)) if len(f0) > 5 else float("nan"), cen=float(cen.mean()), mf=librosa.feature.mfcc(y=w, sr=16000, n_mfcc=13)[1:].mean(1))
def stats(cs):
    m = np.mean([c["mf"] for c in cs], 0)
    sd = float(np.mean([np.linalg.norm(c["mf"] - m) for c in cs])) + 1e-6 if len(cs) > 1 else 6.0
    return dict(f0=float(np.nanmedian([c["f0"] for c in cs])), cen=float(np.mean([c["cen"] for c in cs])), mf=m, sd=sd)
def score(c, R):
    if np.isnan(c["f0"]): return 99.0
    return abs(12 * np.log2(c["f0"] / R["f0"])) + 10 * abs(c["cen"] / R["cen"] - 1) + np.linalg.norm(c["mf"] - R["mf"]) / R["sd"]
def lignes_voix(ep):
    sc = json.load(open(f"{ep}/script.json")); com = sc.get("voix_commune", {})
    out = []
    for i, (qui, texte, *_) in enumerate(sc["lignes"]):
        if qui in com:
            v = com[qui]; v = v["voix"] if isinstance(v, dict) else v
            out.append((i, qui, v, texte.strip(), client.cle(texte.strip(), v)))
    return out
if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("ref"); ap.add_argument("ep"); ap.add_argument("--seuil-q", type=float, default=0.75)
    ap.add_argument("--essais", type=int, default=3); ap.add_argument("--mesure-seule", action="store_true"); a = ap.parse_args()
    ref, ep = Path(a.ref), Path(a.ep)
    def prises(e):
        d = {}
        for i, qui, v, t, k in lignes_voix(e):
            f = e / ".voix-max" / f"{k}.wav"
            if f.exists(): w, sr = sf.read(f); d.setdefault(v, []).append((i, t, carac(w, sr, v)))
        return d
    P1, P2 = prises(ref), prises(ep); rapport = {}; a_refaire = []
    for v, L2 in P2.items():
        if v in P1: R = stats([c for _, _, c in P1[v]]); propres = [score(c, R) for _, _, c in P1[v]]; src = f"{len(P1[v])} prises de {ref.name}"
        else:
            w, sr = sf.read(RACINE / "voix" / v / "reference.wav"); R = stats([carac(w, sr, v)]); propres = []; src = "reference.wav"
        sc = sorted([(score(c, R), i, t, c) for i, t, c in L2], reverse=True)
        seuil = float(np.quantile(propres, a.seuil_q)) if propres else 3.0
        print(f"== {v} : réf F0 {R['f0']:.0f} Hz, centroïde {R['cen']:.0f} Hz ({src}) ; seuil {seuil:.2f} (scores propres de la réf : médiane {np.median(propres) if propres else float('nan'):.2f})")
        for s, i, t, c in sc: print(f"  l{i:>2} {s:5.2f}  F0 {c['f0']:.0f}  cen {c['cen']:.0f}  {t[:44]}{'   <- à refaire' if s > seuil else ''}")
        rapport[v] = dict(ref=dict(f0=R["f0"], cen=R["cen"]), avant={i: round(s, 2) for s, i, _, _ in sc}, seuil=seuil)
        a_refaire += [(v, i, t, R, seuil) for s, i, t, c in sc if s > seuil]
    if a.mesure_seule or not a_refaire: json.dump(rapport, open("/tmp/revoix.json", "w")); sys.exit()
    import torch
    from qwen_tts import Qwen3TTSModel
    with open(Path.home() / ".tiktok-voix.lock", "w") as lk:
        fcntl.flock(lk, fcntl.LOCK_EX)
        device = "mps" if torch.backends.mps.is_available() else "cpu"
        model = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map=device, dtype=torch.float16)
        invites = {}
        for v in {x[0] for x in a_refaire}:
            rf = RACINE / "voix" / v; invites[v] = model.create_voice_clone_prompt(ref_audio=str(rf / "reference.wav"), ref_text=(rf / "reference.txt").read_text(encoding="utf-8").strip())
        for v, i, texte, R, seuil in a_refaire:
            k = client.cle(texte, v); cur = ep / ".voix-max" / f"{k}.wav"
            rg = json.loads((RACINE / "voix" / v / "reglages.json").read_text()) if (RACINE / "voix" / v / "reglages.json").exists() else {}
            prevu = len(texte) / (rg.get("cars_par_s") or 14.5)
            w0, sr0 = sf.read(cur); best = (score(carac(w0, sr0, v), R), w0, sr0, "actuelle")
            for n in range(a.essais):
                wavs, sr = model.generate_voice_clone(text=texte, language="French", voice_clone_prompt=invites[v], max_new_tokens=int((prevu * 1.8 + 4) * 12))
                w = np.asarray(wavs[0], np.float32); d = len(w) / sr
                if device == "mps": torch.mps.empty_cache()
                gc.collect()
                if not (0.55 * prevu <= d <= 1.6 * prevu + 2): print(f"  l{i} essai {n + 1} : durée {d:.1f} s hors bornes"); continue
                s = score(carac(w, sr, v), R); print(f"  l{i} essai {n + 1} : score {s:.2f} ({d:.1f} s)")
                if s < best[0]: best = (s, w, sr, f"essai {n + 1}")
                if s < seuil * 0.6: break
            print(f"  -> l{i} ({v}) garde la prise « {best[3]} » score {best[0]:.2f}"); rapport[v].setdefault("apres", {})[i] = round(best[0], 2)
            if best[3] != "actuelle":
                sf.write(cur, best[1], best[2])
                for ext in (".mp3", ".json"): (ep / ".voix-max" / f"{k}{ext}").unlink(missing_ok=True)
    json.dump(rapport, open("/tmp/revoix.json", "w"))
