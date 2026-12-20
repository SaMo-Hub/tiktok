# Corps de base façon Roblox R15 en blocs + premier costume blanc stylisé, exporté en .glb.
#
#   /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P blender/corps.py -- public/toro-corps.glb [scene.blend]
#
# Construit en « studs » Roblox (torse 2 × 2 × 1, bras et jambes 1 × 2 × 1, tête 1,2 de large), puis mis
# à l'échelle U (1 stud = 0,3 m : personnage d'environ 1,6 m). Repère Blender : Z en haut, le personnage
# regarde vers -Y, sa gauche est en +X (os « Left… »). Pièces séparées et nommées, une par vêtement,
# chacune liée au squelette R15 (poids rigides par bloc ; la veste passe du bas au haut du torse à la taille).
# Textures générées ici et écrites dans public/ : tissu-blanc.png (grain), tissu-normal.png, toro-visage.png.
import bpy, bmesh, math, os, sys
import numpy as np
from mathutils import Vector, Matrix

ARGS = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = os.path.abspath(ARGS[0] if ARGS else "public/toro-corps.glb")
BLEND = os.path.abspath(ARGS[1]) if len(ARGS) > 1 else None
ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))   # essais/style-toro
PUBLIC = os.path.dirname(OUT)
os.makedirs(PUBLIC, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
V = Vector
U = 0.3   # mètres par stud

# ------------------------------------------------------------------ couleurs (sRGB)
PEAU = "#f2d3a0"
BLANC = "#f3f1ec"
NOIR_CHEMISE = "#060608"
NOIR_VERNI = "#0c0c0e"
OR = "#f2bf4a"


def lin(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c) + (1.0,)


# ------------------------------------------------------------------ squelette R15 (studs)
# Pieds 0-0,3 · jambes basses 0,3-1 · jambes hautes 1-2 · bas du torse 2-2,4 · haut du torse 2,4-4 ·
# tête au-dessus du col (4,22). Bras : épaule à 3,8, coude 3,05, poignet 2,3, main jusqu'à 2.
OS = {   # nom : (tête, queue, parent)
    "HumanoidRootPart": ((0, 0, 2.0), (0, 0.5, 2.0), None),
    "LowerTorso": ((0, 0, 2.0), (0, 0, 2.4), "HumanoidRootPart"),
    "UpperTorso": ((0, 0, 2.4), (0, 0, 4.0), "LowerTorso"),
    "Head": ((0, 0, 4.05), (0, 0, 5.5), "UpperTorso"),
}
for s, c in ((1, "Left"), (-1, "Right")):
    OS[f"{c}UpperArm"] = ((1.5 * s, 0, 3.8), (1.5 * s, 0, 3.05), "UpperTorso")
    OS[f"{c}LowerArm"] = ((1.5 * s, 0, 3.05), (1.5 * s, 0, 2.3), f"{c}UpperArm")
    OS[f"{c}Hand"] = ((1.5 * s, 0, 2.3), (1.5 * s, 0, 2.0), f"{c}LowerArm")
    OS[f"{c}UpperLeg"] = ((0.5 * s, 0, 2.0), (0.5 * s, 0, 1.0), "LowerTorso")
    OS[f"{c}LowerLeg"] = ((0.5 * s, 0, 1.0), (0.5 * s, 0, 0.3), f"{c}UpperLeg")
    OS[f"{c}Foot"] = ((0.5 * s, 0, 0.3), (0.5 * s, -0.55, 0.05), f"{c}LowerLeg")
NOMS_OS = list(OS)
IDX = {n: i for i, n in enumerate(NOMS_OS)}


def taille(z):
    """Poids du haut du torse selon la hauteur (z ou position) : la veste et la chemise plient à la taille."""
    z = getattr(z, "z", z)
    t = min(1.0, max(0.0, (z - 2.25) / 0.4))
    t = t * t * (3 - 2 * t)
    return {"UpperTorso": t, "LowerTorso": 1 - t}


# ------------------------------------------------------------------ construction en bmesh
class Piece:
    """Un objet : primitives ajoutées une à une, chacune avec son matériau et ses os."""

    def __init__(self, nom, mats):
        self.nom, self.mats = nom, mats
        self.bm = bmesh.new()
        self.dl = self.bm.verts.layers.deform.verify()

    def ajoute(self, vs, fs, mat=0, os_=None):
        """os_ : nom d'os (poids 1), dict {os: poids}, ou fonction(position) -> dict."""
        nv = [self.bm.verts.new(V(p)) for p in vs]
        for f in fs:
            try:
                face = self.bm.faces.new([nv[i] for i in f])
                face.material_index = mat
                face.smooth = True
            except ValueError:
                pass
        for v in nv:
            w = os_(v.co) if callable(os_) else ({os_: 1.0} if isinstance(os_, str) else os_)
            for n, x in (w or {}).items():
                if x > 1e-4:
                    v[self.dl][IDX[n]] = x
        return self

    def objet(self):
        me = bpy.data.meshes.new(self.nom)
        bmesh.ops.recalc_face_normals(self.bm, faces=self.bm.faces)
        self.bm.to_mesh(me)
        self.bm.free()
        for m in self.mats:
            me.materials.append(MATS[m])
        ob = bpy.data.objects.new(self.nom, me)
        bpy.context.scene.collection.objects.link(ob)
        for n in NOMS_OS:
            ob.vertex_groups.new(name=n)
        return ob


def boite(x0, x1, y0, y1, z0, z1):
    vs = [(x, y, z) for z in (z0, z1) for y in (y0, y1) for x in (x0, x1)]
    fs = [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)]
    return vs, fs


def autour(x0, x1, y0, y1, z0, z1, e):
    """Boîte élargie de e de chaque côté (vêtement posé sur un bloc)."""
    return boite(x0 - e, x1 + e, y0 - e, y1 + e, z0, z1)


def prisme(poly, y0, y1):
    """Polygone (x, z) dans le plan de face, épaissi de y0 (devant) à y1 (derrière)."""
    n = len(poly)
    vs = [(x, y0, z) for x, z in poly] + [(x, y1, z) for x, z in poly]
    fs = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))]
    fs += [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    return vs, fs


def plaque(pts, ep):
    """Polygone 3D (à peu près plan), épaissi de ep vers l'arrière de sa normale."""
    pts = [V(p) for p in pts]
    n = V((0, 0, 0))
    for i in range(len(pts)):
        a, b = pts[i], pts[(i + 1) % len(pts)]
        n += V(((a.y - b.y) * (a.z + b.z), (a.z - b.z) * (a.x + b.x), (a.x - b.x) * (a.y + b.y)))
    n.normalize()
    if n.y > 0:
        n = -n   # normale vers l'avant (-Y)
    k = len(pts)
    vs = pts + [p - n * ep for p in pts]
    fs = [tuple(range(k)), tuple(range(2 * k - 1, k - 1, -1))] + [(i, (i + 1) % k, k + (i + 1) % k, k + i) for i in range(k)]
    return vs, fs


def cylindre(c, axe, r, h, n=16):
    a = V(axe).normalized()
    t = a.orthogonal().normalized()
    b = a.cross(t)
    vs = []
    for k in (0, 1):
        for i in range(n):
            ang = 2 * math.pi * i / n
            vs.append(V(c) + a * (h * (k - 0.5)) + (t * math.cos(ang) + b * math.sin(ang)) * r)
    fs = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    return vs, fs


def etoile(cx, cz, y0, y1, r, ri=0.45, rot=0.0):
    poly = []
    for i in range(10):
        a = math.pi / 2 + rot + i * math.pi / 5
        rr = r if i % 2 == 0 else r * ri
        poly.append((cx + rr * math.cos(a), cz + rr * math.sin(a)))
    return prisme(poly, y0, y1)


def tube(pts, r, n=6):
    """Tube le long d'une suite de points (chaîne fine)."""
    vs, fs = [], []
    K = len(pts)
    for k, p in enumerate(pts):
        t = (pts[min(k + 1, K - 1)] - pts[max(k - 1, 0)]).normalized()
        a = t.orthogonal().normalized()
        b = t.cross(a)
        for i in range(n):
            ang = 2 * math.pi * i / n
            vs.append(p + (a * math.cos(ang) + b * math.sin(ang)) * r)
    for k in range(K - 1):
        for i in range(n):
            j = (i + 1) % n
            fs.append((k * n + i, k * n + j, (k + 1) * n + j, (k + 1) * n + i))
    return vs, fs


def catmull(ctrl, pas=8):
    P = [V(p) for p in ctrl]
    P = [P[0]] + P + [P[-1]]
    out = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        for k in range(pas):
            t = k / pas
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    out.append(P[-2])
    return out


def superellipsoide(c, rx, ry, rz, ph=2.6, pv=3.0, nu=48, nv=28):
    """Tête de type Roblox : section horizontale en super-ellipse, haut et bas arrondis."""
    vs, fs = [], []
    for j in range(1, nv):
        e = -math.pi / 2 + math.pi * j / nv
        se, ce = math.sin(e), math.cos(e)
        z = math.copysign(abs(se) ** (2 / pv), se) * rz
        k = abs(ce) ** (2 / pv)
        for i in range(nu):
            a = 2 * math.pi * i / nu
            ca, sa = math.cos(a), math.sin(a)
            x = math.copysign(abs(ca) ** (2 / ph), ca) * rx * k
            y = math.copysign(abs(sa) ** (2 / ph), sa) * ry * k
            vs.append(V(c) + V((x, y, z)))
    for j in range(nv - 2):
        for i in range(nu):
            k = (i + 1) % nu
            fs.append((j * nu + i, j * nu + k, (j + 1) * nu + k, (j + 1) * nu + i))
    vs += [V(c) - V((0, 0, rz)), V(c) + V((0, 0, rz))]
    bas, haut = len(vs) - 2, len(vs) - 1
    fs += [(bas, (i + 1) % nu, i) for i in range(nu)]
    o = (nv - 2) * nu
    fs += [(haut, o + i, o + (i + 1) % nu) for i in range(nu)]
    return vs, fs


# ------------------------------------------------------------------ textures générées
def ecrit_png(nom, rgb):
    """rgb : tableau (h, w, 3) en sRGB 0..1, ligne 0 = haut de l'image."""
    h, w = rgb.shape[:2]
    img = bpy.data.images.new(nom, w, h, alpha=False)
    px = np.ones((h, w, 4), np.float32)
    px[..., :3] = rgb[::-1]
    img.pixels.foreach_set(px.ravel())
    chemin = os.path.join(PUBLIC, nom)
    img.filepath_raw = chemin
    img.file_format = "PNG"
    img.save()
    bpy.data.images.remove(img)
    return chemin


def bruit(n, sigma, rng, anis=(1.0, 1.0)):
    """Bruit périodique (raccord parfait) filtré dans l'espace de Fourier, écart-type 1."""
    f = np.fft.fftfreq(n)
    fy, fx = np.meshgrid(f, f, indexing="ij")
    g = np.exp(-2 * (math.pi * sigma) ** 2 * ((fx * anis[0]) ** 2 + (fy * anis[1]) ** 2))
    b = np.real(np.fft.ifft2(np.fft.fft2(rng.standard_normal((n, n))) * g))
    return (b - b.mean()) / (b.std() + 1e-9)


def textures():
    n = 512
    rng = np.random.default_rng(7)
    grain = bruit(n, 0.8, rng)                          # grain fin
    flamme = bruit(n, 6.0, rng, anis=(0.25, 2.5))       # irrégularités du fil (trame horizontale)
    yy, xx = np.mgrid[0:n, 0:n]
    serge = np.sin(2 * math.pi * (xx + yy) / 8.0)        # sergé discret en diagonale (64 périodes : raccord)
    h = 0.55 * grain + 0.35 * flamme + 0.45 * serge
    base = np.array([0.953, 0.945, 0.925])
    rgb = base[None, None, :] + (0.012 * h)[..., None]
    tissu = ecrit_png("tissu-blanc.png", np.clip(rgb, 0, 1))
    # carte de normales tirée du même relief (faible)
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * 0.5
    gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * 0.5
    k = 0.10
    nx, ny, nz = -gx * k, gy * k, np.ones_like(h)
    l = np.sqrt(nx ** 2 + ny ** 2 + nz ** 2)
    nm = np.stack([nx / l, ny / l, nz / l], -1) * 0.5 + 0.5
    normale = ecrit_png("tissu-normal.png", nm)
    # visage : décalque transparent posé sur la couleur de peau
    src = None
    for p in ("visages-chaine/toro/png/neutre.png", "visages/toro/neutre.png"):
        if os.path.exists(os.path.join(ICI, p)):
            src = os.path.join(ICI, p)
            break
    im = bpy.data.images.load(src)
    w, hh = im.size
    px = np.array(im.pixels[:], np.float32).reshape(hh, w, 4)[::-1]
    bpy.data.images.remove(im)
    peau = np.array([int(PEAU[i:i + 2], 16) / 255 for i in (1, 3, 5)])
    a = px[..., 3:4]
    visage = ecrit_png("toro-visage.png", px[..., :3] * a + peau[None, None, :] * (1 - a))
    print("visage :", os.path.relpath(src, ICI))
    return tissu, normale, visage


# ------------------------------------------------------------------ matériaux
MATS = {}


def materiau(nom, couleur=None, rugo=0.6, metal=0.0, image=None, normale=None, vernis=0.0, spec=0.5):
    m = bpy.data.materials.new(nom)
    nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    bsdf.inputs["Roughness"].default_value = rugo
    bsdf.inputs["Metallic"].default_value = metal
    bsdf.inputs["Specular IOR Level"].default_value = spec
    if couleur:
        bsdf.inputs["Base Color"].default_value = lin(couleur)
    if image:
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.image = bpy.data.images.load(image)
        nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    if normale:
        tn = nt.nodes.new("ShaderNodeTexImage")
        tn.image = bpy.data.images.load(normale)
        tn.image.colorspace_settings.name = "Non-Color"
        nm = nt.nodes.new("ShaderNodeNormalMap")
        nt.links.new(tn.outputs["Color"], nm.inputs["Color"])
        nt.links.new(nm.outputs["Normal"], bsdf.inputs["Normal"])
    if vernis:
        bsdf.inputs["Coat Weight"].default_value = vernis
        bsdf.inputs["Coat Roughness"].default_value = 0.05
    MATS[nom] = m
    return m


TISSU, NORMALE, VISAGE = textures()
materiau("peau", PEAU, 0.55)
materiau("visage", None, 0.55, image=VISAGE)
materiau("tissu_blanc", None, 0.78, image=TISSU, normale=NORMALE)
materiau("revers_satin", "#e7e6e2", 0.38)
materiau("chemise_noire", NOIR_CHEMISE, 0.72, spec=0.3)
materiau("or", OR, 0.22, metal=1.0)
materiau("cuir_verni", NOIR_VERNI, 0.14, vernis=1.0)
materiau("semelle", "#121112", 0.6)
materiau("bouton", "#e6e0d4", 0.3)

# ------------------------------------------------------------------ proportions du costume (studs)
# Mesurées sur ref/costume (vues de face c03, c07) : revers ≈ 0,21 de la largeur du torse, V jusqu'à
# ≈ 0,46 de sa hauteur (pointe à 3,1), veste un peu plus longue que le torse (ourlet 1,85).
EV = 0.07          # épaisseur de la veste au-dessus du torse
YF = -0.5 - EV     # face avant de la veste
OURLET = 1.85
EPAULE_Z = 4.0 + EV
V_BAS = (0.0, 3.17)           # pointe du V (premier bouton juste en dessous)
V_HAUT = (0.38, EPAULE_Z)     # bord de l'encolure


def v_x(z):
    """Demi-largeur du V à la hauteur z."""
    return V_HAUT[0] * (z - V_BAS[1]) / (V_HAUT[1] - V_BAS[1])


GORGE = (v_x(3.86), 3.86)
REVERS = [(0.02, 3.13), GORGE, (0.42, 3.87), (0.88, 4.03), (0.80, 3.80), (0.68, 3.58), (0.53, 3.40),
          (0.35, 3.26), (0.12, 3.14)]   # revers en pointe (droite = gauche du perso, +X)


def miroir(poly):
    return [(-x, z) for x, z in reversed(poly)]


# ------------------------------------------------------------------ corps (peau)
def corps():
    p = Piece("corps", ["peau"])
    p.ajoute(*boite(-1, 1, -0.5, 0.5, 2.0, 2.4), os_="LowerTorso")
    p.ajoute(*boite(-1, 1, -0.5, 0.5, 2.4, 4.0), os_="UpperTorso")
    p.ajoute(*boite(-0.27, 0.27, -0.25, 0.27, 3.95, 4.35), os_="UpperTorso")    # cou
    for s, c in ((1, "Left"), (-1, "Right")):
        x0, x1 = sorted((1.0 * s, 2.0 * s))
        p.ajoute(*boite(x0, x1, -0.5, 0.5, 3.05, 4.0), os_=f"{c}UpperArm")
        p.ajoute(*boite(x0 + 0.01, x1 - 0.01, -0.49, 0.49, 2.36, 3.07), os_=f"{c}LowerArm")
        p.ajoute(*boite(x0 + 0.15, x1 - 0.15, -0.36, 0.36, 1.93, 2.37), os_=f"{c}Hand")
        l0, l1 = sorted((0.02 * s, 1.0 * s))
        p.ajoute(*boite(l0, l1, -0.5, 0.5, 1.0, 2.0), os_=f"{c}UpperLeg")
        p.ajoute(*boite(l0 + 0.01, l1 - 0.01, -0.49, 0.49, 0.3, 1.02), os_=f"{c}LowerLeg")
        p.ajoute(*boite(l0 + 0.12, l1 - 0.12, -0.55, 0.38, 0.1, 0.32), os_=f"{c}Foot")
    return p.objet()


# ------------------------------------------------------------------ tête (crâne chauve + visage)
TETE_C = V((0, 0, 4.10 + 0.677))
TETE_R = (0.63, 0.59, 0.677)
S_PX = 1.26 / 880         # gabarit des visages : tête de x = 72 à 952 px, haut à -40, menton à 905
PX_C = (512, 432.5)       # pixel du centre de la tête


def tete():
    p = Piece("tete", ["visage"])
    p.ajoute(*superellipsoide(TETE_C, *TETE_R), os_="Head")
    return p.objet()


def uv_tete(ob):
    me = ob.data
    uv = me.uv_layers.new(name="UVMap")
    for poly in me.polygons:
        devant = poly.normal.y < -0.2
        for li in poly.loop_indices:
            co = me.vertices[me.loops[li].vertex_index].co
            if devant:
                u = (PX_C[0] + co.x / S_PX) / 1024
                v = 1 - (PX_C[1] - (co.z - TETE_C.z) / S_PX) / 1024
            else:
                u, v = 0.01, 0.99    # coin de peau unie
            uv.data[li].uv = (u, v)


# ------------------------------------------------------------------ chemise noire ouverte au col
def chemise():
    p = Piece("chemise", ["chemise_noire"])
    p.ajoute(*boite(-0.99, 0.99, -0.515, 0.49, 2.42, 4.03), os_=taille)
    for s, c in ((1, "Left"), (-1, "Right")):
        x0, x1 = sorted((1.0 * s, 2.0 * s))
        p.ajoute(*boite(x0 + 0.12, x1 - 0.12, -0.39, 0.39, 2.25, 2.36), os_=f"{c}LowerArm")   # poignets
    ob = p.objet()
    # pied de col : anneau autour du cou, qui remplit l'encolure de la veste
    anneau = Piece("_anneau", ["chemise_noire"])
    anneau.ajoute(*boite(-V_HAUT[0], V_HAUT[0], -0.62, 0.30, 3.99, 4.12), os_="UpperTorso")
    oa = anneau.objet()
    trou = Piece("_trou", ["chemise_noire"])
    trou.ajoute(*boite(-0.275, 0.275, -0.26, 0.28, 3.8, 4.5))
    booleen(oa, trou.objet())
    fusionne(ob, oa)
    # col ouvert : V de peau dans la chemise et le pied de col
    ouvre = Piece("_ouverture", ["chemise_noire"])
    ouvre.ajoute(*prisme([(-0.2, 4.4), (0.2, 4.4), (0.0, 3.74)], -0.8, -0.1))
    booleen(ob, ouvre.objet())
    tranche(ob)
    poids_taille(ob)
    return ob


TRANCHES = [2.0 + 0.08 * i for i in range(12)]   # coupes horizontales : la torsion à la taille reste lisse


def tranche(ob, zs=TRANCHES):
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    for z in zs:
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, z), plane_no=(0, 0, 1))
    for f in bm.faces:
        f.smooth = True
    bm.to_mesh(ob.data)
    bm.free()


def poids_taille(ob, garde=lambda co: abs(co.x) <= 1.01):
    """Poids bas/haut du torse selon la hauteur, pour les sommets du torse (garde)."""
    for v in ob.data.vertices:
        if garde(v.co):
            for n in NOMS_OS:
                ob.vertex_groups[n].remove([v.index])
            for n, x in taille(v.co.z).items():
                if x > 1e-4:
                    ob.vertex_groups[n].add([v.index], x, "REPLACE")


def articulation(z, z0, demi, haut, bas, cote):
    """Poids fondus autour d'une articulation (coude, genou)."""
    t = min(1.0, max(0.0, (z - (z0 - demi)) / (2 * demi)))
    t = t * t * (3 - 2 * t)
    return {cote + haut: t, cote + bas: 1 - t}


def repondere(ob, fn):
    """Recalcule les poids des sommets pour lesquels fn(position) renvoie un dict."""
    for v in ob.data.vertices:
        w = fn(v.co)
        if w is None:
            continue
        for n in NOMS_OS:
            ob.vertex_groups[n].remove([v.index])
        for n, x in w.items():
            if x > 1e-4:
                ob.vertex_groups[n].add([v.index], x, "REPLACE")


def fusionne(ob, autre):
    """Ajoute le maillage d'un autre objet (mêmes groupes d'os, mêmes matériaux) puis le supprime."""
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bm.from_mesh(autre.data)
    bm.to_mesh(ob.data)
    bm.free()
    bpy.data.objects.remove(autre)


COL_POINTE = [(0.12, 4.12), (0.40, 4.12), (0.62, 3.76), (0.31, 3.82)]   # pointe du col de chemise (+X)


def col_chemise():
    """Pointes du col de chemise, ouvertes par-dessus les revers : épaisses vers l'intérieur pour ne pas flotter."""
    p = Piece("col_chemise", ["chemise_noire"])
    p.ajoute(*prisme(COL_POINTE, YF - 0.11, -0.52), os_="UpperTorso")
    p.ajoute(*prisme(miroir(COL_POINTE), YF - 0.11, -0.52), os_="UpperTorso")
    return p.objet()


# ------------------------------------------------------------------ veste
def booleen(ob, outil, op="DIFFERENCE"):
    m = ob.modifiers.new("bool", "BOOLEAN")
    m.object, m.operation, m.solver = outil, op, "EXACT"
    m.use_self = True     # l'outil est fait de blocs qui se chevauchent
    avant = len(ob.data.polygons)
    applique(ob, m.name)
    print(f"  booléen {ob.name} : {avant} -> {len(ob.data.polygons)} faces")
    bpy.data.objects.remove(outil)
    # sommets créés par la découpe : poids du torse selon la hauteur
    for v in ob.data.vertices:
        if sum(g.weight for g in v.groups) < 0.99:
            for n, x in taille(v.co.z).items():
                ob.vertex_groups[n].add([v.index], x, "REPLACE")


def applique(ob, nom):
    with bpy.context.temp_override(object=ob, active_object=ob, selected_objects=[ob], selected_editable_objects=[ob]):
        bpy.ops.object.modifier_apply(modifier=nom)


def veste():
    p = Piece("veste", ["tissu_blanc"])
    p.ajoute(*boite(-1 - EV, 1 + EV, YF, 0.5 + EV, OURLET, EPAULE_Z))
    ob = p.objet()
    creux = Piece("_creux", ["tissu_blanc"])
    creux.ajoute(*boite(-1.0, 1.0, -0.5, 0.5, 1.0, 4.0))                  # le torse (ouvre l'ourlet)
    creux.ajoute(*boite(-V_HAUT[0], V_HAUT[0], -0.8, 0.3, 3.9, 4.3))       # encolure
    creux.ajoute(*prisme([(-V_HAUT[0], 4.4), (-V_HAUT[0], EPAULE_Z), V_BAS, (V_HAUT[0], EPAULE_Z), (V_HAUT[0], 4.4)], -0.9, -0.3))
    o2 = creux.objet()
    booleen(ob, o2)
    tranche(ob)
    poids_taille(ob)
    q = Piece("_details", [])
    # col : bandes montantes du haut vers la gorge, puis col debout autour de la nuque (anneau en U)
    for sg in (1, -1):
        q.ajoute(*prisme([(V_HAUT[0] * sg, 4.14), ((V_HAUT[0] + 0.14) * sg, 4.14), ((GORGE[0] + 0.1) * sg, GORGE[1]),
                          (GORGE[0] * sg, GORGE[1])][:: sg], YF - 0.03, YF + 0.02), os_="UpperTorso")
    # rabats de poches et poche poitrine (côté gauche du perso, sous le revers)
    for s in (1, -1):
        x0, x1 = sorted((0.40 * s, 0.86 * s))
        q.ajoute(*prisme([(x0, 2.42), (x1, 2.42), (x1, 2.25), (x0, 2.25)], YF - 0.045, YF + 0.01), os_=taille)
    q.ajoute(*prisme([(-0.012, OURLET), (0.012, OURLET), (0.012, 4.0), (-0.012, 4.0)], 0.5 + EV - 0.01, 0.5 + EV + 0.012), os_=taille)
    q.ajoute(*prisme([(0.0, OURLET), (0.07, OURLET), (0.07, 2.32), (0.0, 2.36)], 0.5 + EV - 0.01, 0.5 + EV + 0.02), os_=taille)
    q.ajoute(*prisme([(0.56, 3.36), (0.88, 3.40), (0.88, 3.34), (0.56, 3.30)], YF - 0.018, YF + 0.01), os_="UpperTorso")
    ajoute_a(ob, q)
    col = Piece("_col", ["tissu_blanc"])
    col.ajoute(*boite(-V_HAUT[0] - 0.14, V_HAUT[0] + 0.14, YF - 0.005, 0.46, EPAULE_Z - 0.04, 4.14), os_="UpperTorso")
    oc = col.objet()
    t = Piece("_t", ["tissu_blanc"])
    t.ajoute(*boite(-V_HAUT[0], V_HAUT[0], -0.9, 0.31, 3.8, 4.5))
    booleen(oc, t.objet())
    fusionne(ob, oc)
    return ob


def ajoute_a(ob, piece):
    """Fusionne une Piece dans le maillage d'un objet existant (mêmes groupes d'os)."""
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    dl = bm.verts.layers.deform.verify()
    src = piece.bm
    sdl = piece.dl
    m = {}
    for v in src.verts:
        nv = bm.verts.new(v.co)
        for k, x in v[sdl].items():
            nv[dl][k] = x
        m[v] = nv
    for f in src.faces:
        try:
            nf = bm.faces.new([m[v] for v in f.verts])
            nf.material_index = f.material_index
            nf.smooth = True
        except ValueError:
            pass
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(ob.data)
    bm.free()
    src.free()


def revers():
    p = Piece("revers", ["revers_satin"])
    p.ajoute(*prisme(REVERS, YF - 0.075, YF + 0.012), os_="UpperTorso")
    p.ajoute(*prisme(miroir(REVERS), YF - 0.075, YF + 0.012), os_="UpperTorso")
    return p.objet()


def manches():
    p = Piece("manches", ["tissu_blanc"])
    for s, c in ((1, "Left"), (-1, "Right")):
        x0, x1 = sorted((1.0 * s, 2.0 * s))
        bx0, bx1 = (x0 + 0.02, x1) if s > 0 else (x0, x1 - 0.02)   # côté torse rentré dans la veste
        p.ajoute(*boite(bx0 - 0.06, bx1 + 0.06, -0.56, 0.56, 2.32, EPAULE_Z - 0.02), os_=f"{c}UpperArm")
    ob = p.objet()
    # une seule pièce par bras, pliée au coude : coupes autour du coude et poids fondus
    tranche(ob, [2.9 + 0.05 * i for i in range(7)])
    repondere(ob, lambda co: articulation(co.z, 3.05, 0.14, "UpperArm", "LowerArm", "Left" if co.x > 0 else "Right"))
    return ob


def boutons():
    p = Piece("boutons", ["bouton"])
    for x in (-0.32, 0.32):
        for z in (2.98, 2.6):
            p.ajoute(*cylindre((x, YF - 0.018, z), (0, 1, 0), 0.075, 0.04, 20), os_=taille)
    return p.objet()


def pins():
    """Pin's doré en étoile sur le revers gauche du perso (+X)."""
    p = Piece("pins", ["or"])
    p.ajoute(*etoile(0.47, 3.6, YF - 0.105, YF - 0.06, 0.095, rot=0.12), os_="UpperTorso")
    return p.objet()


def chaine():
    """Fine chaîne simple, sans pendentif, qui tombe sur la chemise."""
    ctrl = [(0, 0.29, 4.14), (0.2, 0.26, 4.14), (0.29, 0.0, 4.14), (0.22, -0.42, 4.14), (0.14, -0.56, 4.07),
            (0.11, -0.54, 3.92), (0.07, -0.54, 3.70), (0.0, -0.54, 3.60)]
    demi = catmull(ctrl, 14)
    pts = [V((-q.x, q.y, q.z)) for q in reversed(demi)] + demi[1:]
    pts += [pts[1]]   # boucle fermée
    p = Piece("chaine", ["or"])
    p.ajoute(*tube(pts, 0.013, 8), os_="UpperTorso")
    return p.objet()


def pantalon():
    p = Piece("pantalon", ["tissu_blanc"])
    p.ajoute(*autour(-1.0, 1.0, -0.5, 0.5, 1.9, 2.45, 0.035), os_="LowerTorso")
    for s, c in ((1, "Left"), (-1, "Right")):
        l0, l1 = sorted((0.02 * s, 1.0 * s))
        p.ajoute(*boite(l0 - (0.0 if s > 0 else 0.04), l1 + (0.04 if s > 0 else 0.0), -0.54, 0.54, 0.3, 2.0), os_=f"{c}UpperLeg")
    ob = p.objet()
    tranche(ob, [0.85 + 0.05 * i for i in range(7)])
    repondere(ob, lambda co: articulation(co.z, 1.0, 0.14, "UpperLeg", "LowerLeg", "Left" if co.x > 0 else "Right") if co.z < 1.5 else None)
    return ob


def chaussures():
    p = Piece("chaussures", ["cuir_verni", "semelle"])
    for s, c in ((1, "Left"), (-1, "Right")):
        x0, x1 = sorted((0.06 * s, 0.96 * s))
        p.ajoute(*boite(x0, x1, -0.8, 0.48, 0.06, 0.42), mat=0, os_=f"{c}Foot")
        p.ajoute(*boite(x0 - 0.015, x1 + 0.015, -0.82, 0.5, 0.0, 0.07), mat=1, os_=f"{c}Foot")
    return p.objet()


# ------------------------------------------------------------------ finitions : biseaux, normales, UV
BISEAU = {"corps": 0.05, "veste": 0.045, "revers": 0.02, "manches": 0.06, "chemise": 0.012, "col_chemise": 0.01,
          "boutons": 0.01, "pins": 0.008, "pantalon": 0.05, "chaussures": 0.08}


def finit(ob):
    r = BISEAU.get(ob.name)
    if r:
        b = ob.modifiers.new("biseau", "BEVEL")
        b.width, b.segments, b.limit_method, b.angle_limit = r, 3, "ANGLE", math.radians(30)
        b.harden_normals = False
        b.use_clamp_overlap = True
        applique(ob, b.name)
        w = ob.modifiers.new("normales", "WEIGHTED_NORMAL")
        w.mode, w.weight, w.keep_sharp = "FACE_AREA", 100, True
        applique(ob, w.name)


def uv_boite(ob, tuile=0.9):
    """Projection en boîte : une tuile de tissu par 0,9 stud, selon l'axe principal de chaque face."""
    me = ob.data
    uv = me.uv_layers.get("UVMap") or me.uv_layers.new(name="UVMap")
    for poly in me.polygons:
        n = poly.normal
        ax = max(range(3), key=lambda i: abs(n[i]))
        for li in poly.loop_indices:
            co = me.vertices[me.loops[li].vertex_index].co
            a, b = [(co.y, co.z), (co.x, co.z), (co.x, co.y)][ax]
            uv.data[li].uv = (a / tuile, b / tuile)


# ------------------------------------------------------------------ assemblage
def squelette():
    arm = bpy.data.armatures.new("rig")
    rig = bpy.data.objects.new("rig", arm)
    bpy.context.scene.collection.objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode="EDIT")
    for nom, (a, b, par) in OS.items():
        e = arm.edit_bones.new(nom)
        e.head, e.tail, e.roll = V(a) * U, V(b) * U, 0.0
        if par:
            e.parent = arm.edit_bones[par]
            e.use_connect = False
    bpy.ops.object.mode_set(mode="OBJECT")
    return rig


pieces = [corps(), tete(), chemise(), col_chemise(), veste(), revers(), manches(), boutons(), pins(), chaine(), pantalon(), chaussures()]
rig = squelette()
for ob in pieces:
    finit(ob)
    if ob.name == "tete":
        uv_tete(ob)
    else:
        uv_boite(ob)
    ob.data.transform(Matrix.Scale(U, 4))
    ob.parent = rig
    ob.modifiers.new("Armature", "ARMATURE").object = rig
    # contrôle : chaque sommet a au moins un os
    sans = sum(1 for v in ob.data.vertices if not v.groups or sum(g.weight for g in v.groups) < 0.99)
    print(f"{ob.name}: {len(ob.data.polygons)} faces, sommets sans poids complet : {sans}")

if BLEND:
    bpy.ops.wm.save_as_mainfile(filepath=BLEND)
bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", export_yup=True, export_skins=True, export_animations=False,
                          export_apply=False, export_materials="EXPORT", export_morph=False)
print("exporté :", OUT)
