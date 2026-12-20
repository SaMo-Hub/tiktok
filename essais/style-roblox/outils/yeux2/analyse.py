"""Analyse d'un œil original : classe chaque forme (encre, blanc, ombre, iris…), relève les lignes de paupière.
Usage : analyse.py NN  → scratch images de contrôle."""
import sys, json
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from lib import *

Z = 4


def charger(nn):
    J = json.load(open(f"{ICI}/originaux/oeil-{nn}.json"))
    svg = open(f"{ICI}/originaux/oeil-{nn}.svg").read()
    defs = svg[svg.find("<defs>") + 6: svg.find("</defs>")]
    ox, oy = J["cellule"]
    return J, defs, ox, oy


def masque_forme(f, defs, ox, oy, clip=True):
    g = f'<g transform="translate({-ox} {-oy})"><path d="{f["d"]}" fill="#000"' + (f' fill-rule="{f["fr"]}"' if f.get("fr") else "") + "/></g>"
    return rendre(f'<svg xmlns="http://www.w3.org/2000/svg" width="576" height="384" viewBox="0 0 576 384">{g}</svg>', Z)[..., 3]


def props(fill):
    c = np.array(couleur(fill)); mx, mn = c.max(), c.min()
    return c, mx - mn, 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]


if __name__ == "__main__":
    nn = sys.argv[1]
    J, defs, ox, oy = charger(nn)
    out = sys.argv[2]
    H, W = 384 * Z, 576 * Z
    vis = np.zeros((H, W, 3), np.float32) + 0.2
    infos = []
    for k, f in enumerate(J["formes"]):
        m = masque_forme(f, defs, ox, oy)
        c, chroma, lum = props(f["fill"])
        cl = "encre" if chroma < 0.07 and lum < 0.2 else "couleur" if chroma >= 0.1 else "clair"
        col = {"encre": (0, 0, 0), "couleur": (0.1, 0.8, 0.3), "clair": (0.9, 0.9, 0.95)}[cl]
        vis = vis * (1 - m[..., None]) + np.array(col) * m[..., None]
        ys, xs = np.nonzero(m > 0.5)
        infos.append((k, f["fill"], cl, int(m.sum() / Z / Z), (int(xs.min() / Z), int(ys.min() / Z), int(xs.max() / Z), int(ys.max() / Z)) if len(xs) else None))
    Image.fromarray((vis * 255).astype(np.uint8)).resize((W // 2, H // 2)).save(out)
    for i in infos: print(i)
