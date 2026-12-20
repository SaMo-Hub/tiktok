#!/usr/bin/env python3
"""Brûlures de lumière : pourcentage de pixels brûlés (blancs : luminance ≥ 0,96, ou canal max ≥ 250 devenu presque blanc) par plan, sur toute l'image et
sur les visages, p99 de luminance, saturation moyenne et noirs (pour vérifier qu'une correction ne rend pas l'image terne).

  python3 outils/brulures.py <video.mp4 | dossier d'images> [--pas 0.5] [--plans plans.json] [--masques dossier] [--planche sortie.jpg]
  python3 outils/brulures.py --comparer avant.mp4 apres.mp4 --planche sortie.jpg [--plans …] [--masques …]

- Une image toutes les `pas` secondes (dossier : image i = instant i × pas, ordre alphabétique).
- `--plans` : JSON {"plans": [{"n", "t"}…]} (a22 : episodes/a22-flamme-blanche/plans.json) ; sinon coupes détectées par ffmpeg.
- `--masques` : images de même cadence où la tête du sujet est un disque magenta (RelectureFlamme `{"pas":0.5,"repere":true}`) ;
  sinon zone « visage » devinée par la couleur de peau (à prendre comme indication : un mur éclairé à la bougie passe pour de la peau).
- `--planche` : les 20 pires images, brûlé sur visage en rouge, ailleurs en cyan, zone visage cerclée de magenta ;
  avec `--comparer`, chaque case = avant | après au même instant (les 20 pires de l'avant).
"""
import json, os, re, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H = 540, 960
args = sys.argv[1:]
def opt(nom, defaut=None):
    if nom in args:
        i = args.index(nom); v = args[i + 1]; del args[i:i + 2]; return v
    return defaut
PAS = float(opt("--pas", "0.5")); PLANS = opt("--plans"); MASQ = opt("--masques"); PLANCHE = opt("--planche")
TEXTE = "--avec-texte" not in args   # par défaut, les sous-titres ne comptent pas
if not TEXTE: args.remove("--avec-texte")
COMP = "--comparer" in args
if COMP: args.remove("--comparer")

def images(src):
    if os.path.isdir(src):
        fs = sorted(f for f in os.listdir(src) if re.search(r"\.(jpe?g|png)$", f, re.I))
        return [np.asarray(Image.open(os.path.join(src, f)).convert("RGB").resize((W, H), Image.BILINEAR)) for f in fs]
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-vf", f"fps=1/{PAS}:start_time=0:round=down,scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
    return list(np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3))

def coupes(src):
    if os.path.isdir(src): return [0.0]
    e = subprocess.run(["ffmpeg", "-i", src, "-vf", "scale=180:320,select='gt(scene,0.3)',showinfo", "-f", "null", "-"], capture_output=True, text=True).stderr
    return [0.0] + [float(x) for x in re.findall(r"pts_time:([\d.]+)", e)]

def dilate(m, r):
    o = m.copy()
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            if dx * dx + dy * dy <= r * r: o |= np.roll(np.roll(m, dy, 0), dx, 1)
    return o

def texte(Y, r=12):
    """Sous-titres blancs à contour noir : pixel clair avec du noir à moins de r px des deux côtés (gauche-droite ou haut-bas).
    Une source de lumière a un halo autour d'elle, jamais du noir franc tout près."""
    d = Y < 0.08
    def cote(axe, sens):
        o = np.zeros_like(d)
        for k in range(1, r + 1): o |= np.roll(d, sens * k, axe)
        return o
    return (cote(1, 1) & cote(1, -1)) | (cote(0, 1) & cote(0, -1))

def peau(f):
    x = f.astype(np.float32) / 255; r, g, b = x[..., 0], x[..., 1], x[..., 2]
    mx, mn = x.max(-1), x.min(-1); s = (mx - mn) / (mx + 1e-6)
    return (r >= g) & (g >= b) & (s > 0.15) & (s < 0.72) & (mx > 0.35) & ((g - b) > 0.25 * (r - b))

def mesure(f, masque=None):
    x = f.astype(np.float32) / 255
    Y = x @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    mx, mn = x.max(-1), x.min(-1); S = (mx - mn) / (mx + 1e-6); sat = S.mean()
    # brûlé = blanc : luminance ≥ 0,96, ou canal max ≥ 250 qui a perdu sa couleur (saturation < 0,3). Un orange franc à R = 255
    # (murs à la bougie, flammes) n'est pas compté : la référence en est pleine. `canal` = tous les canaux max ≥ 250, pour info.
    cl = f.max(-1) >= 250
    br = (Y >= 0.96) | (cl & (S < 0.3))
    if TEXTE: br &= ~texte(Y)
    if masque is not None: zone = masque
    else:
        sk = peau(f); zone = sk | (br & dilate(sk, 4))
    zt = zone.sum()
    # « clair » = presque blanc : luminance ≥ 0,82 (peau crème, sans modelé ; un orange franc vif reste sous 0,7)
    clair = (Y >= 0.82) & ~br
    if TEXTE: clair &= ~texte(Y)
    return dict(clair=(100 * ((clair | br) & zone).sum() / zt) if zt > 0.002 * zone.size else None, canal=100 * cl.mean(), glob=100 * br.mean(), visage=(100 * (br & zone).sum() / zt) if zt > 0.002 * zone.size else None,
                p99=float(np.percentile(Y, 99)), sat=float(sat), noirs=100 * float((Y < 0.05).mean()), lum=float(Y.mean()), br=br, zone=zone)

def masques(n):
    if not MASQ: return [None] * n
    ims = images(MASQ); out = []
    for i in range(n):
        if i >= len(ims): out.append(None); continue
        m = ims[i].astype(np.int16); mm = (m[..., 0] > 140) & (m[..., 2] > 140) & (m[..., 1] < 100) & (m[..., 0] - m[..., 1] > 80)
        out.append(mm if mm.mean() > 0.0015 else np.zeros_like(mm))
    return out

def plans(src, n):
    if PLANS:
        P = json.load(open(PLANS))["plans"]; return [(p["n"], p["t"]) for p in P]
    return [(f"c{i + 1}", t) for i, t in enumerate(coupes(src))]

def plan_de(P, t):
    k = 0
    for j, (_, t0) in enumerate(P):
        if t >= t0 - 1e-3: k = j
    return P[k][0]

def analyse(src):
    F = images(src); M = masques(len(F)); P = plans(src, len(F))
    R = []
    for i, f in enumerate(F):
        m = mesure(f, M[i] if MASQ else None); m.update(i=i, t=i * PAS, plan=plan_de(P, i * PAS)); R.append(m)
    return F, R, P

def tableau(R, P, titre):
    print(f"\n{titre}\n{'plan':>5} {'n':>3} {'canal%':>7} {'brûlé %':>8} {'visage %':>9} {'vis>.82':>8} {'p99':>6} {'sat':>5} {'noirs %':>8}")
    lignes = []
    for nom, _ in P:
        q = [r for r in R if r["plan"] == nom]
        if not q: continue
        v = [r["visage"] for r in q if r["visage"] is not None]; vc = [r["clair"] for r in q if r["clair"] is not None]
        L = dict(clair=max(vc) if vc else None, plan=nom, n=len(q), canal=np.mean([r["canal"] for r in q]), glob=np.mean([r["glob"] for r in q]), visage=max(v) if v else None, p99=max(r["p99"] for r in q),
                 sat=np.mean([r["sat"] for r in q]), noirs=np.mean([r["noirs"] for r in q]))
        lignes.append(L)
        print(f"{nom:>5} {L['n']:>3} {L['canal']:>7.2f} {L['glob']:>8.2f} {('%.2f' % L['visage']) if v else '—':>9} {('%.1f' % L['clair']) if vc else '—':>8} {L['p99']:>6.3f} {L['sat']:>5.3f} {L['noirs']:>8.1f}")
    v = [r["visage"] for r in R if r["visage"] is not None]; vc = [r["clair"] for r in R if r["clair"] is not None]
    print(f"TOTAL images {len(R)} · brûlé moyen {np.mean([r['glob'] for r in R]):.2f} % · visage moyen {np.mean(v) if v else 0:.2f} % "
          f"(max {max(v) if v else 0:.2f}, > 1 % : {sum(x > 1 for x in v)}/{len(v)}) · visage clair (Y ≥ 0,82) moyen {np.mean(vc) if vc else 0:.1f} % (max {max(vc) if vc else 0:.1f}) · canal ≥ 250 {np.mean([r['canal'] for r in R]):.2f} % · p99 moyen {np.mean([r['p99'] for r in R]):.3f} · "
          f"saturation {np.mean([r['sat'] for r in R]):.3f} · noirs {np.mean([r['noirs'] for r in R]):.1f} % · luminance {np.mean([r['lum'] for r in R]):.3f}")
    return lignes

def vignette(f, r, w=216):
    im = f.copy()
    im[dilate(r["zone"], 2) & ~r["zone"]] = (255, 0, 255)
    im[r["br"] & r["zone"]] = (255, 30, 30); im[r["br"] & ~r["zone"]] = (0, 230, 255)
    return Image.fromarray(im).resize((w, int(w * H / W)), Image.BILINEAR)

def score(r): return (r["visage"] or 0) * 3 + r["glob"]

try: FT = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Bold.ttf", 15)
except Exception: FT = ImageFont.load_default()

def planche(cases, sortie, cols=5):
    w0, h0 = cases[0][0].size; ch = h0 + 40
    im = Image.new("RGB", (cols * (w0 + 8), ((len(cases) + cols - 1) // cols) * (ch + 8)), "#111"); d = ImageDraw.Draw(im)
    for k, (v, txt) in enumerate(cases):
        x, y = (k % cols) * (w0 + 8), (k // cols) * (ch + 8); im.paste(v, (x, y + 40))
        for j, l in enumerate(txt.split("\n")): d.text((x + 3, y + 2 + j * 18), l, fill="#cfefff", font=FT)
    im.save(sortie, quality=88); print("planche :", sortie)

if COMP:
    A, B = args[0], args[1]
    Fa, Ra, P = analyse(A); Fb, Rb, _ = analyse(B)
    tableau(Ra, P, f"AVANT {A}"); tableau(Rb, P, f"APRÈS {B}")
    if PLANCHE:
        pires = sorted(range(min(len(Ra), len(Rb))), key=lambda i: -score(Ra[i]))[:20]; pires.sort()
        cases = []
        for i in pires:
            a, b = vignette(Fa[i], Ra[i], 180), vignette(Fb[i], Rb[i], 180)
            c = Image.new("RGB", (a.width * 2 + 4, a.height), "#111"); c.paste(a, (0, 0)); c.paste(b, (a.width + 4, 0))
            fv = lambda r: "—" if r["visage"] is None else f"{r['visage']:.1f}"
            cases.append((c, f"{Ra[i]['t']:.1f}s plan {Ra[i]['plan']}  avant | après\nimg {Ra[i]['glob']:.1f}→{Rb[i]['glob']:.1f}%  visage {fv(Ra[i])}→{fv(Rb[i])}%"))
        planche(cases, PLANCHE, 4)
else:
    F, R, P = analyse(args[0]); tableau(R, P, args[0])
    if PLANCHE:
        pires = sorted(range(len(R)), key=lambda i: -score(R[i]))[:20]; pires.sort()
        planche([(vignette(F[i], R[i]), f"{R[i]['t']:.1f}s plan {R[i]['plan']}\nimg {R[i]['glob']:.1f}%  visage {'—' if R[i]['visage'] is None else '%.1f' % R[i]['visage']}%") for i in pires], PLANCHE)
