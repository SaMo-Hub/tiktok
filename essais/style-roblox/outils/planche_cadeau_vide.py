"""Planches de contrôle de « Le cadeau vide » (Anime Cube, 18/12/2026).

Rendus d'abord :
  ../../node_modules/.bin/remotion render src/index.ts FicheCadeauVide out/t4/cadeau-vide/rendu --sequence --image-format=jpeg --concurrency=1
  ../../node_modules/.bin/remotion render src/index.ts TestCadeauVide out/t4/cadeau-vide/decors --sequence --image-format=jpeg --concurrency=1
puis : /usr/bin/python3 outils/planche_cadeau_vide.py [fiche|decors|tout]
  fiche  → out/t4/cadeau-vide/fiche.jpg (une ligne par personnage : 4 angles en pied, 4 têtes, 3 gros plans, la place de nuit ;
           puis les extras) + fiche-visages.jpg
  decors → out/t4/cadeau-vide/decor-1.jpg (place), decor-2.jpg (rue, atelier), objets.jpg (gros plans d'objets et d'effets)
Les noms des vues et des extras sont relus dans les sources (VUES_CV de TestCadeauVide.tsx, EXTRAS de FicheCadeauVide.tsx).
"""
import glob
import os
import re
import sys
from PIL import Image, ImageDraw, ImageFont

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ICI, "out/t4/cadeau-vide")
F = os.path.join(ICI, "public/Outfit-Black.ttf")
police, petite = ImageFont.truetype(F, 34), ImageFont.truetype(F, 22)
FOND = (24, 25, 30)
QUOI = sys.argv[1] if len(sys.argv) > 1 else "tout"


def images(dossier):
    return sorted(glob.glob(os.path.join(dossier, "*.jpeg")), key=lambda p: int(re.findall(r"(\d+)\.jpeg$", p)[0]))


def noms(fichier, motif):
    src = open(os.path.join(ICI, "src/t4", fichier), encoding="utf-8").read()
    return re.findall(motif, src)


NOMS = [("Milo", "étalon"), ("Sam", "héros · œil 29"), ("Pia", "ruban or · œil 30"), ("Gaspard", "glace · œil 31"),
        ("Mère de Sam", "pelleteuse · œil 32"), ("Homme de suie", "Anselme · braises"), ("Anselme vieux", "la fin · œil 33")]
EXPR = {"Milo": ["neutre", "colère", "surpris"], "Sam": ["neutre", "triste", "déterminé"], "Pia": ["neutre", "sourire", "surpris"],
        "Gaspard": ["neutre", "moqueur", "colère"], "Mère de Sam": ["neutre", "sourire", "triste"], "Homme de suie": ["visage", "contre-plongée", "poignet"],
        "Anselme vieux": ["neutre", "triste", "surpris"]}


def fiche():
    im = images(os.path.join(OUT, "rendu"))
    NP = len(NOMS)
    I_TETES, I_EXPR, I_SCENE, I_EXTRA = NP * 4, NP * 8, NP * 11, NP * 12
    extras = noms("FicheCadeauVide.tsx", r'\{nom: "([a-z0-9-]+)"')
    assert len(im) >= I_EXTRA + len(extras), f"rendu incomplet : {len(im)} images"
    H, PW, LAB = 400, 274, 300
    W = LAB + 4 * PW + H + 3 * (H // 2) + 20 + H
    NE = len(extras)
    HAUT = 80 + NP * H + 50 + ((NE + 5) // 6) * 380 + 20
    S = Image.new("RGB", (W, HAUT), FOND)
    d = ImageDraw.Draw(S)
    d.text((20, 18), "« Le cadeau vide » — distribution (18/12/2026) : en pied · têtes · gros plans · la place la nuit du 24", font=police, fill=(240, 236, 228))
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
    S.save(os.path.join(OUT, "fiche.jpg"), quality=86)
    print(os.path.join(OUT, "fiche.jpg"))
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
    D.save(os.path.join(OUT, "fiche-visages.jpg"), quality=86)
    print(os.path.join(OUT, "fiche-visages.jpg"))


def planche(vues, im, tous, titre, sortie, col=4, w=405):
    h = int(w * 16 / 9)
    n = len(vues)
    S = Image.new("RGB", (col * (w + 8) + 8, 70 + ((n + col - 1) // col) * (h + 8)), FOND)
    d = ImageDraw.Draw(S)
    d.text((14, 18), titre, font=police, fill=(240, 236, 228))
    for k, nom in enumerate(vues):
        i = tous.index(nom)
        x, y = 8 + (k % col) * (w + 8), 70 + (k // col) * (h + 8)
        S.paste(Image.open(im[i]).resize((w, h)), (x, y))
        d.rectangle([x, y, x + w, y + 30], fill=(0, 0, 0))
        d.text((x + 6, y + 4), nom, font=petite, fill=(255, 240, 160))
    S.save(sortie, quality=86)
    print(sortie)


def decors():
    im = images(os.path.join(OUT, "decors"))
    tous = noms("TestCadeauVide.tsx", r'\{nom: "([a-z0-9-]+)", lieu')
    assert len(im) >= len(tous), f"rendu incomplet : {len(im)} / {len(tous)}"
    place = [n for n in tous if n.startswith("place-")]
    rue_at = [n for n in tous if n.startswith("rue-") or n.startswith("atelier-")]
    objets = [n for n in tous if n not in place and n not in rue_at]
    planche(place, im, tous, "« Le cadeau vide » — la place la nuit du 24 (cvPlace)", os.path.join(OUT, "decor-1.jpg"))
    planche(rue_at, im, tous, "« Le cadeau vide » — la rue (cvRue) et l'atelier sous le cadran (cvAtelier)", os.path.join(OUT, "decor-2.jpg"))
    planche(objets, im, tous, "« Le cadeau vide » — objets et effets en situation", os.path.join(OUT, "objets.jpg"), col=5, w=380)


if QUOI in ("fiche", "tout"):
    fiche()
if QUOI in ("decors", "tout"):
    decors()
