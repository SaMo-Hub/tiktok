"""Moteur des visages (brique J1, style Historically) : visage type de la chaîne, SVG en calques nommés + PNG.

Une seule tête (disque blanc, ombre propre en croissant, contour brun très sombre), un seul œil de base (petit
ovale noir plein) décliné par paramètres (mi-clos sous paupière plate à cil, fermé en arc, vide cerclé, trait
plissé, chevron), des sourcils facultatifs (trait court effilé), un jeu de bouches (trait, « D », « O ») et un
calque `marques` hors des traits (larme, sueur, veine). Une expression = un jeu de paramètres (expressions.py).
Les versions v1-v7 (base Jackson) se refont avec visages_jackson_v7.py.

usage : visages.py vN [expr ...]      (rien = toutes + 'base', le visage de base de la fiche)  ->  briques/visage/vN/<expr>.svg et .png (1024, fond transparent)
"""
import math, os, subprocess, sys

ICI = os.path.dirname(os.path.abspath(__file__))
RAC = os.path.normpath(os.path.join(ICI, '..'))
sys.path.insert(0, ICI)
import expressions as X  # noqa: E402

G = 1024
YEUX = {'g': (362.0, 480.0), 'd': (662.0, 480.0)}
C = X.COULEURS


# ---------------- géométrie ----------------
def f(v):
    return f'{v:.1f}'


def pt(p):
    return f'{f(p[0])} {f(p[1])}'


def rot(p, c, deg):
    a = math.radians(deg); x, y = p[0] - c[0], p[1] - c[1]
    return (c[0] + x * math.cos(a) - y * math.sin(a), c[1] + x * math.sin(a) + y * math.cos(a))


def catmull(ps):
    """Suite de courbes de Bézier cubiques passant par les points ps (sans le M initial)."""
    s = []; n = len(ps)
    for i in range(n - 1):
        p0 = ps[i - 1] if i > 0 else ps[i]; p1, p2 = ps[i], ps[i + 1]
        p3 = ps[i + 2] if i + 2 < n else ps[i + 1]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        s.append(f'C {pt(c1)} {pt(c2)} {pt(p2)}')
    return ' '.join(s)


def lisse(ps, n=40):
    """Rééchantillonne une ligne brisée en courbe douce (Catmull-Rom), n+1 points."""
    out = []; m = len(ps) - 1
    for k in range(n + 1):
        u = k / n * m; i = min(int(u), m - 1); t = u - i
        p0 = ps[max(i - 1, 0)]; p1 = ps[i]; p2 = ps[i + 1]; p3 = ps[min(i + 2, m)]
        out.append(tuple(0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t
                               + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t ** 3) for j in (0, 1)))
    return out


def ferme_lisse(ps):
    """Contour fermé passant par les points ps (Catmull-Rom bouclé) : coins arrondis, forme libre."""
    n = len(ps); d = f'M {pt(ps[0])}'
    for i in range(n):
        p0, p1, p2, p3 = ps[i - 1], ps[i], ps[(i + 1) % n], ps[(i + 2) % n]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f' C {pt(c1)} {pt(c2)} {pt(p2)}'
    return d + ' Z'


def ellipse(c, rx, ry, deg=0.0):
    k = 0.5523
    q = [(rx, 0), (rx, k * ry), (k * rx, ry), (0, ry), (-k * rx, ry), (-rx, k * ry), (-rx, 0),
         (-rx, -k * ry), (-k * rx, -ry), (0, -ry), (k * rx, -ry), (rx, -k * ry), (rx, 0)]
    q = [rot((c[0] + x, c[1] + y), c, deg) for x, y in q]
    d = f'M {pt(q[0])}'
    for i in range(1, 13, 3):
        d += f' C {pt(q[i])} {pt(q[i + 1])} {pt(q[i + 2])}'
    return d + ' Z'


def fuseau(centre, ep_de):
    """Forme pleine autour d'une ligne centrale (liste de points), épaisseur ep_de(s), s de 0 à 1."""
    n = len(centre); haut, bas = [], []
    for i, p in enumerate(centre):
        a = centre[max(i - 1, 0)]; b = centre[min(i + 1, n - 1)]
        tx, ty = b[0] - a[0], b[1] - a[1]; L = math.hypot(tx, ty) or 1
        nx, ny = ty / L, -tx / L
        if i == 0:
            sg = -1 if ny > 0 else 1
        nx, ny = nx * sg, ny * sg        # même côté tout du long (pas de retournement dans les courbes)
        e = ep_de(i / (n - 1)) / 2
        haut.append((p[0] + nx * e, p[1] + ny * e)); bas.append((p[0] - nx * e, p[1] - ny * e))
    return f'M {pt(haut[0])} ' + catmull(haut) + f' L {pt(bas[-1])} ' + catmull(bas[::-1]) + ' Z'


def bout_rond(ep, mini=3.0, r=0.12):
    """Profil d'épaisseur : bouts arrondis courts (r = part de la longueur), plein au milieu."""
    def g(t):
        u = min(t, 1 - t) / r
        return mini + (ep - mini) * (math.sin(min(u, 1) * math.pi / 2) ** 0.6)
    return g


# ---------------- tête ----------------
# FICHE=1 : même tête et même lumière pour toutes les expressions (planche de visages d'un seul personnage) ;
# sinon chaque expression prend la tête de sa référence (comparaison J1).
FICHE = os.environ.get('FICHE') == '1'


def tete_de(e):
    return {} if FICHE else e.get('tete', {})


def geo_tete(e):
    B = X.BASE['tete']; t = tete_de(e)
    D = t.get('D', B['D']); return t.get('cx', B['cx']), t.get('cy', B['cy']), D / 2, B['contour_pct'] * D, D


def tete(e):
    B = X.BASE['tete']; t = tete_de(e)
    cx, cy, R, E, D = geo_tete(e)
    a = math.radians(t.get('ombre_angle', B['ombre_angle'])); w = t.get('ombre_pct', B['ombre_pct']) * D
    blanc = ellipse((cx, cy), R + 2, R + 2)
    decal = ellipse((cx - w * math.cos(a), cy - w * math.sin(a)), R + 2, R + 2)
    return [
        '<defs><clipPath id="masque_tete"><path d="%s"/></clipPath></defs>' % blanc,
        '<g id="tete"><path d="%s" fill="%s"/></g>' % (blanc, C['peau']),
        '<g id="ombre_propre" clip-path="url(#masque_tete)"><path d="%s %s" fill-rule="evenodd" fill="%s"/></g>'
        % (blanc, decal, C['ombre']),
        '<g id="contour_tete"><circle cx="%s" cy="%s" r="%s" fill="none" stroke="%s" stroke-width="%s"/></g>'
        % (f(cx), f(cy), f(R + E / 2 - 1), C['contour'], f(E + 2)),
    ]


# ---------------- yeux ----------------
def oeil(cote, p):
    """Un seul œil de base (ovale noir plein, BASE['oeil']) ; les formes ne sont que des réglages de ce calque."""
    B = X.BASE['oeil']; s = -1 if cote == 'g' else 1          # s : sens du nez vers l'extérieur
    dd = p.get('d', (0, 0)); c = (YEUX[cote][0] - s * dd[0], YEUX[cote][1] + dd[1])   # d : (vers le nez, vers le bas)
    ech = p.get('ech', 1.0); rx = B['rx'] * ech * p.get('larg', 1.0); ry = B['ry'] * ech * p.get('haut', 1.0)
    incl = p.get('incl', 0); ang = -incl if cote == 'g' else incl     # + : coin côté nez relevé
    forme = p.get('forme', 'ovale'); nom = 'oeil_' + cote; out = []
    if forme == 'ovale':
        d = ellipse(c, rx, ry, ang); fe = p.get('ferme', 0)
        if fe <= 0:
            return [f'<g id="{nom}"><path d="{d}" fill="{C["oeil"]}"/></g>']
        yc = c[1] - ry + 2 * ry * fe
        pente = math.radians(p.get('pente_paupiere', 0)) * (-s)      # + : côté nez plus bas
        dx, dy = math.cos(pente), math.sin(pente)
        p1 = (c[0] - 300 * dx, yc - 300 * dy); p2 = (c[0] + 300 * dx, yc + 300 * dy)
        coupe = f'M {pt(p1)} L {pt(p2)} L {f(p2[0])} {f(yc + 400)} L {f(p1[0])} {f(yc + 400)} Z'
        out.append(f'<defs><clipPath id="paupiere_coupe_{cote}"><path d="{coupe}"/></clipPath></defs>')
        out.append(f'<g id="{nom}" clip-path="url(#paupiere_coupe_{cote})"><path d="{d}" fill="{C["oeil"]}"/></g>')
        if p.get('paupiere', True):
            hw = rx * math.sqrt(max(0.0, 1 - ((yc - c[1]) / ry) ** 2))
            ep = p.get('ep_paupiere', B['ep_paupiere']); deb = p.get('deborde', B['deborde']); cil = p.get('cil', B['cil'])
            x_int = -s * hw * 0.85; x_ext = s * (hw + deb)
            def P(xr, up=0.0):
                return (c[0] + xr * dx, yc + xr * dy - up)
            pts = [P(x_int + (x_ext - x_int) * u) for u in (0, 0.33, 0.66, 1)]
            if cil:
                pts += [P(x_ext + s * cil * 0.45, cil * 0.55), P(x_ext + s * cil * 0.75, cil * 1.0)]
            cen = lisse(pts, 40); kc = 4 / (len(pts) - 1) if cil else 0
            prof = lambda t: (3 + (ep - 3) * min(1, t / 0.2) ** 0.7) if t < 1 - kc else max(3.0, ep * (1 - (t - (1 - kc)) / kc * 0.75))
            out.append(f'<g id="paupiere_{cote}"><path d="{fuseau(cen, prof)}" fill="{C["contour"]}"/></g>')
        return out
    if forme == 'blanc':                       # œil vide : ovale blanc cerné de noir, petite pupille ou rien
        d = ellipse(c, rx, ry, ang); ep = p.get('ep_anneau', B['ep_anneau'])
        out.append(f'<g id="{nom}"><path d="{d}" fill="{C["blanc_oeil"]}" stroke="{C["contour"]}" stroke-width="{f(ep)}"/>')
        for a0, a1, gap in p.get('arcs', []):        # larmes en arcs « (( » collés à l'œil (0° = vers le nez, + = vers le bas)
            pts = []
            for k in range(13):
                t = math.radians(a0 + (a1 - a0) * k / 12)
                pts.append((c[0] - s * (rx + gap) * math.cos(t), c[1] + (ry + gap) * math.sin(t)))
            out.append(f'<path d="{fuseau(pts, bout_rond(p.get("ep_arc", 10), 3, 0.3))}" fill="{C["contour"]}"/>')
        if p.get('ondule'):                             # paupière ondulée au-dessus de l'œil vide
            x0, x1, dy, amp, on = p['ondule']
            pts = [(c[0] - s * (x0 + (x1 - x0) * k / 30), c[1] - ry + dy + amp * math.sin(2 * math.pi * on * k / 30)) for k in range(31)]
            out.append(f'<path id="paupiere_{cote}" d="{fuseau(pts, bout_rond(p.get("ep_arc", 10), 3, 0.15))}" fill="{C["contour"]}"/>')
        if p.get('pupille'):
            px, py, pr = p['pupille']
            out.append(f'<g id="pupille_{cote}"><path d="{ellipse((c[0] + px, c[1] + py), pr, pr * 1.2)}" fill="{C["oeil"]}"/></g>')
        return out + ['</g>']
    if forme == 'arc':                         # œil fermé : arc épais (jamais un fil), petit cil relevé côté extérieur
        w = 2 * rx; cr = p.get('creux', 0.35 * ry); h1 = p.get('cil', 0.6 * ry); h2 = p.get('remonte', 0.1 * ry)
        loc = [(-0.5 * w - 0.06 * w, -h1), (-0.36 * w, cr * 0.75), (0.05 * w, cr), (0.5 * w, cr - h2)]
        pts = [rot((c[0] - s * x, c[1] + y), c, ang) for x, y in loc]   # x local : + vers le nez
        ep = p.get('ep', B['ep_paupiere'])
        out.append(f'<g id="{nom}"><path d="{fuseau(lisse(pts, 40), bout_rond(ep, 3, 0.18))}" fill="{C["contour"]}"/></g>')
        return out
    if forme == 'trait':                       # œil plissé fermé : trait épais incliné, plus gras côté nez
        w = 2 * rx; ep = p.get('ep', 20); cr = p.get('creux', 0)
        loc = [(-0.5 * w, 0), (-0.15 * w, cr * 0.8), (0.2 * w, cr), (0.5 * w, 0)]
        pts = [rot((c[0] - s * x, c[1] + y), c, ang) for x, y in loc]
        k = p.get('gras_nez', 0.7)
        prof = lambda t: 3 + (ep - 3) * (math.sin(math.pi * min(t / 0.9, 1) ** (1 / (1 + k))) ** 0.4 if t < 0.9 else (1 - t) / 0.1 * 0.8 + 0.2)
        out.append(f'<g id="{nom}"><path d="{fuseau(lisse(pts, 40), prof)}" fill="{C["contour"]}"/>')
        if p.get('sous'):                      # petite paupière basse (trait court sous l'œil plissé)
            sx, sy, sl = p['sous']; q0 = (YEUX[cote][0] - s * sx, YEUX[cote][1] + sy)
            sp = [(q0[0] + s * sl * u, q0[1] - 4 * (1 - 4 * u * u)) for u in (-0.5, -0.17, 0.17, 0.5)]
            out.append(f'<path id="paupiere_bas_{cote}" d="{fuseau(lisse(sp, 20), bout_rond(p.get("ep_sous", 10), 3, 0.25))}" fill="{C["contour"]}"/>')
        out.append('</g>')
        return out
    if forme == 'chevron':                     # cri : « > < »
        o = math.radians(p.get('ouverture', 22)); L = 1.6 * rx
        tip = (c[0] - s * 0.45 * L * math.cos(o), c[1]); bras = []
        for sg in (-1, 1):
            fin = (tip[0] + s * L * math.cos(o), tip[1] + sg * L * math.sin(o))
            cen = [(tip[0] + (fin[0] - tip[0]) * u, tip[1] + (fin[1] - tip[1]) * u) for u in [i / 12 for i in range(13)]]
            bras.append(fuseau(cen, lambda t: 3 + 15 * (1 - t) ** 0.7))
        out.append(f'<g id="{nom}" transform="rotate({f(ang)} {f(c[0])} {f(c[1])})">'
                   + ''.join(f'<path d="{b}" fill="{C["contour"]}"/>' for b in bras)
                   + f'<path d="{ellipse(tip, 9, 9)}" fill="{C["contour"]}"/></g>')
        return out
    raise ValueError(forme)


# ---------------- sourcils (absents par défaut) ----------------
def sourcil(cote, p):
    nom = 'sourcil_' + cote
    if not p:
        return [f'<g id="{nom}"/>']
    c = YEUX[cote]; E = (c[0] + p['ext'][0], c[1] + p['ext'][1]); I = (c[0] + p['int'][0], c[1] + p['int'][1])
    arc = p.get('arc', 0); ep = p.get('ep', X.BASE['sourcil']['ep']); gros = p.get('gros', 'int')
    M = ((E[0] + I[0]) / 2, (E[1] + I[1]) / 2); tx, ty = I[0] - E[0], I[1] - E[1]; L = math.hypot(tx, ty)
    nx, ny = ty / L, -tx / L
    if ny > 0: nx, ny = -nx, -ny
    pic = p.get('pic', 0.5)
    K = (E[0] + pic * tx + 2 * arc * nx, E[1] + pic * ty + 2 * arc * ny)
    cen = [((1 - s) ** 2 * E[0] + 2 * s * (1 - s) * K[0] + s * s * I[0],
            (1 - s) ** 2 * E[1] + 2 * s * (1 - s) * K[1] + s * s * I[1]) for s in [i / 30 for i in range(31)]]
    def prof(t):
        u = t if gros == 'int' else 1 - t                      # u = 1 au bout gras
        base = 0.3 + 0.7 * u ** 0.8 if gros != 'milieu' else math.sin(math.pi * t) ** 0.5
        bout = min(1, (1 - u) / 0.08) ** 0.5 if gros != 'milieu' else 1
        rond = min(1, u / 0.06) ** 0.5 if gros != 'milieu' else 1
        return 2.5 + (ep - 2.5) * base * min(rond, 1) * (1 if u < 0.93 else max(0.55, (1 - u) / 0.07))
    return [f'<g id="{nom}"><path d="{fuseau(cen, prof)}" fill="{C["contour"]}"/></g>']


# ---------------- bouches (une seule visible) ----------------
def bouche(p):
    B = X.BASE['bouche']; forme = p.get('forme', 'trait'); cx, cy = p.get('c', (512, 500)); l = p.get('l', 140)
    pente = p.get('pente', 0); out = []
    if forme == 'trait':
        arc = p.get('arc', 0); vg = p.get('vague', 0); on = p.get('ondes', 0); ch = p.get('chute_d', 0); cg = p.get('chute_g', 0)
        cen = []
        for i in range(41):
            u = i / 40 - 0.5
            y = (cy - arc * (1 - 4 * u * u) + vg * math.sin(2 * math.pi * on * (u + 0.5))
                 + ch * max(0, (u - 0.3) / 0.2) ** 2 + cg * max(0, (-u - 0.3) / 0.2) ** 2)
            cen.append(rot((cx + u * l, y), (cx, cy), pente))
        ep = p.get('ep', B['ep'])
        d = fuseau(cen, bout_rond(ep, 3, p.get('bout', 0.15)))
        out.append(f'<g id="bouche"><path d="{d}" fill="{C["contour"]}"/>')
        for cle, sg in (('crochet_d', 1), ('crochet_g', -1)):
            if p.get(cle):
                q = cen[-1] if sg > 0 else cen[0]; h = p[cle]
                tick = [(q[0] - sg * 2, q[1] - 0.25 * abs(h)), (q[0] + sg * 3, q[1] + 0.4 * h), (q[0] + sg * 1, q[1] + h)]
                out.append(f'<path d="{fuseau(lisse(tick, 12), bout_rond(ep * 0.95, 3, 0.3))}" fill="{C["contour"]}"/>')
        out.append('</g>')
        return out
    h = p.get('h', 60)
    if forme == 'poly':                          # bouche ouverte de forme libre (trapèze, coins qui tombent…)
        d = ferme_lisse(p['pts'])
        out.append(f'<defs><clipPath id="masque_bouche"><path d="{d}"/></clipPath></defs>')
        out.append(f'<g id="bouche"><g id="bouche_interieur"><path d="{d}" fill="{p.get("interieur", C["interieur"])}"/></g>')
        if p.get('langue'):
            lx, ly, lrx, lry = p['langue']
            out.append(f'<g id="langue" clip-path="url(#masque_bouche)"><path d="{ellipse((lx, ly), lrx, lry, p.get("langue_angle", 0))}" fill="{p.get("langue_couleur", C["langue"])}"/></g>')
        out.append(f'<g id="bouche_contour"><path d="{d}" fill="none" stroke="{C["contour"]}" stroke-width="{p.get("contour", B["contour"])}" stroke-linejoin="round"/></g></g>')
        return out
    if forme == 'D':
        ha = p.get('haut_arc', 4)
        haut = [(cx + (i / 20 - 0.5) * l, cy + ha * (1 - 4 * (i / 20 - 0.5) ** 2)) for i in range(21)]
        basp = [(cx + 0.5 * l * math.cos(t), cy + h * math.sin(t) ** p.get('rond', 1.0)) for t in [math.pi * i / 20 for i in range(21)]]
        pts = [rot(q, (cx, cy), pente) for q in haut + basp[1:-1]]
        d = f'M {pt(pts[0])} ' + catmull(pts[:21]) + ' ' + catmull(pts[20:] + [pts[0]]) + ' Z'
        lc = (cx + p.get('langue_dx', -0.1) * l, cy + 0.85 * h); lr = (0.28 * l, 0.36 * h)
    else:  # 'O'
        d = ellipse((cx, cy), l / 2, h / 2, pente)
        lc = (cx, cy + 0.36 * h); lr = (0.36 * l, 0.28 * h)
    lc = rot(lc, (cx, cy), pente)
    out.append(f'<defs><clipPath id="masque_bouche"><path d="{d}"/></clipPath></defs>')
    out.append(f'<g id="bouche"><g id="bouche_interieur"><path d="{d}" fill="{C["interieur"]}"/></g>')
    if p.get('langue', True):
        out.append(f'<g id="langue" clip-path="url(#masque_bouche)"><path d="{ellipse(lc, lr[0], lr[1], pente)}" fill="{C["langue"]}"/></g>')
    coin = ''
    if p.get('coin_g'):                        # coin gauche relevé en petit crochet (sourire en coin)
        q = rot((cx - 0.5 * l, cy), (cx, cy), pente); k = p['coin_g']
        cp = lisse([(q[0] + 0.25 * k, q[1] + 0.1 * k), q, (q[0] - 0.15 * k, q[1] - 0.6 * k), (q[0] + 0.1 * k, q[1] - k)], 16)
        coin = f'<path d="{fuseau(cp, bout_rond(p.get("contour", B["contour"]), 3, 0.3))}" fill="{C["contour"]}"/>'
    out.append(f'<g id="bouche_contour"><path d="{d}" fill="none" stroke="{C["contour"]}" stroke-width="{p.get("contour", B["contour"])}" '
               f'stroke-linejoin="round"/>{coin}</g></g>')
    return out


# ---------------- marques d'émotion (hors des traits) ----------------
def goutte_d(x, y, h, ang):
    w = 0.62 * h; pts = [(0, -h * 0.55), (w * 0.28, -h * 0.1), (w * 0.5, h * 0.18), (0, h * 0.45), (-w * 0.5, h * 0.18), (-w * 0.28, -h * 0.1)]
    pts = [rot((x + a, y + b), (x, y), ang) for a, b in pts]
    return f'M {pt(pts[0])} ' + catmull(pts + [pts[0]]) + ' Z'


def marques(ms):
    out = ['<g id="marques">']
    for m in ms or []:
        t = m['type']; x, y = m.get('c', (0, 0)); h = m.get('h', 60); a = m.get('angle', 0)
        if t == 'larme':
            out.append(f'<path d="{goutte_d(x, y, h, a)}" fill="{C["larme"]}" stroke="{C["larme_bord"]}" stroke-width="4"/>')
        elif t == 'sueur':
            out.append(f'<path d="{goutte_d(x, y, h, a)}" fill="{C["sueur"]}" stroke="{C["contour"]}" stroke-width="5"/>')
        elif t == 'veine' and m.get('pieces'):   # symbole de colère : coins rouges épais, pointe tournée vers le centre
            for (p1, sommet, p2) in m['pieces']:
                e = m.get('ep', 17)
                cen = lisse([p1, ((p1[0] + sommet[0]) / 2, (p1[1] + sommet[1]) / 2), sommet,
                             ((p2[0] + sommet[0]) / 2, (p2[1] + sommet[1]) / 2), p2], 40)
                prof = lambda t: 2.5 + (e - 2.5) * (math.sin(math.pi * t) ** 0.55)
                out.append(f'<path d="{fuseau(cen, prof)}" fill="{C["veine"]}" stroke="{C["veine_bord"]}" stroke-width="2" stroke-linejoin="round"/>')
        elif t == 'trait':   # pli, ride : trait sombre effilé libre
            out.append(f'<path d="{fuseau(lisse(m["pts"], 24), bout_rond(m.get("ep", 9), 2.5, 0.3))}" fill="{C["contour"]}"/>')
        elif t == 'veine':   # (ancienne forme) quatre crochets rouges en croix
            for k in range(4):
                b = a + 45 + 90 * k; r0, r1 = 0.18 * h, 0.5 * h
                p1 = rot((x + r0, y - 0.18 * h), (x, y), b); p2 = rot((x + r1, y - 0.06 * h), (x, y), b)
                p3 = rot((x + r1 * 0.95, y + 0.16 * h), (x, y), b)
                out.append(f'<path d="{fuseau(lisse([p1, p2, p3], 16), lambda t: 4 + 0.2 * h * math.sin(math.pi * t) ** 0.6)}" fill="{C["veine"]}"/>')
    return out + ['</g>']


def svg_visage(nom, e):
    corps = tete(e)
    for cote in 'gd':
        corps += oeil(cote, e.get('oeil_' + cote, e.get('oeil', {})))
    for cote in 'gd':
        corps += sourcil(cote, e.get('sourcil_' + cote))
    corps += bouche(e['bouche'])
    corps += marques(e.get('marques'))
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{G}" height="{G}" viewBox="0 0 {G} {G}">\n'
            f'<title>Visage {nom} (style Historically, visage type de la chaîne, J1)</title>\n' + '\n'.join(corps) + '\n</svg>\n')


def main():
    if len(sys.argv) < 2 or not sys.argv[1].startswith('v'):
        sys.exit(__doc__)
    v = sys.argv[1]; noms = sys.argv[2:] or ['base'] + list(X.EXPRESSIONS)
    dos = os.path.join(RAC, 'briques', 'visage', v); os.makedirs(dos, exist_ok=True)
    for n in noms:
        s = os.path.join(dos, n + '.svg')
        open(s, 'w').write(svg_visage(n, X.BASE_NEUTRE if n == 'base' else X.EXPRESSIONS[n]))
        subprocess.run(['rsvg-convert', '-w', str(G), '-h', str(G), s, '-o', os.path.join(dos, n + '.png')], check=True)
    print(dos, len(noms), 'visages')


if __name__ == '__main__':
    main()
