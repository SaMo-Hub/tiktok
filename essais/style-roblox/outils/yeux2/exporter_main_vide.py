"""Yeux de « La main vide » (a54, Anime Cube, 22/12/2026) dans un fichier À PART : src/t4/yeuxMainVide.json.

Même format que yeuxRoiDemon.json (exporter_roi_demon.py), sans toucher à yeux5.json : `TroupeMainVide.ts` les ajoute à `YEUX5` à
l'import et déclare les têtes `tete-<nom>-1` (copies de tete-fig1-2). Numéros 171-175 (151-155 et 161-163 déjà pris). Yeux dérivés
par oeil_doux.py (+ iris_teinte.py), jamais redessinés (Python : ../../../../outils/python/.venv-qwen-tts/bin/python) :
  eli 171      = 07 un peu ouvert, sans cils, aile courte, coin relevé : vif, têtu ; iris noisette
                 SANS_CILS=1 AILE=0.6 oeil_doux.py 07 171 10 6 0.8 8 1.1 && iris_teinte.py 171 0.13 0.55 0.62
  nao 172      = 03 un peu fermé, sans cils, aile courte : calme, un peu las ; iris gris-bleu
                 SANS_CILS=1 AILE=0.6 oeil_doux.py 03 172 -6 2 0.85 -4 1.0 && iris_teinte.py 172 0.6 0.3 1.05
  gamine 173   = 09 en œil d'enfant rond et ouvert, cils, coin relevé : effrontée ; iris brun-orangé
                 oeil_doux.py 09 173 60 18 0.45 12 1.45 && iris_teinte.py 173 0.07 0.8 0.75
  costaud 174  = 23 mi-clos, sans cils : rieur ; iris brun
                 SANS_CILS=1 AILE=0.5 oeil_doux.py 23 174 -4 2 0.9 -6 0.95 && iris_teinte.py 174 0.08 0.6 0.6
  vieille 175  = 10 adouci, un peu fermé, cils fins, coin tombant : vieille dame douce ; iris bleu-gris
                 AILE=0.5 oeil_doux.py 10 175 -6 4 0.7 -10 0.92 && iris_teinte.py 175 0.58 0.6 2.0
  vainqueur 176 = (22/12/2026, retour : yeux des figurants trop pâles) 05 un peu ouvert, sans cils : sûr de lui ; iris brun
                 SANS_CILS=1 AILE=0.6 oeil_doux.py 05 176 4 4 0.85 4 1.05 && iris_teinte.py 176 0.075 0.75 0.42
  vaincu 177   = 24 ouvert, sans cils, coin tombant : ado ordinaire ; iris bleu franc
                 SANS_CILS=1 AILE=0.6 oeil_doux.py 24 177 10 6 0.8 -4 1.1 && iris_teinte.py 177 0.6 1.6 0.95
puis expressions.py 171 172 173 174 175 176 177 et ce script (imprime visageYeuxY de chaque œil).
"""
import json
from lib import ICI
from expressions import Oeil
from exporter import calque, court

PERSOS = {"eli": "171", "nao": "172", "gamine": "173", "costaud": "174", "vieille": "175", "vainqueur": "176", "vaincu": "177"}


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
    open(f"{ICI}/../../src/t4/yeuxMainVide.json", "w").write(s)
    print("yeuxMainVide.json", len(s) // 1024, "Ko")


if __name__ == "__main__":
    main()
