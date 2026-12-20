"""Expressions d'un œil reconstruit (16/12/2026) : chaque état est obtenu en DÉPLAÇANT les calques propres de l'œil neutre
(modele/oeil-NN.json), jamais en redessinant. Une seule fonction de déformation (champ de déplacement vertical, continu)
s'applique aux points des chemins (points d'ancrage et poignées de Bézier) : la paupière du haut descend ou monte (la masse
des cils se tasse en descendant, monte d'un bloc), s'incline (colère / tristesse), se courbe (yeux fermés ∩ ou ∪), la
paupière du bas remonte. Les coins de l'œil restent fixes. Tous les états ont exactement la même structure de chemins
(mêmes commandes, même nombre de points) : le code peut interpoler deux états point par point (transitions, clignement).

Sorties :
  etats/oeil-NN.json  états de l'œil (chemins par calque) + iris (fente, point) + réglages par état (iris, pupille, regard)
  etats/oeil-NN-<etat>.svg  un SVG en calques nommés par état (import dans Figma, planches)
Usage : expressions.py NN [NN…]
"""
import json, math, os, re, sys
import numpy as np
from lib import ICI, rendre

NUM = re.compile(r"-?\d+(?:\.\d+)?(?:e-?\d+)?")

# Réglages des yeux par état. ferme : 0 ouvert → 1 fermé ; pente : + = plus fermé côté nez (x petit), − = côté tempe ;
# ouvre : œil écarquillé ; bas : paupière du bas qui remonte ; arc : ligne fermée ∩ (+) ou ∪ (−) ; incl : ligne fermée
# inclinée (douleur) ; tasse : la masse des cils se tasse davantage ; iris : échelle ; pupille : fente | point ;
# regard : décalage propre de l'iris (−1…1, +y = vers le haut) ; bas_op : opacité du contour du bas.
_J = json.load(open(f"{ICI}/../../src/t4/yeux5-etats.json"))
E = lambda **k: {"ferme": 0, "pente": 0, "ouvre": 0, "bas": 0, "arc": 0, "incl": 0, "tasse": 0, "iris": 1.0, "pupille": "fente", "regard": [0, 0], "bas_op": 1.0, "plis": 0, "pale": 0, **k}
ETATS = {k: E(**v) for k, v in _J["etats"].items()}
# calques attachés à la paupière du haut / du bas / fixes
HAUT, BAS = ("masse", "pli", "ombre_haut"), ("bas", "ombre_bas")


class Oeil:
    def __init__(self, nn):
        J = json.load(open(f"{ICI}/modele/oeil-{nn}.json"))
        self.nn, self.C = nn, J["calques"]
        U, L = np.array(J["U"]), np.array(J["L"])
        self.xs, self.U, self.L = U[:, 0], U[:, 1], L[:, 1]
        self.xg, self.xd = self.xs[0], self.xs[-1]
        self.hmax = float((self.L - self.U).max())
        self.iris = J["iris"]
        # coupe de l'iris dans un œil écarquillé (config.json `coupe_iris` quand l'iris peint est plus petit que le disque)
        self.coupe = json.load(open(f"{ICI}/config.json")).get(nn, {}).get("coupe_iris", self.iris)
        # épaisseur de la masse des cils au-dessus de U, colonne par colonne
        z = 2
        m = rendre(f'<svg xmlns="http://www.w3.org/2000/svg" width="576" height="384" viewBox="0 0 576 384"><path d="{self.C["masse"][0]["d"]}" fill="#000" fill-rule="evenodd"/></svg>', z)[..., 3] > 0.5
        th = []
        for x, u in zip(self.xs, self.U):
            col = m[:, int(x * z)]; ys = np.nonzero(col[: int(u * z) + 2])[0]
            th.append(max(4.0, u - ys.min() / z) if len(ys) else 8.0)
        self.TH = np.convolve(np.pad(th, 3, mode="edge"), np.ones(7) / 7, "valid")
        # bord d'iris : traits sombres des ombres du blanc qui épousent le bord de l'iris (médiane à 0,85-1,15 rayon) ;
        # ils suivent l'iris (déplacé, réduit), sinon ils restaient sur place en crochet d'encre dans un œil écarquillé
        from lib import couleur, svg_formes
        cx, cy, rx, ry = self.iris
        yy, xx = np.mgrid[0:384, 0:576]
        dist = np.sqrt(((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2)
        self.C = dict(self.C); self.C["bord_iris"] = []
        for k in ("ombre_haut", "ombre_bas"):
            garde = []
            for c in self.C[k]:
                r, g_, b = couleur(c["fill"])
                if 0.3 * r + 0.59 * g_ + 0.11 * b < 0.4:
                    mm = rendre(svg_formes([{"d": c["d"], "fill": "#000", "fr": "evenodd"}]), 1)[..., 3] > 0.5
                    dd = dist[mm]
                    if len(dd) and 0.85 <= np.median(dd) <= 1.15 and dd.max() <= 1.35:
                        self.C["bord_iris"].append(c); continue
                garde.append(c)
            self.C[k] = garde

    def ligne(self, v, x):
        return np.interp(x, self.xs, v)

    def lignes(self, s):
        """Lignes de paupière U', L' de l'état (aux abscisses de l'œil)."""
        x = self.xs
        u = np.clip((x - self.xg) / (self.xd - self.xg), 0, 1)
        b = np.sin(np.pi * u)
        U, L, h = self.U, self.L, self.L - self.U
        c = np.clip(s["ferme"] + s["pente"] * (1 - 2 * u), 0, 1)
        A = U + 0.74 * h - s["arc"] * 0.34 * self.hmax * b + s["incl"] * 0.12 * self.hmax * (1 - 2 * u) * b
        Lb = L - s["bas"] * h * b ** 0.7
        Up = U + c * (A - U) - s["ouvre"] * 0.3 * self.hmax * b ** 0.8 * (1 - c)
        # fermeture complète : la paupière du bas rejoint la ligne fermée (fin de course seulement)
        cf = np.clip((c - 0.7) / 0.3, 0, 1) ** 2
        Lp = Lb + cf * (np.minimum(A, Lb) - Lb)
        Up = np.minimum(Up, Lp)
        return Up, Lp

    def champ(self, s, couche):
        """Déplacement vertical d'un point (x, y) d'un calque de paupière."""
        Up, Lp = self.lignes(s)
        dU, dL = Up - self.U, Lp - self.L
        C = np.clip(dU / np.maximum(1.0, 0.74 * (self.L - self.U)), 0, 1)
        R = 0.9 * self.hmax
        ferme = s["ferme"] > 0.01
        cmax = min(1.0, s["ferme"] + abs(s["pente"]))

        def f(x, y):
            xc = min(max(x, self.xg), self.xd)
            du, dl = float(self.ligne(dU, xc)), float(self.ligne(dL, xc))
            u0, l0 = float(self.ligne(self.U, xc)), float(self.ligne(self.L, xc))
            # hors des coins : déplacement atténué avec la distance (l'aile et les cils extérieurs bougent peu)
            att = math.exp(-max(self.xg - x, x - self.xd, 0) / 40)
            if couche in HAUT:
                hh = u0 - y  # hauteur au-dessus de la ligne de paupière
                if hh <= 0: return du * att
                if du <= 0:  # la paupière monte : la masse monte presque d'un bloc
                    t = min(1.0, hh / R); t = t * t * (3 - 2 * t)
                    return du * (1 - 0.15 * t) * att
                # la paupière descend : la masse se tasse (fermée : bande fine au milieu, aile gardée côté tempe)
                th = float(self.ligne(self.TH, xc)); cc = float(self.ligne(C, xc))
                uu = (xc - self.xg) / (self.xd - self.xg)
                kf = 0.3 - 0.1 * s["tasse"] + 0.4 * uu ** 3
                sc = 1 - (1 - kf) * cc ** 1.5
                if hh <= th: return (du + hh * (1 - sc)) * att
                t = min(1.0, (hh - th) / 40); t = t * t * (3 - 2 * t)
                return (du + th * (1 - sc)) * (1 - 0.7 * t) * att
            else:
                hh = y - l0
                if hh <= 0: return dl * att
                t = min(1.0, hh / (0.5 * self.hmax)); t = t * t * (3 - 2 * t)
                return dl * (1 - 0.6 * t) * att
        return f

    def deformer(self, d, f):
        nums = [float(v) for v in NUM.findall(d)]
        out = []
        for i in range(0, len(nums), 2):
            x, y = nums[i], nums[i + 1]
            out += [x, y + f(x, y)]
        it = iter(out)
        return NUM.sub(lambda m: f"{next(it):.2f}", d)

    def etat(self, nom):
        s = ETATS[nom]
        R = {"reglages": s}
        Up, Lp = self.lignes(s)
        # ouverture : reconstruite sur les lignes déformées (même nombre de points pour tous les états)
        pts = list(zip(self.xs, Up)) + list(zip(self.xs[::-1], Lp[::-1]))[1:-1]
        from lib import lisser
        R["ouverture"] = lisser(np.array(pts), 38.0)
        for couche in HAUT + BAS:
            f = self.champ(s, couche)
            items = self.C[couche] if isinstance(self.C[couche], list) else [self.C[couche]]
            R[couche] = [{**c, "d": self.deformer(c["d"], f)} for c in items]
        return R


# ---------------------------------------------------------------- œil fermé : une seule ligne (16/12/2026)
# Un œil fermé n'est pas la masse des cils déformée (elle laissait un contour creux) : c'est la masse rabattue en UNE ligne,
# tirée de l'œil lui-même (couleur de la masse, épaisseur d'après celle des cils, aile vers la pointe de la masse).
# ∪ (arc < 0) : épaisse au centre, pointe relevée vers l'aile, 2-3 petits cils qui pendent ; ∩ (arc > 0) : effilée aux deux
# bouts ; plis (douleur) : deux plis courts au-dessus et au-dessous, côté nez. Même calcul dans src/t4/Yeux5.ts (lignesFermees).
def fondu_ferme(s):
    """Part de l'œil fermé (0 = masse des cils, 1 = ligne fermée) : ne joue qu'en fin de fermeture."""
    t = min(1.0, max(0.0, (s["ferme"] - 0.8) / 0.2))
    return t * t * (3 - 2 * t)


def lignes_fermees(O, s):
    """Chemin de l'œil fermé (repère 576 × 384) : ligne + cils + plis en un seul chemin, couleur de la masse.
    Ligne médiane analytique (pas de bosse héritée des paupières) : droite coin du nez → coin de la tempe, plus un arc
    (∪ / ∩, même amplitude que la ligne fermée des paupières), plus l'inclinaison ; prolongée en douceur vers l'aile."""
    nums = [float(v) for v in NUM.findall(O.C["masse"][0]["d"])]
    P = np.array(nums[: len(nums) // 2 * 2]).reshape(-1, 2)
    k = int(P[:, 0].argmax()); mx, my = P[k]
    hmax, xg, xd = O.hmax, O.xg, O.xd
    arc, incl = s["arc"], s["incl"]
    heur = min(1.0, max(0.0, arc))
    m0 = lambda v, x: float(np.mean([O.ligne(v, x + d) for d in (-12, -6, 0, 6, 12)]))
    yA = lambda x: m0(O.U, x) + 0.74 * (m0(O.L, x) - m0(O.U, x))
    Ny, Ty = yA(xg + 6), yA(xd - 6)
    hm = O.ligne(O.L, (xg + xd) / 2) - O.ligne(O.U, (xg + xd) / 2)
    # arc : flèche au milieu (∪ vers le bas) ; un œil fermé au repos tombe un peu sous la corde
    B = -arc * 0.34 * hmax + 0.12 * hm * (1 - heur)
    def Y(u):
        b = math.sin(math.pi * u)
        return Ny + (Ty - Ny) * u + B * b + incl * 0.12 * hmax * (1 - 2 * u) * b
    # aile : courbe de Bézier quadratique tangente à la ligne au coin de la tempe
    tx = xd + (0.42 - 0.22 * heur) * (mx - xd)
    ty = Ty + (1 - heur) * 0.22 * (my - Ty) + heur * 0.05 * hmax
    du = 1e-3; dydx = (Y(1) - Y(1 - du)) / (du * (xd - xg))
    lc = 0.5 * (tx - xd); cx_, cy_ = xd + lc, Ty + dydx * lc
    TH = float(np.median(O.TH))
    E = min(24.0, max(14.0, 0.7 * TH)) * (1 - 0.2 * heur)
    n1, n2 = 40, 12
    c = [(xg + (xd - xg) * i / n1, Y(i / n1)) for i in range(n1 + 1)]
    for j in range(1, n2 + 1):
        w = j / n2
        c.append(((1 - w) ** 2 * xd + 2 * (1 - w) * w * cx_ + w * w * tx, (1 - w) ** 2 * Ty + 2 * (1 - w) * w * cy_ + w * w * ty))
    c = np.array(c); n = len(c) - 1
    t = np.gradient(c, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True)
    nrm = np.stack([-t[:, 1], t[:, 0]], 1)  # vers le bas
    sl = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))]); v = sl / sl[-1]
    if heur > 0: ep = E * np.sin(np.pi * v) ** 0.8
    else: ep = E * np.sin(np.pi * np.clip(v * 0.94 + 0.06, 0, 1)) ** 0.55 * (0.75 + 0.4 * v) * np.minimum(1, (1 - v) / 0.25) ** 0.7
    haut = c - nrm * ep[:, None] * 0.5; bas = c + nrm * ep[:, None] * 0.5
    f = lambda q: f"{q[0]:.2f} {q[1]:.2f}"
    contour = lambda a, b: "M" + "L".join(f(q) for q in np.concatenate([a, b[::-1]])) + "Z"
    d = [contour(haut, bas)]
    # cils qui pendent (∪) : 3 petites pointes sous la moitié côté tempe, penchées vers l'aile
    cil = max(0.0, min(1.0, -arc * 3))
    if cil > 0.01:
        for vv, lg, ang in ((0.6, 1.3, 0.4), (0.72, 1.7, 0.55), (0.83, 1.5, 0.75)):
            i = int(np.argmin(abs(v - vv))); b0 = c[i] + nrm[i] * ep[i] * 0.3; tt = t[i]; nn_ = nrm[i]
            dirv = nn_ * math.cos(ang) + tt * math.sin(ang)
            L_ = lg * E * cil; w_ = E * 0.32
            a1, a2, pk = b0 - tt * w_, b0 + tt * w_, b0 + dirv * L_
            d.append(f"M{f(a1)}Q{f(b0 + dirv * L_ * 0.5 - tt * w_ * 0.1)} {f(pk)}Q{f(b0 + dirv * L_ * 0.35 + tt * w_ * 0.8)} {f(a2)}Z")
    # plis (douleur) : un trait court au-dessus et un au-dessous, côté nez, effilés aux deux bouts
    pl = s.get("plis", 0)
    if pl > 0.01:
        for (v0, v1, off, k_) in ((0.04, 0.46, -1, 0.85), (0.1, 0.36, 1, 0.7)):
            sel = (v >= v0) & (v <= v1)
            seg, nr = c[sel], nrm[sel]
            w = np.sin(np.pi * np.linspace(0, 1, len(seg)))
            seg = seg + nr * off * (E * 0.9 + 6 + w[:, None] * E * 1.3)
            e2 = 0.5 * E * pl * k_ * w ** 0.8
            d.append(contour(seg - nr * e2[:, None] * 0.5, seg + nr * e2[:, None] * 0.5))
    # une forme par trait (des contours de sens opposés qui se chevauchent se creuseraient)
    return [{"d": x, "fill": O.C["masse"][0]["fill"]} for x in d]


def pupille_point(C, iris):
    cx, cy, r, _ = iris
    # point : petit losange arrondi au centre de la fente (même encre)
    px = C["pupille"]
    return {"d": f"M{cx:.2f} {cy - r * 0.2:.2f}C{cx + r * 0.08:.2f} {cy - r * 0.08:.2f} {cx + r * 0.1:.2f} {cy:.2f} {cx + r * 0.1:.2f} {cy + r * 0.06:.2f}C{cx + r * 0.1:.2f} {cy + r * 0.16:.2f} {cx + r * 0.04:.2f} {cy + r * 0.2:.2f} {cx:.2f} {cy + r * 0.2:.2f}C{cx - r * 0.04:.2f} {cy + r * 0.2:.2f} {cx - r * 0.1:.2f} {cy + r * 0.16:.2f} {cx - r * 0.1:.2f} {cy + r * 0.06:.2f}C{cx - r * 0.1:.2f} {cy:.2f} {cx - r * 0.08:.2f} {cy - r * 0.08:.2f} {cx:.2f} {cy - r * 0.2:.2f}Z", "fill": px["fill"]}


def svg_etat(O, nom, R, iris_dx=0.0, iris_dy=0.0):
    C = O.C
    s = R["reglages"]
    p = lambda items, ids: "".join(f'<path id="{ids}{"" if len(items) == 1 else " " + str(i + 1)}" d="{c["d"]}" fill="{c["fill"]}" fill-rule="evenodd"/>' for i, c in enumerate(items))
    g = lambda i, body, extra="": f'<g id="{i}"{extra}>{body}</g>'
    cx, cy = O.iris[0], O.iris[1]
    sc = s["iris"]
    r_ = O.iris[2]
    iris_dx += max(-0.6, min(0.6, s["regard"][0])) * r_ * 0.62; iris_dy -= max(-0.6, min(0.6, s["regard"][1])) * r_ * 0.34
    tr = f' transform="translate({cx + iris_dx:.2f} {cy + iris_dy:.2f}) scale({sc}) translate({-cx:.2f} {-cy:.2f})"'
    pup = [pupille_point(C, O.iris)] if s["pupille"] == "point" else [C["pupille"]]
    plein = g("fond d'iris", p([C["iris_fond"]], "fond d'iris")) if s["pupille"] == "point" and "iris_fond" in C else ""
    # disque, facettes et pupille coupés au disque de l'iris (l'encre voisine prise avec le disque ne déborde plus)
    rx_, ry_ = O.iris[2] * 1.01, O.iris[3] * 1.01
    tq = min(1.0, max(0.0, (1 - sc) / 0.15)); kc = 1.01 + 2 * (1 - tq * tq * (3 - 2 * tq))
    kx, ky, kr, ks = O.coupe if kc < 1.5 else O.iris
    clip = f'<clipPath id="ci"><ellipse cx="{kx:.2f}" cy="{ky:.2f}" rx="{kr * kc:.2f}" ry="{ks * kc:.2f}"/></clipPath>'
    pale = s.get("pale", 0)
    voile = f'<ellipse id="voile" cx="{cx:.2f}" cy="{cy:.2f}" rx="{rx_:.2f}" ry="{ry_:.2f}" fill="{C["fond"]["fill"]}" fill-opacity="{0.8 * pale:.2f}"/>' if pale > 0.01 else ""
    refl = g("reflets", p(C["reflets"], "reflet")) if pale < 0.5 else ""
    bord = g("bord d'iris", p(C["bord_iris"], "bord")) if C.get("bord_iris") else ""
    iris = g("iris", bord + g("coupe", g("disque", p([C["iris_base"]], "disque")) + plein + g("facettes", p(C["facettes"], "facette")) + g("pupille", p(pup, "pupille")), ' clip-path="url(#ci)"') + refl + voile, tr)
    dedans = g("dedans", g("fond", p([C["fond"]], "fond")) + g("ombre du blanc", p(R["ombre_haut"], "ombre haute") + p(R["ombre_bas"], "ombre basse")) + iris, f' mask="url(#m)"')
    defs = clip + f'<mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="576" height="384"><path id="ouverture" d="{R["ouverture"]}" fill="#fff"/></mask>'
    op = f' opacity="{s["bas_op"]}"' if s["bas_op"] < 1 else ""
    fc = fondu_ferme(s)
    om = f' opacity="{1 - fc:.3f}"' if fc > 0 else ""
    opl = f' opacity="{1 - fc:.3f}"' if fc > 0 else ""
    corps = dedans + g("contour du bas", p(R["bas"], "contour du bas"), op)
    if fc < 0.999: corps += g("masse des cils", p(R["masse"], "masse des cils"), om)
    if fc < 0.999: corps += g("pli de paupiere", p(R["pli"], "pli"), opl)
    if fc > 0.001: corps += g("ligne fermee", p(lignes_fermees(O, s), "ligne fermee"), f' opacity="{fc:.3f}"' if fc < 0.999 else "")
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="576" height="384" viewBox="0 0 576 384"><defs>{defs}</defs><g id="{nom}">{corps}</g></svg>'


def main(nns):
    os.makedirs(f"{ICI}/etats", exist_ok=True)
    for nn in nns:
        O = Oeil(nn)
        out = {"nn": nn, "iris": O.iris, "U": [[float(x), float(y)] for x, y in zip(O.xs, O.U)], "L": [[float(x), float(y)] for x, y in zip(O.xs, O.L)],
               "fixe": {"fond": O.C["fond"], "iris_base": O.C["iris_base"], "iris_fond": O.C.get("iris_fond"), "facettes": O.C["facettes"], "reflets": O.C["reflets"],
                        "pupille": O.C["pupille"], "pupille_point": pupille_point(O.C, O.iris)}, "etats": {}}
        for nom in ETATS:
            R = O.etat(nom)
            out["etats"][nom] = R
            open(f"{ICI}/etats/oeil-{nn}-{nom}.svg", "w").write(svg_etat(O, nom, R))
        json.dump(out, open(f"{ICI}/etats/oeil-{nn}.json", "w"))
        print(nn, "ok", len(ETATS), "états")


if __name__ == "__main__":
    main(sys.argv[1:])
