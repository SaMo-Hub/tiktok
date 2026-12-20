// « La flamme blanche » partie 4 (a25, 17/12/2026) : le duel Milo / Zéphine comme UNE simulation continue en temps absolu
// (règle de Sacha après a24 : « un combat = une simulation continue »). Positions = sommes de déplacements, poses = suites `cles`,
// éclairs, marques, sauts de torche en torche : tout est une fonction du temps de la voix ; les plans ne font que filmer.
import type {Angles4} from "./Perso4";
import {COURBES, ajouter, cles, coupLame, courseFoudre, encaisse, lancerFoudre, marcheFiere, mix, prendre, sautille, tombeGenoux, tremble, Cle} from "./Anim4";
import {pose, miroir} from "./Poses4";
import type {V3} from "./Decor4";
import {TORCHES_H, hautTorche, posTorche} from "./ObjetsFoudre";
import mots from "../../episodes/a25-flamme-blanche-p4/mots.json";
import lignesVoix from "../../episodes/a25-flamme-blanche-p4/lignes.json";

// ---------------------------------------------------------------- horloge : la voix de a25
const LG = lignesVoix as {debut: number; fin: number}[];
const MT = (mots as {mots: {mot: string; debut: number; fin: number; ligne: number}[]}).mots;
export const L = (i: number, k = 0) => LG[i].debut + k * (LG[i].fin - LG[i].debut);
export const M = (i: number, m: string, k = 0, n = 0) => {const w = MT.filter((q) => q.ligne === i && q.mot === m)[n]; if (!w) throw new Error(`mot absent : ${i} ${m}`); return w.debut + k * (w.fin - w.debut);};
export const FIN_FOUDRE = LG[LG.length - 1].fin + 0.3;
export const DUREE_FOUDRE = Math.round(FIN_FOUDRE * 30) / 30;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const k01 = (t: number, a: number, b: number) => cl((t - a) / (b - a), 0, 1);
export const lis = (k: number) => k * k * (3 - 2 * k);
export const mx = (a: number, b: number, s: number) => a + (b - a) * s;
const S3 = Math.sin;
const DEG = Math.PI / 180;

// ---------------------------------------------------------------- repères (arène, repère local)
export const MP: V3 = [0, 0, 10];           // Milo
export const ZS: V3 = [0, 0, 15.5];         // Zéphine debout (après le blitz)
export const ZP: V3 = [0, 0, 19.5];         // Zéphine à son arrivée
export const PORTE: V3 = [2.4, 0, 36.2];
export const COME_P: V3 = [0, 7.6, 38.7];
export const LOGE_P: V3 = [0, 11.8, -45.8];
export const T_GONG = M(3, "gong") + 0.05, T_GO0 = M(3, "pas");
export const T_SW1 = 14.33, T_SW_OFF = M(9, "Non") - 0.1;
export const T_KNEE = M(6, "tombé") - 0.42;
export const T_PLANT = M(9, "planté") - 0.15;
export const T_UP = M(11, "cent") - 0.2, T_RUN0 = M(11, "Cent", 0.4, 0) + 0.1, T_DIVE = M(12, "dans");
export const T_PR0 = M(13, "J'étais", 0, 0) - 0.12, T_PR1 = M(13, "Elle", 0, 1) - 0.1;       // Milo visible à droite de Zéphine
export const T_AIR0 = M(13, "J'étais", 0, 1) - 0.1, T_HOV = M(14, "peur") + 0.2, T_COUP = M(15, "coup") + 0.04, T_FIGE = T_COUP, T_BRISE = M(15, "brisé") - 0.04;
export const T_DASH = M(10, "foudre") - 0.2;

// ---------------------------------------------------------------- les coups (blitz)
export type Part = "dos" | "visage" | "jambes" | "flanc" | "tete";
export type Coup = {t: number; part: Part; phi: number};
export const COUPS: Coup[] = [
	{t: M(4, "éclair") + 0.05, part: "dos", phi: 180},
	{t: M(4, "visage") + 0.05, part: "visage", phi: 12},
	{t: M(4, "jambes") + 0.06, part: "jambes", phi: 105},
	{t: 14.42, part: "flanc", phi: 250}, {t: 14.7, part: "dos", phi: 150}, {t: 14.98, part: "flanc", phi: 40},
	{t: 15.26, part: "jambes", phi: 195}, {t: 15.54, part: "tete", phi: 205}, {t: 15.82, part: "flanc", phi: 120},
	{t: M(6, "dixième") + 0.1, part: "visage", phi: 340},
];
const PUSH: V3[] = [[0, 0, 1.5], [0, 0, -1.2], [0.5, 0, 0.9], [-0.5, 0, 0.3], [0.4, 0, -0.4], [0.5, 0, 0.3], [-0.5, 0, -0.2], [0.3, 0, 0.4], [-0.4, 0, -0.3], [0, 0, -0.8]];
/** Déplacement de Milo pendant le blitz (somme d'impulsions : part de 0, y revient). */
export const dispM = (t: number): V3 => {
	let x = 0, z = 0;
	COUPS.forEach((c, i) => {const k = COURBES.sortie(k01(t, c.t, c.t + 0.3)), r = i < 3 ? 0.55 : 0.3; x += PUSH[i][0] * k * (1 - r * lis(k01(t, c.t + 0.3, c.t + 0.9))); z += PUSH[i][2] * k * (1 - r * lis(k01(t, c.t + 0.3, c.t + 0.9)));});
	return [x, 0, z];
};
export const milieuBlitz = (t: number): V3 => {const d = dispM(t); return [MP[0] + d[0], 0, MP[2] + d[2]];};
/** Où Zéphine apparaît pour le coup i (à 2,6 de Milo, autour de lui). */
/** Zéphine frappe à 3,4 de Milo (jamais dans son corps : seul l'arc ou le poing touche), figée sur sa position au coup. */
export const R_COUP = 3.9;
export const posCoup = (i: number): V3 => {const c = COUPS[i], m = milieuBlitz(c.t), a = c.phi * DEG; return [m[0] + R_COUP * Math.sin(a), 0, m[2] + R_COUP * Math.cos(a)];};
export const lacetVers = (de: V3, vers: V3) => Math.atan2(vers[0] - de[0], vers[2] - de[2]) / DEG;
/** Fin du blitz : Zéphine revient se planter en ZS. */
export const T_ZBACK = COUPS[COUPS.length - 1].t + 0.62;
/** Ses fenêtres de présence : [début, fin] de chaque coup. */
export const fenetre = (i: number): [number, number] => [COUPS[i].t - 0.09, COUPS[i].t + 0.17];
/** Orbite avant le premier coup : Zéphine est un trait de foudre qui tourne autour de Milo. */
export const orbite = (t: number): V3 => {const u = k01(t, T_GO0, COUPS[0].t - 0.09), a = 2.6 + 11.5 * u * (0.55 + 0.45 * u), r = mx(9.5, 3.4, lis(u)), m = milieuBlitz(t); return [m[0] + r * Math.sin(a), 0.8 + 1.6 * Math.abs(S3(a * 1.7)), m[2] + r * Math.cos(a)];};

// ---------------------------------------------------------------- Milo : poses
export const GARDE: Angles4 = {brasD: [52, 24, 70, 10, 0], brasG: [40, 12, 76, 10, 0], jambeD: [-26, 34, 0, 8], jambeG: [10, 26, 0, 8], racine: [0, 8, 0], taille: [6, 0, 8], cou: [-8, -6, 0]};
const REACT: Record<Part, Angles4> = {
	dos: {racine: [0, 26, 0], taille: [18, 0, 0], cou: [-30, 0, 0], brasD: [-26, 52, 40], brasG: [-20, 56, 44], jambeD: [-30, 40, 0, 8], jambeG: [6, 30, 0, 8]},
	visage: {racine: [0, -26, 2], taille: [-14, 0, 0], cou: [32, 0, 0], brasD: [112, 40, 40], brasG: [108, 44, 40], jambeD: [-20, 48, 0, 8], jambeG: [-10, 36, 0, 8]},
	jambes: {racine: [0, 22, 4], taille: [24, 0, 0], cou: [18, 0, 0], brasD: [60, 30, 50], brasG: [56, 34, 50], jambeD: [-48, 80, 0, 8], jambeG: [14, 56, 0, 8]},
	flanc: {racine: [0, 8, -12], taille: [10, 0, -16], cou: [12, 18, 8], brasD: [70, 40, 60], brasG: [30, 20, 40], jambeD: [-34, 44, 0, 8], jambeG: [4, 30, 0, 8]},
	tete: {racine: [0, -14, 8], taille: [-8, 0, 12], cou: [20, -22, 10], brasD: [90, 50, 50], brasG: [80, 50, 50], jambeD: [-30, 46, 0, 8], jambeG: [6, 34, 0, 8]},
};
const R10: Angles4 = {racine: [0, -34, 4], taille: [-14, 0, 0], cou: [26, 0, 0], brasD: [130, 50, 20], brasG: [140, 56, 24], jambeD: [-50, 40, 0, 10], jambeG: [-30, 20, 0, 10]};
const ARMES: Angles4["brasD"][] = [];
const NAISS = (t: number): Angles4 => {const k = lis(k01(t, T_SW1 - 0.6, T_SW1 - 0.05)); return {brasD: [mx(52, 14, k), mx(24, 56, k), mx(70, 74, k), mx(10, -24, k), 0], brasG: [mx(40, 12, k), mx(12, 8, k), mx(76, 20, k)]};};
export const SWINGS_T = [14.78, 15.24, 15.7];
const SWINGS: {t: number; sens: "bas" | "revers" | "horiz"}[] = [{t: 14.78, sens: "bas"}, {t: 15.24, sens: "revers"}, {t: 15.7, sens: "horiz"}];
const PLANT: Angles4 = {jambeD: [2, 94, -40, 4], jambeG: [2, 94, -40, 4], taille: [44, 0, 0], cou: [-4, 0, 0], racine: [0, 10, 0], brasD: [8, 8, 0, 0, 82], brasG: [10, 14, 20, 0, 10]};
const KNEEL_LOOK: Angles4 = {jambeD: [4, 120, -40, 6], jambeG: [4, 120, -40, 6], racine: [0, 8, 3], taille: [10, 3, 0], cou: [-10, 0, 0], brasD: [6, 14, 16, 0, 10], brasG: [8, 14, 18, 0, 10]};
const GENOUX_HAUT: Angles4 = {jambeD: [2, 94, -40, 4], jambeG: [2, 94, -40, 4], taille: [8, 0, 0], cou: [-22, 0, 0], brasD: [78, 10, 4, 0, 0], brasG: [10, 14, 20, 0, 10]};
const SPRINT = (t: number): Angles4 => {const c = courseFoudre(t);
	return {...c, brasD: [-50, 12, 30, 0, 6], brasG: [-50, 12, 30, 0, 6]};};
const PLONGEON: Angles4 = {racine: [0, 58, 0], taille: [10, 0, 0], cou: [-30, 0, 0], brasD: [168, 8, 6, 0, 0], brasG: [168, 8, 6, 0, 0], jambeD: [20, 22, 0, 8], jambeG: [30, 14, 0, 8]};
export const SORTIE_FLAMME: Angles4 = {racine: [0, 6, 0], taille: [4, 0, 6], cou: [-6, 0, 0], brasD: [52, 24, 70, 10, 0], brasG: [40, 12, 76, 10, 0], jambeD: [-30, 40, 0, 8], jambeG: [8, 30, 0, 8]};
const LEVE: Angles4 = {racine: [0, -8, 0], taille: [-10, 0, 0], cou: [-16, 0, 0], brasD: [168, 14, 20, 0, 0], brasG: [36, 30, 50, 0, 0], jambeD: [-12, 40, 0, 8], jambeG: [4, 30, 0, 8]};
const ARME_HAUT: Angles4 = {brasD: [164, 36, 64, 0, 10], brasG: [60, 30, 50], taille: [-10, -3, -16], racine: [0, -6, 2], jambeD: [6, 40, 0, 8], jambeG: [-26, 50, 0, 8], cou: [-12, 8, 0]};
export const BAS_GARDE: Angles4 = {brasD: [20, 14, 30, 0, 0], brasG: [14, 12, 30], taille: [2, 0, 0], cou: [-4, 0, 0], jambeD: [-8, 18, 0, 8], jambeG: [6, 12, 0, 8]};
const OFFRE: Angles4 = {brasD: [20, 14, 30, 0, 0], brasG: [76, 8, 20, 0, 0], taille: [4, 0, 0], cou: [-12, 0, 0], jambeD: [-10, 20, 0, 8], jambeG: [4, 12, 0, 8]};

/** Corps de Milo (tout sauf, pendant l'épée, les bras) : une seule suite de clés sur le temps absolu. */
const miloCorps = (t: number): Angles4 => {
	const ks: Cle[] = [{u: -99, a: () => ajouter(GARDE, sautille(t, 2, 0.9))}];
	ks.push({u: T_GO0 + 0.15, d: 0.2, c: "sortie", a: () => ({...GARDE, cou: [-4, 58 * S3((t - T_GO0) * 3.6), 0], taille: [6, 8 * S3((t - T_GO0) * 3.6), 8], racine: [0, 8, 0]})});
	COUPS.forEach((c, i) => {
		const R = i === COUPS.length - 1 ? R10 : REACT[c.part];
		ks.push({u: c.t - 0.02, d: 0.06, c: "sortie", a: R});
		if (i < COUPS.length - 1) ks.push({u: c.t + 0.2, d: 0.3, c: "doux", a: () => ajouter(GARDE, sautille(t, 2, 0.9))});
	});
	ks.push({u: COUPS[COUPS.length - 1].t + 0.27, d: 0.05, a: (x) => tombeGenoux(x)});
	ks.push({u: L(7) - 0.35, d: 0.5, c: "doux", a: () => ({...KNEEL_LOOK, taille: [10 + 1.5 * S3(t * 5), 3, 0]})});
	ks.push({u: T_PLANT, d: 0.5, c: "doux", a: PLANT});
	ks.push({u: M(10, "compris") - 0.3, d: 0.6, c: "doux", a: GENOUX_HAUT});
	ks.push({u: T_UP, d: 0.55, c: "sortie", a: () => ajouter(GARDE, sautille(t, 2, 0.6))});
	ks.push({u: T_RUN0 - 0.1, d: 0.2, c: "sortie", a: () => SPRINT(t)});
	ks.push({u: T_DIVE - 0.26, d: 0.14, c: "sortie", a: PLONGEON});
	// visible à droite de Zéphine, puis plonge de nouveau
	ks.push({u: T_PR0 - 0.04, d: 0.05, a: SORTIE_FLAMME});
	ks.push({u: T_PR0 + 0.2, d: 0.2, c: "doux", a: () => ajouter(GARDE, sautille(t, 3, 0.8))});
	ks.push({u: T_PR1 - 0.14, d: 0.12, c: "sortie", a: PLONGEON});
	// en l'air : bras levés, épée dressée, il monte, plane, s'arme, puis fond
	ks.push({u: T_AIR0, d: 0.1, c: "sortie", a: LEVE});
	ks.push({u: T_AIR0 + 0.7, d: 0.5, c: "doux", a: () => ({...ARME_HAUT, cou: [-14, 0, 3 * S3(t * 3)], racine: [0, -6 + 2 * S3(t * 4), 2]})});
	ks.push({u: T_COUP - 0.34, d: 0.1, a: (x) => coupLame(x - 0.34, {sens: "bas", depart: ARME_HAUT, tenue: 0.4}).a});
	ks.push({u: T_COUP + 0.75, d: 0.5, c: "doux", a: () => ajouter(BAS_GARDE, sautille(t, 2, 0.5))});
	ks.push({u: M(17, "Personne") + 0.4, d: 0.5, c: "doux", a: OFFRE});
	return cles(t, ks);
};
/** Bras de Milo pendant la partie à l'épée du blitz (naissance, trois coups dans le vide). */
const miloBras = (t: number): Angles4 => {
	const ks: Cle[] = [{u: -99, a: GARDE}, {u: T_SW1 - 0.62, d: 0.3, c: "sortie", a: () => NAISS(t)}, {u: T_SW1 + 0.04, c: "ressort", f: 2.2, z: 0.5, a: GARDE}];
	for (const s of SWINGS) ks.push({u: s.t - 0.34, d: 0.1, a: (x) => coupLame(x - 0.34, {sens: s.sens, depart: GARDE, tenue: 0.3}).a});
	ks.push({u: COUPS[COUPS.length - 1].t - 0.02, d: 0.06, c: "sortie", a: R10});
	return cles(t, ks);
};
export const miloAng = (t: number): Angles4 => {
	const c = miloCorps(t);
	return t > T_SW1 - 0.7 && t < COUPS[COUPS.length - 1].t + 0.3 ? prendre(c, miloBras(t), ["brasD", "brasG"]) : c;
};
void ARMES;

// ---------------------------------------------------------------- Milo : torches (sauts de lumière)
export const TORCHES_SEQ = [0, 41, 17, 68, 92, 29, 55, 78, 8, 49, 72, 22, 63, 35, 86, 14, 57, 80];
export type Saut = {a: V3; b: V3; t0: number; t1: number; h: number; ia?: number; ib?: number};
export const T_HOP0 = T_DIVE + 0.1;                // il est dans la première flamme
export const HOP_DT = 0.185;
export const PR: V3 = [-5.4, 0, ZS[2] - 4.2], PL: V3 = [5.2, 0, ZS[2] - 3.2];   // à droite (écran) de Zéphine vue de Milo : x < 0
export const PA: V3 = [-1.4, 5.6, ZS[2] - 3.4];                                  // la flamme en l'air, au-dessus d'elle
export const SAUTS: Saut[] = (() => {
	const s: Saut[] = [];
	for (let k = 0; k < TORCHES_SEQ.length - 1; k++) s.push({a: hautTorche(TORCHES_SEQ[k]), b: hautTorche(TORCHES_SEQ[k + 1]), ia: TORCHES_SEQ[k], ib: TORCHES_SEQ[k + 1], t0: T_HOP0 + k * HOP_DT, t1: T_HOP0 + (k + 1) * HOP_DT, h: 3 + (k % 3)});
	const last = s[s.length - 1];
	s.push({a: last.b, b: [PR[0], 0.9, PR[2]], ia: last.ib, t0: last.t1, t1: T_PR0, h: 5});
	s.push({a: [PR[0], 0.9, PR[2]], b: PA, t0: T_PR1, t1: T_AIR0, h: 3});
	return s;
})();
/** Premier saut : Milo, au-dessus des coupes, se dissout en filet de lumière qui tombe dans la flamme de la torche 0. */
export const T_DISS = T_DIVE - 0.1;
export const SAUT0: Saut = {a: [0, 0, 0], b: hautTorche(TORCHES_SEQ[0]), ib: TORCHES_SEQ[0], t0: T_DISS, t1: T_HOP0, h: 0};
export const departSaut0 = (): V3 => {const q = posMiloTorche(T_DISS - 0.001); return [q[0], q[1] + 3.2, q[2]];};
/** Position de Milo-lumière (tête du sillage) pendant un saut, ou null. */
export const teteSaut = (t: number): V3 | null => {
	if (t >= T_DISS && t < T_HOP0) {const a = departSaut0(), b = SAUT0.b, f = COURBES.douce2(k01(t, T_DISS, T_HOP0)); return [mx(a[0], b[0], f), mx(a[1], b[1], f), mx(a[2], b[2], f)];}
	for (const s of SAUTS) if (t >= s.t0 && t < s.t1) {const f = COURBES.douce2(k01(t, s.t0, s.t1)); return [mx(s.a[0], s.b[0], f), mx(s.a[1], s.b[1], f) + s.h * 4 * f * (1 - f), mx(s.a[2], s.b[2], f)];}
	return null;
};
/** Degré de flamme blanche de chaque torche (0…1) : monte quand Milo y entre, retombe en ~0,6 s quand il en sort. */
export const blanches = (t: number): Record<number, number> => {
	const r: Record<number, number> = {};
	const add = (i: number, k: number) => {if (k > 0.02) r[i] = Math.max(r[i] ?? 0, Math.min(1, k));};
	if (t > T_DIVE - 0.5 && t < T_PR0 + 0.5) {
		add(TORCHES_SEQ[0], t < T_HOP0 ? lis(k01(t, T_DISS + 0.05, T_HOP0 + 0.05)) : 1 - k01(t, T_HOP0 + 0.25, T_HOP0 + 0.95));
		for (const s of SAUTS) {
			if (s.ib !== undefined && t >= s.t1 - 0.05) add(s.ib, 1 - k01(t, s.t1 + 0.0, s.t1 + 0.55));
			if (s.ia !== undefined && t >= s.t0 - 0.12 && t < s.t0) add(s.ia, 0.6 + 0.4 * k01(t, s.t0 - 0.12, s.t0));
		}
	}
	return r;
};
export const posMiloTorche = (t: number): V3 => {
	// course vers la première torche : de MP à la flamme (accélération), puis saut dans la flamme
	const a = k01(t, T_RUN0, T_DIVE), p = posTorche(TORCHES_SEQ[0]), m0 = milieuBlitz(COUPS[COUPS.length - 1].t + 2);
	const f = COURBES.entree(a) * 0.55 + a * 0.45, arc = lis(k01(t, T_DIVE - 0.55, T_DIVE - 0.12));
	// il contourne Zéphine (≥ 3 de ZS) : arc vers +x qui se résorbe avant la couronne de torches
	const bulge = 7.5 * S3(Math.PI * Math.min(1, f / 0.8)) * (f < 0.8 ? 1 : 0);
	return [mx(m0[0], p[0], f) + bulge, 7.2 * arc, mx(m0[2], p[2] - 0.3, f)];
};

// ---------------------------------------------------------------- Milo : position et visibilité
export type EtatM = {p: V3; lacet: number; vis: boolean; tour: number};
/** La chute finale : plane en l'air, puis fond sur Zéphine à `T_COUP`. */
export const E_FIN: V3 = [-0.7, 0, ZS[2] - 3.3];
export const miloEtat = (t: number): EtatM => {
	if (t < T_UP) {const m = milieuBlitz(t); const k = k01(t, T_KNEE, T_KNEE + 0.4); return {p: [m[0], 0, m[2]], lacet: 0, vis: true, tour: 0 * k};}
	if (t < T_DIVE - 0.1) {
		const m = t < T_RUN0 ? milieuBlitz(COUPS[COUPS.length - 1].t + 2) : posMiloTorche(t);
		return {p: t < T_RUN0 ? [m[0], 0, m[2]] : m, lacet: t < T_RUN0 ? 0 : Math.atan2(posTorche(TORCHES_SEQ[0])[0] - MP[0], posTorche(TORCHES_SEQ[0])[2] - MP[2]) / DEG, vis: true, tour: 0};
	}
	if (t < T_PR0 - 0.02) return {p: [0, 0, 0], lacet: 0, vis: false, tour: 0};
	if (t < T_PR1) {const k = COURBES.sortie(k01(t, T_PR0, T_PR0 + 0.3)); return {p: [PR[0], 0.6 * (1 - k), PR[2]], lacet: lacetVers(PR, ZS), vis: true, tour: 0};}
	if (t < T_AIR0) return {p: [0, 0, 0], lacet: 0, vis: false, tour: 0};
	if (t < T_COUP) {
		const m = PA, mont = COURBES.sortie(k01(t, T_AIR0, T_HOV - 0.5)), plane = k01(t, T_HOV - 0.5, T_COUP - 0.5), fond = COURBES.entree(k01(t, T_COUP - 0.4, T_COUP));
		const hautY = mx(m[1], 12.5, mont) + 0.5 * S3((t - T_AIR0) * 2.2) * (1 - fond);
		const y = mx(hautY, 2.2, fond), x = mx(m[0], E_FIN[0], fond) + 0.8 * plane * (1 - fond), z = mx(m[2], E_FIN[2], COURBES.douce2(fond)) - 1.5 * plane * (1 - fond);
		return {p: [x, y, z], lacet: lacetVers([x, 0, z], ZS), vis: true, tour: 0};
	}
	const k = COURBES.sortie(k01(t, T_COUP, T_COUP + 0.3));
	return {p: [mx(E_FIN[0], E_FIN[0] + 0.3, k), Math.max(0, 2.2 * (1 - k * 3)), E_FIN[2]], lacet: lacetVers(E_FIN, ZS), vis: true, tour: 0};
};

// ---------------------------------------------------------------- Zéphine
export const T_ZOFF = T_GO0 - 0.04;            // elle s'efface (trait de foudre)
export const T_WALK0 = L(1) + 1.55, T_WALK1 = L(2) + 2.0;
export const ZSTAND = (t: number): Angles4 => ajouter(pose("brasCroises", t), {taille: [-2, 0, 0], cou: [-4, 0, 0]});
/** Mains derrière le dos (elle regarde Milo à genoux). */
export const ZDOS: Angles4 = {brasD: [-34, 6, 6, 0, 0], brasG: [-34, 6, 6, 0, 0], taille: [-3, 0, 0], cou: [-4, 0, 0], epaules: [0, 0, -0.1]};
const Z_ANTIC: Angles4 = {brasD: [-20, 20, 90], brasG: [30, 30, 50], racine: [0, -8, 0], taille: [-6, 0, -14], jambeD: [10, 40, 0, 6], jambeG: [-30, 50, 0, 6]};
const Z_FRAPPE: Record<Part, Angles4> = {
	dos: {brasD: [92, -8, 6, 0, 0], brasG: [20, 30, 40], taille: [14, 0, 18], racine: [0, 16, 0], jambeD: [-48, 30, 0, 8], jambeG: [18, 24, 0, 8], cou: [-6, 0, 0]},
	visage: {brasD: [118, -8, 6, 0, 0], brasG: [30, 30, 40], taille: [10, 0, 18], racine: [0, 12, 0], jambeD: [-40, 30, 0, 8], jambeG: [18, 24, 0, 8], cou: [-6, 0, 0]},
	jambes: {brasD: [20, 20, 30], brasG: [60, 30, 50], taille: [18, 0, -8], racine: [0, 6, 10], jambeD: [-78, 10, 0, 6], jambeG: [10, 40, 0, 6], cou: [-4, 0, 0]},
	flanc: {brasD: [86, 40, 10, 0, 0], brasG: [30, 30, 40], taille: [10, 0, 20], racine: [0, 14, 0], jambeD: [-44, 30, 0, 8], jambeG: [16, 24, 0, 8], cou: [-6, 0, 0]},
	tete: {brasD: [140, -8, 6, 0, 0], brasG: [40, 30, 40], taille: [-4, 0, 14], racine: [0, 8, 0], jambeD: [-40, 40, 0, 8], jambeG: [16, 24, 0, 8], cou: [-10, 0, 0]},
};
export const zephCoup = (i: number, u: number): Angles4 => cles(u, [{u: -99, a: Z_ANTIC}, {u: -0.07, d: 0.05, c: "claque", a: Z_FRAPPE[COUPS[i].part]}, {u: 0.05, d: 0.12, c: "doux", a: ZSTAND(0)}]);
export const T_DASH0 = T_DASH, T_DASH1 = T_DASH + 0.66;
export const ZD: V3 = [-9, 0, 21];
export const T_CAST_G = M(13, "gauche") - 0.02, T_CAST_D = M(13, "frappait", 0, 1) + 0.12;
/** Là où Zéphine tire à gauche (écran) puis à droite : là où Milo vient de disparaître. */
export const CIBLE_G: V3 = [5.6, 0, ZS[2] - 4.0], CIBLE_D: V3 = PR;
export const T_FEAR = L(14) - 0.12, T_SIT = T_COUP + 0.85;
export const MAINS_Z: V3 = [ZS[0], 5.2, ZS[2] - 0.9];
const PEUR: Angles4 = {brasD: [34, 52, 84, 0, 0], brasG: [34, 52, 84, 0, 0], racine: [0, -10, 0], taille: [-5, 0, 0], cou: [-6, 0, 0], jambeD: [-12, 40, 0, 8], jambeG: [6, 30, 0, 8], epaules: [0.1, 0.1, 0]};
const ASSISE: Angles4 = {jambeD: [-86, 8, 0, 16], jambeG: [-84, 6, 0, 22], taille: [12, 0, 0], cou: [8, 0, 4], brasD: [-30, 28, 14, 0, 0], brasG: [-34, 30, 14, 0, 0], racine: [0, -4, 0]};
const FLAIL = (t: number): Angles4 => ({brasD: [100 + 34 * S3(t * 15), 30 + 24 * Math.cos(t * 11), 10, 0, 0], brasG: [90 + 34 * S3(t * 13 + 2), 34 + 24 * Math.cos(t * 12 + 1), 10, 0, 0], taille: [6, 0, 14 * S3(t * 8)], racine: [0, 8 + 4 * S3(t * 12), 0], jambeD: [-20, 36, 0, 8], jambeG: [6, 24, 0, 8], cou: [-10, 0, 0]});
const Z_TIR_A: Angles4 = {brasD: [150, 36, 96, 0, 10], brasG: [70, 40, 40], taille: [-10, 0, -16], racine: [0, -8, 0], cou: [-6, 20, 0], jambeD: [-18, 40, 0, 8], jambeG: [8, 30, 0, 8]};
const Z_TIR_I: Angles4 = {brasD: [64, -12, 4, 0, -10], brasG: [24, 30, 40], taille: [16, 0, 22], racine: [0, 16, 0], jambeD: [-50, 40, 0, 8], jambeG: [16, 24, 0, 8], cou: [10, -14, 0]};
/** Tir de foudre à la main (arme haut, puis jetée vers la cible) : jamais de poing devant le visage. `x` = temps depuis le début (impact à 0,55). */
const zTir = (x: number, depart: Angles4): Angles4 => cles(x, [{u: -99, a: depart}, {u: 0.02, d: 0.3, c: "sortie", a: Z_TIR_A}, {u: 0.5, d: 0.07, c: "claque", a: Z_TIR_I}, {u: 0.6, c: "ressort", f: 3.4, z: 0.4, a: {...Z_TIR_I, brasD: [52, -8, 10, 0, 0]}}]);
export const zephAng = (t: number): Angles4 => {
	const base = () => ajouter(t >= T_ZBACK && t < T_HOP0 - 0.5 ? ZDOS : ZSTAND(t), sautille(t, 6, 0.3));
	const ks: Cle[] = [{u: -99, a: base}];
	ks.push({u: T_WALK0, d: 0.12, a: () => marcheFiere(t, {vitesse: 1.45})}, {u: T_WALK1 - 0.25, d: 0.4, c: "doux", a: base});
	ks.push({u: T_ZBACK - 0.1, d: 0.1, a: base});
	ks.push({u: T_HOP0 - 0.5, d: 0.2, c: "sortie", a: () => FLAIL(t)});
	ks.push({u: T_CAST_G - 0.55, d: 0.1, a: (x) => zTir(x, FLAIL(t))});
	ks.push({u: T_CAST_D - 0.55, d: 0.1, a: (x) => miroir(zTir(x, miroir(FLAIL(t))))});
	ks.push({u: T_FEAR, d: 0.18, c: "sortie", a: () => ajouter(PEUR, {brasD: [2 * tremble(t, 1, 2), 0, 3 * tremble(t, 2, 2)], brasG: [2 * tremble(t, 3, 2), 0, 3 * tremble(t, 4, 2)]})});
	ks.push({u: T_COUP - 0.62, d: 0.1, a: (x) => lancerFoudre(x - 0.45, {depart: PEUR})});
	ks.push({u: T_COUP, d: 0.05, c: "sortie", a: (x) => encaisse(x)});
	ks.push({u: T_COUP + 0.6, d: 0.7, c: "doux", a: () => ({...ASSISE, taille: [12 + 2 * S3(t * 5), 0, 0]})});
	return cles(t, ks);
};
/** Position de Zéphine (hors fenêtres de coup) : arrive par la porte, se plante, file pendant le blitz, revient ; projetée en arrière par le coup final. */
export const zephPos = (t: number): V3 => {
	if (t < T_WALK1) return [mx(PORTE[0] - 0.4, ZP[0], lis(k01(t, T_WALK0, T_WALK1))), 0, mx(PORTE[2] - 1.0, ZP[2], lis(k01(t, T_WALK0, T_WALK1)))];
	if (t < T_ZBACK) return ZP;
	const k = COURBES.sortie(k01(t, T_COUP, T_COUP + 0.55));
	return [ZS[0], 0, ZS[2] + 4.0 * k + 1.0 * lis(k01(t, T_SIT, T_SIT + 0.5))];
};
export type EtatZ = {p: V3; lacet: number; vis: boolean; coup: number; a: Angles4};
export const zephEtat = (t: number): EtatZ => {
	if (t >= T_ZOFF && t < T_ZBACK) {
		for (let i = 0; i < COUPS.length; i++) {const [a, b] = fenetre(i); if (t >= a && t < b) {const p = posCoup(i); return {p, lacet: lacetVers(p, milieuBlitz(t)), vis: true, coup: i, a: zephCoup(i, t - COUPS[i].t)};}}
		return {p: ZS, lacet: 180, vis: false, coup: -1, a: {}};
	}
	if (t >= T_ZBACK - 0.0 && t < T_ZBACK + 0.15) return {p: ZS, lacet: 180, vis: true, coup: -1, a: zephAng(t)};
	if (t >= T_DASH0 && t < T_DASH1) return {p: ZS, lacet: 180, vis: false, coup: -1, a: {}};
	const p = zephPos(t);
	let lacet = 180;
	if (t >= T_WALK0 && t < T_WALK1) lacet = 180 + 4 * S3(t * 2);
	else if (t >= T_HOP0 && t < T_FEAR) {
		const tourne = (tc: number, c: V3) => mx(0, lacetVers(ZS, c) - 180, lis(k01(t, tc - 0.5, tc - 0.15)) * (1 - lis(k01(t, tc + 0.15, tc + 0.5))));
		lacet = 180 + tourne(T_CAST_G, CIBLE_G) + tourne(T_CAST_D, CIBLE_D);
	}
	if (t >= T_COUP) lacet = 180;
	return {p, lacet, vis: true, coup: -1, a: zephAng(t)};
};

// ---------------------------------------------------------------- l'ombre de Milo qui se lève (lignes 8-9)
export const T_SH0 = M(8, "commencé") - 0.25, T_SH1 = M(8, "seule") + 0.2, T_SH2 = T_PLANT + 0.38, T_SH3 = T_PLANT + 1.15;
/** Hauteur de l'ombre (0 = à plat au sol, 1 = debout derrière Milo). */
export const ombreK = (t: number) => t < T_SH0 ? 0 : t < T_SH2 ? lis(k01(t, T_SH0, T_SH1)) : 1 - lis(k01(t, T_SH2, T_SH3));
export const ombreTord = (t: number) => t > T_SH2 ? S3((t - T_SH2) * 17) * (1 - k01(t, T_SH2, T_SH3)) : 0;
