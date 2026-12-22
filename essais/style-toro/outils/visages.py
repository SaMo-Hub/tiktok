"""Fabrique les visages en calques SVG (style @Toromation, étude de référence).

Chaque personnage a UN œil de base, UN sourcil de base, dessinés à la main en courbes de Bézier
(données dans persos.py, côté gauche de l'écran ; le côté droit est le miroir autour de x = 512).
Une expression ne redessine rien : elle déplace et déforme ces calques (paramètres dans persos.py),
et choisit une bouche et des extras.

usage : visages.py [perso[:expr] ...]   (rien = tout)
Écrit visages/<perso>/<expr>.svg, <expr>.png (décalque transparent), <expr>-tete.png (sur la tête),
<expr>-calque50.png (superposé à 50 % sur la référence).
"""
import sys, os, re, math, copy, subprocess
from PIL import Image

ICI = os.path.dirname(os.path.abspath(__file__))
RAC = os.path.normpath(os.path.join(ICI, '..'))
sys.path.insert(0, ICI)
# VARIANTE=chaine : version publiable (données outils/persos_chaine.py, sorties visages-chaine/) ;
# sinon l'étude de référence (persos.py, visages/).
VARIANTE = os.environ.get('VARIANTE', '')
if VARIANTE == 'chaine':
    import persos_chaine as P
    SORTIE = 'visages-chaine'
elif VARIANTE == 'v4':   # version chaîne v4 : bouches qui parlent, clignements, nouvelles expressions (outils/export_v4.py)
    import persos_v4 as P
    SORTIE = 'visages-chaine/v4'
else:
    import persos as P
    SORTIE = 'visages'

G = 1024
MX = 512  # axe de symétrie


# ---------- chemins (M, C, L, Z en absolu seulement) ----------
def lire(d):
    """'M x y C x y x y x y ... Z' -> liste de commandes [(lettre, [pts])]."""
    toks = re.findall(r'[MCLZ]|-?\d+(?:\.\d+)?', d)
    out = []; i = 0
    while i < len(toks):
        t = toks[i]; i += 1
        if t == 'Z': out.append(('Z', [])); continue
        n = {'M': 1, 'L': 1, 'C': 3}[t]
        while True:
            pts = []
            for _ in range(n):
                pts.append((float(toks[i]), float(toks[i + 1]))); i += 2
            out.append((t, pts))
            if i < len(toks) and re.match(r'-?\d', toks[i]): continue
            break
    return out


def ecrire(cmds):
    s = []
    for l, pts in cmds:
        s.append(l + ' ' + ' '.join(f'{x:.1f} {y:.1f}' for x, y in pts) if pts else l)
    return ' '.join(s)


def appliquer(cmds, f):
    return [(l, [f(p) for p in pts]) for l, pts in cmds]


def points(cmds):
    return [p for _, pts in cmds for p in pts]


def miroir(p):
    return (2 * MX - p[0], p[1])


def rot(p, c, deg):
    a = math.radians(deg); x, y = p[0] - c[0], p[1] - c[1]
    return (c[0] + x * math.cos(a) - y * math.sin(a), c[1] + x * math.sin(a) + y * math.cos(a))


# ---------- œil ----------
def profil_ouverture(oe, x):
    """Hauteur d'ouverture (bas - haut) approchée par une parabole, sert à fermer/relever les paupières."""
    xc, w, h = oe['ouv']  # centre, demi-largeur, hauteur au centre
    u = (x - xc) / w
    return max(0.0, h * (1 - u * u))


def oeil(base, e, cote):
    """Rend les calques d'un œil (dict nom -> liste d'éléments SVG) pour une expression e (dict)."""
    oe = dict(base, ouv=e['ouv']) if 'ouv' in e else base   # 'ouv' : profil de fermeture propre (clignement v4)
    c = oe['centre']
    k = e.get('ferme', 0.0)        # 0 ouvert, 1 paupière posée sur la paupière basse
    m = e.get('monte', 0.0)        # paupière basse qui remonte (sourire, plissé), en fraction d'ouverture
    pente = e.get('pente', 0.0)    # rotation du groupe haut (deg, + = coin intérieur vers le bas)
    courbe = e.get('courbe', 0.0)  # flexion du groupe haut quand fermé (px au centre, + = vers le bas)
    tour = e.get('rot', 0.0)       # rotation de tout l'œil (deg, + = coin intérieur vers le bas)
    ech = e.get('ech', 1.0)        # échelle de tout l'œil
    echy = e.get('echy', 1.0)      # échelle verticale de tout l'œil
    dx, dy = e.get('dx', 0.0), e.get('dy', 0.0)
    ix, iy, iech = e.get('iris', (0.0, 0.0, 1.0))
    hx, hy = e.get('haut_dx', 0.0), e.get('haut_dy', 0.0)   # glisse le groupe haut
    bdy = e.get('bas_dy', 0.0)
    hey = e.get('haut_echy', 1.0)   # aplatit le groupe haut (œil fermé : trait de cils plus fin)
    eff = e.get('effile', 0.0)       # avec 'ligne_cils' : aplatit davantage les bouts (fuseau)
    ferme_tout = k >= 0.98          # œil fermé : ni blanc, ni iris, ni trait bas
    xc, w, _ = oe['ouv']

    def haut(p):
        x, y = p
        y = y + k * profil_ouverture(oe, x)
        u = (x - xc) / w
        y = y + courbe * max(0.0, 1 - u * u)
        x, y = x + hx, y + hy
        if eff and 'ligne_cils' in oe:
            # aplatit autour de la ligne médiane des cils, plus fort aux bouts : fuseau sans crochets
            yc, yb = oe['ligne_cils']
            ym = yb + (yc - yb) * max(0.0, 1 - u * u) + k * profil_ouverture(oe, p[0]) \
                + courbe * max(0.0, 1 - u * u) + hy
            y = ym + (y - ym) * hey * max(0.15, 1 - eff * u * u)
        else:
            y = c[1] + (y - c[1]) * hey
        return rot((x, y), c, pente)

    def bas(p):
        x, y = p
        return (x, y - m * profil_ouverture(oe, x) + bdy)

    def tout(p):
        x, y = p
        x = c[0] + (x - c[0]) * ech; y = c[1] + (y - c[1]) * ech * echy
        x, y = rot((x, y), c, tour)
        x, y = x + dx, y + dy
        return miroir((x, y)) if cote == 'd' else (x, y)

    def F(cmds, g):
        return ecrire(appliquer(appliquer(cmds, g), tout))

    H = lire(oe['haut']); B = lire(oe['bas'])
    ouverture = appliquer(H, haut) + [(l, pts) for l, pts in appliquer(B, bas)] + [('Z', [])]
    d_ouv = ecrire(appliquer(ouverture, tout))
    # découpe de l'iris : l'ouverture prolongée de quelques px sous la masse de cils (pas de liseré clair)
    marge = oe.get('marge_iris', 10)
    sous = appliquer(H, lambda p: (lambda q: (q[0], q[1] - marge))(haut(p)))
    d_clip = ecrire(appliquer(sous + appliquer(B, bas) + [('Z', [])], tout))
    clip = f'clip-{cote}'
    lay = {}
    lay['blanc'] = [] if ferme_tout or e.get('sans_blanc') else [f'<path d="{d_ouv}" fill="{oe["c_blanc"]}"/>']
    # iris et pupille : ellipses (devenues chemins pour suivre les transformations), coupées par l'ouverture
    def ell(cx, cy, rx, ry):
        kk = 0.5523
        return (f'M {cx - rx} {cy} C {cx - rx} {cy - kk * ry} {cx - kk * rx} {cy - ry} {cx} {cy - ry} '
                f'C {cx + kk * rx} {cy - ry} {cx + rx} {cy - kk * ry} {cx + rx} {cy} '
                f'C {cx + rx} {cy + kk * ry} {cx + kk * rx} {cy + ry} {cx} {cy + ry} '
                f'C {cx - kk * rx} {cy + ry} {cx - rx} {cy + kk * ry} {cx - rx} {cy} Z')
    icx, icy, irx, iry = oe['iris']
    gx = ix if cote == 'g' else -ix   # le regard va du même côté pour les deux yeux
    iey = e.get('iris_echy', 1.0)
    def irisf(p):
        x, y = p
        x = icx + (x - icx) * iech + ix; y = icy + (y - icy) * iech * iey + iy
        return (x, y)
    def irisf_d(p):  # côté droit : on miroite ensuite, donc on inverse dx avant
        x, y = p
        return (icx + (x - icx) * iech - ix, icy + (y - icy) * iech * iey + iy)
    fi = irisf if cote == 'g' else irisf_d
    lay['iris'] = []
    sans_iris = ferme_tout or e.get('sans_iris')   # œil presque fermé : blanc seul dans la fente
    for el in ([] if sans_iris else oe['iris_calques']):
        d = ecrire(appliquer(appliquer(lire(el['d'] if 'd' in el else ell(*el['e'])), fi), tout))
        lay['iris'].append(f'<path d="{d}" fill="{el["c"]}"{opa(el)}/>')
    lay['pupille'] = []
    for el in ([] if sans_iris else oe['pupille']):
        d = ecrire(appliquer(appliquer(lire(el['d'] if 'd' in el else ell(*el['e'])), fi), tout))
        lay['pupille'].append(f'<path d="{d}" fill="{el["c"]}"{opa(el)}/>')
    lay['reflets'] = []
    if k < 0.75 and not e.get('sans_iris'):
        for el in oe['reflets']:
            src = el['d'] if 'd' in el else ell(*el['e'])
            # les reflets suivent l'iris mais gardent leur sens (pas de miroir) : on les recentre
            pts = appliquer(lire(src), fi)
            if el.get('suit_paupiere'):   # reflet posé juste sous les cils : il descend avec la paupière
                pts = appliquer(pts, haut)
            cmds = appliquer(pts, tout)
            if cote == 'd' and el.get('garder_sens', True):
                # remet la forme à l'endroit autour de son centre
                xs = [p[0] for p in points(cmds)]; cxm = (min(xs) + max(xs)) / 2
                cmds = appliquer(cmds, lambda p: (2 * cxm - p[0], p[1]))
            el_svg = f'<path d="{ecrire(cmds)}" fill="{el["c"]}"{opa(el)}/>'
            if el.get('nom'):
                nm = f'oeil_{cote}_{el["nom"]}'
                el_svg = f'<g id="{nm}" inkscape:groupmode="layer" inkscape:label="{nm}">{el_svg}</g>'
            lay['reflets'].append(el_svg)
    lay['trait_bas'] = []
    for el in ([] if ferme_tout and not e.get('garder_bas') else oe['trait_bas']):
        d = ecrire(appliquer(appliquer(lire(el['d']), bas), tout))
        if el.get('trait'):
            lay['trait_bas'].append(f'<path d="{d}" fill="none" stroke="{el["c"]}" stroke-width="{el["trait"]}" stroke-linecap="round"{opa(el)}/>')
        else:
            lay['trait_bas'].append(f'<path d="{d}" fill="{el["c"]}"{opa(el)}/>')
    lay['masse_cils_haut'] = [f'<path d="{F(lire(el["d"]), haut)}" fill="{el["c"]}"{opa(el)}/>' for el in oe['cils']]
    lay['pli_paupiere'] = [] if e.get('sans_pli') else [f'<path d="{F(lire(el["d"]), haut)}" fill="{el["c"]}"{opa(el)}/>' for el in oe['pli']]
    return lay, d_clip, clip


def opa(el):
    return f' opacity="{el["o"]}"' if 'o' in el else ''


def sourcil(base, e, cote):
    c = base['centre']
    dx, dy = e.get('dx', 0.0), e.get('dy', 0.0)
    r = e.get('rot', 0.0)          # + = bout intérieur vers le bas (colère)
    courbe = e.get('courbe', 0.0)  # + = milieu vers le haut (arc)
    ech = e.get('ech', 1.0); echy = e.get('echy', 1.0)
    w = base['demi']

    def f(p):
        x, y = p
        u = (x - c[0]) / w
        y = y - courbe * max(0.0, 1 - u * u)
        x = c[0] + (x - c[0]) * ech; y = c[1] + (y - c[1]) * echy
        x, y = rot((x, y), c, r)
        x, y = x + dx, y + dy
        return miroir((x, y)) if cote == 'd' else (x, y)
    trace = f'<path d="{ecrire(appliquer(lire(base["d"]), f))}" fill="{base["c"]}"/>'
    ent = base.get('entaille')
    if ent and ent['cote'] == cote:
        # entaille nette : la forme (calque entaille_sourcil) sert de masque au sourcil, qui suit l'expression
        d_ent = ecrire(appliquer(lire(ent['d']), f))
        return [trace], d_ent
    return [trace], None


def calque(nom, contenu, cache=False, extra=''):
    st = ' style="display:none"' if cache else ''
    inner = '\n    '.join(contenu) if isinstance(contenu, list) else contenu
    return (f'  <g id="{nom}" inkscape:groupmode="layer" inkscape:label="{nom}"{st}{extra}>\n    {inner}\n  </g>')


def cligner(ee, etat, base):
    """Clignement (version chaîne v4) : 1 = paupière haute à mi-course, 2 = œil fermé (même masse de cils posée sur la
    paupière basse). Un œil déjà fermé reste tel quel."""
    k = ee.get('ferme', 0.0)
    if k >= 0.9 or not etat:
        return ee
    ee = dict(ee)
    if 'ouv_cligne' in base:   # profil plus large : la paupière descend parallèlement à sa courbe, sans pivoter
        ee['ouv'] = base['ouv_cligne']
    if etat == 1:
        ee['ferme'] = k + (1 - k) * 0.55
    else:
        ee['ferme'] = 1.0; ee['sans_pli'] = True
        ee['haut_echy'] = ee.get('haut_echy', 1.0) * base.get('cligne_echy', 0.75)
        for cle in ('iris', 'monte'):
            ee.pop(cle, None)
        if 'ligne_cils' in base and base.get('cligne_effile', 0.8):
            ee['effile'] = base.get('cligne_effile', 0.8)
    return ee


def svg_visage(perso, expr, peau_visible=False, ref_visible=False, partie='tout', bouche=None, cligne=0):
    """partie : 'tout', 'sans_bouche' (visage seul) ou 'bouche' (calque bouche seul, même gabarit) ;
    bouche : remplace la bouche de l'expression ; cligne : 0, 1 (mi-clos) ou 2 (fermé)."""
    D = P.PERSOS[perso]; E = copy.deepcopy(D['expressions'][expr])
    ref = f'../../ref/visages/{perso}-{expr}-01.png'
    if E.get('ref'): ref = f'../../ref/visages/{E["ref"]}.png'
    eg = {**E.get('oeil', {}), **E.get('oeil_g', {})}
    ed = {**E.get('oeil', {}), **E.get('oeil_d', {})}
    if D.get('ouvre'):   # (version chaîne) paupière haute relevée dans toutes les expressions, sauf œil fermé
        for ee in (eg, ed):
            if ee.get('ferme', 0.0) < 0.98:
                ee['ferme'] = ee.get('ferme', 0.0) - D['ouvre']
    if cligne:
        eg, ed = cligner(eg, cligne, D['oeil']), cligner(ed, cligne, D['oeil'])
    sg = {**E.get('sourcil', {}), **E.get('sourcil_g', {})}
    sd = {**E.get('sourcil', {}), **E.get('sourcil_d', {})}
    AG = D.get('agrandir')   # (version chaîne) yeux, sourcils et marques d'un côté agrandis autour du centre de l'œil

    n_ag = [0]

    def cote_ag(cote, txt, sourcil=False):
        if not AG:
            return txt
        n_ag[0] += 1
        if sourcil and 'sourcil' in AG:   # sourcils : agrandis autour de leur propre centre, puis remontés de `dy`
            (cx, cy), (kx, ky), dy = D['sourcil']['centre'], AG['sourcil']['k'], AG['sourcil']['dy']
        else:
            (cx, cy), (kx, ky), dy = AG['centre'], AG['k'], 0
        if cote == 'd':
            cx = G - cx
        return (f'  <g id="agrandi_{cote}_{n_ag[0]}" transform="translate(0 {dy}) translate({cx} {cy}) scale({kx} {ky}) translate({-cx} {-cy})">\n'
                + txt + '\n  </g>')
    out = ['<?xml version="1.0" encoding="UTF-8"?>',
           f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" '
           f'xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" width="{G}" height="{G}" viewBox="0 0 {G} {G}">',
           f'  <title>{perso} — {expr}</title>']
    defs = []
    yeux = {}
    for cote, ee in (('g', eg), ('d', ed)):
        lay, d_ouv, clip = oeil(D['oeil'], ee, cote)
        defs.append(f'<clipPath id="{clip}"><path d="{d_ouv}"/></clipPath>')
        yeux[cote] = (lay, clip)
    defs.extend(D.get('defs', []))
    defs.append('<filter id="flou" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>')
    i_defs = len(out)
    out.append(calque('reference', f'<image xlink:href="{ref}" href="{ref}" x="0" y="0" width="{G}" height="{G}" opacity="0.5"/>', cache=not ref_visible))
    out.append(calque('peau', D['tete'], cache=not peau_visible))
    out.append(calque('ombres_joues', D.get('joues', []) + E.get('joues', [])))
    for cote, se in (('g', sg), ('d', sd)):
        trace, d_ent = sourcil(D['sourcil'], se, cote)
        if d_ent:
            defs.append(f'<mask id="masque-entaille" maskUnits="userSpaceOnUse" x="0" y="0" width="{G}" height="{G}">'
                        f'<rect x="0" y="0" width="{G}" height="{G}" fill="#fff"/>'
                        f'<use href="#entaille-forme" xlink:href="#entaille-forme" fill="#000"/></mask>')
            sous = [calque(f'sourcil_{cote}_trace', trace, extra=' mask="url(#masque-entaille)"').replace('\n', '\n  '),
                    calque('entaille_sourcil', f'<path id="entaille-forme" d="{d_ent}" fill="#000"/>', cache=True).replace('\n', '\n  ')]
            out.append(cote_ag(cote, f'  <g id="sourcil_{cote}" inkscape:groupmode="layer" inkscape:label="sourcil_{cote}">\n'
                       + '\n'.join('  ' + x for x in sous) + '\n  </g>', sourcil=True))
        else:
            out.append(cote_ag(cote, calque(f'sourcil_{cote}', trace), sourcil=True))
    for nom, cont in D.get('marques', {}).items():   # marques du personnage, dans toutes les expressions
        out.append(calque(nom, cont))
    for nom, mq in D.get('marques_oeil', {}).items():  # marques qui suivent un œil (déplacement, échelle, rotation)
        ee = eg if mq['cote'] == 'g' else ed
        c = D['oeil']['centre']; x, y = mq['p']
        ech = ee.get('ech', 1.0)
        x = c[0] + (x - c[0]) * ech; y = c[1] + (y - c[1]) * ech * ee.get('echy', 1.0)
        x, y = rot((x, y), c, ee.get('rot', 0.0)); x, y = x + ee.get('dx', 0.0), y + ee.get('dy', 0.0)
        if mq['cote'] == 'd': x, y = miroir((x, y))
        out.append(cote_ag(mq['cote'], calque(nom, [f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{mq["r"][0] * ech:.1f}" ry="{mq["r"][1] * ech:.1f}" fill="{mq["c"]}"/>'])))
    for cote in ('g', 'd'):
        lay, clip = yeux[cote]
        sous = []
        for nom in ('blanc', 'iris', 'pupille', 'reflets', 'trait_bas', 'masse_cils_haut', 'pli_paupiere'):
            extra = f' clip-path="url(#{clip})"' if nom in ('iris', 'pupille', 'reflets') else ''
            sous.append(calque(f'oeil_{cote}_{nom}', lay[nom], extra=extra).replace('\n', '\n  '))
        out.append(cote_ag(cote, f'  <g id="oeil_{cote}" inkscape:groupmode="layer" inkscape:label="oeil_{cote}">\n' + '\n'.join('  ' + s for s in sous) + '\n  </g>'))
    if partie == 'bouche':   # calque bouche seul : on ne garde que l'en-tête, les defs et (pour contrôle) la peau
        out = out[:i_defs + 2] + ([] if not peau_visible else [])
    if partie != 'sans_bouche':
        out.append(calque('bouche', E.get('bouche', []) if bouche is None else bouche))
    if partie != 'bouche':
        for nom, cont in E.get('extras', {}).items():
            out.append(calque(nom, cont))
    out.insert(i_defs, '  <defs>\n    ' + '\n    '.join(defs) + '\n  </defs>')
    out.append('</svg>')
    return '\n'.join(out)


def rendre(svg_txt, png, dossier):
    tmp = os.path.join(dossier, '.tmp.svg')
    open(tmp, 'w').write(svg_txt)
    subprocess.run(['rsvg-convert', '-w', str(G), '-h', str(G), tmp, '-o', png], check=True)
    os.remove(tmp)


def fabriquer(perso, expr):
    dos = os.path.join(RAC, SORTIE, perso); os.makedirs(dos, exist_ok=True)
    s = svg_visage(perso, expr)
    open(os.path.join(dos, f'{expr}.svg'), 'w').write(s)
    if VARIANTE == 'chaine':   # décalques transparents pour la tête 3D, et rendu sur la tête
        os.makedirs(os.path.join(dos, 'png'), exist_ok=True)
        rendre(s, os.path.join(dos, 'png', f'{expr}.png'), dos)
        rendre(svg_visage(perso, expr, peau_visible=True), os.path.join(dos, f'{expr}-tete.png'), dos)
        return
    rendre(s, os.path.join(dos, f'{expr}.png'), dos)
    rendre(svg_visage(perso, expr, peau_visible=True), os.path.join(dos, f'{expr}-tete.png'), dos)
    # superposition à 50 % sur la référence recadrée
    E = P.PERSOS[perso]['expressions'][expr]
    refp = os.path.join(RAC, 'ref', 'visages', (E.get('ref') or f'{perso}-{expr}-01') + '.png')
    if os.path.exists(refp):
        r = Image.open(refp).convert('RGBA')
        v = Image.open(os.path.join(dos, f'{expr}.png')).convert('RGBA')
        comp = Image.alpha_composite(r, v)
        Image.blend(r, comp, 0.5).convert('RGB').save(os.path.join(dos, f'{expr}-calque50.png'))


if __name__ == '__main__':
    cibles = sys.argv[1:] or [p for p in P.PERSOS]
    for c in cibles:
        p, _, e = c.partition(':')
        for ex in ([e] if e else list(P.PERSOS[p]['expressions'])):
            fabriquer(p, ex)
            print('ok', p, ex)
