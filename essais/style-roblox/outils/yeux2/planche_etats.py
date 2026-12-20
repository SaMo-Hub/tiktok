"""Planche des états d'un œil (ou de plusieurs). Usage : planche_etats.py sortie.png NN [NN…]"""
import sys
from lib import *
from PIL import ImageDraw
from expressions import ETATS
out, nns = sys.argv[1], sys.argv[2:]
z = 0.75; x0, y0, x1, y1 = 30, 70, 560, 370
w, h = int((x1 - x0) * z), int((y1 - y0) * z)
noms = list(ETATS)
pl = Image.new("RGB", (w * 6, h * 3 * len(nns) + 4), (60, 60, 60))
for j, nn in enumerate(nns):
    for i, nom in enumerate(noms):
        a = rendre(open(f"{ICI}/etats/oeil-{nn}-{nom}.svg").read(), z, "#f2d9cc")
        im = Image.fromarray((a[..., :3] * 255).astype("uint8")).crop((int(x0 * z), int(y0 * z), int(x1 * z), int(y1 * z)))
        ImageDraw.Draw(im).text((5, h - 14), f"{nn} {nom}", fill=(90, 40, 40))
        pl.paste(im, ((i % 6) * w, (j * 3 + i // 6) * h))
pl.save(out)
