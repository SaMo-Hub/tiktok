"""Voix commune des chaînes (Qwen3-TTS, voix de Sacha depuis le 14/12/2026) : interface à importer depuis le
pipeline d'une chaîne. `VOIX` nomme le dossier `voix/<nom>/` utilisé par défaut (« max » = ancienne voix commune).

Bibliothèque standard seulement : s'importe depuis n'importe quel venv.

    import sys; sys.path.insert(0, "<racine Tiktok>/outils/voix")
    import client
    res = client.generer(["Phrase un.", "Phrase deux."], cache=Path("episodes/<dossier>/.voix-max"))
    mp3, bornes = res["Phrase un."]      # bornes = [{"text", "start", "end"}] en secondes, comme edge-tts

Toutes les phrases d'un épisode sont fabriquées en un seul passage (le modèle se charge une fois),
puis alignées mot à mot. Le cache est indexé par le texte : relancer ne refait que les phrases changées.
Lève `ErreurVoix` en cas d'échec : la chaîne doit alors se replier sur edge-tts.
"""
import hashlib
import json
import subprocess
from pathlib import Path

RACINE = Path(__file__).resolve().parents[2]
PY_QWEN = RACINE / "outils/python/.venv-qwen-tts/bin/python"
PY_ALIGN = RACINE / "outils/python/.venv-align/bin/python"
ICI = Path(__file__).resolve().parent
VOIX = "sacha"


class ErreurVoix(RuntimeError):
    pass


def cle(texte: str, voix: str = VOIX) -> str:
    return hashlib.sha1((f"{voix}-v1|" + texte.strip()).encode("utf-8")).hexdigest()[:16]


def generer(textes, cache, delai=3600, voix=VOIX):
    cache = Path(cache).resolve()
    cache.mkdir(parents=True, exist_ok=True)
    uniques = list(dict.fromkeys(t.strip() for t in textes if t and t.strip()))
    req = cache / "requete.json"
    req.write_text(json.dumps({"voix": voix, "lignes": [{"cle": cle(t, voix), "texte": t} for t in uniques]}, ensure_ascii=False), encoding="utf-8")
    for py, script in ((PY_QWEN, "synthese.py"), (PY_ALIGN, "alignement.py")):
        try:
            p = subprocess.run([str(py), "-u", str(ICI / script), str(req), str(cache)], capture_output=True, text=True, timeout=delai)
        except (OSError, subprocess.TimeoutExpired) as e:
            raise ErreurVoix(f"{script} : {e}") from e
        if p.returncode != 0:
            raise ErreurVoix(f"{script} a échoué : {p.stderr.strip()[-800:]}")
    res = {}
    for t in uniques:
        k = cle(t, voix)
        mp3, js = cache / f"{k}.mp3", cache / f"{k}.json"
        if not (mp3.exists() and js.exists()):
            raise ErreurVoix(f"phrase manquante après synthèse : {t[:60]}")
        res[t] = (mp3, json.loads(js.read_text(encoding="utf-8")))
    return res
