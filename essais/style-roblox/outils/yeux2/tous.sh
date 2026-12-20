#!/bin/bash
# Reconstruit tous les yeux utilisés et assemble les planches de comparaison (scratch)
cd "$(dirname "$0")"
PY=/Users/smoricet/Documents/PERSO/Tiktok/outils/python/.venv-qwen-tts/bin/python
OUT=${OUT:-/tmp/yeux2}; mkdir -p $OUT
for nn in ${@:-01 02 03 04 05 06 07 08 09 11 16 17 19 21 23 24 25}; do
  $PY reconstruire.py $nn > $OUT/log-$nn.txt 2>&1 || echo "ECHEC $nn"
  $PY comparer.py $nn $OUT/cmp-$nn.png 30 80 560 370 1.2 | sed "s/^/$nn /"
done
