#!/usr/bin/python3
"""Planches de contrôle de « La corde de lettres » (v09, 19/12/2026).
Usage : planche_corde.py grille <dossier> <sortie.jpg> [debut fin] [colonnes] [largeur_case] [--noms a,b,c]
  Assemble les images <dossier>/element-NN.jpeg (ou *.jpeg triés) de debut à fin (inclus) en grille, avec le numéro (et le nom) de
  chaque image. Ex. : planche_corde.py grille out/t4/corde/fiche episodes/v09-corde-p1/fiches/personnages.jpg 0 59 8 300
"""
import sys, glob, os
from PIL import Image, ImageDraw, ImageFont

def grille(dossier, sortie, debut=0, fin=None, cols=6, larg=300, noms=None):
    import re
    fs = sorted(glob.glob(os.path.join(dossier, "*.jpeg")) + glob.glob(os.path.join(dossier, "*.jpg")), key=lambda f: [int(x) if x.isdigit() else x for x in re.split(r"(\d+)", os.path.basename(f))])
    fin = len(fs) - 1 if fin is None else min(fin, len(fs) - 1)
    fs = fs[debut:fin + 1]
    im0 = Image.open(fs[0]); w, h = im0.size; hh = int(larg * h / w)
    rows = (len(fs) + cols - 1) // cols
    P = Image.new("RGB", (cols * larg, rows * (hh + 22)), "#111")
    d = ImageDraw.Draw(P)
    try: f = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial.ttf", 15)
    except Exception: f = ImageFont.load_default()
    for i, fp in enumerate(fs):
        x, y = (i % cols) * larg, (i // cols) * (hh + 22)
        P.paste(Image.open(fp).convert("RGB").resize((larg, hh), Image.LANCZOS), (x, y + 22))
        n = debut + i
        d.text((x + 4, y + 3), f"{n}" + (f" {noms[n]}" if noms and n < len(noms) else ""), fill="#ffd84a", font=f)
    os.makedirs(os.path.dirname(sortie) or ".", exist_ok=True)
    P.save(sortie, quality=88); print(sortie, P.size)

if __name__ == "__main__":
    a = [x for x in sys.argv[1:] if not x.startswith("--")]
    noms = None
    if "--noms" in sys.argv: noms = sys.argv[sys.argv.index("--noms") + 1].split(","); a = [x for x in a if x != sys.argv[sys.argv.index("--noms") + 1]]
    if a[0] == "grille":
        dossier, sortie = a[1], a[2]
        debut = int(a[3]) if len(a) > 3 else 0; fin = int(a[4]) if len(a) > 4 else None
        cols = int(a[5]) if len(a) > 5 else 6; larg = int(a[6]) if len(a) > 6 else 300
        grille(dossier, sortie, debut, fin, cols, larg, noms)
