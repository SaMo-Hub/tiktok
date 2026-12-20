#!/bin/bash
# Liste des plans de a26 (esbuild avec document factice, comme controle_distance.sh).
cd "$(dirname "$0")/.." && ../../node_modules/.bin/esbuild outils/liste_plans_finale.ts --bundle --platform=node --format=cjs --loader:.json=json --loader:.png=empty --banner:js="$(cat outils/banniere_doc.js)" --outfile=/tmp/lp-a26.cjs --log-level=error && node /tmp/lp-a26.cjs
