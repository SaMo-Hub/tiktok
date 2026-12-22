#!/bin/bash
# Rendu complet de « Le jour et la nuit » p1 (v18), muet, par morceaux, un onglet. Usage : bash outils/rendu_jn.sh [morceaux…]
# (sans argument : les 4). Puis bash outils/assembler_jn.sh. Un morceau raté arrête tout (jamais de relance automatique).
cd "$(dirname "$0")/.." || exit 1
S=out/t4/jourNuit/morceaux; mkdir -p $S
B=(0-1245 1246-2491 2492-3737 3738-4983)
for i in ${@:-0 1 2 3}; do
	bash ../../outils/nettoyer_chrome.sh >/dev/null
	while [ "$(pgrep -f 'node.*remotion (render|still)' | wc -l)" -ge 2 ]; do sleep 20; done
	echo "morceau $i (${B[$i]}) $(date +%T)"
	../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-v18.tsx JourNuit $S/m$i.mp4 --frames=${B[$i]} --concurrency=1 --timeout=120000 --muted || exit 1
done
echo "fini $(date +%T)"
