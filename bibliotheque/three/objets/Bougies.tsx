// Rangées de bougies allumées, instanciées (kit cubique t4) : des dizaines à des centaines de bougies pour quelques appels de dessin.
// Aucune dépendance à un fichier de chaîne : three + react + @react-three/fiber. Faite pour « Dix pas » (a55, mur des disparus), générique.
import React, {useLayoutEffect, useMemo, useRef} from "react";
import * as THREE from "three";
import {useThree} from "@react-three/fiber";

type V4 = [number, number, number, number?];
const alea = (graine: number) => {
	let a = graine >>> 0;
	return () => {a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296;};
};
const ADDITIF = {blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor} as const;
// caches du module
let G: {cire: THREE.BufferGeometry; meche: THREE.BufferGeometry; flamme: THREE.BufferGeometry; halo: THREE.BufferGeometry} | null = null;
let M: {cire: THREE.MeshStandardMaterial; meche: THREE.MeshStandardMaterial; flamme: THREE.MeshBasicMaterial; coeur: THREE.MeshBasicMaterial; halo: THREE.MeshBasicMaterial} | null = null;
const prepare = () => {
	if (G && M) return;
	const fl = new THREE.SphereGeometry(1, 10, 8); fl.translate(0, 1, 0); // goutte : base à 0, s'étire vers +y
	const p = fl.getAttribute("position") as THREE.BufferAttribute;
	for (let i = 0; i < p.count; i++) {const y = p.getY(i), k = y > 1 ? 1 - (y - 1) * 0.72 : 1; p.setXYZ(i, p.getX(i) * k, y, p.getZ(i) * k);}
	fl.computeVertexNormals();
	G = {cire: new THREE.CylinderGeometry(1, 1, 1, 10).translate(0, 0.5, 0), meche: new THREE.CylinderGeometry(0.1, 0.1, 1, 4).translate(0, 0.5, 0), flamme: fl, halo: new THREE.PlaneGeometry(1, 1)};
	const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!;
	const d = g.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, "rgba(255,255,255,1)"); d.addColorStop(0.25, "rgba(255,255,255,0.45)"); d.addColorStop(1, "rgba(255,255,255,0)");
	g.fillStyle = d; g.fillRect(0, 0, 128, 128);
	const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
	M = {cire: new THREE.MeshStandardMaterial({roughness: 0.55, emissive: "#ffb070", emissiveIntensity: 0.12}), meche: new THREE.MeshStandardMaterial({color: "#2a2018", roughness: 1}),
		flamme: new THREE.MeshBasicMaterial({color: new THREE.Color("#ff9a2a").multiplyScalar(3.2), toneMapped: false, transparent: true, opacity: 0.78, depthWrite: false}), coeur: new THREE.MeshBasicMaterial({color: new THREE.Color("#fff2c8").multiplyScalar(3.6), toneMapped: false}),
		halo: new THREE.MeshBasicMaterial({map: tx, color: "#ffb860", transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false, fog: false, ...ADDITIF})};
};
const BLANCS = ["#f6efe0", "#f2e6cc", "#fbf6ea", "#efe0c4", "#f4e2d8", "#e8dcc8"];

/** @brique objets — bougies allumées instanciées (cires de hauteurs et de blancs variés, mèche, flamme en goutte qui vacille, cœur clair, halo additif tourné vers la caméra) ; `places` = [x, y, z, h?] (repère du parent : pied de la bougie, h hauteur de cire, sinon 0,25 à 0,9 au hasard), `r` rayon d'une cire (0,13), `allume` 0…1, `t` (s), `halo` (taille du halo, 0 = aucun), `graine` ; aucune vraie lumière : poser 1 à 3 `pointLight` à part (`three/objets/Bougies.tsx`) */
export const BougiesRangees: React.FC<{places: V4[]; r?: number; allume?: number; t?: number; halo?: number; graine?: number}> = ({places, r = 0.13, allume = 1, t = 0, halo = 1.1, graine = 5}) => {
	prepare();
	const n = places.length, cle = places.length + ":" + (places[0] ?? []).join() + graine + r;
	const info = useMemo(() => {const a = alea(graine * 31 + 3); return places.map((p) => ({h: p[3] ?? 0.25 + a() * 0.65, rr: r * (0.8 + a() * 0.45), ph: a() * 7, c: new THREE.Color(BLANCS[Math.floor(a() * BLANCS.length)])}));}, [cle]);
	const refs = [useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null)];
	const {camera} = useThree();
	useLayoutEffect(() => {
		const [cire, meche, fl, coeur, ha] = refs.map((q) => q.current!);
		if (!cire) return;
		const o = new THREE.Object3D(), q = camera.quaternion;
		places.forEach((p, i) => {
			const f = info[i], y0 = p[1] + f.h, vac = 1 + Math.sin(t * 13 + f.ph) * 0.12 + Math.sin(t * 21.7 + f.ph * 2) * 0.07, inc = Math.sin(t * 5.3 + f.ph) * 0.12;
			o.position.set(p[0], p[1], p[2]); o.quaternion.identity(); o.scale.set(f.rr, f.h, f.rr); o.updateMatrix(); cire.setMatrixAt(i, o.matrix); cire.setColorAt(i, f.c);
			o.position.set(p[0], y0, p[2]); o.scale.set(f.rr, f.rr * 0.9, f.rr); o.updateMatrix(); meche.setMatrixAt(i, o.matrix);
			const a = allume > 0.01 ? allume : 0.0001;
			o.position.set(p[0], y0 + f.rr * 0.35, p[2]); o.rotation.set(inc, 0, inc * 0.6); o.scale.set(f.rr * 0.62 * a, f.rr * 1.7 * vac * a, f.rr * 0.62 * a); o.updateMatrix(); fl.setMatrixAt(i, o.matrix);
			o.scale.set(f.rr * 0.3 * a, f.rr * 0.9 * vac * a, f.rr * 0.3 * a); o.updateMatrix(); coeur.setMatrixAt(i, o.matrix);
			o.position.set(p[0], y0 + f.rr * 1.6, p[2]); o.quaternion.copy(q); const s = halo * f.rr * 9 * a * (0.92 + 0.08 * vac); o.scale.set(s, s, s); o.updateMatrix(); ha.setMatrixAt(i, o.matrix);
		});
		for (const m of [cire, meche, fl, coeur, ha]) {m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere();}
		if (cire.instanceColor) cire.instanceColor.needsUpdate = true;
	});
	return (
		<group key={cle}>
			<instancedMesh ref={refs[0]} args={[G!.cire, M!.cire, n]} castShadow={false} receiveShadow />
			<instancedMesh ref={refs[1]} args={[G!.meche, M!.meche, n]} />
			<instancedMesh ref={refs[2]} args={[G!.flamme, M!.flamme, n]} />
			<instancedMesh ref={refs[3]} args={[G!.flamme, M!.coeur, n]} />
			<instancedMesh ref={refs[4]} args={[G!.halo, M!.halo, n]} visible={halo > 0} />
		</group>
	);
};
