#!/bin/bash
# Contrôle des coupes (axes de caméra de part et d'autre de chaque coupe) de la p2 de « La corde de lettres ». Usage : bash outils/coupes_corde2.sh
cd "$(dirname "$0")/.." && ../../node_modules/.bin/esbuild outils/coupes_corde2.ts --bundle --platform=node --format=cjs --loader:.json=json --loader:.png=empty --loader:.jpg=empty --banner:js="$(cat outils/banniere_doc.js)" --outfile=/tmp/cp-corde2.cjs --log-level=error && node --no-deprecation /tmp/cp-corde2.cjs "$@"
