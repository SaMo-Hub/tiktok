#!/usr/bin/env python3
"""Planche « Lumière v5 » : pour chaque plan, v7 | v8 | image de référence proche (The Black Orb).
  python3 outils/planche_contraste.py <avant> <après> <sortie.jpg>   (dossiers RelectureFlamme pas 0,5 sansTexte)"""
import sys, os
from PIL import Image, ImageDraw, ImageFont
FONTE = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial.ttf", 13)
R = "out/t4/ref"
# (indice d'image à 0,5 s, plan, lieu, référence)
CHOIX = [
    (0, "1", "salle", "decors/salle/Dg6Gv4eRhix-30.jpg"), (8, "4", "salle", "decors/salle/Dg6Gv4eRhix-31.jpg"),
    (22, "11", "salle", "lumiere/salle-4.jpg"), (49, "22", "salle", "decors/salle/Dg6Gv4eRhix-32.jpg"),
    (58, "28", "salle", "lumiere/visage-1.jpg"), (67, "34", "salle", "lumiere/salle-1.jpg"),
    (9, "5b", "ville", "decors/village/Dg6Gv4eRhix-3.jpg"), (13, "7b", "ville", "decors/village/Dg6Gv4eRhix-5.jpg"),
    (18, "10", "ville soir", "decors/village/Dg6Gv4eRhix-8.jpg"), (24, "13", "champs", "decors/village/Dg6Gv4eRhix-10.jpg"),
    (28, "14", "chaumière", "lumiere/bougies-2.jpg"), (38, "18", "chaumière", "lumiere/bougies-3.jpg"), (121, "59", "chaumière", "decors/chaumiere/Dg6Gv4eRhix-19.jpg"),
    (72, "36", "salle sombre", "lumiere/visage-3.jpg"), (84, "41", "salle sombre", "lumiere/violet-2.jpg"), (101, "51", "orbe sombre", "decors/salle/Dg6Gv4eRhix-29.jpg"),
    (113, "57", "vide", "lumiere/vide-2.jpg"),
    (125, "61", "toit nuit", "decors/nuit/Dg63r-hxMMD-23.jpg"), (131, "64", "ville noire", "decors/nuit/Dg63r-hxMMD-22.jpg"), (149, "70", "directrice", "decors/nuit/Dg63r-hxMMD-34.jpg"),
]
av, ap, sortie = sys.argv[1:4]
def img(d, i):
    fs = sorted(f for f in os.listdir(d) if f.endswith((".jpeg", ".jpg", ".png"))); return os.path.join(d, fs[i])
w, h, T = 180, 320, 18
cols = 4
rows = (len(CHOIX) + cols - 1) // cols
P = Image.new("RGB", (cols * (3 * w + 12), rows * (h + T)), "#111"); D = ImageDraw.Draw(P)
for k, (i, n, lieu, ref) in enumerate(CHOIX):
    x0, y0 = (k % cols) * (3 * w + 12), (k // cols) * (h + T)
    for j, f in enumerate([img(av, i), img(ap, i), os.path.join(R, ref)]):
        P.paste(Image.open(f).convert("RGB").resize((w, h)), (x0 + j * w, y0 + T))
    D.text((x0 + 4, y0 + 3), f"plan {n} · {lieu}   v7 | v8 | référence", fill="#ddd", font=FONTE)
P.save(sortie, quality=88)
