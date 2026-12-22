#!/usr/bin/python3
"""Planches de relecture a52 : 3 instants par plan. planche_plans_a52.py <dossier_sequence> <prefixe_sortie> [par_planche=12]
Les images sont celles de RelectureRoiDemon sans props (image f : plan f % N, instant (f // N) % 3)."""
import sys, glob, re
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]
par = int(sys.argv[3]) if len(sys.argv) > 3 else 12
fs = sorted(glob.glob(d + "/*.jp*g"), key=lambda f: int(re.search(r"(\d+)\.jpe?g$", f).group(1)))
N = len(fs) // 3
src = open(__file__.rsplit('/', 2)[0] + "/src/t4/RoiDemon.tsx").read()
noms = [m for m in re.findall(r'^add\("([0-9]+[ab]?)", ([0-9.A-Z_a-z]+)', src, re.M)]
ids = [n for n, _ in noms]
def tt(n, x):
    try: return float(x)
    except ValueError: return 0.0
ordre = sorted(range(len(noms)), key=lambda i: tt(*noms[i]) if re.match(r"^[0-9.]+$", noms[i][1]) else 1e9 + i)
W = 150; H = int(W * 1920 / 1080)
for s in range(0, N, par):
    idxs = list(range(s, min(N, s + par)))
    cols = 18; rows = (len(idxs) + 5) // 6
    P = Image.new("RGB", (cols * W, rows * (H + 14)), "black"); dr = ImageDraw.Draw(P)
    for j, i in enumerate(idxs):
        r, c = divmod(j, 6)
        dr.text((c * 3 * W + 3, r * (H + 14) + 1), f"#{i}", fill="white")
        for k in range(3):
            im = Image.open(fs[i + k * N]).resize((W, H))
            P.paste(im, ((c * 3 + k) * W, r * (H + 14) + 14))
    p = f"{out}-{s // par + 1}.jpg"; P.save(p, quality=85); print(p, idxs[0], idxs[-1])
