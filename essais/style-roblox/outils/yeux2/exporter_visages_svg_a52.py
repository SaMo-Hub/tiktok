"""Visages vectoriels du « Roi Démon » (a52) en SVG à calques nommés, pour Figma (21/12/2026, demande de Sacha : « la tête et les yeux
en vecto pour pouvoir les déplacer et les modifier »). Écrit seulement des fichiers neufs dans out/t4/roi-demon/visages-vecto/ ;
ne change ni les personnages ni les rendus.

Python : outils/python/.venv-qwen-tts (numpy, PIL) + rsvg-convert pour le contrôle.
  ../../outils/python/.venv-qwen-tts/bin/python outils/yeux2/exporter_visages_svg_a52.py

Un SVG par visage, expression NEUTRE, face avant à plat (texture 1800 × 1800 du jeu, ramenée à 1024 × 1024, coordonnées cuites : aucun
`transform`). Port fidèle de `composerVisage` (VisageAnime.ts), `dessinerOeil5` / `dessinerOeilSimple` / `dessinerIrisRD` (Yeux5.ts),
`sourcil`, `bouche`, `pattesOie`, `varianteYeux` (YeuxVariantesRD.tsx) et `styleAC` (StyleAC.ts) : mêmes positions, tailles, couleurs.
Calques (ordre d'empilement du rendu) : Tête, Rougeurs, Pattes d'oie, Œil droit, Sourcil droit, Œil gauche, Sourcil gauche, Bouche.
« droit / gauche » = côté de l'ÉCRAN (l'œil droit est celui à droite de l'image, c'est le dessin d'origine ; le gauche en est le miroir).
Chaque œil : Intérieur (découpé à l'ouverture des paupières : Blanc, Ombres du blanc, Iris[…], Pupille, Reflets), Paupière bas,
Paupière haut, Cils, Pli.
"""
import colorsys, json, math, os, re, subprocess, sys, tempfile
import numpy as np
from PIL import Image

ICI = os.path.dirname(os.path.abspath(__file__))
ESSAI = os.path.abspath(os.path.join(ICI, "..", ".."))
SORTIE = os.path.join(ESSAI, "out/t4/roi-demon/visages-vecto")
YEUX = json.load(open(f"{ESSAI}/src/t4/yeuxRoiDemon.json"))
ETATS = json.load(open(f"{ESSAI}/src/t4/yeux5-etats.json"))["etats"]

K = 900 / 576                 # repère de l'œil (576 × 384) → visage plat (1800)
TAILLE = 1024
SC = TAILLE / 1800            # visage plat → SVG
TRAIT = "#1d1416"
BOUCHE_TRAIT = "#5b3f44"
LARG_B, DY_B, ECART_B = 0.29, 26, 0.5   # YeuxVariantesRD.tsx


def jr(x):  # Math.round de JS
    return math.floor(x + 0.5)


def f1(v):
    s = f"{v:.1f}"
    return s[:-2] if s.endswith(".0") else s


# ------------------------------------------------------------------------------------------------ états de l'œil (R5)
def R5(nom, **o):
    e = {"ferme": 0, "pente": 0, "ouvre": 0, "bas": 0, "arc": 0, "incl": 0, "tasse": 0, "iris": 1.0, "bas_op": 1.0, "plis": 0, "pale": 0, "regard": [0, 0]}
    v = dict(ETATS[nom])
    v["pupille"] = 1 if v.get("pupille") == "point" else 0
    e.update(v)
    e.update(o)
    return e


# ------------------------------------------------------------------------------------------------ couleurs (ports de styleAC / TroupeRoiDemon)
def hsl(h):
    n = int(h[1:], 16)
    r, g, b = ((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255
    mx, mn = max(r, g, b), min(r, g, b)
    l, d = (mx + mn) / 2, mx - mn
    if d < 1e-6:
        return 0, 0, l
    s = d / (1 - abs(2 * l - 1))
    hh = math.fmod((g - b) / d, 6) if mx == r else (b - r) / d + 2 if mx == g else (r - g) / d + 4
    return (hh * 60 + 360) % 360, s, l


def hexa(h, s, l):
    c = (1 - abs(2 * l - 1)) * s
    x = c * (1 - abs(((h / 60) % 2) - 1))
    m = l - c / 2
    r, g, b = (c, x, 0) if h < 60 else (x, c, 0) if h < 120 else (0, c, x) if h < 180 else (0, x, c) if h < 240 else (x, 0, c) if h < 300 else (c, 0, x)
    return "#" + "".join(f"{jr((v + m) * 255):02x}" for v in (r, g, b))


def mel_hex(a, b, k):
    p = lambda c: [int(c[i:i + 2], 16) for i in (1, 3, 5)]
    A, B = p(a), p(b)
    return "#" + "".join(f"{jr(u + (v - u) * k):02x}" for u, v in zip(A, B))


def calques_de(Y, k):
    v = Y.get(k)
    return [] if not v else (v if isinstance(v, list) else [v])


def recolorer(Y, teinte, sat):
    for k in ("disque", "fondIris", "facettes", "bordIris", "reflets", "pupille"):
        for c in calques_de(Y, k):
            f = c.get("f")
            if isinstance(f, str) and f.startswith("#") and len(f) == 7:
                _, s, l = hsl(f)
                if s > 0.15 and 0.06 < l < 0.92:
                    c["f"] = hexa(teinte, min(1, s * sat), l)


def hue_de(Y):
    c = []
    for q in Y["facettes"]:
        _, s, l = hsl(q["f"])
        if s > 0.25 and 0.3 < l < 0.85:
            c.append(hsl(q["f"])[0])
    return c[0] if c else 220


def lum(c):
    r, g, b = [int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return (max(r, g, b) + min(r, g, b)) / 2


def rouge(l):
    L = min(0.72, max(0.16, l))
    v = lambda x: f"{jr(min(1, max(0, x)) * 255):02x}"
    return "#" + v(min(1, L * 1.9)) + v(L * 0.5) + v(L * 0.32)


def yeux_de(nom, sat):
    """Œil de `nom` tel que le jeu le dessine après `styleAC` (copie recolorée) ; `harurouge` = œil rouge de Haru."""
    if nom == "harurouge":
        Y = json.loads(json.dumps(YEUX["haru"]))
        for k, fn in (("disque", lambda x: rouge(lum(x) * 1.9 + 0.12)), ("fondIris", lambda x: rouge(lum(x) * 1.9 + 0.12)), ("facettes", lambda x: rouge(lum(x) * 1.9 + 0.12)),
                      ("bordIris", lambda x: rouge(lum(x) * 1.9 + 0.12)), ("pupille", lambda x: "#3a0406"), ("bas", lambda x: rouge(lum(x) * 1.2 + 0.1))):
            for q in calques_de(Y, k):
                if isinstance(q.get("f"), str) and q["f"].startswith("#") and len(q["f"]) == 7:
                    q["f"] = fn(q["f"])
    else:
        Y = json.loads(json.dumps(YEUX[nom]))
    recolorer(Y, hue_de(Y), sat)
    return Y


# ------------------------------------------------------------------------------------------------ chemins : analyse, déformation, cuisson
TOK = re.compile(r"([MCLZQ])|(-?\d*\.?\d+(?:e-?\d+)?)", re.I)


def parse(d):
    segs = []
    for m in TOK.finditer(d):
        if m.group(1):
            segs.append([m.group(1).upper(), []])
        else:
            segs[-1][1].append(float(m.group(2)))
    return segs


def emit(segs, fn):
    out = []
    for c, v in segs:
        if c == "Z":
            out.append("Z")
            continue
        pts = [fn(v[i], v[i + 1]) for i in range(0, len(v), 2)]
        out.append(c + " ".join(f"{f1(x)} {f1(y)}" for x, y in pts))
    return "".join(out)


def d_poly(pts, fn, ferme=True):
    return ("M" + "L".join(f"{f1(x)} {f1(y)}" for x, y in (fn(*p) for p in pts))) + ("Z" if ferme else "")


# ------------------------------------------------------------------------------------------------ géométrie d'un état (port de `geometrie`)
def lisse(t):
    u = max(0.0, min(1.0, t))
    return u * u * (3 - 2 * u)


class Geo:
    def __init__(self, Y, s):
        self.Y = Y
        xs, U, L, TH = (np.array(Y[k], float) for k in ("xs", "U", "L", "TH"))
        self.xs, self.U, self.L, self.TH = xs, U, L, TH
        n = len(xs)
        xg, xd = xs[0], xs[-1]
        self.xg, self.xd = xg, xd
        hmax = float((L - U).max())
        self.hmax = hmax
        u = np.clip((xs - xg) / (xd - xg), 0, 1)
        b = np.sin(np.pi * u)
        h = L - U
        c = np.clip(s["ferme"] + s["pente"] * (1 - 2 * u), 0, 1)
        A = U + 0.74 * h - s["arc"] * 0.34 * hmax * b + s["incl"] * 0.12 * hmax * (1 - 2 * u) * b
        Lb = L - s["bas"] * h * np.power(b, 0.7)
        up = U + c * (A - U) - s["ouvre"] * 0.3 * hmax * np.power(b, 0.8) * (1 - c)
        cf = np.power(np.clip((c - 0.7) / 0.3, 0, 1), 2)
        lp = Lb + cf * (np.minimum(A, Lb) - Lb)
        up = np.minimum(up, lp)
        self.Up, self.Lp = up, lp
        self.C = np.clip((up - U) / np.maximum(1, 0.74 * (L - U)), 0, 1)
        self.dU, self.dL = up - U, lp - L
        self.R = 0.9 * hmax
        self.s = s
        fe = min(1, s["ferme"] + abs(s["pente"]) * 0.5)
        self.basOp = min(s["bas_op"], max(0, min(1, (1 - fe) / 0.25)))

    def _att(self, x):
        return math.exp(-max(self.xg - x, x - self.xd, 0) / 40)

    def haut(self, x, y):
        xc = min(max(x, self.xg), self.xd)
        du, u0, a = np.interp(xc, self.xs, self.dU), np.interp(xc, self.xs, self.U), self._att(x)
        hh = u0 - y
        if hh <= 0:
            return du * a
        if du <= 0:
            return du * (1 - 0.15 * lisse(hh / self.R)) * a
        th, cc, uu = np.interp(xc, self.xs, self.TH), np.interp(xc, self.xs, self.C), (xc - self.xg) / (self.xd - self.xg)
        kf = 0.3 - 0.1 * self.s["tasse"] + 0.4 * uu ** 3
        sc = 1 - (1 - kf) * cc ** 1.5
        if hh <= th:
            return (du + hh * (1 - sc)) * a
        return (du + th * (1 - sc)) * (1 - 0.7 * lisse((hh - th) / 40)) * a

    def basf(self, x, y):
        xc = min(max(x, self.xg), self.xd)
        dl, l0, a = np.interp(xc, self.xs, self.dL), np.interp(xc, self.xs, self.L), self._att(x)
        hh = y - l0
        if hh <= 0:
            return dl * a
        return dl * (1 - 0.6 * lisse(hh / (0.5 * self.hmax))) * a

    def ouverture(self, Up=None, Lp=None):
        """Segments de l'ouverture : ligne du haut puis du bas, courbes par les milieux, coins vifs."""
        Up = self.Up if Up is None else Up
        Lp = self.Lp if Lp is None else Lp
        xs, n = self.xs, len(self.xs)
        pts = [(xs[i], Up[i]) for i in range(n)] + [(xs[i], Lp[i]) for i in range(n - 2, 0, -1)]
        m = len(pts)
        segs = [["M", [pts[0][0], pts[0][1]]]]
        for i in range(1, m):
            a, b = pts[i], pts[(i + 1) % m]
            if i == n - 1 or (i + 1) % m == 0:
                segs.append(["L", [a[0], a[1]]])
                continue
            segs.append(["Q", [a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2]])
        segs.append(["Z", []])
        return segs


def deformer(d, f):
    segs = parse(d)
    for sg in segs:
        v = sg[1]
        for i in range(0, len(v), 2):
            v[i + 1] += f(v[i], v[i + 1])
    return segs


# ------------------------------------------------------------------------------------------------ repère : œil local → visage plat → SVG
class Cadre:
    """local (576 × 384 de l'œil, miroir pour l'œil gauche) → visage plat → œil agrandi (k, dx, dy) → SVG 1024."""

    def __init__(self, cote, ey, k, dx, dy, Y):
        xs = Y["xs"]
        self.cote, self.ey, self.k, self.dx, self.dy = cote, ey, k, dx, dy
        self.cx = 900 + cote * K * (xs[0] + xs[-1]) / 2
        self.cy = ey + K * (min(Y["U"]) + max(Y["L"])) / 2
        self.len = K * k * SC

    def face(self, X, Y):
        return ((self.cx + self.cote * self.dx + self.k * (X - self.cx)) * SC, (self.cy + self.dy + self.k * (Y - self.cy)) * SC)

    def loc(self, x, y):
        return self.face(900 + self.cote * K * x, self.ey + K * y)


def g(nom, corps, **a):
    ex = "".join(f' {k.replace("_", "-")}="{v}"' for k, v in a.items())
    return f'<g id="{nom}"{ex}>{corps}</g>'


def chemin(nom, d, fill, **a):
    ex = "".join(f' {k.replace("_", "-")}="{v}"' for k, v in a.items())
    return f'<path id="{nom}" d="{d}" fill="{fill}" fill-rule="evenodd"{ex}/>'


def ell(nom, cx, cy, rx, ry, fill=None, **a):
    ex = "".join(f' {k.replace("_", "-")}="{v}"' for k, v in a.items())
    return f'<ellipse id="{nom}" cx="{f1(cx)}" cy="{f1(cy)}" rx="{f1(rx)}" ry="{f1(ry)}"' + (f' fill="{fill}"' if fill else ' fill="none"') + f"{ex}/>"


# ------------------------------------------------------------------------------------------------ haut de l'encre (sourcils) : port de `hautEncre`
_HAUTS = {}


def haut_encre(cle, Y, x):
    h = _HAUTS.get(cle)
    if h is None:
        corps = "".join(f'<path d="{c["d"]}" fill="#000" fill-rule="evenodd"/>' for c in Y["masse"] + Y["pli"])
        svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="576" height="384" viewBox="0 0 576 384">{corps}</svg>'
        with tempfile.TemporaryDirectory() as t:
            open(f"{t}/a.svg", "w").write(svg)
            subprocess.run(["rsvg-convert", "-w", "576", "-h", "384", f"{t}/a.svg", "-o", f"{t}/a.png"], check=True)
            a = np.array(Image.open(f"{t}/a.png").convert("RGBA"))[..., 3]
        h = np.full(576, -1.0)
        for xx in range(576):
            ys = np.nonzero(a[:, xx] > 100)[0]
            if len(ys):
                h[xx] = ys[0]
        _HAUTS[cle] = h
    m = 999
    for d in range(-8, 9):
        v = h[max(0, min(575, jr(x) + d))]
        if v >= 0:
            m = min(m, v)
    return 150 if m == 999 else m


# ------------------------------------------------------------------------------------------------ un œil
def oeil_detaille(cadre, Y, s, rd, sans_pli, cote, regard=(0, 0)):
    """Œil à calques détaillés (A, B) ou à iris façon Kuro (C). Renvoie (svg, defs)."""
    G = Geo(Y, s)
    L = cadre.len
    T = cadre.loc
    cx, cy, r = Y["iris"][0], Y["iris"][1], Y["iris"][2]
    rx_ = max(-0.6, min(0.6, (regard[0] + s["regard"][0]) * cote))
    ry_ = max(-0.6, min(0.6, regard[1] + s["regard"][1]))
    dx, dy = rx_ * r * 0.62, -ry_ * r * 0.34
    uid = "d" if cote == 1 else "g"
    defs = f'<clipPath id="ouverture-{uid}"><path d="{emit(G.ouverture(), T)}"/></clipPath>'
    dedans = g("Blanc", chemin("Blanc", emit(parse(Y["fond"]["d"]), T), Y["fond"]["f"]))
    ombres = "".join(chemin(f"Ombre haute {i + 1}", emit(deformer(c["d"], G.haut), T), c["f"]) for i, c in enumerate(Y["ombreHaut"]))
    ombres += "".join(chemin(f"Ombre basse {i + 1}", emit(deformer(c["d"], G.basf), T), c["f"]) for i, c in enumerate(Y["ombreBas"]))
    dedans += g("Ombres du blanc", ombres)
    if s["iris"] > 0.01 and rd:
        R = r * rd.get("r", 1) * s["iris"]
        ix, iy = cx + dx, cy + dy
        X, Yc = T(ix, iy)
        RR = R * L
        # croissant pastel (disque entier), dégradé sombre → clair (disque 0,9 R un peu plus haut), anneau, liseré
        yh, yb = T(0, iy - R)[1], T(0, iy + R)[1]
        defs += (f'<linearGradient id="degrade-{uid}" gradientUnits="userSpaceOnUse" x1="{f1(X)}" y1="{f1(yh)}" x2="{f1(X)}" y2="{f1(yb)}">'
                 f'<stop offset="0" stop-color="{rd["haut"]}"/><stop offset="0.36" stop-color="{rd["haut"]}"/><stop offset="0.64" stop-color="{rd["c"]}"/>'
                 f'<stop offset="1" stop-color="{mel_hex(rd["c"], rd["croissant"], 0.12)}"/></linearGradient>')
        iris = ell("Croissant", X, Yc, RR, RR, rd["croissant"])
        iris += ell("Dégradé", X, T(ix, iy - R * 0.1)[1], RR * 0.9, RR * 0.9, f"url(#degrade-{uid})")
        iris += ell("Anneau", X, T(ix, iy - R * 0.05)[1], RR * 0.6, RR * 0.6, None, stroke=rd["anneau"], stroke_width=f1(R * 0.11 * L))
        iris += ell("Liseré", X, Yc, RR, RR, None, stroke=rd["lisere"], stroke_width=f1(R * 0.13 * L))
        dedans += g("Iris", iris)
        dedans += g("Pupille", ell("Pupille", X, T(ix, iy - R * 0.08)[1], RR * 0.38, RR * 0.38, rd["pupille"]))
        # reflets : mêmes positions à l'écran sur les deux yeux, le gros toujours sous la paupière
        rx = ix - R * 0.3 * cote
        ry = max(iy - R * 0.3, float(np.interp(rx, G.xs, G.Up)) + R * 0.44)
        px = ix + R * 0.42 * cote
        py = min(iy + R * 0.4, float(np.interp(px, G.xs, G.Lp)) - R * 0.24)
        dedans += g("Reflet grand", ell("Reflet grand", *T(rx, ry), R * 0.4 * L, R * 0.4 * L, "#ffffff"))
        dedans += g("Reflet petit", ell("Reflet petit", *T(px, py), R * 0.15 * L, R * 0.15 * L, "#ffffff"))
    elif s["iris"] > 0.01:
        sc = s["iris"]
        Ti = lambda x, y: T(cx + dx + (x - cx) * sc, cy + dy + (y - cy) * sc)
        iris = ""
        if Y.get("bordIris"):
            iris += g("Bord de l'iris", "".join(chemin(f"Bord {i + 1}", emit(parse(c["d"]), Ti), c["f"]) for i, c in enumerate(Y["bordIris"])))
        iris += chemin("Disque", emit(parse(Y["disque"]["d"]), Ti), Y["disque"]["f"])
        if Y.get("fondIris") and s["pupille"] > 0.01:
            iris += chemin("Fond d'iris", emit(parse(Y["fondIris"]["d"]), Ti), Y["fondIris"]["f"], opacity=f1(s["pupille"]))
        iris += g("Facettes", "".join(chemin(f"Facette {i + 1}", emit(parse(c["d"]), Ti), c["f"]) for i, c in enumerate(Y["facettes"])))
        dedans += g("Iris", iris)
        dedans += g("Pupille", chemin("Pupille", emit(parse(Y["pupille"]["d"]), Ti), Y["pupille"]["f"]))
        blancs = sorted([c for c in Y["reflets"] if c["f"].lower() == "#ffffff"], key=lambda c: -aire(c["d"]))
        autres = [c for c in Y["reflets"] if c["f"].lower() != "#ffffff"]
        for nom, c in zip(("Reflet grand", "Reflet petit"), blancs):
            dedans += g(nom, chemin(nom, emit(parse(c["d"]), Ti), c["f"]))
        if autres:
            dedans += g("Reflets teintés", "".join(chemin(f"Reflet teinté {i + 1}", emit(parse(c["d"]), Ti), c["f"]) for i, c in enumerate(autres)))
    corps = g("Intérieur", dedans, clip_path=f"url(#ouverture-{uid})")
    bas = "".join(chemin(f"Contour bas {i + 1}", emit(deformer(c["d"], G.basf), T), c["f"]) for i, c in enumerate(Y["bas"]))
    corps += g("Paupière bas", bas, **({"opacity": f1(G.basOp)} if G.basOp < 0.999 else {}))
    masse = Y["masse"]
    corps += g("Paupière haut", chemin("Paupière haut", emit(deformer(masse[0]["d"], G.haut), T), masse[0]["f"]))
    if len(masse) > 1:
        corps += g("Cils", "".join(chemin(f"Cil {i + 1}", emit(deformer(c["d"], G.haut), T), c["f"]) for i, c in enumerate(masse[1:])))
    if not sans_pli:
        corps += g("Pli", "".join(chemin("Pli", emit(deformer(c["d"], G.haut), T), c["f"]) for c in Y["pli"]))
    return corps, defs


def aire(d):
    v = [float(x) for x in re.findall(r"-?\d*\.?\d+", d)]
    xs, ys = v[0::2], v[1::2]
    return (max(xs) - min(xs)) * (max(ys) - min(ys))


def oeil_simple(cadre, Y, s, o, cote):
    """Variante D (Moussa) : port de `dessinerOeilSimple`. Renvoie (svg, defs)."""
    G0 = Geo(Y, s)
    xs, n = G0.xs, len(G0.xs)
    xg, xd = xs[0], xs[-1]
    W = xd - xg
    hmax = G0.hmax

    def lisser(v):
        out = np.zeros(n)
        for i in range(n):
            k = min(5, i, n - 1 - i)
            out[i] = sum(v[i + j] for j in range(-k, k + 1)) / (2 * k + 1)
        return out

    Up, Lp = lisser(G0.Up), lisser(G0.Lp)
    Lp = np.maximum(Lp, Up)
    L = cadre.len
    T = cadre.loc
    cx0, cy0, r0 = Y["iris"][0], Y["iris"][1], Y["iris"][2]
    trait = o.get("trait", "#15111a")
    ce = o.get("centre", 0.5)
    cx = cx0
    cy = (1 - ce) * cy0 + ce * (float(np.interp(cx0, xs, Y["U"])) + float(np.interp(cx0, xs, Y["L"]))) / 2
    uid = "d" if cote == 1 else "g"
    ouv = G0.ouverture(Up, Lp)
    defs = f'<clipPath id="ouverture-{uid}"><path d="{emit(ouv, T)}"/></clipPath>'
    dedans = g("Blanc", chemin("Blanc", emit(ouv, T), o.get("blanc", "#fbf8f4")))
    R = r0 * o.get("irisK", 0.64) * s["iris"]
    ix, iy = cx, cy
    X, Yc = T(ix, iy)
    dedans += g("Iris", ell("Iris", X, Yc, R * L, R * L, o["iris"]))
    pk = o.get("pupilleK", 0.46)
    dedans += g("Pupille", ell("Pupille", X, Yc, R * pk * L, R * pk * L, o.get("pupille", "#0e0d14")))
    up = float(np.interp(ix, xs, Up))
    yr = max(iy - R * 0.32, up + R * 0.3)
    dedans += g("Reflet grand", ell("Reflet grand", *T(ix - R * 0.34 * cote, yr), R * 0.2 * L, R * 0.2 * L, "#ffffff"))
    corps = g("Intérieur", dedans, clip_path=f"url(#ouverture-{uid})")
    E = max(14, 0.24 * hmax) * o.get("traitK", 1)
    haut, bas = [], []
    for i in range(n):
        u = (xs[i] - xg) / W
        e = E * (0.35 + 0.65 * u ** 0.8) * min(1, u / 0.06 + 0.15) ** 0.6
        haut.append((xs[i], Up[i] - e * 0.85))
        bas.append((xs[i], Up[i] + e * 0.15))
    pts = haut[:]
    if o.get("aile", True):
        yN, pente = Up[n - 1], (Up[n - 1] - Up[n - 4]) / (xs[n - 1] - xs[n - 4])
        pts.append((xd + 0.07 * W, yN + pente * 0.07 * W - 0.05 * W))
    pts += bas[::-1]
    # trait du bas : fin, sur toute la longueur
    e2 = E * 0.3 * o.get("basK", 1)
    ee = lambda i: e2 * math.sin(math.pi * min(1, (i / (n - 1)) * 0.9 + 0.1)) ** 0.7
    q = [(xs[i], Lp[i] - ee(i) * 0.5) for i in range(n)] + [(xs[i], Lp[i] + ee(i) * 0.5) for i in range(n - 1, -1, -1)]
    op = G0.basOp
    corps += g("Paupière bas", chemin("Trait du bas", d_poly(q, T), trait, **({"opacity": f1(op)} if op < 0.999 else {})))
    corps += g("Paupière haut", chemin("Trait du haut", d_poly(pts, T), trait))
    return corps, defs


# ------------------------------------------------------------------------------------------------ sourcils, bouche, pattes d'oie, joues
def sourcil_svg(cadre, cote, sc, ep_k, nom_cle, Y, couleur, contour):
    top = lambda xp: haut_encre(nom_cle, Y, xp / K) * K
    xi, xo = 150, 720
    dy, inter, ext, courbe = sc
    yi = top(260) - 64 + dy + inter
    yo = top(640) - 70 + dy + ext
    haut, bas = [], []
    n = 24
    for i in range(n + 1):
        u = i / n
        x = xi + (xo - xi) * u
        y = yi + (yo - yi) * u - courbe * math.sin(math.pi * u) - 10 * math.sin(math.pi * u)
        ep = 15 * ep_k * math.sin(math.pi * min(1, u * 0.85 + 0.08)) ** 0.6
        haut.append((x, y - ep * 0.5))
        bas.append((x, y + ep * 0.5))
    P = lambda x, y: cadre.face(900 + cote * x, cadre.ey + y)
    d = d_poly(haut + bas[::-1], P)
    if couleur:
        return chemin("Sourcil", d, couleur, stroke="#6e605a", stroke_opacity="0.75", stroke_width=f1(3 * cadre.k * SC))
    return chemin("Sourcil", d, TRAIT)


def catmull(pts):
    """Courbe lisse (Béziers) par une suite de points."""
    d = f"M{f1(pts[0][0])} {f1(pts[0][1])}"
    for i in range(len(pts) - 1):
        p0, p1, p2, p3 = pts[max(0, i - 1)], pts[i], pts[i + 1], pts[min(len(pts) - 1, i + 2)]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f"C{f1(c1[0])} {f1(c1[1])} {f1(c2[0])} {f1(c2[1])} {f1(p2[0])} {f1(p2[1])}"
    return d


def bouche_svg(forme, dyB, kb):
    """Bouche neutre : `origine` (trait fin du dessin de Sacha, retracé), `sourire` (Tenzo), `coin` (le moqueur)."""
    def courbe(w, f, pas=10):
        return [(-w + 2 * w * i / pas, f(i / pas)) for i in range(pas + 1)]
    if forme == "origine":
        # le trait d'origine (bitmap) : ~360 px de large, léger arc (milieu plus haut), décalé de dyB comme le jeu
        pts = [(729, 1536 + dyB), (810, 1514 + dyB), (900, 1509 + dyB), (990, 1514 + dyB), (1071, 1536 + dyB)]
        return chemin("Trait", catmull([(x * SC, y * SC) for x, y in pts]), "none", stroke=BOUCHE_TRAIT, stroke_width=f1(15 * SC), stroke_linecap="round", stroke_linejoin="round")
    if forme == "sourire":
        pts = courbe(150, lambda u: 14 * math.sin(math.pi * u) - 6)
        oy = 1524 + dyB - 20 * (kb - 1)
    else:  # coin
        pts = courbe(140, lambda u: 2 if u < 0.55 else 2 - 30 * ((u - 0.55) / 0.45) ** 1.6)
        oy = 1524 + dyB
    P = [((900 + kb * x) * SC, (oy + kb * y) * SC) for x, y in pts]
    return chemin("Trait", catmull(P), "none", stroke=BOUCHE_TRAIT, stroke_width=f1(12 * kb * SC), stroke_linecap="round", stroke_linejoin="round")


def pattes_svg(cadre, Y, k):
    n = len(Y["xs"])
    xc, yc = Y["xs"][n - 1], (Y["U"][n - 1] + Y["L"][n - 1]) / 2
    out = ""
    for i, (a, l) in enumerate(((-0.5, 44), (0, 52), (0.5, 44))):
        x0, y0 = xc + 22, yc + 10 + a * 22
        segs = [["M", [x0, y0]], ["Q", [x0 + l * 0.6, y0 + a * l * 0.5 - 4, x0 + l, y0 + a * l * 0.9]]]
        out += chemin(f"Patte {i + 1}", emit(segs, cadre.loc), "none", stroke="#964646", stroke_opacity=f"{0.75 * k:.3f}", stroke_width=f1(6 * cadre.len), stroke_linecap="round")
    return out


# ------------------------------------------------------------------------------------------------ personnages (TroupeRoiDemon.ts après styleAC)
PERSOS = {
    "haru": dict(oeil="haru", sat=1.1, peau="#fcdfd0", yeuxY=-0.085, d=dict(ferme=0.3, iris=1.02), g=dict(ferme=0.3, iris=1.02), sourcil=(2, 2, -6, 2), bouche="origine"),
    "harurouge": dict(oeil="harurouge", sat=1.2, peau="#fcdfd0", yeuxY=-0.085, d=dict(ferme=0.3, iris=1.02), g=dict(ferme=0.3, iris=1.02), sourcil=(2, 2, -6, 2), bouche="origine"),
    "aiko": dict(oeil="aiko", sat=1.2, peau="#fcdfd0", yeuxY=-0.0585, d=dict(ouvre=0.7, iris=1.04), g=dict(ouvre=0.7, iris=1.04), sourcil=(-14, -10, -12, 6), bouche="origine", joues=0.28),
    "tenzo": dict(oeil="tenzo", sat=1.0, peau="#f0cdb4", yeuxY=-0.0695, d=dict(ferme=0.32), g=dict(ferme=0.32), sourcil=(-8, -12, -6, 4), bouche="sourire", kb=1.15,
                  ep=3.4, sourcilC="#f6f4ee", pattes=0.7),
    "moqueur": dict(oeil="moqueur", sat=1.1, peau="#f6d6c0", yeuxY=-0.0852, d=dict(ferme=0.22, bas=0.06), g=dict(ferme=0.08), sourcil=(-4, 8, -8, 2), sourcilG=(-22, -14, -14, 8), bouche="coin"),
}
# iris façon Kuro (IRIS_RD)
IRIS_RD = {
    "haru": dict(c="#6a56a0", haut="#241a36", croissant="#c4b2ec", anneau="#3a2a62", pupille="#100a1a", lisere="#180f26"),
    "harurouge": dict(c="#e0303a", haut="#8a1020", croissant="#ffb0b8", anneau="#a01828", pupille="#4a0810", lisere="#4a0610"),
    "aiko": dict(c="#7cb236", haut="#2a4410", croissant="#e4f0a0", anneau="#44661a", pupille="#101806", lisere="#18280a"),
    "tenzo": dict(c="#d49a3a", haut="#6a4410", croissant="#fbe2a0", anneau="#8a5a18", pupille="#221406", lisere="#3a2408"),
    "moqueur": dict(c="#4f92dc", haut="#183a6a", croissant="#c8e2fa", anneau="#2a5a9a", pupille="#0a1424", lisere="#0e2040"),
}
# neutre de C (OUV_C) par œil de base ; absent = le neutre du personnage
OUV_C = {
    "haru": (dict(ferme=0.06, pente=-0.14, bas=0.06), dict(ferme=0.06, pente=-0.14, bas=0.06)),
    "harurouge": (dict(ferme=0.06, pente=-0.14, bas=0.06), dict(ferme=0.06, pente=-0.14, bas=0.06)),
    "tenzo": (dict(ferme=0.08, pente=-0.1), dict(ferme=0.08, pente=-0.1)),
    "moqueur": (dict(ferme=0.08, bas=0.06), dict(ferme=0.02)),
}
IRIS_D = {"haru": "#7a5034", "harurouge": "#e0303a", "aiko": "#7cb040", "tenzo": "#c8963e", "moqueur": "#4f8fd2"}


def reglages(perso, var):
    """(k, dx, dy, ep, d, g, rd, sans_pli, simple) de la variante, comme `styleAC` puis `varianteYeux`."""
    P = PERSOS[perso]
    Y = YEUX[P["oeil"] if perso != "harurouge" else "haru"]
    xs = Y["xs"]
    larg = xs[-1] - xs[0]
    kA = jr(1.15 * 375.5 / larg * 100) / 100
    epA = P.get("ep", 2.6)
    k, dx, dy, ep = kA, jr(260 * (kA - 1)), 5, epA
    d, gg = P["d"], P["g"]
    rd, sans_pli, simple = None, False, None
    if var != "A":
        kB = jr(LARG_B * 1800 / (K * larg) * 100) / 100
        dxB = jr((ECART_B / 2 + 0.5) * kB * K * (xs[-1] - xs[0]) - K * (xs[0] + xs[-1]) / 2)
        k, dx, dy, ep = kB, dxB, DY_B, epA * kA / kB
        if var == "C":
            rd, sans_pli = IRIS_RD[perso], True
            if perso in OUV_C:
                d, gg = OUV_C[perso]
        if var == "D":
            k, dx, dy, ep = jr(kB * 1.15 * 100) / 100, 0, DY_B + 6, ep * 1.9
            simple = dict(iris=IRIS_D[perso], pupille="#0e0d14", aile=False, irisK=0.78, pupilleK=0.42, traitK=1.05, basK=2.4, centre=0.75)
            d = gg = dict(ouvre=0.85, iris=1)
    return k, dx, dy, ep, R5("neutre", **d), R5("neutre", **gg), rd, sans_pli, simple


def rougeurs_svg(P):
    jp = P.get("joues", 0)
    if not jp:
        return "", ""
    dyE = jr(P["yeuxY"] * 1800)
    rit = 1 if P.get("pattes") else 0
    defs, corps = "", ""
    for cote, nom in ((1, "droite"), (-1, "gauche")):
        x, y = 900 + cote * 520, 1250 + dyE * 0.6 - 55 * rit
        defs += (f'<radialGradient id="joue-{nom}" gradientUnits="userSpaceOnUse" cx="{f1(x * SC)}" cy="{f1(y * SC)}" r="{f1(170 * SC)}">'
                 f'<stop offset="{10 / 170:.3f}" stop-color="rgb(232,70,80)" stop-opacity="{0.62 * jp:.3f}"/><stop offset="0.55" stop-color="rgb(238,96,100)" stop-opacity="{0.36 * jp:.3f}"/>'
                 f'<stop offset="1" stop-color="rgb(240,110,110)" stop-opacity="0"/></radialGradient>')
        corps += ell(f"Joue {nom}", x * SC, y * SC, 180 * SC, 130 * SC, f"url(#joue-{nom})")
    return corps, defs


def visage(perso, var):
    P = PERSOS[perso]
    Y = yeux_de(P["oeil"], P["sat"])
    k, dx, dy, ep, sd, sg, rd, sans_pli, simple = reglages(perso, var)
    dyE, dyB = jr(P["yeuxY"] * 1800), -90
    ey = 771 + dyE
    defs, corps = "", ""
    # Tête : face carrée aux coins arrondis (teteCarree 0,8 : congé ≈ 0,22 de la largeur de la tête)
    corps += g("Tête", f'<rect id="Visage" x="0" y="0" width="{TAILLE}" height="{TAILLE}" rx="{f1(0.22 * TAILLE)}" ry="{f1(0.22 * TAILLE)}" fill="{P["peau"]}"/>')
    rg, dg = rougeurs_svg(P)
    if rg:
        corps += g("Rougeurs", rg)
        defs += dg
    cadres = {c: Cadre(c, ey, k, dx, dy, Y) for c in (1, -1)}
    if P.get("pattes"):
        corps += g("Pattes d'oie", "".join(g(f"Pattes {n}", pattes_svg(cadres[c], Y, P["pattes"])) for c, n in ((1, "droites"), (-1, "gauches"))))
    for cote, nom in ((1, "droit"), (-1, "gauche")):
        cad = cadres[cote]
        s = sd if cote == 1 else sg
        if simple:
            svg, df = oeil_simple(cad, Y, s, simple, cote)
        else:
            svg, df = oeil_detaille(cad, Y, s, rd, sans_pli, cote)
        defs += df
        corps += g(f"Œil {nom}", svg)
        sc = P.get("sourcilG") if (cote == -1 and P.get("sourcilG")) else P["sourcil"]
        corps += g(f"Sourcil {nom}", sourcil_svg(cad, cote, sc, ep, P["oeil"] + var, Y, P.get("sourcilC"), True))
    corps += g("Bouche", bouche_svg(P["bouche"], dyB, P.get("kb", 1)))
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{TAILLE}" height="{TAILLE}" viewBox="0 0 {TAILLE} {TAILLE}">'
            f'<title>{perso} {var} (Le Roi Démon, a52)</title><defs>{defs}</defs>{corps}</svg>')


# ------------------------------------------------------------------------------------------------ export + contrôle
FICHIERS = [("haru", "C", "haru-C"), ("harurouge", "C", "haru-C-rouge"), ("aiko", "C", "aiko-C"), ("tenzo", "C", "tenzo-C"), ("moqueur", "C", "moqueur-C"),
            ("haru", "A", "haru-A"), ("haru", "B", "haru-B"), ("haru", "D", "haru-D")]
# images du jeu (out/t4/roi-demon/yeux/element-NN.jpeg) : (n°, recadrage du visage)
JEU = {"haru-A": 36, "haru-B": 37, "haru-C": 38, "haru-C-rouge": 39, "haru-D": 40, "aiko-C": 23, "tenzo-C": 25, "moqueur-C": 26}


def main():
    os.makedirs(SORTIE, exist_ok=True)
    tmp = tempfile.mkdtemp()
    lignes = []
    for perso, var, nom in FICHIERS:
        svg = visage(perso, var)
        chem = f"{SORTIE}/{nom}.svg"
        open(chem, "w", encoding="utf-8").write(svg)
        subprocess.run(["rsvg-convert", "-w", "1024", chem, "-o", f"{tmp}/{nom}.png"], check=True)
        print(nom, len(svg) // 1024, "Ko")
        lignes.append(nom)
    # planche de contrôle : jeu | SVG
    H = 360
    feuille = Image.new("RGB", (2 * 520 + 30, H * len(lignes)), "#202020")
    for i, nom in enumerate(lignes):
        jeu = Image.open(f"{ESSAI}/out/t4/roi-demon/yeux/element-{JEU[nom]:02d}.jpeg")
        pres = JEU[nom] >= 36
        box = (45, 150, 595, 540) if pres else (110, 205, 530, 505)
        a = jeu.crop(box)
        a = a.resize((520, int(a.height * 520 / a.width)))
        sv = Image.open(f"{tmp}/{nom}.png").convert("RGB")
        b = sv.crop((60, 190, 964, 870)) if False else sv.crop((40, 230, 984, 880))
        b = b.resize((520, int(b.height * 520 / b.width)))
        y = i * H
        feuille.paste(a.crop((0, 0, 520, H)) if a.height >= H else a, (0, y))
        feuille.paste(b.crop((0, 0, 520, H)) if b.height >= H else b, (550, y))
    feuille.save(f"{SORTIE}/controle.jpg", quality=88)
    print("controle.jpg")


if __name__ == "__main__":
    main()
