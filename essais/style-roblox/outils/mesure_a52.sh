#!/bin/bash
# Mesures a52 sans rendu : bash outils/mesure_a52.sh cherche
cd "$(dirname "$0")/.." && ../../node_modules/.bin/esbuild outils/mesure_a52.ts --bundle --platform=node --format=cjs --loader:.json=json --loader:.png=empty --loader:.jpg=empty --loader:.ttf=empty --banner:js="$(cat outils/banniere_doc.js)" --outfile=/tmp/mes-a52.cjs --log-level=error && node --no-deprecation /tmp/mes-a52.cjs "$@"
