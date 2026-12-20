#!/usr/bin/env python3
"""Planche d'un extrait de vidéo, image par image (étude d'animation) : `fps` images par seconde à partir de `debut` pendant
`duree` secondes, temps écrit sur chaque vignette (s et n° d'image à 30 i/s).
    python3 outils/planche_extrait.py <video.mp4> <sortie.jpg> <debut> <duree> [--fps 10] [--cols 10] [--w 216] [--crop x,y,w,h]
`--crop` (en pixels de la source) recadre avant réduction : pour suivre un geste de près.
"""
import argparse, subprocess
from PIL import Image, ImageDraw

ap = argparse.ArgumentParser()
ap.add_argument("video"); ap.add_argument("sortie"); ap.add_argument("debut", type=float); ap.add_argument("duree", type=float)
ap.add_argument("--fps", type=float, default=10); ap.add_argument("--cols", type=int, default=10)
ap.add_argument("--w", type=int, default=216); ap.add_argument("--crop", default=None)
a = ap.parse_args()
cw, ch = 1080, 1920
vf = []
if a.crop:
    x, y, cw, ch = [int(v) for v in a.crop.split(",")]
    vf.append(f"crop={cw}:{ch}:{x}:{y}")
h = round(a.w * ch / cw / 2) * 2
vf += [f"fps={a.fps}", f"scale={a.w}:{h}"]
r = subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-ss", str(a.debut), "-t", str(a.duree), "-i", a.video,
                    "-vf", ",".join(vf), "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
n = len(r) // (a.w * h * 3)
rows = (n + a.cols - 1) // a.cols
P = Image.new("RGB", (a.cols * a.w, rows * h), (12, 12, 14))
D = ImageDraw.Draw(P)
for i in range(n):
    im = Image.frombytes("RGB", (a.w, h), r[i * a.w * h * 3:(i + 1) * a.w * h * 3])
    x, y = (i % a.cols) * a.w, (i // a.cols) * h
    P.paste(im, (x, y))
    t = a.debut + i / a.fps
    D.rectangle([x, y, x + 70, y + 13], fill=(0, 0, 0)); D.text((x + 2, y + 1), f"{t:6.2f} i{round(t * 30)}", fill=(255, 255, 255))
P.save(a.sortie, quality=85)
print(a.sortie, n, "images")
