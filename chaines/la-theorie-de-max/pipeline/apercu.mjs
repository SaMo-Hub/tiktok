// Aperçu rapide : rend des images fixes d'une composition à des temps donnés (secondes) et les assemble en planche.
// Usage (depuis la-theorie-de-max/, hors sandbox) :
//   node pipeline/apercu.mjs <Composition> <sortie.png> <t1> <t2> ... [--colonnes 3] [--largeur 640]
// Les temps sont en secondes de la composition (pour Crush / Crush-V : secondes absolues de la voix).
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import {mkdtempSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';

const args = process.argv.slice(2);
const opt = (k, d) => {
	const i = args.indexOf(k);
	if (i < 0) return d;
	const v = args[i + 1];
	args.splice(i, 2);
	return v;
};
const colonnes = Number(opt('--colonnes', 3));
const largeur = Number(opt('--largeur', 640));
const [id, sortie, ...temps] = args;
const racine = path.resolve('remotion');
const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const serveUrl = await bundle({entryPoint: path.join(racine, 'src/index.ts'), publicDir: path.join(racine, 'public')});
const composition = await selectComposition({serveUrl, id, browserExecutable: chrome, chromiumOptions: {gl: 'angle'}});
const dir = mkdtempSync(path.join(tmpdir(), 'apercu-'));
const fichiers = [];
for (const [i, t] of temps.entries()) {
	const f = path.join(dir, `${String(i).padStart(3, '0')}.png`);
	const frame = Math.min(composition.durationInFrames - 1, Math.round(Number(t) * composition.fps));
	await renderStill({composition, serveUrl, output: f, frame, browserExecutable: chrome, chromiumOptions: {gl: 'angle'}, scale: largeur / composition.width});
	fichiers.push(f);
	process.stdout.write(`${t} `);
}
const lignes = Math.ceil(fichiers.length / colonnes);
execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...fichiers.flatMap((f) => ['-i', f]), '-filter_complex',
	`${fichiers.map((_, i) => `[${i}:v]`).join('')}xstack=inputs=${fichiers.length}:layout=${fichiers.map((_, i) => `${(i % colonnes) ? Array.from({length: i % colonnes}, () => 'w0').join('+') : '0'}_${Math.floor(i / colonnes) ? Array.from({length: Math.floor(i / colonnes)}, () => 'h0').join('+') : '0'}`).join('|')}:fill=black`,
	sortie]);
rmSync(dir, {recursive: true});
console.log(`\n${sortie} (${fichiers.length} images, ${lignes} lignes)`);
