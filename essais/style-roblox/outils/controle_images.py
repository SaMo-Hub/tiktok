#!/usr/bin/env python3
# Contrôle d'un rendu : images noires et images « corrompues » (très différentes de leurs deux voisines, qui se ressemblent).
#   ../../outils/python/.venv/bin/python outils/controle_images.py <video.mp4> [--ignorer t0-t1,...]
import subprocess, sys
import numpy as np
v = sys.argv[1]
ign = []
if "--ignorer" in sys.argv:
    for z in sys.argv[sys.argv.index("--ignorer") + 1].split(","):
        a, b = z.split("-"); ign.append((float(a), float(b)))
W, H = 72, 128
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", v, "-vf", f"scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "gray", "-"], capture_output=True).stdout
F = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)
n = len(F); t = np.arange(n) / 30.0
m = F.mean(axis=(1, 2))
noires = [i for i in range(n) if m[i] < 3 and not any(a <= t[i] <= b for a, b in ign)]
# normalisation de luminosité (flashs voulus ignorés)
N = F / (F.mean(axis=(1, 2), keepdims=True) + 1)
d = lambda a, b: float(np.abs(N[a] - N[b]).mean())
susp = []
for i in range(1, n - 1):
    a, b, c = d(i, i - 1), d(i, i + 1), d(i - 1, i + 1)
    if a > 0.25 and b > 0.25 and c < 0.35 * min(a, b):
        susp.append((i, round(t[i], 2), round(a, 3), round(b, 3), round(c, 3)))
print(f"{n} images, {n / 30:.2f} s")
print("noires :", [(i, round(t[i], 2)) for i in noires] or "aucune")
print("suspectes :", susp or "aucune")
