"""Visages v8 « op » (22/11/2026, demande de Sacha) : relevés sur la vidéo One Piece de référence (yougplat), dont
Sacha aime les visages « beaucoup plus zoomés » : grands ovales noirs, sourcil épais en arc, bouches au trait noir
épais, sourires pleins de dents, bouche rouge du cri. Les traits occupent presque toute la face.
Calques transparents 512 × 512 (même cadrage que les autres versions : la face entière de la tête classique),
dessinés en 2048 puis réduits. Noms : yeux_op_*, bouche_op_*, extra_op_* (3ᵉ couche : cicatrice, sueur).
python3 outils/visages8.py visages/v8"""
import math, os, sys
from PIL import Image, ImageDraw

OUT = sys.argv[1] if len(sys.argv) > 1 else "visages/v8"
S = 2048                     # dessin en 2048, réduit à 512
K = S / 512                  # 1 px final = K px de dessin
NOIR = (17, 15, 14, 255)
W = round(14 * K)            # épaisseur du trait (14 px finaux)
os.makedirs(OUT, exist_ok=True)

# repères (px finaux) : yeux à x 168 / 344, centre des yeux y 196 ; bouche centrée y 352
EX, EY = (160, 352), 190
OW, OH = 39, 66              # demi-largeur / demi-hauteur des ovales


def P(x, y):
    return (x * K, y * K)


def neuf():
    im = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    return im, ImageDraw.Draw(im)


def ovale(d, cx, cy, rx, ry, fill=NOIR, outline=None, width=0):
    d.ellipse([P(cx - rx, cy - ry), P(cx + rx, cy + ry)], fill=fill, outline=outline, width=width)


def trait(d, pts, w=W):
    pts = [P(x, y) for x, y in pts]
    d.line(pts, fill=NOIR, width=w, joint="curve")
    r = w / 2
    for x, y in (pts[0], pts[-1]):
        d.ellipse([x - r, y - r, x + r, y + r], fill=NOIR)


def courbe(p0, p1, p2, n=40):
    """Bézier quadratique (px finaux)."""
    return [((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0],
             (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]) for t in (i / n for i in range(n + 1))]


def arc(cx, cy, rx, ry, a0, a1, n=40):
    return [(cx + rx * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cy + ry * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]


def sauve(im, nom):
    im.resize((512, 512), Image.LANCZOS).save(os.path.join(OUT, nom + ".png"))


# ---------------------------------------------------------------- yeux
def yeux_normal(d):
    for x in EX: ovale(d, x, EY, OW, OH)


def yeux_sourcil(d):          # Crocodile : sourcil épais en arc au-dessus de l'œil gauche (à droite de l'image)
    yeux_normal(d)
    trait(d, courbe((EX[1] - 52, EY - 70), (EX[1], EY - 112), (EX[1] + 56, EY - 66)), round(18 * K))


def yeux_malin(d):            # paupière plate sur le haut des ovales + trait épais
    for x in EX:
        ovale(d, x, EY + 6, OW + 8, OH + 2)
    d.rectangle([P(EX[0] - 70, EY - 90), P(EX[1] + 70, EY - 20)], fill=(0, 0, 0, 0))
    for x in EX: trait(d, [(x - 56, EY - 20), (x + 56, EY - 20)], round(22 * K))

def yeux_surpris(d):
    for x in EX: ovale(d, x, EY, OW + 6, OH + 8)
    for x in EX: trait(d, courbe((x - 40, EY - 92), (x, EY - 116), (x + 40, EY - 92)))


def yeux_rire(d):             # fermés en « ∩ », grands
    for x in EX: trait(d, arc(x, EY + 34, 62, 56, 198, 342), round(24 * K))

def yeux_fermes(d):           # fermés en « ∪ », paisibles (la mère)
    for x in EX: trait(d, arc(x, EY - 22, 60, 44, 18, 162), round(20 * K))

def yeux_inquiet(d):          # sourcils relevés au milieu, yeux mi-clos
    for i, x in enumerate(EX):
        s = 1 if i == 0 else -1
        trait(d, [(x - 62 * s, EY - 48), (x + 54 * s, EY - 96)], round(22 * K))
        ovale(d, x, EY + 16, OW, OH - 22)
        d.rectangle([P(x - 50, EY - 40), P(x + 50, EY + 2)], fill=(0, 0, 0, 0))

def yeux_peur(d):             # grands ovales noirs, reflet blanc, sourcils relevés
    for i, x in enumerate(EX):
        s = 1 if i == 0 else -1
        ovale(d, x, EY + 6, OW + 10, OH + 12)
        ovale(d, x - 12, EY - 22, 13, 16, fill=(255, 255, 255, 255))
        trait(d, [(x - 52 * s, EY - 84), (x + 46 * s, EY - 108)], round(20 * K))

def yeux_colere(d):
    for x in EX: ovale(d, x, EY + 22, OW + 6, OH - 12)
    for i, x in enumerate(EX):
        s = 1 if i == 0 else -1
        trait(d, [(x - 62 * s, EY - 80), (x + 52 * s, EY - 40)], round(24 * K))

def yeux_coeur(d):            # cœurs roses cerclés de noir
    for x in EX:
        pts = []
        for i in range(80):
            t = 2 * math.pi * i / 80
            hx = 16 * math.sin(t) ** 3
            hy = -(13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t))
            pts.append(P(x + hx * 4.4, EY + hy * 4.4))
        d.polygon(pts, fill=(255, 92, 178, 255), outline=NOIR, width=round(10 * K))


def yeux_un(d):               # blasé : un seul œil (l'autre sous les cheveux), sourcil en biais
    ovale(d, EX[1], EY + 8, OW + 4, OH - 4)
    trait(d, [(EX[1] - 60, EY - 50), (EX[1] + 58, EY - 80)], round(22 * K))

def yeux_un_g(d):             # un seul œil, côté gauche de l'image (quand la mèche cache l'autre côté)
    ovale(d, EX[0], EY + 8, OW + 4, OH - 4)
    trait(d, [(EX[0] - 58, EY - 80), (EX[0] + 60, EY - 50)], round(22 * K))


def yeux_un_g_rire(d):        # un seul œil qui rit, côté gauche
    trait(d, arc(EX[0], EY + 34, 62, 56, 198, 342), round(24 * K))


def yeux_un_g_surpris(d):     # un seul œil grand ouvert, côté gauche
    ovale(d, EX[0], EY + 4, OW + 10, OH + 12)
    ovale(d, EX[0] - 12, EY - 24, 13, 16, fill=(255, 255, 255, 255))


def yeux_un_g_colere(d):
    ovale(d, EX[0], EY + 22, OW + 6, OH - 12)
    trait(d, [(EX[0] - 62, EY - 70), (EX[0] + 52, EY - 34)], round(24 * K))


# ---------------------------------------------------------------- bouches
MY = 352


def bouche_dents(d):          # grand sourire plein de dents carrées (Shanks)
    haut = courbe((66, MY - 56), (256, MY - 22), (446, MY - 56))
    bas = courbe((446, MY - 56), (256, MY + 160), (66, MY - 56))
    forme = [P(*p) for p in haut + bas[1:]]
    d.polygon(forme, fill=(255, 255, 255, 255))
    # dents : lignes verticales et une ligne médiane
    mil = courbe((80, MY + 4), (256, MY + 44), (432, MY + 4))
    d.line([P(*p) for p in mil], fill=NOIR, width=round(8 * K), joint="curve")
    for x in range(100, 430, 38):
        d.line([P(x, MY - 60), P(x, MY + 150)], fill=NOIR, width=round(7 * K))
    # retirer ce qui déborde de la forme : on redessine l'extérieur en transparent
    masque = Image.new("L", (S, S), 0)
    ImageDraw.Draw(masque).polygon(forme, fill=255)
    return masque, forme


def bouche_pointues(d):       # croissant aux dents pointues (Crocodile, 59 s)
    haut = courbe((72, MY - 50), (256, MY - 10), (440, MY - 50))
    bas = courbe((440, MY - 50), (256, MY + 140), (72, MY - 50))
    forme = [P(*p) for p in haut + bas[1:]]
    d.polygon(forme, fill=(255, 255, 255, 255))
    n = 7
    for i in range(n):
        u0, u1 = i / n, (i + 1) / n
        a = haut[round(u0 * 40)]; b = haut[round(u1 * 40)]
        m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 66 - abs(i - 3) * 8)
        d.line([P(*a), P(*m), P(*b)], fill=NOIR, width=round(7 * K))
    masque = Image.new("L", (S, S), 0)
    ImageDraw.Draw(masque).polygon(forme, fill=255)
    return masque, forme


def bouche_smirk(d):          # sourire en coin épais (Crocodile, 62 s)
    trait(d, courbe((160, MY + 16), (300, MY + 84), (400, MY - 46)), round(22 * K))


def bouche_sourire(d):
    trait(d, courbe((112, MY - 24), (256, MY + 110), (400, MY - 24)), round(20 * K))


def bouche_ligne(d):
    trait(d, [(176, MY + 10), (336, MY + 10)], round(18 * K))


def bouche_inquiet(d):        # ligne ondulée (81 s)
    pts = [(150 + i * 5, MY + 14 + 16 * math.sin(i / 40 * 2.4 * math.pi)) for i in range(41)]
    trait(d, pts, round(16 * K))


def bouche_moue(d):           # petit crochet boudeur (104 s)
    trait(d, courbe((200, MY + 20), (250, MY - 26), (318, MY + 14)), round(18 * K))


def bouche_o(d):
    ovale(d, 256, MY + 10, 30, 40)


def bouche_cri(d):            # bouche rouge grande ouverte (112 s)
    ovale(d, 256, MY + 20, 92, 70, fill=(196, 28, 28, 255))
    ovale(d, 256, MY + 30, 72, 48, fill=(255, 64, 46, 255))
    ovale(d, 256, MY + 64, 42, 16, fill=(255, 140, 120, 255))


def bouche_grand_o(d):
    ovale(d, 256, MY + 24, 64, 82)
    ovale(d, 256, MY + 70, 38, 22, fill=(230, 80, 90, 255))


# ---------------------------------------------------------------- extras (3ᵉ couche)
def extra_cicatrice(d):       # cicatrice recousue rouge en travers du visage (Crocodile)
    rouge = (196, 40, 30, 255)
    pts = [P(*p) for p in courbe((0, 268), (256, 262), (512, 272))]
    d.line(pts, fill=rouge, width=round(12 * K))
    for x in range(30, 500, 38):
        d.line([P(x, 246), P(x + 4, 290)], fill=rouge, width=round(8 * K))


def extra_sueur(d):
    x, y = 400, 120
    d.polygon([P(x, y - 46), P(x - 22, y + 4), P(x + 22, y + 4)], fill=(150, 210, 255, 255))
    ovale(d, x, y + 8, 22, 22, fill=(150, 210, 255, 255))
    ovale(d, x - 7, y + 2, 6, 8, fill=(255, 255, 255, 255))


def extra_luffy(d):           # petite cicatrice recousue sous l'œil gauche
    brun = (120, 50, 40, 255)
    d.line([P(306, 280), P(384, 280)], fill=brun, width=round(9 * K))
    for x in (322, 344, 366):
        d.line([P(x, 264), P(x, 296)], fill=brun, width=round(7 * K))


# extras « Dans mon monde » épisode 2 (23/11/2026) : moustaches de renard du héros (3 traits par joue), cernes noirs du
# garçon au sable, larmes, yeux rouges à pupille fendue du renard
def _moustaches(d, w):
    for i, y in enumerate((262, 284, 306)):
        dy = (i - 1) * 10
        d.line([P(30, y + dy), P(92, y)], fill=NOIR, width=round(w * K))
        d.line([P(420, y), P(482, y + dy)], fill=NOIR, width=round(w * K))


def _larmes(d):
    bleu = (120, 200, 255, 235)
    for x in EX:
        d.line([P(x, EY + 60), P(x - 4, EY + 120), P(x + 2, EY + 170)], fill=bleu, width=round(18 * K))
        ovale(d, x + 2, EY + 178, 15, 18, fill=bleu)


def extra_moustaches(d):
    _moustaches(d, 9)


def extra_moustaches_fortes(d):   # mode renard : traits épais
    _moustaches(d, 17)


def extra_moustaches_larmes(d):
    _moustaches(d, 9); _larmes(d)


def extra_larmes(d):
    _larmes(d)


def extra_cernes(d):              # garçon au sable : épais cernes noirs autour des yeux
    for x in EX:
        d.ellipse([P(x - OW - 40, EY - OH - 38), P(x + OW + 40, EY + OH + 38)], outline=NOIR, width=round(22 * K))


def yeux_renard(d):               # yeux rouges à pupille fendue (le renard se réveille)
    for x in EX:
        ovale(d, x, EY, OW + 6, OH, fill=(225, 30, 25, 255), outline=NOIR, width=W)
        d.polygon([P(x, EY - OH + 12), P(x - 10, EY), P(x, EY + OH - 12), P(x + 10, EY)], fill=NOIR)


# extras « Dans mon monde » épisode 3 (25/11/2026, sabres) : balafre verticale sur l'œil gauche de l'image (coupée au
# niveau de l'œil, qui est sur une autre couche), yeux jaunes cerclés de rouge du côté obscur
def extra_balafre(d):
    rose = (178, 70, 70, 255)
    x = EX[0]
    d.line([P(x - 14, EY - 128), P(x - 4, EY - OH - 10)], fill=rose, width=round(9 * K))
    d.line([P(x + 6, EY + OH + 10), P(x + 18, EY + 150)], fill=rose, width=round(9 * K))


def _sith(d, dy, ry):
    for x in EX:
        ovale(d, x, EY + dy, OW + 6, ry, fill=(255, 210, 40, 255), outline=(205, 45, 20, 255), width=round(10 * K))
        ovale(d, x, EY + dy, 11, max(14, ry - 34), fill=NOIR)


def yeux_sith(d):                 # yeux jaunes cerclés de rouge, petite pupille
    _sith(d, 0, OH)


def yeux_sith_colere(d):          # yeux jaunes plissés, sourcils froncés
    _sith(d, 22, OH - 12)
    trait(d, [(EX[0] - 52, EY - 52), (EX[0] + 44, EY - 18)], round(20 * K))
    trait(d, [(EX[1] + 52, EY - 52), (EX[1] - 44, EY - 18)], round(20 * K))


# ---------------------------------------------------------------- écriture
for nom, f in list(globals().items()):
    if not callable(f) or not nom.startswith(("yeux_", "bouche_", "extra_")):
        continue
    im, d = neuf()
    r = f(d)
    if isinstance(r, tuple):   # bouches pleines : couper au contour puis cerner de noir
        masque, forme = r
        vide = Image.new("RGBA", (S, S), (0, 0, 0, 0))
        im = Image.composite(im, vide, masque)
        d = ImageDraw.Draw(im)
        d.line(forme + [forme[0]], fill=NOIR, width=W, joint="curve")
    pre, reste = nom.split("_", 1)
    sauve(im, f"{pre}_op_{reste}")

# planche d'aperçu : têtes couleur peau et bleue
COMBOS = [("sourcil", "smirk", "cicatrice"), ("normal", "pointues", "cicatrice"), ("un", "moue", "cicatrice"), ("rire", "dents", None),
          ("peur", "grand_o", None), ("coeur", "sourire", None), ("inquiet", "inquiet", "sueur"), ("fermes", "cri", "sueur"),
          ("un", "ligne", None), ("surpris", "grand_o", None), ("colere", "pointues", None), ("normal", "sourire", "luffy"),
          ("malin", "smirk", None), ("rire", "sourire", "luffy")]
T = 220
pl = Image.new("RGB", (T * 7, T * 2), (40, 40, 40))
for i, (y, b, e) in enumerate(COMBOS):
    peau = (40, 110, 220, 255) if i in (4, 5, 6, 8) else (246, 214, 170, 255)
    tete = Image.new("RGBA", (512, 512), peau)
    for n in (f"yeux_op_{y}", f"bouche_op_{b}") + ((f"extra_op_{e}",) if e else ()):
        tete.alpha_composite(Image.open(os.path.join(OUT, n + ".png")))
    pl.paste(tete.convert("RGB").resize((T - 6, T - 6)), (T * (i % 7) + 3, T * (i // 7) + 3))
pl.save(os.path.join(OUT, "_planche.jpg"), quality=90)
print(len([f for f in os.listdir(OUT) if f.endswith(".png")]), "calques dans", OUT)
