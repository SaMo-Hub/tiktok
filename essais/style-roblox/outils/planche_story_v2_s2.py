#!/usr/bin/python3
"""Assemble les planches de compositions v2 (S9-S13). planche_story_v2_s2.py <json images> <dossier(s) frames...> <prefixe sortie> [plans_par_planche] [largeur vignette]
Une ligne par plan : vignettes étiquetées « plan  temps  étiquette  type » ; images lues dans l'ordre de la liste (element-N.jpeg)."""
import sys, json, glob, re
from PIL import Image, ImageDraw, ImageFont
js, out = sys.argv[1], sys.argv[-1]
args = sys.argv[2:-1]
dirs = [a for a in args if not a.isdigit()]
nums = [int(a) for a in args if a.isdigit()]
par = nums[0] if nums else 6
W = nums[1] if len(nums) > 1 else 270
H = int(W * 1920 / 1080)
im = json.load(open(js))
fs = {}
for d in dirs:
    for f in glob.glob(d + "/element-*.jp*g"): fs[int(re.search(r"element-(\d+)\.jp", f).group(1))] = f
plans = []
for i, e in enumerate(im):
    if not plans or plans[-1][0] != e["n"]: plans.append((e["n"], []))
    plans[-1][1].append((i, e))
try: F = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Bold.ttf", 15)
except Exception: F = ImageFont.load_default()
LH = 40
for s in range(0, len(plans), par):
    ch = plans[s:s + par]; cols = max(len(p[1]) for p in ch)
    P = Image.new("RGB", (cols * (W + 4), len(ch) * (H + LH + 6)), (22, 22, 26)); dr = ImageDraw.Draw(P)
    for r, (n, L) in enumerate(ch):
        for c, (i, e) in enumerate(L):
            x, y = c * (W + 4), r * (H + LH + 6)
            tag = e["tag"].replace("début", "début").replace("+", "clé")
            col = (255, 214, 120) if "→" in tag else (255, 255, 255)
            dr.text((x + 3, y + 2), f"{n}  {e['t']:.1f}s".replace(".", ","), fill=(255, 233, 160), font=F)
            dr.text((x + 3, y + 20), f"{tag} | {e['type']}"[:int(W / 7.2)], fill=col, font=F)
            if i in fs: P.paste(Image.open(fs[i]).resize((W, H)), (x, y + LH))
    p = f"{out}-{s // par + 1}.jpg"; P.save(p, quality=86); print(p, len(ch), "plans", P.size)
