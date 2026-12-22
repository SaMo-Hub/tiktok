#!/usr/bin/python3
"""Planche d'images d'un dossier --sequence : planche_pas.py <dossier> <sortie.jpg> [pas=3] [colonnes=13] [largeur=150]"""
import sys, glob
from PIL import Image
d, out = sys.argv[1], sys.argv[2]
pas = int(sys.argv[3]) if len(sys.argv) > 3 else 3
cols = int(sys.argv[4]) if len(sys.argv) > 4 else 13
w = int(sys.argv[5]) if len(sys.argv) > 5 else 150
fs = sorted(glob.glob(d + "/*.jp*g"))[::pas]
ims = [Image.open(f) for f in fs]
h = int(w * ims[0].height / ims[0].width)
rows = (len(ims) + cols - 1) // cols
P = Image.new("RGB", (cols * w, rows * h), "black")
for i, im in enumerate(ims):
    P.paste(im.resize((w, h)), ((i % cols) * w, (i // cols) * h))
P.save(out, quality=88)
print(out, len(ims))
