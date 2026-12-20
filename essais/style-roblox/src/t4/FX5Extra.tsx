// Effets complémentaires dans le style FX5 (« La flamme blanche », a22, 16/12/2026) : ce que FX5 n'a pas, dessiné avec les mêmes
// briques (`matFX` : 2-3 aplats, bruit qui défile, érosion à liseré ; `FaceCam`, `HaloFX`, `LumFX`). Chaque effet éclaire la scène.
//  - `FlammeCouleur` : petite flamme de couleur libre (cartes à langues face caméra) qui s'éteint en se rongeant ;
//  - `CercleFlammes5` : cercle de petites flammes rouge / bleu / vert / violet qui s'éteignent une à une ;
//  - `GrandOeil5` : grand œil de l'Orbe (amande lumineuse, iris à anneaux, pupille en fente) qui s'ouvre et pulse sur la voix.
import React, {useMemo} from "react";
import * as THREE from "three";
import {FaceCam, HaloFX, LumFX, matFX, regler} from "./FX5";
import type {V3} from "./Decor4";

const cl = THREE.MathUtils.clamp;
const PLAN = new THREE.PlaneGeometry(1, 1, 1, 1).translate(0, 0.5, 0);
const clair = (c: string, k: number) => "#" + new THREE.Color(c).lerp(new THREE.Color("#ffffff"), k).getHexString();

// ---------------------------------------------------------------- flamme de couleur
/** Petite flamme (≈ 1,8 de haut à s = 1) de la couleur `c` : trois cartes à langues (cœur blanc, teinte claire, teinte), face caméra.
 *  `eteint` 0…1 = érosion (0 = pleine, 1 = disparue) ; `nait` 0…1 = apparition. Pas de lumière propre (voir CercleFlammes5). */
export const FlammeCouleur: React.FC<{p: V3; c: string; t: number; s?: number; eteint?: number; nait?: number; graine?: number; emissif?: [number, number, number]}> = ({p, c, t, s = 1, eteint = 0, nait = 1, graine = 1, emissif}) => {
	const mats = useMemo(() => [0, 1, 2].map((i) => matFX({teintes: ["#ffffff", clair(c, 0.45), c], coord: "flamme", seuils: i === 2 ? [0.5, 0.82] : i === 1 ? [0.38, 0.72] : [0.28, 0.62],
		bruit: {echelle: [1.4, 1.1], force: 0.42}, defile: [0.05 * (i - 1), -1.4 - i * 0.2], versBord: 0.4, densite: 2.2 + i * 0.6, lisere: {c: clair(c, 0.7), l: 0.07},
		emissif: emissif ?? [2.4, 1.7, 1.25], graine: graine * 3 + i})), [c, graine, emissif?.join()]);
	if (eteint >= 0.999 || nait <= 0.001) return null;
	for (const m of mats) regler(m, {t: t + graine, erosion: eteint});
	const k = nait * (1 - eteint * 0.25);
	return (
		<FaceCam p={p}>
			{[[1, 1, 0], [0.82, 0.8, 1], [0.6, 0.58, 2]].map(([w, h, i]) => <mesh key={i} geometry={PLAN} material={mats[2 - i]} position={[0, 0, i * 0.02]} scale={[0.95 * w * s * k, 1.8 * h * s * k * (1 + Math.sin(t * 11 + graine) * 0.05), 1]} renderOrder={4 + i} />)}
		</FaceCam>
	);
};

// ---------------------------------------------------------------- cercle de flammes
const COUL_CERCLE = ["#ff4a1e", "#2a9aff", "#36d05a", "#a45cff"];
/** Petites flammes colorées (rouge, bleu, vert, violet) en cercle de rayon `r` autour de `centre`, qui apparaissent l'une après
 *  l'autre à partir de `apparition` (temps absolu) et s'éteignent une à une aux instants `eteintes[i]` (se rongent en 0,3 s).
 *  Quatre lumières, une par couleur, proportionnelles aux flammes vivantes. */
export const CercleFlammes5: React.FC<{centre: V3; r?: number; n?: number; t: number; eteintes?: number[]; y?: number; s?: number; apparition?: number}> = ({centre, r = 4.5, n = 12, t, eteintes = [], y = 1.2, s = 1, apparition = -99}) => {
	const vives = [0, 0, 0, 0];
	const fl = Array.from({length: n}, (_, i) => {
		const a = (i / n) * Math.PI * 2, c = i % 4, nait = cl((t - apparition - i * 0.05) / 0.2, 0, 1), te = eteintes[i] ?? 1e9, er = cl((t - te) / 0.3, 0, 1);
		vives[c] += nait * (1 - er);
		return {a, c, nait, er};
	});
	return (
		<group position={centre}>
			{fl.map((f, i) => <FlammeCouleur key={i} p={[Math.cos(f.a) * r, y + Math.sin(t * 2 + i) * 0.1, Math.sin(f.a) * r]} c={COUL_CERCLE[f.c]} t={t} s={s} nait={f.nait} eteint={f.er} graine={i + 1} />)}
			{fl.map((f, i) => f.nait * (1 - f.er) > 0.02 ? <HaloFX key={"h" + i} p={[Math.cos(f.a) * r, y + 0.8 * s, Math.sin(f.a) * r]} c={COUL_CERCLE[f.c]} s={2.4 * s} o={0.22 * f.nait * (1 - f.er)} /> : null)}
			{COUL_CERCLE.map((c, j) => {const a = ((j + 0.5) / 4) * Math.PI * 2; return <LumFX key={j} p={[Math.cos(a) * r * 0.75, y + 1.2, Math.sin(a) * r * 0.75]} c={c} i={14 * vives[j]} portee={18} />;})}
		</group>
	);
};

// ---------------------------------------------------------------- grand œil
const amande = (() => {
	const s = new THREE.Shape(); s.moveTo(-1, 0); s.quadraticCurveTo(0, 0.95, 1, 0); s.quadraticCurveTo(0, -0.75, -1, 0);
	const g = new THREE.ShapeGeometry(s, 24), p = g.getAttribute("position"), uv = g.getAttribute("uv") as THREE.BufferAttribute;
	for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + 1) / 2, (p.getY(i) + 0.75) / 1.7);
	return g;
})();
const DISQUE = new THREE.CircleGeometry(1, 48);
/** Grand œil lumineux qui regarde vers +z (l'Orbe) : amande rose à bord violet sombre, iris à trois anneaux, pupille en fente,
 *  reflet. `ouvre` 0…1 = paupière ; `pulse` (énergie de la voix) dilate l'iris et renforce la lueur et la lumière. */
export const GrandOeil5: React.FC<{p: V3; s?: number; ouvre?: number; t: number; pulse?: number; regard?: [number, number]}> = ({p, s = 6, ouvre = 1, t, pulse = 0, regard = [0, 0]}) => {
	const mA = useMemo(() => matFX({teintes: ["#ffe4ff", "#ff8ae6", "#6a1ac8"], coord: "rayon", seuils: [0.45, 0.82], bruit: {canal: 2, echelle: [2, 1], force: 0.12}, defile: [0.05, 0], emissif: [2.2, 1.6, 1.2], versBord: 0.5, lisere: {c: "#ffd0ff", l: 0.05}}), []);
	const mI = useMemo(() => matFX({teintes: ["#ffe8ff", "#d070ff", "#4a1090"], coord: "rayon", seuils: [0.38, 0.74], bruit: {canal: 1, echelle: [3, 3], force: 0.18}, defile: [0, 0.2], emissif: [2.6, 1.8, 1.2], versBord: 0.2}), []);
	const mN = useMemo(() => new THREE.MeshBasicMaterial({color: "#07020e"}), []), mR = useMemo(() => new THREE.MeshBasicMaterial({color: new THREE.Color(3, 3, 3), toneMapped: false}), []);
	if (ouvre <= 0.001) return null;
	regler(mA, {t}); regler(mI, {t, k: 1 + pulse * 0.4});
	const o = Math.max(0.03, ouvre), ir = 0.62 * (1 + pulse * 0.1);
	return (
		<group position={p} scale={s}>
			<HaloFX p={[0, 0, -0.3]} c="#b05aff" s={4.5} o={0.2 + pulse * 0.1} />
			<group scale={[1, o, 1]}>
				<mesh geometry={amande} material={mN} scale={[1.75, 1.32, 1]} position={[0, 0, -0.02]} />
				<mesh geometry={amande} material={mA} scale={[1.6, 1.2, 1]} />
				<group position={[regard[0] * 0.25, regard[1] * 0.12 + 0.04, 0.01]}>
					<mesh geometry={DISQUE} material={mI} scale={ir} />
					<mesh geometry={DISQUE} material={mN} scale={[0.08 + pulse * 0.03, 0.5, 1]} position={[0, 0, 0.01]} />
					<mesh geometry={DISQUE} material={mR} scale={0.08} position={[0.2, 0.22, 0.02]} />
				</group>
			</group>
			<LumFX p={[0, 0, 0.25]} c="#e07aff" i={(70 + pulse * 70) * o} portee={30} />
		</group>
	);
};
