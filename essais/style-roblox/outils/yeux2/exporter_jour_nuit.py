"""Yeux de « Le jour et la nuit » (v18, ville-absurde, 22/12/2026) dans un fichier À PART : src/t4/yeuxJourNuit.json (comme le Roi Démon).
Yeux dérivés par oeil_doux.py (+ iris_teinte.py), numéros 151-155 réservés à cet épisode (Python : outils/python/.venv-qwen-tts) :
  151 garçon du jour = 14 (œil rond de l'enfant de Lina), calme, sans cils ; iris noisette (v3, 22/12/2026)
      SANS_CILS=1 AILE=0.3 oeil_doux.py 14 151 60 18 0.45 -2 1.4 && iris_teinte.py 151 0.09 4.0 0.8 puis iris_teinte.py 151 0.09 0.5 0.8
  152 Lila = 24 ouvert, cils, coin externe relevé ; iris gris argent clair
      AILE=0.5 oeil_doux.py 24 152 50 16 0.38 6 1.38 && iris_teinte.py 152 0.6 0.08 1.5 puis iris_teinte.py 152 0.6 0.6 0.62
  153 boulanger (et jeune boulanger = même œil) = 08 sans cils, coin externe tombant : regard doux et triste ; iris bleu gris
      SANS_CILS=1 AILE=0.5 oeil_doux.py 08 153 14 6 0.8 -16 1.0 && iris_teinte.py 153 0.58 0.5 0.9
  154 vieille dame = 05 un peu fermé, sans cils ; iris gris bleuté
      SANS_CILS=1 AILE=0.5 oeil_doux.py 05 154 10 8 0.7 -4 1.0 && iris_teinte.py 154 0.4 0.3 1.0 puis iris_teinte.py 154 0.55 1.5 0.85
  155 homme de la nuit = 23 mi-clos, sans cils ; iris brun
      SANS_CILS=1 AILE=0.6 oeil_doux.py 23 155 -6 3 0.85 -2 1.0 && iris_teinte.py 155 0.07 0.5 0.8
Le rouge des ombres / masses / contours du bas est retiré à l'export (`deroug`), les rides des vieux aussi (`SOBRES`).
puis expressions.py 151 … 155 et ce script (imprime visageYeuxY de chaque œil).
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


def deroug(entree):
    """Retire le rouge des calques d'ombre, de masse et de contour du bas (trait rouge sous la paupière) : rouge sombre -> brun encre,
    rouge clair -> ombre de peau."""
    for k in ("ombreHaut", "ombreBas", "bas", "masse", "pli"):
        for c in (entree.get(k) or []):
            f = c.get("f")
            if not (isinstance(f, str) and f.startswith("#") and len(f) == 7):
                continue
            r, g, b = (int(f[i:i + 2], 16) for i in (1, 3, 5))
            if r - g > 30 and r - b > 20:
                lum = (0.3 * r + 0.59 * g + 0.11 * b) / 255
                c["f"] = "#2c1a12" if lum < 0.3 else "#c9a08a"


# peu de traits sur le visage (règle de Sacha) : un seul pli de paupière, aucune ombre de rides au-dessus des yeux
SOBRES = ("jnboulanger", "jnboulangerjeune", "jnmamie", "jnhomme")

def ellipse(cx, cy, rx, ry):
    """Ellipse en 4 cubiques (format M/C/Z des calques)."""
    k = 0.5523
    f = lambda v: f"{v:.1f}"
    return (f"M{f(cx + rx)} {f(cy)}C{f(cx + rx)} {f(cy + ry * k)} {f(cx + rx * k)} {f(cy + ry)} {f(cx)} {f(cy + ry)}"
            f"C{f(cx - rx * k)} {f(cy + ry)} {f(cx - rx)} {f(cy + ry * k)} {f(cx - rx)} {f(cy)}"
            f"C{f(cx - rx)} {f(cy - ry * k)} {f(cx - rx * k)} {f(cy - ry)} {f(cx)} {f(cy - ry)}"
            f"C{f(cx + rx * k)} {f(cy - ry)} {f(cx + rx)} {f(cy - ry * k)} {f(cx + rx)} {f(cy)}Z")


def iris_propre(e):
    """Garçon (23/12/2026) : l'iris en éclats orange déchiquetés (47 facettes) est remplacé par un iris noisette propre : disque brun chaud
    #8a5a2e qui s'éclaircit vers le bas (#b07a40, deux croissants), anneau sombre du disque d'origine autour, pupille ronde nette posée au
    centre VISIBLE de l'iris (celle d'origine était hors de l'iris, donc invisible). Les reflets blancs d'origine restent."""
    cx, cy = 250.0, 224.0
    e["facettes"] = [{"d": ellipse(cx, cy, 152, 112), "f": "#8a5a2e"}, {"d": ellipse(cx, cy + 34, 128, 78), "f": "#9a6a38"},
                     {"d": ellipse(cx, cy + 56, 96, 50), "f": "#b07a40"}]
    e["pupille"] = {"d": ellipse(cx, cy - 4, 58, 64), "f": "#17100b"}
    e["fondIris"] = {"d": ellipse(cx, cy, 152, 112), "f": "#8a5a2e"}


PERSOS = {"jngarcon": "151", "jnlila": "152", "jnboulanger": "153", "jnboulangerjeune": "153", "jnmamie": "154", "jnhomme": "155"}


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
        deroug(out[nom])
        if nom == "jngarcon":
            iris_propre(out[nom])
        if nom in SOBRES:
            out[nom]["pli"] = out[nom]["pli"][:1]; out[nom]["ombreHaut"] = []
        if nom == "jnboulanger":   # 23/12/2026 : ni trait de pli au-dessus des yeux ni ombre brune sous la paupière du bas
            out[nom]["pli"] = []; out[nom]["ombreBas"] = []
        u = sum(O.U) / len(O.U)
        print(f"{nom} (œil {nn}) visageYeuxY = {(186 - u * 900 / 576) / 1800:.4f}")
    s = json.dumps(out, ensure_ascii=False, separators=(",", ":"))
    open(f"{ICI}/../../src/t4/yeuxJourNuit.json", "w").write(s)
    print("yeuxJourNuit.json", len(s) // 1024, "Ko")


if __name__ == "__main__":
    main()
