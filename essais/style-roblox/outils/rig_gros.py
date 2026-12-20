"""Rend une liste de gros plans du rig (composition TestRigGros) et les assemble.
Usage : python3 outils/rig_gros.py <sortie.jpg> '<liste JSON de Gros>' [colonnes]"""
import json, subprocess, sys, glob, shutil, os
from PIL import Image, ImageDraw
out, liste = sys.argv[1], json.loads(sys.argv[2]); C = int(sys.argv[3]) if len(sys.argv) > 3 else 4
d = "out/t4/rig/tmp-gros"; shutil.rmtree(d, ignore_errors=True)
subprocess.run(["../../node_modules/.bin/remotion", "render", "src/index.ts", "TestRigGros", d, "--sequence", "--image-format=jpeg", "--concurrency=1", "--log=error",
                f"--frames=0-{max(len(liste) - 1, 1)}", "--props=" + json.dumps({"liste": liste})], check=True)
ims = sorted(glob.glob(f"{d}/element-*.jpeg"))[:len(liste)]; S = 540
pl = Image.new("RGB", (S * C, S * ((len(ims) + C - 1) // C)), "#111")
for i, f in enumerate(ims):
    im = Image.open(f).crop((420, 0, 1500, 1080)).resize((S, S)); ImageDraw.Draw(im).text((8, 8), str(i), fill="yellow")
    pl.paste(im, ((i % C) * S, (i // C) * S))
pl.save(out, quality=85); shutil.rmtree(d, ignore_errors=True)
