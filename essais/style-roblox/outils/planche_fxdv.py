#!/usr/bin/python3
"""Planche des effets de « La deuxième vie » : une rangée par effet (instants de TestFXDV), référence The Black Orb en bout de rangée.
Usage : /usr/bin/python3 outils/planche_fxdv.py [dossier_images] [sortie.jpg] [largeur]"""
import sys, glob, os
from PIL import Image, ImageDraw, ImageFont
D = sys.argv[1] if len(sys.argv) > 1 else "out/t4/deuxieme-vie/fx/img"
S = sys.argv[2] if len(sys.argv) > 2 else "out/t4/deuxieme-vie/fx/planche.jpg"
W = int(sys.argv[3]) if len(sys.argv) > 3 else 230
RANGS = [("boule", [0.12, 0.27, 0.42, 0.62, 0.75, 1.05]), ("impact", [0.12, 0.2, 0.35, 0.65, 1.3, 3.0]), ("fantome", [0.12, 0.3, 0.5, 0.8, 1.05, 1.3]),
         ("poing", [0.07, 0.25, 0.9, 1.7, 2.1, 3.0]), ("epee", [0.12, 0.17, 0.24, 0.45, 1.0, 1.5]), ("cristal", [0.06, 0.3, 1.55, 1.75, 3.06, 3.4]),
         ("fontaine", [0.06, 0.16, 0.3, 0.55, 0.85, 1.5]), ("village", [0.5, 1.9, 2.5, 3.6])]
REF = "out/t4/ref/fx/"
REFS = {"boule": ("feu", 136), "impact": ("feu", 32), "fantome": ("lumiere", 36), "poing": ("feu", 184), "epee": ("lumiere", 12),
        "cristal": ("lumiere", 84), "fontaine": ("glace", 30), "village": ("feu", 34)}
imgs = sorted(glob.glob(os.path.join(D, "element-*.jpeg")), key=lambda f: int(f.split("-")[-1].split(".")[0]))
H = int(W * 16 / 9)
cols = max(len(r[1]) for r in RANGS) + 1
P = Image.new("RGB", (cols * W + 120, len(RANGS) * (H + 6)), (18, 18, 22))
d = ImageDraw.Draw(P)
try: F = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Bold.ttf", 18)
except Exception: F = ImageFont.load_default()
i = 0
for r, (nom, ts) in enumerate(RANGS):
    y = r * (H + 6)
    d.text((8, y + 8), nom, fill=(255, 255, 255), font=F)
    for c, t in enumerate(ts):
        if i < len(imgs):
            P.paste(Image.open(imgs[i]).resize((W, H)), (120 + c * W, y))
            d.text((124 + c * W, y + 4), f"{t:.2f}s", fill=(255, 255, 0), font=F)
        i += 1
    if nom in REFS:
        fs = sorted(glob.glob(REF + REFS[nom][0] + "/*.jpg")); p = fs[min(REFS[nom][1], len(fs) - 1)]
        im = Image.open(p); w, h = im.size; cw = int(h * 9 / 16)
        im = im.crop(((w - cw) // 2, 0, (w - cw) // 2 + cw, h)).resize((W, H))
        P.paste(im, (120 + (cols - 1) * W, y)); d.text((124 + (cols - 1) * W, y + 4), "RÉF", fill=(80, 255, 120), font=F)
P.save(S, quality=86)
print(S, P.size)
