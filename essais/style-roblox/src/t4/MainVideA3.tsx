// « La main vide » (a54), lot A : présentation de Nao au Cercle, de jour (plans 17 à 22).
import React from "react";
import type {Angles4} from "./Perso4";
import {cles} from "./Anim4";
import {poser} from "./Poses4";
import type {V3} from "./Decor4";
import {Air5, Anneau5, Etincelles5, HaloFX, LumFX} from "./FX5";
import {Nuage as Poussiere5} from "./MainVideAFx";
import {ECL_MV} from "./LieuxMainVide";
import {adoMV, naoBandage} from "./TroupeMainVide";
import {P, Plan, Pj, S, cl, k01, lis, rebondSq} from "./MainVideBase";
import {Arcs} from "./MainVideAFx";
import {Grains, cadre, mainDe} from "./MainVideAOutils";

const jour = (az: number, flou: number, el = 40): P => ({...ECL_MV.cercleSol(az + 18, el), flouFond: flou});
/** version moins exposée : les lueurs du bandage se lisent */
const sombre = (az: number, flou: number): P => ({...jour(az, flou, 34), etal: {expo: 0.86, balance: "#f4f2ff"} as P["etal"]});
const vivant = (t: number, g: number, a: Angles4, k = 1): Angles4 => ({...a,
	taille: [(a.taille?.[0] ?? 0) + 1.5 * k * S(t * 3.4 + g), (a.taille?.[1] ?? 0) + 3 * k * S(t * 2.2 + g), (a.taille?.[2] ?? 0) + 3 * k * S(t * 1.6 + g)],
	cou: [(a.cou?.[0] ?? 0) + 2 * k * S(t * 3.7 + g), (a.cou?.[1] ?? 0) + 3 * k * S(t * 1.8 + g), (a.cou?.[2] ?? 0) + 6 * k * S(t * 2.6 + g)]});
const nao = (t: number, lueurs = 1) => naoBandage({t, lueurs});

// ---------------------------------------------------------------- 17 : « Nao, lui, n'a jamais perdu. »
const A = (176.2 * Math.PI) / 180, PM: V3 = [Math.sin(A) * 17.65, 1.42, Math.cos(A) * 17.65];
const N17 = (t: number) => ({nom: "Nao", tn: nao(t), t, p: PM, lacet: 6, a: poser(vivant(t, 0, cles(t, [
	{u: -99, a: {brasD: [2, 20, 14], brasG: [4, 12, 12], jambeD: [2, 2, 0, 9], jambeG: [-6, 8, 0, 9], cou: [2, -24, -4], taille: [-3, 0, -6]}},
	{u: 28.45, c: "ressort", f: 2.2, z: 0.42, a: {brasD: [6, 26, 30], brasG: [-4, 36, 112, 70], jambeD: [2, 2, 0, 9], jambeG: [-6, 8, 0, 9], cou: [8, 4, 8], taille: [-4, 3, 4]}},
])))});
const PLAN17: Plan = {
	n: "17", t: 27.74, lieu: "mvCercle", ecl: jour(10, 3, 36), rayon: 3, lp: () => ({plaques: false, foule: false}),
	cam: {de: [-1.0, 1.9, -7.4], vers: [PM[0], 4.55, PM[2]], fov: 40, av: 0.045, zooms: [28.45]}, sujet: () => [PM[0], 5.3, PM[2]],
	jeu: ({t}) => <Pj {...N17(t)} expr={[[0, "calme"], [28.45, "neutre"], [29.15, "malice"]]} />,
};
// ---------------------------------------------------------------- 18 : « Quarante-sept combats. » (un geste, sans regarder)
const T18 = 30.16;
const N18 = (t: number) => ({nom: "Nao", tn: nao(t), t, p: [0.7, 0, 1.6] as V3, lacet: -14, a: poser(vivant(t, 1, cles(t, [
	{u: -99, a: {brasD: [20, 24, 60], brasG: [6, 10, 14], jambeD: [2, 2, 0, 8], jambeG: [-4, 6, 0, 8], cou: [2, 14, 0]}},
	{u: T18 - 0.08, d: 0.1, c: "sortie", a: {brasD: [48, 78, 8], brasG: [-10, 14, 30], jambeD: [2, 2, 0, 10], jambeG: [-6, 8, 0, 10], cou: [8, 30, -8], taille: [0, 0, 12]}},
	{u: 30.45, c: "ressort", f: 2.4, z: 0.42, a: {brasD: [10, 30, 30], brasG: [4, 10, 14], cou: [6, 16, 6], taille: [-2, 0, -4]}},
])))});
const O18 = (t: number) => {
	const u = k01(t, T18 + 0.04, 30.8), av = lis(k01(t, 29.92, T18));
	return {nom: "Adv18", tn: adoMV(4), t, p: [-3.0 + 0.9 * av - 0.7 * u, 1.9 * 4 * u * (1 - u), -2.6 + 1.0 * av - 3.2 * u] as V3, lacet: 30, a: cles(t, [
		{u: -99, a: {brasD: [110, 20, 70], brasG: [60, 10, 90], jambeD: [34, 30, 0, 6], jambeG: [-50, 40, 0, 6], racine: [0, 20, 0], cou: [-14, 0, 0]}},
		{u: T18 + 0.02, d: 0.1, c: "sortie", a: {brasD: [140, 60, 20], brasG: [130, 60, 20], jambeD: [-74, 40, 0, 16], jambeG: [-40, 20, 0, 16], racine: [0, -42, 8], cou: [-6, 0, -16]}},
		{u: 30.55, d: 0.25, c: "doux", a: {brasD: [110, 76, 30], brasG: [100, 80, 30], jambeD: [-100, 70, 0, 14], jambeG: [-80, 40, 0, 14], racine: [0, -70, -6], cou: [14, 0, 10]}},
	])};
};
const PLAN18: Plan = {
	n: "18", t: 29.92, lieu: "mvCercle", ecl: jour(2, 0), rayon: 5, lp: () => ({plaques: false, exalte: 0.7}),
	cam: cadre([-0.7, 3.3, -0.4], 10.4, {az: 2, el: 8, fov: 38, fy: 0.42, av: 0.07, chocs: [T18]}), sujet: () => [0.7, 4, 1.6],
	jeu: ({t}) => (<>
		<Pj {...N18(t)} expr={[[0, "calme"], [30.35, "neutre"]]} />
		<Pj {...O18(t)} parties={["cou", "epaules"]} expr={[[0, "rage"], [T18, "choque"]]} />
		<group position={[-2.6, 0, -2.4]} scale={0.4}><Air5 p={[0, 0, 0]} age={t - T18 + 0.03} dur={0.6} h={6} lumiere={10} /></group>
		<Grains p={[-1.6, 2.6, -0.6]} age={t - T18} c="#d8fff4" n={26} r={2.6} s={0.12} />
		<Anneau5 p={[-1.6, 2.6, -0.8]} age={t - T18} rayon={3} dur={0.35} c="#d8fff4" vertical />
		<Poussiere5 p={[-2.8, 0, -3.4]} age={t - T18} n={10} rayon={3.2} dur={1} taille={0.4} />
		<HaloFX p={mainDe(N18(t), -1)} c="#c8ffee" s={2.2 * cl(1 - (t - T18) * 3) * cl((t - T18 + 0.1) * 10)} o={0.8} />
	</>),
};
// ---------------------------------------------------------------- 19 : la caméra remonte le bras, 47 lueurs
const BRAS: Angles4 = {brasD: [6, 12, 22], brasG: [5, 9, 12], jambeD: [2, 2, 0, 8], jambeG: [-4, 6, 0, 8]};
const N19 = (t: number, expr = 0) => ({nom: "Nao", tn: nao(t), t, p: [0, 0, 0] as V3, lacet: 40, vif: 0.7, a: poser(vivant(t, 2, {...BRAS, cou: [6, -12, 0]}, 0.7 + expr))});
const HL = ["#ff8a1a", "#3ae0ff", "#b060ff", "#5aff5a", "#ff4a8a", "#ffe25a", "#3a8cff"];
const lueursBras = (t: number, k = 1) => {
	const a = mainDe(N19(t), -1);
	return Array.from({length: 7}, (_, i) => <HaloFX key={i} p={[a[0] + 0.12 * S(i * 2.3), a[1] + 0.18 + i * 0.24, a[2] + 0.55]} c={HL[i]} s={(0.34 + 0.2 * S(t * 4.5 + i * 2.1)) * k} o={0.55 * cl(0.6 + 0.6 * S(t * 3.3 + i * 1.7))} />);
};
const PLAN19: Plan = {
	n: "19", t: 30.84, lieu: "mvCercle", ecl: sombre(0, 5), rayon: 2, lp: () => ({plaques: false, foule: false}),
	cam: {de: [-0.75, 1.9, 6.1], vers: [-0.75, 2.1, 0.9], fov: 30, av: 0.03, suit: (t) => [0, 1.15 * lis(k01(t, 30.95, 33.2)), 0]},
	sujet: (t) => [-0.8, 2.2 + 1.1 * lis(k01(t, 30.95, 33.2)), 0.8],
	jeu: ({t}) => (<><Pj {...N19(t)} expr="calme" />{lueursBras(t)}</>),
};
// ---------------------------------------------------------------- 20a-c : le feu, la glace, la foudre
const macro = (n: string, t0: number, c: string, dy: number, az: number, roul: number, foudre?: boolean): Plan => {
	const m = mainDe(N19(t0 + 0.3), -1), cible: V3 = [m[0], m[1] + dy + 0.25, m[2] + 0.4];
	return {
		n, t: t0, lieu: "mvCercle", ecl: sombre(az, 5), rayon: 1.5, lp: () => ({plaques: false, foule: false}),
		cam: cadre(cible, 2.1, {az, el: 4, fov: 24, fy: 0.45, av: 0.09, penche: roul}), sujet: () => cible,
		jeu: ({t}) => {
			const k = cl((t - t0) / 0.1) * (1 + 0.25 * S((t - t0) * 30) * Math.exp(-(t - t0) * 4));
			const p: V3 = [cible[0] + 0.04 * S(t * 7), cible[1], cible[2] + 0.3];
			return (<>
				<Pj {...N19(t)} expr="calme" />
				{foudre ? <><HaloFX p={p} c="#6a10e0" s={0.6 * k} o={0.45} /><Arcs p={p} t={t} n={7} r={0.75 * k} /></> : <>
					<HaloFX p={p} c={c} s={(n === "20a" ? 1.6 : 1.25) * k} o={n === "20a" ? 1 : 0.85} />
					{n === "20a" ? <HaloFX p={[p[0], p[1], p[2] + 0.05]} c="#ff4a00" s={0.95 * k} o={1} /> : <HaloFX p={p} c="#ffffff" s={0.28 * k} o={0.9} />}
					<LumFX p={[p[0], p[1], p[2] + 0.5]} c={c} i={(n === "20a" ? 17 : 7) * k} portee={4} />
					<Grains p={p} age={t - t0 - 0.04} c={c} />
				</>}
			</>);
		},
	};
};
const PLAN20A = macro("20a", 33.42, "#ff5a00", 0.35, -14, -4);
const PLAN20B = macro("20b", 34.0, "#30dcff", 0.8, 22, 4);
const PLAN20C = macro("20c", 34.45, "#a850ff", 1.25, -2, -5, true);
// ---------------------------------------------------------------- 21 : il resserre le bandage, regard au loin
const N21 = (t: number) => {
	const tire = S(Math.PI * 2 * 1.5 * (t - 35.2)) * cl((t - 35.2) * 3) * cl((36.6 - t) * 3);
	return {nom: "Nao", tn: nao(t), t, p: [0, 0, 0] as V3, lacet: 6, a: poser(vivant(t, 3, cles(t, [
		{u: -99, a: {brasD: [20, 16, 50], brasG: [20, 10, 40], jambeD: [2, 2, 0, 8], jambeG: [-4, 6, 0, 8], cou: [14, -16, 0]}},
		{u: 35.15, c: "ressort", f: 2.2, z: 0.45, a: {brasD: [24 + 4 * tire, 14, 76], brasG: [42 + 9 * tire, -34 - 6 * tire, 74 + 10 * tire], jambeD: [2, 2, 0, 8], jambeG: [-4, 6, 0, 8], cou: [8, -12, 6], taille: [4, 0, -8 - 4 * tire]}},
		{u: 36.4, c: "ressort", f: 1.8, z: 0.5, a: {brasD: [20, 14, 60], brasG: [30, -20, 66], jambeD: [2, 2, 0, 8], jambeG: [-4, 6, 0, 8], cou: [-6, -34, -5], taille: [-3, 0, -8]}},
	])))};
};
const PLAN21: Plan = {
	n: "21", t: 35.09, lieu: "mvCercle", ecl: jour(-22, 3), rayon: 2.5, lp: () => ({plaques: false}),
	cam: cadre([-0.3, 3.6, 0], 5.2, {az: -22, el: 2, fov: 30, fy: 0.34, av: 0.04}), sujet: () => [0, 4, 0],
	jeu: ({t}) => <Pj {...N21(t)} expr={[[0, "neutre"], [36.4, "calme"]]} />,
};
// ---------------------------------------------------------------- 22 : insert, la lueur palpite, il serre le poing
const N22 = (t: number) => {
	const k = lis(k01(t, 38.0, 38.35)), tr = k * S(t * 47) * 2.2;
	return {nom: "Nao", tn: nao(t, 0.55 + 0.45 * cl(0.5 + 0.8 * S((t - 37.16) * 5.2))), t, p: [0, 0, 0] as V3, lacet: 30, vif: 0.6, a: poser({brasD: [8 + 20 * k + tr, 32 + 12 * k, 30 + 62 * k], brasG: [5, 9, 12], jambeD: [2, 2, 0, 8], jambeG: [-4, 6, 0, 8], cou: [8, -20 + 4 * S(t * 2), 4 * S(t * 2.6)], taille: [3 * k, 0, 6 * k]})};
};
const PLAN22: Plan = {
	n: "22", t: 37.16, lieu: "mvCercle", ecl: sombre(24, 5), rayon: 2, lp: () => ({plaques: false, foule: false}),
	cam: cadre([-1.0, 2.9, 0.4], 4.4, {az: 8, el: 4, fov: 28, fy: 0.46, av: 0.05, chocs: [38.2]}), sujet: () => [-0.9, 2.4, 0.6],
	jeu: ({t}) => {
		const m = mainDe(N22(t), -1), pul = cl(0.5 + 0.8 * S((t - 37.16) * 5.2));
		return (<>
			<Pj {...N22(t)} expr="calme" />
			<HaloFX p={[m[0], m[1] + 0.6, m[2] + 0.55]} c="#ff9a30" s={0.5 + 0.7 * pul} o={0.35 + 0.35 * pul} />
			<LumFX p={[m[0], m[1] + 0.5, m[2] + 0.9]} c="#c070ff" i={5 * pul} portee={4} />
			<Grains p={[m[0], m[1], m[2] + 0.5]} age={t - 38.2} c="#ffc060" n={20} r={1} s={0.06} />
		</>);
	},
};
void rebondSq;

export const PLANS_A3: Plan[] = [PLAN17, PLAN18, PLAN19, PLAN20A, PLAN20B, PLAN20C, PLAN21, PLAN22];
