// Liste des plans de « La main vide » (a54) : outils/assembler_a54.sh (planche finale) et réglage des sous-titres.
import {PLANS_DEBUT} from "../src/t4/MainVideDebut";
import {PLANS_TIRAGE} from "../src/t4/MainVideTirage";
import {PLANS_COMBAT} from "../src/t4/MainVideBCombat";
import {PLANS_FIN} from "../src/t4/MainVideBFin";
import {caler60} from "../src/t4/Fluide60";
const P = caler60([...PLANS_COMBAT, ...PLANS_FIN, ...PLANS_DEBUT, ...PLANS_TIRAGE].sort((a, b) => a.t - b.t));
console.log(JSON.stringify(P.map((p: any) => ({n: p.n, t: +p.t.toFixed(4), st: p.st, fov: typeof p.fov === "number" ? p.fov : undefined, flou: p.ecl?.flouFond}))));
