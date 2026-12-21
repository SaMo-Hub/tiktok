"""Planche de comparaison référence / notre rendu, avec des chiffres pour suivre la convergence.

Usage :
  PY -I comparer.py -o planche.jpg <ref1> <nous1> [<ref2> <nous2> ...] [options]
Chaque paire donne une ligne : Référence | Nous | Superposition 50 % | Contours | Carte des écarts.
  Contours : référence en gris, les nôtres en magenta, accord en noir. Carte : noir = identique, rouge puis jaune = écart.
Options :
  --zone x,y,l,h    compare seulement cette zone (coordonnées de la référence) : un œil, une bouche, une mèche
  --zoom x,y,l,h    ajoute sous chaque ligne la même zone agrandie, avec une grille tous les --grille px (défaut 20),
                    pour lire des coordonnées et voir les écarts de quelques pixels
  --petit 0.25      ajoute la paire réduite à cette échelle : ce que l'œil voit sur un téléphone
  --fond '#f2d3a0'  couleur posée sous les images transparentes (défaut blanc) : mettre la peau pour un décalque
  --case 360        largeur d'une case en pixels
  --titres 'Œil v3|Œil v4'   titre de chaque ligne, séparés par '|'
  --journal j.csv --nom 'oeil-v3'   ajoute les chiffres à un journal (une ligne par paire)
Les deux images doivent être sur le même gabarit (aligner.py) ; sinon la nôtre est redimensionnée à la taille
de la référence, avec un avertissement.

Chiffres imprimés par paire (mesurés seulement sur la zone opaque de notre image quand elle est transparente,
pour que le fond ou les cheveux de la référence ne comptent pas) :
  écart couleur moyen (% de 255, 0 = identique), accord des contours (F1 à 3 px près, 100 % = mêmes traits),
  luminosité, saturation et teinte moyennes de « nous » par rapport à la référence (+ = nous plus clair, plus
  saturé, teinte tournée vers le jaune/vert). Ils servent à comparer deux versions entre elles et à voir dans
  quel sens corriger ; le jugement final se fait toujours à l'œil sur la planche.
"""
import argparse, csv, os, sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi

POLICE = None
for _f in ("/System/Library/Fonts/Supplemental/Arial.ttf", "/System/Library/Fonts/Helvetica.ttc",
           "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"):
    try:
        POLICE = ImageFont.truetype(_f, 14)
        break
    except OSError:
        pass
POLICE = POLICE or ImageFont.load_default()
ENTETES = ["Référence", "Nous", "Superposition 50 %", "Contours (gris réf, magenta nous)", "Écarts"]


def charger(p, fond):
    im = Image.open(p).convert("RGBA")
    base = Image.new("RGBA", im.size, fond)
    base.alpha_composite(im)
    return base.convert("RGB"), np.asarray(im)[..., 3] > 10


def bords(a):
    g = ndi.gaussian_filter(a.astype(float).mean(axis=2), 1.0)
    m = np.hypot(ndi.sobel(g, 0), ndi.sobel(g, 1))
    return m > max(40.0, np.percentile(m, 88))


def hsv_moy(px):
    """px : tableau (N, 3) de pixels RGB."""
    hsv = np.asarray(Image.fromarray(px[None].astype(np.uint8)).convert("HSV")).astype(float)[0]
    ang = hsv[:, 0] / 255 * 2 * np.pi
    poids = hsv[:, 1] / 255 + 1e-6
    teinte = np.degrees(np.arctan2((np.sin(ang) * poids).sum(), (np.cos(ang) * poids).sum())) % 360
    return teinte, hsv[:, 1].mean() / 255, hsv[:, 2].mean() / 255


def chiffres(r, n, m):
    """m : pixels mesurés (zone opaque de notre image ; élargie de 5 px pour les contours, afin de garder sa silhouette)."""
    ecart = np.abs(r.astype(float) - n.astype(float)).mean(axis=2)[m].mean() / 255 * 100
    br, bn = bords(r), bords(n)
    mb = ndi.binary_dilation(m, iterations=5)
    tol = np.ones((7, 7), bool)
    prec = (bn & mb & ndi.binary_dilation(br, tol)).sum() / max((bn & mb).sum(), 1)
    rapp = (br & mb & ndi.binary_dilation(bn, tol)).sum() / max((br & mb).sum(), 1)
    f1 = 2 * prec * rapp / max(prec + rapp, 1e-9) * 100
    tr, sr, vr = hsv_moy(r[m])
    tn, sn, vn = hsv_moy(n[m])
    dt = (tn - tr + 180) % 360 - 180
    return {"ecart_pct": round(ecart, 1), "contours_pct": round(f1, 1), "lum_pct": round((vn - vr) * 100, 1),
            "sat_pct": round((sn - sr) * 100, 1), "teinte_deg": round(dt, 1)}, br, bn


def carte_contours(br, bn):
    out = np.full(br.shape + (3,), 255, np.uint8)
    out[br] = (175, 175, 175)
    out[bn] = (235, 0, 200)
    out[br & bn] = (0, 0, 0)
    return out


def carte_ecart(r, n):
    d = np.clip(np.abs(r.astype(float) - n.astype(float)).mean(axis=2) / 255 * 2.5, 0, 1)
    return (np.stack([np.clip(d * 2, 0, 1), np.clip(d * 2 - 1, 0, 1), np.zeros_like(d)], axis=2) * 255).astype(np.uint8)


def grille(im, pas, x0, y0, facteur):
    d = ImageDraw.Draw(im)
    w, h = im.size
    gx = (-x0) % pas
    while gx * facteur < w:
        X = gx * facteur
        d.line([(X, 0), (X, h)], fill=(0, 160, 255), width=1)
        d.text((X + 2, 2), str(x0 + gx), fill=(0, 110, 200), font=POLICE)
        gx += pas
    gy = (-y0) % pas
    while gy * facteur < h:
        Y = gy * facteur
        d.line([(0, Y), (w, Y)], fill=(0, 160, 255), width=1)
        if Y > 18:
            d.text((2, Y + 2), str(y0 + gy), fill=(0, 110, 200), font=POLICE)
        gy += pas
    return im


def bande(a, k, titre):
    (R, _), (N, M) = charger(a.images[k], a.fond), charger(a.images[k + 1], a.fond)
    if N.size != R.size:
        print(f"attention : {a.images[k + 1]} {N.size} redimensionnée à {R.size} (passer par aligner.py ?)")
        N = N.resize(R.size, Image.LANCZOS)
        M = np.asarray(Image.fromarray(M).resize(R.size, Image.NEAREST))
    if a.zone:
        x, y, w, h = map(int, a.zone.split(","))
        R, N, M = R.crop((x, y, x + w, y + h)), N.crop((x, y, x + w, y + h)), M[y:y + h, x:x + w]
    partiel = M.any() and not M.all()
    if not M.any():
        M = np.ones_like(M)
    r, n = np.asarray(R), np.asarray(N)
    c, br, bn = chiffres(r, n, M)
    texte = (f"{titre} — écart {c['ecart_pct']} % · contours {c['contours_pct']} % · luminosité {c['lum_pct']:+} % · "
             f"saturation {c['sat_pct']:+} % · teinte {c['teinte_deg']:+}°" + (" (sur notre zone opaque)" if partiel else ""))
    print(texte)
    cases = [R, N, Image.blend(R, N, 0.5), Image.fromarray(carte_contours(br, bn)), Image.fromarray(carte_ecart(r, n))]
    W = a.case
    H = round(W * R.size[1] / R.size[0])
    rangs = [[im.resize((W, H), Image.LANCZOS) for im in cases]]
    if a.zoom:
        x, y, w, h = map(int, a.zoom.split(","))
        if a.zone:
            zx, zy = map(int, a.zone.split(",")[:2])
            x, y = x - zx, y - zy
        f = W / w
        rangs.append([grille(im.crop((x, y, x + w, y + h)).resize((W, round(h * f)), Image.NEAREST), a.grille, x, y, f)
                      for im in cases[:4]])
    if a.petit:
        pw, ph = max(1, round(R.size[0] * a.petit)), max(1, round(R.size[1] * a.petit))
        rangs.append([R.resize((pw, ph), Image.LANCZOS), N.resize((pw, ph), Image.LANCZOS)])
    B = Image.new("RGB", (5 * W + 4 * 6, 24 + sum(max(i.size[1] for i in rg) + 6 for rg in rangs)), "white")
    ImageDraw.Draw(B).text((4, 4), texte, fill="black", font=POLICE)
    y = 24
    for rg in rangs:
        for j, im in enumerate(rg):
            B.paste(im, (j * (W + 6), y))
        y += max(i.size[1] for i in rg) + 6
    return B, c


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("images", nargs="+")
    ap.add_argument("-o", "--sortie", required=True)
    ap.add_argument("--zone")
    ap.add_argument("--zoom")
    ap.add_argument("--grille", type=int, default=20)
    ap.add_argument("--petit", type=float)
    ap.add_argument("--fond", default="#ffffff")
    ap.add_argument("--case", type=int, default=360)
    ap.add_argument("--titres", default="")
    ap.add_argument("--journal")
    ap.add_argument("--nom", default="")
    a = ap.parse_args()
    if len(a.images) % 2:
        sys.exit("il faut des paires : référence puis notre image")
    titres = a.titres.split("|") if a.titres else []
    bandes, journal = [], []
    for k in range(0, len(a.images), 2):
        titre = titres[k // 2] if k // 2 < len(titres) else os.path.basename(a.images[k + 1])
        B, c = bande(a, k, titre)
        bandes.append(B)
        journal.append({"nom": a.nom, "ligne": titre, **c})
    largeur = max(b.size[0] for b in bandes)
    P = Image.new("RGB", (largeur, 22 + sum(b.size[1] + 8 for b in bandes)), "white")
    d = ImageDraw.Draw(P)
    d.rectangle([0, 0, largeur, 21], fill=(235, 235, 235))
    for j, t in enumerate(ENTETES):
        d.text((j * (a.case + 6) + 4, 3), t, fill="black", font=POLICE)
    y = 22
    for b in bandes:
        P.paste(b, (0, y))
        y += b.size[1] + 8
    P.save(a.sortie, quality=90)
    print(f"planche : {os.path.abspath(a.sortie)}")
    if a.journal:
        neuf = not os.path.exists(a.journal)
        with open(a.journal, "a", newline="") as fh:
            w = csv.DictWriter(fh, fieldnames=list(journal[0]))
            if neuf:
                w.writeheader()
            w.writerows(journal)


if __name__ == "__main__":
    main()
