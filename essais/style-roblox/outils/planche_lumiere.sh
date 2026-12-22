#!/bin/bash
# Planches « Lumière t4 » : référence (gauche) / rendu TestLumiere (droite), une par ambiance, + synthèse.
# Usage : bash outils/planche_lumiere.sh  (après le rendu des images 0 à 7 de TestLumiere dans out/t4/lumiere)
set -e
cd "$(dirname "$0")/.."
R=out/t4/ref/lumiere; O=out/t4/lumiere; P=out/t4/lumiere/planches; mkdir -p $P
# Remotion numérote element-N.jpeg (rendu partiel) ou element-NN.jpeg (rendu complet) : on prend le plus récent.
img(){ ls -t $O/element-$1.jpeg $O/element-$(printf %02d $1).jpeg 2>/dev/null | head -1; }
NOMS=(bougies salle jour nuit pouvoir crepuscule grosplan vide)
for i in "${!NOMS[@]}"; do n=${NOMS[$i]}
  ffmpeg -v error -y -i $R/ref-$n.jpg -i $(img $i) -filter_complex "[0]scale=540:960[a];[1]scale=540:960[b];[a][b]hstack=2" -q:v 3 $P/$n.jpg
done
ARGS=(); for n in "${NOMS[@]}"; do ARGS+=(-i $P/$n.jpg); done
ffmpeg -v error -y "${ARGS[@]}" -filter_complex "[0][1][2][3]hstack=4[h1];[4][5][6][7]hstack=4[h2];[h1][h2]vstack=2,scale=2160:-2" -q:v 3 $P/synthese.jpg
echo $P
# Grille : 7 ambiances (lignes) × Milo, Milo en uniforme, Côme, chacun en buste puis en pied (colonnes), images 8 à 49.
if [ -n "$(img 49)" ]; then
  L=(); for r in 0 1 2 3 4 5 6; do A=(); for c in 0 1 2 3 4 5; do A+=(-i $(img $((8 + r * 6 + c)))); done
    ffmpeg -v error -y "${A[@]}" -filter_complex "[0][1][2][3][4][5]hstack=6,scale=1620:-2" -q:v 3 $P/.ligne-$r.jpg; L+=(-i $P/.ligne-$r.jpg); done
  ffmpeg -v error -y "${L[@]}" -filter_complex "vstack=7" -q:v 3 $P/grille.jpg; rm -f $P/.ligne-*.jpg
fi
