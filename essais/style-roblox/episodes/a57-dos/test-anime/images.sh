#!/bin/bash
# Images de contrôle : images.sh <sortie.jpg> <colonnes> <largeur vignette> <échelle> <passes> <t1,t2,…>  (depuis essais/style-roblox)
set -e
D=$(mktemp -d)/seq; mkdir -p "$D"; N=$(echo "$6" | tr ',' '\n' | wc -l | tr -d ' ')
bash ../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-essai-doux-anime.ts EssaiDouxAnime "$D" --sequence --image-format=jpeg --concurrency=1 --timeout=280000 --scale=$4 --frames=0-$((N-1)) --props="{\"n\":$5,\"temps\":[$6],\"mesure\":true${7:+,$7}}"

../../outils/python/.venv-qwen-tts/bin/python episodes/a57-dos/test-anime/planche.py "$1" $2 $3 "$D" "$6"; rm -rf "$(dirname "$D")"
