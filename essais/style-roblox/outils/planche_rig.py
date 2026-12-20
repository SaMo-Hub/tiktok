"""Planches du rig t4 : une ligne par pose (face, trois quarts, profil). Usage : python3 outils/planche_rig.py <dossier images> <sortie> [poses...]"""
import sys, glob
from PIL import Image, ImageDraw
D, O = sys.argv[1], sys.argv[2]
ims = sorted(glob.glob(f"{D}/element-*.jpeg"))
n = len(ims) // 90
sel = [int(x) for x in sys.argv[3:]] if len(sys.argv) > 3 else range(n)
W, H = 960, 230
out = Image.new("RGB", (W * 3, H * len(sel)), "#111")
for r, i in enumerate(sel):
    for c, o in enumerate((20, 48, 80)):
        im = Image.open(ims[i * 90 + o]).crop((0, 320, 1920, 780)).resize((W, H))
        out.paste(im, (c * W, r * H))
out.save(O, quality=85)
