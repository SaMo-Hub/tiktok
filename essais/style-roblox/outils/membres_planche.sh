#!/bin/bash
# Planche de TestMembres : une ligne par pose (face, trois quarts, profil). Usage : bash outils/membres_planche.sh <dossier> <sortie.jpg>
D=${1:-out/t4/membres/rendu}; S=${2:-out/t4/membres/planche.jpg}
L=(); for p in 0 1 2 3 4 5; do a=$(printf "%02d" $((p*3))); b=$(printf "%02d" $((p*3+1))); c=$(printf "%02d" $((p*3+2)))
  ffmpeg -v error -y -i $D/element-$a.jpeg -i $D/element-$b.jpeg -i $D/element-$c.jpeg -filter_complex "[0]crop=1620:900:0:60[x];[1]crop=1620:900:0:60[y];[2]crop=1620:900:0:60[z];[x][y][z]hstack=3,scale=2430:-1" $D/../mp-$p.jpg; L+=(-i $D/../mp-$p.jpg); done
ffmpeg -v error -y "${L[@]}" -filter_complex vstack=6 -q:v 3 $S
