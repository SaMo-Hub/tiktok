// Effets t4, option 1 (FX5, 15/12/2026) : tout en code, technique des effets d'anime des jeux.
// - Formes à facettes ou plates modelées en code (cartes de flamme, anneaux, cristaux, rochers, rubans).
// - Matériau commun `matFX` (ShaderMaterial maison) : dégradé en 2-3 aplats francs selon une coordonnée (UV, rayon, profil
//   de flamme, facette, alvéoles), déformé par une texture de bruit qui défile (générée en code, aucun fichier), érosion par
//   seuil animé sur le bruit avec liseré clair au bord rongé, émissif par aplat pour le halo (Bloom d'Eclairage4).
// - Timing franc : `vie(age, dur)` = naissance en 3-6 images avec dépassement, tenue, puis érosion.
// - Chaque effet éclaire la scène (`Point` d'Archi4 de sa couleur, qui suit l'intensité) : la clé auto d'Eclairage4 la reprend.
// FX4.tsx reste intact (épisode « La lanterne noire »).
import React, {useMemo} from "react";
import * as THREE from "three";
import {useFrame, useThree} from "@react-three/fiber";
import {alea, halo} from "./Tex4";
import type {V3} from "./Decor4";
import {ADDITIF, Point} from "./Archi4";

const cl = THREE.MathUtils.clamp;
const rad = THREE.MathUtils.degToRad;

// ---------------------------------------------------------------- texture de bruit (générée une fois, répétable)
/** 256 × 256 RGBA, répétable : R = fbm (nuages), G = cellules (Voronoi F1 inversé), B = filaments (bruit étiré en x),
 *  A = bords de cellules (F2 − F1 : petit sur les fissures). */
let BRUIT: THREE.DataTexture | null = null;
export const texBruit = () => {
	if (BRUIT) return BRUIT;
	const N = 256, d = new Uint8Array(N * N * 4), r = alea(4242);
	const grille = (P: number) => Array.from({length: P * P}, () => r());
	const valeur = (g: number[], P: number, x: number, y: number) => {
		const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
		const at = (i: number, j: number) => g[((j % P) + P) % P * P + ((i % P) + P) % P];
		const a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), e = at(xi + 1, yi + 1);
		return a + (b - a) * sx + (c - a) * sy + (a - b - c + e) * sx * sy;
	};
	const oct = [4, 8, 16, 32].map((P) => ({P, g: grille(P)}));
	const filP = [{px: 16, py: 2}, {px: 32, py: 4}, {px: 64, py: 4}].map((o) => ({...o, g: Array.from({length: o.px * o.py}, () => r())}));
	const valXY = (g: number[], px: number, py: number, x: number, y: number) => {
		const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
		const at = (i: number, j: number) => g[((j % py) + py) % py * px + ((i % px) + px) % px];
		const a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), e = at(xi + 1, yi + 1);
		return a + (b - a) * sx + (c - a) * sy + (a - b - c + e) * sx * sy;
	};
	const C = 8, pts = Array.from({length: C * C}, () => [r(), r()]);
	for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
		const u = x / N, v = y / N;
		let f = 0, amp = 0.5, tot = 0;
		for (const o of oct) {f += valeur(o.g, o.P, u * o.P, v * o.P) * amp; tot += amp; amp *= 0.5;}
		f /= tot;
		let fil = 0, af = 0.55, tf = 0;
		for (const o of filP) {fil += valXY(o.g, o.px, o.py, u * o.px, v * o.py) * af; tf += af; af *= 0.5;}
		fil /= tf;
		const cx = u * C, cy = v * C, ix = Math.floor(cx), iy = Math.floor(cy);
		let d1 = 9, d2 = 9;
		for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
			const gx = ix + i, gy = iy + j, p = pts[((gy % C) + C) % C * C + ((gx % C) + C) % C];
			const dx = gx + p[0] - cx, dy = gy + p[1] - cy, dd = Math.hypot(dx, dy);
			if (dd < d1) {d2 = d1; d1 = dd;} else if (dd < d2) d2 = dd;
		}
		const k = (y * N + x) * 4;
		d[k] = cl(Math.round((f - 0.5) * 1.9 * 255 + 128), 0, 255);
		d[k + 1] = cl(Math.round((1 - d1 * 1.3) * 255), 0, 255);
		d[k + 2] = cl(Math.round((fil - 0.5) * 2.0 * 255 + 128), 0, 255);
		d[k + 3] = cl(Math.round((d2 - d1) * 1.6 * 255), 0, 255);
	}
	const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat);
	t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true;
	t.needsUpdate = true;
	BRUIT = t;
	return t;
};

// ---------------------------------------------------------------- matériau d'effet commun
/** Coordonnée du dégradé : `v`/`u` (UV), `rayon` (centre des UV), `fresnel` (cœur face caméra : tubes), `flamme` (carte de
 *  flamme : silhouette à langues), `dents` (mur ou anneau en dents de scie), `etoile` (rayon d'une forme plane centrée),
 *  `facette` (orientation de la facette : cristaux), `alveoles` (cellules 3D sur une sphère). */
export type CoordFX = "v" | "u" | "rayon" | "fresnel" | "flamme" | "dents" | "etoile" | "facette" | "alveoles";
const MODES: Record<CoordFX, number> = {v: 0, u: 1, rayon: 2, fresnel: 3, flamme: 4, dents: 5, etoile: 6, facette: 7, alveoles: 8};
export type OptFX = {
	/** 2 ou 3 teintes, du cœur (coordonnée 0) au bord (1) */ teintes: string[];
	/** frontières entre aplats (défaut [0,4, 0,72]) */ seuils?: [number, number];
	coord?: CoordFX;
	/** bruit : canal (0 nuages, 1 cellules, 2 filaments, 3 fissures), échelle, force de déformation du dégradé, `monde` = coordonnées monde, `tourne` = u/v échangés */
	bruit?: {canal?: number; echelle?: [number, number]; force?: number; monde?: boolean; tourne?: boolean};
	/** défilement du bruit (unités d'UV par seconde) */ defile?: [number, number];
	/** érosion de départ (0 = entier) ; `versBord` : part du dégradé (0 = bruit seul, 1 = du bord vers le cœur) */ erosion?: number; versBord?: number;
	/** liseré du bord rongé : couleur et largeur (en seuil) */ lisere?: {c: string; l?: number};
	/** émission par aplat (cœur, milieu, bord) : > 1,1 = halo */ emissif?: [number, number, number] | number;
	/** ombrage des facettes (0-1) et direction de lumière fixe (monde) */ facettes?: number; lumiere?: V3;
	/** fissures (canal 3) : seuil, couleur, échelle ; `seules` = ne garder que les fissures */ veines?: {seuil: number; c: string; echelle?: number; seules?: boolean};
	/** densité des dents (mode `dents`, entier si anneau) ou des alvéoles */ densite?: number;
	/** coupe la forme au-delà de la coordonnée 1 (défaut : vrai pour flamme, dents, rayon, etoile) */ coupe?: boolean;
	/** mode `dents` : effiler les deux bouts (mur) ; `creux` = hauteur du creux entre deux dents (0-1, défaut 0,38) */ bouts?: boolean; creux?: number;
	double?: boolean; graine?: number;
};
const VS = /* glsl */ `
varying vec2 vUv; varying vec3 vW; varying vec3 vN; varying vec3 vV; varying vec3 vO;
void main() {
	vUv = uv; vO = position;
	vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz;
	vec4 mv = viewMatrix * w;
	vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
	gl_Position = projectionMatrix * mv;
}`;
const FS = /* glsl */ `
uniform sampler2D uB; uniform float uT; uniform vec2 uEch; uniform vec2 uDef; uniform vec2 uGr;
uniform int uMode; uniform int uCanal; uniform float uDist; uniform float uMonde; uniform float uTourne;
uniform vec3 uC0; uniform vec3 uC1; uniform vec3 uC2; uniform vec3 uCL; uniform vec3 uE; uniform vec2 uS;
uniform float uEro; uniform float uLis; uniform float uEroG; uniform float uFac; uniform vec3 uLum;
uniform float uCoupe; uniform float uRev; uniform float uBalai; uniform float uBouts; uniform float uDens;
uniform float uCreux; uniform float uVeine; uniform vec3 uCV; uniform float uSeulV; uniform float uEchV; uniform float uK;
varying vec2 vUv; varying vec3 vW; varying vec3 vN; varying vec3 vV; varying vec3 vO;
float canal(vec4 b, int c) {return c == 0 ? b.r : c == 1 ? b.g : c == 2 ? b.b : b.a;}
vec3 h3(vec3 p) {p = vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6))); return fract(sin(p) * 43758.5453);}
vec2 vor3(vec3 x) {
	vec3 i = floor(x), f = fract(x); float d1 = 8.0, d2 = 8.0;
	for (int a = -1; a <= 1; a++) for (int b = -1; b <= 1; b++) for (int c = -1; c <= 1; c++) {
		vec3 g = vec3(float(a), float(b), float(c)); vec3 r = g + h3(i + g) - f; float d = dot(r, r);
		if (d < d1) {d2 = d1; d1 = d;} else if (d < d2) d2 = d;
	}
	return vec2(sqrt(d1), sqrt(d2));
}
void main() {
	vec2 q = mix(vUv, vec2(vW.x + vW.z * 0.73, vW.y) * 0.08, uMonde);
	if (uTourne > 0.5) q = q.yx;
	float n1 = canal(texture2D(uB, q * uEch + uGr + uDef * uT), uCanal);
	float n2 = canal(texture2D(uB, q * uEch * 2.0 + uGr * 1.7 + vec2(0.31, 0.77) + uDef * uT * 1.37), uCanal);
	float n = n1 * 0.62 + n2 * 0.38;
	float x = vUv.x, y = vUv.y, g = 0.0;
	vec3 Nf = normalize(cross(dFdx(vW), dFdy(vW)));
	if (uMode == 0) g = y;
	else if (uMode == 1) g = x;
	else if (uMode == 2) g = length(vUv - 0.5) * 2.0;
	else if (uMode == 3) g = 1.0 - abs(dot(normalize(vN), normalize(vV)));
	else if (uMode == 4) {
		float ax = abs(x - 0.5) * 2.0;
		float xs = x + (y * y) * (n1 - 0.5) * 0.5;
		float tri = abs(fract(xs * uDens + uGr.x) - 0.5) * 2.0;
		float hn = texture2D(uB, vec2(xs * 0.5, 0.61) + uGr + vec2(0.0, -uT * 0.3)).r;
		float dome = pow(max(1.0 - ax * ax, 0.0), 0.75);
		float hg = 0.62 * dome * mix(0.5, 1.0, pow(tri, 1.3) * 0.65 + hn * 0.35);
		g = y / max(hg, 0.001) * 0.62 + ax * 0.4;
	} else if (uMode == 5) {
		float tri = abs(fract(x * uDens + n1 * 0.45) - 0.5) * 2.0;
		float hn = texture2D(uB, vec2(x * max(1.0, floor(uDens * 0.25)), 0.37) + uGr + vec2(0.0, -uT * 0.35)).r;
		float hg = mix(uCreux, 1.0, tri * 0.6 + hn * 0.4);
		hg *= mix(1.0, smoothstep(0.0, 0.07, x) * smoothstep(1.0, 0.93, x), uBouts);
		hg *= clamp((uBalai - x) * 9.0, 0.0, 1.0);
		g = y / max(hg, 0.001);
	} else if (uMode == 6) g = length(vUv);
	else if (uMode == 7) g = 0.5 - dot(Nf, normalize(uLum)) * 0.5 + y * 0.22;
	else if (uMode == 8) {vec2 v = vor3(normalize(vO) * uDens + vec3(0.0, uT * 0.25, 0.0)); g = max(v.x * 1.25, 1.0 - smoothstep(0.03, 0.11, v.y - v.x));}
	g += (n - 0.5) * uDist;
	if (uCoupe > 0.5 && g > 1.0) discard;
	if (g > uRev) discard;
	float fw = fwidth(g) * 0.7 + 0.0005;
	float b1 = smoothstep(uS.x - fw, uS.x + fw, g), b2 = smoothstep(uS.y - fw, uS.y + fw, g);
	vec3 col = mix(mix(uC0 * uE.x, uC1 * uE.y, b1), uC2 * uE.z, b2);
	if (uFac > 0.0) {float d = dot(Nf, normalize(uLum)); col *= mix(1.0, d > 0.3 ? 1.0 : (d > -0.25 ? 0.84 : 0.7), uFac);}
	if (uVeine > 0.0) {
		float vv = texture2D(uB, q * uEchV + uGr).a;
		if (vv < uVeine) col = uCV; else if (uSeulV > 0.5) discard;
	}
	if (uEro > 0.0) {
		float ne = texture2D(uB, q * uEch * 0.85 + uGr * 0.5 + uDef * uT * 0.2).r;
		float ee = mix(ne, 1.0 - clamp(g, 0.0, 1.0), uEroG);
		if (ee < uEro) discard;
		if (ee < uEro + uLis) col = uCL;
	}
	gl_FragColor = vec4(col * uK, 1.0);
}`;
const lin = (c: string) => new THREE.Color(c);
/** Matériau d'effet (voir OptFX). Uniformes réglables à chaque image par `regler(m, {t, erosion, rev, balai, k})`. */
export const matFX = (o: OptFX): THREE.ShaderMaterial => {
	const T = o.teintes, c2 = T[2] ?? T[1], e = typeof o.emissif === "number" ? [o.emissif, o.emissif, o.emissif] : o.emissif ?? [1.6, 1.2, 1.0];
	const mode = o.coord ?? "v";
	const coupe = o.coupe ?? ["flamme", "dents", "rayon", "etoile"].includes(mode);
	const gr = alea((o.graine ?? 1) * 7 + 3);
	const u = {
		uB: {value: texBruit()}, uT: {value: 0}, uEch: {value: new THREE.Vector2(...(o.bruit?.echelle ?? [1, 1]))}, uDef: {value: new THREE.Vector2(...(o.defile ?? [0, 0]))},
		uGr: {value: new THREE.Vector2(gr(), gr())}, uMode: {value: MODES[mode]}, uCanal: {value: o.bruit?.canal ?? 0}, uDist: {value: o.bruit?.force ?? 0},
		uMonde: {value: o.bruit?.monde ? 1 : 0}, uTourne: {value: o.bruit?.tourne ? 1 : 0},
		uC0: {value: lin(T[0])}, uC1: {value: lin(T[1])}, uC2: {value: lin(c2)}, uCL: {value: lin(o.lisere?.c ?? "#ffffff").multiplyScalar(Math.max(e[0], 1.6))},
		uE: {value: new THREE.Vector3(...e)}, uS: {value: new THREE.Vector2(...(o.seuils ?? [0.4, 0.72]))},
		uEro: {value: o.erosion ?? 0}, uLis: {value: o.lisere?.l ?? 0.06}, uEroG: {value: o.versBord ?? 0.3}, uFac: {value: o.facettes ?? 0},
		uLum: {value: new THREE.Vector3(...(o.lumiere ?? [-0.4, 0.8, 0.5]))}, uCoupe: {value: coupe ? 1 : 0}, uRev: {value: 99}, uBalai: {value: 9}, uBouts: {value: o.bouts ? 1 : 0},
		uDens: {value: o.densite ?? 7}, uCreux: {value: o.creux ?? 0.38}, uVeine: {value: o.veines?.seuil ?? 0}, uCV: {value: lin(o.veines?.c ?? "#ffffff")}, uSeulV: {value: o.veines?.seules ? 1 : 0},
		uEchV: {value: o.veines?.echelle ?? 1}, uK: {value: 1},
	};
	const m = new THREE.ShaderMaterial({vertexShader: VS, fragmentShader: FS, uniforms: u, side: o.double === false ? THREE.FrontSide : THREE.DoubleSide, toneMapped: false, fog: false});
	m.userData.base = o.erosion ?? 0;
	return m;
};
/** Règle un matériau d'effet pour l'image : temps (défilement), érosion 0-1 (ajoutée à l'érosion de départ), `rev` = coupe au-delà
 *  de cette coordonnée (apparition radiale), `balai` = apparition le long de u (mode dents), `k` = luminosité. */
export const regler = (m: THREE.Material, r: {t?: number; erosion?: number; rev?: number; balai?: number; k?: number}) => {
	const U = (m as THREE.ShaderMaterial).uniforms;
	if (!U) return;
	if (r.t !== undefined) U.uT.value = r.t;
	if (r.erosion !== undefined) {const b = m.userData.base ?? 0, l = U.uLis.value; U.uEro.value = r.erosion > 0 ? b + r.erosion * (1 - b + l + 0.05) : b;}
	if (r.rev !== undefined) U.uRev.value = r.rev;
	if (r.balai !== undefined) U.uBalai.value = r.balai;
	if (r.k !== undefined) U.uK.value = r.k;
};

/** Variante éclairée (rochers, dalles, poussière) : MeshStandard à facettes ou MeshToon (aplats), avec la même érosion à liseré
 *  injectée par onBeforeCompile (bruit en coordonnées locales). */
let RAMPE: THREE.DataTexture | null = null;
const rampe3 = () => {
	if (RAMPE) return RAMPE;
	const t = new THREE.DataTexture(new Uint8Array([90, 90, 90, 255, 175, 175, 175, 255, 255, 255, 255, 255]), 3, 1, THREE.RGBAFormat);
	t.magFilter = t.minFilter = THREE.NearestFilter; t.needsUpdate = true; RAMPE = t; return t;
};
export const matFXEclaire = (o: {toon?: boolean; couleur?: string; lisere?: string; l?: number; echelle?: number; rugosite?: number; forceLisere?: number}) => {
	const U = {uB5: {value: texBruit()}, uEro5: {value: 0}, uLis5: {value: o.l ?? 0.07}, uCL5: {value: lin(o.lisere ?? "#fff2d0").multiplyScalar(o.forceLisere ?? 2.2)}, uEch5: {value: o.echelle ?? 0.35}};
	const m: THREE.MeshStandardMaterial | THREE.MeshToonMaterial = o.toon
		? new THREE.MeshToonMaterial({color: o.couleur ?? "#ffffff", vertexColors: !o.couleur, gradientMap: rampe3()})
		: new THREE.MeshStandardMaterial({color: o.couleur ?? "#ffffff", vertexColors: !o.couleur, flatShading: true, roughness: o.rugosite ?? 0.9});
	m.onBeforeCompile = (s) => {
		Object.assign(s.uniforms, U);
		s.vertexShader = "varying vec3 vO5;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvO5 = position;");
		s.fragmentShader = "uniform sampler2D uB5; uniform float uEro5; uniform float uLis5; uniform vec3 uCL5; uniform float uEch5; varying vec3 vO5;\n" +
			s.fragmentShader.replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
	if (uEro5 > 0.0) {
		float ne5 = texture2D(uB5, (vO5.xz + vO5.yy * 0.61) * uEch5 + 0.13).r;
		if (ne5 < uEro5) discard;
		if (ne5 < uEro5 + uLis5) totalEmissiveRadiance += uCL5;
	}`);
	};
	m.userData.U = U;
	return m;
};
export const reglerEclaire = (m: THREE.Material, erosion: number) => {const U = m.userData.U; if (U) U.uEro5.value = erosion > 0 ? erosion * (1 + U.uLis5.value + 0.05) : 0;};

// ---------------------------------------------------------------- timing
const dos = (a: number, d = 1.9) => {const x = a - 1; return 1 + (d + 1) * x * x * x + d * x * x;};
/** Vie d'un effet : `k` = échelle (0 → 1 en `nais` s avec dépassement), `e` = érosion 0 → 1 sur les `fin` dernières secondes,
 *  `l` = intensité de lumière (éclair de naissance puis tenue, s'éteint avec l'érosion), `vivant`. */
export const vie = (age: number, dur: number, o: {nais?: number; fin?: number; depasse?: number; flash?: number} = {}) => {
	const nais = o.nais ?? 0.16, fin = o.fin ?? 0.7;
	if (age < 0 || age > dur) return {k: 0, e: 1, l: 0, vivant: false};
	const a = cl(age / nais, 0, 1), k = a < 1 ? Math.max(0, dos(a, o.depasse ?? 1.9)) : 1;
	const e = cl((age - (dur - fin)) / fin, 0, 1);
	const l = Math.min(1, a * 1.5) * (1 + (o.flash ?? 0.7) * Math.exp(-age * 7)) * (1 - e * e);
	return {k, e: Math.pow(e, 0.85), l, vivant: true};
};

// ---------------------------------------------------------------- briques
/** Lumière de l'effet : ponctuelle colorée (décroissance au carré), intensité × vie. */
export const LumFX: React.FC<{p: V3; c: string; i: number; portee?: number; ombre?: boolean}> = ({p, c, i, portee = 26, ombre}) =>
	i > 0.01 ? <Point p={p} c={c} i={i} portee={portee} ombre={ombre} taille={512} /> : null;
/** Halo additif (lueur dans l'air autour du cœur). */
export const HaloFX: React.FC<{p: V3; c: string; s: number; o?: number}> = ({p, c, s, o = 0.5}) =>
	o > 0.005 ? <sprite position={p} scale={[s, s, 1]} renderOrder={8}><spriteMaterial map={halo()} color={c} transparent opacity={o} depthWrite={false} {...ADDITIF} toneMapped={false} fog={false} /></sprite> : null;
/** Groupe toujours tourné vers la caméra. */
export const FaceCam: React.FC<{p: V3; children: React.ReactNode; roule?: number}> = ({p, children, roule = 0}) => {
	const {camera} = useThree();
	const ref = React.useRef<THREE.Group>(null);
	const poser = () => {if (ref.current) {ref.current.quaternion.copy(camera.quaternion); ref.current.rotateZ(roule);}};
	useFrame(poser);
	React.useLayoutEffect(poser);
	return <group ref={ref} position={p} quaternion={camera.quaternion.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), roule))}>{children}</group>;
};
const PLAN = new THREE.PlaneGeometry(1, 1, 1, 1).translate(0, 0.5, 0);
const ANNEAU = new THREE.RingGeometry(0.955, 1, 72);

/** Anneau d'impact qui s'élargit (au sol ou vertical face caméra), fin, s'efface par érosion. */
export const Anneau5: React.FC<{p: V3; age: number; rayon?: number; dur?: number; c?: string; vertical?: boolean}> = ({p, age, rayon = 8, dur = 0.55, c = "#ffffff", vertical}) => {
	const m = useMemo(() => matFX({teintes: [c, c], coord: "u", emissif: 2.2, bruit: {echelle: [6, 1]}, versBord: 0, lisere: {c, l: 0.0}}), [c]);
	if (age < 0 || age > dur) return null;
	const a = age / dur, r = rayon * (1 - Math.pow(1 - a, 3));
	regler(m, {erosion: Math.pow(a, 1.6)});
	const mesh = <mesh geometry={ANNEAU} material={m} scale={[r, r, 1]} renderOrder={7} />;
	return vertical ? <FaceCam p={p}>{mesh}</FaceCam> : <group position={[p[0], p[1] + 0.06, p[2]]} rotation={[-Math.PI / 2, 0, 0]}>{mesh}</group>;
};
/** Étincelles allongées (alignées sur leur vitesse), qui jaillissent puis retombent. */
export const Etincelles5: React.FC<{p: V3; age: number; n?: number; vitesse?: number; dur?: number; c?: string; seed?: number; haut?: number}> = ({p, age, n = 24, vitesse = 11, dur = 1.1, c = "#fff0a0", seed = 3, haut = 0.7}) => {
	const m = useMemo(() => matFX({teintes: ["#ffffff", c, c], coord: "v", seuils: [0.5, 0.9], emissif: [3, 2.4, 2]}), [c]);
	const P = useMemo(() => {const r = alea(seed * 31); return Array.from({length: n}, () => {const a = r() * 6.28, el = 0.15 + r() * haut; return {v: new THREE.Vector3(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el)).multiplyScalar(vitesse * (0.5 + r() * 0.7)), d: dur * (0.55 + r() * 0.45)};});}, [n, vitesse, seed, dur, haut]);
	if (age < 0) return null;
	return <group position={p}>{P.map((s, i) => {
		if (age > s.d) return null;
		const pos = s.v.clone().multiplyScalar(age).add(new THREE.Vector3(0, -6 * age * age, 0));
		const vel = s.v.clone().add(new THREE.Vector3(0, -12 * age, 0));
		const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vel.clone().normalize());
		const L = Math.min(1.4, vel.length() * 0.07) * (1 - age / s.d);
		return <mesh key={i} geometry={PLAN} material={m} position={pos.toArray()} quaternion={q} scale={[0.09, L, 0.09]} />;
	})}</group>;
};
const TETRA = new THREE.TetrahedronGeometry(1, 0);
/** Éclats à facettes projetés (glace, pierre, verre), avec gravité et rotation. `mat` = matériau (sinon blanc-bleu). */
export const Eclats5: React.FC<{p: V3; age: number; n?: number; vitesse?: number; dur?: number; taille?: number; seed?: number; mat?: THREE.Material}> = ({p, age, n = 14, vitesse = 9, dur = 1.3, taille = 0.35, seed = 5, mat}) => {
	const m = useMemo(() => mat ?? matFX({teintes: ["#ffffff", "#bfe9ff", "#69bdf0"], coord: "facette", emissif: [1.5, 1.2, 1]}), [mat]);
	const P = useMemo(() => {const r = alea(seed * 17); return Array.from({length: n}, () => {const a = r() * 6.28, el = 0.3 + r() * 0.9; return {v: new THREE.Vector3(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el)).multiplyScalar(vitesse * (0.5 + r() * 0.6)), w: new THREE.Vector3(r(), r(), r()).multiplyScalar(9), s: taille * (0.5 + r())};});}, [n, vitesse, seed, taille]);
	if (age < 0 || age > dur) return null;
	const k = 1 - Math.pow(age / dur, 3);
	return <group position={p}>{P.map((s, i) => {
		const pos = s.v.clone().multiplyScalar(age).add(new THREE.Vector3(0, -9 * age * age, 0));
		if (pos.y + p[1] < 0.1) pos.y = 0.1 - p[1];
		return <mesh key={i} geometry={TETRA} material={m} position={pos.toArray()} rotation={[s.w.x * age, s.w.y * age, s.w.z * age]} scale={s.s * k} castShadow />;
	})}</group>;
};
const ICO2 = new THREE.IcosahedronGeometry(1, 2);
/** Poussière : boules beiges en aplats (toon 3 tons) qui gonflent en s'écartant, puis se rongent. */
export const Poussiere5: React.FC<{p: V3; age: number; n?: number; rayon?: number; dur?: number; taille?: number; seed?: number; c?: string}> = ({p, age, n = 9, rayon = 5, dur = 2.2, taille = 1.5, seed = 4, c = "#e8d8bc"}) => {
	const m = useMemo(() => matFXEclaire({toon: true, couleur: c, lisere: "#f4ead8", l: 0.03, echelle: 0.3}), [c]);
	const P = useMemo(() => {const r = alea(seed * 13); return Array.from({length: n}, () => {const a = r() * 6.28; return {a, r: 0.6 + r() * 0.4, s: 0.6 + r() * 0.6, h: r() * 0.5, rot: [r() * 6, r() * 6, r() * 6] as V3, d: r() * 0.15};});}, [n, seed]);
	if (age < 0 || age > dur) return null;
	reglerEclaire(m, cl((age - dur * 0.45) / (dur * 0.55), 0, 1));
	return <group position={p}>{P.map((b, i) => {
		const a = cl((age - b.d) / 0.5, 0, 1), u = 1 - Math.pow(1 - a, 3);
		if (a <= 0) return null;
		const fin = cl((age - dur * 0.45) / (dur * 0.55), 0, 1), R = rayon * b.r * u, s = taille * b.s * (0.3 + 0.7 * u) * (1 + age * 0.25) * (1 - fin * 0.6);
		return <mesh key={i} geometry={ICO2} material={m} position={[Math.cos(b.a) * R, s * 0.55 + b.h + age * 0.5, Math.sin(b.a) * R]} rotation={b.rot} scale={s} />;
	})}</group>;
};

// ---------------------------------------------------------------- feu
const FEU = {teintes: ["#fff4a8", "#ffaa1e", "#f0420e"], lisere: {c: "#fff3c0", l: 0.07}, emissif: [2.3, 1.55, 1.15] as [number, number, number]};
type Carte = {ry: number; w: number; h: number; x: number; z: number; chaud: number; g: number};
/** Feu en cartes de flamme (silhouettes à langues déformées par le bruit qui monte), en 3 aplats jaune / orange / rouge.
 *  `forme` : `nappe` (feu de camp), `colonne` (haute), `mur` (rangée en dents de scie le long de x, longueur `long`),
 *  `tornade` (anneaux de flammes empilés qui tournent). `s` = échelle (nappe ≈ 5 de haut à 1). */
export const Feu5: React.FC<{p: V3; age: number; dur?: number; forme?: "nappe" | "colonne" | "mur" | "tornade"; s?: number; long?: number; seed?: number; lumiere?: number; ombre?: boolean; ry?: number; teintes?: [string, string, string]; cLum?: string}> = ({p, age, dur = 3, forme = "nappe", s = 1, long = 16, seed = 1, lumiere = 110, ombre = false, ry = 0, teintes, cLum = "#ff8a30"}) => {
	const {camera} = useThree();
	const fw = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion), lacetCam = Math.atan2(-fw.x, -fw.z) - ry;
	const V = vie(age, dur, {nais: forme === "mur" ? 0.3 : 0.15, fin: 0.75});
	const mats = useMemo(() => [0, 1, 2].map((i) => matFX({...FEU, ...(teintes ? {teintes, lisere: {c: teintes[0], l: 0.07}} : {}), emissif: teintes ? [1.5, 1.5, 1.6] : forme === "tornade" ? [1.6, 1.2, 1.0] : FEU.emissif, coord: forme === "mur" || forme === "tornade" ? "dents" : "flamme", seuils: forme === "tornade" ? (i === 0 ? [0.22, 0.6] : [0.14, 0.5]) : i === 2 ? [0.55, 0.84] : i === 1 ? [0.4, 0.72] : [0.3, 0.64],
		bruit: {echelle: forme === "mur" ? [4, 1.2] : forme === "tornade" ? [2, 1] : [1.4, 1.1], force: forme === "mur" ? 0.5 : 0.42}, defile: [0.05 * (i - 1), -1.25 - i * 0.2], versBord: 0.4,
		densite: forme === "mur" ? 18 + i * 3 : forme === "tornade" ? 7 + i : 2.2 + i * 0.6, bouts: forme === "mur", creux: forme === "tornade" ? 0.15 : 0.38, graine: seed * 5 + i})), [forme, seed, teintes?.join()]);
	const cartes = useMemo<Carte[]>(() => {
		const r = alea(seed * 77), out: Carte[] = [];
		if (forme === "nappe" || forme === "colonne") {
			// cartes tournées vers la caméra (à ±40°), de la plus large et rouge (fond) à la plus petite et jaune (devant)
			const H = forme === "nappe" ? 5.6 : 12, W = forme === "nappe" ? 5.2 : 3.8;
			const lots: [number, number, number][] = [[1, 1, 0], [0.86, 0.84, 1], [0.66, 0.62, 2]];
			for (const [fw, fh, chaud] of lots) out.push({ry: (r() - 0.5) * 0.4, w: W * fw, h: H * fh, x: (r() - 0.5) * 0.4, z: chaud * 0.22, chaud, g: r() * 9});
			out.push({ry: 0.75, w: W * 0.8, h: H * 0.85, x: 0, z: -0.25, chaud: 0, g: r()}, {ry: -0.75, w: W * 0.8, h: H * 0.8, x: 0, z: -0.25, chaud: 0, g: r()});
		}
		return out;
	}, [forme, seed]);
	const anneaux = useMemo(() => {
		if (forme !== "tornade") return [];
		const r = alea(seed * 51);
		return Array.from({length: 12}, (_, i) => {const y = i * 1.15, R = 1.2 + Math.pow(i / 11, 1.3) * 3.4; return {y, w: (2.2 + r() * 1.4) * (i % 2 ? 1 : -0.6) - 1.4, d: i * 0.03, m: [0, 1, 2, 1][i % 4], tx: (r() - 0.5) * 0.16, ph: r() * 6, g: new THREE.CylinderGeometry(R * 1.12, R * 0.88, 3.1, 28, 1, true)};});
	}, [forme, seed]);
	const fl = useMemo(() => {const r = alea(seed * 9); return Array.from({length: 10}, () => ({a: r() * 6.28, r: 0.4 + r() * 1.3, v: 2 + r() * 2.5, ph: r(), s: 0.18 + r() * 0.2}));}, [seed]);
	const flM = useMemo(() => matFX({teintes: teintes ?? ["#fff6c0", "#ffc23a", "#ff7a1a"], coord: "rayon", emissif: [2.6, 1.8, 1.3]}), [teintes?.join()]);
	if (!V.vivant) return null;
	for (const m of mats) regler(m, {t: age, erosion: V.e, balai: forme === "mur" ? cl(age / 0.3, 0, 1) * 1.15 : 9});
	regler(flM, {erosion: V.e});
	const kk = V.k * (1 - V.e * 0.12);
	const H = forme === "nappe" ? 5.2 : forme === "colonne" ? 12 : forme === "mur" ? 5 : 14;
	return (
		<group position={p} rotation={[0, ry, 0]} scale={s}>
			{cartes.map((c, i) => (
				<mesh key={i} geometry={PLAN} material={mats[c.chaud]} position={[c.x * Math.cos(lacetCam) + c.z * Math.sin(lacetCam), 0, -c.x * Math.sin(lacetCam) + c.z * Math.cos(lacetCam)]} rotation={[0, lacetCam + c.ry, 0]} scale={[c.w * (0.7 + 0.3 * kk), c.h * kk, 1]} renderOrder={2 + c.chaud} />
			))}
			{forme === "mur" && [0, 1, 2].map((i) => (
				<mesh key={i} geometry={PLAN} material={mats[i]} position={[0, 0, (1 - i) * 0.35]} scale={[long * (1 - i * 0.04), 5 * (1 - i * 0.22) * kk, 1]} renderOrder={2 + i} />
			))}
			{anneaux.map((a, i) => {
				const ka = cl((age - a.d) / 0.14, 0, 1);
				if (ka <= 0) return null;
				return <mesh key={i} geometry={a.g} material={mats[a.m]} position={[Math.sin(age * 2 + a.ph) * 0.12 * i / 6, a.y + 1.5, 0]} rotation={[a.tx + Math.sin(age * 1.7 + a.ph) * 0.05, age * a.w, a.tx * 0.7]} scale={[dos(ka, 1.6), dos(ka, 1.6), dos(ka, 1.6)]} renderOrder={2} />;
			})}
			{(forme === "nappe" || forme === "colonne") && fl.map((f, i) => {
				const u = (age * f.v / H + f.ph) % 1, y = u * H * 1.15, sc = f.s * (1 - u) * kk;
				return sc > 0.02 ? <FaceCam key={i} p={[Math.cos(f.a + age) * f.r, y, Math.sin(f.a + age) * f.r]} roule={Math.PI / 4}><mesh geometry={DIAMANT} material={flM} scale={[sc, sc * 1.8, 1]} /></FaceCam> : null;
			})}
			<HaloFX p={[0, H * 0.3, 0]} c={teintes ? cLum : "#ff8a2a"} s={H * 1.3} o={(forme === "tornade" ? 0.1 : 0.2) * V.l} />
			<LumFX p={[0, H * 0.35, 0.6]} c={cLum} i={lumiere * V.l * (0.9 + 0.1 * Math.sin(age * 23))} portee={30} ombre={ombre} />
		</group>
	);
};
const DIAMANT = (() => {const s = new THREE.Shape(); s.moveTo(0, 1); s.lineTo(0.5, 0); s.lineTo(0, -1); s.lineTo(-0.5, 0); s.closePath(); const g = new THREE.ShapeGeometry(s); const uv = g.getAttribute("uv"); for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.5 + 0.5, uv.getY(i) * 0.5 + 0.5); return g;})();

// ---------------------------------------------------------------- glace
/** Cristal : bipyramide à 5 pans, longue pointe en haut, courte en bas (UV v = hauteur). */
const cristalGeo = (() => {
	const g = new THREE.ConeGeometry(1, 1, 5, 1); g.translate(0, 0.5, 0);
	const b = new THREE.ConeGeometry(1, 0.18, 5, 1); b.rotateX(Math.PI); b.translate(0, -0.09, 0);
	const m = new THREE.BufferGeometry();
	const a1 = g.toNonIndexed(), a2 = b.toNonIndexed();
	const pos = [...a1.getAttribute("position").array, ...a2.getAttribute("position").array];
	const uv = [...a1.getAttribute("uv").array, ...Array.from({length: a2.getAttribute("uv").count}, () => [0.5, 0]).flat()];
	m.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); m.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); m.computeVertexNormals();
	return m;
})();
/** Disque au contour déchiqueté (plaque de glace, flaque) : UV centrées. */
const disqueDechire = (seed: number, n = 28) => {
	const r = alea(seed), s = new THREE.Shape();
	for (let i = 0; i <= n; i++) {const a = (i / n) * Math.PI * 2, R = i === n ? 1 : 0.78 + r() * 0.22; const x = Math.cos(a) * R, y = Math.sin(a) * R; if (i === 0) s.moveTo(x, y); else s.lineTo(x, y);}
	const g = new THREE.ShapeGeometry(s); const uv = g.getAttribute("uv");
	for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.5 + 0.5, uv.getY(i) * 0.5 + 0.5);
	return g;
};
/** Glace : gerbe de cristaux à facettes blanc / bleu clair / bleu qui jaillissent du centre (naissance en cascade, du centre
 *  vers le bord), plaque de glace au sol à fissures blanches qui s'étend, éclats, anneau. `forme` : `gerbe` (avec plaque) ou `plaque`. */
export const Glace5: React.FC<{p: V3; age: number; dur?: number; n?: number; taille?: number; plaque?: number; seed?: number; lumiere?: number; forme?: "gerbe" | "plaque"}> = ({p, age, dur = 3, n = 22, taille = 5.5, plaque = 9, seed = 2, lumiere = 90, forme = "gerbe"}) => {
	const V = vie(age, dur, {nais: 0.18, fin: 0.8});
	const m = useMemo(() => matFX({teintes: ["#ffffff", "#b4e4ff", "#4aa6e8"], seuils: [0.34, 0.6], coord: "facette", lumiere: [-0.5, 0.75, 0.45], bruit: {canal: 0, echelle: [1, 1], force: 0.18, monde: true},
		emissif: [1.5, 1.08, 0.95], lisere: {c: "#e6fbff", l: 0.08}, versBord: 0.1, facettes: 0.35}), []);
	const mP = useMemo(() => matFX({teintes: ["#e8f8ff", "#b5e3fa", "#7cc6ee"], seuils: [0.45, 0.82], coord: "rayon", bruit: {canal: 0, echelle: [2, 2], force: 0.25}, emissif: [1.15, 1.0, 0.95],
		veines: {seuil: 0.06, c: "#ffffff", echelle: 2.2}, lisere: {c: "#ffffff", l: 0.05}, versBord: 0.5}), []);
	const C = useMemo(() => {
		const r = alea(seed * 41);
		return Array.from({length: n}, (_, i) => {
			const f = i / n, a = r() * 6.28, tilt = rad(4 + Math.pow(f, 0.7) * 58), len = taille * (1 - f * 0.62) * (0.75 + r() * 0.4);
			const d = f * 2.2 * (taille / 5.5);
			return {x: Math.cos(a) * d, z: Math.sin(a) * d, a, tilt, len, w: len * (0.16 + r() * 0.06), del: f * 0.12 + r() * 0.03, rs: r() * 6};
		});
	}, [n, taille, seed]);
	const geoP = useMemo(() => disqueDechire(seed * 3), [seed]);
	if (!V.vivant) return null;
	regler(m, {erosion: V.e}); regler(mP, {erosion: V.e, rev: 0.05 + cl(age / 0.35, 0, 1) * 1.2});
	return (
		<group position={p}>
			<mesh geometry={geoP} material={mP} rotation={[-Math.PI / 2, 0, seed]} position={[0, 0.04, 0]} scale={plaque} renderOrder={1} />
			{forme === "gerbe" && C.map((c, i) => {
				const ka = cl((age - c.del) / 0.13, 0, 1), k = ka > 0 ? dos(ka, 1.5) : 0;
				if (k <= 0) return null;
				const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -c.a, 0)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -c.tilt))).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, c.rs, 0)));
				return <mesh key={i} geometry={cristalGeo} material={m} position={[c.x, -0.3 - V.e * 0.6, c.z]} quaternion={q} scale={[c.w * (0.8 + 0.2 * k), c.len * k, c.w * (0.8 + 0.2 * k)]} castShadow />;
			})}
			{forme === "gerbe" && <Eclats5 p={[0, 0.6, 0]} age={age - 0.04} n={16} vitesse={10} taille={0.3} seed={seed} />}
			<Anneau5 p={[0, 0, 0]} age={age} rayon={plaque * 1.4} c="#e8fbff" />
			<HaloFX p={[0, taille * 0.35, 0]} c="#9fe0ff" s={taille * 2.4} o={0.22 * V.l} />
			<LumFX p={[0, taille * 0.45, 0]} c="#9ad8ff" i={lumiere * V.l} portee={26} />
		</group>
	);
};

// ---------------------------------------------------------------- terre
/** Rocher low-poly : icosaèdre déformé (sommets partagés déplacés ensemble), couleur par facette en 3 tons. */
const rocherGeo = (seed: number) => {
	const g = new THREE.IcosahedronGeometry(1, 1), p = g.getAttribute("position"), r = alea(seed), dep = new Map<string, number>();
	for (let i = 0; i < p.count; i++) {
		const k = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
		if (!dep.has(k)) dep.set(k, 0.8 + r() * 0.32);
		const f = dep.get(k)!; p.setXYZ(i, p.getX(i) * f, p.getY(i) * f * 0.85, p.getZ(i) * f);
	}
	g.computeVertexNormals();
	const tons = [[0.11, 0.11, 0.115], [0.15, 0.145, 0.14], [0.075, 0.075, 0.08], [0.19, 0.18, 0.165]], col = new Float32Array(p.count * 3);
	for (let f = 0; f < p.count / 3; f++) {const t = tons[Math.floor(r() * tons.length)]; for (let v = 0; v < 3; v++) col.set(t, (f * 3 + v) * 3);}
	g.setAttribute("color", new THREE.BufferAttribute(col, 3));
	return g;
};
const dalleGeo = (() => {
	const g = new THREE.BoxGeometry(2.4, 0.55, 1.9).toNonIndexed(), p = g.getAttribute("position"), nn = g.getAttribute("normal"), col = new Float32Array(p.count * 3);
	for (let i = 0; i < p.count; i++) {const top = nn.getY(i) > 0.5; col.set(top ? [0.36, 0.31, 0.25] : [0.2, 0.17, 0.14], i * 3);}
	g.setAttribute("color", new THREE.BufferAttribute(col, 3));
	return g;
})();
/** Terre : fissures noires qui courent au sol, anneau de dalles qui se soulèvent, gros rochers low-poly qui jaillissent avec
 *  dépassement (et tremblent), boules de poussière beiges, éclats de pierre, anneau d'impact. */
export const Terre5: React.FC<{p: V3; age: number; dur?: number; n?: number; taille?: number; seed?: number; lumiere?: number}> = ({p, age, dur = 3.2, n = 6, taille = 2.2, seed = 3, lumiere = 60}) => {
	const V = vie(age, dur, {nais: 0.16, fin: 0.75});
	const mR = useMemo(() => matFXEclaire({lisere: "#d8c8a8", l: 0.08, echelle: 0.7, forceLisere: 0.6}), []);
	const mF = useMemo(() => matFX({teintes: ["#1a120c", "#1a120c"], coord: "rayon", veines: {seuil: 0.13, c: "#120c08", echelle: 1.3, seules: true}, emissif: 1, bruit: {force: 0.25, echelle: [2, 2]}, versBord: 0.6, lisere: {c: "#3a2a1c", l: 0.04}}), []);
	const R = useMemo(() => {
		const r = alea(seed * 61);
		return Array.from({length: n}, (_, i) => {const a = (i / n) * 6.28 + r() * 0.6, d = i === 0 ? 0 : 2.4 + r() * 1.8; return {x: Math.cos(a) * d, z: Math.sin(a) * d, s: taille * (i === 0 ? 1.4 : 0.55 + r() * 0.45), rx: (r() - 0.5) * 0.7, rz: (r() - 0.5) * 0.7, ry: r() * 6, del: i === 0 ? 0 : 0.05 + r() * 0.12, g: rocherGeo(seed * 100 + i)};});
	}, [n, taille, seed]);
	const D = useMemo(() => {const r = alea(seed * 7); return Array.from({length: 11}, (_, i) => {const a = (i / 11) * 6.28 + r() * 0.2; return {a, d: 5.2 + r() * 1.4, tilt: rad(18 + r() * 26), del: 0.02 + r() * 0.08, ry: r() * 0.3};});}, [seed]);
	if (!V.vivant) return null;
	reglerEclaire(mR, V.e); regler(mF, {erosion: V.e, rev: 0.1 + cl(age / 0.25, 0, 1) * 1.1});
	const trem = age < 0.6 ? Math.sin(age * 90) * 0.06 * (1 - age / 0.6) : 0;
	return (
		<group position={p}>
			<mesh geometry={DISQUE_F} material={mF} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, 0]} scale={9.5} renderOrder={1} />
			{D.map((d, i) => {
				const ka = cl((age - d.del) / 0.14, 0, 1), k = ka > 0 ? dos(ka, 1.4) : 0, kd = k * (1 - V.e * 0.5);
				return <group key={i} position={[Math.cos(d.a) * d.d, -0.2, Math.sin(d.a) * d.d]} rotation={[0, -d.a + d.ry, 0]}>
					<mesh geometry={dalleGeo} material={mR} rotation={[0, 0, d.tilt * kd]} position={[0, 0.25 * kd, 0]} castShadow receiveShadow />
				</group>;
			})}
			{R.map((c, i) => {
				const ka = cl((age - c.del) / 0.16, 0, 1), k = ka > 0 ? dos(ka, 1.7) : 0;
				if (k <= 0) return null;
				const y = -c.s + (c.s * 1.05) * k - V.e * c.s * 0.5;
				return <mesh key={i} geometry={c.g} material={mR} position={[c.x + trem, y, c.z]} rotation={[c.rx, c.ry, c.rz]} scale={[c.s, c.s * (i === 0 ? 1.35 : 1.2), c.s]} castShadow receiveShadow />;
			})}
			<Poussiere5 p={[0, 0, 0]} age={age - 0.08} n={8} rayon={7.5} taille={0.95} dur={dur * 0.75} seed={seed} />
			<Eclats5 p={[0, 1, 0]} age={age - 0.03} n={14} vitesse={11} taille={0.4} seed={seed + 3} mat={mR} />
			<Anneau5 p={[0, 0, 0]} age={age} rayon={13} c="#fff0d0" />
			<LumFX p={[0, 2, 0]} c="#ffcf8a" i={lumiere * Math.exp(-age * 4)} portee={20} />
		</group>
	);
};
const DISQUE_F = new THREE.CircleGeometry(1, 48);

// ---------------------------------------------------------------- eau
/** Vague : nappe recourbée (profil en crochet) de largeur w, UV v le long du profil (bas → crête → lèvre). */
const vagueGeo = (w: number) => {
	const NU = 26, NV = 18, prof: [number, number][] = [];
	for (let j = 0; j <= NV; j++) {const s = j / NV, a = s * Math.PI * 1.25; {const u = s / 0.5; prof.push(s < 0.5 ? [-4 + u * 4.2 - Math.sin(u * Math.PI) * 0.8, Math.pow(u, 1.5) * 5] : [0.2 + Math.sin((s - 0.5) / 0.5 * Math.PI * 0.95) * 2.4, 5 - (1 - Math.cos((s - 0.5) / 0.5 * Math.PI * 0.95)) * 1.6]);} void a;}
	const pos: number[] = [], uv: number[] = [], idx: number[] = [];
	for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) {
		const u = i / NU, h = Math.pow(Math.sin(u * Math.PI), 0.6);
		pos.push((u - 0.5) * w, prof[j][1] * h, prof[j][0] * (0.4 + 0.6 * h)); uv.push(u, j / NV);
	}
	for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) {const a = i * (NV + 1) + j, b = a + NV + 1; idx.push(a, b, a + 1, b, b + 1, a + 1);}
	const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
	const ng = g.toNonIndexed(); ng.computeVertexNormals(); return ng;
};
const EAU = {teintes: ["#1d5fc4", "#38aef0", "#eafcff"], lisere: {c: "#f2feff", l: 0.07}};
/** Eau : `vague` = nappe recourbée bleu profond → cyan → écume blanche qui se dresse, avance et retombe (filets qui défilent,
 *  gouttes à facettes) ; `colonne` = trombe d'anneaux torsadés qui montent, couronne d'écume en pointes, gerbe au pied. */
export const Eau5: React.FC<{p: V3; age: number; dur?: number; forme?: "vague" | "colonne"; s?: number; ry?: number; seed?: number; lumiere?: number}> = ({p, age, dur = 3, forme = "vague", s = 1, ry = 0, seed = 4, lumiere = 80}) => {
	const V = vie(age, dur, {nais: forme === "vague" ? 0.3 : 0.18, fin: 0.75, depasse: 1.3});
	const mV = useMemo(() => matFX({...EAU, coord: "v", seuils: [0.42, 0.66], bruit: {canal: 2, echelle: [1, 3], force: 0.3, tourne: true}, defile: [0, -0.9], emissif: [1.05, 1.2, 1.45], versBord: 0.35, graine: seed}), [seed]);
	const mC = useMemo(() => [0, 1].map((i) => matFX({teintes: i ? ["#e8fbff", "#56c2f6", "#1f6fd0"] : ["#ffffff", "#9ae4ff", "#3aa8ee"], coord: "v", seuils: [0.3, 0.62], bruit: {canal: 2, echelle: [3, 1], force: 1.3}, defile: [0.15 * (i ? -1 : 1), -1.4],
		emissif: [1.35, 1.12, 1.0], erosion: i ? 0.34 : 0.05, versBord: 0, lisere: {c: "#ffffff", l: 0.05}, graine: seed + i})), [seed]);
	const mE = useMemo(() => matFX({teintes: ["#ffffff", "#d8f6ff", "#8ad6ff"], coord: "facette", emissif: [1.5, 1.25, 1.1], lisere: {c: "#ffffff", l: 0.05}}), []);
	const geo = useMemo(() => vagueGeo(11), []);
	const troncs = useMemo(() => [new THREE.CylinderGeometry(1.15, 1.35, 10, 30, 8, true), new THREE.CylinderGeometry(1.5, 1.9, 10, 30, 8, true)].map((g) => {
		const p = g.getAttribute("position");
		for (let i = 0; i < p.count; i++) {const y = p.getY(i) + 5, a = y * 0.18, x = p.getX(i), z = p.getZ(i), w = 1 + Math.sin(y * 0.9) * 0.08; p.setXYZ(i, (x * Math.cos(a) - z * Math.sin(a)) * w, y, (x * Math.sin(a) + z * Math.cos(a)) * w);}
		g.computeVertexNormals(); return g;
	}), []);
	const flaque = useMemo(() => disqueDechire(seed), [seed]);
	const couronne = useMemo(() => {const r = alea(seed * 3); return Array.from({length: 12}, (_, i) => ({a: (i / 12) * 6.28 + r() * 0.3, tilt: rad(25 + r() * 35), l: 1.2 + r() * 1.6}));}, [seed]);
	if (!V.vivant) return null;
	const H = forme === "vague" ? 4.6 : 10;
	for (const m of [mV, ...mC, mE]) regler(m, {t: age, erosion: V.e});
	const avance = forme === "vague" ? -2.5 + Math.min(age, dur) * 1.6 : 0;
	const lum = <LumFX p={[0, H * 0.5, forme === "vague" ? avance + 1 : 0]} c="#5ac8ff" i={lumiere * V.l} portee={24} />;
	if (forme === "vague") {
		const k = V.k * (1 - V.e * 0.25);
		return (
			<group position={p} rotation={[0, ry, 0]} scale={s}>
				<mesh geometry={geo} material={mV} position={[0, 0, avance]} scale={[1, k, 0.6 + 0.4 * V.k]} renderOrder={2} />
				<Eclats5 p={[0, 4.2 * k, avance + 1]} age={(age - 0.25) % 1.1} n={12} vitesse={5} taille={0.26} dur={1.1} seed={seed + Math.floor((age - 0.25) / 1.1)} mat={mE} />
				<group position={[0, 0, avance - 0.5]}><Anneau5 p={[0, 0, 0]} age={age} rayon={8} c="#eafcff" /></group>
				<HaloFX p={[0, 2.5, avance]} c="#7ad8ff" s={9} o={0.14 * V.l} />
				{lum}
			</group>
		);
	}
	return (
		<group position={p} rotation={[0, ry, 0]} scale={s}>
			{troncs.map((g, i) => <mesh key={i} geometry={g} material={mC[i]} scale={[V.k * (1 + i * 0.02 * Math.sin(age * 9)), Math.min(1, V.k), V.k]} rotation={[0, age * (i ? -1.2 : 2.2), 0]} />)}
			{couronne.map((c, i) => {
				const k = cl((age - 0.15) / 0.18, 0, 1), kk = k > 0 ? dos(k, 1.5) * (1 - V.e) : 0;
				if (kk <= 0) return null;
				return <group key={i} position={[0, H + 0.4, 0]} rotation={[0, -c.a, 0]}><mesh geometry={cristalGeo} material={mE} rotation={[0, 0, -c.tilt]} scale={[0.32, c.l * kk, 0.32]} /></group>;
			})}
			<mesh geometry={flaque} material={mC[0]} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]} scale={2.8 * V.k} />
			<Eclats5 p={[0, H, 0]} age={(age - 0.2) % 0.9} n={10} vitesse={6} taille={0.24} dur={0.9} seed={seed + 7 + Math.floor((age - 0.2) / 0.9)} mat={mE} />
			<Anneau5 p={[0, 0, 0]} age={age} rayon={9} c="#eafcff" />
			<HaloFX p={[0, H * 0.5, 0]} c="#6ad0ff" s={H * 1.3} o={0.16 * V.l} />
			{lum}
		</group>
	);
};

// ---------------------------------------------------------------- foudre
type Seg = {a: THREE.Vector3; b: THREE.Vector3; r: number};
/** Chemin brisé de `de` à `vers` (n segments, écart latéral), avec ramifications. */
const eclairChemin = (de: THREE.Vector3, vers: THREE.Vector3, graine: number, n = 11, ecart = 1.1, ramif = 4, r0 = 0.3) => {
	const rr = alea(graine), segs: Seg[] = [];
	const trace = (a: THREE.Vector3, b: THREE.Vector3, n: number, e: number, r: number, niv: number) => {
		const d = b.clone().sub(a), L = d.length(), perp1 = new THREE.Vector3(0, 0, 1).cross(d).normalize(), perp2 = d.clone().cross(perp1).normalize();
		let prev = a.clone();
		const pts: THREE.Vector3[] = [a.clone()];
		for (let i = 1; i <= n; i++) {
			const f = i / n, p = a.clone().addScaledVector(d, f);
			if (i < n) p.addScaledVector(perp1, (rr() - 0.5) * 2 * e).addScaledVector(perp2, (rr() - 0.5) * 2 * e);
			segs.push({a: prev, b: p, r: r * (1 - f * 0.45)}); pts.push(p); prev = p;
		}
		if (niv < 1) for (let k = 0; k < ramif; k++) {
			const i = 1 + Math.floor(rr() * (n - 3)), s = pts[i], dir = d.clone().normalize().applyAxisAngle(new THREE.Vector3(rr() - 0.5, 0, rr() - 0.5).normalize(), (rr() > 0.5 ? 1 : -1) * (0.5 + rr() * 0.6));
			trace(s, s.clone().addScaledVector(dir, L * (0.22 + rr() * 0.2)), 5, e * 0.55, r * 0.55, niv + 1);
		}
	};
	trace(de, vers, n, ecart, r0, 0);
	return segs;
};
const TUBE = new THREE.CylinderGeometry(1, 1, 1, 6, 1).translate(0, 0.5, 0);
const Tubes: React.FC<{segs: Seg[]; m: THREE.Material; k?: number}> = ({segs, m, k = 1}) => <>{segs.map((s, i) => {
	const d = s.b.clone().sub(s.a), L = d.length(); const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
	return <mesh key={i} geometry={TUBE} material={m} position={s.a.toArray()} quaternion={q} scale={[s.r * k, L * 1.02, s.r * k]} />;
})}</>;
const FOUDRE = {teintes: ["#ffffff", "#e2b8ff", "#9440ff"], seuils: [0.3, 0.6] as [number, number], emissif: [3.2, 2.2, 1.6] as [number, number, number], lisere: {c: "#ffe6ff", l: 0.05}};
/** Foudre : `eclair` = tubes brisés à cœur blanc et bord violet, ramifiés, qui frappent du ciel en 2 images, se redessinent
 *  toutes les 2-3 images, puis se rongent (impact : anneau, étincelles, flash) ; `sphere` = boule à alvéoles rose-blanc à bords
 *  violets, arcs qui la parcourent. */
export const Foudre5: React.FC<{p: V3; age: number; dur?: number; forme?: "eclair" | "sphere"; h?: number; r?: number; seed?: number; lumiere?: number; /** départ de l'éclair relatif à `p` (défaut : le ciel) */ de?: V3}> = ({p, age, dur = 2.6, forme = "eclair", h: h0 = 16, r = 2.2, seed = 6, lumiere = 220, de}) => {
	const h = de ? de[1] : h0;
	const V = vie(age, dur, {nais: forme === "eclair" ? 0.07 : 0.16, fin: 0.6, flash: 1.4});
	const m = useMemo(() => matFX({...FOUDRE, coord: "fresnel", bruit: {force: 0.25, echelle: [1, 3]}, defile: [0, -3], versBord: 0.2}), []);
	const mS = useMemo(() => matFX({teintes: ["#fff4fb", "#ff8ad8", "#7a24e8"], seuils: [0.42, 0.8], coord: "alveoles", densite: 5.5, emissif: [2.4, 1.9, 1.5], bruit: {force: 0.1}, lisere: {c: "#ffd8ff", l: 0.06}, versBord: 0}), []);
	const SPH = useMemo(() => new THREE.IcosahedronGeometry(1, 5), []);
	const pas = Math.floor(age * 30 / 2.5);
	const segs = useMemo(() => forme === "eclair" ? eclairChemin(de ? new THREE.Vector3(...de) : new THREE.Vector3(1.5, h, -1), new THREE.Vector3(0, 0, 0), seed * 100 + pas) : [], [forme, h, seed, pas, de?.join()]);
	const arcs = useMemo(() => forme === "sphere" ? [0, 1, 2].flatMap((j) => {
		const rr = alea(seed * 50 + pas * 3 + j), ax = new THREE.Vector3(rr() - 0.5, rr() - 0.5, rr() - 0.5).normalize(), u = new THREE.Vector3(0, 1, 0).cross(ax).normalize(), w = ax.clone().cross(u);
		const pts: THREE.Vector3[] = [];
		for (let i = 0; i <= 14; i++) {const a = i / 14 * Math.PI * 1.4 + rr() * 6, R = r * (1.08 + rr() * 0.18); pts.push(u.clone().multiplyScalar(Math.cos(a) * R).addScaledVector(w, Math.sin(a) * R));}
		return pts.slice(1).map((b, i) => ({a: pts[i], b, r: 0.09}));
	}) : [], [forme, r, seed, pas]);
	if (!V.vivant) return null;
	regler(m, {t: age, erosion: V.e}); regler(mS, {t: age, erosion: V.e});
	const scint = 0.75 + 0.25 * Math.abs(Math.sin(age * 37 + pas));
	if (forme === "eclair") {
		const rev = cl(age / 0.07, 0, 1), vis = segs.filter((s) => s.a.y >= h * (1 - rev) - 0.01);
		return (
			<group position={p}>
				<Tubes segs={vis} m={m} k={(0.7 + 0.5 * scint) * (1 - V.e * 0.3)} />
				<Anneau5 p={[0, 0, 0]} age={age - 0.06} rayon={9} c="#f2d8ff" />
				<Anneau5 p={[0, 0, 0]} age={age - 0.3} rayon={6} c="#ffffff" />
				<Etincelles5 p={[0, 0.2, 0]} age={age - 0.06} n={26} c="#e8c4ff" vitesse={13} />
				<mesh geometry={DISQUE_F} material={mS} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]} scale={1.2 * V.k * (1 - V.e)} />
				<HaloFX p={[0, 1, 0]} c="#c088ff" s={9} o={0.45 * V.l * scint} />
				<HaloFX p={[0.6, h * 0.5, -0.5]} c="#b070ff" s={h * 0.9} o={0.18 * V.l * scint} />
				<LumFX p={[0.4, 3, 0]} c="#c79bff" i={lumiere * V.l * scint} portee={30} ombre />
			</group>
		);
	}
	const kk = V.k * (1 + Math.sin(age * 11) * 0.02);
	return (
		<group position={p}>
			<mesh geometry={SPH} material={mS} scale={r * kk} rotation={[0, age * 0.6, 0]} />
			<Tubes segs={arcs} m={m} k={scint * V.k} />
			<HaloFX p={[0, 0, 0]} c="#ff70d8" s={r * 5} o={0.35 * V.l} />
			<Anneau5 p={[0, 0, 0]} age={age} rayon={r * 3} c="#ffd0ff" vertical />
			<LumFX p={[0, 0, 0]} c="#e07aff" i={lumiere * V.l * (0.85 + 0.15 * scint)} portee={26} />
		</group>
	);
};

// ---------------------------------------------------------------- lumière
const etoileGeo = (pointes = 4, creux = 0.16) => {
	const s = new THREE.Shape(), N = pointes * 2;
	for (let i = 0; i <= N; i++) {
		const a = (i / N) * Math.PI * 2 + Math.PI / 2, R = i % 2 ? creux : 1;
		const x = Math.cos(a) * R, y = Math.sin(a) * R;
		if (i === 0) s.moveTo(x, y); else if (i % 2) {const am = a; s.quadraticCurveTo(Math.cos(am) * creux * 0.6, Math.sin(am) * creux * 0.6, x, y);} else s.lineTo(x, y);
	}
	return new THREE.ShapeGeometry(s, 8);
};
const ETOILE4 = etoileGeo(4, 0.27);
const LUM = {teintes: ["#ffffff", "#ffe66a", "#ffa21e"], lisere: {c: "#fffbe0", l: 0.06}};
const RAYON_G = new THREE.ConeGeometry(1, 1, 3, 1, true).translate(0, 0.5, 0);
/** Lumière : `etoile` = étoile à 4 branches face caméra (cœur blanc, jaune, bord orangé) doublée d'une petite étoile en croix,
 *  qui scintille et tourne ; `rayons` = explosion de lames de lumière qui jaillissent d'un cœur blanc, s'allongent puis se
 *  rongent depuis la pointe, flash, anneau, étincelles. */
export const Lumiere5: React.FC<{p: V3; age: number; dur?: number; forme?: "etoile" | "rayons"; s?: number; n?: number; seed?: number; lumiere?: number}> = ({p, age, dur = 3, forme = "etoile", s = 1, n = 30, seed = 8, lumiere = 90}) => {
	const V = vie(age, dur, {nais: 0.14, fin: 0.6, depasse: 2.4, flash: 1.2});
	const mE = useMemo(() => matFX({...LUM, coord: "etoile", seuils: [0.3, 0.62], bruit: {force: 0.06}, emissif: [3.0, 2.1, 1.5], versBord: 0.6}), []);
	const mR = useMemo(() => matFX({...LUM, coord: "v", seuils: [0.25, 0.62], bruit: {canal: 2, echelle: [1, 1], force: 0.1}, emissif: [3.0, 2.0, 1.5], versBord: 0.85}), []);
	const mC = useMemo(() => matFX({...LUM, coord: "fresnel", seuils: [0.55, 0.85], emissif: [3.2, 2.4, 1.8], versBord: 0.3}), []);
	const R = useMemo(() => {const r = alea(seed * 23); return Array.from({length: n}, () => {const th = r() * 6.28, el = (r() * 2 - 1) * 0.9 + 0.15; return {d: new THREE.Vector3(Math.cos(th) * Math.cos(el), Math.sin(el), Math.sin(th) * Math.cos(el)).normalize(), L: (3.5 + r() * 5) * (r() < 0.25 ? 1.6 : 1), w: 0.16 + r() * 0.2, del: r() * 0.12};});}, [n, seed]);
	const ICO = useMemo(() => new THREE.IcosahedronGeometry(1, 1), []);
	if (!V.vivant) return null;
	for (const m of [mE, mR, mC]) regler(m, {t: age, erosion: V.e});
	if (forme === "etoile") {
		const pul = 1 + Math.sin(age * 9) * 0.06, k = V.k * pul * s;
		return (
			<group>
				<FaceCam p={p} roule={age * 0.5}><mesh geometry={ETOILE4} material={mE} scale={k * 1.25} renderOrder={9} /></FaceCam>
				<FaceCam p={p} roule={Math.PI / 4 - age * 0.8}><mesh geometry={ETOILE4} material={mE} scale={[k * 0.55, k * 0.55, 1]} position={[0, 0, 0.02]} renderOrder={10} /></FaceCam>
				<HaloFX p={p} c="#ffd860" s={k * 3.2} o={0.28 * V.l} />
				<Anneau5 p={p} age={age} rayon={2.6 * s} c="#fff4c0" vertical />
				<LumFX p={p} c="#ffd27a" i={lumiere * V.l} portee={20} />
			</group>
		);
	}
	return (
		<group position={p} scale={s}>
			{R.map((r, i) => {
				const a = cl((age - r.del) / 0.16, 0, 1), L = r.L * (a > 0 ? dos(a, 0.8) : 0);
				if (L <= 0.01) return null;
				const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), r.d);
				return <mesh key={i} geometry={RAYON_G} material={mR} position={r.d.clone().multiplyScalar(0.6).toArray()} quaternion={q} scale={[r.w * (1 - V.e * 0.4), L, r.w * (1 - V.e * 0.4)]} />;
			})}
			<mesh geometry={ICO} material={mC} scale={1.6 * V.k * (1 - V.e * 0.5)} />
			<HaloFX p={[0, 0, 0]} c="#ffd860" s={12} o={0.3 * V.l} />
			<Anneau5 p={[0, 0, 0]} age={age - 0.05} rayon={8} c="#fff6d0" vertical />
			<Anneau5 p={[0, -p[1], 0]} age={age - 0.02} rayon={16} c="#fff2c0" />
			<Etincelles5 p={[0, 0, 0]} age={age - 0.05} n={30} c="#ffe88a" vitesse={15} haut={1.4} />
			<LumFX p={[0, 0.5, 0]} c="#ffd890" i={lumiere * 2.4 * V.l} portee={36} ombre />
		</group>
	);
};

// ---------------------------------------------------------------- air
const LATTE = new THREE.BoxGeometry(1, 0.12, 0.35);
/** Air : tornade turquoise en anneaux de lanières (aplats blanc / turquoise clair / turquoise) qui tournent à des vitesses
 *  différentes et s'évasent vers le haut, traits de vent dorés qui tournent au sol, débris (planches, confettis) qui montent
 *  en spirale. Naissance du sol vers le haut. */
export const Air5: React.FC<{p: V3; age: number; dur?: number; h?: number; seed?: number; lumiere?: number}> = ({p, age, dur = 3.2, h = 16, seed = 9, lumiere = 30}) => {
	const V = vie(age, dur, {nais: 0.25, fin: 0.8});
	const mats = useMemo(() => [0, 1, 2].map((i) => matFX({teintes: ["#ffffff", "#a8f4e8", "#46cdbd"], seuils: [0.34 + i * 0.04, 0.66], coord: "v", bruit: {canal: 2, echelle: [3, 1], force: 1.25 - i * 0.15, tourne: true},
		defile: [0.0, 1.6 + i * 0.5], emissif: [1.45, 1.2, 1.05], erosion: 0.2 + i * 0.06, versBord: 0, lisere: {c: "#ffffff", l: 0.04}, graine: seed + i * 11})), [seed]);
	const mSol = useMemo(() => matFX({teintes: ["#fff4c8", "#ffe08a", "#e8b450"], coord: "u", emissif: [1.3, 1.15, 1], bruit: {canal: 2, echelle: [1, 2], force: 0.5}, erosion: 0.35, defile: [0, 1.2], versBord: 0}), []);
	const anneaux = useMemo(() => Array.from({length: 13}, (_, i) => {const f = i / 12, R = 0.9 + Math.pow(f, 1.5) * 4.2; return {y: f * h, R, w: 4 + (i % 3) * 1.4, d: f * 0.22, m: i % 3, g: new THREE.CylinderGeometry(R * 1.1, R * 0.92, h / 12 * 1.25, 30, 1, true)};}), [h]);
	const sol = useMemo(() => Array.from({length: 7}, (_, i) => ({r: 2.5 + i * 0.9, a0: i * 1.7, len: 1.6 + (i % 3) * 0.6, w: 3 - i * 0.2, g: new THREE.RingGeometry(1, 1.035, 40, 1, 0, 1.6 + (i % 3) * 0.6)})), []);
	const deb = useMemo(() => {const r = alea(seed * 5), c = ["#f3c12c", "#5a3cc0", "#d8402c", "#7a5432", "#8a6440", "#2aa4d8"]; return Array.from({length: 22}, (_, i) => ({a: r() * 6.28, y0: r(), v: 0.25 + r() * 0.3, w: 3 + r() * 2, s: i < 8 ? 0.9 + r() * 0.8 : 0.35 + r() * 0.2, c: c[i < 8 ? 3 + (i % 2) : i % 6], rot: [r() * 6, r() * 6, r() * 6] as V3}));}, [seed]);
	const mDeb = useMemo(() => deb.map((d) => new THREE.MeshStandardMaterial({color: d.c, roughness: 0.8, flatShading: true})), [deb]);
	if (!V.vivant) return null;
	for (const m of [...mats, mSol]) regler(m, {t: age, erosion: V.e});
	return (
		<group position={p}>
			{anneaux.map((a, i) => {
				const ka = cl((age - a.d) / 0.16, 0, 1), k = ka > 0 ? dos(ka, 1.5) : 0;
				if (k <= 0) return null;
				return <mesh key={i} geometry={a.g} material={mats[a.m]} position={[Math.sin(age * 1.3 + i * 0.5) * 0.15 * i / 12, a.y * Math.min(1, k) + h / 24, 0]} rotation={[0, -age * a.w, 0]} scale={[k, 1, k]} />;
			})}
			{sol.map((s, i) => <mesh key={i} geometry={s.g} material={mSol} rotation={[-Math.PI / 2, 0, s.a0 + age * s.w]} position={[0, 0.06 + i * 0.002, 0]} scale={s.r * V.k} />)}
			{deb.map((d, i) => {
				const u = (d.y0 + age * d.v) % 1, f = u, R = (0.9 + Math.pow(f, 1.5) * 4.2) * 1.15, a = d.a + age * d.w;
				if (age < 0.35 + d.y0 * 0.4) return null;
				return <mesh key={i} geometry={LATTE} material={mDeb[i]} position={[Math.cos(a) * R, f * h, Math.sin(a) * R]} rotation={[d.rot[0] + age * 3, d.rot[1] + age * 2, d.rot[2]]} scale={d.s * (1 - V.e)} castShadow />;
			})}
			<LumFX p={[0, 3, 0]} c="#9ff0e4" i={lumiere * V.l} portee={20} />
		</group>
	);
};
