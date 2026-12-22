// « La main vide » (a54), bloc « Eli » (plans 9 à 16) : présentation d'Eli, cour d'entraînement, la gamine.
import React from "react";
import type {Angles4} from "./Perso4";
import {cles, ressortT} from "./Anim4";
import {miroir} from "./Poses4";
import {poser} from "./Poses4";
import type {V3} from "./Decor4";
import {Anneau5, Etincelles5} from "./FX5";
import {Nuage as Poussiere5} from "./MainVideAFx";
import {ECL_MV} from "./LieuxMainVide";
import {ELI, adoMV} from "./TroupeMainVide";
import {C, P, PI2, Plan, Pj, S, cl, k01, lis, rebondSq} from "./MainVideBase";
import {PLANS_A1} from "./MainVideA1";
import {PLANS_A2} from "./MainVideA2";
import {PLANS_A3} from "./MainVideA3";
import {PLANS_A4} from "./MainVideA4";
import {PLANS_A5} from "./MainVideA5";

// ================================================================ plan 13 : Eli tombe à l'entraînement
const EZ = -8;
const T_ARME = 22.02, T_COUP = 22.22, T_HIT = 22.46, T_SOL = 22.88, T_REB = 23.14;
const ADV = adoMV(3), TEM1 = adoMV(8), TEM2 = adoMV(5);
const X0 = -1.55, X_CHUTE = -3.9;
/** Trajectoire d'Eli : petit bond en avant (le coup), vol en arrière, chute, rebond. */
const trajEli = (t: number): V3 => {
	const avant = 0.75 * lis(k01(t, T_COUP - 0.04, T_COUP + 0.12));
	const u = k01(t, T_HIT, T_SOL), x = t < T_HIT ? X0 + avant : (X0 + 0.75) + (X_CHUTE - X0 - 0.75) * (1 - Math.pow(1 - u, 1.6));
	const hop = t < T_ARME ? 0.3 * Math.abs(S((t - 21.8) * PI2 * 2.2)) : 0;
	const vol = 1.25 * 4 * u * (1 - u);
	const r = k01(t, T_SOL, T_REB), reb = t > T_SOL && t < T_REB ? 0.45 * 4 * r * (1 - r) : 0;
	return [x - 0.25 * lis(r), hop + vol + reb, EZ];
};
const GARDE_B = (t: number): Angles4 => {
	const b = Math.abs(S((t - 21.8) * PI2 * 2.2));
	return {brasD: [26 + 8 * b, 18, 100, 20, 10], brasG: [22 - 6 * b, 18, 100, 20, 10], jambeD: [-28 + 6 * b, 36 - 16 * b, 0, 8], jambeG: [18 - 6 * b, 28 - 14 * b, 0, 8], taille: [6 - 4 * b, 0, 8 * S(t * 9)], cou: [-12, -14, 9 * S(t * 7)]};
};
const ASSIS_SOL: Angles4 = {jambeD: [-84, 26, 0, 14], jambeG: [-70, 52, 0, 16], brasD: [-34, 26, 12, 0, 0], brasG: [-30, 30, 16, 0, 0], racine: [0, -10, 0], taille: [2, 0, 0], cou: [-10, -16, 0]};
const poseEli = (t: number): Angles4 => {
	const a = cles(t, [
		{u: -99, a: GARDE_B},
		{u: T_ARME, d: 0.18, c: "sortie", a: miroir({brasD: [20, 24, 122, 40, 10], brasG: [72, 4, 90, 20, 0], jambeD: [8, 30, 0, 8], jambeG: [-18, 46, 0, 8], taille: [4, 0, -16], racine: [0, -8, 0], cou: [-4, 14, -6]})},
		{u: T_COUP, c: "ressort", f: 4.5, z: 0.4, a: miroir({brasD: [92, -8, 4, 0, 0], brasG: [20, 20, 110, 30, 10], jambeD: [30, 18, 0, 6], jambeG: [-46, 40, 0, 6], taille: [10, 0, 22], racine: [0, 16, 0], cou: [-14, -18, 4]})},
		// sursaut : tout le corps part d'un coup (0,1 s)
		{u: T_HIT, d: 0.09, c: "sortie", a: {brasD: [150, 46, 14], brasG: [138, 52, 20], jambeD: [-72, 44, 0, 18], jambeG: [-36, 14, 0, 16], taille: [-18, 0, 0], racine: [0, -38, 6], cou: [-10, 0, -14]}},
		{u: T_HIT + 0.16, d: 0.24, c: "doux", a: {brasD: [116, 60, 30], brasG: [100, 66, 40], jambeD: [-100, 66, 0, 16], jambeG: [-78, 30, 0, 16], taille: [4, 0, 0], racine: [0, -46, -4], cou: [10, 0, 10]}},
		// tassement : assis dans la poussière, les jambes rebondissent, les mains derrière
		{u: T_SOL - 0.02, c: "ressort", f: 3.4, z: 0.36, a: ASSIS_SOL},
		{u: T_SOL + 0.34, c: "ressort", f: 2.4, z: 0.4, a: {...ASSIS_SOL, brasG: [30, 48, 70, 10, 0], racine: [0, -6, 0], taille: [8, -4, 0], cou: [-12, -18, 12]}},
	]);
	const s = Math.max(0, t - T_SOL);
	const tete: [number, number, number] = [a.cou?.[0] ?? 0, (a.cou?.[1] ?? 0) + 7 * S(s * 13) * Math.exp(-s * 3), (a.cou?.[2] ?? 0) + 14 * S(s * 10.5) * Math.exp(-s * 2)];
	return poser({...a, cou: tete});
};
const poseAdv = (t: number): Angles4 => poser(miroir(cles(t, [
	{u: -99, a: (y) => {const b = Math.abs(S(y * PI2 * 2)); return {brasD: [48 + 8 * b, 10, 100, 20, 0], brasG: [50 - 8 * b, 10, 108, 20, 0], jambeD: [-20, 26 - 10 * b, 0, 8], jambeG: [16, 20 - 10 * b, 0, 8], taille: [5, 0, 6 * S(y * 8)], cou: [-4, 0, 6 * S(y * 6)]};}},
	// il esquive le coup en se penchant puis repousse de la paume
	{u: T_COUP + 0.03, d: 0.12, c: "sortie", a: {brasD: [30, 14, 120, 30, 0], brasG: [70, 20, 60], jambeD: [20, 30, 0, 8], jambeG: [-14, 40, 0, 8], taille: [-10, 0, -20], racine: [0, -12, 0], cou: [0, 10, -10]}},
	{u: T_HIT - 0.07, c: "ressort", f: 4.2, z: 0.38, a: {brasD: [90, 2, 4, 0, -40], brasG: [-14, 26, 40], jambeD: [-42, 40, 0, 8], jambeG: [30, 10, 0, 8], taille: [8, 0, 16], racine: [0, 14, 0], cou: [-6, -8, 4]}},
	// puis il se redresse, main sur la hanche, petit haussement d'épaules
	{u: T_SOL + 0.04, c: "ressort", f: 2.6, z: 0.4, a: {brasD: [20, 30, 100, 90, 10], brasG: [34, 22, 70, 0, 0], jambeD: [-8, 8, 0, 8], jambeG: [6, 4, 0, 8], taille: [-4, 0, 6], racine: [0, -3, 3], cou: [-4, -6, 12]}},
])));
/** Témoins au fond : ils suivent le combat, sursautent au choc, puis l'un grimace et l'autre se penche. */
const poseTemoin = (t: number, g: number): Angles4 => poser(cles(t, [
	{u: -99, a: (y) => {const b = Math.abs(S(y * 6 + g)); return {brasD: [14 + 10 * b, 10, 30], brasG: [14, 10, 30], jambeD: [-6 * b, 14 * b, 0, 6], jambeG: [-6 * b, 14 * b, 0, 6], taille: [2, 0, 5 * S(y * 3 + g)], cou: [-4, 6 * S(y * 2.4 + g), 8 * S(y * 3.3 + g)]};}},
	{u: T_HIT + 0.04 + 0.05 * g, c: "ressort", f: 4, z: 0.36, a: {brasD: [70, 16, 104, 20, 10], brasG: [64, 20, 110, 20, 10], jambeD: [-18, 20, 0, 8], jambeG: [10, 10, 0, 8], taille: [-8, 0, 0], racine: [0, -10, 0], cou: [-10, 0, 8]}},
	{u: T_SOL + 0.1 + 0.05 * g, c: "ressort", f: 2.4, z: 0.4, a: {brasD: [30, 16, 100, 60, 10], brasG: [24, 14, 60, 40, 10], jambeD: [-10, 16, 0, 6], jambeG: [6, 8, 0, 6], taille: [10, 0, -6], racine: [0, 8, 0], cou: [-6, 10, -12]}},
]));
const E13: P = {...ECL_MV.cour, flouFond: 3};
const PLAN13: Plan = {
	n: "13", t: 21.80, lieu: "mvCour", ecl: E13, rayon: 6,
	cam: {de: [-0.1 + 15.8 * S(0.36), 4.6, EZ + 15.8 * C(0.36)], vers: [-0.1, 3.0, EZ], fov: 36, av: 0.045, zooms: [T_SOL], chocs: [T_HIT, T_SOL],
		suit: (t) => [-3.3 * ressortT(t - T_HIT, 2.3, 0.7), -0.35 * lis(k01(t, T_SOL, T_SOL + 0.25)), 0]},
	sujet: (t) => {const p = trajEli(t); return [p[0], p[1] + 2.2, p[2]];},
	jeu: ({t}) => {
		const p = trajEli(t), impact: V3 = [-0.5, 2.3, EZ + 0.2], chute: V3 = [X_CHUTE, 0.15, EZ];
		// sursaut étiré puis écrasé à l'atterrissage
		const sq = 1 + rebondSq(t, T_HIT, 0.13, 3.2, 8) + rebondSq(t, T_SOL, -0.24, 3.8, 7.5) + rebondSq(t, T_REB, -0.1, 4, 9) + (t < T_ARME ? 0.035 * C((t - 21.8) * PI2 * 4.4) : 0);
		return (<>
			<Pj nom="Eli" tn={ELI} t={t} p={p} lacet={82} a={poseEli(t)} sq={sq} vif={1.6} parties={["cou", "taille", "epaules"]} humeur="nerveux" ouverts={t > T_SOL + 0.22}
				expr={[[0, "determine"], [T_HIT - 0.02, "choque"], [T_SOL - 0.03, "douleur"], [T_SOL + 0.22, "malheureux"]]} />
			<Pj nom="Adversaire" tn={ADV} t={t} p={[1.45, 0, EZ - 0.15]} lacet={-78} a={poseAdv(t)} sq={1 + rebondSq(t, T_HIT - 0.06, 0.08) + rebondSq(t, T_SOL + 0.04, -0.06)} parties={["cou", "taille", "epaules"]}
				expr={[[0, "determine"], [T_SOL + 0.1, "moqueur"]]} />
			<Pj nom="Temoin1" tn={TEM1} t={t} p={[-7.0, 0, -13.5]} lacet={52} a={poseTemoin(t, 0)} parties={["cou", "taille", "epaules"]} expr={[[0, "neutre"], [T_HIT + 0.06, "surpris"], [T_SOL + 0.2, "gene"]]} />
			<Pj nom="Temoin2" tn={TEM2} t={t} p={[-2.2, 0, -14.5]} lacet={18} a={poseTemoin(t, 1)} parties={["cou", "taille", "epaules"]} expr={[[0, "sourire"], [T_HIT + 0.1, "choque"], [T_SOL + 0.3, "moqueur"]]} />
			<Anneau5 p={impact} age={t - T_HIT + 0.02} rayon={2.4} dur={0.3} c="#d8f6ff" vertical />
			<Etincelles5 p={impact} age={t - T_HIT + 0.02} n={20} vitesse={9} dur={0.5} c="#bfe8ff" />
			<Poussiere5 p={chute} age={t - T_SOL} n={14} rayon={3.8} dur={1.1} taille={0.36} />
			<Poussiere5 p={[X_CHUTE - 0.4, 0.1, EZ]} age={t - T_REB} n={7} rayon={2} dur={0.8} taille={0.36} seed={9} />
		</>);
	},
};

export const PLANS_DEBUT: Plan[] = [...PLANS_A1, ...PLANS_A2, PLAN13, ...PLANS_A3, ...PLANS_A4, ...PLANS_A5];
