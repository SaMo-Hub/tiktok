"""Planches des décors et du sabre de « La lame rouge » (a43, 20/12/2026) à partir du rendu TestLameRouge.

Rendu d'abord (entrée à part) :
  ../../node_modules/.bin/remotion render src/index-lame-rouge-decors.tsx TestLameRouge out/t4/lame-rouge/vues --sequence --image-format=jpeg --concurrency=1
puis : /usr/bin/python3 outils/planche_lame_rouge_decors.py [dossier]
→ out/t4/lame-rouge/decors.jpg (vues des lieux) et out/t4/lame-rouge/sabre.jpg (vues `sabre-*`), nom de la vue sous chaque image.
"""
import glob
import os
import re
import sys
from PIL import Image, ImageDraw, ImageFont

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOSSIER = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ICI, "out/t4/lame-rouge/vues")
SORTIE = os.path.join(ICI, "out/t4/lame-rouge")
src = open(os.path.join(ICI, "src/t4/TestLameRouge.tsx"), encoding="utf-8").read()
NOMS = re.findall(r'\{nom: "([^"]+)"', src)
ims = sorted(glob.glob(os.path.join(DOSSIER, "*.jpeg")), key=lambda p: int(re.findall(r"(\d+)\.jpeg$", p)[0]))
police = ImageFont.truetype(os.path.join(ICI, "public/Outfit-Black.ttf"), 26)


def planche(liste, nom, cols=6, W=360, H=640):
    rangs = (len(liste) + cols - 1) // cols
    S = Image.new("RGB", (W * cols, (H + 44) * rangs), (22, 23, 28))
    d = ImageDraw.Draw(S)
    for i, (p, n) in enumerate(liste):
        x, y = (i % cols) * W, (i // cols) * (H + 44)
        S.paste(Image.open(p).resize((W, H)), (x, y))
        d.text((x + 10, y + H + 6), n, font=police, fill=(236, 232, 224))
    S.save(os.path.join(SORTIE, nom), quality=86)
    print(os.path.join(SORTIE, nom))


paires = [(p, NOMS[i] if i < len(NOMS) else "?") for i, p in enumerate(ims)]
planche([q for q in paires if not q[1].startswith("sabre-")], "decors.jpg")
planche([q for q in paires if q[1].startswith("sabre-")], "sabre.jpg")
