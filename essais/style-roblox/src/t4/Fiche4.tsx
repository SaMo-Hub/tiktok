// Fiche du style t4 (15/12/2026) : une vue par image, pour comparer aux images de la référence.
// Rendu : ../../node_modules/.bin/remotion render src/index.ts Fiche4 out/t4/fiche --sequence --image-format=jpeg
import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, usePret4} from "./Perso4";
import {Cam4, Chandelier, Lumiere4, Orbe, Post4, SALLE, Salle, V, Vue4} from "./Decor4";
import {COME, DIRECTRICE, ELEVES, GARDE, MERE, MILO, MILO_ECOLE} from "./Troupe4";
import {Expr} from "./Visage4";

const O = SALLE.orbe;
const VUES: Vue4[] = [
	{de: V(1.6, 4.5, 9.2), vers: V(0.2, 4.35, 4), fov: 30, flou: 5},                      // 0 gros plan héros
	{de: V(-3.0, 3.9, 5.4), vers: V(-4.0, 4.4, 0), fov: 34, flou: 5},                      // 1 rival, contre-plongée
	{de: V(0, 6.5, 26), vers: V(0, 6.5, -10), fov: 46, flou: 0},                           // 2 la salle, plan large
	{de: V(5.5, 3.2, 1.5), vers: V(0.4, 3.9, -7), fov: 40, flou: 3},                       // 3 héros devant l'orbe
	{de: V(0, 34.0, 66), vers: V(0, 34.0, 50), fov: 28, flou: 0},                          // 4 planche d'expressions
	{de: V(-3.2, 5.4, 0.6), vers: V(0.2, 4.6, 4), fov: 32, flou: 4},                       // 5 cheveux de trois quarts dos
	{de: V(9, 4.2, 12), vers: V(6, 3.6, 4), fov: 40, flou: 3},                             // 6 groupe
	{de: V(0, 3.2, 44), vers: V(0, 2.7, 25), fov: 30, flou: 3},                         // 7 les deux personnages de référence, en pied
	{de: V(-1.2, 4.7, 31.2), vers: V(-1.75, 4.45, 25.6), fov: 26, flou: 4},               // 8 Milo, gros plan
	{de: V(1.4, 4.7, 31.2), vers: V(1.95, 4.45, 25.6), fov: 26, flou: 4},                 // 9 Côme, gros plan
	{de: V(-5.5, 3.6, 17), vers: V(0, 2.9, 25), fov: 34, flou: 3},                         // 10 les deux, de dos trois quarts
];
const EXPRS: Expr[] = ["neutre", "sourire", "determine", "surpris", "joie", "calme", "mepris", "colere", "douleur", "vide", "triste", "peur"];

const Scene: React.FC<{vue: number}> = ({vue}) => {
	const pret = usePret4();
	const t = 1.3, v = VUES[vue];
	return (
		<>
			<Lumiere4 amb="salle" cible={[0, 0, 0]} /><Cam4 v={v} k={0} t={t} />
			<Salle t={t} /><Orbe t={t} couleur="#ffb23a" force={1} />
			{[-1, 1].map((c) => [14, 4, -6].map((z, i) => <Chandelier key={`${c}${z}`} p={[c * 5.2, 0, z]} t={t} g={i + c} lumiere={i === 1 ? 9 : 6} />))}
			{pret && (<>
				<Perso4 nom="Milo" ouverts pos={[0.2, 0, 4]} lacet={vue === 3 ? 180 : 8} t={t} {...MILO} expr={vue === 0 ? "neutre" : "surpris"} a={{brasD: [6, 4], brasG: [-4, 3]}} />
				<Perso4 nom="Come" ouverts pos={[-4, 0, 0]} lacet={-12} t={t} {...COME} expr="mepris" a={{brasD: [58, 22], brasG: [4, 4], cou: [-4, 0, 4]}} />
				<Perso4 nom="Mere" ouverts pos={[6, 0, 4]} lacet={-20} t={t} {...MERE} expr="joie" a={{brasD: [120, 16], brasG: [110, 20]}} />
				<Perso4 nom="Dir" ouverts pos={[3.2, 1, -14]} lacet={0} t={t} {...DIRECTRICE} expr="calme" a={{brasD: [30, 30]}} />
				<Perso4 nom="Milo2" ouverts pos={[8.6, 0, 3.4]} lacet={-26} t={t} {...MILO_ECOLE} expr="determine" />
				<Perso4 nom="Garde" ouverts pos={[11.5, 0, 2]} lacet={-30} t={t} {...GARDE} expr="neutre" />
				<Perso4 nom="MiloRef" ouverts pos={[-1.75, 0, 25]} lacet={10} t={t} {...MILO} expr="determine" a={{brasD: [4, 6], brasG: [22, 10]}} />
				<Perso4 nom="ComeRef" ouverts pos={[1.95, 0, 25]} lacet={vue === 9 ? 2 : -12} t={t} {...COME} expr="colere" a={{brasD: [6, 8], brasG: [4, 5], cou: [0, 0, 0]}} />
				{ELEVES.map((e, i) => <Perso4 key={i} nom={"E" + i} ouverts pos={[-9 - (i % 3) * 2.6, 0, 6 - Math.floor(i / 3) * 3]} lacet={40} t={t + i} {...e} expr={["sourire", "joie", "neutre", "surpris", "mepris", "calme"][i] as Expr} a={{brasD: [i % 2 ? 150 : 0, 14]}} />)}
				{EXPRS.map((e, i) => <Perso4 key={e} teteSeule nom={"X" + i} ouverts pos={[(i % 3 - 1) * 1.8, 34 + (1.5 - Math.floor(i / 3)) * 1.85, 50]} lacet={0} t={0} ampl={0} {...(i % 3 === 1 ? COME : i % 3 === 2 ? MERE : MILO)} expr={e} lueur={e === "colere"} />)}
				<pointLight position={[3, 36, 58]} color="#ffe0c0" intensity={60} distance={30} decay={1.6} />
			</>)}
			<Post4 cible={v.vers} flou={v.flou ?? 0} />
		</>
	);
};
export const N_FICHE4 = VUES.length;
export const Fiche4: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{backgroundColor: "#120d1c"}}>
			<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.1}}>
				<Scene vue={Math.min(f, VUES.length - 1)} />
			</ThreeCanvas>
		</AbsoluteFill>
	);
};
