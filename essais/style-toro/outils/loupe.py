"""Agrandit une zone d'une image 1024 (référence ou rendu) avec une grille en coordonnées du gabarit.
usage: loupe.py <sortie.jpg> <x0> <y0> <x1> <y1> <zoom> <image> [<image> ...] (images côte à côte)
       une image peut s'écrire a.png+b.png pour superposer b sur a à 50 %."""
import sys
from PIL import Image, ImageDraw
out = sys.argv[1]; x0, y0, x1, y1 = map(int, sys.argv[2:6]); z = float(sys.argv[6]); ims = sys.argv[7:]
W = int((x1 - x0) * z); H = int((y1 - y0) * z)
sh = Image.new('RGB', (W * len(ims), H), 'black')
for i, spec in enumerate(ims):
    parts = spec.split('+')
    im = Image.open(parts[0]).convert('RGBA')
    bg = Image.new('RGBA', im.size, (128, 128, 128, 255)); im = Image.alpha_composite(bg, im)
    for p in parts[1:]:
        b = Image.open(p).convert('RGBA').resize(im.size)
        b2 = Image.alpha_composite(Image.new('RGBA', im.size, (0, 0, 0, 0)), b)
        im = Image.blend(im, Image.alpha_composite(im, b2), 0.5)
    c = im.crop((x0, y0, x1, y1)).resize((W, H), Image.LANCZOS).convert('RGB')
    d = ImageDraw.Draw(c)
    st = 20
    for gx in range((x0 // st + 1) * st, x1, st):
        col = (255, 0, 0) if gx % 100 == 0 else (0, 200, 255)
        d.line([(gx - x0) * z, 0, (gx - x0) * z, H], fill=col, width=1)
        if gx % 100 == 0: d.text(((gx - x0) * z + 2, 2), str(gx), fill=(255, 0, 0))
    for gy in range((y0 // st + 1) * st, y1, st):
        col = (255, 0, 0) if gy % 100 == 0 else (0, 200, 255)
        d.line([0, (gy - y0) * z, W, (gy - y0) * z], fill=col, width=1)
        if gy % 100 == 0: d.text((2, (gy - y0) * z + 2), str(gy), fill=(255, 0, 0))
    sh.paste(c, (i * W, 0))
sh.save(out, quality=88)
