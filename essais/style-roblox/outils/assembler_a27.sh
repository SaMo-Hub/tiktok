#!/bin/bash
# Assemble « La flamme blanche » p6 (a27) : brut (voix + bruitages) + carton muet (silence stéréo) → loudnorm −14 LUFS, une piste stéréo.
# Usage : bash outils/assembler_a27.sh <brut.mp4> <carton.mp4> <sortie.mp4>
set -e
cd "$(dirname "$0")/.."
B=$1; C=$2; O=$3
DC=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$C")
ffmpeg -y -loglevel error -i "$B" -i "$C" -f lavfi -t "$DC" -i anullsrc=r=48000:cl=stereo \
  -filter_complex "[0:a]aresample=48000,aformat=channel_layouts=stereo[a0];[0:v][a0][1:v][2:a]concat=n=2:v=1:a=1[v][a];[a]loudnorm=I=-14:TP=-1.5:LRA=11[an]" \
  -map "[v]" -map "[an]" -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -ac 2 -movflags +faststart "$O"
echo "OK $O"
