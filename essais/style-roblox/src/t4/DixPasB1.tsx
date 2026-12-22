// « Dix pas » (a55), lot B, fin de la S4 « La porte » : plans 20A → 23A (66,76 → 77,03 s). Nino marche sur les dalles, le garde crie
// du haut du mur, les fenêtres s'allument, puis le noir sur « Dix. ».
import React from "react";
import {AbsoluteFill} from "remotion";
import {DPV, ECL_DPV, VilleDP} from "./LieuxDixPasVille";
import {BallonDP, R_BALLON} from "./ObjetsDixPas";
import {GARDE_DP, NINO} from "./TroupeDixPas";
import {Buee, LanterneMain, bordVille, grandeBouche, dansMots, table} from "./DixPasB0";
import {Acteur, Angles4, PlanDP, Pj, REPOS, V3, allure, k01, lis, mel, mix, pose, rebondSq, res, S} from "./DixPasBase";

const PORTE_V = 0.46;
export const BallonCaleVille: React.FC<{porte?: number; ecrase?: number; eclate?: number}> = ({porte = PORTE_V, ecrase = 0, eclate = -1}) => (
	<BallonDP p={[0, R_BALLON, bordVille(porte).z + 0.3]} rot={[0, 0.25, 0]} etat="use" ecrase={ecrase} eclate={eclate} />
);

// ---------------------------------------------------------------- les pas sur les dalles
const PAS_T = [66.3, 66.84, 67.38, 67.92, 68.6, 69.25];
const zPas = (t: number) => table(t, [[66.3, 49.9], [66.84, 51.2], [67.38, 53.4], [67.92, 55.6], [68.6, 57.8], [69.25, 59.6]]);
const PH = ((-66.84 % (1 / 1.8)) + 1 / 1.8) % (1 / 1.8);
const nino20 = (t: number): Acteur => {
	const al = allure(t, false, 1, PH);
	return {nom: "nino", tn: NINO, t, p: [0, al.y + 0.1, zPas(t)], lacet: 0, a: {...al.a, cou: [mel(3, 12, k01(t, 67.6, 68.2)), 6 * S(t * 2.1), 0]}, sq: al.sq,
		expr: t < 67.9 ? "determine" : "peur", parties: ["cou", "taille", "epaules"] as never};
};
const Jeu20: React.FC<{t: number}> = ({t}) => {
	const n = nino20(t);
	return (<>
		<BallonCaleVille />
		<Pj {...n} />
		<Buee t={t} T={PAS_T.map((x) => x + 0.1)} p={[0, 3.0 * 1 + 0.1, zPas(t) + 0.55]} />
	</>);
};

// ---------------------------------------------------------------- le garde en haut du mur
// la bouche du garde suit les MOTS (fenêtres tirées de la piste voix) : grande ouverte sur chaque mot fort, fermée entre eux
const GARDE_PARLE = grandeBouche(GARDE_DP, 2.9, -30, {colere: {bouche: "serre"}});
const MOTS_21: [number, number][] = [[69.23, 69.52], [70.33, 70.47], [70.57, 70.73], [70.85, 71.22]];
const G21: V3 = [DPV.ronde.garde[0], DPV.ronde.y, 47.7];
const Jeu21: React.FC<{t: number}> = ({t}) => {
	const k = res(t, 69.25, 3, 0.35), appel = res(t, 70.85, 3, 0.38);
	const a: Angles4 = mix({...REPOS, brasD: [20, 50, 30]}, {brasD: [30, 112, 66, 0], brasG: [10, 24, 30], cou: [-7, 0, 0], taille: [6, 0, 0], jambeD: [-10, 6], jambeG: [8, 6]}, k);
	const a2 = mix(a, {...a, brasG: [50, 96, 38, 0, -20], taille: [8, 0, -7], cou: [-9, 0, 6]}, appel);
	const g: Acteur = {nom: "garde", tn: GARDE_PARLE, t, p: G21, lacet: 22 + 6 * S(t * 2.2), parle: 0, expr: dansMots(t, MOTS_21) ? "cri" : t < 71.25 ? "colere" : "neutre", a: a2,
		sq: 1 + rebondSq(t, 69.29, 0.12, 3.2, 6) + rebondSq(t, 70.37, 0.08, 3.2, 7) + rebondSq(t, 70.91, -0.1, 3.2, 6), humeur: "tendu", parties: ["cou", "epaules"] as never};
	return (<>
		<BallonCaleVille />
		<Pj {...g} />
		<LanterneMain c={g} cote={-1} s={0.62} lumiere={16} bal={0.12 * S(t * 7)} />
	</>);
};

// ---------------------------------------------------------------- « Huit. Neuf. » (et le noir de « Dix. »)
const zHuit = (t: number) => table(t, [[71.3, 64.4], [71.89, 66.6], [72.41, 68.8], [73.0, 70.2], [73.64, 71]]);
const nino22 = (t: number): Acteur => {
	const bond = Math.max(0, S(Math.PI * k01(t, 71.55, 71.89))) + Math.max(0, S(Math.PI * k01(t, 72.07, 72.41)));
	const choc = rebondSq(t, 71.89, -0.035, 3, 7) + rebondSq(t, 72.41, -0.045, 3, 6);
	const serre = res(t, 72.41, 3, 0.4);
	return {nom: "nino", tn: NINO, t, p: [0, 0.1 + 0.16 * bond, zHuit(t)], lacet: 0,
		a: mix({...REPOS, cou: [4, 0, -3]}, {...REPOS, cou: [11, 0, 6]}, serre), sq: 1 + choc,
		expr: t < 72.36 ? "peur" : "fermes", parties: ["cou"] as never, vif: 1.5};
};
const Jeu22: React.FC<{t: number}> = ({t}) => <Pj {...nino22(t)} />;
const Noir: React.FC<{t: number}> = () => <AbsoluteFill style={{background: "#000"}} />;

const decorNuit = (porte: number) => ({porte, poutre: 0, nuit: true, foule: false, feu: 0, bougies: 0});
const zc = (t: number) => zHuit(t);
export const PLANS_B1: PlanDP[] = [
	{
		id: "20A", debut: 66.76, fin: 69.25, flouFond: 2, ecl: ECL_DPV.nuit, Decor: VilleDP, dp: () => ({...decorNuit(PORTE_V), herbe: false}), Scene: Jeu20,
		sujet: (t) => [0, 2.4, zPas(t)], rayon: 3, st: 1420,
		cles: [
			{t: 66.76, de: [9.8, 3.6, 58.6], vers: [0, 1.7, 50.6], fov: 40},
			{t: 67.92, de: [9.4, 3.6, 62.6], vers: [0, 1.75, 55.0], fov: 39, e: "lin"},
			{t: 69.25, de: [8.6, 3.5, 67.0], vers: [0, 1.9, 58.8], fov: 38, e: "lin"},
		],
	},
	{
		id: "21A", debut: 69.25, fin: 71.81, flouFond: 2, ecl: ECL_DPV.nuit, Decor: VilleDP, Scene: Jeu21,
		dp: (t) => ({...decorNuit(PORTE_V), fenetres: lis(k01(t, 69.5, 71.6))}), sujet: () => [G21[0], 17, G21[2]], rayon: 3, st: 1400,
		secousses: [{t: 69.3, amp: 0.06, dur: 0.3}],
		cles: [
			{t: 69.25, de: [10.6, 17.9, 59.6], vers: [2.8, 16.7, 46], fov: 36},
			{t: 70.35, de: [9.6, 17.8, 58.4], vers: [2.8, 16.8, 46], fov: 35},
			{t: 70.9, de: [9.4, 18.0, 59.0], vers: [2.6, 16.7, 45], fov: 37, e: "pop"},
			{t: 71.81, de: [8.6, 19.2, 62.5], vers: [2.2, 16.2, 41], fov: 40},
		],
	},
	{
		id: "22A", debut: 71.81, fin: 73.64, flouFond: 5, ecl: ECL_DPV.nuit, Decor: VilleDP, dp: () => decorNuit(PORTE_V), Scene: Jeu22,
		sujet: (t) => [0, 3.3, zc(t)], rayon: 2, st: 1450,
		cles: [
			{t: 71.81, de: [0.5, 3.42, zc(71.81) + 4.5], vers: [0, 3.14, zc(71.81)], fov: 30},
			{t: 72.41, de: [0.25, 3.4, zc(72.41) + 3.9], vers: [0, 3.15, zc(72.41)], fov: 28, e: "lin"},
			{t: 73.64, de: [-0.1, 3.3, zc(73.64) + 3.4], vers: [0, 3.14, zc(73.64)], fov: 27, e: "lin"},
		],
	},
	{
		id: "23A", debut: 73.64, fin: 77.03, flouFond: 5, ecl: ECL_DPV.nuit, Decor: VilleDP, dp: () => decorNuit(PORTE_V), Scene: Jeu22, Dessus: Noir,
		sujet: () => [0, 3.3, 71], rayon: 2, st: 1400,
		cles: [{t: 73.64, de: [-0.1, 3.3, 74.4], vers: [0, 3.14, 71], fov: 27}, {t: 77.03, de: [-0.1, 3.3, 74.2], vers: [0, 3.14, 71], fov: 27}],
	},
];
void pose;
