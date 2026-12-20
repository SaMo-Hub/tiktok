"""Échantillons de la voix de Bao (Sacha décalé de -2, -3, -4 demi-tons) pour le choix de Sacha.
Usage (venv outils/python/.venv, PATH avec /opt/homebrew/bin) : python variantes_bao.py
Chaque fichier : une phrase de Noa (narrateur, voix de base) puis trois répliques de Bao, pour juger le contraste."""
import sys
from pathlib import Path
import numpy as np
from scipy.io import wavfile
ICI = Path(__file__).resolve().parent
RACINE = ICI.parents[4]
sys.path.insert(0, str(RACINE / "essais/style-roblox/outils"))
sys.path.insert(0, str(RACINE / "outils/voix"))
import voix_episode as ve  # noqa: E402
import client  # noqa: E402

NOA = "Mon seul ami, c'est Bao. Soigneur, niveau six. Il soigne tout. Il mange tout."
BAO = ["Tu finis pas ta tartine ?", "Elle était bonne, pourtant.",
       "Tiens. J'en ai deux. Je sais pas pourquoi… mais je crois qu'elles sont pour toi."]
res = client.generer([NOA] + BAO, cache=ICI / ".voix-max", voix="sacha")
lire = lambda t: ve.lire(res[t][0], 1.05)
blanc = lambda s: np.zeros(int(s * ve.SR), np.float32)
for dt in (-2, -3, -4):
    morceaux = [lire(NOA), blanc(0.5)]
    for t in BAO:
        morceaux += [ve.decaler(lire(t), dt), blanc(0.45)]
    x = np.concatenate(morceaux)
    x = x / max(1e-6, np.abs(x).max()) * 0.89
    w = ICI / f"bao{dt:+d}.wav"
    wavfile.write(w, ve.SR, (x * 32767).astype(np.int16))
    ve.subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", "-i", str(w), "-b:a", "192k", str(w.with_suffix(".mp3"))], check=True)
    w.unlink()
    print("écrit", w.with_suffix(".mp3").name)
