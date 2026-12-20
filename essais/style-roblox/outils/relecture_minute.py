#!/usr/bin/env python3
"""Relecture ciblée de « La minute grise » p1 : rend RelectureMinuteGrise sur une liste de plans × instants et assemble la planche.
    python3 outils/relecture_minute.py <sortie.jpg> <plan1,plan2,…> [instants=0.15,0.5,0.88] [--w 200] [--par 2]
Une rangée par plan (instants côte à côte), `par` plans par rangée. `--sans-texte` retire sous-titres et numéro."""
import argparse, glob, json, os, shutil, subprocess
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument("sortie"); ap.add_argument("plans"); ap.add_argument("instants", nargs="?", default="0.15,0.5,0.88")
ap.add_argument("--w", type=int, default=200); ap.add_argument("--par", type=int, default=2); ap.add_argument("--sans-texte", action="store_true")
a = ap.parse_args()
plans = a.plans.split(","); ks = [float(x) for x in a.instants.split(",")]
liste = [[p, k] for p in plans for k in ks]
d = os.path.join(os.environ.get("TMPDIR", "/tmp"), "rl-minute"); shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
props = {"liste": liste}
if a.sans_texte: props["sansTexte"] = True
r = subprocess.run(["../../node_modules/.bin/remotion", "render", "src/index-v07.tsx", "RelectureMinuteGrise", d, "--sequence", "--image-format=jpeg", f"--frames=0-{len(liste) - 1}",
                "--concurrency=1", "--props=" + json.dumps(props)], capture_output=True, text=True)
if r.returncode: print(r.stdout[-1500:], r.stderr[-2500:]); raise SystemExit(1)
fs = sorted(glob.glob(d + "/*.jp*g"), key=lambda f: int(f.rsplit("-", 1)[1].split(".")[0]))
w = a.w; h = w * 16 // 9; n = len(ks); par = a.par
rows = (len(plans) + par - 1) // par
P = Image.new("RGB", (par * (n * w + 10), rows * (h + 6)), (40, 40, 46))
for i, f in enumerate(fs):
    pi, j = divmod(i, n)
    P.paste(Image.open(f).convert("RGB").resize((w, h)), ((pi % par) * (n * w + 10) + j * w, (pi // par) * (h + 6)))
P.save(a.sortie, quality=85); print(a.sortie, P.size)
