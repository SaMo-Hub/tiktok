#!/bin/bash
# Assemble « Le cadeau vide » partie 2 v5 (nouvelle intro) : rendu muet par morceaux (concurrency 1, entrée réduite index-cv2v5) → concat → voix + bruitages → loudnorm −14 LUFS.
# Usage : TOTAL=<images> bash outils/assembler_cv2v5.sh [rendre|mixer]      (TOTAL = DUREE_TOTALE_CV2, voir le journal de « rendre » sans TOTAL : python3 outils/total_cv2v5.py)
#         APERCU=<images> pour un extrait 0…N (écrit out/t4/cv2/apercu-v5.mp4 avec le son correspondant)
set -e
cd "$(dirname "$0")/.."
OUT=out/t4/cv2; W=$OUT/w5; mkdir -p $W
RM=../../node_modules/.bin/remotion
if [ -n "$APERCU" ]; then
  $RM render src/index-cv2v5.ts CadeauVideP2 $W/apercu-muet.mp4 --concurrency=1 --muted --frames=0-$((APERCU-1)) >/dev/null 2>&1 || { echo "ECHEC aperçu"; exit 1; }
  rm -rf $TMPDIR/remotion-webpack-bundle-* 2>/dev/null || true
  ffmpeg -y -loglevel error -i episodes/a35-cadeau-vide-p2/voice.mp3 -i episodes/a35-cadeau-vide-p2/bruitages.mp3 -filter_complex "[0:a][1:a]amix=inputs=2:duration=longest:normalize=0,aresample=48000[a]" -map "[a]" $W/son.wav
  ffmpeg -y -loglevel error -i $W/apercu-muet.mp4 -i $W/son.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest $OUT/apercu-v5.mp4
  echo "OK $OUT/apercu-v5.mp4"; exit 0
fi
TOTAL=${TOTAL:?TOTAL (nombre d images) requis}
PAS=${PAS:-400}
if [ "${1:-rendre}" = "rendre" ]; then
  i=0; a=0
  while [ $a -lt $TOTAL ]; do
    b=$((a+PAS-1)); [ $b -ge $TOTAL ] && b=$((TOTAL-1))
    if [ ! -s $W/p$i.mp4 ]; then
      ok=0; for essai in 1 2 3; do $RM render src/index-cv2v5.ts CadeauVideP2 $W/p$i.mp4 --concurrency=1 --muted --timeout=240000 --frames=$a-$b >/dev/null 2>&1 && { ok=1; break; }; rm -f $W/p$i.mp4; done
      [ $ok = 1 ] || { echo "ECHEC morceau $i ($a-$b)"; exit 1; }
      rm -rf $TMPDIR/remotion-webpack-bundle-* 2>/dev/null || true
    fi
    i=$((i+1)); a=$((b+1))
  done
  echo "morceaux : $i"
fi
if [ "${1:-rendre}" = "mixer" ]; then
  ls $W/p*.mp4 | sort -V | sed "s#^#file '$PWD/#; s#\$#'#" > $W/liste.txt
  ffmpeg -y -loglevel error -f concat -safe 0 -i $W/liste.txt -c copy $W/muet.mp4
  ffmpeg -y -loglevel error -i episodes/a35-cadeau-vide-p2/voice.mp3 -i episodes/a35-cadeau-vide-p2/bruitages.mp3 \
    -filter_complex "[0:a][1:a]amix=inputs=2:duration=longest:normalize=0,aresample=48000[a]" -map "[a]" $W/son.wav
  DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $W/muet.mp4)
  ffmpeg -y -loglevel error -i $W/muet.mp4 -i $W/son.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k \
    -af "loudnorm=I=-14:TP=-1.5:LRA=11,apad" -t $DUR $OUT/cadeau-vide-p2-v5.mp4
  echo "OK $OUT/cadeau-vide-p2-v5.mp4"
fi
