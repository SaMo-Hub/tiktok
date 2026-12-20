#!/bin/bash
# Contrôle de distance de « La flamme blanche » partie 6 (a27) sur tout l'épisode.
cd "$(dirname "$0")/.." && ../../node_modules/.bin/esbuild outils/controle_distance_p6.ts --bundle --platform=node --format=cjs --loader:.json=json --loader:.png=empty --banner:js="$(cat outils/banniere_doc.js)" --outfile=/tmp/cd-a27.cjs --log-level=error && node --no-deprecation /tmp/cd-a27.cjs
