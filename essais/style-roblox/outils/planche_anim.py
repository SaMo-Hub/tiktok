#!/usr/bin/env python3
"""Planche du banc d'essai TestAnim (a22 v6) : pour chaque lancer, une rangée « nous » et une rangée « référence » de
l'impact - 0,5 s à l'impact + 0,7 s, une image tous les 0,1 s (cadre rouge = impact) ; puis la couche « vivant »
(une image toutes les 0,5 s).
    python3 outils/planche_anim.py out/t4/anim/lancers.mp4 out/t4/anim/lancers-vs-ref.jpg [--w 150]
"""
import argparse, subprocess
from PIL import Image, ImageDraw

ap = argparse.ArgumentParser()
ap.add_argument("video"); ap.add_argument("sortie"); ap.add_argument("--w", type=int, default=150)
a = ap.parse_args()
ELEMENTS = ["feu", "eau", "terre", "foudre", "lumiere", "air"]
D, IMP, VIV = 3.0, 1.2, 4.0
w = a.w; h = w * 16 // 9

def image(t):
    r = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-ss", f"{t:.3f}", "-i", a.video, "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
    im = Image.frombytes("RGB", (1440, 1280), r)
    return im.crop((0, 0, 720, 1280)).resize((w, h)), im.crop((720, 0, 1440, 1280)).resize((w, h))

rangs = []
for i, el in enumerate(ELEMENTS):
    ts = [i * D + IMP + k / 10 for k in range(-5, 8)]
    paires = [image(t) for t in ts]
    rangs.append((f"{el} nous", [p[0] for p in paires], ts, i * D + IMP))
    rangs.append((f"{el} réf.", [p[1] for p in paires], ts, i * D + IMP))
for j in range(2):
    t0 = len(ELEMENTS) * D + j * VIV
    ts = [t0 + 0.25 + k * 0.5 for k in range(8)]
    paires = [image(t) for t in ts]
    rangs.append((f"vivant {j + 1}", [p[0] for p in paires], ts, None))
    rangs.append(("vivant réf.", [p[1] for p in paires], ts, None))
cols = max(len(r[1]) for r in rangs)
M = 90
P = Image.new("RGB", (M + cols * w, len(rangs) * h), (14, 14, 16))
Dr = ImageDraw.Draw(P)
for y, (nom, ims, ts, imp) in enumerate(rangs):
    Dr.text((6, y * h + h // 2), nom, fill=(255, 255, 255))
    for x, (im, t) in enumerate(zip(ims, ts)):
        X, Y = M + x * w, y * h
        P.paste(im, (X, Y))
        lab = f"{t - imp:+.1f}" if imp is not None else f"{t:.1f}"
        Dr.rectangle([X, Y, X + 34, Y + 12], fill=(0, 0, 0)); Dr.text((X + 2, Y), lab, fill=(255, 255, 255))
        if imp is not None and abs(t - imp) < 0.01:
            Dr.rectangle([X, Y, X + w - 1, Y + h - 1], outline=(255, 40, 40), width=3)
P.save(a.sortie, quality=85)
print(a.sortie, P.size)
