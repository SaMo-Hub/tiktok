"""Planches de contrôle des personnages de « La lame rouge » (Anime Cube, 20/12/2026).

Rendu d'abord (entrée à part) :
  ../../node_modules/.bin/remotion render src/index-lame-rouge-fiche.tsx FicheLameRouge out/t4/lame-rouge/rendu --sequence --image-format=jpeg --concurrency=1
puis : /usr/bin/python3 outils/planche_lame_rouge.py [dossier de rendu] [suffixe]
  → out/t4/lame-rouge/fiche<suffixe>.jpg (une ligne par personnage : 4 angles en pied, 4 têtes, 3 gros plans, la lumière de scène ;
    puis les extras) + fiche-visages<suffixe>.jpg. Les noms des extras sont relus dans EXTRAS de FicheLameRouge.tsx.
"""
import glob
import os
import re
import sys
from PIL import Image, ImageDraw, ImageFont

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ICI, "out/t4/lame-rouge")
RENDU = sys.argv[1] if len(sys.argv) > 1 else os.path.join(OUT, "rendu")
SUF = sys.argv[2] if len(sys.argv) > 2 else ""
F = os.path.join(ICI, "public/Outfit-Black.ttf")
police, petite = ImageFont.truetype(F, 34), ImageFont.truetype(F, 22)
FOND = (24, 25, 30)


def images(dossier):
    return sorted(glob.glob(os.path.join(dossier, "*.jpeg")), key=lambda p: int(re.findall(r"(\d+)\.jpeg$", p)[0]))


def noms(fichier, motif):
    src = open(os.path.join(ICI, "src/t4", fichier), encoding="utf-8").read()
    return re.findall(motif, src)


NOMS = [("Milo", "étalon"), ("Yuna", "héroïne · œil 101"), ("Yuna (nuit)", "chambre, forge"), ("Yuna à 8 ans", "souvenir · œil 102"),
        ("Le forgeron", "aveugle · bandeau"), ("Forgeron doré", "le gag"), ("Darius", "lame d'or · œil 103"), ("Le directeur", "col montant · œil 104")]
EXPR = {"Milo": ["neutre", "colère", "surpris"], "Yuna": ["neutre", "colère", "surpris"], "Yuna (nuit)": ["neutre", "peur", "triste"],
        "Yuna à 8 ans": ["neutre", "peur", "surpris"], "Le forgeron": ["neutre", "colère", "surpris"], "Forgeron doré": ["joie", "neutre", "surpris"],
        "Darius": ["neutre", "colère", "surpris"], "Le directeur": ["neutre", "colère", "surpris"]}


def fiche():
    im = images(RENDU)
    NP = len(NOMS)
    I_TETES, I_EXPR, I_SCENE, I_EXTRA = NP * 4, NP * 8, NP * 11, NP * 12
    extras = noms("FicheLameRouge.tsx", r'\{nom: "([a-z0-9-]+)"')
    assert len(im) >= I_EXTRA + len(extras), f"rendu incomplet : {len(im)} images"
    H, PW, LAB = 400, 274, 300
    W = LAB + 4 * PW + H + 3 * (H // 2) + 20 + H
    NE = len(extras)
    HAUT = 80 + NP * H + 50 + ((NE + 5) // 6) * 380 + 20
    S = Image.new("RGB", (W, HAUT), FOND)
    d = ImageDraw.Draw(S)
    d.text((20, 18), "« La lame rouge » — distribution (20/12/2026) : en pied · têtes · gros plans · lumière de scène (nuit rouge, braises, matin)", font=police, fill=(240, 236, 228))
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
        for j in range(3):
            S.paste(Image.open(im[I_EXPR + p * 3 + j]).crop((140, 140, 940, 940)).resize((H // 2, H // 2)), (x, y + 100))
            d.text((x + 6, y + 100 + H // 2 + 4), EXPR[nom][j], font=petite, fill=(220, 216, 210)); x += H // 2
        x += 20
        S.paste(Image.open(im[I_SCENE + p]).resize((H, H)), (x, y))
        d.line([(0, y + H - 1), (W, y + H - 1)], fill=(50, 52, 60), width=2)
    y = y0 + NP * H + 14
    d.text((14, y), "Extras : " + " · ".join(extras), font=petite, fill=(220, 216, 210)); y += 36
    T = (W - 7 * 10) // 6
    for k, n in enumerate(extras):
        cx, cy = 10 + (k % 6) * (T + 10), y + (k // 6) * 380
        S.paste(Image.open(im[I_EXTRA + k]).resize((min(T, 350), 350)), (cx, cy))
        d.text((cx + 6, cy + 4), n, font=petite, fill=(255, 240, 160))
    S.save(os.path.join(OUT, f"fiche{SUF}.jpg"), quality=86)
    print(os.path.join(OUT, f"fiche{SUF}.jpg"))
    T = 300
    D = Image.new("RGB", (LAB + 7 * T, 60 + NP * T), FOND)
    dd = ImageDraw.Draw(D)
    dd.text((20, 14), "Visages : face · 3/4 · profil · dos · trois gros plans", font=police, fill=(240, 236, 228))
    for p, (nom, info) in enumerate(NOMS):
        y = 60 + p * T
        dd.text((14, y + 110), nom, font=police, fill=(245, 240, 230)); dd.text((14, y + 156), info, font=petite, fill=(190, 186, 200))
        for a in range(4):
            D.paste(Image.open(im[I_TETES + p * 4 + a]).resize((T, T)), (LAB + a * T, y))
        for j in range(3):
            D.paste(Image.open(im[I_EXPR + p * 3 + j]).crop((140, 140, 940, 940)).resize((T, T)), (LAB + (4 + j) * T, y))
    D.save(os.path.join(OUT, f"fiche-visages{SUF}.jpg"), quality=86)
    print(os.path.join(OUT, f"fiche-visages{SUF}.jpg"))



fiche()
