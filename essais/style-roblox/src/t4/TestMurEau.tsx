// Contrôle du décor « Le mur d'eau » (v01, 16/12/2026) : une image par vue, cadrages proches des plans prévus
// (episodes/v01-mur-eau/plan-fabrication.md). Coordonnées des vues en repère LOCAL du lieu (ajoutées à MUR.O).
// Rendu : ../../node_modules/.bin/remotion render src/index.ts TestMurEau out/t4/ville/decor --sequence --image-format=jpeg --concurrency=1
// puis python3 outils/planche_mureau.py → out/t4/ville/decor-*.jpg ; `--props='{"vue":{…}}'` remplace le cadrage d'une vue.
import React from "react";
import {AbsoluteFill, getInputProps, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Perso4Props, Tenue4, usePret4} from "./Perso4";
import {Cam4, V3, Vue4} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {DoucheSable, ECL_MUR, LieuMurEau, MotBulles, MotSable, MUR, PropsMurEau} from "./LieuMurEau";
import {FAMILLE_EAU, GARDIEN_ARME, LEO, MAIRE_JUMELLES, NINA, NINA_V2, PAPI_CANNE, figurantVille, pompier} from "./TroupeVille";
import {Homard, JetEau, Tuyau} from "./AccessoiresVille";
/** Bout de la lance d'un pompier (bras tendus devant) : position au sol P, lacet en degrés. */
const bec = (P: V3, lacet: number): V3 => {const a = lacet * Math.PI / 180; return [P[0] + Math.sin(a) * 2.5, 3.55, P[2] + Math.cos(a) * 2.5];};
const POMP: [V3, number][] = [[[7.8, 0, -18.6], -112], [[9.7, 0, -19.4], -108], [[11.5, 0, -18.4], -104]];
const HOM: V3 = [3.4, 0, -23.2];

type Acteur = {tenue: Tenue4; pos: V3; lacet: number; a?: Perso4Props["a"]; expr?: Perso4Props["expr"]; regard?: [number, number]};
export type VueMur = {nom: string; de: V3; vers: V3; fov?: number; flou?: number; ecl: Partial<Eclairage4Props>; lieu?: Partial<PropsMurEau>; acteurs?: Acteur[]; sujet?: V3; rayon?: number;
	extra?: (t: number) => React.ReactNode};
const A = (tenue: Tenue4, p: V3, lacet: number, a?: Perso4Props["a"], expr: Perso4Props["expr"] = "neutre", regard?: [number, number]): Acteur => ({tenue, pos: p, lacet, a, expr, regard});
const BRAS = {brasD: [6, 8] as [number, number], brasG: [6, 8] as [number, number]};
const C = MUR.cachette, cz = C.z;
const W = (o: V3): V3 => [o[0] + MUR.O[0], o[1] + MUR.O[1], o[2] + MUR.O[2]];

export const VUES_MUR: VueMur[] = [
	// 1a : la ville coupée en deux, frontière au centre
	{nom: "1a-ville", de: [-4.5, 52, 72], vers: [1.5, 0, -30], fov: 56, ecl: ECL_MUR.sable},
	// 1b : la rue de sable le long du mur, gens du sable
	{nom: "1b-rue-sable", de: [-6.5, 4.6, 37], vers: [-4.0, 4.2, -10], fov: 48, ecl: ECL_MUR.sable, sujet: [-6, 4.5, 18], rayon: 5,
		acteurs: [A(figurantVille(1, "sable"), [-6.5, 0, 20], 170), A(figurantVille(2, "sable"), [-4.2, 0, 14], 10), A(figurantVille(5, "sable"), [-8.8, 0, 9], 160), A(figurantVille(6, "sable"), [-3.4, 0, 4], 200)]},
	// 5a : la même rue sous l'eau, famille et passants
	{nom: "5a-rue-eau", de: [9.5, 4.6, 34], vers: [5, 4.0, -10], fov: 48, ecl: ECL_MUR.eau, sujet: [6, 4.5, 18], rayon: 5,
		acteurs: [A(FAMILLE_EAU[0], [6.2, 0, 19], 190, BRAS, "sourire"), A(FAMILLE_EAU[1], [8.4, 0, 18], 170, BRAS, "sourire"), A(FAMILLE_EAU[2], [7.3, 0, 21], 175, BRAS, "joie"), A(figurantVille(4, "eau"), [3.6, 0, 8], 10), A(figurantVille(7, "eau"), [9.6, 0, 4], 200)]},
	// 2a : contre-plongée le long du mur jusqu'aux nuages
	{nom: "2a-mur-nuages", de: [-7.5, 1.3, 18], vers: [-1.5, 48, -32], fov: 70, ecl: ECL_MUR.sable},
	// 2b : le panneau rouge en gros plan, poissons derrière
	{nom: "2b-panneau", de: [-7.6, 3.7, 12.9], vers: [-1.7, 3.3, 8.8], fov: 34, flou: 4, ecl: ECL_MUR.sable, sujet: [-1.7, 3.3, 9]},
	// 4b : Léo sous la douche de sable
	{nom: "4b-douche", de: [-10.5, 4.6, 29], vers: [-6.5, 3.8, 22], fov: 38, flou: 3, ecl: ECL_MUR.sable, sujet: [-6.5, 4.6, 22], rayon: 3,
		acteurs: [A(LEO, [-6.5, 0, 22], -30, {brasD: [150, -10, 40], brasG: [8, 10]}, "douleur")], extra: (t) => <DoucheSable p={[-6.5, 6.9, 22]} t={t} />},
	// 6a : la caserne, pompiers qui arrosent un homard blasé
	{nom: "6a-caserne", de: [4.6, 4.2, -34], vers: [7.6, 2.6, -20.5], fov: 58, ecl: ECL_MUR.eau, sujet: [9.6, 4.4, -19], rayon: 6,
		acteurs: POMP.map(([P, l], i) => A(pompier(i + 1), P, l, {brasD: [82, -6, 12], brasG: [74, -24, 52]}, i === 2 ? "surpris" : "determine")),
		extra: (t) => <>
			<Homard p={HOM} lacet={70} t={t} taille={1.7} blase={0.65} />
			{POMP.map(([P, l], i) => <JetEau key={i} de={bec(P, l)} vers={[HOM[0] + 0.6, 1.4 + i * 0.4, HOM[2] + 0.8 - i * 0.6]} t={t + i * 0.37} />)}
			{POMP.map(([P], i) => <Tuyau key={`t${i}`} pts={[[P[0] + 0.3, 1.6, P[2] - 0.2], [P[0] + 0.6, 0.12, P[2] - 0.6], [P[0] + 1.6 + i * 0.3, 0.12, P[2] + 1.4], [12.2, 0.12, -12.6 + i * 0.4]]} />)}
		</>},
	// 8a : contrechamp à travers le mur : Nina vue depuis le côté sable (cachette, jour)
	{nom: "8a-nina-a-travers", de: [-6.2, 4.9, -160.2], vers: [1.8, 4.7, -160.8], fov: 30, flou: 4, ecl: ECL_MUR.eau, sujet: [1.8, 4.7, -160.8], rayon: 2.6,
		acteurs: [A(NINA, C.nina, -90, BRAS, "sourire", [0, 0])]},
	// 8c : Léo vu depuis l'eau, bouche ouverte
	{nom: "8c-leo-depuis-eau", de: [6.2, 4.9, -161.4], vers: [-2.0, 4.7, -160.8], fov: 30, flou: 4, ecl: ECL_MUR.sable, sujet: [-2.0, 4.7, -160.8], rayon: 2.6,
		acteurs: [A(LEO, C.leo, 90, BRAS, "surpris")]},
	// cachette de jour : les deux face à face à travers l'eau, de profil
	{nom: "cachette-jour", de: [-8.4, 6.4, -147.5], vers: [-0.2, 3.4, -162], fov: 48, flou: 2, ecl: ECL_MUR.sable, sujet: [0, 4.6, -160.8], rayon: 4,
		acteurs: [A(LEO, C.leo, 90, BRAS, "sourire"), A(NINA, C.nina, -90, BRAS, "rire")]},
	// cachette à minuit : barrières, lanterne, gardien endormi, méduses, lune qui ondule
	{nom: "cachette-nuit", de: [-8.4, 6.4, -147.5], vers: [-0.2, 3.8, -162], fov: 48, flou: 2, ecl: ECL_MUR.nuit, lieu: {nuit: true, barrieres: true, lanterne: 1, heure: 24}, sujet: [0, 4.6, -160.8], rayon: 4,
		acteurs: [A(LEO, C.leo, 90, {brasG: [70, 6, 30], brasD: [6, 8]}, "determine"), A(NINA, C.nina, -90, {brasD: [70, 6, 30], brasG: [6, 8]}, "determine")]},
	// 19b : Nina qui attend la nuit, éclairée par les méduses, la lune au-dessus
	{nom: "19b-nina-nuit", de: [-6.5, 3.0, -159.6], vers: [1.8, 7.4, -161.6], fov: 50, flou: 2, ecl: ECL_MUR.nuit, lieu: {nuit: true, barrieres: true, lanterne: 1}, sujet: [1.8, 4.7, -160.8], rayon: 3,
		acteurs: [A(NINA, C.nina, -90, BRAS, "triste")]},
	// 14a : gros plan du cœur gravé (1526)
	{nom: "14a-coeur", de: [-3.9, 1.2, -161.6], vers: [-1.65, 0.8, -162.4], fov: 30, flou: 6, ecl: ECL_MUR.sable, sujet: [-1.65, 0.8, -162.4]},
	// 10b : NINA écrit en bulles, lu depuis le côté sable
	{nom: "10b-bulles-nina", de: [-8.4, 5.4, -160.6], vers: [1.2, 5.6, -160.6], fov: 40, flou: 2, ecl: ECL_MUR.eau, sujet: [1.8, 4.7, -160.8], rayon: 3,
		acteurs: [A(NINA, [2.4, 0, -158.9], -110, BRAS, "sourire")], extra: (t) => <MotBulles texte="NINA" p={[0.9, 6.5, -160.9]} de={[2.2, 4.4, -159.2]} t={t} k={1} h={0.85} lacet={-90} />},
	// 18a : CE SOIR. MINUIT.
	{nom: "18a-bulles-minuit", de: [-9.4, 5.2, -160.4], vers: [1.2, 5.4, -160.4], fov: 42, flou: 2, ecl: ECL_MUR.eau, sujet: [2.4, 4.7, -158.4], rayon: 3,
		acteurs: [A(NINA, [2.6, 0, -157.8], -120, BRAS, "peur")], extra: (t) => <MotBulles texte={"CE SOIR.\nMINUIT."} p={[0.9, 6.3, -160.6]} de={[2.4, 4.4, -158]} t={t} k={1} h={0.55} lacet={-90} />},
	// 9b : SALUT tracé dans le sable, vue de dessus
	{nom: "9b-salut-sable", de: [-4.6, 7.0, -153.4], vers: [-4.4, 0, -155.4], fov: 44, ecl: ECL_MUR.sable, sujet: [-4.4, 0.5, -155.4],
		extra: () => <MotSable texte="SALUT" p={[-4.4, 0, -155.4]} h={1.3} lacet={0} />},
	// 15a : le maire derrière la dune, jumelles
	{nom: "15a-maire-dune", de: [-10.5, 14.2, 73], vers: [-19, 15.2, 66], fov: 36, flou: 3, ecl: ECL_MUR.sable, sujet: [-19, 16.3, 66], rayon: 3,
		acteurs: [A(MAIRE_JUMELLES(1) as Tenue4, [-19, 11.3, 66], 70, {brasD: [62, -28, 96], brasG: [62, -28, 96]}, "mepris")]},
	// 3b / 16a : papi devant sa maison ; le gardien aux barrières
	{nom: "3b-papi", de: [-6.2, 4.7, 12.6], vers: [-11.2, 4.3, 20], fov: 38, flou: 3, ecl: ECL_MUR.sable, sujet: [-11.4, 4.5, 20], rayon: 3,
		acteurs: [A(PAPI_CANNE as Tenue4, [-11.2, 0, 20], 145, {brasD: [10, 6], brasG: [150, 10, 20]}, "determine")]},
	{nom: "16a-gardien", de: [-12, 4.4, -140], vers: [-5, 3.4, -150], fov: 44, ecl: ECL_MUR.sable, lieu: {barrieres: true}, sujet: [-6.4, 4.6, -147.4], rayon: 3,
		acteurs: [A(GARDIEN_ARME(0, 0) as Tenue4, [-6.4, 0, -147.4], -37, {brasD: [8, 6], brasG: [10, 8]}, "determine")]},
	// ---- planche Nina v3 (16/12/2026) : gros plans à travers le mur, papi, mot dans le sable
	{nom: "nina-mur-jour", de: [-5.4, 4.95, -160.3], vers: [1.8, 4.75, -160.8], fov: 28, flou: 4, ecl: ECL_MUR.eau, sujet: [1.8, 4.7, -160.8], rayon: 2.6,
		acteurs: [A(NINA, C.nina, -84, BRAS, "sourire")]},
	{nom: "nina-mur-nuit", de: [-5.4, 4.6, -160.3], vers: [1.8, 5.1, -160.8], fov: 32, flou: 3, ecl: ECL_MUR.nuit, lieu: {nuit: true}, sujet: [1.8, 4.7, -160.8], rayon: 2.6,
		acteurs: [A(NINA, C.nina, -84, BRAS, "triste")]},
	{nom: "papi-gp", de: [-7.6, 4.75, 14.6], vers: [-11.2, 4.45, 20], fov: 30, flou: 5, ecl: ECL_MUR.sable, sujet: [-11.2, 4.6, 20], rayon: 2.4,
		acteurs: [A(PAPI_CANNE as Tenue4, [-11.2, 0, 20], 145, {brasD: [10, 6], brasG: [8, 8]}, "neutre")]},
	{nom: "sable-plongee", de: [-4.5, 9.6, -154.4], vers: [-4.5, 0, -155.45], fov: 26, ecl: ECL_MUR.sable, sujet: [-4.4, 0.3, -155.4], extra: () => <MotSable texte="SALUT" p={[-4.4, 0, -155.4]} h={0.55} />},
	{nom: "sable-rasant", de: [-5.3, 1.25, -151.7], vers: [-4.4, 0.0, -155.4], fov: 32, flou: 3, ecl: ECL_MUR.sable, sujet: [-4.4, 0.1, -155.4], extra: () => <MotSable texte="SALUT" p={[-4.4, 0, -155.4]} h={0.55} />},
	{nom: "sable-trace-50", de: [-4.5, 9.6, -154.4], vers: [-4.5, 0, -155.45], fov: 26, ecl: ECL_MUR.sable, sujet: [-4.4, 0.3, -155.4], extra: () => <MotSable texte="SALUT" p={[-4.4, 0, -155.4]} h={0.55} k={0.5} />},
	{nom: "sable-efface-30", de: [-4.5, 9.6, -154.4], vers: [-4.5, 0, -155.45], fov: 26, ecl: ECL_MUR.sable, sujet: [-4.4, 0.3, -155.4], extra: () => <MotSable texte="SALUT" p={[-4.4, 0, -155.4]} h={0.55} efface={0.3} />},
	{nom: "sable-efface-60", de: [-4.5, 9.6, -154.4], vers: [-4.5, 0, -155.45], fov: 26, ecl: ECL_MUR.sable, sujet: [-4.4, 0.3, -155.4], extra: () => <MotSable texte="SALUT" p={[-4.4, 0, -155.4]} h={0.55} efface={0.6} />},
	{nom: "sable-efface-90", de: [-4.5, 9.6, -154.4], vers: [-4.5, 0, -155.45], fov: 26, ecl: ECL_MUR.sable, sujet: [-4.4, 0.3, -155.4], extra: () => <MotSable texte="SALUT" p={[-4.4, 0, -155.4]} h={0.55} efface={0.9} />},
];

const Scene: React.FC<{v: VueMur}> = ({v}) => {
	const pret = usePret4(), t = 1.3, avant = (getInputProps() as {nina?: string}).nina === "v2";
	const acteurs = v.acteurs?.map((a) => (avant && a.tenue === NINA ? {...a, tenue: NINA_V2} : a));
	v = {...v, acteurs};
	const vue: Vue4 = {de: new THREE.Vector3(...W(v.de)), vers: new THREE.Vector3(...W(v.vers)), fov: v.fov ?? 40};
	const s = new THREE.Vector3(...W(v.sujet ?? v.vers));
	return (
		<>
			<Cam4 v={vue} k={0} t={t} />
			<Eclairage4 amb="jour" {...v.ecl} cible={W(v.sujet ?? v.vers)} sujets={v.acteurs?.length ? [s] : []} rayon={v.rayon ?? 3} flou={v.flou ?? 0} net={s} {...(getInputProps() as Partial<Eclairage4Props>)} />
			<group position={MUR.O}>
				<LieuMurEau t={t} {...v.lieu} />
				{v.extra?.(t)}
			</group>
			{pret && v.acteurs?.map((a, i) => <Perso4 key={i} nom={"A" + i} ouverts pos={W(a.pos)} lacet={a.lacet} t={t} ampl={0} {...a.tenue} expr={a.expr ?? "neutre"} a={a.a} regard={a.regard} />)}
		</>
	);
};
export const N_TEST_MUR = VUES_MUR.length;
export const TestMurEau: React.FC = () => {
	const f = useCurrentFrame(), ip = getInputProps() as {vue?: Partial<VueMur>; nom?: string};
	const base = ip.nom ? VUES_MUR.find((v) => v.nom === ip.nom)! : VUES_MUR[Math.min(f, VUES_MUR.length - 1)];
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
				<Scene v={{...base, ...(ip.vue ?? {})}} />
			</ThreeCanvas>
		</AbsoluteFill>
	);
};
