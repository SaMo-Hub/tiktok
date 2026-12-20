"""Contrôle de calage : la référence en gris, nos contours par-dessus
(magenta = bord de nos formes, vert = bord de nos zones sombres).
usage: contours.py <sortie.jpg> <taille> <colonnes> <x0> <y0> <x1> <y1> perso:expr ..."""
import sys, os, json
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
ICI = os.path.dirname(os.path.abspath(__file__)); RAC = os.path.join(ICI, '..')
sys.path.insert(0, ICI)
import persos as P
out = sys.argv[1]; T = int(sys.argv[2]); C = int(sys.argv[3]); x0, y0, x1, y1 = map(int, sys.argv[4:8]); items = sys.argv[8:]
z = T / (x1 - x0); H = int((y1 - y0) * z)
R = (len(items) + C - 1) // C
sh = Image.new('RGB', (C * T, R * H))
for i, it in enumerate(items):
    p, e = it.split(':')
    E = P.PERSOS[p]['expressions'][e]
    ref = Image.open(os.path.join(RAC, 'ref', 'visages', (E.get('ref') or f'{p}-{e}-01') + '.png'))
    if os.environ.get('COULEUR'):
        rgb = np.asarray(ref.convert('RGB')).astype(float)
    else:
        g = np.asarray(ref.convert('L')).astype(float) * 0.55 + 90
        rgb = np.stack([g, g, g], axis=2)
    v = np.asarray(Image.open(os.path.join(RAC, 'visages', p, f'{e}.png')).convert('RGBA')).astype(float)
    a = v[..., 3] > 127
    dark = a & (v[..., :3].mean(axis=2) < 90)
    for m, col in ((a, (255, 0, 255)), (dark, (0, 230, 0))):
        edge = m ^ ndimage.binary_erosion(m, iterations=2)
        rgb[edge] = col
    im = Image.fromarray(rgb.clip(0, 255).astype(np.uint8)).crop((x0, y0, x1, y1)).resize((T, H), Image.LANCZOS)
    d = ImageDraw.Draw(im)
    for gg in range(0, 1025, 50):
        col = (255, 60, 60) if gg % 100 == 0 else (60, 160, 255)
        if x0 < gg < x1: d.line([(gg - x0) * z, 0, (gg - x0) * z, 6], fill=col, width=2)
        if y0 < gg < y1: d.line([0, (gg - y0) * z, 6, (gg - y0) * z], fill=col, width=2)
    d.rectangle([0, 0, 8 * len(it), 11], fill='black'); d.text((1, 0), it, fill='yellow')
    sh.paste(im, ((i % C) * T, (i // C) * H))
sh.save(out, quality=88)
