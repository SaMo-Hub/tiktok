// Décors de « La lame rouge » (Anime Cube, a43-a48, 20/12/2026 ; bible : episodes/serie-lame-rouge.md). Ville fortifiée et son
// école de sabre, inspiration japonaise discrète mêlée au médiéval du kit : bois sombre, tuiles vernissées sombres, pierre claire,
// papier aux fenêtres. Une couleur dominante par plan, celle des lames (bleu, or, rouge) ; néon rouge la nuit.
//  - `CourLR`     : cour de l'école de sabre (dalles claires, galeries de bois sur trois côtés, bâtiment principal et estrade sous
//                   auvent, bannières aux deux sabres croisés, vieux pin, râteliers de sabres de bois, passage voûté à grille de fer,
//                   toits de la ville et remparts au-delà). Props : `nuit`, `rouge` (+ `rougeP`), `grille`, `marques`.
//  - `ForgeLR`    : forge du grand-père la nuit (braises vivantes, soufflet, enclume `dore`, bac de trempe, outils, râtelier de lames,
//                   établi aux pots d'or, porte sur la rue, fenêtre, trappe de cave). Props : `dore`, `porte`, `trappe`, `aube`,
//                   `bougie`, `souffle`, `rouge` (+ `rougeP`), `braises`.
//  - `ChambreLR`  : chambre de Yuna la nuit (lit bas, couverture, fenêtre de papier et lune, coffre, sabre de bois au mur).
//                   Props : `rouge` (+ `rougeP`), `lune`.
//  - `MaisonLR`   : souvenir de la nuit rouge (couloir de la maison des parents, porte entrouverte, ombre d'une lame rouge levée
//                   portée sur le mur). Props : `rouge`, `lame`, `ouvert`.
// Repères (coordonnées LOCALES de chaque lieu) dans `LR`, lumières `ECL_LR`, registre `LIEUX_LR` (ajouté à `LIEUX` de Decors4).
// Contrôle : composition `TestLameRouge` (entrée src/index-lame-rouge-decors.tsx) → outils/planche_lame_rouge_decors.py.
import React, {useMemo, useRef} from "react";
import * as THREE from "three";
import {useFrame} from "@react-three/fiber";
import type {V3} from "./Decor4";
import {Flamme} from "./Decor4";
import {ADDITIF, Collines, Faisceau, Halo, Lot, Maillages, Nuages, Point, Poussiere, Rayon, boite, cylindre, murPerce, rad} from "./Archi4";
import {alea, nuance} from "./Tex4";
import {Jeu, bois2, dalles2, enduit, matJeu, matLumi, matUni, normale, pierre2, tuiles} from "./Mat4";
import type {Eclairage4Props} from "./Eclairage4";
import {LameNue} from "./SabreAme";
import {BacTrempe, Enclume, Pinceau, PotPeinture, RatelierOutils, Soufflet} from "../../../../bibliotheque/three/objets/Forge";

type P = Partial<Eclairage4Props>;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mixC = (a: string, b: string, k: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), cl(k)).getHexString();

// ================================================================ repères
/** Origines (monde) et repères (coordonnées LOCALES du lieu). Un personnage fait ~5 de haut (taille 1). */
export const LR = {
	cour: {
		O: [44000, 0, 0] as V3,
		/** cour dallée : x ±22, z −10…30 (au sol y 0) ; galeries de bois (plancher y 0,6) au-delà de x ±22 et de z 30 */
		X: 22, Z0: -10, Z1: 30,
		/** estrade de pierre : plateau y 2, x ±8, z −22…−14 ; cinq marches de 0,4 jusqu'à z −10,8 ; place du directeur */
		estrade: {y: 2, avant: -14, pied: -10.8, directeur: [0, 2, -17] as V3},
		/** passage voûté à grille de fer (prison) : axe x 13,5, façade z −21,6, ouverture 3,2 × 4,8 ; pied de la grille dehors */
		grille: {x: 13.5, z: -21.6, piedDehors: [13.5, 0, -18.5] as V3},
		/** aire du duel : cercle de dalles sombres, centre et rayon */
		duel: {c: [0, 0, 6] as V3, r: 6.5},
		/** vieux pin dans sa bordure de pierre */
		pin: [-15, 0, 21] as V3,
		/** porte de la ville (galerie de devant), râtelier de sabres de bois libre */
		porte: [0, 0, 33] as V3, ratelier: [17.5, 0, 12] as V3,
	},
	forge: {
		O: [45000, 0, 0] as V3, X: 9, Z: 8, H: 7,
		/** foyer (braises à y 1,5), enclume (table à y 2,3, bigorne vers +x), bac de trempe, soufflet, établi (plateau y 2,4) */
		foyer: [0, 1.5, -6.6] as V3, enclume: [0, 0, -1.2] as V3, bac: [-4, 0, -5.4] as V3, soufflet: [2.7, 1.05, -6.6] as V3, etabli: [7.9, 2.4, 3] as V3,
		/** râtelier de lames (mur x −9), porte sur la rue (mur z 8, axe x −4), fenêtre (mur z 8, axe x 3,6), trappe de cave, tabouret */
		lames: [-8.7, 3.9, 1] as V3, porte: [-4, 0, 8] as V3, fenetre: [3.6, 3.7, 8] as V3, trappe: [-5.4, 0, 2.6] as V3, tabouret: [-7.4, 0, 5.6] as V3,
		/** place du forgeron qui bat le fer (face à l'enclume, dos au foyer… ou face au foyer : lacet 180) */
		forgeron: [0, 0, 0.9] as V3,
	},
	chambre: {
		O: [46000, 0, 0] as V3, X: 5.5, Z: 4, H: 5.6,
		/** lit bas contre le mur du fond (dessus du futon y 1,05 = hauteur d'assise), place de Yuna assise au bord */
		lit: [-0.6, 0, -2.4] as V3, assise: 1.05, yuna: [-0.6, 0, -1.25] as V3,
		/** fenêtre de papier (mur z −4) et lune derrière, coffre, sabre de bois (mur x 5,5), porte coulissante (mur x −5,5) */
		fenetre: [1.6, 3.4, -4] as V3, coffre: [3.9, 0, -2.6] as V3, bokken: [5.45, 3.5, 0.4] as V3,
		/** genoux de Yuna assise (pour la lumière rouge de la lame) */
		genoux: [-0.6, 1.9, -0.3] as V3,
		/** hauteur d'un sabre posé à plat sur les cuisses (personnage taille 1 assis sur le lit, pose `assis`) */
		genouxSabre: 2.05,
	},
	maison: {
		O: [47000, 0, 0] as V3,
		/** couloir x −9…9, z −2,5…2,5 ; porte de papier de la chambre des parents (mur z −2,5, cadre x 0,2…3,8) : panneau de droite = ombre
		 *  de la lame ; entrebâillement à gauche ; petite fille cachée contre l'encadrement ; mur d'en face où arrive la lumière rouge */
		porte: [2, 0, -2.5] as V3, papier: [2.9, 2.2, -2.36] as V3, enfant: [-0.4, 0, -1.3] as V3, mur: [-0.4, 2.6, 2.5] as V3,
	},
};

// ================================================================ matières de la série
const hache = (s: string) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7) >>> 0;
const jeuxLR = new Map<string, Jeu>();
/** Comme `jeu` de Mat4 (privé) : couleur + hauteur → normal map. */
const jeuLR = (cle: string, W: number, H: number, dessin: (c: CanvasRenderingContext2D, h: CanvasRenderingContext2D, r: () => number) => void, force = 2.5): Jeu => {
	let j = jeuxLR.get(cle);
	if (!j) {
		const a = document.createElement("canvas"), b = document.createElement("canvas"); a.width = b.width = W; a.height = b.height = H;
		const h = b.getContext("2d")!; h.fillStyle = "#808080"; h.fillRect(0, 0, W, H);
		dessin(a.getContext("2d")!, h, alea(hache(cle)));
		j = {couleur: a, relief: normale(b, force)}; jeuxLR.set(cle, j);
	}
	return j;
};
/** Papier de fenêtre (shoji) sur treillis de bois sombre ; `lune` = rond de lune et branche de pin en ombre derrière le papier. */
const shoji = (cle: string, cols = 4, rangs = 6, lune = false) => jeuLR(`shoji-${cle}-${cols}-${rangs}-${lune}`, 256, 384, (c, h, r) => {
	c.fillStyle = "#efe6d2"; c.fillRect(0, 0, 256, 384);
	for (let i = 0; i < 500; i++) {c.strokeStyle = `rgba(160,140,100,${0.05 + r() * 0.08})`; c.lineWidth = 0.7; const x = r() * 256, y = r() * 384; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - 0.5) * 20, y + (r() - 0.5) * 20); c.stroke();}
	if (lune) {
		const d = c.createRadialGradient(150, 120, 0, 150, 120, 90); d.addColorStop(0, "rgba(255,255,250,1)"); d.addColorStop(0.42, "rgba(250,248,240,0.95)"); d.addColorStop(0.5, "rgba(235,230,215,0.3)"); d.addColorStop(1, "rgba(235,230,215,0)");
		c.fillStyle = d; c.fillRect(0, 0, 256, 384);
		c.strokeStyle = "rgba(60,58,70,0.55)"; c.lineCap = "round";
		const br = (x0: number, y0: number, x1: number, y1: number, w: number) => {c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2 + 10, (y0 + y1) / 2 - 14, x1, y1); c.stroke();};
		br(-10, 230, 150, 190, 11); br(150, 190, 260, 150, 6); br(90, 205, 130, 260, 5);
		c.fillStyle = "rgba(50,56,62,0.42)";
		for (const [x, y, s] of [[150, 188, 34], [210, 160, 28], [60, 220, 30], [128, 262, 24], [250, 145, 22]]) for (let k = 0; k < 14; k++) {c.beginPath(); c.ellipse(x + (r() - 0.5) * s * 1.6, y + (r() - 0.5) * s * 0.6, s * 0.32, s * 0.12, r() * 3, 0, 7); c.fill();}
	}
	const W = 256 / cols, Hh = 384 / rangs;
	c.fillStyle = "#2a1a12"; h.fillStyle = "#e0e0e0";
	for (let i = 0; i <= cols; i++) {const x = Math.min(250, i * W) - 3; c.fillRect(x, 0, 6, 384); h.fillRect(x, 0, 6, 384);}
	for (let k = 0; k <= rangs; k++) {const y = Math.min(378, k * Hh) - 3; c.fillRect(0, y, 256, 6); h.fillRect(0, y, 256, 6);}
	c.fillRect(0, 0, 256, 10); c.fillRect(0, 374, 256, 10); c.fillRect(0, 0, 10, 384); c.fillRect(246, 0, 10, 384);
});
/** Bannière verticale de l'école : champ indigo, bordure d'or éteint, mon rond aux deux sabres croisés (jamais de logo). */
const banniereSabres = (fond: string) => jeuLR(`ban-sabres-${fond}`, 256, 768, (c, h, r) => {
	c.fillStyle = "#a8873e"; c.fillRect(0, 0, 256, 768);
	const d = c.createLinearGradient(0, 0, 256, 0); d.addColorStop(0, nuance(fond, 0.8)); d.addColorStop(0.5, nuance(fond, 1.1)); d.addColorStop(1, nuance(fond, 0.8));
	c.fillStyle = d; c.fillRect(14, 0, 228, 740);
	const cx = 128, cy = 250, R = 84, crem = "#efe4c8";
	c.strokeStyle = crem; c.lineWidth = 9; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.stroke();
	c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, R - 14, 0, 7); c.stroke();
	// deux sabres courbes croisés : lame (trait épais effilé), garde ronde, poignée
	for (const s of [-1, 1]) {
		c.save(); c.translate(cx, cy); c.rotate(s * 0.72);
		c.fillStyle = crem; c.beginPath(); c.moveTo(-6, 40); c.quadraticCurveTo(-12, -30, 2, -118); c.quadraticCurveTo(6, -40, 6, 40); c.closePath(); c.fill();
		c.beginPath(); c.ellipse(0, 46, 16, 5, 0, 0, 7); c.fill();
		c.fillRect(-5, 50, 10, 46); c.beginPath(); c.arc(0, 98, 6, 0, 7); c.fill();
		c.restore();
	}
	// caractères stylisés : trois traits verticaux de « calligraphie » sous le mon (pas une langue)
	c.fillStyle = crem;
	for (let k = 0; k < 3; k++) {const y = 410 + k * 95; c.fillRect(118, y, 20, 64); c.fillRect(96, y + 18, 64, 12); if (k % 2) c.fillRect(100, y + 44, 56, 9);}
	for (let y = 0; y < 768; y += 3) {c.fillStyle = `rgba(0,0,0,${0.03 + r() * 0.04})`; c.fillRect(0, y, 256, 1);}
	h.fillStyle = "#7a7a7a"; for (let y = 0; y < 768; y += 3) h.fillRect(0, y, 256, 1);
}, 1.2);
/** Tatami : paille tressée, bordure de tissu sombre ; un tatami par tuile (2 × 4 unités). */
const tatami = () => jeuLR("tatami", 256, 512, (c, h, r) => {
	c.fillStyle = "#b8a86a"; c.fillRect(0, 0, 256, 512);
	for (let x = 0; x < 256; x += 4) {c.fillStyle = `rgba(${r() < 0.5 ? "255,240,180" : "90,70,20"},${0.08 + r() * 0.1})`; c.fillRect(x, 0, 2, 512); h.fillStyle = x % 8 ? "#909090" : "#707070"; h.fillRect(x, 0, 2, 512);}
	c.fillStyle = "#2a2a34"; c.fillRect(0, 0, 18, 512); c.fillRect(238, 0, 18, 512); h.fillStyle = "#b0b0b0"; h.fillRect(0, 0, 18, 512); h.fillRect(238, 0, 18, 512);
	c.fillStyle = "rgba(0,0,0,0.4)"; c.fillRect(0, 0, 256, 3); c.fillRect(0, 509, 256, 3);
}, 1.5);

const M = {
	dalles: () => matJeu("lr-dalles", dalles2("lr-cour", ["#d2c9b8", "#dcd3c2", "#c6bdab", "#e2dacb", "#bfb6a4", "#cfc4ae"], "#6e6658", 5, 1024, 0.28, 0.22), 9, {rug: 0.88, relief: 1.1}),
	dallesSombres: () => matJeu("lr-dalles-s", dalles2("lr-duel", ["#7a7066", "#867b70", "#6e655c", "#8e8276"], "#3a342e", 4, 1024, 0.2, 0.1), 4, {rug: 0.85, relief: 1.2}),
	pierre: () => matJeu("lr-pierre", pierre2("lr-pierre", ["#b6ac9a", "#c2b8a6", "#a89e8c", "#cec4b0", "#b0a690"], "#5a5246", 5), 5, {rug: 0.9}),
	pierreSombre: () => matJeu("lr-pierre-s", pierre2("lr-pierre-s", ["#6a6660", "#76726a", "#5e5a54", "#827c72"], "#26241f", 5), 5, {rug: 0.92}),
	bois: () => matJeu("lr-bois", bois2("lr-bois", "#3c261a", 5), 2.2, {rug: 0.82}),
	pilier: () => matJeu("lr-pilier", bois2("lr-pilier", "#2c1b12", 3), [1.2, 3], {rug: 0.8}),
	plancher: () => matJeu("lr-plancher", bois2("lr-plancher", "#5a3c28", 7, 512, false), 3, {rug: 0.75}),
	tuiles: () => matJeu("lr-tuiles", tuiles("lr-tuiles", "#2b3540", 9), 3, {rug: 0.38, metal: 0.25}),
	enduit: () => matJeu("lr-enduit", enduit("lr-enduit", "#e2dacb"), 4, {rug: 0.95}),
	shoji: (k = 0) => matJeu(`lr-shoji-${k.toFixed(2)}`, shoji("galerie"), [2.2, 3.3], {rug: 0.95, emissif: k}),
	fer: () => matUni("#24222a", 0.45, 0.7),
	laiton: () => matUni("#a8823a", 0.35, 0.75),
};

// ================================================================ toits courbes
const cacheG = new Map<string, {top: THREE.BufferGeometry; sous: THREE.BufferGeometry}>();
/** Pan de toit courbe (concave, coins relevés) : largeur `w` le long du faîte (x), `d` du faîte à l'égout (+z), chute `h` ;
 *  `releve` = coins relevés. Dessus en tuiles (UV monde), dessous et rive en bois. Origine = milieu du faîte. */
const geoToit = (w: number, d: number, h: number, releve = 0.35, ep = 0.35) => {
	const k = `${w},${d},${h},${releve},${ep}`; let g = cacheG.get(k); if (g) return g;
	const N = Math.max(4, Math.round(w / 2)), Mv = 8;
	const y = (u: number, v: number) => -h * (1.5 * v - 0.5 * v * v) + releve * h * Math.pow(Math.abs(2 * u - 1), 4) * v * v;
	const pt = (u: number, v: number, dy = 0): number[] => [(u - 0.5) * w, y(u, v) + dy, v * d];
	const top: number[] = [], uvT: number[] = [], sous: number[] = [];
	for (let i = 0; i < N; i++) for (let j = 0; j < Mv; j++) {
		const u0 = i / N, u1 = (i + 1) / N, v0 = j / Mv, v1 = (j + 1) / Mv;
		const a = pt(u0, v0), b = pt(u1, v0), c = pt(u1, v1), dd = pt(u0, v1);
		for (const q of [a, c, b, a, dd, c]) top.push(...q);
		for (const [u, v] of [[u0, v0], [u1, v1], [u1, v0], [u0, v0], [u0, v1], [u1, v1]]) uvT.push(u * w, v * Math.hypot(d, h));
		const a2 = pt(u0, v0, -ep), b2 = pt(u1, v0, -ep), c2 = pt(u1, v1, -ep), d2 = pt(u0, v1, -ep);
		for (const q of [a2, b2, c2, a2, c2, d2]) sous.push(...q);
	}
	// rive (égout) et bords latéraux
	for (let i = 0; i < N; i++) {const u0 = i / N, u1 = (i + 1) / N, a = pt(u0, 1), b = pt(u1, 1), c = pt(u1, 1, -ep), dd = pt(u0, 1, -ep); for (const q of [a, b, c, a, c, dd]) sous.push(...q);}
	for (const u of [0, 1]) for (let j = 0; j < Mv; j++) {const a = pt(u, j / Mv), b = pt(u, (j + 1) / Mv), c = pt(u, (j + 1) / Mv, -ep), dd = pt(u, j / Mv, -ep); const o = u ? [a, c, b, a, dd, c] : [a, b, c, a, c, dd]; for (const q of o) sous.push(...q);}
	const T = new THREE.BufferGeometry(); T.setAttribute("position", new THREE.Float32BufferAttribute(top, 3)); T.setAttribute("uv", new THREE.Float32BufferAttribute(uvT, 2)); T.computeVertexNormals();
	const S = new THREE.BufferGeometry(); S.setAttribute("position", new THREE.Float32BufferAttribute(sous, 3)); S.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((sous.length / 3) * 2), 2)); S.computeVertexNormals();
	g = {top: T, sous: S}; cacheG.set(k, g); return g;
};
/** Ajoute un pan de toit à deux lots (tuiles / bois) : `p` = milieu du faîte, `ry` = orientation (l'égout regarde +z tourné de ry). */
const pan = (lt: Lot, lb: Lot, p: V3, ry: number, w: number, d: number, h: number, releve = 0.35) => {
	const g = geoToit(w, d, h, releve); lt.add(M.tuiles(), g.top, p, [0, ry, 0]); lb.add(M.bois(), g.sous, p, [0, ry, 0]);
	// faîtage : boudin de tuiles
	lt.add(M.tuiles(), boite(w + 0.2, 0.42, 0.55), [p[0], p[1] + 0.1, p[2]], [0, ry, 0]);
};

// ================================================================ petits éléments
/** Lanterne de papier ronde (côtes, chapeau et pied noirs) pendue à son fil ; `k` = allumage (0 éteinte de jour, 1 nuit). */
const matLanterne = (k: number) => {const q = Math.round(k * 10) / 10; return matJeu(`lr-lant-${q}`, shoji("lanterne", 8, 3), [1.6, 1.4], {rug: 0.9, emissif: 0.12 + 1.55 * q});};
export const LanternePapier: React.FC<{p: V3; k?: number; s?: number; lumiere?: number; portee?: number}> = ({p, k = 0, s = 1, lumiere = 0, portee = 10}) => (
	<group position={p} scale={s}>
		<mesh material={matUni("#1a1414", 0.6)} position={[0, 1.0, 0]}><cylinderGeometry args={[0.02, 0.02, 1.2, 4]} /></mesh>
		<mesh material={matLanterne(k)} scale={[0.58, 0.72, 0.58]}><sphereGeometry args={[1, 12, 10]} /></mesh>
		<mesh material={matUni("#1a1414", 0.6)} position={[0, 0.66, 0]}><cylinderGeometry args={[0.24, 0.3, 0.14, 10]} /></mesh>
		<mesh material={matUni("#1a1414", 0.6)} position={[0, -0.66, 0]}><cylinderGeometry args={[0.3, 0.24, 0.14, 10]} /></mesh>
		<mesh material={matUni("#8a1a1a", 0.9)} position={[0, -0.95, 0]}><cylinderGeometry args={[0.04, 0.09, 0.45, 6]} /></mesh>
		{k > 0.3 && <Halo p={[0, 0, 0]} c="#ffb460" s={2.6} o={0.32 * k} />}
		{lumiere > 0 && k > 0.05 && <Point p={[0, -0.2, 0]} c="#ffb060" i={lumiere * k} portee={portee} />}
	</group>
);
/** Bannière verticale (toile qui ondule) suspendue à sa barre, avant +z ; `h` hauteur, `w` largeur. */
const BanniereLR: React.FC<{p: V3; ry?: number; w?: number; h?: number; t: number; fond?: string; g?: number}> = ({p, ry = 0, w = 1.8, h = 5.2, t, fond = "#1c2348", g = 0}) => {
	const geo = useMemo(() => new THREE.PlaneGeometry(w, h, 6, 16).translate(0, -h / 2, 0), [w, h]);
	const pos = geo.getAttribute("position") as THREE.BufferAttribute, base = useMemo(() => Float32Array.from(pos.array as Float32Array), [geo]);
	for (let i = 0; i < pos.count; i++) {const x = base[i * 3], y = base[i * 3 + 1], k = -y / h; pos.setZ(i, Math.sin(x * 2.2 + t * 1.6 + g) * 0.05 + Math.sin(t * 1.1 + y * 0.8 + g) * 0.22 * k * k);}
	pos.needsUpdate = true; geo.computeVertexNormals();
	const m = useMemo(() => {const mm = matJeu(`lr-ban-${fond}`, banniereSabres(fond), [w, h], {rug: 0.9, double: true}); mm.map!.repeat.set(1 / w, 1 / h); mm.normalMap!.repeat.set(1 / w, 1 / h); return mm;}, [fond, w, h]);
	// UV de la toile : 0…1 → on les remet en unités pour matJeu (tuile = w × h)
	const uv = geo.getAttribute("uv") as THREE.BufferAttribute;
	if (!geo.userData.uvMonde) {for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w, uv.getY(i) * h); geo.userData.uvMonde = true;}
	return (
		<group position={p} rotation={[0, ry, 0]}>
			<mesh geometry={geo} material={m} castShadow receiveShadow />
			<mesh material={M.fer()} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.06, 0.06, w + 0.4, 6]} /></mesh>
			<mesh material={M.fer()} position={[0, -h - 0.05, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.04, 0.04, w + 0.1, 6]} /></mesh>
		</group>
	);
};
/** Sabre de bois (bokken), courbe ; origine = bout de la poignée, lame vers +y (~3,4). */
export const Bokken: React.FC<{p?: V3; r?: V3; c?: string}> = ({p = [0, 0, 0], r = [0, 0, 0], c = "#8a6238"}) => {
	const g = useMemo(() => {const pts: THREE.Vector3[] = []; for (let i = 0; i <= 10; i++) {const s = i / 10; pts.push(new THREE.Vector3(0, s * 3.4, -0.12 * s * s));} return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.075, 6, false);}, []);
	return <group position={p} rotation={r}>
		<mesh geometry={g} material={matUni(c, 0.75)} scale={[0.8, 1, 1.25]} castShadow />
		<mesh material={matUni("#2a1a12", 0.8)} position={[0, 1.05, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.2, 0.2, 0.05, 12]} /></mesh>
	</group>;
};
/** Râtelier de sabres de bois (deux montants, deux traverses encochées, 6 bokken debout) ; avant +z, origine au sol. */
const RatelierBokken: React.FC<{p: V3; ry?: number; n?: number}> = ({p, ry = 0, n = 6}) => (
	<group position={p} rotation={[0, ry, 0]}>
		{[-1, 1].map((k) => <mesh key={k} geometry={boite(0.25, 3.4, 0.4)} material={M.pilier()} position={[k * 2, 1.7, 0]} castShadow />)}
		<mesh geometry={boite(4.4, 0.22, 0.5)} material={M.bois()} position={[0, 0.5, 0.05]} castShadow />
		<mesh geometry={boite(4.4, 0.22, 0.32)} material={M.bois()} position={[0, 2.6, -0.05]} castShadow />
		{Array.from({length: n}, (_, i) => <Bokken key={i} p={[-1.6 + (i * 3.2) / (n - 1), 0.25, 0.1]} r={[-0.05, (i % 2 ? 0.2 : -0.15), 0]} c={i % 3 === 0 ? "#6a4a2a" : "#8a6238"} />)}
	</group>
);
/** Vieux pin noueux : tronc tordu, branches horizontales, coussinets d'aiguilles sombres (style taillé). */
const VieuxPin: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => {
	const d = useMemo(() => {
		const r = alea(23);
		const tronc = [[0, 0, 0], [0.6, 2, 0.3], [-0.4, 4.2, -0.2], [0.8, 6.4, 0.6], [2.2, 8.2, 0.2], [3.4, 9.4, -0.4]].map(([x, y, z]) => new THREE.Vector3(x, y, z));
		const branches = [[[0.4, 4.6, 0], [-3.6, 5.6, 1.2], [-6.2, 5.9, 0.4]], [[0.9, 6.6, 0.5], [4.2, 7.2, 2.6], [6.4, 7.0, 3.2]], [[2.2, 8.2, 0.2], [0.4, 9.6, -2.4], [-1.6, 10.4, -3]], [[3.2, 9.2, -0.3], [5.8, 10.6, -1.4]], [[-0.2, 3.4, 0], [2.8, 4.2, -2.6], [4.6, 4.4, -3.6]]].map((b) => b.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
		const pads: {p: V3; s: V3}[] = [];
		for (const b of branches) {const e = b[b.length - 1]; pads.push({p: [e.x, e.y + 0.4, e.z], s: [2.6 + r() * 1.4, 0.9 + r() * 0.3, 2.2 + r() * 1.2]}); const m = b[1]; pads.push({p: [m.x, m.y + 0.5, m.z], s: [1.8 + r(), 0.7, 1.6 + r()]});}
		pads.push({p: [3.6, 10.2, -0.4], s: [2.8, 1.1, 2.4]});
		const tub = (pts: THREE.Vector3[], r0: number, r1: number) => {const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 1, 7, false); const q = g.getAttribute("position") as THREE.BufferAttribute; const c = new THREE.CatmullRomCurve3(pts);
			// rayon qui s'amincit : on resserre chaque anneau vers la courbe
			for (let i = 0; i < q.count; i++) {const ring = Math.floor(i / 8), u = ring / 24, cc = c.getPoint(Math.min(1, u)), rr = r0 + (r1 - r0) * u; const v = new THREE.Vector3(q.getX(i), q.getY(i), q.getZ(i)).sub(cc).multiplyScalar(rr).add(cc); q.setXYZ(i, v.x, v.y, v.z);}
			g.computeVertexNormals(); return g;};
		return {tronc: tub(tronc, 0.75, 0.32), branches: branches.map((b) => tub(b, 0.32, 0.1)), pads};
	}, []);
	const ecorce = useMemo(() => matJeu("lr-ecorce-pin", jeuLR("ecorce-pin", 256, 256, (c, h, r) => {
		c.fillStyle = "#3a2c24"; c.fillRect(0, 0, 256, 256);
		for (let i = 0; i < 140; i++) {const x = r() * 256, y = r() * 256, w = 14 + r() * 26, hh = 8 + r() * 16; c.fillStyle = nuance("#5a4434", 0.7 + r() * 0.6); c.fillRect(x, y, w, hh); h.fillStyle = "#c0c0c0"; h.fillRect(x, y, w, hh); c.fillStyle = "rgba(0,0,0,0.5)"; c.fillRect(x, y + hh, w, 2); h.fillStyle = "#303030"; h.fillRect(x, y + hh, w, 2);}
	}, 3), [1.5, 1.5], {rug: 0.95}), []);
	const aiguilles = matUni("#1f3a2a", 0.9), dessus = matUni("#2e5038", 0.85);
	return (
		<group position={p} scale={s}>
			<mesh geometry={d.tronc} material={ecorce} castShadow receiveShadow />
			{d.branches.map((g, i) => <mesh key={i} geometry={g} material={ecorce} castShadow />)}
			{d.pads.map((q, i) => <group key={i} position={q.p}>
				<mesh material={aiguilles} scale={q.s} castShadow receiveShadow><icosahedronGeometry args={[1, 1]} /></mesh>
				<mesh material={dessus} position={[0, q.s[1] * 0.35, 0]} scale={[q.s[0] * 0.85, q.s[1] * 0.6, q.s[2] * 0.85]} castShadow><icosahedronGeometry args={[1, 1]} /></mesh>
			</group>)}
		</group>
	);
};

// ================================================================ ville au-delà, remparts, château
/** Toits de la ville en terrasses, remparts à tours d'angle, château sur la colline, montagnes : tout ce qu'on voit au-dessus des galeries. */
const VilleLR: React.FC<{t: number; nuit?: number; exclure: (x: number, z: number) => boolean}> = ({nuit = 0, exclure}) => {
	const maisons = useMemo(() => {
		const r = alea(57), L: {x: number; z: number; y: number; w: number; d: number; h: number; ry: number; c: string}[] = [];
		for (let i = 0; i < 260; i++) {
			const a = r() * Math.PI * 2, dist = 42 + r() * 70, x = Math.cos(a) * dist, z = Math.sin(a) * dist + 8;
			if (exclure(x, z)) continue;
			L.push({x, z, y: Math.max(0, (dist - 40) * 0.16), w: 5 + r() * 5, d: 5 + r() * 4, h: 3.5 + r() * 3.5, ry: Math.round(a / (Math.PI / 2)) * (Math.PI / 2) + (r() - 0.5) * 0.2, c: ["#ddd4c2", "#d0c6b2", "#5a4030", "#e4dccb", "#4a3426"][Math.floor(r() * 5)]});
		}
		return L;
	}, []);
	const refM = useRef<THREE.InstancedMesh>(null), refT = useRef<THREE.InstancedMesh>(null), refF = useRef<THREE.InstancedMesh>(null);
	const prisme = useMemo(() => {const s = new THREE.Shape([new THREE.Vector2(-0.5, 0), new THREE.Vector2(0.5, 0), new THREE.Vector2(0, 0.42)]); const g = new THREE.ExtrudeGeometry(s, {depth: 1, bevelEnabled: false}); g.translate(0, 0, -0.5); return g;}, []);
	React.useLayoutEffect(() => {
		const o = new THREE.Object3D(), c = new THREE.Color();
		maisons.forEach((m, i) => {
			o.position.set(m.x, m.y + m.h / 2, m.z); o.rotation.set(0, m.ry, 0); o.scale.set(m.w, m.h, m.d); o.updateMatrix(); refM.current!.setMatrixAt(i, o.matrix); refM.current!.setColorAt(i, c.set(m.c));
			o.position.set(m.x, m.y + m.h, m.z); o.scale.set(m.w + 1.4, m.w * 0.9, m.d + 1.2); o.updateMatrix(); refT.current!.setMatrixAt(i, o.matrix); refT.current!.setColorAt(i, c.set(i % 4 ? "#2a333e" : "#34302e"));
			o.position.set(m.x, m.y + m.h * 0.55, m.z); o.scale.set(m.w * 0.3, m.h * 0.3, m.d + 0.06); o.updateMatrix(); refF.current!.setMatrixAt(i, o.matrix);
		});
		for (const r of [refM, refT, refF]) {r.current!.instanceMatrix.needsUpdate = true; if (r.current!.instanceColor) r.current!.instanceColor.needsUpdate = true;}
	}, [maisons]);
	const fen = matLumi("#ffb868", 0.3 + 1.6 * nuit);
	// remparts : polygone de 14 côtés, rayon 128, base de pierre en talus, mur blanc, chaperon de tuiles ; tours (yagura) aux sommets
	const R = 128, N = 14;
	const remp = useMemo(() => {
		const lt = new Lot(), lb = new Lot(), lp = new Lot();
		for (let i = 0; i < N; i++) {
			const a0 = (i / N) * Math.PI * 2, a1 = ((i + 1) / N) * Math.PI * 2, x0 = Math.cos(a0) * R, z0 = Math.sin(a0) * R + 8, x1 = Math.cos(a1) * R, z1 = Math.sin(a1) * R + 8;
			const L = Math.hypot(x1 - x0, z1 - z0), ry = -Math.atan2(z1 - z0, x1 - x0), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, y0 = (R - 40) * 0.16;
			lp.add(M.pierre(), boite(L, 10, 7), [mx, y0 + 5, mz], [0, ry, 0]);
			lp.add(M.enduit(), boite(L, 2.6, 1.2), [mx, y0 + 11.3, mz], [0, ry, 0]);
			lt.add(M.tuiles(), boite(L + 0.6, 0.5, 2.0), [mx, y0 + 12.8, mz], [0, ry, 0]);
			if (i % 2 === 0) {
				const tx = x0, tz = z0;
				lp.add(M.pierre(), boite(12, 12, 12), [tx, y0 + 6, tz], [0, -a0, 0]);
				lp.add(M.enduit(), boite(9, 5, 9), [tx, y0 + 14.5, tz], [0, -a0, 0]);
				lp.add(M.enduit(), boite(6, 4, 6), [tx, y0 + 20, tz], [0, -a0, 0]);
				for (let k = 0; k < 4; k++) {pan(lt, lb, [tx + Math.cos(-a0 + k * Math.PI / 2) * 0, y0 + 17.6, tz], -a0 + k * Math.PI / 2, 10.5, 5.8, 1.8, 0.5);}
				for (let k = 0; k < 2; k++) pan(lt, lb, [tx, y0 + 24.6, tz], -a0 + k * Math.PI, 7.8, 4.4, 2.6, 0.6);
			}
		}
		// château (donjon à étages) sur la colline derrière l'école
		const cx = 30, cz = -250, cy = 26;
		lp.add(M.pierre(), boite(46, 18, 40), [cx, cy - 9 + 9, cz]);
		const etages = [[26, 9], [21, 7], [16, 6], [11, 5.5]];
		let y = cy + 9;
		etages.forEach(([w, h], i) => {lp.add(M.enduit(), boite(w, h, w * 0.85), [cx, y + h / 2, cz]); for (const k of [0, 1, 2, 3]) pan(lt, lb, [cx, y + h + 2.6, cz], k * Math.PI / 2, w + 6, w * 0.5 + 2.2, 2.6, 0.6); y += h + 2.2; void i;});
		for (const k of [0, 1]) pan(lt, lb, [cx, y + 4.2, cz], k * Math.PI, 12, 6, 4, 0.7);
		return {t: lt.fusion(), b: lb.fusion(), p: lp.fusion()};
	}, []);
	return (
		<group>
			<instancedMesh ref={refM} args={[boite(1, 1, 1), undefined, maisons.length]} castShadow receiveShadow><meshStandardMaterial roughness={0.9} /></instancedMesh>
			<instancedMesh ref={refT} args={[prisme, undefined, maisons.length]} castShadow receiveShadow><meshStandardMaterial roughness={0.45} metalness={0.2} /></instancedMesh>
			<instancedMesh ref={refF} args={[boite(1, 1, 1), undefined, maisons.length]} material={fen} />
			<Maillages lot={remp.p} /><Maillages lot={remp.t} /><Maillages lot={remp.b} />
			{/* terrain en pente douce jusqu'aux remparts, puis collines et montagnes */}
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 8]} receiveShadow><circleGeometry args={[136, 48]} /><meshStandardMaterial color="#8a8070" roughness={1} /></mesh>
			<Collines centre={[0, 4, 8]} r0={136} r1={720} haut={60} seed={11} couleurs={["#4a5a4a", "#56664e", "#3e4e44", "#626a58"]} />
			<Nuages centre={[0, 120, -260]} n={9} etendue={[520, 140]} seed={6} couleur="#fff4ea" ombre="#d8c8e0" taille={1.4} />
		</group>
	);
};

// ================================================================ 1. cour de l'école de sabre
/** Places des élèves (coordonnées locales) : deux rangs face à l'estrade, ou en cercle autour de l'aire du duel. */
export const placesRangs = (n = 12): {x: number; z: number; lacet: number}[] => Array.from({length: 2 * n}, (_, i) => {const rang = i < n ? 0 : 1, k = i % n; return {x: -((n - 1) * 2.5) / 2 + k * 2.5 + rang * 1.25, z: -3 + rang * 3.2, lacet: 180};});
export const placesCercle = (n = 18, r = 9): {x: number; z: number; lacet: number}[] => Array.from({length: n}, (_, i) => {const a = (i / n) * Math.PI * 2 + 0.17, c = LR.cour.duel.c; const x = c[0] + Math.cos(a) * r, z = c[2] + Math.sin(a) * r; return {x, z, lacet: (Math.atan2(c[0] - x, c[2] - z) * 180) / Math.PI};});

export const CourLR: React.FC<{t: number; nuit?: number; rouge?: number; rougeP?: V3; grille?: number; marques?: boolean}> = ({t, nuit = 0, rouge = 0, rougeP = [0, 5, 6], grille = 0, marques = true}) => {
	const {X, Z1} = LR.cour, G = LR.cour.grille;
	const lots = useMemo(() => {
		const l = new Lot(), lt = new Lot(), lb = new Lot(), env = new Lot();
		// ---- sol : cour dallée, aire du duel, bordures
		env.add(M.dalles(), boite(2 * X, 0.2, Z1 + 22), [0, -0.1, (Z1 - 22) / 2]);
		// ---- bâtiment principal : socle de pierre, rez de bois et papier, étage enduit, toit à deux pans + auvent tout autour
		const BW = 40, BZ = -22, BD = 12;
		// socle et volume intérieur coupés au droit du tunnel de la prison (sinon leurs faces bouchent la voûte)
		const tg = G.x - 2.1, td = G.x + 2.1;
		for (const [a, b] of [[-BW / 2, tg], [td, BW / 2]]) {l.box(M.pierre(), [(a + b) / 2, 0.6, BZ - BD / 2], [b - a, 1.2, BD]); env.add(M.enduit(), boite(b - a - 0.2, 8, BD - 1), [(a + b) / 2, 5.2, BZ - BD / 2 - 0.2]);}
		for (let x = -BW / 2; x <= BW / 2 + 0.01; x += 4) l.box(M.pilier(), [x, 1.2 + 3.6, BZ - 0.3], [0.6, 7.2, 0.6]);
		for (let x = -BW / 2 + 2; x < BW / 2; x += 4) {if (Math.abs(x) < 8 || Math.abs(x - G.x) < 4) continue; l.box(M.shoji(0.25 + 0.6 * nuit), [x, 1.2 + 2.2, BZ - 0.2], [3.4, 4.4, 0.12]); l.box(M.enduit(), [x, 1.2 + 5.8, BZ - 0.25], [3.4, 2.4, 0.2]);}
		for (let x = -6; x <= 6; x += 4) {l.box(M.shoji(0.3 + 0.6 * nuit), [x, 2 + 2.4, BZ - 0.2], [3.4, 4.0, 0.12]); l.box(M.enduit(), [x, 2 + 5.8, BZ - 0.25], [3.4, 2.4, 0.2]);}
		l.box(M.bois(), [0, 8.6, BZ - 0.3], [BW + 0.6, 0.6, 0.8]);
		// étage
		l.box(M.enduit(), [0, 12, BZ - BD / 2], [BW - 8, 5, BD - 4]);
		for (let x = -(BW - 8) / 2; x <= (BW - 8) / 2 + 0.01; x += 4) l.box(M.pilier(), [x, 12, BZ - 1.95], [0.45, 5, 0.3]);
		for (let x = -(BW - 8) / 2 + 2; x < (BW - 8) / 2; x += 4) l.box(M.shoji(0.2 + 0.9 * nuit), [x, 12.2, BZ - 1.9], [2.2, 2.4, 0.1]);
		// toits : auvent du rez (4 pans), toit de l'étage (2 pans) + pignons
		// pan de devant coupé sous l'auvent de l'estrade (x ±10), sinon il passe dessous et accroche la lumière
		for (const c of [-1, 1]) pan(lt, lb, [c * 16, 10.2, BZ - 0.2], 0, 12, 4.2, 1.8, 0.6);
		pan(lt, lb, [0, 10.2, BZ - BD + 0.2], Math.PI, BW + 4, 4.2, 1.8, 0.6);
		pan(lt, lb, [BW / 2 - 0.2, 10.2, BZ - BD / 2], Math.PI / 2, BD + 4, 4.2, 1.8, 0.6);
		pan(lt, lb, [-BW / 2 + 0.2, 10.2, BZ - BD / 2], -Math.PI / 2, BD + 4, 4.2, 1.8, 0.6);
		pan(lt, lb, [0, 19.4, BZ - BD / 2], 0, BW - 2, BD / 2 + 3, 5.4, 0.55);
		pan(lt, lb, [0, 19.4, BZ - BD / 2], Math.PI, BW - 2, BD / 2 + 3, 5.4, 0.55);
		for (const c of [-1, 1]) {
			const tri = new THREE.Shape([new THREE.Vector2(-(BD - 4) / 2 - 1, 0), new THREE.Vector2((BD - 4) / 2 + 1, 0), new THREE.Vector2(0, 5)]);
			l.add(M.enduit(), new THREE.ExtrudeGeometry(tri, {depth: 0.3, bevelEnabled: false}), [c * ((BW - 8) / 2 - 0.1), 14.4, BZ - BD / 2], [0, Math.PI / 2, 0]);
			l.box(M.bois(), [c * ((BW - 8) / 2 + 0.1), 14.5, BZ - BD / 2], [0.3, 0.3, BD - 1]);
		}
		// ---- estrade de pierre (plateau y 2), cinq marches, rebord, auvent à deux pans sur quatre piliers
		const E = LR.cour.estrade;
		l.box(M.pierre(), [0, 1, -18], [16, 2, 8]);
		for (let k = 0; k < 4; k++) {const hk = 2 - 0.4 * (k + 1); l.box(M.pierre(), [0, hk / 2, -14 + 0.8 * k + 0.4], [8.6, hk, 0.8]);}
		for (const c of [-1, 1]) {l.box(M.pierre(), [c * 4.75, 1.05, -12.4], [0.9, 2.1, 3.4]); l.box(M.pierre(), [c * 7.8, 2.35, -18], [0.4, 0.7, 8]);}
		l.box(M.pierre(), [-5.9, 2.35, -14.2], [3.8, 0.7, 0.4]); l.box(M.pierre(), [5.9, 2.35, -14.2], [3.8, 0.7, 0.4]);
		for (const [x, z] of [[-7.2, -14.6], [7.2, -14.6], [-7.2, -21.5], [7.2, -21.5]]) {l.box(M.pierre(), [x, 2.3, z], [1.0, 0.6, 1.0]); l.box(M.pilier(), [x, 2 + 3.7, z], [0.62, 6.8, 0.62]);}
		l.box(M.bois(), [0, 8.9, -14.6], [16.4, 0.7, 0.7]); l.box(M.bois(), [0, 8.9, -21.5], [16.4, 0.7, 0.7]);
		for (const c of [-1, 1]) l.box(M.bois(), [c * 7.2, 8.9, -18], [0.7, 0.7, 7.6]);
		pan(lt, lb, [0, 11.4, -18], 0, 19, 6.4, 2.6, 0.9);
		pan(lt, lb, [0, 11.4, -18], Math.PI, 19, 5.2, 2.2, 0.9);
		void E;
		// ---- passage voûté de la prison (bloc de pierre sombre en saillie, voûte en plein cintre, tunnel qui descend dans le noir)
		const pm = M.pierreSombre();
		l.add(pm, murPerce(7, 10, 1.9, [{x: 0, y: 0, w: 3.2, h: 3.2, k: 1}]), [G.x, 0, G.z - 0.95]);
		l.box(pm, [G.x, 10.2, G.z - 0.95], [7.6, 0.5, 2.3]);
		l.box(pm, [G.x, 4.95, G.z - 0.1], [4.2, 0.35, 0.3]);
		for (const c of [-1, 1]) {l.box(pm, [G.x + c * 1.75, 2.4, G.z - 5], [0.4, 4.8, 8]);}
		l.box(pm, [G.x, 5.0, G.z - 5], [3.9, 0.4, 8]);
		for (let k = 0; k < 7; k++) l.box(pm, [G.x, -0.2 - k * 0.45, G.z - 2.2 - k * 0.9], [3.2, 0.4, 0.9]);
		// ---- galeries de bois sur trois côtés (plancher y 0,6, piliers tous les 4,4, garde-corps, toit en appentis vers la cour)
		const galerie = (axe: "x" | "z", signe: number, de: number, a: number) => {
			const lin = (u: number, off: number): V3 => (axe === "x" ? [signe * (X + off), 0, u] : [u, 0, Z1 + off]);
			const L = a - de, mid = (de + a) / 2, ry = axe === "x" ? (signe > 0 ? -Math.PI / 2 : Math.PI / 2) : Math.PI;
			const dim = (len: number, h: number, ep: number): V3 => (axe === "x" ? [ep, h, len] : [len, h, ep]);
			const at = (u: number, off: number, y: number): V3 => {const q = lin(u, off); return [q[0], y, q[2]];};
			l.box(M.plancher(), at(mid, 3, 0.3), dim(L, 0.6, 6.2));
			l.box(M.pierre(), at(mid, 0.05, 0.3), dim(L, 0.62, 0.3));
			for (let u = de; u <= a + 0.01; u += 4.4) {
				l.box(M.pilier(), at(u, 0.2, 0.6 + 3.1), dim(0.5, 6.2, 0.5));
				l.box(M.pierre(), at(u, 0.2, 0.75), dim(0.8, 0.3, 0.8));
				l.box(M.pilier(), at(u, 6, 0.6 + 3.6), dim(0.5, 7.2, 0.5));
			}
			for (let u = de; u < a - 0.1; u += 4.4) {
				const m = u + 2.2;
				if ((axe === "z" && Math.abs(m) < 6) || (axe === "x" && Math.abs(m - 8) < 1.2)) continue; // passages
				l.box(M.bois(), at(m, 0.2, 1.75), dim(4.0, 0.14, 0.18)); l.box(M.bois(), at(m, 0.2, 1.05), dim(4.0, 0.1, 0.14));
				for (let b = -1.5; b <= 1.51; b += 0.75) l.box(M.bois(), at(m + b, 0.2, 1.4), dim(0.1, 0.7, 0.1));
				// mur du fond : panneaux de papier et bois, lanterne sous l'avant-toit
				l.box(M.shoji(0.15 + 0.7 * nuit), at(m, 6.15, 3.0), dim(3.6, 4.2, 0.1));
				l.box(M.enduit(), at(m, 6.2, 6.0), dim(3.9, 1.8, 0.2));
			}
			l.box(M.bois(), at(mid, 0.2, 6.5), dim(L, 0.5, 0.45)); l.box(M.bois(), at(mid, 6.1, 7.4), dim(L, 0.5, 0.45));
			env.add(M.enduit(), boite(...dim(L, 9, 0.4)), at(mid, 6.4, 4.5));
			// toit en appentis : faîte contre le mur (y 9,4), égout au-delà des piliers (vers la cour)
			const p = at(mid, 6.3, 9.6); pan(lt, lb, p, ry, L + 1.6, 8.2, 3.0, 0.3);
		};
		galerie("x", -1, -22, 30); galerie("x", 1, -22, 30); galerie("z", 1, -22, 22);
		// ---- porte de la ville dans la galerie de devant : vantaux, linteau, toit propre plus haut
		for (const c of [-1, 1]) {l.box(M.pilier(), [c * 3.6, 4.8, Z1 + 0.4], [1.0, 9.6, 1.0]); l.box(M.pilier(), [c * 3.6, 4.8, Z1 + 6], [1.0, 9.6, 1.0]);}
		l.box(M.bois(), [0, 9.2, Z1 + 0.4], [9, 0.8, 0.9]); l.box(M.bois(), [0, 9.2, Z1 + 6], [9, 0.8, 0.9]);
		for (const c of [-1, 1]) l.add(M.bois(), boite(3.4, 8.4, 0.3), [c * 2.0, 4.2, Z1 + 6.1], [0, c * 0.3, 0]);
		pan(lt, lb, [0, 13.4, Z1 + 3.2], 0, 12, 5.4, 2.8, 0.9); pan(lt, lb, [0, 13.4, Z1 + 3.2], Math.PI, 12, 5.4, 2.8, 0.9);
		// ---- coins : murs de jonction galerie / bâtiment
		for (const c of [-1, 1]) {env.add(M.enduit(), boite(8, 9, 0.5), [c * (X + 4), 4.5, -22.3]); l.box(M.pierre(), [c * (X + 2), 0.6, -24], [8, 1.2, 4]);}
		return {obj: l.fusion(), env: env.fusion(), tuiles: lt.fusion(), dessous: lb.fusion()};
	}, [nuit > 0.5]);
	// aire du duel : couronne de dalles sombres (anneau) et marques de bronze des rangs
	const D = LR.cour.duel;
	const kL = cl(nuit);
	const lanternes = useMemo(() => {const L: V3[] = []; for (let u = -19.8; u < 30; u += 8.8) {L.push([-X - 0.6, 5.3, u]); L.push([X + 0.6, 5.3, u]);} for (let u = -19.8; u < 22; u += 8.8) if (Math.abs(u) > 5) L.push([u, 5.3, Z1 + 0.6]); L.push([-5, 7.2, -14.9], [5, 7.2, -14.9]); return L;}, []);
	return (
		<group>
			<Maillages lot={lots.obj} />
			<Maillages lot={lots.env} ombre={false} />
			<Maillages lot={lots.tuiles} /><Maillages lot={lots.dessous} />
			<mesh material={M.dallesSombres()} position={[D.c[0], 0.012, D.c[2]]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><ringGeometry args={[D.r - 0.7, D.r, 48]} /></mesh>
			{marques && placesRangs().map((q, i) => <mesh key={i} material={M.laiton()} position={[q.x, 0.015, q.z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[0.32, 12]} /></mesh>)}
			{/* grille de fer : barreaux, traverses, pointes ; glisse vers le haut dans la maçonnerie (grille 0 = levée) */}
			<group position={[G.x, (1 - cl(grille)) * 4.9, G.z - 0.4]}>
				{Array.from({length: 7}, (_, i) => <mesh key={i} geometry={boite(0.14, 4.9, 0.14)} material={M.fer()} position={[-1.5 + i * 0.5, 2.45, 0]} castShadow />)}
				{[0.6, 2.0, 3.4, 4.6].map((y) => <mesh key={y} geometry={boite(3.4, 0.16, 0.18)} material={M.fer()} position={[0, y, 0]} castShadow />)}
				{Array.from({length: 7}, (_, i) => <mesh key={"p" + i} material={M.fer()} position={[-1.5 + i * 0.5, -0.12, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.09, 0.3, 4]} /></mesh>)}
			</group>
			<mesh position={[G.x, 1.5, G.z - 9]}><boxGeometry args={[3.4, 6, 0.2]} /><meshBasicMaterial color="#020203" /></mesh>
			{/* bannières : deux sous l'auvent de l'estrade, et une à chaque deuxième pilier des galeries */}
			<BanniereLR p={[-4.8, 8.4, -14.3]} t={t} w={1.9} h={5.6} g={0} />
			<BanniereLR p={[4.8, 8.4, -14.3]} t={t} w={1.9} h={5.6} g={1.3} />
			{[-13.4, 4.2, 21.8].map((u, i) => <React.Fragment key={i}>
				<BanniereLR p={[-X + 0.3, 6.6, u]} ry={Math.PI / 2} t={t} w={1.5} h={4.2} g={i * 2} fond={i % 2 ? "#2a1a1e" : "#1c2348"} />
				<BanniereLR p={[X - 0.3, 6.6, u]} ry={-Math.PI / 2} t={t} w={1.5} h={4.2} g={i * 2 + 1} fond={i % 2 ? "#2a1a1e" : "#1c2348"} />
			</React.Fragment>)}
			{lanternes.map((q, i) => <LanternePapier key={i} p={q} k={0.15 + 0.85 * kL} s={0.9} lumiere={i % 3 === 0 ? 40 : 0} portee={12} />)}
			<VieuxPin p={LR.cour.pin} s={1.05} />
			<group position={LR.cour.pin}>{Array.from({length: 14}, (_, i) => {const a = (i / 14) * Math.PI * 2; return <mesh key={i} geometry={boite(1.3, 0.55, 0.8)} material={M.pierreSombre()} position={[Math.cos(a) * 3.2, 0.27, Math.sin(a) * 3.2]} rotation={[0, -a + Math.PI / 2, 0]} castShadow receiveShadow />;})}
				<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}><circleGeometry args={[3.0, 20]} /><meshStandardMaterial color="#3a3026" roughness={1} /></mesh></group>
			<RatelierBokken p={[-X - 5.6, 0.6, -6]} ry={Math.PI / 2} />
			<RatelierBokken p={[X + 5.6, 0.6, 17]} ry={-Math.PI / 2} />
			<RatelierBokken p={LR.cour.ratelier} ry={-Math.PI / 2} />
			<VilleLR t={t} nuit={kL} exclure={(x, z) => Math.abs(x) < 36 && z > -44 && z < 44} />
			{/* néon rouge de la lame de Yuna : toute la cour baigne dedans (rouge k 0…1, rougeP = position de la lame) */}
			{rouge > 0.01 && <>
				<Point p={rougeP} c="#ff1a30" i={90 * rouge} portee={24} />
				<Point p={[rougeP[0], 14, rougeP[2] - 6]} c="#ff2a40" i={40 * rouge} portee={22} />
			</>}
			{kL > 0.3 && <Point p={[0, 7, -15.5]} c="#ffb060" i={60 * kL} portee={20} />}
		</group>
	);
};

// ================================================================ 2. forge (nuit)
/** Lit de braises vivantes : blocs instanciés, cœur jaune, rouge, croûte noire, scintillement. */
const Braises: React.FC<{p: V3; w: number; d: number; t: number; k?: number; n?: number}> = ({p, w, d, t, k = 1, n = 140}) => {
	const ref = useRef<THREE.InstancedMesh>(null);
	const b = useMemo(() => {const r = alea(31); return Array.from({length: n}, () => ({x: (r() - 0.5) * w, z: (r() - 0.5) * d, y: r() * 0.25 * (1 - Math.abs(r() - 0.5)), s: 0.12 + r() * 0.22, ry: r() * 3, ph: r() * 6.28, chaud: r()}));}, [w, d, n]);
	const mat = useMemo(() => new THREE.MeshBasicMaterial({toneMapped: false}), []);
	React.useLayoutEffect(() => {
		const o = new THREE.Object3D();
		b.forEach((e, i) => {o.position.set(e.x, e.y, e.z); o.rotation.set(e.ry * 0.3, e.ry, e.ry * 0.7); o.scale.set(e.s, e.s * 0.7, e.s * 1.1); o.updateMatrix(); ref.current!.setMatrixAt(i, o.matrix);});
		ref.current!.instanceMatrix.needsUpdate = true;
	}, [b]);
	useFrame(() => {
		const c = new THREE.Color(), m = ref.current; if (!m) return;
		b.forEach((e, i) => {
			const f = 0.75 + 0.25 * Math.sin(t * (2.2 + e.chaud * 3) + e.ph) * Math.sin(t * 1.3 + e.ph * 2);
			const h = e.chaud * f * k;
			if (h > 0.72) c.setRGB(3.2, 1.9, 0.55); else if (h > 0.4) c.setRGB(2.2 * h + 0.6, 0.55 * h + 0.1, 0.06); else c.setRGB(0.14 + h * 1.2, 0.05 + h * 0.2, 0.03);
			m.setColorAt(i, c);
		});
		if (m.instanceColor) m.instanceColor.needsUpdate = true;
	});
	return <group position={p}><instancedMesh ref={ref} args={[undefined, mat, n]}><dodecahedronGeometry args={[1, 0]} /></instancedMesh></group>;
};
export const ForgeLR: React.FC<{t: number; dore?: number; porte?: number; trappe?: number; aube?: number; bougie?: number; souffle?: number; rouge?: number; rougeP?: V3; braises?: number; lames?: boolean}> = ({t, dore = 0, porte = 0.15, trappe = 0, aube = 0, bougie = 1, souffle, rouge = 0, rougeP = [0, 2.8, -1.2], braises = 1, lames = true}) => {
	const F = LR.forge, {X, Z, H} = F;
	const lots = useMemo(() => {
		const noir = matJeu("lr-forge-mur", pierre2("lr-forge", ["#3c3530", "#463e37", "#322c27", "#4e453c", "#3a332c"], "#14110e", 6), 4.5, {rug: 0.95, relief: 1.3});
		const sol = matJeu("lr-forge-sol", dalles2("lr-forge-sol", ["#4a4038", "#54483e", "#3e352e", "#5c5044"], "#1c1814", 4, 1024, 0.45, 0.35), 5, {rug: 0.95, relief: 1.2});
		const poutre = matJeu("lr-forge-poutre", bois2("lr-forge-poutre", "#2e1e14", 3), 2, {rug: 0.9});
		const l = new Lot(), env = new Lot();
		// murs : fenêtre (mur z +Z, x 3,6) et porte (x −4) dans le mur de devant
		env.add(noir, murPerce(2 * X + 1.2, H + 0.8, 0.6, [{x: -4, y: 0, w: 2.6, h: 4.6, carre: true}, {x: 3.6, y: 2.6, w: 2.4, h: 2.2, carre: true}]), [0, 0, Z + 0.3]);
		env.add(noir, murPerce(2 * X + 1.2, H + 0.8, 0.6), [0, 0, -Z - 0.3]);
		for (const c of [-1, 1]) env.add(noir, murPerce(2 * Z + 1.2, H + 0.8, 0.6), [c * (X + 0.3), 0, 0], [0, Math.PI / 2, 0]);
		env.add(sol, boite(2 * X, 0.2, 2 * Z), [0, -0.1, 0]);
		env.add(poutre, boite(2 * X, 0.3, 2 * Z), [0, H + 0.6, 0]);
		for (let x = -X + 1.5; x < X; x += 2.6) l.box(poutre, [x, H + 0.15, 0], [0.45, 0.6, 2 * Z]);
		l.box(poutre, [0, H - 0.6, 2.2], [2 * X, 0.6, 0.6]);
		for (const [x, z] of [[-X + 0.3, -Z + 0.3], [X - 0.3, -Z + 0.3], [-X + 0.3, Z - 0.3], [X - 0.3, Z - 0.3]]) l.box(poutre, [x, H / 2, z], [0.55, H, 0.55]);
		// encadrements de la porte et de la fenêtre, croisillons
		l.box(poutre, [-4, 4.75, Z - 0.05], [3.2, 0.35, 0.8]); for (const c of [-1, 1]) l.box(poutre, [-4 + c * 1.45, 2.3, Z - 0.05], [0.3, 4.6, 0.8]);
		l.box(poutre, [3.6, 4.9, Z - 0.05], [2.9, 0.3, 0.8]); l.box(poutre, [3.6, 2.45, Z - 0.1], [3.0, 0.3, 1.0]); for (const c of [-1, 1]) l.box(poutre, [3.6 + c * 1.3, 3.7, Z - 0.05], [0.25, 2.4, 0.8]);
		for (const x of [-0.6, 0, 0.6]) l.box(poutre, [3.6 + x, 3.7, Z + 0.1], [0.1, 2.2, 0.1]);
		// foyer : socle de pierre, bac à braises, hotte qui se resserre en cheminée
		const fp = matJeu("lr-foyer", pierre2("lr-foyer", ["#5a524a", "#4a433c", "#665c52"], "#1a1612", 4), 3, {rug: 0.95});
		l.box(fp, [0, 0.75, -6.6], [5.2, 1.5, 2.8]);
		l.box(fp, [0, 1.62, -5.25], [5.2, 0.26, 0.3]); for (const c of [-1, 1]) l.box(fp, [c * 2.45, 1.62, -6.6], [0.3, 0.26, 2.8]);
		const hotte = new THREE.CylinderGeometry(1.1, 3.4, 3.0, 4, 1, true); hotte.rotateY(Math.PI / 4);
		l.add(fp, hotte, [0, 5.4, -6.6], [0, 0, 0], [1, 1, 0.8]);
		l.box(fp, [0, 6.95, -6.9], [1.6, 0.4, 1.4]); l.box(fp, [0, 7.5, -7.1], [1.5, 1.2, 1.2]);
		// support du soufflet, établi, étagères, tas de bois et de charbon
		l.box(poutre, [4.0, 0.98, -6.6], [3.2, 0.12, 1.6]); for (const [x, z] of [[2.6, -7.3], [5.4, -7.3], [2.6, -5.9], [5.4, -5.9]]) l.box(poutre, [x, 0.46, z], [0.22, 0.92, 0.22]);
		l.box(poutre, [F.etabli[0], 2.3, F.etabli[2]], [1.8, 0.2, 5.4]); for (const [dx, dz] of [[-0.7, -2.5], [0.7, -2.5], [-0.7, 2.5], [0.7, 2.5]]) l.box(poutre, [F.etabli[0] + dx, 1.1, F.etabli[2] + dz], [0.25, 2.2, 0.25]);
		l.box(poutre, [F.etabli[0] + 0.2, 0.5, F.etabli[2]], [1.4, 0.12, 5.0]);
		l.box(poutre, [X - 0.4, 4.6, 5.0], [0.8, 0.14, 3.0]); l.box(poutre, [-X + 0.4, 5.6, -6.0], [0.8, 0.14, 3.0]);
		for (let i = 0; i < 9; i++) l.add(poutre, cylindre(0.22, 0.22, 2.4, 7), [-7.6 + (i % 3) * 0.46, 0.24 + Math.floor(i / 3) * 0.42, -6.6 + (i % 2) * 0.1], [Math.PI / 2, 0, 0]);
		// tabouret
		l.add(poutre, cylindre(0.55, 0.55, 0.18, 10), [F.tabouret[0], 1.4, F.tabouret[2]]); for (let k = 0; k < 3; k++) {const a = k * 2.1; l.box(poutre, [F.tabouret[0] + Math.cos(a) * 0.35, 0.68, F.tabouret[2] + Math.sin(a) * 0.35], [0.14, 1.36, 0.14]);}
		// rue de nuit derrière la porte et la fenêtre : façades d'en face, sol
		const rue = matJeu("lr-rue", dalles2("lr-rue", ["#4a4c58", "#545664", "#40424e"], "#1a1a22", 4, 512, 0.3, 0.2), 4, {rug: 0.9});
		env.add(rue, boite(40, 0.2, 14), [0, -0.1, Z + 7.5]);
		for (let i = 0; i < 5; i++) {l.box(M.enduit(), [-14 + i * 7, 3.5, Z + 13], [6.4, 7, 1]); l.box(M.pilier(), [-14 + i * 7 - 3.1, 3.5, Z + 12.4], [0.4, 7, 0.4]);}
		return {obj: l.fusion(), env: env.fusion()};
	}, []);
	const vac = 1 + 0.08 * Math.sin(t * 9.3) + 0.06 * Math.sin(t * 15.7 + 1) + 0.05 * Math.sin(t * 4.1);
	const s = souffle ?? 0.5 + 0.5 * Math.sin(t * 1.6);
	const kB = braises * (0.85 + 0.3 * (1 - s));
	const ciel = mixC("#0c1a5a", "#8a98d8", aube);
	const bH = 0.2 + 0.7 * cl(bougie);
	const lamesR = useMemo(() => Array.from({length: 7}, (_, i) => ({z: -3.2 + i * 1.1, long: 0.62 + (i % 3) * 0.06, r: (i % 2 ? 0.04 : -0.03)})), []);
	return (
		<group>
			<Maillages lot={lots.obj} />
			<Maillages lot={lots.env} ombre={false} />
			{/* braises, flammes, lueur du foyer (vraie lumière orange vivante, à ombres) */}
			<Braises p={[0, 1.5, -6.6]} w={4.2} d={2.1} t={t} k={kB} />
			{[[-0.8, -6.4], [0.5, -6.8], [1.2, -6.2], [-0.2, -6.0]].map(([x, z], i) => <Flamme key={i} p={[x, 1.55, z]} s={(1.6 + (i % 2) * 0.6) * (0.6 + 0.6 * braises * (1 - s * 0.5))} t={t} g={i} couleur="#ff8a2a" />)}
			<Halo p={[0, 2.2, -6.4]} c="#ff7a2a" s={7} o={0.35 * braises} />
			<Point p={[0, 2.8, -5.6]} c="#ff8a3a" i={150 * vac * braises} portee={28} ombre />
			<Point p={[0, 1.4, -4.6]} c="#ff6a20" i={30 * vac * braises} portee={10} />
			<Poussiere centre={[0, 4.0, -6.4]} etendue={[2.6, 4, 1.6]} n={40} t={t * 3} c="#ffa040" taille={0.07} o={0.9 * braises} />
			{/* soufflet, enclume, bac, outils pendus, râtelier de lames, établi aux pots d'or */}
			<group position={F.soufflet}><Soufflet souffle={s} /></group>
			<group position={F.enclume}><Enclume dore={dore} /></group>
			<group position={F.bac}><BacTrempe t={t} vapeur={0.4} /></group>
			<group position={[X - 0.15, 4.5, -3.6]} rotation={[0, -Math.PI / 2, 0]}><RatelierOutils n={5} /></group>
			<group position={[X - 0.15, 4.5, -0.2]} rotation={[0, -Math.PI / 2, 0]}><RatelierOutils n={4} /></group>
			{lames && <group position={F.lames}>
				<mesh geometry={boite(0.3, 0.3, 8.2)} material={M.pilier()} position={[0, 0.2, 0]} castShadow />
				<mesh geometry={boite(0.3, 0.3, 8.2)} material={M.pilier()} position={[0, -2.6, 0]} castShadow />
				{lamesR.map((q, i) => <group key={i} position={[0.3, 0.1, q.z]} rotation={[Math.PI + q.r, 0, 0]}><LameNue long={q.long} /></group>)}
			</group>}
			<group position={F.etabli}>
				<group position={[0.1, 0.1, -1.8]}><PotPeinture /></group>
				<group position={[-0.3, 0.1, -1.0]}><PotPeinture s={0.8} plein={0.5} /></group>
				<group position={[0.3, 0.1, 0.0]}><PotPeinture s={0.7} plein={0.3} /></group>
				<group position={[0.1, 0.55, -1.8]} rotation={[0.3, 0, 0.2]}><Pinceau /></group>
				<group position={[-0.4, 0.16, 0.9]} rotation={[0, 0.4, Math.PI / 2]}><Pinceau /></group>
				<group position={[0.4, 0.16, 1.4]} rotation={[0, -0.6, Math.PI / 2]}><Pinceau s={0.8} c={null} /></group>
				{/* bougie qui raccourcit (bougie 1 → 0) */}
				<mesh material={matUni("#efe2c4", 0.7)} position={[-0.2, 0.1 + bH / 2, 2.0]}><cylinderGeometry args={[0.12, 0.13, bH, 10]} /></mesh>
				<mesh material={matUni("#d8c8a8", 0.8)} position={[-0.2, 0.12, 2.0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.3, 12]} /></mesh>
				{bougie > 0.02 && <><Flamme p={[-0.2, 0.1 + bH, 2.0]} s={0.7} t={t} g={3} /><Point p={[-0.2, 0.6 + bH, 2.0]} c="#ffb460" i={6} portee={6} /></>}
			</group>
			{/* trappe de cave (trappe 0 fermée … 1 ouverte, charnière côté −x) et le noir dessous */}
			<group position={F.trappe}>
				<mesh position={[0, -0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[2.2, 2.2]} /><meshBasicMaterial color="#030303" /></mesh>
				<group position={[-1.1, 0.04, 0]} rotation={[0, 0, -cl(trappe) * 1.9]}>
					<mesh geometry={boite(2.2, 0.12, 2.2)} material={M.plancher()} position={[1.1, 0, 0]} castShadow receiveShadow />
					{[-0.6, 0.6].map((z) => <mesh key={z} geometry={boite(2.0, 0.06, 0.18)} material={M.fer()} position={[1.1, 0.08, z]} />)}
					<mesh material={M.fer()} position={[1.9, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.18, 0.03, 5, 12]} /></mesh>
				</group>
			</group>
			{/* porte sur la rue (charnière x −5,3, s'ouvre vers l'intérieur) */}
			<group position={[-5.3, 0, Z - 0.05]} rotation={[0, -cl(porte) * 1.45, 0]}>
				<mesh geometry={boite(2.6, 4.55, 0.18)} material={matJeu("lr-porte", bois2("lr-porte", "#4a3020", 5), [1.3, 2.3])} position={[1.3, 2.28, -0.1]} castShadow receiveShadow />
				{[0.8, 3.6].map((y) => <mesh key={y} geometry={boite(2.5, 0.12, 0.05)} material={M.fer()} position={[1.3, y, -0.2]} />)}
			</group>
			{/* dehors : ciel bleu nuit (ou aube), lumière froide par la fenêtre et la porte */}
			<mesh position={[0, 8, Z + 20]}><planeGeometry args={[80, 30]} /><meshBasicMaterial color={ciel} toneMapped={false} side={THREE.DoubleSide} /></mesh>
			<LanternePapier p={[-8, 4.6, Z + 12]} k={1 - aube} s={0.8} lumiere={30} portee={14} />
			<Faisceau de={[6, 7, Z + 9]} vers={[2.2, 0.6, 2.5]} c={mixC("#5a78ff", "#c8b8ff", aube)} i={70 + 240 * aube} angle={16} portee={24} penombre={0.4} ombre />
			<Rayon de={[3.6, 3.8, Z + 0.3]} vers={[2.0, 0.3, 3.5]} c={mixC("#7a94ff", "#e0c8ff", aube)} r0={1.0} r1={1.8} o={0.35} />
			<Point p={[-4, 3, Z + 3]} c={mixC("#4a64e0", "#b0a8e8", aube)} i={18 + 40 * aube} portee={10} />
			{aube > 0.01 && <Point p={[2, 5.5, 2]} c="#a8b0e8" i={30 * aube} portee={16} />}
			<Point p={[0, H - 0.8, 4]} c="#5a6ad8" i={10} portee={14} />
			{rouge > 0.01 && <Point p={rougeP} c="#ff1a30" i={8 * rouge} portee={7} />}
		</group>
	);
};

// ================================================================ 3. chambre de Yuna (nuit)
export const ChambreLR: React.FC<{t: number; rouge?: number; rougeP?: V3; lune?: number}> = ({t, rouge = 0, rougeP = LR.chambre.genoux, lune = 1}) => {
	const C = LR.chambre, {X, Z, H} = C;
	const lots = useMemo(() => {
		const mur = matJeu("lr-ch-mur", enduit("lr-ch-mur", "#bdb3a0"), 3, {rug: 0.95});
		const bas = matJeu("lr-ch-bas", bois2("lr-ch-bas", "#3a2618", 6, 512, false), 2, {rug: 0.85});
		const poteau = matJeu("lr-ch-poteau", bois2("lr-ch-poteau", "#2a1a10", 2), [0.8, 3], {rug: 0.8});
		const sol = matJeu("lr-ch-tatami", tatami(), [2, 4], {rug: 0.95});
		const meuble = matJeu("lr-ch-meuble", bois2("lr-ch-meuble", "#5a3a24", 4), 2, {rug: 0.8});
		const l = new Lot(), env = new Lot();
		const FX = C.fenetre[0], FW = 2.6, FY = 2.3, FH = 2.3;
		env.add(mur, murPerce(2 * X, H, 0.4, [{x: FX, y: FY, w: FW, h: FH, carre: true}]), [0, 0, -Z - 0.2]);
		env.add(mur, murPerce(2 * X, H, 0.4), [0, 0, Z + 0.2]);
		env.add(mur, murPerce(2 * Z, H, 0.4, [{x: -1.5, y: 0, w: 2.4, h: 4.2, carre: true}]), [-X - 0.2, 0, 0], [0, Math.PI / 2, 0]);
		env.add(mur, murPerce(2 * Z, H, 0.4), [X + 0.2, 0, 0], [0, Math.PI / 2, 0]);
		env.add(sol, boite(2 * X, 0.2, 2 * Z), [0, -0.1, 0]);
		env.add(matJeu("lr-ch-plafond", bois2("lr-ch-plafond", "#3a2618", 8, 512, false), 2), boite(2 * X, 0.2, 2 * Z), [0, H + 0.1, 0]);
		for (let x = -X + 1; x < X; x += 1.6) l.box(poteau, [x, H - 0.12, 0], [0.22, 0.25, 2 * Z]);
		// soubassement de bois, poteaux d'angle et de fenêtre, poutre de linteau (nageshi) tout autour
		l.box(bas, [0, 0.55, -Z + 0.04], [2 * X, 1.1, 0.1]); l.box(bas, [0, 0.55, Z - 0.04], [2 * X, 1.1, 0.1]);
		for (const c of [-1, 1]) l.box(bas, [c * (X - 0.04), 0.55, 0], [0.1, 1.1, 2 * Z]);
		for (const [x, z] of [[-X + 0.15, -Z + 0.15], [X - 0.15, -Z + 0.15], [-X + 0.15, Z - 0.15], [X - 0.15, Z - 0.15], [FX - FW / 2 - 0.2, -Z + 0.12], [FX + FW / 2 + 0.2, -Z + 0.12]]) l.box(poteau, [x, H / 2, z], [0.3, H, 0.3]);
		l.box(poteau, [0, 4.4, -Z + 0.1], [2 * X, 0.26, 0.2]); l.box(poteau, [0, 4.4, Z - 0.1], [2 * X, 0.26, 0.2]);
		for (const c of [-1, 1]) l.box(poteau, [c * (X - 0.1), 4.4, 0], [0.2, 0.26, 2 * Z]);
		l.box(poteau, [FX, FY - 0.12, -Z + 0.15], [FW + 0.5, 0.18, 0.5]);
		// lit bas : socle de bois (y 0…0,5), futon (0,5…1,05)
		const [lx, , lz] = C.lit;
		l.box(meuble, [lx, 0.25, lz], [5.4, 0.5, 2.9]);
		// coffre cerclé de fer
		const [cx, , cz] = C.coffre; l.box(meuble, [cx, 0.6, cz], [1.8, 1.2, 1.1]); l.box(meuble, [cx, 1.25, cz], [1.9, 0.16, 1.2]);
		for (const d of [-0.6, 0.6]) l.box(M.fer(), [cx + d, 0.65, cz], [0.1, 1.25, 1.16]);
		// porte coulissante (fusuma) dans son rail, chevilles du sabre de bois
		l.box(poteau, [-X + 0.1, 4.25, -1.5], [0.2, 0.15, 2.6]);
		for (const z of [-0.4, 1.2]) l.box(poteau, [X - 0.12, C.bokken[1] - 0.12, z], [0.24, 0.12, 0.12]);
		return {obj: l.fusion(), env: env.fusion()};
	}, []);
	const [lx, , lz] = C.lit, FX = C.fenetre[0];
	const papier = matJeu("lr-ch-shoji", shoji("chambre", 4, 4, true), [2.6, 2.3], {rug: 0.95, emissif: 0.55 * lune + 0.05});
	const fusuma = matJeu("lr-ch-fusuma", shoji("fusuma", 2, 3), [2.4, 4.0], {rug: 0.95, emissif: 0.02});
	const couv = matJeu("lr-ch-couv", jeuLR("couv-yuna", 256, 256, (c, h, r) => {
		c.fillStyle = "#26305a"; c.fillRect(0, 0, 256, 256);
		for (let i = 0; i < 9; i++) for (let k = 0; k < 9; k++) {c.strokeStyle = "rgba(220,214,196,0.55)"; c.lineWidth = 2; c.beginPath(); c.arc(i * 32 + (k % 2) * 16, k * 32, 12, Math.PI, 0); c.stroke();}
		for (let i = 0; i < 2000; i++) {c.fillStyle = `rgba(0,0,0,${r() * 0.12})`; c.fillRect(r() * 256, r() * 256, 1, 2);} void h;
	}, 1), [1.6, 1.6], {rug: 1});
	return (
		<group>
			<Maillages lot={lots.obj} />
			<Maillages lot={lots.env} ombre={false} />
			{/* futon, oreiller, couverture rejetée sur la moitié droite */}
			<mesh geometry={boite(5.0, 0.55, 2.6)} material={matUni("#d8d2c4", 0.95)} position={[lx, 0.78, lz]} castShadow receiveShadow />
			<mesh material={matUni("#cfc6b4", 0.95)} position={[lx - 1.9, 1.2, lz]} scale={[0.55, 0.22, 0.9]} castShadow><sphereGeometry args={[1, 12, 8]} /></mesh>
			<mesh geometry={boite(2.8, 0.3, 2.75)} material={couv} position={[lx + 1.2, 1.18, lz + 0.05]} rotation={[0.03, 0.06, -0.04]} castShadow receiveShadow />
			<mesh geometry={boite(1.2, 0.22, 2.4)} material={couv} position={[lx + 0.1, 1.15, lz + 0.2]} rotation={[0, 0.25, 0.12]} castShadow receiveShadow />
			{/* fenêtre de papier : la lune et l'ombre d'une branche de pin derrière */}
			<mesh material={papier} position={[FX, 3.45, -Z + 0.06]}><planeGeometry args={[2.6, 2.3]} /></mesh>
			<mesh material={fusuma} position={[-X + 0.08, 2.1, -1.5]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[2.4, 4.2]} /></mesh>
			<group position={[C.bokken[0] - 0.12, C.bokken[1], C.bokken[2]]} rotation={[0, 0, Math.PI / 2]}><group rotation={[Math.PI / 2, 0, 0]}><Bokken p={[0, -1.7, 0]} /></group></group>
			{/* lanterne de sol (andon) éteinte, bol d'eau */}
			<group position={[2.6, 0, -1.2]}>
				<mesh geometry={boite(0.8, 0.1, 0.8)} material={matUni("#2a1a10", 0.8)} position={[0, 0.05, 0]} />
				<mesh material={matJeu("lr-andon", shoji("andon", 2, 3), [0.7, 1.2], {rug: 0.95, emissif: 0.03})} position={[0, 0.75, 0]}><boxGeometry args={[0.7, 1.2, 0.7]} /></mesh>
			</group>
			{/* lumière de lune : faisceau froid par la fenêtre sur le lit et le sol, rayon visible, rebonds bleus sans ombre */}
			<Faisceau de={[FX + 2.5, 8.5, -Z - 9]} vers={[lx + 0.6, 0.8, lz + 2.2]} c="#7a98ff" i={120 * lune} angle={13} portee={26} penombre={0.45} ombre />
			<Rayon de={[FX, 3.6, -Z - 0.2]} vers={[lx + 0.8, 0.9, lz + 2.4]} c="#9ab0ff" r0={1.1} r1={1.7} o={0.45 * lune} />
			<Poussiere centre={[FX - 0.6, 2.4, -2.2]} etendue={[2.6, 2.4, 2.6]} n={70} t={t} c="#c8d4ff" taille={0.045} o={0.5} />
			<Point p={[0, H - 0.6, 1.0]} c="#5a6ad0" i={8} portee={10} />
			<Point p={[-3.5, 2.5, 2.5]} c="#6a78e0" i={5} portee={8} />
			{rouge > 0.01 && <>
				<Point p={rougeP} c="#ff1a30" i={1.4 * rouge} portee={4.5} />
				<Point p={[rougeP[0] + 1.5, 0.4, rougeP[2] + 1.6]} c="#ff2036" i={1.8 * rouge} portee={4.5} />
			</>}
		</group>
	);
};

// ================================================================ 4. souvenir : la nuit rouge (maison des parents)
/** Papier de la porte coulissante éclairé en rouge par derrière, avec l'ombre d'une lame levée (et du poing qui la tient) ;
 *  `a` = angle de la lame (0 = basse, 1 = levée haut) ; textures mises en cache par pas de 1/12. */
const cacheOmbre = new Map<number, THREE.Texture>();
const texOmbreLame = (a: number) => {
	const q = Math.round(cl(a) * 12) / 12; let tx = cacheOmbre.get(q); if (tx) return tx;
	const c = document.createElement("canvas"); c.width = 256; c.height = 640; const g = c.getContext("2d")!;
	const d = g.createRadialGradient(170, 220, 10, 150, 300, 420); d.addColorStop(0, "#ffd0c8"); d.addColorStop(0.25, "#ff7a70"); d.addColorStop(0.7, "#b8202a"); d.addColorStop(1, "#4a0610");
	g.fillStyle = d; g.fillRect(0, 0, 256, 640);
	// ombre floue d'un adulte debout derrière la porte (tête, épaules, corps) dont le bras levé tient un sabre ; la lame, elle, reste rouge vive
	const th = THREE.MathUtils.lerp(-0.45, -1.3, q), hx = 168, hy = THREE.MathUtils.lerp(330, 190, q), L = 190;
	g.save(); g.filter = "blur(4px)"; g.fillStyle = "rgba(20,0,4,0.92)";
	g.beginPath(); g.ellipse(112, 190, 34, 40, 0, 0, 7); g.fill();                       // tête
	g.beginPath(); g.moveTo(40, 640); g.lineTo(52, 300); g.quadraticCurveTo(112, 236, 172, 300); g.lineTo(196, 640); g.closePath(); g.fill();   // épaules et corps
	g.lineWidth = 26; g.lineCap = "round"; g.strokeStyle = "rgba(20,0,4,0.92)";
	g.beginPath(); g.moveTo(160, 310); g.lineTo(hx, hy); g.stroke();                       // bras levé
	g.beginPath(); g.arc(hx, hy, 17, 0, 7); g.fill();                                      // poing
	g.restore();
	g.save(); g.shadowColor = "#ff1a2a"; g.shadowBlur = 16; g.strokeStyle = "#ff3040"; g.lineWidth = 9; g.lineCap = "round";
	g.beginPath(); g.moveTo(hx, hy); g.quadraticCurveTo(hx + Math.cos(th) * L * 0.55, hy + Math.sin(th) * L * 0.55 - 6, hx + Math.cos(th) * L, hy + Math.sin(th) * L); g.stroke();
	g.strokeStyle = "#ffd8d0"; g.lineWidth = 3; g.shadowBlur = 0; g.stroke(); g.restore();
	// treillis du papier par-dessus
	g.fillStyle = "rgba(30,6,6,0.8)";
	for (let i = 0; i <= 2; i++) g.fillRect(Math.min(250, i * 128) - 4, 0, 8, 640);
	for (let k = 0; k <= 5; k++) g.fillRect(0, Math.min(634, k * 128) - 4, 256, 8);
	tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; cacheOmbre.set(q, tx); return tx;
};
/** v6 (21/12/2026, a43 p1) : papier éclairé en blanc chaud/orange par derrière, ombre noire nette de l'adulte, lame à cœur clair et halo rouge épais ;
 *  `a` = 0…1 (basse → levée), le geste « abat » se commande en rebaissant `a`. */
const cacheOmbre6 = new Map<number, THREE.Texture>();
const texOmbreLame6 = (a: number) => {
	const q = Math.round(cl(a) * 16) / 16; let tx = cacheOmbre6.get(q); if (tx) return tx;
	const c = document.createElement("canvas"); c.width = 256; c.height = 640; const g = c.getContext("2d")!;
	const d = g.createRadialGradient(170, 240, 10, 150, 320, 430); d.addColorStop(0, "#fff6e0"); d.addColorStop(0.3, "#ffd08a"); d.addColorStop(0.7, "#e8742a"); d.addColorStop(1, "#7a2a12");
	g.fillStyle = d; g.fillRect(0, 0, 256, 640);
	const th = THREE.MathUtils.lerp(-0.25, -1.35, q), hx = 168, hy = THREE.MathUtils.lerp(340, 180, q), L = 230;
	g.save(); g.filter = "blur(2px)"; g.fillStyle = "rgba(8,0,2,0.97)";
	g.beginPath(); g.ellipse(112, 190, 34, 40, 0, 0, 7); g.fill();
	g.beginPath(); g.moveTo(40, 640); g.lineTo(52, 300); g.quadraticCurveTo(112, 236, 172, 300); g.lineTo(196, 640); g.closePath(); g.fill();
	g.lineWidth = 26; g.lineCap = "round"; g.strokeStyle = "rgba(8,0,2,0.97)";
	g.beginPath(); g.moveTo(160, 310); g.lineTo(hx, hy); g.stroke();
	g.beginPath(); g.arc(hx, hy, 17, 0, 7); g.fill();
	g.restore();
	const lame = () => {g.beginPath(); g.moveTo(hx, hy); g.quadraticCurveTo(hx + Math.cos(th) * L * 0.55, hy + Math.sin(th) * L * 0.55 - 6, hx + Math.cos(th) * L, hy + Math.sin(th) * L); g.stroke();};
	g.save(); g.lineCap = "round"; g.shadowColor = "#ff1a2a"; g.shadowBlur = 40; g.strokeStyle = "rgba(255,30,50,0.85)"; g.lineWidth = 34; lame();
	g.shadowBlur = 14; g.strokeStyle = "#ff3040"; g.lineWidth = 18; lame();
	g.shadowBlur = 0; g.strokeStyle = "#fff4ec"; g.lineWidth = 6; lame(); g.restore();
	g.fillStyle = "rgba(40,10,6,0.55)";
	for (let i = 0; i <= 2; i++) g.fillRect(Math.min(250, i * 128) - 3, 0, 6, 640);
	for (let k = 0; k <= 5; k++) g.fillRect(0, Math.min(637, k * 128) - 3, 256, 6);
	tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; cacheOmbre6.set(q, tx); return tx;
};
let TEX_SHOJI_CHAUD: THREE.Texture | null = null;
const shojiChaud = () => {
	if (TEX_SHOJI_CHAUD) return TEX_SHOJI_CHAUD;
	const c = document.createElement("canvas"); c.width = 256; c.height = 640; const g = c.getContext("2d")!;
	const d = g.createRadialGradient(0, 240, 10, 60, 300, 420); d.addColorStop(0, "#fff6e0"); d.addColorStop(0.45, "#ffc880"); d.addColorStop(1, "#8a3a18");
	g.fillStyle = d; g.fillRect(0, 0, 256, 640); g.fillStyle = "rgba(40,10,6,0.55)";
	for (let i = 0; i <= 2; i++) g.fillRect(Math.min(250, i * 128) - 3, 0, 6, 640);
	for (let k = 0; k <= 5; k++) g.fillRect(0, Math.min(637, k * 128) - 3, 256, 6);
	TEX_SHOJI_CHAUD = new THREE.CanvasTexture(c); TEX_SHOJI_CHAUD.colorSpace = THREE.SRGBColorSpace; return TEX_SHOJI_CHAUD;
};
/** Couloir de la maison des parents, la nuit ; derrière la porte de papier, une lame rouge levée projette son ombre sur le papier
 *  et la lumière rouge passe par l'entrebâillement jusque sur le mur d'en face. `rouge` 0…1 = force du rouge (au-delà de 0,7 il
 *  envahit le couloir), `lame` 0…1 = la lame se lève, `ouvert` 0…1 = entrebâillement (le panneau de gauche glisse). */
export const MaisonLR: React.FC<{t: number; rouge?: number; lame?: number; ouvert?: number; chaud?: boolean}> = ({t, rouge = 0.7, lame = 1, ouvert = 0.35, chaud = false}) => {
	const lots = useMemo(() => {
		const mur = matJeu("lr-m-mur", enduit("lr-m-mur", "#c8bea8"), 3, {rug: 0.95});
		const bois = matJeu("lr-m-bois", bois2("lr-m-bois", "#3a2618", 3), [0.8, 3], {rug: 0.8});
		const l = new Lot();
		// couloir (murs qui PROJETTENT leurs ombres : la lumière rouge ne passe que par l'entrebâillement)
		l.add(mur, murPerce(18, 5.6, 0.4, [{x: 2, y: 0, w: 3.6, h: 4.4, carre: true}]), [0, 0, -2.7]);
		l.add(mur, murPerce(18, 5.6, 0.4), [0, 0, 2.7]);
		for (const c of [-1, 1]) l.add(mur, murPerce(5.4, 5.6, 0.4, c < 0 ? [{x: 0, y: 2.0, w: 1.6, h: 1.8, carre: true}] : []), [c * 9.2, 0, 0], [0, Math.PI / 2, 0]);
		l.add(M.plancher(), boite(18.4, 0.2, 5.4), [0, -0.1, 0]);
		l.add(matJeu("lr-m-plafond", bois2("lr-m-plafond", "#2e1e14", 8, 512, false), 2), boite(18.4, 0.2, 5.8), [0, 5.7, 0]);
		for (let x = -8; x <= 8; x += 2.6) {if (Math.abs(x - 2) > 2.2) l.box(bois, [x, 2.8, -2.45], [0.24, 5.6, 0.14]); l.box(bois, [x + 0.6, 2.8, 2.45], [0.24, 5.6, 0.14]);}
		l.box(bois, [0, 4.8, -2.45], [18, 0.22, 0.16]); l.box(bois, [0, 4.5, 2.45], [18, 0.22, 0.16]); l.box(bois, [0, 0.12, 2.48], [18, 0.24, 0.1]);
		for (const c of [-1, 1]) l.box(bois, [2 + c * 1.92, 2.2, -2.5], [0.24, 4.4, 0.6]);
		l.box(bois, [2, 4.55, -2.5], [4.1, 0.3, 0.6]); l.box(bois, [2, 0.04, -2.5], [3.6, 0.08, 0.6]);
		// chambre des parents (derrière)
		l.add(mur, murPerce(12, 5.6, 0.4), [2, 0, -10.2]);
		for (const c of [-1, 1]) l.add(mur, murPerce(7.6, 5.6, 0.4), [2 + c * 6, 0, -6.4], [0, Math.PI / 2, 0]);
		l.add(M.plancher(), boite(12, 0.2, 7.6), [2, -0.1, -6.4]);
		l.add(bois, boite(12, 0.2, 7.6), [2, 5.7, -6.4]);
		return l.fusion();
	}, []);
	const k = cl(rouge), gap = 0.45 + 0.9 * cl(ouvert) + 0.5 * cl((k - 0.7) / 0.3);
	const pul = 1 + 0.06 * Math.sin(t * 7) + 0.04 * Math.sin(t * 13);
	const papierOmbre = useMemo(() => new THREE.MeshBasicMaterial({toneMapped: false}), []);
	papierOmbre.map = chaud ? texOmbreLame6(lame) : texOmbreLame(lame); papierOmbre.color.setScalar(chaud ? 0.3 + 0.95 * k * pul : 0.25 + 1.05 * k * pul); papierOmbre.needsUpdate = true;
	const papier = useMemo(() => new THREE.MeshBasicMaterial({toneMapped: false}), []);
	papier.map = chaud ? shojiChaud() : shojiRouge(); papier.needsUpdate = true;
	papier.color.setScalar(chaud ? 0.3 + 0.9 * k * pul : 0.2 + 0.9 * k * pul);
	return (
		<group>
			{lots.map(({m, g}, i) => <mesh key={i} geometry={g} material={m} castShadow receiveShadow />)}
			{/* porte de papier : le panneau de gauche glisse derrière celui de droite (entrebâillement à gauche du cadre), l'ombre de la lame sur celui de droite */}
			<mesh material={papier} position={[0.2 + 0.9 + gap, 2.2, -2.44]} castShadow><boxGeometry args={[1.8, 4.4, 0.06]} /></mesh>
			<mesh material={papierOmbre} position={[2.9, 2.2, -2.36]} castShadow><boxGeometry args={[1.8, 4.4, 0.06]} /></mesh>
			{/* la lame rouge (cachée), vraie lumière à ombres, et le fond de la chambre teinté */}
			<Point p={[1.2, 3.0, -6.0]} c="#ff1424" i={60 * k * pul} portee={14} ombre taille={1024} biais={-0.006} />
			<mesh position={[2, 2.4, -9.95]}><planeGeometry args={[10, 5]} /><meshBasicMaterial color={new THREE.Color("#ff1020").multiplyScalar(0.12 * k)} toneMapped={false} /></mesh>
			{/* clair de lune froid au bout du couloir (fenêtre du mur x −9) pour garder la petite fille lisible */}
			<Faisceau de={[-14, 6, 0]} vers={[-2, 0.5, 0]} c="#6a7cd8" i={45} angle={18} portee={26} penombre={0.6} />
			<Point p={[-4, 4.6, 0.5]} c="#4a58b0" i={7} portee={10} />
			<mesh position={[-9.45, 2.9, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[1.6, 1.8]} /><meshBasicMaterial color="#2a3a8a" toneMapped={false} /></mesh>
			{/* reflet rouge du papier sur le couloir (sans ombre), qui envahit tout au-delà de rouge 0,7 */}
			<Point p={[2.4, 2.4, -1.4]} c="#ff2030" i={(4 + 35 * cl((k - 0.7) / 0.3)) * k} portee={9} />
		</group>
	);
};
let TEX_SHOJI_ROUGE: THREE.Texture | null = null;
const shojiRouge = () => {
	if (TEX_SHOJI_ROUGE) return TEX_SHOJI_ROUGE;
	const c = document.createElement("canvas"); c.width = 256; c.height = 640; const g = c.getContext("2d")!;
	const d = g.createRadialGradient(256, 240, 10, 200, 300, 400); d.addColorStop(0, "#ff8a80"); d.addColorStop(0.5, "#c02430"); d.addColorStop(1, "#40060e");
	g.fillStyle = d; g.fillRect(0, 0, 256, 640); g.fillStyle = "rgba(30,6,6,0.8)";
	for (let i = 0; i <= 2; i++) g.fillRect(Math.min(250, i * 128) - 4, 0, 8, 640);
	for (let k = 0; k <= 5; k++) g.fillRect(0, Math.min(634, k * 128) - 4, 256, 8);
	TEX_SHOJI_ROUGE = new THREE.CanvasTexture(c); TEX_SHOJI_ROUGE.colorSpace = THREE.SRGBColorSpace; return TEX_SHOJI_ROUGE;
};

// ================================================================ lumières
const face = (c: string, i: number) => ({c, i, az: 0, el: 8});
const lerp = THREE.MathUtils.lerp;
const ECL_COUR_LR: P = {amb: "jour", ciel: [[0, "#3670d4"], [0.5, "#86b4ee"], [0.82, "#f2dcc0"], [1, "#ffc890"]], brume: ["#eed8c0", 140, 680], hemi: ["#bccbff", "#c49a72", 1.35],
	soleil: {c: "#ffd090", i: 3.6, dir: [24, 15, 26], ombre: 42}, face: face("#ffe2cc", 3.5), ombreSoleil: true, etal: {expo: 1.18, ombres: ["#4a4a9a", 0.04], lumieres: ["#ffd8a0", 0.05]}};
export const ECL_LR = {
	/** Cour de l'école au matin : soleil doré bas venu de l'est (côté +x, devant), ciel bleu qui pâlit en pêche, ombres bleutées. */
	cour: ECL_COUR_LR,
	/** « Rouge. Devant toute l'école. » : k = 0…1, toute la cour vire au néon rouge (à combiner avec `props: {rouge: k, rougeP}` du lieu). */
	courRouge: (k: number): P => {const q = 0.28 * k; return {...ECL_COUR_LR,
		ciel: [[0, mixC("#3670d4", "#6a1a2a", q)], [0.5, mixC("#86b4ee", "#a04a5a", q)], [0.82, mixC("#f2dcc0", "#d88890", q)], [1, mixC("#ffc890", "#ff6a6a", q)]],
		brume: [mixC("#eed8c0", "#a04050", q), 140, 680], hemi: [mixC("#bccbff", "#ff7a86", q), mixC("#c49a72", "#7a3a40", q), lerp(1.35, 1.15, k)],
		soleil: {c: mixC("#ffd090", "#ff8a7a", q), i: lerp(3.6, 2.6, k), dir: [24, 15, 26], ombre: 42},
		face: face(mixC("#ffe2cc", "#ff8a8a", q * 1.2), lerp(3.5, 3.0, k)), cle: k > 0.3 ? {c: "#ff6a6e", el: -14, i: 1.2} : undefined,
		etal: {expo: 1.18, sat: 0.2 + 0.08 * k, balance: mixC("#ffffff", "#ffe0e0", 0.5 * k), ombres: [mixC("#4a4a9a", "#6a1a3a", q), 0.04], lumieres: [mixC("#ffd8a0", "#ff8a90", q), 0.05]}};},
	/** Cour au crépuscule (l'élève rouge traîné vers la grille) : heure dorée basse, ombres longues. */
	courSoir: {amb: "crepuscule", ciel: [[0, "#2a4ab8"], [0.55, "#8a90d8"], [0.85, "#f0a890"], [1, "#ff9a60"]], brume: ["#d8a898", 100, 520], hemi: ["#9aa0f0", "#8a5040", 0.6],
		soleil: {c: "#ffa060", i: 3.8, dir: [-30, 8, 10], ombre: 45}, face: face("#ffd4c0", 3), ombreSoleil: true, etal: {expo: 1.14}} as P,
	/** Cour la nuit (veille de la cérémonie) : bleu nuit, lanternes allumées (props `nuit: 1` du lieu). */
	courNuit: {amb: "nuit", ciel: [[0, "#040a40"], [0.5, "#0c2084"], [0.9, "#1c3ab4"], [1, "#2a48c0"]], brume: ["#1a2a90", 90, 420], hemi: ["#7a84d8", "#1a2050", 0.65],
		soleil: {c: "#b0c0ff", i: 2.2, dir: [-14, 22, 18], ombre: 42}, face: face("#b8bcff", 0.8), etal: {expo: 1.05}} as P,
	/** Forge la nuit : braises orange vivantes contre le bleu nuit de la fenêtre et de la porte. */
	forge: {amb: "bougies", ciel: "#0a0c1e", brume: ["#140a08", 40, 120], hemi: ["#ff9a58", "#160c0a", 0.4], soleil: {i: 0},
		face: face("#ffc8a0", 0.25), etal: {expo: 1.6, sat: 0.2, ombres: ["#1a1430", 0.04], lumieres: ["#ffc080", 0.06]}} as P,
	/** Forge éclairée par la lame rouge (k = 0…1, avec `props: {rouge: k, rougeP}`) : le rouge gagne sur l'orange. */
	forgeRouge: (k: number): P => ({...ECL_LR_BASE.forge, hemi: [mixC("#ff9a58", "#ff6a5a", 0.15 * k), "#160c0a", 0.4], face: face(mixC("#ffc8a0", "#ff9a88", 0.15 * k), 0.3 + 0.1 * k), cle: undefined,
		etal: {expo: 1.6, sat: 0.2 + 0.05 * k, ombres: [mixC("#1a1430", "#2a0e24", k), 0.04], lumieres: [mixC("#ffc080", "#ff8a80", 0.4 * k), 0.06]}}),
	/** Forge à l'aube (« Un aveugle qui peint à l'or ») : avec `props: {aube: 1, braises: 0.35}` ; lumière bleu pâle par la fenêtre. */
	forgeAube: {amb: "bougies", ciel: "#3a4a8a", brume: ["#2a2a40", 40, 140], hemi: ["#b8c4ff", "#2a2028", 0.9], soleil: {i: 0},
		face: face("#d8dcff", 1.2), etal: {expo: 1.85, sat: 0.12, ombres: ["#1a2048", 0.05], lumieres: ["#ffe0c0", 0.04]}} as P,
	/** Chambre de Yuna la nuit : noir bleu, clair de lune par la fenêtre de papier. */
	chambre: {amb: "nuit", ciel: "#040820", brume: ["#0a1040", 30, 120], hemi: ["#5a66c0", "#0a0c24", 0.35], soleil: {c: "#9ab0ff", i: 0.6, dir: [6, 14, -18], ombre: 10},
		face: face("#a8b0ff", 0.6), etal: {expo: 1.2, sat: 0.25, contraste: 0.06}} as P,
	/** Chambre, la lame rouge allumée sur les genoux (k = 0…1, avec `props: {rouge: k}`) : visage éclairé en rouge par en dessous. */
	chambreRouge: (k: number): P => ({...ECL_LR_BASE.chambre, cleAuto: false, cle: {c: mixC("#c8d0ff", "#ffb0a8", 0.25 * k), i: 1.8, az: -20, el: lerp(30, 14, k), r: 0.6},
		face: face("#b8c0ff", 0.8), contre: {c: "#6a80ff", i: 2.6, az: 160, el: 30},
		etal: {expo: 1.25, sat: 0.25 + 0.05 * k, contraste: 0.06, ombres: [mixC("#0a1050", "#1a0a30", k), 0.05], lumieres: [mixC("#d0d8ff", "#ffa0a8", 0.4 * k), 0.05]}}),
	/** Souvenir de la nuit rouge : désaturé, vignette forte, le rouge reste (k = invasion du rouge, avec `props: {rouge: k}`). */
	souvenir: (k: number): P => ({amb: "nuit", ciel: "#05040a", brume: ["#0a0608", 20, 80], hemi: ["#4a4a70", "#0a0608", 0.45], soleil: {i: 0},
		face: face(mixC("#b0b4e0", "#ff8a90", 0.5 * k), 0.7), etal: {expo: 1.3 + 0.1 * k, sat: -0.3 + 0.1 * k, vignette: 0.6, contraste: 0.1, ombres: ["#1a0a10", 0.05], lumieres: ["#ffb0a8", 0.04]}}),
	/** Remparts de nuit en bleu froid (`LIEUX.terrasse` de LieuNuit, plan « Bleu : tu gardes les remparts »). */
	remparts: {amb: "nuit", ciel: [[0, "#020a3a"], [0.5, "#0a2490"], [0.85, "#1a3cc8"], [1, "#2a4ee0"]], brume: ["#1a2ca8", 200, 800], hemi: ["#6a84f0", "#0a1450", 0.75],
		soleil: {c: "#a8c0ff", i: 2.6, dir: [-10, 16, 12], ombre: 30}, face: face("#b0c4ff", 0.8), etal: {expo: 1.0, sat: 0.35, balance: "#c4d2ff", ombres: ["#0a1a7a", 0.06], lumieres: ["#c8dcff", 0.04]}} as P,
	/** Salle du trône en or (`LIEUX.dvTrone`, plan « Or : tu sers le roi ») : celle de « La deuxième vie », plus chaude et saturée. */
	trone: {amb: "salle", ciel: "#1a0e04", brume: ["#4a2a0e", 70, 200], hemi: ["#ffe8c8", "#6a5a50", 0.8], soleil: {c: "#ffe4b8", i: 2.3, dir: [-14, 26, 10], ombre: 40},
		face: face("#ffeede", 0.9), etal: {expo: 1.15, sat: 0.28, balance: "#fff8ee", ombres: ["#4a3a30", 0.04], lumieres: ["#ffd890", 0.05], pastel: 0.1}} as P,
};
const ECL_LR_BASE = ECL_LR;

/** Registre (ajouté à `LIEUX` de Decors4). */
export const LIEUX_LR = {
	lrCour: {O: LR.cour.O, Comp: CourLR, ecl: ECL_LR.cour},
	lrForge: {O: LR.forge.O, Comp: ForgeLR, ecl: ECL_LR.forge},
	lrChambre: {O: LR.chambre.O, Comp: ChambreLR, ecl: ECL_LR.chambre},
	lrMaison: {O: LR.maison.O, Comp: MaisonLR, ecl: ECL_LR.souvenir(0.6)},
};
void ADDITIF; void rad;
