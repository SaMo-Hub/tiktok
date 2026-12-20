"""Bruitages synthétisés du pilote (aucun fichier externe, aucun droit).

Usage : pipeline/.venv… ou outils/python/.venv/bin/python pipeline/bruitages.py <dossier de sortie>
Écrit <nom>.wav (44,1 kHz mono, crête -3 dB) pour chaque son listé dans remotion/src/episodes/crush/plan.ts.
"""
import sys
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, lfilter

SR = 44100
rng = np.random.default_rng(7)


def t(d):
    return np.arange(int(d * SR)) / SR


def env(d, a=0.005, tau=0.2):
    x = t(d)
    return np.minimum(1, x / a) * np.exp(-x / tau)


def filtre(x, f, kind="low", o=2):
    b, a = butter(o, np.array(f) / (SR / 2), btype=kind)
    return lfilter(b, a, x)


def balayage(f0, f1, d):
    f = np.geomspace(f0, f1, int(d * SR))
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


def cloche(f, d, tau):
    x = t(d)
    s = sum(a * np.sin(2 * np.pi * f * k * x) * np.exp(-x / (tau / k ** 0.5)) for k, a in ((1, 1), (2.76, 0.4), (5.4, 0.2), (8.9, 0.1)))
    return s * np.minimum(1, x / 0.003)


def bruit(d):
    return rng.standard_normal(int(d * SR))


def sons():
    S = {}
    S["pop"] = balayage(500, 1300, 0.09) * env(0.09, 0.002, 0.03)
    S["plus"] = np.concatenate([cloche(1047, 0.12, 0.08), cloche(1568, 0.35, 0.15)])
    S["moins"] = np.concatenate([filtre(np.sign(np.sin(2 * np.pi * 523 * t(0.14))), 2500) * env(0.14, 0.003, 0.1),
                                 filtre(np.sign(np.sin(2 * np.pi * 349 * t(0.3))), 2000) * env(0.3, 0.003, 0.15)]) * 0.5
    S["ding"] = cloche(1760, 1.4, 0.5)
    w = filtre(bruit(0.6), [400, 3500], "band") * np.sin(np.pi * t(0.6) / 0.6) ** 2
    S["whoosh"] = w
    S["boum"] = balayage(130, 40, 0.5) * env(0.5, 0.002, 0.15) + filtre(bruit(0.5), 300) * env(0.5, 0.001, 0.04) * 0.6
    cr = filtre(bruit(0.7), 1500, "high") * env(0.7, 0.001, 0.05)
    for k in (0.08, 0.17, 0.3):
        i = int(k * SR)
        cr[i:i + 2000] += filtre(bruit(2000 / SR), 1200, "high") * env(2000 / SR, 0.0005, 0.01) * 0.8
    S["craque"] = cr + balayage(90, 35, 0.7) * env(0.7, 0.003, 0.3) * 0.8
    g = filtre(np.cumsum(bruit(7)) * 0.02, 180) + filtre(bruit(7), 90) * 0.5
    x = t(7)
    S["grondement"] = g * np.minimum(1, x / 1.2) * np.clip((7 - x) / 2.5, 0, 1) * (1 + 0.3 * np.sin(2 * np.pi * 3 * x))
    th = lambda: balayage(80, 45, 0.18) * env(0.18, 0.003, 0.06)
    c = np.zeros(int(0.7 * SR))
    c[:len(th())] += th()
    i = int(0.2 * SR)
    c[i:i + len(th())] += th() * 0.7
    S["coeur"] = c
    S["clic"] = filtre(bruit(0.02), 2000, "high") * env(0.02, 0.0005, 0.004)
    x = t(0.9)
    S["vibre"] = filtre(np.sign(np.sin(2 * np.pi * 160 * x)), 600) * ((x % 0.3) < 0.18) * 0.6
    x = t(7)
    S["helico"] = filtre(bruit(7), 400) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 11 * x))) * np.minimum(1, x / 2) * np.clip((7 - x) / 2, 0, 1)
    r = np.zeros(int(1.6 * SR))
    for v in range(9):
        f0 = rng.uniform(170, 330)
        d = rng.uniform(0.9, 1.4)
        x = t(d)
        saw = 2 * ((f0 * x) % 1) - 1
        voix = filtre(saw, [500, 1400], "band") * (0.5 + 0.5 * np.sin(2 * np.pi * rng.uniform(4.5, 6.5) * x)) ** 2 * np.exp(-x / 0.8)
        o = int(rng.uniform(0, 0.3) * SR)
        r[o:o + len(voix)] += voix[: len(r) - o]
    S["rire"] = r
    S["tic"] = cloche(1900, 0.12, 0.02)
    x = t(0.7)
    f = 500 + 700 * np.sin(np.pi * x / 0.7)
    S["glisse"] = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * x / 0.7) * 0.7
    x = t(7)
    S["souffle"] = filtre(bruit(7), [200, 900], "band") * (0.6 + 0.4 * np.sin(2 * np.pi * 0.25 * x)) * np.minimum(1, x / 1.5) * np.clip((7 - x) / 2, 0, 1)
    return S


def main():
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    for nom, s in sons().items():
        s = s / (np.abs(s).max() + 1e-9) * 0.7
        wavfile.write(out / f"{nom}.wav", SR, (s * 32767).astype(np.int16))
        print(nom, f"{len(s) / SR:.2f} s")


if __name__ == "__main__":
    main()
