"""Fiche de la troupe de « Le mur d'eau » (v01, 16/12/2026) à partir du rendu FicheVille.

Rendu d'abord :
  ../../node_modules/.bin/remotion render src/index.ts FicheVille out/t4/ville/troupe --sequence --image-format=jpeg --concurrency=1
puis : /usr/bin/python3 outils/planche_ville.py  →  out/t4/ville/fiche-troupe-ville.jpg

Une ligne par personnage : 4 angles en pied (lumière neutre), 4 têtes, 1 plan dans le décor (sable de jour ou sous l'eau).
Puis expressions de Léo et de Nina, figurants sable et eau (face, trois quarts dos), le homard.
"""
import glob
import os
import re
from PIL import Image, ImageDraw, ImageFont

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RENDU = os.path.join(ICI, "out/t4/ville/troupe")
SORTIE = os.path.join(ICI, "out/t4/ville/fiche-troupe-ville-v2.jpg")
NOMS = [("Léo", "sable · œil 15"), ("Nina", "eau · œil 20"), ("Papi", "sable · œil 14"), ("Le maire", "sable · œil 16 *"),
        ("Mère de Nina", "eau · œil 10"), ("Le gardien", "sable · œil 01 *"), ("Pompier", "eau · figurant")]
EXPR = ["neutre", "sourire", "rire", "surpris", "choque", "triste", "peur", "determine"]
NP = len(NOMS)
I_TETES, I_EXPR = NP * 4, NP * 8
I_FIG, I_HOM = I_EXPR + 16, I_EXPR + 24
I_SCENE = I_HOM + 2
FOND = (24, 25, 30)

im = sorted(glob.glob(os.path.join(RENDU, "*.jpeg")), key=lambda p: int(re.findall(r"(\d+)\.jpeg$", p)[0]))
assert len(im) >= I_SCENE + NP, f"rendu incomplet : {len(im)} images"
F = os.path.join(ICI, "public/Outfit-Black.ttf")
police, petite = ImageFont.truetype(F, 34), ImageFont.truetype(F, 22)

H, PW, LAB = 400, 274, 300
W = LAB + 4 * PW + 2 * (H // 2) + H
EH = 240
HAUT = 70 + NP * H + 40 + 2 * (EH + 30) + 40 + 2 * 420 + 40 + 360
S = Image.new("RGB", (W, HAUT), FOND)
d = ImageDraw.Draw(S)
d.text((20, 16), "« Le mur d'eau » — troupe (16/12/2026) : en pied · têtes · dans le décor", font=police, fill=(240, 236, 228))
y0 = 70
for p, (nom, info) in enumerate(NOMS):
    y = y0 + p * H
    d.text((14, y + 150), nom, font=police, fill=(245, 240, 230))
    d.text((14, y + 196), info, font=petite, fill=(190, 186, 200))
    x = LAB
    for a in range(4):
        S.paste(Image.open(im[p * 4 + a]).crop((170, 0, 910, 1080)).resize((PW, H)), (x, y)); x += PW
    for a in range(4):
        S.paste(Image.open(im[I_TETES + p * 4 + a]).resize((H // 2, H // 2)), (x + (a % 2) * (H // 2), y + (a // 2) * (H // 2)))
    x += H
    S.paste(Image.open(im[I_SCENE + p]).resize((H, H)), (x, y))
    d.line([(0, y + H - 1), (W, y + H - 1)], fill=(50, 52, 60), width=2)
y = y0 + NP * H + 20
for k, nom in enumerate(["Léo", "Nina"]):
    d.text((14, y + 8), f"Expressions — {nom}", font=petite, fill=(220, 216, 210)); y += 30
    for j in range(8):
        S.paste(Image.open(im[I_EXPR + k * 8 + j]).resize((EH, EH)), (j * (EH + 8) + 14, y))
        d.text((j * (EH + 8) + 22, y + EH - 30), EXPR[j], font=petite, fill=(255, 255, 255))
    y += EH + 10
y += 20
d.text((14, y), "Figurants : figurantVille(graine, \"sable\" | \"eau\") — face puis trois quarts dos", font=petite, fill=(220, 216, 210)); y += 34
for r in range(2):
    for c in range(4):
        g = r * 4 + c
        S.paste(Image.open(im[I_FIG + g]).crop((0, 330, 1080, 750)).resize((W // 4 - 6, 400)), (c * (W // 4), y))
    y += 420
d.text((14, y + 10), "Homard (blasé) : Homard({p, t, blase})   ·   * yeux 12, 13, 18 refusés par reconstruire.py : maire et gardien prennent 16 et 01 (directrice, garde A)", font=petite, fill=(220, 216, 210))
for k in range(2):
    S.paste(Image.open(im[I_HOM + k]).resize((320, 320)), (14 + k * 330, y + 40))
S.save(SORTIE, quality=88)
print(SORTIE)
