// Fiche du nouveau style Three.js « cubique fait maison » (23/11/2026) : une vue par image, à rendre en PNG
// (--sequence --image-format=png) pour validation par Sacha avant toute vidéo.
// 0 : la place en plan large ; 1 : Lucas en pied ; 2 : gros plan Lucas ; 3 : Lucas et Clémence ;
// 4 : Hugo et sa voix rouge ; 5 : le boulanger et sa voix bleu ciel.
import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {useFrame, useThree} from "@react-three/fiber";
import {EffectComposer, N8AO, Vignette, SMAA, DepthOfField} from "@react-three/postprocessing";
import * as THREE from "three";
import {Perso, Tenue, usePret} from "./Perso";
import {Bouche, Expression} from "./Visages";
import {Ciel, Lumieres, Place, Pouf} from "./Ville";

export const LUCAS: Tenue = {peau: "#f2cdac", haut: {type: "sweat", couleur: "#7b61e8"}, bas: {type: "jean", couleur: "#3d5f9f"}, chaussures: "#e8473c", cheveux: "#3a2418", coiffure: "touffes"};
export const CLEMENCE: Tenue = {peau: "#f2cdac", haut: {type: "tee", couleur: "#ff8fb1", motif: "etoile", couleur2: "#fff08a"}, bas: {type: "jean", couleur: "#7aa3d6"},
	chaussures: "#ffffff", cheveux: "#3a2418", coiffure: "queue", manches: "courtes", taille: 0.8, joues: true};
export const HUGO: Tenue = {peau: "#c68c69", haut: {type: "veste", couleur: "#d6403a", couleur2: "#f4f4f4"}, bas: {type: "jean", couleur: "#2b2f3a"}, chaussures: "#1a1a1a", cheveux: "#2b2622", coiffure: "touffes"};
export const BOULANGER: Tenue = {peau: "#eab892", haut: {type: "tablier", couleur: "#7fb8e8", couleur2: "#ffffff", motif: "PAIN"}, bas: {type: "pantalon", couleur: "#e8e1d0"},
	chaussures: "#6a4428", cheveux: "#6a4428", coiffure: "court", manches: "courtes", moustache: "#6a4428", toque: true, taille: 1.08};

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
type Vue = {pos: THREE.Vector3; cible: THREE.Vector3; fov: number};
const VUES: Vue[] = [
	{pos: V(0, 9, 30), cible: V(0, 3.5, -6), fov: 55},
	{pos: V(4.5, 3.6, 10.5), cible: V(1.2, 2.7, 2.5), fov: 42},
	{pos: V(1.9, 5.0, 6.3), cible: V(1.3, 4.75, 2.5), fov: 38},
	{pos: V(0.2, 3.4, 10), cible: V(0.2, 3.0, 2.5), fov: 44},
	{pos: V(-8.2, 5.0, 8.6), cible: V(-4.2, 4.5, 3.6), fov: 38},
	{pos: V(-12.2, 3.4, 1.6), cible: V(-18.6, 5.2, -8), fov: 46},
	{pos: V(200, 39.4, 14.5), cible: V(200, 39.4, 0), fov: 32},
];
const Camera: React.FC<{v: Vue}> = ({v}) => {
	const {camera} = useThree();
	const c = camera as THREE.PerspectiveCamera;
	c.position.copy(v.pos); c.lookAt(v.cible); c.fov = v.fov; c.near = 0.1; c.far = 900; c.updateProjectionMatrix();
	useFrame(() => {c.position.copy(v.pos); c.lookAt(v.cible);});
	return null;
};

const Scene: React.FC<{vue: number}> = ({vue}) => {
	const pret = usePret();
	const t = 1.3;
	return (
		<>
			<Ciel /><Lumieres /><Camera v={VUES[vue]} /><Place />
			{pret && (<>
				<Perso nom="Lucas" ouverts pos={[1.2, 0, 2.5]} lacet={-12} t={t} {...LUCAS} yeux="content" bouche="grand_sourire" a={{brasD: [8, 4]}} />
				<Perso nom="Clemence" ouverts pos={[-1.2, 0, 2.9]} lacet={18} t={t} {...CLEMENCE} yeux="surpris" bouche="o" a={{brasD: [150, 12]}} />
				<Perso nom="Hugo" ouverts pos={[-4.6, 0, 3.6]} lacet={25} t={t} {...HUGO} yeux="malin" bouche="malin" a={{brasD: [-8, 10], brasG: [-8, 10]}} />
				<Pouf centre={V(-4.6, 4.4, 3.6).add(V(0.35, 0, 0.75))} k={0.35} couleur="#ff2d2d" taille={0.5} dir={V(0.42, 0.25, 0.9).normalize()} />
				<Perso nom="Boulanger" ouverts pos={[-17.5, 0, -5.5]} lacet={55} t={t} {...BOULANGER} yeux="content" bouche="a" a={{brasD: [70, 20]}} />
				<Pouf centre={V(-17.5, 4.85, -5.5).add(V(0.6, 0, 0.45))} k={0.4} couleur="#7fd0ff" taille={0.7} dir={V(0.9, 0.35, -0.3).normalize()} />
				{([["neutre", "ferme"], ["rire", "rire"], ["colere", "colere"], ["peur", "vague"], ["pleure", "triste"], ["choque", "grand_o"]] as [Expression, Bouche][]).map(([y, b], i) =>
					<Perso key={i} nom={"Expo" + i} ouverts pos={[200 + (i % 2 - 0.5) * 1.9, 40 + (1 - Math.floor(i / 2)) * 1.95, 0]} lacet={0} t={0} ampl={0} teteSeule {...LUCAS} yeux={y} bouche={b} />)}
			</>)}
			<EffectComposer multisampling={0}>
				<N8AO aoRadius={1.6} intensity={2.2} distanceFalloff={0.6} quality="high" />
				<DepthOfField target={VUES[vue].cible} focalLength={0.06} bokehScale={vue === 2 || vue === 4 ? 4 : 0} />
				<SMAA />
				<Vignette offset={0.35} darkness={0.35} />
			</EffectComposer>
		</>
	);
};

export const FicheT3: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{backgroundColor: "#8fd0fb"}}>
			<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>
				<Scene vue={Math.min(f, VUES.length - 1)} />
			</ThreeCanvas>
		</AbsoluteFill>
	);
};
