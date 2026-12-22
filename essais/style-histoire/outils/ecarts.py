"""Écarts chiffrés trait par trait entre une version et les références alignées (masque des traits sombres).

usage : ecarts.py vN [expr ...]
Pour chaque zone (œil g/d, sourcil g/d, bouche) : boîte du plus gros morceau sombre côté référence et côté nous,
décalage des centres (dx, dy), écart de largeur et de hauteur, et recouvrement des masques (IoU, 100 % = identique).
Références : ref/j1/alignees-chaine/ (visage type de la chaîne). Sourcils absents des deux côtés = zone ignorée.
"""
import sys, os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
RAC = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
sys.path.insert(0, os.path.join(RAC, 'outils'))
import expressions as X  # noqa: E402
# zones (x, y, l, h) sur le gabarit 1024 (yeux en 362,480 / 662,480) ; sourcils comptés seulement s'ils existent
ZONES = {'oeil_g': (285, 415, 160, 135), 'oeil_d': (585, 415, 160, 135), 'sourcil_g': (240, 340, 250, 100),
         'sourcil_d': (535, 340, 250, 100), 'bouche': (432, 485, 166, 240)}
NOMS = list(X.EXPRESSIONS)


def masque(p, sur_blanc, e=None):
    """Traits sombres, seulement à l'intérieur de la tête (sans le contour ni ce qui dépasse : cheveux, col)."""
    im = Image.open(p).convert('RGBA')
    if sur_blanc:
        b = Image.new('RGBA', im.size, 'white'); b.alpha_composite(im); im = b
    m = np.asarray(im.convert('RGB')).astype(float).mean(2) < 85
    if e is not None:
        t = {**X.BASE['tete'], **e.get('tete', {})}; yy, xx = np.mgrid[0:m.shape[0], 0:m.shape[1]]
        m &= np.hypot(xx - t['cx'], yy - t['cy']) < t['D'] / 2 - 0.035 * t['D']
    return m


def morceau(m):
    lab, n = ndi.label(m)
    if n == 0: return None
    i = np.argmax(ndi.sum(m, lab, range(1, n + 1))) + 1
    ys, xs = np.nonzero(lab == i)
    return xs.min(), ys.min(), xs.max(), ys.max(), xs.mean(), ys.mean(), lab == i


def main():
    v = sys.argv[1]; noms = sys.argv[2:] or NOMS; tot = []
    for n in noms:
        e = X.EXPRESSIONS[n]; lig = [n]
        R = masque(f'{RAC}/ref/j1/alignees-chaine/{n}.png', False, e); N = masque(f'{RAC}/briques/visage/{v}/{n}.png', True, e)
        for z, (x, y, l, h) in ZONES.items():
            if z.startswith('sourcil') and not e.get(z): continue
            a = morceau(R[y:y + h, x:x + l]); b = morceau(N[y:y + h, x:x + l])
            if a is None or b is None: lig.append(f'{z}: -'); continue
            iou = (a[6] & b[6]).sum() / max(1, (a[6] | b[6]).sum()); tot.append(iou)
            lig.append(f'{z}: d({b[4]-a[4]:+.0f},{b[5]-a[5]:+.0f}) L{(b[2]-b[0])-(a[2]-a[0]):+d} H{(b[3]-b[1])-(a[3]-a[1]):+d} '
                       f'réf {a[2]-a[0]+1}x{a[3]-a[1]+1}@{x+a[0]},{y+a[1]} IoU {iou*100:.0f}%')
        print(' | '.join(lig))
    print(f'IoU moyen des traits : {np.mean(tot)*100:.1f} %')


if __name__ == '__main__':
    main()
