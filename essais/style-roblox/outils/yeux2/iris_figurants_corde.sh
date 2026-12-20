#!/bin/bash
# Yeux des figurants de « La corde de lettres » (v09, 19/12/2026) : copies des 7 yeux de figurants (02, 24, 07, 08, 11, 17, 25)
# en 61-67, iris recolorés en teintes naturelles (les originaux ont des iris rouges, roses, orange : « possédés »).
cd "$(dirname "$0")"
PY=/Users/smoricet/Documents/PERSO/Tiktok/outils/python/.venv-qwen-tts/bin/python
while read base nn h sat lum; do
  python3 -c "import json,sys; J=json.load(open('modele/oeil-$base.json')); J['nn']='$nn'; json.dump(J, open('modele/oeil-$nn.json','w'))"
  cp modele/oeil-$base.svg modele/oeil-$nn.svg
  $PY iris_teinte.py $nn $h $sat $lum && $PY expressions.py $nn | tail -1
done <<LISTE
02 61 0.07 0.6 0.75
24 62 0.10 0.7 0.9
07 63 0.57 0.8 1.0
08 64 0.06 0.5 0.6
11 65 0.60 0.25 1.0
17 66 0.17 0.5 0.85
25 67 0.60 0.1 1.0
LISTE
