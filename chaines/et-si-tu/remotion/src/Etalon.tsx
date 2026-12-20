// ÉTALON DE QUALITÉ — reproduction interne d'un plan de la chaîne TOI (references/toi/f_20.5.jpg), pour atteindre
// son niveau de finition. JAMAIS PUBLIÉ : le personnage et le cadrage sont une copie ; le style de la chaîne s'en dérivera.
import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso, Tenue, mat, usePret} from "./moteur/Perso";
import {useThree} from "@react-three/fiber";
import {toile} from "./moteur/Textures";
import {Camera, Effets} from "./Fiche";

export const ETALON_HEROS: Tenue = {tete: "#ffffff", haut: "#1f5fe8", hautType: "sweat", cordons: "#35c8f0", bas: "#1f3a7a", chaussures: "#dfe3f0", cheveux: "#111018", coiffure: "chauve", montre: "#f08a1a"};
export const ETALON_RIVAL: Tenue = {tete: "#ffffff", haut: "#e8242b", hautType: "tee", bande: "#ffffff", bas: "#1b1b22", basType: "short", chaussures: "#f4f4f8", cheveux: "#111018", coiffure: "plateau"};
type V3 = [number, number, number];
// ---------------------------------------------------------------- décor de l'étalon (relevé sur la référence)
const cielT = () => toile("ciel-etalon", 8, 256, (g) => {
	const d = g.createLinearGradient(0, 0, 0, 256); d.addColorStop(0, "#5fa9f7"); d.addColorStop(0.62, "#9fd0ff"); d.addColorStop(1, "#d4ecff");
	g.fillStyle = d; g.fillRect(0, 0, 8, 256);
});
export const Lumieres: React.FC<{cible: V3}> = ({cible}) => {
	const {scene} = useThree();
	scene.background = cielT(); scene.fog = null;
	const soleil = React.useMemo(() => {
		const d = new THREE.DirectionalLight("#fff8ea", 1.75);
		d.position.set(cible[0] - 34, 46, cible[2] + 30); d.target.position.set(...cible);
		d.castShadow = true; d.shadow.mapSize.set(4096, 4096);
		const c = d.shadow.camera as THREE.OrthographicCamera; c.left = -60; c.right = 60; c.top = 60; c.bottom = -60; c.near = 1; c.far = 200;
		d.shadow.bias = -0.0004; d.shadow.normalBias = 0.04; d.shadow.radius = 5;
		return d;
	}, [cible]);
	return (<><primitive object={soleil} /><primitive object={soleil.target} /><hemisphereLight args={["#ffffff", "#b4d6a0", 1.3]} /></>);
};
const toits = new Map<string, THREE.BufferGeometry>();
const toit = (largeur: number, hauteur: number, longueur: number) => {
	const k = `${largeur}-${hauteur}-${longueur}`;
	let g = toits.get(k);
	if (!g) {
		const f = new THREE.Shape([new THREE.Vector2(-largeur / 2, 0), new THREE.Vector2(largeur / 2, 0), new THREE.Vector2(0, hauteur)]);
		g = new THREE.ExtrudeGeometry(f, {depth: longueur, bevelEnabled: false}); toits.set(k, g);
	}
	return g;
};
/** Maison à toit en bâtière qui déborde, fenêtres bleues encadrées. */
export const MaisonE: React.FC<{pos: V3; l: number; h: number; p: number; mur?: string; rot?: number}> = ({pos, l, h, p, mur = "#a4a2a8", rot = 0}) => (<group position={pos} rotation={[0, rot, 0]}>
	<mesh position={[0, h / 2, 0]} material={mat(mur, 0.95)} castShadow receiveShadow><boxGeometry args={[l, h, p]} /></mesh>
	<mesh position={[-(l + 1.4) / 2, h - 0.05, 0]} rotation={[0, Math.PI / 2, 0]} material={mat("#d9623a", 0.85)} castShadow geometry={toit(p + 1.6, p * 0.42, l + 1.4)} />
	{[-0.3, 0.02, 0.32].map((f) => <group key={f} position={[l * f, h * 0.45, p / 2 + 0.04]}>
		<mesh material={mat("#e8e6ee", 0.8)}><planeGeometry args={[l * 0.13, h * 0.3]} /></mesh>
		<mesh position={[0, 0, 0.02]} material={mat("#3b84da", 0.5)}><planeGeometry args={[l * 0.105, h * 0.25]} /></mesh>
	</group>)}
</group>);
/** Arbre à feuillage en grosses boules, tronc fin et haut. */
export const ArbreE: React.FC<{pos: V3; s?: number}> = ({pos, s = 1}) => (<group position={pos} scale={s}>
	<mesh position={[0, 3.2, 0]} material={mat("#7d4b2c", 0.95)} castShadow><cylinderGeometry args={[0.28, 0.42, 6.4, 10]} /></mesh>
	{[[0, 7.6, 0, 2.3], [2.2, 6.9, 0.4, 1.7], [-2.1, 7.0, -0.3, 1.8], [0.6, 9.2, -0.2, 1.7], [-1.2, 8.6, 0.9, 1.5], [1.6, 8.3, -1.0, 1.5], [-0.4, 6.4, 1.3, 1.4], [3.3, 7.9, -0.4, 1.2], [-3.2, 7.8, 0.3, 1.2]].map(([x, y, z, rr], i) =>
		<mesh key={i} position={[x, y, z]} scale={[1.15, 0.82, 1.1]} material={mat(i % 3 === 0 ? "#3a9a37" : i % 3 === 1 ? "#2f8a33" : "#46a83f", 1)} castShadow receiveShadow><sphereGeometry args={[rr, 20, 14]} /></mesh>)}
</group>);
/** Gymnase : grand volume clair à toit en berceau, soubassement orange. */
const Gymnase: React.FC<{pos: V3}> = ({pos}) => (<group position={pos}>
	<mesh position={[0, 6, 0]} material={mat("#eedcae", 0.95)} castShadow receiveShadow><boxGeometry args={[46, 12, 18]} /></mesh>
	<mesh position={[0, 12, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.5, 1, 1]} material={mat("#dfe8f4", 0.8)} castShadow><cylinderGeometry args={[9.2, 9.2, 46.6, 28, 1, false, 0, Math.PI]} /></mesh>
	<mesh position={[0, 0.9, 9.05]} material={mat("#e8782e", 0.8)}><planeGeometry args={[46, 1.8]} /></mesh>
	{[-16, -9, -2, 5, 12].map((x) => <mesh key={x} position={[x, 8.2, 9.05]} material={mat("#6fa6d8", 0.5)}><planeGeometry args={[5, 2.4]} /></mesh>)}
</group>);
const Decor: React.FC = () => (<>
	<mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={mat("#3fa131", 1)}><planeGeometry args={[1200, 1200]} /></mesh>
	{/* trottoir clair puis piste rouge au premier plan */}
	<mesh position={[0, 0.03, 6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={mat("#f6f0d6", 1)}><planeGeometry args={[240, 13]} /></mesh>
	<mesh position={[0, 0.04, 30]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={mat("#e2472b", 1)}><planeGeometry args={[240, 35]} /></mesh>
	{[12.9, 15.5, 19, 22.5].map((z) => <mesh key={z} position={[0, 0.06, z]} rotation={[-Math.PI / 2, 0, 0]} material={mat("#ffffff", 1)}><planeGeometry args={[240, 0.3]} /></mesh>)}
	{/* collines en trois plans */}
	{[[-90, -230, 110, "#63c266"], [40, -260, 140, "#55b55c"], [170, -220, 100, "#6bc86b"], [-200, -250, 120, "#58b860"]].map(([x, z, rr, c], i) =>
		<mesh key={i} position={[x as number, -(rr as number) * 0.62, z as number]} scale={[1.7, 1, 1]} material={mat(c as string, 1)}><sphereGeometry args={[rr as number, 48, 24]} /></mesh>)}
	{/* barrière à deux lisses */}
	{Array.from({length: 13}, (_, i) => <mesh key={i} position={[(i - 6) * 11 + 3, 1.25, -10]} material={mat("#b3b6be", 0.7)} castShadow><boxGeometry args={[0.34, 2.5, 0.34]} /></mesh>)}
	{[2.25, 1.2].map((y) => <mesh key={y} position={[0, y, -10]} material={mat("#b3b6be", 0.7)} castShadow><boxGeometry args={[150, 0.3, 0.2]} /></mesh>)}
	<MaisonE pos={[15, 0, -34]} l={22} h={11} p={13} /><MaisonE pos={[-28, 0, -38]} l={14} h={10} p={11} mur="#aaa8ae" />
	<MaisonE pos={[-66, 0, -60]} l={12} h={8} p={10} mur="#efe7d2" /><MaisonE pos={[58, 0, -66]} l={12} h={8} p={10} mur="#efe7d2" />
	<ArbreE pos={[-12, 0, -24]} s={1.5} /><ArbreE pos={[4.2, 0, -19]} s={1.9} /><ArbreE pos={[-48, 0, -44]} s={1.4} /><ArbreE pos={[44, 0, -50]} s={1.5} /><ArbreE pos={[-84, 0, -30]} s={1.3} />
	<Gymnase pos={[-58, 0, -78]} />
</>);
const X2 = -64; // second plan : gros plan du rival sur la piste, gymnase flou derrière
const Scene: React.FC<{f: number}> = ({f}) => {
	usePret();
	const t = 0.8;
	const cam = f === 0 ? {pos: [0, 5.9, 18.6] as V3, vise: [0, 3.7, 0] as V3, net: 19}
		: f === 1 ? {pos: [2.0, 4.9, 8.6] as V3, vise: [2.4, 4.3, 0] as V3, net: 8.8}
		: {pos: [X2 + 0.3, 4.2, 31.4] as V3, vise: [X2, 3.7, 22] as V3, net: 9.4};
	return (<>
		<Lumieres cible={f === 2 ? [X2, 0, 10] : [0, 0, 0]} />
		<Camera pos={cam.pos} vise={cam.vise} fov={30} />
		<Decor />
		<Perso nom="heros" {...ETALON_HEROS} pos={[2.35, 0, 0]} lacet={-6} t={t} yeux="blase" bouche="malin" a={{brasD: [0, 2, 8], brasG: [-4, 10, 14], cou: [0, 0, -4]}} ampl={0.2} />
		{f === 0 && <Perso nom="rival" {...ETALON_RIVAL} pos={[-0.6, 0.1, 11.2]} lacet={186} t={t} a={{brasD: [0, 14, 20], brasG: [0, 14, 20]}} ampl={0.1} />}
		{f === 2 && <Perso nom="rival" {...ETALON_RIVAL} pos={[X2, 0, 22]} lacet={0} t={t} yeux="determine" bouche="triste" regard="bas" a={{brasD: [8, -12, 78], brasG: [8, -12, 78], cou: [6, 0, 0], poings: true}} ampl={0.1} />}
		<Effets net={cam.net} flou={f === 0 ? 1.2 : 3.5} />
	</>);
};
/** Inspection du personnage sous six angles, sur fond neutre : pied, trois quarts, dos, main, pieds, visage. */
const VUES: {pos: [number, number, number]; vise: [number, number, number]; fov: number}[] = [
	{pos: [0, 3.2, 15], vise: [0, 3.0, 0], fov: 26}, {pos: [8, 3.6, 12], vise: [0, 3.0, 0], fov: 26}, {pos: [-3, 3.4, -14], vise: [0, 3.0, 0], fov: 26},
	{pos: [2.2, 2.3, 4.2], vise: [1.15, 2.0, 0.2], fov: 26}, {pos: [1.4, 0.9, 4.6], vise: [0, 0.5, 0], fov: 26}, {pos: [0.3, 4.9, 6.2], vise: [0, 4.75, 0], fov: 26},
];
const SceneInspection: React.FC<{f: number}> = ({f}) => {
	usePret();
	const v = VUES[f % VUES.length], rival = f >= VUES.length;
	return (<>
		<color attach="background" args={["#8fc79a"]} />
		<hemisphereLight args={["#ffffff", "#9fb0a0", 2.2]} /><directionalLight position={[-6, 12, 8]} intensity={1.6} castShadow />
		<Camera pos={v.pos} vise={v.vise} fov={v.fov} />
		<mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={mat("#f1ecd4", 1)}><planeGeometry args={[80, 80]} /></mesh>
		{rival ? <Perso nom="rival" {...ETALON_RIVAL} pos={[0, 0, 0]} lacet={0} t={0.8} yeux="determine" bouche="triste" a={{brasD: [30, 8, 80], brasG: [30, 8, 80]}} ampl={0.2} />
			: <Perso nom="heros" {...ETALON_HEROS} pos={[0, 0, 0]} lacet={0} t={0.8} yeux="blase" bouche="malin" a={{brasD: [0, 2, 8], brasG: [-4, 10, 14], cou: [0, 0, -4]}} ampl={0.2} />}
		<Effets />
	</>);
};
export const Inspection: React.FC = () => {
	const f = useCurrentFrame();
	return (<AbsoluteFill style={{background: "#000"}}>
		<ThreeCanvas width={1920} height={1080} shadows dpr={1} camera={{fov: 30}} gl={{antialias: false, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1.0}}><SceneInspection f={f} /></ThreeCanvas>
	</AbsoluteFill>);
};
/** Planche des modèles de base, sur fond neutre : image 0 = héros sous quatre angles, 1 = rival sous quatre angles,
 * 2 = bustes côte à côte, 3 = mains et pieds. À valider avant toute scène. */
const SceneModeles: React.FC<{f: number}> = ({f}) => {
	usePret();
	const t = 0.8;
	const tenue = f === 1 ? ETALON_RIVAL : ETALON_HEROS, rival = f === 1;
	const cam = f === 4 ? {pos: [0, 2.2, 8.5] as V3, vise: [0, 2.0, 0] as V3} : f <= 1 ? {pos: [0, 3.1, 24] as V3, vise: [0, 2.7, 0] as V3} : f === 2 ? {pos: [0, 3.9, 11.5] as V3, vise: [0, 3.6, 0] as V3} : {pos: [0, 3.0, 16] as V3, vise: [0, 2.7, 0] as V3};
	return (<>
		<color attach="background" args={["#e9ecf5"]} />
		<hemisphereLight args={["#ffffff", "#d8dbe6", 2.4]} /><directionalLight position={[-8, 16, 10]} intensity={1.2} castShadow shadow-mapSize={[2048, 2048]} />
		<Camera pos={cam.pos} vise={cam.vise} fov={24} />
		<mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={mat("#f4f5fa", 1)}><planeGeometry args={[200, 200]} /></mesh>
		{f <= 1 && [0, -45, -90, 180].map((lacet, i) => <Perso key={i} nom={`m${i}`} {...tenue} pos={[(i - 1.5) * 3.6, 0, 0]} lacet={lacet} t={t}
			yeux={rival ? "determine" : "blase"} bouche={rival ? "triste" : "malin"} a={{brasD: [0, 6, 8], brasG: [0, 6, 8]}} ampl={0.15} />)}
		{f === 2 && (<>
			<Perso nom="h" {...ETALON_HEROS} pos={[-1.7, 0, 0]} lacet={6} t={t} yeux="blase" bouche="malin" a={{brasD: [0, 6, 8], brasG: [0, 6, 8]}} ampl={0.15} />
			<Perso nom="r" {...ETALON_RIVAL} pos={[1.7, 0, 0]} lacet={-6} t={t} yeux="determine" bouche="triste" a={{brasD: [0, 6, 8], brasG: [0, 6, 8]}} ampl={0.15} />
		</>)}
		{f === 4 && (<>
			<Perso nom="h" {...ETALON_HEROS} pos={[-1.9, 0, 0]} lacet={20} t={t} a={{brasD: [0, 8, 0], brasG: [30, 6, 40]}} ampl={0.1} />
			<Perso nom="r" {...ETALON_RIVAL} pos={[1.9, 0, 0]} lacet={-20} t={t} a={{brasD: [0, 8, 0], brasG: [30, 6, 40], poings: true}} ampl={0.1} />
		</>)}
		{f === 3 && (<>
			<Perso nom="h" {...ETALON_HEROS} pos={[-1.9, 0, 0]} lacet={10} t={t} yeux="blase" bouche="malin" a={{brasD: [30, 4, 60], brasG: [50, -16, 100], jambeD: [14, 20], jambeG: [-10, 6]}} ampl={0.15} />
			<Perso nom="r" {...ETALON_RIVAL} pos={[1.9, 0, 0]} lacet={-10} t={t} yeux="determine" bouche="triste" a={{brasD: [10, 26, 70], brasG: [10, 26, 70], poings: true}} ampl={0.15} />
		</>)}
		<Effets />
	</>);
};
export const Modeles: React.FC = () => {
	const f = useCurrentFrame();
	return (<AbsoluteFill style={{background: "#000"}}>
		<ThreeCanvas width={1920} height={1080} shadows dpr={1} camera={{fov: 30}} gl={{antialias: false, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1.0}}><SceneModeles f={f} /></ThreeCanvas>
	</AbsoluteFill>);
};
export const EtalonToi: React.FC = () => {
	const f = useCurrentFrame();
	return (<AbsoluteFill style={{background: "#000"}}>
		<ThreeCanvas width={1920} height={1080} shadows dpr={1} camera={{fov: 30}} gl={{antialias: false, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1.0}}><Scene f={f} /></ThreeCanvas>
	</AbsoluteFill>);
};
