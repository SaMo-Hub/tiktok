// Pluie en volume (kit t4, 22/12/2026, née de « La fille qui arrête la pluie ») : tout est calculé dans les shaders depuis `t` (s), sans
// aucune allocation par image (rendu image par image sûr). Coordonnées du MONDE : ces briques ignorent la matrice de leur parent
// (à poser à la racine de la scène, ou dans un groupe sans transformation). Aucune dépendance à une chaîne.
import React, {useMemo} from "react";
import * as THREE from "three";
import {useFrame, useThree} from "@react-three/fiber";

type V3 = [number, number, number];
const alea = (s: number) => {let a = s >>> 0; return () => {a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296;};};
/** mélange additif qui ne touche pas l'alpha (sinon le flou de profondeur floute toute l'image) */
const ADD = {blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor} as const;
const HASH = `float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }`;

// ================================================================ pluie autour de la caméra
const PLUIE_V = /* glsl */ `
uniform float uT; uniform float uV; uniform float uL; uniform float uW; uniform vec3 uBox; uniform vec2 uVent;
attribute vec4 aB; varying vec2 vUv; varying vec3 vP; varying float vA;
void main(){
	vec3 b = aB.xyz * uBox; float fall = uT * uV * (0.8 + 0.4 * aB.w);
	vec3 c = cameraPosition; vec3 p;
	p.y = mod(b.y - fall - c.y + uBox.y * 0.5, uBox.y) + c.y - uBox.y * 0.5;
	p.x = mod(b.x + uVent.x * fall - c.x + uBox.x * 0.5, uBox.x) + c.x - uBox.x * 0.5;
	p.z = mod(b.z + uVent.y * fall - c.z + uBox.z * 0.5, uBox.z) + c.z - uBox.z * 0.5;
	vec3 dir = normalize(vec3(uVent.x, -1.0, uVent.y));
	vec3 toC = normalize(c - p); vec3 side = cross(dir, toC); float ls = length(side); side = ls > 1e-4 ? side / ls : vec3(1.0, 0.0, 0.0);
	float d = length(c - p);
	float w = uW * (1.0 + d * 0.012);
	vec3 q = p + side * position.x * w + dir * position.y * uL * (0.7 + 0.6 * aB.w);
	vUv = uv; vP = q;
	vA = smoothstep(0.7, 2.6, d) * (1.0 - smoothstep(uBox.x * 0.32, uBox.x * 0.5, d));
	gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.0);
}`;
const PLUIE_F = /* glsl */ `
uniform vec3 uC; uniform float uO; uniform float uSol; uniform vec4 uTa[4]; uniform vec3 uTb[4]; uniform vec3 uX0; uniform vec3 uX1;
varying vec2 vUv; varying vec3 vP; varying float vA;
void main(){
	if (vP.y < uSol) discard;
	if (all(greaterThan(vP, uX0)) && all(lessThan(vP, uX1))) discard;
	float k = 1.0;
	for (int i = 0; i < 4; i++){ vec4 ta = uTa[i]; if (ta.w > 0.0){ vec3 ab = uTb[i] - ta.xyz; float h = clamp(dot(vP - ta.xyz, ab) / max(dot(ab, ab), 1e-4), 0.0, 1.0); float dd = length(vP - ta.xyz - ab * h); k *= smoothstep(ta.w * 0.85, ta.w * 1.08, dd); } }
	float a = (1.0 - abs(vUv.x - 0.5) * 2.0) * smoothstep(0.0, 0.85, vUv.y) * vA * k;
	a = clamp(a, 0.0, 1.0);
	gl_FragColor = vec4(uC * uO * a, 1.0);
}`;
/** @brique effets — pluie autour de la caméra (traits fins en biais, instanciés, animés dans le vertex shader : aucune allocation par image) ; coordonnées MONDE (à poser hors de tout groupe déplacé) ; `n` traits dans une boîte `boite` [x, y, z] qui suit la caméra, `vitesse`, `vent` [x, z] = pente, `long`, `large`, `c`, `o` ; `sol` = rien sous ce y ; `trous` [x, z, rayon][] = colonnes verticales sans pluie, `colonnes` {a, b, r}[] = colonnes obliques (segment a → b, rayon r) sans pluie (≤ 4 en tout : rayon de soleil) ; `dedans` [x0, y0, z0, x1, y1, z1] = boîte sans pluie (intérieur d'une pièce) */
export const PluieCamera: React.FC<{t: number; n?: number; boite?: V3; vitesse?: number; vent?: [number, number]; long?: number; large?: number; c?: string; o?: number; sol?: number; trous?: [number, number, number][]; colonnes?: {a: V3; b: V3; r: number}[]; dedans?: [number, number, number, number, number, number]; seed?: number}> = ({
	t, n = 2600, boite = [40, 30, 40], vitesse = 34, vent = [0.12, 0.04], long = 1.4, large = 0.035, c = "#c8d4ea", o = 0.55, sol = -1e5, trous = [], colonnes = [], dedans, seed = 3,
}) => {
	const geo = useMemo(() => {
		const q = new THREE.PlaneGeometry(1, 1), g = new THREE.InstancedBufferGeometry();
		g.index = q.index; g.setAttribute("position", q.getAttribute("position")); g.setAttribute("uv", q.getAttribute("uv"));
		const r = alea(seed), a = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) a[i] = r();
		g.setAttribute("aB", new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n; return g;
	}, [n, seed]);
	const mat = useMemo(() => new THREE.ShaderMaterial({vertexShader: PLUIE_V, fragmentShader: PLUIE_F, transparent: true, depthWrite: false, toneMapped: false, fog: false, side: THREE.DoubleSide, ...ADD,
		uniforms: {uT: {value: 0}, uV: {value: 0}, uL: {value: 1}, uW: {value: 0.03}, uBox: {value: new THREE.Vector3()}, uVent: {value: new THREE.Vector2()}, uC: {value: new THREE.Color()}, uO: {value: 0.5}, uSol: {value: 0},
			uTa: {value: [0, 1, 2, 3].map(() => new THREE.Vector4())}, uTb: {value: [0, 1, 2, 3].map(() => new THREE.Vector3())}, uX0: {value: new THREE.Vector3()}, uX1: {value: new THREE.Vector3()}}}), []);
	const u = mat.uniforms;
	u.uT.value = t; u.uV.value = vitesse; u.uL.value = long; u.uW.value = large; u.uBox.value.set(...boite); u.uVent.value.set(vent[0], vent[1]); u.uC.value.set(c); u.uO.value = o; u.uSol.value = sol;
	for (let i = 0; i < 4; i++) {
		const tr = trous[i], co = colonnes[i - trous.length], A = (u.uTa.value as THREE.Vector4[])[i], B = (u.uTb.value as THREE.Vector3[])[i];
		if (tr) {A.set(tr[0], -1e4, tr[1], tr[2]); B.set(tr[0], 1e4, tr[1]);} else if (co) {A.set(co.a[0], co.a[1], co.a[2], co.r); B.set(...co.b);} else A.set(0, 0, 0, 0);
	}
	if (dedans) {u.uX0.value.set(dedans[0], dedans[1], dedans[2]); u.uX1.value.set(dedans[3], dedans[4], dedans[5]);} else {u.uX0.value.set(1e9, 1e9, 1e9); u.uX1.value.set(1e9, 1e9, 1e9);}
	return <mesh geometry={geo} material={mat} frustumCulled={false} renderOrder={5} />;
};

// ================================================================ rideaux de pluie au loin
const RID_V = /* glsl */ `varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const RID_F = /* glsl */ `uniform float uT; uniform vec3 uC; uniform float uO; uniform float uN; uniform float uSol; varying vec2 vUv; varying vec3 vW;
${HASH}
float couche(vec2 uv, float n, float sp, float s){
	float col = floor(uv.x * n); float h = h1(vec2(col, s)); float x = fract(uv.x * n) - 0.5;
	float y = fract(uv.y * (3.0 + 4.0 * h) + uT * sp * (0.7 + 0.6 * h) + h * 13.0);
	return smoothstep(0.32, 0.0, abs(x)) * smoothstep(0.0, 0.25, y) * smoothstep(1.0, 0.55, y) * step(0.35, h);
}
void main(){
	if (vW.y < uSol) discard;
	float a = couche(vUv, uN, 1.1, 1.7) + 0.7 * couche(vUv + vec2(0.37, 0.0), uN * 1.7, 1.5, 5.3) + 0.5 * couche(vUv + vec2(0.11, 0.0), uN * 2.9, 1.9, 9.1);
	float raf = 0.55 + 0.45 * sin(vUv.x * 18.0 - uT * 0.9 + sin(vUv.x * 7.0 + uT * 0.4) * 2.0);
	float voile = 0.35 * raf;
	a = clamp((a * 0.5 + voile) * raf * smoothstep(0.0, 0.12, vUv.y) * smoothstep(1.0, 0.8, vUv.y), 0.0, 1.0);
	gl_FragColor = vec4(uC * uO * a, 1.0);
}`;
/** @brique effets — rideaux de pluie au loin : anneau ouvert (rayon `rayon`, hauteur `haut`) qui suit la caméra en x/z, stries qui tombent sur 3 couches et rafales qui balaient (voile gris clair additif) ; `c`, `o`, `t` (s), `bas` = y du bas de l'anneau, `sol` = rien sous ce y */
export const RideauxPluie: React.FC<{t: number; rayon?: number; haut?: number; bas?: number; c?: string; o?: number; n?: number; sol?: number}> = ({t, rayon = 70, haut = 90, bas = -20, c = "#b8c4d8", o = 0.35, n = 260, sol = -1e5}) => {
	const {camera} = useThree();
	const geo = useMemo(() => new THREE.CylinderGeometry(1, 1, 1, 48, 1, true), []);
	const mat = useMemo(() => new THREE.ShaderMaterial({vertexShader: RID_V, fragmentShader: RID_F, transparent: true, depthWrite: false, toneMapped: false, fog: false, side: THREE.DoubleSide, ...ADD,
		uniforms: {uT: {value: 0}, uC: {value: new THREE.Color()}, uO: {value: 0}, uN: {value: 100}, uSol: {value: 0}}}), []);
	const mesh = useMemo(() => {const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = 4; return m;}, [geo, mat]);
	mat.uniforms.uT.value = t; mat.uniforms.uC.value.set(c); mat.uniforms.uO.value = o; mat.uniforms.uN.value = n; mat.uniforms.uSol.value = sol;
	const poser = () => {mesh.position.set(camera.position.x, bas + haut / 2, camera.position.z); mesh.scale.set(rayon, haut, rayon); mesh.updateMatrixWorld();};
	poser(); useFrame(poser);
	return <primitive object={mesh} />;
};

// ================================================================ gouttes sur l'objectif
const OBJ_V = /* glsl */ `uniform float uT; uniform float uAsp; uniform float uS; attribute vec4 aG; varying vec2 vUv; varying float vV;
void main(){
	float per = 2.2 + 2.6 * aG.w; float c = (uT + aG.z * per) / per; float k = fract(c); float tour = floor(c);
	float hx = fract(sin((aG.x + tour * 1.37) * 91.7) * 4375.5), hy = fract(sin((aG.y + tour * 2.11) * 57.3) * 2734.1);
	vec2 ctr = vec2(hx * 2.0 - 1.0, hy * 2.0 - 1.0);
	ctr.y -= smoothstep(0.45, 1.0, k) * 0.22 * aG.w;
	float s = uS * (0.5 + aG.w) * (0.6 + 0.4 * smoothstep(0.0, 0.08, k));
	vV = smoothstep(0.0, 0.05, k) * (1.0 - smoothstep(0.7, 1.0, k));
	vUv = uv;
	gl_Position = vec4(ctr + position.xy * vec2(s / uAsp, s * 1.15), 0.0, 1.0);
}`;
const OBJ_F = /* glsl */ `uniform float uO; uniform vec3 uC; varying vec2 vUv; varying float vV;
void main(){
	// goutte posée sur l'objectif, hors mise au point : tache floue sans contour net ni reflet ponctuel,
	// un peu plus claire en bas (la lumière passe à travers), un léger croissant sombre en haut
	vec2 p = vUv * 2.0 - 1.0; p.x *= 1.0 + 0.25 * p.y; float d = length(p); if (d > 1.0) discard;
	float corps = smoothstep(1.0, 0.15, d);
	float croissant = smoothstep(0.25, 0.85, p.y) * smoothstep(1.0, 0.55, d);
	vec3 col = uC * (0.85 + 0.35 * clamp(-p.y, 0.0, 1.0)) * (1.0 - 0.3 * croissant);
	float a = clamp(corps * 0.22 * vV * uO, 0.0, 1.0);
	gl_FragColor = vec4(clamp(col, 0.0, 1.5), a);
}`;
/** @brique effets — gouttes de pluie qui frappent l'objectif (gros plan sous l'averse) : quads en espace écran, chacune apparaît, glisse un peu vers le bas puis s'efface et renaît ailleurs (bord sombre, reflet blanc, ventre clair) ; `n`, `taille` (fraction de l'écran, 0,05), `o`, `c` teinte, `t` (s), `aspect` largeur/hauteur de l'image (9:16 = 0,5625) */
export const GouttesObjectif: React.FC<{t: number; n?: number; taille?: number; o?: number; c?: string; aspect?: number; seed?: number}> = ({t, n = 14, taille = 0.05, o = 0.8, c = "#dfe8f4", aspect = 1080 / 1920, seed = 9}) => {
	// (22/12/2026) gouttes floues et rares : plus de bulles cerclées
	const geo = useMemo(() => {
		const q = new THREE.PlaneGeometry(2, 2), g = new THREE.InstancedBufferGeometry();
		g.index = q.index; g.setAttribute("position", q.getAttribute("position")); g.setAttribute("uv", q.getAttribute("uv"));
		const r = alea(seed), a = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) a[i] = r();
		g.setAttribute("aG", new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n; return g;
	}, [n, seed]);
	const mat = useMemo(() => new THREE.ShaderMaterial({vertexShader: OBJ_V, fragmentShader: OBJ_F, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false,
		uniforms: {uT: {value: 0}, uAsp: {value: 1}, uS: {value: 0.05}, uO: {value: 1}, uC: {value: new THREE.Color()}}}), []);
	const u = mat.uniforms; u.uT.value = t; u.uAsp.value = aspect; u.uS.value = taille; u.uO.value = o; u.uC.value.set(c);
	return <mesh geometry={geo} material={mat} frustumCulled={false} renderOrder={50} />;
};

// ================================================================ gouttes sur une vitre
const VITRE_V = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const VITRE_F = /* glsl */ `uniform float uT; uniform vec2 uS; uniform float uD; uniform float uO; uniform vec3 uC; uniform float uBiais; uniform float uVit; varying vec2 vUv;
${HASH}
void main(){
	vec2 p = vUv * uS; p.x += p.y * uBiais;
	float a = 0.0, l = 0.0;
	// petites gouttes posées, en larme (pointe en haut), plus claires en bas comme une lentille, sans anneau
	{vec2 g = p / 0.24; vec2 id = floor(g); vec2 f = fract(g) - 0.5; float h = h1(id);
	if (h > 1.0 - uD * 0.55){
		vec2 c = (vec2(h1(id + 3.1), h1(id + 7.7)) - 0.5) * 0.6; float r = 0.07 + 0.11 * h1(id + 1.9);
		vec2 q = (f - c) / r; q.x *= 1.0 + 0.9 * clamp(q.y, 0.0, 1.0); q.y *= 0.8;
		float m = smoothstep(1.0, 0.75, length(q));
		a = max(a, m * 0.55); l += m * (0.25 - 0.55 * q.y) + m * smoothstep(0.22, 0.0, length(q - vec2(-0.25, -0.35))) * 0.5;
	}}
	// gouttes qui glissent : tête en larme et filet vertical humide qui reste derrière
	float cw = 0.55; float col = floor(p.x / cw); float hc = h1(vec2(col, 4.2));
	if (hc < uD * 0.6){
		float sp = (0.35 + 1.1 * h1(vec2(col, 9.1))) * uVit;
		float y = uS.y * (1.15 - fract(uT * sp / uS.y + hc * 7.0) * 1.3);
		float x = (col + 0.5) * cw + 0.04 * sin(p.y * 2.3 + hc * 10.0);
		vec2 q = vec2((p.x - x) / 0.045, (p.y - y) / 0.07); q.x *= 1.0 + 0.8 * clamp(q.y, 0.0, 1.0);
		float m = smoothstep(1.0, 0.7, length(q));
		a = max(a, m * 0.75); l += m * (0.3 - 0.5 * q.y);
		float filet = smoothstep(0.016, 0.004, abs(p.x - x)) * step(y, p.y) * smoothstep(y + 2.2, y + 0.05, p.y);
		a = max(a, filet * 0.32); l += filet * 0.15;
	}
	vec3 couleur = uC * (0.75 + clamp(l, -0.4, 1.0) * 0.6);
	gl_FragColor = vec4(clamp(couleur, 0.0, 1.6), clamp(a * uO, 0.0, 1.0));
}`;
/** @brique effets — gouttes qui coulent sur une vitre : plan `w` × `h` (face +z), gouttes posées de deux tailles et gouttes qui glissent en zigzag avec leur traînée perlée ; `t` (s), `densite` 0…1, `vitesse`, `biais` (pente, gouttes poussées par le vent : train), `c` teinte (couleur de ce qui est derrière), `o` ; à poser 0,03 devant la vitre */
export const GouttesVitre: React.FC<{w: number; h: number; t: number; densite?: number; vitesse?: number; biais?: number; c?: string; o?: number}> = ({w, h, t, densite = 0.55, vitesse = 1, biais = 0, c = "#cfd8e6", o = 0.9}) => {
	const geo = useMemo(() => new THREE.PlaneGeometry(w, h), [w, h]);
	const mat = useMemo(() => new THREE.ShaderMaterial({vertexShader: VITRE_V, fragmentShader: VITRE_F, transparent: true, depthWrite: false, toneMapped: false, fog: false,
		uniforms: {uT: {value: 0}, uS: {value: new THREE.Vector2()}, uD: {value: 0.5}, uO: {value: 1}, uC: {value: new THREE.Color()}, uBiais: {value: 0}, uVit: {value: 1}}}), []);
	const u = mat.uniforms; u.uT.value = t; u.uS.value.set(w, h); u.uD.value = densite; u.uO.value = o; u.uC.value.set(c); u.uBiais.value = biais; u.uVit.value = vitesse;
	return <mesh geometry={geo} material={mat} renderOrder={7} />;
};
