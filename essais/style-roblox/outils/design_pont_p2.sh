#!/bin/bash
# Contrôle chiffré de « Le pont d'une seule fois » p2 : compile outils/design_pont_p2.ts (esbuild, document factice) puis l'exécute.
# Usage : bash outils/design_pont_p2.sh [--plans 7a,8a] [--detail]
cd "$(dirname "$0")/.." && ../../node_modules/.bin/esbuild outils/design_pont_p2.ts --bundle --platform=node --format=cjs --loader:.json=json --loader:.png=empty --loader:.jpg=empty --banner:js="$(cat outils/banniere_doc.js)" --outfile=/tmp/claude-502/design-pont-p2.cjs --log-level=error && node /tmp/claude-502/design-pont-p2.cjs "$@"
