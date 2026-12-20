// Banc d'essai des effets t4, option 1 (FX5, 15/12/2026) : chaque effet joue sa vie complète (naissance → tenue → érosion)
// dans un décor validé, avec le personnage de son élément à côté, éclairé par Eclairage4, caméra qui glisse.
// Rendu : ../../node_modules/.bin/remotion render src/index.ts TestFX out/t4/fx5/tous-option1.mp4 (--frames=A-B pour un effet :
// numéro i = images i×108 à i×108+107). Planches : python3 outils/planches_fx5.py.
import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Perso4Props, Tenue4, repereMain4, usePret4} from "./Perso4";
import {Cam4, V3} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {LIEUX, NomLieu} from "./Decors4";
import {BASTIEN, COME, ELIO, MILO_MAGE, NAIA, ZEPHINE, figurant} from "./Troupe4";
import {Air5, Eau5, Feu5, Foudre5, Glace5, Lumiere5, Terre5} from "./FX5";

export const FPS_FX = 30, IMAGES_NUMERO = 108;
/** début de l'effet dans son numéro (s) et durée de vie */
const T0 = 0.2, DUR = 3.0;
const GLACE_FIG = figurant(12, {maison: "eau"});

type Acteur = {tenue: Tenue4; pos: V3; lacet: number; a?: Perso4Props["a"]; expr?: Perso4Props["expr"]};
type Numero = {id: string; lieu: NomLieu; acteur: Acteur; de: V3; a: V3; vers: V3; aVers?: V3; fov?: number; fx: (age: number, acteur: Perso4Props) => React.ReactNode; ecl?: Partial<Eclairage4Props>};
const LANCE = {brasD: [95, 12] as [number, number], brasG: [10, 10] as [number, number]};
const A = (tenue: Tenue4, x: number, z: number, lacet: number, a: Perso4Props["a"] = LANCE, expr: Perso4Props["expr"] = "determine"): Acteur => ({tenue, pos: [x, 0, z], lacet, a, expr});

export const NUMEROS: Numero[] = [
	{id: "feu-nappe", lieu: "arene", acteur: A(COME, -2.2, 3, 38), de: [3.5, 4.2, 22], a: [0.5, 4.6, 20], vers: [0.2, 3.4, 0], fov: 40,
		fx: (age) => <Feu5 p={[2.1, 0, -1.4]} age={age} dur={DUR} forme="nappe" s={1.25} ombre />},
	{id: "feu-mur", lieu: "arene", acteur: A(COME, -2.4, 4.5, 20, {brasD: [95, 30], brasG: [10, 10]}), de: [7, 4.5, 24], a: [4, 4.8, 23], vers: [0, 3.8, -2], fov: 44,
		fx: (age) => <Feu5 p={[1, 0, -3.5]} age={age} dur={DUR} forme="mur" long={20} ry={0.35} />},
	{id: "feu-tornade", lieu: "arene", acteur: A(COME, -2.4, 4, 40, {brasD: [150, 12], brasG: [10, 10]}), de: [4, 3.5, 27], a: [1, 4, 25], vers: [0.4, 8, 0], fov: 44,
		fx: (age) => <Feu5 p={[2.2, 0, -2]} age={age} dur={DUR} forme="tornade" lumiere={160} ombre />},
	{id: "glace", lieu: "arene", acteur: A(GLACE_FIG, -2.2, 3.5, 40), de: [4, 4.5, 22], a: [1, 5, 20], vers: [0.2, 3.4, 0], fov: 40,
		fx: (age) => <Glace5 p={[2.2, 0, -1.6]} age={age} dur={DUR} />},
	{id: "terre", lieu: "arene", acteur: A(BASTIEN, -2.4, 4.5, 40, {brasD: [60, 30], brasG: [60, 30]}), de: [4, 7.5, 23], a: [1, 8, 21], vers: [0.3, 2.6, 0], fov: 42,
		fx: (age) => <Terre5 p={[2.2, 0, -2]} age={age} dur={DUR} />},
	{id: "eau-vague", lieu: "arene", acteur: A(NAIA, -2.4, 4.5, 40), de: [5, 4, 23], a: [2, 4.6, 22], vers: [0.3, 3.2, 0], fov: 42,
		fx: (age) => <Eau5 p={[2.4, 0, -2]} age={age} dur={DUR} forme="vague" ry={-1.15} />},
	{id: "eau-colonne", lieu: "arene", acteur: A(NAIA, -2.2, 3.6, 40, {brasD: [150, 12], brasG: [10, 10]}), de: [3, 3.6, 24], a: [0.5, 4.4, 22], vers: [0.3, 6, 0], fov: 44,
		fx: (age) => <Eau5 p={[2.2, 0, -1.6]} age={age} dur={DUR} forme="colonne" />},
	{id: "foudre-eclair", lieu: "arene", acteur: A(ZEPHINE, -2.2, 3.6, 40, {brasD: [160, 8], brasG: [10, 10]}), de: [4, 3.6, 24], a: [1.5, 4.2, 22], vers: [0.3, 6, 0], fov: 46,
		fx: (age) => <Foudre5 p={[2.3, 0, -1.6]} age={age} dur={DUR} forme="eclair" />},
	{id: "foudre-sphere", lieu: "arene", acteur: A(ZEPHINE, -2.6, 3.6, 45, {brasD: [90, 16], brasG: [90, 16]}), de: [4.5, 4.5, 21], a: [2, 4.8, 19], vers: [0.2, 4.2, 0], fov: 40,
		fx: (age) => <Foudre5 p={[2.2, 4.2, -2]} age={age} dur={DUR} forme="sphere" r={1.9} />},
	{id: "lumiere-etoile", lieu: "salle", acteur: A(MILO_MAGE, -1.1, 0, 15, {brasD: [8, 8], brasG: [125, 20, 55]}), de: [1.6, 5.2, 16], a: [0.2, 5.4, 15], vers: [0, 5, 0], fov: 36,
		fx: (age, act) => {const m = repereMain4(act, 1); const p = new THREE.Vector3(0, 0, 0).applyMatrix4(m).add(new THREE.Vector3(0.1, 1.2, 0.9)); return <Lumiere5 p={p.toArray() as V3} age={age} dur={DUR} forme="etoile" s={0.95} />;}},
	{id: "lumiere-rayons", lieu: "vide", acteur: A(MILO_MAGE, -2.4, 3.5, 40, {brasD: [100, 14], brasG: [100, 14]}), de: [4, 3.8, 25], a: [1.5, 4.6, 23], vers: [0.3, 4.4, 0], fov: 46,
		fx: (age) => <Lumiere5 p={[2.2, 4.6, -2.5]} age={age} dur={DUR} forme="rayons" />},
	{id: "air", lieu: "arene", acteur: A(ELIO, -2.4, 4.5, 40, {brasD: [140, 20], brasG: [10, 10]}), de: [4, 2.6, 28], a: [1.5, 3.2, 26], vers: [0.4, 8, 0], fov: 46,
		fx: (age) => <Air5 p={[2.4, 0, -2.2]} age={age} dur={DUR} />},
];
export const N_IMAGES_FX = NUMEROS.length * IMAGES_NUMERO;

const Scene: React.FC<{n: Numero; t: number}> = ({n, t}) => {
	const pret = usePret4(), L = LIEUX[n.lieu], O = L.O;
	const w = (p: V3): V3 => [p[0] + O[0], p[1] + O[1], p[2] + O[2]];
	const k = t / (IMAGES_NUMERO / FPS_FX);
	const vue = {de: new THREE.Vector3(...w(n.de)), a: new THREE.Vector3(...w(n.a)), vers: new THREE.Vector3(...w(n.vers)), aVers: n.aVers ? new THREE.Vector3(...w(n.aVers)) : undefined, fov: n.fov ?? 40};
	const ac = n.acteur, tete = new THREE.Vector3(...w([ac.pos[0], 4.6, ac.pos[2]]));
	const props: Perso4Props = {nom: "fx-" + n.id, ouverts: true, pos: w(ac.pos), lacet: ac.lacet, t, ampl: 0.6, ...ac.tenue, expr: ac.expr ?? "determine", a: ac.a};
	const Lieu = L.Comp;
	return (
		<>
			<Cam4 v={vue} k={k} t={t} />
			<Eclairage4 amb="salle" {...L.ecl} cible={w(n.vers)} sujets={[tete]} rayon={3.2} flou={0} net={tete} {...n.ecl} />
			<group position={O}><Lieu t={t} exalte={0.3} /></group>
			{pret && <Perso4 {...props} />}
			<group position={O}>{n.fx(t - T0, {...props, pos: ac.pos})}</group>
		</>
	);
};
export const TestFX: React.FC = () => {
	const f = useCurrentFrame(), i = Math.min(NUMEROS.length - 1, Math.floor(f / IMAGES_NUMERO)), t = (f - i * IMAGES_NUMERO) / FPS_FX;
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
				<Scene key={NUMEROS[i].id} n={NUMEROS[i]} t={t} />
			</ThreeCanvas>
		</AbsoluteFill>
	);
};
