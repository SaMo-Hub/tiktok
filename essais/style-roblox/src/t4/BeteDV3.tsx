// La Bête des cendres (« La deuxième vie », Anime Cube, a30, 20/12/2026) : créature de référence de la série.
// Quadrupède géant (épaule ≈ 20, tête ≈ 27-30, longueur ≈ 52 avec la queue : les maisons du village lui arrivent au genou),
// tête longue de loup-dragon à cornes, mâchoire articulée, crête de plaques dorsales, quatre pattes griffues, longue queue.
// Écailles noir charbon fendues de braises (texture peinte, fissures émissives qui s'allument une à une et s'éteignent en cascade
// du cou vers la queue), liseré orangé (jamais confondue avec un ciel noir), une écaille pâle ivoire-or sous la gorge (le point faible),
// yeux de braise (même identité que `YeuxBraiseBete` : amande, dégradé crème → or → orange → rouge, pupille en fente) avec paupières.
//
// Construction : volumes à facettes calculés à chaque image (« tubes » à sections polygonales le long d'une colonne vertébrale et des
// pattes, ombrage plat, arêtes nettes), tête rigide (crâne + mâchoire), pattes en IK à deux os. Tout se pose par `poseBete(props)`,
// que partagent le rendu et `reperesBete(props)` (points d'accroche de Kael et des caméras, repère du parent).
// API complète, repères et vues : episodes/a30-nuit-des-cendres/decors-dv3.md.
import React, {useMemo} from "react";
import * as THREE from "three";
import type {V3} from "./Decor4";
import {normale} from "./Mat4";
import {alea} from "./Tex4";
import {LumFX} from "./FX5";
import {Spr, Sprites} from "./FXDeuxiemeVie";
import {EpeeFermier} from "./ObjetsDV2";

const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lis = (k: number) => {const x = cl(k); return x * x * (3 - 2 * x);};
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const rad = THREE.MathUtils.degToRad;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const vl = (a: V3, b: V3, k: number): V3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
const frac = (x: number) => x - Math.floor(x);

export type PatteNom = "avG" | "avD" | "arG" | "arD";
/** Props de la Bête. Angles en degrés, `t` en secondes. G = gauche de la Bête = +x de son repère quand `lacet` = 0 (elle regarde +z). */
export type BeteProps = {
	/** pied (sol, sous le milieu du corps) dans le repère du parent */ p?: V3;
	/** cap en degrés (0 = regarde +z ; 180 = regarde −z) */ lacet?: number;
	t: number;
	/** [lacet, tangage] du cou et de la tête en degrés : + lacet = tourne vers sa gauche (+x) ; + tangage = lève la tête (rugir vers le ciel ≈ +45),
	 *  − = la baisse vers le sol (≈ −35 : regarde quelqu'un à ses pieds) */ tete?: [number, number];
	/** ouverture de la gueule 0…1 */ gueule?: number;
	/** énergie de la voix 0…1 (la gueule suit, ajoutée à `gueule`) */ parle?: number;
	/** balayage de la queue en degrés (+ = vers sa gauche, +x) ; s'ajoute à un léger balancement */ queue?: number;
	/** une patte levée (`leve` 0…1) */ patte?: {lequel: PatteNom; leve: number};
	/** phase de marche en cycles (absent = debout) ; avancer `p` de FOULEE_BETE par cycle pour que les pattes ne glissent pas */ marche?: number;
	/** 0…1 : s'effondre (pattes avant qui cèdent, puis l'arrière, la tête frappe le sol et rebondit), couchée sur le ventre, roulée sur le flanc
	 *  gauche ; le cou et la tête se couchent davantage (≈ 45°) : la gorge, l'écaille pâle et l'épée regardent −x, l'œil DROIT regarde le ciel. */
	effondre?: number;
	/** ouverture des yeux [g, d] 0…1 */ oeil?: [number, number];
	/** 0…1 : la braise des yeux devient gris cendre */ oeilEteint?: number;
	/** largeur de la pupille en fente 0…1 (0 = fil, 1 = large) */ pupille?: number;
	/** regard des yeux [x, y] −1…1 */ regard?: [number, number];
	/** 0…1 : fissures allumées (de 0 à 1 elles s'allument une à une, au hasard) */ braises?: number;
	/** 0…1 : les fissures s'éteignent en cascade, du cou vers la queue */ cascadeExtinction?: number;
	/** 0…1 : fumée des naseaux */ fumee?: number;
	/** épée du fermier plantée jusqu'à la garde dans l'écaille pâle */ epee?: boolean;
	/** 0…1 : jet de feu de la gueule (à ouvrir avec `gueule`) */ feu?: number;
	/** 0…1 : braises qui tombent de ses flancs */ cendres?: number;
	/** 0…1 : lueur de l'écaille pâle (1 par défaut) */ lueurEcaille?: number;
	/** 0…1 : anneau blanc de visée qui se resserre sur l'écaille pâle */ visee?: number;
	/** intensité de la lumière orangée sous le ventre (40 par défaut ; 0 = aucune). Elle est à ~8 du sol sous la poitrine. */ lumiere?: number;
	/** force du liseré orangé (0,42 par défaut) */ lisere?: number;
	/** échelle (1 = taille de référence) */ s?: number;
};
/** Longueur d'une foulée (avance de `p` par cycle de `marche`). */
export const FOULEE_BETE = 7;

// ================================================================ textures (écailles, fissures)
const S = 1024, NC = 12;
const wrap9 = (f: (dx: number, dy: number) => void) => {for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) f(dx, dy);};
type Jeux = {couleur: THREE.CanvasTexture; relief: THREE.CanvasTexture; fissures: THREE.CanvasTexture};
let JEUX: Jeux | null = null;
const texEcailles = (): Jeux => {
	if (JEUX) return JEUX;
	const mk = () => {const c = document.createElement("canvas"); c.width = S; c.height = S; return c;};
	const cC = mk(), cH = mk(), cF = mk();
	const g = cC.getContext("2d")!, h = cH.getContext("2d")!, f = cF.getContext("2d")!;
	const r = alea(3131);
	g.fillStyle = "#0a0708"; g.fillRect(0, 0, S, S);
	h.fillStyle = "#202020"; h.fillRect(0, 0, S, S);
	f.fillStyle = "#000"; f.fillRect(0, 0, S, S);
	const W = S / NC, H = S / NC;
	// écailles en rangs décalés, de bas (queue) en haut (tête) : l'écaille antérieure recouvre la base de la suivante, la pointe vers la queue (bas)
	const forme = (c: CanvasRenderingContext2D, x: number, y: number, w: number, hh: number) => {
		c.beginPath(); c.moveTo(x - w * 0.5, y - hh * 0.35);
		c.quadraticCurveTo(x - w * 0.52, y + hh * 0.35, x - w * 0.2, y + hh * 0.62); c.lineTo(x, y + hh * 0.82); c.lineTo(x + w * 0.2, y + hh * 0.62);
		c.quadraticCurveTo(x + w * 0.52, y + hh * 0.35, x + w * 0.5, y - hh * 0.35);
		c.lineTo(x + w * 0.3, y - hh * 0.75); c.lineTo(x - w * 0.3, y - hh * 0.75); c.closePath();
	};
	const bords: {x: number; y: number; w: number; hh: number}[] = [];
	for (let row = NC; row >= 0; row--) {
		for (let col = 0; col <= NC; col++) {
			const x = (col + (row % 2) * 0.5) * W + (r() - 0.5) * 4, y = row * H + (r() - 0.5) * 4, w = W * 1.08, hh = H * 1.18;
			const v = r(), teinte = v < 0.33 ? [28, 24, 30] : v < 0.66 ? [34, 28, 30] : [24, 22, 28];
			wrap9((dx, dy) => {
				const gx = x + dx, gy = y + dy;
				if (gx < -W * 2 || gx > S + W * 2 || gy < -H * 2 || gy > S + H * 2) return;
				const gr = g.createLinearGradient(gx, gy - hh * 0.6, gx, gy + hh * 0.8);
				gr.addColorStop(0, `rgb(${teinte[0] * 0.55},${teinte[1] * 0.55},${teinte[2] * 0.55})`);
				gr.addColorStop(0.55, `rgb(${teinte[0]},${teinte[1]},${teinte[2]})`);
				gr.addColorStop(1, `rgb(${teinte[0] * 1.9},${teinte[1] * 1.8},${teinte[2] * 1.9})`);
				forme(g, gx, gy, w, hh); g.fillStyle = gr; g.fill();
				g.strokeStyle = "rgba(4,2,3,0.95)"; g.lineWidth = 3; g.stroke();
				// arête centrale (carène) et bord libre clair
				g.strokeStyle = `rgba(110,96,104,0.35)`; g.lineWidth = 2;
				g.beginPath(); g.moveTo(gx, gy - hh * 0.2); g.lineTo(gx, gy + hh * 0.7); g.stroke();
				g.strokeStyle = "rgba(120,104,110,0.5)"; g.lineWidth = 2.5;
				g.beginPath(); g.moveTo(gx - w * 0.44, gy + hh * 0.3); g.quadraticCurveTo(gx - w * 0.4, gy + hh * 0.55, gx - w * 0.18, gy + hh * 0.66); g.lineTo(gx, gy + hh * 0.8); g.stroke();
				const hg = h.createLinearGradient(gx, gy - hh * 0.6, gx, gy + hh * 0.8);
				hg.addColorStop(0, "#303030"); hg.addColorStop(0.7, "#c0c0c0"); hg.addColorStop(1, "#e8e8e8");
				forme(h, gx, gy, w, hh); h.fillStyle = hg; h.fill(); h.strokeStyle = "#101010"; h.lineWidth = 4; h.stroke();
				h.strokeStyle = "#ffffff"; h.lineWidth = 3; h.beginPath(); h.moveTo(gx, gy - hh * 0.2); h.lineTo(gx, gy + hh * 0.7); h.stroke();
			});
			bords.push({x, y, w, hh});
		}
	}
	// fissures de braise : R = lueur, G = R × seuil d'allumage (0…1, propre à chaque fissure) ; dessin en « lighten » (max par canal)
	f.globalCompositeOperation = "lighten";
	const trait = (pts: [number, number][], seuil: number, large: number) => {
		const coul = (a: number) => `rgba(255,${Math.round(255 * seuil)},0,${a})`;
		wrap9((dx, dy) => {
			const P = pts.map(([x, y]) => [x + dx, y + dy] as [number, number]);
			if (P.every(([x, y]) => x < -60 || x > S + 60 || y < -60 || y > S + 60)) return;
			const chemin = (c: CanvasRenderingContext2D) => {c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));};
			for (const [lw, a] of [[large * 4.6, 0.1], [large * 2.4, 0.3], [large * 1.2, 0.8], [large * 0.55, 1]] as [number, number][]) {
				f.strokeStyle = coul(a); f.lineWidth = lw; f.lineCap = "round"; f.lineJoin = "round"; chemin(f); f.stroke();
			}
			// trait carbonisé dans la couleur (lisible quand la braise est éteinte)
			g.strokeStyle = "rgba(70,18,8,0.9)"; g.lineWidth = large * 1.3; g.lineCap = "round"; g.lineJoin = "round"; chemin(g); g.stroke();
			h.strokeStyle = "#000000"; h.lineWidth = large * 1.6; chemin(h); h.stroke();
		});
	};
	// a) bords libres d'écailles qui rougeoient
	for (const b of bords) if (r() < 0.12) {
		const s0 = r();
		trait([[b.x - b.w * 0.46, b.y + b.hh * 0.28], [b.x - b.w * 0.36, b.y + b.hh * 0.56], [b.x, b.y + b.hh * 0.82], [b.x + b.w * 0.36, b.y + b.hh * 0.56], [b.x + b.w * 0.46, b.y + b.hh * 0.28]], s0, 2.4);
	}
	// b) fissures en zigzag qui traversent plusieurs écailles (réseau)
	for (let i = 0; i < 24; i++) {
		let x = r() * S, y = r() * S, a = r() * Math.PI * 2;
		const pts: [number, number][] = [[x, y]], n = 4 + Math.floor(r() * 7);
		for (let k = 0; k < n; k++) {a += (r() - 0.5) * 1.6; const l = 14 + r() * 38; x += Math.cos(a) * l; y += Math.sin(a) * l; pts.push([x, y]);}
		trait(pts, r(), 1.1 + r() * 1.3);
		if (r() < 0.5) {const k = 1 + Math.floor(r() * (pts.length - 2)); let [bx, by] = pts[k]; let b2 = a + (r() < 0.5 ? 1 : -1) * 1.2; const br: [number, number][] = [[bx, by]]; for (let j = 0; j < 3; j++) {b2 += (r() - 0.5) * 1.2; bx += Math.cos(b2) * 20; by += Math.sin(b2) * 20; br.push([bx, by]);} trait(br, r(), 1.2);}
	}
	const tx = (c: HTMLCanvasElement, couleur: boolean) => {const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (couleur) t.colorSpace = THREE.SRGBColorSpace; return t;};
	JEUX = {couleur: tx(cC, true), relief: tx(normale(cH, 2.4), false), fissures: tx(cF, false)};
	return JEUX;
};

// ================================================================ matière de la Bête (écailles + fissures + liseré + ventre)
type UniBete = {uT: {value: number}; uBraises: {value: number}; uCasc: {value: number}; uEmi: {value: number}; uRim: {value: number}; uRimC: {value: THREE.Color}; uCrk: {value: THREE.Texture}; uFiss: {value: number}};
/** `fissures` = la matière porte les braises (sinon : seulement liseré). `teinte` = couleur de base sans texture (cornes, griffes). */
const matBete = (o: {fissures?: boolean; teinte?: string; rug?: number; ventre?: boolean} = {}) => {
	const J = texEcailles();
	const U: UniBete = {uT: {value: 0}, uBraises: {value: 1}, uCasc: {value: 0}, uEmi: {value: 1.9}, uRim: {value: 0.42}, uRimC: {value: new THREE.Color("#ff5a1e")}, uCrk: {value: J.fissures}, uFiss: {value: o.fissures ? 1 : 0}};
	const m = new THREE.MeshStandardMaterial({
		color: o.teinte ?? "#4a4549", map: o.teinte ? null : J.couleur, normalMap: o.teinte ? null : J.relief, roughness: o.rug ?? 0.58, metalness: 0.06,
		flatShading: true, side: THREE.DoubleSide,
	});
	if (!o.teinte) m.normalScale.set(0.9, 0.9);
	m.onBeforeCompile = (s) => {
		Object.assign(s.uniforms, U);
		s.vertexShader = "attribute float aS; attribute float aV; varying float vSB; varying float vVB; varying vec2 vUvB;\n" +
			s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvSB = aS; vVB = aV; vUvB = uv;");
		s.fragmentShader = "uniform float uT, uBraises, uCasc, uEmi, uRim, uFiss; uniform vec3 uRimC; uniform sampler2D uCrk; varying float vSB; varying float vVB; varying vec2 vUvB;\n" +
			s.fragmentShader
				.replace("#include <map_fragment>", `#include <map_fragment>
	float bel = smoothstep(0.25, 0.75, vVB) * uFiss;
	float plq = smoothstep(0.30, 0.42, abs(fract(vUvB.y * 1.5) - 0.5));
	diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.055, 0.042, 0.038) * (1.0 - 0.55 * plq), bel * 0.8);
	vec4 crk = texture2D(uCrk, vUvB) * uFiss;
	float thr = clamp(crk.g / max(crk.r, 0.02), 0.0, 1.0);
	float ext = smoothstep(vSB - 0.05, vSB + 0.03, uCasc * 1.12 - 0.06);
	diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.16, 0.15, 0.145), crk.r * ext * 0.7);`)
				.replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
	float on = smoothstep(thr - 0.12, thr + 0.02, uBraises * 1.12 - 0.02);
	float run = 0.68 + 0.32 * sin(vSB * 46.0 - uT * 4.6 + thr * 9.0) * sin(uT * 1.3 + thr * 17.0 + 1.0);
	float gl = crk.r * on * (1.0 - ext) * run * (1.0 - bel * 0.6);
	totalEmissiveRadiance += mix(vec3(1.0, 0.13, 0.02), vec3(1.0, 0.6, 0.14), crk.r * crk.r) * gl * uEmi;
	float fr = pow(1.0 - clamp(abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0), 3.0);
	totalEmissiveRadiance += uRimC * fr * uRim;`);
	};
	m.userData.U = U;
	return m;
};
const reglerMat = (m: THREE.Material, t: number, braises: number, casc: number, rim: number) => {
	const U = m.userData.U as UniBete; U.uT.value = t; U.uBraises.value = braises; U.uCasc.value = casc; U.uRim.value = rim;
};

// ================================================================ tubes à facettes
type Sec = {c: THREE.Vector3; N: THREE.Vector3; B: THREE.Vector3; rx: number; yu: number; yd: number; s: number};
const PROF_CORPS: [number, number][] = [[0, 1], [0.58, 0.82], [0.96, 0.32], [1, -0.22], [0.72, -0.8], [0.24, -1], [-0.24, -1], [-0.72, -0.8], [-1, -0.22], [-0.96, 0.32], [-0.58, 0.82]];
const PROF_PATTE: [number, number][] = [[0, 1], [0.8, 0.6], [1, -0.1], [0.6, -0.85], [-0.2, -1], [-0.85, -0.55], [-1, 0.15], [-0.6, 0.85]];
const PROF_TETE: [number, number][] = [[0, 1], [0.66, 0.78], [1, 0.12], [0.86, -0.62], [0.36, -1], [-0.36, -1], [-0.86, -0.62], [-1, 0.12], [-0.66, 0.78]];
const PROF_CORNE: [number, number][] = [[0, 1], [0.87, 0.5], [0.87, -0.5], [0, -1], [-0.87, -0.5], [-0.87, 0.5]];
const TUILE = 22;
/** Tube à topologie fixe : `m` anneaux de `prof.length` points (+1 pour la couture), bouchon optionnel au bout. Positions recalculées par `maj`. */
class Tube {
	geo = new THREE.BufferGeometry(); n: number; m: number; prof: [number, number][]; ventre: boolean; bout: boolean; debut: boolean;
	constructor(prof: [number, number][], m: number, o: {ventre?: boolean; bout?: boolean; debut?: boolean} = {}) {
		this.prof = prof; this.n = prof.length; this.m = m; this.ventre = !!o.ventre; this.bout = !!o.bout; this.debut = !!o.debut;
		const nv = m * (this.n + 1) + (this.bout ? 1 : 0) + (this.debut ? 1 : 0), idx: number[] = [];
		for (let i = 0; i < m - 1; i++) for (let j = 0; j < this.n; j++) {
			const a = i * (this.n + 1) + j, b = a + 1, c = a + this.n + 1, d = c + 1;
			idx.push(a, c, b, b, c, d);
		}
		if (this.bout) {const ce = m * (this.n + 1), o0 = (m - 1) * (this.n + 1); for (let j = 0; j < this.n; j++) idx.push(o0 + j, ce, o0 + j + 1);}
		if (this.debut) {const ce = nv - 1; for (let j = 0; j < this.n; j++) idx.push(j + 1, ce, j);}
		this.geo.setIndex(idx);
		for (const [nom, k] of [["position", 3], ["normal", 3], ["uv", 2], ["aS", 1], ["aV", 1]] as [string, number][]) {
			const at = new THREE.BufferAttribute(new Float32Array(nv * k), k); at.setUsage(THREE.DynamicDrawUsage); this.geo.setAttribute(nom, at);
		}
		const V2 = this.geo.getAttribute("aV") as THREE.BufferAttribute;
		for (let i = 0; i < m; i++) for (let j = 0; j <= this.n; j++) {const py = prof[j % this.n][1]; V2.setX(i * (this.n + 1) + j, this.ventre ? cl(-py * 1.15 - 0.1) : 0);}
	}
	maj(secs: Sec[], bout?: THREE.Vector3, debut?: THREE.Vector3) {
		const P = this.geo.getAttribute("position") as THREE.BufferAttribute, U = this.geo.getAttribute("uv") as THREE.BufferAttribute, A = this.geo.getAttribute("aS") as THREE.BufferAttribute;
		let v = 0; const q = V();
		for (let i = 0; i < this.m; i++) {
			const s = secs[i]; if (i) v += s.c.distanceTo(secs[i - 1].c) / TUILE;
			let u = 0, px = 0, py = 0;
			for (let j = 0; j <= this.n; j++) {
				const [a, b] = this.prof[j % this.n], x = a * s.rx, y = b > 0 ? b * s.yu : b * s.yd;
				if (j) u += Math.hypot(x - px, y - py) / TUILE;
				px = x; py = y;
				q.copy(s.c).addScaledVector(s.B, x).addScaledVector(s.N, y);
				const k = i * (this.n + 1) + j;
				P.setXYZ(k, q.x, q.y, q.z); U.setXY(k, u, v); A.setX(k, s.s);
			}
		}
		if (this.bout && bout) {const k = this.m * (this.n + 1); P.setXYZ(k, bout.x, bout.y, bout.z); U.setXY(k, 0.1, v + 0.05); A.setX(k, secs[this.m - 1].s);}
		if (this.debut) {const k = this.m * (this.n + 1) + (this.bout ? 1 : 0), d = debut ?? secs[0].c; P.setXYZ(k, d.x, d.y, d.z); U.setXY(k, 0.1, 0); A.setX(k, secs[0].s);}
		P.needsUpdate = true; U.needsUpdate = true; A.needsUpdate = true;
		this.geo.computeVertexNormals();
		this.geo.computeBoundingSphere();
	}
}
/** Repères transportés le long d'une polyligne (sans torsion), `haut` = normale de départ souhaitée. */
const reperes = (c: THREE.Vector3[], haut: THREE.Vector3) => {
	const T = c.map((_, i) => V().subVectors(c[Math.min(i + 1, c.length - 1)], c[Math.max(i - 1, 0)]).normalize());
	const N: THREE.Vector3[] = [], B: THREE.Vector3[] = [];
	let n = haut.clone().addScaledVector(T[0], -haut.dot(T[0])).normalize();
	if (n.lengthSq() < 1e-6) n = V(0, 0, -1);
	for (let i = 0; i < c.length; i++) {
		if (i) {const ax = V().crossVectors(T[i - 1], T[i]), l = ax.length(); if (l > 1e-6) n.applyAxisAngle(ax.divideScalar(l), Math.asin(cl(l, -1, 1)));}
		n.addScaledVector(T[i], -n.dot(T[i])).normalize();
		N.push(n.clone()); B.push(V().crossVectors(n, T[i]).normalize());
	}
	return {T, N, B};
};

// ================================================================ pose
type Ctl = {p: V3; r: [number, number, number]};
// colonne debout, de la pointe de la queue à la base du crâne (repère de la Bête : sol y = 0, regarde +z) ; r = [demi-largeur, haut, bas]
const COL_DEBOUT: Ctl[] = [
	{p: [0, 3.0, -33], r: [0.16, 0.16, 0.16]}, {p: [0, 4.6, -28.5], r: [0.9, 0.85, 0.85]}, {p: [0, 7.0, -23], r: [1.7, 1.65, 1.65]},
	{p: [0, 10.0, -17.5], r: [2.6, 2.55, 2.55]}, {p: [0, 12.8, -12.5], r: [3.5, 3.4, 3.5]}, {p: [0, 14.6, -7.5], r: [4.6, 4.4, 4.8]},
	{p: [0, 15.2, -0.5], r: [5.4, 4.8, 6.0]}, {p: [0, 15.6, 6.0], r: [6.0, 5.6, 6.5]}, {p: [0, 17.8, 10.8], r: [4.9, 4.7, 5.1]},
	{p: [0, 21.2, 13.8], r: [3.7, 3.5, 3.8]}, {p: [0, 24.6, 16.0], r: [3.0, 2.9, 3.2]}, {p: [0, 26.8, 17.4], r: [2.7, 2.6, 2.9]},
];
// couchée sur le ventre (effondre = 1), tête posée au sol tournée vers sa gauche, queue enroulée sur sa droite
const COL_COUCHE: V3[] = [[-3.2, 1.3, -31], [-2.6, 1.6, -26.5], [-1.4, 2.1, -21.6], [-0.7, 3.0, -16.5], [-0.3, 3.9, -11.8], [0, 4.7, -7], [0.2, 5.2, -0.5], [0.4, 5.6, 6], [1.0, 5.2, 10.8], [1.7, 4.2, 14.6], [2.2, 3.6, 18.0], [2.4, 3.5, 20.6]];
const IDX = {H: 5, S: 7, N0: 8, Hb: 11};
const SUB = 5;
type Patte = {pts: THREE.Vector3[]; rad: number[]; pied: THREE.Vector3; lacetPied: number; tangagePied: number; agrippe: THREE.Vector3; dehors: THREE.Vector3; cote: number; avant: boolean};
export type PoseBete = {
	M: THREE.Matrix4; secs: Sec[]; tete: THREE.Matrix4; machoire: number; pattes: Record<PatteNom, Patte>;
	ecaille: {p: THREE.Vector3; n: THREE.Vector3; t: THREE.Vector3};
	effondre: number; roulis: number;
};
const SPEC_PATTES: Record<PatteNom, {cote: number; avant: boolean; phase: number}> = {avG: {cote: 1, avant: true, phase: 0}, arD: {cote: -1, avant: false, phase: 0.08}, avD: {cote: -1, avant: true, phase: 0.5}, arG: {cote: 1, avant: false, phase: 0.58}};
/** IK à deux os : coude/genou entre `a` et `d`, plié vers `pole`. */
const ik = (a: THREE.Vector3, d: THREE.Vector3, l1: number, l2: number, pole: THREE.Vector3) => {
	const ad = V().subVectors(d, a), dist = cl(ad.length(), Math.abs(l1 - l2) + 0.05, l1 + l2 - 0.05), dir = ad.normalize();
	const along = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist), h = Math.sqrt(Math.max(0, l1 * l1 - along * along));
	const pd = pole.clone().addScaledVector(dir, -pole.dot(dir)).normalize();
	return {genou: a.clone().addScaledVector(dir, along).addScaledVector(pd, h), fin: a.clone().addScaledVector(dir, dist)};
};
export const poseBete = (P: BeteProps): PoseBete => {
	const t = P.t, e = cl(P.effondre ?? 0), sc = P.s ?? 1;
	const kF = lis(e / 0.5), kH = lis((e - 0.22) / 0.5), kT = lis((e - 0.32) / 0.42);
	const rebond = e > 0.74 ? Math.sin((e - 0.74) / 0.26 * Math.PI * 2.2) * Math.exp(-(e - 0.74) * 9) * 1.4 : 0;
	const marche = P.marche, ph = marche ?? 0, vivant = 1 - kT;
	// ---- colonne : debout (+ respiration, marche, cou, queue) puis effondrement
	const bob = marche !== undefined ? -0.45 + 0.45 * Math.cos(ph * Math.PI * 4) : 0;
	const tang = rad((P.tete?.[1] ?? 0)), lac = rad(P.tete?.[0] ?? 0);
	const queue0 = rad((P.queue ?? 0) + 9 * Math.sin(t * 0.8) * vivant + (marche !== undefined ? 6 * Math.sin(ph * Math.PI * 2) : 0));
	const queue = queue0;
	const souffle = Math.sin(t * 1.25);
	const base: V3[] = COL_DEBOUT.map((c, i) => {
		let [x, y, z] = c.p;
		if (i >= 3 && i <= 8) {y += bob + souffle * 0.18 * (i >= 5 && i <= 7 ? 1 : 0.5); x += marche !== undefined ? 0.35 * Math.sin(ph * Math.PI * 2) : 0;}
		if (i <= 4) { // queue : balayage autour de la hanche, plus fort vers le bout
			const w = Math.pow((5 - i) / 5, 1.3), H = COL_DEBOUT[IDX.H].p, a = queue * w, dx = x - H[0], dz = z - H[2];
			x = H[0] + dx * Math.cos(a) + dz * Math.sin(a); z = H[2] - dx * Math.sin(a) + dz * Math.cos(a);
			y += Math.sin(t * 1.1 - i * 0.7) * 0.35 * (5 - i) * vivant;
		}
		if (i >= 9) { // cou : rotation autour de la base du cou, de plus en plus forte vers la tête
			const w = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0.38, 0.72, 1][i], N0 = COL_DEBOUT[IDX.N0].p;
			const v = V(x - N0[0], y - N0[1], z - N0[2]);
			v.applyAxisAngle(V(1, 0, 0), -tang * w * (tang > 0 ? 0.28 : 0.6)).applyAxisAngle(V(0, 1, 0), lac * w * 0.75);
			x = N0[0] + v.x; y = N0[1] + v.y + bob; z = N0[2] + v.z;
			y += Math.sin(t * 0.9) * 0.25 * vivant;
		}
		return [x, y, z];
	});
	const pts = base.map((b, i) => {
		const k = i >= IDX.N0 + 1 ? Math.max(kF * 0.55, kT) : i >= IDX.H + 1 ? kF : kH;
		const q = vl(b, COL_COUCHE[i], k);
		if (i >= IDX.N0 + 1) q[1] += rebond * (i - IDX.N0) / 3;
		return V(...q);
	});
	// échantillonnage (Catmull-Rom centripète), SUB anneaux par segment
	const courbe = new THREE.CatmullRomCurve3(pts, false, "centripetal");
	const nA = (pts.length - 1) * SUB + 1, cs: THREE.Vector3[] = [], rs: [number, number, number][] = [];
	for (let i = 0; i < nA; i++) {
		const u = i / (nA - 1), seg = Math.min(pts.length - 2, Math.floor(u * (pts.length - 1))), f = u * (pts.length - 1) - seg;
		cs.push(courbe.getPoint(u));
		const a = COL_DEBOUT[seg].r, b = COL_DEBOUT[seg + 1].r, ff = lis(f) * 0.5 + f * 0.5;
		const resp = (seg >= 5 && seg <= 7) ? 1 + souffle * 0.025 : 1;
		rs.push([mix(a[0], b[0], ff) * resp, mix(a[1], b[1], ff) * resp, mix(a[2], b[2], ff) * resp]);
	}
	const {N, B} = reperes(cs, V(0, 1, 0));
	// roulis du tronc à l'effondrement (sur son flanc droit : la gauche monte)
	const roulis = rad(-17) * kH;
	const secs: Sec[] = cs.map((c, i) => {
		const segf = i / SUB, wR = segf < 3 ? lis(segf / 3) * 0.5 : 1, T = V().crossVectors(B[i], N[i]);
		const rl = roulis * wR + rad(-58) * kT * lis((segf - 8) / 3);
		const n = N[i].clone().applyAxisAngle(T, rl), bb = B[i].clone().applyAxisAngle(T, rl);
		// s : 0 à la base du crâne, 1 au bout de la queue (cascade d'extinction)
		return {c, N: n, B: bb, rx: rs[i][0], yu: rs[i][1], yd: rs[i][2] * (1 - 0.12 * (segf >= 5 && segf <= 8 ? kH : 0)), s: 1 - i / (nA - 1)};
	});
	// ---- tête : à la base du crâne, cap donné par le cou (+ reste des angles), roulis à l'effondrement
	const last = secs[nA - 1], prev = secs[nA - 2];
	const dirCou = V().subVectors(last.c, prev.c).normalize();
	const fDebout = V(0, 0, 1).applyAxisAngle(V(1, 0, 0), -(rad(-14) + tang)).applyAxisAngle(V(0, 1, 0), lac);
	const fCouche = V(0, 0, 1).applyAxisAngle(V(1, 0, 0), rad(6)).applyAxisAngle(V(0, 1, 0), rad(-12));
	const fwd = fDebout.clone().lerp(fCouche, Math.max(kF * 0.5, kT)).normalize();
	void dirCou;
	const rollT = rad(-42) * kT;
	const up0 = V(0, 1, 0).addScaledVector(fwd, -fwd.y).normalize().applyAxisAngle(fwd, rollT);
	const side = V().crossVectors(up0, fwd).normalize();
	const tete = new THREE.Matrix4().makeBasis(side, V().crossVectors(fwd, side).normalize(), fwd).scale(V(TETE_S, TETE_S, TETE_S)).setPosition(last.c);
	const parle = cl(P.parle ?? 0);
	const machoire = rad(-40) * cl((P.gueule ?? 0) + parle * 0.55) * (1 - kT * 0.8) + rad(-3) * kT;
	// ---- pattes
	const pattes = {} as Record<PatteNom, Patte>;
	const iS = IDX.S * SUB, iH = IDX.H * SUB;
	for (const nom of Object.keys(SPEC_PATTES) as PatteNom[]) {
		const sp = SPEC_PATTES[nom], sec = secs[sp.avant ? iS : iH], c = sp.cote;
		const attache = sec.c.clone().addScaledVector(sec.B, c * (sp.avant ? 3.5 : 3.1)).addScaledVector(sec.N, sp.avant ? -2.4 : -1.4);
		const dedans = sec.c.clone().addScaledVector(sec.B, c * 1.2).addScaledVector(sec.N, sp.avant ? 0.6 : 1.0);
		// cible du pied : debout / marche / patte levée, puis couchée
		let fx = c * 4.1, fy = 0, fz = sp.avant ? 9.0 : -8.6;
		if (marche !== undefined) {
			const q = frac(ph + sp.phase), L = FOULEE_BETE;
			if (q < 0.62) fz += L / 2 - L * (q / 0.62); else {const u = (q - 0.62) / 0.38; fz += -L / 2 + L * lis(u); fy += 3.0 * Math.sin(Math.PI * u);}
		}
		let leve = P.patte?.lequel === nom ? cl(P.patte.leve) : 0;
		leve *= 1 - kF;
		fy += 7.5 * lis(leve); fz += 3.0 * lis(leve); fx += c * 0.8 * lis(leve);
		const kk = sp.avant ? kF : kH;
		const pied = V(...vl([fx, fy, fz], sp.avant ? [c * 6.8, 0.7, 19.5] : [c * 5.8, 0.7, -3.4], kk));
		let tangP = rad(-55) * lis(leve), lacP = rad(c * 18 * kk);
		void tangP;
		let fin: THREE.Vector3, genou: THREE.Vector3, rr: number[];
		if (sp.avant) {
			const poignet = pied.clone().add(V(0, mix(1.7, 1.0, kk), mix(-0.3, -1.6, kk))).add(V(0, 0.9 * lis(leve), -1.0 * lis(leve)));
			const pole = V(c * 0.25, 0, -1).lerp(V(c * 1, 0.6, 0), kk);
			({genou, fin} = ik(attache, poignet, 6.8, 6.6, pole));
			rr = [4.0, 3.8, 2.7, 1.95, 1.6];
		} else {
			const jarret = pied.clone().add(V(0, mix(3.7, 1.1, kk), mix(-1.9, -3.2, kk)));
			const pole = V(c * 0.2, 0, 1).lerp(V(c * 1, 0.9, 0.5), kk);
			({genou, fin} = ik(attache, jarret, 6.4, 6.0, pole));
			rr = [4.3, 4.0, 2.6, 1.75, 1.5];
		}
		const pp = [dedans, attache, genou, fin, pied.clone().add(V(0, 0.75, 0))];
		const dehors = V(-c, 0, 0.45).normalize(), ag = genou.clone().lerp(fin, 0.86).addScaledVector(dehors, rr[3] + 0.25);
		tangP = rad(-55) * lis(leve);
		pattes[nom] = {pts: pp, rad: rr, pied, lacetPied: lacP, tangagePied: tangP, agrippe: ag, dehors, cote: c, avant: sp.avant};
	}
	// ---- écaille pâle : sous la gorge, juste avant la base du crâne
	const iE = nA - 1 - Math.round(SUB * 0.55), se = secs[iE];
	const nE = se.N.clone().multiplyScalar(-1), tE = V().crossVectors(se.B, se.N).normalize();
	const ecaille = {p: se.c.clone().addScaledVector(se.N, -se.yd * 0.93), n: nE, t: tE};
	const M = new THREE.Matrix4().compose(V(...(P.p ?? [0, 0, 0])), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), rad(P.lacet ?? 0)), V(sc, sc, sc));
	return {M, secs, tete, machoire, pattes, ecaille, effondre: e, roulis};
};

// ================================================================ tête (géométrie fixe, repère de la tête : origine = base du crâne, +z = museau, +y = dessus)
// sections du crâne : [z, demi-largeur, haut, bas] (bas = ligne de la gueule)
const CRANE: [number, number, number, number][] = [[-1.4, 2.2, 2.3, 1.5], [0.6, 3.0, 3.0, 1.4], [2.6, 3.05, 2.85, 1.3], [4.6, 2.45, 2.15, 1.12], [6.6, 2.0, 1.7, 1.02], [8.4, 1.7, 1.45, 0.96], [9.7, 1.3, 1.1, 0.92], [10.3, 0.75, 0.7, 0.9]];
// mâchoire : [z, demi-largeur, haut, bas] en coordonnées de la tête (gueule fermée)
const MACH: [number, number, number, number][] = [[-0.2, 2.5, -1.25, -2.9], [2.5, 2.55, -1.2, -2.75], [5.0, 2.05, -1.05, -2.25], [7.5, 1.65, -0.94, -1.9], [9.3, 1.25, -0.88, -1.6], [10.0, 0.65, -0.9, -1.3]];
/** échelle de la tête (crâne, cornes, yeux) */
const TETE_S = 1.25;
export const CHARNIERE: V3 = [0, -1.25, 0.3];
const OEIL: {p: V3; n: V3} = {p: [2.66, 0.98, 3.25], n: [1, 0.42, 0.42]};
const lerpProfil = (tab: [number, number, number, number][], z: number) => {
	for (let i = 0; i < tab.length - 1; i++) if (z <= tab[i + 1][0] || i === tab.length - 2) {const k = cl((z - tab[i][0]) / (tab[i + 1][0] - tab[i][0])); return tab[i].map((v, j) => mix(v, tab[i + 1][j], k));}
	return tab[0];
};
const tubeFixe = (prof: [number, number][], tab: [number, number, number, number][], centre: (r: number[]) => [number, number], ventre = false) => {
	const tu = new Tube(prof, tab.length, {bout: true, ventre, debut: true});
	const secs: Sec[] = tab.map((r) => {const [cy, hh] = centre(r); return {c: V(0, cy, r[0]), N: V(0, 1, 0), B: V(1, 0, 0), rx: r[1], yu: hh, yd: hh, s: 0};});
	const L = tab[tab.length - 1];
	tu.maj(secs, V(0, centre(L)[0], L[0] + 0.35), V(0, centre(tab[0])[0], tab[0][0] - 0.25));
	return tu.geo;
};
const geoCrane = () => {
	const tu = new Tube(PROF_TETE, CRANE.length, {bout: true, debut: true});
	const secs: Sec[] = CRANE.map(([z, rx, hu, hd]) => ({c: V(0, 0, z), N: V(0, 1, 0), B: V(1, 0, 0), rx, yu: hu, yd: hd, s: 0}));
	tu.maj(secs, V(0, 0.05, 10.6), V(0, 0.2, -1.9));
	// bouchon arrière : la base du crâne est dans le cou
	return tu.geo;
};
const geoMach = () => tubeFixe(PROF_TETE, MACH, (r) => [(r[2] + r[3]) / 2, (r[2] - r[3]) / 2]);
/** Corne : tube à 6 pans le long d'une courbe, rayon qui s'effile. */
const geoCorne = (pts: V3[], r0: number) => {
	const c = new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), n = 10, cs = Array.from({length: n}, (_, i) => c.getPoint(i / (n - 1)));
	const {N, B} = reperes(cs, V(0, 0, 1));
	const tu = new Tube(PROF_CORNE, n, {bout: true});
	tu.maj(cs.map((p, i) => {const r = r0 * Math.pow(1 - i / (n - 1), 0.9) + 0.03; return {c: p, N: N[i], B: B[i], rx: r, yu: r, yd: r, s: 0};}), c.getPoint(1).clone().add(c.getTangentAt(1).multiplyScalar(0.25)));
	return tu.geo;
};
const geoDent = (h: number, r: number) => {const g = new THREE.ConeGeometry(r, h, 4, 1); g.rotateY(Math.PI / 4); return g;};
const geoPlaque = () => {
	// plaque dorsale en lame : pyramide à base allongée (le long de la colonne), sommet tiré vers l'arrière
	const g = new THREE.BufferGeometry(), p = [[0, 0, 0.5], [0.16, 0, 0], [0, 0, -0.5], [-0.16, 0, 0], [0, 1, -0.42]];
	const tri = [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4], [0, 3, 2], [0, 2, 1]];
	const pos: number[] = []; for (const t of tri) for (const i of t) pos.push(...p[i]);
	g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
	g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2));
	g.setAttribute("aS", new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3), 1));
	g.setAttribute("aV", new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3), 1));
	return g;
};
const geoGriffe = () => {
	const c = new THREE.CatmullRomCurve3([V(0, 0.2, 0), V(0, 0.2, 0.7), V(0, -0.15, 1.25), V(0, -0.7, 1.45)]), n = 6, cs = Array.from({length: n}, (_, i) => c.getPoint(i / (n - 1)));
	const {N, B} = reperes(cs, V(0, 1, 0)), tu = new Tube(PROF_CORNE, n, {bout: true});
	tu.maj(cs.map((p, i) => {const r = 0.36 * (1 - i / (n - 1)) + 0.03; return {c: p, N: N[i], B: B[i], rx: r * 0.85, yu: r, yd: r, s: 0};}), V(0, -0.9, 1.45));
	return tu.geo;
};

// ================================================================ œil de braise (shader, gros plan net à 6 unités)
const VS_OEIL = /* glsl */ `varying vec2 vUv; void main() {vUv = uv; vec3 p = position; p.z += 0.14 * (1.0 - p.x * p.x * 3.4) * (1.0 - p.y * p.y * 10.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);}`;
const FS_OEIL = /* glsl */ `
varying vec2 vUv; uniform float uOuv, uEteint, uPup, uT, uSens; uniform vec2 uRegard;
vec3 rampe(float r) {
	vec3 a = vec3(1.0, 0.965, 0.82), b = vec3(1.0, 0.82, 0.23), c = vec3(1.0, 0.45, 0.08), d = vec3(0.78, 0.14, 0.05), e = vec3(0.32, 0.04, 0.02);
	if (r < 0.2) return mix(a, b, r / 0.2);
	if (r < 0.55) return mix(b, c, (r - 0.2) / 0.35);
	if (r < 1.0) return mix(c, d, (r - 0.55) / 0.45);
	return mix(d, e, clamp((r - 1.0) / 0.3, 0.0, 1.0));
}
float h2(vec2 p) {return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);}
void main() {
	vec2 p = vUv * 2.0 - 1.0; p.x *= uSens;
	float hx = pow(max(1.0 - p.x * p.x, 0.0), 0.72) * (1.0 - 0.2 * p.x) * 0.98;
	float fw = fwidth(p.y) * 1.4 + 0.004;
	if (abs(p.y) > hx + 0.1) discard;
	float bord = smoothstep(hx - fw, hx + fw, abs(p.y));
	float ouv = clamp(uOuv, 0.0, 1.0);
	float haut = mix(-0.55 * hx, hx, ouv), bas = -hx * mix(0.45, 1.0, ouv);
	float dansOeil = (1.0 - smoothstep(haut - fw, haut + fw, p.y)) * smoothstep(bas - fw, bas + fw, p.y) * (1.0 - bord);
	// iris de braise
	vec2 c = uRegard * vec2(0.28, 0.22);
	vec2 q = (p - c) * vec2(1.0, 1.5);
	float r = length(q) / 0.98, ang = atan(q.y, q.x);
	vec3 col = rampe(r);
	float fib = 0.5 + 0.5 * sin(ang * 41.0 + sin(ang * 7.0 + r * 6.0) * 2.2) * sin(ang * 13.0 - r * 9.0);
	col *= 0.8 + 0.32 * fib * smoothstep(0.12, 0.45, r);
	col *= 1.0 - 0.55 * smoothstep(0.82, 1.08, r);
	col += vec3(1.0, 0.5, 0.1) * 0.08 * sin(uT * 3.1 + r * 8.0);
	// pupille en fente
	float wy = clamp(1.0 - pow(q.y / 1.32, 2.0), 0.0, 1.0);
	float w = mix(0.035, 0.26, clamp(uPup, 0.0, 1.0)) * sqrt(wy);
	float d = abs(q.x) - w;
	float pup = 1.0 - smoothstep(-fw * 1.5, fw * 1.5, d);
	col += vec3(1.0, 0.25, 0.04) * 0.55 * exp(-max(d, 0.0) * 22.0) * (1.0 - pup) * smoothstep(0.0, 0.3, wy);
	col = mix(col, vec3(0.1, 0.012, 0.01), pup);
	// ombre de la paupière supérieure
	col *= mix(0.42, 1.0, smoothstep(0.0, 0.42, haut - p.y));
	// reflets
	float sp1 = 1.0 - smoothstep(0.09, 0.12, length((p - c - vec2(-0.34, 0.3)) * vec2(1.0, 1.6)));
	float sp2 = 1.0 - smoothstep(0.035, 0.055, length((p - c - vec2(0.3, -0.24)) * vec2(1.0, 1.6)));
	// éteint : gris cendre, plus de reflet chaud
	vec3 cendre = mix(vec3(0.42, 0.40, 0.385), vec3(0.16, 0.15, 0.15), clamp(r, 0.0, 1.0)) * (0.85 + 0.15 * fib);
	cendre = mix(cendre, vec3(0.08, 0.075, 0.075), pup);
	float E = mix(1.55, 0.62, uEteint);
	col = mix(col, cendre, uEteint) * E;
	col = mix(col, vec3(1.0) * mix(2.2, 0.8, uEteint), max(sp1, sp2 * 0.8) * step(0.001, dansOeil));
	// paupières : peau écailleuse sombre, liseré de braise au bord
	vec2 e = vec2(p.x * 9.0, p.y * 7.0);
	float ec = smoothstep(0.32, 0.5, abs(fract(e.x + floor(e.y) * 0.5) - 0.5) + abs(fract(e.y) - 0.5) * 0.6);
	vec3 peau = vec3(0.17, 0.085, 0.06) * (0.75 + 0.6 * ec) + vec3(0.1, 0.05, 0.04) * smoothstep(0.0, 0.3, abs(p.y - haut));
	float liseHaut = exp(-abs(p.y - haut) * 40.0), liseBas = exp(-abs(p.y - bas) * 40.0);
	peau += vec3(1.0, 0.28, 0.05) * (liseHaut + 0.6 * liseBas) * 0.55 * (1.0 - uEteint) * step(0.02, ouv);
	vec3 res = mix(peau, col, dansOeil);
	res = mix(res, vec3(0.012, 0.006, 0.006), bord);
	gl_FragColor = vec4(res, 1.0);
}`;
const OeilBete: React.FC<{cote: 1 | -1; ouv: number; eteint: number; pup: number; t: number; regard: [number, number]}> = ({cote, ouv, eteint, pup, t, regard}) => {
	const mat = useMemo(() => new THREE.ShaderMaterial({vertexShader: VS_OEIL, fragmentShader: FS_OEIL, toneMapped: false, fog: false, side: THREE.DoubleSide,
		uniforms: {uOuv: {value: 1}, uEteint: {value: 0}, uPup: {value: 0.4}, uT: {value: 0}, uSens: {value: 1}, uRegard: {value: new THREE.Vector2()}}}), []);
	const geo = useMemo(() => new THREE.PlaneGeometry(1, 1, 24, 12), []);
	const {q, sens} = useMemo(() => {
		const n = V(OEIL.n[0] * cote, OEIL.n[1], OEIL.n[2]).normalize(), y = V(0, 1, 0).addScaledVector(n, -n.y).normalize(), x = V().crossVectors(y, n);
		const m = new THREE.Matrix4().makeBasis(x, y, n);
		return {q: new THREE.Quaternion().setFromRotationMatrix(m), sens: Math.sign(x.z) || 1};
	}, [cote]);
	mat.uniforms.uOuv.value = ouv; mat.uniforms.uEteint.value = eteint; mat.uniforms.uPup.value = pup; mat.uniforms.uT.value = t; mat.uniforms.uSens.value = sens;
	mat.uniforms.uRegard.value.set(regard[0] * cote * sens, regard[1]);
	return <mesh geometry={geo} material={mat} position={[OEIL.p[0] * cote, OEIL.p[1], OEIL.p[2]]} quaternion={q} scale={[2.0, 1.02, 1]} renderOrder={2} />;
};

// ================================================================ écaille pâle
const geoEcaille = () => {
	const s = new THREE.Shape();
	s.moveTo(0, -1.55); s.quadraticCurveTo(0.95, -1.0, 1.08, 0.15); s.quadraticCurveTo(1.0, 1.1, 0, 1.4);
	s.quadraticCurveTo(-1.0, 1.1, -1.08, 0.15); s.quadraticCurveTo(-0.95, -1.0, 0, -1.55);
	const g = new THREE.ExtrudeGeometry(s, {depth: 0.22, bevelEnabled: true, bevelThickness: 0.14, bevelSize: 0.16, bevelSegments: 1, curveSegments: 5});
	return g;
};
const texEcaillePale = () => {
	const c = document.createElement("canvas"); c.width = 256; c.height = 256; const g = c.getContext("2d")!;
	const d = g.createRadialGradient(128, 150, 10, 128, 128, 150); d.addColorStop(0, "#fff8e2"); d.addColorStop(0.6, "#f0dfb0"); d.addColorStop(1, "#c8a868");
	g.fillStyle = d; g.fillRect(0, 0, 256, 256);
	g.strokeStyle = "rgba(170,130,70,0.55)"; g.lineWidth = 3;
	for (const k of [0.35, 0.6, 0.85]) {g.beginPath(); g.ellipse(128, 150, 95 * k, 110 * k, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();}
	g.beginPath(); g.moveTo(128, 30); g.lineTo(128, 220); g.stroke();
	const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
// repère de l'écaille : origine au centre de sa face externe, +z = normale vers l'extérieur, +y = vers la tête
const repereEcaille = (E: PoseBete["ecaille"]) => {
	const z = E.n.clone().normalize(), y = E.t.clone().addScaledVector(z, -E.t.dot(z)).normalize(), x = V().crossVectors(y, z);
	return new THREE.Matrix4().makeBasis(x, y, z).setPosition(E.p);
};

// ================================================================ composant
/** @brief La Bête des cendres (voir `BeteProps`). À poser dans le repère du lieu (ex. groupe à `VILLAGE_FEU.O`). */
export const BeteCendres: React.FC<BeteProps> = (props) => {
	const P = poseBete(props);
	const t = props.t, braises = cl(props.braises ?? 1), casc = cl(props.cascadeExtinction ?? 0), rim = props.lisere ?? 0.42;
	const R = useMemo(() => {
		const corps = new Tube(PROF_CORPS, (COL_DEBOUT.length - 1) * SUB + 1, {ventre: true});
		const pattes = Object.fromEntries((Object.keys(SPEC_PATTES) as PatteNom[]).map((n) => [n, new Tube(PROF_PATTE, 9)])) as Record<PatteNom, Tube>;
		const mB = matBete({teinte: "#2a2124", rug: 0.55}), mE = matBete({fissures: true}), mT = matBete({fissures: true}), mC = matBete({teinte: "#1a1416", rug: 0.45}), mG = matBete({teinte: "#2c2622", rug: 0.4});
		const mD = new THREE.MeshStandardMaterial({color: "#f2ead6", roughness: 0.32, flatShading: true, emissive: "#3a2a1a", emissiveIntensity: 0.3});
		const mBouche = new THREE.MeshStandardMaterial({color: "#2a0604", roughness: 0.7, emissive: "#ff3a0c", emissiveIntensity: 0.8, side: THREE.DoubleSide});
		const mGorge = new THREE.MeshBasicMaterial({color: new THREE.Color("#ff7a1a").multiplyScalar(1.6), toneMapped: false, side: THREE.DoubleSide});
		const mPale = new THREE.MeshStandardMaterial({map: texEcaillePale(), color: "#ffffff", roughness: 0.32, metalness: 0.15, emissive: "#ffdc98", emissiveIntensity: 0.5, flatShading: true});
		const mNaseau = new THREE.MeshBasicMaterial({color: new THREE.Color("#ff6a1a").multiplyScalar(1.3), toneMapped: false});
		const crane = geoCrane(), mach = geoMach();
		const cornes = [1, -1].map((c) => geoCorne([[c * 1.45, 2.5, 0.5], [c * 1.9, 4.2, -0.5], [c * 2.55, 5.9, -2.1], [c * 2.85, 7.2, -4.1], [c * 2.55, 7.9, -6.3]], 1.0));
		const cornes2 = [1, -1].map((c) => geoCorne([[c * 2.45, 0.5, -0.2], [c * 3.2, 0.7, -1.8], [c * 3.9, 1.3, -3.3], [c * 4.2, 2.2, -4.4]], 0.48));
		const cornes3 = [1, -1].map((c) => geoCorne([[c * 2.2, -2.2, 0.4], [c * 2.9, -2.6, -0.9], [c * 3.4, -2.7, -2.2]], 0.36));
		const plaque = geoPlaque(), griffe = geoGriffe();
		const nP = 46;
		const plaques = new THREE.InstancedMesh(plaque, mC, nP); plaques.frustumCulled = false; plaques.castShadow = true;
		const dentsH: {p: V3; h: number}[] = [], dentsB: {p: V3; h: number}[] = [];
		for (let z = 2.6; z <= 9.4; z += 0.85) for (const c of [1, -1]) {
			const [, rx, , hd] = lerpProfil(CRANE, z), [, rxm, top] = lerpProfil(MACH, z);
			const croc = Math.abs(z - 8.3) < 0.45;
			dentsH.push({p: [c * (rx * 0.78), -hd - (croc ? 0.45 : 0.22), z], h: croc ? 1.0 : 0.5});
			dentsB.push({p: [c * (rxm * 0.74), top + (croc ? 0.4 : 0.2), z + 0.4], h: croc ? 0.85 : 0.42});
		}
		return {corps, pattes, mB, mE, mT, mC, mG, mD, mBouche, mGorge, mPale, mNaseau, crane, mach, cornes, cornes2, cornes3, plaques, griffe, dentsH, dentsB, gDent: geoDent(1.3, 0.2), gEcaille: geoEcaille(), nP};
	}, []);
	for (const m of [R.mB, R.mE, R.mT, R.mC, R.mG]) reglerMat(m, t, braises, casc, rim);
	R.mPale.emissiveIntensity = 0.55 * cl(props.lueurEcaille ?? 1);
	R.corps.maj(P.secs);
	for (const nom of Object.keys(R.pattes) as PatteNom[]) {
		const pa = P.pattes[nom], pts = pa.pts;
		// anneaux : épaule (dans le corps), épaule, mi-bras, coude, mi-avant-bras, poignet, cheville, pied
		const cs = [pts[0], pts[1], pts[1].clone().lerp(pts[2], 0.5), pts[2], pts[2].clone().lerp(pts[3], 0.5), pts[3], pts[3].clone().lerp(pts[4], 0.5), pts[4], pts[4].clone().add(V(0, -0.5, 0.2))];
		const rr = [pa.rad[0] * 0.9, pa.rad[0], pa.rad[1], pa.rad[2] * 1.12, pa.rad[2] * 0.95, pa.rad[3] * 1.1, pa.rad[3], pa.rad[4], pa.rad[4] * 0.8];
		const {N, B} = reperes(cs, V(0, 0, -1));
		const sPatte = pa.avant ? 0.62 : 0.78;
		R.pattes[nom].maj(cs.map((c, i) => ({c, N: N[i], B: B[i], rx: rr[i], yu: rr[i] * 1.08, yd: rr[i], s: sPatte})));
	}
	// plaques dorsales (le long du dessus de la colonne, de la nuque au bout de la queue)
	const o = new THREE.Object3D(), nA = P.secs.length;
	let ip = 0;
	for (let i = nA - 3; i >= 2 && ip < R.nP; i -= 2) {
		const segf = i / SUB, s = P.secs[i];
		const h = (segf > 9.6 ? 1.6 : segf > 8 ? mix(4.0, 2.0, (segf - 8) / 1.6) : segf > 5 ? mix(4.6, 4.0, (8 - segf) / 3) : mix(0.55, 4.0, Math.pow(segf / 5, 1.2))) * (0.82 + 0.36 * frac(Math.sin(i * 12.9898) * 43758.5));
		const T = V().crossVectors(s.B, s.N).normalize();
		o.position.copy(s.c).addScaledVector(s.N, s.yu * 0.86);
		const m = new THREE.Matrix4().makeBasis(s.B, s.N, T);
		o.quaternion.setFromRotationMatrix(m); o.rotateX(rad(-12));
		const lg = Math.max(0.8, s.c.distanceTo(P.secs[Math.max(0, i - 2)].c) * 0.95);
		o.scale.set(Math.max(0.5, h * 0.55), h, lg); o.updateMatrix();
		R.plaques.setMatrixAt(ip++, o.matrix);
	}
	R.plaques.count = ip; R.plaques.instanceMatrix.needsUpdate = true;
	// ---- tête
	const mT = P.tete, ouv = props.oeil ?? [1, 1];
	const eteint = cl(props.oeilEteint ?? 0), pup = cl(props.pupille ?? 0.45), reg = props.regard ?? [0, 0];
	const sTete = 0;
	void sTete;
	const tq = new THREE.Quaternion(), tp = V(), ts = V(); mT.decompose(tp, tq, ts);
	// ---- écaille pâle et épée
	const mEc = repereEcaille(P.ecaille), eq = new THREE.Quaternion(), ep = V(), es = V(); mEc.decompose(ep, eq, es);
	const lueur = cl(props.lueurEcaille ?? 1);
	// ---- effets : braises qui tombent des flancs, fumée des naseaux, feu
	const fx: Spr[] = [], fum: Spr[] = [], feu: Spr[] = [], halo: Spr[] = [];
	const cendres = cl(props.cendres ?? 0) * braises * (1 - casc);
	if (cendres > 0.01) {
		const r = alea(77);
		for (let j = 0; j < 70; j++) {
			const i = Math.floor(5 * SUB + r() * 5 * SUB), s = P.secs[Math.min(nA - 1, i)], a = (r() - 0.5) * 3.4, L = 1.6 + r() * 1.4, u = frac(t / L + r());
			const q = s.c.clone().addScaledVector(s.B, Math.sin(a) * s.rx * 1.02).addScaledVector(s.N, Math.cos(a) * (Math.cos(a) > 0 ? s.yu : s.yd) * 1.02);
			q.y -= 0.5 * 14 * (u * L) * (u * L) * 0.35; q.x += Math.sin(u * 8 + j) * 0.6;
			if (q.y < 0.2) continue;
			fx.push({p: [q.x, q.y, q.z], w: 0.7, h: 0.2, dir: [0, -1, 0], c: r() < 0.5 ? "#ffc040" : "#ff6a18", a: cendres * (1 - u * 0.6) * (0.5 + 0.5 * Math.sin(t * 13 + j * 3) ** 2)});
		}
	}
	// points de la tête en coordonnées de la Bête
	const teteVers = (x: number, y: number, z: number) => V(x, y, z).applyMatrix4(mT);
	const nas = [1, -1].map((c) => teteVers(c * 0.62, 0.55, 10.05));
	const fwdT = V(0, 0, 1).transformDirection(mT), upT = V(0, 1, 0).transformDirection(mT);
	const fumee = cl(props.fumee ?? 0);
	if (fumee > 0.01) for (const [k, n] of nas.entries()) for (let j = 0; j < 9; j++) {
		const u = frac(t * 0.55 + j / 9 + k * 0.37), q = n.clone().addScaledVector(fwdT, 0.6 + u * 3.4).addScaledVector(upT, u * u * 4.2).add(V(Math.sin(u * 5 + j) * 0.5, 0, 0));
		const sz = 0.7 + u * 3.2;
		fum.push({p: [q.x, q.y, q.z], w: sz, h: sz, rot: j * 1.7 + k, c: [0.11, 0.1, 0.1], a: fumee * 0.85 * (1 - lis((u - 0.5) / 0.5)) * lis(u / 0.12), q: 0.35 * (1 - u), g: j * 0.3 + k});
	}
	const jet = cl(props.feu ?? 0);
	const bouche = teteVers(0, -1.0, 10.2), dirJet = fwdT.clone().applyAxisAngle(V().crossVectors(fwdT, upT).normalize(), 0.12).normalize();
	if (jet > 0.01) for (let j = 0; j < 34; j++) {
		const u = frac(t * 1.7 + j / 34), q = bouche.clone().addScaledVector(dirJet, u * 26 * jet).add(V(Math.sin(j * 2.3 + t * 3) * u * 2.4, Math.sin(j * 1.7) * u * 1.6, Math.cos(j * 3.1 + t * 2) * u * 2.4));
		const w = (2.4 + u * 9) * (0.7 + 0.3 * jet);
		feu.push({p: [q.x, q.y, q.z], w, h: w * 0.55, dir: [dirJet.x, dirJet.y, dirJet.z], g: j * 0.37, q: 0.6 * (1 - u), a: jet * (1 - u * u), biais: 0.1});
	}
	// halo de l'écaille pâle (lisible de loin) et anneau de visée
	const pE = P.ecaille.p.clone().addScaledVector(P.ecaille.n, 0.4);
	if (lueur > 0.01) halo.push({p: [pE.x, pE.y, pE.z], w: 7.5, h: 7.5, c: "#ffe2a0", a: 0.32 * lueur * (0.9 + 0.1 * Math.sin(t * 2.2))}, {p: [pE.x, pE.y, pE.z], w: 3.6, h: 3.6, c: "#fff2d0", a: 0.35 * lueur});
	const visee = cl(props.visee ?? 0);
	const anneau: Spr[] = visee > 0.01 ? [{p: [pE.x, pE.y, pE.z], w: mix(9, 3.4, lis(visee)), h: mix(9, 3.4, lis(visee)), c: "#ffffff", a: lis(visee / 0.25), q: 0.06}] : [];
	// lueur du corps sous le ventre (éteinte avec les braises)
	const lum = (props.lumiere ?? 40) * braises * (1 - casc * 0.9);
	const pL = V(0, 3.5 + 2 * (1 - P.effondre), 15);
	return (
		<group matrixAutoUpdate={false} matrix={P.M}>
			<mesh geometry={R.corps.geo} material={R.mE} castShadow receiveShadow frustumCulled={false} />
			{(Object.keys(R.pattes) as PatteNom[]).map((n) => {
				const pa = P.pattes[n];
				return <group key={n}>
					<mesh geometry={R.pattes[n].geo} material={R.mT} castShadow receiveShadow frustumCulled={false} />
					<group position={pa.pied} rotation={[pa.tangagePied, pa.lacetPied, 0, "YXZ"]} scale={1.25}>
						<mesh material={R.mT} position={[0, 0.55, 0.5]} castShadow><boxGeometry args={[2.9, 1.25, 3.0]} /></mesh>
						<mesh material={R.mT} position={[0, 0.95, -0.6]} castShadow><boxGeometry args={[2.3, 1.2, 1.8]} /></mesh>
						{[-1.05, -0.36, 0.36, 1.05].map((x, i) => <group key={i} position={[x, 0.45, 1.9 - Math.abs(x) * 0.35]} rotation={[0, x * 0.18, 0]}>
							<mesh material={R.mT} castShadow><boxGeometry args={[0.62, 0.7, 1.0]} /></mesh>
							<mesh geometry={R.griffe} material={R.mG} position={[0, -0.05, 0.25]} castShadow />
						</group>)}
						{!pa.avant && <mesh geometry={R.griffe} material={R.mG} position={[0, 0.9, -1.4]} rotation={[0, Math.PI, 0]} scale={0.8} />}
					</group>
				</group>;
			})}
			<primitive object={R.plaques} />
			<group position={tp} quaternion={tq} scale={ts}>
				<mesh geometry={R.crane} material={R.mE} castShadow receiveShadow />
				{/* arcades sourcilières (regard dur), joues */}
				{[1, -1].map((c) => <group key={c}>
					<mesh material={R.mB} position={[c * 2.45, 1.95, 3.05]} rotation={[rad(-8), c * rad(-12), c * rad(-22)]} castShadow><boxGeometry args={[1.1, 0.75, 3.6]} /></mesh>
					<mesh material={R.mB} position={[c * 2.75, -0.55, 2.3]} rotation={[0, c * rad(-8), 0]} castShadow><boxGeometry args={[0.8, 1.2, 3.4]} /></mesh>
					<mesh material={R.mB} position={[c * 1.9, 1.15, 7.2]} rotation={[0, c * rad(-6), c * rad(-30)]} castShadow><boxGeometry args={[0.55, 0.5, 3.6]} /></mesh>
				</group>)}
				{R.cornes.map((g, i) => <mesh key={i} geometry={g} material={R.mC} castShadow />)}
				{R.cornes2.map((g, i) => <mesh key={i} geometry={g} material={R.mC} castShadow />)}
				{/* yeux (socle sombre + œil) */}
				{([1, -1] as const).map((c, i) => <OeilBete key={c} cote={c} ouv={cl(ouv[i])} eteint={eteint} pup={pup} t={t} regard={reg} />)}
				{/* naseaux */}
				{[1, -1].map((c) => <mesh key={c} material={R.mNaseau} position={[c * 0.62, 0.58, 10.12]} rotation={[0, 0, c * 0.5]} scale={[0.28 * (1 - eteint * 0.8), 0.13, 0.1]}><boxGeometry args={[1, 1, 1]} /></mesh>)}
				{/* palais, gorge de feu */}
				<mesh material={R.mBouche} position={[0, -1.02, 4.8]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[3.0, 9.0]} /></mesh>
				<mesh material={R.mGorge} position={[0, -1.4, 0.25]}><planeGeometry args={[2.2, 1.6]} /></mesh>
				{R.dentsH.map((d, i) => <mesh key={i} geometry={R.gDent} material={R.mD} position={d.p} rotation={[Math.PI, 0, 0]} scale={[1, d.h, 1]} />)}
				<group position={CHARNIERE} rotation={[P.machoire, 0, 0]}>
					<group position={[-CHARNIERE[0], -CHARNIERE[1], -CHARNIERE[2]]}>
						<mesh geometry={R.mach} material={R.mE} castShadow receiveShadow />
						<mesh material={R.mBouche} position={[0, -1.12, 4.8]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[3.2, 9.0]} /></mesh>
						{R.dentsB.map((d, i) => <mesh key={i} geometry={R.gDent} material={R.mD} position={d.p} scale={[1, d.h, 1]} />)}
						{R.cornes3.map((g, i) => <mesh key={i} geometry={g} material={R.mC} castShadow />)}
					</group>
				</group>
			</group>
			{/* écaille pâle (+ épée plantée pointe d'abord, jusqu'à la garde) */}
			<group position={ep} quaternion={eq}>
				<mesh geometry={R.gEcaille} material={R.mPale} position={[0, 0, 0.05]} scale={[1.15, 1.15, 1]} castShadow />
				{props.epee && <group position={[0, -0.1, 0.44]} rotation={[rad(-90 - 18), 0, 0]}>
					<group rotation={[0, Math.PI / 2, 0]}><EpeeFermier cadre="lame" /></group>
				</group>}
			</group>
			<Sprites forme="braise" items={fx} t={t} emissif={2.2} />
			<Sprites forme="fumee" items={fum} t={t} melange="alpha" />
			<Sprites forme="flamme" items={feu} t={t} emissif={1.4} />
			<Sprites forme="doux" items={halo} t={t} melange="additif" emissif={1.1} />
			<Sprites forme="anneau" items={anneau} t={t} melange="additif" emissif={1.6} />
			{lum > 0.5 && <LumFX p={[pL.x, pL.y, pL.z]} c="#ff6a22" i={lum} portee={30} />}
			{jet > 0.05 && <LumFX p={[bouche.x + dirJet.x * 9, bouche.y + dirJet.y * 9, bouche.z + dirJet.z * 9]} c="#ff8a30" i={140 * jet} portee={34} />}
		</group>
	);
};

// ================================================================ repères
export type ReperesBete = {
	/** point sous la gorge (sur l'écaille pâle, 0,4 devant) */ gorge: V3;
	/** écaille pâle : centre, normale vers l'extérieur, direction vers la tête */ ecaille: {p: V3; n: V3; versTete: V3};
	/** dessus du crâne entre les cornes (pieds de Kael ; l'incliner selon `hautTete`) */ teteHaut: V3;
	/** prise sur la corne gauche (près de la base), et sur la droite */ corne: V3; corneD: V3;
	/** point d'agrippe (où poser les mains) sur l'avant-bras de la patte avant gauche (ou celle de `patte.lequel`), côté extérieur, et de chaque patte ;
	 *  `patteDehors` = direction vers l'extérieur de la patte (écarter le corps de Kael de ~1 le long de ce vecteur pour qu'il pende à côté) */ patteAvant: V3; patteDehors: V3; pattes: Record<PatteNom, V3>;
	/** pieds au sol */ pieds: Record<PatteNom, V3>;
	queueBout: V3; oeilG: V3; oeilD: V3; naseaux: V3;
	/** normale de l'œil gauche (vers l'extérieur) : poser une caméra à oeilG + n × 8 */ nOeilG: V3; nOeilD: V3;
	/** base du crâne, bout du museau, direction du museau, haut de la tête (vecteur) */ crane: V3; museau: V3; avantTete: V3; hautTete: V3;
	/** dos (garrot) et nuque (pour l'escalade) */ garrot: V3; nuque: V3;
	/** cap de la tête en degrés (pour orienter Kael debout sur la tête) */ lacetTete: number;
};
const arr = (v: THREE.Vector3): V3 => [v.x, v.y, v.z];
/** Repères de la Bête dans le repère du PARENT (celui où l'on pose `<BeteCendres p lacet />`), pour les mêmes props. */
export const reperesBete = (props: BeteProps): ReperesBete => {
	const P = poseBete(props), M = P.M, T = P.tete;
	const w = (v: THREE.Vector3) => v.clone().applyMatrix4(M), wd = (v: THREE.Vector3) => v.clone().transformDirection(M);
	const th = (x: number, y: number, z: number) => w(V(x, y, z).applyMatrix4(T));
	const thd = (x: number, y: number, z: number) => wd(V(x, y, z).transformDirection(T));
	const nO = (c: number) => arr(thd(OEIL.n[0] * c, OEIL.n[1], OEIL.n[2]).normalize());
	const pattes = {} as Record<PatteNom, V3>, pieds = {} as Record<PatteNom, V3>;
	for (const n of Object.keys(P.pattes) as PatteNom[]) {pattes[n] = arr(w(P.pattes[n].agrippe)); pieds[n] = arr(w(P.pattes[n].pied));}
	const sq = P.secs[0], sg = P.secs[IDX.S * SUB], sn = P.secs[(IDX.N0 + 1) * SUB + 2];
	const fw = thd(0, 0, 1), lacetTete = Math.atan2(fw.x, fw.z) * 180 / Math.PI;
	return {
		gorge: arr(w(P.ecaille.p.clone().addScaledVector(P.ecaille.n, 0.4))),
		ecaille: {p: arr(w(P.ecaille.p)), n: arr(wd(P.ecaille.n)), versTete: arr(wd(P.ecaille.t))},
		teteHaut: arr(th(0, 2.95, 0.7)), corne: arr(th(1.7, 3.6, -0.9)), corneD: arr(th(-1.7, 3.6, -0.9)),
		patteAvant: pattes[props.patte?.lequel === "avD" ? "avD" : "avG"], patteDehors: arr(wd(P.pattes[props.patte?.lequel === "avD" ? "avD" : "avG"].dehors)), pattes, pieds,
		queueBout: arr(w(sq.c)), oeilG: arr(th(OEIL.p[0], OEIL.p[1], OEIL.p[2])), oeilD: arr(th(-OEIL.p[0], OEIL.p[1], OEIL.p[2])), naseaux: arr(th(0, 0.55, 10.1)),
		nOeilG: nO(1), nOeilD: nO(-1), crane: arr(th(0, 0, 0)), museau: arr(th(0, -0.3, 10.4)), avantTete: arr(fw), hautTete: arr(thd(0, 1, 0)),
		garrot: arr(w(sg.c.clone().addScaledVector(sg.N, sg.yu))), nuque: arr(w(sn.c.clone().addScaledVector(sn.N, sn.yu))),
		lacetTete,
	};
};
