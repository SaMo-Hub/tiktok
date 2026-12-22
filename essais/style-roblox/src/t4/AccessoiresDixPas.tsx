// Accessoires des personnages de « Dix pas » (a55, Anime Cube, 22/12/2026). Repères (comme AccessoiresMainVide) : `extraTete` = centre
// de la tête (visage vers +z, tête de −0,6 à +0,6 ; yeux vers y −0,08) ; posés par la troupe dans `formeRD`, donc enveloppés par `Carre` :
// les maillages posés à l'origine sans décalage (bandeau, bombe du casque, bord) sont déformés comme la tête carrée ; les pièces placées
// (nœud, pans, nasal) ne le sont pas. `objetD/G` = point de la paume (−y le long des doigts, +z devant quand le bras pend).
// Tout est créé une fois au niveau du module (géométries, matériaux, textures en cache) : rien n'est construit pendant le rendu.
//  - `BandanaDP {c, use}` (extraTete) : bandana noué au front, bande de y 0,26 à 0,42 posée PAR-DESSUS les cheveux (rayon 0,70 devant,
//    0,72 derrière : sous la frange il disparaissait),
//    nœud et deux pans dans la nuque ; `use` = délavé et effiloché (Timo à 19 ans).
//  - `CasqueNasalDP {c, bord}` (extraTete) : casque rond des gardes, bombe d'acier, bord et nasal dorés (la couleur de la ville).
//  - `EcharpeDP {c}` (extraBuste) : écharpe rouge épaisse (tour, nœud, deux pans courts devant) en volumes fermés : l'`echarpe` de
//    Perso4 a un pan plat qui sortait tout noir sous le contour de `styleAC`.
//  - `CharbonDP` (objetD/G) : bâton de charbon noir tenu dans le poing (pointe vers l'avant).
//  - `BallonEssaiDP {r, c}` : sphère rouge d'essai (fiche seulement) ; le vrai ballon vient des objets de l'épisode.
import React from "react";
import * as THREE from "three";
import {nuance, toile, alea, G} from "./Tex4";

const memo = new Map<string, unknown>();
const memoV = <T,>(k: string, f: () => T): T => {let v = memo.get(k) as T | undefined; if (v === undefined) {v = f(); memo.set(k, v);} return v;};
const rad = THREE.MathUtils.degToRad;

// ================================================================ bandana
const Y0 = 0.26, Y1 = 0.42;
/** Rayon du bandeau selon l'azimut : collé au front, décollé sur les côtés et derrière (il passe par-dessus les cheveux). */
const rBande = (az: number, rf: number, rd: number) => {const c = Math.max(0, Math.cos(az)); return rd + (rf - rd) * Math.pow(c, 0.6);};
const geoBande = (rf: number, rd: number) => memoV(`dp-bande-${rf}-${rd}`, () => {
	const N = 120, M = 6, pos: number[] = [], uv: number[] = [], idx: number[] = [];
	for (let i = 0; i <= N; i++) {
		const az = (i / N) * Math.PI * 2 - Math.PI, r0 = rBande(az, rf, rd);
		for (let j = 0; j <= M; j++) {
			const v = j / M, bombe = Math.sin(v * Math.PI) * 0.012, r = r0 + bombe, y = Y0 + (Y1 - Y0) * v;
			pos.push(Math.sin(az) * r, y, Math.cos(az) * r); uv.push(i / N, v);
		}
	}
	for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, b, b + 1, a + 1);}
	const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
	return g;
});
/** Toile du bandana : rouge, ourlets plus sombres, petits motifs blancs (cachemire simplifié) ; `use` = délavé, éclaircies, fils. */
const texBandana = (c: string, use: boolean) => toile(`dp-bandana-${c}-${use ? 1 : 0}`, 1024, 128, (g: G) => {
	const r = alea(use ? 7702 : 7701);
	g.fillStyle = c; g.fillRect(0, 0, 1024, 128);
	g.fillStyle = nuance(c, 0.68); g.fillRect(0, 0, 1024, 12); g.fillRect(0, 116, 1024, 12);
	g.fillStyle = use ? "rgba(255,240,230,0.55)" : "#f6efe6";
	for (let x = 20; x < 1024; x += 64) {
		const y = 64 + ((x / 64) % 2 ? -14 : 14);
		g.beginPath(); g.ellipse(x, y, 10, 6, 0.6, 0, 7); g.fill(); g.beginPath(); g.arc(x + 14, y - 8, 3, 0, 7); g.fill(); g.beginPath(); g.arc(x - 12, y + 9, 2.5, 0, 7); g.fill();
	}
	if (use) {
		// délavé par plaques, fils tirés
		for (let i = 0; i < 40; i++) {g.fillStyle = `rgba(255,236,224,${0.08 + r() * 0.12})`; g.beginPath(); g.ellipse(r() * 1024, r() * 128, 30 + r() * 60, 10 + r() * 20, 0, 0, 7); g.fill();}
		g.strokeStyle = "rgba(255,240,230,0.5)"; g.lineWidth = 1.5; for (let i = 0; i < 60; i++) {const x = r() * 1024; g.beginPath(); g.moveTo(x, 118); g.lineTo(x + (r() - 0.5) * 6, 128); g.stroke();}
	}
});
const matBandana = (c: string, use: boolean) => memoV(`dp-mat-bandana-${c}-${use}`, () => new THREE.MeshStandardMaterial({map: texBandana(c, use), roughness: 0.9, metalness: 0, side: THREE.DoubleSide}));
const GEO_NOEUD = memoV("dp-noeud", () => new THREE.SphereGeometry(0.075, 14, 10));
/** Pan de tissu : mince, effilé vers le bas (origine en haut). */
const GEO_PAN = memoV("dp-pan", () => {
	const s = new THREE.Shape(); s.moveTo(-0.06, 0); s.lineTo(0.06, 0); s.lineTo(0.045, -0.36); s.lineTo(0, -0.4); s.lineTo(-0.045, -0.36); s.closePath();
	const g = new THREE.ExtrudeGeometry(s, {depth: 0.02, bevelEnabled: false}); g.translate(0, 0, -0.01); g.computeVertexNormals();
	return g;
});
export type OptsBandana = {c?: string; use?: boolean; /** rayon au front et derrière (sur les cheveux) */ rf?: number; rd?: number};
export const BandanaDP: React.FC<OptsBandana> = ({c = "#cc2430", use = false, rf = 0.70, rd = 0.72}) => {
	const m = matBandana(c, use), yk = (Y0 + Y1) / 2, zk = -(rd + 0.04);
	return (<group>
		<mesh geometry={geoBande(rf, rd)} material={m} castShadow receiveShadow />
		<mesh geometry={GEO_NOEUD} material={m} position={[0, yk, zk]} scale={[1.2, 0.9, 0.8]} castShadow />
		<mesh geometry={GEO_PAN} material={m} position={[-0.04, yk - 0.02, zk - 0.03]} rotation={[rad(-18), 0, rad(-14)]} castShadow />
		<mesh geometry={GEO_PAN} material={m} position={[0.05, yk - 0.03, zk - 0.02]} rotation={[rad(-10), 0, rad(18)]} scale={[1, use ? 0.8 : 1.1, 1]} castShadow />
	</group>);
};

// ================================================================ casque rond à nasal des gardes
const GEO_BOMBE = memoV("dp-bombe", () => {
	const pts = [[0.70, 0.13], [0.715, 0.28], [0.70, 0.44], [0.65, 0.6], [0.55, 0.74], [0.4, 0.84], [0.2, 0.9], [0.001, 0.92]].map(([x, y]) => new THREE.Vector2(x, y));
	const g = new THREE.LatheGeometry(pts, 96); g.computeVertexNormals(); return g;
});
const GEO_BORD = memoV("dp-bord", () => {
	const pts = [[0.70, 0.10], [0.742, 0.10], [0.752, 0.155], [0.742, 0.21], [0.705, 0.22]].map(([x, y]) => new THREE.Vector2(x, y));
	const g = new THREE.LatheGeometry(pts, 96); g.computeVertexNormals(); return g;
});
const GEO_NASAL = memoV("dp-nasal", () => {
	const s = new THREE.Shape(); s.moveTo(-0.055, 0.2); s.lineTo(0.055, 0.2); s.lineTo(0.042, -0.18); s.lineTo(0, -0.22); s.lineTo(-0.042, -0.18); s.closePath();
	const g = new THREE.ExtrudeGeometry(s, {depth: 0.035, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 1}); g.computeVertexNormals(); return g;
});
const metal = (c: string, rug: number, met: number) => memoV(`dp-metal-${c}-${rug}-${met}`, () => new THREE.MeshStandardMaterial({color: c, roughness: rug, metalness: met}));
export const CasqueNasalDP: React.FC<{c?: string; bord?: string}> = ({c = "#6e7888", bord = "#d8a42c"}) => {
	const mb = metal(c, 0.4, 0.5), mo = metal(bord, 0.38, 0.5);
	return (<group>
		<mesh geometry={GEO_BOMBE} material={mb} castShadow receiveShadow />
		<mesh geometry={GEO_BORD} material={mo} castShadow receiveShadow />
		{/* nasal devant le nez : posé (donc non déformé), juste devant le bord de la tête carrée */}
		<mesh geometry={GEO_NASAL} material={mo} position={[0, 0, 0.705]} castShadow />
	</group>);
};

// ================================================================ bâton de charbon
const GEO_CHARBON = memoV("dp-charbon", () => {
	const g = new THREE.CylinderGeometry(0.05, 0.06, 0.46, 6, 1); g.rotateX(Math.PI / 2);
	const p = g.getAttribute("position"), r = alea(7731);
	for (let i = 0; i < p.count; i++) {const z = p.getZ(i); const k = z > 0.2 ? 0.55 : 1; p.setXYZ(i, p.getX(i) * k * (0.9 + r() * 0.2), p.getY(i) * k * (0.9 + r() * 0.2), z);}
	g.computeVertexNormals(); return g;
});
const MAT_CHARBON = memoV("dp-mat-charbon", () => new THREE.MeshStandardMaterial({color: "#1e1c1e", roughness: 1, metalness: 0, flatShading: true}));
/** Bâton de charbon tenu dans le poing (repère `objetD/G`) : en travers de la paume, la pointe vers l'avant. */
export const CharbonDP: React.FC<{dy?: number}> = ({dy = -0.16}) => (<mesh geometry={GEO_CHARBON} material={MAT_CHARBON} position={[0, dy, 0.12]} castShadow />);

// ================================================================ ballon d'essai (fiche)
const GEO_BALLON = memoV("dp-ballon-essai", () => new THREE.SphereGeometry(1, 32, 20));
export const BallonEssaiDP: React.FC<{r?: number; c?: string; pos: [number, number, number]}> = ({r = 0.7, c = "#d8282e", pos}) => (
	<mesh geometry={GEO_BALLON} material={metal(c, 0.55, 0)} position={pos} scale={[r, r, r]} castShadow receiveShadow />
);

// ================================================================ écharpe de Nino (extraBuste : haut des hanches, torse de y 0 à 2, devant +z)
const GEO_TOUR = memoV("dp-echarpe-tour", () => {const g = new THREE.TorusGeometry(0.5, 0.15, 10, 40); g.rotateX(Math.PI / 2); g.scale(1.3, 1, 0.82); return g;});
const GEO_PAN_E = memoV("dp-echarpe-pan", () => {
	const s = new THREE.Shape(); s.moveTo(-0.13, 0); s.lineTo(0.13, 0); s.lineTo(0.15, -0.62); s.lineTo(-0.11, -0.6); s.closePath();
	const g = new THREE.ExtrudeGeometry(s, {depth: 0.08, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 1}); g.computeVertexNormals(); return g;
});
const GEO_NOEUD_E = memoV("dp-echarpe-noeud", () => new THREE.SphereGeometry(0.15, 12, 8));
const matLaine = (c: string) => memoV(`dp-laine-${c}`, () => new THREE.MeshStandardMaterial({color: c, roughness: 0.95}));
export const EcharpeDP: React.FC<{c?: string}> = ({c = "#cc2430"}) => {
	const m = matLaine(c), m2 = matLaine(nuance(c, 0.86));
	return (<group>
		<mesh geometry={GEO_TOUR} material={m} position={[0, 2.06, 0]} castShadow receiveShadow />
		<mesh geometry={GEO_NOEUD_E} material={m2} position={[0.34, 1.92, 0.5]} scale={[1, 0.9, 0.7]} castShadow />
		<mesh geometry={GEO_PAN_E} material={m} position={[0.36, 1.9, 0.46]} rotation={[rad(-6), 0, rad(8)]} castShadow />
		<mesh geometry={GEO_PAN_E} material={m2} position={[0.3, 1.86, 0.5]} rotation={[rad(-4), 0, rad(-12)]} scale={[0.85, 0.8, 1]} castShadow />
	</group>);
};
