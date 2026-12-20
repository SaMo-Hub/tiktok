"""Visages « simples » v7 (22/11/2026, demande de Sacha : yeux et bouche plus gros) : les calques v6 agrandis
autour du centre du visage (traits épaissis d'autant), mêmes noms de calques (s_*).
Les yeux sont descendus et la bouche remontée (DY_YEUX, DY_BOUCHE) pour un visage plus ramassé.
python3 outils/visages7.py visages/v6 visages/v7 [facteur=1.45]"""
from PIL import Image
import os, sys

SRC, OUT = sys.argv[1], sys.argv[2]
K = float(sys.argv[3]) if len(sys.argv) > 3 else 1.45
CX, CY = 256, 272                       # centre du visage (entre les yeux à 228 et la bouche à 322)
DY_YEUX, DY_BOUCHE = 12, -30            # yeux plus bas, bouche plus haute (en px, après agrandissement)
os.makedirs(OUT, exist_ok=True)
for f in sorted(os.listdir(SRC)):
    if not (f.startswith(("yeux_s_", "bouche_s_")) and f.endswith(".png")): continue
    im = Image.open(os.path.join(SRC, f)).convert("RGBA")
    g = im.resize((round(512 * K), round(512 * K)), Image.LANCZOS)
    x0, y0 = round(CX * K - CX), round(CY * K - CY)
    dy = DY_YEUX if f.startswith("yeux_") else DY_BOUCHE
    g.crop((x0, y0 - dy, x0 + 512, y0 - dy + 512)).save(os.path.join(OUT, f))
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
print(len([f for f in os.listdir(OUT) if f.endswith(".png")]), "calques dans", OUT, "facteur", K)
