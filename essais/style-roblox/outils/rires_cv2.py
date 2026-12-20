"""Rires de a35 (« Le cadeau vide » partie 2) avec le clone de la voix de Sacha (règle du 18/12/2026) : plusieurs prises (« Ha ha ha ! »…),
décalées de −4 à +4 demi-tons, superposées pour une foule. Sorties : episodes/a35-cadeau-vide-p2/rires-souvenir.wav (étouffé, passe-bas) et
rires-echo.wav (réverbération lointaine), écoute : out/t4/cv2/rires.mp3. Usage : python3 outils/rires_cv2.py"""
import subprocess, sys
from pathlib import Path
RACINE = Path(__file__).resolve().parents[3]; sys.path.insert(0, str(RACINE / "outils/voix"))
import client
D = Path(__file__).resolve().parents[1] / "episodes/a35-cadeau-vide-p2"
T = ["Ha ha ha !", "Hahaha !", "Hé hé hé…"]
res = client.generer(T, D / ".voix-max")
P = [str(res[t][0]) for t in T]
def mix(couches, filtre, sortie, dur):
    """couches = [(prise, demi_tons, retard_s, gain)]"""
    ins, fc = [], []
    for i, (k, ht, r, g) in enumerate(couches):
        ins += ["-i", P[k]]; f = 2 ** (ht / 12)
        fc.append(f"[{i}:a]aresample=48000,asetrate={48000 * f:.1f},aresample=48000,atempo={1 / f:.5f},adelay={int(r * 1000)}|{int(r * 1000)},volume={g}[a{i}]")
    n = len(couches)
    fc.append("".join(f"[a{i}]" for i in range(n)) + f"amix=inputs={n}:normalize=0,{filtre},atrim=0:{dur},alimiter=limit=0.9[o]")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *ins, "-filter_complex", ";".join(fc), "-map", "[o]", "-ar", "48000", str(sortie)], check=True)
FOULE = [(0, -4, 0.00, 0.9), (1, -2, 0.12, 0.8), (2, 0, 0.30, 0.8), (0, 2, 0.20, 0.7), (1, 4, 0.45, 0.7), (2, -3, 0.55, 0.7), (0, 3, 0.70, 0.6)]
mix(FOULE, "lowpass=f=1800,aecho=0.7:0.6:45|90:0.3|0.2,volume=1.6", D / "rires-souvenir.wav", 3.2)
mix([(0, -2, 0.0, 0.8), (1, 1, 0.15, 0.8), (2, -4, 0.35, 0.7), (0, 3, 0.5, 0.6)], "lowpass=f=2600,aecho=0.85:0.85:90|180|310|470:0.6|0.5|0.4|0.3,volume=1.5", D / "rires-echo.wav", 2.2)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(D / "rires-souvenir.wav"), "-i", str(D / "rires-echo.wav"), "-filter_complex", "[0:a]apad=pad_dur=0.5[a];[a][1:a]concat=n=2:v=0:a=1", str(Path(__file__).resolve().parents[1] / "out/t4/cv2/rires.mp3")], check=True)
print("ok")
