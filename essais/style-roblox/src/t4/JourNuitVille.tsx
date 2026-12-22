// « Le jour et la nuit » (v18) : la ville statique (maisons à colombages, quais, balustrades, pont en arche, boulangerie, mobilier de
// quai) construite une seule fois (`construireVille`) et fusionnée par matière. Les parties qui vivent (linge, roseaux, phare,
// lanternes, neige) sont dans `LieuJourNuit.tsx`. Repères et dimensions : `JourNuitBase.ts`.
import React, {useMemo} from "react";
import * as THREE from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type {V3} from "./Decor4";
import {Lot, boite, cylindre, murPerce} from "./Archi4";
import {alea, nuance, toile} from "./Tex4";
import {ardoises, bois2, dalles2, enduit, jeu, matJeu, matUni, mouchete, pierre2, tuiles} from "./Mat4";
import {JN, WY, solBerge} from "./JourNuitBase";

const rad = THREE.MathUtils.degToRad;
export type Mats = Record<string, THREE.Material>;

// ================================================================ matières
const PLATRES = ["#f0e0b0", "#e8b858", "#eecb74", "#f4ead2", "#e2c288", "#f2d888", "#eccf98"];
const VOLETS = ["#3f5f7a", "#3a6a50", "#8a3a34", "#a88a3a", "#4a4a62", "#2f6a6a"];
const FLEURS = ["#e8325a", "#ff6aa0", "#f6d23a", "#fff4ea", "#c44ad8", "#ff8a32"];
/** Pan de bois sur crépi : une travée × un étage (5,4 × 8,4 unités) ; poteaux à gauche, sablières en bas et en haut, lisse d'appui au milieu, croix ou décharges. */
const colombage = (cle: string, platre: string, variante: number) => jeu(`jn-col-${cle}-${variante}`, 512, 800, (c, h, r) => {
	c.fillStyle = platre; c.fillRect(0, 0, 512, 800); h.fillStyle = "rgb(140,140,140)"; h.fillRect(0, 0, 512, 800);
	for (let i = 0; i < 70; i++) {
		const x = r() * 512, y = r() * 800, rx = 20 + r() * 80, ry = 14 + r() * 60, clair = r() < 0.5;
		c.fillStyle = clair ? `rgba(255,248,230,${0.03 + r() * 0.05})` : `rgba(80,50,20,${0.03 + r() * 0.06})`; c.beginPath(); c.ellipse(x, y, rx, ry, r() * 3, 0, 7); c.fill();
	}
	mouchete(c, h, 0, 0, 512, 800, 5000, r, 0.1, 2);
	const bois = (x0: number, y0: number, x1: number, y1: number, e: number) => {
		for (const [g, col] of [[c, "#3a2616"], [h, "rgb(225,225,225)"]] as [CanvasRenderingContext2D, string][]) {g.strokeStyle = col; g.lineWidth = e; g.lineCap = "butt"; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();}
		c.strokeStyle = "rgba(255,220,170,0.10)"; c.lineWidth = 2; c.beginPath(); c.moveTo(x0 + 3, y0 + 3); c.lineTo(x1 + 3, y1 + 3); c.stroke();
		for (let k = 0; k < 6; k++) {c.strokeStyle = "rgba(0,0,0,0.25)"; c.lineWidth = 1; const t = r(); c.beginPath(); c.moveTo(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t); c.lineTo(x0 + (x1 - x0) * Math.min(1, t + 0.2), y0 + (y1 - y0) * Math.min(1, t + 0.2)); c.stroke();}
	};
	bois(17, 0, 17, 800, 34); bois(0, 783, 512, 783, 34); bois(0, 17, 512, 17, 34); bois(0, 395, 512, 395, 26);
	if (variante === 0) {bois(34, 410, 500, 40, 24); bois(500, 410, 34, 40, 24);}
	else if (variante === 1) {bois(34, 770, 300, 410, 24); bois(300, 410, 500, 770, 20); bois(256, 34, 256, 395, 22);}
	else {bois(34, 770, 150, 640, 22); bois(500, 770, 380, 640, 22); bois(34, 410, 150, 540, 22); bois(500, 410, 380, 540, 22); bois(34, 380, 130, 260, 22); bois(500, 380, 400, 260, 22);}
}, 2);

const herbeJeu = () => jeu("jn-herbe", 512, 512, (c, h, r) => {
	c.fillStyle = "#3d5a2e"; c.fillRect(0, 0, 512, 512); h.fillStyle = "rgb(128,128,128)"; h.fillRect(0, 0, 512, 512);
	for (let i = 0; i < 160; i++) {const x = r() * 512, y = r() * 512, k = r(); c.fillStyle = k < 0.4 ? `rgba(40,70,28,${0.08 + r() * 0.12})` : k < 0.75 ? `rgba(120,150,60,${0.07 + r() * 0.1})` : `rgba(150,130,70,${0.05 + r() * 0.07})`; c.beginPath(); c.ellipse(x, y, 14 + r() * 50, 10 + r() * 36, r() * 3, 0, 7); c.fill();}
	for (let i = 0; i < 2600; i++) {const x = r() * 512, y = r() * 512, l = 4 + r() * 10; c.strokeStyle = r() < 0.5 ? "rgba(30,60,24,0.35)" : "rgba(150,180,80,0.3)"; c.lineWidth = 1.3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - 0.5) * 5, y - l); c.stroke();}
	mouchete(c, h, 0, 0, 512, 512, 4000, r, 0.1, 2);
}, 2);
const herbeJeu2 = () => jeu("jn-herbe2", 1024, 1024, (c, h, r) => {
	// herbe de la berge : fond vert-or, grandes plages de teinte douces, puis des milliers de brins fins (carreau de 7 unités : un brin ≈ 3 px à 17 de distance)
	c.fillStyle = "#788a42"; c.fillRect(0, 0, 1024, 1024); h.fillStyle = "rgb(128,128,128)"; h.fillRect(0, 0, 1024, 1024);
	for (let i = 0; i < 90; i++) {const x = r() * 1024, y = r() * 1024, k = r(); c.fillStyle = k < 0.45 ? `rgba(70,104,40,${0.10 + r() * 0.1})` : k < 0.8 ? `rgba(150,170,70,${0.08 + r() * 0.1})` : `rgba(190,170,90,${0.06 + r() * 0.08})`; c.beginPath(); c.ellipse(x, y, 40 + r() * 110, 30 + r() * 80, r() * 3, 0, 7); c.fill();}
	const COUL = ["#4a6428", "#587430", "#6a7e38", "#82924a", "#a0a458", "#b8b068", "#c8b878", "#627a34"];
	for (let i = 0; i < 9000; i++) {
		const x = r() * 1024, y = r() * 1024, l = 10 + r() * 26, a = -Math.PI / 2 + (r() - 0.5) * 0.9, k = r();
		c.strokeStyle = COUL[Math.floor(k * COUL.length)]; c.globalAlpha = 0.55 + r() * 0.4; c.lineWidth = 1.2 + r() * 1.6;
		c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + (r() - 0.5) * 5, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke();
		h.strokeStyle = r() < 0.5 ? "rgb(190,190,190)" : "rgb(70,70,70)"; h.globalAlpha = 0.5; h.lineWidth = 1.5; h.beginPath(); h.moveTo(x, y); h.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); h.stroke();
	}
	c.globalAlpha = 1; h.globalAlpha = 1;
}, 1);
let MATS_CACHE: Mats | null = null;
export const matieres = (): Mats => {
	if (MATS_CACHE) return MATS_CACHE;
	const m: Mats = {
		pave: matJeu("jn-pave", dalles2("jn-pave2", ["#9c9a9c", "#86848a", "#aeaaa8", "#78767e", "#94929a"], "#333036", 6, 1024, 0.25, 0.3), 9, {rug: 0.9, relief: 1.4}),
		sol: matJeu("jn-sol", dalles2("jn-sol", ["#a49e92", "#968f84", "#b0a898", "#8a847a"], "#5a554c", 10, 1024, 0.15, 0.2), 10, {rug: 0.95, relief: 1.1}),
		pierre: matJeu("jn-pierre", pierre2("jn-pierre", ["#a8aab0", "#989aa2", "#b4b4b8", "#8c8e96", "#a0a2a8"], "#4a4c54", 6), 7, {rug: 0.92, relief: 1.5}),
		pierreB: matJeu("jn-pierreB", pierre2("jn-pierreB", ["#c4bcac", "#b4ac9e", "#d0c8b6", "#a8a296"], "#6e685e", 5), 6, {rug: 0.92, relief: 1.5}),
		pierreC: matJeu("jn-pierreC", pierre2("jn-pierreC", ["#e4dccc", "#d8d0be", "#ece4d2"], "#9a9280", 4), 4, {rug: 0.9, relief: 1.2}),
		herbe: matJeu("jn-herbe", herbeJeu(), 14, {rug: 0.95, relief: 1.2}), herbeB: matJeu("jn-herbe2", herbeJeu2(), 7, {rug: 0.95, relief: 0.8, emissif: 0.06}), terre: matUni("#6a8a3c", 0.95), terreP: matUni("#a0643a", 0.85),
		bois: matJeu("jn-bois", bois2("jn-bois", "#7a5232", 6, 512, true), 3, {rug: 0.85}),
		boisF: matJeu("jn-boisF", bois2("jn-boisF", "#3c2818", 5, 512, true), 3, {rug: 0.85}),
		plancher: matJeu("jn-plancher", bois2("jn-plancher", "#8a6440", 8, 512, false), 6, {rug: 0.8}),
		tuiles: matJeu("jn-tuiles-r", tuiles("jn-tuiles-r", "#c4582c", 8), 2.8, {rug: 0.85, relief: 1.5}),
		tuiles2: matJeu("jn-tuiles2-r", tuiles("jn-tuiles2-r", "#b04628", 8), 2.8, {rug: 0.85, relief: 1.5}),
		ardoise: matJeu("jn-ardoise", ardoises("jn-ardoise", ["#3a4250", "#454e5e", "#323844", "#4e5668"], 10), 3, {rug: 0.7, relief: 1.3}),
		creme: matUni("#efe6d4", 0.85), blanc: matUni("#f4f0e8", 0.7), fer: matUni("#2a2a30", 0.5, 0.6), laiton: matUni("#c8a040", 0.4, 0.6),
		vitre: matUni("#1a2230", 0.2, 0.2), vitreJ: matUni("#25324a", 0.18, 0.3), feuille: matUni("#4a8a3a", 0.9), tronc: matUni("#6a4a30", 0.95),
		pain: matUni("#c89040", 0.8), cire: matUni("#efe4c8", 0.8), tissu: matUni("#7a2a3a", 0.9),
		// matières animées (valeurs changées à chaque image par LieuJourNuit)
		fenChaud: new THREE.MeshBasicMaterial({color: new THREE.Color(2.0, 1.45, 0.8), toneMapped: false, fog: false}),
		lampe: new THREE.MeshBasicMaterial({color: new THREE.Color(2.6, 1.9, 1.0), toneMapped: false, fog: false}),
		vitrineLum: new THREE.MeshBasicMaterial({color: new THREE.Color(2.2, 1.6, 0.9), toneMapped: false, fog: false}),
		vitrineVerre: new THREE.MeshStandardMaterial({color: "#2a3850", roughness: 0.1, metalness: 0.3, transparent: true, opacity: 0.2, depthWrite: false}),
	};
	PLATRES.forEach((c, i) => {for (let v = 0; v < 3; v++) m[`colo${i}_${v}`] = matJeu(`jn-colo-${c}-${v}`, colombage(c, c, v), [5.4, 8.4], {rug: 0.92, relief: 1.3});});
	VOLETS.forEach((c, i) => {m["volet" + i] = matJeu(`jn-volet-${c}`, bois2(`jn-volet-${c}`, c, 7, 256, true), [2.2, 4], {rug: 0.75});});
	MATS_CACHE = m; return m;
};

// ================================================================ géométries
const cacheG = new Map<string, THREE.BufferGeometry>();
const memo = (k: string, f: () => THREE.BufferGeometry) => {let g = cacheG.get(k); if (!g) {g = f(); cacheG.set(k, g);} return g;};
/** Toit à deux pans, faîtage le long de z : envergure `w` (x), longueur `d` (z), hauteur `h` ; UV : u le long du faîtage, v en remontant le pan */
const toit2 = (w: number, d: number, h: number) => memo(`jn-toit2${w},${d},${h}`, () => {
	const P = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z), pos: number[] = [], uv: number[] = [], L = Math.hypot(w / 2, h);
	const quad = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, e: THREE.Vector3, v1: number) => {
		for (const [p, u, v] of [[a, 0, 0], [b, d, 0], [c, d, v1], [a, 0, 0], [c, d, v1], [e, 0, v1]] as [THREE.Vector3, number, number][]) {pos.push(p.x, p.y, p.z); uv.push(u, v);}
	};
	quad(P(-w / 2, 0, d / 2), P(-w / 2, 0, -d / 2), P(0, h, -d / 2), P(0, h, d / 2), L);
	quad(P(w / 2, 0, -d / 2), P(w / 2, 0, d / 2), P(0, h, d / 2), P(0, h, -d / 2), L);
	const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
});
/** Pignon triangulaire (face +z et face -z), base y = 0, largeur `w`, hauteur `h` ; UV en unités du monde */
const pignon = (w: number, h: number) => memo(`jn-pignon${w},${h}`, () => {
	const pos: number[] = [], nor: number[] = [], uv: number[] = [];
	for (const s of [1, -1]) {
		const pts: [number, number][] = s > 0 ? [[-w / 2, 0], [w / 2, 0], [0, h]] : [[w / 2, 0], [-w / 2, 0], [0, h]];
		for (const [x, y] of pts) {pos.push(x, y, 0); nor.push(0, 0, s); uv.push(x + w / 2, y);}
	}
	const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); return g;
});
/** Arche segmentaire du pont : corps de x −9,6 → 9,6, y −5 → −0,12, percé d'une arche (portée 17, naissance à l'eau, clé à −0,9) ; extrudé sur z 0 → 12 */
const pontGeo = () => memo("jn-pont", () => {
	// contour avec l'arche en échancrure (un trou laisserait une dalle au ras de l'eau sous le pont)
	const a = 8.5, rise = -0.9 - (WY + 0.1), R = (a * a + rise * rise) / (2 * rise), cy = -0.9 - R, th = Math.asin(a / R);
	const s = new THREE.Shape(); s.moveTo(-9.6, -5); s.lineTo(-a, -5); s.lineTo(-a, WY + 0.1);
	s.absarc(0, cy, R, Math.PI / 2 + th, Math.PI / 2 - th, true); s.lineTo(a, -5); s.lineTo(9.6, -5); s.lineTo(9.6, -0.12); s.lineTo(-9.6, -0.12); s.lineTo(-9.6, -5);
	const g = new THREE.ExtrudeGeometry(s, {depth: 12, bevelEnabled: false, curveSegments: 24}); return g;
});
const SPH = new THREE.IcosahedronGeometry(1, 1);

// ================================================================ instances
type It = {p: V3; s: number | V3; ry?: number; c?: string};
export const Instances: React.FC<{geo: THREE.BufferGeometry; mat: THREE.Material; items: It[]; ombre?: boolean}> = ({geo, mat, items, ombre = true}) => {
	const im = useMemo(() => {
		const m = new THREE.InstancedMesh(geo, mat, Math.max(1, items.length)), o = new THREE.Object3D(), col = new THREE.Color();
		items.forEach((it, i) => {o.position.set(...it.p); o.rotation.set(0, it.ry ?? 0, 0); typeof it.s === "number" ? o.scale.setScalar(it.s) : o.scale.set(...it.s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (it.c) m.setColorAt(i, col.set(it.c));});
		m.count = items.length; m.castShadow = ombre; m.receiveShadow = true; m.frustumCulled = false; return m;
	}, [geo, mat, items, ombre]);
	return <primitive object={im} />;
};

// ================================================================ maisons à colombages
type Maison = {x: number; z: number; ry: number; w: number; d: number; et: number; seed: number; c?: number; v?: number; toit?: "tuiles" | "ardoise"; faitage?: "z" | "x"; detail?: boolean; porte?: boolean;
	/** hauteur du rez-de-chaussée (8,4 par défaut) */ h0?: number; /** false : le rez-de-chaussée est fait à part (boulangerie) */ rdc?: boolean; /** fenêtres allumées quelle que soit la rive */ lumiere?: boolean};
export type Deco = {fleurs: {p: V3; s: number; c: string}[]; feuilles: {p: V3; s: number; c: string}[]; lampes: V3[]; pots: {p: V3; s: number}[]; arbres: {p: V3; s: number}[]};
export const FH = 8.4, JET = 0.55;
const maison = (l: Lot, m: Maison, M: Mats, D: Deco) => {
	const r = alea(m.seed), cs = Math.cos(m.ry), sn = Math.sin(m.ry);
	const P = (x: number, y: number, z: number): V3 => [m.x + x * cs + z * sn, y, m.z - x * sn + z * cs];
	const R: V3 = [0, m.ry, 0], ci = m.c ?? Math.floor(r() * PLATRES.length), vi = m.v ?? Math.floor(r() * VOLETS.length), volet = M["volet" + vi];
	const h0 = m.h0 ?? FH, yb = (k: number) => (k === 0 ? 0 : h0 + (k - 1) * FH), hf = (k: number) => (k === 0 ? h0 : FH), H = yb(m.et - 1) + hf(m.et - 1), fr = (k: number) => m.d / 2 + JET * k;
	const colo = (k: number) => M[`colo${ci}_${(k + (m.seed % 3)) % 3}`];
	const nf = Math.max(1, Math.round(m.w / 4.8)), iD = m.porte === false ? -1 : Math.floor(r() * nf);
	for (let k = 0; k < m.et; k++) {
		if (k === 0 && m.rdc === false) continue;
		l.add(k === 0 ? M.pierreB : colo(k), boite(m.w, hf(k), m.d + JET * k), P(0, yb(k) + hf(k) / 2, (JET * k) / 2), R);
		l.add(M.boisF, boite(m.w + 0.3, 0.55, 0.7), P(0, yb(k) + 0.28, fr(k) + 0.12), R);
		for (const sx of [-1, 1]) l.add(M.boisF, boite(0.55, hf(k), 0.55), P(sx * (m.w / 2 - 0.02), yb(k) + hf(k) / 2, fr(k) - 0.05), R);
		if (k > 0) for (let i = 0; i < 3; i++) l.add(M.boisF, boite(0.5, 0.5, JET + 0.15), P(-m.w / 2 + (i + 0.5) * (m.w / 3), yb(k) - 0.3, fr(k) - JET / 2 - 0.05), R);
		for (let i = 0; i < nf; i++) {
			const x = -m.w / 2 + ((i + 0.5) * m.w) / nf, f = fr(k);
			if (k === 0 && i === iD) {
				l.add(M.boisF, boite(3.6, 7.3, 0.3), P(x, 3.65, f + 0.1), R);
				l.add(r() < 0.5 ? volet : M.bois, boite(2.9, 6.7, 0.2), P(x, 3.35, f + 0.22), R);
				l.add(M.fer, boite(0.22, 0.22, 0.3), P(x + 0.95, 3.4, f + 0.45), R);
				l.add(M.pierreC, boite(4.6, 0.4, 1.4), P(x, 0.2, f + 0.8), R);
				if (P(x, 0, 0)[0] > 0 || m.detail) D.lampes.push(P(x + 2.4, 6.2, f + 0.5));
				continue;
			}
			const yc = yb(k) + hf(k) * 0.55, nuit = P(x, 0, 0)[0] > 0, allume = (nuit && r() < 0.7) || (!!m.lumiere && r() < 0.55);
			l.add(M.boisF, boite(2.7, 3.9, 0.25), P(x, yc, f + 0.08), R);
			l.add(allume ? M.fenChaud : nuit ? M.vitre : M.vitreJ, boite(2.1, 3.3, 0.1), P(x, yc, f + 0.2), R);
			l.add(M.boisF, boite(0.14, 3.3, 0.08), P(x, yc, f + 0.28), R); l.add(M.boisF, boite(2.1, 0.14, 0.08), P(x, yc + 0.4, f + 0.28), R);
			l.add(M.pierreC, boite(3.1, 0.3, 0.7), P(x, yc - 2.05, f + 0.3), R);
			if (m.detail !== false) for (const sx of [-1, 1]) l.add(volet, boite(1.0, 3.7, 0.1), P(x + sx * 1.85, yc, f + 0.1), R);
			if (m.detail !== false && r() < 0.6) {
				l.add(M.terreP, boite(2.7, 0.6, 0.7), P(x, yc - 1.75, f + 0.62), R);
				const fc = FLEURS[Math.floor(r() * FLEURS.length)], fc2 = FLEURS[Math.floor(r() * FLEURS.length)];
				for (let j = 0; j < 7; j++) {
					const q = P(x - 1.1 + j * 0.37, yc - 1.4 + r() * 0.2, f + 0.55 + r() * 0.3);
					D.feuilles.push({p: [q[0], q[1] - 0.1, q[2]], s: 0.3 + r() * 0.1, c: "#3f7f36"}); D.fleurs.push({p: [q[0], q[1] + 0.12 + r() * 0.12, q[2]], s: 0.2 + r() * 0.07, c: j % 3 ? fc : fc2});
				}
			}
		}
	}
	// toit à deux pans, pignon sur rue (faîtage le long de z) ou faîtage le long de x
	const x_ = m.faitage === "x", pitch = 0.92, ov = 0.9, tm = m.toit === "ardoise" ? M.ardoise : m.seed % 2 ? M.tuiles : M.tuiles2;
	const dTot = m.d + JET * (m.et - 1), span = x_ ? dTot + 2 * ov : m.w + 2 * ov, len = (x_ ? m.w : dTot) + 2 * 0.9;
	const half = x_ ? dTot / 2 + ov : m.w / 2 + ov, rise = pitch * half, yR = H - pitch * ov, zc = x_ ? (JET * (m.et - 1)) / 2 : (JET * (m.et - 1)) / 2 + 0.3;
	if (!x_) {
		l.add(tm, toit2(span, len, rise), P(0, yR, zc), R);
		for (const s of [1, -1]) {
			l.add(colo(m.et - 1), pignon(m.w, pitch * (m.w / 2)), P(0, H, s > 0 ? fr(m.et - 1) : -m.d / 2), R);
			if (s > 0 && m.et >= 2) {l.add(M.boisF, boite(1.7, 2.1, 0.2), P(0, H + 1.5, fr(m.et - 1) + 0.12), R); l.add(r() < 0.5 && P(0, 0, 0)[0] > 0 ? M.fenChaud : M.vitreJ, boite(1.2, 1.6, 0.1), P(0, H + 1.5, fr(m.et - 1) + 0.22), R); l.add(M.boisF, boite(0.14, 1.6, 0.08), P(0, H + 1.5, fr(m.et - 1) + 0.28), R);}
		}
		l.add(M.boisF, boite(0.4, 0.4, len), P(0, yR + rise + 0.05, zc), R);
	} else {
		const R2: V3 = [0, m.ry + Math.PI / 2, 0];
		l.add(tm, toit2(span, len, rise), P(0, yR, zc), R2);
		for (const s of [1, -1]) l.add(colo(m.et - 1), pignon(dTot, pitch * (dTot / 2)), P(s * m.w / 2, H, (JET * (m.et - 1)) / 2), R2);
		l.add(M.boisF, boite(len, 0.4, 0.4), P(0, yR + rise + 0.05, zc), R);
	}
	if (r() < 0.75) {const cx = (r() - 0.5) * m.w * 0.4, cz = zc - len * 0.1; l.add(M.pierre, boite(1.5, 4.2, 1.5), P(cx, H + rise * 0.55 + 1.2, cz), R); l.add(M.pierreC, boite(1.9, 0.4, 1.9), P(cx, H + rise * 0.55 + 3.4, cz), R);}
};

// ================================================================ balustrade de pierre claire
type Baluster = {p: V3; s: V3};
/** Balustrade le long de a → b (même y) : lisses, poteaux tous les ~5,4, balustres en instances. `trous` = intervalles (u 0…1 non utilisés ici) */
const balustrade = (l: Lot, B: Baluster[], M: Mats, a: V3, b: V3, trous: [number, number][] = []) => {
	const ax = Math.abs(b[0] - a[0]) >= Math.abs(b[2] - a[2]) ? "x" : "z", L = Math.abs(ax === "x" ? b[0] - a[0] : b[2] - a[2]), s0 = ax === "x" ? Math.min(a[0], b[0]) : Math.min(a[2], b[2]);
	const P = (u: number, y: number): V3 => (ax === "x" ? [s0 + u, a[1] + y, a[2]] : [a[0], a[1] + y, s0 + u]);
	const ok = (u: number) => !trous.some(([t0, t1]) => u > t0 - 0.5 && u < t1 + 0.5);
	const segs: [number, number][] = []; let cur = 0;
	for (const [t0, t1] of [...trous].sort((p, q) => p[0] - q[0])) {if (t0 > cur) segs.push([cur, t0]); cur = Math.max(cur, t1);}
	if (cur < L) segs.push([cur, L]);
	for (const [u0, u1] of segs) {
		const len = u1 - u0, mid = (u0 + u1) / 2, dims = (w: number, h: number, d: number): V3 => (ax === "x" ? [w, h, d] : [d, h, w]);
		l.add(M.pierreC, boite(...dims(len, 0.5, 0.7)), P(mid, 2.15));
		l.add(M.pierreC, boite(...dims(len, 0.4, 0.55)), P(mid, 0.45));
		const np = Math.max(1, Math.round(len / 5.4)); for (let i = 0; i <= np; i++) {const u = u0 + (len * i) / np; l.add(M.pierreC, boite(...dims(0.9, 2.5, 0.9)), P(u, 1.25)); l.add(M.pierreC, boite(...dims(1.15, 0.3, 1.15)), P(u, 2.62));}
		for (let u = u0 + 0.55; u < u1 - 0.3; u += 0.78) if (ok(u)) B.push({p: P(u, 1.3), s: [0.26, 1.5, 0.26]});
	}
};

// ================================================================ la ville
const plans = new Map<string, THREE.BufferGeometry>();
/** Plan horizontal w × d (UV en unités), centré à l'origine, face visible vers le haut */
const plan = (w: number, d: number) => {const k = `${w},${d}`; let g = plans.get(k); if (!g) {g = new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2); const uv = g.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w, uv.getY(i) * d); plans.set(k, g);} return g;};
/** Berge herbeuse : plan découpé en z dont la hauteur suit `f(z)` (pente vers l'eau) */
const bergeGeo = (x0: number, x1: number, z0: number, z1: number, f: (z: number) => number) => {
	const n = 48, g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, 1, n); g.rotateX(-Math.PI / 2);
	const p = g.getAttribute("position") as THREE.BufferAttribute, uv = g.getAttribute("uv") as THREE.BufferAttribute;
	for (let i = 0; i < p.count; i++) {const z = p.getZ(i) + (z0 + z1) / 2; p.setY(i, f(z)); uv.setXY(i, (p.getX(i) + (x1 - x0) / 2) / 6, (z - z0) / 6);}
	g.computeVertexNormals(); return g;
};
export type Ville = {lot: {m: THREE.Material; g: THREE.BufferGeometry}[]; deco: Deco; balustres: Baluster[]; troncs: It[]; couronnes: It[]; pains: {miches: It[]; baguettes: It[]; batards: It[]}; postes: V3[]; lampesQuai: V3[]};
const PAINS = ["#d49a48", "#c4883a", "#e0b060", "#b87832", "#caa05a"];
export const construireVille = (M: Mats): Ville => {
	const l = new Lot(), D: Deco = {fleurs: [], feuilles: [], lampes: [], pots: [], arbres: []}, B: Baluster[] = [], r = alea(1812);
	const troncs: It[] = [], couronnes: It[] = [], postes: V3[] = [], P = {miches: [] as It[], baguettes: [] as It[], batards: [] as It[]};
	const ZF = 620, XB = 84, XE = 190;
	// ---- sols, rues de quai, grand quai, murs de quai
	for (const s of [-1, 1]) {
		l.add(M.sol, plan(XB - 9.6, ZF), [s * (9.6 + XB) / 2, 0, ZF / 2]);
		l.add(M.pave, plan(8, ZF - 20), [s * 13.6, 0.03, 20 + (ZF - 20) / 2]);
		l.add(M.pave, plan(XB - 9.6, 20), [s * (9.6 + XB) / 2, 0.06, 10]);
		l.add(M.pierre, boite(1, 6, ZF), [s * 10.1, -3.02, ZF / 2]);
		l.add(M.pierre, boite(XB - 9.6, 6, 1), [s * (9.6 + XB) / 2, -3.02, -0.5]);
		l.add(M.pierre, boite(1, 6, 20), [s * (XB + 0.5), -3.02, 10]);
		if (s > 0) l.add(M.herbe, plan(XE - XB, ZF + 20), [(XB + XE) / 2, -0.06, ZF / 2 - 10]);
	}
	l.add(M.herbeB, plan(XE - XB, ZF - 20), [-(XB + XE) / 2, -0.06, 20 + (ZF - 20) / 2]);
	l.add(M.herbeB, bergeGeo(-XE, -XB, -8, 20, solBerge), [-(XB + XE) / 2, 0, 6]);
	l.add(M.pierre, boite(19.2, 8, 2), [0, -2.0, ZF + 1]); l.add(M.vitre, boite(5, 5, 0.3), [0, -1.4, ZF - 0.1]);
	// ---- pont en arche
	const pz = JN.pont.z0;
	l.add(M.pierreC, pontGeo(), [0, 0, pz]);
	l.add(M.pave, plan(19.2, 12), [0, 0.06, pz + 6]);
	for (const zz of [pz + 0.45, pz + 11.55]) {
		l.add(M.pierre, boite(19.2, 1.7, 0.9), [0, 0.85, zz]); l.add(M.pierreC, boite(20, 0.35, 1.2), [0, 1.88, zz]);
		for (const s of [-1, 1]) l.add(M.pierreC, boite(1.5, 2.5, 1.5), [s * 9.4, 1.25, zz]);
	}
	// claveaux de l'arche (les deux faces)
	{
		const a = 8.5, rise = -0.9 - (WY + 0.1), R = (a * a + rise * rise) / (2 * rise), cy = -0.9 - R, th = Math.asin(a / R), n = 17;
		for (let i = 0; i < n; i++) {
			const g = -th + (2 * th * (i + 0.5)) / n, k = i === (n - 1) / 2 ? 1.35 : 1;
			for (const zz of [pz - 0.1, pz + 12.1]) l.add(M.pierreC, boite((2 * th * R) / n - 0.12, 0.85 * k, 0.45), [Math.sin(g) * (R + 0.4 * k), cy + Math.cos(g) * (R + 0.4 * k), zz], [0, 0, -g]);
		}
	}
	// ---- escalier de la rive de nuit (4b)
	for (let j = 0; j < 3; j++) {const top = -0.8 * (j + 1); l.add(M.pierreC, boite(1.2, top + 4.5, 6), [9.0 - 1.2 * j, (top - 4.5) / 2, 80]);}
	// ---- maisons, rangées le long de la rivière (première rangée) et en retrait (seconde)
	const ligne = (s: number, xFront: number, zA: number, zB: number, trous: [number, number][], et: [number, number], seed0: number) => {
		let z = zA, k = 0; const d = 14;
		while (z < zB) {
			const w = 11 + Math.floor(r() * 5);
			const hit = trous.find(([t0, t1]) => z < t1 && z + w > t0);
			if (hit) {z = hit[1] + 0.3; continue;}
			const e = Math.floor(et[0] + r() * (et[1] - et[0] + 1));
			maison(l, {x: s * (xFront + d / 2), z: z + w / 2, ry: s < 0 ? Math.PI / 2 : -Math.PI / 2, w, d, et: e, seed: seed0 + k * 7 + (s > 0 ? 3 : 0), toit: r() < 0.08 ? "ardoise" : "tuiles", detail: true}, M, D); k++;
			z += w + 0.3;
		}
	};
	const ALLEE: [number, number] = [146, 154];
	ligne(-1, 17.6, 22, 340, [[75.6, 92.4]], [2, 3], 10);
	ligne(1, 17.6, 22, 340, [ALLEE], [2, 3], 40);
	ligne(-1, 39.6, 50, 360, [], [3, 4], 70);
	ligne(1, 39.6, 22, 360, [], [3, 4], 100);
	// ruelle de la rive de nuit : deux rangées de maisons qui se font face (z 146 → 154), côté x 24 → 54
	for (const [zc, ry] of [[146 - 7, 0], [154 + 7, Math.PI]] as [number, number][]) for (let x = 24; x < 54; x += 11.5) maison(l, {x: x + 5.75, z: zc, ry, w: 11, d: 14, et: 2 + (Math.floor(x) % 2), seed: 130 + x, detail: true}, M, D);
	l.add(M.pave, plan(36, 8), [35.6, 0.045, 150]);
	// ---- belvédère (grand quai, côté ouest de la ville) : deux maisons au bord du lac qui encadrent la carte postale
	maison(l, {x: -63.2, z: 5, ry: Math.PI * 0.2, lumiere: true, w: 10, d: 9, et: 2, seed: 201, c: 1, v: 2, toit: "tuiles", detail: true}, M, D);
	maison(l, {x: -39.2, z: 4.5, ry: -Math.PI * 0.2, lumiere: true, w: 10, d: 9, et: 2, seed: 214, c: 5, v: 1, toit: "tuiles", detail: true}, M, D);
	// lierre et porte verte de la boulangerie
	for (let i = 0; i < 420; i++) {const y = r() * 15, z = 91.9 - r() * r() * (1.3 + Math.max(0, 1.6 - y * 0.2)); D.feuilles.push({p: [-17.55 + (y > 8.4 ? 0.6 : 0), y, z], s: 0.11 + r() * 0.13, c: ["#3f7a30", "#55903a", "#356a2a"][i % 3]});}
	l.add(M.volet1, boite(0.16, 6.3, 1.6), [-18.6, 3.2, 90.0], [0, 0.5, 0]);
	// ---- boulangerie : rez-de-chaussée à la main, étages par `maison` (rdc: false)
	maison(l, {x: -25.4, z: 84, ry: Math.PI / 2, w: 16, d: 15.6, et: 3, seed: 3, c: 5, v: 1, toit: "tuiles", detail: true, porte: false, rdc: false}, M, D);
	l.add(M.pierreB, murPerce(16, 8.4, 0.6, [{x: 3, y: 2.0, w: 7, h: 4.4, carre: true}, {x: -4.4, y: 0, w: 3.4, h: 6.4, carre: true}]), [-17.9, 0, 84], [0, Math.PI / 2, 0]);
	for (const dz of [-7.7, 7.7, 0]) l.add(M.boisF, boite(0.7, 8.4, 0.7), [-17.7, 4.2, 84 + dz]);
	l.add(M.boisF, boite(0.8, 0.5, 16.2), [-17.65, 0.25, 84]); l.add(M.boisF, boite(0.8, 0.6, 16.2), [-17.65, 8.15, 84]);
	l.add(M.boisF, boite(0.6, 0.5, 7.8), [-17.6, 1.9, 81]); l.add(M.boisF, boite(0.6, 0.4, 7.8), [-17.6, 6.55, 81]);
	for (const dz of [-3.5, 3.5, 0]) l.add(M.boisF, boite(0.35, 4.4, 0.25), [-17.7, 4.2, 81 + dz]);
	l.add(M.boisF, boite(0.6, 0.35, 4.0), [-17.7, 6.7, 88.4]); l.add(M.boisF, boite(0.5, 6.6, 0.4), [-17.75, 3.3, 86.5]); l.add(M.boisF, boite(0.5, 6.6, 0.4), [-17.75, 3.3, 90.3]);
	l.add(M.pierreC, boite(2.4, 0.5, 4.8), [-16.7, 0.25, 88.4]);
	l.add(M.plancher, plan(15, 15.4), [-25.9, 0.05, 84]);
	l.add(M.creme, boite(0.4, 8.4, 16), [-33.0, 4.2, 84]); l.add(M.creme, boite(15, 8.4, 0.4), [-25.9, 4.2, 76.2]); l.add(M.creme, boite(15, 8.4, 0.4), [-25.9, 4.2, 91.8]);
	for (const zz of [78, 84, 90]) l.add(M.boisF, boite(0.8, 0.8, 0.8), [-25.9, 8.0, zz]);
	l.add(M.boisF, boite(15, 0.5, 0.5), [-25.9, 8.1, 84]);
	l.add(M.bois, boite(2.2, 3.0, 8.6), [-24.4, 1.5, 82.2]); l.add(M.boisF, boite(2.7, 0.3, 9.0), [-24.4, 3.15, 82.2]);
	for (const y of [3.5, 5.6, 7.4]) l.add(M.bois, boite(1.4, 0.25, 12.4), [-32.2, y, 84]);
	for (const dz of [-6.1, 6.1]) l.add(M.boisF, boite(1.4, 8.4, 0.3), [-32.2, 4.2, 84 + dz]);
	l.add(M.bois, boite(1.4, 0.3, 7.4), [-18.9, 2.4, 81]); l.add(M.bois, boite(1.0, 2.2, 7.4), [-18.9, 1.1, 81]);
	l.add(M.vitrineVerre, boite(0.12, 4.4, 7), [-17.75, 4.2, 81]);
	l.add(M.fer, boite(1.4, 0.18, 0.18), [-16.35, 11.4, 84.6]); l.add(M.fer, boite(0.18, 1.0, 0.18), [-15.7, 10.9, 84.6]);
	l.add(M.boisF, cylindre(0.9, 0.9, 0.18, 20), [-16.2, 10.1, 84.6], [Math.PI / 2, 0, 0]); l.add(M.pain, SPH, [-16.0, 10.1, 84.6], [0, 0, 0], [0.3, 0.55, 0.75]);
	// pains
	const rangs = (x: number, y: number, z0: number, z1: number, pas: number) => {for (let z = z0; z < z1; z += pas) {const a = r(), col = PAINS[Math.floor(r() * PAINS.length)]; if (a < 0.5) P.miches.push({p: [x, y + 0.45, z], s: [0.62, 0.45, 0.62], c: col}); else if (a < 0.8) P.baguettes.push({p: [x, y + 0.28, z], s: [0.3, 0.26, 1.7], c: col, ry: (r() - 0.5) * 0.5}); else P.batards.push({p: [x, y + 0.35, z], s: [0.5, 0.36, 1.0], c: col});}};
	rangs(-32.0, 3.62, 78, 90, 1.45); rangs(-32.0, 5.72, 78, 90, 1.45); rangs(-32.0, 7.52, 78, 90, 1.45); rangs(-18.9, 2.52, 78, 84, 1.3); rangs(-24.4, 3.3, 78.5, 86, 1.9);
	// ---- balustrades du grand quai (côté eau z = 0,9) et le long de la rivière
	for (const s of [-1, 1]) {
		balustrade(l, B, M, [s > 0 ? 11 : -84, 0, 0.9], [s > 0 ? 84 : -11, 0, 0.9]);
		balustrade(l, B, M, [s * 9.9, 0, 1.5], [s * 9.9, 0, 19.5]);
	}
	l.add(M.boisF, boite(0.7, 6.6, 0.7), [JN.affiche.pos[0], 3.3, JN.affiche.pos[2]]); l.add(M.boisF, boite(0.9, 0.25, 0.9), [JN.affiche.pos[0], 6.72, JN.affiche.pos[2]]);
	// ---- poteaux de lanternes le long des quais
	for (const s of [-1, 1]) for (let z = 24; z < 330; z += 15) {
		if (s < 0 && z > 70 && z < 98) continue;
		const p: V3 = [s * 10.9, 0, z + (s > 0 ? 3.7 : 0)]; postes.push(p);
		l.add(M.fer, cylindre(0.18, 0.24, 7.2, 8), [p[0], 3.6, p[2]]); l.add(M.fer, boite(0.7, 0.2, 0.2), [p[0] - s * 0.35, 6.9, p[2]]);
	}
	// ---- arbres et collines
	const arbre = (x: number, z: number, h: number) => {troncs.push({p: [x, h * 0.2, z], s: [0.5 + h * 0.03, h * 0.4, 0.5 + h * 0.03]}); couronnes.push({p: [x, h * 0.62, z], s: [h * 0.34, h * 0.4, h * 0.34], c: ["#3f6a32", "#4a7838", "#365c2e", "#55803a", "#6a7e34"][Math.floor(r() * 5)]});};
	for (let k = 0; k < 90; k++) {const s = r() < 0.5 ? -1 : 1; arbre(s * (62 + r() * 120), 24 + r() * 560, 9 + r() * 8);}
	for (let k = 0; k < 30; k++) {const x = -(XB + 6 + r() * 70), z = 44 + r() * 80, h = 9 + r() * 7; if (z > 100) arbre(x, z, h);} // aucun arbre au bord de la berge (barque) : la ville seule derrière
	for (let k = 0; k < 24; k++) {const s = r() < 0.5 ? -1 : 1; arbre(s * (58 + r() * 26), 360 + r() * 240, 10 + r() * 7);}
	for (const [x, z, sx, sy, sz] of [[-60, 640, 90, 40, 70], [70, 650, 110, 46, 80], [0, 690, 160, 60, 90], [-150, 540, 90, 34, 90], [160, 560, 100, 36, 90]] as [number, number, number, number, number][]) couronnes.push({p: [x, -6, z], s: [sx, sy, sz], c: "#5a8a42"});
	return {lot: l.fusion(), deco: D, balustres: B, troncs, couronnes, pains: P, postes, lampesQuai: D.lampes};
};
export {maison, balustrade, pontGeo, SPH, PLATRES, VOLETS, FLEURS, memo, cylindre, murPerce, nuance, toile, enduit, rad};
export type {Maison, Baluster, It};
