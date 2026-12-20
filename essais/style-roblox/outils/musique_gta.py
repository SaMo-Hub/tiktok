"""Musique des vidéos Roblox (décision de Sacha, 22/11/2026 : « dans les vidéos Roblox, ça doit toujours être la musique
de GTA ») : « TEMPOREX - Numbers » (musique-gta/temporex-numbers.mp3, morceau tiers fourni par Sacha ; risque de
détection par TikTok signalé), mixée comme dans l'épisode GTA 6 : -15 dB, compressée sous la voix, fondu final.
Bouclée si l'épisode dépasse 128 s. Écrit <épisode>/musique.mp3 (l'ancienne est gardée en musique-composee.mp3).
python3 outils/musique_gta.py episodes/<slug> [gain_db=-15]"""
import json, os, shutil, subprocess, sys
d = sys.argv[1].rstrip("/")
gain = float(sys.argv[2]) if len(sys.argv) > 2 else -15
src = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "musique-gta", "temporex-numbers.mp3")
duree = json.load(open(f"{d}/mots.json"))["duree"] + 0.35
if os.path.exists(f"{d}/musique.mp3") and not os.path.exists(f"{d}/musique-composee.mp3"):
    shutil.copy(f"{d}/musique.mp3", f"{d}/musique-composee.mp3")
fc = (f"[0:a]atrim=0:{duree:.2f},asetpts=PTS-STARTPTS,volume={gain}dB,afade=t=out:st={max(0, duree - 1.5):.2f}:d=1.5,"
      "aformat=sample_rates=48000:channel_layouts=stereo[m];[1:a]aformat=sample_rates=48000:channel_layouts=stereo[v];"
      "[m][v]sidechaincompress=threshold=0.02:ratio=4:attack=20:release=300[md]")
subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", "-stream_loop", "-1", "-i", src, "-i", f"{d}/voice.mp3",
                "-filter_complex", fc, "-map", "[md]", "-t", f"{duree:.2f}", "-b:a", "192k", f"{d}/musique.mp3"], check=True)
print(f"{d}/musique.mp3 : Numbers, {duree:.1f} s, {gain} dB")
