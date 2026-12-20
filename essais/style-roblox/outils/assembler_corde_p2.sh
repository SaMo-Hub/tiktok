#!/bin/bash
# Assemble « La corde de lettres » partie 2 : rendu muet par morceaux (bundle propre out/t4/corde2/bundle, 2 processus, concurrency 1) → concat → voix + bruitages → −14 LUFS.
# Usage : TOTAL=2605 VER=1 bash outils/assembler_corde_p2.sh [rendre|mixer]   (ne vide JAMAIS $TMPDIR/remotion-webpack-bundle-*)
set -e
cd "$(dirname "$0")/.."
OUT=out/t4/corde2; mkdir -p $OUT/x
TOTAL=${TOTAL:?TOTAL requis}; PAS=${PAS:-400}; PAR=${PAR:-2}; VER=${VER:-1}; PORT0=${PORT0:-3600}
if [ "${1:-rendre}" = "rendre" ]; then
  rendre_un() { i=$1; a=$((i*PAS)); b=$((a+PAS-1)); [ $b -ge $TOTAL ] && b=$((TOTAL-1))
    [ -s $OUT/x/p$i.mp4 ] && return 0
    for essai in 1 2 3; do
      ../../node_modules/.bin/remotion render $OUT/bundle CordeP2 $OUT/x/p$i.mp4 --concurrency=1 --muted --timeout=240000 --frames=$a-$b --port=$((PORT0+i)) >$OUT/x/log$i.txt 2>&1 && return 0
      rm -f $OUT/x/p$i.mp4; sleep 15
    done
    echo "ECHEC morceau $i ($a-$b)"; return 1; }
  export -f rendre_un; export OUT TOTAL PAS PORT0
  N=$(( (TOTAL+PAS-1)/PAS ))
  seq 0 $((N-1)) | xargs -P $PAR -I{} bash -c 'rendre_un {}'
  echo "morceaux : $N"
fi
if [ "${1:-rendre}" = "mixer" ]; then
  ls $OUT/x/p*.mp4 | sort -V | sed "s#^#file '$PWD/#; s#\$#'#" > $OUT/x/liste.txt
  ffmpeg -y -loglevel error -f concat -safe 0 -i $OUT/x/liste.txt -c copy $OUT/x/muet.mp4
  E=episodes/v12-corde-p2
  ffmpeg -y -loglevel error -i $E/voice.mp3 -i $E/bruitages.mp3 \
    -filter_complex "[0:a][1:a]amix=inputs=2:duration=longest:normalize=0:weights=1 1,aresample=48000[a]" -map "[a]" $OUT/x/son.wav
  DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $OUT/x/muet.mp4)
  I=$(ffmpeg -i $OUT/x/son.wav -af ebur128 -f null - 2>&1 | grep -A1 "Integrated" | grep "I:" | awk '{print $2}')
  G=$(python3 -c "print(round(-14 - ($I) + 0.6, 2))")
  ffmpeg -y -loglevel error -i $OUT/x/muet.mp4 -i $OUT/x/son.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k \
    -af "volume=${G}dB,alimiter=limit=0.9:level=disabled,apad" -t $DUR $OUT/corde-p2-v$VER.mp4
  echo "OK $OUT/corde-p2-v$VER.mp4 (gain ${G} dB)"
fi
