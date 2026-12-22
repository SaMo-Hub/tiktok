// Images fixes en série (un seul bundle, un seul Chrome) pour « La fille qui arrête la pluie », style contour.
// Usage : node outils/images_v16_ac.mjs <travaux.json> [--bundle=<dossier>]
// travaux.json : {entree, taches: [{comp, frame, sortie, props?, scale?}]}. Le bundle est gardé dans <dossier> s'il existe déjà.
import {bundle} from "@remotion/bundler";
import {openBrowser, renderStill, selectComposition} from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";

const travaux = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const dos = (process.argv.find((a) => a.startsWith("--bundle=")) ?? "").slice(9);
const racine = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const serveUrl = dos && fs.existsSync(path.join(dos, "index.html")) ? dos
	: await bundle({entryPoint: path.join(racine, travaux.entree), rootDir: racine, publicDir: path.join(racine, "public"), ...(dos ? {outDir: dos} : {})});
const chrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const commun = {browserExecutable: chrome, chromiumOptions: {gl: "angle"}, timeoutInMilliseconds: 180000};
const puppeteerInstance = await openBrowser("chrome", commun);
try {
	for (const x of travaux.taches) {
		const inputProps = x.props ?? {};
		const composition = await selectComposition({serveUrl, id: x.comp, inputProps, puppeteerInstance, ...commun});
		const t0 = Date.now();
		const fmt = x.sortie.endsWith(".png") ? "png" : "jpeg";
		await renderStill({serveUrl, composition, inputProps, frame: x.frame, output: path.resolve(racine, x.sortie), imageFormat: fmt, ...(fmt === "jpeg" ? {jpegQuality: 92} : {}), scale: x.scale ?? 1, overwrite: true, puppeteerInstance, ...commun});
		console.log(x.sortie, `${((Date.now() - t0) / 1000).toFixed(1)} s`);
	}
} finally {
	await puppeteerInstance.close({silent: true});
}
