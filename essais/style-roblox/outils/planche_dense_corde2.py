#!/usr/bin/env python3
"""Planche dense de « La corde de lettres » p2 : une image toutes les `--pas` secondes (4 images/s par défaut) sur les plans demandés.
    /usr/bin/python3 outils/planche_dense_corde2.py <sortie.jpg> <plan1,plan2,…|tous> [--pas 0.25] [--w 170] [--par 8] [--sans-texte]
Une ligne de `--par` images par bande ; chaque image porte le plan et l'instant. Utilise RelectureCordeP2 (mode `liste`), donc le même rendu que la vidéo."""
import argparse, glob, json, os, re, shutil, subprocess
from PIL import Image, ImageDraw
ap = argparse.ArgumentParser(); ap.add_argument("sortie"); ap.add_argument("plans")
ap.add_argument("--pas", type=float, default=0.25); ap.add_argument("--w", type=int, default=170); ap.add_argument("--par", type=int, default=8)
ap.add_argument("--sans-texte", action="store_true")
a = ap.parse_args()
out = subprocess.run(["bash", "outils/liste_plans_corde2.sh", "json"], capture_output=True, text=True).stdout.strip().splitlines()[-1]
P = json.loads(out); idx = {p["n"]: p for p in P}
noms = [p["n"] for p in P] if a.plans == "tous" else a.plans.split(",")
liste, etiq = [], []
for n in noms:
    p = idx[n]; t = p["t0"] + 0.04
    while t < p["t1"] - 0.02:
        liste.append([n, (t - p["t0"]) / (p["t1"] - p["t0"])]); etiq.append((n, t)); t += a.pas
d = "out/t4/corde2/rl-dense"; shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
props = "out/t4/corde2/rl-dense-props.json"; json.dump({"liste": liste, "sansTexte": a.sans_texte}, open(props, "w"))
r = subprocess.run(["../../node_modules/.bin/remotion", "render", "src/index-corde2.tsx", "RelectureCordeP2", d, "--sequence", "--image-format=jpeg", f"--frames=0-{len(liste) - 1}",
                    "--concurrency=1", "--port=3590", "--timeout=240000", "--props=" + props], capture_output=True, text=True)
if r.returncode: print(r.stdout[-1500:], r.stderr[-1500:]); raise SystemExit(1)
fs = sorted(glob.glob(d + "/*.jp*g"), key=lambda f: int(re.findall(r"(\d+)\.jp", f)[-1]))
w = a.w; h = w * 16 // 9; par = a.par; rows = (len(fs) + par - 1) // par
S = Image.new("RGB", (par * w, rows * h), (30, 30, 36)); dr = ImageDraw.Draw(S)
for i, f in enumerate(fs):
    x, y = (i % par) * w, (i // par) * h
    S.paste(Image.open(f).convert("RGB").resize((w, h)), (x, y)); dr.text((x + 3, y + h - 12), "%s %.2f" % etiq[i], fill=(255, 255, 0))
S.save(a.sortie, quality=82); print(a.sortie, S.size, len(fs), "images")
