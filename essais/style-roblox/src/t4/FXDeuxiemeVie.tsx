// Effets spéciaux de « La deuxième vie » (a28, Anime Cube, 17/12/2026), refaits après « les effets spéciaux sont vraiment de
// mauvaise qualité » (v2). Cible : The Black Orb (formes pleines en 3-4 aplats francs, cœur blanc, langues qui se tordent,
// braises allongées, fumée en boules low-poly éclairées par en dessous, l'effet éclaire la scène).
//
// Brique commune : `Sprites` = un lot de quads toujours face caméra, calculés dans le vertex shader (marche dans un parent tourné :
// `extraBuste`, `objetD`), orientés le long d'une direction (monde, ou locale si `local`), un seul appel de dessin par lot.
// Formes : braise, flamme (comète à langues), langue (flamme debout), fantome (contour d'hologramme), tiret, etoile, doux (lueur),
// rayon, goutte, anneau. `Bouffees` = boules low-poly instanciées (fumée, vapeur) qui se rongent, lueur par en dessous.
//
// Effets (API : `age` en secondes, positions monde, lumière incluse) : BouleFeuDV, ImpactFeuDV (+ secousseFeu), TrajFantomeDV,
// FlammePoingDV, PointeEpeeDV, FlashCristalDV, GerbeFontaineDV, VillageEnFeu (+ VILLAGE_FEU, ECL_VILLAGE_FEU).
// Tous les shaders clampent leurs entrées (pas de NaN) ; jamais de smoothstep(a, b, x) avec a > b.
import React, {useMemo} from "react";
import * as THREE from "three";
import type {V3} from "./Decor4";
import {texBruit, matFX, regler, LumFX, Eclats5} from "./FX5";
import {alea} from "./Tex4";
import {Lot, Maillages, boite, Collines, CielEtoile, Lune} from "./Archi4";
import {bois2, enduit, matJeu, matLumi, matUni, pierre2, tuiles} from "./Mat4";
import type {Eclairage4Props} from "./Eclairage4";

const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lis = (k: number) => {const x = cl(k); return x * x * (3 - 2 * x);};
const dos = (a: number, d = 1.7) => {const x = cl(a) - 1; return 1 + (d + 1) * x * x * x + d * x * x;};
const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const nrm = (a: V3): V3 => {const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l];};
const rgb = (c: string): [number, number, number] => {const k = new THREE.Color(c); return [k.r, k.g, k.b];};

// ================================================================ sprites face caméra (vertex shader)
const FORMES = {braise: 0, flamme: 1, fantome: 2, tiret: 3, etoile: 4, doux: 5, rayon: 6, goutte: 7, anneau: 8, langue: 9, fumee: 10} as const;
export type FormeSprite = keyof typeof FORMES;
/** Un quad : `p` centre, `w` longueur (le long de `dir`), `h` largeur, `c` couleur, `a` vie/opacité 0…1, `dir` direction (sinon `rot`
 *  en radians dans l'écran), `g` graine, `q` paramètre de forme (chaleur de la flamme, épaisseur d'anneau), `biais` (avance vers la
 *  caméra pour l'ordre), `ancre` 1 = le quad part du centre (rayon, langue posée sur sa base). */
export type Spr = {p: V3; w: number; h: number; c?: string | [number, number, number]; a?: number; dir?: V3; rot?: number; g?: number; q?: number; biais?: number; ancre?: number};
const VS_SPR = /* glsl */ `
attribute vec2 aO; attribute vec2 aS; attribute vec3 aDir; attribute float aRot; attribute vec4 aCol; attribute vec4 aP;
uniform float uLocal;
varying vec2 vUv; varying vec4 vCol; varying vec4 vP;
void main() {
	vec4 mv = modelViewMatrix * vec4(position, 1.0);
	vec2 d = vec2(cos(aRot), sin(aRot));
	vec2 s = aS;
	if (dot(aDir, aDir) > 1e-8) {
		vec3 dv = uLocal > 0.5 ? (modelViewMatrix * vec4(aDir, 0.0)).xyz : (viewMatrix * vec4(aDir, 0.0)).xyz;
		float l = length(dv.xy), L = max(length(dv), 1e-6);
		if (l > 1e-5) d = dv.xy / l;
		s.x = mix(max(aS.y, aS.x * 0.35), aS.x, clamp(l / L, 0.0, 1.0));
	}
	float ox = aO.x + 0.5 * aP.w;
	mv.xy += d * ox * s.x + vec2(-d.y, d.x) * aO.y * s.y;
	mv.xyz += normalize(-mv.xyz) * aP.z;
	vUv = aO + 0.5; vCol = aCol; vP = aP;
	gl_Position = projectionMatrix * mv;
}`;
const FS_SPR = /* glsl */ `
uniform sampler2D uB; uniform float uT; uniform int uF; uniform float uE; uniform float uAlpha;
uniform vec3 uC0; uniform vec3 uC1; uniform vec3 uC2; uniform vec3 uC3; uniform vec3 uCR;
varying vec2 vUv; varying vec4 vCol; varying vec4 vP;
float bande(float x, float s, float fw) {return smoothstep(s - fw, s + fw, x);}
vec3 feu(float dd, float h, float fw) {
	float s0 = 0.42 * (1.0 - h * 0.9), s1 = 0.64 * (1.0 - h * 0.5), s2 = 0.84 - h * 0.12;
	vec3 c = mix(uC0 * 2.1, uC1 * 1.6, bande(dd, s0, fw));
	c = mix(c, uC2 * 1.22, bande(dd, s1, fw));
	c = mix(c, uC3 * 1.0, bande(dd, s2, fw));
	c = mix(c, uCR * 0.85, bande(dd, 0.93, fw));
	return c;
}
float comete(vec2 p, float queue) {
	float a = p.x - 0.35;
	return length(vec2(a * (a > 0.0 ? 1.0 : queue), p.y)) / 0.62;
}
void main() {
	vec2 p = vUv * 2.0 - 1.0;
	float vie = clamp(vCol.a, 0.0, 1.0), g = vP.x, h = clamp(vP.y, 0.0, 1.0);
	vec3 col = vec3(1.0); float al = 1.0;
	if (uF == 1) { // flamme en comète : tête ronde vers +x, langues qui filent vers -x
		float tw = clamp(-(p.x - 0.35), 0.0, 1.5);
		p.y += sin(p.x * 5.0 + uT * 11.0 + g * 6.0) * 0.09 * tw;
		float n = texture2D(uB, vec2(vUv.x * 0.9 + uT * 1.7 + g, vUv.y * 0.6 + g * 0.37)).b;
		float n2 = texture2D(uB, vec2(vUv.x * 1.6 + uT * 2.3 + g * 1.9, vUv.y * 1.3 + g)).r;
		float dd = comete(p, 0.5);
		dd += (n - 0.5) * 1.05 * (0.25 + 0.75 * clamp(tw, 0.0, 1.0)) + (n2 - 0.5) * 0.35;
		dd /= mix(0.35, 1.0, vie);
		if (dd > 1.0) discard;
		float ne = texture2D(uB, vUv * 0.8 + vec2(g * 1.3 + uT * 0.4, g)).r;
		if (ne < (1.0 - vie) * 0.9) discard;
		col = feu(dd, h, fwidth(dd) * 0.7 + 0.002);
		if (ne < (1.0 - vie) * 0.9 + 0.05 && vie < 0.98) col = uC1 * 1.6;
	} else if (uF == 9) { // langue de flamme debout (base en x = 0, pointe en x = 1), comme les cartes de Feu5
		float X = vUv.y, Y = vUv.x;
		float n1 = texture2D(uB, vec2(X * 1.4, Y * 1.1) + vec2(g, g * 0.7) + vec2(0.0, -uT * 1.3)).r;
		float n2 = texture2D(uB, vec2(X * 2.8, Y * 2.2) + vec2(g * 1.7 + 0.31, g + 0.77) + vec2(0.0, -uT * 1.8)).r;
		float n = n1 * 0.62 + n2 * 0.38;
		float ax = abs(X - 0.5) * 2.0;
		float xs = X + (Y * Y) * (n1 - 0.5) * 0.6;
		float tri = abs(fract(xs * 2.4 + g) - 0.5) * 2.0;
		float hn = texture2D(uB, vec2(xs * 0.5, 0.61) + vec2(g, g) + vec2(0.0, -uT * 0.3)).r;
		float dome = pow(max(1.0 - ax * ax, 0.0), 0.75);
		float hg = 0.95 * dome * mix(0.45, 1.0, pow(tri, 1.3) * 0.65 + hn * 0.35) * mix(0.25, 1.0, vie);
		float dd = Y / max(hg, 0.001) * 0.66 + ax * 0.38;
		dd += (n - 0.5) * 0.42;
		if (dd > 1.0) discard;
		float ne = texture2D(uB, vec2(X, Y) * 0.9 + vec2(g * 1.3, g - uT * 0.5)).r;
		if (ne < (1.0 - vie) * 0.8) discard;
		col = feu(dd, h, fwidth(dd) * 0.7 + 0.002);
	} else if (uF == 10) { // bouffée de fumée en aplats : bord irrégulier, 3 tons (lumière en haut à gauche), lueur du feu par en dessous
		float n = texture2D(uB, vUv * 0.75 + vec2(g * 1.3, g * 0.7 + uT * 0.05)).r;
		float n2 = texture2D(uB, vUv * 1.6 + vec2(g * 0.6, g * 1.9)).r;
		float d = length(p) + (n - 0.5) * 0.42 + (n2 - 0.5) * 0.18;
		if (d > 0.95) discard;
		float ronge = n2 * 0.6 + n * 0.4 - (1.0 - vie) * 1.05;
		if (ronge < 0.0) discard;
		vec3 N = normalize(vec3(p * 1.1, sqrt(max(1.0 - dot(p, p), 0.05))));
		float lum = dot(N, normalize(vec3(-0.45, 0.7, 0.55))), fw = fwidth(lum) + 0.01;
		col = mix(vCol.rgb * 0.62, vCol.rgb, smoothstep(0.05 - fw, 0.05 + fw, lum));
		col = mix(col, vCol.rgb * 1.28 + 0.04, smoothstep(0.62 - fw, 0.62 + fw, lum));
		float lueur = clamp(-p.y * 0.8 + 0.25, 0.0, 1.0) * h;
		col = mix(col, uC2 * 1.4, lueur * 0.85);
		al = (1.0 - smoothstep(0.7, 0.95, d)) * smoothstep(0.0, 0.12, ronge) * min(1.0, vie * 1.4) * uAlpha;
	} else if (uF == 2) { // fantôme : contour net d'hologramme, intérieur presque vide, lignes de balayage, glitch
		float gl = step(fract(gl_FragCoord.y / 37.0 + uT * 2.7 + g), 0.07);
		p.y += gl * 0.12;
		float dd = comete(p, 0.62) + sin(p.x * 7.0 + uT * 14.0) * 0.015;
		float fw = fwidth(dd) * 0.8 + 0.002;
		if (dd > 1.0 + fw) discard;
		float bord = smoothstep(0.84 - fw, 0.84 + fw, dd), ligne = smoothstep(0.75 - fw, 0.75 + fw, dd);
		float scan = step(0.5, fract(gl_FragCoord.y / 5.0 + uT * 3.0));
		col = mix(uC2, uC1, ligne); col = mix(col, uC0, bord);
		al = mix(mix(0.3 + scan * 0.22, 0.9, ligne), 1.0, bord) * (1.0 - smoothstep(1.0 - fw, 1.0 + fw, dd));
		float reflet = step(0.2, p.y) * step(0.0, p.x) * smoothstep(0.5, 0.56, dd) * (1.0 - smoothstep(0.64, 0.7, dd));
		col = mix(col, vec3(1.6), reflet); al = max(al, reflet * 0.8);
		al *= vie * uAlpha;
	} else if (uF == 3) { // tiret lumineux (capsule) à cœur blanc et bord bleu nuit
		vec2 q = vec2(max(abs(p.x) - 0.55, 0.0) / 0.45, p.y);
		float d = length(q), fw = fwidth(d) + 0.002;
		if (d > 1.0 + fw) discard;
		col = mix(uC0, uC1, smoothstep(0.42 - fw, 0.42 + fw, d)); col = mix(col, uC2, smoothstep(0.78 - fw, 0.78 + fw, d));
		al = (1.0 - smoothstep(1.0 - fw, 1.0 + fw, d)) * vie * uAlpha;
	} else if (uF == 4) { // étoile à 4 branches fines (+ 4 petites en diagonale), cœur blanc
		vec2 a = abs(p);
		float w1 = 0.11 * pow(1.0 - a.x, 2.0), w2 = 0.11 * pow(1.0 - a.y, 2.0);
		vec2 b = abs(vec2(p.x + p.y, p.x - p.y)) * 0.7071;
		float w3 = 0.06 * pow(max(1.0 - b.x * 1.7, 0.0), 2.0), w4 = 0.06 * pow(max(1.0 - b.y * 1.7, 0.0), 2.0);
		float dans = max(max(step(a.y, w1), step(a.x, w2)), max(max(step(b.y, w3), step(b.x, w4)), step(length(p), 0.13)));
		if (dans < 0.5) discard;
		float coeur = max(max(step(a.y, w1 * 0.45), step(a.x, w2 * 0.45)), step(length(p), 0.09));
		col = mix(vCol.rgb * uE, vec3(uE * 1.3), coeur);
		al = vie * uAlpha;
	} else if (uF == 5) { // lueur douce (additive)
		float k = pow(max(1.0 - length(p), 0.0), 2.2);
		col = vCol.rgb * uE; al = k * vie * uAlpha;
	} else if (uF == 6) { // rayon : triangle long et fin depuis le centre
		float X = vUv.x;
		float w = pow(max(1.0 - X, 0.0), 0.8);
		if (abs(p.y) > w) discard;
		float coeur = step(abs(p.y), w * 0.3);
		col = mix(vCol.rgb * uE, vec3(uE * 1.2), coeur);
		al = pow(max(1.0 - X, 0.0), 1.4) * vie * uAlpha;
	} else if (uF == 7) { // goutte d'eau (tête vers +x) : blanc, bleu clair, liseré bleu franc
		float dd = comete(p, 0.42);
		float fw = fwidth(dd) * 0.8 + 0.002;
		if (dd > 1.0) discard;
		col = mix(uC0, uC1, smoothstep(0.42 - fw, 0.42 + fw, dd)); col = mix(col, uC2, smoothstep(0.8 - fw, 0.8 + fw, dd));
		if (vie < 0.999) {float ne = texture2D(uB, vUv * 0.7 + vec2(g, g * 1.3)).r; if (ne < 1.0 - vie) discard;}
		col *= uE;
	} else if (uF == 8) { // anneau fin
		float d = length(p), e = max(vP.y, 0.01), fw = fwidth(d) + 0.002;
		float k = 1.0 - smoothstep(e - fw, e + fw, abs(d - (1.0 - e)));
		if (k < 0.01) discard;
		col = vCol.rgb * uE; al = k * vie * uAlpha;
	} else { // braise : ovale allongé, cœur clair
		float d = length(p), fw = fwidth(d) + 0.002;
		if (d > 1.0) discard;
		col = mix(mix(vCol.rgb, vec3(1.0), 0.75) * uE * 1.3, vCol.rgb * uE, smoothstep(0.45 - fw, 0.45 + fw, d));
		al = vie * uAlpha;
	}
	gl_FragColor = vec4(max(col, vec3(0.0)), clamp(al, 0.0, 1.0));
}`;
type OptSpr = {forme: FormeSprite; melange?: "opaque" | "alpha" | "additif"; emissif?: number; local?: boolean; teintes?: string[]; alpha?: number; ordre?: number};
const FEU_T = ["#fffbe0", "#ffd23a", "#ff7414", "#e0300c", "#a8180a"];
const matSprites = (o: OptSpr) => {
	const T = o.teintes ?? FEU_T, m = o.melange ?? "opaque";
	const U = {
		uB: {value: texBruit()}, uT: {value: 0}, uF: {value: FORMES[o.forme]}, uE: {value: o.emissif ?? 1}, uAlpha: {value: o.alpha ?? 1}, uLocal: {value: o.local ? 1 : 0},
		uC0: {value: new THREE.Color(T[0])}, uC1: {value: new THREE.Color(T[1] ?? T[0])}, uC2: {value: new THREE.Color(T[2] ?? T[1] ?? T[0])},
		uC3: {value: new THREE.Color(T[3] ?? T[2] ?? T[0])}, uCR: {value: new THREE.Color(T[4] ?? T[3] ?? T[0])},
	};
	const mat = new THREE.ShaderMaterial({vertexShader: VS_SPR, fragmentShader: FS_SPR, uniforms: U, toneMapped: false, fog: false, side: THREE.DoubleSide,
		transparent: m !== "opaque", depthWrite: m === "opaque" || (m === "alpha" && o.forme !== "fumee"), depthTest: true});
	if (m === "additif") Object.assign(mat, {blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor});
	return mat;
};
const geoSprites = (cap: number) => {
	const g = new THREE.BufferGeometry(), idx: number[] = [];
	for (let i = 0; i < cap; i++) {const b = i * 4; idx.push(b, b + 1, b + 2, b, b + 2, b + 3);}
	g.setIndex(idx);
	const A = (n: string, k: number) => {const a = new THREE.BufferAttribute(new Float32Array(cap * 4 * k), k); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a);};
	A("position", 3); A("aO", 2); A("aS", 2); A("aDir", 3); A("aRot", 1); A("aCol", 4); A("aP", 4);
	const o = g.getAttribute("aO") as THREE.BufferAttribute;
	for (let i = 0; i < cap; i++) {o.setXY(i * 4, -0.5, -0.5); o.setXY(i * 4 + 1, 0.5, -0.5); o.setXY(i * 4 + 2, 0.5, 0.5); o.setXY(i * 4 + 3, -0.5, 0.5);}
	g.userData.cap = cap;
	return g;
};
/** Lot de sprites (voir `Spr`). Un lot = un matériau = un appel de dessin : ses uniformes (temps) sont communs. */
export const Sprites: React.FC<OptSpr & {items: Spr[]; t: number}> = ({items, t, ...o}) => {
	const mat = useMemo(() => matSprites(o), [o.forme, o.melange, o.emissif, o.local, o.teintes?.join(), o.alpha]);
	const ref = React.useRef<{g: THREE.BufferGeometry; m: THREE.Mesh} | null>(null);
	const need = Math.max(16, items.length);
	if (!ref.current || ref.current.g.userData.cap < need) {
		const g = geoSprites(Math.ceil(need * 1.5)), m = new THREE.Mesh(g, mat);
		m.frustumCulled = false;
		ref.current = {g, m};
	}
	const {g, m} = ref.current;
	m.material = mat; m.renderOrder = o.ordre ?? 6;
	mat.uniforms.uT.value = t;
	const P = g.getAttribute("position") as THREE.BufferAttribute, S = g.getAttribute("aS") as THREE.BufferAttribute, D = g.getAttribute("aDir") as THREE.BufferAttribute,
		R = g.getAttribute("aRot") as THREE.BufferAttribute, C = g.getAttribute("aCol") as THREE.BufferAttribute, Q = g.getAttribute("aP") as THREE.BufferAttribute;
	items.forEach((s, i) => {
		const c = typeof s.c === "string" ? rgb(s.c) : s.c ?? [1, 1, 1], d = s.dir ?? [0, 0, 0];
		for (let v = 0; v < 4; v++) {
			const k = i * 4 + v;
			P.setXYZ(k, s.p[0], s.p[1], s.p[2]); S.setXY(k, s.w, s.h); D.setXYZ(k, d[0], d[1], d[2]); R.setX(k, s.rot ?? 0);
			C.setXYZW(k, c[0], c[1], c[2], s.a ?? 1); Q.setXYZW(k, s.g ?? 0, s.q ?? 0, s.biais ?? 0, s.ancre ?? 0);
		}
	});
	for (const a of [P, S, D, R, C, Q]) a.needsUpdate = true;
	g.setDrawRange(0, items.length * 6);
	return items.length ? <primitive object={m} /> : null;
};

// ================================================================ bouffées (fumée, vapeur) en boules low-poly instanciées
/** Bouffée : `p`, `s` rayon, `c` couleur, `ero` 0…1 (se ronge), `emi` lueur ajoutée par en dessous (feu sous la fumée), `rot`. */
export type Bouf = {p: V3; s: number; c: string | [number, number, number]; ero?: number; emi?: [number, number, number]; rot?: number; sy?: number};
const ICO = new THREE.IcosahedronGeometry(1, 1);
const matBouffee = (rug = 1) => {
	const m = new THREE.MeshStandardMaterial({color: "#ffffff", roughness: rug, flatShading: true});
	m.onBeforeCompile = (s) => {
		s.uniforms.uB6 = {value: texBruit()};
		s.vertexShader = "attribute float aEro; attribute vec3 aEmi; varying float vEro; varying vec3 vEmi; varying vec3 vO6; varying float vNy;\n" +
			s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvEro = aEro; vEmi = aEmi; vO6 = position; vNy = normal.y;");
		s.fragmentShader = "uniform sampler2D uB6; varying float vEro; varying vec3 vEmi; varying vec3 vO6; varying float vNy;\n" +
			s.fragmentShader.replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
	if (vEro > 0.0) { float ne6 = texture2D(uB6, (vO6.xz + vO6.yy * 0.61) * 0.42 + vec2(0.13, 0.57)).r; if (ne6 < vEro) discard; }
	totalEmissiveRadiance += vEmi * clamp(0.45 - vNy * 0.75, 0.0, 1.0);`);
	};
	return m;
};
export const Bouffees: React.FC<{items: Bouf[]; ombre?: boolean}> = ({items, ombre = false}) => {
	const mat = useMemo(() => matBouffee(), []);
	const ref = React.useRef<THREE.InstancedMesh | null>(null);
	const need = Math.max(8, items.length);
	if (!ref.current || ref.current.userData.cap < need) {
		const cap = Math.ceil(need * 1.5), g = ICO.clone();
		g.setAttribute("aEro", new THREE.InstancedBufferAttribute(new Float32Array(cap), 1));
		g.setAttribute("aEmi", new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3));
		const m = new THREE.InstancedMesh(g, mat, cap);
		m.userData.cap = cap; m.frustumCulled = false;
		m.setColorAt(0, new THREE.Color(1, 1, 1));
		ref.current = m;
	}
	const m = ref.current, E = m.geometry.getAttribute("aEro") as THREE.InstancedBufferAttribute, M = m.geometry.getAttribute("aEmi") as THREE.InstancedBufferAttribute;
	const o = new THREE.Object3D(), col = new THREE.Color();
	items.forEach((b, i) => {
		o.position.set(...b.p); o.rotation.set(b.rot ?? i * 1.7, (b.rot ?? i) * 2.3, 0); o.scale.set(b.s, b.s * (b.sy ?? 0.85), b.s); o.updateMatrix();
		m.setMatrixAt(i, o.matrix);
		if (typeof b.c === "string") col.set(b.c); else col.setRGB(...b.c);
		m.setColorAt(i, col);
		E.setX(i, cl(b.ero ?? 0)); const e = b.emi ?? [0, 0, 0]; M.setXYZ(i, e[0], e[1], e[2]);
	});
	m.count = items.length; m.castShadow = ombre;
	m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; E.needsUpdate = true; M.needsUpdate = true;
	return items.length ? <primitive object={m} /> : null;
};

// ================================================================ trajectoire commune (boule réelle et fantôme)
/** Point de la trajectoire à `u` 0…1 (droite + cloche de hauteur `arc`). */
export const trajet = (de: V3, vers: V3, arc: number, u: number): V3 => [de[0] + (vers[0] - de[0]) * u, de[1] + (vers[1] - de[1]) * u + arc * 4 * u * (1 - u), de[2] + (vers[2] - de[2]) * u];
/** Durée du vol en secondes (longueur approchée / vitesse). */
export const dureeVol = (de: V3, vers: V3, vitesse = 25, arc = 0) => Math.hypot(...sub(vers, de)) * (1 + 0.6 * Math.abs(arc) / Math.max(1, Math.hypot(...sub(vers, de)))) / vitesse;

// ================================================================ 1. boule de feu
/** Boule de feu de Varen. `age` = s depuis le lâcher : de −`naissance` à 0 la flamme s'enroule et se condense dans la paume (`de`),
 *  éclair au lâcher, puis vol de `de` à `vers` à `vitesse` (u/s) avec `arc` ; la boule disparaît à l'arrivée (âge = `dureeVol`),
 *  sa traînée, ses braises et sa fumée finissent de se dissiper (~0,9 s). `tenue` = reste dans la main (pas de vol, ex. plan 23a).
 *  Comète à cœur blanc-jaune, couronne orange, langues rouges qui se tordent, traînée de flammes puis de fumée, braises, lumière. */
export const BouleFeuDV: React.FC<{de: V3; vers?: V3; age: number; vitesse?: number; arc?: number; s?: number; lumiere?: number; naissance?: number; seed?: number; tenue?: boolean; fumee?: boolean}> = ({de, vers, age, vitesse = 25, arc = 0, s = 1.5, lumiere = 90, naissance = 0.3, seed = 1, tenue = false, fumee = true}) => {
	const cible = vers ?? add(de, [0, 0, -10]);
	const T = tenue ? 1e9 : dureeVol(de, cible, vitesse, arc);
	const R = useMemo(() => {const r = alea(seed * 97 + 5); return Array.from({length: 400}, () => r());}, [seed]);
	if (age < -naissance || age > T + 1.0) return null;
	const pos = (tt: number): V3 => (tt <= 0 || tenue ? de : trajet(de, cible, arc, cl(tt / T)));
	const vel = (tt: number): V3 => nrm(sub(trajet(de, cible, arc, cl(tt / T + 0.01)), trajet(de, cible, arc, cl(tt / T - 0.01))));
	const dir0 = vel(0.001);
	const feu: Spr[] = [], braises: Spr[] = [], lueurs: Spr[] = [], fum: Spr[] = [];
	const vole = age >= 0 && age <= T;
	const tete = age < 0 ? de : pos(Math.min(age, T));
	// --- naissance : spirale de flammèches qui s'enroulent et se condensent, étincelles aspirées
	if (age < 0.05) {
		const kb = cl((age + naissance) / naissance);
		for (let i = 0; i < 9; i++) {
			const th = (i / 9) * Math.PI * 2 + kb * 7 + R[i] * 0.6, ph = (R[i + 20] - 0.5) * 2.2, rr = 1.7 * s * Math.pow(1 - kb, 1.15) + 0.05;
			const rad: V3 = [Math.cos(th) * Math.cos(ph), Math.sin(ph) * 0.8, Math.sin(th) * Math.cos(ph)];
			const tang: V3 = nrm([-Math.sin(th) - rad[0] * 0.6, -rad[1] * 0.6, Math.cos(th) - rad[2] * 0.6]);
			if (kb < 0.97) feu.push({p: add(de, rad, rr), w: 1.1 * s * (0.5 + kb * 0.5), h: 0.38 * s, dir: tang, g: R[i + 40] * 9, q: 0.35, a: cl(kb * 3) * (1 - kb * 0.3)});
			braises.push({p: add(de, rad, rr * 1.25), w: 0.4 * s, h: 0.07 * s, dir: [-rad[0], -rad[1], -rad[2]], c: "#ffc040", a: cl(kb * 4) * (1 - kb)});
		}
	}
	// --- traînée : flammes de plus en plus rouges, ancrées sur la trajectoire passée
	if (age > 0) {
		for (let k = 16; k >= 1; k--) {
			const tt = age - k * 0.022;
			if (tt < 0 || tt > T) continue;
			const u = k / 16;
			feu.push({p: add(pos(tt), [0, Math.sin(tt * 17 + k) * 0.08 * s, 0]), w: 2.2 * s * (1 - u * 0.55), h: 1.25 * s * (1 - u * 0.6), dir: vel(tt), g: R[k + 60] * 9 + k, q: 0.25 + u * 0.75, a: 1 - u * 0.85});
		}
	}
	// --- tête : deux comètes (langues rouges derrière, boule blanche-jaune devant)
	if (vole || age < 0.05) {
		const kb = age < 0 ? dos((age + naissance) / naissance, 1.4) : 1, d = age < 0 ? dir0 : vel(age), pulse = 1 + 0.06 * Math.sin(age * 37) + 0.04 * Math.sin(age * 23);
		const L = age < 0 ? 1.4 : 3.4;
		feu.push({p: add(tete, d, -0.35 * s), w: L * 1.15 * s * kb, h: 2.1 * s * kb * pulse, dir: d, g: seed * 3.1 + 7, q: 0.7, biais: 0.05});
		feu.push({p: add(tete, d, 0.1 * s), w: 2.2 * s * kb, h: 1.85 * s * kb * pulse, dir: d, g: seed * 1.7, q: 0.0, biais: 0.1});
		feu.push({p: add(tete, d, 0.25 * s), w: 1.15 * s * kb, h: 1.15 * s * kb * pulse, dir: d, g: seed * 5.3 + 2, q: 0.0, biais: 0.16});
		lueurs.push({p: tete, w: 4.6 * s * kb, h: 4.6 * s * kb, c: "#ff8a2a", a: 0.28});
	}
	// éclair du lâcher
	if (age >= 0 && age < 0.12) lueurs.push({p: de, w: 4 * s, h: 4 * s, c: "#fff2c0", a: 0.9 * (1 - age / 0.12)});
	// --- braises qui s'échappent (semées le long de la trajectoire, montent et dérivent)
	if (age > 0) {
		for (let j = 0; j < 70; j++) {
			const t0 = j * 0.014, a = age - t0, L = 0.45 + R[j + 100] * 0.4;
			if (t0 > Math.min(age, T) || a > L) continue;
			const v: V3 = [(R[j + 170] - 0.5) * 5, 1.5 + R[j + 240] * 3.5, (R[j + 310] - 0.5) * 5];
			const d0 = vel(t0), p = add(add(pos(t0), v, a), d0, -a * 4);
			braises.push({p, w: 0.42 * s, h: 0.085 * s, dir: nrm(add(v, d0, -4)), c: R[j] < 0.5 ? "#ffb02a" : "#ff6a1a", a: 1 - a / L, biais: 0.02});
		}
	}
	// --- fumée : bouffées sombres éclairées par en dessous au début, qui gonflent, montent et se rongent
	if (fumee && age > 0) {
		for (let j = 0; j < 40; j++) {
			const t0 = 0.05 + j * 0.045, a = age - t0 - 0.1, L = 0.55 + R[j + 330] * 0.25;
			if (t0 > Math.min(age, T) || a < 0 || a > L) continue;
			const k = a / L, gr = 0.1 + R[j + 360] * 0.1;
			const sz = s * (gr + 0.45 * Math.sqrt(k)) * 2.2;
			fum.push({p: add(add(pos(t0), [(R[j + 50] - 0.5) * 0.9 * s, 1.2 * a + 0.1, (R[j + 80] - 0.5) * 0.9 * s]), vel(t0), -0.5 * s), w: sz, h: sz, rot: j, c: [0.13 - 0.04 * k, 0.08 - 0.01 * k, 0.09 - 0.01 * k], a: 1 - lis((k - 0.3) / 0.7), q: Math.exp(-a * 5), g: j * 0.71});
		}
	}
	const kl = age < 0 ? cl((age + naissance) / naissance) * 0.5 : vole ? 1 : 0;
	return (
		<group>
			<Sprites forme="fumee" items={fum} t={age} melange="alpha" />
			<Sprites forme="flamme" items={feu} t={age + seed} />
			<Sprites forme="braise" items={braises} t={age} emissif={2.2} />
			<Sprites forme="doux" items={lueurs} t={age} melange="additif" emissif={1.6} />
			{kl > 0 && <LumFX p={add(tete, [0, 0.4, 0])} c="#ff8a30" i={lumiere * kl * (0.9 + 0.1 * Math.sin(age * 29))} portee={18} />}
			{age >= 0 && age < 0.15 && <LumFX p={add(de, [0, 0.6, 0])} c="#ffd8a0" i={lumiere * 1.5 * (1 - age / 0.15)} portee={14} />}
		</group>
	);
};

// ================================================================ 2. impact au sol
const VS_SOL = /* glsl */ `varying vec2 vUv; void main() {vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);}`;
const FS_BRULURE = /* glsl */ `
uniform sampler2D uB; uniform float uT; uniform float uBraise; uniform float uK; uniform float uG;
varying vec2 vUv;
void main() {
	vec2 p = vUv * 2.0 - 1.0; float r = length(p);
	float n = texture2D(uB, vUv * 1.3 + uG).r, f = texture2D(uB, vUv * 2.2 + uG * 1.7).a;
	float bord = r + (n - 0.5) * 0.45;
	if (bord > 0.95) discard;
	float noir = 1.0 - smoothstep(0.45, 0.95, bord);
	vec3 col = mix(vec3(0.16, 0.12, 0.1), vec3(0.04, 0.03, 0.03), noir);
	float al = mix(0.55, 0.92, noir) * uK;
	float braise = (1.0 - smoothstep(0.03, 0.08, f)) * (1.0 - smoothstep(0.2, 0.75, r)) * uBraise;
	braise *= 0.7 + 0.3 * sin(uT * 9.0 + n * 20.0);
	col = mix(col, vec3(2.2, 0.75, 0.18), clamp(braise, 0.0, 1.0));
	gl_FragColor = vec4(col, clamp(al, 0.0, 1.0));
}`;
const FS_ANNEAU_FEU = /* glsl */ `
uniform sampler2D uB; uniform float uT; uniform float uR; uniform float uK; uniform float uL;
varying vec2 vUv;
void main() {
	vec2 p = vUv * 2.0 - 1.0; float r = length(p);
	float a = atan(p.y, p.x) / 6.2831853 + 0.5;
	float n = texture2D(uB, vec2(a * 6.0, r * 0.8 - uT * 1.5)).r;
	float d = (r - uR) / max(uL, 0.01) + (n - 0.5) * 0.9;
	float dd = abs(d);
	if (dd > 1.0) discard;
	float fw = fwidth(dd) + 0.01;
	vec3 c = mix(vec3(2.1, 2.0, 1.6), vec3(1.6, 1.15, 0.25), smoothstep(0.25 - fw, 0.25 + fw, dd));
	c = mix(c, vec3(1.25, 0.42, 0.08), smoothstep(0.55 - fw, 0.55 + fw, dd));
	c = mix(c, vec3(0.75, 0.12, 0.04), smoothstep(0.82 - fw, 0.82 + fw, dd));
	float ne = texture2D(uB, vUv * 1.7 + vec2(uT * 0.3, 0.0)).g;
	if (ne < 1.0 - uK) discard;
	gl_FragColor = vec4(c, 1.0);
}`;
const PLAN_SOL = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
/** Secousse de caméra d'un impact (décalage monde à ajouter à `de` et `vers`) : forte 0,25 s puis amortie. */
export const secousseFeu = (age: number, force = 1): V3 => {
	if (age < 0 || age > 0.6) return [0, 0, 0];
	const k = force * 0.35 * Math.exp(-age * 9);
	return [Math.sin(age * 83) * k, Math.sin(age * 67 + 1.3) * k * 0.8, Math.sin(age * 59 + 2.1) * k * 0.4];
};
/** Impact de la boule au sol en `p` (y = sol) : éclair blanc 2 images, gerbe de langues de feu, anneau de feu au sol qui s'élargit,
 *  gerbe de braises, éclats de dalle, fumée qui roule au ras du sol, puis dalles noircies qui restent (braises dans les fissures
 *  ~3 s, `brulure` 0 = pas de trace). Caméra : ajouter `secousseFeu(age)`. */
export const ImpactFeuDV: React.FC<{p: V3; age: number; s?: number; lumiere?: number; brulure?: number; seed?: number}> = ({p, age, s = 1, lumiere = 240, brulure = 1, seed = 2}) => {
	const R = useMemo(() => {const r = alea(seed * 131 + 7); return Array.from({length: 400}, () => r());}, [seed]);
	const mB = useMemo(() => new THREE.ShaderMaterial({vertexShader: VS_SOL, fragmentShader: FS_BRULURE, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
		uniforms: {uB: {value: texBruit()}, uT: {value: 0}, uBraise: {value: 1}, uK: {value: 1}, uG: {value: R[3]}}, toneMapped: false}), [R]);
	const mA = useMemo(() => new THREE.ShaderMaterial({vertexShader: VS_SOL, fragmentShader: FS_ANNEAU_FEU, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
		uniforms: {uB: {value: texBruit()}, uT: {value: 0}, uR: {value: 0.2}, uK: {value: 1}, uL: {value: 0.1}}, toneMapped: false, side: THREE.DoubleSide}), []);
	const mDebris = useMemo(() => matUni("#4a4038", 0.95), []);
	if (age < 0) return null;
	const langues: Spr[] = [], braises: Spr[] = [], lueurs: Spr[] = [], fum: Spr[] = [];
	// éclair blanc (2 images) puis lueur
	if (age < 0.07) lueurs.push({p: add(p, [0, 1.2 * s, 0]), w: 11 * s, h: 11 * s, c: "#ffffff", a: 1});
	if (age < 0.5) lueurs.push({p: add(p, [0, 1.5 * s, 0]), w: 7 * s, h: 7 * s, c: "#ff9a3a", a: 0.45 * (1 - age / 0.5)});
	// gerbe de langues de feu qui jaillissent puis retombent (posées sur leur base)
	for (let i = 0; i < 11; i++) {
		const del = R[i] * 0.05, a = age - del, L = 0.75 + R[i + 11] * 0.3;
		if (a < 0 || a > L) continue;
		const th = R[i + 22] * Math.PI * 2, inc = i === 0 ? 0 : 0.35 + R[i + 33] * 0.7;
		const d: V3 = [Math.cos(th) * Math.sin(inc), Math.cos(inc), Math.sin(th) * Math.sin(inc)];
		const k = a / L, haut = (i === 0 ? 5.5 : 2.6 + R[i + 44] * 2.4) * s * dos(cl(a / 0.12), 1.5) * (1 - 0.55 * k);
		langues.push({p: add(add(p, d, 0.3 * s * k), [0, 0.05, 0]), w: haut, h: haut * 0.62, dir: d, ancre: 1, g: R[i + 55] * 9, q: k * 0.9, a: 1 - lis((k - 0.45) / 0.55), biais: i === 0 ? 0.02 : 0});
	}
	// anneau de feu au sol : petites flammes debout qui courent avec l'anneau
	const ka = cl(age / 0.55), Rr = (0.8 + 5.2 * (1 - Math.pow(1 - ka, 3))) * s;
	if (age < 1.0) {
		const n = 20;
		for (let i = 0; i < n; i++) {
			const th = (i / n) * Math.PI * 2 + R[i + 70] * 0.2, kv = 1 - lis((age - 0.35) / 0.65);
			if (kv <= 0.01) continue;
			const hh = (1.1 + R[i + 90] * 1.1) * s * kv * dos(cl(age / 0.1), 1.3);
			langues.push({p: add(p, [Math.cos(th) * Rr, 0.03, Math.sin(th) * Rr]), w: hh, h: hh * 0.7, dir: [0, 1, 0], ancre: 1, g: R[i + 110] * 9, q: 0.3 + age * 0.6, a: kv});
		}
	}
	// braises : gerbe balistique
	for (let i = 0; i < 46; i++) {
		const L = 0.6 + R[i + 130] * 0.7, a = age - R[i + 180] * 0.04;
		if (a < 0 || a > L) continue;
		const th = R[i + 230] * Math.PI * 2, el = 0.5 + R[i + 280] * 0.9, v = (7 + R[i + 330] * 8) * s;
		const V: V3 = [Math.cos(th) * Math.cos(el) * v, Math.sin(el) * v, Math.sin(th) * Math.cos(el) * v];
		const q = add(add(p, V, a), [0, -9 * a * a + 0.3, 0]);
		if (q[1] < p[1]) continue;
		braises.push({p: q, w: 0.55 * s, h: 0.09 * s, dir: add(V, [0, -18 * a, 0]), c: R[i] < 0.5 ? "#ffd040" : "#ff7a1a", a: 1 - a / L});
	}
	// fumée qui roule : anneau de bouffées au ras du sol, lueur orange au début
	for (let i = 0; i < 30; i++) {
		const a = age - 0.12 - R[i + 380] * 0.25, L = 1.8 + R[i + 10] * 0.8;
		if (a < 0 || a > L) continue;
		const k = a / L, th = (i / 30) * Math.PI * 2 + R[i + 20] * 0.5, rr = (0.8 + 4.5 * (1 - Math.exp(-a * 1.8))) * s * (0.6 + R[i + 50] * 0.6);
		const sz = s * (1.0 + 2.4 * Math.sqrt(k)) * (0.8 + R[i + 40] * 0.4);
		fum.push({p: add(p, [Math.cos(th) * rr, (0.6 + a * 2.6 + R[i + 30] * 1.2) * s, Math.sin(th) * rr]), w: sz, h: sz, rot: i, c: [0.09 + 0.06 * k, 0.08 + 0.06 * k, 0.085 + 0.065 * k], a: 0.85 * (1 - lis((k - 0.25) / 0.75)), q: Math.exp(-a * 6), g: i * 0.37});
	}
	mB.uniforms.uT.value = age; mB.uniforms.uBraise.value = Math.exp(-age * 0.8) * cl(age / 0.1); mB.uniforms.uK.value = cl(age / 0.12) * brulure;
	mA.uniforms.uT.value = age; mA.uniforms.uR.value = Rr / (7 * s); mA.uniforms.uL.value = 0.1 * (1 - ka * 0.5); mA.uniforms.uK.value = 1 - lis((age - 0.3) / 0.5);
	const L = lumiere * (age < 0.07 ? 2.5 : Math.exp(-(age - 0.07) * 3.5));
	return (
		<group>
			{brulure > 0 && <mesh geometry={PLAN_SOL} material={mB} position={add(p, [0, 0.03, 0])} scale={3.4 * s} renderOrder={1} />}
			{age < 0.8 && <mesh geometry={PLAN_SOL} material={mA} position={add(p, [0, 0.05, 0])} scale={7 * s} renderOrder={2} />}
			<Sprites forme="fumee" items={fum} t={age} melange="alpha" />
			<Eclats5 p={add(p, [0, 0.3, 0])} age={age} n={10} vitesse={8 * s} taille={0.3 * s} dur={1.1} seed={seed} mat={mDebris} />
			<Sprites forme="langue" items={langues} t={age + seed} />
			<Sprites forme="braise" items={braises} t={age} emissif={2.2} />
			<Sprites forme="doux" items={lueurs} t={age} melange="additif" emissif={age < 0.07 ? 3 : 1.6} />
			{L > 1 && <LumFX p={add(p, [0, 1.6 * s, 0])} c={age < 0.07 ? "#fff0d0" : "#ff8a30"} i={L} portee={24} />}
		</group>
	);
};

// ================================================================ 3. trajectoire-fantôme « souvenir »
const FANT_T = ["#d8fcff", "#1238c8", "#5ac8ff"];
/** Ce que Kael « voit » avant le vrai coup : boule fantôme bleu glacé (contour net d'hologramme, intérieur vide à lignes de
 *  balayage, glitch, dédoublement décalé), qui file de `de` à `vers` (même trajet que la vraie : `arc`, `vitesse`) et sème un
 *  pointillé lumineux le long de la trajectoire ; à l'arrivée, cible au sol. `age` = s depuis le départ du fantôme (la vraie boule
 *  part ~0,4 s après) ; `fin` = âge où le pointillé s'efface (défaut : arrivée + 0,6 s) ; `sol` = hauteur du sol pour la cible. */
export const TrajFantomeDV: React.FC<{de: V3; vers: V3; age: number; vitesse?: number; arc?: number; s?: number; fin?: number; k?: number; sol?: number | null}> = ({de, vers, age, vitesse = 25, arc = 0, s = 1, fin, k = 1, sol = 0}) => {
	const T = dureeVol(de, vers, vitesse, arc), F = fin ?? T + 0.6;
	if (age < 0 || age > F + 0.35 || k <= 0) return null;
	const kf = k * (1 - lis((age - F) / 0.35));
	const tetes: Spr[] = [], tirets: Spr[] = [], anneaux: Spr[] = [];
	const u = cl(age / T), vel = (uu: number) => nrm(sub(trajet(de, vers, arc, cl(uu + 0.01)), trajet(de, vers, arc, cl(uu - 0.01))));
	// pointillé : un tiret tous les ~1,1, qui s'allume au passage du fantôme et pulse doucement
	const Ltot = Math.hypot(...sub(vers, de)), n = Math.max(4, Math.round(Ltot / 1.1));
	for (let i = 0; i < n; i++) {
		const ui = (i + 0.5) / n;
		if (ui > u) break;
		const ai = (u - ui) * T, pop = dos(cl(ai / 0.08), 1.6);
		tirets.push({p: trajet(de, vers, arc, ui), w: 0.62 * s * pop, h: 0.2 * s * pop, dir: vel(ui), a: kf * (0.75 + 0.25 * Math.sin(age * 12 - i * 0.9)), g: i});
	}
	// tête fantôme + double décalé
	if (age <= T + 0.12) {
		const kt = kf * (1 - cl((age - T) / 0.12)), p = trajet(de, vers, arc, u), d = vel(u);
		const p2 = add(trajet(de, vers, arc, cl(u - 0.05 / T)), [0, 0.16 * s, 0]);
		tetes.push({p: p2, w: 3.6 * s, h: 2.1 * s, dir: d, a: kt * 0.45, g: 3.7, biais: 0});
		tetes.push({p, w: 3.6 * s, h: 2.1 * s, dir: d, a: kt, g: 1.1, biais: 0.05});
	}
	// cible au sol à l'arrivée
	if (sol !== null && age > T - 0.1) {
		const a = age - (T - 0.1), c = [vers[0], (sol ?? 0) + 0.06, vers[2]] as V3;
		for (let j = 0; j < 2; j++) {const aj = a - j * 0.12; if (aj > 0) anneaux.push({p: c, w: (1 + aj * 5) * s, h: (1 + aj * 5) * s, c: FANT_T[2], a: kf * (1 - cl(aj / 0.7)), q: 0.12, rot: 0});}
	}
	return (
		<group>
			<Sprites forme="tiret" items={tirets} t={age} melange="alpha" teintes={["#ffffff", "#8ae6ff", "#1a46c0"]} ordre={9} />
			<Sprites forme="fantome" items={tetes} t={age} melange="alpha" teintes={FANT_T} ordre={10} />
			{anneaux.length > 0 && <group rotation={[0, 0, 0]}><AnneauxSol items={anneaux} c={FANT_T[2]} /></group>}
		</group>
	);
};
/** Anneaux posés à plat (cibles, ondes) : `w` = diamètre, `a` = opacité, `q` = épaisseur relative. */
const AnneauxSol: React.FC<{items: Spr[]; c: string; emissif?: number}> = ({items, c, emissif = 1.3}) => (
	<>{items.map((s, i) => <mesh key={i} position={s.p} rotation={[-Math.PI / 2, 0, 0]} scale={s.w / 2} renderOrder={8}>
		<ringGeometry args={[1 - (s.q ?? 0.1), 1, 64]} />
		<meshBasicMaterial color={new THREE.Color(c).multiplyScalar(emissif)} transparent opacity={cl(s.a ?? 1)} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} />
	</mesh>)}</>
);

// ================================================================ 4. flamme au poing, extinction en fumée
/** Flamme qui monte au poing de Varen (`p` = poing, monde) : langues debout autour du poing, braises qui montent, lumière.
 *  `age` = s depuis l'allumage (0,18 s avec dépassement). `eteint` = âge où elle s'éteint (devient gris) : les langues se rongent
 *  en 0,35 s, virent au rouge sombre, puis une fumée grise monte ~1,8 s, quelques cendres. `s` ≈ 1 = flamme de ~1,8 de haut. */
export const FlammePoingDV: React.FC<{p: V3; age: number; eteint?: number; s?: number; lumiere?: number; seed?: number}> = ({p, age, eteint, s = 1.3, lumiere = 30, seed = 3}) => {
	const R = useMemo(() => {const r = alea(seed * 53 + 1); return Array.from({length: 200}, () => r());}, [seed]);
	if (age < 0) return null;
	const kb = dos(cl(age / 0.18), 1.6), e = eteint === undefined ? 0 : cl((age - eteint) / 0.35), ae = eteint === undefined ? -1 : age - eteint;
	if (ae > 2.2) return null;
	const langues: Spr[] = [], braises: Spr[] = [], lueurs: Spr[] = [], fum: Spr[] = [];
	if (e < 1) {
		for (let i = 0; i < 7; i++) {
			const th = (i / 7) * Math.PI * 2 + R[i] * 0.5, rr = (i === 0 ? 0 : 0.28) * s;
			const fl = 1 + 0.12 * Math.sin(age * (11 + R[i + 10] * 6) + i * 2);
			const hh = (i === 0 ? 2.0 : 1.1 + R[i + 20] * 0.6) * s * kb * fl * (1 - e * 0.6);
			langues.push({p: add(p, [Math.cos(th) * rr, -0.15 * s, Math.sin(th) * rr]), w: hh, h: hh * 0.75, dir: [Math.cos(th) * 0.18 * (i ? 1 : 0), 1, Math.sin(th) * 0.18 * (i ? 1 : 0)], ancre: 1, g: R[i + 30] * 9, q: 0.05 + e * 0.95, a: 1 - e, biais: i === 0 ? 0.04 : 0});
		}
		lueurs.push({p: add(p, [0, 0.7 * s, 0]), w: 3.2 * s * kb, h: 3.2 * s * kb, c: "#ff8a2a", a: 0.3 * (1 - e)});
		for (let j = 0; j < 14; j++) {
			const L = 0.7 + R[j + 40] * 0.5, a = ((age + R[j + 60] * L) % L), k = a / L;
			if (age < R[j + 60] * 0.3) continue;
			const q = add(p, [(R[j + 80] - 0.5) * 0.6 * s + Math.sin(age * 3 + j) * 0.2 * k, (0.5 + a * 3.2) * s, (R[j + 100] - 0.5) * 0.6 * s]);
			braises.push({p: q, w: 0.22 * s, h: 0.07 * s, dir: [Math.sin(j) * 0.3, 1, 0], c: R[j] < 0.5 ? "#ffc040" : "#ff7020", a: (1 - k) * (1 - e)});
		}
	}
	// extinction : fumée grise qui monte, cendres
	if (ae > 0) {
		for (let j = 0; j < 12; j++) {
			const a = ae - j * 0.05, L = 1.4 + R[j + 120] * 0.5;
			if (a < 0 || a > L) continue;
			const k = a / L;
			const sz = s * (0.5 + 1.2 * Math.sqrt(k));
			fum.push({p: add(p, [(R[j + 130] - 0.5) * 0.5 * s + k * 0.5 * s, (0.4 + a * 1.9) * s, (R[j + 140] - 0.5) * 0.5 * s]), w: sz, h: sz, rot: j, c: [0.2 + 0.06 * k, 0.2 + 0.06 * k, 0.22 + 0.07 * k], a: 1 - lis((k - 0.3) / 0.7), q: Math.exp(-a * 8), g: j * 0.53});
		}
		for (let j = 0; j < 8; j++) {
			const a = ae - R[j + 150] * 0.2, L = 1.2;
			if (a < 0 || a > L) continue;
			braises.push({p: add(p, [(R[j + 160] - 0.5) * 0.8 * s, (0.6 + a * 1.2) * s, (R[j + 170] - 0.5) * 0.8 * s]), w: 0.12 * s, h: 0.08 * s, rot: a * 6 + j, c: "#8a8a90", a: 1 - a / L});
		}
	}
	return (
		<group>
			<Sprites forme="fumee" items={fum} t={age} melange="alpha" />
			<Sprites forme="langue" items={langues} t={age + seed} />
			<Sprites forme="braise" items={braises} t={age} emissif={1.8} />
			<Sprites forme="doux" items={lueurs} t={age} melange="additif" emissif={1.4} />
			{e < 1 && <LumFX p={add(p, [0, 0.9 * s, 0])} c="#ff8a30" i={lumiere * kb * (1 - e) * (0.9 + 0.1 * Math.sin(age * 31))} portee={12} />}
		</group>
	);
};

// ================================================================ 5. pointe d'épée qui traverse la poitrine
/** Lame à section en losange, effilée sur le dernier tiers (de y = 0 à y = 1, pointe en y = 1). */
const geoPointe = (() => {
	const W = 0.26, E = 0.07, sec = (y: number, k: number): THREE.Vector3[] => [new THREE.Vector3(W * k, y, 0), new THREE.Vector3(0, y, E * k), new THREE.Vector3(-W * k, y, 0), new THREE.Vector3(0, y, -E * k)];
	const rings = [sec(0, 1), sec(0.62, 1), sec(1, 0.001)], pos: number[] = [], uv: number[] = [];
	for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) {
		const a = rings[r][i], b = rings[r][(i + 1) % 4], c = rings[r + 1][(i + 1) % 4], d = rings[r + 1][i];
		for (const v of [a, b, c, a, c, d]) {pos.push(v.x, v.y, v.z); uv.push(0.5, v.y);}
	}
	const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
	return g;
})();
// géométrie à enroulement inversé : la coque de contour se dessine en FrontSide (= faces arrière vues de la caméra)
const CONTOUR = new THREE.MeshBasicMaterial({color: "#3a2208", side: THREE.FrontSide});
/** Pointe d'épée d'or qui sort de la poitrine (sans sang) : `p` = point de sortie (repère où on la pose : monde, ou `extraBuste`
 *  avec `local`), `dir` = sens de sortie, `k` 0…1 = longueur sortie (`long` × k), `age` = s depuis la sortie (éclair blanc 2 images,
 *  étoile qui scintille à la pointe, anneau d'or et étincelles au point de sortie, reflet qui glisse le long de la lame). */
export const PointeEpeeDV: React.FC<{p: V3; dir?: V3; k: number; age: number; long?: number; s?: number; lumiere?: number; local?: boolean}> = ({p, dir = [0, 0, 1], k, age, long = 2.2, s = 1, lumiere = 10, local = false}) => {
	const m = useMemo(() => new THREE.MeshStandardMaterial({color: "#f6c84a", emissive: "#9a6410", emissiveIntensity: 0.75, roughness: 0.3, flatShading: true, side: THREE.DoubleSide}), []);
	const R = useMemo(() => {const r = alea(77); return Array.from({length: 80}, () => r());}, []);
	if (k <= 0.001 && age < 0) return null;
	const d = nrm(dir), L = long * s * cl(k), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...d));
	const base = add(p, d, -0.25 * s), tip = add(p, d, L);
	const etoiles: Spr[] = [], lueurs: Spr[] = [], braises: Spr[] = [], anneaux: Spr[] = [];
	if (age >= 0) {
		if (age < 0.07) lueurs.push({p: tip, w: 3.2 * s, h: 3.2 * s, c: "#ffffff", a: 1});
		lueurs.push({p: tip, w: 1.3 * s, h: 1.3 * s, c: "#ffe2a0", a: 0.45});
		const tw = age < 0.3 ? 1.9 - age * 3.5 : 0.85 + 0.18 * Math.sin(age * 9);
		etoiles.push({p: add(tip, d, 0.02), w: tw * s, h: tw * s, rot: 0.2 + age * 0.6, c: "#ffd870", a: 1, biais: 0.1});
		const gl = (age * 1.1) % 1.4;
		if (gl < 1 && k > 0.6) etoiles.push({p: add(add(p, d, L * (0.1 + 0.8 * gl)), d, 0), w: 0.45 * s, h: 0.45 * s, rot: 0.6, c: "#fff2c0", a: Math.sin(gl * Math.PI), biais: 0.08});
		if (age < 0.4) anneaux.push({p: add(p, d, 0.02), w: (0.5 + age * 4) * s, h: (0.5 + age * 4) * s, c: "#ffd060", a: 1 - age / 0.4, q: 0.08});
		for (let i = 0; i < 16; i++) {
			const a = age - R[i] * 0.03, Lv = 0.35 + R[i + 16] * 0.25;
			if (a < 0 || a > Lv) continue;
			const v: V3 = nrm([d[0] + (R[i + 32] - 0.5) * 2.2, d[1] + (R[i + 48] - 0.5) * 2.2, d[2] + (R[i + 64] - 0.5) * 2.2]);
			braises.push({p: add(p, v, a * 5 * s), w: 0.38 * s, h: 0.06 * s, dir: v, c: "#ffd060", a: 1 - a / Lv});
		}
	}
	return (
		<group>
			{L > 0.01 && <mesh geometry={geoPointe} material={m} position={base} quaternion={q} scale={[s, L + 0.25 * s, s]} castShadow />}
			{L > 0.01 && <mesh geometry={geoPointe} material={CONTOUR} position={add(base, d, -0.04 * s)} quaternion={q} scale={[s * 1.16, L + 0.33 * s, s * 1.5]} />}
			<Sprites forme="doux" items={lueurs} t={age} melange="additif" emissif={1.5} local={local} />
			<Sprites forme="anneau" items={anneaux} t={age} melange="additif" emissif={1.6} local={local} />
			<Sprites forme="braise" items={braises} t={age} emissif={2} local={local} />
			<Sprites forme="etoile" items={etoiles} t={age} melange="alpha" emissif={1.5} local={local} ordre={9} />
			{age >= 0 && age < 0.5 && <LumFX p={tip} c="#ffe0a0" i={lumiere * (1 - age / 0.5)} portee={6} />}
		</group>
	);
};

// ================================================================ 6. flash du cristal (gris / bleu / or)
const RANG = {
	gris: {c: "#b8b8c4", f: "#ffffff", e: ["#ffffff", "#c8c8d0", "#70707e"], ray: 0.45, n: 14},
	bleu: {c: "#5aa8ff", f: "#e8f4ff", e: ["#ffffff", "#9ccaff", "#2a6aff"], ray: 0.9, n: 24},
	or: {c: "#ffc23a", f: "#fff6d8", e: ["#ffffff", "#ffe08a", "#e0901a"], ray: 1.0, n: 32},
} as const;
/** Flash du cristal de rang (`p` = centre du cristal, ex. place : [0, 9.5, −8] local) : onde de lumière (deux anneaux face caméra
 *  et un au sol), rayons fins qui tournent, éclats de cristal qui volent, étoiles qui scintillent, lueur brève ; `gris` = flash
 *  terne + cendres qui retombent. `age` = s depuis le flash. Opacités tenues basses : les visages à ≥ 3 du cristal restent lisibles. */
export const FlashCristalDV: React.FC<{p: V3; couleur: "gris" | "bleu" | "or"; age: number; s?: number; sol?: number; lumiere?: number}> = ({p, couleur, age, s = 1, sol = 0, lumiere = 80}) => {
	const C = RANG[couleur];
	const mE = useMemo(() => matFX({teintes: [...C.e], coord: "facette", emissif: couleur === "gris" ? [1.1, 0.95, 0.8] : [1.45, 1.15, 1.0], facettes: 0.3}), [couleur]);
	const R = useMemo(() => {const r = alea(19); return Array.from({length: 200}, () => r());}, []);
	if (age < 0 || age > 2.6) return null;
	const anneaux: Spr[] = [], rayons: Spr[] = [], lueurs: Spr[] = [], etoiles: Spr[] = [], cendres: Spr[] = [], sols: Spr[] = [];
	for (let j = 0; j < 2; j++) {
		const a = age - j * 0.12;
		if (a > 0 && a < 0.6) {const k = a / 0.6, r = (2 + 14 * (1 - Math.pow(1 - k, 3))) * s; anneaux.push({p, w: r, h: r, c: C.c, a: (1 - k) * (j ? 0.6 : 0.9), q: 0.035 + 0.03 * (1 - k)});}
	}
	if (age < 0.9) {const k = age / 0.9, r = (3 + 26 * (1 - Math.pow(1 - k, 2.5))) * s; sols.push({p: [p[0], sol + 0.08, p[2]], w: r, h: r, a: (1 - k) * 0.85, q: 0.05});}
	const env = cl(age / 0.06) * (1 - lis((age - 0.15) / 0.8));
	for (let i = 0; i < C.n; i++) {
		const th = (i / C.n) * Math.PI * 2 + R[i] * 0.3 + age * 0.35, L = (6 + R[i + 20] * 6) * s * (0.6 + 0.4 * cl(age / 0.15));
		rayons.push({p, w: L * 1.3, h: (0.12 + R[i + 40] * 0.2) * s, rot: th, ancre: 1, c: C.c, a: env * C.ray * (0.6 + 0.4 * R[i + 60])});
	}
	if (age < 0.08) lueurs.push({p, w: 8 * s, h: 8 * s, c: C.f, a: 0.75});
	lueurs.push({p, w: 6 * s, h: 6 * s, c: C.c, a: 0.3 * Math.exp(-age * 3)});
	for (let i = 0; i < 12; i++) {
		const a = age - 0.05 - R[i + 80] * 0.5;
		if (a < 0 || a > 0.5) continue;
		const th = R[i + 100] * 6.28, rr = (2 + R[i + 120] * 6) * s;
		etoiles.push({p: add(p, [Math.cos(th) * rr, (R[i + 140] - 0.4) * 7 * s, Math.sin(th) * rr * 0.4 + 0.5]), w: 0.9 * s, h: 0.9 * s, rot: 0.3, c: C.c, a: Math.sin((a / 0.5) * Math.PI)});
	}
	if (couleur === "gris") for (let i = 0; i < 40; i++) {
		const a = age - 0.1 - R[i + 150] * 0.4;
		if (a < 0) continue;
		const th = R[i] * 6.28, rr = (1 + R[i + 30] * 7) * s, y = p[1] + (2 + R[i + 60] * 4) * s - a * 2.2 * s;
		if (y < sol) continue;
		cendres.push({p: [p[0] + Math.cos(th) * rr + Math.sin(a * 3 + i) * 0.3, y, p[2] + Math.sin(th) * rr * 0.6 + 1], w: 0.16 * s, h: 0.1 * s, rot: a * 5 + i, c: "#6a6a72", a: 1 - cl((a - 1.2) / 0.8)});
	}
	return (
		<group>
			<Sprites forme="rayon" items={rayons} t={age} melange="additif" emissif={1.7} />
			<Sprites forme="anneau" items={anneaux} t={age} melange="additif" emissif={1.5} />
			<Sprites forme="doux" items={lueurs} t={age} melange="additif" emissif={1.4} />
			<Sprites forme="etoile" items={etoiles} t={age} melange="alpha" emissif={1.4} ordre={9} />
			<Sprites forme="braise" items={cendres} t={age} melange="alpha" emissif={1} />
			<AnneauxSol items={sols} c={C.c} emissif={1.1} />
			<Eclats5 p={p} age={age - 0.02} n={18} vitesse={11 * s} taille={0.32 * s} dur={1.4} seed={7} mat={mE} />
			{age < 0.8 && <LumFX p={add(p, [0, 0, 2])} c={C.c} i={lumiere * Math.exp(-age * 4)} portee={22} />}
		</group>
	);
};

// ================================================================ 7. gerbe de la fontaine
const EAU_T = ["#ffffff", "#c8f2ff", "#3c9ee0"];
/** Gerbe quand Varen tombe dans le bassin (`p` = point d'entrée à la surface de l'eau) : couronne d'eau en dents qui monte puis
 *  retombe, jet central, gouttes balistiques, embruns, vaguelettes concentriques et écume. `age` = s depuis l'entrée dans l'eau.
 *  `rBassin` limite les vaguelettes (bassin de la place : 4,5) ; `dir` incline la gerbe (sens de la chute). */
export const GerbeFontaineDV: React.FC<{p: V3; age: number; s?: number; rBassin?: number; dir?: V3; seed?: number}> = ({p, age, s = 1, rBassin = 3.0, dir = [0, 0, 0], seed = 4}) => {
	const mC = useMemo(() => matFX({teintes: ["#4aa8e8", "#c4f0ff", "#ffffff"], coord: "dents", seuils: [0.42, 0.78], densite: 15, creux: 0.3, bruit: {echelle: [3, 1], force: 0.3}, defile: [0, -0.8], emissif: [0.95, 1.02, 1.12], lisere: {c: "#ffffff", l: 0.06}, versBord: 0.2}), []);
	const mJ = useMemo(() => matFX({teintes: ["#4aa8e8", "#c4f0ff", "#ffffff"], coord: "dents", seuils: [0.35, 0.75], densite: 4, creux: 0.55, bruit: {echelle: [2, 1], force: 0.2}, defile: [0, -1.2], emissif: [0.95, 1.02, 1.12], lisere: {c: "#ffffff", l: 0.06}, versBord: 0.2}), []);
	const gC = useMemo(() => new THREE.CylinderGeometry(1.0, 0.55, 1, 40, 1, true).translate(0, 0.5, 0), []);
	const gJ = useMemo(() => new THREE.CylinderGeometry(0.12, 0.32, 1, 16, 1, true).translate(0, 0.5, 0), []);
	const R = useMemo(() => {const r = alea(seed * 29 + 3); return Array.from({length: 500}, () => r());}, [seed]);
	if (age < 0 || age > 2.4) return null;
	const inc = new THREE.Euler(dir[2] * 0.35, 0, -dir[0] * 0.35);
	// couronne
	const kc = cl(age / 0.2), hC = (age < 0.2 ? 1 - Math.pow(1 - kc, 2) : 1 - lis((age - 0.25) / 0.6)) * 2.7 * s, rC = (1.1 + 1.2 * Math.sqrt(cl(age / 0.7))) * s;
	regler(mC, {t: age, erosion: lis((age - 0.45) / 0.5)});
	// jet central (Worthington) : monte de 0,3 à 0,6 s, retombe
	const aj = age - 0.28, hJ = aj > 0 ? Math.max(0, Math.sin(cl(aj / 0.75) * Math.PI)) * 3.6 * s : 0;
	regler(mJ, {t: age, erosion: lis((aj - 0.45) / 0.35)});
	const gouttes: Spr[] = [], sols: Spr[] = [], fum: Spr[] = [];
	for (let i = 0; i < 70; i++) {
		const t0 = R[i] * 0.15 + (i % 3 === 0 ? 0.35 : 0), a = age - t0;
		if (a < 0) continue;
		const th = R[i + 70] * Math.PI * 2, rr = (0.8 + R[i + 140] * 0.9) * s, vh = (2 + R[i + 210] * 4.5) * s, vy = (i % 3 === 0 ? 8 + R[i + 280] * 4 : 5 + R[i + 280] * 6) * s;
		const V: V3 = [Math.cos(th) * vh + dir[0] * 3 * s, vy, Math.sin(th) * vh + dir[2] * 3 * s], q = add(add(p, [Math.cos(th) * rr * 0.5, 0.2, Math.sin(th) * rr * 0.5]), V, a);
		q[1] -= 11 * a * a;
		if (q[1] < p[1] - 0.05) continue;
		const sz = (0.24 + R[i + 350] * 0.3) * s;
		gouttes.push({p: q, w: sz * 1.7, h: sz, dir: add(V, [0, -22 * a, 0]), a: 1, g: i});
	}
	for (let j = 0; j < 5; j++) {
		const a = age - 0.05 - j * 0.16;
		if (a < 0 || a > 1.6) continue;
		const r = Math.min(rBassin * 2, (1.0 + a * 3.2) * s * 2);
		sols.push({p: [p[0], p[1] + 0.03, p[2]], w: r, h: r, a: (1 - a / 1.6) * 0.85, q: 0.07});
	}
	for (let j = 0; j < 9; j++) {
		const a = age - 0.05 - R[j + 440] * 0.1, L = 0.9;
		if (a < 0 || a > L) continue;
		const th = (j / 9) * 6.28, k = a / L;
		const sz = s * (0.6 + 0.9 * k);
		fum.push({p: add(p, [Math.cos(th) * (1.0 + k * 1.2) * s, (0.5 + k * 1.0) * s, Math.sin(th) * (1.0 + k * 1.2) * s]), w: sz, h: sz, rot: j, c: [0.92, 0.97, 1.0], a: 0.9 * (1 - lis((k - 0.1) / 0.9)), g: j * 0.9});
	}
	const ecume = 1 - lis((age - 0.4) / 1.2);
	return (
		<group>
			<group position={p} rotation={inc}>
				{hC > 0.02 && <mesh geometry={gC} material={mC} scale={[rC, hC, rC]} renderOrder={3} />}
				{hJ > 0.05 && <mesh geometry={gJ} material={mJ} scale={[s, hJ, s]} renderOrder={3} />}
				{hJ > 0.4 && <mesh position={[0, hJ + 0.15 * s, 0]} scale={0.3 * s} material={matUni("#e8faff", 0.2, 0, 0.3)}><icosahedronGeometry args={[1, 1]} /></mesh>}
			</group>
			{ecume > 0.01 && <mesh position={add(p, [0, 0.04, 0])} rotation={[-Math.PI / 2, 0, 0]} scale={(1.4 + age * 1.5) * s} renderOrder={2}>
				<circleGeometry args={[1, 32]} /><meshBasicMaterial color="#f4fbff" transparent opacity={0.8 * ecume} depthWrite={false} toneMapped={false} />
			</mesh>}
			<AnneauxSol items={sols} c="#ffffff" emissif={1} />
			<Sprites forme="fumee" items={fum} t={age} melange="alpha" />
			<Sprites forme="goutte" items={gouttes} t={age} teintes={EAU_T} emissif={1.05} />
		</group>
	);
};

// ================================================================ 8. village en feu de nuit (décor complet)
type P = Partial<Eclairage4Props>;
/** Repères du village en feu (coordonnées LOCALES, origine `O`) : `mine` = entrée de la mine sur la colline (Kael de dos devant,
 *  regard vers −z) ; vues prêtes (`loin` depuis la mine, Kael minuscule à gauche ; `moyen` ; `rue` au milieu des maisons). */
export const VILLAGE_FEU = {
	O: [27000, 0, 0] as V3,
	mine: [-6, 17.4, 66] as V3,
	kael: [-8.4, 17.4, 47.6] as V3,
	vues: {
		loin: {de: [-5.2, 27, 64.0] as V3, vers: [-2, 8, 0] as V3, fov: 50},
		moyen: {de: [30, 22, 30] as V3, vers: [0, 4, -6] as V3, fov: 40},
		rue: {de: [1.5, 3.2, 22] as V3, vers: [-1, 7.5, -8] as V3, fov: 52},
	},
};
/** Éclairage de nuit du village en feu : ciel bleu nuit qui vire à l'orange sur l'horizon, lune froide de côté, rebond orange. */
export const ECL_VILLAGE_FEU: P = {
	amb: "nuit", ciel: [[0, "#040616"], [0.5, "#120c34"], [0.8, "#4a1a3a"], [0.93, "#b4361e"], [1, "#ff7a2a"]], brume: ["#3a1a26", 70, 300], hemi: ["#5a5aa8", "#5a2a10", 0.55],
	soleil: {c: "#9aaaff", i: 1.1, dir: [-14, 22, 10], ombre: 60} as P["soleil"], face: {c: "#ffc890", i: 1.2, az: 0, el: 8} as P["face"], etal: {expo: 1.12, sat: 0.08},
};
type MaisonF = {x: number; z: number; ry: number; w: number; h1: number; h2: number; d: number; enduit: string; seed: number; feu: number};
const hauteurSol = (x: number, z: number) => 20 * Math.exp(-((x + 6) ** 2) / 900 - ((z - 72) ** 2) / 260) + 3 * Math.exp(-((x - 40) ** 2) / 700 - ((z - 55) ** 2) / 500);
/** Ajoute une maison à colombages (rez, étage en encorbellement, toit de tuiles) et renvoie ses fenêtres et son faîtage (monde local). */
const ajouteMaisonF = (l: Lot, m: MaisonF, M: Record<string, THREE.Material>) => {
	const r = alea(m.seed), c = Math.cos(m.ry), s = Math.sin(m.ry);
	const P = (x: number, y: number, z: number): V3 => [m.x + x * c + z * s, y, m.z - x * s + z * c];
	const Rt = (rx = 0, rz = 0): V3 => [rx, m.ry, rz];
	const {w, h1, h2, d} = m, mur = M["enduit-" + m.enduit], bois = M.poutre, brule = m.feu > 0;
	l.add(M.soubas, boite(w, h1, d), P(0, h1 / 2, 0), Rt());
	l.add(mur, boite(w + 0.8, h2, d + 0.8), P(0, h1 + h2 / 2, 0), Rt());
	l.add(bois, boite(w + 1.0, 0.4, d + 1.0), P(0, h1 + 0.2, 0), Rt());
	const zf = d / 2 + 0.45, n = Math.max(3, Math.round(w / 1.9));
	for (let i = 0; i <= n; i++) l.add(bois, boite(0.32, h2, 0.2), P(-w / 2 - 0.4 + (i * (w + 0.8)) / n, h1 + h2 / 2, zf), Rt());
	for (const y of [h1 + h2 * 0.45, h1 + h2 - 0.15]) l.add(bois, boite(w + 0.8, 0.28, 0.22), P(0, y, zf + 0.01), Rt());
	for (let i = 0; i < n; i++) if (i % 2 === 0) {const x0 = -w / 2 - 0.4 + ((i + 0.5) * (w + 0.8)) / n, L = Math.hypot((w + 0.8) / n, h2 * 0.45); l.add(bois, boite(L, 0.22, 0.18), P(x0, h1 + h2 * 0.23, zf + 0.02), Rt(0, Math.atan2(h2 * 0.45, (w + 0.8) / n) * (i % 4 ? 1 : -1)));}
	const fen: {p: V3; n: V3}[] = [], nf = Math.max(2, Math.floor(w / 3)), nrmF: V3 = [s, 0, c];
	for (let i = 0; i < nf; i++) {
		const x = -w / 2 + ((i + 0.5) * w) / nf, y = h1 + h2 * 0.62, feuF = brule && r() < 0.8;
		l.add(feuF ? M.braise : M.vitre, boite(1.2, 1.5, 0.1), P(x, y, zf + 0.05), Rt());
		l.add(bois, boite(1.5, 0.18, 0.3), P(x, y - 0.85, zf + 0.12), Rt());
		if (feuF) fen.push({p: P(x, y + 0.6, zf + 0.25), n: nrmF});
	}
	const xp = -w / 4;
	l.add(brule ? M.braise : M.porte, boite(1.6, 2.9, 0.15), P(xp, 1.45, d / 2 + 0.05), Rt());
	if (brule) fen.push({p: P(xp, 2.7, d / 2 + 0.3), n: nrmF});
	const pente = 0.66, demi = (d + 1.6) / 2, L = demi / Math.cos(pente), ht = demi * Math.tan(pente), y0 = h1 + h2;
	for (const k of [-1, 1]) l.add(M.tuile, boite(w + 1.6, 0.35, L + 0.2), P(0, y0 + ht / 2, k * demi / 2), Rt(k * pente));
	const pig = new THREE.Shape([new THREE.Vector2(-(d + 0.8) / 2, 0), new THREE.Vector2((d + 0.8) / 2, 0), new THREE.Vector2(0, ht * 0.95)]);
	const gp = new THREE.ExtrudeGeometry(pig, {depth: 0.3, bevelEnabled: false});
	for (const k of [-1, 1]) l.add(mur, gp, P(k * (w / 2 + 0.25), y0, 0), [0, m.ry + Math.PI / 2, 0]);
	l.add(M.soubas, boite(0.9, 2.4, 0.9), P(w * 0.25, y0 + ht * 0.7, -d * 0.15), Rt());
	const faite: V3[] = Array.from({length: 5}, (_, i) => P(-w / 2 + (i + 0.5) * w / 5, y0 + ht - 0.1, 0));
	return {fen, faite, centre: P(0, y0 + ht, 0)};
};
const PLAN_VF: MaisonF[] = (() => {
	const r = alea(404), out: MaisonF[] = [], ends = ["#e8d8b8", "#ece2d0", "#e2cfae", "#d8c0a0"];
	// rue principale orientée en z (maisons face à la rue), puis quelques maisons éparses autour de la place
	for (const cote of [-1, 1]) {
		let z = 26;
		while (z > -38) {
			const w = 7.5 + Math.floor(r() * 3), d = 8, h1 = 4 + r(), h2 = 4.4 + r() * 2;
			out.push({x: cote * (6 + d / 2), z: z - w / 2, ry: cote < 0 ? Math.PI / 2 : -Math.PI / 2, w, h1, h2, d, enduit: ends[Math.floor(r() * 4)], seed: Math.floor(r() * 999), feu: r() < 0.72 ? 1 : 0});
			z -= w + 1.2 + r() * 2;
		}
	}
	for (const [x, z, ry] of [[-26, -8, 0.4], [24, -14, -0.5], [-22, 18, 1.2], [28, 12, -1.3], [-4, -50, 0.1], [12, -46, -0.2]] as [number, number, number][]) {
		out.push({x, z, ry, w: 8 + r() * 2, h1: 4.2, h2: 4.6 + r() * 1.5, d: 8, enduit: ends[Math.floor(r() * 4)], seed: Math.floor(r() * 999), feu: r() < 0.6 ? 1 : 0});
	}
	return out;
})();
/** Village de maisons à colombages qui brûle la nuit : flammes qui sortent des fenêtres, des portes et des toits, colonnes de
 *  fumée épaisse éclairées par en dessous qui montent et dérivent, braises qui montent, lueur orange sur le ciel, colline de la mine
 *  avec son entrée étayée (`VILLAGE_FEU.mine`). À poser à `VILLAGE_FEU.O` ; lumière `ECL_VILLAGE_FEU`. `k` 0…1 = force de
 *  l'incendie (0,4 = début), `t` en secondes, `lumieres` = nombre de foyers éclairants (≤ 8). */
export const VillageEnFeu: React.FC<{t: number; k?: number; lumieres?: number; mine?: boolean}> = ({t, k = 1, lumieres = 7, mine = true}) => {
	const {lots, foyers} = useMemo(() => {
		const M: Record<string, THREE.Material> = {
			poutre: matJeu("vf-poutre", bois2("vf-poutre", "#2a1a10", 3), 2, {rug: 0.85}),
			soubas: matJeu("vf-soubas", pierre2("vf-soubas", ["#8a7c6a", "#9a8c78", "#7a6c5c"], "#2a2420", 4), 3),
			porte: matJeu("vf-porte", bois2("vf-porte", "#4a2a14", 5), [1.6, 2.9]),
			vitre: matUni("#1a2438", 0.2, 0.2), braise: matLumi("#ff6a1c", 1.9),
			tuile: matJeu("vf-tuile", tuiles("vf", "#7a3a24"), 3),
		};
		for (const e of ["#e8d8b8", "#ece2d0", "#e2cfae", "#d8c0a0"]) M["enduit-" + e] = matJeu(`vf-enduit-${e}`, enduit(`vf-${e}`, e), 4, {rug: 0.95});
		const l = new Lot(), F: {fen: {p: V3; n: V3}[]; faite: V3[]; centre: V3; seed: number}[] = [];
		for (const m of PLAN_VF) {const f = ajouteMaisonF(l, m, M); if (m.feu) F.push({...f, seed: m.seed});}
		// entrée de la mine : cadre étayé, trou noir, rails
		if (true) {
			const [mx, my, mz] = VILLAGE_FEU.mine, b = M.poutre;
			for (const k2 of [-1, 1]) l.add(b, boite(0.6, 5, 0.6), [mx + k2 * 2.4, my + 2.3, mz], [0, 0, k2 * 0.05]);
			l.add(b, boite(6, 0.7, 0.9), [mx, my + 4.9, mz], [0, 0, 0]);
			const roc = matUni("#2a2624", 1);
			for (const k2 of [-1, 1]) l.add(roc, boite(1.4, 5.4, 9), [mx + k2 * 3.1, my + 2.2, mz + 4.4], [0, 0, 0]);
			l.add(roc, boite(7.6, 1.6, 9), [mx, my + 5.6, mz + 4.4], [0, 0, 0]);
			l.add(matUni("#050405", 1), boite(6, 6, 0.5), [mx, my + 2.5, mz + 9], [0, 0, 0]);
			l.add(roc, boite(10, 16, 22), [mx - 1.5, my - 8, mz - 10], [0, 0, 0]);
			for (const z2 of [2.5, 5.5]) {for (const k2 of [-1, 1]) l.add(b, boite(0.45, 4.8, 0.45), [mx + k2 * 2.2, my + 2.4, mz + z2], [0, 0, 0]); l.add(b, boite(4.8, 0.5, 0.6), [mx, my + 4.8, mz + z2], [0, 0, 0]);}
			for (const k2 of [-0.7, 0.7]) l.add(matUni("#5a5a60", 0.5, 0.7), boite(0.12, 0.12, 9), [mx + k2, my + 0.06, mz - 3], [0, 0, 0]);
		}
		return {lots: l.fusion(), foyers: F};
	}, []);
	const sol = useMemo(() => {
		const g = new THREE.PlaneGeometry(420, 420, 120, 120).rotateX(-Math.PI / 2), p = g.getAttribute("position");
		for (let i = 0; i < p.count; i++) p.setY(i, hauteurSol(p.getX(i), p.getZ(i)) - 0.02);
		g.computeVertexNormals();
		return g;
	}, []);
	const R = useMemo(() => {const r = alea(808); return Array.from({length: 3000}, () => r());}, []);
	const feu: Spr[] = [], braises: Spr[] = [], lueurs: Spr[] = [], fumV: Spr[] = [];
	foyers.forEach((f, h) => {
		const kk = k * (0.75 + 0.25 * R[h]);
		f.fen.forEach((w, i) => {
			const hh = (3.0 + R[h * 7 + i] * 1.8) * kk * (1 + 0.1 * Math.sin(t * 9 + i + h));
			feu.push({p: add(w.p, w.n, 0.2), w: hh, h: hh * 0.62, dir: nrm([w.n[0] * 0.35, 1, w.n[2] * 0.35]), ancre: 1, g: (h * 13 + i) * 0.37, q: 0.15 + R[h * 5 + i] * 0.25, biais: 0.05});
		});
		f.faite.forEach((q, i) => {
			if (R[h * 11 + i + 300] > 0.45 + 0.5 * kk) return;
			const hh = (5 + R[h * 11 + i + 600] * 5.5) * kk * (1 + 0.08 * Math.sin(t * 7 + i * 2 + h));
			feu.push({p: add(q, [0, -0.4, 0]), w: hh, h: hh * 0.7, dir: [0.12, 1, 0], ancre: 1, g: (h * 7 + i) * 0.53, q: 0.1, biais: 0.02});
		});
		lueurs.push({p: add(f.centre, [0, 1, 0]), w: 22 * kk, h: 22 * kk, c: "#ff6a1a", a: 0.18});
		// colonne de fumée : bouffées qui montent en boucle, dérivent avec le vent (+x), éclairées par en dessous
		const pan: Spr[] = [];
		for (let j = 0; j < 28; j++) {
			const u = (t * 0.045 + j / 28 + R[h * 3 + j + 900] * 0.02) % 1, y = f.centre[1] + 0.5 + u * 55;
			const sz = (4 + u * 20) * (0.8 + 0.4 * R[h * 20 + j + 1200]) * (0.6 + 0.4 * kk);
			pan.push({p: [f.centre[0] + Math.pow(u, 1.6) * 30 + Math.sin(u * 7 + h) * 2 * u, y, f.centre[2] + Math.sin(u * 5 + h * 2) * 2], w: sz, h: sz, rot: j * 1.7 + h,
				c: [0.03 + u * 0.03, 0.026 + u * 0.03, 0.032 + u * 0.035], a: 0.95 * (1 - lis((u - 0.55) / 0.45)) * lis(u / 0.05), q: Math.pow(1 - u, 5) * kk, g: (h * 28 + j) * 0.29});
		}
		fumV.push(...pan.reverse());
		// braises qui montent en tourbillonnant
		for (let j = 0; j < 26; j++) {
			const L = 3 + R[h * 26 + j + 1500] * 2.5, u = ((t + R[h * 26 + j + 2100] * L) % L) / L;
			const v: V3 = [1.5 + Math.sin(j) * 1.2, 6 + R[j + 2700] * 3, Math.cos(j * 1.3) * 1.2];
			const q = add(add(f.centre, [(R[h + j + 2800] - 0.5) * 6, -1.5, (R[h * 2 + j + 2850] - 0.5) * 5]), v, u * L);
			q[0] += Math.sin(u * 12 + j) * 1.2;
			braises.push({p: q, w: 0.5, h: 0.12, dir: v, c: R[j + 2900] < 0.5 ? "#ffc040" : "#ff6a18", a: (1 - u) * (0.5 + 0.5 * Math.sin(t * 13 + j * 3) ** 2)});
		}
	});
	lueurs.push({p: [0, 18, -30], w: 190, h: 70, c: "#ff4a14", a: 0.35 * k});
	const nl = Math.min(lumieres, foyers.length);
	return (
		<group>
			<Maillages lot={lots} />
			<mesh geometry={sol} receiveShadow><meshStandardMaterial color="#26302a" roughness={1} /></mesh>
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -6]} receiveShadow><planeGeometry args={[8, 80]} /><meshStandardMaterial color="#3a3430" roughness={1} /></mesh>
			<Collines centre={[0, 0, 0]} r0={150} r1={260} haut={40} couleurs={["#141a24", "#1a2028", "#10141c", "#202630"]} seed={7} />
			<CielEtoile centre={[0, 0, 0]} r={380} n={160} seed={5} t={t} />
			<Lune p={[-160, 120, -260]} d={22} />
			<Sprites forme="langue" items={feu} t={t} />
			<Sprites forme="fumee" items={fumV} t={t} melange="alpha" />
			<Sprites forme="braise" items={braises} t={t} emissif={2.2} />
			<Sprites forme="doux" items={lueurs} t={t} melange="additif" emissif={1.2} />
			{foyers.slice(0, nl).map((f, i) => <LumFX key={i} p={add(f.centre, [0, -2, 3])} c="#ff7a2a" i={260 * k * (0.85 + 0.15 * Math.sin(t * (7 + i) + i * 2))} portee={34} />)}
			{mine && <LumFX p={add(VILLAGE_FEU.mine, [0, 3, -3])} c="#ffb060" i={18} portee={8} />}
		</group>
	);
};
