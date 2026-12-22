"""« Atchoum ! » de Haru (a52, plan 13) avec le clone de la voix de Sacha (règle : jamais de synthèse robotique). 3 prises Qwen, on garde la plus nette
(pic de niveau le plus net, durée courte). Usage : ../../outils/python/.venv/bin/python outils/atchoum_a52.py → episodes/a52-roi-demon/sons/atchoum.wav (48 kHz mono)."""
import subprocess, sys
from pathlib import Path
import numpy as np
RACINE = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(RACINE / "outils/voix"))
import client  # noqa: E402
D = Path("episodes/a52-roi-demon"); SR = 48000
TEXTES = ["Atchoum !", "Ha… atchoum !", "Atchaa !"]
res = client.generer(TEXTES, cache=D / ".voix-atchoum", voix="sacha")
(D / "sons").mkdir(exist_ok=True)
best = None
for t in TEXTES:
    mp3 = res[t][0]
    raw = subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-i", str(mp3), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).astype(np.float64)
    dur = len(x) / SR; crete = np.abs(x).max() / (np.sqrt(np.mean(x ** 2)) + 1e-9)
    print(t, round(dur, 2), round(crete, 1))
    sc = crete - 2.0 * max(0, dur - 1.1) + (10 if t == TEXTES[0] else 0)   # « Atchoum ! » complet de préférence
    if best is None or sc > best[0]: best = (sc, t, x)
_, t, x = best; x = x / (np.abs(x).max() + 1e-9) * 0.9
subprocess.run(["ffmpeg", "-y", "-nostdin", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", str(D / "sons/atchoum.wav")], input=x.astype(np.float32).tobytes(), check=True)
print("gardé :", t)
