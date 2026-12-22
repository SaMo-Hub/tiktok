"""Données des visages (brique J1, style Historically) : visage type de la chaîne (relevé de 58 visages, 22 vidéos).

Repère : gabarit 1024 x 1024, centres des yeux en (362, 480) et (662, 480) (ref/j1/alignees-chaine/).
« g » / « d » = gauche / droite de l'écran. Sourcils : points relatifs au centre de leur œil. Les anciennes
données (base Jackson, v1-v7) sont dans expressions_jackson_v7.py.

Paramètres d'une expression (tout est facultatif, la base s'applique sinon) :
  tete      : D (diamètre intérieur, sans le contour), cx, cy, ombre_angle (deg, 0 = droite, 90 = bas : côté le
              plus épais du croissant), ombre_pct (épaisseur max du croissant, part de D). Une seule forme : disque.
  oeil / oeil_g / oeil_d : forme ('ovale' | 'blanc' | 'arc' | 'trait' | 'chevron'), ech, larg, haut (échelles de
              l'ovale de base), incl (deg, + = coin côté nez relevé), d (dx vers le nez, dy vers le bas),
              ovale mi-clos : ferme (0-1, part de la hauteur coupée par la paupière plate), pente_paupiere (deg,
              + = côté nez plus bas), paupiere (bool), ep_paupiere, deborde (px au-delà de l'œil côté extérieur),
              cil (px, petit cil relevé au bout ; 0 = aucun) ; blanc : ep_anneau, pupille (dx, dy, r) ;
              arc : creux, cil (hauteur du bout extérieur relevé), remonte, ep ; trait : ep, creux, gras_nez,
              sous (dx vers le nez, dy, longueur : petite paupière basse), ep_sous ;
              chevron : ouverture (deg)
  sourcil_g / sourcil_d : None (absents, par défaut) ou int (dx, dy) bout côté nez, ext (dx, dy), arc (px,
              + = bombé vers le haut), pic (0-1), ep, gros ('int' | 'ext' | 'milieu')
  bouche    : forme ('trait' | 'D' | 'O'), c (cx, cy), l, h, pente (deg, + = bout droit plus bas), arc (+ = ⌒),
              vague, ondes, chute_d / chute_g (px, le bout tombe), crochet_d / crochet_g (px, petit trait
              vertical au bout, + = vers le bas), ep, bout ; D/O : haut_arc, rond, langue (bool), langue_dx,
              contour, coin_g (px, coin gauche relevé en crochet)
  marques   : liste de {type: 'larme' | 'sueur' | 'veine', c: (x, y), h, angle} ; veine en coins : pieces =
              [(bout, sommet, bout), …], ep ; 'trait' (pli, ride) : pts, ep
  bouche 'poly' : pts (contour fermé lissé), interieur, langue (x, y, rx, ry), langue_couleur, contour
  oeil 'blanc' : arcs [(angle0, angle1, écart)] (larmes « (( », 0° = vers le nez), ondule (x0, x1, dy, amp, ondes)
"""

# ---- base : visage type mesuré sur les références alignées (voir briques/visage/NOTES.md) ----
BASE = {
    'tete': {'D': 590, 'cx': 512, 'cy': 470, 'contour_pct': 0.04, 'ombre_angle': 110, 'ombre_pct': 0.16},
    'oeil': {'rx': 40, 'ry': 31, 'ep_paupiere': 13, 'deborde': 24, 'cil': 20, 'ep_anneau': 12},
    'sourcil': {'ep': 14},
    'bouche': {'ep': 12, 'contour': 11},
}

COULEURS = {
    'peau': '#fcfcfc', 'ombre': '#b4a8ab', 'contour': '#1d1311', 'oeil': '#231b19', 'blanc_oeil': '#fcfcfc',
    'interieur': '#8a4a47', 'langue': '#e0a2a0', 'larme': '#2c5d8f', 'larme_bord': '#173a5e',
    'sueur': '#a9d8f2', 'veine': '#d8261b', 'veine_bord': '#a81c12',
}

# visage de base (fiche J1-base) : tête, œil et bouche de la base, sans réglage propre à une référence
BASE_NEUTRE = {'ref': 'base (moyenne mesurée)', 'oeil': {'incl': 10}, 'bouche': {'forme': 'trait', 'c': (512, 503), 'l': 148, 'arc': 6, 'pente': -3, 'crochet_d': 12, 'ep': 12}}

EXPRESSIONS = {
    'neutre': {
        'ref': '2IoM5KZNTvQ 56 s (n° 6, bonnet violet, face)',
        'tete': {'D': 503, 'cx': 517, 'cy': 439, 'ombre_angle': 95, 'ombre_pct': 0.18},
        'oeil': {'larg': 0.95, 'haut': 1.1, 'incl': 20},
        'bouche': {'forme': 'trait', 'c': (503, 498), 'l': 172, 'pente': -5, 'crochet_d': 18, 'ep': 11},
    },
    'neutre_b': {
        'ref': 'uuXVRRPaGfc 5 s (n° 57, homme rond, face)',
        'tete': {'D': 688, 'cx': 591, 'cy': 522, 'ombre_angle': 130, 'ombre_pct': 0.158},
        'oeil': {'larg': 1.1, 'haut': 1.05, 'incl': 10},
        'bouche': {'forme': 'trait', 'c': (507, 505), 'l': 122, 'arc': 8, 'ep': 13},
    },
    'blase': {
        'ref': 'IQSpWEA1BL4 69,5 s (n° 14, princesse, face)',
        'tete': {'D': 528, 'cx': 465, 'cy': 456, 'ombre_angle': 90, 'ombre_pct': 0.2},
        'oeil': {'larg': 1.05, 'haut': 1.1, 'ferme': 0.5, 'd': (0, -14)},
        'bouche': {'forme': 'trait', 'c': (470, 500), 'l': 180, 'ep': 10},
    },
    'blase_b': {
        'ref': 'fXuWQg7uJKg 763,5 s (n° 55, chapeau noir, face)',
        'tete': {'D': 592, 'cx': 538, 'cy': 508, 'ombre_angle': 118, 'ombre_pct': 0.144},
        'oeil': {'larg': 1.8, 'haut': 1.0, 'ferme': 0.45, 'paupiere': False, 'd': (0, -11)},
        'sourcil_g': {'ext': (-62, -92), 'int': (78, -58), 'arc': 2, 'ep': 18, 'gros': 'milieu'},
        'sourcil_d': {'int': (-77, -82), 'ext': (73, -92), 'arc': 2, 'ep': 18, 'gros': 'milieu'},
        'bouche': {'forme': 'trait', 'c': (505, 524), 'l': 140, 'arc': 10, 'pente': -6, 'crochet_d': 30, 'ep': 17},
    },
    'heureux': {
        'ref': 'vEt2gMQmBJo 29,5 s (n° 39, chevalier, yeux fermés)',
        'tete': {'D': 411, 'cx': 512, 'cy': 490, 'ombre_angle': 86, 'ombre_pct': 0.2},
        'oeil': {'forme': 'arc', 'larg': 1.25, 'creux': 6, 'cil': 30, 'remonte': 12, 'ep': 12},
        'bouche': {'forme': 'trait', 'c': (540, 507), 'l': 112, 'arc': 12, 'pente': -12, 'crochet_d': 35, 'ep': 10},
    },
    'joie': {
        'ref': 'd2M7KDDePCM 28 s (n° 24, blond, 3/4)',
        'tete': {'D': 519, 'cx': 478, 'cy': 478, 'ombre_angle': 69, 'ombre_pct': 0.31},
        'oeil': {'larg': 0.85, 'haut': 0.65, 'incl': 5, 'd': (0, 18)},
        'sourcil_g': {'ext': (-57, -25), 'int': (58, -35), 'arc': 4, 'ep': 15, 'gros': 'milieu'},
        'sourcil_d': {'int': (-62, -35), 'ext': (43, -50), 'arc': 12, 'ep': 15, 'gros': 'milieu'},
        'bouche': {'forme': 'D', 'c': (510, 548), 'l': 275, 'h': 74, 'pente': 1, 'haut_arc': -3, 'contour': 13, 'langue_dx': -0.12, 'coin_g': 22},
    },
    'inquiet': {
        'ref': 'fXuWQg7uJKg 134 s (n° 54, villageois, face)',
        'tete': {'D': 564, 'cx': 546, 'cy': 445, 'ombre_angle': 20, 'ombre_pct': 0.35},
        'oeil': {'larg': 1.35, 'haut': 0.85, 'ferme': 0.3, 'paupiere': False, 'd': (0, -6)},
        'bouche': {'forme': 'trait', 'c': (519, 510), 'l': 154, 'arc': 20, 'ep': 16},
        'marques': [{'type': 'sueur', 'c': (758, 408), 'h': 58, 'angle': 0}],
    },
    'triste': {
        'ref': 'mNUK-eiBXiU 36 s (n° 27, homme en larmes, face)',
        'tete': {'D': 628, 'cx': 438, 'cy': 568, 'ombre_angle': 168, 'ombre_pct': 0.2},
        'oeil': {'forme': 'blanc', 'larg': 1.05, 'haut': 1.8, 'ep_anneau': 12, 'd': (0, -12)},
        'sourcil_g': {'ext': (-47, -110), 'int': (15, -132), 'arc': 5, 'ep': 10, 'gros': 'milieu'},
        'sourcil_d': {'int': (-60, -125), 'ext': (10, -115), 'arc': 5, 'ep': 10, 'gros': 'milieu'},
        'bouche': {'forme': 'trait', 'c': (515, 552), 'l': 262, 'vague': 6, 'ondes': 3, 'pente': -6, 'crochet_g': 25, 'ep': 12},
        'marques': [{'type': 'larme', 'c': (722, 580), 'h': 150}],
    },
    'peur': {
        'ref': 'rLt4FaJOmqA 7 s (n° 33, homme à capuche, cri)',
        'tete': {'D': 456, 'cx': 530, 'cy': 420, 'ombre_angle': 90, 'ombre_pct': 0.2},
        'oeil': {'forme': 'blanc', 'larg': 0.82, 'haut': 0.85, 'ep_anneau': 11},
        'sourcil_g': {'ext': (86, -22), 'int': (100, -102), 'arc': -8, 'ep': 13, 'gros': 'milieu'},
        'sourcil_d': {'ext': (-153, -22), 'int': (-162, -104), 'arc': -8, 'ep': 13, 'gros': 'milieu'},
        'bouche': {'forme': 'poly', 'pts': [(430, 527), (468, 508), (540, 500), (588, 512), (594, 535), (565, 560),
                                            (505, 572), (450, 566), (432, 548)],
                   'interieur': '#b07c86', 'langue': (512, 562, 55, 12), 'contour': 11},
        'marques': [{'type': 'trait', 'pts': [(424, 532), (413, 556), (407, 580)]},
                    {'type': 'trait', 'pts': [(603, 530), (612, 553), (617, 576)]},
                    {'type': 'trait', 'pts': [(478, 604), (530, 589), (585, 597)], 'ep': 10},
                    {'type': 'trait', 'pts': [(503, 438), (520, 452), (563, 456)], 'ep': 10}],
    },
    'pleurs': {
        'ref': '0YzfXACnnuc 437,5 s (n° 48, brune, cri en pleurs)',
        'tete': {'D': 510, 'cx': 522, 'cy': 464, 'ombre_angle': 90, 'ombre_pct': 0.18},
        'oeil_g': {'forme': 'blanc', 'larg': 1.3, 'haut': 1.35, 'ep_anneau': 12, 'd': (3, 0),
                   'arcs': [(15, 100, 14), (40, 95, 30)], 'ondule': (-62, 8, -10, 5, 2.5)},
        'oeil_d': {'forme': 'blanc', 'larg': 1.26, 'haut': 1.4, 'ep_anneau': 12, 'd': (-19, -2),
                   'arcs': [(15, 100, 14), (40, 95, 30)], 'ondule': (-62, 8, -12, 5, 2.5)},
        'sourcil_g': {'ext': (38, -74), 'int': (94, -99), 'arc': 4, 'ep': 12, 'gros': 'milieu'},
        'sourcil_d': {'int': (-110, -99), 'ext': (-50, -80), 'arc': 4, 'ep': 12, 'gros': 'milieu'},
        'bouche': {'forme': 'poly', 'pts': [(418, 548), (458, 520), (505, 506), (552, 520), (592, 548), (600, 600),
                                            (596, 644), (552, 658), (505, 662), (458, 658), (414, 644), (410, 600)],
                   'interieur': '#a3838a', 'langue': (505, 640, 62, 30), 'langue_couleur': '#de8c78', 'contour': 13},
        'marques': [{'type': 'trait', 'pts': [(398, 590), (389, 614), (396, 638)]},
                    {'type': 'trait', 'pts': [(612, 590), (621, 614), (614, 638)]}],
    },
    'colere': {
        'ref': 'IRCDYQvxs_g 9 s (n° 17, soldat casquette, cri)',
        'tete': {'D': 619, 'cx': 501, 'cy': 462, 'ombre_angle': 78, 'ombre_pct': 0.3},
        'oeil': {'larg': 1.45, 'haut': 1.25, 'ferme': 0.35, 'pente_paupiere': 20, 'paupiere': False, 'd': (0, -2)},
        'sourcil_g': {'ext': (-72, -36), 'int': (84, 2), 'arc': 0, 'ep': 26, 'gros': 'int'},
        'sourcil_d': {'int': (-60, -22), 'ext': (85, -72), 'arc': 0, 'ep': 26, 'gros': 'int'},
        'bouche': {'forme': 'O', 'c': (536, 602), 'l': 125, 'h': 150, 'contour': 17},
    },
    'agace': {
        'ref': '2-x3eXRnxZw 71 s (n° 2, brun, moustache)',
        'tete': {'D': 603, 'cx': 511, 'cy': 378, 'ombre_angle': 86, 'ombre_pct': 0.14},
        'oeil': {'forme': 'trait', 'larg': 2.1, 'incl': -18.5, 'ep': 17, 'gras_nez': 0.7, 'd': (-7, -17), 'sous': (-10, 33, 75)},
        'bouche': {'forme': 'trait', 'c': (528, 545), 'l': 120, 'arc': 14, 'ep': 15},
        'marques': [{'type': 'veine', 'ep': 22, 'pieces': [((318, 296), (379, 319), (408, 262)), ((304, 362), (364, 346), (383, 412)),
                                                         ((450, 323), (400, 333), (427, 402))]}],
    },
}
