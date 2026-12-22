// « Dix pas » (a55, Anime Cube, épisode unique, 22/12/2026) : socle commun des blocs de plans (lot A et lot B).
// Plan : episodes/a55-dix-pas/plan-fabrication.md ; assemblage et compositions : DixPas.tsx. TOUT en secondes (film à 120 i/s).
//
// UN PLAN (`PlanDP`) = {id, debut, fin, cles, ecl, flouFond, Decor?, dp?, Scene?, st?, sujet?, rayon?, secousses?, Dessus?}
//   - `cles` : caméra à clés ABSOLUES (instants du film), {t, de, vers, fov, roll?, e?} en coordonnées du MONDE (la ville et la prairie
//     sont à l'origine). easeInOutCubic entre deux clés + petit dépassement à l'arrivée (`dep`, 0,035 par défaut) ; `e` sur une clé =
//     courbe du trajet qui y ARRIVE : "io" (défaut), "lin", "in" (accélère), "out" (freine), "pop" (part vite, dépasse, se pose).
//   - `Decor` (composant de module) reçoit {t, ...dp(t)} et reste monté tant que deux plans de suite ont le même ; `Scene` (composant de
//     module, jamais défini dans un autre) reçoit {t} et pose les personnages (hook usePret4 déjà passé).
//   - `ecl` : un préréglage ECL_DPV / ECL_DPD (ou fonction de t) ; `flouFond` OBLIGATOIRE (0 = net, 5 = gros plan).
//   - `st` : haut du sous-titre en px (défaut 1300 ; bande 1250-1450), nombre ou fonction de t.
//   - `Dessus` : calque DOM plein cadre (noir, flash) au-dessus du canevas, composant de module {t}.
import React from "react";
import * as THREE from "three";
import {Angles4, Tenue4, Perso4Props} from "./Perso4";
import {PersoVif4, Vif} from "./PersoVif4";
import {Partie, VIF, ressortT, mix, ajouter} from "./Anim4";
import {pose, poser, NomPose} from "./Poses4";
import {V3, Vue4} from "./Decor4";
import {Eclairage4Props} from "./Eclairage4";
import {bouche60} from "./Fluide60";
import bouches from "../../episodes/a55-dix-pas/bouche.json";

export type {V3, Angles4};
export type P = Partial<Eclairage4Props>;
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const rad = THREE.MathUtils.degToRad;
export const deg = (r: number) => (r * 180) / Math.PI;
export const S = Math.sin, C = Math.cos, PI2 = Math.PI * 2;
export const lis = (k: number) => {const u = cl(k); return u * u * (3 - 2 * u);};
export const k01 = (t: number, a: number, b: number) => cl((t - a) / (b - a));
export const mel = (a: number, b: number, k: number) => a + (b - a) * k;
export const mel3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
export const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** lacet (°) d'un personnage placé en `p` qui regarde vers `q` (0 = vers +z, 90 = vers +x) */
export const vise = (p: V3, q: V3) => deg(Math.atan2(q[0] - p[0], q[2] - p[2]));

export const DUREE_DP = 135.0;
const B = bouches as unknown as Record<string, string>;
/** énergie de la bouche d'un locuteur (narr : jamais sur Nino à l'écran pendant la narration ; garde, timo) */
export const en = (qui: string, t: number) => bouche60(B[qui], t);

// ---------------------------------------------------------------- caméra à clés absolues
export type Cle = {t: number; de: V3; vers: V3; fov?: number; roll?: number; e?: "io" | "lin" | "in" | "out" | "pop"};
export type Secousse = {t: number; amp: number; dur?: number};
const easeIO = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const courbe = (u: number, e: Cle["e"], dep: number) => {
	if (e === "lin") return u;
	if (e === "in") return u * u * u;
	if (e === "out") return 1 - Math.pow(1 - u, 3);
	if (e === "pop") return ressortT(u, 1.3, 0.55);
	// io + petit dépassement qui se pose sur le dernier quart
	return easeIO(u) + (u > 0.72 ? dep * S(Math.PI * (u - 0.72) / 0.28) : 0);
};
export const vueDP = (p: PlanDP, t: number): Vue4 => {
	const K = p.cles, n = K.length, dep = p.dep ?? 0.035;
	let i = 0; while (i < n - 2 && t >= K[i + 1].t) i++;
	const a = K[i], b = K[Math.min(i + 1, n - 1)];
	const u = b.t > a.t ? cl((t - a.t) / (b.t - a.t)) : 1, k = courbe(u, b.e, dep);
	const de = new THREE.Vector3(...a.de).lerp(new THREE.Vector3(...b.de), k), vers = new THREE.Vector3(...a.vers).lerp(new THREE.Vector3(...b.vers), k);
	const fov = mel(a.fov ?? 40, b.fov ?? 40, k), penche = mel(a.roll ?? 0, b.roll ?? 0, k);
	for (const s of p.secousses ?? []) {
		if (t < s.t) continue;
		const v = t - s.t, env = s.amp * Math.exp(-v * 5 / (s.dur ?? 0.5));
		const sh = new THREE.Vector3(S(v * 53) * env, S(v * 67 + 1) * env, S(v * 41 + 2) * env * 0.5); de.add(sh); vers.add(sh);
	}
	return {de, vers, fov, penche, flou: 0};
};
/** clés d'une orbite horizontale autour de `c` : rayon r→r1, azimut az0→az1 (°, 0 = côté +z), hauteur h→h1 au-dessus de `c` */
export const orbite = (c: V3, t0: number, t1: number, az0: number, az1: number, r: number, h: number, fov = 36, o: {r1?: number; h1?: number; n?: number} = {}): Cle[] => {
	const {r1 = r, h1 = h, n = 8} = o;
	return Array.from({length: n + 1}, (_, i) => {
		const k = i / n, az = rad(mel(az0, az1, lis(k))), rr = mel(r, r1, k);
		return {t: mel(t0, t1, k), de: [c[0] + S(az) * rr, c[1] + mel(h, h1, k), c[2] + C(az) * rr] as V3, vers: c, fov, e: "lin" as const};
	});
};

// ---------------------------------------------------------------- le type d'un plan
export type PlanDP = {
	id: string; debut: number; fin: number;
	cles: Cle[]; dep?: number; secousses?: Secousse[];
	ecl: P | ((t: number) => P); flouFond: number;
	sujet?: (t: number) => V3; rayon?: number;
	Decor?: React.ComponentType<any>; dp?: (t: number) => Record<string, unknown>;
	Scene?: React.ComponentType<{t: number}>;
	st?: number | ((t: number) => number);
	Dessus?: React.ComponentType<{t: number}>;
};

// ---------------------------------------------------------------- personnage bouncy
export type Ex = React.ComponentProps<typeof PersoVif4>["expr"];
export type Acteur = {nom: string; tn: Tenue4; t: number; p: V3; lacet: number; expr?: Ex; a?: Angles4; qui?: string; humeur?: Vif["humeur"]; vif?: number; parties?: readonly Partie[];
	/** bouche forcée (rire) */ ouvre?: number; /** bouche imposée (remplace la voix) */ parle?: number; regard?: [number, number]; ouverts?: boolean; ampl?: number; incline?: [number, number]; roulis?: number;
	/** écrasement / étirement autour des pieds (1 = normal) ; la largeur compense */ sq?: number; objetD?: React.ReactNode; objetG?: React.ReactNode};
/** Props complètes (pour repereMain4 / centreBallonDP) du même personnage. */
export const propsDe = (c: Acteur): Perso4Props => ({...c.tn, nom: c.nom, t: c.t, pos: c.p, lacet: c.lacet, a: c.a, incline: c.incline} as Perso4Props);
/** Personnage posé par ses pieds, avec écrasement-étirement (`sq`) et couche vivante forte (`vif` 1,6). */
export const Pj: React.FC<Acteur> = ({tn, qui, t, p, lacet, ouvre = 0, ampl = 0.4, humeur = "attentif", vif = 1.6, parties = VIF.debout, sq = 1, parle, ...r}) => {
	const l = 1 / Math.sqrt(sq);
	return (
		<group position={p} scale={[l, sq, l]}>
			<PersoVif4 {...tn} {...r} t={t} pos={[0, 0, 0]} lacet={lacet} ampl={ampl} parle={parle ?? Math.max(qui ? en(qui, t) : 0, ouvre)} humeur={humeur} vif={vif} parties={parties} />
		</group>
	);
};
/** Écrasement-étirement amorti : `k` > 0 étire d'abord, < 0 écrase d'abord, puis oscille et se pose. */
export const rebondSq = (t: number, t0: number, k: number, f = 4, amort = 7) => (t < t0 ? 0 : k * Math.exp(-(t - t0) * amort) * C((t - t0) * PI2 * f) * cl((t - t0) / 0.035));
/** Ressort 0 → 1 (dépasse puis se pose) depuis `t0`. */
export const res = (t: number, t0: number, f = 2.8, z = 0.38) => ressortT(t - t0, f, z);
/** Pose qui passe de `a` à `b` en ressort depuis `t0`. */
export const vers_ = (t: number, t0: number, a: Angles4, b: Angles4, f = 2.8, z = 0.38) => mix(a, b, res(t, t0, f, z));
export const REPOS: Angles4 = {brasD: [5, 5, 10, 0, 4], brasG: [5, 5, 10, 0, 4], cou: [2, 0, 0]};
export {ajouter, mix, pose, poser, VIF};
export type {NomPose};

// ---------------------------------------------------------------- marche et course qui sautillent
/** Point de passage : [instant, x, z, y facultatif]. */
export type Pas = [number, number, number, number?];
/** Position et lacet le long d'un chemin (vitesse constante entre deux points, coins adoucis), vitesse en unités/s. */
export const chemin = (t: number, L: Pas[]): {p: V3; lacet: number; v: number} => {
	const ou = (x: number): V3 => {
		if (x <= L[0][0]) return [L[0][1], L[0][3] ?? 0, L[0][2]];
		for (let i = 1; i < L.length; i++) if (x < L[i][0]) {const a = L[i - 1], b = L[i], k = (x - a[0]) / (b[0] - a[0]); return [mel(a[1], b[1], k), mel(a[3] ?? 0, b[3] ?? 0, k), mel(a[2], b[2], k)];}
		const z = L[L.length - 1]; return [z[1], z[3] ?? 0, z[2]];
	};
	const p = ou(t), q = ou(t - 0.12), r = ou(t + 0.12);
	let d: V3 = [r[0] - q[0], 0, r[2] - q[2]];
	if (Math.hypot(d[0], d[2]) < 0.05) {const i = L.findIndex((e) => e[0] > t), j = i <= 0 ? L.length - 1 : i; d = [L[j][1] - L[j - 1][1], 0, L[j][2] - L[j - 1][2]];}
	return {p, lacet: deg(Math.atan2(d[0], d[2])), v: Math.hypot(r[0] - q[0], r[2] - q[2]) / 0.24};
};
/** Allure sautillante : `course` ou marche. Renvoie la pose, la hauteur du bond (à ajouter à p.y) et l'écrasement (`sq`).
 *  `f` = 0…1 : fondu vers l'arrêt (1 = en pleine allure). `ph` = décalage de phase. */
export const allure = (t: number, course: boolean, f = 1, ph = 0) => {
	const nom: NomPose = course ? "courir" : "marcher", freq = course ? 1.5 : 0.9, u = (t + ph) * freq;
	const bond = Math.abs(S(u * Math.PI * 2));
	const a = mix(REPOS, pose(nom, t + ph, {sol: false}), cl(f));
	return {a: poser(a), y: bond * (course ? 0.42 : 0.2) * f, sq: 1 + (bond - 0.45) * (course ? 0.09 : 0.055) * f};
};
