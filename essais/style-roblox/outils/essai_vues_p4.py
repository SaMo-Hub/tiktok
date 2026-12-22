#!/usr/bin/env python3
"""Essaie des caméras sur un plan de MurEauP4 (props `ov`) : python3 outils/essai_vues_p4.py <sortie.jpg> <plan> <u> '<de>' '<vers>' [fov] ['<de2>' '<vers2>' [fov2]] …  (vues = x,y,z)"""
import json, subprocess, sys, glob, shutil, os
from PIL import Image
out, plan, u = sys.argv[1], sys.argv[2], float(sys.argv[3]); rest = sys.argv[4:]
vues = []
while rest:
    de = [float(x) for x in rest[0].split(",")]; vers = [float(x) for x in rest[1].split(",")]; rest = rest[2:]
    fov = None
    if rest and "," not in rest[0]: fov = float(rest[0]); rest = rest[1:]
    vues.append((de, vers, fov))
d = "/tmp/claude-502/p4/ev"; shutil.rmtree(d, ignore_errors=True); os.makedirs(d); ims = []
for k, (de, vers, fov) in enumerate(vues):
    o = f"{d}/v{k}.jpg"
    ov = {"plan": plan, "de": de, "vers": vers}
    if fov: ov["fov"] = fov
    subprocess.run(["../../node_modules/.bin/remotion", "still", "src/index-mureau4.tsx", "RelectureMurEauP4", o, "--image-format=jpeg", "--timeout=240000",
                    "--props=" + json.dumps({"liste": [[plan, u]], "sansTexte": True, "ov": ov})], stdout=open("/tmp/claude-502/p4/ev.log", "a"), stderr=subprocess.STDOUT)
    ims.append(Image.open(o).convert("RGB").resize((270, 480)))
P = Image.new("RGB", (270 * len(ims), 480))
for i, im in enumerate(ims): P.paste(im, (270 * i, 0))
P.save(out, quality=85); print(out, len(ims))
