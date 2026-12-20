"""Indices de « voix robotique » sur des prises brutes (.voix-max/<clé>.wav, 24 kHz) : planéité spectrale (voisé), part d'énergie
> 8 kHz, écart-type de F0 (demi-tons) et jitter (variation image à image de F0, demi-tons). Usage (venv qwen) :
python outils/robotique.py <ep>:<voix> … | ref:<voix>  (ex. episodes/v01-mur-eau:nina ref:nina episodes/v03-mur-eau-p2:mere)"""
import sys, json
from pathlib import Path
import numpy as np, librosa, soundfile as sf
sys.path.insert(0, "outils"); from revoix import lignes_voix, client, RACINE, FMAX
def idx(w, sr, voix):
    w = np.asarray(w, np.float32); 
    if w.ndim > 1: w = w.mean(1)
    S = np.abs(librosa.stft(w, n_fft=1024)); rms = librosa.feature.rms(S=S, frame_length=1024)[0]; ok = rms > 0.3 * rms.max()
    fl = librosa.feature.spectral_flatness(S=S)[0][ok].mean()
    P = S ** 2; fr = librosa.fft_frequencies(sr=sr, n_fft=1024); hf = P[fr > 8000].sum() / P.sum()
    f0, vo, _ = librosa.pyin(w, fmin=70, fmax=FMAX.get(voix, 450), sr=sr, frame_length=1024); g = f0[~np.isnan(f0)]
    st = 12 * np.log2(g / np.median(g)) if len(g) > 8 else np.array([0.0, 0.0])
    return fl, hf * 100, float(np.std(st)), float(np.median(np.abs(np.diff(st)))) if len(st) > 2 else 0.0
print(f"{'source':34s} {'planéité':>9s} {'>8k %':>7s} {'σF0 dt':>7s} {'jitter':>7s}")
for a in sys.argv[1:]:
    ep, v = a.split(":")
    if ep == "ref":
        w, sr = sf.read(RACINE / "voix" / v / "reference.wav"); r = [("reference.wav", idx(w, sr, v))]
    else:
        r = []
        for i, qui, vv, t, k in lignes_voix(Path(ep)):
            f = Path(ep) / ".voix-max" / f"{k}.wav"
            if vv == v and f.exists(): w, sr = sf.read(f); r.append((f"{Path(ep).name[:6]} l{i} {t[:18]}", idx(w, sr, v)))
    for n, (fl, hf, sd, jt) in r: print(f"{n:34s} {fl:9.4f} {hf:7.2f} {sd:7.2f} {jt:7.2f}")
    if len(r) > 1:
        m = np.mean([x for _, x in r], 0); print(f"{'  moyenne ' + a:34s} {m[0]:9.4f} {m[1]:7.2f} {m[2]:7.2f} {m[3]:7.2f}")
