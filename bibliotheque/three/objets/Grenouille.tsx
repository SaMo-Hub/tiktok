// Grenouille cubique-mignonne (kit cubique t4), faite pour « La nuit des cendres » (Anime Cube, a30, 20/12/2026), réutilisable partout.
// Aucune dépendance à un fichier de chaîne : three + react seulement. Unités du monde t4 (un personnage fait ~5 de haut).
import React, {useMemo} from "react";
import * as THREE from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

type V3 = [number, number, number];
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lis = (k: number) => {const x = cl(k); return x * x * (3 - 2 * x);};
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const cacheG = new Map<string, THREE.BufferGeometry>();
const rbox = (w: number, h: number, d: number, r = 0.05) => {const k = `${w},${h},${d},${r}`; let g = cacheG.get(k); if (!g) {g = new RoundedBoxGeometry(w, h, d, 2, r); cacheG.set(k, g);} return g;};
const cacheM = new Map<string, THREE.Material>();
const mat = (c: string, o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => {
	const k = c + JSON.stringify(o); let m = cacheM.get(k);
	if (!m) {m = new THREE.MeshPhysicalMaterial({color: c, roughness: 0.42, clearcoat: 0.8, clearcoatRoughness: 0.25, ...o}); cacheM.set(k, m);}
	return m;
};
const cligneAuto = (t: number, g: number) => {const per = 2.6 + (g % 3) * 0.7, u = (t + g * 0.91) % per; return u < 0.16 ? Math.sin((u / 0.16) * Math.PI) : 0;};

/** @brique objets — grenouille cubique-mignonne (dos vert à taches, ventre crème, gros yeux dorés à pupille noire, joues roses, gorge qui gonfle) ; assise, pattes à y 0, avant +z, ~0,7 de long × `s` ; `t` (s), `paupiere` 0…1 (absent = clignement auto), `saut` 0…1 (0 assise, 0,15 ramassée, 0,3 détente, 0,35-0,85 en vol étirée, 1 reposée : la trajectoire est au parent), `gorge` 0…1 (croâ), `regard` [x, y] −1…1, `mouille` 0…1 (brillance), `graine` */
export const Grenouille: React.FC<{p?: V3; ry?: number; s?: number; t?: number; paupiere?: number; saut?: number; gorge?: number; regard?: [number, number]; mouille?: number; graine?: number; c?: string}> = ({p = [0, 0, 0], ry = 0, s = 1, t = 0, paupiere, saut = 0, gorge = 0, regard = [0, 0], mouille = 0.5, graine = 0, c = "#5eae3a"}) => {
	const M = useMemo(() => ({
		dos: mat(c, {clearcoat: 0.5 + 0.5 * mouille}), dos2: mat(new THREE.Color(c).multiplyScalar(0.62).getStyle(), {clearcoat: 0.4}),
		ventre: mat("#ece2a8", {clearcoat: 0.3}), blanc: mat("#f4f0dc", {roughness: 0.2, clearcoat: 1}), iris: mat("#e8b830", {roughness: 0.2, clearcoat: 1}),
		noir: mat("#120c08", {roughness: 0.15, clearcoat: 1}), joue: mat("#f08a8a", {roughness: 0.6, clearcoat: 0}), bouche: mat("#2a1a10", {roughness: 0.8, clearcoat: 0}),
		reflet: new THREE.MeshBasicMaterial({color: "#ffffff"}), sac: mat("#f2eab8", {roughness: 0.3, transmission: 0, clearcoat: 1}),
	}), [c, mouille]);
	const pp = paupiere ?? cligneAuto(t, graine);
	// saut : ramassé → détente → étiré en vol → réception
	const ram = lis(saut / 0.15) * (1 - lis((saut - 0.18) / 0.1)) + lis((saut - 0.88) / 0.08) * (1 - lis((saut - 0.97) / 0.03));
	const ext = lis((saut - 0.2) / 0.12) * (1 - lis((saut - 0.8) / 0.1));
	const corpsT = mix(-14, -2, ext) + ram * 6, corpsY = 0.2 - ram * 0.06 + ext * 0.1;
	const sq = 1 + ram * 0.08 - ext * 0.06, st = 1 - ram * 0.08 + ext * 0.14;
	const gs = 1 + 1.6 * lis(gorge);
	const rx = regard[0] * 0.035, ryy = regard[1] * 0.03;
	const jambe = (cote: 1 | -1) => {
		// cuisse repliée sur le côté, tibia, pied palmé ; étirée vers l'arrière en vol
		const a = mix(0, 1, ext);
		return <group position={[cote * 0.25, 0.14, -0.16]} rotation={[mix(0, 1.0, a), cote * mix(0.35, 0.05, a), 0]}>
			<mesh geometry={rbox(0.2, 0.17, 0.36, 0.06)} material={M.dos} position={[cote * 0.04, 0, 0.02]} castShadow />
			<group position={[cote * 0.05, mix(-0.07, -0.05, a), mix(0.18, -0.2, a)]} rotation={[mix(0, 0.4, a), 0, 0]}>
				<mesh geometry={rbox(0.13, 0.11, 0.3, 0.04)} material={M.dos} position={[0, 0, mix(-0.12, -0.15, a)]} castShadow />
				<mesh geometry={rbox(0.2, 0.04, 0.16, 0.015)} material={M.dos2} position={[cote * 0.03, -0.06, mix(0.05, -0.32, a)]} castShadow />
			</group>
		</group>;
	};
	return (
		<group position={p} rotation={[0, ry, 0]} scale={s}>
			<group position={[0, corpsY, 0]} rotation={[THREE.MathUtils.degToRad(corpsT), 0, 0]} scale={[sq, 1 / sq, st]}>
				{/* corps et tête */}
				<mesh geometry={rbox(0.56, 0.3, 0.6, 0.1)} material={M.dos} castShadow receiveShadow />
				<mesh geometry={rbox(0.5, 0.12, 0.5, 0.05)} material={M.ventre} position={[0, -0.1, 0.03]} />
				<mesh geometry={rbox(0.6, 0.26, 0.36, 0.1)} material={M.dos} position={[0, 0.06, 0.24]} castShadow />
				{[[0.12, 0.16, -0.08, 0.07], [-0.15, 0.16, -0.16, 0.05], [0.02, 0.16, -0.22, 0.055], [-0.05, 0.19, 0.1, 0.045]].map(([x, y, z, r], i) => <mesh key={i} material={M.dos2} position={[x, y, z]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[r, 8]} /></mesh>)}
				{/* bouche (sourire), joues, gorge */}
				<mesh material={M.bouche} position={[0, 0.0, 0.425]} rotation={[0, 0, 0]}><boxGeometry args={[0.36, 0.018, 0.01]} /></mesh>
				{[1, -1].map((k) => <mesh key={k} material={M.bouche} position={[k * 0.2, 0.012, 0.415]} rotation={[0, 0, k * 0.5]}><boxGeometry args={[0.06, 0.018, 0.01]} /></mesh>)}
				{[1, -1].map((k) => <mesh key={k} material={M.joue} position={[k * 0.24, 0.05, 0.4]}><circleGeometry args={[0.04, 10]} /></mesh>)}
				<mesh material={M.sac} position={[0, -0.1, 0.33]} scale={[0.16 * gs, 0.08 * gs, 0.12 * gs]}><sphereGeometry args={[1, 12, 8]} /></mesh>
				{/* yeux sur le dessus : globe blanc, iris doré, pupille noire horizontale, reflet, paupière verte qui descend */}
				{[1, -1].map((k) => <group key={k} position={[k * 0.17, 0.22, 0.27]}>
					<mesh geometry={rbox(0.2, 0.18, 0.18, 0.07)} material={M.dos} castShadow />
					<mesh material={M.blanc} position={[0, 0.02, 0.06]} scale={[0.085, 0.085, 0.05]}><sphereGeometry args={[1, 14, 10]} /></mesh>
					<mesh material={M.iris} position={[rx, 0.02 + ryy, 0.105]} scale={[0.065, 0.065, 0.02]}><sphereGeometry args={[1, 14, 10]} /></mesh>
					<mesh material={M.noir} position={[rx, 0.02 + ryy, 0.124]} scale={[0.05, 0.025, 0.01]}><sphereGeometry args={[1, 12, 8]} /></mesh>
					<mesh material={M.reflet} position={[rx - 0.025, 0.05 + ryy, 0.135]}><circleGeometry args={[0.014, 8]} /></mesh>
					<mesh geometry={rbox(0.21, 0.1, 0.2, 0.04)} material={M.dos} position={[0, mix(0.1, 0.02, cl(pp)), 0.02]} scale={[1, mix(0.6, 1.3, cl(pp)), 1]} />
				</group>)}
				{/* pattes avant */}
				{[1, -1].map((k) => <group key={k} position={[k * 0.2, -0.08, 0.28]} rotation={[mix(0.2, -0.9, ext), 0, k * 0.15]}>
					<mesh geometry={rbox(0.08, 0.2, 0.08, 0.03)} material={M.dos} position={[0, -0.06, 0]} castShadow />
					<mesh geometry={rbox(0.14, 0.035, 0.12, 0.012)} material={M.dos2} position={[k * 0.02, -0.16, 0.04]} />
				</group>)}
				{jambe(1)}{jambe(-1)}
			</group>
		</group>
	);
};
void (null as unknown as typeof cl);
