"""Yeux de « La lame rouge » (Anime Cube, 20/12/2026) dans un fichier À PART : src/t4/yeuxLameRouge.json.

Même format que les entrées de yeux5.json (exporter.py), sans toucher au fichier partagé : `TroupeLameRouge.ts` les ajoute à
`YEUX5` à l'import et déclare les têtes `tete-<nom>-1` (copies de tete-fig1-2). Yeux dérivés par oeil_doux.py (+ iris_teinte.py),
jamais redessinés :
  yuna 101       = 24 un peu plus ouvert, coin externe relevé (cils) : déterminé, colère froide ; iris gris acier
                   oeil_doux.py 24 101 4 4 0.6 14 1.06 && iris_teinte.py 101 0.6 0.25 1.0
  yunaenfant 102 = 24 en œil d'enfant rond (comme Lina 27 dérivé de 14) ; iris gris acier
                   oeil_doux.py 24 102 72 22 0.26 -8 1.62 && iris_teinte.py 102 0.6 0.22 1.05
  darius 103     = 05 mi-clos, sans cils : hautain ; iris ambre-or
                   SANS_CILS=1 oeil_doux.py 05 103 -10 0 0.9 6 0.95 && iris_teinte.py 103 0.11 1.2 1.0
  directeur 104  = 11 paupière basse, aile raccourcie, sans cils ; iris gris très pâle
                   SANS_CILS=1 AILE=0.5 oeil_doux.py 11 104 -8 2 0.85 -6 0.9 && iris_teinte.py 104 0.6 0.08 1.25
puis expressions.py 101 102 103 104 et ce script. Le forgeron n'a pas d'œil à lui (bandeau) : alias de `darius` dans le code,
jamais visible.
Retouches de teinte faites ICI, à l'export (les modèles ne changent pas) : contour du bas de Yuna (rose de l'œil 24) ramené à un
mauve-gris froid ; tous les calques colorés de l'iris du directeur désaturés (l'œil 11 garde sinon un reflet lilas).
Usage : exporter_lame_rouge.py   (imprime visageYeuxY de chaque œil)
"""
import colorsys
import json
from lib import ICI
from expressions import Oeil
from exporter import calque, court

PERSOS = {"yuna": "101", "yunaenfant": "102", "darius": "103", "directeur": "104"}
# nom → [(calques, teinte 0…1 ou None = garder, facteur de saturation)]
RETOUCHES = {
    "yuna": [(("bas",), 0.95, 0.35)],
    "yunaenfant": [(("bas",), 0.95, 0.35)],
    "directeur": [(("disque", "fondIris", "facettes", "bordIris", "reflets", "pupille"), None, 0.12)],
}


def teinte(hexa, h, sat):
    r, g, b = (int(hexa[i:i + 2], 16) / 255 for i in (1, 3, 5))
    h0, l, s = colorsys.rgb_to_hls(r, g, b)
    if s < 0.15 or l < 0.06 or l > 0.92:
        return hexa
    r, g, b = colorsys.hls_to_rgb(h0 if h is None else h, l, min(1, s * sat))
    return "#%02x%02x%02x" % (round(r * 255), round(g * 255), round(b * 255))


def retoucher(entree, regles):
    for calques, h, sat in regles:
        for k in calques:
            v = entree.get(k)
            if not v:
                continue
            for c in (v if isinstance(v, list) else [v]):
                if isinstance(c.get("f"), str) and c["f"].startswith("#") and len(c["f"]) == 7:
                    c["f"] = teinte(c["f"], h, sat)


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
    open(f"{ICI}/../../src/t4/yeuxLameRouge.json", "w").write(s)
    print("yeuxLameRouge.json", len(s) // 1024, "Ko")


if __name__ == "__main__":
    main()
