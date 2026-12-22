#!/bin/bash
# Contrôle chiffré de la poses de « La fille qui arrête la pluie », sans rendu. Usage : bash outils/controle_fille_pluie.sh [prier|croises|parapluie|verif]
cd "$(dirname "$0")/.." && ../../node_modules/.bin/esbuild outils/controle_fille_pluie.ts --bundle --platform=node --format=cjs --loader:.json=json --loader:.png=empty --loader:.jpg=empty --banner:js="$(cat outils/banniere_doc.js)" --outfile=/tmp/cc-fille-pluie.cjs --log-level=error && node --no-deprecation /tmp/cc-fille-pluie.cjs "$@"
