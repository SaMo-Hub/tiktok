"""Musique d'un épisode baissée ou coupée sur les chutes, et baissée sous la voix.
python3 outils/musique_coupee.py episodes/<slug> <morceau.mp3> [gain_db]
Lit <slug>/coupes-musique.json ({"coupes_musique": [[debut, fin], …], "baisses_musique": [[debut, fin], …],
"baisse_db": -12}) et <slug>/voice.mp3 ; écrit <slug>/musique.mp3 : morceau coupé à la durée de la voix + 0,4 s,
silences (rampes de 40 ms) sur les coupes, baisses (rampes de 150 ms) sur les baisses, compresseur déclenché par
la voix (la musique s'efface quand on parle), fondu de sortie.
Sacha (21/11/2026) : couper trop souvent lasse ; la plupart des chutes se contentent d'une baisse, la coupure
nette est réservée à 2 ou 3 chutes fortes."""
import json, subprocess, sys
d, morceau = sys.argv[1].rstrip("/"), sys.argv[2]
gain = float(sys.argv[3]) if len(sys.argv) > 3 else -9.0
cfg = json.load(open(f"{d}/coupes-musique.json"))
coupes = cfg.get("coupes_musique", [])
baisses = cfg.get("baisses_musique", [])
reste = 10 ** (cfg.get("baisse_db", -12.0) / 20)
duree = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f"{d}/voice.mp3"])) + 0.4
R = 0.04
# volume(t) = produit sur les coupes de (1 - creneau) ; creneau = rampe montante à a, descendante à b
termes = [f"(1-clip((t-{a - R:.3f})/{R},0,1)*clip(({b + R:.3f}-t)/{R},0,1))" for a, b in coupes]
RB = 0.15
termes += [f"(1-{1 - reste:.4f}*clip((t-{a - RB:.3f})/{RB},0,1)*clip(({b + RB:.3f}-t)/{RB},0,1))" for a, b in baisses]
expr = "*".join(termes) if termes else "1"
filtre = (f"[0:a]atrim=0:{duree:.3f},asetpts=N/SR/TB,volume={gain}dB,volume='{expr}':eval=frame,"
          f"afade=t=out:st={duree - 0.8:.3f}:d=0.8[m];"
          f"[1:a]asplit=2[v1][v2];[m][v1]sidechaincompress=threshold=0.03:ratio=4:attack=15:release=250[mc];"
          f"[v2]anullsink")
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", morceau, "-i", f"{d}/voice.mp3", "-filter_complex", filtre,
                "-map", "[mc]", "-ar", "48000", "-b:a", "192k", f"{d}/musique.mp3"], check=True)
print(f"{d}/musique.mp3", f"{duree:.2f} s,", len(coupes), "coupes,", len(baisses), "baisses")
