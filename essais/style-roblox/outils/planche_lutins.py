"""Planches de contrôle de « Les lutins » (v03, 17/12/2026) à partir des rendus FicheLutins / TestLutins.

Rendus d'abord (une section par dossier) :
  ../../node_modules/.bin/remotion render src/index.ts FicheLutins episodes/v03-lutins-p1/fiches/brut-<section> --sequence --image-format=jpeg --concurrency=1 --props='{"section":"<section>"}'
  ../../node_modules/.bin/remotion render src/index.ts TestLutins episodes/v03-lutins-p1/fiches/brut-lieux --sequence --image-format=jpeg --concurrency=1
puis : /usr/bin/python3 outils/planche_lutins.py [section…]  →  episodes/v03-lutins-p1/fiches/<section>.png
Sections : persos (4 angles en pied + 4 têtes par personnage), rang, pouf, chien, objets, visages, lieux.
"""
import glob, os, re, sys
from PIL import Image, ImageDraw, ImageFont

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOS = os.path.join(ICI, "episodes/v03-lutins-p1/fiches")
F = os.path.join(ICI, "public/Outfit-Black.ttf")
police, petite = ImageFont.truetype(F, 34), ImageFont.truetype(F, 22)
NOMS = [("Mamie", "œil 28 · 1,45 m"), ("Mamie lutin", "photo du buffet"), ("Mère Noël", "barbe décollée"), ("Maman", "œil 21 · manteau"), ("Maman", "maison"),
        ("Boulanger", "œil 07 · banane"), ("Boulanger", "lutin · mini-bonnet"), ("Léo", "lutin"), ("Léo", "en chaussettes"), ("Papi", "lutin"), ("Papi", "lutin · manteau PN"),
        ("Le maire", "au lit"), ("Le maire", "talonnettes"), ("Le maire", "manteau PN (p2)"), ("Vieux lutin", "atelier"), ("Lutin", "figurantLutin(1)"), ("Lutine", "figurantLutin(6)"), ("Maman", "lutin (p2)")]


def images(dossier):
    l = glob.glob(os.path.join(DOS, dossier, "*.jpeg")) + glob.glob(os.path.join(DOS, dossier, "*.png"))
    return sorted(l, key=lambda p: int(re.findall(r"(\d+)\.(?:jpeg|png)$", p)[0]))


def titre(S, txt):
    ImageDraw.Draw(S).text((20, 16), txt, font=police, fill=(240, 236, 228))


def persos():
    pied, tetes = images("brut-persos"), images("brut-tetes")
    NP = len(NOMS); H, PW, LAB = 380, 260, 300
    lignes = [NOMS[i:i + 9] for i in range(0, NP, 9)]
    for n, bloc in enumerate(lignes):
        S = Image.new("RGB", (LAB + 4 * PW + H, 70 + len(bloc) * H), (24, 25, 30)); d = ImageDraw.Draw(S)
        titre(S, f"« Les lutins » — personnages ({n + 1}/{len(lignes)}) : en pied (face, 3/4, profil, dos) · têtes")
        for j, (nom, info) in enumerate(bloc):
            p = n * 9 + j; y = 70 + j * H
            d.text((14, y + 140), nom, font=police, fill=(245, 240, 230)); d.text((14, y + 186), info, font=petite, fill=(190, 186, 200))
            x = LAB
            for a in range(4):
                if p * 4 + a < len(pied): S.paste(Image.open(pied[p * 4 + a]).crop((190, 0, 890, 1080)).resize((PW, H)), (x, y))
                x += PW
            for a in range(4):
                if p * 4 + a < len(tetes): S.paste(Image.open(tetes[p * 4 + a]).resize((H // 2, H // 2)), (x + (a % 2) * (H // 2), y + (a // 2) * (H // 2)))
        S.save(os.path.join(DOS, f"persos-{n + 1}.png")); print(os.path.join(DOS, f"persos-{n + 1}.png"))


def grille(section, txt, cols=4, taille=480, vertical=False):
    l = images(f"brut-{section}")
    if not l: print("rien pour", section); return
    w, h = (taille, int(taille * 16 / 9)) if vertical else (taille, taille)
    rangs = (len(l) + cols - 1) // cols
    S = Image.new("RGB", (cols * w, 70 + rangs * h), (24, 25, 30)); titre(S, txt); d = ImageDraw.Draw(S)
    for i, p in enumerate(l):
        x, y = (i % cols) * w, 70 + (i // cols) * h
        S.paste(Image.open(p).resize((w, h)), (x, y)); d.text((x + 8, y + 6), str(i), font=petite, fill=(255, 255, 0))
    S.save(os.path.join(DOS, f"{section}.png")); print(os.path.join(DOS, f"{section}.png"))


GP = ["MAMIE", "MAMIE_LUTIN", "mereNoel(0)", "mereNoel(0.35)", "MAMAN", "MAMAN_MAISON", "MAMAN_LUTIN", "BOULANGER", "BOULANGER_LUTIN",
      "LEO_LUTIN", "LEO_CHAUSSETTES", "PAPI_LUTIN", "PAPI_LUTIN_PN", "MAIRE_NUIT", "MAIRE_TALONS", "MAIRE_LUTIN", "MAIRE_PN",
      "VIEUX_LUTIN", "VIEUX_PN (LutinsP2)", "PASSANT_LUTIN"]


def gros_plans(nom="planche"):
    """Gros plans des têtes (section grosPlans, 4 angles : face, 3/4 gauche, 3/4 droit, profil), rendus dans gros-plans/brut.
    Deux planches (10 tenues chacune) : gros-plans/<nom>-1.png, -2.png."""
    l = images("gros-plans/brut"); C = 360; LAB = 300
    for n in range(0, len(GP), 10):
        bloc = GP[n:n + 10]
        S = Image.new("RGB", (LAB + 4 * C, 70 + len(bloc) * C), (24, 25, 30)); d = ImageDraw.Draw(S)
        titre(S, f"« Les lutins » — gros plans des têtes ({n // 10 + 1}/2) : face · 3/4 · 3/4 · profil")
        for j, t in enumerate(bloc):
            y = 70 + j * C; d.text((14, y + C // 2 - 20), t, font=petite if len(t) > 14 else police, fill=(245, 240, 230))
            for a in range(4):
                k = (n + j) * 4 + a
                if k < len(l): S.paste(Image.open(l[k]).resize((C, C)), (LAB + a * C, y))
        out = os.path.join(DOS, "gros-plans", f"{nom}-{n // 10 + 1}.png"); S.save(out); print(out)


if __name__ == "__main__":
    if sys.argv[1:2] == ["gros-plans"]: gros_plans(*(sys.argv[2:3] or [])); sys.exit()
    voulu = sys.argv[1:] or ["persos", "rang", "pouf", "chien", "objets", "visages", "lieux"]
    for s in voulu:
        if s == "persos": persos()
        elif s == "lieux": grille("lieux", "« Les lutins » — lieux (TestLutins, 9:16)", cols=6, taille=360, vertical=True)
        else: grille(s, f"« Les lutins » — {s}", cols=4 if s != "visages" else 7, taille=480 if s != "visages" else 300)
