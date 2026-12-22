// Objets de « Le jour et la nuit » (v18, ville-absurde, 22/12/2026) : une étoile en papier plié, une miche de pain dont on casse la croûte,
// un caillou à graver. Aucune dépendance à un fichier de chaîne : three + react seulement. Géométries et matières construites UNE fois (cache
// de module) ; rien n'est créé dans le corps d'un rendu. Tenu dans une main R6 : échelle ×1,7-2,2 (propriété `s`).
import React from "react";
import * as THREE from "three";

const alea = (s: number) => {let x = s * 9301 + 49297; return () => {x = (x * 9301 + 49297) % 233280; return x / 233280;};};
const cache = <T,>(f: () => T) => {let v: T | null = null; return () => v ?? (v = f());};

// ---------------------------------------------------------------- étoile en papier plié
/** Étoile à 5 branches : chaque branche est une crête pliée (deux faces planes), creux entre les branches, dessus et dessous. */
const geoEtoilePapier = cache(() => {
	const pos: number[] = [], col: number[] = [], H = 0.17;
	const tri = (a: number[], b: number[], c: number[], k: number) => {for (const p of [a, b, c]) {pos.push(...p); col.push(k, k * 0.97, k * 0.86);}};
	const pt = (i: number, z: number) => {const a = Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 0.43 : 1, zz = i % 2 ? -0.06 * Math.sign(z) : 0; return [Math.cos(a) * r, Math.sin(a) * r, zz + (i % 2 ? 0 : 0)];};
	for (const s of [1, -1]) for (let i = 0; i < 10; i++) {
		const a = pt(i, s), b = pt((i + 1) % 10, s), c = [0, 0, H * s];
		// faces alternées : une branche = deux faces d'éclairement différent (pli visible)
		const k = (i % 2 ? 0.9 : 1.0) * (s > 0 ? 1 : 0.86);
		if (s > 0) tri(a, b, c, k); else tri(b, a, c, k);
	}
	const g = new THREE.BufferGeometry();
	g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
	g.computeVertexNormals(); return g;
});
const matPapier = cache(() => new THREE.MeshStandardMaterial({color: "#fff4c2", vertexColors: true, roughness: 0.82, flatShading: true, side: THREE.DoubleSide}));
/** @brique objets — étoile à 5 branches en papier plié jaune pâle (faces pliées visibles, deux faces, ~0,8 × `s` de diamètre ; `s` 2 dans une main R6) ; centre à l'origine, face vers +z, une pointe vers +y ; `lumiere` 0…1 = lueur douce (0 par défaut) (`three/objets/ObjetsBoulangerie.tsx`) */
export const EtoilePapier: React.FC<{s?: number; lumiere?: number}> = ({s = 1, lumiere = 0}) => (
	<group scale={0.4 * s}>
		<mesh geometry={geoEtoilePapier()} material={matPapier()} castShadow receiveShadow />
		{lumiere > 0 && <pointLight color="#ffe9a8" intensity={lumiere} distance={6} decay={2} />}
	</group>
);

// ---------------------------------------------------------------- miche
/** profil (rayon, hauteur) de la miche bombée */
const PROFIL: [number, number][] = [[0, 0], [0.84, 0], [0.97, 0.09], [1, 0.26], [0.94, 0.45], [0.79, 0.61], [0.57, 0.73], [0.3, 0.8], [0, 0.82]];
/** ouverture de la part découpée (rad), tournée vers +z */
const PART = 0.95;
const geoDome = (debut: number, long: number, seg: number) => cache(() => new THREE.LatheGeometry(PROFIL.map(([r, y]) => new THREE.Vector2(r, y)), seg, debut, long));
const geoCorps = geoDome(PART / 2, Math.PI * 2 - PART, 24), geoPart = geoDome(-PART / 2, PART, 7);
const geoTranche = cache(() => new THREE.ShapeGeometry(new THREE.Shape(PROFIL.map(([r, y]) => new THREE.Vector2(r, y)))));
const texMie = cache(() => {
	const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!, r = alea(5), P = (x: number, y: number): [number, number] => [x * 256, (1 - y) * 256];
	g.fillStyle = "#f7e9c4"; g.fillRect(0, 0, 256, 256);
	for (let i = 0; i < 120; i++) {
		const x = r() * 0.9, y = 0.06 + r() * 0.68, a = 3 + r() * r() * 11, [px, py] = P(x, y);
		g.fillStyle = "#d9b978"; g.beginPath(); g.ellipse(px, py, a, a * (0.45 + 0.4 * r()), r() * 3, 0, 6.3); g.fill();
		g.fillStyle = "#fff5da"; g.beginPath(); g.ellipse(px, py + a * 0.28, a * 0.7, a * 0.24, 0, 0, 6.3); g.fill();
	}
	// croûte fine tout autour
	g.strokeStyle = "#a5621f"; g.lineWidth = 22; g.lineJoin = "round"; g.beginPath(); PROFIL.forEach(([x, y], i) => {const [px, py] = P(x, y); if (i) g.lineTo(px, py); else g.moveTo(px, py);}); g.stroke();
	g.strokeStyle = "#d39a4c"; g.lineWidth = 7; g.stroke();
	const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
});
const matMie = cache(() => new THREE.MeshStandardMaterial({map: texMie(), emissive: "#ffffff", emissiveMap: texMie(), emissiveIntensity: 0.12, roughness: 0.95, side: THREE.DoubleSide}));
const matCroute = cache(() => new THREE.MeshStandardMaterial({color: "#bd7a2e", roughness: 0.7, flatShading: true, side: THREE.DoubleSide}));
const matGrigne = cache(() => new THREE.MeshStandardMaterial({color: "#fbe7b4", emissive: "#4a3a18", roughness: 0.85, flatShading: true, side: THREE.DoubleSide}));
/** une entaille du dessus : du sommet vers le bord, suivant le bombé, large au milieu et pointue au bout ; `az` = direction */
const geoEntaille = (az: number) => cache(() => {
	const pos: number[] = [], idx: number[] = [], N = 8, ca = Math.cos(az), sa = Math.sin(az);
	for (let i = 0; i <= N; i++) {
		const u = i / N, rr = u * 0.74, y = 0.822 - 0.21 * Math.pow(rr / 0.79, 2.4), w = 0.11 * Math.sin(Math.PI * (0.12 + 0.86 * u));
		for (const s of [-1, 0, 1]) pos.push(sa * rr + ca * w * s, y + (s === 0 ? 0.055 : 0.012), ca * rr - sa * w * s);
		if (i < N) {const k = i * 3; idx.push(k, k + 3, k + 1, k + 1, k + 3, k + 4, k + 1, k + 4, k + 2, k + 2, k + 4, k + 5);}
	}
	const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
});
const ENTAILLES = [1, 3, 5, 7].map((k) => geoEntaille((k * Math.PI) / 4));
const Tranche: React.FC<{phi: number}> = ({phi}) => <mesh geometry={geoTranche()} material={matMie()} rotation={[0, phi - Math.PI / 2, 0]} receiveShadow />;
/** @brique objets — miche ronde et bombée de pain doré (croûte fine à facettes, quatre entailles en croix sur le dessus) ; `entame` 0…1 = une part se détache vers +z et montre la mie claire alvéolée, cerclée de croûte (0 = miche entière) ; base à y 0, rayon 1 × `s`, haut ~0,85 × `s` ; `ry` en degrés (`three/objets/ObjetsBoulangerie.tsx`) */
export const Miche: React.FC<{s?: number; entame?: number; ry?: number}> = ({s = 1, entame = 0, ry = 0}) => {
	const k = Math.min(1, Math.max(0, entame));
	return (
		<group scale={s} rotation={[0, (ry * Math.PI) / 180, 0]}>
			<mesh geometry={geoCorps()} material={matCroute()} castShadow receiveShadow />
			{ENTAILLES.map((g, i) => <mesh key={i} geometry={g()} material={matGrigne()} />)}
			{k > 0 && <><Tranche phi={PART / 2} /><Tranche phi={-PART / 2} /></>}
			<group position={[k * 0.3, 0, k * 0.78]} rotation={[0, k * 0.55, 0]}>
				<mesh geometry={geoPart()} material={matCroute()} castShadow receiveShadow />
				{k > 0 && <><Tranche phi={PART / 2} /><Tranche phi={-PART / 2} /></>}
			</group>
		</group>
	);
};

// ---------------------------------------------------------------- caillou
const geoCaillou = cache(() => {
	const g = new THREE.IcosahedronGeometry(1, 1), p = g.getAttribute("position") as THREE.BufferAttribute, r = alea(7);
	void r; for (let i = 0; i < p.count; i++) {const v = new THREE.Vector3().fromBufferAttribute(p, i); const b = 0.92 + 0.16 * Math.sin(v.x * 4.1 + 1) * Math.cos(v.y * 3.7 + 2) * Math.sin(v.z * 4.9 + 0.5); v.multiplyScalar(b); v.x *= 1.1; v.y *= 0.6; p.setXYZ(i, v.x, v.y, v.z);}
	g.computeVertexNormals(); return g;
});
const matCaillou = cache(() => new THREE.MeshStandardMaterial({color: "#8e8d88", roughness: 0.95, flatShading: true}));
/** @brique objets — caillou gris à facettes (pour graver : pointe vers +x) ; posé sur y 0, ~0,55 de long × `s` (dans une main R6 : s ≈ 2) (`three/objets/ObjetsBoulangerie.tsx`) */
export const Caillou: React.FC<{s?: number}> = ({s = 1}) => <mesh geometry={geoCaillou()} material={matCaillou()} scale={0.3 * s} position={[0, 0.18 * s, 0]} castShadow receiveShadow />;
