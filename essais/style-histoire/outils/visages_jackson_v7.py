"""ARCHIVE (v1-v7, base Jackson : cas particulier, pas la base). Moteur des visages (brique J1, style Historically) : SVG en calques nommés + PNG (rsvg-convert).

Un seul œil de base (ovale noir plein), un seul sourcil de base (coup de pinceau gris à contour noir,
effilé côté nez, fourchu côté extérieur), un jeu de bouches (trait en fuseau, « D » ouvert, « O » ouvert).
Chaque expression n'est qu'un jeu de paramètres (outils/expressions.py) appliqué à ces dessins.
Tête chauve : disque blanc, ombre propre en croissant, contour noir épais.

usage : visages.py vN [expr ...]      (rien = toutes)  ->  briques/visage/vN/<expr>.svg et .png (1024, fond transparent)
"""
import math, os, subprocess, sys

ICI = os.path.dirname(os.path.abspath(__file__))
RAC = os.path.normpath(os.path.join(ICI, '..'))
sys.path.insert(0, ICI)
import expressions_jackson_v7 as X  # noqa: E402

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
    s = []
    n = len(ps)
    for i in range(n - 1):
        p0 = ps[i - 1] if i > 0 else ps[i]
        p1, p2 = ps[i], ps[i + 1]
        p3 = ps[i + 2] if i + 2 < n else ps[i + 1]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        s.append(f'C {pt(c1)} {pt(c2)} {pt(p2)}')
    return ' '.join(s)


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
    """Forme pleine autour d'une ligne centrale (liste de points), épaisseur ep_de(s), s de 0 à 1.
    Les deux bouts sont pointus : c'est le trait effilé des bouches et des paupières."""
    n = len(centre); haut, bas = [], []
    for i, p in enumerate(centre):
        a = centre[max(i - 1, 0)]; b = centre[min(i + 1, n - 1)]
        tx, ty = b[0] - a[0], b[1] - a[1]; L = math.hypot(tx, ty) or 1
        nx, ny = ty / L, -tx / L
        if ny > 0: nx, ny = -nx, -ny          # normale vers le haut
        e = ep_de(i / (n - 1)) / 2
        haut.append((p[0] + nx * e, p[1] + ny * e)); bas.append((p[0] - nx * e, p[1] - ny * e))
    return f'M {pt(haut[0])} ' + catmull(haut) + f' L {pt(bas[-1])} ' + catmull(bas[::-1]) + ' Z'


# ---------------- tête ----------------
def tete(e):
    B = X.BASE['tete']; t = e.get('tete', {})
    th = math.radians(t.get('tourne', 0)); k = 1 / math.cos(th)
    R = B['R'] * k; E = B['contour'] * k
    cx = B['cx'] - B['decal_tourne'] * math.tan(th); cy = B['cy'] + t.get('dy', 0)
    a = math.radians(t.get('ombre_angle', 0)); w = t.get('ombre_largeur', 90)
    blanc = ellipse((cx, cy), R + 2, R + 2)
    decal = ellipse((cx - w * math.cos(a), cy - w * math.sin(a)), R + 2, R + 2)
    out = [
        '<defs><clipPath id="masque_tete"><path d="%s"/></clipPath></defs>' % blanc,
        '<g id="tete"><path d="%s" fill="%s"/></g>' % (blanc, C['peau']),
        '<g id="ombre_propre" clip-path="url(#masque_tete)"><path d="%s %s" fill-rule="evenodd" fill="%s"/></g>'
        % (blanc, decal, C['ombre']),
        '<g id="contour_tete"><circle cx="%s" cy="%s" r="%s" fill="none" stroke="%s" stroke-width="%s"/></g>'
        % (f(cx), f(cy), f(R + E / 2), C['contour'], f(E)),
    ]
    return out, th


# ---------------- yeux ----------------
def oeil(cote, p, th):
    B = X.BASE['oeil']; c = YEUX[cote]; s = -1 if cote == 'g' else 1   # s : sens du nez vers l'extérieur
    proche = 1 + 0.09 * math.sin(th) * (1 if cote == 'g' else -1)
    ech = p.get('ech', 1.0) * proche
    rx, ry = B['rx'] * ech, B['ry'] * ech
    incl = p.get('incl', 12); ang = -incl if cote == 'g' else incl
    forme = p.get('forme', 'ovale'); nom = 'oeil_' + cote; out = []
    if forme == 'ovale':
        d = ellipse(c, rx, ry, ang)
        fe = p.get('ferme', 0)
        if fe > 0:
            a = math.radians(ang); hv = math.sqrt((rx * math.sin(a)) ** 2 + (ry * math.cos(a)) ** 2)
            yc = c[1] - hv + 2 * hv * fe
            pente = math.radians(p.get('pente_paupiere', 0)) * (-s)   # + : côté nez plus bas
            dx, dy = math.cos(pente), math.sin(pente)
            p1 = (c[0] - 200 * dx, yc - 200 * dy); p2 = (c[0] + 200 * dx, yc + 200 * dy)
            coupe = f'M {pt(p1)} L {pt(p2)} L {f(p2[0])} {f(yc + 300)} L {f(p1[0])} {f(yc + 300)} Z'
            out.append(f'<defs><clipPath id="paupiere_coupe_{cote}"><path d="{coupe}"/></clipPath></defs>')
            out.append(f'<g id="{nom}" clip-path="url(#paupiere_coupe_{cote})"><path d="{d}" fill="{C["oeil"]}"/></g>')
            Lp = p.get('trait_paupiere', 0)
            if Lp:
                cen = [(c[0] + (u - 0.5) * Lp * dx, yc + (u - 0.5) * Lp * dy) for u in [i / 20 for i in range(21)]]
                pd = fuseau(cen, lambda t: 2 + 14 * math.sin(math.pi * t) ** 0.35)
                out.append(f'<g id="paupiere_{cote}"><path d="{pd}" fill="{C["contour"]}"/></g>')
        else:
            out.append(f'<g id="{nom}"><path d="{d}" fill="{C["oeil"]}"/></g>')
    elif forme == 'blanc':
        d = ellipse(c, rx * 0.80, ry * 0.92, ang)
        px, py = p.get('pupille', (0, 0)); pc = (c[0] + px * ech, c[1] + py * ech)
        out.append(f'<g id="{nom}"><path d="{d}" fill="{C["peau"]}" stroke="{C["contour"]}" stroke-width="{f(8 * ech)}"/>'
                   f'<g id="pupille_{cote}"><path d="{ellipse(pc, 6 * ech, 9 * ech, ang)}" fill="{C["oeil"]}"/></g></g>')
    elif forme == 'chevron':
        o = math.radians(p.get('ouverture', 22)); L = 1.8 * rx
        tip = (c[0] - s * 0.45 * L * math.cos(o), c[1])   # pointe côté nez
        bras = []
        for sg in (-1, 1):
            fin = (tip[0] + s * L * math.cos(o), tip[1] + sg * L * math.sin(o))
            cen = [(tip[0] + (fin[0] - tip[0]) * u, tip[1] + (fin[1] - tip[1]) * u) for u in [i / 12 for i in range(13)]]
            bras.append(fuseau(cen, lambda t: 3 + 19 * (1 - t) ** 0.7 if t > 0.05 else 22))
        tip_rond = ellipse(tip, 11, 11)
        out.append(f'<g id="{nom}" transform="rotate({f(ang)} {f(c[0])} {f(c[1])})">'
                   + ''.join(f'<path d="{b}" fill="{C["contour"]}"/>' for b in bras)
                   + f'<path d="{tip_rond}" fill="{C["contour"]}"/></g>')
    elif forme == 'arc':   # œil fermé heureux : arc épais, jamais un fil
        cen = [(c[0] + rx * math.cos(t), c[1] - 0.2 * ry + ry * 0.9 * -math.sin(t))
               for t in [math.pi * i / 20 for i in range(21)]]
        out.append(f'<g id="{nom}"><path d="{fuseau(cen, lambda t: 4 + 18 * math.sin(math.pi * t) ** 0.5)}" fill="{C["oeil"]}"/></g>')
    return out


# ---------------- sourcils ----------------
def sourcil(cote, p):
    B = X.BASE['sourcil']; c = YEUX[cote]
    E = (c[0] + p['ext'][0], c[1] + p['ext'][1]); I = (c[0] + p['int'][0], c[1] + p['int'][1])
    ep = p.get('ep', B['ep']); arc = p.get('arc', 0)
    M = ((E[0] + I[0]) / 2, (E[1] + I[1]) / 2)
    tx, ty = I[0] - E[0], I[1] - E[1]; L = math.hypot(tx, ty)
    nx, ny = ty / L, -tx / L
    if ny > 0: nx, ny = -nx, -ny
    pic = p.get('pic', 0.5)                                 # où tombe le sommet de la voûte (0 = extérieur, 1 = nez)
    K = (E[0] + pic * tx + 2 * arc * nx, E[1] + pic * ty + 2 * arc * ny)   # contrôle de la courbe quadratique
    def P(s):
        return ((1 - s) ** 2 * E[0] + 2 * s * (1 - s) * K[0] + s * s * I[0],
                (1 - s) ** 2 * E[1] + 2 * s * (1 - s) * K[1] + s * s * I[1])
    def N(s):
        a, b = P(max(s - 0.01, 0)), P(min(s + 0.01, 1)); gx, gy = b[0] - a[0], b[1] - a[1]; l = math.hypot(gx, gy)
        n = (gy / l, -gx / l)
        return n if n[1] <= 0 else (-n[0], -n[1])
    def T(s):   # épaisseur : pleine côté extérieur, effilée vers le nez
        return ep if s < 0.6 else ep * max(0.06, ((1 - s) / 0.4) ** 0.8)
    ss = [0.04 + 0.96 * i / 24 for i in range(25)]
    haut = [(P(s)[0] + N(s)[0] * T(s) / 2, P(s)[1] + N(s)[1] * T(s) / 2) for s in ss]
    bas = [(P(s)[0] - N(s)[0] * T(s) / 2, P(s)[1] - N(s)[1] * T(s) / 2) for s in ss]
    o = P(0); g = P(0.06); ox, oy = o[0] - g[0], o[1] - g[1]; ol = math.hypot(ox, oy); ox, oy = ox / ol, oy / ol
    n0 = N(0)
    dent_haut = (o[0] + n0[0] * ep * 0.5 + ox * ep * 0.22, o[1] + n0[1] * ep * 0.5 + oy * ep * 0.22)
    dent_bas = (o[0] - n0[0] * ep * 0.5 + ox * ep * 0.10, o[1] - n0[1] * ep * 0.5 + oy * ep * 0.10)
    creux = (P(0.13)[0] - n0[0] * ep * 0.04, P(0.13)[1] - n0[1] * ep * 0.04)
    d = (f'M {pt(dent_haut)} L {pt(haut[0])} ' + catmull(haut) + f' L {pt(bas[-1])} ' + catmull(bas[::-1])
         + f' L {pt(dent_bas)} L {pt(creux)} Z')
    # bande grise intérieure : même ligne centrale, plus mince (bord noir de B['contour'] px), un peu vers le haut
    bd = B['contour']; sg = [0.16 + 0.62 * i / 20 for i in range(21)]
    def Tg(s):
        return max(0.0, T(s) - 2 * bd) * (min(1, (s - 0.16) / 0.08) ** 0.5)
    cen = [(P(s)[0] + N(s)[0] * bd * 0.3, P(s)[1] + N(s)[1] * bd * 0.3) for s in sg]
    gh = [(c_[0] + N(s)[0] * Tg(s) / 2, c_[1] + N(s)[1] * Tg(s) / 2) for c_, s in zip(cen, sg)]
    gb = [(c_[0] - N(s)[0] * Tg(s) / 2, c_[1] - N(s)[1] * Tg(s) / 2) for c_, s in zip(cen, sg)]
    dg = f'M {pt(gh[0])} ' + catmull(gh) + f' L {pt(gb[-1])} ' + catmull(gb[::-1]) + ' Z'
    return [f'<g id="sourcil_{cote}"><path id="sourcil_{cote}_trait" d="{d}" fill="{C["contour"]}" stroke="{C["contour"]}" '
            f'stroke-width="1.5" stroke-linejoin="miter"/><path id="sourcil_{cote}_gris" d="{dg}" fill="{C["sourcil"]}"/></g>']


# ---------------- bouches ----------------
def bouche(p):
    B = X.BASE['bouche']; forme = p.get('forme', 'trait'); cx, cy = p['c']; l = p.get('l', 150)
    pente = p.get('pente', 0); out = []
    if forme == 'trait':
        arc = p.get('arc', 0); vg = p.get('vague', 0); on = p.get('ondes', 0); ch = p.get('chute_d', 0)
        cen = []
        for i in range(41):
            u = i / 40 - 0.5
            y = cy - arc * (1 - 4 * u * u) + vg * math.sin(2 * math.pi * on * (u + 0.5)) + ch * (u + 0.5) ** 2.5
            cen.append(rot((cx + u * l, y), (cx, cy), pente))
        ep = p.get('ep', B['ep'])
        k = p.get('fuseau_k', 1.0)   # < 1 : le plus épais glisse vers le bout gauche
        d = fuseau(cen, lambda t: 2 + ep * math.sin(math.pi * t ** k) ** 0.45)
        out.append(f'<g id="bouche"><path d="{d}" fill="{C["contour"]}"/></g>')
        return out
    h = p.get('h', 60)
    if forme == 'D':
        ha = p.get('haut_arc', 4)
        haut = [(cx + (i / 20 - 0.5) * l, cy + ha * (1 - 4 * (i / 20 - 0.5) ** 2)) for i in range(21)]
        basp = [(cx + 0.5 * l * math.cos(t), cy + h * math.sin(t)) for t in [math.pi * i / 20 for i in range(21)]]
        pts = [rot(q, (cx, cy), pente) for q in haut + basp[1:-1]]
        d = f'M {pt(pts[0])} ' + catmull(pts[:21]) + ' ' + catmull(pts[20:] + [pts[0]]) + ' Z'
        lc = (cx + 0.08 * l, cy + 0.78 * h); lr = (0.3 * l, 0.36 * h)
    else:  # 'O'
        d = ellipse((cx, cy), l / 2, h / 2, pente)
        lc = (cx, cy + 0.34 * h); lr = (0.32 * l, 0.25 * h)
    lc = rot(lc, (cx, cy), pente)
    fond = C['dents'] if p.get('dents') else C['interieur']
    out.append(f'<defs><clipPath id="masque_bouche"><path d="{d}"/></clipPath></defs>')
    out.append(f'<g id="bouche"><g id="bouche_interieur"><path d="{d}" fill="{fond}"/></g>')
    if p.get('langue'):
        out.append(f'<g id="langue" clip-path="url(#masque_bouche)"><path d="{ellipse(lc, lr[0], lr[1], pente)}" fill="{C["langue"]}"/></g>')
    out.append(f'<g id="bouche_contour"><path d="{d}" fill="none" stroke="{C["contour"]}" stroke-width="{B["contour"]}" '
               f'stroke-linejoin="round"/></g></g>')
    return out


def svg_visage(nom, e):
    corps, th = tete(e)
    for cote in 'gd':
        corps += oeil(cote, e.get('oeil_' + cote, {}), th)
    for cote in 'gd':
        corps += sourcil(cote, e['sourcil_' + cote])
    corps += bouche(e['bouche'])
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{G}" height="{G}" viewBox="0 0 {G} {G}">\n'
            f'<title>Visage {nom} (style Historically, J1)</title>\n' + '\n'.join(corps) + '\n</svg>\n')


def main():
    if len(sys.argv) < 2 or not sys.argv[1].startswith('v'):
        sys.exit(__doc__)
    v = sys.argv[1]; noms = sys.argv[2:] or list(X.EXPRESSIONS)
    dos = os.path.join(RAC, 'briques', 'visage', v); os.makedirs(dos, exist_ok=True)
    for n in noms:
        s = os.path.join(dos, n + '.svg')
        open(s, 'w').write(svg_visage(n, X.EXPRESSIONS[n]))
        subprocess.run(['rsvg-convert', '-w', str(G), '-h', str(G), s, '-o', os.path.join(dos, n + '.png')], check=True)
    print(dos, len(noms), 'visages')


if __name__ == '__main__':
    main()
