#!/usr/bin/env python3
"""Contrôle de la voix du film a53 : transcrit chaque ligne (voix.wav découpé selon lignes.json) avec mlx-whisper et la compare au texte
dit (script.json de pN/). Affiche les lignes dont la ressemblance est < 0,8 (ou toutes avec --tout) et la durée de la voix.
Usage : ../../outils/python/.venv-qwen-tts/bin/python outils/controle_voix_film.py episodes/a53-flamme-blanche-film/p1 [--tout]"""
import json, re, sys, difflib, subprocess, tempfile, os
import mlx_whisper
d = sys.argv[1]; tout = "--tout" in sys.argv
sc = json.load(open(f"{d}/script.json"))["lignes"]; lg = json.load(open(f"{d}/lignes.json"))
film = {(e["partie"], e["ligne"]): e["etat"] for e in json.load(open(os.path.join(os.path.dirname(d), "film.json")))}
PARTIES = ["a22-flamme-blanche", "a23-flamme-blanche-p2", "a24-flamme-blanche-p3", "a25-flamme-blanche-p4", "a26-flamme-blanche-p5", "a27-flamme-blanche-p6"]
part = PARTIES[int(d.rstrip("/")[-1]) - 1]
norm = lambda s: re.sub(r"[^a-zà-ÿ0-9 ]", "", s.lower().replace("’", "'").replace("'", " ").replace("-", " ")).split()
mauvais = 0
for l in lg:
    i = l["ligne"]; etat = film.get((part, i), "?")
    if not tout and etat != "reecrite" and l["qui"] in ("orbe",): continue
    with tempfile.NamedTemporaryFile(suffix=".wav") as f:
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(max(0, l["debut"] - 0.05)), "-t", str(l["fin"] - l["debut"] + 0.1), "-i", f"{d}/voix.wav", "-ar", "16000", "-ac", "1", f.name], check=True)
        t = mlx_whisper.transcribe(f.name, path_or_hf_repo="mlx-community/whisper-large-v3-turbo", language="fr")["text"]
    r = difflib.SequenceMatcher(None, norm(sc[i][1]), norm(t)).ratio()
    if tout or r < 0.8 or etat == "reecrite":
        mauvais += r < 0.8
        print(f"{'!!' if r < 0.8 else 'ok'} {i:2d} [{etat}] {r:.2f} | dit : {sc[i][1]} | entendu : {t.strip()}")
print(f"durée voix : {lg[-1]['fin']:.1f} s ; lignes douteuses : {mauvais}")
