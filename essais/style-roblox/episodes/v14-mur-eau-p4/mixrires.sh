#!/bin/bash
# Ajoute aux bruitages les rires de la classe (clone de la voix de Sacha, rires-classe.wav) à « oui » + 0,3 s. Usage : bash mixrires.sh
D="$(cd "$(dirname "$0")" && pwd)"
T=$(python3 - <<PY
import json
M=json.load(open("$D/mots.json"))["mots"]
print(round([m for m in M if m["ligne"]==8 and m["mot"]=="oui"][0]["debut"]+0.3,3))
PY
)
ms=$(python3 -c "print(int($T*1000))")
cp "$D/bruitages.mp3" "$D/bruitages-sans-rires.mp3"
ffmpeg -y -loglevel error -i "$D/bruitages-sans-rires.mp3" -i "$D/rires-classe.wav" -filter_complex "[1:a]volume=-8dB,adelay=${ms}|${ms}[r];[0:a][r]amix=inputs=2:normalize=0:duration=first[o]" -map "[o]" -b:a 192k "$D/bruitages.mp3"
