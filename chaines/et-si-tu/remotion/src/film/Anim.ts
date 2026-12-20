// ANIMATION PAR GESTES (15/12/2026) — un personnage enchaîne des poses clés dans un plan, avec anticipation et dépassement,
// au lieu de tenir une pose. `jouer(cles, dt)` renvoie la pose, les yeux et la bouche à l'instant dt du plan.
// Angles : 0 = vers le bas, positif = vers la droite de l'image (voir plat/Heros.tsx).
import {Bouche, Geste, Pose, Yeux} from "../plat/Heros";

type M = [number, number];
/** Une clé : à l'instant `t` (s, dans le plan) le personnage part vers cette pose et y arrive en `d` secondes (défaut 0,36). */
export type Cle = {t: number; d?: number; pose?: Pose; yeux?: Yeux; bouche?: Bouche; tour?: number; regard?: [number, number]};
const REPOS_PLEIN = {brasDevant: [-7, 3] as M, brasFond: [6, 2] as M, jambeDevant: [0, 0] as M, jambeFond: [0, 0] as M, buste: 0, tete: 0, saut: 0};
/** Courbe d'un geste : petit recul (anticipation), élan, léger dépassement, retour. 0 → 1. */
export const elan = (x: number) => {
	if (x <= 0) return 0;
	if (x >= 1) return 1;
	if (x < 0.18) return -0.08 * Math.sin((Math.PI * x) / 0.18);
	const u = (x - 0.18) / 0.82 - 1;
	return 1 + 2.2 * u * u * u + 1.2 * u * u;
};
const mel = (a: number, b: number, k: number) => a + (b - a) * k;
const melM = (a: M, b: M, k: number): M => [mel(a[0], b[0], k), mel(a[1], b[1], k)];
const plein = (p?: Pose) => ({...REPOS_PLEIN, ...p});
export const entre = (a: Pose | undefined, b: Pose | undefined, k: number): Pose => {
	const A = plein(a), B = plein(b);
	return {brasDevant: melM(A.brasDevant, B.brasDevant, k), brasFond: melM(A.brasFond, B.brasFond, k), jambeDevant: melM(A.jambeDevant, B.jambeDevant, k), jambeFond: melM(A.jambeFond, B.jambeFond, k),
		buste: mel(A.buste, B.buste, k), tete: mel(A.tete, B.tete, k), saut: mel(A.saut, B.saut, k),
		mainDevant: (k > 0.4 ? B : A).mainDevant as Geste | undefined, mainFond: (k > 0.4 ? B : A).mainFond as Geste | undefined, tenu: (k > 0.4 ? B : A).tenu};
};
/** Joue une suite de clés (triées par t). Avant la première clé : la pose de la première clé, déjà tenue. */
export const jouer = (cles: Cle[], dt: number): {pose: Pose; yeux?: Yeux; bouche?: Bouche; tour?: number; regard?: [number, number]} => {
	let pose: Pose = plein(cles[0]?.pose), yeux = cles[0]?.yeux, bouche = cles[0]?.bouche, tour = cles[0]?.tour, regard = cles[0]?.regard;
	for (let i = 1; i < cles.length; i++) {
		const c = cles[i];
		if (dt < c.t) break;
		const x = (dt - c.t) / (c.d ?? 0.36), k = elan(x), fini = x >= 1;
		// le geste soulève un peu le corps au passage (énergie), la tête suit avec un léger retard
		const depart = pose, cible = entre(depart, {...depart, ...c.pose}, 1);
		pose = fini ? cible : {...entre(depart, cible, k), saut: mel(plein(depart).saut, plein(cible).saut, k) + Math.sin(Math.PI * Math.min(1, x)) * 5,
			tete: mel(plein(depart).tete, plein(cible).tete, elan(Math.max(0, x - 0.12)))};
		if (x > 0.3) {yeux = c.yeux ?? yeux; bouche = c.bouche ?? bouche; regard = c.regard ?? regard;}
		if (c.tour !== undefined) tour = tour === undefined ? c.tour : mel(tour, c.tour, Math.min(1, Math.max(0, x)));
	}
	return {pose, yeux, bouche, tour, regard};
};

// ---------------------------------------------------------------- bibliothèque de poses (bras de devant = celui du côté de la caméra)
export const REPOS: Pose = {};
export const HANCHES: Pose = {brasDevant: [-42, 58], brasFond: [40, -50], mainDevant: "poing", mainFond: "poing"};
export const CROISES: Pose = {brasDevant: [-22, 84], brasFond: [22, -84], mainDevant: "poing"};
/** Les deux bras en l'air (victoire, ou porter quelque chose au-dessus de la tête). */
export const LEVE: Pose = {brasDevant: [-158, -172], brasFond: [158, 172], mainDevant: "ouverte", mainFond: "ouverte"};
export const POING_LEVE: Pose = {brasDevant: [-150, -176], mainDevant: "poing"};
/** Il montre du doigt, vers l'avant (la droite de l'image, ou la gauche avec `gauche`). */
export const POINTE: Pose = {brasDevant: [58, 96], mainDevant: "index"};
export const POINTE_HAUT: Pose = {brasDevant: [110, 132], mainDevant: "index"};
/** Paume ouverte tendue : « regarde », « tiens ». */
export const MONTRE: Pose = {brasDevant: [50, 84], mainDevant: "ouverte"};
/** Haussement d'épaules, paumes vers le ciel. */
export const HAUSSE: Pose = {brasDevant: [-48, -118], brasFond: [48, 118], mainDevant: "ouverte", mainFond: "ouverte", saut: 6};
/** La main au menton : il réfléchit. */
export const MENTON: Pose = {brasDevant: [-18, -164], brasFond: [22, -84], mainDevant: "poing", tete: -5};
/** Les mains sur la tête : panique. */
export const PANIQUE: Pose = {brasDevant: [-128, 170], brasFond: [128, -170], mainDevant: "ouverte", mainFond: "ouverte"};
/** Il pousse quelque chose devant lui (de profil). */
export const POUSSE: Pose = {brasDevant: [84, 88], brasFond: [78, 86], buste: 16, jambeDevant: [-24, -34], jambeFond: [18, 6], mainDevant: "ouverte", mainFond: "ouverte"};
/** Assis (de trois-quarts ou de profil) : cuisses à l'horizontale. */
export const ASSIS: Pose = {jambeDevant: [84, 2], jambeFond: [80, 4], brasDevant: [20, 60], brasFond: [24, 50]};
/** Recul de surprise : buste en arrière, mains ouvertes devant. */
export const SURSAUT: Pose = {brasDevant: [-70, -140], brasFond: [70, 140], buste: -8, saut: 14, mainDevant: "ouverte", mainFond: "ouverte"};
/** Du bout des doigts : le bras tendu, délicat, index et pouce. */
export const BOUT_DES_DOIGTS: Pose = {brasDevant: [40, 80], mainDevant: "index", buste: 3};
/** Coucou : l'avant-bras oscille (à appeler avec le temps). */
export const coucou = (t: number): Pose => ({brasDevant: [-140, -172 + Math.sin(t * 11) * 16], mainDevant: "ouverte"});
/** Tremblement de froid (à appeler avec le temps) : bras serrés contre le corps. */
export const grelotte = (t: number): Pose => ({brasDevant: [-18 + Math.sin(t * 38) * 2, 96], brasFond: [18 - Math.sin(t * 38) * 2, -96], buste: Math.sin(t * 40) * 1.2, mainDevant: "poing"});
