"""Voix des ajouts des courtes (accroche verticale + dernière phrase de chaque chapitre).

Usage : python3 pipeline/courtes_voix.py episodes/<dossier>
Lit les lignes « **Accroche verticale** » et « **Dernière phrase de la courte** » de `script.md`, les fait dire
par la voix commune Max (outils/voix, cache `.voix-max/`) et écrit `courtes-voix.json` :
[{"chapitre", "accroche": {"mp3", "duree", "mots"}, "fin": {...}}], chemins relatifs au dossier de l'épisode.
"""
import json
import re
import subprocess
import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(RACINE / "outils/voix"))
import client  # noqa: E402


def duree(mp3):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(mp3)],
                                capture_output=True, text=True, check=True).stdout)


def main():
    ep = Path(sys.argv[1]).resolve()
    script = (ep / "script.md").read_text(encoding="utf-8")
    acc = re.findall(r"\*\*Accroche verticale\*\* : « (.+?) »\s*$", script, re.M)
    fin = re.findall(r"\*\*Dernière phrase de la courte\*\* : « (.+?) »\s*$", script, re.M)
    assert len(acc) == len(fin) == 6, (len(acc), len(fin))
    res = client.generer(acc + fin, cache=ep / ".voix-max")
    out = []
    for i, (a, f) in enumerate(zip(acc, fin)):
        ligne = {"chapitre": i + 1}
        for nom, t in (("accroche", a), ("fin", f)):
            mp3, bornes = res[t]
            ligne[nom] = {"texte": t, "mp3": str(mp3.relative_to(ep)), "duree": round(duree(mp3), 3), "mots": bornes}
        out.append(ligne)
    (ep / "courtes-voix.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    print("courtes-voix.json écrit")


if __name__ == "__main__":
    main()
