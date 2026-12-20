"""Yeux du duo Kenzo et Ambre (nouvelle chaîne, 20/12/2026) dans un fichier À PART : src/t4/yeuxDuo.json.

Même format que les entrées de yeux5.json (exporter.py), sans toucher au fichier partagé : `TroupeDuo.ts` les ajoute à `YEUX5`
à l'import et déclare les têtes `tete-<nom>-1` (copies de tete-fig1-2). Yeux dérivés par oeil_doux.py (+ iris_teinte.py), jamais
redessinés (Python : outils/python/.venv-qwen-tts, lancé depuis outils/yeux2) :
  kenzo 131 = 01 mi-clos, sans cils, aile courte : blasé, sûr de lui ; iris gris très foncé
              SANS_CILS=1 AILE=0.6 oeil_doux.py 01 131 -12 2 0.9 0 0.95 && iris_teinte.py 131 0.6 0.1 0.55
  ambre 132 = 09 très grand, presque rond, très ouvert, masse des cils épaisse : iris brun-noir (v2 du 20/12, retour du coordinateur :
              la v1 « 46 14 0.4 12 1.4 » était en amande, étroite et orange)
              oeil_doux.py 09 132 118 32 0.85 4 1.5 && iris_teinte.py 132 0.06 0.6 0.25
  puis expressions.py 131 132 && exporter_duo.py
Ajouts faits ICI, à l'export (les modèles ne changent pas) :
  - Ambre : un grand REFLET EN CŒUR blanc (≈ 40 % du diamètre de l'iris) et un petit reflet rond (calques ajoutés à `reflets`, ils
    suivent l'iris dans toutes les expressions) ; les reflets bleu-cyan hérités de l'œil 09 ramenés au blanc ; tout l'œil agrandi
    (× ECHELLE autour du coin interne : il n'existe pas de réglage de taille d'œil par personnage dans VisageAnime).
  - Kenzo : rien (iris recoloré par iris_teinte.py).
Aucun autre personnage ne change : l'option n'existe que dans ce fichier.
Usage : exporter_duo.py   (imprime visageYeuxY de chaque œil)
"""
import colorsys
import json
import re
from lib import ICI
from expressions import Oeil
from exporter import calque, court

PERSOS = {"kenzo": "131", "ambre": "132"}
# nom → [(calques, teinte 0…1 ou None = garder, facteur de saturation)]
RETOUCHES = {
    "ambre": [(("reflets",), None, 0.0)],
}
# nom → (taille du cœur × rayon de l'iris, décalage x, y × rayon, couleur)
COEUR = {"ambre": (0.66, -0.04, 0.02, "#ffffff")}
# nom → agrandissement de tout l'œil autour de son coin interne (x = xs[0], y = milieu des paupières à ce coin)
ECHELLE = {"ambre": 1.12}
# nom → éclaircissement des ombres du blanc (0…1) et blanc pur
BLANC = {"ambre": 0.6}
NUM = re.compile(r"-?\d+(?:\.\d+)?")


def agrandir(e, k):
    """Agrandit tous les tracés (commandes absolues M L C Q Z : nombres par paires x y) et les repères de l'œil autour du coin interne."""
    x0 = e["xs"][0]; y0 = (e["U"][0] + e["L"][0]) / 2
    def d(chemin):
        res = []
        for t in re.split(r"([MLCQZ])", chemin):
            if t in ("M", "L", "C", "Q", "Z") or not t.strip():
                res.append(t); continue
            nums = NUM.findall(t); o = []
            for i, n in enumerate(nums):
                f = float(n); o.append(f"{(x0 + (f - x0) * k) if i % 2 == 0 else (y0 + (f - y0) * k):.2f}")
            res.append(" ".join(o))
        return "".join(res)
    for cle, v in list(e.items()):
        if isinstance(v, dict) and "d" in v: v["d"] = d(v["d"])
        elif isinstance(v, list) and v and isinstance(v[0], dict): [c.__setitem__("d", d(c["d"])) for c in v]
    e["ouverture"] = d(e["ouverture"])
    e["xs"] = [round(x0 + (x - x0) * k, 2) for x in e["xs"]]
    e["U"] = [round(y0 + (y - y0) * k, 2) for y in e["U"]]; e["L"] = [round(y0 + (y - y0) * k, 2) for y in e["L"]]
    e["TH"] = [round(t * k, 2) for t in e["TH"]]
    for c in ("iris", "coupe"):
        a = e[c]; e[c] = [round(x0 + (a[0] - x0) * k, 2), round(y0 + (a[1] - y0) * k, 2), round(a[2] * k, 2), round(a[3] * k, 2)]


def teinte(hexa, h, sat):
    r, g, b = (int(hexa[i:i + 2], 16) / 255 for i in (1, 3, 5))
    h0, l, s = colorsys.rgb_to_hls(r, g, b)
    if s < 0.15 or l < 0.06 or l > 0.97:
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


def coeur(cx, cy, r, k, ox, oy):
    """Petit cœur (deux lobes et une pointe) centré sur la pupille, dans le repère 576 × 384 de l'œil."""
    s = r * k
    x0, y0 = cx + ox * r, cy + oy * r
    P = lambda u, v: f"{x0 + u * s:.2f} {y0 + v * s:.2f}"
    return (f"M{P(0, -0.22)}C{P(0.12, -0.62)} {P(0.62, -0.62)} {P(0.62, -0.18)}"
            f"C{P(0.62, 0.16)} {P(0.24, 0.4)} {P(0, 0.68)}"
            f"C{P(-0.24, 0.4)} {P(-0.62, 0.16)} {P(-0.62, -0.18)}"
            f"C{P(-0.62, -0.62)} {P(-0.12, -0.62)} {P(0, -0.22)}Z")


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
        if nom in BLANC:
            # blanc de l'œil pur, ombres du blanc éclaircies (sinon un cerne gris, violacé en « surpris »)
            out[nom]["fond"]["f"] = "#ffffff"
            for k in ("ombreHaut", "ombreBas"):
                for c in out[nom][k]:
                    r, g, b = (int(c["f"][i:i + 2], 16) for i in (1, 3, 5))
                    c["f"] = "#%02x%02x%02x" % tuple(round(v + (255 - v) * BLANC[nom]) for v in (r, g, b))
        if nom in COEUR:
            k, ox, oy, f = COEUR[nom]
            cx, cy, r = (float(v) for v in O.iris[:3])
            out[nom]["reflets"].append({"d": coeur(cx, cy, r, k, ox, oy), "f": f})
            # petit reflet rond en haut à gauche du cœur
            rx, ry, rr = cx - 0.5 * r, cy - 0.42 * r, 0.12 * r
            out[nom]["reflets"].append({"d": f"M{rx - rr:.2f} {ry:.2f}C{rx - rr:.2f} {ry - rr * 1.1:.2f} {rx + rr:.2f} {ry - rr * 1.1:.2f} {rx + rr:.2f} {ry:.2f}"
                                             f"C{rx + rr:.2f} {ry + rr * 1.1:.2f} {rx - rr:.2f} {ry + rr * 1.1:.2f} {rx - rr:.2f} {ry:.2f}Z", "f": "#ffffff"})
        if nom in ECHELLE:
            agrandir(out[nom], ECHELLE[nom])
        u = sum(out[nom]["U"]) / len(out[nom]["U"])
        print(f"{nom} (œil {nn}) visageYeuxY = {(186 - u * 900 / 576) / 1800:.4f}")
    s = json.dumps(out, ensure_ascii=False, separators=(",", ":"))
    open(f"{ICI}/../../src/t4/yeuxDuo.json", "w").write(s)
    print("yeuxDuo.json", len(s) // 1024, "Ko")


if __name__ == "__main__":
    main()
