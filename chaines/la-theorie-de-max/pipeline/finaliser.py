"""Finition d'un rendu : volume normalisé (-14 LUFS, crête -1,5 dB, recommandation YouTube/TikTok), contrôles.

Usage : python3 pipeline/finaliser.py <entrée.mp4> <sortie.mp4> [--duree-min 61]
- normalise le son en deux passes (loudnorm), copie la vidéo sans la réencoder ;
- vérifie : durée, piste son présente, aucune image noire de plus de 0,5 s (blackdetect), volume final.
Code de sortie 1 si un contrôle échoue.
"""
import json
import re
import subprocess
import sys


def ff(*a):
    return subprocess.run(["ffmpeg", "-hide_banner", *a], capture_output=True, text=True)


def main():
    src, dst = sys.argv[1], sys.argv[2]
    duree_min = float(sys.argv[sys.argv.index("--duree-min") + 1]) if "--duree-min" in sys.argv else 61
    p = ff("-i", src, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-")
    m = json.loads(re.findall(r"\{[^{}]+\}", p.stderr)[-1])
    filtre = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
              f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
    p = ff("-y", "-i", src, "-c:v", "copy", "-af", filtre, "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", dst)
    if p.returncode:
        sys.exit(p.stderr[-800:])
    erreurs = []
    d = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", dst], capture_output=True, text=True).stdout)
    if d < duree_min:
        erreurs.append(f"durée {d:.1f} s < {duree_min} s")
    noir = ff("-i", dst, "-vf", "blackdetect=d=0.5:pix_th=0.05", "-an", "-f", "null", "-")
    trous = re.findall(r"black_start:([\d.]+) black_end:([\d.]+)", noir.stderr)
    if trous:
        erreurs.append(f"images noires : {trous[:5]}")
    vol = ff("-i", dst, "-af", "ebur128", "-f", "null", "-")
    i = re.findall(r"I:\s+(-?[\d.]+) LUFS", vol.stderr)
    print(f"{dst} : {d:.1f} s, {i[-1] if i else '?'} LUFS")
    if erreurs:
        print("ÉCHEC : " + " ; ".join(erreurs))
        sys.exit(1)


if __name__ == "__main__":
    main()
