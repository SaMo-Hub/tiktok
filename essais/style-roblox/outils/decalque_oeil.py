"""Décalque vectoriel fidèle d'un œil de référence, en calques pleins (sans trous) et nommés.

Méthode « par couches empilées » : les couleurs de l'image sont regroupées (k-moyennes), chaque groupe devient un masque
lissé dont on bouche les trous, puis potrace le transforme en courbes ; les calques sont empilés du plus grand au plus petit,
si bien que chaque forme est un aplat plein qu'on peut déplacer (l'iris passe sous la paupière, etc.).
Comme les études : ces décalques servent à apprendre, jamais tels quels dans une vidéo publiée.

Usage (venv commun, numpy + scipy) :
  ../../outils/python/.venv/bin/python outils/decalque_oeil.py <image> <nom> [--crop w:h:x:y] [--k 10] [--echelle 4] [--fond "#ffffff"]
Sortie : public/visages/yeux-decalque/<nom>.svg et out/t4/yeux-decalque/paire-<nom>.jpg (référence | décalque).
"""
import argparse, os, re, subprocess, tempfile
import numpy as np
from scipy import ndimage

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.normpath(os.path.join(ICI, ".."))


def lire(image, crop, echelle):
    vf = (f"crop={crop}," if crop else "") + f"scale=iw*{echelle}:ih*{echelle}:flags=lanczos"
    taille = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", image, "-vf", vf, "-frames:v", "1", "-f", "image2pipe",
                             "-vcodec", "png", "-"], capture_output=True, check=True).stdout
    tmp = tempfile.NamedTemporaryFile(suffix=".png", delete=False); tmp.write(taille); tmp.close()
    w, h = map(int, subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=width,height", "-of", "csv=p=0", tmp.name],
                                   capture_output=True, text=True, check=True).stdout.strip().split(","))
    brut = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", tmp.name, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                          capture_output=True, check=True).stdout
    return np.frombuffer(brut, np.uint8).reshape(h, w, 3).astype(np.float32), tmp.name


def kmoyennes(px, k, graine=1):
    rng = np.random.default_rng(graine)
    ech = px[rng.choice(len(px), min(len(px), 60000), replace=False)]
    # départ : k-means++ simplifié
    c = [ech[rng.integers(len(ech))]]
    for _ in range(k - 1):
        d = np.min(((ech[:, None, :] - np.array(c)[None]) ** 2).sum(-1), axis=1)
        c.append(ech[rng.choice(len(ech), p=d / d.sum())])
    c = np.array(c)
    for _ in range(25):
        lab = np.argmin(((ech[:, None, :] - c[None]) ** 2).sum(-1), axis=1)
        for j in range(k):
            if (lab == j).any():
                c[j] = ech[lab == j].mean(0)
    return c


def etiqueter(img, centres):
    h, w, _ = img.shape
    px = img.reshape(-1, 3)
    lab = np.empty(len(px), np.int32)
    for i in range(0, len(px), 200000):
        lab[i:i + 200000] = np.argmin(((px[i:i + 200000, None, :] - centres[None]) ** 2).sum(-1), axis=1)
    lab = lab.reshape(h, w)
    # vote majoritaire local : enlève les franges d'anticrénelage
    k = len(centres)
    votes = np.stack([ndimage.uniform_filter((lab == j).astype(np.float32), size=11) for j in range(k)])
    return np.argmax(votes, axis=0)


def tracer(masque, alphamax, opt):
    h, w = masque.shape
    with tempfile.TemporaryDirectory() as d:
        pbm = os.path.join(d, "m.pbm")
        with open(pbm, "wb") as f:
            f.write(f"P4\n{w} {h}\n".encode())
            f.write(np.packbits(masque.astype(np.uint8), axis=1).tobytes())
        svg = os.path.join(d, "m.svg")
        subprocess.run(["potrace", pbm, "-b", "svg", "-o", svg, "-t", "40", "-a", str(alphamax), "-O", str(opt), "--flat"], check=True)
        texte = open(svg).read()
    g = re.search(r"<g transform=\"([^\"]+)\"[^>]*>(.*?)</g>", texte, re.S)
    if not g:
        return None
    chemins = " ".join(re.findall(r'd="([^"]+)"', g.group(2)))
    return g.group(1), chemins


def hexa(c):
    return "#%02x%02x%02x" % tuple(int(round(v)) for v in np.clip(c, 0, 255))


def nommer(c, aire, rang, total):
    r, g, b = c
    lum = 0.3 * r + 0.59 * g + 0.11 * b
    if lum > 236:
        return "Blanc / lumière"
    if lum < 45:
        return "Masse des cils (noir)"
    if lum < 90:
        return "Ombre sombre"
    return "Couleur"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("image"); ap.add_argument("nom")
    ap.add_argument("--crop"); ap.add_argument("--k", type=int, default=10); ap.add_argument("--echelle", type=float, default=4)
    ap.add_argument("--fond", default=None, help="couleur du fond à ne pas tracer (défaut : couleur du coin haut gauche)")
    ap.add_argument("--alphamax", type=float, default=1.05); ap.add_argument("--opt", type=float, default=0.8)
    a = ap.parse_args()

    img, png = lire(a.image, a.crop, a.echelle)
    h, w, _ = img.shape
    # lissage qui garde les bords : médiane par canal, enlève le bruit de compression
    img = np.stack([ndimage.median_filter(img[..., c], size=int(a.echelle) | 1) for c in range(3)], -1)
    centres = kmoyennes(img.reshape(-1, 3), a.k)
    lab = etiqueter(img, centres)
    fond = np.array([int(a.fond[i:i + 2], 16) for i in (1, 3, 5)], np.float32) if a.fond else img[2, 2]
    i_fond = int(np.argmin(((centres - fond) ** 2).sum(-1)))

    # Fond enfermé dans l'œil : grande zone = blanc de l'œil (son propre calque), petite zone = trou entre deux aplats,
    # rebouché avec la couleur voisine.
    bg = lab == i_fond
    comp, ncomp = ndimage.label(bg)
    bord = set(np.unique(np.concatenate([comp[0], comp[-1], comp[:, 0], comp[:, -1]]))) - {0}
    tailles = ndimage.sum(bg, comp, index=np.arange(1, ncomp + 1))
    blanc = np.zeros_like(bg)
    trous = np.zeros_like(bg)
    reflets = np.zeros_like(bg)
    for i, t in enumerate(tailles, 1):
        if i in bord:
            continue
        zone = comp == i
        if t > h * w * 0.004:
            blanc |= zone
        elif ndimage.binary_opening(zone, iterations=max(2, int(a.echelle))).any():
            reflets |= zone  # tache compacte = reflet de lumière, on la garde
        else:
            trous |= zone    # fente fine = couture entre deux aplats
    if trous.any():
        _, (iy, ix) = ndimage.distance_transform_edt(trous | bg & ~blanc & ~np.isin(comp, list(bord)), return_indices=True)
        lab = np.where(trous, lab[iy, ix], lab)

    deborde = max(1, int(a.echelle * 0.3))
    couches = []
    if blanc.any():
        couches.append((10 ** 12, i_fond, ndimage.binary_dilation(ndimage.binary_fill_holes(blanc), iterations=deborde), "Blanc de l'oeil"))
    for j in range(a.k):
        if j == i_fond:
            continue
        m = lab == j
        m = ndimage.binary_opening(m, iterations=1)
        m = ndimage.binary_fill_holes(m)
        aire = m.sum()
        if aire < h * w * 0.0006:
            continue
        # léger débord sous les voisines : pas de couture visible entre deux aplats
        couches.append((aire, j, ndimage.binary_dilation(m, iterations=deborde), None))
    couches.sort(key=lambda x: -x[0])  # du plus grand (derrière) au plus petit (devant)
    if reflets.any():
        couches.append((0, i_fond, reflets, "Lumière blanche"))  # toujours devant

    groupes = []
    for n, (aire, j, m, nom_force) in enumerate(couches, 1):
        t = tracer(m, a.alphamax, a.opt)
        if not t:
            continue
        transform, d = t
        col = hexa(centres[j])
        nom = f"{n:02d} {nom_force or nommer(centres[j], aire, n, len(couches))} {col}"
        groupes.append(f'<g id="{nom}"><path transform="{transform}" d="{d}" fill="{col}"/></g>')

    W, H = int(w / a.echelle), int(h / a.echelle)
    svg = (f'<svg width="{W}" height="{H}" viewBox="0 0 {w} {h}" fill="none" xmlns="http://www.w3.org/2000/svg">'
           f'<rect id="00 Fond" width="{w}" height="{h}" fill="{hexa(fond)}"/>' + "".join(groupes) + "</svg>\n")
    sortie = os.path.join(RACINE, "public", "visages", "yeux-decalque"); os.makedirs(sortie, exist_ok=True)
    chemin = os.path.join(sortie, f"{a.nom}.svg"); open(chemin, "w").write(svg)

    ctrl = os.path.join(RACINE, "out", "t4", "yeux-decalque"); os.makedirs(ctrl, exist_ok=True)
    rendu = os.path.join(ctrl, f"{a.nom}.png")
    subprocess.run(["rsvg-convert", "-w", str(w), chemin, "-o", rendu], check=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", png, "-i", rendu, "-filter_complex",
                    "[0][1]hstack,scale=1800:-1", os.path.join(ctrl, f"paire-{a.nom}.jpg")], check=True)
    os.unlink(png)
    print(chemin, f"{len(groupes)} calques", f"{os.path.getsize(chemin) // 1024} Ko")


if __name__ == "__main__":
    main()
