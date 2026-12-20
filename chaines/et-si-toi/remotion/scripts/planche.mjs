// Planche-contact : une image au milieu de chaque scène (ou aux instants donnés).
// Usage (depuis remotion/) : node scripts/planche.mjs <composition> <words.json> <dossier sortie> [s01,s02…|t=1.2,3.4]
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";

const [id, wordsPath, outDir, filtre] = process.argv.slice(2);
const timings = JSON.parse(fs.readFileSync(wordsPath, "utf8"));
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
fs.mkdirSync(outDir, { recursive: true });

let instants;
if (filtre?.startsWith("t=")) instants = filtre.slice(2).split(",").map((t) => ({ nom: `t${t}`, t: Number(t) }));
else {
  const ids = filtre ? filtre.split(",") : null;
  instants = timings.scenes.filter((s) => !ids || ids.includes(s.id)).map((s) => ({ nom: s.id, t: (s.start + s.end) / 2 }));
}

const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const browser = await openBrowser("chrome", { browserExecutable: CHROME, chromeMode: "chrome-for-testing" });
const composition = await selectComposition({ serveUrl, id, puppeteerInstance: browser, browserExecutable: CHROME, chromeMode: "chrome-for-testing" });
for (const { nom, t } of instants) {
  const frame = Math.min(composition.durationInFrames - 1, Math.round(t * composition.fps));
  await renderStill({
    composition, serveUrl, frame, output: path.join(outDir, `${nom}.jpg`), imageFormat: "jpeg", jpegQuality: 70,
    puppeteerInstance: browser, scale: 0.4, browserExecutable: CHROME, chromeMode: "chrome-for-testing",
  });
  console.log(nom, frame);
}
await browser.close({ silent: true });
