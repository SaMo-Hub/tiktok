#!/bin/bash
# Lance une commande longue (rendu, voix, musique) sans remplir le contexte de Claude.
# Tout le journal va dans un fichier ; le terminal ne reçoit qu'une ligne de résultat,
# ou les 30 dernières lignes du journal en cas d'échec.
# Usage : outils/silence.sh <commande> [arguments…]
# Journal : $SILENCE_LOG ou ${TMPDIR:-/tmp}/silence/<date>-<commande>.log
set -u
[ $# -eq 0 ] && { echo "usage : silence.sh <commande> [arguments…]" >&2; exit 2; }
dossier="${TMPDIR:-/tmp}/silence"
mkdir -p "$dossier"
nom=$(basename "$1" | tr -d '\n' | tr -c 'A-Za-z0-9_.-' '_')
journal="${SILENCE_LOG:-$dossier/$(date +%Y%m%d-%H%M%S)-$nom.log}"
debut=$(date +%s)
"$@" >"$journal" 2>&1
code=$?
duree=$(( $(date +%s) - debut ))
if [ $code -eq 0 ]; then
  echo "OK (${duree} s) — journal : $journal"
else
  echo "ÉCHEC code $code (${duree} s) — journal : $journal"
  tail -n 30 "$journal"
fi
exit $code
