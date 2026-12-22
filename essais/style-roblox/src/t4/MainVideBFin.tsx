// « La main vide » (a54), bloc « la fin » (plans 75 à 88) : Nao au sol, les 47 lumières qui rentrent chez elles, la gamine, le
// bandage qui tombe, le carnet, les deux frères. Même simulation que le combat (CombatMV.ts) pour 75-78 et 83-86.
import React from "react";
import * as THREE from "three";
import {PersoVif4, propsVif} from "./PersoVif4";
import {squelette4, Angles4, Perso4Props, Tenue4} from "./Perso4";
import {cles} from "./Anim4";
import {pose} from "./Poses4";
import {HaloFX, LumFX, Etincelles5, Feu5, Anneau5} from "./FX5";
import {Sprites, Spr} from "./FXDeuxiemeVie";
import type {V3} from "./Decor4";
import {MV} from "./LieuxMainVide";
import {Carnet, COULEURS_47, Lueurs, NB_NOMS_CARNET, posNomCarnet} from "./ObjetsMainVide";
import {ELI, NAO_GUERI, VIEILLE, fouleMV, gamineMV} from "./TroupeMainVide";
import {C, Plan, S, cl, k01, lis, rad, rebondSq} from "./MainVideBase";
import {eliEtat, naoEtat, squel, NX, POITRINE} from "./CombatMV";
import {Acteur, Rubans, visageNet, MainDoigts, Nuee47, add, ecl, h1, orb, sub, tete} from "./MainVideBFx";
import {Duel, plan} from "./MainVideBCombat";

const cam = (vers: V3, d: number, az: number, dy: number, fov: number, plus: Partial<Plan["cam"]> = {}): Plan["cam"] => ({de: orb(vers, d, az, dy), vers, fov, av: 0.045, ...plus});

/** Personnage hors simulation : posé par ses pieds, couche vivante forte, petit rebond. */
const Q: React.FC<{nom: string; tn: Tenue4; t: number; p: V3; lacet: number; a: Angles4; expr?: unknown; sq?: number; ouverts?: boolean; parle?: number; vif?: number; regard?: [number, number]}> = ({nom, tn, t, p, lacet, a, expr, sq = 1, ouverts, parle = 0, vif = 1.6, regard}) => (
	<group position={p} scale={[1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)]}>
		<PersoVif4 {...tn} nom={nom} t={t} pos={[0, 0, 0]} lacet={lacet} a={a} ampl={0.4} vif={vif} parties={["cou", "taille", "epaules"]} expr={expr as Perso4Props["expr"]} ouverts={ouverts} parle={parle} regard={regard} />
	</group>
);
const g = (brasD: number[], brasG: number[], taille: number[], cou: number[], jambes: number[] = [-4, 6, 0, 7]): Angles4 => ({brasD, brasG, jambeD: jambes, jambeG: [-jambes[0], jambes[1], 0, jambes[3]], taille, cou}) as unknown as Angles4;

/** Une lumière qui arrive de `de` dans la poitrine `vers` entre `t0` et `t1`, traînée, éclair et lueur qui reste. */
const Arrivee: React.FC<{t: number; t0: number; t1: number; de: V3; vers: V3; c: string; s?: number; lum?: number}> = ({t, t0, t1, de, vers, c, s = 1, lum = 26}) => {
	const pos = (u: number): V3 => {const k = cl((u - t0) / (t1 - t0)), e = k * k * (3 - 2 * k); return [de[0] + (vers[0] - de[0]) * e + 0.9 * S(k * Math.PI), de[1] + (vers[1] - de[1]) * e + 0.5 * S(k * Math.PI), de[2] + (vers[2] - de[2]) * e];};
	if (t < t0 - 0.3) return null;
	const dedans = t >= t1, fl = dedans ? Math.exp(-(t - t1) * 3.5) : 0;
	return (<>
		{!dedans && [0, 1, 2, 3, 4, 5, 6, 7].map((q) => <HaloFX key={q} p={pos(t - q * 0.035)} c={c} s={(1.5 - q * 0.15) * s} o={0.85 * (1 - q / 9)} />)}
		{!dedans && <HaloFX p={pos(t)} c="#ffffff" s={0.55 * s} o={1} />}
		{dedans && <HaloFX p={add(vers, [0, 0, 0.3])} c={c} s={(0.8 + 1.4 * fl) * s * (1 + 0.08 * S(t * 9))} o={0.3 + 0.4 * fl} />}
		<LumFX p={add(dedans ? vers : pos(t), [0, 0.2, 0.9])} c={c} i={lum * (dedans ? 0.22 + 0.45 * fl : 0.55)} portee={10} />
		<Anneau5 p={add(vers, [0, 0, 0.5])} age={t - t1} rayon={1.8 * s} dur={0.45} c={c} vertical />
	</>);
};

// ---------------------------------------------------------------- places sur les gradins
const G = MV.cercle.gradins;
const gradin = (azDeg: number, k: number, dd = 0): V3 => {const r = G.r0 + k * G.pas + 0.1, a = rad(azDeg) + dd / r; return [Math.sin(a) * r, G.y0 + k * G.haut, Math.cos(a) * r];};

// ================================================================ 79 : la vieille dame
const AV = 137.9, PV = gradin(AV, 1);
const POIT_V: V3 = [PV[0] - 0.55 * Math.sin(rad(AV)), PV[1] + 2.55, PV[2] - 0.55 * Math.cos(rad(AV))];
const VOISINS_V = [3, 5, 8, 10].map((n) => fouleMV(n));
const vieille = (t: number) => cles(t, [
	{u: -99, a: (y) => g([8, 8, 30], [8, 8, 30], [4, 0, 3], [-20, 6 * S(y * 3), 8])},
	{u: 120.96, c: "ressort", f: 4, z: 0.36, a: g([0, -26, 78, 40], [0, -26, 78, 40], [-10, 0, 0], [-8, 0, -12])},
	{u: 121.25, c: "ressort", f: 2.4, z: 0.45, a: (y) => g([0, -28, 78 + 3 * S(y * 9), 40], [0, -28, 78, 40], [6, 0, 5 * S(y * 4)], [12, 0, 14 * S(y * 3 + 1)])},
]);
const PLAN79 = plan("79", 120.54, cam([PV[0], PV[1] + 2.9, PV[2]], 3.55, AV + 180 + 14, 0.7, 80, {av: 0.035, zooms: [120.98]}), {az: AV + 196, flou: 5, rayon: 4, el: 36,
	lp: {trou: {p: PV, r: 3.6}, exalte: 0.1, torches: 0},
	jeu: (t) => (<>
		<Q nom="Vieille" tn={VIEILLE} t={t} p={PV} lacet={AV + 180 + 8} a={vieille(t)} ouverts sq={1 + rebondSq(t, 120.96, 0.1)} expr={[[0, "surpris"], [121.12, "emu"]]} />
		{([[-2.6, 0, 0], [2.7, 0, 1]] as [number, number, number][]).map(([d, k, n]) => (
			<Q key={n} nom={"W" + n} tn={VOISINS_V[n]} t={t} p={gradin(AV, 1 + k, d)} lacet={AV + 180 - d * 5} a={g([10, 10, 40], [14, 10, 60], [4, 0, d > 0 ? -8 : 8], [-4, d > 0 ? -24 : 24, 8 * S(t * 2 + n)])} expr={[[0, "surpris"], [121.3, n % 2 ? "joie" : "sourire"]]} />
		))}
		<Arrivee t={t} t0={120.5} t1={120.98} de={add(PV, [-2.0, 9, 3.5])} vers={POIT_V} c="#ffd02e" s={0.5} lum={11} />
	</>)});

// ================================================================ 80 : quarante-sept poitrines
const AF = 214, FOULE80: [number, number, number][] = [[-2.3, 1, 0], [0.1, 1, 1], [2.4, 1, 2], [-3.4, 2, 3], [-1.1, 2, 4], [1.3, 2, 5], [3.6, 2, 6]];
const TN80 = [11, 2, 13, 6, 15, 1, 18].map((n, i) => visageNet(fouleMV(n), i));
const F0 = gradin(AF, 2);
const plan80 = plan("80", 121.61, cam([F0[0], F0[1] + 3.5, F0[2]], 15, AF + 180 - 14, 4.2, 34, {av: 0.06}), {az: AF + 166, flou: 3, rayon: 6, el: 36,
	lp: {trou: {p: F0, r: 5.4}, exalte: 0.15},
	jeu: (t) => (<>
		<LumFX p={[F0[0] - 2.8 * Math.sin(rad(AF)), F0[1] + 4.2, F0[2] - 2.8 * Math.cos(rad(AF))]} c="#ffd58a" i={6 + 60 * lis(k01(t, 121.75, 122.5))} portee={14} />
		{FOULE80.map(([d, k, n]) => {
			const p = gradin(AF, k + 1, d), t1 = 121.78 + ((n * 3) % 7) * 0.12, az = AF + 180;
			const vers: V3 = [p[0] - 0.4 * Math.sin(rad(AF)), p[1] + 2.35, p[2] - 0.4 * Math.cos(rad(AF))];
			const a = cles(t, [
				{u: -99, a: (y) => g([10, 10, 30], [10, 10, 30], [2, 0, 4 * S(y * 2 + n)], [-18, 16 * S(y * 1.6 + n * 2), 6])},
				{u: t1 - 0.02, c: "ressort", f: 4, z: 0.36, a: n % 2 ? g([14, -14, 100, 30], [10, 12, 30], [-8, 0, 0], [-4, 0, 10]) : g([16, -18, 104, 30], [16, -18, 104, 30], [-10, 0, 0], [-6, 0, -12])},
				{u: t1 + 0.4, c: "ressort", f: 2.4, z: 0.45, a: n % 3 === 0 ? (y) => g([30 + 8 * S(y * 9), 62, 40], [20, 58, 40], [-4, 0, 6], [-10, 0, 8]) : g([14, -16, 104, 30], [12, -14, 100, 30], [4, 0, -6], [-4, 0, 10])},
			]);
			return (<React.Fragment key={n}>
				<Q nom={"X" + n} tn={TN80[n]} t={t} p={p} lacet={az - d * 3} a={a} sq={1 + rebondSq(t, t1, 0.1)} expr={[[0, "neutre"], [t1 - 0.05, "surpris"], [t1 + 0.28, n % 2 ? "joie" : "emu"]]} />
				<Arrivee t={t} t0={t1 - 0.5} t1={t1} de={add(vers, [1.5 * (h1(n, 3) - 0.5), 7, 2])} vers={vers} c={COULEURS_47[(n * 7 + 2) % 47]} s={0.45} lum={n < 3 ? 5 : 0} />
			</React.Fragment>);
		})}
	</>)});

// ================================================================ 81a : la main de la gamine se rallume
const PG: V3 = [7.5, 0, -9];
const GAM_MAIN = (lueur: number) => gamineMV(Math.round(lueur * 20) / 20);
const gamineA = (t: number) => cles(t, [
	{u: -99, a: g([0, -30, 84, 56], [6, 10, 20], [6, 0, -4], [16, 4, 6])},
	{u: 123.02, c: "ressort", f: 3.6, z: 0.38, a: g([2, -32, 80, 62], [20, -10, 60, 20], [-6, 0, 0], [16, 6, -8])},
	{u: 123.55, c: "ressort", f: 2.4, z: 0.45, a: (y) => g([3 + 3 * S(y * 5), -32, 80, 62], [22, -10, 66, 20], [2, 0, 4 * S(y * 3)], [16 + 3 * S(y * 2), 4, 8 * S(y * 2.6)])},
]);
const mainGamine = (t: number, l: number): V3 => {
	const p = propsVif({...GAM_MAIN(l), nom: "Gamine", t, pos: PG, lacet: -8, a: gamineA(t), ampl: 0.4, vif: 1.6, parties: ["cou", "taille", "epaules"]});
	const v = squelette4(p).bras[1].main;
	return [v.x, v.y - 0.16, v.z + 0.5];
};
const PLAN81A = plan("81a", 122.76, cam([PG[0] - 0.15, 2.45, PG[2]], 8.6, -8, -0.1, 28, {av: 0.07, zooms: [123.05]}), {az: -8, flou: 5, rayon: 3, el: 30, e: {etal: {expo: 0.78, balance: "#fff6ee"} as never},
	lp: {exalte: 0.15},
	jeu: (t) => {
		const l = lis(k01(t, 122.82, 123.3)), m = mainGamine(t, l), pu = 1 + 0.14 * S(t * 11);
		// halo orange opaque derrière la flamme : lisible sur fond clair
		const halo = (pos: Float32Array, col: Float32Array, ta: Float32Array) => {pos.set([m[0], m[1] + 0.05, m[2] - 0.12]); col.set([1, 0.45, 0.02, 0.85 * l]); ta[0] = 1.0 * pu;};
		return (<>
			<Q nom="Gamine" tn={GAM_MAIN(l)} t={t} p={PG} lacet={-8} a={gamineA(t)} ouverts regard={[0, -0.7]} sq={1 + rebondSq(t, 123.02, 0.1)} expr={[[0, "triste"], [122.95, "surpris"], [123.35, "emu"]]} />
			<Lueurs n={1} maj={halo} melange="alpha" dur={1.3} coeur={0.2} />
			<HaloFX p={m} c="#ffb020" s={0.95 * l * pu} o={0.45 * l} />
			<HaloFX p={m} c="#fff2c0" s={0.55 * l * pu} o={l} />
			<Feu5 p={[m[0], m[1] - 0.2, m[2]]} age={t - 122.95} dur={4} forme="nappe" s={0.12} seed={8} lumiere={0} />
			<Etincelles5 p={m} age={t - 123.0} n={18} vitesse={4} dur={0.9} c="#ffa020" haut={1.2} />
			<LumFX p={[m[0], m[1] + 0.05, m[2] + 0.8]} c="#ff9a20" i={2.5 * l * pu} portee={8} />
		</>);
	}});

// ================================================================ 81b : le bandage tombe
const AB = (() => {const b = squel(naoEtat(124.6)).bras[1]; return {e: b.epaule.toArray() as V3, c: b.coude.toArray() as V3, m: b.main.toArray() as V3};})();
const MB: V3 = [(AB.e[0] + AB.m[0]) / 2, (AB.e[1] + AB.m[1]) / 2 + 0.1, (AB.e[2] + AB.m[2]) / 2];
const T81 = tete(naoEtat(124.6)).p;
const V81: V3 = [(T81[0] + AB.m[0]) / 2 - 0.5, MB[1], MB[2] + 0.75];
const PLAN81B = plan("81b", 124.10, {de: add(V81, [0.2, 7.4, 6.2]), vers: V81, fov: 42, av: 0.02}, {az: 0, flou: 4, rayon: 3, el: 48,
	lp: {exalte: 0},
	jeu: (t) => (<>
		<Duel t={t} sans="eli" />
		<Rubans t={t} t0={124.2} de={AB.e} vers={AB.m} />
	</>)});

// ================================================================ 82 : le carnet, les noms se barrent
const PC82: V3 = [-2.4, 0.02, 4.6];
const PLAN82 = plan("82", 125.50, {de: add(PC82, [-0.75, 6.0, 2.3]), vers: add(PC82, [-0.75, 0.3, 0]), fov: 34, av: -0.3,
	suit: (t) => [0.75 * lis(k01(t, 125.9, 126.8)), 0, 0]}, {az: 0, flou: 0, rayon: 3, el: 34, e: {etal: {expo: 0.74, balance: "#fff8ee"} as never},
	lp: {exalte: 0},
	jeu: (t) => (<>
		<Carnet p={PC82} ry={0.05} s={1.15} ouvert={1} barres={k01(t, 125.68, 126.98)} trait={{c: "#c01810", ep: 17}} />
		{/* un petit éclat à chaque nom barré (les trois derniers) */}
		{(() => {
			const n = Math.min(NB_NOMS_CARNET - 1, Math.floor(k01(t, 125.68, 126.98) * NB_NOMS_CARNET));
			return [n, n - 1, n - 2].filter((i) => i >= 0 && t > 125.68).map((i) => {
				const q = posNomCarnet(i), age = t - (125.68 + (i / NB_NOMS_CARNET) * 1.3);
				const x = q[0] * 1.15, z = q[2] * 1.15;
				return <HaloFX key={i} p={[PC82[0] + x * Math.cos(0.05) + z * Math.sin(0.05), PC82[1] + q[1] * 1.15 + 0.1, PC82[2] - x * Math.sin(0.05) + z * Math.cos(0.05)]} c="#ffb020" s={0.75 * Math.exp(-age * 7)} o={Math.exp(-age * 6)} />;
			});
		})()}
		<Etincelles5 p={add(PC82, [-1, 0.6, -0.5])} age={t - 125.75} n={16} vitesse={2.5} dur={1.2} c="#ffe9a0" haut={1.3} />
	</>)});

// ================================================================ 83 à 86 : Nao au sol, les deux frères
const T83 = tete(naoEtat(128.2)).p;
const PLAN83 = plan("83", 127.10, {de: add(T83, [1.4, 6.6, 1.7]), vers: add(T83, [0.4, 0, 0]), fov: 29, av: 0.05, penche: -80}, {az: 40, flou: 5, rayon: 3, el: 46,
	lp: {exalte: 0}, jeu: (t) => <Duel t={t} />});
const T84 = tete(naoEtat(131.0)).p;
const PLAN84 = plan("84", 129.93, cam([(T84[0] + NX - 2.4) / 2, 2.0, 1.25], 11.5, 128, 4.4, 36, {av: 0.04, zooms: [131.6]}), {az: 128, flou: 4, rayon: 5, el: 42,
	lp: {exalte: 0}, jeu: (t) => {
		// Nao couché tourne la tête vers la caméra (son visage doit se voir)
		const n = naoEtat(t), c = n.a.cou ?? [0, 0, 0];
		return <><Acteur e={eliEtat(t)} /><Acteur e={{...n, a: {...n.a, cou: [c[0] ?? 0, (c[1] ?? 0) + 52, c[2] ?? 0]}}} /></>;
	}});
const T85 = tete(naoEtat(133.2)).p;
const PLAN85 = plan("85", 132.00, {de: add(T85, [1.5, 6.2, -2.4]), vers: add(T85, [0.3, 0, 0]), fov: 28, av: 0.06, penche: -104}, {az: 148, flou: 5, rayon: 3, el: 40,
	lp: {exalte: 0}, jeu: (t) => <Duel t={t} sans="eli" />});
const PLAN86 = plan("86", 134.23, cam([-3.4, 2.55, 0.1], 19.5, 6, 1.6, 43, {av: 0.035, zooms: [135.18]}), {az: 6, flou: 3, rayon: 6,
	lp: {exalte: 0.2, sansArche: true, sansTorchesEntree: true}, jeu: (t) => <Duel t={t} />});

// ================================================================ 87 : les deux frères au bord du Cercle vide, de dos
const Bd = MV.cercle.bordEntree;
const assis = (t: number, sg: number): Angles4 => {
	const b = pose("assis", t, {sol: false}), k = lis(k01(t, 138.55, 139.1));
	const c = b.cou ?? [0, 0, 0], tl = b.taille ?? [0, 0, 0];
	// ils se balancent, se tournent l'un vers l'autre sur « Sauf une fois », et Nao donne un coup d'épaule
	return {...b, cou: [(c[0] ?? 0) - 6 * k, sg * (6 + 36 * k) + 4 * S(t * 2 + sg), sg * 8 * k + 5 * S(t * 1.7 + sg * 2)], taille: [(tl[0] ?? 0) + 2 * S(t * 2.4 + sg), 0, sg * 7 * lis(k01(t, 138.7, 139.0)) * (1 - lis(k01(t, 139.0, 139.4))) + 3 * S(t * 1.4 + sg)],
		brasD: sg > 0 ? [-10, 24, 20] : [34, 6, 46], brasG: sg < 0 ? [-10, 24, 20] : [34, 6, 46]} as unknown as Angles4;
};
const DORE = {etal: {expo: 1.4, balance: "#ffe2b8"} as never};
const PLAN87 = plan("87", 137.11, {de: [0, 9.0, 29.2], vers: [0, 1.0, 9], fov: 52, av: 0.035}, {az: 158, flou: 0, rayon: 16, el: 30, e: DORE,
	lp: {foule: false, rebordFerme: true, sansTorchesEntree: true, sansArche: true},
	jeu: (t) => (<>
		{/* débouché chaud sur les dos (contre-jour du soir) */}
		<pointLight position={[-2, 6.5, 22.5]} color="#ffb870" intensity={75} distance={20} decay={1.6} />
		{/* le soleil bas, devant eux */}
		<HaloFX p={[-4, 20, -38]} c="#ff9020" s={22} o={0.9} />
		<HaloFX p={[-4, 20, -37]} c="#ffe0a0" s={8} o={1} />
		<Q nom="Eli" tn={ELI} t={t} p={Bd[0]} lacet={180} a={assis(t, -1)} expr="sourire" vif={1.5} />
		<Q nom="Nao" tn={NAO_GUERI} t={t} p={Bd[1]} lacet={180} a={assis(t, 1)} expr="sourire" vif={1.5} />
	</>)});

// ================================================================ 88 : la main vide sur le carnet fermé
const PC88: V3 = [-0.75, 1.42, 17.65];
const ombre88 = (y: number) => (pos: Float32Array, col: Float32Array, ta: Float32Array) => {pos.set([0.22, PC88[1] + 0.69, 17.75]); col.set([0.08, 0.03, 0, 0.6 * (1 - Math.min(1, Math.max(0, y)))]); ta[0] = 1.35;};
const PLAN88 = plan("88", 139.44, {de: [1.5, 6.2, 21.4], vers: [0.1, 1.7, 17.6], fov: 34, av: 0.06}, {az: -40, flou: 4, rayon: 2, el: 52, e: DORE,
	lp: {foule: false, rebordFerme: true, sansTorchesEntree: true, sansArche: true},
	jeu: (t) => {
		const y = 0.9 * Math.exp(-Math.max(0, t - 139.44) * 7) * Math.cos(Math.max(0, t - 139.44) * 9);
		return (<>
			<Carnet p={PC88} ry={0.18} s={1.3} ouvert={0} />
			{/* ombre de contact sous la main */}
			<Lueurs n={1} maj={ombre88(y)} melange="alpha" dur={1.1} coeur={0} />
			<MainDoigts t={t} p={[0.3 + 0.04 * S(t * 2), PC88[1] + 0.82 + Math.max(0, y), 18.25]} rot={[-Math.PI / 2, Math.PI, 0.16]} s={0.66} ferme={0.015 + 0.012 * S(t * 3)} ecart={0.085} long={1.22} />
		</>);
	}});

// ================================================================ 75 à 78
const PX = POITRINE[0];
export const PLANS_FIN: Plan[] = [
	// « Nao est tombé. » : plongée
	plan("75", 111.06, {de: [PX + 2.2, 10.2, -7.6], vers: [PX - 0.1, 1.9, 1.7], fov: 39, av: 0.03}, {az: 170, flou: 0, rayon: 7, el: 50, lp: {exalte: 0},
		jeu: (t) => <Duel t={t} nuee={0.42} />}),
	// les lumières tournent au-dessus d'Eli
	plan("76", 112.77, cam([PX, 4.7, 2.3], 14.5, 9, -2.9, 46, {av: 0.035, zooms: [113.0]}), {az: 9, flou: 0, rayon: 6, lp: {exalte: 0},
		jeu: (t) => <Duel t={t} nuee={1.05} />}),
	// elles hésitent, puis le traversent sans s'arrêter
	plan("77", 115.87, cam([PX, 3.0, 2.3], 10.5, -26, 0.4, 36, {av: 0.035, chocs: [117.6]}), {az: -26, flou: 0, rayon: 4, lp: {exalte: 0},
		jeu: (t) => <Duel t={t} nuee={0.48} />}),
	// « Alors ils sont rentrés chez eux. »
	plan("78", 119.16, {de: [PX + 3, 4.2, 18.5], vers: [PX - 0.5, 8.4, -8], fov: 58, av: 0.035}, {az: 8, flou: 0, rayon: 9, lp: {exalte: 0.25},
		jeu: (t) => <Duel t={t} nuee={2.1} />}),
	PLAN79, plan80, PLAN81A, PLAN81B, PLAN82, PLAN83, PLAN84, PLAN85, PLAN86, PLAN87, PLAN88,
];
void THREE; void Sprites; void sub; void Acteur; void Nuee47; void eliEtat; void C;
export type {Spr};
