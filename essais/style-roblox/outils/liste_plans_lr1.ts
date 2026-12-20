import {PLANS_LR1, FIN_LR1} from "../src/t4/LameRougeP1";
console.log(JSON.stringify(PLANS_LR1.map((p, i) => ({n: p.n, t: p.t, fin: PLANS_LR1[i + 1]?.t ?? FIN_LR1}))));
