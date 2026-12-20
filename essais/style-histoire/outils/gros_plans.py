"""Repère les gros plans de visages (grande tache blanche arrondie) dans une vidéo de référence.

Usage : python outils/gros_plans.py ref/rome.mp4 > ref/candidats/rome.tsv
Sortie : temps (s), part de l'image occupée par le visage, remplissage de son cadre.
"""
import subprocess, sys
import numpy as np
from scipy import ndimage

video = sys.argv[1]
W, H = 192, 96
if "short" in video:
    W, H = 108, 192
cmd = ["ffmpeg", "-v", "error", "-i", video, "-vf", f"fps=2,scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]
p = subprocess.Popen(cmd, stdout=subprocess.PIPE)
i = 0
while True:
    buf = p.stdout.read(W * H * 3)
    if len(buf) < W * H * 3:
        break
    im = np.frombuffer(buf, np.uint8).reshape(H, W, 3).astype(int)
    mx, mn = im.max(2), im.min(2)
    peau = (mn > 175) & (mx - mn < 28)
    lab, n = ndimage.label(peau)
    if n:
        tailles = ndimage.sum(peau, lab, range(1, n + 1))
        k = int(np.argmax(tailles)) + 1
        aire = tailles[k - 1] / (W * H)
        ys, xs = np.where(lab == k)
        bw, bh = np.ptp(xs) + 1, np.ptp(ys) + 1
        remp = tailles[k - 1] / (bw * bh)
        ratio = bw / bh * (H / W) * (W / H)  # en pixels réels
        bords = (xs.min() == 0) + (xs.max() == W - 1) + (ys.min() == 0) + (ys.max() == H - 1)
        # tache de 8 à 45 % de l'image, plutôt ronde, qui ne remplit pas tout l'écran
        if 0.08 < aire < 0.45 and remp > 0.55 and 0.55 < bw / bh * (1 if W > H else 1) < 2.2 and bords <= 1 and bw < W * 0.7:
            print(f"{i / 2:.1f}\t{aire:.3f}\t{remp:.2f}")
    i += 1
