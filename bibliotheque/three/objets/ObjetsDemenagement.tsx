// Objets génériques de déménagement (kit cubique t4) : carton de déménagement, rouleau de scotch.
// Aucune dépendance à un fichier de chaîne : three + react seulement. Unités du monde t4 (un personnage fait ~5 de haut).
import React, {useMemo} from "react";
import * as THREE from "three";

const rad = THREE.MathUtils.degToRad;
const alea = (graine: number) => {
	let a = graine >>> 0;
	return () => {a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296;};
};
const cacheTex = new Map<string, THREE.CanvasTexture>();
const toile = (cle: string, w: number, h: number, dessin: (g: CanvasRenderingContext2D) => void) => {
	let t = cacheTex.get(cle);
	if (!t) {const c = document.createElement("canvas"); c.width = w; c.height = h; dessin(c.getContext("2d")!); t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; cacheTex.set(cle, t);}
	return t;
};
/** Kraft ondulé : fond brun clair, stries verticales du carton, grain, quelques taches de frottement (jamais d'ombre peinte). */
const texKraft = (graine: number) => toile(`kraft${graine}`, 256, 256, (g) => {
	const r = alea(graine * 31 + 5);
	g.fillStyle = "#c39a62"; g.fillRect(0, 0, 256, 256);
	for (let x = 0; x < 256; x += 4) {g.fillStyle = `rgba(${r() < 0.5 ? "120,80,34" : "238,206,150"},${0.07 + r() * 0.07})`; g.fillRect(x, 0, 2, 256);}
	for (let i = 0; i < 900; i++) {g.fillStyle = `rgba(${r() < 0.5 ? "96,62,26" : "240,214,166"},${0.05 + r() * 0.08})`; g.fillRect(r() * 256, r() * 256, 1 + r() * 4, 1 + r() * 3);}
});
const texEtiquette = (graine: number) => toile(`etiq${graine}`, 128, 96, (g) => {
	const r = alea(graine * 7 + 1);
	g.fillStyle = "#f4eee0"; g.fillRect(0, 0, 128, 96); g.strokeStyle = "#a89c80"; g.lineWidth = 4; g.strokeRect(2, 2, 124, 92);
	g.fillStyle = "#c8342a"; g.fillRect(14, 14, 54 + r() * 30, 12);
	g.fillStyle = "rgba(40,40,60,0.7)"; for (let y = 38; y < 84; y += 14) g.fillRect(14, y, 40 + r() * 70, 5);
});

/** @brique objets — carton de déménagement en kraft (rabats du dessus entrouverts, bande de scotch en croix, étiquette, poignées) ; base à y = 0, `w` × `h` × `d` (1,8 × 1,5 × 1,4) ; `ouvert` 0…1 = rabats relevés ; `graine` varie kraft et étiquette */
export const CartonDemenagement: React.FC<{w?: number; h?: number; d?: number; ouvert?: number; graine?: number}> = ({w = 1.8, h = 1.5, d = 1.4, ouvert = 0.25, graine = 0}) => {
	const M = useMemo(() => ({
		k: new THREE.MeshStandardMaterial({map: texKraft(graine % 3), roughness: 0.92}),
		kInt: new THREE.MeshStandardMaterial({color: "#a07a48", roughness: 0.95, side: THREE.DoubleSide}),
		sc: new THREE.MeshStandardMaterial({color: "#dcc07a", roughness: 0.25, metalness: 0.1}),
		et: new THREE.MeshStandardMaterial({map: texEtiquette(graine % 4), roughness: 0.8}),
		noir: new THREE.MeshStandardMaterial({color: "#2a1c10", roughness: 1}),
	}), [graine]);
	const o = ouvert, ep = 0.05;
	return <group>
		<mesh material={M.k} position={[0, h / 2, 0]} castShadow receiveShadow><boxGeometry args={[w, h, d]} /></mesh>
		{/* rabats : deux grands (sur la largeur) et deux petits, charnière au bord haut */}
		{[-1, 1].map((s) => <group key={"g" + s} position={[s * w / 2, h, 0]} rotation={[0, 0, -s * rad(18 + 62 * o)]}>
			<mesh material={M.kInt} position={[-s * w * 0.25, ep / 2, 0]} castShadow><boxGeometry args={[w * 0.5, ep, d * 0.98]} /></mesh></group>)}
		{[-1, 1].map((s) => <group key={"p" + s} position={[0, h, s * d / 2]} rotation={[s * rad(8 + 70 * o), 0, 0]}>
			<mesh material={M.kInt} position={[0, ep / 2, -s * d * 0.25]} castShadow><boxGeometry args={[w * 0.96, ep, d * 0.5]} /></mesh></group>)}
		{/* scotch : bande sur la jointure des grands rabats, qui descend sur les deux faces avant et arrière */}
		<mesh material={M.sc} position={[0, h + 0.018, 0]}><boxGeometry args={[0.34, 0.02, d + 0.03]} /></mesh>
		{[-1, 1].map((s) => <mesh key={"sc" + s} material={M.sc} position={[0, h * 0.82, s * (d / 2 + 0.012)]}><boxGeometry args={[0.34, h * 0.36, 0.02]} /></mesh>)}
		{/* étiquette et poignées sur la face avant (+z) et sur le côté */}
		<mesh material={M.et} position={[w * 0.27, h * 0.45, d / 2 + 0.012]}><boxGeometry args={[w * 0.3, h * 0.26, 0.02]} /></mesh>
		{[-1, 1].map((s) => <mesh key={"po" + s} material={M.noir} position={[s * w / 2 + s * 0.006, h * 0.62, 0]}><boxGeometry args={[0.02, 0.1, d * 0.34]} /></mesh>)}
	</group>;
};

/** @brique objets — rouleau de scotch (anneau de ruban brun clair brillant, noyau de carton, languette libre) ; posé sur la tranche, centre à l'origine, axe le long de z, rayon extérieur `r` (0,34) ; `deroule` 0…1 = longueur de ruban qui pend, vers -y (longueur `long`) */
export const RouleauScotch: React.FC<{r?: number; deroule?: number; long?: number}> = ({r = 0.34, deroule = 0, long = 1.6}) => {
	const M = useMemo(() => ({
		sc: new THREE.MeshStandardMaterial({color: "#d8b866", roughness: 0.2, metalness: 0.15}),
		noyau: new THREE.MeshStandardMaterial({color: "#b08a52", roughness: 0.9}),
		bande: new THREE.MeshStandardMaterial({color: "#e6cc86", roughness: 0.25, metalness: 0.1, transparent: true, opacity: 0.85, side: THREE.DoubleSide}),
	}), []);
	const l = long * deroule;
	return <group>
		<mesh material={M.sc} castShadow><torusGeometry args={[r * 0.72, r * 0.28, 8, 24]} /></mesh>
		<mesh material={M.noyau}><torusGeometry args={[r * 0.42, r * 0.06, 6, 20]} /></mesh>
		{l > 0.02 && <mesh material={M.bande} position={[0, -r * 0.99 - l / 2, 0]}><boxGeometry args={[0.012, l, r * 0.62]} /></mesh>}
	</group>;
};
