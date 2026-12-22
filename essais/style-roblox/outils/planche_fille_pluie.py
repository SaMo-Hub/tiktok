"""Planches de la fiche des personnages de « La fille qui arrête la pluie » (v16, 22/12/2026), à partir des rendus de
`FicheFillePluie` / `FicheFillePluieGroupe` (src/t4/FicheFillePluie.tsx) dans out/t4/fillePluie/fiche/<section>/.
Usage : /usr/bin/python3 outils/planche_fille_pluie.py [tetes|eau|poses|groupe …]  → episodes/v16-fille-pluie/fiches/*.jpg
"""
import os, sys, glob
from PIL import Image, ImageDraw, ImageFont
ICI = os.path.dirname(os.path.abspath(__file__)); RAC = os.path.dirname(ICI)
SRC = f"{RAC}/out/t4/fillePluie/fiche"; DST = f"{RAC}/episodes/v16-fille-pluie/fiches"
os.makedirs(DST, exist_ok=True)
try: FONT = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Bold.ttf", 22)
except Exception: FONT = ImageFont.load_default()
TETES = ["MALO · œil 181", "SORA · œil 185", "SORA eau 0,6", "SORA_PRAIRIE", "NAO · œil 183", "MAMIE · œil 184", "PAPA", "FILLETTE", "SAUVETEUR", "MARIÉE", "MARIÉ", "figurantPluie(1)", "voisin(2)"]
ANGLES = ["face", "3/4 gauche (+40)", "3/4 droite (−40)", "profil (90)"]
def images(section):
    fs = sorted(glob.glob(f"{SRC}/{section}/*.jpeg"), key=lambda f: int(''.join(c for c in os.path.basename(f) if c.isdigit())))
    return [Image.open(f).convert("RGB") for f in fs]
def grille(ims, cols, taille, etiquettes, sortie, recad=None):
    rows = (len(ims) + cols - 1) // cols; W, H = taille
    pl = Image.new("RGB", (cols * W, rows * (H + 30)), "#16181c"); d = ImageDraw.Draw(pl)
    for i, im in enumerate(ims):
        if recad: im = im.crop(recad)
        im = im.resize((W, H), Image.LANCZOS); x, y = (i % cols) * W, (i // cols) * (H + 30)
        pl.paste(im, (x, y + 30)); d.text((x + 8, y + 4), etiquettes(i), fill="#ffd21f", font=FONT)
    pl.save(f"{DST}/{sortie}", quality=88); print(f"{DST}/{sortie}", pl.size)
for s in (sys.argv[1:] or ["tetes", "eau", "poses", "groupe"]):
    if s == "tetes": grille(images("tetes"), 4, (330, 330), lambda i: f"{TETES[i // 4]} · {ANGLES[i % 4]}", "gros-plans.jpg", (190, 150, 890, 850))
    elif s == "eau": grille(images("eau"), 3, (520, 520), lambda i: f"k {[0, 0.3, 0.6, 0.85][i // 3]} · t {[0.0, 0.37, 0.81][i % 3]} s", "sora-eau.jpg")
    elif s == "poses": grille(images("poses"), 4, (480, 480), lambda i: ["Sora prier (face)", "Sora prier (3/4)", "Nao bras croisés", "Nao à genoux", "Malo chute (dessous)", "Malo chute (côté)", "Sora laverie", "Malo de dos (sac)"][i], "poses.jpg")
    elif s == "groupe": grille(images("groupe"), 2, (1280, 720), lambda i: ["pluie : Malo, Malo sans sac, Sora (prier), Sora eau 0,6, Sora laverie, Nao, mamie", "pluie : papa, fillette, sauveteur, passant, mariée, marié", "dorée (1)", "dorée (2)"][i], "groupe.jpg")
    elif s == "essaiPrier": grille(images("essaiPrier"), 4, (400, 400), lambda i: f"essai {i // 2}", "essai-prier.jpg")
