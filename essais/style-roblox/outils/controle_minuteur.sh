#!/bin/bash
cd "$(dirname "$0")/.." && ../../node_modules/.bin/esbuild outils/controle_minuteur.ts --bundle --platform=node --format=cjs --loader:.json=json --loader:.png=empty --loader:.jpg=empty --banner:js="$(cat outils/banniere_doc.js)" --outfile=/tmp/cc-mn1.cjs --log-level=error && node --no-deprecation /tmp/cc-mn1.cjs "$@"
