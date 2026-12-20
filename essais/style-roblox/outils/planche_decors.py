#!/usr/bin/env python3
"""Planches « Décors t4 » : pour chaque lieu, référence (gauche) / rendu TestDecors (droite) au cadrage le plus proche,
plus une planche de synthèse (plan large de chaque lieu). Lit l'ordre des vues et leur `ref` dans src/t4/TestDecors.tsx.
Usage : python3 outils/planche_decors.py   (après le rendu de TestDecors dans out/t4/decors)"""
import os, re, glob
from PIL import Image, ImageDraw, ImageFont
os.chdir(os.path.join(os.path.dirname(__file__), ".."))
src = open("src/t4/TestDecors.tsx").read()
vues = re.findall(r'\{lieu: "(\w+)", nom: "([\w-]+)"(?:, ref: "([\w/-]+)")?', src)
O, R, P = "out/t4/decors", "out/t4/ref/decors", "out/t4/decors/planches"; os.makedirs(P, exist_ok=True)
W, H = 405, 720
try: F = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Bold.ttf", 22)
except Exception: F = ImageFont.load_default()
def img(i):
    c = [f for f in (f"{O}/element-{i:02d}.jpeg", f"{O}/element-{i}.jpeg", f"{O}/element-{i:03d}.jpeg") if os.path.exists(f)]
    return max(c, key=os.path.getmtime) if c else None
def paire(ref, rendu, titre):
    im = Image.new("RGB", (2 * W + 6, H + 34), "#111")
    if ref and os.path.exists(ref): im.paste(Image.open(ref).convert("RGB").resize((W, H)), (0, 34))
    if rendu: im.paste(Image.open(rendu).convert("RGB").resize((W, H)), (W + 6, 34))
    d = ImageDraw.Draw(im); d.text((8, 6), "référence", fill="#ffd27a", font=F); d.text((W + 14, 6), titre, fill="#9fe3ff", font=F)
    return im
lieux = {}
for i, (lieu, nom, ref) in enumerate(vues): lieux.setdefault(lieu, []).append(paire(f"{R}/{ref}.jpg" if ref else None, img(i), nom))
synth = []
for lieu, ps in lieux.items():
    n = 3; rows = (len(ps) + n - 1) // n; pw, ph = ps[0].size
    im = Image.new("RGB", (pw * n + 12 * (n - 1), ph * rows + 12 * (rows - 1)), "#000")
    for k, p in enumerate(ps): im.paste(p, ((k % n) * (pw + 12), (k // n) * (ph + 12)))
    im.save(f"{P}/{lieu}.jpg", quality=85); synth.append(ps[0]); print(f"{P}/{lieu}.jpg")
n = 3; rows = (len(synth) + n - 1) // n; pw, ph = synth[0].size
im = Image.new("RGB", (pw * n + 12 * (n - 1), ph * rows + 12 * (rows - 1)), "#000")
for k, p in enumerate(synth): im.paste(p, ((k % n) * (pw + 12), (k // n) * (ph + 12)))
im.save(f"{P}/synthese.jpg", quality=85); print(f"{P}/synthese.jpg")
