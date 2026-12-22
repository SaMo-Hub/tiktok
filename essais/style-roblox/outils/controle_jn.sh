#!/bin/bash
# Contrôle chiffré de « Le jour et la nuit » p1 (v18), sans rendu. Usage : bash outils/controle_jn.sh [--plans 8a,21a]
cd "$(dirname "$0")/.." && ../../node_modules/.bin/esbuild outils/controle_jn.ts --bundle --platform=node --format=cjs --loader:.json=json --loader:.png=empty --loader:.jpg=empty --banner:js="$(cat outils/banniere_doc.js outils/banniere_jn.js)" --outfile=/tmp/cc-jn.cjs --log-level=error && node --no-deprecation /tmp/cc-jn.cjs "$@"
