"""Voix off ElevenLabs v3 (balises d'émotion) + timings mot à mot.

Usage :
  pipeline/.venv/bin/python pipeline/tts_elevenlabs.py --voices            liste les voix du compte
  pipeline/.venv/bin/python pipeline/tts_elevenlabs.py episodes/<dossier>  génère la voix

Clé et voix dans .env (ELEVENLABS_API_KEY, ELEVENLABS_VOICE_ID). Écrit, comme tts.py :
voice.mp3 (-15 LUFS), words.json, lines.json. Chaque ligne est mise en cache dans
<épisode>/elevenlabs/ (clé = texte + voix + réglages) : relancer ne recoûte rien.

La clé passe à curl par un fichier de config lu sur stdin, jamais en argument
(visible dans `ps`).
"""

import base64
import hashlib
import json
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

import numpy as np

from script_text import display_words, is_word, parse, read_lines, sent_text

HERE = Path(__file__).resolve().parent
ENV = HERE.parent / ".env"
API = "https://api.elevenlabs.io/v1"
MODEL = "eleven_v3"
SETTINGS = {"stability": 0.0}  # v3 : 0 = « Creative », le plus expressif
SR = 44100
GAP_LINE = 0.25  # silence entre deux lignes (s)


def env() -> dict[str, str]:
    out = {}
    if ENV.exists():
        for l in ENV.read_text(encoding="utf-8").splitlines():
            if "=" in l and not l.lstrip().startswith("#"):
                k, v = l.split("=", 1)
                out[k.strip()] = v.strip().strip('"').strip("'")
    if not out.get("ELEVENLABS_API_KEY"):
        sys.exit(f"ELEVENLABS_API_KEY manquante dans {ENV}")
    return out


def call(key: str, method: str, path: str, body: dict | None = None) -> dict:
    cfg = f'header = "xi-api-key: {key}"\n'
    with tempfile.NamedTemporaryFile("w", suffix=".json", delete=True) as f:
        args = ["curl", "-sS", "-K", "-", "-X", method, f"{API}{path}", "-w", "\n%{http_code}"]
        if body is not None:
            json.dump(body, f, ensure_ascii=False)
            f.flush()
            args += ["-H", "Content-Type: application/json", "--data-binary", f"@{f.name}"]
        r = subprocess.run(args, input=cfg, capture_output=True, text=True, check=True)
    payload, _, code = r.stdout.rpartition("\n")
    if code != "200":
        sys.exit(f"ElevenLabs {code} sur {path} : {payload[:400]}")
    return json.loads(payload)


def list_voices(key: str) -> None:
    for v in call(key, "GET", "/voices")["voices"]:
        labels = ", ".join(f"{k}={x}" for k, x in (v.get("labels") or {}).items())
        print(f"{v['voice_id']}  {v['name']:<22} {v.get('category', ''):<10} {labels}")


def decode(mp3: bytes) -> np.ndarray:
    r = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", "pipe:0", "-f", "s16le", "-ac", "1", "-ar", str(SR), "pipe:1"],
                       input=mp3, capture_output=True, check=True)
    return np.frombuffer(r.stdout, dtype=np.int16)


def word_spans(sent: str, words: list[str], align: dict, offset: float) -> list[tuple[float, float]]:
    """Retrouve chaque mot prononcé dans l'alignement caractère par caractère."""
    chars = align["characters"]
    starts = align["character_start_times_seconds"]
    ends = align["character_end_times_seconds"]
    flat = "".join(chars).replace("’", "'")
    spans, cur = [], 0
    for w in words:
        i = flat.find(w.replace("’", "'"), cur)
        if i < 0:
            sys.exit(f"Mot « {w} » introuvable dans l'alignement de : {sent}")
        j = i + len(w) - 1
        spans.append((offset + starts[i], offset + ends[j]))
        cur = j + 1
    return spans


def main() -> None:
    cfg = env()
    key = cfg["ELEVENLABS_API_KEY"]
    if sys.argv[1] == "--voices":
        list_voices(key)
        return
    voice = cfg.get("ELEVENLABS_VOICE_ID") or sys.exit("ELEVENLABS_VOICE_ID manquant dans .env (voir --voices)")
    ep = Path(sys.argv[1]).resolve()
    cache = ep / "elevenlabs"
    cache.mkdir(exist_ok=True)

    audio: list[np.ndarray] = []
    t = 0.0
    words_out, lines_out = [], []
    for li, line in enumerate(read_lines(ep / "script.md")):
        if li:
            audio.append(np.zeros(int(GAP_LINE * SR), dtype=np.int16))
            t += GAP_LINE
        segs = parse(line)
        sent = sent_text(segs)
        h = hashlib.sha1(json.dumps([sent, voice, MODEL, SETTINGS]).encode()).hexdigest()[:12]
        hit = cache / f"{li:02d}-{h}.json"
        if hit.exists():
            data = json.loads(hit.read_text())
        else:
            print(f"  ligne {li + 1} : génération")
            data = call(key, "POST", f"/text-to-speech/{voice}/with-timestamps?output_format=mp3_44100_128",
                        {"text": sent, "model_id": MODEL, "voice_settings": SETTINGS})
            hit.write_text(json.dumps(data))
        pcm = decode(base64.b64decode(data["audio_base64"]))
        real = [w for s in segs for w in s.spoken if is_word(w)]
        spans = word_spans(sent, real, data["alignment"], t)
        words_out += display_words(segs, spans, li)
        lines_out.append({"line": li, "text": line, "start": round(t, 3), "end": round(t + len(pcm) / SR, 3)})
        audio.append(pcm)
        t += len(pcm) / SR

    raw = ep / "voice.wav"
    with wave.open(str(raw), "wb") as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(SR)
        f.writeframes(np.concatenate(audio).tobytes())
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw), "-af", "loudnorm=I=-15:LRA=7:TP=-1.5",
                    "-ar", "44100", "-b:a", "192k", str(ep / "voice.mp3")], check=True)
    raw.unlink()
    (ep / "words.json").write_text(json.dumps(words_out, ensure_ascii=False, indent=1), encoding="utf-8")
    (ep / "lines.json").write_text(json.dumps(lines_out, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{len(lines_out)} lignes, {len(words_out)} mots, durée {t:.1f} s")


if __name__ == "__main__":
    main()
