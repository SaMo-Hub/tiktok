// « Le jour et la nuit » (v18, ville-absurde, 22/12/2026) : constantes du décor, repères `JN` et palette du ciel (partagés entre
// le ciel, l'eau, la ville et les préréglages de lumière). Coordonnées LOCALES de `LieuJourNuit` (`JN.O` ajouté pour le monde).
// Géographie : une rivière (x −9,6 → 9,6, la frontière jour / nuit x = 0 au milieu de l'eau) coule du sud (z grand) vers le lac au
// nord (z < 0). Rive jour = x < 0 (à gauche quand on regarde le lac), rive nuit = x > 0. Eau à y = −4, sol de la ville à y = 0.
import * as THREE from "three";
import type {V3} from "./Decor4";
import {pointCoque} from "../../../../bibliotheque/three/objets/ObjetsLac";

const rad = THREE.MathUtils.degToRad;
export const WY = -4;
/** direction du soleil à l'infini (azimut −3,2° du nord = légèrement à gauche de l'axe de la rivière) : la même partout */
export const AZ_SOLEIL = rad(-3.2);

// haut abaissé de 2,8 à 1,6 (décision de Sacha, 22/12) : les pieds des enfants assis reposent sur l'herbe
const BAR = {pos: [-124, 0, 10] as V3, long: 12, larg: 4.4, haut: 1.6};
/** dessus de la coque à (x, z) dans le repère de la barque */
export const coqueY = (x: number, z: number) => {
	const u = THREE.MathUtils.clamp(x / BAR.long + 0.5, 0, 1), b = pointCoque(u, 0, BAR.long, BAR.larg, BAR.haut)[2];
	return Math.abs(z) >= b ? 0 : pointCoque(u, Math.acos(THREE.MathUtils.clamp(z / b, -1, 1)), BAR.long, BAR.larg, BAR.haut)[1];
};
// assis côté lac (z −1,85) : les tibias tombent devant la coque ; ±2,1 : les bras des deux ne se traversent pas.
// `pos` = les PIEDS sur l'herbe (pose `ASSIS_BARQUE` de JourNuitCommun : hanche ≈ 1,55 × taille, dessous des cuisses sur la coque)
const SIEGE_X = 2.1, SIEGE_Z = -1.85;
const siege = (x: number, z = SIEGE_Z) => ({pos: [x, -0.04, z] as V3, lacet: 180, /** hauteur de la coque sous l'assise */ assise: coqueY(x, z)});
const sg = {gauche: siege(-SIEGE_X, SIEGE_Z - 0.12) /* côté poupe, plus large : talons dégagés */, droite: siege(SIEGE_X)};
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const BOUL = {x0: -33.2, x1: -17.6, z0: 76, z1: 92};

export const JN = {
	O: [-30000, 0, 0] as V3,
	/** niveau de l'eau, largeur de la rivière (murs des quais à x = ±9,6) */
	eau: WY, riviere: {x: 9.6, z1: 1400},
	/** frontière jour / nuit : plan x = 0 */ frontiere: 0,
	/** pont en arche (tablier z 58 → 70, au niveau du quai) : milieu du tablier, et places des deux silhouettes de la carte postale (jour à gauche, nuit à droite) */
	pont: {c: [0, 0, 64] as V3, z0: 58, z1: 70, jour: [-3.4, 0, 62.5] as V3, nuit: [3.4, 0, 62.5] as V3},
	/** rues de quai le long de la rivière (largeur 8, x ±9,6 → ±17,6), milieu */
	quaiJour: [-13.6, 0, 110] as V3, quaiNuit: [13.6, 0, 110] as V3,
	/** grand quai du lac (balustrade côté eau à z = 0,9) : un point au milieu de chaque moitié et l'avant (z du bord) */
	grandQuai: {jour: [-46, 0, 10] as V3, nuit: [46, 0, 10] as V3, bord: 0.9, x0: 9.6, x1: 84},
	/** boulangerie (côté jour, rive est de la rivière, face au sud-est du pont ; façade tournée vers +x, la rue de quai) */
	boulangerie: {
		coffre: BOUL,
		/** marche de pierre devant la porte : dessus (y 0,5), centre */ marche: [-16.9, 0.5, 88.4] as V3,
		/** porte (centre du seuil) et grande vitrine (centre) sur la façade x = −17,6 */ porte: [-17.6, 0, 88.4] as V3, vitrine: [-17.6, 4.3, 81.0] as V3,
		/** comptoir (dessus y 3,3), boulanger derrière (face à +x), client devant (face à −x) */
		comptoir: {c: [-24.4, 3.3, 82.2] as V3, long: 9.8, dessus: 3.3}, boulanger: [-28.0, 0, 82.2] as V3, client: [-21.2, 0, 82.2] as V3, etageres: [-32.6, 0, 82.2] as V3,
		/** enseigne en fer forgé (miche) et fenêtre de l'étage (volets) */ enseigne: [-16.2, 10.4, 84.6] as V3, fenetreEtage: [-17.0, 13.4, 88.4] as V3,
		/** intérieur, ouverture de la caméra de 9a : depuis la porte */ camInterieur: [-19.2, 5.6, 88.0] as V3,
	},
	/** miche sur la marche : alias */ marche: [-16.9, 0.5, 88.4] as V3,
	/** barque retournée sur la berge herbeuse (origine = milieu du plat-bord, x le long, proue pointue vers +x, poupe tronquée vers −x, flanc des traits côté +z = ville, côté −z = lac) ; haut 1,6 ;
	 *  `sieges` = `pos` / `lacet` de Perso4 en pose « assis » (à ajouter à `pos` de la barque) : face au lac et au soleil (lacet 180) */
	barque: {...BAR, sieges: {gauche: {...sg.gauche, pos: plus(BAR.pos, sg.gauche.pos)}, droite: {...sg.droite, pos: plus(BAR.pos, sg.droite.pos)}},
		/** dessus de la coque au milieu et flanc des traits (côté +z) */ haute: plus(BAR.pos, pointCoque(0.5, Math.PI / 2, BAR.long, BAR.larg, BAR.haut)), traits: plus(BAR.pos, pointCoque(0.4, 0.78, BAR.long, BAR.larg, BAR.haut)),
		/** devant la barque (herbe, côté lac) et derrière */ devant: plus(BAR.pos, [0, 0, -3.4]) as V3, derriere: plus(BAR.pos, [0, 0, 3.4]) as V3},
	/** bosquet de roseaux (centre, taille), entre le quai et la barque ; bout du lac : l'eau commence à z ≈ 6 → −8 */
	roseaux: {c: [-103, 0, 5] as V3, larg: 24, prof: 14, h: 11,
		/** bosquets (centre, taille, nombre de pieds, graine) : à l'est de la barque, à l'ouest (flanc), au coin terre-est ; le couloir x −135 → −115 reste ouvert, du lac à la terre */
		groupes: [
			{c: [-103, 0, 5] as V3, larg: 24, prof: 14, n: 260, graine: 3},
			{c: [-138, 0, 12] as V3, larg: 10, prof: 30, n: 250, graine: 8},
			{c: [-105, 0, 21] as V3, larg: 22, prof: 14, n: 150, graine: 5},
			{c: [-131.6, 0, 1] as V3, larg: 4.5, prof: 8, n: 44, graine: 12},
			{c: [-116.4, 0, 1] as V3, larg: 4.5, prof: 8, n: 44, graine: 17},
		]},
	/** phare sur son rocher dans le lac : pied (niveau de l'eau), lanterne ; tour de 58 */
	phare: {pied: [-87, WY, -410] as V3, lampe: [-87, 58 + 0.5, -410] as V3, haut: 58},
	/** affiche « BARQUES RENTRÉES POUR L'HIVER » clouée sur un poteau du grand quai (côté jour), face à +z */
	affiche: {pos: [-30, 0, 6.2] as V3, papier: [-30, 5.3, 6.8] as V3},
	/** ruelle de la rive de nuit (5a) : entrée côté rue de quai, fond de la ruelle, place de l'homme */
	ruelle: {entree: [17.6, 0, 150] as V3, fond: [46, 0, 150] as V3, centre: [30, 0, 150] as V3, largeur: 7},
	/** rue de la rive de nuit (40a) : la rue de quai au nord du pont, lanternes tous les ~15 */
	rueNuit: {depart: [13.6, 0, 120] as V3, fin: [13.6, 0, 40] as V3},
	/** marches de la rive de nuit descendant à l'eau (4b) : la marche où se pose la lanterne */
	marcheLanterne: [7.8, -1.6, 80] as V3,
	/** chambre de l'homme de la nuit (zone "chambre", origine propre) : lit, devant le lit, fenêtre, chevet */
	chambre: {O: [4000, 0, 0] as V3, W: 22, D: 18, H: 11, lit: [-5.4, 3.0, -1.4] as V3, devantLit: [-0.6, 0, 1.0] as V3, fenetre: [0.2, 6.2, -8.85] as V3, chevet: [-1.8, 2.4, -4.8] as V3,
		cam: [5.0, 6.4, 8.4] as V3},
};

// ---------------------------------------------------------------- ciel : palette selon `soleil` (0…1, au-delà de 1 = plein jour jusqu'à 1,5)
type Stop = {s: number; Z: string; M: string; H: string; glow: string};
const JOUR_STOPS: Stop[] = [
	{s: 0.0, Z: "#1a2052", M: "#4e3a68", H: "#a8586a", glow: "#ff7448"},
	{s: 0.1, Z: "#2a2e62", M: "#7a4a70", H: "#e2735a", glow: "#ff7c3c"},
	{s: 0.3, Z: "#3c3478", M: "#bc5c78", H: "#ff8e4c", glow: "#ff8424"},
	{s: 0.5, Z: "#46509c", M: "#e07484", H: "#ffa654", glow: "#ffa230"},
	{s: 0.65, Z: "#4e4e9c", M: "#e4827e", H: "#ffb45c", glow: "#ffa82c"},
	{s: 0.8, Z: "#4a62ac", M: "#e6947e", H: "#ffc068", glow: "#ffb634"},
	{s: 1.0, Z: "#3c70c0", M: "#c49aa8", H: "#ffc05c", glow: "#ffc444"},
	{s: 1.5, Z: "#185ac0", M: "#4294e2", H: "#acd8f6", glow: "#fff0c8"},
];
const AUBE_STOPS: Stop[] = [
	{s: 0.0, Z: "#2a3a82", M: "#7a68a8", H: "#d08cb0", glow: "#ffb0b8"},
	{s: 0.1, Z: "#3a4a98", M: "#a478b0", H: "#f0a0a8", glow: "#ffb8a8"},
	{s: 0.5, Z: "#566ab0", M: "#d890b8", H: "#ffbca0", glow: "#ffc8a0"},
	{s: 1.0, Z: "#6a7ec8", M: "#e8b8c8", H: "#ffe2c8", glow: "#ffe2b8"},
	{s: 1.5, Z: "#4a78cc", M: "#9ac0e8", H: "#f0f0f4", glow: "#fff0d0"},
];
const NUIT = {Z: "#0c1a40", M: "#17305e", H: "#38507c"};
const lerpC = (a: string, b: string, k: number) => new THREE.Color(a).lerp(new THREE.Color(b), k);
const sur = (stops: Stop[], s: number) => {
	const x = THREE.MathUtils.clamp(s, stops[0].s, stops[stops.length - 1].s);
	let i = 0; while (i < stops.length - 2 && x > stops[i + 1].s) i++;
	const a = stops[i], b = stops[i + 1], k = (x - a.s) / (b.s - a.s);
	return {Z: lerpC(a.Z, b.Z, k), M: lerpC(a.M, b.M, k), H: lerpC(a.H, b.H, k), glow: lerpC(a.glow, b.glow, k)};
};
export type Palette = {Z: THREE.Color; M: THREE.Color; H: THREE.Color; glow: THREE.Color; nZ: THREE.Color; nM: THREE.Color; nH: THREE.Color};
/** couleurs du ciel du côté « jour » (zénith, milieu, horizon, lueur du soleil) pour `soleil` et le fondu vers la nuit (`nuit` 0…1) */
export const palette = (s: number, aube = false, nuit = 0): Palette => {
	const p = sur(aube ? AUBE_STOPS : JOUR_STOPS, s), k = THREE.MathUtils.smoothstep(nuit, 0, 1);
	return {Z: p.Z.lerp(new THREE.Color(NUIT.Z), k), M: p.M.lerp(new THREE.Color(NUIT.M), k), H: p.H.lerp(new THREE.Color(NUIT.H), k), glow: p.glow, nZ: new THREE.Color(NUIT.Z), nM: new THREE.Color(NUIT.M), nH: new THREE.Color(NUIT.H)};
};
/** hauteur du centre du disque du soleil en degrés (disque de 2,4° de rayon) : 0,5 = à moitié dans le lac, 0,1 = un filet, 0 = couché */
const ELEV: [number, number][] = [[0, -3.4], [0.1, -2.0], [0.5, -0.75], [0.65, 2.6], [0.8, 7], [1, 16], [1.5, 38]];
export const elevSoleil = (s: number) => {
	const x = THREE.MathUtils.clamp(s, 0, 1.5); let i = 0; while (i < ELEV.length - 2 && x > ELEV[i + 1][0]) i++;
	const [s0, e0] = ELEV[i], [s1, e1] = ELEV[i + 1]; return e0 + ((x - s0) / (s1 - s0)) * (e1 - e0);
};
/** direction (unitaire) vers le soleil depuis n'importe où */
export const dirSoleil = (s: number): V3 => {const e = rad(elevSoleil(s)); return [Math.sin(AZ_SOLEIL) * Math.cos(e), Math.sin(e), -Math.cos(AZ_SOLEIL) * Math.cos(e)];};
/** Position du sol herbeux de la berge (bout du lac) en fonction de z : plat à y −0,06 jusqu'à z = 6, puis une pente qui plonge sous l'eau */
export const solBerge = (z: number) => (z >= 6 ? -0.06 : Math.max(WY - 0.5, -0.06 - (6 - z) * 0.31));
