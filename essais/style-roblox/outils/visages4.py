"""Visages en calques v5 (PNG 512×512 transparents) pour les têtes classiques de Roblox.
Refaits le 20/11/2026 en relevant les formes de la référence de l'étalon (Sacha n'aimait pas la v4) :
trait de feutre noir épais et légèrement tremblé, pas de dégradé, pas de reflet « kawaii » sauf chez Peter.
Unité : l'écart entre les centres des yeux (SP = 140 px). Mesures sur la référence :
- Peter : ovales noirs pleins, hauts et étroits (0,57 × 1,12 SP), deux reflets en haut ; bouche « ∩ » de 0,5 SP ;
- Rose : ovales blancs cerclés (0,41 × 0,91 SP), sans pupille, un seul petit sourcil arqué ; bouche « U » de 0,85 SP ;
- Léo : sourcil épais en biais + œil en cuvette blanche suspendu dessous ; bouche en dôme (dents blanches, fond noir) ;
- la bouche est centrée 1,5 SP sous les yeux.
Mêmes noms de calques que la v4 : Kit.calques ne change pas, seuls les identifiants changent."""
from PIL import Image, ImageDraw
import math, os, sys

OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
N, S = 512, 4
NOIR = (16, 14, 16, 255); BLANC = (246, 246, 250, 255); ROSE = (255, 105, 170, 255); JOUE = (255, 120, 130, 70)
VIDE = (0, 0, 0, 0)

SP = 140
G, D, YE = 256 - SP // 2, 256 + SP // 2, 190   # centres des yeux et hauteur
MY = YE + int(1.5 * SP)                         # 400 : centre de la bouche
T = 17                                          # épaisseur du feutre (0,12 SP)


def tremble(pts, a=1.3, graine=0.0):
    """Petite ondulation régulière le long du tracé : effet feutre à main levée."""
    out = []
    for i, (x, y) in enumerate(pts):
        u = i / max(1, len(pts) - 1)
        out.append((x + a * math.sin(u * 9.1 + graine), y + a * math.sin(u * 7.3 + graine * 1.7 + 1)))
    return out


def ellipse_pts(cx, cy, rx, ry, a0=0, a1=360, n=90, inclin=0.0):
    """Points d'une ellipse (angles en degrés, 0 = droite, 90 = bas), inclinée de `inclin` degrés."""
    c, s = math.cos(math.radians(inclin)), math.sin(math.radians(inclin))
    pts = []
    for i in range(n + 1):
        t = math.radians(a0 + (a1 - a0) * i / n)
        x, y = rx * math.cos(t), ry * math.sin(t)
        pts.append((cx + x * c - y * s, cy + x * s + y * c))
    return pts


class Toile:
    def __init__(self):
        self.im = Image.new("RGBA", (N * S, N * S), VIDE); self.d = ImageDraw.Draw(self.im)
    def _s(self, pts): return [(x * S, y * S) for x, y in pts]
    def plein(self, pts, fill): self.d.polygon(self._s(pts), fill=fill)
    def trait(self, pts, w=T, fill=NOIR, ferme=False):
        p = self._s(pts + ([pts[0]] if ferme else []))
        self.d.line(p, fill=fill, width=int(w * S), joint="curve")
        r = w * S / 2
        for x, y in (p[0], p[-1]):
            self.d.ellipse([x - r, y - r, x + r, y + r], fill=fill)
    def rond(self, cx, cy, r, fill): self.d.ellipse([(cx - r) * S, (cy - r) * S, (cx + r) * S, (cy + r) * S], fill=fill)
    def save(self, nom): self.im.resize((N, N), Image.LANCZOS).save(os.path.join(OUT, nom + ".png"))


# ---------- yeux ----------

def yeux_rose(t, dx=0):
    """Ovales blancs cerclés de noir, sans pupille ; petit sourcil arqué au-dessus de l'œil droit (à l'écran)."""
    for i, cx in enumerate((G, D)):
        pts = tremble(ellipse_pts(cx + dx, YE, 29, 63, inclin=4), 1.0, i)
        t.plein(pts, BLANC); t.trait(pts, ferme=True)
    t.trait(tremble(ellipse_pts(D + dx + 2, YE - 72, 25, 16, 200, 340, 30), 0.8, 3), w=T - 3)


def yeux_peter(t, dx=0):
    """Ovales noirs pleins, hauts et étroits, légèrement penchés ; un gros reflet et un petit en haut."""
    for i, cx in enumerate((G, D)):
        x = cx + dx
        t.plein(tremble(ellipse_pts(x, YE, 40, 79, inclin=6), 1.0, i), NOIR)
        t.rond(x - 6 + dx * 0.3, YE - 26, 12, BLANC)
        t.rond(x + 13 + dx * 0.3, YE - 47, 8, BLANC)


def yeux_leo(t):
    """Sourcil épais en biais (bas côté nez) et œil en cuvette blanche suspendue dessous, cerclée de noir."""
    for cx, sgn in ((G, 1), (D, -1)):
        # sourcil : extérieur haut, intérieur bas ; extrémité extérieure de l'œil droit (écran) relevée en crochet
        ext, inte = (cx - 62 * sgn, YE - 70), (cx + 58 * sgn, YE - 32)
        # cuvette : bord haut parallèle au sourcil, fond en demi-ellipse
        x0, x1 = cx - 40, cx + 40
        def haut(x):  # y du sourcil à l'abscisse x
            u = (x - ext[0]) / (inte[0] - ext[0])
            return ext[1] + (inte[1] - ext[1]) * u
        fond = ellipse_pts(cx, haut(cx) + 8, 40, 62 + (6 if sgn > 0 else 0), 0, 180, 40)
        cuvette = [(x0, haut(x0) + 8)] + fond[::-1] + [(x1, haut(x1) + 8)]
        cuvette = [(x, max(y, haut(x) + 8)) for x, y in cuvette]
        t.plein(cuvette, BLANC)
        t.trait(tremble(fond, 1.0, cx), w=T + 3)
        t.trait(tremble([ext, inte], 0.8, cx), w=T + 7)
        if sgn < 0:   # petit crochet au bout du sourcil, comme la référence
            t.trait([ext, (ext[0] + 6, ext[1] + 16)], w=T + 2)


def yeux_clos(t, rire=True):
    for i, cx in enumerate((G, D)):
        if rire:   # « ∩ » épais : yeux fermés de plaisir (Rose quand elle parle)
            t.trait(tremble(ellipse_pts(cx, YE + 12, 42, 40, 192, 348, 40), 1.0, i), w=T + 9)
        else:      # clignement : trait légèrement courbé
            t.trait(tremble(ellipse_pts(cx, YE - 4, 34, 12, 20, 160, 30), 0.8, i), w=T)


def yeux_coeur(t):
    for cx in (G, D):
        r = 26
        cy = YE - 4
        t.rond(cx - r + 2, cy - 8, r, ROSE); t.rond(cx + r - 2, cy - 8, r, ROSE)
        t.plein([(cx - 2 * r + 3, cy + 2), (cx + 2 * r - 3, cy + 2), (cx, cy + 2 * r + 12)], ROSE)
        t.rond(cx - 26, cy - 18, 7, BLANC)


# ---------- bouches ----------

def bouche(t, forme):
    c = 256
    if forme == "sourire":          # « U » à bords droits (Rose au repos)
        pts = [(c - 58, MY - 38)] + [(c - 58 * math.cos(math.radians(a)), MY - 6 + 42 * math.sin(math.radians(a))) for a in range(0, 181, 5)] + [(c + 58, MY - 38)]
        t.trait(tremble(pts, 1.0, 1), w=T)
    elif forme in ("ouverte", "mi"):   # lentille : haut presque plat, bas arrondi ; dents blanches en haut, fond noir
        w, h = (52, 34) if forme == "ouverte" else (40, 18)
        haut = ellipse_pts(c, MY - 6, w, 8, 180, 360, 30)
        bas = ellipse_pts(c, MY - 6, w, h, 0, 180, 30)
        contour = haut + bas
        t.plein(contour, NOIR)
        dents = ellipse_pts(c, MY - 6, w - 12, 7, 180, 360, 20) + ellipse_pts(c, MY - 6, w - 12, h * 0.42, 0, 180, 20)
        t.plein(dents, BLANC)
        t.trait(tremble(contour, 0.8, 2), w=T - 2, ferme=True)
    elif forme == "o":
        pts = tremble(ellipse_pts(c, MY, 20, 27), 0.8, 4)
        t.plein(pts, NOIR); t.trait(pts, w=T - 2, ferme=True)
        t.plein(ellipse_pts(c, MY - 6, 10, 9), BLANC)
    elif forme == "inquiete":       # petit « ∩ » étroit (Peter)
        pts = ellipse_pts(c, MY + 30, 34, 62, 180, 360, 40)
        t.trait(tremble(pts, 1.0, 5), w=T + 1)
    elif forme == "inquiete_o":     # petit dôme ouvert
        _dome(t, c, MY + 4, 30, 40, 0.65)
    elif forme == "colere":         # dôme : fond noir large, dents blanches en haut
        _dome(t, c, MY, 58, 64, 0.42)
    elif forme == "colere_mi":      # dôme presque tout blanc (dents serrées)
        _dome(t, c, MY + 4, 52, 54, 0.78)
    elif forme == "neutre":         # petit trait
        t.trait(tremble([(c - 30, MY + 4), (c + 30, MY + 4)], 0.8, 8), w=T)
    elif forme == "triste":         # « ∩ » large
        t.trait(tremble(ellipse_pts(c, MY + 34, 52, 44, 200, 340, 40), 1.0, 9), w=T + 1)
    elif forme == "grand_sourire":  # « D » couché : haut plat, bas rond, dents en haut
        haut = [(c - 66, MY - 30), (c + 66, MY - 30)]
        bas = ellipse_pts(c, MY - 30, 66, 70, 0, 180, 40)
        contour = haut + bas
        t.plein(contour, NOIR)
        t.plein([(c - 56, MY - 26), (c + 56, MY - 26)] + ellipse_pts(c, MY - 26, 56, 18, 0, 180, 20), BLANC)
        t.plein(ellipse_pts(c, MY + 26, 30, 12, 180, 360, 20) + ellipse_pts(c, MY + 26, 30, 10, 0, 180, 20), (225, 85, 110, 255))
        t.trait(tremble(contour, 0.8, 6), w=T - 2, ferme=True)


def _dome(t, c, cy, w, h, part_blanche):
    """Bouche en dôme (Léo) : demi-ellipse en haut, bas aplati aux coins ronds ; dents blanches sur `part_blanche` de la hauteur."""
    haut = ellipse_pts(c, cy, w, h, 180, 360, 40)
    bas = ellipse_pts(c, cy, w, h * 0.45, 0, 180, 30)
    contour = haut + bas
    t.plein(contour, NOIR)
    yb = cy - h + (h * 1.45) * part_blanche
    dents = [(x, min(y, yb)) for x, y in ellipse_pts(c, cy, w - 13, h - 13, 180, 360, 40)]
    t.plein(dents + [(c + w - 13, yb), (c - w + 13, yb)], BLANC)
    t.trait(tremble(contour, 0.9, 7), w=T + 1, ferme=True)


def yeux_surpris(t):
    """Grands ronds blancs cerclés, petite pupille au centre : surprise, choc."""
    for i, cx in enumerate((G, D)):
        pts = tremble(ellipse_pts(cx, YE, 36, 46), 1.0, i)
        t.plein(pts, BLANC); t.trait(pts, ferme=True)
        t.rond(cx, YE + 4, 11, NOIR)


def yeux_triste(t, larmes=False):
    """Ovales noirs un peu plus bas, sourcils relevés côté nez ; larmes bleues qui coulent."""
    for i, (cx, sgn) in enumerate(((G, 1), (D, -1))):
        t.plein(tremble(ellipse_pts(cx, YE + 6, 30, 52), 1.0, i), NOIR)
        t.rond(cx - 6, YE - 14, 10, BLANC)
        # sourcil : haut côté nez, bas côté extérieur
        t.trait(tremble([(cx - 40 * sgn, YE - 50), (cx + 30 * sgn, YE - 76)], 0.8, i), w=T)
        if larmes:
            bleu = (110, 190, 255, 235)
            x0 = cx + 18 * sgn
            t.plein([(x0 - 9, YE + 48)] + [(x0 + 9, YE + 48), (x0 + 12, YE + 150), (x0 - 12, YE + 150)], bleu)
            t.rond(x0, YE + 150, 13, bleu)


def yeux_papi(t):
    """Petits yeux noirs plissés de bonhomie et gros sourcils blancs broussailleux."""
    gris = (236, 236, 240, 255)
    for i, (cx, sgn) in enumerate(((G, 1), (D, -1))):
        t.plein(tremble(ellipse_pts(cx, YE + 8, 18, 26), 0.8, i), NOIR)
        t.rond(cx - 4, YE - 2, 6, BLANC)
        sourcil = tremble(ellipse_pts(cx, YE - 30, 44, 20, 190, 350, 30), 1.5, i)
        t.trait(sourcil, w=T + 12, fill=(60, 60, 64, 255))
        t.trait(sourcil, w=T + 6, fill=gris)


def yeux_mi_clos(t):
    """Ovales blancs à moitié fermés (paupière droite) : blasé, méfiant."""
    for i, cx in enumerate((G, D)):
        pts = ellipse_pts(cx, YE + 10, 32, 40, 0, 180, 30)
        contour = [(cx - 32, YE + 10)] + pts + [(cx + 32, YE + 10)]
        t.plein(contour, BLANC)
        t.rond(cx, YE + 26, 12, NOIR)
        t.trait(tremble(pts, 0.8, i), w=T)
        t.trait(tremble([(cx - 40, YE + 8), (cx + 40, YE + 8)], 0.8, i), w=T + 4)


# ---------- style « jeu » (21/11/2026, épisode GTA) : relevé sur la vidéo de référence de thedrizzleshow
# petits yeux noirs avec un reflet, sourcils épais et expressifs, petite bouche
def _oeil_noir(t, cx, cy, rx=21, ry=29):
    t.plein(tremble(ellipse_pts(cx, cy, rx, ry), 0.6, cx), NOIR)
    t.rond(cx + rx * 0.35, cy - ry * 0.42, 7, BLANC)


def _sourcils(t, ext_dy, int_dy, epais=T + 9, haut=56):
    for cx, sgn in ((G, 1), (D, -1)):
        t.trait(tremble([(cx - 36 * sgn, YE - haut + ext_dy), (cx + 32 * sgn, YE - haut + int_dy)], 0.8, cx), w=epais)


def yeux_jeu(t, humeur="decide"):
    if humeur == "joie":
        for i, cx in enumerate((G, D)):
            t.trait(tremble(ellipse_pts(cx, YE + 8, 24, 20, 200, 340, 24), 0.6, i), w=T + 3)
        _sourcils(t, 6, -6, haut=60)
        return
    if humeur == "clos":
        for cx in (G, D):
            t.trait([(cx - 22, YE + 2), (cx + 22, YE + 2)], w=T + 2)
        _sourcils(t, 0, 4)
        return
    if humeur == "blase":   # paupières tombantes : moitié basse de l'œil seulement
        for i, cx in enumerate((G, D)):
            t.plein([(cx - 21, YE)] + ellipse_pts(cx, YE, 21, 24, 0, 180, 24)[::-1] + [(cx + 21, YE)], NOIR)
            t.trait([(cx - 28, YE), (cx + 28, YE)], w=T + 2)
        _sourcils(t, 2, 2, haut=44)
        return
    grand = humeur == "surpris"
    for cx in (G, D):
        _oeil_noir(t, cx, YE + 2, 24 if grand else 21, 34 if grand else 29)
    if humeur == "decide":
        _sourcils(t, -6, 12)
    elif humeur == "colere":
        _sourcils(t, -18, 26, epais=T + 12)
        rouge = (220, 40, 50, 255)   # veine de colère
        cx, cy = D + 62, YE - 92
        for a in (0, 90, 180, 270):
            ang = math.radians(a + 45)
            t.trait([(cx + math.cos(ang) * 7, cy + math.sin(ang) * 7), (cx + math.cos(ang) * 24, cy + math.sin(ang) * 24)], w=10, fill=rouge)
    elif humeur == "surpris":
        _sourcils(t, 10, 10, haut=82)


MB = YE + 128   # bouche plus près des yeux, comme la référence


def bouche_jeu(t, forme):
    c = 256
    if forme == "ligne":
        t.trait(tremble([(c - 24, MB), (c + 24, MB)], 0.6, 1), w=T + 2)
    elif forme == "sourire":
        t.trait(tremble(ellipse_pts(c, MB - 18, 32, 28, 20, 160, 24), 0.6, 2), w=T + 2)
    elif forme == "o":
        t.plein(ellipse_pts(c, MB, 14, 19), NOIR)
    elif forme == "ouverte":
        t.plein([(c - 32, MB - 12), (c + 32, MB - 12)] + ellipse_pts(c, MB - 12, 32, 30, 0, 180, 24), NOIR)
        t.plein([(c - 22, MB - 7), (c + 22, MB - 7)] + ellipse_pts(c, MB - 7, 22, 8, 0, 180, 12), BLANC)
    elif forme == "moue":
        t.trait(tremble(ellipse_pts(c, MB + 18, 24, 20, 200, 340, 24), 0.6, 3), w=T + 2)
    elif forme == "grimace":   # dents serrées
        x0, x1, y0, y1 = c - 48, c + 48, MB - 22, MB + 22
        t.plein([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], BLANC)
        for x in (c - 24, c, c + 24):
            t.trait([(x, y0 + 3), (x, y1 - 3)], w=4)
        t.trait([(x0 + 3, MB), (x1 - 3, MB)], w=4)
        t.trait([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], w=T - 4, ferme=True)


YEUX = {
    "yeux_rose": lambda t: yeux_rose(t),
    "yeux_rose_cote": lambda t: yeux_rose(t, dx=10),
    "yeux_peter": lambda t: yeux_peter(t),
    "yeux_peter_cote": lambda t: yeux_peter(t, dx=14),
    "yeux_leo_colere": yeux_leo,
    "yeux_clos": lambda t: yeux_clos(t, False),
    "yeux_clos_rire": lambda t: yeux_clos(t, True),
    "yeux_coeur": yeux_coeur,
    "yeux_surpris": yeux_surpris,
    "yeux_triste": lambda t: yeux_triste(t),
    "yeux_larmes": lambda t: yeux_triste(t, larmes=True),
    "yeux_papi": yeux_papi,
    "yeux_mi_clos": yeux_mi_clos,
    "yeux_jeu": lambda t: yeux_jeu(t, "decide"),
    "yeux_jeu_joie": lambda t: yeux_jeu(t, "joie"),
    "yeux_jeu_clos": lambda t: yeux_jeu(t, "clos"),
    "yeux_jeu_surpris": lambda t: yeux_jeu(t, "surpris"),
    "yeux_jeu_colere": lambda t: yeux_jeu(t, "colere"),
    "yeux_jeu_blase": lambda t: yeux_jeu(t, "blase"),
}
BOUCHES = ["sourire", "ouverte", "o", "mi", "inquiete", "inquiete_o", "colere", "colere_mi", "grand_sourire", "neutre", "triste"]

for nom, f in YEUX.items():
    t = Toile(); f(t); t.save(nom)
for b in BOUCHES:
    t = Toile(); bouche(t, b); t.save("bouche_" + b)
for b in ["ligne", "sourire", "o", "ouverte", "moue", "grimace"]:
    t = Toile(); bouche_jeu(t, b); t.save("bouche_jeu_" + b)
t = Toile()
for cx in (140, 372): t.plein(ellipse_pts(cx, 318, 40, 16), JOUE)
t.save("joues")
t = Toile()   # moustache blanche de papi (3ᵉ calque, à la place des joues)
for sgn in (1, -1):
    pts = [(256, MY - 46), (256 + sgn * 30, MY - 60), (256 + sgn * 70, MY - 50), (256 + sgn * 92, MY - 26),
           (256 + sgn * 70, MY - 30), (256 + sgn * 30, MY - 28), (256, MY - 34)]
    t.plein(pts, (238, 238, 242, 255)); t.trait(pts, w=7, fill=(70, 70, 76, 255), ferme=True)
t.save("moustache")
t = Toile()   # moustache du style « jeu » : juste au-dessus de la petite bouche (MB)
for sgn in (1, -1):
    pts = [(256, MB - 36), (256 + sgn * 30, MB - 50), (256 + sgn * 70, MB - 40), (256 + sgn * 92, MB - 16),
           (256 + sgn * 70, MB - 20), (256 + sgn * 30, MB - 18), (256, MB - 24)]
    t.plein(pts, (238, 238, 242, 255)); t.trait(pts, w=7, fill=(70, 70, 76, 255), ferme=True)
t.save("moustache_jeu")
print("ok", len(YEUX) + len(BOUCHES) + 2)
