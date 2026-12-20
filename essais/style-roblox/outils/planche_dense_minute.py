#!/usr/bin/env python3
"""Planches denses de « La minute grise » p1 : une image toutes les `pas` s entre t0 et t1 (RelectureMinuteGrise {pas, t0}), assemblées en grille.
Usage : python3 outils/planche_dense_minute.py <sortie.jpg> <t0> <t1> [--pas 0.25] [--cols 8] [--w 150] [--avec-texte]"""
import argparse, glob, json, os, shutil, subprocess
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument("sortie"); ap.add_argument("t0", type=float); ap.add_argument("t1", type=float)
ap.add_argument("--pas", type=float, default=0.25); ap.add_argument("--cols", type=int, default=8); ap.add_argument("--w", type=int, default=150); ap.add_argument("--avec-texte", action="store_true"); a = ap.parse_args()
n = int((a.t1 - a.t0) / a.pas) + 1; d = os.path.join(os.environ.get("TMPDIR", "/tmp"), f"dense-minute-{os.getpid()}"); shutil.rmtree(d, ignore_errors=True)
r = subprocess.run(["../../node_modules/.bin/remotion", "render", "src/index-v07.tsx", "RelectureMinuteGrise", d, "--sequence", "--image-format=jpeg", "--concurrency=1", f"--frames=0-{n - 1}",
                "--props=" + json.dumps({"pas": a.pas, "t0": a.t0, "sansTexte": not a.avec_texte})], capture_output=True, text=True)
if r.returncode: print(r.stderr[-2000:]); raise SystemExit(1)
fs = sorted(glob.glob(d + "/*.jp*g"), key=lambda f: int(f.rsplit("-", 1)[1].split(".")[0])); w = a.w; h = w * 16 // 9; rows = (len(fs) + a.cols - 1) // a.cols
P = Image.new("RGB", (a.cols * w, rows * h))
for i, f in enumerate(fs): P.paste(Image.open(f).convert("RGB").resize((w, h)), ((i % a.cols) * w, (i // a.cols) * h))
P.save(a.sortie, quality=82); shutil.rmtree(d, ignore_errors=True); print(a.sortie, len(fs), "images", P.size)
