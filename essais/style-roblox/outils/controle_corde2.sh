#!/bin/bash
# Contrôle chiffré de la p2 de « La corde de lettres » (sauts de pose + interpénétrations), sans rendu. Usage : bash outils/controle_corde2.sh [tout|sauts|corps]
cd "$(dirname "$0")/.." && ../../node_modules/.bin/esbuild outils/controle_corde2.ts --bundle --platform=node --format=cjs --loader:.json=json --loader:.png=empty --loader:.jpg=empty --banner:js="$(cat outils/banniere_doc.js)" --outfile=/tmp/cc-corde2.cjs --log-level=error && node --no-deprecation /tmp/cc-corde2.cjs "$@"
