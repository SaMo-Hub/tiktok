"""Œil doux de Nina (16/12/2026, retour de Sacha : « yeux trop masculins et trop durs ») = œil 26, dérivé de l'œil 20.

Non destructif : on part des calques reconstruits de l'œil 20 (modele/oeil-20.json, lu seulement) et on les DÉPLACE, sans
redessiner le trait de Sacha :
  - œil plus ouvert et plus rond : la ligne de paupière du haut monte (bosse au milieu), celle du bas descend un peu ;
  - masse des cils plus fine : tout ce qui est au-dessus de la paupière est tassé vers elle (× FIN) ;
  - coin externe (à droite, x grand : côté tempe, celui de l'aile ; x = 0 est côté nez dans VisageAnime) un peu relevé ;
  - iris plus grand (× IRIS) ;
  - ajouts en calques propres : trois cils qui débordent vers l'extérieur au coin externe (dans « masse des cils »), deux
    reflets de plus (dans « reflets »).
Sorties : originaux/oeil-26.{svg,json} (le dessin à plat, comme un œil exporté de Figma, pour repasser `reconstruire.py 26`),
figma/oeil-26-doux.svg (calques nommés, pour Figma) et figma/oeil-20-ref.svg (l'original, calque de référence).
Usage : oeil_doux.py                      (œil 26 = 20 adouci, Nina)
        oeil_doux.py BASE SORTIE [OUVRE BAS FIN RELEVE IRIS]   (17/12/2026 : autre œil dérivé, mêmes étapes ;
        ex. « La deuxième vie » : 27 = 14 en œil d'enfant pour Lina, 28 = 10 adouci pour la boulangère)
"""
import json, math, os, re, sys
import numpy as np
from lib import ICI
from reconstruire import svg_calques

OUVRE, BAS, FIN, RELEVE, IRIS = 27.0, 8.0, 0.48, 16.0, 1.24
BASE, SORTIE = (sys.argv[1], sys.argv[2]) if len(sys.argv) > 2 else ("20", "26")
if len(sys.argv) > 7: OUVRE, BAS, FIN, RELEVE, IRIS = (float(v) for v in sys.argv[3:8])
J = json.load(open(f"{ICI}/modele/oeil-{BASE}.json"))
U = np.array(J["U"]); L = np.array(J["L"]); xs = U[:, 0]
xg, xd = xs[0], xs[-1]
NUM = re.compile(r"-?\d+(?:\.\d+)?(?:e-?\d+)?")


def bosse(x):
    u = np.clip((x - xg) / (xd - xg), 0, 1)
    return np.sin(np.pi * u) ** 0.8


def releve(x):
    # coin externe = côté droit (x grand, tempe) ; relevé qui s'éteint vers le milieu
    u = np.clip((x - (xg + 0.5 * (xd - xg))) / (0.5 * (xd - xg)), 0, 1)
    return -RELEVE * u ** 1.6


def deforme(x, y):
    u = np.interp(x, xs, U[:, 1]); l = np.interp(x, xs, L[:, 1])
    u2 = u - OUVRE * bosse(x); l2 = l + BAS * bosse(x)
    if y <= u:                      # masse des cils, pli : tassés vers la paupière, qui monte
        y2 = u2 - (u - y) * FIN
    elif y <= l:                    # dedans de l'œil : étiré entre les deux paupières
        y2 = u2 + (y - u) / max(l - u, 1e-3) * (l2 - u2)
    else:                           # sous la paupière du bas : suit, puis s'éteint
        y2 = y + (l2 - l) * max(0.0, 1 - (y - l) / 40)
    return aile(x), y2 + releve(x)


AILE = float(os.environ.get("AILE", "1"))  # (19/12/2026) AILE=0.4 : l'aile (encre au-delà du coin externe) raccourcie, moins d'eye-liner
def aile(x):
    return x if x <= xd or AILE == 1 else xd + (x - xd) * AILE


def chemin(d, f):
    v = [float(n) for n in NUM.findall(d)]
    out, i = [], 0
    def rep(m):
        nonlocal i
        return m.group(0)
    # remplace les nombres deux par deux (x, y) dans l'ordre
    nums = NUM.findall(d); res = []
    for k in range(0, len(nums) - 1, 2):
        x, y = f(float(nums[k]), float(nums[k + 1])); res += [f"{x:.2f}", f"{y:.2f}"]
    it = iter(res)
    return NUM.sub(lambda m: next(it, m.group(0)), d)


def deforme_pli(x, y):
    # le pli de paupière garde sa distance à la paupière (sinon il se froisse contre la masse tassée)
    u = np.interp(x, xs, U[:, 1]); u2 = u - OUVRE * bosse(x)
    return aile(x), y + (u2 - u) - (1 - FIN) * 6 + releve(x)


def iris_f(cx, cy):
    ncx, ncy = deforme(cx, cy)
    return lambda x, y: (ncx + (x - cx) * IRIS, ncy + (y - cy) * IRIS)


C = json.loads(json.dumps(J["calques"]))
cx, cy, rx, ry = J["iris"]
fi = iris_f(cx, cy)
for k, v in list(C.items()):
    f = fi if k in ("iris_base", "iris_fond", "facettes", "pupille", "reflets") else deforme_pli if k == "pli" else deforme
    if isinstance(v, str): continue  # « encre » = couleur
    for c in (v if isinstance(v, list) else [v]):
        if isinstance(c, dict): c["d"] = chemin(c["d"], f)
ncx, ncy = deforme(cx, cy)
iris = [ncx, ncy, rx * IRIS, ry * IRIS]
U2 = [[float(x), float(deforme(x, y)[1])] for x, y in U]
L2 = [[float(x), float(deforme(x, y + 1e-3)[1])] for x, y in L]

# ---- cils qui débordent vers l'extérieur (coin externe = à droite), dans la masse des cils
encre = C["masse"][0]["fill"]
def cil(x0, y0, ang, long, larg, courbe=0.35):
    """Cil effilé qui part de la masse vers l'extérieur et se recourbe vers le haut (arc de cercle approché)."""
    a = math.radians(ang); dx, dy = math.cos(a), math.sin(a); nx, ny = -dy, dx
    t = (x0 + dx * long + nx * long * courbe * 0.2, y0 + dy * long - long * courbe * 0.55)
    m = (x0 + dx * long * 0.55, y0 + dy * long * 0.55 - long * courbe * 0.12)
    return (f"M{x0 + nx * larg:.2f} {y0 + ny * larg:.2f}Q{m[0] + nx * larg * 0.6:.2f} {m[1] + ny * larg * 0.6:.2f} {t[0]:.2f} {t[1]:.2f}"
            f"Q{m[0] - nx * larg * 0.6:.2f} {m[1] - ny * larg * 0.6:.2f} {x0 - nx * larg:.2f} {y0 - ny * larg:.2f}Z")
xu = [p[0] for p in U2]; yu = [p[1] for p in U2]
th = lambda x: float(np.interp(x, xs, U[:, 1]) - 0)  # repère
pts = [(xd - 70, -22), (xd - 45, -18), (xd - 22, -12)]
cils = []
for (x0, dy), ang, lg in zip(pts, (-62, -40, -18), (34, 42, 46)):
    y0 = float(np.interp(x0, xu, yu)) + dy
    cils.append(cil(x0, y0, ang, lg, 3.4, courbe=-0.25))
if not os.environ.get("SANS_CILS"):  # (18/12/2026) SANS_CILS=1 : œil masculin, pas de cils qui débordent
    C["masse"].append({"d": "".join(cils), "fill": encre})
# ---- reflets de plus (grand ovale en haut à droite de l'iris, petit point en bas à gauche)
def ellipse(x, y, a, b):
    return f"M{x - a:.2f} {y:.2f}C{x - a:.2f} {y - b * 0.55:.2f} {x - a * 0.55:.2f} {y - b:.2f} {x:.2f} {y - b:.2f}C{x + a * 0.55:.2f} {y - b:.2f} {x + a:.2f} {y - b * 0.55:.2f} {x + a:.2f} {y:.2f}C{x + a:.2f} {y + b * 0.55:.2f} {x + a * 0.55:.2f} {y + b:.2f} {x:.2f} {y + b:.2f}C{x - a * 0.55:.2f} {y + b:.2f} {x - a:.2f} {y + b * 0.55:.2f} {x - a:.2f} {y:.2f}Z"
C["reflets"] += [{"d": ellipse(ncx + rx * 0.42, ncy - ry * 0.18, 13, 9), "fill": "#ffffff", "k": 1},
                 {"d": ellipse(ncx - rx * 0.38, ncy + ry * 0.42, 6, 6), "fill": "#ffffff", "k": 1}]

pup = J["pupille"]
def pt(p):
    return list(fi(p[0], p[1])) if isinstance(p, (list, tuple)) and len(p) == 2 else p
pup2 = {k: pt(v) for k, v in pup.items()}

json.dump({"nn": SORTIE, "U": U2, "L": L2, "iris": iris, "pupille": pup2, "calques": C}, open(f"{ICI}/modele/oeil-{SORTIE}.json", "w"))
# l'œil 26 est construit directement en calques propres : son modèle s'écrit tel quel (reconstruire.py, fait pour les tracés
# automatiques bruités de Figma, n'a rien à retrouver ici)
open(f"{ICI}/modele/oeil-{SORTIE}.svg", "w").write(svg_calques(C, f"oeil-{SORTIE}"))
# dessin à plat (ordre d'empilement), comme un original exporté
ordre = ["fond", "ombre_haut", "ombre_bas", "iris_base", "iris_fond", "facettes", "pupille", "reflets", "bas", "masse", "pli"]
formes = []
for k in ordre:
    for c in (C[k] if isinstance(C[k], list) else [C[k]]):
        formes.append({"d": c["d"], "fill": c["fill"], "fr": "evenodd" if k in ("masse", "bas", "pli", "fond") else None, "op": None})
# l'intérieur de l'œil est coupé par l'ouverture : on garde la découpe en dessinant fond/iris sous un clip
o = C["ouverture"]; clip = o if isinstance(o, str) else (o["d"] if isinstance(o, dict) else o[0]["d"])
dedans = "".join(f'<path d="{f["d"]}" fill="{f["fill"]}"/>' for f in formes if f in formes[: len([1 for k in ordre[:8] for _ in (C[k] if isinstance(C[k], list) else [C[k]])])])
dessus = "".join(f'<path d="{f["d"]}" fill="{f["fill"]}" fill-rule="evenodd"/>' for f in formes[len([1 for k in ordre[:8] for _ in (C[k] if isinstance(C[k], list) else [C[k]])]):])
svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="576" height="384" viewBox="0 0 576 384"><defs><clipPath id="ouv"><path d="{clip}"/></clipPath>'
       f'<rect width="576" height="384" fill="white" transform="translate(0 0)"/></defs><g transform="translate(0 0)"><g clip-path="url(#ouv)">{dedans}</g>{dessus}</g></svg>')
open(f"{ICI}/originaux/oeil-{SORTIE}.svg", "w").write(svg)
json.dump({"cellule": [0, 0], "formes": formes}, open(f"{ICI}/originaux/oeil-{SORTIE}.json", "w"))
open(f"{ICI}/figma/oeil-{SORTIE}-doux.svg", "w").write(svg_calques(C, f"oeil-{SORTIE}"))
open(f"{ICI}/figma/oeil-{BASE}-ref.svg", "w").write(open(f"{ICI}/originaux/oeil-{BASE}.svg").read())
print(f"œil {SORTIE} (dérivé de {BASE}) écrit ; iris", [round(v, 1) for v in iris])
