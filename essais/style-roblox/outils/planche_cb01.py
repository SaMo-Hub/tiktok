"""Planches des références de « Costard blanc » cb01 (21/12/2026) : tenues, décors, objets.

Rendu d'abord (entrée à part) :
  ../../node_modules/.bin/remotion render src/index-cb01.tsx TestCostard out/t4/cb01/vues --sequence --image-format=jpeg --concurrency=1
  ../../node_modules/.bin/remotion render src/index-cb01.tsx FicheCostard out/t4/cb01/fiche --sequence --image-format=jpeg --concurrency=1
puis : /usr/bin/python3 outils/planche_cb01.py [suffixe]
→ out/t4/cb01/references/tenues[suffixe].jpg (une ligne par personnage : face, 3/4, profil, dos en studio, tête de 3/4 en scène),
  decors[suffixe].jpg (vues des cinq lieux), objets[suffixe].jpg (vues `obj-*`), nom de la vue sous chaque image.
"""
import glob
import os
import re
import sys
from PIL import Image, ImageDraw, ImageFont

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SUF = sys.argv[1] if len(sys.argv) > 1 else ""
VUES = os.path.join(ICI, "out/t4/cb01/vues")
FICHE = os.path.join(ICI, "out/t4/cb01/fiche")
SORTIE = os.path.join(ICI, "out/t4/cb01/references")
os.makedirs(SORTIE, exist_ok=True)
police = ImageFont.truetype(os.path.join(ICI, "public/Outfit-Black.ttf"), 26)
src = open(os.path.join(ICI, "src/t4/TestCostard.tsx"), encoding="utf-8").read()
NOMS = re.findall(r'\{nom: "([^"]+)"', src)


def images(dossier):
    return sorted(glob.glob(os.path.join(dossier, "*.jpeg")), key=lambda p: int(re.findall(r"(\d+)\.jpeg$", p)[0]))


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


vues = images(VUES)
if vues:
    paires = [(p, NOMS[i] if i < len(NOMS) else "?") for i, p in enumerate(vues)]
    planche([q for q in paires if not q[1].startswith("obj-")], f"decors{SUF}.jpg")
    planche([q for q in paires if q[1].startswith("obj-")], f"objets{SUF}.jpg", cols=5)

fiche = images(FICHE)
if fiche:
    PERSOS = ["Dorian", "Romy", "Inès"] + [f"figurant {i}" for i in range(1, 7)]
    n = len(PERSOS)
    C, T = 330, 44
    S = Image.new("RGB", (C * 5 + 190, (C + 4) * n + T), (22, 23, 28))
    d = ImageDraw.Draw(S)
    for j, titre in enumerate(["face", "3/4", "profil", "dos", "tête (scène)"]):
        d.text((190 + j * C + 10, 8), titre, font=police, fill=(236, 232, 224))
    for i, nom in enumerate(PERSOS):
        y = T + i * (C + 4)
        d.text((10, y + C // 2 - 14), nom, font=police, fill=(236, 232, 224))
        for j in range(4):
            S.paste(Image.open(fiche[i * 4 + j]).resize((C, C)), (190 + j * C, y))
        k = 4 * n + 1 + i
        if k < len(fiche):
            S.paste(Image.open(fiche[k]).resize((C, C)), (190 + 4 * C, y))
    S.save(os.path.join(SORTIE, f"tenues{SUF}.jpg"), quality=86)
    print(os.path.join(SORTIE, f"tenues{SUF}.jpg"))
