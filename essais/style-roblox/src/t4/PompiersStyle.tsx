// « Le sourire du démon » (a58, 24/12/2026) : les deux styles de la planche. Mêmes modèles, seuls changent matières, lumière et visage peint.
//   contour : style actuel (RenduDoux + Trait) · anime : cellulo japonais (aplats à deux tons, ombre nette, anneau de lumière dans les cheveux,
//   œil dessiné au trait, nez en hachures). `Cel` remplace les matières de tout ce qu'il contient, comme `Statue` du carnet.
import React, {createContext, useLayoutEffect, useRef} from "react";
import {useFrame} from "@react-three/fiber";
import * as THREE from "three";
import {Bouche, dessinerBouche} from "./EssaiDouxBouches";
import {plaqueVisage, U_VISAGE} from "./EssaiDouxTroupe";
import {dessinerOeilPropre} from "../../../../bibliotheque/three/yeux";
import {memo, toile} from "./StylesEssai";

export const StyleP = createContext<"contour" | "anime">("contour");
/** "ancien" : l'œil du premier style (Kael, Nina…), version propre de la banque `bibliotheque/three/yeux`, à la place de l'œil au trait. */
export const YeuxP = createContext<"trait" | "ancien" | "melange">("trait");
export type OeilB = {/** gardé dans le mélange (sinon œil au trait) */ mel?: boolean; nom: string; k?: number; haut?: number; ouvre?: number; colere?: number; triste?: number; ferme?: number; bas?: number; r?: number; cils?: number; iris?: string; /** degrés : coins extérieurs qui tombent (regard doux) */ tour?: number};
type G = CanvasRenderingContext2D;

// ---------------------------------------------------------------- cellulo : deux tons, coupure nette
const degrade = () => memo("celDeg", () => {const N = 16, d = new Uint8Array(N); for (let i = 0; i < N; i++) d[i] = i >= 9 ? 255 : 0; const t = new THREE.DataTexture(d, N, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;});
const CELS = new WeakMap<THREE.Material, THREE.Material>();
/** Couleur poussée vers l'aplat d'anime : un peu plus saturée. */
const franc = (c: THREE.Color) => {const h = {h: 0, s: 0, l: 0}; c.getHSL(h); return new THREE.Color().setHSL(h.h, Math.min(1, h.s * 1.08), h.l);};
/** Cheveux : aplat + anneau de lumière en dents de scie (hauteur dans le repère de la tête). */
export const cheveuxCel = (base: string, clair: string, y = 0.42) => memo(`celCh${base}${clair}${y}`, () => {
	const m = new THREE.MeshToonMaterial({color: base, gradientMap: degrade()});
	m.onBeforeCompile = (s) => {
		s.uniforms.uClair = {value: new THREE.Color(clair)};
		s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vT;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvT = position;");
		s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vT; uniform vec3 uClair;").replace("#include <color_fragment>", `#include <color_fragment>
			{float a = atan(vT.x, vT.z); float d = abs(fract(a * 4.2) - 0.5) * 2.0, e = abs(fract(a * 9.7 + 0.3) - 0.5) * 2.0; float h = vT.y - ${y.toFixed(3)} - 0.10 * d - 0.04 * e;
			if (h > -0.045 && h < 0.03 - 0.02 * e && e > 0.16 && sin(a * 3.1 + 0.9) > -0.25) diffuseColor.rgb = uClair;}`);
	};
	m.customProgramCacheKey = () => `celCh${y}`; return m;
});
const cel = (m0: THREE.Material): THREE.Material => {
	const deja = CELS.get(m0); if (deja) return deja;
	const s = m0 as THREE.MeshPhysicalMaterial; if (m0.userData.cel) {CELS.set(m0, m0.userData.cel()); return CELS.get(m0)!;}
	const m = new THREE.MeshToonMaterial({color: franc(s.color), map: s.map ?? null, vertexColors: s.vertexColors, transparent: s.transparent, side: s.side, depthWrite: s.depthWrite, polygonOffset: s.polygonOffset, polygonOffsetFactor: s.polygonOffsetFactor, gradientMap: degrade()});
	if (s.emissiveMap && m0.userData.lueur) {m.emissive = new THREE.Color("#ffffff"); m.emissiveMap = s.emissiveMap; m.emissiveIntensity = m0.userData.lueur;}
	else if (m0.userData.lueur) {m.emissive = s.color.clone(); m.emissiveIntensity = m0.userData.lueur;}
	CELS.set(m0, m); CELS.set(m, m); return m;
};
export const Cel: React.FC<{children: React.ReactNode}> = ({children}) => {
	const ref = useRef<THREE.Group>(null), f = () => ref.current?.traverse((o) => {const m = o as THREE.Mesh, x = m.material as THREE.Material; if (!m.isMesh || m.userData.coqueContour4 || Array.isArray(x) || !(x as THREE.MeshStandardMaterial).isMeshStandardMaterial) return; m.material = cel(x);});
	useLayoutEffect(f); useFrame(f); return <group ref={ref}>{children}</group>;
};

// ---------------------------------------------------------------- visage d'anime
export type VisageA = {
	/** demi-largeur, hauteur au-dessus / au-dessous */ w: number; h: number; b: number; /** coin externe relevé */ tilt: number; /** paupière dure côté nez 0-1 */ dur?: number;
	iris: string; irisF: string; /** rayon de l'iris */ r: number; /** écart et hauteur (unité de tête) */ ex?: number; ey?: number; regard?: [number, number];
	/** 0 = pupille noire, 1 = pupille blanche (regard fixe) */ blanche?: boolean; cils?: number; /** petits traits sous l'œil */ cilsBas?: number; trait?: number; ferme?: boolean; petite?: number;
	/** sourcil : hauteur, pente (+ = colère), épaisseur, longueur */ sourcil: [number, number, number, number]; encre?: string; cSourcil?: string; levres?: string;
	bouche?: Bouche; crocs?: Crocs; nez?: "hachures" | "point" | "trait" | "rien"; rouge?: number; larmes?: number; ombreHaut?: number; rides?: boolean; barbe?: string; cache?: boolean; sueur?: boolean; plis?: boolean; vb?: OeilB; peau: string;
};
const oeil = (g: G, v: VisageA, s: 1 | -1) => {
	const e = v.encre ?? "#17101a", T = v.trait ?? 22, {w, h, b, tilt} = v, d = (v.dur ?? 0) * h;
	const haut = new Path2D(); haut.moveTo(-w, 0.32 * b + d * 0.35); haut.bezierCurveTo(-w * 0.72, -h * 0.85 + d * 1.15, w * 0.2, -h * 1.22 + d * 0.3, w, -tilt);
	if (v.ferme) {
		g.lineCap = "round"; g.strokeStyle = e; g.lineWidth = T * 0.85; g.beginPath(); g.moveTo(-w * 0.95, 20); g.quadraticCurveTo(0, -h * 0.75, w * 0.98, 26); g.stroke(); g.lineWidth = T * 0.45; g.beginPath(); g.moveTo(w * 0.8, 4); g.lineTo(w * 1.18, -4); g.stroke(); return;
	}
	const blanc = new Path2D(haut); blanc.bezierCurveTo(w * 0.92, b * 0.62, w * 0.42, b, 0, b); blanc.bezierCurveTo(-w * 0.5, b, -w * 0.86, b * 0.72, -w, 0.32 * b + d * 0.35); blanc.closePath();
	g.save(); g.fillStyle = "#ffffff"; g.fill(blanc); g.clip(blanc);
	const x = (v.regard?.[0] ?? 0) * 40 * s, y = (b - h) * 0.42 - (v.regard?.[1] ?? 0) * 34 + d * 0.18, r = v.r, rx = r * 0.86;
	const el = (a: number, c: number, dx = 0, dy = 0) => {g.beginPath(); g.ellipse(x + dx, y + dy, a, c, 0, 0, 7); g.fill();};
	g.fillStyle = v.irisF; el(rx, r); g.fillStyle = v.iris; el(rx * 0.84, r * 0.86);
	// moitié haute sombre, coupure nette
	g.save(); g.beginPath(); g.ellipse(x, y, rx * 0.84, r * 0.86, 0, 0, 7); g.clip(); g.fillStyle = v.irisF; g.beginPath(); g.moveTo(x - r, y - r); g.lineTo(x + r, y - r); g.lineTo(x + r, y - r * 0.12); g.quadraticCurveTo(x, y + r * 0.2, x - r, y - r * 0.12); g.fill();
	g.fillStyle = "rgba(255,255,255,0.45)"; g.beginPath(); g.ellipse(x, y + r * 0.72, rx * 0.5, r * 0.2, 0, 0, 7); g.fill(); g.restore();
	g.fillStyle = v.blanche ? "#ffffff" : e; const p = v.petite ?? 0.36; el(rx * p, r * p * 1.12);
	if (!v.blanche) {g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(x - r * 0.34 , y - r * 0.4, r * 0.24, r * 0.3, 0.2, 0, 7); g.fill(); g.beginPath(); g.arc(x + r * 0.34, y + r * 0.34, r * 0.1, 0, 7); g.fill();}
	// ombre de la paupière : une bande nette
	g.fillStyle = "rgba(92,72,132,0.42)"; g.translate(0, 26); const om = new Path2D(haut); om.lineTo(w, -400); om.lineTo(-w, -400); om.closePath(); g.fill(om); g.restore();
	if (v.larmes) {g.save(); g.clip(blanc); g.fillStyle = "rgba(170,222,255,0.9)"; g.beginPath(); g.ellipse(0, b * 1.02, w * 0.85, b * 0.36, 0, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.ellipse(-w * 0.3, b * 0.84, 15, 8, 0, 0, 7); g.fill(); g.restore();}
	// paupière du haut : masse d'encre qui s'épaissit vers la tempe
	g.fillStyle = e; g.beginPath(); g.moveTo(-w - 5, 0.32 * b + d * 0.35 + 5); g.bezierCurveTo(-w * 0.72, -h * 0.85 + d * 1.15, w * 0.2, -h * 1.22 + d * 0.3, w, -tilt + 6); g.lineTo(w * 1.02 + 16, -tilt - 8 - 6 * (v.cils ?? 0)); g.bezierCurveTo(w * 0.5, -h * 1.22 + d * 0.2 - T * 1.35, -w * 0.62, -h * 0.98 + d * 1.1 - T * 0.7, -w - 5, 0.32 * b + d * 0.35 + 5); g.closePath(); g.fill();
	for (let i = 0; i < (v.cils ?? 0); i++) {const q = 0.98 - i * 0.24, cx = w * q, cy = -tilt - i * h * 0.26 - 4; g.beginPath(); g.moveTo(cx - 14, cy - 10); g.quadraticCurveTo(cx + 16, cy - 20, cx + 38 - i * 5, cy - 40 - i * 5); g.quadraticCurveTo(cx + 20, cy - 8, cx + 4, cy + 6); g.fill();}
	// trait du bas, seulement côté tempe ; pli au-dessus
	g.strokeStyle = e; g.lineCap = "round"; g.lineWidth = 7; g.beginPath(); g.moveTo(w * 0.93, b * 0.25); g.bezierCurveTo(w * 0.72, b * 0.86, w * 0.3, b * 1.03, -w * 0.18, b * 1.02); g.stroke();
	g.lineWidth = 6; g.beginPath(); g.moveTo(-w * 0.45, -h * 0.98 + d * 0.8 - T * 1.35); g.quadraticCurveTo(w * 0.25, -h * 1.26 + d * 0.2 - T * 1.5, w * 0.86, -tilt - h * 0.34 - T); g.stroke();
	for (let i = 0; i < (v.cilsBas ?? 0); i++) {const x = w * (0.62 - i * 0.24), y = b * (0.98 + 0.1 * i) + 10; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 7, y + 17); g.stroke();}
	if (v.plis) {g.lineWidth = 5; g.beginPath(); g.moveTo(-w * 0.72, b * 1.22); g.quadraticCurveTo(-w * 0.1, b * 1.62, w * 0.5, b * 1.42); g.stroke();}
};
export type Crocs = {w: number; h: number; coin: number; /** gueule ouverte : dents en triangle en haut et en bas */ ouvert?: boolean};
const dessinerCrocs = (g: G, c: Crocs, e: string) => {
	const cx = 512, my = 512 + 0.285 * U_VISAGE; g.lineCap = "round"; g.lineJoin = "round";
	if (c.ouvert) {
		const {w, h, coin} = c, q = new Path2D(); q.moveTo(cx - w, my - 10 + coin * 0.3); q.quadraticCurveTo(cx - w * 0.4, my - 34, cx, my - 24); q.quadraticCurveTo(cx + w * 0.4, my - 34, cx + w, my - 10 + coin * 0.3); q.quadraticCurveTo(cx + w * 0.92, my + h * 0.9, cx + w * 0.5, my + h); q.quadraticCurveTo(cx, my + h * 1.12, cx - w * 0.5, my + h); q.quadraticCurveTo(cx - w * 0.92, my + h * 0.9, cx - w, my - 10 + coin * 0.3); q.closePath();
		g.fillStyle = "#4a1630"; g.fill(q); g.save(); g.clip(q); g.fillStyle = "#b8506a"; g.beginPath(); g.ellipse(cx, my + h * 1.05, w * 0.56, h * 0.42, 0, 0, 7); g.fill();
		g.fillStyle = "#fffdf6"; g.strokeStyle = e; g.lineWidth = 6; const N = 7, d = (2 * w) / N; for (let i = 0; i < N; i++) {const x = cx - w + i * d; g.beginPath(); g.moveTo(x, my - 60); g.lineTo(x, my - 12); g.lineTo(x + d / 2, my + h * 0.26); g.lineTo(x + d, my - 12); g.lineTo(x + d, my - 60); g.fill(); g.stroke();} for (let i = 0; i < N - 1; i++) {const x = cx - w + (i + 0.5) * d; g.beginPath(); g.moveTo(x, my + h * 1.4); g.lineTo(x, my + h * 0.98); g.lineTo(x + d / 2, my + h * 0.7); g.lineTo(x + d, my + h * 0.98); g.lineTo(x + d, my + h * 1.4); g.fill(); g.stroke();}
		g.restore(); g.strokeStyle = e; g.lineWidth = 13; g.stroke(q); return;
	}
	// le sourire nerveux : large croissant, deux rangées de dents pointues qui s'emboîtent
	const {w, h, coin} = c, H = (t: number) => my + (1 - 4 * t * (1 - t)) * -coin * 0.75 - 6, B = (t: number) => my - coin * Math.pow(Math.abs(2 * t - 1), 2.2) * 0.9 + h * Math.pow(Math.sin(Math.PI * t), 0.62), q = new Path2D(), n = 40;
	for (let i = 0; i <= n; i++) q.lineTo(cx - w + (2 * w * i) / n, H(i / n)); for (let i = n; i >= 0; i--) q.lineTo(cx - w + (2 * w * i) / n, B(i / n)); q.closePath();
	g.fillStyle = "#fffdf6"; g.fill(q); g.save(); g.clip(q); g.strokeStyle = e; g.lineWidth = 7; g.beginPath(); const N = 12; for (let i = 0; i <= N * 2; i++) {const t = i / (N * 2), m = (H(t) + B(t)) / 2, a = Math.min(26, (B(t) - H(t)) * 0.3); g.lineTo(cx - w + 2 * w * t, m + (i % 2 ? a : -a));} g.stroke(); g.restore();
	g.strokeStyle = e; g.lineWidth = 12; g.stroke(q); g.lineWidth = 10; for (const s of [-1, 1]) {g.beginPath(); g.moveTo(cx + s * (w - 8), H(0) - 22); g.quadraticCurveTo(cx + s * (w + 22), H(0) - 2, cx + s * (w + 12), H(0) + 26); g.stroke();}
};
/** La même bouche à dents pointues, posée sur un visage du style actuel (`sansBouche`). */
export const CrocsPeints: React.FC<{c: Crocs; e?: string}> = ({c, e = "#17101a"}) => {const k = JSON.stringify(c) + e, m = memo("crP" + k, () => new THREE.MeshStandardMaterial({roughness: 0.7, map: toile("crPT" + k, 2048, 2048, (g) => {g.scale(2, 2); dessinerCrocs(g, c, e);}), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4})); return <mesh geometry={plaqueVisage()} material={m} receiveShadow renderOrder={4} />;};
export const peindre = (g: G, v: VisageA) => {
	const S = 1024, X = (x: number) => S / 2 + x * U_VISAGE, Y = (y: number) => S / 2 - y * U_VISAGE, e = v.encre ?? "#17101a", ex = v.ex ?? 0.25, ey = v.ey ?? -0.005; g.lineCap = "round"; g.lineJoin = "round";
	const ombre = "#" + new THREE.Color(v.peau).multiply(new THREE.Color("#c98a98")).getHexString();
	if (v.barbe) {// collier fin le long de la mâchoire, bouc plein sous la lèvre
		g.fillStyle = v.barbe; const q = new Path2D(); q.moveTo(X(-0.62), Y(-0.06)); q.lineTo(X(-0.52), Y(-0.28)); q.lineTo(X(-0.36), Y(-0.49)); q.lineTo(X(-0.13), Y(-0.5)); q.lineTo(X(-0.1), Y(-0.4)); q.lineTo(X(0.1), Y(-0.4)); q.lineTo(X(0.13), Y(-0.5)); q.lineTo(X(0.36), Y(-0.49)); q.lineTo(X(0.52), Y(-0.28)); q.lineTo(X(0.62), Y(-0.06)); q.lineTo(X(0.62), Y(-0.62)); q.lineTo(X(-0.62), Y(-0.62)); q.closePath(); g.fill(q);
	}
	if (v.ombreHaut !== undefined) {g.fillStyle = ombre; const y = Y(v.ombreHaut); g.beginPath(); g.moveTo(0, 0); g.lineTo(S, 0); g.lineTo(S, y - 30); g.lineTo(X(0.14), y + 6); g.lineTo(X(0.05), y + 74); g.lineTo(X(-0.05), y + 74); g.lineTo(X(-0.14), y + 6); g.lineTo(0, y - 30); g.fill();}
	if (v.rouge) for (const s of [-1, 1]) {g.strokeStyle = `rgba(226,70,70,${0.75 * v.rouge})`; g.lineWidth = 7; for (let i = 0; i < 4; i++) {g.beginPath(); g.moveTo(X(s * 0.27) + i * 24 - 34, Y(-0.175)); g.lineTo(X(s * 0.27) + i * 24 - 50, Y(-0.215)); g.stroke();}}
	for (const s of [-1, 1] as const) {
		g.save(); g.translate(X(s * ex), Y(ey)); g.scale(s * 1.2, 1.2);
		if (v.cache && s < 0) {g.restore(); continue;}
		if (v.vb) {const o = v.vb, K = 0.62 * (o.k ?? 1); g.save(); if (o.tour) g.rotate(o.tour * Math.PI / 180); g.scale(K, K * (o.haut ?? 1)); g.translate(-268, -232); dessinerOeilPropre(g, o.nom, {teinte: v.iris, cote: s, regard: v.regard ?? [0, 0], etat: {ferme: v.ferme ? 1 : o.ferme ?? 0, arc: v.ferme ? 1 : 0, ouvre: o.ouvre ?? 0, colere: o.colere ?? 0, triste: o.triste ?? 0, bas: o.bas ?? 0}, tailleIris: o.r, cils: o.cils, pli: 0.7, iris: o.iris}); g.restore();} else
		oeil(g, v, s);
		const [dy, p, ep, l] = v.sourcil, y = -v.h - dy; g.fillStyle = v.cSourcil ?? e; g.beginPath(); g.moveTo(-l * 0.72, y + p + ep * 0.55); g.quadraticCurveTo(l * 0.1, y - ep * 0.9 - p * 0.25, l, y - p * 0.45 + 12); g.quadraticCurveTo(l * 0.1, y - ep * 2.1 - p * 0.25, -l * 0.76, y + p - ep * 0.55); g.closePath(); g.fill();
		if (v.larmes) {g.fillStyle = "rgba(186,228,255,0.95)"; g.strokeStyle = "#5a86b8"; g.lineWidth = 4; const L = 330 * v.larmes; g.beginPath(); g.moveTo(-14, v.b * 0.98); g.bezierCurveTo(-20, v.b + L * 0.4, 14, v.b + L * 0.6, 8, v.b + L); g.arc(24, v.b + L, 16, Math.PI, 0, true); g.bezierCurveTo(48, v.b + L * 0.6, 14, v.b + L * 0.4, 22, v.b * 0.98); g.fill(); g.stroke();}
		g.restore();
	}
	const cx = X(0);
	if (v.nez === "hachures") {g.strokeStyle = e; g.lineWidth = 5; for (let i = -2; i <= 2; i++) {g.beginPath(); g.moveTo(cx + i * 13, Y(-0.055) + Math.abs(i) * 6); g.lineTo(cx + i * 12, Y(-0.115) - Math.abs(i) * 5); g.stroke();} g.fillStyle = ombre; g.beginPath(); g.moveTo(cx - 20, Y(-0.128)); g.lineTo(cx + 20, Y(-0.128)); g.lineTo(cx + 8, Y(-0.152)); g.lineTo(cx - 8, Y(-0.152)); g.fill();}
	else if (v.nez === "trait") {g.strokeStyle = e; g.lineWidth = 7; g.beginPath(); g.moveTo(cx - 10, Y(-0.02)); g.lineTo(cx + 18, Y(-0.13)); g.lineTo(cx - 12, Y(-0.142)); g.stroke(); g.fillStyle = ombre; g.beginPath(); g.moveTo(cx + 20, Y(-0.13)); g.lineTo(cx - 12, Y(-0.145)); g.lineTo(cx + 4, Y(-0.175)); g.fill();}
	else if (v.nez !== "rien") {g.fillStyle = ombre; g.beginPath(); g.moveTo(cx - 13, Y(-0.105)); g.lineTo(cx + 15, Y(-0.105)); g.lineTo(cx + 2, Y(-0.135)); g.fill();}
	if (v.rides) {g.strokeStyle = e; g.lineWidth = 6; for (const s of [-1, 1]) {g.beginPath(); g.moveTo(X(s * 0.12), Y(-0.15)); g.quadraticCurveTo(X(s * 0.23), Y(-0.2), X(s * 0.235), Y(-0.31)); g.stroke();} g.lineWidth = 5; for (const y of [0.3, 0.35]) {g.beginPath(); g.moveTo(X(-0.12), Y(y)); g.quadraticCurveTo(X(0), Y(y + 0.012), X(0.12), Y(y)); g.stroke();}}
	const my = Y(-0.3);
	if (v.crocs) dessinerCrocs(g, v.crocs, e);
	else if (v.bouche) {g.save(); g.translate(cx, my); if (v.levres) {g.fillStyle = v.levres; g.beginPath(); g.ellipse(0, 26, v.bouche.w * 0.5, 13, 0, 0, 7); g.fill();} dessinerBouche(g, {...v.bouche, trait: (v.bouche.trait ?? 1) * 0.8}, e); g.restore();}
	if (v.sueur) {g.fillStyle = "#c4e8ff"; g.strokeStyle = e; g.lineWidth = 5; const x = X(0.45), y = Y(0.13); g.beginPath(); g.moveTo(x, y - 46); g.bezierCurveTo(x + 26, y - 4, x + 24, y + 26, x, y + 26); g.bezierCurveTo(x - 24, y + 26, x - 26, y - 4, x, y - 46); g.fill(); g.stroke();}
};
export const VisageAnimePeint: React.FC<{v: VisageA}> = ({v}) => {
	const k = JSON.stringify(v), m = memo("vAn" + k, () => new THREE.MeshStandardMaterial({map: toile("vAnT" + k, 2048, 2048, (g) => {g.scale(2, 2); peindre(g, v);}), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2}));
	return <mesh geometry={plaqueVisage()} material={m} receiveShadow renderOrder={2} />;
};
