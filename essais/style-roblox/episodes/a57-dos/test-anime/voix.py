"""Voix du test animé « Le dos » : prises brutes (clone Qwen) + transcription de contrôle. Usage : python3 voix.py"""
import json, subprocess, sys
from pathlib import Path
ICI = Path(__file__).resolve().parent
RACINE = ICI.parents[4]
sys.path.insert(0, str(RACINE / "outils/voix"))
import client  # noqa: E402
LIGNES = [("n1", "sacha", "Moi, c'est Naël. Et le mien me tourne le dos."), ("n2", "sacha", "Si je tourne, il tourne."),
          ("n3", "sacha", "Et puis le Dresseur est arrivé."), ("d1", "ombre", "Un. Deux. Trois. À moi.")]
res = {}
for voix in ("sacha", "ombre"):
    r = client.generer([t for _, v, t in LIGNES if v == voix], ICI / "voix", voix=voix)
    for c, v, t in LIGNES:
        if v == voix:
            mp3, bornes = r[t]
            res[c] = {"voix": v, "texte": t, "fichier": Path(mp3).name, "mots": bornes}
(ICI / "prises.json").write_text(json.dumps(res, ensure_ascii=False, indent=1), encoding="utf-8")
code = "import mlx_whisper,sys\nfor f in sys.argv[1:]:\n print(f.split('/')[-1], '|', mlx_whisper.transcribe(f, path_or_hf_repo='mlx-community/whisper-large-v3-turbo', language='fr')['text'])"
subprocess.run([str(RACINE / "outils/python/.venv-qwen-tts/bin/python"), "-c", code] + [str(ICI / "voix" / x["fichier"]) for x in res.values()])
for c, x in res.items():
    print(c, x["texte"], [(m["text"], round(m["start"], 2), round(m["end"], 2)) for m in x["mots"]])
