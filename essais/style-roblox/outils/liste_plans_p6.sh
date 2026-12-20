#!/bin/bash
# Liste des plans de a27 (esbuild avec document factice, comme liste_plans_finale.sh).
cd "$(dirname "$0")/.." && ../../node_modules/.bin/esbuild outils/liste_plans_p6.ts --bundle --platform=node --format=cjs --loader:.json=json --loader:.png=empty --banner:js="$(cat outils/banniere_doc.js)" --outfile=/tmp/lp-a27.cjs --log-level=error && node /tmp/lp-a27.cjs
