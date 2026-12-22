#!/bin/bash
# Images de contrôle du lot B (a54). Usage : bash outils/rendu_main_vide_b.sh [plans…]  (3 instants par plan) | combat
cd "$(dirname "$0")/.."
bash ../../outils/nettoyer_chrome.sh >/dev/null 2>&1
while [ "$(ps -eo command | grep -cE '^[^ ]*node .*remotion (render|still)')" -ge 2 ]; do sleep 60; done
if [ "$1" = "combat" ]; then
	rm -rf out/t4/main-vide/lotB/c; 
	../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-a54.tsx RelectureMainVide out/t4/main-vide/lotB/c --sequence --image-format=jpeg --concurrency=1 --timeout=120000 --scale=0.3 --props='{"pas":0.25,"debut":84.9}' --frames=0-104
else
	N=$(/usr/bin/env python3 outils/planche_main_vide_b.py props "$@"); rm -rf out/t4/main-vide/lotB/i
	../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-a54.tsx RelectureMainVide out/t4/main-vide/lotB/i --sequence --image-format=jpeg --concurrency=1 --timeout=120000 --scale=0.4 --props=out/t4/main-vide/lotB/props.json --frames=0-$((N-1))
fi
