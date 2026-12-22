"""Décale de DT s toute la voix à partir de T0 (silence inséré entre les lignes 2 et 3), depuis avant-decalage/ (idempotent).
Usage : python3 decaler_voix.py [DT=0.6] [T0=9.0]"""
import json, sys, wave, subprocess, os
DT = float(sys.argv[1]) if len(sys.argv) > 1 else 0.6; T0 = float(sys.argv[2]) if len(sys.argv) > 2 else 9.0
A = "avant-decalage/"
w = wave.open(A + "voix.wav"); par = w.getparams(); data = w.readframes(w.getnframes()); w.close()
sr = par.framerate; k = int(round(T0 * sr)) * par.sampwidth * par.nchannels; ins = bytes(int(round(DT * sr)) * par.sampwidth * par.nchannels)
o = wave.open("voix.wav", "wb"); o.setparams(par); o.writeframes(data[:k] + ins + data[k:]); o.close()
subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", "-i", "voix.wav", "-b:a", "192k", "voice.mp3"], check=True)
sh = lambda x: round(x + DT, 3) if x >= T0 else x
L = json.load(open(A + "lignes.json"))
for l in L: l["debut"] = sh(l["debut"]); l["fin"] = sh(l["fin"])
json.dump(L, open("lignes.json", "w"), ensure_ascii=False, indent=1)
M = json.load(open(A + "mots.json")); M["duree"] = round(M["duree"] + DT, 3)
for m in M["mots"]: m["debut"] = sh(m["debut"]); m["fin"] = sh(m["fin"])
json.dump(M, open("mots.json", "w"), ensure_ascii=False, indent=0)
W = json.load(open(A + "words.json"))
for x in W: x["start"] = sh(x["start"]); x["end"] = sh(x["end"])
json.dump(W, open("words.json", "w"), ensure_ascii=False)
B = json.load(open(A + "bouche.json")); f0 = int(round(T0 * 30)); n = int(round(DT * 30)); B["duree"] = round(B["duree"] + DT, 3)
for q in ("narr", "nina"): B[q] = B[q][:f0] + "0" * n + B[q][f0:]
json.dump(B, open("bouche.json", "w"))
print("décalé de", DT, "s à partir de", T0, "; durée", M["duree"])
