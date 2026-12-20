#!/usr/bin/env python3
"""Contraste d'une image ou d'une vidéo contre la référence « The Black Orb » (Lumière v5, 16/12/2026).

  python3 outils/contraste.py ref                      # 4 vidéos de référence (une image / 0,5 s) + images de référence par lieu
  python3 outils/contraste.py nous <dossier|mp4> [--masques out/t4/flamme/masques-v6] [--json sortie.json]
  python3 outils/contraste.py comparer ref.json v7.json v8.json   # tableau référence / v7 / v8, global et par lieu

Mesures par image (luminance Rec. 709 en sRGB, 0…1) : écart type, part < 0,08 (bouché) et > 0,85 (très clair), moyenne des 30 %
les plus sombres, médiane, déciles, saturation, teinte moyenne des ombres (30 % les plus sombres) et des lumières (10 % les plus clairs).
Visages : rapport clair / ombre = p90 / p10 de la luminance dans le disque magenta des masques (RelectureFlamme `repere`) ;
sans masque (référence), sur la peau devinée (zone de peau élargie, plus grosse tache) : indicatif, même méthode des deux côtés.
Lieux (a22) : plan → lieu lu dans src/t4/FlammeBlanche.tsx ; salle « sombre » = plans 36 à 54 (orbe sombre).
"""
import json, os, re, subprocess, sys, glob
import numpy as np
from PIL import Image

W, H = 270, 480
RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REF_VIDEOS = sorted(glob.glob(os.path.join(RACINE, "references/black-orb/*.mp4")))
R = lambda *p: os.path.join(RACINE, "out/t4/ref", *p)
# images de référence par lieu (relevées à la main sur la référence : même genre de lumière que nos lieux)
REF_LIEUX = {
    "salle": glob.glob(R("lumiere/salle-*.jpg")) + glob.glob(R("decors/salle/*.jpg")),
    "salle-sombre": glob.glob(R("lumiere/violet-*.jpg")) + glob.glob(R("lumiere/pouvoir-*.jpg")),
    "chaumiere": glob.glob(R("lumiere/bougies-*.jpg")) + glob.glob(R("decors/chaumiere/*.jpg")),
    "village": glob.glob(R("lumiere/jour-*.jpg")) + glob.glob(R("decors/village/*.jpg")),
    "nuit": glob.glob(R("lumiere/nuit-*.jpg")) + glob.glob(R("decors/nuit/*.jpg")) + glob.glob(R("decors/facade-nuit/*.jpg")),
    "vide": glob.glob(R("lumiere/vide-*.jpg")) + glob.glob(R("decors/vide/*.jpg")),
}
YW = np.array([0.2126, 0.7152, 0.0722], np.float32)

def video(src, pas=0.5):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-vf", f"fps=1/{pas}:round=down,scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
    return list(np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3))

def lire(f): return np.asarray(Image.open(f).convert("RGB").resize((W, H), Image.BILINEAR))

def dossier(d):
    fs = sorted(f for f in os.listdir(d) if re.search(r"\.(jpe?g|png)$", f, re.I))
    return [lire(os.path.join(d, f)) for f in fs]

def peau(x):
    r, g, b = x[..., 0], x[..., 1], x[..., 2]
    mx, mn = x.max(-1), x.min(-1); s = (mx - mn) / (mx + 1e-6)
    return (r >= g) & (g >= b) & (s > 0.12) & (s < 0.75) & (mx > 0.12) & ((g - b) > 0.2 * (r - b))

def masque_magenta(f):
    m = f.astype(np.int16)
    mm = (m[..., 0] > 140) & (m[..., 2] > 140) & (m[..., 1] < 100) & (m[..., 0] - m[..., 1] > 80)
    return mm if mm.mean() > 0.002 else None

def bandes_texte(Y):
    """sous-titres blancs bordés de noir (vidéo finale) : exclus, comme dans brulures.py"""
    d = Y < 0.08; o = np.zeros_like(d)
    for k in range(1, 7): o |= np.roll(d, k, 1) & np.roll(d, -k, 1)
    return (Y > 0.9) & o

def mesure(f, zone_visage=None):
    x = f.astype(np.float32) / 255
    Y = x @ YW; ok = ~bandes_texte(Y); y = Y[ok]
    mx, mn = x.max(-1), x.min(-1); S = ((mx - mn) / (mx + 1e-6))[ok]
    q30, q90 = np.percentile(y, 30), np.percentile(y, 90)
    xs = x[ok]
    om = xs[y <= q30].mean(0); lu = xs[y >= q90].mean(0)
    d = dict(ecart=float(y.std()), bouche=100 * float((y < 0.08).mean()), clair=100 * float((y > 0.85).mean()),
             ombre30=float(y[y <= q30].mean()), med=float(np.median(y)), moy=float(y.mean()), sat=float(S.mean()),
             deciles=[float(v) for v in np.percentile(y, [10, 30, 50, 70, 90])], t_ombres=[float(v) for v in om], t_lumieres=[float(v) for v in lu])
    z = zone_visage
    if z is None:
        sk = peau(x)
        if sk.mean() > 0.004:
            # plus grosse tache de peau (étiquetage simple par remplissage sur une grille réduite)
            z = sk
    if z is not None and z.sum() > 60:
        v = Y[z & ok]
        if v.size > 60:
            p10, p90 = np.percentile(v, 10), np.percentile(v, 90)
            d["visage"] = float((p90 + 0.02) / (p10 + 0.02)); d["visage_ombre"] = float(p10); d["visage_clair"] = float(p90)
    return d

def lieux_a22():
    src = open(os.path.join(RACINE, "src/t4/FlammeBlanche.tsx")).read()
    L = dict(re.findall(r'n: "([0-9a-z]+)", t: [^\n]*?lieu: ([A-Z]+)', src))
    nom = {"S": "salle", "CH": "chaumiere", "VG": "village", "TE": "nuit", "CO": "nuit", "VI": "vide"}
    P = json.load(open(os.path.join(RACINE, "episodes/a22-flamme-blanche/plans.json")))["plans"]
    out = []
    for p in P:
        # v9 : plans d'orbe (planOrbe : o1-o4, 1a-4a) et plans du village nommés à part → salle / village par défaut
        l = nom.get(L.get(p["n"], ""), "salle" if re.match(r"o\d|\da$|4c|5a|6a", p["n"]) else "village")
        num = int((re.match(r"\d+", p["n"]) or re.match(r"o?(\d+)", p["n"])).group(0).lstrip("o") or 0)
        if l == "salle" and 36 <= num <= 54: l = "salle-sombre"
        out.append((p["t"], p["n"], l))
    return out

def plan_de(P, t):
    k = P[0]
    for p in P:
        if t >= p[0] - 1e-3: k = p
    return k

def agreger(M):
    if not M: return {}
    a = {}
    for k in ["ecart", "bouche", "clair", "ombre30", "med", "moy", "sat"]: a[k] = float(np.mean([m[k] for m in M]))
    for k in ["deciles", "t_ombres", "t_lumieres"]: a[k] = [float(v) for v in np.mean([m[k] for m in M], 0)]
    v = [m["visage"] for m in M if "visage" in m]
    if v: a["visage"] = float(np.median(v)); a["n_visages"] = len(v)
    a["n"] = len(M)
    return a

def hexa(c): return "#%02x%02x%02x" % tuple(int(max(0, min(1, v)) * 255) for v in c)

def main():
    a = sys.argv[1:]
    sortie = None
    if "--json" in a: i = a.index("--json"); sortie = a[i + 1]; del a[i:i + 2]
    masq = None
    if "--masques" in a: i = a.index("--masques"); masq = a[i + 1]; del a[i:i + 2]
    if a[0] == "ref":
        M = []
        for v in REF_VIDEOS: M += [mesure(f) for f in video(v)]
        res = {"global": agreger(M)}
        for l, fs in REF_LIEUX.items(): res[l] = agreger([mesure(lire(f)) for f in sorted(fs)])
    elif a[0] == "nous":
        F = dossier(a[1]) if os.path.isdir(a[1]) else video(a[1])
        Mq = dossier(masq) if masq else []
        P = lieux_a22(); par = {}; M = []
        for i, f in enumerate(F):
            z = masque_magenta(Mq[i]) if i < len(Mq) else None
            m = mesure(f, z); t, n, l = plan_de(P, i * 0.5); m["plan"] = n; m["lieu"] = l; m["t"] = i * 0.5
            M.append(m); par.setdefault(l, []).append(m)
        res = {"global": agreger(M)}
        for l, ms in par.items(): res[l] = agreger(ms)
        res["images"] = M
    elif a[0] == "comparer":
        J = [json.load(open(f)) for f in a[1:]]; noms = [os.path.basename(f).replace(".json", "") for f in a[1:]]
        cles = [("ecart", "écart type", "%.3f"), ("bouche", "% < 0,08", "%.1f"), ("clair", "% > 0,85", "%.1f"), ("ombre30", "moy. 30 % sombres", "%.3f"),
                ("med", "médiane", "%.3f"), ("sat", "saturation", "%.3f"), ("visage", "visage clair/ombre", "%.2f")]
        for l in ["global", "salle", "salle-sombre", "chaumiere", "village", "nuit", "vide"]:
            print(f"\n## {l}  (" + ", ".join(f"{n} {j.get(l, {}).get('n', 0)} im." for n, j in zip(noms, J)) + ")")
            print("| mesure | " + " | ".join(noms) + " |"); print("|---" * (len(noms) + 1) + "|")
            for k, t, fm in cles:
                print(f"| {t} | " + " | ".join((fm % j[l][k]) if l in j and k in j[l] else "–" for j in J) + " |")
            for k, t in [("deciles", "déciles 10/30/50/70/90")]:
                print(f"| {t} | " + " | ".join(" ".join("%.2f" % v for v in j[l][k]) if l in j else "–" for j in J) + " |")
            for k, t in [("t_ombres", "teinte ombres"), ("t_lumieres", "teinte lumières")]:
                print(f"| {t} | " + " | ".join(hexa(j[l][k]) if l in j else "–" for j in J) + " |")
        return
    if sortie: json.dump(res, open(sortie, "w"))
    g = res["global"]; print(json.dumps({k: v for k, v in g.items()}, indent=None))

if __name__ == "__main__":
    main()
