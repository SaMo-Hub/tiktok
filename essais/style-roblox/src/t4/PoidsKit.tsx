// « Le poids des morts » (a64 à a69) : moteur des décors. Matières à deux tons, lampes qui éclairent vraiment (décroissance, dans le shader), trait prune,
// pièces fusionnées et tordues, répétitions instanciées, ciel, lune ébréchée, cendre et braises, mer de brume. Les lieux sont dans `PoidsVille.tsx`.
// Rien n'est créé pendant un rendu : tout passe par `memo`. Ne pas envelopper le décor dans <Contour4>, il a son propre trait.
import React, {useLayoutEffect, useRef} from "react";
import {useThree} from "@react-three/fiber";
import * as THREE from "three";
import {mergeGeometries} from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {TessellateModifier} from "three/examples/jsm/modifiers/TessellateModifier.js";
import {alea, memo, toile} from "./StylesEssai";

export type V3 = [number, number, number];
export type G2 = CanvasRenderingContext2D;
export const PI = Math.PI, HORS = {coqueContour4: true}, V0: V3 = [0, 0, 0];
export const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mel = (a: number, b: number, k: number) => a + (b - a) * k;

// ---------------------------------------------------------------- ambiances : une par épisode
export type Amb = {
	ciel: [number, string][]; nuages: [string, string]; lune: string;
	/** couleur, début, fin (m), force */ brume: [string, number, number, number]; /** nappe basse : couleur, y plein, y nul, force */ nappe: [string, number, number, number];
	ambi: [string, number]; hemi: [string, string, number]; cle: [string, number]; trait: string;
	/** couleur et force des fenêtres et lampes */ lampe: [string, number]; verre: string; face: [string, number]; lisere: [string, number]; cendre: string; braise: string;
};
export const AMB = {
	prune: {ciel: [[0, "#1d1233"], [0.42, "#33204f"], [0.7, "#573a72"], [0.88, "#8a6590"], [1, "#b08a9c"]], nuages: ["#46305f", "#6a4a80"], lune: "#f3ecd6", brume: ["#6b4f86", 16, 105, 0.72], nappe: ["#8d6d9c", -14, 4, 0.55],
		ambi: ["#9b78c8", 1.35], hemi: ["#a9b4ee", "#6a3f6c", 0.8], cle: ["#cfdcff", 2.5], trait: "#22132f", lampe: ["#ffae3a", 1.5], verre: "#ffd070", face: ["#ffe9d2", 1], lisere: ["#bcd2ff", 1], cendre: "#a890b4", braise: "#ffa63a"},
	lune: {ciel: [[0, "#4b3a72"], [0.42, "#7f62a0"], [0.68, "#b98bb0"], [0.86, "#e6b5b6"], [1, "#f8d9c4"]], nuages: ["#8f70a8", "#d6a9bd"], lune: "#fffbec", brume: ["#d3a6bd", 20, 120, 0.72], nappe: ["#f0cbc6", -15, -1, 0.6],
		ambi: ["#a584c4", 1.35], hemi: ["#d9ccf6", "#8a5a88", 0.8], cle: ["#fff0dc", 2.6], trait: "#2f1d46", lampe: ["#ffb23e", 1.4], verre: "#ffd77e", face: ["#ffeedd", 1], lisere: ["#e6ecff", 1], cendre: "#c9a6bd", braise: "#ffb03c"},
	soir: {ciel: [[0, "#b5794a"], [0.4, "#dda04a"], [0.72, "#f3c465"], [0.9, "#fbdc91"], [1, "#fdeab8"]], nuages: ["#c98746", "#f8d588"], lune: "#fff6dc", brume: ["#e0ab62", 16, 95, 0.6], nappe: ["#f2cc88", -14, 3, 0.4],
		ambi: ["#a47cae", 1.3], hemi: ["#ffdca0", "#7a4a74", 0.75], cle: ["#ffd992", 3.3], trait: "#3a1d38", lampe: ["#ffb347", 0.8], verre: "#ffdc8c", face: ["#fff0dc", 0.9], lisere: ["#ffe2a8", 0.8], cendre: "#f6dca6", braise: "#ffb84a"},
	ambre: {ciel: [[0, "#1d0f1c"], [1, "#2c1626"]], nuages: ["#2c1626", "#2c1626"], lune: "#f3ecd6", brume: ["#c9701f", 9, 26, 0.12], nappe: ["#000000", -20, -19, 0],
		ambi: ["#6d4468", 0.95], hemi: ["#8a6a96", "#4a2430", 0.45], cle: ["#8f9de0", 0.35], trait: "#1c0d18", lampe: ["#ff9f35", 2.4], verre: "#ffcf78", face: ["#ffd9b0", 0.8], lisere: ["#ffc070", 1], cendre: "#ffd9a0", braise: "#ffa040"},
	vert: {ciel: [[0, "#0d2524"], [1, "#1b4642"]], nuages: ["#1b4642", "#1b4642"], lune: "#f3ecd6", brume: ["#468a80", 16, 74, 0.7], nappe: ["#5fa594", -3, 4, 0.22],
		ambi: ["#4d8f88", 1.15], hemi: ["#9fd8c6", "#3c3a58", 0.7], cle: ["#f7efd2", 2.6], trait: "#0e2329", lampe: ["#ffc163", 1.2], verre: "#f8efcf", face: ["#fff3dc", 1], lisere: ["#d9fff0", 0.9], cendre: "#b9cfae", braise: "#ffd27a"},
	guerre: {ciel: [[0, "#5b3a4a"], [0.45, "#9a5c30"], [0.66, "#d27a2a"], [0.84, "#f3a03c"], [1, "#ffd67c"]], nuages: ["#7c4c3e", "#e8963c"], lune: "#ffedc4", brume: ["#f0953c", 40, 190, 0.62], nappe: ["#f3a548", -12, 5, 0.5],
		ambi: ["#9a5f8e", 1.25], hemi: ["#ffb870", "#6b3560", 0.8], cle: ["#ffb65c", 3.2], trait: "#35152c", lampe: ["#ffc04a", 1.3], verre: "#ffe49a", face: ["#ffe6cc", 1], lisere: ["#ffd08a", 0.9], cendre: "#ffdcae", braise: "#ffb030"},
	etoiles: {ciel: [[0, "#081238"], [0.45, "#10225c"], [0.75, "#1f3f86"], [0.92, "#3a66a8"], [1, "#6590bf"]], nuages: ["#183070", "#27498f"], lune: "#fff3cf", brume: ["#3c62a8", 16, 105, 0.68], nappe: ["#7fa3cf", -14, 3, 0.45],
		ambi: ["#4c74d0", 1.35], hemi: ["#a8c4ff", "#3b3a78", 0.8], cle: ["#b9d2ff", 2.3], trait: "#0d1740", lampe: ["#ffd37a", 1.2], verre: "#ffe6a4", face: ["#ffeed2", 1], lisere: ["#cfe2ff", 1], cendre: "#c9c08e", braise: "#ffe08a"},
} satisfies Record<string, Amb>;
export type NomAmb = keyof typeof AMB;
/** Milieu d'un lieu : ambiance + lampes (position, portée, couleur, force). `k` = clé stable. */
export type Lampe = {p: V3; r: number; k: number; c?: string; /** taille du halo, 0 = aucun */ h?: number};
export type Env = {k: string; a: NomAmb; L: {P: {value: THREE.Vector4[]}; C: {value: THREE.Vector3[]}}; toutes: Lampe[]};
const NL = 44;
export const milieu = (k: string, a: NomAmb, lampes: () => Lampe[], foyer: V3): Env => memo("poEnv" + k + a, () => {
	const A = AMB[a], d = (l: Lampe) => Math.hypot(l.p[0] - foyer[0], (l.p[1] - foyer[1]) * 0.7, l.p[2] - foyer[2]) - l.r * 1.6, toutes = [...lampes()].sort((x, y) => d(x) - d(y)), P: THREE.Vector4[] = [], C: THREE.Vector3[] = [];
	for (let i = 0; i < NL; i++) {const l = toutes[i]; P.push(l ? new THREE.Vector4(...l.p, l.r) : new THREE.Vector4(0, -999, 0, 0)); const c = new THREE.Color(l?.c ?? A.lampe[0]).multiplyScalar(l ? l.k * A.lampe[1] : 0); C.push(new THREE.Vector3(c.r, c.g, c.b));}
	return {k: k + a, a, L: {P: {value: P}, C: {value: C}}, toutes};
});
export const Ctx = React.createContext<Env | null>(null);
export const useEnv = () => React.useContext(Ctx)!;

// ---------------------------------------------------------------- matières
const deg = () => memo("poDeg", () => {const N = 32, d = new Uint8Array(N); for (let i = 0; i < N; i++) {const x = cl((i / (N - 1) - 0.5) / 0.16); d[i] = Math.round(14 + 241 * x * x * (3 - 2 * x) * (0.8 + 0.2 * (i / (N - 1))));} const t = new THREE.DataTexture(d, N, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;});
const v3 = (c: string) => {const k = new THREE.Color(c); return `vec3(${k.r.toFixed(4)},${k.g.toFixed(4)},${k.b.toFixed(4)})`;}, f = (x: number) => x.toFixed(3);
const SOMMET = "#include <project_vertex>\n{vec4 wm = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\nwm = instanceMatrix * wm;\n#endif\nvM = (modelMatrix * wm).xyz;}";
const voile = (A: Amb, x = "outgoingLight", q = 1) => `{float bn = ${f(A.nappe[3] * q)} * smoothstep(${f(A.nappe[2])}, ${f(A.nappe[1])}, vM.y); ${x} = mix(${x}, ${v3(A.nappe[0])}, bn); ${x} = mix(${x}, ${v3(A.brume[0])}, ${f(A.brume[3] * q)} * smoothstep(${f(A.brume[1])}, ${f(A.brume[2])}, distance(cameraPosition, vM)));}`;
const TEX: Record<string, () => THREE.Texture> = {};
const FEUX = new Set(["feu", "vitre", "rosace"]);
export const matiere = (n: string, E: Env, feu = FEUX.has(n)): THREE.Material => memo(`poM${n}${E.k}`, () => {
	const A = AMB[E.a], map = TEX[n]?.() ?? null;
	const m = feu ? new THREE.MeshBasicMaterial({map, vertexColors: true, side: THREE.DoubleSide, toneMapped: false, fog: false, color: new THREE.Color(n === "feu" ? "#ffffff" : A.verre)}) : new THREE.MeshToonMaterial({map, vertexColors: true, fog: false, gradientMap: deg(), ...(n.startsWith("imgT_") ? {alphaTest: 0.45, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2} : {}), side: n === "tissu" || n.startsWith("img") ? THREE.DoubleSide : THREE.FrontSide});
	m.onBeforeCompile = (s) => {
		s.uniforms.uLP = E.L.P; s.uniforms.uLC = E.L.C;
		s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vM;").replace("#include <project_vertex>", SOMMET);
		s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vM; uniform vec4 uLP[${NL}]; uniform vec3 uLC[${NL}];`).replace("#include <opaque_fragment>", `${feu ? "" : `{vec3 nM = inverseTransformDirection(normalize(normal), viewMatrix), lu = vec3(0.0);
			for (int i = 0; i < ${NL}; i++) {float r = uLP[i].w; if (r <= 0.0) continue; vec3 d = uLP[i].xyz - vM; float q = length(d); if (q >= r) continue; float a = 1.0 - q / r; a *= a; a = mix(a, floor(a * 5.0 + 0.5) / 5.0, 0.35); lu += uLC[i] * a * (0.28 + 0.72 * max(0.0, dot(nM, d / max(q, 0.001))));}
			${n === "arme" ? `{float nv = clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0); outgoingLight += diffuseColor.rgb * (${E.a === "vert" ? "0.34" : "0.14"} + 0.20 * max(0.0, nM.y + 0.4)) + ${v3(A.cle[0])} * smoothstep(0.55, 0.1, nv) * 0.22;}` : ""} outgoingLight += diffuseColor.rgb * lu * 1.5; outgoingLight = outgoingLight / (1.0 + max(vec3(0.0), outgoingLight - 0.78) * 0.75);}`}${voile(A, "outgoingLight", feu ? 0.45 : 1)}\n#include <opaque_fragment>`);
	};
	m.customProgramCacheKey = () => `po${E.a}${feu}${n === "arme"}v2`; return m;
});
const trait = (E: Env) => memo("poTr" + E.a, () => {const A = AMB[E.a]; return new THREE.ShaderMaterial({side: THREE.BackSide, toneMapped: false,
	vertexShader: `attribute vec3 nContour; varying vec3 vM; void main() {
	#ifdef USE_INSTANCING
	mat4 im = instanceMatrix;
	#else
	mat4 im = mat4(1.0);
	#endif
	vec4 w = modelMatrix * im * vec4(position, 1.0); vM = w.xyz; vec4 mv = viewMatrix * w; vec3 n = mat3(viewMatrix) * mat3(modelMatrix) * mat3(im) * nContour; n = normalize(n + 1e-6);
	float px = max(0.05, -mv.z) * 2.0 / (1920.0 * projectionMatrix[1][1]); mv.xyz += n * max(min(3.2 * px, 0.022), 1.1 * px); gl_Position = projectionMatrix * mv;}`,
	fragmentShader: `varying vec3 vM; void main() {vec3 c = ${v3(A.trait)}; ${voile(A, "c")} gl_FragColor = vec4(c, 1.0);
#include <colorspace_fragment>
}`});});

// ---------------------------------------------------------------- bâti : pièces fusionnées, cadres imbriqués, déformation
export type Def = (x: number, y: number, z: number) => V3;
type Cadre = {M: THREE.Matrix4; def?: Def; maille: number};
const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
export const trs = (p: V3 = V0, r: V3 = V0, s: V3 | number = 1, m = new THREE.Matrix4()) => m.compose(_p.set(...p), _q.setFromEuler(_e.set(...r)), typeof s === "number" ? _s.setScalar(s) : _s.set(...s));
const lisser = (g: THREE.BufferGeometry) => {
	const P = g.getAttribute("position"), N = g.getAttribute("normal"), S = new Map<string, V3>(), K: string[] = [], o = new Float32Array(P.count * 3);
	for (let i = 0; i < P.count; i++) {const k = `${Math.round(P.getX(i) * 500)},${Math.round(P.getY(i) * 500)},${Math.round(P.getZ(i) * 500)}`; K.push(k); const s = S.get(k) ?? [0, 0, 0]; s[0] += N.getX(i); s[1] += N.getY(i); s[2] += N.getZ(i); S.set(k, s);}
	for (let i = 0; i < P.count; i++) {const s = S.get(K[i])!, l = Math.hypot(...s) || 1; o[i * 3] = s[0] / l; o[i * 3 + 1] = s[1] / l; o[i * 3 + 2] = s[2] / l;}
	g.setAttribute("nContour", new THREE.BufferAttribute(o, 3));
};
const deformer = (g: THREE.BufferGeometry, d: Def) => {
	const P = g.getAttribute("position"), N = g.getAttribute("normal"), n = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), h = 0.01, v = (x: V3, y: V3, o: THREE.Vector3) => o.set(x[0] - y[0], x[1] - y[1], x[2] - y[2]);
	for (let i = 0; i < P.count; i++) {
		const x = P.getX(i), y = P.getY(i), z = P.getZ(i), q = d(x, y, z); n.set(N.getX(i), N.getY(i), N.getZ(i)); a.set(Math.abs(n.y) > 0.9 ? 1 : 0, Math.abs(n.y) > 0.9 ? 0 : 1, 0).cross(n).normalize(); b.copy(n).cross(a);
		const ta = v(d(x + a.x * h, y + a.y * h, z + a.z * h), q, new THREE.Vector3()), tb = v(d(x + b.x * h, y + b.y * h, z + b.z * h), q, new THREE.Vector3()); ta.cross(tb).normalize(); if (ta.dot(n) < 0) ta.negate(); if (ta.lengthSq() < 0.5) ta.copy(n);
		P.setXYZ(i, ...q); N.setXYZ(i, ta.x, ta.y, ta.z);
	}
};
/** Mètres couverts par un carreau de texture (u, v) ; absent = uv de la géométrie gardés. */
const PAS: Record<string, [number, number]> = {brique: [2.4, 2.4], pierre: [3.6, 3.6], bois: [2, 1], crepi: [4, 4], plancher: [2, 2]};
export class Bati {
	lots = new Map<string, THREE.BufferGeometry[]>(); lampes: Lampe[] = []; ancres: {n: string; m: THREE.Matrix4}[] = []; pile: Cadre[] = [];
	dans(o: {p?: V3; r?: V3; s?: V3 | number; def?: Def; maille?: number}, f: (b: Bati) => void) {this.pile.push({M: trs(o.p, o.r, o.s), def: o.def, maille: o.maille ?? 0.9}); f(this); this.pile.pop(); return this;}
	point(p: V3): V3 {let q = p; for (let i = this.pile.length - 1; i >= 0; i--) {const c = this.pile[i]; if (c.def) q = c.def(...q); q = new THREE.Vector3(...q).applyMatrix4(c.M).toArray() as V3;} return q;}
	/** Lampe dans le repère courant. */
	lampe(p: V3, r: number, k = 1, h = r * 0.5, c?: string) {this.lampes.push({p: this.point(p), r, k, h, c}); return this;}
	/** Point d'accroche (crochet, sol…) : matrice sans la torsion fine, orientée comme le repère. */
	ancre(n: string, p: V3, r: V3 = V0) {const m = trs(p, r); for (let i = this.pile.length - 1; i >= 0; i--) {const c = this.pile[i]; if (c.def) {const q = new THREE.Vector3().setFromMatrixPosition(m); m.setPosition(...c.def(q.x, q.y, q.z));} m.premultiply(c.M);} this.ancres.push({n, m}); return this;}
	add(m: string, c: string, g0: THREE.BufferGeometry, p: V3 = V0, r: V3 = V0, s: V3 | number = 1) {
		let g = g0.index ? g0.toNonIndexed() : g0.clone(); for (const k of Object.keys(g.attributes)) if (!["position", "normal", "uv", "color"].includes(k)) g.deleteAttribute(k);
		let n = g.getAttribute("position").count; const pas = PAS[m];
		if (pas) {g.computeBoundingBox(); const d = new THREE.Vector3(); g.boundingBox!.getSize(d); const fil = m === "bois", L = d.x >= d.y && d.x >= d.z ? 0 : d.y >= d.z ? 1 : 2, avant = trs(p, r, s), S = new THREE.Vector3().setFromMatrixScale(avant), P = g.getAttribute("position"), N = g.getAttribute("normal"), U = new Float32Array(n * 2), dec = fil ? p[0] * 0.37 + p[1] * 1.7 + p[2] * 0.61 : 0, o = fil ? V0 : p;
			for (let i = 0; i < n; i++) {const q = [P.getX(i) * S.x + o[0], P.getY(i) * S.y + o[1], P.getZ(i) * S.z + o[2]], a = [Math.abs(N.getX(i)), Math.abs(N.getY(i)), Math.abs(N.getZ(i))], w = a[0] > a[1] && a[0] > a[2] ? 0 : a[1] > a[2] ? 1 : 2; let u = w === 0 ? 2 : 0; if (fil) u = w === L ? (L + 1) % 3 : L; const v = 3 - w - u; U[i * 2] = q[u] / pas[0] + dec; U[i * 2 + 1] = q[v] / pas[1] + dec * 0.7;}
			g.setAttribute("uv", new THREE.BufferAttribute(U, 2));}
		if (!g.getAttribute("uv")) g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(n * 2), 2));
		const col = new THREE.Color(c), C0 = g.getAttribute("color"), C = new Float32Array(n * 3); for (let i = 0; i < n; i++) {C[i * 3] = col.r * (C0 ? C0.getX(i) : 1); C[i * 3 + 1] = col.g * (C0 ? C0.getY(i) : 1); C[i * 3 + 2] = col.b * (C0 ? C0.getZ(i) : 1);} g.setAttribute("color", new THREE.BufferAttribute(C, 3));
		g.applyMatrix4(trs(p, r, s));
		for (let i = this.pile.length - 1; i >= 0; i--) {const k = this.pile[i]; if (k.def) {g.computeBoundingBox(); const d = new THREE.Vector3(); g.boundingBox!.getSize(d); if (Math.max(d.x, d.y, d.z) > k.maille * 1.3) {const h = new TessellateModifier(k.maille, 6).modify(g); g.dispose(); g = h.index ? h.toNonIndexed() : h;} deformer(g, k.def);} g.applyMatrix4(k.M);}
		n = g.getAttribute("position").count; lisser(g); if (!this.lots.has(m)) this.lots.set(m, []); this.lots.get(m)!.push(g); return this;
	}
	bloc(m: string, c: string, p: V3, d: V3, r: V3 = V0) {return this.add(m, c, new THREE.BoxGeometry(...d), p, r);}
	fin() {return {G: [...this.lots].map(([m, l]) => {const g = mergeGeometries(l)!; l.forEach((x) => x.dispose()); return {m, g};}), lampes: this.lampes, ancres: this.ancres};}
}
export type Plan = {k: string; f: (b: Bati) => void};
export const lot = (o: Plan) => memo("poL" + o.k, () => {const b = new Bati(); o.f(b); return b.fin();});
export const Lot: React.FC<{o: Plan; ombre?: boolean; sansTrait?: boolean}> = ({o, ombre = true, sansTrait}) => {const E = useEnv(); return <>{lot(o).G.map(({m, g}) => {const feu = FEUX.has(m); return <React.Fragment key={m}><mesh geometry={g} material={matiere(m, E)} castShadow={ombre && !feu} receiveShadow={!feu} userData={HORS} />{!feu && !sansTrait && m !== "plancher" && !m.startsWith("img") && <mesh geometry={g} material={trait(E)} userData={HORS} />}</React.Fragment>;})}</>;};
export type Item = {p: V3; r?: V3; s?: V3 | number; c?: string; m?: THREE.Matrix4};
export const matItem = (x: Item) => x.m ?? trs(x.p, x.r, x.s);
const Instances: React.FC<{g: THREE.BufferGeometry; m: THREE.Material; L: Item[]; teinte?: boolean; ombre?: boolean; recoit?: boolean}> = ({g, m, L, teinte, ombre = false, recoit = false}) => {
	const A = useRef<THREE.InstancedMesh>(null); useLayoutEffect(() => {const x = A.current; if (!x) return; const c = new THREE.Color(); L.forEach((o, i) => {x.setMatrixAt(i, matItem(o)); if (teinte && L.some((q) => q.c)) x.setColorAt(i, c.set(o.c ?? "#ffffff"));}); x.instanceMatrix.needsUpdate = true; if (x.instanceColor) {x.instanceColor.needsUpdate = true;}}, [L, teinte]);
	return <instancedMesh ref={A} args={[g, m, L.length]} frustumCulled={false} castShadow={ombre} receiveShadow={recoit} userData={HORS} />;
};
/** Un même plan répété. `L` stable (memo). `nTrait` : nombre d'exemplaires détourés (les premiers de la liste). */
export const Semis: React.FC<{o: Plan; L: Item[]; ombre?: boolean; nTrait?: number}> = ({o, L, ombre = true, nTrait = 1e9}) => {const E = useEnv(), T = nTrait >= L.length ? L : memo("poSt" + o.k + L.length + nTrait, () => L.slice(0, nTrait)); if (!L.length) return null; return <>{lot(o).G.map(({m, g}) => {const feu = FEUX.has(m); return <React.Fragment key={m}><Instances g={g} m={matiere(m, E)} L={L} teinte={!feu} ombre={ombre && !feu} recoit={!feu} />{!feu && T.length > 0 && !m.startsWith("img") && <Instances g={g} m={trait(E)} L={T} />}</React.Fragment>;})}</>;};
/** Lampes d'un plan (posé, ou répété en `L`). */
export const lampesDe = (o: Plan, L: Item[] = [{p: V0}]): Lampe[] => L.flatMap((x) => {const M = matItem(x), k = new THREE.Vector3().setFromMatrixScale(M).x; return lot(o).lampes.map((l) => ({...l, p: new THREE.Vector3(...l.p).applyMatrix4(M).toArray() as V3, r: l.r * k, h: (l.h ?? 0) * k}));});
export const ancresDe = (n: string, o: Plan, L: Item[] = [{p: V0}]): THREE.Matrix4[] => L.flatMap((x) => {const M = matItem(x); return lot(o).ancres.filter((a) => a.n === n).map((a) => a.m.clone().premultiply(M));});

// ---------------------------------------------------------------- formes
/** Ogive posée à y = 0, de droite à gauche. */
export const ogv = (a: number, h: number, n = 8): [number, number][] => {const c = a * 0.5, R = a + c, q = Math.acos(c / R), y0 = R * Math.sin(q), d = Array.from({length: n + 1}, (_, i): [number, number] => {const w = (i / n) * q; return [i === n ? 0 : -c + R * Math.cos(w), (R * Math.sin(w) * h) / y0];}); return [...d, ...d.slice(0, -1).reverse().map(([x, y]): [number, number] => [-x, y])];};
export const lanc = (a: number, y0: number, ys: number, h: number): [number, number][] => [[-a, y0], [a, y0], ...ogv(a, h).map(([u, v]): [number, number] => [u, ys + v])];
export const forme = (P: [number, number][], trous: [number, number][][] = []) => {const s = new THREE.Shape(P.map(([x, y]) => new THREE.Vector2(x, y))); s.holes = trous.map((t) => new THREE.Path(t.map(([x, y]) => new THREE.Vector2(x, y)))); return s;};
export const ext = (s: THREE.Shape, d: number, biseau = 0) => new THREE.ExtrudeGeometry(s, {depth: d, bevelEnabled: biseau > 0, bevelSize: biseau, bevelThickness: biseau, bevelSegments: 1, curveSegments: 8});
export const cadre = (a: number, y0: number, ys: number, h: number, e: number, d: number) => ext(forme(lanc(a + e, y0 - e, ys, h + e * 1.25), [lanc(a, y0, ys, h)]), d);
export const vitre = (a: number, y0: number, ys: number, h: number) => {const g = new THREE.ShapeGeometry(forme(lanc(a, y0, ys, h))), P = g.getAttribute("position"), U = g.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < P.count; i++) U.setXY(i, (P.getX(i) + a) / (2 * a), (P.getY(i) - y0) / (ys + h - y0)); return g;};
export const boule = (r: number, n = 8, k = 6) => new THREE.SphereGeometry(r, n, k), cyl = (a: number, b: number, h: number, n = 8) => new THREE.CylinderGeometry(a, b, h, n), tube = (P: V3[], r: number, n = 24, k = 6) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map((x) => new THREE.Vector3(...x))), n, r, k, false);
type Anneau = V3[];
/** Peau tendue entre des anneaux de même nombre de points ; facettes franches. `rang` : v de 0 à 1 à chaque étage (tuiles), sinon v en mètres / pas. */
export const loft = (A: Anneau[], o: {rang?: boolean; pasU?: number; pasV?: number; bas?: boolean; haut?: boolean} = {}) => {
	const P: number[] = [], U: number[] = [], pu = o.pasU ?? 2, pv = o.pasV ?? 2; let v0 = 0;
	for (let j = 0; j < A.length - 1; j++) {const a = A[j], b = A[j + 1], n = a.length, dv = Math.hypot(b[0][0] - a[0][0], b[0][1] - a[0][1], b[0][2] - a[0][2]) / pv; let u = 0;
		for (let i = 0; i < n; i++) {const i2 = (i + 1) % n, l = Math.hypot(a[i2][0] - a[i][0], a[i2][1] - a[i][1], a[i2][2] - a[i][2]) / pu, w0 = o.rang ? 0 : v0, w1 = o.rang ? 1 : v0 + dv, q = o.rang ? j * 0.37 : 0; P.push(...a[i], ...b[i], ...b[i2], ...a[i], ...b[i2], ...a[i2]); U.push(u + q, w0, u + q, w1, u + l + q, w1, u + q, w0, u + l + q, w1, u + l + q, w0); u += l;} v0 += dv;}
	const bouche = (a: Anneau, s: number) => {const c = a.reduce((x, y) => [x[0] + y[0] / a.length, x[1] + y[1] / a.length, x[2] + y[2] / a.length] as V3, [0, 0, 0] as V3); a.forEach((p, i) => {const q = a[(i + 1) % a.length]; P.push(...(s > 0 ? [...p, ...c, ...q] : [...p, ...q, ...c])); U.push(0, 0, 0, 0, 0, 0);});};
	if (o.bas) bouche(A[0], -1); if (o.haut) bouche(A[A.length - 1], 1);
	const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.computeVertexNormals(); return g;
};
/** Anneau à n côtés (sens qui met les faces dehors), n = 4 : rectangle a × b. */
export const poly = (n: number, a: number, b: number, y: number, c: [number, number] = [0, 0], rot = 0): Anneau => Array.from({length: n}, (_, i) => {const q = -((i + 0.5) / n) * PI * 2, k = 1 / Math.cos(PI / n), x = Math.sin(q) * k * a, z = Math.cos(q) * k * b, s = Math.sin(rot), o = Math.cos(rot); return [x * o + z * s + c[0], y, -x * s + z * o + c[1]] as V3;});

// ---------------------------------------------------------------- textures peintes (claires : la couleur vient des sommets)
const rep = (t: THREE.Texture) => {t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;};
export const trace = (g: G2, P: [number, number][]) => {g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath();};
const tons = ["#c9c4d6", "#b9b3cb", "#d6d0de", "#aca6c2", "#c3c4da"];
const appareil = (k: string, rangs: number, n: number, joint: number, gr: number) => rep(toile("poT" + k, 1024, 1024, (g) => {
	const r = alea(gr), H = 1024 / rangs; g.fillStyle = "#ffffff"; g.fillRect(0, 0, 1024, 1024);
	for (let j = 0; j < rangs; j++) {const w = 1024 / n; let xs = Array.from({length: n}, (_, i) => i * w + (j % 2 ? w / 2 : 0) + (r() - 0.5) * w * 0.35); xs = xs.sort((a, b) => a - b); for (let i = 0; i < n; i++) {const x0 = xs[i], x1 = i < n - 1 ? xs[i + 1] : xs[0] + 1024, y = j * H, W = x1 - x0 - joint, h = H - joint, c = tons[Math.floor(r() * 5)], e = joint * 0.9, cl2 = r(); for (const d of [0, -1024]) {const X = x0 + d + joint / 2, Y = y + joint / 2; g.fillStyle = c; trace(g, [[X + e, Y], [X + W - e, Y + e * 0.3], [X + W, Y + e], [X + W - e * 0.3, Y + h - e], [X + W - e, Y + h], [X + e, Y + h - e * 0.3], [X, Y + h - e], [X + e * 0.3, Y + e]]); g.fill(); g.fillStyle = "rgba(255,255,255,0.4)"; g.fillRect(X + e * 1.4, Y + 3, W * (0.25 + 0.5 * cl2), Math.max(3, h * 0.07)); g.fillStyle = "rgba(70,44,96,0.24)"; g.fillRect(X + e, Y + h - Math.max(4, h * 0.1), W - e * 2, Math.max(3, h * 0.09)); if (cl2 > 0.82) {g.strokeStyle = "rgba(70,44,96,0.4)"; g.lineWidth = 3.5; g.beginPath(); g.moveTo(X + W * 0.62, Y + 4); g.lineTo(X + W * 0.55, Y + h * 0.4); g.lineTo(X + W * 0.66, Y + h * 0.62); g.stroke();}}}}
}));
TEX.brique = () => appareil("brique", 10, 5, 9, 7); TEX.pierre = () => appareil("pierre", 6, 3, 10, 23);
/** Un rang de tuiles en écaille, 2 m de large. */
TEX.tuile = () => {const t = rep(toile("poTtuile", 1024, 192, (g) => {const r = alea(31); g.fillStyle = "#6d6484"; g.fillRect(0, 0, 1024, 192); for (let i = 0; i < 8; i++) {const x = i * 128, c = ["#d2cade", "#bfb5d0", "#e0d8e6", "#b2a7c6"][Math.floor(r() * 4)]; g.fillStyle = c; g.beginPath(); g.moveTo(x + 6, 0); g.lineTo(x + 122, 0); g.lineTo(x + 122, 118); g.quadraticCurveTo(x + 116, 176, x + 64, 184); g.quadraticCurveTo(x + 12, 176, x + 6, 118); g.fill(); g.fillStyle = "rgba(255,255,255,0.45)"; g.beginPath(); g.moveTo(x + 20, 110); g.quadraticCurveTo(x + 26, 162, x + 60, 168); g.lineTo(x + 60, 158); g.quadraticCurveTo(x + 36, 150, x + 32, 110); g.fill(); g.fillStyle = "rgba(60,36,84,0.3)"; g.fillRect(x + 6, 0, 116, 26 + r() * 14);}})); return t;};
TEX.bois = () => rep(toile("poTbois", 1024, 512, (g) => {const r = alea(12); g.fillStyle = "#e8dfe0"; g.fillRect(0, 0, 1024, 512); g.lineCap = "round"; for (let i = 0; i < 4; i++) {g.fillStyle = i % 2 ? "rgba(80,40,80,0.13)" : "rgba(255,240,210,0.3)"; g.fillRect(0, i * 128, 1024, 128);} for (let i = 0; i < 26; i++) {const y = r() * 512, x = r() * 1024, l = 160 + r() * 420, a = 4 + r() * 8; g.strokeStyle = `rgba(70,34,66,${0.2 + 0.2 * r()})`; g.lineWidth = 3 + r() * 3; for (const d of [0, -1024]) {g.beginPath(); g.moveTo(x + d, y); g.bezierCurveTo(x + d + l * 0.3, y - a, x + d + l * 0.6, y + a, x + d + l, y); g.stroke();}} for (let i = 0; i < 3; i++) {const x = 150 + r() * 700, y = 64 + i * 128; g.strokeStyle = "rgba(70,34,66,0.4)"; g.lineWidth = 4; for (const k of [1, 1.9]) {g.beginPath(); g.ellipse(x, y, 17 * k, 7 * k, 0, 0, 7); g.stroke();}}}));
/** Enduit avec des plaques de briques mises à nu. */
TEX.crepi = () => rep(toile("poTcrepi", 1024, 1024, (g) => {const r = alea(77); g.fillStyle = "#e6dfe8"; g.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 60; i++) {const x = r() * 1024, y = r() * 1024, l = 40 + r() * 90; g.strokeStyle = r() > 0.5 ? "rgba(255,255,255,0.6)" : "rgba(90,60,120,0.16)"; g.lineWidth = 6; g.lineCap = "round"; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 12, x + l, y + 4); g.stroke();}
	for (const [cx, cy, R] of [[210, 240, 120], [720, 620, 150], [330, 830, 90]]) {g.save(); g.beginPath(); for (let q = 0; q < 14; q++) {const a = (q / 14) * PI * 2, d = R * (0.72 + 0.4 * r()); g.lineTo(cx + Math.cos(a) * d * 1.3, cy + Math.sin(a) * d * 0.8);} g.closePath(); g.fillStyle = "#f7f2f6"; g.fill(); g.lineWidth = 7; g.strokeStyle = "rgba(80,50,108,0.45)"; g.stroke(); g.clip(); for (let j = -6; j < 7; j++) for (let i = -5; i < 6; i++) {g.fillStyle = tons[Math.floor(r() * 5)]; g.fillRect(cx + i * 66 + (j % 2 ? 33 : 0) + 4, cy + j * 30 + 4, 58, 22);} g.restore();}}));
/** Parquet : lames le long de v. */
TEX.plancher = () => rep(toile("poTplan", 1024, 1024, (g) => {const r = alea(15); for (let i = 0; i < 8; i++) {let y = -r() * 500; while (y < 1024) {const h = 300 + r() * 380, c = ["#e4d6d2", "#d2c0bf", "#efe3da", "#c6b2b4"][Math.floor(r() * 4)]; g.fillStyle = c; g.fillRect(i * 128, y, 128, h); g.strokeStyle = "rgba(70,34,60,0.22)"; g.lineWidth = 4; for (let k = 0; k < 4; k++) {const x = i * 128 + 18 + r() * 92; g.beginPath(); g.moveTo(x, y + 20); g.quadraticCurveTo(x + 14 * (r() - 0.5), y + h / 2, x, y + h - 20); g.stroke();} g.fillStyle = "#5c3a52"; g.fillRect(i * 128, y - 4, 128, 8); for (const d of [24, 104]) {g.beginPath(); g.arc(i * 128 + d, y + 24, 5, 0, 7); g.fill();} y += h;} g.fillStyle = "#5c3a52"; g.fillRect(i * 128 - 4, 0, 8, 1024);} g.fillRect(1020, 0, 4, 1024);}));
/** Vitrage à losanges de plomb, lumière du bas vers le haut, silhouette de rideau. */
TEX.vitre = () => toile("poTvitre", 512, 1024, (g) => {const q = g.createLinearGradient(0, 0, 0, 1024); q.addColorStop(0, "#d98a3c"); q.addColorStop(0.5, "#ffc765"); q.addColorStop(1, "#fff0b8"); g.fillStyle = q; g.fillRect(0, 0, 512, 1024); const r = alea(9); for (let j = 0; j < 9; j++) for (let i = 0; i < 5; i++) if (r() > 0.6) {const x = i * 128 + (j % 2 ? 0 : 64) - 64, y = j * 128; g.fillStyle = r() > 0.5 ? "rgba(255,255,230,0.45)" : "rgba(190,100,50,0.3)"; trace(g, [[x, y], [x + 64, y + 128], [x, y + 256], [x - 64, y + 128]]); g.fill();} g.strokeStyle = "#5a2f3e"; g.lineWidth = 13; for (let i = -6; i < 8; i++) {g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128 + 512, 1024); g.stroke(); g.beginPath(); g.moveTo(i * 128 + 512, 0); g.lineTo(i * 128, 1024); g.stroke();} g.lineWidth = 26; g.beginPath(); g.moveTo(256, 0); g.lineTo(256, 1024); g.moveTo(0, 560); g.lineTo(512, 560); g.stroke();});
/** Vitre éteinte : même plomb, reflet froid. */
TEX.noire = () => toile("poTnoire", 512, 1024, (g) => {g.fillStyle = "#6a5b8c"; g.fillRect(0, 0, 512, 1024); g.fillStyle = "rgba(200,205,255,0.45)"; trace(g, [[60, 1024], [330, 0], [430, 0], [160, 1024]]); g.fill(); g.strokeStyle = "#2f2046"; g.lineWidth = 13; for (let i = -6; i < 8; i++) {g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128 + 512, 1024); g.stroke(); g.beginPath(); g.moveTo(i * 128 + 512, 0); g.lineTo(i * 128, 1024); g.stroke();} g.lineWidth = 26; g.beginPath(); g.moveTo(256, 0); g.lineTo(256, 1024); g.moveTo(0, 560); g.lineTo(512, 560); g.stroke();});
/** Rosace de l'Arsenal : lames de verre en couronne, jamais un œil (pas de centre rond : une enclume). */
TEX.rosace = () => toile("poTros", 1536, 1536, (g) => {const c = 768, P = "#23454a"; g.fillStyle = P; g.fillRect(0, 0, 1536, 1536); g.lineJoin = "round"; g.strokeStyle = P;
	const lame = (n: number, a: number, b: number, w: number, C: string[], d = 0) => {for (let i = 0; i < n; i++) {g.save(); g.translate(c, c); g.rotate(((i + d) / n) * PI * 2); g.fillStyle = C[i % C.length]; trace(g, [[-w * 0.5, -a], [-w, -(a + b) * 0.55], [0, -b], [w, -(a + b) * 0.55], [w * 0.5, -a]]); g.fill(); g.lineWidth = 12; g.stroke(); g.fillStyle = "rgba(255,255,255,0.4)"; trace(g, [[0, -a], [0, -b], [w, -(a + b) * 0.55], [w * 0.5, -a]]); g.fill(); g.restore();}};
	lame(24, 540, 750, 74, ["#d8e6c4", "#9fcdb8", "#f3ecc8"]); lame(12, 330, 560, 92, ["#fff6da", "#c5dfc4"], 0.5); lame(12, 190, 345, 52, ["#8cc3b2", "#e9e2b4"]); g.fillStyle = "#fff9e6"; trace(g, [[c - 150, c - 70], [c + 130, c - 70], [c + 130, c - 25], [c + 60, c + 5], [c + 48, c + 50], [c + 100, c + 100], [c - 100, c + 100], [c - 48, c + 50], [c - 60, c + 5], [c - 110, c - 25]]); g.fill();});
export const image = (n: string, w: number, h: number, f: (g: G2) => void) => {TEX["img" + n] = () => toile("poI" + n, w, h, f); return "img" + n;};

// ---------------------------------------------------------------- ciel, lune, air
export const Ciel: React.FC<{tour?: number; etoiles?: number; bas?: number}> = ({tour = 0, etoiles = 0, bas = -8}) => {
	const {a} = useEnv(), A = AMB[a];
	return <><mesh geometry={memo("poGCiel", () => new THREE.SphereGeometry(230, 48, 24, 0, PI * 2, 0, PI * 0.55))} position={[0, bas, 0]} rotation={[0, tour, 0]} renderOrder={-10} frustumCulled={false} userData={HORS} material={memo("poMCiel" + a, () => new THREE.MeshBasicMaterial({side: THREE.BackSide, toneMapped: false, depthWrite: false, map: toile("poCiel" + a, 8192, 2252, (g) => {g.scale(2, 2);
		const q = g.createLinearGradient(0, 0, 0, 1040); A.ciel.forEach(([p, c]) => q.addColorStop(p, c)); g.fillStyle = q; g.fillRect(0, 0, 4096, 2048); const r = alea(14);
		// nuages en copeaux : une longue lame qui s'enroule au bout
		for (let i = 0; i < 40; i++) {const x0 = r() * 4096, y0 = 330 + r() * 450, L = 260 + r() * 520, W = 16 + r() * 34, s = r() > 0.5 ? 1 : -1, C: [number, number, number][] = []; for (let k = 0; k <= 30; k++) {const u = k / 30; C.push([x0 + s * u * L, y0 - 26 * Math.sin(u * 5 + i) - u * 30, W * Math.pow(Math.sin(Math.min(1, u * 1.06) * 1.75), 0.8) * (1 + 0.52 * Math.pow(u, 8))]);} const [ex, ey] = C[30], R = W * 1.9; for (let k = 1; k <= 150; k++) {const u = k / 150, q2 = u * PI * 2.6, d = R * (1 - u * 0.86); C.push([ex + s * Math.sin(q2) * d, ey - R + Math.cos(q2) * d, W * (0.94 - 0.88 * u)]);}
			for (const [c, dy, kw] of [[A.nuages[1], -5, 1], [A.nuages[0], 5, 0.86]] as [string, number, number][]) for (const dx of [0, -4096, 4096]) {g.fillStyle = c; for (const [x, y, w] of C.slice(31)) {g.beginPath(); g.ellipse(x + dx, y + dy, Math.max(1, w * kw), Math.max(0.6, w * kw * 0.62), 0, 0, 7); g.fill();} g.beginPath(); C.slice(0, 31).forEach(([x, y, w], k) => k ? g.lineTo(x + dx, y + dy - w * kw * 0.62) : g.moveTo(x + dx, y + dy)); [...C.slice(0, 31)].reverse().forEach(([x, y, w]) => g.lineTo(x + dx, y + dy + w * kw * 0.62)); g.fill();}}
	})}))} />{etoiles > 0 && <Etoiles n={etoiles} />}</>;
};
const useHauteur = () => {const gl = useThree((s) => s.gl), v = React.useMemo(() => new THREE.Vector2(), []); return () => gl.getDrawingBufferSize(v).y;};
/** Étoiles or pâle, ÉPISODE 6 SEULEMENT : chacune est une arme qu'on a libérée. Une traînée plus dense traverse le ciel. */
export const Etoiles: React.FC<{n: number}> = ({n}) => {
	const h = useHauteur(), m = memo("poMEt", () => new THREE.ShaderMaterial({transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending, uniforms: {hE: {value: 1920}}, vertexShader: "uniform float hE; attribute float al; varying float vA; void main() {vA = al; gl_PointSize = hE * (0.0018 + 0.0135 * pow(al, 9.0)) + 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);}",
		fragmentShader: "varying float vA; void main() {vec2 p = abs(gl_PointCoord - 0.5) * 2.0; float d = length(p), c = vA > 0.86 ? max(1.0 - smoothstep(0.0, 0.34, d), (1.0 - smoothstep(0.0, 1.0, max(p.x, p.y))) * (1.0 - smoothstep(0.02, 0.10, min(p.x, p.y)))) : 1.0 - smoothstep(0.55, 1.0, d); if (c < 0.02) discard; gl_FragColor = vec4(mix(vec3(1.0, 0.80, 0.42), vec3(1.0, 0.95, 0.8), fract(vA * 37.0)) * (0.55 + 0.75 * vA) * c, 1.0);\n#include <colorspace_fragment>\n}"}));
	const g = memo("poGEt" + n, () => {const r = alea(41), P: number[] = [], A: number[] = []; for (let i = 0; i < n; i++) {let v = new THREE.Vector3(r() * 2 - 1, r() * 0.98 + 0.03, r() * 2 - 1); if (i % 2) {const a = r() * PI * 2, e = (r() + r() + r() - 1.5) * 0.26; v = new THREE.Vector3(Math.cos(a), Math.sin(a), e).applyEuler(new THREE.Euler(-0.75, 0.5, 0.35)); if (v.y < 0.03) v.y = 0.03 + r();} v.normalize().multiplyScalar(212); P.push(v.x, v.y, v.z); A.push(r());} const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("al", new THREE.Float32BufferAttribute(A, 1)); return g;});
	useLayoutEffect(() => {m.uniforms.hE.value = h();}); return <points geometry={g} material={m} frustumCulled={false} renderOrder={-9} userData={HORS} />;
};
/** Croissant fin, ébréché comme une vieille lame. Jamais de visage. `p` loin (≈ 180 m), `s` diamètre en mètres, `r` inclinaison. */
export const Lune: React.FC<{p: V3; s: number; r?: number; k?: number}> = ({p, s, r = 0.6, k = 1}) => {
	const {a} = useEnv(), A = AMB[a], q = memo("poQL" + p.join(), () => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(-p[0], -p[1], -p[2]).normalize()));
	const [g, g2] = memo("poGL", () => {const N = 90, D: [number, number][] = [], I: [number, number][] = [], br = [[-1.0, 0.04, 0.05]], cr = [[-0.92, 0.1, 0.06], [0.82, 0.15, 0.085]], dent = (q2: number, L: number[][]) => L.reduce((x, [c, h, w]) => Math.max(x, h * Math.max(0, 1 - Math.abs(q2 - c) / w)), 0);
		for (let i = 0; i <= N; i++) {const q2 = mel(-1.62, 1.62, i / N), R = 0.5 - 0.5 * dent(q2, cr); D.push([Math.cos(q2) * R, Math.sin(q2) * R]);} for (let i = N; i >= 0; i--) {const u = i / N * 2 - 1, y = u * 0.5 * Math.sin(1.62), x = 0.36 * Math.sqrt(Math.max(0, 1 - Math.pow(y / 0.5, 2))) - 0.025; I.push([x + dent(u * 1.62, br), y]);}
		const fin2 = [...D, ...I.slice(1, -1)]; return [new THREE.ShapeGeometry(forme(fin2)), new THREE.PlaneGeometry(1, 1)];});
	return <group position={p} quaternion={q}><group rotation={[0, 0, r]} scale={s}>
		<mesh geometry={g2} scale={3.1} position={[0.3, 0, -0.02]} renderOrder={-8} userData={HORS} material={memo("poMLh" + a, () => new THREE.ShaderMaterial({transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending, vertexShader: "varying vec2 vU; void main() {vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);}", fragmentShader: `varying vec2 vU; void main() {float d = length(vU - 0.5) * 2.0, k = 0.20 * exp(-d * d * 7.0) + 0.05 * (1.0 - smoothstep(0.60, 0.61, d)) + 0.06 * (1.0 - smoothstep(0.40, 0.41, d)); k *= smoothstep(1.0, 0.8, d); gl_FragColor = vec4(${v3(A.lune)} * k, 1.0);\n#include <colorspace_fragment>\n}`}))} />
		<mesh geometry={g} renderOrder={-7} userData={HORS} material={memo("poMLu" + a + k, () => new THREE.MeshBasicMaterial({color: new THREE.Color(A.lune).multiplyScalar(k), side: THREE.DoubleSide, toneMapped: false}))} />
	</group></group>;
};
export const Halos: React.FC<{t?: number; k?: number}> = ({t = 0, k = 1}) => {
	const E = useEnv(), h = useHauteur(), A = AMB[E.a], m = memo("poMH", () => new THREE.ShaderMaterial({transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending, uniforms: {uT: {value: 0}, hE: {value: 1920}, uK: {value: 1}}, vertexShader: "uniform float uT, hE; attribute float taille; attribute vec3 teinte; varying vec3 vC; void main() {vec4 mv = modelViewMatrix * vec4(position, 1.0); mv.xyz *= 1.0 - 0.35 / max(0.5, length(mv.xyz)); float d = max(0.3, -mv.z); vC = teinte * (0.94 + 0.06 * sin(uT * 7.0 + position.x * 3.0)) * mix(1.0, 0.45, smoothstep(20.0, 90.0, d)); gl_PointSize = min(taille * projectionMatrix[1][1] * hE / d, hE * 0.4); gl_Position = projectionMatrix * mv;}",
		fragmentShader: "uniform float uK; varying vec3 vC; void main() {float d = length(gl_PointCoord - 0.5) * 2.0, k = exp(-d * d * 4.5) * smoothstep(1.0, 0.75, d); gl_FragColor = vec4(vC * k * uK, 1.0);\n#include <colorspace_fragment>\n}"}));
	const g = memo("poGH" + E.k, () => {const L = E.toutes.filter((l) => (l.h ?? 1) > 0), g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(L.flatMap((l) => l.p), 3)); g.setAttribute("taille", new THREE.Float32BufferAttribute(L.map((l) => l.h ?? l.r * 0.5), 1)); g.setAttribute("teinte", new THREE.Float32BufferAttribute(L.flatMap((l) => new THREE.Color(l.c ?? A.lampe[0]).multiplyScalar(0.2 * Math.min(1.3, l.k)).toArray()), 3)); return g;});
	useLayoutEffect(() => {m.uniforms.uT.value = t; m.uniforms.hE.value = h(); m.uniforms.uK.value = k;}); return <points geometry={g} material={m} frustumCulled={false} renderOrder={6} userData={HORS} />;
};
/** Cendre claire qui tombe (lamelles tournées) ou braises qui montent. `zone` = centre et demi-dimensions. */
export const Air: React.FC<{t: number; c: V3; d: V3; n?: number; braises?: boolean; taille?: number}> = ({t, c, d, n = 500, braises, taille = 1}) => {
	const {a} = useEnv(), h = useHauteur(), k = `poAir${a}${n}${braises}${c.join()}${taille}`, col = v3(braises ? AMB[a].braise : AMB[a].cendre);
	const m = memo(k, () => new THREE.ShaderMaterial({transparent: true, depthWrite: false, toneMapped: false, uniforms: {uT: {value: 0}, hE: {value: 1920}, C: {value: new THREE.Vector3(...c)}, D: {value: new THREE.Vector3(...d)}}, vertexShader: `uniform float uT, hE; uniform vec3 C, D; attribute float al; varying float vA, vR, vS; void main() {vec3 p = position; float v = ${braises ? "-(0.10 + 0.12 * al)" : "0.05 + 0.05 * al"}; p.y = fract(p.y - uT * v); p.x = fract(p.x + 0.03 * sin(uT * 0.8 + al * 40.0) + uT * 0.012); p = C + (p * 2.0 - 1.0) * D; vec4 mv = viewMatrix * vec4(p, 1.0); float q = -mv.z; vA = smoothstep(0.8, 2.6, q) * (1.0 - 0.7 * smoothstep(20.0, 60.0, q)); vR = al * 40.0 + uT * (al - 0.5) * 3.0; vS = al; gl_PointSize = clamp((${braises ? "0.035 + 0.07 * al * al * al" : "0.045 + 0.075 * al * al"}) * ${f(taille)} * projectionMatrix[1][1] * hE / max(0.1, q) , hE * 0.0014, hE * 0.022); gl_Position = projectionMatrix * mv;}`,
		fragmentShader: braises ? `varying float vA, vR, vS; void main() {float d = length(gl_PointCoord - 0.5) * 2.0, k = (1.0 - smoothstep(0.30, 0.42, d)) + 0.45 * exp(-d * d * 5.0) * smoothstep(1.0, 0.7, d); k *= vA; if (k < 0.02) discard; gl_FragColor = vec4(${col} * (d < 0.36 ? 1.5 : 1.0), min(1.0, k));\n#include <colorspace_fragment>\n}` : `varying float vA, vR, vS; void main() {vec2 p = (gl_PointCoord - 0.5) * 2.0; p = mat2(cos(vR), sin(vR), -sin(vR), cos(vR)) * p; p.y *= 1.7 + 1.8 * fract(vS * 7.0); p.x += 0.35 * p.y * p.y; float d = max(abs(p.x) * 0.9 + abs(p.y) * 0.5, abs(p.y)), a = (1.0 - smoothstep(0.72, 0.86, d)) * vA * 0.72; if (a < 0.02) discard; gl_FragColor = vec4(${col}, a);\n#include <colorspace_fragment>\n}`}));
	const g = memo("poGAir" + n + braises, () => {const r = alea(braises ? 57 : 99), g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(Array.from({length: n * 3}, r), 3)); g.setAttribute("al", new THREE.Float32BufferAttribute(Array.from({length: n}, r), 1)); return g;});
	useLayoutEffect(() => {m.uniforms.uT.value = t + 20; m.uniforms.hE.value = h();}); return <points geometry={g} material={m} frustumCulled={false} renderOrder={7} userData={HORS} />;
};
/** Banc de brume : bourrelets à bord net, fondus vers le bas. `p` = milieu du haut, `l` × `h`. */
export const Banc: React.FC<{p: V3; l: number; h: number; ry?: number; g?: number; c?: string; a?: number}> = ({p, l, h, ry = 0, g = 1, c, a = 1}) => {
	const {a: am} = useEnv(), col = c ?? AMB[am].nappe[0], t = toile("poBanc" + g, 2048, 512, (x) => {const r = alea(60 + g); for (const [al, dy] of [[0.55, 0], [1, 46]] as [number, number][]) {const y = (u: number) => 120 + dy + 40 * Math.sin(u * 6.3 + g) + 20 * Math.sin(u * 17 + g * 2); x.fillStyle = `rgba(255,255,255,${al})`; x.beginPath(); x.moveTo(0, 512); for (let u = 0; u <= 1; u += 0.01) x.lineTo(u * 2048, y(u)); x.lineTo(2048, 512); x.fill(); for (let i = 0; i < 26; i++) {const u = r(), R = 34 + r() * 74; x.beginPath(); x.arc(u * 2048, y(u) + R * 0.5, R, 0, 7); x.fill();}} x.globalCompositeOperation = "destination-in"; const q = x.createLinearGradient(0, 0, 0, 512); q.addColorStop(0, "#fff"); q.addColorStop(0.45, "rgba(255,255,255,0.9)"); q.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = q; x.fillRect(0, 0, 2048, 512); const e = x.createLinearGradient(0, 0, 2048, 0); e.addColorStop(0, "rgba(255,255,255,0)"); e.addColorStop(0.12, "#fff"); e.addColorStop(0.88, "#fff"); e.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = e; x.fillRect(0, 0, 2048, 512);});
	return <mesh position={[p[0], p[1] - h / 2, p[2]]} rotation={[0, ry, 0]} scale={[l, h, 1]} geometry={memo("poGP", () => new THREE.PlaneGeometry(1, 1))} renderOrder={3} userData={HORS} material={memo(`poMB${g}${col}${a}`, () => new THREE.MeshBasicMaterial({map: t, color: col, transparent: true, opacity: a, depthWrite: false, toneMapped: false, side: THREE.DoubleSide}))} />;
};
/** Rayon de lumière : tronc de cône additif de `a` (rayon ra) à `b` (rayon rb). */
export const Rayon: React.FC<{a: V3; b: V3; ra: number; rb: number; c: string; k?: number}> = ({a, b, ra, rb, c, k = 0.2}) => {
	const cle = [...a, ...b, ra, rb].join(), g = memo("poGR" + cle, () => {const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(), g = new THREE.CylinderGeometry(ra, rb, L, 40, 1, true).translate(0, -L / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), d.normalize())); return g.translate(...a);});
	return <mesh geometry={g} renderOrder={5} userData={HORS} material={memo("poMR" + c + k, () => new THREE.ShaderMaterial({transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: "varying vec2 vU; varying vec3 vN, vP; void main() {vU = uv; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalMatrix * normal; vP = mv.xyz; gl_Position = projectionMatrix * mv;}", fragmentShader: `varying vec2 vU; varying vec3 vN, vP; void main() {float f = abs(dot(normalize(vN + 1e-5), normalize(vP))), s = 0.72 + 0.28 * sin(vU.x * 75.0) * sin(vU.x * 31.0 + 1.0), a = smoothstep(0.0, 0.75, f) * smoothstep(0.0, 0.3, vU.y) * (0.35 + 0.65 * vU.y) * s * ${f(k)}; gl_FragColor = vec4(${v3(c)} * a, 1.0);\n#include <colorspace_fragment>\n}`}))} />;
};

// ---------------------------------------------------------------- lumière d'un lieu
export type PropsLumiere = {a: NomAmb; /** centre de l'action */ c: V3; /** demi-largeur de la zone d'ombre */ ombre?: number; /** direction VERS la clé : derrière les personnages */ dir: V3; k?: number; /** position de la lumière douce devant le visage */ face?: V3; kFace?: number; /** position du liseré froid */ dos?: V3; kDos?: number; /** seule lampe d'un intérieur : elle découpe les ombres portées */ spot?: {p: V3; vers: V3; k?: number}};
export const Lumiere: React.FC<PropsLumiere> = ({a, c, ombre = 9, dir, k = 1, face, kFace = 1, dos, kDos = 1, spot}) => {
	const A = AMB[a], r = useRef<THREE.DirectionalLight>(null);
	useLayoutEffect(() => {const l = r.current; if (!l) return; const d = new THREE.Vector3(...dir).normalize(); l.position.set(c[0] + d.x * 50, c[1] + d.y * 50, c[2] + d.z * 50); l.target.position.set(...c); l.target.updateMatrixWorld(); const s = l.shadow.camera; s.left = s.bottom = -ombre; s.right = s.top = ombre; s.near = 1; s.far = 120; s.updateProjectionMatrix();});
	const sp = useRef<THREE.SpotLight>(null); useLayoutEffect(() => {const l = sp.current; if (!l || !spot) return; l.target.position.set(...spot.vers); l.target.updateMatrixWorld();});
	return <>{spot && <spotLight ref={sp} position={spot.p} color={A.lampe[0]} intensity={2.4 * (spot.k ?? 1)} decay={0} distance={0} angle={0.62} penumbra={0.4} castShadow shadow-mapSize={[2048, 2048]} shadow-radius={2.5} shadow-bias={-0.0005} shadow-normalBias={0.03} shadow-camera-near={0.8} shadow-camera-far={26} />}<ambientLight color={A.ambi[0]} intensity={A.ambi[1]} /><hemisphereLight color={A.hemi[0]} groundColor={A.hemi[1]} intensity={A.hemi[2]} />
		<directionalLight ref={r} color={A.cle[0]} intensity={A.cle[1] * k} castShadow={!spot} shadow-mapSize={[4096, 4096]} shadow-radius={2.2} shadow-bias={-0.0006} shadow-normalBias={0.05} />
		<directionalLight color={A.hemi[0]} intensity={0.5} position={[c[0] - 30, c[1] + 26, c[2] + 34]} target-position={c} />{face && <pointLight color={A.face[0]} intensity={17 * A.face[1] * kFace} position={face} distance={8} decay={2} />}{dos && <pointLight color={A.lisere[0]} intensity={16 * A.lisere[1] * kDos} position={dos} distance={6} decay={2} />}</>;
};
/** Nappe de lumière en trapèze, de la rosace (`a`, demi-largeur la) au sol (`b`, lb) : pour un rayon vu presque dans son axe. */
export const NappeLum: React.FC<{a: V3; b: V3; la: number; lb: number; c: string; k?: number}> = ({a, b, la, lb, c, k = 0.3}) => <mesh frustumCulled={false} renderOrder={5} userData={HORS} geometry={memo("poGN" + [...a, ...b, la, lb].join(), () => {const P: number[] = [], U: number[] = [], I: number[] = [], N = 24; for (let i = 0; i <= N; i++) {const u = i / N, l = mel(la, lb, u); for (let j = 0; j <= 8; j++) {const w = j / 4 - 1; P.push(mel(a[0], b[0], u) + w * l, mel(a[1], b[1], u), mel(a[2], b[2], u)); U.push(j / 8, u); if (i < N && j < 8) {const q = i * 9 + j; I.push(q, q + 1, q + 9, q + 1, q + 10, q + 9);}}} const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;})}
	material={memo("poMN" + c + k, () => new THREE.ShaderMaterial({transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: "varying vec2 vU; void main() {vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);}", fragmentShader: `varying vec2 vU; void main() {float x = abs(vU.x - 0.5) * 2.0, s = 0.6 + 0.25 * step(0.2, sin(vU.x * 47.0 + 1.0)) + 0.15 * step(0.5, sin(vU.x * 23.0)); float a = (1.0 - smoothstep(0.72, 1.0, x)) * s * smoothstep(0.0, 0.10, vU.y) * smoothstep(1.0, 0.86, vU.y) * ${f(k)}; gl_FragColor = vec4(${v3(c)} * a, 1.0);\n#include <colorspace_fragment>\n}`}))} />;
