"""Recolore l'iris d'un œil dérivé (19/12/2026, Céleste de « La corde de lettres ») : modele/oeil-NN.json, calques `facettes` et
`iris_fond`, teinte ramenée à TEINTE (0…1, 0,56 = bleu ciel), luminosité gardée et un peu relevée. À lancer APRÈS oeil_doux.py
(qui réécrit le fichier), puis expressions.py NN et exporter.py.
Usage : iris_teinte.py NN [TEINTE [SAT LUM]]      ex. : AILE=0.5 oeil_doux.py 04 40 58 18 0.34 2 1.46 && iris_teinte.py 40 0.56
        SAT, LUM = facteurs de saturation et de luminosité (1 = inchangés ; iris brun : 0.07 0.6 0.8, gris : 0.6 0.1 1)
"""
import json, sys, colorsys
from lib import ICI
nn = sys.argv[1]; H = float(sys.argv[2]) if len(sys.argv) > 2 else 0.56
SAT = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0; LUM = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0
f = f"{ICI}/modele/oeil-{nn}.json"; J = json.load(open(f)); C = J["calques"]
def teinte(h):
    r, g, b = (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)); _, L, S = colorsys.rgb_to_hls(r, g, b)
    r, g, b = colorsys.hls_to_rgb(H, min(0.92, L * 1.12 * LUM + 0.04), min(1, S * 0.95 * SAT))
    return "#%02x%02x%02x" % (round(r * 255), round(g * 255), round(b * 255))
for k in ("facettes", "iris_fond"):
    for c in (C[k] if isinstance(C[k], list) else [C[k]]): c["fill"] = teinte(c["fill"])
json.dump(J, open(f, "w")); print("iris", nn, [c["fill"] for c in C["facettes"]][:4])
