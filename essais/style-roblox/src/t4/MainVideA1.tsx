// « La main vide » (a54), lot A : ouverture au Cercle (plans 1 à 8c).
import React from "react";
import type {Angles4} from "./Perso4";
import {cles, lancerAir, tombeGenoux} from "./Anim4";
import {poser} from "./Poses4";
import type {V3} from "./Decor4";
import {Anneau5, Etincelles5, Foudre5, Glace5, HaloFX, LumFX} from "./FX5";
import {BouleFeuDV} from "./FXDeuxiemeVie";
import {Nuage as Poussiere5} from "./MainVideAFx";
import {ECL_MV} from "./LieuxMainVide";
import {VAINCU, VAINQUEUR, adoMV} from "./TroupeMainVide";
import {C, P, Plan, Pj, S, cl, k01, lis, rebondSq} from "./MainVideBase";
import {Flash, GENRES, Pouvoir, cadre, mainDe, teteDe} from "./MainVideAOutils";

const CUN: P = {...ECL_MV.cercleContre, flouFond: 0};
const jour = (az: number, flou: number): P => ({...ECL_MV.cercleSol(az + 20, 40), flouFond: flou});
const vivant = (t: number, g: number, a: Angles4): Angles4 => ({...a, cou: [(a.cou?.[0] ?? 0) + 3 * S(t * 5 + g), (a.cou?.[1] ?? 0) + 5 * S(t * 3.1 + g), (a.cou?.[2] ?? 0) + 7 * S(t * 3.7 + g)]});

// ---------------------------------------------------------------- 1 : contre-plongée symétrique (même axe que le plan 41)
const PLAN1: Plan = {
	n: "1", t: 0, lieu: "mvCercle", ecl: CUN, rayon: 14, lp: () => ({foule: false, plaques: false}),
	cam: {de: [0, 1.5, 0], vers: [0, 9.89, -5.45], fov: 85, av: 0.02, orbite: {el: 57, az0: Math.PI - 0.07, w: 0.12}},
	sujet: () => [0, 12, -30],
};

// ---------------------------------------------------------------- 2 : il frappe, le vaincu tombe à genoux
const T_HIT2 = 1.47;
const V2 = (t: number) => ({nom: "Vainqueur", tn: VAINQUEUR, t, p: [-2.1 + 0.6 * lis(k01(t, 1.32, T_HIT2)), 0, 0] as V3, lacet: 66, a: poser(cles(t, [
	{u: -99, a: {brasD: [40, 16, 100, 20, 0], brasG: [50, 10, 100], jambeD: [8, 30, 0, 8], jambeG: [-20, 34, 0, 8], taille: [4, 0, -18], cou: [-4, 8, -4]}},
	{u: 1.3, d: 0.14, c: "sortie", a: {brasD: [96, -4, 6], brasG: [10, 30, 100], jambeD: [28, 18, 0, 8], jambeG: [-44, 44, 0, 8], taille: [14, 0, 24], racine: [0, 14, 0], cou: [-10, -10, 4]}},
	{u: T_HIT2 + 0.14, c: "ressort", f: 2.6, z: 0.4, a: {brasD: [30, 14, 60], brasG: [16, 14, 40], jambeD: [8, 8, 0, 8], jambeG: [-10, 14, 0, 8], taille: [-4, 0, 6], cou: [10, -6, 8]}},
]))});
const D2 = (t: number) => ({nom: "Vaincu", tn: VAINCU, t, p: [1.3 + 0.55 * lis(k01(t, T_HIT2, T_HIT2 + 0.2)), 0, 0] as V3, lacet: -66,
	a: poser(t < T_HIT2 ? {brasD: [20, 24, 56], brasG: [24, 24, 60], jambeD: [-16, 24, 0, 8], jambeG: [14, 16, 0, 8], taille: [6, 0, 8], cou: [-4, 0, 6]} : tombeGenoux(t - T_HIT2))});
const PLAN2: Plan = {
	n: "2", t: 1.2, lieu: "mvCercle", ecl: jour(30, 3), rayon: 4, lp: () => ({plaques: false, exalte: 0.6}),
	cam: cadre([0, 2.3, 0], 10.6, {az: 30, el: 5, fov: 36, fy: 0.5, av: 0.07, chocs: [T_HIT2]}), sujet: () => [0, 3, 0],
	jeu: ({t}) => (<>
		<Pj {...V2(t)} expr={[[0, "rage"], [T_HIT2 + 0.2, "determine"]]} />
		<Pj {...D2(t)} expr={[[0, "determine"], [T_HIT2, "douleur"]]} sq={1 + rebondSq(t, T_HIT2, -0.14)} />
		<Anneau5 p={[0.4, 2.3, 0.4]} age={t - T_HIT2} rayon={2.2} dur={0.3} vertical />
		<Etincelles5 p={[0.4, 2.3, 0.4]} age={t - T_HIT2} n={18} vitesse={9} dur={0.45} />
		<Poussiere5 p={[1.6, 0, 0]} age={t - T_HIT2 - 0.22} n={9} rayon={2.6} dur={1} taille={0.32} />
		<Flash age={t - T_HIT2} />
	</>),
};

// ---------------------------------------------------------------- 3 : la lumière bleue passe de la poitrine à la main
const V3P = (t: number) => ({nom: "Vainqueur", tn: VAINQUEUR, t, p: [X3, 0, 0] as V3, lacet: 90, a: poser(cles(t, [
	{u: -99, a: {brasD: [30, 14, 60], brasG: [16, 14, 40], taille: [-4, 0, 6], jambeD: [8, 8, 0, 8], jambeG: [-10, 14, 0, 8], cou: [14, -6, 8]}},
	{u: 2.03, c: "ressort", f: 2.8, z: 0.4, a: {brasD: [74, 2, 2], brasG: [10, 22, 60], taille: [10, 0, 14], jambeD: [20, 18, 0, 8], jambeG: [-28, 30, 0, 8], cou: [14, -8, -6]}},
	{u: 3.15, c: "ressort", f: 2.4, z: 0.4, a: {brasD: [70, 2, 6], brasG: [6, 16, 30], taille: [-8, 0, -6], jambeD: [8, 10, 0, 8], jambeG: [-12, 14, 0, 8], cou: [16, -12, 9]}},
]))});
const D3 = (t: number) => ({nom: "Vaincu", tn: VAINCU, t, p: [1.95, 0, 0] as V3, lacet: -90,
	a: poser(vivant(t, 2, cles(t, [{u: -99, a: tombeGenoux(3)}, {u: 2.31, c: "ressort", f: 3, z: 0.4, a: {...tombeGenoux(3), taille: [-14, 0, 0], cou: [-22, 0, 0], brasD: [-20, 30, 10], brasG: [-20, 30, 10]}},
		{u: 3.3, c: "ressort", f: 2, z: 0.45, a: tombeGenoux(3)}])))});
const T_ORB = 2.2, T_PRIS = 3.15;
const POIT3: V3 = [1.25, 1.95, 0.25];
const X3 = -1.75;
const PLAN3: Plan = {
	n: "3", t: 2.03, lieu: "mvCercle", ecl: jour(-4, 5), rayon: 4, lp: () => ({plaques: false}),
	cam: cadre([0.15, 2.55, 0], 10, {az: 0, el: 4, fov: 34, fy: 0.46, av: 0.04, zooms: [2.31]}), sujet: () => [0, 2.8, 0],
	jeu: ({t}) => {
		const main = mainDe(V3P(t), -1), de: V3 = POIT3;
		const pos = (u: number): V3 => {const k = lis(cl(u)); return [de[0] + (main[0] - de[0]) * k, de[1] + (main[1] - de[1]) * k + 0.08 * 4 * k * (1 - k), de[2] + (main[2] - de[2]) * k + 0.06 * S(k * 9)];};
		const u = k01(t, T_ORB, T_PRIS), nais = k01(t, 2.08, T_ORB), o = pos(u);
		return (<>
			<Pj {...V3P(t)} expr={[[0, "determine"], [T_PRIS, "malice"]]} />
			<Pj {...D3(t)} expr={[[0, "douleur"], [2.6, "choque"], [3.4, "vide"]]} />
			{t > 2.08 && <>
				<HaloFX p={o} c="#3ab8ff" s={(0.75 + 0.15 * S(t * 30)) * nais} o={0.9} />
				<HaloFX p={o} c="#e8fbff" s={0.3 * nais} o={1} />
				<LumFX p={[o[0], o[1], o[2] + 0.5]} c="#50b8ff" i={26 * nais} portee={9} />
				{Array.from({length: 14}, (_, i) => {const v = u - (i + 1) * 0.035; return v > 0 && u < 1 ? <HaloFX key={i} p={pos(v)} c="#3aa0ff" s={0.42 * (1 - i / 15)} o={0.7 * (1 - i / 15)} /> : null;})}
			</>}
			<Anneau5 p={main} age={t - T_PRIS} rayon={1.5} dur={0.35} c="#9fe4ff" vertical />
			<Etincelles5 p={main} age={t - T_PRIS} n={16} vitesse={6} dur={0.5} c="#8fd8ff" />
		</>);
	},
};

// ---------------------------------------------------------------- 4 : il regarde sa main, la dernière étincelle meurt
const D4 = (t: number) => ({nom: "Vaincu", tn: VAINCU, t, p: [0, 0, 0] as V3, lacet: 10, a: poser(vivant(t * 0.8, 1, cles(t, [
	{u: -99, a: tombeGenoux(3)},
	{u: 4.0, c: "ressort", f: 1.9, z: 0.5, a: {...tombeGenoux(3), brasG: [46, 30, 66, 0, 0], brasD: [6, 16, 16], taille: [8, 0, 0], cou: [18, 20, 6]}},
	{u: 4.95, c: "ressort", f: 2, z: 0.4, a: {...tombeGenoux(3), brasG: [40, 30, 60, 0, 0], brasD: [6, 16, 16], taille: [12, 0, 0], cou: [24, 18, -8]}},
])))});
const PLAN4: Plan = {
	n: "4", t: 3.96, lieu: "mvCercle", ecl: jour(32, 5), rayon: 3, lp: () => ({plaques: false}),
	cam: cadre([0.25, 2.45, 0], 5.8, {az: 28, el: 8, fov: 30, fy: 0.34, av: 0.045}), sujet: () => [0, 2.5, 0.2],
	jeu: ({t}) => {
		const m = mainDe(D4(t), 1), p: V3 = [m[0], m[1] + 0.3, m[2] + 0.15], vit = 1 - k01(t, 4.3, 5.35), sc = 0.6 + 0.4 * Math.abs(S(t * 19) * S(t * 7.3));
		return (<>
			<Pj {...D4(t)} expr={[[0, "vide"], [4.5, "triste"], [5.3, "malheureux"]]} />
			{vit > 0 && <><HaloFX p={p} c="#3ab8ff" s={0.2 * vit * sc} o={0.9} /><HaloFX p={p} c="#f0fcff" s={0.13 * vit * sc} o={1} /><LumFX p={[p[0], p[1] + 0.3, p[2] + 1.1]} c="#50b8ff" i={0.7 * vit * sc} portee={4} /></>}
			<Etincelles5 p={p} age={t - 5.3} n={9} vitesse={2.4} dur={0.6} c="#8fd8ff" />
		</>);
	},
};

// ---------------------------------------------------------------- 5 : TGP n° 1, le reflet s'éteint, une larme
const D5 = (t: number) => ({nom: "Vaincu", tn: VAINCU, t, p: [0, 0, 0] as V3, lacet: 0, vif: 0.5, a: poser({...tombeGenoux(3), taille: [4, 0, 0], cou: [2 + 3 * k01(t, 6.4, 7.6), 3 * S(t * 1.9), 5 * S(t * 1.4)]})});
const TETE5 = teteDe(D5(6.6), 0, -0.07, 0.6);
const PLAN5: Plan = {
	n: "5", t: 5.7, lieu: "mvCercle", ecl: jour(0, 5), rayon: 1.5, lp: () => ({plaques: false}),
	cam: cadre(TETE5, 1.75, {az: 0, fov: 20, fy: 0.44, av: 0.03}), sujet: () => TETE5,
	jeu: ({t}) => {
		const r = 1 - k01(t, 5.9, 6.9), vac = 0.75 + 0.25 * S(t * 23) * S(t * 8), u = k01(t, 6.55, 7.6);
		const larme = teteDe(D5(t), 0.27, -0.17 - 0.26 * u * u, 0.64);
		return (<>
			<Pj {...D5(t)} expr="triste" regard={[0, -0.15 * k01(t, 6.6, 7.4)]} />
			{r > 0 && [-0.22, 0.3].map((x, i) => <HaloFX key={i} p={teteDe(D5(t), x, -0.05, 0.68)} c="#48c0ff" s={0.13 * r * vac + 0.02} o={r} />)}
			<LumFX p={teteDe(D5(t), 0, -0.3, 1.6)} c="#50b8ff" i={0.9 * r * vac} portee={4} />
			{t > 6.55 && <group position={larme} scale={[0.04 * Math.min(1, u * 6), 0.065 * Math.min(1, u * 6), 0.035]}>
				<mesh><sphereGeometry args={[1, 14, 10]} /><meshStandardMaterial color="#cfeeff" emissive="#8fd0ff" emissiveIntensity={0.6} roughness={0.1} /></mesh>
			</group>}
		</>);
	},
};

// ---------------------------------------------------------------- 6 : travelling le long du rang des quinze ans
const X6 = (i: number) => -9 + 2.55 * i;
const MONTRE: Angles4 = {brasD: [34, 22, 78, -10, 0], brasG: [6, 10, 14], jambeD: [2, 4, 0, 6], jambeG: [-4, 6, 0, 6], cou: [6, 0, 0]};
const A6 = (t: number, i: number) => {const g = i % 2 ? 1 : -1, b = S(t * 6.5 + i * 1.9); return {nom: `Rang${i}`, tn: adoMV(i), t, p: [X6(i), 0.09 * Math.abs(S(t * 5 + i)), -8] as V3, lacet: 8 - 4 * (i % 3),
	a: poser({...MONTRE, brasD: [34 + 7 * b, 22, 78 - 8 * b, -10, 0], taille: [3, 4 * S(t * 3 + i), 4 * b], cou: [8 + 4 * b, g * 6 * S(t * 2.3 + i), g * 10 * S(t * 3.3 + i)]})};};
const PLAN6: Plan = {
	n: "6", t: 7.74, lieu: "mvCercle", ecl: jour(24, 3), rayon: 8, lp: () => ({plaques: false, exalte: 0.3}),
	cam: {...cadre([-5.2, 3.5, -8], 8.2, {az: 24, el: 5, fov: 36, fy: 0.42, av: 0, zooms: [9.13]}), suit: (t) => [9.4 * k01(t, 7.74, 9.61), 0, 0]},
	sujet: (t) => [-5.2 + 9.4 * k01(t, 7.74, 9.61), 3.2, -8],
	jeu: ({t}) => (<>
		{Array.from({length: 9}, (_, i) => {const r = A6(t, i), m = mainDe(r, -1); return (<React.Fragment key={i}>
			<Pj {...r} expr={[[0, i % 3 ? "sourire" : "determine"], [9.0 + i * 0.05, "joie"]]} />
			<Pouvoir p={[m[0], m[1] + 0.48, m[2] + 0.1]} g={GENRES[i % 7]} age={t - 7.0} t={t} seed={i} />
		</React.Fragment>);})}
	</>),
};

// ---------------------------------------------------------------- 7 : le rang entre sur la piste, la foule se lève
const A7 = (t: number, i: number) => {
	const ph = t * 9 + i * 1.7, pas = S(ph), x = -7 + 2 * i, z = -8 + (i % 3) * 2.4 + 3.4 * (t - 9.61);
	return {nom: `Entree${i}`, tn: adoMV(i), t, p: [x, 0.24 * Math.abs(pas), z] as V3, lacet: 0,
		a: poser({jambeD: [32 * pas, 26 * Math.max(0, -pas)], jambeG: [-32 * pas, 26 * Math.max(0, pas)], brasD: [-30 * pas, 12, 24], brasG: [30 * pas, 12, 24], taille: [6, 0, 6 * pas], cou: [-6, 12 * S(t * 3 + i), 7 * pas]})};
};
const PLAN7: Plan = {
	n: "7", t: 9.61, lieu: "mvCercle", ecl: jour(0, 0), rayon: 12, lp: (t) => ({plaques: false, sansTorchesEntree: true, exalte: cl(0.3 + (t - 9.61) * 1.2), vague: lis(k01(t, 9.8, 10.5))}),
	cam: {de: [0, 17.5, 19.5], vers: [0, 6.5, -14], fov: 52, av: 0.06}, sujet: () => [0, 2.5, -3],
	jeu: ({t}) => (<>{Array.from({length: 8}, (_, i) => <Pj key={i} {...A7(t, i)} expr={i % 3 ? "determine" : "sourire"} parties={["cou", "taille", "epaules"]} />)}</>),
};

// ---------------------------------------------------------------- 8a : feu contre glace
const F8 = (t: number) => ({nom: "Feu8", tn: adoMV(3), t, p: [-2.6, 0, 0.6] as V3, lacet: 68, a: poser(cles(t, [
	{u: -99, a: {brasD: [20, 40, 100], brasG: [50, 10, 90], jambeD: [20, 30, 0, 10], jambeG: [-30, 40, 0, 10], taille: [-6, 0, -24], cou: [-4, 16, 0]}},
	{u: 10.9, d: 0.12, c: "sortie", a: {brasD: [94, -6, 6], brasG: [20, 30, 80], jambeD: [28, 16, 0, 10], jambeG: [-44, 44, 0, 10], taille: [12, 0, 22], racine: [0, 10, 0], cou: [-10, -12, 8]}},
]))});
const G8 = (t: number) => ({nom: "Glace8", tn: adoMV(6), t, p: [2.6, 0, -0.6] as V3, lacet: -68, a: poser(cles(t, [
	{u: -99, a: {brasD: [120, 30, 60], brasG: [120, 30, 60], jambeD: [8, 30, 0, 10], jambeG: [-14, 34, 0, 10], taille: [-12, 0, 0], cou: [-8, 0, -6]}},
	{u: 11.05, c: "ressort", f: 3.4, z: 0.38, a: {brasD: [66, 8, 4], brasG: [66, 8, 4], jambeD: [30, 40, 0, 10], jambeG: [-40, 60, 0, 10], taille: [24, 0, 0], racine: [0, 8, 0], cou: [-22, 0, 6]}},
]))});
const PLAN8A: Plan = {
	n: "8a", t: 10.83, lieu: "mvCercle", ecl: jour(34, 3), rayon: 6, lp: () => ({plaques: false, exalte: 0.8}),
	cam: cadre([0, 2.6, 0], 13.6, {az: 34, el: 26, fov: 40, fy: 0.46, av: 0.09, chocs: [11.3]}), sujet: () => [0, 3, 0],
	jeu: ({t}) => {
		const m = mainDe(F8(t), -1), mid: V3 = [0.2, 2.7, 0];
		return (<>
			<Pj {...F8(t)} expr="rage" />
			<Pj {...G8(t)} expr={[[0, "determine"], [11.2, "rage"]]} />
			<BouleFeuDV de={m} vers={mid} age={t - 10.93} vitesse={8} s={1.3} lumiere={50} />
			<group position={[1.3, 0, -0.3]}><Glace5 p={[0, 0, 0]} age={t - 11.08} dur={3} n={14} taille={2.8} plaque={3} lumiere={40} /></group>
			<Anneau5 p={mid} age={t - 11.3} rayon={3} dur={0.35} vertical />
			<Etincelles5 p={mid} age={t - 11.3} n={26} vitesse={10} dur={0.6} />
		</>);
	},
};
// ---------------------------------------------------------------- 8b : un ado projeté par la foudre
const B8 = (t: number) => {
	const u = k01(t, 11.64, 12.35), x = -0.3 + 2.0 * u;
	return {nom: "Projete8", tn: adoMV(1), t, p: [x, 2.6 * 4 * u * (1 - u) * 0.6 + 0.5 * u, 0] as V3, lacet: 8, a: cles(t, [
		{u: -99, a: {brasD: [60, 10, 90], brasG: [60, 10, 90], jambeD: [-14, 20, 0, 8], jambeG: [10, 14, 0, 8], cou: [-4, 0, 0]}},
		{u: 11.62, d: 0.1, c: "sortie", a: {brasD: [130, 70, 20], brasG: [150, 50, 30], jambeD: [-70, 40, 0, 22], jambeG: [-30, 70, 0, 18], taille: [-18, 8, 0], racine: [0, -20, 40], cou: [-16, 0, 16]}},
		{u: 11.95, d: 0.35, c: "doux", a: {brasD: [110, 80, 40], brasG: [100, 80, 30], jambeD: [-84, 80, 0, 18], jambeG: [-60, 30, 0, 22], racine: [0, -34, 68], cou: [10, 0, -12]}},
	])};
};
const PLAN8B: Plan = {
	n: "8b", t: 11.55, lieu: "mvCercle", ecl: jour(-20, 3), rayon: 4, lp: () => ({plaques: false, exalte: 0.9}),
	cam: cadre([0.2, 2.9, 0], 10.8, {az: -20, el: 3, fov: 40, fy: 0.45, av: 0.1, chocs: [11.62]}), sujet: (t) => {const p = B8(t).p; return [p[0], p[1] + 3, p[2]];},
	jeu: ({t}) => (<>
		<Pj {...B8(t)} expr={[[0, "determine"], [11.62, "horreur"]]} parties={["cou", "epaules"]} />
		<Foudre5 p={[-0.9, 0, 0]} age={t - 11.58} dur={1.2} h={18} lumiere={28} />
		<Poussiere5 p={[-0.9, 0, 0]} age={t - 11.63} n={10} rayon={3.5} dur={1} taille={0.45} />
	</>),
};
// ---------------------------------------------------------------- 8c : le vainqueur lève le poing
const W8 = (t: number) => ({nom: "Vainqueur", tn: VAINQUEUR, t, p: [0, 0, 0] as V3, lacet: 4, a: poser(cles(t, [
	{u: -99, a: {brasD: [30, 20, 100], brasG: [20, 16, 40], jambeD: [-14, 30, 0, 10], jambeG: [-10, 24, 0, 10], taille: [14, 0, 0], cou: [12, 0, 0]}},
	{u: 12.36, c: "ressort", f: 3, z: 0.34, a: {brasD: [168, 22, 6], brasG: [16, 36, 80], jambeD: [-6, 8, 0, 12], jambeG: [4, 4, 0, 12], taille: [-10, 0, 8], cou: [-12, 6, -8]}},
	{u: 12.72, c: "ressort", f: 3.4, z: 0.36, a: {brasD: [150, 30, 50], brasG: [20, 30, 90], taille: [-4, 0, -6], cou: [-6, -6, 10]}},
	{u: 12.88, c: "ressort", f: 3.4, z: 0.36, a: {brasD: [170, 20, 4], brasG: [16, 40, 80], taille: [-12, 0, 8], cou: [-14, 6, -8]}},
]))});
const PLAN8C: Plan = {
	n: "8c", t: 12.3, lieu: "mvCercle", ecl: jour(6, 3), rayon: 4, lp: () => ({plaques: false, exalte: 1, vague: 0.7}),
	cam: cadre([0, 3.5, 0], 8.4, {az: 6, el: -9, fov: 40, fy: 0.4, av: 0.07}), sujet: () => [0, 3.6, 0],
	jeu: ({t}) => (<>
		<Pj {...W8(t)} expr={[[0, "determine"], [12.38, "rage"], [12.8, "joie"]]} sq={1 + rebondSq(t, 12.36, 0.08) + rebondSq(t, 12.86, 0.05)} />
		<Etincelles5 p={mainDe(W8(t), -1)} age={t - 12.45} n={20} vitesse={5} dur={0.6} c="#bfe8ff" />
	</>),
};
void C; void lancerAir;

export const PLANS_A1: Plan[] = [PLAN1, PLAN2, PLAN3, PLAN4, PLAN5, PLAN6, PLAN7, PLAN8A, PLAN8B, PLAN8C];
