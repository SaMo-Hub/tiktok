"""Recadre chaque référence choisie (ref/choix.json) sur le gabarit commun 1024 x 1024 :
centres des yeux posés en (312, 440) et (712, 440) (similitude : échelle + rotation).
Yeux : "yeux" donnés à la main dans choix.json, sinon les deux plus grosses taches sombres
de la zone "box". Écrit ref/visages/<perso>-<expr>-01.png et une planche de contrôle.
usage: recadrer.py [perso ...]"""
import sys, os, json, math
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
ICI = os.path.dirname(os.path.abspath(__file__)); RAC = os.path.join(ICI, '..')
CAND = os.path.join(RAC, 'ref', 'cand'); OUT = os.path.join(RAC, 'ref', 'visages')
G = 1024; YG = (312, 440); YD = (712, 440)

def taches(a, x0, y0):
    lum = a.mean(axis=2); m = lum < 75
    lab, n = ndimage.label(m); res = []
    H, W = m.shape
    for k, sl in enumerate(ndimage.find_objects(lab)):
        h = sl[0].stop - sl[0].start; w = sl[1].stop - sl[1].start
        area = int((lab[sl] == k + 1).sum())
        if area < 150 or w < 1.2 * h: continue
        if sl[1].start == 0 or sl[1].stop == W or sl[0].start == 0 or sl[0].stop == H: continue
        cy, cx = ndimage.center_of_mass(lab == k + 1)
        res.append((area, cx + x0, cy + y0, w, h))
    return res

def yeux_auto(im, box):
    x0, y0, x1, y1 = box
    a = np.asarray(im).astype(float)[y0:y1, x0:x1]
    t = taches(a, x0, y0)
    best = None
    for i in range(len(t)):
        for j in range(len(t)):
            if t[i][1] >= t[j][1]: continue
            A, B = t[i], t[j]
            dx = B[1] - A[1]; dy = abs(B[2] - A[2])
            if dx < 60 or dy > 0.35 * dx: continue
            if max(A[0], B[0]) > 3.5 * min(A[0], B[0]): continue
            s = A[0] + B[0]
            if best is None or s > best[0]: best = (s, (A[1], A[2]), (B[1], B[2]))
    if best is None: raise SystemExit('yeux introuvables')
    return [list(best[1]), list(best[2])]

def coeurs(im, yx, r=120):
    """Centres des reflets en cœur (taches claires) les plus proches des points d'œil provisoires."""
    a = np.asarray(im).astype(float).mean(axis=2)
    res = []
    for (x, y) in yx:
        x0, y0 = int(max(0, x - r)), int(max(0, y - r))
        sub = a[y0:int(y + r), x0:int(x + r)] > 200
        lab, n = ndimage.label(sub)
        best = None
        for k in range(1, n + 1):
            m = lab == k; ar = m.sum()
            if ar < 40 or ar > 4000: continue
            ys, xs = np.where(m)
            if xs.min() == 0 or ys.min() == 0 or xs.max() == sub.shape[1] - 1 or ys.max() == sub.shape[0] - 1: continue
            dil = ndimage.binary_dilation(m, iterations=6) & ~ndimage.binary_dilation(m, iterations=2)
            if a[y0:int(y + r), x0:int(x + r)][dil].mean() > 120: continue   # un cœur est entouré d'iris sombre
            cy, cx = ys.mean() + y0, xs.mean() + x0
            dd = (cx - x) ** 2 + (cy - y) ** 2
            if best is None or dd < best[0]: best = (dd, [cx, cy])
        if best is None: raise SystemExit(f'cœur introuvable près de {x},{y}')
        res.append(best[1])
    return res


def recadre(im, g, d, cibles=(YG, YD)):
    # similitude qui envoie g -> YG, d -> YD ; PIL veut l'inverse (sortie -> source)
    YG_, YD_ = cibles
    sx, sy = d[0] - g[0], d[1] - g[1]; tx, ty = YD_[0] - YG_[0], YD_[1] - YG_[1]
    s = math.hypot(sx, sy) / math.hypot(tx, ty); ang = math.atan2(sy, sx) - math.atan2(ty, tx)
    c, sn = s * math.cos(ang), s * math.sin(ang)
    # source = R*(sortie - YG) + g
    a, b = c, -sn; dd, e = sn, c
    cx = g[0] - a * YG_[0] - b * YG_[1]; cy = g[1] - dd * YG_[0] - e * YG_[1]
    return im.transform((G, G), Image.AFFINE, (a, b, cx, dd, e, cy), resample=Image.BICUBIC, fillcolor=(128, 128, 128)), s

def main():
    choix = json.load(open(os.path.join(RAC, 'ref', 'choix.json')))
    persos = sys.argv[1:] or list(choix)
    os.makedirs(OUT, exist_ok=True)
    vign = []
    for p in persos:
        for e, c in choix[p].items():
            im = Image.open(os.path.join(CAND, c['src'] + '.jpg')).convert('RGB')
            yx = c.get('yeux') or yeux_auto(im, c['box'])
            if c.get('coeurs_pts'):
                yx = c['coeurs_pts']
                out, s = recadre(im, *yx, cibles=((310, 478), (714, 478)))
            elif c.get('coeurs'):
                yx = coeurs(im, [[x, y + c.get('decale', 0)] for x, y in yx], c.get('rayon', 120))
                out, s = recadre(im, *yx, cibles=((310, 478), (714, 478)))
            else:
                out, s = recadre(im, *yx, cibles=tuple(map(tuple, c.get('cibles', (YG, YD)))))
            out.save(os.path.join(OUT, f'{p}-{e}-01.png'))
            v = out.resize((300, 300)); d = ImageDraw.Draw(v)
            for x in (312, 712):
                d.ellipse([x * 300 / G - 3, 440 * 300 / G - 3, x * 300 / G + 3, 440 * 300 / G + 3], outline=(255, 0, 0))
            d.line([0, 440 * 300 / G, 300, 440 * 300 / G], fill=(255, 0, 0))
            d.rectangle([0, 0, 170, 12], fill='black'); d.text((2, 0), f'{p}-{e} x{1/s:.2f}', fill='yellow')
            vign.append(v)
            print(p, e, [[round(v, 1) for v in y] for y in yx], f'echelle {1/s:.2f}')
    C = 6; R = (len(vign) + C - 1) // C
    sh = Image.new('RGB', (C * 300, R * 300))
    for i, v in enumerate(vign): sh.paste(v, ((i % C) * 300, (i // C) * 300))
    sh.save(os.path.join(RAC, 'ref', 'planches', 'recadrage.jpg'), quality=85)

main()
