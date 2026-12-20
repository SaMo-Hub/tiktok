#!/usr/bin/env python3
"""Instants exacts de « La foudre » (a25) : rend RelectureFoudre aux temps donnés (s) et assemble une planche.
    python3 outils/instants_foudre.py <sortie.jpg> <t1,t2,…> [--w 200] [--cols 6]"""
import argparse, glob, json, os, shutil, subprocess
from PIL import Image, ImageDraw
ap = argparse.ArgumentParser(); ap.add_argument("sortie"); ap.add_argument("temps"); ap.add_argument("--w", type=int, default=200); ap.add_argument("--cols", type=int, default=6)
ap.add_argument("--sanstexte", action="store_true")
a = ap.parse_args(); ts = [float(x) for x in a.temps.split(",")]
d = "out/t4/flamme4/rl-inst"; shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
props = {"temps": ts}
if a.sanstexte: props["sansTexte"] = True
r = subprocess.run(["../../node_modules/.bin/remotion", "render", "src/index.ts", "RelectureFoudre", d, "--sequence", "--image-format=jpeg", f"--frames=0-{len(ts) - 1}", "--concurrency=1", "--props=" + json.dumps(props)], capture_output=True, text=True)
if r.returncode: print((r.stderr or r.stdout)[-1500:]); raise SystemExit(1)
fs = sorted(glob.glob(d + "/*.jp*g"), key=lambda f: int(f.rsplit("-", 1)[1].split(".")[0]))
w = a.w; h = w * 16 // 9; c = a.cols; rows = (len(fs) + c - 1) // c
P = Image.new("RGB", (c * (w + 4), rows * (h + 4)), (40, 40, 46))
for i, f in enumerate(fs):
    im = Image.open(f).convert("RGB").resize((w, h)); dr = ImageDraw.Draw(im); dr.rectangle([0, 0, 60, 14], fill="black"); dr.text((3, 1), f"{ts[i]:.2f}", fill="yellow")
    P.paste(im, ((i % c) * (w + 4), (i // c) * (h + 4)))
P.save(a.sortie, quality=85); print(a.sortie, P.size)
