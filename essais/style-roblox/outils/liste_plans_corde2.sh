#!/bin/bash
# Plans de la p2 de « La corde de lettres » avec début, fin et durée. Usage : bash outils/liste_plans_corde2.sh [json]
cd "$(dirname "$0")/.." && ../../node_modules/.bin/esbuild outils/liste_plans_corde2.ts --bundle --platform=node --format=cjs --loader:.json=json --loader:.png=empty --loader:.jpg=empty --banner:js="$(cat outils/banniere_doc.js)" --outfile=/tmp/lp-corde2.cjs --log-level=error && node --no-deprecation /tmp/lp-corde2.cjs "$@" 2>&1 | grep -v "^$" | head -6
