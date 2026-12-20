// Objets propres à « La deuxième vie » partie 1 (a28, 17/12/2026) : dessin au charbon sur la joue de Kael, pointe de lame qui
// traverse la poitrine (ouverture), boule de feu de Varen, trajectoire « souvenir » bleutée que Kael voit avant chaque coup,
// couronne qui roule (insert), poignée de lames. Repère de la tête (`extraTete`) : centre de la tête, yeux y +0,17, bouche −0,36,
// face avant à z ≈ 0,6 ; repère du buste (`extraBuste`) : poitrine à y ≈ 1,15, face avant à z ≈ 0,55.
import React, {useMemo} from "react";
import * as THREE from "three";
import type {V3} from "./Decor4";
import {ADDITIF, Halo, Point} from "./Archi4";
import {matLumi, matUni} from "./Mat4";
import {CouronneRoyale} from "./AccessoiresDeuxiemeVie";

// ---------------------------------------------------------------- dessin au charbon sur la joue gauche de Kael
const toile = (w: number, h: number, f: (g: CanvasRenderingContext2D) => void) => {
	const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d")!);
	const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
};
/** Trait de charbon : épais, un peu irrégulier, grains sombres sur les bords. */
const charbon = (g: CanvasRenderingContext2D, pts: [number, number][], l = 20) => {
	g.lineCap = "round"; g.lineJoin = "round";
	for (const [w, a, j] of [[l, 0.95, 0], [l * 1.25, 0.28, 3], [l * 0.55, 1, -2]] as [number, number, number][]) {
		g.strokeStyle = `rgba(14,12,14,${a})`; g.lineWidth = w; g.beginPath();
		pts.forEach(([x, y], i) => (i ? g.lineTo(x + j, y + j * 0.6) : g.moveTo(x + j, y + j * 0.6))); g.stroke();
	}
	for (let i = 0; i < 90; i++) {const [x, y] = pts[Math.floor(Math.random() * 7919) % pts.length]; g.fillStyle = "rgba(14,12,14,0.5)"; g.fillRect(x + (Math.sin(i * 12.9) * 0.5) * l * 1.3, y + (Math.cos(i * 7.7) * 0.5) * l * 1.3, 3, 3);}
};
/** Petit dessin au charbon posé sur la joue gauche de Kael (x +, côté de son œil gauche) : `couronne` (3 pointes) ou `epee`
 *  (le souvenir de la première vie). Un patch de cylindre à la surface de la tête (rayon 0,6), au-dessous de l'œil, loin de la bouche. */
export const Charbon: React.FC<{forme?: "couronne" | "epee"; az?: number; y?: number; k?: number}> = ({forme = "couronne", az = 0.7, y = -0.27, k = 1}) => {
	const map = useMemo(() => toile(256, 320, (g) => {
		g.clearRect(0, 0, 256, 320);
		if (forme === "couronne") {
			charbon(g, [[46, 250], [46, 120], [88, 175], [128, 60], [168, 175], [210, 120], [210, 250], [46, 250]], 17);
		} else {
			charbon(g, [[128, 40], [128, 250]], 20); charbon(g, [[70, 205], [186, 205]], 18); charbon(g, [[128, 250], [128, 292]], 22);
		}
	}), [forme]);
	const w = 0.42, h = 0.3;
	return (
		<mesh position={[0, y, 0]} renderOrder={5}>
			<cylinderGeometry args={[0.612, 0.612, h, 14, 1, true, az - w / 0.612 / 2, w / 0.612]} />
			<meshStandardMaterial map={map} transparent opacity={Math.min(1, k)} roughness={0.95} depthWrite={false} polygonOffset polygonOffsetFactor={-2} />
		</mesh>
	);
};

// ---------------------------------------------------------------- pointe de lame qui sort de la poitrine (ouverture)
/** Pointe d'épée dorée qui traverse la poitrine (dans le repère du buste), sans sang : reflet doré, éclat blanc au bout.
 *  `k` 0…1 = la lame sort. */
export const LamePointe: React.FC<{k?: number; p?: V3}> = ({k = 1, p = [0.05, 1.12, 0.5]}) => {
	const lame = matUni("#f0cf70", 0.2, 0.9), or = matUni("#d6aa3e", 0.3, 0.8);
	const L = 2.1 * Math.min(1, Math.max(0, k));
	if (k <= 0.001) return null;
	return (
		<group position={p}>
			<mesh position={[0, 0, L / 2]} rotation={[Math.PI / 2, 0, Math.PI / 4]} scale={[1, 1, 0.3]} castShadow material={lame}>
				<coneGeometry args={[0.3, L, 4]} />
			</mesh>
			{/* gouttière brillante au milieu de la lame */}
			<mesh position={[0, 0, L * 0.45]} scale={[0.05, 0.02, L * 0.9]} material={or}><boxGeometry args={[1, 1, 1]} /></mesh>
			{/* éclat blanc à la pointe */}
			<group position={[0, 0, L]}>
				<mesh material={matLumi("#ffffff", 2.2)}><sphereGeometry args={[0.07, 10, 8]} /></mesh>
				<Halo p={[0, 0, 0.05]} c="#fff0c0" s={1.5 * k} o={0.55} />
			</group>
		</group>
	);
};

// ---------------------------------------------------------------- boule de feu de Varen
/** Boule de feu : cœur jaune, manteau orange, queue de braises derrière (`dir` = direction du vol), petite lumière loin des visages. */
export const BouleFeu: React.FC<{p: V3; dir?: V3; s?: number; t: number; k?: number; lumiere?: number}> = ({p, dir = [0, 0, -1], s = 1, t, k = 1, lumiere = 70}) => {
	const d = useMemo(() => new THREE.Vector3(...dir).normalize(), [dir[0], dir[1], dir[2]]);
	if (k <= 0.001) return null;
	const f = 1 + 0.07 * Math.sin(t * 31) + 0.04 * Math.sin(t * 17.3);
	return (
		<group position={p} scale={k}>
			<mesh material={matLumi("#ff8a1e", 1.5)} scale={s * 0.5 * f}><icosahedronGeometry args={[1, 1]} /></mesh>
			<mesh material={matLumi("#ffd24a", 1.9)} scale={s * 0.33}><icosahedronGeometry args={[1, 1]} /></mesh>
			<mesh material={matLumi("#fff4c8", 2.2)} scale={s * 0.17}><icosahedronGeometry args={[1, 0]} /></mesh>
			{Array.from({length: 9}, (_, i) => {
				const u = (i + 1) / 9, q = d.clone().multiplyScalar(-u * s * 2.6);
				return <mesh key={i} position={[q.x, q.y + 0.04 * Math.sin(t * 20 + i * 2), q.z]} scale={s * 0.46 * (1 - u * 0.8)} material={matLumi(i < 3 ? "#ff9a2a" : "#e2481a", 1.3 - u * 0.4)}><icosahedronGeometry args={[1, 0]} /></mesh>;
			})}
			<Halo p={[0, 0, 0]} c="#ff9a3a" s={s * 2.6} o={0.4} />
			<Point p={[0, 0, 0]} c="#ff9a4a" i={lumiere * s} portee={18} />
		</group>
	);
};

// ---------------------------------------------------------------- trajectoire « souvenir » (ce que Kael voit avant le coup)
const BLEU_SOUVENIR = "#8ab4ff";
/** Fantôme translucide d'une boule de feu et sa ligne de trajectoire : de `a` à `b` ; `u` 0…1 = avancement du fantôme,
 *  `k` = visibilité. Toujours la même teinte, additif, faible. */
export const TrajSouvenir: React.FC<{a: V3; b: V3; u: number; k?: number; s?: number; arc?: number}> = ({a, b, u, k = 1, s = 1, arc = 0}) => {
	if (k <= 0.001) return null;
	const pt = (q: number): V3 => [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q + arc * Math.sin(Math.PI * q), a[2] + (b[2] - a[2]) * q];
	const mat = (o: number) => <meshBasicMaterial color={BLEU_SOUVENIR} transparent opacity={o * k} depthWrite={false} toneMapped={false} fog={false} {...ADDITIF} />;
	const c = pt(Math.min(1, Math.max(0, u)));
	return (
		<group>
			{Array.from({length: 16}, (_, i) => {const q = pt((i + 0.5) / 16); return <mesh key={i} position={q} scale={0.2 * s}><sphereGeometry args={[1, 6, 5]} />{mat(0.55)}</mesh>;})}
			<mesh position={c} scale={0.5 * s}><icosahedronGeometry args={[1, 1]} />{mat(0.6)}</mesh>
			<mesh position={c} scale={0.8 * s}><icosahedronGeometry args={[1, 1]} />{mat(0.22)}</mesh>
		</group>
	);
};

// ---------------------------------------------------------------- couronne qui roule (insert)
/** Couronne posée au sol qui roule sur une marche puis retombe à plat (`u` = secondes depuis le lâcher). */
export const CouronneRoule: React.FC<{p: V3; u: number}> = ({p, u}) => {
	const x = p[0] + 1.6 * Math.min(u, 1.2), roule = Math.min(u, 1.2) * 7, y = p[1] + (u < 1.2 ? 0.3 * Math.abs(Math.sin(u * 7)) : 0);
	return <group position={[x, y, p[2] + 0.8 * Math.min(u, 1.2)]} rotation={[0.2, 0, roule * 0.12]} scale={1.25}><CouronneRoyale incline={0} /></group>;
};
