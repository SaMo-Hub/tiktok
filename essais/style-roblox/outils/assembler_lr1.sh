#!/bin/bash
# Assemble « La lame rouge » partie 1 (a43) : rendu muet par morceaux (concurrency 1) -> concat -> voix + bruitages -> loudnorm -14 LUFS.
# Usage : TOTAL=2642 bash outils/assembler_lr1.sh [rendre|carton|mixer]   (V=v1)
set -e
cd "$(dirname "$0")/.."
OUT=out/t4/lr1; mkdir -p $OUT/x
TOTAL=${TOTAL:?TOTAL requis}; PAS=${PAS:-220}; PAR=${PAR:-2}
E=episodes/a43-lame-rouge-p1
if [ "${1:-rendre}" = "rendre" ]; then
  rendre_un() { i=$1; a=$((i*PAS)); b=$((a+PAS-1)); [ $b -ge $TOTAL ] && b=$((TOTAL-1))
    [ -s $OUT/x/p$i.mp4 ] && return 0
    for essai in 1 2 3 4; do
      ../../node_modules/.bin/remotion render src/index-lame-rouge.tsx LameRougeP1 $OUT/x/p$i.mp4 --concurrency=1 --muted --timeout=240000 --frames=$a-$b >$OUT/x/log$i.txt 2>&1 && return 0
      rm -f $OUT/x/p$i.mp4; sleep 20
    done
    echo "ECHEC morceau $i ($a-$b)"; return 1; }
  export -f rendre_un; export OUT TOTAL PAS
  N=$(( (TOTAL+PAS-1)/PAS ))
  seq 0 $((N-1)) | xargs -P $PAR -I{} bash -c 'rendre_un {}'
  echo "morceaux : $N"
fi
if [ "${1:-rendre}" = "carton" ]; then
  ../../node_modules/.bin/remotion still src/index-lame-rouge.tsx RelectureLR1 public/ep/a43-lame-rouge-p1/fond-carton.jpg --props='{"liste":[["28a",0.5]],"sansTexte":true}' --frame=0 --timeout=240000
  ../../node_modules/.bin/remotion render src/index-lame-rouge.tsx CartonFin $OUT/x/carton.mp4 --concurrency=1 --muted --timeout=240000
fi
if [ "${1:-rendre}" = "mixer" ]; then
  ls $OUT/x/p*.mp4 | sort -V | sed "s#^#file '$PWD/#; s#\$#'#" > $OUT/x/liste.txt
  ffmpeg -y -loglevel error -f concat -safe 0 -i $OUT/x/liste.txt -c copy $OUT/x/muet.mp4
  ffmpeg -y -loglevel error -i $E/voice.mp3 -i $OUT/son/bruitages.mp3 \
    -filter_complex "[0:a][1:a]amix=inputs=2:duration=longest:normalize=0,aresample=48000[a]" -map "[a]" $OUT/x/son.wav
  DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $OUT/x/muet.mp4)
  ffmpeg -y -loglevel error -i $OUT/x/muet.mp4 -i $OUT/x/son.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -af "loudnorm=I=-14:TP=-1.5:LRA=11,apad" -t $DUR $OUT/lame-rouge-p1-${V:-v1}.mp4
  echo "OK $OUT/lame-rouge-p1-${V:-v1}.mp4"
fi
