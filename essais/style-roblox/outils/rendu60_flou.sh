#!/bin/bash
# 60 i/s + flou de mouvement (Anime Cube) : rend la composition à 120 i/s puis moyenne les paires de sous-images (obturateur 180°).
# Usage : outils/rendu60_flou.sh <entrée.ts> <Composition> <sortie.mp4> [props JSON]   (depuis essais/style-roblox)
# La composition doit déclarer fps={120} (durées = secondes × 120, tout en temps : voir src/index-fluidite.ts) : le flou prend
# les sous-images (2k, 2k+1) -> image k, sortie à 60 i/s, muette. Le son se pose ensuite comme d'habitude.
# Variables : FRAMES="a-b" (intervalle en images 120 i/s, pair→impair : multiples de 2), CONC (défaut 2).
set -e
cd "$(dirname "$0")/.."
ENT=${1:?entrée}; COMP=${2:?composition}; SORTIE=${3:?sortie.mp4}; PROPS=${4:-}
TMP=$(mktemp -d); BRUT=$TMP/brut120.mp4
ARGS=(render "$ENT" "$COMP" "$BRUT" --concurrency=${CONC:-2} --muted --crf=12)
[ -n "$PROPS" ] && ARGS+=(--props="$PROPS")
[ -n "$FRAMES" ] && ARGS+=(--frames="$FRAMES")
../../node_modules/.bin/remotion "${ARGS[@]}"
FPS=$(ffprobe -v error -select_streams v -show_entries stream=r_frame_rate -of default=nw=1:nk=1 "$BRUT")
[ "$FPS" = "120/1" ] || { echo "ERREUR : la composition est à $FPS, pas 120 i/s"; exit 1; }
mkdir -p "$(dirname "$SORTIE")"
ffmpeg -y -loglevel error -i "$BRUT" -vf "tmix=frames=2:weights='1 1',select='eq(mod(n\,2)\,1)',setpts=N/(60*TB)" -r 60 -c:v libx264 -crf 14 -pix_fmt yuv420p "$SORTIE"
rm -rf "$TMP"
# Caches de bundle partagés entre sessions : ne les vider que sur demande (NETTOYER_BUNDLE=1), jamais pendant les rendus d'autres sessions.
[ "${NETTOYER_BUNDLE:-0}" = 1 ] && rm -rf ${TMPDIR:-/tmp}/remotion-webpack-bundle-* 2>/dev/null || true
echo "OK $SORTIE"
