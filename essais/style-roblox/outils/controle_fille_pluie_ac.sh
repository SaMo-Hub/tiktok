#!/bin/bash
# Contrôle chiffré (version contour) de tout l épisode sans rendu (corps contre corps). Usage : bash outils/controle_fille_pluie_ac.sh
cd "$(dirname "$0")/.." && ../../node_modules/.bin/esbuild outils/controle_fille_pluie_ac.ts --bundle --platform=node --format=cjs --loader:.json=json --loader:.png=empty --loader:.jpg=empty --banner:js="$(cat outils/banniere_doc.js)" --outfile=/var/folders/0l/q1stv6sj5x9chr2pgpg269l00000gp/T//cc-fille-pluie-ac.cjs --log-level=error && node --no-deprecation /var/folders/0l/q1stv6sj5x9chr2pgpg269l00000gp/T//cc-fille-pluie-ac.cjs "$@"
