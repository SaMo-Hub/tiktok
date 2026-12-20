#!/usr/bin/env python3
"""Stats lumière par vue de TestDecors : référence / avant / après (luminance moyenne, p95, saturation, part de noirs, couleur).
Usage : python3 outils/stats_decors.py [dossier_apres]"""
import os, re, sys
import numpy as np
from PIL import Image
os.chdir(os.path.join(os.path.dirname(__file__), ".."))
A = sys.argv[1] if len(sys.argv) > 1 else "out/t4/lumiere-v2/apres"
vues = re.findall(r'\{lieu: "(\w+)", nom: "([\w-]+)"(?:, ref: "([\w/-]+)")?', open("src/t4/TestDecors.tsx").read())
def f(d, i):
    for n in (f"{d}/element-{i:02d}.jpeg", f"{d}/element-{i}.jpeg"):
        if os.path.exists(n): return n
def st(p):
    a = np.asarray(Image.open(p).convert("RGB").resize((270, 480))).astype(float) / 255
    h = np.asarray(Image.open(p).convert("RGB").resize((270, 480)).convert("HSV")).astype(float) / 255; L = a.mean(2); m = (a.reshape(-1, 3).mean(0) * 255).astype(int)
    o = np.sort(L.ravel())[: L.size * 3 // 10].mean()
    return f"lum {L.mean():.2f} p10 {np.percentile(L,10):.2f} p25 {np.percentile(L,25):.2f} ombres30% {o:.2f} p95 {np.percentile(L,95):.2f} sat {h[...,1].mean():.2f} noirs {(L<0.06).mean()*100:3.0f}% rgb {m[0]:3d},{m[1]:3d},{m[2]:3d}"
for i, (lieu, nom, ref) in enumerate(vues):
    print(f"{nom:24s} ref   {st(f'out/t4/ref/decors/{ref}.jpg')}\n{'':24s} avant {st(f('out/t4/lumiere-v2/avant', i))}\n{'':24s} après {st(f(A, i))}")
