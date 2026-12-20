import {PLANS_FOUDRE, FIN_FOUDRE} from "../src/t4/Foudre";
console.log(PLANS_FOUDRE.map((p, i) => `${p.n}:${p.t.toFixed(2)}-${(PLANS_FOUDRE[i + 1]?.t ?? FIN_FOUDRE).toFixed(2)}`).join("  "));
