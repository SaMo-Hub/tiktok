#!/bin/bash
# Liste des plans du film a53 (partie $1, défaut 1) : esbuild avec document factice. Usage : outils/liste_plans_film.sh 1
cd "$(dirname "$0")/.." && P=${1:-1}
cat > /tmp/lp-film-$P.ts <<EOT
import {PLANS_FLAMME_FILM as PL, FIN_FLAMME_FILM as FIN} from "/Users/smoricet/Documents/PERSO/Tiktok/essais/style-roblox/src/t4/FlammeBlancheFilm";
console.log(PL.map((p, i) => \`\${p.n}:\${p.t.toFixed(2)}-\${(PL[i + 1]?.t ?? FIN).toFixed(2)}\`).join("  "));
console.log(\`\${PL.length} plans, durée \${FIN.toFixed(2)}\`);
EOT
../../node_modules/.bin/esbuild /tmp/lp-film-$P.ts --bundle --platform=node --format=cjs --loader:.json=json --loader:.png=empty --banner:js="$(cat outils/banniere_doc.js)" --outfile=/tmp/lp-film-$P.cjs --log-level=error && node /tmp/lp-film-$P.cjs
