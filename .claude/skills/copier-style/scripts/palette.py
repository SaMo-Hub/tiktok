"""Couleurs mesurées sur la référence, au lieu de couleurs devinées.

Usage :
  PY -I palette.py <image> [--zone x,y,l,h] [-n 6] [-o nuancier.png]   couleurs dominantes d'une zone (k-moyennes)
  PY -I palette.py <image> --points x,y x,y ...                        couleur médiane 7×7 autour de chaque point
Plusieurs images d'un même élément (ex. la veste sur 4 plans) : les passer toutes, la palette est calculée sur
l'ensemble, ce qui évite de copier la couleur d'un seul éclairage.
Sortie : hex, part de la zone, et teinte / saturation / luminosité (TSL en %) pour juger « plus sourd », « plus chaud ».
"""
import argparse, colorsys

import numpy as np
from PIL import Image, ImageDraw


def hexa(c):
    return "#%02x%02x%02x" % tuple(int(round(v)) for v in c)


def tsl(c):
    h, l, s = colorsys.rgb_to_hls(*(np.asarray(c) / 255))
    return f"T {h * 360:3.0f}° S {s * 100:3.0f} % L {l * 100:3.0f} %"


def kmoy(px, n, tours=25):
    rng = np.random.default_rng(0)
    if len(px) > 60000:
        px = px[rng.choice(len(px), 60000, replace=False)]
    c = px[rng.choice(len(px), n, replace=False)]
    for _ in range(tours):
        lab = ((px[:, None, :] - c[None]) ** 2).sum(2).argmin(1)
        c = np.array([px[lab == k].mean(0) if (lab == k).any() else c[k] for k in range(n)])
    return c, np.bincount(lab, minlength=n) / len(px)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("images", nargs="+")
    ap.add_argument("--zone")
    ap.add_argument("--points", nargs="*")
    ap.add_argument("-n", type=int, default=6)
    ap.add_argument("-o", "--sortie")
    a = ap.parse_args()
    ims = [np.asarray(Image.open(p).convert("RGB")).astype(float) for p in a.images]
    if a.points is not None:
        for nom, im in zip(a.images, ims):
            for p in a.points:
                x, y = map(int, p.split(","))
                c = np.median(im[max(0, y - 3):y + 4, max(0, x - 3):x + 4].reshape(-1, 3), axis=0)
                print(f"{nom} ({x},{y}) {hexa(c)}  {tsl(c)}")
        return
    blocs = []
    for im in ims:
        if a.zone:
            x, y, w, h = map(int, a.zone.split(","))
            im = im[y:y + h, x:x + w]
        blocs.append(im.reshape(-1, 3))
    c, part = kmoy(np.concatenate(blocs), a.n)
    ordre = np.argsort(-part)
    for k in ordre:
        print(f"{hexa(c[k])}  {part[k] * 100:5.1f} %  {tsl(c[k])}")
    if a.sortie:
        P = Image.new("RGB", (120 * a.n, 150), "white")
        d = ImageDraw.Draw(P)
        for i, k in enumerate(ordre):
            d.rectangle([i * 120, 0, i * 120 + 118, 118], fill=tuple(int(v) for v in c[k]))
            d.text((i * 120 + 4, 124), f"{hexa(c[k])} {part[k] * 100:.0f}%", fill="black")
        P.save(a.sortie)


if __name__ == "__main__":
    main()
