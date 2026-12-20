"""Version chaîne (publiable) des visages : copie des données de l'étude (persos.py, jamais modifié),
avec la « signature » propre à chaque personnage. Le style reste celui de l'étude (mêmes formes d'œil,
même masse de cils, mêmes bouches) ; seules changent des couleurs, des reflets et des marques posées sur les
calques de base, donc toutes les expressions suivent automatiquement.

  Toro : iris gris-bleu foncé + reflet blanc ; sourcil droit de l'écran (sourcil_d) fendu par une entaille en biais
         au tiers extérieur (calque entaille_sourcil, masque du sourcil).
  Mia  : reflet en étoile à 4 branches (calque reflet_etoile) + petit reflet rond ; iris vert émeraude sombre au bas
         plus clair ; grain de beauté sous l'œil gauche de l'écran (calque grain_beaute).
  Jade : iris ambre, anneaux discrets.
Corrections : œil fermé de Toro en fuseau sans crochets (effile), fente du clin d'œil de Mia sans tache blanche.
"""
import copy
import persos as E

PERSOS = copy.deepcopy(E.PERSOS)
NOIR = E.NOIR

# ---------------------------------------------------------------- Toro
T = PERSOS['toro']
T['oeil']['iris_calques'][0]['c'] = '#34465a'
T['oeil']['pupille'][0]['c'] = '#1f2a38'
T['oeil']['ligne_cils'] = (411, 432)   # ligne médiane de la masse de cils : centre, bouts (pour l'effilage)
T['sourcil']['entaille'] = {
    'cote': 'd',
    # entaille nette en biais, au tiers extérieur (dessinée côté gauche, posée sur le sourcil droit par miroir)
    'd': 'M 261 192 L 270 192 L 290 250 L 281 250 Z',
}
clin = T['expressions']['clin']
clin['oeil_d'] = {'ferme': 1.0, 'courbe': -88, 'sans_pli': True, 'pente': -6, 'haut_echy': 0.95,
                  'effile': 0.95, 'dy': 30}

# ---------------------------------------------------------------- Mia
M = PERSOS['mia']
oe = M['oeil']
oe['iris_calques'][0]['c'] = '#0a2a20'        # vert émeraude sombre
oe['iris_calques'][1]['c'] = '#2c7a5a'        # dégradé clair du bas, gardé, en émeraude
oe['pupille'][0]['c'] = '#06170f'


def etoile4(x, y, rx, ry):
    """Étoile à 4 branches aux flancs creusés (même encombrement que le cœur)."""
    kx, ky = rx * 0.2, ry * 0.2
    return (f'M {x} {y - ry} C {x + kx * 0.3} {y - ky} {x + kx} {y - ky * 0.3} {x + rx} {y} '
            f'C {x + kx} {y + ky * 0.3} {x + kx * 0.3} {y + ky} {x} {y + ry} '
            f'C {x - kx * 0.3} {y + ky} {x - kx} {y + ky * 0.3} {x - rx} {y} '
            f'C {x - kx} {y - ky * 0.3} {x - kx * 0.3} {y - ky} {x} {y - ry} Z')


oe['reflets'] = [
    {'d': etoile4(311, 482, 29, 33), 'c': '#fffaf6', 'nom': 'reflet_etoile'},
    {'e': (354, 452, 8, 8), 'c': '#fffaf6', 'nom': 'reflet_rond'},
]
# grain de beauté sous le coin extérieur de l'œil gauche de l'écran, sur la pommette au-dessus de la rougeur ;
# il suit l'œil (dx, dy, échelle) dans les expressions où l'œil est décalé
M['marques_oeil'] = {'grain_beaute': {'cote': 'g', 'p': (212, 564), 'r': (10, 9), 'c': '#4a2a1e'}}
# clin d'œil : fente sans tache blanche au coin extérieur (le blanc restait visible sous les pointes de cils)
M['expressions']['clin']['oeil_g'] = {'ferme': 0.85, 'monte': 0.3, 'iris': (0, 40, 1.0), 'courbe': -10,
                                      'haut_echy': 0.65, 'dy': 30, 'sans_blanc': True}

# ---------------------------------------------------------------- Jade
J = PERSOS['jade']
ji = J['oeil']['iris_calques']
ji[0]['c'] = '#2a1606'
ji[3]['c'] = '#f0c27a'; ji[3]['o'] = 0.14     # anneaux discrets
ji[4]['c'] = '#f0c27a'; ji[4]['o'] = 0.1
J['oeil']['pupille'][0]['c'] = '#2a1404'
J['oeil']['reflets'][1]['c'] = '#f6dcae'
J['defs'][0] = ('<linearGradient id="jade-iris" gradientUnits="userSpaceOnUse" x1="0" y1="400" x2="0" y2="530">'
                '<stop offset="0" stop-color="#3a2008"/><stop offset="0.5" stop-color="#9a5c14"/>'
                '<stop offset="1" stop-color="#dba04a"/></linearGradient>')

# ---------------------------------------------------------------- v2 (20/12/2026, retour de Sacha « pas de la même qualité »)
# Yeux et sourcils agrandis autour du centre visuel de l'œil (paramètre `agrandir` du moteur : un groupe transformé par côté,
# miroir pour l'œil droit ; la bouche et les joues ne bougent pas), iris de Toro très sombre en dégradé (bas plus clair),
# œil de Jade un peu plus ouvert (`ouvre` : paupière haute relevée dans toutes les expressions sauf les yeux fermés).
T['agrandir'] = {'centre': (301, 440), 'k': (1.2, 1.25)}
T['defs'] = T.get('defs', []) + [
    '<linearGradient id="toro-iris" gradientUnits="userSpaceOnUse" x1="0" y1="380" x2="0" y2="495">'
    '<stop offset="0" stop-color="#121922"/><stop offset="0.55" stop-color="#1f2a38"/>'
    '<stop offset="1" stop-color="#3f5672"/></linearGradient>']
T['oeil']['iris_calques'][0]['c'] = 'url(#toro-iris)'
T['oeil']['pupille'][0]['c'] = '#0b1018'
# étincelle du clin d'œil : suit l'œil droit agrandi (centre miroir 723, 440)
T['expressions']['clin']['extras'] = {'etincelle': [E.etoile(723 + (778 - 723) * 1.2, 440 + (452 - 440) * 1.25, 18, '#ffffff', '#e8d6b0')]}

M['agrandir'] = {'centre': (290, 420), 'k': (1.25, 1.25)}
# larmes : partent du bas de l'œil agrandi (même calcul que le groupe agrandi, miroir à droite : centre 734)
M['expressions']['pleurs']['extras'] = {'larmes': [E.larme(290 + (300 - 290) * 1.25, 420 + (556 - 420) * 1.25, 830),
                                                   E.larme(734 + (728 - 734) * 1.25, 420 + (566 - 420) * 1.25, 810)]}

J['agrandir'] = {'centre': (313, 445), 'k': (1.12, 1.15)}
J['ouvre'] = 0.22
T['ouvre'] = 0.15   # iris presque entier sous la masse de cils, comme la référence
# sourcils : agrandis autour de leur propre centre (×1,12) et remontés du seul déplacement du haut de l'œil agrandi
# (haut de la masse de cils : Toro 399, Mia 273, Jade 390) ; agrandis autour du centre de l'œil, ils montaient sur l'arrondi du crâne
T['agrandir']['sourcil'] = {'k': (1.12, 1.12), 'dy': -(1.25 - 1) * (440 - 399)}
M['agrandir']['sourcil'] = {'k': (1.12, 1.12), 'dy': -(1.25 - 1) * (420 - 273)}
J['agrandir']['sourcil'] = {'k': (1.1, 1.1), 'dy': -(1.15 - 1) * (445 - 390)}
# v2b (relecture) : iris de Toro encore plus sombre, reflet réduit de moitié, paupière plus lourde ; Jade : œil plus grand et plus ouvert
T['defs'][-1] = ('<linearGradient id="toro-iris" gradientUnits="userSpaceOnUse" x1="0" y1="380" x2="0" y2="495">'
                 '<stop offset="0" stop-color="#0b0e14"/><stop offset="0.6" stop-color="#141b26"/>'
                 '<stop offset="1" stop-color="#2c3d54"/></linearGradient>')
T['oeil']['reflets'][0]['e'] = (327, 428, 9.5, 4.5)
T['ouvre'] = 0.05
J['agrandir'] = {'centre': (313, 445), 'k': (1.18, 1.25), 'sourcil': {'k': (1.1, 1.1), 'dy': -(1.25 - 1) * (445 - 390)}}
J['ouvre'] = 0.38

# ---------------------------------------------------------------- v3 (20/12/2026, retours de Sacha sur les yeux et la bouche de Toro)
# Blanc des yeux en blanc pur (Toro, Mia) ; sclère de Jade en léger dégradé autour d'un centre blanc pur.
T['oeil']['c_blanc'] = '#ffffff'
M['oeil']['c_blanc'] = '#ffffff'
J['defs'] = [d for d in J['defs'] if 'jade-blanc' not in d] + [
    '<linearGradient id="jade-blanc" gradientUnits="userSpaceOnUse" x1="0" y1="420" x2="0" y2="500">'
    '<stop offset="0" stop-color="#e4e2ee"/><stop offset="0.5" stop-color="#ffffff"/><stop offset="1" stop-color="#f4f3f9"/></linearGradient>']
# Iris de Toro : gris-bleu franchement coloré et plus clair, pupille noire pure bien nette, petit reflet blanc.
T['defs'][-1] = ('<linearGradient id="toro-iris" gradientUnits="userSpaceOnUse" x1="0" y1="380" x2="0" y2="495">'
                 '<stop offset="0" stop-color="#2e4258"/><stop offset="1" stop-color="#5a7896"/></linearGradient>')
T['oeil']['pupille'][0]['c'] = '#000000'
# Yeux de Toro un peu plus petits : ×1,1 (sourcils remontés à proportion) ; étincelle du clin d'œil recalée.
T['agrandir'] = {'centre': (301, 440), 'k': (1.1, 1.1), 'sourcil': {'k': (1.06, 1.06), 'dy': -(1.1 - 1) * (440 - 399)}}
T['expressions']['clin']['extras'] = {'etincelle': [E.etoile(723 + (778 - 723) * 1.1, 440 + (452 - 440) * 1.1, 17, '#ffffff', '#e8d6b0')]}


# Bouches de Toro, dessinées pour la chaîne (pas calquées) : trait noir fin effilé aux deux bouts, plus épais au milieu ; signature :
# le coin gauche de l'écran toujours un peu relevé (air narquois) ; bouches ouvertes pleines, intérieur rouge très sombre et ligne de
# dents blanches en haut ; même largeur de base (x 422 → 602) pour toutes les expressions.
def _cub(p0, p1, p2, p3, u):
    return tuple((1 - u) ** 3 * a + 3 * (1 - u) ** 2 * u * b + 3 * (1 - u) * u * u * c + u ** 3 * d for a, b, c, d in zip(p0, p1, p2, p3))


def trait_effile(p0, p1, p2, p3, ep, n=28, pointe=0.6):
    """Trait plein effilé : ligne médiane en Bézier cubique, épaisseur ep au milieu, nulle aux bouts (profil sin^pointe)."""
    import math
    pts = [_cub(p0, p1, p2, p3, i / n) for i in range(n + 1)]
    haut, bas = [], []
    for i, (x, y) in enumerate(pts):
        a, b = pts[max(0, i - 1)], pts[min(n, i + 1)]
        tx, ty = b[0] - a[0], b[1] - a[1]; L = math.hypot(tx, ty) or 1
        nx, ny = -ty / L, tx / L
        e = ep / 2 * math.sin(math.pi * i / n) ** pointe
        haut.append((x + nx * e, y + ny * e)); bas.append((x - nx * e, y - ny * e))
    contour = haut + bas[::-1]
    return 'M ' + ' L '.join(f'{x:.1f} {y:.1f}' for x, y in contour) + ' Z'


def bouche_ouverte(nom, g, d, haut_mid, bas_mid, dents=13):
    """Bouche ouverte pleine : bord haut (g → d, creux haut_mid), bord bas en arc (bas_mid) ; cerne noir effilé aux coins,
    intérieur rouge très sombre, ligne de dents blanches sous le bord haut."""
    (xg, yg), (xd, yd) = g, d
    haut = f'M {xg} {yg} C {xg + 50} {haut_mid} {xd - 50} {haut_mid} {xd} {yd}'
    bas = f'C {xd - 22} {bas_mid - 6} {xg + 40} {bas_mid + 4} {xg} {yg} Z'
    forme = haut + ' ' + bas
    cid = f'clip-bouche-{nom}'
    dents_d = (f'M {xg} {yg - 4} C {xg + 50} {haut_mid - 4} {xd - 50} {haut_mid - 4} {xd} {yd - 4} '
               f'L {xd} {yd + dents} C {xd - 50} {haut_mid + dents} {xg + 50} {haut_mid + dents} {xg} {yg + dents} Z')
    return [f'<defs><clipPath id="{cid}"><path d="{forme}"/></clipPath></defs>',
            f'<path d="{forme}" fill="#0b0909" stroke="#0b0909" stroke-width="7" stroke-linejoin="round"/>',
            f'<g clip-path="url(#{cid})"><path d="{forme}" fill="#3a0d12" transform="translate(0 3)"/>'
            f'<path d="{dents_d}" fill="#ffffff"/></g>']


BOUCHES_TORO = {
    'neutre': [E.B(trait_effile((422, 726), (470, 738), (550, 741), (602, 737), 11))],
    'sourire_leger': [E.B(trait_effile((422, 718), (468, 744), (548, 748), (602, 730), 11))],
    'sourire_coin': [E.B(trait_effile((422, 708), (452, 738), (540, 748), (602, 738), 12))],
    'clin': [E.B(trait_effile((422, 714), (466, 752), (552, 756), (602, 724), 11))],
    'moue': [E.B(trait_effile((424, 734), (470, 722), (548, 724), (600, 744), 11))],
    'agace': [E.B(trait_effile((424, 730), (480, 738), (550, 742), (600, 748), 10)),
              E.B(trait_effile((594, 746), (600, 750), (604, 756), (606, 762), 5))],
    'sourire': bouche_ouverte('sourire', (422, 716), (602, 728), 734, 786),
    'cri': bouche_ouverte('cri', (424, 708), (600, 722), 718, 826, dents=15),
}
for _e, _b in BOUCHES_TORO.items():
    T['expressions'][_e]['bouche'] = _b
# bouches élargies : base x 400 → 640 (la largeur des bouches de l'étude), trait un peu plus épais, bouches ouvertes plus grandes
_X = lambda p: (512 + (p[0] - 512) * 4 / 3, p[1])
BOUCHES_TORO = {
    'neutre': [E.B(trait_effile(*map(_X, [(422, 724), (470, 738), (550, 741), (602, 737)]), 14))],
    'sourire_leger': [E.B(trait_effile(*map(_X, [(422, 716), (468, 746), (548, 750), (602, 730)]), 14))],
    'sourire_coin': [E.B(trait_effile(*map(_X, [(422, 704), (452, 740), (540, 750), (602, 738)]), 15))],
    'clin': [E.B(trait_effile(*map(_X, [(422, 712), (466, 756), (552, 760), (602, 724)]), 14))],
    'moue': [E.B(trait_effile(*map(_X, [(424, 734), (470, 720), (548, 722), (600, 746)]), 14))],
    'agace': [E.B(trait_effile(*map(_X, [(424, 728), (480, 738), (550, 742), (600, 750)]), 13)),
              E.B(trait_effile(*map(_X, [(594, 748), (600, 752), (604, 758), (606, 766)]), 6))],
    'sourire': bouche_ouverte('sourire', (400, 712), (640, 728), 734, 806, dents=15),
    'cri': bouche_ouverte('cri', (404, 700), (636, 718), 712, 860, dents=18),
}
for _e, _b in BOUCHES_TORO.items():
    T['expressions'][_e]['bouche'] = _b
