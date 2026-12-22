"""Toux de Nao (a54, plan 40) avec le clone de sa voix (dorian), pas de synthèse robotique. Prend la prise la plus courte.
Usage : ../../outils/python/.venv/bin/python outils/toux_a54.py → episodes/a54-main-vide/sons/toux.wav (48 kHz mono)."""
import subprocess, sys
from pathlib import Path
import numpy as np
RACINE = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(RACINE / "outils/voix"))
import client  # noqa: E402
D = Path("episodes/a54-main-vide/sons"); SR = 48000
TEXTES = ["Keuf !", "Kof, kof !", "Heurm !"]
res = client.generer(TEXTES, cache=D / ".voix-toux", voix="dorian")
pr = []
for t in TEXTES:
    raw = subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-i", str(res[t][0]), "-ac", "1", "-ar", str(SR), "-af", "silenceremove=start_periods=1:start_threshold=-40dB", "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).astype(np.float64)
    e = np.where(np.abs(x) > 0.02 * np.abs(x).max())[0]
    x = x[: e[-1] + 1]
    print(t, round(len(x) / SR, 2))
    pr.append(x)
x = min(pr, key=len)[: int(0.6 * SR)]
x = x / (np.abs(x).max() + 1e-9) * 0.9
x[-2400:] *= np.linspace(1, 0, 2400)
subprocess.run(["ffmpeg", "-y", "-nostdin", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", str(D / "toux.wav")], input=x.astype(np.float32).tobytes(), check=True)
