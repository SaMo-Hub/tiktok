#!/bin/bash
# objets de « Le jour et la nuit » (étoile, miche, caillou) -> episodes/v18-jour-nuit-p1/fiches/objets.jpg
cd "$(dirname "$0")/.." || exit 1
bash ../../outils/nettoyer_chrome.sh
while [ $(pgrep -f "node.*remotion (render|still)" | wc -l) -ge 2 ]; do sleep 20; done
../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-v18-fiche.tsx FicheJourNuit episodes/v18-jour-nuit-p1/fiches/brut-objets --sequence --image-format=jpeg --concurrency=1 --props='{"section":"objets"}' --frames=0-6 && /usr/bin/python3 outils/planche_jour_nuit.py
