#!/usr/bin/env python3
"""Voix d'un épisode avec edge-tts (voix neuronales Microsoft) + timings mot à mot.

Usage : pipeline/.venv/bin/python pipeline/tts.py episodes/<slug>

Narration : voix commune « Max » (Qwen3-TTS, outils/voix/client.py), fabriquée en un seul
passage pour tout l'épisode. Une scène qui surcharge la voix avec sa propre clé "voice"
(name, rate, pitch : répliques de personnages) reste en edge-tts. Repli automatique sur
edge-tts (scenes.json["voice"], Henri +5 %) si la voix Max échoue ; `--edge` force ce repli.
Une scène au texte vide n'ajoute que sa pause. words.json["narration"] note la voix utilisée.

Lit scenes.json, synthétise chaque scène d'un seul tenant (intonation naturelle) en
récupérant les WordBoundary, puis raccourcit les blancs entre les mots
(plafonds ci-dessous) en recalant les timings. Écrit voice.mp3 et words.json dans
l'épisode, et copie la voix dans remotion/public/episodes/<slug>/.
"""
import asyncio
import json
import re
import shutil
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

import edge_tts

RACINE = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(RACINE / "outils" / "voix"))

SR = 44100
TICK = 1e7  # les offsets edge-tts sont en unités de 100 ns
GAP_MOT = 0.06  # blanc max entre deux mots
GAP_VIRGULE = 0.12  # après , ; :
GAP_POINT = 0.22  # après . ? ! …
FIN_MOT = 0.05  # marge gardée après le dernier mot d'une scène


def tokens(text: str) -> list[str]:
    """Mots du sous-titre ; la ponctuation isolée (« surprise ? ») reste collée au mot."""
    out: list[str] = []
    prefixe = ""  # « ouvrant : collé au mot suivant
    for tok in text.split():
        if not any(ch.isalnum() for ch in tok):
            if tok in ("«", "(", "—") or not out:
                prefixe += tok + " "
            else:
                out[-1] += " " + tok
        else:
            out.append(prefixe + tok)
            prefixe = ""
    return out


def norm(s: str) -> str:
    return re.sub(r"[^\w]", "", s.lower())


async def synth(text: str, voice: dict, mp3: Path) -> list[tuple[str, float, float]]:
    com = edge_tts.Communicate(text, voice["name"], rate=voice.get("rate", "+0%"), pitch=voice.get("pitch", "+0Hz"),
                               boundary="WordBoundary")
    bounds = []
    with open(mp3, "wb") as f:
        async for chunk in com.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                start = chunk["offset"] / TICK
                bounds.append((chunk["text"], start, start + chunk["duration"] / TICK))
    return bounds


def align(toks: list[str], bounds: list[tuple[str, float, float]]) -> list[tuple[str, float, float]]:
    """Associe chaque mot du texte aux WordBoundary (qui peuvent couper « jusqu'à » en deux)."""
    out, j = [], 0
    for tok in toks:
        target = norm(tok)
        if j >= len(bounds):
            raise RuntimeError(f"plus de repères pour « {tok} »")
        start, end, acc = bounds[j][1], bounds[j][2], norm(bounds[j][0])
        j += 1
        while len(acc) < len(target) and j < len(bounds):
            acc += norm(bounds[j][0])
            end = bounds[j][2]
            j += 1
        if acc != target:
            print(f"  alignement approximatif : « {tok} » ↔ « {acc} »", file=sys.stderr)
        out.append((tok, start, end))
    return out


def read_pcm(path: Path) -> bytes:
    wav = path.with_suffix(".wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(path), "-ar", str(SR), "-ac", "1", "-sample_fmt", "s16", str(wav)], check=True)
    with wave.open(str(wav)) as w:
        return w.readframes(w.getnframes())


def at(sec: float) -> int:
    return max(0, int(round(sec * SR))) * 2  # octets, 16 bits mono


def est_narration(sc: dict) -> bool:
    return not (sc.get("voice") or {}).get("name")


def voix_max(data: dict, ep_dir: Path):
    """Voix Max pour toutes les scènes de narration ; None (avec avertissement) en cas d'échec."""
    try:
        import client
        textes = [sc.get("tts", sc["text"]) for sc in data["scenes"] if est_narration(sc) and sc.get("tts", sc["text"]).strip()]
        return client.generer(textes, cache=ep_dir / ".voix-max") if textes else {}
    except BaseException as e:  # noqa: BLE001 : la production de 5 h ne doit jamais casser
        if isinstance(e, KeyboardInterrupt):
            raise
        print(f"AVERTISSEMENT : voix Max indisponible ({type(e).__name__} : {e}) ;"
              " repli sur edge-tts Henri pour tout l'épisode.", file=sys.stderr)
        return None


def main(ep_dir: Path, force_edge: bool = False):
    data = json.loads((ep_dir / "scenes.json").read_text())
    voice = data["voice"]
    max_res = None if force_edge else voix_max(data, ep_dir)
    narration = "edge-henri" if max_res is None else "max"
    tmp = Path(tempfile.mkdtemp(prefix="tts-"))
    pcm = bytearray()
    words, scenes = [], []

    def t() -> float:
        return len(pcm) / 2 / SR

    for n, sc in enumerate(data["scenes"]):
        start = t()
        text = sc.get("tts", sc["text"])
        if text.strip():
            mp3 = tmp / f"{n:03d}.mp3"
            # Une scène peut prendre une autre voix (répliques des personnages).
            if max_res is not None and est_narration(sc):
                src, bn = max_res[text.strip()]
                shutil.copy(src, mp3)
                bounds = [(b["text"], float(b["start"]), float(b["end"])) for b in bn]
            else:
                bounds = asyncio.run(synth(text, {**voice, **sc.get("voice", {})}, mp3))
            audio = read_pcm(mp3)
            mots = align(tokens(sc["text"]), bounds)
            for i, (tok, s, e) in enumerate(mots):
                nxt = mots[i + 1][1] if i + 1 < len(mots) else None
                gap = GAP_POINT if re.search(r"[.?!…]$", tok) else GAP_VIRGULE if re.search(r"[,;:]$", tok) else GAP_MOT
                cut_end = min(nxt, e + gap) if nxt is not None else e + FIN_MOT
                seg_start = s if i else max(0.0, s - 0.03)
                t0 = t()
                pcm += audio[at(seg_start):at(cut_end)]
                words.append({"text": tok, "start": round(t0 + (s - seg_start), 3), "end": round(t0 + (e - seg_start), 3), "scene": sc["id"]})
        pcm += bytes(at(sc.get("pause", 0)))
        scenes.append({"id": sc["id"], "start": round(start, 3), "end": round(t(), 3)})

    wav = tmp / "voice.wav"
    with wave.open(str(wav), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(bytes(pcm))
    mp3 = ep_dir / "voice.mp3"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(wav), "-c:a", "libmp3lame", "-b:a", "192k", str(mp3)], check=True)

    out = {"duration": round(t(), 3), "narration": narration, "scenes": scenes, "words": words}
    (ep_dir / "words.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))

    pub = Path(__file__).resolve().parent.parent / "remotion" / "public" / "episodes" / data["slug"]
    pub.mkdir(parents=True, exist_ok=True)
    shutil.copy(mp3, pub / "voice.mp3")
    shutil.rmtree(tmp)
    print(f"voix ({narration}) : {t():.2f} s, {len(words)} mots, {len(scenes)} scènes")


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if a != "--edge"]
    main(Path(args[0]).resolve(), force_edge="--edge" in sys.argv[1:])
