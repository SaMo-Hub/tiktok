#!/usr/bin/env python3
"""Relecture de « La finale » (a26) à des instants absolus : rend RelectureFinale {"temps": [...]} puis assemble une planche étiquetée.
    /usr/bin/python3 outils/relecture_temps_finale.py <sortie.jpg> <t1,t2,…|a-b@fps> [--w 216] [--cols 8] [--sansTexte] [--props '{"exprMere":[…]}']
Attend qu'il y ait moins de 2 rendus remotion en cours avant de lancer le sien."""
import argparse, glob, json, os, shutil, subprocess, time
from PIL import Image, ImageDraw, ImageFont
ap = argparse.ArgumentParser(); ap.add_argument("sortie"); ap.add_argument("temps", nargs="?", default="")
ap.add_argument("--w", type=int, default=216); ap.add_argument("--cols", type=int, default=8); ap.add_argument("--sansTexte", action="store_true"); ap.add_argument("--props", default=""); ap.add_argument("--garder", default="")   # v5 : copie les images brutes (jpeg) dans ce dossier
a = ap.parse_args()
if a.props: props = json.loads(a.props); n = len(next(v for v in props.values() if isinstance(v, list))); ts = [None] * n; lab = [str(x) for x in next(v for v in props.values() if isinstance(v, list))]
else:
    if "@" in a.temps:
        r, f = a.temps.split("@"); x0, x1 = map(float, r.split("-")); f = float(f); ts = [round(x0 + i / f, 3) for i in range(int(round((x1 - x0) * f)) + 1)]
    else: ts = [float(x) for x in a.temps.split(",")]
    props = {"temps": ts}; n = len(ts); lab = [f"{t:.2f}" for t in ts]
    if a.sansTexte: props["sansTexte"] = True
def occupes():
    out = subprocess.run(["ps", "-eo", "command"], capture_output=True, text=True).stdout
    return sum(1 for l in out.splitlines() if "remotion" in l and " render " in l and os.path.basename(l.split()[0]) == "node")   # v5 : ne compte plus l'ffmpeg de Remotion (dont le chemin contient « node_modules »)
while occupes() >= int(os.environ.get("RELECTURE_MAX_RENDUS", "2")): time.sleep(20)   # v5 : seuil réglable (planche courte lancée pendant les rendus d'autres sessions)
d = f"out/t4/flamme5/rt-{os.getpid()}"; shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
r = subprocess.run(["../../node_modules/.bin/remotion", "render", "src/index-a26.ts", "RelectureFinale", d, "--sequence", "--image-format=jpeg", f"--frames=0-{n - 1}",
                    "--concurrency=1", "--props=" + json.dumps(props)], capture_output=True, text=True)
if r.returncode: print((r.stdout + r.stderr)[-2500:]); raise SystemExit(1)
fs = sorted(glob.glob(d + "/*.jp*g"), key=lambda f: int(f.rsplit("-", 1)[1].split(".")[0]))
if a.garder:
    os.makedirs(a.garder, exist_ok=True)
    for i, f in enumerate(fs): shutil.copy(f, f"{a.garder}/f{i:03d}.jpg")
w = a.w; h = w * 16 // 9; cols = min(a.cols, n); rows = (n + cols - 1) // cols
P = Image.new("RGB", (cols * w, rows * h), (40, 40, 46)); dr = ImageDraw.Draw(P)
try: ft = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", max(14, w // 10))
except Exception: ft = None
for i, f in enumerate(fs):
    x, y = (i % cols) * w, (i // cols) * h
    P.paste(Image.open(f).convert("RGB").resize((w, h)), (x, y))
    dr.rectangle([x, y, x + w * 0.5, y + w // 8 + 4], fill=(0, 0, 0)); dr.text((x + 3, y + 1), lab[i], fill=(255, 255, 0), font=ft)
os.makedirs(os.path.dirname(os.path.abspath(a.sortie)), exist_ok=True)
P.save(a.sortie, quality=85); shutil.rmtree(d, ignore_errors=True); print(a.sortie, P.size)
