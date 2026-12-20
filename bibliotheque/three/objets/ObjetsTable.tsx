// Objets génériques de table (kit cubique t4) : croissant, tasse de café, bocal avec une flaque.
// Aucune dépendance à un fichier de chaîne : three + react seulement. Unités du monde t4 (un personnage fait ~5 de haut).
import React, {useMemo} from "react";
import * as THREE from "three";

const rad = THREE.MathUtils.degToRad;
const std = (color: string, roughness = 0.8, metalness = 0, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({color, roughness, metalness, ...o});

/** @brique objets — croissant à facettes (corps en arc de 6 bourrelets, pointes effilées, dessus doré, dessous plus pâle) ; ~1,3 de large, couché sur y = 0 (pointes vers -z) ; `dore` 0…1 = cuisson (0,5 = doré clair, 1 = très cuit) */
export const Croissant: React.FC<{dore?: number; taille?: number}> = ({dore = 0.6, taille = 1}) => {
	const geo = useMemo(() => {
		const N = 18, K = 6, R = 0.52, pos: number[] = [], col: number[] = [], idx: number[] = [];
		const haut = new THREE.Color().setHSL(0.092 - 0.02 * dore, 0.72, 0.62 - 0.17 * dore), bas = new THREE.Color().setHSL(0.11, 0.55, 0.72 - 0.1 * dore);
		for (let i = 0; i <= N; i++) {
			const u = i / N, ang = -rad(78) + u * rad(156), cx = Math.sin(ang) * R * 1.25, cz = -Math.cos(ang) * R * 0.95 + R * 0.5;
			const bourrelet = 1 + 0.16 * (Math.floor(u * K) % 2 === 0 ? 1 : -1) * Math.sin(((u * K) % 1) * Math.PI) ;
			const r = 0.255 * Math.pow(Math.sin(Math.PI * (0.06 + 0.88 * u)), 0.75) * bourrelet;
			for (let k = 0; k < 7; k++) {
				const a = (k / 7) * Math.PI * 2, hn = Math.hypot(0.95 * Math.sin(ang), 1.25 * Math.cos(ang)), nx = -0.95 * Math.sin(ang) / hn, nz = 1.25 * Math.cos(ang) / hn;
				// tangente horizontale (dx,dz) ; on étale le profil dans le plan (normale horizontale, y)
				const ox = nx * Math.cos(a) * r, oz = nz * Math.cos(a) * r, oy = Math.sin(a) * r * 0.82;
				pos.push(cx + ox, 0.2 + oy, cz + oz); const c = oy > 0 ? haut : bas; col.push(c.r, c.g, c.b);
			}
		}
		for (let i = 0; i < N; i++) for (let k = 0; k < 7; k++) {const a = i * 7 + k, b = i * 7 + (k + 1) % 7; idx.push(a, a + 7, b, b, a + 7, b + 7);}
		const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
	}, [dore]);
	return <mesh geometry={geo} scale={taille} castShadow receiveShadow><meshStandardMaterial vertexColors roughness={0.72} flatShading /></mesh>;
};

/** @brique objets — tasse de café sur sa soucoupe (porcelaine blanche à liseré, anse, café noir) ; ~1,0 de large avec l'anse, base en y = 0 ; `c` couleur du liseré, `cafe` = niveau 0…1 (0 = vide), `vapeur` = temps (s) pour la volute (null = sans) */
export const TasseCafe: React.FC<{c?: string; cafe?: number; vapeur?: number | null}> = ({c = "#2f5fa8", cafe = 1, vapeur = null}) => {
	const m = useMemo(() => ({p: std("#f7f5f0", 0.25), l: std(c, 0.4), cafe: std("#3a2012", 0.15), v: new THREE.MeshBasicMaterial({color: "#ffffff", transparent: true, opacity: 0.3, depthWrite: false})}), [c]);
	return <group>
		<mesh material={m.p} position={[0, 0.04, 0]} castShadow receiveShadow><cylinderGeometry args={[0.62, 0.42, 0.08, 20]} /></mesh>
		<mesh material={m.l} position={[0, 0.085, 0]} rotation={[rad(90), 0, 0]}><torusGeometry args={[0.6, 0.012, 4, 24]} /></mesh>
		<mesh material={m.p} position={[0, 0.34, 0]} castShadow><cylinderGeometry args={[0.38, 0.25, 0.5, 18]} /></mesh>
		<mesh material={m.l} position={[0, 0.58, 0]} rotation={[rad(90), 0, 0]}><torusGeometry args={[0.38, 0.015, 4, 24]} /></mesh>
		{cafe > 0 && <mesh material={m.cafe} position={[0, 0.3 + 0.27 * cafe, 0]}><cylinderGeometry args={[0.35, 0.35, 0.01, 18]} /></mesh>}
		<mesh material={m.p} position={[0.45, 0.34, 0]} rotation={[0, 0, rad(-90)]} scale={[1.15, 1, 1.5]} castShadow><torusGeometry args={[0.15, 0.045, 6, 12, Math.PI]} /></mesh>
		{vapeur != null && cafe > 0 && [0, 1, 2].map((i) => {const ph = ((vapeur * 0.5 + i / 3) % 1); return <mesh key={i} material={m.v} position={[Math.sin(vapeur * 2 + i * 2) * 0.07 + (i - 1) * 0.1, 0.62 + ph * 0.9, 0]} scale={[1 - ph * 0.3, 1, 1]}><sphereGeometry args={[0.07 + ph * 0.05, 6, 5]} /></mesh>;})}
	</group>;
};

/** @brique objets — bocal en verre (col étroit, rebord) avec une flaque d'eau grise au fond et un reflet ; ~1,1 de large, 1,3 de haut, base en y = 0 ; `couvercle` (bool), `leve` = hauteur du couvercle au-dessus du bocal, `niveau` 0…1 = hauteur de la flaque, `eau` = couleur */
export const BocalFlaque: React.FC<{couvercle?: boolean; leve?: number; niveau?: number; eau?: string}> = ({couvercle = true, leve = 0, niveau = 0.35, eau = "#7c8fa0"}) => {
	const m = useMemo(() => ({verre: std("#cfe9f2", 0.05, 0, {transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false}), bord: std("#e4f3f8", 0.1, 0, {transparent: true, opacity: 0.5, depthWrite: false}),
		eau: std(eau, 0.1, 0.1, {transparent: true, opacity: 0.85}), reflet: new THREE.MeshBasicMaterial({color: "#ffffff", transparent: true, opacity: 0.55, depthWrite: false}), metal: std("#b8b2a6", 0.4, 0.75)}), [eau]);
	const hEau = 0.08 + 0.5 * niveau;
	return <group>
		<mesh material={m.verre} position={[0, 0.5, 0]}><cylinderGeometry args={[0.52, 0.55, 1.0, 20, 1, true]} /></mesh>
		<mesh material={m.verre} position={[0, 1.08, 0]}><cylinderGeometry args={[0.3, 0.52, 0.2, 20, 1, true]} /></mesh>
		<mesh material={m.verre} position={[0, 1.2, 0]}><cylinderGeometry args={[0.3, 0.3, 0.1, 20, 1, true]} /></mesh>
		<mesh material={m.bord} position={[0, 1.255, 0]} rotation={[rad(90), 0, 0]}><torusGeometry args={[0.31, 0.04, 6, 20]} /></mesh>
		<mesh material={m.verre} position={[0, 0.01, 0]}><cylinderGeometry args={[0.55, 0.55, 0.04, 20]} /></mesh>
		<mesh material={m.eau} position={[0, 0.03 + hEau / 2, 0]}><cylinderGeometry args={[0.5, 0.54, hEau, 20]} /></mesh>
		<mesh material={m.reflet} position={[0, 0.045 + hEau, 0]} rotation={[rad(-90), 0, rad(20)]}><ringGeometry args={[0.18, 0.22, 16, 1, 0, 1.8]} /></mesh>
		<mesh material={m.reflet} position={[-0.3, 0.55, 0.37]} rotation={[0, rad(-35), 0]}><planeGeometry args={[0.07, 0.6]} /></mesh>
		{couvercle && <group position={[0, 1.3 + leve, 0]}>
			<mesh material={m.metal} castShadow><cylinderGeometry args={[0.35, 0.35, 0.09, 20]} /></mesh>
			<mesh material={m.metal} position={[0, 0.06, 0]}><cylinderGeometry args={[0.28, 0.3, 0.04, 20]} /></mesh>
		</group>}
	</group>;
};
