"""Rires de « La boule à neige » v3 (19/12/2026) avec la voix de Sacha (règle de l'espace : jamais de rire synthétique).
Usage : ../../outils/python/.venv/bin/python outils/rires_v06.py → episodes/v06-boule-neige-p1/rires/{ho-ho-ho,foule-charbon}.wav (48 kHz mono)."""
import subprocess, sys
from pathlib import Path
import numpy as np
from scipy.io import wavfile
RACINE = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(RACINE / "outils/voix")); sys.path.insert(0, str(Path(__file__).resolve().parent))
import client  # noqa: E402
from voix_episode import decaler, SR  # noqa: E402
EP = Path(__file__).resolve().parents[1] / "episodes/v06-boule-neige-p1"
TEXTES = ["Ho ho ho !", "Hô hô hô !", "Ho, ho, ho !", "Ha ha ha ha !", "Hahaha !", "Ha ha ha !", "Hé hé hé !", "Ha ha ha ha ha !"]
res = client.generer(TEXTES, cache=EP / ".voix-max", voix="sacha")
def charge(mp3):
    raw = subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-i", str(mp3), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()
def pose(x, d): return decaler(x, d)
def ecris(nom, y):
    y = y / max(1e-6, np.abs(y).max()) * 0.9
    wavfile.write(EP / "rires" / nom, SR, (y * 32767).astype(np.int16))
# Père Noël : « Ho ho ho ! » grave (−5 demi-tons), bref et chaleureux
ho = pose(charge(res["Hô hô hô !"][0]), -5)
ecris("ho-ho-ho.wav", ho)
# foule : plusieurs prises, plusieurs hauteurs, décalées
couches = [("Ha ha ha ha !", -3, 0.00, 1.0), ("Hahaha !", 0, 0.12, 0.9), ("Ha ha ha ha !", 3, 0.05, 0.85), ("Hé hé hé !", 5, 0.2, 0.7), ("Hahaha !", -1, 0.3, 0.8), ("Hé hé hé !", 2, 0.4, 0.75), ("Hahaha !", -4, 0.55, 0.7), ("Ha ha ha ha !", 4, 0.65, 0.6), ("Hahaha !", 6, 0.8, 0.5)]
L = int(3.6 * SR); out = np.zeros(L)
for t, d, off, g in couches:
    x = pose(charge(res[t][0]), d) * g; i = int(off * SR); n = min(len(x), L - i); out[i:i + n] += x[:n]
fo = int(0.5 * SR); out[-fo:] *= np.linspace(1, 0, fo) ** 2
ecris("foule-charbon.wav", out)
print("ho", len(ho) / SR, "foule", L / SR)
