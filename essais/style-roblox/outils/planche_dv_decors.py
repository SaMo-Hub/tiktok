"""Planches des décors de « La deuxième vie » (a28, 17/12/2026) à partir du rendu TestDeuxiemeVie.

Rendu d'abord :
  ../../node_modules/.bin/remotion render src/index.ts TestDeuxiemeVie out/t4/deuxieme-vie/decors --sequence --image-format=jpeg --concurrency=1
puis : /usr/bin/python3 outils/planche_dv_decors.py [dossier] [sortie-prefixe]
→ out/t4/deuxieme-vie/decors-1.jpg, -2.jpg… (12 vues par planche, nom de la vue sous chaque image).
"""
import glob
import os
import re
import sys
from PIL import Image, ImageDraw, ImageFont

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOSSIER = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ICI, "out/t4/deuxieme-vie/decors")
SORTIE = sys.argv[2] if len(sys.argv) > 2 else os.path.join(ICI, "out/t4/deuxieme-vie/decors")
src = open(os.path.join(ICI, "src/t4/TestDeuxiemeVie.tsx"), encoding="utf-8").read()
NOMS = re.findall(r'\{nom: "([^"]+)"', src)
im = sorted(glob.glob(os.path.join(DOSSIER, "*.jpeg")), key=lambda p: int(re.findall(r"(\d+)\.jpeg$", p)[0]))
police = ImageFont.truetype(os.path.join(ICI, "public/Outfit-Black.ttf"), 30)
# une seule planche : 6 colonnes, toutes les vues
W, H, COLS = 360, 640, 6
rangs = (len(im) + COLS - 1) // COLS
S = Image.new("RGB", (W * COLS, (H + 44) * rangs), (22, 23, 28))
d = ImageDraw.Draw(S)
police = ImageFont.truetype(os.path.join(ICI, "public/Outfit-Black.ttf"), 26)
for i, p in enumerate(im):
    x, y = (i % COLS) * W, (i // COLS) * (H + 44)
    S.paste(Image.open(p).resize((W, H)), (x, y))
    d.text((x + 10, y + H + 6), NOMS[i] if i < len(NOMS) else "?", font=police, fill=(236, 232, 224))
S.save(SORTIE + ".jpg", quality=86)
print(SORTIE + ".jpg")
