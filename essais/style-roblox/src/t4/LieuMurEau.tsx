// « Le mur d'eau » (v01, chaîne ville-absurde, 16/12/2026) : une ville coupée en deux par une frontière droite (x = 0 local).
// Côté sable (x < 0) : village du désert en pisé ocre, toits plats à parapets, bouts de poutres, arches, auvents rayés, jarres,
// palmiers secs, place à la fontaine à sec, école à horloge, maison de papi, grande dune qui domine le mur, dunes au loin.
// Côté eau (x > 0) : la même ville en miroir sous l'eau : maisons couvertes de corail et d'anémones, algues qui ondulent, bancs
// de poissons, lampadaires-méduses, caustiques au sol, rayons depuis la surface, bulles, brume bleue en profondeur, caserne.
// Le mur : paroi d'eau verticale (shader : ondulations, reflet du désert, reflet du soleil, caustiques), plus haute que les nuages,
// sur un socle de vieille pierre à coquillages ; au bout de la ville, la CACHETTE (rochers et ruine d'aqueduc, le mur y est plus
// fin, le cœur gravé « 1526 » sur un rocher), devant elle les barrières et la lanterne du gardien.
//
// L'eau est un VOLUME (x > 0, y < hauteur du mur) : chaque matière de la scène reçoit (onBeforeCompile, `EauGlobale`) une brume
// d'eau calculée sur la seule portion du rayon caméra → point qui traverse ce volume, et des caustiques au sol. Filmer à travers
// le mur marche donc dans les deux sens (contrechamp de Nina depuis le côté sable, Léo vu depuis l'eau). Le ciel est un dôme
// (`Ciel`) qui passe par la même brume : vu de l'eau, le ciel et la lune ondulent.
import React, {useLayoutEffect, useMemo, useRef} from "react";
import {TEMPS_VILLE} from "./AccessoiresVille";
import * as THREE from "three";
import {useFrame, useThree} from "@react-three/fiber";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {mergeGeometries} from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type {V3} from "./Decor4";
import {ADDITIF, Collines, Lot, Maillages, Point, Poussiere, Rayon, boite, cylindre, murPerce} from "./Archi4";
import {alea, nuance, toile} from "./Tex4";
import {dalles2, enduit, Jeu, matJeu, matLumi, matUni, normale, pierre2, rayure} from "./Mat4";
import type {Eclairage4Props} from "./Eclairage4";

const rad = THREE.MathUtils.degToRad;
export const MUR = {
	O: [-9000, 0, 0] as V3,
	/** hauteur de l'eau (haut du mur) ; socle de vieille pierre au pied */ H: 520, socle: 1.0,
	/** limites de la ville (z) et de la cachette */ z0: -126, z1: 126,
	cachette: {z: -162, leo: [-2.0, 0, -160.8] as V3, nina: [1.8, 0, -160.8] as V3, coeur: [-1.62, 0.72, -162.4] as V3, barrieres: -149},
	/** repères utiles aux plans */ panneau: [-1.7, 0, 9] as V3, ecole: [-17, 0, -36] as V3, horloge: [-11.1, 12.6, -42.4] as V3, papi: [-17, 0, 21] as V3,
	dune: [-14, 12.4, 64] as V3, place: [-38, 0, 0] as V3, placeEau: [38, 0, 0] as V3, caserne: [17, 0, -22] as V3,
};

// ================================================================ eau : brume volumique + caustiques (toutes les matières)
const U = {
	uEauOn: {value: 0}, uEauX: {value: 0}, uEauH: {value: 520}, uEauDens: {value: 0.028}, uEauT: {value: 0}, uEauCaus: {value: 0.9},
	uEauCol: {value: new THREE.Color("#1e8aa0")}, uEauHaut: {value: new THREE.Color("#7ee0e8")}, uEauBas: {value: new THREE.Color("#0c3a52")},
};
/** GLSL commun : portion du segment C → P dans l'eau (x > X, y < H), brume d'eau qui dépend de la direction, caustiques. */
export const EAU_GLSL = /* glsl */ `
uniform float uEauOn; uniform float uEauX; uniform float uEauH; uniform float uEauDens; uniform float uEauT; uniform float uEauCaus;
uniform vec3 uEauCol; uniform vec3 uEauHaut; uniform vec3 uEauBas;
float eauLongueur(vec3 C, vec3 P) {
	vec3 d = P - C; float s0 = 0.0, s1 = 1.0;
	if (abs(d.x) < 1e-4) { if (C.x <= uEauX) s1 = -1.0; } else { float sx = (uEauX - C.x) / d.x; if (d.x > 0.0) s0 = max(s0, sx); else s1 = min(s1, sx); }
	if (abs(d.y) < 1e-4) { if (C.y >= uEauH) s1 = -1.0; } else { float sy = (uEauH - C.y) / d.y; if (d.y > 0.0) s1 = min(s1, sy); else s0 = max(s0, sy); }
	return max(0.0, s1 - s0) * length(d);
}
vec3 eauTeinte(vec3 v) {
	vec3 e = mix(uEauCol, uEauHaut, smoothstep(0.05, 0.95, v.y));
	return mix(e, uEauBas, smoothstep(-0.05, -0.7, v.y));
}
vec3 eauBrume(vec3 col, vec3 C, vec3 P, float maxL) {
	float L = max(min(eauLongueur(C, P), maxL) - 4.0, 0.0);
	vec3 v = normalize(P - C);
	float k = 1.0 - exp(-uEauDens * (1.0 - 0.7 * smoothstep(0.0, 1.0, v.y)) * L);
	return mix(col, eauTeinte(v), k * uEauOn);
}
float eauCaustique(vec2 q, float t) {
	vec2 p = mod(q, 6.28318) - 250.0, i = p; float c = 1.0, inten = 0.005;
	for (int n = 0; n < 3; n++) { float tt = t * (1.0 - (3.5 / float(n + 1))); i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
		c += 1.0 / length(vec2(p.x / (sin(i.x + tt) / inten), p.y / (cos(i.y + tt) / inten))); }
	c /= 3.0; c = 1.17 - pow(c, 1.4); return clamp(pow(abs(c), 8.0), 0.0, 2.0);
}`;
const TYPES_PATCH = (m: THREE.Material) => {
	const a = m as unknown as Record<string, boolean>;
	return a.isMeshStandardMaterial || a.isMeshPhysicalMaterial || a.isMeshBasicMaterial || a.isMeshLambertMaterial || a.isMeshPhongMaterial || a.isMeshToonMaterial;
};
const patcher = (m: THREE.Material) => {
	if (m.userData.eau || !TYPES_PATCH(m)) return;
	m.userData.eau = true;
	const avant = m.onBeforeCompile, cle = m.customProgramCacheKey;
	m.onBeforeCompile = function (sh, r) {
		avant.call(this, sh, r);
		Object.assign(sh.uniforms, U);
		sh.vertexShader = "varying vec3 vEauW; varying vec3 vEauN;\n" + sh.vertexShader.replace("#include <project_vertex>", `#include <project_vertex>
		{vec4 w = vec4(transformed, 1.0); vec3 n = normal;
		#ifdef USE_INSTANCING
		w = instanceMatrix * w; n = mat3(instanceMatrix) * n;
		#endif
		vEauW = (modelMatrix * w).xyz; vEauN = mat3(modelMatrix) * n;}`);
		sh.fragmentShader = "varying vec3 vEauW; varying vec3 vEauN;\n" + EAU_GLSL + "\n" + sh.fragmentShader.replace("#include <fog_fragment>", `
		if (uEauOn > 0.5) {
			if (vEauW.x > uEauX && vEauW.y < uEauH && uEauCaus > 0.0) {
				float ln = length(vEauN); vec3 nn = ln > 1e-4 ? vEauN / ln : vec3(0.0, 1.0, 0.0);
				float c = eauCaustique(vEauW.xz * 0.32 + vec2(vEauW.y * 0.08), uEauT * 0.55);
				gl_FragColor.rgb *= 1.0 + uEauCaus * c * (0.25 + 0.75 * max(nn.y, 0.0)) * vec3(0.75, 1.0, 1.0);
			}
			gl_FragColor.rgb = eauBrume(gl_FragColor.rgb, cameraPosition, vEauW, 1e5);
		}
		#include <fog_fragment>`);
	};
	m.customProgramCacheKey = () => "eau-" + cle.call(m);
	m.needsUpdate = true;
};
/** À poser une fois dans la scène (le lieu le fait) : patche toutes les matières et règle l'eau (jour / nuit). */
export const EauGlobale: React.FC<{t: number; nuit?: boolean; x: number}> = ({t, nuit, x}) => {
	const {scene} = useThree();
	const regler = () => {
		U.uEauOn.value = 1; U.uEauX.value = x; U.uEauH.value = MUR.H; U.uEauT.value = t;
		U.uEauCaus.value = nuit ? 0.12 : 1.5; U.uEauDens.value = nuit ? 0.034 : 0.042;
		U.uEauCol.value.set(nuit ? "#05122e" : "#0b5c78"); U.uEauHaut.value.set(nuit ? "#142c5e" : "#2c9cc0"); U.uEauBas.value.set(nuit ? "#020818" : "#032234");
		TEMPS_VILLE.value = t;
		scene.traverse((o) => {const m = (o as THREE.Mesh).material; if (!m) return; (Array.isArray(m) ? m : [m]).forEach(patcher);});
	};
	useLayoutEffect(() => {regler(); return () => {U.uEauOn.value = 0;};});
	useFrame(regler);
	return null;
};

// ================================================================ ciel (dôme) : jour doré / nuit à lune, vu à travers l'eau
const CIEL_V = `varying vec3 vW; void main() {vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;}`;
const CIEL_F = `varying vec3 vW; uniform float uNuit; uniform vec3 uSoleil; uniform vec3 uLune; uniform vec3 uZen; uniform vec3 uHor; uniform vec3 uSol;
${EAU_GLSL}
float h2(vec2 p) {return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);}
void main() {
	vec3 C = cameraPosition, v = normalize(vW - C);
	float L = eauLongueur(C, vW);
	// à travers l'eau : la direction ondule (la lune et le soleil se tordent)
	if (L > 0.0 && uEauOn > 0.5) { v.x += 0.007 * sin(v.y * 40.0 + uEauT * 1.7) + 0.004 * sin(v.z * 63.0 - uEauT * 2.3); v.z += 0.006 * sin(v.y * 37.0 - uEauT * 1.3); v = normalize(v); }
	float y = v.y;
	vec3 c = mix(uHor, uZen, pow(smoothstep(-0.02, 0.75, y), 0.7));
	c = mix(c, uSol, smoothstep(0.0, -0.12, y));
	if (uNuit < 0.5) {
		float s = max(dot(v, normalize(uSoleil)), 0.0);
		c += vec3(1.0, 0.72, 0.42) * (pow(s, 8.0) * 0.35 + pow(s, 600.0) * 6.0);
	} else {
		vec2 g = floor(vec2(atan(v.z, v.x) * 260.0, y * 420.0)); float e = h2(g);
		c += vec3(0.8, 0.85, 1.0) * step(0.9965, e) * smoothstep(0.02, 0.3, y) * (L > 0.0 ? 0.35 : 2.0);
		float m = dot(v, normalize(uLune));
		float disque = smoothstep(0.99875, 0.99895, m);
		vec2 q = vec2(dot(v, normalize(cross(uLune, vec3(0.0, 1.0, 0.0)))), v.y - normalize(uLune).y) * 900.0;
		float cr = smoothstep(0.55, 0.5, length(q - vec2(12.0, 8.0)) / 14.0) + smoothstep(0.55, 0.5, length(q - vec2(-14.0, -6.0)) / 10.0) + smoothstep(0.55, 0.5, length(q - vec2(4.0, -16.0)) / 8.0);
		vec3 lune = vec3(1.0, 0.98, 0.92) * 2.6 * (1.0 - 0.22 * clamp(cr, 0.0, 1.0));
		c = mix(c, lune, disque) + vec3(0.35, 0.45, 0.9) * pow(max(m, 0.0), 400.0) * 0.8;
	}
	gl_FragColor = vec4(eauBrume(c, C, vW, 70.0), 1.0);
}`;
const Ciel: React.FC<{nuit?: boolean}> = ({nuit}) => {
	const m = useMemo(() => new THREE.ShaderMaterial({vertexShader: CIEL_V, fragmentShader: CIEL_F, side: THREE.BackSide, depthWrite: false, fog: false,
		uniforms: {...U, uNuit: {value: 0}, uSoleil: {value: new THREE.Vector3(-0.52, 0.48, 0.74)}, uLune: {value: new THREE.Vector3(0.78, 0.5, -0.36)},
			uZen: {value: new THREE.Color()}, uHor: {value: new THREE.Color()}, uSol: {value: new THREE.Color()}}}), []);
	m.uniforms.uNuit.value = nuit ? 1 : 0;
	m.uniforms.uZen.value.set(nuit ? "#040a2a" : "#1f62d4"); m.uniforms.uHor.value.set(nuit ? "#1c2c6e" : "#cfe2f2"); m.uniforms.uSol.value.set(nuit ? "#0a0e24" : "#e8c898");
	const {camera} = useThree();
	return <mesh material={m} position={camera.position.clone().sub(new THREE.Vector3(...MUR.O)).toArray()} renderOrder={-10} frustumCulled={false}><sphereGeometry args={[780, 48, 24]} /></mesh>;
};

// ================================================================ le mur : paroi d'eau verticale
const MUR_V = `varying vec3 vW; void main() {vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;}`;
const MUR_F = `varying vec3 vW; uniform float uNuit; uniform vec3 uSoleil; uniform vec3 uZen; uniform vec3 uHor; uniform vec3 uSable; uniform vec3 uTeinte; uniform vec2 uFin;
uniform sampler2D uFond; uniform vec2 uRes;
${EAU_GLSL}
void main() {
	vec3 C = cameraPosition, V = normalize(vW - C);
	bool sable = C.x < uEauX;
	float t = uEauT, y = vW.y, z = vW.z;
	float fin = 1.0 - smoothstep(uFin.y * 0.6, uFin.y, abs(z - uFin.x));
	vec2 g = vec2(0.07 * cos(z * 0.9 + t * 1.3 + y * 0.2) + 0.05 * cos(z * 2.3 - t * 1.9 + y * 0.7) + 0.03 * sin(z * 5.1 + y * 3.3 + t * 2.7),
		0.06 * cos(y * 0.8 - t * 1.1 + z * 0.3) + 0.045 * sin(y * 2.7 + t * 2.1 - z * 0.9) + 0.025 * cos(y * 6.1 - t * 3.0 + z * 1.7));
	// ondes basse fréquence pour la normale et la réfraction (les ondes fines se crénelaient en stries verticales en vue rasante) ;
	// les ondes fines, atténuées quand la paroi est vue de biais, ne servent qu'aux éclats du soleil
	vec2 gr = vec2(0.07 * cos(z * 0.9 + t * 1.3 + y * 0.2) + 0.04 * cos(z * 1.7 - t * 1.6 + y * 0.5), 0.06 * cos(y * 0.8 - t * 1.1 + z * 0.3) + 0.035 * sin(y * 1.9 + t * 1.8 - z * 0.6));
	float cos0 = abs(dot(-V, vec3(sable ? -1.0 : 1.0, 0.0, 0.0)));
	// anticrénelage : quand une onde fait moins de quelques pixels à l'écran (loin, ou paroi vue de biais), on l'efface
	float aa = clamp(1.0 / (1.0 + (fwidth(z) + fwidth(y)) * 2.5), 0.0, 1.0) * smoothstep(0.03, 0.35, cos0);
	gr *= aa;
	vec3 N = normalize(vec3(sable ? -1.0 : 1.0, gr.y + (g.y - gr.y) * cos0 * aa, gr.x + (g.x - gr.x) * cos0 * aa));
	float cosi = abs(dot(-V, N));
	float fres = 0.02 + 0.38 * pow(1.0 - cosi, 5.0);
	vec2 suv = gl_FragCoord.xy / uRes + gr * (0.05 - 0.025 * fin) * cosi * cosi;
	vec3 refr = texture2D(uFond, clamp(suv, 0.001, 0.999)).rgb;
	vec3 col = refr * mix(vec3(1.0), uTeinte * 1.25, 0.14 - 0.08 * fin);
	// reflet du ciel et du désert
	vec3 R = reflect(V, N);
	vec3 env = R.y > 0.0 ? mix(uHor, uZen, pow(R.y, 0.5)) : mix(uHor, uSable * 0.6, smoothstep(0.0, -0.08, R.y));
	col = mix(col, env * 0.9, fres);
	// reflets qui bougent : éclats du soleil et bandes de lumière qui courent sur la paroi
	float s = max(dot(R, normalize(uSoleil)), 0.0);
	col += (uNuit > 0.5 ? vec3(0.6, 0.7, 1.0) * 0.5 : vec3(1.0, 0.88, 0.66)) * (pow(s, 160.0) * 4.0 + pow(s, 12.0) * 0.08);
	// reflets qui bougent : réseau de caustiques doux sur la paroi (s'efface de loin et de biais)
	float bande = eauCaustique(vec2(z * 0.35, y * 0.35 - t * 0.1), t * 0.45) * aa * cosi;
	col += vec3(0.85, 0.97, 1.0) * bande * (uNuit > 0.5 ? 0.05 : 0.14);
	// ménisque : liseré clair et net au pied (sol ou socle), voile plus clair juste au-dessus
	float base = z < ${(MUR.z0 - 10).toFixed(1)} ? 0.0 : ${MUR.socle.toFixed(2)};
	float h = y - base - 0.035 * sin(z * 3.0 + t * 3.0);
	float men = 1.0 - smoothstep(0.0, 0.09, h), voile = (1.0 - smoothstep(0.05, 0.6, h)) * 0.35;
	vec3 blanc = uNuit > 0.5 ? vec3(0.55, 0.75, 1.0) : vec3(1.0);
	col = mix(col, blanc * 1.15, men * 0.9) + blanc * voile * 0.25;
	gl_FragColor = vec4(col, smoothstep(${MUR.H.toFixed(1)}, ${(MUR.H - 60).toFixed(1)}, y));
}`;
const ParoiEau: React.FC<{nuit?: boolean}> = ({nuit}) => {
	const {gl, scene, camera, size} = useThree();
	const ref = useRef<THREE.Mesh>(null);
	const W = Math.round(size.width * gl.getPixelRatio()), H = Math.round(size.height * gl.getPixelRatio());
	const fbo = useMemo(() => new THREE.WebGLRenderTarget(W, H, {type: THREE.HalfFloatType, depthBuffer: true}), [W, H]);
	const m = useMemo(() => new THREE.ShaderMaterial({vertexShader: MUR_V, fragmentShader: MUR_F, side: THREE.DoubleSide, transparent: true, depthWrite: false, fog: false,
		uniforms: {...U, uNuit: {value: 0}, uSoleil: {value: new THREE.Vector3(-0.52, 0.48, 0.74)}, uZen: {value: new THREE.Color()}, uHor: {value: new THREE.Color()},
			uSable: {value: new THREE.Color()}, uTeinte: {value: new THREE.Color()}, uFin: {value: new THREE.Vector2(MUR.cachette.z, 12)}, uFond: {value: null}, uRes: {value: new THREE.Vector2()}}}), []);
	m.uniforms.uNuit.value = nuit ? 1 : 0;
	m.uniforms.uZen.value.set(nuit ? "#0a1440" : "#2458c0"); m.uniforms.uHor.value.set(nuit ? "#1a2a68" : "#7aa8d8"); m.uniforms.uSable.value.set(nuit ? "#1a1a30" : "#c89860");
	m.uniforms.uTeinte.value.set(nuit ? "#3a6ab8" : "#5ad8e8");
	m.uniforms.uFond.value = fbo.texture; m.uniforms.uRes.value.set(W, H);
	// la scène sans la paroi, rendue juste avant l'image (la paroi y lit ce qu'il y a derrière elle)
	useFrame(() => {
		const me = ref.current; if (!me) return;
		me.visible = false; const avant = gl.getRenderTarget();
		gl.setRenderTarget(fbo); gl.clear(); gl.render(scene, camera); gl.setRenderTarget(avant);
		me.visible = true;
	});
	return <mesh ref={ref} material={m} position={[0, MUR.H / 2, 0]} rotation={[0, Math.PI / 2, 0]} renderOrder={8}><planeGeometry args={[900, MUR.H]} /></mesh>;
};

/** Nuages doux (cumulus peints) : grands sprites aux bords flous, dessous plus chaud ; remplacent les nuages à facettes. */
const texNuage = (k: number) => toile(`nuage-doux-${k}`, 512, 256, (g) => {
	g.clearRect(0, 0, 512, 256); const r = alea(900 + k);
	for (let i = 0; i < 26; i++) {
		const x = 70 + r() * 372, y = 150 - Math.sin(((x - 70) / 372) * Math.PI) * (40 + r() * 50) + r() * 20, rr = 30 + r() * 46;
		const d = g.createRadialGradient(x, y, rr * 0.2, x, y, rr); d.addColorStop(0, "rgba(255,255,255,0.95)"); d.addColorStop(0.65, "rgba(255,255,255,0.75)"); d.addColorStop(1, "rgba(255,255,255,0)");
		g.fillStyle = d; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill();
	}
	g.globalCompositeOperation = "source-atop"; const v = g.createLinearGradient(0, 60, 0, 220); v.addColorStop(0, "rgba(255,255,255,0)"); v.addColorStop(1, "rgba(220,170,140,0.45)"); g.fillStyle = v; g.fillRect(0, 0, 512, 256);
}, undefined, true);
const NuagesDoux: React.FC<{centre: V3; etendue: V3; n: number; seed: number; taille?: number}> = ({centre, etendue, n, seed, taille = 1}) => {
	const L = useMemo(() => {const r = alea(seed); return Array.from({length: n}, () => ({p: [centre[0] + (r() - 0.5) * etendue[0], centre[1] + (r() - 0.5) * etendue[1], centre[2] + (r() - 0.5) * etendue[2]] as V3, s: (40 + r() * 60) * taille, k: Math.floor(r() * 4)}));}, [n, seed]);
	return <>{L.map((c, i) => <sprite key={i} position={c.p} scale={[c.s, c.s / 2, 1]}><spriteMaterial map={texNuage(c.k)} color="#fffaf2" transparent depthWrite={false} fog={false} opacity={0.95} /></sprite>)}</>;
};
/** Neige marine : particules en suspension côté eau (petits grains qui dérivent, pris dans la brume d'eau). */
const NeigeMarine: React.FC<{t: number; nuit?: boolean; n?: number}> = ({t, nuit, n = 2600}) => {
	const {im, base} = useMemo(() => {
		const m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 4), new THREE.MeshBasicMaterial({color: "#ffffff", transparent: true, opacity: 0.55, depthWrite: true}), n), r = alea(4242);
		m.frustumCulled = false; m.renderOrder = 6;
		return {im: m, base: Array.from({length: n}, () => [2.5 + Math.pow(r(), 1.6) * 24, 0.3 + r() * 16, -178 + r() * 310, r() * 6.28, 0.012 + r() * 0.02])};
	}, [n]);
	(im.material as THREE.MeshBasicMaterial).color.set(nuit ? "#7a9ae0" : "#dff8ff"); (im.material as THREE.MeshBasicMaterial).opacity = 0.42;
	const o = new THREE.Object3D(), cam = useThree().camera.position, Ox = MUR.O[0];
	// aucun grain à moins de 5 unités de l'objectif (sinon éclat flou devant un visage)
	base.forEach(([x, y, z, g, s], i) => {o.position.set(x + Math.sin(t * 0.3 + g) * 0.3, y + ((t * 0.05 + g) % 1) * 0.6, z + Math.cos(t * 0.2 + g) * 0.3);
		const d = Math.hypot(o.position.x + Ox - cam.x, o.position.y - cam.y, o.position.z - cam.z); o.scale.setScalar(d < 5 ? 0 : s); o.updateMatrix(); im.setMatrixAt(i, o.matrix);});
	im.instanceMatrix.needsUpdate = true;
	return <primitive object={im} />;
};
/** Raie qui ondule (dans le mur, plan 2a) : corps en losange aplati, ailes qui battent lentement, longue queue. */
export const Raie: React.FC<{p: V3; t: number; s?: number; ry?: number}> = ({p, t, s = 1, ry = 0}) => {
	const geo = useMemo(() => {
		const g = new THREE.PlaneGeometry(4, 2.6, 16, 6), q = g.getAttribute("position");
		for (let i = 0; i < q.count; i++) {const x = q.getX(i), y = q.getY(i), lim = 1.3 * (1 - Math.abs(x) / 2.05) * (y > 0 ? 1 : 0.8); q.setXYZ(i, x, Math.max(-lim, Math.min(lim, y)), 0.18 * (1 - Math.abs(x) / 2));}
		g.rotateX(-Math.PI / 2); g.computeVertexNormals(); return g;
	}, []);
	const mat = useMemo(() => {
		const m = new THREE.MeshStandardMaterial({color: "#2a3a48", roughness: 0.6, side: THREE.DoubleSide});
		m.onBeforeCompile = (sh) => {sh.uniforms.uRt = U.uEauT; sh.vertexShader = "uniform float uRt;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n transformed.y += 0.55 * pow(abs(position.x) / 2.0, 1.6) * sin(uRt * 1.6 - abs(position.x) * 0.9 + position.z * 0.5);");};
		m.customProgramCacheKey = () => "raie"; return m;
	}, []);
	return (<group position={p} rotation={[0, ry, 0]} scale={s}>
		<mesh geometry={geo} material={mat} castShadow />
		<mesh material={matUni("#1e2a34", 0.6)} position={[0, 0, -2.6]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.03, 0.07, 2.6, 5]} /></mesh>
		{[-1, 1].map((k) => <mesh key={k} material={matUni("#e8eef0", 0.3)} position={[k * 0.35, 0.12, 0.9]} scale={0.08}><sphereGeometry args={[1, 8, 6]} /></mesh>)}
	</group>);
};

// ================================================================ matières
/** Sable : grain fin, rides de vent (relief), taches plus claires ; `eau` = sable du fond, plus froid, avec galets. */
export const jeuSable = (cle: string, base: string, rides = true): Jeu => {
	const S = 1024, r = alea(cle.length * 131 + 7);
	const hh = document.createElement("canvas"); hh.width = hh.height = S;
	const couleur = toile(`sable-${cle}`, S, S, (g) => {
		const h = hh.getContext("2d")!;
		g.fillStyle = base; g.fillRect(0, 0, S, S); h.fillStyle = "#808080"; h.fillRect(0, 0, S, S);
		for (let i = 0; i < 40; i++) {const x = r() * S, y = r() * S, rx = 60 + r() * 200, ry = 30 + r() * 90; g.fillStyle = r() < 0.5 ? "rgba(255,240,210,0.06)" : "rgba(120,70,20,0.06)"; g.beginPath(); g.ellipse(x, y, rx, ry, r() * 3, 0, 7); g.fill();}
		if (rides) for (let k = 0; k < 46; k++) {
			const y0 = (k / 46) * S + r() * 8;
			for (const [c, hc, dy, w] of [["rgba(255,236,200,0.10)", "rgba(255,255,255,0.35)", -3, 3], ["rgba(110,60,20,0.10)", "rgba(0,0,0,0.35)", 3, 4]] as [string, string, number, number][]) {
				for (const ctx of [g, h]) {ctx.strokeStyle = ctx === g ? c : hc; ctx.lineWidth = w; ctx.beginPath();
					for (let x = 0; x <= S; x += 16) {const y = y0 + dy + Math.sin(x * 0.012 + k) * 9 + Math.sin(x * 0.031 + k * 2) * 4; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);} ctx.stroke();}
			}
		}
		for (let i = 0; i < 26000; i++) {const s = 1 + r() * 2; g.fillStyle = r() < 0.5 ? `rgba(255,250,230,${0.12 * r()})` : `rgba(80,40,10,${0.14 * r()})`; g.fillRect(r() * S, r() * S, s, s);}
		if (!rides) for (let i = 0; i < 160; i++) {const x = r() * S, y = r() * S, s = 3 + r() * 9; g.fillStyle = nuance("#8a8a90", 0.8 + r() * 0.4); g.beginPath(); g.ellipse(x, y, s, s * 0.7, r() * 3, 0, 7); g.fill(); h.fillStyle = "#c0c0c0"; h.beginPath(); h.ellipse(x, y, s, s * 0.7, 0, 0, 7); h.fill();}
	}).image as HTMLCanvasElement;
	return {couleur, relief: normale(hh, 2.2)};
};
/** Toutes les matières du lieu (mises en cache par clé). */
const MATS = () => {
	const pise = ["#d9a066", "#cf9258", "#e2b07a", "#c8864c", "#dcae80"];
	const eauMur = ["#8fb4b8", "#7aa6ae", "#9cbcb8", "#86a2b0", "#a2c0bc"];
	const m: Record<string, THREE.Material> = {
		sable: matJeu("me-sable", jeuSable("me-sable", "#e2b67a"), 16, {rug: 1, relief: 0.9}),
		dune: matJeu("me-dune", jeuSable("me-dune", "#e8bc80"), 22, {rug: 1, relief: 1.1}),
		fond: matJeu("me-fond", jeuSable("me-fond", "#b8a882", false), 12, {rug: 1, relief: 1.2}),
		pave: matJeu("me-pave", dalles2("me-pave", ["#d6b48a", "#c9a476", "#deba92", "#bf9a6c", "#cfae84"], "#8a6a46", 7, 1024, 0.2, 0.15), 7, {rug: 0.95, relief: 1.2}),
		paveEau: matJeu("me-pave-eau", dalles2("me-pave-eau", ["#8aa2a4", "#768e94", "#98aeac", "#6a8288", "#a2b4b0"], "#2a3a40", 7, 1024, 0.2, 0.15), 7, {rug: 0.95, relief: 1.5}),
		bois: matJeu("me-bois", pierre2("me-boisx", ["#6a4426", "#5a3a20", "#7a5030"], "#2a1a10", 3, 512), 2, {rug: 0.9}),
		poutre: matUni("#6a4428", 0.9), porte: matUni("#3a6a8a", 0.8), porteB: matUni("#7a3a1e", 0.8), porteV: matUni("#3a6a4a", 0.8),
		vitre: matUni("#1c1410", 0.6), vitreEau: matUni("#0e2a30", 0.4), chaud: matLumi("#ffc870", 1.25), chaudEau: matLumi("#7af0e0", 1.3),
		socle: matJeu("me-socle", pierre2("me-socle", ["#8a8478", "#7a766c", "#968e80", "#6e6a62", "#a09886"], "#3a3630", 5), 3, {rug: 0.95, relief: 1.4}),
		roche: matJeu("me-roche", pierre2("me-roche", ["#9a8670", "#8a7660", "#a8947a", "#7e6c58"], "#4a3a2c", 3), 4, {rug: 1, relief: 1.6}),
		rocheEau: matJeu("me-roche-eau", pierre2("me-roche-eau", ["#6e8a8a", "#5e7a7c", "#7e9896", "#567072"], "#2a3a3c", 3), 4, {rug: 1, relief: 1.6}),
		ruine: matJeu("me-ruine", pierre2("me-ruine", ["#c4ac88", "#b49c78", "#d0b896", "#a88e6c", "#bca482"], "#6a5640", 6), 5, {rug: 0.95, relief: 1.3}),
		terre: matUni("#b8643a", 0.8), terreF: matUni("#9a4e2c", 0.85), metal: matUni("#2a2a30", 0.45, 0.6), rouge: matUni("#c8202a", 0.6), rougeF: matUni("#8a1a1e", 0.7),
		creme: matUni("#f0e4c8", 0.8), or: matUni("#e0b040", 0.35, 0.6),
	};
	pise.forEach((c, i) => {m["pise" + i] = matJeu(`me-pise-${c}`, enduit(`me-pise-${c}`, c), 5, {rug: 0.97, relief: 1.1}); m["piseB" + i] = matUni(nuance(c, 0.78), 0.95);});
	eauMur.forEach((c, i) => {m["eau" + i] = matJeu(`me-eaum-${c}`, enduit(`me-eaum-${c}`, c), 5, {rug: 0.95, relief: 1.1}); m["eauB" + i] = matUni(nuance(c, 0.72), 0.95);});
	for (const [k, a, b] of [["aRouge", "#c8302a", "#f2e6cc"], ["aBleu", "#2a5aa0", "#f2e6cc"], ["aVert", "#3a7a4a", "#e8d4a0"], ["aOcre", "#d08a2a", "#f4ead2"], ["aTeal", "#2a8a8a", "#cfe8e0"], ["aMauve", "#7a4a9a", "#e0d8f0"]])
		m[k] = matJeu(`me-auvent-${k}`, rayure(a, b, 8), [2, 2], {rug: 0.9, double: true});
	return m;
};

// ================================================================ géométries à UV « monde »
const cacheG = new Map<string, THREE.BufferGeometry>();
const memo = (k: string, f: () => THREE.BufferGeometry) => {let g = cacheG.get(k); if (!g) {g = f(); cacheG.set(k, g);} return g;};
/** Pavé aux arêtes adoucies (pisé), UV en unités par projection sur la face dominante. */
const pave = (w: number, h: number, d: number, r = 0.3) => memo(`pv${w},${h},${d},${r}`, () => {
	const g = new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 0.01, h / 2 - 0.01, d / 2 - 0.01));
	const p = g.getAttribute("position"), n = g.getAttribute("normal"), uv = g.getAttribute("uv") as THREE.BufferAttribute;
	for (let i = 0; i < p.count; i++) {
		const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
		if (ax >= ay && ax >= az) uv.setXY(i, p.getZ(i), p.getY(i)); else if (ay >= az) uv.setXY(i, p.getX(i), p.getZ(i)); else uv.setXY(i, p.getX(i), p.getY(i));
	}
	return g;
});
/** Porte ou fenêtre en plein cintre (forme extrudée, UV 0…1). */
const arche = (w: number, h: number, ep: number) => memo(`ar${w},${h},${ep}`, () => {
	const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, 0, Math.PI, false); s.lineTo(-w / 2, 0);
	const g = new THREE.ExtrudeGeometry(s, {depth: ep, bevelEnabled: false, curveSegments: 14}); g.translate(0, 0, -ep / 2); return g;
});
/** Jarre de terre cuite (tour). */
const jarreGeo = (k: number) => memo(`jarre${k}`, () => {
	const pr: [number, number][] = k === 0 ? [[0, 0], [0.28, 0.02], [0.46, 0.3], [0.52, 0.62], [0.42, 0.98], [0.2, 1.12], [0.18, 1.24], [0.26, 1.3], [0.24, 1.34]] : [[0, 0], [0.22, 0.02], [0.38, 0.22], [0.42, 0.46], [0.32, 0.7], [0.16, 0.8], [0.15, 0.9], [0.2, 0.95]];
	const g = new THREE.LatheGeometry(pr.map(([x, y]) => new THREE.Vector2(x, y)), 18); return g;
});

// ================================================================ maisons (pisé ; version sous l'eau couverte de vie)
type Mai = {x: number; z: number; ry: number; w: number; h: number; d: number; seed: number; etage?: boolean; auvent?: string | null; porte?: string; nf?: number};
type Deco = {coraux: [number, number, number, number, number][]; anemones: [number, number, number, number][]; algues: [number, number, number, number, number][];
	jarres: [number, number, number, number, number][]; coquilles: [number, number, number, number][]; bulles: V3[]};
const ajouteMaison = (l: Lot, m: Mai, M: Record<string, THREE.Material>, eau: boolean, D: Deco) => {
	const r = alea(m.seed), c = Math.cos(m.ry), s = Math.sin(m.ry);
	const P = (x: number, y: number, z: number): V3 => [m.x + x * c + z * s, y, m.z - x * s + z * c];
	const R = (rx = 0, rz = 0, ry = 0): V3 => [rx, m.ry + ry, rz];
	const k = Math.floor(r() * 5), mur = M[(eau ? "eau" : "pise") + k], bas = M[(eau ? "eauB" : "piseB") + k];
	const {w, h, d} = m;
	l.add(mur, pave(w, h, d, 0.35), P(0, h / 2, 0), R());
	l.add(bas, pave(w + 0.14, 0.7, d + 0.14, 0.2), P(0, 0.35, 0), R());
	// parapet du toit plat et ses angles relevés
	l.add(mur, pave(w, 0.8, 0.4, 0.15), P(0, h + 0.3, d / 2 - 0.2), R()); l.add(mur, pave(w, 0.8, 0.4, 0.15), P(0, h + 0.3, -d / 2 + 0.2), R());
	l.add(mur, pave(0.4, 0.8, d, 0.15), P(w / 2 - 0.2, h + 0.3, 0), R()); l.add(mur, pave(0.4, 0.8, d, 0.15), P(-w / 2 + 0.2, h + 0.3, 0), R());
	for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) l.add(mur, pave(0.7, 1.3, 0.7, 0.3), P(a * (w / 2 - 0.3), h + 0.5, b * (d / 2 - 0.3)), R());
	// bouts de poutres (vigas) sous le toit, en façade et sur les côtés
	for (let x = -w / 2 + 0.9; x < w / 2 - 0.5; x += 1.35) l.add(M.poutre, cylindre(0.14, 0.14, 0.9, 7), P(x, h - 0.55, d / 2 + 0.3), R(Math.PI / 2));
	// porte en plein cintre dans un encadrement plus clair
	const xp = (r() - 0.5) * (w - 3.2);
	l.add(eau ? M["eau" + ((k + 2) % 5)] : M["pise" + ((k + 2) % 5)], arche(2.1, 3.3, 0.2), P(xp, 0, d / 2 + 0.04), R());
	l.add(M[m.porte ?? (eau ? "vitreEau" : ["porte", "porteB", "porteV", "porteB"][Math.floor(r() * 4)])], arche(1.5, 2.85, 0.2), P(xp, 0, d / 2 + 0.1), R());
	// fenêtres : petites arches sombres (ou allumées) à grille de bois
	const nf = m.nf ?? Math.max(1, Math.floor((w - 2) / 3.2));
	for (let i = 0; i < nf; i++) {
		const x = -w / 2 + ((i + 0.5) * w) / nf; if (Math.abs(x - xp) < 1.6) continue;
		const y = h > 6 ? h * 0.62 : 2.0, chaude = r() < (eau ? 0.35 : 0.15);
		l.add(eau ? M["eauB" + k] : M["piseB" + k], arche(1.4, 1.9, 0.12), P(x, y - 0.15, d / 2 + 0.02), R());
		l.add(chaude ? (eau ? M.chaudEau : M.chaud) : eau ? M.vitreEau : M.vitre, arche(1.0, 1.55, 0.12), P(x, y, d / 2 + 0.06), R());
		for (const dx of [-0.25, 0.25]) l.add(M.poutre, boite(0.07, 1.5, 0.07), P(x + dx, y + 0.72, d / 2 + 0.14), R());
		l.add(M.poutre, boite(1.0, 0.07, 0.07), P(x, y + 0.75, d / 2 + 0.14), R());
		l.add(bas, pave(1.4, 0.18, 0.4, 0.06), P(x, y - 0.12, d / 2 + 0.18), R());
	}
	// étage en retrait sur le toit
	if (m.etage) {
		const w2 = Math.max(3.2, w * 0.45), d2 = Math.max(3, d * 0.5), x2 = (r() < 0.5 ? -1 : 1) * (w / 2 - w2 / 2 - 0.4), z2 = -d / 2 + d2 / 2 + 0.4;
		l.add(mur, pave(w2, 2.8, d2, 0.3), P(x2, h + 1.4, z2), R());
		l.add(mur, pave(w2, 0.6, 0.35, 0.12), P(x2, h + 3.0, z2 + d2 / 2 - 0.17), R());
		l.add(M.vitre, arche(1.1, 2.0, 0.12), P(x2, h, z2 + d2 / 2 + 0.04), R());
		for (let x = x2 - w2 / 2 + 0.7; x < x2 + w2 / 2 - 0.3; x += 1.3) l.add(M.poutre, cylindre(0.12, 0.12, 0.7, 7), P(x, h + 2.4, z2 + d2 / 2 + 0.25), R(Math.PI / 2));
	}
	// auvent de toile rayée sur deux perches
	if (m.auvent) {
		const wa = Math.min(w - 1, 3.4 + r() * 2), xa = (r() - 0.5) * (w - wa - 0.6);
		l.add(M[m.auvent], boite(wa, 0.05, 2.0), P(xa, 3.15, d / 2 + 0.95), R(rad(-17)));
		for (const kx of [-1, 1]) l.add(M.poutre, cylindre(0.06, 0.06, 2.85, 6), P(xa + kx * (wa / 2 - 0.1), 1.43, d / 2 + 1.85), R());
	}
	// jarres près de la porte, vie marine
	const nj = Math.floor(r() * 3);
	for (let j = 0; j < nj; j++) D.jarres.push([...P(xp + (j % 2 ? 1.6 : -1.6) + (r() - 0.5) * 0.4, 0, d / 2 + 0.6 + r() * 0.5), r() * 6, j % 2] as [number, number, number, number, number]);
	if (eau) {
		for (let j = 0; j < 3 + Math.floor(r() * 4); j++) {const q = P((r() - 0.5) * (w - 1.5), h + 0.05, (r() - 0.5) * (d - 1.5)); D.coraux.push([q[0], q[1], q[2], 0.8 + r() * 1.2, Math.floor(r() * 1000)]);}
		for (let j = 0; j < 2; j++) {const q = P((r() - 0.5) * (w - 1), h + 0.72, d / 2 - 0.2); D.anemones.push([q[0], q[1], q[2], 0.6 + r() * 0.5]);}
		for (let j = 0; j < 5 + Math.floor(r() * 5); j++) {const q = P((r() - 0.5) * w, 0, d / 2 + 0.35 + r() * 0.5); D.algues.push([q[0], 0, q[2], 2 + r() * 4, Math.floor(r() * 1000)]);}
		for (let j = 0; j < 8; j++) {const q = P((r() - 0.5) * w, 0.3 + r() * (h - 0.6), d / 2 + 0.02); D.coquilles.push([q[0], q[1], q[2], m.ry]);}
		if (r() < 0.3) D.bulles.push(P(xp, h + 0.8, 0));
	}
};

// ================================================================ vie marine (instances)
const SWAY = (m: THREE.Material, ampl: number, hauteur: number) => {
	m.onBeforeCompile = (sh) => {
		sh.uniforms.uSwT = U.uEauT;
		sh.vertexShader = "uniform float uSwT;\n" + sh.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
		{float ph = 0.0;
		#ifdef USE_INSTANCING
		ph = instanceMatrix[3].x * 0.7 + instanceMatrix[3].z * 0.43;
		#endif
		float k = clamp(position.y / ${hauteur.toFixed(2)}, 0.0, 1.0); k = k * k;
		transformed.x += ${ampl.toFixed(3)} * k * sin(uSwT * 1.1 + ph + position.y * 0.9);
		transformed.z += ${(ampl * 0.6).toFixed(3)} * k * cos(uSwT * 0.8 + ph * 1.3 + position.y * 0.7);}`);
	};
	m.customProgramCacheKey = () => `sway${ampl}-${hauteur}`;
	return m;
};
/** Ruban d'algue (hauteur 1, effilé) ; mis à l'échelle par instance. */
const algueGeo = () => memo("algue", () => {
	const g = new THREE.PlaneGeometry(0.34, 1, 1, 14), p = g.getAttribute("position");
	for (let i = 0; i < p.count; i++) {const y = p.getY(i) + 0.5, w = 1 - y * 0.75; p.setXYZ(i, p.getX(i) * w + Math.sin(y * 7) * 0.06, y, Math.sin(y * 5 + p.getX(i) * 3) * 0.05);}
	g.computeVertexNormals(); return g;
});
/** Anémone : pied en tronc de cône et couronne de tentacules effilés. */
const anemoneGeo = () => memo("anemone", () => {
	const gs: THREE.BufferGeometry[] = [new THREE.CylinderGeometry(0.42, 0.5, 0.5, 14).translate(0, 0.25, 0)];
	const r = alea(77);
	for (let i = 0; i < 26; i++) {
		const a = (i / 26) * Math.PI * 2 + r() * 0.2, rr = i % 2 ? 0.36 : 0.22, L = 0.6 + r() * 0.5;
		const t = new THREE.ConeGeometry(0.06, L, 5).translate(0, L / 2, 0).rotateX(rad(18 + r() * 30 * (i % 2 ? 1 : 0.4))).rotateY(-a + Math.PI / 2).translate(Math.cos(a) * rr, 0.48, Math.sin(a) * rr);
		gs.push(t);
	}
	return mergeGeometries(gs.map((g) => g.toNonIndexed()))!;
});
/** Corail branchu (bois de cerf), corail cerveau, corail éventail. */
const corailGeo = (type: number) => memo(`corail${type}`, () => {
	const r = alea(31 + type * 17), gs: THREE.BufferGeometry[] = [];
	if (type === 0) {
		const branche = (o: THREE.Vector3, d: THREE.Vector3, L: number, ep: number, n: number) => {
			const fin = o.clone().addScaledVector(d, L), cyl = new THREE.CylinderGeometry(ep * 0.7, ep, L, 6).translate(0, L / 2, 0);
			cyl.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d)); cyl.translate(o.x, o.y, o.z); gs.push(cyl.toNonIndexed());
			gs.push(new THREE.SphereGeometry(ep * 0.75, 6, 4).translate(fin.x, fin.y, fin.z).toNonIndexed());
			if (n > 0) for (let i = 0; i < 2 + (r() < 0.4 ? 1 : 0); i++) {const nd = d.clone().add(new THREE.Vector3((r() - 0.5) * 1.3, 0.25 + r() * 0.3, (r() - 0.5) * 1.3)).normalize(); branche(fin, nd, L * 0.72, ep * 0.72, n - 1);}
		};
		for (let i = 0; i < 3; i++) branche(new THREE.Vector3((r() - 0.5) * 0.3, 0, (r() - 0.5) * 0.3), new THREE.Vector3((r() - 0.5) * 0.6, 1, (r() - 0.5) * 0.6).normalize(), 0.5, 0.12, 3);
	} else if (type === 1) {
		const s = new THREE.SphereGeometry(0.6, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.62), p = s.getAttribute("position");
		for (let i = 0; i < p.count; i++) {const v = new THREE.Vector3().fromBufferAttribute(p, i), k = 1 + 0.07 * Math.sin(v.x * 22 + Math.sin(v.z * 9) * 3) * Math.sin(v.z * 17 + v.y * 6); v.multiplyScalar(k); p.setXYZ(i, v.x, v.y * 0.75, v.z);}
		s.computeVertexNormals(); gs.push(s.translate(0, -0.08, 0).toNonIndexed());
	} else {
		for (let i = 0; i < 9; i++) {const a = rad(-70 + i * 17.5), L = 0.9 + r() * 0.4; gs.push(new THREE.CylinderGeometry(0.03, 0.05, L, 4).translate(0, L / 2, 0).rotateZ(a * 0.9).toNonIndexed());}
		for (let j = 1; j <= 5; j++) {const R0 = j * 0.2; for (let i = 0; i < 12; i++) {const a = rad(-75 + i * 13.6); gs.push(new THREE.CylinderGeometry(0.022, 0.022, 0.2, 4).rotateZ(Math.PI / 2 + a * 0.9).translate(-Math.sin(a * 0.9) * R0, Math.cos(a * 0.9) * R0, 0).toNonIndexed());}}
	}
	const g = mergeGeometries(gs)!; g.computeVertexNormals(); return g;
});
const COULEURS_CORAIL = ["#ff6a8a", "#ff8a3a", "#a05ad8", "#ffd040", "#e83a4a", "#3ad0c0", "#ff9ab8", "#f2f0e8"];
const Instances: React.FC<{geo: THREE.BufferGeometry; mat: THREE.Material; items: {p: V3; s: number | V3; ry?: number; rx?: number; c?: string}[]; ombre?: boolean}> = ({geo, mat, items, ombre = true}) => {
	const im = useMemo(() => {
		const m = new THREE.InstancedMesh(geo, mat, Math.max(1, items.length)), o = new THREE.Object3D(), col = new THREE.Color();
		items.forEach((it, i) => {o.position.set(...it.p); o.rotation.set(it.rx ?? 0, it.ry ?? 0, 0); typeof it.s === "number" ? o.scale.setScalar(it.s) : o.scale.set(...it.s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, col.set(it.c ?? "#ffffff"));});
		m.count = items.length; m.castShadow = ombre; m.receiveShadow = true; m.frustumCulled = false;
		return m;
	}, [geo, mat, items]);
	return <primitive object={im} />;
};

/** Bancs de poissons (instances animées) : chaque banc suit une boucle dans l'eau, les poissons gardent leur place dans le banc. */
const poissonGeo = () => memo("poisson", () => {
	const corps = new THREE.SphereGeometry(1, 12, 8).scale(0.13, 0.28, 0.55);
	const queue = new THREE.ConeGeometry(0.26, 0.4, 4).rotateX(-Math.PI / 2).scale(0.15, 1, 1).translate(0, 0, -0.68);
	const dorsale = new THREE.ConeGeometry(0.15, 0.3, 3).scale(0.2, 1, 1).translate(0, 0.3, -0.05);
	return mergeGeometries([corps.toNonIndexed(), queue.toNonIndexed(), dorsale.toNonIndexed()])!;
});
type Banc = {c: V3; rx: number; rz: number; v: number; n: number; taille: number; cols: string[]; ph: number; dy: number};
const BANCS: Banc[] = [
	{c: [9, 6, 10], rx: 6, rz: 40, v: 0.12, n: 26, taille: 1, cols: ["#ffb02a", "#ffd25a"], ph: 0, dy: 1.5},
	{c: [3.2, 4.8, -20], rx: 1.4, rz: 30, v: 0.16, n: 18, taille: 0.9, cols: ["#3ad8ff", "#ffe04a"], ph: 1, dy: 1.2},
	{c: [20, 9, -40], rx: 10, rz: 30, v: 0.1, n: 30, taille: 0.8, cols: ["#c8d8e8", "#9ab8d0"], ph: 2, dy: 2},
	{c: [26, 4, 30], rx: 12, rz: 22, v: 0.09, n: 20, taille: 1.1, cols: ["#ff6a3a", "#ffffff"], ph: 3, dy: 1},
	{c: [4, 8, 40], rx: 2.5, rz: 50, v: 0.07, n: 24, taille: 1.3, cols: ["#5a7aff", "#ffd84a"], ph: 4, dy: 3},
	{c: [12, 14, 0], rx: 10, rz: 60, v: 0.05, n: 34, taille: 0.7, cols: ["#e0ecf4", "#b8d0e0"], ph: 5, dy: 3},
	{c: [4.5, 9.5, -164], rx: 1.6, rz: 7, v: 0.14, n: 16, taille: 0.85, cols: ["#ffb02a", "#3ad8ff"], ph: 6, dy: 1.2},
	{c: [40, 6, 0], rx: 12, rz: 12, v: 0.1, n: 22, taille: 1, cols: ["#ff8ad0", "#ffe04a"], ph: 7, dy: 2},
	{c: [6.5, 9.2, 12], rx: 2.2, rz: 5, v: 0.22, n: 14, taille: 1.1, cols: ["#ffb02a", "#ffffff"], ph: 8, dy: 1.0},
	{c: [6.5, 9, -24], rx: 2.5, rz: 4, v: 0.2, n: 14, taille: 1, cols: ["#3ad8ff", "#ffe04a"], ph: 9, dy: 1.0},
	{c: [1.3, 7.5, 40], rx: 0.4, rz: 30, v: 0.06, n: 20, taille: 0.9, cols: ["#ffd25a", "#3a8aff"], ph: 10, dy: 2},
	{c: [1.6, 9, -40], rx: 0.6, rz: 50, v: 0.05, n: 24, taille: 1, cols: ["#e0ecf4", "#ff8a3a"], ph: 11, dy: 4},
	{c: [2.6, 24, -8], rx: 1.2, rz: 22, v: 0.07, n: 40, taille: 1.4, cols: ["#e8f0f8", "#9ab8d0", "#ffd25a"], ph: 12, dy: 5},
];
const Poissons: React.FC<{t: number}> = ({t}) => {
	const N = BANCS.reduce((s, b) => s + b.n, 0);
	const {im, offs} = useMemo(() => {
		const mat = new THREE.MeshStandardMaterial({roughness: 0.35, metalness: 0.15}), im = new THREE.InstancedMesh(poissonGeo(), mat, N), col = new THREE.Color(), r = alea(404);
		const offs: [number, number, number, number][] = [];
		let i = 0;
		for (const b of BANCS) for (let j = 0; j < b.n; j++) {offs.push([(r() - 0.5) * 2.6, (r() - 0.5) * b.dy, (r() - 0.5) * 3, r() * 6.28]); im.setColorAt(i++, col.set(b.cols[j % b.cols.length]).multiplyScalar(0.9 + r() * 0.2));}
		im.frustumCulled = false; im.castShadow = true;
		return {im, offs};
	}, [N]);
	const o = new THREE.Object3D();
	let i = 0;
	for (const b of BANCS) {
		const a = t * b.v + b.ph * 1.7;
		const cx = b.c[0] + Math.cos(a) * b.rx, cz = b.c[2] + Math.sin(a) * b.rz, tx = -Math.sin(a) * b.rx, tz = Math.cos(a) * b.rz;
		for (let j = 0; j < b.n; j++) {
			const [dx, dy, dz, g] = offs[i];
			o.position.set(Math.max(0.7, cx + dx), b.c[1] + dy + Math.sin(t * 1.3 + g) * 0.25, cz + dz + Math.sin(t * 2 + g) * 0.2);
			o.rotation.set(0, Math.atan2(tx, tz) + Math.sin(t * 6 + g) * 0.12, 0); o.scale.setScalar(b.taille * (0.85 + (g % 1) * 0.3));
			o.updateMatrix(); im.setMatrixAt(i++, o.matrix);
		}
	}
	im.instanceMatrix.needsUpdate = true;
	return <primitive object={im} />;
};

// ---------------------------------------------------------------- bulles
const BULLE_V = `varying vec3 vN; varying vec3 vV; void main() {vec4 w = vec4(position, 1.0);
#ifdef USE_INSTANCING
w = instanceMatrix * w;
#endif
vec4 mv = modelViewMatrix * w; vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv;}`;
const BULLE_F = `uniform float uO; varying vec3 vN; varying vec3 vV; void main() {
	float c = abs(dot(normalize(vN), normalize(vV))), rim = pow(1.0 - c, 2.0);
	float spot = smoothstep(0.86, 0.95, dot(normalize(vN), normalize(vec3(-0.45, 0.6, 0.66))));
	vec3 col = vec3(0.82, 1.0, 1.0) * (rim * 1.5 + 0.08) + vec3(1.0) * spot * 1.6;
	gl_FragColor = vec4(col, clamp(rim * 0.95 + spot + 0.06, 0.0, 1.0) * uO);}`;
const matBulle = (() => {let m: THREE.ShaderMaterial | null = null; return () => (m ??= new THREE.ShaderMaterial({vertexShader: BULLE_V, fragmentShader: BULLE_F, uniforms: {uO: {value: 1}}, transparent: true, depthWrite: true, fog: false}));})();
const SPH = new THREE.SphereGeometry(1, 14, 10);
/** Colonnes de bulles qui montent depuis des points (cheminées, anémones, fontaine). */
export const Bulles: React.FC<{sources: V3[]; t: number; n?: number; haut?: number; taille?: number}> = ({sources, t, n = 14, haut = 14, taille = 0.09}) => {
	const N = Math.max(1, sources.length * n);
	const im = useMemo(() => {const m = new THREE.InstancedMesh(SPH, matBulle(), N); m.frustumCulled = false; m.renderOrder = 9; return m;}, [N]);
	const o = new THREE.Object3D();
	sources.forEach((s, i) => {for (let j = 0; j < n; j++) {
		const g = i * 13.1 + j * 2.37, v = 0.9 + (g * 0.37) % 0.8, u = ((t * v / haut + j / n + (i * 0.17) % 1) % 1);
		o.position.set(s[0] + Math.sin(t * 2.3 + g) * 0.18 * (1 + u * 2), s[1] + u * haut, s[2] + Math.cos(t * 1.9 + g) * 0.18 * (1 + u * 2));
		o.scale.setScalar(taille * (0.6 + (g % 1) * 0.9) * (1 + u * 0.6) * Math.min(1, u * 8)); o.updateMatrix(); im.setMatrixAt(i * n + j, o.matrix);
	}});
	im.instanceMatrix.needsUpdate = true;
	return <primitive object={im} />;
};
/** Mot écrit en bulles (Nina) : les bulles sortent de `de` (sa bouche), se rangent en lettres lisibles centrées sur `p` (face à
 *  `lacet`, en degrés : 0 = lisible depuis +z, -90 = depuis -x, côté sable) puis montent lentement en ondulant.
 *  `k` 0…1 = formation (0 à 0,45 : elles filent vers leur place), `monte` = montée en unités, `h` = hauteur des lettres. */
export const MotBulles: React.FC<{texte: string; p: V3; de?: V3; t: number; k?: number; monte?: number; h?: number; lacet?: number; o?: number}> = ({texte, p, de, t, k = 1, monte = 0, h = 1, lacet = -90, o = 1}) => {
	const pts = useMemo(() => {
		const lignes = texte.split("\n"), F = 120, c = document.createElement("canvas"), g = c.getContext("2d")!;
		g.font = `900 ${F}px Outfit, "Arial Black", sans-serif`;
		const W = Math.ceil(Math.max(...lignes.map((l) => g.measureText(l).width))) + 20, H = lignes.length * F * 1.1 + 20;
		c.width = W; c.height = H; g.font = `900 ${F}px Outfit, "Arial Black", sans-serif`; g.fillStyle = "#fff"; g.textBaseline = "top"; g.textAlign = "center";
		lignes.forEach((l, i) => g.fillText(l, W / 2, 10 + i * F * 1.1));
		const d = g.getImageData(0, 0, W, H).data, out: [number, number, number][] = [], pas = 9, r = alea(texte.length * 17 + 3);
		for (let y = 0; y < H; y += pas) for (let x = (y / pas) % 2 ? pas / 2 : 0; x < W; x += pas) if (d[(Math.round(y) * W + Math.round(x)) * 4 + 3] > 128)
			out.push([(x - W / 2 + (r() - 0.5) * 2) / F, (H / 2 - y + (r() - 0.5) * 2) / F, 0.45 + r() * 0.55]);
		return out;
	}, [texte, typeof document !== "undefined" && document.fonts?.check?.("900 40px Outfit")]);
	const im = useMemo(() => {const m = new THREE.InstancedMesh(SPH, matBulle(), Math.max(1, pts.length)); m.frustumCulled = false; m.renderOrder = 9; return m;}, [pts]);
	(im.material as THREE.ShaderMaterial).uniforms.uO.value = o;
	const ry = rad(lacet), cs = Math.cos(ry), sn = Math.sin(ry), ob = new THREE.Object3D(), D = de ?? p;
	pts.forEach(([x, y, s], i) => {
		const ki = Math.min(1, Math.max(0, (k - (i % 23) / 23 * 0.25) / 0.45)), e = 1 - Math.pow(1 - ki, 3), g = i * 1.37;
		const lx = x * h + Math.sin(t * 1.6 + g) * 0.03 * h, ly = y * h + monte + Math.sin(t * 1.2 + g * 0.7) * 0.04 * h;
		const X = p[0] + lx * cs, Y = p[1] + ly, Z = p[2] - lx * sn;
		ob.position.set(D[0] + (X - D[0]) * e + Math.sin(g) * 0.3 * (1 - e), D[1] + (Y - D[1]) * e, D[2] + (Z - D[2]) * e);
		ob.scale.setScalar(0.07 * h * s * (0.3 + 0.7 * e)); ob.updateMatrix(); im.setMatrixAt(i, ob.matrix);
	});
	im.count = pts.length; im.instanceMatrix.needsUpdate = true;
	return <primitive object={im} />;
};

// ---------------------------------------------------------------- lettres dans le sable, douche de sable
/** Alphabet à un seul trait (comme un bâton dans le sable) : chaque lettre = des traits (suites de points), boîte largeur × 1. */
type Pts = [number, number][];
const ovale = (cx: number, rx: number): Pts => Array.from({length: 17}, (_, i) => {const a = (i / 16) * Math.PI * 2 - Math.PI / 2; return [cx + Math.cos(a) * rx, 0.5 + Math.sin(a) * 0.5];});
const ARC_C: Pts = [[0.56, 0.16], [0.42, 0.01], [0.18, 0.02], [0.02, 0.25], [0.01, 0.72], [0.17, 0.98], [0.42, 0.99], [0.57, 0.84]];
const TRAITS: Record<string, [number, Pts[]]> = {
	A: [0.62, [[[0, 1], [0.31, 0], [0.62, 1]], [[0.12, 0.64], [0.5, 0.64]]]], B: [0.58, [[[0, 1], [0, 0], [0.38, 0], [0.52, 0.12], [0.52, 0.35], [0.38, 0.48], [0, 0.48]], [[0.38, 0.48], [0.56, 0.6], [0.56, 0.87], [0.4, 1], [0, 1]]]],
	C: [0.58, [ARC_C]], D: [0.58, [[[0, 0], [0, 1], [0.3, 1], [0.56, 0.76], [0.56, 0.24], [0.3, 0], [0, 0]]]], E: [0.55, [[[0.55, 0], [0, 0], [0, 1], [0.55, 1]], [[0, 0.5], [0.42, 0.5]]]],
	F: [0.55, [[[0.55, 0], [0, 0], [0, 1]], [[0, 0.5], [0.42, 0.5]]]], G: [0.6, [ARC_C, [[0.57, 0.84], [0.57, 0.58], [0.32, 0.58]]]], H: [0.58, [[[0, 0], [0, 1]], [[0.56, 0], [0.56, 1]], [[0, 0.5], [0.56, 0.5]]]],
	I: [0.16, [[[0.08, 0], [0.08, 1]]]], J: [0.5, [[[0.46, 0], [0.46, 0.8], [0.3, 1], [0.12, 0.99], [0, 0.82]]]], K: [0.56, [[[0, 0], [0, 1]], [[0.55, 0], [0, 0.58]], [[0.18, 0.42], [0.56, 1]]]],
	L: [0.5, [[[0, 0], [0, 1], [0.5, 1]]]], M: [0.68, [[[0, 1], [0, 0], [0.34, 0.6], [0.68, 0], [0.68, 1]]]], N: [0.58, [[[0, 1], [0, 0], [0.58, 1], [0.58, 0]]]],
	O: [0.62, [ovale(0.31, 0.31)]], P: [0.56, [[[0, 1], [0, 0], [0.4, 0], [0.55, 0.14], [0.55, 0.36], [0.4, 0.5], [0, 0.5]]]], Q: [0.64, [ovale(0.31, 0.31), [[0.36, 0.72], [0.64, 1.04]]]],
	R: [0.58, [[[0, 1], [0, 0], [0.4, 0], [0.55, 0.14], [0.55, 0.36], [0.4, 0.5], [0, 0.5]], [[0.24, 0.5], [0.58, 1]]]],
	S: [0.58, [[[0.56, 0.13], [0.42, 0.01], [0.15, 0.01], [0.01, 0.15], [0.02, 0.35], [0.16, 0.47], [0.42, 0.53], [0.57, 0.66], [0.57, 0.86], [0.42, 0.99], [0.13, 0.99], [0, 0.87]]]],
	T: [0.6, [[[0, 0], [0.6, 0]], [[0.3, 0], [0.3, 1]]]], U: [0.56, [[[0, 0], [0, 0.78], [0.15, 1], [0.41, 1], [0.56, 0.78], [0.56, 0]]]], V: [0.6, [[[0, 0], [0.3, 1], [0.6, 0]]]],
	W: [0.74, [[[0, 0], [0.18, 1], [0.37, 0.35], [0.56, 1], [0.74, 0]]]], X: [0.56, [[[0, 0], [0.56, 1]], [[0.56, 0], [0, 1]]]], Y: [0.6, [[[0, 0], [0.3, 0.5], [0.6, 0]], [[0.3, 0.5], [0.3, 1]]]],
	Z: [0.56, [[[0, 0], [0.56, 0], [0, 1], [0.56, 1]]]], "?": [0.52, [[[0.04, 0.2], [0.14, 0.03], [0.38, 0], [0.52, 0.15], [0.5, 0.33], [0.27, 0.5], [0.27, 0.7]], [[0.27, 0.92], [0.28, 0.95]]]],
	".": [0.14, [[[0.06, 0.94], [0.08, 0.97]]]], "!": [0.16, [[[0.08, 0], [0.08, 0.7]], [[0.08, 0.92], [0.08, 0.96]]]], " ": [0.4, []],
};
/** Mot tracé dans le sable au bâton (Léo), refait le 16/12/2026 (« vraiment effaçable ») : un vrai relief dans du sable sec, de la
 *  couleur du sable (seules l'ombre et la lumière font lire le mot). Une grille dont les sommets sont déplacés par une carte de hauteur
 *  peinte en code avec un alphabet à un seul trait (`TRAITS`) : sillon fin et irrégulier en V, tracé deux fois un peu décalé (le
 *  bâton repasse), bourrelets de sable repoussé de chaque côté, grain ; ombre douce au fond du sillon. Bords fondus dans le sol.
 *  `k` 0…1 = tracé au rythme du bâton, trait après trait et lettre après lettre ; `efface` 0…1 = le vent ou une main qui balaie : le
 *  sillon se comble, les bourrelets s'aplatissent. Posé au sol en `p` ; `lacet` 0 = haut des lettres vers -z, lecture vers +x ;
 *  `h` = hauteur des lettres (en unités). */
export const MotSable: React.FC<{texte: string; p: V3; k?: number; efface?: number; h?: number; lacet?: number}> = ({texte, p, k = 1, efface = 0, h = 0.6, lacet = 0}) => {
	const kq = Math.round(Math.min(1, Math.max(0, k)) * 60) / 60, eq = Math.round(Math.min(1, Math.max(0, efface)) * 40) / 40;
	const geo = useMemo(() => {
		const F = 220, PX = F / h, r = alea(texte.length * 31 + 7);
		const lettres = [...texte.toUpperCase()].map((l) => TRAITS[l] ?? TRAITS[" "]);
		const esp = 0.22, total = lettres.reduce((a, [w]) => a + w + esp, 0) * F;
		const W = Math.ceil(total + F * 0.8), H = Math.ceil(F * 1.7);
		// traits en pixels, avec un tremblé de main
		const traits: Pts[] = []; let x0 = F * 0.4;
		for (const [w, ts] of lettres) {
			for (const t of ts) traits.push(t.map(([x, y]) => [x0 + x * F + (r() - 0.5) * F * 0.025, H * 0.5 + (y - 0.5) * F + (r() - 0.5) * F * 0.025] as [number, number]));
			x0 += (w + esp) * F;
		}
		const longueur = (t: Pts) => t.reduce((s2, q, i) => (i ? s2 + Math.hypot(q[0] - t[i - 1][0], q[1] - t[i - 1][1]) : 0), 0);
		const tot = traits.reduce((s2, t) => s2 + longueur(t) + F * 0.15, 0);
		const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d")!;
		const dessine = (dx: number, dy: number, ep: number) => {
			let reste = kq * tot; g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = "#fff"; g.lineWidth = ep;
			for (const t of traits) {
				if (reste <= 0) break; reste -= F * 0.15; // le bâton se lève entre deux traits
				g.beginPath(); g.moveTo(t[0][0] + dx, t[0][1] + dy);
				for (let i = 1; i < t.length && reste > 0; i++) {
					const [ax, ay] = t[i - 1], [bx, by] = t[i], L = Math.hypot(bx - ax, by - ay), f = Math.min(1, reste / L);
					g.lineTo(ax + (bx - ax) * f + dx, ay + (by - ay) * f + dy); reste -= L;
				}
				g.stroke();
			}
		};
		const masque = (flou: number) => {g.filter = "none"; g.fillStyle = "#000"; g.fillRect(0, 0, W, H); g.filter = `blur(${flou}px)`;
			dessine(0, 0, F * 0.085); dessine(F * 0.018, F * 0.012, F * 0.06); g.filter = "none"; return g.getImageData(0, 0, W, H).data;};
		const A = masque(F * 0.022), B = masque(F * 0.075);
		// grille : hauteur = bourrelet (flou large) − sillon (flou serré), atténués par l'effacement
		const marge = 0.3, Lw = W / PX + marge * 2, Lh = H / PX + marge * 2, nx = Math.round(W / 2.2), ny = Math.round(H / 2.2);
		const pos: number[] = [], uv: number[] = [], col: number[] = [], idx: number[] = [];
		const eG = Math.pow(1 - eq, 1.4), eR = Math.pow(1 - eq, 2.2), PROF = 0.045 * (h / 0.6), BOUR = 0.022 * (h / 0.6);
		for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
			const u = i / nx, v = j / ny, X = -Lw / 2 + u * Lw, Z = -Lh / 2 + v * Lh;
			const px = Math.round((X + Lw / 2 - marge) * PX), py = Math.round((Z + Lh / 2 - marge) * PX);
			let a = 0, b = 0;
			if (px >= 0 && py >= 0 && px < W && py < H) {const q = (py * W + px) * 4; a = A[q] / 255; b = B[q] / 255;}
			const grainH = (Math.sin(X * 47.1 + Z * 13.3) * Math.sin(X * 17.7 - Z * 31.9)) * 0.0025;
			const y = -PROF * Math.min(1, a * 1.5) * eG + BOUR * Math.max(0, b * 2.0 - a * 1.4) * eR + grainH + 0.003 * eq * Math.sin(X * 6 + Z * 2);
			pos.push(X, y, Z); uv.push(X, -Z);
			const bord = Math.min(1, Math.min(u, 1 - u, v, 1 - v) / 0.15), ombre = 1 - 0.28 * Math.min(1, a * 1.5) * eG;
			col.push(ombre, ombre * 0.98, ombre * 0.95, bord);
			if (i < nx && j < ny) {const q0 = j * (nx + 1) + i; idx.push(q0, q0 + nx + 1, q0 + 1, q0 + 1, q0 + nx + 1, q0 + nx + 2);}
		}
		const gg = new THREE.BufferGeometry(); gg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); gg.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
		gg.setAttribute("color", new THREE.Float32BufferAttribute(col, 4)); gg.setIndex(idx); gg.computeVertexNormals();
		return gg;
	}, [texte, kq, eq, h]);
	const mat = useMemo(() => {
		const j = jeuSable("me-sable", "#e2b67a"), t = new THREE.CanvasTexture(j.couleur), n = new THREE.CanvasTexture(j.relief);
		for (const x of [t, n]) {x.wrapS = x.wrapT = THREE.RepeatWrapping; x.repeat.set(1 / 16, 1 / 16); x.anisotropy = 8;}
		t.colorSpace = THREE.SRGBColorSpace;
		return new THREE.MeshStandardMaterial({map: t, normalMap: n, normalScale: new THREE.Vector2(0.5, 0.5), roughness: 1, vertexColors: true, transparent: true, depthWrite: true});
	}, []);
	return <mesh geometry={geo} material={mat} position={[p[0], p[1] + 0.012, p[2]]} rotation={[0, rad(lacet), 0]} receiveShadow castShadow renderOrder={2} />;
};
/** Douche de sable (plan 4b) : seau percé suspendu à une corde, filet de sable qui tombe en pluie fine, tas au sol, poussière.
 *  `p` = fond du seau ; `haut` = hauteur de chute ; `k` 0…1 = débit. */
export const DoucheSable: React.FC<{p: V3; t: number; k?: number; haut?: number}> = ({p, t, k = 1, haut = 6.2}) => {
	const N = 420;
	const im = useMemo(() => {const m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), matUni("#e8c084", 0.9), N); m.frustumCulled = false; return m;}, []);
	const o = new THREE.Object3D();
	for (let i = 0; i < N; i++) {
		const g = i * 0.618, u = ((t * (0.9 + (g % 0.5)) + i / N) % 1), a = (g * 6.28) % 6.28, rr = 0.12 + (i % 7) * 0.035 + u * 0.35;
		o.position.set(p[0] + Math.cos(a) * rr, p[1] - u * u * haut, p[2] + Math.sin(a) * rr); o.rotation.set(g, g * 2, 0);
		o.scale.setScalar(k > 0.02 ? 0.028 + (i % 3) * 0.01 : 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
	}
	im.instanceMatrix.needsUpdate = true;
	return (<group>
		<primitive object={im} />
		<group position={p}>
			<mesh material={matUni("#7a7a80", 0.4, 0.6)} position={[0, 0.55, 0]} castShadow><cylinderGeometry args={[0.62, 0.48, 1.1, 18, 1, true]} /></mesh>
			<mesh material={matUni("#5a5a60", 0.5, 0.5)} position={[0, 0.01, 0]}><cylinderGeometry args={[0.48, 0.48, 0.04, 18]} /></mesh>
			<mesh material={matUni("#5a5a60", 0.5, 0.5)} position={[0, 1.2, 0]} rotation={[0, 0, 0]}><torusGeometry args={[0.6, 0.03, 6, 20, Math.PI]} /></mesh>
			<mesh material={matUni("#c8a878", 0.9)} position={[0, 5, 0]}><cylinderGeometry args={[0.025, 0.025, 7.6, 5]} /></mesh>
		</group>
		<mesh material={matUni("#e2b67a", 1)} position={[p[0], p[1] - haut - 0.1, p[2]]} scale={[1, 0.35 * k + 0.02, 1]} castShadow receiveShadow><sphereGeometry args={[1.1, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
		<Poussiere centre={[p[0], p[1] - haut + 1.2, p[2]]} etendue={[2.6, 2.4, 2.6]} n={60} t={t} c="#ffe0b0" taille={0.12} o={0.5 * k} />
	</group>);
};

// ================================================================ objets du décor
const texteCanvas = (cle: string, W: number, H: number, f: (g: CanvasRenderingContext2D) => void) => {const t = toile(cle, W, H, f); t.anisotropy = 8; return t;};
/** Panneau rouge « NE PAS TOUCHER » sur un poteau de bois (face vers -x, lisible depuis le côté sable). */
export const Panneau: React.FC<{p: V3; ry?: number}> = ({p, ry = -90}) => {
	const tex = useMemo(() => texteCanvas("panneau-ne-pas-toucher", 512, 384, (g) => {
		g.fillStyle = "#c81e24"; g.fillRect(0, 0, 512, 384);
		g.strokeStyle = "#f6efe4"; g.lineWidth = 14; g.strokeRect(18, 18, 476, 348);
		g.fillStyle = "#f6efe4"; g.font = '900 92px Outfit, "Arial Black", sans-serif'; g.textAlign = "center"; g.textBaseline = "middle";
		g.fillText("NE PAS", 256, 132); g.fillText("TOUCHER", 256, 250);
		for (let i = 0; i < 900; i++) {g.fillStyle = `rgba(${Math.random() < 0.5 ? "255,255,255" : "60,0,0"},0.06)`; g.fillRect(Math.random() * 512, Math.random() * 384, 3, 3);}
	}), []);
	return (<group position={p} rotation={[0, rad(ry), 0]}>
		<mesh material={matUni("#6a4428", 0.9)} position={[0, 1.6, -0.08]} castShadow><boxGeometry args={[0.22, 3.2, 0.22]} /></mesh>
		<mesh position={[0, 3.25, 0.05]} castShadow><boxGeometry args={[2.2, 1.65, 0.08]} /><meshStandardMaterial attach="material-0" color="#8a1418" /><meshStandardMaterial attach="material-1" color="#8a1418" />
			<meshStandardMaterial attach="material-2" color="#8a1418" /><meshStandardMaterial attach="material-3" color="#8a1418" /><meshStandardMaterial attach="material-4" map={tex} roughness={0.55} metalness={0.1} /><meshStandardMaterial attach="material-5" color="#7a7a80" metalness={0.5} roughness={0.5} /></mesh>
		{[-0.8, 0.8].map((x) => <mesh key={x} material={matUni("#c8c8d0", 0.3, 0.8)} position={[x, 3.25, 0.1]}><sphereGeometry args={[0.05, 8, 6]} /></mesh>)}
	</group>);
};
/** Horloge à aiguilles (école) : `heure` en heures (16 = quatre heures, 0 ou 24 = minuit). Face vers +z du groupe. */
const Horloge: React.FC<{heure: number; nuit?: boolean}> = ({heure, nuit}) => {
	const tex = useMemo(() => texteCanvas("horloge-ecole", 512, 512, (g) => {
		g.fillStyle = "#f4ecd8"; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill();
		g.strokeStyle = "#3a2a1a"; g.lineWidth = 16; g.beginPath(); g.arc(256, 256, 238, 0, 7); g.stroke();
		g.fillStyle = "#2a1e14"; g.font = '900 54px Outfit, "Arial Black", sans-serif'; g.textAlign = "center"; g.textBaseline = "middle";
		for (let i = 1; i <= 12; i++) {const a = (i / 12) * Math.PI * 2; g.fillText(String(i), 256 + Math.sin(a) * 182, 256 - Math.cos(a) * 182);}
		for (let i = 0; i < 60; i++) {const a = (i / 60) * Math.PI * 2, l = i % 5 ? 10 : 22; g.lineWidth = i % 5 ? 3 : 7; g.beginPath(); g.moveTo(256 + Math.sin(a) * 222, 256 - Math.cos(a) * 222); g.lineTo(256 + Math.sin(a) * (222 - l), 256 - Math.cos(a) * (222 - l)); g.stroke();}
	}), []);
	const hA = -((heure % 12) / 12) * Math.PI * 2, mA = -((heure % 1) * Math.PI * 2);
	return (<group>
		<mesh material={matUni("#8a6a2a", 0.4, 0.6)} position={[0, 0, -0.05]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[1.62, 1.62, 0.2, 36]} /></mesh>
		<mesh position={[0, 0, 0.06]}><circleGeometry args={[1.5, 36]} /><meshStandardMaterial map={tex} roughness={0.6} emissive={nuit ? "#ffe8b0" : "#000"} emissiveMap={tex} emissiveIntensity={nuit ? 0.6 : 0} side={THREE.DoubleSide} /></mesh>
		<group position={[0, 0, 0.12]} rotation={[0, 0, hA]}><mesh material={matUni("#1a120c", 0.5)} position={[0, 0.42, 0]}><boxGeometry args={[0.12, 0.9, 0.04]} /></mesh></group>
		<group position={[0, 0, 0.15]} rotation={[0, 0, mA]}><mesh material={matUni("#1a120c", 0.5)} position={[0, 0.6, 0]}><boxGeometry args={[0.07, 1.25, 0.04]} /></mesh></group>
		<mesh material={matUni("#c8a040", 0.3, 0.7)} position={[0, 0, 0.18]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.1, 0.1, 0.06, 12]} /></mesh>
	</group>);
};
/** Enseigne peinte (texte crème sur fond de couleur). */
const Enseigne: React.FC<{texte: string; fond: string; w: number; h: number; p: V3; ry: number}> = ({texte, fond, w, h, p, ry}) => {
	const tex = useMemo(() => texteCanvas(`ens-${texte}-${fond}`, 1024, Math.round(1024 * h / w), (g) => {
		const H = Math.round(1024 * h / w); g.fillStyle = fond; g.fillRect(0, 0, 1024, H); g.strokeStyle = "#f2e2b8"; g.lineWidth = 10; g.strokeRect(14, 14, 996, H - 28);
		g.fillStyle = "#f6ecd2"; g.font = `900 ${Math.round(H * 0.62)}px Outfit, "Arial Black", sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(texte, 512, H / 2 + 4);
	}), [texte, fond, w, h]);
	return <mesh position={p} rotation={[0, ry, 0]} castShadow><boxGeometry args={[w, h, 0.12]} /><meshStandardMaterial attach="material-0" color={fond} /><meshStandardMaterial attach="material-1" color={fond} /><meshStandardMaterial attach="material-2" color={fond} /><meshStandardMaterial attach="material-3" color={fond} /><meshStandardMaterial attach="material-4" map={tex} roughness={0.7} /><meshStandardMaterial attach="material-5" color={fond} /></mesh>;
};
/** Palmier sec : tronc annelé un peu courbé, palmes qui retombent, jaunies et brunies. */
const palmierGeo = (seed: number) => memo(`palmier${seed}`, () => {
	const r = alea(seed), tronc: THREE.BufferGeometry[] = [], palmes: THREE.BufferGeometry[] = [];
	const H = 9 + r() * 4, pen = (r() - 0.5) * 0.25, cour = 0.6 + r() * 0.8;
	const pt = (u: number) => new THREE.Vector3(Math.sin(pen) * u * H + cour * u * u * 1.5, u * H, 0);
	for (let i = 0; i < 16; i++) {
		const a = pt(i / 16), b = pt((i + 1) / 16), d = b.clone().sub(a), L = d.length();
		const c = new THREE.CylinderGeometry(0.3 - i * 0.008, 0.36 - i * 0.008, L * 1.02, 8).translate(0, L / 2, 0);
		c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); c.translate(a.x, a.y, a.z); tronc.push(c.toNonIndexed());
		const anneau = new THREE.TorusGeometry(0.34 - i * 0.008, 0.05, 4, 10).rotateX(Math.PI / 2).translate(a.x, a.y + 0.02, a.z); tronc.push(anneau.toNonIndexed());
	}
	const top = pt(1);
	for (let i = 0; i < 11; i++) {
		const az = (i / 11) * Math.PI * 2 + r() * 0.3, L = 3.6 + r() * 1.6, tombe = 0.5 + r() * 0.7, n = 10;
		const pos: number[] = [], idx: number[] = [];
		for (let j = 0; j <= n; j++) {
			const u = j / n, x = u * L, y = Math.sin(u * Math.PI * 0.6) * 0.9 - u * u * L * tombe * 0.8, w = Math.sin(Math.PI * Math.min(1, u * 1.1 + 0.05)) * 0.55 * (1 - u * 0.3);
			for (const s of [-1, 1]) pos.push(x, y - Math.abs(s) * w * 0.25, s * w);
			if (j < n) {const k = j * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);}
		}
		const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
		g.rotateY(az); g.translate(top.x, top.y, top.z); palmes.push(g.toNonIndexed());
	}
	const T = mergeGeometries(tronc)!; T.deleteAttribute("uv"); T.computeVertexNormals();
	const Pm = mergeGeometries(palmes)!; Pm.computeVertexNormals();
	return mergeGeometries([T, Pm], true)!;
});
export const Palmier: React.FC<{p: V3; s?: number; seed: number; ry?: number}> = ({p, s = 1, seed, ry = 0}) => {
	const mats = useMemo(() => [matUni("#7a5a3a", 0.95), new THREE.MeshStandardMaterial({color: ["#a89a3a", "#b8963a", "#8a8a3a"][seed % 3], roughness: 0.9, side: THREE.DoubleSide, flatShading: true})], [seed]);
	return <mesh geometry={palmierGeo(seed)} material={mats} position={p} scale={s} rotation={[0, ry, 0]} castShadow receiveShadow />;
};
/** Fontaine de la place : bassin octogonal, colonne et vasque ; `eau` = la jumelle sous-marine qui crache des bulles. */
const Fontaine: React.FC<{p: V3; M: Record<string, THREE.Material>; eau?: boolean}> = ({p, M, eau}) => (
	<group position={p}>
		<mesh geometry={cylindre(4.2, 4.4, 1.1, 8)} material={eau ? M.rocheEau : M.ruine} position={[0, 0.55, 0]} castShadow receiveShadow />
		<mesh geometry={cylindre(3.7, 3.7, 0.2, 8)} material={eau ? M.fond : M.sable} position={[0, 0.95, 0]} receiveShadow />
		<mesh geometry={cylindre(0.7, 0.9, 3.4, 8)} material={eau ? M.rocheEau : M.ruine} position={[0, 2.4, 0]} castShadow receiveShadow />
		<mesh geometry={cylindre(1.7, 0.5, 0.7, 8)} material={eau ? M.rocheEau : M.ruine} position={[0, 4.3, 0]} castShadow receiveShadow />
		<mesh geometry={cylindre(0.3, 0.4, 1.0, 8)} material={eau ? M.rocheEau : M.ruine} position={[0, 5.1, 0]} castShadow />
		{[0, 1, 2, 3].map((i) => <mesh key={i} material={M.metal} position={[Math.cos(i * Math.PI / 2) * 0.75, 3.2, Math.sin(i * Math.PI / 2) * 0.75]} rotation={[0, -i * Math.PI / 2, rad(70)]}><cylinderGeometry args={[0.06, 0.09, 0.5, 6]} /></mesh>)}
		{!eau && [[-1.4, 0.4], [1.8, -1.2], [0.6, 2.2]].map(([x, z], i) => <mesh key={i} material={M.terreF} position={[x, 1.1, z]} rotation={[0, i, 0]} scale={[0.5, 0.05, 0.3]}><boxGeometry /></mesh>)}
	</group>
);
/** Lampadaire-méduse (côté eau) : potence de fer, méduse lumineuse suspendue, tentacules qui ondulent, vraie lumière. */
export const Meduse: React.FC<{p: V3; t: number; c?: string; i?: number; s?: number; g?: number}> = ({p, t, c = "#ff7ad8", i = 6, s = 1, g = 0}) => {
	const cloche = useMemo(() => new THREE.MeshStandardMaterial({color: c, emissive: c, emissiveIntensity: 1.1, transparent: true, opacity: 0.82, roughness: 0.3}), [c]);
	const coeur = matLumi(c, 1.8);
	return (<group position={[p[0], p[1] + Math.sin(t * 1.1 + g) * 0.12 * s, p[2]]} scale={s}>
		<mesh material={cloche} scale={[1, 0.72 + Math.sin(t * 2.2 + g) * 0.06, 1]}><sphereGeometry args={[0.75, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
		<mesh material={coeur} position={[0, 0.12, 0]} scale={[0.4, 0.3, 0.4]}><sphereGeometry args={[1, 12, 8]} /></mesh>
		{Array.from({length: 7}, (_, k) => {const a = (k / 7) * Math.PI * 2; return <mesh key={k} material={cloche} position={[Math.cos(a) * 0.45, -0.7, Math.sin(a) * 0.45]} rotation={[Math.sin(t * 1.6 + k + g) * 0.25, 0, Math.cos(t * 1.3 + k * 2 + g) * 0.25]}><cylinderGeometry args={[0.03, 0.012, 1.4, 4]} /></mesh>;})}
		{i > 0 && <Point p={[0, -0.2, 0]} c={c} i={i} portee={12 * s} />}
	</group>);
};
const LampadaireMeduse: React.FC<{p: V3; t: number; c: string; i: number; ry?: number; g: number}> = ({p, t, c, i, ry = 0, g}) => (
	<group position={p} rotation={[0, ry, 0]}>
		<mesh material={matUni("#2a3036", 0.5, 0.6)} position={[0, 3.4, 0]} castShadow><cylinderGeometry args={[0.1, 0.14, 6.8, 8]} /></mesh>
		<mesh material={matUni("#2a3036", 0.5, 0.6)} position={[0.7, 6.8, 0]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.7, 0.07, 6, 12, Math.PI]} /></mesh>
		<Meduse p={[1.4, 5.9, 0]} t={t} c={c} i={i} s={0.8} g={g} />
	</group>
);
/** Barrière en X (chevalet de bois, lisse rayée rouge et blanc). */
const Barriere: React.FC<{p: V3; ry?: number}> = ({p, ry = 0}) => (
	<group position={p} rotation={[0, ry, 0]}>
		{[-1.2, 1.2].map((x) => <group key={x} position={[x, 0, 0]}>{[-1, 1].map((k) => <mesh key={k} material={matUni("#7a5634", 0.9)} position={[0, 0.65, 0]} rotation={[k * rad(24), 0, 0]} castShadow><boxGeometry args={[0.14, 1.5, 0.14]} /></mesh>)}</group>)}
		<mesh position={[0, 1.25, 0]} castShadow><boxGeometry args={[3.0, 0.32, 0.12]} /><meshStandardMaterial map={texRayee()} roughness={0.7} /></mesh>
	</group>
);
const texRayee = () => texteCanvas("barriere-rayee", 512, 64, (g) => {for (let i = 0; i < 10; i++) {g.fillStyle = i % 2 ? "#f2ece0" : "#c8202a"; g.beginPath(); g.moveTo(i * 56 - 20, 64); g.lineTo(i * 56 + 36, 0); g.lineTo(i * 56 + 92, 0); g.lineTo(i * 56 + 36, 64); g.fill();}});
/** Lanterne du gardien sur son poteau (`on` 0…1 : verre allumé + lumière chaude). */
const LanternePoteau: React.FC<{p: V3; on: number; t: number}> = ({p, on, t}) => (
	<group position={p}>
		<mesh material={matUni("#5a3a20", 0.9)} position={[0, 1.5, 0]} castShadow><boxGeometry args={[0.18, 3.0, 0.18]} /></mesh>
		<mesh material={matUni("#5a3a20", 0.9)} position={[0.35, 2.95, 0]}><boxGeometry args={[0.8, 0.12, 0.12]} /></mesh>
		<group position={[0.65, 2.4, 0]}>
			<mesh material={matUni("#5a4420", 0.5, 0.5)} position={[0, 0.42, 0]} castShadow><coneGeometry args={[0.3, 0.24, 4]} /></mesh>
			<mesh material={on > 0.05 ? matLumi("#ffc060", 1 + on * 1.5) : matUni("#6a5a40", 0.3)}><boxGeometry args={[0.36, 0.55, 0.36]} /></mesh>
			<mesh material={matUni("#5a4420", 0.5, 0.5)} position={[0, -0.31, 0]}><boxGeometry args={[0.42, 0.08, 0.42]} /></mesh>
			{on > 0.05 && <Point p={[0, 0, 0]} c="#ffa848" i={(34 + Math.sin(t * 9) * 2) * on} portee={16} />}
		</group>
	</group>
);
/** Rocher irrégulier à facettes (graine) ; `plat` = face avant aplanie (support de la gravure). */
const rocherGeo = (seed: number, plat = false) => memo(`roc${seed}${plat}`, () => {
	const g = new THREE.IcosahedronGeometry(1, 2), p = g.getAttribute("position"), r = alea(seed), ph = [r() * 6, r() * 6, r() * 6];
	for (let i = 0; i < p.count; i++) {
		const v = new THREE.Vector3().fromBufferAttribute(p, i), k = 1 + 0.16 * Math.sin(v.x * 3 + ph[0]) * Math.sin(v.y * 2.5 + ph[1]) + 0.1 * Math.sin(v.z * 4 + ph[2]);
		v.multiplyScalar(k); if (v.y < -0.3) v.y = -0.3 + (v.y + 0.3) * 0.3; if (plat && v.x < -0.55) v.x = -0.55 + (v.x + 0.55) * 0.02; p.setXYZ(i, v.x, v.y, v.z);
	}
	const n = g.toNonIndexed(); n.computeVertexNormals();
	const uv = n.getAttribute("uv") as THREE.BufferAttribute, q = n.getAttribute("position");
	for (let i = 0; i < q.count; i++) uv.setXY(i, q.getZ(i) * 1.5 + q.getX(i), q.getY(i) * 1.5);
	return n;
});
/** Gravure du cœur (1526) : sillons sombres, bords clairs, deux initiales presque effacées ; texture transparente. */
export const texCoeur = () => texteCanvas("coeur-1526", 512, 512, (g) => {
	g.clearRect(0, 0, 512, 512); g.lineJoin = "round"; g.lineCap = "round";
	const coeur = () => {g.beginPath(); g.moveTo(256, 380); g.bezierCurveTo(120, 290, 70, 210, 110, 150); g.bezierCurveTo(150, 92, 230, 100, 256, 168); g.bezierCurveTo(282, 100, 362, 92, 402, 150); g.bezierCurveTo(442, 210, 392, 290, 256, 380); g.closePath();};
	const grave = (f: () => void, ep: number, o = 1) => {
		g.save(); g.globalAlpha = o; g.translate(-3, -3); g.lineWidth = ep + 6; g.strokeStyle = "rgba(236,224,200,0.75)"; f(); g.stroke(); g.restore();
		g.save(); g.globalAlpha = o; g.lineWidth = ep; g.strokeStyle = "rgba(48,40,34,0.92)"; f(); g.stroke(); g.restore();
		g.save(); g.globalAlpha = o; g.translate(2, 2); g.lineWidth = ep * 0.4; g.strokeStyle = "rgba(20,16,14,0.9)"; f(); g.stroke(); g.restore();
	};
	grave(coeur, 13);
	// initiales effacées
	g.font = '900 96px Georgia, serif'; g.textAlign = "center"; g.textBaseline = "middle";
	for (const [l, x] of [["A", 196], ["M", 318]] as [string, number][]) {g.save(); g.globalAlpha = 0.33; g.fillStyle = "#3a3028"; g.fillText(l, x, 245); g.restore();}
	g.fillStyle = "rgba(40,32,26,0.6)"; g.font = '900 54px Georgia, serif'; g.fillText("+", 256, 245);
	for (let i = 0; i < 40; i++) {g.save(); g.globalCompositeOperation = "destination-out"; g.fillStyle = "rgba(0,0,0,0.5)"; g.beginPath(); g.ellipse(150 + ((i * 37) % 220), 200 + ((i * 53) % 90), 6 + (i % 5) * 4, 4 + (i % 3) * 3, i, 0, 7); g.fill(); g.restore();}
	// 1526, lisible
	g.font = '900 92px Georgia, serif';
	g.save(); g.translate(-3, -3); g.fillStyle = "rgba(236,224,200,0.7)"; g.fillText("1526", 256, 452); g.restore();
	g.fillStyle = "rgba(40,32,26,0.95)"; g.fillText("1526", 256, 452);
});
/** Coquillage (coquille Saint-Jacques) et bernacle, pour les pierres du pied du mur. */
const coquilleGeo = () => memo("coquille", () => {
	const s = new THREE.Shape(); s.moveTo(0, -0.1);
	for (let i = 0; i <= 12; i++) {const a = rad(-60 + (120 * i) / 12), rr = 0.17 + (i % 2) * 0.014; s.lineTo(Math.sin(a) * rr, -0.1 + Math.cos(a) * rr);}
	s.closePath();
	return new THREE.ExtrudeGeometry(s, {depth: 0.03, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.02, bevelSegments: 1});
});

// ================================================================ le lieu
export type PropsMurEau = {t: number; exalte?: number;
	/** minuit : ciel étoilé, lune qui ondule à travers l'eau, fenêtres et méduses allumées */ nuit?: boolean;
	/** heure de l'horloge de l'école (16 par défaut ; 24 = minuit) */ heure?: number;
	/** barrières de bois devant la cachette, lanterne du gardien (0…1) */ barrieres?: boolean; lanterne?: number;
	/** panneau « NE PAS TOUCHER » (vrai par défaut), poissons (vrai par défaut) */ panneau?: boolean; poissons?: boolean; /** les trois méduses libres de la cachette de nuit (vrai par défaut) */ meduses?: boolean;
	/** (p3, 1526) rue sans mur : ni paroi, ni eau en volume, ni socle de pierre */ sansMur?: boolean; /** (p4) sans l'étal de la place devant l'arche (plans d'ouverture) */ sansEtal?: boolean; /** (p3) pas de cœur gravé sur le rocher (dessiné par l'épisode) */ sansCoeur?: boolean; /** (p4) pas de palmiers (file d'attente lisible) */ sansPalmiers?: boolean};
export const LieuMurEau: React.FC<PropsMurEau> = ({t, nuit = false, heure = 16, barrieres = false, lanterne = 0, panneau = true, poissons = true, meduses = true, sansMur = false, sansEtal = false, sansCoeur = false, sansPalmiers = false}) => {
	const M = useMemo(MATS, []);
	const {lots, deco} = useMemo(() => {
		const sable = new Lot(), eau = new Lot(), D: Deco = {coraux: [], anemones: [], algues: [], jarres: [], coquilles: [], bulles: []};
		const r = alea(1526);
		const auvents = ["aRouge", "aBleu", "aVert", "aOcre", null, null];
		const auventsE = ["aTeal", "aMauve", null, null, null];
		// rangée qui borde la frontière, des deux côtés (même rythme : la ville en miroir)
		const rang: Mai[] = [];
		let z = MUR.z1 - 2;
		while (z > MUR.z0 + 4) {
			const w = 8 + Math.floor(r() * 4);
			const rue = z - w < 9 && z > -9, libreS = rue || (z - w < -26 && z > -46) || (z - w < 28 && z > 14) || (z - w < 96 && z > 38), libreE = rue || (z - w < -13.5 && z > -30.5);
			const m = {x: 0, z: z - w / 2, ry: 0, w, h: 4.6 + r() * 2.2, d: 8, seed: Math.floor(r() * 9999), etage: r() < 0.4, auvent: auvents[Math.floor(r() * auvents.length)]};
			rang.push({...m, nf: (libreS ? 1 : 0) + (libreE ? 2 : 0)});
			z -= w + (r() < 0.25 ? 3.5 : 0.6);
		}
		for (const {nf: libre, ...m} of rang) {
			if (!(libre! & 1)) ajouteMaison(sable, {...m, x: -(12.5 + m.d / 2), ry: Math.PI / 2}, M, false, D);
			if (!(libre! & 2)) ajouteMaison(eau, {...m, x: 12.5 + m.d / 2, ry: -Math.PI / 2, seed: m.seed + 7, auvent: auventsE[m.seed % auventsE.length]}, M, true, D);
		}
		// îlots derrière (grille irrégulière), hors place et hors dune
		for (const cote of [-1, 1]) for (let gx = 0; gx < 6; gx++) for (let gz = -9; gz <= 9; gz++) {
			const X = cote * (31 + gx * 14 + (r() - 0.5) * 2), Z = gz * 13 + (r() - 0.5) * 3;
			if (Math.abs(X) < 54 && Math.abs(Z) < 19) continue; // place
			if (cote < 0 && X > -50 && Z > 36 && Z < 100) continue; // dune
			if (r() < 0.12) continue;
			const w = 7 + Math.floor(r() * 4), d = 7 + Math.floor(r() * 3), face = r() < 0.5 ? (cote < 0 ? Math.PI / 2 : -Math.PI / 2) : (r() < 0.5 ? 0 : Math.PI);
			ajouteMaison(cote < 0 ? sable : eau, {x: X, z: Z, ry: face, w, d, h: 4.2 + r() * 3.6 + (gx > 3 ? 1.5 : 0), seed: Math.floor(r() * 9999), etage: r() < 0.45,
				auvent: cote < 0 ? auvents[Math.floor(r() * auvents.length)] : auventsE[Math.floor(r() * auventsE.length)], nf: r() < 0.5 ? 1 : undefined}, M, cote > 0, D);
		}
		// maisons autour des deux places
		for (const cote of [-1, 1]) for (const [dx, dz, ry] of [[-14, -20, 0], [0, -21, 0], [14, -20, 0], [-14, 20, Math.PI], [0, 21, Math.PI], [14, 20, Math.PI], [-21, 0, Math.PI / 2 * -cote]] as [number, number, number][])
			ajouteMaison(cote < 0 ? sable : eau, {x: cote * 38 + dx, z: dz, ry, w: 10, d: 8, h: 5 + r() * 2.5, seed: Math.floor(r() * 9999), etage: r() < 0.5, auvent: cote < 0 ? auvents[Math.floor(r() * 4)] : auventsE[Math.floor(r() * 2)]}, M, cote > 0, D);
		// école (côté sable) : grand bâtiment à étage, porte bleue ; maison de papi : porte bleue, auvent
		ajouteMaison(sable, {x: -18.5, z: -36, ry: Math.PI / 2, w: 17, h: 7.4, d: 12, seed: 4242, etage: false, auvent: null, porte: "porte", nf: 5}, M, false, D);
		ajouteMaison(sable, {x: -16.5, z: 21, ry: Math.PI / 2, w: 11, h: 5.2, d: 8, seed: 777, etage: true, auvent: "aBleu", porte: "porte"}, M, false, D);
		// caserne (côté eau)
		ajouteMaison(eau, {x: 19, z: -22, ry: -Math.PI / 2, w: 16, h: 8, d: 13, seed: 18, etage: false, auvent: null, nf: 0}, M, true, D);
		return {lots: {sable: sable.fusion(), eau: eau.fusion()}, deco: D};
	}, [M]);
	const inst = useMemo(() => {
		const r = alea(99);
		const coraux = [0, 1, 2].map((ty) => deco.coraux.filter((c) => c[4] % 3 === ty).map((c) => ({p: [c[0], c[1], c[2]] as V3, s: c[3] * (ty === 1 ? 0.9 : 1.2), ry: c[4], c: COULEURS_CORAIL[c[4] % COULEURS_CORAIL.length]})));
		// coraux et rochers le long de la rue sous l'eau et du pied du mur
		for (let z = -140; z < 130; z += 2.2) {
			if (r() < 0.45) coraux[Math.floor(r() * 3)].push({p: [10.5 + r() * 1.6, 0, z + r()], s: 0.8 + r() * 1.3, ry: r() * 6, c: COULEURS_CORAIL[Math.floor(r() * 8)]});
			if (r() < 0.25) coraux[Math.floor(r() * 3)].push({p: [1.3 + r() * 1.2, 0, z + r()], s: 0.5 + r() * 0.7, ry: r() * 6, c: COULEURS_CORAIL[Math.floor(r() * 8)]});
		}
		const algues = deco.algues.map((a) => ({p: [a[0], 0, a[2]] as V3, s: [1, a[3], 1] as V3, ry: (a[4] % 6), c: ["#2a8a4a", "#3aa05a", "#5ab04a", "#1f7a5a", "#7ab83a"][a[4] % 5]}));
		for (let z = -150; z < 130; z += 0.9) {if (r() < 0.55) algues.push({p: [0.9 + r() * 1.8, 0, z], s: [1, 1.5 + r() * 4.5, 1], ry: r() * 6, c: ["#2a8a4a", "#3aa05a", "#5ab04a", "#1f7a5a"][Math.floor(r() * 4)]});}
		for (let i = 0; i < 260; i++) {const x = 3 + r() * 60, z = -140 + r() * 270; if (Math.abs(x - 38) < 6 && Math.abs(z) < 6) continue; algues.push({p: [x, 0, z], s: [1, 1 + r() * 3, 1], ry: r() * 6, c: ["#2a8a4a", "#3aa05a", "#1f7a5a"][Math.floor(r() * 3)]});}
		const anem = deco.anemones.map((a) => ({p: [a[0], a[1], a[2]] as V3, s: a[3], ry: a[0] * 3, c: ["#ff6ab0", "#ffb03a", "#b06aff", "#ff5a5a", "#3ae0c8"][Math.floor(Math.abs(a[0] * 7 + a[2]) % 5)]}));
		for (let z = -138; z < 128; z += 3.1) if (r() < 0.5) anem.push({p: [1.4 + r() * 2.5, 0, z], s: 0.5 + r() * 0.6, ry: r() * 6, c: ["#ff6ab0", "#ffb03a", "#b06aff", "#3ae0c8"][Math.floor(r() * 4)]});
		const jarres = [0, 1].map((k) => deco.jarres.filter((j) => j[4] === k).map((j) => ({p: [j[0], 0, j[2]] as V3, s: 0.9 + (j[3] % 1) * 0.5, ry: j[3], c: j[0] > 0 ? "#7a9a90" : ["#b8643a", "#a85a30", "#c87a4a"][Math.floor(j[3]) % 3]})));
		const coquilles = deco.coquilles.map((c, i) => ({p: [c[0], c[1], c[2]] as V3, s: 0.8, ry: c[3], rx: 0, c: i % 2 ? "#ffe0d0" : "#f4f0e8"}));
		// coquillages et bernacles du socle (deux faces) et des rochers de la cachette
		for (let z = -148; z < 140; z += 0.7) if (r() < 0.7) {const cote = r() < 0.5 ? -1 : 1; coquilles.push({p: [cote * 0.73, 0.15 + r() * 0.7, z + r() * 0.5], s: 0.6 + r() * 0.8, ry: cote < 0 ? -Math.PI / 2 : Math.PI / 2, rx: 0, c: ["#fff0e4", "#ffd8c8", "#f0e4d0", "#e8c8b8"][Math.floor(r() * 4)]});}
		return {coraux, algues, anem, jarres, coquilles};
	}, [deco]);
	const matsVie = useMemo(() => ({
		algue: SWAY(new THREE.MeshStandardMaterial({roughness: 0.6, side: THREE.DoubleSide}), 0.5, 4),
		anem: SWAY(new THREE.MeshStandardMaterial({roughness: 0.5, emissive: "#401020", emissiveIntensity: 0.2}), 0.12, 1.2),
		corail: new THREE.MeshStandardMaterial({roughness: 0.75}), terre: new THREE.MeshStandardMaterial({roughness: 0.75}), coq: new THREE.MeshStandardMaterial({roughness: 0.4, metalness: 0.05}),
	}), []);
	const rochers = useMemo(() => {
		const r = alea(2024), L: {p: V3; s: V3; ry: number; seed: number; eau: boolean}[] = [];
		const cz = MUR.cachette.z;
		// cachette : gros rochers des deux côtés du mur, puis éboulis
		for (const [x, z, sx, sy, sz] of [[-3.4, cz - 2.6, 2.2, 2.6, 2.0], [-5.6, cz + 1.2, 1.8, 1.6, 1.7], [-2.6, cz + 3.6, 1.2, 1.0, 1.3], [-6.8, cz - 4.6, 2.8, 3.4, 2.6],
			[3.4, cz - 2.8, 2.2, 2.8, 2.0], [5.4, cz + 1.6, 1.9, 1.5, 1.7], [2.7, cz + 3.4, 1.2, 1.1, 1.2], [6.4, cz - 5, 2.6, 3.2, 2.5], [-1.4, cz - 4.4, 1.3, 2.2, 1.6], [1.4, cz - 4.6, 1.3, 2.3, 1.6]])
			L.push({p: [x, 0, z], s: [sx, sy, sz], ry: r() * 6, seed: Math.floor(r() * 999), eau: x > 0});
		for (let i = 0; i < 46; i++) {const x = (r() - 0.5) * 50, z = MUR.z0 - 6 - r() * 50; if (Math.abs(x) < 4 && Math.abs(z - cz) < 6) continue; if (x > -13 && x < 0.5 && z > cz + 1 && z < MUR.z0) continue; const s = 0.4 + r() * 1.6; L.push({p: [x, 0, z], s: [s * (1 + r() * 0.5), s, s], ry: r() * 6, seed: Math.floor(r() * 999), eau: x > 0});}
		for (let i = 0; i < 30; i++) {const x = -60 - r() * 120, z = (r() - 0.5) * 300, s = 1 + r() * 3; L.push({p: [x, 0, z], s: [s, s * 0.7, s], ry: r() * 6, seed: Math.floor(r() * 999), eau: false});}
		return L;
	}, []);
	const tCoeur = useMemo(texCoeur, []);
	const palmiers: [V3, number, number][] = [[[-8, 0, -8], 1, 1.1], [[-9, 0, 30], 2, 1.0], [[-8.5, 0, -52], 3, 1.15], [[-9.5, 0, 104], 4, 0.95], [[-30, 0, 12], 5, 1.2], [[-46, 0, -12], 6, 1.05], [[-30, 0, -13], 7, 1.0], [[-47, 0, 13], 8, 1.15], [[-9, 0, -116], 9, 1.0], [[-24, 0, 46], 10, 1.25], [[-34, 0, 88], 11, 1.1], [[-12, 0, -138], 12, 0.9]];
	const cz = MUR.cachette.z;
	const lampes: V3[] = Array.from({length: 13}, (_, i) => [9.2, 0, -120 + i * 20] as V3);
	const sourcesBulles = useMemo(() => [...deco.bulles.slice(0, 14), [38, 5.6, 0], [4.6, 0.5, cz + 2.5], [9, 0.3, 12], [11, 0.3, -48], [2.6, 0.4, 30]] as V3[], [deco]);
	const O = MUR.O;
	// les rayons de la surface ne se voient que de l'intérieur de l'eau (vus du côté sable, à travers la paroi, ils font des stries)
	const camEau = useThree().camera.position.x > O[0] + 0.3;
	return (
		<group>
			<EauGlobale t={t} nuit={nuit} x={sansMur ? O[0] + 99999 : O[0]} />
			<Ciel nuit={nuit} />
			{!sansMur && <ParoiEau nuit={nuit} />}
			{/* sols : sable du désert, fond de la mer, rues pavées, places */}
			<mesh geometry={boite(800, 0.2, 1400)} material={M.sable} position={[-400.7, -0.1, 0]} receiveShadow />
			<mesh geometry={boite(800, 0.2, 1400)} material={M.fond} position={[400.7, -0.1, 0]} receiveShadow />
			<mesh geometry={boite(1.4, 0.2, 1400)} material={M.socle} position={[0, -0.1, 0]} receiveShadow />
			<mesh geometry={boite(11.6, 0.06, MUR.z1 - MUR.z0 + 8)} material={M.pave} position={[-6.6, 0.02, 0]} receiveShadow />
			<mesh geometry={boite(11.6, 0.06, MUR.z1 - MUR.z0 + 8)} material={M.paveEau} position={[6.6, 0.02, 0]} receiveShadow />
			<mesh geometry={boite(18, 0.06, 13)} material={M.pave} position={[-21.5, 0.02, 0]} receiveShadow />
			<mesh geometry={boite(18, 0.06, 13)} material={M.paveEau} position={[21.5, 0.02, 0]} receiveShadow />
			<mesh material={M.pave} position={[-38, 0.03, 0]} receiveShadow><cylinderGeometry args={[17, 17, 0.06, 40]} /></mesh>
			<mesh material={M.paveEau} position={[38, 0.03, 0]} receiveShadow><cylinderGeometry args={[17, 17, 0.06, 40]} /></mesh>
			{/* le socle de vieille pierre au pied du mur (s'arrête avant la cachette, en blocs écroulés) */}
			{!sansMur && <mesh geometry={boite(1.46, MUR.socle, MUR.z1 - MUR.z0 + 30)} material={M.socle} position={[0, MUR.socle / 2, 7]} castShadow receiveShadow />}
			{Array.from({length: 7}, (_, i) => <mesh key={i} geometry={boite(1.3 + (i % 2) * 0.3, 0.9 - i * 0.08, 1.6)} material={M.socle} position={[(i % 2 ? 0.1 : -0.1), (0.9 - i * 0.08) / 2, MUR.z0 - 9 - i * 2.2]} rotation={[0, i * 0.2, i % 2 ? 0.08 : -0.06]} castShadow receiveShadow />)}
			<Maillages lot={lots.sable} />
			<Maillages lot={lots.eau} />
			{/* bâtiments repères */}
			<group position={[-12.2, 0, -36]}>
				{/* tour de l'horloge de l'école */}
				<mesh geometry={pave(4.4, 15.6, 4.4, 0.3)} material={M.pise2} position={[-1.2, 7.8, -6.4]} castShadow receiveShadow />
				<mesh geometry={pave(5.0, 0.6, 5.0, 0.2)} material={M.piseB2} position={[-1.2, 15.8, -6.4]} castShadow />
				<group position={[1.05, 12.6, -6.4]} rotation={[0, Math.PI / 2, 0]}><Horloge heure={heure} nuit={nuit} /></group>
				<Enseigne texte="ÉCOLE" fond="#2a5a8a" w={5.4} h={1.2} p={[-0.1, 5.2, 0]} ry={Math.PI / 2} />
				<mesh material={M.metal} position={[-1.2, 18.2, -6.4]}><cylinderGeometry args={[0.06, 0.06, 4.4, 6]} /></mesh>
			</group>
			<group position={[12.6, 0, -22]}>
				{/* caserne des pompiers : grandes portes rouges, enseigne, tour de séchage des tuyaux */}
				{[-3.6, 3.6].map((z) => <mesh key={z} geometry={arche(5.2, 6.0, 0.3)} material={M.rouge} position={[-0.05, 0, z]} rotation={[0, -Math.PI / 2, 0]} castShadow />)}
				{[-3.6, 3.6].map((z) => <mesh key={`f${z}`} geometry={arche(5.9, 6.5, 0.2)} material={M.creme} position={[0.02, 0, z]} rotation={[0, -Math.PI / 2, 0]} />)}
				<Enseigne texte="POMPIERS" fond="#b81e24" w={10} h={1.5} p={[-0.3, 7.0, 0]} ry={-Math.PI / 2} />
				<mesh geometry={pave(4.2, 15, 4.2, 0.3)} material={M.eau1} position={[6, 7.5, 7.2]} castShadow receiveShadow />
				<mesh material={M.rouge} position={[6, 15.6, 7.2]}><coneGeometry args={[3.2, 2.2, 4]} /></mesh>
				<mesh material={M.or} position={[3.85, 13, 7.2]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.7, 0.4, 0.7, 12]} /></mesh>
				{[[-1.2, 9.6], [-1.5, -9.4]].map(([x, z], i) => <group key={i} position={[x, 0, z]}><mesh material={M.rouge} position={[0, 1.2, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[1, 1, 0.9, 18]} /></mesh><mesh material={matUni("#c8b48a", 0.85)} position={[0, 1.2, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.8, 0.18, 8, 20]} /></mesh></group>)}
			</group>
			{/* places : fontaines (à sec / qui crache des bulles), étals */}
			<Fontaine p={MUR.place} M={M} />
			<Fontaine p={MUR.placeEau} M={M} eau />
			{[[-30, -7, 0.4], [-45, 6, -2.6]].filter((_, i) => !(sansEtal && i === 1)).map(([x, z, ry], i) => <group key={i} position={[x, 0, z]} rotation={[0, ry, 0]}>
				<mesh material={matUni("#7a5634", 0.9)} position={[0, 1.0, 0]} castShadow><boxGeometry args={[3.4, 0.2, 1.6]} /></mesh>
				{[[-1.5, -0.7], [1.5, -0.7], [-1.5, 0.7], [1.5, 0.7]].map(([a, b], k) => <mesh key={k} material={matUni("#6a4428", 0.9)} position={[a, 1.4, b]}><boxGeometry args={[0.12, 2.8, 0.12]} /></mesh>)}
				<mesh material={M[i ? "aRouge" : "aOcre"]} position={[0, 2.85, 0]} rotation={[0.12, 0, 0]} castShadow><boxGeometry args={[3.8, 0.05, 2.2]} /></mesh>
				{Array.from({length: 9}, (_, k) => <mesh key={k} material={matUni(["#e8a030", "#c83a2a", "#e8d040", "#7aa83a"][k % 4], 0.7)} position={[-1.3 + (k % 5) * 0.62, 1.28, -0.3 + Math.floor(k / 5) * 0.6]}><sphereGeometry args={[0.22, 10, 8]} /></mesh>)}
			</group>)}
			{!sansPalmiers && palmiers.map(([p, seed, s]) => <Palmier key={seed} p={p} seed={seed} s={s} ry={seed} />)}
			{/* la grande dune qui domine le mur (cachette du maire), dunes du lointain */}
			<mesh material={M.dune} position={[-33, -4, 66]} scale={[30, 17.6, 30]} castShadow receiveShadow><sphereGeometry args={[1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
			<mesh material={M.dune} position={[-12, -2, 58]} scale={[9, 9, 14]} receiveShadow><sphereGeometry args={[1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
			{[[-150, -70, 60, 22], [-130, 90, 70, 26], [-230, 10, 90, 34], [-110, -170, 50, 18], [-90, 190, 60, 20], [-260, -160, 110, 40], [-250, 200, 100, 36]].map(([x, z, r, h], i) =>
				<mesh key={i} material={M.dune} position={[x, -2, z]} scale={[r, h, r * 0.7]} rotation={[0, i, 0]} receiveShadow><sphereGeometry args={[1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>)}
			<Collines centre={[0, -0.5, 0]} r0={300} r1={760} haut={60} seed={8} couleurs={["#e2b070", "#d8a060", "#ecc088", "#d09858"]} />
			{!nuit && <NuagesDoux centre={[-180, 100, 0]} etendue={[260, 40, 600]} n={34} seed={31} taille={1.3} />}
			{!nuit && <NuagesDoux centre={[-26, 92, -10]} etendue={[34, 30, 260]} n={14} seed={32} taille={0.9} />}
			<NeigeMarine t={t} nuit={nuit} />
			{poissons && <Raie p={[3.2, 30 + Math.sin(t * 0.4) * 1.5, -6 - t * 1.2]} t={t} s={1.6} ry={Math.PI} />}
			{!nuit && <Poussiere centre={[-7, 4, 0]} etendue={[12, 8, 120]} n={420} c="#ffe0a8" t={t} taille={0.07} o={0.45} />}
			{/* rochers, cachette, ruine d'aqueduc */}
			{rochers.map((k, i) => <mesh key={i} geometry={rocherGeo(k.seed)} material={k.eau ? M.rocheEau : M.roche} position={k.p} scale={k.s} rotation={[0, k.ry, 0]} castShadow receiveShadow />)}
			<group position={[0, 0, cz - 8]}>
				{/* aqueduc : arches côté sable, cassé là où passe l'eau, sa suite sous l'eau couverte de vie */}
				<mesh geometry={murPerce(22, 9, 2.4, [{x: -6, y: 0, w: 4.2, h: 4.2, k: 1}, {x: 0, y: 0, w: 4.2, h: 4.2, k: 1}, {x: 6, y: 0, w: 4.2, h: 4.2, k: 1}])} material={M.ruine} position={[-14, 0, 0]} castShadow receiveShadow />
				<mesh geometry={murPerce(22, 7.5, 2.4, [{x: -6, y: 0, w: 4.2, h: 4.2, k: 1}, {x: 0, y: 0, w: 4.2, h: 4.2, k: 1}, {x: 6, y: 0, w: 4.2, h: 4.2, k: 1}])} material={M.rocheEau} position={[14, 0, 0]} castShadow receiveShadow />
				<mesh geometry={pave(3.2, 6.5, 2.6, 0.4)} material={M.ruine} position={[-2.6, 3.25, 0]} rotation={[0, 0.05, 0.04]} castShadow receiveShadow />
				<mesh geometry={pave(3.0, 5.2, 2.6, 0.4)} material={M.rocheEau} position={[2.6, 2.6, 0]} rotation={[0, -0.04, -0.05]} castShadow receiveShadow />
				{[[-1.2, 0.6, 3, 0.4], [1.4, 0.5, 2.6, -0.5], [-4.5, 0.5, 2.8, 1.2], [4.4, 0.6, -2.6, 0.7]].map(([x, y, z, ry], i) => <mesh key={i} geometry={pave(1.8, 1.2, 1.4, 0.2)} material={x < 0 ? M.ruine : M.rocheEau} position={[x, y, z]} rotation={[0.1, ry, 0.15]} castShadow receiveShadow />)}
			</group>
			{/* le rocher du cœur, contre le mur, face gravée vers le côté sable */}
			<mesh geometry={rocherGeo(1526, true)} material={M.roche} position={[-1.15, 0, MUR.cachette.coeur[2]]} scale={[0.75, 1.2, 1.05]} castShadow receiveShadow />
			{!sansCoeur && <mesh position={[-1.15 - 0.55 * 0.75 * 1.07 - 0.03, MUR.cachette.coeur[1] + 0.1, MUR.cachette.coeur[2]]} rotation={[0, -Math.PI / 2, 0]} renderOrder={3}>
				<planeGeometry args={[1.0, 1.0]} /><meshStandardMaterial map={tCoeur} transparent roughness={1} depthWrite={false} polygonOffset polygonOffsetFactor={-4} />
			</mesh>}
			{/* vie marine */}
			{inst.coraux.map((items, ty) => items.length ? <Instances key={ty} geo={corailGeo(ty)} mat={matsVie.corail} items={items} /> : null)}
			<Instances geo={algueGeo()} mat={matsVie.algue} items={inst.algues} ombre={false} />
			<Instances geo={anemoneGeo()} mat={matsVie.anem} items={inst.anem} />
			{inst.jarres.map((items, k) => items.length ? <Instances key={k} geo={jarreGeo(k)} mat={matsVie.terre} items={items} /> : null)}
			<Instances geo={coquilleGeo()} mat={matsVie.coq} items={inst.coquilles} ombre={false} />
			{poissons && <Poissons t={t} />}
			<Bulles sources={sourcesBulles} t={t} n={10} taille={0.065} />
			{lampes.map((p, i) => <LampadaireMeduse key={i} p={p} t={t} c={i % 2 ? "#ff7ad8" : "#6af0ff"} i={nuit ? 26 : 5} ry={0} g={i * 1.3} />)}
			{nuit && meduses && [[2.6, 2.4, cz + 1.5, "#6af0ff"], [3.6, 4.2, cz - 1.2, "#ff9ae0"], [2.2, 5.4, cz + 3.4, "#9ab8ff"]].map(([x, y, z, c], i) => <Meduse key={i} p={[x as number, y as number, z as number]} t={t} c={c as string} i={i === 0 ? 14 : 0} s={0.55} g={i * 2} />)}
			{!nuit && camEau && [[6, 2], [14, -30], [22, 24], [8, -70], [30, -10], [5, 60], [4, cz], [9, 18], [7, -20], [12, 34], [3, cz + 6], [18, -8]].map(([x, z], i) => <Rayon key={i} de={[x + 5, 80, z + 4]} vers={[x, 0, z]} c="#d8fff6" r0={0.8 + (i % 3) * 0.4} r1={2.6 + (i % 4) * 0.8} o={0.16} />)}
			{/* panneau, barrières, lanterne du gardien */}
			{panneau && <Panneau p={MUR.panneau} />}
			{barrieres && [-9.6, -6.4, -3.2].map((x, i) => <Barriere key={i} p={[x, 0, MUR.cachette.barrieres]} ry={i * 0.04} />)}
			{barrieres && <Barriere p={[-2.4, 0, MUR.cachette.barrieres - 3]} ry={Math.PI / 2 - 0.2} />}
			<LanternePoteau p={[-11.6, 0, MUR.cachette.barrieres + 0.6]} on={lanterne} t={t} />
		</group>
	);
};

// ================================================================ lumière (préréglages)
type P = Partial<Eclairage4Props>;
const face = (c: string, i: number) => ({c, i, az: 0, el: 8});
/** Soleil de fin d'après-midi : bas, doré, venu du côté sable et du fond de la rue (ombres longues vers -z). */
const SOLEIL: V3 = [-14, 13, 20];
export const ECL_MUR = {
	/** côté sable, jour doré : ciel bleu saturé, soleil bas, ombres longues et nettes, poussière dorée */
	sable: {amb: "jour", ciel: "#cfe2f2", brume: ["#ecd2a8", 180, 760], hemi: ["#a8c4ff", "#d8a868", 1.45], soleil: {c: "#ffc27a", i: 4.4, dir: SOLEIL, ombre: 40},
		face: face("#dcdcff", 4), ombreSoleil: true, etal: {expo: 1.18}} as P,
	/** côté eau : lumière turquoise filtrée, caustiques, ombres douces */
	eau: {amb: "jour", ciel: "#2c9cc0", brume: ["#0a4a64", 500, 900], hemi: ["#5cc8e0", "#062a3a", 0.85], soleil: {c: "#e8fff6", i: 4.8, dir: [-3, 30, 6], ombre: 40},
		face: face("#ffe2d4", 3.2), ombreSoleil: true, etal: {expo: 1.06, sat: 0.15, contraste: 0.12}} as P,
	/** minuit : bleu nuit, lune venue de l'eau, lanterne et méduses en sources chaudes / froides */
	nuit: {amb: "nuit", ciel: "#040a2a", brume: ["#0a1440", 140, 700], hemi: ["#7a8ae8", "#141a4a", 0.95], soleil: {c: "#b8c8ff", i: 3.2, dir: [16, 22, 10], ombre: 30},
		face: {c: "#a8c4ff", i: 1.8, az: 0, el: -8}, etal: {expo: 1.0}} as P,
};

// ================================================================ bulles de la voix de Nina (v01, 17/12/2026)
/** Petites bulles qui naissent à `de` (sa bouche) pendant que `t` est dans [t0, t1] (`taux` par seconde), partent dans la direction
 *  `dir` à `vit` unités/s en ondulant, vivent `vie` s ; `eclate` : elles gonflent et éclatent à la fin de leur vie (insert 12a). */
export const BullesVoix: React.FC<{de: V3; dir?: V3; t: number; t0: number; t1: number; taux?: number; vit?: number; vie?: number; taille?: number; eclate?: boolean; leve?: number}> =
({de, dir = [-0.35, 0.5, 0.5], t, t0, t1, taux = 12, vit = 0.9, vie = 1.5, taille = 0.075, eclate = false, leve = 0.35}) => {
	const N = Math.max(1, Math.ceil((t1 - t0) * taux) + 1);
	const im = useMemo(() => {const m = new THREE.InstancedMesh(SPH, matBulle(), N); m.frustumCulled = false; m.renderOrder = 9; return m;}, [N]);
	const o = new THREE.Object3D(), n = Math.hypot(dir[0], dir[1], dir[2]) || 1;
	for (let i = 0; i < N; i++) {
		const age = t - (t0 + i / taux), g = i * 2.399 + 0.7, h = (Math.sin(g * 12.9898) * 43758.5453) % 1, hh = Math.abs(h);
		if (age < 0 || age > vie) {o.scale.setScalar(0); o.position.set(0, -999, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); continue;}
		const u = age / vie, v = vit * (0.8 + hh * 0.5);
		let s = taille * (0.55 + hh * 0.9) * Math.min(1, age * 9);
		if (eclate && age > vie - 0.14) s *= 1 + 1.4 * ((age - (vie - 0.14)) / 0.14) * (1 - 0.2 * ((age - (vie - 0.14)) / 0.14));
		else s *= 1 + 0.5 * u;
		o.position.set(de[0] + dir[0] / n * v * age + Math.sin(t * 3 + g) * 0.05 * u, de[1] + dir[1] / n * v * age + leve * u * u + Math.cos(t * 2.4 + g) * 0.04 * u, de[2] + dir[2] / n * v * age * (0.6 + hh * 0.8) + Math.sin(t * 2.1 + g * 0.6) * 0.05 * u);
		o.scale.setScalar(s); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
	}
	im.instanceMatrix.needsUpdate = true;
	return <primitive object={im} />;
};
