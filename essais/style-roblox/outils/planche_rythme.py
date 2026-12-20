#!/usr/bin/env python3
"""Planche de rythme d'une vidéo : une image toutes les `pas` secondes (0,5 par défaut), temps écrit sur chaque vignette,
et comptage des coupes (détection de changement de plan par ffmpeg, seuil `--seuil`), pour comparer un épisode à la
référence (plans par seconde, durée moyenne des plans).
    python3 outils/planche_rythme.py <video.mp4> <sortie.jpg> [--pas 0.5] [--cols 14] [--w 150] [--seuil 0.15]
"""
import argparse, re, subprocess, io
from PIL import Image, ImageDraw

ap = argparse.ArgumentParser()
ap.add_argument("video"); ap.add_argument("sortie")
ap.add_argument("--pas", type=float, default=0.5); ap.add_argument("--cols", type=int, default=14)
ap.add_argument("--w", type=int, default=150); ap.add_argument("--seuil", type=float, default=0.15)
a = ap.parse_args()

duree = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", a.video],
                             capture_output=True, text=True).stdout)
h = a.w * 16 // 9
r = subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-i", a.video, "-vf", f"fps={1 / a.pas},scale={a.w}:{h}",
                    "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
n = len(r) // (a.w * h * 3)
rows = (n + a.cols - 1) // a.cols
P = Image.new("RGB", (a.cols * a.w, rows * h), (12, 12, 14))
D = ImageDraw.Draw(P)
for i in range(n):
    im = Image.frombytes("RGB", (a.w, h), r[i * a.w * h * 3:(i + 1) * a.w * h * 3])
    x, y = (i % a.cols) * a.w, (i // a.cols) * h
    P.paste(im, (x, y))
    D.rectangle([x, y, x + 44, y + 14], fill=(0, 0, 0)); D.text((x + 2, y + 1), f"{i * a.pas:5.1f}", fill=(255, 255, 255))
P.save(a.sortie, quality=85)

# coupes : changements de plan (les flashs voulus en comptent quelques-uns de trop ; deux détections à moins de 0,2 s = une)
s = subprocess.run(["ffmpeg", "-nostdin", "-i", a.video, "-vf", f"select='gt(scene,{a.seuil})',showinfo", "-f", "null", "-"],
                   capture_output=True, text=True).stderr
ts = [float(m) for m in re.findall(r"pts_time:([0-9.]+)", s)]
coupes = []
for t in ts:
    if t > 0.1 and (not coupes or t - coupes[-1] > 0.2):
        coupes.append(t)
plans = len(coupes) + 1
bornes = [0] + coupes + [duree]
durees = [b - a_ for a_, b in zip(bornes, bornes[1:])]
durees.sort()
print(f"{a.sortie} : {n} images, durée {duree:.1f} s, {plans} plans, moyenne {duree / plans:.2f} s, "
      f"médiane {durees[len(durees) // 2]:.2f} s, {plans / duree:.2f} plans/s")
