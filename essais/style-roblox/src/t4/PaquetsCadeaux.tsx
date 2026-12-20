// Paquets-cadeaux en instances (« La montagne de cadeaux », ville-absurde, 17/12/2026). Un seul InstancedMesh par tas, papier
// dessiné dans le shader (pas de texture) à partir de la position LOCALE du fragment dans sa boîte (× l'échelle de l'instance) :
// motifs en unités du monde (les pois et les rayures gardent la même taille sur un petit et un gros paquet), ruban en croix
// toujours centré, pli sombre le long des arêtes. Par instance : 3 couleurs (fond, motif, ruban), type de papier, largeur et
// sens du ruban, âge (0 = neuf, 1 = jauni, taché, poussiéreux : les paquets du fond de la montagne), poids de tremblement.
// Types : 0 uni, 1 rayures, 2 pois, 3 étoiles, 4 kraft, 5 écossais, 6 chevrons, 7 métallisé pailleté.
import React, {useLayoutEffect, useMemo} from "react";
import * as THREE from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {mergeGeometries} from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type {V3} from "./Decor4";

export type Paq = {p: V3; q: THREE.Quaternion; s: V3; typ: number; c1: string; c2: string; c3: string; rub: number; mode: number; age: number;
	/** poids du tremblement (plafond du tunnel) */ haut?: number; noeud?: boolean};
/** Uniformes communs : tremblement (amplitude, temps). */
export const PAPIER_U = {uTr: {value: 0}, uT: {value: 0}};

const VARY = "varying vec3 vC1; varying vec3 vC2; varying vec3 vC3; varying vec4 vP; varying vec3 vLp; varying vec3 vLn; varying vec3 vHs; varying float vId;\n";
const GLSL = /* glsl */ `
float ph(vec2 p) {return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);}
float vn(vec2 p) {vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
	return mix(mix(ph(i), ph(i + vec2(1.0, 0.0)), f.x), mix(ph(i + vec2(0.0, 1.0)), ph(i + vec2(1.0, 1.0)), f.x), f.y);}
float sdStar5(vec2 p, float r, float rf) {
	const vec2 k1 = vec2(0.809016994375, -0.587785252292); const vec2 k2 = vec2(-0.809016994375, -0.587785252292);
	p.x = abs(p.x); p -= 2.0 * max(dot(k1, p), 0.0) * k1; p -= 2.0 * max(dot(k2, p), 0.0) * k2; p.x = abs(p.x); p.y -= r;
	vec2 ba = rf * vec2(-k1.y, k1.x) - vec2(0.0, 1.0); float h = clamp(dot(p, ba) / dot(ba, ba), 0.0, r);
	return length(p - ba * h) * sign(p.y * ba.x - p.x * ba.y);
}
float raie(float v, float lar) {float w = fwidth(v) * 1.2; float f = abs(fract(v) - 0.5); return 1.0 - smoothstep(lar * 0.5 - w, lar * 0.5 + w, f);}
`;
const COULEUR = /* glsl */ `
#include <color_fragment>
float pRug = 0.55; float pMet = 0.0;
{
	vec3 an = abs(vLn); vec2 q; vec2 hs;
	if (an.y >= an.x && an.y >= an.z) {q = vLp.xz; hs = vHs.xz;} else if (an.x >= an.z) {q = vLp.zy; hs = vHs.zy;} else {q = vLp.xy; hs = vHs.xy;}
	vec2 qq = q + vec2(vId * 13.7, vId * 7.3);
	int typ = int(vP.x + 0.5);
	vec3 c = vC1;
	if (typ == 1) c = mix(vC1, vC2, raie((q.x + q.y) * 1.3 + vId, 0.36));
	else if (typ == 2) {vec2 g = qq / 0.55; g.x += 0.5 * mod(floor(g.y), 2.0); float d = length(fract(g) - 0.5); float w = fwidth(d) * 1.2; c = mix(vC1, vC2, 1.0 - smoothstep(0.16 - w, 0.16 + w, d));}
	else if (typ == 3) {vec2 g = qq / 0.8; g.x += 0.5 * mod(floor(g.y), 2.0); vec2 f = (fract(g) - 0.5) * 0.8; float d = sdStar5(vec2(f.x, -f.y), 0.17, 0.45); float w = fwidth(d) * 1.2; c = mix(vC1, vC2, 1.0 - smoothstep(-w, w, d));}
	else if (typ == 4) {float n = vn(qq * vec2(2.5, 34.0)) * 0.45 + vn(qq * 8.0) * 0.55; c = vC1 * (0.84 + 0.26 * n); pRug = 0.95;}
	else if (typ == 5) {float a = raie(qq.x * 1.1, 0.4), b = raie(qq.y * 1.1, 0.4); c = mix(vC1, vC2, 0.5 * max(a, b) + 0.3 * a * b); c = mix(c, vC3 * 0.85, 0.65 * max(raie(qq.x * 1.1 + 0.5, 0.06), raie(qq.y * 1.1 + 0.5, 0.06))); pRug = 0.85;}
	else if (typ == 6) c = mix(vC1, vC2, raie(q.y * 1.4 + abs(fract(q.x * 0.9) - 0.5) * 1.3, 0.38));
	else if (typ == 7) {c = vC1 * (0.85 + 0.25 * vn(qq * 5.0)); pRug = 0.3; pMet = 0.4; c += vec3(0.55) * step(0.982, ph(floor(qq * 16.0)));}
	// ruban (croix centrée) : sur les faces que le plan x = 0 (et z = 0) traverse
	float rw = vP.y, mode = vP.z;
	if (mode > 0.5 && rw > 0.0) {
		float ra = an.x < 0.5 ? abs(vLp.x) : 1e3;
		float rb = (mode > 1.5 && an.z < 0.5) ? abs(vLp.z) : 1e3;
		float rr = min(ra, rb), w = fwidth(rr) * 1.2;
		float m = 1.0 - smoothstep(rw - w, rw + w, rr);
		float bord = smoothstep(rw * 0.62, rw * 0.9, rr);
		vec3 rc = vC3 * (1.12 - 0.3 * bord) * (0.92 + 0.12 * raie(rr * 9.0, 0.2));
		c = mix(c, rc, m); pRug = mix(pRug, 0.32, m); pMet = mix(pMet, 0.1, m);
	}
	// plis le long des arêtes, petites ondulations du papier
	float e = min(hs.x - abs(q.x), hs.y - abs(q.y));
	c *= mix(0.74, 1.0, smoothstep(0.0, 0.07, e));
	c *= 0.95 + 0.07 * vn(qq * 1.6);
	// âge : jauni, taché, poussière sur le dessus
	float a = vP.w;
	if (a > 0.0) {
		float l = dot(c, vec3(0.3, 0.59, 0.11));
		vec3 sep = vec3(l) * vec3(1.1, 0.9, 0.6) + vec3(0.05, 0.035, 0.0);
		c = mix(c, sep, a * 0.78); c *= 1.0 - 0.25 * a;
		c *= 1.0 - a * 0.32 * smoothstep(0.55, 0.85, vn(qq * 1.1 + 3.0));
		if (vLn.y > 0.6) c = mix(c, vec3(0.5, 0.45, 0.38), a * 0.45);
		pRug = mix(pRug, 0.95, a); pMet *= 1.0 - a;
	}
	diffuseColor.rgb = c;
}`;
const caches = new Map<string, THREE.MeshStandardMaterial>();
/** Matière « papier cadeau » (une par variante de découpe : `plans` = plans de coupe, pour la vue en coupe de la montagne). */
export const matPapier = (cle = "", plans?: THREE.Plane[]) => {
	const k = "papier-" + cle;
	let m = caches.get(k);
	if (!m) {
		m = new THREE.MeshStandardMaterial({roughness: 0.55, metalness: 0});
		if (plans) {m.clippingPlanes = plans; m.clipShadows = true;}
		m.onBeforeCompile = (sh) => {
			Object.assign(sh.uniforms, PAPIER_U);
			sh.vertexShader = `attribute vec3 aC1; attribute vec3 aC2; attribute vec3 aC3; attribute vec4 aP; attribute vec2 aQ; uniform float uTr; uniform float uT;\n` + VARY + sh.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
			vec3 sc = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
			vLp = position * sc; vLn = normal; vHs = 0.5 * sc; vC1 = aC1; vC2 = aC2; vC3 = aC3; vP = aP; vId = aQ.x;
			if (aQ.y > 0.0 && uTr > 0.0) transformed += vec3(sin(uT * 41.0 + aQ.x * 70.0), 0.6 * sin(uT * 53.0 + aQ.x * 31.0), cos(uT * 37.0 + aQ.x * 50.0)) * uTr * aQ.y / sc;`);
			sh.fragmentShader = VARY + GLSL + sh.fragmentShader.replace("#include <color_fragment>", COULEUR)
				.replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = pRug;")
				.replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\nmetalnessFactor = pMet;");
		};
		m.customProgramCacheKey = () => "papierCadeau";
		caches.set(k, m);
	}
	return m;
};

const GEO = new RoundedBoxGeometry(1, 1, 1, 1, 0.035);
/** Nœud de ruban (deux boucles, nœud, deux pans), posé sur le dessus d'un paquet ; taille 1 ≈ boîte de 2,4. */
export const NOEUD = (() => {
	const parts: THREE.BufferGeometry[] = [];
	for (const k of [-1, 1]) {
		const t = new THREE.TorusGeometry(0.36, 0.1, 8, 18); t.scale(1, 0.75, 0.5); t.rotateZ(k * 0.42); t.translate(k * 0.36, 0.3, 0); parts.push(t);
		const b = new THREE.BoxGeometry(0.2, 0.04, 0.75); b.rotateY(k * 0.5); b.translate(k * 0.22, 0.04, 0.3); parts.push(b);
	}
	const s = new THREE.SphereGeometry(0.15, 12, 8); s.scale(1, 0.85, 1); s.translate(0, 0.16, 0); parts.push(s);
	return mergeGeometries(parts.map((g) => {g.deleteAttribute("uv"); return g.index ? g.toNonIndexed() : g;}), false)!;
})();
const matNoeud = (() => {let m: THREE.MeshStandardMaterial | null = null; return () => (m ??= new THREE.MeshStandardMaterial({roughness: 0.35, metalness: 0.08}));})();

const lin = new THREE.Color();
/** Tas de paquets (un InstancedMesh, + les nœuds). `items` doit être mémorisé par l'appelant (reconstruit s'il change). */
export const Paquets: React.FC<{items: Paq[]; mat?: THREE.Material; ombre?: boolean; recoit?: boolean}> = ({items, mat, ombre = true, recoit = true}) => {
	const {im, nd} = useMemo(() => {
		const n = Math.max(1, items.length), g = GEO.clone();
		const a1 = new Float32Array(n * 3), a2 = new Float32Array(n * 3), a3 = new Float32Array(n * 3), ap = new Float32Array(n * 4), aq = new Float32Array(n * 2);
		const im = new THREE.InstancedMesh(g, mat ?? matPapier(), n), M = new THREE.Matrix4(), V = new THREE.Vector3(), S = new THREE.Vector3();
		const avecNoeud = items.filter((it) => it.noeud), nd = new THREE.InstancedMesh(NOEUD, matNoeud(), Math.max(1, avecNoeud.length));
		let j = 0;
		items.forEach((it, i) => {
			M.compose(V.set(...it.p), it.q, S.set(...it.s)); im.setMatrixAt(i, M);
			for (const [arr, c] of [[a1, it.c1], [a2, it.c2], [a3, it.c3]] as [Float32Array, string][]) {lin.set(c); arr[i * 3] = lin.r; arr[i * 3 + 1] = lin.g; arr[i * 3 + 2] = lin.b;}
			ap.set([it.typ, it.rub, it.mode, it.age], i * 4); aq.set([(i * 0.6180339) % 1, it.haut ?? 0], i * 2);
			if (it.noeud) {
				const up = new THREE.Vector3(0, it.s[1] / 2, 0).applyQuaternion(it.q), k = Math.min(it.s[0], it.s[2]) * 0.42;
				M.compose(V.set(it.p[0] + up.x, it.p[1] + up.y, it.p[2] + up.z), it.q, S.setScalar(k)); nd.setMatrixAt(j, M);
				nd.setColorAt(j, lin.set(it.c3).multiplyScalar(1 - it.age * 0.45)); j++;
			}
		});
		g.setAttribute("aC1", new THREE.InstancedBufferAttribute(a1, 3)); g.setAttribute("aC2", new THREE.InstancedBufferAttribute(a2, 3));
		g.setAttribute("aC3", new THREE.InstancedBufferAttribute(a3, 3)); g.setAttribute("aP", new THREE.InstancedBufferAttribute(ap, 4)); g.setAttribute("aQ", new THREE.InstancedBufferAttribute(aq, 2));
		im.count = items.length; nd.count = j;
		for (const o of [im, nd]) {o.castShadow = ombre; o.receiveShadow = recoit; o.frustumCulled = false;}
		if (plansDe(mat)) nd.material = clipNoeud(plansDe(mat)!);
		return {im, nd};
	}, [items, mat, ombre, recoit]);
	useLayoutEffect(() => () => {im.geometry.dispose(); im.dispose(); nd.dispose();}, [im, nd]);
	return <><primitive object={im} />{nd.count > 0 && <primitive object={nd} />}</>;
};
const plansDe = (m?: THREE.Material) => (m && m.clippingPlanes && m.clippingPlanes.length ? m.clippingPlanes : null);
const clipNoeud = (p: THREE.Plane[]) => {const m = matNoeud().clone(); m.clippingPlanes = p; return m;};

// ---------------------------------------------------------------- tirage
const FONDS = ["#c8202a", "#1f7a3a", "#2a5ab8", "#e8b83a", "#f4efe6", "#e86aa0", "#7a3ab0", "#1aa0a0", "#f08a2a", "#1e2c5a", "#8a1a2a", "#0f5a3a", "#5ac0e8", "#f2d0d8"];
const MOTIFS = ["#f4efe6", "#e8b83a", "#c8202a", "#1f7a3a", "#ffffff", "#f2d24a", "#1e2c5a"];
const RUBANS = ["#e8b83a", "#c8202a", "#f4efe6", "#1f7a3a", "#c8ccd4", "#2a5ab8", "#e86aa0", "#f2d24a"];
const KRAFT = ["#b88a58", "#a8784a", "#c49a68"];
const TYPES = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 6, 7];
/** Tire un papier au hasard (`r` = générateur) ; `age` 0…1. */
export const papierAlea = (r: () => number, age = 0): Omit<Paq, "p" | "q" | "s"> => {
	const tire = <T,>(l: T[]): T => l[Math.floor(r() * l.length) % l.length];
	const typ = tire(TYPES), c1 = typ === 4 ? tire(KRAFT) : tire(FONDS);
	let c2 = tire(MOTIFS); if (c2 === c1) c2 = "#f4efe6";
	let c3 = typ === 4 ? tire(["#c8202a", "#f0e8d8", "#2a5a3a"]) : tire(RUBANS); if (c3 === c1) c3 = c1 === "#e8b83a" ? "#c8202a" : "#e8b83a";
	const sansRuban = r() < 0.12;
	return {typ, c1, c2, c3, rub: sansRuban ? 0 : typ === 4 ? 0.05 : 0.09 + r() * 0.12, mode: sansRuban ? 0 : r() < 0.75 ? 2 : 1, age, noeud: !sansRuban && r() < 0.22};
};
/** Un paquet seul (objet tenu, paquet posé) : boîte w × h × d centrée sur sa base (y de 0 à h). */
export const PaquetSeul: React.FC<{w?: number; h?: number; d?: number; graine?: number; age?: number; noeud?: boolean; p?: V3; ry?: number}> = ({w = 1.1, h = 0.8, d = 0.9, graine = 1, age = 0, noeud, p = [0, 0, 0], ry = 0}) => {
	const items = useMemo(() => {const r = alea2(graine); const pa = papierAlea(r, age); return [{...pa, noeud: noeud ?? pa.noeud, p: [0, h / 2, 0] as V3, q: new THREE.Quaternion(), s: [w, h, d] as V3}];}, [w, h, d, graine, age, noeud]);
	return <group position={p} rotation={[0, ry, 0]}><Paquets items={items} /></group>;
};
const alea2 = (g: number) => {let a = (g * 2654435761) >>> 0; return () => {a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296;};};
