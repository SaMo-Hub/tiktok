"""Planche des seules corrections : out/t4/minuteur/corrections.jpg (/usr/bin/python3 outils/planche_corrections_minuteur.py)."""
import glob
from PIL import Image, ImageDraw, ImageFont

D = "out/t4/minuteur/"
L = 2400
F = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Bold.ttf", 26)
brut = lambda k: [Image.open(p).convert("RGB") for p in sorted(glob.glob(D + f"brut-{k}/*.jpeg"), key=lambda p: int("".join(c for c in p.split("/")[-1] if c.isdigit())))]
NOMS = ["LILA", "LILA ~10", "LILA ~17", "LILA ~28", "LILA ~80", "MAMAN", "GRAND-PÈRE", "MÉDECIN", "couple H", "couple F", "ado 1", "ado 2"]


def rangee(ims, noms, n, l=L):
    w = l // n
    h = round(ims[0].height * w / ims[0].width)
    out = Image.new("RGB", (l, h * ((len(ims) + n - 1) // n)), "#111")
    d = ImageDraw.Draw(out)
    for i, im in enumerate(ims):
        x, y = (i % n) * w, (i // n) * h
        out.paste(im.resize((w, h)), (x, y))
        if noms:
            d.rectangle([x, y, x + d.textlength(noms[i], font=F) + 14, y + 34], fill="#000")
            d.text((x + 7, y + 3), noms[i], font=F, fill="#fff")
    return out


p, a, m, dec = brut("corrp"), brut("corra"), brut("minuteur"), brut("decors")
# indices des vues de décor (ordre de VUES_D) : jardin, jardin nuit, cuisine nuit, chambre d'Hugo, chambre de Lila, salon, rue, foraine, toit
choix = {0: "jardin devant", 1: "jardin nuit", 3: "cuisine nuit", 5: "chambre Hugo", 7: "chambre Lila soir", 9: "salon", 11: "rue", 12: "fête foraine", 16: "toit"}
blocs = [rangee(p, [f"{n} {v}" for n in NOMS for v in ("face", "3/4")], 6),
         rangee(a, None, 1),
         rangee([m[0], m[1]] + [dec[i] for i in list(choix)[:2]], ["insert 2 J 21:14:06", "insert 68 A 114 J"] + list(choix.values())[:2], 4),
         rangee([dec[i] for i in list(choix)[2:]], list(choix.values())[2:], 4)]
out = Image.new("RGB", (L, sum(b.height for b in blocs) + 8 * len(blocs)), "#000")
y = 0
for b in blocs:
    out.paste(b, (0, y)); y += b.height + 8
out.save(D + "corrections.jpg", quality=88)
print(D + "corrections.jpg", out.size)
