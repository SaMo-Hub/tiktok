"""Planches de contrôle du décor de « La jourNuit grise » (v07, 19/12/2026) à partir du rendu TestJourNuit.

  ../../node_modules/.bin/remotion render src/index-v18-decor.tsx TestJourNuit out/t4/jourNuit/decor-brut --sequence --image-format=jpeg --concurrency=1
  /usr/bin/python3 outils/planche_jourNuit_decor.py [dossier_brut] [sortie_prefixe]
→ out/t4/jourNuit/decor-<n>.jpg (8 vues par planche, 4 × 2, noms des vues lus dans TestJourNuit.tsx).
"""
import glob, os, re, sys
from PIL import Image, ImageDraw, ImageFont

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BRUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ICI, "out/t4/jourNuit/decor-brut")
SORTIE = sys.argv[2] if len(sys.argv) > 2 else os.path.join(ICI, "out/t4/jourNuit/decor")
F = os.path.join(ICI, "public/Outfit-Black.ttf")
police = ImageFont.truetype(F, 30)
src = open(os.path.join(ICI, "src/t4/TestJourNuit.tsx"), encoding="utf-8").read()
noms = re.findall(r'\{nom: "([^"]+)"', src.split("export const VUES_JN")[1])
imgs = sorted(glob.glob(os.path.join(BRUT, "*.jpeg")), key=lambda p: int(re.findall(r"(\d+)\.jpeg$", p)[0]))[1:]  # l'image 0 est l'échauffement
CW, CH, LAB, COLS, PAR = 360, 640, 46, 6, 12
for n in range(0, len(imgs), PAR):
    bloc = imgs[n:n + PAR]
    rows = (len(bloc) + COLS - 1) // COLS
    S = Image.new("RGB", (COLS * CW, rows * (CH + LAB)), (22, 22, 26)); d = ImageDraw.Draw(S)
    for i, p in enumerate(bloc):
        x, y = (i % COLS) * CW, (i // COLS) * (CH + LAB)
        S.paste(Image.open(p).resize((CW, CH)), (x, y + LAB))
        d.text((x + 10, y + 8), noms[n + i] if n + i < len(noms) else str(n + i), font=police, fill=(240, 236, 228))
    out = f"{SORTIE}-{n // PAR + 1}.jpg"; S.save(out, quality=88); print(out)
