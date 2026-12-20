"""Calques des yeux animés t4 (16/12/2026).

Entrée : l'atlas exporté de Figma (cadre « Expressions t4 — calques des yeux », 510:3855), deux fois à l'échelle 3 :
fond blanc puis fond noir (alpha recalculé). Une ligne par personnage (œil DROIT, 300 × 200 du repère de la tête 600 × 600,
placé à x 300..600, y 257..457) : à gauche l'œil complet, à droite l'intérieur seul (sans « Contour de la paupière »).

Sortie : public/visages/expr/oeil-<nom>-<v>.png (900 × 1200 : en haut l'œil complet RGBA, en bas l'intérieur RGBA)
et src/t4/yeuxCalques.json (iris de chaque œil : centre et rayons en px de l'œil, couleur du blanc).
Usage : python3 outils/yeux_calques.py <atlas-blanc.png> <atlas-noir.png> [version]
"""
import json, sys
import numpy as np
from PIL import Image
from PIL import ImageFilter

NOMS = ["milo", "come", "naia", "bastien", "zephine", "elio", "mere", "directrice", "garde1", "garde2",
        "fig1", "fig2", "fig3", "fig4", "fig5", "fig6", "fig7"]
RACINE = __file__.rsplit("/outils/", 1)[0]
# corrections à la main de l'ellipse de l'iris (px de l'œil 900 × 600), relevées sur la planche de contrôle
CORR = json.load(open(f"{RACINE}/outils/yeux_iris_corr.json")) if __import__("os").path.exists(f"{RACINE}/outils/yeux_iris_corr.json") else {}


def alpha(blanc, noir):
    W = np.asarray(Image.open(blanc).convert("RGB")).astype(float)
    B = np.asarray(Image.open(noir).convert("RGB")).astype(float)
    a = np.clip(1 - (W - B).mean(2) / 255, 0, 1)
    C = np.clip(np.where(a[..., None] > 0.003, B / np.maximum(a[..., None], 1e-3), 0), 0, 255)
    return np.dstack([C, a * 255]).astype(np.uint8)


def iris(full, inter):
    rgb = full[..., :3].astype(float) / 255
    a = full[..., 3] > 128
    soc = inter[..., 3] > 128
    # rangées du « creux » de chaque colonne (du premier au dernier pixel de l'intérieur)
    cols = np.where(soc.any(0))[0]
    creux = np.zeros_like(soc)
    for x in cols:
        ys = np.where(soc[:, x])[0]; creux[ys[0]:ys[-1] + 1, x] = True
    mx, mn = rgb.max(2), rgb.min(2)
    sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    blanc = inter[..., :3][soc & (mx * 255 > 200) & (sat < 0.12)]
    cb = np.median(blanc, 0) if len(blanc) else np.array([238, 236, 238])
    # iris = pixels colorés (saturés) ou nettement plus sombres que le blanc, dans le creux
    dist = np.abs(rgb * 255 - cb).sum(2)
    m = creux & a & (((sat > 0.33) & (mx > 0.2)) | (dist > 150))
    im = Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(7)).filter(ImageFilter.MaxFilter(7))
    m = np.asarray(im) > 128
    if not m.any():
        return None, cb
    # l'iris est près du coin externe (à gauche de l'œil droit) : on garde la colonne de masse principale
    xs_all = np.where(m.any(0))[0]
    prof = m.sum(0).astype(float); cx = int(np.argmax(np.convolve(prof, np.ones(61), "same")))
    m[:, :max(0, cx - 220)] = False; m[:, cx + 220:] = False
    ys, xs = np.where(m)
    x0, x1, y0, y1 = np.percentile(xs, 1), np.percentile(xs, 99), np.percentile(ys, 1), np.percentile(ys, 99)
    return [float((x0 + x1) / 2), float((y0 + y1) / 2), float((x1 - x0) / 2), float((y1 - y0) / 2)], cb


def main():
    blanc, noir = sys.argv[1], sys.argv[2]
    v = sys.argv[3] if len(sys.argv) > 3 else "1"
    A = alpha(blanc, noir)
    meta = {"version": v, "echelle": 3, "oeil": {"x": 300, "y": 257, "w": 300, "h": 200}, "yeux": {}}
    for i, nom in enumerate(NOMS):
        full = A[600 * i:600 * (i + 1), 0:900]; inter = A[600 * i:600 * (i + 1), 900:1800]
        ir, cb = iris(full, inter)
        if nom in CORR: ir = CORR[nom]
        out = np.concatenate([full, inter], 0)
        Image.fromarray(out, "RGBA").save(f"{RACINE}/public/visages/expr/oeil-{nom}-{v}.png", optimize=True)
        meta["yeux"][nom] = {"iris": [round(x, 1) for x in ir] if ir else None, "blanc": [int(c) for c in cb]}
    json.dump(meta, open(f"{RACINE}/src/t4/yeuxCalques.json", "w"), ensure_ascii=False, indent=1)
    # planche de contrôle : ellipse de l'iris sur chaque œil
    from PIL import ImageDraw
    pl = Image.new("RGB", (900 * 3, 600 * 6), (70, 120, 70))
    for i, nom in enumerate(NOMS):
        full = Image.fromarray(A[600 * i:600 * (i + 1), 0:900], "RGBA")
        bg = Image.new("RGBA", full.size, (70, 120, 70, 255)); bg.alpha_composite(full)
        d = ImageDraw.Draw(bg); ir = meta["yeux"][nom]["iris"]
        if ir: d.ellipse([ir[0] - ir[2], ir[1] - ir[3], ir[0] + ir[2], ir[1] + ir[3]], outline=(255, 0, 255), width=4)
        d.text((10, 10), nom, fill=(255, 255, 255))
        pl.paste(bg.convert("RGB"), (900 * (i % 3), 600 * (i // 3)))
    pl.resize((1350, 1800)).save(f"{RACINE}/out/t4/expressions-iris.jpg", quality=85)


if __name__ == "__main__":
    main()
