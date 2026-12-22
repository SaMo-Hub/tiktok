"""Musique de « Dix pas » (a55) : deux morceaux, sur le modèle de musique_a54.py (réglages validés par Sacha sur a52/a54).
  0      → « Moi, c'est Nino » (20,85)  Sethron : intro sous la règle du monde, arrêt net sur la présentation du héros
  20,85  → « Dix. » (73,64)             7 Weeks depuis son début (souvenir, ballon, oiseaux, nuit, porte) ; s'éteint après « Neuf. »
  « Dix. » → « Onze. »                  AUCUNE musique (seulement le vent, posé dans les bruitages)
  « Onze. » → « Fermez la porte ! »     7 Weeks reprend où il s'était arrêté (fondu d'entrée 1,6 s)
  « Fermez la porte ! » → « Pousse ! »  Sethron : départ d'un drop (44,466 du morceau) sur le cri, la course de 10 s, la poussée
  après « Pousse ! » → dernière ligne    7 Weeks (calme : le retour, la pierre, « C'était le mien »)
  dernière ligne → fin                  Sethron : fin du morceau
Mixage : 12 LU sous la voix, +8 dB dans les trous de plus de 0,6 s. Durée = voix + 1,2 s (le dernier ballon).
Usage (depuis essais/style-roblox) : ../../outils/python/.venv-qwen-tts/bin/python episodes/a55-dix-pas/musique_a55.py
"""
import json, os, subprocess, sys
import numpy as np

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ICI, "../../outils/musique"))
from montage_morceau import lire, lufs_approx, trous_voix, SR  # noqa: E402

RACINE = os.path.abspath(os.path.join(ICI, "../../../.."))
MUS = os.path.join(RACINE, "chaines/anime-cube/musique")
SETH = os.path.join(MUS, "montagem-sethron-super-slowed.mp3")
WEEKS = os.path.join(MUS, "7-weeks-3-days-slowed.mp3")
SORTIE = sys.argv[sys.argv.index("--sortie") + 1] if "--sortie" in sys.argv else "musique.wav"

mj = json.load(open(os.path.join(ICI, "mots.json")))
mots = mj["mots"]
duree = mj["duree"] + 1.2
st = json.load(open(os.path.join(MUS, "montagem-sethron.json")))
LG = [l["debut"] for l in json.load(open(os.path.join(ICI, "lignes.json")))]
LF = [l["fin"] for l in json.load(open(os.path.join(ICI, "lignes.json")))]
T_NINO, T_DIX, T_ONZE, T_FERMEZ, T_POUSSE_FIN, T_DERNIERE = LG[6], LG[23], LG[24], LG[31], LF[32], LG[36]
X = 1.8
w1 = (T_DIX - 0.25) - T_NINO                     # 7 Weeks joué jusqu'à « Dix. » (s'éteint 0,25 s avant)
w2 = w1 + (T_FERMEZ - T_ONZE)                    # où il en est à « Fermez la porte ! »
D0 = st["drops"][1][0]                           # 44,466 : départ d'un drop après une coupure
FIN0 = st["fin"][1] - (duree - (T_DERNIERE - X / 2))   # fin du morceau calée sur la fin de la vidéo
pieces = [
    (0.0, SETH, 0.0, T_NINO - 0.03, 0.0, 0.35, "sethron intro (règle), s'arrête sur « Moi, c'est Nino »"),
    (T_NINO - 0.03, WEEKS, 0.0, w1 + 0.03, 0.6, 0.45, "7 weeks (souvenir, ballon, oiseaux, nuit, porte), éteint avant « Dix. »"),
    (T_ONZE, WEEKS, w1, w2 + 0.3, 1.6, 0.3, "7 weeks reprend sur « Onze. » (la prairie)"),
    (T_FERMEZ - 0.05, SETH, D0 - 0.05, D0 + (T_POUSSE_FIN - T_FERMEZ) + X, 0.05, X, "sethron : « Fermez la porte ! », la course, « Pousse ! »"),
    (T_POUSSE_FIN + 0.5, WEEKS, w2 + 6.0, w2 + 6.0 + (T_DERNIERE - T_POUSSE_FIN) + X, X, X, "7 weeks (retour, pierre, « C'était le mien »)"),
    (T_DERNIERE - X / 2, SETH, FIN0, st["fin"][1], X, 0.6, "sethron fin sur la dernière ligne"),
]

src = {f: lire(f) for f in (SETH, WEEKS)}
lufs = {f: lufs_approx(src[f]) for f in src}
N = int(duree * SR)
out = np.zeros((N, 2), np.float32)
for te, f, a, b, fi, fo, role in pieces:
    x = src[f][int(a * SR): int(b * SR)].copy()
    x *= 10 ** ((lufs[SETH] - lufs[f]) / 20)               # les deux morceaux à la même sonie avant le mixage
    n = len(x); g = np.ones(n, np.float32)
    ki, ko = max(1, int(fi * SR)), max(1, int(fo * SR))
    g[:ki] = np.linspace(0, 1, ki)[:n]; g[-ko:] = np.minimum(g[-ko:], np.linspace(1, 0, ko)[-len(g[-ko:]):])
    x *= g[:, None]
    i0 = int(te * SR); x = x[: max(0, N - i0)]
    out[i0: i0 + len(x)] += x

voix = lire(os.path.join(ICI, "voice.mp3"))
N = int(duree * SR)
Lv, Lm = lufs_approx(voix), lufs_approx(out)
sous, rem, ctrl = 12.0, 8.0, 1000
nc = int(duree * ctrl) + 2
va = np.zeros(nc)
for w in mots:
    va[max(0, int((w["debut"] - 0.06) * ctrl)): int((w["fin"] + 0.1) * ctrl)] = 1
for a, b in trous_voix(mots):
    if b - a < 0.6:
        va[int(a * ctrl): int(b * ctrl) + 1] = 1
env = np.zeros(nc); e = 0.0
ka, kr = 1 - np.exp(-1 / (0.08 * ctrl)), 1 - np.exp(-1 / (0.3 * ctrl))
for i in range(nc):
    e += (va[i] - e) * (ka if va[i] > e else kr); env[i] = e
db = (Lv - sous - Lm) + rem * (1 - env)
out *= (10 ** (np.interp(np.arange(N) / SR, np.arange(nc) / ctrl, db) / 20))[:, None].astype(np.float32)
pic = np.abs(out).max()
if pic > 0.97:
    out *= 0.97 / pic
from scipy.io import wavfile  # noqa: E402
wavfile.write(os.path.join(ICI, SORTIE), SR, (out * 32767).astype(np.int16))
base = os.path.splitext(SORTIE)[0]
json.dump({"pieces": [{"t": round(te, 3), "morceau": os.path.basename(f), "de": round(a, 3), "a": round(b, 3), "role": r}
                      for te, f, a, b, _, _, r in pieces], "duree": duree, "sous_voix_lu": sous, "remontee_db": rem},
          open(os.path.join(ICI, base.replace("musique", "musique-montage") + ".json"), "w"), ensure_ascii=False, indent=1)
for te, f, a, b, _, _, r in pieces:
    print(f"  {te:6.2f} s  {os.path.basename(f)[:12]:12} {a:6.2f} → {b:6.2f}  {r}")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(ICI, "voice.mp3"), "-i", os.path.join(ICI, SORTIE),
                "-filter_complex", "amix=inputs=2:normalize=0,loudnorm=I=-14", "-b:a", "192k",
                os.path.join(ICI, base.replace("musique", "apercu-musique") + ".mp3")], check=True)
print(f"{SORTIE} {duree:.1f} s + aperçu")
