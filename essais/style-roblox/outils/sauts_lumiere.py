"""Sauts de LUMIÈRE à l'intérieur d'un plan (clé automatique qui change de source, étalonnage) : couleur moyenne de grandes zones
(3 × 4 blocs, sous-titres masqués) qui change d'un coup, > 4 niveaux sur une image et > 4 fois le pas des images voisines.
Usage : <python numpy> outils/sauts_lumiere.py <video.mp4> [plans.json]  (complète outils/sauts.py)"""
import json, subprocess, sys
import numpy as np
W, H = 90, 160
p = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", sys.argv[1], "-vf", f"scale={W}:{H}:flags=area", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True)
f = np.frombuffer(p.stdout, np.uint8).reshape(-1, H, W, 3).astype(np.float32)
f[:, int(H * 0.60):int(H * 0.76)] = 0
P = json.load(open(sys.argv[2])) if len(sys.argv) > 2 else []
coupes = {int(np.ceil(q["t"] * 30 - 1e-6)) for q in P}
b = f.reshape(len(f), 4, H // 4, 3, W // 3, 3).mean(axis=(2, 4)).reshape(len(f), 12, 3)
med = np.concatenate([np.zeros((1, 12, 3)), np.diff(b, axis=0)])          # variation signée par zone
s = np.abs(np.median(med, axis=1)).max(axis=1)                            # commune à la majorité des zones
res = []
for i in range(2, len(f) - 2):
    if i in coupes: continue
    v = np.median([s[j] for j in range(max(1, i - 5), min(len(f), i + 6)) if j != i and j not in coupes])
    if s[i] > 2.5 and s[i] > 4 * (v + 0.3):
        q = [x for x in P if x["t"] <= i / 30 + 1e-6]
        res.append((i, round(i / 30, 2), round(float(s[i]), 1), q[-1]["n"] if q else ""))
for x in res: print(*x)
print(len(res), "sauts de lumière")
