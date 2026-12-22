// Écrit out/t4/cb01/fx.json (images de l'aberration chromatique et du glitch) à partir de l'horloge de cb01. Usage : node outils/cb01_fx.mjs
import {execFileSync} from "node:child_process";
import {writeFileSync, mkdirSync} from "node:fs";
import {build} from "esbuild";
const r = await build({entryPoints: ["outils/cb01_fx_entree.ts"], bundle: true, platform: "node", format: "cjs", write: false, loader: {".json": "json"}});
const sortie = execFileSync("node", ["-e", r.outputFiles[0].text], {encoding: "utf8"});
mkdirSync("out/t4/cb01", {recursive: true});
writeFileSync("out/t4/cb01/fx.json", sortie);
console.log(sortie.trim());
