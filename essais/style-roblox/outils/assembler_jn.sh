#!/bin/bash
# Assemble les morceaux de rendu_jn.sh (réencodée pour les fondus de 22b) et pose le son : voix + bruitages à volume égal,
# puis gain jusqu'à la sonie visée et limiteur. Usage : bash outils/assembler_jn.sh [sortie.mp4] [gain_dB]
cd "$(dirname "$0")/.." || exit 1
E=episodes/v18-jour-nuit-p1; S=out/t4/jourNuit/morceaux; O=${1:-out/t4/jourNuit/jour-nuit-p1-v2.mp4}; G=${2:-1.8}
: > $S/liste.txt; for i in 0 1 2 3; do echo "file 'm$i.mp4'" >> $S/liste.txt; done
# fondus de 22b : les dernières images du soir précédent (outils/soirs_jn.sh) s'effacent sur le soir suivant (vidéo réencodée)
read F0 F1 <<< $(for k in 0 1; do ls out/t4/jourNuit/soirs$k | sed 's/[^0-9]*\([0-9]*\)\..*/\1/' | sort -n | head -1; done | tr '\n' ' ')
soir() { echo "-framerate 30 -start_number $2 -i out/t4/jourNuit/soirs$1/element-%d.jpeg"; }
fondu() { echo "[$1:v]format=yuva420p,fade=t=out:st=0:d=0.3:alpha=1,setpts=PTS-STARTPTS+$2/30/TB"; }
ffmpeg -nostdin -loglevel error -y -f concat -safe 0 -i $S/liste.txt -i $E/voice.mp3 -i $E/bruitages.mp3 $(soir 0 $F0) $(soir 1 $F1) \
	-filter_complex "$(fondu 3 $F0)[s0];$(fondu 4 $F1)[s1];[0:v][s0]overlay=eof_action=pass[x];[x][s1]overlay=eof_action=pass[img];[1:a]aresample=48000,pan=stereo|c0=c0|c1=c0[v];[2:a]aresample=48000[b];[v][b]amix=inputs=2:normalize=0:duration=longest,volume=${G}dB,alimiter=limit=0.82:level=false:attack=3:release=60,apad[a]" \
	-map "[img]" -map "[a]" -c:v libx264 -preset medium -crf 17 -pix_fmt yuvj420p -color_range pc -colorspace bt470bg -c:a aac -b:a 192k -shortest -movflags +faststart "$O" && echo "$O"
