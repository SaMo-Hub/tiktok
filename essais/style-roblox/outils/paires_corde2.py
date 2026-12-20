#!/usr/bin/env python3
"""Paires d'images de part et d'autre des coupes de la p2 de « La corde de lettres » (dernière image d'un plan | première image du suivant).
    python3 outils/paires_corde2.py <sortie.jpg> 4a:5a,5a:5b,... [--w 170] [--par 4]
Utilise RelectureCordeP2 en mode `liste` (même rendu que la vidéo), sans texte."""
import argparse, glob, json, os, re, shutil, subprocess
from PIL import Image, ImageDraw
ap = argparse.ArgumentParser(); ap.add_argument("sortie"); ap.add_argument("paires"); ap.add_argument("--w", type=int, default=170); ap.add_argument("--par", type=int, default=4)
a = ap.parse_args()
liste, etiq = [], []
for p in a.paires.split(","):
    x, y = p.split(":"); liste += [[x, 0.985], [y, 0.015]]; etiq += [x + " fin", y + " début"]
d = "out/t4/corde2/rl-paires"; shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
props = "out/t4/corde2/rl-paires-props.json"; json.dump({"liste": liste, "sansTexte": True}, open(props, "w"))
r = subprocess.run(["../../node_modules/.bin/remotion", "render", "src/index-corde2.tsx", "RelectureCordeP2", d, "--sequence", "--image-format=jpeg", f"--frames=0-{len(liste) - 1}",
                    "--concurrency=1", "--port=3590", "--timeout=240000", "--props=" + props], capture_output=True, text=True)
if r.returncode: print(r.stdout[-1500:], r.stderr[-1500:]); raise SystemExit(1)
fs = sorted(glob.glob(d + "/*.jp*g"), key=lambda f: int(re.findall(r"(\d+)\.jp", f)[-1]))
w = a.w; h = w * 16 // 9; npair = len(fs) // 2; par = a.par; rows = (npair + par - 1) // par
S = Image.new("RGB", (par * (2 * w + 14), rows * (h + 4)), (30, 30, 36)); dr = ImageDraw.Draw(S)
for i, f in enumerate(fs):
    pi, j = divmod(i, 2); x = (pi % par) * (2 * w + 14) + j * w; y = (pi // par) * (h + 4)
    S.paste(Image.open(f).convert("RGB").resize((w, h)), (x, y)); dr.text((x + 3, y + 3), etiq[i], fill=(255, 255, 0))
S.save(a.sortie, quality=84); print(a.sortie, S.size)
