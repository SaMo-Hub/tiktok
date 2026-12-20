"""Grande fiche de « La deuxième vie » (Anime Cube, 17/12/2026) à partir du rendu FicheDeuxiemeVie.

Rendu d'abord :
  ../../node_modules/.bin/remotion render src/index.ts FicheDeuxiemeVie out/t4/deuxieme-vie/rendu --sequence --image-format=jpeg --concurrency=1
puis : /usr/bin/python3 outils/planche_deuxieme_vie.py [sortie.jpg]  →  out/t4/deuxieme-vie/fiche.jpg (+ fiche-visages.jpg, fiche-figurants.jpg)

Une ligne par personnage (Milo et Côme d'abord, comme étalons) : 4 angles en pied (lumière neutre), 4 têtes, 3 expressions,
1 plan dans le village de jour. Puis les figurants de rang (mineurs, soldats, garde royale ; face puis trois quarts dos).
"""
import glob
import os
import re
import sys
from PIL import Image, ImageDraw, ImageFont

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RENDU = os.path.join(ICI, "out/t4/deuxieme-vie/rendu")
SORTIE = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ICI, "out/t4/deuxieme-vie/fiche.jpg")
NOMS = [("Milo", "étalon · œil 06"), ("Côme", "étalon · œil 19"), ("Kael", "héros · œil 14"), ("Kael roi", "flash-back · œil 14"),
        ("Lina", "sœur, 10 ans · œil 27"), ("Aurel", "vent · œil 20"), ("Aurel garde", "flash-back · œil 20"), ("Varen", "feu · œil 15"),
        ("Le Gardien", "cristal · œil 10"), ("Boulangère", "village · œil 28")]
EXPR2 = {"Varen": "moqueur", "Le Gardien": "moqueur"}
NP = len(NOMS)
I_TETES, I_EXPR, I_SCENE, I_FIG = NP * 4, NP * 8, NP * 11, NP * 12
FOND = (24, 25, 30)

im = sorted(glob.glob(os.path.join(RENDU, "*.jpeg")), key=lambda p: int(re.findall(r"(\d+)\.jpeg$", p)[0]))
assert len(im) >= I_FIG + 6, f"rendu incomplet : {len(im)} images"
F = os.path.join(ICI, "public/Outfit-Black.ttf")
police, petite = ImageFont.truetype(F, 34), ImageFont.truetype(F, 22)

H, PW, LAB = 400, 274, 300
W = LAB + 4 * PW + H + 3 * (H // 2) + 20 + H
HAUT = 80 + NP * H + 40 + 3 * 440 + 30
S = Image.new("RGB", (W, HAUT), FOND)
d = ImageDraw.Draw(S)
d.text((20, 18), "« La deuxième vie » — distribution (17/12/2026) : en pied · têtes · expressions · village de jour", font=police, fill=(240, 236, 228))
y0 = 80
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
    ex = ["neutre", EXPR2.get(nom, "colère"), "surpris"]
    for j in range(3):
        S.paste(Image.open(im[I_EXPR + p * 3 + j]).crop((140, 140, 940, 940)).resize((H // 2, H // 2)), (x, y + 100))
        d.text((x + 6, y + 100 + H // 2 + 4), ex[j], font=petite, fill=(220, 216, 210)); x += H // 2
    x += 20
    S.paste(Image.open(im[I_SCENE + p]).resize((H, H)), (x, y))
    d.line([(0, y + H - 1), (W, y + H - 1)], fill=(50, 52, 60), width=2)
y = y0 + NP * H + 20
d.text((14, y), "Figurants de rang : mineurs (gris, F) · soldats (bleu, B) · garde royale (or, S) — mineur(g), soldat(g), gardeRoyal(g) ; face puis trois quarts dos", font=petite, fill=(220, 216, 210)); y += 34
for r in range(3):
    for c, k in enumerate([r, r + 3]):
        S.paste(Image.open(im[I_FIG + k]).crop((0, 330, 1080, 750)).resize((W // 2 - 8, 400)), (c * (W // 2), y))
    y += 420
S.save(SORTIE, quality=88)
print(SORTIE)

# planche de détail : têtes et expressions en grand (contrôle des yeux, de la nuque, des cheveux)
T = 300
D = Image.new("RGB", (LAB + 7 * T, 60 + NP * T), FOND)
dd = ImageDraw.Draw(D)
dd.text((20, 14), "Visages : face · 3/4 · profil · dos · neutre · colère/moqueur · surpris", font=police, fill=(240, 236, 228))
for p, (nom, info) in enumerate(NOMS):
    y = 60 + p * T
    dd.text((14, y + 110), nom, font=police, fill=(245, 240, 230)); dd.text((14, y + 156), info, font=petite, fill=(190, 186, 200))
    for a in range(4):
        D.paste(Image.open(im[I_TETES + p * 4 + a]).resize((T, T)), (LAB + a * T, y))
    for j in range(3):
        D.paste(Image.open(im[I_EXPR + p * 3 + j]).crop((140, 140, 940, 940)).resize((T, T)), (LAB + (4 + j) * T, y))
D.save(SORTIE.replace(".jpg", "-visages.jpg"), quality=88)
print(SORTIE.replace(".jpg", "-visages.jpg"))
