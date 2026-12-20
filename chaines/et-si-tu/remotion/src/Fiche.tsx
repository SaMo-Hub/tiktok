// Fiche des personnages : une image fixe pour valider le style avant toute vidéo.
import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {useThree} from "@react-three/fiber";
import {BrightnessContrast, DepthOfField, EffectComposer, HueSaturation, SMAA, Vignette} from "@react-three/postprocessing";
import * as THREE from "three";
import {Perso, mat, usePret} from "./moteur/Perso";
import {Arbre, Maison} from "./moteur/Ville";
import {Lumiere} from "./moteur/Habillage";
import {herbe} from "./moteur/Textures";
import {ENZO, LINA, MAMAN, PAPA, PAPY, TOI} from "./moteur/Troupe";

export const Camera: React.FC<{pos: [number, number, number]; vise: [number, number, number]; fov?: number}> = ({pos, vise, fov = 32}) => {
	const {camera} = useThree();
	const c = camera as THREE.PerspectiveCamera;
	c.position.set(...pos); c.fov = fov; c.near = 1; c.far = 700; c.lookAt(...vise); c.updateProjectionMatrix();
	return null;
};
/** `net` : distance (unités de scène) du sujet net ; au-delà et en deçà, le fond se floute (gros plans). */
export const Effets: React.FC<{net?: number; flou?: number}> = ({net, flou = 3}) => (
	<EffectComposer multisampling={0}>
		{net ? <DepthOfField worldFocusDistance={net} worldFocusRange={Math.max(5, net * 0.9)} bokehScale={flou} /> : <></>}
		<HueSaturation saturation={0.1} />
		<BrightnessContrast brightness={0.01} contrast={0.05} />
		<SMAA />
		<Vignette darkness={0.22} offset={0.3} />
	</EffectComposer>
);
const Scene: React.FC<{f: number}> = ({f}) => {
	usePret();
	const t = 1.3;
	const gros = f === 1;
	return (<>
		<Lumiere ambiance="jour" cible={[0, 0, 0]} />
		<Camera pos={gros ? [1.6, 3.6, 13] : [0, 3.8, 21]} vise={gros ? [-1.6, 3.3, 0] : [0, 3.2, 0]} fov={gros ? 30 : 34} />
		<mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[400, 400]} /><meshStandardMaterial map={(() => {const h = herbe(); h.wrapS = h.wrapT = THREE.RepeatWrapping; h.repeat.set(40, 40); return h;})()} roughness={1} /></mesh>
		<mesh position={[0, 0.02, 3]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={mat("#e9dcc2", 0.95)}><planeGeometry args={[60, 7]} /></mesh>
		<Maison pos={[-9, 0, -6]} l={15} h={9.5} couleur="#fbe7b8" toit="#d9643f" porte="#2f6fb8" volets="#2f6fb8" />
		<Maison pos={[9, 0, -7]} l={13} h={9.5} couleur="#f6d3c2" toit="#b9523a" porte="#3f8f5a" volets="#3f8f5a" />
		<Arbre pos={[0.5, 0, -9]} s={1.7} /><Arbre pos={[-19, 0, -3]} s={1.5} /><Arbre pos={[19, 0, -4]} s={1.6} couleur="#4fae58" />
		<Perso nom="lina" {...LINA} pos={[-4.6, 0, 1]} lacet={8} t={t} yeux="malin" bouche="sourire" a={{brasD: [0, 34], brasG: [0, 34]}} />
		<Perso nom="toi" {...TOI} pos={[-1.6, 0, 1.4]} lacet={4} t={t} yeux="blase" bouche="malin" a={{brasG: [14, 6]}} />
		<Perso nom="enzo" {...ENZO} pos={[1.7, 0, 1]} lacet={-6} t={t} yeux="colere" bouche="dents" a={{brasD: [0, 26], brasG: [0, 26]}} />
		<Perso nom="papy" {...PAPY} pos={[4.9, 0, 1]} lacet={-10} t={t} yeux="content" bouche="sourire" a={{brasD: [70, 4]}} />
		<Perso nom="maman" {...MAMAN} pos={[7.6, 0, 0.4]} lacet={-14} t={t} yeux="surpris" bouche="o" />
		<Perso nom="papa" {...PAPA} pos={[-7.4, 0, 0.4]} lacet={14} t={t} yeux="neutre" bouche="sourire" />
		<Effets />
	</>);
};
export const Fiche: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{background: "#000"}}>
			<ThreeCanvas width={1920} height={1080} shadows dpr={1} camera={{fov: 34}} gl={{antialias: false, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1.0}}>
				<Scene f={f} />
			</ThreeCanvas>
		</AbsoluteFill>
	);
};
