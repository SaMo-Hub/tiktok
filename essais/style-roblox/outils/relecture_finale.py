#!/usr/bin/env python3
"""Relecture ciblée de « La finale » (a26) : rend RelectureFinale sur une liste de plans × instants et assemble la planche.
    python3 outils/relecture_liste.py <sortie.jpg> <plan1,plan2,…> [instants=0.15,0.5,0.88] [--w 200]
Une rangée par plan (3 instants côte à côte), 2 plans par rangée."""
import argparse, glob, json, os, shutil, subprocess
from PIL import Image, ImageDraw
ap = argparse.ArgumentParser(); ap.add_argument("sortie"); ap.add_argument("plans"); ap.add_argument("instants", nargs="?", default="0.15,0.5,0.88")
ap.add_argument("--w", type=int, default=200); ap.add_argument("--par", type=int, default=2)
a = ap.parse_args()
plans = a.plans.split(","); ks = [float(x) for x in a.instants.split(",")]
liste = [[p, k] for p in plans for k in ks]
d = "out/t4/flamme5/rl-tmp"; shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
r = subprocess.run(["../../node_modules/.bin/remotion", "render", "src/index.ts", "RelectureFinale", d, "--sequence", "--image-format=jpeg", f"--frames=0-{len(liste) - 1}",
                "--concurrency=1", "--props=" + json.dumps({"liste": liste})], capture_output=True, text=True)
if r.returncode: print((r.stdout + r.stderr)[-2500:]); raise SystemExit(1)
fs = sorted(glob.glob(d + "/*.jp*g"), key=lambda f: int(f.rsplit("-", 1)[1].split(".")[0]))
w = a.w; h = w * 16 // 9; n = len(ks); par = a.par
rows = (len(plans) + par - 1) // par
P = Image.new("RGB", (par * (n * w + 10), rows * (h + 6)), (40, 40, 46))
for i, f in enumerate(fs):
    pi, j = divmod(i, n)
    P.paste(Image.open(f).convert("RGB").resize((w, h)), ((pi % par) * (n * w + 10) + j * w, (pi // par) * (h + 6)))
P.save(a.sortie, quality=85); print(a.sortie, P.size)
