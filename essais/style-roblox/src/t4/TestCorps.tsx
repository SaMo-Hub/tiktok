// Comparaison de forme avec le modèle R6 (15/12/2026) : notre corps nu, sans cheveux, en quatre vues
// (face, trois quarts, profil, dos). Rendu : remotion render src/index.ts TestCorps out/t4/corps --sequence --image-format=png
import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, usePret4} from "./Perso4";
import {Cam4, V} from "./Decor4";
import {MILO} from "./Troupe4";

const D = 60, C = V(0, 2.6, 0);
const VUES = [V(0, 2.6, D), V(D * 0.7, 2.6 + D * 0.25, D * 0.7), V(D, 2.6, 0), V(0, 2.6, -D), V(D * 0.16, 4.6 + D * 0.06, D * 0.3)];
const Scene: React.FC<{i: number}> = ({i}) => {
	const pret = usePret4();
	return (
		<>
			<color attach="background" args={["#000000"]} />
			<hemisphereLight args={["#ffffff", "#8a8a8a", 1.3]} />
			<directionalLight position={VUES[i].clone().add(V(8, 14, 6))} intensity={1.7} />
			<Cam4 v={{de: VUES[i], vers: i === 4 ? V(0, 4.55, 0) : C, fov: i === 4 ? 5.2 : 8.9}} k={0} t={0} />
			{pret && <Perso4 nu nom="N" ouverts pos={[0, 0, 0]} lacet={0} t={0} ampl={0} {...MILO} echarpe={undefined} peau="#8c8c8c" expr="sourire" a={{brasD: [0, -1.5], brasG: [0, -1.5]}} />}
		</>
	);
};
export const TestCorps: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<ThreeCanvas width={1080} height={1920} dpr={1} gl={{antialias: true}}>
				<Scene i={Math.min(f, 4)} />
			</ThreeCanvas>
		</AbsoluteFill>
	);
};
