// Gestes de « Costard blanc » cb01 v2 (21/12/2026, retour de Sacha : « les persos ne sont presque pas animés »).
// Chaque réplique est chorégraphiée : celui qui parle enchaîne un geste tous les ~3 mots (main ouverte, montre, haussement, pointe, bras croisés,
// mains sur les hanches, se penche, recule, hochement, tête sur le côté) ; ceux qui écoutent réagissent du corps (recul, épaules qui tombent,
// se raidit, croise les bras). Tout est fonction du temps ABSOLU de la voix (jamais d'un seuil sur un angle) : un geste est une enveloppe
// (montée 0,09 s, tenue 0,12 s, descente 0,35 s) qui fond la pose de base vers une pose cible ; deux gestes qui se suivent se recouvrent
// sans saut. Poses cibles absolues (angles de `Angles4`, + = vers l'extérieur pour `écarter` des deux bras).
// Plan serré (caméra qui ne montre que tête et épaules) : seuls cou, taille et épaules bougent (aucun bras devant le visage).
import type {Angles4} from "./Perso4";
import {Partie, mix} from "./Anim4";
import {pose} from "./Poses4";
import {LG, MT} from "./CostardHorloge";

export type Q = "dorian" | "romy" | "ines";
type Nom = keyof typeof G;
const sin = Math.sin;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lis = (k: number) => k * k * (3 - 2 * k);

/** Poses cibles du haut du corps (le bas reste celui du plan : assis, debout, marche). */
const G = {
	ouverte: {brasD: [52, 30, 46, 0, -6], brasG: [44, 26, 52, 0, -6], taille: [0, 0, -5], cou: [-4, 6, 2]},
	montre: {brasG: [78, -4, 10, 0, 0], brasD: [20, 10, 40], taille: [6, 0, -8], cou: [2, -10, 0]},
	montreD: {brasD: [78, -4, 10, 0, 0], brasG: [20, 10, 40], taille: [6, 0, 8], cou: [2, 10, 0]},
	hausse: {brasD: [22, 28, 58], brasG: [22, 28, 58], epaules: [0, 0.3, 0], cou: [0, 0, 11], taille: [2, 0, 0]},
	pointe: {brasD: [90, -6, 2, 0, 6], brasG: [12, 10, 30], taille: [3, 0, 12], cou: [-2, -12, 0]},
	croise: pose("brasCroises", 0, {sol: false}),
	hanches: {brasD: [14, 34, 104, 0, 0], brasG: [14, 34, 104, 0, 0], taille: [0, 0, 0], cou: [-4, 0, 0]},
	penche: {taille: [24, 0, 0], cou: [-14, 0, 0], brasD: [36, 16, 56], brasG: [36, 16, 56], racine: [0, 6, 0]},
	recule: {taille: [-12, 0, 0], cou: [-8, 0, 0], brasD: [30, 22, 70], brasG: [24, 20, 74], racine: [0, -10, 0]},
	hoche: {cou: [26, 0, 0], taille: [8, 0, 0]},
	tete: {cou: [0, 6, 24], taille: [0, 0, 10], brasD: [18, 14, 40], brasG: [12, 10, 30]},
	coeur: {brasD: [66, -26, 120, 0, 0], brasG: [10, 8, 20], taille: [4, 0, 0], cou: [4, 0, -6]},
	// réactions de celui qui écoute
	raidit: {taille: [-9, 0, 0], cou: [-9, 0, 0], brasD: [8, 6, 12], brasG: [8, 6, 12], epaules: [0, 0.06, 0]},
	tombe: {taille: [16, 0, 0], cou: [16, 0, 0], brasD: [2, 8, 6], brasG: [2, 8, 6], epaules: [0, -0.1, 0]},
	surpris: {brasD: [44, 20, 80], brasG: [44, 20, 80], taille: [-8, 0, 0], cou: [-10, 0, 0], racine: [0, -6, 0]},
	soupire: {taille: [10, 0, 0], cou: [12, 0, 6], epaules: [0, -0.08, 0], brasD: [6, 10, 12], brasG: [6, 10, 12]},
	fuit: {cou: [8, -34, -6], taille: [4, 0, 6], brasD: [10, 14, 30], brasG: [10, 14, 30]},
	rit: {taille: [-8, 0, 4], cou: [-16, 0, 6], brasD: [34, 22, 70], brasG: [34, 22, 70]},
} as const satisfies Record<string, Angles4>;

/** Qui fait quoi, ligne par ligne : `parle` (gestes cyclés, un par groupe de ~3 mots), `ecoute` (réaction de chacun des autres). */
type Choreo = {parle: Nom[]; ecoute: Partial<Record<Q, Nom[]>>};
const CH: Choreo[] = [
	/* 0 */ {parle: ["montre", "ouverte", "hausse", "pointe", "tete"], ecoute: {ines: ["tete", "penche", "croise"]}},
	/* 1 */ {parle: ["montre", "ouverte", "pointe", "penche"], ecoute: {dorian: ["hoche", "tete", "fuit"]}},
	/* 2 */ {parle: ["hausse", "ouverte", "tete", "hanches", "montreD"], ecoute: {ines: ["raidit", "croise"], romy: ["tete"]}},
	/* 3 */ {parle: ["coeur", "ouverte", "hausse"], ecoute: {romy: ["tete", "rit"], ines: ["raidit"]}},
	/* 4 */ {parle: ["montre", "pointe", "ouverte", "hoche"], ecoute: {ines: ["penche", "tete", "rit"]}},
	/* 5 */ {parle: ["hausse", "ouverte", "croise", "hoche"], ecoute: {romy: ["tete", "rit"]}},
	/* 6 */ {parle: ["tete", "ouverte", "penche"], ecoute: {dorian: ["fuit", "raidit"]}},
	/* 7 */ {parle: ["hausse", "ouverte", "tete"], ecoute: {romy: ["rit", "tete"]}},
	/* 8 */ {parle: ["ouverte", "montre", "pointe", "hausse", "penche", "tete"], ecoute: {ines: ["penche", "tete"], romy: ["tete", "rit"]}},
	/* 9 */ {parle: ["pointe", "hanches"], ecoute: {ines: ["penche"], romy: ["tete"]}},
	/* 10 */ {parle: ["ouverte", "pointe", "hanches", "hausse"], ecoute: {romy: ["surpris", "recule"], ines: ["penche", "rit"]}},
	/* 11 */ {parle: ["soupire"], ecoute: {dorian: ["raidit", "fuit"], ines: ["penche"]}},
	/* 12 */ {parle: ["hausse", "ouverte", "montre", "pointe"], ecoute: {romy: ["tombe", "soupire"], ines: ["penche", "rit"]}},
	/* 13 */ {parle: ["ouverte", "hausse", "tete", "coeur"], ecoute: {romy: ["tombe"], ines: ["penche", "rit"]}},
	/* 14 */ {parle: ["hausse", "montre"], ecoute: {ines: ["penche"], romy: ["tombe"]}},
	/* 15 */ {parle: ["ouverte", "pointe", "penche"], ecoute: {dorian: ["raidit", "hausse"]}},
	/* 16 */ {parle: ["ouverte", "hoche", "pointe"], ecoute: {ines: ["penche"]}},
	/* 17 */ {parle: ["montre", "ouverte", "hausse"], ecoute: {}},
	/* 18 */ {parle: ["ouverte", "penche", "tete"], ecoute: {dorian: ["tete", "hoche"]}},
	/* 19 */ {parle: ["montre", "ouverte", "hoche"], ecoute: {romy: ["hoche", "tete", "rit"]}},
	/* 20 */ {parle: ["hanches", "pointe", "tete", "penche"], ecoute: {dorian: ["hausse", "tete", "hoche"]}},
	/* 21 */ {parle: ["ouverte", "hausse", "hoche"], ecoute: {romy: ["tete", "rit"]}},
];

/** Enveloppe d'un geste commencé à `t0` : 0 avant, monte en 0,09 s, tient 0,12 s, redescend en 0,35 s. */
const env = (t: number, t0: number) => {const d = t - t0; return d <= 0 ? 0 : d < 0.09 ? lis(d / 0.09) : d < 0.21 ? 1 : d < 0.56 ? 1 - lis((d - 0.21) / 0.35) : 0;};
/** Temps de début des groupes de mots (un geste tous les ~3 mots, au moins 0,5 s d'écart) pour la ligne `i`. */
const BEATS: number[][] = LG.map((_, i) => {
	const ws = MT.filter((m) => m.ligne === i), out: number[] = [];
	ws.forEach((w, k) => {if (k % 3 === 0 && (!out.length || w.debut - out[out.length - 1] >= 0.5)) out.push(w.debut - 0.03);});
	if (ws.length && out.length === 1 && ws[ws.length - 1].fin - out[0] > 1.1) out.push((out[0] + ws[ws.length - 1].fin) / 2);
	return out;
});
/** Réactions : début un peu après le début de la ligne, tenue jusqu'à sa fin + 0,3 s, retombée 0,5 s. */
const reac = (t: number, i: number, k = 0) => {const a = LG[i].debut + 0.15 + 0.5 * k, b = Math.max(a + 0.5, LG[i].fin + 0.3);
	return t < a ? 0 : t < a + 0.16 ? lis((t - a) / 0.16) : t < b ? 1 : t < b + 0.5 ? 1 - lis((t - b) / 0.5) : 0;};

const HAUT_CORPS: Partie[] = ["brasD", "brasG", "taille", "cou", "epaules", "racine"];
export type OptGeste = {assis: boolean; serre: boolean; moyen?: boolean; sansD?: boolean; sansG?: boolean};
const parties = (o: OptGeste): Partie[] => {
	let p: Partie[] = o.serre ? ["taille", "cou", "epaules"] : [...HAUT_CORPS];
	if (o.assis) p = p.filter((x) => x !== "racine");
	if (o.sansD) p = p.filter((x) => x !== "brasD");
	if (o.sansG) p = p.filter((x) => x !== "brasG");
	return p;
};
const appliquer = (a: Angles4, nom: Nom, w: number, o: OptGeste): Angles4 => {
	if (w <= 0.001) return a;
	let cible = G[nom] as Angles4;
	if (o.serre && o.assis) cible = {...cible, racine: undefined};
	if (o.moyen && !o.serre) { // plan moyen : les bras partent sur le côté (jamais vers la caméra, jamais devant le visage)
		const lat = (b?: readonly number[]) => (b ? [Math.min(b[0] * 0.5, 32), Math.max(b[1], 30), Math.min(b[2], 22), 0, 0, 0] : b);
		cible = {...cible, brasD: lat(cible.brasD) as Angles4["brasD"], brasG: lat(cible.brasG) as Angles4["brasG"]};
	}
	return mix(a, {...a, ...cible} as Angles4, w, parties(o));
};
const ligneA = (t: number) => {let i = 0; for (let j = 0; j < LG.length; j++) if (t >= LG[j].debut - 0.05) i = j; return i;};

/** Fond la pose `base` vers les gestes de `q` à l'instant `t` (temps de la voix). */
export const gesteActeur = (q: Q, t: number, base: Angles4, o: OptGeste): Angles4 => {
	let a = base;
	const i = ligneA(t);
	for (const j of [Math.max(0, i - 1), i]) {
		const ch = CH[j], parle = LG[j].qui === q || (LG[j].qui === "narr" && q === "dorian");
		if (parle) {
			const bs = BEATS[j];
			for (let k = Math.max(0, bs.findIndex((x) => x > t) - 3); k < bs.length; k++) {
				if (bs[k] > t) break;
				a = appliquer(a, ch.parle[k % ch.parle.length], env(t, bs[k]), o);
			}
		} else {
			const liste = ch.ecoute[q];
			if (liste) liste.forEach((nom, k) => {a = appliquer(a, nom, reac(t, j, k) * (k === 0 ? 1 : 0.9) * (liste.length > 1 && k < liste.length - 1 ? 0.7 : 1) * 1, o);});
		}
	}
	return a;
};

/** Romy qui pleure : épaules qui tremblent (6,5 Hz, plus fort à chaque sanglot), tête basse, une main vers la joue ; `cache` 0…1 = les deux mains montent vers le visage
 *  (jamais en plan serré). `t` = temps de la voix. */
export const pleure = (t: number, base: Angles4, o: OptGeste & {cache?: number; force?: number}): Angles4 => {
	const F = o.force ?? 1, sob = 0.5 + 0.5 * sin(t * 2.1), s = sin(t * 6.5 * Math.PI * 2) * (0.6 + 0.4 * sob) * F;
	const cible: Angles4 = {taille: [12 + 3 * s, 0, 2 * sin(t * 1.3)], cou: [20 + 3 * s, 0, 5 * sin(t * 0.9)], epaules: [0, 0.03 * s, 0], brasD: [30, 12, 70], brasG: [96, -8, 118, 0, 0]};
	let a = mix(base, {...base, ...cible} as Angles4, 0.9 * F, parties(o));
	if (!o.serre && (o.cache ?? 0) > 0) a = mix(a, {...a, brasD: [112, -10, 118, 0, 0], brasG: [112, -10, 118, 0, 0], taille: [16, 0, 0], cou: [22, 0, 0]} as Angles4, o.cache!, parties(o));
	return a;
};

export {cl as _cl};
