// Guirlandes de fanions instanciées (kit cubique t4) : des centaines de fanions en un seul InstancedMesh, cordons fusionnés.
// Aucune dépendance à un fichier de chaîne : three + react seulement. Unités du monde t4 (un personnage fait ~5 de haut).
// Faite pour « Dix pas » (a55, 22/12/2026 : rues de la ville ronde), générique.
import React, {useLayoutEffect, useMemo, useRef} from "react";
import * as THREE from "three";
import {mergeGeometries} from "three/examples/jsm/utils/BufferGeometryUtils.js";

type V3 = [number, number, number];
export type FilFanions = [V3, V3, number?];
const COULEURS = ["#e83a3a", "#ffd21f", "#2d7be8", "#2fb860", "#ff6fa8", "#ff8a1f", "#8a4de0", "#27c6d6", "#f6f1e6"];
const alea = (graine: number) => {
	let a = graine >>> 0;
	return () => {a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296;};
};
// caches du module (jamais recréés pendant un rendu)
const cacheG = new Map<string, THREE.BufferGeometry>();
const memoG = (k: string, f: () => THREE.BufferGeometry) => {let g = cacheG.get(k); if (!g) {g = f(); cacheG.set(k, g);} return g;};
let matFanion: THREE.MeshStandardMaterial | null = null;
const cacheCordon = new Map<string, THREE.MeshStandardMaterial>();
const geoTri = (h: number) => memoG(`tri${h}`, () => {
	const s = new THREE.Shape([new THREE.Vector2(-0.42 * h, 0), new THREE.Vector2(0.42 * h, 0), new THREE.Vector2(0, -h)]);
	return new THREE.ShapeGeometry(s);
});
const pointFil = (a: V3, b: V3, creux: number, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * creux, a[2] + (b[2] - a[2]) * u];

/** @brique decors — guirlandes de fanions triangulaires vifs, toutes dans un seul InstancedMesh (aucune géométrie recréée), qui battent au vent ; `fils` = liste de [a, b, creux?] (repère du parent, creux = flèche au milieu, 1,2 par défaut), `densite` fanions par unité (1,1), `taille` = hauteur d'un fanion (0,8), `couleurs`, `t` (s), `vent` 0…1.5, `cordon` couleur, `graine` (`three/decors/Fanions.tsx`) */
export const GuirlandesFanions: React.FC<{fils: FilFanions[]; densite?: number; taille?: number; couleurs?: string[]; t?: number; vent?: number; cordon?: string; graine?: number}> = ({fils, densite = 1.1, taille = 0.8, couleurs = COULEURS, t = 0, vent = 1, cordon = "#3a2c22", graine = 3}) => {
	const cle = JSON.stringify(fils) + densite + taille + graine + couleurs.join();
	const data = useMemo(() => {
		const r = alea(graine * 97 + 11), L: {p: V3; ry: number; ph: number; c: THREE.Color}[] = [];
		fils.forEach(([a, b, cr = 1.2]) => {
			const len = Math.hypot(b[0] - a[0], b[2] - a[2], b[1] - a[1]), n = Math.max(3, Math.round(len * densite)), ry = Math.atan2(b[0] - a[0], b[2] - a[2]) - Math.PI / 2;
			const k0 = Math.floor(r() * couleurs.length);
			for (let i = 0; i < n; i++) L.push({p: pointFil(a, b, cr, (i + 0.5) / n), ry, ph: r() * 6.28, c: new THREE.Color(couleurs[(k0 + i) % couleurs.length])});
		});
		return L;
	}, [cle]);
	const geoCordon = useMemo(() => memoG("cordon" + cle, () => {
		const gs = fils.map(([a, b, cr = 1.2]) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({length: 14}, (_, i) => new THREE.Vector3(...pointFil(a, b, cr, i / 13)))), 16, 0.035, 4));
		const g = mergeGeometries(gs, false)!; gs.forEach((x) => x.dispose()); return g;
	}), [cle]);
	if (!matFanion) matFanion = new THREE.MeshStandardMaterial({roughness: 0.8, side: THREE.DoubleSide});
	let mc = cacheCordon.get(cordon); if (!mc) {mc = new THREE.MeshStandardMaterial({color: cordon, roughness: 0.9}); cacheCordon.set(cordon, mc);}
	const ref = useRef<THREE.InstancedMesh>(null);
	useLayoutEffect(() => {
		const m = ref.current; if (!m) return;
		const o = new THREE.Object3D();
		data.forEach((f, i) => {
			o.position.set(...f.p);
			o.rotation.set(Math.sin(t * 3.1 + f.ph) * 0.28 * vent + 0.12 * vent, f.ry, Math.sin(t * 2.3 + f.ph * 1.7) * 0.06 * vent, "YXZ");
			o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, f.c);
		});
		m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.computeBoundingSphere();
	});
	return <>
		<mesh geometry={geoCordon} material={mc} />
		<instancedMesh key={cle} ref={ref} args={[geoTri(taille), matFanion, data.length]} castShadow receiveShadow />
	</>;
};
