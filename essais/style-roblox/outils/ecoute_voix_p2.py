"""Fichier d'écoute des voix de Nina et de la mère : Nina p1 (2 lignes), Nina p2 avant correction (2), Nina p2 après (2), puis la mère
(référence, avant, après), un bip entre chaque extrait, deux bips entre les groupes. Usage (venv .venv) : python outils/ecoute_voix_p2.py"""
import json, subprocess
import numpy as np
from scipy.io import wavfile
SR = 48000
def seg(wav, lignes, i, marge=0.05):
    sr, x = wavfile.read(wav); x = x.astype(np.float32) / 32768 if x.dtype == np.int16 else x.astype(np.float32); x = x if x.ndim == 1 else x.mean(1)
    l = json.load(open(lignes))[i]; return x[int(max(0, l["debut"] - marge) * sr): int((l["fin"] + 0.1) * sr)]
def bip(d=0.18, f=1000): t = np.arange(int(d * SR)) / SR; return (0.25 * np.sin(2 * np.pi * f * t) * np.minimum(1, np.minimum(t, d - t) / 0.01)).astype(np.float32)
sil = lambda d: np.zeros(int(d * SR), np.float32)
E = "episodes/"; P1 = (E + "v01-mur-eau/voix.wav", E + "v01-mur-eau/lignes.json"); AV = ("/tmp/p2v/voix-v3.wav", "/tmp/p2v/lignes-v3.json"); AP = (E + "v03-mur-eau-p2/voix.wav", E + "v03-mur-eau-p2/lignes.json")
sr, ref = wavfile.read("../../voix/mere/reference.wav"); ref = ref.astype(np.float32) / 32768 if ref.dtype == np.int16 else ref.astype(np.float32)
import librosa
ref = librosa.resample(ref if ref.ndim == 1 else ref.mean(1), orig_sr=sr, target_sr=SR)[: 8 * SR]
groupes = [
  [seg(*P1, 11), seg(*P1, 17)],                       # Nina p1
  [seg(*AV, 9), seg(*AV, 18)],                        # Nina p2 avant
  [seg(*AP, 9), seg(*AP, 18)],                        # Nina p2 après
  [ref, seg(*AV, 17), seg(*AP, 17)],                  # mère : référence, avant, après
]
out = []
for g, parts in enumerate(groupes):
    for k, x in enumerate(parts):
        out += [x, sil(0.25)]
        if k < len(parts) - 1: out += [bip(), sil(0.25)]
    out += [bip(0.15), sil(0.12), bip(0.15), sil(0.4)]
y = np.concatenate(out); wavfile.write("/tmp/p2v/ecoute.wav", SR, (np.clip(y, -1, 1) * 32767).astype(np.int16))
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "/tmp/p2v/ecoute.wav", "-b:a", "128k", "out/t4/mureau/voix-p1-vs-p2.mp3"], check=True)
print("out/t4/mureau/voix-p1-vs-p2.mp3", len(y) / SR, "s")
