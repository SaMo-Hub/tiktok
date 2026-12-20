// ESSAI HYBRIDE (14/12/2026) — marionnettes 2D posées par-dessus le décor 3D, sur deux plans de la vidéo « vitesse » de TOI
// (gros plan à 21,2 s, course de profil à 17,0 s). Étalon interne, JAMAIS PUBLIÉ. Image 0 : gros plan ; image 1 : course.
import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {usePret} from "./moteur/Perso";
import {Lumieres} from "./Etalon";
import {Stade} from "./EtalonVideo";
import {Camera, Effets} from "./Fiche";
import {ENCRE, Marionnette, TenueM} from "./plat/Marionnette";

const RIVAL: TenueM = {haut: "#f0281f", bande: "#ffffff", manches: "courtes", bas: "#17151d", jambes: "short", chaussures: "#f6f5fb", rayures: "#e8242b", coiffure: "plateau", cheveux: "#16131d"};
const Decor: React.FC<{f: number}> = ({f}) => {
	usePret();
	return (<>
		<Lumieres cible={[0, 0, 0]} />
		{f === 0 ? <Camera pos={[6.8, 3.0, 1.6]} vise={[-1.1, 2.6, 1]} fov={32} /> : <Camera pos={[-2, 2.4, 34]} vise={[6, 6, -40]} fov={28} />}
		<Stade />
		<Effets />
	</>);
};
const RubanPlat: React.FC = () => (<g>
	<path id="rub" d="M -420 250 L 40 262 L 120 252 L 420 330 L 420 372 L 118 292 L 40 304 L -420 290 Z" fill="#ffffff" stroke={ENCRE} strokeWidth={4} strokeLinejoin="round" transform="translate(0 -545)" />
	<clipPath id="crub"><use href="#rub" /></clipPath>
	<g clipPath="url(#crub)">{Array.from({length: 22}, (_, i) => <polygon key={i} points={`${-430 + i * 40},-320 ${-410 + i * 40},-320 ${-422 + i * 40},-150 ${-442 + i * 40},-150`} fill="#f0281f" />)}</g>
</g>);
export const Hybride: React.FC = () => {
	const f = useCurrentFrame();
	return (<AbsoluteFill style={{background: "#000"}}>
		<AbsoluteFill style={{filter: f === 0 ? "blur(7px)" : "blur(0.6px)", transform: "scale(1.02)"}}>
			<ThreeCanvas width={1920} height={1080} shadows dpr={1} camera={{fov: 36}} gl={{antialias: false, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1.0}}><Decor f={f} /></ThreeCanvas>
		</AbsoluteFill>
		<svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}}>
			{f === 0
				? <Marionnette {...RIVAL} x={930} y={1748} s={2.62} vue="face" yeux="blase" bouche="parle" ouvre={0.75} entre={<RubanPlat />}
					pose={{lb: [0.8, 0.66], brasG: [37, -60], brasD: [37, -60], tete: -5}} />
				: <Marionnette {...RIVAL} x={900} y={978} s={1.3} vue="profil" yeux="blase" bouche="parle" ouvre={0.1} ombre
					pose={{buste: 7, brasG: [-8, 88], brasD: [24, 96], jambeG: [20, 10], jambeD: [-2, -96], tete: -2}} />}
		</svg>
	</AbsoluteFill>);
};
