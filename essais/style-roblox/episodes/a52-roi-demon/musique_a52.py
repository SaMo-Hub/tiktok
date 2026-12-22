"""Musique de « Le Roi Démon » p1 (a52), deux morceaux (retour de Sacha du 21/12/2026 : « la musique [Sethron] ne doit être que
dans l'intro, outro, moment vraiment épique ; je veux une vidéo plus chill, mets cette musique dans les moments chill » = 7 Weeks & 3 Days
(Instrumental, Slowed)). Relevé sur 12 vidéos de Moussa City : Sethron fort sur les 10 à 20 premières secondes, puis un gros bloc
sur l'action, presque jamais sur la fin ; ailleurs, autre chose.

  0      → 9,1   Sethron : intro sans basse sous la règle, drop sur « Le dernier Roi Démon a brûlé… » (5,36), fort dans le silence
  9,1    → 82,99 7 Weeks depuis son début (doux, la basse entre vers 37 s = Aiko à la cantine, pause du morceau vers 73 s = la file),
                 fondu de sortie sur « Puis Aiko l'a touchée »
  82,99  → fin   Sethron : drop sur « allumée comme le soleil », quasi-silence sous « l'épée a tourné… », drop qui repart sur
                 « et elle s'est pointée sur moi », fin du morceau sur la dernière réplique.
Mixage identique à montage_morceau.py (9 LU sous la voix, +9 dB dans les trous de plus de 0,6 s).
Usage (depuis essais/style-roblox) : ../../outils/python/.venv-qwen-tts/bin/python episodes/a52-roi-demon/musique_a52.py [--duree S]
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

mj = json.load(open(os.path.join(ICI, "mots.json")))
mots, duree = mj["mots"], mj["duree"]
if "--duree" in sys.argv:
    duree = float(sys.argv[sys.argv.index("--duree") + 1])
elif os.path.exists(os.path.join(ICI, "render.mp4")):
    duree = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
                                           os.path.join(ICI, "render.mp4")]))

st = json.load(open(os.path.join(MUS, "montagem-sethron.json")))
D1 = st["drops"][0][0]            # 20,944 : premier drop
CD, CR = st["coupures"][0]        # 42,19 → 44,47 : quasi-silence puis retour du drop
F0, F1 = st["fin"]                # 136,81 → 141,14
T_DROP0, T_CHILL, T_EPIQUE, T_POINTE = 5.36, 9.1, 82.99, 88.73

# (temps épisode, fichier, de, à, fondu entrée, fondu sortie, rôle)
X1, X2 = 1.6, 1.8                 # fondus enchaînés (retour de Sacha du 21/12 : « une transition plus fluide entre les musiques »)
pieces = [
    (0.0, SETH, D1 - T_DROP0, D1, 0.0, 0.03, "sethron intro"),
    (T_DROP0, SETH, D1, D1 + (T_CHILL + X1 / 2 - T_DROP0), 0.03, X1, "sethron drop (monde en feu), fondu vers 7 weeks"),
    (T_CHILL - X1 / 2, WEEKS, 0.0, T_EPIQUE - (T_CHILL - X1 / 2), X1, X2 + 0.4, "7 weeks (chill), fondu vers sethron"),
    (T_EPIQUE - X2, SETH, D1 - X2, D1, X2, 0.02, "sethron fin d'intro qui monte sous 7 weeks"),
    (T_EPIQUE, SETH, D1, D1 + (T_POINTE - CR + CD - T_EPIQUE), 0.02, 0.03, "sethron drop (l'épée s'allume)"),
]
t_coup = T_POINTE - (CR - CD)
pieces.append((t_coup, SETH, CD, CR, 0.03, 0.03, "sethron coupure (l'épée tourne)"))
l_fin = F1 - F0
t_fin = duree - l_fin
pieces.append((T_POINTE, SETH, CR, CR + (t_fin - T_POINTE), 0.02, 0.03, "sethron drop (pointée sur moi)"))
pieces.append((t_fin, SETH, F0, F1, 0.03, 0.4, "sethron fin"))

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

# niveau : comme montage_morceau.py
voix = lire(os.path.join(ICI, "voice.mp3"))
Lv, Lm = lufs_approx(voix), lufs_approx(out)
sous, rem, ctrl = 12.0, 8.0, 1000   # 21/12 : « la musique un peu moins fort » (avant 9 / 9)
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
wavfile.write(os.path.join(ICI, "musique.wav"), SR, (out * 32767).astype(np.int16))
json.dump({"pieces": [{"t": round(te, 3), "morceau": os.path.basename(f), "de": round(a, 3), "a": round(b, 3), "role": r}
                      for te, f, a, b, _, _, r in pieces], "duree": duree, "sous_voix_lu": sous, "remontee_db": rem},
          open(os.path.join(ICI, "musique-montage.json"), "w"), ensure_ascii=False, indent=1)
for te, f, a, b, _, _, r in pieces:
    print(f"  {te:6.2f} s  {os.path.basename(f)[:12]:12} {a:6.2f} → {b:6.2f}  {r}")
# aperçu voix + musique
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(ICI, "voice.mp3"), "-i", os.path.join(ICI, "musique.wav"),
                "-filter_complex", "amix=inputs=2:normalize=0,loudnorm=I=-14", "-b:a", "192k",
                os.path.join(ICI, "apercu-musique.mp3")], check=True)
print(f"musique.wav {duree:.1f} s + apercu-musique.mp3")
