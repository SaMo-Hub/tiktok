"""Visages « simples » v6 (22/11/2026), en calques PNG 512×512 transparents pour les têtes classiques de Roblox.
Demande de Sacha : les visages les plus simples possible, comme craftee_films et la plupart des vidéos Roblox de sa
collection (relevés du 22/11) : deux ovales noirs pleins sans reflet, un trait fin, un sourcil seulement quand
l'expression le demande, une petite bouche. C'est l'allure des visages classiques de Roblox, dessinée par nous
(aucun visage du catalogue n'est recopié). Calques : yeux_s_* et bouche_s_* (Kit.CALQUES, préfixe « s_ »).
python3 outils/visages6.py visages/v6"""
from PIL import Image, ImageDraw
import math, os, sys

OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
N, S = 512, 4
NOIR = (20, 20, 22, 255); BLANC = (250, 250, 250, 255); BLEU = (120, 190, 255, 235); VIDE = (0, 0, 0, 0)
GX, DX, YE = 256 - 54, 256 + 54, 228      # centres des yeux
RX, RY = 15, 27                          # demi-axes d'un œil
MY = 322                                 # centre de la bouche
T = 8                                    # épaisseur du trait


def arc(cx, cy, rx, ry, a0, a1, n=60):
    return [(cx + rx * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cy + ry * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]


class Toile:
    def __init__(self):
        self.im = Image.new("RGBA", (N * S, N * S), VIDE); self.d = ImageDraw.Draw(self.im)
    def _s(self, pts): return [(x * S, y * S) for x, y in pts]
    def trait(self, pts, w=T, fill=NOIR):
        p = self._s(pts); self.d.line(p, fill=fill, width=int(w * S), joint="curve"); r = w * S / 2
        for x, y in (p[0], p[-1]): self.d.ellipse([x - r, y - r, x + r, y + r], fill=fill)
    def plein(self, pts, fill=NOIR): self.d.polygon(self._s(pts), fill=fill)
    def ovale(self, cx, cy, rx, ry, fill=NOIR): self.d.ellipse([(cx - rx) * S, (cy - ry) * S, (cx + rx) * S, (cy + ry) * S], fill=fill)
    def gomme(self, x0, y0, x1, y1): self.d.rectangle([x0 * S, y0 * S, x1 * S, y1 * S], fill=VIDE)
    def save(self, nom): self.im.resize((N, N), Image.LANCZOS).save(os.path.join(OUT, nom + ".png"))


def yeux(t, rx=RX, ry=RY, dx=0, dy=0):
    for cx in (GX, DX): t.ovale(cx + dx, YE + dy, rx, ry)


def sourcils(t, g, d):
    """g, d : (dy_intérieur, dy_extérieur) en px ; le sourcil fait 40 px de large, 44 px au-dessus du centre de l'œil."""
    for cx, (di, de), sens in ((GX, g, 1), (DX, d, -1)):
        xi, xe = cx + sens * 20, cx - sens * 20
        t.trait([(xe, YE - 46 + de), (xi, YE - 46 + di)])


def calque(nom, f):
    t = Toile(); f(t); t.save(nom)


# ---------- yeux ----------
calque("yeux_s_normal", lambda t: yeux(t))
calque("yeux_s_cligne", lambda t: [t.trait([(cx - 16, YE + 4), (cx + 16, YE + 4)]) for cx in (GX, DX)])
calque("yeux_s_fermes", lambda t: [t.trait(arc(cx, YE + 8, 17, 14, 200, 340)) for cx in (GX, DX)])         # ∩ (rire)
calque("yeux_s_colere", lambda t: (yeux(t, dy=4), sourcils(t, (10, -8), (10, -8))))
calque("yeux_s_triste", lambda t: (yeux(t, dy=4), sourcils(t, (-8, 8), (-8, 8))))
calque("yeux_s_sceptique", lambda t: (yeux(t), t.trait(arc(GX, YE - 40, 22, 12, 200, 340)), t.trait([(DX - 20, YE - 34), (DX + 20, YE - 34)])))
calque("yeux_s_surpris", lambda t: (yeux(t, rx=18, ry=32), t.trait(arc(GX, YE - 44, 20, 10, 200, 340)), t.trait(arc(DX, YE - 44, 20, 10, 200, 340))))


def blase(t, dx=0):
    yeux(t, dx=dx)
    for cx in (GX, DX):
        t.gomme(cx - 30, YE - 40, cx + 30, YE - 6)          # paupière : on coupe le haut de l'œil
        t.trait([(cx - 19, YE - 6), (cx + 19, YE - 6)])


calque("yeux_s_blase", lambda t: blase(t))
calque("yeux_s_malin", lambda t: (blase(t, dx=7), t.trait([(GX - 20, YE - 30), (GX + 20, YE - 22)])))   # regard en coin, un sourcil
calque("yeux_s_peur", lambda t: (yeux(t, rx=11, ry=19), sourcils(t, (-10, 6), (-10, 6)),
                                 t.plein(arc(DX + 46, YE - 6, 9, 13, 0, 180) + [(DX + 46, YE - 32)], BLEU)))    # goutte de sueur
calque("yeux_s_pleure", lambda t: (yeux(t, dy=2), sourcils(t, (-8, 8), (-8, 8)),
                                   [t.trait([(cx + o, YE + 26), (cx + o, YE + 110)], w=10, fill=BLEU) for cx, o in ((GX, -4), (DX, 4))]))
calque("yeux_s_coeur", lambda t: [t.plein(arc(cx - 9, YE - 6, 11, 11, 150, 360) + arc(cx + 9, YE - 6, 11, 11, 180, 390) + [(cx, YE + 20)],
                                          (230, 40, 70, 255)) for cx in (GX, DX)])
calque("yeux_s_regard_droite", lambda t: yeux(t, dx=8))
calque("yeux_s_regard_gauche", lambda t: yeux(t, dx=-8))

# ---------- bouches ----------
calque("bouche_s_sourire", lambda t: t.trait(arc(256, MY - 24, 38, 26, 30, 150)))
calque("bouche_s_petit_sourire", lambda t: t.trait(arc(256, MY - 14, 22, 14, 35, 145)))
calque("bouche_s_ligne", lambda t: t.trait([(234, MY), (278, MY)]))
calque("bouche_s_triste", lambda t: t.trait(arc(256, MY + 22, 30, 20, 215, 325)))
calque("bouche_s_smirk", lambda t: t.trait([(232, MY + 2), (262, MY + 2)] + arc(262, MY - 12, 16, 14, 90, 0)[1:]))
calque("bouche_s_vague", lambda t: t.trait([(222 + i * 2, MY + 6 * math.sin(i * 0.38)) for i in range(35)]))


def ouverte(t, rx, ry, dents=False):
    t.ovale(256, MY + 2, rx, ry)
    if dents: t.d.rectangle([(256 - rx * 0.7) * S, (MY + 2 - ry * 0.85) * S, (256 + rx * 0.7) * S, (MY + 2 - ry * 0.45) * S], fill=BLANC)


calque("bouche_s_o", lambda t: ouverte(t, 10, 13))
calque("bouche_s_grand_o", lambda t: ouverte(t, 20, 26))
calque("bouche_s_mi", lambda t: ouverte(t, 16, 7))
calque("bouche_s_ouverte", lambda t: ouverte(t, 22, 13))
calque("bouche_s_rire", lambda t: (t.plein(arc(256, MY - 12, 42, 40, 0, 180)), t.d.rectangle([222 * S, (MY - 12) * S, 290 * S, (MY - 2) * S], fill=BLANC)))
calque("bouche_s_dents", lambda t: (t.d.rounded_rectangle([218 * S, (MY - 13) * S, 294 * S, (MY + 13) * S], radius=6 * S, fill=NOIR),
                                    t.d.rectangle([223 * S, (MY - 8) * S, 289 * S, (MY + 8) * S], fill=BLANC),
                                    t.trait([(223, MY), (289, MY)], w=3)))
print(len([f for f in os.listdir(OUT) if f.endswith(".png")]), "calques dans", OUT)

# planche de contrôle : quelques combinaisons sur une tête jaune
COMBOS = [("normal", "sourire"), ("normal", "ouverte"), ("fermes", "rire"), ("surpris", "grand_o"), ("colere", "dents"),
          ("triste", "triste"), ("sceptique", "smirk"), ("blase", "ligne"), ("malin", "smirk"), ("peur", "vague"),
          ("pleure", "triste"), ("coeur", "sourire"), ("cligne", "petit_sourire"), ("regard_droite", "o")]
P = Image.new("RGB", (256 * 7, 256 * 2), (40, 40, 40))
for i, (y, b) in enumerate(COMBOS):
    tete = Image.new("RGBA", (512, 512), (245, 205, 60, 255))
    for nom in (f"yeux_s_{y}", f"bouche_s_{b}"):
        tete.alpha_composite(Image.open(os.path.join(OUT, nom + ".png")))
    P.paste(tete.convert("RGB").resize((250, 250)), (256 * (i % 7) + 3, 256 * (i // 7) + 3))
P.save(os.path.join(OUT, "_planche.jpg"), quality=90)
