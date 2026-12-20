// « La minute grise » (v07, ville-absurde, 19/12/2026) : décor de référence. Une ville de pisé pastel coupée net en deux par la LIGNE
// (plan x = 0 local) : côté jour x < 0 (plein soleil, ciel bleu), côté nuit x > 0 (clair de lune, ciel étoilé, grosse lune, fenêtres et
// réverbères allumés, rosée qui scintille). Une rue court pile sur la ligne (bande de laiton au milieu de la chaussée) jusqu'à la place
// de la TOUR de l'horloge, posée à cheval sur la ligne (cadran coupé en deux, serrures soleil / lune, porte du jour à l'ouest, porte
// de la nuit à l'est, fenêtre allumée en haut côté nuit ; dedans : deux escaliers, salle du haut au mécanisme, ligne au plancher).
// Intérieurs de la maison de Léo et papi (cuisine, salon, chambre) posés loin côté jour (`zone: "maison"`).
//
// JOUR / NUIT dans la même image : `JourNuitGlobal` patche toutes les matières de la scène (onBeforeCompile chaîné, comme
// `EauGlobale` du « Mur d'eau ») : au-delà de la ligne, le soleil d'Eclairage4 devient un clair de lune bleu (même direction, donc
// mêmes ombres), l'hémisphère s'éteint en bleu nuit, la brume vire au bleu, les projecteurs de personnage prennent une teinte lavande ;
// les lumières ponctuelles (fenêtres, réverbères, lanternes) et les émissifs ne sont pas touchés. Les matières de personnage
// (`userData.perso4` de Perso4) ont leurs propres forces (visage lisible côté nuit). `gris` 0…1 = minute grise : les deux côtés
// convergent vers une même aube grise rosée. Le ciel (`CielMG`) est un dôme coupé selon la direction.
import React, {useLayoutEffect, useMemo} from "react";
import * as THREE from "three";
import {useFrame, useThree} from "@react-three/fiber";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type {V3} from "./Decor4";
import type {Eclairage4Props} from "./Eclairage4";
import {ADDITIF, Collines, Faisceau, Halo, Lot, Maillages, Point, Poussiere, Rayon, boite, cylindre, murPerce} from "./Archi4";
import {alea, nuance, toile} from "./Tex4";
import {ardoises, bois2, dalles2, damier2, enduit, matJeu, matLumi, matUni, pierre2, tuiles} from "./Mat4";
import {Balancier, Cloche, Engrenage} from "../../../../bibliotheque/three/objets/Horlogerie";

const rad = THREE.MathUtils.degToRad;
const cl = THREE.MathUtils.clamp;

// ================================================================ repères (coordonnées LOCALES ; origine `MG.O` en monde)
const TZ = -124; // centre de la tour
export const MG = {
	O: [-20000, 0, 0] as V3,
	/** la rue de la ligne : façades à |x| = 13, trottoirs de |x| 9,4 à 13 (hauts de 0,35), chaussée de z −96 à +300 */
	rue: {facade: 13, trottoir: 9.4, z0: -96, z1: 300},
	/** place de la tour (centre, rayon pavé) */ place: [0, 0, TZ] as V3, rPlace: 36,
	/** tour : carrée 24 × 24 (x ±12, z −136 → −112, face avant z = −112 tournée vers la rue), murs de 1,4 ; plancher de la salle du
	 *  haut à y 18, plafond 33, beffroi 33,8 → 45, toit → 63, flèche → 69 */
	tour: {c: [0, 0, TZ] as V3, demi: 12, ep: 1.4, sol2: 18, plafond: 33, beffroi: 45, toit: 63},
	/** cadran (centre, sur la face avant), rayon */ cadran: [0, 25.5, -111.9] as V3, rCadran: 5.2,
	/** trous de remontage dorés sur le cadran : soleil (côté jour) et lune (côté nuit) */ serrureSoleil: [-1.9, 22.9, -111.78] as V3, serrureLune: [1.9, 22.9, -111.78] as V3,
	/** portes (pied de l'ouverture, sur la face) : jour à l'ouest, nuit à l'est ; devant chacune, côté dehors */
	porteJour: [-12, 0, -130.5] as V3, porteNuit: [12, 0, -130.5] as V3, devantPorteJour: [-16, 0, -130.5] as V3, devantPorteNuit: [16, 0, -130.5] as V3,
	/** fenêtre allumée tout en haut côté nuit (centre de l'ouverture, face avant) et sa jumelle sombre côté jour ; `fenetreHautDedans` =
	 *  où se tient la vieille dame (sol de la salle du haut, derrière la fenêtre, face à +z) */
	fenetreHaut: [8.2, 24.6, -112] as V3, fenetreHautJour: [-8.2, 24.6, -112] as V3, fenetreHautDedans: [8.2, 18, -114.6] as V3,
	/** dedans : escalier du jour (volée A le long du mur ouest, de z −128,2 à −116,4, y 0 → 11 ; palier avant-gauche ; volée B le long
	 *  du mur avant, x −7 → −0,5, y 11 → 18) et escalier de la nuit en miroir ; `bas…`/`haut…` = pied et arrivée */
	escJour: {bas: [-9.1, 0, -127.6] as V3, palier: [-8.8, 11, -114.9] as V3, haut: [-1.2, 18, -118.2] as V3},
	escNuit: {bas: [9.1, 0, -127.6] as V3, palier: [8.8, 11, -114.9] as V3, haut: [1.2, 18, -118.2] as V3},
	/** salle du haut : mécanisme (bâti sur pieds, centre), place libre en travers de la ligne pour un corps couché (z ≈ −119,5) */
	mecanisme: [0, 18, -126] as V3, couche: [0, 18, -120] as V3, fenetreJourDedans: [-11.3, 24.5, -124] as V3, fenetreLuneDedans: [11.3, 24.5, -124] as V3,
	/** dehors */
	leoLigne: [-2.4, 0, -58] as V3, luneLigne: [2.4, 0, -58] as V3, maireLigne: [0, 0.36, 120] as V3,
	maisonLeo: [-13, 0, 24] as V3, facade3a: [-13, 0, 78] as V3, muretCoq: [22, 3.62, 150] as V3,
	/** intérieurs (zone "maison"), chacun à son origine locale (côté jour, loin de tout) */
	cuisine: {O: [-4000, 0, 0] as V3, W: 28, D: 22, H: 11, table: [1, 0, 2] as V3, bol: [-0.6, 3.0, 1.6] as V3, chaisePapi: [-0.6, 0, -0.6] as V3,
		frigo: [9.5, 0, -9.4] as V3, buffet: [12.4, 0, 3.0] as V3, cadre: [12.2, 3.4, 3.0] as V3, marche: [-10.6, 1.4, -6.4] as V3},
	salon: {O: [-4000, 0, 120] as V3, W: 28, D: 22, H: 11, fauteuil: [-6, 0, -5.6] as V3, telephone: [-11.8, 3.0, -4.6] as V3, maman: [-10.4, 0, -1.6] as V3,
		table: [5.5, 0, 2.5] as V3, assiette: [4.2, 3.0, 1.6] as V3},
	chambre: {O: [-4000, 0, 240] as V3, W: 20, D: 18, H: 10, lit: [-5.2, 0, -2.0] as V3, tableNuit: [-0.6, 2.35, -6.6] as V3},
};

// ================================================================ jour / nuit : patch global des matières
/** Réglages de la coupure (couleurs LINÉAIRES, multiplicateurs de la lumière de jour d'Eclairage4). */
const lin = (r: number, g: number, b: number) => new THREE.Color().setRGB(r, g, b, THREE.LinearSRGBColorSpace);
export const JN = {
	/** décor côté nuit : soleil → lune, hémisphère → ciel de nuit, projecteurs de personnage → lavande */
	solN: lin(0.075, 0.11, 0.30), ambN: lin(0.07, 0.10, 0.27), spotN: lin(0.55, 0.62, 1.0),
	/** personnages côté nuit (visage lisible) */
	pSolN: lin(0.24, 0.29, 0.55), pAmbN: lin(0.34, 0.38, 0.62), pSpotN: lin(0.78, 0.82, 1.18),
	/** minute grise (les deux côtés) */
	solG: lin(0.22, 0.2, 0.23), ambG: lin(0.74, 0.67, 0.76), pSolG: lin(0.45, 0.41, 0.45), pAmbG: lin(0.8, 0.74, 0.82),
	brumeN: "#16224e", brumeG: "#b9a9b4",
	/** lumière ambiante gardée dans le volume intérieur de la tour (le dedans reste sombre ; personnages un peu plus) */
	dedans: 0.42, pDedans: 0.75,
};
const J = {
	uJnOn: {value: 0}, uJnX: {value: 0}, uJnFondu: {value: 0.05}, uJnT: {value: 0}, uJnGris: {value: 0}, uJnRosee: {value: 1}, uJnO: {value: new THREE.Vector3()},
	uJnSolN: {value: JN.solN.clone()}, uJnAmbN: {value: JN.ambN.clone()}, uJnSpotN: {value: JN.spotN.clone()}, uJnSolG: {value: JN.solG.clone()}, uJnAmbG: {value: JN.ambG.clone()},
	uJnPSolN: {value: JN.pSolN.clone()}, uJnPAmbN: {value: JN.pAmbN.clone()}, uJnPSpotN: {value: JN.pSpotN.clone()}, uJnPSolG: {value: JN.pSolG.clone()}, uJnPAmbG: {value: JN.pAmbG.clone()},
	uJnBrumeN: {value: new THREE.Color(JN.brumeN)}, uJnBrumeG: {value: new THREE.Color(JN.brumeG)},
	uJnBoiteA: {value: new THREE.Vector3()}, uJnBoiteB: {value: new THREE.Vector3()}, uJnDedans: {value: JN.dedans}, uJnPDedans: {value: JN.pDedans},
	uJnAbriA: {value: new THREE.Vector3(1e9, 1e9, 1e9)}, uJnAbriB: {value: new THREE.Vector3(1e9, 1e9, 1e9)},
};
const JN_GLSL = /* glsl */ `
uniform float uJnOn; uniform float uJnX; uniform float uJnFondu; uniform float uJnT; uniform float uJnGris; uniform float uJnRosee; uniform vec3 uJnO;
uniform vec3 uJnSolN; uniform vec3 uJnAmbN; uniform vec3 uJnSpotN; uniform vec3 uJnSolG; uniform vec3 uJnAmbG;
uniform vec3 uJnPSolN; uniform vec3 uJnPAmbN; uniform vec3 uJnPSpotN; uniform vec3 uJnPSolG; uniform vec3 uJnPAmbG;
uniform vec3 uJnBrumeN; uniform vec3 uJnBrumeG; uniform vec3 uJnBoiteA; uniform vec3 uJnBoiteB; uniform float uJnDedans; uniform float uJnPDedans; uniform vec3 uJnAbriA; uniform vec3 uJnAbriB;
varying vec3 vJnW; varying vec3 vJnN;
float jnNuit() { return uJnOn * smoothstep(-uJnFondu, uJnFondu, vJnW.x - uJnX); }
vec3 jnK(vec3 n, vec3 g) { return mix(mix(vec3(1.0), n, jnNuit()), g, uJnGris * uJnOn); }
float jnBoite(vec3 a, vec3 b) { vec3 p = vJnW; return step(a.x, p.x) * step(p.x, b.x) * step(a.y, p.y) * step(p.y, b.y) * step(a.z, p.z) * step(p.z, b.z); }
float jnDans() { return uJnOn * jnBoite(uJnBoiteA, uJnBoiteB); }
float jnH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float jnPerles(vec2 q, float lv) {
	float c = exp2(lv); vec2 u = q / c, id = floor(u), f = fract(u) - 0.5;
	float h = jnH(id + lv * 13.7);
	vec2 o = vec2(jnH(id + 3.1), jnH(id + 7.7)) - 0.5;
	float d = length(f - o * 0.55);
	float tw = 0.2 + 0.8 * pow(0.5 + 0.5 * sin(uJnT * (1.5 + h * 45.0) + h * 900.0), 8.0);
	return step(h, mix(0.10, 0.009, smoothstep(-3.0, 1.0, lv))) * smoothstep(0.26, 0.04, d) * tw;
}
vec3 jnRosee(vec3 N) {
	vec2 q = vJnW.xz - uJnO.xz;
	float fw = max(length(fwidth(q)), 1e-5);
	float l = log2(max(fw * 6.0, 0.035)), l0 = floor(l), a = fract(l);
	float s = mix(jnPerles(q, l0), jnPerles(q, l0 + 1.0), a);
	float up = smoothstep(0.4, 0.8, N.y);
	return vec3(0.78, 0.88, 1.0) * s * up * 3.2 * uJnRosee * jnNuit() * (1.0 - 0.7 * uJnGris) * (1.0 - jnDans()) * (1.0 - jnBoite(uJnAbriA, uJnAbriB)) * smoothstep(480.0, 300.0, length(q)) * smoothstep(0.4, 0.6, vJnW.x - uJnX);
}
`;
const LFB = THREE.ShaderChunk.lights_fragment_begin
	.replace("getDirectionalLightInfo( directionalLight, directLight );", "getDirectionalLightInfo( directionalLight, directLight ); directLight.color *= jnSol;")
	.replace("getSpotLightInfo( spotLight, geometryPosition, directLight );", "getSpotLightInfo( spotLight, geometryPosition, directLight ); directLight.color *= jnSpot;");
const TYPES = (m: THREE.Material) => {
	const a = m as unknown as Record<string, boolean>;
	return a.isMeshStandardMaterial || a.isMeshPhysicalMaterial || a.isMeshBasicMaterial || a.isMeshLambertMaterial || a.isMeshPhongMaterial || a.isMeshToonMaterial;
};
const patcherJN = (m: THREE.Material, perso: boolean) => {
	if (m.userData.jn || !TYPES(m)) return;
	m.userData.jn = perso ? "p" : "d";
	const avant = m.onBeforeCompile, cle = m.customProgramCacheKey;
	m.onBeforeCompile = function (sh, r) {
		avant.call(this, sh, r);
		Object.assign(sh.uniforms, J);
		sh.vertexShader = "varying vec3 vJnW; varying vec3 vJnN;\n" + sh.vertexShader.replace("#include <project_vertex>", `#include <project_vertex>
		{vec4 w = vec4(transformed, 1.0); vec3 n = normal;
		#ifdef USE_INSTANCING
		w = instanceMatrix * w; n = mat3(instanceMatrix) * n;
		#endif
		vJnW = (modelMatrix * w).xyz; vJnN = mat3(modelMatrix) * n;}`);
		sh.fragmentShader = (perso ? "#define JN_PERSO\n" : "") + JN_GLSL + sh.fragmentShader
			.replace("#include <lights_fragment_begin>", `
			float jnM = jnNuit(); float jnI = jnDans();
			vec3 jnNn = length(vJnN) > 1e-4 ? normalize(vJnN) : vec3(0.0, 1.0, 0.0);
			#ifdef JN_PERSO
			vec3 jnSol = jnK(uJnPSolN, uJnPSolG); vec3 jnAmb = jnK(uJnPAmbN, uJnPAmbG) * mix(1.0, uJnPDedans, jnI); vec3 jnSpot = mix(vec3(1.0), uJnPSpotN, jnM * (1.0 - 0.5 * uJnGris));
			#else
			vec3 jnSol = jnK(uJnSolN, uJnSolG); vec3 jnAmb = jnK(uJnAmbN, uJnAmbG) * mix(1.0, uJnDedans, jnI); vec3 jnSpot = mix(vec3(1.0), uJnSpotN, jnM * (1.0 - 0.5 * uJnGris));
			totalEmissiveRadiance += jnRosee(jnNn);
			#endif
			${LFB}`)
			.replace("#include <lights_fragment_end>", `
			#if defined( RE_IndirectDiffuse )
			irradiance *= jnAmb; iblIrradiance *= jnAmb;
			#endif
			#if defined( RE_IndirectSpecular )
			radiance *= jnAmb;
			#endif
			#include <lights_fragment_end>`)
			.replace("#include <fog_fragment>", `
			#ifdef USE_FOG
			#ifdef FOG_EXP2
			float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
			#else
			float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
			#endif
			vec3 jnFC = mix(mix(fogColor, uJnBrumeN, jnNuit()), uJnBrumeG, uJnGris * uJnOn);
			gl_FragColor.rgb = mix( gl_FragColor.rgb, jnFC, fogFactor );
			#endif`);
	};
	m.customProgramCacheKey = () => `jn${perso ? "p" : "d"}-` + cle.call(m);
	m.needsUpdate = true;
};
const parcourir = (o: THREE.Object3D, perso: boolean) => {
	const p = perso || !!o.userData?.perso4;
	const m = (o as THREE.Mesh).material;
	if (m) (Array.isArray(m) ? m : [m]).forEach((x) => patcherJN(x, p));
	for (const c of o.children) parcourir(c, p);
};
/** À poser une fois dans la scène (le lieu le fait) : coupe jour / nuit au plan x = `x` (monde), `gris` 0…1, `rosee` (force). */
/** `boite` = volume intérieur (lumière ambiante réduite, pas de rosée) ; `abri` = volume couvert (pas de rosée seulement). Coordonnées monde. */
export const JourNuitGlobal: React.FC<{t: number; x: number; O: V3; gris?: number; rosee?: number; boite?: [V3, V3]; abri?: [V3, V3]}> = ({t, x, O, gris = 0, rosee = 1, boite, abri}) => {
	const {scene} = useThree();
	const regler = () => {
		J.uJnOn.value = 1; J.uJnX.value = x; J.uJnT.value = t; J.uJnGris.value = cl(gris, 0, 1); J.uJnRosee.value = rosee; J.uJnO.value.set(...O);
		if (boite) {J.uJnBoiteA.value.set(...boite[0]); J.uJnBoiteB.value.set(...boite[1]);} else {J.uJnBoiteA.value.set(1e9, 1e9, 1e9); J.uJnBoiteB.value.set(1e9, 1e9, 1e9);}
		if (abri) {J.uJnAbriA.value.set(...abri[0]); J.uJnAbriB.value.set(...abri[1]);} else {J.uJnAbriA.value.set(1e9, 1e9, 1e9); J.uJnAbriB.value.set(1e9, 1e9, 1e9);}
		parcourir(scene, false);
	};
	useLayoutEffect(() => {regler(); return () => {J.uJnOn.value = 0;};});
	useFrame(regler);
	return null;
};

// ================================================================ ciel : dôme coupé (jour bleu / nuit étoilée + grosse lune / minute grise)
const CIEL_V = `varying vec3 vW; void main() {vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;}`;
const CIEL_F = /* glsl */ `varying vec3 vW;
uniform float uJnX; uniform float uJnGris; uniform float uJnT; uniform float uDist;
uniform vec3 uSoleil; uniform vec3 uLune; uniform float uLuneR;
uniform vec3 uJZ; uniform vec3 uJH; uniform vec3 uNZ; uniform vec3 uNH; uniform vec3 uGZ; uniform vec3 uGH; uniform vec3 uSol;
float h2(vec2 p) {return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);}
float bruit(vec2 p) {vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
	return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y);}
vec4 lune(vec3 v, float pale) {
	vec3 L = normalize(uLune); float m = dot(v, L);
	vec3 X = normalize(cross(L, vec3(0.0, 1.0, 0.0))), Y = cross(X, L);
	vec2 q = vec2(dot(v, X), dot(v, Y)) / uLuneR;
	float r = length(q);
	float disque = smoothstep(1.0, 0.985, r) * step(0.0, m);
	float cr = 0.0;
	cr += smoothstep(0.30, 0.26, length(q - vec2(-0.32, 0.28))) * 0.8;
	cr += smoothstep(0.20, 0.17, length(q - vec2(0.36, 0.38))) * 0.7;
	cr += smoothstep(0.38, 0.33, length(q - vec2(0.22, -0.30))) * 0.75;
	cr += smoothstep(0.14, 0.11, length(q - vec2(-0.45, -0.25))) * 0.6;
	cr += smoothstep(0.11, 0.09, length(q - vec2(0.05, 0.05))) * 0.5;
	cr += smoothstep(0.55, 0.2, length(q - vec2(-0.1, 0.1))) * 0.25 * bruit(q * 4.0);
	float bord = 1.0 - 0.28 * pow(min(r, 1.0), 3.0);
	vec3 c = vec3(1.0, 0.96, 0.84) * mix(1.75, 0.8, pale) * bord * (1.0 - 0.34 * clamp(cr, 0.0, 1.0));
	float mm = max(m, 0.0);
	vec3 halo = vec3(0.45, 0.55, 1.0) * (0.5 * pow(mm, 2200.0) + 0.14 * pow(mm, 160.0)) * (1.0 - pale * 0.6);
	return vec4(c * disque + halo * (1.0 - disque), disque);
}
void main() {
	vec3 C = cameraPosition, v = normalize(vW - C);
	float xs = C.x + v.x * uDist - uJnX;
	float fw = max(fwidth(xs), 1e-3);
	float m = smoothstep(-fw, fw, xs);
	float y = v.y, yy = pow(smoothstep(-0.02, 0.7, y), 0.5);
	// jour : dégradé, halo du soleil
	vec3 S = normalize(uSoleil); float s = max(dot(v, S), 0.0);
	float as_ = sqrt(max(2.0 * (1.0 - s), 0.0)), dsq = smoothstep(0.046, 0.043, as_);
	vec3 jour = mix(uJH, uJZ, yy) + vec3(1.0, 0.8, 0.45) * (pow(s, 8.0) * 0.14 + exp(-as_ / 0.1) * 0.3 + exp(-max(as_ - 0.044, 0.0) / 0.012) * 0.9 * (1.0 - dsq));
	jour = mix(jour, vec3(1.0, 0.93, 0.62) * (3.2 - 0.8 * smoothstep(0.0, 0.044, as_)), dsq);
	// nuit : dégradé, voie lactée, étoiles, lune
	vec3 nuit = mix(uNH, uNZ, yy);
	vec3 nb = normalize(vec3(0.75, 0.62, 0.12)); float bande = exp(-pow(dot(v, nb) / 0.16, 2.0));
	vec2 ga = vec2(atan(v.z, v.x) * 3.0, y * 4.0);
	float nuage = bruit(ga * 2.5 + 3.0) * bruit(ga * 7.0 + 1.3);
	nuit += vec3(0.13, 0.11, 0.26) * bande * (0.15 + 0.85 * nuage * nuage * 1.6) * smoothstep(0.0, 0.2, y);
	float hauteur = smoothstep(0.02, 0.22, y);
	vec2 g = floor(vec2(atan(v.z, v.x) * 300.0, y * 480.0)); float e = h2(g);
	nuit += vec3(0.85, 0.9, 1.0) * step(0.992, e) * hauteur * (0.7 + 1.8 * step(0.9985, e)) * (0.6 + 0.4 * sin(uJnT * 3.0 + e * 500.0)) * (1.0 + bande);
	vec2 g2 = vec2(atan(v.z, v.x) * 70.0, y * 110.0), c2 = floor(g2), f2 = fract(g2) - 0.5; float e2 = h2(c2 + 0.37);
	float ast = step(0.978, e2) * hauteur * smoothstep(0.24, 0.0, length(f2)) ;
	float croix = step(0.985, e2) * hauteur * (smoothstep(0.06, 0.0, abs(f2.x)) * smoothstep(0.5, 0.0, abs(f2.y)) + smoothstep(0.06, 0.0, abs(f2.y)) * smoothstep(0.5, 0.0, abs(f2.x))) * step(0.993, e2);
	nuit += vec3(1.0, 0.95, 0.85) * (ast * 1.6 + croix * 1.4) * (0.75 + 0.25 * sin(uJnT * 2.0 + e2 * 300.0));
	vec4 Ln = lune(v, 0.0); nuit = nuit * (1.0 - Ln.a) + Ln.rgb;
	// minute grise : aube grise rosée, soleil et lune pâles
	vec4 Lg = lune(v, 0.85); vec3 gris = (mix(uGH, uGZ, yy) + vec3(1.0, 0.92, 0.9) * (pow(s, 40.0) * 0.18 + smoothstep(0.9993, 0.9996, s) * 0.55)) * (1.0 - 0.6 * Lg.a) + Lg.rgb * 0.55;
	vec3 c = mix(jour, nuit, m);
	c = mix(c, gris, uJnGris * (0.82 + 0.18 * exp(-abs(xs) / 200.0)));
	c = mix(c, mix(mix(mix(uJH, uNH, m), uGH, uJnGris), uSol, 0.15), smoothstep(0.0, -0.06, y));
	gl_FragColor = vec4(c, 1.0);
}`;
/** Soleil et lune dessinés par défaut (cadrés pour la carte postale : soleil en haut à gauche, lune en haut à droite). */
export const SOLEIL_CIEL: V3 = [-0.17, 0.185, -0.968], LUNE_CIEL: V3 = [0.16, 0.18, -0.97];
export const CielMG: React.FC<{soleil?: V3; lune?: V3; luneR?: number}> = ({soleil = SOLEIL_CIEL, lune = LUNE_CIEL, luneR = 0.062}) => {
	const m = useMemo(() => new THREE.ShaderMaterial({vertexShader: CIEL_V, fragmentShader: CIEL_F, side: THREE.BackSide, depthWrite: false, fog: false,
		uniforms: {uJnX: J.uJnX, uJnGris: J.uJnGris, uJnT: J.uJnT, uDist: {value: 650}, uSoleil: {value: new THREE.Vector3()}, uLune: {value: new THREE.Vector3()}, uLuneR: {value: 0.07},
			uJZ: {value: new THREE.Color("#1d58d2")}, uJH: {value: new THREE.Color("#94c6f2")}, uNZ: {value: new THREE.Color("#030820")}, uNH: {value: new THREE.Color("#1c2c66")},
			uGZ: {value: new THREE.Color("#7d7c98")}, uGH: {value: new THREE.Color("#e6c6c4")}, uSol: {value: new THREE.Color("#6a7a5a")}}}), []);
	m.uniforms.uSoleil.value.set(...soleil).normalize(); m.uniforms.uLune.value.set(...lune).normalize(); m.uniforms.uLuneR.value = luneR;
	const {camera} = useThree();
	return <mesh material={m} position={camera.position.clone().sub(new THREE.Vector3(...MG.O)).toArray()} renderOrder={-10} frustumCulled={false}><sphereGeometry args={[860, 64, 32]} /></mesh>;
};

/** Hauteur des `Collines` d'Archi4 (même formule, même graine) au point (x, z) du lieu : pour poser des lumières sur les collines. */
const COL = {c: [0, -0.5, -40] as V3, r0: 560, r1: 840, haut: 90, seed: 12};
const hauteurColline = (x: number, z: number) => {
	const r = alea(COL.seed), ph = Array.from({length: 6}, () => r() * 6.28);
	const X = x - COL.c[0], Y = -(z - COL.c[2]), a = Math.atan2(Y, X), d = Math.hypot(X, Y), u = (d - COL.r0) / (COL.r1 - COL.r0);
	if (u < 0 || u > 1) return 0;
	return Math.max(0, (Math.sin(a * 5 + ph[0]) * 0.5 + Math.sin(a * 11 + ph[1]) * 0.3 + Math.sin(a * 23 + ph[2]) * 0.15 + 0.6) * COL.haut * Math.sin(Math.min(1, u * 1.4) * Math.PI * 0.5) * (0.6 + 0.4 * Math.sin(u * 7 + ph[3]))) + COL.c[1];
};
/** Hameaux allumés sur les collines du côté nuit (petites fenêtres chaudes qui bavent dans le halo). */
const Hameaux: React.FC = () => {
	const items = useMemo(() => {
		const r = alea(88), L: {p: V3; s: number; c: string}[] = [];
		for (let k = 0; k < 30; k++) {
			const a = Math.PI / 2 - r() * 1.3, d = COL.r0 + 20 + r() * 150, cx = COL.c[0] + Math.cos(a) * d, cz = COL.c[2] - Math.sin(a) * d;
			if (cx < 60) continue;
			for (let j = 0; j < 3 + Math.floor(r() * 6); j++) {const x = cx + (r() - 0.5) * 26, z = cz + (r() - 0.5) * 26; L.push({p: [x, hauteurColline(x, z) + 2.2, z], s: 0.7 + r() * 0.5, c: r() < 0.5 ? "#ffc070" : "#ffd8a0"});}
		}
		return L;
	}, []);
	const m = useMemo(() => new THREE.MeshBasicMaterial({color: new THREE.Color(3.2, 2.4, 1.4), toneMapped: false}), []);
	return <Instances geo={SPH2} mat={m} items={items} ombre={false} />;
};
/** Nuages doux du côté jour (sprites aux bords flous). */
const texNuage = (k: number) => toile(`mg-nuage-${k}`, 512, 256, (g) => {
	g.clearRect(0, 0, 512, 256); const r = alea(700 + k);
	for (let i = 0; i < 26; i++) {
		const x = 70 + r() * 372, y = 150 - Math.sin(((x - 70) / 372) * Math.PI) * (40 + r() * 50) + r() * 20, rr = 30 + r() * 46;
		const d = g.createRadialGradient(x, y, rr * 0.2, x, y, rr); d.addColorStop(0, "rgba(255,255,255,0.95)"); d.addColorStop(0.65, "rgba(255,255,255,0.75)"); d.addColorStop(1, "rgba(255,255,255,0)");
		g.fillStyle = d; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill();
	}
	g.globalCompositeOperation = "source-atop"; const v = g.createLinearGradient(0, 60, 0, 220); v.addColorStop(0, "rgba(255,255,255,0)"); v.addColorStop(1, "rgba(190,200,225,0.45)"); g.fillStyle = v; g.fillRect(0, 0, 512, 256);
}, undefined, true);
const NuagesJour: React.FC<{gris: number; soleil: V3}> = ({gris, soleil}) => {
	const L = useMemo(() => {const r = alea(19), S = new THREE.Vector3(...soleil).normalize(), cam = new THREE.Vector3(0, 70, 110); return Array.from({length: 46}, () => {const s = 40 + r() * 70; return {p: [-(s * 0.55 + 30 + r() * 640), 150 + r() * 160, -760 + r() * 900] as V3, s, k: Math.floor(r() * 4)};}).filter((c) => new THREE.Vector3(...c.p).sub(cam).normalize().dot(S) < Math.cos(rad(14)))
			// quelques petits nuages posés dans le cadre de la carte postale, bas sur l'horizon côté jour
			.concat(([[-3.2, 2.6, 520, 46], [-12.5, 2.8, 560, 60], [-8, 10.5, 480, 34], [-13.2, 8.2, 600, 40]] as [number, number, number, number][]).map(([a, e, d, s], i) => ({p: [cam.x + d * Math.sin(rad(a)) * Math.cos(rad(e)), cam.y + d * Math.sin(rad(e)), cam.z - d * Math.cos(rad(a)) * Math.cos(rad(e))] as V3, s, k: i % 4})));}, [soleil]);
	return <>{L.map((c, i) => <sprite key={i} position={c.p} scale={[c.s, c.s / 2, 1]}><spriteMaterial map={texNuage(c.k)} color={new THREE.Color("#fffaf2").lerp(new THREE.Color("#c8b8c0"), gris)} transparent depthWrite={false} fog={false} opacity={0.85 * (1 - 0.5 * gris)} /></sprite>)}</>;
};

// ================================================================ matières
const PASTELS = ["#f2c6a8", "#f4dc9e", "#ecb8b4", "#c8dcc6", "#bcd2e6", "#f2e8d4", "#e6ae8e", "#d6c6e6", "#f0d0b8", "#dfe6bc"];
const VOLETS = ["#3a6aa8", "#3f8a5a", "#c89a3a", "#7a5aa8", "#b8483a", "#2a8a8a", "#4a7ab8", "#6a8a3a"];
const FLEURS = ["#e8325a", "#ff6aa0", "#f6d23a", "#fff4ea", "#c44ad8", "#ff8a32", "#ff4a3a", "#f4a8d8"];
type Mats = Record<string, THREE.Material>;
const MATS = (): Mats => {
	const m: Mats = {
		pave: matJeu("mg-pave", dalles2("mg-pave", ["#b8aa96", "#a89a86", "#c2b4a0", "#9e9282", "#b4a690"], "#6a6058", 9, 1024, 0.15, 0.2), 4.5, {rug: 0.9, relief: 1.3}),
		trottoir: matJeu("mg-trottoir", dalles2("mg-trottoir", ["#d8ccb8", "#cec2ae", "#e0d4c0", "#c8bca8"], "#8a8070", 4, 1024, 0.1, 0.1), 6, {rug: 0.9, relief: 1}),
		sol: matJeu("mg-sol", dalles2("mg-sol", ["#c8baa2", "#bcae98", "#d0c2aa", "#b4a690"], "#7a7062", 6, 1024, 0.1, 0.15), 10, {rug: 0.95, relief: 1}),
		pierre: matJeu("mg-pierre", pierre2("mg-pierre", ["#c4b8a4", "#b4a892", "#cfc4ae", "#a89c88", "#bcb09a"], "#6a6052", 7), 6, {rug: 0.92, relief: 1.4}),
		pierreC: matJeu("mg-pierreC", pierre2("mg-pierreC", ["#e2d8c4", "#d8ccb6", "#ece2ce"], "#9a9080", 4), 3, {rug: 0.9, relief: 1.2}),
		muret: matJeu("mg-muret", pierre2("mg-muret", ["#9a9286", "#8a8276", "#a8a092", "#7e786c"], "#4a463e", 5), 3, {rug: 0.95, relief: 1.6}),
		beton: new THREE.MeshStandardMaterial({roughness: 0.95, map: toile("mg-beton2", 256, 256, (g) => {
			const r = alea(42); g.fillStyle = "#9e9c98"; g.fillRect(0, 0, 256, 256);
			for (let i = 0; i < 5000; i++) {g.fillStyle = `rgba(${r() < 0.5 ? "255,255,255" : "40,40,40"},${0.05 + r() * 0.07})`; g.fillRect(r() * 256, r() * 256, 1 + r() * 2, 1 + r() * 2);}
			for (let i = 0; i < 14; i++) {g.fillStyle = "rgba(60,60,60,0.25)"; g.beginPath(); g.arc(r() * 256, r() * 256, 1.5 + r() * 2.5, 0, 7); g.fill();}
			g.fillStyle = "rgba(70,70,70,0.25)"; g.fillRect(0, 126, 256, 3);
		}, [0.4, 0.25])}),
		tuiles: matJeu("mg-tuiles", tuiles("mg-tuiles", "#c8643c", 8), 2.6, {rug: 0.85, relief: 1.4}),
		tuiles2: matJeu("mg-tuiles2", tuiles("mg-tuiles2", "#b4583a", 8), 2.6, {rug: 0.85, relief: 1.4}),
		ardoise: matJeu("mg-ardoise", ardoises("mg-ardoise", ["#3a4250", "#454e5e", "#323844", "#4e5668"], 10), 3, {rug: 0.7, relief: 1.3}),
		bois: matJeu("mg-bois", bois2("mg-bois", "#7a5232", 6, 512, true), 3, {rug: 0.85}),
		boisF: matJeu("mg-boisF", bois2("mg-boisF", "#5a3a22", 5, 512, true), 3, {rug: 0.85}),
		plancher: matJeu("mg-plancher", bois2("mg-plancher", "#8a6440", 8, 512, false), 6, {rug: 0.8}),
		creme: matUni("#efe6d4", 0.85), blanc: matUni("#f4f0e8", 0.7), vitre: matUni("#1c2432", 0.22, 0.2), vitreJ: matUni("#2a3446", 0.18, 0.3),
		chaud: matLumi("#ffc27a", 2.0), chaud2: matLumi("#ffb062", 1.8), chaud3: matLumi("#ffd8a0", 1.9),
		fer: matUni("#2a2a30", 0.5, 0.6), terre: matUni("#b8643a", 0.85), terreF: matUni("#9a4e2c", 0.85),
		laiton: new THREE.MeshStandardMaterial({color: "#f2c252", roughness: 0.28, metalness: 0.55, emissive: "#b8862a", emissiveIntensity: 0.22}),
		laitonJour: new THREE.MeshStandardMaterial({color: "#f6c24a", roughness: 0.2, metalness: 0.75, emissive: "#d8a030", emissiveIntensity: 0.42}),
		laitonNuit: new THREE.MeshStandardMaterial({color: "#cfd8f0", roughness: 0.2, metalness: 0.75, emissive: "#6a7ec8", emissiveIntensity: 0.4}),
		or: new THREE.MeshStandardMaterial({color: "#e8b440", roughness: 0.5, metalness: 0.6, emissive: "#8a6018", emissiveIntensity: 0.12}),
		bronze: matUni("#8a6a3a", 0.4, 0.7), feuille: matUni("#4a8a3a", 0.9), feuille2: matUni("#3a7a3a", 0.9), feuille3: matUni("#6a9a40", 0.9), tronc: matUni("#6a4a30", 0.95),
		herbe: matUni("#7aa04a", 0.95), eau: matUni("#3a6a8a", 0.15, 0.3),
	};
	PASTELS.forEach((c, i) => {m["mur" + i] = matJeu(`mg-mur-${c}`, enduit(`mg-mur-${c}`, c), 6, {rug: 0.96, relief: 1.1}); m["murB" + i] = matUni(nuance(c, 0.8), 0.95);});
	VOLETS.forEach((c, i) => {m["volet" + i] = matJeu(`mg-volet-${c}`, bois2(`mg-volet-${c}`, c, 9, 256, false), [1.4, 4], {rug: 0.75});});
	return m;
};

// ================================================================ géométries
const cacheG = new Map<string, THREE.BufferGeometry>();
const memo = (k: string, f: () => THREE.BufferGeometry) => {let g = cacheG.get(k); if (!g) {g = f(); cacheG.set(k, g);} return g;};
/** Pavé aux arêtes adoucies, UV en unités (projection sur la face dominante). */
const pave = (w: number, h: number, d: number, r = 0.3) => memo(`mgpv${w},${h},${d},${r}`, () => {
	const g = new RoundedBoxGeometry(w, h, d, 1, Math.min(r, w / 2 - 0.01, h / 2 - 0.01, d / 2 - 0.01));
	const p = g.getAttribute("position"), n = g.getAttribute("normal"), uv = g.getAttribute("uv") as THREE.BufferAttribute;
	for (let i = 0; i < p.count; i++) {
		const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
		if (ax >= ay && ax >= az) uv.setXY(i, p.getZ(i), p.getY(i)); else if (ay >= az) uv.setXY(i, p.getX(i), p.getZ(i)); else uv.setXY(i, p.getX(i), p.getY(i));
	}
	return g;
});
/** Toit en croupe (4 pans) sur un rectangle 2a × 2b (a le long de x), faîtage à hauteur `h` ; UV : u le long de l'égout, v en remontant le pan. */
const toitCroupe = (w: number, d: number, h: number) => memo(`mgtc${w},${d},${h}`, () => {
	const rot = d > w, a = (rot ? d : w) / 2, b = (rot ? w : d) / 2, rr = a - b;
	const P = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
	const faces: THREE.Vector3[][] = [
		[P(-a, 0, b), P(a, 0, b), P(rr, h, 0), P(-rr, h, 0)], [P(a, 0, -b), P(-a, 0, -b), P(-rr, h, 0), P(rr, h, 0)],
		[P(a, 0, b), P(a, 0, -b), P(rr, h, 0)], [P(-a, 0, -b), P(-a, 0, b), P(-rr, h, 0)],
	];
	const pos: number[] = [], uvs: number[] = [];
	for (const f of faces) {
		const e = f[1].clone().sub(f[0]).normalize(), n = f[1].clone().sub(f[0]).cross(f[f.length - 1].clone().sub(f[0])).normalize(), up = n.clone().cross(e).normalize();
		const tri = f.length === 4 ? [[0, 1, 2], [0, 2, 3]] : [[0, 1, 2]];
		for (const t of tri) for (const k of t) {const q = f[k]; pos.push(q.x, q.y, q.z); const r0 = q.clone().sub(f[0]); uvs.push(r0.dot(e), r0.dot(up));}
	}
	const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
	if (rot) g.rotateY(Math.PI / 2);
	g.computeVertexNormals(); return g;
});
/** Ouverture en plein cintre (forme extrudée, UV 0…1). */
const arche = (w: number, h: number, ep: number) => memo(`mgar${w},${h},${ep}`, () => {
	const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, 0, Math.PI, false); s.lineTo(-w / 2, 0);
	const g = new THREE.ExtrudeGeometry(s, {depth: ep, bevelEnabled: false, curveSegments: 12}); g.translate(0, 0, -ep / 2); return g;
});
const SPH = new THREE.IcosahedronGeometry(1, 1);
const SPH2 = new THREE.SphereGeometry(1, 10, 8);

// ================================================================ maisons
type Maison = {x: number; z: number; ry: number; w: number; d: number; et: number; toit: "terrasse" | "tuiles"; seed: number; detail: boolean; porte?: boolean; c?: number; v?: number; balcon?: boolean; sansFleurs?: boolean;
	/** fenêtres sans volets ni jardinières (façade 3a : les volets en béton sont posés à part) */ nue?: boolean};
type Deco = {fleurs: {p: V3; s: number; c: string}[]; feuilles: {p: V3; s: number; c: string}[]; pots: {p: V3; s: number}[]; arbres: {p: V3; s: number}[]; lampes: V3[]};
/** `nuitX` : abscisse locale de la ligne (fenêtres allumées au-delà). */
const ajouteMaison = (l: Lot, m: Maison, M: Mats, D: Deco) => {
	const r = alea(m.seed), c = Math.cos(m.ry), s = Math.sin(m.ry);
	const P = (x: number, y: number, z: number): V3 => [m.x + x * c + z * s, y, m.z - x * s + z * c];
	const R = (rx = 0, ry = 0, rz = 0): V3 => [rx, m.ry + ry, rz];
	const ci = m.c ?? Math.floor(r() * PASTELS.length), mur = M["mur" + ci], bas = M["murB" + ci];
	const vi = m.v ?? Math.floor(r() * VOLETS.length), volet = M["volet" + vi];
	const {w, d, et} = m, h = et * 9 + 1.2, f = d / 2;
	l.add(mur, pave(w, h, d, 0.4), P(0, h / 2, 0), R());
	l.add(bas, pave(w + 0.16, 1.2, d + 0.16, 0.2), P(0, 0.6, 0), R());
	// bandeaux d'étage et corniche
	for (let k = 1; k < et; k++) l.add(M.creme, boite(w + 0.1, 0.35, d + 0.1), P(0, k * 9 + 0.6, 0), R());
	l.add(M.creme, boite(w + 0.6, 0.6, d + 0.6), P(0, h - 0.2, 0), R());
	if (m.toit === "tuiles") {
		l.add(m.seed % 2 ? M.tuiles : M.tuiles2, toitCroupe(w + 1.6, d + 1.6, Math.min(w, d) * 0.38), P(0, h + 0.1, 0), R());
		if (r() < 0.7) {const xc = (r() - 0.5) * w * 0.5, zc = (r() - 0.5) * d * 0.4; l.add(mur, pave(1.5, 5, 1.5, 0.15), P(xc, h + 3, zc), R()); l.add(M.creme, boite(1.9, 0.4, 1.9), P(xc, h + 5.6, zc), R());}
	} else {
		// terrasse : parapet, angles relevés, petit édicule, réservoir, pots
		l.add(mur, pave(w, 1.4, 0.5, 0.15), P(0, h + 0.5, f - 0.25), R()); l.add(mur, pave(w, 1.4, 0.5, 0.15), P(0, h + 0.5, -f + 0.25), R());
		l.add(mur, pave(0.5, 1.4, d, 0.15), P(w / 2 - 0.25, h + 0.5, 0), R()); l.add(mur, pave(0.5, 1.4, d, 0.15), P(-w / 2 + 0.25, h + 0.5, 0), R());
		l.add(M.sol, boite(w - 0.9, 0.1, d - 0.9), P(0, h + 0.05, 0), R());
		if (r() < 0.55) {const xe = (r() < 0.5 ? -1 : 1) * (w / 2 - 3), ze = -f + 3; l.add(mur, pave(4, 4.4, 4, 0.25), P(xe, h + 2.2, ze), R()); l.add(M.boisF, boite(1.6, 3.2, 0.12), P(xe, h + 1.6, ze + 2.02), R());}
		if (r() < 0.5) {const xr = (r() - 0.5) * (w - 4), zr = (r() - 0.5) * (d - 4); l.add(M.blanc, cylindre(1.1, 1.1, 2.2, 14), P(xr, h + 1.5, zr), R()); l.add(M.fer, boite(0.15, 0.5, 0.15), P(xr, h + 0.3, zr), R());}
		if (m.detail) for (let k = 0; k < 2 + Math.floor(r() * 3); k++) {const q = P((r() - 0.5) * (w - 3), h, (r() - 0.5) * (d - 3)); D.pots.push({p: q, s: 0.7 + r() * 0.5}); D.arbres.push({p: [q[0], q[1] + 1.2, q[2]], s: 0.9 + r() * 0.8});}
	}
	// façade avant (local +z) : porte, fenêtres, volets, jardinières ; façades latérales : fenêtres simples
	const nf = Math.max(1, Math.floor((w - 2) / 5.4)), xp = m.porte === false ? 1e9 : ((Math.floor(r() * nf) + 0.5) * w) / nf - w / 2;
	for (let k = 0; k < et; k++) for (let i = 0; i < nf; i++) {
		const x = -w / 2 + ((i + 0.5) * w) / nf, yc = k * 9 + 5.2;
		if (k === 0 && Math.abs(x - xp) < 0.1) {
			// porte en plein cintre, marche, applique
			l.add(M.creme, arche(4.0, 7.6, 0.3), P(x, 0, f + 0.1), R());
			l.add(m.seed % 3 ? volet : M.boisF, arche(3.1, 7.0, 0.3), P(x, 0, f + 0.2), R());
			l.add(M.pierreC, boite(4.4, 0.35, 1.4), P(x, 0.18, f + 0.7), R());
			l.add(M.or, boite(0.18, 0.18, 0.4), P(x + 1.2, 3.4, f + 0.45), R());
			if (P(x, 0, 0)[0] > 0) D.lampes.push(P(x + 2.7, 6.2, f + 0.5));
			continue;
		}
		const nuit = P(x, 0, 0)[0] > 0, beton = !nuit && !m.nue && r() < 0.22, allume = nuit && r() < 0.7;
		l.add(M.creme, boite(3.4, 4.8, 0.26), P(x, yc, f + 0.08), R());
		l.add(allume ? (r() < 0.5 ? M.chaud : M.chaud2) : nuit ? M.vitre : M.vitreJ, boite(2.6, 4.0, 0.1), P(x, yc, f + 0.2), R());
		l.add(M.blanc, boite(0.16, 4.0, 0.1), P(x, yc, f + 0.28), R()); l.add(M.blanc, boite(2.6, 0.16, 0.1), P(x, yc + 0.5, f + 0.28), R());
		l.add(M.pierreC, boite(3.8, 0.3, 0.7), P(x, yc - 2.5, f + 0.3), R());
		if (beton) {
			// volets en béton fermés (le gag : côté jour, on dort aussi le jour)
			for (const sx of [-1, 1]) l.add(M.beton, boite(1.66, 4.7, 0.42), P(x + sx * 0.85, yc, f + 0.5), R());
		} else if (m.detail && !m.nue) {
			for (const sx of [-1, 1]) l.add(volet, boite(1.4, 4.2, 0.14), P(x + sx * 2.45, yc, f + 0.12), R());
		}
		if (m.detail && !m.sansFleurs && !m.nue && (k > 0 || r() < 0.5) && r() < 0.8) {
			l.add(M.terre, boite(3.0, 0.7, 0.8), P(x, yc - 2.0, f + 0.75), R());
			const fc = FLEURS[Math.floor(r() * FLEURS.length)], fc2 = FLEURS[Math.floor(r() * FLEURS.length)];
			for (let j = 0; j < 8; j++) {
				const q = P(x - 1.25 + j * 0.36, yc - 1.5 + r() * 0.25, f + 0.6 + r() * 0.35);
				D.feuilles.push({p: [q[0], q[1] - 0.12, q[2]], s: 0.32 + r() * 0.12, c: r() < 0.5 ? "#3f7f36" : "#4f8f3c"});
				D.fleurs.push({p: [q[0], q[1] + 0.1 + r() * 0.15, q[2]], s: 0.2 + r() * 0.08, c: j % 3 ? fc : fc2});
			}
		}
	}
	// balcon au premier étage
	if (m.detail && m.balcon && et > 1) {
		const x = -w / 2 + ((Math.floor(nf / 2) + 0.5) * w) / nf;
		l.add(M.pierreC, boite(5.4, 0.4, 2.0), P(x, 9 + 2.4, f + 1.0), R());
		l.add(M.fer, boite(5.4, 0.12, 0.12), P(x, 9 + 4.4, f + 1.95), R());
		for (let j = 0; j <= 10; j++) l.add(M.fer, boite(0.08, 2.0, 0.08), P(x - 2.6 + j * 0.52, 9 + 3.4, f + 1.95), R());
		for (const sx of [-1, 1]) {l.add(M.fer, boite(0.12, 0.12, 1.9), P(x + sx * 2.65, 9 + 4.4, f + 1.0), R()); for (let j = 0; j < 4; j++) l.add(M.fer, boite(0.08, 2.0, 0.08), P(x + sx * 2.65, 9 + 3.4, f + 0.3 + j * 0.5), R());}
		for (let j = 0; j < 3; j++) {const q = P(x - 1.8 + j * 1.8, 9 + 2.6, f + 1.4); D.pots.push({p: q, s: 0.55}); D.arbres.push({p: [q[0], q[1] + 1.0, q[2]], s: 0.6});}
	}
	// fenêtres des côtés (plus simples)
	for (const sx of [-1, 1]) for (let k = 0; k < et; k++) {
		const nl = Math.max(1, Math.floor((d - 3) / 6.5));
		for (let i = 0; i < nl; i++) {
			const z = -f + ((i + 0.5) * d) / nl, yc = k * 9 + 5.2, q = P(sx * (w / 2 + 0.05), 0, z), nuit = q[0] > 0;
			if (r() < 0.35) continue;
			const allume = nuit && r() < 0.72;
			l.add(M.creme, boite(0.2, 4.6, 3.2), P(sx * (w / 2 + 0.06), yc, z), R());
			l.add(allume ? M.chaud3 : nuit ? M.vitre : M.vitreJ, boite(0.12, 3.8, 2.4), P(sx * (w / 2 + 0.14), yc, z), R());
			if (!nuit && r() < 0.25) l.add(M.beton, boite(0.4, 4.5, 3.1), P(sx * (w / 2 + 0.3), yc, z), R());
		}
	}
	// arrière : fenêtres simples
	for (let k = 0; k < et; k++) for (let i = 0; i < nf; i++) {
		if (r() < 0.4) continue;
		const x = -w / 2 + ((i + 0.5) * w) / nf, yc = k * 9 + 5.2, nuit = P(x, 0, -f)[0] > 0, allume = nuit && r() < 0.5;
		l.add(M.creme, boite(3.2, 4.6, 0.2), P(x, yc, -f - 0.06), R());
		l.add(allume ? M.chaud3 : nuit ? M.vitre : M.vitreJ, boite(2.4, 3.8, 0.12), P(x, yc, -f - 0.14), R());
	}
};

// ================================================================ instances
type It = {p: V3; s: number | V3; ry?: number; c?: string};
const Instances: React.FC<{geo: THREE.BufferGeometry; mat: THREE.Material; items: It[]; ombre?: boolean}> = ({geo, mat, items, ombre = true}) => {
	const im = useMemo(() => {
		const m = new THREE.InstancedMesh(geo, mat, Math.max(1, items.length)), o = new THREE.Object3D(), col = new THREE.Color();
		items.forEach((it, i) => {o.position.set(...it.p); o.rotation.set(0, it.ry ?? 0, 0); typeof it.s === "number" ? o.scale.setScalar(it.s) : o.scale.set(...it.s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (it.c) m.setColorAt(i, col.set(it.c));});
		m.count = items.length; m.castShadow = ombre; m.receiveShadow = true; m.frustumCulled = false; return m;
	}, [geo, mat, items, ombre]);
	return <primitive object={im} />;
};

// ================================================================ mobilier de rue
/** Réverbère de fer (lanterne à 4 vitres) ; `on` : allumé (verre chaud + halo + lumière si `lumiere`). Hauteur ~10. */
const ReverbereMG: React.FC<{p: V3; on: boolean; lumiere?: boolean; t: number; i?: number; M: Mats}> = ({p, on, lumiere = false, t, i = 60, M}) => (
	<group position={p}>
		<mesh geometry={cylindre(0.5, 0.65, 0.6, 8)} material={M.fer} position={[0, 0.3, 0]} castShadow />
		<mesh geometry={cylindre(0.14, 0.2, 9.2, 8)} material={M.fer} position={[0, 4.9, 0]} castShadow />
		<mesh material={M.fer} position={[0, 9.6, 0]}><boxGeometry args={[1.2, 0.18, 1.2]} /></mesh>
		<mesh material={on ? matLumi("#ffd08a", 2.2) : matUni("#c8d0d4", 0.15, 0.3)} position={[0, 10.35, 0]}><boxGeometry args={[0.9, 1.3, 0.9]} /></mesh>
		<mesh material={M.fer} position={[0, 11.2, 0]}><coneGeometry args={[0.85, 0.7, 4]} /></mesh>
		{on && <Halo p={[0, 10.35, 0]} c="#ffb860" s={5.5} o={0.45} />}
		{on && lumiere && <Point p={[0, 10.2, 0]} c="#ffb868" i={i * (1 + Math.sin(t * 5 + p[2]) * 0.015)} portee={26} />}
	</group>
);
const Banc: React.FC<{p: V3; ry?: number; M: Mats}> = ({p, ry = 0, M}) => (
	<group position={p} rotation={[0, ry, 0]}>
		{[-0.55, 0, 0.55].map((z) => <mesh key={z} material={M.bois} position={[0, 1.7, z]} castShadow receiveShadow><boxGeometry args={[5.4, 0.18, 0.45]} /></mesh>)}
		{[0, 0.4].map((y) => <mesh key={y} material={M.bois} position={[0, 2.5 + y, -0.95]} rotation={[rad(-12), 0, 0]} castShadow><boxGeometry args={[5.4, 0.3, 0.12]} /></mesh>)}
		{[-2.3, 2.3].map((x) => <mesh key={x} material={M.fer} position={[x, 0.85, -0.1]} castShadow><boxGeometry args={[0.18, 1.7, 1.6]} /></mesh>)}
	</group>
);

// ================================================================ la tour de l'horloge
const texCadran = (dos = false) => toile(`mg-cadran${dos ? "-dos" : ""}`, 1024, 1024, (g) => {
	const C = 512;
	g.save(); if (dos) {g.translate(1024, 0); g.scale(-1, 1);}
	const d = g.createRadialGradient(C, C, 40, C, C, 500); d.addColorStop(0, dos ? "#fff6e0" : "#fbf4e2"); d.addColorStop(1, dos ? "#f0dcb0" : "#ece0c4");
	g.fillStyle = d; g.beginPath(); g.arc(C, C, 505, 0, 7); g.fill();
	g.strokeStyle = dos ? "rgba(90,60,30,0.5)" : "#2a1e14"; g.lineWidth = 14; g.beginPath(); g.arc(C, C, 470, 0, 7); g.stroke(); g.lineWidth = 5; g.beginPath(); g.arc(C, C, 352, 0, 7); g.stroke();
	g.fillStyle = dos ? "rgba(70,45,20,0.5)" : "#22180f"; g.font = '700 92px Georgia, "Times New Roman", serif'; g.textAlign = "center"; g.textBaseline = "middle";
	const ROM = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
	for (let i = 0; i < 12; i++) {const a = (i / 12) * Math.PI * 2; g.save(); g.translate(C + Math.sin(a) * 410, C - Math.cos(a) * 410); g.rotate(a); g.fillText(ROM[i], 0, 0); g.restore();}
	for (let i = 0; i < 60; i++) {const a = (i / 60) * Math.PI * 2, l = i % 5 ? 14 : 30; g.lineWidth = i % 5 ? 4 : 9; g.beginPath(); g.moveTo(C + Math.sin(a) * 468, C - Math.cos(a) * 468); g.lineTo(C + Math.sin(a) * (468 - l), C - Math.cos(a) * (468 - l)); g.stroke();}
	// rosace centrale gravée
	g.strokeStyle = dos ? "rgba(90,60,30,0.35)" : "rgba(120,80,30,0.55)"; g.lineWidth = 3;
	for (let i = 0; i < 24; i++) {const a = (i / 24) * Math.PI * 2; g.beginPath(); g.moveTo(C + Math.cos(a) * 60, C + Math.sin(a) * 60); g.lineTo(C + Math.cos(a) * 300, C + Math.sin(a) * 300); g.stroke();}
	g.restore();
	for (let i = 0; i < 4000; i++) {g.fillStyle = `rgba(${Math.random() < 0.5 ? "255,255,255" : "90,60,30"},0.05)`; g.fillRect(Math.random() * 1024, Math.random() * 1024, 3, 3);}
});
/** Rosace dorée d'une serrure : soleil gravé (rayons) ou lune gravée (croissant), trou carré au centre. */
const texSerrure = (lune: boolean) => toile(`mg-serrure-${lune ? "lune" : "soleil"}`, 512, 512, (g) => {
	const C = 256, d = g.createRadialGradient(C - 60, C - 70, 20, C, C, 250); d.addColorStop(0, "#fff0b0"); d.addColorStop(0.5, "#e8b84a"); d.addColorStop(1, "#9a6a1e");
	g.fillStyle = d; g.beginPath(); g.arc(C, C, 250, 0, 7); g.fill();
	g.strokeStyle = "#6a4410"; g.lineWidth = 10; g.beginPath(); g.arc(C, C, 236, 0, 7); g.stroke();
	g.lineCap = "round"; g.lineJoin = "round";
	const grave = (f: () => void, ep: number) => {g.save(); g.translate(3, 3); g.strokeStyle = "rgba(255,240,190,0.8)"; g.lineWidth = ep; f(); g.stroke(); g.restore(); g.strokeStyle = "#5a380c"; g.lineWidth = ep; f(); g.stroke();};
	if (!lune) {
		grave(() => {g.beginPath(); g.arc(C, C, 92, 0, 7);}, 14);
		for (let i = 0; i < 12; i++) {const a = (i / 12) * Math.PI * 2, r0 = 112, r1 = i % 2 ? 175 : 205; grave(() => {g.beginPath(); g.moveTo(C + Math.cos(a) * r0, C + Math.sin(a) * r0); g.lineTo(C + Math.cos(a) * r1, C + Math.sin(a) * r1);}, 13);}
	} else {
		grave(() => {g.beginPath(); g.arc(C, C, 150, rad(40), rad(320), false); g.arc(C + 62, C - 10, 118, rad(300), rad(62), true); g.closePath();}, 13);
		for (const [x, y, s] of [[C + 120, C - 120, 18], [C + 150, C + 70, 12], [C + 70, C + 150, 10]]) grave(() => {g.beginPath(); g.moveTo(x - s, y); g.lineTo(x + s, y); g.moveTo(x, y - s); g.lineTo(x, y + s);}, 7);
	}
	g.fillStyle = "#1a1208"; g.fillRect(C - 34, C - 34, 68, 68); g.strokeStyle = "#c8962a"; g.lineWidth = 8; g.strokeRect(C - 40, C - 40, 80, 80);
});
const texGlow = () => toile("mg-glow-fenetre", 128, 256, (g) => {const d = g.createRadialGradient(64, 150, 10, 64, 150, 120); d.addColorStop(0, "rgba(255,210,150,1)"); d.addColorStop(1, "rgba(255,160,80,0)"); g.fillStyle = d; g.fillRect(0, 0, 128, 256);});

/** Aiguilles et cadran (face vers +z du groupe, centre à l'origine). `heure` en heures (6 = six heures). */
const Cadran: React.FC<{heure: number; M: Mats}> = ({heure, M}) => {
	const R = MG.rCadran;
	const hA = -((heure % 12) / 12) * Math.PI * 2, mA = -((heure % 1) * Math.PI * 2);
	const mCad = useMemo(() => new THREE.MeshStandardMaterial({map: texCadran(), roughness: 0.6}), []);
	const mDos = useMemo(() => new THREE.MeshBasicMaterial({map: texCadran(true), color: new THREE.Color(1.15, 1.05, 0.9), toneMapped: false}), []);
	const mDosN = useMemo(() => new THREE.MeshBasicMaterial({map: texCadran(true), color: new THREE.Color(0.62, 0.72, 1.15), toneMapped: false}), []);
	const aig = matUni("#16100a", 0.4, 0.3);
	return (<group>
		<mesh material={mCad} position={[0, 0, 0.02]}><circleGeometry args={[R, 64]} /></mesh>
		{/* dos translucide, vu de la salle du haut : moitié chaude (jour, x < 0), moitié froide (nuit) */}
		<mesh material={mDos} position={[0, 0, -1.6]} rotation={[0, Math.PI, 0]}><circleGeometry args={[R, 48, -Math.PI / 2, Math.PI]} /></mesh>
		<mesh material={mDosN} position={[0, 0, -1.6]} rotation={[0, Math.PI, 0]}><circleGeometry args={[R, 48, Math.PI / 2, Math.PI]} /></mesh>
		<mesh material={M.bronze} position={[0, 0, 0.05]}><torusGeometry args={[R + 0.12, 0.32, 10, 64]} /></mesh>
		<mesh material={M.or} position={[0, 0, 0.0]}><torusGeometry args={[R + 0.55, 0.14, 8, 64]} /></mesh>
		{/* aiguilles : heures (courte, large, pointe en losange), minutes (longue, contrepoids) */}
		<group position={[0, 0, 0.18]} rotation={[0, 0, hA]}>
			<mesh material={aig} position={[0, R * 0.27, 0]}><boxGeometry args={[0.36, R * 0.6, 0.08]} /></mesh>
			<mesh material={aig} position={[0, R * 0.58, 0]} rotation={[0, 0, Math.PI / 4]}><boxGeometry args={[0.55, 0.55, 0.08]} /></mesh>
		</group>
		<group position={[0, 0, 0.27]} rotation={[0, 0, mA]}>
			<mesh material={aig} position={[0, R * 0.4, 0]}><boxGeometry args={[0.2, R * 0.95, 0.08]} /></mesh>
			<mesh material={aig} position={[0, R * 0.85, 0]} rotation={[0, 0, Math.PI / 4]}><boxGeometry args={[0.34, 0.34, 0.08]} /></mesh>
			<mesh material={aig} position={[0, -R * 0.18, 0]}><boxGeometry args={[0.3, 0.7, 0.08]} /></mesh>
		</group>
		<mesh material={M.or} position={[0, 0, 0.34]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.32, 0.32, 0.12, 20]} /></mesh>
	</group>);
};
const Serrure: React.FC<{lune: boolean; M: Mats}> = ({lune, M}) => {
	const m = useMemo(() => new THREE.MeshStandardMaterial({map: texSerrure(lune), roughness: 0.32, metalness: 0.55, emissive: "#6a4a10", emissiveIntensity: 0.18}), [lune]);
	return (<group>
		<mesh material={M.or} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.5, 0.54, 0.12, 32]} /></mesh>
		<mesh material={m} position={[0, 0, 0.065]}><circleGeometry args={[0.47, 40]} /></mesh>
	</group>);
};
const N_PAS_A = 14, N_PAS_B = 9;
/** Escalier du jour (cote −1) ou de la nuit (+1) : volée A le long du mur latéral (de l'arrière vers l'avant), palier, volée B le long
 *  du mur avant vers la ligne ; marches de bois sur limons. Repère : celui de la tour (centre z = TZ). */
const Escalier: React.FC<{cote: number; M: Mats}> = ({cote, M}) => {
	const lot = useMemo(() => {
		const l = new Lot(), xi = 10.6;
		// volée A : x ∈ cote·[7,6 ; 10,6], z de −128,2 (bas) à −116,4 (haut), y 0 → 11
		const z0 = -128.2, z1 = -116.4, ha = 11;
		for (let i = 0; i < N_PAS_A; i++) {
			const z = z0 + ((i + 0.5) * (z1 - z0)) / N_PAS_A, y = ((i + 1) * ha) / N_PAS_A;
			l.add(M.bois, boite(3.0, 0.28, (z1 - z0) / N_PAS_A + 0.08), [cote * (xi - 1.5), y - 0.14, z], [0, 0, 0]);
		}
		const lgA = Math.hypot(z1 - z0, ha), angA = Math.atan2(ha, z1 - z0);
		l.add(M.boisF, boite(0.3, 1.0, lgA), [cote * (xi - 3.05), ha / 2 - 0.4, (z0 + z1) / 2], [-angA, 0, 0]);
		// palier (avant, côté du mur latéral)
		l.add(M.plancher, boite(3.6, 0.4, 3.0), [cote * (xi - 1.8), ha - 0.2, -114.9], [0, 0, 0]);
		l.add(M.boisF, boite(0.35, ha - 0.4, 0.35), [cote * (xi - 3.4), (ha - 0.4) / 2, -116.2], [0, 0, 0]);
		// volée B : le long du mur avant, x de cote·7 à cote·0,5, y 11 → 18
		const x0 = 7, x1 = 0.5, hb = 7;
		for (let i = 0; i < N_PAS_B; i++) {
			const x = x0 + ((i + 0.5) * (x1 - x0)) / N_PAS_B, y = ha + ((i + 1) * hb) / N_PAS_B;
			l.add(M.bois, boite(Math.abs(x1 - x0) / N_PAS_B + 0.08, 0.28, 3.0), [cote * x, y - 0.14, -114.9], [0, 0, 0]);
		}
		const lgB = Math.hypot(x0 - x1, hb), angB = Math.atan2(hb, x0 - x1);
		l.add(M.boisF, boite(lgB, 1.0, 0.3), [cote * (x0 + x1) / 2, ha + hb / 2 - 0.4, -116.5], [0, 0, -cote * angB]);
		// main courante côté vide de la volée A
		l.add(M.boisF, boite(0.16, 0.16, lgA), [cote * (xi - 3.05), ha / 2 + 2.8, (z0 + z1) / 2], [-angA, 0, 0]);
		for (let i = 1; i < N_PAS_A; i += 3) {const z = z0 + (i * (z1 - z0)) / N_PAS_A, y = (i * ha) / N_PAS_A; l.add(M.boisF, boite(0.12, 3.2, 0.12), [cote * (xi - 3.05), y + 1.6, z], [0, 0, 0]);}
		return l.fusion();
	}, [cote, M]);
	return <Maillages lot={lot} />;
};
/** Mécanisme de l'horloge (salle du haut) : bâti de fer sur 4 pieds, roues dentées qui tournent (`vitesse`), balancier, arbre vers le
 *  cadran, les deux arbres de remontage qui sortent du mur derrière les serrures. Repère : celui de la tour. */
const Mecanisme: React.FC<{t: number; vitesse: number; M: Mats}> = ({t, vitesse, M}) => {
	const [x, y, z] = MG.mecanisme, a = t * vitesse;
	const yc = y + 4.6;
	return (<group>
		{/* bâti */}
		{[[-2.8, -1.4], [2.8, -1.4], [-2.8, 1.4], [2.8, 1.4]].map(([dx, dz], i) => <mesh key={i} material={M.fer} position={[x + dx, y + 1.6, z + dz]} castShadow><boxGeometry args={[0.35, 3.2, 0.35]} /></mesh>)}
		<mesh material={M.fer} position={[x, y + 3.3, z]} castShadow receiveShadow><boxGeometry args={[6.2, 0.3, 3.4]} /></mesh>
		{[-1.3, 1.3].map((dz) => <mesh key={dz} material={M.fer} position={[x, yc + 0.6, z + dz]} castShadow><boxGeometry args={[6.0, 0.22, 0.22]} /></mesh>)}
		{[-2.9, 2.9].map((dx) => [-1.3, 1.3].map((dz) => <mesh key={`${dx}${dz}`} material={M.fer} position={[x + dx, yc - 0.2, z + dz]} castShadow><boxGeometry args={[0.22, 2.0, 0.22]} /></mesh>))}
		{/* roues */}
		<group position={[x - 1.4, yc, z]}><Engrenage r={1.5} dents={40} ep={0.18} rayons={5} angle={a * 0.25} /></group>
		<group position={[x + 0.6, yc + 0.4, z - 0.4]}><Engrenage r={0.75} dents={20} ep={0.16} rayons={4} angle={-a * 0.5} c="#c89a3a" /></group>
		<group position={[x + 1.8, yc - 0.3, z + 0.3]}><Engrenage r={1.05} dents={28} ep={0.16} rayons={4} angle={a * 0.36} /></group>
		<group position={[x + 2.2, yc + 0.9, z - 0.5]}><Engrenage r={0.45} dents={12} ep={0.14} rayons={0} angle={-a * 0.84} c="#b8b8c0" /></group>
		<group position={[x - 0.2, yc + 1.2, z + 0.6]}><Engrenage r={0.6} dents={16} ep={0.14} rayons={3} angle={a * 0.62} c="#d8a43a" /></group>
		{/* balancier, pendu à l'avant du bâti, oscillation lente */}
		<group position={[x, y + 3.1, z + 1.75]}><Balancier long={2.6} r={0.5} angle={Math.sin(t * Math.PI * 0.5) * 0.18 * Math.min(1, vitesse * 4 + 0.15)} /></group>
		{/* arbre vers le cadran (horizontal le long de z, au centre du cadran) et renvoi d'angle */}
		<mesh material={M.fer} position={[0, MG.cadran[1], (z + MG.cadran[2]) / 2 - 0.6]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.12, 0.12, Math.abs(MG.cadran[2] - z) - 1.2, 10]} /></mesh>
		<mesh material={M.fer} position={[0, (yc + MG.cadran[1]) / 2 + 0.6, z - 0.2]}><cylinderGeometry args={[0.12, 0.12, MG.cadran[1] - yc + 0.4, 10]} /></mesh>
		<mesh material={M.or} position={[0, MG.cadran[1], z - 0.2]}><sphereGeometry args={[0.35, 12, 10]} /></mesh>
		{/* arbres de remontage, derrière les serrures */}
		{[MG.serrureSoleil, MG.serrureLune].map((s, i) => (<group key={i}>
			<mesh material={M.or} position={[s[0], s[1], -113.55]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.45, 0.45, 0.25, 20]} /></mesh>
			<mesh material={M.fer} position={[s[0], s[1], -114.6]} rotation={[Math.PI / 2, 0, 0]}><boxGeometry args={[0.22, 2.0, 0.22]} /></mesh>
			<group position={[s[0], s[1], -115.5]}><Engrenage r={0.42} dents={12} ep={0.12} rayons={0} angle={i ? a * 0.2 : -a * 0.2} /></group>
		</group>))}
	</group>);
};

type PropsTour = {t: number; heure: number; fenetreHaut: number; porteJour: number; porteNuit: number; rouages: number; cloche: number; M: Mats};
/** La tour : murs percés (portes, fentes, fenêtres, cadran), planchers, escaliers, salle du haut, beffroi, toit, girouette. */
const Tour: React.FC<PropsTour> = ({t, heure, fenetreHaut, porteJour, porteNuit, rouages, cloche, M}) => {
	const T = MG.tour, D = T.demi, e = T.ep, H = T.plafond + 0.8, xi = D - e;
	const murs = useMemo(() => {
		// face avant (z = −112 → −113,4) : cadran (trou rond), fenêtres hautes, fentes ; face arrière : fentes ; côtés : porte, fentes, fenêtre de la salle
		const avant = murPerce(2 * D, H, e, [{x: 0, y: MG.cadran[1] - MG.rCadran, w: 2 * MG.rCadran, h: 0, rond: true}, {x: -8.2, y: 21.5, w: 2.6, h: 3.6, k: 1.2}, {x: 8.2, y: 21.5, w: 2.6, h: 3.6, k: 1.2}, {x: -6, y: 6, w: 0.7, h: 3, carre: true}, {x: 6, y: 6, w: 0.7, h: 3, carre: true}]);
		const arriere = murPerce(2 * D, H, e, [{x: -5, y: 9, w: 0.7, h: 3.2, carre: true}, {x: 5, y: 9, w: 0.7, h: 3.2, carre: true}, {x: 0, y: 24, w: 2.2, h: 3.5, k: 1.2}]);
		// côté ouest (ry +π/2 : x local = −(z − TZ)) ; porte à z −130,5 → x local +6,5 ; fenêtre de la salle à z −124 → 0 ; fentes z −121 → −3
		const cote = (s: number) => murPerce(2 * xi, H, e, [{x: s * 6.5, y: 0, w: 4, h: 6.2, k: 1.0}, {x: -s * 3, y: 5, w: 0.7, h: 3, carre: true}, {x: -s * 3, y: 11.5, w: 0.7, h: 3, carre: true}, {x: 0, y: 21.2, w: 3.2, h: 4.6, k: 1.2}]);
		return {avant, arriere, ouest: cote(1), est: cote(-1)};
	}, []);
	const [cx, , cz] = T.c;
	const mGlow = useMemo(() => new THREE.MeshBasicMaterial({map: texGlow(), transparent: true, depthWrite: false, toneMapped: false, ...ADDITIF}), []);
	mGlow.color.setRGB(1.6 * fenetreHaut, 1.2 * fenetreHaut, 0.8 * fenetreHaut);
	return (<group>
		{/* murs */}
		<mesh geometry={murs.avant} material={M.pierre} position={[cx, 0, cz + D - e / 2]} castShadow receiveShadow />
		<mesh geometry={murs.arriere} material={M.pierre} position={[cx, 0, cz - D + e / 2]} rotation={[0, Math.PI, 0]} castShadow receiveShadow />
		<mesh geometry={murs.ouest} material={M.pierre} position={[cx - D + e / 2, 0, cz]} rotation={[0, Math.PI / 2, 0]} castShadow receiveShadow />
		<mesh geometry={murs.est} material={M.pierre} position={[cx + D - e / 2, 0, cz]} rotation={[0, -Math.PI / 2, 0]} castShadow receiveShadow />
		{/* chaînes d'angle et soubassement, corniches */}
		{[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], i) => <mesh key={i} geometry={pave(2.4, H, 2.4, 0.15)} material={M.pierreC} position={[cx + sx * (D - 0.9), H / 2, cz + sz * (D - 0.9)]} castShadow receiveShadow />)}
		{[[0, D + 0.3, 2 * D + 1.2, 0.6], [0, -D - 0.3, 2 * D + 1.2, 0.6], ...[-1, 1].flatMap((sx) => [[sx * (D + 0.3), -133.6, 0.6, 5.6], [sx * (D + 0.3), -119.2, 0.6, 18.6]])].map(([x, z, w, d], i) => <mesh key={`s${i}`} geometry={boite(w, 1.2, d)} material={M.pierreC} position={[x, 0.6, i < 2 ? cz + z : z]} castShadow receiveShadow />)}
		{[-1, 1].map((sx) => <mesh key={`m${sx}`} geometry={boite(2.4, 0.3, 4.6)} material={M.pierreC} position={[sx * (D + 1.2), 0.15, -130.5]} receiveShadow />)}
		{[T.sol2 - 0.4, T.plafond + 0.4].map((y) => <mesh key={y} geometry={boite(2 * D + 1.0, 0.7, 2 * D + 1.0)} material={M.pierreC} position={[cx, y, cz]} castShadow receiveShadow />)}
		{/* cadran (face avant) et serrures */}
		<group position={MG.cadran}><Cadran heure={heure} M={M} /></group>
		<group position={MG.serrureSoleil}><Serrure lune={false} M={M} /></group>
		<group position={MG.serrureLune}><Serrure lune M={M} /></group>
		{/* fenêtres hautes : appuis ; la fenêtre de nuit est allumée (lampe derrière, lueur dans l'ouverture) */}
		{[-8.2, 8.2].map((x) => <mesh key={x} geometry={boite(3.6, 0.45, 1.0)} material={M.pierreC} position={[x, 21.3, -111.7]} castShadow />)}
		<mesh material={mGlow} position={[8.2, 23.8, -112.9]} renderOrder={6}><planeGeometry args={[3.0, 5.2]} /></mesh>
		{[-8.2, 8.2].map((x) => <group key={`c${x}`} position={[x, 0, -112.3]}>
			<mesh material={M.boisF} position={[0, 23.6, 0]}><boxGeometry args={[0.14, 4.4, 0.12]} /></mesh>
			<mesh material={M.boisF} position={[0, 24.4, 0]}><boxGeometry args={[2.6, 0.14, 0.12]} /></mesh>
		</group>)}
		<mesh material={matUni("#c8603a", 0.9, 0, 0, true)} position={[9.15, 24.2, -113.1]}><boxGeometry args={[0.7, 4.6, 0.06]} /></mesh>
		{/* portes : battants de bois (pivot côté arrière), `porteJour`/`porteNuit` 0 fermée → 1 ouverte vers l'intérieur */}
		{[[-1, porteJour], [1, porteNuit]].map(([s, k]) => (
			<group key={s} position={[cx + s * (D - e / 2), 0, -130.5 - 2]} rotation={[0, -s * rad(100) * k, 0]}>
				<mesh geometry={arche(3.9, 8.1, 0.3)} material={M.boisF} position={[0, 0, 1.95]} rotation={[0, Math.PI / 2, 0]} castShadow receiveShadow />
				{[1.2, 4.4].map((y) => <mesh key={y} material={M.fer} position={[-s * 0.2, y, 2]}><boxGeometry args={[0.08, 0.22, 3.6]} /></mesh>)}
				<mesh material={M.or} position={[-s * 0.25, 2.8, 3.4]}><torusGeometry args={[0.25, 0.06, 6, 14]} /></mesh>
			</group>
		))}
		{/* plancher de la salle du haut (trémies des deux escaliers à l'avant), plafond, sol du rez */}
		<mesh geometry={boite(2 * xi, 0.6, 18.2)} material={M.plancher} position={[cx, T.sol2 - 0.3, -125.5]} castShadow receiveShadow />
		{[[-8.8, 3.6], [0, 1.0], [8.8, 3.6]].map(([x, w], i) => <mesh key={i} geometry={boite(w, 0.6, 3.0)} material={M.plancher} position={[x, T.sol2 - 0.3, -114.9]} castShadow receiveShadow />)}
		{[-1, 1].map((s) => <group key={s}>
			<mesh material={M.boisF} position={[s * 3.75, T.sol2 + 1.6, -116.5]}><boxGeometry args={[6.5, 0.18, 0.18]} /></mesh>
			{[0.8, 2.4, 4.0, 5.6, 6.6].map((x) => <mesh key={x} material={M.boisF} position={[s * x, T.sol2 + 0.8, -116.5]}><boxGeometry args={[0.14, 1.6, 0.14]} /></mesh>)}
		</group>)}
		<mesh geometry={boite(2 * xi, 0.8, 2 * xi)} material={M.pierreC} position={[cx, T.plafond + 0.4, cz]} castShadow receiveShadow />
		{[-4, 0, 4].map((z) => <mesh key={z} material={M.boisF} position={[cx, T.plafond - 0.4, cz + z]} castShadow><boxGeometry args={[2 * xi, 0.8, 0.7]} /></mesh>)}
		<mesh geometry={boite(2 * xi, 0.2, 2 * xi)} material={M.sol} position={[cx, 0.15, cz]} receiveShadow />
		{/* la ligne continue au sol du rez et sur le plancher du haut */}
		<mesh material={M.laiton} position={[0, 0.27, cz]} receiveShadow><boxGeometry args={[0.24, 0.04, 2 * xi]} /></mesh>
		<mesh material={M.laiton} position={[0, T.sol2 + 0.02, -125.5]} receiveShadow><boxGeometry args={[0.24, 0.04, 18.2]} /></mesh>
		<Escalier cote={-1} M={M} />
		<Escalier cote={1} M={M} />
		<Mecanisme t={t} vitesse={rouages} M={M} />
		{/* lampe à huile près de la fenêtre allumée */}
		<group position={[10.0, 22.6, -115.4]}>
			<mesh material={M.fer} position={[0, 1.4, 0]}><boxGeometry args={[0.1, 1.6, 0.1]} /></mesh>
			<mesh material={fenetreHaut > 0.05 ? matLumi("#ffbf70", 1.2 + fenetreHaut * 1.4) : matUni("#8a7a5a", 0.4)} position={[0, 0.2, 0]}><boxGeometry args={[0.55, 0.8, 0.55]} /></mesh>
			<mesh material={M.fer} position={[0, 0.72, 0]}><coneGeometry args={[0.45, 0.35, 4]} /></mesh>
		</group>
		{fenetreHaut > 0.02 && <Point p={[9.6, 23.4, -115.8]} c="#ffa850" i={34 * fenetreHaut} portee={11} />}
		{/* lumière du cadran dans la salle (jour chaud / nuit froide), rayons des fenêtres */}
		<Point p={[-2.6, 25.5, -114.8]} c="#ffd8a0" i={34} portee={19} />
		<Point p={[2.6, 25.5, -114.8]} c="#a8c0ff" i={26} portee={19} />
		<Faisceau de={[11.0, 26.5, -124]} vers={[3, 18, -120.5]} c="#a8c0ff" i={600} angle={16} portee={26} />
		{/* lanternes de l'escalier du jour (palier, pied) ; veilleuse froide de l'escalier de la nuit */}
		{([[-10.2, 14.5, -116.2, 1], [-10.2, 6.5, -127, 0.7]] as [number, number, number, number][]).map(([x, y, z, k], i) => <group key={i} position={[x, y, z]}>
			<mesh material={M.fer} position={[0.25, 0.6, 0]}><boxGeometry args={[0.5, 0.08, 0.08]} /></mesh>
			<mesh material={matLumi("#ffc070", 2.2)} position={[0.5, 0, 0]}><boxGeometry args={[0.4, 0.6, 0.4]} /></mesh>
			<Halo p={[0.5, 0, 0]} c="#ffb060" s={2.2} o={0.4} />
			<Point p={[1.0, 0, 0]} c="#ffb468" i={26 * k} portee={13} />
		</group>)}
		<Point p={[8.5, 9, -122]} c="#8aa8ff" i={9} portee={14} />
		<Rayon de={[13, 27.5, -124]} vers={[5.5, 18, -123.5]} c="#9ab4ff" r0={1.2} r1={2.6} o={0.12} />
		<Rayon de={[-13, 27.5, -124]} vers={[-6, 18, -123.5]} c="#ffe0a8" r0={1.2} r1={2.8} o={0.12} />
		{/* fentes : rayons fins dans l'escalier */}
		{[[-1, 6.5], [-1, 13], [1, 6.5], [1, 13]].map(([s, y], i) => <Rayon key={i} de={[s * 12.5, y + 1.5, -121]} vers={[s * 5.5, y - 3.5, -121.5]} c={s < 0 ? "#ffe2b0" : "#9ab4ff"} r0={0.3} r1={0.9} o={0.1} />)}
		<Poussiere centre={[0, 9, cz]} etendue={[20, 16, 20]} n={160} c="#ffe8c0" t={t} taille={0.08} o={0.35} />
		{/* beffroi : piliers d'angle, arcs ouverts, cloche ; toit d'ardoise, flèche et girouette soleil / lune */}
		{[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], i) => <mesh key={i} geometry={pave(3.2, T.beffroi - H, 3.2, 0.2)} material={M.pierreC} position={[cx + sx * (D - 1.6), (H + T.beffroi) / 2, cz + sz * (D - 1.6)]} castShadow receiveShadow />)}
		{[0, 1, 2, 3].map((k) => <mesh key={k} geometry={murPerce(2 * D - 6.4, T.beffroi - H, 1.0, [{x: 0, y: 0, w: 10, h: 5, k: 1.0}])} material={M.pierre} position={[cx + Math.sin(k * Math.PI / 2) * (D - 0.5), H, cz + Math.cos(k * Math.PI / 2) * (D - 0.5)]} rotation={[0, k * Math.PI / 2, 0]} castShadow receiveShadow />)}
		<mesh geometry={boite(2 * D + 1.6, 1.0, 2 * D + 1.6)} material={M.pierreC} position={[cx, T.beffroi + 0.5, cz]} castShadow receiveShadow />
		<group position={[cx, T.beffroi - 1.0, cz]}><Cloche h={5.5} balance={Math.sin(t * 3.4) * 0.35 * cloche} /></group>
		<Point p={[-5, 41, cz + 4]} c="#ffe2b8" i={16} portee={12} />
		<Point p={[5, 41, cz + 4]} c="#9ab4ff" i={12} portee={12} />
		<mesh geometry={toitCroupe(2 * D + 3, 2 * D + 3, T.toit - T.beffroi - 1)} material={M.ardoise} position={[cx, T.beffroi + 1.0, cz]} castShadow receiveShadow />
		<mesh material={M.fer} position={[cx, T.toit + 2.5, cz]}><cylinderGeometry args={[0.12, 0.2, 6, 8]} /></mesh>
		<group position={[cx, T.toit + 4.6, cz]} rotation={[0, rad(8), 0]}>
			<mesh material={M.or} position={[-1.1, 0, 0]}><circleGeometry args={[1.0, 24]} /></mesh>
			{Array.from({length: 8}, (_, i) => <mesh key={i} material={M.or} position={[-1.1 + Math.cos(i * Math.PI / 4) * 1.4, Math.sin(i * Math.PI / 4) * 1.4, 0]} rotation={[0, 0, i * Math.PI / 4]}><boxGeometry args={[0.6, 0.14, 0.06]} /></mesh>)}
			<mesh material={M.or} position={[1.2, 0, 0]}><ringGeometry args={[0.55, 1.0, 24, 1, rad(60), rad(240)]} /></mesh>
		</group>
	</group>);
};

// ================================================================ intérieurs de la maison de Léo et papi (zone "maison")
const texPapier = () => toile("mg-papier-salon", 256, 256, (g) => {
	g.fillStyle = "#e8dcc0"; g.fillRect(0, 0, 256, 256);
	for (let x = 0; x < 256; x += 32) {g.fillStyle = "rgba(170,120,90,0.18)"; g.fillRect(x, 0, 12, 256);}
	g.fillStyle = "rgba(120,140,90,0.35)"; for (let x = 16; x < 256; x += 64) for (let y = 16; y < 256; y += 64) {g.beginPath(); g.ellipse(x + 6, y, 6, 10, 0, 0, 7); g.fill();}
}, [4, 2]);
const texRue = () => toile("mg-dehors-rue", 1024, 512, (g) => {
	const d = g.createLinearGradient(0, 0, 0, 300); d.addColorStop(0, "#5a9ae8"); d.addColorStop(1, "#cfe6fa"); g.fillStyle = d; g.fillRect(0, 0, 1024, 512);
	const r = alea(5);
	for (let i = 0; i < 6; i++) {const x = i * 180 - 20, w = 160 + r() * 30, h = 260 + r() * 120; g.fillStyle = PASTELS[i % PASTELS.length]; g.fillRect(x, 512 - h, w, h);
		g.fillStyle = "#efe6d4"; g.fillRect(x, 512 - h, w, 10);
		for (let k = 0; k < 3; k++) for (let j = 0; j < 2; j++) {g.fillStyle = "#2a3446"; g.fillRect(x + 30 + j * 70, 512 - h + 40 + k * 90, 36, 56); g.fillStyle = VOLETS[(i + j) % VOLETS.length]; g.fillRect(x + 12 + j * 70, 512 - h + 40 + k * 90, 16, 56); g.fillRect(x + 68 + j * 70, 512 - h + 40 + k * 90, 16, 56);}}
	g.fillStyle = "rgba(255,240,200,0.25)"; g.fillRect(0, 0, 1024, 512);
});
type MurDef = {trous?: {x: number; y: number; w: number; h: number; carre?: boolean; k?: number}[]};
/** Pièce fermée W × D × H : murs extrudés percés (ils projettent l'ombre : le soleil n'entre que par les fenêtres), sol, plafond.
 *  Murs : 0 = fond (z = −D/2), 1 = gauche (x = −W/2), 2 = droite (x = +W/2), 3 = devant (z = +D/2). */
const Piece: React.FC<{W: number; D: number; H: number; mur: THREE.Material; sol: THREE.Material; murs?: MurDef[]; plinthe?: THREE.Material}> = ({W, D, H, mur, sol, murs = [], plinthe}) => {
	const e = 0.5;
	const defs: [number, number, number, number][] = [[0, -D / 2 - e / 2, 0, W + 2 * e], [-W / 2 - e / 2, 0, Math.PI / 2, D], [W / 2 + e / 2, 0, -Math.PI / 2, D], [0, D / 2 + e / 2, Math.PI, W + 2 * e]];
	return (<group>
		<mesh geometry={boite(W, 0.2, D)} material={sol} position={[0, -0.1, 0]} receiveShadow />
		<mesh geometry={boite(W + 2 * e, 0.4, D + 2 * e)} material={matUni("#f2ece2", 0.9)} position={[0, H + 0.2, 0]} castShadow receiveShadow />
		{defs.map(([x, z, ry, w], i) => <mesh key={i} geometry={murPerce(w, H, e, (murs[i]?.trous ?? []).map((q) => ({...q})))} material={mur} position={[x, 0, z]} rotation={[0, ry, 0]} castShadow receiveShadow />)}
		{plinthe && ([[0, -D / 2 + 0.06, 0, W], [-W / 2 + 0.06, 0, Math.PI / 2, D], [W / 2 - 0.06, 0, -Math.PI / 2, D], [0, D / 2 - 0.06, Math.PI, W]] as [number, number, number, number][]).map(([x, z, ry, w], i) => <mesh key={`p${i}`} geometry={boite(w, 0.5, 0.12)} material={plinthe} position={[x, 0.25, z]} rotation={[0, ry, 0]} />)}
	</group>);
};
/** Fenêtre vue de l'intérieur (cadre, croisillons, appui) posée dans un trou de mur ; `dehors` = toile de la rue au soleil. */
const Croisee: React.FC<{w: number; h: number; M: Mats; dehors?: boolean}> = ({w, h, M, dehors = true}) => {
	const mRue = useMemo(() => new THREE.MeshBasicMaterial({map: texRue(), color: new THREE.Color(1.25, 1.25, 1.25), toneMapped: false}), []);
	return (<group>
		{[[0, h / 2, 0.14, h], [-w / 2, h / 2, 0.24, h], [w / 2, h / 2, 0.24, h], [0, h, w + 0.24, 0.24], [0, h * 0.58, w, 0.12]].map(([x, y, ww, hh], i) => <mesh key={i} material={M.blanc} position={[x, y, 0]}><boxGeometry args={[ww, hh, 0.2]} /></mesh>)}
		<mesh material={M.blanc} position={[0, -0.12, 0.25]} receiveShadow><boxGeometry args={[w + 0.8, 0.24, 0.9]} /></mesh>
		{dehors && <mesh material={mRue} position={[0, h / 2 + 2, -24]}><planeGeometry args={[60, 30]} /></mesh>}
	</group>);
};
/** Volets en béton vus de l'intérieur (derrière la fenêtre) : deux dalles grises, fentes de soleil aux bords (`ouvert` 0…1). */
const VoletsBeton: React.FC<{w: number; h: number; M: Mats; ouvert?: number; fente?: number}> = ({w, h, M, ouvert = 0, fente = 1}) => {
	const lum = useMemo(() => matLumi("#ffc070", 2.8), []);
	return (<group position={[0, 0, -0.7]}>
		{[-1, 1].map((s) => <group key={s} position={[s * (w / 2 + 0.05), 0, 0]} rotation={[0, s * rad(95) * ouvert, 0]}>
			<mesh material={M.beton} position={[-s * (w / 4 + 0.01), h / 2, 0]} castShadow><boxGeometry args={[w / 2 + 0.02, h + 0.6, 0.5]} /></mesh>
		</group>)}
		{fente > 0 && ouvert < 0.05 && <>
			<mesh material={lum} position={[0, h / 2, 0.3]}><boxGeometry args={[0.05 * fente, h, 0.02]} /></mesh>
			<mesh material={lum} position={[0, -0.02, 0.3]}><boxGeometry args={[w, 0.04 * fente, 0.02]} /></mesh>
			<mesh material={lum} position={[0, h + 0.1, 0.3]}><boxGeometry args={[w, 0.03 * fente, 0.02]} /></mesh>
		</>}
	</group>);
};
const Chaise: React.FC<{p: V3; ry?: number; M: Mats; h?: number}> = ({p, ry = 0, M, h = 1}) => (
	<group position={p} rotation={[0, rad(ry), 0]} scale={[1, h, 1]}>
		<mesh material={M.bois} position={[0, 1.9, 0]} castShadow receiveShadow><boxGeometry args={[1.9, 0.2, 1.8]} /></mesh>
		<mesh material={M.bois} position={[0, 3.3, -0.82]} castShadow><boxGeometry args={[1.9, 2.6, 0.18]} /></mesh>
		{[[-0.82, -0.78], [0.82, -0.78], [-0.82, 0.78], [0.82, 0.78]].map(([x, z], i) => <mesh key={i} material={M.boisF} position={[x, 0.95, z]} castShadow><boxGeometry args={[0.18, 1.9, 0.18]} /></mesh>)}
	</group>
);
/** Les personnages ont des jambes de 2 unités : une assise à 1,9 les laisserait pendre dans le vide (assise de cuisine ramenée à ~1,1). */
const H_CHAISE = 0.45;
const Table: React.FC<{p: V3; w: number; d: number; M: Mats; nappe?: string}> = ({p, w, d, M, nappe}) => (
	<group position={p}>
		<mesh material={M.bois} position={[0, 2.8, 0]} castShadow receiveShadow><boxGeometry args={[w, 0.24, d]} /></mesh>
		{nappe && <mesh material={matUni(nappe, 0.9)} position={[0, 2.94, 0]} receiveShadow><boxGeometry args={[w * 0.9, 0.04, d * 0.9]} /></mesh>}
		{[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], i) => <mesh key={i} material={M.boisF} position={[sx * (w / 2 - 0.3), 1.35, sz * (d / 2 - 0.3)]} castShadow><boxGeometry args={[0.26, 2.7, 0.26]} /></mesh>)}
	</group>
);
const Cuisine: React.FC<{t: number; M: Mats; aimant?: number}> = ({M, aimant = 1}) => {
	const C = MG.cuisine, W = C.W, D = C.D, H = C.H;
	const carreau = matJeu("mg-carreau", damier2("mg-carreau", "#e8dcc4", "#b86a48"), 3, {rug: 0.55});
	const faience = useMemo(() => new THREE.MeshStandardMaterial({roughness: 0.25, map: toile("mg-faience", 256, 256, (g) => {
		g.fillStyle = "#a8b8c8"; g.fillRect(0, 0, 256, 256);
		for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {g.fillStyle = (i + j) % 3 ? "#f2f5f8" : "#3a6aa8"; g.fillRect(i * 64 + 3, j * 64 + 3, 58, 58); if ((i + j) % 3 === 0) {g.fillStyle = "#f2f5f8"; g.beginPath(); g.arc(i * 64 + 32, j * 64 + 32, 14, 0, 7); g.fill();}}
	}, [5, 2.3])}), []);
	const mur = matJeu("mg-mur-cuisine", enduit("mg-mur-cuisine", "#f4e2b8"), 6, {rug: 0.95, relief: 0.8});
	return (<group>
		<Piece W={W} D={D} H={H} mur={mur} sol={carreau} plinthe={M.boisF} murs={[{trous: [{x: 3, y: 3.2, w: 5, h: 5.2, carre: true}]}, {trous: [{x: 2, y: 3.0, w: 6, h: 5.6, carre: true}]}, {}, {}]} />
		<group position={[3, 3.2, -D / 2]}><Croisee w={5} h={5.2} M={M} /></group>
		<group position={[-W / 2, 3.0, -2]} rotation={[0, Math.PI / 2, 0]}><Croisee w={6} h={5.6} M={M} /></group>
		{/* plan de travail, évier, faïence, étagère, pots de géranium sur l'appui */}
		<mesh material={faience} position={[-5, 5.4, -D / 2 + 0.06]}><boxGeometry args={[10, 4.6, 0.1]} /></mesh>
		<mesh material={M.blanc} position={[-5, 1.5, -D / 2 + 1.2]} castShadow receiveShadow><boxGeometry args={[10, 3.0, 2.4]} /></mesh>
		<mesh material={M.bois} position={[-5, 3.05, -D / 2 + 1.2]} castShadow receiveShadow><boxGeometry args={[10.4, 0.2, 2.6]} /></mesh>
		<mesh material={matUni("#d8dce2", 0.25, 0.8)} position={[-3.2, 3.1, -D / 2 + 1.2]}><boxGeometry args={[2.6, 0.12, 1.6]} /></mesh>
		<mesh material={matUni("#c8ccd2", 0.25, 0.8)} position={[-3.2, 4.3, -D / 2 + 0.5]}><cylinderGeometry args={[0.08, 0.08, 2.2, 8]} /></mesh>
		{[-8.8, -6.8, -4.8, -1.4].map((x, i) => <mesh key={x} material={matUni(VOLETS[i * 2 % VOLETS.length], 0.6)} position={[x, 1.5, -D / 2 + 2.45]}><boxGeometry args={[1.8, 2.4, 0.1]} /></mesh>)}
		<mesh material={M.bois} position={[-5, 8.9, -D / 2 + 0.6]} castShadow><boxGeometry args={[8, 0.2, 1.2]} /></mesh>
		{[-8, -6.8, -5.6, -4.4, -3.0, -1.8].map((x, i) => <mesh key={x} material={matUni(["#c8643c", "#3a6aa8", "#e8d8a0", "#6a8a3a", "#f4f0e4", "#b84a3a"][i], 0.5)} position={[x, 9.6, -D / 2 + 0.6]} castShadow><cylinderGeometry args={[0.4, 0.4, 1.2 + (i % 2) * 0.4, 12]} /></mesh>)}
		{[1.6, 3, 4.4].map((x) => <group key={x} position={[x, 3.4, -D / 2 + 0.6]}><mesh material={M.terre}><cylinderGeometry args={[0.45, 0.35, 0.7, 10]} /></mesh>{[0, 1, 2, 3].map((k) => <mesh key={k} material={k % 2 ? M.feuille : matUni("#e83a4a", 0.7)} position={[Math.cos(k * 1.6) * 0.3, 0.6 + (k % 2) * 0.2, Math.sin(k * 1.6) * 0.3]} scale={0.32} geometry={SPH} />)}</group>)}
		{/* table, chaises (celle de papi au fond) */}
		<Table p={C.table} w={7} d={4.4} M={M} nappe="#9cbcdc" />
		<Chaise p={C.chaisePapi} ry={0} M={M} h={H_CHAISE} />
		<Chaise p={[C.table[0] + 1.6, 0, C.table[2] + 3.4]} ry={180} M={M} h={H_CHAISE} />
		<Chaise p={[C.table[0] - 4.6, 0, C.table[2]]} ry={90} M={M} h={H_CHAISE} />
		{/* frigo à aimants (arrondi, crème) */}
		<group position={C.frigo}>
			<mesh geometry={pave(3.4, 7.4, 2.8, 0.5)} material={matUni("#efe8d8", 0.35, 0.05)} position={[0, 3.7, 0]} castShadow receiveShadow />
			<mesh material={matUni("#c8c4bc", 0.3, 0.6)} position={[-1.3, 4.6, 1.45]}><boxGeometry args={[0.16, 1.6, 0.2]} /></mesh>
			<mesh material={matUni("#d8d2c4", 0.4)} position={[0, 5.3, 1.42]}><boxGeometry args={[3.2, 0.06, 0.06]} /></mesh>
			{[[0.4, 6.2, "#e83a4a"], [1.0, 5.9, "#3a6aa8"], [-0.2, 4.6, "#f6d23a"], [0.8, 4.2, "#3f8a5a"], [0.2, 3.4, "#ff8a32"], [1.1, 2.6, "#c44ad8"], [-0.4, 6.6, "#2a8a8a"]].filter((_, i) => i > 0 || aimant > 0).map(([x, y, c], i) => <mesh key={i} material={matUni(c as string, 0.5)} position={[x as number, y as number, 1.45]}><boxGeometry args={[0.36, 0.3, 0.1]} /></mesh>)}
			{[[0.6, 5.0], [-0.1, 3.9]].map(([x, y], i) => <mesh key={`f${i}`} material={matUni("#fbf6ea", 0.9)} position={[x, y, 1.42]} rotation={[0, 0, (i - 0.5) * 0.2]}><boxGeometry args={[0.9, 1.1, 0.03]} /></mesh>)}
		</group>
		{/* buffet (le cadre photo s'y pose, MG.cuisine.cadre) */}
		<group position={C.buffet}>
			<mesh material={M.bois} position={[0, 1.6, 0]} castShadow receiveShadow><boxGeometry args={[2.2, 3.2, 6]} /></mesh>
			{[-1.5, 1.5].map((z) => <mesh key={z} material={M.boisF} position={[-1.12, 1.55, z]}><boxGeometry args={[0.06, 2.4, 2.6]} /></mesh>)}
			<mesh material={matUni("#f4f0e4", 0.9)} position={[0, 3.22, 0]}><boxGeometry args={[1.8, 0.02, 3]} /></mesh>
		</group>
		{/* départ d'escalier (coin du fond à gauche) qui monte dans une trémie */}
		<group position={[-W / 2 + 1.7, 0, -D / 2 + 0.2]}>
			{Array.from({length: 9}, (_, i) => <mesh key={i} material={M.bois} position={[0, 0.6 + i * 1.2 - 0.12, 2 + i * 1.0]} castShadow receiveShadow><boxGeometry args={[3.2, 0.3, 1.05]} /></mesh>)}
			{Array.from({length: 9}, (_, i) => <mesh key={`c${i}`} material={M.blanc} position={[0, 0.3 + i * 1.2 - 0.12, 2.5 + i * 1.0]} receiveShadow><boxGeometry args={[3.2, 0.9, 0.1]} /></mesh>)}
			<mesh material={M.boisF} position={[1.7, 5.4, 6.2]} rotation={[rad(-50), 0, 0]}><boxGeometry args={[0.16, 0.16, 14]} /></mesh>
			<mesh material={M.boisF} position={[1.7, 1.8, 2.1]}><boxGeometry args={[0.3, 3.6, 0.3]} /></mesh>
		</group>
		{/* suspension */}
		<mesh material={M.fer} position={[C.table[0], H - 1.4, C.table[2]]}><cylinderGeometry args={[0.03, 0.03, 2.8, 6]} /></mesh>
		<mesh material={matUni("#e8d8b0", 0.6, 0, 0.5)} position={[C.table[0], H - 2.9, C.table[2]]}><coneGeometry args={[1.1, 0.8, 16, 1, true]} /></mesh>
		<Point p={[C.table[0], H - 3.2, C.table[2]]} c="#ffd8a0" i={22} portee={14} />
		<Rayon de={[3, 7.5, -D / 2 - 0.5]} vers={[1.2, 0, -D / 2 + 4.8]} c="#fff0c8" r0={1.6} r1={2.6} o={0.1} />
		<Point p={[0, H - 1.2, 4]} c="#fff0dc" i={20} portee={22} />
		<Poussiere centre={[-6, 5, -2]} etendue={[10, 6, 8]} n={120} c="#fff0c8" t={0} taille={0.06} o={0.4} />
	</group>);
};
const Salon: React.FC<{t: number; M: Mats; volets: number}> = ({M, volets}) => {
	const S = MG.salon, W = S.W, D = S.D, H = S.H;
	const papier = useMemo(() => new THREE.MeshStandardMaterial({map: texPapier(), roughness: 0.9}), []);
	return (<group>
		<Piece W={W} D={D} H={H} mur={papier} sol={M.plancher} plinthe={M.boisF} murs={[{trous: [{x: -6, y: 2.8, w: 5, h: 6, carre: true}, {x: 6, y: 2.8, w: 5, h: 6, carre: true}]}, {}, {}, {}]} />
		{[-6, 6].map((x) => <group key={x} position={[x, 2.8, -D / 2]}><Croisee w={5} h={6} M={M} dehors={volets < 0.95} /><VoletsBeton w={5} h={6} M={M} ouvert={1 - volets} /></group>)}
		{/* rais de soleil des fentes sur le plancher (traits fins), poussière */}
		{volets > 0.95 && [-6, 6].map((x) => <group key={`r${x}`}>
			<mesh material={matLumi("#ffc070", 1.7)} position={[x, 0.03, -D / 2 + 3.4]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.08, 5.2]} /></mesh>
			<Rayon de={[x, 8.6, -D / 2 - 0.2]} vers={[x, 0, -D / 2 + 5.8]} c="#ffd090" r0={0.02} r1={0.08} o={0.16} />
		</group>)}
		<mesh material={matUni("#7a3a3a", 0.95)} position={[-1, 0.03, 1]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[12, 8]} /></mesh>
		{/* fauteuil de papi (velours vert, accoudoirs, coussin creusé) */}
		<group position={S.fauteuil} rotation={[0, rad(8), 0]}>
			<mesh geometry={pave(3.6, 1.6, 3.2, 0.3)} material={matUni("#4a6a44", 0.95)} position={[0, 1.6, 0]} castShadow receiveShadow />
			<mesh geometry={pave(3.6, 3.6, 0.9, 0.3)} material={matUni("#4a6a44", 0.95)} position={[0, 3.7, -1.3]} castShadow receiveShadow />
			{[-1, 1].map((k) => <mesh key={k} geometry={pave(0.8, 1.6, 3.2, 0.3)} material={matUni("#3e5c3a", 0.95)} position={[k * 1.6, 2.9, 0]} castShadow />)}
			<mesh geometry={pave(2.6, 0.5, 2.4, 0.2)} material={matUni("#557a4e", 0.95)} position={[0, 2.55, 0.25]} castShadow />
		</group>
		{/* guéridon du téléphone (MG.salon.telephone) ; table avec l'assiette de papi (MG.salon.assiette) */}
		<group position={[S.telephone[0], 0, S.telephone[2]]}>
			<mesh material={M.boisF} position={[0, 1.45, 0]} castShadow><cylinderGeometry args={[0.15, 0.3, 2.9, 10]} /></mesh>
			<mesh material={M.bois} position={[0, 2.95, 0]} castShadow receiveShadow><cylinderGeometry args={[1.1, 1.1, 0.12, 20]} /></mesh>
		</group>
		<Table p={S.table} w={7} d={4.4} M={M} nappe="#f2e6d0" />
		<Chaise p={[S.table[0] - 1.3, 0, S.table[2] - 2.9]} ry={0} M={M} />
		<Chaise p={[S.table[0] + 1.4, 0, S.table[2] + 2.9]} ry={180} M={M} />
		<group position={S.assiette}>
			<mesh material={matUni("#f8f6f0", 0.3)}><cylinderGeometry args={[0.7, 0.55, 0.1, 24]} /></mesh>
			<mesh material={matUni("#c87a3a", 0.7)} position={[0.1, 0.1, 0]} scale={[0.35, 0.12, 0.28]} geometry={SPH2} />
			{[[-0.25, 0.2], [0.3, -0.25], [-0.1, -0.3]].map(([x, z], i) => <mesh key={i} material={matUni("#5a9a3a", 0.7)} position={[x, 0.1, z]} scale={0.13} geometry={SPH2} />)}
			<mesh material={matUni("#d8d8de", 0.3, 0.8)} position={[0.95, 0, 0]}><boxGeometry args={[0.1, 0.03, 1.1]} /></mesh>
		</group>
		{/* bibliothèque, horloge murale, lampadaire allumé */}
		<group position={[W / 2 - 0.9, 0, -2]}>
			<mesh material={M.boisF} position={[0, 4, 0]} castShadow receiveShadow><boxGeometry args={[1.6, 8, 7]} /></mesh>
			{[1.6, 3.4, 5.2, 7.0].map((y) => Array.from({length: 9}, (_, i) => <mesh key={`${y}${i}`} material={matUni(["#8a2a2a", "#2a4a7a", "#c8a040", "#3a6a3a", "#6a4a8a"][(i + y * 3) % 5 | 0], 0.8)} position={[-0.7, y + 0.7, -3 + i * 0.7]}><boxGeometry args={[0.4, 1.3 + (i % 3) * 0.15, 0.55]} /></mesh>))}
		</group>
		<group position={[-W / 2 + 2, 0, D / 2 - 2]}>
			<mesh material={M.fer} position={[0, 3.2, 0]}><cylinderGeometry args={[0.06, 0.06, 6.4, 8]} /></mesh>
			<mesh material={new THREE.MeshStandardMaterial({color: "#f0dcb0", roughness: 0.8, emissive: "#ffd890", emissiveIntensity: 0.7, side: THREE.DoubleSide})} position={[0, 6.6, 0]}><cylinderGeometry args={[0.6, 0.9, 1.0, 18, 1, true]} /></mesh>
		</group>
		<Point p={[-W / 2 + 2, 6.4, D / 2 - 2]} c="#ffcf88" i={34} portee={18} />
	</group>);
};
const Chambre: React.FC<{t: number; M: Mats}> = ({M}) => {
	const C = MG.chambre, W = C.W, D = C.D, H = C.H;
	const mur = useMemo(() => new THREE.MeshStandardMaterial({roughness: 0.95, map: toile("mg-mur-chambre2", 256, 256, (g) => {g.fillStyle = "#c89a6a"; g.fillRect(0, 0, 256, 256); g.fillStyle = "rgba(255,240,210,0.18)"; for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 14, 256);}, [5, 3])}), []);
	return (<group>
		<Piece W={W} D={D} H={H} mur={mur} sol={M.plancher} plinthe={M.blanc} murs={[{trous: [{x: 2, y: 3.0, w: 5, h: 5.4, carre: true}]}, {}, {}, {}]} />
		<group position={[2, 3.0, -D / 2]}><Croisee w={5} h={5.4} M={M} dehors={false} /><VoletsBeton w={5} h={5.4} M={M} /></group>
		{/* un seul trait de soleil : il tombe de la fente du milieu et vient accrocher le bord du lit */}
		<Rayon de={[2, 8.4, -D / 2 - 0.2]} vers={[1.2, 0, -D / 2 + 5.4]} c="#ffc070" r0={0.02} r1={0.07} o={0.2} />
		<mesh material={matLumi("#ffb860", 1.6)} position={[0.6, 0.03, -D / 2 + 4.2]} rotation={[-Math.PI / 2, 0, rad(32)]}><planeGeometry args={[0.08, 7.0]} /></mesh>
		{/* lit de Léo (tête au mur gauche), couette à étoiles, oreiller */}
		<group position={C.lit}>
			<mesh material={M.bois} position={[0, 0.9, 0]} castShadow receiveShadow><boxGeometry args={[4.4, 1.8, 9.4]} /></mesh>
			<mesh geometry={pave(4.2, 0.9, 9.0, 0.3)} material={matUni("#f4f0e8", 0.9)} position={[0, 2.2, 0]} castShadow receiveShadow />
			<mesh geometry={pave(4.4, 0.5, 6.0, 0.25)} material={matUni("#2a5aa0", 0.9)} position={[0, 2.85, 1.4]} castShadow receiveShadow />
			<mesh geometry={pave(3.0, 0.8, 1.6, 0.35)} material={matUni("#fbf8f0", 0.9)} position={[0, 2.95, -3.4]} castShadow />
			<mesh material={M.bois} position={[0, 2.8, -4.75]} castShadow><boxGeometry args={[4.6, 5.6, 0.3]} /></mesh>
		</group>
		{/* table de nuit (le bocal s'y pose : MG.chambre.tableNuit) */}
		<group position={[C.tableNuit[0], 0, C.tableNuit[2]]}>
			<mesh material={M.bois} position={[0, 1.15, 0]} castShadow receiveShadow><boxGeometry args={[2.2, 2.3, 2.0]} /></mesh>
			<mesh material={M.boisF} position={[0, 1.4, 1.02]}><boxGeometry args={[1.8, 0.7, 0.06]} /></mesh>
		</group>
		{/* affiches, étagère de jouets, tapis */}
		{[[-W / 2 + 0.06, 6, 3, "#e8a030"], [-W / 2 + 0.06, 6.5, -6, "#3aa0a0"]].map(([x, y, z, c], i) => <mesh key={i} material={matUni(c as string, 0.8)} position={[x as number, y as number, z as number]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[2.6, 3.4]} /></mesh>)}
		<mesh material={M.bois} position={[W / 2 - 0.6, 5, 0]} castShadow><boxGeometry args={[1.2, 0.2, 6]} /></mesh>
		{[-2, -0.6, 0.8, 2.2].map((z, i) => <mesh key={z} material={matUni(["#c83a2a", "#f6d23a", "#3a6aa8", "#3f8a5a"][i], 0.6)} position={[W / 2 - 0.6, 5.6, z]} castShadow geometry={i % 2 ? SPH2 : undefined} scale={i % 2 ? 0.5 : 1}>{i % 2 ? null : <boxGeometry args={[0.8, 1.0, 0.8]} />}</mesh>)}
		<mesh material={matUni("#e8a85a", 0.95)} position={[1, 0.03, 2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[3.2, 32]} /></mesh>
		<Point p={[2, 7.5, -D / 2 + 2.5]} c="#ffb870" i={2.2} portee={18} />
	</group>);
};

// ================================================================ le lieu
export type PropsMinuteGrise = {t: number;
	/** minute grise 0…1 */ gris?: number;
	/** heure des aiguilles (6 = six heures ; 6 + 1/60 = 6 h 01) */ heure?: number;
	/** fenêtre allumée en haut de la tour (0…1) */ fenetreHaut?: number;
	/** volets en béton de la façade 3a (0 ouverts → 1 fermés) ; aussi ceux du salon */ volets?: number;
	/** portes de la tour (0 fermée → 1 ouverte) */ porteJour?: number; porteNuit?: number;
	/** vitesse des rouages (1 = normale, 0,15 = « à peine ») ; cloche qui se balance (0…1) */ rouages?: number; cloche?: number;
	/** "ville" (dehors + dedans de la tour) ou "maison" (cuisine, salon, chambre de Léo) */ zone?: "ville" | "maison";
	/** force de la rosée côté nuit (1 par défaut) */ rosee?: number;
	/** aimant rouge du frigo (1 présent, 0 absent : il tombe en 15d) */ aimant?: number;
	/** direction du soleil et de la lune DESSINÉS dans le ciel (la lumière vient d'Eclairage4) */ soleilCiel?: V3; luneCiel?: V3};
export const LieuMinuteGrise: React.FC<PropsMinuteGrise> = ({t, gris = 0, heure = 5.95, fenetreHaut = 1, volets = 0, porteJour = 0, porteNuit = 0, rouages = 1, cloche = 0, zone = "ville", rosee = 1, aimant = 1, soleilCiel, luneCiel}) => {
	const M = useMemo(MATS, []);
	const O = MG.O;
	const boiteTour: [V3, V3] = [[O[0] - 10.65, -1, O[2] + TZ - 10.65], [O[0] + 10.65, MG.tour.plafond + 0.3, O[2] + TZ + 10.65]];
	if (zone === "maison") return (<group>
		<JourNuitGlobal t={t} x={O[0]} O={O} gris={0} rosee={0} />
		<group position={MG.cuisine.O}><Cuisine t={t} M={M} aimant={aimant} /></group>
		<group position={MG.salon.O}><Salon t={t} M={M} volets={volets} /></group>
		<group position={MG.chambre.O}><Chambre t={t} M={M} /></group>
	</group>);
	return <Ville t={t} M={M} gris={gris} heure={heure} fenetreHaut={fenetreHaut} volets={volets} porteJour={porteJour} porteNuit={porteNuit} rouages={rouages} cloche={cloche} rosee={rosee} boiteTour={boiteTour} soleilCiel={soleilCiel} luneCiel={luneCiel} />;
};
type PropsVille = {t: number; M: Mats; gris: number; heure: number; fenetreHaut: number; volets: number; porteJour: number; porteNuit: number; rouages: number; cloche: number; rosee: number; boiteTour: [V3, V3]; soleilCiel?: V3; luneCiel?: V3};
const Ville: React.FC<PropsVille> = ({t, M, gris, heure, fenetreHaut, volets, porteJour, porteNuit, rouages, cloche, rosee, boiteTour, soleilCiel, luneCiel}) => {
	const O = MG.O, F = MG.rue.facade;
	const {lot, deco} = useMemo(() => {
		const l = new Lot(), D: Deco = {fleurs: [], feuilles: [], pots: [], arbres: [], lampes: []}, r = alea(606);
		// rangées qui bordent la rue de la ligne, des deux côtés (même rythme, maisons différentes)
		// maisons réservées (côté jour) : celle de Léo et papi (jaune, volets bleus), la façade 3a (rose pâle, volets en béton à part)
		const reserve: {z: number; w: number; m: Partial<Maison>}[] = [{z: MG.maisonLeo[2], w: 18, m: {c: 1, v: 0, et: 2, toit: "tuiles", balcon: true, seed: 2412}}, {z: MG.facade3a[2], w: 16, m: {c: 2, et: 2, toit: "terrasse", nue: true, seed: 3131}}];
		for (const cote of [-1, 1]) {
			let z = MG.rue.z1 + 4;
			while (z > MG.rue.z0 + 6) {
				const res = cote < 0 ? reserve.find((q) => z > q.z + q.w / 2 - 0.5 && z - 24 < q.z + q.w / 2) : undefined;
				if (res) {
					// on comble jusqu'à la maison réservée, puis on la pose
					const gap = z - (res.z + res.w / 2) - 0.4;
					if (gap > 9) ajouteMaison(l, {x: cote * (F + 8), z: z - gap / 2, ry: -cote * Math.PI / 2, w: gap, d: 16, et: 2, toit: "terrasse", seed: Math.floor(r() * 99999), detail: true}, M, D);
					ajouteMaison(l, {x: cote * (F + 8), z: res.z, ry: -cote * Math.PI / 2, w: res.w, d: 16, et: 2, toit: "tuiles", seed: 1, detail: true, ...res.m}, M, D);
					z = res.z - res.w / 2 - 0.4; continue;
				}
				const w = 15 + Math.floor(r() * 7), et = 2 + (r() < 0.45 ? 1 : 0);
				const cz = z - w / 2;
				const muret = cote > 0 && Math.abs(cz - MG.muretCoq[2]) < w / 2 + 20;
				if (!muret) ajouteMaison(l, {x: cote * (F + 8), z: cz, ry: -cote * Math.PI / 2, w, d: 16, et, toit: r() < 0.5 ? "tuiles" : "terrasse", seed: Math.floor(r() * 99999), detail: true, balcon: r() < 0.4}, M, D);
				z -= w + (r() < 0.2 ? 5 : 0.4);
			}
		}
		// place de la tour : couronne de maisons tournées vers la tour
		for (let k = 0; k < 14; k++) {
			const a = -Math.PI / 2 + ((k + 0.5) / 14) * Math.PI * 2;
			if (Math.abs(Math.cos(a)) < 0.42) continue; // ouvertures de la rue (devant et derrière la tour)
			const R = 50, x = Math.cos(a) * R, z = TZ + Math.sin(a) * R;
			if (Math.abs(x) < 9 && z > TZ) continue;
			ajouteMaison(l, {x, z, ry: Math.atan2(-x, -(z - TZ)), w: 18, d: 14, et: 2 + (k % 3 === 0 ? 1 : 0), toit: k % 2 ? "tuiles" : "terrasse", seed: 3000 + k, detail: true, balcon: k % 3 === 1}, M, D);
		}
		// îlots derrière (grille irrégulière), moins détaillés, jusqu'au lointain
		for (const cote of [-1, 1]) for (let gx = 0; gx < 9; gx++) for (let gz = -14; gz <= 13; gz++) {
			const X = cote * (46 + gx * 26 + (r() - 0.5) * 3), Z = gz * 26 + (r() - 0.5) * 4;
			if (Math.hypot(X, Z - TZ) < 66) continue;
			if (r() < 0.1) continue;
			if (cote > 0 && X > 30 && X < 78 && Z > 92 && Z < 152) continue; // verger derrière le muret du coq (ciel libre pour la lune)
			const w = 14 + Math.floor(r() * 6), d = 14 + Math.floor(r() * 4), face = [Math.PI / 2, -Math.PI / 2, 0, Math.PI][Math.floor(r() * 4)];
			ajouteMaison(l, {x: X, z: Z, ry: face, w, d, et: 2 + (r() < 0.35 ? 1 : 0) + (gx > 5 && r() < 0.3 ? 1 : 0), toit: r() < 0.55 ? "tuiles" : "terrasse", seed: Math.floor(r() * 99999), detail: gx < 2}, M, D);
		}
		// derrière la tour : la rue de la ligne continue, maisons des deux côtés jusqu'au lointain
		for (const cote of [-1, 1]) {
			let z = TZ - 60;
			while (z > -420) {const w = 15 + Math.floor(r() * 6); ajouteMaison(l, {x: cote * (F + 8), z: z - w / 2, ry: -cote * Math.PI / 2, w, d: 16, et: 2 + (r() < 0.4 ? 1 : 0), toit: r() < 0.5 ? "tuiles" : "terrasse", seed: Math.floor(r() * 99999), detail: false}, M, D); z -= w + 0.6;}
		}
		return {lot: l.fusion(), deco: D};
	}, [M]);
	const inst = useMemo(() => {
		const r = alea(77);
		const arbres: {p: V3; s: number}[] = [...deco.arbres];
		// arbres de la place et des cours (hors rue)
		for (const [x, z] of [[-22, TZ + 26], [22, TZ + 26], [-28, TZ - 6], [28, TZ - 6], [-24, TZ - 30], [24, TZ - 30]]) arbres.push({p: [x, 0, z], s: 3.4});
		for (let i = 0; i < 16; i++) arbres.push({p: [40 + (i % 4) * 10 + r() * 3, 0, 100 + Math.floor(i / 4) * 11 + r() * 3], s: 1.8 + r() * 0.6});
		for (let i = 0; i < 160; i++) {const x = (r() < 0.5 ? -1 : 1) * (40 + r() * 220), z = -360 + r() * 680; if (Math.hypot(x, z - TZ) < 70) continue; arbres.push({p: [x, 0, z], s: 2.4 + r() * 1.6});}
		const troncs = arbres.filter((a) => a.s > 1.5).map((a) => ({p: [a.p[0], a.p[1] + a.s * 0.9, a.p[2]] as V3, s: [0.35 * a.s / 3, a.s * 1.8, 0.35 * a.s / 3] as V3}));
		const couronnes = arbres.map((a, i) => ({p: [a.p[0], a.p[1] + (a.s > 1.5 ? a.s * 2.3 : 0.25), a.p[2]] as V3, s: [a.s * 1.25, a.s * (a.s > 1.5 ? 1.1 : 0.9), a.s * 1.25] as V3, ry: i, c: ["#4a8a3a", "#5a9a40", "#3a7a3a", "#6a9a48"][i % 4]}));
		return {troncs, couronnes};
	}, [deco]);
	const matsI = useMemo(() => ({fleur: new THREE.MeshStandardMaterial({roughness: 0.6}), feuille: new THREE.MeshStandardMaterial({roughness: 0.85}), pot: matUni("#b8643a", 0.85), couronne: new THREE.MeshStandardMaterial({roughness: 0.9, flatShading: true}), tronc: matUni("#6a4a30", 0.95)}), []);
	const potsI = useMemo(() => deco.pots.map((q) => ({p: [q.p[0], q.p[1] + 0.5 * q.s, q.p[2]] as V3, s: [q.s * 0.8, q.s, q.s * 0.8] as V3})), [deco]);
	const geoPot = useMemo(() => new THREE.CylinderGeometry(0.75, 0.55, 1, 10), []);
	const geoTronc = useMemo(() => new THREE.CylinderGeometry(0.7, 1, 1, 7).translate(0, -0.5, 0), []);
	const lampadaires = useMemo(() => {const L: {p: V3; nuit: boolean}[] = []; for (let z = MG.rue.z0 + 8; z < MG.rue.z1; z += 26) for (const s of [-1, 1]) L.push({p: [s * 10.6, 0.35, z + (s > 0 ? 13 : 0)], nuit: s > 0}); return L;}, []);
	const cz = TZ;
	return (<group>
		<JourNuitGlobal t={t} x={O[0]} O={O} gris={gris} rosee={rosee} boite={boiteTour} abri={[[O[0] - 13, MG.tour.plafond, O[2] + TZ - 13], [O[0] + 13, MG.tour.toit + 8, O[2] + TZ + 13]]} />
		<CielMG soleil={soleilCiel} lune={luneCiel} />
		{/* sols : la ville pavée, la campagne, la rue de la ligne (chaussée, trottoirs, bande de laiton), la place */}
		<mesh geometry={boite(2400, 0.2, 2400)} material={M.herbe} position={[0, -0.25, -100]} receiveShadow />
		<mesh geometry={boite(560, 0.2, 800)} material={M.sol} position={[0, -0.1, -40]} receiveShadow />
		<mesh geometry={boite(2 * MG.rue.trottoir, 0.08, 760)} material={M.pave} position={[0, 0.04, -40]} receiveShadow />
		{[-1, 1].flatMap((s) => [[-90, 340], [-420, -158]].map(([z0, z1]) => <group key={`${s}${z0}`}>
			<mesh geometry={boite(F - MG.rue.trottoir + 1, 0.35, z1 - z0)} material={M.trottoir} position={[s * (MG.rue.trottoir + (F - MG.rue.trottoir + 1) / 2), 0.175, (z0 + z1) / 2]} receiveShadow castShadow />
			<mesh geometry={boite(0.4, 0.4, z1 - z0)} material={M.pierreC} position={[s * (MG.rue.trottoir + 0.2), 0.2, (z0 + z1) / 2]} receiveShadow />
		</group>))}
		<mesh material={M.pave} position={[0, 0.08, cz]} receiveShadow><cylinderGeometry args={[MG.rPlace, MG.rPlace, 0.1, 64]} /></mesh>
		<mesh material={M.pierreC} position={[0, 0.07, cz]} receiveShadow><cylinderGeometry args={[MG.rPlace + 1.2, MG.rPlace + 1.2, 0.08, 64]} /></mesh>
		{/* la ligne : bande de laiton fine, À FLEUR des pavés (v1 : une marche en relief entre deux bordures beiges) ; moitié dorée côté jour, moitié argentée froide côté nuit */}
		<mesh material={M.laitonJour} position={[-0.04, 0.0805, -40]} receiveShadow><boxGeometry args={[0.08, 0.01, 760]} /></mesh>
		<mesh material={M.laitonNuit} position={[0.04, 0.0805, -40]} receiveShadow><boxGeometry args={[0.08, 0.01, 760]} /></mesh>
		<Maillages lot={lot} />
		<Instances geo={SPH} mat={matsI.fleur} items={deco.fleurs} ombre={false} />
		<Instances geo={SPH} mat={matsI.feuille} items={deco.feuilles} ombre={false} />
		<Instances geo={geoPot} mat={matsI.pot} items={potsI} />
		<Instances geo={geoTronc} mat={matsI.tronc} items={inst.troncs} />
		<Instances geo={SPH} mat={matsI.couronne} items={inst.couronnes} />
		{/* réverbères : allumés côté nuit (les plus proches éclairent vraiment), éteints côté jour */}
		{lampadaires.map((L, i) => <ReverbereMG key={i} p={L.p} on={L.nuit} lumiere={L.nuit && L.p[2] < 210} t={t} M={M} />)}
		{deco.lampes.map((p, i) => <group key={`a${i}`} position={p}><mesh material={matLumi("#ffc878", 2)}><boxGeometry args={[0.5, 0.7, 0.5]} /></mesh><Halo p={[0, 0, 0]} c="#ffb860" s={2.6} o={0.35} /></group>)}
		{/* place : bancs, réverbères de la place, pots */}
		{[[-1, 20], [1, 20], [-1, -28], [1, -28]].map(([s, dz], i) => <Banc key={i} p={[s * 26, 0, cz + dz]} ry={s * Math.PI / 2} M={M} />)}
		{[[-30, 12], [30, 12], [-30, -20], [30, -20]].map(([x, dz], i) => <ReverbereMG key={`p${i}`} p={[x, 0, cz + dz]} on={x > 0} lumiere={x > 0} t={t} M={M} />)}
		{/* muret du coq (côté nuit, dans une trouée entre deux maisons), jardin derrière */}
		<group position={[MG.muretCoq[0], 0, MG.muretCoq[2]]}>
			<mesh geometry={pave(18, 3.3, 1.6, 0.2)} material={M.muret} position={[0, 1.65, 0]} castShadow receiveShadow />
			<mesh geometry={pave(18.4, 0.35, 2.0, 0.1)} material={M.pierreC} position={[0, 3.45, 0]} castShadow receiveShadow />
			{[-6, 0, 6].map((x) => <mesh key={x} material={M.feuille2} position={[x, 2.6, -4]} scale={[2.6, 2.8, 2.6]} geometry={SPH} castShadow />)}
			<mesh geometry={boite(70, 0.12, 60)} material={M.herbe} position={[25, 0.06, -12]} receiveShadow />
			{[[-4, -14], [5, 12], [-6, 14]].map(([x, z], i) => <group key={`a${i}`} position={[x, 0, z]}>
				<mesh material={M.tronc} position={[0, 3, 0]} castShadow><cylinderGeometry args={[0.35, 0.5, 6, 7]} /></mesh>
				<mesh material={M.feuille} position={[0, 7.4, 0]} scale={[3.4, 3.0, 3.4]} geometry={SPH} castShadow />
			</group>)}
		</group>
		<Tour t={t} heure={heure} fenetreHaut={fenetreHaut} porteJour={porteJour} porteNuit={porteNuit} rouages={rouages} cloche={cloche} M={M} />
		<Facade3a volets={volets} M={M} />
		{/* lointain : collines, nuages du côté jour */}
		<Collines centre={COL.c} r0={COL.r0} r1={COL.r1} haut={COL.haut} seed={COL.seed} couleurs={["#7aa04a", "#6a9a48", "#8aac58", "#5a8a40"]} />
		<Hameaux />
		<NuagesJour gris={gris} soleil={soleilCiel ?? SOLEIL_CIEL} />
		{gris < 0.5 && <Poussiere centre={[-7, 6, 40]} etendue={[12, 10, 160]} n={260} c="#ffe8b8" t={t} taille={0.07} o={0.35} />}
	</group>);
};
/** Façade 3a (côté jour, rangée gauche, MG.facade3a) : deux grandes dalles de béton à charnière devant deux fenêtres de l'étage ;
 *  `volets` 0 = ouvertes (à plat contre le mur) → 1 = fermées sur la fenêtre. La façade regarde vers +x. */
const Facade3a: React.FC<{volets: number; M: Mats}> = ({volets, M}) => {
	const [x, , z] = MG.facade3a;
	const k = THREE.MathUtils.smoothstep(volets, 0, 1);
	return (<group position={[x + 0.6, 0, z]}>
		{/* une grosse dalle par fenêtre, charnière côté extérieur ; 0 = ouverte (perpendiculaire au mur), 1 = fermée sur la fenêtre */}
		{[-4, 4].map((dz) => {const s = dz > 0 ? 1 : -1; return (
			<group key={dz} position={[0, 14.2, dz + s * 1.85]} rotation={[0, -s * rad(95) * (1 - k), 0]}>
				<mesh material={M.beton} position={[0.3, 0, -s * 1.85]} castShadow receiveShadow><boxGeometry args={[0.6, 5.0, 3.7]} /></mesh>
				<mesh material={M.fer} position={[0.62, 0, -s * 3.1]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.22, 0.06, 6, 14]} /></mesh>
				{[-1.6, 1.6].map((y) => <mesh key={y} material={M.fer} position={[0.05, y, -s * 0.3]}><boxGeometry args={[0.3, 0.25, 0.9]} /></mesh>)}
			</group>);})}
	</group>);
};

// ================================================================ lumière (préréglages)
type P = Partial<Eclairage4Props>;
const face = (c: string, i: number) => ({c, i, az: 0, el: 8});
/** Soleil haut venu de derrière la rue (+z) et un peu du côté nuit : toits et cadran éclairés, rue au soleil côté jour. */
export const SOLEIL_MG: V3 = [0.32, 0.86, 0.42];
export const ECL_MG = {
	/** extérieur (les deux côtés dans la même image : le patch fait la nuit) */
	ligne: {amb: "jour", ciel: "#b4d6f4", brume: ["#c4dcf2", 360, 1400], hemi: ["#a8c4ff", "#d8c0a0", 1.35], soleil: {c: "#ffd8a0", i: 4.4, dir: SOLEIL_MG, ombre: 40},
		face: face("#dcdcff", 3.6), ombreSoleil: true, etal: {expo: 1.12, sat: 0.3, pastel: 0.04, lumieres: ["#fff4e0", 0.02], halo: 1.0}} as P,
	/** carte postale (plan aérien) : ombres sur toute la ville */
	carte: {amb: "jour", ciel: "#b4d6f4", brume: ["#c4dcf2", 620, 1700], hemi: ["#a8c4ff", "#d8c0a0", 1.3], soleil: {c: "#ffd49a", i: 4.6, dir: SOLEIL_MG, ombre: 170},
		etal: {expo: 1.1, sat: 0.32, contraste: 0.07, pastel: 0.02, lumieres: ["#fff4e0", 0.02], halo: 1.1}} as P,
	/** façade 3a : soleil au zénith, un peu de face */
	facade: {amb: "jour", ciel: "#cfe6fa", brume: ["#d8e6f2", 300, 1300], hemi: ["#a8c4ff", "#d8c0a0", 1.35], soleil: {c: "#fff0d0", i: 4.6, dir: [0.55, 1, 0.12], ombre: 30},
		face: face("#dcdcff", 3.6), ombreSoleil: true, etal: {expo: 1.12}} as P,
	/** minute grise (gris 1 dans le lieu) : un peu plus exposé, désaturé */
	gris: {amb: "jour", ciel: "#cfe6fa", brume: ["#d8e6f2", 260, 1200], hemi: ["#a8c4ff", "#d8c0a0", 1.35], soleil: {c: "#ffd8a0", i: 4.4, dir: SOLEIL_MG, ombre: 40},
		face: face("#e8dcf0", 3.8), ombreSoleil: true, etal: {expo: 1.2, sat: -0.05}} as P,
	/** dedans de la tour : soleil bas venu de l'ouest (fenêtre du jour, fentes), le patch garde l'intérieur sombre */
	tour: {amb: "jour", ciel: "#b4d6f4", brume: ["#c4dcf2", 300, 1300], hemi: ["#a8c4ff", "#d8c0a0", 1.35], soleil: {c: "#ffd8a0", i: 4.8, dir: [-1.0, 0.95, -0.35], ombre: 24},
		face: face("#e0d8ff", 3.2), etal: {expo: 1.3, vignette: 0.3}} as P,
	/** cuisine au soleil */
	cuisine: {amb: "salle", ciel: "#f4e8d0", brume: ["#f4e8d0", 60, 200], hemi: ["#fff0dc", "#c8a080", 0.62], soleil: {c: "#ffe2b0", i: 7, dir: [-1, 0.5, 0.25], ombre: 26},
		face: face("#fff0e0", 2.6), etal: {expo: 1.18, sat: 0.12, balance: "#fff6ec"}} as P,
	/** salon aux volets en béton : pénombre chaude, traits de soleil, lampadaire */
	salon: {amb: "salle", ciel: "#2a2018", brume: ["#2a2018", 60, 200], hemi: ["#ffe0c0", "#5a4030", 0.45], soleil: {c: "#ffe2b0", i: 4.0, dir: [0, 0.7, -0.9], ombre: 24},
		face: face("#ffe8d8", 2.4), etal: {expo: 1.25, sat: 0.12, vignette: 0.3}} as P,
	/** chambre aux volets fermés : presque noir, trait de soleil */
	chambre: {amb: "salle", ciel: "#120c08", brume: ["#120c08", 40, 160], hemi: ["#c8a888", "#3a2418", 0.3], soleil: {c: "#ffe2b0", i: 3.0, dir: [0.1, 0.7, -0.9], ombre: 20},
		face: face("#ffd8b8", 1.4), etal: {expo: 1.3, vignette: 0.35}} as P,
} satisfies Record<string, P>;
const LieuMG: React.FC<{t: number}> = ({t}) => <LieuMinuteGrise t={t} />;
/** Registre (à étaler dans `LIEUX` de Decors4 si besoin) : `minuteGrise`. */
export const LIEUX_MG = {minuteGrise: {O: MG.O, Comp: LieuMG as React.FC<{t: number}>, ecl: ECL_MG.ligne}};
