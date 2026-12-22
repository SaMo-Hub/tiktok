#!/bin/bash
# Assemblage final de cb01 : render brut (Remotion, avec voix + musique + bruitages) → aberration et glitch (ffmpeg) + loudness −14 LUFS.
# Usage : outils/assembler_cb01.sh <render-brut.mp4> <sortie.mp4>
set -e
cd "$(dirname "$0")/.."
in="$1"; out="$2"
node outils/cb01_fx.mjs > /dev/null
/usr/bin/python3 outils/cb01_filtre.py out/t4/cb01/fx.json out/t4/cb01/filtre.txt
# loudness : mesure puis gain linéaire (pas de pompage) + limiteur
mes=$(ffmpeg -hide_banner -nostats -i "$in" -af ebur128=peak=true -f null - 2>&1 | grep -A12 "Summary" | grep -E "^\s+I:" | awk '{print $2}')
gain=$(python3 -c "print(round(-14.0 - float('$mes'), 2))")
echo "loudness mesurée $mes LUFS → gain $gain dB"
ffmpeg -hide_banner -loglevel error -y -i "$in" -filter_complex_script out/t4/cb01/filtre.txt -map "[vout]" -map 0:a -c:v libx264 -preset medium -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -af "volume=${gain}dB,alimiter=limit=0.89:level=disabled" -movflags +faststart "$out"
ffmpeg -hide_banner -nostats -i "$out" -af ebur128=peak=true -f null - 2>&1 | grep -A12 "Summary" | grep -E "^\s+(I|True peak|Peak):" || true
