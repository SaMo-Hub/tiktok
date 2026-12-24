// Essai « lumière douce » (22/12/2026) : la troupe de « Machin » sur le corps Perso4 habituel (copie EssaiDouxPerso4 : avant-bras raccourci).
// Visages simples peints sur le devant de la tête carrée, cheveux sculptés d'une pièce, mains gantées à cinq doigts, vêtements en relief.
import React, {createContext, useContext, useMemo} from "react";
import {Yeux, dessinerYeux, sourcilTrait} from "./EssaiDouxYeux";
import * as THREE from "three";
import {MODELES_TENUE} from "./Tenues4";
import {G, alea, toile} from "./Tex4";
import {Angles4, Perso4, Tenue4, facteurCarre, tissuRelief} from "./EssaiDouxPerso4";
import {Meche, PoseMain, boite, cone, geoCheveux, geoMain, mailler, smin} from "./EssaiDouxSdf";
import {LAITON, Plaque, rond, vider} from "./EssaiDouxRue";
import {aReflet} from "./EssaiDouxRendu";
import {Bouche, dessinerBouche} from "./EssaiDouxBouches";

type P3 = [number, number, number];
// ---- extrait animé (22/12/2026) : trois contextes, vides par défaut (rendu inchangé)
/** Cheville : rotation [x, y, z] (rad) de la chaussure seule autour de la cheville ; l'ourlet reste avec la jambe. */
export const Cheville = createContext<P3 | null>(null);
/** Étoffe souple : reçoit le nom et la géométrie au repos d'une pièce, rend la géométrie déformée. */
export const Souple = createContext<null | ((cle: string, g: THREE.BufferGeometry) => THREE.BufferGeometry)>(null);
/** Balancement des pans du foulard : [avant, côté] (rad). */
export const Pans = createContext<[number, number]>([0, 0]);
/** Pièce d'étoffe : `M` dont la géométrie peut être déformée par `Souple`. */
export const ME: React.FC<{k: string; g: THREE.BufferGeometry; m: THREE.Material}> = ({k, g, m}) => {const f = useContext(Souple); return <M g={f ? f(k, g) : g} m={m} />;};
const mats = new Map<string, THREE.MeshPhysicalMaterial>();
/** Étoffe mate à léger duvet clair sur les bords (velours fin). */
export const etoffe = (c: string, duvet = 0.35, rug = 0.9) => {const k = `e${c}${duvet}${rug}`; let m = mats.get(k); if (!m) {m = new THREE.MeshPhysicalMaterial({color: c, roughness: rug, bumpMap: tissuRelief(), bumpScale: 0.5, sheen: duvet, sheenRoughness: 0.55, sheenColor: new THREE.Color(c).lerp(new THREE.Color("#fff"), 0.45)}); mats.set(k, m);} return m;};
export const verni = (c: string, rug = 0.35, vernis = 0.7) => {const k = `v${c}${rug}${vernis}`; let m = mats.get(k); if (!m) {m = aReflet(new THREE.MeshPhysicalMaterial({color: c, roughness: rug, clearcoat: vernis, clearcoatRoughness: 0.34}), 0.45); mats.set(k, m);} return m;};
const GALON = aReflet(new THREE.MeshStandardMaterial({color: "#d9a448", metalness: 0.75, roughness: 0.42}), 1);
const M: React.FC<{g: THREE.BufferGeometry; m: THREE.Material; p?: P3; r?: P3; s?: P3 | number}> = ({g, m, p, r, s}) => <mesh geometry={g} material={m} position={p} rotation={r} scale={s} castShadow receiveShadow />;
const SPH = new THREE.SphereGeometry(1, 24, 16);

// ---------------------------------------------------------------- visage peint
const K_TETE = 0.8;
export type Visage = {
	peau: string; iris?: string; sourcil: string; ep?: number;
	oeil: "rond" | "rieur" | "froid"; regard?: [number, number]; bouche: "ravi" | "chante" | "moue" | "sourire" | "rictus" | "etonne" | "gene" | Bouche;
	sourcils?: [number, number]; taches?: boolean; joues?: number; moustache?: boolean; monocle?: boolean; cils?: boolean; ride?: boolean;
	/** yeux de EssaiDouxYeux (absent = yeux ronds de A) ; `trait` = sourcil effilé [hauteur, pente, épaisseur, arc] ; `sansNez` */
	yeux?: Yeux; trait?: [number, number, number, number?]; sansNez?: boolean; encreSourcil?: string; levres?: string; cicatrice?: boolean; /** finesse du canevas : × 1024 (défaut 2) */ def?: number;
	/** second sourcil (côté gauche de la tête, à droite de l'image) s'il diffère ; décalage vertical des yeux (px, + = bas) ; larme 0-1 */ trait2?: [number, number, number, number?]; oeilDy?: number; larme?: number; /** vraies larmes qui coulent des deux yeux, 0-1 (absent = rendu inchangé) */ coulee?: number; /** visage animé : nom du personnage, une seule toile réutilisée et repeinte à chaque image */ anime?: string; /** ombre de contact de la frange : hauteur de la lisière (unité de tête) */ ombre?: number;
	/** « Le dos » (a57) : cicatrices [x0, y0, x1, y1, largeur] (unité de tête), cernes 0-1, sans bouche peinte (bec) */ griffes?: [number, number, number, number, number][]; cernes?: number; sansBouche?: boolean;
};
const U = 860;
const peindreVisage = (g: G, v: Visage) => {
	const S = 1024, X = (x: number) => S / 2 + x * U, Y = (y: number) => S / 2 - y * U, noir = "#241a1c";
	g.lineCap = "round"; g.lineJoin = "round";
	const joue = (x: number) => {const d = g.createRadialGradient(X(x), Y(-0.17), 0, X(x), Y(-0.17), 0.15 * U); d.addColorStop(0, `rgba(226,92,70,${0.42 * (v.joues ?? 1)})`); d.addColorStop(1, "rgba(226,92,70,0)"); g.fillStyle = d; g.fillRect(X(x) - 200, Y(-0.17) - 200, 400, 400);};
	joue(-0.35); joue(0.35);
	if (v.ombre !== undefined) {const d = g.createLinearGradient(0, Y(v.ombre), 0, Y(v.ombre - 0.13)); d.addColorStop(0, "rgba(120,44,40,0.5)"); d.addColorStop(0.4, "rgba(130,52,44,0.2)"); d.addColorStop(1, "rgba(130,52,44,0)"); g.fillStyle = d; g.fillRect(0, Y(v.ombre) - 120, S, 120 + 0.13 * U);}
	if (v.taches) {g.fillStyle = "rgba(170,92,52,0.55)"; for (const s of [-1, 1]) for (const [x, y] of [[0.27, -0.13], [0.33, -0.17], [0.39, -0.12], [0.23, -0.18], [0.36, -0.215]]) {g.beginPath(); g.arc(X(s * x), Y(y), 7, 0, 7); g.fill();}}
	if (v.cernes) for (const s of [-1, 1]) {g.save(); g.translate(X(s * 0.215), Y(-0.085) + (v.oeilDy ?? 0)); g.scale(1, 0.42); const d = g.createRadialGradient(0, 0, 20, 0, 0, 150); d.addColorStop(0, `rgba(112,62,92,${0.5 * v.cernes})`); d.addColorStop(0.6, `rgba(112,62,92,${0.26 * v.cernes})`); d.addColorStop(1, "rgba(112,62,92,0)"); g.fillStyle = d; g.fillRect(-160, -160, 320, 320); g.restore();}
	for (const [x0, y0, x1, y1, w] of v.griffes ?? []) for (const [c, k, dx] of [["rgba(150,62,52,0.34)", 1.9, 0], ["rgba(168,70,62,0.95)", 1, 0], ["rgba(255,226,206,0.75)", 0.3, w * 0.22]] as const) {
		// cicatrice : fuseau refermé, bord rougi, filet clair
		const nx = y1 - y0, ny = -(x1 - x0), l = Math.hypot(nx, ny) || 1, e = (w * k) / l, cx = (x0 + x1) / 2 + nx * 0.07, cy = (y0 + y1) / 2 + ny * 0.07;
		g.fillStyle = c; g.beginPath(); g.moveTo(X(x0 + dx), Y(y0)); g.quadraticCurveTo(X(cx + nx * e + dx), Y(cy + ny * e), X(x1 + dx), Y(y1)); g.quadraticCurveTo(X(cx - nx * e + dx), Y(cy - ny * e), X(x0 + dx), Y(y0)); g.fill();
	}
	const ex = 0.215, ey = 0.03;
	for (const s of [-1, 1]) {
		g.save(); g.translate(X(s * ex), Y(ey) + (v.oeilDy ?? 0));
		if (v.yeux) dessinerYeux(g, v.yeux, s as 1 | -1, v.iris ?? "#7a4a22", v.regard ?? [0, 0]);
		else if (v.oeil === "rieur") {g.strokeStyle = noir; g.lineWidth = 25; g.beginPath(); g.arc(0, 45, 92, Math.PI * 1.14, Math.PI * 1.86); g.stroke(); if (v.cils) {g.lineWidth = 13; for (const a of [0.2, 0.42]) {const b = -a; g.beginPath(); g.moveTo(s * 92 * Math.cos(b), 45 + 92 * Math.sin(b)); g.lineTo(s * 128 * Math.cos(b * 0.8), 40 + 122 * Math.sin(b)); g.stroke();}}}
		else {
			const froid = v.oeil === "froid", rx = froid ? 98 : 108, ry = froid ? 74 : 134, [rgx, rgy] = v.regard ?? [0, 0];
			g.save(); g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 7); g.fillStyle = "#fffaf2"; g.fill(); g.clip();
			if (froid) {g.fillStyle = v.peau; g.fillRect(-140, -140, 280, 108);}
			const om = g.createLinearGradient(0, -ry, 0, -ry * 0.2); om.addColorStop(0, "rgba(90,60,70,0.38)"); om.addColorStop(1, "rgba(90,60,70,0)"); g.fillStyle = om; g.fillRect(-140, -140, 280, 280);
			const ix = rgx * 34, iy = -rgy * 40, ri = froid ? 42 : 76;
			const ir = g.createRadialGradient(ix, iy + ri * 0.5, ri * 0.1, ix, iy, ri); const ci = new THREE.Color(v.iris ?? "#7a4a22"); ir.addColorStop(0, "#" + ci.clone().lerp(new THREE.Color("#fff"), 0.35).getHexString()); ir.addColorStop(0.75, "#" + ci.getHexString()); ir.addColorStop(1, "#" + ci.clone().multiplyScalar(0.35).getHexString());
			g.fillStyle = ir; g.beginPath(); g.ellipse(ix, iy, ri * 0.92, ri, 0, 0, 7); g.fill(); g.fillStyle = noir; g.beginPath(); g.arc(ix, iy, ri * (froid ? 0.36 : 0.52), 0, 7); g.fill();
			g.fillStyle = "#fff"; g.beginPath(); g.arc(ix + 22 * (ri / 70), iy - 30 * (ri / 70), 19 * (ri / 70), 0, 7); g.fill(); g.globalAlpha = 0.8; g.beginPath(); g.arc(ix - 26 * (ri / 70), iy + 30 * (ri / 70), 9 * (ri / 70), 0, 7); g.fill(); g.globalAlpha = 1;
			g.restore();
			g.strokeStyle = noir; g.lineWidth = 17; g.beginPath();
			if (froid) {g.lineWidth = 20; g.moveTo(-rx - 4, -30); g.lineTo(rx + 4, -30); g.stroke(); g.lineWidth = 5; g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0.35, Math.PI - 0.35); g.stroke();}
			else {g.ellipse(0, 0, rx + 3, ry + 3, 0, Math.PI * 1.08, Math.PI * 1.92); g.stroke(); g.lineWidth = 5; g.globalAlpha = 0.6; g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0.5, Math.PI - 0.5); g.stroke(); g.globalAlpha = 1; if (v.cils) {g.lineWidth = 13; for (const a of [0.45, 0.75]) {g.beginPath(); g.moveTo(s * rx * Math.cos(a), -ry * Math.sin(a)); g.lineTo(s * (rx + 38) * Math.cos(a * 0.92), -(ry + 30) * Math.sin(a)); g.stroke();}}}
		}
		if (v.trait) {const q = s > 0 && v.trait2 ? v.trait2 : v.trait; sourcilTrait(g, s as 1 | -1, q[0], q[1], q[2], v.encreSourcil ?? v.sourcil, q[3]); g.restore(); continue;}
		// sourcil épais, effilé vers la tempe
		const [dy, inc] = v.sourcils ?? [0, 0], e = v.ep ?? 1, yb = (v.oeil === "froid" ? -122 : -188) - dy;
		g.fillStyle = v.sourcil; g.beginPath(); g.moveTo(-s * 78, yb + inc + 19 * e); g.quadraticCurveTo(-s * 5, yb - 34, s * 104, yb + 20 - inc * 0.3); g.quadraticCurveTo(s * 0, yb - 70 * e, -s * 84, yb + inc - 15 * e); g.closePath(); g.fill();
		g.restore();
	}
	// nez : une petite ombre ; bouche
	if (!v.sansNez) {g.strokeStyle = "rgba(150,72,48,0.6)"; g.lineWidth = 9; g.beginPath(); g.arc(X(0), Y(-0.12), 20, 0.25, Math.PI - 0.25); g.stroke();}
	const mx = X(0), my = Y(-0.285);
	const ouverte = (l: number, h: number, haut: number) => {const q = new Path2D(); q.moveTo(mx - l, my - haut); q.quadraticCurveTo(mx, my + haut * 0.4, mx + l, my - haut); q.bezierCurveTo(mx + l * 0.95, my + h, mx - l * 0.95, my + h, mx - l, my - haut); q.closePath(); g.save(); g.fillStyle = "#6b1c22"; g.fill(q); g.clip(q); g.fillStyle = "#c94a48"; g.beginPath(); g.ellipse(mx, my + h * 0.85, l * 0.62, h * 0.42, 0, 0, 7); g.fill(); g.fillStyle = "#fffaf0"; g.fillRect(mx - l, my - haut - 6, 2 * l, haut + h * 0.16); g.restore(); g.strokeStyle = noir; g.lineWidth = 11; g.stroke(q);};
	if (v.coulee) for (const s of [-1, 1]) {
		const x = X(s * 0.222), y = Y(-0.075), L = 300 * v.coulee, d = g.createLinearGradient(0, y, 0, y + L); d.addColorStop(0, "rgba(196,232,255,0.95)"); d.addColorStop(1, "#8accff");
		g.beginPath(); g.moveTo(x - 24, y); g.bezierCurveTo(x - 12, y + L * 0.3, x - 20, y + L * 0.7, x - 21, y + L); g.arc(x, y + L, 21, Math.PI, 0, true); g.bezierCurveTo(x + 18, y + L * 0.7, x + 12, y + L * 0.3, x + 24, y); g.quadraticCurveTo(x, y + 14, x - 24, y); g.closePath();
		g.fillStyle = d; g.fill(); g.strokeStyle = "rgba(52,84,128,0.8)"; g.lineWidth = 5; g.stroke(); g.strokeStyle = "rgba(255,255,255,0.9)"; g.lineWidth = 6; g.lineCap = "round"; g.beginPath(); g.moveTo(x - 7, y + L * 0.3); g.lineTo(x - 8, y + L * 0.95); g.stroke();
	}
	if (v.larme) {
		// larme : perle claire qui déborde de la paupière du bas et glisse sur la joue
		const k = v.larme, x = X(-0.3), y0 = Y(-0.05), y = y0 + 95 * k, r = 17 + 7 * k; g.fillStyle = "rgba(214,238,255,0.5)"; g.beginPath(); g.moveTo(x - 5, y0); g.quadraticCurveTo(x - 9, (y0 + y) / 2, x - 8, y); g.lineTo(x + 8, y); g.quadraticCurveTo(x + 7, (y0 + y) / 2, x + 5, y0); g.closePath(); g.fill();
		g.beginPath(); g.moveTo(x, y - r * 2.1); g.bezierCurveTo(x + r * 0.5, y - r, x + r, y - r * 0.4, x + r, y + r * 0.2); g.arc(x, y + r * 0.2, r, 0, Math.PI); g.bezierCurveTo(x - r, y - r * 0.4, x - r * 0.5, y - r, x, y - r * 2.1); g.closePath(); g.fillStyle = "#86c8ff"; g.fill(); g.strokeStyle = "rgba(52,84,128,0.85)"; g.lineWidth = 5; g.stroke(); g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(x - r * 0.35, y + r * 0.05, r * 0.2, r * 0.36, 0.3, 0, 7); g.fill();
	}
	if (v.sansBouche) {/* bec ou museau modelé */}
	else if (typeof v.bouche === "object") {g.save(); g.translate(mx, my); dessinerBouche(g, v.bouche, v.levres ?? ((v.yeux && "encre" in v.yeux ? v.yeux.encre : undefined) ?? "#1c1114")); g.restore();}
	else if (v.bouche === "ravi") ouverte(84, 92, 14);
	else if (v.bouche === "chante") {g.fillStyle = "#6b1c22"; g.beginPath(); g.ellipse(mx, my + 14, 74, 92, 0, 0, 7); g.save(); g.fill(); g.clip(); g.fillStyle = "#c94a48"; g.beginPath(); g.ellipse(mx, my + 86, 58, 44, 0, 0, 7); g.fill(); g.fillStyle = "#fffaf0"; g.fillRect(mx - 80, my - 90, 160, 36); g.restore(); g.strokeStyle = "#b8463e"; g.lineWidth = 17; g.stroke();}
	else if (v.bouche === "etonne") {g.fillStyle = "#6b1c22"; g.beginPath(); g.ellipse(mx, my + 6, 34, 42, 0, 0, 7); g.fill(); g.strokeStyle = noir; g.lineWidth = 9; g.stroke();}
	else if (v.bouche === "sourire") {g.strokeStyle = v.levres ?? noir; g.lineWidth = v.levres ? 18 : 13; g.beginPath(); g.arc(mx, my - 58, 82, 0.55, Math.PI - 0.55); g.stroke();}
	else if (v.bouche === "gene") {g.beginPath(); g.moveTo(mx - 74, my - 4); g.quadraticCurveTo(mx + 10, my + 14, mx + 88, my - 34); g.quadraticCurveTo(mx + 62, my + 44, mx + 4, my + 40); g.quadraticCurveTo(mx - 48, my + 34, mx - 74, my - 4); g.closePath(); g.fillStyle = "#fffaf0"; g.fill(); g.strokeStyle = noir; g.lineWidth = 11; g.stroke(); g.lineWidth = 9; g.beginPath(); g.moveTo(mx + 84, my - 54); g.quadraticCurveTo(mx + 108, my - 40, mx + 100, my - 16); g.stroke();}
	else if (v.bouche === "rictus") {g.strokeStyle = noir; g.lineWidth = 13; g.beginPath(); g.moveTo(mx - 88, my + 34); g.quadraticCurveTo(mx + 20, my + 52, mx + 100, my + 4); g.stroke(); g.lineWidth = 9; g.beginPath(); g.moveTo(mx + 92, my - 16); g.quadraticCurveTo(mx + 116, my + 2, mx + 108, my + 24); g.stroke();}
	else {g.strokeStyle = noir; g.lineWidth = 13; g.beginPath(); g.arc(mx, my + 60, 60, Math.PI * 1.2, Math.PI * 1.8); g.stroke();}
	if (v.ride) {g.strokeStyle = "rgba(110,60,60,0.5)"; g.lineWidth = 8; for (const s of [-1, 1]) {g.beginPath(); g.moveTo(X(s * 0.36), Y(-0.09)); g.quadraticCurveTo(X(s * 0.4), Y(-0.2), X(s * 0.31), Y(-0.29)); g.stroke();}}
	if (v.cicatrice) {g.fillStyle = "rgba(150,62,52,0.75)"; g.beginPath(); g.moveTo(X(0.33), Y(0.3)); g.quadraticCurveTo(X(0.315), Y(0.02), X(0.4), Y(-0.24)); g.quadraticCurveTo(X(0.285), Y(0.02), X(0.33), Y(0.3)); g.fill();}
	if (v.moustache) {g.fillStyle = v.sourcil; for (const s of [-1, 1]) {g.beginPath(); g.moveTo(mx, my - 62); g.bezierCurveTo(mx + s * 70, my - 72, mx + s * 130, my - 24, mx + s * 196, my - 84); g.bezierCurveTo(mx + s * 176, my - 2, mx + s * 70, my - 8, mx, my - 40); g.fill();}}
};
const matsVis = new Map<string, THREE.MeshStandardMaterial>();
let geoVis: THREE.BufferGeometry | null = null;
const plaqueVisage = () => {
	if (geoVis) return geoVis;
	const g = new THREE.PlaneGeometry(1, 1, 60, 1), p = g.getAttribute("position"), uv = g.getAttribute("uv"), n = g.getAttribute("normal");
	const pt = (th: number) => {const r = 0.6 * facteurCarre(th, K_TETE) * 1.004; return [Math.sin(th) * r, Math.cos(th) * r];};
	for (let i = 0; i < p.count; i++) {const th = p.getX(i) * 2 * 0.95, y = p.getY(i) * 0.9 - 0.05, [x, z] = pt(th), [x1, z1] = pt(th + 0.01); p.setXYZ(i, x, y, z); const l = Math.hypot(x1 - x, z1 - z); n.setXYZ(i, -(z1 - z) / l, 0, (x1 - x) / l); uv.setXY(i, 0.5 + (x * U) / 1024, 0.5 + (y * U) / 1024);}
	geoVis = g; return g;
};
/** Visage animé : une toile, une texture, une matière par personnage (et par finesse) ; l'apport froid des blancs est calculé dans la matière. */
const ANIMES = new Map<string, {c: HTMLCanvasElement; t: THREE.CanvasTexture; m: THREE.MeshStandardMaterial; k: string}>();
const visageAnime = (v: Visage) => {
	const D = 1024 * (v.def ?? 2), id = `${v.anime}${D}`, k = JSON.stringify(v); let e = ANIMES.get(id);
	if (!e) {
		const c = document.createElement("canvas"); c.width = c.height = D; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
		const m = new THREE.MeshStandardMaterial({map: t, transparent: true, roughness: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2});
		m.onBeforeCompile = (s) => {s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>", `{vec4 tv = texture2D(map, vMapUv); vec3 sv = mix(tv.rgb * 12.92, 1.055 * pow(max(tv.rgb, 1e-6), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, tv.rgb));
			float mn = min(sv.r, min(sv.g, sv.b)), mx = max(sv.r, max(sv.g, sv.b)), q = step(0.784, tv.a) * step(mx - mn, 0.1333) * clamp((mn - 0.647) / 0.294, 0.0, 1.0);
			vec3 ev = vec3(0.588, 0.698, 0.804) * q; totalEmissiveRadiance += mix(ev / 12.92, pow((ev + 0.055) / 1.055, vec3(2.4)), step(0.04045, ev));}`);}; m.customProgramCacheKey = () => "ed-visage-anime";
		e = {c, t, m, k: ""}; ANIMES.set(id, e);
	}
	if (e.k !== k) {const g = e.c.getContext("2d")!; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, D, D); g.save(); g.scale(D / 1024, D / 1024); peindreVisage(g, v); g.restore(); e.t.needsUpdate = true; e.k = k;}
	return e.m;
};
/** Matière d'un visage animé, pour une plaque d'une autre forme (« Le dos »). */
export {visageAnime as matVisageAnime, plaqueVisage, U as U_VISAGE, ACIER, ACIER2, mats2 as OR_CAPE, LAME, geoSoulier, boite3};
export const VisagePeint: React.FC<{v: Visage}> = ({v}) => {
	if (v.anime) return <mesh geometry={plaqueVisage()} material={visageAnime(v)} receiveShadow renderOrder={2} />;
	const k = JSON.stringify(v); let m = matsVis.get(k); const D = 1024 * (v.def ?? 2);
	if (!m) {m = new THREE.MeshStandardMaterial({map: toile("vis-" + k, D, D, (g) => {g.scale(D / 1024, D / 1024); peindreVisage(g, v);}), emissive: "#ffffff", emissiveIntensity: 1, emissiveMap: toile("visE-" + k, D, D, (g) => {
		// blanc des yeux et dents : léger apport froid qui annule la teinte chaude du soleil ; tout le reste noir
		g.scale(D / 1024, D / 1024); peindreVisage(g, v); const I = g.getImageData(0, 0, D, D), d = I.data; for (let i = 0; i < d.length; i += 4) {const q = d[i + 3] > 200 && Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]) < 34 ? Math.max(0, Math.min(1, (Math.min(d[i], d[i + 1], d[i + 2]) - 165) / 75)) : 0; d[i] = 150 * q; d[i + 1] = 178 * q; d[i + 2] = 205 * q; d[i + 3] = 255;} g.putImageData(I, 0, 0);
	}), transparent: true, roughness: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2}); matsVis.set(k, m);}
	return <mesh geometry={plaqueVisage()} material={m} receiveShadow renderOrder={2} />;
};

// ---------------------------------------------------------------- cheveux
const dirs = (az: number, el: number): P3 => {const a = THREE.MathUtils.degToRad(az), e = THREE.MathUtils.degToRad(el); return [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)];};
/** Épis d'Anatole : mèches épaisses qui partent du sommet, se dressent et retombent ; frange courte en pointes. */
const epis = (): Meche[] => {
	const r = alea(18), L: Meche[] = [];
	const surf = (az: number, el: number, k: number): P3 => {const d = dirs(az, el), m = Math.max(Math.abs(d[0]), Math.abs(d[1]), Math.abs(d[2])), q = 0.6 / Math.pow(Math.pow(Math.abs(d[0]), 5) + Math.pow(Math.abs(d[1]), 5) + Math.pow(Math.abs(d[2]), 5), 0.2); void m; return [d[0] * q * k, d[1] * q * k, d[2] * q * k];};
	for (const [el, n, l0] of [[80, 3, 0.5], [56, 7, 0.56], [30, 10, 0.46]] as const) for (let i = 0; i < n; i++) {
		const az = (i / n) * 360 + el * 3 + (r() - 0.5) * 14; if (el === 30 && Math.abs(((az + 540) % 360) - 180) < 50) continue;
		const a = surf(az, el, 0.86), d = dirs(az + 16 * (r() - 0.3), Math.min(86, el + 6 + r() * 14)), l = l0 * (0.85 + r() * 0.4);
		const b: P3 = [a[0] + d[0] * l * 0.6, a[1] + d[1] * l * 0.6, a[2] + d[2] * l * 0.6], q = dirs(az + 26, el - 22); L.push({a, b, c: [b[0] + q[0] * l * 0.55, b[1] + q[1] * l * 0.55, b[2] + q[2] * l * 0.55], r: 0.215 + r() * 0.03});
	}
	([[-0.52, -0.62, 0.12, 0.13], [-0.44, -0.3, 0.25, 0.16], [-0.24, -0.02, 0.3, 0.17], [-0.02, 0.24, 0.27, 0.17], [0.2, 0.46, 0.25, 0.16], [0.42, 0.63, 0.13, 0.14]] as const).forEach(([x0, x1, y1, q], i) => L.push({a: [x0 * 0.6 - 0.04, 0.68, 0.05], b: [x0 * 0.72 + x1 * 0.28, 0.55, 0.61 + (i % 2) * 0.03], c: [x1, y1, 0.69 + (i % 2) * 0.03], r: q}));
	for (const s of [-1, 1]) for (const [z, y] of [[0.35, 0.02], [0.1, -0.06], [-0.15, -0.2], [-0.4, -0.3]]) L.push({a: [s * 0.6, 0.35, z], b: [s * 0.7, 0.16, z], c: [s * 0.67, y - 0.08, z + 0.06], r: 0.14});
	for (const x of [-0.4, -0.14, 0.14, 0.4]) L.push({a: [x, 0.2, -0.6], b: [x, -0.15, -0.7], c: [x * 1.1, -0.52, -0.68], r: 0.15});
	return L;
};
export const CheveuxAnatole = () => <M g={geoCheveux("anatole", epis, {front: () => 0.5, cote: 0.06, nuque: -0.42, bas: "#6e4a2e", haut: "#b98d5c", pas: 0.02, k: 0.035})} m={MAT_CHEVEUX} />;
const MAT_CHEVEUX = new THREE.MeshPhysicalMaterial({vertexColors: true, roughness: 0.58, sheen: 0.4, sheenRoughness: 0.4, sheenColor: new THREE.Color("#ffd9a0")});
/** Chignon haut et bandeaux lisses de Rosalie. */
const chignon = (): Meche[] => {
	const L: Meche[] = []; for (const s of [-1, 1]) {for (let i = 0; i < 4; i++) L.push({a: [s * 0.04, 0.62, 0.55 - i * 0.12], b: [s * (0.36 + i * 0.05), 0.5, 0.66 - i * 0.16], c: [s * 0.7, 0.02 - i * 0.05, 0.5 - i * 0.16], r: 0.16}); L.push({a: [s * 0.66, 0.1, 0.3], b: [s * 0.74, -0.2, 0.28], c: [s * 0.6, -0.42, 0.34], r: 0.13});}
	for (let i = 0; i < 9; i++) {const a = i * 0.7; L.push({a: [Math.sin(a) * 0.16, 0.72 + i * 0.045, Math.cos(a) * 0.16 - 0.1], b: [Math.sin(a + 0.8) * 0.24, 0.8 + i * 0.045, Math.cos(a + 0.8) * 0.24 - 0.1], c: [Math.sin(a + 1.7) * 0.2, 0.84 + i * 0.045, Math.cos(a + 1.7) * 0.2 - 0.1], r: 0.16});}
	return L;
};
const geoRosalie = () => geoCheveux("rosalie", chignon, {front: (x) => 0.36 + 0.1 * Math.cos(x * 3), cote: -0.2, nuque: -0.5, bas: "#4a2018", haut: "#a04a2c", k: 0.07});
const plaque_ = (): Meche[] => {const L: Meche[] = []; for (const x of [-0.5, -0.3, -0.1, 0.1, 0.3, 0.5]) L.push({a: [x * 0.9, 0.52, 0.55], b: [x * 1.05, 0.69, 0.1], c: [x * 1.05, 0.5, -0.66], r: 0.12}); for (const s of [-1, 1]) for (const z of [-0.45, -0.2, 0.05]) L.push({a: [s * 0.6, 0.45, z + 0.2], b: [s * 0.68, 0.1, z], c: [s * 0.66, -0.3, z - 0.1], r: 0.11}); return L;};
const geoMagnus = (gris: string) => geoCheveux("magnus", plaque_, {front: () => 0.45, cote: -0.12, nuque: -0.5, bas: "#120f14", haut: gris, k: 0.04});

// ---------------------------------------------------------------- mains
/** Main posée au bout de la manche raccourcie : repère d'`objetD` / `objetG` (−y le long des doigts, +z devant). `tourne` = rotation autour de
 *  l'avant-bras (0 = paume vers l'avant), `poignet` = flexion. */
/** Manchette : anneau de la section de la manche + 5 %, parois droites, bords roulés, fermé sur la manche en haut et sur la main en bas. */
let MCH: THREE.BufferGeometry | null = null;
const manchetteGeo = () => MCH ?? (MCH = loft((v) => {const P: [number, number][] = [[0.47, 0.165], [0.515, 0.17], [0.526, 0.155], [0.526, 0], [0.526, -0.155], [0.515, -0.17], [0.45, -0.165]], q = v * 6, i = Math.min(5, Math.floor(q)), f = q - i; return [P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f];}, 256, 24));
/** Galon qui suit la section d'une manche (carré arrondi de 1,05), fermé, sans face libre. */
let ANN: THREE.BufferGeometry | null = null;
const anneauCarre = () => ANN ?? (ANN = (() => {const h = 0.527, q = 0.137, pts: THREE.Vector3[] = []; for (let c = 0; c < 4; c++) for (let i = 0; i <= 10; i++) {const a = c * Math.PI / 2 + (i / 10) * Math.PI / 2, sx = c === 0 || c === 3 ? 1 : -1, sz = c < 2 ? 1 : -1; pts.push(new THREE.Vector3(sx * (h - q) + Math.cos(a) * q, 0, sz * (h - q) + Math.sin(a) * q));} return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true, "centripetal"), 240, 0.022, 8, true);})());
export const Main: React.FC<{/** vraie main à cinq doigts, seulement quand l'action en a besoin (poignée, détonateur…) ; absent = main cubique habituelle */ doigts?: boolean; pose?: PoseMain; m: THREE.Material; droite?: boolean; tourne?: number; poignet?: P3; manchette?: THREE.Material; lisere?: THREE.Material; dy?: number; e?: number; children?: React.ReactNode}> = ({doigts, pose = {plis: [0.1, 0.1, 0.1, 0.1, 0.1]}, m, droite, tourne = 0, poignet = [0, 0, 0], manchette, lisere, dy = 0.2, e = 1, children}) => {
	const rd = THREE.MathUtils.degToRad;
	return (<group position={[0, dy, 0]}>
		{manchette && <M g={manchetteGeo()} m={manchette} p={[0, 0.03, 0]} />}
		{lisere && [-0.118, 0.178].map((y) => <M key={y} g={anneauCarre()} m={lisere} p={[0, y, 0]} />)}
		{!doigts ? <group><M g={rond(0.98, 0.86, 0.98, 0.14, 6)} m={m} p={[0, -0.27, 0]} />{children && <group position={[0, -0.4, 0]}>{children}</group>}</group> : <group rotation={[0, rd(tourne), 0]}>
			<group position={[0, -0.16, 0]} rotation={[rd(poignet[0]), rd(poignet[1]), rd(poignet[2])]}><group rotation={[0, 0, Math.PI]} scale={[(droite ? -1 : 1) * e, e, e]}><M g={geoMain(pose)} m={m} />{children}</group></group>
		</group>}
	</group>);
};

// ---------------------------------------------------------------- Anatole
const plis = (g: G, W: number, H: number, c: string, n: number, gr: number) => {const r = alea(gr); g.fillStyle = c; g.fillRect(0, 0, W, H); for (let i = 0; i < n; i++) {const x = r() * W, y = r() * H, l = 40 + r() * 120; g.strokeStyle = i % 2 ? "rgba(90,60,40,0.08)" : "rgba(255,255,255,0.1)"; g.lineWidth = 6 + r() * 12; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (r() - 0.5) * 60, y + l / 2, x + (r() - 0.5) * 40, y + l); g.stroke();}};
export const uni = (nom: string, haut: string, bas: string, bras = haut) => {MODELES_TENUE[nom] = {torse: (g) => plis(g, 512, 512, haut, 18, 1), cote: (g) => plis(g, 256, 512, haut, 10, 2), manche: (g) => plis(g, 256, 512, bras, 16, 3), jambe: (g) => plis(g, 256, 512, bas, 0, 4)};};
uni("edAnatole", "#f2e7d2", "#6b5a4c"); uni("edRosalie", "#d9705c", "#f0e2cc"); uni("edMagnus", "#4a2440", "#2a1826"); uni("edVert", "#5f8a72", "#6a5240"); uni("edCostume", "#3a4152", "#3a4152"); uni("edOcre", "#dba24a", "#4a5a68"); uni("edBleu", "#5a86a8", "#e6d6ba");
const extr = (pts: [number, number][], d: number, cle: string) => {const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); const g = new THREE.ExtrudeGeometry(s, {depth: d, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.035, bevelSegments: 3}); void cle; return g;};
const lis = (pts: P3[], r = 0.024) => {const c = new THREE.CurvePath<THREE.Vector3>(); for (let i = 0; i < pts.length - 1; i++) c.add(new THREE.LineCurve3(new THREE.Vector3(...pts[i]), new THREE.Vector3(...pts[i + 1]))); return new THREE.TubeGeometry(c as unknown as THREE.Curve<THREE.Vector3>, pts.length * 14, r, 8);};
const foulard = () => mailler((x, y, z) => {
	const a = Math.atan2(x, z), pl = 0.016 * Math.sin(a * 5 + y * 46), R = Math.pow(Math.pow(Math.abs(x) / 0.68, 4) + Math.pow(Math.abs(z) / 0.66, 4), 1 / 4), yc = y - 0.05 + 0.1 * Math.max(0, Math.cos(a));
	const d = Math.hypot((R - 1) * 0.67 * 1.15, yc * 0.72) - 0.105 - pl;
	return smin(d, boite(x, y + 0.08, z - 0.77, 0.12, 0.13, 0.1, 0.09) + 0.01 * Math.cos(x * 60), 0.04);
}, [-0.98, -0.4, -0.98], [0.98, 0.4, 1.02], 0.022);
const panFoulard = () => {const s = new THREE.Shape(); s.moveTo(-0.07, 0.02); s.lineTo(0.07, 0.02); s.quadraticCurveTo(0.12, -0.2, 0.21, -0.42); s.lineTo(0.02, -0.6); s.lineTo(-0.17, -0.4); s.quadraticCurveTo(-0.1, -0.2, -0.07, 0.02); return new THREE.ExtrudeGeometry(s, {depth: 0.03, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 10});};
const GILET = (() => {let L: null | {av: THREE.BufferGeometry[]; dos: THREE.BufferGeometry; lis: THREE.BufferGeometry[]; foul: THREE.BufferGeometry; pan: THREE.BufferGeometry} = null; return () => {
	if (L) return L;
	const demi: [number, number][] = [[0.0, 1.28], [0.44, 2.0], [0.84, 2.0], [0.88, 1.5], [0.99, 1.08], [1.02, 0.3], [0.62, 0.27], [0.34, 0.08], [0.0, 0.3]], mir = (p: [number, number][]) => p.map(([x, y]) => [-x, y] as [number, number]).reverse();
	const zl = 0.62;
	L = {av: [extr(demi, 0.05, "d"), extr(mir(demi), 0.05, "g")], dos: extr([[-0.84, 2.0], [0.84, 2.0], [0.88, 1.5], [0.99, 1.08], [1.02, 0.28], [-1.02, 0.28], [-0.99, 1.08], [-0.88, 1.5]], 0.05, "dos"),
		lis: [lis([[-0.46, 2.0, zl], [-0.02, 1.26, zl], [-0.02, 0.28, zl], [-0.35, 0.07, zl], [-0.63, 0.25, zl], [-1.03, 0.28, zl]]), lis([[0.46, 2.0, zl], [0.02, 1.26, zl], [0.02, 0.28, zl], [0.35, 0.07, zl], [0.63, 0.25, zl], [1.03, 0.28, zl]])], foul: foulard(), pan: panFoulard()};
	return L;
};})();
/** Chaîne de montre : maillons de laiton d'un bouton à la poche. */
const Chaine: React.FC<{a: P3; b: P3; n?: number}> = ({a, b, n = 15}) => <group>{Array.from({length: n}, (_, i) => {const t = i / (n - 1); return <mesh key={i} material={LAITON} position={[a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * 0.17, a[2] + (b[2] - a[2]) * t]} rotation={[i % 2 ? Math.PI / 2 : 0, 0, (t - 0.5) * 1.6]} scale={[1.35, 1, 1]} castShadow><torusGeometry args={[0.03, 0.011, 8, 14]} /></mesh>;})}</group>;
const TEAL = etoffe("#1d6878", 0.55, 0.88), TEAL_F = etoffe("#154c58", 0.4, 0.9);
const Bouton: React.FC<{p: P3; r?: number}> = ({p, r = 0.075}) => <group position={p}><M g={SPH} m={LAITON} s={[r, r, r * 0.55]} /><mesh material={LAITON} position={[0, 0, 0.005]}><torusGeometry args={[r * 1.02, r * 0.16, 8, 20]} /></mesh></group>;
const Gilet: React.FC<{nom?: string}> = ({nom}) => {
	const L = GILET(), pn = useContext(Pans);
	return (<group>
		{L.av.map((g, i) => <M key={i} g={g} m={TEAL} p={[0, 0, 0.535]} />)}<M g={L.dos} m={TEAL_F} p={[0, 0, -0.6]} />
		{[-1, 1].map((s) => <group key={s}><M g={rond(0.1, 0.8, 1.16, 0.045)} m={TEAL} p={[s * 1.003, 0.68, 0]} /><M g={rond(0.44, 0.12, 1.2, 0.05)} m={TEAL} p={[s * 0.64, 2.02, 0]} />
			<M g={rond(0.46, 0.1, 0.08, 0.035)} m={TEAL_F} p={[s * 0.62, 0.58, 0.63]} /><M g={rond(0.48, 0.028, 0.1, 0.013, 2)} m={GALON} p={[s * 0.62, 0.645, 0.63]} /></group>)}
		<M g={rond(2.05, 0.4, 1.05, 0.08)} m={verni("#4a2c1c", 0.5, 0.35)} p={[0, 0.1, 0]} /><M g={rond(0.34, 0.26, 0.06, 0.03)} m={LAITON} p={[0, 0.12, 0.535]} /><M g={rond(0.2, 0.13, 0.07, 0.02)} m={verni("#4a2c1c", 0.5, 0.35)} p={[0, 0.12, 0.54]} />
		{L.lis.map((g, i) => <M key={i} g={g} m={GALON} />)}
		{(nom ? [0.52, 0.24] : [1.13, 0.88, 0.63, 0.4]).map((y) => [-1, 1].map((s) => <Bouton key={`${y}${s}`} p={[s * 0.17, y, 0.63]} />))}
		{!nom && <Chaine a={[0.2, 0.86, 0.68]} b={[0.66, 0.64, 0.67]} />}
		<M g={L.foul} m={MOUTARDE} p={[0, 2.04, 0]} />{[-1, 1].map((s) => <M key={s} g={L.pan} m={MOUTARDE} p={[s * 0.06, 1.92, s > 0 ? 0.74 : 0.71]} r={[0.1 + pn[0], 0, s * 0.42 + pn[1] * (s > 0 ? 1 : 0.8)]} s={s > 0 ? 1.05 : 0.95} />)}
		{nom && <group position={[0, 1.0, 0.685]} rotation={[-0.03, 0, 0.015]}><Plaque nom={nom} w={1.42} ratio={2.75} /></group>}
	</group>);
};
const MOUTARDE = etoffe("#d99a2b", 0.45, 0.92);
/** Chaussure plus étroite que la jambe : bout rond, cou-de-pied qui monte sous l'ourlet, tige cachée dans le pantalon. */
const plan2 = (x: number, z: number, hx: number, hz: number, q: number) => {const dx = Math.abs(x) - hx + q, dz = Math.abs(z) - hz + q; return Math.hypot(Math.max(dx, 0), Math.max(dz, 0)) + Math.min(Math.max(dx, dz), 0) - q;};
const smx = (a: number, b: number, k: number) => -smin(-a, -b, k);
const geoSoulier = (() => {let g: THREE.BufferGeometry | null = null; return () => g ?? (g = mailler((x, y, z) => {
	const haut = 0.27 + 0.12 * Math.exp(-(((z - 0.3) / 0.3) ** 2)) - 0.09 * Math.max(0, Math.min(1, (-z - 0.1) / 0.3)), d = smx(smx(plan2(x, z - 0.18, 0.455, 0.67, 0.34), y - haut, 0.2), -y, 0.02);
	return smin(d, boite(x, y - 0.38, z + 0.02, 0.4, 0.34, 0.4, 0.14), 0.1);
}, [-0.6, -0.08, -0.65], [0.6, 0.85, 1.0], 0.025));})();
const SEM: Record<string, THREE.BufferGeometry> = {};
const semelleGeo = (hx: number, hz: number, h: number) => SEM[`${hx},${hz},${h}`] ??= mailler((x, y, z) => smx(plan2(x, z, hx, hz, 0.36), Math.abs(y) - h / 2, 0.03), [-0.62, -0.12, -0.85], [0.62, 0.12, 0.85], 0.02);
const Soulier: React.FC<{c: string; semelle?: string}> = (p) => {const ch = useContext(Cheville); return ch ? <group position={[0, 0.5, 0]} rotation={ch}><group position={[0, -0.5, 0]}><Soulier0 {...p} /></group></group> : <Soulier0 {...p} />;};
const Soulier0: React.FC<{c: string; semelle?: string}> = ({c, semelle = "#3a2418"}) => (<group><M g={geoSoulier()} m={verni(c, 0.32, 0.8)} p={[0, 0.1, 0]} /><M g={semelleGeo(0.485, 0.7, 0.1)} m={verni(semelle, 0.6, 0.2)} p={[0, 0.045, 0.18]} /><M g={semelleGeo(0.47, 0.685, 0.05)} m={verni("#b98a55", 0.7, 0.1)} p={[0, 0.105, 0.18]} /></group>);
/** Bas de pantalon qui tombe sur la chaussure : prolonge le bloc de la jambe à fleur (y 1), s'évase à peine, casse sur le cou-de-pied, et finit
 *  par un ourlet retourné. Repère de la semelle. */
const cacheOurlet: {pan?: THREE.BufferGeometry; rev?: THREE.BufferGeometry} = {};
const carreRond = (u: number, h: number): [number, number] => { // rayon issu du centre → bord d'un carré arrondi (rayon 0,11 à h = 0,5, comme les blocs du corps)
	const a = u * Math.PI * 2, sx = Math.sin(a), sz = Math.cos(a), dx = Math.abs(sx), dz = Math.abs(sz), q = 0.11 + Math.max(0, h - 0.5), c = h - q; let t = h / Math.max(dx, dz);
	if (Math.min(dx, dz) * t > c) {const m = (dx + dz) * c; t = m + Math.sqrt(Math.max(0, m * m - (2 * c * c - q * q)));} return [sx * t, sz * t];
};
const loft = (prof: (v: number, a: number) => [number, number], nt: number, nv: number) => {
	const pos: number[] = [], uv: number[] = [], ix: number[] = [];
	for (let j = 0; j <= nv; j++) for (let i = 0; i <= nt; i++) {const u = i / nt, a = u * Math.PI * 2, [h, y] = prof(j / nv, a), [x, z] = carreRond(u, h); pos.push(x, y, z); uv.push(u * 4, j / nv);}
	for (let j = 0; j < nv; j++) for (let i = 0; i < nt; i++) {const a = j * (nt + 1) + i, b = a + nt + 1; ix.push(a, b, a + 1, b, b + 1, a + 1);}
	const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
};
/** Bord du bas : un peu relevé devant (posé sur le cou-de-pied), un peu plus bas derrière. */
const basOurlet = (a: number) => 0.3 + 0.07 * Math.cos(a);
const Ourlet: React.FC<{m: THREE.Material; revers?: THREE.Material}> = ({m, revers}) => {
	cacheOurlet.pan ??= loft((v, a) => {
		const y0 = 1.02, y = y0 + (basOurlet(a) + 0.04 - y0) * v, dv = Math.max(0, Math.cos(a)), pli = Math.exp(-(((y - 0.62 + 0.05 * Math.sin(a * 2)) / 0.055) ** 2)) * (0.5 + 0.5 * dv), pli2 = Math.exp(-(((y - 0.78 - 0.04 * Math.sin(a)) / 0.05) ** 2)) * dv * 0.6;
		return [0.501 + 0.03 * v * v + 0.026 * pli - 0.02 * Math.exp(-(((y - 0.69) / 0.04) ** 2)) * dv + 0.016 * pli2, y];
	}, 256, 60);
	cacheOurlet.rev ??= loft((v, a) => {const e = basOurlet(a), P: [number, number][] = [[0.5, e + 0.03], [0.53, e], [0.556, e + 0.004], [0.572, e + 0.03], [0.575, e + 0.1], [0.572, e + 0.17], [0.56, e + 0.195], [0.528, e + 0.2]], q = (1 - v) * 7, i = Math.min(6, Math.floor(q)), f = q - i; return [P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f];}, 256, 28);
	const rm = revers ?? m;
	return (<group><M g={cacheOurlet.pan} m={m} /><M g={cacheOurlet.rev} m={rm} /><mesh material={DS(rm)} position={[0, 0.36, 0]} rotation={[Math.PI / 2 - 0.07, 0, 0]} receiveShadow><planeGeometry args={[1.0, 1.0]} /></mesh></group>);
};
const DSC = new Map<string, THREE.Material>(); const DS = (m: THREE.Material) => {let d = DSC.get(m.uuid); if (!d) {d = m.clone(); d.side = THREE.DoubleSide; DSC.set(m.uuid, d);} return d;};
/** Fond de culotte : remplit les angles arrondis du haut des jambes (aucun jour sous la ceinture). */
export const Bassin: React.FC<{c: string}> = ({c}) => <M g={rond(1.93, 0.42, 0.95, 0.08)} m={etoffe(c, 0, 0.92)} p={[0, 1.86, 0]} />;
/** Botte à tige haute, à la place du bas de pantalon. */
export const Botte: React.FC<{c: string; bord?: THREE.Material; semelle?: string}> = ({c, bord, semelle}) => <><Soulier c={c} semelle={semelle} /><M g={rond(1.04, 0.74, 1.04, 0.12)} m={verni(c, 0.38, 0.6)} p={[0, 0.72, 0]} /><M g={rond(1.12, 0.17, 1.12, 0.07)} m={bord ?? verni(c, 0.38, 0.6)} p={[0, 1.05, 0]} /></>;
const Pied: React.FC<{c: string; pantalon?: string}> = ({c, pantalon}) => <><Soulier c={c} />{pantalon && <Ourlet m={etoffe(pantalon, 0, 0.92)} revers={etoffe("#" + new THREE.Color(pantalon).multiplyScalar(0.92).getHexString(), 0, 0.92)} />}</>;
const BASE = {nom: "ed", t: 1, ampl: 0, ouverts: true as const, visageNu: true, teteCarree: K_TETE, coiffure: "chauve" as const, cheveux: "#000000"};
const tete = (v: Visage, coiffe: React.ReactNode) => <><VisagePeint v={v} />{coiffe}{[-1, 1].map((s) => <mesh key={s} geometry={rond(0.13, 0.3, 0.24, 0.06)} position={[s * 0.62, -0.02, 0.0]} castShadow receiveShadow><meshStandardMaterial color={v.peau} roughness={0.62} /></mesh>)}</>;
export const Heros: React.FC<{coiffe?: React.ReactNode; pos: P3; lacet: number; taille?: number; plaque?: string; epauleG?: [number, number]; epauleD?: [number, number]; a: Angles4; visage?: Partial<Visage>; mainD?: PoseMain; mainG?: PoseMain; doigtsD?: boolean; doigtsG?: boolean; tourneD?: number; tourneG?: number; poignetD?: P3; poignetG?: P3; tientD?: React.ReactNode; tientG?: React.ReactNode; chevD?: P3; chevG?: P3}> = (p) => {
	const v: Visage = {peau: "#f0bd98", iris: "#3d7f7a", sourcil: "#7a4c28", oeil: "rond", bouche: "ravi", taches: true, ep: 1.25, sourcils: [16, -6], regard: [0, 0.35], ...p.visage}, or = GALON, man = etoffe("#1d6878", 0.5, 0.88);
	const ouverte: PoseMain = {plis: [0, 0.06, 0.02, 0.05, 0.12], ecart: 9};
	return <Perso4 {...BASE} peau={v.peau} habit={{type: "mesure", modele: "edAnatole", c1: "#f2e7d2", gant: "#f2e7d2"}} pos={p.pos} lacet={p.lacet} taille={p.taille ?? 1} corpsK={0.8} manche={0.5} epauleG={p.epauleG} epauleD={p.epauleD} a={p.a}
		extraTete={tete(v, <CheveuxAnatole />)} extraBuste={<Gilet nom={p.plaque} />} extraBassin={<Bassin c="#6b5a4c" />} jambeK={0.3} extraPiedD={<Cheville.Provider value={p.chevD ?? null}><Pied c="#7a4a2c" pantalon="#6b5a4c" /></Cheville.Provider>} extraPiedG={<Cheville.Provider value={p.chevG ?? null}><Pied c="#7a4a2c" pantalon="#6b5a4c" /></Cheville.Provider>}
		objetD={<Main droite doigts={p.doigtsD} pose={p.mainD ?? ouverte} m={etoffe(v.peau, 0, 0.62)} manchette={man} lisere={or} tourne={p.tourneD} poignet={p.poignetD}>{p.tientD}</Main>} objetG={<Main doigts={p.doigtsG} pose={p.mainG ?? ouverte} m={etoffe(v.peau, 0, 0.62)} manchette={man} lisere={or} tourne={p.tourneG} poignet={p.poignetG}>{p.tientG}</Main>} />;
};
/** Pinceau tenu (repère de la main : paume +z, doigts +y). */
export const PinceauFin: React.FC<{c: string}> = ({c}) => (<group position={[0.0, 0.32, 0.3]} rotation={[0.15, 0, 1.35]}><mesh material={verni("#a8562c", 0.3, 0.9)} castShadow><cylinderGeometry args={[0.075, 0.045, 2.1, 16]} /></mesh><mesh material={LAITON} position={[0, 1.18, 0]} castShadow><cylinderGeometry args={[0.095, 0.085, 0.34, 16]} /></mesh><mesh position={[0, 1.55, 0]} castShadow scale={[1, 1, 0.8]}><coneGeometry args={[0.12, 0.55, 16]} /><meshStandardMaterial color={c} roughness={0.35} /></mesh></group>);

// ---------------------------------------------------------------- Rosalie (la géante qui chante) et passants
const robeGeo = (() => {let g: THREE.BufferGeometry | null = null; return () => {if (!g) {const pr = [[1.12, 2.15], [1.16, 1.9], [1.5, 1.1], [1.86, 0.35], [1.92, 0.12], [1.84, 0.1]].map(([a, b]) => new THREE.Vector2(a, b)); g = new THREE.LatheGeometry(pr, 96); const p = g.getAttribute("position"); for (let i = 0; i < p.count; i++) {const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(x, z), k = 1 + (2.2 - y) * 0.035 * Math.sin(a * 14); p.setXYZ(i, x * k, y, z * k * 0.72);} g.computeVertexNormals();} return g;};})();
const COLROND = (() => {let g: THREE.BufferGeometry | null = null; return () => g ?? (g = mailler((x, y, z) => {const R = Math.pow(Math.pow(Math.abs(x) / 0.86, 3) + Math.pow(Math.abs(z) / 0.72, 3), 1 / 3), a = Math.atan2(x, z); return Math.hypot((R - 1) * 0.6, y * 0.9) - 0.17 - 0.025 * Math.sin(a * 16);}, [-1.25, -0.35, -1.15], [1.25, 0.35, 1.15], 0.04));})();
const DOUBLE = new Map<string, THREE.Material>(); const etoffe2 = (c: string) => {let m = DOUBLE.get(c); if (!m) {m = etoffe(c).clone(); m.side = THREE.DoubleSide; DOUBLE.set(c, m);} return m;};
export const Habitante: React.FC<{nom: string; pos: P3; lacet: number; taille?: number; a: Angles4; v: Visage; robe: string; modele: string; col?: string; cheveux?: "rosalie"; mains?: [PoseMain, PoseMain]; gris?: number; plaque?: number; sansPlaque?: boolean; costume?: string; jupe?: boolean; chapeau?: string; chevD?: P3; chevG?: P3}> = (p) => {
	const nu = (c: string) => (p.gris ? "#" + vider(new THREE.Color(c), p.gris).getHexString() : c), o: PoseMain = {plis: [0, 0.05, 0.02, 0.05, 0.1], ecart: 9}, peau = nu(p.v.peau), mp = etoffe(peau, 0, 0.62);
	const v = {...p.v, peau, joues: p.gris ? 0.2 : p.v.joues};
	return <Perso4 {...BASE} peau={peau} habit={{type: "mesure", modele: p.modele, c1: nu(p.robe), gant: nu(p.robe)}} pos={p.pos} lacet={p.lacet} taille={p.taille ?? 1} corpsK={0.86} manche={0.5} a={p.a}
		extraTete={tete(v, <><M g={geoRosalie()} m={MAT_CHEVEUX} />{p.chapeau && <group position={[0, 0.62, -0.05]} rotation={[-0.1, 0, 0.05]}><mesh material={etoffe(nu(p.chapeau))} castShadow><cylinderGeometry args={[1.15, 1.2, 0.09, 40]} /></mesh><mesh material={etoffe(nu(p.chapeau))} position={[0, 0.28, 0]} castShadow><cylinderGeometry args={[0.62, 0.72, 0.55, 32]} /></mesh><mesh material={etoffe(nu("#c8553f"))} position={[0, 0.12, 0]}><cylinderGeometry args={[0.735, 0.745, 0.16, 32]} /></mesh></group>}</>)}
		extraBassin={p.jupe === false ? undefined : <M g={robeGeo()} m={etoffe2(nu(p.robe))} />}
		extraBuste={p.costume ? <Costume c={nu(p.costume)} /> : <><M g={COLROND()} m={etoffe(nu(p.col ?? "#f4e8d2"))} p={[0, 2.0, 0]} /><M g={rond(2.1, 0.26, 1.12, 0.1)} m={etoffe(nu("#8c3a34"))} p={[0, 0.16, 0]} />{[1.3, 0.62].map((y) => <Bouton key={y} p={[0, y + 0.06, 0.52]} />)}<group position={[0, 1.02, 0.6]}><Plaque nom={p.nom} w={p.plaque ?? 1.45} ratio={2.6} /></group></>}
		objetD={<Main droite pose={p.mains?.[0] ?? o} m={mp} manchette={etoffe(nu(p.costume ?? p.col ?? "#f4e8d2"))} />} objetG={<Main pose={p.mains?.[1] ?? o} m={mp} manchette={etoffe(nu(p.costume ?? p.col ?? "#f4e8d2"))} />} jambeK={0.3} extraPiedD={<Cheville.Provider value={p.chevD ?? null}><Pied c={nu("#7a3a2a")} pantalon={p.jupe === false ? nu(p.costume ?? p.robe) : undefined} /></Cheville.Provider>} extraPiedG={<Cheville.Provider value={p.chevG ?? null}><Pied c={nu("#7a3a2a")} pantalon={p.jupe === false ? nu(p.costume ?? p.robe) : undefined} /></Cheville.Provider>} />;
};
/** Veston croisé d'un monsieur très digne : pans, revers, chemise, cravate, pochette. */
const VESTON = (() => {let L: THREE.BufferGeometry[] | null = null; return () => L ?? (L = [extr([[0.0, 0.95], [0.4, 2.0], [0.95, 2.0], [1.03, 1.3], [1.05, -0.12], [0.1, -0.08]], 0.06, "v1"), extr([[0.02, 0.98], [0.2, 1.75], [0.36, 1.62], [0.42, 1.95], [0.62, 1.98], [0.55, 1.5]], 0.05, "rev")]);})();
const Costume: React.FC<{c: string; chemise?: string; revers?: string}> = ({c, chemise = "#f6efe0", revers}) => {const L = VESTON(), m = etoffe(c, 0.4), f = revers ? etoffe(revers, 0, 0.8) : etoffe("#" + new THREE.Color(c).multiplyScalar(0.7).getHexString(), 0.4); return (<group>{[1, -1].map((s) => <group key={s} scale={[s, 1, 1]}><M g={L[0]} m={m} p={[0, 0, 0.53 + (s > 0 ? 0.02 : 0)]} /><M g={L[1]} m={f} p={[0, 0, 0.62]} /><M g={rond(0.1, 1.1, 1.16, 0.045)} m={m} p={[1.015, 0.45, 0]} /></group>)}<M g={rond(2.08, 2.1, 0.12, 0.05)} m={m} p={[0, 0.95, -0.56]} /><M g={rond(0.24, 0.95, 0.07, 0.03)} m={etoffe("#a83a32", 0.5)} p={[0, 1.4, 0.55]} /><M g={rond(1.5, 0.3, 1.24, 0.12)} m={revers ? etoffe(chemise, 0, 0.8) : etoffe(chemise)} p={[0, 2.02, 0]} />{[0.7, 0.3].map((y) => <Bouton key={y} p={[0.16, y, 0.68]} r={0.07} />)}</group>);};

// ---------------------------------------------------------------- gardiens (« Le dos »)
type Anneau = [number, number, number, number]; // y, demi-largeur, demi-profondeur, profondeur des plis
const surfaceCape = (An: Anneau[], N: number, ph: number, expo = 3.2) => {
	const c = [0, 1, 2, 3].map((k) => new THREE.CatmullRomCurve3(An.map((a, i) => new THREE.Vector3(a[k], i, 0)), false, "centripetal"));
	return (th: number, v: number, dehors = 0): P3 => {
		const [y, w, d, A] = c.map((q) => q.getPoint(Math.min(1, Math.max(0, v))).x), cs = Math.cos(th), sn = Math.sin(th), n = expo + (3.2 - expo) * Math.min(1, v * 1.6);
		const f = 1 / Math.pow(Math.pow(Math.abs(cs), n) + Math.pow(Math.abs(sn), n), 1 / n), w1 = th * N + ph + 0.9 * Math.sin(th * 3 + ph) + 0.35 * Math.sin(v * 5 + th * 2);
		const pli = A * (Math.pow(0.5 + 0.5 * Math.cos(w1), 1.4) - 0.45) + A * 0.3 * Math.cos(w1 * 2.3 + 1.7);
		return [sn * (w * f + pli + dehors), y + (v > 0.97 ? A * 0.12 * Math.cos(w1) : 0), cs * (d * f + pli + dehors)];
	};
};
const nappe = (S: ReturnType<typeof surfaceCape>, v0: number, v1: number, nt: number, nv: number, dehors = 0) => {
	const pos: number[] = [], uv: number[] = [], ix: number[] = [];
	for (let j = 0; j <= nv; j++) for (let i = 0; i <= nt; i++) {const v = v0 + (v1 - v0) * (j / nv), q = S(Math.PI + (i / nt) * Math.PI * 2, v, dehors); pos.push(...q); uv.push((i / nt) * 5, v * 2.2);}
	for (let j = 0; j < nv; j++) for (let i = 0; i < nt; i++) {const a = j * (nt + 1) + i, b = a + nt + 1; ix.push(a, b, a + 1, b, b + 1, a + 1);}
	const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
	const n = g.getAttribute("normal"); for (let j = 0; j <= nv; j++) {const a = j * (nt + 1), b = a + nt, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z); n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l);}
	g.userData.nappe = [nt, nv]; return g;
};
const GARDIEN = (() => {let L: Record<"cape" | "bas" | "bas2" | "pel" | "pelB" | "pelB2" | "cap" | "capB", THREE.BufferGeometry> | null = null; return () => {
	if (L) return L;
	const S = surfaceCape([[4.05, 0.5, 0.5, 0], [3.95, 0.95, 0.62, 0.01], [3.75, 1.16, 0.72, 0.03], [3.2, 1.2, 0.8, 0.05], [2.3, 1.22, 0.86, 0.09], [1.3, 1.32, 0.96, 0.15], [0.42, 1.5, 1.1, 0.2]], 12, 0.6);
	const P = surfaceCape([[4.3, 0.5, 0.46, 0], [4.2, 1.0, 0.66, 0.01], [4.02, 1.62, 0.78, 0.02], [3.75, 1.78, 0.86, 0.03], [3.45, 1.8, 0.92, 0.05], [3.15, 1.84, 0.98, 0.08]], 9, 2.1);
	const tete = (x: number, y: number, z: number) => {
		let d = boite3(x, y - 4.93, z + 0.05, 0.73, 0.74, 0.72, 0.52); d = smin(d, cone(x, y, z, [0, 5.3, 0.0], [0, 5.08, 0.62], 0.5, 0.26), 0.45); d = smin(d, boite3(x, y - 4.3, z - 0.1, 0.66, 0.24, 0.62, 0.2), 0.16);
		const bas = Math.max(0, Math.min(1, (5.05 - y) * 1.7)), pl = Math.cos((y + 0.5 * x * x + 0.25 * z) * 17) * 0.024 * bas + 0.02 * Math.cos(Math.atan2(x, z + 0.2) * 9 + y * 2) * bas;
		return d + pl;
	};
	L = {cape: nappe(S, 0, 1, 420, 130), bas: nappe(S, 0.945, 1.0, 420, 8, 0.035), bas2: nappe(S, 0.905, 0.918, 420, 3, 0.03), pel: nappe(P, 0, 1, 360, 60), pelB: nappe(P, 0.9, 1, 360, 8, 0.03), pelB2: nappe(P, 0.82, 0.84, 360, 3, 0.025), cap: mailler(tete, [-1.25, 3.8, -1.15], [1.25, 6.0, 1.4], 0.036),
		capB: lis(Array.from({length: 26}, (_, i) => {const t = i / 25, a = 1.95 - t * 2.75; let q: P3 = [0, 4.8 + Math.sin(a) * 1.5, Math.cos(a) * 1.5]; for (let k = 0; k < 30; k++) {const d = tete(...q); q = [0, q[1] - Math.sin(a) * d * 0.8, q[2] - Math.cos(a) * d * 0.8];} return q;}), 0.02)};
	return L;
};})();
const boite3 = (x: number, y: number, z: number, hx: number, hy: number, hz: number, r: number) => Math.hypot(Math.max(Math.abs(x) - hx + r, 0), Math.max(Math.abs(y) - hy + r, 0), Math.max(Math.abs(z) - hz + r, 0)) - r;
/** Le gardien de Naël, toujours de dos (dos vers +z local) : grande cape lourde à deux épaisseurs, capuche relevée, galons d'or. Pieds à y 0, ≈ 5,65 de haut. */
export const GardienDeDos: React.FC<{pos: P3; lacet?: number; taille: number; /** extrait animé : [lacet des jambes, bras avant, bras écart, tête x, tête y] en degrés */ vie?: [number, number, number, number, number]}> = ({pos, lacet = 0, taille, vie = [0, 0, 0, 0, 0]}) => {
	const L = GARDIEN(), c = etoffe2("#5c6e87"), p = etoffe2("#50617a"), or = mats2(), acier = ACIER(), manche = etoffe("#39434f", 0.3), cuir = verni("#4a3428", 0.55, 0.25);
	return (<group position={pos} rotation={[0, THREE.MathUtils.degToRad(lacet), 0]} scale={taille}>
		<ME k="cape" g={L.cape} m={c} /><ME k="bas" g={L.bas} m={or} /><ME k="bas2" g={L.bas2} m={or} /><ME k="pel" g={L.pel} m={p} /><ME k="pelB" g={L.pelB} m={or} /><ME k="pelB2" g={L.pelB2} m={or} /><group position={[0, 4.15, 0]} rotation={[vie[3] * Math.PI / 180, vie[4] * Math.PI / 180, 0]}><group position={[0, -4.15, 0]}><M g={L.cap} m={p} /><M g={L.capB} m={or} /></group></group>
		{[-1, 1].map((s) => <group key={s}>
			{/* jambe, botte */}
			<group rotation={[0, vie[0] * Math.PI / 180, 0]}><M g={rond(0.96, 1.9, 0.96, 0.12)} m={manche} p={[s * 0.52, 1.1, 0]} /><M g={rond(1.06, 0.5, 1.06, 0.12)} m={cuir} p={[s * 0.52, 0.42, 0]} /><M g={geoSoulier()} m={cuir} p={[s * 0.54, 0, 0]} r={[0, Math.PI, 0]} s={[1.0, 0.95, 1.0]} /></group>
			{/* bras en bloc, légèrement écarté, brassard d'acier et poing fermé */}
			<group position={[s * 1.52, 3.72, 0]} rotation={[0.05 + vie[1] * s * Math.PI / 180, 0, s * (0.1 + vie[2] * Math.PI / 180)]}>
				<M g={rond(0.98, 2.05, 0.98, 0.13)} m={manche} p={[0, -0.92, 0]} />
				<M g={rond(1.12, 0.86, 1.12, 0.14)} m={acier} p={[0, -1.42, 0]} />{[-1.0, -1.84].map((y) => <M key={y} g={rond(1.18, 0.09, 1.18, 0.04, 3)} m={or} p={[0, y, 0]} />)}
				<M g={rond(1.02, 0.74, 1.02, 0.15)} m={ACIER2()} p={[0, -2.14, 0]} />
				{/* épaulière : deux lames bombées bordées d'or */}
				{[0, 1].map((k) => <group key={k} position={[s * (0.02 + k * 0.05), 0.2 - k * 0.34, 0]} rotation={[0, 0, -s * (0.1 + k * 0.06)]}><M g={LAME()} m={acier} s={[0.66, 0.5, 0.74]} /><mesh material={or} rotation={[Math.PI / 2, 0, 0]} scale={[0.66, 0.74, 0.8]} castShadow><torusGeometry args={[1, 0.055, 10, 48]} /></mesh></group>)}
			</group>
		</group>)}
	</group>);
};
let LAME_: THREE.BufferGeometry | null = null; const LAME = () => LAME_ ?? (LAME_ = new THREE.SphereGeometry(1, 48, 20, 0, Math.PI * 2, 0, Math.PI / 2));
let AC1: THREE.MeshStandardMaterial | null = null, AC2: THREE.MeshStandardMaterial | null = null;
const ACIER = () => AC1 ?? (AC1 = aReflet(new THREE.MeshStandardMaterial({color: "#6f7680", metalness: 0.8, roughness: 0.5, side: THREE.DoubleSide}), 1.1));
const ACIER2 = () => AC2 ?? (AC2 = aReflet(new THREE.MeshStandardMaterial({color: "#565c66", metalness: 0.6, roughness: 0.55, side: THREE.DoubleSide}), 1));
let OR2: THREE.MeshPhysicalMaterial | null = null;
const mats2 = () => OR2 ?? (OR2 = aReflet(new THREE.MeshPhysicalMaterial({color: "#d8a045", metalness: 0.65, roughness: 0.45, side: THREE.DoubleSide, bumpMap: tissuRelief(), bumpScale: 0.8}), 1.1));
/** Canard géant à lunettes de soleil (face vers +z, pieds à y 0, ≈ 5 de haut). */
const CANARD = (() => {let L: THREE.BufferGeometry[] | null = null; return () => L ?? (L = [
	mailler((x, y, z) => {const e = (cx: number, cy: number, cz: number, a: number, b: number, c: number) => {const k = Math.hypot((x - cx) / a, (y - cy) / b, (z - cz) / c); return (k - 1) * Math.min(a, b, c);}; let d = e(0, 1.75, -0.2, 1.45, 1.25, 1.75); d = smin(d, cone(x, y, z, [0, 2.4, 0.55], [0, 3.6, 0.7], 0.75, 0.7), 0.5); d = smin(d, e(0, 4.0, 0.75, 0.95, 0.9, 0.92), 0.25); d = smin(d, cone(x, y, z, [0, 2.2, -1.6], [0, 2.95, -2.3], 0.5, 0.1), 0.4); for (const s of [-1, 1]) d = smin(d, e(s * 1.42, 1.85, -0.35, 0.3, 0.75, 1.15), 0.12); for (const q of [-0.12, 0.1]) d = smin(d, cone(x, y, z, [q * 0.4, 4.8, 0.7], [q * 1.6, 5.15, 0.55], 0.12, 0.04), 0.1); return d;}, [-2, 0.2, -2.6], [2, 5.4, 2], 0.08),
	mailler((x, y, z) => {const bec = (dy: number, l: number, h: number) => {const k = Math.hypot(x / (0.62 - Math.max(0, z - 1.6) * 0.1), (y - dy) / h, (z - 1.6) / l); return (k - 1) * h;}; return smin(bec(3.82, 0.82, 0.17), bec(3.62, 0.62, 0.12), 0.05);}, [-0.8, 3.3, 0.8], [0.8, 4.2, 2.6], 0.05)]);})();
export const Canard: React.FC<{pos: P3; lacet: number; taille: number}> = ({pos, lacet, taille}) => {
	const [corps, bec] = CANARD(), o = verni("#e58a2c", 0.5, 0.3), n = verni("#15161a", 0.15, 1);
	return (<group position={pos} rotation={[0, THREE.MathUtils.degToRad(lacet), 0]} scale={taille}><M g={corps} m={etoffe("#ffd648", 0.5, 0.95)} /><M g={bec} m={o} />
		{[-1, 1].map((s) => <group key={s}><M g={rond(0.7, 0.46, 0.14, 0.07)} m={n} p={[s * 0.42, 4.16, 1.66]} r={[-0.12, s * 0.25, 0]} /><M g={rond(0.08, 0.1, 1.1, 0.03)} m={n} p={[s * 0.93, 4.26, 1.05]} r={[0, s * 0.05, 0]} /><mesh material={o} position={[s * 0.6, 0.35, 0.1]} castShadow><cylinderGeometry args={[0.13, 0.13, 0.8, 12]} /></mesh><M g={rond(0.85, 0.16, 1.2, 0.07)} m={o} p={[s * 0.62, 0.08, 0.45]} /></group>)}<M g={rond(0.3, 0.1, 0.1, 0.04)} m={n} p={[0, 4.24, 1.73]} />
	</group>);
};
export {geoMagnus, GALON, SPH, BASE, tete, Pied, M, Bouton, COLROND, Costume, extr, lis, loft, DS, surfaceCape, nappe, dirs, MAT_CHEVEUX, Chaine, geoRosalie};
export type {Tenue4};
