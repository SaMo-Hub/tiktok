#!/usr/bin/env python3
"""Relecture de « Le pont d'une seule fois » partie 2 (bundle propre out/t4/pont2/bundle) : rend RelecturePontP2 sur une liste de plans × instants
et assemble la planche (une rangée = un plan, instants côte à côte).
    python3 outils/relecture_pont_p1.py <sortie.jpg> <plan1,plan2,…|tous> [instants=0.15,0.5,0.88] [--w 200] [--par 2] [--port 3500] [--sans-texte]"""
import argparse, glob, json, os, re, shutil, subprocess
from PIL import Image, ImageDraw
ap = argparse.ArgumentParser(); ap.add_argument("sortie"); ap.add_argument("plans"); ap.add_argument("instants", nargs="?", default="0.15,0.5,0.88")
ap.add_argument("--w", type=int, default=200); ap.add_argument("--par", type=int, default=2); ap.add_argument("--port", type=int, default=3500); ap.add_argument("--sans-texte", action="store_true")
a = ap.parse_args()
src = open("src/t4/PontP2.tsx").read()
tous = re.findall(r'\{n: "([0-9a-z]+)", t:', src)
plans = tous if a.plans == "tous" else a.plans.split(","); ks = [float(x) for x in a.instants.split(",")]
liste = [[p, k] for p in plans for k in ks]
d = f"out/t4/pont2/rl-tmp-{a.port}"; shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
r = subprocess.run(["../../node_modules/.bin/remotion", "render", "out/t4/pont2/bundle", "RelecturePontP2", d, "--sequence", "--image-format=jpeg", f"--frames=0-{len(liste) - 1}",
                "--concurrency=1", f"--port={a.port}", "--props=" + json.dumps({"liste": liste, "sansTexte": a.sans_texte})], capture_output=True, text=True)
if r.returncode: print(r.stdout[-1500:], r.stderr[-2500:]); raise SystemExit(1)
fs = sorted(glob.glob(d + "/*.jp*g"), key=lambda f: int(f.rsplit("-", 1)[1].split(".")[0]))
w = a.w; h = w * 16 // 9; n = len(ks); par = a.par
rows = (len(plans) + par - 1) // par
P = Image.new("RGB", (par * (n * w + 10), rows * (h + 6)), (40, 40, 46))
for i, f in enumerate(fs):
    pi, j = divmod(i, n)
    P.paste(Image.open(f).convert("RGB").resize((w, h)), ((pi % par) * (n * w + 10) + j * w, (pi // par) * (h + 6)))
P.save(a.sortie, quality=85); print(a.sortie, P.size)
shutil.rmtree(d, ignore_errors=True)
