"""Planches de contrôle de « Doomsday » (a49, Anime Cube, 20/12/2026).

Rendus d'abord (entrée réduite) :
  ../../node_modules/.bin/remotion render src/index-a49.tsx FicheDoomsday out/t4/doomsday/rendu --sequence --image-format=jpeg --concurrency=1
  ../../node_modules/.bin/remotion render src/index-a49.tsx TestDoomsday out/t4/doomsday/decors --sequence --image-format=jpeg --concurrency=1
puis : /usr/bin/python3 outils/planche_doomsday.py [fiche|decors|tout]
  fiche  → out/t4/doomsday/fiche.jpg (une ligne par personnage : 4 angles en pied, 4 têtes, 3 gros plans, la place ; puis les extras)
           + fiche-visages.jpg
  decors → out/t4/doomsday/decors.jpg (toutes les vues 9:16 de TestDoomsday, nommées)
Noms relus dans les sources (FICHE_DD / TROUPE_DOOMSDAY, EXTRAS de FicheDoomsday.tsx, VUES_DD de TestDoomsday.tsx).
"""
import glob
import os
import re
import sys
from PIL import Image, ImageDraw, ImageFont

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ICI, "out/t4/doomsday")
F = os.path.join(ICI, "public/Outfit-Black.ttf")
police, petite = ImageFont.truetype(F, 34), ImageFont.truetype(F, 22)
FOND = (24, 25, 30)
QUOI = sys.argv[1] if len(sys.argv) > 1 else "tout"


def images(dossier):
    return sorted(glob.glob(os.path.join(dossier, "*.jpeg")), key=lambda p: int(re.findall(r"(\d+)\.jpeg$", p)[0]))


def src(f):
    return open(os.path.join(ICI, "src/t4", f), encoding="utf-8").read()


def fiche():
    im = images(os.path.join(OUT, "rendu"))
    troupe = re.findall(r'\["([^"]+)", "([^"]+)", [^\]]+?\]', src("TroupeDoomsday.ts").split("TROUPE_DOOMSDAY")[1])
    NOMS = [("Milo", "étalon")] + troupe
    fs = src("FicheDoomsday.tsx")
    expr = {k.strip(): v.split('", "') for k, v in re.findall(r'"?([^":{]+?)"?: \["([^\]]+?)"\]', fs.split("EXPR3")[1].split(";")[0])}
    extras = re.findall(r'\{nom: "([a-z0-9-]+)"', fs)
    NP = len(NOMS)
    I_TETES, I_EXPR, I_SCENE, I_EXTRA = NP * 4, NP * 8, NP * 11, NP * 12
    assert len(im) >= I_EXTRA + len(extras), f"rendu incomplet : {len(im)} images, attendu {I_EXTRA + len(extras)}"
    H, PW, LAB = 400, 274, 300
    W = LAB + 4 * PW + H + 3 * (H // 2) + 20 + H
    NE = len(extras)
    HAUT = 80 + NP * H + 50 + ((NE + 5) // 6) * 380 + 20
    S = Image.new("RGB", (W, HAUT), FOND)
    d = ImageDraw.Draw(S)
    d.text((20, 18), "« Doomsday » — distribution (20/12/2026) : en pied · têtes · gros plans · la place du village", font=police, fill=(240, 236, 228))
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
        ex = expr.get(nom, ["visage", "contre-plongée", "profil"] if nom.startswith("Fatalis") else ["neutre"] * 3)
        for j in range(3):
            S.paste(Image.open(im[I_EXPR + p * 3 + j]).crop((140, 140, 940, 940)).resize((H // 2, H // 2)), (x, y + 100))
            d.text((x + 6, y + 100 + H // 2 + 4), ex[j] if j < len(ex) else "", font=petite, fill=(220, 216, 210)); x += H // 2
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


def decors():
    im = images(os.path.join(OUT, "decors"))
    noms = re.findall(r'\{nom: "([a-z0-9-]+)", lieu', src("TestDoomsday.tsx"))
    C, w, h = 6, 360, 640
    n = min(len(im), len(noms))
    rangs = (n + C - 1) // C
    S = Image.new("RGB", (C * (w + 8) + 8, rangs * (h + 40) + 60), FOND)
    d = ImageDraw.Draw(S)
    d.text((14, 12), "« Doomsday » — décors et objets (TestDoomsday)", font=police, fill=(240, 236, 228))
    for k in range(n):
        x, y = 8 + (k % C) * (w + 8), 56 + (k // C) * (h + 40)
        S.paste(Image.open(im[k]).resize((w, h)), (x, y))
        d.text((x + 4, y + h + 4), f"{k} {noms[k]}", font=petite, fill=(255, 240, 160))
    S.save(os.path.join(OUT, "decors.jpg"), quality=84)
    print(os.path.join(OUT, "decors.jpg"))


if QUOI in ("fiche", "tout"):
    fiche()
if QUOI in ("decors", "tout"):
    decors()


def retouches():
    """Avant / après des retouches du 20/12 (grand-père, Thor, Hulk) : rendu-avant/ contre rendu/ ; → retouches-avant-apres.jpg."""
    av, ap = images(os.path.join(OUT, "rendu-avant")), images(os.path.join(OUT, "rendu"))
    lignes = [(4, "Grand-père"), (8, "Thor"), (9, "Hulk")]
    NP = 12
    I_TETES, I_EXPR = NP * 4, NP * 8
    T, PW, LAB = 300, 205, 260
    W = LAB + 4 * PW + 4 * T + 3 * T
    S = Image.new("RGB", (W, 60 + len(lignes) * 2 * (T + 10)), FOND)
    d = ImageDraw.Draw(S)
    d.text((20, 14), "« Doomsday » — retouches : grand-père, Thor, Hulk (avant / après)", font=police, fill=(240, 236, 228))
    y = 60
    for p, nom in lignes:
        for etiquette, im in (("avant", av), ("après", ap)):
            d.text((14, y + 100), nom, font=police, fill=(245, 240, 230)); d.text((14, y + 146), etiquette, font=police, fill=(255, 220, 120) if etiquette == "après" else (170, 170, 180))
            x = LAB
            for a in range(4):
                S.paste(Image.open(im[p * 4 + a]).crop((170, 0, 910, 1080)).resize((PW, T)), (x, y)); x += PW
            for a in range(4):
                S.paste(Image.open(im[I_TETES + p * 4 + a]).resize((T, T)), (x, y)); x += T
            for j in range(3):
                S.paste(Image.open(im[I_EXPR + p * 3 + j]).crop((140, 140, 940, 940)).resize((T, T)), (x, y)); x += T
            y += T + 10
    S.save(os.path.join(OUT, "retouches-avant-apres.jpg"), quality=86)
    print(os.path.join(OUT, "retouches-avant-apres.jpg"))


if QUOI == "retouches":
    retouches()
