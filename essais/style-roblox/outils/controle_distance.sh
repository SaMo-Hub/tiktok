#!/bin/bash
# Contrôle de distance Milo / Zéphine (a25) : compile controle_distance.ts avec esbuild (document factice) puis l'exécute.
cd "$(dirname "$0")/.." && ../../node_modules/.bin/esbuild outils/controle_distance.ts --bundle --platform=node --format=cjs --loader:.json=json --banner:js="$(perl -pe 's/\bP\b/__PX/g' outils/controle_distance-banniere.js)" --outfile=/tmp/cd-a25.cjs --log-level=error && node /tmp/cd-a25.cjs
