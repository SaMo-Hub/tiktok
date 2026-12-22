// « Dix pas » (a55), lot A : la prairie vue de la ville, froide et grise (ou dorée dans le souvenir). Posée PAR-DESSUS le sol du décor,
// hors du mur : sol à petits brins (pas de grosses taches), ombres de nuages qui glissent, ondulations basses, touffes près de l'objectif.
import React, {useLayoutEffect, useMemo, useRef} from "react";
import * as THREE from "three";
import {alea} from "./Tex4";
import {memoG, memoM, toileDP} from "./ObjetsDixPasVille";

const TONS = {
	froid: {sol: "#5a6664", brins: ["#46524f", "#6f7b78", "#525e5b", "#7d8886"], mont: "#56615f", herbe: ["#56635f", "#66746f", "#4b5754", "#5f6d69"]},
	dore: {sol: "#c89a48", brins: ["#a87a2c", "#e8c068", "#b88a38", "#f2d484"], mont: "#b88c40", herbe: ["#e0b050", "#f4d27a", "#c89438", "#eec064"]},
};
type Ton = keyof typeof TONS;
const texSol = (ton: Ton) => toileDP("dpa-sol-" + ton, 512, 512, (g, r) => {
	const c = TONS[ton]; g.fillStyle = c.sol; g.fillRect(0, 0, 512, 512);
	g.lineWidth = 2;
	for (let i = 0; i < 5200; i++) {g.strokeStyle = c.brins[Math.floor(r() * 4)] + "aa"; const x = 6 + r() * 500, y = 14 + r() * 490; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y - 4 - r() * 9); g.stroke();}
});
const texOmbre = () => toileDP("dpa-ombre", 256, 256, (g) => {
	g.clearRect(0, 0, 256, 256);
	for (const [x, y, ra] of [[128, 128, 120], [80, 110, 70], [180, 150, 72], [150, 80, 60]]) {const d = g.createRadialGradient(x, y, 0, x, y, ra); d.addColorStop(0, "rgba(12,18,30,0.55)"); d.addColorStop(1, "rgba(12,18,30,0)"); g.fillStyle = d; g.fillRect(0, 0, 256, 256);}
});
export const PrairieA: React.FC<{t: number; ton?: Ton; touffes?: boolean; z0?: number}> = ({t, ton = "froid", touffes = true, z0 = 49.6}) => {
	const c = TONS[ton];
	const sol = memoG("dpa-anneau", () => {const geo = new THREE.RingGeometry(49.4, 2600, 96, 8); geo.rotateX(-Math.PI / 2); const p = geo.getAttribute("position"), uv = geo.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 11, p.getZ(i) / 11); return geo;});
	const mSol = memoM("dpa-msol-" + ton, () => {const tx = texSol(ton); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; return new THREE.MeshStandardMaterial({map: tx, roughness: 1});});
	const mOmbre = memoM("dpa-mombre", () => new THREE.MeshBasicMaterial({map: texOmbre(), transparent: true, depthWrite: false}));
	const mMont = memoM("dpa-mmont-" + ton, () => new THREE.MeshStandardMaterial({color: c.mont, roughness: 1}));
	const plan = memoG("dpa-plan", () => new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2));
	const dome = memoG("dpa-dome", () => new THREE.SphereGeometry(1, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2));
	const lieux = useMemo(() => {
		const r = alea(77), ombres: [number, number, number, number][] = [], monts: [number, number, number, number][] = [];
		for (let i = 0; i < 46; i++) ombres.push([(r() - 0.5) * 420, 70 + r() * 420, 18 + r() * 46, 12 + r() * 30]);
		for (let i = 0; i < 34; i++) {const x = (r() - 0.5) * 520, z = 130 + r() * 380; monts.push([x, z, 14 + r() * 34, 1.2 + r() * 4.2]);}
		return {ombres, monts};
	}, []);
	const brin = memoG("dpa-touffe", () => new THREE.ConeGeometry(0.028, 0.42, 3).translate(0, 0.2, 0));
	const mBrin = memoM("dpa-mbrin", () => new THREE.MeshStandardMaterial({color: "#ffffff", roughness: 1}));
	const ref = useRef<THREE.InstancedMesh>(null);
	const N = 9000;
	const places = useMemo(() => {
		const r = alea(31);
		return Array.from({length: N}, (_, i) => {
			let x = 0, z = 0;
			for (let k = 0; k < 8; k++) {x = (r() - 0.5) * 34; z = r() * 36; if (Math.abs(x) > 1.15) break;}
			return {x: x + (i % 3) * 0.05, z, s: 0.5 + r() * 0.8, a: (r() - 0.5) * 0.5, ry: r() * 6, c: Math.floor(r() * 4)};
		});
	}, []);
	useLayoutEffect(() => {
		const m = ref.current; if (!m) return;
		const o = new THREE.Object3D(), col = new THREE.Color();
		places.forEach((p, i) => {o.position.set(p.x, 0, z0 + p.z); o.rotation.set(p.a * 0.5, p.ry, p.a + 0.09 * Math.sin(t * 2.3 + p.x * 0.7 + p.z * 0.4)); o.scale.setScalar(p.s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, col.set(c.herbe[p.c]));});
		m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
	});
	return (
		<group>
			<mesh geometry={sol} material={mSol} position={[0, -0.012, 0]} receiveShadow />
			{lieux.ombres.map(([x, z, w, d], i) => <mesh key={i} geometry={plan} material={mOmbre} position={[x + ((t * 1.6) % 40), 0.012 + i * 0.0001, z]} scale={[w, 1, d]} />)}
			{lieux.monts.map(([x, z, ra, h], i) => <mesh key={i} geometry={dome} material={mMont} position={[x, -0.3, z]} scale={[ra, h, ra * 0.7]} />)}
			{touffes && <instancedMesh ref={ref} args={[brin, mBrin, N]} frustumCulled={false} />}
		</group>
	);
};
