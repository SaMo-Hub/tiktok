"""Détecteur de sauts image à image (bras, tête ou objet qui change d'un coup à l'intérieur d'un plan).

Usage (depuis essais/style-roblox) :
  ../../outils/python/.venv-qwen-tts/bin/python outils/sauts.py <video.mp4>
Puis regarder chaque suspect en triplet (image d'avant, image suspecte, image d'après) :
  ../../outils/python/.venv-qwen-tts/bin/python outils/triplets.py <video.mp4> <sortie.jpg> <n1,n2,…>

Méthode : vidéo réduite à 135 × 240 en gris, bande des sous-titres masquée (58-78 % de la hauteur), différence avec
l'image précédente découpée en 12 × 9 blocs ; suspect = bloc le plus changé > 3 fois la médiane des 12 images voisines
(hors coupe franche, différence moyenne > 18), ou image isolée (très différente de ses deux voisines qui se ressemblent).
Une coupe nette entre deux plans différents est normale ; un faux raccord (même caméra de part et d'autre) ne l'est pas.
"""
import subprocess
import sys

import numpy as np

W, H = 135, 240
p = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", sys.argv[1], "-vf", f"scale={W}:{H},format=gray",
                    "-f", "rawvideo", "-"], capture_output=True)
f = np.frombuffer(p.stdout, np.uint8).reshape(-1, H, W).astype(np.float32)
f[:, int(H * 0.58):int(H * 0.78), :] = 0
n = len(f)
d, b, s = np.zeros(n), np.zeros(n), np.zeros(n)
for i in range(1, n):
    a = np.abs(f[i] - f[i - 1])
    d[i] = a.mean()
    b[i] = a[:H // 12 * 12, :W // 9 * 9].reshape(12, H // 12, 9, W // 9).mean(axis=(1, 3)).max()
for i in range(1, n - 1):
    s[i] = np.abs(f[i + 1] - f[i - 1]).mean()
res = []
for i in range(2, n - 1):
    lo, hi = max(1, i - 6), min(n, i + 7)
    med = np.median(np.concatenate([b[lo:i], b[i + 1:hi]])) + 1
    r = b[i] / med
    glitch = d[i] > 4 and d[i + 1] > 4 and s[i] < 0.5 * min(d[i], d[i + 1])
    if (r > 3 and b[i] > 8 and d[i] <= 18) or glitch:
        res.append((i, i / 30, d[i], b[i], r, "IMAGE ISOLÉE" if glitch else ""))
for x in res:
    print("%5d %7.2fs d=%5.1f bloc=%5.1f r=%4.1f %s" % x)
print(len(res), "suspects /", n)
