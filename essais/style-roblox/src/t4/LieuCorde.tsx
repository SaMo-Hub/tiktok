// « La corde de lettres » (v09, ville-absurde, 19/12/2026) : deux villes l'une au-dessus de l'autre, reliées par une seule corde.
//  - EN HAUT (sol de nuages à y = 70) : île de nuages moelleux (dessus blanc ensoleillé, dessous lavande), place en planches au bord
//    du nuage avec garde-corps blanc et petit balcon, potence à poulie d'où pend la corde, terrasse de café, mât d'horloge, mairie
//    à fronton et drapeau, maisons pastel à toits arrondis, petites îles plus loin.
//  - LE BROUILLARD (y 24 → 56) : couche « épaisse comme de la purée ». C'est un VOLUME : chaque matière de la scène reçoit
//    (`BrumeCorde`, onBeforeCompile) le brouillard calculé le long du rayon caméra → point (marche de 36 pas dans un cylindre de
//    rayon R, bords bruités), plus une brume de rue sous la couche. Dessus : bosses de nuages (`Bosses`) et, au-delà de R, une mer
//    de nuages jusqu'à l'horizon. Vue d'en bas : plafond gris lumineux sans ciel.
//  - EN BAS (y = 0) : place pavée et ruelles, maisons hautes grises et bleu ardoise à volets, boulangerie à vitrine chaude,
//    réverbères allumés, flaques, boîtes aux lettres qui débordent, linge qui ne sèche pas ; au pied de la corde, socle de pierre à
//    anneau, banc, et la place du fauteuil de Mathilde.
//  - `CordeLettres` : tresse de bandes de papier écrites (3 brins), de l'anneau à la poulie ; `coupe` / `chute` ; `Seau` en fer-blanc.
// Vues : `vue` = "haut" | "bas" | "dedans" | "carte" règle le brouillard (la carte postale coupe le volume devant la corde et cache
// ce qui est devant, pour voir les deux mondes). Lumière : `ECL_CORDE.haut | bas | carte`. Repères : `CORDE` (repère local).
import React, {useLayoutEffect, useMemo, useRef} from "react";
import * as THREE from "three";
import {useFrame, useThree} from "@react-three/fiber";
import {mergeGeometries} from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type {V3} from "./Decor4";
import {Drapeau, Lot, Maillages, Nuages, Point, Reverbere, boite, cylindre} from "./Archi4";
import {alea, nuance, toile} from "./Tex4";
import {ardoises, bois2, dalles2, enduit, matJeu, matLumi, matUni} from "./Mat4";
import type {Eclairage4Props} from "./Eclairage4";

const rad = THREE.MathUtils.degToRad;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ================================================================ repères (local)
/** Repères du lieu (repère local, ajouter `O`). La corde est l'axe x = 0, z = 0. */
export const CORDE = {
	O: [-70000, 0, 0] as V3,
	/** bas et haut de la couche de brouillard, sol de la ville d'en haut, rayon du monde (volume de brume) */
	H0: 24, H1: 56, YH: 70, R: 110,
	/** la corde : du haut de l'anneau (bas) jusqu'à la poulie (point où elle quitte la roue) */
	bas: 1.25, haut: 77.4, rayon: 0.2,
	/** roue de la poulie (centre, rayon), taquet où revient la corde */
	poulie: [-0.5, 77.4, -0.226] as V3, roue: 0.55, taquet: [-1.82, 72.0, -0.82] as V3,
	/** EN HAUT : balcon au bout duquel arrive le seau (Céleste s'y tient), garde-corps de la place, terrasse, horloge, mairie */
	balcon: [0, 70, -1.2] as V3, garde: -2.5, celeste: [1.1, 70, -1.0] as V3,
	terrasse: [8, 70, -7] as V3, tables: [[6.4, 70, -5.6], [9.8, 70, -8.4]] as V3[], horloge: [-6.5, 70, -5.5] as V3, cadran: [-6.5, 77.6, -5.5] as V3,
	mairie: [0, 70, -24] as V3, placeHaut: [0, 70, -10] as V3,
	/** EN BAS : socle à anneau, banc, fauteuil de Mathilde (lacet 25), place de Léo, boulangerie, place, réverbères */
	socle: [0, 0, 0] as V3, banc: [2.9, 0, -1.6] as V3, fauteuil: [-3.6, 0, -2.2] as V3, fauteuilLacet: 25, leo: [0.9, 0, 1.7] as V3,
	boulangerie: [-10.5, 0, -10.5] as V3, placeBas: [0, 0, 0] as V3,
	reverberes: [[6.6, 0, 6.2], [-6.8, 0, 5.8], [-7.6, 0, -6.4], [7.4, 0, -6.8], [2.2, 0, 17], [-17, 0, 1.8], [18, 0, -2.4]] as V3[],
	/** passant enseveli sous la corde tombée (17c) et autres tas */
	passant: [5.4, 0, 3.6] as V3,
};

// ================================================================ brouillard volumique (toutes les matières)
const U = {
	uBrOn: {value: 0}, uBrO: {value: new THREE.Vector3()}, uBrH0: {value: CORDE.H0}, uBrH1: {value: CORDE.H1}, uBrR: {value: CORDE.R},
	uBrDB: {value: 0.1}, uBrDC: {value: 0.3}, uBrNear: {value: 8}, uBrCoupe: {value: 1e6}, uBrT: {value: 0}, uBrDim: {value: 1}, uBrGris: {value: 0}, uBrBanc: {value: 0},
	uBrRue: {value: new THREE.Color("#84909e")}, uBrDessous: {value: new THREE.Color("#868e9b")}, uBrDessus: {value: new THREE.Color("#fdf8ee")},
};
export const BRUME_GLSL = /* glsl */ `
uniform float uBrOn; uniform vec3 uBrO; uniform float uBrH0; uniform float uBrH1; uniform float uBrR; uniform float uBrDB; uniform float uBrDC;
uniform float uBrNear; uniform float uBrCoupe; uniform float uBrT; uniform float uBrDim; uniform float uBrGris; uniform float uBrBanc; uniform vec3 uBrRue; uniform vec3 uBrDessous; uniform vec3 uBrDessus;
float brH(vec2 p) {return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);}
float brN(vec2 p) {vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
	return mix(mix(brH(i), brH(i + vec2(1.0, 0.0)), f.x), mix(brH(i + vec2(0.0, 1.0)), brH(i + vec2(1.0, 1.0)), f.x), f.y) * 2.0 - 1.0;}
float brDens(vec3 p) {
	float r = length(p.xz), bord = 1.0 - smoothstep(uBrR - 18.0, uBrR, r);
	float n1 = brN(p.xz * 0.045 + vec2(uBrT * 0.02, 0.0)) + 0.5 * brN(p.xz * 0.11 - vec2(0.0, uBrT * 0.03));
	float n2 = brN(p.xz * 0.05 + vec2(3.7, uBrT * 0.015)) + 0.5 * brN(p.xz * 0.13 + 1.3);
	float b0 = uBrH0 + 2.2 * n1, b1 = uBrH1 + 2.6 * n2;
	float couche = smoothstep(b0 - 1.5, b0 + 1.5, p.y) * (1.0 - smoothstep(b1 - 2.0, b1 + 1.0, p.y));
	float bas = 1.0 - smoothstep(b0 - 4.0, b0, p.y);
	// banc de brume bas et continu au-dessus des toits (carte postale) : du haut des maisons jusque sous la couche, bord haut bruité
	float b2 = b0 - 3.0 + 2.5 * brN(p.xz * 0.06 + vec2(1.7, uBrT * 0.02));
	float banc = smoothstep(9.0, 17.0, p.y) * (1.0 - smoothstep(b2 - 2.5, b2 + 1.5, p.y));
	return bord * (uBrDB * bas + uBrDC * couche + uBrBanc * banc);
}
vec3 brCouleur(vec3 p) {float y = p.y; vec3 c = y < uBrH0 ? mix(uBrRue, uBrDessous, smoothstep(uBrH0 - 10.0, uBrH0, y)) : mix(uBrDessous, uBrDessus, smoothstep(uBrH0 + 2.0, uBrH1 - 2.0, y));
	// grumeaux de la purée : lumière et ombre douces dans la couche
	vec2 q = vec2(p.x * 0.05 + p.z * 0.03, y * 0.07);
	q += 0.9 * vec2(brN(q * 1.7 + vec2(uBrT * 0.01, 3.1)), brN(q * 1.7 + vec2(5.2, -uBrT * 0.01)));
	float g = brN(q * 2.2) + 0.5 * brN(q * 5.1 + 7.1) + 0.25 * brN(q * 11.0 - 2.3);
	return c * (1.0 + 0.17 * g * smoothstep(uBrH0 - 2.0, uBrH0 + 3.0, y));}
vec4 brMarche(vec3 C, vec3 P) {
	vec3 d = P - C; float L = length(d);
	if (L < 1e-3 || uBrOn < 0.5) return vec4(0.0, 0.0, 0.0, 1.0);
	float s0 = 0.0, s1 = 1.0, ylo = -3.0, yhi = uBrH1 + 5.0;
	if (abs(d.y) < 1e-5) {if (C.y < ylo || C.y > yhi) return vec4(0.0, 0.0, 0.0, 1.0);}
	else {float a = (ylo - C.y) / d.y, b = (yhi - C.y) / d.y; s0 = max(s0, min(a, b)); s1 = min(s1, max(a, b));}
	vec2 c2 = C.xz, d2 = d.xz; float A = dot(d2, d2), B = 2.0 * dot(c2, d2), Cc = dot(c2, c2) - uBrR * uBrR;
	if (A > 1e-8) {float disc = B * B - 4.0 * A * Cc; if (disc < 0.0) return vec4(0.0, 0.0, 0.0, 1.0); float sq = sqrt(disc); s0 = max(s0, (-B - sq) / (2.0 * A)); s1 = min(s1, (-B + sq) / (2.0 * A));}
	else if (Cc > 0.0) return vec4(0.0, 0.0, 0.0, 1.0);
	if (uBrCoupe < 1e5) {if (abs(d.z) < 1e-5) {if (C.z > uBrCoupe) return vec4(0.0, 0.0, 0.0, 1.0);} else {float sz = (uBrCoupe - C.z) / d.z; if (d.z > 0.0) s1 = min(s1, sz); else s0 = max(s0, sz);}}
	s0 = max(s0, uBrNear / L);
	if (s1 <= s0) return vec4(0.0, 0.0, 0.0, 1.0);
	float ds = (s1 - s0) / 36.0, j = brH(gl_FragCoord.xy * 0.73), tau = 0.0; vec3 acc = vec3(0.0);
	for (int i = 0; i < 36; i++) {
		float s = s0 + (float(i) + j) * ds; vec3 p = C + d * s;
		float de = brDens(p) * ds * L;
		acc += brCouleur(p) * (1.0 - exp(-de)) * exp(-tau); tau += de;
		if (tau > 7.0) break;
	}
	return vec4(acc, exp(-tau));
}`;
const TYPES = (m: THREE.Material) => {const a = m as unknown as Record<string, boolean>; return a.isMeshStandardMaterial || a.isMeshPhysicalMaterial || a.isMeshBasicMaterial || a.isMeshLambertMaterial || a.isMeshPhongMaterial || a.isMeshToonMaterial;};
const patcher = (m: THREE.Material) => {
	if (m.userData.brumeCorde || !TYPES(m)) return;
	m.userData.brumeCorde = true;
	const add = m.blending !== THREE.NormalBlending, basique = (m as THREE.MeshBasicMaterial).isMeshBasicMaterial === true;
	const avant = m.onBeforeCompile, cle = m.customProgramCacheKey;
	m.onBeforeCompile = function (sh, r) {
		avant.call(this, sh, r);
		Object.assign(sh.uniforms, U);
		sh.vertexShader = "varying vec3 vBrW;\n" + sh.vertexShader.replace("#include <project_vertex>", `#include <project_vertex>
		{vec4 w = vec4(transformed, 1.0);
		#ifdef USE_INSTANCING
		w = instanceMatrix * w;
		#endif
		vBrW = (modelMatrix * w).xyz;}`);
		sh.fragmentShader = "varying vec3 vBrW;\n" + BRUME_GLSL + "\n" + sh.fragmentShader.replace("#include <fog_fragment>", `
		if (uBrOn > 0.5) {
			vec3 q = vBrW - uBrO;
			${basique ? "" : "{float kb = 1.0 - smoothstep(uBrH0 - 6.0, uBrH0, q.y); gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(dot(gl_FragColor.rgb, vec3(0.3, 0.55, 0.15))), uBrGris * kb) * mix(1.0, uBrDim, kb);}"}
			vec4 bm = brMarche(cameraPosition - uBrO, q);
			${add ? "gl_FragColor.rgb *= bm.a;" : "gl_FragColor.rgb = gl_FragColor.rgb * bm.a + bm.rgb;"}
		}
		#include <fog_fragment>`);
	};
	m.customProgramCacheKey = () => `brumeCorde-${add}-${basique}-` + cle.call(m);
	m.needsUpdate = true;
};
export type VueCorde = "haut" | "bas" | "dedans" | "carte";
/** Réglages du brouillard par vue : densité de la brume de rue, de la couche, distance nette, plan de coupe (z local), assombrissement d'en bas. */
export const BRUME_VUES: Record<VueCorde, {db: number; dc: number; near: number; coupe: number; dim: number; gris?: number; banc?: number}> = {
	haut: {db: 0.1, dc: 0.3, near: 8, coupe: 1e6, dim: 1},
	bas: {db: 0.085, dc: 0.3, near: 9, coupe: 1e6, dim: 1, gris: 0.35},
	dedans: {db: 0.085, dc: 0.2, near: 1.5, coupe: 1e6, dim: 1},
	carte: {db: 0.011, dc: 0.07, near: 0, coupe: 3, dim: 0.95, gris: 0.6, banc: 0.045},
};
/** Pose le brouillard (le lieu le fait) : patche toutes les matières de la scène, règle les uniformes. */
export const BrumeCorde: React.FC<{t: number; vue: VueCorde; o?: Partial<typeof BRUME_VUES.bas>}> = ({t, vue, o}) => {
	const {scene} = useThree();
	const grp = useRef<THREE.Group>(null);
	const regler = () => {
		const b = {...BRUME_VUES[vue], ...o};
		const w = grp.current ? grp.current.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3();
		U.uBrOn.value = 1; U.uBrO.value.copy(w); U.uBrT.value = t;
		U.uBrDB.value = b.db; U.uBrDC.value = b.dc; U.uBrGris.value = b.gris ?? 0; U.uBrBanc.value = b.banc ?? 0; U.uBrNear.value = b.near; U.uBrCoupe.value = b.coupe; U.uBrDim.value = b.dim;
		scene.traverse((ob) => {const m = (ob as THREE.Mesh).material; if (!m) return; (Array.isArray(m) ? m : [m]).forEach(patcher);});
	};
	useLayoutEffect(() => {regler(); return () => {U.uBrOn.value = 0;};});
	useFrame(regler);
	return <group ref={grp} />;
};

// ================================================================ ciel (dôme qui suit la caméra)
const CIEL_V = `varying vec3 vW; void main() {vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; gl_Position.z = gl_Position.w * 0.99999;}`;
const CIEL_F = `uniform float uBrDebug; varying vec3 vW; uniform vec3 uSoleil; uniform vec3 uZen; uniform vec3 uHor; uniform vec3 uSous; uniform vec3 uFond;
${BRUME_GLSL}
void main() {
	vec3 C = cameraPosition, v = normalize(vW - C);
	vec3 c = mix(uHor, uZen, pow(smoothstep(0.0, 0.45, v.y), 0.6));
	c = mix(c, mix(uSous, uFond, smoothstep(0.05, 0.6, -v.y)), 1.0 - smoothstep(-0.06, 0.02, v.y));
	float s = max(dot(v, normalize(uSoleil)), 0.0);
	c += vec3(1.0, 0.78, 0.5) * (pow(s, 10.0) * 0.28 + pow(s, 900.0) * 5.0) * smoothstep(-0.05, 0.05, v.y);
	vec4 bm = brMarche(C - uBrO, C + v * 700.0 - uBrO);
	gl_FragColor = vec4(c * bm.a + bm.rgb, 1.0);
	if (uBrDebug > 0.5) gl_FragColor = vec4(1.0 - bm.a, uBrOn, 0.0, 1.0);
}`;
const Ciel: React.FC<{soleil: V3}> = ({soleil}) => {
	const {camera} = useThree();
	const ref = useRef<THREE.Mesh>(null);
	const m = useMemo(() => new THREE.ShaderMaterial({vertexShader: CIEL_V, fragmentShader: CIEL_F, side: THREE.BackSide, depthWrite: false, fog: false,
		uniforms: {...U, uSoleil: {value: new THREE.Vector3()}, uZen: {value: new THREE.Color("#2f78e0")}, uHor: {value: new THREE.Color("#a6d2f6")}, uSous: {value: new THREE.Color("#b4bcc8")}, uFond: {value: new THREE.Color("#7a8492")}, uBrDebug: {value: (globalThis as {DEBUG_CIEL?: number}).DEBUG_CIEL ?? 0}}}), []);
	m.uniforms.uSoleil.value.set(...soleil);
	const suivre = () => {const r = ref.current; if (!r) return; const q = camera.position.clone(); if (r.parent) {r.parent.updateWorldMatrix(true, false); r.parent.worldToLocal(q);} r.position.copy(q);};
	suivre(); useFrame(suivre);
	return <mesh ref={ref} material={m} renderOrder={-10} frustumCulled={false}><sphereGeometry args={[700, 48, 24]} /></mesh>;
};

// ================================================================ nuages (île, bosses de la couche, mer de nuages)
const matNuage = (() => {let m: THREE.MeshStandardMaterial | null = null; return () => (m ??= new THREE.MeshStandardMaterial({vertexColors: true, roughness: 1, emissive: "#efeaff", emissiveIntensity: 0.12}));})();
/** Sphère de nuage colorée par sa normale : dessus blanc, dessous lavande-gris. */
const sphereNuage = (r: number, sx = 1, sy = 0.62, sz = 1, seg = 22) => {
	const g = new THREE.SphereGeometry(r, seg, Math.round(seg * 0.65)); g.scale(sx, sy, sz);
	const n = g.getAttribute("normal"), col = new Float32Array(n.count * 3), haut = new THREE.Color("#ffffff"), bas = new THREE.Color("#b9b2dc"), c = new THREE.Color();
	for (let i = 0; i < n.count; i++) {c.copy(bas).lerp(haut, THREE.MathUtils.smoothstep(n.getY(i), -0.45, 0.55)); col.set([c.r, c.g, c.b], i * 3);}
	g.setAttribute("color", new THREE.BufferAttribute(col, 3)); return g;
};
/** Grappe de sphères aplaties (fusionnées) : `boules` = [x, y, z, r]. */
const grappe = (boules: number[][]) => mergeGeometries(boules.map(([x, y, z, r]) => {const g = sphereNuage(r); g.translate(x, y, z); return g;}), false)!;
/** L'île de nuages de la ville d'en haut : dessus vers y = 70, bord avant sous le balcon (z ≈ −1), ventre jusqu'à y ≈ 58. */
const ileHaut = () => {
	const r = alea(5151), b: number[][] = [];
	for (let i = 0; i < 90; i++) {
		const x = (r() - 0.5) * 66, z = -3 - r() * 50, rr = 4 + r() * 6.5;
		const bordAvant = z > -10 ? 1 : 0;
		b.push([x, 69.6 - rr * 0.62 + r() * 0.5, Math.min(z, -1.6 - rr * 0.8 * bordAvant), rr]);
	}
	// ventre et bord avant festonné
	for (let i = 0; i < 40; i++) {const x = (r() - 0.5) * 56, z = -6 - r() * 40, rr = 5 + r() * 6; b.push([x, 63 - r() * 3, z, rr]);}
	for (let i = 0; i < 14; i++) {const x = -30 + i * 4.6 + (r() - 0.5) * 2, rr = 2.8 + r() * 2.4; if (Math.abs(x) < 3) continue; b.push([x, 68.6 - r() * 2, -1.2 - rr * 0.55, rr]);}
	// sous le balcon : petit nuage qui le porte, sans toucher la corde (x = 0, z = 0)
	b.push([-1.6, 67.2, -2.4, 2.6], [1.8, 67.6, -2.6, 2.4], [0, 66.4, -3.4, 2.8]);
	return grappe(b);
};
/** Petites îles lointaines (plus hautes), avec une ou deux maisons chacune. */
const ILES: [number, number, number, number][] = [[-48, 84, -60, 1], [52, 92, -80, 0.9], [-74, 100, -130, 1.3], [80, 78, -40, 0.8], [30, 108, -170, 1.4]];
const geoIle = (s: number, graine: number) => {const r = alea(graine), b: number[][] = []; for (let i = 0; i < 16; i++) {const rr = (2.5 + r() * 4) * s; b.push([(r() - 0.5) * 14 * s, -rr * 0.5 + r() * 0.5, (r() - 0.5) * 10 * s, rr]);} return grappe(b);};
/** Bosses de nuages posées sur la couche de brouillard (y ≈ 54-58), en instances ; rien à moins de 2 de la corde. */
const Bosses: React.FC<{carte: boolean}> = ({carte}) => {
	const geo = useMemo(() => sphereNuage(1, 1, 0.5, 1, 18), []);
	const items = useMemo(() => {
		const r = alea(808), l: [number, number, number, number][] = [];
		for (let i = 0; i < 420 && l.length < 230; i++) {
			const a = r() * Math.PI * 2, d = 3 + Math.sqrt(r()) * (CORDE.R - 6), x = Math.cos(a) * d, z = Math.sin(a) * d, s = 4 + r() * 7;
			if (Math.hypot(x, z) < s * 0.9 + 2) continue;
			l.push([x, CORDE.H1 - 1.5 + r() * 1.8, z, s]);
		}
		return l;
	}, []);
	const im = useMemo(() => {
		const vis = items.filter(([, , z, s]) => !carte || z + s < 2);
		const m = new THREE.InstancedMesh(geo, matNuage(), vis.length), o = new THREE.Object3D();
		vis.forEach(([x, y, z, s], i) => {o.position.set(x, y, z); o.scale.set(s, s * 0.8, s * 1.1); o.rotation.set(0, i, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix);});
		m.receiveShadow = true; return m;
	}, [items, carte, geo]);
	return <primitive object={im} />;
};
/** Dessous de nuage de la carte postale (vue « carte » seulement) : une rangée continue de bosses blanches qui prolonge le ventre
 *  de l'île au bas de la couche ensoleillée (y ≈ 53-57) ; derrière la corde au centre (z −3), jamais devant elle. Plus aucun
 *  bourrelet détaché : le reste de la matière vient du brouillard (dégradé, volutes, banc bas au-dessus des toits). */
const Bourrelets: React.FC = () => {
	const geo = useMemo(() => sphereNuage(1, 1, 0.62, 1, 20), []);
	const im = useMemo(() => {
		const r = alea(4242), l: number[][] = [];
		for (let x = -46; x <= 46; x += 2.4) {const s = 3.9 + r() * 0.9, xx = x + (r() - 0.5) * 0.6, devantCorde = Math.abs(xx) < s * 1.25 + 0.6; l.push([xx, CORDE.H1 - 0.6 + r() * 0.8, devantCorde ? -(s + 0.7) : -1.2 + r() * 1.6, s]);}
		for (let x = -45; x <= 45; x += 3.6) {const xx = x + (r() - 0.5), s = 4.4 + r(); l.push([xx, CORDE.H1 + 0.6 + r() * 0.6, Math.abs(xx) < s * 1.25 + 0.6 ? -(s + 0.7) : -4.5 - r() * 2, s]);}
		const m = new THREE.InstancedMesh(geo, matNuage(), l.length), o = new THREE.Object3D();
		l.forEach(([x, y, z, s], i) => {o.position.set(x, y, z); o.scale.set(s * 1.25, s * 0.95, s); o.rotation.set(0, i * 0.7, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix);});
		return m;
	}, [geo]);
	return <primitive object={im} />;
};
/** Mer de nuages au-delà du volume (jusqu'à l'horizon) : anneau face vers le haut + bosses lointaines. Pas dans la carte postale. */
const texMer = () => toile("mer-nuages-corde", 512, 512, (g) => {
	g.fillStyle = "#f4f2fa"; g.fillRect(0, 0, 512, 512); const r = alea(31);
	for (let i = 0; i < 900; i++) {const x = r() * 512, y = r() * 512, s = 6 + r() * 26; const d = g.createRadialGradient(x, y, 0, x, y, s); d.addColorStop(0, "rgba(255,255,255,0.7)"); d.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = d; g.fillRect(x - s, y - s, s * 2, s * 2);}
	for (let i = 0; i < 500; i++) {const x = r() * 512, y = r() * 512, s = 6 + r() * 20; const d = g.createRadialGradient(x, y, 0, x, y, s); d.addColorStop(0, "rgba(190,184,224,0.35)"); d.addColorStop(1, "rgba(190,184,224,0)"); g.fillStyle = d; g.fillRect(x - s, y - s, s * 2, s * 2);}
}, [40, 40]);
const MerNuages: React.FC = () => {
	const geo = useMemo(() => sphereNuage(1, 1, 0.45, 1, 14), []);
	const im = useMemo(() => {
		const r = alea(909), n = 260, m = new THREE.InstancedMesh(geo, matNuage(), n), o = new THREE.Object3D();
		for (let i = 0; i < n; i++) {const a = r() * Math.PI * 2, d = CORDE.R - 8 + Math.pow(r(), 1.6) * 520, s = 8 + r() * 16 + d * 0.03; o.position.set(Math.cos(a) * d, CORDE.H1 - 1 + r() * 2, Math.sin(a) * d); o.scale.set(s, s * 0.6, s); o.updateMatrix(); m.setMatrixAt(i, o.matrix);}
		return m;
	}, [geo]);
	const mat = useMemo(() => new THREE.MeshStandardMaterial({map: texMer(), roughness: 1, emissive: "#ece8ff", emissiveIntensity: 0.18}), []);
	return (<group>
		<mesh material={mat} position={[0, CORDE.H1 - 0.4, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><ringGeometry args={[CORDE.R - 14, 1600, 96, 1]} /></mesh>
		<primitive object={im} />
	</group>);
};

// ================================================================ la corde de lettres
/** Écriture penchée procédurale (pas de vrais mots) le long d'une ligne : `along` = sens de la ligne (canvas y), `perp` = hauteur
 *  des lettres (canvas x). Boucles, hampes, mots séparés, inclinaison. */
const ecrire = (g: CanvasRenderingContext2D, x0: number, y0: number, y1: number, taille: number, r: () => number, couleur: string) => {
	g.strokeStyle = couleur; g.lineWidth = Math.max(1.6, taille * 0.13); g.lineCap = "round"; g.lineJoin = "round";
	let y = y0 + r() * taille * 2;
	while (y < y1 - taille * 2) {
		const lettres = 2 + Math.floor(r() * 6), pas = taille * 0.62;
		g.beginPath();
		let first = true;
		for (let k = 0; k < lettres; k++) {
			const haut = r() < 0.18 ? 2.1 : r() < 0.12 ? -1.4 : 1, boucle = 0.35 + r() * 0.35;
			for (let i = 0; i <= 10; i++) {
				const u = i / 10, ph = u * Math.PI * 2;
				const perp = (haut > 0 ? haut : 1) * taille * (1 - Math.cos(ph)) / 2 * (haut < 0 && u > 0.5 ? -1.3 : 1);
				const along = y + u * pas - Math.sin(ph) * boucle * pas * 0.5 + perp * 0.38;
				const px = x0 - perp + (r() - 0.5) * 0.6;
				if (first) {g.moveTo(px, along); first = false;} else g.lineTo(px, along);
			}
			y += pas;
		}
		g.stroke();
		y += taille * (0.9 + r() * 0.8);
	}
};
const PAPIERS = ["#f1e7cf", "#e6d4a6", "#ece2c8", "#dde2e8", "#f0e0d6", "#e9dcb4", "#f4eee0"];
const ENCRES = ["rgba(52,70,140,0.78)", "rgba(40,58,120,0.7)", "rgba(104,70,40,0.72)", "rgba(70,60,110,0.7)"];
/** Texture de la tresse : u = tour (3 brins de 1/3), v = 4 unités de corde. Bandes de papier successives, écriture le long du brin. */
const texCorde = () => {
	const t = toile("corde-lettres-2", 1024, 2048, (g) => {
		const r = alea(1966), W = 1024 / 3, H = 2048, PX = 512;
		for (let b = 0; b < 3; b++) {
			const x0 = b * W;
			let y = -r() * 300;
			while (y < H) {
				const len = (0.5 + r() * 1.0) * PX, pap = PAPIERS[Math.floor(r() * PAPIERS.length)], encre = ENCRES[Math.floor(r() * ENCRES.length)];
				g.save(); g.beginPath(); g.rect(x0, Math.max(0, y), W, len + 6); g.clip();
				g.fillStyle = pap; g.fillRect(x0, y, W, len + 6);
				// écriture : 3 lignes le long du brin
				for (let l = 0; l < 3; l++) ecrire(g, x0 + W * (0.3 + l * 0.27), y + 10, y + len, 26 + r() * 6, r, encre);
				// bord de la bande (en biais) et petite ombre
				g.restore();
				g.fillStyle = "rgba(90,70,40,0.45)"; g.beginPath(); g.moveTo(x0, y + len); g.lineTo(x0 + W, y + len - 26); g.lineTo(x0 + W, y + len - 20); g.lineTo(x0, y + len + 6); g.fill();
				g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.moveTo(x0, y + len + 6); g.lineTo(x0 + W, y + len - 20); g.lineTo(x0 + W, y + len - 16); g.lineTo(x0, y + len + 10); g.fill();
				y += len;
			}
			// rondeur du brin : bords sombres (creux entre les brins), milieu clair
			const d = g.createLinearGradient(x0, 0, x0 + W, 0);
			d.addColorStop(0, "rgba(60,40,20,0.55)"); d.addColorStop(0.16, "rgba(60,40,20,0.1)"); d.addColorStop(0.5, "rgba(255,255,255,0.08)"); d.addColorStop(0.84, "rgba(60,40,20,0.1)"); d.addColorStop(1, "rgba(60,40,20,0.55)");
			g.fillStyle = d; g.fillRect(x0, 0, W, H);
		}
	});
	t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
};
export const matCorde = (() => {let m: THREE.MeshStandardMaterial | null = null; return () => (m ??= new THREE.MeshStandardMaterial({map: texCorde(), roughness: 0.88}));})();
/** Pas de torsion d'un brin (unités) et longueur d'une répétition de la texture le long de la corde. */
const PAS_TORSION = 1.15, TUILE_V = 4;
/** Tube de corde tressée le long d'une ligne de points (repère local) : section à 3 lobes qui tourne, UV qui suivent les brins. */
export const geoCorde = (pts: THREE.Vector3[], R = CORDE.rayon, ds = 0.05, M = 20) => {
	// rééchantillonnage régulier
	const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1]));
	const L = cum[cum.length - 1], n = Math.max(2, Math.ceil(L / ds)), c: THREE.Vector3[] = [], ss: number[] = [];
	for (let i = 0, k = 0; i <= n; i++) {const s = (i / n) * L; while (k < pts.length - 2 && cum[k + 1] < s) k++; const f = (s - cum[k]) / Math.max(1e-6, cum[k + 1] - cum[k]); c.push(pts[k].clone().lerp(pts[k + 1], Math.min(1, Math.max(0, f)))); ss.push(s);}
	// repères par transport parallèle
	const T = c.map((p, i) => c[Math.min(i + 1, n)].clone().sub(c[Math.max(i - 1, 0)]).normalize());
	let N0 = Math.abs(T[0].y) < 0.9 ? V(0, 1, 0).cross(T[0]).normalize() : V(1, 0, 0).cross(T[0]).normalize();
	const pos = new Float32Array((n + 1) * (M + 1) * 3), uv = new Float32Array((n + 1) * (M + 1) * 2), idx: number[] = [];
	for (let i = 0; i <= n; i++) {
		if (i > 0) {const q = new THREE.Quaternion().setFromUnitVectors(T[i - 1], T[i]); N0 = N0.clone().applyQuaternion(q).normalize();}
		const B = T[i].clone().cross(N0).normalize();
		for (let j = 0; j <= M; j++) {
			const th = (j / M) * Math.PI * 2, u = j / M - ss[i] / PAS_TORSION, f = Math.abs(Math.sin(3 * Math.PI * u)), rr = R * (0.78 + 0.22 * Math.sqrt(f));
			const p = c[i].clone().addScaledVector(N0, Math.cos(th) * rr).addScaledVector(B, Math.sin(th) * rr), k = i * (M + 1) + j;
			pos.set([p.x, p.y, p.z], k * 3); uv.set([u, ss[i] / TUILE_V], k * 2);
			if (i < n && j < M) {const a = k, b = k + M + 1; idx.push(a, b, a + 1, b, b + 1, a + 1);}
		}
	}
	const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
	return g;
};
/** Bouts de papier qui s'effilochent à une extrémité coupée (`p`, direction `d` = vers l'extérieur du bout). */
export const Effiloche: React.FC<{p: THREE.Vector3; d: THREE.Vector3; graine?: number}> = ({p, d, graine = 3}) => {
	const r = alea(graine), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize());
	const bouts = Array.from({length: 7}, () => ({a: r() * Math.PI * 2, l: 0.12 + r() * 0.22, b: (r() - 0.5) * 0.9, c: PAPIERS[Math.floor(r() * PAPIERS.length)]}));
	return (<group position={p} quaternion={q}>{bouts.map((b, i) => <mesh key={i} material={matUni(b.c, 0.9, 0, 0, true)} position={[Math.cos(b.a) * 0.11, b.l / 2, Math.sin(b.a) * 0.11]} rotation={[b.b, b.a, b.b * 0.6]}><planeGeometry args={[0.09, b.l]} /></mesh>)}</group>);
};
/** Ligne de la corde intacte : de l'anneau, droite jusqu'à la roue, par-dessus la roue, puis jusqu'au taquet du poteau. */
const ligneIntacte = (deY = CORDE.bas, jusquA = 1) => {
	const P = CORDE.poulie, R = CORDE.roue + CORDE.rayon * 0.6, c = V(...P), dirPoteau = V(P[0], 0, P[2]).normalize(), pts: THREE.Vector3[] = [];
	pts.push(V(0, deY, 0), V(0, CORDE.haut, 0));
	// la corde monte, passe sur le haut de la roue et s'y arrête (un seul brin visible sous la poulie ; plus de retour vers le taquet)
	for (let i = 1; i <= 7; i++) {const a = (i / 12) * Math.PI; pts.push(c.clone().addScaledVector(dirPoteau, -Math.cos(a) * R).add(V(0, Math.sin(a) * R, 0)));}
	return jusquA < 1 ? pts : pts;
};
/** Spirale au sol (corde tombée) : position à la longueur `s` depuis le centre (pied de la corde). */
const spirale = (s: number, ecart = 0.95, r0 = 0.9) => {
	// ρ = r0 + b φ, longueur ≈ r0 φ + b φ²/2  →  φ(s)
	const b = ecart / (2 * Math.PI), phi = (-r0 + Math.sqrt(r0 * r0 + 2 * b * s)) / b, rho = r0 + b * phi;
	return V(Math.cos(phi) * rho, 0.22 + 0.08 * Math.sin(phi * 3.1), Math.sin(phi) * rho);
};
export type PropsCorde = {t: number; /** treuil de puits à la place du mât et du bras (partie 2) */ treuil?: boolean; /** hauteur (y local) de la coupure ; absent = intacte */ coupe?: number; /** 0…1 : la partie basse tombe en spirale puis s'étale au sol */ chute?: number;
	/** y local du fond du seau (null = pas de seau) */ seau?: number | null; /** objets posés dans le seau (repère du seau : fond à y 0,05) */ contenu?: React.ReactNode;
	/** agrandissement du seau (1 ; 2,5 dans la carte postale pour qu'on le lise) */ echelleSeau?: number};
/** La corde de lettres (repère local du lieu) avec son seau. */
export const CordeLettres: React.FC<PropsCorde> = ({t, coupe, chute = 0, seau = 38, contenu, echelleSeau = 1, treuil = false}) => {
	const mat = matCorde();
	const geo = useMemo(() => {
		if (coupe === undefined) return {bas: geoCorde(ligneIntacte()), haut: null as THREE.BufferGeometry | null, bout: null as THREE.Vector3 | null, dirBout: V(0, 1, 0)};
		const pH = ligneIntacte(); pH[0] = V(0, coupe + 0.04, 0);
		const haut = geoCorde(pH);
		const Lc = coupe - CORDE.bas, k = Math.max(0, Math.min(1, chute)), tombe = (Lc + 8) * k * k, pts: THREE.Vector3[] = [];
		const n = Math.ceil(Lc / 0.25);
		const posee = Math.max(0, tombe - 1.0);
		const bout = spirale(Math.min(posee, Lc));
		for (let i = 0; i <= n; i++) {
			const s = (i / n) * Lc;
			if (s <= posee) {pts.push(s < 0.6 ? V(0, CORDE.bas - s * 1.6, 0).lerp(spirale(s), s / 0.6) : spirale(s)); continue;}
			const h = CORDE.bas + s - tombe, w = THREE.MathUtils.smoothstep(h, 0, 16) * Math.min(1, k * 12);
			const tourne = Math.sin(Math.PI * Math.min(1, k * 1.2)) * Math.min(3, h * 0.12);
			const ax = V(0, 0, 0).lerp(V(bout.x, 0, bout.z), 1 - w);
			pts.push(V(ax.x + Math.cos(h * 0.55 + k * 9) * tourne, Math.max(0.25, h), ax.z + Math.sin(h * 0.55 + k * 9) * tourne));
		}
		const g = geoCorde(pts);
		const last = pts[pts.length - 1], prev = pts[pts.length - 2];
		return {bas: g, haut, bout: last, dirBout: last.clone().sub(prev)};
	}, [coupe, chute]);
	// seau : glisse le long du brin vertical, sur le côté +x ; la roue tourne avec lui
	const roue = seau === null || seau === undefined ? 0 : seau / CORDE.roue;
	return (<group>
		<mesh geometry={geo.bas} material={mat} castShadow receiveShadow />
		{geo.haut && <mesh geometry={geo.haut} material={mat} castShadow receiveShadow />}
		{coupe !== undefined && <Effiloche p={V(0, coupe + 0.04, 0)} d={V(0, -1, 0)} graine={5} />}
		{coupe !== undefined && geo.bout && <Effiloche p={geo.bout} d={geo.dirBout} graine={8} />}
		<Poulie angle={roue} treuil={treuil} />
		{seau !== null && seau !== undefined && coupe === undefined && <group position={[0, seau, 0]} scale={echelleSeau}><Seau t={t}>{contenu}</Seau></group>}
	</group>);
};

// ================================================================ le seau
/** Seau en fer-blanc cabossé à anse (repère : fond à y 0, l'anse s'accroche à la corde en (0, 1,55, 0) ; le seau pend à +x de la corde).
 *  Les `children` sont posés dans le seau (fond intérieur à y 0,05, rayon ~0,45). */
export const Seau: React.FC<{t?: number; children?: React.ReactNode; balance?: number}> = ({t = 0, children, balance = 1}) => {
	const geo = useMemo(() => {
		const prof = [V(0, 0.02, 0), V(0.43, 0.0, 0), V(0.45, 0.04, 0), V(0.56, 0.86, 0), V(0.6, 0.9, 0)].map((p) => new THREE.Vector2(p.x, p.y));
		const g = new THREE.LatheGeometry(prof, 28), p = g.getAttribute("position"), r = alea(44);
		const bosses = Array.from({length: 5}, () => ({a: r() * Math.PI * 2, y: 0.2 + r() * 0.5, k: 0.03 + r() * 0.04}));
		for (let i = 0; i < p.count; i++) {
			const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), rr = Math.hypot(x, z);
			if (rr < 0.1) continue;
			let d = 0; for (const b of bosses) d += b.k * Math.exp(-((Math.atan2(Math.sin(a - b.a), Math.cos(a - b.a))) ** 2) / 0.08 - (y - b.y) ** 2 / 0.03);
			p.setXYZ(i, x * (1 - d / rr), y, z * (1 - d / rr));
		}
		g.computeVertexNormals(); return g;
	}, []);
	const fer = matUni("#c5cad2", 0.38, 0.45, 0, true), fil = matUni("#8a9098", 0.4, 0.6);
	const sw = Math.sin(t * 1.7) * 3 * balance;
	return (<group rotation={[0, 0, rad(sw)]}>
		<group position={[0.62, 0, 0]}>
			<mesh geometry={geo} material={fer} castShadow receiveShadow />
			<mesh material={fer} position={[0, 0.9, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.6, 0.03, 6, 28]} /></mesh>
			{[-1, 1].map((k) => <mesh key={k} material={fil} position={[0, 0.82, k * 0.58]}><sphereGeometry args={[0.05, 8, 6]} /></mesh>)}
			{/* anse : arc de fil de fer jusqu'à la boucle sur la corde */}
			<mesh material={fil} position={[0, 0.82, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.58, 0.022, 6, 24, Math.PI]} /></mesh>
			<mesh material={fil} position={[-0.31, 1.46, 0]} rotation={[0, 0, rad(62)]}><cylinderGeometry args={[0.022, 0.022, 0.7, 6]} /></mesh>
			<group position={[0, 0.05, 0]}>{children}</group>
		</group>
		<mesh material={fil} position={[0, 1.6, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.26, 0.035, 6, 16]} /></mesh>
	</group>);
};

// ================================================================ la potence et la poulie
/** Bardeaux pastel du toit du treuil (rangées d'écailles). */
const texBardeaux = () => toile("corde2-bardeaux", 256, 256, (g) => {
	g.fillStyle = "#e8766e"; g.fillRect(0, 0, 256, 256);
	for (let j = 0; j < 8; j++) for (let i = 0; i < 9; i++) {
		const x = i * 32 + (j % 2) * 16 - 8, y = j * 32; g.fillStyle = ["#f08e86", "#f6b08a", "#e8766e", "#f2a0a0"][(i + j * 2) % 4];
		g.beginPath(); g.moveTo(x, y); g.lineTo(x + 32, y); g.lineTo(x + 32, y + 18); g.quadraticCurveTo(x + 16, y + 40, x, y + 18); g.fill();
		g.strokeStyle = "rgba(90,30,30,0.45)"; g.lineWidth = 2; g.stroke();
	}
}, [2, 1.4]);
/** Treuil de puits de la partie 2 (v12, 20/12/2026) : à la place du mât et du bras (qui évoquaient un gibet), deux montants, un petit toit pointu en bardeaux
 *  pastel et une roue à joues plus grosse (la corde roule sur le moyeu de rayon CORDE.roue : même trajet que la poulie). Repère de la roue = celui de `Poulie`. */
const PIGNON = (() => {const sh = new THREE.Shape(); sh.moveTo(-1.5, -1.1); sh.lineTo(1.5, -1.1); sh.lineTo(0, 0.05); sh.closePath(); return new THREE.ShapeGeometry(sh);})();
const Treuil: React.FC<{angle?: number}> = ({angle = 0}) => {
	const P = CORDE.poulie, dir = V(P[0], 0, P[2]).normalize(), lacet = Math.atan2(dir.x, dir.z);
	const m = useMemo(() => ({bois: matUni("#c89a62", 0.7), boisC: matUni("#a87a46", 0.7), fer: matUni("#5a5f68", 0.45, 0.5), roue: matUni("#b4793f", 0.6),
		toit: new THREE.MeshStandardMaterial({map: texBardeaux(), roughness: 0.75, side: THREE.DoubleSide}), faite: matUni("#8f4a46", 0.7), pole: matUni("#f4efe6", 0.7)}), []);
	return (<group>
		<group position={P} rotation={[0, lacet + Math.PI / 2, 0]}>
			<group rotation={[0, 0, angle]}>
				<mesh material={m.roue} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[CORDE.roue, CORDE.roue, 0.5, 24]} /></mesh>
				{[-1, 1].map((k) => <mesh key={k} material={m.roue} position={[0, 0, k * 0.28]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[1.0, 1.0, 0.08, 28]} /></mesh>)}
				{[0, 1, 2, 3].map((i) => <mesh key={i} material={m.boisC} rotation={[0, 0, (i * Math.PI) / 4]}><boxGeometry args={[1.98, 0.1, 0.62]} /></mesh>)}
			</group>
			<mesh material={m.fer} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.09, 0.09, 1.9, 8]} /></mesh>
			{/* deux montants + lisse basse */}
			{[-1, 1].map((k) => <mesh key={k} material={m.bois} position={[0, 1.05, k * 0.78]} castShadow><boxGeometry args={[0.3, 4.6, 0.3]} /></mesh>)}
			<mesh material={m.bois} position={[-0.9, -1.25, 0]} castShadow><boxGeometry args={[2.1, 0.3, 1.9]} /></mesh>
			<mesh material={m.bois} position={[0, 3.0, 0]} castShadow><boxGeometry args={[0.3, 0.3, 1.9]} /></mesh>
			{/* petit toit pointu en bardeaux : deux pans qui se rejoignent au faîtage (parallèle à l'axe de la roue) */}
			{[-1, 1].map((k) => <group key={k} position={[0, 3.35, 0]} rotation={[0, 0, k * rad(-36)]}><mesh material={m.toit} position={[k * 0.95, 0, 0]} castShadow><boxGeometry args={[1.9, 0.14, 2.7]} /></mesh></group>)}
			<mesh material={m.faite} position={[0, 3.42, 0]}><boxGeometry args={[0.26, 0.18, 2.8]} /></mesh>
			{/* pignons de bois sous le toit */}
			{[-1, 1].map((k) => <mesh key={k} position={[0, 3.3, k * 1.36]} geometry={PIGNON}><meshStandardMaterial color="#a87a46" roughness={0.7} side={THREE.DoubleSide} /></mesh>)}
		</group>
		<mesh geometry={boite(0.36, 6.4, 0.36)} material={m.pole} position={[-2.0, 70 + 3.2, -0.9]} castShadow receiveShadow />
		<group position={[-1.45, 74.2, -0.65]} rotation={[0, Math.atan2(2.1, 0.95), 0]}><mesh geometry={boite(0.2, 2.8, 0.2)} material={m.pole} rotation={[rad(28), 0, 0]} castShadow /></group>
	</group>);
};
const Poulie: React.FC<{angle?: number; treuil?: boolean}> = ({angle = 0, treuil = false}) => {
	const P = CORDE.poulie, dir = V(P[0], 0, P[2]).normalize(), lacet = Math.atan2(dir.x, dir.z);
	const bois = matUni("#f4efe6", 0.7), fer = matUni("#5a5f68", 0.45, 0.5);
	if (treuil) return <Treuil angle={angle} />;
	return (<group>
		{/* roue : plan qui contient la corde et la direction du poteau */}
		<group position={P} rotation={[0, lacet + Math.PI / 2, 0]}>
			<group rotation={[0, 0, angle]}>
				<mesh material={matUni("#8a5a34", 0.6)} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[CORDE.roue, CORDE.roue, 0.16, 24]} /></mesh>
				{[0, 1, 2].map((i) => <mesh key={i} material={fer} rotation={[0, 0, (i * Math.PI) / 3]}><boxGeometry args={[CORDE.roue * 2.05, 0.06, 0.2]} /></mesh>)}
			</group>
			{[-1, 1].map((k) => <mesh key={k} material={fer} position={[0, 0.35, k * 0.14]}><boxGeometry args={[0.12, 0.85, 0.04]} /></mesh>)}
			<mesh material={fer} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.07, 0.07, 0.4, 8]} /></mesh>
		</group>
		{/* poteau, bras, jambe de force */}
		<mesh geometry={boite(0.36, 9.0, 0.36)} material={bois} position={[-2.0, 70 + 4.5, -0.9]} castShadow receiveShadow />
		<mesh geometry={boite(0.3, 0.3, 2.9)} material={bois} position={[(-2.0 + 0.1) / 2, 78.05, (-0.9 + 0.05) / 2]} rotation={[0, Math.atan2(2.1, 0.95), 0]} castShadow />
		<mesh geometry={boite(0.2, 2.2, 0.2)} material={bois} position={[-1.45, 77.0, -0.65]} rotation={[0, Math.atan2(2.1, 0.95), rad(0)]} castShadow />
		{/* taquet */}
		<mesh material={fer} position={[CORDE.taquet[0], CORDE.taquet[1], CORDE.taquet[2]]}><boxGeometry args={[0.12, 0.5, 0.12]} /></mesh>
	</group>);
};

// ================================================================ matériaux du décor
const MATS = () => ({
	planche: matJeu("corde-planche", bois2("corde-planche", "#e8d8bc", 6, 512, false), 3, {rug: 0.8}),
	blanc: matUni("#f6f2ea", 0.7), blancC: matUni("#e6dfd2", 0.75),
	paves: matJeu("corde-paves", dalles2("corde-paves", ["#7a7e86", "#6c7078", "#858992", "#70747c", "#8e9298"], "#4a4e56", 9, 1024, 0.2, 0.4), 4, {rug: 0.85}),
	ruePav: matJeu("corde-rue", dalles2("corde-rue", ["#6a6e76", "#62666e", "#747880"], "#42464e", 7, 1024, 0.2, 0.5), 3.4, {rug: 0.9}),
	pierre: matUni("#8a8e96", 0.9), flaque: new THREE.MeshStandardMaterial({color: "#2c323c", roughness: 0.06, metalness: 0.2}),
	ardoise: matJeu("corde-ardoise", ardoises("corde-ardoise", ["#3e4654", "#465060", "#363e4a", "#4e5868"], 12), 3, {rug: 0.75}),
	vitre: matUni("#28323e", 0.2, 0.3), vitreL: matLumi("#ffcf86", 1.4), fer: matUni("#3a3e46", 0.5, 0.5),
	bois: matUni("#6e4a30", 0.7), boisF: matUni("#4a3424", 0.75),
});
const PASTEL = ["#a8d4f0", "#f6e3a0", "#f4c0c8", "#bfe8cf", "#d8ccf0", "#f8cfae", "#cfe8f4"];
const TOITS = ["#f29a8a", "#7cc8c0", "#b8a0e0", "#f2b86a", "#8ab8e8", "#e88aa8"];
const GRIS = ["#6e7684", "#7c828c", "#5e6a7a", "#848a92", "#66707e", "#727a88"];
const VOLETS = ["#3e4a5e", "#4a5a52", "#5a4a4e", "#3a4a5a"];

// ---------------------------------------------------------------- maisons d'en haut (pastel, toit arrondi)
type MaisonH = {x: number; z: number; ry: number; w: number; d: number; h: number; c: number; t: number};
const MAISONS_HAUT: MaisonH[] = [
	{x: -12, z: -9, ry: 25, w: 6, d: 5, h: 5.5, c: 0, t: 0}, {x: -15, z: -17, ry: 10, w: 7, d: 6, h: 7, c: 1, t: 1}, {x: 13.5, z: -14.5, ry: -15, w: 6.5, d: 5.5, h: 6.5, c: 2, t: 2},
	{x: -9, z: -26, ry: 5, w: 6, d: 5, h: 6, c: 3, t: 3}, {x: 10, z: -27, ry: -8, w: 6, d: 5.5, h: 6.5, c: 4, t: 4}, {x: 19, z: -22, ry: -30, w: 5.5, d: 5, h: 5.5, c: 5, t: 5},
	{x: -20, z: -27, ry: 30, w: 6, d: 5, h: 6, c: 6, t: 0}, {x: 22, z: -8, ry: -60, w: 5, d: 4.5, h: 5, c: 0, t: 2}, {x: -22, z: -6, ry: 60, w: 5, d: 4.5, h: 5, c: 2, t: 1},
	{x: 3, z: -36, ry: 0, w: 7, d: 5.5, h: 7.5, c: 1, t: 3}, {x: -16, z: -38, ry: 15, w: 6, d: 5, h: 6, c: 4, t: 5}, {x: 18, z: -36, ry: -20, w: 6, d: 5, h: 6.5, c: 5, t: 0},
];
const texFenetreH = () => toile("fenetre-haut-corde", 128, 160, (g) => {
	g.fillStyle = "#ffffff"; g.fillRect(0, 0, 128, 160); g.fillStyle = "#8ec8ee"; g.fillRect(14, 14, 100, 118);
	g.fillStyle = "rgba(255,255,255,0.55)"; g.fillRect(22, 20, 30, 50); g.fillStyle = "#ffffff"; g.fillRect(60, 14, 8, 118); g.fillRect(14, 68, 100, 8);
	g.fillStyle = "#e87a8a"; g.fillRect(6, 136, 116, 20); for (let i = 0; i < 7; i++) {g.fillStyle = ["#ff6a8a", "#ffd040", "#ffffff"][i % 3]; g.beginPath(); g.arc(16 + i * 16, 136, 7, 0, 7); g.fill();}
});
const MaisonsHaut: React.FC = () => {
	const lot = useMemo(() => {
		const l = new Lot(), mats = PASTEL.map((c) => matJeu(`enduit-h-${c}`, enduit(`h-${c}`, c), 4, {rug: 0.85})), toits = TOITS.map((c) => matUni(c, 0.6)), blanc = matUni("#fbf8f2", 0.7), porte = matUni("#8a5a3a", 0.7);
		for (const m of MAISONS_HAUT) {
			const y0 = CORDE.YH - 0.6, q = rad(m.ry), rot = (x: number, z: number): [number, number] => [m.x + x * Math.cos(q) + z * Math.sin(q), m.z - x * Math.sin(q) + z * Math.cos(q)];
			const P = (x: number, y: number, z: number): V3 => {const [a, b] = rot(x, z); return [a, y, b];};
			l.add(mats[m.c], boite(m.w, m.h + 0.6, m.d), P(0, y0 + (m.h + 0.6) / 2, 0), [0, q, 0]);
			// toit arrondi (demi-cylindre dans la longueur) + rive blanche
			const toit = new THREE.CylinderGeometry(m.d * 0.62, m.d * 0.62, m.w + 0.5, 22, 1, false, 0, Math.PI); toit.rotateZ(Math.PI / 2); toit.rotateX(Math.PI / 2); toit.rotateX(-Math.PI / 2);
			l.add(toits[m.t], toit, P(0, y0 + m.h + 0.6, 0), [0, q + Math.PI / 2 * 0, 0], [1, 0.72, 1]);
			l.add(blanc, boite(m.w + 0.3, 0.25, m.d + 0.3), P(0, y0 + m.h + 0.55, 0), [0, q, 0]);
			l.add(porte, boite(1.3, 2.4, 0.1), P(0, y0 + 0.6 + 1.2, m.d / 2 + 0.02), [0, q, 0]);
		}
		return l.fusion();
	}, []);
	const fen = useMemo(() => new THREE.MeshStandardMaterial({map: texFenetreH(), roughness: 0.5}), []);
	const fenetres = useMemo(() => {
		const out: {p: V3; ry: number}[] = [];
		for (const m of MAISONS_HAUT) {const q = rad(m.ry); for (const x of [-m.w * 0.3, m.w * 0.3]) {const z = m.d / 2 + 0.03; out.push({p: [m.x + x * Math.cos(q) + z * Math.sin(q), CORDE.YH + m.h * 0.62, m.z - x * Math.sin(q) + z * Math.cos(q)], ry: q});}}
		return out;
	}, []);
	return (<group>
		<Maillages lot={lot} />
		{fenetres.map((f, i) => <mesh key={i} material={fen} position={f.p} rotation={[0, f.ry, 0]}><planeGeometry args={[1.4, 1.75]} /></mesh>)}
	</group>);
};

// ---------------------------------------------------------------- place d'en haut : planches, garde-corps, balcon, café, horloge, mairie
const texEnseigne = (texte: string, fond: string, encre: string, w = 512, hh = 128) => toile(`enseigne-corde-${texte}`, w, hh, (g) => {
	g.fillStyle = fond; g.fillRect(0, 0, w, hh); g.strokeStyle = encre; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, hh - 16);
	g.fillStyle = encre; g.font = `900 ${Math.round(hh * 0.5)}px Outfit, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(texte, w / 2, hh / 2 + 4);
});
const texCadran = () => toile("cadran-corde", 512, 512, (g) => {
	g.fillStyle = "#fbf7ec"; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill(); g.strokeStyle = "#2a3a5a"; g.lineWidth = 14; g.stroke();
	g.fillStyle = "#2a3a5a"; g.font = "700 64px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle";
	for (let i = 1; i <= 12; i++) {const a = (i / 12) * Math.PI * 2; g.fillText(String(i), 256 + Math.sin(a) * 190, 256 - Math.cos(a) * 190);}
	for (let i = 0; i < 60; i++) {const a = (i / 60) * Math.PI * 2, r0 = i % 5 ? 228 : 216; g.lineWidth = i % 5 ? 3 : 7; g.beginPath(); g.moveTo(256 + Math.sin(a) * r0, 256 - Math.cos(a) * r0); g.lineTo(256 + Math.sin(a) * 240, 256 - Math.cos(a) * 240); g.stroke();}
});
const Horloge: React.FC<{heure: number}> = ({heure}) => {
	const m = MATS(), cad = useMemo(() => new THREE.MeshStandardMaterial({map: texCadran(), roughness: 0.6}), []), or = matUni("#e2b84a", 0.35, 0.6), ai = matUni("#1e2638", 0.5);
	const aH = -((heure % 12) / 12) * Math.PI * 2, aM = -((heure % 1)) * Math.PI * 2;
	return (<group position={CORDE.horloge}>
		<mesh geometry={cylindre(0.22, 0.3, 7.0, 10)} material={matUni("#2e4a6a", 0.5, 0.3)} position={[0, 3.5, 0]} castShadow />
		<mesh material={matUni("#2e4a6a", 0.5, 0.3)} position={[0, 0.25, 0]}><cylinderGeometry args={[0.55, 0.7, 0.5, 10]} /></mesh>
		<group position={[0, 7.6, 0]}>
			<mesh material={or} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[1.25, 1.25, 0.5, 32]} /></mesh>
			{[1, -1].map((k) => <group key={k} rotation={[0, k > 0 ? 0 : Math.PI, 0]}>
				<mesh material={cad} position={[0, 0, 0.26]}><circleGeometry args={[1.12, 40]} /></mesh>
				<mesh material={ai} position={[0, 0, 0.3]} rotation={[0, 0, aH * k]}><group><mesh position={[0, 0.32, 0]}><boxGeometry args={[0.09, 0.64, 0.03]} /></mesh></group></mesh>
				<group position={[0, 0, 0.32]} rotation={[0, 0, aH * k]}><mesh material={ai} position={[0, 0.32, 0]}><boxGeometry args={[0.1, 0.66, 0.03]} /></mesh></group>
				<group position={[0, 0, 0.34]} rotation={[0, 0, aM * k]}><mesh material={ai} position={[0, 0.46, 0]}><boxGeometry args={[0.06, 0.94, 0.03]} /></mesh></group>
				<mesh material={or} position={[0, 0, 0.36]}><sphereGeometry args={[0.07, 8, 6]} /></mesh>
			</group>)}
			<mesh material={or} position={[0, 1.45, 0]}><sphereGeometry args={[0.22, 12, 8]} /></mesh>
		</group>
		<mesh material={m.blanc} visible={false}><boxGeometry args={[0.1, 0.1, 0.1]} /></mesh>
	</group>);
};
/** Table ronde de café et ses chaises (repère : pied de la table au sol). `tasses` = nombre de tasses posées. */
export const TableCafe: React.FC<{p: V3; ry?: number; tasses?: number}> = ({p, ry = 0, tasses = 2}) => {
	const fer = matUni("#2e3a4e", 0.45, 0.4), plateau = matUni("#f6f2ea", 0.5), tasse = matUni("#ffffff", 0.35), cafe = matUni("#4a2a18", 0.3);
	return (<group position={p} rotation={[0, rad(ry), 0]}>
		<mesh material={fer} position={[0, 1.3, 0]}><cylinderGeometry args={[0.08, 0.08, 2.6, 8]} /></mesh>
		<mesh material={fer} position={[0, 0.05, 0]}><cylinderGeometry args={[0.6, 0.7, 0.1, 16]} /></mesh>
		<mesh material={plateau} position={[0, 2.62, 0]} castShadow receiveShadow><cylinderGeometry args={[1.15, 1.15, 0.1, 28]} /></mesh>
		{Array.from({length: tasses}, (_, i) => {const a = i * 2.3 + 0.4; return <group key={i} position={[Math.cos(a) * 0.55, 2.67, Math.sin(a) * 0.55]}>
			<mesh material={tasse} position={[0, 0.15, 0]}><cylinderGeometry args={[0.15, 0.11, 0.3, 14]} /></mesh>
			<mesh material={cafe} position={[0, 0.29, 0]}><circleGeometry args={[0.13, 14]} /></mesh>
			<mesh material={tasse} position={[0, 0.01, 0]}><cylinderGeometry args={[0.26, 0.26, 0.03, 16]} /></mesh>
		</group>;})}
		{[0, 1, 2].map((i) => {const a = (i / 3) * Math.PI * 2 + 0.5; return <group key={i} position={[Math.cos(a) * 2.1, 0, Math.sin(a) * 2.1]} rotation={[0, -a - Math.PI / 2, 0]}>
			<mesh material={fer} position={[0, 1.5, 0]}><boxGeometry args={[1.3, 0.1, 1.2]} /></mesh>
			{[-0.5, 0.5].flatMap((x) => [-0.5, 0.5].map((z) => <mesh key={`${x}${z}`} material={fer} position={[x, 0.75, z]}><boxGeometry args={[0.07, 1.5, 0.07]} /></mesh>))}
			<mesh material={fer} position={[0, 2.35, -0.58]}><boxGeometry args={[1.3, 1.6, 0.08]} /></mesh>
		</group>;})}
	</group>);
};
/** Fronton triangulaire de la mairie (extrudé, face vers +z). */
const FRONTON = (() => {const sh = new THREE.Shape(); sh.moveTo(-7.4, 0); sh.lineTo(7.4, 0); sh.lineTo(0, 3.0); sh.closePath(); return new THREE.ExtrudeGeometry(sh, {depth: 1.0, bevelEnabled: false});})();
const PlaceHaut: React.FC<{t: number; heure: number; sansTables?: boolean}> = ({t, heure, sansTables}) => {
	const m = MATS();
	const garde = useMemo(() => {
		const l = new Lot(), b = matUni("#fbf8f2", 0.65);
		const rampe = (x0: number, z0: number, x1: number, z1: number) => {
			const L = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(x1 - x0, z1 - z0) - Math.PI / 2, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
			l.add(b, boite(L, 0.18, 0.22), [cx, CORDE.YH + 2.3, cz], [0, ry, 0]); l.add(b, boite(L, 0.1, 0.12), [cx, CORDE.YH + 1.0, cz], [0, ry, 0]);
			const n = Math.max(1, Math.round(L / 0.55));
			for (let i = 0; i <= n; i++) {const u = i / n; l.add(b, boite(i % 4 ? 0.1 : 0.22, 2.3, i % 4 ? 0.1 : 0.22), [x0 + (x1 - x0) * u, CORDE.YH + 1.15, z0 + (z1 - z0) * u]);}
		};
		rampe(-13, CORDE.garde, -2.4, CORDE.garde); rampe(2.4, CORDE.garde, 13, CORDE.garde);
		rampe(-2.4, CORDE.garde, -2.4, -0.35); rampe(2.4, CORDE.garde, 2.4, -0.35); rampe(-2.4, -0.35, 2.4, -0.35);
		rampe(-13, CORDE.garde, -15, -12); rampe(13, CORDE.garde, 15, -12);
		return l.fusion();
	}, []);
	const enseigne = useMemo(() => new THREE.MeshStandardMaterial({map: texEnseigne("CAFÉ DU CIEL", "#fbf3dc", "#2e5a8a"), roughness: 0.6}), []);
	const mairie = useMemo(() => new THREE.MeshStandardMaterial({map: texEnseigne("MAIRIE", "#fbf6ee", "#8a6a2a", 512, 110), roughness: 0.6}), []);
	const rose = matUni("#f6e2e2", 0.75), colonne = matUni("#fdfaf4", 0.6);
	return (<group>
		{/* planches de la place, du balcon */}
		<mesh geometry={boite(28, 0.4, 26.5)} material={m.planche} position={[0, CORDE.YH - 0.2, -2.5 - 13.25]} receiveShadow castShadow />
		<mesh geometry={boite(4.8, 0.4, 2.2)} material={m.planche} position={[0, CORDE.YH - 0.2, -1.4]} receiveShadow castShadow />
		<Maillages lot={garde} />
		{/* terrasse : façade du café, auvent rayé, tables */}
		<group position={[9.6, CORDE.YH, -13.4]} rotation={[0, rad(-12), 0]}>
			<mesh geometry={boite(8, 7, 5)} material={matJeu("enduit-cafe", enduit("cafe", "#bfe8cf"), 4)} position={[0, 3.5, 0]} castShadow receiveShadow />
			<mesh material={matUni("#f29a8a", 0.6)} position={[0, 7.6, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 1]} castShadow><cylinderGeometry args={[2.9, 2.9, 8.4, 20, 1, false, 0, Math.PI]} /></mesh>
			<mesh material={enseigne} position={[0, 5.6, 2.55]}><planeGeometry args={[5.2, 1.3]} /></mesh>
			<mesh material={m.vitre} position={[-1.8, 2.2, 2.52]}><planeGeometry args={[2.6, 2.6]} /></mesh>
			<mesh material={matUni("#8a5a3a", 0.7)} position={[1.9, 1.4, 2.52]}><planeGeometry args={[1.4, 2.8]} /></mesh>
			{Array.from({length: 8}, (_, i) => <mesh key={i} material={matUni(i % 2 ? "#ffffff" : "#e85a6a", 0.8, 0, 0, true)} position={[-3.5 + i, 4.4, 3.4]} rotation={[rad(-28), 0, 0]}><planeGeometry args={[1, 2.2]} /></mesh>)}
		</group>
		{!sansTables && CORDE.tables.map((p, i) => <TableCafe key={i} p={p} ry={i * 40} tasses={2 + i} />)}
		<Horloge heure={heure} />
		{/* mairie d'en haut : perron, colonnes, fronton, drapeau */}
		<group position={CORDE.mairie}>
			<mesh geometry={boite(14, 10, 8)} material={matJeu("enduit-mairie-h", enduit("mairie-h", "#f6e8e4"), 4)} position={[0, 5, -1]} castShadow receiveShadow />
			<mesh geometry={boite(15, 0.6, 9.4)} material={colonne} position={[0, 10.2, -1]} castShadow />
			<mesh geometry={FRONTON} material={rose} position={[0, 10.5, 2.4]} castShadow />
			<mesh material={mairie} position={[0, 9.0, 3.06]}><planeGeometry args={[6.6, 1.4]} /></mesh>
			{[-5.5, -3.2, 3.2, 5.5].map((x) => <mesh key={x} geometry={cylindre(0.42, 0.48, 8.2, 14)} material={colonne} position={[x, 4.4, 3.6]} castShadow />)}
			{[0, 1, 2].map((i) => <mesh key={i} geometry={boite(9 - i * 0.8, 0.3, 1.2)} material={colonne} position={[0, 0.15 + i * 0.3, 4.6 - i * 0.8]} receiveShadow />)}
			<mesh material={matUni("#8a5a3a", 0.7)} position={[0, 2.2, 3.06]}><planeGeometry args={[2.4, 4.4]} /></mesh>
			{[-4, 4].map((x) => <mesh key={x} material={m.vitre} position={[x * 0.55, 6.2, 3.06]}><planeGeometry args={[1.6, 2.2]} /></mesh>)}
			<mesh material={matUni("#d8d0c8", 0.5, 0.4)} position={[0, 15, -1]}><cylinderGeometry args={[0.07, 0.07, 6, 6]} /></mesh>
			<Drapeau p={[0, 17.6, -1]} c="#ffd23a" t={t} s={1.2} />
		</group>
	</group>);
};

// ---------------------------------------------------------------- ville d'en bas
/** Toit à deux pans : prisme (faîtage le long de la profondeur z), base à y 0, UV en unités. */
const pignon = (w: number, hh: number, d: number) => {
	const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(0, hh); sh.closePath();
	const g = new THREE.ExtrudeGeometry(sh, {depth: d, bevelEnabled: false}); g.translate(0, 0, -d / 2);
	const p = g.getAttribute("position"), uv = g.getAttribute("uv") as THREE.BufferAttribute;
	for (let i = 0; i < p.count; i++) uv.setXY(i, p.getZ(i) + p.getX(i) * 0.3, p.getY(i) * 1.6 + Math.abs(p.getX(i)) * 0.6);
	return g;
};
type MaisonB = {x: number; z: number; ry: number; w: number; d: number; h: number; c: number; v: number; avant?: boolean};
/** Maisons autour de la place (ry = vers le centre). Rues laissées libres vers +z, −z, ±x. */
const MAISONS_BAS: MaisonB[] = (() => {
	const l: MaisonB[] = [], r = alea(2024);
	const anneau = (R: number, de: number, a: number, pas: number) => {
		for (let deg = de; deg < a; deg += pas) {
			const q = rad(deg), x = Math.sin(q) * R, z = Math.cos(q) * R, w = 6 + r() * 2.2;
			l.push({x, z, ry: deg + 180, w, d: 6 + r() * 2, h: 12 + r() * 6, c: Math.floor(r() * GRIS.length), v: Math.floor(r() * VOLETS.length), avant: z > 6});
		}
	};
	for (const [a, b] of [[22, 72], [108, 158], [202, 252], [288, 338]] as [number, number][]) anneau(16.5, a, b + 1, 24);
	for (const [a, b] of [[16, 76], [104, 164], [196, 256], [284, 344]] as [number, number][]) anneau(27, a, b + 1, 15);
	return l;
})();
const texFacade = (c: string, volet: string, seed: number) => toile(`facade-bas-${c}-${volet}-${seed}`, 256, 512, (g) => {
	g.fillStyle = c; g.fillRect(0, 0, 256, 512);
	const r = alea(seed); for (let i = 0; i < 260; i++) {g.fillStyle = `rgba(${r() < 0.5 ? "20,24,30" : "220,225,235"},${0.03 + r() * 0.04})`; g.fillRect(r() * 256, r() * 512, 3 + r() * 14, 2 + r() * 8);}
	// traînées d'humidité
	for (let i = 0; i < 10; i++) {const x = r() * 256; const d = g.createLinearGradient(0, 0, 0, 512); d.addColorStop(0, "rgba(30,35,45,0.12)"); d.addColorStop(1, "rgba(30,35,45,0)"); g.fillStyle = d; g.fillRect(x, 40 + r() * 200, 6 + r() * 10, 300);}
	// 4 étages × 2 fenêtres à volets (une sur cinq allumée)
	for (let e = 0; e < 4; e++) for (let k = 0; k < 2; k++) {
		const x = 40 + k * 120, y = 30 + e * 118, lit = r() < 0.2;
		g.fillStyle = volet; g.fillRect(x - 22, y, 20, 74); g.fillRect(x + 58, y, 20, 74);
		g.fillStyle = "rgba(0,0,0,0.25)"; for (let s = 0; s < 6; s++) {g.fillRect(x - 22, y + 6 + s * 11, 20, 3); g.fillRect(x + 58, y + 6 + s * 11, 20, 3);}
		g.fillStyle = lit ? "#e8b868" : "#2a323c"; g.fillRect(x, y, 56, 74); g.fillStyle = "#d8dce2"; g.fillRect(x + 26, y, 4, 74); g.fillRect(x, y + 34, 56, 4);
		g.fillStyle = "#9aa0a8"; g.fillRect(x - 4, y + 74, 64, 6);
	}
	// rez-de-chaussée : porte
	g.fillStyle = "#2e2a2e"; g.fillRect(100, 430, 56, 82); g.fillStyle = "#5a5560"; g.fillRect(96, 424, 64, 8);
});
const MaisonsBas: React.FC<{carte: boolean}> = ({carte}) => {
	const lot = useMemo(() => {
		const l = new Lot(), m = MATS(), toit = m.ardoise;
		const facades = new Map<string, THREE.Material>();
		for (const [i, h] of MAISONS_BAS.entries()) {
			if (carte && h.avant) continue;
			const key = `${h.c}-${h.v}-${i % 3}`;
			if (!facades.has(key)) facades.set(key, new THREE.MeshStandardMaterial({map: (() => {const t = texFacade(GRIS[h.c], VOLETS[h.v], 70 + i % 3); t.wrapS = THREE.RepeatWrapping; t.repeat.set(1, 1); return t;})(), roughness: 0.9}));
			const q = rad(h.ry);
			l.add(facades.get(key)!, new THREE.BoxGeometry(h.w, h.h, h.d), [h.x, h.h / 2, h.z], [0, q, 0]);
			// toit à deux pans d'ardoise
			l.add(toit, pignon(h.w + 0.5, h.d * 0.42, h.d + 0.6), [h.x, h.h, h.z], [0, q, 0]);
			l.add(m.pierre, boite(0.9, 3.0, 0.9), [h.x + Math.sin(q + 1.2) * h.w * 0.35, h.h + 1.4, h.z + Math.cos(q + 1.2) * h.w * 0.35]);
		}
		return l.fusion();
	}, [carte]);
	return <Maillages lot={lot} />;
};
/** Silhouettes de la ville lointaine d'en bas (blocs gris dans la brume), en instances. */
const VilleLointaine: React.FC<{carte?: boolean}> = ({carte}) => {
	const im = useMemo(() => {
		const r = alea(77), n = 160, m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), matUni("#5e6672", 0.95), n), o = new THREE.Object3D();
		for (let i = 0; i < n; i++) {const a = r() * Math.PI * 2, d = 38 + r() * 60, h = 10 + r() * 14; o.position.set(Math.sin(a) * d, h / 2, Math.cos(a) * d); if (carte && Math.cos(a) * d > -25) o.position.y = -500; o.scale.set(6 + r() * 4, h, 6 + r() * 4); o.rotation.set(0, a, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix);}
		m.receiveShadow = true; return m;
	}, [carte]);
	return <primitive object={im} />;
};
const texVitrine = () => toile("vitrine-boulangerie-corde", 256, 160, (g) => {
	g.fillStyle = "#ffd890"; g.fillRect(0, 0, 256, 160);
	const r = alea(12); for (let i = 0; i < 3; i++) {g.fillStyle = "#c88a3a"; g.fillRect(10, 40 + i * 40, 236, 6);}
	for (let i = 0; i < 26; i++) {const x = 20 + r() * 216, y = 28 + Math.floor(r() * 3) * 40; g.fillStyle = ["#d8902a", "#b86a1a", "#e8b050"][i % 3]; g.beginPath(); g.ellipse(x, y, 12 + r() * 6, 8, 0, 0, 7); g.fill();}
	g.fillStyle = "rgba(255,255,255,0.25)"; g.fillRect(14, 0, 20, 160);
});
const Boulangerie: React.FC = () => {
	const vit = useMemo(() => new THREE.MeshStandardMaterial({map: texVitrine(), emissive: "#ffffff", emissiveMap: texVitrine(), emissiveIntensity: 1.2, roughness: 0.3}), []);
	const ens = useMemo(() => new THREE.MeshStandardMaterial({map: texEnseigne("BOULANGERIE", "#5a1e28", "#f2d08a", 768, 128), roughness: 0.6}), []);
	return (<group position={CORDE.boulangerie} rotation={[0, rad(45), 0]}>
		<mesh geometry={boite(9, 14, 7)} material={matUni("#7a6a6e", 0.9)} position={[0, 7, -3.5]} castShadow receiveShadow />
		<mesh geometry={boite(9.4, 3.8, 0.4)} material={matUni("#5a1e28", 0.7)} position={[0, 2.0, 0.1]} castShadow />
		<mesh material={vit} position={[-1.6, 1.8, 0.32]}><planeGeometry args={[4.6, 2.6]} /></mesh>
		<mesh material={matUni("#3a1a20", 0.7)} position={[2.8, 1.5, 0.32]}><planeGeometry args={[1.5, 3.0]} /></mesh>
		<mesh material={ens} position={[0, 4.4, 0.35]}><planeGeometry args={[7, 1.15]} /></mesh>
		{Array.from({length: 9}, (_, i) => <mesh key={i} material={matUni(i % 2 ? "#e8d8b8" : "#5a1e28", 0.85, 0, 0, true)} position={[-4 + i, 3.7, 1.0]} rotation={[rad(-30), 0, 0]}><planeGeometry args={[1, 1.8]} /></mesh>)}
		<Point p={[-1.6, 2.2, 2.0]} c="#ffb868" i={26} portee={9} />
	</group>);
};
/** Boîte aux lettres qui déborde (au mur, repère : face vers +z). */
const texLettre = () => toile("lettre-mini-corde", 64, 48, (g) => {g.fillStyle = "#f4f0e6"; g.fillRect(0, 0, 64, 48); g.fillStyle = "#3a4a8a"; g.fillRect(6, 6, 30, 4); g.fillRect(6, 14, 22, 3); g.fillStyle = "#c83a3a"; g.fillRect(48, 4, 10, 12);});
export const BoiteAuxLettres: React.FC<{p: V3; ry?: number; plein?: number}> = ({p, ry = 0, plein = 1}) => {
	const env = useMemo(() => new THREE.MeshStandardMaterial({map: texLettre(), roughness: 0.9}), []);
	const r = alea(Math.round(p[0] * 13 + p[2] * 7));
	return (<group position={p} rotation={[0, rad(ry), 0]}>
		<mesh material={matUni("#4a5a6e", 0.5, 0.4)} position={[0, 0, 0.25]} castShadow><boxGeometry args={[0.9, 1.1, 0.5]} /></mesh>
		<mesh material={matUni("#1c2028", 0.6)} position={[0, 0.25, 0.51]}><boxGeometry args={[0.6, 0.08, 0.02]} /></mesh>
		{Array.from({length: Math.round(6 * plein)}, (_, i) => <mesh key={i} material={env} position={[(r() - 0.5) * 0.5, 0.3 + r() * 0.2, 0.55 + r() * 0.1]} rotation={[rad(-50 - r() * 40), (r() - 0.5) * 0.6, (r() - 0.5) * 0.8]} castShadow><boxGeometry args={[0.44, 0.3, 0.012]} /></mesh>)}
		{Array.from({length: Math.round(3 * plein)}, (_, i) => <mesh key={`s${i}`} material={env} position={[(r() - 0.5) * 1.6, -0.55 - 0.0, 0.6 + r() * 0.8]} rotation={[-Math.PI / 2, 0, r() * 3]}><boxGeometry args={[0.44, 0.3, 0.012]} /></mesh>)}
	</group>);
};
/** Fil à linge entre deux points, linge gris qui pend (mouillé : un peu brillant). */
const Linge: React.FC<{a: V3; b: V3; t: number; n?: number}> = ({a, b, t, n = 6}) => {
	const A = V(...a), B = V(...b), L = A.distanceTo(B), mid = A.clone().lerp(B, 0.5).add(V(0, -0.6, 0));
	const courbe = useMemo(() => new THREE.QuadraticBezierCurve3(A, mid, B), [a, b]);
	const r = alea(Math.round(L * 10));
	const pieces = Array.from({length: n}, (_, i) => ({u: (i + 0.7) / (n + 0.4), w: 0.8 + r() * 0.8, h: 1.0 + r() * 1.4, c: ["#9aa0aa", "#b8bcc4", "#8a8aa0", "#a89a9a", "#c8ccd2"][Math.floor(r() * 5)]}));
	const tube = useMemo(() => new THREE.TubeGeometry(courbe, 20, 0.025, 4), [courbe]);
	const ry = Math.atan2(B.x - A.x, B.z - A.z) - Math.PI / 2;
	return (<group>
		<mesh geometry={tube} material={matUni("#d8d8d8", 0.6)} />
		{pieces.map((p, i) => {const q = courbe.getPointAt(p.u); return <mesh key={i} material={matUni(p.c, 0.55, 0, 0, true)} position={[q.x, q.y - p.h / 2, q.z]} rotation={[Math.sin(t * 0.8 + i) * 0.04, ry, 0]}><planeGeometry args={[p.w, p.h]} /></mesh>;})}
	</group>);
};
const PlaceBas: React.FC<{t: number; carte: boolean; sansFlaques?: boolean}> = ({t, carte, sansFlaques}) => {
	const m = MATS();
	const flaques = useMemo(() => {const r = alea(55); return Array.from({length: 11}, () => ({x: (r() - 0.5) * 20, z: (r() - 0.5) * 20, sx: 0.8 + r() * 1.8, sz: 0.6 + r() * 1.2, ry: r() * 3})).filter((f) => Math.hypot(f.x, f.z) > 2.2);}, []);
	return (<group>
		{/* sol : place ronde pavée, rues, sol au-delà */}
		<mesh geometry={cylindre(13.5, 13.5, 0.1, 64)} material={m.paves} position={[0, -0.05, 0]} receiveShadow />
		<mesh geometry={cylindre(CORDE.R, CORDE.R, 0.1, 64)} material={m.ruePav} position={[0, -0.12, 0]} receiveShadow />
		{/* écran d'ombre invisible sous la couche : le soleil n'atteint jamais la ville d'en bas */}
		<mesh position={[0, CORDE.H0 + 1, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow><circleGeometry args={[CORDE.R, 48]} /><meshBasicMaterial colorWrite={false} depthWrite={false} side={THREE.DoubleSide} /></mesh>
		{!sansFlaques && flaques.map((f, i) => <mesh key={i} material={m.flaque} position={[f.x, 0.012, f.z]} rotation={[-Math.PI / 2, 0, f.ry]} scale={[f.sx, f.sz, 1]} receiveShadow><circleGeometry args={[1, 24]} /></mesh>)}
		{/* socle à anneau au pied de la corde */}
		<mesh geometry={boite(1.3, 1.0, 1.3)} material={matJeu("corde-socle", dalles2("corde-socle", ["#8e9098", "#7e8088", "#9a9ca4"], "#5a5c64", 2, 512, 0.3, 0), 1.3)} position={[0, 0.5, 0]} castShadow receiveShadow />
		<mesh material={m.fer} position={[0, 1.1, 0]}><torusGeometry args={[0.24, 0.06, 8, 18]} /></mesh>
		{/* banc */}
		<group position={CORDE.banc} rotation={[0, rad(-20), 0]}>
			<mesh material={m.bois} position={[0, 1.15, 0]} castShadow receiveShadow><boxGeometry args={[3.4, 0.16, 1.1]} /></mesh>
			<mesh material={m.bois} position={[0, 2.0, -0.5]} rotation={[rad(-10), 0, 0]} castShadow><boxGeometry args={[3.4, 0.9, 0.1]} /></mesh>
			{[-1.4, 1.4].map((x) => <mesh key={x} material={m.fer} position={[x, 0.55, 0]}><boxGeometry args={[0.12, 1.1, 1.0]} /></mesh>)}
		</group>
		<Boulangerie />
		{CORDE.reverberes.map((p, i) => (!carte || p[2] < 8) && <Reverbere key={i} p={p} t={t + i} i={30} portee={16} c="#ffc070" />)}
		{[[-6.2, 1.6, -13.6, 160], [6.8, 1.6, -13.2, 200], [14.2, 1.6, 6.0, 250], [-14.6, 1.6, -4.4, 80], [-12.5, 1.6, 8.8, 110]].map(([x, y, z, ry], i) => (!carte || z < 6) && <BoiteAuxLettres key={i} p={[x, y, z]} ry={ry} />)}
		<Linge a={[-13.4, 9, -8.8]} b={[-8.6, 9.4, -13.6]} t={t} />
		<Linge a={[8.2, 10, -13.8]} b={[13.6, 9.6, -8.4]} t={t} n={5} />
		{!carte && <Linge a={[-12, 8.6, 11]} b={[-15.6, 8.8, 5.6]} t={t} n={4} />}
	</group>);
};

// ================================================================ le lieu
export type PropsLieuCorde = {t: number; exalte?: number;
	/** réglage du brouillard selon la vue (voir BRUME_VUES) ; "carte" = la vue en coupe */ vue?: VueCorde;
	/** retouches du brouillard pour un plan (densités, distance nette, plan de coupe) */ brume?: Partial<typeof BRUME_VUES.bas>;
	/** heure de l'horloge d'en haut (12 = midi) */ heure?: number;
	/** corde : y de la coupure, chute 0…1, y du seau (null = sans seau), objets dans le seau */
	coupe?: number; chute?: number; seau?: number | null; contenu?: React.ReactNode; sansCorde?: boolean; treuil?: boolean; sansTables?: boolean; /** v6 : sans les flaques (noires vues de haut) */ sansFlaques?: boolean;
	/** soleil (direction) pour le dôme du ciel (même que le préréglage de lumière) */ soleil?: V3};
export const SOLEIL_CORDE: V3 = [12, 20, 16];
export const LieuCorde: React.FC<PropsLieuCorde> = ({t, vue = "haut", brume, heure = 10.2, coupe, chute, seau = 38, contenu, sansCorde, soleil = SOLEIL_CORDE, treuil, sansTables, sansFlaques}) => {
	const carte = vue === "carte";
	const ile = useMemo(() => ileHaut(), []);
	const iles = useMemo(() => ILES.map(([, , , s], i) => geoIle(s, 300 + i)), []);
	return (<group>
		<BrumeCorde t={t} vue={vue} o={brume} />
		<Ciel soleil={soleil} />
		{/* en haut */}
		<mesh geometry={ile} material={matNuage()} castShadow receiveShadow />
		<PlaceHaut t={t} heure={heure} sansTables={sansTables} />
		<MaisonsHaut />
		{ILES.map(([x, y, z, s], i) => <group key={i} position={[x, y, z]}>
			<mesh geometry={iles[i]} material={matNuage()} receiveShadow />
			<mesh geometry={boite(4 * s, 4 * s, 4 * s)} material={matUni(PASTEL[i % PASTEL.length], 0.8)} position={[0, 2 * s + 0.4, 0]} castShadow />
			<mesh material={matUni(TOITS[i % TOITS.length], 0.6)} position={[0, 4 * s + 0.4, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 1]}><cylinderGeometry args={[2.3 * s, 2.3 * s, 4.4 * s, 16, 1, false, 0, Math.PI]} /></mesh>
		</group>)}
		<Nuages centre={[0, 125, -260]} n={12} etendue={[520, 160]} seed={66} taille={1.4} />
		{/* la couche */}
		<Bosses carte={carte} />
		{!carte && <MerNuages />}
		{/* en bas */}
		<PlaceBas t={t} carte={carte} sansFlaques={sansFlaques} />
		<MaisonsBas carte={carte} />
		<VilleLointaine carte={carte} />
		{/* la corde */}
		{!sansCorde && <CordeLettres t={t} coupe={coupe} chute={chute} seau={seau} contenu={contenu} echelleSeau={carte ? 2.5 : 1} treuil={treuil} />}
		{carte && <Bourrelets />}
	</group>);
};

// ================================================================ corde tombée : anneaux qui pleuvent, tas
const geoAnneau = (r: number, tours = 1.6, graine = 1) => {
	const a = alea(graine), pts: THREE.Vector3[] = [], n = Math.ceil(tours * 40);
	for (let i = 0; i <= n; i++) {const u = i / n, ph = u * tours * Math.PI * 2, rr = r * (1 + 0.08 * Math.sin(ph * 2.3 + a() * 6)); pts.push(V(Math.cos(ph) * rr, u * 0.42 + 0.06 * Math.sin(ph * 3), Math.sin(ph) * rr));}
	return geoCorde(pts, CORDE.rayon, 0.06, 14);
};
/** Cibles par défaut des anneaux qui pleuvent (17c) : toits, place, un réverbère, autour du passant. */
export const CIBLES_ANNEAUX: V3[] = [
	...MAISONS_BAS.filter((h) => Math.hypot(h.x, h.z) < 20).slice(0, 7).map((h): V3 => [h.x, h.h + h.d * 0.45, h.z]),
	[-3.5, 0.2, 4.5], [4.0, 0.2, -4.2], [-6.0, 0.2, -1.5], [8.5, 0.2, 2.0], [-1.0, 0.2, 9.0], [2.5, 0.2, 6.5],
	[CORDE.reverberes[0][0], 7.9, CORDE.reverberes[0][2]],
];
/** Anneaux de corde de papier qui tombent du brouillard et s'écrasent sur la ville (`k` 0…1 ; chaque anneau a son départ). */
export const AnneauxCorde: React.FC<{k: number; cibles?: V3[]}> = ({k, cibles = CIBLES_ANNEAUX}) => {
	const geos = useMemo(() => [geoAnneau(1.2, 1.6, 1), geoAnneau(1.7, 1.8, 2), geoAnneau(2.3, 1.5, 3)], []);
	const mat = matCorde();
	return (<group>{cibles.map((c, i) => {
		const r = alea(100 + i), d0 = (i / cibles.length) * 0.55 + r() * 0.08, u = Math.max(0, Math.min(1, (k - d0) / 0.3));
		if (u <= 0) return null;
		const chute = u * u, y = CORDE.H0 + 3 + (c[1] - CORDE.H0 - 3) * chute, ecrase = u >= 1 ? 0.7 : 1, tilt = (1 - u) * (r() - 0.5) * 1.4;
		return <mesh key={i} geometry={geos[i % 3]} material={mat} position={[c[0] + (1 - chute) * (r() - 0.5) * 6, y, c[2] + (1 - chute) * (r() - 0.5) * 6]} rotation={[tilt, r() * 6, tilt * 0.7]} scale={[1, ecrase, 1]} castShadow receiveShadow />;
	})}</group>);
};
/** Tas de corde enroulée autour d'un point (passant enseveli : `h` ≈ 3,9 = jusqu'au cou d'un personnage de taille 1). `k` 0…1 = le tas monte. */
export const TasCorde: React.FC<{p: V3; h?: number; r?: number; k?: number}> = ({p, h = 3.9, r = 2.5, k = 1}) => {
	const geo = useMemo(() => {
		const pts: THREE.Vector3[] = [], tours = h / 0.34;
		for (let i = 0; i <= tours * 36; i++) {const u = i / (tours * 36), ph = u * tours * Math.PI * 2, rr = r * (1 - 0.12 * u) * (1 + 0.05 * Math.sin(ph * 2.7)); pts.push(V(Math.cos(ph) * rr, 0.2 + u * (h - 0.2), Math.sin(ph) * rr));}
		return geoCorde(pts, CORDE.rayon * 1.05, 0.06, 12);
	}, [h, r]);
	return <mesh geometry={geo} material={matCorde()} position={p} scale={[1, Math.max(0.02, k), 1]} castShadow receiveShadow />;
};

// ================================================================ lumière (préréglages pour Eclairage4)
type P = Partial<Eclairage4Props>;
const LOIN: [string, number, number] = ["#c8d4e4", 2500, 6000];
export const ECL_CORDE = {
	/** EN HAUT : plein soleil doré, ciel bleu franc, ombres lavande claires, couleurs pastel saturées */
	haut: {amb: "jour", brume: LOIN, hemi: ["#b8d4ff", "#d8c8ec", 1.55], soleil: {c: "#ffdca8", i: 4.6, dir: SOLEIL_CORDE, ombre: 40},
		face: {c: "#ece6ff", i: 4, az: 0, el: 8}, ombreSoleil: true, etal: {expo: 1.16, sat: 0.3}} as P,
	/** EN BAS : brouillard gris-bleu, lumière plate venue du plafond, réverbères chauds en clé, tout désaturé */
	bas: {amb: "jour", brume: LOIN, hemi: ["#aeb8c6", "#4e5664", 1.0], soleil: {c: "#c8d2e2", i: 0.7, dir: [3, 30, 5], ombre: 30},
		face: {c: "#dde4f0", i: 3.6, az: 0, el: 8}, etal: {expo: 1.02, sat: -0.02, pastel: 0.2}} as P,
	/** Carte postale (les deux mondes) : soleil doré de face qui éclaire la ville d'en haut ; en bas, la brume et `dim` font le gris */
	carte: {amb: "jour", brume: LOIN, hemi: ["#bcd2f6", "#8e8ca8", 1.35], soleil: {c: "#ffdcaa", i: 4.4, dir: SOLEIL_CORDE, ombre: 70},
		face: {c: "#ece6ff", i: 0}, etal: {expo: 1.14, sat: 0.28, vignette: 0.18}} as P,
	/** Dans la couche (2a, 2b) : blanc grisé, tout s'efface à quelques mètres */
	dedans: {amb: "jour", brume: LOIN, hemi: ["#d8dce4", "#9aa2ae", 1.3], soleil: {c: "#f0f0f4", i: 1.0, dir: [3, 30, 5], ombre: 20},
		face: {c: "#eef0f6", i: 3, az: 0, el: 8}, etal: {expo: 0.92, sat: 0.0, contraste: 0.12}} as P,
};

/** Entrée du registre `LIEUX` (Decors4) : `LIEUX.corde`. Props en plus de `t` : voir `PropsLieuCorde` (vue, coupe, chute, seau…). */
export const LIEUX_CORDE = {corde: {O: CORDE.O, Comp: LieuCorde as React.FC<{t: number; exalte?: number}>, ecl: ECL_CORDE.haut}};
