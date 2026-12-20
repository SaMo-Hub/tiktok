#!/usr/bin/env python3
"""Relecture de « La montagne de cadeaux » partie 2 (v04) : rend RelectureMontagneP2 sur une liste de plans × instants et assemble la planche.
    /usr/bin/python3 outils/relecture_p2.py <sortie.jpg> <plan,plan…|tous> [instants=0.15,0.5,0.88] [--w 200] [--par 2]"""
import argparse, glob, json, os, re, shutil, subprocess
from PIL import Image, ImageDraw
ap = argparse.ArgumentParser(); ap.add_argument("sortie"); ap.add_argument("plans"); ap.add_argument("instants", nargs="?", default="0.15,0.5,0.88")
ap.add_argument("--w", type=int, default=200); ap.add_argument("--par", type=int, default=2); ap.add_argument("--sans", action="store_true")
a = ap.parse_args()
src = open("src/t4/MontagneP2.tsx", encoding="utf-8").read()
tous = re.findall(r'\{n: "([0-9a-z]+)", t:', src)
plans = tous if a.plans == "tous" else a.plans.split(",")
ks = [float(x) for x in a.instants.split(",")]
liste = [[p, k] for p in plans for k in ks]
d = "out/t4/montagne-p2/rl-tmp"; shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
props = {"liste": liste}
if a.sans: props["sansTexte"] = True
subprocess.run(["../../node_modules/.bin/remotion", "render", "src/index.ts", "RelectureMontagneP2", d, "--sequence", "--image-format=jpeg", f"--frames=0-{len(liste) - 1}",
                "--concurrency=1", "--props=" + json.dumps(props)], check=True, capture_output=True)
fs = sorted(glob.glob(d + "/*.jp*g"), key=lambda f: int(re.findall(r"(\d+)\.jpe?g$", f)[0]))
w = a.w; h = w * 16 // 9; n = len(ks); par = a.par
rows = (len(plans) + par - 1) // par
P = Image.new("RGB", (par * (n * w + 10), rows * (h + 6)), (40, 40, 46))
for i, f in enumerate(fs):
    pi, j = divmod(i, n)
    P.paste(Image.open(f).convert("RGB").resize((w, h)), ((pi % par) * (n * w + 10) + j * w, (pi // par) * (h + 6)))
P.save(a.sortie, quality=85); print(a.sortie, P.size)
