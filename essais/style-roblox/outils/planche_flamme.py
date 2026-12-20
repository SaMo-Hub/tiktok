#!/usr/bin/env python3
# Planche de relecture de « La flamme blanche » (a22) : assemble les images d'un dossier (element-NN.jpeg) en grille.
#   python3 outils/planche_flamme.py <dossier> <sortie.jpg> [colonnes] [largeur_vignette]
import sys, glob, os
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 8
w = int(sys.argv[4]) if len(sys.argv) > 4 else 270
fs = sorted(glob.glob(os.path.join(d, "*.jp*g")) + glob.glob(os.path.join(d, "*.png")))
h = w * 16 // 9
rows = (len(fs) + cols - 1) // cols
P = Image.new("RGB", (cols * w, rows * h), (12, 12, 14))
for i, f in enumerate(fs):
    im = Image.open(f).convert("RGB").resize((w, h), Image.LANCZOS)
    P.paste(im, ((i % cols) * w, (i // cols) * h))
P.save(out, quality=88)
print(out, len(fs), "images")
