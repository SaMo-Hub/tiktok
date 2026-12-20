// Pluie stylisée FX5 (a22 v5, 16/12/2026) : traits de pluie en instances (fins, inclinés, additifs, qui tombent vite), couronnes
// d'éclaboussures au sol qui naissent et s'effacent en boucle, flaques brillantes. Tout est déterministe en `t` (rendu image par
// image). Un impact de corps dans l'eau se fait avec les effets FX5 (`Anneau5`, `Etincelles5`, `Poussiere5`) : voir `Gerbe5`.
import React, {useLayoutEffect, useMemo, useRef} from "react";
import * as THREE from "three";
import type {V3} from "./Decor4";
import {ADDITIF} from "./Archi4";
import {Anneau5, Etincelles5, Poussiere5} from "./FX5";

const alea = (s: number) => {let x = s >>> 0; return () => {x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296;};};

/** Traits de pluie dans une boîte `etendue` centrée sur `centre` (repère local) ; `n` traits, `vitesse` (unités/s), `vent` = pente
 * (x, z par unité de chute), `long` = longueur d'un trait. Couleur bleu pâle additive : ils se lisent sur le noir comme sur la pierre. */
export const Pluie5: React.FC<{centre: V3; etendue?: V3; n?: number; t: number; vitesse?: number; vent?: [number, number]; long?: number; c?: string; o?: number; seed?: number}> = ({
	centre, etendue = [30, 22, 30], n = 900, t, vitesse = 38, vent = [0.12, 0.05], long = 1.5, c = "#b8ccff", o = 0.55, seed = 11,
}) => {
	const ref = useRef<THREE.InstancedMesh>(null);
	const geo = useMemo(() => {const g = new THREE.BoxGeometry(0.03, long, 0.03); return g;}, [long]);
	const mat = useMemo(() => new THREE.MeshBasicMaterial({color: c, transparent: true, opacity: o, depthWrite: false, toneMapped: false, fog: false, ...ADDITIF}), [c, o]);
	const gouttes = useMemo(() => {const r = alea(seed); return Array.from({length: n}, () => ({x: r() - 0.5, z: r() - 0.5, ph: r(), v: 0.85 + 0.3 * r()}));}, [n, seed]);
	useLayoutEffect(() => {
		const m = ref.current; if (!m) return;
		const o3 = new THREE.Object3D(), [W, H, D] = etendue;
		const incl = new THREE.Euler(Math.atan(vent[1]), 0, -Math.atan(vent[0]));
		gouttes.forEach((g, i) => {
			const chute = ((g.ph + (t * vitesse * g.v) / H) % 1);    // 0 en haut, 1 en bas
			const y = H / 2 - chute * H;
			o3.position.set(centre[0] + g.x * W + vent[0] * (H / 2 - y), centre[1] + y, centre[2] + g.z * D + vent[1] * (H / 2 - y));
			o3.rotation.copy(incl); o3.updateMatrix(); m.setMatrixAt(i, o3.matrix);
		});
		m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere();
	});
	return <instancedMesh ref={ref} args={[geo, mat, n]} frustumCulled={false} renderOrder={5} />;
};

/** Couronnes d'éclaboussures au sol (y = `sol`) dans un rectangle [largeur x, profondeur z] : chacune naît, s'ouvre en 0,28 s et
 * s'éteint (couleur additive qui tombe au noir), puis renaît ailleurs. */
export const Eclabousses5: React.FC<{centre: V3; etendue?: [number, number]; n?: number; t: number; sol?: number; c?: string; seed?: number; taille?: number}> = ({
	centre, etendue = [24, 24], n = 160, t, sol = 0.04, c = "#c8d8ff", seed = 21, taille = 0.5,
}) => {
	const ref = useRef<THREE.InstancedMesh>(null), gout = useRef<THREE.InstancedMesh>(null);
	const geo = useMemo(() => new THREE.RingGeometry(0.62, 1, 18).rotateX(-Math.PI / 2), []);
	const geoG = useMemo(() => new THREE.BoxGeometry(0.05, 0.22, 0.05), []);
	const mat = useMemo(() => new THREE.MeshBasicMaterial({color: "#ffffff", transparent: true, depthWrite: false, toneMapped: false, fog: false, ...ADDITIF}), []);
	const base = useMemo(() => new THREE.Color(c), [c]);
	const e = useMemo(() => {const r = alea(seed); return Array.from({length: n}, () => ({ph: r(), per: 0.42 + 0.3 * r(), s: [r(), r(), r(), r()]}));}, [n, seed]);
	useLayoutEffect(() => {
		const m = ref.current, g = gout.current; if (!m || !g) return;
		const o3 = new THREE.Object3D(), col = new THREE.Color();
		e.forEach((q, i) => {
			const cyc = (t + q.ph * q.per) / q.per, k = cyc % 1, tour = Math.floor(cyc);
			const r = alea(seed * 977 + i * 31 + tour * 7919); r();
			const x = centre[0] + (r() - 0.5) * etendue[0], z = centre[2] + (r() - 0.5) * etendue[1];
			const ouvert = Math.min(1, k / 0.28), vie = k < 0.28 ? 1 : Math.max(0, 1 - (k - 0.28) / 0.25);
			const s = taille * (0.25 + 0.75 * Math.sqrt(ouvert)) * (0.7 + 0.6 * q.s[0]);
			o3.position.set(x, centre[1] + sol, z); o3.rotation.set(0, 0, 0); o3.scale.set(s, 1, s); o3.updateMatrix(); m.setMatrixAt(i, o3.matrix);
			m.setColorAt(i, col.copy(base).multiplyScalar(0.9 * vie));
			// goutte qui rebondit au centre de la couronne
			const hy = k < 0.3 ? Math.sin((k / 0.3) * Math.PI) * 0.35 : -5;
			o3.position.set(x, centre[1] + sol + hy, z); o3.scale.set(1, 1, 1); o3.updateMatrix(); g.setMatrixAt(i, o3.matrix);
			g.setColorAt(i, col.copy(base).multiplyScalar(k < 0.3 ? 0.8 : 0));
		});
		for (const q of [m, g]) {q.instanceMatrix.needsUpdate = true; if (q.instanceColor) q.instanceColor.needsUpdate = true; q.computeBoundingSphere();}
	});
	return <><instancedMesh ref={ref} args={[geo, mat, n]} frustumCulled={false} renderOrder={6} /><instancedMesh ref={gout} args={[geoG, mat, n]} frustumCulled={false} renderOrder={6} /></>;
};

/** Flaques : disques sombres très lisses (les torches et réverbères y font des reflets). */
export const Flaques: React.FC<{centre: V3; n?: number; etendue?: [number, number]; seed?: number}> = ({centre, n = 14, etendue = [20, 20], seed = 5}) => {
	const f = useMemo(() => {const r = alea(seed); return Array.from({length: n}, () => ({x: (r() - 0.5) * etendue[0], z: (r() - 0.5) * etendue[1], rx: 0.8 + 1.8 * r(), rz: 0.6 + 1.2 * r(), a: r() * Math.PI}));}, [n, seed, etendue[0], etendue[1]]);
	const mat = useMemo(() => new THREE.MeshStandardMaterial({color: "#1c2238", roughness: 0.06, metalness: 0.7, transparent: true, opacity: 0.82}), []);
	return <group position={centre}>{f.map((q, i) => <mesh key={i} position={[q.x, 0.03, q.z]} rotation={[-Math.PI / 2, 0, q.a]} scale={[q.rx, q.rz, 1]} material={mat} receiveShadow><circleGeometry args={[1, 20]} /></mesh>)}</group>;
};

/** Gerbe d'eau d'un corps qui tombe dans une flaque (`age` depuis l'impact) : anneau au sol, gouttes projetées, brume basse. */
export const Gerbe5: React.FC<{p: V3; age: number; s?: number; seed?: number}> = ({p, age, s = 1, seed = 4}) => age < 0 ? null : <>
	<Anneau5 p={[p[0], p[1] + 0.06, p[2]]} age={age} rayon={4.2 * s} dur={0.5} c="#d8e6ff" />
	<Anneau5 p={[p[0], p[1] + 0.06, p[2]]} age={age - 0.12} rayon={2.6 * s} dur={0.45} c="#ffffff" />
	<Etincelles5 p={[p[0], p[1] + 0.3, p[2]]} age={age} n={34} vitesse={9 * s} dur={0.9} c="#d0e0ff" seed={seed} haut={1.1} />
	<Poussiere5 p={p} age={age} n={7} rayon={2.2 * s} dur={1.4} taille={0.7 * s} seed={seed + 1} c="#8e9ac0" />
</>;
