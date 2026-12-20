"""Planche du costume : bande de références (ref/costume) à gauche, puis nos 4 angles en pied et le gros plan du buste.

    $PY outils/planche_costume.py [fiche/] [planche-costume.jpg]
"""
import os, sys
from PIL import Image, ImageDraw, ImageFont

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FICHE = os.path.join(ICI, sys.argv[1] if len(sys.argv) > 1 else "fiche")
SORTIE = os.path.join(ICI, sys.argv[2] if len(sys.argv) > 2 else "planche-costume.jpg")
REFS = ["c07-face-genoux", "c03-face-pied", "c01-face-pied", "c10-buste-face", "c04-dos", "c05-34-dos"]
VUES = [("face", "face"), ("34", "3/4"), ("profil", "profil"), ("dos", "dos"), ("buste", "buste")]
H = 1000            # hauteur des vues en pied
BANDE = 2           # colonnes de références
FOND = (18, 20, 26)


def police(t):
    for p in ("/System/Library/Fonts/Supplemental/Arial Bold.ttf", "/System/Library/Fonts/Helvetica.ttc"):
        if os.path.exists(p):
            return ImageFont.truetype(p, t)
    return ImageFont.load_default()


F = police(26)
TITRE = 44
lignes = (len(REFS) + BANDE - 1) // BANDE
hr = H // lignes
refs = [Image.open(os.path.join(ICI, "ref/costume", n + ".jpg")).convert("RGB") for n in REFS]
wr = round(refs[0].width * hr / refs[0].height)
vues = []
for f, nom in VUES:
    im = Image.open(os.path.join(FICHE, f + ".png")).convert("RGB")
    vues.append((im.resize((round(im.width * H / im.height), H), Image.LANCZOS), nom))
W = BANDE * wr + 24 + sum(v.width for v, _ in vues) + 8 * (len(vues) - 1)
P = Image.new("RGB", (W, H + TITRE), FOND)
d = ImageDraw.Draw(P)
for i, im in enumerate(refs):
    x, y = (i % BANDE) * wr, TITRE + (i // BANDE) * hr
    P.paste(im.resize((wr, hr), Image.LANCZOS), (x, y))
d.text((10, 8), "références @Toromation", font=F, fill=(240, 200, 120))
x = BANDE * wr + 24
for im, nom in vues:
    P.paste(im, (x, TITRE))
    d.text((x + 10, 8), nom, font=F, fill=(235, 235, 240))
    x += im.width + 8
P.save(SORTIE, quality=90)
print(SORTIE, P.size)
