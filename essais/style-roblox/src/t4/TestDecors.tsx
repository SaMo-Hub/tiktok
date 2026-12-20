// Contrôle des décors t4 (15/12/2026) : chaque lieu sous les cadrages typiques de la référence (plan large, plan moyen
// avec personnage, gros plan avec arrière-plan, contre-plongée, plongée, contrechamp). Une image par vue.
// Rendu : ../../node_modules/.bin/remotion render src/index.ts TestDecors out/t4/decors --sequence --image-format=jpeg
// (--frames=A-B pour un lieu) ; planches : python3 outils/planche_decors.py.
import React from "react";
import {AbsoluteFill, getInputProps, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Perso4Props, Tenue4, usePret4} from "./Perso4";
import {Cam4, V3, Vue4} from "./Decor4";
import {COME, MERE, MILO, MILO_MAGE} from "./Troupe4";
const MERE_ = MERE;
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {LIEUX, NomLieu} from "./Decors4";

type Acteur = {tenue: Tenue4; pos: V3; lacet: number; a?: Perso4Props["a"]; expr?: Perso4Props["expr"]};
export type VueDecor = {lieu: NomLieu; nom: string; /** image de référence la plus proche (out/t4/ref/decors/<ref>.jpg) */ ref?: string; de: V3; vers: V3; fov?: number; flou?: number; acteurs?: Acteur[]; sujet?: V3; rayon?: number; ecl?: Partial<Eclairage4Props>; exalte?: number};

const A = (tenue: Tenue4, x: number, z: number, lacet: number, a?: Perso4Props["a"], expr: Perso4Props["expr"] = "neutre", y = 0): Acteur => ({tenue, pos: [x, y, z], lacet, a, expr});
const BRAS = {brasD: [8, 8] as [number, number], brasG: [6, 8] as [number, number]};

/** Vues en coordonnées LOCALES du lieu (ajoutées à son origine). */
export const VUES_DECORS: VueDecor[] = [
	// ---- grande salle
	{lieu: "salle", nom: "salle-large", ref: "salle/Dg6Gv4eRhix-27", de: [0, 10, 34], vers: [0, 9, -40], fov: 52, acteurs: [A(MILO, -1.5, 4, 180), A(COME, 3, -6, 200)], sujet: [-1.5, 4.5, 4], rayon: 4},
	{lieu: "salle", nom: "salle-moyen-orbe", ref: "salle/Dg6Gv4eRhix-28", de: [-0.4, 5.0, 3], vers: [-1.2, 6.2, -32], fov: 42, flou: 2, acteurs: [A(MILO, -2.6, -8, 20, BRAS, "surpris")], sujet: [-2.6, 4.5, -8], rayon: 3.5},
	{lieu: "salle", nom: "salle-gp-fond", ref: "salle/Dg63r-hxMMD-62", de: [4.6, 5.0, 9.6], vers: [3.6, 4.7, -3], fov: 32, flou: 8, acteurs: [A(COME, 3.6, -1.2, 8, BRAS, "mepris")], sujet: [3.6, 4.7, -1.2], rayon: 2.6},
	{lieu: "salle", nom: "salle-gp-tribune", ref: "salle/Dg6Gv4eRhix-39", de: [5.5, 5.0, -0.6], vers: [-14, 5.6, -3.2], fov: 34, flou: 7, acteurs: [A(MILO_MAGE, -4.6, -2.2, 80, BRAS, "determine")], sujet: [-4.6, 4.7, -2.2], rayon: 2.6},
	{lieu: "salle", nom: "salle-contre-plongee", ref: "salle/Dg6Gv4eRhix-36", de: [3.2, 1.2, 5.5], vers: [1.2, 9, -6], fov: 50, flou: 2, acteurs: [A(COME, 1.2, -4, 15, {brasD: [60, 20], brasG: [6, 6]}, "colere")], sujet: [1.2, 4.6, -4], rayon: 3},
	{lieu: "salle", nom: "salle-plongee", ref: "salle/Dg6Gv4eRhix-92", de: [3, 24, -2], vers: [0, 0, -16], fov: 42, acteurs: [A(MILO, -1.5, -14, 10), A(COME, 2.5, -15, -20)], sujet: [0.5, 3, -14.5], rayon: 5},
	{lieu: "salle", nom: "salle-contrechamp-porte", ref: "salle/Dg63r-hxMMD-51", de: [1.5, 5.5, 6], vers: [0, 8, 40], fov: 46, flou: 1.5, acteurs: [A(MILO_MAGE, -1, 18, 190, BRAS, "neutre")], sujet: [-1, 4.5, 18], rayon: 3.5},
	// ---- arène du tournoi
	{lieu: "arene", nom: "arene-large", ref: "arene/Dg63r-hxMMD-69", de: [3, 13, 31], vers: [0, 10, -40], fov: 56, acteurs: [A(COME, -3, 6, 170), A(MILO_MAGE, 4, 2, 200)], sujet: [0, 4, 4], rayon: 5, exalte: 0.4},
	{lieu: "arene", nom: "arene-moyen-loge", ref: "arene/Dg63r-hxMMD-66", de: [2.2, 4.4, 9], vers: [-0.5, 7.5, -30], fov: 42, flou: 2, acteurs: [A(COME, -0.8, -3, 12, BRAS, "mepris")], sujet: [-0.8, 4.4, -3], rayon: 3.5},
	{lieu: "arene", nom: "arene-gp-foule", ref: "arene/Dg8GdiUR-lI-37", de: [6.8, 5.0, 15.5], vers: [5.2, 5.2, 3], fov: 38, flou: 8, acteurs: [A(MILO_MAGE, 5.2, 4.2, 8, BRAS, "determine")], sujet: [5.2, 4.7, 4.2], rayon: 2.6},
	{lieu: "arene", nom: "arene-contre-plongee", ref: "arene/Dg63r-hxMMD-90", de: [1.2, 1.1, 12], vers: [1.5, 14, -22], fov: 52, flou: 1.5, acteurs: [A(MILO_MAGE, 1.2, 2, 15, {brasD: [150, 20], brasG: [8, 8]}, "determine")], sujet: [0, 4.6, 2], rayon: 3},
	{lieu: "arene", nom: "arene-plongee", ref: "arene/Dg63r-hxMMD-64", de: [16, 46, 40], vers: [0, 0, -2], fov: 50, acteurs: [A(COME, -4, -2, 60), A(MILO_MAGE, 5, 2, 240)], sujet: [0, 3, 0], rayon: 5},
	{lieu: "arene", nom: "arene-contrechamp", ref: "arene/Dg63r-hxMMD-105", de: [2.5, 5.2, -10], vers: [-0.5, 9, 40], fov: 46, flou: 1.5, acteurs: [A(COME, 1, 0, 190, BRAS, "colere")], sujet: [1, 4.6, 0], rayon: 3.5},
	// ---- chaumière
	{lieu: "chaumiere", nom: "chaumiere-large", ref: "chaumiere/Dg6Gv4eRhix-16", de: [3.5, 6.2, 7.4], vers: [-4, 4, -8], fov: 60, acteurs: [A(MILO, -3.6, -3.4, 30, BRAS, "triste"), A(MERE_, 3.0, -5.8, 300)], sujet: [-3.6, 4.5, -3.4], rayon: 4},
	{lieu: "chaumiere", nom: "chaumiere-moyen", ref: "chaumiere/Dg6Gv4eRhix-20", de: [-0.6, 5.0, 8], vers: [-3.6, 4.6, -6], fov: 42, flou: 2, acteurs: [A(MILO, -2.6, -0.4, 18, BRAS, "triste")], sujet: [-2.6, 4.6, -0.4], rayon: 3},
	{lieu: "chaumiere", nom: "chaumiere-gp", ref: "chaumiere/Dg6Gv4eRhix-15", de: [-1.0, 5.0, 7.6], vers: [-2.4, 4.75, -0.4], fov: 34, flou: 8, acteurs: [A(MILO, -2.4, -0.4, 10, BRAS, "triste")], sujet: [-2.4, 4.7, -0.4], rayon: 2.4},
	{lieu: "chaumiere", nom: "chaumiere-contre-plongee", ref: "chaumiere/Dg6Gv4eRhix-21", de: [0.6, 1.0, 7.4], vers: [-1.4, 7.4, -6], fov: 60, flou: 1.5, acteurs: [A(MILO, -1.6, -2.6, 15, BRAS, "determine")], sujet: [-1.6, 4.6, -2.6], rayon: 3},
	{lieu: "chaumiere", nom: "chaumiere-plongee", ref: "chaumiere/Dg6Gv4eRhix-17", de: [6, 9.3, 6.5], vers: [-2, 0, -1.5], fov: 62, acteurs: [A(MILO, -2.6, -0.4, 30), A(COME, 1.6, -4.6, 300)], sujet: [-0.5, 3, -2.5], rayon: 5},
	{lieu: "chaumiere", nom: "chaumiere-contrechamp", ref: "chaumiere/Dg6Gv4eRhix-22", de: [-6.5, 5.0, -5], vers: [6, 3.8, 6], fov: 50, flou: 1.5, acteurs: [A(MILO, -1, 0, 225, BRAS, "neutre")], sujet: [-1, 4.6, 0], rayon: 3},
	// ---- terrasse du château, la nuit
	{lieu: "terrasse", nom: "terrasse-large", ref: "nuit/Dg63r-hxMMD-22", de: [4, 6.5, 17], vers: [-3, 9, -40], fov: 54, acteurs: [A(MILO_MAGE, -1, -4, 15, {brasD: [100, 14], brasG: [8, 8]}, "determine")], sujet: [-1, 4.4, -4], rayon: 4},
	{lieu: "terrasse", nom: "terrasse-moyen", ref: "nuit/Dg63r-hxMMD-26", de: [1.6, 4.6, 9], vers: [-0.6, 6.2, -20], fov: 42, flou: 2, acteurs: [A(MILO_MAGE, 0, 0, 8, BRAS, "determine")], sujet: [0, 4.5, 0], rayon: 3},
	{lieu: "terrasse", nom: "terrasse-gp", ref: "nuit/Dg63r-hxMMD-34", de: [1.6, 5.0, 10.8], vers: [-0.6, 5.4, 0], fov: 32, flou: 8, acteurs: [A(MILO_MAGE, 0, 0, 6, BRAS, "neutre")], sujet: [0, 4.7, 0], rayon: 2.4},
	{lieu: "terrasse", nom: "terrasse-contre-plongee", ref: "nuit/Dg63r-hxMMD-28", de: [1.5, 1.1, 6.5], vers: [-1, 11, -20], fov: 54, flou: 1.5, acteurs: [A(MILO_MAGE, 0, 0, 12, {brasD: [150, 18], brasG: [10, 8]}, "determine")], sujet: [0, 4.6, 0], rayon: 3},
	{lieu: "terrasse", nom: "terrasse-plongee", ref: "nuit/Dg63r-hxMMD-36", de: [9, 24, 15], vers: [0, 0, -2], fov: 50, acteurs: [A(MILO_MAGE, 0, -2, 30), A(COME, 4, -7, -20)], sujet: [2, 3, -4], rayon: 5},
	{lieu: "terrasse", nom: "terrasse-contrechamp", ref: "nuit/Dg63r-hxMMD-37", de: [-2.2, 5, -10.5], vers: [3, 6.5, 40], fov: 46, flou: 1.5, acteurs: [A(COME, 0.6, 0, 185, BRAS, "mepris")], sujet: [0.6, 4.6, 0], rayon: 3},
	// ---- cour de l'académie, la nuit
	{lieu: "cour", nom: "cour-large", ref: "facade-nuit/Dg63r-hxMMD-2", de: [2, 6, 29], vers: [0, 15, -30], fov: 62, acteurs: [A(MILO_MAGE, -1.8, -4, 185), A(COME, 2.6, -6, 175)], sujet: [0, 4.4, -5], rayon: 4},
	{lieu: "cour", nom: "cour-moyen", ref: "facade-nuit/Dg63r-hxMMD-8", de: [0.8, 5.2, 4], vers: [0, 10, -30], fov: 44, flou: 2, acteurs: [A(MILO_MAGE, 0, -10, 8, {brasD: [120, 20], brasG: [8, 8]}, "surpris")], sujet: [0, 4.5, -10], rayon: 3},
	{lieu: "cour", nom: "cour-gp", ref: "facade-nuit/Dg63r-hxMMD-9", de: [4.2, 5.0, -3.2], vers: [3, 5.6, -14], fov: 34, flou: 8, acteurs: [A(COME, 3, -14, 8, BRAS, "mepris")], sujet: [3, 4.7, -14], rayon: 2.4},
	{lieu: "cour", nom: "cour-contre-plongee", ref: "facade-nuit/Dg63r-hxMMD-12", de: [3, 1.0, 6], vers: [-2, 24, -30], fov: 56, flou: 1.5, acteurs: [A(MILO_MAGE, -1.5, -8, 8, {brasD: [150, 18], brasG: [10, 8]}, "determine")], sujet: [-1.5, 4.6, -8], rayon: 3},
	{lieu: "cour", nom: "cour-plongee", ref: "facade-nuit/Dg63r-hxMMD-3", de: [14, 30, 12], vers: [0, 0, -12], fov: 50, acteurs: [A(MILO_MAGE, -1.5, -10, 20), A(COME, 2.5, -13, -30)], sujet: [0.5, 3, -11.5], rayon: 5},
	{lieu: "cour", nom: "cour-contrechamp", ref: "facade-nuit/Dg6Gv4eRhix-96", de: [1.2, 5, -18], vers: [-0.5, 7, 30], fov: 48, flou: 1.5, acteurs: [A(MILO_MAGE, 0, -6, 185, BRAS, "neutre")], sujet: [0, 4.6, -6], rayon: 3},
	// ---- rue du village, de jour
	{lieu: "village", nom: "village-large", ref: "village/Dg6Gv4eRhix-5", de: [1.5, 6, 26], vers: [0, 11, -60], fov: 52, acteurs: [A(MILO_MAGE, -1.6, 8, 10), A(COME, 1.8, 6, -10)], sujet: [0, 4.5, 7], rayon: 4},
	{lieu: "village", nom: "village-moyen", ref: "village/Dg6Gv4eRhix-3", de: [1.2, 4.8, 9.5], vers: [0, 7.5, -40], fov: 42, flou: 2, acteurs: [A(COME, -1.2, 0, 10, BRAS, "mepris"), A(MILO_MAGE, 2.6, -1, -10, BRAS, "neutre")], sujet: [0.6, 4.5, 0], rayon: 4},
	{lieu: "village", nom: "village-gp", ref: "village/Dg6Gv4eRhix-10", de: [2.6, 5.0, 8.5], vers: [2, 5.6, -4], fov: 34, flou: 8, acteurs: [A(MILO, 2, -2, 8, BRAS, "neutre")], sujet: [2, 4.7, -2], rayon: 2.6},
	{lieu: "village", nom: "village-contre-plongee", ref: "village/Dg6Gv4eRhix-4", de: [1, 1.1, 9], vers: [0, 14, -20], fov: 54, flou: 1.5, acteurs: [A(MILO_MAGE, 0, 0, 10, {brasD: [150, 18], brasG: [10, 8]}, "determine")], sujet: [0, 4.6, 0], rayon: 3},
	{lieu: "village", nom: "village-plongee", ref: "village/Dg6Gv4eRhix-8", de: [10, 26, 18], vers: [0, 0, -4], fov: 50, acteurs: [A(MILO_MAGE, -1.6, -2, 10), A(COME, 1.8, -4, -10)], sujet: [0, 3, -3], rayon: 5},
	{lieu: "village", nom: "village-contrechamp", ref: "village/Dg6Gv4eRhix-11", de: [-1, 5, -14], vers: [1, 8, 40], fov: 48, flou: 1.5, acteurs: [A(MILO, 0.5, -4, 185, BRAS, "neutre")], sujet: [0.5, 4.6, -4], rayon: 3},
	// ---- le vide
	{lieu: "vide", nom: "vide-moyen", ref: "vide/Dg6Gv4eRhix-56", de: [0.4, 4.6, 11], vers: [0, 3.8, 0], fov: 32, flou: 3, acteurs: [A(MILO, 0, 0, 0, {brasD: [4, 24], brasG: [4, 24]}, "neutre")], sujet: [0, 4.2, 0], rayon: 2.8},
	{lieu: "vide", nom: "vide-large", ref: "vide/Dg6Gv4eRhix-62", de: [10, 6, 18], vers: [-2, 3, -6], fov: 46, acteurs: [A(MILO, -4, 0, 30)], sujet: [-4, 4, 0], rayon: 3.5},
];

const Scene: React.FC<{v: VueDecor}> = ({v}) => {
	const pret = usePret4(), t = 1.3, L = LIEUX[v.lieu], O = L.O;
	const w = (p: V3): V3 => [p[0] + O[0], p[1] + O[1], p[2] + O[2]];
	const vue: Vue4 = {de: new THREE.Vector3(...w(v.de)), vers: new THREE.Vector3(...w(v.vers)), fov: v.fov ?? 40};
	const sujet = new THREE.Vector3(...w(v.sujet ?? v.vers));
	const Lieu = L.Comp;
	return (
		<>
			<Cam4 v={vue} k={0} t={t} />
			<Eclairage4 amb="salle" {...L.ecl} cible={w(v.sujet ?? v.vers)} sujets={v.acteurs?.length ? [sujet] : []} rayon={v.rayon ?? 3} flou={v.flou ?? 0} net={sujet} {...v.ecl} {...(getInputProps() as Partial<Eclairage4Props>)} />
			<group position={O}><Lieu t={t} exalte={v.exalte ?? 0} /></group>
			{pret && v.acteurs?.map((a, i) => <Perso4 key={i} nom={"A" + i} ouverts pos={w(a.pos)} lacet={a.lacet} t={t} ampl={0} {...a.tenue} expr={a.expr ?? "neutre"} a={a.a} />)}
		</>
	);
};
export const N_TEST_DECORS = VUES_DECORS.length;
export const TestDecors: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
				<Scene v={{...VUES_DECORS[Math.min(f, VUES_DECORS.length - 1)], ...((getInputProps() as {vue?: Partial<VueDecor>}).vue ?? {})}} />
			</ThreeCanvas>
		</AbsoluteFill>
	);
};
