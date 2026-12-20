#!/bin/bash
# Assemble « Le Système » partie 1 (a37) : rendu muet par morceaux (concurrency 1) → concat → voix + bruitages → loudnorm −14 LUFS.
# Usage : TOTAL=3116 bash outils/assembler_sys1.sh [rendre|mixer] [version]   (rendre : morceaux d'images, ceux qui existent déjà sont gardés ; mixer : concat + son)
set -e
cd "$(dirname "$0")/.."
OUT=out/t4/sys1; mkdir -p $OUT/x1
TOTAL=${TOTAL:?TOTAL (nombre d images) requis}
PAS=${PAS:-400}
VER=${3:-v1}
if [ "${1:-rendre}" = "rendre" ]; then
  i=0; a=0
  while [ $a -lt $TOTAL ]; do
    b=$((a+PAS-1)); [ $b -ge $TOTAL ] && b=$((TOTAL-1))
    if [ ! -s $OUT/x1/p$i.mp4 ]; then
      for essai in 1 2 3; do
        ../../node_modules/.bin/remotion render src/index-a37.tsx SystemeP1 $OUT/x1/p$i.mp4 --concurrency=1 --muted --frames=$a-$b >/dev/null 2>&1 && break
        rm -f $OUT/x1/p$i.mp4; sleep 5
      done
      [ -s $OUT/x1/p$i.mp4 ] || { echo "ECHEC morceau $i ($a-$b)"; exit 1; }
      rm -rf $TMPDIR/remotion-webpack-bundle-* 2>/dev/null || true
    fi
    i=$((i+1)); a=$((b+1))
  done
  echo "morceaux : $i"
fi
if [ "${1:-rendre}" = "mixer" ]; then
  ls $OUT/x1/p*.mp4 | sort -V | sed "s#^#file '$PWD/#; s#\$#'#" > $OUT/x1/liste.txt
  ffmpeg -y -loglevel error -f concat -safe 0 -i $OUT/x1/liste.txt -c copy $OUT/x1/muet.mp4
  ffmpeg -y -loglevel error -i episodes/a37-systeme-p1/voice.mp3 -i episodes/a37-systeme-p1/bruitages.mp3 \
    -filter_complex "[0:a][1:a]amix=inputs=2:duration=longest:normalize=0,aresample=48000[a]" -map "[a]" $OUT/x1/son.wav
  DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $OUT/x1/muet.mp4)
  ffmpeg -y -loglevel error -i $OUT/x1/muet.mp4 -i $OUT/x1/son.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k \
    -af "loudnorm=I=-14:TP=-1.5:LRA=11,apad" -t $DUR $OUT/systeme-p1-$VER.mp4
  echo "OK $OUT/systeme-p1-$VER.mp4"
fi
