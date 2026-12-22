"""Fiche du visage de base (J1) : notre tête neutre en grand, à côté de 4 références neutres ou blasées de vidéos
différentes, toutes au même gabarit (yeux en 362,480 / 662,480).

usage : planche_base.py vN   ->  planches/J1-base-vN.jpg
"""
import os, sys
from PIL import Image, ImageDraw, ImageFont

RAC = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
sys.path.insert(0, os.path.join(RAC, 'outils'))
import expressions as X  # noqa: E402

REFS = ['neutre', 'neutre_b', 'blase', 'blase_b']
ZONE, FOND = (92, 100, 952, 960), (226, 222, 216)
P = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf', 26)
p = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf', 18)


def main():
    v = sys.argv[1]; G, c = 840, 410
    nous = Image.open(f'{RAC}/briques/visage/{v}/base.png').convert('RGBA')
    seul = Image.new('RGBA', nous.size, FOND + (255,)); seul.alpha_composite(nous)
    W = Image.new('RGB', (G + 2 * c + 60, G + 110), 'white'); d = ImageDraw.Draw(W)
    d.text((10, 10), f'J1 base {v} — visage type de la chaîne (à gauche) et 4 références neutres / blasées, même gabarit', fill='black', font=P)
    W.paste(seul.convert('RGB').crop(ZONE).resize((G, G), Image.LANCZOS), (10, 80))
    b = X.BASE; D = b['tete']['D']
    d.text((14, 54), f"nous : D {D} px, yeux écartés {300 / D * 100:.0f} % de D, œil {2 * b['oeil']['rx'] / D * 100:.1f} × {2 * b['oeil']['ry'] / D * 100:.1f} %, "
           f"contour {b['tete']['contour_pct'] * 100:.0f} %", fill=(90, 90, 90), font=p)
    for i, n in enumerate(REFS):
        im = Image.open(f'{RAC}/ref/j1/alignees-chaine/{n}.png').convert('RGB').crop(ZONE).resize((c, c), Image.LANCZOS)
        x = G + 30 + (i % 2) * (c + 10); y = 80 + (i // 2) * (c + 32)
        W.paste(im, (x, y + 26)); d.text((x, y + 2), X.EXPRESSIONS[n]['ref'][:46], fill=(60, 60, 60), font=p)
    out = f'{RAC}/planches/J1-base-{v}.jpg'; W.save(out, quality=88); print(out, W.size)


if __name__ == '__main__':
    main()
