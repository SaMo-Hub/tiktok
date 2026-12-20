#!/usr/bin/env python3
"""Relecture de « La flamme blanche » partie 6 (a27) : rend RelectureFlammeP6 sur une liste de plans × instants (0…1 dans le plan) et assemble des planches étiquetées.
    /usr/bin/python3 outils/relecture_p6.py <prefixe> [--w 216] [--cols 6] [--par-planche 24] [--liste "0a:0.5,4a:0.15+0.5+0.9,…"]
Sans --liste : tous les plans à mi-plan ; les plans d'effets (0, 4, 5, 8, 11, 18, 20, 22, 23, 25, 29, 30, 33) en 3 instants.
Attend qu'il y ait moins de 2 rendus remotion en cours."""
import argparse, glob, json, os, re, shutil, subprocess, time
from PIL import Image, ImageDraw, ImageFont
ap = argparse.ArgumentParser(); ap.add_argument("prefixe"); ap.add_argument("--w", type=int, default=216); ap.add_argument("--cols", type=int, default=6)
ap.add_argument("--par-planche", type=int, default=24); ap.add_argument("--liste", default=""); ap.add_argument("--sansTexte", action="store_true")
a = ap.parse_args()
EFFETS = {"0", "4", "5", "8", "11", "18", "20", "22", "23", "25", "29", "30", "33"}
def noms():
    out = subprocess.run(["bash", "outils/liste_plans_p6.sh"], capture_output=True, text=True).stdout.splitlines()[0]
    return [x.split(":")[0] for x in out.split()]
if a.liste:
    liste = []
    for e in a.liste.split(","):
        n, ks = e.split(":"); liste += [[n, float(k)] for k in ks.split("+")]
else:
    liste = []
    for n in noms():
        base = re.match(r"\d+", n).group(0)
        liste += [[n, k] for k in ([0.1, 0.5, 0.9] if base in EFFETS else [0.5])]
def occupes():
    out = subprocess.run(["ps", "-eo", "command"], capture_output=True, text=True).stdout
    return sum(1 for l in out.splitlines() if "remotion" in l and " render " in l and "node" in l.split()[0])
while occupes() >= 2: time.sleep(20)
d = f"out/t4/flamme6/rl-{os.getpid()}"; shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
props = {"liste": liste}
if a.sansTexte: props["sansTexte"] = True
r = subprocess.run(["../../node_modules/.bin/remotion", "render", "src/index-a27.ts", "RelectureFlammeP6", d, "--sequence", "--image-format=jpeg", f"--frames=0-{len(liste) - 1}",
                    "--concurrency=1", "--props=" + json.dumps(props)], capture_output=True, text=True)
if r.returncode: print((r.stdout + r.stderr)[-2500:]); raise SystemExit(1)
fs = sorted(glob.glob(d + "/*.jp*g"), key=lambda f: int(f.rsplit("-", 1)[1].split(".")[0]))
w = a.w; h = w * 16 // 9
try: ft = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", max(14, w // 10))
except Exception: ft = None
os.makedirs(os.path.dirname(os.path.abspath(a.prefixe)), exist_ok=True)
sorties = []
for s in range(0, len(fs), a.par_planche):
    lot = fs[s:s + a.par_planche]; cols = min(a.cols, len(lot)); rows = (len(lot) + cols - 1) // cols
    P = Image.new("RGB", (cols * w, rows * h), (40, 40, 46)); dr = ImageDraw.Draw(P)
    for i, f in enumerate(lot):
        x, y = (i % cols) * w, (i // cols) * h
        P.paste(Image.open(f).convert("RGB").resize((w, h)), (x, y))
        n, k = liste[s + i]; dr.rectangle([x, y + h - w // 8 - 4, x + w * 0.45, y + h], fill=(0, 0, 0)); dr.text((x + 3, y + h - w // 8 - 3), f"{n} {k:.2f}", fill=(255, 255, 0), font=ft)
    out = f"{a.prefixe}-{s // a.par_planche + 1}.jpg"; P.save(out, quality=82); sorties.append(out)
shutil.rmtree(d, ignore_errors=True); print("\n".join(sorties))
