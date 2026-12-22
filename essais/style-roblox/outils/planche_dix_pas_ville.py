"""Planche des décors et objets de « Dix pas » (a55, 22/12/2026), la ville, à partir du rendu TestDixPasVille.

Rendu d'abord (entrée à part) :
  ../../node_modules/.bin/remotion render src/index-a55-ville.tsx TestDixPasVille out/t4/dix-pas/ville-vues --sequence --image-format=jpeg --concurrency=1
puis : /usr/bin/python3 outils/planche_dix_pas_ville.py [dossier]
→ out/t4/dix-pas/ville.jpg (toutes les vues, nom sous chaque image).
"""
import glob
import os
import re
import sys
from PIL import Image, ImageDraw, ImageFont

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOSSIER = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ICI, "out/t4/dix-pas/ville-vues")
SORTIE = os.path.join(ICI, "out/t4/dix-pas")
src = open(os.path.join(ICI, "src/t4/TestDixPasVille.tsx"), encoding="utf-8").read()
NOMS = re.findall(r'\{nom: "([^"]+)"', src)
ims = sorted(glob.glob(os.path.join(DOSSIER, "*.jpeg")), key=lambda p: int(re.findall(r"(\d+)\.jpeg$", p)[0]))
police = ImageFont.truetype(os.path.join(ICI, "public/Outfit-Black.ttf"), 24)


def planche(liste, nom, cols=8, W=300, H=533):
    rangs = (len(liste) + cols - 1) // cols
    S = Image.new("RGB", (W * cols, (H + 40) * rangs), (22, 23, 28))
    d = ImageDraw.Draw(S)
    for i, (p, n) in enumerate(liste):
        x, y = (i % cols) * W, (i // cols) * (H + 40)
        S.paste(Image.open(p).resize((W, H)), (x, y))
        d.text((x + 8, y + H + 6), n, font=police, fill=(236, 232, 224))
    S.save(os.path.join(SORTIE, nom), quality=86)
    print(os.path.join(SORTIE, nom))


paires = [(p, NOMS[int(re.findall(r"(\d+)\.jpeg$", p)[0])] if int(re.findall(r"(\d+)\.jpeg$", p)[0]) < len(NOMS) else "?") for p in ims]
os.makedirs(SORTIE, exist_ok=True)
planche(paires, "ville.jpg")
