// Moteur de caméra de « Le Roi Démon » v2 (22/12/2026) : types `Cam2`/`Plan2`, trajets par images clés, helpers R1-R9 (raccord d'objet, suivi, orbite, grue).
// Séparé de RoiDemon2.tsx pour que RoiDemon2S1/S2 (les plans) l'importent sans cycle. Voir RoiDemon2.tsx pour le résumé de l'API.
import * as THREE from "three";
import {ressortT} from "./Anim4";
import {Vue4, V3} from "./Decor4";
import {Cam, Jeu, NomLieu, P, PI2, cl, v3} from "./RoiDemon";
import type {ReactNode} from "react";

const rad = THREE.MathUtils.degToRad;
const ASPECT = 1080 / 1920;
void (null as unknown as ReactNode);
/** Coups de zoom (ressort, instants en s) : même effet que `vueDe` de la v4. */
const zooms2 = (z: number[] | undefined, t: number) => (z ?? []).reduce((s, tz) => s + (t >= tz ? 0.17 * ressortT(t - tz, 4.5, 0.4) : 0), 0);
// ---------------------------------------------------------------- types
/** Image clé de caméra : `t` = instant ABSOLU du film (s) ; `de`, `vers` en repère du lieu ; `fov` (°) ; `penche` (° de roulis). */
export type Cle = {t: number; de: V3; vers: V3; fov?: number; penche?: number};
export type Cam2 = Cam & {
	/** trajet par images clés (≥ 2, temps croissants) : `easeInOutCubic` entre deux clés (arrêt à chaque clé), ou spline C1 avec `lisse`. Avant la 1ʳᵉ clé la caméra attend, après la dernière elle reste. */
	cles?: Cle[]; lisse?: boolean;
	/** dépassement à l'arrivée (part de la dernière course, 0,03 à 0,05), s'éteint en ~0,4 s */
	dep?: number;
	/** impacts : secousse de caméra (amplitude en unités du lieu) qui s'éteint en `dur` s */
	secousses?: {t: number; amp: number; dur?: number}[];
	/** R9 balayage : décalage de lacet (°) de la visée, de `a0` (avant `t0`) à `a1` (après `t1`) en easeInOutCubic ; départ = (0→70), arrivée = (−70→0) */
	balayage?: {t0: number; t1: number; a0: number; a1: number};
};
export type Plan2 = {n: string; t: number; fin?: number; lieu: NomLieu; /** nature du plan, pour l'étiquette (« grue », « plan à deux »…) */ type: string; cam: Cam2;
	ecl?: P | ((t: number) => P); flou: number; sujet?: (t: number) => V3; rayon?: number; lp?: (t: number) => Record<string, unknown>; jeu?: Jeu;
	/** ⟶ transition par la caméra vers le plan suivant (la planche montre 2 images avant et 2 après) */ trans?: boolean;
	/** flash coloré d'une image au début du plan (couleur CSS) */ flash?: string;
	/** instants absolus supplémentaires à montrer dans la planche */ images?: number[]};
export type OptPlan2 = Partial<Pick<Plan2, "ecl" | "sujet" | "rayon" | "lp" | "trans" | "flash" | "images" | "fin">> & {flou?: number};
/** Ajoute un plan à une liste : `add2(L, "1A", 0, "rdClasse", "grue", cam, jeu, {sujet, rayon, trans})`. */
export const add2 = (L: Plan2[], n: string, t: number, lieu: NomLieu, type: string, c: Cam2, jeu: Jeu | undefined, o: OptPlan2 = {}) => {L.push({n, t, lieu, type, cam: c, jeu, flou: o.flou ?? 3, ...o});};

// ---------------------------------------------------------------- trajets de caméra
const easeIO = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const plat = (c: Cle): number[] => [...c.de, ...c.vers, c.fov ?? 40, c.penche ?? 0];
const mixv = (a: number[], b: number[], e: number) => a.map((x, i) => x + (b[i] - x) * e);
/** Valeur du trajet (de[3], vers[3], fov, penche) à l'instant t. */
const trajet = (K: Cle[], t: number, lisse?: boolean): number[] => {
	const n = K.length;
	if (t <= K[0].t) return plat(K[0]);
	if (t >= K[n - 1].t) return plat(K[n - 1]);
	let i = 0; while (i < n - 2 && t >= K[i + 1].t) i++;
	const a = K[i], b = K[i + 1], dt = b.t - a.t, u = cl((t - a.t) / dt), A = plat(a), Bv = plat(b);
	if (!lisse) return mixv(A, Bv, easeIO(u));
	// spline de Hermite (tangentes finies non uniformes ; nulles aux deux extrémités : départ et arrivée en douceur)
	const tg = (j: number): number[] => (j <= 0 || j >= n - 1 ? A.map(() => 0) : plat(K[j + 1]).map((x, q) => (x - plat(K[j - 1])[q]) / (K[j + 1].t - K[j - 1].t)));
	const m0 = tg(i), m1 = tg(i + 1), u2 = u * u, u3 = u2 * u;
	const h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
	return A.map((x, q) => h00 * x + h10 * dt * m0[q] + h01 * Bv[q] + h11 * dt * m1[q]);
};
const bump = (u: number) => (u <= 0 ? 0 : Math.exp(-6 * u) * Math.sin(PI2 * 1.6 * u) * 2.4);
/** Vue de la caméra d'un plan (repère monde = repère du lieu + O). */
export const vueDe2 = (c: Cam2, t: number, t0: number, O: V3): Vue4 => {
	const off = v3(O), d = Math.max(0, t - t0);
	let de: THREE.Vector3, vers: THREE.Vector3, fov = c.fov ?? 40, penche = c.penche;
	if (c.cles && c.cles.length >= 2) {
		const K = c.cles, v = trajet(K, t, c.lisse);
		de = new THREE.Vector3(v[0], v[1], v[2]); vers = new THREE.Vector3(v[3], v[4], v[5]); fov = v[6]; penche = v[7] || c.penche;
		const tl = K[K.length - 1].t;
		if (c.dep && t > tl) {const a = K[K.length - 2], b = K[K.length - 1], k = c.dep * bump(t - tl); de.add(v3(b.de).sub(v3(a.de)).multiplyScalar(k)); vers.add(v3(b.vers).sub(v3(a.vers)).multiplyScalar(k * 0.6));}
		de.add(off); vers.add(off);
		if (c.av) de.addScaledVector(vers.clone().sub(de), c.av * d);
	} else {
		de = v3(c.de).add(off); vers = v3(c.vers).add(off);
		de.addScaledVector(vers.clone().sub(de), (c.av ?? 0.04) * d);
	}
	if (c.derive) {de.addScaledVector(v3(c.derive), d); vers.addScaledVector(v3(c.derive), d);}
	if (c.balayage) {
		const {t0: b0, t1: b1, a0, a1} = c.balayage, a = t <= b0 ? a0 : t >= b1 ? a1 : a0 + (a1 - a0) * easeIO((t - b0) / (b1 - b0));
		const dir = vers.clone().sub(de); dir.applyAxisAngle(new THREE.Vector3(0, 1, 0), rad(a)); vers = de.clone().add(dir);
	}
	for (const s of c.secousses ?? []) {
		if (t < s.t) continue; const u = t - s.t, env = Math.exp(-u * 5 / (s.dur ?? 0.5));
		const sh = new THREE.Vector3(Math.sin(t * 53) * s.amp * env, Math.sin(t * 67 + 1) * s.amp * env, Math.sin(t * 41 + 2) * s.amp * 0.5 * env); de.add(sh); vers.add(sh);
	}
	const zoom = zooms2(c.zooms, t);
	return {de, vers, fov: fov * (1 - Math.min(0.45, zoom)), penche, flou: 0};
};

/** Projette un point (repère quelconque, le même que la vue) à l'écran d'une vue {de, vers, fov} : [x, y] en coordonnées normalisées (−1…1 ; x vers la droite, y vers le haut). */
export const ndcDe = (v: {de: V3; vers: V3; fov?: number}, p: V3): [number, number] => {
	const f = v3(v.vers).sub(v3(v.de)).normalize(), r = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize(), u = new THREE.Vector3().crossVectors(r, f);
	const q = v3(p).sub(v3(v.de)), z = q.dot(f), ty = Math.tan(rad((v.fov ?? 40) / 2));
	return [q.dot(r) / (z * ty * ASPECT), q.dot(u) / (z * ty)];
};
/** R3, raccord d'objet : caméra du plan B qui regarde dans la direction `dir` (vecteur, non nul) depuis la distance `prof` (profondeur) du point `p`,
 *  de façon que `p` retombe en `ndc` à l'écran ([0,0] = centre). Renvoie {de, vers, fov}, à mettre dans une `Cle` ou dans `cam`. */
export const camRaccord = (p: V3, ndc: [number, number], dir: V3, prof: number, fov = 40): {de: V3; vers: V3; fov: number} => {
	const f = v3(dir).normalize(), r = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize(), u = new THREE.Vector3().crossVectors(r, f), ty = Math.tan(rad(fov / 2)), tx = ty * ASPECT;
	const de = v3(p).sub(f.clone().add(r.clone().multiplyScalar(ndc[0] * tx)).add(u.clone().multiplyScalar(ndc[1] * ty)).multiplyScalar(prof)), vers = de.clone().addScaledVector(f, prof);
	return {de: de.toArray() as V3, vers: vers.toArray() as V3, fov};
};
/** Profondeur à laquelle une largeur monde `W` occupe `wNdc` de l'écran (2 = tout l'écran) : sert à raccorder l'écartement de deux yeux, la taille d'un objet. */
export const profondeurPour = (W: number, wNdc: number, fov = 40) => W / (wNdc * Math.tan(rad(fov / 2)) * ASPECT);
/** R2 : clés qui suivent un point mobile `p(t)` de `t0` à `t1` (une clé tous les `pas` s, la visée retarde de `retard` s) ; la caméra reste à `decal` du point (repère monde du lieu). À mettre dans `cles` avec `lisse: true`. */
export const clesSuivi = (p: (t: number) => V3, t0: number, t1: number, decal: V3 | ((t: number) => V3), fov = 36, o: {pas?: number; retard?: number; haut?: number} = {}): Cle[] => {
	const {pas = 0.2, retard = 0.1, haut = 0} = o, n = Math.max(2, Math.round((t1 - t0) / pas)), L: Cle[] = [];
	for (let i = 0; i <= n; i++) {
		const t = t0 + ((t1 - t0) * i) / n, q = p(Math.max(t0, t - retard)), dc = typeof decal === "function" ? decal(t) : decal;
		L.push({t, de: [q[0] + dc[0], q[1] + dc[1] + haut, q[2] + dc[2]], vers: q, fov});
	}
	return L;
};
/** R5 : clés d'une orbite autour de `c` (rayon `r`, azimut `az0`→`az1` en °, 0 = côté +z, hauteur `h` au-dessus de `c`), `n` clés. */
export const clesOrbite = (c: V3, r: number, az0: number, az1: number, h: number, t0: number, t1: number, fov = 34, o: {n?: number; r1?: number; h1?: number} = {}): Cle[] => {
	const {n = 5, r1 = r, h1 = h} = o;
	return Array.from({length: n + 1}).map((_, i) => {
		const k = i / n, az = rad(az0 + (az1 - az0) * k), rr = r + (r1 - r) * k, hh = h + (h1 - h) * k;
		return {t: t0 + (t1 - t0) * k, de: [c[0] + Math.sin(az) * rr, c[1] + hh, c[2] + Math.cos(az) * rr] as V3, vers: c, fov};
	});
};
/** R1/R8 : grue, de (de, vers) à (de2, vers2) en `n` clés d'un trajet lisse (`lisse: true`), fov de `fov` à `fov2`. */
export const clesGrue = (a: {de: V3; vers: V3; fov?: number}, b: {de: V3; vers: V3; fov?: number}, t0: number, t1: number, n = 3): Cle[] =>
	Array.from({length: n + 1}).map((_, i) => {const k = i / n; return {t: t0 + (t1 - t0) * k, de: [0, 1, 2].map((q) => a.de[q] + (b.de[q] - a.de[q]) * k) as V3, vers: [0, 1, 2].map((q) => a.vers[q] + (b.vers[q] - a.vers[q]) * k) as V3, fov: (a.fov ?? 40) + ((b.fov ?? 40) - (a.fov ?? 40)) * k};});

