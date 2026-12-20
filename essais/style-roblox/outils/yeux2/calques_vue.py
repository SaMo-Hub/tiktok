"""Planche des calques d'un œil reconstruit (chaque calque seul, sur gris). Usage : calques_vue.py NN sortie.png"""
import sys, json
from lib import *
from PIL import ImageDraw
nn, out = sys.argv[1], sys.argv[2]
C = json.load(open(f"{ICI}/modele/oeil-{nn}.json"))["calques"]
P = lambda items, extra="": "".join(f'<path d="{c["d"]}" fill="{c["fill"]}" fill-rule="evenodd" {extra}/>' for c in items)
vues = [("ouverture", P([C["ouverture"]], 'fill-opacity="1"').replace('fill="#000000"', 'fill="#ffffff"')), ("fond", P([C["fond"]])),
        ("ombre du blanc", P(C["ombre_haut"] + C["ombre_bas"])), ("iris", P([C["iris_base"]]) + P(C["facettes"])),
        ("pupille", P([C["pupille"]])), ("reflets", P(C["reflets"])), ("contour du bas", P(C["bas"])), ("masse des cils", P(C["masse"])),
        ("pli de paupiere", P(C["pli"]))]
z = 1.2; w, h = int(576 * z), int(384 * z)
pl = Image.new("RGB", (w * 3, h * 3), (90, 100, 110))
for i, (nom, corps) in enumerate(vues):
    a = rendre(f'<svg xmlns="http://www.w3.org/2000/svg" width="576" height="384" viewBox="0 0 576 384">{corps}</svg>', z, "#5a6470")
    im = Image.fromarray((a[..., :3] * 255).astype("uint8")); ImageDraw.Draw(im).text((8, 8), nom, fill=(255, 255, 0))
    pl.paste(im, ((i % 3) * w, (i // 3) * h))
pl.save(out)
