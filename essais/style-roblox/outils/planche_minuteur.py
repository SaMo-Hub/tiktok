"""Planches de « Le minuteur » : /usr/bin/python3 outils/planche_minuteur.py [persos|minuteur|decors …] → out/t4/minuteur/*.jpg.
Lit les images brutes rendues dans out/t4/minuteur/brut-<persos|groupe|minuteur|decors>/."""
import glob, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
R = Path(__file__).resolve().parents[1] / "out/t4/minuteur"
F = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Bold.ttf", 20)
def images(d): return [Image.open(p).convert("RGB") for p in sorted(glob.glob(str(R / d / "*.jpeg")), key=lambda p: int("".join(c for c in Path(p).stem if c.isdigit())))]
def etiq(im, t):
    d = ImageDraw.Draw(im); d.rectangle([0, 0, d.textlength(t, font=F) + 14, 28], fill=(10, 10, 14)); d.text((7, 3), t, font=F, fill=(255, 255, 255)); return im
def noms(var):
    import re
    s = (R.parents[2] / "src/t4/FicheMinuteur.tsx").read_text()
    return s
def grille(ims, cols, w, h):
    g = Image.new("RGB", (cols * w, ((len(ims) + cols - 1) // cols) * h), (30, 30, 36))
    for i, im in enumerate(ims): g.paste(im.resize((w, h), Image.LANCZOS), ((i % cols) * w, (i // cols) * h))
    return g
PERSOS = ["HUGO", "HUGO trempé", "LILA", "LILA pyjama", "LILA blouse", "LILA vélo ~10", "LILA ado ~17", "LILA mariée ~28", "LILA ~80", "MAMAN", "MÉDECIN", "GRAND-PÈRE"]
def persos():
    b = images("brut-persos"); n = len(PERSOS) * 3
    noms_ = [f"{p} {a}" for p in PERSOS for a in ("face", "3/4", "profil")]
    reste = [f"passant {i}" for i in range(1, 9)] + ["ado 1", "ado 2", "couple H", "couple F", "infirmière"] + [f"Hugo {e}" for e in ("sourire", "rire", "triste", "surpris")] + [f"Lila {e}" for e in ("sourire", "rire", "triste", "malheureux")]
    noms_ += reste
    for im, t in zip(b, noms_): etiq(im, t)
    # 6 colonnes : deux personnages (face, 3/4, profil) par rangée
    haut = grille(b[:n], 6, 330, 330); bas = grille(b[n:], 7, int(330 * 6 / 7), int(330 * 6 / 7))
    gr = images("brut-groupe"); gr = [etiq(g.resize((haut.width, int(g.height * haut.width / g.width))), t) for g, t in zip(gr, ["famille (à l'échelle)", "âges de Lila, ados, couple, infirmière", "passants"])]
    out = Image.new("RGB", (haut.width, haut.height + bas.height + sum(g.height for g in gr)), (30, 30, 36))
    y = 0
    for im in [haut, *gr, bas]: out.paste(im, (0, y)); y += im.height
    out.save(R / "fiche-persos.jpg", quality=88)
def minuteur():
    b = images("brut-minuteur")
    for im, t in zip(b, ["insert 2 J 21:14:06", "insert 68 A 114 J", "insert 00:49:12", "insert 70 A", "poignet plan moyen (Hugo)", "poignet plan moyen (Lila)", "les deux poignets", "le boîtier seul"]):
        d = ImageDraw.Draw(im); d.rectangle([0, 0, 640, 56], fill=(10, 10, 14)); d.text((14, 12), t, font=ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Bold.ttf", 32), fill=(255, 255, 255))
    grille(b, 4, 540, 960).save(R / "minuteur.jpg", quality=90)
def decors():
    b = images("brut-decors")
    T = ["jardin devant", "jardin nuit", "cuisine matin", "cuisine nuit", "couloir / porte", "chambre Hugo", "chambre Lila soir", "chambre Lila matin", "salon cabane", "salon photo", "rue", "fête foraine", "restaurant", "cabinet médecin", "hôpital orage", "toit lever", "route orage", "lumière dorée"]
    for im, t in zip(b, T): etiq(im, t)
    grille(b, 6, 450, 800).save(R / "decors.jpg", quality=88)
for k in (sys.argv[1:] or ["persos", "minuteur", "decors"]):
    {"persos": persos, "minuteur": minuteur, "decors": decors}[k](); print(k, "ok")
