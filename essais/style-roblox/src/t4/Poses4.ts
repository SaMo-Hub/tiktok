// Poses toutes faites du style t4 (16/12/2026) : petit jeu réutilisable et combinable, relevé sur les gestes de « The Black Orb »
// (out/t4/ref/rig/). Chaque pose est une fonction du temps (cycle de course, rire qui secoue, coup qui part) qui renvoie des
// `Angles4` ; `enchainer` passe d'une pose à l'autre avec un ressort (léger dépassement, comme `lev()` de Lanterne.tsx) ;
// `auSol` descend le corps pour que le point le plus bas touche le sol (à genoux, assis, couché).
// Conventions (degrés) : voir `Angles4` dans Perso4.tsx — bras [lever, écarter, coude, torsion, poignet, poignet latéral],
// jambe [hanche (- = cuisse en avant), genou (+ = tibia en arrière), cheville, écart], taille [avant, côté, torsion],
// racine [dy, avant, côté] (tout le corps autour du bassin).
import * as THREE from "three";
import {spring} from "remotion";
import type {Angles4} from "./Perso4";
import {matricePli, pliBout, pliTaille} from "./Membres4";

const rad = THREE.MathUtils.degToRad;
type N6 = [number, number, number, number, number, number];
type N4 = [number, number, number, number];
type N3 = [number, number, number];
/** Forme pleine (toutes les composantes) : pour mélanger deux poses composante par composante. */
type Plein = {cou: N3; brasD: N6; brasG: N6; jambeD: N4; jambeG: N4; buste: [number, number]; taille: N3; racine: N3; epaules: N3};
const plein = (a: Angles4): Plein => {
	const b = (x?: number[]): N6 => [x?.[0] ?? 0, x?.[1] ?? 0, x?.[2] ?? 0, x?.[3] ?? 0, x?.[4] ?? 0, x?.[5] ?? 0];
	const j = (x?: number | number[]): N4 => (Array.isArray(x) ? [x[0] ?? 0, x[1] ?? 0, x[2] ?? 0, x[3] ?? 0] : [x ?? 0, 0, 0, 0]);
	return {cou: [a.cou?.[0] ?? 0, a.cou?.[1] ?? 0, a.cou?.[2] ?? 0], brasD: b(a.brasD), brasG: b(a.brasG), jambeD: j(a.jambeD), jambeG: j(a.jambeG),
		buste: [a.buste?.[0] ?? 0, a.buste?.[1] ?? 0], taille: [a.taille?.[0] ?? 0, a.taille?.[1] ?? 0, a.taille?.[2] ?? 0], racine: [a.racine?.[0] ?? 0, a.racine?.[1] ?? 0, a.racine?.[2] ?? 0], epaules: [a.epaules?.[0] ?? 0, a.epaules?.[1] ?? 0, a.epaules?.[2] ?? 0]};
};
const versAngles = (p: Plein): Angles4 => ({...p});
const CLES = ["cou", "brasD", "brasG", "jambeD", "jambeG", "buste", "taille", "racine", "epaules"] as const;
export type Partie = (typeof CLES)[number];

/** Mélange a → b (k = 0 : a, 1 : b ; k peut dépasser 1 ou passer sous 0 : dépassement du ressort). */
export const melanger = (a: Angles4, b: Angles4, k: number, parties: readonly Partie[] = CLES): Angles4 => {
	const A = plein(a), B = plein(b), R = plein(a) as unknown as Record<Partie, number[]>;
	for (const c of parties) R[c] = (A[c] as number[]).map((v, i) => v + ((B[c] as number[])[i] - v) * k);
	return versAngles(R as unknown as Plein);
};
/** Combine deux poses : `b` remplace `a` pour les parties données (ex. jambes de `courir` + bras de `coupDePoing`). */
export const combiner = (a: Angles4, b: Angles4, parties: readonly Partie[]): Angles4 => melanger(a, b, 1, parties);
/** Miroir gauche/droite (le même geste de l'autre main). */
export const miroir = (a: Angles4): Angles4 => {
	const p = plein(a);
	return versAngles({cou: [p.cou[0], -p.cou[1], -p.cou[2]], brasD: p.brasG, brasG: p.brasD, jambeD: p.jambeG, jambeG: p.jambeD,
		buste: [p.buste[0], -p.buste[1]], taille: [p.taille[0], -p.taille[1], -p.taille[2]], racine: [p.racine[0], p.racine[1], -p.racine[2]], epaules: p.epaules});
};

// ---------------------------------------------------------------- sol
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const T = (x: number, y: number, z: number) => new THREE.Matrix4().makeTranslation(x, y, z);
const E = (x: number, y: number, z: number, o: THREE.EulerOrder = "XYZ") => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rad(x), rad(y), rad(z), o));
/** Décalage vertical qui pose le point le plus bas du corps (pieds, genoux, fesses, dos, tête) sur le sol (repère du
 *  personnage, sans `incline`). Bras ignorés. */
export const auSol = (a: Angles4): number => {
	const p = plein(a);
	const R = T(0, 2, 0).multiply(E(p.racine[1], 0, p.racine[2])).multiply(T(0, -2, 0));
	let bas = Infinity;
	const pts = (m: THREE.Matrix4, l: THREE.Vector3[]) => {for (const v of l) bas = Math.min(bas, v.clone().applyMatrix4(m).y);};
	const coins = (y: number, dx = 0.5, dz = 0.5) => [V(-dx, y, -dz), V(dx, y, -dz), V(-dx, y, dz), V(dx, y, dz)];
	for (const [c, j] of [[-1, p.jambeD], [1, p.jambeG]] as [number, N4][]) {
		const L = R.clone().multiply(T(0.5 * c, 2, 0)).multiply(E(j[0], 0, j[3] * c));
		pts(L, coins(-0.95));
		const K = L.clone().multiply(T(0, -0.95, 0)).multiply(E(j[1], 0, 0)).multiply(T(0, 0.95, 0));
		pts(K, coins(-0.95)); pts(K, coins(-1.6));
		const pb = pliBout(j[2], 0, true);
		pts(pb ? K.clone().multiply(matricePli(pb, -1)) : K, coins(-2));
	}
	const B = R.clone().multiply(T(0, 2, 0)).multiply(E(p.buste[0], p.buste[1], 0));
	pts(B, [...coins(0, 1, 0.5), ...coins(0.62, 1, 0.5)]);
	const pT = pliTaille(p.taille), H = pT ? B.clone().multiply(matricePli(pT)) : B;
	pts(H, coins(2, 1, 0.5));
	const tete = V(0, 2.6, 0).applyMatrix4(H.clone().multiply(T(0, 2, 0)).multiply(E(p.cou[0], p.cou[1], p.cou[2])).multiply(T(0, -2, 0)));
	bas = Math.min(bas, tete.y - 0.62);
	return -bas;
};

// ---------------------------------------------------------------- poses
export type OptionsPose = {
	/** Vitesse des cycles (1 = normale). */ vitesse?: number;
	/** Force du geste (0 = repos, 1 = pose complète). */ force?: number;
	/** -1 = geste de l'autre main (miroir). */ cote?: 1 | -1;
	/** Pose le corps au sol (défaut : oui). */ sol?: boolean;
	/** Décalage de phase des cycles (s), pour que deux personnages ne courent pas au même pas. */ phase?: number;
};
const S = Math.sin, PI2 = Math.PI * 2;
const pos = (x: number) => Math.max(0, x);
const k01 = (x: number, a: number, b: number) => Math.min(1, Math.max(0, (x - a) / (b - a)));
const doux = (x: number) => x * x * (3 - 2 * x);

const REPOS: Angles4 = {brasD: [3, 3, 8, 0, 4], brasG: [3, 3, 8, 0, 4], cou: [2, 0, 0]};
// Règle (retour de Sacha, 16/12/2026) : le pli de la taille reste discret, comme un R15 (torsion ≤ 10°, 20° pour un coup ; pli ≤ 25°
// sauf `epuise`) ; une inclinaison du corps entier passe par `racine`, pas par la taille.
const GARDE: Angles4 = {brasD: [62, 2, 105, 32, 12], brasG: [46, 4, 118, 34, 12], jambeD: [-26, 30, 0, 6], jambeG: [16, 22, 0, 6], taille: [6, 0, 10], cou: [-4, -10, 0]};
const FRAPPE: Angles4 = {brasD: [88, -6, 6, 0, 0], brasG: [50, 4, 122, 36, 12], jambeD: [-30, 26, 0, 6], jambeG: [20, 16, 0, 6], taille: [8, 0, 20], cou: [-6, -18, 0]};

const POSES = {
	repos: () => REPOS,
	garde: (t: number) => {const b = S(t * PI2 * 1.4); return melanger(GARDE, {...GARDE, taille: [8, 0, 10], jambeD: [-28, 36, 0, 6], jambeG: [14, 28, 0, 6]}, 0.5 + 0.5 * b);},
	/** Coup de poing droit qui part toutes les 1,1 s : recul (0-0,12 s), frappe (0,12-0,2), tenue, retour en garde. */
	coupDePoing: (t: number) => {
		const u = t % 1.1, recul = u < 0.12 ? S((u / 0.12) * Math.PI / 2) : 0;
		const frappe = u < 0.12 ? -0.25 * recul : u < 0.2 ? doux(k01(u, 0.12, 0.2)) * 1.08 : u < 0.5 ? 1 + 0.08 * Math.exp(-(u - 0.2) * 18) : 1 - doux(k01(u, 0.5, 0.9));
		return melanger(GARDE, FRAPPE, frappe);
	},
	/** Bras tendu, main cassée vers le haut (paume vers l'avant), buste en avant, fente. */
	lancerSort: (t: number) => {const v = S(t * 40) * 1.2;
		return {brasD: [84 + v, -4, 4, 0, -48 + v * 2], brasG: [24, 26, 38, 0, 8], taille: [10, 0, 10], jambeG: [-40, 42, 0, 4], jambeD: [24, 10, 0, 4], cou: [-12, -14, 0]} as Angles4;},
	/** Course (cycle de 0,67 s), relevée sur une vraie foulée : bras en opposition (épaule de +62° à -58° ; bras avant plié à
	 *  95°, main au menton ; bras arrière plié à 50°, main derrière la hanche), cuisse avant levée à ~75° (genou haut, tibia
	 *  presque vertical), jambe arrière tendue à ~35° (pied qui pousse), corps penché de 10° (racine). Sinus « durci » : peu de
	 *  temps jambes jointes. Phase : bras gauche avec la jambe droite. */
	courir: (t: number) => {const ph = t * PI2 * 1.5, dur = (x: number) => Math.sign(x) * Math.pow(Math.abs(x), 0.45);
		const jambe = (p: number): [number, number, number, number] => [-20 - 55 * dur(S(p)), 12 + 56 * pos(S(p + Math.PI / 6)), 0, 2];
		// bras avant : épaule +62°, coude 95° (main au menton) ; bras arrière : épaule -58°, coude 50° (main derrière la hanche)
		const s = dur(S(ph)), bras = (k: number): [number, number, number, number, number] => [2 + 60 * k, 8, 95 - 45 * pos(-k), 6, 4];
		return {jambeD: jambe(ph), jambeG: jambe(ph + Math.PI), brasD: bras(-s), brasG: bras(s),
			racine: [0, 10, 0], taille: [2, 0, 6 * s], cou: [-10, -4 * s, 0]} as Angles4;},
	/** Marche (cycle de 1,1 s) : même logique que la course, amplitude réduite, corps droit. */
	marcher: (t: number) => {const ph = t * PI2 * 0.9, s = S(ph);
		const jambe = (p: number): [number, number, number, number] => [-4 - 24 * S(p), 4 + 34 * pos(S(p + Math.PI / 4)), 0, 0];
		const bras = (k: number): [number, number, number, number, number] => [2 + 26 * k, 4, 22 + 12 * k, 0, 4];
		return {jambeD: jambe(ph), jambeG: jambe(ph + Math.PI), brasD: bras(-s), brasG: bras(s), racine: [0, 2, 0], taille: [1, 0, 3 * s], cou: [0, -3 * s, 0]} as Angles4;},
	/** Chute en arrière : bascule de 0,55 s (accélérée), rebond, puis couché sur le dos. */
	chuteArriere: (t: number) => {const u = k01(t, 0, 0.55), k = u * u, rb = t > 0.55 ? Math.exp(-(t - 0.55) * 7) * S((t - 0.55) * 22) : 0;
		return {racine: [0, -88 * k + 6 * rb, 0], brasD: [40 + 70 * k, 30 + 20 * k, 30, 0, -10], brasG: [30 + 90 * k, 34 + 20 * k, 40, 0, -10],
			jambeD: [-30 * k - 10 * rb, 30 * k, 0, 6], jambeG: [-10 * k, 50 * k, 0, 6], taille: [10 * k, 0, 0], cou: [30 * k - 10 * rb, 0, 0]} as Angles4;},
	/** À genoux (les deux genoux au sol), dos un peu rond, tête basse. */
	aGenoux: (t: number) => {const r = S(t * PI2 * 0.4);
		return {jambeD: [2, 94, -40, 4], jambeG: [2, 94, -40, 4], taille: [10 + 2 * r, 0, 0], cou: [16, 0, 0], brasD: [10, 6, 24, 10, 8], brasG: [10, 6, 24, 10, 8]} as Angles4;},
	/** Un genou à terre (genou droit au sol, pied gauche devant), poings serrés : la pose de combat de la référence. */
	unGenou: (t: number) => {const r = S(t * PI2 * 0.5);
		return {jambeD: [6, 96, -30, 4], jambeG: [-64, 66, 0, 6], taille: [8 + r, 0, 0], cou: [-6, -4, 0], brasD: [30, 10, 90, 20, 10], brasG: [44, 8, 100, 20, 10]} as Angles4;},
	/** Assis (siège à 0,55 du sol quand les pieds touchent le sol), mains sur les cuisses. */
	assis: () => ({jambeD: [-88, 88, 0, 4], jambeG: [-88, 88, 0, 4], taille: [-4, 0, 0], brasD: [34, 6, 46, 12, 14], brasG: [34, 6, 46, 12, 14], cou: [4, 0, 0]} as Angles4),
	/** Penseur (refait le 16/12/2026, sans triche ni pli extrême : la version à épaules déplacées faisait un bras « élastique ») :
	 *  bras droit levé à 30°, coude plié à 118°, poignet replié de 32° : poing sous le menton, sur le côté du visage (jamais devant les yeux ni la bouche) ; bras gauche le long du corps ;
	 *  tête baissée et inclinée vers le poing. Se lit mieux de trois quarts. */
	penseur: (t: number) => ({brasD: [30, -10, 118, 26, 32], brasG: [4, 6, 10], taille: [3, 0, 0], cou: [10 + S(t * 1.3) * 1.5, -6, 12]} as Angles4),
	/** Bras croisés : avant-bras à plat devant la poitrine, l'un sur l'autre, mains rentrées vers les biceps opposés, épaules
	 *  remontées. Triche : épaules rapprochées et avancées (les avant-bras sont trop courts pour la largeur du torse). */
	brasCroises: (t: number) => ({epaules: [0.75, 0.12, 0.6], brasD: [44, 4, 96, 95, 45], brasG: [28, 4, 92, 95, 45], taille: [-3, 0, 0], cou: [-4 + S(t * 1.1), 0, 0]} as Angles4),
	/** Rire : épaules qui sautent (5 par seconde), tête rejetée, mains sur le ventre. */
	rire: (t: number) => {const f = Math.abs(S(t * PI2 * 2.5));
		return {taille: [-10 + 4 * f, 0, 0], cou: [-24 + 6 * f, 0, 4], brasD: [16 + 8 * f, 18, 72, 80, 10], brasG: [16 + 8 * f, 18, 72, 80, 10], jambeD: [0, 4], jambeG: [0, 4]} as Angles4;},
	pointer: (t: number) => ({brasD: [86 + S(t * 3) * 1.5, 6, 0, 0, 4], brasG: [6, 4, 14, 0, 4], taille: [2, 0, 10], cou: [-2, -8, 0]} as Angles4),
	/** Poing levé : bras droit tendu vers le ciel, petit coup de pompe. */
	poingLeve: (t: number) => {const b = pos(S(t * PI2 * 1.2));
		return {brasD: [166 - 10 * b, 10, 20 + 16 * b, 0, -6], brasG: [10, 8, 30, 0, 4], taille: [-6 - 2 * b, -5, 0], cou: [-12, 0, 0]} as Angles4;},
	/** Épuisé : penché, mains sur les genoux, souffle court. */
	epuise: (t: number) => {const r = S(t * PI2 * 1.3);
		return {taille: [26 + 3 * r, 0, 0], buste: [24, 0], jambeD: [-24, 34, 0, 8], jambeG: [-24, 34, 0, 8], brasD: [40 + r, 4, 4, 30, 30], brasG: [40 + r, 4, 4, 30, 30], cou: [-34, 0, 0]} as Angles4;},
} satisfies Record<string, (t: number) => Angles4>;
export type NomPose = keyof typeof POSES;
export const NOMS_POSES = Object.keys(POSES) as NomPose[];

/** Angles d'une pose au temps `t` (secondes depuis le début de la pose, pour les gestes et les cycles). */
export const pose = (nom: NomPose, t = 0, o: OptionsPose = {}): Angles4 => {
	let a = POSES[nom]((t + (o.phase ?? 0)) * (o.vitesse ?? 1));
	if (o.force !== undefined && o.force !== 1) a = melanger(REPOS, a, o.force);
	if (o.cote === -1) a = miroir(a);
	return o.sol === false ? a : poser(a);
};
/** Ajoute à `racine[0]` le décalage qui pose le corps au sol. */
export const poser = (a: Angles4): Angles4 => {const p = plein(a), dy = auSol({...a, racine: [0, p.racine[1], p.racine[2]]}); return {...a, racine: [p.racine[0] + dy, p.racine[1], p.racine[2]]};};

/** Ressort 0 → 1 avec léger dépassement (comme `lev()` de Lanterne.tsx : courte anticipation puis ressort). */
export const ressort = (u: number, raideur = 150, anticipation = true) => {
	if (u <= 0) return 0;
	const s = spring({frame: Math.max(0, u - 0.08) * 30, fps: 30, config: {damping: 9, stiffness: raideur, mass: 0.55}});
	return s - (anticipation && u < 0.1 ? 0.1 * S((u / 0.1) * Math.PI) : 0);
};
export type Etape = {t: number; pose: NomPose | Angles4 | ((t: number) => Angles4); o?: OptionsPose; raideur?: number};
/** Enchaîne des poses : chaque étape démarre à `t` (s) et prend le relais de la précédente par un ressort (dépassement léger,
 *  courte anticipation). Les cycles continuent pendant le fondu. Le corps est posé au sol après le mélange. */
export const enchainer = (etapes: Etape[], t: number): Angles4 => {
	const brute = (e: Etape) => typeof e.pose === "string" ? pose(e.pose, t - e.t, {...e.o, sol: false}) : typeof e.pose === "function" ? e.pose(t - e.t) : e.pose;
	let a: Angles4 = REPOS, debut = true;
	for (const e of etapes) {
		if (t < e.t && !debut) break;
		a = debut ? brute(e) : melanger(a, brute(e), ressort(t - e.t, e.raideur));
		debut = false;
	}
	return poser(a);
};
