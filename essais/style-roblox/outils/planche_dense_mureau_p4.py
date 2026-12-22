#!/usr/bin/env python3
"""Planches denses de MurEauP4 : une image toutes les `pas` s entre t0 et t1 (RelectureMurEauP4 {pas, t0}), assemblées en grille.
Usage : python3 outils/planche_dense_mureau_p3.py <sortie.jpg> <t0> <t1> [--pas 0.25] [--cols 8] [--w 150]"""
import argparse, glob, json, os, shutil, subprocess
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument("sortie"); ap.add_argument("t0", type=float); ap.add_argument("t1", type=float)
ap.add_argument("--pas", type=float, default=0.25); ap.add_argument("--cols", type=int, default=8); ap.add_argument("--w", type=int, default=150); a = ap.parse_args()
n = int((a.t1 - a.t0) / a.pas) + 1; d = "/tmp/claude-502/p4/dense-img"; shutil.rmtree(d, ignore_errors=True)
subprocess.run(["../../node_modules/.bin/remotion", "render", "src/index-mureau4.tsx", "RelectureMurEauP4", d, "--sequence", "--image-format=jpeg", "--concurrency=1", "--timeout=240000", f"--frames=0-{n - 1}",
                "--props=" + json.dumps({"pas": a.pas, "t0": a.t0, "sansTexte": True})], check=False, stdout=open("/tmp/claude-502/p4/rl.log","w"), stderr=subprocess.STDOUT)
fs = sorted(glob.glob(d + "/*.jp*g"), key=lambda f: int(f.rsplit("-", 1)[1].split(".")[0])); w = a.w; h = w * 16 // 9; rows = (len(fs) + a.cols - 1) // a.cols
P = Image.new("RGB", (a.cols * w, rows * h))
for i, f in enumerate(fs): P.paste(Image.open(f).convert("RGB").resize((w, h)), ((i % a.cols) * w, (i // a.cols) * h))
P.save(a.sortie, quality=82); print(a.sortie, len(fs), "images", P.size)
