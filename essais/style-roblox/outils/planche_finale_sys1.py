#!/usr/bin/env python3
"""Planche finale de « Le Système » partie 1 (a37) : une image fixe par plan (milieu du plan, sans sous-titres mais avec fenêtres, repères et teintes), 8 par rangée.
    python3 outils/planche_finale_sys1.py out/t4/sys1/planche-finale.jpg [--w 225] [--par 8] [--u 0.5]"""
import argparse, glob, json, os, re, shutil, subprocess
from PIL import Image, ImageDraw, ImageFont
ap = argparse.ArgumentParser(); ap.add_argument("sortie"); ap.add_argument("--w", type=int, default=225); ap.add_argument("--par", type=int, default=8); ap.add_argument("--u", type=float, default=0.5)
a = ap.parse_args()
src = open("src/t4/SystemeP1.tsx").read()
plans = re.findall(r'\{n: "([0-9a-z]+)", t:', src)
d = "out/t4/sys1/pf-tmp"; shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
liste = [[p, a.u] for p in plans]
r = subprocess.run(["../../node_modules/.bin/remotion", "render", "src/index-a37.tsx", "RelectureSys1", d, "--sequence", "--image-format=jpeg", f"--frames=0-{len(liste) - 1}", "--concurrency=1",
                    "--props=" + json.dumps({"liste": liste, "sansSousTitres": True, "sansEtiquette": True})], capture_output=True, text=True)
if r.returncode: print(r.stdout[-1500:], r.stderr[-1500:]); raise SystemExit(1)
fs = sorted(glob.glob(d + "/*.jp*g"), key=lambda f: int(f.rsplit("-", 1)[1].split(".")[0]))
w = a.w; h = w * 16 // 9; par = a.par; rows = (len(fs) + par - 1) // par
P = Image.new("RGB", (par * (w + 4), rows * (h + 4)), (30, 30, 34)); g = ImageDraw.Draw(P)
for i, f in enumerate(fs):
    x, y = (i % par) * (w + 4), (i // par) * (h + 4)
    P.paste(Image.open(f).convert("RGB").resize((w, h)), (x, y)); g.text((x + 5, y + 4), plans[i], fill=(255, 235, 120))
P.save(a.sortie, quality=88); print(a.sortie, P.size, len(fs), "plans")
shutil.rmtree(d, ignore_errors=True)
