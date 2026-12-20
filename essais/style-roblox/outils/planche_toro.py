"""Planches de contrôle de la troupe « style Toro » (Toro, Mia, Jade ; nouvelle chaîne, 20/12/2026).

Rendu d'abord (entrée à part) :
  ../../node_modules/.bin/remotion render src/index-toro-fiche.tsx FicheToro out/t4/toro/rendu --sequence --image-format=jpeg --concurrency=1
puis : /usr/bin/python3 outils/planche_toro.py [dossier de rendu] [--calage <jpg>]
  → out/t4/toro/fiche.jpg : Toro en costume sous 4 angles + bustes, échelle (Milo, Toro, Mia, Jade), Mia et Jade en pied, têtes
    avec cheveux, images en lumière de scène ; à droite, la bande des références (essais/style-toro/ref/).
  → out/t4/toro/comparaison.jpg : pour chacun, le gros plan buste de la référence à côté du nôtre en lumière de scène (même cadrage :
    9:16 tiré au centre de l'image carrée).
  → out/t4/toro/fiche-visages.jpg : les 20 expressions sur la tête t4, de face, chacune à côté de sa référence recadrée.
    La tête rendue est recadrée sur le gabarit des références (tête en aplat de style-toro : bords x0..x1, menton yb, tête carrée),
    donc yeux, écart et bouche se comparent directement.
  → out/t4/toro/bouches-toro.jpg : les 8 visages de Toro sur la tête t4 (face, chauve), bouches dessinées pour la chaîne.
  --calage : en plus, planche référence | rendu | superposition à 50 % (réglage de GABARIT dans TroupeToro.ts).
Les noms des vues sont relus dans VUES de FicheToro.tsx, les expressions dans EXPR_TORO de TroupeToro.ts.
"""
import glob
import os
import re
import sys
from PIL import Image, ImageChops, ImageDraw, ImageFont

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ICI, "out/t4/toro")
TORO = os.path.normpath(os.path.join(ICI, "../style-toro"))
args = [a for a in sys.argv[1:]]
CALAGE = None
if "--calage" in args:
    i = args.index("--calage"); CALAGE = args[i + 1]; del args[i:i + 2]
RENDU = args[0] if args else os.path.join(OUT, "rendu")
F = os.path.join(ICI, "public/Outfit-Black.ttf")
police, petite = ImageFont.truetype(F, 30), ImageFont.truetype(F, 20)
FOND = (24, 25, 30)
BG = (42, 45, 54)


def gabarit():
    """Tête de la référence dans le gabarit 1024 (x0, x1, yb), relue dans GABARIT de TroupeToro.ts."""
    src = open(os.path.join(ICI, "src/t4/TroupeToro.ts"), encoding="utf-8").read()
    return {p: (int(a), int(b), int(c)) for p, a, b, c in re.findall(r"(\w+): \{x0: (\d+), x1: (\d+), yb: (\d+)", src)}


GAB = gabarit()


def images(dossier):
    return sorted(glob.glob(os.path.join(dossier, "*.jpeg")), key=lambda p: int(re.findall(r"(\d+)\.jpeg$", p)[0]))


def vues():
    src = open(os.path.join(ICI, "src/t4/FicheToro.tsx"), encoding="utf-8").read()
    return re.findall(r'\{nom: "([a-z0-9-]+)"', src)


def exprs():
    src = open(os.path.join(ICI, "src/t4/TroupeToro.ts"), encoding="utf-8").read()
    bloc = re.search(r"EXPR_TORO[^=]*= \{(.*?)\};", src, re.S).group(1)
    out = []
    for p, l in re.findall(r"(\w+): \[([^\]]*)\]", bloc):
        out += [(p, e) for e in re.findall(r'"(\w+)"', l)]
    return out


def masque_fond(im, seuil=18):
    """Pixels qui ne sont pas le fond du studio (#2a2d36)."""
    d = ImageChops.difference(im.convert("RGB"), Image.new("RGB", im.size, BG)).convert("L")
    return d.point(lambda v: 255 if v > seuil else 0)


def auto(im, marge=30):
    b = masque_fond(im).getbbox()
    if not b:
        return im
    return im.crop((max(0, b[0] - marge), max(0, b[1] - marge), min(im.width, b[2] + marge), min(im.height, b[3] + marge)))


def tuile(im, w, h, fond=FOND):
    im = im.copy(); im.thumbnail((w, h), Image.LANCZOS)
    t = Image.new("RGB", (w, h), fond); t.paste(im, ((w - im.width) // 2, (h - im.height) // 2)); return t


def tete_au_gabarit(im, perso, C=1024):
    """Recadre la tête rendue de face sur le gabarit 1024 de la référence du même personnage."""
    m = masque_fond(im)
    px = m.load(); W, H = im.size
    haut = next(y for y in range(H) if any(px[x, y] for x in range(W // 2 - 60, W // 2 + 60)))
    ym = haut + 200
    xs = [x for x in range(W) if px[x, ym]]
    g, d = xs[0], xs[-1] + 1
    larg = d - g
    x0, x1, yb = GAB[perso]
    f = larg / (x1 - x0)  # pixels du rendu par pixel du gabarit
    ox, oy = g - x0 * f, (haut + larg) - yb * f  # tête carrée : menton = haut + largeur
    return im.crop((round(ox), round(oy), round(ox + C * f), round(oy + C * f))).resize((C, C), Image.LANCZOS)


def fiche(ims, noms):
    V = dict(zip(noms, ims))
    S = 420
    lignes = [
        [("toro-face", "Toro · face", 1), ("toro-34", "trois quarts", 1), ("toro-profil", "profil", 1), ("toro-dos", "dos", 1), ("toro-buste", "buste (studio)", 1), ("toro-buste-34", "buste 3/4", 1)],
        [("echelle", "échelle : Milo (étalon), Toro, Mia, Jade", 2), ("mia-face", "Mia · tenue provisoire", 1), ("jade-face", "Jade · tenue provisoire", 1), ("toro-tete-34", "Toro · tête 3/4", 1), ("toro-tete-dos", "Toro · tête de dos", 1)],
        [("mia-tete-34", "Mia · animeMia", 1), ("jade-tete-34", "Jade · carré à frange", 1), ("toro-chauve-34", "Toro sans cheveux (visage)", 1), ("scene-toro-34", "scène · Toro 3/4", 1), ("scene-trio", "scène · les trois", 2)],
    ]
    LAB, TITRE = 40, 70
    Wg = 6 * S + 5 * 8
    Hg = TITRE + len(lignes) * (S + LAB + 8)
    RW = 640
    sh = Image.new("RGB", (Wg + 24 + RW, Hg), FOND); d = ImageDraw.Draw(sh)
    d.text((10, 18), "Style Toro v3 · corps t4 habituel (Perso4, R6), textures + cheveux · studio neutre et lumière de scène", fill=(240, 240, 240), font=police)
    for k, ligne in enumerate(lignes):
        x, y = 0, TITRE + k * (S + LAB + 8)
        for nom, leg, n in ligne:
            w = n * S + (n - 1) * 8
            im = V[nom]
            im = auto(im, 40) if nom.startswith(("echelle", "toro-face", "toro-34", "toro-profil", "toro-dos", "mia-face", "jade-face")) else im
            if nom == "scene-toro-34":
                im = im.crop((236, 0, 843, 1080))
            sh.paste(tuile(im, w, S, BG), (x, y + LAB))
            d.text((x + 6, y + 8), leg, fill=(255, 214, 90), font=petite)
            x += w + 8
    # bande des références
    x0 = Wg + 24
    d.text((x0, 18), "références (@Toromation, étude)", fill=(240, 240, 240), font=police)
    cos = ["c03-face-pied", "c04-dos", "c08-buste-face", "c02-34-pied"]
    for i, c in enumerate(cos):
        im = Image.open(os.path.join(TORO, "ref/costume", c + ".jpg")).convert("RGB")
        sh.paste(tuile(im, 312, 520), (x0 + (i % 2) * 328, TITRE + (i // 2) * 528))
    for i, r in enumerate(["toro-neutre", "mia-neutre", "jade-sourire"]):
        im = Image.open(os.path.join(TORO, "ref/visages", r + "-01.png")).convert("RGB")
        sh.paste(im.resize((204, 204), Image.LANCZOS), (x0 + i * 212, TITRE + 2 * 528 + 8))
    sh.save(os.path.join(OUT, "fiche.jpg"), quality=90)


def visages(ims, nv, ex, calage=None):
    C, COLS, LAB = 300, 5, 34
    paires = []
    for k, (p, e) in enumerate(ex):
        rendu = tete_au_gabarit(ims[nv + k], p)
        ref = Image.open(os.path.join(TORO, "ref/visages", f"{p}-{e}-01.png")).convert("RGB")
        paires.append((p, e, ref, rendu))
    n = 3 if calage else 2
    pw = n * C + (n - 1) * 4
    lignes = (len(paires) + COLS - 1) // COLS
    W = COLS * pw + (COLS - 1) * 20 + 20
    H = 70 + lignes * (C + LAB + 14)
    sh = Image.new("RGB", (W, H), FOND); d = ImageDraw.Draw(sh)
    d.text((10, 18), "Visages style Toro sur la tête t4 (face) · à gauche la référence recadrée, à droite notre rendu" + (" · superposition" if calage else ""), fill=(240, 240, 240), font=police)
    for k, (p, e, ref, rendu) in enumerate(paires):
        x = 10 + (k % COLS) * (pw + 20); y = 70 + (k // COLS) * (C + LAB + 14)
        d.text((x + 4, y + 4), f"{p} · {e}", fill=(255, 214, 90), font=petite)
        tu = [ref, rendu] + ([Image.blend(ref, rendu, 0.5)] if calage else [])
        for j, im in enumerate(tu):
            sh.paste(im.resize((C, C), Image.LANCZOS), (x + j * (C + 4), y + LAB))
    sh.save(calage or os.path.join(OUT, "fiche-visages.jpg"), quality=90)


REF_BUSTE = {"toro": "ref/costume/c08-buste-face.jpg", "mia": "ref/cand/mia-sourire-hd.jpg", "jade": "ref/cand/jade-sourire-hd.jpg"}


def comparaison(ims, noms):
    V = dict(zip(noms, ims))
    w, h, LAB = 450, 800, 44
    sh = Image.new("RGB", (6 * w + 5 * 12 + 20, h + LAB + 70), FOND); d = ImageDraw.Draw(sh)
    d.text((10, 18), "Gros plan buste : référence (@Toromation) | notre rendu en lumière de scène, même cadrage", fill=(240, 240, 240), font=police)
    for i, p in enumerate(["toro", "mia", "jade"]):
        ref = Image.open(os.path.join(TORO, REF_BUSTE[p])).convert("RGB").resize((w, h), Image.LANCZOS)
        nous = V[f"scene-{p}-buste"].crop((236, 0, 843, 1080)).resize((w, h), Image.LANCZOS)
        for j, (im, leg) in enumerate([(ref, f"{p} · référence"), (nous, f"{p} · nous")]):
            x = 10 + (2 * i + j) * (w + 12)
            d.text((x + 4, 70 + 8), leg, fill=(255, 214, 90), font=petite)
            sh.paste(im, (x, 70 + LAB))
    sh.save(os.path.join(OUT, "comparaison.jpg"), quality=90)


def bouches_toro(ims, nv, ex):
    C, LAB = 380, 34
    sel = [(k, e) for k, (p, e) in enumerate(ex) if p == "toro"]
    sh = Image.new("RGB", (4 * (C + 10) + 10, 70 + 2 * (C + LAB + 10)), FOND); d = ImageDraw.Draw(sh)
    d.text((10, 18), "Toro · bouches de la chaîne (trait effilé, coin gauche relevé, bouches ouvertes à dents)", fill=(240, 240, 240), font=police)
    for i, (k, e) in enumerate(sel):
        x, y = 10 + (i % 4) * (C + 10), 70 + (i // 4) * (C + LAB + 10)
        d.text((x + 4, y + 4), e, fill=(255, 214, 90), font=petite)
        sh.paste(tete_au_gabarit(ims[nv + k], "toro").resize((C, C), Image.LANCZOS), (x, y + LAB))
    sh.save(os.path.join(OUT, "bouches-toro.jpg"), quality=90)


if __name__ == "__main__":
    ims = [Image.open(p).convert("RGB") for p in images(RENDU)]
    noms, ex = vues(), exprs()
    assert len(ims) == len(noms) + len(ex), (len(ims), len(noms), len(ex))
    fiche(ims, noms)
    comparaison(ims, noms)
    visages(ims, len(noms), ex)
    bouches_toro(ims, len(noms), ex)
    if CALAGE:
        visages(ims, len(noms), ex, CALAGE)
    print("ok :", os.path.join(OUT, "fiche.jpg"), os.path.join(OUT, "fiche-visages.jpg"))
