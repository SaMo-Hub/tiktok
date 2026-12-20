// Liste des plans de « La finale » (a26) avec leurs instants : outils/liste_plans_finale.sh
import {PLANS_FINALE, FIN_FINALE} from "../src/t4/Finale";
console.log(PLANS_FINALE.map((p, i) => `${p.n}:${p.t.toFixed(2)}-${(PLANS_FINALE[i + 1]?.t ?? FIN_FINALE).toFixed(2)}`).join("  "));
