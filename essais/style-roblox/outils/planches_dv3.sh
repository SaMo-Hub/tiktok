#!/bin/bash
# Planches de contrôle de a30 : tous les plans, 3 instants chacun, 18 plans par planche.
cd "$(dirname "$0")/.."
LISTE=$(grep -o '{n: "[0-9a-z]*"' src/t4/DeuxiemeVieP3.tsx | sed 's/{n: //;s/"//g' | tr '\n' ' ')
i=0; set -- $LISTE
while [ $# -gt 0 ]; do
  P=""; for k in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18; do [ $# -gt 0 ] && { P="$P,$1"; shift; }; done
  i=$((i+1)); /usr/bin/python3 outils/relecture_dv3.py out/t4/dv3/planche-$i.jpg ${P#,} 0.12,0.5,0.9 --w 170 --par 3 || exit 1
done
