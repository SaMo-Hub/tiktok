"""Rires de « Le cadeau vide » partie 1 (18/12/2026, règle de Sacha : tout rire = clone de sa voix, jamais synthétique).
Prises Qwen (client.generer, voix « sacha ») décalées en hauteur (demi_tons −4…+4, tempo inchangé) et superposées en décalé.
Usage : ../../outils/python/.venv/bin/python outils/rires_cv1.py → episodes/a34-cadeau-vide-p1/rires-foule.wav (8 voix), rires-gaspard.wav (4 voix),
out/t4/cv1/rires.mp3 (écoute). Un wav = 48 kHz stéréo ; `feuille.py` les pose avec le bruitage « fichier »."""
import subprocess, sys
from pathlib import Path
import numpy as np
RACINE = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(RACINE / "outils/voix"))
import client  # noqa: E402
D = Path("episodes/a34-cadeau-vide-p1"); SR = 48000
TEXTES = ["Ha ha ha !", "Hahaha !", "Ha ha ha ha ha !", "Ha ! Ha !", "Hahahaha !"]
res = client.generer(TEXTES, cache=D / ".voix-max", voix="sacha")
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
        a = int(SR * r.uniform(0, etal)); pan = r.uniform(-0.85, 0.85)
        gl, gd = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        m = min(len(x), out.shape[1] - a)
        out[0, a:a + m] += x[:m] * gl; out[1, a:a + m] += x[:m] * gd
    out /= max(1.0, np.abs(out).max() / 0.9)
    return out
def ecrit(x, chemin):
    subprocess.run(["ffmpeg", "-y", "-nostdin", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", str(chemin)], input=x.T.astype(np.float32).tobytes(), check=True)
F, G = foule(8, 5, 0.9), foule(4, 9, 0.35)
ecrit(F, D / "rires-foule.wav"); ecrit(G, D / "rires-gaspard.wav")
ecrit(np.concatenate([F, np.zeros((2, SR // 2)), G], axis=1), Path("/tmp/rires.wav"))
subprocess.run(["ffmpeg", "-y", "-nostdin", "-loglevel", "error", "-i", "/tmp/rires.wav", "-b:a", "192k", "out/t4/cv1/rires.mp3"], check=True)
print("OK", F.shape[1] / SR, G.shape[1] / SR)
