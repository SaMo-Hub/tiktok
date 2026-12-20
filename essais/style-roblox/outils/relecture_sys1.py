#!/usr/bin/env python3
"""Relecture ciblée de « Le Système » partie 1 (a37) : rend RelectureSys1 sur une liste de plans × instants et assemble la planche.
    python3 outils/relecture_sys1.py <sortie.jpg> <plan1,plan2,…|tous> [instants=0.5] [--w 260] [--par 6] [--sans-texte]
Une case par (plan, instant) ; `--par` plans par rangée (les instants d'un plan restent côte à côte)."""
import argparse, glob, json, os, re, shutil, subprocess
from PIL import Image, ImageDraw
ap = argparse.ArgumentParser(); ap.add_argument("sortie"); ap.add_argument("plans"); ap.add_argument("instants", nargs="?", default="0.5")
ap.add_argument("--w", type=int, default=260); ap.add_argument("--par", type=int, default=6); ap.add_argument("--sans-texte", action="store_true")
a = ap.parse_args()
src = open("src/t4/SystemeP1.tsx").read()
tous = re.findall(r'\{n: "([0-9a-z]+)", t:', src)
plans = tous if a.plans == "tous" else a.plans.split(",")
ks = [float(x) for x in a.instants.split(",")]
liste = [[p, k] for p in plans for k in ks]
d = "out/t4/sys1/rl-tmp"; shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
props = {"liste": liste}
if a.sans_texte: props["sansTexte"] = True
r = subprocess.run(["../../node_modules/.bin/remotion", "render", "src/index-a37.tsx", "RelectureSys1", d, "--sequence", "--image-format=jpeg", f"--frames=0-{len(liste) - 1}",
                "--concurrency=1", "--props=" + json.dumps(props)], capture_output=True, text=True)
if r.returncode: print(r.stdout[-1500:], r.stderr[-1500:]); raise SystemExit(1)
shutil.rmtree(os.path.expandvars("$TMPDIR") + "/", ignore_errors=True) if False else None
fs = sorted(glob.glob(d + "/*.jp*g"), key=lambda f: int(f.rsplit("-", 1)[1].split(".")[0]))
w = a.w; h = w * 16 // 9; n = len(ks); par = a.par
rows = (len(plans) + par - 1) // par
P = Image.new("RGB", (par * (n * w + 10), rows * (h + 6)), (40, 40, 46))
for i, f in enumerate(fs):
    pi, j = divmod(i, n)
    P.paste(Image.open(f).convert("RGB").resize((w, h)), ((pi % par) * (n * w + 10) + j * w, (pi // par) * (h + 6)))
P.save(a.sortie, quality=85); print(a.sortie, P.size, len(plans), "plans")
