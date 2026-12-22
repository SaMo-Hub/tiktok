#!/usr/bin/python3
"""Détecte les « voiles » du début de plan (images laiteuses qui se dissipent en quelques images) : luminance moyenne des 8 premières images de chaque plan.
Usage : cb01_voile.py <mp4> <plans.json: [{n,t,d}…]> <t0>"""
import sys, json, subprocess, numpy as np
v, plans, t0 = sys.argv[1], json.load(open(sys.argv[2])), float(sys.argv[3])
W, H = 108, 192
p = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", v, "-vf", f"scale={W}:{H},format=gray", "-f", "rawvideo", "-"], capture_output=True)
fr = np.frombuffer(p.stdout, np.uint8).reshape(-1, H, W).astype(float)
lum = fr.mean(axis=(1, 2)); contr = fr.std(axis=(1, 2))
bad = []
for pl in plans:
    f0 = int(round((pl["t"] - t0) * 30))
    if f0 < 0 or f0 + 9 >= len(fr): continue
    c = contr[f0:f0 + 9]
    if c[0] < 0.8 * c[8] and c[8] > 10: bad.append((pl["n"], f0, round(c[0] / c[8], 2), [int(x) for x in lum[f0:f0 + 8]]))
for b in bad: print(*b)
print(len(bad), "plans avec voile sur", len(plans))
