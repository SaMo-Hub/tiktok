"""Bande son du test animé « Le dos » : pose les voix (coupées aux pauses voulues), mesure l'énergie, synthétise les bruitages, mixe.
Usage : ../../outils/python/.venv/bin/python episodes/a57-dos/test-anime/son.py  → son.wav + public/../src/t4/EssaiDouxAnimeSon.json"""
import json
import subprocess
from pathlib import Path

import numpy as np
from scipy.signal import butter, sosfilt

ICI = Path(__file__).resolve().parent
ESSAI = ICI.parents[2]
SR, FIN = 48000, 14.9
P = json.loads((ICI / "prises.json").read_text())
# clip, début et fin dans la prise (s), instant dans l'extrait (s) du début du morceau
POSE = [("n1", 0.0, 0.86, 0.55), ("n1", 0.94, 1.46, 1.66), ("n1", 1.46, 9, 2.74), ("n2", 0.0, 0.63, 4.82), ("n2", 0.63, 9, 5.82),
        ("n3", 0.0, 9, 7.62), ("d1", 0.0, 0.5, 10.36), ("d1", 0.62, 1.2, 11.24), ("d1", 1.26, 2.0, 12.76), ("d1", 2.14, 9, 13.86)]
rng = np.random.default_rng(3)


def lire(f):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), "-ar", str(SR), "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).copy()


N = int(FIN * SR)
voix, mots = np.zeros(N), []
rms = {}
for c, a, b, t in POSE:
    x = lire(ICI / "voix" / P[c]["fichier"])
    rms.setdefault(P[c]["voix"], []).append(np.sqrt(np.mean(x[np.abs(x) > 0.02] ** 2)))
    s = x[int(a * SR):int(min(b * SR, len(x)))]
    n = int(0.012 * SR)
    s[:n] *= np.linspace(0, 1, n)
    s[-n:] *= np.linspace(1, 0, n)
    s = s * (0.14 / rms[P[c]["voix"]][0])
    i = int(t * SR)
    voix[i:i + len(s)] += s[:max(0, N - i)]
    mots += [{"clip": c, "mot": m["text"], "t0": round(m["start"] - a + t, 3), "t1": round(m["end"] - a + t, 3)} for m in P[c]["mots"] if m["start"] >= a - 0.01 and m["end"] <= b + 0.02]
h = SR // 100
e = np.array([np.sqrt(np.mean(voix[max(0, i * h - h):i * h + h] ** 2)) for i in range(N // h)])
e = np.convolve(e, [0.2, 0.6, 0.2], "same")
e = np.clip(e / np.percentile(e[e > 0.01], 85), 0, 1)
(ESSAI / "src/t4/EssaiDouxAnimeSon.json").write_text(json.dumps({"fin": FIN, "mots": mots, "energie": "".join(chr(48 + int(round(v * 9))) for v in e)}, ensure_ascii=False))


def filtre(x, lo, hi):
    return sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x)


fx = np.zeros(N)


def poser(x, t, g):
    i = int(t * SR)
    x = x[:max(0, N - i)]
    fx[i:i + len(x)] += x * g


def souffle(d, lo, hi, pic=0.5, p=2.0):
    n = int(d * SR)
    u = np.linspace(0, 1, n)
    env = np.where(u < pic, (u / pic) ** p, ((1 - u) / (1 - pic)) ** p)
    x = filtre(rng.standard_normal(n), lo, hi)
    return x / np.abs(x).max() * env


def pas(grave=1.0):
    n = int(0.12 * SR)
    u = np.arange(n) / SR
    x = np.sin(2 * np.pi * 95 * grave * u * (1 - u * 2)) * np.exp(-u * 45) + 0.6 * filtre(rng.standard_normal(n), 900, 4200) * np.exp(-u * 90)
    return x / np.abs(x).max()


def canne():
    n = int(0.35 * SR)
    u = np.arange(n) / SR
    x = sum(a * np.sin(2 * np.pi * f * u) * np.exp(-u * d) for f, a, d in [(1870, 1, 38), (3110, 0.6, 55), (640, 0.9, 40), (190, 0.8, 30)]) + 0.8 * filtre(rng.standard_normal(n), 1500, 8000) * np.exp(-u * 160)
    return x / np.abs(x).max()


T = json.loads((ICI / "temps.json").read_text())  # écrit à la main : mêmes instants que EssaiDouxAnime.tsx
for t, k, g in T["pas"]:
    poser(pas(k), t, 0.16 * g)
for t, g in T["canne"]:
    poser(canne(), t, 0.2 * g)
for t, d, lo, hi, pic, g in T["souffles"]:
    poser(souffle(d, lo, hi, pic), t, g)
amb = filtre(rng.standard_normal(N), 180, 1400)
amb = amb / np.abs(amb).max() * 0.012 * np.interp(np.arange(N) / SR, [0, 12.9, 13.5, FIN], [1, 1, 0.15, 0.15])
mix = np.tanh((voix + fx * 0.6 + amb) * 1.05)
mix = np.pad(mix, (0, 0))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", "loudnorm=I=-15:TP=-1.5", "-ar", str(SR), str(ICI / "son.wav")], input=mix.astype(np.float32).tobytes(), check=True)
print([(m["mot"], m["t0"], m["t1"]) for m in mots])
