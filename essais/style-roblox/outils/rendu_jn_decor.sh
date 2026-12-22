#!/bin/bash
# Rendu de contrôle du décor v18 : toutes les vues (TestJourNuit) puis les planches. Usage : bash outils/rendu_jn_decor.sh
cd "$(dirname "$0")/.."
bash ../../outils/nettoyer_chrome.sh
while [ $(pgrep -f "node.*remotion (render|still)" | wc -l) -ge 2 ]; do sleep 20; done
rm -rf out/t4/jourNuit/decor-brut
../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-v18-decor.tsx TestJourNuit out/t4/jourNuit/decor-brut --sequence --image-format=jpeg --concurrency=1 && /usr/bin/python3 outils/planche_jour_nuit_decor.py out/t4/jourNuit/decor-brut out/t4/jourNuit/decor
