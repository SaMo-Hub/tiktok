#!/usr/bin/env python3
"""Relecture ciblée a52 : rend RelectureRoiDemon sur une liste de plans × 3 instants (concurrency 1) et assemble une planche.
    python3 outils/relecture_liste_a52.py <sortie.jpg> <plan1,plan2,…> [instants=0.12,0.5,0.92] [--w 230] [--par 3]"""
import argparse, glob, json, os, shutil, subprocess
from PIL import Image, ImageDraw
ap = argparse.ArgumentParser(); ap.add_argument("sortie"); ap.add_argument("plans"); ap.add_argument("instants", nargs="?", default="0.12,0.5,0.92")
ap.add_argument("--w", type=int, default=230); ap.add_argument("--par", type=int, default=3)
a = ap.parse_args()
plans = a.plans.split(","); ks = [float(x) for x in a.instants.split(",")]
liste = [[p, k] for p in plans for k in ks]
d = "out/t4/roi-demon/rel8/tmp"; shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
r = subprocess.run(["../../node_modules/.bin/remotion", "render", "src/index-a52.tsx", "RelectureRoiDemon", d, "--sequence", "--image-format=jpeg", f"--frames=0-{len(liste) - 1}",
                "--concurrency=1", "--timeout=180000", "--props=" + json.dumps({"liste": liste})], capture_output=True, text=True)
if r.returncode: print((r.stdout + r.stderr)[-1500:]); raise SystemExit(1)
fs = sorted(glob.glob(d + "/*.jp*g"), key=lambda f: int(f.rsplit("-", 1)[1].split(".")[0]))
w = a.w; h = w * 16 // 9; n = len(ks); par = a.par
rows = (len(plans) + par - 1) // par
P = Image.new("RGB", (par * (n * w + 10), rows * (h + 16)), (40, 40, 46)); dr = ImageDraw.Draw(P)
for i, f in enumerate(fs):
    pi, j = divmod(i, n)
    x0 = (pi % par) * (n * w + 10); y0 = (pi // par) * (h + 16)
    if j == 0: dr.text((x0 + 3, y0 + 2), "plan " + plans[pi], fill="white")
    P.paste(Image.open(f).convert("RGB").resize((w, h)), (x0 + j * w, y0 + 14))
P.save(a.sortie, quality=85); print(a.sortie, P.size)
