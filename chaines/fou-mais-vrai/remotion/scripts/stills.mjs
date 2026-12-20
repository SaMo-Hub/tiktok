// Planche de contrôle : une image au milieu de chaque plan, un seul bundle.
// Usage : node scripts/stills.mjs <compositionId> <dossier de sortie>   (FRAMES=12,40,90 pour des images précises)
// La composition expose la liste des images dans ses defaultProps (`stills`).
// CHROME=<chemin> pour utiliser un autre navigateur (cf. CLAUDE.md).
import { bundle } from '@remotion/bundler';
import { openBrowser, renderStill, selectComposition } from '@remotion/renderer';
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

const [id, out] = process.argv.slice(2);
const browserExecutable = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
// GL=angle pour les scènes Three.js (sinon la 3D sort noire)
const chromiumOptions = process.env.GL ? { gl: process.env.GL } : {};
const port = process.env.PORT ? Number(process.env.PORT) : null;
mkdirSync(out, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
// Un seul navigateur pour toute la planche, ouvert avec réessais (Mac chargé : lancement de Chrome parfois > 25 s)
const retry = async (fn, n = 4) => { for (let k = 1; ; k++) { try { return await fn(); } catch (e) { if (k >= n) throw e; console.log(`réessai ${k} : ${String(e.message).slice(0, 80)}`); await new Promise((r) => setTimeout(r, 5000)); } } };
const puppeteerInstance = await retry(() => openBrowser('chrome', { browserExecutable, chromiumOptions }));
const composition = await retry(() => selectComposition({ serveUrl, id, browserExecutable, chromiumOptions, port, puppeteerInstance }));
// FRAMES=12,40,90 : images choisies au lieu de la liste de la composition
const stills = process.env.FRAMES ? process.env.FRAMES.split(',').map((n) => ({ id: `f${n}`, frame: Number(n) })) : composition.props.stills;
const files = [];
for (const [i, s] of stills.entries()) {
  const file = path.join(out, `${String(i + 1).padStart(2, '0')}-${s.id}.png`);
  await retry(() => renderStill({ serveUrl, composition, frame: s.frame, output: file, browserExecutable, chromiumOptions, port, puppeteerInstance, overwrite: true, scale: Number(process.env.SCALE || 1) }));
  files.push(file);
  console.log(`${s.id} (image ${s.frame})`);
}
// Planche 6 colonnes en 1/4 de résolution
execFileSync('ffmpeg', [
  '-y', '-loglevel', 'error',
  ...files.flatMap((f) => ['-i', f]),
  '-filter_complex',
  files.map((_, i) => `[${i}:v]scale=270:480[v${i}]`).join(';') + ';' +
    files.map((_, i) => `[v${i}]`).join('') + `xstack=inputs=${files.length}:layout=` +
    files.map((_, i) => `${(i % 6) * 270}_${Math.floor(i / 6) * 480}`).join('|') + ':fill=black',
  path.join(out, 'planche.png'),
]);
console.log(path.join(out, 'planche.png'));
await puppeteerInstance.close({ silent: true });
