// Épée de lumière de Milo (« La flamme blanche », 17/12/2026) : arme signature, réutilisable dans les épisodes 2 à 6.
// Tout en code, même esprit que FX5 (aplats francs, bruit qui défile, halo par le Bloom d'Eclairage4) :
//  - lame à facettes (section à 8 pans, large à la base, renflée puis effilée) : cœur blanc incandescent, corps crème doré,
//    liseré d'or ; énergie qui file vers la pointe (filaments du bruit, anneaux), reflets qui glissent de facette en facette ;
//  - enveloppe additive (bord translucide), lueur d'axe toujours face caméra (la lame se lit même vue par la tranche), halo ;
//  - garde et poignée en cristal de lumière, éclat en étoile à la garde ;
//  - filaments en hélice, grains de lumière qui s'échappent, vraie lumière ponctuelle chaude (≤ 18 près d'un visage) ;
//  - naissance (âge −0,45 → 0,15 s) : la lueur se condense dans le poing, des filaments s'enroulent, flash, la lame jaillit
//    jusqu'à la pointe (front blanc), anneau et étincelles ;
//  - coup : `TraineeEpee` (arc lumineux en monde, tiré de l'historique de la main) ; lancée : `EpeeMonde` + `matriceVol`.
// Tous les effets additifs utilisent `ADDITIF` (pas l'additif de three, qui écrit l'alpha et floute tout le plan).
import React, {useMemo} from "react";
import * as THREE from "three";
import {useThree} from "@react-three/fiber";
import {ADDITIF} from "./Archi4";
import {texBruit, matFX, regler} from "./FX5";
import {alea} from "./Tex4";
import type {V3} from "./Decor4";

const cl = THREE.MathUtils.clamp;
const rad = THREE.MathUtils.degToRad;
const k01 = (t: number, a: number, b: number) => cl((t - a) / (b - a), 0, 1);
const lis = (k: number) => k * k * (3 - 2 * k);
const sortie = (k: number) => 1 - Math.pow(1 - cl(k, 0, 1), 3);

// ---------------------------------------------------------------- variantes
export type VarianteEpee = "cristal" | "etoile" | "runes";
type Var = {L: number; w0: number; wMax: number; sMax: number; pointe: number; ep: number; garde: "cristal" | "etoile" | "ailes"; fil: number; runes: boolean; coeur: number; halo: number;
	cM: [number, number, number]; cL: [number, number, number]};
/** `cristal` : lame-feuille à facettes, garde de cristaux, deux filaments ; `etoile` : lame longue et fine, garde = éclat en étoile
 *  (proche de la référence) ; `runes` : lame large à runes qui s'allument, garde en ailes, trois filaments. */
const VAR: Record<VarianteEpee, Var> = {
	cristal: {L: 3.7, w0: 0.3, wMax: 0.37, sMax: 0.42, pointe: 1.5, ep: 0.3, garde: "cristal", fil: 2, runes: false, coeur: 0.22, halo: 1, cM: [1.22, 0.9, 0.42], cL: [2.6, 1.5, 0.3]},
	etoile: {L: 4.0, w0: 0.22, wMax: 0.24, sMax: 0.72, pointe: 1.1, ep: 0.4, garde: "etoile", fil: 0, runes: false, coeur: 0.34, halo: 1.25, cM: [1.28, 0.98, 0.5], cL: [2.7, 1.65, 0.4]},
	runes: {L: 3.5, w0: 0.36, wMax: 0.42, sMax: 0.55, pointe: 1.8, ep: 0.26, garde: "ailes", fil: 3, runes: true, coeur: 0.16, halo: 0.95, cM: [1.18, 0.86, 0.4], cL: [2.6, 1.45, 0.28]},
};
/** Demi-largeur de la lame à la fraction `s` (0 = garde, 1 = pointe). */
const larg = (s: number, v: Var) => {
	if (s <= v.sMax) return v.w0 + (v.wMax - v.w0) * Math.sin((s / v.sMax) * Math.PI / 2) - (s < 0.05 ? (0.05 - s) * 0.6 : 0);
	const u = (s - v.sMax) / (1 - v.sMax);
	return v.wMax * Math.pow(Math.max(0, 1 - Math.pow(u, v.pointe)), 0.85);
};
/** Longueur de la lame d'une variante (× `long`). */
export const longueurEpee = (variante: VarianteEpee = "etoile", long = 1) => VAR[variante].L * long;

// ---------------------------------------------------------------- géométrie de la lame
const SECTION: [number, number][] = [[1, 0], [0.42, 1], [0, 1.12], [-0.42, 1], [-1, 0], [-0.42, -1], [0, -1.12], [0.42, -1]];
const geoLame = (v: Var, gonfle = 1, epais = 1) => {
	const N = 30, pos: number[] = [], aS: number[] = [], aB: number[] = [], aF: number[] = [];
	const pt = (i: number, j: number): [number, number, number, number] => {
		const s = i / N, w = larg(s, v) * gonfle, [sx, sz] = SECTION[j % 8];
		return [sx * w, s * v.L + (i === N ? 0.06 * gonfle : 0), sz * w * v.ep * epais, s];
	};
	for (let i = 0; i < N; i++) for (let j = 0; j < 8; j++) {
		const a = pt(i, j), b = pt(i, j + 1), c = pt(i + 1, j + 1), d = pt(i + 1, j);
		const bA = Math.abs(SECTION[j][0]), bB = Math.abs(SECTION[(j + 1) % 8][0]);
		for (const [q, bq] of [[a, bA], [b, bB], [c, bB], [a, bA], [c, bB], [d, bA]] as [number[], number][]) {pos.push(q[0], q[1], q[2]); aS.push(q[3]); aB.push(bq); aF.push(j + (i % 3) * 0.37);}
	}
	const g = new THREE.BufferGeometry();
	g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
	g.setAttribute("aS", new THREE.Float32BufferAttribute(aS, 1)); g.setAttribute("aB", new THREE.Float32BufferAttribute(aB, 1)); g.setAttribute("aF", new THREE.Float32BufferAttribute(aF, 1));
	g.computeVertexNormals();
	return g;
};

// ---------------------------------------------------------------- matériaux
const VS_LAME = /* glsl */ `
attribute float aS; attribute float aB; attribute float aF;
varying float vS; varying float vB; varying float vF; varying vec3 vN; varying vec3 vV;
void main() {
	vS = aS; vB = aB; vF = aF;
	vec4 w = modelMatrix * vec4(position, 1.0);
	vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz);
	gl_Position = projectionMatrix * viewMatrix * w;
}`;
const FS_LAME = /* glsl */ `
uniform sampler2D uB; uniform float uT; uniform float uLen; uniform float uK; uniform float uCoeur; uniform float uRunes; uniform float uFront;
uniform vec3 cC; uniform vec3 cM; uniform vec3 cL;
varying float vS; varying float vB; varying float vF; varying vec3 vN; varying vec3 vV;
void main() {
	if (vS > uLen) discard;
	float n = texture2D(uB, vec2(vS * 0.7 - uT * 0.55, vB * 0.9 + vF * 0.131)).b;
	float n2 = texture2D(uB, vec2(vB * 0.6 + 0.3, vS * 1.3 - uT * 0.6)).r;
	float c = uCoeur * (0.8 + 0.4 * n2);
	float fw = fwidth(vB) * 0.8 + 0.002;
	float kC = 1.0 - smoothstep(c - fw, c + fw, vB);
	float kL = smoothstep(0.84 - fw, 0.84 + fw, vB);
	vec3 col = mix(cM, cC, kC); col = mix(col, cL, kL);
	float corps = (1.0 - kC) * (1.0 - kL);
	col += cC * smoothstep(0.62, 0.8, n) * corps * 0.35;                       // énergie qui file vers la pointe
	float r = fract(vS * 2.4 - uT * 1.5); col += cC * smoothstep(0.0, 0.05, r) * (1.0 - smoothstep(0.05, 0.14, r)) * 0.45 * (1.0 - kL); // anneaux
	float fac = pow(abs(dot(normalize(vN), normalize(vV))), 1.6);
	float g = fract(vS * 0.8 - uT * 0.5 + vF * 0.173); col += vec3(1.6, 1.5, 1.3) * smoothstep(0.0, 0.03, g) * (1.0 - smoothstep(0.03, 0.1, g)) * fac; // reflet qui glisse
	col *= mix(0.6, 1.1, fac);
	if (uRunes > 0.5 && vB > 0.24 && vB < 0.7) {
		float cell = floor(vS * 13.0); vec2 q = vec2((vB - 0.24) / 0.46, fract(vS * 13.0));
		float gl = texture2D(uB, q * vec2(0.22, 0.3) + vec2(cell * 0.173, cell * 0.311)).a;
		float on = 0.5 + 0.5 * sin(uT * 3.0 + cell * 1.7);
		if (gl < 0.1 && q.y > 0.15 && q.y < 0.85 && vS < 0.86) col = mix(col, vec3(3.2, 2.6, 1.4), 0.4 + 0.6 * on);
	}
	col = mix(col, vec3(5.0, 4.8, 4.2), smoothstep(uLen - 0.1, uLen, vS) * uFront);   // front blanc pendant la naissance
	gl_FragColor = vec4(col * uK, 1.0);
}`;
const FS_ENV = /* glsl */ `
uniform float uLen; uniform float uK; uniform vec3 cL;
varying float vS; varying float vB; varying float vF; varying vec3 vN; varying vec3 vV;
void main() {
	if (vS > uLen) discard;
	float f = 1.0 - abs(dot(normalize(vN), normalize(vV)));
	float a = pow(f, 1.6) * 0.75 + 0.12;
	gl_FragColor = vec4(cL * uK, a * uK);
}`;
const matLame = (v: Var) => new THREE.ShaderMaterial({vertexShader: VS_LAME, fragmentShader: FS_LAME, toneMapped: false, fog: false, side: THREE.DoubleSide,
	uniforms: {uB: {value: texBruit()}, uT: {value: 0}, uLen: {value: 1}, uK: {value: 1}, uCoeur: {value: v.coeur}, uRunes: {value: v.runes ? 1 : 0}, uFront: {value: 0},
		cC: {value: new THREE.Vector3(4.2, 4.0, 3.6)}, cM: {value: new THREE.Vector3(...v.cM)}, cL: {value: new THREE.Vector3(...v.cL)}}});
const matEnv = () => new THREE.ShaderMaterial({vertexShader: VS_LAME, fragmentShader: FS_ENV, toneMapped: false, fog: false, transparent: true, depthWrite: false, side: THREE.FrontSide, ...ADDITIF,
	uniforms: {uLen: {value: 1}, uK: {value: 1}, cL: {value: new THREE.Vector3(0.95, 0.62, 0.2)}}});

/** Ruban toujours face caméra tendu entre deux points (repère local) : lueur d'axe, halo de lame. */
const VS_AXE = /* glsl */ `
uniform vec3 uA; uniform vec3 uB2; uniform float uW; uniform float uX;
varying vec2 vQ; varying float vL;
void main() {
	vec3 a = (modelMatrix * vec4(uA, 1.0)).xyz, b = (modelMatrix * vec4(uB2, 1.0)).xyz;
	vec3 ax = b - a; float l = max(length(ax), 1e-4); ax /= l;
	float sc = length(modelMatrix[0].xyz);
	float ext = uX * sc;
	vec3 p = mix(a - ax * ext, b + ax * ext, position.y);
	vec3 tc = normalize(cameraPosition - p); vec3 sd = cross(ax, tc);
	sd = length(sd) < 1e-3 ? vec3(1.0, 0.0, 0.0) : normalize(sd);
	p += sd * position.x * uW * sc;
	vQ = vec2(position.x, position.y * (l + 2.0 * ext) - ext); vL = l;
	gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`;
const FS_AXE = /* glsl */ `
uniform vec3 uC; uniform float uO; uniform float uDur; uniform float uX; uniform float uEff;
varying vec2 vQ; varying float vL;
void main() {
	float x = vQ.x; float y = vQ.y;
	float bout = smoothstep(-uX, 0.0, y) * (1.0 - smoothstep(vL - uX * 0.3, vL + uX, y));
	float eff = mix(1.0, 1.0 - 0.75 * clamp(y / vL, 0.0, 1.0), uEff);
	float a = exp(-x * x * uDur / (eff * eff)) * bout;
	gl_FragColor = vec4(uC * uO, a * uO);
}`;
const PLAN_AXE = new THREE.PlaneGeometry(2, 1, 1, 8).translate(0, 0.5, 0);
const matAxe = (c: THREE.ColorRepresentation, w: number, dur: number, x = 0.3, eff = 1) => new THREE.ShaderMaterial({vertexShader: VS_AXE, fragmentShader: FS_AXE, toneMapped: false, fog: false,
	transparent: true, depthWrite: false, side: THREE.DoubleSide, ...ADDITIF,
	uniforms: {uA: {value: new THREE.Vector3()}, uB2: {value: new THREE.Vector3(0, 1, 0)}, uW: {value: w}, uX: {value: x}, uC: {value: new THREE.Color(c)}, uO: {value: 1}, uDur: {value: dur}, uEff: {value: eff}}});

/** Quad face caméra (étoile, anneau, lueur ronde) : mode 0 étoile à 4 (+4) branches, 1 anneau, 2 lueur douce. */
const VS_FACE = /* glsl */ `
uniform float uS; uniform float uRot;
varying vec2 vQ;
void main() {
	vec3 c = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
	float sc = length(modelMatrix[0].xyz);
	vec3 R = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), U = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
	float cs = cos(uRot), sn = sin(uRot); vec2 q = vec2(position.x * cs - position.y * sn, position.x * sn + position.y * cs);
	vQ = position.xy * 2.0;
	gl_Position = projectionMatrix * viewMatrix * vec4(c + (R * q.x + U * q.y) * uS * sc, 1.0);
}`;
const FS_FACE = /* glsl */ `
uniform vec3 uC; uniform float uO; uniform int uMode; uniform float uR; uniform float uW;
varying vec2 vQ;
void main() {
	vec2 q = vQ; float r = length(q), a = 0.0;
	if (uMode == 0) {
		a = exp(-r * r * 30.0) * 1.6 + exp(-abs(q.x) * 70.0) * exp(-abs(q.y) * 2.6) + exp(-abs(q.y) * 70.0) * exp(-abs(q.x) * 2.6);
		vec2 d = vec2(q.x + q.y, q.x - q.y) * 0.7071; a += 0.45 * (exp(-abs(d.x) * 80.0) * exp(-abs(d.y) * 6.0) + exp(-abs(d.y) * 80.0) * exp(-abs(d.x) * 6.0));
		a *= (1.0 - smoothstep(0.7, 1.0, r));
	} else if (uMode == 1) { float e = (r - uR) / uW; a = exp(-e * e) * (1.0 - smoothstep(0.92, 1.0, r)); }
	else { a = exp(-r * r * 5.0) * (1.0 - smoothstep(0.6, 1.0, r)); }
	gl_FragColor = vec4(uC * uO, a * uO);
}`;
const PLAN_FACE = new THREE.PlaneGeometry(1, 1);
const matFace = (mode: number, c: THREE.ColorRepresentation) => new THREE.ShaderMaterial({vertexShader: VS_FACE, fragmentShader: FS_FACE, toneMapped: false, fog: false,
	transparent: true, depthWrite: false, depthTest: true, ...ADDITIF,
	uniforms: {uS: {value: 1}, uRot: {value: 0}, uC: {value: new THREE.Color(c)}, uO: {value: 1}, uMode: {value: mode}, uR: {value: 0.6}, uW: {value: 0.05}}});
const Face: React.FC<{m: THREE.ShaderMaterial; p?: V3; s: number; o: number; rot?: number; r?: number; w?: number; ordre?: number}> = ({m, p = [0, 0, 0], s, o, rot = 0, r, w, ordre = 9}) => {
	if (o <= 0.003 || s <= 0.001) return null;
	m.uniforms.uS.value = s; m.uniforms.uO.value = o; m.uniforms.uRot.value = rot;
	if (r !== undefined) m.uniforms.uR.value = r; if (w !== undefined) m.uniforms.uW.value = w;
	return <mesh geometry={PLAN_FACE} material={m} position={p} renderOrder={ordre} frustumCulled={false} />;
};

/** Filament : tube fin le long d'une courbe, tiret lumineux qui défile ; `uLen` = part tracée. */
const VS_FIL = /* glsl */ `varying vec2 vU; void main() {vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);}`;
const FS_FIL = /* glsl */ `
uniform vec3 uC; uniform float uO; uniform float uT; uniform float uLen; uniform float uDeb;
varying vec2 vU;
void main() {
	if (vU.x > uLen || vU.x < uDeb) discard;
	float d = fract(vU.x * 3.0 - uT * 1.4);
	float a = (0.08 + 0.92 * smoothstep(0.0, 0.2, d) * (1.0 - smoothstep(0.2, 0.55, d))) * smoothstep(uDeb, uDeb + 0.06, vU.x) * (1.0 - smoothstep(uLen - 0.06, uLen, vU.x));
	gl_FragColor = vec4(uC * uO, a * uO);
}`;
const matFil = (c: THREE.ColorRepresentation) => new THREE.ShaderMaterial({vertexShader: VS_FIL, fragmentShader: FS_FIL, toneMapped: false, fog: false, transparent: true, depthWrite: false, side: THREE.DoubleSide, ...ADDITIF,
	uniforms: {uC: {value: new THREE.Color(c)}, uO: {value: 1}, uT: {value: 0}, uLen: {value: 1}, uDeb: {value: 0}}});
const helice = (v: Var, k: number, tours: number, phase: number) => {
	const pts: THREE.Vector3[] = [];
	for (let i = 0; i <= 90; i++) {const s = i / 90, a = phase + s * tours * Math.PI * 2, r = larg(Math.min(s, 0.97), v) * 1.22 + 0.05 * (1 - s); pts.push(new THREE.Vector3(Math.cos(a) * r, s * v.L * 0.96 + 0.05, Math.sin(a) * r * 0.85));}
	return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 180, 0.011 * k, 5, false);
};
const spirale = (R: number, tours: number, phase: number) => {
	const pts: THREE.Vector3[] = [];
	for (let i = 0; i <= 80; i++) {const s = i / 80, a = phase + s * tours * Math.PI * 2, r = R * (1 - s * 0.85); pts.push(new THREE.Vector3(Math.cos(a) * r, (s - 0.5) * 0.5, Math.sin(a) * r));}
	return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.022, 5, false);
};

/** Grains : points additifs (disque + petite croix), positions recalculées à chaque image. */
const VS_GRAIN = /* glsl */ `
attribute float aT; attribute float aA; uniform float uEch;
varying float vA;
void main() {vA = aA; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = aT * uEch / max(-mv.z, 0.1); gl_Position = projectionMatrix * mv;}`;
const FS_GRAIN = /* glsl */ `
uniform vec3 uC; varying float vA;
void main() {
	vec2 q = gl_PointCoord * 2.0 - 1.0; float r = length(q);
	float a = exp(-r * r * 9.0) * 1.3 + 0.7 * (exp(-abs(q.x) * 18.0) * exp(-abs(q.y) * 3.0) + exp(-abs(q.y) * 18.0) * exp(-abs(q.x) * 3.0));
	a *= (1.0 - smoothstep(0.75, 1.0, r));
	gl_FragColor = vec4(uC * mix(1.0, 1.6, exp(-r * r * 30.0)), a * vA);
}`;

// ---------------------------------------------------------------- grains : trajectoires déterministes
type Grain = {s: number; th: number; v: number; up: number; per: number; ph: number; t: number};
const N_FLOT = 46, N_CONV = 30, N_BURST = 26;

// ---------------------------------------------------------------- composant
export type EpeeProps = {
	/** secondes depuis la naissance (flash) : < 0 = condensation dans le poing (dès −0,45), 0…0,15 = la lame jaillit */ age: number;
	/** 0…1 : intensité générale (lumière, halo, éclat) ; 0 = éteinte */ force?: number;
	variante?: VarianteEpee;
	/** repère : `main` (objetD d'un Perso4 : la poignée traverse le poing) ou `lame` (origine = garde, lame vers +y : épée lancée) */ cadre?: "main" | "lame";
	/** degrés : 0 = lame perpendiculaire à l'avant-bras (prise d'épée classique, côté pouce), 90 = dans le prolongement du bras */ angle?: number;
	/** roulis de la lame autour de son axe (degrés) : présente le plat ou le tranchant */ roule?: number;
	/** torsion du poignet autour de l'avant-bras (degrés, cadre `main`) : penche la lame sur le côté (écarter la lame d'un visage) */ tourne?: number;
	/** longueur ×, lumière ponctuelle (≤ 18 près d'un visage), lumière qui projette ses ombres */ long?: number; lumiere?: number; ombre?: boolean;
	/** sans grains ni filaments (lointain, épées multiples) */ sobre?: boolean;
	/** temps absolu (facultatif, non utilisé : tout est animé par `age`) */ t?: number;
	/** a26 : 0…1 = la lame ramollit (elle raccourcit, s'affaisse, se tord, perd sa lumière) ; 0 = comme avant */ fonte?: number;
};
/** Repère de la lame dans le repère de la main (`cadre: "main"`) : rotation de `angle`, garde à 0,55 du point de la paume. */
export const matriceLameDansMain = (angle = 25, roule = 0, tourne = 0) => new THREE.Matrix4().makeRotationY(rad(tourne)).multiply(new THREE.Matrix4().makeRotationX(rad(90 + angle))).multiply(new THREE.Matrix4().makeRotationY(rad(roule))).multiply(new THREE.Matrix4().makeTranslation(0, 0.55, 0));

export const EpeeLumiere: React.FC<EpeeProps> = (p) => {
	const {age, variante = "etoile", cadre = "main", angle = 25, roule = 0, tourne = 0, long = 1, lumiere = 16, ombre = false, sobre = false} = p;
	const fonte = p.fonte ?? 0, force = (p.force ?? 1) * (1 - 0.9 * fonte * fonte);
	const v = VAR[variante];
	const {camera, size} = useThree();
	const M = useMemo(() => {
		const lame = matLame(v), env = matEnv();
		const axe = matAxe("#fff6e0", 0.05, 1.8, 0.15, 0.6), haloM = matAxe("#ffb84a", 0.55 * v.halo, 2.6, 0.6, 0.85), haloL = matAxe("#ff9a30", 1.3 * v.halo, 2.2, 1.2, 0.7);
		const garde = matFX({teintes: ["#ffffff", "#fff0b8", "#ffc23c"], coord: "facette", seuils: [0.38, 0.66], lumiere: [-0.4, 0.8, 0.5], emissif: [3.0, 1.9, 1.5], facettes: 0.3, bruit: {canal: 0, force: 0.12, monde: true}});
		const poignee = matFX({teintes: ["#fff4d0", "#ffd46a", "#d8962a"], coord: "facette", seuils: [0.4, 0.7], lumiere: [-0.4, 0.8, 0.5], emissif: [2.2, 1.5, 1.15], facettes: 0.35});
		const etoile = matFace(0, "#fff2c8"), anneau = matFace(1, "#ffe6a0"), anneau2 = matFace(1, "#fff0c0"), lueur = matFace(2, "#ffc860"), flash = matFace(2, "#fff8ea");
		const fils = [matFil("#ffe9a8"), matFil("#fff6d8"), matFil("#ffd27a")], filsN = [matFil("#fff1c0"), matFil("#ffdc8a")];
		const grains = new THREE.ShaderMaterial({vertexShader: VS_GRAIN, fragmentShader: FS_GRAIN, toneMapped: false, fog: false, transparent: true, depthWrite: false, ...ADDITIF, uniforms: {uC: {value: new THREE.Color(2.4, 1.9, 1.0)}, uEch: {value: 900}}});
		return {lame, env, axe, haloM, haloL, garde, poignee, etoile, anneau, anneau2, lueur, flash, fils, filsN, grains};
	}, [variante]);
	const G = useMemo(() => {
		const lame = geoLame(v), env = geoLame(v, 1.32, 1.9), coeurG = geoLame(v, 0.5, 1.5);
		const fils = Array.from({length: v.fil}, (_, i) => helice(v, 1, 1.3 + i * 0.3, (i / Math.max(1, v.fil)) * Math.PI * 2));
		const filsN = [spirale(1.15, 2.2, 0), spirale(1.0, 2.6, Math.PI)];
		const cristal = new THREE.OctahedronGeometry(1, 0), prisme = new THREE.CylinderGeometry(0.075, 0.09, 1, 6, 1);
		const r = alea(variante.length * 7 + 3);
		const flot: Grain[] = Array.from({length: N_FLOT}, () => ({s: 0.04 + r() * 0.92, th: r() * Math.PI * 2, v: 0.25 + r() * 0.5, up: 0.15 + r() * 0.45, per: 0.9 + r() * 0.9, ph: r(), t: 0.03 + r() * 0.05}));
		const conv: Grain[] = Array.from({length: N_CONV}, () => ({s: 0, th: r() * Math.PI * 2, v: 1.4 + r() * 1.4, up: (r() - 0.5) * 1.8, per: 0.25 + r() * 0.2, ph: r() * 0.12, t: 0.07 + r() * 0.06}));
		const burst: Grain[] = Array.from({length: N_BURST}, () => ({s: r() * 0.25, th: r() * Math.PI * 2, v: 3 + r() * 5, up: (r() - 0.3) * 1.2, per: 0.35 + r() * 0.35, ph: r() * 0.05, t: 0.05 + r() * 0.06}));
		const n = N_FLOT + N_CONV + N_BURST, geo = new THREE.BufferGeometry();
		geo.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3));
		geo.setAttribute("aT", new THREE.Float32BufferAttribute(new Float32Array(n), 1)); geo.setAttribute("aA", new THREE.Float32BufferAttribute(new Float32Array(n), 1));
		return {lame, env, coeurG, fils, filsN, cristal, prisme, flot, conv, burst, geo};
	}, [variante]);

	if (age < -0.45 || force <= 0.005) return null;
	const L = v.L;
	// ---------------- chronologie de la naissance
	const pre = k01(age, -0.45, 0);                         // condensation
	const len = (age < 0 ? 0 : sortie(k01(age, 0, 0.14))) * (1 - 0.5 * fonte);    // la lame jaillit (a26 : et raccourcit en fondant)
	const flashK = age < 0 ? 0 : Math.exp(-age * 9) * (1 - Math.exp(-age * 60));
	const tenu = k01(age, 0.1, 0.5);
	const pul = 1 + 0.05 * Math.sin(age * 7.3) + 0.03 * Math.sin(age * 17.1);
	const gonfle = age < 0 ? 0 : 1 + 0.18 * Math.exp(-age * 7) * Math.sin(Math.min(age, 0.6) * 18);
	const K = force * pul;
	// ---------------- matériaux de l'image
	M.lame.uniforms.uT.value = age; M.lame.uniforms.uLen.value = len * 1.001; M.lame.uniforms.uK.value = force * (1 + 0.6 * flashK); M.lame.uniforms.uFront.value = 1 - k01(age, 0.08, 0.22);
	M.env.uniforms.uLen.value = len; M.env.uniforms.uK.value = force * (0.38 + 0.6 * flashK);
	const yLen = L * len;
	for (const [m, o] of [[M.axe, 0.9], [M.haloM, 0.34], [M.haloL, 0.15]] as [THREE.ShaderMaterial, number][]) {
		m.uniforms.uA.value.set(0, 0.02, 0); m.uniforms.uB2.value.set(0, Math.max(0.01, yLen), 0); m.uniforms.uO.value = o * K * (1 + 1.5 * flashK);
	}
	regler(M.garde, {t: age, k: force}); regler(M.poignee, {t: age, k: force});
	M.grains.uniforms.uEch.value = size.height / (2 * Math.tan(rad((camera as THREE.PerspectiveCamera).fov ?? 40) / 2));
	// ---------------- grains (repère de la lame : garde à l'origine, lame vers +y)
	const P = G.geo.getAttribute("position") as THREE.BufferAttribute, T = G.geo.getAttribute("aT") as THREE.BufferAttribute, A = G.geo.getAttribute("aA") as THREE.BufferAttribute;
	let j = 0;
	const poser = (x: number, y: number, z: number, t: number, a: number) => {P.setXYZ(j, x, y, z); T.setX(j, t); A.setX(j, a); j++;};
	for (const g of G.flot) {
		if (sobre || len < 0.3) {poser(0, 0, 0, 0, 0); continue;}
		const u = ((age * 1 + g.ph * g.per) / g.per) % 1, s = Math.min(g.s, len * 0.98), w = larg(s, v) + 0.04;
		const th = g.th + u * 1.2, d = w + u * g.v;
		const tw = 0.6 + 0.4 * Math.sin(age * 23 + g.ph * 40);
		poser(Math.cos(th) * d, s * L + u * g.up + Math.sin(u * 6 + g.ph * 9) * 0.04, Math.sin(th) * d * 0.8, g.t * (1 - u * 0.6), Math.sin(Math.PI * u) * tw * K * tenu);
	}
	for (const g of G.conv) {
		const u = k01(age, -0.45 + g.ph, -0.02), a = g.th + u * 5 * (g.v > 1.6 ? 1 : -1), R = g.v * Math.pow(1 - u, 1.6);
		poser(Math.cos(a) * R, g.up * Math.pow(1 - u, 1.6) - 0.2, Math.sin(a) * R, g.t * (0.5 + u), u > 0 && u < 1 ? 1.5 * Math.sin(Math.PI * Math.min(1, u * 1.3)) * force : 0);
	}
	for (const g of G.burst) {
		const u = age < 0 ? 0 : k01(age, g.ph, g.ph + g.per), dist = g.v * (1 - Math.pow(1 - u, 2.2)) * 0.32;
		poser(Math.cos(g.th) * dist, g.s * L * 0.3 + g.up * dist, Math.sin(g.th) * dist, g.t * (1 - u), u > 0 && u < 1 ? (1 - u) * 1.3 * force : 0);
	}
	P.needsUpdate = true; T.needsUpdate = true; A.needsUpdate = true;
	// ---------------- filaments
	for (let i = 0; i < M.fils.length; i++) {const m = M.fils[i]; m.uniforms.uT.value = age + i * 0.3; m.uniforms.uLen.value = len * k01(age, 0.05 + i * 0.04, 0.4 + i * 0.05); m.uniforms.uDeb.value = 0; m.uniforms.uO.value = 0.7 * K;}
	for (let i = 0; i < 2; i++) {const m = M.filsN[i]; const u = k01(age, -0.38 + i * 0.05, 0.02); m.uniforms.uT.value = age * 2; m.uniforms.uLen.value = lis(Math.min(1, u * 1.6)); m.uniforms.uDeb.value = lis(k01(u, 0.55, 1)); m.uniforms.uO.value = 2.0 * force;}
	// ---------------- lumière
	const lum = lumiere * force * (age < 0 ? 0.6 * pre * pre : (0.45 + 0.55 * len) * (1 + 0.6 * flashK)) * pul;
	const filsNaissance = age < 0.05 && age > -0.42;
	const corps = (
		<group>
			{/* condensation : lueur qui se resserre dans le poing, spirales qui s'enroulent */}
			<group position={[0, 0.25, 0]}>
			{age < 0.12 && <Face m={M.lueur} s={mixN(3.2, 0.9, pre)} o={(0.25 + 0.9 * pre) * pre * force * (age < 0 ? 1 : 1 - age / 0.12)} />}
			{age < 0 && <Face m={M.etoile} s={0.3 + 0.9 * pre * pre} o={pre * pre * force} rot={age * 3} ordre={10} />}
			{filsNaissance && G.filsN.map((g, i) => <mesh key={i} geometry={g} material={M.filsN[i]} rotation={[0.4 * i, age * (9 + 3 * i), 0.3]} scale={1.25 - 0.4 * pre} renderOrder={8} />)}
			</group>
			{/* poignée, garde, pommeau : cristal de lumière */}
			{len > 0.02 && <group scale={Math.min(1, len * 3) * (age < 0.3 ? gonfle : 1)}>
				<mesh geometry={G.prisme} material={M.poignee} position={[0, -0.42, 0]} scale={[1, 0.84, 1]} />
				<mesh geometry={G.cristal} material={M.garde} position={[0, -0.9, 0]} scale={[0.11, 0.16, 0.11]} />
				{v.garde === "cristal" && <group scale={1.3}>
					{[-1, 1].map((c) => <mesh key={c} geometry={G.cristal} material={M.garde} position={[c * 0.36, 0.02, 0]} rotation={[0, 0, c * 1.33]} scale={[0.07, 0.36, 0.1]} />)}
					{[-1, 1].map((c) => <mesh key={"p" + c} geometry={G.cristal} material={M.garde} position={[c * 0.62, 0.1, 0]} rotation={[0, 0, c * 0.6]} scale={[0.045, 0.16, 0.06]} />)}
					<mesh geometry={G.cristal} material={M.garde} position={[0, 0.02, 0]} scale={[0.13, 0.15, 0.12]} />
				</group>}
				{v.garde === "ailes" && <>
					{[-1, 1].map((c) => <mesh key={c} geometry={G.cristal} material={M.garde} position={[c * 0.42, 0.14, 0]} rotation={[0, 0, c * 0.9]} scale={[0.06, 0.48, 0.09]} />)}
					{[-1, 1].map((c) => <mesh key={"b" + c} geometry={G.cristal} material={M.garde} position={[c * 0.3, -0.06, 0]} rotation={[0, 0, c * 1.9]} scale={[0.05, 0.28, 0.07]} />)}
					<mesh geometry={G.cristal} material={M.garde} position={[0, 0.0, 0]} scale={[0.16, 0.12, 0.14]} />
				</>}
				{v.garde === "etoile" && <mesh geometry={G.cristal} material={M.garde} position={[0, 0.0, 0]} scale={[0.22, 0.09, 0.09]} />}
			</group>}
			{/* lame */}
			{len > 0.005 && <group scale={[gonfle, 1, gonfle]} rotation={fonte > 0 ? [0.5 * fonte * Math.sin(age * 5), 1.2 * fonte, -1.15 * fonte + 0.07 * fonte * Math.sin(age * 9)] : [0, 0, 0]}>
				<mesh geometry={G.lame} material={M.lame} renderOrder={3} />
				<mesh geometry={G.env} material={M.env} renderOrder={6} />
				<mesh geometry={PLAN_AXE} material={M.axe} renderOrder={7} frustumCulled={false} />
				<mesh geometry={PLAN_AXE} material={M.haloM} renderOrder={6} frustumCulled={false} />
				<mesh geometry={PLAN_AXE} material={M.haloL} renderOrder={5} frustumCulled={false} />
				{!sobre && G.fils.map((g, i) => <mesh key={i} geometry={g} material={M.fils[i]} rotation={[0, age * (0.8 + i * 0.3) * (i % 2 ? -1 : 1), 0]} renderOrder={8} />)}
			</group>}
			{/* éclat de garde, flash, anneau */}
			{len > 0 && <Face m={M.etoile} p={[0, 0.03, 0]} s={(v.garde === "etoile" ? 1.5 : 1.3) * (1 + 2.2 * flashK) * (0.92 + 0.08 * Math.sin(age * 11))} o={0.85 * K * Math.min(1, len * 4)} rot={age * 0.4} ordre={10} />}
			<Face m={M.flash} p={[0, L * 0.12, 0]} s={2.2 + 1.6 * (1 - flashK)} o={0.75 * flashK * force} ordre={11} />
			{age >= 0 && age < 0.45 && <Face m={M.anneau} p={[0, 0.03, 0]} s={0.5 + 3.4 * sortie(age / 0.45)} r={0.9} w={0.04 + 0.05 * (1 - age / 0.45)} o={1.3 * (1 - age / 0.45) * force} ordre={10} />}
			{age >= 0.04 && age < 0.5 && <Face m={M.anneau2} p={[0, L * 0.98, 0]} s={0.3 + 1.8 * sortie((age - 0.04) / 0.46)} r={0.85} w={0.06} o={0.9 * (1 - (age - 0.04) / 0.46) * force} ordre={10} />}
			<points geometry={G.geo} material={M.grains} renderOrder={12} frustumCulled={false} />
			{lum > 0.05 && <pointLight position={[0, L * 0.38, 0]} color="#ffd690" intensity={lum} distance={16} decay={2} castShadow={ombre} shadow-mapSize-width={512} shadow-mapSize-height={512} shadow-bias={-0.004} />}
			{lum > 0.05 && <pointLight position={[0, L * 0.85, 0]} color="#ffe2a8" intensity={lum * 0.55 * len} distance={12} decay={2} />}
		</group>
	);
	const echelle = long;
	if (cadre === "lame") return <group scale={echelle} rotation={[0, rad(roule), 0]}>{corps}</group>;
	return <group rotation={[0, rad(tourne), 0]}><group rotation={[rad(90 + angle), 0, 0]}><group rotation={[0, rad(roule), 0]}><group position={[0, 0.55, 0]} scale={echelle}>{corps}</group></group></group></group>;
};
const mixN = (a: number, b: number, s: number) => a + (b - a) * s;

/** Épée posée dans le monde par une matrice : `m` = repère de la main (`cadre: "main"`, ex. `repereMain4(propsVif(…), -1)`) ou de la lame. */
export const EpeeMonde: React.FC<EpeeProps & {m: THREE.Matrix4}> = ({m, ...p}) => (
	<group matrixAutoUpdate={false} matrix={m}><EpeeLumiere {...p} /></group>
);
/** Épée lancée : repère de lame (pointe vers la cible) entre `de` et `vers`, `k` 0…1 d'avancement (rotation `roule` en degrés autour de l'axe). */
export const matriceVol = (de: V3, vers: V3, k: number, roule = 0): THREE.Matrix4 => {
	const a = new THREE.Vector3(...de), b = new THREE.Vector3(...vers), d = b.clone().sub(a).normalize();
	const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rad(roule)));
	return new THREE.Matrix4().compose(a.lerp(b, k), q, new THREE.Vector3(1, 1, 1));
};

// ---------------------------------------------------------------- traînée du coup
const VS_TR = /* glsl */ `attribute vec3 aQ; varying vec3 vQ; void main() {vQ = aQ; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);}`;
const FS_TR = /* glsl */ `
uniform sampler2D uB; uniform float uO; uniform float uT; uniform float uSil;
varying vec3 vQ; // x = âge relatif (0 = maintenant → 1 = queue), y = 0 bord intérieur → 1 bord d'attaque (pointe), z = vitesse
// Traînée FINE et ADDITIVE (17/12/2026, retour : « bande brun-orangé opaque ») : fil blanc au bord d'attaque, dégradé doré qui s'efface
// vite vers l'arrière, la bande s'amincit vers la queue jusqu'au seul fil ; rien de sombre (couleur claire, l'intensité fait le fondu).
void main() {
	float u = vQ.x; float y = vQ.y;
	float I;
	if (uSil > 0.5) {float e = 1.0 - abs(y * 2.0 - 1.0); I = pow(1.0 - u, 2.0) * pow(e, 1.2) * vQ.z; y = 0.7 + 0.3 * e;}
	else {
		float cut = 0.9 * pow(u, 0.55);                                  // la bande s'amincit vers la queue
		float bande = smoothstep(cut, min(cut + 0.35, 0.99), y);
		I = pow(1.0 - u, 3.0) * bande * (1.0 - smoothstep(0.985, 1.0, y)) * vQ.z;
	}
	float st = texture2D(uB, vec2(y * 2.5 + 0.13, u * 0.35 + uT * 0.05)).b; // stries de vitesse
	I *= 0.55 + 0.45 * smoothstep(0.35, 0.7, st);
	float fil = smoothstep(0.86, 0.97, y) * (1.0 - u * 0.6);
	vec3 c = mix(vec3(1.9, 1.35, 0.55), vec3(2.6, 2.2, 1.5), smoothstep(0.5, 0.9, y));
	c = mix(c, vec3(3.4, 3.3, 3.0), fil);
	gl_FragColor = vec4(c * uO, clamp(I * (0.75 + 0.6 * fil), 0.0, 1.0) * uO);
}`;
const NT = 24, NE = 16;
/** Arc lumineux d'un coup d'épée, en monde. `histoire(dt)` = repère de la main (ou de la lame si `cadre: "lame"`) il y a `dt` s ;
 *  l'arc couvre `duree` s (0,2 par défaut), bande de 0,25 × la lame au plus, qui s'amincit vers la queue, étincelles semées dessus, et ne se dessine que là où la pointe va vite (> ~5 unités/s) : rien quand l'épée est tenue. */
export const TraineeEpee: React.FC<{histoire: (dt: number) => THREE.Matrix4; t: number; variante?: VarianteEpee; angle?: number; roule?: number; long?: number; cadre?: "main" | "lame"; duree?: number; force?: number; forme?: "arc" | "sillage"; tourne?: number}> = (p) => {
	const {histoire, t, variante = "etoile", angle = 25, roule = 0, long = 1, cadre = "main", duree = 0.2, force = 1} = p;
	const {camera, size} = useThree();
	const sillage = (p.forme ?? (cadre === "lame" ? "sillage" : "arc")) === "sillage";
	const v = VAR[variante];
	const R = useMemo(() => {
		const geo = new THREE.BufferGeometry(), n = NT * 2;
		geo.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3));
		geo.setAttribute("aQ", new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3));
		const idx: number[] = []; for (let i = 0; i < NT - 1; i++) {const a = i * 2; idx.push(a, a + 1, a + 3, a, a + 3, a + 2);} geo.setIndex(idx);
		const mat = new THREE.ShaderMaterial({vertexShader: VS_TR, fragmentShader: FS_TR, toneMapped: false, fog: false, transparent: true, depthWrite: false, side: THREE.DoubleSide, ...ADDITIF,
			uniforms: {uB: {value: texBruit()}, uO: {value: 1}, uT: {value: 0}, uSil: {value: 0}}});
		const r = alea(77), sem = Array.from({length: NE}, (_, j) => ({i: 1 + Math.floor((j / NE) * (NT - 3)), d: new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(), v: 0.25 + r() * 0.6, t: 0.035 + r() * 0.04, y: 0.85 + r() * 0.2}));
		const geoE = new THREE.BufferGeometry();
		geoE.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(NE * 3), 3));
		geoE.setAttribute("aT", new THREE.Float32BufferAttribute(new Float32Array(NE), 1)); geoE.setAttribute("aA", new THREE.Float32BufferAttribute(new Float32Array(NE), 1));
		const matE = new THREE.ShaderMaterial({vertexShader: VS_GRAIN, fragmentShader: FS_GRAIN, toneMapped: false, fog: false, transparent: true, depthWrite: false, ...ADDITIF, uniforms: {uC: {value: new THREE.Color(2.8, 2.3, 1.3)}, uEch: {value: 900}}});
		return {geo, mat, sem, geoE, matE};
	}, []);
	const loc = cadre === "main" ? matriceLameDansMain(angle, roule, p.tourne ?? 0) : new THREE.Matrix4().makeRotationY(rad(roule));
	const L = v.L * long;
	const P = R.geo.getAttribute("position") as THREE.BufferAttribute, Q = R.geo.getAttribute("aQ") as THREE.BufferAttribute;
	const pts: {a: THREE.Vector3; b: THREE.Vector3}[] = [];
	for (let i = 0; i < NT; i++) {
		const dt = (i / (NT - 1)) * duree, m = histoire(dt).clone().multiply(loc);
		const W = v.wMax * long * 2.2;
		pts.push(sillage ? {a: new THREE.Vector3(-W, L * 0.55, 0).applyMatrix4(m), b: new THREE.Vector3(W, L * 0.55, 0).applyMatrix4(m)} : {a: new THREE.Vector3(0, L * 0.77, 0).applyMatrix4(m), b: new THREE.Vector3(0, L * 1.02, 0).applyMatrix4(m)});
	}
	let max = 0;
	for (let i = 0; i < NT; i++) {
		const j = Math.min(NT - 1, i + 1), k = Math.max(0, i - 1), vit = pts[j].b.distanceTo(pts[k].b) / ((j - k) * duree / (NT - 1));
		const z = k01(vit, 5, 16); max = Math.max(max, z);
		P.setXYZ(i * 2, pts[i].a.x, pts[i].a.y, pts[i].a.z); P.setXYZ(i * 2 + 1, pts[i].b.x, pts[i].b.y, pts[i].b.z);
		Q.setXYZ(i * 2, i / (NT - 1), 0, z); Q.setXYZ(i * 2 + 1, i / (NT - 1), 1, z);
	}
	P.needsUpdate = true; Q.needsUpdate = true; R.geo.computeBoundingSphere();
	// étincelles semées le long de l'arc : nées au passage de la pointe, elles dérivent et s'éteignent avec la traînée
	const EP = R.geoE.getAttribute("position") as THREE.BufferAttribute, ET = R.geoE.getAttribute("aT") as THREE.BufferAttribute, EA = R.geoE.getAttribute("aA") as THREE.BufferAttribute;
	R.sem.forEach((e, j) => {
		const q = pts[e.i], u = e.i / (NT - 1), z = Q.getZ(e.i * 2), pos = q.a.clone().lerp(q.b, e.y).addScaledVector(e.d, e.v * u * 1.2);
		EP.setXYZ(j, pos.x, pos.y - 0.6 * u * u, pos.z); ET.setX(j, e.t * (1 - u * 0.5)); EA.setX(j, Math.pow(1 - u, 1.5) * z * (0.6 + 0.4 * Math.sin(t * 40 + j * 2.3)));
	});
	EP.needsUpdate = true; ET.needsUpdate = true; EA.needsUpdate = true;
	R.matE.uniforms.uEch.value = size.height / (2 * Math.tan(rad((camera as THREE.PerspectiveCamera).fov ?? 40) / 2));
	R.mat.uniforms.uO.value = force; R.mat.uniforms.uT.value = t; R.mat.uniforms.uSil.value = sillage ? 1 : 0;
	if (max < 0.01) return null;
	return <><mesh geometry={R.geo} material={R.mat} renderOrder={6} frustumCulled={false} />{!sillage && <points geometry={R.geoE} material={R.matE} renderOrder={12} frustumCulled={false} />}</>;
};
