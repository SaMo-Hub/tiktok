"""Sauts image à image dans des fenêtres autour des têtes (« Le pont d'une seule fois » p2, et tout épisode qui écrit un tetes.json).

Usage (depuis essais/style-roblox) :
  /usr/bin/python3 outils/sauts_tetes.py <video.mp4> <tetes.json> [--detail] [--json sortie.json]
`tetes.json` (outils/controle_pont_p2.ts) donne, image par image, le plan et la position à l'écran (1080 × 1920) du centre et du
rayon de chaque tête. Pour chaque tête visible, hors coupes (l'image d'avant et celle d'après sont du même plan) :
  - d  = différence moyenne (niveaux de gris, vidéo réduite à 540 × 960) entre l'image et la précédente, dans la fenêtre de la tête ;
  - ar = aller-retour : l'image diffère de ses deux voisines, qui se ressemblent entre elles (|f+1 − f−1| < 0,6 × min(d, d+1)) ;
  - j  = suivi du contenu de la fenêtre par corrélation de phase (déplacement image à image, px à l'échelle 1080) ; saut = 2e différence.
Pic isolé : d > 3 × la médiane du plan pour cette tête et d > 5, ou aller-retour franc, ou saut j > max(4 px, 10 % du rayon) et > 3 × la
médiane locale. Les images à flash global (différence moyenne de toute l'image > 14) sont ignorées.
"""
import json, subprocess, sys
import numpy as np

vid, tj = sys.argv[1], sys.argv[2]
DETAIL = "--detail" in sys.argv
JS = sys.argv[sys.argv.index("--json") + 1] if "--json" in sys.argv else None
W, H, S = 540, 960, 2.0
T = json.load(open(tj))
IM = {im["f"]: im for im in T["images"]}
NF = max(IM) + 1
p = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-i", vid, "-frames:v", str(NF + 1), "-vf", f"scale={W}:{H},format=gray", "-f", "rawvideo", "-"], stdout=subprocess.PIPE)
fr = []
def lire():
    b = p.stdout.read(W * H)
    return None if len(b) < W * H else np.frombuffer(b, np.uint8).reshape(H, W).astype(np.float32)
def fen(h):
    r = max(18, 1.25 * h["r"] / S)
    x0, x1 = int(max(0, h["x"] / S - r)), int(min(W, h["x"] / S + r))
    y0, y1 = int(max(0, h["y"] / S - r * 1.1)), int(min(H, h["y"] / S + r * 0.9))
    return (x0, x1, y0, y1) if x1 - x0 > 8 and y1 - y0 > 8 else None
def phase(a, b):
    a = a - a.mean(); b = b - b.mean()
    wy, wx = np.hanning(a.shape[0])[:, None], np.hanning(a.shape[1])[None, :]
    A, B = np.fft.fft2(a * wy * wx), np.fft.fft2(b * wy * wx)
    R = A * np.conj(B); R /= np.abs(R) + 1e-6
    c = np.fft.ifft2(R).real
    iy, ix = np.unravel_index(np.argmax(c), c.shape)
    dy = iy if iy < a.shape[0] / 2 else iy - a.shape[0]; dx = ix if ix < a.shape[1] / 2 else ix - a.shape[1]
    # sous-pixel (parabole)
    def para(m, z, pp):
        return 0 if (m - 2 * z + pp) == 0 else 0.5 * (m - pp) / (m - 2 * z + pp)
    h, w = c.shape
    sy = para(c[(iy - 1) % h, ix], c[iy, ix], c[(iy + 1) % h, ix]); sx = para(c[iy, (ix - 1) % w], c[iy, ix], c[iy, (ix + 1) % w])
    return (dx + sx) * S, (dy + sy) * S
prev2, prev, cur = None, lire(), lire()
mes = {}   # (plan, nom) -> list of dict(f, d, s, jx, jy, r)
f = 1
while cur is not None:
    nxt = lire()
    im, imp, imn = IM.get(f), IM.get(f - 1), IM.get(f + 1)
    if im and imp and imp["plan"] == im["plan"] and prev is not None:
        glob = float(np.abs(cur - prev).mean())
        for h in im["tetes"]:
            if not h["dans"]: continue
            w = fen(h)
            if not w: continue
            x0, x1, y0, y1 = w
            a, b = prev[y0:y1, x0:x1], cur[y0:y1, x0:x1]
            d = float(np.abs(b - a).mean())
            s = float(np.abs(nxt[y0:y1, x0:x1] - a).mean()) if (nxt is not None and imn and imn["plan"] == im["plan"]) else None
            dn = float(np.abs(nxt[y0:y1, x0:x1] - b).mean()) if s is not None else None
            jx, jy = phase(b, a)
            mes.setdefault((im["plan"], h["nom"]), []).append(dict(f=f, d=d, s=s, dn=dn, jx=jx, jy=jy, r=h["r"], g=glob))
    prev2, prev, cur = prev, cur, nxt; f += 1
p.wait()
pics, resume = [], {}
for (pl, nom), L in mes.items():
    ds = np.array([m["d"] for m in L]); med = float(np.median(ds)) + 0.5
    n = 0; jmax = 0.0; dmax = 0.0
    for i, m in enumerate(L):
        if m["g"] > 14: continue
        why = []
        if m["d"] > 3 * med and m["d"] > 5: why.append(f"d {m['d']:.1f} (méd {med:.1f})")
        if m["s"] is not None and m["d"] > 4 and m["dn"] > 4 and m["s"] < 0.6 * min(m["d"], m["dn"]): why.append(f"aller-retour {m['d']:.1f}/{m['dn']:.1f} vs {m['s']:.1f}")
        if 0 < i < len(L) - 1 and L[i - 1]["f"] == m["f"] - 1 and L[i + 1]["f"] == m["f"] + 1:
            jx = L[i + 1]["jx"] - m["jx"]; jy = L[i + 1]["jy"] - m["jy"]; j = (jx * jx + jy * jy) ** 0.5
            loc = [((L[k + 1]["jx"] - L[k]["jx"]) ** 2 + (L[k + 1]["jy"] - L[k]["jy"]) ** 2) ** 0.5 for k in range(max(0, i - 7), min(len(L) - 1, i + 8)) if k != i]
            lm = float(np.median(loc)) if loc else 0
            jmax = max(jmax, j)
            if j > max(4.0, 0.10 * m["r"]) and j > 3 * lm + 1: why.append(f"saut {j:.1f} px (méd {lm:.1f})")
        dmax = max(dmax, m["d"])
        if why:
            n += 1; pics.append((m["f"], pl, nom, "; ".join(why)))
    resume[(pl, nom)] = dict(n=n, images=len(L), dmax=round(dmax, 1), jmax=round(jmax, 1), med=round(med, 1))
plans = []
for x in T["plans"]:
    if x["n"] not in plans: plans.append(x["n"])
tot = 0
print("plan   tête          images  pics  d max  méd  saut max (px)")
for pl in plans:
    for (q, nom), r in resume.items():
        if q != pl: continue
        tot += r["n"]
        print(f"{pl:6} {nom:12} {r['images']:6} {r['n']:5}  {r['dmax']:5}  {r['med']:4}  {r['jmax']}")
print(f"TOTAL pics isolés sur les têtes : {tot}")
if DETAIL or tot < 80:
    for f, pl, nom, why in sorted(pics):
        print(f"  image {f:5} ({f / 30:6.2f} s) {pl:5} {nom:10} {why}")
if JS: json.dump({"pics": [dict(f=f, plan=pl, nom=nom, pourquoi=w) for f, pl, nom, w in sorted(pics)], "resume": {f"{a}|{b}": r for (a, b), r in resume.items()}}, open(JS, "w"), ensure_ascii=False, indent=1)
