// Étal de marché (kit cubique t4) : tréteaux, plateau, caisses pleines, auvent de toile rayée. Aucune dépendance à un fichier de chaîne.
// Faite pour « Dix pas » (a55, place du marché de la ville ronde), générique. Unités du monde t4 (un personnage fait ~5 de haut).
import React, {useLayoutEffect, useMemo, useRef} from "react";
import * as THREE from "three";

type V3 = [number, number, number];
const alea = (graine: number) => {
	let a = graine >>> 0;
	return () => {a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296;};
};
// caches du module
const cacheM = new Map<string, THREE.Material>();
const memoM = <T extends THREE.Material>(k: string, f: () => T): T => {let m = cacheM.get(k); if (!m) {m = f(); cacheM.set(k, m);} return m as T;};
const cacheG = new Map<string, THREE.BufferGeometry>();
const memoG = (k: string, f: () => THREE.BufferGeometry) => {let g = cacheG.get(k); if (!g) {g = f(); cacheG.set(k, g);} return g;};
const uni = (c: string, rug = 0.8) => memoM(`u${c}${rug}`, () => new THREE.MeshStandardMaterial({color: c, roughness: rug}));
const boite = (w: number, h: number, d: number) => memoG(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d));
const toileRayee = (a: string, b: string) => memoM(`ray${a}${b}`, () => {
	const c = document.createElement("canvas"); c.width = 256; c.height = 64; const g = c.getContext("2d")!;
	for (let i = 0; i < 8; i++) {g.fillStyle = i % 2 ? b : a; g.fillRect(i * 32, 0, 32, 64);}
	g.fillStyle = "rgba(0,0,0,0.08)"; for (let i = 0; i < 8; i++) g.fillRect(i * 32 + 28, 0, 4, 64);
	const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
	return new THREE.MeshStandardMaterial({map: t, roughness: 0.9, side: THREE.DoubleSide});
});
/** Auvent : toile légèrement bombée avec bord festonné, u le long de la largeur. */
const geoAuvent = (w: number, d: number) => memoG(`auv${w},${d}`, () => {
	const g = new THREE.PlaneGeometry(w, d, 12, 4), p = g.getAttribute("position") as THREE.BufferAttribute;
	for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getY(i) / d + 0.5) * Math.PI) * 0.12);
	g.computeVertexNormals(); return g;
});
const geoFeston = (w: number) => memoG(`fest${w}`, () => {
	const s = new THREE.Shape(); const n = Math.round(w / 0.5); s.moveTo(-w / 2, 0);
	for (let i = 0; i < n; i++) {const x0 = -w / 2 + (i / n) * w, x1 = -w / 2 + ((i + 1) / n) * w; s.quadraticCurveTo((x0 + x1) / 2, -0.5, x1, 0);}
	s.lineTo(-w / 2, 0); const g = new THREE.ShapeGeometry(s); const uv = g.getAttribute("uv") as THREE.BufferAttribute, p = g.getAttribute("position");
	for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) + w / 2) / w, 0.5); return g;
});
const MARCHANDISES = {
	fruits: ["#e8302a", "#ffb21f", "#f4e03a", "#7ac43a", "#ff7a1f", "#c8243a", "#8a3ab0"],
	legumes: ["#ff7a1f", "#3a9a3a", "#e8302a", "#7ac43a", "#f2e6c8", "#6a3a8a", "#c88a3a"],
	fleurs: ["#ff5a8a", "#ffd21f", "#e8302a", "#f6f1e6", "#a05ae8", "#ff8a3a", "#3a8ae8"],
} as const;
export type Marchandise = keyof typeof MARCHANDISES;

/** @brique objets — étal de marché : tréteaux et plateau de bois, caisses pleines de fruits, légumes ou fleurs (tas de boules instanciées), auvent de toile rayée incliné vers l'avant sur 4 montants, bord festonné, ardoise de prix ; origine au sol au centre, avant +z, `larg` (4,2) × `prof` (2), `rayure` [couleur, blanc], `marchandise` "fruits" | "legumes" | "fleurs", `p`, `ry` (radians), `graine` (`three/objets/Marche.tsx`) */
export const EtalMarche: React.FC<{p?: V3; ry?: number; larg?: number; prof?: number; rayure?: [string, string]; marchandise?: Marchandise; graine?: number}> = ({p = [0, 0, 0], ry = 0, larg = 4.2, prof = 2, rayure = ["#d8302a", "#f6f1e6"], marchandise = "fruits", graine = 1}) => {
	const bois = uni("#8a5a32", 0.85), boisC = uni("#b88450", 0.8), caisse = uni("#c89a5a", 0.85), toile = toileRayee(rayure[0], rayure[1]);
	const yP = 2.3, nC = Math.max(2, Math.round(larg / 1.35)), cw = (larg - 0.3) / nC;
	const tas = useMemo(() => {
		const r = alea(graine * 53 + 9), cols = MARCHANDISES[marchandise], L: {x: number; y: number; z: number; s: number; c: THREE.Color}[] = [];
		for (let k = 0; k < nC; k++) {
			const c = cols[Math.floor(r() * cols.length)], cx = -larg / 2 + 0.15 + (k + 0.5) * cw, inc = 0.18;
			for (let i = 0; i < 22; i++) {
				const u = (r() - 0.5) * (cw - 0.35), v = (r() - 0.5) * (prof - 0.7), haut = 0.28 * (1 - Math.abs(u) / cw) * (1 - Math.abs(v) / prof) * 2;
				L.push({x: cx + u, y: yP + 0.42 + haut * r() + (v + prof / 2) * inc * 0.2, z: v, s: marchandise === "fleurs" ? 0.13 + r() * 0.05 : 0.15 + r() * 0.06, c: new THREE.Color(c).multiplyScalar(0.85 + r() * 0.3)});
			}
		}
		return L;
	}, [graine, marchandise, larg, prof]);
	const ref = useRef<THREE.InstancedMesh>(null);
	useLayoutEffect(() => {
		const m = ref.current; if (!m) return; const o = new THREE.Object3D();
		tas.forEach((q, i) => {o.position.set(q.x, q.y, q.z); o.scale.setScalar(q.s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, q.c);});
		m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.computeBoundingSphere();
	}, [tas]);
	const geoBoule = memoG(marchandise === "fleurs" ? "ico-fleur" : "sph-fruit", () => marchandise === "fleurs" ? new THREE.IcosahedronGeometry(1, 0) : new THREE.SphereGeometry(1, 8, 6));
	const matBoule = memoM("boule-marche", () => new THREE.MeshStandardMaterial({roughness: 0.55}));
	const ardoise = memoM("ardoise-prix", () => {
		const c = document.createElement("canvas"); c.width = 256; c.height = 160; const g = c.getContext("2d")!;
		g.fillStyle = "#6a4a2a"; g.fillRect(0, 0, 256, 160); g.fillStyle = "#24282a"; g.fillRect(12, 12, 232, 136);
		g.fillStyle = "#f2efe6"; g.font = "bold 46px 'Chalkduster', 'Marker Felt', sans-serif"; g.textAlign = "center"; g.fillText("2 €", 128, 72); g.font = "30px 'Chalkduster', 'Marker Felt', sans-serif"; g.fillText("le kilo", 128, 118);
		const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshStandardMaterial({map: t, roughness: 0.9});
	});
	const hA = 4.1, hB = 3.4; // montants arrière et avant (auvent incliné vers l'avant)
	const pente = Math.atan2(hA - hB, prof + 0.6), dAuv = Math.hypot(prof + 0.6, hA - hB) + 0.3;
	return (
		<group position={p} rotation={[0, ry, 0]}>
			{[-1, 1].map((sx) => [-1, 1].map((sz) => <mesh key={`${sx}${sz}`} geometry={boite(0.16, sz < 0 ? hA : hB, 0.16)} material={bois} position={[sx * (larg / 2 - 0.1), (sz < 0 ? hA : hB) / 2, sz * (prof / 2 + 0.2)]} castShadow />))}
			{[-1, 1].map((sx) => <mesh key={sx} geometry={boite(0.14, yP, prof * 0.9)} material={bois} position={[sx * (larg / 2 - 0.45), yP / 2, 0]} rotation={[0, 0, 0]} castShadow />)}
			<mesh geometry={boite(larg, 0.14, prof)} material={boisC} position={[0, yP, 0]} castShadow receiveShadow />
			<mesh geometry={boite(larg - 0.1, 0.9, 0.08)} material={toile} position={[0, yP - 0.5, prof / 2 + 0.02]} />
			{Array.from({length: nC}, (_, k) => <mesh key={k} geometry={boite(cw - 0.12, 0.42, prof - 0.3)} material={caisse} position={[-larg / 2 + 0.15 + (k + 0.5) * cw, yP + 0.28, 0]} castShadow receiveShadow />)}
			<instancedMesh ref={ref} args={[geoBoule, matBoule, tas.length]} castShadow />
			<mesh geometry={geoAuvent(larg + 0.5, dAuv)} material={toile} position={[0, (hA + hB) / 2 + 0.06, 0]} rotation={[-Math.PI / 2 + pente, 0, 0]} castShadow receiveShadow />
			<mesh geometry={geoFeston(larg + 0.5)} material={toile} position={[0, hB - 0.08, prof / 2 + 0.45]} />
			<mesh geometry={boite(0.9, 0.56, 0.05)} material={ardoise} position={[larg / 2 - 0.7, yP + 0.75, prof / 2 - 0.05]} rotation={[-0.25, 0, 0]} castShadow />
		</group>
	);
};
