// Banc d'essai des effets de « La deuxième vie » (FXDeuxiemeVie.tsx, 17/12/2026), en situation : place du cristal de jour (sans
// figurants pour la vitesse), salle du trône pour la pointe d'épée, village en feu de nuit.
// Planche : remotion render src/index.ts TestFXDV out/t4/deuxieme-vie/fx/img --sequence --image-format=jpeg --concurrency=2
//   puis /usr/bin/python3 outils/planche_fxdv.py → out/t4/deuxieme-vie/fx/planche.jpg
// Mouvement : remotion render src/index.ts TestFXDVAnim out/t4/deuxieme-vie/fx/<effet>.mp4 --props='{"effet":"boule"}' --frames=0-<n>
import React from "react";
import {AbsoluteFill, getInputProps, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Perso4Props, Tenue4, repereMain4, usePret4} from "./Perso4";
import {Cam4, V3, Vue4} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {LIEUX} from "./Decors4";
import {DV, flashPlace} from "./LieuxDeuxiemeVie";
import {AUREL, KAEL, KAEL_ROI, VAREN} from "./TroupeDeuxiemeVie";
import {pose} from "./Poses4";
import {BouleFeuDV, ECL_VILLAGE_FEU, FlammePoingDV, FlashCristalDV, GerbeFontaineDV, ImpactFeuDV, PointeEpeeDV, TrajFantomeDV, VILLAGE_FEU, VillageEnFeu, dureeVol, secousseFeu} from "./FXDeuxiemeVie";

type Acteur = Perso4Props;
type Cadre = {de: V3; vers: V3; fov?: number; flou?: number};
type Effet = {lieu: "dvPlace" | "dvTrone" | "feu"; duree: number; instants: number[]; cam: (t: number) => Cadre; scene: (t: number) => {fx: React.ReactNode; acteurs?: Acteur[]; props?: Record<string, unknown>; ecl?: Partial<Eclairage4Props>}; sujet: V3};
const lis = (k: number) => {const x = Math.min(1, Math.max(0, k)); return x * x * (3 - 2 * x);};
const P = (tenue: Tenue4, nom: string, pos: V3, lacet: number, a?: Perso4Props["a"], expr: Perso4Props["expr"] = "neutre"): Acteur => ({...tenue, nom, pos, lacet, t: 1.3, a, expr, ouverts: true, ampl: 0});
const main = (p: Acteur): V3 => {const v = new THREE.Vector3().setFromMatrixPosition(repereMain4(p, -1)); return [v.x, v.y, v.z];};
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// duel : Varen à gauche, Kael à droite, boule de gauche à droite, impact derrière Kael
const VAREN_LANCE = P(VAREN, "varen", [-2.9, 0, 0], 62, {brasD: [92, 8, 12], brasG: [20, 10]}, "colere");
const KAEL_DUEL = P(KAEL, "kael", [3.0, 0, 2.4], -58, {brasD: [10, 8], brasG: [10, 8]}, "determine");
const MAIN_V = add(main(VAREN_LANCE), [0.5, 0.1, 0.1]);
const CIBLE: V3 = [5.2, 0, -2.4];
const T_VOL = dureeVol(MAIN_V, CIBLE, 25);
const CAM_DUEL: Cadre = {de: [0.2, 5.0, 17.5], vers: [0.2, 3.7, 0.8], fov: 54, flou: 1.2};
const VAREN_POING = P(VAREN, "varen", [-6, 0, 1], 35, {...pose("poingLeve", 0)}, "moqueur");
const mains = (p: Acteur): V3[] => [1, -1].map((c) => {const v = new THREE.Vector3().setFromMatrixPosition(repereMain4(p, c as 1 | -1)); return [v.x, v.y, v.z] as V3;});
const POING = add(mains(VAREN_POING).sort((a, b) => b[1] - a[1])[0], [0, 0.35, 0.25]);
const E = 2.5;
const PL = DV.place;

export const EFFETS_DV: Record<string, Effet> = {
	boule: {lieu: "dvPlace", duree: 1.9, instants: [0.12, 0.27, 0.42, 0.62, 0.75, 1.05], sujet: [0, 4, 1], cam: (t) => ({...CAM_DUEL, de: add(CAM_DUEL.de, secousseFeu(t - 0.3 - T_VOL, 0.6))}),
		scene: (t) => ({acteurs: [VAREN_LANCE, KAEL_DUEL], fx: <>
			<BouleFeuDV de={MAIN_V} vers={CIBLE} age={t - 0.3} />
			<ImpactFeuDV p={CIBLE} age={t - 0.3 - T_VOL} />
		</>})},
	impact: {lieu: "dvPlace", duree: 3.2, instants: [0.12, 0.2, 0.35, 0.65, 1.3, 3.0], sujet: [0, 2, 4], cam: (t) => ({de: add([3.5, 4.4, 17], secousseFeu(t - 0.1)), vers: [0, 1.8, 4], fov: 48, flou: 1}),
		scene: (t) => ({fx: <ImpactFeuDV p={[0, 0, 4]} age={t - 0.1} />})},
	fantome: {lieu: "dvPlace", duree: 1.9, instants: [0.12, 0.3, 0.5, 0.8, 1.05, 1.3], sujet: [0, 4, 1], cam: () => CAM_DUEL,
		scene: (t) => ({acteurs: [VAREN_LANCE, KAEL_DUEL], fx: <>
			<TrajFantomeDV de={MAIN_V} vers={CIBLE} age={t} />
			<BouleFeuDV de={MAIN_V} vers={CIBLE} age={t - 0.7} />
			<ImpactFeuDV p={CIBLE} age={t - 0.7 - T_VOL} />
		</>})},
	poing: {lieu: "dvPlace", duree: 3.6, instants: [0.07, 0.25, 0.9, 1.7, 2.1, 3.0], sujet: [-6, 4.7, 1], cam: () => ({de: add(POING, [3.8, -0.6, 11]), vers: add(POING, [0.9, -1.2, 0]), fov: 40, flou: 3}),
		scene: (t) => ({acteurs: [{...VAREN_POING, expr: t < 1.6 ? "moqueur" : "choque"}], fx: <FlammePoingDV p={POING} age={t} eteint={1.6} />,
			props: t > 1.5 ? {couleur: "gris", k: Math.max(0, 1 - (t - 1.5) * 0.8)} : {}, ecl: t > 1.5 ? flashPlace("gris", Math.max(0, 1 - (t - 1.5) * 0.8)) : undefined})},
	epee: {lieu: "dvTrone", duree: 1.6, instants: [0.12, 0.17, 0.24, 0.45, 1.0, 1.5], sujet: [0, E + 4.6, -35.5], cam: (t) => ({de: [3.6, E + 5.0, -27.6 + t * 0.3], vers: [0.2, E + 4.1, -35.2], fov: 34, flou: 4}),
		scene: (t) => ({acteurs: [P({...KAEL_ROI, extraBuste: <>{KAEL_ROI.extraBuste}<PointeEpeeDV local p={[0.08, 1.1, 0.52]} dir={[-0.45, 0.5, 1]} k={lis((t - 0.1) / 0.12)} age={t - 0.1} /></>}, "kael", [0, E, -35.5], 12, {brasD: [14, 14], brasG: [14, 14]}, t > 0.1 ? "choque" : "sourire")], fx: null})},
	cristal: {lieu: "dvPlace", duree: 4.5, instants: [0.06, 0.3, 1.55, 1.75, 3.06, 3.4], sujet: [-2.3, 6.2, PL.cristal[2] + 2.2], cam: () => ({de: [-4.5, 6.6, PL.cristal[2] + 16], vers: [0.2, 6.8, PL.cristal[2]], fov: 50, flou: 1}),
		scene: (t) => {
			const i = Math.min(2, Math.floor(t / 1.5)), c = (["gris", "bleu", "or"] as const)[i], a = t - i * 1.5, k = Math.max(0, Math.min(1, a / 0.08)) * (1 - 0.3 * Math.min(1, a));
			return {acteurs: [P(AUREL, "aurel", [-2.3, 1.5, PL.cristal[2] + 2.2], -25, {brasG: [62, 55, 10], brasD: [6, 8]}, "surpris")], props: {couleur: c, k}, ecl: flashPlace(c, k),
				fx: <FlashCristalDV p={add(PL.cristal, [0, 9.5, 0])} couleur={c} age={a} />};
		}},
	fontaine: {lieu: "dvPlace", duree: 2.2, instants: [0.06, 0.16, 0.3, 0.55, 0.85, 1.5], sujet: [10, 2, 4], cam: () => ({de: [2.5, 5.6, 13.5], vers: [9.6, 2.2, 4], fov: 38, flou: 1.2}),
		scene: (t) => ({fx: <GerbeFontaineDV p={add(PL.fontaine, [-0.6, 0.95, 0.4])} age={t - 0.05} dir={[1, 0, 0]} />})},
	village: {lieu: "feu", duree: 4, instants: [0.5, 1.9, 2.5, 3.6], sujet: VILLAGE_FEU.kael, cam: (t) => {
		const V = VILLAGE_FEU.vues;
		if (t < 2) return {de: add(V.loin.de, [t * 0.15, 0, -t * 0.4]), vers: V.loin.vers, fov: V.loin.fov, flou: 0.5};
		if (t < 3) return {de: add(V.moyen.de, [-(t - 2) * 1.5, 0, 0]), vers: V.moyen.vers, fov: V.moyen.fov};
		return {de: add(V.rue.de, [0, 0, -(t - 3) * 1.2]), vers: V.rue.vers, fov: V.rue.fov};
	}, scene: (t) => ({acteurs: t < 2 ? [P(KAEL, "kael", VILLAGE_FEU.kael, 180, {brasD: [6, 8], brasG: [6, 8]}, "horreur")] : [], fx: null, ecl: ECL_VILLAGE_FEU})},
};
export const ORDRE_FX = ["boule", "impact", "fantome", "poing", "epee", "cristal", "fontaine", "village"];
const LISTE = ORDRE_FX.flatMap((e) => EFFETS_DV[e].instants.map((t) => [e, t] as [string, number]));
export const N_TEST_FXDV = LISTE.length;

const Scene: React.FC<{effet: string; t: number}> = ({effet, t}) => {
	const pret = usePret4(), E2 = EFFETS_DV[effet], c = E2.cam(t), sc = E2.scene(t);
	const L = E2.lieu === "feu" ? {O: VILLAGE_FEU.O, ecl: ECL_VILLAGE_FEU} : LIEUX[E2.lieu], O = L.O;
	const w = (p: V3): V3 => [p[0] + O[0], p[1] + O[1], p[2] + O[2]];
	const vue: Vue4 = {de: new THREE.Vector3(...w(c.de)), vers: new THREE.Vector3(...w(c.vers)), fov: c.fov ?? 40};
	const s = new THREE.Vector3(...w(E2.sujet));
	const Lieu = E2.lieu === "feu" ? null : (LIEUX[E2.lieu].Comp as React.FC<Record<string, unknown>>);
	return (
		<>
			<Cam4 v={vue} k={0} t={t} />
			<Eclairage4 amb="jour" {...(sc.ecl ?? L.ecl)} cible={w(E2.sujet)} sujets={sc.acteurs?.length ? [s] : []} rayon={3} flou={c.flou ?? 0} net={s} />
			<group position={O}>
				{Lieu ? <Lieu t={1.3 + t} figurants={false} {...sc.props} /> : <VillageEnFeu t={t + 3} />}
				{sc.fx}
				{pret && sc.acteurs?.map((a, i) => <Perso4 key={i} {...a} t={1.3 + t} />)}
			</group>
		</>
	);
};
export const TestFXDV: React.FC = () => {
	const f = useCurrentFrame(), [e, t] = LISTE[Math.min(f, LISTE.length - 1)];
	return <AbsoluteFill style={{backgroundColor: "#000"}}><ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}><Scene effet={e} t={t} /></ThreeCanvas></AbsoluteFill>;
};
export const TestFXDVAnim: React.FC = () => {
	const f = useCurrentFrame(), ip = getInputProps() as {effet?: string};
	return <AbsoluteFill style={{backgroundColor: "#000"}}><ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}><Scene effet={ip.effet ?? "boule"} t={f / 30} /></ThreeCanvas></AbsoluteFill>;
};
