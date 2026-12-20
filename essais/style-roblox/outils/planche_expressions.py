"""Planche des visages animés t4 : out/t4/expr/element-NN.png (rendu TestExpressions, une image par expression, 9 têtes en grille)
→ out/t4/expressions.jpg (une ligne par personnage, une colonne par expression), avec la planche des références de la vidéo en bas
(out/t4/ref/expressions/planche-ref.jpg). Usage : python3 outils/planche_expressions.py"""
import glob, os
from PIL import Image, ImageDraw, ImageFont

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
COLS = ["neutre", "sourire", "joie", "rire", "surpris", "choque", "horreur", "peur", "triste", "malheureux", "pleure", "colere", "determine",
        "gene", "moqueur", "mepris", "fermes", "endormi", "douleur", "vide", "clignement", "parle e", "parle a", "parle o", "regard g.", "regard d. haut"]
NOMS = ["Milo", "Côme", "Naïa", "Bastien", "Zéphine", "Elio", "Mère", "Directrice", "Garde"]
CX, CY = [330, 900, 1470], [380, 925, 1470]
C = 170
try:
    F = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Bold.ttf", 20)
except Exception:
    F = ImageFont.load_default()
imgs = sorted(glob.glob(f"{R}/out/t4/expr/element-*.png"))
W0, H0 = 110 + C * len(imgs), 40 + C * len(NOMS)
pl = Image.new("RGB", (W0, H0), (29, 31, 36))
d = ImageDraw.Draw(pl)
for j, p in enumerate(imgs):
    im = Image.open(p).convert("RGB")
    d.text((110 + j * C + 6, 10), COLS[j] if j < len(COLS) else str(j), fill=(255, 255, 255), font=F)
    for k in range(len(NOMS)):
        x, y = CX[k % 3], CY[k // 3]
        pl.paste(im.crop((x - 215, y - 110, x + 215, y + 320)).resize((C, C), Image.LANCZOS), (110 + j * C, 40 + k * C))
for k, n in enumerate(NOMS):
    d.text((8, 40 + k * C + C // 2 - 10), n, fill=(255, 255, 255), font=F)
ref = f"{R}/out/t4/ref/expressions/planche-ref.jpg"
if os.path.exists(ref):
    r = Image.open(ref).convert("RGB"); r = r.resize((W0, int(r.height * W0 / r.width)))
    out = Image.new("RGB", (W0, H0 + 50 + r.height), (29, 31, 36)); out.paste(pl, (0, 0))
    ImageDraw.Draw(out).text((10, H0 + 14), "Références (The Black Orb) : out/t4/ref/expressions/", fill=(255, 255, 255), font=F)
    out.paste(r, (0, H0 + 50)); pl = out
pl.save(f"{R}/out/t4/expressions.jpg", quality=88)
print(pl.size)
