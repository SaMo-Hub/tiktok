"""Lecture du texte narré de script.md, commune aux moteurs de voix.

Syntaxe d'une ligne :
  [1920](vingt)  affiché « 1920 », prononcé « vingt »
  [excited]      balise d'émotion ElevenLabs v3 : envoyée à ElevenLabs, ni affichée ni lue par Piper
"""

import re
import sys
from dataclasses import dataclass
from pathlib import Path

TOKEN = re.compile(r"\[([^\]]+)\]\(([^)]+)\)|\[([^\]]+)\](?!\()|(\S+)")


@dataclass
class Seg:
    kind: str  # "word" (mot ou ponctuation isolée) ou "tag"
    display: str
    spoken: list[str]


def read_lines(script: Path) -> list[str]:
    text = script.read_text(encoding="utf-8")
    block = re.search(r"## Texte narré.*?```\n(.*?)```", text, re.S)
    if not block:
        sys.exit("Bloc de texte narré introuvable dans script.md")
    return [l.strip() for l in block.group(1).splitlines() if l.strip()]


def parse(line: str) -> list[Seg]:
    segs: list[Seg] = []
    for m in TOKEN.finditer(line):
        if m.group(1):
            segs.append(Seg("word", m.group(1), m.group(2).split()))
        elif m.group(3):
            segs.append(Seg("tag", f"[{m.group(3)}]", []))
        else:
            segs.append(Seg("word", m.group(4), [m.group(4)]))
    return segs


def is_word(w: str) -> bool:
    return any(c.isalnum() for c in w)


def display_words(segs: list[Seg], spans: list[tuple[float, float]], line: int) -> list[dict]:
    """Jetons affichés avec leurs temps. `spans` = un (début, fin) par mot prononcé réel.
    La ponctuation isolée se colle au mot précédent, le guillemet ouvrant au suivant."""
    out: list[dict] = []
    k = 0
    prefix = ""
    for s in segs:
        if s.kind == "tag":
            continue
        if not is_word(s.display):
            if s.display == "«":
                prefix = "« "
            elif out:
                # espace (insécable) avant : ; ? ! », rien avant . , …
                sep = " " if s.display[0] in ":;?!»" else ""
                out[-1]["text"] += sep + s.display
            continue
        n = len([w for w in s.spoken if is_word(w)])
        group = spans[k:k + n]
        out.append({"text": prefix + s.display, "start": round(group[0][0], 3), "end": round(group[-1][1], 3), "line": line})
        prefix = ""
        k += n
    return out


def sent_text(segs: list[Seg], tags: bool = True) -> str:
    """Texte envoyé au moteur de voix : mots prononcés, balises si demandées,
    point / virgule / points de suspension recollés au mot précédent."""
    out = ""
    for s in segs:
        if s.kind == "tag":
            if tags:
                out += (" " if out else "") + s.display
            continue
        piece = " ".join(s.spoken)
        out += piece if (out and piece[0] in ".,…" and not is_word(piece)) else (" " if out else "") + piece
    return out
