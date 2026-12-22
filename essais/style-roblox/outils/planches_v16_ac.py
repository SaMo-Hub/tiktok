# Planches de la version contour de la v16 (images prises dans out/t4/fille-pluie-ac/tmp/). Usage : python3 outils/planches_v16_ac.py persos|expressions|avant-apres|tous
import sys, glob, os
from PIL import Image, ImageDraw, ImageFont
D = "out/t4/fille-pluie-ac"; T = f"{D}/tmp"; P = f"{D}/planches"
F = lambda s: ImageFont.truetype("public/Outfit-Black.ttf", s)
def texte(im, xy, s, t=28): ImageDraw.Draw(im).text(xy, s, font=F(t), fill="#fff", stroke_width=4, stroke_fill="#000")
q = sys.argv[1]
if q == "persos":
    noms = ["Malo", "Sora", "Sora eau 0,6", "Nao", "Mamie", "Papa", "Fillette", "Sauveteur", "Mariée", "Marié", "Passant 1", "Passant 2"]
    w, h = 300, 400
    out = Image.new("RGB", (w * 4 * 2 + 16, h * 6), "#111")
    for i, n in enumerate(noms):
        x0, y0 = (i % 2) * (w * 4 + 16), (i // 2) * h
        for k, (neuf, gros) in enumerate([(0, 0), (1, 0), (0, 1), (1, 1)]):
            out.paste(Image.open(f"{T}/p-{i:02d}-{neuf}-{gros}.jpg").resize((w, h), Image.LANCZOS), (x0 + k * w, y0))
            texte(out, (x0 + k * w + 8, y0 + 6), ("nouveau" if neuf else "ancien"), 22)
        texte(out, (x0 + 8, y0 + h - 40), n, 30)
    out.save(f"{P}/persos.jpg", quality=90)
elif q == "expressions":
    L = [("Malo", ["neutre", "surpris", "gêné", "tendre", "triste", "déterminé"]), ("Sora", ["calme", "tendre", "joie", "clin", "triste", "inquiète"]), ("Nao", ["mépris", "colère", "cri", "surpris", "joie", "étonné"])]
    w = 378; out = Image.new("RGB", (w * 6, w * 3), "#111")
    for i, (n, es) in enumerate(L):
        for e, x in enumerate(es):
            out.paste(Image.open(f"{T}/e-{i}-{e}.jpg").resize((w, w), Image.LANCZOS), (e * w, i * w))
            texte(out, (e * w + 8, i * w + 6), f"{n} · {x}", 26)
    out.save(f"{P}/expressions.jpg", quality=90)
elif q == "avant-apres":
    plans = ["1a", "2c", "9a", "14a", "18b", "26a", "28d", "36a"]; w, h = 540, 960
    for k in range(2):
        out = Image.new("RGB", (w * 4, h * 2 + 10), "#f0c000")
        for i, n in enumerate(plans[4 * k:4 * k + 4]):
            for j, (pre, lib) in enumerate([("vieux", "ancien"), ("neuf", "nouveau")]):
                out.paste(Image.open(f"{T}/{pre}-{n}.jpg").resize((w, h), Image.LANCZOS), (i * w, j * (h + 10)))
                texte(out, (i * w + 10, j * (h + 10) + 8), f"{n} {lib}", 34)
        out.save(f"{P}/avant-apres-{k + 1}.jpg", quality=90)
elif q == "tous":
    fs = sorted(glob.glob(f"{T}/tous-*.jpg")); w, h, C = 270, 480, 10
    out = Image.new("RGB", (w * C, h * ((len(fs) + C - 1) // C)), "#111")
    for i, f in enumerate(fs):
        out.paste(Image.open(f).resize((w, h), Image.LANCZOS), ((i % C) * w, (i // C) * h))
        texte(out, ((i % C) * w + 6, (i // C) * h + 4), os.path.basename(f)[8:-4], 30)
    out.save(f"{P}/tous-plans.jpg", quality=88)
