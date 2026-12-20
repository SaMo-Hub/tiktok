#!/usr/bin/env python3
"""Relecture ciblée de « La corde de lettres » partie 2 (v12) : rend RelectureCordeP2 sur une liste de plans × instants et assemble la planche.
    python3 outils/relecture_corde2.py <sortie.jpg> <plan1,plan2,…|tous> [instants=0.15,0.5,0.88] [--w 200] [--par 2] [--figee]
Une rangée par plan (instants côte à côte), `--par` plans par rangée. `tous` = les 49 plans."""
import argparse, glob, json, os, re, shutil, subprocess
from PIL import Image, ImageDraw
ap = argparse.ArgumentParser(); ap.add_argument("sortie"); ap.add_argument("plans"); ap.add_argument("instants", nargs="?", default="0.15,0.5,0.88")
ap.add_argument("--w", type=int, default=200); ap.add_argument("--par", type=int, default=2)
a = ap.parse_args()
if a.plans == "tous":
    src = open("src/t4/CordeP2.tsx").read(); plans = re.findall(r'^\t\{n: "([0-9a-z]+)"', src, re.M)
else: plans = a.plans.split(",")
ks = [float(x) for x in a.instants.split(",")]
liste = [[p, k] for p in plans for k in ks]
d = "out/t4/corde2/rl-tmp"; shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
props = "out/t4/corde2/rl-props.json"; json.dump({"liste": liste}, open(props, "w"))
subprocess.run(["../../node_modules/.bin/remotion", "render", "src/index-corde2.tsx", "RelectureCordeP2", d, "--sequence", "--image-format=jpeg", f"--frames=0-{len(liste) - 1}",
                "--concurrency=1", "--port=3590", "--timeout=240000", "--props=" + props], check=True, capture_output=True)
fs = sorted(glob.glob(d + "/*.jp*g"), key=lambda f: int(re.findall(r"(\d+)\.jp", f)[-1]))
w = a.w; h = w * 16 // 9; n = len(ks); par = a.par
rows = (len(plans) + par - 1) // par
P = Image.new("RGB", (par * (n * w + 10), rows * (h + 6)), (40, 40, 46))
for i, f in enumerate(fs):
    pi, j = divmod(i, n)
    P.paste(Image.open(f).convert("RGB").resize((w, h)), ((pi % par) * (n * w + 10) + j * w, (pi // par) * (h + 6)))
P.save(a.sortie, quality=85); print(a.sortie, P.size)
