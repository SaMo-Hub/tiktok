// « La montagne de cadeaux » (ville-absurde, 07, 17/12/2026) : petite ville d'hiver au milieu de laquelle se dresse une montagne de
// paquets-cadeaux plus haute que l'église. Repère local : la montagne est centrée en (0, 0, 0) ; la place au sapin est au sud
// (z ≈ 80-140), l'église à l'ouest de la place, la mairie à l'est ; la rue de la boulangerie part vers l'est (z = 0, x > 60) et
// est à moitié avalée ; la maison de Léo est à l'ouest (x ≈ −92), des paquets contre sa façade. Douze pelleteuses jaunes au pied.
// Zones (`zone`) : "ville" (défaut), "tunnel" (passage et cavité, sous la ville à y −400), "chambre", "cuisine", "four" : une seule
// est construite à la fois (avec ses lumières). Paquets : `PaquetsCadeaux.tsx` ; dedans : `MontagneDedans.tsx`.
import React, {useMemo} from "react";
import * as THREE from "three";
import {useThree} from "@react-three/fiber";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type {V3} from "./Decor4";
import {ADDITIF, Collines, Halo, Lot, Maillages, Point, Reverbere, boite, cylindre} from "./Archi4";
import {alea, halo, nuance, toile} from "./Tex4";
import {bois2, dalles2, enduit, Jeu, matJeu, matLumi, matUni, normale, pierre2} from "./Mat4";
import type {Eclairage4Props} from "./Eclairage4";
import {Paq, Paquets, PAPIER_U, matPapier, papierAlea} from "./PaquetsCadeaux";
import {Chambre, Cuisine, Four, Tunnel, TUNNEL} from "./MontagneDedans";

const rad = THREE.MathUtils.degToRad;
export const MONT = {
	O: [-15000, 0, 0] as V3,
	/** sapin de la place, trou du passage (derrière le sapin), centre de la place */ sapin: [0, 0, 94] as V3, trou: [0, 0, 70.5] as V3, place: [0, 0, 108] as V3,
	eglise: [-56, 0, 112] as V3, mairie: [54, 0, 118] as V3, boulangerie: [74, 0, -15] as V3, enseigne: [74, 25, -15] as V3,
	/** maison de Léo (façade vers +x à x = −87, fenêtre du bas vers z 18) */ maisonLeo: [-92, 0, 18] as V3,
	/** pelleteuse du maire (toit de la cabine à y ≈ 7,9) */ pelleteuseMaire: [-34, 0, 66] as V3,
	tunnel: TUNNEL.O,
};

// ================================================================ relief de la montagne
const MONTS: [number, number, number, number, number][] = [
	[0, 0, 66, 92, 1.25], [24, -16, 42, 60, 1.4], [-26, 12, 40, 52, 1.4], [8, 30, 36, 36, 1.5], [-12, -32, 38, 46, 1.4],
	[0, 50, 22, 15, 1.6], [0, 57, 15, 9, 2], [84, 0, 34, 25, 1.7], [-80, 18, 10, 7, 1.6], [-18, 52, 14, 8, 2], [30, 48, 16, 9, 2],
];
const ph = (x: number, z: number) => {const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s);};
const vn = (x: number, z: number) => {
	const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
	return (ph(i, j) * (1 - u) + ph(i + 1, j) * u) * (1 - v) + (ph(i, j + 1) * (1 - u) + ph(i + 1, j + 1) * u) * v;
};
/** Hauteur de la montagne en (x, z) local. */
export const hautMont = (x: number, z: number) => {
	let h = 0;
	for (const [mx, mz, r, H, k] of MONTS) {const d = Math.hypot(x - mx, z - mz) / r; if (d < 1) h = Math.max(h, H * (1 - d) ** k * (1 + k * d));}
	if (h > 0.5) h += (vn(x * 0.09, z * 0.09) - 0.5) * 6 * Math.min(1, h / 12) + (vn(x * 0.3 + 7, z * 0.3) - 0.5) * 2 * Math.min(1, h / 6);
	return Math.max(0, h);
};
/** Passage d'entrée (derrière le sapin) : couloir vers −z depuis `trou`. */
const dansPassage = (x: number, y: number, z: number) => Math.abs(x - MONT.trou[0]) < 4.9 && z < MONT.trou[2] + 3 && z > MONT.trou[2] - 16 && y < 10;
const dansMaisonLeo = (x: number, z: number) => x < MONT.maisonLeo[0] + 5.3 && x > MONT.maisonLeo[0] - 6 && Math.abs(z - MONT.maisonLeo[2]) < 7.5;

const UP = new THREE.Vector3(0, 1, 0);
/** Paquets de la surface de la montagne (et de ses coulées dans les rues). */
const genMontagne = () => {
	const r = alea(2412), items: Paq[] = [], pas = 2.3;
	const N = new THREE.Vector3(), q = new THREE.Quaternion(), qy = new THREE.Quaternion();
	for (let gx = -130; gx <= 130; gx += pas) for (let gz = -130; gz <= 130; gz += pas) {
		const x0 = gx + (r() - 0.5) * pas, z0 = gz + (r() - 0.5) * pas;
		if (hautMont(x0, z0) < 0.3) continue;
		const dx = hautMont(x0 + 0.6, z0) - hautMont(x0 - 0.6, z0), dz = hautMont(x0, z0 + 0.6) - hautMont(x0, z0 - 0.6), pente = Math.hypot(dx, dz) / 1.2;
		const n = 1 + Math.floor(pente * 1.5 + r() * 1.3);
		for (let k = 0; k < n; k++) {
			const x = x0 + (r() - 0.5) * pas, z = z0 + (r() - 0.5) * pas, h = hautMont(x, z);
			if (h < 0.15 || dansMaisonLeo(x, z)) continue;
			const s = 0.8 + 4.4 * r() ** 2.3 * Math.min(1, 0.45 + h / 30);
			const sx = s * (0.65 + 0.7 * r()), sy = s * (0.45 + 0.6 * r()), sz = s * (0.65 + 0.7 * r());
			N.set(-dx / 1.2, 1, -dz / 1.2).normalize().lerp(UP, h < 2 ? 0.85 : 0.35).normalize();
			q.setFromUnitVectors(UP, N).multiply(qy.setFromAxisAngle(UP, r() * Math.PI * 2));
			const y = Math.max(h + sy * 0.12 - 0.2, h < 3 ? sy / 2 - 0.05 : -1e9);
			if (dansPassage(x, y, z)) continue;
			items.push({...papierAlea(r, 0), p: [x, y, z], q: q.clone(), s: [sx, sy, sz]});
		}
	}
	return items;
};
/** Fond de la montagne (sous les paquets) : relief texturé de paquets serrés, bouche les trous. */
const texFond = () => toile("mont-fond", 1024, 1024, (g) => {
	const r = alea(77), cols = ["#a81a24", "#176a32", "#244e9e", "#c89a2a", "#d8d2c8", "#c85a8a", "#6a3298", "#16908e", "#d0762a", "#1a2650", "#a8784a"];
	g.fillStyle = "#3a2a2a"; g.fillRect(0, 0, 1024, 1024);
	for (let i = 0; i < 900; i++) {
		const w = 20 + r() * 110, h = 16 + r() * 80, x = r() * 1024, y = r() * 1024, c = cols[Math.floor(r() * cols.length)];
		g.fillStyle = nuance(c, 0.55 + r() * 0.35); g.fillRect(x, y, w, h);
		g.fillStyle = "rgba(0,0,0,0.35)"; g.fillRect(x, y + h - 4, w, 4); g.fillRect(x + w - 4, y, 4, h);
		if (r() < 0.6) {g.fillStyle = nuance(["#e8b83a", "#c8202a", "#f4efe6"][Math.floor(r() * 3)], 0.7); g.fillRect(x + w / 2 - 3, y, 6, h);}
	}
}, [1, 1]);
const FondMontagne: React.FC<{mat?: THREE.Material}> = ({mat}) => {
	const geo = useMemo(() => {
		const g = new THREE.PlaneGeometry(260, 260, 160, 160); g.rotateX(-Math.PI / 2);
		const p = g.getAttribute("position") as THREE.BufferAttribute, uv = g.getAttribute("uv") as THREE.BufferAttribute;
		for (let i = 0; i < p.count; i++) {
			const x = p.getX(i), z = p.getZ(i), h = hautMont(x, z);
			p.setY(i, h > 0.4 ? (dansPassage(x, h - 1.1, z) ? -2 : h - 1.1) : -1.5); uv.setXY(i, x / 16, z / 16);
		}
		g.computeVertexNormals(); return g;
	}, []);
	const m = useMemo(() => {const t = texFond(); t.wrapS = t.wrapT = THREE.RepeatWrapping; const s = new THREE.MeshStandardMaterial({map: t, roughness: 0.8}); return s;}, []);
	if (mat) {const mm = mat as THREE.MeshStandardMaterial; if (!mm.map) mm.map = m.map;}
	return <mesh geometry={geo} material={mat ?? m} receiveShadow castShadow />;
};

// ================================================================ coupe (plan 4) : la montagne coupée en z = 0, point lumineux au fond
const PLAN_COUPE = [new THREE.Plane(new THREE.Vector3(0, 0, -1), 0)];
const texCoupe = () => toile("mont-coupe", 2048, 1024, (g) => {
	// x ∈ [−110, 110] → 0…2048 ; y ∈ [0, 110] → 1024…0
	const X = (x: number) => ((x + 110) / 220) * 2048, Y = (y: number) => 1024 - (y / 110) * 1024, r = alea(1924);
	const cols = ["#c8202a", "#1f7a3a", "#2a5ab8", "#e8b83a", "#f4efe6", "#e86aa0", "#7a3ab0", "#1aa0a0", "#f08a2a", "#1e2c5a"];
	g.fillStyle = "#2a1c14"; g.fillRect(0, 0, 2048, 1024);
	for (let i = 0; i < 5200; i++) {
		const x = -110 + r() * 220, y = r() * 100, w = 1.2 + r() * 4.5, h = 0.8 + r() * 2.8;
		const age = Math.max(0, Math.min(1, 1 - y / 70)), c = new THREE.Color(cols[Math.floor(r() * cols.length)]);
		const l = c.r * 0.3 + c.g * 0.59 + c.b * 0.11; c.lerp(new THREE.Color(l * 1.1 + 0.05, l * 0.9 + 0.035, l * 0.6), age * 0.8).multiplyScalar(0.92 - age * 0.35);
		g.fillStyle = "#" + c.getHexString(); g.fillRect(X(x), Y(y + h), (w / 220) * 2048, (h / 110) * 1024);
		g.fillStyle = "rgba(0,0,0,0.3)"; g.fillRect(X(x), Y(y) - 3, (w / 220) * 2048, 3);
	}
	// le passage qui descend en lacets depuis le pied sud jusqu'au fond
	g.strokeStyle = "rgba(20,10,4,0.85)"; g.lineWidth = 22; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath();
	for (const [x, y] of [[52, 6], [40, 10], [20, 13], [-8, 12], [-22, 9], [-14, 6], [0, 4.5]]) g.lineTo(X(x), Y(y));
	g.stroke();
	const gl = g.createRadialGradient(X(0), Y(4.5), 0, X(0), Y(4.5), 120);
	gl.addColorStop(0, "rgba(255,240,180,1)"); gl.addColorStop(0.15, "rgba(255,200,90,0.9)"); gl.addColorStop(1, "rgba(255,160,40,0)");
	g.fillStyle = gl; g.fillRect(0, 0, 2048, 1024);
});
const Coupe: React.FC = () => {
	const geo = useMemo(() => {
		const s = new THREE.Shape(); s.moveTo(-110, 0);
		for (let x = -110; x <= 110; x += 1) s.lineTo(x, Math.max(0, hautMont(x, 0) - 0.3));
		s.lineTo(110, 0); s.closePath();
		const g = new THREE.ShapeGeometry(s), p = g.getAttribute("position"), uv = g.getAttribute("uv") as THREE.BufferAttribute;
		for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + 110) / 220, p.getY(i) / 110);
		return g;
	}, []);
	const tex = useMemo(texCoupe, []);
	return (<group>
		<mesh geometry={geo} position={[0, 0, -0.05]}><meshStandardMaterial map={tex} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={0.18} roughness={0.9} /></mesh>
		<Halo p={[0, 4.5, 0.6]} c="#ffd27a" s={14} o={0.55} />
		<Point p={[0, 5, 3]} c="#ffc860" i={160} portee={22} />
	</group>);
};

// ================================================================ matières de la ville
const jeuNeige = (cle: string, base: string, traces = false): Jeu => {
	const S = 1024, r = alea(cle.length * 97 + 3);
	const hh = document.createElement("canvas"); hh.width = hh.height = S;
	const couleur = toile(`neige-${cle}`, S, S, (g) => {
		const h = hh.getContext("2d")!;
		g.fillStyle = base; g.fillRect(0, 0, S, S); h.fillStyle = "#808080"; h.fillRect(0, 0, S, S);
		for (let i = 0; i < 70; i++) {const x = r() * S, y = r() * S, rx = 40 + r() * 160, ry = 30 + r() * 110;
			g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.18)" : "rgba(150,170,200,0.10)"; g.beginPath(); g.ellipse(x, y, rx, ry, r() * 3, 0, 7); g.fill();
			h.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.25)" : "rgba(0,0,0,0.2)"; h.beginPath(); h.ellipse(x, y, rx, ry, r() * 3, 0, 7); h.fill();}
		if (traces) {
			// empreintes de pas et sillons de luge
			for (let k = 0; k < 9; k++) {const x0 = r() * S; g.strokeStyle = "rgba(120,135,160,0.22)"; g.lineWidth = 10; g.beginPath(); for (let y = 0; y <= S; y += 32) g.lineTo(x0 + Math.sin(y * 0.01 + k) * 30, y); g.stroke();}
			for (let i = 0; i < 420; i++) {const x = r() * S, y = r() * S; g.fillStyle = "rgba(110,125,150,0.22)"; g.beginPath(); g.ellipse(x, y, 7, 13, r() * 0.6, 0, 7); g.fill(); h.fillStyle = "rgba(0,0,0,0.4)"; h.beginPath(); h.ellipse(x, y, 7, 13, 0, 0, 7); h.fill();}
		}
		for (let i = 0; i < 30000; i++) {const s = 1 + r() * 2; g.fillStyle = r() < 0.6 ? `rgba(255,255,255,${0.3 * r()})` : `rgba(120,140,180,${0.12 * r()})`; g.fillRect(r() * S, r() * S, s, s);}
	}).image as HTMLCanvasElement;
	return {couleur, relief: normale(hh, 1.6)};
};
export const MATS = () => {
	const murs = ["#efe4cf", "#f0dc9c", "#e8b49a", "#b9cfe0", "#c6d6b4", "#e8c8c8", "#f2ead8"];
	const m: Record<string, THREE.Material> = {
		neige: matJeu("mt-neige", jeuNeige("mt-neige", "#e6ecf4"), 12, {rug: 0.92, relief: 0.8}),
		neigeToit: matJeu("mt-neige-toit", jeuNeige("mt-neige-toit", "#eef2f8"), 6, {rug: 0.9, relief: 0.7}),
		rue: matJeu("mt-rue", jeuNeige("mt-rue", "#cdd5e0", true), 14, {rug: 0.95, relief: 1.2}),
		place: matJeu("mt-place", dalles2("mt-place", ["#a8aab0", "#9a9ca4", "#b4b6bc", "#8e9098", "#aeb0b8"], "#e4eaf2", 6, 1024, 0.15, 0.2), 8, {rug: 0.9, relief: 1.2}),
		poutre: matJeu("mt-poutre", bois2("mt-poutre", "#5a3a24", 3, 512, true), 2.5, {rug: 0.9}),
		soubas: matJeu("mt-soubas", pierre2("mt-soubas", ["#8a8478", "#7a766c", "#968e80", "#6e6a62"], "#3a3630", 5), 3, {rug: 0.95, relief: 1.3}),
		pierreC: matJeu("mt-pierre-c", pierre2("mt-pierre-c", ["#cfc6b4", "#c2b8a4", "#d8d0be", "#b8ae9a", "#ccc2ae"], "#7a7062", 7), 6, {rug: 0.95, relief: 1.2}),
		pierreG: matJeu("mt-pierre-g", pierre2("mt-pierre-g", ["#a8a49c", "#989488", "#b4b0a6", "#8c887e"], "#55524a", 7), 6, {rug: 0.95, relief: 1.3}),
		toit: matUni("#5a3e38", 0.9), toitB: matUni("#3e3a44", 0.85), cadre: matUni("#f2ece0", 0.6), cadreB: matUni("#6a4a30", 0.8),
		vitre: matUni("#1e2a3c", 0.15, 0.3), chaud: matLumi("#ffc880", 1.15), chaud2: matLumi("#ffd8a0", 1.3),
		fer: matUni("#22222a", 0.5, 0.6), or: matUni("#e2b443", 0.35, 0.35, 0.05), verre: matUni("#cfe0f0", 0.1, 0.2),
		ardoise: matUni("#3a4252", 0.7, 0.1), glace: matUni("#d8ecff", 0.1, 0, 0.15),
	};
	murs.forEach((c, i) => {m["enduit" + i] = matJeu(`mt-enduit-${c}`, enduit(`mt-enduit-${c}`, c), 5, {rug: 0.95, relief: 1});});
	for (const [k, c] of [["voletV", "#3a6a4a"], ["voletB", "#3a5a80"], ["voletR", "#8a2a2a"], ["voletG", "#6a7078"], ["voletJ", "#c89a3a"]])
		m[k] = matJeu(`mt-${k}`, bois2(`mt-${k}`, c, 5, 256, true), 1.4, {rug: 0.8});
	for (const [k, c] of [["porteV", "#2a5a3a"], ["porteR", "#8a1e22"], ["porteB", "#2a3a6a"], ["porteN", "#4a2e1c"]])
		m[k] = matJeu(`mt-${k}`, bois2(`mt-${k}`, c, 4, 256, true), 1.6, {rug: 0.75});
	return m;
};
const cacheG = new Map<string, THREE.BufferGeometry>();
const memo = (k: string, f: () => THREE.BufferGeometry) => {let g = cacheG.get(k); if (!g) {g = f(); cacheG.set(k, g);} return g;};
/** Pavé aux arêtes adoucies, UV en unités. */
export const pave = (w: number, h: number, d: number, r = 0.3) => memo(`pv${w},${h},${d},${r}`, () => {
	const g = new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 0.01, h / 2 - 0.01, d / 2 - 0.01));
	const p = g.getAttribute("position"), n = g.getAttribute("normal"), uv = g.getAttribute("uv") as THREE.BufferAttribute;
	for (let i = 0; i < p.count; i++) {
		const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
		if (ax >= ay && ax >= az) uv.setXY(i, p.getZ(i), p.getY(i)); else if (ay >= az) uv.setXY(i, p.getX(i), p.getZ(i)); else uv.setXY(i, p.getX(i), p.getY(i));
	}
	return g;
});
const pignon = (d: number, haut: number) => memo(`pg${d},${haut}`, () => {
	const s = new THREE.Shape(); s.moveTo(-d / 2, 0); s.lineTo(d / 2, 0); s.lineTo(0, haut); s.closePath();
	const g = new THREE.ExtrudeGeometry(s, {depth: 0.3, bevelEnabled: false}), p = g.getAttribute("position"), uv = g.getAttribute("uv") as THREE.BufferAttribute;
	for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i), p.getY(i));
	return g;
});

// ================================================================ maisons d'hiver (colombages ou pierre, toits enneigés)
const FL = 6.2;
export type MaiH = {x: number; z: number; ry: number; w: number; d: number; et: number; seed: number; colomb?: boolean; pierre?: boolean; mur?: number;
	porte?: string; volet?: string; couronne?: boolean; guirlande?: boolean; allume?: number; cheminee?: boolean};
export type DecoH = {couronnes: [V3, number][]; ampoules: [V3, string][]; stalactites: [V3, number][]; lanternes: V3[]};
export const AMP = ["#ffe0a8", "#ffe0a8", "#ffe0a8", "#ff6a5a", "#7ae08a", "#7ab8ff", "#ffd24a"];
export const ajouteMaisonH = (l: Lot, m: MaiH, M: Record<string, THREE.Material>, D: DecoH) => {
	const r = alea(m.seed), c = Math.cos(m.ry), s = Math.sin(m.ry);
	const P = (x: number, y: number, z: number): V3 => [m.x + x * c + z * s, y, m.z - x * s + z * c];
	const R = (rx = 0, rz = 0, ry = 0): V3 => [rx, m.ry + ry, rz];
	const {w, d, et} = m, H = et * FL + 0.5, k = m.mur ?? Math.floor(r() * 7);
	const mur = m.pierre ? (r() < 0.5 ? M.pierreC : M.pierreG) : M["enduit" + k];
	l.add(mur, boite(w, H, d), P(0, H / 2, 0), R());
	l.add(M.soubas, boite(w + 0.24, 1.1, d + 0.24), P(0, 0.55, 0), R());
	const nw = Math.max(2, Math.floor(w / 3.6)), cw = w / nw, porte = Math.floor(r() * nw);
	const volet = m.volet ?? ["voletV", "voletB", "voletR", "voletG", "voletJ"][Math.floor(r() * 5)];
	// colombages (façade et arrière) : poteaux entre les fenêtres, sablières à chaque étage, croix de Saint-André en allège
	if (m.colomb) for (const f of [1, -1]) {
		const zf = f * (d / 2 + 0.06);
		for (let i = 0; i <= nw; i++) l.add(M.poutre, boite(0.34, H - 1.1, 0.16), P(-w / 2 + i * cw + (i === 0 ? 0.17 : i === nw ? -0.17 : 0), (H + 1.1) / 2, zf), R());
		for (let e = 0; e <= et; e++) l.add(M.poutre, boite(w, 0.34, 0.18), P(0, e === 0 ? 1.25 : e === et ? H - 0.2 : e * FL + 0.25, zf), R());
		for (let e = 1; e < et; e++) for (let i = 0; i < nw; i++) {
			const x = -w / 2 + (i + 0.5) * cw, y0 = e * FL + 0.4, hA = 1.55, a = Math.atan2(hA, cw - 0.4), L = Math.hypot(hA, cw - 0.4);
			for (const sg of [1, -1]) l.add(M.poutre, boite(L, 0.24, 0.14), P(x, y0 + hA / 2, zf + f * 0.01), R(0, sg * a));
		}
	}
	if (m.colomb) for (const f of [1, -1]) for (let e = 0; e <= et; e++) l.add(M.poutre, boite(0.18, 0.34, d), P(f * (w / 2 + 0.06), e === 0 ? 1.25 : e === et ? H - 0.2 : e * FL + 0.25, 0), R());
	// fenêtres (avec volets, appui enneigé), porte
	for (const fz of [1, -1]) for (let e = 0; e < et; e++) for (let i = 0; i < nw; i++) {
		const x = -w / 2 + (i + 0.5) * cw;
		if (fz > 0 && e === 0 && i === porte) {
			l.add(M.cadre, boite(3.4, 5.9, 0.28), P(x, 2.95, d / 2 + 0.06), R());
			l.add(M[m.porte ?? ["porteV", "porteR", "porteB", "porteN"][Math.floor(r() * 4)]], boite(2.8, 5.45, 0.2), P(x, 2.73, d / 2 + 0.16), R());
			l.add(M.or, boite(0.16, 0.16, 0.2), P(x + 1.0, 2.8, d / 2 + 0.3), R());
			l.add(M.soubas, boite(4.0, 0.35, 1.3), P(x, 0.17, d / 2 + 0.6), R()); l.add(M.neige, pave(3.9, 0.3, 1.2, 0.14), P(x, 0.42, d / 2 + 0.62), R());
			if (m.couronne ?? r() < 0.55) D.couronnes.push([P(x, 4.25, d / 2 + 0.36), m.ry]);
			D.lanternes.push(P(x + 2.3, 4.2, d / 2 + 0.4));
			continue;
		}
		const y0 = e * FL + (e === 0 ? 2.0 : 1.7), chaude = r() < (m.allume ?? 0.35);
		l.add(M.cadre, boite(2.5, 3.5, 0.24), P(x, y0 + 1.5, fz * (d / 2 + 0.06)), R());
		l.add(chaude ? (r() < 0.5 ? M.chaud : M.chaud2) : M.vitre, boite(2.0, 3.0, 0.12), P(x, y0 + 1.5, fz * (d / 2 + 0.14)), R());
		l.add(M.cadre, boite(0.14, 3.0, 0.1), P(x, y0 + 1.5, fz * (d / 2 + 0.22)), R()); l.add(M.cadre, boite(2.0, 0.14, 0.1), P(x, y0 + 1.9, fz * (d / 2 + 0.22)), R());
		for (const sx of [-1, 1]) l.add(M[volet], boite(1.15, 3.3, 0.12), P(x + sx * 1.9, y0 + 1.5, fz * (d / 2 + 0.12)), R(0, 0, sx * rad(r() < 0.3 ? 12 : 0)));
		l.add(M.soubas, boite(2.8, 0.2, 0.55), P(x, y0 - 0.12, fz * (d / 2 + 0.28)), R());
		l.add(M.neige, pave(2.7, 0.26, 0.5, 0.12), P(x, y0 + 0.08, fz * (d / 2 + 0.3)), R());
		// côtés : une fenêtre par étage
		if (fz > 0 && i === 0 && d > 7) for (const f of [1, -1]) {
			const ch = r() < (m.allume ?? 0.35) * 0.6;
			l.add(M.cadre, boite(0.24, 3.3, 2.3), P(f * (w / 2 + 0.06), y0 + 1.5, 0), R());
			l.add(ch ? M.chaud : M.vitre, boite(0.12, 2.8, 1.8), P(f * (w / 2 + 0.13), y0 + 1.5, 0), R());
		}
	}
	// toit à deux pans (faîtage parallèle à la façade), épaisse couche de neige, bourrelets, stalactites
	const th = rad(38 + r() * 8), ov = 0.9, D2 = d / 2 + ov, Lp = D2 / Math.cos(th), yR = H + (d / 2) * Math.tan(th), cth = Math.cos(th), sth = Math.sin(th);
	const yEave = yR - D2 * Math.tan(th);
	for (const f of [1, -1]) {
		const yc = yR - (D2 / 2) * Math.tan(th), zc = (f * D2) / 2;
		l.add(m.pierre ? M.toitB : M.toit, boite(w + 1.4, 0.4, Lp), P(0, yc, zc), R(f * th));
		l.add(M.neigeToit, pave(w + 1.5, 0.75, Lp - 0.05, 0.3), P(0, yc + 0.55 * cth, zc + f * 0.55 * sth), R(f * th));
		l.add(M.neigeToit, cylindre(0.42, 0.42, w + 1.5, 10), P(0, yEave + 0.55, f * (D2 - 0.05)), R(0, Math.PI / 2));
		for (let x = -w / 2; x <= w / 2; x += 0.55 + r() * 0.9) if (r() < 0.55) D.stalactites.push([P(x, yEave + 0.1, f * (D2 - 0.02)), 0.4 + r() * 1.3]);
		l.add(mur, pignon(d + 0.02, (d / 2) * Math.tan(th)), P(f > 0 ? w / 2 - 0.3 : -w / 2, H, 0), R(0, 0, Math.PI / 2));
	}
	l.add(M.neigeToit, cylindre(0.55, 0.55, w + 1.5, 12), P(0, yR + 0.55, 0), R(0, Math.PI / 2));
	if (m.cheminee ?? r() < 0.7) {
		const xc = (r() - 0.5) * (w - 3), zc = (r() < 0.5 ? 1 : -1) * d * 0.18, hc = yR + 2.2 - Math.abs(zc) * Math.tan(th);
		l.add(M.soubas, boite(1.5, hc - H + 1, 1.5), P(xc, H + (hc - H + 1) / 2 - 0.5, zc), R());
		l.add(M.neigeToit, pave(1.9, 0.5, 1.9, 0.22), P(xc, hc + 0.3, zc), R());
	}
	// guirlande lumineuse sous l'avant-toit de la façade
	if (m.guirlande ?? r() < 0.55) {
		const n = Math.round(w / 0.7), sag = 2 + Math.floor(r() * 2), coul = r() < 0.5;
		for (let i = 0; i <= n; i++) {const u = i / n, x = -w / 2 + u * w; D.ampoules.push([P(x, yEave - 0.35 - 0.55 * Math.abs(Math.sin(u * Math.PI * sag)), D2 - 0.1), coul ? AMP[Math.floor(r() * AMP.length)] : "#ffe0a8"]);}
	}
	return {H, yR};
};

// (18/12/2026) briques exportées pour « Le cadeau vide » (LieuxCadeauVide.tsx) : simple ajout de `export`, rendu inchangé.
// ================================================================ habillage instancié (couronnes, ampoules, stalactites, sapins)
export const Inst: React.FC<{geo: THREE.BufferGeometry; mat: THREE.Material; items: {p: V3; s: number | V3; ry?: number; rx?: number; c?: string}[]; ombre?: boolean}> = ({geo, mat, items, ombre = true}) => {
	const im = useMemo(() => {
		const m = new THREE.InstancedMesh(geo, mat, Math.max(1, items.length)), o = new THREE.Object3D(), col = new THREE.Color();
		items.forEach((it, i) => {o.position.set(...it.p); o.rotation.set(it.rx ?? 0, it.ry ?? 0, 0); typeof it.s === "number" ? o.scale.setScalar(it.s) : o.scale.set(...it.s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (it.c) m.setColorAt(i, col.set(it.c));});
		m.count = items.length; m.castShadow = ombre; m.receiveShadow = true; m.frustumCulled = false;
		return m;
	}, [geo, mat, items, ombre]);
	return <primitive object={im} />;
};
export const COURONNE = (() => {
	const t = new THREE.TorusGeometry(0.62, 0.22, 8, 22), parts: THREE.BufferGeometry[] = [t];
	const b = new THREE.SphereGeometry(0.2, 8, 6); b.translate(0, -0.62, 0.18); parts.push(b);
	return mergeG(parts);
})();
function mergeG(parts: THREE.BufferGeometry[]) {
	const out = parts.map((g) => {const n = g.index ? g.toNonIndexed() : g; for (const a of Object.keys(n.attributes)) if (a !== "position" && a !== "normal") n.deleteAttribute(a); return n;});
	const pos: number[] = [], nor: number[] = [];
	for (const g of out) {pos.push(...(g.getAttribute("position").array as Float32Array)); nor.push(...(g.getAttribute("normal").array as Float32Array));}
	const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); return g;
}
export const STALAC = (() => {const g = new THREE.ConeGeometry(0.09, 1, 6); g.rotateX(Math.PI); g.translate(0, -0.5, 0); return g;})();
export const AMPOULE = new THREE.SphereGeometry(0.11, 8, 6);
export const BOULE = new THREE.SphereGeometry(1, 12, 8), NOEUD_COUR = new THREE.BoxGeometry(0.5, 0.25, 0.08), LANTERNE = new THREE.BoxGeometry(0.45, 0.7, 0.45);
export const matCouronne = () => matUni("#1e4a2a", 0.85);
export const matInst = (() => {const c = new Map<string, THREE.Material>(); return (k: string, f: () => THREE.Material) => {let m = c.get(k); if (!m) {m = f(); c.set(k, m);} return m;};})();

/** Sapin enneigé (forêt) : cônes empilés. */
export const SAPIN_GEO = (() => {
	const parts: THREE.BufferGeometry[] = [];
	for (let i = 0; i < 4; i++) {const c = new THREE.ConeGeometry(1 - i * 0.2, 1.1, 8); c.translate(0, 0.9 + i * 0.75, 0); parts.push(c);}
	const t = new THREE.CylinderGeometry(0.12, 0.15, 0.9, 6); t.translate(0, 0.45, 0); parts.push(t);
	return mergeG(parts);
})();

// ================================================================ le grand sapin de la place
const texAiguilles = () => {
	const t = toile("sapin-aiguilles", 256, 256, (g) => {
		const r = alea(5); g.fillStyle = "#1c4a2a"; g.fillRect(0, 0, 256, 256);
		for (let i = 0; i < 2600; i++) {const x = r() * 256, y = r() * 256; g.strokeStyle = nuance(["#2a6a3a", "#1a5a30", "#3a7a44", "#14402a"][Math.floor(r() * 4)], 0.9 + r() * 0.3); g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 10, y + 8 + r() * 8); g.stroke();}
	}, [6, 3]);
	return t;
};
export const GrandSapin: React.FC<{p: V3; h?: number; t: number}> = ({p, h = 26, t}) => {
	const {boules, lumieres} = useMemo(() => {
		const r = alea(25), boules: {p: V3; s: number; c: string}[] = [], lumieres: {p: V3; s: number; c: string}[] = [];
		for (let i = 0; i < 70; i++) {const y = 2.5 + r() * (h - 6), rr = (1 - (y - 1.5) / (h - 1)) * h * 0.36 + 0.2, a = r() * 6.28; boules.push({p: [Math.cos(a) * rr, y, Math.sin(a) * rr], s: 0.35 + r() * 0.3, c: ["#c8202a", "#e8b83a", "#2a5ab8", "#f4efe6", "#c8202a"][Math.floor(r() * 5)]});}
		for (let i = 0; i < 220; i++) {const u = i / 220, y = 2 + u * (h - 5), rr = (1 - (y - 1.5) / (h - 1)) * h * 0.355 + 0.3, a = u * 6.28 * 7; lumieres.push({p: [Math.cos(a) * rr, y - 0.2, Math.sin(a) * rr], s: 1, c: "#ffe0a0"});}
		return {boules, lumieres};
	}, [h]);
	const tex = useMemo(texAiguilles, []);
	const etages = 7;
	return (<group position={p}>
		<mesh material={matUni("#4a3020", 0.9)} position={[0, 1.2, 0]} castShadow><cylinderGeometry args={[0.7, 0.9, 2.4, 10]} /></mesh>
		{Array.from({length: etages}, (_, i) => {
			const y0 = 1.6 + (i * (h - 4)) / etages, rr = (1 - i / etages) * h * 0.36 + 1.0, hh = (h - 2) / etages * 1.9;
			return (<group key={i} position={[0, y0 + hh / 2, 0]}>
				<mesh castShadow receiveShadow><coneGeometry args={[rr, hh, 18, 1, true]} /><meshStandardMaterial map={tex} roughness={0.95} side={THREE.DoubleSide} /></mesh>
				<mesh material={matUni("#eef3f8", 0.9)} position={[0, -hh / 2 + 0.45, 0]} castShadow><cylinderGeometry args={[rr * 0.86, rr * 0.99, 0.35, 18, 1, true]} /></mesh>
			</group>);
		})}
		<Inst geo={BOULE} mat={matInst("boule", () => new THREE.MeshStandardMaterial({roughness: 0.25, metalness: 0.3}))} items={boules} />
		<Inst geo={AMPOULE} mat={matInst("lum-sapin", () => new THREE.MeshBasicMaterial({color: new THREE.Color("#ffe0a0").multiplyScalar(2.2), toneMapped: false}))} items={lumieres} ombre={false} />
		<Etoile p={[0, h + 0.4, 0]} s={1.6} />
		<Point p={[0, h * 0.45, 4]} c="#ffd8a0" i={40 * (1 + Math.sin(t * 3) * 0.03)} portee={14} />
	</group>);
};
const Etoile: React.FC<{p: V3; s: number}> = ({p, s}) => {
	const geo = useMemo(() => {
		const sh = new THREE.Shape(); for (let i = 0; i <= 10; i++) {const a = (i / 10) * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.42 : 1; i ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r);}
		const g = new THREE.ExtrudeGeometry(sh, {depth: 0.2, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 1}); g.translate(0, 0, -0.1); return g;
	}, []);
	return (<group position={p} scale={s}>
		<mesh geometry={geo} material={matLumi("#ffd860", 1.6)} />
		<Halo p={[0, 0, 0]} c="#ffd27a" s={3.2} o={0.35} />
	</group>);
};

// ================================================================ la pelleteuse
const JAUNE = "#f0b21a";
/** Pelleteuse jaune sur chenilles (avant vers +z). `bras` = angle de la flèche (°, + = levée), `balancier`, `godet` ; `s` = échelle
 *  (1,7 : cabine ~ 2 fois la hauteur d'un personnage). Toit de cabine à y ≈ 4,65 × s ; `n` = numéro peint. */
export const Pelleteuse: React.FC<{p: V3; ry?: number; s?: number; bras?: number; balancier?: number; godet?: number; n?: number; tourelle?: number}> = ({p, ry = 0, s = 1.7, bras = 30, balancier = 70, godet = 40, n = 1, tourelle = 0}) => {
	const J = matUni(JAUNE, 0.5, 0.1), N = matUni("#202024", 0.6), G = matUni("#7a7a84", 0.5, 0.08), V = matUni("#2a3848", 0.12, 0.4), Ch = matUni("#2a2a2e", 0.95);
	const num = useMemo(() => toile(`pel-num-${n}`, 256, 128, (g) => {g.fillStyle = JAUNE; g.fillRect(0, 0, 256, 128); g.fillStyle = "#1a1a1a"; g.font = '900 86px Outfit, "Arial Black", sans-serif'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("N°" + n, 128, 68);}), [n]);
	const rayures = useMemo(() => {const t = toile("pel-rayures", 256, 64, (g) => {for (let i = -2; i < 10; i++) {g.fillStyle = i % 2 ? "#1a1a1a" : JAUNE; g.beginPath(); g.moveTo(i * 32, 64); g.lineTo(i * 32 + 32, 0); g.lineTo(i * 32 + 64, 0); g.lineTo(i * 32 + 32, 64); g.fill();}}); return t;}, []);
	return (<group position={p} rotation={[0, rad(ry), 0]} scale={s}>
		{[-1, 1].map((k) => (<group key={k} position={[k * 1.55, 0.62, 0]}>
			<mesh geometry={pave(1.05, 1.24, 5.6, 0.5)} material={Ch} castShadow receiveShadow />
			{[-2, -1, 0, 1, 2].map((z) => <mesh key={z} material={G} position={[k * 0.54, 0, z * 1.05]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.32, 0.32, 0.06, 12]} /></mesh>)}
			<mesh geometry={boite(0.7, 0.18, 5.2)} material={J} position={[0, 0.7, 0]} castShadow />
		</group>))}
		<group rotation={[0, rad(tourelle), 0]}>
			<mesh material={G} position={[0, 1.45, 0]}><cylinderGeometry args={[1.3, 1.3, 0.35, 20]} /></mesh>
			<mesh geometry={pave(3.6, 1.5, 4.2, 0.2)} material={J} position={[0, 2.35, -0.3]} castShadow receiveShadow />
			<mesh geometry={pave(3.4, 1.1, 1.1, 0.4)} material={J} position={[0, 2.25, -2.6]} castShadow />
			<mesh position={[0, 2.3, -3.16]}><planeGeometry args={[3.0, 0.5]} /><meshStandardMaterial map={rayures} roughness={0.6} side={THREE.DoubleSide} /></mesh>
			<mesh position={[1.81, 2.45, -0.6]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[1.6, 0.8]} /><meshStandardMaterial map={num} roughness={0.6} /></mesh>
			<mesh material={N} position={[0.9, 3.35, -1.7]}><cylinderGeometry args={[0.12, 0.12, 1.0, 8]} /></mesh>
			{/* cabine vitrée à gauche */}
			<group position={[-0.85, 3.1, 0.75]}>
				<mesh geometry={boite(1.7, 1.6, 2.0)} material={V} position={[0, 0.8, 0]} />
				{[[-0.82, -0.95], [0.82, -0.95], [-0.82, 0.95], [0.82, 0.95]].map(([x, z], i) => <mesh key={i} geometry={boite(0.12, 1.6, 0.12)} material={J} position={[x, 0.8, z]} castShadow />)}
				<mesh geometry={pave(1.9, 0.16, 2.2, 0.06)} material={J} position={[0, 1.62, 0]} castShadow receiveShadow />
				<mesh geometry={boite(1.75, 0.12, 2.05)} material={J} position={[0, 0.06, 0]} />
				<mesh material={matLumi("#ffb030", 1.5)} position={[0.7, 1.75, -0.9]}><cylinderGeometry args={[0.12, 0.12, 0.18, 10]} /></mesh>
			</group>
			{/* flèche, balancier, godet */}
			<group position={[0.55, 2.9, 1.6]} rotation={[-rad(bras), 0, 0]}>
				<mesh geometry={boite(0.55, 0.7, 5.4)} material={J} position={[0, 0, 2.6]} castShadow />
				<mesh material={G} position={[0, -0.55, 1.6]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.12, 0.12, 3.0, 8]} /></mesh>
				<group position={[0, 0, 5.2]} rotation={[rad(balancier), 0, 0]}>
					<mesh geometry={boite(0.45, 0.55, 3.8)} material={J} position={[0, 0, 1.8]} castShadow />
					<group position={[0, 0, 3.7]} rotation={[rad(godet), 0, 0]}>
						<mesh geometry={pave(1.5, 1.0, 1.1, 0.3)} material={G} position={[0, -0.2, 0.5]} castShadow />
						{[-0.55, -0.18, 0.18, 0.55].map((x) => <mesh key={x} material={G} position={[x, -0.75, 0.95]} rotation={[rad(30), 0, 0]}><coneGeometry args={[0.1, 0.4, 5]} /></mesh>)}
					</group>
				</group>
			</group>
		</group>
	</group>);
};
const PELLETEUSES: {p: V3; ry: number; bras: number; balancier: number; godet: number; tourelle: number}[] = (() => {
	const out = [{p: MONT.pelleteuseMaire, ry: 150, bras: 28, balancier: 62, godet: 50, tourelle: 0}];
	const r = alea(12);
	for (let i = 0; i < 11; i++) {
		const a = rad(i < 10 ? -100 + i * 8.6 + (r() - 0.5) * 3 : 32), d = 56 + (i % 3) * 6 + r() * 4, x = Math.sin(a) * d, z = Math.cos(a) * d;
		out.push({p: [x, Math.max(0, hautMont(x, z) - 1.2), z], ry: (Math.atan2(-x, -z) * 180) / Math.PI + (r() - 0.5) * 30, bras: 15 + r() * 40, balancier: 50 + r() * 40, godet: 20 + r() * 60, tourelle: (r() - 0.5) * 30});
	}
	return out;
})();

// ================================================================ neige qui tombe
const texFlocon = () => toile("flocon", 64, 64, (g) => {const d = g.createRadialGradient(32, 32, 0, 32, 32, 30); d.addColorStop(0, "rgba(255,255,255,1)"); d.addColorStop(0.55, "rgba(255,255,255,0.9)"); d.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = d; g.fillRect(0, 0, 64, 64);});
export const Neige: React.FC<{t: number; O: V3; n?: number; S?: number; taille?: number; vide?: number; graine?: number}> = ({t, O, n = 2600, S = 44, taille = 0.13, vide = 2.5, graine = 1}) => {
	const cam = useThree().camera.position;
	const base = useMemo(() => {const r = alea(graine * 977); return Array.from({length: n}, () => [r(), r(), r(), 0.6 + r() * 0.8, r() * 6.28]);}, [n, graine]);
	const geo = useMemo(() => new THREE.BufferGeometry(), []);
	const mat = useMemo(() => new THREE.PointsMaterial({map: texFlocon(), size: taille, sizeAttenuation: true, alphaTest: 0.35, color: "#ffffff", fog: true}), [taille]);
	const pos = new Float32Array(n * 3), cx = cam.x - O[0], cy = cam.y - O[1], cz = cam.z - O[2];
	const md = (v: number) => ((v % S) + S) % S - S / 2;
	let j = 0;
	for (const [a, b, c, v, g] of base) {
		const x = cx + md(a * S + Math.sin(t * 0.7 + g) * 1.2 + t * 0.6 - cx), y = cy + md(b * S - t * 2.2 * v - cy), z = cz + md(c * S + Math.cos(t * 0.5 + g) * 1.2 - cz);
		if (Math.hypot(x - cx, y - cy, z - cz) < vide) continue;
		pos[j++] = x; pos[j++] = y; pos[j++] = z;
	}
	geo.setAttribute("position", new THREE.BufferAttribute(pos.subarray(0, j), 3));
	geo.computeBoundingSphere();
	return <points geometry={geo} material={mat} frustumCulled={false} />;
};

// ================================================================ enseigne de la boulangerie, plaque de la mairie, drapeaux, horloge
const texEnseigne = () => toile("enseigne-boulangerie", 1536, 384, (g) => {
	g.fillStyle = "#6e1620"; g.fillRect(0, 0, 1536, 384); g.strokeStyle = "#e2b443"; g.lineWidth = 16; g.strokeRect(18, 18, 1500, 348);
	g.strokeStyle = "#f2d27a"; g.lineWidth = 4; g.strokeRect(40, 40, 1456, 304);
	g.fillStyle = "#f2c64a"; g.font = '900 190px "Baskerville", Georgia, serif'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("BOULANGERIE", 768, 200);
	const r = alea(9); for (let i = 0; i < 1500; i++) {g.fillStyle = `rgba(${r() < 0.5 ? "255,255,255" : "0,0,0"},0.05)`; g.fillRect(r() * 1536, r() * 384, 3, 3);}
});
const Enseigne: React.FC<{p: V3; ry: number}> = ({p, ry}) => {
	const tex = useMemo(texEnseigne, []);
	return (<group position={p} rotation={[0, ry, 0]}>
		{[-3.6, 3.6].map((x) => <mesh key={x} material={matUni("#22222a", 0.5, 0.6)} position={[x, -7, 0]} castShadow><cylinderGeometry args={[0.16, 0.16, 14, 8]} /></mesh>)}
		<mesh castShadow><boxGeometry args={[9.6, 2.4, 0.25]} /><meshStandardMaterial attach="material-0" color="#4a0e14" /><meshStandardMaterial attach="material-1" color="#4a0e14" /><meshStandardMaterial attach="material-2" color="#f2f4f8" /><meshStandardMaterial attach="material-3" color="#4a0e14" /><meshStandardMaterial attach="material-4" map={tex} roughness={0.55} /><meshStandardMaterial attach="material-5" map={tex} roughness={0.55} /></mesh>
		<mesh geometry={pave(9.7, 0.4, 0.5, 0.18)} material={matUni("#eef3f8", 0.9)} position={[0, 1.35, 0]} castShadow />
		{/* bretzel doré au sommet */}
		<mesh material={matUni("#e2b443", 0.35, 0.4)} position={[0, 2.2, 0]} castShadow><torusGeometry args={[0.6, 0.16, 8, 20]} /></mesh>
	</group>);
};
const texMairie = () => toile("plaque-mairie", 1024, 256, (g) => {g.fillStyle = "#efe6d2"; g.fillRect(0, 0, 1024, 256); g.fillStyle = "#2a2a3a"; g.font = '700 150px "Baskerville", Georgia, serif'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("MAIRIE", 512, 136);});
const texHorloge = () => toile("horloge-mairie", 512, 512, (g) => {
	g.fillStyle = "#f4ecd8"; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill(); g.strokeStyle = "#2a1e14"; g.lineWidth = 14; g.beginPath(); g.arc(256, 256, 236, 0, 7); g.stroke();
	g.fillStyle = "#2a1e14"; g.font = '700 58px "Baskerville", Georgia, serif'; g.textAlign = "center"; g.textBaseline = "middle";
	const rom = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
	for (let i = 0; i < 12; i++) {const a = (i / 12) * Math.PI * 2; g.fillText(rom[i], 256 + Math.sin(a) * 180, 256 - Math.cos(a) * 180);}
	g.lineWidth = 12; g.beginPath(); g.moveTo(256, 256); g.lineTo(256 + 90, 256 - 30); g.stroke(); g.lineWidth = 8; g.beginPath(); g.moveTo(256, 256); g.lineTo(256 - 10, 256 - 160); g.stroke();
});
const texDrapeau = () => toile("drapeau-fr", 192, 128, (g) => {g.fillStyle = "#1e3a8a"; g.fillRect(0, 0, 64, 128); g.fillStyle = "#f4f2ee"; g.fillRect(64, 0, 64, 128); g.fillStyle = "#c8202a"; g.fillRect(128, 0, 64, 128);});
const Drapeau3: React.FC<{p: V3; ry: number; t: number}> = ({p, ry, t}) => {
	const geo = useMemo(() => new THREE.PlaneGeometry(2.6, 1.7, 12, 4), []);
	const pp = geo.getAttribute("position") as THREE.BufferAttribute;
	for (let i = 0; i < pp.count; i++) {const x = pp.getX(i) + 1.3; pp.setZ(i, Math.sin(x * 2.2 - t * 4) * 0.12 * x);}
	pp.needsUpdate = true; geo.computeVertexNormals();
	return (<group position={p} rotation={[0, ry, rad(-30)]}>
		<mesh material={matUni("#d8d8dc", 0.4, 0.6)} position={[0, 1.6, 0]}><cylinderGeometry args={[0.06, 0.06, 3.4, 6]} /></mesh>
		<mesh geometry={geo} position={[1.3, 2.4, 0]} castShadow><meshStandardMaterial map={texDrapeau()} side={THREE.DoubleSide} roughness={0.8} /></mesh>
	</group>);
};

// ================================================================ la ville
type Ville = {lots: {m: THREE.Material; g: THREE.BufferGeometry}[]; D: DecoH; foret: {p: V3; s: number; ry: number}[]; guirl: {pts: V3[]; c: string[]}[]};
const construireVille = (M: Record<string, THREE.Material>): Ville => {
	const l = new Lot(), D: DecoH = {couronnes: [], ampoules: [], stalactites: [], lanternes: []}, r = alea(1225);
	const face = (x: number, z: number) => Math.atan2(-x, -z);
	const libre = (x: number, z: number) => {
		if (Math.hypot(x, z) < 76) return false;
		if (x > -46 && x < 46 && z > 76 && z < 146) return false; // place
		if (Math.abs(x) < 10 && z > 140) return false; // avenue sud
		if (Math.abs(z) < 26 && x > 58) return false; // rue de la boulangerie (rangées posées à part)
		if (Math.abs(z - 10) < 9 && x < -60) return false; // rue de Léo
		if (Math.abs(x) < 9 && z < -70) return false; // rue nord
		if (Math.hypot(x - MONT.eglise[0], z - MONT.eglise[2]) < 26 || Math.hypot(x - MONT.mairie[0], z - MONT.mairie[2]) < 22) return false;
		if (Math.hypot(x - MONT.maisonLeo[0], z - MONT.maisonLeo[2]) < 15) return false;
		return true;
	};
	for (let rr = 100; rr <= 200; rr += 21) {
		const n = Math.floor((2 * Math.PI * rr) / 19);
		for (let i = 0; i < n; i++) {
			const a = (i / n) * Math.PI * 2 + (rr % 2) * 0.1 + (r() - 0.5) * 0.03, x = Math.sin(a) * rr, z = Math.cos(a) * rr;
			if (!libre(x, z) || r() < 0.06) continue;
			ajouteMaisonH(l, {x, z, ry: face(x, z) + (r() - 0.5) * 0.12, w: 12 + Math.floor(r() * 4) * 1.4, d: 9 + r() * 3, et: rr > 160 ? 2 : 2 + (r() < 0.35 ? 1 : 0), seed: Math.floor(r() * 99999), colomb: r() < 0.6, pierre: r() < 0.25}, M, D);
		}
	}
	// maisons autour de la place (face à la place)
	for (const [x, z, ry, w] of [[-34, 150, Math.PI, 14], [-17, 152, Math.PI, 13], [17, 152, Math.PI, 13], [34, 150, Math.PI, 14], [-40, 88, Math.PI / 2, 13], [40, 92, -Math.PI / 2, 13]] as [number, number, number, number][])
		ajouteMaisonH(l, {x, z, ry, w, d: 10, et: 3, seed: Math.floor(r() * 99999), colomb: r() < 0.7, guirlande: true, allume: 0.5}, M, D);
	// rue de la boulangerie (deux rangées, à moitié sous les paquets)
	for (let x = 60; x <= 140; x += 14.5) for (const f of [1, -1]) {
		const bou = f < 0 && x === 74.5;
		ajouteMaisonH(l, {x: bou ? MONT.boulangerie[0] : x, z: f * 17, ry: f > 0 ? Math.PI : 0, w: 13, d: 10, et: bou ? 1 : 2, seed: Math.floor(r() * 99999), colomb: !bou && r() < 0.6, mur: bou ? 6 : undefined, porte: bou ? "porteR" : undefined, guirlande: true}, M, D);
	}
	// maison de Léo : colombages, porte verte, couronne ; la façade regarde la montagne (+x)
	ajouteMaisonH(l, {x: MONT.maisonLeo[0], z: MONT.maisonLeo[2], ry: Math.PI / 2, w: 13, d: 10, et: 2, seed: 4012, colomb: true, mur: 1, porte: "porteV", volet: "voletV", couronne: true, guirlande: true, allume: 0.7}, M, D);
	// église (nef le long de x, porte vers la place) et clocher
	{
		const [ex, , ez] = MONT.eglise;
		ajouteMaisonH(l, {x: ex - 6, z: ez, ry: -Math.PI / 2, w: 32, d: 16, et: 3, seed: 77, pierre: true, guirlande: false, cheminee: false, allume: 0.2, couronne: false}, M, D);
		l.add(M.pierreC, boite(10, 38, 10), [ex + 13, 19, ez], [0, 0, 0]);
		l.add(M.soubas, boite(10.6, 1.2, 10.6), [ex + 13, 0.6, ez], [0, 0, 0]);
		for (const [dx, dz, ry] of [[5.05, 0, Math.PI / 2], [-5.05, 0, Math.PI / 2], [0, 5.05, 0], [0, -5.05, 0]] as [number, number, number][]) {
			l.add(M.vitre, boite(ry ? 0.2 : 2.6, 5, ry ? 2.6 : 0.2), [ex + 13 + dx, 32, ez + dz], [0, 0, 0]);
			l.add(M.neigeToit, pave(ry ? 0.8 : 3.4, 0.4, ry ? 3.4 : 0.8, 0.15), [ex + 13 + dx * 1.04, 29.4, ez + dz * 1.04], [0, 0, 0]);
		}
		l.add(M.cadreB, boite(0.4, 7.5, 4.4), [ex + 18.1, 3.75, ez], [0, 0, 0]);
		l.add(M.neigeToit, pave(10.8, 0.6, 10.8, 0.25), [ex + 13, 38.2, ez], [0, 0, 0]);
	}
	// mairie (trois étages, pierre claire)
	ajouteMaisonH(l, {x: MONT.mairie[0], z: MONT.mairie[2], ry: -Math.PI / 2 - 0.25, w: 26, d: 13, et: 3, seed: 1789, pierre: true, porte: "porteB", volet: "voletB", guirlande: true, couronne: true, allume: 0.4, cheminee: true}, M, D);
	// rues : neige tassée
	const ruban = (x0: number, z0: number, x1: number, z1: number, w: number) => {const L = Math.hypot(x1 - x0, z1 - z0); l.add(M.rue, boite(w, 0.06, L), [(x0 + x1) / 2, 0.03, (z0 + z1) / 2], [0, Math.atan2(x1 - x0, z1 - z0), 0]);};
	ruban(0, 146, 0, 420, 16); ruban(56, 0, 420, 0, 18); ruban(-60, 10, -420, 10, 14); ruban(0, -66, 0, -420, 14);
	const n = 64; for (let i = 0; i < n; i++) {const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2, R0 = 88; ruban(Math.sin(a) * R0, Math.cos(a) * R0, Math.sin(b) * R0, Math.cos(b) * R0, 12);}
	l.add(M.place, boite(88, 0.1, 66), [0, 0.05, 112], [0, 0, 0]);
	// forêt et collines
	const foret: {p: V3; s: number; ry: number}[] = [];
	for (let i = 0; i < 900; i++) {const a = r() * Math.PI * 2, d = 235 + r() * 120, x = Math.sin(a) * d, z = Math.cos(a) * d; if (Math.abs(x) < 14 && z > 0) continue; foret.push({p: [x, 0, z], s: 4 + r() * 5, ry: r() * 6});}
	// guirlandes en travers de l'avenue et de la place
	const guirl: {pts: V3[]; c: string[]}[] = [];
	const chaine = (a: V3, b: V3, sag: number) => {const pts: V3[] = [], c: string[] = []; const N = Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.8); for (let i = 0; i <= N; i++) {const u = i / N; pts.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * Math.sin(u * Math.PI), a[2] + (b[2] - a[2]) * u]); c.push(AMP[Math.floor(r() * AMP.length)]);} guirl.push({pts, c});};
	for (const z of [160, 176, 192]) chaine([-9, 12, z], [9, 12, z], 1.6);
	for (const x of [96, 110, 124]) chaine([x, 11, -11], [x, 11, 11], 1.4);
	chaine([-40, 14, 98], [40, 14, 98], 3.5); chaine([-40, 14, 128], [40, 14, 128], 3.5);
	return {lots: l.fusion(), D, foret, guirl};
};

export const Guirlandes: React.FC<{g: Ville["guirl"]; amp: Ville["D"]["ampoules"]}> = ({g, amp}) => {
	const items = useMemo(() => [...g.flatMap((c) => c.pts.map((p, i) => ({p, s: 1.3, c: c.c[i]}))), ...amp.map(([p, c]) => ({p, s: 1, c}))], [g, amp]);
	const fils = useMemo(() => g.map((c) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c.pts.map((p) => new THREE.Vector3(...p))), c.pts.length * 2, 0.04, 4)), [g]);
	return (<>
		<Inst geo={AMPOULE} mat={matInst("amp", () => {const m = new THREE.MeshBasicMaterial({toneMapped: false}); m.color.setScalar(2.2); return m;})} items={items} ombre={false} />
		{fils.map((f, i) => <mesh key={i} geometry={f} material={matUni("#1a2a1a", 0.8)} />)}
	</>);
};

// ================================================================ le lieu
export type PropsMontagne = {t: number; exalte?: number;
	/** "ville" | "tunnel" | "chambre" | "cuisine" | "four" */ zone?: "ville" | "tunnel" | "chambre" | "cuisine" | "four";
	/** vue en coupe de la montagne (plan 4) */ coupe?: boolean;
	/** 0…1 : papi écarte les trois paquets qui bouchent le passage */ passage?: number;
	/** neige qui tombe (défaut oui en ville) */ neige?: boolean;
	/** tunnel : tremblement du plafond 0…1, ouverture du plafond de la cavité 0…1, nouvelle ligne du couvercle 0…1, boîte posée ou non */
	tremble?: number; ouvert?: number; k?: number; boite?: boolean;
	/** lampe frontale de papi (position, direction) : gérée par le personnage ; ici seulement la lueur de la boîte 0…1 */ lueur?: number;
	/** pelleteuses visibles (défaut oui) */ pelleteuses?: boolean;
	/** v4 : false = sans le grand sapin (insert de la montagne vue de la place) */ sapin?: boolean;
	/** v4 : lueur dorée du cadeau spécial qui filtre entre les paquets au pied de la montagne (0…1, pulse) */ fuite?: number;
	/** false = seule la pelleteuse du maire (les chenilles des autres font des boules noires derrière un visage en gros plan) */ autres?: boolean;
	/** « Les lutins » (17/12/2026) : false = la ville d'hiver SANS la montagne de paquets ni l'entrée du passage (place enneigée seule) */ montagne?: boolean};
export const LieuMontagne: React.FC<PropsMontagne> = (p) => {
	const zone = p.zone ?? "ville";
	PAPIER_U.uT.value = p.t; PAPIER_U.uTr.value = (p.tremble ?? 0) * 0.08;
	const {gl} = useThree(); gl.localClippingEnabled = true;
	if (zone === "tunnel") return <Tunnel t={p.t} tremble={p.tremble ?? 0} ouvert={p.ouvert ?? 0} k={p.k ?? 0} boite={p.boite ?? true} lueur={p.lueur ?? 1} />;
	if (zone === "chambre") return <Chambre t={p.t} />;
	if (zone === "cuisine") return <Cuisine t={p.t} />;
	if (zone === "four") return <Four t={p.t} />;
	return <Ville {...p} />;
};
/** Lueur du cadeau spécial qui perce entre les boîtes tout en bas de la montagne (face à la place) : fentes émissives posées sur la pente, halos et vraie lumière qui pulsent. */
/** (x, hauteur sur la pente, largeur, épaisseur, lacet) : le z est cherché sur la pente réelle à cette hauteur. */
const FENTES: [number, number, number, number, number][] = [[-20, 2.5, 4.4, 0.34, 0.1], [-14, 5, 3.2, 0.26, -0.2], [-9, 2, 5.0, 0.4, 0.05], [-4, 7, 2.8, 0.22, 0.2], [4, 4, 3.4, 0.28, 0.0], [9, 2, 5.0, 0.4, -0.1], [15, 6, 3.0, 0.24, 0.15], [20, 3, 4.2, 0.32, 0.1], [-7, 11, 2.2, 0.18, 0.0], [12, 10, 2.2, 0.18, 0.1]];
const surfaceZ = (x: number, h: number) => {let z = 110; while (z > 0 && hautMont(x, z) < h) z -= 0.5; return z;};
const FuiteDoree: React.FC<{t: number; k: number}> = ({t, k}) => {
	const pul = k * (0.8 + 0.2 * Math.sin(t * 3.4) + 0.08 * Math.sin(t * 9.1 + 1));
	const mat = useMemo(() => new THREE.MeshBasicMaterial({color: "#ffd070", toneMapped: false, transparent: true, depthWrite: false, ...ADDITIF}), []);
	mat.color.setRGB(3.0, 2.2, 1.0).multiplyScalar(0.6 + 0.4 * pul);
	const mh = useMemo(() => new THREE.MeshBasicMaterial({map: halo(), color: "#ffb840", transparent: true, depthWrite: false, toneMapped: false, fog: false, ...ADDITIF}), []);
	mh.opacity = 0.75 * pul;
	const fentes = useMemo(() => FENTES.map(([x, h, w, e, ry]) => ({x, h, w, e, ry, z: surfaceZ(x, h)})), []);
	return (<group>
		{fentes.map(({x, h, w, e, ry, z}, i) => {
			const y = h + 0.5 + e;
			return (<group key={i}>
				<mesh material={mat} position={[x, y, z + 4.5]} rotation={[-0.35, ry, 0]}><planeGeometry args={[w * 1.5, e * 2.6]} /></mesh>
				{/* rai : lueur étirée qui s'échappe vers la place */}
				<sprite position={[x, y + 0.2, z + 5.2]} scale={[w * 5.5, e * 16, 1]}><spriteMaterial map={halo()} color="#ffbe50" transparent opacity={1.0 * pul} depthWrite={false} {...ADDITIF} toneMapped={false} fog={false} /></sprite>
				<mesh material={mh} position={[x, 0.12, z + 10 + w]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[w * 2.2, 9 + w * 2]} /></mesh>
				<Point p={[x, y + 1, z + 7]} c="#ffc060" i={140 * pul} portee={26} />
			</group>);
		})}
	</group>);
};
const Ville: React.FC<PropsMontagne> = ({t, fuite = 0, sapin = true, coupe = false, passage = 0, neige = true, pelleteuses = true, autres = true, montagne = true}) => {
	const M = useMemo(MATS, []);
	const V = useMemo(() => construireVille(M), [M]);
	const mont = useMemo(genMontagne, []);
	const matCoupe = useMemo(() => matPapier("coupe", PLAN_COUPE), []);
	const fondCoupe = useMemo(() => {const m = new THREE.MeshStandardMaterial({roughness: 0.8}); m.clippingPlanes = PLAN_COUPE; return m;}, []);
	// les trois paquets qui bouchent le passage (papi les écarte)
	const bouchons = useMemo(() => {
		const r = alea(333), T = MONT.trou, k = Math.min(1, Math.max(0, passage));
		const base: [V3, V3, number][] = [[[-1.0, 1.1, 0.4], [2.4, 2.2, 2.0], 0.2], [[1.3, 1.0, 0.1], [2.0, 2.0, 2.2], -0.3], [[0.1, 3.0, 0.3], [2.6, 1.8, 2.0], 0.1]];
		const vers: V3[] = [[-4.2, 1.0, 2.6], [4.0, 0.9, 2.2], [-3.0, 1.0, 4.4]];
		return base.map(([o, s, ry], i) => {
			const e = k * k * (3 - 2 * k), y = i === 2 ? o[1] + (1.0 - o[1]) * e + Math.sin(e * Math.PI) * 0.8 : o[1];
			return {...papierAlea(r, 0.1), noeud: i === 1, p: [T[0] + o[0] + (vers[i][0] - o[0]) * e, y, T[2] + o[2] + (vers[i][2] - o[2]) * e] as V3, q: new THREE.Quaternion().setFromAxisAngle(UP, ry + e * (i - 1) * 0.6), s};
		});
	}, [passage]);
	const foretGeo = SAPIN_GEO;
	return (<group>
		{/* sol enneigé */}
		<mesh material={M.neige} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[1400, 1400]} /></mesh>
		<Maillages lot={V.lots} />
		{/* la montagne */}
		{montagne && <Paquets items={mont} mat={coupe ? matCoupe : undefined} />}
		{montagne && <FondMontagne mat={coupe ? fondCoupe : undefined} />}
		{montagne && coupe && <Coupe />}
		{montagne && fuite > 0 && <FuiteDoree t={t} k={fuite} />}
		{/* entrée du passage derrière le sapin */}
		{montagne && <group position={MONT.trou}><Tunnel t={t} entree /></group>}
		{montagne && <Paquets items={bouchons} />}
		{!coupe && sapin && <GrandSapin p={MONT.sapin} t={t} />}
		{/* habillage */}
		<Inst geo={COURONNE} mat={matCouronne()} items={useMemo(() => V.D.couronnes.map(([p, ry]) => ({p, s: 1, ry})), [V])} />
		<Inst geo={NOEUD_COUR} mat={matUni("#c8202a", 0.5)} items={useMemo(() => V.D.couronnes.map(([p, ry]) => ({p: [p[0], p[1] + 0.62, p[2]] as V3, s: 1, ry})), [V])} />
		<Inst geo={STALAC} mat={M.glace} items={useMemo(() => V.D.stalactites.map(([p, l]) => ({p, s: [1, l, 1] as V3})), [V])} ombre={false} />
		<Inst geo={LANTERNE} mat={matLumi("#ffd890", 1.4)} items={useMemo(() => V.D.lanternes.map((p) => ({p, s: 1})), [V])} ombre={false} />
		<Guirlandes g={V.guirl} amp={V.D.ampoules} />
		<Inst geo={foretGeo} mat={matInst("foret", () => new THREE.MeshStandardMaterial({color: "#2a4a3a", roughness: 0.95}))} items={V.foret} />
		<Inst geo={foretGeo} mat={matInst("foret-neige", () => new THREE.MeshStandardMaterial({color: "#eef3f8", roughness: 0.9}))} items={useMemo(() => V.foret.map((f) => ({p: [f.p[0], f.p[1] + 0.25 * f.s, f.p[2]] as V3, s: [f.s * 0.78, f.s * 0.62, f.s * 0.78] as V3, ry: f.ry})), [V])} />
		<Collines centre={[0, 0, 0]} r0={330} r1={700} haut={55} couleurs={["#e8eef4", "#dfe7ef", "#d4dee8", "#c8d4e0"]} seed={7} />
		<Collines centre={[0, -10, 0]} r0={620} r1={1100} haut={190} couleurs={["#c8d6e6", "#b8c8dc", "#d8e2ee"]} seed={11} />
		{/* enseigne de la boulangerie, plaque, horloge, drapeaux de la mairie */}
		<Enseigne p={MONT.enseigne} ry={Math.PI / 2} />
		<group position={[MONT.mairie[0], 0, MONT.mairie[2]]} rotation={[0, -Math.PI / 2 - 0.25, 0]}>
			<mesh position={[0, 6.8, 6.75]}><planeGeometry args={[7, 1.75]} /><meshStandardMaterial map={texMairie()} roughness={0.6} /></mesh>
			<mesh position={[0, 21.6, 6.0]}><circleGeometry args={[2.2, 32]} /><meshStandardMaterial map={texHorloge()} roughness={0.6} /></mesh>
			<mesh material={matUni("#8a6a2a", 0.4, 0.5)} position={[0, 21.6, 5.9]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[2.4, 2.4, 0.2, 32]} /></mesh>
			{[-6, 6].map((x) => <Drapeau3 key={x} p={[x, 7.6, 6.8]} ry={0} t={t} />)}
		</group>
		{/* horloge du clocher */}
		<mesh position={[MONT.eglise[0] + 18.06, 24, MONT.eglise[2]]} rotation={[0, Math.PI / 2, 0]}><circleGeometry args={[2.4, 32]} /><meshStandardMaterial map={texHorloge()} roughness={0.6} /></mesh>
		<Fleche p={[MONT.eglise[0] + 13, 38.4, MONT.eglise[2]]} />
		{/* réverbères de la place */}
		{([[-36, 0, 100], [36, 0, 100], [-36, 0, 136], [36, 0, 136], [-12, 0, 146], [12, 0, 146]] as V3[]).map((q, i) => <Reverbere key={i} p={q} t={t} i={14} portee={16} />)}
		{pelleteuses && PELLETEUSES.map((e, i) => (autres || i === 0) &&  <Pelleteuse key={i} n={i + 1} p={e.p} ry={e.ry} bras={e.bras} balancier={e.balancier} godet={e.godet} tourelle={e.tourelle} />)}
		{neige && <><Neige t={t} O={MONT.O} /><Neige t={t} O={MONT.O} n={7000} S={420} taille={0.9} vide={30} graine={2} /></>}
	</group>);
};
/** Flèche du clocher (pyramide d'ardoise à quatre pans, coulées de neige, croix d'or). */
export const Fleche: React.FC<{p: V3}> = ({p}) => (
	<group position={p}>
		<mesh material={matUni("#3a4252", 0.6, 0.15)} position={[0, 11, 0]} rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[7.1, 22, 4]} /></mesh>
		<mesh material={matUni("#eef3f8", 0.9)} position={[0, 1.0, 0]} rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[7.3, 2.2, 4, 1, true]} /></mesh>
		<mesh material={matUni("#e2b443", 0.35, 0.4)} position={[0, 23.2, 0]}><boxGeometry args={[0.25, 2.6, 0.25]} /></mesh>
		<mesh material={matUni("#e2b443", 0.35, 0.4)} position={[0, 23.6, 0]}><boxGeometry args={[1.4, 0.25, 0.25]} /></mesh>
	</group>
);

// ================================================================ lumière (préréglages)
type P = Partial<Eclairage4Props>;
/** Jour d'hiver doux : ciel blanc bleuté, soleil bas et pâle venu du sud-ouest (côté caméra des plans larges), ombres douces,
 *  neige qui renvoie beaucoup de lumière (hémisphère fort), visages éclairés de face. */
export const ECL_MONT = {
	jour: {amb: "jour", ciel: [[0, "#9fb8d6"], [0.55, "#d4e0ec"], [1, "#eef2f6"]], brume: ["#dfe7f0", 140, 900], hemi: ["#dce8ff", "#c8d0dc", 1.5],
		soleil: {c: "#ffe8cc", i: 2.4, dir: [-40, 26, 60], ombre: 60}, face: {c: "#e4e8ff", i: 3.5, az: 0, el: 8}, ombreSoleil: true,
		etal: {expo: 1.08, sat: 0.12, pastel: 0.18, balance: "#f4f6ff"}} as P,
	/** gros plans dehors : même lumière, zone d'ombre serrée */
	jourProche: {amb: "jour", ciel: [[0, "#9fb8d6"], [0.55, "#d4e0ec"], [1, "#eef2f6"]], brume: ["#dfe7f0", 80, 600], hemi: ["#dce8ff", "#c8d0dc", 1.5],
		soleil: {c: "#ffe8cc", i: 2.4, dir: [-40, 26, 60], ombre: 25}, face: {c: "#e4e8ff", i: 3.5, az: 0, el: 8}, ombreSoleil: true,
		etal: {expo: 1.08, sat: 0.12, pastel: 0.18, balance: "#f4f6ff"}} as P,
	/** tunnel : noir chaud, seule la lampe frontale (sur papi) et la lueur de la boîte éclairent ; visages débouchés doucement */
	tunnel: {amb: "nuit", ciel: "#060403", brume: ["#100804", 10, 46], hemi: ["#ffb070", "#2a1408", 0.18], soleil: {c: "#ffd8a0", i: 0, dir: [0, 10, 0], ombre: 20},
		face: {c: "#ffd2a8", i: 1.6, az: 0, el: 6}, cle: {c: "#ffd8a8", i: 2.2, az: -30, el: 20}, contre: {c: "#ffb060", i: 1.2, az: 160, el: 30},
		etal: {expo: 1.3, sat: 0.18, pastel: 0.1, balance: "#ffffff", vignette: 0.45}} as P,
	/** cavité : lueur dorée de la boîte */
	cavite: {amb: "nuit", ciel: "#060403", brume: ["#140a04", 12, 50], hemi: ["#ffc070", "#2a1408", 0.3], soleil: {c: "#ffd8a0", i: 0, dir: [0, 10, 0], ombre: 20},
		face: {c: "#ffdcae", i: 2.0, az: 0, el: 6}, contre: {c: "#ffc060", i: 1.4, az: 160, el: 30},
		etal: {expo: 1.25, sat: 0.2, pastel: 0.1, balance: "#ffffff", vignette: 0.4}} as P,
	/** plafond ouvert : jour blanc qui tombe du trou */
	ouvert: {amb: "jour", ciel: "#0a0604", brume: ["#1a120c", 20, 80], hemi: ["#e8eeff", "#3a2410", 0.45], soleil: {c: "#ffffff", i: 5.5, dir: [2, 30, 1], ombre: 14},
		face: {c: "#e8ecff", i: 2.4, az: 0, el: 10}, etal: {expo: 1.15, sat: 0.14, pastel: 0.15, vignette: 0.35}} as P,
	/** intérieurs (chambre, cuisine, boulangerie) : lampe chaude, jour bleuté par la fenêtre */
	interieur: {amb: "salle", ciel: "#1a1410", brume: ["#2a1e18", 40, 120], hemi: ["#f0e4d8", "#6a4a34", 0.9], soleil: {c: "#dce6ff", i: 1.4, dir: [8, 10, -14], ombre: 16},
		face: {c: "#fff0e0", i: 2.4, az: 0, el: 8}, etal: {expo: 1.15, sat: 0.2, balance: "#f6f2ff"}} as P,
};
export {matPapier};
