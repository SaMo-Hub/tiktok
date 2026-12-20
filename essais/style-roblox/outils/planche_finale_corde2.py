#!/usr/bin/env python3
"""Planches de contrôle de « La corde de lettres » partie 2 tirées de la VIDÉO rendue (pas de la relecture) :
    python3 outils/planche_finale_corde2.py out/t4/corde2/corde-p2-v2.mp4 out/t4/corde2/revue/finale-v2.jpg [--cols 7] [--w 220] [--trois out/t4/corde2/revue/trois-instants-v2.jpg]
Une image par plan (à 55 % du plan, sous-titres compris) ; `--trois` : trois instants (12 %, 50 %, 92 %) par plan.
Les débuts de plans sont recalculés depuis `mots.json` / `lignes.json` et les constantes `T` de `src/t4/CordeP2.tsx`."""
import argparse, json, os, re, subprocess, tempfile
from PIL import Image, ImageDraw, ImageFont

ap = argparse.ArgumentParser(); ap.add_argument("video"); ap.add_argument("sortie"); ap.add_argument("--cols", type=int, default=7); ap.add_argument("--w", type=int, default=220)
ap.add_argument("--trois"); ap.add_argument("--pos", type=float, default=0.55)
a = ap.parse_args()
E = "episodes/v12-corde-p2/"
lignes = json.load(open(E + "lignes.json")); mots = json.load(open(E + "mots.json"))["mots"]
L = lambda i, k=0: lignes[i]["debut"] + k * (lignes[i]["fin"] - lignes[i]["debut"])
def M(i, m, k=0, n=0):
    w = [q for q in mots if q["ligne"] == i and q["mot"] == m][n]; return w["debut"] + k * (w["fin"] - w["debut"])
src = open("src/t4/CordeP2.tsx").read()
blk = re.search(r"const T = \{(.*?)\n\};", src, re.S).group(1)
T = eval("{" + re.sub(r"\b(p\d+[a-e]?)\s*:", r"'\1':", blk) + "}")
plans = re.findall(r'^\t\{n: "([0-9a-z]+)", t: (T\.\w+|0),', src, re.M)
ts = [(n, 0.0 if t == "0" else T[t[2:]]) for n, t in plans]
fin = lignes[-1]["fin"] + 0.1 + 0.25   # noir
tmp = tempfile.mkdtemp()
def img(t, nom):
    f = os.path.join(tmp, nom + ".jpg")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{t:.3f}", "-i", a.video, "-frames:v", "1", "-q:v", "3", f], check=True)
    return Image.open(f).convert("RGB")
def fnt(n):
    for p in ["/System/Library/Fonts/Supplemental/Arial Bold.ttf", "/System/Library/Fonts/Helvetica.ttc"]:
        try: return ImageFont.truetype(p, n)
        except Exception: pass
    return ImageFont.load_default()
def etiquette(im, txt, s=22):
    d = ImageDraw.Draw(im); f = fnt(s); d.rectangle((0, 0, f.getlength(txt) + 10, s + 8), fill=(0, 0, 0)); d.text((5, 2), txt, fill=(255, 255, 255), font=f)
w = a.w; h = w * 16 // 9
ims = []
for i, (n, t0) in enumerate(ts):
    t1 = ts[i + 1][1] if i + 1 < len(ts) else fin
    im = img(t0 + a.pos * (t1 - t0), n).resize((w, h)); etiquette(im, n); ims.append(im)
rows = (len(ims) + a.cols - 1) // a.cols
P = Image.new("RGB", (a.cols * (w + 4), rows * (h + 4)), (30, 30, 34))
for i, im in enumerate(ims): P.paste(im, ((i % a.cols) * (w + 4), (i // a.cols) * (h + 4)))
P.save(a.sortie, quality=88); print(a.sortie, P.size, len(ims), "plans")
if a.trois:
    w3 = 150; h3 = w3 * 16 // 9; par = 4
    rows3 = (len(ts) + par - 1) // par
    Q = Image.new("RGB", (par * (3 * w3 + 12), rows3 * (h3 + 4)), (30, 30, 34))
    for i, (n, t0) in enumerate(ts):
        t1 = ts[i + 1][1] if i + 1 < len(ts) else fin
        for j, k in enumerate((0.12, 0.5, 0.92)):
            im = img(t0 + k * (t1 - t0), f"{n}_{j}").resize((w3, h3)); etiquette(im, f"{n} {int(k * 100)}%", 16)
            Q.paste(im, ((i % par) * (3 * w3 + 12) + j * w3, (i // par) * (h3 + 4)))
    Q.save(a.trois, quality=85); print(a.trois, Q.size)
