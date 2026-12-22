"""Yeux de « Dix pas » (a55, Anime Cube, 22/12/2026) dans un fichier À PART : src/t4/yeuxDixPas.json.

Même format que yeuxMainVide.json (exporter_main_vide.py), sans toucher à yeux5.json : `TroupeDixPas.ts` les ajoute à `YEUX5` à
l'import et déclare les têtes `tete-<nom>-1` (copies de tete-fig1-2). Noms suffixés « dp » : `garde2` et `mere` existent déjà dans yeux5.json. Numéros 191-199 (171-177 et 181-185 déjà pris). Yeux dérivés
par oeil_doux.py (+ iris_teinte.py), jamais redessinés (Python : ../../../../outils/python/.venv-qwen-tts/bin/python) :
  nino 191     = 04 ouvert d'enfant, sans cils, aile courte, coin un peu relevé : garçon de 12 ans, sérieux ; iris noisette brun
                 SANS_CILS=1 AILE=0.6 oeil_doux.py 04 191 30 10 0.7 6 1.25 && iris_teinte.py 191 0.09 0.55 0.62
  timo 192     = 08 un peu fermé, sans cils, coin relevé : malicieux ; iris brun (comme son frère)
                 SANS_CILS=1 AILE=0.6 oeil_doux.py 08 192 0 4 0.85 8 1.0 && iris_teinte.py 192 0.09 0.55 0.5
  garde 193    = 01 mi-clos, sans cils, coin tombant : garde bourru ; iris gris
                 SANS_CILS=1 AILE=0.5 oeil_doux.py 01 193 -4 2 0.9 -4 0.95 && iris_teinte.py 193 0.6 0.2 1.0
  garde2 194   = 21 un peu fermé, sans cils : second garde ; iris brun
                 SANS_CILS=1 AILE=0.5 oeil_doux.py 21 194 -2 2 0.9 -2 0.95 && iris_teinte.py 194 0.08 0.6 0.5
  homme 195    = 11 ouvert, sans cils : l'homme qui disparaît ; iris bleu
                 SANS_CILS=1 AILE=0.6 oeil_doux.py 11 195 4 4 0.85 0 1.0 && iris_teinte.py 195 0.6 1.2 0.9
  mari 196     = 17 ouvert, sans cils, coin relevé : ravi ; iris vert
                 SANS_CILS=1 AILE=0.6 oeil_doux.py 17 196 6 4 0.85 4 1.0 && iris_teinte.py 196 0.33 0.7 0.8
  femme 197    = 20 ouvert et doux, cils, coin relevé : ravie ; iris bleu-vert
                 AILE=0.6 oeil_doux.py 20 197 20 8 0.6 10 1.15 && iris_teinte.py 197 0.5 0.8 0.9
  vieilledp 198 = 25 adouci, un peu fermé, cils fins, coin tombant : douce ; iris bleu-gris
                 AILE=0.5 oeil_doux.py 25 198 -6 4 0.7 -10 0.92 && iris_teinte.py 198 0.58 0.5 1.6
  mere 199     = 15 doux, cils, un peu ouvert : la mère ; iris brun (comme ses fils)
                 AILE=0.6 oeil_doux.py 15 199 14 6 0.65 4 1.1 && iris_teinte.py 199 0.08 0.55 0.55
puis expressions.py 191 … 199 et ce script (imprime visageYeuxY de chaque œil).
"""
import json
from lib import ICI
from expressions import Oeil
from exporter import calque, court

PERSOS = {"ninodp": "191", "timodp": "192", "gardedp": "193", "garde2dp": "194", "hommedp": "195", "maridp": "196", "femmedp": "197", "vieilledp": "198", "meredp": "199"}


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
    open(f"{ICI}/../../src/t4/yeuxDixPas.json", "w").write(s)
    print("yeuxDixPas.json", len(s) // 1024, "Ko")


if __name__ == "__main__":
    main()
