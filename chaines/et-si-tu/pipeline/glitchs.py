#!/usr/bin/env python3
"""Détecteur de glitchs d'un rendu : repère les images qui diffèrent brutalement de leurs voisines EN DEHORS des coupes.

    python3 pipeline/glitchs.py remotion/out/film2-complet.mp4 [coupes.json]

Principe : dans un plan, l'image n ressemble à n-1 et à n+1. Un personnage qui disparaît ou perd ses jambes une ou
plusieurs images, une texture qui scintille, donnent un pic de différence qui n'est pas une coupe : soit un aller-retour
(n diffère de n-1 mais n+1 ressemble à n-1), soit un saut isolé loin de toute coupe. `coupes.json` (facultatif) = liste des
instants de début de plan en secondes ; sans lui, tout saut est listé. Sortie : les instants suspects, et une planche
`<vidéo>.glitchs.jpg` des 12 plus forts (image avant / image suspecte / image après)."""
import json, subprocess, sys
import numpy as np

video = sys.argv[1]
coupes = json.load(open(sys.argv[2])) if len(sys.argv) > 2 else []
L, H, FPS = 192, 108, 30
p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", video, "-vf", f"scale={L}:{H}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
images = np.frombuffer(p.stdout.read(), dtype=np.uint8).reshape(-1, H, L, 3).astype(np.int16)
n = len(images)
# part des pixels qui changent nettement entre deux images
def ecart(a, b): return float((np.abs(a - b).max(axis=2) > 48).mean())
d1 = np.array([0.0] + [ecart(images[i], images[i - 1]) for i in range(1, n)])
# sans liste de coupes : toute image qui change à plus de 15 % est tenue pour une coupe
auto = {i for i in range(1, n) if d1[i] > 0.15}
pres_coupe = lambda i: any(abs(i / FPS - c) < 2.5 / FPS for c in coupes) or any(k in auto for k in (i - 1, i, i + 1))
suspects = []
for i in range(2, n - 2):
    if pres_coupe(i) or pres_coupe(i + 1): continue
    mediane = float(np.median(d1[max(1, i - 8):i + 9]))
    # aller-retour : n diffère de n-1 ET de n+1, alors que n-1 et n+1 se ressemblent
    saute = ecart(images[i - 1], images[i + 1])
    if d1[i] > 0.012 and d1[i + 1] > 0.012 and saute < 0.5 * min(d1[i], d1[i + 1]) and d1[i] > 4 * mediane + 0.004:
        suspects.append((i, "aller-retour", d1[i]))
    # saut franc hors coupe (quelque chose apparaît ou disparaît d'un coup)
    elif d1[i] > 0.006 and d1[i] > 6 * mediane + 0.004:
        suspects.append((i, "saut", d1[i]))
print(f"{n} images, {len(suspects)} suspectes")
for i, genre, v in suspects[:200]: print(f"{i / FPS:8.2f} s  image {i:6d}  {genre:13s} {v * 100:5.1f} %")
if suspects:
    choix = sorted({s[0] for s in sorted(suspects, key=lambda s: -s[2])[:12]})
    sel = "+".join(f"eq(n\\,{k})" for i in choix for k in (i - 1, i, i + 1))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", video, "-vf", f"select='{sel}',scale=480:-1,tile=6x{(len(choix) * 3 + 5) // 6}", "-vsync", "0", "-frames:v", "1", video + ".glitchs.jpg"])
    print("planche :", video + ".glitchs.jpg")
