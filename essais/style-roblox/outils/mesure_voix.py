"""Compare les lignes de deux épisodes par locuteur : F0 médian (demi-tons), centroïde spectral, MFCC moyens.
Usage (venv .venv-qwen-tts) : python outils/mesure_voix.py <ep_ref> <ep_test> [json_sortie]"""
import json, sys
import numpy as np, librosa, soundfile as sf
def feats(ep):
    x, sr = sf.read(f"{ep}/voix.wav"); x = x if x.ndim == 1 else x.mean(1)
    x = librosa.resample(x.astype(np.float32), orig_sr=sr, target_sr=16000); sr = 16000
    L = json.load(open(f"{ep}/lignes.json")); out = []
    for i, l in enumerate(L):
        y = x[int(l["debut"] * sr): int(l["fin"] * sr)]
        if len(y) < sr * 0.4: continue
        f0, vo, _ = librosa.pyin(y, fmin=70, fmax=500, sr=sr, frame_length=1024)
        f0 = f0[~np.isnan(f0)]
        if len(f0) < 5: continue
        S = np.abs(librosa.stft(y, n_fft=1024)); cen = librosa.feature.spectral_centroid(S=S, sr=sr)[0]
        rms = librosa.feature.rms(S=S, frame_length=1024)[0]; cen = cen[rms > 0.3 * rms.max()]
        mf = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=13)[1:].mean(1)
        out.append(dict(ligne=i, qui=l["qui"], texte=l["texte"][:40], f0=float(np.median(f0)), cen=float(cen.mean()), mfcc=mf.tolist()))
    return out
ref, test = feats(sys.argv[1]), feats(sys.argv[2])
res = {}
for qui in sorted({t["qui"] for t in test}):
    R = [r for r in ref if r["qui"] == qui]; T = [t for t in test if t["qui"] == qui]
    if not R: print(qui, "pas de référence dans", sys.argv[1]); continue
    mf0 = np.median([r["f0"] for r in R]); mce = np.mean([r["cen"] for r in R]); mmf = np.mean([r["mfcc"] for r in R], 0)
    sd_mf = np.mean([np.linalg.norm(np.array(r["mfcc"]) - mmf) for r in R]) + 1e-6
    print(f"== {qui} : réf F0 {mf0:.0f} Hz, centroïde {mce:.0f} Hz ({len(R)} lignes) ; test {len(T)} lignes")
    rows = []
    for t in T:
        dst = 12 * np.log2(t["f0"] / mf0); dc = t["cen"] / mce - 1; dm = np.linalg.norm(np.array(t["mfcc"]) - mmf) / sd_mf
        score = abs(dst) / 1.0 + abs(dc) * 10 + dm
        rows.append((score, t["ligne"], t["f0"], dst, t["cen"], dc, dm, t["texte"]))
    for r in sorted(rows, reverse=True): print(f"  l{r[1]:>2} score {r[0]:.2f}  F0 {r[2]:.0f} Hz ({r[3]:+.1f} dt)  cen {r[4]:.0f} ({r[5]*100:+.0f} %)  mfcc {r[6]:.2f}  {r[7]}")
    res[qui] = dict(f0=mf0, cen=mce, lignes=[dict(ligne=r[1], score=r[0], f0=r[2], cen=r[4], dm=r[6]) for r in rows])
if len(sys.argv) > 3: json.dump(res, open(sys.argv[3], "w"), indent=1)
