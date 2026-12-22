// « La main vide » (a54), bloc « le tirage » (plans 41 à 47) : le Cercle plein, les plaques, le costaud dans la foule.
import React from "react";
import {Anneau5, Etincelles5} from "./FX5";
import {PlaquesTirage} from "./ObjetsMainVide";
import {eliEtat, naoEtat, NX} from "./CombatMV";
import {Acteur, ecl, tete} from "./MainVideBFx";
import type {Angles4} from "./Perso4";
import {cles, rireVif} from "./Anim4";
import type {V3} from "./Decor4";
import {ECL_MV, MV} from "./LieuxMainVide";
import {COSTAUD, ELI, fouleMV} from "./TroupeMainVide";
import {R5} from "./Yeux5";
import {VISAGE_PERSO} from "./VisageAnime";
import {visageNet} from "./MainVideBFx";
import {C, P, Plan, Pj, S, en, k01, lis, rad, rebondSq} from "./MainVideBase";

// ================================================================ plan 46 : le costaud crie, puis éclate de rire
const G = MV.cercle.gradins;
/** angle du costaud sur les gradins (entre deux escaliers, face à un intervalle de torches) */
const A = rad(91.9);
const pol = (a: number, r: number, y = 0): V3 => [S(a) * r, y, C(a) * r];
const RG = 22.6 + 3 * G.pas + 0.1;
const PC = pol(A, RG, G.y0 + 3 * G.haut);
const FACE = 91.9 + 180;
const AZ = FACE + 15;
const D = 16;
/** place voisine : `d` unités le long du rang, au rang `k` */
const voisin = (d: number, k = 0): V3 => pol(A + d / (RG + k * G.pas), RG + k * G.pas, G.y0 + (3 + k) * G.haut);
const T0 = 83.06, T_CRI = 83.14, T_TROIS = 83.52, T_RIRE = 83.74;
const poseCostaud = (t: number): Angles4 => cles(t, [
	// ramassé (il prend son souffle)
	{u: -99, a: {brasD: [16, 22, 110, 40, 10], brasG: [22, 24, 100, 40, 10], jambeD: [-16, 30, 0, 8], jambeG: [-16, 30, 0, 8], taille: [14, 0, -8], cou: [-6, -4, -10]}},
	// le cri part d'un coup : buste jeté en avant, poing tendu vers la piste
	{u: T_CRI, c: "ressort", f: 3.8, z: 0.36, a: {brasD: [52, 78, 22, 0, 0], brasG: [20, 34, 84, 70, 10], jambeD: [-22, 18, 0, 8], jambeG: [14, 6, 0, 8], taille: [3, 0, 6], racine: [0, 2, -2], cou: [-8, 0, 6]}},
	// « trois » : le poing remonte et pompe, la tête bascule de l'autre côté
	{u: T_TROIS, c: "ressort", f: 4, z: 0.36, a: {brasD: [96, 92, 62, 0, -10], brasG: [24, 34, 88, 70, 10], jambeD: [-10, 14, 0, 8], jambeG: [4, 10, 0, 8], taille: [3, 0, -6], racine: [0, 0, 2], cou: [-6, 0, -6]}},
	// éclat de rire : tête rejetée, mains sur le ventre, secousses
	{u: T_RIRE, c: "ressort", f: 3.2, z: 0.38, a: (y) => {const r = rireVif(y + 0.1, 0.4, {manière: "ventre"}); return {...r, cou: [-6 + 3 * S(y * 17), 4 * S(y * 5), 6 * S(y * 9)] as [number, number, number]};}},
]);
const poseVoisin = (t: number, g: number): Angles4 => cles(t, [
	{u: -99, a: (y) => {const b = Math.abs(S(y * 7 + g * 2)); return {brasD: [20 + 20 * b, 14, 60], brasG: [20, 14, 50 + 20 * b], jambeD: [-8 * b, 16 * b, 0, 6], jambeG: [-8 * b, 16 * b, 0, 6], taille: [3, 0, 8 * S(y * 4 + g)], cou: [-6, 14 * S(y * 3 + g), 10 * S(y * 5 + g)]};}},
	{u: T_CRI + 0.14 + 0.06 * (g % 3), c: "ressort", f: 3.4, z: 0.38, a: (y) => (g % 2 ? {brasD: [122 + 26 * Math.abs(S(y * 9)), 16, 40, 0, -8], brasG: [30, 16, 80, 40, 0], taille: [-4, 0, 6], cou: [-10, 0, 10]} : {brasD: [40, 16, 96, 60, 10], brasG: [30, 14, 70, 40, 10], taille: [8, 0, -8], cou: [-6, g % 4 ? 24 : -24, -10]})},
	{u: T_RIRE + 0.04 * (g % 3), c: "ressort", f: 2.8, z: 0.4, a: (y) => rireVif(y, g * 1.7 + 0.3, {manière: g % 3 === 0 ? "genou" : "ventre"})},
]);
const E46: P = {...ECL_MV.cercleSol(AZ + 14, 34), flouFond: 5};
// ================================================================ 41 : contre-plongee symetrique sur le Cercle plein
const PLAN41: Plan = {
	n: "41", t: 76.34, lieu: "mvCercle", ecl: {...ECL_MV.cercleContre, flouFond: 0}, rayon: 14, cam: {de: [0, 1.5, 0], vers: [0, 9.89, -5.45], fov: 85, av: 0.02, orbite: {el: 57, az0: Math.PI - 0.07, w: 0.12}, zooms: [76.75]},
	jeu: ({t}) => <PlaquesTirage p={MV.cercle.plaques} t={t} grave={0} orange />,
	sujet: () => [0, 12, -30], lp: (t) => ({plaques: false, exalte: 0.35 + 0.5 * k01(t, 76.7, 77.3), vague: k01(t, 76.8, 77.4), torches: Math.round(47 * k01(t, 76.3, 77.6))}),
};
// ================================================================ 42 : les plaques du tirage
const PLAN42A: Plan = {
	n: "42a", t: 78.41, lieu: "mvCercle", ecl: {...ECL_MV.cercle, flouFond: 3, etal: {expo: 0.72, balance: "#ffeeda"} as never}, rayon: 5,
	cam: {de: [2.2, 3.6, -0.6], vers: [-0.1, 2.9, -13.6], fov: 46, av: 0.08, zooms: [79.05]}, sujet: () => [0, 2.6, -13.6], lp: () => ({plaques: false, exalte: 0.3}),
	jeu: ({t}) => (<>
		<PlaquesTirage p={MV.cercle.plaques} t={t} allume={[k01(t, 79.0, 79.15), 0]} grave={0.3} orange />
		<Etincelles5 p={[-1.55, 2.7, -12.9]} age={t - 79.05} n={30} vitesse={6} dur={0.6} c="#ff9a10" />
		<Anneau5 p={[-1.55, 2.65, -12.85]} age={t - 79.05} rayon={1.6} dur={0.35} c="#ffb020" vertical />
	</>),
};
const PLAN42B: Plan = {
	n: "42b", t: 79.68, lieu: "mvCercle", ecl: {...ECL_MV.cercleSol(-40, 28), flouFond: 4, etal: {expo: 0.72, balance: "#fff6ea"} as never}, rayon: 4,
	cam: {de: [-3.6, 2.6, -2.6], vers: [0.1, 2.75, -13.6], fov: 43, av: 0.08, zooms: [79.98]}, sujet: () => [1, 2.6, -13.6], lp: () => ({plaques: false, exalte: 0.4}),
	jeu: ({t}) => (<>
		<PlaquesTirage p={MV.cercle.plaques} t={t} allume={[1, k01(t, 79.9, 80.05)]} grave={0.3} orange />
		<Etincelles5 p={[1.55, 2.7, -12.9]} age={t - 79.95} n={30} vitesse={6} dur={0.6} c="#ff9a10" />
		<Anneau5 p={[1.55, 2.65, -12.85]} age={t - 79.95} rayon={1.6} dur={0.35} c="#ffb020" vertical />
	</>),
};
// ================================================================ 43 / 44 : les yeux d'Eli, Nao en face
// plan 43 (le narrateur parle : bouche FERMÉE) : « mepris », inutilisée par Eli, réécrite en choc qui se durcit (yeux grands, sourcils froncés)
const ALIAS_ELI = VISAGE_PERSO[(ELI.visageImage ?? "").replace(/^tete-/, "").replace(/-\d+$/, "")];
if (ALIAS_ELI) ALIAS_ELI.expr = {...ALIAS_ELI.expr, mepris: {d: R5("choque"), g: R5("choque"), bouche: "serre", sourcil: {dy: 18, interieur: 54, exterieur: -24, courbe: -4}}};
const PLAN43: Plan = (() => {
	const T = tete(eliEtat(80.9)), vers: V3 = [T.p[0], T.p[1] - 0.07, T.p[2]], L = Math.hypot(T.avant[0], T.avant[2]);
	const de: V3 = [vers[0] + (T.avant[0] / L) * 4.3, vers[1] - 0.06, vers[2] + (T.avant[2] / L) * 4.3];
	const suit = (u: number): V3 => {const p = tete(eliEtat(u)).p; return [p[0] - T.p[0], p[1] - T.p[1], p[2] - T.p[2]];};
	return {n: "43", t: 80.65, lieu: "mvCercle" as const, ecl: ecl(-90, 5, 30), rayon: 2, cam: {de, vers, fov: 25, av: 0.05, zooms: [80.72], penche: 4, suit}, sujet: () => vers, lp: () => ({exalte: 0.4}),
		jeu: ({t}: {t: number}) => {const e = eliEtat(t); return <Acteur e={{...e, ouverts: true, expr: [[0, "neutre"], [80.73, "choqueMuet"], [80.97, "mepris"]]}} />;}};
})();
const PLAN44: Plan = {
	n: "44", t: 81.23, lieu: "mvCercle", ecl: ecl(65, 3), rayon: 4, cam: {de: [3.4, 4.0, 4.6], vers: [NX, 3.05, 0.1], fov: 39, av: 0.05, penche: 0}, sujet: () => [NX, 3, 0.2], lp: () => ({exalte: 0.5}),
	jeu: ({t}) => <><Acteur e={naoEtat(t)} /><Acteur e={eliEtat(t)} /></>,
};
// ================================================================ 47 : les gradins rient
const AR = 128, rang = (k: number, d: number): V3 => {const r = 22.6 + k * G.pas + 0.1, a = rad(AR) + d / r; return pol(a, r, G.y0 + k * G.haut);};
const RIEURS: [number, number][] = [[1, -2.5], [1, 0.1], [1, 2.6], [2, -3.7], [2, -1.3], [2, 1.2], [2, 3.8], [3, -2.4], [3, 0.2], [3, 2.7]];
const TN47 = RIEURS.map((_, i) => visageNet(fouleMV([4, 9, 14, 2, 7, 16, 1, 12, 19, 6][i]), i));
const R0 = rang(2, 0);
// rire franc : buste qui se renverse un peu, visage gardé vers la piste, épaules qui sautent, un sur trois pointe du doigt
const rieur = (t: number, i: number): Angles4 => {
	const a = rireVif(t + i * 0.13, i * 1.7 + 0.3, {manière: (["ventre", "pointe", "ventre"] as const)[i % 3]}), c = a.cou ?? [0, 0, 0], tl = a.taille ?? [0, 0, 0];
	return {...a, cou: [-9 - 4 * Math.abs(S(t * 13 + i)), c[1] ?? 0, 9 * S(t * 4 + i * 2)], taille: [(tl[0] ?? 0) * 0.4 - 4, 0, tl[2] ?? 0]} as Angles4;
};
const PLAN47: Plan = {
	n: "47", t: 84.08, lieu: "mvCercle", ecl: ecl(AR + 180 - 10, 3, 38), rayon: 7,
	cam: {de: pol(rad(AR), 6.5, R0[1] + 3.5), vers: [R0[0], R0[1] + 3.2, R0[2]], fov: 25, av: 0.05}, sujet: () => [R0[0], R0[1] + 3, R0[2]],
	lp: () => ({exalte: 1, trou: {p: R0, r: 5.4}}),
	jeu: ({t}) => (<>{RIEURS.map(([k, d], i) => (
		<Pj key={i} nom={"R" + i} tn={TN47[i]} t={t} p={[rang(k, d)[0], rang(k, d)[1] + 0.28 * Math.abs(S(t * 13 + i * 1.3)), rang(k, d)[2]]} lacet={AR + 180 - d * 3} a={rieur(t, i)} vif={1.4} parties={["taille", "epaules"]}
			sq={1 + 0.06 * Math.abs(S(t * 14 + i * 2))} expr="gene" ouverts />
	))}</>),
};

const PLACES: [number, number, number][] = [[-2.5, 0, 1], [2.6, 0, 2], [-1.55, 1, 3], [1.75, 1, 4], [-3.8, 1, 5], [4.0, 1, 6]];
const PLAN46: Plan = {
	n: "46", t: T0, lieu: "mvCercle", ecl: E46, rayon: 4,
	cam: {de: [PC[0] + D * S(rad(AZ)), PC[1] + 3.9, PC[2] + D * C(rad(AZ))], vers: [PC[0], PC[1] + 4.3, PC[2]], fov: 33, av: 0.05, zooms: [T_CRI, T_RIRE + 0.02], chocs: [T_CRI]},
	sujet: () => [PC[0], PC[1] + 4.3, PC[2]],
	lp: () => ({exalte: 0.55, trou: {p: PC, r: 3.4}}),
	jeu: ({t}) => {
		const rire = k01(t, T_RIRE, T_RIRE + 0.08), sec = Math.abs(S((t - T_RIRE) * 17));
		// sursaut : écrasé, puis il jaillit vers le haut et se tasse
		const sq = 1 - 0.09 * (1 - lis(k01(t, T0, T_CRI))) + rebondSq(t, T_CRI, 0.15, 3.4, 7) + rebondSq(t, T_TROIS, 0.07, 4, 8) + rebondSq(t, T_RIRE, -0.1, 4, 8) + rire * (0.05 * sec - 0.02);
		const bond = 0.5 * Math.max(0, S(Math.PI * k01(t, T_CRI, T_CRI + 0.26))) + rire * 0.14 * sec;
		return (<>
			<Pj nom="Costaud" tn={COSTAUD} t={t} p={[PC[0], PC[1] + bond, PC[2]]} lacet={FACE + 12} regard={[0, 0]} a={poseCostaud(t)} parle={t > T_CRI && t < T_RIRE && en("homme", t) < 0.25 ? 0.3 : en("homme", t) > 0.55 ? 0.9 : 0} ouverts={t < T_RIRE} sq={sq} vif={1.7} ampl={0.5} parties={["cou", "jambeD", "jambeG", "taille", "epaules"]} humeur="joyeux"
				expr={[[0, "cri"], [T_RIRE, "rire"]]} />
			{PLACES.map(([d, k, g]) => (
				<Pj key={g} nom={"V" + g} tn={VOISINS[g - 1]} t={t} p={voisin(d, k)} lacet={FACE - d * 2} a={poseVoisin(t, g)} vif={1.5} parties={["cou", "taille", "epaules"]}
					sq={1 + rebondSq(t, T_CRI + 0.14, 0.07) + (t > T_RIRE ? 0.04 * Math.abs(S(t * 15 + g)) : 0.025 * S(t * 11 + g * 2))} expr={[[0, g % 2 ? "sourire" : "neutre"], [T_CRI + 0.15, g % 2 ? "joie" : "surpris"], [T_RIRE + 0.05, "rire"]]} ouvre={t > T_RIRE ? 0.3 * Math.abs(S(t * 13 + g)) : 0} />
			))}
		</>);
	},
};
const VOISINS = [1, 2, 7, 4, 9, 6].map((g) => fouleMV(g));

// ================================================================ plan 45 : « Le frère sans pouvoir ? » il pointe la piste
const AZ45 = FACE + 46;
const pointe = (t: number): Angles4 => cles(t, [
	{u: -99, a: (y) => ({brasD: [20, 20, 70, 20, 10], brasG: [20, 26, 96, 60, 10], jambeD: [-6, 10, 0, 8], jambeG: [6, 4, 0, 8], taille: [4, 0, 5 * S(y * 5)], cou: [4, -14, 8 * S(y * 3)]})},
	{u: 82.3, c: "ressort", f: 3.6, z: 0.38, a: (y) => ({brasD: [82, 8, 4 + 4 * S(y * 9), 0, 0], brasG: [20, 30, 100, 60, 10], jambeD: [-22, 18, 0, 8], jambeG: [14, 6, 0, 8], taille: [8, 0, -4], cou: [4, 18, -6]})},
	// il se tourne vers ses voisins, sourcils leves
	{u: 82.64, c: "ressort", f: 3.2, z: 0.4, a: {brasD: [78, 10, 8, 0, 0], brasG: [34, 40, 70, -40, 0], jambeD: [-14, 14, 0, 8], jambeG: [8, 6, 0, 8], taille: [0, 0, 7], cou: [-8, -20, 10]}},
]);
const PLAN45: Plan = {
	n: "45", t: 82.20, lieu: "mvCercle", ecl: {...ECL_MV.cercleSol(AZ45 + 14, 34), flouFond: 5}, rayon: 4,
	cam: {de: [PC[0] + 15 * S(rad(AZ45)), PC[1] + 7.2, PC[2] + 15 * C(rad(AZ45))], vers: [PC[0], PC[1] + 3.9, PC[2]], fov: 36, av: 0.06, zooms: [82.62]},
	sujet: () => [PC[0], PC[1] + 4.0, PC[2]],
	lp: () => ({exalte: 0.35, trou: {p: PC, r: 5}}),
	jeu: ({t}) => (<>
		<Pj nom="Costaud" tn={COSTAUD} t={t} p={PC} lacet={FACE - 6} a={pointe(t)} parle={en("homme", t)} sq={1 + rebondSq(t, 82.3, 0.09)} vif={1.7} ampl={0.5} parties={["cou", "taille", "epaules"]} expr={[[0, "surpris"], [82.66, "moqueur"]]} />
		{PLACES.filter(([, k]) => k === 0).map(([d, k, g]) => (
			<Pj key={g} nom={"V" + g} tn={VOISINS[g - 1]} t={t} p={voisin(Math.sign(d) * 4.3, k)} lacet={FACE - d * 2} a={poseVoisin(t, g)} vif={1.5} parties={["cou", "taille", "epaules"]} sq={1 + 0.025 * S(t * 11 + g * 2)} expr={g % 2 ? "sourire" : "neutre"} />
		))}
	</>),
};

export const PLANS_TIRAGE: Plan[] = [PLAN41, PLAN42A, PLAN42B, PLAN43, PLAN44, PLAN45, PLAN46, PLAN47];
