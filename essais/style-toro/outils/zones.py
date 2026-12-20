"""Planche de zones (référence recadrée) avec grille de 20 px en coordonnées du gabarit.
usage: zones.py <sortie.jpg> <zoom> <colonnes> nom:x0,y0,x1,y1 ...  (nom = ref/visages/<nom>-01.png)"""
import sys, os
from PIL import Image, ImageDraw
RAC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
out = sys.argv[1]; z = float(sys.argv[2]); C = int(sys.argv[3]); items = sys.argv[4:]
cells = []
for it in items:
    nom, b = it.split(':'); x0, y0, x1, y1 = map(int, b.split(','))
    im = Image.open(os.path.join(RAC, 'ref', 'visages', nom + '-01.png')).convert('RGB').crop((x0, y0, x1, y1))
    W, H = int((x1 - x0) * z), int((y1 - y0) * z); im = im.resize((W, H), Image.LANCZOS); d = ImageDraw.Draw(im)
    for g in range((x0 // 20 + 1) * 20, x1, 20):
        d.line([(g - x0) * z, 0, (g - x0) * z, H], fill=(255, 0, 0) if g % 100 == 0 else (0, 190, 255))
        if g % 100 == 0: d.text(((g - x0) * z + 2, H - 12), str(g), fill=(255, 0, 0))
    for g in range((y0 // 20 + 1) * 20, y1, 20):
        d.line([0, (g - y0) * z, W, (g - y0) * z], fill=(255, 0, 0) if g % 100 == 0 else (0, 190, 255))
        if g % 100 == 0: d.text((2, (g - y0) * z + 2), str(g), fill=(255, 0, 0))
    d.rectangle([0, 0, 8 * len(nom), 11], fill='black'); d.text((1, 0), nom, fill='yellow')
    cells.append(im)
W = max(c.size[0] for c in cells); H = max(c.size[1] for c in cells); R = (len(cells) + C - 1) // C
sh = Image.new('RGB', (C * W, R * H))
for i, c in enumerate(cells): sh.paste(c, ((i % C) * W, (i // C) * H))
sh.save(out, quality=88)
