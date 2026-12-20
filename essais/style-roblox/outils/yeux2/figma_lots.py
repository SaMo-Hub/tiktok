"""Un SVG par œil avec ses 18 états (grille 6 × 3), pour l'import Figma (upload_assets) : chaque état est un groupe
« expression=<état> » posé dans une cellule 576 × 384 (cadre transparent en premier enfant). Sortie : figma/oeil-<nom>.svg"""
import os, re
from lib import ICI
from exporter import PERSOS
from expressions import ETATS

os.makedirs(f"{ICI}/figma", exist_ok=True)
for nom, nn in PERSOS.items():
    corps, defs = "", ""
    for i, e in enumerate(ETATS):
        s = open(f"{ICI}/etats/oeil-{nn}-{e}.svg").read()
        d = re.search(r"<defs>(.*?)</defs>", s).group(1).replace('id="m"', f'id="m-{e}"').replace('id="ci"', f'id="ci-{e}"')
        g = s[s.index("</defs>") + 7: s.rindex("</svg>")].replace('url(#m)', f'url(#m-{e})').replace('url(#ci)', f'url(#ci-{e})')
        g = g.replace(f'<g id="{e}">', f'<g id="contenu">', 1)
        defs += d
        x, y = (i % 6) * 640, (i // 6) * 440
        corps += f'<g id="expression={e}" transform="translate({x} {y})"><rect id="cadre" width="576" height="384" fill="none"/>{g}</g>'
    open(f"{ICI}/figma/oeil-{nom}.svg", "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{6 * 640}" height="{3 * 440}" viewBox="0 0 {6 * 640} {3 * 440}"><defs>{defs}</defs>{corps}</svg>')
print("ok")
