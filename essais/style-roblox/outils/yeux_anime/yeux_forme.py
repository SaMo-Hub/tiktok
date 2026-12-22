#!/usr/bin/python3
"""Nos formes d'yeux + un iris d'anime refait proprement (21/12/2026, Sacha : « essaie d'avoir une forme proche des nôtres »).
Contours (ouverture, masse des cils, aile, contour bas) = calques des yeux modèles `outils/yeux2/modele/oeil-NN.json`,
repris tels quels (pas de pli : retiré à la demande de Sacha). Intérieur redessiné : blanc, ombre de paupière, iris
(dégradé, stries, croissant, anneau, liseré), pupille, reflets (même côté sur les deux yeux), comme dans yeux_anime.py.
Usage : /usr/bin/python3 outils/yeux_anime/yeux_forme.py → out/t4/roi-demon/yeux-anime/forme-*.svg|png + planche-formes.jpg
"""
import json, math, os, subprocess
from PIL import Image, ImageDraw, ImageFont
from yeux_anime import mix, bez, chemin

ICI = os.path.dirname(os.path.abspath(__file__))
MOD = os.path.join(ICI, "../yeux2/modele")
OUT = os.path.join(ICI, "../../out/t4/roi-demon/yeux-anime")


def iris(ix, iy, r, c, uid, sens, fente=False, pupille=0.40, reflets=3, ry=None, haut_vis=None):
    ry = ry or r
    hv = haut_vis if haut_vis is not None else iy - ry   # haut visible de l'iris (sous la paupière)
    fonce, tres = mix(c, "#000000", 0.55), mix(c, "#000000", 0.82)
    clair, eclat = mix(c, "#ffffff", 0.42), mix(c, "#ffffff", 0.72)
    defs = (f'<clipPath id="ci{uid}"><ellipse cx="{ix:.1f}" cy="{iy:.1f}" rx="{r:.1f}" ry="{ry:.1f}"/></clipPath>'
            f'<linearGradient id="gi{uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{fonce}"/><stop offset="0.38" stop-color="{c}"/>'
            f'<stop offset="0.8" stop-color="{clair}"/><stop offset="1" stop-color="{eclat}"/></linearGradient>')
    st = []
    for k in range(22):
        a = k / 22 * 2 * math.pi + 0.07
        r0, r1 = (0.48 if k % 2 else 0.55), (0.9 if k % 3 else 0.82)
        st.append(f'M{ix + r * r0 * math.cos(a):.1f},{iy + ry * r0 * math.sin(a):.1f} L{ix + r * r1 * math.cos(a):.1f},{iy + ry * r1 * math.sin(a):.1f}')
    g = ['<g id="Iris">',
         f'<ellipse id="Disque" cx="{ix:.1f}" cy="{iy:.1f}" rx="{r:.1f}" ry="{ry:.1f}" fill="url(#gi{uid})"/>',
         f'<path id="Stries" d="{" ".join(st)}" stroke="{tres}" stroke-width="{r * 0.035:.1f}" stroke-linecap="round" opacity="0.22" fill="none"/>',
         f'<g id="Croissant" clip-path="url(#ci{uid})"><ellipse cx="{ix:.1f}" cy="{iy + ry * 0.62:.1f}" rx="{r * 0.78:.1f}" ry="{ry * 0.42:.1f}" fill="{eclat}" opacity="0.5"/>'
         f'<ellipse cx="{ix:.1f}" cy="{iy + ry * 0.9:.1f}" rx="{r * 0.7:.1f}" ry="{ry * 0.28:.1f}" fill="{clair}" opacity="0.45"/></g>',
         f'<ellipse id="Anneau" cx="{ix:.1f}" cy="{iy:.1f}" rx="{r * 0.6:.1f}" ry="{ry * 0.6:.1f}" fill="none" stroke="{tres}" stroke-width="{r * 0.05:.1f}" opacity="0.4"/>',
         f'<ellipse id="Liseré" cx="{ix:.1f}" cy="{iy:.1f}" rx="{r * 0.955:.1f}" ry="{ry * 0.955:.1f}" fill="none" stroke="{fonce}" stroke-width="{r * 0.075:.1f}"/>',
         '</g>']
    if fente:
        g.append(f'<ellipse id="Pupille" cx="{ix:.1f}" cy="{iy:.1f}" rx="{r * 0.13:.1f}" ry="{ry * 0.62:.1f}" fill="{tres}"/>')
    else:
        py = max(iy - ry * 0.04, hv + ry * pupille * 0.9)
        g.append(f'<ellipse id="Pupille" cx="{ix:.1f}" cy="{py:.1f}" rx="{r * pupille:.1f}" ry="{ry * pupille * 1.08:.1f}" fill="{mix(c, "#000000", 0.9)}"/>')
    hx, hy = ix - sens * r * 0.34, max(iy - ry * 0.32, hv + ry * 0.26)
    refl = [f'<g id="Reflet grand"><ellipse cx="{hx:.1f}" cy="{hy:.1f}" rx="{r * 0.29:.1f}" ry="{ry * 0.22:.1f}" transform="rotate({-28 * sens} {hx:.1f} {hy:.1f})" fill="#ffffff"/></g>',
            f'<g id="Reflet petit"><circle cx="{ix + sens * r * 0.36:.1f}" cy="{iy + ry * 0.34:.1f}" r="{r * 0.11:.1f}" fill="#ffffff"/></g>']
    if reflets >= 3:
        refl.append(f'<g id="Étincelle"><circle cx="{ix + sens * r * 0.1:.1f}" cy="{max(iy - ry * 0.5, hv + ry * 0.12):.1f}" r="{r * 0.055:.1f}" fill="#ffffff" opacity="0.9"/></g>')
    return defs, "\n".join(g), "\n".join(refl)


def oeil_modele(nn, c, uid, sens=1, fente=False, pupille=0.40, iris_k=1.0, iris_dy=0.0, reflets=3):
    """Un œil dans le repère du modèle (576 × 384). sens = +1 : œil tel quel ; -1 : œil miroir (les reflets sont
    compensés pour rester du même côté après le miroir appliqué par l'appelant)."""
    m = json.load(open(os.path.join(MOD, f"oeil-{nn}.json")))
    cq = m["calques"]
    ix, iy, rx, ry = m["iris"]
    rx, ry, iy = rx * iris_k, ry * iris_k, iy + iris_dy
    U = m["U"]
    ombre = U + [(x, y + 46) for x, y in reversed(U)]
    Us = sorted(U)
    uy_ix = min(Us, key=lambda q: abs(q[0] - ix))[1]
    hv = max(iy - ry, uy_ix + 6)
    di, gi, gr = iris(ix, iy, rx, c, uid, sens, fente, pupille, reflets, ry, hv)
    defs = (f'<clipPath id="co{uid}"><path d="{cq["ouverture"]["d"]}"/></clipPath>{di}'
            f'<linearGradient id="gb{uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6e2ee"/><stop offset="0.45" stop-color="#ffffff"/></linearGradient>'
            f'<linearGradient id="go{uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1830" stop-opacity="0.32"/><stop offset="1" stop-color="#2a1830" stop-opacity="0"/></linearGradient>')
    encre = cq.get("encre", "#0e0605")
    g = [f'<g id="Intérieur" clip-path="url(#co{uid})">',
         f'<path id="Blanc" d="{cq["ouverture"]["d"]}" fill="url(#gb{uid})"/>', gi,
         f'<path id="Ombre paupière" d="{chemin(ombre)}" fill="url(#go{uid})"/>', gr, '</g>',
         '<g id="Paupière bas">' + "".join(f'<path d="{p["d"]}" fill="{p.get("fill", encre)}"/>' for p in cq["bas"]) + '</g>',
         '<g id="Paupière haut et cils">' + "".join(f'<path d="{p["d"]}" fill="{p.get("fill", encre)}"/>' for p in cq["masse"]) + '</g>']
    return defs, "\n".join(g), m


# ------------------------------------------------------------------ contour simple et propre (22/12 : « trop de détails, je veux plus simple, vecteurs propres »)
def lisser(pts, k=5, tours=3):
    for _ in range(tours):
        q = [pts[0]]
        for i in range(1, len(pts) - 1):
            a, b = max(0, i - k), min(len(pts), i + k + 1)
            q.append((sum(x for x, _ in pts[a:b]) / (b - a), sum(y for _, y in pts[a:b]) / (b - a)))
        q.append(pts[-1]); pts = q
    return pts


def courbe(pts):
    """Chemin SVG lisse (Catmull-Rom → Bézier) à travers des points : peu de nœuds, propre dans Figma."""
    pts = pts[::3] + ([pts[-1]] if (len(pts) - 1) % 3 else [])
    d = f"M{pts[0][0]:.1f},{pts[0][1]:.1f}"
    for i in range(len(pts) - 1):
        p0, p1, p2, p3 = pts[max(0, i - 1)], pts[i], pts[i + 1], pts[min(len(pts) - 1, i + 2)]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f" C{c1[0]:.1f},{c1[1]:.1f} {c2[0]:.1f},{c2[1]:.1f} {p2[0]:.1f},{p2[1]:.1f}"
    return d


def oeil_simple(nn, c, uid, sens=1, fente=False, pupille=0.40, iris_k=1.0, iris_dy=0.0, reflets=3, trait=0.075, aile=0.11,
                aile_monte=0.04, bas_frac=0.5, cil=False):
    m = json.load(open(os.path.join(MOD, f"oeil-{nn}.json")))
    ix, iy, rx, ry = m["iris"]
    rx, ry, iy = rx * iris_k, ry * iris_k, iy + iris_dy
    U = sorted(m["U"]); L = sorted(m["L"])
    U, L = lisser(U), lisser(L)
    L[0], L[-1] = U[0], U[-1]                       # les deux paupières se rejoignent aux coins
    W = U[-1][0] - U[0][0]
    ouverture = U + list(reversed(L))[1:-1]
    d_ouv = courbe(U) + " " + courbe(list(reversed(L))).replace("M", "L", 1) + " Z"
    hv = max(iy - ry, min(U, key=lambda q: abs(q[0] - ix))[1] + 6)
    di, gi, gr = iris(ix, iy, rx, c, uid, sens, fente, pupille, reflets, ry, hv)
    ombre = U + [(x, y + 0.11 * W) for x, y in reversed(U)]
    # trait de la paupière haute : fin côté nez (début de U), épais côté tempe (fin de U), puis aile
    nh = []
    for i in range(len(U)):
        a, b = U[max(0, i - 1)], U[min(len(U) - 1, i + 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]; Lg = math.hypot(dx, dy) or 1
        nh.append((dy / Lg, -dx / Lg))
    ep = lambda t: trait * W * (0.22 + 0.78 * min(1, t * 1.25) ** 1.3)
    dessus = [(x + nx * ep(i / (len(U) - 1)), y + ny * ep(i / (len(U) - 1))) for i, ((x, y), (nx, ny)) in enumerate(zip(U, nh))]
    (xa, ya), (xb, yb) = U[-6], U[-1]
    dl = math.hypot(xb - xa, yb - ya) or 1
    pointe = (xb + (xb - xa) / dl * aile * W, yb + (yb - ya) / dl * aile * W - aile_monte * W)
    d_haut = courbe(U) + f" L{pointe[0]:.1f},{pointe[1]:.1f} " + courbe(list(reversed(dessus))).replace("M", "L", 1) + " Z"
    # trait bas : côté tempe seulement, effilé aux deux bouts
    Lr = list(reversed(L))                          # de la tempe vers le nez
    n = max(4, int(len(Lr) * bas_frac))
    seg = Lr[:n]
    bas_ep = trait * W * 0.28
    sous = []
    for i in range(n):
        a, b = seg[max(0, i - 1)], seg[min(n - 1, i + 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]; Lg = math.hypot(dx, dy) or 1
        e = bas_ep * math.sin(math.pi * (0.08 + 0.84 * i / (n - 1)))
        sous.append((seg[i][0] + dy / Lg * e * -1, seg[i][1] - dx / Lg * e * -1))
    d_bas = courbe(seg) + " " + courbe(list(reversed(sous))).replace("M", "L", 1) + " Z"
    cil_svg = ""
    if cil:
        (x, y), (nx, ny) = dessus[-8], nh[-8]
        Lc = trait * W * 1.6
        tip = (x + nx * Lc + Lc * 0.8, y + ny * Lc - Lc * 0.2)
        b1, b2 = dessus[-11], dessus[-6]
        ctl = (x + nx * Lc * 0.6 + Lc * 0.1, y + ny * Lc * 0.6)
        cil_svg = f'<path id="Cil" d="M{b1[0]:.1f},{b1[1]:.1f} Q{ctl[0]:.1f},{ctl[1]:.1f} {tip[0]:.1f},{tip[1]:.1f} Q{ctl[0] + Lc * 0.25:.1f},{ctl[1] + Lc * 0.15:.1f} {b2[0]:.1f},{b2[1]:.1f} Z" fill="#1a1014"/>'
    defs = (f'<clipPath id="co{uid}"><path d="{d_ouv}"/></clipPath>{di}'
            f'<linearGradient id="gb{uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6e2ee"/><stop offset="0.45" stop-color="#ffffff"/></linearGradient>'
            f'<linearGradient id="go{uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1830" stop-opacity="0.3"/><stop offset="1" stop-color="#2a1830" stop-opacity="0"/></linearGradient>')
    g = [f'<g id="Intérieur" clip-path="url(#co{uid})">', f'<path id="Blanc" d="{d_ouv}" fill="url(#gb{uid})"/>', gi,
         f'<path id="Ombre paupière" d="{chemin(ombre)}" fill="url(#go{uid})"/>', gr, '</g>',
         f'<path id="Paupière bas" d="{d_bas}" fill="#3a2226"/>', f'<path id="Paupière haut" d="{d_haut}" fill="#1a1014"/>', cil_svg]
    return defs, "\n".join(g), m


def sourcil(cx, cy, W, cote, ep, pente, encre):
    X = lambda x: cx + cote * x
    sy0, sy1 = cy + pente, cy - pente
    sb = bez((X(-W * 0.48), sy0), (X(-W * 0.1), sy0 - 12), (X(W * 0.3), sy1 - 10), (X(W * 0.56), sy1), 30)
    dessus = [(x, y - ep * (1 - 0.65 * (i / 30))) for i, (x, y) in enumerate(sb)]
    return f'<path id="{"Sourcil droit" if cote > 0 else "Sourcil gauche"}" d="{chemin(sb + list(reversed(dessus)))}" fill="{encre}"/>'


def bornes(m):
    import re
    pts = []
    for c in m["calques"]["masse"]:
        v = [float(x) for x in re.findall(r"-?\d+\.?\d*", c["d"])]
        pts += list(zip(v[0::2], v[1::2]))
    xs = [x for x, _ in m["U"]] + [x for x, _ in m["L"]]
    return min(xs), max(xs), min(y for _, y in pts)


def visage(p, nom):
    m = json.load(open(os.path.join(MOD, f"oeil-{p['nn']}.json")))
    ix, iy = m["iris"][0], m["iris"][1]
    x0, x1, ytop = bornes(m)
    s = p.get("largeur", 300) / (x1 - x0)
    p = dict(p, sourcil_y=p.get("sourcil_y", -((iy - ytop) * s) - 34))
    e = p.get("ecart", 225)
    defs, groupes = [], []
    for cote, uid in ((1, "d"), (-1, "g")):
        cx = 500 + cote * e
        d, g, _ = oeil_simple(p["nn"], p["c"], uid + nom, sens=cote, fente=p.get("fente", False), pupille=p.get("pupille", 0.40),
                               iris_k=p.get("iris_k", 1.0), iris_dy=p.get("iris_dy", 0.0), reflets=p.get("reflets", 3), cil=p.get("cil", False))
        defs.append(d)
        # l'iris du modèle se pose au point (cx, 480) ; miroir pour l'œil de gauche
        tr = f"translate({cx:.1f},480) scale({cote * s:.3f},{s:.3f}) translate({-ix:.1f},{-iy:.1f})"
        groupes.append(f'<g id="{"Œil droit" if cote > 0 else "Œil gauche"}" transform="{tr}">{g}</g>')
        groupes.append(sourcil(cx, 480 + p.get("sourcil_y", -95), 260, cote, p.get("sourcil_ep", 18), p.get("sourcil_pente", -5), "#24161c"))
    peau = p.get("peau", "#f3cfb3")
    rouge = '<g id="Rougeurs" opacity="0.3"><ellipse cx="265" cy="605" rx="70" ry="24" fill="#f08a8a"/><ellipse cx="735" cy="605" rx="70" ry="24" fill="#f08a8a"/></g>' if p.get("rougeurs") else ""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="600" height="600"><defs>{"".join(defs)}</defs>'
            f'<rect id="Tête" x="40" y="40" width="920" height="920" rx="190" fill="{peau}"/>{rouge}{"".join(groupes)}'
            f'<path id="Bouche" d="M455,720 Q500,730 545,718" stroke="#8a5a50" stroke-width="7" fill="none" stroke-linecap="round"/></svg>')


def gros_plan(p, nom):
    d, g, m = oeil_simple(p["nn"], p["c"], "gp" + nom, fente=p.get("fente", False), pupille=p.get("pupille", 0.40),
                          iris_k=p.get("iris_k", 1.0), iris_dy=p.get("iris_dy", 0.0), reflets=p.get("reflets", 3), cil=p.get("cil", False))
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="30 30 540 340" width="760" height="479"><defs>{d}</defs>'
            f'<rect x="0" y="0" width="576" height="384" fill="{p.get("peau", "#f3cfb3")}"/>{g}</svg>')


PERSOS = [
    ("Haru (œil 141)", dict(nn="141", c="#7458c8", sourcil_pente=-6)),
    ("Haru Roi Démon (141 rouge)", dict(nn="141", c="#e8283a", sourcil_pente=-6)),
    ("Haru pupille fendue", dict(nn="141", c="#e8283a", fente=True, sourcil_pente=-6)),
    ("Aiko (œil 142)", dict(nn="142", c="#52b23a", largeur=300, pupille=0.28, cil=True, rougeurs=True, sourcil_ep=14, sourcil_pente=3)),
    ("Tenzo (œil 143)", dict(nn="143", c="#d29a2e", largeur=290, reflets=2, peau="#eec7a8", sourcil_ep=22, sourcil_pente=7)),
    ("Moqueur (œil 144)", dict(nn="144", c="#3f8ae0", largeur=300)),
    ("Kael (œil 14, référence)", dict(nn="14", c="#c9572e", largeur=300)),
]


def rendre(svg, nom):
    p = os.path.join(OUT, nom + ".svg"); open(p, "w").write(svg)
    png = os.path.join(OUT, nom + ".png"); subprocess.run(["rsvg-convert", "-o", png, p], check=True)
    return Image.open(png).convert("RGB")


if __name__ == "__main__":
    POL = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"
    f1, f2 = ImageFont.truetype(POL, 40), ImageFont.truetype(POL, 24)
    C, n = 330, len(PERSOS)
    faces = [rendre(visage(p, f"f{i}"), f"forme-visage-{i + 1}").resize((C, C), Image.LANCZOS) for i, (_, p) in enumerate(PERSOS)]
    gros = [rendre(gros_plan(p, f"g{i}"), f"forme-oeil-{i + 1}") for i, (_, p) in enumerate(PERSOS)]
    gros = [g.resize((C, int(g.height * C / g.width)), Image.LANCZOS) for g in gros]
    W, H = 30 + n * (C + 20), 90 + 36 + C + 20 + gros[0].height + 40
    P = Image.new("RGB", (W, H), (24, 22, 28)); d = ImageDraw.Draw(P)
    d.text((30, 20), "Nos formes d'yeux, contour simplifié (un trait + une aile) + iris d'anime", font=f1, fill=(240, 236, 230))
    for i, (nom, _) in enumerate(PERSOS):
        x = 30 + i * (C + 20)
        d.text((x, 90), nom, font=f2, fill=(255, 214, 80))
        P.paste(faces[i], (x, 126)); P.paste(gros[i], (x, 126 + C + 20))
    P.save(os.path.join(OUT, "planche-formes.jpg"), quality=92)
    print(os.path.join(OUT, "planche-formes.jpg"), P.size)
