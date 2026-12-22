"""Yeux du « Roi Démon » (a52, Anime Cube, 21/12/2026) dans un fichier À PART : src/t4/yeuxRoiDemon.json.

Même format que les entrées de yeux5.json (exporter.py), sans toucher au fichier partagé : `TroupeRoiDemon.ts` les ajoute à
`YEUX5` à l'import et déclare les têtes `tete-<nom>-1` (copies de tete-fig1-2). Yeux dérivés par oeil_doux.py (+ iris_teinte.py),
jamais redessinés (Python : outils/python/.venv-qwen-tts) :
  haru 141      = 02 à peine fermé, sans cils, aile courte, coin relevé : blasé, regard lourd ; iris brun foncé
                  SANS_CILS=1 AILE=0.7 oeil_doux.py 02 141 -2 2 0.9 6 1.02 && iris_teinte.py 141 0.07 0.6 0.48
                  (les yeux rouges de Haru = alias `harurouge` de cet œil, iris recoloré dans le code : TroupeRoiDemon.ts)
  aiko 142      = 08 ouvert et arrondi, cils, iris agrandi : fillette chaleureuse et déterminée ; iris vert-ambre
                  oeil_doux.py 08 142 38 14 0.45 4 1.3 && iris_teinte.py 142 0.25 0.75 0.8
  tenzo 143     = 25 plissé, sans cils, aile courte : vieil homme souriant ; iris or pâle (gris de l'œil 25 saturé)
                  SANS_CILS=1 AILE=0.6 oeil_doux.py 25 143 -12 2 0.85 -6 0.92 && iris_teinte.py 143 0.11 5 0.92
  moqueur 144   = 04 mi-clos, sans cils, coin relevé : arrogant ; iris bleu glacier
                  SANS_CILS=1 AILE=0.7 oeil_doux.py 04 144 -6 2 0.9 14 0.95 && iris_teinte.py 144 0.58 0.8 1.0
  prof 145      = 21 un peu fermé, sans cils, aile courte : adulte las ; iris brun
                  SANS_CILS=1 AILE=0.5 oeil_doux.py 21 145 -4 4 0.85 -4 0.95 && iris_teinte.py 145 0.08 0.45 0.75
  harurouge 147 = (22/12/2026, retour de Sacha « vraiment rouge, pas une lueur ») copie du 141, iris_teinte.py 147 0.99 2.2 1.05, pupille #2a0306, iris_base #4a0710
  aiko2 146     = (v2, 21/12/2026 : Leah de la vidéo d'origine) 08 grand ouvert et rond, cils, iris agrandi ; iris bleu ciel
                  oeil_doux.py 08 146 62 20 0.42 0 1.42 && iris_teinte.py 146 0.58 1.0 1.0
puis expressions.py 141 142 143 144 145 146 et ce script (imprime visageYeuxY de chaque œil).
Retouche de teinte faite ICI, à l'export (le modèle ne change pas) : le contour du bas de Haru (rouge vif de l'œil 02) ramené à un
brun-mauve sourd, sinon on lui voit du rouge sous les yeux avant la révélation.
"""
import colorsys
import json
from lib import ICI
from expressions import Oeil
from exporter import calque, court

RETOUCHES = {"haru": [(("bas",), 0.03, 0.25)]}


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


PERSOS = {"haru": "141", "aiko": "142", "tenzo": "143", "moqueur": "144", "prof": "145", "aiko2": "146", "harurouge": "147"}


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
    open(f"{ICI}/../../src/t4/yeuxRoiDemon.json", "w").write(s)
    print("yeuxRoiDemon.json", len(s) // 1024, "Ko")


if __name__ == "__main__":
    main()
