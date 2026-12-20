"""Timings mot à mot d'une voix existante, en local et sans crédit (aligneur MMS de torchaudio).

Usage : pipeline/.venv-align/bin/python pipeline/align_local.py episodes/<dossier> <fichier audio>

Même rôle et mêmes sorties que align_elevenlabs.py (voice.mp3 à -15 LUFS, words.json,
lines.json), mais l'alignement forcé tourne sur la machine : l'endpoint ElevenLabs
consomme environ 1 crédit par seconde d'audio. Le modèle MMS_FA (~1,2 Go) est
téléchargé au premier lancement dans le cache de torch.

MMS ne connaît que a-z et l'apostrophe : les mots sont passés en minuscules sans accents.
"""

import json
import subprocess
import sys
import unicodedata
from pathlib import Path

import torch
import torchaudio
from torchaudio.pipelines import MMS_FA

from script_text import display_words, is_word, parse, read_lines

SR = MMS_FA.sample_rate


def romanize(word: str) -> str:
    w = word.lower().replace("’", "'").replace("œ", "oe").replace("æ", "ae")
    w = "".join(c for c in unicodedata.normalize("NFD", w) if unicodedata.category(c) != "Mn")
    return "".join(c for c in w if c in MMS_FA.get_dict() and c not in "-*")


def main() -> None:
    ep = Path(sys.argv[1]).resolve()
    audio = Path(sys.argv[2]).resolve()
    lines = read_lines(ep / "script.md")
    segs_by_line = [parse(l) for l in lines]
    real_by_line = [[w for s in segs for w in s.spoken if is_word(w)] for segs in segs_by_line]
    words = [romanize(w) for real in real_by_line for w in real]
    if not all(words):
        sys.exit(f"Mot vide après romanisation : {[w for real in real_by_line for w in real if not romanize(w)]}")

    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(audio), "-f", "f32le", "-ac", "1", "-ar", str(SR), "pipe:1"],
                         capture_output=True, check=True).stdout
    wave = torch.frombuffer(bytearray(raw), dtype=torch.float32).unsqueeze(0)

    model = MMS_FA.get_model(with_star=False)
    with torch.inference_mode():
        emission, _ = model(wave)
    spans = MMS_FA.get_aligner()(emission[0], MMS_FA.get_tokenizer()(words))
    ratio = wave.size(1) / emission.size(1) / SR
    times = [(round(sp[0].start * ratio, 3), round(sp[-1].end * ratio, 3)) for sp in spans]

    words_out, lines_out, k = [], [], 0
    for li, segs in enumerate(segs_by_line):
        n = len(real_by_line[li])
        line_spans = times[k:k + n]
        k += n
        words_out += display_words(segs, line_spans, li)
        lines_out.append({"line": li, "text": lines[li], "start": line_spans[0][0], "end": line_spans[-1][1]})

    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(audio), "-af", "loudnorm=I=-15:LRA=7:TP=-1.5",
                    "-ac", "1", "-ar", "44100", "-b:a", "192k", str(ep / "voice.mp3")], check=True)
    (ep / "words.json").write_text(json.dumps(words_out, ensure_ascii=False, indent=1), encoding="utf-8")
    (ep / "lines.json").write_text(json.dumps(lines_out, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{len(lines_out)} lignes, {len(words_out)} mots, fin de la voix à {lines_out[-1]['end']:.1f} s")


if __name__ == "__main__":
    main()
