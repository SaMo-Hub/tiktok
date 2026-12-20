# Personnage étalon (réf. cat.explains.it) : maillage, squelette et poids, exporté en .glb.
# Les textures pixel sont peintes côté Three.js (src/Etalon.tsx) : ici, seulement la forme, les UV
# (projections décrites à chaque matériau) et les noms de matériaux.
#
#   /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P blender/etalon.py -- public/etalon.glb
#
# Repère Blender : Z en haut, le personnage regarde vers -Y, sa gauche est en +X (os « .L »).
import bpy, bmesh, math, sys
import numpy as np
from mathutils import Vector

ARGS = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = ARGS[0] if ARGS else "/tmp/etalon.glb"
BLEND = ARGS[1] if len(ARGS) > 1 else None

bpy.ops.wm.read_factory_settings(use_empty=True)
V = Vector
TAU = 2 * math.pi


# ------------------------------------------------------------------ outils de géométrie
class Maillage:
    def __init__(self):
        self.v, self.f, self.uv, self.os = [], [], [], []

    def ajoute(self, vs, fs, uvs=None, os_=None):
        """uvs : coordonnées propres à chaque sommet (les mèches), sinon le milieu (0,5 ; 0,5).
        os_ : les os que ces sommets ont le droit de suivre (poids calculés par distance, voir lie_poids)."""
        o = len(self.v)
        self.v += [tuple(p) for p in vs]
        self.f += [tuple(i + o for i in f) for f in fs]
        self.uv += list(uvs) if uvs else [(0.5, 0.5)] * len(vs)
        self.os += [os_] * len(vs)
        return self


def anneau(c, S, B, ra, rbf, rbb, n):
    pts = []
    for i in range(n):
        a = TAU * i / n
        ca, sa = math.cos(a), math.sin(a)
        pts.append(c + S * (ra * ca) + B * ((rbf if sa > 0 else rbb) * sa))
    return pts


def loft(anneaux, fermer=(True, True)):
    """Anneaux de même taille reliés en quads ; extrémités fermées par un éventail."""
    n = len(anneaux[0])
    vs = [p for a in anneaux for p in a]
    fs = []
    for k in range(len(anneaux) - 1):
        for i in range(n):
            j = (i + 1) % n
            fs.append((k * n + i, k * n + j, (k + 1) * n + j, (k + 1) * n + i))
    if fermer[0]:
        c = sum(anneaux[0], V()) / n
        vs.append(c)
        fs += [(len(vs) - 1, (i + 1) % n, i) for i in range(n)]
    if fermer[1]:
        c = sum(anneaux[-1], V()) / n
        vs.append(c)
        b = (len(anneaux) - 1) * n
        fs += [(len(vs) - 1, b + i, b + (i + 1) % n) for i in range(n)]
    return vs, fs


def repere(axe, indice):
    a = V(axe).normalized()
    b = (V(indice) - a * a.dot(V(indice))).normalized()
    return a, a.cross(b).normalized(), b  # axe, côté, devant


def le_long(origine, axe, indice, secs, n=16, fermer=(True, True)):
    """Volume le long d'un axe droit : secs = [(t, ra, devant, derriere, decalage_devant)]."""
    a, S, B = repere(axe, indice)
    o = V(origine)
    ann = [anneau(o + a * s[0] + B * (s[4] if len(s) > 4 else 0), S, B, s[1], s[2], s[3], n) for s in secs]
    return loft(ann, fermer)


def ellipsoide(c, r, nu=16, nv=10):
    vs, fs = [], []
    for j in range(1, nv):
        e = -math.pi / 2 + math.pi * j / nv
        for i in range(nu):
            a = TAU * i / nu
            vs.append(V(c) + V((r[0] * math.cos(e) * math.cos(a), r[1] * math.cos(e) * math.sin(a), r[2] * math.sin(e))))
    for j in range(nv - 2):
        for i in range(nu):
            k = (i + 1) % nu
            fs.append((j * nu + i, j * nu + k, (j + 1) * nu + k, (j + 1) * nu + i))
    vs += [V(c) - V((0, 0, r[2])), V(c) + V((0, 0, r[2]))]
    bas, haut = len(vs) - 2, len(vs) - 1
    fs += [(bas, (i + 1) % nu, i) for i in range(nu)]
    o = (nv - 2) * nu
    fs += [(haut, o + i, o + (i + 1) % nu) for i in range(nu)]
    return vs, fs


def objet(nom, m, mats):
    me = bpy.data.meshes.new(nom)
    me.from_pydata(m.v, [], m.f)
    me.update()
    for mt in mats:
        me.materials.append(materiau(mt))
    # faces tournées vers l'extérieur (chaque volume est fermé), puis ombrage plat : aucune rondeur
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    me.shade_flat()
    ob = bpy.data.objects.new(nom, me)
    bpy.context.scene.collection.objects.link(ob)
    return ob


_mats = {}


def materiau(nom):
    if nom not in _mats:
        _mats[nom] = bpy.data.materials.get(nom) or bpy.data.materials.new(nom)
    return _mats[nom]


def pose_uv(ob, f):
    """f(centre_face, normale_face, position) -> (u, v), une fois par coin de face."""
    me = ob.data
    uv = me.uv_layers.new(name="UVMap")
    P = np.array([v.co[:] for v in me.vertices])
    for poly in me.polygons:
        c, n = poly.center, poly.normal
        res = [f(c, n, V(P[me.loops[li].vertex_index])) for li in poly.loop_indices]
        for li, (u, w) in zip(poly.loop_indices, res):
            uv.data[li].uv = (u, w)


def angle_continu(f_angle, periode):
    """Corrige le saut d'angle à l'intérieur d'une face (raccord de la projection cylindrique)."""
    def g(c, n, p):
        u0 = f_angle(c)
        u = f_angle(p)
        while u - u0 > periode / 2: u -= periode
        while u0 - u > periode / 2: u += periode
        return u
    return g


# ------------------------------------------------------------------ proportions (m)
# mesuré sur la référence : tête ≈ 1/5,5 de la hauteur, menton à 0,82, épaules à 0,77, ourlet du haut à 0,61
HZ = 1.427                         # centre de la tête = hauteur des yeux (menton vers 1,328)
COU = (V((0, 0.006, 1.235)), V((0, 0.012, 1.4)))
EPAULE = V((0.124, 0.0, 1.222))    # articulation de l'épaule gauche
ALPHA = math.radians(19)           # bras au repos, écartés du corps
DIR_BRAS = V((math.sin(ALPHA), 0, -math.cos(ALPHA)))
L_BRAS, L_AVBRAS = 0.235, 0.215
COUDE = EPAULE + DIR_BRAS * L_BRAS
POIGNET = COUDE + DIR_BRAS * L_AVBRAS
HANCHE = V((0.078, 0.0, 0.83))
GENOU = V((0.082, -0.006, 0.465))
CHEVILLE = V((0.077, 0.012, 0.078))
ORTEIL = V((0.08, -0.13, 0.02))

# torse : (z, demi-largeur, devant, derrière, décalage vers l'avant)
TORSE = [
    (0.755, 0.075, 0.048, 0.056, 0.0),
    (0.79, 0.118, 0.07, 0.08, 0.0),
    (0.85, 0.136, 0.078, 0.094, -0.002),
    (0.905, 0.132, 0.075, 0.09, 0.0),
    (0.95, 0.117, 0.068, 0.074, 0.0),
    (0.99, 0.104, 0.064, 0.063, 0.0),
    (1.035, 0.106, 0.067, 0.061, 0.0),
    (1.08, 0.114, 0.078, 0.064, 0.0),
    (1.125, 0.119, 0.08, 0.066, 0.0),
    (1.17, 0.123, 0.07, 0.065, 0.0),
    (1.215, 0.128, 0.056, 0.058, 0.0),
    (1.245, 0.104, 0.046, 0.05, 0.0),
    (1.268, 0.062, 0.04, 0.042, 0.0),
    (1.285, 0.036, 0.034, 0.037, 0.0),
]


# low poly : peu de côtés par section, peu de sections
N_TORSE = 10
TORSE_LP = (0, 1, 2, 4, 5, 7, 8, 10, 12, 13)
OS_TORSE = ("bassin", "ventre", "torse", "cou", "clavicule.L", "clavicule.R", "cuisse.L", "cuisse.R")
OS_BASSIN = ("bassin", "ventre", "cuisse.L", "cuisse.R")
MAILLAGES = {}   # nom d'objet -> Maillage (os permis par sommet)


def torse_a(z):
    """Section du torse interpolée à la hauteur z."""
    for a, b in zip(TORSE, TORSE[1:]):
        if a[0] <= z <= b[0]:
            k = (z - a[0]) / (b[0] - a[0])
            return tuple(x + (y - x) * k for x, y in zip(a, b))
    return TORSE[0] if z < TORSE[0][0] else TORSE[-1]


def bras(s, m, marge=0.0):
    """Bras + main du côté s (+1 gauche, -1 droit), main à plat contre la cuisse."""
    ep = V((EPAULE.x * s, EPAULE.y, EPAULE.z))
    d = V((DIR_BRAS.x * s, 0, DIR_BRAS.z))
    kb = (L_BRAS + L_AVBRAS) / 0.51
    secs = [(-0.02, 0.044, 0.046, 0.046), (0.0, 0.047, 0.048, 0.048), (0.07, 0.044, 0.045, 0.043), (0.17, 0.038, 0.039, 0.037),
            (0.255, 0.031, 0.032, 0.031), (0.29, 0.032, 0.033, 0.031), (0.36, 0.030, 0.030, 0.027), (0.45, 0.022, 0.024, 0.022),
            (0.505, 0.019, 0.022, 0.021)]
    c = "L" if s > 0 else "R"
    OS = (f"clavicule.{c}", f"bras.{c}", f"avantbras.{c}", f"main.{c}")
    secs = [secs[i] for i in (0, 1, 3, 4, 6, 8)]
    m.ajoute(*le_long(ep, d, (0, -1, 0), [(t * kb, 0.9 * ra + marge, 0.9 * f + marge, 0.9 * b + marge) for t, ra, f, b in secs], n=7), os_=OS)
    # main : paume (largeur selon Y, épaisseur vers le corps), doigts serrés un peu repliés
    p0 = ep + d * (L_BRAS + L_AVBRAS)
    paume = [(0.0, 0.016, 0.024, 0.022), (0.03, 0.017, 0.032, 0.03), (0.075, 0.014, 0.033, 0.031)]
    MAIN = (f"main.{c}", f"avantbras.{c}")
    m.ajoute(*le_long(p0, d, (0, -1, 0), paume, n=5), os_=MAIN)
    dd = (d + V((-0.25 * s, 0, 0))).normalized()
    doigts = [(0.0, 0.012, 0.031, 0.029), (0.04, 0.011, 0.028, 0.027), (0.07, 0.008, 0.022, 0.021), (0.082, 0.004, 0.012, 0.011)]
    m.ajoute(*le_long(p0 + d * 0.07, dd, (0, -1, 0), doigts, n=5), os_=MAIN)
    pd = (d + V((-0.35 * s, -0.45, 0))).normalized()
    pouce = [(0.0, 0.01, 0.011, 0.011), (0.035, 0.009, 0.009, 0.009), (0.055, 0.005, 0.006, 0.006)]
    m.ajoute(*le_long(p0 + d * 0.02 + V((0, -0.022, 0)), pd, (0, -1, 0), pouce, n=4), os_=MAIN)


def jambe(s, m):
    h = V((HANCHE.x * s, HANCHE.y, HANCHE.z))
    g = V((GENOU.x * s, GENOU.y, GENOU.z))
    c = V((CHEVILLE.x * s, CHEVILLE.y, CHEVILLE.z))
    cuisse = [(-0.05, 0.072, 0.072, 0.077), (0.0, 0.077, 0.076, 0.081), (0.1, 0.073, 0.071, 0.075), (0.22, 0.061, 0.059, 0.061),
              (0.33, 0.049, 0.047, 0.049), (0.385, 0.046, 0.046, 0.045)]
    c_ = "L" if s > 0 else "R"
    OS = ("bassin", f"cuisse.{c_}", f"tibia.{c_}")
    m.ajoute(*le_long(h, g - h, (0, -1, 0), [cuisse[i] for i in (0, 1, 3, 5)], n=8), os_=OS)
    mollet = [(-0.01, 0.048, 0.048, 0.047), (0.06, 0.05, 0.046, 0.058), (0.13, 0.046, 0.042, 0.054), (0.25, 0.034, 0.033, 0.035),
              (0.345, 0.028, 0.03, 0.03), (0.4, 0.028, 0.03, 0.03)]
    m.ajoute(*le_long(g, c - g, (0, -1, 0), [mollet[i] for i in (0, 1, 3, 5)], n=8), os_=OS[1:] + (f"pied.{c_}",))
    o = V((ORTEIL.x * s, ORTEIL.y, ORTEIL.z))
    talon = V((c.x, c.y + 0.035, 0.035))
    pied = [(0.0, 0.03, 0.035, 0.03), (0.05, 0.037, 0.04, 0.025), (0.12, 0.04, 0.032, 0.02), (0.17, 0.036, 0.022, 0.015), (0.2, 0.02, 0.012, 0.01)]
    m.ajoute(*le_long(talon, o - talon, (0, 0, 1), pied, n=6), os_=(f"tibia.{c_}", f"pied.{c_}"))


# ------------------------------------------------------------------ corps (peau)
def corps():
    m = Maillage()
    m.ajoute(*loft([anneau(V((0, -o, z)), V((1, 0, 0)), V((0, -1, 0)), rx, f, b, N_TORSE) for z, rx, f, b, o in (TORSE[i] for i in TORSE_LP)]),
             os_=OS_TORSE)
    m.ajoute(*le_long(COU[0], COU[1] - COU[0], (0, -1, 0), [(0, 0.031, 0.029, 0.033), (0.05, 0.027, 0.025, 0.03), (0.165, 0.027, 0.025, 0.029)], n=6),
             os_=("torse", "cou", "tete"))
    for s in (1, -1):
        m.ajoute(*ellipsoide((0.05 * s, -0.046, 1.105), (0.052, 0.046, 0.05), 8, 5), os_=("ventre", "torse"))  # poitrine
        m.ajoute(*ellipsoide((0.055 * s, 0.035, 0.85), (0.075, 0.064, 0.078), 8, 5), os_=OS_BASSIN)   # fesses
        bras(s, m)
        jambe(s, m)
    ob = objet("corps", m, ["peau"])
    MAILLAGES[ob.name] = m
    # peau projetée de face : 0,6 × 0,8 m à partir de z = 0,7 ; le dos dans la moitié droite
    pose_uv(ob, lambda c, n, p: ((0.5 + p.x / 0.6) * 0.5 + (0.5 if c.y > 0.0 else 0.0), (p.z - 0.7) / 0.8))
    return ob


# ------------------------------------------------------------------ tête
# Visage projeté de face : 0,20 × 0,32 m ↔ texture 100 × 160 (500 texels/m), centre de la tête au milieu.
# Mesures relevées sur la référence, en texels depuis le centre de l'œil : nez 16 plus bas, bouche 32,
# menton 57 ; demi-largeur du visage 45 au niveau des yeux, 31 au niveau de la bouche. Les yeux sont à
# la hauteur du centre de la tête.
FW, FH = 0.2, 0.32
TX, TY, TZ = 0.09, 0.1, 0.116


def largeur_bas(k):
    """Demi-largeur du bas du visage (fraction de TX) à la profondeur k (0 aux yeux, 1 au menton) : un V."""
    return 1 - 0.82 * k ** 2.6


def tete():
    m = Maillage()
    vs, fs = ellipsoide((0, 0, 0), (1, 1, 1), 12, 9)   # low poly : silhouette en segments
    out = []
    for p in vs:
        if p.z >= 0:
            x, y, z = p.x * TX, p.y * TY, p.z * TZ
            if y > 0: y *= 1.06
        else:
            # bas du visage reconstruit anneau par anneau : largeur en V, menton avancé
            k = -p.z
            r = math.hypot(p.x, p.y)
            cx, cy = (p.x / r, p.y / r) if r > 1e-6 else (0.0, 0.0)
            x = cx * TX * largeur_bas(k)
            y = cy * TY * ((1 - 0.45 * k * k) if cy < 0 else (1.06 - 0.7 * k)) - 0.018 * k * k
            z = p.z * TZ * 0.85
        if y < 0 and z > -TZ * 0.7: y *= 0.94   # visage un peu plat
        out.append(V((x, y + 0.004, z + HZ)))
    m.ajoute(out, fs)
    ob = objet("tete", m, ["visage"])

    def uv(c, n, p):
        devant = p.y < 0.02
        u = min(max(0.5 + p.x / FW, 0.001), 0.999) if devant else (0.999 if p.x >= 0 else 0.001)
        return u, 0.5 + (p.z - HZ) / FH
    pose_uv(ob, uv)
    return ob


# ------------------------------------------------------------------ cheveux : mèches posées sur un ellipsoïde
HC = V((0, 0.012, HZ + 0.016))
HE = V((0.13, 0.12, 0.14))
# obstacles que les longues mèches contournent : (centre, rayons)
OBST = [(V((0, -0.004, 1.11)), V((0.13, 0.1, 0.14))), (V((0.12, 0, 1.215)), V((0.055, 0.055, 0.045))),
        (V((-0.12, 0, 1.215)), V((0.055, 0.055, 0.045))), (V((0, 0.006, 1.3)), V((0.045, 0.045, 0.08)))]


def gradient(p, c=HC, r=HE):
    return V(((p.x - c.x) / r.x ** 2, (p.y - c.y) / r.y ** 2, (p.z - c.z) / r.z ** 2)).normalized()


def dehors(p, c, r, marge):
    q = p - c
    k = math.sqrt((q.x / (r.x * marge)) ** 2 + (q.y / (r.y * marge)) ** 2 + (q.z / (r.z * marge)) ** 2)
    return c + q / k if k < 1 else p


def ruban(pts, nors, w, d):
    K = len(pts) - 1
    ann = []
    for k, p in enumerate(pts):
        t = (pts[min(k + 1, K)] - pts[max(k - 1, 0)]).normalized()
        n = (nors[k] - t * nors[k].dot(t)).normalized()
        s = t.cross(n).normalized()
        ww, dd = w(k / K), d(k / K)
        ann.append([p + n * dd, p + s * ww, p - n * (0.3 * dd), p - s * ww])
    vs, fs = loft(ann, (True, False))
    # second jeu d'UV : u en travers de la mèche (0 et 1 sur les bords), v de la racine (0) à la pointe (1)
    uvs = [(u, k / K) for k in range(K + 1) for u in (0.5, 1.0, 0.5, 0.0)] + [(0.5, 0.0)]
    return vs, fs, uvs


def meche(th, ph, l, w, d=None, ecart=0.0, boucle=0.0, derive=0.0, K=12, tombe=0.22, avant=0.0, seg=None):
    """Mèche : base à l'azimut th (0 devant, + vers la gauche du perso) et à l'élévation ph."""
    base = HC + V((HE.x * math.cos(ph) * math.sin(th), -HE.y * math.cos(ph) * math.cos(th), HE.z * math.sin(ph)))
    bas = V((0, 0, -1))
    n = gradient(base)
    dr = (bas - n * n.dot(bas)).normalized()
    p = base - n * 0.004
    pts, nors = [p.copy()], [n.copy()]
    pas = l / K
    for k in range(1, K + 1):
        s = k / K
        cote = dr.cross(n).normalized()
        cible = (bas + V((0, -avant, 0))).normalized()
        dr = (dr.lerp(cible, tombe) + n * (ecart * 0.35 + (boucle if s > 0.6 else 0)) + cote * (derive * 0.3 * (1 - s))).normalized()
        prev = p.copy()
        p = p + dr * pas
        p = dehors(p, HC, HE, 1 + 0.03 * s)
        for c, r in OBST:
            p = dehors(p, c, r, 1.0)
        dr = (p - prev).normalized()
        g = gradient(p)
        if p.z < HC.z: g.z *= 0.25
        if p.z < 1.33:
            g = V((p.x, p.y + 0.01, 0)).normalized() if abs(p.x) + abs(p.y) > 1e-4 else g
        if g.length > 1e-6: n = g.normalized()
        pts.append(p.copy())
        nors.append(n.copy())
    d0 = d if d is not None else max(0.007, w * 0.25)   # touffes plates, pas des tubes
    # low poly : peu de segments droits le long de la mèche (le chemin reste calculé finement)
    seg = seg or max(3, round(K / 3))
    garde = sorted({round(i * K / seg) for i in range(seg + 1)})
    pts, nors = [pts[i] for i in garde], [nors[i] for i in garde]
    return ruban(pts, nors, lambda s: w * min(1, 0.75 + 1.4 * s) * (1 - s) ** 0.85, lambda s: d0 * (1 - 0.6 * s))


def calotte():
    """Calotte : ellipsoïde des cheveux, découpé bas derrière et haut devant (le visage reste libre)."""
    nu, nv = 12, 8
    vs, idx = [], {}

    def limite(th):
        k = (1 - math.cos(th)) / 2   # 0 devant, 1 derrière
        return 0.21 - 1.3 * k ** 0.8

    for j in range(nv + 1):
        e = -1.1 + (math.pi / 2 + 1.1) * j / nv
        for i in range(nu):
            th = TAU * i / nu
            idx[j, i] = len(vs)
            vs.append(HC + V((HE.x * 0.985 * math.cos(e) * math.sin(th), -HE.y * 0.985 * math.cos(e) * math.cos(th), HE.z * 0.985 * math.sin(e))))
    fs = []
    for j in range(nv):
        e = -1.1 + (math.pi / 2 + 1.1) * j / nv
        for i in range(nu):
            th = TAU * (i + 0.5) / nu
            if e < limite(th): continue
            k = (i + 1) % nu
            fs.append((idx[j, i], idx[j, k], idx[j + 1, k], idx[j + 1, i]))
    return vs, fs


def oreille(s):
    """Touffe en oreille de chat, en haut sur le côté."""
    th, ph = 1.05 * s, 0.78
    base = HC + V((HE.x * math.cos(ph) * math.sin(th), -HE.y * math.cos(ph) * math.cos(th), HE.z * math.sin(ph))) * 1.0
    n = gradient(base)
    haut = (n * 1.4 + V((0, 0.08, 0.75))).normalized()
    u = V((math.cos(th), math.sin(th), 0)).normalized()          # le long de l'azimut
    v = haut.cross(u).normalized()
    b = base - n * 0.016
    pts = [b + u * 0.042 + v * 0.022, b - u * 0.042 + v * 0.022, b - u * 0.036 - v * 0.022, b + u * 0.036 - v * 0.022,
           base + haut * 0.05 + u * (0.006 * s) + v * 0.004]
    return pts, [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (0, 3, 2, 1)]


def cheveux():
    m = Maillage()
    m.ajoute(*calotte())
    # frange : pointes au ras des paupières, la mèche du milieu descend entre les yeux
    # longues au milieu (entre les yeux) et aux coins extérieurs, courtes au-dessus de chaque œil
    for i in range(10):
        th = -0.98 + i * 0.218
        l = (0.1, 0.086, 0.068, 0.07, 0.1, 0.104, 0.07, 0.066, 0.084, 0.098)[i]
        m.ajoute(*meche(th, 0.62, l, 0.044, derive=(0.4, -0.3, 0.5, -0.5, 0.2, -0.2, 0.5, -0.4, 0.3, -0.5)[i], tombe=0.2))
    for s in (1, -1):
        # mèches qui encadrent le visage, puis les longues mèches devant les épaules
        m.ajoute(*meche(1.0 * s, 0.6, 0.17, 0.052, ecart=0.02, derive=-0.3 * s))
        m.ajoute(*meche(1.18 * s, 0.55, 0.43, 0.02, K=20, tombe=0.3, avant=0.25, boucle=0.0))
        m.ajoute(*meche(1.36 * s, 0.5, 0.44, 0.022, K=20, tombe=0.3, avant=0.18))
        # mèches en pointes autour des oreilles
        m.ajoute(*meche(1.58 * s, 0.42, 0.15, 0.064, ecart=0.16, derive=0.2 * s, tombe=0.12))
        m.ajoute(*meche(1.85 * s, 0.38, 0.17, 0.066, ecart=0.16, derive=-0.2 * s, tombe=0.12))
        m.ajoute(*meche(2.15 * s, 0.4, 0.19, 0.066, ecart=0.1, tombe=0.15))
        # couche du dessus, pour le volume sur les côtés
        m.ajoute(*meche(1.3 * s, 0.55, 0.15, 0.07, ecart=0.12, derive=0.3 * s, tombe=0.15))
        m.ajoute(*meche(1.75 * s, 0.5, 0.15, 0.075, ecart=0.14, tombe=0.15))
        m.ajoute(*oreille(s))
    for i in range(7):
        th = math.pi + (i - 3) * 0.3
        m.ajoute(*meche(th, 0.42, 0.24 + 0.03 * math.cos(i * 2.3), 0.05, ecart=0.0, boucle=-0.03, K=14))
    ob = objet("cheveux", m, ["cheveux"])
    ob.data.shade_flat()   # blocs à facettes, comme la référence

    # projection sphérique depuis le centre de la tête : 4 motifs sur le tour, v = élévation
    tour = angle_continu(lambda p: math.atan2((p - HC).x, -(p - HC).y) / TAU * 4, 4)

    def uv(c, n, p):
        q = p - HC
        return tour(c, n, p), (math.atan2(q.z, math.hypot(q.x, q.y)) + math.pi / 2) / math.pi
    pose_uv(ob, uv)
    # TEXCOORD_1 : le long de chaque mèche, pour le masque qui crénelle les bords en pixels
    me = ob.data
    lm = me.uv_layers.new(name="meche")
    for poly in me.polygons:
        for li in poly.loop_indices:
            lm.data[li].uv = m.uv[me.loops[li].vertex_index]
    return ob


# ------------------------------------------------------------------ vêtements
EP = 0.011  # épaisseur du tissu au-dessus de la peau
OURLET_HAUT, ENCOLURE = 0.99, 1.207


def haut():
    """Haut lilas court, épaules dénudées, manches cloche ouvertes."""
    m = Maillage()
    zs = [OURLET_HAUT, 1.035, 1.08, 1.125, 1.17, ENCOLURE]
    ann = []
    for z in zs:
        _, rx, f, b, o = torse_a(z)
        bonus = 0.024 * max(0.0, 1 - abs(z - 1.105) / 0.06)   # poitrine
        ann.append(anneau(V((0, -o, z)), V((1, 0, 0)), V((0, -1, 0)), rx + 0.01 + (0.012 if z > 1.17 else 0), f + 0.01 + bonus, b + 0.01, N_TORSE))
    m.ajoute(*loft(ann), os_=("ventre", "torse", "clavicule.L", "clavicule.R"))
    for s in (1, -1):
        m.ajoute(*ellipsoide((0.05 * s, -0.046, 1.105), (0.064, 0.058, 0.062), 8, 5), os_=("ventre", "torse"))
        ep = V((EPAULE.x * s, EPAULE.y, EPAULE.z))
        d = V((DIR_BRAS.x * s, 0, DIR_BRAS.z))
        t0 = (EPAULE.z - ENCOLURE + 0.006) / math.cos(ALPHA)
        fin = L_BRAS + L_AVBRAS + 0.07
        exterieur = [(t0, 0.062), (0.2, 0.052), (0.36, 0.057), (fin - 0.05, 0.08), (fin, 0.094)]
        interieur = [(fin, 0.082), (fin - 0.075, 0.03)]   # creux de la cloche
        secs = [(t, r, r, r) for t, r in exterieur] + [(t, r, r, r) for t, r in interieur]
        c = "L" if s > 0 else "R"
        m.ajoute(*le_long(ep, d, (0, -1, 0), secs, n=8), os_=(f"clavicule.{c}", f"bras.{c}", f"avantbras.{c}"))
    ob = objet("haut", m, ["haut", "manche"])
    MAILLAGES[ob.name] = m
    # matériau 1 (manche) pour les faces le long du bras, au-delà de l'épaule
    me = ob.data
    for poly in me.polygons:
        c = poly.center
        s = 1 if c.x > 0 else -1
        ep = V((EPAULE.x * s, EPAULE.y, EPAULE.z))
        d = V((DIR_BRAS.x * s, 0, DIR_BRAS.z))
        t = (c - ep).dot(d)
        poly.material_index = 1 if (t > 0.02 and abs(c.x) > 0.16) or abs(c.x) > 0.2 else 0

    tour = lambda p: (math.atan2(p.x, -p.y) / TAU + 0.5) * 3          # 3 motifs sur le tour du torse
    def uv(c, n, p):
        s = 1 if c.x > 0 else -1
        ep = V((EPAULE.x * s, EPAULE.y, EPAULE.z))
        d = V((DIR_BRAS.x * s, 0, DIR_BRAS.z))
        tc = (c - ep).dot(d)
        if (tc > 0.02 and abs(c.x) > 0.16) or abs(c.x) > 0.2:
            fin = L_BRAS + L_AVBRAS + 0.07
            rel = lambda q: (q - ep) - d * (q - ep).dot(d)
            ang = lambda q: (math.atan2(rel(q).y, rel(q).z * s) / TAU + 0.5) * 2   # 2 motifs autour du bras
            u = angle_continu(ang, 2)(c, n, p)
            return u, (fin - (p - ep).dot(d)) / 0.61                    # 0 au bord de la cloche
        u = angle_continu(tour, 3)(c, n, p)
        return u, (p.z - 0.95) / 0.27
    pose_uv(ob, uv)
    return ob


TAILLE_JEAN = 0.94


def jean():
    """Jean noir taille basse, évasé du genou à l'ourlet, qui couvre le pied."""
    m = Maillage()
    zs = [0.77, 0.79, 0.85, 0.905, TAILLE_JEAN]
    m.ajoute(*loft([anneau(V((0, -torse_a(z)[4], z)), V((1, 0, 0)), V((0, -1, 0)), torse_a(z)[1] + EP, torse_a(z)[2] + EP, torse_a(z)[3] + EP, N_TORSE) for z in zs]),
             os_=OS_BASSIN)
    for s in (1, -1):
        m.ajoute(*ellipsoide((0.055 * s, 0.035, 0.85), (0.075 + EP + 0.004, 0.064 + EP + 0.004, 0.078 + EP + 0.004), 8, 5), os_=OS_BASSIN)
        h = V((HANCHE.x * s, HANCHE.y, HANCHE.z))
        bas = V((HANCHE.x * s + 0.004 * s, 0.0, 0.012))
        a = bas - h
        L = a.length
        exterieur = [(-0.05, 0.086, 0.086, 0.091), (0.0, 0.091, 0.09, 0.095), (0.22, 0.075, 0.073, 0.075),
                     (0.38, 0.064, 0.062, 0.064), (0.6, 0.082, 0.087, 0.08), (L, 0.106, 0.114, 0.1)]
        interieur = [(L, 0.094, 0.102, 0.088), (L - 0.06, 0.05, 0.05, 0.045)]
        c = "L" if s > 0 else "R"
        m.ajoute(*le_long(h, a, (0, -1, 0), exterieur + interieur, n=8), os_=("bassin", f"cuisse.{c}", f"tibia.{c}"))
    ob = objet("jean", m, ["jean"])
    MAILLAGES[ob.name] = m
    # projection de face : 0,5 m de large × 1 m de haut ; le dos dans la moitié droite
    pose_uv(ob, lambda c, n, p: ((0.5 + p.x / 0.5) * 0.5 + (0.5 if n.y > 0.25 else 0.0), p.z / 1.0))
    return ob


def chaussures():
    m = Maillage()
    for s in (1, -1):
        o = V((ORTEIL.x * s, ORTEIL.y - 0.012, 0.03))
        talon = V((CHEVILLE.x * s, CHEVILLE.y + 0.045, 0.04))
        secs = [(0.0, 0.032, 0.045, 0.032), (0.06, 0.04, 0.05, 0.029), (0.14, 0.041, 0.04, 0.027), (0.2, 0.036, 0.029, 0.027), (0.225, 0.02, 0.018, 0.022)]
        c = "L" if s > 0 else "R"
        m.ajoute(*le_long(talon, o - talon, (0, 0, 1), secs, n=6), os_=(f"tibia.{c}", f"pied.{c}"))
    ob = objet("chaussures", m, ["chaussure"])
    MAILLAGES[ob.name] = m
    pose_uv(ob, lambda c, n, p: (0.5 + p.x, p.z / 0.1))
    return ob


# ------------------------------------------------------------------ squelette
def squelette():
    arm = bpy.data.armatures.new("rig")
    rig = bpy.data.objects.new("rig", arm)
    bpy.context.scene.collection.objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode="EDIT")
    eb = arm.edit_bones

    def os_(nom, a, b, parent=None):
        e = eb.new(nom)
        e.head, e.tail, e.roll = V(a), V(b), 0.0
        if parent:
            e.parent = eb[parent]
            e.use_connect = False
        return e

    os_("racine", (0, 0, 0), (0, 0.1, 0))
    os_("bassin", (0, 0, 0.83), (0, 0, 0.93), "racine")
    os_("ventre", (0, 0, 0.93), (0, 0, 1.06), "bassin")
    os_("torse", (0, 0, 1.06), (0, 0, 1.235), "ventre")
    os_("cou", COU[0], (0, 0.01, 1.335), "torse")
    os_("tete", (0, 0.01, 1.335), (0, 0.01, 1.6), "cou")
    for s, c in ((1, "L"), (-1, "R")):
        ep = V((EPAULE.x * s, EPAULE.y, EPAULE.z))
        d = V((DIR_BRAS.x * s, 0, DIR_BRAS.z))
        os_(f"clavicule.{c}", (0.02 * s, -0.01, 1.235), ep, "torse")
        os_(f"bras.{c}", ep, ep + d * L_BRAS, f"clavicule.{c}")
        os_(f"avantbras.{c}", ep + d * L_BRAS, ep + d * (L_BRAS + L_AVBRAS), f"bras.{c}")
        os_(f"main.{c}", ep + d * (L_BRAS + L_AVBRAS), ep + d * (L_BRAS + L_AVBRAS + 0.16), f"avantbras.{c}")
        h, g, ch = (V((p.x * s, p.y, p.z)) for p in (HANCHE, GENOU, CHEVILLE))
        os_(f"cuisse.{c}", h, g, "bassin")
        os_(f"tibia.{c}", g, ch, f"cuisse.{c}")
        os_(f"pied.{c}", ch, V((ORTEIL.x * s, ORTEIL.y, ORTEIL.z)), f"tibia.{c}")
    bpy.ops.object.mode_set(mode="OBJECT")
    return rig


def lie_poids(ob, rig, permis=None):
    """Poids par distance aux os : 1/d⁴ sur les 3 os les plus proches parmi ceux permis à chaque sommet.
    Chaque partie ne suit que ses os (le torse ne suit jamais le bras) : pas de déformation aux aisselles."""
    segs = {b.name: (b.head_local.copy(), b.tail_local.copy()) for b in rig.data.bones}
    groupes = {n: ob.vertex_groups.new(name=n) for n in segs}
    m = MAILLAGES.get(ob.name)
    for i, v in enumerate(ob.data.vertices):
        noms = permis or (m.os[i] if m and m.os[i] else tuple(segs))
        ds = []
        for n in noms:
            a, b = segs[n]
            ab = b - a
            t = max(0.0, min(1.0, (v.co - a).dot(ab) / ab.length_squared))
            ds.append((max((v.co - (a + ab * t)).length, 0.004) ** -4, n))
        ds = sorted(ds, reverse=True)[:3]
        tot = sum(w for w, _ in ds)
        for w, n in ds:
            groupes[n].add([i], w / tot, "REPLACE")
    ob.parent = rig
    ob.modifiers.new("Armature", "ARMATURE").object = rig


rig = squelette()
lie_poids(corps(), rig)
# tête et cheveux agrandis ensemble autour du menton : la référence a une tête d'environ 1/5 de la hauteur
TETE_ECHELLE, MENTON = 1.15, V((0, 0.0, 1.33))
for ob in (tete(), cheveux()):
    for v in ob.data.vertices:
        v.co = MENTON + (v.co - MENTON) * TETE_ECHELLE
    lie_poids(ob, rig, ("tete",))
for ob in (haut(), jean(), chaussures()):
    lie_poids(ob, rig)

for ob in bpy.context.scene.objects:
    if ob.type == "MESH":
        print(f"{ob.name}: {len(ob.data.polygons)} faces, {len(ob.vertex_groups)} groupes")

if BLEND:
    bpy.ops.wm.save_as_mainfile(filepath=BLEND)
bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", export_yup=True, export_skins=True, export_animations=False,
                          export_apply=False, export_materials="EXPORT", export_morph=False)
print("exporté :", OUT)
