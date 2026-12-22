"""Découpage en plans et mouvements de caméra d'un dossier de vidéos de veille (heuristique, sans OpenCV).
Usage : outils/python/.venv-qwen-tts/bin/python -I camera.py <dossier>   (lit <dossier>/videos/*.mp4)
Écrit, par vidéo <id> : camera/<id>.json (plans : début, durée, mouvement, panoramique, zoom, tremblement,
luminosité, saturation) et plans/<id>.jpg (première, milieu et dernière image de chaque plan, étiquetées).
Mouvement : corrélation de phase entre images à 15 i/s, sur l'image entière (panoramique) et sur ses 4 quarts
(zoom = écartement des quarts). Les personnages qui bougent et les sous-titres faussent un peu la mesure :
« fixe » = moins de 3 % de l'image parcourus et moins de 3 % de zoom sur le plan ; « tremblement » = trajet
total bien plus long que le déplacement net (caméra secouée)."""
import glob, json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw

D = sys.argv[1].rstrip("/")
os.makedirs(f"{D}/camera", exist_ok=True); os.makedirs(f"{D}/plans", exist_ok=True)
FPS, W, H = 15, 144, 256


def images(f):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-vf", f"fps={FPS},scale={W}:{H}", "-pix_fmt", "rgb24",
                          "-f", "rawvideo", "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)


def decalage(a, b):
    """Translation (dx, dy) de a vers b par corrélation de phase."""
    h, w = a.shape
    win = np.outer(np.hanning(h), np.hanning(w))
    A, B = np.fft.fft2((a - a.mean()) * win), np.fft.fft2((b - b.mean()) * win)
    R = A.conj() * B; R /= np.abs(R) + 1e-9
    r = np.fft.ifft2(R).real
    y, x = np.unravel_index(np.argmax(r), r.shape)
    if y > h // 2: y -= h
    if x > w // 2: x -= w
    return float(x), float(y), float(r.max())


def plans(g):
    d = np.abs(np.diff(g.astype(np.float32), axis=0)).mean(axis=(1, 2))
    cuts = [0]
    for i, v in enumerate(d):
        loc = np.median(d[max(0, i - 8):i + 8]) + 1e-3
        if v > 18 and v > 3.5 * loc and (i + 1) - cuts[-1] >= 3:
            cuts.append(i + 1)
    cuts.append(len(g))
    return cuts, d


def coupes_couleur(rgb, seuil=0.6):
    """Coupes franches : saut de l'histogramme couleur (4×4×4, par tiers d'image), maximum local.
    Calé le 21/12/2026 sur Moussa City : le saut d'intensité seul ratait des coupes entre plans de même lumière."""
    def hist(im):
        q = (im // 64).astype(int); idx = q[..., 0] * 16 + q[..., 1] * 4 + q[..., 2]
        t = im.shape[0] // 3
        return np.concatenate([np.bincount(idx[a:a + t].ravel(), minlength=64) / idx[a:a + t].size for a in (0, t, 2 * t)])
    h = np.array([hist(x) for x in rgb])
    d = np.abs(np.diff(h, axis=0)).sum(1) / 3
    cuts = [0]
    for i, v in enumerate(d):
        if v > seuil and (i + 1) - cuts[-1] >= 2 and v == d[max(0, i - 1):i + 2].max():
            cuts.append(i + 1)
    return cuts + [len(rgb)]


for f in sorted(glob.glob(f"{D}/videos/*.mp4")):
    vid = os.path.basename(f)[:-4]
    if "." in vid:
        continue
    rgb = images(f)
    g = rgb.astype(np.float32).mean(axis=3)
    cuts = coupes_couleur(rgb)
    hsv = np.array([np.asarray(Image.fromarray(im).convert("HSV")).reshape(-1, 3).mean(0) for im in rgb[::FPS]])
    res = []
    for a, b in zip(cuts[:-1], cuts[1:]):
        dx = dy = zm = trajet = 0.0
        for i in range(a, b - 1):
            x, y, _ = decalage(g[i], g[i + 1])
            q = [decalage(g[i][r:r + H // 2, c:c + W // 2], g[i + 1][r:r + H // 2, c:c + W // 2])[:2]
                 for r in (0, H // 2) for c in (0, W // 2)]
            z = ((q[1][0] + q[3][0]) - (q[0][0] + q[2][0])) / 2 / (W / 2) + ((q[2][1] + q[3][1]) - (q[0][1] + q[1][1])) / 2 / (H / 2)
            dx += x; dy += y; zm += z / 2; trajet += abs(x) + abs(y)
        net = abs(dx) + abs(dy)
        if trajet > 0.25 * (W + H) and trajet > 3 * net + 4:
            mv = "tremblement"
        elif abs(zm) > 0.03 and abs(zm) * W > net * 0.5:
            mv = "zoom avant" if zm > 0 else "zoom arrière"
        elif net > 0.03 * W:
            mv = ("panoramique " + ("gauche" if dx > 0 else "droite")) if abs(dx) >= abs(dy) else ("bascule " + ("haut" if dy > 0 else "bas"))
        else:
            mv = "fixe"
        seg = rgb[a:b]
        hs = np.asarray(Image.fromarray(seg[len(seg) // 2]).convert("HSV")).reshape(-1, 3)
        res.append({"debut": round(a / FPS, 2), "duree": round((b - a) / FPS, 2), "mouvement": mv,
                    "pan_x_pct": round(-dx / W * 100, 1), "pan_y_pct": round(-dy / H * 100, 1), "zoom_pct": round(zm * 100, 1),
                    "tremblement": round(trajet / (net + 1), 1), "lum": int(hs[:, 2].mean()), "sat": int(hs[:, 1].mean())})
    flash = [round((i + 1) / FPS, 2) for i in range(1, len(g) - 1)
             if g[i].mean() - g[i - 1].mean() > 40]
    json.dump({"duree": round(len(g) / FPS, 1), "plans": res, "flashs": flash,
               "lum_moy": round(float(hsv[:, 2].mean())), "sat_moy": round(float(hsv[:, 1].mean()))},
              open(f"{D}/camera/{vid}.json", "w"), ensure_ascii=False)
    # planche : 3 images par plan (début, milieu, fin), 4 plans par ligne
    tw, th = 96, 170
    n = len(res); cols = 4; rows = (n + cols - 1) // cols
    P = Image.new("RGB", (cols * (3 * tw + 10), rows * (th + 16)), "white"); dr = ImageDraw.Draw(P)
    for k, p in enumerate(res):
        a = int(p["debut"] * FPS); b = a + max(1, int(p["duree"] * FPS))
        x0, y0 = (k % cols) * (3 * tw + 10), (k // cols) * (th + 16)
        for j, i in enumerate((a, (a + b) // 2, b - 1)):
            P.paste(Image.fromarray(rgb[min(i, len(rgb) - 1)]).resize((tw, th)), (x0 + j * tw, y0 + 16))
        dr.text((x0 + 2, y0 + 2), f"{k + 1}. {p['debut']:.1f}s +{p['duree']:.1f} {p['mouvement']}", fill="black")
    P.save(f"{D}/plans/{vid}.jpg", quality=80)
    durs = [p["duree"] for p in res]
    print(vid, f"{len(res)} plans, médiane {np.median(durs):.2f} s", flush=True)
