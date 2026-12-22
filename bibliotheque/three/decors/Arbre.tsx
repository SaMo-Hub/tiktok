// Grand arbre feuillu à facettes (kit cubique t4), fait pour la cour de la cantine de « Le Roi Démon » (Anime Cube, a52, 21/12/2026),
// réutilisable pour toute cour, place, parc ou jardin. Aucune dépendance à un fichier de chaîne : three + react seulement.
// Tronc et branches en tubes qui s'amincissent (écorce peinte), houppier en grappes de boules à facettes (deux tons, dessus plus clair),
// ombre portée tachetée. Unités du monde t4 (un personnage fait ~5 de haut) : ~16 de haut, ~16 de large à `s` = 1.
import React, {useMemo} from "react";
import * as THREE from "three";

type V3 = [number, number, number];
const alea = (g: number) => {let s = (g * 9301 + 49297) % 233280; return () => {s = (s * 9301 + 49297) % 233280; return s / 233280;};};
const cacheM = new Map<string, THREE.Material>();
const memoM = (k: string, f: () => THREE.Material) => {let m = cacheM.get(k); if (!m) {m = f(); cacheM.set(k, m);} return m;};
const nuance = (c: string, k: number) => {const q = new THREE.Color(c); q.multiplyScalar(k); return "#" + q.getHexString();};
const matEcorce = (c: string) => memoM(`arbre-ecorce-${c}`, () => {
	const S = 256, cv = document.createElement("canvas"); cv.width = cv.height = S; const g = cv.getContext("2d")!, r = alea(29);
	g.fillStyle = c; g.fillRect(0, 0, S, S);
	for (let i = 0; i < 70; i++) {const x = r() * S; g.fillStyle = `rgba(20,12,6,${0.25 + r() * 0.3})`; g.fillRect(x, 0, 1 + r() * 4, S);}
	for (let i = 0; i < 200; i++) {g.fillStyle = `rgba(${150 + r() * 60},${120 + r() * 40},${90 + r() * 30},${0.1 + r() * 0.15})`; g.fillRect(r() * S, r() * S, 2 + r() * 6, 6 + r() * 26);}
	const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 3);
	return new THREE.MeshStandardMaterial({map: t, roughness: 0.95});
});
/** Feuillage : facettes nettes, petites taches de feuilles peintes (pas d'aplat), légère émission de la couleur pour ne pas virer au noir à l'ombre. */
const matFeuille = (c: string) => memoM(`arbre-feuille-${c}`, () => {
	const S = 128, cv = document.createElement("canvas"); cv.width = cv.height = S; const g = cv.getContext("2d")!, r = alea(c.length * 7 + 3);
	g.fillStyle = "#d0d0d0"; g.fillRect(0, 0, S, S);
	for (let i = 0; i < 260; i++) {g.fillStyle = r() < 0.5 ? `rgba(255,255,255,${0.15 + r() * 0.25})` : `rgba(0,0,0,${0.1 + r() * 0.2})`; g.beginPath(); g.ellipse(r() * S, r() * S, 3 + r() * 5, 1.5 + r() * 2.5, r() * 3, 0, 7); g.fill();}
	const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
	return new THREE.MeshStandardMaterial({color: c, map: t, roughness: 0.9, flatShading: true, emissive: c, emissiveIntensity: 0.06});
});
/** feuille en losange (deux faces), cache unique */
let FEUILLE: THREE.BufferGeometry | null = null;
const geoFeuille = () => {
	if (FEUILLE) return FEUILLE;
	const g = new THREE.BufferGeometry();
	g.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, -1, 0.55, 0.12, 0, 0, 0, 1, 0, 0, -1, 0, 0, 1, -0.55, 0.12, 0], 3));
	g.computeVertexNormals(); FEUILLE = g; return g;
};
const matLame = (c: string) => memoM(`arbre-lame-${c}`, () => new THREE.MeshStandardMaterial({color: c, roughness: 0.85, side: THREE.DoubleSide, flatShading: true, emissive: c, emissiveIntensity: 0.16}));
/** Feuillage en petites feuilles : un InstancedMesh par teinte, posé une fois, à partir des mêmes grappes. */
const Lames: React.FC<{grappes: {p: V3; s: V3; c: number}[]; cols: string[]; graine: number}> = ({grappes, cols, graine}) => {
	const meshes = useMemo(() => {
		const r = alea(graine * 53 + 5), o = new THREE.Object3D(), tas: THREE.Matrix4[][] = [[], [], []];
		for (const q of grappes) for (let i = 0; i < 210; i++) {
			const a = r() * Math.PI * 2, u = r() * 2 - 1, k = 0.55 + 0.65 * Math.cbrt(r()), h = Math.sqrt(1 - u * u);
			o.position.set(q.p[0] + Math.cos(a) * h * q.s[0] * k, q.p[1] + u * q.s[1] * k, q.p[2] + Math.sin(a) * h * q.s[2] * k);
			o.rotation.set((r() - 0.5) * 2.2, r() * 6.28, (r() - 0.5) * 2.2); o.scale.setScalar(0.18 + r() * 0.15); o.updateMatrix();
			tas[u > 0.35 && r() < 0.7 ? 2 : q.c % 2].push(o.matrix.clone());
		}
		return tas.map((ms, j) => {const m = new THREE.InstancedMesh(geoFeuille(), matLame(cols[j % cols.length]), Math.max(1, ms.length)); ms.forEach((x, i) => m.setMatrixAt(i, x)); m.count = ms.length; m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; return m;});
	}, [grappes, cols.join(), graine]);
	return <>{meshes.map((m, i) => <primitive key={i} object={m} />)}</>;
};
const tube = (pts: THREE.Vector3[], r0: number, r1: number) => {
	const c = new THREE.CatmullRomCurve3(pts), N = 20, R = 8, g = new THREE.TubeGeometry(c, N, 1, R, false), q = g.getAttribute("position") as THREE.BufferAttribute;
	for (let i = 0; i < q.count; i++) {const ring = Math.floor(i / (R + 1)), u = ring / N, cc = c.getPoint(Math.min(1, u)), rr = r0 + (r1 - r0) * Math.pow(u, 0.8); const v = new THREE.Vector3(q.getX(i), q.getY(i), q.getZ(i)).sub(cc).multiplyScalar(rr).add(cc); q.setXYZ(i, v.x, v.y, v.z);}
	g.computeVertexNormals(); return g;
};

/** @brique decors — grand arbre feuillu (`feuillage` : "facettes" par défaut, ou "feuilles" = houppier aéré de petites feuilles en instances ; tronc à empattement et branches en tubes effilés, écorce peinte, houppier en grappes de boules à facettes deux tons, dessus éclairci) ; pied à l'origine, ~16 de haut × `s` ; `cols` = 3 teintes de feuillage (vert tendre par défaut ; or d'automne, rose de cerisier…), `ecorce`, `graine` (forme), `t` (s) = léger balancement, `dense` 0…1 */
export const Arbre: React.FC<{p?: V3; s?: number; ry?: number; cols?: string[]; ecorce?: string; graine?: number; t?: number; dense?: number; feuillage?: "facettes" | "feuilles"}> = ({p = [0, 0, 0], s = 1, ry = 0, cols = ["#4f9a3c", "#3e8434", "#6ab04a"], ecorce = "#5a4232", graine = 1, t = 0, dense = 1, feuillage = "facettes"}) => {
	const d = useMemo(() => {
		const r = alea(graine * 37 + 11);
		const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
		const tronc = [V(0, 0, 0), V(0.2, 3, 0.1), V(-0.2, 6, -0.1), V(0.1, 8.2, 0.2)];
		const branches: THREE.Vector3[][] = [];
		const nb = 6;
		for (let i = 0; i < nb; i++) {
			const a = (i / nb) * Math.PI * 2 + r() * 0.6, h0 = 5.2 + r() * 3, L = 4.5 + r() * 2.5;
			const b0 = V(Math.cos(a) * 0.3, h0, Math.sin(a) * 0.3), b1 = V(Math.cos(a) * L * 0.5, h0 + 2 + r() * 1.5, Math.sin(a) * L * 0.5), b2 = V(Math.cos(a + 0.2) * L, h0 + 3.6 + r() * 2, Math.sin(a + 0.2) * L);
			branches.push([b0, b1, b2]);
		}
		// grappes de feuillage : au bout et au milieu de chaque branche, plus une couronne au sommet
		const grappes: {p: V3; s: V3; c: number; ph: number}[] = [];
		for (const b of branches) {
			const e = b[2];
			for (let k = 0; k < Math.round(4 * dense); k++) grappes.push({p: [e.x + (r() - 0.5) * 3, e.y + (r() - 0.3) * 1.8, e.z + (r() - 0.5) * 3], s: [2.2 + r() * 1.2, 1.6 + r() * 0.8, 2.2 + r() * 1.2], c: Math.floor(r() * 3), ph: r() * 6});
			grappes.push({p: [b[1].x, b[1].y + 1.2, b[1].z], s: [2.4, 1.7, 2.4], c: 1, ph: r() * 6});
		}
		for (let k = 0; k < Math.round(7 * dense); k++) {const a = r() * Math.PI * 2, rr = r() * 3; grappes.push({p: [Math.cos(a) * rr, 12.4 + r() * 2.4, Math.sin(a) * rr], s: [2.6 + r(), 1.9 + r() * 0.6, 2.6 + r()], c: 2, ph: r() * 6});}
		return {tronc: tube(tronc, 0.95, 0.45), pied: tube([V(0, -0.2, 0), V(0, 0.6, 0), V(0, 1.4, 0)], 1.45, 0.95), branches: branches.map((b) => tube(b, 0.42, 0.12)), grappes};
	}, [graine, dense]);
	const mE = matEcorce(ecorce), mF = cols.map(matFeuille), mHaut = cols.map((c) => matFeuille(nuance(c, 1.22)));
	return (
		<group position={p} rotation={[0, ry, 0]} scale={s}>
			<mesh geometry={d.pied} material={mE} castShadow receiveShadow />
			<mesh geometry={d.tronc} material={mE} castShadow receiveShadow />
			{d.branches.map((g, i) => <mesh key={i} geometry={g} material={mE} castShadow />)}
			{feuillage === "feuilles" ? <Lames grappes={d.grappes} cols={cols} graine={graine} /> : d.grappes.map((q, i) => {const b = Math.sin(t * 0.9 + q.ph) * 0.08; return <group key={i} position={[q.p[0] + b, q.p[1], q.p[2] + b * 0.6]}>
				<mesh material={mF[q.c % mF.length]} scale={q.s} castShadow receiveShadow><icosahedronGeometry args={[1, 1]} /></mesh>
				<mesh material={mHaut[q.c % mHaut.length]} position={[0, q.s[1] * 0.38, 0]} scale={[q.s[0] * 0.8, q.s[1] * 0.55, q.s[2] * 0.8]} castShadow><icosahedronGeometry args={[1, 1]} /></mesh>
			</group>;})}
		</group>
	);
};
