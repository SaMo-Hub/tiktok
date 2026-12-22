#!/bin/bash
# Planche de contrôle des variantes d'yeux : bash outils/yeux_planche.sh
cd "$(dirname "$0")/.." || exit 1
python3 outils/yeux_variantes.py >/dev/null || exit 1
mkdir -p out/t4/yeux
args=(); filtre=""; i=0; noms=""
for f in public/visages/yeux/oeil-*.svg; do
  n=$(basename "$f" .svg)
  rsvg-convert -w 928 -b "#fbd9cc" "$f" -o "out/t4/yeux/$n.png" || exit 1
  args+=(-i "out/t4/yeux/$n.png"); filtre+="[$i]pad=928:660:0:(oh-ih)/2:color=0xfbd9cc[p$i];"; noms+="[p$i]"; i=$((i+1))
done
ffmpeg -y -loglevel error "${args[@]}" -filter_complex "${filtre}${noms}xstack=inputs=$i:layout=0_0|928_0|0_660|928_660|0_1320|928_1320" out/t4/yeux-variantes.jpg && ls public/visages/yeux/
