"""Fluidité d'une vidéo (veille animation, 21/12/2026) : images/s réelles, images répétées, régularité du mouvement,
flou de mouvement. Usage : outils/python/.venv-qwen-tts/bin/python -I fluidite.py <vidéo> [début s] [durée s]
- répétées : part des images identiques à la précédente pendant que l'image bouge (animation à une cadence plus basse
  que la vidéo, ou image figée) ;
- à-coups : part des images dont le mouvement fait plus de 2,5× ou moins de 0,4× la médiane de leurs voisines
  (vitesse qui saute d'une image à l'autre ; coupes exclues) ;
- flou de mouvement : corrélation entre la vitesse de l'image et sa netteté (laplacien) ; fortement négative =
  les images rapides sont floues, comme une vraie caméra."""
import subprocess, sys
import numpy as np
f = sys.argv[1]; deb = sys.argv[2] if len(sys.argv) > 2 else "0"; dur = sys.argv[3] if len(sys.argv) > 3 else "60"
W, H = 180, 320
fps = eval(subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=r_frame_rate", "-of", "csv=p=0", f]).decode().strip().rstrip(","))
raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", deb, "-t", dur, "-i", f, "-vf", f"scale={W}:{H}", "-pix_fmt", "gray", "-f", "rawvideo", "-"], capture_output=True).stdout
g = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)
# zone sans sous-titres (le haut et le bas, on enlève la bande 55-75 % de la hauteur)
m = np.ones((H, W), bool); m[int(.55 * H):int(.75 * H)] = False
d = np.array([np.abs(g[i + 1] - g[i])[m].mean() for i in range(len(g) - 1)])
coupe = d > 25
lap = np.array([np.abs(np.diff(x, 2, axis=0))[m[1:-1]].var() for x in g])
mouv = (d > 0.6) & ~coupe
rep = [(d[i] < 0.15) and (d[i - 1] > 0.8) and (d[i + 1] > 0.8) for i in range(1, len(d) - 1)]
acoups, n = 0, 0
for i in range(3, len(d) - 3):
    if coupe[i - 3:i + 4].any() or d[i] < 0.8:
        continue
    v = np.median(np.r_[d[i - 3:i], d[i + 1:i + 4]]); n += 1
    if d[i] > 2.5 * v or d[i] < 0.4 * v:
        acoups += 1
k = mouv[:len(lap) - 1]
cor = np.corrcoef(d[k], lap[1:][k])[0, 1] if k.sum() > 10 else float("nan")
print(f"{f.split('/')[-1]} : {fps:.0f} i/s, {len(g)} images, coupes {coupe.sum()}, "
      f"images qui bougent {mouv.mean():.0%}, répétées {np.mean(rep):.1%}, à-coups {acoups / max(n, 1):.1%}, "
      f"flou de mouvement (corr. vitesse/netteté) {cor:+.2f}, mouvement médian {np.median(d[mouv]):.2f}/image")
