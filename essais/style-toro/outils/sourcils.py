"""Relève le sourcil (première tache sombre au-dessus de l'œil) des deux côtés d'une référence recadrée.
usage: sourcils.py <image> [ymin=120] [ymax=400] [seuil=95]"""
import sys
import numpy as np
from PIL import Image
im = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float).mean(axis=2)
ymin = int(sys.argv[2]) if len(sys.argv) > 2 else 120
ymax = int(sys.argv[3]) if len(sys.argv) > 3 else 400
t = float(sys.argv[4]) if len(sys.argv) > 4 else 95
for nom, xs in (('g', range(150, 500, 20)), ('d', range(524, 880, 20))):
    s = []
    for x in xs:
        col = im[ymin:ymax, x] < t
        idx = np.where(col)[0]
        if len(idx) == 0: continue
        a = idx[0]; b = a
        while b + 1 < len(col) and col[b + 1]: b += 1
        if b - a > 45: continue
        s.append(f'{x}:{a + ymin}-{b + ymin}')
    print(nom, ' '.join(s))
