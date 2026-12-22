#!/usr/bin/env python3
# Planches du lot B de « La main vide » (a54). Usage : planche_main_vide_b.py props | planche [plans…] | combat
import json, os, sys, glob
ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PL = "41 42a 42b 43 44 45 46 47 48 49 50a 50b 51 52 53 54 55 56 57 58 59 60 61 62 63 64 65 66 67 68 69 70 71 72 73 74 75 76 77 78 79 80 81a 81b 82 83 84 85 86 87 88".split()
POS = [0.12, 0.5, 0.92]
OUT = os.path.join(ICI, "out/t4/main-vide")
mode, args = sys.argv[1], sys.argv[2:]
plans = args or PL
if mode == "props":
    json.dump({"liste": [[p, u] for p in plans for u in POS]}, open(os.path.join(OUT, "lotB/props.json"), "w"))
    print(len(plans) * 3)
    sys.exit()
from PIL import Image, ImageDraw, ImageFont
F = ImageFont.truetype(os.path.join(ICI, "public/Outfit-Black.ttf"), 26)
if mode == "planche":
    files = sorted(glob.glob(os.path.join(OUT, "lotB/i/*.jpeg")), key=lambda f: int(''.join(c for c in os.path.basename(f) if c.isdigit())))
    plans = plans
    W, H = 270, 480
    cols = 5  # plans par rangée (3 images chacun)
    rows = (len(plans) + cols - 1) // cols
    im = Image.new("RGB", (cols * (3 * W + 14), rows * (H + 34)), (18, 20, 26))
    d = ImageDraw.Draw(im)
    for n, p in enumerate(plans):
        x0, y0 = (n % cols) * (3 * W + 14), (n // cols) * (H + 34)
        d.text((x0 + 6, y0 + 3), p, font=F, fill=(255, 255, 255))
        for k in range(3):
            if n * 3 + k < len(files):
                im.paste(Image.open(files[n * 3 + k]).resize((W, H)), (x0 + k * W, y0 + 34))
    out = os.path.join(OUT, "lotB-planche.jpg" if not args else "lotB-retouches.jpg")
    im.save(out, quality=86); print(out, im.size)
else:
    files = sorted(glob.glob(os.path.join(OUT, "lotB/c/*.jpeg")), key=lambda f: int(''.join(c for c in os.path.basename(f) if c.isdigit())))
    W, H, cols = 216, 384, 10
    im = Image.new("RGB", (cols * W, ((len(files) + cols - 1) // cols) * H), (18, 20, 26))
    d = ImageDraw.Draw(im)
    for n, f in enumerate(files):
        x, y = (n % cols) * W, (n // cols) * H
        im.paste(Image.open(f).resize((W, H)), (x, y))
        d.text((x + 5, y + 3), "%.2f" % (84.9 + n * 0.25), font=F, fill=(255, 255, 255), stroke_width=3, stroke_fill=(0, 0, 0))
    out = os.path.join(OUT, "lotB-combat-4ips.jpg"); im.save(out, quality=85); print(out, im.size)
