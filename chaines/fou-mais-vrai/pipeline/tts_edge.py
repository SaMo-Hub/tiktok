"""Voix de dépannage Microsoft (edge-tts), en attendant ElevenLabs. Tests uniquement.

Usage : pipeline/.venv/bin/python pipeline/tts_edge.py episodes/<dossier> [voix] [débit]
        (par défaut fr-FR-HenriNeural, débit +8 %)

Écrit <épisode>/voix-essais/edge-<voix>.mp3 : une phrase par appel, 0,3 s entre deux phrases.
Les balises d'émotion sont retirées (ces voix ne les jouent pas). Enchaîner ensuite avec
align_local.py puis resserrer.py, comme pour une voix générée sur le site d'ElevenLabs.
"""

import asyncio
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

import edge_tts
import numpy as np

from script_text import parse, read_lines, sent_text

SR = 44100
GAP = 0.3


def decode(path: Path) -> np.ndarray:
    r = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(path), "-f", "s16le", "-ac", "1", "-ar", str(SR), "pipe:1"],
                       capture_output=True, check=True)
    return np.frombuffer(r.stdout, dtype=np.int16)


async def main() -> None:
    ep = Path(sys.argv[1]).resolve()
    voice = sys.argv[2] if len(sys.argv) > 2 else "fr-FR-HenriNeural"
    rate = sys.argv[3] if len(sys.argv) > 3 else "+8%"
    parts = []
    with tempfile.TemporaryDirectory() as tmp:
        for i, line in enumerate(read_lines(ep / "script.md")):
            text = sent_text(parse(line), tags=False)
            out = Path(tmp) / f"{i:02d}.mp3"
            await edge_tts.Communicate(text, voice, rate=rate).save(str(out))
            parts += [decode(out), np.zeros(int(GAP * SR), dtype=np.int16)]
            print(f"  ligne {i + 1} : {text[:60]}")
    dest = ep / "voix-essais" / f"edge-{voice.split('-')[2].lower()}.mp3"
    dest.parent.mkdir(exist_ok=True)
    raw = dest.with_suffix(".wav")
    with wave.open(str(raw), "wb") as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(SR)
        f.writeframes(np.concatenate(parts[:-1]).tobytes())
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw), "-b:a", "192k", str(dest)], check=True)
    raw.unlink()
    print(dest)


if __name__ == "__main__":
    asyncio.run(main())
