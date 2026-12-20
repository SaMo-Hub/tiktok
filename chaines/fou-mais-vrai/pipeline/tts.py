"""Voix off locale avec Piper + timings mot à mot.

Usage : pipeline/.venv/bin/python pipeline/tts.py episodes/<dossier>

Lit le bloc de code de script.md (une ligne = une phrase), synthétise chaque ligne
avec Piper en demandant les alignements phonème/échantillons, puis écrit dans le
dossier de l'épisode :
  voice.mp3   voix normalisée à -15 LUFS (STYLE.md §6)
  words.json  [{text, start, end, line}] en secondes, pour les sous-titres
  lines.json  [{line, text, start, end}], pour caler les plans

Syntaxe du script : voir script_text.py (les balises d'émotion [excited] sont ignorées).
"""

import json
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np
from piper import PiperVoice, SynthesisConfig

from script_text import display_words, is_word, parse, read_lines

HERE = Path(__file__).resolve().parent
VOICE = HERE / "voices" / "fr_FR-tom-medium.onnx"
LENGTH_SCALE = 0.92  # < 1 = débit un peu plus vif
GAP_LINE = 0.32  # silence entre deux lignes (s)
GAP_SENTENCE = 0.18  # silence entre deux phrases d'une même ligne (s)
PUNCT = set(",.;:!?…—-\"«»")

def tts_text(words: list[str]) -> str:
    t = " ".join(words).replace("’", "'").replace("« ", "").replace(" »", "")
    return t.replace("«", "").replace("»", "")


SKIP = {"^", "$", "ˈ", "ˌ"}


def word_spans(chunk, offset: float, phones: list[tuple[float, float]]) -> list[tuple[float, float]]:
    """Début/fin de chaque mot d'un chunk, d'après les espaces de la phonémisation.
    Ajoute aussi à `phones` le début/fin de chaque phonème prononcé."""
    sr = chunk.sample_rate
    spans: list[tuple[float, float]] = []
    pos = 0
    cur_start = None
    cur_end = None
    for a in chunk.phoneme_alignments:
        n = int(a.num_samples)
        ph = a.phoneme
        if ph == " ":
            if cur_start is not None:
                spans.append((cur_start, cur_end))
            cur_start = cur_end = None
        elif ph not in SKIP and ph not in PUNCT:
            if cur_start is None:
                cur_start = offset + pos / sr
            cur_end = offset + (pos + n) / sr
            phones.append((offset + pos / sr, cur_end))
        pos += n
    if cur_start is not None:
        spans.append((cur_start, cur_end))
    return spans


def by_phonemes(voice: PiperVoice, words: list[str], phones: list[tuple[float, float]]) -> list[tuple[float, float]]:
    """Quand espeak fusionne deux mots (liaison, élision), on phonémise chaque mot
    seul et on répartit la vraie suite de phonèmes au prorata."""
    counts = []
    for w in words:
        ph = [p for sent in voice.phonemize(tts_text([w])) for p in sent if p != " " and p not in SKIP and p not in PUNCT]
        counts.append(max(1, len(ph)))
    total = sum(counts)
    out, acc = [], 0
    for c in counts:
        a = round(acc * len(phones) / total)
        b = max(a + 1, round((acc + c) * len(phones) / total))
        out.append((phones[min(a, len(phones) - 1)][0], phones[min(b, len(phones)) - 1][1]))
        acc += c
    return out


def main() -> None:
    ep = Path(sys.argv[1]).resolve()
    lines = read_lines(ep / "script.md")
    voice = PiperVoice.load(str(VOICE), include_alignments=True)
    cfg = SynthesisConfig(length_scale=LENGTH_SCALE)
    sr = voice.config.sample_rate

    audio: list[np.ndarray] = []
    t = 0.0
    words_out, lines_out = [], []
    for li, line in enumerate(lines):
        if li:
            audio.append(np.zeros(int(GAP_LINE * sr), dtype=np.int16))
            t += GAP_LINE
        segs = parse(line)
        spoken = [w for s in segs for w in s.spoken]
        line_start = t
        spans: list[tuple[float, float]] = []
        phones: list[tuple[float, float]] = []
        chunks = list(voice.synthesize(tts_text(spoken), syn_config=cfg, include_alignments=True))
        for ci, ch in enumerate(chunks):
            if ci:
                audio.append(np.zeros(int(GAP_SENTENCE * sr), dtype=np.int16))
                t += GAP_SENTENCE
            spans += word_spans(ch, t, phones)
            audio.append(ch.audio_int16_array)
            t += len(ch.audio_int16_array) / sr
        real = [w for w in spoken if is_word(w)]
        if len(spans) != len(real):
            print(f"  ligne {li + 1} : {len(spans)} groupes phonétiques pour {len(real)} mots → recalage par phonèmes")
            spans = by_phonemes(voice, real, phones)
        words_out += display_words(segs, spans, li)
        lines_out.append({"line": li, "text": line, "start": round(line_start, 3), "end": round(t, 3)})

    raw = ep / "voice.wav"
    with wave.open(str(raw), "wb") as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(sr)
        f.writeframes(np.concatenate(audio).tobytes())
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw), "-af", "loudnorm=I=-15:LRA=7:TP=-1.5",
         "-ar", "44100", "-b:a", "192k", str(ep / "voice.mp3")],
        check=True,
    )
    raw.unlink()
    (ep / "words.json").write_text(json.dumps(words_out, ensure_ascii=False, indent=1), encoding="utf-8")
    (ep / "lines.json").write_text(json.dumps(lines_out, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{len(lines)} lignes, {len(words_out)} mots, durée {t:.1f} s")


if __name__ == "__main__":
    main()
