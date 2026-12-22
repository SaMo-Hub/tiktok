"""Planche J1 pour Sacha : une ligne par expression, référence alignée | notre visage | superposition 50 %.

usage : planche_j1.py vN   ->  planches/J1-visages-vN.jpg (deux colonnes de lignes, cases de 420 px, lisible sur téléphone)
"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

RAC = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
sys.path.insert(0, os.path.join(RAC, 'outils'))
import expressions as X  # noqa: E402

CASE, ZONE, FOND = 420, (92, 100, 952, 960), (226, 222, 216)
try:
    P = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf', 26)
    p = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf', 18)
except OSError:
    P = p = ImageFont.load_default()


def ligne(v, n):
    ref = Image.open(f'{RAC}/ref/j1/alignees-chaine/{n}.png').convert('RGB')
    nous = Image.open(f'{RAC}/briques/visage/{v}/{n}.png').convert('RGBA')
    seul = Image.new('RGBA', nous.size, FOND + (255,)); seul.alpha_composite(nous)
    a = np.asarray(nous)[..., 3:4] / 255 * 0.5
    sup = (np.asarray(ref) * (1 - a) + np.asarray(nous)[..., :3] * a).astype(np.uint8)
    cases = [im.crop(ZONE).resize((CASE, CASE), Image.LANCZOS) for im in (ref, seul.convert('RGB'), Image.fromarray(sup))]
    L = Image.new('RGB', (3 * CASE + 20, CASE + 44), 'white'); d = ImageDraw.Draw(L)
    d.text((6, 6), n.replace('_', ' '), fill='black', font=P)
    d.text((6 + 160, 12), X.EXPRESSIONS[n]['ref'], fill=(90, 90, 90), font=p)
    for i, c in enumerate(cases):
        L.paste(c, (i * (CASE + 10), 42))
    return L


def main():
    v = sys.argv[1]; noms = list(X.EXPRESSIONS)
    lignes = [ligne(v, n) for n in noms]; w, h = lignes[0].size; rangs = (len(lignes) + 1) // 2
    W = Image.new('RGB', (2 * w + 40, rangs * h + 70), 'white'); d = ImageDraw.Draw(W)
    d.text((10, 10), f'J1 visages {v} — visage type de la chaîne ({len(noms)} visages, {len({X.EXPRESSIONS[n]["ref"].split()[0] for n in noms})} vidéos) : '
           'référence alignée | notre visage (SVG) | superposition 50 %', fill='black', font=P)
    for i, L in enumerate(lignes):
        W.paste(L, ((i // rangs) * (w + 40), 60 + (i % rangs) * h))
    out = f'{RAC}/planches/J1-visages-{v}.jpg'; W.save(out, quality=88); print(out, W.size)


if __name__ == '__main__':
    main()
