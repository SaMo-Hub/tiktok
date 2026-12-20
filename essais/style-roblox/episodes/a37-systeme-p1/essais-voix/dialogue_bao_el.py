"""Écoute de la voix ElevenLabs de Bao (assets/voix/bao-el) dans un dialogue avec Noa (narrateur, voix de Sacha), même vitesse que l'épisode.
Usage (venv outils/python/.venv, PATH avec /opt/homebrew/bin) : python dialogue_bao_el.py → bao-elevenlabs-dialogue.mp3"""
import sys
from pathlib import Path
import numpy as np
from scipy.io import wavfile
ICI = Path(__file__).resolve().parent
RACINE = ICI.parents[4]
sys.path.insert(0, str(RACINE / "essais/style-roblox/outils")); sys.path.insert(0, str(RACINE / "outils/voix"))
import voix_episode as ve  # noqa: E402
import client  # noqa: E402
D = [("narr", "Mon seul ami, c'est Bao. Soigneur, niveau six. Il soigne tout. Il mange tout."),
     ("bao", "Tu finis pas ta tartine ?"),
     ("narr", "J'en ai mangé deux. Bao a mangé la troisième."),
     ("bao", "Elle était bonne, pourtant."),
     ("narr", "Bao ne se souvenait plus de moi. Mais il avait gardé nos tartines."),
     ("bao", "Tiens. J'en ai deux. Je sais pas pourquoi… mais je crois qu'elles sont pour toi.")]
cache = ICI.parent / ".voix-max"
res = {**client.generer([t for q, t in D if q == "narr"], cache=cache, voix="sacha"),
       **client.generer([t for q, t in D if q == "bao"], cache=cache, voix="bao-el")}
morceaux = []
for q, t in D:
    x = ve.lire(res[t][0], 1.05)
    morceaux += [x, np.zeros(int(0.45 * ve.SR), np.float32)]
# niveau : chaque réplique ramenée à la sonie du narrateur
ref = ve.sonie(np.concatenate([ve.lire(res[t][0], 1.05) for q, t in D if q == "narr"]))
morceaux = [m * 10 ** ((ref - ve.sonie(m)) / 20) if len(m) > ve.SR // 2 else m for m in morceaux]
x = np.concatenate(morceaux); x = x / max(1e-6, np.abs(x).max()) * 0.89
w = ICI / "bao-elevenlabs-dialogue.wav"; wavfile.write(w, ve.SR, (x * 32767).astype(np.int16))
ve.subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", "-i", str(w), "-b:a", "192k", str(w.with_suffix(".mp3"))], check=True); w.unlink()
print("écrit", w.with_suffix(".mp3"))
