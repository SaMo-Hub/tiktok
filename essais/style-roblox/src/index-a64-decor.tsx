// Contrôle du décor de « Le poids des morts » (a64) : `DecorPoids`, une vue par image (voir VUES). Les personnages donnent l'échelle.
// Rendu : ../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-a64-decor.tsx DecorPoids out/t4/poids/vues --sequence --image-format=jpeg --concurrency=1 --frames=0-3
import {ThreeCanvas} from "@remotion/three";
import {useThree} from "@react-three/fiber";
import React from "react";
import {AbsoluteFill, Composition, registerRoot, useCurrentFrame} from "remotion";
import * as THREE from "three";
import {usePret4} from "./t4/EssaiDouxPerso4";
import {AMB, NomAmb, V3} from "./t4/PoidsKit";
import {ActeurPoids, AKIO, FILLE, IBUKI, KUZE, NAOMI, NomMine, Perso, RIKU} from "./t4/PoidsPersos";
import {LieuPoids, LIEUX, Lumiere, lumiereDe, LumGeant, POSE_GEANT} from "./t4/PoidsVille";
import {PoseS} from "./t4/Silhouette";
import {Finition} from "./t4/YomiRendu";
import {Anime} from "./t4/YomiTroupe";

type Qui = {f: Perso; p: V3; l: number; pose?: PoseS; mine?: NomMine; t?: number};
type Vue = {l: string; c: number; a?: NomAmb; qui: Qui[]; halo?: number};
export const VUES: Vue[] = [
	{l: "place", c: 0, qui: [{f: RIKU, p: [1.55, 0, 5.2], l: 10}]},
	{l: "toits", c: 0, qui: [{f: RIKU, p: [0.15, 0.12, 0], l: -16}]},
	{l: "ecole", c: 0, qui: [{f: RIKU, p: [0.35, 0.05, -1.9], l: 24}, {f: FILLE, p: [-1.35, 0.05, -1.7], l: 40}]},
	{l: "couloir", c: 0, qui: [{f: AKIO, p: [0.3, 0.05, -7.0], l: 0}]},
	{l: "arsenal", c: 0, qui: [{f: RIKU, p: [0.75, 0, 3.6], l: -12}, {f: NAOMI, p: [-0.95, 0, 2.6], l: 24}]},
	{l: "guerre", c: 0, qui: [{f: RIKU, p: [1.15, 0, 4.4], l: 206}, {f: KUZE, p: POSE_GEANT.pos, l: 0, t: POSE_GEANT.taille}]},
	{l: "etoiles", c: 0, qui: [{f: RIKU, p: [-0.9, 0, 3.0], l: 172}]},
	{l: "brisee", c: 0, qui: [{f: RIKU, p: [1.35, 0, 4.0], l: -14}]},
	{l: "place", c: 0, a: "guerre", qui: [{f: RIKU, p: [1.55, 0, 5.2], l: 10}]},
	{l: "place", c: 0, a: "etoiles", qui: [{f: RIKU, p: [1.55, 0, 5.2], l: 10}]},
	// 10 et suivantes : seconds cadrages
	{l: "place", c: 1, qui: [{f: RIKU, p: [-1.7, 0, -1.0], l: 215}]},
	{l: "place", c: 2, qui: [{f: IBUKI, p: [-6.3, 0, 0.6], l: 84}]},
	{l: "toits", c: 1, qui: [{f: RIKU, p: [0.15, 0.12, 0], l: 150}]},
	{l: "ecole", c: 1, qui: [{f: FILLE, p: [-2.1, 0.05, -1.5], l: 72}]},
	{l: "couloir", c: 1, qui: [{f: AKIO, p: [0.3, 0.05, -7.0], l: 0}]},
	{l: "arsenal", c: 1, qui: [{f: RIKU, p: [1.0, 0, 3.0], l: 40}, {f: NAOMI, p: [-1.3, 0, 2.7], l: 50}]},
	{l: "guerre", c: 1, qui: [{f: KUZE, p: POSE_GEANT.pos, l: 0, t: POSE_GEANT.taille}]},
	{l: "etoiles", c: 1, qui: [{f: NAOMI, p: [-6.3, 0, 0.6], l: 84}]},
];
const Camera: React.FC<{de: V3; vers: V3; fov: number; r?: number}> = ({de, vers, fov, r = 0}) => {const {camera} = useThree(); React.useLayoutEffect(() => {const c = camera as THREE.PerspectiveCamera; c.position.set(...de); c.fov = fov; c.near = 0.1; c.far = 600; c.lookAt(...vers); if (r) c.rotateZ((r * Math.PI) / 180); c.updateProjectionMatrix(); c.updateMatrixWorld();}); return null;};
const Mesure: React.FC = () => {const gl = useThree((s) => s.gl), i = useCurrentFrame(); React.useEffect(() => {const h = setTimeout(() => console.log(`MESURE vue ${i} : ${gl.info.memory.geometries} géométries, ${gl.info.memory.textures} textures`), 0); return () => clearTimeout(h);}); return null;};
const Scene: React.FC = () => {
	const pret = usePret4(), i = useCurrentFrame(); if (!pret) return null; const v = VUES[i], L = LIEUX[v.l], c = L.cadres[v.c], a = v.a ?? L.a;
	return <React.Fragment key={v.l + a}><Mesure /><color attach="background" args={[AMB[a].brume[0]]} />{v.l === "guerre" && <><fog attach="fog" args={[AMB[a].brume[0], 60, 420]} /><LumGeant /></>}<Camera de={c.de} vers={c.vers} fov={c.fov} r={c.roulis} /><Lumiere {...lumiereDe(v.l, v.c, a)} />
		<LieuPoids l={v.l} a={a} t={3} /><Anime px={4.6}>{v.qui.map((q, k) => <ActeurPoids key={k} f={q.f} id={q.f.nom + k} pos={q.p} lacet={q.l} pose={q.pose} mine={q.mine} taille={q.t} />)}</Anime>
		<Finition net={c.net ?? 7} flou={c.flou ?? 0} ao={1.9} halo={v.halo ?? 0.5} /></React.Fragment>;
};
const DecorPoids: React.FC = () => <AbsoluteFill style={{backgroundColor: "#000"}}><ThreeCanvas width={1080} height={1920} shadows flat gl={{antialias: true, preserveDrawingBuffer: true}}><Scene /></ThreeCanvas></AbsoluteFill>;
registerRoot(() => <Composition id="DecorPoids" component={DecorPoids} width={1080} height={1920} fps={30} durationInFrames={VUES.length} />);
