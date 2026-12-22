// Extrait animé du style « lumière douce » (22/12/2026) : le visage. États numériques fondus entre eux, clignements, regard, bouche sur la voix.
import {BOUCHES, Bouche, melerBouche} from "./EssaiDouxBouches";
import {TROIS_B, Yeux, HOSTILES} from "./EssaiDouxYeux";
import type {Visage} from "./EssaiDouxTroupe";
import {cl, lerp, pas01} from "./EssaiDouxAnimeCorps";
import {ressortT} from "./Anim4";

type T4 = [number, number, number, number];
/** Six formes de bouche pour une humeur ; `fermee` sert aussi de repos. */
type Jeu = Record<"fermee" | "entr" | "A" | "O", Bouche>;
export type Etat = {y: Record<string, number>; trait: T4; trait2?: T4; oeilDy?: number; joues?: number; bouche: Jeu; /** bouche de repos si elle n'est pas `fermee` */ repos?: Bouche};
const DEF: Record<string, number> = {ferme: 0, ouvre: 0, colere: 0, bas: 0, triste: 0, r: 1, pli: 1, epais: 1, pente: 0, large: 1, cils: 0};
const mel = (a: number, b: number, k: number) => a + (b - a) * k;
const plein = (e: Etat, base: Record<string, number>) => ({y: {...DEF, ...base, ...e.y}, trait: e.trait, trait2: e.trait2 ?? e.trait, dy: e.oeilDy ?? 0, joues: e.joues ?? 1, B: e.bouche, R: e.repos ?? e.bouche.fermee});
export type Viseme = [number, number, "entr" | "A" | "O" | "M", number]; // début, fin, forme (M = lèvres jointes), force
export type Jeu3 = {
	/** suite d'expressions : [instant, état, durée] ; yeux et sourcils d'abord, bouche 2 images après */ etats: [number, Etat, number?][];
	/** regard des yeux : [instant, [x, y]] (saccades de 0,06 s) */ regard: [number, [number, number]][];
	clins?: number[]; parole?: Viseme[]; /** énergie de la voix 0-1 */ voix?: (t: number) => number; dyBouche?: number; /** larmes, taille de la toile, etc. */ plus?: Partial<Visage>;
};
const clin = (t: number, L: number[] = []) => {let m = 0; for (const c of L) {const u = t - c; if (u > -0.06 && u < 0.16) m = Math.max(m, u < 0 ? pas01(-0.06, 0, u) : u < 0.035 ? 1 : 1 - pas01(0.035, 0.16, u));} return m;};
export const visageA = (qui: string, base: Yeux, t: number, J: Jeu3): Partial<Visage> => {
	const {genre: _g, forme: _f, ...yb} = base as unknown as Record<string, number>; void _g; void _f;
	let e = plein(J.etats[0][1], yb), bA: Jeu = e.B, rep = e.R;
	for (let i = 1; i < J.etats.length; i++) {
		const [t0, s, d = 0.16] = J.etats[i]; if (t < t0) break;
		const n = plein(s, yb), k = d < 0.02 ? 1 : ressortT(t - t0, 0.42 / d, 0.62), kb = d < 0.02 ? 1 : cl(ressortT(t - t0 - 0.05, 0.42 / d, 0.7), 0, 1.06), y: Record<string, number> = {}; for (const q of Object.keys(DEF)) y[q] = mel(e.y[q], n.y[q], k);
		const tr = (a: T4, b: T4) => a.map((x, j) => mel(x, b[j], k)) as T4;
		const mB = (a: Jeu, b: Jeu): Jeu => ({fermee: melerBouche(a.fermee, b.fermee, kb), entr: melerBouche(a.entr, b.entr, kb), A: melerBouche(a.A, b.A, kb), O: melerBouche(a.O, b.O, kb)});
		e = {y, trait: tr(e.trait, n.trait), trait2: tr(e.trait2, n.trait2), dy: mel(e.dy, n.dy, k), joues: Math.max(0, mel(e.joues, n.joues, k)), B: n.B, R: n.R}; bA = mB(bA, n.B); rep = melerBouche(rep, n.R, kb);
	}
	const c = clin(t, J.clins), y = {...e.y, ferme: Math.max(cl(e.y.ferme, 0, 1), c), pli: cl(e.y.pli), ouvre: e.y.ouvre * (1 - c), colere: e.y.colere * (1 - c * 0.8), triste: e.y.triste * (1 - c * 0.8)};
	let r: [number, number] = J.regard[0][1]; for (let i = 1; i < J.regard.length && t >= J.regard[i][0]; i++) {const k = pas01(0, 0.075, t - J.regard[i][0]), b = J.regard[i][1]; r = [mel(r[0], b[0], k), mel(r[1], b[1], k)];}
	r = [r[0] + 0.03 * Math.sin(t * 5.1) * Math.sin(t * 1.7), r[1] + 0.02 * Math.sin(t * 4.3 + 1)];
	// bouche : repos de l'humeur, puis chaque voyelle prend sa forme, ouverte selon l'énergie de la voix ; coins et dents gardent l'humeur
	let b = rep; const en = J.voix ? J.voix(t) : 1;
	const P = J.parole ?? [], parle = P.reduce((m, [a, z]) => Math.max(m, pas01(a - 0.09, a - 0.02, t) * (1 - pas01(z + 0.03, z + 0.13, t))), 0);
	if (parle > 0) {b = melerBouche(b, bA.fermee, parle); for (const [a, z, f, k] of P) {const w = pas01(a - 0.05, a + 0.025, t) * (1 - pas01(z - 0.02, z + 0.06, t)); if (w > 0) b = f === "M" ? melerBouche(b, bA.fermee, w) : melerBouche(b, bA[f], cl(w * k * lerp(0.62, 1.08, en), 0, 1.1));}}
	b = {...b, dy: (b.dy ?? 0) + (J.dyBouche ?? 0) * cl((b.bas - b.haut) / 90)};
	// un ressort peut dépasser : jamais de bouche retournée, ni de langue ou de dents négatives
	b = {...b, bas: Math.max(b.haut, b.bas), langue: cl(b.langue ?? 0), serre: cl(b.serre ?? 0), dh: Math.max(0, b.dh ?? 0), db: Math.max(0, b.db ?? 0)};
	const n4 = (x: number) => Math.round(x * 1000) / 1000, nb = Object.fromEntries(Object.entries(b).map(([k, v]) => [k, n4(v as number)])) as unknown as Bouche;
	return {anime: qui, yeux: {...base, ...Object.fromEntries(Object.entries(y).map(([k, v]) => [k, n4(k === "cils" ? Math.round(v) : v)]))} as Yeux, trait: e.trait.map(n4) as T4, trait2: e.trait2.map(n4) as T4, oeilDy: n4(e.dy), joues: n4(e.joues), regard: r.map(n4) as [number, number], bouche: nb, ...J.plus};
};

// ---------------------------------------------------------------- états de Naël (planche EXPR_N, mêmes réglages, tous continus)
const S = (b: Bouche, x: Partial<Bouche>): Bouche => ({...b, ...x});
export const N = {
	joie: {y: {ouvre: 0.22, bas: 0.26, r: 1.04}, trait: [-222, -4, 23, 34], joues: 1.8, bouche: BOUCHES.joie, repos: BOUCHES.joie.entr} as Etat,
	fier: {y: {ouvre: 0.1, bas: 0.36, r: 1.02}, trait: [-236, -10, 24, 40], trait2: [-206, 6, 24, 28], joues: 1.8, bouche: BOUCHES.joie, repos: BOUCHES.joie.fermee} as Etat,
	doute: {y: {ouvre: 0.12, bas: 0.02, triste: 0.36, r: 0.98}, trait: [-196, -74, 23, 4], oeilDy: 6, joues: 1.1, bouche: BOUCHES.triste, repos: S(BOUCHES.neutre.fermee, {w: 74, coin: -12, haut: -4, bas: -4})} as Etat,
	peine: {y: {triste: 0.6, ferme: 0.12, bas: 0.05, r: 1.02}, trait: [-176, -88, 24, -6], oeilDy: 12, joues: 0.9, bouche: BOUCHES.triste, repos: BOUCHES.triste.fermee} as Etat,
	malin: {y: {ferme: 0.2, bas: 0.32, r: 0.94, epais: 1.15}, trait: [-160, 34, 27, 8], trait2: [-222, -2, 25, 36], joues: 1.5, bouche: BOUCHES.joie, repos: S(BOUCHES.joie.fermee, {w: 112, coin: 26, haut: 28, bas: 28, biais: 26})} as Etat,
	effort: {y: {colere: 0.62, bas: 0.36, r: 0.86, epais: 1.25, pli: 0.3}, trait: [-172, 92, 33, 6], oeilDy: 10, joues: 2, bouche: BOUCHES.colere, repos: {w: 150, coin: -30, haut: -50, bas: 40, fh: 0.92, fb: 0.62, serre: 1}} as Etat,
	panique: {y: {ouvre: 0.95, bas: -0.34, r: 0.62, pli: 0.6}, trait: [-250, -34, 24, 44], oeilDy: 18, joues: 1, bouche: BOUCHES.choc, repos: BOUCHES.choc.entr} as Etat,
	choc: {y: {ouvre: 1.15, bas: -0.42, r: 0.5, pli: 0.5}, trait: [-250, -30, 24, 44], oeilDy: 26, joues: 0.4, bouche: BOUCHES.choc, repos: BOUCHES.choc.A} as Etat,
};
// ---------------------------------------------------------------- états du Dresseur : calme, jamais une bouche de clown
const RUSE: Bouche = {w: 112, coin: 12, haut: 26, bas: 26, fh: 0.45, fb: 0.45, biais: 34, trait: 1.1};
const parleD: Jeu = {fermee: RUSE, entr: {w: 108, coin: 8, haut: -14, bas: 34, fh: 0.6, fb: 0.7, dh: 26, biais: 24, trait: 1.05}, A: {w: 112, coin: 4, haut: -34, bas: 92, fh: 0.75, fb: 0.88, dh: 32, langue: 0.7, biais: 18, trait: 1.05}, O: {w: 60, coin: 0, haut: -40, bas: 58, fh: 1, fb: 1, dh: 12, langue: 0.4, biais: 6, trait: 1.05}};
export const D = {
	calme: {y: {}, trait: [-160, 40, 27, 8], joues: 0.12, bouche: parleD} as Etat,
	dedain: {y: {ferme: 0.36, colere: 0.24, bas: 0.2, r: 0.82}, trait: [-140, 30, 28, 8], trait2: [-190, 10, 28, 30], joues: 0.12, bouche: parleD, repos: S(BOUCHES.mefiant.fermee, {w: 96})} as Etat,
	menace: {y: {colere: 0.62, ferme: 0.06, bas: 0.3, r: 0.72, epais: 1.3, pli: 0.4}, trait: [-146, 84, 36, 2], joues: 0.12, bouche: parleD, repos: S(BOUCHES.colere.fermee, {w: 104, coin: -14, haut: -8, bas: -8})} as Etat,
	fixe: {y: {colere: 0.2, ferme: 0, bas: -0.2, ouvre: 0.7, r: 0.6, pente: 6, epais: 1.2}, trait: [-196, 44, 32, 20], joues: 0.12, bouche: parleD, repos: {w: 88, coin: -5, haut: -2, bas: -2, fh: 0.45, fb: 0.45, trait: 1.1}} as Etat,
	sourire: {y: {colere: 0.4, ferme: 0.3, bas: 0.4, r: 0.8, epais: 1.2}, trait: [-140, 44, 29, 8], trait2: [-176, 24, 29, 22], joues: 0.12, bouche: parleD, repos: {w: 146, coin: 30, haut: 36, bas: 36, fh: 0.4, fb: 0.4, biais: 34, trait: 1.2}} as Etat,
};
// ---------------------------------------------------------------- la dame et l'homme massif (ils ne parlent pas)
export const F = {
	dame: {y: {}, trait: [-198, -2, 18, 30], joues: 0.7, bouche: BOUCHES.neutre, repos: {...BOUCHES.neutre.fermee, w: 84, coin: 18, haut: 18, bas: 18, trait: 1.15}} as Etat,
	dameChoc: {y: {ouvre: 0.7, bas: -0.3, r: 0.6, pli: 0.6}, trait: [-244, -34, 20, 42], oeilDy: 14, joues: 0.4, bouche: BOUCHES.choc, repos: {...BOUCHES.choc.O, w: 58, haut: -46, bas: 60}} as Etat,
	brute: {y: {}, trait: [-150, 52, 46, 2], joues: 0.3, bouche: BOUCHES.colere, repos: BOUCHES.colere.entr} as Etat,
	bruteInquiet: {y: {colere: 0.05, triste: 0.4, bas: -0.22, ouvre: 0.6, r: 0.6}, trait: [-196, -40, 44, 14], oeilDy: 8, joues: 0.3, bouche: BOUCHES.choc, repos: BOUCHES.choc.entr} as Etat,
};
export const YN = TROIS_B, YD = HOSTILES.deux, YB = HOSTILES.brute, YDAME: Yeux = {genre: "propre", forme: 3, large: 1.12, ouvre: -0.35, r: 0.9, pente: 9, cils: 3};
