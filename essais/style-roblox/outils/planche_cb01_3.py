#!/usr/bin/python3
"""Planche de relecture à 3 instants par plan : lit un dossier rendu par RelectureMillionCB sans props (images 0…N-1 à 12 %, N…2N-1 à 50 %, 2N…3N-1 à 90 %),
une ligne de la planche = `plans` plans côte à côte (chacun en 3 vignettes). Usage : planche_cb01_3.py <dossier> <prefixe> [plans_par_planche=12] [plans_par_ligne=4] [largeur_vignette=150]"""
import sys, os, glob
from PIL import Image, ImageDraw, ImageFont
d, pre = sys.argv[1], sys.argv[2]
par = int(sys.argv[3]) if len(sys.argv) > 3 else 12
ligne = int(sys.argv[4]) if len(sys.argv) > 4 else 4
lw = int(sys.argv[5]) if len(sys.argv) > 5 else 150
noms = __import__("json").load(open(os.path.join(d, "noms.json")))
N = len(noms); lh = lw * 16 // 9
fich = {int(os.path.basename(p).split("-")[1].split(".")[0]): p for p in glob.glob(os.path.join(d, "element-*.jp*g"))}
try: ft = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Bold.ttf", 20)
except Exception: ft = None
gap = 10
for s in range(0, N, par):
    lot = list(range(s, min(N, s + par))); rows = (len(lot) + ligne - 1) // ligne
    W_ = ligne * (3 * lw + gap); H_ = rows * (lh + 4)
    im = Image.new("RGB", (W_, H_), (24, 24, 24)); dr = ImageDraw.Draw(im)
    for q, i in enumerate(lot):
        x0 = (q % ligne) * (3 * lw + gap); y0 = (q // ligne) * (lh + 4)
        for j in range(3):
            f = fich.get(i + j * N)
            if f: im.paste(Image.open(f).convert("RGB").resize((lw, lh), Image.LANCZOS), (x0 + j * lw, y0))
        dr.rectangle((x0, y0, x0 + 60, y0 + 24), fill=(0, 0, 0)); dr.text((x0 + 4, y0 + 1), noms[i], fill=(255, 220, 0), font=ft)
    out = f"{pre}-{s // par + 1}.jpg"; im.save(out, quality=86); print(out)
