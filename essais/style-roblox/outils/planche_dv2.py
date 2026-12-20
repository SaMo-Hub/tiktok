#!/usr/bin/env python3
"""Planche d'images fixes de « La deuxième vie » partie 2 : 1 instant par plan, feuilles de 18 plans (6 par rangée).
    python3 outils/planche_dv2.py <prefixe.jpg> [instant=0.45] [plan,plan,…]   → <prefixe>-1.jpg, -2.jpg…"""
import glob, json, os, re, shutil, subprocess, sys
from PIL import Image, ImageDraw
pref = sys.argv[1]; k = float(sys.argv[2]) if len(sys.argv) > 2 else 0.45
src = open("src/t4/DeuxiemeVieP2.tsx").read()
ts = {m.group(1): None for m in re.finditer(r'\{n: "([0-9a-z]+)", t:', src)}
noms = sys.argv[3].split(",") if len(sys.argv) > 3 else list(ts)
# l'ordre de la composition est l'ordre par t ; on rend par nom (liste) donc l'ordre d'appel suffit
d = "out/t4/dv2/pl-tmp"; shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
liste = [[n, k] for n in noms]
subprocess.run(["../../node_modules/.bin/remotion", "render", "src/index.ts", "RelectureDV2", d, "--sequence", "--image-format=jpeg", f"--frames=0-{len(liste) - 1}",
                "--concurrency=1", "--props=" + json.dumps({"liste": liste, "sansTexte": False})], check=True, capture_output=True)
fs = sorted(glob.glob(d + "/*.jp*g"), key=lambda f: int(f.rsplit("-", 1)[1].split(".")[0]))
w = 180; h = w * 16 // 9; par = 6; per = 18
for s in range(0, len(fs), per):
    sub = fs[s:s + per]; rows = (len(sub) + par - 1) // par
    P = Image.new("RGB", (par * (w + 4), rows * (h + 4)), (40, 40, 46))
    for i, f in enumerate(sub):
        P.paste(Image.open(f).convert("RGB").resize((w, h)), ((i % par) * (w + 4), (i // par) * (h + 4)))
    o = f"{pref}-{s // per + 1}.jpg"; P.save(o, quality=86); print(o, P.size)
