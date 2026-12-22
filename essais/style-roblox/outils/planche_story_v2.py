#!/usr/bin/env python3
"""Assemble les images d'une séquence (element-NN.jpeg) en planches de vignettes : planche_story_v2.py <dossier-seq> <préfixe-sortie> [colonnes] [largeur] [par_planche]"""
import sys, glob
from PIL import Image
d, pre = sys.argv[1], sys.argv[2]
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 6
w = int(sys.argv[4]) if len(sys.argv) > 4 else 270
per = int(sys.argv[5]) if len(sys.argv) > 5 else 24
fs = sorted(glob.glob(d + "/element-*.jpeg"))
h = round(w * 16 / 9)
for k in range(0, len(fs), per):
    lot = fs[k:k + per]; rows = (len(lot) + cols - 1) // cols
    S = Image.new("RGB", (cols * w + (cols + 1) * 3, rows * h + (rows + 1) * 3), (20, 20, 20))
    for i, f in enumerate(lot):
        im = Image.open(f).convert("RGB").resize((w, h), Image.LANCZOS)
        S.paste(im, (3 + (i % cols) * (w + 3), 3 + (i // cols) * (h + 3)))
    out = f"{pre}-{k // per + 1}.jpg"; S.save(out, quality=88); print(out, len(lot))
