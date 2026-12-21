"""Remet une image de référence sur un gabarit commun par similitude (échelle + rotation + translation),
à partir de deux points repères : c'est ce qui rend les références superposables entre elles et à notre rendu.

Usage :
  PY -I aligner.py <image> <x1,y1,x2,y2> -o <sortie.png> [--cible X1,Y1,X2,Y2] [--taille 1024 | --taille 1080x1920]
                   [--fond '#ffffff']

Repères conseillés (toujours les mêmes pour une même famille de planches) :
  visage      : centres des deux yeux (gauche puis droite de l'écran) -> cible par défaut 312,440,712,440 sur 1024
  tête entière: haut du crâne et pointe du menton                      -> ex. 512,120,512,900
  corps entier: haut du crâne et milieu entre les pieds                 -> ex. 540,150,540,1800 sur 1080x1920
  décor       : deux points de l'horizon ou deux angles d'un bâtiment
Les points se lisent sur l'image en pleine résolution (refs.py --instants), avec un zoom quadrillé si besoin
(comparer.py --zoom en donne un).
"""
import argparse, cmath, math

from PIL import Image


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("image")
    ap.add_argument("points")
    ap.add_argument("-o", "--sortie", required=True)
    ap.add_argument("--cible", default="312,440,712,440")
    ap.add_argument("--taille", default="1024")
    ap.add_argument("--fond", default="#ffffff")
    a = ap.parse_args()

    x1, y1, x2, y2 = map(float, a.points.split(","))
    X1, Y1, X2, Y2 = map(float, a.cible.split(","))
    W, H = (map(int, a.taille.split("x")) if "x" in a.taille else (int(a.taille),) * 2)
    p1, p2, q1, q2 = complex(x1, y1), complex(x2, y2), complex(X1, Y1), complex(X2, Y2)
    if q1 == q2 or p1 == p2:
        raise SystemExit("deux points distincts sont nécessaires")
    # PIL veut la transformation inverse : point du gabarit -> point de la source.
    A = (p2 - p1) / (q2 - q1)
    B = p1 - A * q1
    coef = (A.real, -A.imag, B.real, A.imag, A.real, B.imag)
    im = Image.open(a.image).convert("RGBA")
    out = im.transform((W, H), Image.AFFINE, coef, resample=Image.BICUBIC, fillcolor=(0, 0, 0, 0))
    fond = Image.new("RGBA", (W, H), a.fond)
    fond.alpha_composite(out)
    fond.convert("RGB").save(a.sortie)
    print(f"{a.sortie} : échelle ×{1 / abs(A):.3f}, rotation {-math.degrees(cmath.phase(A)):.1f}°")


if __name__ == "__main__":
    main()
