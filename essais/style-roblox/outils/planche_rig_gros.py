"""Planche des gros plans du rig (TestRigGros). Usage : python3 outils/planche_rig_gros.py <dossier> <sortie> [debut fin]"""
import sys, glob
from PIL import Image, ImageDraw
ims = sorted(glob.glob(f"{sys.argv[1]}/element-*.jpeg"))
a, b = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (0, len(ims))
ims = ims[a:b]; C = 4; S = 600
out = Image.new("RGB", (S * C, S * ((len(ims) + C - 1) // C)), "#111")
for i, f in enumerate(ims):
    im = Image.open(f).crop((420, 0, 1500, 1080)).resize((S, S)); ImageDraw.Draw(im).text((8, 8), str(a + i), fill="yellow")
    out.paste(im, ((i % C) * S, (i // C) * S))
out.save(sys.argv[2], quality=85)
