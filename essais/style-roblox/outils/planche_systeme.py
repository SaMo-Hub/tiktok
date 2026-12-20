"""Planches de contrôle du « Système » (Anime Cube, série 4, 20/12/2026).

Rendus d'abord (entrée réduite) :
  ../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-a37.tsx FicheSysteme out/t4/systeme/rendu --sequence --image-format=jpeg --concurrency=1
  ../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-a37.tsx TestSysteme out/t4/systeme/decors --sequence --image-format=jpeg --concurrency=1
puis : /usr/bin/python3 outils/planche_systeme.py [fiche|decors|tout]
  fiche  → out/t4/systeme/fiche.jpg (une ligne par personnage : 4 angles en pied, 4 têtes, 3 gros plans) + extras.jpg
  decors → out/t4/systeme/decors.jpg (vues 9:16 de TestSysteme, nommées)
Noms relus dans les sources (TROUPE_SYSTEME, EXPR3 et EXTRAS de FicheSysteme.tsx, VUES_SYS de TestSysteme.tsx).
"""
import glob
import os
import re
import sys
from PIL import Image, ImageDraw, ImageFont

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ICI, "out/t4/systeme")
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
    troupe = re.findall(r'\["([^"]+)", "([^"]+)", [^\]]+?\]', src("TroupeSysteme.ts").split("TROUPE_SYSTEME")[1])
    NOMS = [("Milo", "étalon")] + troupe
    fs = src("FicheSysteme.tsx")
    expr = {k.strip(): [x.strip('" ').split('"')[0] for x in v.split(",")] for k, v in re.findall(r'"?([^":{,]+?)"?: \[([^\]]+?)\]', fs.split("EXPR3")[1].split(";")[0])}
    extras = re.findall(r'\{nom: "([a-z0-9-]+)"', fs)
    NP = len(NOMS)
    I_TETES, I_EXPR, I_EXTRA = NP * 4, NP * 8, NP * 11
    assert len(im) >= I_EXTRA + len(extras), f"rendu incomplet : {len(im)} images, attendu {I_EXTRA + len(extras)}"
    H, PW, LAB = 400, 274, 300
    W = LAB + 4 * PW + H + 3 * (H // 2) + 20
    S = Image.new("RGB", (W, 80 + NP * H), FOND)
    d = ImageDraw.Draw(S)
    d.text((20, 18), "« Le Système » — distribution (20/12/2026) : en pied · têtes · gros plans", font=police, fill=(240, 236, 228))
    for p, (nom, info) in enumerate(NOMS):
        y = 80 + p * H
        d.text((14, y + 150), nom, font=police, fill=(245, 240, 230))
        d.text((14, y + 196), info, font=petite, fill=(190, 186, 200))
        x = LAB
        for a in range(4):
            S.paste(Image.open(im[p * 4 + a]).crop((170, 0, 910, 1080)).resize((PW, H)), (x, y)); x += PW
        for a in range(4):
            S.paste(Image.open(im[I_TETES + p * 4 + a]).resize((H // 2, H // 2)), (x + (a % 2) * (H // 2), y + (a // 2) * (H // 2)))
        x += H
        ex = expr.get(nom, ["neutre"] * 3)
        for j in range(3):
            S.paste(Image.open(im[I_EXPR + p * 3 + j]).crop((140, 140, 940, 940)).resize((H // 2, H // 2)), (x, y + 100))
            d.text((x + 6, y + 100 + H // 2 + 4), ex[j] if j < len(ex) else "", font=petite, fill=(220, 216, 210)); x += H // 2
        d.line([(0, y + H - 1), (W, y + H - 1)], fill=(50, 52, 60), width=2)
    S.save(os.path.join(OUT, "fiche.jpg"), quality=86)
    print(os.path.join(OUT, "fiche.jpg"))
    T, C = 520, 4
    E = Image.new("RGB", (C * T + (C + 1) * 10, 60 + ((len(extras) + C - 1) // C) * (T + 10)), FOND)
    de = ImageDraw.Draw(E)
    de.text((14, 14), "Extras : écrans au-dessus des têtes, gestes du script", font=police, fill=(240, 236, 228))
    for k, n in enumerate(extras):
        cx, cy = 10 + (k % C) * (T + 10), 60 + (k // C) * (T + 10)
        E.paste(Image.open(im[I_EXTRA + k]).resize((T, T)), (cx, cy))
        de.text((cx + 8, cy + 6), n, font=petite, fill=(255, 240, 160))
    E.save(os.path.join(OUT, "extras.jpg"), quality=86)
    print(os.path.join(OUT, "extras.jpg"))


def decors():
    im = images(os.path.join(OUT, "decors"))
    noms = re.findall(r'^\s*\["([a-z0-9-]+)",', src("TestSysteme.tsx").split("VUES_SYS")[1], re.M)
    C, TW, TH = 5, 360, 640
    S = Image.new("RGB", (C * TW + (C + 1) * 10, 60 + ((len(im) + C - 1) // C) * (TH + 10)), FOND)
    d = ImageDraw.Draw(S)
    d.text((14, 14), "« Le Système » — décors (vues proches des plans)", font=police, fill=(240, 236, 228))
    for k, p in enumerate(im):
        cx, cy = 10 + (k % C) * (TW + 10), 60 + (k // C) * (TH + 10)
        S.paste(Image.open(p).resize((TW, TH)), (cx, cy))
        d.text((cx + 6, cy + 4), noms[k] if k < len(noms) else str(k), font=petite, fill=(255, 240, 160))
    S.save(os.path.join(OUT, "decors.jpg"), quality=86)
    print(os.path.join(OUT, "decors.jpg"))


if QUOI in ("fiche", "tout"):
    fiche()
if QUOI in ("decors", "tout") and os.path.isdir(os.path.join(OUT, "decors")):
    decors()
