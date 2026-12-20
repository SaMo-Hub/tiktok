"""Visages en calques v4 (PNG 512×512 transparents) pour les têtes classiques de Roblox.
Corrige la v3 (outils/visages2.py) après comparaison avec la référence de l'étalon (20/11/2026) :
- yeux 1,3 à 1,4 fois plus gros et plus écartés (largeur d'un œil ≈ 20 % de la tête, comme la référence) ;
- bouche plus basse (plus près du menton) et un peu plus grande ;
- sourcils de colère intégrés au bord haut de l'œil (Léo) : ils restent visibles sous une frange.
Mêmes noms de calques que la v3 : Kit.calques ne change pas, seuls les identifiants changent."""
from PIL import Image, ImageDraw
import os, sys

OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
N, S = 512, 4
NOIR = (18, 16, 20, 255); BLANC = (255, 255, 255, 255); ROSE = (255, 110, 150, 255); JOUE = (255, 120, 130, 120)
VIDE = (0, 0, 0, 0)


class Toile:
    def __init__(self):
        self.im = Image.new("RGBA", (N * S, N * S), VIDE); self.d = ImageDraw.Draw(self.im)
    def sc(self, b): return [v * S for v in b]
    def ellipse(self, b, fill=None, outline=None, width=0): self.d.ellipse(self.sc(b), fill=fill, outline=outline, width=width * S)
    def arc(self, b, a0, a1, width, fill=NOIR): self.d.arc(self.sc(b), a0, a1, fill=fill, width=width * S)
    def chord(self, b, a0, a1, fill, outline=None, width=0): self.d.chord(self.sc(b), a0, a1, fill=fill, outline=outline, width=width * S)
    def poly(self, pts, fill): self.d.polygon([(x * S, y * S) for x, y in pts], fill=fill)
    def line(self, pts, width, fill=NOIR):
        self.d.line([v * S for p in pts for v in p], fill=fill, width=width * S)
        for x, y in (pts[0], pts[-1]): self.d.ellipse([(x - width / 2) * S, (y - width / 2) * S, (x + width / 2) * S, (y + width / 2) * S], fill=fill)
    def save(self, nom): self.im.resize((N, N), Image.LANCZOS).save(os.path.join(OUT, nom + ".png"))


G, D, YE = 186, 326, 200   # centres des yeux (gauche, droite) et hauteur
MY = 376                   # hauteur de la bouche
TRAIT = 13                 # épaisseur des traits noirs


def yeux_ovales_blancs(t, pupille=(0, 22), sourcil=True):
    """Rose : grands ovales blancs cerclés de noir, pupille noire en bas, petit sourcil arqué."""
    for cx in (G, D):
        t.ellipse([cx - 38, YE - 58, cx + 38, YE + 58], fill=BLANC, outline=NOIR, width=TRAIT)
        px, py = cx + pupille[0], YE + pupille[1] + 6
        t.ellipse([px - 15, py - 21, px + 15, py + 21], fill=NOIR)
        t.ellipse([px - 2, py - 15, px + 8, py - 5], fill=BLANC)
    if sourcil: t.arc([D - 40, YE - 104, D + 40, YE - 50], 205, 335, width=TRAIT)


def yeux_noirs_reflets(t, regard=0):
    """Peter : grands ovales noirs avec deux reflets blancs, le regard décalé de `regard` px."""
    for cx in (G, D):
        x = cx + regard
        t.ellipse([x - 42, YE - 56, x + 42, YE + 56], fill=NOIR)
        t.ellipse([x + 4, YE - 42, x + 32, YE - 12], fill=BLANC)
        t.ellipse([x - 22, YE + 16, x - 8, YE + 30], fill=BLANC)


def yeux_colere(t):
    """Léo : yeux blancs dont le bord haut est un épais sourcil en biais (vers le nez), petite pupille."""
    for cx, sgn in ((G, 1), (D, -1)):
        oeil = Toile()
        oeil.ellipse([cx - 50, YE - 42, cx + 50, YE + 44], fill=BLANC, outline=NOIR, width=TRAIT)
        oeil.ellipse([cx - 16 + 10 * sgn, YE - 2, cx + 16 + 10 * sgn, YE + 34], fill=NOIR)
        # tout ce qui est au-dessus de la ligne du sourcil est effacé
        haut_ext, haut_int = YE - 40, YE - 2          # extérieur haut, intérieur (côté nez) bas
        xa, xb = (cx - 60, cx + 60)
        ya, yb = (haut_ext, haut_int) if sgn > 0 else (haut_int, haut_ext)
        masque = Image.new("L", oeil.im.size, 255)
        ImageDraw.Draw(masque).polygon([(xa * S, ya * S), (xb * S, yb * S), (xb * S, 0), (xa * S, 0)], fill=0)
        oeil.im.putalpha(Image.composite(oeil.im.getchannel("A"), Image.new("L", oeil.im.size, 0), masque))
        t.im.alpha_composite(oeil.im)
        t.line([(xa + 6, ya - 2), (xb - 6, yb - 2)], width=24)


def yeux_clos(t, sourire=True):
    for cx in (G, D):
        if sourire: t.arc([cx - 40, YE - 30, cx + 40, YE + 36], 200, 340, width=TRAIT + 1)
        else: t.line([(cx - 38, YE + 6), (cx + 38, YE + 6)], width=TRAIT + 1)


def yeux_coeur(t):
    for cx in (G, D):
        r = 32
        t.ellipse([cx - 2 * r, YE - r - 12, cx, YE + r - 12], fill=ROSE)
        t.ellipse([cx, YE - r - 12, cx + 2 * r, YE + r - 12], fill=ROSE)
        t.poly([(cx - 2 * r + 4, YE + 2), (cx + 2 * r - 4, YE + 2), (cx, YE + 2 * r + 18)], fill=ROSE)
        t.ellipse([cx - 40, YE - 34, cx - 26, YE - 20], fill=BLANC)


def bouche(t, forme):
    c = 256
    if forme == "sourire":          # ◡ fermée
        t.arc([c - 56, MY - 54, c + 56, MY + 22], 25, 155, width=TRAIT + 1)
    elif forme == "ouverte":        # D ouverte, dents en haut
        t.chord([c - 56, MY - 44, c + 56, MY + 46], 0, 180, fill=NOIR)
        t.chord([c - 38, MY - 24, c + 38, MY + 8], 0, 180, fill=BLANC)
        t.ellipse([c - 22, MY + 20, c + 22, MY + 40], fill=(230, 90, 110, 255))
    elif forme == "o":
        t.ellipse([c - 26, MY - 26, c + 26, MY + 34], fill=NOIR)
    elif forme == "mi":             # entrouverte
        t.chord([c - 40, MY - 24, c + 40, MY + 26], 0, 180, fill=NOIR)
    elif forme == "inquiete":       # ∩ petite
        t.arc([c - 34, MY - 6, c + 34, MY + 54], 200, 340, width=TRAIT + 1)
    elif forme == "inquiete_o":
        t.ellipse([c - 20, MY - 6, c + 20, MY + 40], fill=NOIR)
    elif forme == "colere":         # grande bouche ouverte, dents en haut (« D » couché, comme la référence)
        t.ellipse([c - 60, MY - 50, c + 60, MY + 52], fill=BLANC, outline=NOIR, width=TRAIT + 2)
        t.chord([c - 46, MY - 4, c + 46, MY + 40], 0, 180, fill=NOIR)
    elif forme == "colere_mi":
        t.ellipse([c - 50, MY - 34, c + 50, MY + 40], fill=BLANC, outline=NOIR, width=TRAIT + 2)
        t.chord([c - 36, MY + 2, c + 36, MY + 28], 0, 180, fill=NOIR)
    elif forme == "grand_sourire":
        t.chord([c - 66, MY - 54, c + 66, MY + 54], 0, 180, fill=NOIR)
        t.chord([c - 34, MY + 8, c + 34, MY + 48], 180, 360, fill=(230, 90, 110, 255))


YEUX = {
    "yeux_rose": lambda t: yeux_ovales_blancs(t),
    "yeux_rose_cote": lambda t: yeux_ovales_blancs(t, pupille=(14, 18)),
    "yeux_peter": lambda t: yeux_noirs_reflets(t),
    "yeux_peter_cote": lambda t: yeux_noirs_reflets(t, regard=18),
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
for cx in (140, 372): t.ellipse([cx - 46, 290, cx + 46, 324], fill=JOUE)
t.save("joues")
print("ok", len(YEUX) + len(BOUCHES) + 1)
