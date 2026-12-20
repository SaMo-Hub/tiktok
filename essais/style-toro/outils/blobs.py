"""Repère les taches sombres (yeux, sourcils, bouche) dans une zone d'une image candidate.
usage: blobs.py <sortie.jpg> nom:x0,y0,x1,y1 [...]  (images dans ref/cand/<nom>.jpg)
Écrit une planche annotée (une case de 420 px par nom) et imprime les taches (coordonnées source)."""
import sys, os
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
ICI = os.path.dirname(os.path.abspath(__file__))
CAND = os.path.join(ICI, '..', 'ref', 'cand')
out = sys.argv[1]; items = sys.argv[2:]
S = 420
sh = Image.new('RGB', (S * min(4, len(items)), S * ((len(items) + 3) // 4)), 'black')
for i, it in enumerate(items):
    nom, box = it.split(':'); x0, y0, x1, y1 = map(int, box.split(','))
    im = Image.open(os.path.join(CAND, nom + '.jpg')).convert('RGB')
    a = np.asarray(im).astype(float)[y0:y1, x0:x1]
    lum = a.mean(axis=2)
    m = lum < 70
    lab, n = ndimage.label(m)
    objs = ndimage.find_objects(lab)
    res = []
    for k, sl in enumerate(objs):
        area = (lab[sl] == k + 1).sum()
        if area < 40: continue
        cy, cx = ndimage.center_of_mass(lab == k + 1)
        res.append((area, cx + x0, cy + y0, sl[1].start + x0, sl[0].start + y0, sl[1].stop + x0, sl[0].stop + y0))
    res.sort(reverse=True)
    c = im.crop((x0, y0, x1, y1)).resize((S, S)); d = ImageDraw.Draw(c)
    f = S / (x1 - x0)
    print(nom)
    for j, (area, cx, cy, bx0, by0, bx1, by1) in enumerate(res[:8]):
        d.rectangle([(bx0 - x0) * f, (by0 - y0) * f, (bx1 - x0) * f, (by1 - y0) * f], outline=(0, 255, 0))
        d.text(((bx0 - x0) * f, (by1 - y0) * f), str(j), fill=(255, 0, 0))
        print(f'  {j}: aire {area:5d} centre ({cx:6.1f},{cy:6.1f}) boite {bx0},{by0},{bx1},{by1}')
    d.text((2, 2), nom, fill=(255, 255, 0))
    sh.paste(c, ((i % 4) * S, (i // 4) * S))
sh.save(out, quality=85)
