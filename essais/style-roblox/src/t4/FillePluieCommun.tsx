// « La fille qui arrête la pluie » (v16, ville-absurde) : outils communs aux deux lots (horloge de la voix, types de plan, acteurs,
// caméra, IK de la paume). Plan : episodes/v16-fille-pluie/plan-fabrication.md. Lot A : FillePluieA.tsx ; lot B : FillePluieB.tsx ;
// assemblage et compositions : FillePluie.tsx.
//  - horloge : `L(n, k)` = fraction k de la ligne n (1 à 36, numéros du plan de fabrication) ; `M(n, "mot", k, occurrence)`.
//  - plan : {n, t, vue, kf, lum, ecl, lieu, sujet, rayon, st (y des sous-titres), zooms [[instant, force]], voile (2D), jeu}.
//  - acteurs : `<Ac {...act("Malo", t, MALO, {...})} />` ; `qui` = piste de bouche (bouche.json) ; `parties` = couche vivante, constante.
import React from "react";
import * as THREE from "three";
import {Angles4, Perso4Props, Tenue4, repereMain4, squelette4} from "./Perso4";
import {Vif} from "./PersoVif4";
import {PersoVifDoux, propsVifDoux} from "./VifDoux";
import {Partie, VIF} from "./Anim4";
import {V3} from "./Decor4";
import {Eclairage4Props} from "./Eclairage4";
import {ECL_FP, PropsFillePluie} from "./LieuFillePluie";
import {melanger, poser, pose} from "./Poses4";
import mots from "../../episodes/v16-fille-pluie/mots.json";
import bouches from "../../episodes/v16-fille-pluie/bouche.json";
import lignesVoix from "../../episodes/v16-fille-pluie/lignes.json";
import {MODE_AC} from "./ModeAC";
import {bouche60} from "./Fluide60";

export const SLUG = "fille-pluie";
export const LG = lignesVoix as unknown as {debut: number; fin: number; qui: string; texte: string}[];
export type Mot = {mot: string; debut: number; fin: number; ligne: number};
export const MT = (mots as {mots: Mot[]}).mots;
export const L = (n: number, k = 0) => LG[n - 1].debut + k * (LG[n - 1].fin - LG[n - 1].debut);
export const M = (n: number, m: string, k = 0, occ = 0) => {
	const w = MT.filter((q) => q.ligne === n - 1 && q.mot === m)[occ];
	if (!w) throw new Error(`mot absent : ${n} ${m}`);
	return w.debut + k * (w.fin - w.debut);
};
/** coupe sèche 0,1 s après le dernier mot */
export const T_FIN = LG[LG.length - 1].fin + 0.1;

// ---------------------------------------------------------------- maths
export const rad = THREE.MathUtils.degToRad;
export const cl = THREE.MathUtils.clamp;
export const k01 = (t: number, a: number, b: number) => cl((t - a) / (b - a), 0, 1);
export const lis = (k: number) => k * k * (3 - 2 * k);
/** 0 → 1 adouci entre les instants a et b */
export const passe = (t: number, a: number, b: number) => lis(k01(t, a, b));
export const mx = (a: number, b: number, k: number) => a + (b - a) * k;
export const add = (p: V3, d: V3): V3 => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];
export const mix3 = (a: V3, b: V3, k: number): V3 => [mx(a[0], b[0], k), mx(a[1], b[1], k), mx(a[2], b[2], k)];
export const xyz = (v: THREE.Vector3): V3 => [v.x, v.y, v.z];
const invLis = (u: number) => 0.5 - Math.sin(Math.asin(1 - 2 * cl(u, 0, 1)) / 3);
/** caméra déjà lancée à la 1re image */
export const vif = (k: number) => invLis(1 - Math.pow(1 - cl(k, 0, 1), 1.7));
export const lineaire = (k: number) => invLis(k);

// ---------------------------------------------------------------- bouche (30 i/s, lissée)
const B = bouches as unknown as Record<string, string>;
const brut = (s: string, i: number) => (i >= 0 && i < s.length ? (s.charCodeAt(i) - 48) / 9 : 0);
export const en = (qui: string, t: number) => {
	const s = B[qui]; if (!s) return 0;
	if (MODE_AC.actif) return bouche60(s, t); // version « contour » : bouche interpolée, identique aux instants k/30
	const i = Math.round(t * 30), m = (j: number) => Math.max(brut(s, j - 2), brut(s, j - 1), brut(s, j), brut(s, j + 1), brut(s, j + 2));
	return (m(i - 1) + 2 * m(i) + m(i + 1)) / 4;
};

// ---------------------------------------------------------------- types de plan
export type Vue = {de: V3; vers: V3; a?: V3; aVers?: V3; fov?: number; flou?: number; penche?: number; near?: number; far?: number};
export type Ctx = {t: number; d: number; k: number; dur: number};
export type Lieu = Omit<PropsFillePluie, "t">;
export type Plan = {
	n: string; t: number; vue: Vue | ((t: number, d: number, dur: number) => Vue); kf?: (k: number) => number;
	lum: keyof typeof ECL_FP; ecl?: Partial<Eclairage4Props>; lieu: Lieu | ((t: number) => Lieu);
	sujet?: V3 | ((t: number) => V3); rayon?: number; st?: number;
	/** coups de zoom sur les mots forts : [instant, force (part du champ retirée)] */
	zooms?: [number, number][];
	/** calque 2D (repères de temps, compteur…) */
	voile?: (c: Ctx) => React.ReactNode;
	jeu: (c: Ctx) => React.ReactNode;
};

// ---------------------------------------------------------------- acteurs
export type Cote = "brasD" | "brasG";
export type Acteur = Omit<Perso4Props, "parle"> & Vif & {qui?: string; gain?: number};
export const argsAc = ({qui, gain, vif: v, parties, humeur, ...p}: Acteur): Perso4Props & Vif =>
	({ampl: 0.6, vif: v ?? 1.35, parties: parties ?? VIF.debout, humeur: humeur ?? "calme", ...p, parle: qui ? Math.min(1, en(qui, p.t) * (gain ?? 1)) : 0}) as Perso4Props & Vif;
export const Ac: React.FC<Acteur> = (p) => <PersoVifDoux {...argsAc(p)} />;
export const act = (nom: string, t: number, tenue: Tenue4, o: Partial<Acteur> = {}): Acteur => {
	const f = ({nom, t, ...tenue, pos: [0, 0, 0], lacet: 0, expr: "neutre", regard: [0, 0], ...o}) as Acteur;
	// version « contour » (ModeAC, éteint par défaut) : style et jeu posés AVANT `tendre`, les mains gardent leurs contacts
	return MODE_AC.actif && MODE_AC.transformer ? MODE_AC.transformer(f) : f;
};
export const rendus = (p: Acteur) => propsVifDoux(argsAc(p));
export const mainDe = (p: Acteur, cote: 1 | -1) => repereMain4(rendus(p), cote);
/** paume (monde) : cote 1 = main gauche (brasG), −1 = droite (brasD) */
export const paume = (p: Acteur, cote: 1 | -1): V3 => xyz(new THREE.Vector3().setFromMatrixPosition(mainDe(p, cote)));
export const os = (p: Acteur) => squelette4(rendus(p));
/** point du visage (repère de la tête : yeux y −0,08) et normale du visage, monde */
export const visage = (p: Acteur, y = -0.08) => {
	const m = os(p).tete, c = new THREE.Vector3(0, y, 0.6).applyMatrix4(m), o = new THREE.Vector3().setFromMatrixPosition(m);
	const n = new THREE.Vector3(0, 0, 1).transformDirection(m);
	return {c: xyz(c), o: xyz(o), n};
};
/** IK de la paume (LM sur avant / écart / coude), continuation depuis la pose déclarée, nombre d'itérations fixe (aucune bascule). */
export const tendre = (f: Acteur, cote: 1 | -1, T: V3): Acteur => {
	const cle: Cote = cote < 0 ? "brasD" : "brasG", a0 = (f.a?.[cle] as number[] | undefined) ?? [40, 0, 30];
	const mk = (q: number[]): Acteur => ({...f, a: {...f.a, [cle]: [q[0], q[1], q[2], a0[3] ?? 0, a0[4] ?? 0, a0[5] ?? 0]} as Angles4});
	let q = [a0[0], a0[1], a0[2] ?? 10];
	const P = (z: number[]) => new THREE.Vector3(...paume(mk(z), cote));
	const P0 = P(q), cible = new THREE.Vector3(...T);
	for (let s = 1; s <= 8; s++) {
		const But = P0.clone().lerp(cible, s / 8);
		for (let it = 0; it < 6; it++) {
			const p = P(q), e = But.clone().sub(p);
			const J = [0, 1, 2].map((k) => {const q2 = q.slice(); q2[k] += 1.5; return P(q2).sub(p).multiplyScalar(1 / 1.5);});
			const A = [0, 1, 2].map((r) => [0, 1, 2].map((c) => J[r].dot(J[c]) + (r === c ? 0.00012 : 0))), b = J.map((j) => j.dot(e));
			const det = (m: number[][]) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
			const D = det(A), dl = [0, 1, 2].map((c) => det(A.map((row, r) => row.map((v, cc) => (cc === c ? b[r] : v)))) / D);
			q = q.map((v, k) => v + cl(dl[k], -20, 20)); q[1] = cl(q[1], -45, 80); q[2] = cl(q[2], 0, 140);
		}
	}
	return mk(q);
};
/** suite de poses fondues : [[instant de début, pose, durée du fondu]] (la 1re est la pose de départ) */
export const suite = (t: number, cles: [number, Angles4, number?][]): Angles4 => {
	let a = cles[0][1];
	for (let i = 1; i < cles.length; i++) {const [t0, b, d] = cles[i]; if (t > t0) a = melanger(a, b, passe(t, t0, t0 + (d ?? 0.4)));}
	return a;
};
export const marche = (t: number): Angles4 => pose("marcher", t);
export {poser, melanger, pose};
/** assis sur une assise à 1,42 (pose « assis » à y 0) ; `plus` remplace des parties */
export const assis = (plus: Angles4 = {}): Angles4 => ({...pose("assis", 0, {sol: false}), ...plus});
