"""Export des yeux reconstruits pour le code (16/12/2026) → src/t4/yeux5.json.

Par personnage : lignes de paupière U et L, épaisseur de la masse des cils (TH), disque de l'iris, calques fixes (fond,
iris, facettes, reflets, pupilles) et calques de paupière (masse, pli, ombres, contour du bas) en chemins SVG (repère
576 × 384 d'une variante « Yeux vectoriels »). Le code (src/t4/Yeux5.ts) déforme les calques de paupière avec la même
fonction que expressions.py, d'après src/t4/yeux5-etats.json.
Usage : exporter.py (tous les personnages de PERSOS)
"""
import json, re
from lib import ICI
from expressions import Oeil

# personnage (nom de la tête tete-<nom>-N) → œil de Sacha (variante « Yeux vectoriels »)
PERSOS = {"milo": "06", "come": "19", "naia": "03", "bastien": "23", "zephine": "04", "elio": "09", "mere": "21",
          "directrice": "16", "garde1": "01", "garde2": "05", "fig1": "02", "fig2": "24", "fig3": "07", "fig4": "08",
          "fig5": "11", "fig6": "17", "fig7": "25",
          # « Le mur d’eau » (v01, 16/12/2026) : Nina = œil 26 (version douce de l’œil 20, oeil_doux.py) ; 12, 13 et 18 ne passent pas reconstruire.py ; le maire et le gardien prennent
          # des yeux d’une autre série (directrice 16, garde 01), absents de cet épisode
          "leo": "15", "nina": "26", "nina20": "20", "papi": "14", "merenina": "10", "maire": "16", "gardien": "01",
          # « La deuxième vie » (Anime Cube, 17/12/2026) : yeux pas encore vus sur ce compte ; Lina = œil 27 (14 en œil d’enfant),
          # la boulangère = œil 28 (10 adouci), tous deux dérivés par oeil_doux.py
          "kael": "14", "lina": "27", "aurel": "20", "varen": "15", "cristal": "10", "boulangere": "28",
          # « Les lutins » (v03, ville-absurde, 17/12/2026) : mamie = œil 28 (doux, cils), maman de Léo = 21, le boulanger = 07
          "mamie": "28", "mamanleo": "21", "boulanger": "07",
          # « Le cadeau vide » (Anime Cube, 18/12/2026) : yeux dérivés par oeil_doux.py (Sam 29 = 07 rond sans cils, Pia 30 = 05 adouci,
          # Gaspard 31 = 03 mi-clos sans cils, mère de Sam 32 = 25 fatigué, Anselme vieux 33 = 01 tombant sans cils)
          "sam": "29", "pia": "30", "gaspard": "31", "meresam": "32", "anselme": "33",
          # « La boule à neige » v3 (ville-absurde, 18/12/2026) : la petite fille = œil 34 (09 en œil d’enfant rond, cils),
          # le Père Noël = œil 35 (03 bleu doux, coin externe tombant, sans cils), dérivés par oeil_doux.py ; remplacé le 19/12/2026
          # (retour de Sacha : paupières lourdes, air endormi) par l'œil 36 = 03 ouvert et rond, sans cils
          # (`SANS_CILS=1 oeil_doux.py 03 36 60 16 0.32 -2 1.4`)
          "fille": "34", "perenoel": "36",
          # « La minute grise » (v07, ville-absurde, 19/12/2026) : Lune = œil 37 (11 lavande argent en œil de fillette curieuse,
          # cils, aile courte ; `AILE=0.5 oeil_doux.py 11 37 58 16 0.34 4 1.42`)
          "lune": "37",
          # « La corde de lettres » (v09, ville-absurde, 19/12/2026) : Céleste = œil 40 (04 ouvert, rond et joyeux, cils, aile courte,
          # iris violet recoloré en bleu ciel ; `AILE=0.5 oeil_doux.py 04 40 58 18 0.34 2 1.46 && iris_teinte.py 40 0.56`)
          "celeste": "40",
          # figurants de « La corde de lettres » : yeux des 7 figurants (02, 24, 07, 08, 11, 17, 25) aux iris naturels (iris_figurants_corde.sh)
          "corde1": "61", "corde2": "62", "corde3": "63", "corde4": "64", "corde5": "65", "corde6": "66", "corde7": "67"}
NUM = re.compile(r"-?\d+\.\d+")


def court(d):
    def f(m):
        v = f"{float(m.group()):.1f}"
        return v[:-2] if v.endswith(".0") else v
    return NUM.sub(f, d)


def calque(c):
    return {"d": court(c["d"]), "f": c["fill"]}


def main():
    out = {"version": 1, "repere": [576, 384], "yeux": {}}
    for nom, nn in PERSOS.items():
        try:
            O = Oeil(nn)
        except FileNotFoundError:
            print("manque", nom, nn); continue
        C = O.C
        L = lambda k: [calque(c) for c in (C[k] if isinstance(C[k], list) else [C[k]])]
        out["yeux"][nom] = {
            "oeil": nn, "xs": [round(float(x), 2) for x in O.xs], "U": [round(float(v), 2) for v in O.U], "L": [round(float(v), 2) for v in O.L],
            "TH": [round(float(v), 2) for v in O.TH], "iris": [round(float(v), 2) for v in O.iris], "coupe": [round(float(v), 2) for v in O.coupe],
            "ouverture": court(C["ouverture"]["d"]),
            "fond": calque(C["fond"]), "disque": calque(C["iris_base"]), "fondIris": calque(C["iris_fond"]) if "iris_fond" in C else None,
            "facettes": L("facettes"), "reflets": L("reflets"), "pupille": calque(C["pupille"]),
            "masse": L("masse"), "pli": L("pli"), "ombreHaut": L("ombre_haut"), "ombreBas": L("ombre_bas"), "bas": L("bas"), "bordIris": L("bord_iris"),
        }
    s = json.dumps(out, ensure_ascii=False, separators=(",", ":"))
    open(f"{ICI}/../../src/t4/yeux5.json", "w").write(s)
    print("yeux5.json", len(s) // 1024, "Ko,", len(out["yeux"]), "personnages")


if __name__ == "__main__":
    main()
