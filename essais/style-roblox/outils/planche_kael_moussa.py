#!/usr/bin/python3
"""Planche de l'essai « style Moussa City » sur Kael (21/12/2026) : 3 lignes (gros plan, en pied, très gros plan des yeux)
× 3 colonnes (Moussa City | Kael aujourd'hui | Kael essai).
Entrées : références dans ../../docs/veille/moussa-2026-12-21/comparaison/ref-moussa-*.png, rendus out/t4/kael-moussa/i0..i5.png
(composition TestKaelMoussa : image 2 × cadrage + version). Sortie : out/t4/kael-moussa/planche.jpg.
Usage : /usr/bin/python3 outils/planche_kael_moussa.py [--jour] [sortie.jpg]
Colonnes : Moussa | sans options | essai (StyleAC) | yeux simplifiés ; rendus i0..i8 (3 × cadrage + version), et pour Kael une
ligne d'expressions en très gros plan (i9..i12 : essai surpris, essai colère, simplifié surpris, simplifié colère).
--jour : 2ᵉ banc (TestHerosJour, rendus j0..j8) → planche-jour.jpg, sans la ligne d'expressions."""
import os
import sys
from PIL import Image, ImageDraw, ImageFont

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REF = os.path.join(ICI, "../../docs/veille/moussa-2026-12-21/comparaison")
OUT = os.path.join(ICI, "out/t4/kael-moussa")
args = [a for a in sys.argv[1:] if a != "--jour"]
JOUR = "--jour" in sys.argv
sortie = args[0] if args else os.path.join(OUT, "planche-jour.jpg" if JOUR else "planche.jpg")
PRE = "j" if JOUR else "i"
W, H, M, TT, TL = 380, 676, 12, 70, 54
police = ImageFont.truetype(os.path.join(ICI, "public/Outfit-Black.ttf"), 34)
petite = ImageFont.truetype(os.path.join(ICI, "public/Outfit-Black.ttf"), 30)
LIGNES = [("Gros plan", "ref-moussa-22.9.png", 0), ("En pied", "ref-moussa-9.6.png", 3), ("Très gros plan (yeux)", "ref-moussa-97.9.png", 6)]
COLS = (["Moussa City", "Héros sans options", "Héros essai", "Yeux simplifiés"] if JOUR
        else ["Moussa City", "Kael aujourd'hui", "Kael essai", "Yeux simplifiés"])
NC = len(COLS)
HE = 400  # ligne d'expressions : bande des yeux recadrée
larg = NC * W + (NC + 1) * M
haut = TT + len(LIGNES) * (TL + H) + M + (0 if JOUR else TL + HE)
P = Image.new("RGB", (larg, haut), (18, 18, 22))
d = ImageDraw.Draw(P)
for j, c in enumerate(COLS):
    d.text((M + j * (W + M) + W // 2, TT // 2), c, font=police, fill=(255, 210, 31) if j >= 2 else (240, 240, 240), anchor="mm")
y = TT
for nom, ref, n in LIGNES:
    d.text((M, y + TL // 2), nom, font=petite, fill=(255, 210, 31), anchor="lm")
    y += TL
    for j, f in enumerate([os.path.join(REF, ref)] + [os.path.join(OUT, f"{PRE}{n + k}.png") for k in range(3)]):
        P.paste(Image.open(f).convert("RGB").resize((W, H), Image.LANCZOS), (M + j * (W + M), y))
    y += H
if not JOUR:
    d.text((M, y + TL // 2), "Expressions (très gros plan) : essai surpris | essai colère | simplifié surpris | simplifié colère", font=petite, fill=(255, 210, 31), anchor="lm")
    y += TL
    for j in range(4):
        im = Image.open(os.path.join(OUT, f"i{9 + j}.png")).convert("RGB")
        w0, h0 = im.size; hb = int(w0 * HE / W)  # bande des yeux : même largeur, hauteur HE à l'échelle
        yc = int(h0 * 0.70)
        P.paste(im.crop((0, yc - hb // 2, w0, yc + hb // 2)).resize((W, HE), Image.LANCZOS), (M + j * (W + M), y))
P.save(sortie, quality=90)
print(sortie)
