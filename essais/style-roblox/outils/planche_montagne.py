"""Planches du décor « La montagne de cadeaux » (07, 17/12/2026) à partir du rendu TestMontagne.

Rendu d'abord :
  ../../node_modules/.bin/remotion render src/index.ts TestMontagne out/t4/montagne/decor --sequence --image-format=jpeg --concurrency=1
puis : /usr/bin/python3 outils/planche_mureau.py [dossier] [sortie-prefixe]
→ out/t4/montagne/decor-1.jpg, decor-2.jpg (10 vues par planche, nom de la vue sous chaque image).
"""
import glob
import os
import re
import sys
from PIL import Image, ImageDraw, ImageFont

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOSSIER = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ICI, "out/t4/montagne/decor")
SORTIE = sys.argv[2] if len(sys.argv) > 2 else os.path.join(ICI, "out/t4/montagne/decor")
src = open(os.path.join(ICI, "src/t4/TestMontagne.tsx"), encoding="utf-8").read()
NOMS = re.findall(r'\{nom: "([^"]+)"', src)
im = sorted(glob.glob(os.path.join(DOSSIER, "*.jpeg")), key=lambda p: int(re.findall(r"(\d+)\.jpeg$", p)[0]))
police = ImageFont.truetype(os.path.join(ICI, "public/Outfit-Black.ttf"), 30)
W, H, PAR = 432, 768, 12
for k in range(0, len(im), PAR):
    lot = im[k:k + PAR]
    S = Image.new("RGB", (W * 6, (H + 50) * 2), (22, 23, 28))
    d = ImageDraw.Draw(S)
    for i, p in enumerate(lot):
        x, y = (i % 6) * W, (i // 6) * (H + 50)
        S.paste(Image.open(p).resize((W, H)), (x, y))
        d.text((x + 12, y + H + 8), NOMS[k + i] if k + i < len(NOMS) else "?", font=police, fill=(236, 232, 224))
    S.save(f"{SORTIE}-{k // PAR + 1}.jpg", quality=88)
    print(f"{SORTIE}-{k // PAR + 1}.jpg")
