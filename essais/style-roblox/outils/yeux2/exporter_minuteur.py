"""Yeux de « Le minuteur » (v17/v20, ville-absurde, 22/12/2026) dans un fichier À PART : src/t4/yeuxMinuteur.json.
211 Hugo = 09 sans cils, noisette ; 212 Lila = 24 rond d'enfant, iris vert ; 213 maman = 21, brun ;
214 médecin = 23, gris ; 215 grand-père = 01 tombant, brun (oeil_doux.py + iris_teinte.py puis expressions.py).
"""
import colorsys
import json
from lib import ICI
from expressions import Oeil
from exporter import calque, court

RETOUCHES = {}


def teinte(hexa, h, sat):
    r, g, b = (int(hexa[i:i + 2], 16) / 255 for i in (1, 3, 5))
    h0, l, s = colorsys.rgb_to_hls(r, g, b)
    if s < 0.15 or l < 0.06 or l > 0.92:
        return hexa
    r, g, b = colorsys.hls_to_rgb(h0 if h is None else h, l * 0.8, min(1, s * sat))
    return "#%02x%02x%02x" % (round(r * 255), round(g * 255), round(b * 255))


def retoucher(entree, regles):
    for calques, h, sat in regles:
        for k in calques:
            for c in (entree.get(k) or []):
                if isinstance(c.get("f"), str) and c["f"].startswith("#") and len(c["f"]) == 7:
                    c["f"] = teinte(c["f"], h, sat)


PERSOS = {"mnhugo": "211", "mnlila": "212", "mnmaman": "213", "mnmedecin": "214", "mngrandpere": "215", "mninvh": "216", "mninvf": "217"}


def main():
    out = {}
    for nom, nn in PERSOS.items():
        O = Oeil(nn); C = O.C
        L = lambda k: [calque(c) for c in (C[k] if isinstance(C[k], list) else [C[k]])]
        out[nom] = {
            "oeil": nn, "xs": [round(float(x), 2) for x in O.xs], "U": [round(float(v), 2) for v in O.U], "L": [round(float(v), 2) for v in O.L],
            "TH": [round(float(v), 2) for v in O.TH], "iris": [round(float(v), 2) for v in O.iris], "coupe": [round(float(v), 2) for v in O.coupe],
            "ouverture": court(C["ouverture"]["d"]),
            "fond": calque(C["fond"]), "disque": calque(C["iris_base"]), "fondIris": calque(C["iris_fond"]) if "iris_fond" in C else None,
            "facettes": L("facettes"), "reflets": L("reflets"), "pupille": calque(C["pupille"]),
            "masse": L("masse"), "pli": L("pli"), "ombreHaut": L("ombre_haut"), "ombreBas": L("ombre_bas"), "bas": L("bas"), "bordIris": L("bord_iris"),
        }
        retoucher(out[nom], RETOUCHES.get(nom, []))
        u = sum(O.U) / len(O.U)
        print(f"{nom} (œil {nn}) visageYeuxY = {(186 - u * 900 / 576) / 1800:.4f}")
    s = json.dumps(out, ensure_ascii=False, separators=(",", ":"))
    open(f"{ICI}/../../src/t4/yeuxMinuteur.json", "w").write(s)
    print("yeuxMinuteur.json", len(s) // 1024, "Ko")


if __name__ == "__main__":
    main()
