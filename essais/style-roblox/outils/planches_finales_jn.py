"""Planche finale de « Le jour et la nuit » p1 : une image par plan (milieu du plan) prise dans le mp4, nom sur chaque vignette.
Usage : /usr/bin/python3 outils/planches_finales_jn.py <video.mp4> [par_fichier]  (lit les plans par outils/plans_jn.sh)"""
import json, os, subprocess, sys, tempfile
from PIL import Image, ImageDraw, ImageFont
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
mp4 = sys.argv[1]; par = int(sys.argv[2]) if len(sys.argv) > 2 else 32
plans = json.loads(subprocess.run(["bash", "outils/plans_jn.sh"], capture_output=True, text=True, check=True).stdout)
W, H, COL = 270, 480, 8
font = ImageFont.truetype("public/Outfit-Black.ttf", 34)
tmp = tempfile.mkdtemp()
ims = []
for p in plans:
    f = int((p["t"] + p["fin"]) / 2 * 30)
    out = f"{tmp}/{p['n']}.jpg"
    subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", "-ss", f"{(f + 0.2) / 30:.3f}", "-i", mp4, "-frames:v", "1", "-vf", f"scale={W}:{H}", "-q:v", "2", out], check=True)
    im = Image.open(out).convert("RGB")
    ImageDraw.Draw(im).text((8, 4), p["n"], font=font, fill=(255, 255, 255), stroke_width=4, stroke_fill=(0, 0, 0))
    ims.append(im)
for k in range(0, len(ims), par):
    lot = ims[k:k + par]
    P = Image.new("RGB", (COL * (W + 6), ((len(lot) + COL - 1) // COL) * (H + 6)), (40, 40, 46))
    for i, im in enumerate(lot):
        P.paste(im, ((i % COL) * (W + 6), (i // COL) * (H + 6)))
    s = f"out/t4/jourNuit/planche-finale-{k // par + 1}.jpg"; P.save(s, quality=88); print(s, len(lot), "plans")
print(len(ims), "plans en tout")
