#!/usr/bin/env python3
"""Planche finale de « Le pont d'une seule fois » partie 2 : une image par plan, à mi-plan, tirée de la VIDÉO (sous-titres compris).
    python3 outils/planche_finale_pont.py <video.mp4> <dossier_sortie> [--w 270]
Lit les dates des plans dans src/t4/PontP2.tsx (expressions L(i), M(i,"mot"), T_… évaluées avec lignes.json / mots.json) ; 6 × 4 vignettes par planche."""
import argparse, json, os, re, subprocess, shutil
from PIL import Image, ImageDraw
ap = argparse.ArgumentParser(); ap.add_argument("video"); ap.add_argument("sortie"); ap.add_argument("--w", type=int, default=270); ap.add_argument("--liste", action="store_true")
a = ap.parse_args()
E = "episodes/v11-pont-p2"; src = open("src/t4/PontP2.tsx").read()
LG = json.load(open(f"{E}/lignes.json")); MT = json.load(open(f"{E}/mots.json"))["mots"]
def L(i, k=0): return LG[i]["debut"] + k * (LG[i]["fin"] - LG[i]["debut"])
def M(i, m, k=0, n=0):
    w = [q for q in MT if q["ligne"] == i and q["mot"] == m][n]; return w["debut"] + k * (w["fin"] - w["debut"])
env = {"L": L, "M": M}
for nom, expr in re.findall(r"^const (T_[A-Z0-9]+) = ([^;/]+?);", src, re.M):
    try: env[nom] = eval(expr, {}, env)
    except Exception: pass
plans = [(n, float(eval(t, {}, env))) for n, t in re.findall(r'\{n: "([0-9a-z]+)", t: (.+?), vue:', src)]
fin = LG[-1]["fin"]
if a.liste:
    for n, t in plans: print(n, round(t, 2))
    raise SystemExit
os.makedirs(a.sortie, exist_ok=True); tmp = a.sortie + "/_tmp"; shutil.rmtree(tmp, ignore_errors=True); os.makedirs(tmp)
w = a.w; h = w * 16 // 9; ims = []
for i, (n, t) in enumerate(plans):
    t1 = plans[i + 1][1] if i + 1 < len(plans) else fin
    tm = (t + t1) / 2; f = f"{tmp}/{n}.jpg"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{tm:.3f}", "-i", a.video, "-frames:v", "1", "-vf", f"scale={w}:{h}", f], check=True)
    im = Image.open(f).convert("RGB"); d = ImageDraw.Draw(im); d.rectangle([0, 0, 62, 20], fill=(0, 0, 0)); d.text((4, 4), f"{n} {tm:.1f}s", fill=(255, 230, 120)); ims.append(im)
for b in range(0, len(ims), 24):
    lot = ims[b:b + 24]; P = Image.new("RGB", (6 * (w + 4) + 4, 4 * (h + 4) + 4), (40, 40, 46))
    for j, im in enumerate(lot): P.paste(im, (4 + (j % 6) * (w + 4), 4 + (j // 6) * (h + 4)))
    P.save(f"{a.sortie}/planche-finale-{b // 24 + 1}.jpg", quality=86); print(f"{a.sortie}/planche-finale-{b // 24 + 1}.jpg", len(lot))
shutil.rmtree(tmp)
