"""Planches de contrôle du duo Kenzo et Ambre (nouvelle chaîne, 20/12/2026).

Rendu d'abord (entrée à part) :
  ../../node_modules/.bin/remotion render src/index-duo-fiche.tsx FicheDuo out/t4/duo/rendu --sequence --image-format=jpeg --concurrency=1
puis : /usr/bin/python3 outils/planche_duo.py [dossier de rendu] [suffixe]
  → out/t4/duo/fiche<suffixe>.jpg (une ligne par personnage : 4 angles en pied, 4 têtes ; puis échelle, bustes, le duo en lumière
    de scène ; à droite, la bande des références Toromation de out/t4/ref/duo/) + fiche-visages<suffixe>.jpg (têtes sous 4 angles
    et 5 expressions de Kenzo et d'Ambre). Les noms des extras sont relus dans EXTRAS de FicheDuo.tsx.
"""
import glob
import os
import re
import sys
from PIL import Image, ImageDraw, ImageFont

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ICI, "out/t4/duo")
REF = os.path.join(ICI, "out/t4/ref/duo")
RENDU = sys.argv[1] if len(sys.argv) > 1 else os.path.join(OUT, "rendu")
SUF = sys.argv[2] if len(sys.argv) > 2 else ""
F = os.path.join(ICI, "public/Outfit-Black.ttf")
police, petite = ImageFont.truetype(F, 34), ImageFont.truetype(F, 22)
FOND = (24, 25, 30)

NOMS = [("Milo", "étalon d'échelle"), ("Kenzo", "héros · œil 131"), ("Ambre", "héroïne · œil 132")]
EXPR = {"Kenzo": ["neutre", "sourire", "colère", "surpris", "moue blasée"], "Ambre": ["neutre", "sourire", "colère", "surpris", "joie"]}
NE = 5


def images(dossier):
    return sorted(glob.glob(os.path.join(dossier, "*.jpeg")), key=lambda p: int(re.findall(r"(\d+)\.jpeg$", p)[0]))


def extras():
    src = open(os.path.join(ICI, "src/t4/FicheDuo.tsx"), encoding="utf-8").read()
    return re.findall(r'\{nom: "([a-z0-9-]+)"', src)


def fiche():
    im = images(RENDU)
    NP = len(NOMS)
    I_TETES, I_EXPR = NP * 4, NP * 8
    I_EXTRA = I_EXPR + 2 * NE
    ex = extras()
    assert len(im) >= I_EXTRA + len(ex), f"rendu incomplet : {len(im)} images"
    H, PW, LAB = 420, 288, 280
    WG = LAB + 4 * PW + H + 20
    refs = sorted(glob.glob(os.path.join(REF, "*.jpg")))
    RW = 300
    # extras : échelle (2) et bustes (4) en vignettes de 340, scènes (3) en grand
    noms_scene = [n for n in ex if n.startswith("duo-")]
    noms_vign = [n for n in ex if not n.startswith("duo-")]
    T = 300
    HAUT = 80 + NP * H + 50 + T + 40 + (900 if len(noms_scene) == 1 else 560) + 30
    W = WG + RW * 2 + 30
    S = Image.new("RGB", (W, HAUT), FOND)
    d = ImageDraw.Draw(S)
    d.text((20, 18), "Duo Kenzo et Ambre (20/12/2026) : en pied · têtes · échelle · bustes · lumière de scène  |  références Toromation à droite", font=police, fill=(240, 236, 228))
    y0 = 80
    for p, (nom, info) in enumerate(NOMS):
        y = y0 + p * H
        d.text((14, y + 160), nom, font=police, fill=(245, 240, 230))
        d.text((14, y + 206), info, font=petite, fill=(190, 186, 200))
        x = LAB
        for a in range(4):
            S.paste(Image.open(im[p * 4 + a]).crop((170, 0, 910, 1080)).resize((PW, H)), (x, y)); x += PW
        for a in range(4):
            S.paste(Image.open(im[I_TETES + p * 4 + a]).resize((H // 2, H // 2)), (x + (a % 2) * (H // 2), y + (a // 2) * (H // 2)))
        d.line([(0, y + H - 1), (WG, y + H - 1)], fill=(50, 52, 60), width=2)
    y = y0 + NP * H + 10
    d.text((14, y), "Échelle et bustes : " + " · ".join(noms_vign), font=petite, fill=(220, 216, 210)); y += 34
    for k, n in enumerate(noms_vign):
        cx = 10 + k * (T + 8)
        if cx + T > WG: break
        S.paste(Image.open(im[I_EXTRA + ex.index(n)]).resize((T, T)), (cx, y))
        d.text((cx + 6, y + 4), n, font=petite, fill=(255, 240, 160))
    y += T + 12
    d.text((14, y), "Lumière de scène (village plein jour, de face)", font=petite, fill=(220, 216, 210)); y += 30
    TS = 900 if len(noms_scene) == 1 else 560
    for k, n in enumerate(noms_scene):
        cx = 10 + k * (TS + 10)
        S.paste(Image.open(im[I_EXTRA + ex.index(n)]).resize((TS, TS)), (cx, y))
        d.text((cx + 6, y + 4), n, font=petite, fill=(255, 240, 160))
    # bande des références (2 colonnes)
    xr = WG + 10
    d.text((xr, 50), "Références (@toromation)", font=petite, fill=(255, 220, 160))
    yr = [80, 80]
    for k, f in enumerate(refs):
        c = k % 2
        r = Image.open(f); r = r.resize((RW, int(r.height * RW / r.width)))
        if yr[c] + r.height > HAUT: continue
        S.paste(r, (xr + c * (RW + 10), yr[c])); yr[c] += r.height + 6
    S.save(os.path.join(OUT, f"fiche{SUF}.jpg"), quality=86)
    print(os.path.join(OUT, f"fiche{SUF}.jpg"))

    TV = 300
    D = Image.new("RGB", (LAB + 9 * TV, 60 + 2 * (TV + 34)), FOND)
    dd = ImageDraw.Draw(D)
    dd.text((20, 14), "Visages : face · 3/4 · profil · dos · expressions (lumière neutre)", font=police, fill=(240, 236, 228))
    for q, nom in enumerate(["Kenzo", "Ambre"]):
        p = 1 + q
        y = 60 + q * (TV + 34)
        dd.text((14, y + 110), nom, font=police, fill=(245, 240, 230)); dd.text((14, y + 156), NOMS[p][1], font=petite, fill=(190, 186, 200))
        for a in range(4):
            D.paste(Image.open(im[I_TETES + p * 4 + a]).resize((TV, TV)), (LAB + a * TV, y))
        for j in range(NE):
            D.paste(Image.open(im[I_EXPR + q * NE + j]).crop((140, 140, 940, 940)).resize((TV, TV)), (LAB + (4 + j) * TV, y))
            dd.text((LAB + (4 + j) * TV + 6, y + TV + 4), EXPR[nom][j], font=petite, fill=(220, 216, 210))
    D.save(os.path.join(OUT, f"fiche-visages{SUF}.jpg"), quality=86)
    print(os.path.join(OUT, f"fiche-visages{SUF}.jpg"))


fiche()
