// Grande fiche du duo Kenzo et Ambre (nouvelle chaîne, 20/12/2026), Milo comme étalon d'échelle.
// Images (P = 3 : Milo, Kenzo, Ambre) : 0 → 4P-1 en pied, lumière neutre (face, trois quarts, profil, dos) ; 4P → 8P-1 têtes, mêmes
// angles ; puis 5 gros plans d'expression par membre du duo (I_EXPR) ; puis les extras (`EXTRAS` : échelle, bustes, duo en lumière
// de scène vive façon Toromation).
// Rendu (entrée à part, sans les épisodes en cours) :
//   ../../node_modules/.bin/remotion render src/index-duo-fiche.tsx FicheDuo out/t4/duo/rendu --sequence --image-format=jpeg --concurrency=1
// puis /usr/bin/python3 outils/planche_duo.py → out/t4/duo/fiche.jpg (+ fiche-visages.jpg)
import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Tenue4, usePret4} from "./Perso4";
import {Cam4, V, V3} from "./Decor4";
import {Eclairage4} from "./Eclairage4";
import {LIEUX} from "./Decors4";
import {ECL_REF} from "./EclRef";
import {MILO} from "./Troupe4";
import type {Expr} from "./Visage4";
import {AMBRE, KENZO, TROUPE_DUO} from "./TroupeDuo";

export const FICHE_DUO: [string, string, Tenue4][] = [["Milo", "étalon (La flamme blanche)", MILO], ...TROUPE_DUO];
const P = FICHE_DUO.length, LACETS = [0, 40, 90, 180];
export const EXPR_DUO: Record<string, Expr[]> = {Kenzo: ["neutre", "sourire", "colere", "surpris", "mepris"], Ambre: ["neutre", "sourire", "colere", "surpris", "joie"]} as Record<string, Expr[]>;
const DUO = ["Kenzo", "Ambre"], NE = 5;
const I_TETES = P * 4, I_EXPR = P * 8, I_EXTRA = I_EXPR + DUO.length * NE;
type Extra = {nom: string; scene?: boolean; f: () => React.ReactElement};
const Studio: React.FC = () => (<>
	<color attach="background" args={["#2a2d36"]} />
	<hemisphereLight args={["#fff6f0", "#d8b8ac", 1.5]} />
	<directionalLight position={[6, 12, 20]} intensity={0.9} />
	<directionalLight position={[-8, 6, -14]} intensity={0.35} />
</>);
const studio = (cam: {de: V3; vers: V3; fov: number}, enfant: React.ReactNode) => (<><Studio /><Cam4 v={{de: V(...cam.de), vers: V(...cam.vers), fov: cam.fov}} k={0} t={0} />{enfant}</>);
const t0 = 1.3;
type A = React.ComponentProps<typeof Perso4>["a"];
const buste = (tenue: Tenue4, o: {lacet?: number; az?: number; a?: A; expr?: Expr; dy?: number; fov?: number} = {}) => {
	const T = tenue.taille ?? 1, az = THREE.MathUtils.degToRad(o.az ?? 0), d = 40, y = (o.dy ?? 3.9) * T;
	return studio({de: [Math.sin(az) * d, y, Math.cos(az) * d], vers: [0, y, 0], fov: (o.fov ?? 6.2) * T},
		<Perso4 nom="X" ouverts pos={[0, 0, 0]} lacet={o.lacet ?? 0} t={t0} ampl={0} {...tenue} expr={o.expr ?? "neutre"} a={o.a} />);
};
/** Le duo en lumière de scène vive : village en plein jour (soleil, contre-jour pêche) ou grande salle. */
const DuoScene: React.FC<{lieu: "village" | "salle"; az?: number; soir?: boolean}> = ({lieu, az = 0, soir}) => {
	const pret = usePret4(), t = t0, L = LIEUX[lieu], O = L.O, w = (p: V3): V3 => [p[0] + O[0], p[1] + O[1], p[2] + O[2]];
	const P0: V3 = lieu === "village" ? [-2, 0, 22] : [3.6, 0, -1.2], K: V3 = [P0[0] - 1.25, 0, P0[2]], Am: V3 = [P0[0] + 1.4, 0, P0[2] + 0.3];
	const sujet: V3 = [P0[0], 4.5, P0[2]], a = THREE.MathUtils.degToRad(az);
	const cam: V3 = [P0[0] + Math.sin(a) * 12.5, 4.9, P0[2] + Math.cos(a) * 12.5];
	// (v2) blancs neutres et peau chaude : pas de `face` lavande, ciel et débouchage neutres, pas d'ombre de soleil dure sur les bras,
	// contre-jour net (liseré), étalonnage saturé et net
	const ecl = lieu === "village" ? {amb: (soir ? "crepuscule" : "jour") as "jour" | "crepuscule", ...L.ecl, ...(soir ? ECL_REF.villeSoir : ECL_REF.villeJour),
		hemi: ["#fff4e6", "#c89a68", 1.25] as [string, string, number], cle: {c: "#fff6ea", i: 1.3, az: -35, el: 30}, contre: {c: "#fff4dc", i: 4.5, az: 160, el: 30},
		debouche: {c: "#fff0e0", i: 0.9, az: 60, el: 0}, face: {c: "#fff8f0", i: 2.2, az: 0, el: 8}, ombreSoleil: false,
		etal: {expo: 1.16, sat: 0.6, contraste: 0.12, ombres: ["#4a3020", 0.03] as [string, number], lumieres: ["#fff4e0", 0.02] as [string, number], pastel: 0.02, balance: "#ffffff", halo: 0.9}}
		: {amb: "salle" as const, ...L.ecl, ...ECL_REF.salleJour};
	return (<>
		<Cam4 v={{de: V(...w(cam)), vers: V(...w([P0[0], 3.75, P0[2]])), fov: 36}} k={0} t={t} />
		<Eclairage4 {...ecl} cible={w(sujet)} sujets={[new THREE.Vector3(...w([K[0], 4.6, K[2]])), new THREE.Vector3(...w([Am[0], 4.4, Am[2]]))]} rayon={3.2} flou={1.4} net={new THREE.Vector3(...w(sujet))} />
		<group position={O}><L.Comp t={t} /></group>
		{pret && <>
			<Perso4 nom="K" ouverts pos={w(K)} lacet={14} t={t} ampl={0} {...KENZO} expr="neutre" a={{brasD: [8, 4], brasG: [4, 2]}} />
			<Perso4 nom="A" ouverts pos={w(Am)} lacet={-18} t={t} ampl={0} {...AMBRE} expr="sourire" a={{brasG: [8, -6], brasD: [6, 4]}} />
		</>}
	</>);
};
const EXTRAS: Extra[] = [
	// 0 : échelle (Milo, Kenzo, Ambre) ; 1 : les mêmes de dos
	{nom: "echelle", f: () => studio({de: [0, 3.2, 80], vers: [0, 3.2, 0], fov: 7.6}, <>{[MILO, KENZO, AMBRE].map((t, j) => <Perso4 key={j} nom={"E" + j} ouverts pos={[(j - 1) * 2.8, 0, 0]} lacet={0} t={t0} ampl={0} {...t} expr="neutre" />)}</>)},
	{nom: "echelle-dos", f: () => studio({de: [0, 3.2, 80], vers: [0, 3.2, 0], fov: 7.6}, <>{[MILO, KENZO, AMBRE].map((t, j) => <Perso4 key={j} nom={"E" + j} ouverts pos={[(1 - j) * 2.8, 0, 0]} lacet={180} t={t0} ampl={0} {...t} expr="neutre" />)}</>)},
	// 2-5 : bustes (chaîne et plaque de Kenzo, revers ; collier d'Ambre ; chignon de 3/4 dos ; bracelet)
	{nom: "kenzo-buste", f: () => buste(KENZO, {az: 30, dy: 3.6, fov: 5.6})},
	{nom: "ambre-buste", f: () => buste(AMBRE, {az: -30, dy: 3.6, fov: 5.6})},
	{nom: "ambre-chignon", f: () => buste(AMBRE, {az: 140, dy: 4.4, fov: 4.4})},
	{nom: "ambre-bracelet", f: () => buste(AMBRE, {az: 80, dy: 2.3, fov: 4})},
	// 6 : le duo en lumière de scène (village plein jour, de face)
	{nom: "duo-jour", scene: true, f: () => <DuoScene lieu="village" />},
];
export const N_FICHE_DUO = I_EXTRA + EXTRAS.length;

const Neutre: React.FC<{f: number}> = ({f}) => {
	const pret = usePret4();
	if (!pret) return <Studio />;
	if (f < I_EXPR) {
		const enPied = f < I_TETES, k = f % I_TETES, i = k >> 2, [, , tenue] = FICHE_DUO[i], lacet = LACETS[k % 4], T = tenue.taille ?? 1;
		const v = enPied ? {de: [0, 2.95 * T, 70] as V3, vers: [0, 2.95 * T, 0] as V3, fov: 5.6 * T} : {de: [0, 4.42 * T, 40] as V3, vers: [0, 4.42 * T, 0] as V3, fov: 3.4 * T};
		return studio(v, <Perso4 nom="T" ouverts pos={[0, 0, 0]} lacet={lacet} t={t0} ampl={0} {...tenue} expr="neutre" />);
	}
	const j = f - I_EXPR, nom = DUO[Math.floor(j / NE)], tenue = nom === "Kenzo" ? KENZO : AMBRE, e = EXPR_DUO[nom][j % NE], T = tenue.taille ?? 1;
	return studio({de: [4 * T, 4.42 * T, 39.8], vers: [0, 4.42 * T, 0], fov: 3.1 * T}, <Perso4 nom="E" ouverts pos={[0, 0, 0]} lacet={0} t={t0} ampl={0} {...tenue} expr={e} />);
};

export const FicheDuo: React.FC = () => {
	const f = Math.min(useCurrentFrame(), N_FICHE_DUO - 1);
	const ex = f >= I_EXTRA ? EXTRAS[f - I_EXTRA] : null;
	return (
		<AbsoluteFill style={{backgroundColor: "#2a2d36"}}>
			{ex && ex.scene ? (
				<ThreeCanvas width={1080} height={1080} shadows dpr={1} gl={{antialias: false}}>{ex.f()}</ThreeCanvas>
			) : (
				<ThreeCanvas width={1080} height={1080} dpr={1} gl={{antialias: true, toneMapping: THREE.NoToneMapping}}>{ex ? <ExtraStudio e={ex} /> : <Neutre f={f} />}</ThreeCanvas>
			)}
		</AbsoluteFill>
	);
};
const ExtraStudio: React.FC<{e: Extra}> = ({e}) => {const pret = usePret4(); return pret ? e.f() : <Studio />;};
export const NOMS_EXTRAS_DUO = EXTRAS.map((e) => e.nom);
export const INDEX_DUO = {I_TETES, I_EXPR, I_EXTRA, P, NE};
