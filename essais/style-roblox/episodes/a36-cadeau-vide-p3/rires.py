"""Rires lointains du matin de Noël (a36) : voix de Sacha (outils/voix, clone Qwen3-TTS), plusieurs prises « Ha ha ha ! »
décalées de -4 à +4 demi-tons et superposées, posées à l'instant voulu dans un wav de la durée de l'épisode (rires.wav)."""
import json, re, subprocess, sys, unicodedata
from pathlib import Path
D = Path(__file__).resolve().parent
sys.path.insert(0, str(D.parents[3] / "outils/voix"))
import client
TEXTES = ["Ha ha ha !", "Hahaha !", "Ha ha ha ha !", "Hi hi hi !"]
res = client.generer(TEXTES, D / ".rires")
LG = json.load(open(D / "lignes.json")); MT = json.load(open(D / "mots.json"))["mots"]
norm = lambda s: re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFD", s.lower()).encode("ascii", "ignore").decode())
t0 = [q for q in MT if q["ligne"] == 19 and norm(q["mot"]) == "toute"][0]["debut"]
FIN = LG[-1]["fin"] + 1.5
ent, filt, mix = [], [], []
poses = [(-4, 0.0), (+3, 0.25), (-2, 0.55), (+4, 0.9)]
for i, (txt, (dt, dl)) in enumerate(zip(TEXTES, poses)):
    mp3 = res[txt][0]
    f = 2 ** (dt / 12)
    ent += ["-i", str(mp3)]
    filt.append(f"[{i}:a]aresample=48000,asetrate={int(48000*f)},aresample=48000,atempo={1/f:.4f},lowpass=f=5200,volume=0.7,asetpts=N/SR/TB,adelay={int((t0+dl)*1000)}|{int((t0+dl)*1000)},apad=whole_dur={FIN:.3f}[r{i}]")
    mix.append(f"[r{i}]")
graph = ";".join(filt) + ";" + "".join(mix) + f"amix=inputs={len(TEXTES)}:normalize=0:duration=longest[o]"
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *ent, "-filter_complex", graph, "-map", "[o]", "-ac", "1", str(D / "rires.wav")], check=True)
print("rires.wav posé à", round(t0, 2), "s")
