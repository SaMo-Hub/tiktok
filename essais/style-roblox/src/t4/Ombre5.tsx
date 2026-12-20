// Ombres (a22 v5, 16/12/2026) : l'ombre de Milo (pouvoir rare et craint, jamais utilisé volontairement : un indice) et les ombres
// chinoises de sa mère (petit pouvoir d'ombre : il lui faut une bougie). Même langage pour les deux : silhouette pleine, bleu-noir
// mat, bord net à peine adouci.
// - `OmbrePlate` : un personnage en silhouette couché à plat sur le sol (face contre le sol : ses yeux blancs ne se voient pas),
//   pieds en `p` (posée 0,12 au-dessus : au-dessus des tapis), qui s'étend dans la direction `dir` (degrés, 0 = +z), étirée de `long`. Sa pose (`a`) reste libre : une tête qui
//   pivote dans le plan du sol (`cou[2]`) se lit dans la silhouette.
// - `OmbreChinoise` : oiseau (ou loup) peint en Canvas2D sur un plan posé sur un mur ; sa place et sa taille viennent de la vraie
//   projection depuis la flamme de la bougie à travers les mains (`projeter`).
import React, {useMemo} from "react";
import * as THREE from "three";
import type {V3} from "./Decor4";
import {Angles4, Perso4, Tenue4} from "./Perso4";

const rad = THREE.MathUtils.degToRad;

export const OmbrePlate: React.FC<{tenue: Tenue4; p: V3; dir: number; long?: number; large?: number; a?: Angles4; t: number; nom?: string}> = ({tenue, p, dir, long = 1, large = 1, a, t, nom = "ombre"}) => (
	<group position={[p[0], p[1] + 0.12, p[2]]} rotation={[0, rad(dir), 0]}>
		<group scale={[large, 0.012, long]}>
			<group rotation={[Math.PI / 2, 0, 0]}>
				<Perso4 nom={nom} {...tenue} silhouette pos={[0, 0, 0]} lacet={0} t={t} ampl={0} a={a} ouverts />
			</group>
		</group>
	</group>
);

/** Projette `h` (point entre la source et la surface) depuis la source `f` sur le plan z = `zMur` (mur face à +z ou −z) :
 * renvoie le point d'impact et le grossissement (distance source → mur / source → mains). */
export const projeter = (f: V3, h: V3, zMur: number): {p: V3; s: number} => {
	const s = (zMur - f[2]) / (h[2] - f[2]);
	return {p: [f[0] + s * (h[0] - f[0]), f[1] + s * (h[1] - f[1]), zMur], s};
};

// ---------------------------------------------------------------- dessin des ombres chinoises (repère : unité = largeur de l'oiseau / 2)
type Ctx2 = CanvasRenderingContext2D;
const poly = (c: Ctx2, pts: [number, number][]) => {c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill();};
/** Oiseau qui bat des ailes (`ph` en radians) : corps, tête et bec (le pouce), queue en éventail, deux ailes « doigts » (la main). */
const oiseau = (c: Ctx2, ph: number) => {
	const a = Math.sin(ph), b = Math.sin(ph - 0.5);
	c.beginPath(); c.ellipse(0, 0, 0.36, 0.13, -0.12, 0, Math.PI * 2); c.fill();
	c.beginPath(); c.arc(0.38, 0.1, 0.11, 0, Math.PI * 2); c.fill();
	poly(c, [[0.45, 0.15], [0.66, 0.07], [0.46, 0.04]]);
	poly(c, [[-0.28, 0.05], [-0.74, 0.18], [-0.66, 0.01], [-0.74, -0.15], [-0.28, -0.07]]);
	// ailes : racine sur le dos, trois « doigts » au bout ; l'aile du fond suit avec un temps de retard
	const aile = (k: number, dx: number) => {
		const ty = 0.66 * k, tx = -0.08 + dx - 0.1 * Math.abs(k);
		poly(c, [[-0.16 + dx, 0.04], [tx - 0.16, ty * 0.92], [tx - 0.08, ty * 0.78], [tx, ty], [tx + 0.07, ty * 0.84], [tx + 0.16, ty * 0.95], [tx + 0.2, ty * 0.72], [0.18 + dx, 0.05]]);
	};
	c.globalAlpha = 0.92; aile(b, -0.06); c.globalAlpha = 1; aile(a, 0.02);
};
/** Loup (gueule qui s'ouvre avec `ph`) : tête, oreille, museau, mâchoire du bas. */
const loup = (c: Ctx2, ph: number) => {
	const o = 0.1 + 0.12 * Math.max(0, Math.sin(ph));
	poly(c, [[-0.6, -0.3], [-0.55, 0.2], [-0.25, 0.3], [-0.12, 0.62], [0.0, 0.32], [0.62, 0.12], [0.66, 0.02], [0.1, -0.02], [-0.2, -0.3]]);
	c.save(); c.translate(0.05, -0.04); c.rotate(-o); poly(c, [[0, 0], [0.55, 0.0], [0.5, -0.08], [0, -0.16]]); c.restore();
};
export type FormeOmbre = "oiseau" | "loup";

/** Ombre chinoise sur un mur (plan face à +z, posé en `p`) : `taille` = demi-largeur (unités), `ph` = phase du battement,
 * `flou` (px sur 512) = pénombre, `o` = densité. Peinte à chaque image dans un canevas 512 × 512. */
export const OmbreChinoise: React.FC<{p: V3; taille: number; ph: number; forme?: FormeOmbre; flou?: number; o?: number; ry?: number; roule?: number; c?: string}> = ({p, taille, ph, forme = "oiseau", flou = 3, o = 0.86, ry = 0, roule = 0, c = "#0b0812"}) => {
	const {cv, tex, mat} = useMemo(() => {
		const cv = document.createElement("canvas"); cv.width = cv.height = 512;
		const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
		const mat = new THREE.MeshBasicMaterial({color: "#ffffff", map: tex, transparent: true, depthWrite: false, toneMapped: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4});
		return {cv, tex, mat};
	}, []);
	const g = cv.getContext("2d")!;
	g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 512, 512);
	g.filter = flou > 0 ? `blur(${flou}px)` : "none";
	g.fillStyle = c;
	g.setTransform(220, 0, 0, -220, 256, 256);
	(forme === "loup" ? loup : oiseau)(g, ph);
	g.filter = "none";
	tex.needsUpdate = true; mat.opacity = o;
	return <mesh position={p} rotation={[0, ry, roule]} material={mat} scale={[taille * 2 * 1.16, taille * 2 * 1.16, 1]} renderOrder={3}><planeGeometry args={[1, 1]} /></mesh>;
};
