// « La main vide » (a54), lot A : main cubique à doigts pour les inserts (10b, 26, 38), même peau et même contour noir que les persos.
import React from "react";
import * as THREE from "three";
import {useThree} from "@react-three/fiber";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type {V3} from "./Decor4";
import {ELI} from "./TroupeMainVide";

const CUBE = new THREE.BoxGeometry(1, 1, 1);
const cacheM = new Map<string, THREE.Material>(), cacheG = new Map<string, THREE.BufferGeometry>();
const mat = (c: string) => {let m = cacheM.get(c); if (!m) {m = new THREE.MeshStandardMaterial({color: c, roughness: 0.72}); cacheM.set(c, m);} return m;};
const NOIR = new THREE.MeshBasicMaterial({color: "#140c0a", side: THREE.BackSide, toneMapped: false});
const rond = (s: V3, r: number) => {const k = `${s.join()},${r}`; let g = cacheG.get(k); if (!g) {g = new RoundedBoxGeometry(s[0], s[1], s[2], 3, Math.min(r, Math.min(...s) * 0.48)); cacheG.set(k, g);} return g;};
const Bloc: React.FC<{s: V3; p: V3; c: string; e?: number; r?: V3; ar?: number}> = ({s, p, c, e = 0.02, r, ar = 0.09}) => (
	<group position={p} rotation={r}>
		<mesh geometry={rond(s, ar)} material={mat(c)} castShadow receiveShadow />
		<mesh geometry={rond(s, ar)} material={NOIR} scale={[1 + (2 * e) / s[0], 1 + (2 * e) / s[1], 1 + (2 * e) / s[2]]} />
	</group>
);
/** Doigt d'une pièce en deux temps qui se recouvrent (aucun jour entre les phalanges) ; `k` 0…1 = replié vers +z (la paume). */
const Doigt: React.FC<{x: number; y: number; l: number; w: number; k: number; c: string}> = ({x, y, l, w, k, c}) => (
	<group position={[x, y - 0.08, 0]} rotation={[k * 1.35, 0, 0]}>
		<Bloc s={[w, l + 0.1, 0.23]} p={[0, l / 2 + 0.05, 0]} c={c} ar={0.1} />
		<group position={[0, l, 0]} rotation={[k * 1.5, 0, 0]}><Bloc s={[w * 0.95, l * 0.72, 0.21]} p={[0, l * 0.28, 0]} c={c} ar={0.1} /></group>
	</group>
);
export type OptsMain = {peau?: string; manche?: string; toile?: string; /** repli des 4 doigts */ curl?: number; pouce?: number; /** index seul tendu */ index?: boolean; droite?: boolean};
/** Paume face à +z, doigts vers +y, poignet bandé de toile puis manche vers -y. Largeur de paume ≈ 1. */
export const MainCube: React.FC<OptsMain> = ({peau = ELI.peau as string, manche = "#d8581c", toile = "#d8bc88", curl = 0, pouce, index, droite}) => (
	<group scale={[droite ? -1 : 1, 1, 1]}>
		<Bloc s={[0.9, 0.94, 0.32]} p={[0, -0.02, 0]} c={peau} ar={0.14} />
		{/* plis de la paume */}
		<mesh geometry={CUBE} material={mat("#d9a48c")} position={[0.06, 0.1, 0.166]} rotation={[0, 0, -0.12]} scale={[0.52, 0.012, 0.004]} />
		<mesh geometry={CUBE} material={mat("#d9a48c")} position={[-0.08, -0.12, 0.166]} rotation={[0, 0, -0.45]} scale={[0.36, 0.012, 0.004]} />
		{[-0.33, -0.11, 0.11, 0.33].map((x, i) => <Doigt key={i} x={x} y={0.45} l={[0.44, 0.52, 0.49, 0.38][i]} w={0.222} c={peau} k={index ? (i === 0 ? 0 : 1) : Math.min(1, Math.max(0, curl * (1 + i * 0.12) - i * 0.04))} />)}
		<group position={[-0.4, -0.3, 0.05]} rotation={[(pouce ?? curl) * 0.7, 0, 0.72 - (pouce ?? curl) * 1.12]}>
			<Bloc s={[0.26, 0.54, 0.25]} p={[0, 0.25, 0]} c={peau} ar={0.11} />
			<group position={[0, 0.46, 0]} rotation={[(pouce ?? curl) * 0.5, 0, -(pouce ?? curl) * 0.7]}><Bloc s={[0.23, 0.34, 0.23]} p={[0, 0.12, 0]} c={peau} ar={0.11} /></group>
		</group>
		<Bloc s={[0.88, 0.7, 0.46]} p={[0, -0.8, 0]} c={toile} />
		{[-0.62, -0.8, -0.98].map((y, i) => <mesh key={i} geometry={CUBE} material={mat("#a8905e")} position={[0, y, 0]} rotation={[0, 0, i % 2 ? 0.12 : -0.1]} scale={[0.89, 0.026, 0.47]} />)}
		<Bloc s={[0.98, 1.9, 0.56]} p={[0, -2.1, 0]} c={manche} />
	</group>
);
/** Groupe posé en `p` (repère du lieu `O`) qui fait toujours face à la caméra, puis incliné de `r`. */
export const FaceMain: React.FC<{p: V3; r?: V3; s?: number; children: React.ReactNode}> = ({p, r = [0, 0, 0], s = 1, children}) => {
	const {camera} = useThree();
	return <group position={p} quaternion={camera.quaternion.clone()}><group rotation={r} scale={s}>{children}</group></group>;
};
