#!/usr/bin/env python3
"""Planche d'images de TestEpee (ou de toute séquence) : `python3 outils/planche_epee.py <dossier> <sortie.jpg> [colonnes] [largeur] [--ref img.jpg …]`.
Les images du dossier sont prises dans l'ordre numérique ; `--ref` ajoute des images de référence en fin de planche."""
import sys, glob, re
from PIL import Image
a = sys.argv[1:]
refs = []
if "--ref" in a:
    i = a.index("--ref"); refs = a[i + 1:]; a = a[:i]
dos, out = a[0], a[1]
cols = int(a[2]) if len(a) > 2 else 5
w = int(a[3]) if len(a) > 3 else 300
fs = sorted(glob.glob(dos + "/*.jp*g") + glob.glob(dos + "/*.png"), key=lambda f: int(re.findall(r"(\d+)\.\w+$", f)[0]))
ims = [Image.open(f).convert("RGB") for f in fs] + [Image.open(f).convert("RGB") for f in refs]
h = round(w * 16 / 9)
rows = (len(ims) + cols - 1) // cols
P = Image.new("RGB", (cols * w, rows * h), (10, 10, 12))
for k, im in enumerate(ims):
    im = im.resize((w, round(im.height * w / im.width)))
    if im.height > h: im = im.crop((0, (im.height - h) // 2, w, (im.height - h) // 2 + h))
    P.paste(im, ((k % cols) * w, (k // cols) * h))
P.save(out, quality=88)
print(out, len(ims))
