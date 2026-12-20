#!/usr/bin/env python3
"""Planche « contre-jour » (Lumière v6, 16/12/2026) : par plan corrigé, une ligne = pour chaque instant v9 | v10, puis la tête
agrandie v9 | v10 (disque des masques) et une image de référence « The Black Orb » proche.

  python3 outils/planche_contrejour.py <v9.mp4> <dossier v10 rendu par liste> <liste.json> <sortie.jpg>

`liste.json` = props de RelectureFlamme ({"liste": [[plan, instant], …]}), 3 instants par plan, dans l'ordre de la planche ;
le dossier v10 = rendu de RelectureFlamme avec ces props (--sequence). Mesures écrites sous chaque image : luminance médiane
du visage et rapport fond / visage.
"""
import io, json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MASQ = os.path.join(RACINE, "out/t4/flamme/masques-v9")
P = json.load(open(os.path.join(RACINE, "episodes/a22-flamme-blanche/plans.json")))["plans"]
N = [p["n"] for p in P]
REF = lambda f: os.path.join(RACINE, "out/t4/ref/lumiere", f + ".jpg")
REFS = {"3c": "jour-3", "5d": "ref-crepuscule", "5b": "visage-3", "3b": "ref-jour", "2b": "visage-1", "1b": "ref-grosplan", "1c": "ref-jour"}
TITRES = {"3c": "3c maçon « remparts » (capture 1)", "5d": "5d « tout le monde » (capture 2)", "5b": "5b allumeur « lanternes »",
          "3b": "3b maçon « terre »", "2b": "2b fontainière", "1b": "1b général", "1c": "1c armée"}
YW = np.array([0.2126, 0.7152, 0.0722])
H = 420; W = H * 9 // 16; Z = 300
try: F = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Bold.ttf", 22); f = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial.ttf", 16)
except OSError: F = f = ImageFont.load_default()

def bornes(n): i = N.index(n); return P[i]["t"], (P[i + 1]["t"] if i + 1 < len(P) else 82.5)
def video(src, t):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{t:.3f}", "-i", src, "-frames:v", "1", "-f", "image2pipe", "-vcodec", "png", "-"], capture_output=True).stdout
    return Image.open(io.BytesIO(raw)).convert("RGB").resize((1080, 1920))
def masque(n, t):
    a, b = bornes(n); best = None
    for k in range(int(a / 0.5), int(b / 0.5) + 2):
        fm = os.path.join(MASQ, f"element-{k:03d}.png")
        if not (a <= k * 0.5 < b) or not os.path.exists(fm): continue
        m = np.asarray(Image.open(fm).convert("RGB").resize((1080, 1920))).astype(np.int16)
        mm = (m[..., 0] > 140) & (m[..., 2] > 140) & (m[..., 1] < 100)
        if mm.sum() > 400 and (best is None or abs(k * 0.5 - t) < best[0]): best = (abs(k * 0.5 - t), mm)
    return best[1] if best else None
def mesure(im, mm):
    Y = (np.asarray(im).astype(np.float32) / 255) @ YW
    ys, xs = np.nonzero(mm); cy, cx = ys.mean(), xs.mean(); r = np.sqrt(mm.sum() / np.pi)
    yy, xx = np.mgrid[0:1920, 0:1080]; d = np.hypot(yy - cy, xx - cx)
    v = np.median(Y[mm]); fo = np.median(Y[(d > 1.5 * r) & (d < 3.2 * r)])
    return v, fo / max(v, 1e-3), (cx, cy, r)

def main():
    mp4, dossier, liste, sortie = sys.argv[1:5]
    L = json.load(open(liste))["liste"]
    fs = sorted(x for x in os.listdir(dossier) if x.endswith((".jpeg", ".jpg", ".png")))
    lignes, k = [], 0
    while k < len(L):
        n = L[k][0]; grp = [(j, u) for j, (m, u) in enumerate(L) if m == n]; k = grp[-1][0] + 1
        cases, zoom = [], None
        for j, u in grp:
            a, b = bornes(n); t = a + (b - a) * u
            i9 = video(mp4, t); i10 = Image.open(os.path.join(dossier, fs[j])).convert("RGB").resize((1080, 1920))
            mm = masque(n, t); txt = ["", ""]
            if mm is not None:
                (v9, r9, c), (v10, r10, _) = mesure(i9, mm), mesure(i10, mm)
                txt = [f"visage {v9:.2f} · fond/visage {r9:.1f}", f"visage {v10:.2f} · fond/visage {r10:.1f}"]
                if zoom is None or abs(u - 0.5) < 0.2:
                    x, y, r = c; s = max(2.4 * r, 150); box = (int(x - s), int(y - 1.1 * s), int(x + s), int(y + 0.9 * s))
                    zoom = (i9.crop(box).resize((Z, Z)), i10.crop(box).resize((Z, Z)))
            cases.append((i9.resize((W, H)), i10.resize((W, H)), txt, t))
        larg = len(cases) * (2 * W + 16) + (2 * Z + 16 if zoom else 0) + W + 10
        C = Image.new("RGB", (larg, H + 70), (16, 16, 18)); d = ImageDraw.Draw(C)
        d.text((8, 6), TITRES.get(n, n), font=F, fill=(255, 235, 170)); x0 = 0
        for a9, a10, txt, t in cases:
            C.paste(a9, (x0, 40)); C.paste(a10, (x0 + W + 4, 40))
            d.text((x0 + 4, 44), f"v9  {t:.2f} s", font=f, fill=(255, 255, 255)); d.text((x0 + W + 8, 44), "v10", font=f, fill=(140, 255, 160))
            d.text((x0 + 2, H + 44), txt[0], font=f, fill=(220, 220, 220)); d.text((x0 + W + 6, H + 44), txt[1], font=f, fill=(140, 255, 160))
            x0 += 2 * W + 16
        if zoom:
            C.paste(zoom[0], (x0, 40)); C.paste(zoom[1], (x0 + Z + 4, 40)); d.text((x0 + 4, 44), "tête v9", font=f, fill=(255, 255, 255)); d.text((x0 + Z + 8, 44), "tête v10", font=f, fill=(140, 255, 160)); x0 += 2 * Z + 16
        if n in REFS:
            r = Image.open(REF(REFS[n])).convert("RGB"); r = (lambda q: q.crop(((q.size[0] - W) // 2, 0, (q.size[0] - W) // 2 + W, H)))(r.resize((int(r.size[0] * H / r.size[1]), H))) if r.size[0] * H / r.size[1] >= W else r.resize((W, H))
            C.paste(r, (x0, 40)); d.text((x0 + 4, 44), "référence", font=f, fill=(255, 200, 120))
        lignes.append(C)
    Wt = max(c.size[0] for c in lignes); S = Image.new("RGB", (Wt, sum(c.size[1] for c in lignes)), (16, 16, 18)); y = 0
    for c in lignes: S.paste(c, (0, y)); y += c.size[1]
    S.save(sortie, quality=88); print(sortie, S.size)

if __name__ == "__main__": main()
