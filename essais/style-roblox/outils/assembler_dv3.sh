#!/bin/bash
# Assemble « La deuxième vie » partie 3 : rendu muet par morceaux (2 processus en parallèle, chacun concurrency 1) → concat → voix + bruitages → loudnorm −14 LUFS.
# Usage : TOTAL=2909 bash outils/assembler_dv3.sh [rendre|mixer]
set -e
cd "$(dirname "$0")/.."
OUT=out/t4/dv3; mkdir -p $OUT/x
TOTAL=${TOTAL:?TOTAL requis}; PAS=${PAS:-200}; PAR=${PAR:-2}
if [ "${1:-rendre}" = "rendre" ]; then
  rendre_un() { i=$1; a=$((i*PAS)); b=$((a+PAS-1)); [ $b -ge $TOTAL ] && b=$((TOTAL-1))
    [ -s $OUT/x/p$i.mp4 ] && return 0
    for essai in 1 2 3 4; do
      ../../node_modules/.bin/remotion render src/index-a30.tsx DeuxiemeVieP3 $OUT/x/p$i.mp4 --concurrency=1 --muted --timeout=240000 --frames=$a-$b >$OUT/x/log$i.txt 2>&1 && return 0
      rm -f $OUT/x/p$i.mp4; sleep 20
    done
    echo "ECHEC morceau $i ($a-$b)"; return 1; }
  export -f rendre_un; export OUT TOTAL PAS
  N=$(( (TOTAL+PAS-1)/PAS ))
  seq 0 $((N-1)) | xargs -P $PAR -I{} bash -c 'rendre_un {}'
  rm -rf $TMPDIR/remotion-webpack-bundle-* 2>/dev/null || true
  echo "morceaux : $N"
fi
if [ "${1:-rendre}" = "mixer" ]; then
  ls $OUT/x/p*.mp4 | sort -V | sed "s#^#file '$PWD/#; s#\$#'#" > $OUT/x/liste.txt
  ffmpeg -y -loglevel error -f concat -safe 0 -i $OUT/x/liste.txt -c copy $OUT/x/muet.mp4
  ffmpeg -y -loglevel error -i episodes/a30-nuit-des-cendres/voice.mp3 -i episodes/a30-nuit-des-cendres/bruitages.mp3 -i episodes/a30-nuit-des-cendres/musique.wav \
    -filter_complex "[0:a]aformat=channel_layouts=stereo[v];[1:a]aformat=channel_layouts=stereo[b];[2:a]aformat=channel_layouts=stereo[m];[v][b][m]amix=inputs=3:duration=longest:weights=1 0.6 1:normalize=0,aresample=48000[a]" -map "[a]" $OUT/x/son.wav
  DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $OUT/x/muet.mp4)
  ffmpeg -y -loglevel error -i $OUT/x/muet.mp4 -i $OUT/x/son.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k \
    -af "loudnorm=I=-14:TP=-1.5:LRA=11,apad" -t $DUR $OUT/deuxieme-vie-p3-${V:-v1}.mp4
  echo "OK $OUT/deuxieme-vie-p3-${V:-v1}.mp4"
fi
