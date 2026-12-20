"""Planche avant / après des retouches de la troupe t4 (16/12/2026) : une ligne par défaut corrigé.
Avant = rendus gardés dans out/t4/retouches-avant/ (troupe, coupes) ; après = out/t4/troupe, out/t4/coupes, out/t4/retouches
(rendus FicheTroupe, TestCoupes, TestRetouches). Sortie : out/t4/retouches-troupe.jpg"""
import os
from PIL import Image, ImageDraw, ImageFont
ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A, P = os.path.join(ICI, "out/t4/retouches-avant"), os.path.join(ICI, "out/t4")
def im(base, d, i, w=2):
    for n in (f"element-{i:0{w}d}.jpeg", f"element-{i}.jpeg"):
        f = os.path.join(base, d, n)
        if os.path.exists(f): return Image.open(f).convert("RGB")
    raise FileNotFoundError(f"{base}/{d}/{i}")
PIED, TETE, BUSTE, LOIN = (230, 120, 850, 1000), (160, 0, 920, 760), (240, 100, 840, 700), (0, 300, 1080, 760)
# (titre, sous-titre, [(source avant, dossier, image, cadre)...], [(source après...)...])
L = [
    ("1. Gardes", "anneaux → mailles unies, spalières, brassard, genouillère", [(A, "troupe", i, PIED) for i in (32, 34, 36)], [(P, "troupe", i, PIED) for i in (32, 34, 36)]),
    ("2. La mère", "deux jambes → jupe longue, tablier, marche ±20°", [(A, "troupe", i, PIED) for i in (24, 26, 27)], [(P, "troupe", 24, PIED), (P, "troupe", 26, PIED), (P, "retouches", 0, PIED), (P, "retouches", 2, PIED)]),
    ("3. raieMilieu", "profil et dos propres", [(A, "coupes", i, BUSTE) for i in (4, 6, 7)], [(P, "coupes", i, BUSTE) for i in (4, 6, 7)]),
    ("4. miLongs", "bas net, pointes en ogive", [(A, "coupes", i, BUSTE) for i in (9, 10, 11)], [(P, "coupes", i, BUSTE) for i in (9, 10, 11)]),
    ("5. Zéphine / Milo", "foudre : améthyste, #5f1f78 contre, l'indigo #27247a", [(A, "troupe", 0, PIED), (A, "troupe", 16, PIED), (A, "troupe", 56, TETE)], [(P, "troupe", 0, PIED), (P, "troupe", 16, PIED), (P, "troupe", 56, TETE)]),
    ("6. La directrice", "chignon comblé (dos)", [(A, "troupe", i, TETE) for i in (70, 71)], [(P, "troupe", i, TETE) for i in (70, 71)]),
    ("7. Peaux foncées", "blanc des yeux, éclairci (têtes, transparentes)", [(A, "troupe", 77, TETE), (A, "troupe", 90, LOIN)], [(P, "troupe", 77, TETE), (P, "troupe", 90, LOIN)]),
]
H, LAB, GAP = 300, 300, 40
def vignette(s):
    b, d, i, c = s; x = im(b, d, i).crop(c); return x.resize((int(H * x.width / x.height), H))
lignes = [(t, st, [vignette(s) for s in av], [vignette(s) for s in ap]) for t, st, av, ap in L]
W = LAB + max(sum(v.width for v in av) + GAP + sum(v.width for v in ap) for _, _, av, ap in lignes) + 20
S = Image.new("RGB", (W, 60 + len(lignes) * (H + 10)), (24, 25, 30)); d = ImageDraw.Draw(S)
f = ImageFont.truetype(os.path.join(ICI, "public/Outfit-Black.ttf"), 26); f2 = ImageFont.truetype(os.path.join(ICI, "public/Outfit-Black.ttf"), 19)
d.text((16, 14), "Retouches de la troupe t4 (16/12/2026) — AVANT | APRÈS", font=f, fill=(245, 240, 230))
for k, (t, st, av, ap) in enumerate(lignes):
    y = 60 + k * (H + 10); d.text((16, y + 110), t, font=f, fill=(245, 240, 230)); d.multiline_text((16, y + 150), st.replace(", ", ",\n").replace(" → ", "\n→ "), font=f2, fill=(180, 176, 190))
    x = LAB
    for v in av: S.paste(v, (x, y)); x += v.width
    d.rectangle((x + GAP // 2 - 2, y, x + GAP // 2 + 2, y + H), fill=(230, 190, 60)); x += GAP
    for v in ap: S.paste(v, (x, y)); x += v.width
S.save(os.path.join(P, "retouches-troupe.jpg"), quality=88); print(os.path.join(P, "retouches-troupe.jpg"), S.size)
