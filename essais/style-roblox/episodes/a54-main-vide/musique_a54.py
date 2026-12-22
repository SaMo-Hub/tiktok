"""Musique de « La main vide » (a54), variante A : deux morceaux comme « Le Roi Démon » (retour de Sacha du 21/12/2026 sur a52 :
Sethron seulement sur l'intro, les moments vraiment épiques et la fin ; « 7 Weeks & 3 Days (Instrumental, Slowed) » sur les
moments calmes). Le script est écrit sur le gabarit de 141 s de Sethron : chaque pièce de Sethron reste à SON temps d'origine
(temps épisode = temps du morceau), donc ses drops tombent toujours sur les repères.

  0      → 13,0   Sethron : intro sous la règle du monde, arrêt net sur « Moi, c'est Eli » (retour de Sacha du 22/12)
  13,0   → 76,28  7 Weeks depuis son début (Eli, Nao, l'entraînement, le carnet) ; il se tait 2,3 s sur « Le seul qui a accepté… »
                 et sur « Il y avait juste un truc bizarre. » (comme les coupures de Sethron)
  76,28  → 111    Sethron : le Cercle (temps exact du morceau), passage calme 88,19-99,29, dernier drop 99,29 sous le combat muet
  111    → 136,81 7 Weeks (reprend où il s'était arrêté) sous la résolution
  136,81 → fin    Sethron : fin du morceau sur la dernière ligne
Mixage : 12 LU sous la voix, +8 dB dans les trous de plus de 0,6 s (réglages validés sur a52).
Usage (depuis essais/style-roblox) : ../../outils/python/.venv-qwen-tts/bin/python episodes/a54-main-vide/musique_a54.py [--sortie musique.wav]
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
mots, duree = mj["mots"], mj["duree"]
st = json.load(open(os.path.join(MUS, "montagem-sethron.json")))
# silences de 7 Weeks (22/12 : suivent leurs lignes depuis que la voix a bougé) : même forme que les coupures de Sethron
# (~0,19 s après le début de la ligne, 2,28 s), sur « Le seul qui a accepté… » et « Il y avait juste un truc bizarre. »
LG = {l["texte"]: l["debut"] for l in json.load(open(os.path.join(ICI, "lignes.json")))}
C1a = LG["Le seul qui a accepté de m'entraîner, c'était lui."] + 0.19; C1b = C1a + 2.28
C2a = LG["Il y avait juste un truc bizarre."] + 0.19; C2b = C2a + 2.28
F0 = st["fin"][0]                                # 136,81
T_STOP, T_CERCLE, T_TOMBE = 13.0, 76.278, 111.0   # T_STOP = début de « Moi, c'est Eli »
X = 1.8                                          # fondus enchaînés (« une transition plus fluide entre les musiques »)

w1 = T_CERCLE - T_STOP                         # durée du 1er passage de 7 Weeks
# (temps épisode, fichier, de, à, fondu entrée, fondu sortie, rôle)
pieces = [
    (0.0, SETH, 0.0, T_STOP - 0.03, 0.0, 0.35, "sethron intro (règle), s'arrête sur « Moi, c'est Eli »"),
    (T_STOP - 0.03, WEEKS, 0.0, w1 + X / 2, 0.6, X, "7 weeks (Eli, Nao, entraînement, carnet)"),
    (T_CERCLE - 0.02, SETH, T_CERCLE - 0.02, T_TOMBE + X / 2, 0.02, X, "sethron : le Cercle, calme, dernier drop, combat"),
    (T_TOMBE - X / 2, WEEKS, w1, w1 + (F0 - T_TOMBE) + X, X, X, "7 weeks (résolution)"),
    (F0 - X / 2, SETH, F0 - X / 2, st["fin"][1], X, 0.4, "sethron fin"),
]

src = {f: lire(f) for f in (SETH, WEEKS)}
lufs = {f: lufs_approx(src[f]) for f in src}
N = int(duree * SR)
out = np.zeros((N, 2), np.float32)
for te, f, a, b, fi, fo, role in pieces:
    x = src[f][int(a * SR): int(b * SR)].copy()
    x *= 10 ** ((lufs[SETH] - lufs[f]) / 20)               # les deux morceaux à la même sonie avant le mixage
    if f == WEEKS:                                          # 7 Weeks se tait aux coupures de Sethron
        tt = te + np.arange(len(x)) / SR
        g = np.ones(len(x), np.float32)
        for ca, cb in ((C1a, C1b), (C2a, C2b)):
            g = np.minimum(g, np.clip(np.maximum((ca - tt) / 0.08, (tt - cb) / 0.05), 0.06, 1))
        x *= g[:, None]
    n = len(x); g = np.ones(n, np.float32)
    ki, ko = max(1, int(fi * SR)), max(1, int(fo * SR))
    g[:ki] = np.linspace(0, 1, ki)[:n]; g[-ko:] = np.minimum(g[-ko:], np.linspace(1, 0, ko)[-len(g[-ko:]):])
    x *= g[:, None]
    i0 = int(te * SR); x = x[: max(0, N - i0)]
    out[i0: i0 + len(x)] += x

voix = lire(os.path.join(ICI, "voice.mp3"))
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
