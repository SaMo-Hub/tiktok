"""Planches de forme des personnages du « Roi Démon » (a52, 21/12/2026) : tête plus carrée et corps réduit (retours de Sacha).

Rendu d'abord : ../../node_modules/.bin/remotion render src/index-a52-fiche.tsx FicheRoiDemonForme out/t4/roi-demon/forme --sequence --image-format=jpeg --concurrency=1 --frames=0-44 --timeout=120000
puis : /usr/bin/python3 outils/planche_roi_demon_forme.py
  → out/t4/roi-demon/tete-carree.jpg (Haru, Aiko, Tenzo × ronde | k 0,5 | k 0,8, face · 3/4 · profil ; référence de l'original à droite)
  → out/t4/roi-demon/corps.jpg (corps 1 | 0,9 | 0,82 sous la tête carrée, pied face · 3/4, même caméra ; référence à droite)
L'ordre recopie `VUES_FORME` de src/t4/FicheRoiDemon.tsx.
"""
import glob
import os
import re
from PIL import Image, ImageDraw, ImageFont

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ICI, "out/t4/roi-demon")
REF = os.path.join(ICI, "episodes/a52-roi-demon/reference/persos")
F = os.path.join(ICI, "public/Outfit-Black.ttf")
police, petite = ImageFont.truetype(F, 34), ImageFont.truetype(F, 22)
FOND = (24, 25, 30)
PERSOS = ["haru", "aiko", "tenzo"]
NOMS = {"haru": "Haru", "aiko": "Aiko (tête v1)", "tenzo": "Tenzo (v1)"}
REFS = {"haru": ("t11.jpg", (0, 120, 720, 1020)), "aiko": ("t72.jpg", (0, 60, 720, 960)), "tenzo": ("t60.5.jpg", (120, 40, 720, 790))}
REFS_PIED = {"haru": ("t25.jpg", (150, 250, 570, 775)), "aiko": ("t81.jpg", (0, 80, 720, 980)), "tenzo": ("t60.5.jpg", (60, 0, 720, 825))}


def images():
    d = os.path.join(OUT, "forme")
    return sorted(glob.glob(os.path.join(d, "*.jpeg")), key=lambda p: int(re.findall(r"(\d+)\.jpeg$", p)[0]))


def planche(nom, titre, niveaux, angles, debut, crop, refs, H):
    im = images()
    LAB, G = 260, 6
    t0 = Image.open(im[0])
    tw = round((crop[2] - crop[0]) * H / (crop[3] - crop[1]))
    rw = round(H * 0.8)
    W = LAB + len(niveaux) * (len(angles) * (tw + G) + 24) + rw + 20
    S = Image.new("RGB", (W, 80 + 40 + len(PERSOS) * (H + 40)), FOND)
    d = ImageDraw.Draw(S)
    d.text((20, 18), titre, font=police, fill=(240, 236, 228))
    x = LAB
    for lv in niveaux:
        d.text((x + 6, 82), lv, font=petite, fill=(255, 220, 120)); x += len(angles) * (tw + G) + 24
    d.text((x + 6, 82), "original", font=petite, fill=(255, 220, 120))
    k = debut
    for p, n in enumerate(PERSOS):
        y = 120 + p * (H + 40)
        d.text((14, y + H // 2 - 20), NOMS[n], font=police, fill=(245, 240, 230))
        x = LAB
        for lv in niveaux:
            for a in angles:
                S.paste(Image.open(im[k]).crop(crop).resize((tw, H)), (x, y)); d.text((x + 4, y + H + 4), a, font=petite, fill=(200, 196, 190)); x += tw + G; k += 1
            x += 24
        f, box = refs[n]
        r = Image.open(os.path.join(REF, f)).crop(box); r = r.resize((round(r.width * H / r.height), H)).crop((0, 0, min(rw, round(r.width * H / r.height)), H))
        S.paste(r, (x, y))
    S.save(os.path.join(OUT, nom), quality=86)
    print(os.path.join(OUT, nom))


planche("tete-carree.jpg", "Tête plus carrée (`teteCarree`) : ronde actuelle | niveau 1 (k 0,5) | niveau 2 (k 0,8)",
        ["ronde (actuelle)", "niveau 1 : k 0,5", "niveau 2 : k 0,8"], ["face", "3/4", "profil"], 0, (140, 120, 940, 1120), REFS, 330)
planche("corps.jpg", "Corps réduit sous la tête (`corpsK`, tête carrée k 0,8, même caméra) : 1 (actuel) | 0,9 | 0,82",
        ["corps 1 (actuel)", "corps 0,9", "corps 0,82"], ["face", "3/4"], 27, (220, 0, 860, 1350), REFS_PIED, 520)
