#!/usr/bin/env python3
"""Planche « 3 instants par plan » de RelectureFlamme (rendu sans props : N images à 12 %, N à 50 %, N à 92 %) :
chaque plan = 3 vignettes côte à côte, `par_ligne` plans par ligne ; `debut`/`fin` = tranche de plans (planches partielles).
    python3 outils/planche_flamme3.py <dossier> <sortie.jpg> [par_ligne=4] [largeur=170] [debut=0] [fin=N]"""
import sys, glob, os
from PIL import Image
d, out = sys.argv[1], sys.argv[2]
pl = int(sys.argv[3]) if len(sys.argv) > 3 else 4
w = int(sys.argv[4]) if len(sys.argv) > 4 else 170
fs = sorted(glob.glob(os.path.join(d, "*.jp*g")))
N = len(fs) // 3
a = int(sys.argv[5]) if len(sys.argv) > 5 else 0
b = int(sys.argv[6]) if len(sys.argv) > 6 else N
h = w * 16 // 9
plans = list(range(a, min(b, N)))
rows = (len(plans) + pl - 1) // pl
P = Image.new("RGB", (pl * (3 * w + 8), rows * (h + 6)), (40, 40, 46))
for k, i in enumerate(plans):
    for j in range(3):
        im = Image.open(fs[i + j * N]).convert("RGB").resize((w, h), Image.LANCZOS)
        P.paste(im, ((k % pl) * (3 * w + 8) + j * w, (k // pl) * (h + 6)))
P.save(out, quality=86)
print(out, len(plans), "plans")
