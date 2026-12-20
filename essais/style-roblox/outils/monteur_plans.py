"""Tournage « images fixes » (22/11/2026, style craftee_films) : fabrique les images d'un épisode à partir d'une
image fixe par plan, avec le mouvement de caméra fait au montage (zoom avant, recul, panoramique, à-coup).
Les personnages ne bougent pas (poses fixes, comme les références) ; une 2ᵉ image « bouche ouverte » alterne
avec la 1ʳᵉ quand le personnage du plan parle (énergie de voix.wav pendant ses répliques, lignes.json).

python3 outils/monteur_plans.py episodes/<slug>
Lit episodes/<slug>/plans.json : {"plans": [{"debut": s, "fin": s, "image": "fixes/3.jpg", "bouche": "fixes/4.jpg"|null,
  "qui": "mere"|null, "mouvement": "pousse"|"rapide"|"recul"|"fixe"|"pano_g"|"pano_d"|"secousse", "centre": [x, y] (0-1),
  "zoom": 1.12}]}   (les plans se suivent ; le dernier va jusqu'à la fin de la voix)
Écrit episodes/<slug>/images/<n>.jpg (30 images/s, 1080 × 1920) pour la composition EpisodeRoblox."""
import json, math, os, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image

D = sys.argv[1].rstrip("/"); FPS = 30; W, H = 1080, 1920
P = json.load(open(f"{D}/plans.json"))["plans"]
L = json.load(open(f"{D}/lignes.json"))
duree = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f"{D}/voix.wav"])) + 0.3
N = int(duree * FPS)

# énergie de la voix par image (pour la bouche)
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{D}/voix.wav", "-ac", "1", "-ar", "24000", "-f", "s16le", "-"], capture_output=True).stdout
x = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
hop = 24000 // FPS
nrj = np.array([np.sqrt(np.mean(x[i * hop:(i + 1) * hop] ** 2)) if (i + 1) * hop <= len(x) else 0 for i in range(N)])
seuil = np.percentile(nrj[nrj > 0.003], 45) if (nrj > 0.003).any() else 0.02


def parle(qui, t, f):
    if not qui:
        return False
    for l in L:
        if l["qui"] == qui and l["debut"] <= t <= l["fin"]:
            # ouverte au-dessus du seuil, sans clignoter plus vite que 8 fois/s : on regarde l'image paire
            g = f - (f % 2)
            return nrj[min(g, N - 1)] > seuil
    return False


def doux(u):
    u = min(max(u, 0), 1); return u * u * (3 - 2 * u)


def cadre(pl, u, t):
    """→ (zoom, cx, cy) au temps relatif u (0-1) du plan, t secondes depuis son début."""
    m = pl.get("mouvement", "pousse"); z1 = pl.get("zoom", 1.12); cx, cy = pl.get("centre", [0.5, 0.45])
    if m == "fixe":
        return 1.0, cx, cy
    if m == "pousse":
        return 1 + (z1 - 1) * doux(u), cx, cy
    if m == "rapide":            # à-coup de zoom en 0,35 s puis presque fixe
        return 1 + (z1 + 0.1 - 1) * doux(t / 0.35) + 0.03 * u, cx, cy
    if m == "recul":
        return z1 - (z1 - 1) * doux(u), cx, cy
    if m in ("pano_g", "pano_d"):
        s = -1 if m == "pano_g" else 1
        return z1, cx + s * 0.06 * (doux(u) - 0.5), cy
    if m == "secousse":
        return z1 + 0.02 * math.sin(t * 40) * max(0, 1 - t / 0.5), cx + 0.01 * math.sin(t * 53) * max(0, 1 - t / 0.5), cy
    return 1.0, cx, cy


_cache = {}


def charge(chemin):
    if chemin not in _cache:
        _cache.clear()   # un plan à la fois par processus
        _cache[chemin] = Image.open(os.path.join(D, chemin)).convert("RGB").resize((W, H), Image.LANCZOS)
    return _cache[chemin]


def image(f):
    t = f / FPS
    k = max(i for i, pl in enumerate(P) if pl["debut"] <= t or i == 0)
    pl = P[k]; fin = P[k + 1]["debut"] if k + 1 < len(P) else duree
    u = (t - pl["debut"]) / max(fin - pl["debut"], 0.01)
    src = pl["bouche"] if pl.get("bouche") and parle(pl.get("qui"), t, f) else pl["image"]
    im = charge(src)
    z, cx, cy = cadre(pl, u, t - pl["debut"])
    w, h = W / z, H / z
    x0 = min(max(cx * W - w / 2, 0), W - w); y0 = min(max(cy * H - h / 2, 0), H - h)
    out = im.resize((W, H), Image.BICUBIC, box=(x0, y0, x0 + w, y0 + h)) if z > 1.001 else im
    out.save(f"{D}/images/{f}.jpg", quality=92)


if __name__ == "__main__":
    os.makedirs(f"{D}/images", exist_ok=True)
    for f in os.listdir(f"{D}/images"):
        if f.endswith(".jpg"): os.remove(f"{D}/images/{f}")
    # par blocs consécutifs pour profiter du cache d'image de chaque processus
    with ProcessPoolExecutor(6) as ex:
        list(ex.map(image, range(N), chunksize=60))
    print(N, "images,", len(P), "plans,", f"{duree:.1f} s")
