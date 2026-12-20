// Contrôle automatique a26 v4 : distances entre centres de TOUS les personnages présents (2,6 ; 3,2 entre Milo et Côme au contact),
// Côme et le mur, la mère et sa chaise. Usage : outils/controle_distance_finale.sh
import {controleFinale} from "../src/t4/Finale";
const r = controleFinale();
console.log(`marge minimale ${r.min.toFixed(2)} : ${r.quand}`);
console.log(r.bad.length ? `${r.bad.length} images en défaut :\n` + r.bad.slice(0, 40).join("\n") : "aucune image en défaut");
process.exit(r.bad.length ? 1 : 0);
