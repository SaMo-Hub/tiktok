import {ALERTES, JALONS, MT, T_FIN} from "../src/t4/CostardHorloge";
console.log(JSON.stringify({t0: Math.max(0, MT[0].debut - 0.03), alertes: ALERTES, plans: JALONS.map((j, i) => ({n: j.n, t: +j.t.toFixed(3), d: +((i + 1 < JALONS.length ? JALONS[i + 1].t : T_FIN) - j.t).toFixed(3)}))}));
