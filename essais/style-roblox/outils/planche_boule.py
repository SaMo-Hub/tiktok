"""Planches de contrôle des références de « La boule à neige » (v06, 18/12/2026) à partir du rendu TestBoule.

  ../../node_modules/.bin/remotion render src/index.ts TestBoule episodes/v06-boule-neige-p1/fiches/brut --sequence --image-format=jpeg --concurrency=1
  /usr/bin/python3 outils/planche_boule.py [dossier_brut] [sortie_prefixe]
→ episodes/v06-boule-neige-p1/fiches/references-boule-<n>.jpg (8 vues par planche, 4 × 2, noms des vues lus dans TestBoule.tsx).
"""
import glob, os, re, sys
from PIL import Image, ImageDraw, ImageFont

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BRUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ICI, "episodes/v06-boule-neige-p1/fiches/brut")
SORTIE = sys.argv[2] if len(sys.argv) > 2 else os.path.join(ICI, "episodes/v06-boule-neige-p1/fiches/references-boule")
F = os.path.join(ICI, "public/Outfit-Black.ttf")
police = ImageFont.truetype(F, 30)
src = open(os.path.join(ICI, "src/t4/TestBoule.tsx"), encoding="utf-8").read()
noms = re.findall(r'\{nom: "([^"]+)"', src.split("export const VUES_BOULE")[1])
imgs = sorted(glob.glob(os.path.join(BRUT, "*.jpeg")), key=lambda p: int(re.findall(r"(\d+)\.jpeg$", p)[0]))
CW, CH, LAB, COLS, PAR = 360, 640, 46, 4, 8
for n in range(0, len(imgs), PAR):
    bloc = imgs[n:n + PAR]
    rows = (len(bloc) + COLS - 1) // COLS
    S = Image.new("RGB", (COLS * CW, rows * (CH + LAB)), (22, 22, 26)); d = ImageDraw.Draw(S)
    for i, p in enumerate(bloc):
        x, y = (i % COLS) * CW, (i // COLS) * (CH + LAB)
        S.paste(Image.open(p).resize((CW, CH)), (x, y + LAB))
        d.text((x + 10, y + 8), noms[n + i] if n + i < len(noms) else str(n + i), font=police, fill=(240, 236, 228))
    out = f"{SORTIE}-{n // PAR + 1}.jpg"; S.save(out, quality=88); print(out)
