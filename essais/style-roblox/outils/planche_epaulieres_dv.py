"""(`--apres` : seulement la ligne « après ».) Avant / après des épaulières en lames (17/12/2026, « La deuxième vie ») : Aurel garde et garde royal, de face, de 3/4, bras levé.
Avant = out/t4/deuxieme-vie/avant-epaulieres (plateaux), milieu = domes-epaulieres (dômes, rejetés), après = rendu (FicheDeuxiemeVie).
Usage : /usr/bin/python3 outils/planche_epaulieres_dv.py → out/t4/deuxieme-vie/retouches-epaulieres.jpg"""
import os
from PIL import Image, ImageDraw, ImageFont
ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(ICI, "out/t4/deuxieme-vie")
NP = 10; I_FIG = NP * 12; I_BUSTE = I_FIG + 6; I_LEVE = I_BUSTE + 9
im = lambda dos, n: Image.open(os.path.join(D, dos, "element-%03d.jpeg" % n))
F = os.path.join(ICI, "public/Outfit-Black.ttf"); pol, pet = ImageFont.truetype(F, 30), ImageFont.truetype(F, 22)
# (légende, image, recadrage)
VUES = [("Aurel garde face", 6 * 4, (170, 0, 910, 1080)), ("Aurel garde 3/4", 6 * 4 + 1, (170, 0, 910, 1080)),
        ("buste face", I_BUSTE + 3, (0, 0, 1080, 1080)), ("buste 3/4", I_BUSTE + 4, (0, 0, 1080, 1080)),
        ("bras levé, face", I_LEVE, (140, 0, 940, 1080)), ("bras levé, 3/4", I_LEVE + 1, (140, 0, 940, 1080)), ("garde royal, bras levé", I_LEVE + 2, (140, 0, 940, 1080))]
H = 420
cols = [(n, k, c, int(H * (c[2] - c[0]) / (c[3] - c[1]))) for n, k, c in VUES]
W = 150 + sum(w for *_, w in cols) + 8 * len(cols)
import sys
ETATS = [("rendu", "après")] if "--apres" in sys.argv else [("avant-epaulieres", "avant (plateaux)"), ("domes-epaulieres", "dômes (rejeté)"), ("rendu", "après")]
S = Image.new("RGB", (W, 60 + 3 * (H + 40) + 40 + 3 * 350), (24, 25, 30)); d = ImageDraw.Draw(S)
d.text((16, 14), "Épaulières : plateaux / dômes / coiffe R6 + 2 lames étagées (enfants du bras)", font=pol, fill=(240, 236, 228))
y = 60
for r, (dos, lab) in enumerate(ETATS):
    d.text((8, y + H // 2), lab, font=pet, fill=(245, 240, 230))
    x = 150
    for n, k, c, w in cols:
        S.paste(im(dos, k).crop(c).resize((w, H)), (x, y + 30))
        if r == 0: d.text((x + 4, y), n, font=pet, fill=(200, 196, 210))
        x += w + 8
    y += H + 40
d.text((14, y), "Garde royale (figurants), de face : plateaux / dômes / après", font=pet, fill=(220, 216, 210)); y += 30
for dos, lab in ETATS:
    S.paste(im(dos, I_FIG + 2).crop((0, 330, 1080, 750)).resize((int(340 * 1080 / 420), 340)), (150, y)); d.text((8, y + 150), lab, font=pet, fill=(220, 216, 210)); y += 350
S = S.crop((0, 0, W, y)); out = os.path.join(D, "retouches-epaulieres.jpg"); S.save(out, quality=88); print(out)
