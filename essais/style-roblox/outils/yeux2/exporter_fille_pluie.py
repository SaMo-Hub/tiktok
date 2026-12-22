"""Yeux de « La fille qui arrête la pluie » (v16, ville-absurde, 22/12/2026) dans un fichier À PART : src/t4/yeuxFillePluie.json.
Yeux dérivés par oeil_doux.py (+ iris_teinte.py), numéros 181-184 réservés à cet épisode (Python : outils/python/.venv-qwen-tts) :
  181 Malo = 09 presque pas rouvert, sans cils, coin externe tombant : calme, paupière lourde ; iris gris-bleu sombre
      SANS_CILS=1 AILE=0.6 oeil_doux.py 09 181 2 4 0.7 -4 1.05 && iris_teinte.py 181 0.6 0.35 0.72
  185 Sora (22/12, remplace 182 jugé sévère) : SANS_CILS=1 AILE=0.15 oeil_doux.py 21 185 56 16 0.3 0 1.3 (rond, sans pointe) ; ancien 182 = 21 grand ouvert, cils, coin externe relevé : doux et grand ; iris miel
      AILE=0.5 oeil_doux.py 21 182 40 14 0.42 8 1.36 && iris_teinte.py 182 0.085 0.9 0.95
  183 Nao = 04 grand ouvert et rond, sans cils (enfant) ; iris miel (même famille que Sora)
      SANS_CILS=1 AILE=0.5 oeil_doux.py 04 183 50 14 0.45 2 1.32 && iris_teinte.py 183 0.085 0.8 0.9
  184 mamie = 25 un peu fermé, sans cils, coin tombant (douce) ; iris gris bleuté
      SANS_CILS=1 AILE=0.5 oeil_doux.py 25 184 14 8 0.7 -6 1.0 && iris_teinte.py 184 0.58 0.4 0.95
puis expressions.py 181 182 183 184 et ce script (imprime visageYeuxY de chaque œil).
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


PERSOS = {"fpmalo": "181", "fpsora": "185", "fpnao": "183", "fpmamie": "184"}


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
    open(f"{ICI}/../../src/t4/yeuxFillePluie.json", "w").write(s)
    print("yeuxFillePluie.json", len(s) // 1024, "Ko")


if __name__ == "__main__":
    main()
