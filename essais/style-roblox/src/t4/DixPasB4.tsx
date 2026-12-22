// « Dix pas » (a55), lot B, S6 « Fermez la porte » : plans 31A → 33B (103,44 → 116,71 s). La course est UNE simulation en temps absolu
// (portes, ballon, frères, foule) ; les plans C1…C13 ne font que la filmer.
import React from "react";
import {ECL_DPD, PrairieDP, EclatPorte, FlashChaud} from "./LieuxDixPasDehors";
import {coinFente, R_BALLON} from "./ObjetsDixPas";
import {ECL_DPV, VilleDP} from "./LieuxDixPasVille";
import {GARDE_DP, GARDE2_DP, GARDE2_DP_TETE, NINO, TIMO, fouleDehors, fouleVille} from "./TroupeDixPas";
import {boite} from "./Archi4";
import {Flamme} from "./Decor4";
import {matUni} from "./Mat4";
import {BallonCaleVille} from "./DixPasB1";
import {grandeBouche, dansMots, main, posePorte, propsPorte, table} from "./DixPasB0";
import {en, Acteur, Angles4, Cle, PlanDP, Pj, REPOS, V3, allure, k01, lis, mel, mix, rebondSq, res, vise, S, C, cl} from "./DixPasBase";

// ================================================================ 31A : « Fermez la porte ! » (côté ville)
const PV = (t: number) => table(t, [[103.44, 0.46], [104.6, 0.45]]);
const GARDE_PARLE = grandeBouche(GARDE_DP, 2.9, -30, {colere: {bouche: "serre"}});
const MOTS_31: [number, number][] = [[103.57, 103.72], [103.76, 103.9], [104.0, 104.28]];
const Jeu31A: React.FC<{t: number}> = ({t}) => {
	const cri = res(t, 103.55, 3.2, 0.35);
	// de trois quarts, le bras tendu vers la porte derrière lui (jamais devant les deux qui courent ni devant sa bouche)
	const re = res(t, 104.05, 3, 0.4);
	const garde: Acteur = {nom: "garde", tn: GARDE_PARLE, t, p: [0.85, 0, 33.2], lacet: 150 + 16 * cri - 4 * re, parle: 0, expr: dansMots(t, MOTS_31) ? "cri" : t < 104.3 ? "colere" : "choqueMuet",
		a: mix(mix({brasD: [10, 14, 20], brasG: [10, 14, 20]}, {brasD: [8, 16, 34], brasG: [96, 84, 4], taille: [10, -6, 0], cou: [-14, 12, 0], jambeD: [-18, 10], jambeG: [18, 8]}, cri), {brasD: [-12, 22, 52], brasG: [112, 90, 2], taille: [15, -8, 0], cou: [-13, 14, 0], jambeD: [-22, 14], jambeG: [20, 10]}, re),
		sq: 1 + rebondSq(t, 103.55, 0.13, 3, 6) + rebondSq(t, 104.02, -0.09, 3, 6), parties: ["cou"] as never, humeur: "tendu"};
	const coureur = (nom: string, tn: typeof GARDE2_DP, s: -1 | 1, t0: number) => {
		const k = k01(t, t0, t0 + 0.75), al = allure(t, true, 1 - lis(k01(t, t0 + 0.7, t0 + 0.9)), s * 0.2);
		const de: V3 = [s < 0 ? 2.8 : 4.4, 0, 36.8], vers: V3 = [s < 0 ? 2.4 : 3.2, 0, 42.0];
		const p: V3 = [mel(de[0], vers[0], k), al.y, mel(de[2], vers[2], k)];
		const pousse = lis(k01(t, t0 + 0.7, t0 + 0.95));
		const a = mix(al.a, {brasD: [92, -4, 14], brasG: [92, -4, 14], taille: [18, 0, 0], jambeD: [26, 26], jambeG: [-28, 34]}, pousse);
		return <Pj nom={nom} tn={tn} t={t} p={p} lacet={mel(vise(de, vers), 0, pousse)} a={a} sq={al.sq} expr={"choque"} parties={["cou"]} />;
	};
	return (<>
		<BallonCaleVille porte={PV(t)} />
		<Pj {...garde} />
		{coureur("g2", GARDE2_DP, -1, 103.6)}
		{coureur("g3", GARDE2_DP_TETE, 1, 103.75)}
	</>);
};

/** l'épaule de Timo touche le battant (ressort de 110,62 : premier contact) */
export const T_EPAULE = 110.73;

// ================================================================ la simulation de la course (31B → 33B), temps absolu
/** ouverture de la porte seule (0…1 = 0…90°) */
export const ouvertC = (t: number) => table(t, [[104.6, 0.47], [105.5, 0.4], [106.7, 0.36], [107.9, 0.3], [109.7, 0.23], [110.2, 0.17], [110.8, 0.17], [111.05, 0.245], [111.6, 0.27],
	[112.3, 0.3], [113.2, 0.34], [114.68, 0.43], [115.3, 0.57], [115.9, 0.8], [116.15, 1]]);
export const ecraseC = (t: number) => table(t, [[104.6, 0.05], [105.5, 0.22], [106.7, 0.4], [107.9, 0.7], [109.7, 0.94], [109.95, 1]]);
export const T_ECLATE = 109.95;
const dpC = (t: number, o: {porte?: number; lumiere?: number; village?: boolean} = {}) => ({moment: "apres", porte: o.porte ?? ouvertC(t), pierre: false, village: o.village ?? true,
	porteProps: propsPorte(t, t < T_ECLATE ? {ecrase: ecraseC(t)} : {eclate: t - T_ECLATE, creve: true}, {lumiere: o.lumiere})});
/** course des deux frères (z) puis leur place contre la porte */
const zRun = (t: number) => table(t, [[105.5, 112], [106.1, 106], [107.3, 93], [108.5, 79], [109.7, 65.5], [110.2, 58.5], [110.8, 49.6]]);
const zPousse = (t: number) => coinFente(ouvertC(t)).z + 2.2;
/** recale un frère pour que ses mains soient SUR le battant, au fur et à mesure qu'il les pose (`k`) */
const surPorte = (c: Acteur, k: number): Acteur => (k <= 0 ? c : {...c, p: [c.p[0], c.p[1], c.p[2] + posePorte(c, ouvertC(c.t)) * k]});
const POUSSE: Angles4 = {brasD: [82, -4, 12], brasG: [82, -4, 12], taille: [17, 0, 0], jambeD: [30, 24, 0, 5], jambeG: [-30, 40, 0, 5], cou: [-12, 0, 0]};
const effort = (t: number, g: number): Angles4 => mix(POUSSE, {...POUSSE, taille: [23, 0, 3], jambeD: [36, 14, 0, 5], jambeG: [-36, 50, 0, 5], cou: [-6, 0, 3]}, 0.5 + 0.5 * S(t * 15 + g));
const C11: [number, number] = [111.6, 112.3];
export const timoC = (t: number): Acteur => {
	const al = allure(t, true, 1 - k01(t, 110.65, 110.8), 0.12), x = 1.6;
	let a: Angles4 = al.a, lacet = 180, z = zRun(t), sq = al.sq, y = al.y, expr: Acteur["expr"] = "rage";
	if (t >= 110.62) {
		// l'épaule d'abord (de profil, penché vers la porte), puis les deux mains
		const ep = res(t, 110.62, 3.4, 0.45), mains = lis(k01(t, 111.25, 111.55)), regard = lis(k01(t, 111.5, 111.8)) * (1 - lis(k01(t, 112.3, 112.6)));
		const EPAULE: Angles4 = {brasD: [-18, 30, 30], brasG: [66, 34, 58], taille: [0, -13, 0], racine: [0, 0, -6], jambeD: [-10, 16, 0, 26], jambeG: [6, 20, 0, -2], cou: [0, 30, 10]};
		a = mix(mix(al.a, EPAULE, ep), {...effort(t, 0), cou: [-6, 40 * regard, 0]}, mains); lacet = mel(mel(180, 94, ep), 180, mains);
		z = mel(zRun(t), zPousse(t) + 0.7 * (1 - mains), cl(ep)); sq = 1 + rebondSq(t, T_EPAULE, -0.13, 3.4, 6); y = 0;
	}
	if (t >= C11[0] && t < C11[1]) {
		// arc-bouté très bas, tourné de trois quarts vers la caméra, les deux mains à plat sur le bois
		const g = effort(t, 0);
		a = {...g, taille: [30, 0, 0], jambeD: [-70, 72, 0, 10], jambeG: [8, 72, 0, 12], cou: [-24, -36, 0]}; lacet = 140; y = -1.5;
	}
	const c: Acteur = {nom: "timo", tn: TIMO, t, p: [x, y, z], lacet, a, sq, expr, parties: ["cou"] as never, humeur: "tendu", vif: 1.5};
	// pendant C11 il est décalé en arrière : Nino, contre la porte, reste entièrement lisible derrière lui
	return t >= C11[0] && t < C11[1] ? {...c, p: [x + 0.4, y, zPousse(t) + 2.7]} : surPorte(c, lis(k01(t, 111.3, 111.6)));
};
export const ninoC = (t: number): Acteur => {
	const al = allure(t, true, 1 - k01(t, 111.0, 111.2), 0.55), x = -1.6;
	let lacet = 180, a: Angles4 = al.a, z = zRun(t) + 1.3 * (1 - lis(k01(t, 110.6, 111.2))), sq = al.sq, y = al.y;
	if (t >= 110.95) {
		const k = res(t, 111.0, 3, 0.45);
		lacet = 180;
		const e2 = effort(t, 2), bas = lis(k01(t, 111.4, 111.7)) * (1 - lis(k01(t, 112.3, 112.6)));
		a = mix(al.a, {...e2, brasD: [mel(82, 8, bas), mel(-4, 10, bas), mel(12, 34, bas)], brasG: [mel(82, 78, bas), -4, 12], cou: [-16 * bas - 4, t >= C11[0] && t < C11[1] ? -46 : 40 * bas, 0]}, k); z = mel(z, zPousse(t), cl(lis(k01(t, 110.95, 111.3)))); sq = 1 + rebondSq(t, 111.25, -0.11, 3.4, 6); y = al.y * (1 - cl(k));
	}
	return surPorte({nom: "nino", tn: NINO, t, p: [x, y, z], lacet, a, sq, expr: t >= 111.35 && t < 112.3 ? "neutre" : "determine", parties: ["cou"] as never, humeur: "tendu", vif: 1.5}, lis(k01(t, 111.05, 111.4)));
};
/** les gens du village : [x, place à la porte (rang), retard] */
const SUIV: [number, number, number][] = [[-3.4, 1.8, 0], [3.3, 2.0, 0.05], [-1.9, 3.6, 0.1], [1.9, 3.9, 0.02], [-5.0, 3.0, 0.2], [5.2, 3.2, 0.14], [0.1, 5.4, 0.08], [-3.6, 6.0, 0.25],
	[3.6, 6.4, 0.18], [-6.8, 5.2, 0.3], [6.9, 5.6, 0.22], [-1.7, 8.0, 0.35]];
const TN = SUIV.map((_, i) => fouleDehors(i < 4 ? i * 2 : i + 30));
const TORCHE = [0, 1, 4, 5, 7, 8, 10];
const Torche: React.FC<{p: V3; t: number; g: number}> = ({p, t, g}) => (<group position={p}>
	<mesh geometry={boite(0.16, 1.5, 0.16)} material={matUni("#5a3a22", 0.9)} position={[0, 0.35, 0]} />
	<Flamme p={[0, 1.1, 0]} s={2.0} t={t} g={g} couleur="#ff9a30" />
</group>);
/** course derrière les frères, arrivée en poussant à partir de 112,0 */
const suivant = (t: number, i: number): {c: Acteur; torche: boolean} => {
	const [x, rang, r] = SUIV[i];
	const zCourse = zRun(t - 0.35 - r) + 4 + rang * 2.2, zArr = zPousse(t) + 1.0 + rang * 1.75, t0 = 112.0 + rang * 0.12;
	const arr = lis(k01(t, 110.9, t0 + 0.55)), z = Math.max(zArr, mel(zCourse, zArr, arr));
	const al = allure(t, true, 1 - k01(t, t0 + 0.4, t0 + 0.65), i * 0.31), k = lis(k01(t, t0 + 0.4, t0 + 0.7));
	const torche = TORCHE.includes(i);
	const a = mix(torche ? {...al.a, brasD: [110, 22, 30]} : al.a, torche ? {...effort(t, i), brasD: [140, 24, 30]} : effort(t, i), k);
	return {c: {nom: "s" + i, tn: TN[i], t: t + i * 0.37, p: [x * 1.4 + 0.8 * S(i * 7) * (1 - arr), al.y * (1 - k), z], lacet: 180, a, sq: al.sq, expr: "determine" as never, parties: ["cou"] as never}, torche};
};
const Suivants: React.FC<{t: number; n?: number; torches?: boolean}> = ({t, n = 12, torches = true}) => (<>
	{SUIV.slice(0, n).map((_, i) => {const s = suivant(t, i); return <React.Fragment key={i}><Pj {...s.c} />{s.torche && torches ? <Torche p={main(s.c, -1)} t={t} g={i} /> : null}</React.Fragment>;})}
</>);
/** le reste du village derrière les premiers rangs : 24 vraies personnes, tenues et tailles variées (fondues par le flou du fond) */
const FOND = Array.from({length: 24}, (_, i) => {
	const col = i % 7, rang = Math.floor(i / 7), tn = fouleVille(40 + i);
	return {tn: {...tn, taille: (tn.taille ?? 1) * (0.92 + 0.16 * (0.5 + 0.5 * S(i * 4.7)))}, x: (col - 3) * 3.2 + (rang % 2) * 1.6 + 0.4 * S(i * 12.7), z: 67 + rang * 3.6 + 0.5 * S(i * 5.3), ph: i * 0.29};
});
const Gens12: React.FC<{t: number; recul?: number}> = ({t, recul = 0}) => {
	const av = lis(k01(t, 112.9, 114.6));
	return (<>{FOND.map((g, i) => {
		const bond = Math.abs(S(t * 8 + g.ph * 5));
		return <Pj key={i} nom={"f" + i} tn={g.tn} t={t + g.ph} p={[g.x, bond * 0.16, g.z + recul + mel(5, 0, av) - 2.2 * lis(k01(t, 115.3, 116.2))]} lacet={180 + 7 * S(i * 3.1)}
			a={i % 3 === 0 ? {brasD: [150, 24, 30], brasG: [20, 16, 40], taille: [8, 0, 0]} : {brasD: [70, 4, 22], brasG: [70, 4, 22], taille: [14, 0, 0], jambeD: [20, 20], jambeG: [-22, 30]}} sq={1 + 0.04 * (bond - 0.5)} expr="determine" />;
	})}</>);
};
const JeuCourse: React.FC<{t: number}> = ({t}) => (<>
	<pointLight color="#ffb46a" position={[0, 4.4, coinFente(ouvertC(t)).z + 1.0]} intensity={34 * lis(k01(t, 110.1, 110.6))} distance={11} decay={1.4} />
	<pointLight color="#ffd9b0" position={[-4.5, 5.5, zPousse(t) + 3]} intensity={30 * lis(k01(t, 110.1, 110.6))} distance={16} decay={1.4} />
	<Pj {...timoC(t)} />
	<Pj {...ninoC(t)} />
	<Suivants t={t} />
	{t >= 112.3 ? <Gens12 t={t} /> : null}
</>);
const Jeu31B: React.FC<{t: number}> = () => null;

const TIMO_CRI = grandeBouche(TIMO, 2.3, -30);

// ---- 33A : vus depuis la porte : les mains posées sur une traverse de bois clair, les montants aux bords, les frères bien écartés
const ZD = 46.6;
const face33 = () => ZD;
const bois33 = () => matUni("#b07c48", 0.8, 0, 0.12), fer33 = () => matUni("#3a3430", 0.5, 0.75);
const Traverse: React.FC<{y: number}> = ({y}) => (<group position={[0, 0, ZD - 0.12]}>
	<mesh geometry={boite(7.4, 0.62, 0.3)} material={bois33()} position={[0, y - 0.31, 0]} />
	<mesh geometry={boite(7.4, 0.1, 0.34)} material={fer33()} position={[0, y - 0.6, 0]} />
	{[-2.85, 2.85].map((x) => <group key={x} position={[x, 0, 0]}>
		<mesh geometry={boite(0.62, 11, 0.34)} material={bois33()} position={[0, 5.5, 0]} />
		{[1.4, 4.6, 7.8].map((h) => <mesh key={h} geometry={boite(0.66, 0.26, 0.4)} material={fer33()} position={[0, h, 0]} />)}
	</group>)}
</group>);
const Jeu33A: React.FC<{t: number}> = ({t}) => {
	const cri = res(t, 115.0, 3, 0.4), secoue = S(t * 17) * 0.04;
	// grande bouche de cri tant que la voix porte (la bouche « rire » de l'expression), grimace sinon
	const crie = en("timo", t) > 0.12;
	const base = (g: number): Angles4 => {const u = 0.5 + 0.5 * S(t * 14 + g); return mix({...POUSSE, brasD: [60, 4, 8], brasG: [60, 4, 8], cou: [-6, 0, 0]}, {brasD: [55, 4, 20], brasG: [55, 4, 20], taille: [21, 0, 0], jambeD: [36, 14, 0, 5], jambeG: [-36, 50, 0, 5], cou: [-9, 0, -3]}, u);};
	const pose = (c: Acteur): Acteur => ({...c, p: [c.p[0], c.p[1], c.p[2] + posePorte(c, 0, 0.1, face33)]});
	const timo = pose({nom: "timo", tn: TIMO_CRI, t, p: [1.82, 0.25, 48.4], lacet: 180, a: {...base(0), cou: [-10 - 6 * cri, 12, 0]}, qui: "timo", expr: crie ? "cri" : "rage", parle: 0,
		sq: 1 + rebondSq(t, 115.03, 0.1, 3, 6) + secoue * 0.3, parties: ["cou"] as never, humeur: "tendu", vif: 1.5});
	const nino = pose({nom: "nino", tn: NINO, t, p: [-1.74, 0.1 + secoue, 48.3], lacet: 180, a: {...base(2), cou: [mel(-10, -16, cri), -12, 3 * cri]}, expr: t < 115.15 ? "determine" : "peur",
		sq: 1 + rebondSq(t, 115.15, 0.08, 3, 6), parties: ["cou"] as never, humeur: "tendu", vif: 1.5});
	const y = main({...nino, p: [nino.p[0], 0.1, nino.p[2]]}, 1)[1];
	return (<>
		<Traverse y={y} />
		<pointLight color="#ffc080" position={[-1, 6, 42]} intensity={45} distance={16} decay={1.4} />
		<Pj {...timo} />
		<Pj {...nino} />
		<Gens12 t={t} recul={1.5} />
	</>);
};
const Flash: React.FC<{t: number}> = ({t}) => <FlashChaud age={t - 115.92} />;
const Jeu33B: React.FC<{t: number}> = ({t}) => (<><Pj {...timoC(t)} /><Pj {...ninoC(t)} /><Suivants t={t} /><EclatPorte age={t - 115.92} p={[0, 5.5, 45]} /></>);

// ================================================================ caméras
const suit = (t0: number, t1: number, f: (t: number) => {de: V3; vers: V3; fov: number}, n = 8): Cle[] => Array.from({length: n + 1}, (_, i) => {const t = mel(t0, t1, i / n); return {t, ...f(t), e: "lin" as const};});
const course = (id: string, debut: number, fin: number, cles: Cle[], o: Partial<PlanDP> = {}): PlanDP => ({id, debut, fin, cles, flouFond: 0, ecl: ECL_DPD.porte(30), Decor: PrairieDP, dp: (t) => dpC(t), Scene: JeuCourse, st: 1430, rayon: 4, ...o});

export const PLANS_B4: PlanDP[] = [
	{
		id: "31A", debut: 103.44, fin: 104.6, flouFond: 0, ecl: ECL_DPV.porteNuit, Decor: VilleDP, dp: (t) => ({porte: PV(t), poutre: 0, nuit: true, fenetres: 1, foule: false, feu: 0, bougies: 0}),
		Scene: Jeu31A, sujet: () => [-1, 3, 38], rayon: 4, st: 1420, secousses: [{t: 103.57, amp: 0.08, dur: 0.3}],
		cles: [
			{t: 103.44, de: [1.9, 4.25, 19.4], vers: [0.1, 3.6, 41], fov: 49},
			{t: 103.9, de: [1.5, 3.95, 21.2], vers: [0.0, 3.6, 41], fov: 49, e: "pop"},
			{t: 104.6, de: [1.1, 3.85, 22.3], vers: [0.1, 3.5, 42], fov: 49},
		],
	},
	course("31B", 104.6, 105.5, [{t: 104.6, de: [2.4, 3.6, 62], vers: [0, 3.6, 46], fov: 36}, {t: 105.5, de: [1.2, 3.0, 57], vers: [0, 2.6, 46], fov: 34, e: "lin"}], {Scene: Jeu31B, sujet: () => [0, 3, 46], st: 1420}),
	course("C1", 105.5, 106.2, suit(105.5, 106.2, (t) => ({de: [0.3, 2.1, zRun(t) - 16], vers: [0, 3.3, zRun(t)], fov: 45}), 7), {sujet: (t) => [0, 3, zRun(t)], ecl: ECL_DPD.village(180), flouFond: 2, secousses: [{t: 105.55, amp: 0.1, dur: 0.6}]}),
	course("C2", 106.2, 106.7, [{t: 106.2, de: [0.3, 3.1, 58.5], vers: [0, 2.9, 46], fov: 34}, {t: 106.7, de: [0.15, 2.8, 55.5], vers: [0, 2.7, 46], fov: 33, e: "lin"}], {sujet: () => [0, 3, 46]}),
	course("C3", 106.7, 107.3, suit(106.7, 107.3, (t) => ({de: [14.5, 1.9, zRun(t) - 4], vers: [0, 1.15, zRun(t) + 0.3], fov: 20}), 6), {sujet: (t) => [0, 0.9, zRun(t)], ecl: ECL_DPD.village(100), flouFond: 2, st: 1440}),
	course("C4", 107.3, 107.9, suit(107.3, 107.9, (t) => ({de: [3.6, 8.0, zRun(t) - 10], vers: [0, 2.6, zRun(t) + 10], fov: 46}), 6), {sujet: (t) => [0, 3, zRun(t) + 8], rayon: 9, ecl: ECL_DPD.village(180)}),
	course("C5", 107.9, 108.5, [{t: 107.9, de: [-0.5, 2.6, 54], vers: [0, 2.6, 46], fov: 32}, {t: 108.5, de: [-0.2, 2.3, 51.8], vers: [0, 2.2, 46], fov: 31, e: "lin"}],
		{sujet: () => [0, 2.5, 46], dp: (t) => dpC(t, {lumiere: 0.75 + 0.45 * S(t * 37) * S(t * 23)})}),
	course("C6", 108.5, 109.1, suit(108.5, 109.1, (t) => ({de: [5.4, 4.3, zRun(t) - 8.4], vers: [1.45, 4.25, zRun(t)], fov: 34}), 6), {sujet: (t) => [1.6, 4, zRun(t)], rayon: 2, ecl: ECL_DPD.village(180), flouFond: 5, st: 1430}),
	course("C7", 109.1, 109.7, suit(109.1, 109.7, (t) => ({de: [-5.6, 3.6, zRun(t) - 8], vers: [-1.45, 2.5, zRun(t) + 0.6], fov: 34}), 6), {sujet: (t) => [-1.6, 2.8, zRun(t)], rayon: 2, ecl: ECL_DPD.village(180), flouFond: 5, st: 1450}),
	course("C8", 109.7, 110.2, [{t: 109.7, de: [1.6, 2.0, coinFente(0.23).z + 7.4], vers: [0, 1.0, coinFente(0.23).z], fov: 34}, {t: 110.2, de: [1.0, 1.8, coinFente(0.2).z + 5.8], vers: [0, 0.9, coinFente(0.2).z], fov: 33, e: "lin"}],
		{sujet: () => [0, R_BALLON, coinFente(0.2).z], rayon: 1.5, st: 1430, secousses: [{t: T_ECLATE, amp: 0.14, dur: 0.4}]}),
	course("C9", 110.2, 110.8, [{t: 110.2, de: [17, 5.2, 62], vers: [0, 3.2, 55], fov: 44}, {t: 110.8, de: [15.5, 4.6, 57.5], vers: [0, 3.0, 50], fov: 42, e: "lin"}], {sujet: (t) => [0, 3, zRun(t)], rayon: 5, ecl: {...ECL_DPD.porte(60), forcePerso: 1.9}}),
	course("C10", 110.8, 111.6, [{t: 110.8, de: [11.2, 4.5, 53.6], vers: [0.6, 3.2, 47.5], fov: 40}, {t: 110.98, de: [10.0, 4.3, 52.8], vers: [0.6, 3.2, 47.5], fov: 38, e: "pop"}, {t: 111.6, de: [9.6, 4.2, 52.4], vers: [0.5, 3.2, 47.5], fov: 38}],
		{sujet: () => [0.8, 3.4, 48.4], rayon: 3, ecl: {...ECL_DPD.porte(60), forcePerso: 1.9}, flouFond: 3, secousses: [{t: T_EPAULE, amp: 0.13, dur: 0.4}]}),
	course("C11", 111.6, 112.3, [{t: 111.6, de: [12.8, 8.4, 49.4], vers: [-0.4, 2.5, 49.7], fov: 37}, {t: 112.3, de: [11.7, 8.0, 49.2], vers: [-0.4, 2.5, 49.5], fov: 36, e: "lin"}],
		{sujet: () => [-0.5, 3, 48], rayon: 3, ecl: {...ECL_DPD.porte(60), forcePerso: 1.9}, flouFond: 3}),
	course("C12", 112.3, 113.2, [{t: 112.3, de: [13.5, 9.5, 60], vers: [0, 2.8, 50], fov: 42}, {t: 113.2, de: [15.5, 13.5, 71], vers: [0, 2.8, 50.5], fov: 44}], {sujet: () => [0, 3, 50], rayon: 7, flouFond: 3, ecl: ECL_DPD.porte(50), secousses: [{t: 112.45, amp: 0.05, dur: 0.6}]}),
	course("C13", 113.2, 114.68, [{t: 113.2, de: [-15, 11, 72], vers: [0, 3.4, 52], fov: 44}, {t: 114.0, de: [-24, 19, 98], vers: [0, 3.4, 55], fov: 45, e: "lin"}, {t: 114.68, de: [-30, 30, 116], vers: [0, 3.6, 56], fov: 45, e: "out"}],
		{sujet: () => [0, 3, 55], rayon: 8, flouFond: 3, ecl: ECL_DPD.porte(20), dp: (t) => dpC(t, {lumiere: mel(1, 2.4, k01(t, 113.2, 114.68))})}),
	course("33A", 114.68, 115.9, [{t: 114.68, de: [-1.4, 7.0, 33.4], vers: [0, 3.0, 48], fov: 43}, {t: 115.03, de: [-1.1, 6.7, 34.8], vers: [0, 3.05, 48], fov: 41, e: "pop"}, {t: 115.9, de: [-0.9, 6.6, 35.3], vers: [0, 3.05, 48], fov: 40}],
		{Scene: Jeu33A, dp: (t) => dpC(t, {porte: 0, village: true}), sujet: () => [0, 3.4, 48], rayon: 2.8, ecl: {...ECL_DPD.village(200), forcePerso: 1.9}, flouFond: 5, st: 1430, secousses: [{t: 115.03, amp: 0.07, dur: 0.4}, {t: 115.6, amp: 0.05, dur: 0.3}]}),
	course("33B", 115.9, 116.71, [{t: 115.9, de: [3.5, 4.6, 62], vers: [0, 3.8, 46], fov: 40}, {t: 116.71, de: [2.6, 4.8, 58], vers: [0, 4.2, 45], fov: 42}],
		{Scene: Jeu33B, Dessus: Flash, sujet: () => [0, 3, 48], rayon: 5, secousses: [{t: 115.95, amp: 0.25, dur: 0.6}]}),
];
void REPOS; void res; void C;
