"""Fiche de la troupe en hiver de « La montagne de cadeaux » (07, 17/12/2026) à partir du rendu FicheHiver.

Rendu d'abord :
  ../../node_modules/.bin/remotion render src/index.ts FicheHiver out/t4/montagne/troupe --sequence --image-format=jpeg --concurrency=1
puis : /usr/bin/python3 outils/planche_hiver.py  →  out/t4/montagne/fiche-troupe-hiver.jpg
Une ligne par tenue : 4 angles en pied (lumière neutre), 4 têtes, 1 plan sur la place enneigée.
"""
import glob, os, re
from PIL import Image, ImageDraw, ImageFont

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RENDU = os.path.join(ICI, "out/t4/montagne/troupe")
SORTIE = os.path.join(ICI, "out/t4/montagne/fiche-troupe-hiver.jpg")
NOMS = [("Léo", "duffle-coat, bonnet"), ("Papi", "loden, bonnet, lampe"), ("Le maire", "pardessus, melon"), ("Le maire", "casque doré"), ("Habitant", "figurantHiver(3)"), ("Habitante", "figurantHiver(8)")]
NP = len(NOMS)
im = sorted(glob.glob(os.path.join(RENDU, "*.jpeg")), key=lambda p: int(re.findall(r"(\d+)\.jpeg$", p)[0]))
assert len(im) >= NP * 9, f"rendu incomplet : {len(im)} images"
F = os.path.join(ICI, "public/Outfit-Black.ttf")
police, petite = ImageFont.truetype(F, 34), ImageFont.truetype(F, 22)
H, PW, LAB = 400, 274, 300
W = LAB + 4 * PW + H + H
S = Image.new("RGB", (W, 70 + NP * H), (24, 25, 30))
d = ImageDraw.Draw(S)
d.text((20, 16), "« La montagne de cadeaux » — troupe en hiver (17/12/2026) : en pied · têtes · sur la place", font=police, fill=(240, 236, 228))
for p, (nom, info) in enumerate(NOMS):
    y = 70 + p * H
    d.text((14, y + 150), nom, font=police, fill=(245, 240, 230)); d.text((14, y + 196), info, font=petite, fill=(190, 186, 200))
    x = LAB
    for a in range(4):
        S.paste(Image.open(im[p * 4 + a]).crop((170, 0, 910, 1080)).resize((PW, H)), (x, y)); x += PW
    for a in range(4):
        S.paste(Image.open(im[NP * 4 + p * 4 + a]).resize((H // 2, H // 2)), (x + (a % 2) * (H // 2), y + (a // 2) * (H // 2)))
    x += H
    S.paste(Image.open(im[NP * 8 + p]).resize((H, H)), (x, y))
S.save(SORTIE, quality=88); print(SORTIE)
