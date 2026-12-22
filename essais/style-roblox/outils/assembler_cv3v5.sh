#!/bin/bash
# Assemble « Le cadeau vide » partie 3 : rendu muet par morceaux (concurrency 1) → concat → voix + bruitages → loudnorm −14 LUFS.
# Usage : bash outils/assembler_cv3.sh [rendre|mixer]   (rendre : morceaux d'images ; mixer : concat + son)
set -e
cd "$(dirname "$0")/.."
OUT=out/t4/cv3; mkdir -p $OUT/x5
N=$(grep -o 'DUREE_TOTALE_CV3' /dev/null || true)
TOTAL=${TOTAL:?TOTAL (nombre d images) requis}
PAS=${PAS:-400}
if [ "${1:-rendre}" = "rendre" ]; then
  i=0; a=0
  while [ $a -lt $TOTAL ]; do
    b=$((a+PAS-1)); [ $b -ge $TOTAL ] && b=$((TOTAL-1))
    if [ ! -s $OUT/x5/p$i.mp4 ]; then
      ../../node_modules/.bin/remotion render src/index-cv3v5.ts CadeauVideP3 $OUT/x5/p$i.mp4 --concurrency=1 --muted --frames=$a-$b >/dev/null 2>&1 || { echo "ECHEC morceau $i ($a-$b)"; exit 1; }
      rm -rf $TMPDIR/remotion-webpack-bundle-* 2>/dev/null || true
    fi
    i=$((i+1)); a=$((b+1))
  done
  echo "morceaux : $i"
fi
if [ "${1:-rendre}" = "mixer" ]; then
  ls $OUT/x5/p*.mp4 | sort -V | sed "s#^#file '$PWD/#; s#\$#'#" > $OUT/x5/liste.txt
  ffmpeg -y -loglevel error -f concat -safe 0 -i $OUT/x5/liste.txt -c copy $OUT/x5/muet.mp4
  E=episodes/a36-cadeau-vide-p3
  ffmpeg -y -loglevel error -i $E/voice.mp3 -i $E/bruitages.mp3 -i $E/rires.wav \
    -filter_complex "[0:a][1:a][2:a]amix=inputs=3:duration=longest:normalize=0:weights=1 1 0.35,aresample=48000[a]" -map "[a]" $OUT/x5/son.wav
  DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $OUT/x5/muet.mp4)
  I=$(ffmpeg -i $OUT/x5/son.wav -af ebur128 -f null - 2>&1 | grep -A1 "Integrated" | grep "I:" | awk '{print $2}')
  G=$(python3 -c "print(round(-14 - ($I) + 0.6, 2))")
  ffmpeg -y -loglevel error -i $OUT/x5/muet.mp4 -i $OUT/x5/son.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k \
    -af "volume=${G}dB,alimiter=limit=0.9:level=disabled,apad" -t $DUR $OUT/cadeau-vide-p3-v5.mp4
  echo "OK $OUT/cadeau-vide-p3-v5.mp4 (gain ${G} dB)"
fi
