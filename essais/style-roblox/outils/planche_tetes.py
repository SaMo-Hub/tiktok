#!/usr/bin/env python3
"""Planche « têtes » : gros plans recadrés de Milo et de Côme dans chaque vue de TestDecors où leur tête est assez grande,
avant | après. Projette la tête (pied + 4,7) avec la caméra de la vue. Usage : python3 outils/planche_tetes.py [apres] [sortie]"""
import os, re, sys, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont
os.chdir(os.path.join(os.path.dirname(__file__), ".."))
APRES = sys.argv[1] if len(sys.argv) > 1 else "out/t4/lumiere-v2/apres"
OUT = sys.argv[2] if len(sys.argv) > 2 else "out/t4/lumiere-v2/planches/tetes.jpg"
AVANT = "out/t4/lumiere-v2/avant"
src = open("src/t4/TestDecors.tsx").read()
lignes = [l for l in src.splitlines() if re.search(r'\{lieu: "\w+", nom:', l)]
num = lambda s: [float(x) for x in s.split(",")]
def img(d, i):
    for n in (f"{d}/element-{i:02d}.jpeg", f"{d}/element-{i}.jpeg"):
        if os.path.exists(n): return n
def proj(de, vers, fov, p):
    de, vers, p = map(np.array, (de, vers, p)); f = vers - de; f /= np.linalg.norm(f)
    r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); v = p - de; z = v @ f
    t = math.tan(math.radians(fov) / 2); return 540 + (v @ r) / (z * t * 9 / 16) * 540, 960 - (v @ u) / (z * t) * 960, 1.25 / (2 * z * t) * 1920
try: F = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Bold.ttf", 18)
except Exception: F = ImageFont.load_default()
cases = []
for i, l in enumerate(lignes):
    nom = re.search(r'nom: "([\w-]+)"', l).group(1)
    de, vers = num(re.search(r'de: \[([^\]]+)\]', l).group(1)), num(re.search(r'vers: \[([^\]]+)\]', l).group(1))
    fov = float((re.search(r'fov: ([\d.]+)', l) or [0, 40])[1])
    for qui, x, z in re.findall(r'A\((MILO_MAGE|MILO|COME), ([-\d.]+), ([-\d.]+)', l):
        cx, cy, h = proj(de, vers, fov, [float(x), 4.75, float(z)])
        if h < 150 or not (0 < cx < 1080 and 0 < cy < 1920): continue
        s = int(h * 2.1); box = (int(cx - s / 2), int(cy - s * 0.55), int(cx + s / 2), int(cy + s * 0.45))
        cases.append((f"{nom} · {'Côme' if qui == 'COME' else 'Milo'}", [Image.open(img(d, i)).convert("RGB").crop(box).resize((300, 300), Image.LANCZOS) for d in (AVANT, APRES)]))
n = 4; rows = (len(cases) + n - 1) // n; cw, ch = 2 * 300 + 4, 300 + 26
im = Image.new("RGB", (n * cw + (n - 1) * 14, rows * ch + (rows - 1) * 10), "#000"); d = ImageDraw.Draw(im)
for k, (t, (a, b)) in enumerate(cases):
    x, y = (k % n) * (cw + 14), (k // n) * (ch + 10)
    im.paste(a, (x, y + 26)); im.paste(b, (x + 304, y + 26)); d.text((x + 4, y + 3), "avant | après · " + t, fill="#9fe3ff", font=F)
im.save(OUT, quality=88); print(OUT, len(cases), "têtes")
