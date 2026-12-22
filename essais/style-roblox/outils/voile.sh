#!/bin/bash
# images du milieu de 1a, 13a, 19a, 29c + mesures (usage : bash outils/voile.sh <dossier>)
cd "$(dirname "$0")/.."
bash outils/relecture_jn.sh "$1" '[["1a",0.5],["13a",0.5],["19a",0.5],["29c",0.5]]' "$1.jpg" 4 360 >/dev/null 2>&1
../../outils/python/.venv-qwen-tts/bin/python outils/mesure_voile.py "$1"/*.jp*g
