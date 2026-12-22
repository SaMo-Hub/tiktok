"""Yeux de « Le jour et la nuit » (v18, ville-absurde, 22/12/2026) dans un fichier À PART : src/t4/yeuxMaisonHaute.json (comme le Roi Démon).
Yeux dérivés par oeil_doux.py (+ iris_teinte.py), numéros 151-155 réservés à cet épisode (Python : outils/python/.venv-qwen-tts) :
  151 garçon du jour = 02 grand ouvert (v2 : 17 était trop mi-clos), sans cils, aile courte ; iris noisette
      SANS_CILS=1 AILE=0.6 oeil_doux.py 02 151 45 14 0.5 4 1.28 && iris_teinte.py 151 0.09 3.0 1.0
  152 Lila = 24 ouvert, cils, coin externe relevé ; iris gris argent clair
      AILE=0.5 oeil_doux.py 24 152 50 16 0.38 6 1.38 && iris_teinte.py 152 0.6 0.08 1.5 puis iris_teinte.py 152 0.6 0.6 0.62
  153 boulanger (et jeune boulanger = même œil) = 08 sans cils, coin externe tombant : regard doux et triste ; iris bleu gris
      SANS_CILS=1 AILE=0.5 oeil_doux.py 08 153 14 6 0.8 -16 1.0 && iris_teinte.py 153 0.58 0.5 0.9
  154 vieille dame = 05 un peu fermé, sans cils ; iris gris bleuté
      SANS_CILS=1 AILE=0.5 oeil_doux.py 05 154 10 8 0.7 -4 1.0 && iris_teinte.py 154 0.4 0.3 1.0 puis iris_teinte.py 154 0.55 1.5 0.85
  155 homme de la nuit = 23 mi-clos, sans cils ; iris brun
      SANS_CILS=1 AILE=0.6 oeil_doux.py 23 155 -6 3 0.85 -2 1.0 && iris_teinte.py 155 0.07 0.5 0.8
puis expressions.py 151 … 155 et ce script (imprime visageYeuxY de chaque œil).
"""
import colorsys
import json
from lib import ICI
from expressions import Oeil
from exporter import calque, court

RETOUCHES = {"mhsami": [(["reflets", "bordIris", "ombreHaut", "ombreBas"], 0.07, 0.4)]}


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


PERSOS = {"mhsami": "161", "mhvigile": "162", "mhmilliardaire": "163"}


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
    open(f"{ICI}/../../src/t4/yeuxMaisonHaute.json", "w").write(s)
    print("yeuxMaisonHaute.json", len(s) // 1024, "Ko")


if __name__ == "__main__":
    main()
