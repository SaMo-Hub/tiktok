#!/usr/bin/env python3
"""Planche d'images de relecture de « Dix pas » (l'étiquette plan + temps est déjà dans l'image).
    /usr/bin/python3 outils/planche_dix_pas_compo.py <dossier des element-*.jpeg> <sortie.jpg> [cols] [largeur vignette]"""
import sys, glob, re
from PIL import Image
d, out = sys.argv[1], sys.argv[2]
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 7
w = int(sys.argv[4]) if len(sys.argv) > 4 else 270
F = sorted(glob.glob(d + "/*.jp*g"), key=lambda f: int(re.findall(r"(\d+)\.jpe?g$", f)[0]))
h = w * 16 // 9
P = Image.new("RGB", (cols * (w + 4), ((len(F) + cols - 1) // cols) * (h + 4)), (12, 12, 14))
for i, f in enumerate(F):
    P.paste(Image.open(f).convert("RGB").resize((w, h)), ((i % cols) * (w + 4), (i // cols) * (h + 4)))
P.save(out, quality=86)
print(out, len(F), "images")
