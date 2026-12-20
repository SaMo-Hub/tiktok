"""Timings mot à mot d'une voix générée sur le site d'ElevenLabs (alignement forcé).

Usage : pipeline/.venv/bin/python pipeline/align_elevenlabs.py episodes/<dossier> <fichier audio>

Sert quand la voix n'est pas utilisable par l'API (voix de la bibliothèque en offre
gratuite) : on génère l'audio sur le site à partir de `texte-a-coller.txt`, puis ce
script l'aligne sur le texte du script (endpoint /forced-alignment, sans crédit) et
écrit voice.mp3 (-15 LUFS), words.json et lines.json, comme tts.py.
"""

import json
import subprocess
import sys
from pathlib import Path

from script_text import display_words, is_word, parse, read_lines, sent_text
from tts_elevenlabs import API, env


def main() -> None:
    ep = Path(sys.argv[1]).resolve()
    audio = Path(sys.argv[2]).resolve()
    key = env()["ELEVENLABS_API_KEY"]
    lines = read_lines(ep / "script.md")
    segs_by_line = [parse(l) for l in lines]
    text = "\n".join(sent_text(s, tags=False) for s in segs_by_line)

    r = subprocess.run(
        ["curl", "-sS", "-K", "-", "-X", "POST", f"{API}/forced-alignment", "-F", f"file=@{audio}", "-F", f"text={text}", "-w", "\n%{http_code}"],
        input=f'header = "xi-api-key: {key}"\n', capture_output=True, text=True, check=True,
    )
    payload, _, code = r.stdout.rpartition("\n")
    if code != "200":
        sys.exit(f"ElevenLabs {code} : {payload[:400]}")
    aligned = [w for w in json.loads(payload)["words"] if is_word(w["text"])]

    words_out, lines_out, k = [], [], 0
    for li, segs in enumerate(segs_by_line):
        real = [w for s in segs for w in s.spoken if is_word(w)]
        spans = [(w["start"], w["end"]) for w in aligned[k:k + len(real)]]
        if len(spans) != len(real):
            sys.exit(f"Alignement incomplet ligne {li + 1} : {len(spans)} mots sur {len(real)}")
        k += len(real)
        words_out += display_words(segs, spans, li)
        lines_out.append({"line": li, "text": lines[li], "start": round(spans[0][0], 3), "end": round(spans[-1][1], 3)})
    if k != len(aligned):
        print(f"  attention : {len(aligned) - k} mots alignés en trop")

    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(audio), "-af", "loudnorm=I=-15:LRA=7:TP=-1.5",
                    "-ac", "1", "-ar", "44100", "-b:a", "192k", str(ep / "voice.mp3")], check=True)
    (ep / "words.json").write_text(json.dumps(words_out, ensure_ascii=False, indent=1), encoding="utf-8")
    (ep / "lines.json").write_text(json.dumps(lines_out, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{len(lines_out)} lignes, {len(words_out)} mots, fin de la voix à {lines_out[-1]['end']:.1f} s")


if __name__ == "__main__":
    main()
