#!/usr/bin/env python3
"""Planche de contrôle des mains de « Le mur d'eau » partie 2 : images pleine définition (sans sous-titres) de chaque plan où ils se
tiennent la main, recadrées autour des mains. python3 outils/planche_mains_p2.py <sortie.jpg> [plans=…] [--w 300]
Entrée : CROP = {plan: (u, x0, y0, x1, y1)} (fractions de l'image)."""
import glob, json, os, shutil, subprocess, sys
from PIL import Image, ImageDraw
CROP = {"1a": (0.5, .25, .40, .75, .65), "2a": (0.5, 0, .25, .9, .5), "3a": (0.5, .05, .30, .95, .60), "5a": (0.4, .35, .35, 1, .62), "5c": (0.5, 0, .3, 1, .9),
        "6a": (0.5, .15, .40, .85, .72), "6b": (0.5, .1, .45, .95, .75), "7a": (0.5, .15, .40, .85, .70), "9a": (0.5, .2, .3, 1, .8), "9b": (0.5, 0, .3, 1, .85),
        "10a": (0.5, 0, .3, 1, .85), "11a": (0.5, .2, .45, .85, .75), "11c": (0.5, 0, .4, 1, .9), "12a": (0.5, .1, .5, .9, .85), "13a": (0.5, .1, .3, .9, .7),
        "14a": (0.5, .3, .4, 1, .8), "17a": (0.5, 0, .3, 1, .8)}
a = [x for x in sys.argv[1:] if not x.startswith("--")]; sortie = a[0]; plans = a[1].split(",") if len(a) > 1 else list(CROP)
w = int(sys.argv[sys.argv.index("--w") + 1]) if "--w" in sys.argv else 300
def rendre(dossier, debug):
    shutil.rmtree(dossier, ignore_errors=True); os.makedirs(dossier)
    liste = [[p, CROP[p][0]] for p in plans]
    subprocess.run(["../../node_modules/.bin/remotion", "render", "src/index.ts", "RelectureMurEauP2", dossier, "--sequence", "--image-format=jpeg", f"--frames=0-{len(liste) - 1}", "--concurrency=1",
                    "--props=" + json.dumps({"liste": liste, "sansTexte": True, "mainsDebug": debug})], check=True, capture_output=True)
    return sorted(glob.glob(dossier + "/*.jp*g"), key=lambda f: int(f.rsplit("-", 1)[1].split(".")[0]))
import numpy as np
fd = rendre("out/t4/mureau/p2/mains-dbg", True); fc = rendre("out/t4/mureau/p2/mains-tmp", False)
tiles = []
for p, f1, f2 in zip(plans, fd, fc):
    u, x0, y0, x1, y1 = CROP[p]; im = Image.open(f2).convert("RGB"); W, H = im.size
    A = np.asarray(Image.open(f1).convert("RGB")).astype(int); m = (A[..., 1] > 170) & (A[..., 0] < 100) & (A[..., 2] < 100)
    cw, ch = int(0.5 * W), int(0.26 * H)
    if m.sum() > 20:
        ys, xs = np.nonzero(m); cx, cy = int(xs.mean()), int(ys.mean())
        box = (max(0, min(W - cw, cx - cw // 2)), max(0, min(H - ch, cy - ch // 2)), 0, 0); box = (box[0], box[1], box[0] + cw, box[1] + ch)
    else: box = (int(x0 * W), int(y0 * H), int(x1 * W), int(y1 * H))
    c = im.crop(box); h = int(w * c.size[1] / c.size[0]); c = c.resize((w, h))
    ImageDraw.Draw(c).text((6, 4), p + ("" if m.sum() > 20 else " (hors cadre)"), fill=(255, 255, 0)); tiles.append(c)
cols = 3; rows = (len(tiles) + cols - 1) // cols; H = max(t.size[1] for t in tiles)
P = Image.new("RGB", (cols * (w + 4), rows * (H + 4)), (30, 30, 36))
for i, t in enumerate(tiles): P.paste(t, ((i % cols) * (w + 4), (i // cols) * (H + 4)))
P.save(sortie, quality=88); print(sortie, P.size)
