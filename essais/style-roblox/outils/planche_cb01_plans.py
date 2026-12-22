#!/usr/bin/python3
"""Planche de contrôle de cb01 : images d'un dossier (element-NNN.jpeg), N par planche. Usage : planche_cb01_plans.py <dossier> <sortie_prefixe> [par_planche=18] [colonnes=6] [largeur=270]
Écrit <prefixe>-1.jpg, -2.jpg… ; les noms de plans viennent de out/.../noms.json s'il existe (sinon numéros d'images)."""
import sys, os, json, glob
from PIL import Image, ImageDraw, ImageFont
d, pre = sys.argv[1], sys.argv[2]
par = int(sys.argv[3]) if len(sys.argv) > 3 else 18
col = int(sys.argv[4]) if len(sys.argv) > 4 else 6
lw = int(sys.argv[5]) if len(sys.argv) > 5 else 270
fich = sorted(glob.glob(os.path.join(d, "element-*.jp*g")), key=lambda p: int(os.path.basename(p).split("-")[1].split(".")[0]))
noms = json.load(open(os.path.join(d, "noms.json"))) if os.path.exists(os.path.join(d, "noms.json")) else None
lh = lw * 16 // 9
try: ft = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Bold.ttf", 22)
except Exception: ft = None
for s in range(0, len(fich), par):
    lot = fich[s:s + par]; rows = (len(lot) + col - 1) // col
    im = Image.new("RGB", (col * lw, rows * lh), (20, 20, 20))
    for i, f in enumerate(lot):
        x = Image.open(f).convert("RGB").resize((lw, lh), Image.LANCZOS)
        dr = ImageDraw.Draw(x); n = noms[s + i] if noms else str(s + i)
        dr.rectangle((0, 0, 70, 28), fill=(0, 0, 0)); dr.text((4, 2), n, fill=(255, 220, 0), font=ft)
        im.paste(x, ((i % col) * lw, (i // col) * lh))
    out = f"{pre}-{s // par + 1}.jpg"; im.save(out, quality=88); print(out)
