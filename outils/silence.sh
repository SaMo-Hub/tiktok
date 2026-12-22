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
# (21/12/2026) si ce script est coupé (session fermée, Orca qui redémarre), la commande et ses Chrome de rendu sont fermés aussi :
# sinon les Chrome lancés par Remotion restent orphelins et s'empilent (66 Go de RAM constatés).
ICI_S="$(cd "$(dirname "$0")" && pwd)"
enfant=""
arreter() { [ -n "$enfant" ] && pkill -TERM -P "$enfant" 2>/dev/null; [ -n "$enfant" ] && kill -TERM "$enfant" 2>/dev/null; sleep 1; bash "$ICI_S/nettoyer_chrome.sh" >/dev/null 2>&1; exit 143; }
trap arreter HUP INT TERM
"$@" >"$journal" 2>&1 &
enfant=$!
wait "$enfant"
code=$?
case "$*" in *remotion*) bash "$ICI_S/nettoyer_chrome.sh" >/dev/null 2>&1 ;; esac
duree=$(( $(date +%s) - debut ))
if [ $code -eq 0 ]; then
  echo "OK (${duree} s) — journal : $journal"
else
  echo "ÉCHEC code $code (${duree} s) — journal : $journal"
  tail -n 30 "$journal"
fi
exit $code
