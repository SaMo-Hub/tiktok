// « Le pont d'une seule fois » partie 1 (v08-pont-p1, chaîne ville-absurde, 19/12/2026) : Léo (côté été) et Lou (côté hiver) se parlent
// à travers l'étroit d'une rivière qui sépare l'hiver de l'été ; un seul pont, une seule traversée dans une vie ; l'écharpe brûlée de maman.
// Plan de fabrication : episodes/v08-pont-p1/plan-fabrication.md. Une seule horloge : la voix (lignes.json / mots.json / bouche.json).
// Sans musique : voix + bruitages (episodes/v08-pont-p1/feuille.py → musique.json → outils/musique/compose.py → bruitages.mp3).
// Gabarit : MurEauP3.tsx (couche vivante `Ac`, IK des paumes, sous-titres, relecture, carton). Entrée de rendu : src/index-pont.tsx.
import React, {useMemo} from "react";
import {AbsoluteFill, Audio, Sequence, getInputProps, interpolate, spring, staticFile, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Angles4, Perso4, Perso4Props, Tenue4, repereMain4, usePret4} from "./Perso4";
import {PersoVif4, Vif, propsVif} from "./PersoVif4";
import {Humeur, Partie, VIF, bruit, coudre, ressortT, sautille} from "./Anim4";
import {pose} from "./Poses4";
import {Cam4, V, V3, Vue4, cibleVue} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {ECL_PONT, LieuPont, PONT, PropsPont, TABLE_LEO, yPont} from "./LieuPont";
import {BOULANGER_ETE, LEO_ETE, LOU, MAIRE_SKI, MAMAN_ETE, MAMAN_NUIT, figurantEte, figurantHiverPont, leoPull, mamanEte, maireSki} from "./TroupePont";
import {AiguillesFleur, BatonSki, BouleNeigeFond, EcharpeEnMain, EcharpePendue, Fleur, FleurLaine, GerbeEau, PinceSucre, PullPlie, SacRando, Lucioles, Vapeur} from "./AccessoiresPont";
import {matUni} from "./Mat4";
import {CartonFin, DUREE_CARTON_FIN} from "./CartonFin";
import {Eclaboussure} from "../../../../bibliotheque/three/effets/Eclaboussure";
import mots from "../../episodes/v08-pont-p1/mots.json";
import bouches from "../../episodes/v08-pont-p1/bouche.json";
import lignesVoix from "../../episodes/v08-pont-p1/lignes.json";

const SLUG = "v08-pont-p1";
// ---------------------------------------------------------------- horloge : la voix
const LG = lignesVoix as {debut: number; fin: number; qui: string}[];
type Mot = {mot: string; debut: number; fin: number; ligne: number; fp?: boolean};
const MT = (mots as {mots: Mot[]}).mots.map((m) => ({...m}));
/** `fp` = dernier mot d'une phrase (. ? ! … :) d'après le texte de la ligne : un groupe de sous-titre ne le dépasse jamais. */
(() => {
	(lignesVoix as unknown as {texte: string}[]).forEach((l, i) => {
		const mw = MT.filter((m) => m.ligne === i); let k = -1;
		for (const t of l.texte.split(/\s+/)) {
			if (/[\p{L}\p{N}]/u.test(t)) {k++; if (mw[k] && /[.?!…:]["»”]*$/.test(t)) mw[k].fp = true;}
			else if (k >= 0 && /[.?!…:]/.test(t) && mw[k]) mw[k].fp = true;
		}
	});
})();
const L = (i: number, k = 0) => LG[i].debut + k * (LG[i].fin - LG[i].debut);
const M = (i: number, m: string, k = 0, n = 0) => {const w = MT.filter((q) => q.ligne === i && q.mot === m)[n]; if (!w) throw new Error(`mot absent : ${i} ${m}`); return w.debut + k * (w.fin - w.debut);};
const NL = LG.length - 1;                                 // dernière ligne : la réplique de maman
const T_FIGE = L(NL, 1);                                  // image figée au dernier mot
const T_NOIR = T_FIGE + 0.45;                             // puis coupe sèche
const FIN = T_NOIR + 0.2;                                 // ≤ 0,2 s de noir avant le carton
export const DUREE_PONT_P1 = Math.round((FIN + DUREE_CARTON_FIN / 30) * 30) / 30;
export {FIN as FIN_PONT_P1, T_FIGE as T_FIGE_PONT};
const rad = THREE.MathUtils.degToRad;
const cl = THREE.MathUtils.clamp;
const k01 = (t: number, a: number, b: number) => cl((t - a) / (b - a), 0, 1);
const lis = (k: number) => k * k * (3 - 2 * k);
const mx = (a: number, b: number, s: number) => a + (b - a) * s;
const sin = Math.sin, cos = Math.cos;
// ---------------------------------------------------------------- voix : énergie lissée par locuteur
const B = bouches as unknown as Record<string, string>;
const brut = (s: string, i: number) => (i >= 0 && i < s.length ? (s.charCodeAt(i) - 48) / 9 : 0);
const en = (qui: string, t: number) => {
	const s = B[qui]; if (!s) return 0;
	const i = Math.round(t * 30), m = (j: number) => Math.max(brut(s, j - 2), brut(s, j - 1), brut(s, j), brut(s, j + 1), brut(s, j + 2));
	return (m(i - 1) + 2 * m(i) + m(i + 1)) / 4;
};

// ---------------------------------------------------------------- caméra
type Vue = {de: V3; vers: V3; a?: V3; aVers?: V3; fov?: number; flou?: number; penche?: number};
const invLis = (u: number) => 0.5 - Math.sin(Math.asin(1 - 2 * cl(u, 0, 1)) / 3);
const vif = (k: number) => invLis(1 - Math.pow(1 - cl(k, 0, 1), 1.7));
const lineaire = (k: number) => invLis(k);
/** Gros plan : caméra à `d` du point visé, côté `az` (degrés, 0 = +z ; az = lacet du personnage → de face), qui s'approche de `pas`. */
const gros = (c: V3, az: number, d = 9, o: {fov?: number; flou?: number; dy?: number; pas?: number; vy?: number; tourne?: number; penche?: number} = {}): Vue => {
	const s = Math.sin(rad(az)), co = Math.cos(rad(az)), dy = o.dy ?? 0.2, pas = o.pas ?? 0.9, vers: V3 = [c[0], c[1] + (o.vy ?? 0), c[2]];
	const az2 = az + (o.tourne ?? 0), s2 = Math.sin(rad(az2)), c2 = Math.cos(rad(az2));
	return {de: [c[0] + s * d, c[1] + dy, c[2] + co * d], vers, a: [c[0] + s2 * (d - pas), c[1] + dy, c[2] + c2 * (d - pas)], fov: o.fov ?? 32, flou: o.flou ?? 4, penche: o.penche};
};

// ---------------------------------------------------------------- acteurs
const autoParties = (a?: Angles4): readonly Partie[] => {
	if (!a) return VIF.debout;
	const j = (x?: number | number[]) => (Array.isArray(x) ? Math.abs(x[0] ?? 0) + Math.abs(x[1] ?? 0) : Math.abs(x ?? 0));
	return j(a.jambeD) + j(a.jambeG) > 24 || Math.abs(a.racine?.[1] ?? 0) > 6 ? VIF.haut : VIF.debout;
};
type AcP = Omit<Perso4Props, "parle" | "nom"> & Vif & {nom: string; qui?: string};
/** Un personnage vivant ; `qui` = locuteur dont la voix anime la bouche (rien = bouche fermée). */
/** Humeur de la couche vivante, donnée par le plan (contexte) : joyeux, attentif, triste, nerveux, tendu. */
const HumeurCtx = React.createContext<Humeur>("calme");
/** Humeur de la couche vivante (par moments de l'histoire). */
const humeurDe = (t: number): Humeur => t < L(1) ? "calme" : t < L(5) ? "calme" : t < L(10) ? "joyeux" : t < L(13) ? "attentif" : t < L(16) ? "triste" : t < L(19) ? "tendu" : "nerveux";
type Cote = "brasD" | "brasG";
/** `tenus` : bras qui tiennent une main (la couche vivante ne les touche pas : elle décollerait les mains). */
type AcT = AcP & {tenus?: Cote[]};
/** Props de PersoVif4 d'un acteur (mêmes calculs que `Ac`), pour le rendu et pour l'IK des mains. */
const argsAc = ({qui, vif, humeur, parties, tenus, ...p}: AcT, hc: Humeur): Perso4Props & Vif => {
	const lev = (x?: number | number[]) => Math.abs(Array.isArray(x) ? x[0] ?? 0 : x ?? 0);
	const levee = !!p.a && (lev(p.a.brasD) > 50 || lev(p.a.brasG) > 50);
	let pa: readonly Partie[] = parties === VIF.assis ? (["cou", "taille", "epaules"] as Partie[]) : parties ?? (levee ? VIF.souffle : autoParties(p.a));
	if (tenus) pa = pa.filter((x) => !tenus.includes(x as Cote));
	return {ampl: 0.6, parties: pa, vif: Math.max(vif ?? 1.45, levee ? 1.0 : 1.3), humeur: humeur ?? hc, ...p, parle: qui ? en(qui, p.t) : 0} as Perso4Props & Vif;
};
/** Contrôle chiffré (props `controle`) : chaque acteur écrit sa racine et ses deux paumes (console.warn « CTRL … »), lues par outils/controle_mureau_p3.py (non utilisé ici). */
let CUR = "";
const Ac: React.FC<AcT> = (p) => {
	const hc = React.useContext(HumeurCtx);
	if ((getInputProps() as {controle?: boolean}).controle) {
		const q = (v: THREE.Vector3) => [+v.x.toFixed(3), +v.y.toFixed(3), +v.z.toFixed(3)];
		const pos = Array.isArray(p.pos) ? p.pos : [p.pos.x, p.pos.y, p.pos.z];
		console.warn("CTRL " + JSON.stringify({plan: CUR, t: +p.t.toFixed(3), nom: p.nom, pos, taille: p.taille ?? 1, G: q(palmeDe(p, 1)), D: q(palmeDe(p, -1))}));
	}
	if (p.nom === "mamanN") {                                  // maman de nuit : l'écharpe du pont pend de sa main droite (posée dans le monde, pas dans la main : le poing la cachait)
		const q = palmeDe(p, -1);
		return <><PersoVif4 {...argsAc(p, hc)} /><group position={[q.x, q.y + 0.1, q.z]} rotation={[0, rad(p.lacet), 0]}><EcharpePendue t={p.t} long={1.25} vent={0.2} noeud={false} /></group></>;
	}
	return <PersoVif4 {...argsAc(p, hc)} />;
};
// ---------------------------------------------------------------- mains qui se rejoignent (IK à 2 segments, par image)
/** Position (repère du lieu) de la paume d'un acteur, avec la couche vivante : `cote` 1 = main gauche (brasG), -1 = droite (brasD). */
const palmeDe = (p: AcT, cote: 1 | -1): THREE.Vector3 => new THREE.Vector3().setFromMatrixPosition(repereMain4(propsVif(argsAc(p, humeurDe(p.t))), cote));
/** Oriente le bras `cote` de `f` (épaule [lever, écarter] + coude) pour que sa paume arrive sur `T` : Gauss-Newton sur 3 angles, mêmes
 *  matrices que le rendu. Renvoie `f` avec ce bras posé et exclu de la couche vivante. */
const tendre1 = (f: AcT, cote: 1 | -1, T: THREE.Vector3): AcT => {
	const cle: Cote = cote < 0 ? "brasD" : "brasG", a0 = ((f.a?.[cle] as number[] | undefined) ?? [90, 4, 8, 0, 0]);
	const mk = (q: number[]): AcT => ({...f, tenus: [...(f.tenus ?? []), cle], a: {...f.a, [cle]: [q[0], q[1], q[2], a0[3] ?? 0, a0[4] ?? 0, a0[5] ?? 0]} as Angles4});
	let q = [a0[0], a0[1], Math.max(a0[2] ?? 0, 10)];
	for (let it = 0; it < 14; it++) {
		const P = palmeDe(mk(q), cote), e = T.clone().sub(P);
		if (e.length() < 0.006) break;
		const J = [0, 1, 2].map((k) => {const q2 = q.slice(); q2[k] += 1.5; return palmeDe(mk(q2), cote).sub(P).multiplyScalar(1 / 1.5);});
		// (JᵀJ + λI) Δ = Jᵀe, 3×3
		const A = [0, 1, 2].map((r) => [0, 1, 2].map((c) => J[r].dot(J[c]) + (r === c ? 0.02 : 0))), b = J.map((j) => j.dot(e));
		const det = (m: number[][]) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
		const D = det(A), dl = [0, 1, 2].map((c) => det(A.map((row, r) => row.map((v, cc) => (cc === c ? b[r] : v)))) / D);
		q = q.map((v, k) => v + cl(dl[k], -25, 25)); q[2] = cl(q[2], 0, 115);
	}
	return mk(q);
};
/** IK répétée jusqu'à ce que la paume soit à moins de 0,02 de la cible (repereMain4 via palmeDe). */
const tendre = (f: AcT, cote: 1 | -1, T: THREE.Vector3): AcT => {
	let q = tendre1(f, cote, T);
	for (let i = 0; i < 3 && palmeDe(q, cote).distanceTo(T) > 0.02; i++) q = tendre1(q, cote, T);
	return q;
};

// ---------------------------------------------------------------- gestes
type Br = Angles4["brasG"];
const imp = (t: number, t0: number, f = 3.4, z = 0.38) => ressortT(t - t0, f, z);
const mixA = (r: number[], c: number[], k: number) => r.map((v, i) => v + ((c[i] ?? 0) - v) * k) as unknown as Br;
const REST_B = [8, 8, 14, 0, 4];
const merge = (b: AcT, o: Partial<AcT>): AcT => ({...b, ...o, a: {...b.a, ...(o.a ?? {})}} as AcT);
/** Un acteur : tenue `T`, nom, position (repère du lieu), lacet, temps, et réglages. */
const P = (T: Tenue4, nom: string, pos: V3, lacet: number, t: number, o: Partial<AcT> = {}): AcT => ({nom, t, ...T, pos, lacet, ...o} as AcT);
/** Interpolation douce entre des valeurs clés [t, v]. */
const kfv = (t: number, pts: [number, number][]) => {
	if (t <= pts[0][0]) return pts[0][1];
	for (let i = 0; i < pts.length - 1; i++) if (t < pts[i + 1][0]) return mx(pts[i][1], pts[i + 1][1], lis(k01(t, pts[i][0], pts[i + 1][0])));
	return pts[pts.length - 1][1];
};
/** Enveloppe : monte de a à b, redescend de c à d. */
const env = (t: number, a: number, b: number, c: number, d: number) => lis(k01(t, a, b)) * (1 - lis(k01(t, c, d)));
/** Lancer d'un objet à la main `cle` : armement (anticipation 0,5 s, bras en arrière, buste qui se tord), détente rapide jusqu'au lâcher en `tr`,
 *  suivi (bras tendu, buste en avant), retour. `sens` = côté de la torsion. */
const lancer = (t: number, tr: number, cle: Cote = "brasD", sens = 1): Angles4 => {
	const w = lis(k01(t, tr - 0.62, tr - 0.14)), f = lis(k01(t, tr - 0.14, tr + 0.04)), r = lis(k01(t, tr + 0.42, tr + 1.1)), q = 1 - r;
	let a = mixA(REST_B, [-34, 18, 66, 0, 0], w); a = mixA(a as number[], [132, 6, 6, 0, -12], f); a = mixA(a as number[], REST_B, r);
	const contre = cle === "brasD" ? "brasG" : "brasD";
	return {[cle]: a, [contre]: mixA(REST_B, [34, 14, 40, 0, 0], Math.max(w * 0.6, f) * q),
		taille: [(-6 * w + 16 * f) * q, 0, sens * (12 * w - 18 * f) * q], cou: [-3 * w * q, sens * (-8 * w + 8 * f) * q, 0], racine: [0, 7 * f * q, 0]} as Angles4;
};
/** Position d'un objet lancé : arc de A à B entre t0 et t1 (hauteur d'arc `haut`). */
const vol = (t: number, t0: number, t1: number, A: V3, Bp: V3, haut = 2): {p: V3; u: number} => {
	const u = k01(t, t0, t1);
	return {p: [mx(A[0], Bp[0], u), mx(A[1], Bp[1], u) + haut * sin(Math.PI * u), mx(A[2], Bp[2], u)], u};
};
/** Marche le long d'un chemin (points du lieu) : distance parcourue `s` → position et lacet. */
const chemin = (pts: V3[], s: number): {p: V3; lacet: number} => {
	let r = Math.max(0, s);
	for (let i = 0; i < pts.length - 1; i++) {
		const dx = pts[i + 1][0] - pts[i][0], dz = pts[i + 1][2] - pts[i][2], d = Math.hypot(dx, dz);
		if (r <= d || i === pts.length - 2) {const u = Math.min(1, r / d); return {p: [pts[i][0] + dx * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u, pts[i][2] + dz * u], lacet: Math.atan2(dx, dz) * 180 / Math.PI};}
		r -= d;
	}
	return {p: pts[0], lacet: 0};
};
const longueur = (pts: V3[]) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[2] - pts[i][2]), 0);
/** Marche : pose « marcher » à la vitesse du sol `v` (≈ 4 unités/s à vitesse 1). */
const marche = (t: number, v: number, g = 0): Pick<AcT, "a" | "parties"> => ({a: pose("marcher", t + g, {vitesse: Math.max(0.5, v / 4), sol: false}), parties: VIF.marche as Partie[]});
const yP = (x: number) => yPont(x);

// ---------------------------------------------------------------- repères
const LOU_P = PONT.etroit.lou, LEO_P = PONT.etroit.leo;
const O3 = PONT.O;
const w = (q: V3) => V(q[0] + O3[0], q[1] + O3[1], q[2] + O3[2]);
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const HD = 4.6;
const hd = (T: Tenue4, base: V3, dy = 0): V3 => [base[0], base[1] + HD * (T.taille ?? 1) + dy, base[2]];
/** Maman en plein soleil près du thermomètre (24 ; -12) : même cadre que l'écharpe du parapet (plans 11b et 12). */
const MAMAN_P: V3 = [21.8, 0, -10.7];
const T_ECH = PONT.echarpe;
/** Crépuscule : le soleil bas ne jette pas l'ombre de la maison de Léo sur toute la rive été ; visage mieux éclairé. */
const CREP: Partial<Eclairage4Props> = {soleil: {c: "#ffb070", i: 3.0, dir: [70, 26, 20], ombre: 40}, face: {c: "#ffe2c8", i: 4.6, az: 0, el: 8}};
/** Lumière de face un peu plus douce pour les gros plans de Lou (la neige + la peau claire brûlaient). */
const FACE_LOU: Partial<Eclairage4Props> = {face: {c: "#e4e8ff", i: 2.3, az: 0, el: 8}};
// ---------------------------------------------------------------- les plans : les temps clés
const T_L9 = M(8, "lance") + 0.05;                         // Léo lâche la fleur
const T_C9 = T_L9 + 0.52;                                  // Lou l'attrape
const T_L10 = M(9, "boules") + 0.0;                        // Lou lâche la boule
const T_I10 = M(9, "l'eau") - 0.02;                        // la boule d'eau arrive sur Léo
const T_FL14 = L(13) - 0.05;                               // la fleur du soir où Lou ne l'attrape pas
// Léo lance la fleur (partie 1 de la ligne 8) : lui, de profil, face à Lou (−x)
const leoLance = (t: number, o: Partial<AcT> = {}): AcT => P(LEO_ETE, "leo", LEO_P, -90, t, {a: lancer(t, T_L9, "brasD", 1), expr: [[0, "sourire"], [T_L9, "joie"]] as never, qui: "narr",
	objetD: t < T_L9 + 0.02 ? <Fleur p={[0, 0.05, 0]} rx={0} s={1.1} h={0.8} /> : undefined, ...o});
const PALME_L9: V3 = (() => {const q = palmeDe(leoLance(T_L9), -1); return [q.x, q.y, q.z];})();
const CATCH: V3 = [LOU_P[0] + 1.15, LOU_P[1] + 3.7, LOU_P[2] + 0.1];
/** Lou qui attrape la fleur à deux mains, la sent, sourit (plans 9b-9c). */
const louCatch = (t: number, o: Partial<AcT> = {}): {lou: AcT; fleur: V3 | null; bout: V3} => {
	const tn = T_C9 + 0.28, td = M(8, "dans") + 0.05;
	const ap = k01(t, T_C9 - 0.55, T_C9 - 0.05);                         // les mains s'ouvrent, montent
	const nez: V3 = [LOU_P[0] + 0.8, LOU_P[1] + 2.0, LOU_P[2] + 0.7];  // sous le nez
	const bas: V3 = [LOU_P[0] + 1.2, LOU_P[1] + 1.9, LOU_P[2] + 0.55];   // vers la neige
	let T1: V3 = [mx(LOU_P[0] + 0.6, CATCH[0], lis(ap)), mx(LOU_P[1] + 2.6, CATCH[1], lis(ap)), CATCH[2]];
	let T2: V3 = T1;
	if (t > T_C9) {
		const k1 = lis(k01(t, T_C9 + 0.04, tn)), k2 = lis(k01(t, td, td + 0.5));
		T1 = [mx(CATCH[0], nez[0], k1), mx(CATCH[1], nez[1], k1), mx(CATCH[2], nez[2], k1)];
		T2 = [mx(T1[0], bas[0], k2), mx(T1[1], bas[1], k2), mx(T1[2], bas[2], k2)];
	} else T2 = T1;
	const base = P(LOU, "lou", LOU_P, 62, t, {expr: t < T_C9 ? "surpris" : t < td ? "joie" : "sourire", a: {cou: [mx(0, 14, k01(t, tn, tn + 0.15)), 0, 0], taille: [8 * lis(k01(t, td, td + 0.6)), 0, 0]}, ...o});
	const mid = new THREE.Vector3(T2[0], T2[1], T2[2]);
	const g = tendre(tendre(base, 1, mid.clone().add(new THREE.Vector3(0.1, 0, -0.18))), -1, mid.clone().add(new THREE.Vector3(0.1, 0, 0.18)));
	const pG = palmeDe(g, 1), pD = palmeDe(g, -1), m = pG.clone().add(pD).multiplyScalar(0.5);
	return {lou: g, fleur: t >= T_C9 ? [m.x, m.y - 0.1, m.z] : null, bout: [m.x, m.y, m.z]};
};

// ---------------------------------------------------------------- les trois petits composants du décor de l'épisode
/** Gouttes d'eau qui tombent d'une tête mouillée : `p` = centre de la tête, `k` 0…1 = quantité. */
const Gouttes: React.FC<{p: V3; t: number; n?: number; k?: number; r?: number}> = ({p, t, n = 14, k = 1, r = 0.9}) => {
	const im = useMemo(() => {const m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshStandardMaterial({color: "#c8ecff", roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.85, emissive: "#6aa8c8", emissiveIntensity: 0.25}), n); m.frustumCulled = false; return m;}, [n]);
	const o = new THREE.Object3D();
	for (let i = 0; i < n; i++) {
		const g = i * 2.399 + 1.3, u = (t * (0.7 + (i % 5) * 0.09) + (i * 0.37) % 1) % 1, h = p[1] + 0.3 - u * u * 4.4;
		const on = i < n * k && h > 0.05;
		o.position.set(p[0] + sin(g) * r * (0.6 + 0.4 * u), h, p[2] + cos(g * 1.7) * r * 0.8);
		o.scale.set(on ? 0.05 : 0, on ? 0.085 : 0, on ? 0.05 : 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
	}
	im.instanceMatrix.needsUpdate = true;
	return <primitive object={im} />;
};
/** Pièce de monnaie tenue (objet de main). */
const Piece: React.FC = () => <mesh material={matUni("#f2c636", 0.25, 0.8)} position={[0, -1.2, 0.1]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.34, 0.34, 0.05, 16]} /></mesh>;
/** Sacs, objets qui tournent dans l'eau : une fleur qui flotte (plan 14a) et ses ronds dans l'eau. */
const FleurFlotte: React.FC<{p: V3; t: number}> = ({p, t}) => <group position={p}>
	<Fleur rx={72} ry={t * 40} s={1.15} h={0.8} />
	{[0, 1].map((i) => {const u = (t * 0.9 + i * 0.5) % 1; return <mesh key={i} position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.5 + u * 1.2, 0.56 + u * 1.2, 24]} /><meshBasicMaterial color="#e8f6ff" transparent opacity={0.5 * (1 - u)} depthWrite={false} /></mesh>;})}
</group>;

/** Larmes qui coulent sur les joues (repère de la tête : yeux y -0,1, joues x ±0,27) : filet clair + gouttes qui descendent en boucle ; `k` 0…1 = intensité. */
const Larmes: React.FC<{t: number; k?: number; ecart?: number}> = ({t, k = 1, ecart = 0.27}) => {
	const m = useMemo(() => new THREE.MeshBasicMaterial({color: "#d8f2ff", transparent: true, opacity: 0.85, toneMapped: false}), []);
	const f = useMemo(() => new THREE.MeshBasicMaterial({color: "#bfe6ff", transparent: true, opacity: 0.45, toneMapped: false}), []);
	if (k <= 0) return null;
	return <group>{[-1, 1].map((sd) => {
		const x = sd * ecart, z = Math.sqrt(Math.max(0.01, 0.36 - x * x)) + 0.012;
		return <group key={sd}>
			<mesh material={f} position={[x, -0.25, z]} scale={[0.028, 0.2 * k, 0.01]}><sphereGeometry args={[1, 8, 6]} /></mesh>
			{[0, 1].map((i) => {const u = (t * 0.9 + i * 0.5 + (sd > 0 ? 0.25 : 0)) % 1; return <mesh key={i} material={m} position={[x, -0.16 - 0.3 * u, z + 0.01]} scale={[0.035 * k, 0.055 * k, 0.02]}><sphereGeometry args={[1, 8, 6]} /></mesh>;})}
		</group>;
	})}</group>;
};
/** Lou en larmes : visage triste, joues mouillées. */
const louTriste = (t: number, k = 1): Tenue4 => ({...LOU, extraTete: <>{LOU.extraTete}<Larmes t={t} k={k} /></>});
// ---------------------------------------------------------------- types de plan
type Ctx = {t: number; d: number; k: number; dur: number};
type Plan = {
	n: string; t: number; vue: Vue; lum?: keyof typeof ECL_PONT; lieu?: Partial<PropsPont> | ((t: number) => Partial<PropsPont>);
	sujet?: V3 | null; rayon?: number; ecl?: Partial<Eclairage4Props>; jeu: (c: Ctx) => React.ReactNode;
	kf?: (k: number) => number; st?: number; sec?: number;
};

// ---------------------------------------------------------------- acteurs réutilisés
/** Léo hausse les épaules (bras écartés, épaules qui montent, tête de côté). */
const hausse = (t: number, t0: number): Angles4 => {
	const e = imp(t, t0, 3.6, 0.35) * (1 - lis(k01(t, t0 + 0.9, t0 + 1.6)));
	return {epaules: [0, 0.3 * e], brasD: mixA(REST_B, [22, 28, 58, 0, 0], e), brasG: mixA(REST_B, [22, 28, 58, 0, 0], e), cou: [0, 0, 11 * e]};
};
/** Sursaut : buste en arrière, bras qui se lèvent. */
const sursaut = (t: number, t0: number, force = 1): Angles4 => {
	const e = imp(t, t0, 4.2, 0.3) * (1 - lis(k01(t, t0 + 0.8, t0 + 1.5))) * force;
	return {taille: [-10 * e, 0, 4 * e], cou: [-8 * e, 0, 0], racine: [0, -5 * e, 0], brasD: mixA(REST_B, [28, 38, 48, 0, 0], e), brasG: mixA(REST_B, [26, 40, 52, 0, 0], e)};
};
/** Le boulanger derrière son étal : la pince et son flocon unique, fier. */
const PROPS_BOUL = (t: number): AcT => P(BOULANGER_ETE, "boul", add(PONT.boulangerie, [2.6, 0, 0]), -115, t, {expr: "malice", a: {brasD: [88 + 3 * sin(t * 2.2), 14, 46 - 2 * sin(t * 2.2), 0, 0], brasG: [20, 4, 30, 0, 0], cou: [-4, 0, 0]}, objetD: <PinceSucre t={t} />, vif: 0.3});
const MAIN_BOUL = new THREE.Vector3(0, -1.2, 0).applyMatrix4(repereMain4(PROPS_BOUL(1.3), -1)).toArray() as V3;
const TETE_BOUL = hd(BOULANGER_ETE, add(PONT.boulangerie, [2.6, 0, 0]));
const MILIEU_BOUL = [(MAIN_BOUL[0] + TETE_BOUL[0]) / 2, (MAIN_BOUL[1] + TETE_BOUL[1]) / 2, (MAIN_BOUL[2] + TETE_BOUL[2]) / 2] as V3;
const FILE_ETAL = (t: number) => [0, 1, 2, 3].map((i) => <Ac key={i} {...P(figurantEte(20 + i, {genre: i % 2 ? "fille" : "garcon"}), `q${i}`, [26.8, 0, 26.2 + i * 2.5], -170, t, {expr: "sourire"})} />);
const BATONS = {objetD: <BatonSki />, objetG: <BatonSki />};
const PLAGE_M = PONT.plageMaire;
/** Le maire : combinaison de ski, sueur à grosses gouttes qui coulent (t). */
const maire = (t: number, o: Partial<AcT> = {}): AcT => P(maireSki({skis: true, t}), "maire", PLAGE_M, -50, t, {expr: "gene", ...o});
/** Maman en été (plans 11-13) : écharpe remontée `r` 0…1. */
const maman = (t: number, r = 0, o: Partial<AcT> = {}): AcT => P(mamanEte({remonte: r, t}), "maman", MAMAN_P, -90, t, o);
const LEO_P2 = leoPull(false), LEO_P3 = leoPull(true);
const MAIS_LEO: V3 = [39, 0, 76];                                     // Léo derrière la table de la terrasse, face à −x
const T_18C = M(17, "Et") + 0.2;
const leo18c = (t: number): AcT => P(LEO_P2, "leo", MAIS_LEO, -90, t, {a: {brasD: [58, 14, 104, 0, 0], brasG: [8, 8, 14, 0, 4], cou: [0, 0, 0]}, expr: "determine", objetD: <Fleur p={[0, 0.02, 0.05]} s={1.25} h={0.8} rx={180} />});
const PALM_18C: V3 = (() => {const q = palmeDe(leo18c(T_18C), -1); return [q.x, q.y, q.z];})();
const YB = (x: number) => yP(x);
/** Léo au pont, la nuit (sac, pull, fleur) : `x` = abscisse sur le tablier. */
const leoNuit = (t: number, x: number, lacet = -90, o: Partial<AcT> = {}): AcT => P(LEO_P3, "leo", [x, x > 24.5 ? 0.25 : YB(x), 0.4], lacet, t, {objetD: <Fleur p={[0, 0.02, 0.05]} s={1.0} h={0.8} rx={-8} />, ...o});
const MAM_N: V3 = [0.6, YB(0.6), -0.6];
/** Maman de nuit : l'écharpe du pont dans la main droite, la paume ramenée devant la poitrine (IK) à côté du pan de l'écharpe qu'elle porte au cou. */
const mamanNuit = (t: number, lacet: number, o: Partial<AcT> = {}): AcT => {
	const base = merge(P(MAMAN_NUIT, "mamanN", MAM_N, lacet, t, {a: {brasD: [58, 12, 94, 0, 0], brasG: [8, 8, 14, 0, 4]}}), o), r = rad(lacet);
	return tendre(base, -1, new THREE.Vector3(MAM_N[0] - cos(r) * 0.5 + sin(r) * 0.95, MAM_N[1] + 3.3, MAM_N[2] + sin(r) * 0.5 + cos(r) * 0.95));
};


// ---------------------------------------------------------------- boule de neige de Lou (10a-10c), chemin de maman (13a), buée
const louBoule = (t: number, o: Partial<AcT> = {}): AcT => P(LOU, "lou", LOU_P, 90, t, {expr: "malice", a: lancer(t, T_L10, "brasD", -1), objetD: t < T_L10 + 0.02 ? <BouleNeigeFond p={[0, -1.2, 0.05]} k={0} r={0.42} t={t} /> : undefined, ...o});
const PALME_L10: V3 = (() => {const q = palmeDe(louBoule(T_L10), -1); return [q.x, q.y, q.z];})();
const FACE_LEO: V3 = [LEO_P[0] - 0.7, LEO_P[1] + 4.4, LEO_P[2]];
const BOULE_AT = (t: number): V3 => vol(t, T_L10, T_I10, PALME_L10, FACE_LEO, 2.4).p;
/** La boule de neige en vol : elle fond (k 0 → 1) et arrive en boule d'eau sur le visage de Léo. */
const BouleVol: React.FC<{t: number}> = ({t}) => t >= T_L10 && t < T_I10 + 0.04 ? <BouleNeigeFond p={BOULE_AT(t)} k={0.8 * k01(t, T_L10, T_I10)} r={0.6} t={t} dir={[1, 0, 0]} /> : null;
const DETOUR: V3[] = [[21, 0, 22], [24, 0, 25], [27, 0, 28.5], [24, 0, 32], [21, 0, 35]];
const DROIT: V3[] = [[19.0, 0, 22], [19.0, 0, 35]];
/** Buée qui sort de la bouche (froid côté hiver) : quelques petites volutes qui montent et s'effacent. */
const texBuee = (() => {let t: THREE.CanvasTexture | null = null; return () => {if (t) return t; const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d")!; const d = g.createRadialGradient(32, 32, 2, 32, 32, 30); d.addColorStop(0, "rgba(255,255,255,0.9)"); d.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = d; g.fillRect(0, 0, 64, 64); t = new THREE.CanvasTexture(c); return t;};})();
const Buee: React.FC<{p: V3; t: number; dir?: V3}> = ({p, t, dir = [0.82, 0, 0.57]}) => <group position={p}>
	{[0, 1, 2, 3].map((i) => {const u = (t * 0.8 + i * 0.25) % 1, s = 0.12 + u * 0.4; return <sprite key={i} position={[dir[0] * u * 0.9 + sin(i * 2.1) * 0.08, u * 0.55, dir[2] * u * 0.9]} scale={[s, s, 1]}><spriteMaterial map={texBuee()} transparent opacity={0.55 * Math.sin(u * Math.PI)} depthWrite={false} /></sprite>;})}
</group>;

// ---------------------------------------------------------------- les plans
const PLANS: Plan[] = [
	// ======================================== ligne 0 : « Dans cette ville, il neige toujours… » l'image choc, la carte postale
	{n: "1a", t: 0, vue: {de: [3, 60, 100], vers: [0, 4, -50], a: [3, 47, 93], aVers: [0, 4, -50], fov: 50, flou: 0}, lum: "aerien", lieu: {neigeTaille: 1.0, neigeProche: 0, rideau2: false, neigeLarge: true}, sujet: null, kf: lineaire, st: 1560,
		jeu: () => null},
	{n: "1b", t: M(0, "De") - 0.05, vue: {de: [0.5, 0.7, 48], vers: [0, 4, -10], a: [0.4, 1.4, 40], aVers: [0, 5.2, -10], fov: 52, flou: 0}, lum: "aerien", lieu: {neigeTaille: 0.5, neigeProche: 2500}, sujet: null, jeu: () => null},
	// ======================================== ligne 1 : « Entre les deux, un seul pont… Pas de retour. »
	{n: "2a", t: L(1) - 0.05, vue: {de: [13, 7.5, 34], vers: [0, 3.4, 0], a: [-3, 7.6, 34], aVers: [-2, 3.6, 0], fov: 44, flou: 0}, lum: "ete", sujet: null, kf: lineaire, jeu: () => null},
	{n: "2b", t: M(1, "qu'une") - 0.12, vue: {de: [41.5, 5.1, 5.6], vers: [27.5, 4.9, 5], a: [36.5, 5.1, 5.4], aVers: [27.5, 4.9, 5], fov: 36, flou: 0}, lum: "ete", sujet: null, jeu: () => null},
	{n: "2c", t: M(1, "Pas") - 0.1, vue: {de: [-15, 7.4, 6], vers: [-26.5, 4.2, -1], a: [-16.5, 7.2, 5], aVers: [-26.5, 4.3, -1], fov: 40, flou: 0}, lum: "hiver", sujet: [-26.5, 4.6, -1], rayon: 4,
		jeu: ({t}) => {
			const t0 = M(1, "Pas") - 0.1, tR = M(1, "retour"), arr = 1 - lis(k01(t, t0, t0 + 0.5)), rec = lis(k01(t, tR + 0.02, tR + 0.4));
			const g = t < t0 + 0.5 ? marche(t, 6) : {a: {taille: [-9 * rec, 0, 0], cou: [-6 * rec, 0, 0], brasD: mixA(REST_B, [30, 30, 40, 0, 0], rec), brasG: mixA(REST_B, [26, 32, 44, 0, 0], rec)} as Angles4, parties: VIF.haut as Partie[]};
			return <Ac {...P(figurantHiverPont(11), "h2c", [-26.5 - 3.0 * arr - 1.6 * rec, 0, -1], 110, t, {expr: [[0, "neutre"], [tR - 0.02, "peur"]] as never, ...g})} />;
		}},
	// ======================================== ligne 2 : « Côté hiver… Ils croient que les fleurs, ça se tricote. »
	{n: "3a", t: L(2) - 0.05, vue: {de: [-19, 6.4, 40], vers: [-36, 2, 30], a: [-22, 6.1, 38.5], aVers: [-35.5, 2.6, 30.5], fov: 40, flou: 0}, lum: "hiver", sujet: [-34, 3.8, 31], rayon: 5,
		jeu: ({t}) => <>
			<Ac {...P(figurantHiverPont(4, {enfant: true}), "e1", [-36.2, 0, 32.2], 55, t, {expr: "joie", a: sautille(t, 1, 1.6), parties: VIF.haut as Partie[]})} />
			<Ac {...P(figurantHiverPont(6, {genre: "fille", enfant: true}), "e2", [-34.0, 0, 29.8], 55, t, {expr: "sourire", a: {...coudre(t, 2)}, parties: VIF.haut as Partie[]})} /></>},
	{n: "3b", t: M(2, "Ils") - 0.1, vue: gros([-33.4, 2.8, 33.2], 22, 9.0, {fov: 36, flou: 3, pas: 0.9, dy: 0.2}), lum: "hiver", sujet: [-33.4, 3.0, 33.2], rayon: 3, lieu: {neigeProche: 1500},
		jeu: ({t}) => {
			const wg = sin(t * 6), kn = 0.35 + 0.65 * k01(t, M(2, "Ils"), M(2, "tricote"));
			return <><Ac {...P(figurantHiverPont(6, {genre: "fille", enfant: true}), "e2", [-33.4, 0, 33.2], 22, t, {expr: "sourire", a: {brasD: [30 + 5 * wg, -6, 72 + 8 * wg, 0, 0], brasG: [30 - 5 * wg, 6, 72 - 8 * wg, 0, 0], cou: [18, 0, 0], taille: [7, 0, 0]}, parties: VIF.haut as Partie[]})} />
				<group position={[-33.4 + sin(rad(22)) * 0.85, 2.05, 33.2 + cos(rad(22)) * 0.85]} rotation={[0, rad(22), 0]} scale={1.1}><AiguillesFleur c="#e86ab8" k={kn} /></group></>;
		}},
	{n: "3c", t: M(2, "tricote") - 0.2, vue: {de: [-29.6, 2.4, 36.4], vers: [-33.4, 1.1, 32.4], a: [-30.8, 2.0, 35.2], aVers: [-33.4, 1.3, 32.4], fov: 36, flou: 3}, lum: "hiver", sujet: null, lieu: {neigeProche: 1500},
		jeu: ({t}) => <FleurLaine p={[-33.4, 0, 32.4]} c="#e86ab8" s={1.3 * (0.1 + 0.9 * Math.min(1.1, imp(t, M(2, "tricote") - 0.08, 4, 0.45)))} />},
	// ======================================== ligne 3 : « Côté été… Trois euros le flocon. »
	{n: "4a", t: L(3) - 0.05, vue: {de: [35, 8.2, -3], vers: [15, 4.8, 9], a: [33, 8.0, -2], aVers: [15, 4.8, 9], fov: 46, flou: 0}, lum: "ete", sujet: [21, 4.5, 9], rayon: 9,
		jeu: ({t}) => <>
			<Ac {...P(figurantEte(1), "g1", [20.5, 0, 6], -92, t, {expr: "surpris", a: {brasD: mixA(REST_B, [138, 10, 112, 0, 0], env(t, L(3), L(3) + 0.4, L(3) + 3, L(3) + 3.4)), cou: [-12, 0, 0]}})} />
			<Ac {...P(figurantEte(2, {genre: "fille"}), "g2", [22, 0, 9], -80, t, {expr: "surpris", a: {cou: [-10, 4 * sin(t * 1.4), 0], brasD: mixA(REST_B, [86, 10, 4, 0, 0], env(t, L(3) + 0.3, L(3) + 0.7, L(3) + 3, L(3) + 3.4))}})} />
			<Ac {...P(figurantEte(5), "g3", [19.8, 0, 11.8], -98, t, {expr: "joie", a: {cou: [-8, 0, 0]}})} />
			<Ac {...P(figurantEte(7, {genre: "fille"}), "g4", [23.2, 0, 14], -86, t, {expr: "surpris", a: {cou: [-10, 0, 0]}})} /></>},
	{n: "4b", t: M(3, "Le") - 0.1, vue: {de: [16, 5.4, 14], vers: [29.5, 3.8, 23], a: [18.5, 5.3, 15.8], aVers: [30, 3.9, 23], fov: 42, flou: 0}, lum: "ete", sujet: [31.6, 5.2, 22], rayon: 5,
		jeu: ({t}) => <><Ac {...PROPS_BOUL(t)} />{FILE_ETAL(t)}</>},
	{n: "4c", t: M(3, "Trois") - 0.1, vue: {de: add(MAIN_BOUL, [-5.0, 0.4, -2.2]), vers: MILIEU_BOUL, a: add(MAIN_BOUL, [-4.0, 0.3, -1.8]), aVers: MILIEU_BOUL, fov: 42, flou: 3}, lum: "ete", ecl: {face: {c: "#fff0e0", i: 5.6, az: 0, el: 8}} as Partial<Eclairage4Props>, sujet: add(MAIN_BOUL, [0, 0.5, 0]), rayon: 3, lieu: {etal: false},
		jeu: ({t}) => <Ac {...PROPS_BOUL(t)} />},
	{n: "4d", t: M(3, "flocon") - 0.15, vue: {de: [22.5, 5.8, 15.6], vers: [29.2, 4.2, 22.4], a: [23.6, 5.6, 16.6], aVers: [29.2, 4.2, 22.4], fov: 56, flou: 2}, lum: "ete", ecl: {face: {c: "#fff0e0", i: 5.6, az: 0, el: 8}} as Partial<Eclairage4Props>, sujet: [29.4, 4.4, 22.4], rayon: 4,
		jeu: ({t}) => {
			const t0 = M(3, "flocon") - 0.15, e = env(t, t0 + 0.1, t0 + 0.5, t0 + 3, t0 + 3.4);
			return <>
				<Ac {...merge(PROPS_BOUL(t), {a: {brasG: mixA(REST_B, [82, -8, 14, 0, 0], e)}})} />
				<Ac {...P(figurantEte(20), "client", [27.0, 0, 22.4], 88, t, {expr: "joie", a: {brasD: mixA(REST_B, [92, 8, 8, 0, 0], e), cou: [4, 0, 0]}, objetD: <Piece />})} /></>;
		}},
	// ======================================== ligne 4 : « Le maire, lui… en combinaison de ski. »
	{n: "5a", t: L(4) - 0.05, vue: {de: [14.5, 5.0, -21.5], vers: [22, 3.6, -30], a: [15.5, 4.8, -22.8], aVers: [22, 3.7, -30], fov: 42, flou: 0}, lum: "ete", sujet: [22, 5.2, -30], rayon: 5,
		jeu: ({t}) => <Ac {...maire(t, {a: {brasD: [22 + 6 * sin(t * 1.6), 14, 20, 0, 0], brasG: [22 - 6 * sin(t * 1.6), 14, 20, 0, 0], racine: [0, 0, 2.5 * sin(t * 1.1)], cou: [0, 6 * sin(t * 0.9), 0]}, ...BATONS})} />},
	{n: "5b", t: M(4, "vingt") - 0.1, vue: gros(hd(MAIRE_SKI, PLAGE_M, 0.15), -50, 7.2, {fov: 30, pas: 0.8, dy: 0.2}), lum: "ete", sujet: hd(MAIRE_SKI, PLAGE_M), rayon: 3,
		jeu: ({t}) => {
			const t0 = M(4, "vingt") - 0.1, e = env(t, t0 + 0.2, t0 + 0.6, t0 + 1.5, t0 + 1.9), fr = 8 * sin(t * 9) * e;
			return <Ac {...maire(t, {a: {brasG: mixA(REST_B, [152 + fr, -4, 112, 0, 0], e), brasD: [22, 14, 20, 0, 0], cou: [-4 * e, 0, 5 * e]}, objetD: <BatonSki />, expr: "gene"})} />;
		}},
	{n: "5c", t: M(4, "combinaison") - 0.1, vue: {de: [24.5, 3.0, -13.5], vers: [21.2, 2.3, -29.5], a: [24.0, 2.8, -15.5], aVers: [20.8, 2.3, -29.8], fov: 46, flou: 0}, lum: "ete", sujet: [21.5, 3.6, -30], rayon: 6,
		jeu: ({t}) => {
			const t0 = M(4, "combinaison") - 0.1, s = 1.1 * (t - t0), p = chemin([[22, 0, -30], [19.4, 0, -29]], s);
			const m = 0.5 + 0.5 * sin((t - t0) * 7);
			return <Ac {...maire(t, {pos: [p.p[0], -0.14 * m, p.p[2]], lacet: -92, a: {...pose("marcher", t, {vitesse: 0.55, force: 0.7, sol: false}), taille: [10 + 6 * m, 0, 0], brasD: [30 + 24 * sin((t - t0) * 7), 14, 30, 0, 0], brasG: [30 - 24 * sin((t - t0) * 7), 14, 30, 0, 0]}, parties: VIF.marche as Partie[], ...BATONS})} />;
		}},
	// ======================================== ligne 5 : « Moi, c'est Léo… Et elle, c'est Lou. Côté hiver. »
	{n: "6a", t: L(5) - 0.05, vue: {de: [12.5, 6.4, 74], vers: [7.7, 5, 62], a: [11.2, 6.2, 72.5], aVers: [7.7, 5, 62], fov: 38, flou: 0}, lum: "etroit", sujet: add(LEO_P, [0, 4.8, 0]), rayon: 3,
		jeu: ({t}) => {
			const t0 = L(5), c = env(t, t0 - 0.05, t0 + 0.25, t0 + 1.0, t0 + 1.3), d = env(t, t0 + 0.85, t0 + 1.15, t0 + 2.2, t0 + 2.5);
			return <Ac {...P(LEO_ETE, "leo", LEO_P, -25, t, {qui: "narr", expr: "sourire", a: {brasD: mixA(mixA(REST_B, [30, -26, 112, 20, 0], c) as unknown as number[], [74, 34, 22, 0, 0], d), cou: [2 * c, -4 * c, 4 * c]}})} />;
		}},
	{n: "6a2", t: M(5, "Douze") - 0.1, vue: gros(hd(LEO_ETE, LEO_P), -25, 7.0, {fov: 30, pas: 0.8, dy: 0.2}), lum: "etroit", sujet: hd(LEO_ETE, LEO_P), rayon: 3,
		st: 1500, jeu: ({t}) => <Ac {...P(LEO_ETE, "leo", LEO_P, -25, t, {qui: "narr", expr: "sourire", a: hausse(t, M(5, "Douze") + 0.05)})} />},
	{n: "6b", t: M(5, "Et") - 0.1, vue: {de: [-3.2, 6.0, 73], vers: [-8.2, 4.4, 62], a: [-4.2, 5.8, 71.5], aVers: [-8.2, 4.5, 62], fov: 38, flou: 0}, lum: "hiver", sujet: add(LOU_P, [0, 4.6, 0]), rayon: 3, lieu: {neigeProche: 2500},
		jeu: ({t}) => {
			const t0 = M(5, "Lou") - 0.25, e = env(t, t0, t0 + 0.3, t0 + 1.8, t0 + 2.2);
			return <Ac {...P(LOU, "lou", LOU_P, 30, t, {expr: "sourire", a: {brasD: mixA(REST_B, [150 + 14 * sin(t * 10), 22, 20 + 6 * sin(t * 10 + 1), 0, 0], e), cou: [0, 0, 5 * e]}})} />;
		}},
	// ======================================== ligne 6 : « Là où la rivière est la plus étroite… un coup de soleil. »
	{n: "7a", t: L(6) - 0.05, vue: {de: [0, 6.0, 90], vers: [0, 3.9, 62], a: [0, 5.8, 86], aVers: [0, 3.9, 62], fov: 60, flou: 0}, lum: "etroit", sujet: [0, 4, 62], rayon: 12, lieu: {neigeProche: 1500},
		jeu: ({t}) => {
			const e = env(t, L(6), L(6) + 0.3, L(6) + 2.0, L(6) + 2.4);
			return <>
				<Ac {...P(LOU, "lou", LOU_P, 55, t, {expr: "sourire", a: {brasD: mixA(REST_B, [150 + 12 * sin(t * 9), 22, 24, 0, 0], e)}})} />
				<Ac {...P(LEO_ETE, "leo", LEO_P, -55, t, {expr: "sourire", a: {brasG: mixA(REST_B, [150 + 12 * sin(t * 9 + 2), 22, 24, 0, 0], e)}})} /></>;
		}},
	{n: "7b", t: M(6, "Elle") - 0.1, vue: gros(hd(LOU, LOU_P), 30, 7.4, {fov: 30, pas: 0.8, dy: 0.2}), lum: "hiver", sujet: hd(LOU, LOU_P), rayon: 3, lieu: {neigeProche: 2500},
		st: 1500, jeu: ({t}) => {
			const t0 = M(6, "Elle") - 0.1, s = env(t, t0 + 0.2, t0 + 0.35, t0 + 1.0, t0 + 1.2), e = env(t, M(6, "rouge") - 0.05, M(6, "rouge") + 0.25, M(6, "rouge") + 0.9, M(6, "rouge") + 1.2);
			return <Ac {...P(LOU, "lou", LOU_P, 30, t, {expr: "sourire", a: {cou: [-7 * Math.abs(sin(t * 15)) * s + 3 * e, 0, 4 * e], brasD: mixA(REST_B, [112, -6, 112, 0, 0], e), taille: [-2 * s, 0, 0]}})} />;
		}},
	{n: "7c", t: M(6, "Moi") - 0.1, vue: gros(hd(LEO_ETE, LEO_P), -50, 7.0, {fov: 30, pas: 0.8, dy: 0.2}), lum: "etroit", sujet: hd(LEO_ETE, LEO_P), rayon: 3,
		st: 1500, jeu: ({t}) => {
			const tS = M(6, "coup"), e = env(t, tS - 0.1, tS + 0.25, tS + 1.0, tS + 1.3);
			return <Ac {...P(LEO_ETE, "leo", LEO_P, -50, t, {qui: "narr", expr: [[0, "sourire"], [tS - 0.05, "douleur"]] as never, a: {brasD: mixA(REST_B, [112, 6, 112, 0, 0], e), cou: [2 * e, 0, -5 * e], taille: [-3 * e, 0, 0]}})} />;
		}},
	// ======================================== ligne 7 : Lou « Elles sentent quoi, les vraies fleurs ? »
	{n: "8a", t: L(7) - 0.06, vue: gros(hd(LOU, LOU_P), 55, 7.6, {fov: 28, pas: 1.2, dy: 0.2, tourne: -6}), lum: "hiver", ecl: FACE_LOU, sujet: hd(LOU, LOU_P), rayon: 3, lieu: {neigeProche: 2500},
		st: 1500, jeu: ({t}) => <>
			<Ac {...P(LOU, "lou", LOU_P, 55, t, {qui: "lou", expr: [[0, "sourire"], [M(7, "quoi"), "surpris"], [M(7, "vraies"), "sourire"]] as never, a: {cou: [-3, 0, 9 * env(t, L(7) - 0.1, L(7) + 0.4, L(7) + 1.5, L(7) + 2)], taille: [3 * env(t, L(7), L(7) + 0.4, L(7) + 1.4, L(7) + 1.9), 0, 0]}})} />
			<Buee p={[LOU_P[0] + 0.5, LOU_P[1] + 4.0, LOU_P[2] + 0.35]} t={t} /></>},
	// ======================================== ligne 8 : « Alors chaque jour, je lui en lance une… Ça les conserve. »
	{n: "9a", t: L(8) - 0.05, vue: {de: [-2.8, 5.8, 55.5], vers: [5.4, 5.0, 62], a: [-1.6, 5.7, 56.6], aVers: [5.4, 5.0, 62], fov: 42, flou: 0}, lum: "etroit", sujet: add(LEO_P, [0, 4.8, 0]), rayon: 3,
		jeu: ({t}) => <Ac {...leoLance(t)} />},
	{n: "9a2", t: T_L9 - 0.03, vue: {de: [0, 5.6, 94], vers: [0, 4.8, 62], a: [0, 5.5, 90], aVers: [0, 4.8, 62], fov: 56, flou: 0}, lum: "etroit", sujet: [0, 4.8, 62], rayon: 12,
		jeu: ({t}) => {
			const f = vol(t, T_L9, T_C9, PALME_L9, CATCH, 1.5), c = louCatch(t);
			return <>
				<Ac {...leoLance(t)} /><Ac {...c.lou} />
				{t >= T_L9 && t < T_C9 && <Fleur p={f.p} rx={90 + 700 * f.u} ry={30 + 500 * f.u} s={1.1} h={0.8} />}
				{c.fleur && <Fleur p={c.fleur} rx={-10} s={1.0} h={0.8} />}</>;
		}},
	{n: "9b", t: T_C9 - 0.04, vue: gros([LOU_P[0], LOU_P[1] + 3.5, LOU_P[2]], 62, 9.6, {fov: 36, pas: 1.0, dy: 0.5, flou: 3}), lum: "hiver", ecl: FACE_LOU, sujet: [LOU_P[0], 4.3, LOU_P[2]], rayon: 3, lieu: {neigeProche: 2500},
		st: 1500, jeu: ({t}) => {const c = louCatch(t); return <><Ac {...c.lou} />{c.fleur && <Fleur p={c.fleur} rx={-10} s={1.0} h={0.8} />}</>;}},
	{n: "9c", t: M(8, "dans") - 0.1, vue: {de: [-4.0, 5.6, 72], vers: [-10.4, 1.6, 61.2], a: [-5.4, 5.2, 70], aVers: [-10.6, 1.6, 61], fov: 44, flou: 2}, lum: "hiver", sujet: [-10.4, 1.8, 61], rayon: 5, lieu: {neigeProche: 2500},
		jeu: ({t}) => {
			const td = M(8, "dans") + 0.05, ku = lis(k01(t, M(8, "dans") - 0.1, M(8, "dans") + 0.3)), cible: V3 = [-10.4, 0.5, 60.5], kb = lis(k01(t, td, td + 0.45));
			const pos: V3 = [mx(LOU_P[0], -9.2, ku), 0, mx(LOU_P[2], 61.2, ku)];
			const base = P(LOU, "lou", pos, mx(62, 236, ku), t, {expr: "sourire", a: {taille: [30 * kb, 0, 0], cou: [-8 * kb, 0, 0]}});
			const T = new THREE.Vector3(mx(pos[0] + 1.0, cible[0], kb), mx(pos[1] + 3.2, cible[1] + 0.6, kb), mx(pos[2] + 0.6, cible[2], kb));
			const g = tendre(base, -1, T), q = palmeDe(g, -1);
			const plantee = t > td + 0.5;
			return <><Ac {...g} objetD={plantee ? undefined : <Fleur p={[0, 0.0, 0.05]} s={1.0} h={0.8} rx={20} />} />{plantee && <Fleur p={[cible[0], 0, cible[2]]} s={1.1} h={0.9} givre={0.6} />}</>;
		}},
	// ======================================== ligne 9 : « Elle, elle me lance des boules de neige… c'est de l'eau. »
	{n: "10a", t: L(9) - 0.05, vue: {de: [-2.4, 5.0, 69], vers: [-7.4, 4.6, 62], a: [-3.4, 5.0, 67.5], aVers: [-7.4, 4.6, 62], fov: 44, flou: 0}, lum: "hiver", sujet: [-8, 4.6, 62], rayon: 3, lieu: {neigeProche: 2500},
		jeu: ({t}) => <Ac {...louBoule(t)} />},
	{n: "10b", t: M(9, "Le") - 0.1, vue: {de: add(BOULE_AT(M(9, "Le") - 0.1), [0.5, 0.7, 9]), vers: BOULE_AT(M(9, "Le") - 0.1), a: add(BOULE_AT(M(9, "c'est") - 0.1), [-0.5, 0.7, 9]), aVers: BOULE_AT(M(9, "c'est") - 0.1), fov: 40, flou: 2}, lum: "etroit", sujet: [0, 4.8, 62], rayon: 8, kf: lineaire,
		jeu: ({t}) => <><Ac {...louBoule(t)} /><Ac {...P(LEO_ETE, "leo", LEO_P, -90, t, {expr: "sourire", qui: "narr"})} /><BouleVol t={t} /></>},
	{n: "10c", t: M(9, "c'est") - 0.1, vue: gros(add(LEO_P, [0, 4.6, 0]), -90, 7.4, {fov: 30, pas: 1.0, dy: 0.2, flou: 3}), lum: "etroit", sujet: add(LEO_P, [0, 4.6, 0]), rayon: 3,
		st: 1500, jeu: ({t}) => {
			const imp1 = imp(t, T_I10, 4.2, 0.3) * (1 - lis(k01(t, T_I10 + 0.5, T_I10 + 1.1))), r = lis(k01(t, T_I10 + 0.25, T_I10 + 0.5)), ri = pose("rire", t, {sol: false});
			const a: Angles4 = {taille: [-8 * imp1 + (ri.taille?.[0] ?? 0) * r, 0, 0], cou: [-10 * imp1 + (ri.cou?.[0] ?? 0) * r, 0, 0], brasD: mixA(REST_B, ri.brasD as number[], r), brasG: mixA(REST_B, ri.brasG as number[], r)};
			return <>
				<Ac {...P(LEO_ETE, "leo", LEO_P, -90, t, {qui: "narr", a, expr: [[0, "sourire"], [T_I10, "choque"], [T_I10 + 0.28, "rire"]] as never})} />
				<BouleVol t={t} />
				<GerbeEau p={[LEO_P[0] - 0.7, LEO_P[1] + 4.7, LEO_P[2]]} age={t - T_I10} dir={[-1, 0.4, 0]} n={34} />
				{t > T_I10 && <Gouttes p={[LEO_P[0], LEO_P[1] + 4.6, LEO_P[2]]} t={t} k={1 - k01(t, T_I10 + 0.8, T_I10 + 1.8)} r={0.8} />}</>;
		}},
	// ======================================== ligne 10 : « Sur le pont, il y a une écharpe accrochée… Personne n'y touche. »
	{n: "11a", t: L(10) - 0.05, vue: {de: [24, 5.6, 8.5], vers: [8, 5.6, 0], a: [13, 5.4, 5.5], aVers: [0.9, 5.6, 3.2], fov: 40, flou: 0}, lum: "ete", sujet: null, kf: lineaire, jeu: () => null},
	{n: "11b", t: M(10, "écharpe") - 0.1, vue: {de: [2.9, 5.0, 8.4], vers: [0.9, 4.9, 3.4], a: [2.0, 4.3, 7.0], aVers: [0.95, 4.25, 3.5], fov: 34, flou: 3}, lum: "ete", sujet: null, jeu: () => null},
	{n: "11b2", t: M(10, "Elle") - 0.08, vue: {de: [5, 5.8, 7.6], vers: [0.9, 4.8, 3.4], a: [11, 6.4, 14], aVers: [0.8, 4.8, 3.2], fov: 40, flou: 0}, lum: "ete", sujet: null, jeu: () => null},
	{n: "11c", t: M(10, "Personne") - 0.1, vue: {de: [6.5, 7.4, 12.5], vers: [0.9, 4.8, 0.2], a: [5.5, 7.2, 11.5], aVers: [0.9, 4.8, 0.2], fov: 44, flou: 0}, lum: "ete", sujet: [0.9, 6, 0.5], rayon: 6,
		jeu: ({t}) => {
			const t0 = M(10, "Personne") - 0.1, x = mx(5.2, -3.2, (t - t0) / 1.4), zz = -0.6 - 1.4 * Math.exp(-((x - 0.9) ** 2) / 5), ev = Math.exp(-((x - 0.9) ** 2) / 4);
			return <Ac {...P(figurantEte(3), "pass", [x, YB(x), zz], -90 - 22 * ev, t, {expr: "peur", ...marche(t, 5.4), a: {...pose("marcher", t, {vitesse: 1.35, sol: false}), taille: [0, 0, 0], cou: [0, -26 * ev, 0], racine: [0, 0, 5 * ev]}})} />;
		}},
	// ======================================== ligne 11 : « Maman, elle, porte une écharpe même quand il fait quarante degrés… frileuse. »
	{n: "12a", t: L(11) - 0.05, vue: gros([MAMAN_P[0], 4.1, MAMAN_P[2]], -90, 6.4, {fov: 34, flou: 3, pas: 0.6, dy: 0.2}), lum: "ete", sujet: hd(MAMAN_ETE, MAMAN_P), rayon: 3,
		lieu: {parasols: false}, st: 1500, jeu: ({t}) => {
			const e = env(t, M(11, "porte") - 0.1, M(11, "porte") + 0.4, M(11, "même") + 0.9, M(11, "même") + 1.3);
			return <Ac {...maman(t, e, {expr: "gene", a: {brasD: mixA(REST_B, [100, -4, 104, 0, 0], e), cou: [-3 * e, 0, 0]}})} />;
		}},
	{n: "12a2", t: M(11, "quarante") - 0.1, vue: {de: [17.4, 3.0, -15.6], vers: [24, 3.7, -12], a: [19.6, 3.2, -14.6], aVers: [24, 3.9, -12], fov: 28, flou: 2}, lum: "ete", sujet: null, lieu: {parasols: false}, jeu: () => null},
	{n: "12b", t: M(11, "Elle") - 0.1, vue: gros(hd(MAMAN_ETE, MAMAN_P, -0.2), -80, 9.2, {fov: 38, pas: 0.8, dy: 0.2, tourne: 4, flou: 3}), lum: "ete", lieu: {parasols: false}, st: 1500, sujet: hd(MAMAN_ETE, MAMAN_P), rayon: 3,
		jeu: ({t}) => {
			const t0 = M(11, "Elle"), e = lis(k01(t, t0 - 0.1, t0 + 0.4)), sh = Math.sin(t * 38) * e, fr = Math.sin(t * 13) * e;
			// frissonne, visage visible : épaules remontées, mains qui frottent les bras devant le ventre (bras bas), petit sourire gêné
			return <Ac {...maman(t, 0.7, {expr: "gene", a: {brasD: mixA(REST_B, [34 + 8 * fr, -14, 64, 0, 0], e), brasG: mixA(REST_B, [34 - 8 * fr, 14, 64, 0, 0], e), epaules: [0, 0.45 * e], taille: [3 * e + sh, 0, 2 * sh], cou: [0, 0, 6 * e + 2 * sh]}})} />;
		}},
	// ======================================== ligne 12 : « Et maman ne s'approche jamais de la rivière. Jamais. »
	{n: "13a", t: L(12) - 0.05, vue: {de: [9, 25, 38], vers: [24, 0, 28.5], a: [11, 25, 40], aVers: [24.5, 0, 28.5], fov: 42, flou: 0}, lum: "ete", sujet: [23, 4, 29], rayon: 14,
		lieu: {parasols: false}, jeu: ({t}) => {
			const t0 = L(12) - 0.05, dur = M(12, "Jamais") - 0.1 - t0, pm = DETOUR, s = longueur(pm) * k01(t, t0, t0 + dur), m = chemin(pm, s), l = chemin(DROIT, longueur(DROIT) * k01(t, t0, t0 + dur));
			const v = longueur(pm) / dur;
			return <>
				<Ac {...P(mamanEte({t}), "maman", m.p, m.lacet, t, {expr: "neutre", ...marche(t, v)})} />
				<Ac {...P(LEO_ETE, "leo", l.p, l.lacet - 8 * sin(t * 2), t, {expr: "sourire", ...marche(t, v, 0.4)})} /></>;
		}},
	{n: "13b", t: M(12, "Jamais") - 0.1, vue: gros([25.6, 4.5, 28.6], -20, 7.0, {fov: 32, pas: 0.8, dy: 0.2, flou: 3}), lum: "ete", sujet: [25.6, 4.7, 28.6], rayon: 3,
		st: 1500, jeu: ({t}) => {
			const e = lis(k01(t, M(12, "Jamais") - 0.1, M(12, "Jamais") + 0.35));
			return <Ac {...P(mamanEte({t, remonte: 0.4}), "maman", [25.6, 0, 28.6], -20, t, {expr: [[0, "neutre"], [M(12, "Jamais"), "triste"]] as never, a: {cou: [3 * e, -34 * e, 4 * e], brasD: mixA(REST_B, [100, -4, 104, 0, 0], e), taille: [2 * e, 0, 0]}})} />;
		}},
	// ======================================== ligne 13 : « Un soir, Lou n'a pas attrapé ma fleur. Elle pleurait. »
	{n: "14a", t: L(13) - 0.05, vue: {de: [3.5, 3.6, 80], vers: [-5.6, 2.2, 62.3], a: [2.5, 3.5, 77], aVers: [-5.4, 1.8, 62.6], fov: 50, flou: 2}, lum: "crepuscule", sujet: [-5.5, 2.4, 62], rayon: 6, lieu: {crep: true, neigeProche: 1500},
		jeu: ({t}) => {
			const f = vol(t, T_FL14, T_FL14 + 0.62, [3.4, 6.2, 62.6], [-4.6, -1.0, 62.4], 1.6), ta = T_FL14 + 0.62, fl = t - ta;
			return <>
				<Ac {...P(louTriste(t, 0.7), "lou", LOU_P, 70, t, {expr: "triste", a: {cou: [16, 0, 0], taille: [8, 0, 0], brasD: [12, 8, 16, 0, 0], brasG: [12, 8, 16, 0, 0]}})} />
				{t < ta && <Fleur p={f.p} rx={90 + 600 * f.u} ry={20 + 500 * f.u} s={1.1} h={0.8} />}
				{t >= ta && <FleurFlotte p={[-4.6 + 0.22 * fl, -1.3 + 0.04 * sin(fl * 3), 62.4 + 1.5 * fl]} t={t} />}
				{t >= ta - 0.02 && <Eclaboussure p={[-4.6, -1.4, 62.4]} age={t - ta + 0.02} r={0.9} haut={1.6} />}</>;
		}},
	{n: "14b", t: M(13, "Elle") - 0.1, vue: gros(hd(LOU, LOU_P), 55, 6.8, {fov: 28, pas: 1.0, dy: 0.2, flou: 3}), lum: "crepuscule", ecl: FACE_LOU, sujet: hd(LOU, LOU_P), rayon: 3, lieu: {crep: true, neigeProche: 2500},
		st: 1500, jeu: ({t}) => {
			const sb = Math.abs(sin(t * 7)) * 0.7, e = env(t, M(13, "pleurait") + 0.1, M(13, "pleurait") + 0.4, 99, 100);
			return <Ac {...P(louTriste(t), "lou", LOU_P, 55, t, {humeur: "calme", expr: "triste", a: {cou: [-8 + 2 * sb, 0, 5], taille: [0 + 2 * sb, 0, 0], brasD: mixA(REST_B, [118, -4, 114, 0, 0], e)}})} />;
		}},
	// ======================================== ligne 14 : Lou « Mes parents partent vivre dans la montagne… Dans trois jours. »
	{n: "15a", t: L(14) - 0.05, vue: {de: [-9.5, 5.8, 74], vers: [-6.9, 3.8, 63.5], a: [-8.5, 5.6, 72], aVers: [-6.9, 3.8, 63.5], fov: 44, flou: 0}, lum: "crepuscule", sujet: add(LOU_P, [0, 4.6, 0]), rayon: 3, lieu: {crep: true, valise: true, neigeProche: 2500},
		st: 1500, jeu: ({t}) => {
			const e = env(t, M(14, "vivre") - 0.1, M(14, "vivre") + 0.35, M(14, "montagne") + 0.6, M(14, "montagne") + 1.0);
			return <Ac {...P(louTriste(t, 0.9), "lou", LOU_P, 40, t, {humeur: "calme", qui: "lou", expr: "triste", a: {brasG: mixA(REST_B, [96, 34, 10, 0, 0], e), cou: [4, -8 * e, 0]}})} />;
		}},
	{n: "15b", t: M(14, "montagne") - 0.15, vue: {de: [-9, 24, 72], vers: [-380, 150, -400], a: [-9, 27, 66], aVers: [-380, 168, -400], fov: 44, flou: 0}, lum: "hiver", ecl: {brume: ["#cfd6e0", 300, 3000]} as Partial<Eclairage4Props>, sujet: null, lieu: {neigeProche: 0}, jeu: () => null},
	{n: "15c", t: M(14, "Dans") - 0.1, vue: gros(hd(LOU, LOU_P), 55, 6.6, {fov: 27, pas: 0.8, dy: 0.2, flou: 3}), lum: "crepuscule", ecl: FACE_LOU, sujet: hd(LOU, LOU_P), rayon: 3, lieu: {crep: true, valise: true, neigeProche: 2500},
		st: 1500, jeu: ({t}) => <Ac {...P(louTriste(t), "lou", LOU_P, 55, t, {humeur: "calme", qui: "lou", expr: "triste", a: {cou: [-9 + 2 * Math.abs(sin(t * 6)), 0, 4], taille: [0, 0, 0]}})} />},
	// ======================================== ligne 15 : « Trois jours. Après, plus de rivière étroite. Plus de fleurs. Plus rien. »
	{n: "16a", t: L(15) - 0.05, vue: {de: [0.0, 5.0, 54.0], vers: [7.3, 4.6, 62], a: [-1.6, 5.0, 52.0], aVers: [7.3, 4.6, 62], fov: 40, flou: 0}, lum: "crepuscule", ecl: CREP, sujet: add(LEO_P, [0, 4.7, 0]), rayon: 4, lieu: {crep: true, lampes: 0.2},
		jeu: ({t}) => <Ac {...P(LEO_ETE, "leo", LEO_P, -80, t, {qui: "narr", expr: "triste", humeur: "calme", a: {cou: [-5, 0, 0], taille: [-1 + 1.0 * sin(t * 1.7), 0, 0], brasD: [10, 6, 16, 0, 0], brasG: [8, 8, 14, 0, 4]}, objetD: <Fleur p={[0, 0.05, 0.05]} s={1.0} h={0.8} rx={170} />})} />},
	{n: "16b", t: M(15, "Plus") - 0.1, vue: {de: [19, 7.8, 70], vers: [2.8, 3.6, 61.5], a: [21, 8.2, 74], aVers: [2.8, 3.5, 61.5], fov: 46, flou: 0}, lum: "crepuscule", ecl: CREP, sujet: [4, 3, 62], rayon: 12, lieu: {crep: true, lampes: 0.5},
		jeu: ({t}) => <Ac {...P(LEO_ETE, "leo", LEO_P, -80, t, {qui: "narr", expr: "triste", a: {cou: [12, 0, 0], taille: [5 + 1.5 * sin(t * 1.7), 0, 0]}, objetD: <Fleur p={[0, 0.05, 0.05]} s={1.0} h={0.8} rx={170} />})} />},
	// ======================================== ligne 16 : « On ne traverse le pont qu'une fois. Alors j'ai décidé de garder ma fois pour elle. »
	{n: "17a", t: L(16) - 0.05, vue: gros(hd(LEO_ETE, LEO_P), 150, 9.6, {fov: 34, dy: -3.0, pas: 1.0, vy: -0.4, flou: 3}), lum: "crepuscule", sujet: hd(LEO_ETE, LEO_P), rayon: 3, lieu: {crep: true, lampes: 0.6},
		st: 1500, jeu: ({t}) => {const e = lis(k01(t, L(16) + 1.6, L(16) + 2.4)); return <Ac {...P(LEO_ETE, "leo", LEO_P, 150, t, {qui: "narr", expr: "determine", a: {cou: [-6 - 3 * e, 0, 0], taille: [-3 * e, 0, 0]}, objetD: <Fleur p={[0, 0.05, 0.05]} s={1.0} h={0.8} rx={170} />})} />;}},
	{n: "17b", t: M(16, "garder") - 0.1, vue: {de: [4, 6.0, 32], vers: [0.5, 4.2, 0], a: [3.6, 6.2, 29], aVers: [0.5, 4.3, 0], fov: 38, flou: 0}, lum: "crepuscule", ecl: CREP, sujet: [0, 4, 0], rayon: 30,
		lieu: (t) => ({crep: true, lampes: k01(t, M(16, "garder") + 0.15, M(16, "garder") + 0.95)}),
		jeu: ({t}) => <Ac {...P(LEO_ETE, "leo", LEO_P, 180, t, {expr: "determine", a: {cou: [-3, 0, 0]}})} />},
	// ======================================== ligne 17 : « J'ai préparé mon sac. Mon pull le plus épais. Et une fleur. »
	{n: "18a", t: L(17) - 0.05, vue: {de: [30.0, 6.6, 79.8], vers: [37.0, 4.0, 76], a: [31.0, 6.2, 79.0], aVers: [37.0, 4.0, 76], fov: 42, flou: 2}, lum: "crepuscule", sujet: [36.5, 3.6, 76], rayon: 5, lieu: {crep: true},
		jeu: ({t}) => {
			const base = P(LEO_ETE, "leo", MAIS_LEO, -90, t, {qui: "narr", expr: "determine", a: {taille: [4, 0, 0], cou: [-12, 0, 0]}});
			const osc = (ph: number) => 0.4 * sin(t * 7 + ph);
			const g = tendre(tendre(base, -1, new THREE.Vector3(36.6, 4.0 + osc(0), 75.5)), 1, new THREE.Vector3(36.6, 4.0 + osc(2), 76.6));
			return <><Ac {...g} /><SacRando p={[36.3, 2.69, 76]} ouvert={1} s={1.0} ry={-90} /><PullPlie p={[35.4, 2.69, 77.8]} ry={90} s={1.1} /></>;
		}},
	{n: "18b", t: M(17, "Mon") - 0.05, vue: gros([MAIS_LEO[0], 4.4, MAIS_LEO[2]], -90, 9.6, {fov: 38, pas: 1.0, dy: -0.2, flou: 3}), lum: "crepuscule", sujet: [39, 4.4, 76], rayon: 3, lieu: {crep: true},
		st: 1500, jeu: ({t}) => {
			const t0 = M(17, "Mon") - 0.05, up = env(t, t0 - 0.1, t0 + 0.05, t0 + 0.35, t0 + 0.75), tug = env(t, t0 + 0.6, t0 + 0.95, t0 + 1.5, t0 + 1.9);
			return <><Ac {...P(LEO_P2, "leo", MAIS_LEO, -90, t, {qui: "narr", expr: "determine", a: {brasD: mixA(mixA(REST_B, [172, 12, 36, 0, 0], up) as unknown as number[], [58, 10, 112, 0, 0], tug), brasG: mixA(mixA(REST_B, [172, 12, 36, 0, 0], up) as unknown as number[], [58, 10, 112, 0, 0], tug), cou: [-6 * up + 8 * tug, 0, 0]}})} /></>;
		}},
	{n: "18c", t: M(17, "Et") - 0.08, vue: gros([PALM_18C[0], PALM_18C[1] + 0.9, PALM_18C[2]], -90, 5.2, {fov: 34, pas: 0.5, dy: 0.0, flou: 3}), lum: "crepuscule", sujet: [PALM_18C[0], PALM_18C[1] + 0.6, PALM_18C[2]], rayon: 2.5, lieu: {crep: true},
		jeu: ({t}) => <Ac {...leo18c(t)} qui="narr" />},
	// ======================================== ligne 18 : « À minuit, je suis allé au pont… il y avait quelqu'un. »
	{n: "19a", t: L(18) - 0.05, vue: {de: [38, 5.8, 8], vers: [26.6, 4.4, 2.8], a: [31.5, 5.4, 10], aVers: [24.8, 4.6, 1.2], fov: 46, flou: 0}, lum: "nuitPont", sujet: [26, 4.8, 1], rayon: 8, lieu: {nuit: true, echarpe: false},
		jeu: ({t}) => {
			const t0 = L(18) - 0.05, pts: V3[] = [[30, 0, 3.2], [26.5, 0.25, 1.0], [22, yP(22), 0.4]], s = 8.7 * k01(t, t0, t0 + 1.75), m = chemin(pts, s);
			return <Ac {...leoNuit(t, 0, m.lacet, {pos: [m.p[0], m.p[1], m.p[2]], qui: "narr", expr: "determine", ...marche(t, 5.0)})} />;
		}},
	{n: "19b", t: M(18, "Au") - 0.08, vue: {de: [5, 10.8, 13.5], vers: [3.2, 6.4, 0], a: [4, 10.2, 11], aVers: [2.2, 6.4, 0], fov: 44, flou: 0}, lum: "nuitPont", sujet: [3, 6, 0], rayon: 10, lieu: {nuit: true, echarpe: false},
		jeu: ({t}) => {const x = mx(10, 2.6, k01(t, M(18, "Au") - 0.08, M(18, "il") - 0.05)); return <Ac {...leoNuit(t, x, -90, {pos: [x, YB(x), 0.5], qui: "narr", expr: "determine", ...marche(t, 4.3)})} />;}},
	{n: "19c", t: M(18, "il") - 0.1, vue: {de: [19, 6.2, 1.2], vers: [0, 5.6, 0], a: [14.5, 6.0, 1.0], aVers: [0, 5.8, -0.3], fov: 36, flou: 0}, lum: "nuitPont", ecl: {face: {c: "#8090ff", i: 0.25, az: 0, el: 8}, hemi: ["#5a6ad0", "#141a40", 0.7]} as Partial<Eclairage4Props>, sujet: [0.6, 8.6, -0.6], rayon: 5, lieu: {nuit: true, echarpe: false},
		jeu: ({t}) => <Ac {...mamanNuit(t, -95, {expr: "neutre", a: {brasD: [20, 8, 30, 0, 0]}})} />},
	// ======================================== ligne 19 : « Maman. Elle tenait l'écharpe brûlée. Et elle avait l'autre moitié autour du cou. »
	{n: "20a", t: L(19) - 0.05, vue: {de: [8.4, 9.6, 3.4], vers: [0.6, 8.7, -0.3], a: [7.2, 9.4, 2.6], aVers: [0.6, 8.8, -0.4], fov: 34, flou: 3}, lum: "nuitProche", sujet: [0.6, 8.9, -0.6], rayon: 3, lieu: {nuit: true, echarpe: false},
		st: 1500, jeu: ({t}) => {
			const k = lis(k01(t, L(19) - 0.6, L(19) + 0.15));
			return <Ac {...mamanNuit(t, mx(-95, 75, k), {expr: [[0, "neutre"], [L(19) + 0.3, "malheureux"]] as never, a: {brasD: [40, 8, 60, 0, 0]}})} />;
		}},
	{n: "20b", t: M(19, "Elle") - 0.1, vue: gros([1.4, YB(0.6) + 3.5, 0.1], 62, 7.6, {fov: 42, pas: 0.6, dy: 0.2, flou: 3}), lum: "nuitProche", sujet: [1.2, YB(0.6) + 3.2, -0.1], rayon: 2.5, lieu: {nuit: true, echarpe: false},
		jeu: ({t}) => <Ac {...mamanNuit(t, 70, {expr: "malheureux", a: {brasD: [64, 14, 96, 0, 0]}})} />},
	{n: "20b2", t: M(19, "Et") - 0.08, vue: gros([1.4, YB(0.6) + 3.4, 0.1], 62, 6.0, {fov: 42, pas: 0.3, dy: 0.1, flou: 3}), lum: "nuitProche", sujet: [1.2, YB(0.6) + 3.2, -0.1], rayon: 2.5, st: 1500, lieu: {nuit: true, echarpe: false},
		jeu: ({t}) => <Ac {...mamanNuit(t, 70, {expr: "malheureux", a: {brasD: [64, 14, 96, 0, 0]}})} />},
	{n: "20c", t: M(19, "cou") - 0.12, vue: gros(hd(LEO_P3, [7.2, YB(7.2), 0.4]), -70, 7.2, {fov: 30, pas: 0.6, dy: 0.1, flou: 3}), lum: "nuitProche", sujet: hd(LEO_P3, [7.2, YB(7.2), 0.4]), rayon: 3, lieu: {nuit: true, echarpe: false},
		st: 1500, jeu: ({t}) => <Ac {...leoNuit(t, 7.2, -90, {expr: "choque", a: sursaut(t, M(19, "cou") - 0.05, 0.8)})} />},
	// ======================================== ligne 20 : maman « Si tu traverses, tu ne reviens jamais, Léo. Je le sais. Moi, je l'ai fait. »
	{n: "21a", t: L(20) - 0.06, vue: gros(hd(MAMAN_NUIT, MAM_N, 0.15), 45, 8.4, {fov: 28, pas: 1.8, dy: 0.1, flou: 3}), lum: "nuitProche", sujet: hd(MAMAN_NUIT, MAM_N), rayon: 3, lieu: {nuit: true, echarpe: false},
		st: 1500, jeu: ({t}) => <><Ac {...mamanNuit(t, 45, {qui: "mere", extraTete: <>{MAMAN_NUIT.extraTete}<Larmes t={t} k={0.8 * k01(t, L(20) + 2.2, L(20) + 2.8)} ecart={0.3} /></>, expr: [[0, "triste"], [M(20, "Moi") - 0.05, "malheureux"]] as never, a: {brasD: [64, 14, 96, 0, 0]}})} /><Lucioles t={t} boite={[1, 10, 5, 12, -4, 7]} n={110} taille={0.5} graine={9} /></>},
];
PLANS.forEach((p, i) => {if (i > 0 && p.t < PLANS[i - 1].t) throw new Error(`plans dans le désordre : ${PLANS[i - 1].n} → ${p.n}`);});

// ---------------------------------------------------------------- scène
const Scene: React.FC<{t: number}> = ({t: tv}) => {
	const pret = usePret4();
	const t = Math.min(tv, T_FIGE);
	let i = 0; for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j;
	const p = PLANS[i]; CUR = p.n; const fin = i + 1 < PLANS.length ? PLANS[i + 1].t : T_FIGE + 0.5, d = t - p.t, k = d / (fin - p.t);
	// caméra à la main (bruit lent)
	const hn = (g: number, am: number): V3 => [bruit(t * 0.9, g) * am, bruit(t * 1.1, g + 3) * am * 0.8, bruit(t * 0.8, g + 6) * am];
	const od = hn(1, 0.07), ov = hn(5, 0.1);
	const ad = (q: V3, o: V3): V3 => [q[0] + o[0], q[1] + o[1], q[2] + o[2]];
	const vue: Vue4 = {de: w(ad(p.vue.de, od)), vers: w(ad(p.vue.vers, ov)), a: p.vue.a ? w(ad(p.vue.a, od)) : undefined, aVers: p.vue.aVers ? w(ad(p.vue.aVers, ov)) : undefined, fov: p.vue.fov, flou: p.vue.flou, penche: p.vue.penche, near: 0.3, far: 6000};
	const kc = (p.kf ?? vif)(Math.min(1, k));
	const cam = cibleVue(vue, kc);
	const sujet = p.sujet === null ? null : p.sujet ? w(p.sujet) : cam;
	const base = ECL_PONT[p.lum ?? "ete"];
	const ecl = {...base, ...(p.ecl ?? {})};
	const lieu = typeof p.lieu === "function" ? p.lieu(t) : p.lieu ?? {};
	return (<>
		<Cam4 v={vue} k={kc} t={t} />
		<Eclairage4 amb="jour" {...ecl} cible={(sujet ?? cam).toArray() as V3} sujets={sujet ? [sujet] : []} rayon={p.rayon ?? 3} flou={p.vue.flou ?? 0} net={sujet ?? cam} plageNette={p.vue.flou ? undefined : 4000} {...(getInputProps() as Partial<Eclairage4Props>)} />
		<group position={O3}>
			<LieuPont t={t} {...lieu} />
			{pret && <HumeurCtx.Provider value={humeurDe(t)}>{p.jeu({t, d, k, dur: fin - p.t})}</HumeurCtx.Provider>}
		</group>
	</>);
};

// ---------------------------------------------------------------- sous-titres
const AFF: [string[], string][] = [[["quarante", "degrés"], "40 degrés"]];
/** Mots jaunes : une fois (l. 2 et 17), retour, fleur(s) (l. 3), flocon, ski (2ᵉ), Lou, écharpe (l. 11-12), Jamais, trois jours, pour elle, Maman (l. 20), Moi je l'ai fait ; Lou en rose. */
const JAUNES: [number, string, number?][] = [[1, "qu'une"], [1, "fois"], [1, "retour"], [2, "fleur"], [2, "fleurs"], [3, "flocon"], [4, "ski", 1], [5, "Lou"], [10, "écharpe"], [11, "écharpe"], [12, "Jamais"],
	[14, "trois"], [14, "jours"], [15, "Trois"], [15, "jours"], [16, "qu'une", 0], [16, "fois", 0], [16, "pour"], [16, "elle"], [19, "Maman"], [20, "Moi"], [20, "je"], [20, "l'ai"], [20, "fait"]];
type MotJ = Mot & {jaune?: boolean};
const MOTS: MotJ[] = (() => {
	const out: MotJ[] = [];
	for (let i = 0; i < MT.length; i++) {
		const f = AFF.find(([ws]) => ws.every((x, j) => MT[i + j] && MT[i + j].ligne === MT[i].ligne && MT[i + j].mot === x));
		if (f) {out.push({mot: f[1], debut: MT[i].debut, fin: MT[i + f[0].length - 1].fin, ligne: MT[i].ligne, fp: MT[i + f[0].length - 1].fp}); i += f[0].length - 1;} else out.push({...MT[i]});
	}
	const vu = new Map<string, number>();
	out.forEach((m) => {
		const cle = `${m.ligne}|${m.mot}`, n = vu.get(cle) ?? 0; vu.set(cle, n + 1);
		if (JAUNES.some(([l, mo, o]) => l === m.ligne && mo === m.mot && (o === undefined || o === n))) m.jaune = true;
	});
	return out;
})();
type Bloc = {m: string; debut: number; fin: number; ligne: number; jaune?: boolean};
const BLOCS: Bloc[] = (() => {
	const out: Bloc[] = [];
	for (let i = 0; i < MOTS.length; i++) {
		const a = MOTS[i], b = MOTS[i + 1];
		if (b && !a.fp && b.ligne === a.ligne && !!a.jaune === !!b.jaune && a.mot.length + b.mot.length <= 10 && b.debut - a.fin < 0.25) {out.push({m: `${a.mot} ${b.mot}`, debut: a.debut, fin: b.fin, ligne: a.ligne, jaune: a.jaune}); i++;}
		else out.push({m: a.mot, debut: a.debut, fin: a.fin, ligne: a.ligne, jaune: a.jaune});
	}
	return out;
})();
const SousTitres: React.FC<{f: number}> = ({f}) => {
	const t = f / 30;
	let j = -1; for (let q = 0; q < BLOCS.length; q++) if (t >= BLOCS[q].debut - 0.03) j = q; else break;
	if (j < 0 || t > T_NOIR) return null;
	const b = BLOCS[j], suiv = BLOCS[j + 1];
	if (t > Math.min(b.fin + 0.55, suiv ? suiv.debut : 1e9)) return null;
	let pi = 0; for (let q = 0; q < PLANS.length; q++) if (Math.min(t, T_FIGE) >= PLANS[q].t) pi = q;
	const s = interpolate(spring({frame: Math.round((t - b.debut) * 30), fps: 30, config: {damping: 12, stiffness: 260, mass: 0.5}}), [0, 1], [0.7, 1]);
	const c = b.jaune ? "#ffd93b" : LG[b.ligne].qui === "lou" ? "#ff9ad0" : "#ffffff";
	return (
		<AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: PLANS[pi].st ?? 1250}}>
			<div style={{transform: `scale(${s})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 104, lineHeight: 1, color: c, WebkitTextStroke: "16px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", textAlign: "center", maxWidth: 1000}}>{b.m}</div>
		</AbsoluteFill>
	);
};
/** Coupe sèche après le dernier mot. */
const Voiles: React.FC<{t: number}> = ({t}) => t >= T_NOIR ? <AbsoluteFill style={{backgroundColor: "#000"}} /> : null;
const rendu = (t: number) => (
	<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
		<Scene t={t} />
	</ThreeCanvas>
);
export const PontP1: React.FC = () => {
	const f = useCurrentFrame(), t = f / 30;
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<Sequence from={0} durationInFrames={Math.round(FIN * 30)}>
				{rendu(t)}
				<Voiles t={t} />
				<SousTitres f={f} />
			</Sequence>
			<Audio src={staticFile(`ep/${SLUG}/voice.mp3`)} />
			{/* sans musique (règle de la chaîne) : voix et bruitages seulement */}
			<Audio src={staticFile(`ep/${SLUG}/bruitages.mp3`)} />
			<Sequence from={Math.round(FIN * 30)} durationInFrames={DUREE_CARTON_FIN}>
				<CartonFin fond={`ep/${SLUG}/fond-carton.jpg`} partie={1} titre="Maman a traversé pour qui, d'après toi ?" />
			</Sequence>
		</AbsoluteFill>
	);
};

/** Relecture : sans props, images 0…N-1 à 12 %, N…2N-1 à 50 %, 2N…3N-1 à 92 % de chaque plan ; `liste` = [[n° du plan, instant 0…1], …] ;
 * `pas` = une image tous les `pas` secondes (à partir de `t0`) ; `sansTexte` (image sans sous-titres, pour le fond du carton). */
export const N_RELECTURE_PONT_P1 = PLANS.length * 3;
export const PLANS_PONT_P1 = PLANS.map((p) => ({n: p.n, t: p.t}));
const POS3 = [0.12, 0.5, 0.92];
export const RelecturePontP1: React.FC<{pos?: number; liste?: [string, number][]; pas?: number; t0?: number; sansTexte?: boolean}> = ({pos, liste, pas, t0 = 0, sansTexte}) => {
	const f = useCurrentFrame(), N = PLANS.length;
	let i = f % N, u = pos ?? POS3[Math.floor(f / N) % 3];
	if (liste) {const e = liste[Math.min(f, liste.length - 1)]; i = Math.max(0, PLANS.findIndex((q) => q.n === e[0])); u = e[1];}
	let t = 0;
	if (pas) {t = Math.min(t0 + f * pas, T_FIGE); i = 0; for (let j = 0; j < N; j++) if (t >= PLANS[j].t) i = j; u = (t - PLANS[i].t) / ((i + 1 < N ? PLANS[i + 1].t : T_FIGE + 0.5) - PLANS[i].t);}
	else {const a = PLANS[i].t, b = i + 1 < N ? PLANS[i + 1].t : T_FIGE + 0.5; t = a + (b - a) * u;}
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			{rendu(t)}
			{!sansTexte && <><SousTitres f={Math.round(t * 30)} />
				<div style={{position: "absolute", top: 40, left: 40, fontSize: 90, fontFamily: "Outfit", fontWeight: 900, color: "#fff", WebkitTextStroke: "8px #000", paintOrder: "stroke fill"}}>{PLANS[i].n}<span style={{fontSize: 50}}> {Math.round(u * 100)}%</span></div></>}
		</AbsoluteFill>
	);
};
