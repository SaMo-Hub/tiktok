"""Planche des raccords d'une vidéo : pour chaque coupe, les images à -200, -100, -33, +17, +100 et +233 ms.
Usage : outils/python/.venv-qwen-tts/bin/python -I transitions.py <vidéo> <dossier de sortie>
Écrit t0.jpg, t1.jpg… (24 raccords par planche, à lire à l'œil) et coupes.json (instant, saut, mouvement avant et après).
Une « coupe » est un saut d'image net : un mouvement très violent dans un même plan (objet qui passe devant l'objectif,
explosion, recul brusque) est aussi relevé, c'est voulu : ce sont les transitions faites sans couper."""
import json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw
f, out = sys.argv[1:3]; os.makedirs(out, exist_ok=True)
W, H, FPS, OFF = 108, 192, 60, [-12, -6, -2, 1, 6, 14]
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-vf", f"fps={FPS},scale={W}:{H}", "-pix_fmt", "rgb24", "-f", "rawvideo", "-"], capture_output=True).stdout
a = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)
g = np.stack([x.astype(np.int16).mean(2) for x in a]).astype(np.int16)
d = np.array([np.abs(g[i + 1] - g[i]).mean() for i in range(len(g) - 1)])
C = []
for i in range(3, len(d) - 3):
    v = np.r_[d[i - 3:i], d[i + 1:i + 4]]
    if d[i] > 14 and d[i] > 2 * np.median(v) and d[i] == d[i - 3:i + 4].max() and (not C or i - C[-1] > 5): C.append(i)
json.dump([{"t": round(i / FPS, 2), "saut": round(float(d[i]), 1), "avant": round(float(np.median(d[max(0, i - 10):i - 1])), 1),
            "apres": round(float(np.median(d[i + 2:i + 11])), 1)} for i in C], open(f"{out}/coupes.json", "w"))
for s in range(0, len(C), 24):
    P = Image.new("RGB", (3 * (6 * W + 12), ((min(24, len(C) - s) + 2) // 3) * (H + 16)), "white"); dr = ImageDraw.Draw(P)
    for n, i in enumerate(C[s:s + 24]):
        x, y = (n % 3) * (6 * W + 12), (n // 3) * (H + 16)
        dr.text((x + 2, y + 2), f"#{s + n + 1}  {i / FPS:.2f} s", fill="black")
        for q, o in enumerate(OFF): P.paste(Image.fromarray(a[min(len(a) - 1, max(0, i + o))]), (x + q * W, y + 14))
    P.save(f"{out}/t{s // 24}.jpg", quality=88)
print(len(C), "raccords")
