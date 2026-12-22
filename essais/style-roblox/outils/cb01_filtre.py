#!/usr/bin/python3
"""Écrit le graphe de filtres ffmpeg de cb01 (aberration chromatique rouge/cyan, glitch à bandes) depuis out/t4/cb01/fx.json.
Le film est découpé en segments (trim) : seuls les segments où un effet agit passent dans les filtres, le reste est recopié tel quel.
Usage : cb01_filtre.py out/t4/cb01/fx.json <sortie.txt>"""
import json, sys, random
fx = json.load(open(sys.argv[1])); W, H = 1080, 1920; N = fx["images"]
ev = sorted([("a", a["f0"], a["n"]) for a in fx["aberr"]] + [("g", g["f0"], g["n"]) for g in fx["glitch"]], key=lambda e: e[1])
segs = []; pos = 0
for typ, f0, n in ev:
    if f0 > pos: segs.append(("s", pos, f0))
    segs.append((typ, f0, f0 + n)); pos = f0 + n
if pos < N: segs.append(("s", pos, N))
L = ["[0:v]split=%d%s" % (len(segs), "".join(f"[b{i}]" for i in range(len(segs))))]
sortie = []; k = 0
for i, (typ, a, b) in enumerate(segs):
    L.append(f"[b{i}]trim=start_frame={a}:end_frame={b},setpts=PTS-STARTPTS[t{i}]"); cur = f"[t{i}]"
    if typ == "a":
        L.append(f"{cur}rgbashift=rh=-14:bh=14[v{i}]"); cur = f"[v{i}]"
    elif typ == "g":
        rnd = random.Random(a); L.append(f"{cur}rgbashift=rh=-22:bh=22:gv=6[v{i}]"); cur = f"[v{i}]"
        for q in range(6):
            h = rnd.randint(70, 230); y = rnd.randint(0, H - h); dx = rnd.choice([-1, 1]) * rnd.randint(40, 120); k += 1
            L.append(f"{cur}split[p{k}a][p{k}b]")
            L.append(f"[p{k}b]crop={W}:{h}:0:{y},rgbashift=rh={-rnd.randint(10, 30)}:bh={rnd.randint(10, 30)}[c{k}]")
            L.append(f"[p{k}a][c{k}]overlay=x={dx}:y={y}[o{k}]"); cur = f"[o{k}]"
    sortie.append(cur)
open(sys.argv[2], "w").write(";\n".join(L) + f";\n{''.join(sortie)}concat=n={len(sortie)}:v=1:a=0,format=yuv420p[vout]")
print(len(segs), "segments")
