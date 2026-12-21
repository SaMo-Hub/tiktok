"""Vidéo côte à côte référence | nous, pour juger un mouvement, un rythme ou une caméra (ce qu'une image fixe
ne montre pas : timing, amorti, nombre de poses, tremblements).

Usage :
  PY -I cote_a_cote.py <ref.mp4> <nous.mp4> -o <sortie.mp4> [--ref-debut 3.2] [--nous-debut 0] [--duree 6]
                       [--vitesse 0.5] [--hauteur 960]
--vitesse 0.5 = ralenti de moitié (pour compter les images par pose) ; le son est retiré.
Les deux extraits sont mis à la même hauteur et à 30 i/s ; la référence est toujours à gauche.
"""
import argparse, os, subprocess


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("ref"); ap.add_argument("nous")
    ap.add_argument("-o", "--sortie", required=True)
    ap.add_argument("--ref-debut", type=float, default=0.0)
    ap.add_argument("--nous-debut", type=float, default=0.0)
    ap.add_argument("--duree", type=float, default=6.0)
    ap.add_argument("--vitesse", type=float, default=1.0)
    ap.add_argument("--hauteur", type=int, default=960)
    a = ap.parse_args()
    f = 1 / a.vitesse
    filtre = (f"[0:v]setpts={f}*(PTS-STARTPTS),fps=30,scale=-2:{a.hauteur}[g];"
              f"[1:v]setpts={f}*(PTS-STARTPTS),fps=30,scale=-2:{a.hauteur}[d];"
              f"[g][d]hstack=inputs=2,pad=ceil(iw/2)*2:ceil(ih/2)*2[v]")
    cmd = ["ffmpeg", "-v", "error", "-y",
           "-ss", str(a.ref_debut), "-t", str(a.duree), "-i", a.ref,
           "-ss", str(a.nous_debut), "-t", str(a.duree), "-i", a.nous,
           "-filter_complex", filtre, "-map", "[v]", "-an", "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p",
           a.sortie]
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        raise SystemExit(r.stderr[-800:])
    print(os.path.abspath(a.sortie))


if __name__ == "__main__":
    main()
