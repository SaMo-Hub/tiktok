#!/usr/bin/python3
"""Planche des variantes d'yeux du « Roi Démon » (a52, 21/12/2026) : out/t4/roi-demon/yeux-variantes.jpg.
Bande du haut : yeux de Kuro (vidéo d'origine) et de Moussa City ; puis une rangée par variante (A actuel, B plus petit,
C pupille du Roi Démon, D façon Moussa), colonnes = vues de src/t4/YeuxVariantesRD.tsx (COLONNES).
Prérequis : rendu de YeuxRoiDemon dans out/t4/roi-demon/yeux (voir src/index-a52-yeux.tsx) et images de Moussa extraites
(ffmpeg -ss 22.5 / 25.5 de docs/veille/moussa-2026-12-21/anim/src/7721401755442892071.mp4 → out/t4/roi-demon/yeux-ref/m22.5.png, m25.5.png).
Usage : /usr/bin/python3 outils/planche_yeux_a52.py"""
import os
from PIL import Image, ImageDraw, ImageFont

ICI = os.path.dirname(os.path.abspath(__file__))
RAC = os.path.dirname(ICI)
OUT = os.path.join(RAC, "out/t4/roi-demon")
REND = os.path.join(OUT, "yeux")
REF = os.path.join(OUT, "yeux-ref")
KURO = os.path.join(RAC, "episodes/a52-roi-demon/reference/yeux/kuro-yeux.jpg")

COLS = ["Haru face", "Haru 3/4", "Haru surpris", "Haru determine", "Haru yeux rouges", "Aiko face", "Aiko sourire", "Tenzo face", "Moqueur face"]
RANGS = [("A", "actuel\n(×1,15)"), ("B", "actuel\nplus petit\n(œil = 0,29\ndu visage)"), ("C", "forme de B\n+ pupille\ndu Roi Démon"), ("D", "façon\nMoussa")]
C, LAB, HEAD, MARGE = 400, 250, 56, 10
POL = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"
f_titre, f_lab, f_col = ImageFont.truetype(POL, 44), ImageFont.truetype(POL, 30), ImageFont.truetype(POL, 26)

W = LAB + len(COLS) * C
# ---- rangée de gros plans des yeux (Kuro, puis Haru face A, B, C, C rouge, D : images 36 à 40 du rendu)
HP = 250
k0 = Image.open(KURO).convert("RGB")
pres = [("Kuro", k0.crop((0, 600, 1000, 1000))), ("Kuro rouge", k0.crop((0, 1120, 1000, 1520)))]
for i, n in enumerate(["A", "B", "C", "C rouge", "D"]):
	p = os.path.join(REND, f"element-{36 + i:02d}.jpeg")
	if os.path.exists(p):
		pres.append((n, Image.open(p).convert("RGB").crop((0, 200, 640, 440))))
pres = [(n, im.resize((int(im.width * HP / im.height), HP), Image.LANCZOS)) for n, im in pres]
W = max(W, 20 + sum(im.width + MARGE for _, im in pres))
# ---- bande de références
k = Image.open(KURO).convert("RGB")  # 1040 × 2100 : 4 gros plans empilés (1,0 s ; 10,0 s ; 79,0 s ; 79,6 s)
refs = [("Kuro (origine)", k.crop((0, 540, 1000, 1057))), ("Kuro yeux rouges", k.crop((0, 1057, 1000, 1575)))]
for nom, f, box in [("Moussa", "m22.5.png", (330, 690, 740, 960)), ("Moussa", "m25.5.png", (450, 690, 810, 950))]:
	p = os.path.join(REF, f)
	if os.path.exists(p):
		refs.append((nom, Image.open(p).convert("RGB").crop(box)))
HR = 360
refs = [(n, im.resize((int(im.width * HR / im.height), HR), Image.LANCZOS)) for n, im in refs]
H = HEAD + HR + 20 + HP + 50 + HEAD + len(RANGS) * C
pl = Image.new("RGB", (W, H), (24, 22, 28))
d = ImageDraw.Draw(pl)
d.text((20, 8), "Le Roi Démon — variantes d'yeux (A actuel · B plus petit · C pupille du Roi Démon · D façon Moussa)", font=f_titre, fill=(240, 236, 230))
x = 20
for n, im in refs:
	pl.paste(im, (x, HEAD + 10))
	d.text((x + 8, HEAD + 14), n, font=f_col, fill=(255, 240, 120), stroke_width=3, stroke_fill=(0, 0, 0))
	x += im.width + MARGE
x, yp = 20, HEAD + HR + 20
for n, im in pres:
	pl.paste(im, (x, yp))
	d.text((x + 8, yp + 4), n, font=f_lab, fill=(255, 240, 120), stroke_width=3, stroke_fill=(0, 0, 0))
	x += im.width + MARGE
# ---- grille
y0 = HEAD + HR + 20 + HP + 50
for j, c in enumerate(COLS):
	d.text((LAB + j * C + 12, y0 + 12), c, font=f_col, fill=(230, 226, 220))
y0 += HEAD
for i, (r, t) in enumerate(RANGS):
	y = y0 + i * C
	d.text((16, y + 20), r, font=ImageFont.truetype(POL, 90), fill=(255, 220, 90))
	d.multiline_text((16, y + 130), t, font=f_lab, fill=(236, 232, 226), spacing=6)
	for j in range(len(COLS)):
		p = os.path.join(REND, f"element-{i * len(COLS) + j:02d}.jpeg")
		if os.path.exists(p):
			pl.paste(Image.open(p).convert("RGB").resize((C - 4, C - 4), Image.LANCZOS), (LAB + j * C + 2, y + 2))
dst = os.path.join(OUT, "yeux-variantes.jpg")
pl.save(dst, quality=88)
print(dst, pl.size)
