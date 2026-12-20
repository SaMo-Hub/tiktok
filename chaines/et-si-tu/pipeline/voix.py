#!/usr/bin/env python3
"""Voix d'un épisode long : script.txt → voice.mp3 + lignes.json + mots.json (voix commune « Max »).

    python3 pipeline/voix.py episodes/<dossier>

Une ligne du script = une phrase de voix ; « # » = chapitre (non lu) ; « … » seul = pause longue.
Le cache (.voix-max/) est indexé par le texte : relancer ne refait que les phrases changées.
"""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(RACINE / "outils/voix"))
import client  # noqa: E402

PAUSE, PAUSE_LONGUE = 0.16, 0.75


def main():
    ep = Path(sys.argv[1]).resolve()
    lignes, chapitre = [], ""
    for brut in (ep / "script.txt").read_text(encoding="utf-8").splitlines():
        s = brut.strip()
        if not s:
            continue
        if s.startswith("#"):
            chapitre = s.lstrip("# ").strip()
        elif s == "…":
            if lignes:
                lignes[-1]["pause"] = PAUSE_LONGUE
        else:
            lignes.append({"texte": s, "chapitre": chapitre, "pause": PAUSE})
    res = client.generer([l["texte"] for l in lignes], ep / ".voix-max", delai=3 * 3600)
    t, mots, liste = 0.0, [], []
    with tempfile.TemporaryDirectory() as tmp:
        concat = Path(tmp) / "liste.txt"
        with concat.open("w") as f:
            for i, l in enumerate(lignes):
                mp3, bornes = res[l["texte"]]
                d = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(mp3)],
                                         capture_output=True, text=True, check=True).stdout)
                wav, sil = Path(tmp) / f"{i}.wav", Path(tmp) / f"s{i}.wav"
                subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(mp3), "-ar", "44100", "-ac", "1", str(wav)], check=True)
                subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", str(l["pause"]), str(sil)], check=True)
                f.write(f"file '{wav}'\nfile '{sil}'\n")
                liste.append({"i": i, "texte": l["texte"], "chapitre": l["chapitre"], "debut": round(t, 3), "fin": round(t + d, 3)})
                mots += [{"mot": b["text"], "debut": round(t + b["start"], 3), "fin": round(t + b["end"], 3), "ligne": i} for b in bornes]
                t += d + l["pause"]
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(concat), "-c:a", "libmp3lame", "-b:a", "160k", str(ep / "voice.mp3")], check=True)
    (ep / "lignes.json").write_text(json.dumps(liste, ensure_ascii=False, indent=1), encoding="utf-8")
    (ep / "mots.json").write_text(json.dumps(mots, ensure_ascii=False), encoding="utf-8")
    print(f"{len(liste)} phrases, {t:.1f} s ({t / 60:.1f} min), {len(mots)} mots, {len(mots) / t * 60:.0f} mots/min")


if __name__ == "__main__":
    main()
