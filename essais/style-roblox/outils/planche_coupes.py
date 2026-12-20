"""Planche des coupes lisses et texturées (16/12/2026) : une ligne par coupe, 4 angles (face, trois quarts, profil, dos).
Rendu d'abord : ../../node_modules/.bin/remotion render src/index.ts TestCoupes out/t4/coupes --sequence --image-format=jpeg --concurrency=1
puis : python3 outils/planche_coupes.py → out/t4/coupes.jpg"""
import glob, os
from PIL import Image, ImageDraw, ImageFont
ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NOMS = ["raieCote — raie sur le côté", "raieMilieu — raie au milieu (middle part)", "miLongs — mi-longs tombants", "bol — au bol, frange droite",
        "afroCourt — afro court arrondi", "fonduTexture — courte texturée en fondu", "longsLisses — longs lisses détachés", "couettes — deux couettes basses",
        "carreFrange — carré court à frange"]
im = sorted(glob.glob(os.path.join(ICI, "out/t4/coupes/*.jpeg")))
# ligne « avant » de miLongs (rendu du 16/12/2026 gardé dans out/t4/coupes-avant/), placée juste au-dessus de la version actuelle
avant = sorted(glob.glob(os.path.join(ICI, "out/t4/coupes-avant/*.jpeg")))
LIGNES = [(n, im[i * 4:i * 4 + 4]) for i, n in enumerate(NOMS)]
if len(avant) == 4:
    j = next(i for i, (n, _) in enumerate(LIGNES) if n.startswith("miLongs"))
    LIGNES.insert(j, ("miLongs (avant) — version précédente", avant))
    LIGNES[j + 1] = ("miLongs (après) — bas net, pointes en ogive", LIGNES[j + 1][1])
C, LAB = 300, 330
S = Image.new("RGB", (LAB + 4 * C, len(LIGNES) * C), (24, 25, 30))
d = ImageDraw.Draw(S)
f = ImageFont.truetype(os.path.join(ICI, "public/Outfit-Black.ttf"), 24)
for i, (nom, imgs) in enumerate(LIGNES):
    a, b = nom.split(" — ")
    d.text((16, i * C + 120), a, font=f, fill=(245, 240, 230)); d.text((16, i * C + 156), b, font=f, fill=(180, 176, 190))
    for k in range(4):
        S.paste(Image.open(imgs[k]).crop((140, 120, 940, 920)).resize((C, C)), (LAB + k * C, i * C))
S.save(os.path.join(ICI, "out/t4/coupes.jpg"), quality=88)
print("out/t4/coupes.jpg")
