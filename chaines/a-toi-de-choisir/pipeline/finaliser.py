#!/usr/bin/env python3
"""Finalise un épisode : brut.mp4 → render.mp4 (loudnorm en deux passes, −15 LUFS, −1,5 dBTP), puis contrôles.

Usage (depuis le dossier de la chaîne) : python3 pipeline/finaliser.py episodes/<dossier> [--duree-max 80]

`--duree-max` : borne haute de la durée pour un épisode autorisé à dépasser 70 s (adaptation fidèle d'une
référence plus longue, décision de Sacha) ; la règle générale reste 62-70 s.

- Passe 1 : mesure (loudnorm print_format=json) ; passe 2 : correction linéaire avec les mesures
  (une seule passe dynamique laissait la crête à −0,9 dBFS sur le pilote).
- Vidéo copiée telle quelle, son AAC 192 kb/s 48 kHz ; brut.mp4 supprimé si tout va bien.
- Contrôles affichés : durée (62-70 s), 1080×1920, 30 i/s, sonie intégrée, crête, silences > 0,6 s sous −45 dB.
Sortie non nulle si un contrôle échoue (brut.mp4 est alors gardé).
"""
import json
import os
import re
import subprocess
import sys


def ff(args):
    return subprocess.run(["ffmpeg", "-hide_banner", *args], capture_output=True, text=True)


def images_isolees(src, w=54, h=96):
    """Images « en mosaïque » : une image très différente de ses deux voisines alors que ces voisines
    se ressemblent (capture ratée de Chrome), comparées après normalisation de la luminosité pour ignorer
    les flashs voulus. Renvoie les numéros d'image. Python pur, sans numpy."""
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-vf", f"scale={w}:{h}", "-f", "rawvideo",
                          "-pix_fmt", "gray", "-"], capture_output=True).stdout
    n, t = len(raw) // (w * h), w * h

    def norme(b):  # centrée-réduite : un flash ou un fondu (luminosité, contraste) ne compte pas
        m = sum(b) / t
        s = (sum((x - m) ** 2 for x in b) / t) ** 0.5 or 1.0
        return [(x - m) * 50 / s for x in b]

    im = [norme(raw[i * t:(i + 1) * t]) for i in range(n)]
    ecart = lambda a, b: sum(abs(x - y) for x, y in zip(a, b)) / t
    d = [ecart(im[i], im[i + 1]) for i in range(n - 1)]
    return [i for i in range(1, n - 1)
            if min(d[i - 1], d[i]) > 8 and ecart(im[i - 1], im[i + 1]) < 0.3 * min(d[i - 1], d[i])]


def main():
    args = sys.argv[1:]
    duree_max = 70.0
    if "--duree-max" in args:
        i = args.index("--duree-max")
        duree_max = float(args[i + 1])
        del args[i:i + 2]
    if len(args) != 1:
        sys.exit(__doc__)
    d = args[0].rstrip("/")
    brut, final = os.path.join(d, "brut.mp4"), os.path.join(d, "render.mp4")
    if not os.path.exists(brut):
        sys.exit(f"{brut} absent : lancer d'abord le rendu Remotion")
    r = ff(["-i", brut, "-vn", "-af", "loudnorm=I=-15:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"])
    m = json.loads(re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", r.stderr, re.S).group(0))
    filtre = (f"loudnorm=I=-15:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
              f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
    r = ff(["-y", "-v", "error", "-i", brut, "-c:v", "copy", "-af", filtre, "-ar", "48000", "-c:a", "aac", "-b:a", "192k", final])
    if r.returncode:
        sys.exit(r.stderr)

    p = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,width,height,r_frame_rate:format=duration",
                                   "-of", "json", final], capture_output=True, text=True).stdout)
    duree = float(p["format"]["duration"])
    video = next(s for s in p["streams"] if s["codec_type"] == "video")
    audio = [s for s in p["streams"] if s["codec_type"] == "audio"]
    e = ff(["-i", final, "-af", "ebur128=peak=true", "-f", "null", "-"]).stderr
    sonie = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", e)[-1])
    crete = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", e)[-1])
    silences = len(re.findall(r"silence_end", ff(["-i", final, "-af", "silencedetect=n=-45dB:d=0.6", "-f", "null", "-"]).stderr))
    ok = {
        f"durée {duree:.2f} s (62-{duree_max:g})": 62 <= duree <= duree_max,
        f"{video['width']}×{video['height']} à {video['r_frame_rate']}": (video["width"], video["height"], video["r_frame_rate"]) == (1080, 1920, "30/1"),
        "piste son présente": bool(audio),
        f"sonie {sonie} LUFS (−15 ± 1)": abs(sonie + 15) <= 1,
        f"crête {crete} dBFS (≤ −0,5)": crete <= -0.5,
        f"{silences} silence(s) > 0,6 s": silences == 0,
    }
    sautes = images_isolees(final)
    ok[f"{len(sautes)} image(s) qui sautent" + (f" : {sautes[:20]}" if sautes else "")] = not sautes
    for k, v in ok.items():
        print(("OK    " if v else "ÉCHEC ") + k)
    if all(ok.values()):
        os.remove(brut)
        print(f"→ {final}")
    else:
        sys.exit("contrôle en échec : brut.mp4 gardé")


if __name__ == "__main__":
    main()
