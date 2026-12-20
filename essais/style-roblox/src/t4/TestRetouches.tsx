// Contrôle des retouches de la troupe (16/12/2026) : la mère qui marche (jupe longue montée sur le bassin, jambes à ±20°),
// sous 4 angles, puis trois figurants à peau foncée vus de loin (lisibilité des yeux).
// Rendu : ../../node_modules/.bin/remotion render src/index.ts TestRetouches out/t4/retouches --sequence --image-format=jpeg --concurrency=1
import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, usePret4} from "./Perso4";
import {Cam4, V} from "./Decor4";
import {MERE4, figurant} from "./Troupe4";

const LACETS = [0, 40, 90, 180];
export const N_TEST_RETOUCHES = 9;
const Scene: React.FC<{i: number}> = ({i}) => {
	const pret = usePret4();
	const studio = (<>
		<color attach="background" args={["#1d1f24"]} />
		<hemisphereLight args={["#fff6f0", "#d8b8ac", 1.5]} />
		<directionalLight position={[6, 12, 20]} intensity={0.9} />
		<directionalLight position={[-8, 6, -14]} intensity={0.35} />
	</>);
	if (i < 8) {
		const pas = i < 4 ? 20 : -20;
		return (<>{studio}<Cam4 v={{de: V(0, 2.95, 70), vers: V(0, 2.95, 0), fov: 5.6}} k={0} t={0} />
			{pret && <Perso4 nom="M" ouverts pos={[0, 0, 0]} lacet={LACETS[i % 4]} t={0} ampl={0} {...MERE4} expr="neutre" a={{jambeD: -pas, jambeG: pas, brasD: [pas * 0.8, 3], brasG: [-pas * 0.8, 3]}} />}</>);
	}
	// figurants à peau foncée de loin (tirages 1 à 60 dont la peau est une des 3 plus sombres)
	const fonces = Array.from({length: 60}, (_, k) => figurant(k + 1)).filter((t) => ["#b07650", "#8a5a3c", "#6a4330"].includes(t.peau)).slice(0, 3);
	return (<>{studio}<Cam4 v={{de: V(0, 2.95, 80), vers: V(0, 3.6, 0), fov: 9}} k={0} t={0} />
		{pret && fonces.map((t, j) => <Perso4 key={j} nom={"F" + j} ouverts pos={[(j - 1) * 4.1, 0, 0]} lacet={0} t={0} ampl={0} {...t} expr="neutre" />)}</>);
};
export const TestRetouches: React.FC = () => {
	const f = Math.min(useCurrentFrame(), N_TEST_RETOUCHES - 1);
	return (
		<AbsoluteFill style={{backgroundColor: "#1d1f24"}}>
			<ThreeCanvas width={1080} height={1080} dpr={1} gl={{antialias: true, toneMapping: THREE.NoToneMapping}}><Scene i={f} /></ThreeCanvas>
		</AbsoluteFill>
	);
};
