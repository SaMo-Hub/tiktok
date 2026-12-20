"""Reconstruction propre d'un œil de Sacha en calques nommés (16/12/2026).

Lit originaux/oeil-NN.json (formes tracées automatiquement, sans structure), en déduit la structure de l'œil puis écrit
des calques propres (chemins simplifiés, courbes et angles nets, aucune micro-forme) :

  fond            blanc de l'œil, une forme fermée (sous le masque, déborde largement sous les paupières)
  ombre du blanc  aplats mauves (haut, collés à la paupière) et rosés (bas), un aplat par teinte
  iris            disque (contour sombre) + facettes de couleur de l'original, nettoyées et coupées au disque
  pupille         fente (relevée sur l'encoche de l'original, prolongée jusqu'en haut du disque)
  reflets         grand reflet et ses traits
  contour du bas  encre sous l'ouverture + teintes colorées du bas
  masse des cils  encre au-dessus de l'ouverture : paupière, aile, cils (une forme) + teintes colorées
  pli de paupière traits séparés au-dessus de la masse
  ouverture       masque : entre la ligne de paupière du haut U et celle du bas L

Sortie : modele/oeil-NN.json (géométrie : lignes U et L, ellipse de l'iris, calques en points), utilisée par expressions.py.
Usage : reconstruire.py NN [--vue sortie.png]
"""
import json, math, os, sys
import numpy as np
from scipy import ndimage as ndi
from lib import *

Z = 4
CONFIG = json.load(open(f"{ICI}/config.json")) if os.path.exists(f"{ICI}/config.json") else {}


def props(fill):
    c = np.array(couleur(fill)); mx, mn = c.max(), c.min()
    return c, mx - mn, 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]


def couleur_grad(fill, defs):
    """Couleur moyenne d'un dégradé (aplat de remplacement)."""
    if fill.startswith("#"): return couleur(fill)
    import re
    gid = fill[5:-1]
    i = defs.find(f'id="{gid}"'); j = defs.find("</linearGradient>", i)
    cs = [couleur(c) for c in re.findall(r'stop-color="(#[0-9A-Fa-f]{6})"', defs[i:j])]
    return tuple(np.mean(cs, 0)) if cs else (0.8, 0.8, 0.82)


def charger(nn):
    J = json.load(open(f"{ICI}/originaux/oeil-{nn}.json"))
    svg = open(f"{ICI}/originaux/oeil-{nn}.svg").read()
    defs = svg[svg.find("<defs>") + 6: svg.find("</defs>")]
    import re
    m = re.search(r'<rect width="([\d.]+)" height="([\d.]+)" fill="white" transform="translate\(([\d.]+) ([\d.]+)\)"', defs)
    ox, oy = J["cellule"]
    clip = (float(m.group(3)) - ox, float(m.group(4)) - oy, float(m.group(1)), float(m.group(2))) if m else (0, 0, 576, 384)
    return J, defs, ox, oy, clip


def masques(nn, J, ox, oy, clip):
    cache = f"{ICI}/cache/m{nn}.npz"
    if os.path.exists(cache): return np.load(cache)["m"].astype(np.float32)
    cx, cy, cw, ch = clip
    M = []
    for f in J["formes"]:
        g = f'<g transform="translate({-ox} {-oy})"><path d="{f["d"]}" fill="#000"' + (f' fill-rule="{f["fr"]}"' if f.get("fr") else "") + "/></g>"
        svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="576" height="384" viewBox="0 0 576 384"><clipPath id="c"><rect x="{cx}" y="{cy}" width="{cw}" height="{ch}"/></clipPath><g clip-path="url(#c)">{g}</g></svg>'
        M.append(rendre(svg, Z)[..., 3])
    M = np.stack(M)
    os.makedirs(f"{ICI}/cache", exist_ok=True)
    np.savez_compressed(cache, m=M.astype(np.float16))
    return M


def lissage(v, sig):
    ok = np.isfinite(v)
    if ok.sum() < 3: return v
    x = np.arange(len(v)); vv = np.interp(x, x[ok], v[ok])
    s = ndi.gaussian_filter1d(vv, sig, mode="nearest")
    s[~ok] = np.nan
    return s


def tracer_masque(m, tol=0.3, aire_min=3.0, angle=38.0):
    return tracer(m.astype(np.float32), Z, tol=tol, aire_min=aire_min, angle_coin=angle)


def reconstruire(nn):
    cfg = {**CONFIG.get("defaut", {}), **CONFIG.get(nn, {})}
    J, defs, ox, oy, clip = charger(nn)
    F = J["formes"]
    M = masques(nn, J, ox, oy, clip)
    n, H, W = M.shape
    info = []
    for k, f in enumerate(F):
        c = np.array(couleur_grad(f["fill"], defs)); ch = c.max() - c.min(); l = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
        cl = "encre" if (ch < 0.07 and l < 0.2) or l < 0.06 else "couleur" if ch >= 0.1 else "clair"
        if k in cfg.get("forcer_encre", []): cl = "encre"
        if k in cfg.get("ignorer", []): cl = "ignore"
        info.append({"k": k, "c": c, "ch": ch, "l": l, "cl": cl, "aire": float(M[k].sum()) / Z / Z})
    # pixel → forme du dessus (ordre d'empilement) ; carte des classes visibles
    dessus = np.full((H, W), -1, np.int16)
    for k in range(n):
        if info[k]["cl"] == "ignore": continue
        dessus[M[k] > 0.5] = k
    classe = np.full((H, W), 0, np.int8)  # 0 vide, 1 encre, 2 clair, 3 couleur
    for k in range(n):
        classe[dessus == k] = {"encre": 1, "clair": 2, "couleur": 3, "ignore": 0}[info[k]["cl"]]
    encre = classe == 1
    # 1. intérieur visible (non-encre), composantes principales seulement
    inter = (classe == 2) | (classe == 3)
    lab, nl = ndi.label(inter)
    tailles = ndi.sum(np.ones_like(lab), lab, range(1, nl + 1))
    garde = [i + 1 for i, s in enumerate(tailles) if s > 900 * Z * Z / 16]
    inter = np.isin(lab, garde)
    # 2. facettes de l'iris : formes colorées, groupe principal
    coul = classe == 3
    lab, nl = ndi.label(ndi.binary_closing(coul, iterations=2 * Z))
    t = ndi.sum(coul, lab, range(1, nl + 1)) if nl else [0]
    fac = coul & (lab == (np.argmax(t) + 1)) if nl else coul
    ys, xs = np.nonzero(fac)
    fx0, fx1, fy0, fy1 = (xs.min() / Z, xs.max() / Z, ys.min() / Z, ys.max() / Z) if len(xs) else (180, 320, 230, 330)
    # ligne la plus large des facettes → bord sombre de l'iris à gauche et à droite (encre adjacente)
    # cercle de l'iris : ajusté sur la frontière blanc / encre autour des facettes (le bord sombre de l'iris et son
    # haut caché sous la paupière font partie du disque), moindres carrés itérés (on écarte la ligne de paupière)
    clair_v = classe == 2
    bord = clair_v & ndi.binary_dilation(encre, iterations=2)
    by, bx = np.nonzero(bord)
    sel = (bx > (fx0 - 45) * Z) & (bx < (fx1 + 45) * Z) & (by > (fy0 - 45) * Z) & (by < (fy1 + 4) * Z)
    px_, py_ = bx[sel] / Z, by[sel] / Z
    cx0, cy0 = (fx0 + fx1) / 2, (fy0 + fy1) / 2
    r0 = (fx1 - fx0) / 2 + 15
    cxe, cye, re_ = cx0, fy1 - r0, r0
    for it in range(12):
        d_ = np.hypot(px_ - cxe, py_ - cye) - re_
        tol = max(2.0, 12.0 * 0.7 ** it)
        k_ = np.abs(d_) < tol
        if k_.sum() < 10: break
        A_ = np.c_[2 * px_[k_], 2 * py_[k_], np.ones(k_.sum())]; b_ = px_[k_] ** 2 + py_[k_] ** 2
        sol = np.linalg.lstsq(A_, b_, rcond=None)[0]
        cxe, cye = sol[0], sol[1]; re_ = math.sqrt(max(1, sol[2] + cxe ** 2 + cye ** 2))
    e = cfg.get("iris")
    if e:
        ecx, ecy, erx, ery = e
    else:
        ecx, ecy, erx, ery = cxe, cye, re_, re_ * cfg.get("iris_ratio", 1.0)
    # facettes = pixels colorés (ou gris moyens : iris gris) visibles dans le disque
    lum_v = np.array([i["l"] for i in info] + [1.0])[np.where(dessus >= 0, dessus, len(info))]
    dans_c = np.hypot(np.arange(W)[None, :] / Z - ecx, np.arange(H)[:, None] / Z - ecy) <= max(erx, ery) * 1.02
    fac = dans_c & ((classe == 3) | ((classe == 2) & (lum_v < cfg.get("iris_gris", 0.0))))
    if cfg.get("coupe_haut"):
        cp = np.array(cfg["coupe_haut"], float)
        fac &= np.arange(H)[:, None] / Z > np.interp(np.arange(W) / Z, cp[:, 0], cp[:, 1])[None, :] + cfg.get("coupe_iris", 0)
    ys, xs = np.nonzero(fac)
    fx0, fx1, fy0, fy1 = xs.min() / Z, xs.max() / Z, ys.min() / Z, ys.max() / Z
    # reflets : formes claires entourées d'encre (grand reflet posé sur le haut sombre de l'iris)
    reflets = []
    for k in range(n):
        if info[k]["cl"] != "clair" or info[k]["aire"] < 20: continue
        vis = dessus == k
        if vis.sum() == 0: continue
        bord_ = ndi.binary_dilation(vis, iterations=3 * Z) & ~vis
        yy_, xx_ = np.nonzero(vis)
        dc = math.hypot(xx_.mean() / Z - ecx, yy_.mean() / Z - ecy)
        clair_net = info[k]["l"] > 0.78 and info[k]["ch"] < 0.12
        entoure = (encre[bord_] | (classe[bord_] == 3)).mean() > 0.75
        petit = vis.sum() / Z / Z < 0.22 * math.pi * erx * erx
        if clair_net and entoure and petit and dc < erx * 0.95: reflets.append(k)
    reflets += cfg.get("reflets_plus", [])
    for k in reflets: inter &= ~(dessus == k)
    # 3. lignes de paupière : haut U et bas L de l'intérieur, colonne par colonne. Les teintes colorées hors du disque
    # (cils rouges, reflets de couleur sur la paupière) ne comptent pas : seules les teintes claires et l'iris.
    # coupe manuelle (paupière lourde peinte en teintes claires) : rien au-dessus de cette ligne n'appartient à l'ouverture
    if cfg.get("coupe_haut"):
        cp = np.array(cfg["coupe_haut"], float)
        ligne_c = np.interp(np.arange(W) / Z, cp[:, 0], cp[:, 1], left=-1e9, right=-1e9)
        inter &= np.arange(H)[:, None] / Z > ligne_c[None, :]
    # première passe : mi-hauteur grossière de l'ouverture ; on retire ensuite les teintes sombres hors disque sous cette mi-hauteur
    cols0 = np.nonzero(inter.any(0))[0]
    mi0 = np.full(W, np.nan)
    for x in cols0:
        c_ = np.nonzero(inter[:, x])[0]; mi0[x] = (c_[0] + c_[-1]) / 2
    mi0 = lissage(mi0, 15 * Z)
    sous = np.arange(H)[:, None] > np.nan_to_num(mi0, nan=1e9)[None, :]
    dans_c2 = np.hypot(np.arange(W)[None, :] / Z - ecx, np.arange(H)[:, None] / Z - ecy) <= max(erx, ery) * 1.15
    inter &= ~((classe == 3) & ~dans_c2 & (lum_v < cfg.get("seuil_teinte_paupiere", 0.45)) & sous)
    lab, nl = ndi.label(inter); t_ = ndi.sum(inter, lab, range(1, nl + 1))
    inter = np.isin(lab, [i + 1 for i, v in enumerate(t_) if v > 900 * Z * Z / 16])
    xsI = np.nonzero(inter.any(0))[0]
    U = np.full(W, np.nan); L = np.full(W, np.nan)
    for x in xsI:
        col = np.nonzero(inter[:, x])[0]
        U[x] = col[0] / Z; L[x] = col[-1] / Z
    X = np.arange(W) / Z
    # au-dessus de l'iris : U interpolée (le haut de l'iris est sombre, il appartient à l'iris)
    # ancres : en partant des bords du disque vers l'extérieur, premier point où la ligne redevient douce (pente < 1,2)
    Us = lissage(U.copy(), 1.5 * Z)
    dU = np.gradient(Us) * Z
    def ancre(x0, sens):
        x = x0
        while 0 < x < W - 1 and (not np.isfinite(Us[x]) or abs(dU[x]) > 1.2): x += sens
        return x
    ia = ancre(int((ecx - erx * 0.98) * Z), -1); ib = ancre(int((ecx + erx * 0.98) * Z), +1)
    ia -= int(cfg.get("elargir", 6) * Z); ib += int(cfg.get("elargir", 6) * Z)
    ia = int(cfg.get("ancre_g", ia / Z) * Z); ib = int(cfg.get("ancre_d", ib / Z) * Z)
    ua, ub = float(Us[ia]), float(Us[ib])
    def pente_(x0, x1):
        xx = np.arange(min(x0, x1), max(x0, x1)); vv = Us[xx]; k = np.isfinite(vv)
        return float(np.clip(np.polyfit(X[xx][k], vv[k], 1)[0], -1, 1)) if k.sum() > 4 else 0.0
    pa = pente_(ia - 12 * Z, ia); pb = pente_(ib, ib + 12 * Z)
    xa_, xb_ = X[ia], X[ib]
    if os.environ.get("DEBUG"): print("interp", ia / Z, ib / Z, ua, ub, pa, pb)
    for x in range(ia, ib + 1):
        s = (X[x] - xa_) / (xb_ - xa_); h00, h10, h01, h11 = 2 * s**3 - 3 * s**2 + 1, s**3 - 2 * s**2 + s, -2 * s**3 + 3 * s**2, s**3 - s**2
        U[x] = h00 * ua + h10 * (xb_ - xa_) * pa + h01 * ub + h11 * (xb_ - xa_) * pb
    # la paupière passe au-dessus des reflets (le grand reflet est posé sur le haut sombre de l'iris) : arche relevée
    marge = cfg.get("marge_reflet", 4.0)
    plafond = np.full(W, np.inf)
    # l'iris visible (facettes colorées) reste sous la paupière : la ligne passe au-dessus de leur haut
    for x in range(ia, ib + 1):
        col = np.nonzero(fac[:, x])[0]
        if len(col): plafond[x] = min(plafond[x], col[0] / Z - 1.0)
    for k in reflets:
        yy_, xx_ = np.nonzero(M[k] > 0.5)
        for x in np.unique(xx_): plafond[x] = min(plafond[x], yy_[xx_ == x].min() / Z - marge)
    seg = slice(ia, ib + 1)
    for it in range(40):
        v = np.minimum(U[seg], plafond[seg])
        v = ndi.gaussian_filter1d(np.r_[np.full(60 * Z, v[0]), v, np.full(60 * Z, v[-1])], 10 * Z)[60 * Z:-60 * Z]
        # raccord : extrémités fixées
        n_ = len(v); w_ = np.clip(np.minimum(np.arange(n_), n_ - 1 - np.arange(n_)) / (12 * Z), 0, 1)
        U[seg] = U[seg] * (1 - w_) + v * w_
    U[seg] = np.minimum(U[seg], plafond[seg] + 0.5)
    # sous l'iris : L = bas de l'intérieur (facettes comprises)
    ok = np.isfinite(U) & np.isfinite(L)
    xg, xd = np.nonzero(ok)[0][[0, -1]]
    U = lissage(U, cfg.get("lisse_U", 3.0) * Z); L = lissage(L, cfg.get("lisse_L", 4.0) * Z)
    U[:xg] = np.nan; U[xd + 1:] = np.nan; L[:xg] = np.nan; L[xd + 1:] = np.nan
    # coins : U et L se rejoignent
    for x in range(xg, xd + 1):
        if U[x] > L[x]: m_ = (U[x] + L[x]) / 2; U[x] = L[x] = m_
    # 4. encre : masse des cils (au-dessus de U), contour du bas (sous L), pli (traits isolés au-dessus)
    D = cfg.get("recouvrement", 1.6)
    Ygrid = np.arange(H)[:, None] / Z
    # partage de l'encre hors de l'ouverture : chaque pixel va à la paupière (ligne U ou L, prolongées de leurs tangentes
    # au-delà des coins) la plus proche ; dans l'ouverture : au-dessus de la mi-hauteur → haut, sinon → bas
    from scipy.spatial import cKDTree
    xsU = np.arange(xg, xd + 1)
    def poly(v):
        P = np.c_[X[xsU], v[xsU]]
        n_ = 12 * Z
        tg0 = (P[0] - P[min(n_, len(P) - 1)]); tg0 /= np.linalg.norm(tg0) + 1e-9
        tg1 = (P[-1] - P[max(-n_ - 1, -len(P))]); tg1 /= np.linalg.norm(tg1) + 1e-9
        ext0 = P[0] + np.outer(np.linspace(40, 0.25, 160), tg0); ext1 = P[-1] + np.outer(np.linspace(0.25, 40, 160), tg1)
        return np.r_[ext0, P, ext1]
    PU, PL = poly(U), poly(L)
    tU, tL = cKDTree(PU), cKDTree(PL)
    iy, ix = np.nonzero(encre)
    pts = np.c_[ix / Z, iy / Z]
    dU_, _ = tU.query(pts); dL_, _ = tL.query(pts)
    vers_haut = np.zeros_like(encre); vers_haut[iy, ix] = dU_ <= dL_
    # dans l'intervalle de l'ouverture : règle par colonne (au-dessus de la mi-hauteur → haut)
    mi_ = np.nan_to_num((U + L) / 2, nan=np.nan)
    dans_x = np.isfinite(mi_)[None, :] & encre
    vers_haut = np.where(dans_x, Ygrid < np.nan_to_num(mi_, nan=0)[None, :], vers_haut)
    # au-delà des coins : à droite, au-dessus d'une ligne qui part du coin en descendant (pente 0,35) → haut ; à gauche → haut
    ycd = (U[xd] + L[xd]) / 2; pd_ = cfg.get("pente_coin_droit", 0.35)
    au_dela = np.arange(W)[None, :] > xd
    vers_haut = np.where(au_dela & encre, Ygrid < ycd + pd_ * (np.arange(W)[None, :] / Z - X[xd]), vers_haut)
    vers_haut = np.where((np.arange(W)[None, :] < xg) & encre, True, vers_haut)
    Uf = np.nan_to_num(U, nan=1e9); Lf = np.nan_to_num(L, nan=-1e9)
    dans_o = (Ygrid > Uf[None, :] + D) & (Ygrid < Lf[None, :] - D)
    encre_pl = np.zeros_like(encre)
    for k in range(n):
        if info[k]["cl"] == "encre": encre_pl |= M[k] > 0.5
    loin_iris = np.hypot(np.arange(W)[None, :] / Z - ecx, Ygrid - ecy) > max(erx, ery) * 1.15
    ouv_ = (Ygrid >= np.nan_to_num(U, nan=1e9)[None, :]) & (Ygrid <= np.nan_to_num(L, nan=-1e9)[None, :])
    encre_pl = (encre_pl & (classe == 3) & loin_iris & ~ouv_) | encre  # encre cachée sous les teintes des paupières seulement
    vers_haut2 = np.where(np.isfinite(mi_)[None, :], Ygrid < np.nan_to_num(mi_, nan=0)[None, :], True)
    vers_haut2 = np.where(au_dela, Ygrid < ycd + pd_ * (np.arange(W)[None, :] / Z - X[xd]), vers_haut2)
    haut = encre_pl & np.where(encre, vers_haut, vers_haut2) & ~dans_o
    basm = encre_pl & ~np.where(encre, vers_haut, vers_haut2) & ~dans_o
    # recouvrement : chaque paupière déborde de D sur l'autre (aucun liseré entre les deux formes)
    haut = encre_pl & ndi.binary_dilation(haut, iterations=int(D * Z))
    basm = encre_pl & ndi.binary_dilation(basm, iterations=int(D * Z))
    # composantes du haut : la plus grande = masse ; au-dessus et séparées = pli
    lab, nl = ndi.label(haut)
    t = ndi.sum(haut, lab, range(1, nl + 1))
    masse = lab == (np.argmax(t) + 1)
    pli = haut & ~masse
    lab2, n2 = ndi.label(pli); t2 = ndi.sum(pli, lab2, range(1, n2 + 1))
    pli = np.isin(lab2, [i + 1 for i, s in enumerate(t2) if s > 25 * Z * Z])
    lab3, n3 = ndi.label(basm); t3 = ndi.sum(basm, lab3, range(1, n3 + 1))
    basm = np.isin(lab3, [i + 1 for i, s in enumerate(t3) if s > 25 * Z * Z])
    # 5. ouverture (masque) : polygone U → L
    pas = cfg.get("pas_ligne", 6.0)
    xs_l = np.arange(X[xg], X[xd], pas).tolist() + [X[xd]]
    def ech(v, x): return float(np.interp(x * Z, np.arange(W), np.nan_to_num(v, nan=np.nanmean(v))))
    Up = [(x, ech(U, x)) for x in xs_l]; Lp = [(x, ech(L, x)) for x in xs_l]
    # 6. teintes : formes claires non blanches → ombre (haut ou bas), formes colorées hors iris → paupières
    Um = np.where(np.isfinite(U), U, np.nan); Lm = np.where(np.isfinite(L), L, np.nan)
    ouvre = (Ygrid >= np.nan_to_num(Um, nan=1e9)[None, :]) & (Ygrid <= np.nan_to_num(Lm, nan=-1e9)[None, :])
    cands = [(float(((dessus == k) & ouvre & ~dans_c).sum()), k) for k in range(n) if info[k]["cl"] in ("clair", "couleur") and info[k]["l"] > 0.6 and k not in reflets]
    kb = max(cands)[1] if cands else None
    cblanc = info[kb]["c"] if kb is not None else np.array([0.94, 0.93, 0.94])
    Um = np.where(np.isfinite(U), U, np.nan); Lm = np.where(np.isfinite(L), L, np.nan)
    ouvre = (Ygrid >= np.nan_to_num(Um, nan=1e9)[None, :]) & (Ygrid <= np.nan_to_num(Lm, nan=-1e9)[None, :])
    ellipse = ((np.arange(W)[None, :] / Z - ecx) / erx) ** 2 + ((Ygrid - ecy) / ery) ** 2 <= 1
    groupes = {"ombre_haut": [], "ombre_bas": [], "iris": [], "cils": [], "bas": [], "reflets": []}
    mid = np.nan_to_num((Um + Lm) / 2, nan=0)
    parts_dehors = {}
    for k in range(n):
        i = info[k]
        if i["cl"] in ("ignore", "encre"): continue
        if k in reflets: groupes["reflets"].append(k); continue
        vis = dessus == k
        if vis.sum() < 2 * Z * Z: continue
        yy, xx = np.nonzero(vis)
        dans = (ouvre[vis]).mean()
        dans_iris = (ellipse[vis]).mean()
        blanc_k = np.abs(i["c"] - cblanc).max() < 0.03
        if dans_iris > 0.55 and dans >= 0.45 and (i["cl"] == "couleur" or (i["l"] > 0.55 and fac[vis].any() or ndi.binary_dilation(fac, iterations=Z)[vis].mean() > 0.3)):
            groupes["iris"].append(k); continue
        dedans_ = vis & ouvre; dehors_ = vis & ~ouvre
        if dehors_.sum() > 3 * Z * Z:
            yy2, xx2 = np.nonzero(dehors_)
            cote = "cils" if yy2.mean() / Z < mid[int(xx2.mean())] or mid[int(xx2.mean())] == 0 else "bas"
            groupes[cote].append(k); parts_dehors[k] = dehors_
        if dedans_.sum() > 3 * Z * Z and not blanc_k:
            yy2, xx2 = np.nonzero(dedans_)
            groupes["ombre_haut" if yy2.mean() / Z < mid[int(xx2.mean())] else "ombre_bas"].append(k)
    for k in cfg.get("vers_iris", []):
        for g in groupes.values():
            if k in g: g.remove(k)
        groupes["iris"].append(k)
    # 7. pupille : encre entre des facettes, dans l'ellipse (encoche), prolongée en fente vers le haut
    Ygrid_ = np.arange(H)[:, None] / Z
    lum_k = np.array([i["l"] for i in info] + [1.0])
    sombre = lum_k[np.where(dessus >= 0, dessus, len(info))] < cfg.get("seuil_pupille", 0.1)
    dansE = ellipse & (encre | sombre)
    pup = np.zeros_like(encre)
    for y in range(int(fy0 * Z), int(fy1 * Z)):
        r = fac[y]
        if not r.any(): continue
        a, b = np.nonzero(r)[0][[0, -1]]
        seg = dansE[y, a:b + 1]
        pup[y, a:b + 1] = seg
    lab, nl = ndi.label(pup); t = ndi.sum(pup, lab, range(1, nl + 1))
    pup = lab == (np.argmax(t) + 1) if nl else pup
    larg = pup.sum(1) / Z
    trop = np.nonzero(larg > 0.42 * erx)[0]
    if len(trop):
        coupe = trop.max() + 1
        pup[:coupe] = False
        lab, nl = ndi.label(pup); t = ndi.sum(pup, lab, range(1, nl + 1))
        pup = lab == (np.argmax(t) + 1) if nl else pup
    ys_, xs_ = np.nonzero(pup)
    if not len(ys_):  # pas d'encoche visible : fente fine au centre
        pup = ellipse & (np.abs(np.arange(W)[None, :] / Z - ecx) < 3) & (Ygrid_ < ecy + ery * 0.4)
        ys_, xs_ = np.nonzero(pup)
    pointe = (float(xs_[np.argmax(ys_)] / Z), float(ys_.max() / Z)) if len(ys_) else (ecx, ecy + ery * 0.3)
    haut_p = ys_.min()
    rang = np.nonzero(pup[haut_p + 2 * Z])[0]
    pa_, pb_ = (rang[0] / Z, rang[-1] / Z) if len(rang) else (pointe[0] - 8, pointe[0] + 8)
    y_h = (haut_p + 2 * Z) / Z
    # fente : de la largeur relevée en haut de l'encoche jusqu'en haut du disque, côtés légèrement bombés
    top = ecy - ery * 0.98
    pup_pts = {"pointe": pointe, "gauche": (pa_, y_h), "droite": (pb_, y_h), "haut": top}
    return dict(nn=nn, formes=F, info=info, M=M, dessus=dessus, classe=classe, encre=encre, masse=masse, pli=pli, basm=basm,
                U=U, L=L, Up=Up, Lp=Lp, xg=xg, xd=xd, iris=(ecx, ecy, erx, ery), fac=fac, groupes=groupes, reflets=reflets,
                cblanc=cblanc, parts_dehors=parts_dehors, pupille=pup_pts, pup_masque=pup, defs=defs, clip=clip, cfg=cfg, ouvre=ouvre, ellipse=ellipse)


# ------------------------------------------------------------------ calques propres
def hexc(c): return hexa(c)


def chemin_poly(pts, fermer=True):
    p = np.array(pts, float)
    return lisser(p, 38.0)


def couleur_mediane(info, ks):
    if not ks: return np.array([0.04, 0.05, 0.04])
    cs = np.array([info[k]["c"] for k in ks]); w = np.array([info[k]["aire"] for k in ks])
    return cs[np.argmax(w)]


def regrouper_teintes(info, ks, seuil=0.04):
    """Regroupe des formes par teinte proche (aplats étagés) ; garde l'ordre d'empilement du premier membre."""
    gs = []
    for k in ks:
        for g in gs:
            if np.abs(info[g[0]]["c"] - info[k]["c"]).max() < seuil: g.append(k); break
        else: gs.append([k])
    return gs


def calques(R):
    info, M, dessus, n = R["info"], R["M"], R["dessus"], len(R["info"])
    H, W = dessus.shape
    cfg = R["cfg"]
    ecx, ecy, erx, ery = R["iris"]
    Ygrid = np.arange(H)[:, None] / Z
    Xgrid = np.arange(W)[None, :] / Z
    encres = [k for k in range(n) if info[k]["cl"] == "encre"]
    cencre = couleur_mediane(info, encres)
    C = {}
    # ouverture (masque)
    Up, Lp = R["Up"], R["Lp"]
    C["ouverture"] = {"d": chemin_poly(Up + Lp[::-1][1:-1]), "fill": "#000000"}
    # fond : blanc, déborde de 70 au-dessus de U et de 3 sous L (caché par le masque)
    hmax = max(l[1] - u[1] for u, l in zip(Up, Lp))
    fond = [(x, y - 0.7 * hmax - 8) for x, y in Up] + [(x + 0.5, y + 4) for x, y in Lp[::-1]]
    fond[0] = (Up[0][0] - 6, Up[0][1]); fond[len(Up) - 1] = (Up[-1][0] + 6, Up[-1][1])
    C["fond"] = {"d": chemin_poly(fond), "fill": hexc(R["cblanc"])}
    # ombres : un aplat par teinte ; haut prolongé sous la paupière (12) ; parties sous l'iris complétées par la forme entière
    ell = R["ellipse"]
    U = np.nan_to_num(R["U"], nan=1e9)
    extra_g = {}
    for nom in ("ombre_haut", "ombre_bas"):
        C[nom] = []
        ks = list(R["groupes"][nom]); parts = {}
        for k in list(ks):
            f = R["formes"][k]["fill"]
            if f.startswith("url("):
                ks.remove(k)
                cs, off = stops(f, R["defs"])
                ys_, xs_ = np.nonzero(M[k] > 0.5); y0_, y1_ = ys_.min(), ys_.max()
                cut = int(y0_ + (y1_ - y0_) * off)
                vis_ = (M[k] > 0.5) & (dessus == k)
                for part_, col_ in ((vis_ & (np.arange(H)[:, None] < cut), cs[0]), (vis_ & (np.arange(H)[:, None] >= cut), cs[-1])):
                    if part_.sum() < 2 * Z * Z: continue
                    if np.abs(np.array(col_) - R["cblanc"]).max() < 0.04: continue  # = blanc : le fond s'en charge
                    tous = R["groupes"]["ombre_haut"] + R["groupes"]["ombre_bas"]
                    tous = [j for j in tous if not R["formes"][j]["fill"].startswith("url(")]
                    best = min(tous, key=lambda j: np.abs(info[j]["c"] - np.array(col_)).max()) if tous else None
                    if best is not None and np.abs(info[best]["c"] - np.array(col_)).max() < 0.1:
                        if best in ks: parts.setdefault(best, []).append(part_)
                        else: extra_g.setdefault(nom, []).append((part_, info[best]["c"]))
                    else: extra_g.setdefault(nom, []).append((part_, np.array(col_)))
        for g in regrouper_teintes(info, ks, cfg.get("seuil_teinte", 0.04)):
            m = np.zeros((H, W), bool)
            for k in g:
                m |= ((dessus == k) & ndi.binary_dilation(R["ouvre"], iterations=2 * Z)) | ((M[k] > 0.5) & ell)
                for extra in parts.get(k, []): m |= extra
            if nom == "ombre_haut":
                pres = m & (Ygrid <= U[None, :] + 4)
                cols = pres.any(0)
                m |= cols[None, :] & (Ygrid >= U[None, :] - 12) & (Ygrid <= U[None, :] + 4)
            m = ndi.binary_opening(ndi.binary_closing(m, iterations=Z), iterations=Z)
            d = tracer_masque(m, tol=0.35, aire_min=6)
            gc = max(g, key=lambda k: info[k]["aire"])
            if d: C[nom].append({"d": d, "fill": hexc(info[gc]["c"]), "formes": g})
        for part_, col_ in extra_g.get(nom, []):
            d = tracer_masque(ndi.binary_opening(part_, iterations=Z // 2), tol=0.35, aire_min=6)
            if d: C[nom].append({"d": d, "fill": hexc(col_)})
    # iris : disque + facettes coupées au disque
    E = ((Xgrid - ecx) / erx) ** 2 + ((Ygrid - ecy) / ery) ** 2
    # disque de l'iris = cercle ∪ facettes ∪ encre visible dans l'ouverture qui touche l'iris (bord sombre, coin sous la paupière)
    # sous la paupière on garde le contour exact de l'original ; au-dessus (caché au neutre) le cercle complète le disque
    Uv = np.nan_to_num(R["U"], nan=-1e9)[None, :]
    disque = ((E <= 1.0) & (Ygrid < Uv + 3)) | R["fac"]
    ei = R["encre"] & R["ouvre"]
    lab, nl = ndi.label(ei)
    touche = np.unique(lab[ndi.binary_dilation(disque, iterations=2) & ei])
    proche = np.hypot(Xgrid - ecx, Ygrid - ecy) <= erx + cfg.get("iris_portee", 16)
    disque |= np.isin(lab, [t for t in touche if t > 0]) & proche
    disque = ndi.binary_fill_holes(ndi.binary_opening(ndi.binary_closing(disque, iterations=3 * Z), iterations=Z))
    R["disque"] = disque
    zone = disque & R["ouvre"] & ~R["fac"] & (R["classe"] == 1)
    ks_, cnt = np.unique(dessus[zone], return_counts=True)
    cdisque = info[int(ks_[np.argmax(cnt)])]["c"] if len(ks_) and ks_[np.argmax(cnt)] >= 0 else cencre
    C["iris_base"] = {"d": tracer_masque(disque, tol=0.3, aire_min=10), "fill": hexc(cdisque)}
    cercle = np.hypot(Xgrid - ecx, Ygrid - ecy) <= erx * 0.9
    fy = np.nonzero(R["fac"].any(1))[0]; ymid = (fy[0] + fy[-1]) / 2 if len(fy) else ecy * Z
    hautf = R["fac"] & (np.arange(H)[:, None] < ymid)
    kk, cc = np.unique(dessus[hautf], return_counts=True)
    cf_ = info[int(kk[np.argmax(cc)])]["c"] if len(kk) else cdisque
    C["iris_fond"] = {"d": tracer_masque(cercle, tol=0.3, aire_min=10), "fill": hexc(np.array(cf_) * 0.55)}
    # reflets : formes claires entourées + formes posées dessus juste après (contour du reflet)
    refl = list(R["reflets"])
    iris_k = [k for k in R["groupes"]["iris"]]
    for r in R["reflets"]:
        ys, xs = np.nonzero(M[r] > 0.5)
        bx = (xs.min() - 6 * Z, xs.max() + 6 * Z, ys.min() - 6 * Z, ys.max() + 6 * Z)
        for k in list(iris_k):
            if k > r:
                v = dessus == k
                yy, xx = np.nonzero(v)
                if len(xx) and xx.min() >= bx[0] and xx.max() <= bx[1] and yy.min() >= bx[2] and yy.max() <= bx[3]:
                    iris_k.remove(k); refl.append(k)
    C["facettes"] = []
    for k in sorted(iris_k):
        m = (M[k] > 0.5) & disque
        if m.sum() < 3 * Z * Z: continue
        d = tracer_masque(m, tol=0.25, aire_min=3)
        if d: C["facettes"].append({"d": d, "fill": hexc(info[k]["c"]), "k": k})
    C["reflets"] = []
    for k in sorted(refl):
        m = M[k] > 0.5
        d = tracer_masque(m, tol=0.25, aire_min=2)
        if d: C["reflets"].append({"d": d, "fill": hexc(info[k]["c"]), "k": k})
    # pupille : encoche relevée + fente jusqu'en haut du disque
    pup = R["pup_masque"].copy()
    ys_, xs_ = np.nonzero(pup)
    if len(ys_):
        y0p = ys_.min(); cols = np.nonzero(pup[y0p:y0p + 2 * Z].any(0))[0]
        pup[:y0p + 1, cols] = True
    pup &= disque
    C["pupille"] = {"d": tracer_masque(pup, tol=0.25, aire_min=3), "fill": hexc(cencre)}
    # encre : masse des cils, pli, contour du bas (une forme chacune, trous bouchés) + teintes colorées par-dessus
    mid = np.nan_to_num((R["U"] + R["L"]) / 2, nan=-1e9)[None, :]
    reste = R["encre"] & R["ouvre"] & ~disque
    # recouvrement sur le disque : l'encre voisine déborde de 1,6 sur le bord de l'iris (pas de liseré clair à la jonction)
    reste = ndi.binary_dilation(reste, iterations=int(1.6 * Z)) & (reste | disque)
    masse = ndi.binary_fill_holes(ndi.binary_closing(R["masse"] | (reste & (Ygrid < mid)), iterations=Z // 2))
    C["masse"] = [{"d": tracer_masque(masse, tol=0.3, aire_min=4), "fill": hexc(cencre)}]
    proche_m = ndi.binary_dilation(masse, iterations=3 * Z)
    for k in R["groupes"]["cils"]:
        m = R["parts_dehors"].get(k, dessus == k)
        if not (m & proche_m).any(): continue  # éclat isolé (accident du tracé d'origine)
        if m.sum() < 3 * Z * Z: continue
        d = tracer_masque(m, tol=0.3, aire_min=3)
        if d: C["masse"].append({"d": d, "fill": hexc(info[k]["c"]), "k": k})
    C["pli"] = [{"d": tracer_masque(R["pli"], tol=0.3, aire_min=4), "fill": hexc(cencre)}] if R["pli"].any() else []
    basm = ndi.binary_fill_holes(ndi.binary_closing(R["basm"] | (reste & (Ygrid >= mid)), iterations=Z // 2))
    C["bas"] = [{"d": tracer_masque(basm, tol=0.3, aire_min=4), "fill": hexc(cencre)}]
    proche_b = ndi.binary_dilation(basm, iterations=3 * Z)
    for k in R["groupes"]["bas"]:
        m = R["parts_dehors"].get(k, dessus == k)
        if not (m & proche_b).any(): continue
        if m.sum() < 3 * Z * Z: continue
        d = tracer_masque(m, tol=0.3, aire_min=3)
        if d: C["bas"].append({"d": d, "fill": hexc(info[k]["c"]), "k": k})
    C["encre"] = hexc(cencre)
    return C


def stops(fill, defs):
    import re
    gid = fill[5:-1]; i = defs.find(f'id="{gid}"'); j = defs.find("</linearGradient>", i)
    st = re.findall(r'<stop(?: offset="([\d.]+)")? stop-color="(#[0-9A-Fa-f]{6})"', defs[i:j])
    cs = [couleur(c) for _, c in st]; offs = [float(o or 0) for o, _ in st]
    for a in range(1, len(cs)):
        if np.abs(np.array(cs[a]) - np.array(cs[0])).max() > 0.03: return cs, (offs[a - 1] + offs[a]) / 2
    return cs, 1.0


def remplir(d, H, W):
    return rendre(f'<svg xmlns="http://www.w3.org/2000/svg" width="576" height="384" viewBox="0 0 576 384"><path d="{d}" fill="#000"/></svg>', Z)[..., 3] > 0.5


def p_(c, cls=""):
    return f'<path d="{c["d"]}" fill="{c["fill"]}" fill-rule="evenodd"/>'


def svg_calques(C, nom="oeil", ref=None):
    """SVG en calques nommés (ids = noms des calques Figma)."""
    g = lambda i, items: f'<g id="{i}">' + "".join(p_(c) for c in items) + "</g>"
    dedans = (f'<g id="dedans" mask="url(#m-{nom})">' + g("fond", [C["fond"]]) + g("ombre du blanc", C["ombre_haut"] + C["ombre_bas"])
              + f'<g id="iris">' + g("disque", [C["iris_base"]]) + g("facettes", C["facettes"]) + "</g>"
              + g("pupille", [C["pupille"]]) + g("reflets", C["reflets"]) + "</g>")
    defs = f'<mask id="m-{nom}" maskUnits="userSpaceOnUse" x="0" y="0" width="576" height="384"><path d="{C["ouverture"]["d"]}" fill="#fff"/></mask>'
    corps = dedans + g("contour du bas", C["bas"]) + g("masse des cils", C["masse"]) + g("pli de paupiere", C["pli"])
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="576" height="384" viewBox="0 0 576 384"><defs>{defs}</defs><g id="{nom}">{corps}</g></svg>'


if __name__ == "__main__":
    nn = sys.argv[1]
    R = reconstruire(nn)
    C = calques(R)
    os.makedirs(f"{ICI}/modele", exist_ok=True)
    json.dump({"nn": nn, "U": R["Up"], "L": R["Lp"], "iris": R["iris"], "pupille": R["pupille"], "calques": C},
              open(f"{ICI}/modele/oeil-{nn}.json", "w"))
    open(f"{ICI}/modele/oeil-{nn}.svg", "w").write(svg_calques(C, f"oeil-{nn}"))
    print(nn, "groupes", {k: v for k, v in R["groupes"].items()}, "reflets", R["reflets"], "iris", [round(v, 1) for v in R["iris"]])
