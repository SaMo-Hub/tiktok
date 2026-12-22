// « La main vide » (a54), lot A : le toit la nuit, un an d'entraînement (plans 23a à 34).
import React from "react";
import type {Angles4, Tenue4} from "./Perso4";
import {cles} from "./Anim4";
import {miroir, poser} from "./Poses4";
import type {V3} from "./Decor4";
import {Anneau5, Etincelles5} from "./FX5";
import {Nuage as Poussiere5} from "./MainVideAFx";
import {ECL_MV} from "./LieuxMainVide";
import {Baton} from "./ObjetsMainVide";
import {ELI, naoBandage} from "./TroupeMainVide";
import {P, Plan, Pj, S, cl, k01, lis, rebondSq} from "./MainVideBase";
import {FaceMain, MainCube} from "./MainVideAMain";
import {Feuilles} from "./MainVideAFx";
import {cadre, mainDe, teteDe} from "./MainVideAOutils";

const LUNE = 0.42;
const nuit = (flou: number, l = LUNE): P => ({...ECL_MV.toitLune(l), flouFond: flou});
const vivant = (t: number, g: number, a: Angles4, k = 1): Angles4 => ({...a,
	taille: [(a.taille?.[0] ?? 0) + 1.5 * k * S(t * 3.6 + g), (a.taille?.[1] ?? 0) + 3 * k * S(t * 2.3 + g), (a.taille?.[2] ?? 0) + 3 * k * S(t * 1.7 + g)],
	cou: [(a.cou?.[0] ?? 0) + 2 * k * S(t * 3.9 + g), (a.cou?.[1] ?? 0) + 3 * k * S(t * 1.9 + g), (a.cou?.[2] ?? 0) + 6 * k * S(t * 2.8 + g)]});
const avecBaton = (tn: Tenue4, main: "G" | "D", angle = 0): Tenue4 => ({...tn, [main === "G" ? "objetG" : "objetD"]: <Baton cadre="main" s={2} angle={angle} />} as Tenue4);
const nao = (t: number) => naoBandage({t});
/** Nao : bras droit (bandé) replié dans le dos, tout se fait de la main gauche. */
const DOS = {brasD: [-30, -14, 66, -50] as [number, number, number, number]};

// ---------------------------------------------------------------- 23a : il lui tend un bâton
const N23 = (t: number) => ({nom: "Nao", tn: avecBaton(nao(t), "G", 54), t, p: [1.35, 0, 1] as V3, lacet: -60, a: poser(vivant(t, 0, cles(t, [
	{u: -99, a: {brasG: [8, 8, 16], brasD: [6, 10, 14], jambeD: [2, 2, 0, 8], jambeG: [-4, 6, 0, 8], cou: [6, 0, 0]}},
	{u: 39.7, c: "ressort", f: 2.2, z: 0.45, a: {brasG: [46, -6, 14], brasD: [6, 12, 16], jambeD: [14, 8, 0, 8], jambeG: [-22, 24, 0, 8], cou: [8, 8, 10], taille: [8, 0, -10]}},
])))});
const E23 = (t: number) => ({nom: "Eli", tn: ELI, t, p: [-1.35, 0, 1] as V3, lacet: 44, a: poser(vivant(t, 1, cles(t, [
	{u: -99, a: {brasD: [5, 8, 10], brasG: [5, 8, 10], cou: [22, 0, 10], taille: [6, 0, 0]}},
	{u: 40.19, c: "ressort", f: 2.6, z: 0.4, a: {brasD: [20, 20, 60], brasG: [5, 8, 10], cou: [-12, 0, -8], taille: [-4, 0, 0]}},
])))});
const PLAN23A: Plan = {
	n: "23a", t: 39.42, lieu: "mvToit", ecl: nuit(0), rayon: 4, lp: () => ({lune: LUNE}),
	cam: cadre([0, 3.0, 1], 8.4, {az: -12, el: 7, fov: 34, fy: 0.4, av: 0.05}), sujet: () => [0, 3.5, 1],
	jeu: ({t}) => (<><Pj {...N23(t)} expr={[[0, "neutre"], [40.19, "malice"]]} /><Pj {...E23(t)} expr={[[0, "triste"], [40.3, "surpris"]]} /></>),
};
// ---------------------------------------------------------------- 23b : Eli attrape le bâton
const T23 = 41.15;
const N23B = (t: number) => ({...N23(t), tn: t < T23 ? N23(t).tn : nao(t), lacet: -46, a: poser(vivant(t, 0, cles(t, [
	{u: -99, a: {brasG: [46, -6, 14], brasD: [6, 12, 16], jambeD: [14, 8, 0, 8], jambeG: [-22, 24, 0, 8], cou: [8, 8, 10], taille: [8, 0, -10]}},
	{u: T23 + 0.15, c: "ressort", f: 2.2, z: 0.45, a: {brasG: [8, 10, 14], brasD: [6, 12, 16], jambeD: [2, 2, 0, 8], jambeG: [-4, 6, 0, 8], cou: [4, -6, -10], taille: [-3, 0, 0]}},
])))});
const E23B = (t: number) => ({nom: "Eli", tn: t < T23 ? ELI : avecBaton(ELI, "D", 90), t, p: [-1.6 + 0.2 * lis(k01(t, 40.9, T23)), 0, 1] as V3, lacet: 46, a: poser(vivant(t, 1, cles(t, [
	{u: -99, a: {brasD: [20, 20, 60], brasG: [5, 8, 10], cou: [-12, 0, -8]}},
	{u: 40.9, d: 0.22, c: "sortie", a: {brasD: [80, -4, 16], brasG: [30, 16, 50], jambeD: [-22, 30, 0, 8], jambeG: [14, 10, 0, 8], cou: [-6, 0, 6], taille: [10, 0, 10]}},
	{u: T23 + 0.14, c: "ressort", f: 2.6, z: 0.4, a: {brasD: [20, 10, 70], brasG: [40, -20, 70], jambeD: [8, 12, 0, 8], jambeG: [-14, 20, 0, 8], cou: [6, 0, -10], taille: [0, 0, 0]}},
])))});
const PLAN23B: Plan = {
	n: "23b", t: 40.88, lieu: "mvToit", ecl: nuit(3), rayon: 3, lp: () => ({lune: LUNE}),
	cam: cadre([0, 3.2, 1], 7.6, {az: -3, el: 7, fov: 34, fy: 0.42, av: 0.05, chocs: [T23]}), sujet: () => [-1.4, 3.5, 1],
	jeu: ({t}) => (<><Pj {...N23B(t)} expr="malice" /><Pj {...E23B(t)} expr={[[0, "surpris"], [T23 + 0.1, "determine"]]} sq={1 + rebondSq(t, T23, -0.09)} />
		<Anneau5 p={mainDe(E23B(t), -1)} age={t - T23} rayon={1.2} dur={0.3} c="#c8d8ff" vertical /></>),
};
// ---------------------------------------------------------------- 24 : « Ils regardent tous les pouvoirs. »
const N24 = (t: number) => ({nom: "Nao", tn: nao(t), t, p: [1.6, 0, 1] as V3, lacet: -28, a: poser(vivant(t, 2, cles(t, [
	{u: -99, a: {brasD: [6, 12, 16], brasG: [8, 10, 20], cou: [6, -22, 6], taille: [0, 0, -8]}},
	{u: 42.7, c: "ressort", f: 2, z: 0.45, a: {brasD: [6, 14, 18], brasG: [62, 30, 40], cou: [4, -30, -8], taille: [2, 4, -12]}},
	{u: 43.5, c: "ressort", f: 2, z: 0.45, a: {brasD: [6, 12, 16], brasG: [-4, 34, 106, 70], cou: [6, -16, 10], taille: [-3, -3, -4]}},
])))});
const PLAN24: Plan = {
	n: "24", t: 42.17, lieu: "mvToit", ecl: nuit(5), rayon: 2, lp: () => ({lune: LUNE}),
	cam: cadre([1.6, 4.0, 1], 4.0, {az: -8, el: 4, fov: 28, fy: 0.37, av: 0.04}), sujet: () => [1.6, 4, 1],
	jeu: ({t}) => <Pj {...N24(t)} qui="nao" expr={[[0, "malice"], [43.5, "sourire"]]} />,
};
// ---------------------------------------------------------------- 25 : « Personne ne surveille une main vide. »
const N25 = (t: number) => ({nom: "Nao", tn: nao(t), t, p: [1.55, 0, 1] as V3, lacet: -54, a: poser(vivant(t, 3, cles(t, [
	{u: -99, a: {brasD: [6, 12, 16], brasG: [6, 10, 14], cou: [-4, 0, 4]}},
	{u: 44.65, c: "ressort", f: 2.4, z: 0.4, a: {brasD: [6, 12, 16], brasG: [10, 14, 26], cou: [-12, 8, -6], taille: [-5, 0, 0]}},
	{u: 45.21, c: "ressort", f: 3, z: 0.38, a: {brasD: [6, 12, 16], brasG: [10, 14, 26], cou: [28, 4, 8], taille: [11, 0, 6]}},
])))});
const E25 = (t: number) => ({nom: "Eli", tn: avecBaton(ELI, "G", 90), t, p: [-1.45, 0, 1] as V3, lacet: 52, a: poser(vivant(t, 4, cles(t, [
	{u: -99, a: {brasD: [40, -16, 58], brasG: [8, 12, 20], cou: [-10, 0, -6]}},
	{u: 45.3, c: "ressort", f: 2.4, z: 0.42, a: {brasD: [52, -20, 62, 0], brasG: [8, 12, 20], cou: [6, -6, 10], taille: [6, 0, 0]}},
])))});
const PLAN25: Plan = {
	n: "25", t: 44.26, lieu: "mvToit", ecl: nuit(3), rayon: 3, lp: () => ({lune: LUNE}),
	cam: cadre([0, 3.3, 1], 7.8, {az: 14, el: 6, fov: 32, fy: 0.42, av: 0.05, zooms: [45.21]}), sujet: () => [0, 3.6, 1],
	jeu: ({t}) => (<><Pj {...N25(t)} qui="nao" expr={[[0, "calme"], [45.21, "malice"]]} /><Pj {...E25(t)} expr={[[0, "neutre"], [45.35, "surpris"]]} /></>),
};
// ---------------------------------------------------------------- 26 : insert, la main vide se ferme lentement
const PLAN26: Plan = {
	n: "26", t: 45.7, lieu: "mvToit", ecl: {...nuit(5), face: {c: "#dfe0ff", i: 2.2, az: -20, el: 20} as never}, rayon: 2, lp: () => ({lune: LUNE}),
	cam: {de: [-1.5, 5.6, 6.6], vers: [-0.2, 3.2, -1], fov: 30, av: 0.035}, sujet: () => [-0.45, 3.6, 1.2],
	jeu: ({t}) => {
		const k = lis(k01(t, 46.2, 48.0));
		return (<FaceMain p={[-0.43 + 0.03 * S(t * 2.1), 3.75 + 0.05 * S(t * 2.7), 1.6]} r={[-0.3 + 0.06 * S(t * 1.7), -0.35 + 0.15 * k, 0.12 + 0.03 * S(t * 2.3)]} s={0.74}>
			<MainCube curl={0.06 + 0.88 * k + 0.03 * S(t * 7) * (1 - k)} pouce={0.05 + 0.75 * lis(k01(t, 46.9, 48.0))} />
		</FaceMain>);
	},
};
// ---------------------------------------------------------------- 27 : Eli attaque, Nao pare de la main gauche
const COUPS = [48.45, 48.95, 49.43];
const frappe = (t: number) => COUPS.reduce((s, tc, i) => s + (i % 2 ? -1 : 1) * 0 + Math.max(0, 1 - Math.abs(t - tc) / 0.14), 0);
const armee = (t: number) => COUPS.reduce((s, tc) => s + Math.max(0, 1 - Math.abs(t - tc + 0.22) / 0.16), 0);
const E27 = (t: number) => {
	const f = cl(frappe(t)), a = cl(armee(t));
	return {nom: "Eli", tn: avecBaton(ELI, "D", 55), t, p: [-2.0 + 0.55 * f, 0.18 * Math.abs(S(t * 8)) * (1 - f), 1] as V3, lacet: 68,
		a: poser(vivant(t, 5, {brasD: [36 + 108 * a + 20 * f, 14, 46 + 40 * a - 34 * f], brasG: [40, -10, 70], jambeD: [10 + 14 * f, 26, 0, 8], jambeG: [-22 - 20 * f, 34 + 10 * f, 0, 8], taille: [4 - 8 * a + 12 * f, 0, -18 * a + 20 * f], cou: [-6, 6 * a, 0]}))};
};
const N27 = (t: number) => {
	const f = cl(frappe(t));
	return {nom: "Nao", tn: avecBaton(nao(t), "G", 0), t, p: [1.55 + 0.3 * f, 0, 1] as V3, lacet: -38,
		a: poser(vivant(t, 6, {...DOS, brasG: [52 + 36 * f, 30 - 8 * f, 66 - 30 * f], jambeD: [8, 10, 0, 8], jambeG: [-14, 18, 0, 8], taille: [-2 - 6 * f, 0, 6 - 16 * f], cou: [2, 0, 8 - 14 * f]}))};
};
const PLAN27: Plan = {
	n: "27", t: 48.18, lieu: "mvToit", ecl: nuit(0), rayon: 4, lp: () => ({lune: LUNE}),
	cam: {...cadre([-0.1, 3.4, 1], 9.6, {az: 8, el: 11, fov: 34, fy: 0.45, av: 0.05}), chocs: COUPS}, sujet: () => [0, 3.4, 1],
	jeu: ({t}) => (<>
		<Pj {...E27(t)} expr={[[0, "determine"], [48.95, "rage"]]} />
		<Pj {...N27(t)} expr={[[0, "calme"], [49.0, "malice"]]} />
		{COUPS.map((tc, i) => <Etincelles5 key={i} p={[0.0, 3.0 + 0.2 * (i % 2), 1.5]} age={t - tc} n={12} vitesse={6} dur={0.35} c="#ffe8b0" seed={i + 2} />)}
		{COUPS.map((tc, i) => <Anneau5 key={i} p={[0.0, 3.0 + 0.2 * (i % 2), 1.5]} age={t - tc} rayon={1.3} dur={0.25} c="#dce4ff" vertical />)}
	</>),
};
// ---------------------------------------------------------------- 28 : Eli tombe, se relève ; Nao pare d'une main
const T_PARE = 49.95, T_CHUTE = 50.3;
const ASSIS: Angles4 = {jambeD: [-84, 26, 0, 14], jambeG: [-70, 52, 0, 16], brasD: [-34, 26, 12], brasG: [-30, 30, 16], racine: [0, -10, 0], taille: [2, 0, 0], cou: [-10, 0, 0]};
const E28 = (t: number) => {
	const u = k01(t, T_PARE + 0.08, T_CHUTE), x = -0.7 - 1.9 * (1 - (1 - u) * (1 - u));
	return {nom: "Eli", tn: avecBaton(ELI, "D", 20), t, p: [t < T_PARE ? -2.0 + 1.3 * lis(k01(t, 49.68, T_PARE)) : x, 1.0 * 4 * u * (1 - u), 1] as V3, lacet: 68, a: poser(vivant(t, 5, cles(t, [
		{u: -99, a: {brasD: [150, 16, 80], brasG: [40, -10, 70], jambeD: [20, 30, 0, 8], jambeG: [-30, 40, 0, 8], taille: [-6, 0, -18]}},
		{u: T_PARE - 0.12, d: 0.1, c: "sortie", a: {brasD: [60, 8, 14], brasG: [20, 20, 80], jambeD: [30, 20, 0, 8], jambeG: [-44, 44, 0, 8], taille: [14, 0, 20], racine: [0, 12, 0]}},
		{u: T_PARE + 0.06, d: 0.1, c: "sortie", a: {brasD: [140, 50, 14], brasG: [130, 56, 20], jambeD: [-70, 44, 0, 16], jambeG: [-36, 14, 0, 16], racine: [0, -34, 0], cou: [-8, 0, -12]}},
		{u: T_CHUTE - 0.02, c: "ressort", f: 3.4, z: 0.38, a: ASSIS},
		{u: 50.9, d: 0.3, c: "doux", a: {jambeD: [-80, 90, 0, 10], jambeG: [-10, 100, -30, 10], brasD: [30, 20, 30], brasG: [40, 14, 30], racine: [0, 14, 0], taille: [22, 0, 0], cou: [-14, 0, 0]}},
		{u: 51.35, c: "ressort", f: 2.6, z: 0.4, a: {brasD: [70, 14, 70], brasG: [50, -14, 80], jambeD: [8, 22, 0, 8], jambeG: [-26, 34, 0, 8], taille: [6, 0, -8], cou: [-4, 0, 6]}},
	])))};
};
const N28 = (t: number) => ({nom: "Nao", tn: avecBaton(nao(t), "G", 0), t, p: [1.55, 0, 1] as V3, lacet: -24, a: poser(vivant(t, 6, cles(t, [
	{u: -99, a: {...DOS, brasG: [50, 30, 70], jambeD: [8, 10, 0, 8], jambeG: [-14, 18, 0, 8], cou: [2, 0, 6]}},
	{u: T_PARE - 0.08, d: 0.08, c: "sortie", a: {...DOS, brasG: [96, 18, 20], jambeD: [20, 14, 0, 8], jambeG: [-30, 34, 0, 8], taille: [8, 0, -14], cou: [4, 0, -8]}},
	{u: 50.4, c: "ressort", f: 2.2, z: 0.45, a: {...DOS, brasG: [24, 14, 40], jambeD: [2, 4, 0, 8], jambeG: [-6, 8, 0, 8], cou: [-10, 0, 10], taille: [2, 0, 0]}},
	{u: 51.35, c: "ressort", f: 2.4, z: 0.42, a: {...DOS, brasG: [62, 30, 58], jambeD: [8, 10, 0, 8], jambeG: [-14, 18, 0, 8], cou: [-6, 0, -8]}},
])))});
const PLAN28: Plan = {
	n: "28", t: 49.68, lieu: "mvToit", ecl: {...nuit(0), face: {c: "#dfe2ff", i: 3.8, az: 16, el: 4} as never}, rayon: 4, lp: () => ({lune: LUNE}),
	cam: {...cadre([-0.2, 2.8, 1], 9.8, {az: 16, el: 7, fov: 34, fy: 0.46, av: 0.045}), chocs: [T_PARE, T_CHUTE]}, sujet: (t) => {const p = E28(t).p; return [p[0], p[1] + 2.6, p[2]];},
	jeu: ({t}) => (<>
		<Pj {...E28(t)} parties={["cou", "taille", "epaules"]} expr={[[0, "rage"], [T_PARE, "choque"], [T_CHUTE, "douleur"], [50.85, "determine"]]} sq={1 + rebondSq(t, T_CHUTE, -0.2) + rebondSq(t, 51.35, 0.07)} />
		<Pj {...N28(t)} expr={[[0, "calme"], [50.45, "malice"]]} />
		<Etincelles5 p={[0.2, 3.2, 1.4]} age={t - T_PARE} n={16} vitesse={7} dur={0.4} c="#ffe8b0" />
		<Anneau5 p={[0.2, 3.2, 1.4]} age={t - T_PARE} rayon={1.8} dur={0.3} c="#dce4ff" vertical />
		<Poussiere5 p={[-2.6, 0, 1]} age={t - T_CHUTE} n={12} rayon={3} dur={0.8} taille={0.13} c="#b8b4c8" />
	</>),
};
// ---------------------------------------------------------------- un échange au bâton en boucle (29 à 31)
const passe = (t: number, per: number, dec = 0) => {const u = ((t + dec) % per) / per; return {a: cl(1 - Math.abs(u - 0.3) / 0.22), f: cl(1 - Math.abs(u - 0.6) / 0.16)};};
const duelE = (t: number, per: number, saison = 0) => {const {a, f} = passe(t, per); return {nom: "Eli", tn: avecBaton(ELI, "D", 55), t, p: [-2.1 + 0.7 * f - 0.2 * a, 0.3 * Math.abs(S((t * Math.PI) / per)) * (1 - f), 1] as V3, lacet: 68 + saison,
	a: poser(vivant(t, 5, {brasD: [36 + 108 * a + 20 * f, 14, 46 + 40 * a - 32 * f], brasG: [40, -10, 70], jambeD: [10 + 16 * f, 26, 0, 8], jambeG: [-22 - 20 * f, 34 + 12 * f, 0, 8], taille: [4 - 9 * a + 14 * f, 0, -20 * a + 22 * f], cou: [-6, 0, 0]}))};};
const duelN = (t: number, per: number) => {const {f} = passe(t, per); return {nom: "Nao", tn: avecBaton(nao(t), "G", 0), t, p: [1.6 + 0.35 * f, 0, 1] as V3, lacet: -62,
	a: poser(vivant(t, 6, {...DOS, brasG: [52 + 38 * f, 2 - 10 * f, 66 - 32 * f], jambeD: [8, 10, 0, 8], jambeG: [-14, 18, 0, 8], taille: [-2 - 6 * f, 0, 6 - 16 * f], cou: [2, 0, 8 - 16 * f]}))};};
// ---------------------------------------------------------------- 29 : la lune traverse le ciel
const l29 = (t: number) => 0.3 + 0.42 * lis(k01(t, 52.0, 54.35));
const PLAN29: Plan = {
	n: "29", t: 52.0, lieu: "mvToit", ecl: nuit(0, 0.5), rayon: 4, lp: (t) => ({lune: l29(t), lanterne: false}),
	cam: {de: [0.2, 2.4, 19], vers: [0, 7.6, 0], fov: 50, av: 0.045}, sujet: () => [0, 3.4, 1],
	jeu: ({t}) => (<><Pj {...duelE(t, 0.8)} expr="determine" /><Pj {...duelN(t, 0.8)} expr="calme" /></>),
};
// ---------------------------------------------------------------- 30 : l'hiver, il frappe et tombe dans la neige
const T30 = 55.55, T30S = 55.95;
const E30 = (t: number) => {
	if (t < T30) return duelE(t, 1.0, -14);
	const u = k01(t, T30, T30S);
	return {...duelE(T30, 1.0), t, p: [-1.4 - 1.3 * u, 1.1 * 4 * u * (1 - u), 1] as V3, a: poser(vivant(t, 5, cles(t, [
		{u: -99, a: duelE(T30, 1.0).a as Angles4},
		{u: T30, d: 0.12, c: "sortie", a: {brasD: [140, 50, 14], brasG: [130, 56, 20], jambeD: [-72, 44, 0, 16], jambeG: [-36, 14, 0, 16], racine: [0, -34, 0], cou: [-8, 0, -12]}},
		{u: T30S - 0.02, c: "ressort", f: 3.2, z: 0.38, a: {...ASSIS, cou: [6, 0, 10]}},
		{u: 56.45, c: "ressort", f: 2.2, z: 0.45, a: {...ASSIS, taille: [-4, 0, 0], cou: [-14, 0, -8]}},
	])))};
};
const PLAN30: Plan = {
	n: "30", t: 54.4, lieu: "mvToit", ecl: {...nuit(0), etal: {expo: 0.98} as never}, rayon: 4, lp: () => ({lune: LUNE, saison: "neige"}),
	cam: {suit: (t: number): V3 => [-0.45 * k01(t, 55.55, 55.95), 0, 0], ...cadre([-0.4, 2.9, 1], 12.2, {az: -4, el: 13, fov: 34, fy: 0.45, av: 0.05}), chocs: [T30, T30S]}, sujet: (t) => {const p = E30(t).p; return [p[0], p[1] + 2.6, p[2]];},
	jeu: ({t}) => {
		const E = E30(t), N = {...duelN(Math.min(t, T30), 1.0), t};
		return (<>
			<Pj {...E} parties={["cou", "taille", "epaules"]} expr={[[0, "rage"], [T30, "choque"], [T30S, "douleur"], [56.45, "determine"]]} sq={1 + rebondSq(t, T30S, -0.2)} />
			<Pj {...N} expr={[[0, "calme"], [56.1, "malice"]]} />
			{[54.55, 55.1, 56.35].map((tb, i) => <Poussiere5 key={i} p={teteDe(E30(Math.max(t, tb)), 0, -0.3, 0.9)} age={t - tb} n={5} rayon={0.5} dur={0.7} taille={0.17} o={0.9} c="#f0f4ff" seed={i + 3} />)}
			{[54.75, 55.55].map((tb, i) => <Poussiere5 key={i} p={teteDe(N, 0, -0.3, 0.9)} age={t - tb} n={4} rayon={0.4} dur={0.7} taille={0.15} o={0.9} c="#f0f4ff" seed={i + 7} />)}
			<Poussiere5 p={[-2.7, 0, 1]} age={t - T30S} n={22} rayon={3} dur={1.1} taille={0.2} c="#eef2fc" />
		</>);
	},
};
// ---------------------------------------------------------------- 31 : plus rapide, il esquive le bâton (feuilles)
const BALAIS = [57.45, 58.45];
const E31 = (t: number) => {
	const d = cl(BALAIS.reduce((s, tc) => s + Math.max(0, 1 - Math.abs(t - tc) / 0.36), 0) * 1.5);
	return {nom: "Eli", tn: ELI, t, p: [-1.5, 0.2 * Math.abs(S(t * 9)) * (1 - d), 1] as V3, lacet: 60,
		a: poser(vivant(t, 7, {brasD: [50 - 80 * d, 16 + 20 * d, 70 - 40 * d], brasG: [60 - 90 * d, 12 + 20 * d, 76 - 40 * d], jambeD: [10 - 60 * d, 26 + 80 * d, 0, 10], jambeG: [-22 - 40 * d, 34 + 70 * d, 0, 10], taille: [4 + 34 * d, 0, 0], racine: [0, 6 + 18 * d, 0], cou: [-6 - 26 * d, 0, 8 * d]}))};
};
const N31 = (t: number) => {
	let a: Angles4 = {...DOS, brasG: [62, 30, 40], jambeD: [8, 10, 0, 8], jambeG: [-14, 18, 0, 8]};
	a = cles(t, [{u: -99, a}, ...BALAIS.flatMap((tc, i) => [
		{u: tc - 0.34, d: 0.2, c: "sortie" as const, a: {...DOS, brasG: [96, 80, 30] as [number, number, number], jambeD: [8, 30, 0, 8] as [number, number, number, number], jambeG: [-24, 30, 0, 8] as [number, number, number, number], taille: [0, 0, 24] as [number, number, number], cou: [0, -12, 0] as [number, number, number]}},
		{u: tc - 0.1, d: 0.18, c: "sortie" as const, a: {...DOS, brasG: [92, -52, 12] as [number, number, number], jambeD: [24, 14, 0, 8] as [number, number, number, number], jambeG: [-40, 44, 0, 8] as [number, number, number, number], taille: [8, 0, -26] as [number, number, number], cou: [2, 16, i ? 8 : -8] as [number, number, number]}},
	])]);
	return {nom: "Nao", tn: avecBaton(nao(t), "G", -10), t, p: [1.5, 0, 1] as V3, lacet: -36, a: poser(vivant(t, 6, a))};
};
const PLAN31: Plan = {
	n: "31", t: 56.8, lieu: "mvToit", ecl: nuit(0), rayon: 4, lp: () => ({lune: LUNE}),
	cam: {...cadre([0, 3.2, 1], 10.2, {az: 20, el: 9, fov: 34, fy: 0.45, av: 0.055}), zooms: [BALAIS[1]]}, sujet: () => [-1.5, 3, 1],
	jeu: ({t}) => (<>
		<Feuilles t={t} />
		<Pj {...E31(t)} expr={[[0, "determine"], [58.5, "malice"]]} sq={1 + BALAIS.reduce((s, tc) => s + rebondSq(t, tc + 0.3, 0.09), 0)} />
		<Pj {...N31(t)} expr={[[0, "calme"], [57.7, "surpris"], [58.9, "malice"]]} />
		{BALAIS.map((tc, i) => <Poussiere5 key={i} p={[-1.5, 0, 1]} age={t - tc - 0.28} n={8} rayon={2.4} dur={0.7} taille={0.14} c="#9a7a60" seed={i + 4} />)}
	</>),
};
// ---------------------------------------------------------------- 32 : essoufflé, la fatigue puis la détermination
const E32 = (t: number) => {
	const souffle = S(t * 8.4), r = lis(k01(t, 60.3, 60.75));
	return {nom: "Eli", tn: ELI, t, p: [-1.6, 0, 1] as V3, lacet: 18, a: poser({brasD: [8 + 14 * r, 12, 14 + 60 * r], brasG: [8 + 14 * r, 12, 14 + 60 * r], jambeD: [-14, 26, 0, 10], jambeG: [-6, 14, 0, 10],
		taille: [14 - 14 * r + 4 * souffle * (1 - 0.6 * r), 3 * S(t * 2), 0], epaules: [0, 0.08 * Math.max(0, souffle) * (1 - 0.5 * r), 0], cou: [6 - 10 * r + 3 * souffle, 5 * S(t * 1.6), 10 * S(t * 2.2) * (1 - r) - 3 * r]})};
};
const PLAN32: Plan = {
	n: "32", t: 59.2, lieu: "mvToit", ecl: nuit(5), rayon: 2, lp: () => ({lune: LUNE, saison: "feuilles"}),
	cam: cadre(teteDe(E32(60.6)), 3.9, {az: 6, el: 2, fov: 28, fy: 0.4, av: 0.05}), sujet: () => teteDe(E32(60.6)),
	jeu: ({t}) => (<>
		<Pj {...E32(t)} expr={[[0, "douleur"], [59.75, "malheureux"], [60.45, "determine"]]} sq={1 + rebondSq(t, 60.45, 0.08)} />
		{[59.35, 60.0].map((tb, i) => <Poussiere5 key={i} p={teteDe(E32(t), 0.1, -0.45, 0.8)} age={t - tb} n={4} rayon={0.35} dur={0.5} taille={0.045} c="#dfe4ff" seed={i + 3} />)}
	</>),
};
// ---------------------------------------------------------------- 33 : il lance le poing (ralenti)
/** temps du geste : part vite puis s'étire */
const E33 = (t: number) => {
	const u = k01(t, 61.55, 63.17);
	return {nom: "Eli", tn: ELI, t, p: [-2.6 + 1.9 * (u * 0.6 + 0.4 * u * u), 0.45 * S(Math.PI * k01(t, 62.0, 63.4)), 1] as V3, lacet: 62, a: poser(miroir(vivant(t, 8, cles(t, [
		{u: -99, a: {brasD: [30, 16, 90], brasG: [46, 24, 70], jambeD: [8, 26, 0, 8], jambeG: [-20, 34, 0, 8], taille: [4, 0, -10], cou: [-4, 0, 0]}},
		{u: 61.65, d: 0.55, c: "doux", a: {brasD: [-30, 36, 100], brasG: [62, 26, 30], jambeD: [30, 40, 0, 8], jambeG: [-40, 50, 0, 8], taille: [-6, 0, -34], racine: [0, 8, 0], cou: [-4, 20, 0]}},
		{u: 62.4, d: 0.77, c: "doux", a: {brasD: [96, -8, 8], brasG: [-20, 30, 70], jambeD: [44, 20, 0, 8], jambeG: [-54, 56, 0, 8], taille: [12, 0, 22], racine: [0, 14, 0], cou: [-12, -12, 4]}},
	]), 0.4)))};
};
const N33 = (t: number) => ({nom: "Nao", tn: nao(t), t, p: [1.9, 0, 1] as V3, lacet: -62, a: poser(vivant(t, 9, cles(t, [
	{u: -99, a: {...DOS, brasG: [30, 14, 50], jambeD: [8, 10, 0, 8], jambeG: [-14, 18, 0, 8], cou: [2, 0, 6]}},
	{u: 62.4, d: 0.7, c: "doux", a: {...DOS, brasG: [70, 8, 40], jambeD: [14, 14, 0, 8], jambeG: [-18, 22, 0, 8], taille: [-9, 0, 8], cou: [-4, -8, -10]}},
])))});
const PLAN33: Plan = {
	n: "33", t: 61.55, lieu: "mvToit", ecl: {...nuit(3), face: {c: "#d8dcff", i: 4.6, az: -24, el: 8} as never}, rayon: 3, lp: () => ({lune: LUNE}),
	cam: {...cadre([-0.55, 3.35, 1], 9.3, {az: 12, el: 4, fov: 36, fy: 0.42, av: 0.09}), suit: (t) => [0.4 * k01(t, 61.55, 63.17), 0, 0]}, sujet: (t) => {const p = E33(t).p; return [p[0], p[1] + 3.3, p[2]];},
	jeu: ({t}) => (<><Pj {...E33(t)} expr={[[0, "determine"], [62.4, "rage"]]} /><Pj {...N33(t)} expr={[[0, "calme"], [62.7, "surpris"]]} /></>),
};
// ---------------------------------------------------------------- 34 : « je l'ai touché. »
const T34 = 63.3;
const E34 = (t: number) => ({nom: "Eli", tn: ELI, t, p: [-0.95, 0, 1] as V3, lacet: 80, a: poser(miroir(vivant(t, 8, cles(t, [
	{u: -99, a: {brasD: [84, -10, 20], brasG: [-20, 30, 70], jambeD: [40, 20, 0, 8], jambeG: [-50, 52, 0, 8], taille: [8, 0, 16], racine: [0, 10, 0], cou: [-14, -10, 4]}},
	{u: T34 - 0.16, d: 0.16, c: "sortie", a: {brasD: [124, -14, 4], brasG: [-24, 30, 70], jambeD: [44, 20, 0, 8], jambeG: [-54, 56, 0, 8], taille: [12, 0, 22], racine: [0, 14, 0], cou: [-16, -12, 6]}},
	{u: 64.45, c: "ressort", f: 2.2, z: 0.45, a: {brasD: [56, 6, 86, -20], brasG: [8, 16, 30], jambeD: [10, 12, 0, 8], jambeG: [-14, 18, 0, 8], taille: [-4, 0, 0], cou: [-8, -8, -12]}},
]), 0.6)))});
const N34 = (t: number) => {
	const CHEEK = mainDe(E34(T34), 1)[0] + 0.55;
	const rit = lis(k01(t, 64.15, 64.4)), h = Math.abs(S(t * 13)) * rit;
	return {nom: "Nao", tn: nao(t), t, p: [CHEEK + 0.3 * lis(k01(t, T34, T34 + 0.2)), 0, 1] as V3, lacet: -72, a: poser(vivant(t, 9, cles(t, [
		{u: -99, a: {...DOS, brasG: [40, 10, 40], jambeD: [8, 10, 0, 8], jambeG: [-14, 18, 0, 8], cou: [0, 0, 0]}},
		{u: T34, d: 0.14, c: "sortie", a: {...DOS, brasG: [52, 30, 40], jambeD: [14, 14, 0, 8], jambeG: [-18, 22, 0, 8], taille: [-10, 0, -8], cou: [-6, -12, -20]}},
		{u: 63.9, c: "ressort", f: 2.2, z: 0.45, a: {...DOS, brasG: [30, 6, 96, -30], cou: [8, 6, 8], taille: [0, 0, 0]}},
		{u: 64.2, c: "ressort", f: 2.6, z: 0.4, a: {...DOS, brasG: [14, 30, 80, 40], cou: [-16 + 8 * h, 4, 8], taille: [-8 + 9 * h, 0, 0], epaules: [0, 0.1 * h, 0]}},
	]), 0.6))};
};
const PLAN34: Plan = {
	n: "34", t: 63.17, lieu: "mvToit", ecl: nuit(5), rayon: 2.5, lp: () => ({lune: LUNE}),
	cam: cadre([0.75, 2.7, 1], 8.4, {az: 0, el: 3, fov: 28, fy: 0.49, av: 0.035, chocs: [T34]}), sujet: () => [0, 3.8, 1],
	jeu: ({t}) => (<>
		<Pj {...E34(t)} expr={[[0, "rage"], [T34 + 0.15, "surpris"], [64.6, "choque"]]} />
		<Pj {...N34(t)} expr={[[0, "surpris"], [63.95, "sourire"], [64.2, "rire"]]} />
		<Etincelles5 p={teteDe(N34(T34), 0.45, -0.2, 0.55)} age={t - T34} n={10} vitesse={3.5} dur={0.4} c="#ffffff" />
		<Anneau5 p={teteDe(N34(T34), 0.45, -0.2, 0.75)} age={t - T34} rayon={0.6} dur={0.35} c="#dce4ff" vertical />
	</>),
};

export const PLANS_A4: Plan[] = [PLAN23A, PLAN23B, PLAN24, PLAN25, PLAN26, PLAN27, PLAN28, PLAN29, PLAN30, PLAN31, PLAN32, PLAN33, PLAN34];
