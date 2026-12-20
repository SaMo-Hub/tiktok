"""Planche out/t4/rig/<pose>-profil.jpg : les 5 personnages de TestRig de profil à 6 instants d'un cycle.
Usage : python3 outils/courir_profil.py [courir|marcher]"""
import json, subprocess, glob, shutil, sys
NOM = sys.argv[1] if len(sys.argv) > 1 else "courir"; CYCLE = {"courir": 1 / 1.5, "marcher": 1 / 0.9}[NOM]
from PIL import Image, ImageDraw
d = "out/t4/rig/tmp-courir"; shutil.rmtree(d, ignore_errors=True)
T = [round(CYCLE * k / 6, 3) for k in range(6)]
liste = [{"k": -1, "y": 0, "d": 0, "lacet": 90, "nom": NOM, "tp": t} for t in T]
subprocess.run(["../../node_modules/.bin/remotion", "render", "src/index.ts", "TestRigGros", d, "--sequence", "--image-format=jpeg", "--concurrency=1", "--log=error",
                f"--frames=0-{len(liste) - 1}", "--props=" + json.dumps({"liste": liste})], check=True)
ims = sorted(glob.glob(f"{d}/element-*.jpeg"))[:len(liste)]
out = Image.new("RGB", (1920, 460 * len(ims)), "#111")
for i, f in enumerate(ims):
    im = Image.open(f).crop((0, 320, 1920, 780)); ImageDraw.Draw(im).text((12, 10), f"t = {T[i]:.2f} s", fill="yellow"); out.paste(im, (0, i * 460))
out.save(f"out/t4/rig/{NOM}-profil.jpg", quality=86); shutil.rmtree(d, ignore_errors=True)
