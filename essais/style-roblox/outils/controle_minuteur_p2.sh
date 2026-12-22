#!/bin/bash
S="${TMPDIR:-/tmp}"
cd "$(dirname "$0")/.." && ../../node_modules/.bin/esbuild outils/controle_minuteur_p2.ts --bundle --platform=node --format=cjs --loader:.json=json --loader:.png=empty --loader:.jpg=empty --banner:js="$(cat outils/banniere_doc.js)" --outfile="$S/cc-minuteur-p2.cjs" --log-level=error && node --no-deprecation "$S/cc-minuteur-p2.cjs" "$@"
