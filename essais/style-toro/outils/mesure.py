"""Relève, colonne par colonne, les bords des zones sombres (et claires) d'une référence recadrée.
usage: mesure.py <image> <x0> <y0> <x1> <y1> [pas=10] [seuil_sombre=80] [seuil_clair=225]
Imprime pour chaque x : segments sombres (S y0-y1) et clairs (C y0-y1)."""
import sys
import numpy as np
from PIL import Image
im = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)
x0, y0, x1, y1 = map(int, sys.argv[2:6])
pas = int(sys.argv[6]) if len(sys.argv) > 6 else 10
ts = float(sys.argv[7]) if len(sys.argv) > 7 else 80
tc = float(sys.argv[8]) if len(sys.argv) > 8 else 225
lum = im.mean(axis=2)
def runs(col, m):
    r = []; s = None
    for i, v in enumerate(m):
        if v and s is None: s = i
        if not v and s is not None:
            if i - s >= 2: r.append((s + y0, i - 1 + y0))
            s = None
    if s is not None: r.append((s + y0, len(m) - 1 + y0))
    return r
for x in range(x0, x1 + 1, pas):
    col = lum[y0:y1, x]
    sd = runs(col, col < ts); cl = runs(col, col > tc)
    print(f'x{x}: S ' + ' '.join(f'{a}-{b}' for a, b in sd) + ' | C ' + ' '.join(f'{a}-{b}' for a, b in cl))
