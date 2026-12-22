// « Le jour et la nuit » (v18) : ciel (dôme coupé jour / nuit ou crépuscule commun), lac et rivière (eau qui reflète le ciel, traînée
// du soleil, reflets des lanternes et du phare) et collines lointaines. Un seul jeu d'uniformes `U` partagé par les trois matières :
// il est réglé une fois par image par `CielEau` (valeurs changées sur l'instance, aucune matière créée pendant le rendu).
import React, {useMemo} from "react";
import * as THREE from "three";
import {useThree} from "@react-three/fiber";
import type {V3} from "./Decor4";
import {AZ_SOLEIL, JN, WY, dirSoleil, palette} from "./JourNuitBase";

const rad = THREE.MathUtils.degToRad;
const col = (c = "#000000") => ({value: new THREE.Color(c)});
const vec = (x = 0, y = 0, z = 0) => ({value: new THREE.Vector3(x, y, z)});
export const U = {
	uZ: col(), uM: col(), uH: col(), uSunCol: col(), uNZ: col("#0c1a40"), uNM: col("#17305e"), uNH: col("#38507c"), uSunDir: vec(0, 0, -1), uMoon: vec(0.3, 0.45, -0.8),
	uGlow: {value: 1}, uDiskR: {value: rad(2.4)}, uSunDisk: {value: 1}, uMoonR: {value: 0.04}, uStars: {value: 0}, uT: {value: 0},
	uNuit: {value: 0}, uCloudL: col(), uCloudS: col(), uCloudK: {value: 0.8}, uMist: {value: 0},
	uBodyD: col("#123c4c"), uBodyN: col("#040a1c"), uStreak: {value: 0}, uStreakW: {value: 3}, uWave: {value: 1}, uO: vec(),
	uL: {value: Array.from({length: 12}, () => new THREE.Vector4(0, 0, 0, 1))}, uLC: {value: Array.from({length: 12}, () => new THREE.Vector3(1, 0.7, 0.4))},
	uHillD: col("#6a6a98"), uHillN: col("#1a2650"),
};

const SKY = /* glsl */ `
uniform vec3 uZ, uM, uH, uSunCol, uNZ, uNM, uNH, uSunDir, uMoon; uniform float uGlow, uDiskR, uSunDisk, uMoonR, uStars, uT; uniform vec3 uCloudL, uCloudS; uniform float uCloudK, uMist;
float h2(vec2 p) {return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);}
float bruit(vec2 p) {vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
	return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y);}
vec4 lune(vec3 v) {
	vec3 L = normalize(uMoon); float m = dot(v, L);
	vec3 X = normalize(cross(L, vec3(0.0, 1.0, 0.0))), Y = cross(X, L);
	vec2 q = vec2(dot(v, X), dot(v, Y)) / uMoonR; float r = length(q);
	float disque = (1.0 - smoothstep(0.985, 1.0, r)) * step(0.0, m);
	float cr = 0.0;
	cr += (1.0 - smoothstep(0.26, 0.30, length(q - vec2(-0.32, 0.28)))) * 0.8; cr += (1.0 - smoothstep(0.17, 0.20, length(q - vec2(0.36, 0.38)))) * 0.7;
	cr += (1.0 - smoothstep(0.33, 0.38, length(q - vec2(0.22, -0.30)))) * 0.75; cr += (1.0 - smoothstep(0.11, 0.14, length(q - vec2(-0.45, -0.25)))) * 0.6;
	cr += (1.0 - smoothstep(0.2, 0.55, length(q - vec2(-0.1, 0.1)))) * 0.25 * bruit(q * 4.0);
	vec3 c = vec3(1.0, 0.96, 0.84) * 1.75 * (1.0 - 0.28 * pow(min(r, 1.0), 3.0)) * (1.0 - 0.34 * clamp(cr, 0.0, 1.0));
	float mm = max(m, 0.0); vec3 halo = vec3(0.45, 0.55, 1.0) * (0.5 * pow(mm, 2200.0) + 0.14 * pow(mm, 160.0));
	return vec4(c * disque + halo * (1.0 - disque), disque);
}
vec3 etoiles(vec3 v, float app, float lum) {
	float y = v.y, hauteur = smoothstep(0.012, 0.2, y); vec3 c = vec3(0.0);
	vec2 g = floor(vec2(atan(v.z, v.x) * 420.0, y * 640.0)); float e = h2(g), thr = h2(g + 17.3), vis = smoothstep(thr, thr + 0.08, app);
	c += vec3(0.85, 0.9, 1.0) * step(0.984, e) * (0.7 + 1.8 * step(0.9975, e)) * (0.6 + 0.4 * sin(uT * 3.0 + e * 500.0)) * vis;
	vec2 g2 = vec2(atan(v.z, v.x) * 95.0, y * 140.0), c2 = floor(g2), f2 = fract(g2) - 0.5; float e2 = h2(c2 + 0.37), t2 = h2(c2 + 5.1), vis2 = smoothstep(t2, t2 + 0.08, app);
	float ast = step(0.962, e2) * (1.0 - smoothstep(0.0, 0.26, length(f2)));
	float croix = step(0.99, e2) * ((1.0 - smoothstep(0.0, 0.05, abs(f2.x))) * (1.0 - smoothstep(0.0, 0.5, abs(f2.y))) + (1.0 - smoothstep(0.0, 0.05, abs(f2.y))) * (1.0 - smoothstep(0.0, 0.5, abs(f2.x))));
	c += vec3(1.0, 0.95, 0.85) * (ast * 1.7 + croix * 1.6) * (0.75 + 0.25 * sin(uT * 2.0 + e2 * 300.0)) * vis2;
	return c * hauteur * (1.0 - lum);
}
float fbm(vec2 q) {return bruit(q * vec2(1.0, 0.8) + 3.0) * 0.55 + bruit(q * vec2(2.6, 2.1) + 9.0) * 0.3 + bruit(q * vec2(6.5, 4.6) + 1.0) * 0.15;}
vec3 ciel(vec3 v, float m) {
	float y = v.y, yy = pow(smoothstep(-0.02, 0.7, y), 0.55);
	vec3 jour = mix(mix(uH, uM, smoothstep(0.0, 0.4, yy)), uZ, smoothstep(0.3, 1.0, yy));
	vec3 S = normalize(uSunDir); float ang = acos(clamp(dot(v, S), -1.0, 1.0));
	jour += uSunCol * (exp(-ang / 0.42) * 0.035 + exp(-ang / 0.14) * 0.22 + exp(-ang / 0.04) * 0.7) * uGlow;
	jour += uSunCol * 0.16 * exp(-pow(y / 0.09, 2.0)) * exp(-pow(ang / 0.8, 2.0)) * uGlow;
	// nuages étirés, doux, éclairés par-dessous (dessus lavande, ventre orange-rose)
	float az = v.x * 1.25 - v.z * 0.35; vec2 q = vec2(az * 2.3 + uT * 0.006, y * 15.0 + az * 0.5);
	float n = fbm(q), n2 = fbm(q - vec2(0.0, 0.5));
	float nu = smoothstep(0.4, 0.66, n) * smoothstep(0.025, 0.11, y) * (1.0 - smoothstep(0.4, 0.8, y));
	float ventre = clamp((n - n2) * 3.2 + 0.45, 0.0, 1.0);
	float lit = exp(-pow(ang / 1.3, 2.0));
	vec3 cnu = mix(uCloudS * 0.8, uCloudL * (1.08 + 0.5 * lit), ventre);
	jour = mix(jour, cnu, nu * uCloudK);
	// brume chaude au ras du lac
	jour = mix(jour, uH * 1.08 + uSunCol * 0.12, exp(-pow(max(y, 0.0) / 0.05, 2.0)) * uMist);
	float disc = (1.0 - smoothstep(uDiskR * 0.9, uDiskR * 1.04, ang)) * uSunDisk;
	jour = mix(jour, vec3(1.0, 0.93, 0.66) * 3.4, disc);
	vec3 nuit = mix(mix(uNH, uNM, smoothstep(0.0, 0.4, yy)), uNZ, smoothstep(0.3, 1.0, yy));
	vec3 nb = normalize(vec3(0.75, 0.62, 0.12)); float bande = exp(-pow(dot(v, nb) / 0.16, 2.0));
	vec2 ga = vec2(atan(v.z, v.x) * 3.0, y * 4.0); float nuage = bruit(ga * 2.5 + 3.0) * bruit(ga * 7.0 + 1.3);
	nuit += vec3(0.13, 0.11, 0.26) * bande * (0.15 + 0.85 * nuage * nuage * 1.6) * smoothstep(0.0, 0.2, y);
	vec4 Ln = lune(v); nuit = nuit * (1.0 - Ln.a) + Ln.rgb;
	vec3 c = mix(jour, nuit, m);
	c += etoiles(v, max(m, uStars), smoothstep(0.08, 0.45, dot(c, vec3(0.3, 0.6, 0.1))));
	return c;
}`;
const DOME_V = `varying vec3 vW; void main() {vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;}`;
const DOME_F = /* glsl */ `varying vec3 vW; uniform float uNuit;
${SKY}
void main() {gl_FragColor = vec4(ciel(normalize(vW - cameraPosition), uNuit), 1.0);}`;
const EAU_F = /* glsl */ `varying vec3 vW; uniform float uNuit, uStreak, uStreakW, uWave; uniform vec3 uBodyD, uBodyN, uO; uniform vec4 uL[12]; uniform vec3 uLC[12];
${SKY}
void main() {
	vec3 C = cameraPosition, V = vW - C; float dist = length(V); vec3 v = V / dist;
	vec2 p = vW.xz - uO.xz;
	float amp = uWave / (1.0 + dist / 70.0);
	float inR = step(0.0, p.y) * (1.0 - smoothstep(6.0, 11.0, abs(p.x)));
	amp *= mix(1.0, 0.55, inR);
	vec2 g = vec2(0.0);
	g += vec2(0.7, 0.3) * cos(dot(p, vec2(0.7, 0.3)) * 1.9 + uT * 1.1) * 0.9; g += vec2(-0.4, 0.9) * cos(dot(p, vec2(-0.4, 0.9)) * 2.7 + uT * 1.5) * 0.6;
	g += vec2(0.9, -0.5) * cos(dot(p, vec2(0.9, -0.5)) * 4.3 + uT * 2.0) * 0.35; g += vec2(0.1, 1.0) * cos(dot(p, vec2(0.1, 1.0)) * 0.8 + uT * 0.7) * 1.2;
	vec3 n = normalize(vec3(-g.x * amp * 0.05, 1.0, -g.y * amp * 0.05));
	vec3 r = reflect(v, n); r.y = abs(r.y); r = normalize(vec3(r.x, r.y * 1.7 + 0.045, r.z));
	float m = uNuit;
	vec3 refl;
	refl = min(ciel(r, m), vec3(mix(3.0, 0.42, m))) * mix(1.0, 0.62, inR); // pas de disque de lune en taches sur l'eau
	float F = 0.04 + 0.96 * pow(1.0 - clamp(dot(-v, n), 0.0, 1.0), 5.0);
	vec3 body = mix(uBodyD, uBodyN, m);
	body = mix(body, mix(vec3(0.015, 0.07, 0.075), vec3(0.008, 0.022, 0.06), m), inR * 0.75);
	vec3 c = mix(body, refl, clamp(F * 1.05 + 0.14, 0.0, 0.8));
	// clapot : bandes courtes et sombres / claires, qui s'effacent au loin
	// (bruit pris en coordonnées « angle, log de la distance » : les rides gardent la même taille à l'écran jusqu'à l'horizon)
	vec2 qe = vec2(dot(normalize(v.xz), vec2(1.0, 0.36)) * 25.0, log(dist + 4.0) * 17.0);
	float onde = bruit(qe * vec2(0.45, 1.5) + vec2(uT * 0.15, uT * 0.9)) * 0.76 + bruit(qe * vec2(1.1, 3.1) - vec2(uT * 0.2, uT * 1.4)) * 0.24;
	c *= 1.0 + (smoothstep(0.3, 0.72, onde) - 0.55) * mix(0.55, 0.42, m);
	// les quais se reflètent : eau plus sombre au pied des murs
	c *= 1.0 - 0.5 * inR * smoothstep(3.5, 9.4, abs(p.x));
	// traînée du soleil
	vec2 sx = normalize(uSunDirXZ());
	vec2 cf = vW.xz - C.xz; float along = dot(cf, sx);
	float lat = abs(cf.x * sx.y - cf.y * sx.x);
	float spark = 0.45 + 1.7 * pow(bruit(p * vec2(0.9, 0.35) + vec2(uT * 0.25, uT * 0.8)), 3.0) + 0.5 * pow(bruit(p * vec2(2.7, 1.1) - vec2(uT * 0.4, uT * 1.3)), 4.0);
	float w = uStreakW * (1.0 + dist * 0.012);
	float lw = w * 0.55 + along * 0.028;
	float eclat = smoothstep(0.42, 0.82, onde) * 2.2 + 0.45;
	c = mix(c, mix(uSunCol, vec3(1.0, 0.93, 0.72), 0.65) * 1.9, clamp(uStreak * exp(-pow(lat / lw, 2.0)) * smoothstep(20.0, 90.0, along) * eclat * 0.62, 0.0, 1.0) * (1.0 - m));
	// reflets des lumières (phare, lanternes, fenêtres) : fines colonnes qui scintillent sous la source
	for (int i = 0; i < 12; i++) {
		if (uL[i].z <= 0.0) continue;
		vec2 cp = uL[i].xy - C.xz; float lp = max(length(cp), 1.0); vec2 cn = cp / lp; vec2 cf2 = vW.xz - C.xz;
		float al = dot(cf2, cn) / lp, lt = abs(cf2.x * cn.y - cf2.y * cn.x);
		float k = exp(-pow(lt / (uL[i].w + 0.012 * dist), 2.0)) * smoothstep(0.55, 0.78, al) * (1.0 - smoothstep(1.0, 1.04, al));
		c += uLC[i] * uL[i].z * k * (0.35 + 1.4 * pow(bruit(p * vec2(1.3, 0.6) + vec2(uT * 0.3, uT * 1.1) + float(i) * 7.0), 2.0));
	}
	vec3 hz = ciel(normalize(vec3(v.x, 0.003, v.z)), m);
	c = mix(c, hz, smoothstep(mix(600.0, 250.0, uMist), mix(2300.0, 1900.0, uMist), dist) * 0.8);
	gl_FragColor = vec4(c, 1.0);
}`.replace("uSunDirXZ()", "uSunDir.xz");
const COLLINE_F = /* glsl */ `varying vec3 vW; uniform float uNuit, uMist; uniform vec3 uHillD, uHillN, uH;
void main() {
	vec3 c = mix(uHillD, uHillN, uNuit);
	c = mix(c, uH, uMist * 0.5 * (1.0 - smoothstep(-4.0, 70.0, vW.y)) * (1.0 - uNuit));
	gl_FragColor = vec4(c, 1.0);
}`;

/** Collines lointaines : anneau de hauteurs (graine fixe), très basses dans la direction du soleil pour qu'il se couche dans le lac. */
const geoCollines = (() => {
	let g: THREE.BufferGeometry | null = null;
	return () => {
		if (g) return g;
		const NA = 360, NR = 5, pos: number[] = [], idx: number[] = [], r0 = 1000, r1 = 1900, ph = [0.7, 2.1, 4.4, 5.3];
		for (let j = 0; j <= NR; j++) for (let i = 0; i <= NA; i++) {
			const a = (i / NA) * Math.PI * 2, u = j / NR, r = r0 + (r1 - r0) * u;
			const dA = Math.abs((((a - AZ_SOLEIL) + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
			const gap = THREE.MathUtils.smoothstep(dA, rad(3), rad(15));
			const hh = (Math.sin(a * 4 + ph[0]) * 0.5 + Math.sin(a * 9 + ph[1]) * 0.3 + Math.sin(a * 21 + ph[2]) * 0.14 + 0.62) * 120 * Math.sin(Math.min(1, u * 1.5) * Math.PI * 0.5) * (0.7 + 0.3 * Math.sin(u * 6 + ph[3]));
			pos.push(Math.sin(a) * r, Math.max(0, hh) * gap + WY - 2, -Math.cos(a) * r);
		}
		for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) {const a = j * (NA + 1) + i, b = a + NA + 1; idx.push(a, b, a + 1, a + 1, b, b + 1);}
		g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g;
	};
})();

export type ReglageCiel = {t: number; lum: "jour" | "nuit" | "crep" | "aube"; soleil: number; etoiles: number; phare: number; lune?: V3; /** 0…1 : crépuscule délavé pêche et lilas (additif) */ pale?: number; lumieres: {p: [number, number]; i: number; c: string; w: number}[]};
/** Règle les uniformes partagés (ciel, eau, collines) pour l'image courante. */
export const reglerCiel = ({t, lum, soleil, etoiles, phare, lune, lumieres, pale = 0}: ReglageCiel) => {
	const aube = lum === "aube", nuitAll = lum === "nuit";
	const s = nuitAll ? 0 : soleil;
	const nuitK = lum === "crep" || lum === "aube" ? etoiles : 0;
	const P = palette(s, aube, nuitK);
	if (pale > 0) {P.Z.lerp(new THREE.Color("#7c86b8"), pale); P.M.lerp(new THREE.Color("#c4b0d4"), pale); P.H.lerp(new THREE.Color("#ffc8a4"), pale); P.glow = P.glow.clone().lerp(new THREE.Color("#ffc090"), pale);}
	const jourK = THREE.MathUtils.smoothstep(s, 0.95, 1.5);
	U.uZ.value.copy(P.Z); U.uM.value.copy(P.M); U.uH.value.copy(P.H); U.uSunCol.value.copy(P.glow);
	U.uSunDir.value.set(...dirSoleil(s)); U.uSunDisk.value = nuitAll || s > 1.15 ? 0 : 1; // en plein jour le disque, très haut, ne ferait que des taches sur l'eau U.uDiskR.value = rad(THREE.MathUtils.lerp(3.2, 2.0, jourK));
	U.uGlow.value = nuitAll ? 0 : (s >= 1 ? 0.5 : 0.35 + Math.min(1, s * 1.4) * 0.65) * (1 - nuitK * 0.9);
	U.uStars.value = lum === "crep" || lum === "aube" ? etoiles : 0; U.uT.value = t;
	U.uNuit.value = nuitAll ? 1 : 0;
	// nuages : ventre éclairé orange-rose, dessus lavande ; blancs et légers en plein jour
	U.uCloudL.value.copy(P.glow).lerp(new THREE.Color("#ff8a78"), 0.4).lerp(new THREE.Color("#ffffff"), jourK).lerp(new THREE.Color("#3a2c62"), nuitK);
	U.uCloudS.value.copy(P.M).lerp(P.Z, 0.55).lerp(new THREE.Color("#a8ccf0"), jourK);
	U.uCloudK.value = nuitAll ? 0 : THREE.MathUtils.lerp(0.9, 0.5, jourK);
	U.uMist.value = nuitAll ? 0 : (1 - jourK) * (1 - nuitK) * THREE.MathUtils.smoothstep(s, 0.0, 0.25) * 0.2;
	if (lune) U.uMoon.value.set(...lune).normalize();
	// traînée : large et longue soleil haut, étroite et courte soleil bas, nulle soleil couché ; plus de traînée la nuit
	const vis = nuitAll ? 0 : THREE.MathUtils.smoothstep(s, 0.02, 0.2) * (1 - nuitK);
	U.uStreak.value = s > 1.15 ? 0 : vis * (s > 1 ? 0.3 : 1); U.uStreakW.value = THREE.MathUtils.lerp(0.9, 7, THREE.MathUtils.smoothstep(s, 0.05, 0.9));
	U.uO.value.set(...JN.O);
	U.uBodyD.value.copy(new THREE.Color("#10404e").lerp(P.H, 0.14 * (1 - jourK))); U.uBodyN.value.set("#0a1634");
	U.uHillD.value.copy(P.M).multiplyScalar(0.6).add(P.H.clone().multiplyScalar(0.12)); U.uHillN.value.copy(P.nH).multiplyScalar(0.45);
	const L = U.uL.value, C = U.uLC.value;
	for (let i = 0; i < 12; i++) {
		const l = lumieres[i];
		if (!l) {L[i].set(0, 0, 0, 1); continue;}
		L[i].set(l.p[0] + JN.O[0], l.p[1] + JN.O[2], l.i, l.w); {const cc = new THREE.Color(l.c); C[i].set(cc.r, cc.g, cc.b);}
	}
	void phare;
};

const matCiel = () => new THREE.ShaderMaterial({vertexShader: DOME_V, fragmentShader: DOME_F, side: THREE.BackSide, depthWrite: false, fog: false, uniforms: U as unknown as Record<string, THREE.IUniform>});
const matEau = () => new THREE.ShaderMaterial({vertexShader: DOME_V, fragmentShader: EAU_F, fog: false, uniforms: U as unknown as Record<string, THREE.IUniform>});
const matColline = () => new THREE.ShaderMaterial({vertexShader: DOME_V, fragmentShader: COLLINE_F, fog: false, side: THREE.DoubleSide, uniforms: U as unknown as Record<string, THREE.IUniform>});
const EAU_G = new THREE.CircleGeometry(2300, 96).rotateX(-Math.PI / 2);
const DOME_G = new THREE.SphereGeometry(860, 64, 32);

/** Dôme de ciel, lac et rivière (plan d'eau qui suit la caméra), collines. À poser dans le groupe du lieu (origine `JN.O`). */
export const CielEau: React.FC = () => {
	const {camera} = useThree();
	const m = useMemo(() => ({ciel: matCiel(), eau: matEau(), col: matColline()}), []);
	const loc = camera.position.clone().sub(new THREE.Vector3(...JN.O));
	return (<>
		<mesh geometry={DOME_G} material={m.ciel} position={loc.toArray()} renderOrder={-10} frustumCulled={false} />
		<mesh geometry={EAU_G} material={m.eau} position={[loc.x, WY, loc.z]} renderOrder={-9} frustumCulled={false} />
		<mesh geometry={geoCollines()} material={m.col} position={[0, 0, -200]} renderOrder={-8} frustumCulled={false} />
	</>);
};
