#!/bin/bash
# rendre.sh <sortie.mp4> <composition> <échelle> <passes> [images a-b] : rend l'extrait muet puis pose son.wav (depuis essais/style-roblox)
set -e
M="${1%.mp4}-muet.mp4"
bash ../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-essai-doux-anime.ts $2 "$M" --concurrency=1 --timeout=280000 --scale=$3 --crf=17 ${5:+--frames=$5} --props="{\"n\":$4,\"mesure\":true}"
[ -n "$5" ] || ffmpeg -v error -y -i "$M" -i episodes/a57-dos/test-anime/son.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "$1"
