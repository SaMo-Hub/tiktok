"""Assemble la grande fiche de la troupe t4 (16/12/2026) à partir du rendu FicheTroupe.

Rendu d'abord :
  ../../node_modules/.bin/remotion render src/index.ts FicheTroupe out/t4/troupe --sequence --image-format=jpeg --concurrency=1
puis : python3 outils/planche_troupe.py  →  out/t4/fiche-troupe.jpg

Une ligne par personnage : 4 angles en pied (lumière neutre), 4 têtes, 1 plan en lumière de scène.
En bas : 20 figurants (générateur `figurant`) de face puis de trois quarts dos. À gauche : références de la vidéo.
"""
import glob
import os
from PIL import Image, ImageDraw, ImageFont

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RENDU = os.path.join(ICI, "out/t4/troupe")
REFS = os.path.join(ICI, "out/t4/ref/troupe")
SORTIE = os.path.join(ICI, "out/t4/fiche-troupe.jpg")
NOMS = [("Milo", "lumière — étalon"), ("Côme", "feu — étalon"), ("Naïa", "eau · œil 03"), ("Bastien", "terre · œil 23"), ("Zéphine", "foudre · œil 04"),
        ("Elio", "air · œil 09"), ("La mère", "village · œil 21"), ("La directrice", "académie · œil 16"), ("Garde A", "académie · œil 01"), ("Garde B", "académie · œil 05")]
NP = len(NOMS)
FOND = (24, 25, 30)

im = sorted(glob.glob(os.path.join(RENDU, "*.jpeg")))
assert len(im) >= NP * 9 + 8, f"rendu incomplet : {len(im)} images"
police = ImageFont.truetype(os.path.join(ICI, "public/Outfit-Black.ttf"), 34)
petite = ImageFont.truetype(os.path.join(ICI, "public/Outfit-Black.ttf"), 22)

H = 400            # hauteur d'une ligne
PW = 274           # largeur d'un plan en pied (recadré 740 × 1080)
LAB = 250
REF_W = 400
W_MAIN = LAB + 4 * PW + 2 * (H // 2) + H
W = REF_W + W_MAIN + 20
FIG_H = 440
HAUT = 70 + NP * H + 60 + 4 * FIG_H + 20
S = Image.new("RGB", (W, HAUT), FOND)
d = ImageDraw.Draw(S)
d.text((REF_W + 20, 16), "Troupe t4 — « La flamme blanche » (16/12/2026) : en pied · têtes · lumière de scène", font=police, fill=(240, 236, 228))

y0 = 70
for p, (nom, info) in enumerate(NOMS):
    y = y0 + p * H
    x = REF_W
    d.text((x + 14, y + 150), nom, font=police, fill=(245, 240, 230))
    d.text((x + 14, y + 196), info, font=petite, fill=(190, 186, 200))
    x += LAB
    for a in range(4):
        c = Image.open(im[p * 4 + a]).crop((170, 0, 910, 1080)).resize((PW, H))
        S.paste(c, (x, y)); x += PW
    for a in range(4):
        c = Image.open(im[NP * 4 + p * 4 + a]).resize((H // 2, H // 2))
        S.paste(c, (x + (a % 2) * (H // 2), y + (a // 2) * (H // 2)))
    x += H
    S.paste(Image.open(im[NP * 8 + p]).resize((H, H)), (x, y))
    d.line([(REF_W, y + H - 1), (W, y + H - 1)], fill=(50, 52, 60), width=2)

# figurants : 4 groupes de face puis 4 de dos, deux groupes par rangée
yf = y0 + NP * H + 10
d.text((REF_W + 14, yf), "Figurants : figurant(graine, {maison | \"village\"}) — 20 tirages (feu, eau, terre, foudre, air, village, puis au hasard)", font=petite, fill=(220, 216, 210))
yf += 44
gw = W_MAIN // 2
for k in range(8):
    g = Image.open(im[NP * 9 + k]).crop((0, 340, 1080, 740))
    g = g.resize((gw, int(g.height * gw / g.width)))
    S.paste(g, (REF_W + (k % 2) * gw, yf + (k // 2) * g.height))

# bande de références à gauche
refs = sorted(glob.glob(os.path.join(REFS, "*.jpg")))
rw, rh = REF_W // 2 - 6, int((REF_W // 2 - 6) * 16 / 9)
for k, f in enumerate(refs):
    r = Image.open(f).resize((rw, rh))
    rx, ry = 4 + (k % 2) * (rw + 4), 70 + (k // 2) * (rh + 34)
    if ry + rh > HAUT:
        break
    S.paste(r, (rx, ry))
    d.text((rx + 4, ry + rh + 2), os.path.basename(f)[:-4], font=petite, fill=(200, 196, 190))
d.text((8, 20), "Référence (The Black Orb)", font=petite, fill=(220, 216, 210))
S.save(SORTIE, quality=88)
print(SORTIE, S.size)
