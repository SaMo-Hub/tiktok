// Première minute en 3D (Three.js). Deux lieux posés une fois dans le même monde (la route à x ≈ 0, le collège à
// x ≈ 200) ; chaque plan est une caméra (position, visée, focale) et l'état des personnages. Numéros de plan : Minute.tsx.
import React from "react";
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Angles, Perso, Tenue, aplat, mat, usePret} from "./moteur/Perso";
import {ArbreE, Lumieres, MaisonE} from "./Etalon";
import {Plaque, affiche} from "./moteur/Lieux";
import {Car, College, Exterieur} from "./moteur/Decors";
import {ENZO, TOI} from "./moteur/Troupe";
import {Camera, Effets} from "./Fiche";
import {DUREE_MINUTE, FPS, Inserts, PLANS, parle, planA} from "./Minute";

type V3 = [number, number, number];
const CHAUFFEUR: Tenue = {tete: "#ffffff", haut: "#1e90ff", hautType: "chemise", bas: "#30323a", chaussures: "#2b2b33", cheveux: "#3a2a1e", coiffure: "chauve", moustache: "#3a2a1e", casquette: "#1f3fb0", carrure: 1.15};
const ELEVES: Tenue[] = [
	{tete: "#ffffff", haut: "#00c46a", hautType: "tee", bas: "#2b2b33", chaussures: "#ffffff", cheveux: "#b5521a", coiffure: "couettes", taille: 0.9},
	{tete: "#ffffff", haut: "#ff2f6d", hautType: "sweat", bas: "#1f3fb0", chaussures: "#ffcc00", cheveux: "#3a2a1e", coiffure: "meche", taille: 0.94},
	{tete: "#ffffff", haut: "#ffcc00", hautType: "tee", bas: "#4a4038", chaussures: "#ff2d2d", cheveux: "#5a2e1a", coiffure: "chignon", taille: 0.88},
	{tete: "#ffffff", haut: "#12b4c4", hautType: "sweat", bas: "#30323a", chaussures: "#ffffff", cheveux: "#231a3d", coiffure: "brosse", taille: 0.92},
];
const X = 200; // le collège
const Velo: React.FC<{pos: V3; c: string}> = ({pos, c}) => (<group position={pos}>
	{[-0.8, 0.8].map((x) => <mesh key={x} position={[x, 0.62, 0]} material={mat("#22232b", 0.7)}><torusGeometry args={[0.6, 0.08, 8, 22]} /></mesh>)}
	<mesh material={mat(c, 0.4)} position={[0, 1.0, 0]} rotation={[0, 0, 0.14]}><boxGeometry args={[1.7, 0.1, 0.1]} /></mesh>
	<mesh material={mat(c, 0.4)} position={[0.8, 1.2, 0]}><boxGeometry args={[0.1, 0.9, 0.1]} /></mesh>
	<mesh material={mat("#22232b", 0.6)} position={[-0.5, 1.3, 0]}><boxGeometry args={[0.5, 0.1, 0.24]} /></mesh>
</group>);
const Fumee: React.FC<{pos: V3; t: number}> = ({pos, t}) => (<group position={pos}>{[0, 1, 2, 3].map((i) => {
	const a = (t * 0.55 + i * 0.25) % 1;
	return <mesh key={i} position={[Math.sin(i * 2 + t * 2) * 0.4 + a * 0.6, a * 4, 0]} scale={0.5 + a * 1.1}><sphereGeometry args={[1, 16, 12]} /><meshBasicMaterial color="#5d5a66" transparent opacity={0.9 * (1 - a)} /></mesh>;
})}</group>);

type Plan = {pos: V3; vise: V3; fov: number; net?: number};
const gros = (x: number, z: number, y = 5.45, dx = -0.5): Plan => ({pos: [x + dx, y - 0.6, z + 9.4], vise: [x, y - 0.95, z], fov: 26, net: 9.4});
const CAMS: Record<number, Plan> = {
	0: {pos: [-2, 4.6, 33], vise: [-1.5, 5.6, 8], fov: 31}, 1: {pos: [-3.4, 4.6, 18], vise: [0, 5.0, 9.4], fov: 26}, 2: {pos: [2, 4, 34], vise: [2, 3.5, 9], fov: 32}, 3: gros(11.5, 10.5), 4: {pos: [13, 4.5, 24], vise: [10, 4, 10], fov: 30},
	5: {pos: [-24, 5.5, 22], vise: [-8, 3.2, 9], fov: 30}, 6: gros(-15, 11), 7: {pos: [-2, 4.6, 33], vise: [-1.5, 5.6, 8], fov: 31}, 8: {pos: [1.6, 9.2, 21], vise: [1.6, 8.9, 7.4], fov: 24},
	9: {pos: [-2, 4.6, 36], vise: [0, 5.4, 8], fov: 31},
	11: {pos: [X - 2, 4.6, 36], vise: [X - 2, 5, 5], fov: 32}, 12: {pos: [X - 12, 4.6, 25], vise: [X - 10.5, 4.3, 10], fov: 30}, 13: gros(X - 10.5, 10, 5.95), 14: {pos: [X, 3, -4], vise: [X, 2.4, -16], fov: 30},
	16: gros(X - 10.5, 10, 5.95), 17: {pos: [X, 4.6, 36], vise: [X + 1, 4.5, 7], fov: 32}, 18: gros(X + 1.6, 10.5), 19: {pos: [X + 3, 3, 27], vise: [X + 3, 2.6, 6.6], fov: 38}, 20: gros(X - 10.5, 10, 5.95),
	21: {pos: [X + 0.6, 3.1, 19.5], vise: [X + 1.6, 2.9, 10.5], fov: 24}, 22: {pos: [X - 10, 4.5, 30], vise: [X - 3, 4, 8], fov: 34}, 23: gros(X - 10.5, 10, 5.95),
	24: {pos: [X + 13, 3.8, 26], vise: [X + 10.4, 3.3, 8.5], fov: 30}, 25: {pos: [X + 14, 4, 25], vise: [X + 13.5, 3.4, 10.5], fov: 32}, 26: {pos: [X + 16, 3.9, 25], vise: [X + 16, 3.5, 11], fov: 30},
	27: gros(X + 19, 11, 5.45, 0.8), 28: gros(X + 13, 11, 5.45, -0.8), 29: {pos: [X, 4.6, 36], vise: [X, 4.5, 7], fov: 32}, 30: gros(X + 3, 12),
};
const Scene: React.FC<{t: number}> = ({t}) => {
	usePret();
	const {n, k, dt} = planA(t);
	const c = CAMS[n] ?? CAMS[n - 1] ?? CAMS[0];
	const gx = n === 9 ? -dt * 7 : 0; // la marche : tout le groupe avance vers −x, la caméra suit
	const pos = c.pos.map((v, i) => v + (c.vise[i] - v) * 0.05 * k + (i === 0 ? gx : 0)) as V3;
	const vise = [c.vise[0] + gx, c.vise[1], c.vise[2]] as V3;
	const e = parle(t) ? 0.5 + parle(t) * 0.2 : 0;
	const pas = (v = 9): Angles => ({jambeD: Math.sin(t * v) * 24, jambeG: -Math.sin(t * v) * 24});
	const college = n >= 11;
	const enPanne = n >= 2 && n <= 6, leve = n <= 1 || (n >= 7 && n <= 9);
	const descente = n === 17 ? Math.min(1, dt / 1.6) : n >= 18 ? 1 : 0;
	const enzoFace = n <= 13 || n === 23;
	return (<>
		<Lumieres cible={college ? [X, 0, 0] : [0, 0, 0]} />
		<Camera pos={pos} vise={vise} fov={c.fov} />
		<Exterieur>
			{[-60, -34, -22, 25, 48, 80, 120, 160, 176, 226, 250].map((x, i) => <ArbreE key={x} pos={[x, 0, -7 - (i % 3) * 5]} s={1.0 + (i % 2) * 0.15} />)}
			<MaisonE pos={[-44, 0, -26]} l={16} h={9} p={11} mur="#efe7d2" />
			<MaisonE pos={[38, 0, -28]} l={18} h={10} p={12} />
			<College pos={[X, 0, -30]} />
			<group position={[-34, 0, 0]}>
				<mesh position={[0, 2.4, 0]} material={mat("#c9ccd6", 0.5)} castShadow><cylinderGeometry args={[0.14, 0.14, 4.8, 10]} /></mesh>
				<Plaque pos={[0, 5.2, 0.1]} l={6.4} h={1.7} tex={affiche(["COLLÈGE 4 km"], "#1e6fe0", "#ffffff", 900, 240, false)} cle="panneau4" ep={0.14} />
			</group>
		</Exterieur>
		{/* ------------------------------ la route */}
		{enPanne && (<>
			<Car pos={[0, 0, 9]} />
			<Fumee pos={[7.8, 4.2, 9]} t={t} />
			{n >= 5 && ELEVES.map((el, i) => <Perso key={i} nom={`el${i}`} {...el} pos={[-8.6 - (i % 2) * 0.5, 0, 7.4 + i * 1.2]} lacet={90} t={t} yeux="colere" bouche="dents" a={{brasD: [84, 0], brasG: [84, 0], buste: [16, 0], jambeD: 18, jambeG: -14}} ampl={0.4} />)}
			<Perso nom="chauffeur" {...CHAUFFEUR} pos={[11.5, 0, 10.5]} lacet={n === 4 ? -40 : 0} t={t} yeux={n === 3 ? "triste" : "neutre"} bouche={n === 3 ? "triste" : "o"} a={n === 4 ? {brasD: [120 + Math.sin(t * 10) * 14, 20]} : {}} ampl={0.5} />
			{n === 6 && <Perso nom="toi" {...TOI} pos={[-15, 0, 11]} lacet={8} t={t} yeux="malin" bouche="malin" a={{brasG: [150, 8]}} ampl={0.5} />}
		</>)}
		{leve && (<group position={[gx, 0, 0]}>
			<Car pos={[1.6, 4.32 + Math.sin(t * 9) * 0.05, 7.6]} rot={[0, 0, -3]} echelle={0.9} />
			<Perso nom="toi" {...TOI} pos={[0, 0, 9.4]} lacet={n === 1 ? 0 : -32} t={t} yeux="blase" bouche="malin" a={{brasG: [164, 8], brasD: [-16, 4], ...(n === 1 ? {} : pas())}} ampl={0.3} />
		</group>)}
		{/* ------------------------------ le collège */}
		{college && (<>
			<Velo pos={[X - 5.4, 0, 6.6]} c="#ff2d2d" /><Velo pos={[X + 12.4, 0, 5.2]} c="#1e90ff" />
			{n === 14 ? (<>
				<Perso nom="enzoCP" {...ENZO} taille={0.62} pos={[X - 2, 0, -16]} lacet={50} t={t} yeux="rire" bouche="rire" a={{brasG: [80 + Math.sin(t * 12) * 5, 0]}} ampl={0.5} />
				<Perso nom="toiCP" {...TOI} taille={0.5} pos={[X + 2, 0, -16]} lacet={-20} t={t} yeux="triste" bouche="triste" ampl={0.3} />
			</>) : (<Perso nom="enzo" {...ENZO} pos={[X - 10.5, 0, 10]} lacet={enzoFace ? 8 : n === 16 || n === 20 ? 16 : 62} t={t} yeux={n === 22 || n === 23 ? "choque" : n === 16 || n === 20 ? "surpris" : "colere"} bouche={n >= 22 ? "grand_o" : "dents"}
				regard={!enzoFace ? "droite" : "centre"} energie={n === 23 ? e : 0} a={{brasD: [0, n === 12 ? 34 : 22], brasG: [0, n === 12 ? 34 : 22]}} ampl={0.4} />)}
			{n >= 17 && <Car pos={[X + 3, (1 - descente) * 4.3, 6.6]} rot={[0, 0, -(1 - descente) * 3]} echelle={0.9} />}
			{n >= 17 && n <= 23 && n !== 19 && <Perso nom="toi" {...TOI} pos={[X + 1.6, 0, 10.5]} lacet={0} t={t} yeux={n === 18 ? "determine" : "blase"} bouche={n === 18 ? "ligne" : "malin"}
				a={{brasG: n === 17 ? [164 - descente * 150, 8] : n === 18 ? [150, 8] : [0, 0]}} ampl={0.4} />}
			{n === 24 && <Perso nom="toi" {...TOI} pos={[X + 11.6, 0, 9.4]} lacet={-70} t={t} yeux="blase" bouche="malin" a={{brasD: [86, 0]}} ampl={0.4} />}
			{n === 25 && ELEVES.map((el, i) => <Perso key={i} nom={`el${i}`} {...el} tete="#b9ec9a" pos={[X + 11.4 + i * 1.6 + dt * 0.6, 0, 10 + (i % 2) * 1.6]} lacet={Math.sin(t * 4 + i) * 16} t={t} yeux="triste" bouche="vague" a={{buste: [10, Math.sin(t * 5 + i * 2) * 12]}} ampl={1.4} />)}
			{n >= 26 && n <= 28 && (<>
				<Perso nom="chauffeur" {...CHAUFFEUR} casquette={n === 28 ? undefined : "#1f3fb0"} pos={[X + 19, 0, 11]} lacet={n === 27 ? 0 : -62} t={t} yeux="content" bouche="sourire" energie={n === 27 ? e : 0} a={n === 26 ? {brasD: [70, 0, 20]} : {}} ampl={0.5} />
				<Perso nom="toi" {...TOI} casquette={n === 28 ? "#1f3fb0" : undefined} pos={[X + 13, 0, 11]} lacet={n === 28 ? 0 : 62} t={t} yeux={n === 28 ? "blase" : "neutre"} bouche={n === 28 ? "malin" : "sourire"} ampl={0.5} />
			</>)}
			{n >= 29 && <Perso nom="toi" {...TOI} casquette="#1f3fb0" pos={[X + 3, 0, 12]} lacet={0} t={t} yeux="blase" bouche="malin" ampl={0.5} />}
		</>)}
		<Effets net={c.net} flou={3.2} />
	</>);
};
const Toile: React.FC<{t: number}> = ({t}) => (
	<ThreeCanvas width={1920} height={1080} shadows dpr={1} camera={{fov: 32}} gl={{antialias: false, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1.0}}>
		<Scene t={t} />
	</ThreeCanvas>
);
const Habillage: React.FC<{t: number}> = ({t}) => {
	const {n, k, dt} = planA(t);
	return (<>
		{n === 14 && <><AbsoluteFill style={{background: "#ffb347", opacity: 0.22}} />
			<div style={{position: "absolute", top: 60, left: 80, fontSize: 150, fontFamily: "Outfit", fontWeight: 900, color: "#fff", WebkitTextStroke: "16px #231a3d", paintOrder: "stroke fill"}}>AU CP</div></>}
		<Inserts n={n} dt={dt} k={k} />
	</>);
};
export const Minute3D: React.FC = () => {
	const t = useCurrentFrame() / FPS;
	return (<AbsoluteFill style={{background: "#000"}}><Toile t={t} /><Habillage t={t} /><Audio src={staticFile("ep/gravite/voice.mp3")} /></AbsoluteFill>);
};
/** Relecture : une image au milieu de chaque plan. */
export const Apercu3D: React.FC = () => {
	const j = useCurrentFrame();
	const t = (PLANS[j] + (PLANS[j + 1] ?? DUREE_MINUTE)) / 2;
	return (<AbsoluteFill style={{background: "#000"}}><Toile t={t} /><Habillage t={t} />
		<div style={{position: "absolute", top: 20, left: 30, fontSize: 90, fontFamily: "Outfit", fontWeight: 900, color: "#fff", WebkitTextStroke: "10px #000", paintOrder: "stroke fill"}}>{j}</div></AbsoluteFill>);
};
