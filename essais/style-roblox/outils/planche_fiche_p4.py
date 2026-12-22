"""Planche de la fiche de l'étape A de « Le mur d'eau » p4 : 4 colonnes de vignettes légendées. Usage : /usr/bin/python3 outils/planche_fiche_p4.py [dossier] [sortie.png]"""
import sys
from PIL import Image, ImageDraw, ImageFont
d = sys.argv[1] if len(sys.argv) > 1 else "out/t4/mureau/p4/fiche"
out = sys.argv[2] if len(sys.argv) > 2 else "out/t4/mureau/p4/fiche-decors.png"
NOMS = ["Salle de classe côté sable (7a)", "File d'attente + panneau (2a)", "Boulanger trempé, baguette molle (3c/3d)", "Maire coincé, côté sable (4a)",
        "Maire coincé, côté eau (4b)", "Mère, cartons, scotch (19a)", "Larmes-bulles, gros plan (20b)", "Date : état 1 (10b, floue)",
        "Date : état 2 (11a)", "Date : état 3 (11a, illisible)", "Date : état 4 (14a, « 24.12 »)", "Pompier, main dans la pince (5a)"]
W, H, C = 396, 704, 4
f = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 20)
n = len(NOMS); R = (n + C - 1) // C
im = Image.new("RGB", (C * (W + 6) + 6, R * (H + 34) + 6), (24, 24, 28)); g = ImageDraw.Draw(im)
for i, nom in enumerate(NOMS):
    v = Image.open(f"{d}/element-{i:02d}.png").convert("RGB").resize((W, H), Image.LANCZOS)
    x, y = 6 + (i % C) * (W + 6), 6 + (i // C) * (H + 34)
    im.paste(v, (x, y + 28)); g.text((x + 4, y + 3), nom, fill=(255, 255, 255), font=f)
im.save(out); print(out, im.size)
