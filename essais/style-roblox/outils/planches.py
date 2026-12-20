"""Planches de contrôle des aperçus : 10 vues par planche (5 × 2), avec leur nom.
python3 outils/planches.py <dossier_apercus>  → <dossier>/_planche0.jpg, _planche1.jpg…"""
import os, sys
from PIL import Image, ImageDraw

d = sys.argv[1]
fs = sorted(f for f in os.listdir(d) if f.endswith(".jpg") and not f.startswith(("_", "planche")))
for k in range(0, len(fs), 10):
    P = Image.new("RGB", (270 * 5, 500 * 2), "white")
    dr = ImageDraw.Draw(P)
    for i, f in enumerate(fs[k:k + 10]):
        x, y = 270 * (i % 5), 500 * (i // 5)
        P.paste(Image.open(os.path.join(d, f)).resize((270, 480)), (x, y + 20))
        dr.text((x + 5, y + 4), f[:-4], fill="black")
    P.save(os.path.join(d, f"_planche{k // 10}.jpg"), quality=85)
print(len(fs), "vues,", (len(fs) + 9) // 10, "planches")
