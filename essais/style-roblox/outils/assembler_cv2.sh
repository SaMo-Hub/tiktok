#!/bin/bash
# Assemble « Le cadeau vide » partie 2 : rendu muet par morceaux (concurrency 1) → concat → voix + bruitages → loudnorm −14 LUFS.
# Usage : bash outils/assembler_cv2.sh [rendre|mixer]   (rendre : morceaux d'images ; mixer : concat + son)
set -e
cd "$(dirname "$0")/.."
OUT=out/t4/cv2; mkdir -p $OUT/x
N=$(grep -o 'DUREE_TOTALE_CV2' /dev/null || true)
TOTAL=${TOTAL:?TOTAL (nombre d images) requis}
PAS=${PAS:-400}
if [ "${1:-rendre}" = "rendre" ]; then
  i=0; a=0
  while [ $a -lt $TOTAL ]; do
    b=$((a+PAS-1)); [ $b -ge $TOTAL ] && b=$((TOTAL-1))
    if [ ! -s $OUT/x/p$i.mp4 ]; then
      ../../node_modules/.bin/remotion render src/index.ts CadeauVideP2 $OUT/x/p$i.mp4 --concurrency=1 --muted --frames=$a-$b >/dev/null 2>&1 || { echo "ECHEC morceau $i ($a-$b)"; exit 1; }
      rm -rf $TMPDIR/remotion-webpack-bundle-* 2>/dev/null || true
    fi
    i=$((i+1)); a=$((b+1))
  done
  echo "morceaux : $i"
fi
if [ "${1:-rendre}" = "mixer" ]; then
  ls $OUT/x/p*.mp4 | sort -V | sed "s#^#file '$PWD/#; s#\$#'#" > $OUT/x/liste.txt
  ffmpeg -y -loglevel error -f concat -safe 0 -i $OUT/x/liste.txt -c copy $OUT/x/muet.mp4
  ffmpeg -y -loglevel error -i episodes/a35-cadeau-vide-p2/voice.mp3 -i episodes/a35-cadeau-vide-p2/bruitages.mp3 \
    -filter_complex "[0:a][1:a]amix=inputs=2:duration=longest:normalize=0,aresample=48000[a]" -map "[a]" $OUT/x/son.wav
  DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $OUT/x/muet.mp4)
  ffmpeg -y -loglevel error -i $OUT/x/muet.mp4 -i $OUT/x/son.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k \
    -af "loudnorm=I=-14:TP=-1.5:LRA=11,apad" -t $DUR $OUT/cadeau-vide-p2-v1.mp4
  echo "OK $OUT/cadeau-vide-p2-v1.mp4"
fi
