"""Zoom sur un état : zoom.py NN etat sortie.png x0 y0 x1 y1 z"""
import sys
from lib import *
nn, et, out = sys.argv[1:4]; x0, y0, x1, y1 = map(int, sys.argv[4:8]); z = float(sys.argv[8])
a = rendre(open(f"{ICI}/etats/oeil-{nn}-{et}.svg").read(), z, "#f2d9cc")
Image.fromarray((a[..., :3] * 255).astype("uint8")).crop((int(x0 * z), int(y0 * z), int(x1 * z), int(y1 * z))).save(out)
