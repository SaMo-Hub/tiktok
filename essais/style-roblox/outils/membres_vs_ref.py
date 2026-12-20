"""Planche « plis des membres » : référence The Black Orb (à gauche) / nos poses TestMembres (face, 3/4, profil).
Usage : python3 outils/membres_vs_ref.py  (après le rendu de TestMembres dans out/t4/membres/rendu)."""
from PIL import Image, ImageDraw, ImageFont
R, D = "out/t4/ref/membres", "out/t4/membres/rendu"
# pose -> (image de référence 720 x 1280, recadrage x0, y0, x1, y1) ou None
REFS = [("poing levé", ("ra-lumiere.jpg", 60, 360, 720, 1080)), ("bras croisés", None), ("course", ("rg-course.jpg", 200, 420, 720, 1000)),
        ("assis", ("rd-assis.jpg", 0, 500, 560, 1120)), ("main sur la hanche", None), ("garde", ("re-genou.jpg", 0, 420, 420, 860))]
H = 420
try: F = ImageFont.truetype("public/Outfit-Black.ttf", 30)
except Exception: F = ImageFont.load_default()
lignes = []
for p, (nom, ref) in enumerate(REFS):
    vues = [Image.open(f"{D}/element-{p * 3 + k:02d}.jpeg").crop((0, 90, 1620, 1000)) for k in range(3)]
    vues = [v.resize((int(v.width * H / v.height), H)) for v in vues]
    if ref:
        im = Image.open(f"{R}/{ref[0]}").crop(ref[1:]); im = im.resize((int(im.width * H / im.height), H))
    else:
        im = Image.new("RGB", (int(H * 0.9), H), "#2a2c33"); ImageDraw.Draw(im).text((20, H // 2 - 20), "pas de plan\ndans les 4 épisodes", fill="#9a9ca6", font=F)
    l = Image.new("RGB", (im.width + 12 + sum(v.width for v in vues), H), "#111216"); x = 0
    for v in [im] + vues: l.paste(v, (x, 0)); x += v.width + (12 if v is im else 0)
    ImageDraw.Draw(l).text((im.width + 24, 10), nom, fill="#ffffff", font=F); lignes.append(l)
W = max(l.width for l in lignes); out = Image.new("RGB", (W, sum(l.height + 8 for l in lignes)), "#111216"); y = 0
for l in lignes: out.paste(l, (0, y)); y += l.height + 8
out.save("out/t4/membres-vs-ref.jpg", quality=88)
g = [Image.open(f"{D}/element-{i}.jpeg").crop((360, 100, 1260, 1000)).resize((450, 450)) for i in range(18, 26)]
gp = Image.new("RGB", (450 * 4, 900), "#111216")
for i, im in enumerate(g): gp.paste(im, ((i % 4) * 450, (i // 4) * 450))
gp.save("out/t4/membres-gros-plans.jpg", quality=88)
