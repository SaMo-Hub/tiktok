#!/bin/bash
# Enregistrés Instagram « Ai Creative » de Sacha, lus avec les cookies de Chrome (gallery-dl).
#   outils/veille/insta_ai_creative.sh                 → liste les 30 derniers (compte | code | date | titre)
#   outils/veille/insta_ai_creative.sh 50              → liste les 50 derniers
#   outils/veille/insta_ai_creative.sh --telecharger   → télécharge les vidéos pas encore récupérées,
#                                                        puis les transcrit et fait leurs planches
#   outils/veille/insta_ai_creative.sh --telecharger 10
# Dossier docs/veille/ai-creative/ : videos/<code>.mp4 (non suivies par git), videos/<code>.mp4.json (compte, légende, likes…),
# et, par docs/veille/outils/analyse_videos.py : asr/<code>.json (transcription mot à mot),
# coupes/, son/, planches/<code>.jpg (17 images). Une vidéo déjà téléchargée est notée dans
# .archive.sqlite et n'est jamais reprise ; une vidéo déjà analysée n'est pas réanalysée. Instagram bloque vers ~150 requêtes :
# rester sous 50 par passage. Chrome doit être connecté au compte sacha_moricet.
set -euo pipefail
URL="https://www.instagram.com/sacha_moricet/saved/ai-creative/18128825884595894/"
RACINE="$(cd "$(dirname "$0")/../.." && pwd)"
DOSSIER="$RACINE/docs/veille/ai-creative"

MODE=liste
if [[ "${1:-}" == "--telecharger" ]]; then MODE=telecharger; shift; fi
N="${1:-30}"

if [[ $MODE == liste ]]; then
  gallery-dl --cookies-from-browser chrome --sleep-request 1-2 --range "1-$N" -j "$URL" 2>/dev/null \
  | /usr/bin/python3 -c '
import json, sys
vus = set()
for e in json.load(sys.stdin):
    m = e[-1] if isinstance(e[-1], dict) else {}
    code = m.get("post_shortcode")
    if not code or code in vus: continue
    vus.add(code)
    titre = " ".join(str(m.get("description", "")).split())[:70]
    date = str(m.get("post_date", ""))[:10]
    print(" | ".join([str(m.get("username")), code, date, titre]))
'
else
  mkdir -p "$DOSSIER/videos"
  gallery-dl --cookies-from-browser chrome --sleep-request 2-4 --range "1-$N" \
    --filter "extension == 'mp4'" \
    --download-archive "$DOSSIER/.archive.sqlite" \
    --write-metadata \
    -D "$DOSSIER/videos" -f "{post_shortcode}.{extension}" \
    "$URL"
  # Transcription (Whisper), coupes, son et planche de chaque vidéo pas encore analysée
  "$RACINE/outils/python/.venv-qwen-tts/bin/python" -I "$RACINE/docs/veille/outils/analyse_videos.py" "$DOSSIER"
fi
