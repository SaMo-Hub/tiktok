#!/bin/bash
# Liste JSON des plans de « Le jour et la nuit » p1 : [{n, t, fin}] (sans rendu).
cd "$(dirname "$0")/.." || exit 1
T=outils/_plans_jn_tmp.ts
cat > $T <<'E'
import {PLANS_1} from "../src/t4/JourNuitPlans1";import {PLANS_2} from "../src/t4/JourNuitPlans2";import {FIN} from "../src/t4/JourNuitCommun";
const P = [...PLANS_1, ...PLANS_2];
console.log(JSON.stringify(P.map((p, i) => ({n: p.n, t: p.t, fin: Math.min(p.fin ?? 1e9, i + 1 < P.length ? P[i + 1].t : FIN)}))));
E
O=$(mktemp -t cc-jnp).cjs
../../node_modules/.bin/esbuild $T --bundle --platform=node --format=cjs --loader:.json=json --loader:.png=empty --loader:.jpg=empty --banner:js="$(cat outils/banniere_doc.js outils/banniere_jn.js)" --outfile=$O --log-level=error && node --no-deprecation $O
rm -f $T $O
