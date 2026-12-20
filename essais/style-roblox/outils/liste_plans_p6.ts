// Liste des plans de a27 avec leurs instants : outils/liste_plans_p6.sh
import {PLANS_P6, FIN_P6} from "../src/t4/FlammeP6";
console.log(PLANS_P6.map((p, i) => `${p.n}:${p.t.toFixed(2)}-${(PLANS_P6[i + 1]?.t ?? FIN_P6).toFixed(2)}`).join("  "));
console.log(`${PLANS_P6.length} plans, durée ${FIN_P6.toFixed(2)}`);
