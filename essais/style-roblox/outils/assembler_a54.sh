#!/bin/bash
# Assemblage final de « La main vide » (a54), relançable : tranches 60 i/s -> image60.mp4, sous-titres posés après le flou, son.
#   outils/assembler_a54.sh            (depuis n'importe où ; NOUVEAUX_ST=1 pour re-rendre les sous-titres)
# Préalables : outils/tranches_a54.sh 01 … 15 ; episodes/a54-main-vide/son/bruitages.mp3 (feuille.py + compose.py).
set -e
cd "$(dirname "$0")/.."
E=episodes/a54-main-vide; O=out/t4/main-vide; S=$O/main-vide-v1.mp4
if [ -d "$O/tranches" ] && ls $O/tranches/[0-9][0-9].mp4 >/dev/null 2>&1; then
  N=$(ls $O/tranches/[0-9][0-9].mp4 | wc -l | tr -d ' ')
  [ "$N" = 15 ] || { echo "ERREUR : $N tranches sur 15"; exit 1; }
  for f in $O/tranches/[0-9][0-9].mp4; do echo "file '$(basename $f)'"; done > $O/tranches/liste.txt
  ffmpeg -y -loglevel error -f concat -safe 0 -i $O/tranches/liste.txt -c copy $O/image60.mp4
fi
NB=$(ffprobe -v error -select_streams v -count_packets -show_entries stream=nb_read_packets -of csv=p=0 $O/image60.mp4 | tr -dc 0-9)
[ "$NB" = 8460 ] || { echo "ERREUR : image60 a $NB images (attendu 8460)"; exit 1; }
if [ ! -f $O/soustitres.mov ] || [ "${NOUVEAUX_ST:-0}" = 1 ]; then
  bash ../../outils/nettoyer_chrome.sh >/dev/null 2>&1
  while [ "$(ps -eo command | grep -cE '^node [^ ]*remotion (render|still) ')" -ge 2 ]; do sleep 60; done
  ../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-a54-st.tsx SousTitresA54 $O/soustitres.mov \
    --codec=prores --prores-profile=4444 --pixel-format=yuva444p10le --image-format=png --concurrency=1
fi
MIX="[1:a]aresample=48000,apad[v];[2:a]aresample=48000,volume=0.6,apad[b];[3:a]aresample=48000,apad[m];[v][b][m]amix=inputs=3:normalize=0,atrim=0:141"
# niveau : gain mesuré pour -14 LUFS intégré, crêtes retenues par un limiteur à -1,5 dBFS (loudnorm seul restait à -14,9)
I=$(ffmpeg -hide_banner -nostats -i $O/image60.mp4 -i $E/voice.mp3 -i $E/son/bruitages.mp3 -i $E/musique.wav \
  -filter_complex "$MIX,ebur128[a]" -map "[a]" -f null - 2>&1 | grep -E '^ +I:' | tail -1 | awk '{print $2}')
G=$(python3 -c "print(round(-14 - ($I) + ${PLUS:-1.6}, 2))")
LN="volume=${G}dB,alimiter=limit=0.84:level=false:attack=4:release=80:latency=true"
# image en plage « tv » (yuv420p) : les tranches sortent en pleine plage (yuvj420p)
ffmpeg -y -loglevel error -i $O/image60.mp4 -i $E/voice.mp3 -i $E/son/bruitages.mp3 -i $E/musique.wav -i $O/soustitres.mov \
  -filter_complex "[0:v]scale=in_range=auto:out_range=tv,format=yuv420p[fond];[fond][4:v]overlay=format=auto:eof_action=pass,format=yuv420p[img];$MIX,$LN,aresample=48000[a]" \
  -map "[img]" -map "[a]" -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -color_range tv -colorspace bt470bg -r 60 -c:a aac -b:a 192k -ar 48000 -t 141 -movflags +faststart $S
echo "OK $S"
