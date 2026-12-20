"""Raccourcit les blancs trop longs d'une voix déjà alignée, sans toucher aux mots.

Usage : pipeline/.venv/bin/python pipeline/resserrer.py episodes/<dossier> [--serre]

--serre : blancs au niveau RicksClips (moins d'1 s de blancs cumulés par vidéo, mesuré sur 20 shorts
par le dépôt claude-animated-shorts) : 0,18 s entre deux phrases, 0,12 s après une virgule, 0,3 s après « … ».

Lit voice.mp3, words.json et lines.json, retire le milieu de chaque silence plus long
que son plafond (selon la ponctuation qui le précède), recolle avec un fondu de 10 ms
et décale tous les timings. Réécrit les trois fichiers en place (-15 LUFS).
Relancer l'alignement (align_local.py) sur la voix d'origine annule l'opération.
"""

import json
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

SR = 44100
FADE = int(0.01 * SR)


SERRE = "--serre" in sys.argv


def ceiling(prev: str, line_change: bool) -> float:
    """Durée maximale du blanc après le mot `prev`."""
    if SERRE:
        if prev.endswith("…"):
            return 0.3
        if prev[-1] in ".!?":
            return 0.22 if line_change else 0.18
        if prev[-1] in ",:;":
            return 0.12
        return 0.2
    if prev.endswith("…"):
        return 0.5  # suspense voulu
    if prev[-1] in ".!?":
        return 0.4 if line_change else 0.35
    if prev[-1] in ",:;":
        return 0.3
    return 0.4


def main() -> None:
    ep = Path(sys.argv[1]).resolve()
    words = json.loads((ep / "words.json").read_text(encoding="utf-8"))
    lines = json.loads((ep / "lines.json").read_text(encoding="utf-8"))
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(ep / "voice.mp3"), "-f", "s16le", "-ac", "1", "-ar", str(SR), "pipe:1"],
                         capture_output=True, check=True).stdout
    pcm = np.frombuffer(raw, dtype=np.int16).astype(np.float32)

    # coupes : (début, fin) en secondes, prises au milieu de chaque blanc trop long
    cuts = []
    for a, b in zip(words, words[1:]):
        gap = b["start"] - a["end"]
        keep = ceiling(a["text"].rstrip(" »"), a["line"] != b["line"])
        if gap > keep + 0.05:
            cuts.append((a["end"] + keep / 2, b["start"] - keep / 2))

    def shift(t: float) -> float:
        return t - sum(min(e, t) - s for s, e in cuts if t > s)

    out, pos = [], 0
    for s, e in cuts:
        seg = pcm[pos:int(s * SR)].copy()
        seg[-FADE:] *= np.linspace(1, 0, FADE)
        out.append(seg)
        pos = int(e * SR)
        nxt = pcm[pos:pos + FADE]
        pcm[pos:pos + len(nxt)] = nxt * np.linspace(0, 1, len(nxt))
    out.append(pcm[pos:])
    audio = np.concatenate(out).clip(-32768, 32767).astype(np.int16)

    tmp = ep / "voice-resserree.wav"
    with wave.open(str(tmp), "wb") as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(SR)
        f.writeframes(audio.tobytes())
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(tmp), "-af", "loudnorm=I=-15:LRA=7:TP=-1.5",
                    "-ar", "44100", "-b:a", "192k", str(ep / "voice.mp3")], check=True)
    tmp.unlink()

    for w in words:
        w["start"], w["end"] = round(shift(w["start"]), 3), round(shift(w["end"]), 3)
    for l in lines:
        l["start"], l["end"] = round(shift(l["start"]), 3), round(shift(l["end"]), 3)
    (ep / "words.json").write_text(json.dumps(words, ensure_ascii=False, indent=1), encoding="utf-8")
    (ep / "lines.json").write_text(json.dumps(lines, ensure_ascii=False, indent=1), encoding="utf-8")
    removed = sum(e - s for s, e in cuts)
    print(f"{len(cuts)} blancs raccourcis, {removed:.1f} s retirées, fin de la voix à {lines[-1]['end']:.1f} s")


if __name__ == "__main__":
    main()
