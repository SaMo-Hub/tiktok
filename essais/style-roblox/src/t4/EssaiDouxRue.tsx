// Essai « lumière douce » (22/12/2026) : la rue du monde de « Machin », en MÈTRES (axe −z, façades à x = ±DEMI). Immeubles à façades
// colorées (soubassement, boutiques, corniches, volets à lames, balcons à barreaux, jardinières, mansardes à lucarnes, cheminées), pavés
// bombés, réverbères, fanions, nuages. Chaque maison porte sa plaque de laiton. `gris` (0…1) vide la rue de ses couleurs (image B).
import React, {useMemo} from "react";
import * as THREE from "three";
import {mergeGeometries} from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {alea, toile} from "./Tex4";
import {aReflet} from "./EssaiDouxRendu";

export const DEMI = 5.6;
type Mat = "mur" | "pierre" | "bois" | "verre" | "fer" | "laiton" | "toit" | "tissu" | "feuille";
const rad = THREE.MathUtils.degToRad;
const gl = (h: number, s: number, l: number) => new THREE.Color().setHSL(h, s, l);
/** Couleur vidée : gris-vert de même clarté. */
export const vider = (c: THREE.Color, k: number) => {if (!k) return c; const l = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b, g = new THREE.Color(0.86, 1.0, 0.95).multiplyScalar(0.03 + l * 0.62); return c.clone().lerp(g, k);};

const bruit = (cle: string, base: number, ampl: number, taches: number) => toile("edr-" + cle, 512, 512, (g) => {
	const r = alea(base + taches); g.fillStyle = `rgb(${base},${base},${base})`; g.fillRect(0, 0, 512, 512);
	for (let i = 0; i < taches; i++) {const x = r() * 512, y = r() * 512, R = 20 + r() * 90, v = r() > 0.5 ? 255 : 90, gr = g.createRadialGradient(x, y, 0, x, y, R); gr.addColorStop(0, `rgba(${v},${v},${v},${ampl * r()})`); gr.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = gr; for (const [a, b] of [[0, 0], [512, 0], [-512, 0], [0, 512], [0, -512]]) {g.save(); g.translate(a, b); g.fillRect(x - R, y - R, 2 * R, 2 * R); g.restore();}}
	for (let i = 0; i < 9000; i++) {const v = r() > 0.5 ? 255 : 0; g.fillStyle = `rgba(${v},${v},${v},${0.05 * r()})`; g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 3);}
}, [1, 1]);
const ardoise = () => toile("edr-ardoise", 256, 256, (g) => {
	const r = alea(5); g.fillStyle = "#8a8a8a"; g.fillRect(0, 0, 256, 256);
	for (let j = 0; j < 8; j++) for (let i = -1; i < 8; i++) {const v = 170 + r() * 80, x = i * 32 + (j % 2) * 16, y = j * 32; g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.moveTo(x + 1, y); g.lineTo(x + 31, y); g.lineTo(x + 31, y + 20); g.quadraticCurveTo(x + 16, y + 40, x + 1, y + 20); g.fill(); g.strokeStyle = "rgba(0,0,0,0.45)"; g.lineWidth = 2; g.stroke();}
}, [1, 1]);
const vitre = () => toile("edr-vitre", 128, 192, (g) => {
	const d = g.createLinearGradient(0, 0, 0, 192); d.addColorStop(0, "#5d6f7c"); d.addColorStop(1, "#2a3138"); g.fillStyle = d; g.fillRect(0, 0, 128, 192);
	for (const s of [0, 1]) {g.save(); if (s) {g.translate(128, 0); g.scale(-1, 1);} g.fillStyle = "#efe2c8"; g.beginPath(); g.moveTo(0, 0); g.lineTo(58, 0); g.quadraticCurveTo(46, 90, 14, 120); g.lineTo(18, 192); g.lineTo(0, 192); g.fill(); g.strokeStyle = "rgba(120,90,60,0.35)"; g.lineWidth = 2; for (let i = 0; i < 4; i++) {g.beginPath(); g.moveTo(10 + i * 12, 0); g.quadraticCurveTo(10 + i * 8, 80, 4 + i * 3, 118); g.stroke();} g.restore();}
});
const cacheMat = new Map<string, THREE.MeshStandardMaterial>();
export const matRue = (m: Mat, gris: number): THREE.MeshStandardMaterial => {
	const k = m + gris; let r = cacheMat.get(k); if (r) return r;
	const S = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({vertexColors: true, ...o});
	r = m === "mur" ? S({map: bruit("crepi", 236, 0.16, 60), bumpMap: bruit("crepiB", 128, 0.2, 40), bumpScale: 1.2, roughness: 0.95})
		: m === "pierre" ? S({map: bruit("pierre", 240, 0.12, 40), roughness: 0.85})
		: m === "bois" ? S({roughness: 0.55})
		: m === "verre" ? aReflet(new THREE.MeshStandardMaterial({map: vitre(), color: gris ? "#9aa8a2" : "#fff", roughness: 0.12, metalness: 0.0}), 0.9)
		: m === "fer" ? S({roughness: 0.5, metalness: 0.1})
		: m === "laiton" ? aReflet(new THREE.MeshStandardMaterial({color: "#e0a94a", roughness: 0.28, metalness: 1}), 1.1)
		: m === "toit" ? S({map: ardoise(), bumpMap: ardoise(), bumpScale: 2, roughness: 0.7, side: THREE.DoubleSide})
		: m === "tissu" ? S({roughness: 0.9, side: THREE.DoubleSide})
		: S({roughness: 0.8});
	cacheMat.set(k, r); return r;
};

/** Assembleur : range les géométries par matière, colore par sommet, projette les UV en mètres, puis fusionne. */
export class Bati {
	lots = new Map<Mat, THREE.BufferGeometry[]>(); M = new THREE.Matrix4(); gris: number;
	constructor(gris = 0) {this.gris = gris;}
	pose(x: number, y: number, z: number, ry = 0) {this.M.makeRotationY(ry).setPosition(x, y, z); return this;}
	add(m: Mat, c: string | THREE.Color, g0: THREE.BufferGeometry, p: [number, number, number] = [0, 0, 0], r: [number, number, number] = [0, 0, 0], uv: "metres" | "garde" = "metres", kUv = 0.35) {
		const g = g0.index ? g0.toNonIndexed() : g0.clone(), q = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...r)).setPosition(...p);
		g.applyMatrix4(q);
		const pos = g.getAttribute("position"), n = pos.count, col = new Float32Array(n * 3), cc = vider(new THREE.Color(c as string), m === "laiton" ? 0 : this.gris);
		for (let i = 0; i < n; i++) {col[i * 3] = cc.r; col[i * 3 + 1] = cc.g; col[i * 3 + 2] = cc.b;}
		if (uv === "metres") {const u = new Float32Array(n * 2); for (let i = 0; i < n; i++) {u[i * 2] = (pos.getX(i) + pos.getZ(i)) * kUv; u[i * 2 + 1] = pos.getY(i) * kUv;} g.setAttribute("uv", new THREE.BufferAttribute(u, 2));}
		g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.applyMatrix4(this.M);
		for (const a of Object.keys(g.attributes)) if (!["position", "normal", "uv", "color"].includes(a)) g.deleteAttribute(a);
		if (!this.lots.has(m)) this.lots.set(m, []); this.lots.get(m)!.push(g);
	}
	bloc(m: Mat, c: string | THREE.Color, x: number, y: number, z: number, w: number, h: number, d: number, rond = 0, r: [number, number, number] = [0, 0, 0]) {this.add(m, c, rond ? new RoundedBoxGeometry(w, h, d, 2, Math.min(rond, w / 2.1, h / 2.1, d / 2.1)) : new THREE.BoxGeometry(w, h, d), [x, y, z], r);}
	fin() {return [...this.lots].map(([m, l]) => ({m, g: mergeGeometries(l)!}));}
}

export type Immeuble = {w: number; etages: number; mur: string; volet: string; toit: string; arc?: boolean; balcons?: number[]; store?: [string, string]; nom?: string; tour?: "g" | "d"; graine: number; devanture: string};
const CREME = "#efe3cc", FER = "#2b2a2d";
const FLEURS = ["#d8483a", "#f0a63a", "#f2d9d0", "#c95a86"];
const arcGeo = (R: number, e: number, prof: number) => {const s = new THREE.Shape(); s.absarc(0, 0, R + e, 0, Math.PI, false); s.absarc(0, 0, R, Math.PI, 0, true); return new THREE.ExtrudeGeometry(s, {depth: prof, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2, curveSegments: 14});};
const demiDisque = (R: number) => {const s = new THREE.Shape(); s.absarc(0, 0, R, 0, Math.PI, false); return new THREE.ShapeGeometry(s, 14);};
export const touffe = (b: Bati, x: number, y: number, z: number, w: number, r: () => number, fl: string) => {
	const n = Math.round(w * 11);
	for (let i = 0; i < n; i++) b.add("feuille", gl(0.27 + r() * 0.06, 0.38, 0.24 + r() * 0.1), new THREE.IcosahedronGeometry(0.09 + r() * 0.05, 1), [x + (r() - 0.5) * w, y + r() * 0.12, z + (r() - 0.5) * 0.16]);
	for (let i = 0; i < n; i++) b.add("feuille", fl, new THREE.IcosahedronGeometry(0.045 + r() * 0.025, 1), [x + (r() - 0.5) * w, y + 0.1 + r() * 0.12, z + (r() - 0.35) * 0.26]);
};
const fenetre = (b: Bati, I: Immeuble, x: number, y: number, w: number, h: number, balcon: boolean, r: () => number, detail: boolean) => {
	const R = w / 2, arc = !!I.arc, hr = arc ? h - R : h;
	b.add("verre", "#fff", new THREE.PlaneGeometry(w, hr), [x, y + hr / 2, 0.03], [0, 0, 0], "garde");
	if (arc) b.add("verre", "#fff", demiDisque(R), [x, y + hr, 0.03], [0, 0, 0], "garde");
	// encadrement, croisée, appui, fronton
	for (const s of [-1, 1]) b.bloc("pierre", CREME, x + s * (R + 0.09), y + hr / 2, 0.08, 0.18, hr, 0.2, 0.03);
	if (arc) b.add("pierre", CREME, arcGeo(R, 0.18, 0.17), [x, y + hr, 0]);
	else {b.bloc("pierre", CREME, x, y + h + 0.1, 0.09, w + 0.42, 0.2, 0.24, 0.03); b.bloc("pierre", CREME, x, y + h + 0.26, 0.15, w + 0.6, 0.11, 0.36, 0.03);}
	b.bloc("pierre", "#e2d3b6", x, y + h + (arc ? 0.1 : 0.1), 0.17, 0.2, 0.34, 0.2, 0.04);
	b.bloc("bois", "#f5ecdb", x, y + hr / 2, 0.06, 0.07, hr, 0.06); for (const k of arc ? [0.4, 0.98] : [0.36, 0.7]) b.bloc("bois", "#f5ecdb", x, y + hr * k, 0.055, w, 0.05, 0.05);
	b.bloc("bois", "#f5ecdb", x - R + 0.03, y + hr / 2, 0.055, 0.06, hr, 0.05); b.bloc("bois", "#f5ecdb", x + R - 0.03, y + hr / 2, 0.055, 0.06, hr, 0.05);
	b.bloc("pierre", CREME, x, y - 0.07, 0.17, w + 0.5, 0.14, 0.4, 0.04);
	// volets à lames, ouverts contre le mur (parfois entrebâillés)
	const lv = w * 0.52, hv = hr * 0.99;
	for (const s of [-1, 1]) {
		const a = r() < 0.3 ? 0.5 + r() * 0.5 : 0.06, ox = x + s * (R + 0.2), M0 = b.M.clone();
		b.M = M0.clone().multiply(new THREE.Matrix4().makeRotationY(-s * a).setPosition(ox, y, 0.13));
		const cx = s * lv / 2;
		for (const q of [-1, 1]) b.bloc("bois", I.volet, cx + q * (lv / 2 - 0.035), hv / 2, 0, 0.07, hv, 0.06, detail ? 0.012 : 0);
		for (const q of [0.03, 0.5, 0.97]) b.bloc("bois", I.volet, cx, hv * q, 0, lv, 0.09, 0.055);
		const n = Math.round(hv / 0.12); for (let i = 1; i < n; i++) b.bloc("bois", new THREE.Color(I.volet).multiplyScalar(0.9), cx, (hv * i) / n, 0, lv - 0.12, 0.085, 0.022, 0, [0.6, 0, 0]);
		b.M = M0;
	}
	if (balcon) {
		const W = w + 1.15, D = 0.75; b.bloc("pierre", CREME, x, y - 0.13, D / 2, W, 0.16, D + 0.1, 0.04); for (const s of [-1, 1]) b.bloc("pierre", CREME, x + s * W * 0.33, y - 0.36, 0.2, 0.16, 0.32, 0.4, 0.06);
		const bar = (px: number, pz: number) => b.bloc("fer", FER, px, y + 0.42, pz, 0.028, 0.9, 0.028);
		const n = Math.round(W / 0.13); for (let i = 0; i <= n; i++) bar(x - W / 2 + 0.04 + (i / n) * (W - 0.08), D);
		for (const s of [-1, 1]) for (let i = 0; i < 5; i++) bar(x + s * (W / 2 - 0.04), 0.1 + i * 0.13);
		for (const yy of [0.02, 0.62, 0.9]) {b.bloc("fer", FER, x, y + yy, D, W, yy > 0.8 ? 0.06 : 0.03, yy > 0.8 ? 0.07 : 0.03, yy > 0.8 ? 0.02 : 0); for (const s of [-1, 1]) b.bloc("fer", FER, x + s * (W / 2 - 0.04), y + yy, D / 2, 0.04, 0.04, D);}
		if (r() < 0.75) {b.bloc("bois", "#b5633c", x, y + 0.66, D + 0.13, W * 0.8, 0.2, 0.22, 0.03); touffe(b, x, y + 0.8, D + 0.14, W * 0.78, r, FLEURS[Math.floor(r() * 4)]);}
	} else if (r() < 0.4) {b.bloc("bois", "#b5633c", x, y + 0.08, 0.3, w * 0.95, 0.18, 0.22, 0.03); touffe(b, x, y + 0.2, 0.3, w * 0.9, r, FLEURS[Math.floor(r() * 4)]);}
};
const HR = 4.3, HE = 3.15;
export const immeuble = (b: Bati, I: Immeuble, detail: boolean) => {
	const r = alea(I.graine), {w, etages} = I, H = HR + etages * HE, P = 7, cx = w / 2, dev = I.devanture;
	b.bloc("mur", I.mur, cx, H / 2, -P / 2, w, H, P);
	// rez-de-chaussée : soubassement à refends, boutique, porte
	for (let j = 0; j < 7; j++) for (const s of [0, 1]) b.bloc("pierre", new THREE.Color("#d9c7a6").multiplyScalar(0.92 + r() * 0.12), s ? w - 0.32 : 0.32, 0.3 + j * 0.6, 0.02, j % 2 ? 0.5 : 0.64, 0.56, 0.22, 0.05);
	b.bloc("bois", dev, cx, 3.52, 0.14, w - 1.3, 0.66, 0.3, 0.05); b.bloc("bois", new THREE.Color(dev).multiplyScalar(0.8), cx, 3.9, 0.24, w - 1.15, 0.12, 0.5, 0.04);
	const lp = 1.25, lb = w - 1.5 - lp, xb = 0.75 + lb / 2, xp = w - 0.75 - lp / 2;
	b.bloc("bois", dev, xb, 0.42, 0.1, lb, 0.84, 0.24, 0.04); b.add("verre", "#fff", new THREE.PlaneGeometry(lb - 0.2, 2.3), [xb, 2.0, 0.06], [0, 0, 0], "garde");
	const nv = Math.max(2, Math.round(lb / 0.95)); for (let i = 0; i <= nv; i++) b.bloc("bois", dev, xb - lb / 2 + (i / nv) * lb, 2.0, 0.12, 0.11, 2.4, 0.16, 0.03);
	b.bloc("bois", dev, xb, 2.62, 0.12, lb, 0.09, 0.14, 0.03); b.bloc("bois", dev, xb, 3.16, 0.12, lb, 0.12, 0.18, 0.03);
	b.bloc("bois", new THREE.Color(I.volet).multiplyScalar(0.8), xp, 1.35, 0.06, lp - 0.1, 2.7, 0.14, 0.03); for (const [yy, hh] of [[0.62, 0.8], [1.95, 1.2]]) b.bloc("bois", new THREE.Color(I.volet).multiplyScalar(1.0), xp, yy, 0.13, lp - 0.42, hh, 0.07, 0.03);
	b.add("laiton", "#fff", new THREE.SphereGeometry(0.06, 10, 8), [xp - 0.42, 1.3, 0.2]); b.bloc("pierre", "#cbbb9e", xp, 0.08, 0.4, lp + 0.3, 0.16, 0.7, 0.04);
	for (const s of [-1, 1]) b.bloc("pierre", CREME, xp + s * (lp / 2 + 0.06), 1.5, 0.1, 0.16, 3.0, 0.22, 0.03);
	if (I.store) {
		const n = Math.round((w - 1.2) / 0.36), lw = (w - 1.2) / n;
		for (let i = 0; i < n; i++) {
			const x = 0.6 + (i + 0.5) * lw, c = I.store[i % 2];
			b.bloc("tissu", c, x, 3.02, 0.92, lw, 0.03, 1.55, 0, [0.42, 0, 0]);
			b.add("tissu", c, new THREE.CylinderGeometry(lw / 2, lw / 2, 0.03, 14, 1, false, -Math.PI / 2, Math.PI), [x, 2.52, 1.63], [Math.PI / 2, 0, 0]); b.bloc("tissu", c, x, 2.6, 1.63, lw, 0.18, 0.03);
		}
	}
	// corniche entre rez-de-chaussée et étages
	const corniche = (y: number, k: number) => {b.bloc("pierre", CREME, cx, y, 0.12 * k, w + 0.1, 0.16, 0.36 * k, 0.03); b.bloc("pierre", "#e4d6ba", cx, y + 0.15, 0.2 * k, w + 0.24, 0.14, 0.5 * k, 0.04);};
	corniche(HR - 0.1, 1);
	const n = Math.max(2, Math.floor(w / 2.55)), pas = w / n;
	for (let e = 0; e < etages; e++) {
		const y = HR + e * HE + 0.72, bal = (I.balcons ?? []).includes(e);
		for (let i = 0; i < n; i++) fenetre(b, I, pas * (i + 0.5), y, 1.08, 1.95, bal, r, detail);
		if (e) b.bloc("pierre", "#e6d8bd", cx, HR + e * HE + 0.02, 0.06, w, 0.12, 0.2, 0.03);
	}
	for (let j = 0; j < etages * 6; j++) for (const s of [0, 1]) b.bloc("pierre", CREME, s ? w - (j % 2 ? 0.17 : 0.25) : (j % 2 ? 0.17 : 0.25), HR + 0.34 + j * (HE / 6), 0.03, j % 2 ? 0.34 : 0.5, HE / 6 - 0.04, 0.14, detail ? 0.03 : 0);
	// corniche haute à modillons, comble mansardé, lucarnes, cheminées
	corniche(H - 0.05, 1.6); const nm = Math.round(w / 0.42); for (let i = 0; i < nm; i++) b.bloc("pierre", CREME, (i + 0.5) * (w / nm), H - 0.26, 0.2, 0.16, 0.24, 0.42, 0.04);
	const ht = 2.7, rec = 1.25, tr = new THREE.BufferGeometry(), A = [[-0.1, 0, 0.1], [w + 0.1, 0, 0.1], [w - 0.4, ht, -rec], [0.4, ht, -rec]], uvq = [[0, 0], [w * 0.55, 0], [w * 0.55, ht * 0.6], [0, ht * 0.6]];
	const f = [0, 1, 2, 0, 2, 3]; tr.setAttribute("position", new THREE.Float32BufferAttribute(f.flatMap((i) => A[i]), 3)); tr.setAttribute("uv", new THREE.Float32BufferAttribute(f.flatMap((i) => uvq[i]), 2)); tr.computeVertexNormals();
	b.add("toit", I.toit, tr, [0, H + 0.08, 0], [0, 0, 0], "garde");
	for (const s of [0, 1]) {const c = new THREE.BufferGeometry(), X = s ? w + 0.1 : -0.1, X2 = s ? w - 0.4 : 0.4, q = [[X, 0, 0.1], [X, 0, -P], [X2, ht, -P + 1], [X2, ht, -rec]], o = s ? f : [0, 2, 1, 0, 3, 2], uu = [[0, 0], [P * 0.55, 0], [P * 0.55, 1.6], [0.6, 1.6]]; c.setAttribute("position", new THREE.Float32BufferAttribute(o.flatMap((i) => q[i]), 3)); c.setAttribute("uv", new THREE.Float32BufferAttribute(o.flatMap((i) => uu[i]), 2)); c.computeVertexNormals(); b.add("toit", I.toit, c, [0, H + 0.08, 0], [0, 0, 0], "garde");}
	b.bloc("pierre", "#8d8a86", cx, H + ht + 0.1, -P / 2 - 0.4, w - 0.7, 0.14, P - 1.4, 0.03);
	for (let i = 0; i < n; i++) {
		const x = pas * (i + 0.5), y = H + 0.5;
		b.bloc("pierre", CREME, x, y + 0.72, -0.55, 1.15, 1.45, 1.3, 0.04); b.add("verre", "#fff", new THREE.PlaneGeometry(0.72, 1.05), [x, y + 0.72, 0.115], [0, 0, 0], "garde"); b.bloc("bois", "#f5ecdb", x, y + 0.72, 0.13, 0.05, 1.05, 0.04); b.bloc("bois", "#f5ecdb", x, y + 0.8, 0.13, 0.72, 0.05, 0.04);
		const fr = new THREE.Shape(); fr.moveTo(-0.72, 0); fr.lineTo(0.72, 0); fr.lineTo(0, 0.62); fr.lineTo(-0.72, 0);
		b.add("toit", new THREE.Color(I.toit), new THREE.ExtrudeGeometry(fr, {depth: 1.5, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 1}), [x, y + 1.46, -1.25]);
		b.add("pierre", CREME, new THREE.CylinderGeometry(0.15, 0.15, 0.06, 16), [x, y + 1.68, 0.3], [Math.PI / 2, 0, 0]);
	}
	for (let i = 0; i < 2; i++) {const x = i ? w - 0.7 : 0.8, h = 1.7 + r(); b.bloc("mur", "#b0694a", x, H + ht + h / 2, -2.6, 0.8, h, 1.3, 0.04); b.bloc("pierre", CREME, x, H + ht + h, -2.6, 0.98, 0.16, 1.46, 0.04); for (const q of [-0.35, 0.05, 0.4]) b.add("pierre", "#c97a50", new THREE.CylinderGeometry(0.11, 0.14, 0.5, 12), [x, H + ht + h + 0.32, -2.6 + q]);}
	// tourelle d'angle ronde
	if (I.tour) {
		const x = I.tour === "g" ? 0.2 : w - 0.2, R = 1.55, y0 = HR + 0.4, h = H - y0 + 2.2;
		b.add("mur", new THREE.Color(I.mur).offsetHSL(0.01, 0, 0.03), new THREE.CylinderGeometry(R, R, h, 32), [x, y0 + h / 2, 0.1]); b.add("pierre", CREME, new THREE.CylinderGeometry(R + 0.05, 0.35, 1.5, 32), [x, y0 - 0.72, 0.1]);
		for (const [yy, rr, hh] of [[y0 + 0.08, R + 0.14, 0.2], [y0 + h * 0.48, R + 0.1, 0.16], [y0 + h - 0.12, R + 0.26, 0.28]]) b.add("pierre", CREME, new THREE.CylinderGeometry(rr, rr, hh, 32), [x, yy, 0.1]);
		for (let e = 0; e < 4; e++) for (const a of [-0.95, 0, 0.95]) {const y = y0 + 0.75 + e * (h - 1.2) / 4, M0 = b.M.clone(); b.M = M0.clone().multiply(new THREE.Matrix4().makeRotationY(a).setPosition(x + Math.sin(a) * (R - 0.04), y, 0.1 + Math.cos(a) * (R - 0.04))); fenetre(b, {...I, arc: true, volet: I.volet}, 0, 0, 0.6, 1.5, false, () => 0.9, detail); b.M = M0;}
		b.add("toit", I.toit, new THREE.LatheGeometry([[R + 0.45, 0], [R + 0.05, 0.6], [R * 0.6, 2.3], [R * 0.28, 4.1], [0.04, 5.6]].map(([a, c]) => new THREE.Vector2(a, c)), 32), [x, y0 + h, 0.1]);
		b.add("laiton", "#fff", new THREE.SphereGeometry(0.16, 14, 10), [x, y0 + h + 5.65, 0.1]); b.add("laiton", "#fff", new THREE.CylinderGeometry(0.03, 0.03, 1.2, 8), [x, y0 + h + 6.2, 0.1]);
	}
};

// ---------------------------------------------------------------- plaque de laiton gravée
const cachePlaque = new Map<string, THREE.MeshStandardMaterial>();
/** Matière d'une plaque gravée : fond de laiton brossé, lettres creusées et noircies, filet. `encre` = couleur des lettres (peintes). */
export const matPlaque = (nom: string, ratio = 2.6, encre = "#3b2410", patine = 1) => {
	const k = `${nom}|${ratio}|${encre}`; let m = cachePlaque.get(k); if (m) return m;
	const W = 1024, H = Math.round(W / ratio), police = (g: CanvasRenderingContext2D) => {let s = H * 0.62; do {g.font = `700 ${s}px Georgia, serif`; s *= 0.96;} while (g.measureText(nom).width > W * 0.8); g.textAlign = "center"; g.textBaseline = "middle";};
	const map = toile("plq-" + k, W, H, (g) => {
		const r = alea(9); g.fillStyle = "#e6b255"; g.fillRect(0, 0, W, H);
		for (let i = 0; i < 1600; i++) {g.fillStyle = `rgba(${r() > 0.5 ? "255,225,150" : "120,70,20"},${0.07 * r() * patine})`; g.fillRect(r() * W - 100, r() * H, 100 + r() * 300, 1.5);}
		g.strokeStyle = "rgba(80,45,12,0.85)"; g.lineWidth = H * 0.022; g.strokeRect(H * 0.09, H * 0.09, W - H * 0.18, H - H * 0.18); police(g); g.fillStyle = encre; g.fillText(nom, W / 2, H * 0.53);
	});
	const relief = toile("plqB-" + k, W, H, (g) => {g.fillStyle = "#fff"; g.fillRect(0, 0, W, H); g.strokeStyle = "#444"; g.lineWidth = H * 0.022; g.strokeRect(H * 0.09, H * 0.09, W - H * 0.18, H - H * 0.18); g.filter = "blur(2px)"; police(g); g.fillStyle = "#222"; g.fillText(nom, W / 2, H * 0.53);}, undefined, false);
	const metal = toile("plqM-" + k, W, H, (g) => {g.fillStyle = "#fff"; g.fillRect(0, 0, W, H); police(g); g.fillStyle = "#0a0a0a"; g.fillText(nom, W / 2, H * 0.53);}, undefined, false);
	m = aReflet(new THREE.MeshStandardMaterial({map, bumpMap: relief, bumpScale: 3, metalnessMap: metal, metalness: 1, roughness: 0.34}), 1.15); cachePlaque.set(k, m); return m;
};
export const LAITON = aReflet(new THREE.MeshStandardMaterial({color: "#e0a94a", metalness: 1, roughness: 0.26}), 1.15);
const cacheGeo = new Map<string, THREE.BufferGeometry>();
export const rond = (w: number, h: number, d: number, r: number, s = 4) => {const k = [w, h, d, r, s].join(); let g = cacheGeo.get(k); if (!g) {g = new RoundedBoxGeometry(w, h, d, s, r); cacheGeo.set(k, g);} return g;};
export const Plaque: React.FC<{nom: string; w: number; encre?: string; ratio?: number}> = ({nom, w, encre, ratio = 2.6}) => {
	const h = w / ratio;
	return (<group>
		<mesh geometry={rond(w, h, w * 0.07, w * 0.03)} material={LAITON} castShadow receiveShadow />
		<mesh geometry={useMemo(() => new THREE.PlaneGeometry(w * 0.95, h * 0.9), [w, h])} material={matPlaque(nom, ratio, encre)} position={[0, 0, w * 0.0355]} receiveShadow />
		{[-1, 1].map((s) => <mesh key={s} material={LAITON} position={[s * w * 0.455, 0, w * 0.035]} scale={[1, 1, 0.6]}><sphereGeometry args={[w * 0.02, 12, 8]} /></mesh>)}
	</group>);
};

// ---------------------------------------------------------------- la rue assemblée
const V = (o: Partial<Immeuble> & Pick<Immeuble, "w" | "etages" | "mur" | "volet" | "graine">): Immeuble => ({toit: "#6f7b88", devanture: "#3e5a50", ...o});
const GAUCHE: Immeuble[] = [
	V({w: 8.2, etages: 3, mur: "#7fae95", volet: "#e8dcc2", graine: 3, balcons: [0, 2], store: ["#c8553f", "#f3e6cf"], devanture: "#6b3b2c", nom: "LÉONTINE"}),
	V({w: 7.6, etages: 4, mur: "#d9a396", volet: "#3f7d78", graine: 8, arc: true, balcons: [1], devanture: "#2f5a62", nom: "BASILE", tour: "g"}),
	V({w: 7.8, etages: 3, mur: "#a9c3c6", volet: "#f0e4cd", graine: 12, balcons: [0, 1], store: ["#3f7d78", "#f3e6cf"], devanture: "#7a4a30", nom: "SUZON"}),
	V({w: 8.0, etages: 4, mur: "#8fb3c4", volet: "#a5492f", graine: 21, arc: true, balcons: [2], devanture: "#40566e", nom: "GASPARD"}),
	V({w: 7.8, etages: 3, mur: "#ead6a4", volet: "#5d8a5e", graine: 25, balcons: [0], devanture: "#7a4a30", nom: "ODILE"}),
	V({w: 8.0, etages: 4, mur: "#cf7f62", volet: "#efe2c8", graine: 31, balcons: [1], devanture: "#40566e", nom: "MARIN"}),
];
const DROITE: Immeuble[] = [
	V({w: 8.4, etages: 3, mur: "#e7b75f", volet: "#a5492f", graine: 41, arc: true, balcons: [0, 1], store: ["#d99a35", "#f6ead2"], devanture: "#315f63", toit: "#a65a3e", nom: "PRUNE"}),
	V({w: 7.6, etages: 4, mur: "#d27a63", volet: "#e9dcc0", graine: 45, balcons: [0, 2], devanture: "#5a3a2a", nom: "ANSELME"}),
	V({w: 7.8, etages: 3, mur: "#86b5ab", volet: "#efe2c8", graine: 52, arc: true, balcons: [1], store: ["#c8553f", "#f3e6cf"], devanture: "#7a4a30", toit: "#a65a3e", nom: "COLETTE", tour: "d"}),
	V({w: 8.0, etages: 4, mur: "#efd9a8", volet: "#3f7d78", graine: 57, balcons: [0, 2], devanture: "#40566e", nom: "ÉMILE"}),
	V({w: 7.8, etages: 3, mur: "#c98fa0", volet: "#efe2c8", graine: 63, balcons: [1], devanture: "#5a3a2a", nom: "ROSE"}),
	V({w: 8.0, etages: 4, mur: "#9fb98a", volet: "#efe2c8", graine: 66, balcons: [0], devanture: "#7a4a30", nom: "TITUS"}),
];
const cacheRue = new Map<string, {m: Mat; g: THREE.BufferGeometry}[]>();
const Z0 = -13;
const construire = (gris: number) => {
	let L = cacheRue.get("r" + gris); if (L) return L;
	const b = new Bati(gris);
	let z = Z0; GAUCHE.forEach((I, i) => {b.pose(-DEMI, 0.14, z, Math.PI / 2); z -= I.w + 0.05; immeuble(b, I, i < 3);});
	z = Z0; DROITE.forEach((I, i) => {b.pose(DEMI, 0.14, z - I.w, -Math.PI / 2); z -= I.w + 0.05; immeuble(b, I, i < 3);});
	// fond de rue : trois immeubles de face
	[{...GAUCHE[2], etages: 2, mur: "#e8c48a", graine: 71, w: 7.4}, {...DROITE[1], etages: 3, mur: "#9bbcc2", graine: 72, w: 7.6}, {...GAUCHE[0], etages: 2, mur: "#dd9a80", graine: 73, w: 7.4}].forEach((I, i) => {b.pose(-11.2 + i * 7.5, 0.14, Z0 - 58, 0); immeuble(b, I, false);});
	b.pose(0, 0, 0);
	// trottoirs et bordures
	const r = alea(77);
	for (const s of [-1, 1]) for (let q = 0; q < 62; q++) {b.bloc("pierre", new THREE.Color("#cbbba0").multiplyScalar(0.9 + r() * 0.16), s * (DEMI - 1.62), 0.07, 2 - q * 1.02, 0.3, 0.2, 1.0, 0.05); for (const [dx, lw] of [[1.05, 0.82], [0.38, 0.5]]) b.bloc("pierre", new THREE.Color("#c3b295").multiplyScalar(0.88 + r() * 0.18), s * (DEMI - dx + 0.05), 0.06, 2 - q * 1.02 - r() * 0.04, lw, 0.16, 0.99, 0.03);}
	// réverbères
	const REV: [number, number][] = [[-1, -14.5], [1, -21], [-1, -29], [1, -37], [-1, -45], [1, -53]];
	for (const [s, zz] of REV) {
		const x = s * (DEMI - 1.2); b.add("fer", "#26352f", new THREE.CylinderGeometry(0.2, 0.26, 0.5, 12), [x, 0.38, zz]); b.add("fer", "#26352f", new THREE.CylinderGeometry(0.055, 0.09, 3.4, 12), [x, 2.2, zz]);
		for (const y of [0.68, 2.4, 3.75]) b.add("laiton", "#fff", new THREE.TorusGeometry(0.1, 0.035, 8, 16), [x, y, zz], [Math.PI / 2, 0, 0]);
		b.add("tissu", "#fff3d6", new THREE.CylinderGeometry(0.27, 0.17, 0.6, 6), [x, 4.15, zz]); b.add("fer", "#26352f", new THREE.ConeGeometry(0.38, 0.32, 6), [x, 4.6, zz]); b.add("fer", "#26352f", new THREE.CylinderGeometry(0.2, 0.2, 0.06, 6), [x, 3.84, zz]); b.add("laiton", "#fff", new THREE.SphereGeometry(0.06, 10, 8), [x, 4.8, zz]);
	}
	// fanions en guirlandes d'une façade à l'autre
	const CF = ["#d8553f", "#f0c25a", "#f4ead6", "#4f9088", "#e39a7a"];
	([[-16, 7.6, 6.7], [-22, 8.6, 9.4], [-29, 7.4, 8.2], [-37, 9.2, 8.2], [-46, 8, 9]] as const).forEach(([zz, ya, yb], q) => {
		const n = 22, P = (t: number) => new THREE.Vector3(-DEMI + 0.3 + t * (2 * DEMI - 0.6), ya + (yb - ya) * t - Math.sin(t * Math.PI) * 1.25, zz + (q % 2 ? 1 : -1) * (t - 0.5) * 3);
		b.add("fer", "#6a5a48", new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({length: 14}, (_, i) => P(i / 13))), 40, 0.013, 5));
		for (let i = 0; i < n; i++) {const p = P((i + 0.5) / n), s = new THREE.Shape(); s.moveTo(-0.19, 0); s.lineTo(0.19, 0); s.lineTo(0, -0.46); b.add("tissu", CF[(i + q) % 5], new THREE.ShapeGeometry(s), [p.x, p.y, p.z], [(r() - 0.5) * 0.7, (r() - 0.5) * 0.5, 0]);}
	});
	// étal de fleurs, tonneaux, bancs
	for (const [x, zz, s] of [[-3.55, -28, 1], [3.7, -26, -1]] as const) {
		b.bloc("bois", "#8a5a38", x, 0.85, zz, 1.0, 0.1, 2.2, 0.03); for (const q of [-0.95, 0.95]) for (const o of [-0.4, 0.4]) b.bloc("bois", "#7a4c2e", x + o, 0.47, zz + q, 0.08, 0.7, 0.08, 0.02);
		for (let i = 0; i < 4; i++) {const zq = zz - 0.8 + i * 0.53; b.add("pierre", i % 2 ? "#c97a50" : "#4f9088", new THREE.CylinderGeometry(0.2, 0.15, 0.34, 16), [x + s * 0.1, 1.07, zq]); touffe(b, x + s * 0.1, 1.32, zq, 0.42, r, FLEURS[i]); touffe(b, x + s * 0.1, 1.45, zq, 0.3, r, FLEURS[i]);}
	}
	for (const [x, zz] of [[3.6, -15.2], [3.2, -15.9], [-3.7, -24.5]] as const) {b.add("bois", "#9a6238", new THREE.LatheGeometry([[0, 0], [0.27, 0], [0.34, 0.25], [0.36, 0.45], [0.34, 0.65], [0.27, 0.9], [0, 0.9]].map(([a, c]) => new THREE.Vector2(a, c)), 20), [x, 0.14, zz]); for (const y of [0.32, 0.86]) b.add("laiton", "#fff", new THREE.CylinderGeometry(0.355, 0.355, 0.06, 20, 1, true), [x, y, zz]); touffe(b, x, 1.12, zz, 0.5, r, FLEURS[2]);}
	L = b.fin(); cacheRue.set("r" + gris, L); return L;
};
const pavesGeo = () => {let g = cacheGeo.get("pave"); if (!g) {g = new RoundedBoxGeometry(1, 1, 1, 2, 0.17); cacheGeo.set("pave", g);} return g;};
export const Paves: React.FC<{gris: number; de?: number; a?: number}> = ({gris, de = -5, a = -48}) => {
	const im = useMemo(() => {
		const r = alea(4), L: [number, number, number, number, number][] = [], lx = 0.235, lz = 0.18;
		for (let j = 0, z = de; z > a; z -= lz, j++) for (let x = -DEMI + 1.72 + (j % 2) * lx * 0.5; x < DEMI - 1.7; x += lx) L.push([x + (r() - 0.5) * 0.03, z + (r() - 0.5) * 0.02, lx * (0.93 + r() * 0.05), lz * (0.92 + r() * 0.05), r()]);
		const m = new THREE.InstancedMesh(pavesGeo(), new THREE.MeshStandardMaterial({roughness: 0.62}), L.length), M = new THREE.Matrix4(), c = new THREE.Color();
		L.forEach(([x, z, w, d, q], i) => {M.makeRotationFromEuler(new THREE.Euler((r() - 0.5) * 0.05, (r() - 0.5) * 0.08, (r() - 0.5) * 0.05)).scale(new THREE.Vector3(w, 0.16, d)).setPosition(x, -0.06 + q * 0.018, z); m.setMatrixAt(i, M); m.setColorAt(i, vider(c.set(q < 0.33 ? "#b7a48c" : q < 0.7 ? "#a5968a" : "#c4ad8d").multiplyScalar(0.72 + r() * 0.38), gris));});
		m.receiveShadow = true; m.frustumCulled = false; return m;
	}, [gris, de, a]);
	return <primitive object={im} />;
};
/** Nuages en grappes de boules douces. */
export const nuageGeo = (g0: number) => {const k = "nuage" + g0; let g = cacheGeo.get(k); if (!g) {const r = alea(g0), L: THREE.BufferGeometry[] = []; for (let i = 0; i < 26; i++) {const x = (r() + r() - 1) * 1.5, s = 0.55 * (1 - Math.abs(x) / 1.9) * (0.6 + r() * 0.6), q = new THREE.IcosahedronGeometry(s, 4); q.translate(x, s * 0.45 + r() * 0.28 * (1 - Math.abs(x) / 1.6), (r() - 0.5) * 0.7); L.push(q);} g = mergeGeometries(L)!; cacheGeo.set(k, g);} return g;};
export const Ciel: React.FC<{haut: string; milieu: string; bas: string}> = ({haut, milieu, bas}) => {
	const m = useMemo(() => new THREE.ShaderMaterial({side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false, uniforms: {a: {value: new THREE.Color(haut)}, b: {value: new THREE.Color(milieu)}, c: {value: new THREE.Color(bas)}}, vertexShader: "varying vec3 d; void main() {d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);}", fragmentShader: "varying vec3 d; uniform vec3 a, b, c; void main() {float y = normalize(d).y; vec3 k = mix(c, b, smoothstep(-0.02, 0.22, y)); k = mix(k, a, smoothstep(0.2, 0.75, y)); gl_FragColor = vec4(k, 1.0);}"}), [haut, milieu, bas]);
	return <mesh material={m} renderOrder={-10}><sphereGeometry args={[700, 32, 24]} /></mesh>;
};
export const RueDouce: React.FC<{gris?: number; ciel: {haut: string; milieu: string; bas: string}; nuage?: string; nuages?: [number, number, number, number, number][]; paves?: [number, number]}> = ({gris = 0, ciel, nuage = "#fff6ea", nuages = [], paves}) => {
	const L = useMemo(() => construire(gris), [gris]);
	const mN = useMemo(() => new THREE.MeshStandardMaterial({color: nuage, roughness: 1, emissive: nuage, emissiveIntensity: 0.22}), [nuage]);
	const sol = useMemo(() => new THREE.MeshStandardMaterial({color: vider(new THREE.Color("#7d6d5c"), gris), roughness: 0.95}), [gris]);
	return (<group>
		<Ciel {...ciel} />
		{L.map(({m, g}) => <mesh key={m} geometry={g} material={matRue(m, gris)} castShadow receiveShadow />)}
		<Paves gris={gris} de={paves?.[0]} a={paves?.[1]} />
		<mesh material={sol} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -60]} receiveShadow><planeGeometry args={[200, 200]} /></mesh>
		{[...GAUCHE, ...DROITE].map((I, i) => {const G = i < 6, k = i % 6, zz = Z0 - (G ? GAUCHE : DROITE).slice(0, k).reduce((s, q) => s + q.w + 0.05, 0) - I.w / 2; return I.nom ? <group key={i} position={[(G ? -1 : 1) * (DEMI - 0.32), 3.68, zz]} rotation={[0, (G ? 1 : -1) * Math.PI / 2, 0]}><Plaque nom={I.nom} w={3.0} ratio={5} /></group> : null;})}
		{nuages.map(([x, y, z, s, g], i) => <mesh key={i} geometry={nuageGeo(g)} material={mN} position={[x, y, z]} scale={[s, s * 0.8, s]} castShadow={false} />)}
	</group>);
};
