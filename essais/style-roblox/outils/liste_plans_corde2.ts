// Liste des plans de la p2 de « La corde de lettres » : n, début, fin, durée (JSON si l'argument est "json")
import {PLANS_CORDE_P2, T_FIGE_CORDE2, DUREE_CORDE_P2} from "../src/t4/CordeP2";
const L = PLANS_CORDE_P2.map((p, i) => ({n: p.n, t0: p.t, t1: PLANS_CORDE_P2[i + 1]?.t ?? T_FIGE_CORDE2}));
if (process.argv[2] === "json") console.log(JSON.stringify(L));
else {console.log(L.map((p) => `${p.n}:${p.t0.toFixed(2)}-${p.t1.toFixed(2)}(${(p.t1 - p.t0).toFixed(2)})`).join(" ")); console.log(`${L.length} plans, durée ${DUREE_CORDE_P2.toFixed(3)} s = ${Math.round(DUREE_CORDE_P2 * 30)} images`);}
process.exit(0);
