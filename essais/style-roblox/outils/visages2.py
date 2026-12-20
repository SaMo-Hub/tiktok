"""Visages en calques (PNG 512×512 transparents) pour les têtes classiques de Roblox :
yeux et bouche sont des images séparées, posées l'une sur l'autre (deux Decal sur la face avant),
pour animer la bouche (synchro labiale) et les clignements indépendamment.
Style étalon : traits noirs épais, yeux ovales, reflets blancs (vidéos Roblox analysées le 20/11/2026)."""
from PIL import Image, ImageDraw
import math, os, sys

OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
N, S = 512, 4
NOIR = (18, 16, 20, 255); BLANC = (255, 255, 255, 255); ROSE = (255, 120, 150, 255); JOUE = (255, 120, 130, 120)


class Toile:
    def __init__(self):
        self.im = Image.new("RGBA", (N * S, N * S), (0, 0, 0, 0)); self.d = ImageDraw.Draw(self.im)
    def sc(self, b): return [v * S for v in b]
    def ellipse(self, b, fill=None, outline=None, width=0): self.d.ellipse(self.sc(b), fill=fill, outline=outline, width=width * S)
    def arc(self, b, a0, a1, width, fill=NOIR): self.d.arc(self.sc(b), a0, a1, fill=fill, width=width * S)
    def chord(self, b, a0, a1, fill): self.d.chord(self.sc(b), a0, a1, fill=fill)
    def poly(self, pts, fill): self.d.polygon([(x * S, y * S) for x, y in pts], fill=fill)
    def line(self, pts, width, fill=NOIR):
        self.d.line([v * S for p in pts for v in p], fill=fill, width=width * S)
        for x, y in (pts[0], pts[-1]): self.d.ellipse([(x - width / 2) * S, (y - width / 2) * S, (x + width / 2) * S, (y + width / 2) * S], fill=fill)
    def save(self, nom): self.im.resize((N, N), Image.LANCZOS).save(os.path.join(OUT, nom + ".png"))


G, D, YE = 200, 312, 205  # centres des yeux (gauche, droite) et hauteur


def yeux_ovales_blancs(t, pupille=(0, 18), sourcil=True):
    """Rose : grands ovales blancs cerclés de noir, pupille noire en bas, sourcil arqué sur l'œil droit."""
    for cx in (G, D):
        t.ellipse([cx - 30, YE - 50, cx + 30, YE + 50], fill=BLANC, outline=NOIR, width=12)
        px, py = cx + pupille[0], YE + pupille[1] + 10
        t.ellipse([px - 11, py - 15, px + 11, py + 15], fill=NOIR)
    if sourcil: t.arc([D - 34, YE - 92, D + 34, YE - 40], 200, 340, width=11)


def yeux_noirs_reflets(t, regard=0):
    """Peter : grands ovales noirs avec deux reflets blancs, le regard décalé de `regard` px."""
    for cx in (G, D):
        x = cx + regard
        t.ellipse([x - 34, YE - 52, x + 34, YE + 52], fill=NOIR)
        t.ellipse([x + 2, YE - 38, x + 24, YE - 14], fill=BLANC)
        t.ellipse([x - 18, YE + 14, x - 6, YE + 26], fill=BLANC)


def yeux_colere(t):
    """Léo : yeux blancs coupés en biais par d'épais sourcils froncés, petite pupille."""
    for cx, sgn in ((G, 1), (D, -1)):
        t.ellipse([cx - 38, YE - 34, cx + 38, YE + 40], fill=BLANC, outline=NOIR, width=12)
        t.ellipse([cx - 13 - 6 * sgn, YE - 2, cx + 13 - 6 * sgn, YE + 30], fill=NOIR)
        # paupière en biais (masque) puis sourcil épais
        t.poly([(cx - 50, YE - 60), (cx + 50, YE - 60), (cx + 50 * sgn, YE - 60 + 40), (cx - 50 * sgn, YE - 60 + (70 if sgn > 0 else 0))], fill=(0, 0, 0, 0))
        t.line([(cx - 48, YE - 46 - 22 * sgn), (cx + 48, YE - 46 + 22 * sgn)], width=22)


def yeux_clos(t, sourire=True):
    for cx in (G, D):
        if sourire: t.arc([cx - 32, YE - 26, cx + 32, YE + 30], 200, 340, width=12)
        else: t.line([(cx - 30, YE + 4), (cx + 30, YE + 4)], width=12)


def yeux_coeur(t):
    for cx in (G, D):
        r = 26
        t.ellipse([cx - 2 * r, YE - r - 10, cx, YE + r - 10], fill=ROSE)
        t.ellipse([cx, YE - r - 10, cx + 2 * r, YE + r - 10], fill=ROSE)
        t.poly([(cx - 2 * r + 3, YE + 2), (cx + 2 * r - 3, YE + 2), (cx, YE + 2 * r + 14)], fill=ROSE)


MY = 345  # hauteur de la bouche


def bouche(t, forme):
    if forme == "sourire":          # ◡ fermée
        t.arc([206, MY - 46, 306, MY + 24], 25, 155, width=13)
    elif forme == "ouverte":        # D ouverte, dents en haut
        t.chord([206, MY - 40, 306, MY + 40], 0, 180, fill=NOIR)
        t.chord([222, MY - 22, 290, MY + 6], 0, 180, fill=BLANC)
        t.poly([(206, MY), (306, MY), (306, MY - 2), (206, MY - 2)], fill=NOIR)
    elif forme == "o":
        t.ellipse([234, MY - 24, 278, MY + 30], fill=NOIR)
    elif forme == "mi":             # entrouverte
        t.chord([220, MY - 22, 292, MY + 22], 0, 180, fill=NOIR)
    elif forme == "inquiete":       # ∩ petite
        t.arc([226, MY - 8, 286, MY + 50], 200, 340, width=13)
    elif forme == "inquiete_o":
        t.ellipse([238, MY - 8, 274, MY + 34], fill=NOIR)
    elif forme == "colere":         # grande bouche ouverte, dents blanches
        t.ellipse([200, MY - 52, 312, MY + 48], fill=BLANC, outline=NOIR, width=13)
        t.chord([214, MY - 6, 298, MY + 38], 0, 180, fill=NOIR)
    elif forme == "colere_mi":
        t.ellipse([210, MY - 34, 302, MY + 36], fill=BLANC, outline=NOIR, width=13)
        t.chord([224, MY - 2, 288, MY + 26], 0, 180, fill=NOIR)
    elif forme == "grand_sourire":
        t.chord([196, MY - 50, 316, MY + 50], 0, 180, fill=NOIR)
        t.chord([226, MY + 6, 286, MY + 44], 180, 360, fill=(230, 90, 110, 255))


YEUX = {
    "yeux_rose": lambda t: yeux_ovales_blancs(t),
    "yeux_rose_cote": lambda t: yeux_ovales_blancs(t, pupille=(12, 16)),
    "yeux_peter": lambda t: yeux_noirs_reflets(t),
    "yeux_peter_cote": lambda t: yeux_noirs_reflets(t, regard=16),
    "yeux_leo_colere": yeux_colere,
    "yeux_clos": lambda t: yeux_clos(t, False),
    "yeux_clos_rire": lambda t: yeux_clos(t, True),
    "yeux_coeur": yeux_coeur,
}
BOUCHES = ["sourire", "ouverte", "o", "mi", "inquiete", "inquiete_o", "colere", "colere_mi", "grand_sourire"]

for nom, f in YEUX.items():
    t = Toile(); f(t); t.save(nom)
for b in BOUCHES:
    t = Toile(); bouche(t, b); t.save("bouche_" + b)
t = Toile()
for cx in (150, 362): t.ellipse([cx - 44, 268, cx + 44, 300], fill=JOUE)
t.save("joues")
print("ok", len(YEUX) + len(BOUCHES) + 1)
