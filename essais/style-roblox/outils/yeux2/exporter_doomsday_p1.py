"""Yeux de « Doomsday » partie 1 (a50, Anime Cube, 20/12/2026) dans un fichier À PART : src/t4/yeuxDoomsdayP1.json.

Même format que yeuxDoomsday.json (exporter_doomsday.py) ; `TroupeDoomsdayP1.ts` les ajoute à `YEUX5` à l'import et déclare
les têtes `tete-<nom>-1` (copies de fig1). Yeux dérivés (outils/python/.venv-qwen-tts/bin/python) :
  cap 81      SANS_CILS=1 oeil_doux.py 03 81 -4 2 0.85 -6 1.0 && iris_teinte.py 81 0.6 1.2 1.0   (le 10 donnait un iris violet)
  strange 82  SANS_CILS=1 oeil_doux.py 02 82 -8 2 0.85 -8 0.95 && iris_teinte.py 82 0.36 0.45 0.9
  reed 84     SANS_CILS=1 oeil_doux.py 11 84 -2 4 0.8 -2 1.0 && iris_teinte.py 84 0.07 2.2 0.5
  sue 85      oeil_doux.py 04 85 6 4 0.6 8 1.1 && iris_teinte.py 85 0.58
  johnny 86   SANS_CILS=1 oeil_doux.py 07 86 -2 2 0.8 6 1.05 && iris_teinte.py 86 0.55
  ben 87      SANS_CILS=1 AILE=0.4 oeil_doux.py 24 87 -6 0 0.9 -6 0.85 && iris_teinte.py 87 0.58
  peter 88    SANS_CILS=1 oeil_doux.py 09 88 8 6 0.7 0 1.2 && iris_teinte.py 88 0.07 0.6 0.8
  tony 89     SANS_CILS=1 oeil_doux.py 25 89 -6 2 0.85 -6 1.0 && iris_teinte.py 89 0.065 2.2 0.42
  tonyvert 90 SANS_CILS=1 oeil_doux.py 25 90 -6 2 0.85 -6 1.0 && iris_teinte.py 90 0.34 5 0.6   (le même œil, iris vert)
puis expressions.py 81 82 84 85 86 87 88 89 90 && exporter_doomsday_p1.py
"""
import json
from lib import ICI
from expressions import Oeil
from exporter import calque, court

PERSOS = {"cap": "81", "strange": "82", "reed": "84", "sue": "85", "johnny": "86", "ben": "87", "peter": "88", "tony": "89", "tonyvert": "90"}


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
        u = sum(O.U) / len(O.U)
        print(f"{nom} (œil {nn}) visageYeuxY = {(186 - u * 900 / 576) / 1800:.4f}")
    s = json.dumps(out, ensure_ascii=False, separators=(",", ":"))
    open(f"{ICI}/../../src/t4/yeuxDoomsdayP1.json", "w").write(s)
    print("yeuxDoomsdayP1.json", len(s) // 1024, "Ko")


if __name__ == "__main__":
    main()
