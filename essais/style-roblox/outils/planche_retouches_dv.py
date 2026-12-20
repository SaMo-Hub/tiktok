"""Avant / après des retouches de « La deuxième vie » (17/12/2026) : couronne de Kael roi, tenue d'Aurel garde, garde royale.
Avant = out/t4/deuxieme-vie/<avant> (copie du rendu FicheDeuxiemeVie d'avant), après = out/t4/deuxieme-vie/rendu.
Usage : /usr/bin/python3 outils/planche_retouches_dv.py [avant] [sortie] [--bustes]
  défaut : avant-retouches → retouches-couronne-garde.jpg ;
  tenues premium : avant-premium retouches-premium.jpg --bustes (ajoute les gros plans de buste, images I_FIG+6…)"""
import sys
import os
from PIL import Image, ImageDraw, ImageFont
ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(ICI, "out/t4/deuxieme-vie")
NP = 10; I_TETES, I_EXPR, I_SCENE, I_FIG = NP * 4, NP * 8, NP * 11, NP * 12
im = lambda dos, n: Image.open(os.path.join(D, dos, "element-%03d.jpeg" % n))
F = os.path.join(ICI, "public/Outfit-Black.ttf"); pol, pet = ImageFont.truetype(F, 32), ImageFont.truetype(F, 22)
H, PW, LAB = 380, 260, 230
W = LAB + 4 * PW + H + H
LIGNES = [("Kael roi", 3), ("Aurel garde", 6)]
AV = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith("--") else "avant-retouches"
NOM = sys.argv[2] if len(sys.argv) > 2 and not sys.argv[2].startswith("--") else "retouches-couronne-garde.jpg"
BUSTES = "--bustes" in sys.argv
S = Image.new("RGB", (W, 70 + len(LIGNES) * 2 * H + 40 + 2 * 380 + (3 * 520 + 60 if BUSTES else 0)), (24, 25, 30)); d = ImageDraw.Draw(S)
d.text((20, 16), "Retouches : couronne de Kael roi, tenue de garde royale — avant / après (face, 3/4, profil, dos · têtes · village)", font=pol, fill=(240, 236, 228))
y = 70
for nom, p in LIGNES:
    for k, dos in enumerate([AV, "rendu"]):
        d.text((14, y + 140), nom, font=pol, fill=(245, 240, 230)); d.text((14, y + 186), ["avant", "après"][k], font=pet, fill=(190, 186, 200))
        x = LAB
        for a in range(4): S.paste(im(dos, p * 4 + a).crop((170, 0, 910, 1080)).resize((PW, H)), (x, y)); x += PW
        for a in range(4): S.paste(im(dos, I_TETES + p * 4 + a).resize((H // 2, H // 2)), (x + (a % 2) * (H // 2), y + (a // 2) * (H // 2)))
        x += H; S.paste(im(dos, I_SCENE + p).resize((H, H)), (x, y)); y += H
    d.line([(0, y), (W, y)], fill=(80, 82, 90), width=3)
y += 20; d.text((14, y), "Garde royale (figurants gardeRoyal) : avant | après, de face puis de trois quarts dos", font=pet, fill=(220, 216, 210)); y += 34
for r, n in enumerate([I_FIG + 2, I_FIG + 5]):
    for c, dos in enumerate([AV, "rendu"]):
        S.paste(im(dos, n).crop((0, 330, 1080, 750)).resize((W // 2 - 8, 340)), (c * (W // 2), y))
    y += 360
if BUSTES:
    y += 20; d.text((14, y), "Gros plans de buste (après) : face · 3/4 · 3/4 dos — Kael roi, Aurel garde, garde royal", font=pet, fill=(220, 216, 210)); y += 34
    B = 520
    for r in range(3):
        for c in range(3):
            S.paste(im("rendu", I_FIG + 6 + r * 3 + c).crop((140, 60, 940, 860)).resize((B, B)), (14 + c * (B + 10), y))
        y += B + 10
S = S.crop((0, 0, W, y)); out = os.path.join(D, NOM); S.save(out, quality=88); print(out)
