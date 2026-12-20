"""Planche « Nina v3 » (16/12/2026) : Nina avant | après, la barbe de papi, le mot dans le sable.

Rendu d'abord :
  ../../node_modules/.bin/remotion render src/index.ts FicheNina out/t4/ville/nina --sequence --image-format=jpeg --concurrency=1
  vues dans le décor : remotion still src/index.ts TestMurEau out/t4/ville/nina-vues/<nom>.jpg --props='{"nom":"<nom>"}'
  (nina-mur-jour, nina-mur-nuit, + "-avant" avec "nina":"v2" ; papi-gp ; sable-plongee, sable-rasant, sable-trace-50, sable-efface-30/60/90)
puis : /usr/bin/python3 outils/planche_nina.py  →  out/t4/ville/nina-v3.jpg
"""
import glob
import os
import re
from PIL import Image, ImageDraw, ImageFont

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
R = os.path.join(ICI, "out/t4/ville/nina")
VU = os.path.join(ICI, "out/t4/ville/nina-vues")
im = sorted(glob.glob(os.path.join(R, "*.jpeg")), key=lambda p: int(re.findall(r"(\d+)\.jpeg$", p)[0]))
F = os.path.join(ICI, "public/Outfit-Black.ttf")
gros, moyen, petit = ImageFont.truetype(F, 40), ImageFont.truetype(F, 28), ImageFont.truetype(F, 20)
EXPR = ["neutre", "sourire", "rire", "surpris", "choqué", "triste", "peur", "déterminé"]
W = 2400
FOND = (24, 25, 30)
S = Image.new("RGB", (W, 3350), FOND)
d = ImageDraw.Draw(S)
d.text((24, 18), "Nina v3 — yeux doux (œil 26, dérivé de l'œil 20) · robe corail et nacre · barbe de papi · mot dans le sable (16/12/2026)", font=gros, fill=(240, 236, 228))

def vue(nom, w, h):
    p = os.path.join(VU, nom + ".jpg")
    return Image.open(p).resize((w, h)) if os.path.exists(p) else Image.new("RGB", (w, h), (60, 0, 0))

y = 80
for k, (titre, i0, e0, suf) in enumerate([("AVANT (v2)", 0, 6, "-avant"), ("APRÈS (v3)", 3, 14, "")]):
    d.text((24, y + 8), titre, font=moyen, fill=(250, 210, 120) if k else (200, 196, 210))
    yy = y + 50
    for a in range(3):
        S.paste(Image.open(im[i0 + a]).crop((230, 0, 850, 1080)).resize((230, 400)), (24 + a * 240, yy))
    for j in range(8):
        S.paste(Image.open(im[e0 + j]).resize((200, 200)), (760 + (j % 4) * 205, yy + (j // 4) * 205))
        d.text((768 + (j % 4) * 205, yy + (j // 4) * 205 + 172), EXPR[j], font=petit, fill=(255, 255, 255))
    S.paste(vue("nina-mur-jour" + suf, 300, 533), (1600, yy - 40))
    S.paste(vue("nina-mur-nuit" + suf, 300, 533), (1920, yy - 40))
    if k == 0:
        d.text((1600, y + 8), "à travers le mur : jour · minuit", font=petit, fill=(220, 216, 210))
    y += 560
d.line([(0, y), (W, y)], fill=(60, 62, 70), width=3)
y += 20
d.text((24, y), "Papi — barbe refaite en mèches (4 angles, tête, gros plan dans le décor)", font=moyen, fill=(240, 236, 228))
y += 50
for a in range(4):
    S.paste(Image.open(im[22 + a]).crop((230, 0, 850, 1080)).resize((230, 400)), (24 + a * 240, y))
for a in range(4):
    S.paste(Image.open(im[26 + a]).resize((200, 200)), (990 + (a % 2) * 205, y + (a // 2) * 205))
S.paste(vue("papi-gp", 300, 533), (1430, y - 20))
y += 560
d.line([(0, y), (W, y)], fill=(60, 62, 70), width=3)
y += 20
d.text((24, y), "Mot dans le sable — plongée · 3/4 rasant · tracé à mi-chemin (k 0,5) · effacement 30 % · 60 % · 90 %", font=moyen, fill=(240, 236, 228))
y += 50
for i, n in enumerate(["sable-plongee", "sable-rasant", "sable-trace-50", "sable-efface-30", "sable-efface-60", "sable-efface-90"]):
    S.paste(vue(n, 380, 676), (24 + i * 395, y))
S = S.crop((0, 0, W, y + 700))
S.save(os.path.join(ICI, "out/t4/ville/nina-v3.jpg"), quality=88)
print(os.path.join(ICI, "out/t4/ville/nina-v3.jpg"))
