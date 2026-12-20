"""Planche « rig » : référence The Black Orb (out/t4/ref/rig/) à gauche, nos poses (vidéo TestRig) à droite.
Usage : python3 outils/rig_vs_ref.py (après le rendu de out/t4/rig/poses.mp4, images extraites dans out/t4/rig/v/)."""
import glob
from PIL import Image, ImageDraw, ImageFont
R, D = "out/t4/ref/rig", "out/t4/rig/v"
SEQ = ["garde", "coupDePoing", "lancerSort", "marcher", "courir", "pointer", "poingLeve", "penseur", "brasCroises", "rire", "epuise", "aGenoux", "unGenou", "assis", "chuteArriere"]
ims = sorted(glob.glob(f"{D}/element-*.jpeg"))
# (référence, recadrage x0 y0 x1 y1 dans 1080 x 1920, pose, [(décalage en images dans la pose, personnage)…], légende)
LIGNES = [
    ("r09-torsion-coup.jpg", (100, 900, 1000, 1920), "coupDePoing", [(12, 0), (52, 2), (85, 4)], "torsion de la taille (coup)"),
    ("r12-combat.jpg", (200, 500, 1080, 1500), "lancerSort", [(20, 0), (52, 3), (80, 2)], "bras tendu, buste en avant"),
    ("r02-penche-course.jpg", (300, 600, 1080, 1500), "courir", [(20, 0), (52, 2), (80, 3)], "course, buste penché"),
    ("r08-a-genoux.jpg", (0, 700, 800, 1300), "unGenou", [(20, 3), (52, 3), (80, 1)], "un genou à terre"),
    ("r01-roule-accroupi.jpg", (150, 600, 900, 1500), "epuise", [(20, 0), (52, 2), (80, 1)], "penché, mains vers les genoux"),
    ("r05-chute.jpg", (300, 500, 1080, 1500), "chuteArriere", [(14, 1), (17, 3), (22, 0)], "chute en arrière, tête"),
    ("r11-au-sol2.jpg", (100, 900, 1000, 1800), "chuteArriere", [(28, 0), (34, 2), (40, 4)], "au sol"),
    ("r15-chute-genou.jpg", (250, 850, 1050, 1550), "poingLeve", [(20, 2), (52, 0), (80, 3)], "bras levé"),
]
H = 420
try: F = ImageFont.truetype("public/Outfit-Black.ttf", 28)
except Exception: F = ImageFont.load_default()
X = lambda k: int(960 + (k - 2) * 361)
lignes = []
for ref, box, nom, vues, leg in LIGNES:
    im = Image.open(f"{R}/{ref}").crop(box); im = im.resize((int(im.width * H / im.height), H))
    nous = []
    for off, k in vues:
        f = Image.open(ims[SEQ.index(nom) * 90 + off]); c = X(k)
        v = f.crop((c - 180, 320, c + 180, 780)); nous.append(v.resize((int(v.width * H / v.height), H)))
    l = Image.new("RGB", (im.width + 16 + sum(v.width for v in nous), H), "#111216"); x = 0
    for v in [im] + nous: l.paste(v, (x, 0)); x += v.width + (16 if v is im else 0)
    ImageDraw.Draw(l).text((im.width + 28, 10), f"{leg} — {nom}", fill="#ffffff", font=F); lignes.append(l)
W = max(l.width for l in lignes); out = Image.new("RGB", (W, sum(l.height + 8 for l in lignes)), "#111216"); y = 0
for l in lignes: out.paste(l, (0, y)); y += l.height + 8
out.save("out/t4/rig-vs-ref.jpg", quality=86)
print(out.size)
