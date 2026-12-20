"""Bruitages propres à « Le Système » partie 1 (a37) : buzzer d'échec, bzzt électrique d'ERREUR, bourdonnement de mouche, roucoulement de pigeon, CLANG de l'épée,
onde grave de l'impact, épée qui rebondit. Synthèse numpy/scipy (aucune voix). Usage : ../../outils/python/.venv/bin/python outils/sfx_a37.py
→ episodes/a37-systeme-p1/sfx/*.wav (48 kHz stéréo, crête −3 dBFS) ; `feuille.py` les pose avec le bruitage « fichier »."""
import os
import numpy as np
from scipy import signal
from scipy.io import wavfile
SR = 48000
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "episodes", "a37-systeme-p1", "sfx")
os.makedirs(D, exist_ok=True)
r = np.random.default_rng(37)
def t(d): return np.arange(int(SR * d)) / SR
def ecrit(nom, x):
    x = np.asarray(x, dtype=np.float64)
    x = x / (np.abs(x).max() + 1e-9) * 0.7
    st = np.stack([x, x], 1).astype(np.float32)
    wavfile.write(os.path.join(D, nom), SR, st)
def lp(x, f): return signal.sosfilt(signal.butter(2, f, "low", fs=SR, output="sos"), x)
def hp(x, f): return signal.sosfilt(signal.butter(2, f, "high", fs=SR, output="sos"), x)
def env(n, a=0.004, rel=0.05):
    e = np.ones(n); na, nr = int(SR * a), int(SR * rel)
    e[:na] = np.linspace(0, 1, na); e[-nr:] = np.linspace(1, 0, nr); return e
# buzzer : deux « beuh » graves carrés (quête échouée)
def buzz(f, d):
    x = t(d); s = np.sign(np.sin(2 * np.pi * f * x)) * 0.6 + np.sin(2 * np.pi * f * 2 * x) * 0.2
    return lp(s, 1800) * env(len(x), 0.004, 0.04)
z = np.zeros(int(SR * 0.06)); ecrit("buzzer.wav", np.concatenate([buzz(130, 0.26), z, buzz(98, 0.4)]))
# bzzt électrique : scie 100 Hz hachée + bruit, 0,45 s, avec trémolo irrégulier
x = t(0.45); saw = signal.sawtooth(2 * np.pi * 100 * x) * 0.5 + signal.sawtooth(2 * np.pi * 150 * x) * 0.3
hach = (np.sin(2 * np.pi * 38 * x + 4 * np.sin(2 * np.pi * 9 * x)) > -0.2).astype(float)
b = hp(r.standard_normal(len(x)), 1500) * 0.5 * hach
ecrit("bzzt.wav", (saw * hach * 0.8 + b) * np.exp(-x * 3.5) * env(len(x), 0.002, 0.06))
# mouche : buzz 190 Hz modulé, 1,0 s, volume qui monte et passe d'un côté à l'autre (mono ici), arrêt net
x = t(1.0); f = 190 + 35 * np.sin(2 * np.pi * 2.3 * x) + 12 * np.sin(2 * np.pi * 7 * x)
ph = 2 * np.pi * np.cumsum(f) / SR; m = 1 + 0.5 * np.sin(2 * np.pi * 70 * x)
s = (signal.sawtooth(ph) * 0.5 + np.sin(2 * ph) * 0.3) * m
s = hp(lp(s, 3200), 120) * (0.3 + 0.7 * np.abs(np.sin(2 * np.pi * 1.1 * x))) * env(len(x), 0.05, 0.004)
ecrit("mouche.wav", s)
# roucoulement de pigeon : trois « rou » graves qui montent et descendent, souffle
x = t(0.95); sig = np.zeros_like(x)
for k, (t0, f0) in enumerate([(0.0, 340), (0.3, 380), (0.62, 330)]):
    n = int(SR * 0.28); xx = np.arange(n) / SR
    f = f0 * (1 + 0.25 * np.sin(np.pi * xx / 0.28)); ph = 2 * np.pi * np.cumsum(f) / SR
    v = (np.sin(ph) + 0.4 * np.sin(2 * ph) + 0.15 * np.sin(3 * ph)) * np.sin(np.pi * xx / 0.28) ** 1.5
    a = int(SR * t0); sig[a:a + n] += v[:len(sig) - a]
ecrit("pigeon.wav", lp(sig, 2200) + 0.04 * lp(r.standard_normal(len(x)), 900))
# CLANG : coup métallique (modes inharmoniques), 1,8 s
def clang(f0, d, dur=1.8):
    x = t(dur); s = np.zeros_like(x)
    for i, (k, g, tau) in enumerate([(1.0, 1.0, 0.55), (2.76, 0.8, 0.42), (5.4, 0.6, 0.3), (8.93, 0.45, 0.22), (13.3, 0.3, 0.14), (1.58, 0.5, 0.6)]):
        s += g * np.sin(2 * np.pi * f0 * k * x + r.uniform(0, 6)) * np.exp(-x / (tau * d))
    n = hp(r.standard_normal(len(x)), 2500) * np.exp(-x / 0.012) * 1.2
    return (s + n) * env(len(x), 0.001, 0.2)
ecrit("clang.wav", clang(620, 1.0))
ecrit("clang_rebond.wav", clang(540, 0.55, 1.1))
# onde grave d'impact : sinus qui descend 90 → 38 Hz + coup sourd
x = t(1.1); f = 38 + 55 * np.exp(-x * 7); ph = 2 * np.pi * np.cumsum(f) / SR
ecrit("onde_grave.wav", (np.sin(ph) * np.exp(-x * 3.2) + 0.5 * lp(r.standard_normal(len(x)), 220) * np.exp(-x * 18)) * env(len(x), 0.002, 0.1))
# bruit de morsure (tac) très sec
x = t(0.12); ecrit("tac.wav", hp(r.standard_normal(len(x)), 800) * np.exp(-x * 55) + np.sin(2 * np.pi * 900 * x) * np.exp(-x * 80) * 0.5)
print("OK", sorted(os.listdir(D)))
