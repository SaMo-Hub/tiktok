"""Version chaîne v4 (21/12/2026, épisode cb01 de Costard blanc) : copie de persos_chaine.py (jamais modifié) +
  - bouches qui parlent : 5 formes par expression (fermee, entrouverte, a, o, e) dans le style des bouches du personnage,
    sur l'humeur de l'expression (neutre, sourire = parle en souriant, triste = parle en colère ou en pleurant : coins tombants) ;
  - nouvelles expressions franches (Dorian = toro, Romy = mia, Inès = jade).
Les yeux ne sont jamais redessinés : les nouvelles expressions ne sont que des paramètres de l'œil et du sourcil de base.
Les clignements (mi-clos, fermé) sont calculés par le moteur (`cligne` de visages.svg_visage).

Chaque expression porte :
  'humeur' : 'neutre' | 'sourire' | 'triste'
  'parle'  : {forme: [éléments SVG]} pour fermee, entrouverte, a, o, e (même gabarit 1024 que le visage)
"""
import copy, math, re
import persos as E
import persos_chaine as C

PERSOS = copy.deepcopy(C.PERSOS)
NOIR = E.NOIR
B = E.B

# ---------------------------------------------------------------- outils de bouche
LARGEUR = {'toro': 250, 'mia': 160, 'jade': 200}       # largeur d'une bouche qui parle (A), comme les bouches de chaque perso
PROF = {'toro': 1.1, 'mia': 0.85, 'jade': 0.95}        # profondeur relative des bouches ouvertes
SIG = {'toro': -10, 'mia': 0, 'jade': 0}               # Dorian : coin gauche de l'écran toujours relevé (signature)
EP = {'toro': 14, 'mia': 10, 'jade': 13}                # épaisseur du trait des bouches fermées
CROC = E.CROC


def ancre(elements):
    """Centre x et ligne de la bouche (haut de la forme + demi-épaisseur) d'une liste d'éléments SVG (translate compris)."""
    xs, ys = [], []
    for el in elements:
        dx = dy = 0.0
        m = re.search(r'translate\((-?[\d.]+)[ ,]+(-?[\d.]+)\)', el)
        if m and 'clip' not in el:
            dx, dy = float(m.group(1)), float(m.group(2))
        for d in re.findall(r' d="([^"]+)"', el):
            n = [float(v) for v in re.findall(r'-?\d+(?:\.\d+)?', d)]
            xs += [v + dx for v in n[0::2]]; ys += [v + dy for v in n[1::2]]
    x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
    return ((x0 + x1) / 2, y0 + min(12, (y1 - y0) / 2))


def coins(perso, humeur, cx, cy, w):
    """Coins gauche et droit selon l'humeur (sourire : relevés ; triste : tombants) + signature de Dorian."""
    dc = {'neutre': 0, 'sourire': -16, 'triste': 13}[humeur]
    return (cx - w / 2, cy + dc + SIG[perso]), (cx + w / 2, cy + dc)


def ligne_fermee(perso, humeur, cx, cy, w=None):
    """Bouche fermée : trait plein effilé, dans le style du personnage."""
    w = w or LARGEUR[perso] * (1.0 if perso == 'toro' else 0.9)
    (xl, yl), (xr, yr) = coins(perso, humeur, cx, cy, w)
    creux = {'neutre': 5, 'sourire': 16, 'triste': -9}[humeur]
    d = C.trait_effile((xl, yl), (xl + w * 0.27, cy + creux), (xr - w * 0.27, cy + creux), (xr, yr), EP[perso])
    els = [B(d)]
    if perso == 'jade':   # croc blanc sous le bout droit du trait
        els.append(B(f'M {xr - 30:.1f} {yr - 1:.1f} L {xr - 23:.1f} {yr + 16:.1f} L {xr - 16:.1f} {yr - 3:.1f} Z', CROC))
    return els


FORMES = {
    # largeur (fraction de LARGEUR), hauteur du bord haut au-dessus de la ligne, profondeur du bas sous la ligne
    'entrouverte': (0.6, 2, 22),
    'a': (0.85, 7, 66),
    'o': (0.42, 16, 50),
    'e': (1.0, 3, 34),
}


def ouverte(perso, forme, humeur, cx, cy, nom, grand=1.0):
    lw, haut, prof = FORMES[forme]
    w = LARGEUR[perso] * lw * grand
    prof = prof * PROF[perso] * grand
    haut = haut * PROF[perso]
    (xl, yl), (xr, yr) = coins(perso, humeur, cx, cy, w)
    if humeur == 'sourire' and forme in ('a', 'e', 'entrouverte'):
        haut = -6 * PROF[perso]                       # bord haut qui suit le sourire (creusé vers le bas)
    ty = cy - haut
    haut_milieu = 0.25 * (yl + yr) / 2 + 0.75 * ty          # le bord haut au milieu (Bézier : 3/4 du point de contrôle)
    by = max(yl, yr, haut_milieu) + prof / 0.75
    if forme == 'o':
        d = (f'M {xl:.1f} {yl:.1f} C {xl:.1f} {ty - 6:.1f} {xr:.1f} {ty - 6:.1f} {xr:.1f} {yr:.1f} '
             f'C {xr:.1f} {by + 4:.1f} {xl:.1f} {by + 4:.1f} {xl:.1f} {yl:.1f} Z')
        haut_d = f'M {xl:.1f} {yl:.1f} C {xl:.1f} {ty - 6:.1f} {xr:.1f} {ty - 6:.1f} {xr:.1f} {yr:.1f}'
    else:
        d = (f'M {xl:.1f} {yl:.1f} C {xl + w * 0.28:.1f} {ty:.1f} {xr - w * 0.28:.1f} {ty:.1f} {xr:.1f} {yr:.1f} '
             f'C {xr - w * 0.12:.1f} {by:.1f} {xl + w * 0.12:.1f} {by:.1f} {xl:.1f} {yl:.1f} Z')
        haut_d = f'M {xl:.1f} {yl:.1f} C {xl + w * 0.28:.1f} {ty:.1f} {xr - w * 0.28:.1f} {ty:.1f} {xr:.1f} {yr:.1f}'
    cid = f'clip-parle-{perso}-{nom}-{forme}'
    els = [f'<defs><clipPath id="{cid}"><path d="{d}"/></clipPath></defs>']
    if perso == 'toro':   # bouches de Dorian : cerne noir, intérieur rouge très sombre, ligne de dents blanches
        dents = {'entrouverte': 7, 'a': 15, 'o': 0, 'e': 20}[forme]
        els.append(f'<path d="{d}" fill="{NOIR}" stroke="{NOIR}" stroke-width="7" stroke-linejoin="round"/>')
        inner = f'<path d="{d}" fill="#3a0d12" transform="translate(0 3)"/>'
        if dents:
            inner += (f'<path d="{haut_d} L {xr:.1f} {yr + 40:.1f} L {xl:.1f} {yl + 40:.1f} Z" fill="#ffffff" '
                      f'transform="translate(0 {-40 + dents})"/>'
                      f'<path d="{haut_d} L {xr:.1f} {yr - 60:.1f} L {xl:.1f} {yl - 60:.1f} Z" fill="{NOIR}" transform="translate(0 2)"/>')
        els.append(f'<g clip-path="url(#{cid})">{inner}</g>')
    else:                 # Romy, Inès : bouche noire pleine (langue sombre pour A et O)
        els.append(f'<path d="{d}" fill="{NOIR}"/>')
        inner = ''
        if forme in ('a', 'o'):
            inner += (f'<ellipse cx="{cx:.1f}" cy="{by - prof * 0.12:.1f}" rx="{w * 0.3:.1f}" ry="{prof * 0.32:.1f}" '
                      f'fill="{'#9c3a44' if perso == 'jade' else '#7a2a30'}"/>')
        if perso == 'jade':   # croc blanc pendu au bord haut, près du coin droit
            yt = yr - (yr - ty) * 0.35
            inner += f'<path d="M {xr - 32:.1f} {yt - 6:.1f} L {xr - 24:.1f} {yt + 18:.1f} L {xr - 15:.1f} {yt - 6:.1f} Z" fill="{CROC}"/>'
        if inner:
            els.append(f'<g clip-path="url(#{cid})">{inner}</g>')
    return els


def parle(perso, nom, humeur, cx, cy):
    out = {'fermee': ligne_fermee(perso, humeur, cx, cy)}
    for f in FORMES:
        out[f] = ouverte(perso, f, humeur, cx, cy, nom)
    return out


# ---------------------------------------------------------------- nouvelles expressions (paramètres seulement)
T, M, J = PERSOS['toro'], PERSOS['mia'], PERSOS['jade']
FERME_ARC = {'ferme': 1.0, 'courbe': -88, 'sans_pli': True, 'haut_echy': 0.95, 'effile': 0.95, 'dy': 30}   # œil fermé en ⌒ (rire)
CX = {'toro': (520, 733), 'mia': (432, 762), 'jade': (526, 668)}   # ancre des bouches des nouvelles expressions


def nouvelle(P, perso, nom, humeur, repos, **params):
    """repos : bouche au repos de l'expression = ('fermee', largeur relative, creux) ou une forme ouverte."""
    cx, cy = CX[perso]
    e = dict(params)
    if perso == 'toro':   # sourcils de Dorian : ceux de l'expression de base (sourire_leger : gauche tel quel, droit dx 55)
        sg = {**e.pop('sourcil', {}), **e.pop('sourcil_g', {})} if ('sourcil' in e or 'sourcil_g' in e) else {}
        sd = dict(params.get('sourcil', {}), **params.get('sourcil_d', {}))
        sd['dx'] = sd.get('dx', 0) + 55
        e.pop('sourcil_d', None)
        e['sourcil_g'], e['sourcil_d'] = sg, sd
    if repos[0] == 'fermee':
        _, kw, dyc = repos
        e['bouche'] = ligne_fermee(perso, humeur, cx, cy + dyc, LARGEUR[perso] * kw)
    else:
        e['bouche'] = ouverte(perso, repos[0], humeur, cx, cy, nom + '-repos', grand=repos[1] if len(repos) > 1 else 1.0)
    e['humeur'] = humeur
    P['expressions'][nom] = e


# Dorian (toro)
nouvelle(T, 'toro', 'narquois', 'sourire', ('fermee', 0.95, 0),
         oeil={'ferme': 0.38, 'monte': 0.28}, sourcil_g={'dy': -14, 'ech': 0.95}, sourcil_d={'dy': 10, 'rot': 6})
nouvelle(T, 'toro', 'mepris', 'neutre', ('fermee', 0.85, 2),
         oeil={'ferme': 0.5, 'iris': (6, 8, 1.0)}, sourcil_g={'dy': -38, 'courbe': 10}, sourcil_d={'dy': 14, 'rot': 8})
nouvelle(T, 'toro', 'surpris', 'neutre', ('o',),
         oeil={'ferme': -0.3, 'iris': (0, 2, 0.85)}, sourcil={'dy': -36, 'courbe': 12})
nouvelle(T, 'toro', 'choque', 'neutre', ('a',),
         oeil={'ferme': -0.45, 'echy': 1.12, 'iris': (0, 4, 0.68)}, sourcil={'dy': -55, 'courbe': 16, 'rot': -4})
nouvelle(T, 'toro', 'rire', 'sourire', ('a', 1.15),
         oeil=dict(FERME_ARC), sourcil={'dy': -10, 'courbe': 8})
nouvelle(T, 'toro', 'yeux_ciel', 'neutre', ('fermee', 0.8, 4),
         oeil={'ferme': 0.05, 'iris': (6, -46, 0.95)}, sourcil={'dy': -18, 'courbe': 6})
nouvelle(T, 'toro', 'froid', 'triste', ('fermee', 0.8, -4),
         oeil={'ferme': 0.32, 'pente': 11}, sourcil={'dy': 34, 'rot': 13, 'courbe': -4})
nouvelle(T, 'toro', 'satisfait', 'sourire', ('fermee', 1.0, 4),
         oeil=dict(FERME_ARC), sourcil={'dy': -4, 'courbe': 4})
nouvelle(T, 'toro', 'inquiet', 'triste', ('fermee', 0.75, 4),
         oeil={'ferme': -0.08, 'pente': -9, 'iris': (0, 4, 0.92)}, sourcil={'dy': -14, 'rot': -15, 'courbe': -3})
nouvelle(T, 'toro', 'regard_cote', 'neutre', ('fermee', 0.85, 2),
         oeil={'ferme': 0.22, 'iris': (-40, 3, 1.0)}, sourcil_g={'dy': 0}, sourcil_d={'dy': 6, 'rot': 3})

# Romy (mia)
nouvelle(M, 'mia', 'rire', 'sourire', ('a', 1.25),
         oeil={'ferme': 1.0, 'courbe': -260, 'haut_echy': 0.45, 'sans_pli': True, 'dy': 70},
         sourcil={'dx': 18, 'dy': 30, 'courbe': 8})
nouvelle(M, 'mia', 'colere_franche', 'triste', ('e', 1.1),
         oeil={'ferme': 0.3, 'pente': 15}, sourcil={'dx': 18, 'dy': 78, 'rot': 20})
nouvelle(M, 'mia', 'larmes', 'triste', ('entrouverte',),
         oeil={'iris': (0, 8, 1.0)}, sourcil={'dx': 20, 'dy': 70, 'rot': -15},
         extras=copy.deepcopy(M['expressions']['pleurs']['extras']))
nouvelle(M, 'mia', 'complice', 'sourire', ('fermee', 0.9, -4),
         oeil_g={'ferme': 0.55, 'monte': 0.22}, oeil_d={'ferme': 0.2, 'monte': 0.1},
         sourcil_g={'dx': 18, 'dy': 56, 'rot': 6}, sourcil_d={'dx': 18, 'dy': 22, 'courbe': 8})
nouvelle(M, 'mia', 'boudeuse', 'triste', ('fermee', 0.55, 6),
         oeil={'ferme': 0.32, 'iris': (26, 12, 1.0)}, sourcil={'dx': 18, 'dy': 62, 'rot': 9})
nouvelle(M, 'mia', 'yeux_ciel', 'neutre', ('fermee', 0.7, 0),
         oeil={'ferme': 0.06, 'iris': (8, -62, 0.95)}, sourcil={'dx': 18, 'dy': 22, 'courbe': 6})

# Inès (jade)
nouvelle(J, 'jade', 'rire_mechant', 'sourire', ('e', 1.15),
         oeil={'ferme': 0.45, 'monte': 0.25, 'pente': 9}, sourcil={'dy': 20, 'rot': 14})
nouvelle(J, 'jade', 'mepris', 'neutre', ('fermee', 0.75, 2),
         oeil={'ferme': 0.5, 'iris': (-18, 6, 1.0)}, sourcil_g={'dy': -18, 'courbe': 8}, sourcil_d={'dy': 12, 'rot': 8})
nouvelle(J, 'jade', 'choquee', 'neutre', ('o',),
         oeil={'ferme': -0.7, 'iris': (0, 4, 0.78)}, sourcil={'dy': -32, 'courbe': 12})
nouvelle(J, 'jade', 'colere', 'triste', ('e', 1.1),
         oeil={'ferme': 0.25, 'pente': 16}, sourcil={'dy': 28, 'rot': 16})
nouvelle(J, 'jade', 'triomphante', 'sourire', ('fermee', 1.05, 0),
         oeil={'ferme': 0.32, 'monte': 0.2, 'courbe': 6}, sourcil={'dy': -12, 'courbe': 6})

# ---------------------------------------------------------------- humeur des expressions déjà validées
HUMEURS = {
    'toro': {'neutre': 'neutre', 'sourire_leger': 'sourire', 'sourire_coin': 'sourire', 'sourire': 'sourire', 'clin': 'sourire',
             'cri': 'triste', 'agace': 'triste', 'moue': 'triste'},
    'mia': {'neutre': 'neutre', 'colere': 'triste', 'choc': 'neutre', 'fermes': 'triste', 'triste': 'triste',
            'pleurs': 'triste', 'clin': 'neutre', 'sourire': 'sourire'},
    'jade': {'moue': 'neutre', 'suppliant': 'triste', 'sourire': 'sourire', 'rire': 'sourire'},
}
for p, hs in HUMEURS.items():
    for e, h in hs.items():
        PERSOS[p]['expressions'][e]['humeur'] = h

# ---------------------------------------------------------------- bouches qui parlent de chaque expression
for p, D in PERSOS.items():
    for nom, e in D['expressions'].items():
        cx, cy = CX[p] if nom not in HUMEURS[p] else ancre(e['bouche'])
        if p == 'toro':
            cx, cy = CX[p][0], cy          # Dorian : bouches toutes centrées sur la même base (x 400 → 640)
        e['ancre_bouche'] = (round(cx, 1), round(cy, 1))
        e['parle'] = parle(p, nom, e['humeur'], cx, cy)
