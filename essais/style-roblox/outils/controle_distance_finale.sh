#!/bin/bash
# Contrôle de distance de « La finale » (a26) sur tout l'épisode (esbuild avec document factice).
cd "$(dirname "$0")/.." && ../../node_modules/.bin/esbuild outils/controle_distance_finale.ts --bundle --platform=node --format=cjs --loader:.json=json --loader:.png=empty --banner:js="$(cat outils/banniere_doc.js)" --outfile=/tmp/cd-a26.cjs --log-level=error && node --no-deprecation /tmp/cd-a26.cjs
