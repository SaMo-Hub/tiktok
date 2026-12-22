#!/bin/bash
# Contrôle chiffré du lot B sans rendu. Usage : bash outils/controle_fille_pluie_b.sh
cd "$(dirname "$0")/.." && ../../node_modules/.bin/esbuild outils/opti_fille_pluie_18.ts --bundle --platform=node --format=cjs --loader:.json=json --loader:.png=empty --loader:.jpg=empty --banner:js="$(cat outils/banniere_doc.js)" --outfile=/var/folders/0l/q1stv6sj5x9chr2pgpg269l00000gp/T//cc-opti18.cjs --log-level=error && node --no-deprecation /var/folders/0l/q1stv6sj5x9chr2pgpg269l00000gp/T//cc-opti18.cjs "$@"
