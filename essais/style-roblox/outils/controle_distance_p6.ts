// Contrôle automatique a27 : distances entre centres de tous les personnages présents dans le plan qui filme (2,6) : outils/controle_distance_p6.sh
import {controleP6} from "../src/t4/FlammeP6";
const r = controleP6();
console.log(`marge minimale ${r.min.toFixed(2)} : ${r.quand}`);
console.log(r.bad.length ? `${r.bad.length} défauts :\n` + r.bad.slice(0, 40).join("\n") : "aucune image en défaut");
process.exit(r.bad.length ? 1 : 0);
