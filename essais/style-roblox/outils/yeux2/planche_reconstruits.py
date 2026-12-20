"""Planche out/t4/yeux-reconstruits.jpg : pour chaque œil, l'original de Sacha et la reconstruction en calques, en grand,
côte à côte (sur la peau crème). Et out/t4/yeux-etats.jpg : les 18 états de chaque œil.
Usage : planche_reconstruits.py"""
import json
from lib import *
from PIL import ImageDraw, ImageFont
from exporter import PERSOS
from expressions import ETATS

RAC = f"{ICI}/../.."
x0, y0, x1, y1 = 30, 80, 560, 370
try:
    POL = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Bold.ttf", 26)
except Exception:
    POL = None


def vue(svg, z):
    a = rendre(svg, z, "#f2d9cc")
    return Image.fromarray((a[..., :3] * 255).astype("uint8")).crop((int(x0 * z), int(y0 * z), int(x1 * z), int(y1 * z)))


def main():
    z = 1.6
    w, h = int((x1 - x0) * z), int((y1 - y0) * z)
    noms = list(PERSOS)
    pl = Image.new("RGB", (2 * (2 * w + 30), ((len(noms) + 1) // 2) * (h + 40)), (40, 40, 44))
    d = ImageDraw.Draw(pl)
    for i, nom in enumerate(noms):
        nn = PERSOS[nom]
        a = vue(open(f"{ICI}/originaux/oeil-{nn}.svg").read(), z)
        b = vue(open(f"{ICI}/modele/oeil-{nn}.svg").read(), z)
        X = (i % 2) * (2 * w + 30); Y = (i // 2) * (h + 40)
        pl.paste(a, (X, Y + 34)); pl.paste(b, (X + w + 6, Y + 34))
        d.text((X + 6, Y + 4), f"{nom} (œil {nn}) : original | reconstruit", fill=(255, 230, 120), font=POL)
    pl.save(f"{RAC}/out/t4/yeux-reconstruits.jpg", quality=90)
    # états
    z2 = 0.55
    w2, h2 = int((x1 - x0) * z2), int((y1 - y0) * z2)
    et = list(ETATS)
    pl2 = Image.new("RGB", (w2 * len(et), (h2 + 4) * len(noms) + 30), (40, 40, 44))
    d2 = ImageDraw.Draw(pl2)
    for j, e in enumerate(et): d2.text((j * w2 + 4, 6), e, fill=(255, 230, 120))
    for i, nom in enumerate(noms):
        nn = PERSOS[nom]
        for j, e in enumerate(et):
            pl2.paste(vue(open(f"{ICI}/etats/oeil-{nn}-{e}.svg").read(), z2), (j * w2, 30 + i * (h2 + 4)))
        d2.text((4, 30 + i * (h2 + 4) + h2 - 14), nom, fill=(90, 40, 40))
    pl2.save(f"{RAC}/out/t4/yeux-etats.jpg", quality=88)
    print(pl.size, pl2.size)


if __name__ == "__main__":
    main()
