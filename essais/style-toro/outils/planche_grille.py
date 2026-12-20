"""Planche de références (ou rendus) 1024 avec grille tous les 50 px du gabarit.
usage: planche_grille.py <sortie.jpg> <taille_case> <colonnes> <x0> <y0> <x1> <y1> img...  (img a+b = b sur a à 50 %)"""
import sys
from PIL import Image, ImageDraw
out = sys.argv[1]; T = int(sys.argv[2]); C = int(sys.argv[3]); x0, y0, x1, y1 = map(int, sys.argv[4:8]); ims = sys.argv[8:]
R = (len(ims) + C - 1) // C
z = T / (x1 - x0); H = int((y1 - y0) * z)
sh = Image.new('RGB', (C * T, R * H), 'black')
for i, spec in enumerate(ims):
    parts = spec.split('+')
    im = Image.open(parts[0]).convert('RGBA')
    im = Image.alpha_composite(Image.new('RGBA', im.size, (128, 128, 128, 255)), im)
    for p in parts[1:]:
        b = Image.open(p).convert('RGBA').resize(im.size)
        im = Image.blend(im, Image.alpha_composite(im, b), 0.5)
    c = im.crop((x0, y0, x1, y1)).resize((T, H), Image.LANCZOS).convert('RGB'); d = ImageDraw.Draw(c)
    for g in range(0, 1025, 50):
        col = (255, 0, 0) if g % 100 == 0 else (0, 190, 255)
        if x0 < g < x1: d.line([(g - x0) * z, 0, (g - x0) * z, H], fill=col)
        if y0 < g < y1: d.line([0, (g - y0) * z, T, (g - y0) * z], fill=col)
    lab = spec.split('/')[-1].split('+')[0][:-4]
    d.rectangle([0, 0, 7 * len(lab), 11], fill='black'); d.text((1, 0), lab, fill='yellow')
    sh.paste(c, ((i % C) * T, (i // C) * H))
sh.save(out, quality=86)
