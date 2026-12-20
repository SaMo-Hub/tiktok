#!/bin/sh
# Mélange final d'un épisode long (réglage validé par Sacha le 15/12/2026) : la musique composée (musique.mp3, déjà
# calée ~22 LU sous la voix par compose.py) est coupée au-dessus de 2,2 kHz (deux passe-bas), posée sous la voix,
# puis le tout est normalisé à -15 LUFS. Usage : pipeline/mixer.sh episodes/<dossier> → <dossier>/mix-2200.mp3
E="$1"
ffmpeg -loglevel error -y -i "$E/voice.mp3" -i "$E/musique.mp3" -filter_complex \
  "[1:a]lowpass=f=2200,lowpass=f=2200[m];[0:a][m]amix=inputs=2:duration=longest:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=11[a]" \
  -map "[a]" -ar 48000 -b:a 192k "$E/mix-2200.mp3"
