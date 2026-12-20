// Essai de tête sous lumière neutre de studio (15/12/2026), cadré tête et épaules, de face.
// Rendu : remotion render src/index.ts TestTete out/t4/tete --sequence --image-format=jpeg
import React from "react";
import {AbsoluteFill, getInputProps, useCurrentFrame} from "remotion";
import {VISAGE_CONTROLE} from "./Visage4";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, usePret4} from "./Perso4";
import {Cam4, V} from "./Decor4";
import {COME, MILO, MILO_MAGE} from "./Troupe4";

const PERSOS = [COME, MILO];
// images 0-1 : de face ; 2-3 : trois quarts ; 4-5 : profil ; 6-7 : dos (pour juger les coiffures sous tous les angles)
const LACETS = [0, 0, 40, 40, 90, 90, 180, 180, 0, 0, 40, 40, 90, 90, 180, 180, 0, 40, 90, 180]; // 8-15 : mêmes angles, cadré buste (tenues) ; 16-19 : Milo en mage, buste, 4 angles // degrés
const Scene: React.FC<{i: number}> = ({i}) => {
	const pret = usePret4();
	return (
		<>
			<color attach="background" args={["#1d1f24"]} />
			<hemisphereLight args={["#fff6f0", "#d8b8ac", 1.5]} />
			<directionalLight position={[6, 12, 20]} intensity={0.9} />
			<Cam4 v={i >= 8 ? {de: V(0, 4.6, 40), vers: V(0, 3.9, 0), fov: 6.4} : {de: V(0, 4.45, 40), vers: V(0, 4.35, 0), fov: 4.2}} k={0} t={0} />
			{pret && <Perso4 nom="T" ouverts pos={[0, 0, 0]} lacet={LACETS[i]} t={0} ampl={0} {...(i >= 16 ? MILO_MAGE : PERSOS[i % 2])} expr="neutre" a={{brasD: [0, -1.5], brasG: [0, -1.5]}} />}
		</>
	);
};
export const TestTete: React.FC = () => {
	const f = useCurrentFrame();
	// --props='{"brut":true}' : visage-image d'origine (contrôle « neutre identique » des visages animés)
	VISAGE_CONTROLE.brut = !!(getInputProps() as {brut?: boolean}).brut;
	return (
		<AbsoluteFill style={{backgroundColor: "#1d1f24"}}>
			<ThreeCanvas width={1080} height={1080} dpr={1} gl={{antialias: true, toneMapping: THREE.NoToneMapping}}>
				<Scene i={Math.min(f, LACETS.length - 1)} />
			</ThreeCanvas>
		</AbsoluteFill>
	);
};
