// Effets de « La fille qui arrête la pluie » (v16, ville-absurde, 22/12/2026) : averse en profondeur, plafond de nuages d'orage avec trou
// de ciel bleu, colonne de soleil qui coupe la pluie, flaque qui montre un autre ciel (ou une prairie où se tient Sora), gouttes sur vitre.
// Coordonnées du MONDE pour la pluie (briques `Pluie` de la bibliothèque) ; aucune géométrie, matière ni texture créée dans un rendu.
import React, {useMemo} from "react";
import * as THREE from "three";
import {createPortal, useFrame, useThree} from "@react-three/fiber";
import type {V3} from "./Decor4";
import {ADDITIF} from "./Archi4";
import {Eclabousses5} from "./Pluie5";
import {GouttesObjectif, GouttesVitre, PluieCamera, RideauxPluie} from "../../../../bibliotheque/three/effets/Pluie";
import {Herbe} from "../../../../bibliotheque/three/objets/ObjetsLac";

export {GouttesVitre, GouttesObjectif};
const NOISE = /* glsl */ `
float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
	return mix(mix(h1(i), h1(i + vec2(1.0, 0.0)), f.x), mix(h1(i + vec2(0.0, 1.0)), h1(i + vec2(1.0, 1.0)), f.x), f.y); }
float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ s += a * vn(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; } return s; }`;

// ================================================================ averse
/** Averse en profondeur : traits proches fins, traits moyens, rideaux au loin qui balaient, éclaboussures au sol, gouttes sur l'objectif.
 * `force` 0…1,5 ; `vent` [x, z] ; `sol` = y du sol (rien dessous) ; `colonnes` = colonnes de soleil sans pluie (monde) ; `dedans` = boîte
 * sans pluie (intérieur) ; `eclabousses` = {centre (monde), etendue [x, z]} ; `objectif` 0…1 = gouttes sur la caméra (gros plans) ;
 * `rideaux` false = sans rideaux lointains (intérieur). */
export const PluieForte: React.FC<{t: number; force?: number; vent?: [number, number]; sol?: number; colonnes?: {a: V3; b: V3; r: number}[]; dedans?: [number, number, number, number, number, number];
	eclabousses?: {centre: V3; etendue: [number, number]; n?: number}; objectif?: number; rideaux?: boolean; c?: string}> = ({t, force = 1, vent = [0.16, 0.06], sol = -1e5, colonnes = [], dedans, eclabousses, objectif = 0, rideaux = true, c = "#d4ddee"}) => <>
	<PluieCamera t={t} n={Math.round(1300 * force)} boite={[14, 14, 14]} vitesse={30} vent={vent} long={0.9} large={0.018} c={c} o={0.55} sol={sol} colonnes={colonnes} dedans={dedans} seed={5} />
	<PluieCamera t={t} n={Math.round(4200 * force)} boite={[70, 46, 70]} vitesse={36} vent={vent} long={2.2} large={0.05} c={c} o={0.42} sol={sol} colonnes={colonnes} dedans={dedans} seed={11} />
	{rideaux && <RideauxPluie t={t} rayon={62} haut={140} bas={sol > -1e4 ? sol : -40} c="#c4cee0" o={0.22 * force} sol={sol} />}
	{eclabousses && <Eclabousses5 centre={eclabousses.centre} etendue={eclabousses.etendue} n={eclabousses.n ?? 220} t={t} sol={0.04} taille={0.42} c="#c0cce4" />}
	{objectif > 0 && <GouttesObjectif t={t} n={Math.max(2, Math.round(5 * objectif))} taille={0.11} o={0.9 * Math.min(1, objectif)} />}
</>;

// ================================================================ ciel d'orage : dôme + plafond de nuages (trou de ciel bleu)
const CIEL_V = /* glsl */ `varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const CIEL_F = /* glsl */ `uniform vec3 uHor; uniform vec3 uZen; uniform vec3 uBas; varying vec3 vD;
void main(){ vec3 d = normalize(vD); vec3 c = d.y > 0.0 ? mix(uHor, uZen, smoothstep(0.0, 0.6, d.y)) : mix(uHor, uBas, smoothstep(0.0, 0.3, -d.y)); gl_FragColor = vec4(c, 1.0); }`;
/** Dôme de ciel (dégradé horizon → zénith → sous l'horizon) qui suit la caméra. */
export const CielDome: React.FC<{hor: string; zen: string; bas?: string}> = ({hor, zen, bas}) => {
	const {camera} = useThree();
	const m = useMemo(() => new THREE.ShaderMaterial({vertexShader: CIEL_V, fragmentShader: CIEL_F, side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
		uniforms: {uHor: {value: new THREE.Color()}, uZen: {value: new THREE.Color()}, uBas: {value: new THREE.Color()}}}), []);
	const mesh = useMemo(() => {const o = new THREE.Mesh(new THREE.SphereGeometry(8000, 32, 16), m); o.renderOrder = -100; o.frustumCulled = false; return o;}, [m]);
	m.uniforms.uHor.value.set(hor); m.uniforms.uZen.value.set(zen); m.uniforms.uBas.value.set(bas ?? hor);
	const poser = () => {mesh.position.copy(camera.position); mesh.updateMatrixWorld();};
	poser(); useFrame(poser);
	return <primitive object={mesh} />;
};

const PLAF_V = /* glsl */ `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const PLAF_F = /* glsl */ `uniform float uT; uniform vec3 uSombre; uniform vec3 uClair; uniform vec3 uHor; uniform vec4 uTrou; uniform float uLis; uniform float uEcl; varying vec3 vW;
${NOISE}
void main(){
	vec2 p = vW.xz * 0.011 + vec2(uT * 0.012, uT * 0.006);
	float n = fbm(p), n2 = fbm(p * 2.6 + 4.0 + uT * 0.01);
	vec3 c = mix(uSombre, uClair, clamp(smoothstep(0.32, 0.78, n) * 0.75 + (n2 - 0.5) * 0.5, 0.0, 1.0));
	// éclair lointain (uEcl 0…1)
	c += vec3(0.55, 0.6, 0.75) * uEcl * smoothstep(0.4, 0.8, n);
	// trou de ciel bleu
	if (uTrou.z > 0.0 && uTrou.w > 0.001){
		vec2 q = vW.xz - uTrou.xy; float d = length(q); float r = uTrou.z * uTrou.w;
		float bord = fbm(normalize(q + 1e-4) * 2.5 + vec2(uT * 0.05, 0.0) + n * 0.6);
		float rr = r * (0.82 + 0.4 * bord);
		float dedans = 1.0 - smoothstep(rr * 0.9, rr * 1.02, d);
		float lis = smoothstep(rr * 0.75, rr * 1.0, d) * (1.0 - smoothstep(rr * 1.0, rr * 1.55, d));
		float m = fbm(q * 0.06 + 2.0 + uT * 0.01);
		vec3 bleu = mix(vec3(0.32, 0.6, 0.98), vec3(0.62, 0.82, 1.0), smoothstep(0.0, 1.0, d / max(rr, 1e-3)));
		bleu = mix(bleu, vec3(1.0), smoothstep(0.55, 0.8, m) * 0.85 * smoothstep(0.25, 0.8, d / max(rr, 1e-3)));
		bleu += vec3(1.0, 0.96, 0.86) * smoothstep(0.45, 0.0, d / max(rr, 1e-3)) * 0.9;
		c = mix(c, bleu, dedans);
		c += vec3(1.0, 0.94, 0.82) * lis * uLis * uTrou.w;
	}
	float dist = length(vW.xz - cameraPosition.xz);
	c = mix(c, uHor, smoothstep(250.0, 1500.0, dist));
	gl_FragColor = vec4(clamp(c, 0.0, 2.0), 1.0);
}`;
/** Plafond de nuages d'orage (plan horizontal à `y`, suit la caméra, fbm qui dérive) ; `trou` = {x, z (monde), r, k 0…1} : trou rond de
 * ciel bleu à bord irrégulier, intérieur bleu à nuages blancs et cœur blanc chaud, bord éclairé (`lis`) ; `eclair` 0…1 = lueur d'éclair. */
export const PlafondNuages: React.FC<{y: number; t: number; sombre?: string; clair?: string; hor?: string; trou?: {x: number; z: number; r: number; k: number}; lis?: number; eclair?: number}> = ({
	y, t, sombre = "#2a3040", clair = "#6a7488", hor = "#8a94a6", trou, lis = 1.4, eclair = 0,
}) => {
	const {camera} = useThree();
	const m = useMemo(() => new THREE.ShaderMaterial({vertexShader: PLAF_V, fragmentShader: PLAF_F, side: THREE.DoubleSide, fog: false, toneMapped: false, depthWrite: true,
		uniforms: {uT: {value: 0}, uSombre: {value: new THREE.Color()}, uClair: {value: new THREE.Color()}, uHor: {value: new THREE.Color()}, uTrou: {value: new THREE.Vector4()}, uLis: {value: 1}, uEcl: {value: 0}}}), []);
	const mesh = useMemo(() => {const o = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000).rotateX(Math.PI / 2), m); o.frustumCulled = false; o.renderOrder = -50; return o;}, [m]);
	const u = m.uniforms; u.uT.value = t; u.uSombre.value.set(sombre); u.uClair.value.set(clair); u.uHor.value.set(hor); u.uLis.value = lis; u.uEcl.value = eclair;
	u.uTrou.value.set(trou?.x ?? 0, trou?.z ?? 0, trou ? trou.r : 0, trou ? Math.max(0, Math.min(1, trou.k)) : 0);
	const poser = () => {mesh.position.set(camera.position.x, y, camera.position.z); mesh.updateMatrixWorld();};
	poser(); useFrame(poser);
	return <primitive object={mesh} />;
};
/** Trou de ciel seul (sans décor) : un `PlafondNuages` à `y` avec son trou centré en `p` [x, z], rayon `r`, ouverture `k` 0…1. */
export const TrouCiel: React.FC<{p: [number, number]; y: number; r?: number; k: number; t: number}> = ({p, y, r = 22, k, t}) => <PlafondNuages y={y} t={t} trou={{x: p[0], z: p[1], r, k}} />;

// ================================================================ rayon de soleil
const COL_V = /* glsl */ `varying vec3 vN; varying vec3 vV; varying float vH; varying vec2 vUv; varying float vD;
void main(){ vH = uv.y; vUv = uv; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vD = -mv.z; gl_Position = projectionMatrix * mv; }`;
const COL_F = /* glsl */ `uniform vec3 uC; uniform float uO; uniform float uT; varying vec3 vN; varying vec3 vV; varying float vH; varying vec2 vUv; varying float vD;
${NOISE}
void main(){
	float b = pow(abs(dot(normalize(vN), normalize(vV))), 1.6);
	float stries = 0.65 + 0.35 * vn(vec2(vUv.x * 40.0, vH * 2.0 - uT * 0.15));
	float l = smoothstep(0.0, 0.18, vH) * smoothstep(1.0, 0.82, vH) * (0.55 + 0.45 * vH);
	float a = clamp(b * stries * l * smoothstep(1.0, 6.0, vD) * uO, 0.0, 1.0);
	gl_FragColor = vec4(uC * a, 1.0);
}`;
const GRAIN_V = /* glsl */ `uniform float uT; uniform vec3 uA; uniform vec3 uB; uniform float uR; uniform float uS; attribute vec4 aG; varying float vA;
void main(){
	float h = fract(aG.y + uT * 0.02 * (0.5 + aG.w)); vec3 ax = uB - uA;
	float ang = aG.x * 6.2832 + uT * 0.2 * (aG.w - 0.5); float rr = uR * sqrt(aG.z) * 0.9;
	vec3 up = abs(normalize(ax).y) > 0.9 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
	vec3 e1 = normalize(cross(ax, up)), e2 = normalize(cross(ax, e1));
	vec3 p = uA + ax * h + (e1 * cos(ang) + e2 * sin(ang)) * rr + vec3(sin(uT * 0.7 + aG.x * 20.0), 0.0, cos(uT * 0.6 + aG.y * 17.0)) * 0.15;
	vec4 mv = modelViewMatrix * vec4(p, 1.0); vA = smoothstep(0.0, 0.1, h) * smoothstep(1.0, 0.85, h) * (0.4 + 0.6 * fract(aG.w * 7.0 + uT * 0.5)) * smoothstep(0.8, 3.0, -mv.z);
	gl_PointSize = uS * (0.6 + aG.w) / max(-mv.z, 0.5); gl_Position = projectionMatrix * mv;
}`;
const GRAIN_F = /* glsl */ `uniform vec3 uC; varying float vA; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; if (d > 1.0) discard; gl_FragColor = vec4(uC * smoothstep(1.0, 0.0, d) * vA, 1.0); }`;
const TACHE_F = /* glsl */ `uniform vec3 uC; uniform float uO; varying vec2 vUv; void main(){ float d = length(vUv - 0.5) * 2.0; gl_FragColor = vec4(uC * uO * smoothstep(1.0, 0.55, d), 1.0); }`;
const TACHE_V = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
/** Rayon de soleil : colonne de lumière visible de `de` (trou des nuages) à `vers` (sol), rayon `r`, stries qui glissent, poussière dorée
 * en suspension, tache claire au sol, et une VRAIE lumière blanc chaud (projecteur `i`, sans décroissance) qui éclaire ce qu'elle touche.
 * La pluie s'arrête dedans si l'on passe `colonneRayon(de, vers, r)` à `PluieForte colonnes`. `o` = densité de la colonne visible,
 * `k` 0…1 = ouverture (rayon et lumière). Repère du parent = monde conseillé (de/vers en coordonnées monde). */
export const RayonSoleil: React.FC<{de: V3; vers: V3; r?: number; t: number; k?: number; i?: number; o?: number; c?: string; grains?: number; ombre?: boolean; tache?: number}> = ({
	de, vers, r = 2.6, t, k = 1, i = 5, o = 0.5, c = "#fff1d6", grains = 260, ombre = true, tache = 0.35,
}) => {
	const kk = Math.max(0, Math.min(1, k)), R = r * (0.15 + 0.85 * kk);
	const a = new THREE.Vector3(...de), b = new THREE.Vector3(...vers), d = b.clone().sub(a), h = d.length();
	const geoC = useMemo(() => new THREE.CylinderGeometry(1.08, 1, 1, 40, 1, true), []);
	const matC = useMemo(() => new THREE.ShaderMaterial({vertexShader: COL_V, fragmentShader: COL_F, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false, ...ADDITIF,
		uniforms: {uC: {value: new THREE.Color()}, uO: {value: 0}, uT: {value: 0}}}), []);
	matC.uniforms.uC.value.set(c); matC.uniforms.uO.value = o * kk; matC.uniforms.uT.value = t;
	const geoG = useMemo(() => {const g = new THREE.BufferGeometry(), n = 400, r0 = (s: number) => {let x = s; return () => {x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296;};}, rr = r0(17), arr = new Float32Array(n * 4);
		for (let q = 0; q < n * 4; q++) arr[q] = rr(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute("aG", new THREE.BufferAttribute(arr, 4)); return g;}, []);
	const matG = useMemo(() => new THREE.ShaderMaterial({vertexShader: GRAIN_V, fragmentShader: GRAIN_F, transparent: true, depthWrite: false, toneMapped: false, fog: false, ...ADDITIF,
		uniforms: {uT: {value: 0}, uA: {value: new THREE.Vector3()}, uB: {value: new THREE.Vector3()}, uR: {value: 1}, uS: {value: 30}, uC: {value: new THREE.Color("#ffd890")}}}), []);
	const ug = matG.uniforms; ug.uT.value = t; ug.uA.value.copy(a); ug.uB.value.copy(b); ug.uR.value = R; ug.uS.value = 34; (ug.uC.value as THREE.Color).set("#ffd88a").multiplyScalar(1.4 * kk);
	geoG.setDrawRange(0, Math.min(400, grains));
	const geoT = useMemo(() => new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), []);
	const matT = useMemo(() => new THREE.ShaderMaterial({vertexShader: TACHE_V, fragmentShader: TACHE_F, transparent: true, depthWrite: false, toneMapped: false, fog: false, ...ADDITIF, polygonOffset: true, polygonOffsetFactor: -2,
		uniforms: {uC: {value: new THREE.Color()}, uO: {value: 0}}}), []);
	matT.uniforms.uC.value.set(c); matT.uniforms.uO.value = tache * kk;
	const L = useMemo(() => {const l = new THREE.SpotLight(); l.decay = 0; l.penumbra = 0.35; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -0.0006; l.shadow.normalBias = 0.04; return l;}, []);
	L.color.set(c); L.intensity = i * kk; L.distance = h * 1.6; L.angle = Math.atan((R * 1.25) / h); L.position.copy(a); L.target.position.copy(b); L.target.updateMatrixWorld(); L.castShadow = ombre;
	if (ombre) {L.shadow.camera.near = h * 0.5; L.shadow.camera.far = h * 1.6;}
	const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), d.clone().normalize());
	const etire = 1 / Math.max(0.3, Math.abs(d.clone().normalize().y));
	return <>
		<mesh geometry={geoC} material={matC} position={a.clone().addScaledVector(d, 0.5).toArray()} quaternion={q} scale={[R, h, R]} renderOrder={8} frustumCulled={false} />
		<points geometry={geoG} material={matG} frustumCulled={false} renderOrder={9} />
		<mesh geometry={geoT} material={matT} position={[vers[0], vers[1] + 0.03, vers[2]]} scale={[R * 2.4 * (d.x !== 0 || d.z !== 0 ? etire : 1), 1, R * 2.4]} rotation={[0, Math.atan2(d.x, d.z) + Math.PI / 2, 0]} renderOrder={6} />
		<primitive object={L} /><primitive object={L.target} />
	</>;
};
/** colonne sans pluie qui correspond à un `RayonSoleil` (à passer à `PluieForte colonnes`) */
export const colonneRayon = (de: V3, vers: V3, r: number) => ({a: de, b: [vers[0], vers[1] - 5, vers[2]] as V3, r: r * 1.15});

// ================================================================ flaque qui montre un autre ciel
const FLQ_V = /* glsl */ `attribute float aR; varying float vR; varying vec3 vW; varying vec2 vL; void main(){ vR = aR; vL = position.xz; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const FLQ_F = /* glsl */ `uniform float uT; uniform float uR; uniform float uPluie; uniform float uMode; uniform sampler2D uTex; uniform vec3 uBord; uniform float uEcl; varying float vR; varying vec3 vW; varying vec2 vL;
${NOISE}
vec3 ciel(vec3 r, vec2 o){
	float e = max(r.y, 0.02);
	vec3 c = mix(vec3(0.62, 0.82, 1.0), vec3(0.16, 0.44, 0.92), smoothstep(0.05, 0.85, e));
	vec2 p = r.xz / e * 0.9 + o * 0.42 + vec2(uT * 0.02, 0.0);
	float n = fbm(p * 0.9), n2 = fbm(p * 2.3 + 3.0);
	float nuage = smoothstep(0.44, 0.66, n + 0.15 * n2);
	c = mix(c, mix(vec3(0.82, 0.86, 0.94), vec3(1.0), smoothstep(0.5, 0.8, n2)), nuage * 0.95);
	return c;
}
void main(){
	// ondes de pluie : anneaux qui s'élargissent
	vec2 g = vL / 0.55; vec2 nr = vec2(0.0); float anneaux = 0.0;
	for (int L = 0; L < 2; L++){
		vec2 gg = g * (L == 0 ? 1.0 : 0.63) + float(L) * 5.1; vec2 id = floor(gg);
		for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++){
			vec2 c = id + vec2(float(i), float(j)); float h = h1(c + float(L) * 7.0); if (h > uPluie) continue;
			vec2 ctr = c + vec2(h1(c + 1.3), h1(c + 2.7)); float per = 0.9 + 0.7 * h1(c + 4.1);
			float age = fract(uT / per + h1(c + 5.5)); vec2 dv = gg - ctr; float d = length(dv);
			float rad = age * 1.4; float env = (1.0 - age) * smoothstep(0.0, 0.08, age);
			float w = sin(clamp((d - rad) * 18.0, -3.1416, 3.1416)) * smoothstep(0.18, 0.0, abs(d - rad)) * env;
			nr += normalize(dv + 1e-4) * w; anneaux += abs(w);
		}
	}
	vec3 N = normalize(vec3(-nr.x * 0.22, 1.0, -nr.y * 0.22));
	vec3 V = normalize(vW - cameraPosition); vec3 R = reflect(V, N);
	vec3 col;
	if (uMode > 0.5){
		vec2 uv = vL / (2.0 * uR) + 0.5; uv += nr * 0.012; uv.y = 1.0 - uv.y;
		col = texture2D(uTex, clamp(uv, 0.0, 1.0)).rgb;
		col = mix(col, ciel(R, vL), 0.12);
	} else col = ciel(R, vL);
	col *= uEcl;
	col += vec3(1.0) * anneaux * 0.12;
	float bord = smoothstep(0.78, 1.0, vR);
	col = mix(col, uBord, bord * 0.85);
	float a = 1.0 - smoothstep(0.93, 1.0, vR);
	gl_FragColor = vec4(clamp(col, 0.0, 1.6), a);
}`;
/** forme de flaque irrégulière (disque à bord ondulé) : attribut `aR` = distance relative au bord (0 centre, 1 bord) */
const geoFlaque = (r: number, graine: number) => {
	const n = 72, anneaux = 10, pos: number[] = [], ar: number[] = [], idx: number[] = [];
	const bord = (a: number) => r * (1 + 0.12 * Math.sin(a * 3 + graine) + 0.07 * Math.sin(a * 5 + graine * 2.1) + 0.04 * Math.sin(a * 9 + graine * 0.7));
	pos.push(0, 0, 0); ar.push(0);
	for (let k = 1; k <= anneaux; k++) for (let i = 0; i < n; i++) {const a = (i / n) * Math.PI * 2, rr = bord(a) * (k / anneaux); pos.push(Math.cos(a) * rr, 0, Math.sin(a) * rr); ar.push(k / anneaux);}
	for (let i = 0; i < n; i++) idx.push(0, 1 + ((i + 1) % n), 1 + i);
	for (let k = 1; k < anneaux; k++) for (let i = 0; i < n; i++) {const a0 = 1 + (k - 1) * n + i, a1 = 1 + (k - 1) * n + ((i + 1) % n), b0 = a0 + n, b1 = a1 + n; idx.push(a0, a1, b1, a0, b1, b0);}
	const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("aR", new THREE.Float32BufferAttribute(ar, 1)); g.setIndex(idx); g.computeVertexNormals(); return g;
};
/** Ciel de la prairie (scène secondaire) */
const PRAIRIE_CIEL_F = /* glsl */ `varying vec3 vD; ${NOISE}
void main(){ vec3 d = normalize(vD); float e = d.y; vec3 c = mix(vec3(0.7, 0.86, 1.0), vec3(0.18, 0.46, 0.94), smoothstep(0.0, 0.7, e));
	vec2 p = d.xz / max(e, 0.06) * 1.2; float n = fbm(p); c = mix(c, vec3(1.0), smoothstep(0.52, 0.7, n) * 0.9 * smoothstep(0.0, 0.2, e)); if (e < 0.0) c = vec3(0.32, 0.52, 0.22); gl_FragColor = vec4(c, 1.0); }`;
const Prairie: React.FC<{t: number}> = ({t}) => {
	const ciel = useMemo(() => {const m = new THREE.ShaderMaterial({vertexShader: CIEL_V, fragmentShader: PRAIRIE_CIEL_F, side: THREE.BackSide, depthWrite: false, fog: false}); const o = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), m); o.renderOrder = -10; return o;}, []);
	const sol = useMemo(() => new THREE.Mesh(new THREE.CircleGeometry(300, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({color: "#5f9a3a", roughness: 1})), []);
	const fleurs = useMemo(() => {
		const n = 500, im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.13, 0), new THREE.MeshStandardMaterial({color: "#ffffff", emissive: "#ffffff", emissiveIntensity: 0.15, roughness: 0.8}), n), o3 = new THREE.Object3D();
		let x = 11; const r = () => {x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296;};
		for (let i = 0; i < n; i++) {const a = r() * 6.28, d = 1.5 + Math.sqrt(r()) * 30; o3.position.set(Math.cos(a) * d, 0.9 + r() * 0.4, Math.sin(a) * d); o3.updateMatrix(); im.setMatrixAt(i, o3.matrix);} return im;
	}, []);
	return <>
		<primitive object={ciel} /><primitive object={sol} /><primitive object={fleurs} />
		<Herbe larg={70} prof={70} n={9000} h={1.3} t={t} graine={9} />
		<hemisphereLight args={["#dfeeff", "#6a8a40", 1.6]} />
		<directionalLight position={[-20, 40, 25]} intensity={2.6} color="#fff6e6" />
	</>;
};
/** Flaque magique : surface d'eau qui reflète un AUTRE ciel (bleu à nuages blancs, calculé par réflexion vraie : marche en plongée
 * verticale comme de 3/4) avec les ronds de la pluie par-dessus et un bord mouillé sombre. Origine = centre, posée à plat (y + 0,02 au-dessus
 * du sol du parent). `r` rayon moyen, `pluie` 0…1 (densité des ronds), `eclat` multiplie la luminosité (ciel gris autour : 1 ; 0,8 pour
 * calmer). Mode `prairie` : la flaque montre une scène secondaire (champ d'herbe, fleurs blanches, ciel bleu) filmée par `vue`
 * ({de, vers, fov} dans le repère de cette scène, origine = où poser Sora) ; les `children` sont posés DANS cette scène (l'épisode y met
 * Sora debout, pieds à y 0). Rendu dans une cible 768² une fois par image. */
export const FlaqueCiel: React.FC<{t: number; r?: number; pluie?: number; eclat?: number; graine?: number; prairie?: boolean; vue?: {de: V3; vers: V3; fov?: number}; bord?: string; children?: React.ReactNode}> = ({
	t, r = 3, pluie = 0.55, eclat = 1, graine = 1, prairie = false, vue = {de: [0, 7, 16], vers: [0, 3.2, 0], fov: 34}, bord = "#2a2e34", children,
}) => {
	const geo = useMemo(() => geoFlaque(r, graine), [r, graine]);
	const rt = useMemo(() => new THREE.WebGLRenderTarget(768, 768, {type: THREE.HalfFloatType, samples: 4}), []);
	const scene2 = useMemo(() => {const s = new THREE.Scene(); return s;}, []);
	const cam2 = useMemo(() => new THREE.PerspectiveCamera(34, 1, 0.3, 1000), []);
	const mat = useMemo(() => new THREE.ShaderMaterial({vertexShader: FLQ_V, fragmentShader: FLQ_F, transparent: true, depthWrite: false, toneMapped: false, fog: false, polygonOffset: true, polygonOffsetFactor: -3,
		uniforms: {uT: {value: 0}, uR: {value: 1}, uPluie: {value: 0.5}, uMode: {value: 0}, uTex: {value: null}, uBord: {value: new THREE.Color()}, uEcl: {value: 1}}}), []);
	const u = mat.uniforms; u.uT.value = t; u.uR.value = r * 1.25; u.uPluie.value = pluie; u.uMode.value = prairie ? 1 : 0; u.uTex.value = rt.texture; u.uBord.value.set(bord); u.uEcl.value = eclat;
	cam2.fov = vue.fov ?? 34; cam2.position.set(...vue.de); cam2.lookAt(...vue.vers); cam2.updateProjectionMatrix(); cam2.updateMatrixWorld();
	useFrame(({gl}) => {
		if (!prairie) return;
		const avant = gl.getRenderTarget(), auto = gl.autoClear; gl.autoClear = true;
		gl.setRenderTarget(rt); gl.clear(); gl.render(scene2, cam2); gl.setRenderTarget(avant); gl.autoClear = auto;
	}, -2);
	return <>
		<mesh geometry={geo} material={mat} position={[0, 0.02, 0]} renderOrder={3} />
		{prairie && createPortal(<><Prairie t={t} />{children}</>, scene2)}
	</>;
};

// ================================================================ mer de nuages (22/12/2026)
const MER_V = /* glsl */ `uniform vec4 uTrous[3]; uniform vec3 uIlot; uniform float uT; varying vec3 vW; varying vec3 vN; varying float vH; varying float vTrou;
${NOISE}
float fbm2(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++){ s += a * vn(p); p = p * 2.03 + 11.7; a *= 0.5; } return s; }
float trou(vec2 xz){ float m = 9.0; for (int i = 0; i < 3; i++){ if (uTrous[i].w > 0.0) m = min(m, length(xz - uTrous[i].xy) / uTrous[i].w); } return m; }
float haut(vec2 xz){
	vec2 q = xz + vec2(uT * 1.5, 0.0);
	float b = 1.0 - abs(2.0 * fbm2(q / 150.0) - 1.0);
	float b2 = 1.0 - abs(2.0 * vn(q / 55.0 + 3.1) - 1.0);
	float h = 30.0 * pow(b, 2.2) + 12.0 * pow(b2, 2.0) + 7.0 * fbm2(q / 22.0) - 12.0;
	float di = length(xz - uIlot.xy); h *= mix(0.35, 1.0, smoothstep(12.0, 45.0, di));
	float tr = trou(xz); h = mix(-45.0, h, smoothstep(1.0, 1.7, tr));
	return h;
}
void main(){
	vec4 w = modelMatrix * vec4(position, 1.0);
	float h = haut(w.xz), e = 3.0;
	float hx = haut(w.xz + vec2(e, 0.0)), hz = haut(w.xz + vec2(0.0, e));
	vN = normalize(vec3(h - hx, e, h - hz)); w.y += h; vW = w.xyz; vH = clamp((h + 12.0) / 40.0, 0.0, 1.0); vTrou = trou(w.xz);
	gl_Position = projectionMatrix * viewMatrix * w;
}`;
const MER_F = /* glsl */ `uniform vec3 uSol; uniform vec3 uHor; uniform vec3 uCreux; uniform float uT; varying vec3 vW; varying vec3 vN; varying float vH; varying float vTrou;
${NOISE}
void main(){
	float bord = 1.0 + 0.22 * (vn(vW.xz / 9.0 + uT * 0.05) - 0.5) + 0.1 * (vn(vW.xz / 3.0) - 0.5);
	if (vTrou < bord) discard;
	vec3 N = normalize(vN), V = normalize(cameraPosition - vW);
	float sl = max(dot(N, normalize(vec3(-0.6, 0.42, -0.65))), 0.0);
	vec3 c = mix(uCreux * 0.72, vec3(0.94, 0.945, 0.95), smoothstep(0.12, 0.62, sl));
	c *= mix(0.72, 1.0, smoothstep(0.05, 0.55, vH));
	c += vec3(1.0, 0.97, 0.92) * pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 3.0) * 0.18;
	c = mix(c, uCreux * 0.85, smoothstep(1.5, 1.0, vTrou) * 0.6);
	float d = length(vW.xz - cameraPosition.xz);
	c = mix(c, uHor, smoothstep(1200.0, 4200.0, d));
	gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;
/** @brique effets — mer de nuages continue jusqu'à l'horizon (cumulus en relief, dessus blanc, creux bleutés), percée de trouées en entonnoir (jusqu'à 3, `trous` [x, z, r] MONDE) ; `y` niveau moyen MONDE, `ilot` [x, z] = zone aplatie autour d'un objet posé dessus, `sol` direction du soleil, `hor` couleur d'horizon */
export const MerNuages: React.FC<{y: number; centre: [number, number]; t: number; trous?: [number, number, number][]; ilot?: [number, number]; sol?: V3; hor?: string; creux?: string; taille?: number}> = ({y, centre, t, trous = [], ilot = [1e6, 1e6], sol = [-0.35, 0.8, -0.5], hor = "#d6ecff", creux = "#9fb2d4", taille = 9000}) => {
	const g = useMemo(() => new THREE.PlaneGeometry(taille, taille, 320, 320).rotateX(-Math.PI / 2), [taille]);
	const m = useMemo(() => new THREE.ShaderMaterial({vertexShader: MER_V, fragmentShader: MER_F, fog: false,
		uniforms: {uTrous: {value: [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()]}, uIlot: {value: new THREE.Vector3()}, uT: {value: 0}, uSol: {value: new THREE.Vector3()}, uHor: {value: new THREE.Color()}, uCreux: {value: new THREE.Color()}}}), []);
	const u = m.uniforms; u.uT.value = t; (u.uIlot.value as THREE.Vector3).set(ilot[0], ilot[1], 0); (u.uSol.value as THREE.Vector3).set(...sol); (u.uHor.value as THREE.Color).set(hor); (u.uCreux.value as THREE.Color).set(creux);
	(u.uTrous.value as THREE.Vector4[]).forEach((v, i) => {const q = trous[i]; if (q) v.set(q[0], q[1], 0, q[2]); else v.set(0, 0, 0, 0);});
	return <mesh geometry={g} material={m} position={[centre[0], y, centre[1]]} frustumCulled={false} />;
};

// ================================================================ rayons en forme de fenêtre (22/12/2026)
const RF_V = /* glsl */ `attribute float aL; varying float vL; varying vec3 vN; varying vec3 vV; void main(){ vL = aL; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`;
const RF_F = /* glsl */ `uniform vec3 uC; uniform float uO; varying float vL; varying vec3 vN; varying vec3 vV;
void main(){ float b = 0.35 + 0.65 * (1.0 - abs(dot(normalize(vN), normalize(vV)))); float a = uO * b * (1.0 - 0.6 * vL) * smoothstep(0.0, 0.06, vL) * smoothstep(1.0, 0.9, vL); gl_FragColor = vec4(clamp(uC * a, 0.0, 1.0), 1.0); }`;
const GR_V = /* glsl */ `attribute vec4 aG; uniform float uT; varying float vA; void main(){ vec3 p = position + vec3(sin(uT * 0.3 + aG.x * 40.0) * 0.18, sin(uT * 0.22 + aG.y * 30.0) * 0.12, cos(uT * 0.27 + aG.z * 50.0) * 0.18);
	vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(projectionMatrix[1][1] * 960.0 * (0.025 + 0.03 * aG.w) / max(0.1, -mv.z), 1.0, 9.0); vA = 0.5 + 0.5 * sin(uT * 2.0 + aG.w * 20.0); }`;
const GR_F = /* glsl */ `uniform vec3 uC; varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; gl_FragColor = vec4(clamp(uC * smoothstep(0.5, 0.0, d) * (0.35 + 0.65 * vA), 0.0, 1.0), 1.0); }`;
/** @brique effets — soleil qui entre par une fenêtre à croisillons : un faisceau par carreau (volume additif), taches des carreaux au sol, poussière dorée ; repère LOCAL : fenêtre dans le plan x = `x` (face −x), `vitres` [z0, z1, y0, y1], `dir` = sens de la lumière (vers le sol), sol y 0 */
export const RayonsFenetre: React.FC<{x: number; vitres: [number, number, number, number][]; dir: V3; t: number; o?: number; tache?: number; c?: string; grains?: number}> = ({x, vitres, dir, t, o = 0.32, tache = 0.5, c = "#ffe2a8", grains = 500}) => {
	const cle = JSON.stringify([x, vitres, dir]);
	const {gF, gT, gG} = useMemo(() => {
		const d = new THREE.Vector3(...dir).normalize(), pos: number[] = [], al: number[] = [], tp: number[] = [], gp: number[] = [], ga: number[] = [];
		let s = 7; const r = () => {s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296;};
		const sol = (p: THREE.Vector3) => p.clone().addScaledVector(d, p.y / -d.y);
		for (const [z0, z1, y0, y1] of vitres) {
			const H = [new THREE.Vector3(x, y0, z0), new THREE.Vector3(x, y0, z1), new THREE.Vector3(x, y1, z1), new THREE.Vector3(x, y1, z0)], B = H.map(sol);
			for (let k = 0; k < 4; k++) {const a = H[k], b = H[(k + 1) % 4], a2 = B[k], b2 = B[(k + 1) % 4];
				for (const [p, l] of [[a, 0], [b, 0], [b2, 1], [a, 0], [b2, 1], [a2, 1]] as [THREE.Vector3, number][]) {pos.push(p.x, p.y, p.z); al.push(l);}}
			for (const p of [B[0], B[1], B[2], B[0], B[2], B[3]]) tp.push(p.x, 0.03, p.z);
			for (let k = 0; k < grains / vitres.length; k++) {const u = r(), v = r(), w = r() * 0.95, p = new THREE.Vector3(x, y0 + (y1 - y0) * v, z0 + (z1 - z0) * u); const q = p.lerp(sol(p), w); gp.push(q.x, q.y, q.z); ga.push(r(), r(), r(), r());}
		}
		const gF = new THREE.BufferGeometry(); gF.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); gF.setAttribute("aL", new THREE.Float32BufferAttribute(al, 1)); gF.computeVertexNormals();
		const gT = new THREE.BufferGeometry(); gT.setAttribute("position", new THREE.Float32BufferAttribute(tp, 3)); gT.computeVertexNormals();
		const gG = new THREE.BufferGeometry(); gG.setAttribute("position", new THREE.Float32BufferAttribute(gp, 3)); gG.setAttribute("aG", new THREE.Float32BufferAttribute(ga, 4));
		return {gF, gT, gG};
	}, [cle, grains]); // eslint-disable-line react-hooks/exhaustive-deps
	const mF = useMemo(() => new THREE.ShaderMaterial({vertexShader: RF_V, fragmentShader: RF_F, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, ...ADDITIF, uniforms: {uC: {value: new THREE.Color()}, uO: {value: 0}}}), []);
	const mT = useMemo(() => new THREE.MeshBasicMaterial({transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, ...ADDITIF, polygonOffset: true, polygonOffsetFactor: -2}), []);
	const mG = useMemo(() => new THREE.ShaderMaterial({vertexShader: GR_V, fragmentShader: GR_F, transparent: true, depthWrite: false, fog: false, ...ADDITIF, uniforms: {uT: {value: 0}, uC: {value: new THREE.Color()}}}), []);
	(mF.uniforms.uC.value as THREE.Color).set(c); mF.uniforms.uO.value = o; mT.color.set(c).multiplyScalar(tache); mG.uniforms.uT.value = t; (mG.uniforms.uC.value as THREE.Color).set("#ffd890").multiplyScalar(1.2);
	return <>
		<mesh geometry={gF} material={mF} renderOrder={8} frustumCulled={false} />
		<mesh geometry={gT} material={mT} renderOrder={6} />
		<points geometry={gG} material={mG} renderOrder={9} frustumCulled={false} />
	</>;
};

// ================================================================ vapeur légère qui monte d'un linge au soleil (22/12/2026)
const VAP_V = /* glsl */ `attribute vec4 aG; uniform float uT; uniform vec3 uS; varying float vA; void main(){
	float k = fract(uT * (0.12 + 0.08 * aG.w) + aG.z); vec3 p = vec3((aG.x - 0.5) * uS.x + sin(uT * 0.7 + aG.y * 9.0) * 0.15 * k, k * uS.y, (aG.y - 0.5) * uS.z);
	vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(projectionMatrix[1][1] * 960.0 * (0.25 + 0.45 * k) / max(0.1, -mv.z), 1.0, 220.0);
	vA = smoothstep(0.0, 0.2, k) * (1.0 - k); }`;
const VAP_F = /* glsl */ `uniform vec3 uC; uniform float uO; varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; gl_FragColor = vec4(uC, clamp(smoothstep(0.5, 0.0, d) * vA * uO, 0.0, 1.0)); }`;
/** @brique effets — vapeur douce qui monte (linge au soleil, flaque qui sèche) : boîte `s` [largeur, hauteur de montée, profondeur], origine en bas au centre, `k` 0…1 */
export const Vapeur: React.FC<{t: number; k?: number; s?: V3; n?: number; c?: string}> = ({t, k = 1, s = [1.6, 2.2, 0.4], n = 36, c = "#fff4e2"}) => {
	const g = useMemo(() => {const q = new THREE.BufferGeometry(); let z = 3; const r = () => {z = (z * 1664525 + 1013904223) >>> 0; return z / 4294967296;}; const a: number[] = [], p: number[] = []; for (let i = 0; i < n; i++) {a.push(r(), r(), r(), r()); p.push(0, 0, 0);} q.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); q.setAttribute("aG", new THREE.Float32BufferAttribute(a, 4)); return q;}, [n]);
	const m = useMemo(() => new THREE.ShaderMaterial({vertexShader: VAP_V, fragmentShader: VAP_F, transparent: true, depthWrite: false, fog: false, uniforms: {uT: {value: 0}, uS: {value: new THREE.Vector3()}, uC: {value: new THREE.Color()}, uO: {value: 0}}}), []);
	m.uniforms.uT.value = t; (m.uniforms.uS.value as THREE.Vector3).set(...s); (m.uniforms.uC.value as THREE.Color).set(c); m.uniforms.uO.value = 0.22 * Math.max(0, Math.min(1, k));
	return <points geometry={g} material={m} frustumCulled={false} renderOrder={10} />;
};
