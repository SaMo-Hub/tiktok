"""Dessine nos visages d'expression (PNG 512×512, fond transparent) pour les têtes cubiques dans Roblox.
Style : grands yeux noirs ovales avec reflet, sourcils épais, bouche simple, rougeurs. Dessin original."""
from PIL import Image, ImageDraw
import math, os, sys
OUT = sys.argv[1]
N = 512; S = 4  # suréchantillonnage pour des bords lisses
NOIR = (25, 22, 28, 255); BLANC = (255, 255, 255, 255); ROSE = (255, 110, 120, 140); LARME = (110, 190, 255, 230)

def oeil(d, cx, cy, w=46, h=70, ferme=False, regard=(0, 0)):
    if ferme:
        d.arc([cx - w, cy - 30, cx + w, cy + 40], 200, 340, fill=NOIR, width=18); return
    d.ellipse([cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2], fill=NOIR)
    rx, ry = cx + 9 + regard[0], cy - h / 4 + regard[1]
    d.ellipse([rx - 11, ry - 11, rx + 11, ry + 11], fill=BLANC)

def sourcil(d, cx, cy, angle, long=70, ep=16):
    a = math.radians(angle); dx, dy = math.cos(a) * long / 2, math.sin(a) * long / 2
    d.line([cx - dx, cy - dy, cx + dx, cy + dy], fill=NOIR, width=ep)
    for x, y in ((cx - dx, cy - dy), (cx + dx, cy + dy)): d.ellipse([x - ep / 2, y - ep / 2, x + ep / 2, y + ep / 2], fill=NOIR)

def rougeurs(d):
    for cx in (150, 362): d.ellipse([cx - 48, 300, cx + 48, 334], fill=ROSE)

def visage(nom):
    im = Image.new("RGBA", (N * S, N * S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.scale = None
    def sc(v): return [x * S for x in v]
    class D:  # dessine en coordonnées 512
        def ellipse(s, b, **k): d.ellipse(sc(b), **k)
        def line(s, b, width=1, **k): d.line(sc(b), width=width * S, **k)
        def arc(s, b, a0, a1, width=1, **k): d.arc(sc(b), a0, a1, width=width * S, **k)
        def polygon(s, pts, **k): d.polygon([(x * S, y * S) for x, y in pts], **k)
        def chord(s, b, a0, a1, **k): d.chord(sc(b), a0, a1, **k)
    g = D()
    L, R, Y = 178, 334, 230
    if nom == "neutre":
        oeil(g, L, Y); oeil(g, R, Y); sourcil(g, L, 160, 0); sourcil(g, R, 160, 0)
        g.line([226, 352, 286, 352], width=14, fill=NOIR)
    elif nom == "sourire":
        oeil(g, L, Y); oeil(g, R, Y); sourcil(g, L, 156, -6); sourcil(g, R, 156, 6)
        g.arc([186, 270, 326, 380], 20, 160, width=16, fill=NOIR)
    elif nom == "fier":
        oeil(g, L, Y + 6, h=50); oeil(g, R, Y + 6, h=50); sourcil(g, L, 168, 10); sourcil(g, R, 168, -10)
        g.arc([210, 300, 330, 380], 10, 120, width=15, fill=NOIR)
    elif nom == "surpris":
        oeil(g, L, Y - 6, w=56, h=90); oeil(g, R, Y - 6, w=56, h=90); sourcil(g, L, 136, -14); sourcil(g, R, 136, 14)
        g.ellipse([228, 318, 284, 392], fill=NOIR)
    elif nom == "gene":
        oeil(g, L, Y + 8, h=46, regard=(-14, 4)); oeil(g, R, Y + 8, h=46, regard=(-14, 4)); sourcil(g, L, 168, 12); sourcil(g, R, 168, -12)
        rougeurs(g)
        pts = [(214 + i * 6, 352 + 10 * math.sin(i * 0.9)) for i in range(15)]
        for a, b in zip(pts, pts[1:]): g.line([*a, *b], width=12, fill=NOIR)
    elif nom == "amoureux":
        for cx in (L, R):
            g.polygon([(cx, Y + 40), (cx - 46, Y - 4), (cx - 34, Y - 34), (cx, Y - 18), (cx + 34, Y - 34), (cx + 46, Y - 4)], fill=(235, 50, 80, 255))
        rougeurs(g); g.arc([196, 280, 316, 370], 20, 160, width=14, fill=NOIR)
    elif nom == "rire":
        oeil(g, L, Y, ferme=True); oeil(g, R, Y, ferme=True); sourcil(g, L, 150, -8); sourcil(g, R, 150, 8)
        g.chord([176, 250, 336, 400], 0, 180, fill=NOIR)
        g.chord([212, 330, 300, 396], 0, 180, fill=(230, 90, 100, 255))
    elif nom == "colere":
        oeil(g, L, Y + 10, h=52); oeil(g, R, Y + 10, h=52); sourcil(g, L, 172, 22, ep=20); sourcil(g, R, 172, -22, ep=20)
        g.arc([196, 340, 316, 420], 200, 340, width=15, fill=NOIR)
    elif nom == "triste":
        oeil(g, L, Y + 6); oeil(g, R, Y + 6); sourcil(g, L, 156, -18); sourcil(g, R, 156, 18)
        g.arc([206, 340, 306, 410], 200, 340, width=14, fill=NOIR)
        g.ellipse([L - 18, 272, L + 4, 314], fill=LARME)
    elif nom == "malin":
        oeil(g, L, Y + 6, h=44); oeil(g, R, Y + 2, h=56); sourcil(g, L, 164, 8); sourcil(g, R, 150, -14)
        g.arc([226, 300, 336, 370], 10, 120, width=15, fill=NOIR)
    im = im.resize((N, N), Image.LANCZOS)
    # agrandit les traits : on garde le carré central (352 px autour du centre des traits) ramené à 512
    im = im.crop((80, 96, 432, 448)).resize((N, N), Image.LANCZOS)
    im.save(os.path.join(OUT, f"{nom}.png"))

for n in ["neutre", "sourire", "fier", "surpris", "gene", "amoureux", "rire", "colere", "triste", "malin"]: visage(n)
print("ok")
