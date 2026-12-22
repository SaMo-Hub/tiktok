// Salle de classe générique (kit cubique t4) : parquet, murs crème, plinthes, tableau noir à rebord de craie, grande fenêtre à croisillons
// sur le mur du fond, étagère de livres. Aucune dépendance à un fichier de chaîne : three + react seulement. Unités du monde t4 (un personnage fait ~5 de haut).
// Repère de la salle : origine au centre du sol, le tableau est sur le mur nord (z = -d/2), la fenêtre sur le mur sud (z = +d/2) ; les élèves
// regardent vers -z (voir `Pupitre` de `three/objets/Ecole.tsx`). Pas de plafond ni de toit : le décor ne projette aucune ombre.
import React, {useMemo} from "react";
import * as THREE from "three";

const cacheTex = new Map<string, THREE.CanvasTexture>();
const toile = (cle: string, w: number, h: number, dessin: (g: CanvasRenderingContext2D) => void, rep?: [number, number]) => {
	let t = cacheTex.get(cle);
	if (!t) {const c = document.createElement("canvas"); c.width = w; c.height = h; dessin(c.getContext("2d")!); t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) {t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]);} cacheTex.set(cle, t);}
	return t;
};
const alea = (graine: number) => {
	let a = graine >>> 0;
	return () => {a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296;};
};
const texParquet = () => toile("parquet-classe", 512, 512, (g) => {
	const r = alea(41);
	for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) {
		const x = j * 128 + ((i % 2) * 64 - 64), y = i * 64, c = 150 + Math.floor(r() * 30);
		g.fillStyle = `rgb(${c + 26},${c - 8},${c - 56})`; g.fillRect(x, y, 128, 64);
		for (let k = 0; k < 30; k++) {g.fillStyle = `rgba(${r() < 0.5 ? "90,50,18" : "230,190,130"},${0.05 + r() * 0.08})`; g.fillRect(x + r() * 128, y + r() * 64, 14 + r() * 44, 1 + r() * 2);}
		g.strokeStyle = "rgba(60,30,10,0.55)"; g.lineWidth = 2; g.strokeRect(x, y, 128, 64);
	}
}, [6, 6]);
const texMur = () => toile("mur-classe", 256, 256, (g) => {
	const r = alea(7); g.fillStyle = "#efe2c2"; g.fillRect(0, 0, 256, 256);
	for (let i = 0; i < 700; i++) {g.fillStyle = `rgba(${r() < 0.5 ? "200,176,130" : "255,248,228"},${0.05 + r() * 0.07})`; g.fillRect(r() * 256, r() * 256, 2 + r() * 6, 2 + r() * 5);}
}, [4, 2]);
const texTableau = () => toile("tableau-classe", 1024, 512, (g) => {
	const r = alea(13); g.fillStyle = "#26382f"; g.fillRect(0, 0, 1024, 512);
	// vieille craie effacée : brumes claires, quelques traits, rien de lisible
	for (let i = 0; i < 40; i++) {g.fillStyle = `rgba(230,236,228,${0.012 + r() * 0.025})`; g.beginPath(); g.ellipse(r() * 1024, r() * 512, 50 + r() * 140, 14 + r() * 40, r() * 3, 0, 7); g.fill();}
	g.strokeStyle = "rgba(240,244,236,0.5)"; g.lineWidth = 5; g.lineCap = "round";
	g.beginPath(); g.moveTo(90, 120); g.lineTo(280, 116); g.moveTo(90, 190); g.lineTo(210, 188); g.moveTo(640, 380); g.lineTo(840, 372); g.stroke();
});
const std = (color: string, roughness = 0.8, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({color, roughness, ...o});

/** @brique decors — salle de classe : sol de parquet, murs crème et plinthes, tableau noir (mur -z, rebord de craie), grande fenêtre à croisillons (mur +z, ouverture vide : on voit dehors), étagère de livres ; `w` (x) × `d` (z) × `h` (hauteur) = 24 × 20 × 12 ; `fenetre` = {larg, bas, haut} de l'ouverture (11, 2.6, 9.4) ; centre du sol à l'origine ; sans plafond, aucune ombre portée */
export const SalleClasse: React.FC<{w?: number; d?: number; h?: number; fenetre?: {larg: number; bas: number; haut: number}; tableau?: boolean}> = ({w = 24, d = 20, h = 12, fenetre = {larg: 11, bas: 2.6, haut: 9.4}, tableau = true}) => {
	const M = useMemo(() => ({
		sol: new THREE.MeshStandardMaterial({map: texParquet(), roughness: 0.55}),
		mur: new THREE.MeshStandardMaterial({map: texMur(), roughness: 0.95, side: THREE.DoubleSide}),
		plinthe: std("#7a5230", 0.7), bois: std("#8a5e36", 0.65), cadre: std("#f4eee0", 0.6),
		tab: new THREE.MeshStandardMaterial({map: texTableau(), roughness: 0.85}),
		craie: std("#f4f2ea", 0.9), eponge: std("#d8b84a", 0.9),
	}), []);
	const f = fenetre, lx = (w - f.larg) / 2, ev = 0.4;
	const livres = ["#7a1e2a", "#1e3a6a", "#2a5a32", "#6a4a1e", "#b88a2a", "#3a2a5a"];
	return <group>
		<mesh material={M.sol} position={[0, -0.05, 0]} receiveShadow><boxGeometry args={[w, 0.1, d]} /></mesh>
		{/* murs : ouest, est, nord (tableau) ; sud percé de la fenêtre */}
		<mesh material={M.mur} position={[-w / 2 - 0.2, h / 2, 0]}><boxGeometry args={[0.4, h, d + 0.8]} /></mesh>
		<mesh material={M.mur} position={[w / 2 + 0.2, h / 2, 0]}><boxGeometry args={[0.4, h, d + 0.8]} /></mesh>
		<mesh material={M.mur} position={[0, h / 2, -d / 2 - 0.2]}><boxGeometry args={[w, h, 0.4]} /></mesh>
		<group position={[0, 0, d / 2 + 0.2]}>
			<mesh material={M.mur} position={[-(f.larg / 2 + lx / 2), h / 2, 0]}><boxGeometry args={[lx, h, 0.4]} /></mesh>
			<mesh material={M.mur} position={[f.larg / 2 + lx / 2, h / 2, 0]}><boxGeometry args={[lx, h, 0.4]} /></mesh>
			<mesh material={M.mur} position={[0, f.bas / 2, 0]}><boxGeometry args={[f.larg, f.bas, 0.4]} /></mesh>
			<mesh material={M.mur} position={[0, (h + f.haut) / 2, 0]}><boxGeometry args={[f.larg, h - f.haut, 0.4]} /></mesh>
			{/* cadre, croisillons et appui de fenêtre */}
			{[-1, 1].map((s) => <mesh key={s} material={M.cadre} position={[s * (f.larg / 2 - ev / 2), (f.bas + f.haut) / 2, -0.12]}><boxGeometry args={[ev, f.haut - f.bas, 0.3]} /></mesh>)}
			{[f.bas + ev / 2, f.haut - ev / 2].map((y) => <mesh key={y} material={M.cadre} position={[0, y, -0.12]}><boxGeometry args={[f.larg, ev, 0.3]} /></mesh>)}
			{[-1, 0, 1].map((s) => <mesh key={"c" + s} material={M.cadre} position={[s * f.larg * 0.25 + (s === 0 ? 0 : 0), (f.bas + f.haut) / 2, -0.12]}><boxGeometry args={[0.22, f.haut - f.bas, 0.2]} /></mesh>)}
			<mesh material={M.cadre} position={[0, (f.bas + f.haut) / 2, -0.12]}><boxGeometry args={[f.larg, 0.2, 0.2]} /></mesh>
			<mesh material={M.cadre} position={[0, f.bas - 0.05, -0.5]}><boxGeometry args={[f.larg + 0.8, 0.22, 0.9]} /></mesh>
		</group>
		{/* plinthes */}
		<mesh material={M.plinthe} position={[0, 0.3, -d / 2 + 0.06]}><boxGeometry args={[w, 0.6, 0.12]} /></mesh>
		<mesh material={M.plinthe} position={[-w / 2 + 0.06, 0.3, 0]}><boxGeometry args={[0.12, 0.6, d]} /></mesh>
		<mesh material={M.plinthe} position={[w / 2 - 0.06, 0.3, 0]}><boxGeometry args={[0.12, 0.6, d]} /></mesh>
		{/* tableau noir */}
		{tableau && <group position={[0, 0, -d / 2]}>
			<mesh material={M.bois} position={[0, 5.4, 0.1]}><boxGeometry args={[11.2, 4.4, 0.2]} /></mesh>
			<mesh material={M.tab} position={[0, 5.4, 0.22]}><boxGeometry args={[10.6, 3.8, 0.06]} /></mesh>
			<mesh material={M.bois} position={[0, 3.12, 0.4]}><boxGeometry args={[10.8, 0.22, 0.5]} /></mesh>
			{[-3.4, -2.9, 2.6].map((x, i) => <mesh key={i} material={M.craie} position={[x, 3.28, 0.5]} rotation={[0, i * 0.5, 0]}><cylinderGeometry args={[0.05, 0.05, 0.42 - i * 0.06, 6]} /></mesh>)}
			<mesh material={M.eponge} position={[4.2, 3.34, 0.5]}><boxGeometry args={[0.9, 0.3, 0.4]} /></mesh>
		</group>}
		{/* étagère de livres contre le mur ouest */}
		<group position={[-w / 2 + 0.6, 0, -3]}>
			<mesh material={M.bois} position={[0, 2.6, 0]}><boxGeometry args={[1.0, 5.2, 7]} /></mesh>
			{[0, 1, 2].map((r) => <group key={r} position={[0.46, 1.2 + r * 1.5, 0]}>{Array.from({length: 12}, (_, i) => <mesh key={i} material={std(livres[(i * 5 + r * 3) % 6], 0.7)} position={[0, 0.4 * ((i % 3) * 0.1), -3 + i * 0.5]}><boxGeometry args={[0.55, 0.9 + (i % 4) * 0.1, 0.38]} /></mesh>)}</group>)}
		</group>
	</group>;
};
