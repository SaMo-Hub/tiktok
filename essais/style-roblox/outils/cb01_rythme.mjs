// Durée des plans de cb01 (médiane, quartiles, plans trop longs ou trop courts) et plans décalés par l'horloge. Usage : node outils/cb01_rythme.mjs
import {execFileSync} from "node:child_process";
import {build} from "esbuild";
const r = await build({entryPoints: ["outils/cb01_rythme_entree.ts"], bundle: true, platform: "node", format: "cjs", write: false, loader: {".json": "json"}});
const o = JSON.parse(execFileSync("node", ["-e", r.outputFiles[0].text], {encoding: "utf8"}));
const d = o.plans.map((p) => p.d).sort((a, b) => a - b), q = (k) => d[Math.min(d.length - 1, Math.floor(k * d.length))];
if (process.argv[2] === "json") {console.log(JSON.stringify(o)); process.exit(0);}
console.log(`plans ${d.length} · médiane ${q(0.5).toFixed(2)} s · p25 ${q(0.25).toFixed(2)} · p75 ${q(0.75).toFixed(2)} · p90 ${q(0.9).toFixed(2)} · max ${d[d.length - 1].toFixed(2)} · min ${d[0].toFixed(2)}`);
console.log("alertes (plans décalés) :", o.alertes.join(" ; ") || "aucune");
console.log("> 1,3 s :", o.plans.filter((p) => p.d > 1.3).map((p) => `${p.n} ${p.d}`).join(", ") || "aucun");
console.log("< 0,35 s :", o.plans.filter((p) => p.d < 0.35).map((p) => `${p.n} ${p.d}`).join(", ") || "aucun");
if (process.argv[2] === "tout") console.log(o.plans.map((p) => `${p.n}@${p.t}/${p.d}`).join("  "));
