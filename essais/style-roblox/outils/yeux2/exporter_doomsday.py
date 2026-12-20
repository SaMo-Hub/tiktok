"""Yeux de « Doomsday » (a49, Anime Cube, 20/12/2026) dans un fichier À PART : src/t4/yeuxDoomsday.json.

Même format que les entrées de yeux5.json (exporter.py), mais sans toucher au fichier partagé : `VisagesDoomsday.ts` les ajoute à
`YEUX5` à l'import et déclare les têtes `tete-<nom>-1` (copies de fig1). Yeux dérivés par oeil_doux.py (+ iris_teinte.py) :
  riku 71 = 09 rond, sans cils, iris brun chaud      mereriku 72 = 05 un peu fermé, cils, iris brun-rouge
  grandpere 73 = 25 mi-clos, sans cils, iris gris     ramen 74 = 08 rond et ouvert, sans cils, iris ambre
  chef 75 = 02 un peu lourd, sans cils, iris olive    thor 76 = 06 sans cils, iris bleu      hulk 78 = 01 lourd et bas (paupière épaisse), sans cils, iris vert (20/12 : 77 faisait « fille d’anime »)
Hulk : SANS_CILS=1 AILE=0.45 oeil_doux.py 01 78 -10 0 1.15 0 0.9 && iris_teinte.py 78 0.33 8 1.0 && expressions.py 78
Usage : exporter_doomsday.py   (puis imprimer visageYeuxY de chaque œil)
"""
import json
from lib import ICI
from expressions import Oeil
from exporter import calque, court

PERSOS = {"riku": "71", "mereriku": "72", "grandpere": "73", "ramen": "74", "chef": "75", "thor": "76", "hulk": "78"}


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
    open(f"{ICI}/../../src/t4/yeuxDoomsday.json", "w").write(s)
    print("yeuxDoomsday.json", len(s) // 1024, "Ko")


if __name__ == "__main__":
    main()
