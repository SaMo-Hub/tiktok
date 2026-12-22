// « La main vide » (a54), lot A : Eli dans la cour (plans 9 à 12) et la gamine (14 à 16).
import React from "react";
import type {Angles4, Tenue4} from "./Perso4";
import {cles} from "./Anim4";
import {poser} from "./Poses4";
import type {V3} from "./Decor4";
import {Nuage as Poussiere5} from "./MainVideAFx";
import {ECL_MV} from "./LieuxMainVide";
import {ELI, GAMINE, adoMV} from "./TroupeMainVide";
import {P, Plan, Pj, S, cl, k01, lis, rebondSq} from "./MainVideBase";
import {FaceMain, MainCube} from "./MainVideAMain";
import {Genre, Pouvoir, cadre, mainDe, teteDe} from "./MainVideAOutils";

const cour = (flou: number): P => ({...ECL_MV.cour, flouFond: flou});
const vivant = (t: number, g: number, a: Angles4, k = 1): Angles4 => ({...a,
	taille: [(a.taille?.[0] ?? 0) + 1.5 * k * S(t * 4 + g), (a.taille?.[1] ?? 0) + 4 * k * S(t * 2.6 + g), (a.taille?.[2] ?? 0) + 4 * k * S(t * 1.9 + g)],
	cou: [(a.cou?.[0] ?? 0) + 3 * k * S(t * 4.3 + g), (a.cou?.[1] ?? 0) + 4 * k * S(t * 2.1 + g), (a.cou?.[2] ?? 0) + 8 * k * S(t * 3.1 + g)]});
const REPOS: Angles4 = {brasD: [5, 8, 10], brasG: [5, 8, 10], jambeD: [1, 2, 0, 6], jambeG: [-2, 4, 0, 6]};

// ---------------------------------------------------------------- 9 : « Moi, c'est Eli. »
const E9 = (t: number) => ({nom: "Eli", tn: ELI, t, p: [0, 0, -6] as V3, lacet: 0, a: poser(vivant(t, 0, cles(t, [
	{u: -99, a: {...REPOS, cou: [8, -12, -8], taille: [5, 0, -8]}},
	{u: 13.27, c: "ressort", f: 2.6, z: 0.4, a: {...REPOS, brasD: [12, 34, 100, 60], cou: [-2, 4, 10], taille: [-4, 3, 4]}},
	{u: 14.0, c: "ressort", f: 2.4, z: 0.4, a: {...REPOS, brasD: [12, 34, 100, 60], cou: [5, 0, -9], taille: [3, -3, 0]}},
])))});
const PLAN9: Plan = {
	n: "9", t: 13.06, lieu: "mvCour", ecl: cour(5), rayon: 2,
	cam: cadre([0, 3.55, -6], 4.3, {az: 0, fov: 28, fy: 0.41, av: 0.035, zooms: [13.43]}), sujet: () => [0, 3.6, -6],
	jeu: ({t}) => <Pj {...E9(t)} expr={[[0, "neutre"], [13.43, "determine"], [14.05, "sourire"]]} sq={1 + rebondSq(t, 13.43, 0.07)} />,
};
// ---------------------------------------------------------------- 10a : il ouvre la main et la regarde
const E10 = (t: number) => ({nom: "Eli", tn: ELI, t, p: [0, 0, -6] as V3, lacet: -6, a: poser(vivant(t, 1, cles(t, [
	{u: -99, a: {...REPOS, cou: [0, 0, 6]}},
	{u: 14.95, c: "ressort", f: 2.2, z: 0.42, a: {...REPOS, brasG: [30, 16, 70, -20], brasD: [8, 12, 16], cou: [2, 8, -10], taille: [0, 0, -6]}},
	{u: 15.65, c: "ressort", f: 2.2, z: 0.42, a: {...REPOS, brasG: [34, 16, 66, -20], brasD: [8, 14, 16], cou: [18, 14, 6], taille: [8, 0, -10]}},
])))});
const PLAN10A: Plan = {
	n: "10a", t: 14.77, lieu: "mvCour", ecl: cour(5), rayon: 2.5,
	cam: cadre([0.25, 3.45, -6], 5.0, {az: 34, el: 11, fov: 30, fy: 0.37, av: 0.035}), sujet: () => [0, 3.4, -6],
	jeu: ({t}) => <Pj {...E10(t)} expr={[[0, "neutre"], [15.6, "triste"]]} />,
};
// ---------------------------------------------------------------- 10b : insert, la main ouverte et vide
const PLAN10B: Plan = {
	n: "10b", t: 16.3, lieu: "mvCour", ecl: cour(5), rayon: 2,
	cam: {de: [0, 7.2, 3.4], vers: [0, 3.0, -4], fov: 30, av: 0.035}, sujet: () => [0, 3.4, -3],
	jeu: ({t}) => {
		const k = lis(k01(t, 17.0, 17.95));
		return (<FaceMain p={[0.04 * S(t * 2.2), 3.35 + 0.05 * S(t * 3.1), -2.9]} r={[-0.42 + 0.05 * S(t * 2), 0.12 * S(t * 1.4), -0.1 + 0.04 * S(t * 2.6)]} s={0.86}>
			<MainCube curl={0.04 + 0.5 * k + 0.03 * S(t * 6) * (1 - k)} pouce={0.1 + 0.4 * k} />
		</FaceMain>);
	},
};
// ---------------------------------------------------------------- 11 : autour de lui les pouvoirs jaillissent, lui rien
const AUTOUR: [number, number, number, number, Genre, number, number][] = [
	// x, z, lacet, graine, pouvoir, instant, côté
	[-3.1, -9.6, 24, 3, "feu", 18.4, -1], [3.0, -9.2, -26, 6, "glace", 18.8, 1], [-1.5, -13.6, 12, 1, "foudre", 19.1, -1], [1.7, -13.2, -10, 4, "eau", 19.36, 1], [5.4, -13.5, -30, 7, "lumiere", 19.55, -1], [-5.4, -13.8, 34, 2, "plante", 19.7, 1],
];
const DEVANT: [number, number, number, number, Genre, number, number][] = [[-2.45, -4.8, 12, 5, "feu", 18.5, 1], [2.45, -4.8, -12, 8, "glace", 18.9, -1]];
const A11 = (t: number, e: (typeof AUTOUR)[number]) => {
	const [x, z, lacet, g, , tp, c] = e, bras = cles(t, [{u: -99, a: {...REPOS, cou: [2, 0, 0]}}, {u: tp - 0.16, c: "ressort", f: 3.2, z: 0.36, a: {...REPOS, [c < 0 ? "brasD" : "brasG"]: [84, 30, 76], cou: [-6, c * -10, c * 8], taille: [-5, 0, c * 8]}}]);
	return {nom: `Autour${g}`, tn: adoMV(g), t, p: [x, 0.07 * Math.abs(S(t * 5 + g)), z] as V3, lacet, a: poser(vivant(t, g, bras))};
};
const E11 = (t: number) => ({nom: "Eli", tn: ELI, t, p: [0, 0, -6] as V3, lacet: 0, a: poser(vivant(t, 2, cles(t, [
	{u: -99, a: {...REPOS, cou: [0, 0, 6]}},
	{u: 18.45, c: "ressort", f: 2.4, z: 0.42, a: {...REPOS, cou: [-2, -28, -6], taille: [0, 0, -12]}},
	{u: 18.95, c: "ressort", f: 2.4, z: 0.42, a: {...REPOS, cou: [-2, 30, 8], taille: [0, 0, 12]}},
	{u: 19.36, c: "ressort", f: 2.2, z: 0.45, a: {...REPOS, brasD: [2, 4, 4], brasG: [2, 4, 4], cou: [18, 0, 8], taille: [8, 0, 0]}},
])))});
const PLAN11: Plan = {
	n: "11", t: 18.15, lieu: "mvCour", ecl: cour(0), rayon: 6,
	cam: cadre([0, 3.3, -7], 10.8, {az: 0, el: 9, fov: 36, fy: 0.42, av: 0.045, zooms: [19.36]}), sujet: () => [0, 3.4, -6],
	jeu: ({t}) => (<>
		<Pj {...E11(t)} expr={[[0, "neutre"], [18.45, "surpris"], [19.36, "triste"]]} />
		{DEVANT.map(([x, z, lacet, g, k, tp, c], i) => {const r = {nom: `Devant${g}`, tn: adoMV(g), t, p: [x, 0.06 * Math.abs(S(t * 5 + g)), z] as V3, lacet, a: poser(vivant(t, g, cles(t, [{u: -99, a: REPOS}, {u: tp - 0.16, c: "ressort", f: 3.2, z: 0.36, a: {...REPOS, [c < 0 ? "brasD" : "brasG"]: [62, 2, 62], cou: [-4, c * -8, c * 6]}}])))}, m = mainDe(r, c as 1 | -1);
			return (<React.Fragment key={`d${i}`}><Pj {...r} expr={[[0, "neutre"], [tp, "joie"]]} /><Pouvoir p={[m[0], m[1] + 0.4, m[2] + 0.2]} g={k} age={t - tp} t={t} s={1.35} seed={i + 9} /></React.Fragment>);})}
		{AUTOUR.map((e, i) => {const r = A11(t, e), m = mainDe(r, e[6] as 1 | -1); return (<React.Fragment key={i}>
			<Pj {...r} expr={[[0, "neutre"], [e[5], i % 2 ? "joie" : "sourire"]]} />
			<Pouvoir p={[m[0], m[1] + 0.5, m[2] + 0.1]} g={e[4]} age={t - e[5]} t={t} seed={i} />
		</React.Fragment>);})}
	</>),
};
// ---------------------------------------------------------------- 12 : toutes les mains brillent, Eli seul sans lumière
const C12: V3 = [0, 0, -7];
const CERCLE12 = Array.from({length: 14}, (_, i) => {
	const a = (i / 14) * Math.PI * 2 + 0.22, r = 5.2 + (i % 2) * 2.3;
	return {x: Math.sin(a) * r * 0.92, z: C12[2] + Math.cos(a) * r, lacet: (Math.atan2(-Math.sin(a), -Math.cos(a)) * 180) / Math.PI, g: i + 2, k: (["feu", "glace", "foudre", "eau", "lumiere", "plante", "air"] as Genre[])[(i * 3) % 7], c: (i % 2 ? 1 : -1) as 1 | -1};
});
const A12 = (t: number, e: (typeof CERCLE12)[number]) => ({nom: `Cercle${e.g}`, tn: adoMV(e.g), t, p: [e.x, 0.1 * Math.abs(S(t * 4.6 + e.g)), e.z] as V3, lacet: e.lacet,
	a: poser(vivant(t, e.g, {...REPOS, [e.c < 0 ? "brasD" : "brasG"]: [128 + 10 * S(t * 4 + e.g), 24, 34]}))});
const PLAN12: Plan = {
	n: "12", t: 20.14, lieu: "mvCour", ecl: cour(0), rayon: 10,
	cam: {de: [0, 30, 13], vers: [0, 1, -6.4], fov: 34, av: 0.075}, sujet: () => [0, 3, -7],
	jeu: ({t}) => (<>
		<Pj nom="Eli" tn={ELI} t={t} p={[C12[0], 0, C12[2]]} lacet={0} a={poser(vivant(t, 0, {...REPOS, cou: [-30 + 42 * lis(k01(t, 20.9, 21.5)), 22 * S(t * 3.4) * (1 - k01(t, 20.9, 21.4)), 0]}))} expr={[[0, "surpris"], [21.0, "triste"]]} />
		{CERCLE12.map((e, i) => {const r = A12(t, e), m = mainDe(r, e.c); return (<React.Fragment key={i}>
			<Pj {...r} expr={i % 3 ? "sourire" : "joie"} />
			<Pouvoir p={[m[0], m[1] + 0.45, m[2]]} g={e.k} age={t - 19.8 - (i % 5) * 0.09} t={t} s={1.15} seed={i} />
		</React.Fragment>);})}
	</>),
};

// ---------------------------------------------------------------- 14 à 16 : la gamine
const PG: V3 = [-1.0, 0, -5], PE: V3 = [-4.15, 0, -8];
const vers = (a: V3, b: V3) => (Math.atan2(b[0] - a[0], b[2] - a[2]) * 180) / Math.PI;
const LG = vers(PG, PE), LE = vers(PE, PG);
const G14 = (t: number) => ({nom: "Gamine", tn: GAMINE, t, p: PG, lacet: LG + 8, a: poser(vivant(t, 4, cles(t, [
	{u: -99, a: {...REPOS, brasG: [-6, 40, 116, 70], brasD: [8, 12, 16], cou: [4, 0, 12], taille: [0, 6, 0]}},
	{u: 23.77, c: "ressort", f: 3, z: 0.36, a: {...REPOS, brasG: [-6, 44, 120, 70], brasD: [10, 46, 80, 40], cou: [-10, -6, -12], taille: [-8, -6, 8]}},
	{u: 24.23, c: "ressort", f: 3, z: 0.36, a: {...REPOS, brasG: [-6, 40, 116, 70], brasD: [6, 14, 20], cou: [8, 8, 14], taille: [8, 7, -6]}},
]), 1.3))});
const PLAN14: Plan = {
	n: "14", t: 23.77, lieu: "mvCour", ecl: cour(2.5), rayon: 2,
	cam: cadre([PG[0], 3.0, PG[2]], 4.2, {az: LG + 26, el: 2, fov: 28, fy: 0.4, av: 0.045}), sujet: () => [PG[0], 3, PG[2]],
	jeu: ({t}) => <Pj {...G14(t)} qui="gamine" expr={[[0, "moqueur"], [24.45, "malice"]]} sq={1 + rebondSq(t, 23.77, 0.1) + rebondSq(t, 24.23, -0.08)} />,
};
const E15 = (t: number) => ({nom: "Eli", tn: ELI, t, p: PE, lacet: LE, a: poser(vivant(t, 3, cles(t, [
	{u: -99, a: {jambeD: [-84, 26, 0, 14], jambeG: [-70, 52, 0, 16], brasD: [-34, 26, 12], brasG: [-30, 30, 16], racine: [0, -10, 0], taille: [10, 0, 0], cou: [14, 0, 8]}},
	{u: 25.18, c: "ressort", f: 2.4, z: 0.4, a: {jambeD: [-84, 26, 0, 14], jambeG: [-70, 52, 0, 16], brasD: [-34, 26, 12], brasG: [-30, 30, 16], racine: [0, -10, 0], taille: [0, 0, 0], cou: [-5, -6, -8]}},
])))});
const TE15 = teteDe(E15(25.6));
const PLAN15: Plan = {
	n: "15", t: 25.08, lieu: "mvCour", ecl: cour(5), rayon: 2,
	cam: cadre(TE15, 5.0, {az: LE - 14, el: 6, fov: 30, fy: 0.34, av: 0.05}), sujet: () => TE15,
	jeu: ({t}) => (<>
		<Pj {...E15(t)} expr={[[0, "douleur"], [25.2, "malheureux"], [25.55, "determine"]]} />
		<Poussiere5 p={[PE[0], 0, PE[2]]} age={t - 24.6} n={8} rayon={2.4} dur={1.6} taille={0.3} />
	</>),
};
const G16 = (t: number) => ({nom: "Gamine", tn: GAMINE, t, p: PG, lacet: LG - 10, a: poser(vivant(t, 5, cles(t, [
	{u: -99, a: {...REPOS, brasG: [-6, 40, 116, 70], brasD: [8, 12, 16], cou: [-4, 0, -10]}},
	{u: 25.9, c: "ressort", f: 3.6, z: 0.34, a: {...REPOS, brasG: [-14, 56, 80, 40], brasD: [-14, 56, 80, 40], cou: [-16, 0, 6], taille: [-10, 0, 0]}},
	{u: 26.25, c: "ressort", f: 2.8, z: 0.4, a: {...REPOS, brasG: [-6, 40, 116, 70], brasD: [10, 14, 20], cou: [4, 0, -10], taille: [6, -5, 0]}},
	// elle regarde sa paume éteinte, puis la cache dans son dos
	{u: 26.6, c: "ressort", f: 2.4, z: 0.45, a: {...REPOS, brasD: [50, 24, 80, -10], brasG: [6, 12, 16], cou: [20, -14, -6], taille: [8, 0, -6]}},
	{u: 27.27, c: "ressort", f: 3.4, z: 0.4, a: {...REPOS, brasD: [-34, -10, 40], brasG: [8, 14, 20], cou: [10, 22, 10], taille: [-2, 4, 8]}},
]), 1))});
const PLAN16: Plan = {
	n: "16", t: 25.92, lieu: "mvCour", ecl: cour(2.5), rayon: 2,
	cam: cadre([PG[0], 2.6, PG[2]], 5.6, {az: LG - 22, el: 3, fov: 28, fy: 0.37, av: 0.045, chocs: [25.95]}), sujet: () => [PG[0], 3, PG[2]],
	jeu: ({t}) => <Pj {...G16(t)} qui="gamine" expr={[[0, "cri"], [26.3, "moqueur"], [26.65, "triste"], [27.3, "gene"]]} sq={1 + rebondSq(t, 25.92, 0.16, 3.5, 6) + rebondSq(t, 27.27, -0.07)} />,
};
void cl; void (null as unknown as Tenue4);

export const PLANS_A2: Plan[] = [PLAN9, PLAN10A, PLAN10B, PLAN11, PLAN12, PLAN14, PLAN15, PLAN16];
