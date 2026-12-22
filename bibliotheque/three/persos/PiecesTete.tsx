// Pièces de tête génériques (kit t4, 22/12/2026, nées de « Le jour et la nuit » v18) : chapeau de paille à large bord, bonnet de nuit à pompon.
// À poser en `extraTete` d'un `Perso4` (repère de la tête : centre à l'origine, sommet y +0,6, visage vers +z). three + react seulement ;
// géométries et matières construites une fois (cache de module).
import React from "react";
import * as THREE from "three";

const cache = <T,>(f: () => T) => {let v: T | null = null; return () => v ?? (v = f());};
const rad = THREE.MathUtils.degToRad;

// ---------------------------------------------------------------- chapeau de paille
const texPaille = cache(() => {
	const c = document.createElement("canvas"); c.width = 256; c.height = 256; const g = c.getContext("2d")!;
	g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 256);
	// tresse de paille : bandes inclinées en alternance, fines
	for (let y = 0; y < 256; y += 16) for (let x = 0; x < 256; x += 16) {g.fillStyle = ((x + y) / 16) % 2 ? "rgba(120,90,30,0.10)" : "rgba(255,255,230,0.20)"; g.beginPath(); g.moveTo(x, y + 16); g.lineTo(x + 16, y); g.lineTo(x + 16, y + 6); g.lineTo(x, y + 22); g.closePath(); g.fill();}
	const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
});
const geoCalotte = cache(() => {
	// calotte à fond plat arrondi : profil (rayon, y) tourné
	const pr: THREE.Vector2[] = []; for (let i = 0; i <= 8; i++) {const a = (i / 8) * Math.PI / 2; pr.push(new THREE.Vector2(0.8 * Math.cos(a) * (1 - 0.06 * Math.sin(a)), 0.66 * Math.sin(a)));}
	return new THREE.LatheGeometry(pr, 28);
});
const geoBord = cache(() => {
	// bord large (rayon 1,05), légèrement tombant sur les côtés
	const g = new THREE.RingGeometry(0.76, 1.2, 40, 3), p = g.getAttribute("position") as THREE.BufferAttribute;
	for (let i = 0; i < p.count; i++) {const x = p.getX(i), y = p.getY(i), r = Math.hypot(x, y); p.setZ(i, -(r - 0.76) * 0.16 - (r - 0.76) ** 2 * 0.1);}
	g.rotateX(-Math.PI / 2); g.computeVertexNormals(); return g;
});
const matPaille = (c: string) => {const m = new THREE.MeshStandardMaterial({color: c, roughness: 0.92, map: texPaille(), side: THREE.DoubleSide}); return m;};
const matsPaille = new Map<string, THREE.MeshStandardMaterial>();
const mp = (c: string) => {let m = matsPaille.get(c); if (!m) {m = matPaille(c); matsPaille.set(c, m);} return m;};
const matsRuban = new Map<string, THREE.MeshStandardMaterial>();
const mr = (c: string) => {let m = matsRuban.get(c); if (!m) {m = new THREE.MeshStandardMaterial({color: c, roughness: 0.8}); matsRuban.set(c, m);} return m;};
/** Point où poser `ChapeauPaille` sur une tête (repère `extraTete`) : le bas de la calotte au-dessus des sourcils, un peu penché en arrière. */
export const CHAPEAU_PAILLE_SUR_TETE = {p: [0, 0.34, -0.04] as [number, number, number], r: [rad(-5), 0, rad(-3)] as [number, number, number]};
/** @brique persos — chapeau de paille à large bord (calotte bombée, bord tombant de 1,08 de rayon, ruban) ; origine = bas de la calotte au centre de la tête (à poser par `CHAPEAU_PAILLE_SUR_TETE`) ; `c` paille (jaune délavé par défaut), `ruban` (`three/persos/PiecesTete.tsx`) */
export const ChapeauPaille: React.FC<{c?: string; ruban?: string}> = ({c = "#d9c77e", ruban = "#2a3a6a"}) => (
	<group position={CHAPEAU_PAILLE_SUR_TETE.p} rotation={CHAPEAU_PAILLE_SUR_TETE.r}>
		<mesh geometry={geoCalotte()} material={mp(c)} castShadow receiveShadow />
		<mesh geometry={geoBord()} material={mp(c)} castShadow receiveShadow />
		<mesh material={mr(ruban)} position={[0, 0.07, 0]}><cylinderGeometry args={[0.805, 0.815, 0.12, 28, 1, true]} /></mesh>
	</group>
);

// ---------------------------------------------------------------- tricot : côtes verticales peintes
const texCotes = cache(() => {
	const c = document.createElement("canvas"); c.width = 256; c.height = 32; const g = c.getContext("2d")!;
	g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 32);
	for (let i = 0; i < 24; i++) {const x = (i / 24) * 256, w = 256 / 24; g.fillStyle = "rgba(0,0,0,0.16)"; g.fillRect(x + w * 0.5, 0, w * 0.5, 32); g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(x, 0, w * 0.25, 32);}
	const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
});
const matsTricot = new Map<string, THREE.MeshStandardMaterial>();
const matTricot = (c: string) => {let m = matsTricot.get(c); if (!m) {m = new THREE.MeshStandardMaterial({color: c, roughness: 1, map: texCotes(), side: THREE.DoubleSide}); matsTricot.set(c, m);} return m;};

// ---------------------------------------------------------------- bonnet de nuit
/** Cône mou le long d'une courbe (centre de la tête = origine) : rayon `r0` à la base qui s'effile jusqu'à la pointe, pli qui retombe sur le côté (+x). */
const geoNuit = cache(() => {
	const cv = new THREE.CatmullRomCurve3([[0, 0, 0], [0.02, 0.4, 0], [0.2, 0.78, 0], [0.62, 0.98, 0], [1.05, 0.78, 0], [1.3, 0.28, 0], [1.4, -0.22, 0]].map(([x, y, z]) => new THREE.Vector3(x, y, z)));
	const S = 28, N = 22, pos: number[] = [], uv: number[] = [], idx: number[] = [], z = new THREE.Vector3(0, 0, 1);
	for (let j = 0; j <= S; j++) {
		const u = j / S, q = cv.getPoint(u), tg = cv.getTangent(u), b = new THREE.Vector3().crossVectors(tg, z).normalize(), r = 0.65 * Math.pow(1 - u, 0.8) + 0.035;
		for (let k = 0; k <= N; k++) {const th = (k / N) * Math.PI * 2; pos.push(q.x + Math.cos(th) * z.x * r + Math.sin(th) * b.x * r, q.y + Math.sin(th) * b.y * r, q.z + Math.cos(th) * r); uv.push(k / N, u);}
	}
	for (let j = 0; j < S; j++) for (let k = 0; k < N; k++) {const a = j * (N + 1) + k, b2 = a + N + 1; idx.push(a, b2, a + 1, a + 1, b2, b2 + 1);}
	const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
});
const matNuit2 = cache(() => new THREE.MeshStandardMaterial({color: "#ece9e0", roughness: 1}));
const geoPompon = cache(() => new THREE.IcosahedronGeometry(1, 2));
const geoRevNuit = cache(() => new THREE.CylinderGeometry(0.73, 0.74, 0.13, 28, 1, true));
/** @brique persos — bonnet de nuit tricoté : calotte serrée au-dessus des sourcils, long cône mou à côtes qui monte puis retombe sur le côté jusqu'à l'épaule, revers fin clair, pompon au bout ; `bas` = hauteur du revers (0,22), `cote` ±1 (côté où retombe la pointe), `c` couleur ; à poser en `extraTete` (`three/persos/PiecesTete.tsx`) ; la tête dessous doit être chauve ou à cheveux très courts */
export const BonnetNuit: React.FC<{bas?: number; cote?: 1 | -1; c?: string}> = ({bas = 0.22, cote = 1, c = "#7c8db8"}) => (
	<group position={[0, bas, -0.03]} rotation={[rad(-4), 0, 0]} scale={[cote, 1, 1]}>
		<mesh geometry={geoNuit()} material={matTricot(c)} castShadow receiveShadow />
		<mesh geometry={geoRevNuit()} material={matNuit2()} position={[0, 0.03, 0]} castShadow receiveShadow />
		<mesh geometry={geoPompon()} material={matNuit2()} position={[1.4, -0.26, 0]} scale={0.17} castShadow />
	</group>
);

// ---------------------------------------------------------------- bonnet tricoté à revers côtelé
const geoDome = cache(() => new THREE.SphereGeometry(1, 30, 14, 0, Math.PI * 2, 0, Math.PI / 2));
const geoRevers = cache(() => new THREE.CylinderGeometry(1, 1.03, 1, 30, 1, true));
/** @brique persos — bonnet tricoté ajusté à côtes verticales peintes et revers côtelé, posé en arrière sur la tête (la frange dépasse devant) ; `bas` = hauteur du bord du revers (0,36), `r` = rayon (0,7), `recul` = inclinaison en arrière (°), `c` calotte, `revers` ; à poser en `extraTete` (`three/persos/PiecesTete.tsx`) */
export const BonnetTricot: React.FC<{bas?: number; r?: number; c?: string; revers?: string; recul?: number}> = ({bas = 0.36, r = 0.7, c = "#cfd2d8", revers = "#bfc3ca", recul = 14}) => (
	<group position={[0, bas, -0.1]} rotation={[rad(-recul), 0, 0]}>
		<mesh geometry={geoDome()} material={matTricot(c)} position={[0, 0.1, 0]} scale={[r, 0.62, r * 1.06]} castShadow receiveShadow />
		<mesh geometry={geoRevers()} material={matTricot(revers)} position={[0, 0.1, 0]} scale={[r * 1.0, 0.22, r * 1.06]} castShadow receiveShadow />
	</group>
);

// ---------------------------------------------------------------- casquette
const geoCasq = cache(() => new THREE.SphereGeometry(1, 26, 12, 0, Math.PI * 2, 0, Math.PI / 2));
const geoVisiere = cache(() => {const g = new THREE.CircleGeometry(1, 20, Math.PI, Math.PI); g.rotateX(-Math.PI / 2); return g;});
/** @brique persos — casquette ronde à visière courte (calotte, bandeau, visière vers l'avant) ; `c` couleur ; à poser en `extraTete` */
export const Casquette: React.FC<{c?: string; bas?: number}> = ({c = "#5a4a3a", bas = 0.3}) => (
	<group position={[0, bas, -0.04]} rotation={[rad(-6), 0, 0]}>
		<mesh geometry={geoCasq()} material={mr(c)} position={[0, 0, 0]} scale={[0.69, 0.5, 0.7]} castShadow receiveShadow />
		<mesh geometry={geoVisiere()} material={mr(c)} position={[0, 0.0, 0.48]} scale={[0.5, 1, 0.42]} rotation={[rad(8), 0, 0]} castShadow />
	</group>
);
