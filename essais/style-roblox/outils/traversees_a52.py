"""Contrôle des traversées de « Le Roi Démon » (a52) : images à 4 par seconde d'une liste de plans, puis planche étiquetée.
  props <sortie.json> PLAN… [--pas 0.25]   → liste de relecture (écrit aussi <sortie>.map.json : [plan, temps])
  planche <dossier_images> <map.json> <sortie.jpg> [--cols 6] [--larg 260] [--crop x0,y0,x1,y1 (fractions)]
"""
import json, sys, glob, os
from PIL import Image, ImageDraw, ImageFont
PL = json.load(open("out/t4/roi-demon/final/plans.json"))
def props(out, plans, pas, cam=None):
    liste, mp = [], []
    for p in plans:
        n, a, b = next(q for q in PL if q[0] == p)
        k = 0
        while a + k * pas < b - 0.02:
            t = a + k * pas; liste.append([n, round((t - a) / (b - a), 4)]); mp.append([n, round(t, 2)]); k += 1
    d = {"liste": liste}
    if cam: d["cam"] = cam
    json.dump(d, open(out, "w")); json.dump(mp, open(out.replace(".json", ".map.json"), "w"))
    print(len(liste), "images")
def planche(dossier, mp, out, cols, larg, crop):
    mp = json.load(open(mp)); fs = sorted(glob.glob(dossier + "/*.jp*g"))
    f = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 15)
    ims = []
    for fi, (n, t) in zip(fs, mp):
        im = Image.open(fi).convert("RGB"); W, H = im.size
        if crop: im = im.crop((int(crop[0] * W), int(crop[1] * H), int(crop[2] * W), int(crop[3] * H)))
        h = int(im.size[1] * larg / im.size[0]); im = im.resize((larg, h), Image.LANCZOS)
        d = ImageDraw.Draw(im); d.rectangle((0, 0, 96, 20), fill=(0, 0, 0)); d.text((3, 2), f"{t:.2f}s p{n}", fill=(255, 255, 0), font=f); ims.append(im)
    rows = (len(ims) + cols - 1) // cols; h = ims[0].size[1]
    sh = Image.new("RGB", (cols * larg, rows * h), (20, 20, 20))
    for i, im in enumerate(ims): sh.paste(im, ((i % cols) * larg, (i // cols) * h))
    sh.save(out, quality=88); print(out, sh.size, len(ims))
a = sys.argv[1:]
if a[0] == "props":
    pas = 0.25
    if "--pas" in a: i = a.index("--pas"); pas = float(a[i + 1]); del a[i:i + 2]
    cam = None
    if "--cam" in a: i = a.index("--cam"); cam = json.loads(a[i + 1]); del a[i:i + 2]
    props(a[1], a[2:], pas, cam)
else:
    def opt(k, d):
        if k in a: i = a.index(k); v = a[i + 1]; del a[i:i + 2]; return v
        return d
    cols, larg, crop = int(opt("--cols", 6)), int(opt("--larg", 260)), opt("--crop", None)
    planche(a[1], a[2], a[3], cols, larg, [float(x) for x in crop.split(",")] if crop else None)
