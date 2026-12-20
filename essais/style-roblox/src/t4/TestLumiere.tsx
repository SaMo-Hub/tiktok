// Contrôle de la lumière t4 (Eclairage4, 15/12/2026). Une image par vue.
// Images 0 à 7 : un plan par ambiance, cadré comme l'image de référence out/t4/ref/lumiere/ref-<nom>.jpg (planches comparées).
// Images 8 et suivantes : chaque ambiance × (Milo, Milo en uniforme, Côme) × (buste, en pied).
// Rendu : ../../node_modules/.bin/remotion render src/index.ts TestLumiere out/t4/lumiere --sequence --image-format=jpeg
import React from "react";
import {AbsoluteFill, getInputProps, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Perso4Props, Tenue4, usePret4} from "./Perso4";
import {Bougie, Cam4, Orbe, SALLE, Salle, V, V3, Vue4, lumi} from "./Decor4";
import {COME, GARDE, MILO, MILO_MAGE} from "./Troupe4";
import {Chaumiere, CH0, Rempart, VIDE0, Vide} from "./Lieux4";
import {Ambiance, Eclairage4, Eclairage4Props} from "./Eclairage4";
import {halo} from "./Tex4";

type Lieu = "chaumiere" | "salle" | "rempart" | "vide";
type Vue = {
	nom: string; amb: Ambiance; lieu: Lieu; tenue: Tenue4; pos: V3; lacet: number; a?: Perso4Props["a"]; cou?: [number, number, number];
	vue: Vue4; sujet: V3; rayon?: number; flou?: number; ecl?: Partial<Eclairage4Props>; orbeMain?: V3; figurants?: boolean;
};
const ORIG: Record<Lieu, V3> = {chaumiere: [CH0[0], 0, 0], salle: [0, 0, 8], rempart: [908, 0, 4], vide: [VIDE0[0], 0, 0]};
/** Au rempart, dos au mur (lacet 180, caméra côté mur) : le ciel occupe l'arrière-plan (nuit, pouvoir, crépuscule). */
const CIEL: V3 = [908, 0, 24];
/** Bout de la main droite (brasD) d'un personnage, mêmes pivots que Perso4 : épaule à (-1,5 ; 3,9), bras de 1,9. */
const main = (pos: V3, lacet: number, ang: [number, number], au = 2.25): V3 => {
	const v = new THREE.Vector3(0, -au, 0).applyEuler(new THREE.Euler(THREE.MathUtils.degToRad(-ang[0]), 0, THREE.MathUtils.degToRad(-(ang[1] + 1.5))));
	v.add(new THREE.Vector3(-1.5, 3.9, 0)).applyAxisAngle(new THREE.Vector3(0, 1, 0), THREE.MathUtils.degToRad(lacet));
	return [pos[0] + v.x, pos[1] + v.y, pos[2] + v.z];
};
const LIEU_AMB: Record<Ambiance, Lieu> = {bougies: "chaumiere", salle: "salle", jour: "rempart", nuit: "rempart", pouvoir: "rempart", crepuscule: "rempart", vide: "vide"};
const plus = (a: V3, x: number, y: number, z: number): V3 => [a[0] + x, a[1] + y, a[2] + z];

// ---------------------------------------------------------------- plans comparés à la référence
const CH: V3 = plus(ORIG.chaumiere, -1.2, 0, 2.2);
const SA = ORIG.salle, RE = ORIG.rempart, VI = ORIG.vide, CI = CIEL;
const BRAS_P: [number, number] = [100, 16], MAIN_P = main(CI, 180 + 18, BRAS_P);
const COMPARES: Vue[] = [
	{nom: "bougies", amb: "bougies", lieu: "chaumiere", tenue: MILO, pos: CH, lacet: -38, cou: [8, -10, 0],
		vue: {de: V(...plus(CH, -0.6, 5.0, 9.4)), vers: V(...plus(CH, 0.5, 4.55, 0)), fov: 27}, sujet: plus(CH, 0, 4.6, 0), rayon: 2.4, flou: 5},
	{nom: "salle", amb: "salle", lieu: "salle", tenue: MILO, pos: SA, lacet: 6, cou: [6, 0, 4], figurants: true,
		vue: {de: V(...plus(SA, 0.6, 4.9, 10.5)), vers: V(...plus(SA, 0.1, 4.1, 0)), fov: 30}, sujet: plus(SA, 0, 4.2, 0), rayon: 2.6, flou: 6},
	{nom: "jour", amb: "jour", lieu: "rempart", tenue: COME, pos: RE, lacet: -8, a: {brasD: [70, 30], brasG: [8, 6]},
		vue: {de: V(...plus(RE, 1.0, 3.4, 19)), vers: V(...plus(RE, 0, 4.4, -6)), fov: 36}, sujet: plus(RE, 0, 3.4, 0), rayon: 3.8, flou: 3},
	{nom: "nuit", amb: "nuit", lieu: "rempart", tenue: MILO_MAGE, pos: CI, lacet: 180, a: {brasD: [10, 18], brasG: [10, 18]},
		vue: {de: V(...plus(CI, 0, 4.4, -14.5)), vers: V(...plus(CI, 0, 3.7, 0)), fov: 34}, sujet: plus(CI, 0, 4.2, 0), rayon: 3.8, flou: 3},
	{nom: "pouvoir", amb: "pouvoir", lieu: "rempart", tenue: MILO_MAGE, pos: CI, lacet: 198, a: {brasD: BRAS_P}, orbeMain: MAIN_P,
		vue: {de: V(...plus(CI, 1.4, 4.4, -13)), vers: V(...plus(CI, 1.0, 3.6, 0)), fov: 34}, sujet: plus(CI, 0, 4.0, 0), rayon: 3.0, flou: 4,
		ecl: {source: {p: plus(MAIN_P, 0, 0, -0.6), c: "#ffd890", i: 4, portee: 7}}},
	{nom: "crepuscule", amb: "crepuscule", lieu: "rempart", tenue: MILO_MAGE, pos: CI, lacet: 184, cou: [14, 0, 0],
		vue: {de: V(...plus(CI, -0.2, 5.0, -9.5)), vers: V(...plus(CI, 0, 4.1, 0)), fov: 30}, sujet: plus(CI, 0, 4.3, 0), rayon: 2.6, flou: 6},
	{nom: "grosplan", amb: "crepuscule", lieu: "rempart", tenue: COME, pos: CI, lacet: 166, cou: [10, 0, -4],
		vue: {de: V(...plus(CI, 0.4, 4.9, -9.2)), vers: V(...plus(CI, 0.2, 4.3, 0)), fov: 30}, sujet: plus(CI, 0, 4.4, 0), rayon: 2.4, flou: 7, ecl: {etal: {expo: 0.95, sat: 0.3, contraste: 0.1}}},
	{nom: "vide", amb: "vide", lieu: "vide", tenue: MILO, pos: VI, lacet: 0, cou: [16, 0, 0], a: {brasD: [4, 24], brasG: [4, 24]},
		vue: {de: V(...plus(VI, 0.3, 4.3, 11.5)), vers: V(...plus(VI, 0, 3.7, 0)), fov: 30}, sujet: plus(VI, 0, 3.9, 0), rayon: 2.8, flou: 3},
];
// ---------------------------------------------------------------- grille
const AMBS: Ambiance[] = ["bougies", "salle", "jour", "nuit", "pouvoir", "crepuscule", "vide"];
const TENUES = [MILO, MILO_MAGE, COME];
const GRILLE: Vue[] = AMBS.flatMap((amb) => TENUES.flatMap((tenue, j) => [false, true].map((pied): Vue => {
	const lieu = LIEU_AMB[amb], ciel = lieu === "rempart" && amb !== "jour", o = lieu === "chaumiere" ? CH : ciel ? CI : ORIG[lieu], s = ciel ? -1 : 1, L = ciel ? 180 : 0;
	const sujet = pied ? plus(o, 0, 3.0, 0) : plus(o, 0, 4.2, 0);
	const pv = amb === "pouvoir", bras: [number, number] = pv ? [95, 10] : [8, 10], m = main(o, L - 18, bras);
	return {nom: `${amb}-${["milo", "mage", "come"][j]}-${pied ? "pied" : "buste"}`, amb, lieu, tenue, pos: o, lacet: L - 18, a: {brasD: bras, brasG: [8, 10]},
		orbeMain: pv ? m : undefined, ecl: pv ? {source: {p: m, c: "#ffd890", i: 7, portee: 8}} : undefined,
		vue: pied ? {de: V(...plus(o, 4.5 * s, 3.6, 17.5 * s)), vers: V(...plus(o, 0, 3.0, 0)), fov: 32} : {de: V(...plus(o, 2.4 * s, 4.8, 10 * s)), vers: V(...plus(o, 0, 4.2, 0)), fov: 30},
		sujet, rayon: pied ? 3.8 : 2.6, flou: pied ? 2 : 5};
})));
export const VUES_LUMIERE = [...COMPARES, ...GRILLE];

/** Petite boule de lumière tenue dans la main (effet de pouvoir) : sphère émissive + halo. */
const BouleLumiere: React.FC<{p: V3; c?: string}> = ({p, c = "#ffd890"}) => (
	<group position={p}>
		<mesh material={lumi("#fff4d0", 4)}><sphereGeometry args={[0.16, 16, 12]} /></mesh>
		{[0, 1].map((k) => <mesh key={k} material={lumi(c, 2.6)} rotation={[0, 0, k * Math.PI / 4]} scale={[0.09, 0.75, 0.09]}><octahedronGeometry args={[1, 0]} /></mesh>)}
		{[0, 1].map((k) => <mesh key={k} material={lumi(c, 2.6)} rotation={[0, 0, Math.PI / 2 + k * Math.PI / 4]} scale={[0.09, 0.75, 0.09]}><octahedronGeometry args={[1, 0]} /></mesh>)}
		<sprite scale={[1.8, 1.8, 1]}><spriteMaterial map={halo()} color={c} transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></sprite>
	</group>
);

const Scene: React.FC<{v: Vue}> = ({v}) => {
	const pret = usePret4();
	const t = 1.3, sujet = V(...v.sujet);
	return (
		<>
			<Cam4 v={v.vue} k={0} t={t} />
			<Eclairage4 amb={v.amb} cible={v.pos} sujets={[sujet]} rayon={v.rayon} flou={v.flou} net={sujet} {...v.ecl} {...(getInputProps() as Partial<Eclairage4Props>)} />
			{v.lieu === "chaumiere" && <><Chaumiere t={t} lumiere={9} /><Bougie p={plus(v.pos, -3.4, 3.6, 3.4)} h={0.6} t={t} lumiere={12} /></>}
			{v.lieu === "salle" && <><Salle t={t} bougies={50} /><Orbe t={t} couleur="#ffb23a" force={1} p={SALLE.orbe} /></>}
			{v.lieu === "rempart" && <Rempart />}
			{v.lieu === "vide" && <Vide t={t} />}
			{v.orbeMain && <BouleLumiere p={v.orbeMain} />}
			{pret && <>
				<Perso4 nom="T" ouverts pos={v.pos} lacet={v.lacet} t={t} ampl={0} {...v.tenue} expr="neutre" a={{...v.a, cou: v.cou ?? v.a?.cou}} />
				{v.figurants && [-1, 1].map((c) => <Perso4 key={c} nom={"G" + c} ouverts pos={plus(v.pos, c * 3.2, 0, -3.5)} lacet={-c * 10} t={t} ampl={0} {...GARDE} expr="neutre" />)}
			</>}
		</>
	);
};
export const N_TEST_LUMIERE = VUES_LUMIERE.length;
export const TestLumiere: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
				<Scene v={VUES_LUMIERE[Math.min(f, VUES_LUMIERE.length - 1)]} />
			</ThreeCanvas>
		</AbsoluteFill>
	);
};
