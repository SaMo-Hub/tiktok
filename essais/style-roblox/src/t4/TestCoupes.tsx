// Planche des coupes lisses et texturées (16/12/2026) : chaque coupe sur une tête, 4 angles (face, trois quarts, profil, dos),
// lumière neutre de studio. Images 0-35 = coupe (i >> 2), angle (i % 4).
// Rendu : ../../node_modules/.bin/remotion render src/index.ts TestCoupes out/t4/coupes --sequence --image-format=jpeg --concurrency=1
// puis python3 outils/planche_coupes.py → out/t4/coupes.jpg
import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Tenue4, usePret4} from "./Perso4";
import {Cam4, V} from "./Decor4";
import {CoifLisse} from "./Cheveux4";

/** [coupe, peau, cheveux, tête de figurant, décalage des yeux] */
export const COUPES_ESSAI: [CoifLisse, string, string, string, number][] = [
	["raieCote", "#f1cfae", "#5a3a22", "tete-fig3-2", -0.082],
	["raieMilieu", "#f8dccb", "#7a4a24", "tete-fig1-2", -0.052],
	["miLongs", "#e6b892", "#a8642a", "tete-fig4-2", -0.055],
	["bol", "#f1cfae", "#c8a060", "tete-fig6-2", -0.051],
	["afroCourt", "#8a5a3c", "#1e1a1c", "tete-fig2-2", -0.037],
	["fonduTexture", "#6a4330", "#1e1a1c", "tete-fig5-2", -0.075],
	["longsLisses", "#f8dccb", "#3a2a20", "tete-fig7-2", -0.062],
	["couettes", "#e6b892", "#6a2a1e", "tete-fig2-2", -0.037],
	["carreFrange", "#d29a72", "#2a3550", "tete-fig5-2", -0.075],
];
const LACETS = [0, 40, 90, 180];
const Scene: React.FC<{i: number}> = ({i}) => {
	const pret = usePret4(), [coiffure, peau, cheveux, img, dy] = COUPES_ESSAI[i >> 2];
	const t: Tenue4 = {visageImage: img, visageYeuxY: dy, visageBoucheY: -0.05, peau, cheveux, coiffure, habit: {type: "tunique", c1: ["#5a6a4a", "#4a5a6a", "#7a4a2e"][(i >> 2) % 3], graine: 1}} as Tenue4;
	return (<>
		<color attach="background" args={["#1d1f24"]} />
		<hemisphereLight args={["#fff6f0", "#d8b8ac", 1.5]} />
		<directionalLight position={[6, 12, 20]} intensity={0.9} />
		<directionalLight position={[-8, 6, -14]} intensity={0.35} />
		<Cam4 v={{de: V(0, 4.45, 40), vers: V(0, 4.3, 0), fov: 4.8}} k={0} t={0} />
		{pret && <Perso4 nom="C" ouverts pos={[0, 0, 0]} lacet={LACETS[i % 4]} t={0} ampl={0} {...t} expr="neutre" />}
	</>);
};
export const N_TEST_COUPES = COUPES_ESSAI.length * 4;
export const TestCoupes: React.FC = () => {
	const f = Math.min(useCurrentFrame(), N_TEST_COUPES - 1);
	return (
		<AbsoluteFill style={{backgroundColor: "#1d1f24"}}>
			<ThreeCanvas width={1080} height={1080} dpr={1} gl={{antialias: true, toneMapping: THREE.NoToneMapping}}><Scene i={f} /></ThreeCanvas>
		</AbsoluteFill>
	);
};
