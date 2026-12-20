"""Planche de la fiche de la Bête des cendres et des décors de a30 (20/12/2026).

Rendu d'abord :
  ../../node_modules/.bin/remotion render src/index-bete-dv3.tsx FicheBeteDV3 out/t4/dv3/fiche --sequence --image-format=jpeg --concurrency=1
puis : /usr/bin/python3 outils/planche_bete_dv3.py [dossier] [sortie.jpg]
"""
import glob, os, re, sys
from PIL import Image, ImageDraw, ImageFont

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOSSIER = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ICI, "out/t4/dv3/fiche")
SORTIE = sys.argv[2] if len(sys.argv) > 2 else os.path.join(ICI, "out/t4/dv3/fiche-bete.jpg")
src = open(os.path.join(ICI, "src/t4/FicheBeteDV3.tsx"), encoding="utf-8").read()
NOMS = re.findall(r'\{nom: "([^"]+)"', src)
im = sorted(glob.glob(os.path.join(DOSSIER, "*.jpeg")), key=lambda p: int(re.findall(r"(\d+)\.jpeg$", p)[0]))
W, H, COLS = 360, 640, 6
rangs = (len(im) + COLS - 1) // COLS
S = Image.new("RGB", (W * COLS, (H + 44) * rangs), (22, 23, 28))
d = ImageDraw.Draw(S)
police = ImageFont.truetype(os.path.join(ICI, "public/Outfit-Black.ttf"), 26)
for i, p in enumerate(im):
    x, y = (i % COLS) * W, (i // COLS) * (H + 44)
    S.paste(Image.open(p).resize((W, H)), (x, y))
    d.text((x + 10, y + H + 6), f"{i + 1}. " + (NOMS[i] if i < len(NOMS) else "?"), font=police, fill=(236, 232, 224))
S.save(SORTIE, quality=86)
print(SORTIE)
