// Objets de « Dix pas » (a55, Anime Cube, 22/12/2026 ; script : episodes/a55-dix-pas/script.md, géographie : docs/episodes/a55-dix-pas.md).
//  - `BallonDP`      : ballon de JEU en caoutchouc (jamais de foot), rouge brillant, étoile d'enfant ; états neuf / usé (texte au dos au
//                      charbon), écrasé (continu), crevé (+ gerbe de lambeaux), brûlé ; `rebondsBallon(t)`, `trajetBallon(...)`.
//  - `BallonsVol`    : ballons lancés par-dessus le mur, qui s'effacent net en plein ciel (`efface`).
//  - `NueeDP`        : la nuée d'oiseaux (brique `Nuee` de la bibliothèque) avec les instants de l'épisode.
//  - `PorteSeule`    : la grande porte sans mur, debout dans la prairie. Fermée = rien. Entrouverte = un PORTAIL : le rectangle de la
//                      porte montre une seconde scène (`dedans` + les battants vus de dos), rendue dans une cible à chaque image ; lumière
//                      chaude qui sort de la fente (lueur, rai au sol, vraie lumière), ballon qui la cale.
//  - `RueChaudeDP`   : rue de ville chaude provisoire pour essayer le portail (la vraie ville = `VilleDP` de la session « ville »).
// Contrôle : banc `TestDixPasDehors` (entrée src/index-a55-dehors.tsx) → outils/planche_dix_pas_dehors.py.
import React, {useLayoutEffect, useMemo, useRef} from "react";
import {createPortal, useFrame} from "@react-three/fiber";
import * as THREE from "three";
import type {V3} from "./Decor4";
import {ADDITIF, Lot, Maillages, Rayon, boite} from "./Archi4";
import {alea} from "./Tex4";
import {bois2, dalles2, enduit, matJeu, matUni, tuiles} from "./Mat4";
import {LanterneFer} from "../../../../bibliotheque/three/objets/ObjetsLac";
import {Nuee} from "../../../../bibliotheque/three/objets/Nuee";

const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const fr = (x: number) => x - Math.floor(x);
const h1 = (i: number, s = 1) => fr(Math.sin(i * 12.9898 + s * 78.233) * 43758.5453);
const q20 = (x: number) => Math.round(cl(x) * 20) / 20;
const cacheM = new Map<string, THREE.Material>();
const memoM = <T extends THREE.Material>(k: string, f: () => T): T => {let m = cacheM.get(k); if (!m) {m = f(); cacheM.set(k, m);} return m as T;};
const cacheG = new Map<string, THREE.BufferGeometry>();
const memoG = <T extends THREE.BufferGeometry>(k: string, f: () => T): T => {let g = cacheG.get(k); if (!g) {g = f(); cacheG.set(k, g);} return g as T;};
const cacheT = new Map<string, THREE.Texture>();
const memoT = (k: string, f: () => THREE.Texture) => {let t = cacheT.get(k); if (!t) {t = f(); cacheT.set(k, t);} return t;};
const cacheL = new Map<string, {m: THREE.Material; g: THREE.BufferGeometry}[]>();
const memoLot = (k: string, f: () => {m: THREE.Material; g: THREE.BufferGeometry}[]) => {let l = cacheL.get(k); if (!l) {l = f(); cacheL.set(k, l);} return l;};
const toile = (W: number, H: number) => {const c = document.createElement("canvas"); c.width = W; c.height = H; return c;};
const texDe = (c: HTMLCanvasElement, srgb = true) => {const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;};

// ================================================================ ballon de jeu
/** Rayon du ballon (s = 1) : tenu contre la poitrine d'un enfant de taille 0,85. */
export const R_BALLON = 0.7;
export const ROUGE_BALLON = "#e0262c";
/** Couleurs des ballons des disparus (vieille dame, ballons au ciel, village). */
export const COULEURS_BALLONS = ["#e0262c", "#2f7ef0", "#ffc61a", "#2fbf5a", "#ff6fae", "#ff8a1f", "#8a5cf0", "#22c6c0", "#f4f0e6"];
const CHARBON = "#1d1a19";
const POLICE_CHARBON = "Chalkduster, 'Marker Felt', 'Bradley Hand', cursive";
const POLICE_DAME = "'Bradley Hand', 'Noteworthy', 'Marker Felt', cursive";
/** Texte au dos qui ressemble à de l'écriture sans être lisible (dernier ballon de la vidéo). */
export const DOS_ILLISIBLE = "§illisible";
const TW = 2048, TH = 1024;

/** Étoile dessinée par un enfant (trait tremblé, remplissage en hachures qui débordent), centrée en (cx, cy), rayon ext. `R`. */
const etoileEnfant = (g: CanvasRenderingContext2D, cx: number, cy: number, R: number, r: () => number) => {
	const pts: [number, number][] = [];
	for (let k = 0; k < 10; k++) {const a = -Math.PI / 2 + (k * Math.PI) / 5 + (r() - 0.5) * 0.2, rr = (k % 2 ? R * 0.45 : R) * (0.78 + r() * 0.34); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);}
	const chemin = (j: number) => {g.beginPath(); pts.forEach(([x, y], i) => {const [px, py] = pts[(i + 9) % 10]; const mx = (x + px) / 2 + (r() - 0.5) * j, my = (y + py) / 2 + (r() - 0.5) * j; if (!i) g.moveTo(px, py); g.quadraticCurveTo(mx, my, x, y);}); g.closePath();};
	g.save(); chemin(6); g.clip();
	g.strokeStyle = "#ffd21f"; g.lineCap = "round";
	for (let y = cy - R * 1.2; y < cy + R * 1.2; y += R * 0.085) {g.lineWidth = R * (0.08 + r() * 0.04); g.beginPath(); g.moveTo(cx - R * 1.2, y + (r() - 0.5) * 8); g.lineTo(cx + R * 1.2, y - R * 0.5 + (r() - 0.5) * 8); g.stroke();}
	g.restore();
	g.globalAlpha = 0.85; for (let i = 0; i < 4; i++) {const [x, y] = pts[Math.floor(r() * 10)]; g.lineWidth = R * 0.07; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * R * 0.3, y + (r() - 0.5) * R * 0.3); g.stroke();}
	g.globalAlpha = 1; g.strokeStyle = "#f0a000"; g.lineJoin = "round";
	g.lineWidth = R * 0.075; chemin(22); g.stroke();
	g.globalAlpha = 0.7; g.lineWidth = R * 0.05; g.translate(r() * 9, r() * 9); chemin(26); g.stroke(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
};
/** Grain du charbon : efface des points dans le calque. */
const grainCharbon = (g: CanvasRenderingContext2D, W: number, H: number, r: () => number, n = 26000) => {
	g.globalCompositeOperation = "destination-out";
	for (let i = 0; i < n; i++) {g.fillStyle = `rgba(0,0,0,${0.25 + r() * 0.6})`; g.fillRect(r() * W, r() * H, 1 + r() * 2.5, 1 + r() * 2.5);}
	g.globalCompositeOperation = "source-over";
};
/** Lignes d'écriture : coupe un texte sans retour en 1 à 3 lignes équilibrées. */
const lignes = (txt: string) => {
	if (txt.includes("\n")) return txt.split("\n");
	const mots = txt.split(/\s+/); if (txt.length <= 9 || mots.length < 2) return [txt];
	const n = Math.min(3, mots.length, Math.ceil(txt.length / 9)), cible = txt.length / n, L: string[] = [];
	let cur = ""; for (const m of mots) {if (cur && (cur + " " + m).length > cible + 2 && L.length < n - 1) {L.push(cur); cur = m;} else cur = cur ? cur + " " + m : m;} L.push(cur); return L;
};
/** Écrit `txt` au dos (centre cx, cy) en compensant l'étirement de la projection équirectangulaire (lignes hors équateur élargies). */
const ecrireDos = (G: CanvasRenderingContext2D, txt: string, cx: number, cy: number, r: () => number, police: string) => {
	const c = toile(1100, 760), g = c.getContext("2d")!;
	const L = lignes(txt), pas = L.length >= 3 ? 150 : 170, y0 = 380 - ((L.length - 1) * pas) / 2;
	g.fillStyle = CHARBON; g.textAlign = "center"; g.textBaseline = "middle";
	L.forEach((l, i) => {
		const y = y0 + i * pas, lat = ((cy - 380 + y - TH / 2) / TH) * Math.PI;
		let fs = L.length >= 3 ? 124 : 140; g.font = `${fs}px ${police}`; const w = g.measureText(l).width; if (w > 560) {fs *= 560 / w; g.font = `${fs}px ${police}`;}
		g.setTransform(1 / Math.cos(lat), 0, (r() - 0.5) * 0.12, 1, 550 + (r() - 0.5) * 30, y); g.rotate((r() - 0.5) * 0.07 + (i % 2 ? 0.02 : -0.03));
		g.fillText(l, 0, 0); g.globalAlpha = 0.35; g.fillText(l, 2.5, 1.5); g.globalAlpha = 1;
	});
	g.setTransform(1, 0, 0, 1, 0, 0); grainCharbon(g, 1100, 760, r, 14000);
	G.save(); G.filter = "blur(3px)"; G.globalAlpha = 0.22; G.drawImage(c, cx - 550 + 4, cy - 380 + 3); G.restore();
	G.drawImage(c, cx - 550, cy - 380);
};
/** Gribouillis d'écriture cursive (boucles, jambages, mots) : on croit lire, on ne peut pas. */
const ecrireIllisible = (G: CanvasRenderingContext2D, cx: number, cy: number, r: () => number) => {
	const c = toile(1100, 760), g = c.getContext("2d")!;
	g.strokeStyle = CHARBON; g.lineCap = "round"; g.lineJoin = "round";
	[230, 380, 530].forEach((yb, li) => {
		const lat = ((cy - 380 + yb - TH / 2) / TH) * Math.PI, sx = 1 / Math.cos(lat);
		let x = 550 - (li === 1 ? 300 : 250) * sx; const fin = 550 + (li === 1 ? 300 : 230) * sx;
		while (x < fin) {
			const nl = 3 + Math.floor(r() * 4); g.lineWidth = 9 + r() * 3; g.beginPath(); g.moveTo(x, yb);
			for (let k = 0; k < nl; k++) {
				const w = (30 + r() * 20) * sx, ty = r();
				if (ty < 0.35) g.bezierCurveTo(x + w * 0.1, yb - 60, x + w * 0.9, yb - 60, x + w, yb); // arche (n, m)
				else if (ty < 0.55) {g.bezierCurveTo(x + w * 0.9, yb - 20, x + w * 0.9, yb - 120, x + w * 0.4, yb - 110); g.bezierCurveTo(x, yb - 90, x + w * 0.4, yb, x + w, yb);} // boucle haute (l, b)
				else if (ty < 0.72) {g.bezierCurveTo(x + w * 0.8, yb + 10, x + w * 0.9, yb + 85, x + w * 0.45, yb + 80); g.bezierCurveTo(x + w * 0.1, yb + 70, x + w * 0.5, yb, x + w, yb);} // jambage (g, j)
				else g.bezierCurveTo(x + w * 0.2, yb - 40, x + w * 0.8, yb - 45, x + w * 0.5, yb - 20 - r() * 20), g.quadraticCurveTo(x + w * 0.4, yb + 5, x + w, yb); // œil (e, a)
				x += w;
			}
			g.stroke(); if (r() < 0.4) {g.beginPath(); g.moveTo(x - 60 * sx, yb - 70); g.lineTo(x - 20 * sx, yb - 76); g.stroke();} // barre de t
			x += (40 + r() * 30) * sx;
		}
	});
	grainCharbon(g, 1100, 760, r, 14000);
	G.save(); G.filter = "blur(3px)"; G.globalAlpha = 0.22; G.drawImage(c, cx - 546, cy - 377); G.restore();
	G.drawImage(c, cx - 550, cy - 380);
};
const texBallon = (couleur: string, use: boolean, etoile: boolean, dos: string | undefined, police: string) => memoT(`dp-ballon-${couleur}-${use}-${etoile}-${dos}-${police}`, () => {
	const c = toile(TW, TH), g = c.getContext("2d")!, r = alea(use ? 55 : 21);
	g.fillStyle = couleur; g.fillRect(0, 0, TW, TH);
	// léger grain du caoutchouc + ligne de moulage à l'équateur
	for (let i = 0; i < 40000; i++) {g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.04)"; g.fillRect(r() * TW, r() * TH, 2, 2);}
	g.fillStyle = "rgba(0,0,0,0.10)"; g.fillRect(0, TH / 2 - 2, TW, 4);
	if (use) {
		g.fillStyle = "rgba(236,214,196,0.26)"; g.fillRect(0, 0, TW, TH); // délavé
		for (let i = 0; i < 70; i++) {const x = r() * TW, y = 150 + r() * (TH - 300), rr = 20 + r() * 90, d = g.createRadialGradient(x, y, 0, x, y, rr); d.addColorStop(0, `rgba(90,60,40,${0.14 + r() * 0.14})`); d.addColorStop(1, "rgba(90,60,40,0)"); g.fillStyle = d; g.fillRect(x - rr, y - rr, rr * 2, rr * 2);}
		for (let i = 0; i < 45; i++) {const x = r() * TW, y = 120 + r() * (TH - 240); g.fillStyle = `rgba(250,226,214,${0.18 + r() * 0.2})`; g.beginPath(); g.ellipse(x, y, 10 + r() * 40, 4 + r() * 14, r() * 3, 0, 7); g.fill();}
		g.lineCap = "round"; for (let i = 0; i < 900; i++) {const x = r() * TW, y = 60 + r() * (TH - 120), l = 6 + r() * 50, a = r() * 6.28; g.strokeStyle = `rgba(255,236,228,${0.15 + r() * 0.35})`; g.lineWidth = 0.8 + r() * 2.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();}
	}
	if (etoile) {
		const e = toile(640, 640), ge = e.getContext("2d")!, re = alea(8);
		etoileEnfant(ge, 320, 320, 150, re);
		if (use) { // à moitié effacée : frottée
			ge.globalCompositeOperation = "destination-out"; ge.lineCap = "round";
			for (let i = 0; i < 70; i++) {const x = 140 + r() * 380, y = 160 + r() * 320; ge.strokeStyle = `rgba(0,0,0,${0.35 + r() * 0.55})`; ge.lineWidth = 10 + r() * 34; ge.beginPath(); ge.moveTo(x, y); ge.lineTo(x + 40 + r() * 120, y - 20 + r() * 40); ge.stroke();}
			ge.fillStyle = "rgba(0,0,0,0.9)"; ge.beginPath(); ge.ellipse(400, 360, 120, 70, -0.5, 0, 7); ge.fill();
			grainCharbon(ge, 640, 640, r, 9000); ge.globalCompositeOperation = "source-over";
		}
		g.drawImage(e, TW * 0.25 - 320, TH / 2 - 320);
	}
	if (dos === DOS_ILLISIBLE) ecrireIllisible(g, TW * 0.75, TH / 2, r);
	else if (dos) ecrireDos(g, dos, TW * 0.75, TH / 2, r, police);
	return texDe(c);
});
const texCendre = () => memoT("dp-cendre", () => {
	const c = toile(1024, 512), g = c.getContext("2d")!, r = alea(77);
	g.fillStyle = "#000"; g.fillRect(0, 0, 1024, 512);
	for (let i = 0; i < 140; i++) {const x = r() * 1024, y = r() * 512, rr = 10 + r() * 70, d = g.createRadialGradient(x, y, 0, x, y, rr); d.addColorStop(0, `rgba(255,255,255,${0.3 + r() * 0.45})`); d.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = d; g.fillRect(x - rr, y - rr, rr * 2, rr * 2);}
	return texDe(c, false);
});
/** Brûlure montante : noir en bas, brun racorni puis liseré de braise au front (bord irrégulier). `h` = hauteur gagnée (0 = bas). */
const texBas = (h: number) => memoT(`dp-bas-${h}`, () => {
	const W = 512, H = 256, c = toile(W, H), g = c.getContext("2d")!, r = alea(91);
	const bosses = Array.from({length: 33}, () => (r() - 0.5));
	const bord = (x: number) => {const u = (x / W) * 32, i = Math.floor(u), f = u - i; return bosses[i] * (1 - f) + bosses[(i + 1) % 32] * f;};
	for (let x = 0; x < W; x += 2) {
		const v = h + bord(x) * 0.09 + 0.025 * Math.sin(x * 0.19), y = H * (1 - v);
		const d = g.createLinearGradient(0, y - 26, 0, y + 40);
		d.addColorStop(0, "rgba(120,60,20,0)"); d.addColorStop(0.28, "rgba(110,52,14,0.75)"); d.addColorStop(0.4, "rgba(255,130,30,0.95)"); d.addColorStop(0.48, "rgba(40,20,10,0.98)"); d.addColorStop(1, "rgba(14,9,7,1)");
		g.fillStyle = d; g.fillRect(x, y - 26, 2, H - y + 30);
	}
	for (let i = 0; i < 500; i++) {const x = r() * W, y = H * (1 - h * r()) + 14; g.fillStyle = r() < 0.5 ? "rgba(70,52,42,0.7)" : "rgba(0,0,0,0.8)"; g.fillRect(x, y, 2 + r() * 7, 1 + r() * 3);}
	return texDe(c);
});
const matBas = (h: number) => memoM(`dp-mat-bas-${h}`, () => new THREE.MeshBasicMaterial({map: texBas(h), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3}));
/** Déformation d'écrasement (porte qui se referme sur les côtés : axe x), constante par matière (valeurs quantifiées au 1/20). */
const deforme = (m: THREE.Material, e: number) => {
	if (e <= 0) return m;
	m.onBeforeCompile = (sh) => {
		sh.vertexShader = sh.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
			float eE = ${e.toFixed(2)};
			transformed.x *= 1.0 - 0.7 * eE;
			transformed.yz *= 1.0 + 0.34 * eE * (1.0 - abs(normal.x));
			transformed.y *= 1.0 - 0.18 * eE;
			float nE = sin(position.x * 7.1 + 1.3) * sin(position.y * 6.3 + 0.7) * sin(position.z * 5.7 + 2.1);
			transformed -= normal * 0.1 * eE * max(0.0, nE);
			transformed.y = max(transformed.y, -1.0 + 0.3 * eE);`);
	};
	m.customProgramCacheKey = () => `dp-ecrase-${e}`;
	return m;
};
const matBallon = (couleur: string, use: boolean, etoile: boolean, dos: string | undefined, police: string, e: number, b: number) =>
	memoM(`dp-mb-${couleur}-${use}-${etoile}-${dos}-${police}-${e}-${b}`, () => deforme(new THREE.MeshPhysicalMaterial({
		map: texBallon(couleur, use, etoile, dos, police), color: new THREE.Color("#ffffff").lerp(new THREE.Color("#2a1c16"), Math.min(1, b * 1.1)),
		roughness: use ? 0.62 : 0.42, clearcoat: use ? 0.25 : 0.85, clearcoatRoughness: use ? 0.5 : 0.14, side: THREE.DoubleSide}), e));
const matCendre = (e: number, b: number) => memoM(`dp-cendre-${e}-${b}`, () => deforme(new THREE.MeshStandardMaterial({color: "#1e1612", roughness: 1, alphaMap: texCendre(),
	alphaTest: 1 - b * 0.8, emissive: "#2a0600", emissiveIntensity: 0.35 * Math.sin(Math.PI * b), polygonOffset: true, polygonOffsetFactor: -2}), e));
const geoBoule = () => memoG("dp-boule", () => new THREE.SphereGeometry(1, 64, 40));
const geoLambeau = (k: number) => memoG(`dp-lambeau-${k}`, () => new THREE.SphereGeometry(1, 8, 5, h1(k, 3) * 6, 0.5 + h1(k, 4) * 0.7, 0.6 + h1(k, 5) * 1.4, 0.35 + h1(k, 6) * 0.5));
const NLAMB = 9;

export type BallonDPProps = {
	p?: V3; rot?: V3; s?: number; couleur?: string;
	/** "neuf" (rouge franc, étoile nette) | "use" (délavé, éraflé, étoile à moitié effacée ; au dos « COMPTE JUSQU'À ONZE » par défaut) */
	etat?: "neuf" | "use";
	/** texte au dos (au charbon) ; `DOS_ILLISIBLE` = gribouillis qui ressemble à des mots ; "" = rien */
	dos?: string; ecriture?: "charbon" | "dame";
	etoile?: boolean;
	/** 0…1 : aplati sur les côtés (axe x local) et cabossé */ ecrase?: number;
	/** crevé : enveloppe dégonflée au sol + lambeaux (l'origine reste au centre du ballon entier : le sol est à y −R) */ creve?: boolean;
	/** s depuis l'éclatement (< 0 : pas encore) : gerbe de lambeaux qui retombent en 0,6 s, petit éclair */ eclate?: number;
	/** 0…1 : noircit (taches de cendre qui s'étendent, braises au milieu) */ brule?: number;
	/** 0…1 : brûlure qui MONTE du bas (dégradé noir racorni, liseré de braise) ; 0 = absent, rien ne change */ bruleBas?: number;
	ombre?: boolean;
};
/** Ballon de jeu en caoutchouc, origine au centre ; étoile vers +z (u 0,25), dos vers −z. */
export const BallonDP: React.FC<BallonDPProps> = ({p = [0, 0, 0], rot = [0, 0, 0], s = 1, couleur = ROUGE_BALLON, etat = "neuf", dos, ecriture = "charbon", etoile = true, ecrase = 0, creve = false, eclate = -1, brule = 0, bruleBas = 0, ombre = true}) => {
	const use = etat === "use", texte = dos ?? (use ? "COMPTE\nJUSQU'À\nONZE" : undefined), police = ecriture === "dame" ? POLICE_DAME : POLICE_CHARBON;
	const R = R_BALLON * s, e = q20(creve ? 1 : ecrase), b = q20(brule);
	const m = matBallon(couleur, use, etoile, texte || undefined, police, e, b), g = geoBoule(), m0 = matBallon(couleur, use, etoile, texte || undefined, police, 0, b);
	const eclair = eclate >= 0 && eclate < 0.12;
	if (creve || eclate >= 0) {
		const a = eclate < 0 ? 1 : cl(eclate / 0.6);
		return (
			<group position={p}>
				<mesh geometry={g} material={m0} position={[0, -R * 0.84, 0]} rotation={[rot[0] * 0.2, rot[1], 0.12]} scale={[R * 1.2, R * 0.18, R * 1.05]} castShadow={ombre} receiveShadow />
				{Array.from({length: NLAMB}, (_, k) => {
					const ang = h1(k, 9) * 6.28, d = R * (0.9 + h1(k, 10) * 1.6), vy = 5 + h1(k, 11) * 5;
					const yv = eclate >= 0 && eclate < 0.6 ? Math.max(-R * 0.95, vy * eclate - 12 * eclate * eclate) : -R * 0.95;
					return <mesh key={k} geometry={geoLambeau(k)} material={m0} position={[Math.cos(ang) * d * a, yv, Math.sin(ang) * d * a]} rotation={[h1(k, 12) * 3, ang + (eclate >= 0 && eclate < 0.6 ? eclate * 14 : 0), h1(k, 13) * 3]}
						scale={[R * 0.9, R * (eclate >= 0 && eclate < 0.6 ? 0.9 : 0.3), R * 0.9]} castShadow={ombre} />;
				})}
				{eclair && <sprite scale={[R * 5, R * 5, 1]}><spriteMaterial map={texHaloDP()} color="#fff4e0" transparent opacity={1 - eclate / 0.12} depthWrite={false} {...ADDITIF} toneMapped={false} /></sprite>}
			</group>
		);
	}
	return (
		<group position={p} rotation={rot}>
			<mesh geometry={g} material={m} scale={R} castShadow={ombre} receiveShadow />
			{b > 0 && <mesh geometry={g} material={matCendre(e, b)} scale={R * 1.004} />}
			{bruleBas > 0 && <mesh geometry={g} material={matBas(Math.round(cl(bruleBas) * 40) / 40)} scale={R * 1.006} />}
		</group>
	);
};
const texHaloDP = () => memoT("dp-halo", () => {
	const c = toile(256, 256), g = c.getContext("2d")!, d = g.createRadialGradient(128, 128, 0, 128, 128, 128);
	d.addColorStop(0, "rgba(255,255,255,1)"); d.addColorStop(0.25, "rgba(255,255,255,0.45)"); d.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = d; g.fillRect(0, 0, 256, 256);
	return texDe(c);
});

/** Rebonds d'un ballon lâché : `y` = hauteur du CENTRE au-dessus du sol, `d` = distance parcourue, `ang` = rotation de roulement (rad,
 *  autour de l'axe perpendiculaire au déplacement), `fini` = arrêté. 3 rebonds qui s'amortissent puis il roule et s'arrête.
 *  `h0` hauteur de départ du centre, `vy0` vitesse verticale de départ (négative = tombe), `v0` vitesse horizontale, `R` rayon. */
export const rebondsBallon = (t: number, o: {h0?: number; vy0?: number; v0?: number; R?: number; e?: number} = {}): {y: number; d: number; ang: number; fini: boolean} => {
	const R = o.R ?? R_BALLON, g = 24, e = o.e ?? 0.55;
	let y = o.h0 ?? 3, vy = o.vy0 ?? -2, v = o.v0 ?? 2.4, tt = Math.max(0, t), d = 0;
	for (let k = 0; k <= 3; k++) {
		const h = y - R, tc = (vy + Math.sqrt(vy * vy + 2 * g * Math.max(0, h))) / g; // instant du contact
		if (tt < tc) {d += v * tt; return {y: y + vy * tt - 0.5 * g * tt * tt, d, ang: d / R, fini: false};}
		tt -= tc; d += v * tc; vy = -(vy - g * tc) * e; y = R; v *= 0.78;
		if (k === 3) break;
	}
	// roulement freiné (décélération 2,6) puis arrêt
	const tr = v / 2.6, tu = Math.min(tt, tr); d += v * tu - 0.5 * 2.6 * tu * tu;
	return {y: R, d, ang: d / R, fini: tt >= tr};
};
/** Trajet d'un ballon lancé de `de` à `vers` en `duree` s (cloche de hauteur `haut`) ; `tours` = rotations sur lui-même. */
export const trajetBallon = (t: number, de: V3, vers: V3, duree: number, haut = 8, tours = 1.5): {p: V3; rot: V3; u: number} => {
	const u = cl(t / duree);
	return {p: [de[0] + (vers[0] - de[0]) * u, de[1] + (vers[1] - de[1]) * u + haut * 4 * u * (1 - u), de[2] + (vers[2] - de[2]) * u], rot: [u * tours * 6.28, u * 1.3, 0], u};
};
export type VolBallon = {de: V3; vers: V3; t0: number; duree: number; haut?: number; efface?: number; couleur?: string; dos?: string; s?: number; etat?: "neuf" | "use"; tours?: number};
/** Ballons lancés : chacun vole de `de` à `vers` entre t0 et t0 + duree ; à `efface` (absolu) il disparaît net, en une image (ni fumée ni
 *  éclat). Après la fin du vol il reste posé à `vers` sauf s'il s'est effacé. */
export const BallonsVol: React.FC<{t: number; ballons: VolBallon[]}> = ({t, ballons}) => (
	<>{ballons.map((b, i) => {
		if (t < b.t0 || (b.efface !== undefined && t >= b.efface)) return null;
		const tr = trajetBallon(t - b.t0, b.de, b.vers, b.duree, b.haut ?? 8, b.tours ?? 1.5);
		return <BallonDP key={i} p={tr.p} rot={tr.rot} s={b.s ?? 1} couleur={b.couleur ?? COULEURS_BALLONS[i % COULEURS_BALLONS.length]} dos={b.dos ?? ""} etat={b.etat ?? "neuf"} etoile={!b.couleur || b.couleur === ROUGE_BALLON} />;
	})}</>
);

// ================================================================ nuée d'oiseaux
/** La nuée de la ligne 15 : traverse de l'ouest à l'est au-dessus des dalles et s'efface net au-dessus de la dixième (z 71) à
 *  l'instant `efface` ; au crépuscule (`revient`) elle réapparaît au même endroit et repart. Par défaut le vol est réglé pour passer
 *  au-dessus de la dalle 10 à `efface` (centre à x 0, y 22, z 71). */
export const NueeDP: React.FC<{t: number; efface?: number; revient?: number; n?: number; c?: string}> = ({t, efface = 4, revient, n = 34, c = "#24202a"}) => {
	const duree = 8, de: V3 = [-60, 20, 71], vers: V3 = [60, 20, 71], t0 = efface - duree / 2;
	return <Nuee t={t} de={de} vers={vers} duree={duree} t0={t0} n={n} s={1.25} etale={4.5} c={c} efface={efface} revient={revient} />;
};

// ================================================================ la porte seule (portail)
/** Porte : 8 × 12, deux battants de 4 (épaisseur 0,5), charnières à x ±4, côté intérieur du battant fermé à z 47,25, côté dehors à 47,75 ;
 *  ils s'ouvrent vers −z (vers la ville). `ouvert` = fraction de 90°. */
export const PORTE_DP = {c: [0, 0, 47.5] as V3, W: 8, H: 12, ep: 0.5, zPortail: 47.8};
const angle = (ouvert: number) => cl(ouvert) * Math.PI / 2;
/** Largeur libre entre les deux battants (au plus étroit) pour `ouvert`. */
export const largeurFente = (ouvert: number) => {const a = angle(ouvert); return Math.max(0, 2 * (4 - 3.98 * Math.cos(a) - 0.5 * Math.sin(a)));};
/** Coin avant (côté dehors) du bord libre du battant droit : x (le gauche est en −x), z. La fente-portail relie les deux coins. */
export const coinFente = (ouvert: number): {x: number; z: number} => {const a = angle(ouvert); return {x: 4 - 3.98 * Math.cos(a) - 0.5 * Math.sin(a), z: 47.25 - 3.98 * Math.sin(a) + 0.5 * Math.cos(a)};};
/** Ouverture où la fente fait juste le diamètre du ballon (1,4) : la porte calée. */
export const OUVERT_CALE = 0.47;
/** Centre du ballon qui cale la porte, entre les bouts des battants. */
export const posBallonCale = (ouvert: number, s = 1): V3 => [0, R_BALLON * s, coinFente(ouvert).z + 0.28 * s];
/** Écrasement du ballon calé quand la fente se referme (1,4 → 0,3). */
export const ecraseCale = (ouvert: number, s = 1) => cl((2 * R_BALLON * s - largeurFente(ouvert)) / (2 * R_BALLON * s - 0.3));

const lotBattant = () => memoLot("dp-battant", () => {
	const L = new Lot(), bois = matJeu("dp-porte-bois", bois2("dp-porte", "#6a4529", 6), 3.2, {relief: 1.4}), cadre = matJeu("dp-porte-cadre", bois2("dp-porte-c", "#4e321e", 3), 3.2, {relief: 1.2});
	const fer = matUni("#2b2725", 0.5, 0.75), clou = matUni("#3a3430", 0.35, 0.85);
	// battant droit (charnière à x 0 de son repère, s'étend vers −x ; dos (ville) à z 0, face dehors à z 0,5)
	for (let i = 0; i < 5; i++) L.box(bois, [-0.42 - i * 0.79, 6, 0.25], [0.76, 11.9, 0.4]);
	L.box(cadre, [-0.18, 6, 0.25], [0.36, 12, 0.5]).box(cadre, [-3.8, 6, 0.25], [0.36, 12, 0.5]);
	L.box(cadre, [-1.99, 0.2, 0.25], [3.98, 0.4, 0.5]).box(cadre, [-1.99, 11.8, 0.25], [3.98, 0.4, 0.5]);
	for (const y of [2.1, 6, 9.9]) { // bandes de fer cloutées des deux côtés
		L.box(fer, [-1.99, y, 0.53], [3.9, 0.34, 0.06]).box(fer, [-1.99, y, -0.03], [3.9, 0.34, 0.06]);
		for (let k = 0; k < 9; k++) {const x = -0.25 - k * 0.44; L.box(clou, [x, y, 0.58], [0.13, 0.13, 0.07]).box(clou, [x, y, -0.08], [0.13, 0.13, 0.07]);}
	}
	// écharpe en Z côté ville, clous en grille
	L.add(cadre, boite(0.4, 5.6, 0.12), [-1.99, 4.05, -0.06], [0, 0, 0.62]).add(cadre, boite(0.4, 5.6, 0.12), [-1.99, 7.95, -0.06], [0, 0, -0.62]);
	for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) L.box(clou, [-0.6 - i * 0.92, 1.2 + j * 1.6 + (i % 2) * 0.8, 0.5], [0.1, 0.1, 0.05]);
	// anneau de tirage côté dehors, près du bord libre
	L.add(fer, new THREE.TorusGeometry(0.38, 0.06, 6, 16), [-3.3, 5.3, 0.62]).box(fer, [-3.3, 5.75, 0.56], [0.22, 0.22, 0.08]);
	return L.fusion();
});
const Battants: React.FC<{ouvert: number}> = ({ouvert}) => {
	const a = angle(ouvert), lot = lotBattant(), z = PORTE_DP.c[2] - 0.25;
	return (
		<>
			<group position={[4, 0, z]} rotation={[0, -a, 0]}><Maillages lot={lot} /></group>
			<group position={[-4, 0, z]} rotation={[0, a, 0]} scale={[-1, 1, 1]}><Maillages lot={lot} /></group>
		</>
	);
};
const VS_PORTAIL = `void main() {gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);}`;
const FS_PORTAIL = `uniform sampler2D uTex; uniform vec2 uRes; uniform float uLum;
void main() {gl_FragColor = vec4(texture2D(uTex, gl_FragCoord.xy / uRes).rgb * uLum, 1.0);}`;
const VS_CIEL = `varying vec3 vD; void main() {vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);}`;
const FS_CIEL = `uniform vec3 uHaut; uniform vec3 uMilieu; uniform vec3 uBas; varying vec3 vD;
void main() {float y = vD.y; vec3 c = y > 0.0 ? mix(uMilieu, uHaut, smoothstep(0.0, 0.5, y)) : mix(uMilieu, uBas, smoothstep(0.0, -0.2, y)); gl_FragColor = vec4(c, 1.0);}`;
const matCiel = (haut: string, milieu: string, bas: string) => memoM(`dp-ciel-${haut}-${milieu}-${bas}`, () => new THREE.ShaderMaterial({vertexShader: VS_CIEL, fragmentShader: FS_CIEL,
	uniforms: {uHaut: {value: new THREE.Color(haut)}, uMilieu: {value: new THREE.Color(milieu)}, uBas: {value: new THREE.Color(bas)}}, side: THREE.BackSide, depthWrite: false, fog: false}));
// lueur verticale de la fente (face caméra autour de l'axe y) et rai de lumière au sol (coin qui s'élargit en s'éloignant)
const VS_LUEUR = `varying vec2 vUv; void main() {vUv = uv; vec4 c = modelViewMatrix * vec4(0.0, position.y, 0.0, 1.0); c.x += position.x * length(modelMatrix[0].xyz); gl_Position = projectionMatrix * c;}`;
const FS_LUEUR = `uniform vec3 uC; uniform float uO; varying vec2 vUv;
void main() {float x = abs(vUv.x - 0.5) * 2.0; float a = exp(-x * x * 9.0) * smoothstep(0.0, 0.06, vUv.y) * smoothstep(1.0, 0.82, vUv.y); gl_FragColor = vec4(uC * uO * a, 1.0);}`;
const FS_RAI = `uniform vec3 uC; uniform float uO; uniform float uW0; uniform float uK; uniform float uL; varying vec2 vUv;
void main() {float z = vUv.y * uL; float w = (uW0 + z * uK) * 0.5; float x = abs((vUv.x - 0.5) * 2.0 * (uW0 + uL * uK) * 0.5);
	float a = smoothstep(w, w * 0.55, x) * pow(1.0 - vUv.y, 1.6) * smoothstep(0.0, 0.04, vUv.y); gl_FragColor = vec4(uC * uO * a, 1.0);}`;
const VS_UV = `varying vec2 vUv; void main() {vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);}`;
const ADD_SH = {transparent: true, depthWrite: false, toneMapped: false, fog: false, ...ADDITIF};

export type PorteSeuleProps = {
	/** 0 = fermée : rien du tout ; > 0 = la fente existe (fraction de 90° par battant ; `OUVERT_CALE` 0,47 = calée par le ballon ; 0,04 = un fil) */
	ouvert: number;
	t?: number;
	/** ce qu'on voit DANS la porte (la ville, en coordonnées du lieu : le composant `VilleDP`) ; absent = rue chaude provisoire */
	dedans?: React.ReactNode;
	/** battants visibles dans la porte (vus de dos depuis dehors) ; false si `dedans` a déjà les siens */
	battants?: boolean;
	/** ciel chaud derrière la ville (false si `dedans` a son ciel) */
	cielDedans?: boolean | {haut: string; milieu: string; bas: string};
	/** force de la lumière chaude qui sort (lueur, rai au sol, vraie lumière) ; 1 par défaut */
	lumiere?: number;
	/** ballon qui cale la porte : true = ballon rouge usé posé entre les battants (écrasé quand la fente se referme), ou ses props */
	ballon?: boolean | BallonDPProps;
	/** lumière de dehors (lune) sur le dos des battants, dans la porte */
	lumDehors?: {c: string; i: number};
	/** luminosité de ce qu'on voit dans la porte */ lumPortail?: number;
};
/** La porte seule dans la prairie. Coordonnées du lieu (centre de la porte en (0, 0, 47,5), on la regarde depuis z > 48). Les battants
 *  sont debout dans l'herbe (on voit leur envers, côté dehors) ; la FENTE entre leurs bords libres est un portail : un rectangle vertical
 *  (des coins avant des deux bords libres, du sol à 12) qui montre une seconde scène (`dedans`, battants et ballon recopiés), rendue à
 *  chaque image dans une cible de la taille de l'image. Vue de derrière (z < 45), la fente ne montre rien (une seule face). */
export const PorteSeule: React.FC<PorteSeuleProps> = (pr) => {
	const {ouvert, t = 0, dedans, battants = true, cielDedans = true, lumiere = 1, ballon = false, lumDehors = {c: "#9fb4ff", i: 1.1}, lumPortail = 1} = pr;
	const ext = useRef<THREE.Group>(null), racine = useRef<THREE.Group>(null);
	const sc = useMemo(() => {const s = new THREE.Scene(); s.matrixWorldAutoUpdate = true; return s;}, []);
	const rt = useMemo(() => new THREE.WebGLRenderTarget(1080, 1920, {type: THREE.HalfFloatType, depthBuffer: true}), []);
	const mPortail = useMemo(() => new THREE.ShaderMaterial({vertexShader: VS_PORTAIL, fragmentShader: FS_PORTAIL, uniforms: {uTex: {value: rt.texture}, uRes: {value: new THREE.Vector2(1080, 1920)}, uLum: {value: 1}}, fog: false, toneMapped: false}), [rt]);
	const mLueur = useMemo(() => new THREE.ShaderMaterial({vertexShader: VS_LUEUR, fragmentShader: FS_LUEUR, uniforms: {uC: {value: new THREE.Color("#ffb45a")}, uO: {value: 0}}, ...ADD_SH, side: THREE.DoubleSide}), []);
	const mRai = useMemo(() => new THREE.ShaderMaterial({vertexShader: VS_UV, fragmentShader: FS_RAI, uniforms: {uC: {value: new THREE.Color("#ffb060")}, uO: {value: 0}, uW0: {value: 1}, uK: {value: 0.3}, uL: {value: 30}},
		...ADD_SH, polygonOffset: true, polygonOffsetFactor: -4}), []);
	const spot = useMemo(() => {const s = new THREE.SpotLight("#ffb46a", 0, 70, 0.62, 0.85, 1.4); s.position.set(0, 6.5, 44.5); s.target.position.set(0, 0, 64); return s;}, []);
	const taille = useMemo(() => new THREE.Vector2(), []);
	useLayoutEffect(() => () => {rt.dispose(); mPortail.dispose(); mLueur.dispose(); mRai.dispose(); spot.dispose();}, [rt, mPortail, mLueur, mRai, spot]);
	const vu = ouvert > 0.0005;
	useFrame(({gl, camera}) => {
		if (!vu || !ext.current || !racine.current) return;
		ext.current.updateWorldMatrix(true, false);
		racine.current.matrix.copy(ext.current.matrixWorld); racine.current.matrixWorldNeedsUpdate = true;
		gl.getDrawingBufferSize(taille);
		if (rt.width !== taille.x || rt.height !== taille.y) rt.setSize(taille.x, taille.y);
		(mPortail.uniforms.uRes.value as THREE.Vector2).copy(taille);
		const avant = gl.getRenderTarget();
		gl.setRenderTarget(rt); gl.clear(true, true, true); gl.render(sc, camera); gl.setRenderTarget(avant);
	});
	const W = largeurFente(ouvert), k = cl(W / 1.4), L = lumiere * (0.35 + 0.65 * Math.sqrt(k)) * (vu ? 1 : 0), zf = coinFente(ouvert).z;
	mPortail.uniforms.uLum.value = lumPortail;
	mLueur.uniforms.uO.value = 1.2 * L; mRai.uniforms.uO.value = 0.8 * L; mRai.uniforms.uW0.value = Math.max(0.25, W * 1.1); mRai.uniforms.uK.value = 0.12 + 0.3 * k;
	spot.intensity = 140 * L; spot.angle = 0.18 + 0.5 * k; spot.position.set(0, 6.5, zf - 2.5); spot.target.position.set(0, 0, zf + 18);
	const ciel = typeof cielDedans === "object" ? cielDedans : {haut: "#2a1a4a", milieu: "#ff9a52", bas: "#5a3018"};
	const bp: BallonDPProps | null = ballon ? {etat: "use", p: posBallonCale(ouvert), rot: [0, Math.PI * 0.08, 0], ecrase: ecraseCale(ouvert), ...(typeof ballon === "object" ? ballon : {})} : null;
	if (!vu) return <group ref={ext} />;
	return (
		<group ref={ext}>
			{battants && <Battants ouvert={ouvert} />}
			{/* la fente : montre la scène du dedans */}
			{W > 0.002 && <mesh material={mPortail} position={[0, PORTE_DP.H / 2, zf]} scale={[W, PORTE_DP.H, 1]} renderOrder={-1}><planeGeometry args={[1, 1]} /></mesh>}
			{/* lumière qui sort de la fente */}
			<mesh material={mLueur} position={[0, 0, zf + 0.06]} scale={[W * 1.7 + 0.35, 12.6, 1]} renderOrder={9}><planeGeometry args={[1, 1, 1, 1]} /></mesh>
			<mesh material={mRai} position={[0, 0.03, zf + 15]} rotation={[-Math.PI / 2, 0, Math.PI]} renderOrder={8}><planeGeometry args={[Math.max(0.25, W * 1.1) + 30 * (0.12 + 0.3 * k), 30]} /></mesh>
			{L > 0.05 && <Rayon de={[0, 7.5, zf - 0.3]} vers={[0, 0.2, zf + 14]} c="#ffb868" r0={Math.max(0.15, W * 0.4)} r1={2 + 3 * k} o={0.12 * L} />}
			<primitive object={spot} /><primitive object={spot.target} />
			{bp && <BallonDP {...bp} />}
			{createPortal(
				<group ref={racine} matrixAutoUpdate={false}>
					{cielDedans !== false && <mesh material={matCiel(ciel.haut, ciel.milieu, ciel.bas)} position={[0, 0, 0]} scale={500} renderOrder={-10}><sphereGeometry args={[1, 32, 16]} /></mesh>}
					<ambientLight color="#ffd0a0" intensity={0.35} />
					<hemisphereLight args={["#ffd8a8", "#3a2414", 0.8]} />
					<directionalLight color="#ffc888" intensity={1.6} position={[-8, 20, -10]} />
					<directionalLight color={lumDehors.c} intensity={lumDehors.i} position={[6, 14, 90]} />
					{battants && <Battants ouvert={ouvert} />}
					{bp && <BallonDP {...bp} />}
					{dedans ?? <RueChaudeDP t={t} />}
				</group>, sc)}
		</group>
	);
};

// ================================================================ rue chaude provisoire (vue par la fente)
const ENDUITS = ["#e8b27a", "#f0cf9a", "#e49a7a", "#f2dcb8", "#d98a5a", "#efc0a0"];
const lotRue = () => memoLot("dp-rue", () => {
	const L = new Lot(), r = alea(31), sol = matJeu("dp-rue-sol", dalles2("dp-rue", ["#a89884", "#b8a890", "#9a8a76"], "#6a5a4a"), 3);
	const vitre = matUni("#ffb050", 0.4, 0, 2.2), volet = matUni("#3a7a7a", 0.8), boisP = matUni("#5a3a22", 0.85);
	L.box(sol, [0, -0.05, 22], [60, 0.1, 50]);
	for (const sg of [-1, 1]) for (let i = 0; i < 7; i++) {
		const z = 42 - i * 6.2, h = 7 + r() * 5, w = 5.6, x = sg * 6.4, ec = ENDUITS[Math.floor(r() * ENDUITS.length)];
		const mur = matJeu(`dp-rue-e-${ec}`, enduit(`dp-${ec}`, ec), 4);
		L.box(mur, [x, h / 2, z], [w, h, 5.9]);
		L.add(matJeu("dp-rue-t", tuiles("dp-rue", "#b0522e"), 3), boite(w + 0.6, 0.5, 6.4), [x, h + 0.2, z], [0, 0, -sg * 0.25]);
		for (let f = 0; f < Math.floor(h / 3); f++) for (const dz of [-1.4, 1.4]) {
			const y = 2.4 + f * 3; if (y > h - 1) continue;
			const allume = r() < 0.75;
			L.box(allume ? vitre : matUni("#2a2a3a", 0.3), [x - sg * 2.82, y, z + dz], [0.06, 1.3, 0.9]);
			L.box(volet, [x - sg * 2.84, y, z + dz - 0.75], [0.06, 1.4, 0.4]).box(volet, [x - sg * 2.84, y, z + dz + 0.75], [0.06, 1.4, 0.4]);
		}
		L.box(boisP, [x - sg * 2.82, 1.2, z], [0.08, 2.4, 1.2]);
	}
	return L.fusion();
});
/** Rue de ville chaude, de nuit, le long de l'axe de la porte (z 44 → 0) : maisons d'enduits chauds, fenêtres allumées, lanternes. */
export const RueChaudeDP: React.FC<{t?: number}> = ({t = 0}) => (
	<group>
		<Maillages lot={lotRue()} ombre={false} />
		{[40, 30, 20, 10].map((z, i) => <group key={i} position={[i % 2 ? 3.2 : -3.2, 3.2, z]}><LanterneFer t={t} s={1.2} lumiere={0} /></group>)}
		{[40, 22].map((z, i) => <pointLight key={i} position={[0, 4, z]} color="#ffb060" intensity={60} distance={22} decay={1.5} />)}
	</group>
);
