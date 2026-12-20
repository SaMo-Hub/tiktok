"""Outils communs de la reconstruction des yeux (16/12/2026) : rendu SVG (rsvg-convert), masques, tracé de contour
sub-pixel (marching squares), simplification (Douglas-Peucker) et courbes propres (Catmull-Rom → Bézier, angles gardés).
Interpréteur : outils/python/.venv-qwen-tts (numpy, scipy, PIL).
"""
import io, json, math, os, re, subprocess
import numpy as np
from PIL import Image

ICI = os.path.dirname(os.path.abspath(__file__))
W0, H0 = 576, 384  # repère d'une variante « Yeux vectoriels »


def rendre(svg: str, z: float = 4, fond=None) -> np.ndarray:
    """SVG (texte) → RGBA float (H, W, 4) dans [0, 1]."""
    cmd = ["rsvg-convert", "-z", str(z)] + (["-b", fond] if fond else [])
    png = subprocess.run(cmd, input=svg.encode(), capture_output=True, check=True).stdout
    return np.asarray(Image.open(io.BytesIO(png)).convert("RGBA")).astype(np.float32) / 255


def svg_formes(formes, defs="", w=W0, h=H0, couleur=None, extra=""):
    corps = "".join(f'<path d="{f["d"]}" fill="{couleur or f["fill"]}"' + (f' fill-rule="{f["fr"]}"' if f.get("fr") else "") + "/>" for f in formes)
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}"><defs>{defs}</defs>{corps}{extra}</svg>'


def couleur(fill: str, grads=None):
    if fill and fill.startswith("#"):
        v = fill[1:]
        return tuple(int(v[i:i + 2], 16) / 255 for i in (0, 2, 4))
    return (0.8, 0.8, 0.82)


def hexa(c):
    return "#" + "".join(f"{int(round(max(0, min(1, x)) * 255)):02x}" for x in c)


# ------------------------------------------------------------------ contours
def marching(a: np.ndarray, iso=0.5):
    """Contours fermés de l'iso-ligne `iso` d'une image (H, W), en coordonnées pixel (x, y). Bord = vide."""
    A = np.pad(a, 1, constant_values=0.0)
    H, W = A.shape
    b = A > iso
    # cas des cellules (4 coins : haut-gauche, haut-droit, bas-droit, bas-gauche)
    c = (b[:-1, :-1] * 8 + b[:-1, 1:] * 4 + b[1:, 1:] * 2 + b[1:, :-1] * 1).astype(np.int8)
    def interp(y0, x0, y1, x1):
        v0, v1 = A[y0, x0], A[y1, x1]
        t = 0.5 if v1 == v0 else (iso - v0) / (v1 - v0)
        return (x0 + t * (x1 - x0) - 1, y0 + t * (y1 - y0) - 1)
    # arêtes : 0 haut, 1 droite, 2 bas, 3 gauche ; segments orientés (intérieur à droite)
    TABLE = {1: [(3, 2)], 2: [(2, 1)], 3: [(3, 1)], 4: [(1, 0)], 5: [(3, 0), (1, 2)], 6: [(2, 0)], 7: [(3, 0)],
             8: [(0, 3)], 9: [(0, 2)], 10: [(0, 1), (2, 3)], 11: [(0, 1)], 12: [(1, 3)], 13: [(1, 2)], 14: [(2, 3)]}
    def pt(i, j, e):
        if e == 0: return ("h", i, j)
        if e == 1: return ("v", i, j + 1)
        if e == 2: return ("h", i + 1, j)
        return ("v", i, j)
    nxt = {}
    ys, xs = np.nonzero((c > 0) & (c < 15))
    for i, j in zip(ys, xs):
        for e0, e1 in TABLE[int(c[i, j])]:
            nxt[pt(i, j, e0)] = pt(i, j, e1)
    def coord(k):
        t, i, j = k
        return interp(i, j, i, j + 1) if t == "h" else interp(i, j, i + 1, j)
    boucles, vu = [], set()
    for k0 in list(nxt.keys()):
        if k0 in vu: continue
        boucle, k = [], k0
        while k not in vu and k in nxt:
            vu.add(k); boucle.append(coord(k)); k = nxt[k]
        if len(boucle) > 2: boucles.append(np.array(boucle))
    return boucles


def aire(p):
    x, y = p[:, 0], p[:, 1]
    return 0.5 * float(np.dot(x, np.roll(y, -1)) - np.dot(y, np.roll(x, -1)))


def dp(p, tol):
    """Douglas-Peucker sur une boucle fermée (garde les points extrêmes)."""
    n = len(p)
    if n < 4: return p
    # deux points de départ éloignés
    i0 = 0; i1 = int(np.argmax(((p - p[0]) ** 2).sum(1)))
    def rec(a, b, out):
        idx = np.arange(a, b + 1) % n if b < a + n else None
        seg = p[[k % n for k in range(a, b + 1)]]
        if len(seg) < 3: return
        A, B = seg[0], seg[-1]; d = B - A; L = math.hypot(*d) or 1e-9
        dist = np.abs(d[0] * (seg[:, 1] - A[1]) - d[1] * (seg[:, 0] - A[0])) / L
        k = int(np.argmax(dist))
        if dist[k] > tol:
            rec(a, a + k, out); out.append((a + k) % n); rec(a + k, b, out)
    out = [i0]; rec(i0, i1, out); out.append(i1); rec(i1, i0 + n, out)
    return p[out]


def lisser(p, angle_coin=38.0):
    """Boucle simplifiée → chemin SVG : courbes de Catmull-Rom (tension 0,5) entre les coins, segments droits aux coins vifs."""
    n = len(p)
    if n < 3: return ""
    coins = []
    for i in range(n):
        a, b, c = p[i - 1], p[i], p[(i + 1) % n]
        u, v = b - a, c - b
        nu, nv = math.hypot(*u), math.hypot(*v)
        ang = 0 if nu * nv == 0 else math.degrees(math.acos(max(-1, min(1, float(np.dot(u, v)) / (nu * nv)))))
        coins.append(ang > angle_coin)
    f = lambda q: f"{q[0]:.2f} {q[1]:.2f}"
    d = [f"M{f(p[0])}"]
    for i in range(n):
        p0, p1, p2, p3 = p[i - 1], p[i], p[(i + 1) % n], p[(i + 2) % n]
        if coins[i] and coins[(i + 1) % n]:
            d.append(f"L{f(p2)}"); continue
        t1 = (p2 - p0) / 6 if not coins[i] else (p2 - p1) / 3
        t2 = (p3 - p1) / 6 if not coins[(i + 1) % n] else (p2 - p1) / 3
        # limite la tangente à la longueur du segment (pas de boucle)
        L = math.hypot(*(p2 - p1))
        for t in (t1, t2):
            m = math.hypot(*t)
            if m > L * 0.45: t *= L * 0.45 / m
        d.append(f"C{f(p1 + t1)} {f(p2 - t2)} {f(p2)}")
    return "".join(d) + "Z"


def tracer(a, z, tol=0.35, aire_min=2.0, angle_coin=38.0):
    """Masque (H, W) rendu à l'échelle z → chemin SVG propre (repère 576 × 384), trous compris (evenodd)."""
    d = []
    for b in marching(a):
        b = b / z
        if abs(aire(b)) < aire_min: continue
        s = dp(b, tol)
        if len(s) >= 3: d.append(lisser(s, angle_coin))
    return "".join(d)
