"""Rires de la foule de « La main vide » (a54, plans 46-47, règle de Sacha : tout rire = clone de sa voix, jamais synthétique).
Prises Qwen (client.generer, voix « sacha ») décalées en hauteur (−4…+4 demi-tons) et superposées en décalé : le costaud puis les gradins.
Usage : ../../outils/python/.venv/bin/python outils/rires_a54.py → episodes/a54-main-vide/sons/rire-{homme,foule-a,foule-b}.wav."""
import subprocess, sys
from pathlib import Path
import numpy as np
RACINE = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(RACINE / "outils/voix"))
import client  # noqa: E402
D = Path("episodes/a54-main-vide/sons"); SR = 48000
TEXTES = ["Ha ha ha !", "Hahaha…", "Ha ha !", "Hahahahaha !", "Ha ! Ha ! Ha !"]
res = client.generer(TEXTES, cache=D / ".voix-rires", voix="sacha")
def charge(mp3, demi):
    f = 2 ** (demi / 12)
    flt = f"asetrate={SR}*{f:.5f},aresample={SR},atempo={1 / f:.5f}"
    raw = subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-i", str(mp3), "-ac", "1", "-ar", str(SR), "-af", flt, "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).astype(np.float64)
    return x / (np.abs(x).max() + 1e-9)
def foule(n, graine, etal):
    r = np.random.default_rng(graine)
    out = np.zeros((2, int(SR * (etal + 2.6))))
    for i in range(n):
        mp3 = res[TEXTES[int(r.integers(0, len(TEXTES)))]][0]
        x = charge(mp3, float(r.uniform(-4, 4))) * r.uniform(0.5, 1.0)
        a = int(SR * r.uniform(0, etal)); pan = r.uniform(-0.8, 0.8)
        gl, gd = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        m = min(len(x), out.shape[1] - a)
        out[0, a:a + m] += x[:m] * gl; out[1, a:a + m] += x[:m] * gd
    out /= max(1.0, np.abs(out).max() / 0.9)
    return out
def ecrire(nom, F):
    subprocess.run(["ffmpeg", "-y", "-nostdin", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", str(D / nom)], input=F.T.astype(np.float32).tobytes(), check=True)
    print(nom, F.shape[1] / SR)
h = charge(res["Ha ha ha !"][0], -3.0) * 0.9   # le costaud : une seule voix, grave
ecrire("rire-homme.wav", np.stack([h, h]))
ecrire("rire-foule-a.wav", foule(14, 54, 0.45))
ecrire("rire-foule-b.wav", foule(12, 7, 0.6))
