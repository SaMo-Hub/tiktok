"""Planche référence (vidéo originale) | nous, une ligne par paire : out/t4/jourNuit/ref-vs-nous.jpg.
Références : out/t4/jourNuit/ref/c_<t>.jpg (images de l'original recadrées) ; nos vues : out/t4/jourNuit/decor-brut (rendu TestJourNuit)
et carte-brut (rendu CarteJourNuit). /usr/bin/python3 outils/planche_jn_ref.py"""
import glob, os, re
from PIL import Image, ImageDraw, ImageFont

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
J = os.path.join(ICI, "out/t4/jourNuit")
num = lambda p: int(re.findall(r"(\d+)\.jpeg$", p)[0])
src = open(os.path.join(ICI, "src/t4/TestJourNuit.tsx"), encoding="utf-8").read()
noms = re.findall(r'\{nom: "([^"]+)"', src.split("export const VUES_JN")[1])
brut = sorted(glob.glob(J + "/decor-brut/*.jpeg"), key=num)[1:]
vues = dict(zip(noms, brut))
vues["carte-1a"] = sorted(glob.glob(J + "/carte-brut/*.jpeg"), key=num)[0]
PAIRES = [("0.3", "carte-1a"), ("3.9", "carte-1a"), ("13.9", "quai-crepuscule"), ("19.7", "quai-jour"), ("9.5", "riviere-jour"), ("10.4", "boulangerie-facade"),
          ("11.0", "linge"), ("40.5", "roseaux"), ("49.9", "barque-deux"), ("47.5", "soleil-moitie"), ("109.0", "soleil-moitie"), ("120.5", "filet"), ("124.0", "etoiles"), ("146.9", "rue-nuit"), ("149.1", "riviere-nuit")]
CW, CH, LAB = 360, 640, 40
F = ImageFont.truetype(os.path.join(ICI, "public/Outfit-Black.ttf"), 24)
COL = 2  # deux paires par rangée
S = Image.new("RGB", (COL * (2 * CW + 24), ((len(PAIRES) + 1) // COL) * (CH + LAB)), (22, 22, 26)); d = ImageDraw.Draw(S)
for i, (t, v) in enumerate(PAIRES):
    x, y = (i % COL) * (2 * CW + 24), (i // COL) * (CH + LAB)
    r = Image.open(f"{J}/ref/c_{t}.jpg"); w, h = r.size; k = min(CW / w, CH / h); r = r.resize((int(w * k), int(h * k)))
    S.paste(r, (x + (CW - r.width) // 2, y + LAB + (CH - r.height) // 2))
    S.paste(Image.open(vues[v]).resize((CW, CH)), (x + CW + 4, y + LAB))
    d.text((x + 8, y + 7), f"original {t} s", font=F, fill=(240, 236, 228)); d.text((x + CW + 12, y + 7), f"nous : {v}", font=F, fill=(255, 210, 120))
S.save(J + "/ref-vs-nous.jpg", quality=87); print(J + "/ref-vs-nous.jpg", S.size)
