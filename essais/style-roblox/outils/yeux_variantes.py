"""Variantes de l'œil t4, en calques nommés (même structure que le composant Figma « Œil féroce »).

Chaque variante est décrite par quelques points (paupière du haut, du bas, dessus de la masse des cils, aile)
et ce script écrit un SVG par variante dans public/visages/yeux/, plus une planche de contrôle.
Usage : python3 outils/yeux_variantes.py   (puis rsvg-convert pour la planche)
"""
import math, os, subprocess, sys

ICI = os.path.dirname(os.path.abspath(__file__))
SORTIE = os.path.join(ICI, "..", "public", "visages", "yeux")
W = 464


def f(v):
    return f"{v:.1f}".rstrip("0").rstrip(".")


def cr(pts, debut=True):
    """Courbe de Catmull-Rom passant par pts, en segments cubiques."""
    d = f"M{f(pts[0][0])} {f(pts[0][1])} " if debut else ""
    n = len(pts)
    for i in range(n - 1):
        p0 = pts[max(i - 1, 0)]; p1 = pts[i]; p2 = pts[i + 1]; p3 = pts[min(i + 2, n - 1)]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f"C{f(c1[0])} {f(c1[1])} {f(c2[0])} {f(c2[1])} {f(p2[0])} {f(p2[1])} "
    return d


def dense(pts, n=14):
    """Échantillonne la courbe de Catmull-Rom passant par pts."""
    out = []
    m = len(pts)
    for i in range(m - 1):
        p0 = pts[max(i - 1, 0)]; p1 = pts[i]; p2 = pts[i + 1]; p3 = pts[min(i + 2, m - 1)]
        for j in range(n):
            t = j / n
            out.append(tuple(0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t
                                    + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t ** 3) for k in (0, 1)))
    out.append(tuple(pts[-1]))
    return out


def sur(pts, s):
    """Point et tangente à la fraction s (0..1) de la courbe lisse passant par pts."""
    pts = dense(pts) if len(pts) < 40 else pts
    longs = [math.dist(pts[i], pts[i + 1]) for i in range(len(pts) - 1)]
    cible = s * sum(longs)
    for i, l in enumerate(longs):
        if cible <= l or i == len(longs) - 1:
            k = min(max(cible / l, 0), 1)
            a, b = pts[i], pts[i + 1]
            return (a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k), ((b[0] - a[0]) / l, (b[1] - a[1]) / l)
        cible -= l


def cil(pts, s, long, angle, large, dedans=6, courbe=0.25):
    """Un cil : pointe courbe plantée sur la ligne pts à la fraction s. angle en degrés (0 = droite, 90 = haut)."""
    (x, y), (tx, ty) = sur(pts, s)
    a = math.radians(angle)
    dx, dy = math.cos(a), -math.sin(a)
    # base enfoncée dans la masse
    bx, by = x - dx * dedans, y - dy * dedans
    p1 = (bx - tx * large / 2, by - ty * large / 2)
    p2 = (bx + tx * large / 2, by + ty * large / 2)
    tip = (x + dx * long, y + dy * long)
    # courbure : point de contrôle décalé perpendiculairement
    nx, ny = -dy, dx
    m1 = ((p1[0] + tip[0]) / 2 + nx * long * courbe, (p1[1] + tip[1]) / 2 + ny * long * courbe)
    m2 = ((p2[0] + tip[0]) / 2 + nx * long * courbe, (p2[1] + tip[1]) / 2 + ny * long * courbe)
    return (f"M{f(p1[0])} {f(p1[1])} Q{f(m1[0])} {f(m1[1])} {f(tip[0])} {f(tip[1])} "
            f"Q{f(m2[0])} {f(m2[1])} {f(p2[0])} {f(p2[1])} Z")


def bande(pts, s0, s1, e, cote=1, n=22, pointe=0.55):
    """Bande effilée aux deux bouts le long de pts (de s0 à s1), du côté `cote` (1 = vers le bas)."""
    d = dense(pts)
    haut, bas = [], []
    for i in range(n + 1):
        k = i / n
        (x, y), (tx, ty) = sur(d, s0 + (s1 - s0) * k)
        ep = e * max(math.sin(math.pi * k), 0) ** pointe
        haut.append((x, y))
        bas.append((x - ty * ep * cote, y + tx * ep * cote))
    return cr(haut) + f"L{f(bas[-1][0])} {f(bas[-1][1])} " + cr(list(reversed(bas)), debut=False) + "Z"


def pupille(forme, cx, cy, r):
    if forme == "ronde":
        return f'<ellipse cx="{f(cx)}" cy="{f(cy)}" rx="{f(r)}" ry="{f(r * 1.08)}"/>'
    if forme == "fente":
        return (f'<path d="M{f(cx)} {f(cy - r * 2.1)} C{f(cx + r * .75)} {f(cy - r * .6)} {f(cx + r * .75)} {f(cy + r * .6)} {f(cx)} {f(cy + r * 2.1)} '
                f'C{f(cx - r * .75)} {f(cy + r * .6)} {f(cx - r * .75)} {f(cy - r * .6)} {f(cx)} {f(cy - r * 2.1)} Z"/>')
    if forme == "losange":
        return f'<path d="M{f(cx)} {f(cy - r * 1.5)} L{f(cx + r * .8)} {f(cy)} L{f(cx)} {f(cy + r * 1.5)} L{f(cx - r * .8)} {f(cy)} Z"/>'
    if forme == "etoile":
        p = []
        for i in range(8):
            a = math.pi * i / 4 - math.pi / 2
            rr = r * (1.45 if i % 2 == 0 else 0.42)
            p.append(f"{f(cx + math.cos(a) * rr)} {f(cy + math.sin(a) * rr)}")
        return f'<path d="M{" L".join(p)} Z"/>'
    raise ValueError(forme)


def oeil(v):
    H = v["H"]
    U, L = v["U"], v["L"]
    ep = v.get("epais", 1.4)
    T = [v["T"][0]] + [(u[0] + (t[0] - u[0]) * ep, u[1] + (t[1] - u[1]) * ep) for u, t in zip(v["U"][1:], v["T"][1:])]
    I, O = U[0], U[-1]
    aile = v["aile"]                       # points de l'aile, du dessus de la masse jusqu'à la pointe
    c = v["couleurs"]
    ouverture = cr(U) + cr(list(reversed(L)), debut=False) + "Z"
    # masse des cils : dessus (T), aile, retour sous l'aile vers le coin externe, puis bord de paupière à rebours
    masse = cr(T) + "".join(f"L{f(p[0])} {f(p[1])} " for p in aile) + f"L{f(O[0])} {f(O[1])} " + cr(list(reversed(U)), debut=False) + "Z"
    ix, iy, rx, ry = v["iris"]
    pr = v.get("pupille_r", rx * 0.3)
    px, py = v.get("pupille_pos", (ix, iy + ry * 0.06))
    cils = "".join(f'<path d="{cil(T, *a)}" fill="{c["cils"]}"/>' for a in v.get("cils", []))
    cils_bas = "".join(f'<path d="{cil(L, *a)}" fill="{c["bas"]}"/>' for a in v.get("cils_bas", []))
    # ligne du bas (colorée, jamais noire) et pli de paupière
    b0, b1, be = v.get("bas", (0.35, 1.0, 5))
    ligne_bas = bande(L, b0, b1, be, cote=1)
    pli = ""
    if v.get("pli"):
        P = v["pli"]
        pli = f'<g id="08 Pli de paupiere"><path d="{bande(P, 0, 1, 3.4, cote=-1)}" fill="{c["pli"]}"/></g>'
    # brillance de la paupière : bande claire dans la masse des cils
    g0, g1 = v.get("brillance", (0.18, 0.8))
    brill = bande([((T[i][0] + U[i][0]) / 2, (T[i][1] * 0.62 + U[i][1] * 0.38)) for i in range(min(len(T), len(U)))], g0, g1, 3.6, cote=-1)
    # ombre portée de la paupière sur le blanc
    ombre = cr(U) + f"L{f(O[0])} {f(O[1] + v['ombre'])} " + cr([(p[0], p[1] + v["ombre"]) for p in reversed(U)], debut=False) + "Z"
    oi = v.get("ombre_iris", ry * 0.62)
    ombre_iris = (f"M0 0 L{W} 0 L{W} {f(O[1] + oi)} " + cr([(p[0], p[1] + oi) for p in reversed(U)], debut=False) + "L0 0 Z")
    ra, rb = rx * 0.6, ry * 0.6
    anneau = (f"M{f(ix - ra)} {f(iy + ry * .1)} A{f(ra)} {f(rb)} 0 1 0 {f(ix + ra)} {f(iy + ry * .1)} A{f(ra)} {f(rb)} 0 1 0 {f(ix - ra)} {f(iy + ry * .1)} Z "
              f"M{f(ix - ra + 5)} {f(iy + ry * .1)} A{f(ra - 5)} {f(rb - 5)} 0 1 1 {f(ix + ra - 5)} {f(iy + ry * .1)} A{f(ra - 5)} {f(rb - 5)} 0 1 1 {f(ix - ra + 5)} {f(iy + ry * .1)} Z")
    rayons = ""
    for i in range(18):
        a = math.pi * (0.06 + 0.88 * (i + 0.5) / 18) + (0.05 if i % 2 else -0.04)
        r0, r1 = (0.66 if i % 3 else 0.56), 0.98
        l = 0.035 if i % 2 else 0.02
        rayons += (f"M{f(ix + math.cos(a - l) * rx * r1)} {f(iy + math.sin(a - l) * ry * r1)} L{f(ix + math.cos(a) * rx * r0)} {f(iy + math.sin(a) * ry * r0)} "
                   f"L{f(ix + math.cos(a + l) * rx * r1)} {f(iy + math.sin(a + l) * ry * r1)} Z ")
    lueur = (f"M{f(ix - rx * .5)} {f(iy + ry * .62)} C{f(ix - rx * .2)} {f(iy + ry * .5)} {f(ix + rx * .3)} {f(iy + ry * .5)} {f(ix + rx * .58)} {f(iy + ry * .66)} "
             f"C{f(ix + rx * .3)} {f(iy + ry * .92)} {f(ix - rx * .25)} {f(iy + ry * .94)} {f(ix - rx * .5)} {f(iy + ry * .62)} Z")
    reflets = "".join(
        f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="{f(a)}" ry="{f(b)}" transform="rotate({r} {f(x)} {f(y)})" fill="{col}"/>'
        for (x, y, a, b, r, col) in v["reflets"])
    motif = v.get("motif", "")
    nom = v["nom"]
    return f'''<svg width="{W}" height="{H}" viewBox="0 0 {W} {H}" fill="none" xmlns="http://www.w3.org/2000/svg">
<defs>
<clipPath id="ouv-{nom}"><path d="{ouverture}"/></clipPath>
<clipPath id="disque-{nom}"><ellipse cx="{f(ix)}" cy="{f(iy)}" rx="{f(rx)}" ry="{f(ry)}"/></clipPath>
<linearGradient id="iris-{nom}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{c["iris_sombre"]}"/><stop offset="0.45" stop-color="{c["iris"]}"/><stop offset="1" stop-color="{c["iris_clair"]}"/></linearGradient>
</defs>
<g id="01 Fond - masse des cils"><path d="{masse}" fill="{c["cils"]}"/>{cils}</g>
<g id="02 Blanc de l'oeil"><path d="{ouverture}" fill="{c["blanc"]}"/></g>
<g id="03 Regard" clip-path="url(#ouv-{nom})">
<path id="ombre de la paupiere" d="{ombre}" fill="{c["ombre_blanc"]}"/>
<g id="Pupille + iris">
<ellipse id="iris - contour" cx="{f(ix)}" cy="{f(iy)}" rx="{f(rx)}" ry="{f(ry)}" fill="{c["iris_contour"]}"/>
<ellipse id="iris - fond" cx="{f(ix)}" cy="{f(iy)}" rx="{f(rx - 6)}" ry="{f(ry - 6)}" fill="url(#iris-{nom})"/>
<g id="iris - details" clip-path="url(#disque-{nom})">
<path id="iris - ombre du haut" d="{ombre_iris}" fill="{c["iris_sombre"]}" fill-opacity="0.9"/>
<path id="iris - rayons" d="{rayons}" fill="{c["iris_sombre"]}" fill-opacity="0.45"/>
<path id="iris - anneau" d="{anneau}" fill="{c["iris_eclat"]}" fill-opacity="0.55" fill-rule="evenodd"/>
<path id="iris - lueur du bas" d="{lueur}" fill="{c["iris_eclat"]}"/>
</g>
{motif}
<g id="pupille" fill="{c["pupille"]}">{pupille(v.get("pupille", "ronde"), px, py, pr)}</g>
<g id="lumiere blanche">{reflets}</g>
</g>
</g>
<g id="04 Coin interne"><path d="M{f(I[0] - 2)} {f(I[1] - 5)} C{f(I[0] + 10)} {f(I[1] - 4)} {f(I[0] + 20)} {f(I[1] + 4)} {f(I[0] + 24)} {f(I[1] + 13)} C{f(I[0] + 12)} {f(I[1] + 12)} {f(I[0] + 3)} {f(I[1] + 6)} {f(I[0] - 2)} {f(I[1] - 5)} Z" fill="{c["coin"]}"/></g>
<g id="05 Contour du bas"><path d="{ligne_bas}" fill="{c["bas"]}"/>{cils_bas}</g>
<g id="06 Brillance de la paupiere"><path d="{brill}" fill="{c["brillance"]}"/></g>
{pli}
</svg>
'''


NOIR = "#0b0a10"

def couleurs(**k):
    base = dict(cils=NOIR, blanc="#F6F4F2", ombre_blanc="#B9B6C8", pupille="#08070c", coin="#E9A0A0", bas="#5a2a22",
                brillance="#3b3a48", pli="#b98678")
    base.update(k)
    return base


VARIANTES = [
    # 1. Féminin doux : grande ouverture en arche, cils en pointes au coin externe, cils du bas, grand iris
    dict(nom="feminin-doux", titre="Féminin doux", H=300,
         U=[(46, 196), (84, 146), (150, 106), (232, 92), (314, 102), (374, 134), (408, 170)],
         L=[(46, 196), (104, 230), (190, 250), (276, 248), (350, 224), (408, 170)],
         T=[(34, 200), (72, 136), (144, 88), (232, 70), (322, 76), (392, 108), (424, 140)],
         aile=[(463, 112), (430, 152)],
         cils=[(0.74, 36, 52, 16), (0.86, 44, 40, 17), (0.96, 40, 26, 15), (0.08, 16, 150, 9)],
         cils_bas=[(0.62, 15, -70, 7, 1, 0.08), (0.74, 18, -58, 8, 1, 0.08), (0.86, 18, -44, 8, 1, 0.08)],
         bas=(0.3, 1.0, 4.5), ombre=20,
         pli=[(96, 104), (160, 66), (238, 50), (318, 56), (384, 82)],
         iris=(226, 172, 86, 92), pupille="ronde", pupille_r=24,
         reflets=[(262, 128, 22, 15, -20, "#ffffff"), (190, 214, 9, 7, 0, "#ffffff"), (276, 160, 5, 5, 0, "#ffffff")],
         couleurs=couleurs(cils="#1b1030", iris="#b04ad6", iris_clair="#f3a6ff", iris_sombre="#3a1464", iris_contour="#2a0f4a",
                           iris_eclat="#ffd0f4", bas="#b2506a", brillance="#5a3f8a", coin="#f2a8b4", pli="#c98a94", ombre_blanc="#c3b6dc")),
    # 2. Féminin froid : œil long et étroit, trait d'eye-liner épais, aile relevée, iris à moitié couvert
    dict(nom="feminin-froid", titre="Féminin froid", H=230,
         U=[(30, 172), (80, 142), (150, 122), (236, 112), (322, 110), (392, 112), (426, 110)],
         L=[(30, 172), (110, 190), (200, 198), (290, 196), (364, 172), (426, 110)],
         T=[(16, 178), (70, 132), (146, 104), (236, 90), (326, 84), (398, 84), (430, 78)],
         aile=[(463, 50), (442, 96)],
         cils=[(0.9, 30, 38, 15)],
         cils_bas=[(0.82, 14, -46, 7, 1, 0.08)],
         bas=(0.45, 1.0, 5.5), ombre=15,
         pli=[(110, 88), (190, 70), (280, 62), (370, 58)],
         iris=(238, 152, 66, 62), pupille="losange", pupille_r=15,
         reflets=[(270, 126, 15, 8, -12, "#ffffff"), (206, 180, 7, 5, 0, "#ffffff")],
         couleurs=couleurs(cils="#0d1226", iris="#3f8fe0", iris_clair="#bfeaff", iris_sombre="#0e2a66", iris_contour="#0a1c44",
                           iris_eclat="#e4f8ff", bas="#35406e", brillance="#3d4c86", coin="#e7a3a8", pli="#a58a9a", ombre_blanc="#b4bcd8")),
    # 3. Jeune garçon : grand œil arrondi, paupière simple et épaisse sans cils, gros iris, gros reflet
    dict(nom="jeune-garcon", titre="Jeune garçon", H=290,
         U=[(56, 190), (92, 138), (160, 100), (240, 90), (316, 104), (372, 144), (392, 186)],
         L=[(56, 190), (110, 232), (196, 252), (280, 246), (346, 222), (392, 186)],
         T=[(48, 186), (84, 124), (156, 80), (242, 68), (324, 84), (386, 130), (406, 176)],
         aile=[(420, 196), (398, 198)],
         cils=[],
         bas=(0.62, 0.98, 4.5), ombre=18,
         pli=[(120, 74), (190, 52), (262, 50), (330, 66)],
         iris=(228, 174, 80, 88), pupille="ronde", pupille_r=27,
         reflets=[(258, 134, 24, 18, -18, "#ffffff"), (196, 216, 10, 8, 0, "#ffffff")],
         couleurs=couleurs(cils="#20140e", iris="#d98a1c", iris_clair="#ffe07a", iris_sombre="#5a2a06", iris_contour="#3a1a04",
                           iris_eclat="#fff0a8", bas="#8a4a2a", brillance="#5a3a26", coin="#eeaa98", pli="#c08a70", ombre_blanc="#cdbfb6")),
    # 4. Héros doux (adolescent) : entre le féroce et le garçon, paupière un peu tombante vers le nez, regard franc
    dict(nom="heros-doux", titre="Héros doux", H=250,
         U=[(40, 184), (84, 146), (152, 118), (234, 106), (314, 108), (378, 128), (414, 158)],
         L=[(40, 184), (110, 210), (196, 222), (284, 218), (356, 198), (414, 158)],
         T=[(28, 188), (74, 134), (148, 100), (234, 86), (320, 86), (390, 106), (428, 134)],
         aile=[(456, 126), (432, 152)],
         cils=[(0.93, 26, 30, 14)],
         bas=(0.5, 1.0, 5), ombre=17,
         pli=[(100, 100), (176, 74), (258, 66), (340, 72)],
         iris=(230, 162, 70, 72), pupille="ronde", pupille_r=20,
         reflets=[(258, 130, 18, 12, -16, "#ffffff"), (200, 196, 8, 6, 0, "#ffffff")],
         couleurs=couleurs(cils="#1a120c", iris="#2fa35a", iris_clair="#a8f08a", iris_sombre="#0c3a22", iris_contour="#082a18",
                           iris_eclat="#d8ffb0", bas="#6a3a22", brillance="#4a382a", coin="#eda89c", pli="#b98670", ombre_blanc="#bfc4b8")),
    # 5. Blasé : paupière plate qui coupe l'iris en deux, œil mi-clos
    dict(nom="blase", titre="Blasé (mi-clos)", H=200,
         U=[(36, 146), (96, 124), (170, 116), (250, 114), (330, 116), (392, 122), (424, 132)],
         L=[(36, 146), (112, 172), (200, 182), (290, 178), (364, 160), (424, 132)],
         T=[(24, 150), (88, 108), (166, 92), (250, 86), (334, 88), (400, 98), (436, 112)],
         aile=[(462, 116), (440, 130)],
         cils=[],
         bas=(0.5, 1.0, 4.5), ombre=12,
         pli=[(84, 86), (170, 62), (260, 56), (350, 62), (410, 76)],
         iris=(236, 138, 62, 62), pupille="ronde", pupille_r=18,
         reflets=[(264, 126, 13, 7, -8, "#ffffff")],
         couleurs=couleurs(cils="#16161c", iris="#8a94a8", iris_clair="#dfe6f2", iris_sombre="#2c3244", iris_contour="#1c2030",
                           iris_eclat="#f2f6ff", bas="#5a4a52", brillance="#44444e", coin="#e6a4a0", pli="#a8908c", ombre_blanc="#b6b6c4")),
    # 6. Fillette : œil très rond, iris énorme, pupille en étoile, plusieurs reflets
    dict(nom="fillette", titre="Fillette", H=320,
         U=[(70, 200), (98, 140), (160, 96), (236, 82), (310, 96), (366, 142), (388, 198)],
         L=[(70, 200), (112, 250), (190, 276), (272, 272), (344, 246), (388, 198)],
         T=[(62, 198), (88, 128), (154, 78), (238, 60), (318, 76), (380, 128), (402, 186)],
         aile=[(424, 178), (396, 206)],
         cils=[(0.8, 30, 48, 14), (0.9, 30, 30, 14), (0.1, 16, 140, 9)],
         cils_bas=[(0.7, 13, -62, 7, 1, 0.08), (0.84, 14, -46, 7, 1, 0.08)],
         bas=(0.6, 0.98, 4), ombre=18,
         pli=[(120, 66), (196, 42), (270, 42), (340, 62)],
         iris=(230, 182, 92, 100), pupille="etoile", pupille_r=22,
         reflets=[(268, 136, 24, 18, -20, "#ffffff"), (188, 232, 11, 9, 0, "#ffffff"), (286, 176, 6, 6, 0, "#ffffff"), (176, 150, 5, 5, 0, "#fff6c0")],
         couleurs=couleurs(cils="#241018", iris="#ff5f8a", iris_clair="#ffd0a0", iris_sombre="#7a123c", iris_contour="#4a0a24",
                           iris_eclat="#fff0c8", bas="#c0586a", brillance="#6a3048", coin="#f4a8b0", pli="#d49aa0", ombre_blanc="#d8c0cc")),
]

if __name__ == "__main__":
    os.makedirs(SORTIE, exist_ok=True)
    for v in VARIANTES:
        chemin = os.path.join(SORTIE, f"oeil-{v['nom']}.svg")
        open(chemin, "w").write(oeil(v))
        print(chemin)
