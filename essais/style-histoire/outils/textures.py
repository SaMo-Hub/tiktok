"""Textures précalculées (une fois) : grain de peinture et papier de carte.

Usage : ../../outils/python/.venv/bin/python outils/textures.py
"""
import os
import numpy as np
from scipy.ndimage import gaussian_filter
import zlib, struct

ICI = os.path.dirname(os.path.abspath(__file__))
SORTIE = os.path.join(ICI, "..", "public", "tex")
rng = np.random.default_rng(7)

def png(nom, rgba):
    h, w, _ = rgba.shape
    brut = b"".join(b"\x00" + rgba[y].tobytes() for y in range(h))
    def bloc(t, d):
        return struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d) & 0xffffffff)
    data = b"\x89PNG\r\n\x1a\n" + bloc(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 6, 0, 0, 0)) \
        + bloc(b"IDAT", zlib.compress(brut, 9)) + bloc(b"IEND", b"")
    with open(os.path.join(SORTIE, nom), "wb") as f:
        f.write(data)

def bruit(h, w, echelles):
    total = np.zeros((h, w))
    for sigma, poids in echelles:
        total += gaussian_filter(rng.standard_normal((h, w)), sigma) * poids * sigma
    total -= total.mean()
    return total / (np.abs(total).max() + 1e-9)

H, W = 1080, 1920
# 1) grain de peinture : taches douces + grain fin, gris neutre, à poser en « overlay »
g = bruit(H, W, [(1.0, 0.25), (6, 0.35), (40, 0.6)])
v = np.clip(128 + g * 60, 0, 255).astype(np.uint8)
png("grain.png", np.dstack([v, v, v, np.full_like(v, 255)]))
# 2) papier de carte : marbrures lentes, fibres, bords plus sombres
p = bruit(H, W, [(2, 0.2), (25, 0.5), (120, 1.0)])
yy, xx = np.mgrid[0:H, 0:W]
vign = ((xx / W - 0.5) ** 2 + (yy / H - 0.5) ** 2)
p = p - vign * 0.9
v = np.clip(140 + p * 70, 0, 255).astype(np.uint8)
png("papier.png", np.dstack([v, v, v, np.full_like(v, 255)]))
print("ok")
