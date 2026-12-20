// Essai de visage (15/12/2026) : une tête par image. Rendu :
// ../../node_modules/.bin/remotion render src/index.ts TestYeux out/t4/yeux --sequence --image-format=jpeg
import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, usePret4} from "./Perso4";
import {Cam4, Lumiere4, Post4, Salle, V} from "./Decor4";
import {COME, MILO} from "./Troupe4";
import {FormeOeil} from "./Visage4";

const FORMES_TEST: FormeOeil[] = ["amande", "ronde", "tranchante", "tombante", "manga", "miclose", "grande", "grande"];
const Scene: React.FC<{i: number}> = ({i}) => {
	const pret = usePret4();
	const cible = V(0, 12.75, 20), f = FORMES_TEST[i], chat = i === 7;
	return (
		<>
			<Lumiere4 amb="salle" cible={[0, 0, 0]} /><Cam4 v={{de: V(0, 12.75, 28.6), vers: cible, fov: 30}} k={0} t={0} />
			<Salle t={1.3} bougies={30} />
			{pret && (<>
				<Perso4 teteSeule nom="M" ouverts pos={[0, 13.62, 20]} lacet={-8} t={0} ampl={0} {...MILO} expr={chat ? "malice" : "sourire"} formeOeil={f} />
				<Perso4 teteSeule nom="C" ouverts pos={[0, 11.66, 20]} lacet={8} t={0} ampl={0} {...COME} expr={chat ? "malice" : "neutre"} formeOeil={f} />
			</>)}
			<Post4 cible={cible} flou={3} />
		</>
	);
};
export const TestYeux: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{backgroundColor: "#120d1c"}}>
			<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.1}}>
				<Scene i={Math.min(f, FORMES_TEST.length - 1)} />
			</ThreeCanvas>
		</AbsoluteFill>
	);
};
