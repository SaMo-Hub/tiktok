"""Bornes mot à mot des phrases synthétisées (aligneur MMS de torchaudio, texte connu).

Lancé par `client.py` avec `outils/python/.venv-align/bin/python`. Pour chaque ligne de la requête dont
`<cle>.wav` existe et `<cle>.json` manque : coupe le silence de début et de fin, écrit `<cle>.mp3` et
`<cle>.json` = `[{"text", "start", "end"}]` en secondes, la même forme que les WordBoundary d'edge-tts
(mots sans ponctuation). MMS ne connaît que a-z et l'apostrophe : un mot sans lettre (« 12 ») reçoit des
bornes interpolées entre ses voisins.
"""
import json
import re
import subprocess
import sys
import unicodedata
from pathlib import Path

import torch
from torchaudio.pipelines import MMS_FA

SR = MMS_FA.sample_rate
DICO = MMS_FA.get_dict()
PONCT = "«»“”\"'’.,;:!?…()[]{}—–-*"


def romaniser(mot: str) -> str:
    w = mot.lower().replace("’", "'").replace("œ", "oe").replace("æ", "ae")
    w = "".join(c for c in unicodedata.normalize("NFD", w) if unicodedata.category(c) != "Mn")
    return "".join(c for c in w if c in DICO and c not in "-*")


def mots(texte: str):
    out = []
    for brut in texte.split():
        m = brut.strip(PONCT)
        if re.search(r"\w", m):
            out.append(m)
    return out


def lire(chemin: Path, sr: int) -> torch.Tensor:
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(chemin), "-f", "f32le", "-ac", "1", "-ar", str(sr), "pipe:1"],
                         capture_output=True, check=True).stdout
    return torch.frombuffer(bytearray(raw), dtype=torch.float32).unsqueeze(0)


def main():
    req = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    cache = Path(sys.argv[2])
    model = None
    for l in req["lignes"]:
        wav, js = cache / f"{l['cle']}.wav", cache / f"{l['cle']}.json"
        if js.exists() or not wav.exists():
            continue
        # silence de début et de fin retiré (seuil -45 dB), 60 ms gardés de chaque côté
        brut = lire(wav, 24000)[0].numpy()
        env = abs(brut)
        seuil = 10 ** (-45 / 20)
        idx = (env > seuil).nonzero()[0]
        a = max(0, idx[0] - 1440) if len(idx) else 0
        b = min(len(brut), idx[-1] + 1440) if len(idx) else len(brut)
        mp3 = cache / f"{l['cle']}.mp3"
        p = subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", "24000", "-ac", "1", "-i", "pipe:0",
                            "-codec:a", "libmp3lame", "-q:a", "2", str(mp3)], input=brut[a:b].astype("float32").tobytes(), check=True)
        liste = mots(l["texte"])
        onde = lire(mp3, SR)
        duree = onde.size(1) / SR
        if model is None:
            model = MMS_FA.get_model(with_star=False)
        rom = [romaniser(m) for m in liste]
        alignables = [i for i, r in enumerate(rom) if r]
        bornes = [None] * len(liste)
        if alignables:
            with torch.inference_mode():
                emission, _ = model(onde)
            spans = MMS_FA.get_aligner()(emission[0], MMS_FA.get_tokenizer()([rom[i] for i in alignables]))
            ratio = onde.size(1) / emission.size(1) / SR
            for i, sp in zip(alignables, spans):
                bornes[i] = (round(sp[0].start * ratio, 3), round(sp[-1].end * ratio, 3))
        # interpolation des mots sans lettre
        for i in range(len(liste)):
            if bornes[i] is None:
                av = next((bornes[j][1] for j in range(i - 1, -1, -1) if bornes[j]), 0.0)
                ap = next((bornes[j][0] for j in range(i + 1, len(liste)) if bornes[j]), duree)
                bornes[i] = (round(av, 3), round(max(av, ap), 3))
        js.write_text(json.dumps([{"text": m, "start": s, "end": e} for m, (s, e) in zip(liste, bornes)], ensure_ascii=False),
                      encoding="utf-8")


if __name__ == "__main__":
    main()
