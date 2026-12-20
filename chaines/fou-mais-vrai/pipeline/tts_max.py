"""Voix de narration de la chaîne : voix commune « Max » (Qwen3-TTS, `outils/voix/`), repli edge-tts Henri +4 %.

Usage : pipeline/.venv/bin/python pipeline/tts_max.py episodes/<dossier> [--edge] [--voix fr-FR-HenriNeural] [--debit +4%]

Écrit <épisode>/voix-essais/voix.mp3 (une ligne du script = une phrase, 0,3 s entre deux lignes, balises
d'émotion retirées) et <épisode>/voix-utilisee.txt (« max » ou « edge-henri »). Enchaîner ensuite avec
align_local.py <épisode> <épisode>/voix-essais/voix.mp3, puis resserrer.py --serre.

Toutes les lignes sont fabriquées en un seul passage par `client.generer`. Si la voix Max échoue
(ErreurVoix ou toute autre exception), un avertissement part sur stderr et le script retombe sur
edge-tts : la production automatique ne doit jamais casser. `--edge` force l'ancienne voix.
"""

import asyncio
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

from script_text import parse, read_lines, sent_text
from tts_edge import GAP, SR, decode

RACINE = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(RACINE / "outils/voix"))


def ecrire(parts: list, dest: Path) -> None:
    dest.parent.mkdir(exist_ok=True)
    raw = dest.with_suffix(".wav")
    with wave.open(str(raw), "wb") as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(SR)
        f.writeframes(np.concatenate(parts[:-1]).tobytes())
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw), "-b:a", "192k", str(dest)], check=True)
    raw.unlink()


def voix_max(textes: list, ep: Path) -> list:
    import client  # outils/voix/client.py

    res = client.generer(textes, cache=ep / ".voix-max")
    parts = []
    for t in textes:
        parts += [decode(res[t.strip()][0]), np.zeros(int(GAP * SR), dtype=np.int16)]
    return parts


async def voix_edge(textes: list, voice: str, rate: str) -> list:
    import tempfile
    import edge_tts

    parts = []
    with tempfile.TemporaryDirectory() as tmp:
        for i, text in enumerate(textes):
            out = Path(tmp) / f"{i:02d}.mp3"
            await edge_tts.Communicate(text, voice, rate=rate).save(str(out))
            parts += [decode(out), np.zeros(int(GAP * SR), dtype=np.int16)]
    return parts


def main() -> None:
    args = sys.argv[1:]
    force_edge = "--edge" in args
    opts = {}
    for k in ("--voix", "--debit"):
        if k in args:
            i = args.index(k)
            opts[k] = args[i + 1]
            del args[i:i + 2]
    args = [a for a in args if a != "--edge"]
    ep = Path(args[0]).resolve()
    voice = opts.get("--voix", "fr-FR-HenriNeural")
    rate = opts.get("--debit", "+4%")
    textes = [sent_text(parse(l), tags=False) for l in read_lines(ep / "script.md")]
    dest = ep / "voix-essais" / "voix.mp3"

    parts, utilisee = None, ""
    if not force_edge:
        try:
            parts, utilisee = voix_max(textes, ep), "max"
        except BaseException as e:  # noqa: BLE001 : repli quoi qu'il arrive
            if isinstance(e, KeyboardInterrupt):
                raise
            print(f"AVERTISSEMENT : voix Max indisponible ({type(e).__name__} : {str(e)[:300]}) "
                  f"-> repli sur edge-tts {voice} {rate}", file=sys.stderr)
    if parts is None:
        parts = asyncio.run(voix_edge(textes, voice, rate))
        utilisee = f"edge-{voice.split('-')[2].lower().replace('neural', '')} {rate}"
    ecrire(parts, dest)
    (ep / "voix-utilisee.txt").write_text(utilisee + "\n", encoding="utf-8")
    print(f"voix : {utilisee}")
    print(dest)


if __name__ == "__main__":
    main()
