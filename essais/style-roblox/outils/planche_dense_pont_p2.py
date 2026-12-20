"""Planches denses tirées de la VIDÉO (« Le pont d'une seule fois » p2) : N images par seconde sur les plans choisis, une rangée par plan.
    /usr/bin/python3 outils/planche_dense_pont_p2.py <video.mp4> <dossier> <plans|tous> [--fps 4] [--w 180] [--plans-json out/t4/pont2/ctrl/tetes.json]
Une planche par groupe de plans (≤ 8 rangées), nommée d'après les plans ; vignette marquée « plan  t ». Les dates des plans viennent du tetes.json
écrit par outils/controle_pont_p2.sh (fin du dernier plan = dernière image décrite)."""
import argparse, json, os, subprocess

from PIL import Image, ImageDraw
ap = argparse.ArgumentParser(); ap.add_argument("video"); ap.add_argument("sortie"); ap.add_argument("plans")
ap.add_argument("--fps", type=float, default=4); ap.add_argument("--w", type=int, default=180); ap.add_argument("--plans-json", default="out/t4/pont2/ctrl/tetes.json")
ap.add_argument("--rangs", type=int, default=8)
a = ap.parse_args()
T = json.load(open(a.plans_json))
P = T["plans"]; fin = (max(im["f"] for im in T["images"]) + 1) / 30
bornes = {p["n"]: (p["t"], P[i + 1]["t"] if i + 1 < len(P) else fin) for i, p in enumerate(P)}
plans = [p["n"] for p in P] if a.plans == "tous" else a.plans.split(",")
w = a.w; h = w * 16 // 9
os.makedirs(a.sortie, exist_ok=True)
def image(t):
    r = subprocess.run(["ffmpeg", "-loglevel", "error", "-ss", f"{t:.4f}", "-i", a.video, "-frames:v", "1", "-vf", f"scale={w}:{h}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True)
    return Image.frombytes("RGB", (w, h), r.stdout) if len(r.stdout) == w * h * 3 else Image.new("RGB", (w, h))
rangees = []
for n in plans:
    t0, t1 = bornes[n]; k = max(2, int(round((t1 - t0) * a.fps)) + 1)
    ts = [t0 + 0.02 + (t1 - t0 - 0.06) * i / (k - 1) for i in range(k)]
    ims = []
    for t in ts:
        im = image(t); d = ImageDraw.Draw(im); d.rectangle([0, 0, 74, 13], fill=(0, 0, 0)); d.text((2, 1), f"{n} {t:.2f}", fill=(255, 230, 120)); ims.append(im)
    rangees.append((n, ims))
for g in range(0, len(rangees), a.rangs):
    grp = rangees[g:g + a.rangs]; ncol = max(len(r[1]) for r in grp)
    pl = Image.new("RGB", (ncol * (w + 2), len(grp) * (h + 4)), (30, 30, 36))
    for j, (n, ims) in enumerate(grp):
        for i, im in enumerate(ims): pl.paste(im, (i * (w + 2), j * (h + 4)))
    nom = f"{a.sortie}/dense-{grp[0][0]}-{grp[-1][0]}.jpg"; pl.save(nom, quality=82); print(nom, pl.size)
