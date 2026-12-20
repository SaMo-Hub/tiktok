"""Musique originale du pilote, synthétisée (aucun échantillon, aucun droit), calée sur la timeline du film.

Usage : outils/python/.venv/bin/python pipeline/musique.py <sortie.wav> <duree_s>
Sections (secondes absolues, crossfade 2 s) :
  0–191.8     pop légère (do majeur, 96 bpm) : piano électrique, basse, batterie douce, arpèges
  191.8–282.5 même couleur, plus d'énergie (chapitre de la gloire)
  282.5–456.5 mélancolique (la mineur), sans batterie, notes de piano espacées
  456.5–532.4 tension (ré mineur) : bourdon grave, basse pulsée, tic de charleston ; coupée pendant l'avalanche
  532.4–593   résolution chaude (ré majeur), pad + piano
Le niveau est ajusté ensuite par ffmpeg (loudnorm) ~20 dB sous la voix.
"""
import sys

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, lfilter

SR = 44100
BPM = 96
BEAT = 60 / BPM
rng = np.random.default_rng(3)


def hz(m):
    return 440 * 2 ** ((m - 69) / 12)


def lp(x, f, o=2):
    b, a = butter(o, f / (SR / 2))
    return lfilter(b, a, x)


def hp(x, f, o=2):
    b, a = butter(o, f / (SR / 2), btype="high")
    return lfilter(b, a, x)


def tt(d):
    return np.arange(int(d * SR)) / SR


def ep(f, d, v=1.0):
    x = tt(d)
    s = np.sin(2 * np.pi * f * x) + 0.45 * np.sin(2 * np.pi * 2 * f * x) * np.exp(-x / 0.3) + 0.15 * np.sin(2 * np.pi * 3 * f * x) * np.exp(-x / 0.15)
    return v * s * np.minimum(1, x / 0.006) * np.exp(-x / 1.1) * np.clip((d - x) / 0.05, 0, 1)


def pad(f, d, v=1.0):
    x = tt(d)
    s = sum(2 * ((f * k * x + rng.random()) % 1) - 1 for k in (0.997, 1.0, 1.004))
    s = lp(s, min(2400, f * 5))
    return v * s / 3 * np.minimum(1, x / 0.6) * np.clip((d - x) / 0.8, 0, 1)


def pluck(f, d, v=1.0):
    n = int(SR / f)
    buf = rng.uniform(-1, 1, n)
    out = np.zeros(int(d * SR))
    for i in range(len(out)):
        out[i] = buf[i % n]
        buf[i % n] = 0.5 * (buf[i % n] + buf[(i + 1) % n]) * 0.996
    return v * out


def basse(f, d, v=1.0):
    x = tt(d)
    return v * (np.sin(2 * np.pi * f * x) + 0.25 * np.sin(4 * np.pi * f * x)) * np.minimum(1, x / 0.01) * np.exp(-x / 0.6) * np.clip((d - x) / 0.03, 0, 1)


def kick():
    x = tt(0.35)
    f = 45 + 80 * np.exp(-x / 0.03)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x / 0.12)


def hat(v=0.3):
    return v * hp(rng.standard_normal(int(0.04 * SR)), 7000) * np.exp(-tt(0.04) / 0.01)


def snare():
    x = tt(0.2)
    return 0.6 * hp(rng.standard_normal(len(x)), 1500) * np.exp(-x / 0.05) + 0.3 * np.sin(2 * np.pi * 190 * x) * np.exp(-x / 0.04)


def poser(piste, son, t, gain=1.0):
    i = int(t * SR)
    if i >= len(piste) or i < 0:
        return
    n = min(len(son), len(piste) - i)
    piste[i:i + n] += son[:n] * gain


# accords : (fondamentale MIDI, intervalles)
MAJ, MIN = (0, 4, 7), (0, 3, 7)
POP_A = [(60, MAJ), (57, MIN), (53, MAJ), (55, MAJ)]  # C Am F G
POP_B = [(53, MAJ), (55, MAJ), (52, MIN), (57, MIN)]  # F G Em Am
MELA = [(57, MIN), (53, MAJ), (48, MAJ), (55, MAJ)]  # Am F C G
CHAUD = [(62, MAJ), (59, MIN), (55, MAJ), (57, MAJ)]  # D Bm G A


def section_pop(piste, t0, t1, grille, energie):
    mesure = 4 * BEAT
    n = int((t1 - t0) / mesure) + 1
    for b in range(n):
        tb = t0 + b * mesure
        if tb >= t1:
            break
        r, iv = grille[b % 4]
        for k in iv:
            poser(piste, ep(hz(r + k), mesure * 0.95, 0.16), tb)
        poser(piste, basse(hz(r - 24), BEAT * 1.9, 0.5), tb)
        poser(piste, basse(hz(r - 24), BEAT * 1.9, 0.4), tb + 2 * BEAT)
        for s in range(8 if energie > 0.5 else 4):
            pas = BEAT / 2 if energie > 0.5 else BEAT
            note = r + 12 + iv[s % 3] + (12 if s % 4 == 3 else 0)
            poser(piste, pluck(hz(note), 0.5, 0.12 * energie), tb + s * pas)
        for q in range(4):
            if q in (0, 2):
                poser(piste, kick(), tb + q * BEAT, 0.35 * energie)
            if q in (1, 3) and energie > 0.6:
                poser(piste, snare(), tb + q * BEAT, 0.12)
            poser(piste, hat(0.06), tb + q * BEAT + BEAT / 2)


def section_mela(piste, t0, t1):
    mesure = 8 * BEAT
    for b in range(int((t1 - t0) / mesure) + 1):
        tb = t0 + b * mesure
        if tb >= t1:
            break
        r, iv = MELA[b % 4]
        for k in iv:
            poser(piste, pad(hz(r + k), mesure, 0.10), tb)
        poser(piste, basse(hz(r - 24), mesure, 0.3), tb)
        for s, d in enumerate((0, 1.5, 3, 5, 6.5)):
            if rng.random() < 0.8:
                poser(piste, ep(hz(r + 12 + iv[s % 3] + (12 if s == 3 else 0)), 2.5, 0.12), tb + d * BEAT)


def section_tension(piste, t0, t1, silence):
    x0 = int(t0 * SR)
    d = t1 - t0
    x = tt(d)
    bourdon = (np.sin(2 * np.pi * hz(38) * x) + 0.5 * np.sin(2 * np.pi * hz(50) * x + 0.3)) * 0.18
    aigu = lp(sum(2 * ((hz(74) * k * x) % 1) - 1 for k in (0.998, 1.003)), 1800) * 0.03 * (0.6 + 0.4 * np.sin(2 * np.pi * 0.1 * x))
    s = bourdon + aigu
    pulse = BEAT / 2
    for k in range(int(d / pulse)):
        ta = t0 + k * pulse
        poser(piste, basse(hz(26 + (3 if (k // 16) % 2 else 0)), pulse * 0.8, 0.25), ta)
        if k % 2 == 1:
            poser(piste, hat(0.08), ta)
    n = min(len(s), len(piste) - x0)
    piste[x0:x0 + n] += s[:n]
    # trou pendant l'avalanche
    a, b = int(silence[0] * SR), int(silence[1] * SR)
    rampe = np.ones(b - a)
    m = int(0.4 * SR)
    rampe[:m] = np.linspace(1, 0, m)
    rampe[m:-int(2 * SR)] = 0
    rampe[-int(2 * SR):] = np.linspace(0, 1, int(2 * SR))
    piste[a:b] *= rampe


def section_chaud(piste, t0, t1):
    mesure = 4 * BEAT * 1.25
    for b in range(int((t1 - t0) / mesure) + 1):
        tb = t0 + b * mesure
        if tb >= t1:
            break
        r, iv = CHAUD[b % 4]
        for k in iv:
            poser(piste, pad(hz(r + k - 12), mesure * 1.05, 0.09), tb)
        poser(piste, basse(hz(r - 24), mesure, 0.3), tb)
        for s, d in enumerate((0, 1, 2, 3)):
            poser(piste, ep(hz(r + 12 + iv[(s + b) % 3]), 1.8, 0.13), tb + d * BEAT * 1.25)


def main():
    sortie, duree = sys.argv[1], float(sys.argv[2])
    # bornes des sections (facultatif) : fin pop, fin gloire, fin mélancolie, fin tension
    # et coupure pendant l'avalanche (début, fin) : 8 nombres en tout, sinon les temps du pilote v1
    b1, b2, b3, b4, c1, c2 = [float(v) for v in sys.argv[3:9]] if len(sys.argv) >= 9 else (191.8, 282.5, 456.5, 532.4, 467.2, 482.0)
    N = int(duree * SR)
    parts = []
    def piste():
        return np.zeros(N)
    A = piste(); section_pop(A, 0, b1 + 2, POP_A, 0.55)
    B = piste(); section_pop(B, b1 - 2, b2 + 2, POP_B, 0.9)
    C = piste(); section_mela(C, b2 - 2, b3 + 2)
    D = piste(); section_tension(D, b3 - 2, b4 + 2, (c1, c2))
    E = piste(); section_chaud(E, b4 - 2, duree)
    def fen(a, b, fondu=2.0):
        x = np.arange(N) / SR
        return np.clip((x - a) / fondu + 1, 0, 1) * np.clip((b - x) / fondu + 1, 0, 1)
    mix = A * fen(-5, b1) + B * fen(b1, b2) + C * fen(b2, b3) + D * fen(b3, b4) + E * fen(b4, duree + 5)
    # fondu final
    x = np.arange(N) / SR
    mix *= np.clip((duree - x) / 3, 0, 1)
    mix = mix / (np.abs(mix).max() + 1e-9) * 0.8
    wavfile.write(sortie, SR, (mix * 32767).astype(np.int16))
    print(sortie, f"{duree:.1f} s")


if __name__ == "__main__":
    main()
