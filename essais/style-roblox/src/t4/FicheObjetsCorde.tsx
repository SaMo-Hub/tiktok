// Fiche d'images fixes des objets de « La corde de lettres » (v09) : une vue par image (voir N_FICHE_OBJETS_CORDE), à rendre avec --sequence.
import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {useThree} from "@react-three/fiber";
import * as THREE from "three";
import {Enveloppe, Colis, PluieEnveloppes, BoiteRuban, PotYaourt, FilYaourt, SOMMET_POT, CiseauxGeants, Croissant, TasseCafe, BocalFlaque,
	PileFactures, Dessin, AfficheAscenseur, LettreAmour, FactureMairie} from "./ObjetsCorde";

export const N_FICHE_OBJETS_CORDE = 12;
const Cam: React.FC<{fov: number; pos: [number, number, number]}> = ({fov, pos}) => {const {camera} = useThree(); const c = camera as THREE.PerspectiveCamera; c.position.set(...pos); c.fov = fov; c.near = 0.05; c.lookAt(0, 0, 0); c.updateProjectionMatrix(); return null;};
type Vue = {cam: [number, number, number]; vise: [number, number, number]; fov?: number; fond?: string; contenu: React.ReactNode};
const vues = (): Vue[] => [
	{cam: [0, 3, 14], vise: [0, 4, 0], fov: 38, fond: "#7d8da0", contenu: <>
		<PluieEnveloppes t={2.3} n={22} largeur={9} profondeur={4} hauteur={9} /><group position={[-4.5, -1, 0]}><Enveloppe /></group><group position={[-3, -1, 0]} rotation={[0, 0.5, 0]}><Colis /></group>
		<group position={[3.5, -1.7, 0]} scale={1.8} rotation={[-0.3, -0.4, 0.1]}><Enveloppe c="#cfe0ee" timbre="#2a7a4a" /></group></>},
	{cam: [0, 2.6, 11], vise: [0, 0.6, 0], fov: 40, fond: "#c9d3da", contenu: <>
		<group position={[-2.6, 0, 0]} rotation={[0, 0.4, 0]} scale={1.3}><Croissant dore={0.8} /></group><group position={[-0.2, 0, 0]} scale={1.3}><TasseCafe vapeur={0.4} /></group><group position={[2.5, 0, 0]} scale={1.2}><BocalFlaque couvercle leve={0.35} /></group></>},
	{cam: [0, 3.2, 13], vise: [0, 1.0, 0], fov: 38, fond: "#a7b5c4", contenu: <>
		<group position={[-2.2, 0, 0]} rotation={[0, 0.4, 0]}><PileFactures n={12} s={1} /></group><group position={[2.4, 0, 0]} rotation={[0, -0.3, 0]} scale={1.5}><BoiteRuban /></group></>},
	{cam: [0, 0, 16], vise: [0, 0, 0], fov: 36, fond: "#8d98a4", contenu: <>
		<group position={[-3.6, 1.6, 0]} scale={1.2}><Dessin type="ciel" /></group><group position={[3.6, 1.6, 0]} scale={1.2}><Dessin type="brouillard" /></group>
		<group position={[0, -1.6, 0]} scale={1.2}><Dessin type="etoiles" /></group></>},
	{cam: [1.5, 3.2, 22], vise: [1.5, 2.8, 0], fov: 36, fond: "#a2b0bd", contenu: <>
		<group position={[-3.3, 0, 0]}><AfficheAscenseur /></group>
		<group position={[1.8, 0.5, 0]} rotation={[0, 0.2, 0]} scale={2}><PotYaourt /></group><group position={[5.6, 3.2, 0]} scale={2} rotation={[0, -0.2, 0]}><PotYaourt bande="#e0527a" /></group>
		<FilYaourt a={[1.8, 0.5 + SOMMET_POT[1] * 2, 0]} b={[5.6, 3.2 + SOMMET_POT[1] * 2, 0]} mou={0.12} r={0.045} /></>},
	{cam: [0, 1.5, 12], vise: [0, 0.2, 0], fov: 40, fond: "#7a8696", contenu: <>
		<group position={[-3.4, 0, 0]}><CiseauxGeants ouvert={0} /></group><group position={[0, 0, 0]}><CiseauxGeants ouvert={0.5} /></group><group position={[3.4, 0, 0]}><CiseauxGeants ouvert={1} /></group></>},
	{cam: [0, 0, 5.2], vise: [0, 0, 0], fov: 36, fond: "#6f7d8d", contenu: <LettreAmour deplie={1} />},
	{cam: [0, 0, 5.2], vise: [0, 0, 0], fov: 36, fond: "#6f7d8d", contenu: <FactureMairie />},
	{cam: [0, 0, 7.5], vise: [0, 0, 0], fov: 36, fond: "#6f7d8d", contenu: <><group position={[-0.95, 0, 0]} scale={0.85}><LettreAmour deplie={1} /></group><group position={[0.95, 0, 0]} scale={0.85}><FactureMairie /></group></>},
	{cam: [0.8, 1.2, 10], vise: [0, 0, 0], fov: 36, fond: "#6f7d8d", contenu: <>
		{[0, 0.25, 0.5, 0.75].map((d, i) => <group key={i} position={[-2.7 + i * 1.9, 0, 0]} rotation={[0.1, -0.35, 0]} scale={0.8}><LettreAmour deplie={d} /></group>)}</>},
	{cam: [0, 2.4, 5.4], vise: [0, 0.15, 0], fov: 40, fond: "#c9d3da", contenu: <>
		<group position={[-0.9, 0, 0]} rotation={[0, 0.9, 0]} scale={1.6}><Croissant dore={0.8} /></group><group position={[1.5, 0, 0.2]} scale={1.0}><TasseCafe vapeur={0.4} /></group></>},
	{cam: [0, -0.8, 4.0], vise: [0, -0.8, 0], fov: 36, fond: "#6f7d8d", contenu: <><group position={[-0.9, 0, 0]}><LettreAmour deplie={1} /></group><group position={[0.9, 0, 0]}><FactureMairie /></group></>},
];
export const FicheObjetsCorde: React.FC = () => {
	const f = useCurrentFrame(); const v = vues()[f % N_FICHE_OBJETS_CORDE];
	return (
		<AbsoluteFill style={{background: v.fond}}>
			<ThreeCanvas width={1080} height={1080} dpr={1} camera={{position: [v.cam[0] - v.vise[0], v.cam[1] - v.vise[1], v.cam[2] - v.vise[2]], fov: v.fov ?? 40}} gl={{antialias: true}}>
				<Cam fov={v.fov ?? 40} pos={[v.cam[0] - v.vise[0], v.cam[1] - v.vise[1], v.cam[2] - v.vise[2]]} />
				<ambientLight intensity={0.85} /><directionalLight position={[-6, 9, 8]} intensity={2.0} /><directionalLight position={[6, 3, 4]} intensity={0.6} color="#ffe6c0" />
				<group position={[-v.vise[0], -v.vise[1], -v.vise[2]]}>{v.contenu}</group>
			</ThreeCanvas>
		</AbsoluteFill>
	);
};
