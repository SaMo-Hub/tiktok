// Planche de contrôle d'un épisode : un seul bundle Remotion, une image par plan (au milieu du plan)
// ou une image toutes les N secondes, assemblées en grille par ffmpeg (filtre tile).
//
// Usage (depuis remotion/) :
//   node scripts/planche.mjs <Composition> <sortie.png> [--toutes 2] [--colonnes 6] [--largeur 270]
//   node scripts/planche.mjs <Composition> <sortie.png> --secondes 0.5,10,30.2   (images précises, une par fichier)
// Sans --toutes ni --secondes : une image par plan, lue dans defaultProps.plans de la composition
// ([{debut, nom}], exporté par l'épisode). La légende (numéro, temps, nom du plan) va dans <sortie>.txt.
// Avec --secondes, chaque image est écrite à part : <sortie sans .png>-<s>.png (images de contrôle à relire).
import {bundle} from "@remotion/bundler";
import {openBrowser, renderStill, selectComposition} from "@remotion/renderer";
import {execFileSync} from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const args = process.argv.slice(2);
const opt = (nom, def) => {
  const i = args.indexOf(`--${nom}`);
  return i >= 0 ? args[i + 1] : def;
};
const [compId, sortie] = args;
if (!compId || !sortie) {
  console.error("usage : node scripts/planche.mjs <Composition> <sortie.png> [--toutes 2] [--secondes a,b] [--colonnes 6] [--largeur 270]");
  process.exit(1);
}
const CHROME = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const colonnes = Number(opt("colonnes", 6));
const largeur = Number(opt("largeur", 270));

const racine = process.cwd();
console.log("bundle…");
const serveUrl = await bundle({
  entryPoint: path.join(racine, process.env.ENTREE ?? "src/index.ts"), // ENTREE : autre point d'entrée (rendu isolé)
  publicDir: path.join(racine, "public"),
  webpackOverride: (c) => c,
});
const browser = await openBrowser("chrome", {browserExecutable: CHROME});
const composition = await selectComposition({serveUrl, id: compId, puppeteerInstance: browser, browserExecutable: CHROME});
const fps = composition.fps;
const derniere = composition.durationInFrames - 1;

let poses; // [{frame, legende}]
const secondes = opt("secondes", null);
const toutes = opt("toutes", null);
if (secondes) {
  poses = secondes.split(",").map((s) => ({s: Number(s), frame: Math.min(derniere, Math.round(Number(s) * fps)), legende: `${s} s`}));
} else if (toutes) {
  const pas = Number(toutes);
  poses = [];
  for (let s = 0.5; s * fps <= derniere; s += pas) poses.push({frame: Math.round(s * fps), legende: `${s.toFixed(1)} s`});
} else {
  const plans = composition.props?.plans;
  if (!plans?.length) throw new Error("Pas de defaultProps.plans dans la composition : utiliser --toutes ou --secondes");
  const fin = composition.durationInFrames / fps;
  poses = plans.map((p, i) => {
    const d = (i + 1 < plans.length ? plans[i + 1].debut : fin) - p.debut;
    const s = p.debut + Math.min(d * 0.55, d - 0.1);
    return {frame: Math.min(derniere, Math.round(s * fps)), legende: `${String(i + 1).padStart(2, "0")} · ${p.debut.toFixed(2)} s · ${p.nom}`};
  });
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "planche-"));
for (const [i, p] of poses.entries()) {
  const out = secondes ? sortie.replace(/\.png$/, "") + `-${p.s}.png` : path.join(tmp, `${String(i).padStart(3, "0")}.jpg`);
  await renderStill({
    composition,
    serveUrl,
    output: out,
    frame: p.frame,
    puppeteerInstance: browser,
    browserExecutable: CHROME,
    imageFormat: secondes ? "png" : "jpeg",
    ...(secondes ? {} : {jpegQuality: 85}),
  });
  process.stdout.write(`  ${p.legende}\n`);
}
await browser.close({silent: true});

if (!secondes) {
  const lignes = Math.ceil(poses.length / colonnes);
  execFileSync("ffmpeg", [
    "-y", "-v", "error", "-i", path.join(tmp, "%03d.jpg"),
    "-vf", `scale=${largeur}:-1,tile=${colonnes}x${lignes}:padding=10:margin=10:color=0x10131C`,
    "-frames:v", "1", sortie,
  ]);
  fs.writeFileSync(sortie.replace(/\.png$/, ".txt"), poses.map((p) => p.legende).join("\n") + "\n");
  console.log(`planche : ${sortie} (${poses.length} images, ${colonnes}×${lignes})`);
}
fs.rmSync(tmp, {recursive: true, force: true});
