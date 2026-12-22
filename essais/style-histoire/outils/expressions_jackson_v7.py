"""ARCHIVE (v1-v7, base Jackson : cas particulier, pas la base). Données des visages (brique J1, style Historically) : base + un jeu de paramètres par expression.

Repère : gabarit 1024 x 1024, centres des yeux en (362, 480) et (662, 480) (comme ref/j1/alignees/).
« g » / « d » = gauche / droite de l'écran. Sourcils : points relatifs au centre de leur œil.

Paramètres d'une expression (tout est facultatif, la base s'applique sinon) :
  tete      : tourne (deg, + = visage tourné vers la droite de l'écran : tête décalée à gauche, plus grande
              une fois les yeux ramenés au gabarit), dy (décalage vertical du centre de la tête),
              ombre_angle (deg, 0 = droite, 90 = bas : côté le plus épais du croissant), ombre_largeur (px)
  oeil_g / oeil_d : forme ('ovale' | 'chevron' | 'blanc' | 'arc'), ech (échelle), incl (deg, + = coin
              côté nez relevé), ferme (0-1 : part de la hauteur coupée par une paupière plate),
              pente_paupiere (deg, + = côté nez plus bas), trait_paupiere (longueur du trait noir de la
              paupière, 0 = aucun), pupille (dx, dy) pour 'blanc', ouverture (deg) pour 'chevron'
  sourcil_g / sourcil_d : int (dx, dy) bout côté nez, ext (dx, dy) bout extérieur, arc (px, + = bombé
              vers le haut), pic (0-1, place du sommet de la voûte, 0,5 = milieu), ep (épaisseur max, px)
  bouche    : forme ('trait' | 'D' | 'O'), c (cx, cy), l (largeur), h (hauteur pour D/O), pente (deg,
              + = bout droit plus bas), arc (px, + = en voûte ⌒, - = sourire), vague (amplitude px),
              ondes (nombre d'ondulations), chute_d (px, le bout droit tombe), ep (épaisseur max du trait), fuseau_k (< 1 : trait plus épais à gauche),
              haut_arc (px, D : creux de la lèvre du haut), dents (bool : intérieur blanc), langue (bool)
"""

# ---- base (Andrew Jackson de face, « Why RISK a DUEL? » 39,5 s, mesuré sur ref/j1/alignees/blase.png) ----
BASE = {
    'tete': {'R': 295, 'cx': 517, 'cy': 423, 'contour': 42, 'decal_tourne': 130},
    'oeil': {'rx': 48, 'ry': 29},
    'sourcil': {'ep': 46, 'contour': 13},
    'bouche': {'ep': 19, 'contour': 10},
}

COULEURS = {
    'peau': '#fcfcfc', 'ombre': '#a59c9e', 'contour': '#100e0e', 'oeil': '#221d1a',
    'sourcil': '#aaa5a4', 'interieur': '#a8706b', 'langue': '#d6a29c', 'dents': '#fcfcfc',
}


def miroir(s):
    """Sourcil de droite symétrique d'un sourcil de gauche."""
    return {**s, 'int': (-s['int'][0], s['int'][1]), 'ext': (-s['ext'][0], s['ext'][1])}


_inq_g = {'int': (102, -81), 'ext': (-142, -48), 'arc': 40, 'pic': 0.66, 'ep': 44}
_inq_d = {'int': (-53, -81), 'ext': (165, -100), 'arc': 32, 'pic': 0.4, 'ep': 44}
_bla_g = {'int': (97, -46), 'ext': (-87, -50), 'arc': 0, 'ep': 46}

EXPRESSIONS = {
    'blase': {
        'ref': '4JTpX2wPYu4 39,5 s (Jackson de face)',
        'tete': {'tourne': 0, 'ombre_angle': 15, 'ombre_largeur': 95},
        'oeil_g': {'ech': 0.97, 'incl': 6, 'ferme': 0.06},
        'oeil_d': {'ech': 0.97, 'incl': 6, 'ferme': 0.06},
        'sourcil_g': _bla_g, 'sourcil_d': miroir(_bla_g),
        'bouche': {'forme': 'trait', 'c': (496, 548), 'l': 150, 'pente': -6, 'arc': 5, 'ep': 18},
    },
    'inquiet': {
        'ref': '4JTpX2wPYu4 26,2 s (Jackson de 3/4)',
        'tete': {'tourne': 28.6, 'dy': -5, 'ombre_angle': 25, 'ombre_largeur': 100},
        'oeil_g': {'incl': 31}, 'oeil_d': {'incl': 33},
        'sourcil_g': _inq_g, 'sourcil_d': _inq_d,
        'bouche': {'forme': 'trait', 'c': (526, 579), 'l': 210, 'vague': 8, 'ondes': 2, 'ep': 19},
    },
    'calme': {
        'ref': '4JTpX2wPYu4 27,2 s (Jackson de 3/4, même dessin que inquiet une seconde plus tard)',
        'tete': {'tourne': 28.6, 'dy': -8, 'ombre_angle': 25, 'ombre_largeur': 100},
        'oeil_g': {'incl': 31}, 'oeil_d': {'incl': 33},
        'sourcil_g': _inq_g, 'sourcil_d': _inq_d,
        'bouche': {'forme': 'trait', 'c': (526, 578), 'l': 211, 'vague': 7, 'ondes': 2, 'ep': 19},
    },
    'colere': {
        'ref': '4JTpX2wPYu4 29,4 s (Jackson de 3/4 vers la gauche)',
        'tete': {'tourne': -26.6, 'dy': 21, 'ombre_angle': 180, 'ombre_largeur': 80},
        'oeil_g': {'ech': 0.95, 'incl': 28}, 'oeil_d': {'ech': 1.0, 'incl': 12},
        'sourcil_g': {'int': (91, -12), 'ext': (-65, -128), 'arc': -8, 'ep': 62},
        'sourcil_d': {'int': (-81, -12), 'ext': (152, -118), 'arc': 10, 'ep': 62},
        'bouche': {'forme': 'trait', 'c': (500, 545), 'l': 172, 'arc': 0, 'chute_d': 48, 'pente': -3, 'ep': 21, 'fuseau_k': 0.6},
    },
    'grand_sourire': {
        'ref': 'd2M7KDDePCM 28,5 s (homme blond, 3/4 léger)',
        'tete': {'tourne': 12, 'ombre_angle': 90, 'ombre_largeur': 110},
        'oeil_g': {'ech': 0.75, 'incl': 20}, 'oeil_d': {'ech': 0.78, 'incl': 7},
        'sourcil_g': {'int': (61, -40), 'ext': (-59, -52), 'arc': 8, 'ep': 24},
        'sourcil_d': {'int': (-55, -55), 'ext': (50, -80), 'arc': 18, 'ep': 22},
        'bouche': {'forme': 'D', 'c': (496, 529), 'l': 246, 'h': 76, 'pente': 4, 'langue': True},
    },
    'sourire_coin': {
        'ref': 'sZYePl9PEGg 45,5 s (faux Dmitri, 3/4)',
        'tete': {'tourne': 15, 'dy': 20, 'ombre_angle': 120, 'ombre_largeur': 90},
        'oeil_g': {'ech': 1.15, 'incl': 15, 'ferme': 0.35, 'pente_paupiere': -8, 'trait_paupiere': 130},
        'oeil_d': {'ech': 0.8, 'incl': 20},
        'sourcil_g': {'int': (80, -72), 'ext': (-95, -82), 'arc': 10, 'ep': 34},
        'sourcil_d': {'int': (-70, -80), 'ext': (90, -92), 'arc': 12, 'ep': 30},
        'bouche': {'forme': 'D', 'c': (535, 495), 'l': 155, 'h': 70, 'pente': -15, 'haut_arc': 10, 'dents': True},
    },
    'surprise_cri': {
        'ref': 'kSHMhrcBgvc 14,5 s (pape, de face)',
        'tete': {'tourne': -5, 'dy': 30, 'ombre_angle': 135, 'ombre_largeur': 90},
        'oeil_g': {'forme': 'blanc', 'incl': 30, 'pupille': (22, 2)},
        'oeil_d': {'forme': 'blanc', 'incl': 30, 'pupille': (-22, 2)},
        'sourcil_g': {'int': (75, -105), 'ext': (-95, -110), 'arc': 25, 'ep': 34},
        'sourcil_d': miroir({'int': (75, -105), 'ext': (-95, -110), 'arc': 25, 'ep': 34}),
        'bouche': {'forme': 'O', 'c': (494, 560), 'l': 120, 'h': 150, 'langue': True},
    },
    'colere_cri': {
        'ref': 'gnhlnzT18s8 24,5 s (Francisco, barbe, de face)',
        'tete': {'tourne': 0, 'dy': 40, 'ombre_angle': 45, 'ombre_largeur': 70},
        'oeil_g': {'forme': 'chevron', 'ouverture': 22},
        'oeil_d': {'forme': 'chevron', 'ouverture': 22},
        'sourcil_g': {'int': (60, -40), 'ext': (-70, -80), 'arc': -4, 'ep': 34},
        'sourcil_d': miroir({'int': (60, -40), 'ext': (-70, -80), 'arc': -4, 'ep': 34}),
        'bouche': {'forme': 'O', 'c': (515, 628), 'l': 210, 'h': 160, 'langue': True},
    },
}
