// Fiche pour miniature « La flamme blanche » (21/12/2026) : tous les personnages côte à côte, en pied, de face, repos.
// Image unique (en pied).
// Rendu : ../../node_modules/.bin/remotion render src/index.ts FicheMiniaFlamme out/t4/minia-flamme --sequence --image-format=png --concurrency=1
import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Tenue4, usePret4} from "./Perso4";
import {Cam4, V, V3} from "./Decor4";
import {pose, poser} from "./Poses4";
import {BASTIEN, COME, DIRECTRICE4, MERE4, MILO, NAIA, ZEPHINE, uniforme} from "./Troupe4";
import {OmbreP6} from "./ObjetsFlammeP6";

const MILO_LUMIERE: Tenue4 = {...MILO, echarpe: undefined, ...uniforme("lumiere")} as Tenue4;
const BG = "#2b3042";
// [tenue, x, z, lacet]
const RANG: [Tenue4, number, number, number][] = [
	[DIRECTRICE4, -10.2, 0, 8], [MERE4, -6.8, 0, 6], [NAIA, -3.4, 0, 4], [MILO_LUMIERE, 0, 1.8, 0], [COME, 3.4, 0, -4], [BASTIEN, 6.9, 0, -6], [ZEPHINE, 10.3, 0, -8]];
const REPOS = poser({...pose("repos", 0, {sol: false})});
const OMBRE_A = poser({...pose("repos", 0, {sol: false}), brasD: [20, 14, 20], brasG: [20, 14, 20]});

const Scene: React.FC<{f: number}> = ({f}) => {
	const pret = usePret4();
	const v = f === 0 ? {de: V(0, 6.0, 72), vers: V(0, 5.9, 0), fov: 11.6} : {de: V(0, 5.8, 72), vers: V(0, 5.7, 0), fov: 11.6};
	return (<>
		<color attach="background" args={[BG]} />
		<hemisphereLight args={["#fff6f0", "#c8b0a8", 1.55]} />
		<directionalLight position={[4, 12, 30]} intensity={1.0} />
		<directionalLight position={[-12, 8, 20]} intensity={0.35} />
		<directionalLight position={[0, 10, -14]} intensity={0.3} />
		<Cam4 v={v} k={0} t={0} />
		{pret && <>
			<OmbreP6 tenue={MILO} p={[0, 0, -8] as V3} lacet={0} t={1} s={2.0} a={OMBRE_A} six />
			{RANG.map(([tn, x, z, lac], i) => <Perso4 key={i} nom={"M" + i} ouverts pos={[x, 0, z]} lacet={lac} t={0} ampl={0} {...tn} a={REPOS} expr="neutre" />)}
		</>}
	</>);
};

export const FicheMiniaFlamme: React.FC = () => {
	const f = 0*useCurrentFrame();
	return (<AbsoluteFill style={{backgroundColor: BG}}>
		<ThreeCanvas width={1920} height={1080} dpr={1} gl={{antialias: true, toneMapping: THREE.NoToneMapping}}><Scene f={f} /></ThreeCanvas>
	</AbsoluteFill>);
};
