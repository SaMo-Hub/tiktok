// Premier extrait animé du style « lumière douce » (22/12/2026), 14,9 s : episodes/a57-dos/test-anime.md, plans T1 à T4.
// Props : `n` passes, `obturateur` (0,5 par défaut ; 0 = sans flou), `def` finesse des visages (× 1024), `mesure`, `temps` (instants à rendre, un par image). Les voix sont posées par test-anime/son.py.
import React from "react";
import {getInputProps, useCurrentFrame, useVideoConfig} from "remotion";
import * as THREE from "three";
import {FondA, LUM_A, NAEL_3B, OMBRES, Sol, Toile} from "./EssaiDoux";
import {Angles4, squelette4, usePret4} from "./EssaiDouxPerso4";
import {Plan, RenduDoux, V3} from "./EssaiDouxRendu";
import {Canard, GardienDeDos, Habitante, Heros, Pans, Souple, verni} from "./EssaiDouxTroupe";
import {Brute, Dame, Dresseur} from "./EssaiDouxPersos";
import {ajouter, choc, cles, Cle, vivant} from "./Anim4";
import {Appui, CleN, Rep, SOL, cape, cl, jupe, lerp, pas01, piste, pisteV, poser, semer, souple, viser} from "./EssaiDouxAnimeCorps";
import {D, F, N, Viseme, YB, YD, YDAME, YN, visageA} from "./EssaiDouxAnimeVisage";
import SON from "./EssaiDouxAnimeSon.json";

const S = Math.sin, PI = Math.PI, rd = THREE.MathUtils.degToRad;
export const FIN = SON.fin;
/** Coupes : T1, T2, T3, puis T4 en quatre cadres (un, deux, contrechamp, trois). */
const C = {t2: 4.5, t3: 7.3, un: 10.1, deux: 11.1, naelChoc: 11.95, trois: 12.6};
const voix = (t: number) => {const x = t * 100, i = Math.floor(x), v = (j: number) => (j < 0 || j >= SON.energie.length ? 0 : (SON.energie.charCodeAt(j) - 48) / 9); return lerp(v(i), v(i + 1), x - i);};
// ---------------------------------------------------------------- bouches : chaque mot de la vraie voix découpé en voyelles
const FORMES: Record<string, [number, number, Viseme[2], number][]> = {
	Moi: [[0, 0.12, "M", 1], [0.12, 0.42, "O", 0.9], [0.42, 1, "A", 1]], "c'est": [[0.1, 1, "entr", 0.9]], Naël: [[0.08, 0.5, "A", 1.05], [0.5, 1, "entr", 1.1]], Et: [[0, 1, "entr", 0.95]], le: [[0, 1, "O", 0.6]], mien: [[0, 0.25, "M", 1], [0.25, 1, "A", 0.85]],
	me: [[0, 0.35, "M", 1], [0.35, 1, "O", 0.6]], tourne: [[0.08, 0.72, "O", 1], [0.72, 1, "entr", 0.6]], dos: [[0.1, 1.15, "O", 1.05]], Si: [[0, 1, "entr", 1]], je: [[0, 1, "O", 0.7]], il: [[0, 1, "entr", 0.9]],
	Un: [[0, 1.3, "A", 0.75]], Deux: [[0.1, 1.1, "O", 1]], Trois: [[0.05, 0.4, "O", 0.85], [0.4, 1.05, "A", 1.05]], À: [[-0.5, 2.4, "A", 0.8]], moi: [[0, 0.15, "M", 1], [0.15, 0.45, "O", 0.9], [0.45, 1.2, "A", 1]],
};
const PAROLE = (clip: string) => SON.mots.filter((m) => m.clip === clip).flatMap((m) => (FORMES[m.mot] ?? [[0, 1, "entr", 0.8]]).map(([a, b, f, k]) => [m.t0 + (m.t1 - m.t0) * a, m.t0 + (m.t1 - m.t0) * b, f, k] as Viseme));
const PN = [...PAROLE("n1"), ...PAROLE("n2")], PD = PAROLE("d1");

// ---------------------------------------------------------------- Naël
const SN = 0.315 * 0.8, EN = 0.128;
const G0: V3 = [1.32, 0, -12.4], RAY = 3.05;
const phi = (t: number) => (t < 5.95 ? -76 + 61 * (t - 4.5) : 12.45 + 61 * 0.23 * (1 - Math.exp(-(t - 5.95) / 0.23)));
const surCercle = (t: number) => {const a = rd(phi(t)); return {x: G0[0] + RAY * S(a), z: G0[2] + RAY * Math.cos(a)};};
/** Lacet de Naël : retournement (T1), regard vers le géant, départ ; course (T2) puis volte face caméra en dérapant ; recul (T4). */
const LAC1: CleN<number>[] = [[-1, 176], [-0.14, 7, 0, 1.05, 0.62], [1.72, 12, 0, 2, 0.5], [2.92, 24, 0, 1.5, 0.62], [3.98, 44, 0, 2.2, 0.6]];
const chN = (t: number) => {
	if (t < C.t2) {const u = Math.max(0, t - 4.14); return {x: -0.28 + 4.6 * u * u + 0.04 * S(t * 1.3), z: 1.2 + 1.9 * u * u, l: piste(t, LAC1)};}
	if (t < C.t3) {const l = phi(t) + 90; return {...surCercle(t), l: lerp(l, 24, piste(t, [[4, 0], [5.98, 1, 0, 1.5, 0.6]]))};}
	return {x: 0.02, z: 1.2 - piste(t, [[11, 0], [12.08, 0.3, 0.22, "sortie"]]), l: 4 - 14 * piste(t, [[11, 0], [12.05, 1, 0, 2, 0.4]])};
};
const PAS1 = semer(chN, [0.06, 0.26, 0.46, 0.68, 3.02, 3.24, 4.3, 4.47], {vol: 0.17, ecart: EN, premier: -1, fin: 4.45});
const CONT2 = [4.42, 4.6, 4.78, 4.96, 5.14, 5.32, 5.5, 5.68, 5.86, 6.03];
const PAS2 = semer(chN, CONT2, {vol: 0.24, ecart: EN, premier: 1, fin: 6.05, debut: 4.35, avance: 0.5});
const PAS3 = semer(chN, [12.13, 12.24], {vol: 0.15, ecart: EN * 1.15, premier: -1, fin: 12.6});
const RIEN: Angles4 = {cou: [0, -2, 0], brasD: [3, 8, 10], brasG: [-3, 8, 10], buste: [0, 0], racine: [-0.03, 0, 0]};
const R_ = (u: number, a: Angles4, f = 2.6, z = 0.42): Cle => ({u, a: {...RIEN, ...a}, c: "ressort", f, z});
const POSES1: Cle[] = [{u: -9, a: {...RIEN, brasD: [16, 34, 30], brasG: [-16, 34, 30], buste: [6, 24], racine: [-0.1, 0, 5]}},
	R_(0.52, {brasD: [-26, 14, 34], brasG: [-22, 14, 34], buste: [15, 0], racine: [-0.42, 0, 0]}, 3), // ramassé avant le bond
	R_(0.86, {brasD: [14, 128, 26], brasG: [14, 118, 30], buste: [-3, -5], racine: [0, 0, 4]}, 2.5, 0.36), // « Naël ! » : bras ouverts, en l'air
	R_(1.3, {brasD: [10, 34, 52], brasG: [8, 30, 46], buste: [5, 4], racine: [-0.2, 0, -3]}, 2.6), // réception
	R_(1.66, {brasD: [16, 20, 60], brasG: [34, 26, 70], buste: [9, -14], racine: [-0.14, 0, 5]}, 3), // élan
	R_(1.88, {brasD: [22, 22, 58], brasG: [-22, 132, 10], buste: [-7, 20], racine: [0, 0, -7]}, 2.6, 0.38), // « le mien » : grand bras vers le géant
	R_(2.98, {brasD: [4, 9, 14], brasG: [-8, 40, 22], buste: [-6, 10], racine: [-0.02, 0, -3]}, 1.7, 0.5), // se tourne vers lui
	R_(3.42, {brasD: [1, 5, 6], brasG: [-2, 6, 6], buste: [5, 4], racine: [-0.12, 0, 2]}, 1.5, 0.55), // « le dos » : tout retombe
	R_(3.96, {brasD: [-42, 14, 74], brasG: [44, 14, 80], buste: [16, -14], racine: [-0.5, 0, -8]}, 2.6, 0.5), // se ramasse
	R_(4.16, {brasD: [26, 16, 66], brasG: [-50, 14, 60], buste: [18, 12], racine: [-0.18, 0, -8]}, 3, 0.5)];
const COU1: CleN<[number, number, number]>[] = [[-1, [4, 30, 0]], [-0.05, [-2, -6, 6], 0, 2, 0.5], [0.52, [-9, 0, -4], 0, 3, 0.5], [0.88, [-1, -4, 9], 0, 2.6, 0.38], [1.32, [-3, -8, -7], 0, 2.4, 0.42], [1.9, [-6, 6, 8], 0, 2.6, 0.42], [2.94, [-9, 15, -6], 0, 1.9, 0.5], [3.5, [-8, 9, -10], 0, 1.3, 0.6], [3.96, [-12, -22, 4], 0, 3, 0.5]];
/** Course : bras et buste réglés sur les appuis ; `i` = numéro d'appui continu. */
const phase = (t: number, L: number[]) => {let i = 0; while (i < L.length - 1 && t >= L[i + 1]) i++; const d = i < L.length - 1 ? L[i + 1] - L[i] : 0.18; return i + cl((t - L[i]) / d, 0, 1);};
const naelT2 = (t: number) => {
	const i = phase(t, CONT2), b = Math.cos(PI * i), co = 1 - pas01(5.9, 6.1, t), rebond = 0.5 - 0.5 * Math.cos(2 * PI * (i - 0.3));
	const cours: Angles4 = {brasD: [-36 - 20 * b, 16, 34], brasG: [-4 + 50 * b, 13, 66], buste: [15 + 4 * rebond, -14 + 13 * b], racine: [-0.14, 0, -11], cou: [-10 - 3 * rebond, -30 - 28 * pas01(4.8, 5.4, t), 5 * b]};
	// dérapage : le corps part en arrière, les bras moulinent (deux tours, décalés), puis il se rattrape
	const u = t - 5.98, mou = 640 * pas01(0, 1.0, u), am = pas01(0.0, 0.14, u) * (1 - pas01(0.78, 1.05, u));
	const freine = cles(t, [{u: 0, a: {...RIEN, buste: [-10, 0], racine: [-0.5, 0, 17], cou: [4, -40 + 44 * pas01(6.0, 6.32, t), -14], brasD: [0, 30, 20], brasG: [0, 30, 20]}}, R_(6.42, {buste: [16, 0], racine: [-0.34, 0, -9], cou: [-6, 4, 10], brasD: [0, 26, 24], brasG: [0, 26, 24]}, 2, 0.45), R_(6.76, {buste: [-3, -14], racine: [-0.05, 0, 2], cou: [-10, -34, -6], brasD: [-8, 14, 20], brasG: [6, 14, 24]}, 2, 0.45), R_(7.02, {buste: [4, -6], racine: [-0.16, 0, -3], cou: [-6, -24, 9], brasD: [16, 40, 62], brasG: [16, 40, 62]}, 2.2, 0.42)]);
	const tours: Angles4 = {brasD: [mou, 14 * am, 0], brasG: [mou * 0.98 + 150 * am, 14 * am, 0]};
	const f2 = ajouter(freine, tours, ["brasD", "brasG"]), k = 1 - co, m = (a: number[], c: number[]) => a.map((x, j) => lerp(x, c[j] ?? 0, k));
	return {a: {brasD: m(cours.brasD as number[], f2.brasD as number[]), brasG: m(cours.brasG as number[], f2.brasG as number[]), buste: m(cours.buste!, f2.buste!), racine: m(cours.racine!, f2.racine!), cou: m(cours.cou!, f2.cou!)} as Angles4, y: 0.06 * rebond * co};
};
const POSES3: Cle[] = [{u: 0, a: {...RIEN, brasD: [6, 12, 24], brasG: [2, 12, 24], buste: [3, 0], racine: [-0.05, 0, 2]}}, R_(12.03, {brasD: [58, 40, 74], brasG: [66, 44, 66], buste: [-15, 9], racine: [-0.12, 0, 5]}, 2.6, 0.36), R_(12.34, {brasD: [48, 30, 88], brasG: [54, 32, 84], buste: [-7, 4], racine: [-0.26, 0, 3]}, 2.2, 0.45)];
const Nael: React.FC<{t: number; te: number; def: number}> = ({t, te, def}) => {
	const T1 = te < C.t2, T2 = !T1 && te < C.t3, c = chN(t); let a: Angles4, y = 0, ap: [Appui[], Appui[]] = PAS1, glisse: [number, number] | undefined, libre = 0;
	if (T1) {
		a = {...cles(t, POSES1), cou: pisteV(t, COU1)}; const s = cl((t - 0.9) / 0.4), s2 = cl((t - 4.33) / 0.2); y = 0.17 * 4 * s * (1 - s) + 0.05 * 4 * s2 * (1 - s2); libre = pas01(0, 0.12, s) * (1 - pas01(0.88, 1, s));
	} else if (T2) {
		const q = naelT2(t); a = q.a; y = q.y; ap = PAS2; const p0 = surCercle(6.03), p1 = surCercle(Math.max(6.03, t)); glisse = [p1.x - p0.x + 0.1 * pas01(6.03, 6.3, t), p1.z - p0.z];
	} else {a = {...cles(t, POSES3), cou: pisteV<V3>(t, [[0, [-5, 0, 4]], [12.05, [-9, 5, -8], 0, 3, 0.4], [12.36, [-6, 3, -5], 0, 2.4, 0.45]])}; ap = PAS3; const s = cl((t - 12.05) / 0.2); y = 0.07 * 4 * s * (1 - s); libre = pas01(0, 0.2, s) * (1 - pas01(0.8, 1, s));}
	a = ajouter(a, vivant(t, 4, T1 ? "joyeux" : T2 ? "nerveux" : "tendu", {amp: T1 || T2 ? 0.7 : 1.3, regards: 0.25}), ["cou", "brasD", "brasG", "buste"]);
	const R: Rep = {...c, y: SOL + y, s: SN}, j = poser(R, a, ap, t, {leve: T2 ? 0.95 : 0.55, talon: T2 ? 6 : 12, pointe: T2 ? 34 : 24, glisse, libre});
	const v = visageA("nael", YN, te, {
		etats: [[-1, N.joie], [1.62, N.fier], [1.9, N.joie], [3.28, N.doute, 0.2], [3.66, N.peine, 0.26], [3.9, N.malin, 0.14], [4.5, N.effort, 0.1], [4.84, N.joie], [5.42, N.malin], [5.8, N.joie], [6.0, N.panique, 0.1], [6.46, N.effort, 0.12], [6.74, N.peine, 0.18], [7.02, N.malin, 0.14], [7.3, N.doute, 0], [11.99, N.choc, 0.09]],
		regard: [[-1, [-0.3, 0]], [0.3, [0, 0.03]], [1.82, [0.5, 0.35]], [2.35, [0, 0.03]], [2.84, [0.6, 0.55]], [3.6, [0.42, 0.4]], [3.98, [0.6, 0]], [4.6, [-0.45, 0]], [5.6, [-0.1, 0]], [6.0, [0.4, -0.4]], [6.45, [0, 0]], [6.72, [-0.6, 0.5]], [7.04, [0, 0.03]], [7.3, [0, 0.12]], [12.0, [0, 0]]],
		clins: [0.5, 1.58, 2.86, 3.9, 5.4, 6.72], parole: PN, voix, plus: {def, peau: "#f0bd98"},
	});
	const vx = chN(t).x - chN(t - 0.08).x;
	return <Pans.Provider value={[0.16 * S(t * 9) * (T2 ? 1 : 0.35) + (T2 ? 0.25 : 0) + 1.4 * Math.max(0, y), cl(-vx * 1.6, -0.5, 0.5) + 0.06 * S(t * 7)]}>
		<Heros pos={[R.x, R.y, R.z]} lacet={R.l} taille={0.315} visage={{...NAEL_3B, ...v}} a={j.a} chevD={j.chevD} chevG={j.chevG} epauleG={[0.44 * pas01(45, 80, (a.brasG as number[])[1]), -0.42 * pas01(45, 80, (a.brasG as number[])[1])]} /></Pans.Provider>;
};

// ---------------------------------------------------------------- le géant : pivote avec Naël, cape en retard
const G1: V3 = [1.2, 0, -7.6];
const LACG = [(t: number) => -10 + 9 * pas01(4.28, 4.8, t), (t: number) => phi(t - 0.15) + 5 * choc(t - 6.35, 2.2, 3.2), (_t: number) => -8];
const Geant: React.FC<{t: number; te: number}> = ({t, te}) => {const k = te < C.t2 ? 0 : te < C.t3 ? 1 : 2, lacG = LACG[k]; return <Souple.Provider value={souple("geant", te, cape(te, lacG))}>
	<GardienDeDos pos={k === 1 ? G0 : G1} lacet={lacG(t)} taille={1.46} vie={[cl(lacG(t - 0.2) - lacG(t), -22, 22), 1.4 * S(t * 1.6), cl(Math.abs(lacG(t) - lacG(t - 0.15)) * 0.7, 0, 9) + 0.8 * S(t * 1.9 + 1), 1.2 * S(t * 1.6 + 0.8), cl((lacG(t) - lacG(t - 0.12)) * -0.6, -10, 10)]} /></Souple.Provider>;};
const Canard_: React.FC<{t: number}> = ({t}) => <group position={[-3.5, 0, -17]} rotation={[0.012 * S(t * 2.3), 0, 0.02 * S(t * 1.7)]}><Canard pos={[0, 0.03 * Math.abs(S(t * 2.3)), 0]} lacet={18 + 3 * S(t * 0.9)} taille={1} /></group>;

// ---------------------------------------------------------------- T1 : le passant qui cache, puis découvre
const SP = 0.36 * 0.86, chP = (t: number) => ({x: -0.22 + 0.5 * t + 4.6 * t * t, z: 2.72, l: 90});
const PASP = semer(chP, [-0.42, -0.14, 0.14, 0.42, 0.7], {vol: 0.22, ecart: SP * 0.5, premier: -1, fin: 0.9, debut: -0.6});
const Passant: React.FC<{t: number}> = ({t}) => {
	const b = S((t / 0.28) * PI), c = chP(t), j = poser({...c, y: SOL, s: SP}, {brasD: [28 * b, 6, 18], brasG: [-28 * b, 6, 18], buste: [5, -7 * b], racine: [-0.04, 0, 2 * b], cou: [2, 0, 0]}, PASP, t);
	return <Habitante nom="" costume="#3a4152" jupe={false} pos={[c.x, SOL, c.z]} lacet={c.l} taille={0.36} robe="#3a4152" modele="edCostume" chapeau="#2c2f3a" v={{peau: "#f0c09a", sourcil: "#4a2a18", oeil: "rond", iris: "#5a3a20", bouche: "moue", moustache: true}} a={j.a} chevD={j.chevD} chevG={j.chevG} />;
};

// ---------------------------------------------------------------- T3 : la dame et l'homme massif s'écartent
const SDA = 0.35, KDA = 0.92, SB = 0.36 * 1.12;
const chDa = (t: number) => ({x: -0.5 - piste(t, [[7, 0], [7.5, 1.2, 0.56, "doux"]]), z: 2.25, l: -6 - 34 * pas01(7.5, 7.85, t)});
const chBr = (t: number) => ({x: 0.72 + piste(t, [[7, 0], [7.55, 1.4, 0.56, "doux"]]), z: 1.5, l: 8 + 36 * pas01(7.55, 7.9, t)});
const PASDA = semer(chDa, [7.62, 7.78, 7.94, 8.08], {vol: 0.15, ecart: SDA * KDA * 0.5, premier: -1, fin: 8.1}), PASB = semer(chBr, [7.66, 7.83, 8.0, 8.14], {vol: 0.16, ecart: SB * 1.1 * 0.5, premier: 1, fin: 8.2});
const Dame_: React.FC<{t: number; te: number; def: number}> = ({t, te, def}) => {
	const corps = (q: number) => poser({...chDa(q), y: SOL, s: SDA, kx: KDA}, ajouter({...cles(q, [{u: 0, a: {...RIEN, buste: [2, 12], racine: [-0.04, 0, -2]}}, R_(7.3, {brasD: [30, 26, 64], brasG: [38, 24, 70], buste: [-6, 10], racine: [-0.1, 0, 5]}, 2.4)]), cou: pisteV<V3>(q, [[0, [0, 38, 4]], [7.4, [-3, -8, -8], 0, 2.6, 0.45]])}, vivant(q, 2, "nerveux", {amp: 0.6, regards: 0}), ["cou", "brasD", "brasG"]), PASDA, q, {leve: 0.14, talon: 6, pointe: 10}), j = corps(t), je = corps(te), vx = chDa(te).x - chDa(te - 0.1).x;
	const v = visageA("dame", YDAME, te, {etats: [[0, F.dame], [7.36, F.dameChoc, 0.12]], regard: [[0, [0.5, 0]], [7.38, [0.3, 0]]], clins: [], plus: {def}});
	return <Souple.Provider value={souple("dame", te, jupe({t: te, traine: [0.05, cl(-vx * 2.6, -0.5, 0.5)], onde: 0.03, jambes: je.jambes, prof: [0.58, 1.1], bas: 0.26}))}><Dame pos={[chDa(t).x, SOL, chDa(t).z]} lacet={chDa(t).l} a={j.a} chevD={j.chevD} chevG={j.chevG} visage={v} /></Souple.Provider>;
};
const Brute_: React.FC<{t: number; te: number; def: number}> = ({t, te, def}) => {
	const c = chBr(t), j = poser({...c, y: SOL, s: SB, kx: 1.1, kz: 1.08}, ajouter({...cles(t, [{u: 0, a: {...RIEN, brasD: [4, 10, 14], brasG: [0, 10, 14], buste: [2, -10], racine: [-0.05, 0, 2]}}, R_(7.36, {brasD: [2, 12, 22], brasG: [16, 24, 36], buste: [-7, -8], racine: [-0.14, 0, -5]}, 2.1)]), cou: pisteV<V3>(t, [[0, [0, -34, -3]], [7.46, [-2, 6, 6], 0, 2.2, 0.45]])}, vivant(t, 7, "tendu", {amp: 0.6, regards: 0}), ["cou", "brasD", "brasG"]), PASB, t, {leve: 0.35});
	const v = visageA("brute", YB, te, {etats: [[0, F.brute], [7.42, F.bruteInquiet, 0.12]], regard: [[0, [-0.5, 0]], [7.44, [-0.3, 0]]], clins: [], plus: {def}});
	return <Brute pos={[c.x, SOL, c.z]} lacet={c.l} a={j.a} chevD={j.chevD} chevG={j.chevG} visage={v} />;
};

// ---------------------------------------------------------------- le Dresseur : une seule vie continue de T3 à la fin
const SD = 0.375 * 1.02, KD = 0.86, ZD = 0.86, LCAN = 2.86 * SD;
const chD = (t: number) => ({x: 0.02 * S(t * 0.8), z: t < 9.5 ? piste(t, [[0, -1.25], [7.2, ZD, 1.85, "sortie"]]) : ZD, l: 3});
export const PASD = semer((t) => ({...chD(t), x: 0}), [7.36, 7.72, 8.08, 8.46, 8.92], {vol: 0.24, ecart: SD * KD * 0.5 * 1.04, premier: 1, fin: 9.6, debut: 7.3});
/** Bout de la canne : [contact, x, z] ; elle se lève avant chaque coup et ne bouge plus ensuite. */
const COUPS: [number, number, number][] = [[7.2, -0.5, -0.65], [8.1, -0.48, 0.5], [8.94, -0.5, 1.4], [10.42, -0.52, 1.42], [11.35, -0.49, 1.44]];
const boutCanne = (t: number) => {let i = 0; while (i < COUPS.length - 1 && t >= COUPS[i + 1][0]) i++; const a = COUPS[i], b = COUPS[i + 1], P = new THREE.Vector3(a[1], 0.03, a[2]); if (b) {const d = Math.min(0.42, (b[0] - a[0]) * 0.62), u = cl((t - b[0] + d) / d), k = u * u * (3 - 2 * u); P.set(lerp(a[1], b[1], k), 0.03 + (b[0] > 10 ? 0.2 : 0.17) * Math.pow(S(PI * Math.pow(u, 0.8)), 2), lerp(a[2], b[2], k));} return P;};
export const corpsD = (t: number) => {
	const c = chD(t), R: Rep = {...c, y: SOL, s: SD, kx: KD, kz: 0.9}, m = 1 - pas01(8.7, 9.05, t), b = S(((t - 7.36) / 0.37) * PI);
	const a0 = cles(t, [{u: 0, a: {...RIEN, brasG: [0, 9, 12], buste: [3, 0]}}, R_(9.0, {brasG: [2, 8, 14], buste: [-5, 5], racine: [-0.02, 0, 3]}, 1.6, 0.42), R_(9.62, {brasG: [4, 9, 16], buste: [2, -3], racine: [-0.05, 0, -2]}, 1.3, 0.5),
		R_(10.2, {brasG: [-6, 10, 16], buste: [-5, 4], racine: [0, 0, 2]}, 2.4), R_(10.4, {brasG: [10, 12, 24], buste: [9, -4], racine: [-0.1, 0, -2]}, 2.4, 0.4), R_(11.16, {brasG: [-4, 10, 18], buste: [-2, 6], racine: [0, 0, 3]}, 2.4), R_(11.33, {brasG: [12, 14, 30], buste: [11, 1], racine: [-0.12, 0, -2]}, 2.4, 0.4),
		R_(12.8, {brasG: [14, 14, 30], buste: [11, 0], racine: [-0.1, 0, -1]}, 2, 0.5), R_(13.62, {brasG: [30, 6, 104], buste: [2, -6], racine: [-0.02, 0, 3]}, 2.4), R_(13.98, {brasG: [80, -24, 22], buste: [9, 2], racine: [-0.12, 0, -2]}, 2, 0.42), R_(14.45, {brasG: [58, -14, 66], buste: [4, 2], racine: [-0.06, 0, 3]}, 1.6, 0.5)]);
	const cou = pisteV<[number, number, number]>(t, [[0, [7, 0, 0]], [8.55, [5, -3, 0], 0, 1.6, 0.6], [9.02, [-7, 5, 3], 0, 1.8, 0.45], [9.62, [3, -4, -5], 0, 1.6, 0.5], [10.38, [6, 0, 3], 0, 2.6, 0.4], [11.32, [2, -6, -7], 0, 2.4, 0.45], [12.78, [4, -2, -3], 0, 2.4, 0.4], [13.7, [-4, 0, 3], 0, 2.2], [13.98, [3, -1, -6], 0, 2, 0.45], [14.4, [1, 2, 5], 0, 1.4, 0.5]]);
	let a: Angles4 = {...a0, cou, buste: [a0.buste![0] + 3 * m, a0.buste![1] + 5 * b * m], brasG: (a0.brasG as number[]).map((x, i) => x + (i === 0 ? 26 * b * m : i === 2 ? 6 * m : 0)) as Angles4["brasG"], racine: [a0.racine![0] * 0.4 - 0.01, 0, a0.racine![2] + 1.6 * b * m]};
	a = ajouter(a, vivant(t, 11, "fier", {amp: 0.55, regards: 0.12}), ["cou", "brasG", "buste"]);
	const j = poser(R, a, PASD, t, {leve: 0.42, talon: 16, pointe: 26}), bout = boutCanne(t), A = rd(c.l), ep = new THREE.Vector3(c.x - 0.52 * Math.cos(A), 0, c.z + 0.34), dir = new THREE.Vector3(ep.x, 1.16, ep.z).sub(bout).normalize();
	const q = viser(R, {taille: 0.375, corpsK: 1.02}, j.a, -1, bout.clone().addScaledVector(dir, LCAN), [14, 10, 74, 0]);
	return {R, ...j, a: {...j.a, brasD: q.bras} as Angles4, prise: q.prise, bout};
};
const CYL = new THREE.CylinderGeometry(1, 0.78, 1, 20), SPH_ = new THREE.SphereGeometry(1, 24, 18), ARG = new THREE.MeshStandardMaterial({color: "#b9c0cc", metalness: 0.75, roughness: 0.34});
/** Canne entre la main et le pavé : le bout reste où il s'est posé, la main coulisse à peine sous le pommeau. */
const CanneMonde: React.FC<{prise: THREE.Vector3; bout: THREE.Vector3}> = ({prise, bout}) => {
	const d = prise.clone().sub(bout).normalize(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d), r = 0.026, noir = verni("#17141c", 0.25, 1), P = (y: number): V3 => [0, y, 0];
	return <group position={bout} quaternion={q}><mesh geometry={CYL} material={noir} position={P(0.7)} scale={[r, 1.3, r]} castShadow receiveShadow /><mesh geometry={CYL} material={ARG} position={P(0.05)} scale={[r * 0.98, 0.1, r * 0.98]} castShadow /><mesh geometry={CYL} material={ARG} position={P(1.4)} scale={[r * 1.3, 0.12, r * 1.3]} castShadow /><mesh geometry={SPH_} material={ARG} position={P(1.49)} scale={0.062} castShadow /></group>;
};
const Dresseur_: React.FC<{t: number; te: number; def: number}> = ({t, te, def}) => {
	const j = corpsD(t), je = t === te ? j : corpsD(te), vz = (chD(te).z - chD(te - 0.16).z) / 0.16, az = vz - (chD(te - 0.2).z - chD(te - 0.36).z) / 0.16;
	const v = visageA("dresseur", YD, te, {
		etats: [[0, D.dedain], [9.02, D.calme], [9.5, D.sourire, 0.22], [10.1, D.calme], [10.36, D.menace], [11.12, D.dedain], [11.3, D.menace, 0.12], [12.6, D.menace, 0], [12.8, D.fixe, 0.1], [13.42, D.menace, 0.16], [14.0, D.sourire, 0.2]],
		regard: [[0, [0, -0.1]], [9.0, [0, 0.05]], [9.55, [0.3, 0]], [9.95, [0, 0.03]], [11.2, [-0.3, 0]], [11.32, [0, 0.03]]], clins: [8.98, 9.52, 11.18, 13.4], parole: PD, voix, dyBouche: -30, plus: {def, peau: "#e9cdbd"},
	});
	return <><Souple.Provider value={souple("dresseur", te, jupe({t: te, traine: [cl(-vz * 0.26 - az * 0.12 + 0.12 * choc(te - 9.0, 1.6, 2.4), -0.6, 0.35), 0.05 * S(te * 1.7)], onde: 0.025 + 0.05 * cl(vz), jambes: je.jambes, prof: [0.62, 0.95], bas: 0.42, ouvre: 0.14 * cl(vz)}))}>
		<Dresseur pos={[j.R.x, SOL, j.R.z]} lacet={j.R.l} a={j.a} chevD={j.chevD} chevG={j.chevG} visage={v} canne={false} /></Souple.Provider><CanneMonde prise={j.prise} bout={j.bout} /></>;
};

// ---------------------------------------------------------------- caméra : part vite, se pose, avance à peine
type Cam = [number, V3, V3, number, number, number?, (CleN<number>[3])?, number?]; // instant, de, vers, fov, mise au point, durée, courbe, amortissement
const suit = (t: number, L: Cam[]) => {const K = L.map(([u, de, vers, fov, f, d, c, z]) => [u, [...de, ...vers, fov, f], d, c, z] as CleN<number[]>), v = pisteV(t, K); return {plan: {de: v.slice(0, 3) as V3, vers: v.slice(3, 6) as V3, fov: v[6]} as Plan, f: v[7]};};
const CAM1: Cam[] = [[-1, [0.02, 1.12, 3.72], [-0.2, 1.06, 1.2], 47, 2.4], [0.0, [-0.02, 1.1, 3.6], [-0.2, 1.08, 1.2], 45, 2.3, 1.8, "sortie"],
	[1.86, [-0.12, 0.62, 3.75], [0.42, 4.3, -7], 53, 9, 0, 1.35, 0.72], // le long du géant, jusqu'à la capuche
	[2.62, [-0.2, 0.72, 3.62], [0.12, 2.2, -3.6], 53, 2.5, 0, 1.15, 0.78], [3.3, [-0.18, 0.76, 3.42], [0.1, 2.05, -3.6], 52, 2.3, 1.4, "doux"]];
const cam2 = (t: number) => {const p = surCercle(t - 0.12), k = pas01(5.9, 6.8, t); return {plan: {de: [lerp(1.32, p.x, 0.6 + 0.12 * k), 0.46, -6.6 - 0.5 * k] as V3, vers: [lerp(1.32, p.x, 0.8 + 0.2 * k), 2.45 - 0.75 * k, -12.4] as V3, fov: 71 - 13 * k, roulis: 3 * (1 - k)} as Plan, f: 3.2};};
const CAM3: Cam[] = [[7, [0, 1.0, 4.35], [0, 1.12, 1.2], 56, 2.2], [7.74, [-0.3, 0.3, 2.0], [-0.42, 0.24, 0.4], 44, 1.6, 0.34, "douce2"], [8.24, [0.16, 1.52, 2.75], [-0.02, 1.62, 0.8], 40, 1.85, 0.72, "douce2"], [8.95, [0.1, 1.6, 2.62], [0, 1.69, 0.86], 37, 1.7, 1.2, "sortie"]];
const CAMU: Cam[] = [[10, [0.24, 1.2, 3.75], [-0.13, 1.2, 0.86], 43, 2.75], [10.1, [0.2, 1.22, 3.6], [-0.13, 1.22, 0.86], 42, 2.6, 1, "sortie"]];
const CAMD: Cam[] = [[11, [0.0, 1.62, 2.8], [0.03, 1.69, 0.95], 31, 1.7], [11.1, [0.02, 1.62, 2.62], [0.04, 1.69, 0.95], 30, 1.5, 0.85, "sortie"]];
const CAMN: Cam[] = [[11.9, [0.06, 1.0, 3.1], [0.03, 1.14, 1.1], 47, 2.0], [12.06, [0.03, 0.98, 2.7], [0.03, 1.12, 0.9], 47, 1.85, 0, 2.2, 0.6]];
/** Œil gauche du Dresseur (à droite de l'image) et milieu de son visage, dans le monde : le très gros plan le suit. */
const visageD = (t: number, x = 0.215) => {const {R, a} = corpsD(t), q = squelette4({nom: "ed", t: 1, ampl: 0, pos: [0, 0, 0], lacet: 0, taille: 0.375, corpsK: 1.02, a} as unknown as Parameters<typeof squelette4>[0]), v = new THREE.Vector3(x, 0.03, 0.6).applyMatrix4(q.tete), A = rd(R.l), X = v.x * KD, Z = v.z * 0.9; return [R.x + Math.cos(A) * X + S(A) * Z, R.y + v.y, R.z - S(A) * X + Math.cos(A) * Z] as V3;};
const camT = (t: number) => {
	const o = visageD(t), m = visageD(13.9, 0), k = piste(t, [[12, 0], [13.04, 1, 0.46, "douce2"]]), av = pas01(12.6, 13.1, t), fin = pas01(13.5, FIN, t), g = (a: V3, b: V3) => a.map((x, i) => lerp(x, b[i], k)) as V3;
	return {plan: {de: g([o[0] + 0.05, o[1] + 0.015, o[2] + 0.95 - 0.08 * av], [m[0] + 0.1, m[1] - 0.02, m[2] + 2.3 - 0.16 * fin]), vers: g([o[0], o[1] + 0.022, o[2]], [m[0] + 0.02, m[1] - 0.15, m[2]]), fov: lerp(13.6 - 1.0 * av, 35, k)} as Plan, f: lerp(0.9, 2.2, k)};
};
const secoue = (t: number, t0: number, k: number) => k * choc(t - t0, 12, 9);
const camera = (t: number, te: number): {plan: Plan; f: number} => {
	const q = te < C.t2 ? suit(t, CAM1) : te < C.t3 ? cam2(t) : te < C.un ? suit(t, CAM3) : te < C.deux ? suit(t, CAMU) : te < C.naelChoc ? suit(t, CAMD) : te < C.trois ? suit(t, CAMN) : camT(t);
	const dy = secoue(t, 8.1, 0.02) + secoue(t, 10.42, 0.012) + secoue(t, 11.35, 0.008); return {...q, plan: {...q.plan, de: [q.plan.de[0] + 0.004 * S(t * 1.9), q.plan.de[1] + dy + 0.004 * S(t * 2.3 + 1), q.plan.de[2]], vers: [q.plan.vers[0], q.plan.vers[1] + dy, q.plan.vers[2]]}};
};

// ---------------------------------------------------------------- montage
const Jeu: React.FC<{t: number; te: number; def: number}> = (p) => {
	const {te} = p;
	if (te < C.t2) return <><Nael {...p} /><Geant {...p} /><Canard_ t={p.t} />{te < 0.95 && <Passant t={p.t} />}</>;
	if (te < C.t3) return <><Nael {...p} /><Geant {...p} /></>;
	if (te < C.un) return <><Dresseur_ {...p} />{te < 8.2 && <><Dame_ {...p} /><Brute_ {...p} /></>}</>;
	if (te < C.naelChoc || te >= C.trois) return <Dresseur_ {...p} />;
	return <><Nael {...p} /><Geant {...p} /></>;
};
const FOND = <FondA vide />, FOND_SOL = <><FondA vide /><Sol /></>, AVANT = <Sol />, VIDE = <group />;
const Extrait: React.FC = () => {
	const pret = usePret4(), ip = getInputProps() as {n?: number; obturateur?: number; def?: number; mesure?: boolean; /** contrôle : instants à rendre, un par image */ temps?: number[]}, {fps} = useVideoConfig(), im = useCurrentFrame(), t = (ip.temps ? ip.temps[Math.min(im, ip.temps.length - 1)] : im / fps) + 1e-6; if (!pret) return null;
	const n = ip.n ?? 24, ob = ip.obturateur ?? 0.5, def = ip.def ?? 2, t1 = t + ob / fps, c = camera(t, t), serre = t >= C.un && (t < C.naelChoc || t >= C.trois), d = t >= C.trois ? 4 : def;
	return <RenduDoux n={n} planFond={c.plan} planAvant={c.plan} planFin={ob ? camera(t1, t).plan : undefined} lumFond={LUM_A} brume={["#e6d8cc", 22, 300]} ombreFond={{demi: 42, centre: [0, 4, -36]}} ombreAvant={{demi: 11, centre: [0, 3.5, -6]}} reflet={[0, 0.95, 5]}
		objectif={{r: t >= C.trois ? 0.0045 : 0.007, f: c.f}} objectifSurFond etal={{expo: 1.26, contraste: 1.24, sat: 1.2, balance: "#fff4e6", ombres: OMBRES, halo: 0.22, vignette: 0.35}}
		videFond={t >= 12.95 ? {k: 1, c: [0.5, 0.52], r: 1.5 * pas01(13.12, 13.92, t) + 0.01, bord: 0.16} : undefined}
		fond={serre ? FOND_SOL : FOND} avant={serre ? VIDE : AVANT} mobile={<Jeu t={t} te={t} def={d} />} mobileFin={ob ? <Jeu t={t1} te={t} def={d} /> : undefined} mesure={ip.mesure} />;
};
export const EssaiDouxAnime: React.FC = () => <Toile><Extrait /></Toile>;
