// « La main vide » (a54) : le combat Eli / Nao et tout ce qui le suit sur la piste comme UNE simulation continue en temps absolu
// (modèle CombatTerre / FoudreSim). Positions, poses, expressions, pouvoirs et 47 lumières = fonctions du temps de la voix ; les
// plans 43-44, 48-86 ne font que filmer. Coordonnées LOCALES du Cercle ; les deux combattants sur l'axe x, caméra du côté +z
// (Nao à gauche, son bras droit bandé face à la caméra).
import * as THREE from "three";
import type {Angles4, Perso4Props, Tenue4} from "./Perso4";
import {squelette4} from "./Perso4";
import {Partie, VIF, cles, courseFoudre, lancerAir, lancerFeu, ressortT, roulade, sautEsquive, tremble} from "./Anim4";
import {poser} from "./Poses4";
import {propsVif, Vif} from "./PersoVif4";
import type {V3} from "./Decor4";
import {ELI, NAO_GUERI, naoBandage} from "./TroupeMainVide";
import {COULEURS_47} from "./ObjetsMainVide";
import {ciblesFouleMV} from "./LieuxMainVide";
import {cl, en, k01, lis, rebondSq, S, C, PI2} from "./MainVideBase";

export const NX = -4.2; // Nao
export const WX = -1.6; // le mur de feu
export const PIED_NAO = -3.5; // pieds de Nao couché (tête vers -x)
export type Ex = [number, string][];
export type Etat = {nom: string; tn: Tenue4; t: number; p: V3; lacet: number; a: Angles4; incline?: [number, number]; expr: Ex; parle: number; ouverts?: boolean; sq: number; vif: number; ampl: number; parties: readonly Partie[]; humeur: Vif["humeur"]; regard?: [number, number]};
/** Props Perso4 (couche vivante comprise) : les mêmes pour le rendu et pour le squelette. */
export const propsDe = (e: Etat, pos: V3 = e.p): Perso4Props & Vif => ({...(e.tn as object), nom: e.nom, t: e.t, pos, lacet: e.lacet, a: e.a, incline: e.incline, expr: e.expr as Perso4Props["expr"], parle: e.parle, ouverts: e.ouverts, ampl: e.ampl, vif: e.vif, parties: e.parties, humeur: e.humeur, regard: e.regard}) as Perso4Props & Vif;
export const squel = (e: Etat) => squelette4(propsVif(propsDe(e)));
const TCV: readonly Partie[] = ["cou", "taille", "epaules"];
void VIF;

const g = (brasD: number[], brasG: number[], jambeD: number[], jambeG: number[], taille: number[], cou: number[], racine: number[] = [0, 0, 0]): Angles4 => ({brasD, brasG, jambeD, jambeG, taille, cou, racine}) as unknown as Angles4;
const ajCou = (a: Angles4, c: V3): Angles4 => ({...a, cou: [(a.cou?.[0] ?? 0) + c[0], (a.cou?.[1] ?? 0) + c[1], (a.cou?.[2] ?? 0) + c[2]]});
const ajRac = (a: Angles4, dy: number, av: number, co = 0): Angles4 => ({...a, racine: [(a.racine?.[0] ?? 0) + dy, (a.racine?.[1] ?? 0) + av, (a.racine?.[2] ?? 0) + co]});
type Pt = [number, number, ("lin" | "doux" | "sortie" | "entree")?];
/** Valeur par points (t, v, courbe d'arrivée). */
const suite = (t: number, pts: Pt[]) => {
	if (t <= pts[0][0]) return pts[0][1];
	for (let i = 1; i < pts.length; i++) {
		const [tb, vb, c = "doux"] = pts[i], [ta, va] = pts[i - 1];
		if (t <= tb) {const x = cl((t - ta) / (tb - ta)); const y = c === "lin" ? x : c === "sortie" ? 1 - (1 - x) ** 3 : c === "entree" ? x * x * x : lis(x); return va + (vb - va) * y;}
	}
	return pts[pts.length - 1][1];
};

// ================================================================ Eli
export const ELI_X: Pt[] = [[84.9, 4.3], [85.08, 4.5], [85.95, -0.9, "lin"], [86.35, -1.5, "sortie"], [87.22, 4.5, "sortie"], [87.6, 5.0, "sortie"], [93.25, 5.0], [93.9, 2.4, "sortie"], [94.85, 2.4], [95.45, -1.1, "lin"], [95.6, -1.1], [96.15, 2.4, "sortie"], [96.7, 3.6, "sortie"], [97.3, 3.6], [97.9, 5.6, "sortie"], [98.6, 5.7], [99.29, 2.9, "lin"], [100.4, 2.6, "lin"], [101.3, 2.15, "lin"], [102.2, 0.4, "lin"], [103.05, -1.3, "lin"], [103.5, -1.55, "sortie"], [104.95, -1.4], [105.2, -1.8, "entree"], [105.7, -1.75], [106.6, -0.7, "sortie"], [108.8, -0.7], [110.7, NX - 1.9], [132.9, NX - 1.9]];
const GARDE = g([40, 16, 92, 20, 6], [48, 14, 82, 20, 0], [-22, 34, 0, 9], [16, 26, 0, 9], [8, 0, 6], [-8, 0, 0]);
const ASSIS = g([-34, 26, 12], [-30, 30, 16], [-84, 26, 0, 14], [-70, 52, 0, 16], [2, 0, 0], [22, -6, 0], [0, -10, 0]);
const KNEEL = g([30, 12, 40], [44, 8, 60], [6, 104, -30, 8], [-70, 80, 0, 8], [20, 0, 0], [26, 0, 6], [0, 14, 0]);
const PEUR = g([150, 46, 14], [138, 52, 20], [-72, 44, 0, 18], [-36, 14, 0, 16], [-18, 0, 0], [-8, 0, -14], [0, -30, 6]);
// course : bras qui pompent (coudes à 90°), jambes opposées, buste penché, tête relevée
const course = (t: number): Angles4 => {
	const p = t * PI2 * 2.9, s = S(p), c = C(p);
	return g([48 * s, 3, 82], [-48 * s, 3, 82], [44 * s - 8, 18 + 58 * Math.max(0, c), 0, 7], [-44 * s - 8, 18 + 58 * Math.max(0, -c), 0, 7], [17, 0, 5 * s], [-22, 0, -4 * s], [0, 8, 0]);
};
const poseEli = (t: number): Angles4 => {
	const b = Math.abs(S(t * PI2 * 1.7));
	const garde = (u: number) => ({...GARDE, taille: [8 - 4 * Math.abs(S((u + 84.9) * 9)), 0, 7 * S((u + 84.9) * 5)], cou: [-8, 0, 7 * S((u + 84.9) * 4)]}) as Angles4;
	let a = cles(t, [
		{u: -99, a: garde},
		{u: 84.92, d: 0.1, c: "sortie", a: g([-20, 16, 70], [-10, 16, 60], [-40, 66, 0, 8], [-20, 56, 0, 8], [18, 0, 0], [-16, 0, 0], [0, 16, 0])},
		{u: 85.05, d: 0.1, a: () => course(t)},
		{u: 85.85, d: 0.14, c: "sortie", a: g([92, -6, 4, 0, 0], [-20, 22, 60], [34, 20, 0, 6], [-48, 40, 0, 6], [10, 0, 24], [-14, -18, 4], [0, 14, 0])},
		{u: 86.34, d: 0.09, c: "sortie", a: PEUR},
		{u: 86.6, d: 0.3, a: g([120, 66, 40], [96, 70, 50], [-96, 90, 0, 16], [-50, 110, 0, 16], [14, 0, 0], [14, 0, 10])},
		// au sol : assis brutalement, puis tassement
		{u: 87.16, c: "ressort", f: 3.6, z: 0.36, a: ASSIS},
		{u: 87.55, c: "ressort", f: 2.4, z: 0.4, a: {...ASSIS, brasG: [20, 40, 60], cou: [16, -10, 12]} as Angles4},
		// il relève la tête vers Nao
		{u: 89.2, c: "ressort", f: 2.6, z: 0.42, a: {...ASSIS, brasG: [-20, 30, 20], brasD: [30, 12, 60], cou: [-12, 0, -6], taille: [8, 0, 0]} as Angles4},
		{u: 89.7, c: "ressort", f: 3, z: 0.4, a: {...ASSIS, brasG: [-24, 30, 14], brasD: [34, 14, 70], cou: [-8, 0, 10], taille: [10, 0, 6], jambeD: [-74, 70, 0, 14]} as Angles4},
		{u: 90.14, d: 0.22, c: "sortie", a: KNEEL},
		{u: 90.28, c: "ressort", f: 3.8, z: 0.4, a: {...KNEEL, cou: [-18, 0, -4]} as Angles4},
		{u: 90.56, c: "ressort", f: 3.4, z: 0.4, a: GARDE},
		// en garde, la main ouverte basse
		{u: 91.3, c: "ressort", f: 2.6, z: 0.42, a: (u: number) => g([10 + 4 * S(u * 7), 24, 26, -50, 10], [48 + 3 * S(u * 6), 8, 114, 20, 0], [18, 30, 0, 11], [-30, 38, 0, 10], [8 + 2 * S(u * 5), 0, 4 * S(u * 3)], [-6, -24, 4 * S(u * 2.6)])},
		{u: 93.05, d: 0.14, c: "sortie", a: g([-10, 20, 60], [30, 20, 70], [-50, 74, 0, 10], [-24, 62, 0, 10], [20, 0, 0], [-20, 0, 0], [0, 16, 0])},
		{u: 93.45, d: 0.1, c: "sortie", a: () => roulade(t - 93.5, {dist: 0, dur: 0.55}).a},
		{u: 94.12, c: "ressort", f: 2.6, z: 0.45, a: g([30, 20, 76], [52, 20, 70], [-58, 84, 0, 12], [-2, 74, 0, 12], [14, 0, -8], [-22, 0, 8], [0, 8, 0])},
		{u: 94.7, d: 0.1, a: () => sautEsquive(t - 94.86, {dist: 0.01, h: 2.6, dur: 0.58}).a},
		// la foudre : projeté
		{u: 95.6, d: 0.08, c: "sortie", a: PEUR},
		{u: 95.82, d: 0.25, a: g([110, 70, 34], [130, 60, 30], [-92, 70, 0, 16], [-64, 40, 0, 16], [8, 0, 0], [6, 0, 12], [0, -30, 0])},
		{u: 96.08, c: "ressort", f: 3.4, z: 0.36, a: {...ASSIS, racine: [0, -20, 0]} as Angles4},
		{u: 96.24, d: 0.1, c: "sortie", a: g([96, 10, 100, 30], [90, 10, 104, 30], [-118, 132, 0, 6], [-112, 128, 0, 6], [26, 0, 0], [34, 0, 0])},
		{u: 96.66, d: 0.18, c: "sortie", a: KNEEL},
		{u: 96.92, c: "ressort", f: 3.2, z: 0.36, a: GARDE},
		// le vent : il résiste, avant-bras en barrage sous le menton, penché dans la rafale
		{u: 97.36, c: "ressort", f: 3.4, z: 0.4, a: (u: number) => g([52 + 4 * S(u * 31), 4, 96, 10], [58 + 4 * S(u * 27), 4, 100, 10], [-44, 40, 0, 10], [34, 10, 0, 10], [16, 0, 4 * S(u * 23)], [-4, 0, -6], [0, 16, 0])},
		{u: 98.5, d: 0.14, a: () => course(t)},
		{u: 102.95, c: "ressort", f: 3.2, z: 0.4, a: g([8, 24, 30, -40], [40, 16, 80], [-40, 46, 0, 9], [26, 14, 0, 9], [12, 0, -10], [-8, 6, 0])},
		{u: 104.48, c: "ressort", f: 3.4, z: 0.4, a: g([70, 4, 60], [-24, 22, 56, -20], [-40, 50, 0, 9], [10, 36, 0, 9], [4, 0, 24], [-8, -14, 6], [0, -4, 0])},
		// la paume : tout le corps passe dans le coup
		{u: 105.16, d: 0.13, c: "entree", a: g([-30, 26, 40], [112, -14, 2, 0, -50], [-48, 40, 0, 6], [34, 16, 0, 6], [10, 0, -24], [-8, 16, -4], [0, 14, 0])},
		{u: 105.95, c: "ressort", f: 1.8, z: 0.55, a: g([10, 14, 24], [40, 14, 34, -20], [6, 8, 0, 9], [-8, 10, 0, 9], [2, 0, -4], [-4, 0, -4])},
		{u: 108.1, c: "ressort", f: 2, z: 0.5, a: (u: number) => g([8, 12, 18 + 6 * S(u * 3)], [8, 12, 16], [-3, 6, 0, 8], [3, 5, 0, 8], [-6 + 2 * b, 0, 4 * S(u * 1.7)], [-30, 10 * S(u * 1.1), 6 * S(u * 1.3)])},
		{u: 108.8, d: 0.3, a: (u: number) => ({...course(t * 0.5), cou: [-14, 0, 5 * S(u * 3)]}) as Angles4},
		// il a rejoint Nao : essoufflé, penché sur lui
		{u: 110.75, c: "ressort", f: 2, z: 0.45, a: (u: number) => {const s = S(u * 6.6); return g([22 + 5 * s, 14, 46], [20 + 5 * s, 14, 40], [-20, 30, 0, 9], [12, 18, 0, 9], [12 + 5 * s, 0, 5], [-20 - 4 * s, 0, 8 * S(u * 1.6)]);}},
		// les lumières l'entourent : il se redresse, bras entrouverts
		{u: 112.75, d: 0.05, a: (u: number) => g([20 + 8 * S(u * 2.3), 30, 40], [22 - 8 * S(u * 2), 30, 44], [-6, 8, 0, 8], [6, 4, 0, 8], [-5, 0, 6 * S(u * 1.9)], [-24, 16 * S(u * 1.5), 10 * S(u * 2.1)])},
		{u: 115.9, c: "ressort", f: 2.4, z: 0.4, a: (u: number) => g([30 + 5 * S(u * 3), 40, 60, -40], [34 - 5 * S(u * 3), 40, 64, -40], [-6, 8, 0, 9], [6, 4, 0, 9], [-3, 0, 7 * S(u * 2.6)], [6, 14 * S(u * 2.4), 9 * S(u * 1.8)])},
		{u: 117.55, d: 0.1, c: "sortie", a: g([60, 66, 30], [64, 62, 34], [-10, 14, 0, 10], [12, 8, 0, 10], [-14, 0, 0], [-16, 0, -8], [0, -8, 0])},
		{u: 117.9, c: "ressort", f: 2.2, z: 0.45, a: (u: number) => g([18, 26, 46, -40], [20, 24, 50, -40], [-8, 12, 0, 9], [6, 6, 0, 9], [8, 0, 5 * S(u * 3)], [22 - 8 * k01(u, 0.3, 0.6), 0, 10 * S(u * 2.2)])},
		{u: 119.2, c: "ressort", f: 2.4, z: 0.4, a: (u: number) => g([14, 14, 30], [14, 14, 24], [-4, 8, 0, 8], [4, 6, 0, 8], [-6, 0, 10 + 3 * S(u * 2)], [-22, 28, 6 * S(u * 2)])},
		{u: 129.8, d: 0.05, a: (u: number) => g([36 + 5 * S(u * 1.9), 8, 52], [30, 10, 44 + 8 * S(u * 1.3)], [6, 106, -30, 8], [-72, 82, 0, 8], [14 - 8 * lis(k01(u, 0.8, 1.2)), 0, 6 * S(u * 1.7)], [26 - 34 * lis(k01(u, 0.8, 1.15)), 0, 8 * S(u * 1.5)])},
		{u: 134.1, d: 0.05, a: (u: number) => g([46 + 24 * lis(k01(u, 0.15, 0.6)) - 12 * lis(k01(u, 1.5, 2.3)), -8, 14, 0, 0], [8, 14, 24], [-26 + 16 * lis(k01(u, 1.3, 2.2)), 36 - 20 * lis(k01(u, 1.3, 2.2)), 0, 8], [20 - 14 * lis(k01(u, 1.3, 2.2)), 12, 0, 8], [16 - 20 * lis(k01(u, 1.1, 2.0)), 0, 4 * S(u * 2.4)], [8 - 10 * lis(k01(u, 1.1, 2)), 0, 9 * S(u * 2)])},
	]);
	// sol : tout ce qui n'est pas en l'air touche la piste
	const enAir = (t > 86.34 && t < 87.14) || (t > 94.82 && t < 95.45) || (t > 95.6 && t < 96.06);
	if (!enAir) a = poser(a); else a = ajRac(a, 0.15, 0);
	// rotations complètes (après la pose : 360° = 0°)
	if (t > 86.34 && t < 87.16) a = ajRac(a, 0, -360 * lis(k01(t, 86.34, 87.14)));
	if (t > 93.5 && t < 94.05) a = ajRac(a, 0, roulade(t - 93.5, {dist: 0, dur: 0.55}).tour ?? 0);
	if (t > 96.18 && t < 96.68) a = ajRac(a, 0, -360 * lis(k01(t, 96.18, 96.66)));
	const s = Math.max(0, t - 87.16);
	if (s > 0 && s < 1.4) a = ajCou(a, [0, 8 * S(s * 13) * Math.exp(-s * 3), 14 * S(s * 10) * Math.exp(-s * 2.2)]);
	return a;
};
export const eliEtat = (t: number): Etat => {
	let z = suite(t, [[86.3, 0.25], [93, 0.25], [108.8, 0.25], [109.5, 2.9], [110.7, 2.75], [129.7, 2.75], [129.85, 2.3], [133.9, 2.3], [134.2, 0]]);
	let x = suite(t, ELI_X);
	if (t >= 129.85 && t < 134.1) x = NX - 2.3;
	if (t >= 134.1) x = -0.95;
	if (t >= 134.1) z = 0.1;
	const air = t > 86.34 && t < 87.16 ? 2.7 * 4 * k01(t, 86.34, 87.16) * (1 - k01(t, 86.34, 87.16)) + 0.6 * (1 - k01(t, 86.34, 87.16)) * k01(t, 86.34, 86.45)
		: t > 94.86 && t < 95.45 ? 2.8 * 4 * k01(t, 94.86, 95.45) * (1 - k01(t, 94.86, 95.45))
		: t > 95.6 && t < 96.1 ? 1.5 * 4 * k01(t, 95.6, 96.1) * (1 - k01(t, 95.6, 96.1)) : 0;
	const hop = t < 84.92 ? 0.22 * Math.abs(S(t * PI2 * 2)) : (t > 85.1 && t < 85.85) || (t > 98.6 && t < 102.95) ? 0.28 * Math.abs(S(t * PI2 * 2.9)) : 0;
	const lacet = t < 108.8 ? -90 + 34 * lis(k01(t, 91.3, 91.45)) * (1 - lis(k01(t, 92.6, 92.76))) : t < 111.0 ? suite(t, [[108.8, -90], [109.2, -100], [110.5, -100], [111.0, -180]]) : t < 112.75 ? 172 : t < 119.2 ? 4 : t < 129.8 ? suite(t, [[119.2, 4], [119.7, 130], [125.4, 150]]) : t < 134.1 ? 172 : -90;
	const sq = 1 + rebondSq(t, 85.95, 0.06) + rebondSq(t, 86.35, 0.14, 3.2, 8) + rebondSq(t, 87.16, -0.22, 3.8, 7.5) + rebondSq(t, 94.05, -0.09) + rebondSq(t, 94.86, 0.1) + rebondSq(t, 95.45, -0.12) + rebondSq(t, 95.6, 0.12, 3.4, 8) + rebondSq(t, 96.1, -0.2, 3.8, 8) + rebondSq(t, 96.92, 0.07) + rebondSq(t, 105.3, 0.07) + rebondSq(t, 117.6, 0.08) + rebondSq(t, 90.45, 0.07);
	return {nom: "Eli", tn: ELI, t, p: [x, air + hop, z], lacet, a: poseEli(t), parle: 0, sq, vif: 1.6, ampl: 0.45, parties: TCV, humeur: "nerveux",
		ouverts: (t > 86.3 && t < 87.3) || (t > 95.55 && t < 96.2) || (t > 101 && t < 105.6),
		expr: [[0, "determine"], [86.33, "choque"], [87.2, "douleur"], [88.3, "malheureux"], [89.45, "determine"], [95.58, "choque"], [96.1, "douleur"], [96.8, "determine"], [99.5, "determine"], [105.5, "surpris"], [108.2, "surpris"], [110.8, "triste"], [112.9, "surpris"], [117.7, "choque"], [118.4, "surpris"], [119.5, "triste"], [129.8, "triste"], [130.9, "surpris"], [132.2, "emu"], [134.2, "sourire"]]};
};

// ================================================================ Nao
const CALME = g([6, 8, 14, 0, 4], [4, 7, 12, 0, 4], [-4, 6, 0, 8], [5, 3, 0, 8], [-2, 0, 3], [4, 0, 8]);
const calme = (u: number) => g([6 + 3 * S(u * 2.3), 8, 14], [6 - 3 * S(u * 2), 8, 14], [-4, 6, 0, 8], [5, 3, 0, 8], [-2 + 1.5 * S(u * 3.1), 0, 5 * S(u * 1.9)], [3, 4 * S(u * 1.3), 10 * S(u * 1.6)]);
/** la chute au ralenti : temps de chute (s réelles) à partir de l'impact (105,3) ; vitesse 0,35 de 105,6 à 108 */
export const chute = (t: number) => Math.pow(cl((t - 105.3) / 2.3), 1.35);
const couche = (u: number) => g([-6, 13, 16], [8, 40, 40], [-14, 26, 0, 10], [-2, 6, 0, 12], [-2, 0, 3 * S(u * 1.3)], [8, -6, 8]);
const poseNao = (t: number): Angles4 => {
	const base = cles(t, [
		{u: -99, a: calme},
		// « Deux. » : il pivote et l'effleure
		{u: 85.92, d: 0.14, c: "sortie", a: g([30, 60, 80, 0], [10, 20, 30], [-30, 34, 0, 8], [22, 18, 0, 8], [2, 0, -22], [6, 34, 6])},
		{u: 86.14, c: "ressort", f: 4.5, z: 0.38, a: g([86, 6, 8, 0, -44], [-16, 24, 30], [-34, 30, 0, 8], [28, 12, 0, 8], [6, 0, 20], [4, 8, -6])},
		{u: 86.75, c: "ressort", f: 2.2, z: 0.45, a: calme},
		// « Relève-toi » : un pas, le menton haut, la main qui invite
		{u: 88.12, c: "ressort", f: 3, z: 0.38, a: (u: number) => g([14, 14, 26], [44 + 8 * S(u * 7), 10, 70, -60], [-12, 14, 0, 8], [10, 6, 0, 8], [6, 0, -6], [14, 0, 10 * S(u * 3.4)])},
		{u: 89.06, c: "ressort", f: 2.8, z: 0.4, a: (u: number) => g([8, 12, 18], [6, 30, 100, 60], [-6, 8, 0, 9], [6, 4, 0, 9], [-4, 0, 8], [12, 0, -12 + 5 * S(u * 4)])},
		{u: 91.3, c: "ressort", f: 2, z: 0.5, a: calme},
		// feu
		{u: 92.6, d: 0.04, a: () => lancerFeu(t - 93.05, {depart: CALME})},
		// glace : le bras frappe vers le sol
		{u: 93.95, d: 0.1, a: () => lancerFeu(t - 94.35, {depart: CALME, variante: "forge"})},
		// foudre : le bras monte au ciel puis désigne
		{u: 95.25, d: 0.22, c: "sortie", a: g([-34, 24, 104], [30, 30, 60], [-14, 20, 0, 9], [12, 8, 0, 9], [-6, 0, -24], [4, 18, 0])},
		{u: 95.56, c: "ressort", f: 4.6, z: 0.36, a: g([66, 6, 6, 0, -30], [10, 30, 50], [-30, 26, 0, 9], [24, 10, 0, 9], [10, 0, 16], [8, -8, 0])},
		{u: 96.5, c: "ressort", f: 2, z: 0.5, a: calme},
		// vent : le bras armé contre le corps puis il balaie
		{u: 96.98, d: 0.2, c: "sortie", a: g([70, -34, 80, 0], [10, 20, 30], [-10, 16, 0, 9], [10, 6, 0, 9], [2, 0, -26], [4, 22, 6])},
		{u: 97.28, c: "ressort", f: 3.6, z: 0.36, a: g([86, 66, 6, 0, -30], [-10, 24, 30], [-26, 22, 0, 9], [20, 10, 0, 9], [4, 0, 24], [2, -18, -6])},
		// les veines montent : il grimace, se tient l'épaule
		{u: 97.9, c: "ressort", f: 3.4, z: 0.4, a: (u: number) => g([8 + 2 * tremble(u, 3), 18, 40], [14, -30, 70, 20], [-14, 24, 0, 9], [10, 18, 0, 9], [11 + 1.5 * tremble(u, 5), 0, -8], [4 - 8 * k01(u, 0.45, 0.65), 0, -14 + 2 * tremble(u, 7)])},
		{u: 98.6, c: "ressort", f: 2.4, z: 0.45, a: calme},
		// le mur : le bras se lève d'un coup
		{u: 99.0, d: 0.2, c: "sortie", a: g([-24, 20, 70], [30, 20, 60], [-14, 24, 0, 9], [12, 14, 0, 9], [12, 0, -14], [10, 0, 0])},
		{u: 99.26, c: "ressort", f: 3.4, z: 0.36, a: (u: number) => g([142 + 2 * tremble(u, 2), 26, 14], [16, 34, 40], [-30, 30, 0, 9], [24, 8, 0, 9], [-8, 0, 8], [-6, -6, 4])},
		// il ouvre le mur : bras tendu au milieu, puis balayé de côté
		{u: 101.14, d: 0.18, c: "sortie", a: g([90, -30, 20, 0], [20, 26, 40], [-30, 30, 0, 9], [24, 8, 0, 9], [4, 0, -18], [0, 8, 0])},
		{u: 101.45, c: "ressort", f: 3.6, z: 0.38, a: g([86, 82, 8, 0, -20], [8, 30, 30], [-24, 24, 0, 9], [20, 10, 0, 9], [-2, 0, 20], [-2, -14, -8])},
		{u: 102.55, c: "ressort", f: 2.6, z: 0.45, a: g([48, 12, 96, 20], [56, 10, 90, 20], [-22, 30, 0, 9], [16, 22, 0, 9], [8, 0, 4], [2, 0, 0])},
		// « Maintenant. » : il baisse sa garde, bras qui s'ouvrent
		{u: 103.16, c: "ressort", f: 2.8, z: 0.34, a: (u: number) => g([16, 46 + 3 * S(u * 3), 8, -80], [16, 48 + 3 * S(u * 3), 8, -80], [-4, 6, 0, 10], [6, 4, 0, 10], [-7, 0, 3], [6, 0, 10 - 5 * k01(u, 0.2, 0.8)])},
		// frappé : sursaut, puis il part en arrière
		{u: 105.3, d: 0.1, c: "sortie", a: g([96, 36, 30], [110, 40, 26], [-24, 20, 0, 9], [-6, 10, 0, 10], [-12, 0, 0], [20, 0, -6])},
		{u: 105.55, d: 1.8, a: g([128, 56, 34], [112, 70, 44], [-46, 62, 0, 10], [-14, 30, 0, 12], [-10, 0, -6], [-22, 0, 10])},
		{u: 107.7, c: "ressort", f: 2.4, z: 0.45, a: couche},
		// couché : respiration, la tête tourne vers Eli
		{u: 127.4, c: "ressort", f: 1.4, z: 0.6, a: (u: number) => ({...couche(u), cou: [10 + 2 * S(u * 2.6), -26, 6 + 3 * S(u * 1.7)], taille: [-2 + 2 * S(u * 2.6), 0, 0]}) as Angles4},
		{u: 132.3, c: "ressort", f: 2, z: 0.4, a: (u: number) => ({...couche(u), cou: [2 + 3 * S(u * 4.6), -22, -10 + 6 * S(u * 2.8)], taille: [3 + 2 * S(u * 3.4), 0, 0], brasG: [30, 30, 70]}) as Angles4},
		// il prend la main et se relève
		{u: 134.5, c: "ressort", f: 2.4, z: 0.42, a: g([-20, 30, 20], [72, -4, 12], [-30, 50, 0, 8], [-10, 20, 0, 10], [14, 0, 0], [-10, 0, 4])},
		{u: 136.0, c: "ressort", f: 2.2, z: 0.42, a: (u: number) => g([8, 12, 18], [52 + 5 * S(u * 9) * Math.exp(-u * 2), -4, 24], [-6, 10, 0, 8], [6, 6, 0, 8], [2, 0, 4 * S(u * 2)], [4, 0, 12])},
	]);
	let a = base;
	if (t < 105.3 || t >= 136) a = poser(a);
	else {
		// au ralenti : la pose au sol reste posée, le reste suit la chute
		const k = t < 134.6 ? 1 - chute(t) : lis(k01(t, 134.7, 135.9));
		const p = poser(a);
		a = {...a, racine: [(a.racine?.[0] ?? 0) + ((p.racine?.[0] ?? 0) - (a.racine?.[0] ?? 0)) * k, a.racine?.[1] ?? 0, a.racine?.[2] ?? 0]};
	}
	return a;
};
export const veinesNao = (t: number) => suite(t, [[93, 0.62], [94.4, 0.68], [95.6, 0.72], [97.9, 0.76], [98.5, 1.0], [127.2, 1.0], [129.6, 0.18]]);
export const naoEtat = (t: number): Etat => {
	const x = suite(t, [[86.1, -4.0], [86.3, -4.2], [88.1, -4.2], [105.3, NX], [105.65, NX + 0.3], [107.9, PIED_NAO]]);
	const z = suite(t, [[85.9, 0.25], [86.16, -0.9], [86.8, -0.9], [88.3, 0.25]]);
	const c = t < 134.6 ? chute(t) : 1 - lis(k01(t, 134.7, 135.9));
	const y = 0.5 * lis(k01(c, 0.55, 1));
	const lacet = suite(t, [[85.9, 90], [86.12, 45], [86.75, 48], [87.6, 90]]);
	const veines = veinesNao(t);
	const gueri = t >= 125.4;
	const tn = gueri ? {...NAO_GUERI, extraBuste: veines > 0.3 ? naoBandage({veines, t}).extraBuste : undefined} as Tenue4
		: naoBandage({veines, lueurs: 1, sortie: k01(t, 105.6, 108.2), tombe: lis(k01(t, 124.2, 125.35)), t, teinte: lueurBras(t)?.c, teinteK: lueurBras(t)?.k});
	const sq = 1 + rebondSq(t, 86.15, 0.06) + rebondSq(t, 93.05, 0.07) + rebondSq(t, 94.35, -0.06) + rebondSq(t, 95.56, -0.07) + rebondSq(t, 97.28, 0.07) + rebondSq(t, 99.26, 0.1, 3.2, 7) + rebondSq(t, 101.34, 0.06) + rebondSq(t, 105.3, -0.1, 4, 9) + rebondSq(t, 135.9, -0.06);
	const couchee = t > 106.5 && t < 135;
	return {nom: "Nao", tn, t, p: [x, y, z], lacet, a: poseNao(t), incline: c > 0.001 ? [-90 * c, 0] : undefined, parle: en("nao", t), sq: couchee ? 1 : sq,
		vif: couchee ? 0.6 : 1.6, ampl: couchee ? 0.15 : 0.45, parties: couchee ? ["cou"] : TCV, humeur: "calme", ouverts: t > 99 && t < 105.7,
		expr: [[0, "calme"], [86.0, "malice"], [87.4, "calme"], [88.12, "moqueur"], [89.9, "calme"], [92.6, "determine"], [96.4, "calme"], [97.95, "douleur"], [98.65, "determine"], [102.6, "calme"], [103.05, "tendre"], [104.3, "calme"], [105.3, "surpris"], [106.6, "tendre"], [108.4, "calme"], [127.6, "calme"], [128.9, "sourire"], [132.3, "tendre"], [133.3, "sourire"], [134.6, "joie"]]};
};

// ================================================================ les pouvoirs du bras droit (couleur sur le bandage)
export const POUVOIRS: [number, number, string][] = [[85.95, 86.6, "#a8ffd0"], [92.65, 93.5, "#ff7a1a"], [94.05, 94.85, "#5ae6ff"], [95.25, 96.0, "#b47aff"], [96.98, 97.85, "#a8ffd0"], [99.0, 101.0, "#ff7a1a"], [101.05, 102.3, "#ff7a1a"]];
export const lueurBras = (t: number): {c: string; k: number} | null => {
	for (const [a, b, c] of POUVOIRS) if (t >= a && t <= b) return {c, k: lis(k01(t, a, a + 0.18)) * (1 - lis(k01(t, b - 0.25, b)))};
	return null;
};
/** Points (épaule, coude, main) du bras droit de Nao à l'instant `t`. */
export const brasNao = (t: number) => {const b = squel(naoEtat(t)).bras[1]; return {epaule: b.epaule.toArray() as V3, coude: b.coude.toArray() as V3, main: b.main.toArray() as V3};};

// ================================================================ les 47 lumières
const h1 = (i: number, s = 1) => {const x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return x - Math.floor(x);};
const mx3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export const naissanceL = (i: number) => 105.62 + ((i * 29) % 47) * 0.036;
const cacheD: V3[] = [];
const depart = (i: number): V3 => {
	if (!cacheD[i]) {
		const br = brasNao(naissanceL(i)), u = h1(i, 9);
		cacheD[i] = u < 0.5 ? mx3(br.epaule, br.coude, 0.2 + u * 1.6) : mx3(br.coude, br.main, (u - 0.5) * 2);
	}
	return cacheD[i];
};
const CIBLES = () => ciblesFouleMV(47);
/** la poitrine d'Eli (il est à `NX - 1.9`, tourné vers +z) */
export const POITRINE: V3 = [NX - 1.9, 2.55, 2.75];
export const TETE_ELI: V3 = [NX - 1.9, 3.6, 2.75];
const spirale = (i: number, t: number): V3 => {
	const a = i * 2.39996 + t * (0.75 + 0.3 * h1(i, 4)), r = 0.9 + 3.6 * h1(i, 1);
	return [NX - 1.4 + Math.cos(a) * r, 3.6 + 7.4 * h1(i, 2) + 0.3 * S(t * 2 + i) + 0.55 * Math.max(0, t - 107), Math.sin(a) * r * 0.8];
};
const orbite = (i: number, t: number): V3 => {
	const a = i * 2.39996 + t * (1.0 + 0.5 * h1(i, 5)) * (i % 2 ? 1 : -1), r = 1.9 + 2.1 * h1(i, 1);
	return [POITRINE[0] + Math.cos(a) * r, 5.0 + 3.2 * h1(i, 2) + 0.35 * S(t * 2.4 + i * 1.7), POITRINE[2] + Math.sin(a) * r * 0.8];
};
const hesite = (i: number, t: number): V3 => {
	const a = i * 2.39996 + t * (0.5 + 0.4 * h1(i, 6)) * (i % 2 ? 1 : -1), av = S((t - 115.9) * PI2 * 0.9 + h1(i, 7) * 1.5);
	const r = 1.5 + 1.0 * h1(i, 1) - 0.45 * av;
	const h = Math.sin(a) * r;
	return [POITRINE[0] + Math.cos(a) * r * 1.15, POITRINE[1] + (h > 0 ? h * 0.1 : h * 0.6), POITRINE[2] + 1.5 + 0.7 * h1(i, 3) - 0.45 * av];
};
export const tTraverse = (i: number) => 117.45 + ((i * 17) % 47) * 0.022;
/** Lumière `i` à l'instant `t` : position, taille (0 = absente), éclair d'arrivée. */
export const lumiere = (i: number, t: number): {p: V3; s: number; flash: number; c: string} => {
	const c = COULEURS_47[i], tb = naissanceL(i);
	if (t < tb) return {p: depart(i), s: 0, flash: 0, c};
	const d = depart(i), u = 1 - Math.pow(1 - cl((t - tb) / 2.2), 2.2);
	let p = mx3(d, spirale(i, t), u);
	p = [p[0] + Math.cos(i * 2.4) * 1.4 * S(Math.PI * cl((t - tb) / 0.7)), p[1], p[2] + (0.6 + 1.4 * h1(i, 8)) * S(Math.PI * cl((t - tb) / 0.9))];
	if (t > 110.9) p = mx3(p, orbite(i, t), lis(k01(t, 110.9, 112.9)));
	if (t > 115.1) p = mx3(p, hesite(i, t), lis(k01(t, 115.1, 115.9)));
	if (t > 110.6 && t < 117.45) {
		const dx = p[0] - TETE_ELI[0], dy = p[1] - TETE_ELI[1], dz = p[2] - TETE_ELI[2], l = Math.hypot(dx, dy, dz) || 1;
		if (l < 1.8) p = [TETE_ELI[0] + (dx / l) * 1.8, TETE_ELI[1] + (dy / l) * 1.8, TETE_ELI[2] + (dz / l) * 1.8];
	}
	const tt = tTraverse(i);
	if (t > tt) {
		// à travers lui sans s'arrêter : devant -> poitrine -> derrière
		const k = k01(t, tt, tt + 0.62), de = hesite(i, tt), mil: V3 = [POITRINE[0] + (h1(i, 11) - 0.5) * 0.7, POITRINE[1] + (h1(i, 12) - 0.5) * 0.8, POITRINE[2]];
		const fin: V3 = [POITRINE[0] + (h1(i, 13) - 0.5) * 4.5, POITRINE[1] + 0.6 + 2.6 * h1(i, 14), POITRINE[2] - 3.2 - 1.5 * h1(i, 15)];
		p = k < 0.5 ? mx3(de, mil, (k * 2) ** 1.5) : mx3(mil, fin, 1 - (1 - (k - 0.5) * 2) ** 1.8);
	}
	const t0 = 119.0 + ((i * 11) % 47) * 0.01;
	if (t > t0) {
		const dur = 1.2 + 0.7 * h1(i, 16), k = cl((t - t0) / dur), cible = CIBLES()[i];
		const s = 1 - Math.pow(1 - Math.pow(k, 1.15), 1.7), arc = 7 * s * (1 - s) * (1 + h1(i, 17));
		p = mx3(p, cible, s);
		p = [p[0], p[1] + arc, p[2]];
		return {p, s: k >= 1 ? 0 : 1, flash: k >= 1 ? Math.exp(-(t - t0 - dur) * 4) : 0, c};
	}
	return {p, s: lis(k01(t, tb, tb + 0.3)), flash: 0, c};
};
export {ressortT, lancerAir, C};
