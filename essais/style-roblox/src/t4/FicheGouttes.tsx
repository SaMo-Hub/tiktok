// Fiche d'images fixes des gouttes et éclaboussures cartoon (bibliotheque/three/effets/Eclaboussure.tsx), épisode « Le mur d'eau » p3.
import React from "react";
import {AbsoluteFill} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {Eclaboussure, GoutteChute} from "../../../../bibliotheque/three/effets/Eclaboussure";

export const FicheGouttes: React.FC = () => (
	<AbsoluteFill style={{background: "linear-gradient(#5ea8ee, #bfe2fa)"}}>
		<ThreeCanvas width={1080} height={1920} dpr={1} camera={{position: [0, 8, 95], fov: 30}} gl={{antialias: true}}>
			<ambientLight intensity={0.7} />
			<directionalLight position={[-8, 12, 10]} intensity={1.8} />
			<GoutteChute p={[-9, 0]} y={13} r={3} etire={1} />
			<GoutteChute p={[0, 0]} y={13} r={3} etire={0} />
			<GoutteChute p={[9, 0]} y={12} r={3} etire={0} ecrase={0.8} />
			<Eclaboussure p={[-9, -4, 0]} age={0.09} r={5.5} haut={7} />
			<Eclaboussure p={[0, -4, 0]} age={0.3} r={5.5} haut={7} />
			<Eclaboussure p={[9, -4, 0]} age={0.75} r={5.5} haut={7} />
			<Eclaboussure p={[-9, -14, 0]} age={0.18} r={5.5} haut={7} />
			<Eclaboussure p={[0, -16, 0]} age={0.5} r={5.5} haut={7} />
			<Eclaboussure p={[9, -16, 0]} age={1.1} r={5.5} haut={7} />
		</ThreeCanvas>
	</AbsoluteFill>
);
