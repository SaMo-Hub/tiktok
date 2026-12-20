// Contrôle des plis de coude et de genou (15/12/2026) : Milo (académie), Milo (paysan) et Côme dans six poses relevées sur
// The Black Orb, chacune de face, de trois quarts et de profil (image = pose × 3 + vue).
// Rendu : remotion render src/index.ts TestMembres out/t4/membres --sequence --image-format=jpeg ; planche : outils/membres_planche.sh
import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Angles4, Perso4, Perso4Props, repereMain4, usePret4} from "./Perso4";
import {Cam4, V} from "./Decor4";
import {COME, MILO, MILO_MAGE} from "./Troupe4";

type Pose = {nom: string; a: Angles4; y?: number; incline?: [number, number]; siege?: boolean; lumiere?: boolean};
// petite boule de lumière tenue en main (comme le héros de la référence) : Milo la tient par `objetD`, Côme par `repereMain4`
const Boule: React.FC = () => <mesh position={[0, -0.42, 0.15]}><sphereGeometry args={[0.32, 20, 14]} /><meshBasicMaterial color="#ffe27a" /></mesh>;
export const POSES_MEMBRES: Pose[] = [
	{nom: "poing-leve", a: {brasD: [55, 12, 100, 20], brasG: [6, 4], cou: [4, 0, 0]}, lumiere: true},
	{nom: "bras-croises", a: {brasD: [52, -32, 96, 90], brasG: [44, -30, 92, 90]}},
	{nom: "course", a: {jambeD: [-50, 35], jambeG: [30, 85], brasD: [45, 6, 80], brasG: [-35, 6, 60], buste: [6, 0]}, y: 0.5, incline: [10, 0]},
	{nom: "assis", a: {jambeD: [-90, 90], jambeG: [-90, 90], brasD: [20, 4, 50], brasG: [20, 4, 50]}, siege: true},
	{nom: "main-hanche", a: {brasD: [-4, 35, 70, 90], brasG: [4, 4], cou: [0, 0, -4]}},
	{nom: "garde", a: {brasD: [62, 4, 95, 28], brasG: [40, 4, 110, 28], jambeD: [-30, 40], jambeG: [22, 25], buste: [10, 14]}, y: -0.25, incline: [4, 0]},
];
export const VUES_MEMBRES = [0, 40, 90]; // lacet en degrés : face, trois quarts, profil
// gros plans des plis (images 18 et suivantes) : Milo paysan, coude puis genou à 90° et 140°, vus de profil et de trois quarts
const GROS: {a: Angles4; lacet: number; vise: [number, number]}[] = [
	{a: {brasD: [0, 0, 90]}, lacet: 90, vise: [0, 3.2]}, {a: {brasD: [0, 0, 90]}, lacet: 40, vise: [0, 3.2]},
	{a: {brasD: [0, 0, 140]}, lacet: 90, vise: [0, 3.4]}, {a: {brasD: [0, 0, 140]}, lacet: 40, vise: [0, 3.4]},
	{a: {jambeD: [-90, 90]}, lacet: 90, vise: [0, 2.3]}, {a: {jambeD: [-90, 90]}, lacet: 40, vise: [0, 2.3]},
	{a: {jambeD: [0, 140]}, lacet: 90, vise: [0, 2.0]}, {a: {jambeD: [0, 140]}, lacet: 40, vise: [0, 2.0]},
];
export const N_TEST_MEMBRES = POSES_MEMBRES.length * VUES_MEMBRES.length + GROS.length;
const PERSOS = [MILO_MAGE, MILO, COME];

// hauteur de l'assise : dessous de la cuisse horizontale (hanche à y = 2, demi-épaisseur 0,5)
const Siege: React.FC<{x: number; lacet: number}> = ({x, lacet}) => (
	<group position={[x, 0, 0]} rotation={[0, THREE.MathUtils.degToRad(lacet), 0]}>
		<mesh position={[0, 0.72, 0.2]}><boxGeometry args={[2.4, 0.16, 2.2]} /><meshStandardMaterial color="#6a4a2e" roughness={0.8} /></mesh>
		{[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], k) => <mesh key={k} position={[a * 1.05, 0.32, 0.2 + b * 0.95]}><boxGeometry args={[0.18, 0.64, 0.18]} /><meshStandardMaterial color="#5a3c24" roughness={0.8} /></mesh>)}
	</group>
);

const Scene: React.FC<{i: number}> = ({i}) => {
	const pret = usePret4();
	const n0 = POSES_MEMBRES.length * VUES_MEMBRES.length;
	if (i >= n0) {const G = GROS[i - n0]; return (<>
		<color attach="background" args={["#1d1f24"]} />
		<hemisphereLight args={["#fff6f0", "#a89890", 1.4]} />
		<directionalLight position={[8, 14, 20]} intensity={1.1} />
		<directionalLight position={[-10, 6, -8]} intensity={0.35} />
		<Cam4 v={{de: V(0, G.vise[1] + 1, 40), vers: V(0, G.vise[1], 0), fov: 6.2}} k={0} t={0} />
		{pret && <Perso4 nom="G" ouverts pos={[0, G.a.jambeD ? 1.2 : 0, 0]} lacet={G.lacet} t={0} ampl={0} {...MILO} expr="neutre" a={G.a} />}
	</>);}
	const pose = POSES_MEMBRES[Math.floor(i / VUES_MEMBRES.length)], lacet = VUES_MEMBRES[i % VUES_MEMBRES.length];
	return (
		<>
			<color attach="background" args={["#1d1f24"]} />
			<hemisphereLight args={["#fff6f0", "#a89890", 1.4]} />
			<directionalLight position={[8, 14, 20]} intensity={1.1} />
			<directionalLight position={[-10, 6, -8]} intensity={0.35} />
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}><planeGeometry args={[60, 40]} /><meshStandardMaterial color="#3a3c44" roughness={1} /></mesh>
			<Cam4 v={{de: V(0, 5.2, 60), vers: V(0, 3.0, 0), fov: 9.2}} k={0} t={0} />
			{pret && PERSOS.map((tenue, k) => {
				const x = (k - 1) * 4.7, y = pose.siege ? -0.78 : pose.y ?? 0;
				return <React.Fragment key={k}>
					{pose.siege && <Siege x={x} lacet={lacet} />}
					{(() => {
						const props: Perso4Props = {nom: "M" + k, ouverts: true, pos: [x, y, 0], lacet, t: 0, ampl: 0, ...tenue, expr: "determine", a: pose.a, incline: pose.incline};
						const tenu = pose.lumiere && k === 0 ? <Boule /> : undefined, m = pose.lumiere && k === 2 ? repereMain4(props, -1) : null;
						return <>
							<Perso4 {...props} objetD={tenu} />
							{m && <group matrixAutoUpdate={false} matrix={m}><Boule /></group>}
						</>;
					})()}
				</React.Fragment>;
			})}
		</>
	);
};
export const TestMembres: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{backgroundColor: "#1d1f24"}}>
			<ThreeCanvas width={1620} height={1080} dpr={1} gl={{antialias: true, toneMapping: THREE.NoToneMapping}}>
				<Scene i={Math.min(f, N_TEST_MEMBRES - 1)} />
			</ThreeCanvas>
		</AbsoluteFill>
	);
};
