"""Yeux du « Système » (Anime Cube, 20/12/2026) dans un fichier À PART : src/t4/yeuxSysteme.json.

Même format que les entrées de yeux5.json (exporter.py), sans toucher au fichier partagé : `TroupeSysteme.ts` les ajoute à
`YEUX5` à l'import et déclare les têtes `tete-<nom>-1` (copies de tete-fig1-2). Yeux dérivés par oeil_doux.py (+ iris_teinte.py),
jamais redessinés (Python : outils/python/.venv-qwen-tts) :
  noa 121      = 17 un peu fermé, sans cils, aile courte : pince-sans-rire ; iris cyan
                 SANS_CILS=1 AILE=0.6 oeil_doux.py 17 121 3 5 0.85 4 1.04 && iris_teinte.py 121 0.52 1.1 1.0 && iris_teinte.py 121 0.52 2.4 0.95
  bao 122      = 24 rond et ouvert, coin externe tombant, sans cils : gentil, gourmand ; iris brun chaud
                 SANS_CILS=1 AILE=0.5 oeil_doux.py 24 122 16 10 0.8 -6 1.22 && iris_teinte.py 122 0.07 0.6 0.8
  seraphin 123 = 16 mi-clos, coin relevé, sans cils : hautain, dur ; iris or
                 SANS_CILS=1 AILE=0.7 oeil_doux.py 16 123 -8 2 0.9 12 0.92 && iris_teinte.py 123 0.12 0.9 1.05 && iris_teinte.py 123 0.12 4.5 1.0
  puis expressions.py 121 122 123 && exporter_systeme.py
"""
import json
from lib import ICI
from expressions import Oeil
from exporter import calque, court

PERSOS = {"noa": "121", "bao": "122", "seraphin": "123"}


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
    open(f"{ICI}/../../src/t4/yeuxSysteme.json", "w").write(s)
    print("yeuxSysteme.json", len(s) // 1024, "Ko")


if __name__ == "__main__":
    main()
