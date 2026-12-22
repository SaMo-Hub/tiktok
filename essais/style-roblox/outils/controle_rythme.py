"""Contrôle du rythme de la voix d'un épisode (règle Anime Cube du 21/12/2026, modèle Moussa City).
Usage : ../../outils/python/.venv-qwen-tts/bin/python outils/controle_rythme.py episodes/<ep> [--sans-cibles]
Transcrit <ep>/voice.mp3 avec Whisper (même modèle et mêmes réglages que la mesure des vidéos de Moussa,
docs/veille/outils/analyse_videos.py), pour comparer à l'identique : les bornes de mots.json (outil de voix) donnent des
trous bien plus longs (a30 : 6,7 pauses/min dans mots.json, 1,5 avec Whisper). Résultat mis en cache dans
<ep>/.rythme-whisper.json tant que voice.mp3 ne change pas. Mesures, toutes voix confondues :
  - pauses de plus de 0,6 s par minute       (cible 6 à 11 ; Moussa 6 à 11, nos épisodes d'avant 0 à 4,5)
  - silences de 1,5 s ou plus                (cible 4 à 12 par vidéo, aucun au-delà de 22 s ; Moussa 4 à 12, dont un combat muet de 10 à 20 s vers 90-111 s ; nous 0)
  - part du temps où l'on parle              (cible 50 à 72 % ; Moussa 44 à 64 %, nous 75 à 85 %)
  - débit dans les phrases (mots/s, hors trous de plus de 0,35 s), pour information (Moussa 3,4 à 4,4).
Liste chaque silence de 1,5 s ou plus avec les mots qui l'entourent : il doit tomber après la règle, avant ou après le
retournement, pendant un combat, ou avant la dernière phrase.
Code de sortie 1 si une cible n'est pas atteinte (sauf --sans-cibles).
Les pauses se règlent par le 3e champ des lignes de script.json (secondes ajoutées après la ligne) ; une pause au milieu
d'une ligne demande de couper la ligne en deux."""
import json, os, sys
from pathlib import Path

d = Path(sys.argv[1])
voix = d / "voice.mp3"
cache = d / ".rythme-whisper.json"
if cache.exists() and json.load(open(cache)).get("mtime") == os.path.getmtime(voix):
    r = json.load(open(cache))
else:
    import mlx_whisper, subprocess
    t = mlx_whisper.transcribe(str(voix), path_or_hf_repo="mlx-community/whisper-large-v3-turbo",
                               word_timestamps=True, condition_on_previous_text=False, language="fr")
    duree = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(voix)]))
    r = {"mtime": os.path.getmtime(voix), "duree": duree,
         "mots": [{"w": w["word"].strip(), "s": w["start"], "e": w["end"]} for s in t["segments"] for w in s.get("words", [])]}
    json.dump(r, open(cache, "w"), ensure_ascii=False)

mots, duree = r["mots"], r["duree"]
trous = [(mots[i]["e"], mots[i + 1]["s"], mots[i]["w"], mots[i + 1]["w"]) for i in range(len(mots) - 1)]
g = [b - a for a, b, _, _ in trous]
pauses_min = sum(x > 0.6 for x in g) / duree * 60
silences = [t for t in trous if t[1] - t[0] >= 1.5]
trop_longs = [t for t in trous if t[1] - t[0] > 22]
continu = sum(w["e"] - w["s"] for w in mots) + sum(x for x in g if x <= 0.35)
part = sum(w["e"] - w["s"] for w in mots) / duree   # même calcul que parole_part des vidéos de Moussa (mots seuls)
debit = len(mots) / continu if continu else 0

print(f"{d.name} : {duree:.1f} s, {len(mots)} mots (Whisper)")
print(f"  pauses > 0,6 s : {pauses_min:.1f} / min   (cible 6 à 11)")
print(f"  silences ≥ 1,5 s : {len(silences)}   (cible 4 à 12, aucun > 22 s ; trop longs : {len(trop_longs)})")
print(f"  part parlée : {part:.0%}   (cible 50 à 72 %)")
print(f"  débit dans les phrases : {debit:.2f} mots/s   (Moussa 3,4 à 4,4)")
for a, b, avant, apres in silences:
    print(f"    {a:6.2f} s  +{b - a:.2f} s   « …{avant} » → « {apres}… »")

ok = 6 <= pauses_min <= 11 and 4 <= len(silences) <= 12 and not trop_longs and 0.50 <= part <= 0.72
if "--sans-cibles" not in sys.argv:
    print("  RYTHME OK" if ok else "  RYTHME À REPRENDRE")
    sys.exit(0 if ok else 1)
