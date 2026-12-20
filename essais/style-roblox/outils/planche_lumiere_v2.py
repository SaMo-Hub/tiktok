#!/usr/bin/env python3
"""Planches « Lumière v2 » : pour chaque vue de TestDecors, référence | avant | après, une planche par lieu + synthèse.
Usage : python3 outils/planche_lumiere_v2.py [dossier_apres] [dossier_planches] [--lieu salle]
  avant  = out/t4/lumiere-v2/avant (rendu TestDecors avant la lumière v2)
  après  = out/t4/lumiere-v2/apres par défaut."""
import os, re, sys
from PIL import Image, ImageDraw, ImageFont
os.chdir(os.path.join(os.path.dirname(__file__), ".."))
args = [a for a in sys.argv[1:] if not a.startswith("--")]
seul = sys.argv[sys.argv.index("--lieu") + 1] if "--lieu" in sys.argv else None
if seul in args: args.remove(seul)
APRES = args[0] if args else "out/t4/lumiere-v2/apres"
P = args[1] if len(args) > 1 else "out/t4/lumiere-v2/planches"
AVANT, R = os.environ.get("AVANT", "out/t4/lumiere-v2/avant"), "out/t4/ref/decors"
os.makedirs(P, exist_ok=True)
src = open("src/t4/TestDecors.tsx").read()
vues = re.findall(r'\{lieu: "(\w+)", nom: "([\w-]+)"(?:, ref: "([\w/-]+)")?', src)
W, H = 360, 640
try: F = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Bold.ttf", 20)
except Exception: F = ImageFont.load_default()
def img(d, i):
    c = [f for f in (f"{d}/element-{i:02d}.jpeg", f"{d}/element-{i}.jpeg") if os.path.exists(f)]
    return max(c, key=os.path.getmtime) if c else None
def trio(ref, i, nom):
    im = Image.new("RGB", (3 * W + 8, H + 30), "#111")
    for k, f in enumerate([ref, img(AVANT, i), img(APRES, i)]):
        if f and os.path.exists(f): im.paste(Image.open(f).convert("RGB").resize((W, H), Image.LANCZOS), (k * (W + 4), 30))
    d = ImageDraw.Draw(im)
    for k, (t, c) in enumerate([("référence", "#ffd27a"), ("avant", "#bbbbbb"), ("après · " + nom, "#9fe3ff")]): d.text((k * (W + 4) + 8, 5), t, fill=c, font=F)
    return im
def grille(ps, n, f):
    rows = (len(ps) + n - 1) // n; pw, ph = ps[0].size
    im = Image.new("RGB", (pw * n + 16 * (n - 1), ph * rows + 16 * (rows - 1)), "#000")
    for k, p in enumerate(ps): im.paste(p, ((k % n) * (pw + 16), (k // n) * (ph + 16)))
    im.save(f, quality=86); print(f)
lieux = {}
for i, (lieu, nom, ref) in enumerate(vues):
    if seul and lieu != seul: continue
    lieux.setdefault(lieu, []).append(trio(f"{R}/{ref}.jpg" if ref else None, i, nom))
for lieu, ps in lieux.items(): grille(ps, 2, f"{P}/{lieu}.jpg")
if not seul: grille([ps[0] for ps in lieux.values()] + [lieux[l][2] for l in lieux if len(lieux[l]) > 2], 3, f"{P}/synthese.jpg")
