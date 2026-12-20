// « Le pont d'une seule fois » (v08, ville-absurde, 19/12/2026) : une petite ville coupée en deux par une rivière qui coule vers +z
// (vers la caméra des plans larges). Rive gauche (x < 0) = HIVER éternel : maisons à colombages enterrées dans la neige jusqu'aux
// toits (congères contre les façades, fenêtres à moitié dégagées, chemins en tranchée), sapins chargés, réverbères enneigés, cheminées
// qui fument, neige qui tombe en permanence et S'ARRÊTE NET au milieu de la rivière (x = 0), ciel couvert, montagnes enneigées au loin.
// Rive droite (x > 0) = ÉTÉ éternel : sable doré jusqu'à l'eau, palmiers, parasols rayés, serviettes, maisons basses aux enduits pastel
// et toits de tuiles, ciel bleu, soleil, mer au loin. UN SEUL PONT de pierre en dos d'âne (z = 0) : moitié gauche enneigée (glaçons sous
// l'arche), moitié droite sèche et chaude (herbes sèches, une fleur dans une fente), flaque fumante au milieu, deux lanternes, panneaux
// « UNE FOIS. / PAS DE RETOUR. » à chaque bout, l'écharpe rayée nouée au parapet. En aval (z ≈ 62), L'ÉTROIT : la rivière se
// resserre à 12 de large entre deux berges de rochers (replat enneigé de Lou à gauche, rocher plat chaud de Léo à droite).
// Version nuit (`nuit`) : lune et étoiles côté été, nuit bleue et neige côté hiver, lanternes du pont allumées, lucioles, fenêtres allumées.
// Échelle : Léo = 5,2 (1,52 m) → 1 m ≈ 3,4 unités.
import React, {useMemo} from "react";
import * as THREE from "three";
import {useThree} from "@react-three/fiber";
import type {V3} from "./Decor4";
import type {Eclairage4Props} from "./Eclairage4";
import {ADDITIF, Halo, Lot, Maillages, Point, boite, cylindre} from "./Archi4";
import {alea, nuance, toile} from "./Tex4";
import {bois2, enduit, matJeu, matLumi, matUni, pierre2, tuiles} from "./Mat4";
import {MATS as MATS_HIVER, ajouteMaisonH, DecoH, Inst, STALAC, SAPIN_GEO, matInst, COURONNE, matCouronne, LANTERNE} from "./LieuMontagne";
import {Palmier, jeuSable} from "./LieuMurEau";
import {DecorsPontP2, PropsPontP2} from "./DecorPontP2";
import {EcharpePendue, EtalGlace, JardinLaine, Lucioles, NeigeRideau, ParterreNeige, PanneauUneFois, Fleur, Thermometre, Valise, Vapeur} from "./AccessoiresPont";

const rad = THREE.MathUtils.degToRad;
const sat = (x: number) => Math.max(0, Math.min(1, x));
const sm = (a: number, b: number, x: number) => {const k = sat((x - a) / (b - a)); return k * k * (3 - 2 * k);};

// ================================================================ repères
const EAU_Y = -1.4;
/** Largeur de la rivière en fonction de z (30 en ville, 12 à l'étroit, z 52-72). */
export const largRiviere = (z: number) => 30 - 18 * sm(38, 54, z) * (1 - sm(72, 90, z));
/** Dessus du tablier du pont (y) en x. */
export const yPont = (x: number) => (Math.abs(x) >= 24.5 ? 0.25 : 0.25 + 3.95 * (1 - (x / 24.5) ** 2));
/** Dessous de l'arche (y) en x (|x| < 13,5). */
const yArche = (x: number) => -1.7 + 4.3 * Math.sqrt(sat(1 - (x / 13.5) ** 2));
const PARAPET_Z = 2.95, PARAPET_H = 1.1, CHAPE = 0.18;
/** Repères (coordonnées LOCALES ; origine monde `PONT.O`). */
export const PONT = {
	O: [-48000, 0, 0] as V3,
	eauY: EAU_Y,
	/** centre du tablier (dessus), les deux entrées (hiver, été) */ pont: [0, yPont(0), 0] as V3, bouts: [[-26, 0, 0], [26, 0, 0]] as [V3, V3],
	/** dessus du parapet (chaperon) au milieu, côté aval (+z) */ parapet: (x: number): V3 => [x, yPont(x) + PARAPET_H + CHAPE, PARAPET_Z],
	/** nœud de l'écharpe sur le parapet aval, au milieu */ echarpe: [0.9, yPont(0.9) + PARAPET_H + CHAPE, PARAPET_Z + 0.32] as V3,
	/** panneaux « UNE FOIS. » : pied du poteau et lacet (face lisible en arrivant) */ panneaux: [{p: [-27.5, 0, -5] as V3, ry: -90}, {p: [27.5, 0, 5] as V3, ry: 90}],
	/** lanternes du pont (haut) */ lanternes: [[0, yPont(0) + PARAPET_H + 2.9, PARAPET_Z] as V3, [0, yPont(0) + PARAPET_H + 2.9, -PARAPET_Z] as V3],
	/** l'étroit (z 62) : pieds de Lou (replat enneigé) et de Léo (rocher plat chaud) */ etroit: {z: 62, lou: [-7.6, 0, 62] as V3, leo: [7.7, 0.62, 62] as V3, larg: 12},
	/** parterre de vraies fleurs de Lou (derrière elle), sa valise (plan 15a) */ parterre: [-11.5, 0, 59.5] as V3, valise: [-5.9, 0, 64.2] as V3,
	/** jardin aux fleurs en laine (devant la maison enfouie) */ jardin: [-36, 0, 30] as V3,
	/** étal de glace pilée du boulanger (face −x, vers la rivière), file d'attente vers +z */ boulangerie: [29, 0, 22] as V3,
	/** le maire sur la plage, parasols autour */ plageMaire: [22, 0, -30] as V3,
	/** maison de Léo (façade vers −x), thermomètre de rue */ maisonLeo: [44, 0, 76] as V3, thermometre: [24, 0, -12] as V3,
	/** chemin de la berge été (x 20) et détour de maman (plan 13a) : points de marche */ cheminMaman: {
		droit: [[20, 0, -40], [20, 0, 0], [20, 0, 30], [20, 0, 60]] as V3[],
		detour: [[20, 0, 18], [24, 0, 26], [30, 0, 34], [31, 0, 42], [26, 0, 50], [21, 0, 58]] as V3[]},
	/** la montagne où part la famille de Lou (contrechamp 15b) */ montagne: [-380, 0, -400] as V3,
};

// ================================================================ matières
const MATS = () => {
	const H = MATS_HIVER();
	// neige teintée bleutée (modelé : jamais un aplat blanc), toits un peu plus clairs
	const bleuir = (k: string, c: string) => {const n = (H[k] as THREE.MeshStandardMaterial).clone(); n.color.set(c); return n;};
	const m: Record<string, THREE.Material> = {
		...H, neige: bleuir("neige", "#d2dcee"), neigeToit: bleuir("neigeToit", "#dce4f2"), rue: bleuir("rue", "#c4cede"),
		sable: matJeu("pt-sable", jeuSable("pt-sable", "#e8c48a"), 16, {rug: 1, relief: 0.9}),
		sableMouille: matJeu("pt-sable-m", jeuSable("pt-sable-m", "#c8a06a", false), 10, {rug: 0.7, relief: 1}),
		pierrePont: matJeu("pt-pierre", pierre2("pt-pierre", ["#b8ac98", "#a89c88", "#c4b8a2", "#9c907e", "#b0a48e"], "#5a5246", 6), 4, {rug: 0.95, relief: 1.4}),
		voussoir: matJeu("pt-voussoir", pierre2("pt-voussoir", ["#c8bca6", "#bcb09a", "#d2c6b0"], "#6a6052", 4), 2.5, {rug: 0.95, relief: 1.3}),
		roche: matJeu("pt-roche", pierre2("pt-roche", ["#8a8478", "#7a7468", "#968e80", "#6e6a60"], "#3a3630", 3), 4, {rug: 1, relief: 1.6}),
		rocheChaude: matJeu("pt-roche-c", pierre2("pt-roche-c", ["#c8a47a", "#b8946a", "#d4b088", "#a88458"], "#6a5030", 3), 4, {rug: 1, relief: 1.5}),
		paveEte: matJeu("pt-pave-ete", pierre2("pt-pave-ete", ["#e0cca8", "#d4c09c", "#e8d6b4", "#cbb690"], "#9a8462", 7), 5, {rug: 0.95, relief: 1.2}),
		tuile: matJeu("pt-tuile", tuiles("pt-tuile", "#c86a3a"), 3, {rug: 0.85, relief: 1.2}),
		tuile2: matJeu("pt-tuile2", tuiles("pt-tuile2", "#b85a34"), 3, {rug: 0.85, relief: 1.2}),
		boisClair: matJeu("pt-bois-c", bois2("pt-bois-c", "#a8784a", 5, 256, true), 1.6, {rug: 0.85}),
		fenEte: matUni("#2a3a4a", 0.2, 0.3), herbe: matUni("#c8a84a", 0.95),
		glacePlaque: matUni("#dcecf6", 0.25, 0, 0.06), fer: matUni("#24242a", 0.5, 0.6),
	};
	const pastels = ["#f4c8b0", "#f6e2a8", "#b8dcd8", "#f2d0d8", "#d8e8b8", "#fbefd8", "#c8d8f0", "#f0b8a0"];
	pastels.forEach((c, i) => {m["pastel" + i] = matJeu(`pt-pastel-${c}`, enduit(`pt-pastel-${c}`, c), 5, {rug: 0.95, relief: 1});});
	for (const [k, c] of [["voletBleu", "#3a7ab0"], ["voletVert", "#4a9a7a"], ["voletJaune", "#e8b83a"], ["voletRose", "#d86a7a"]])
		m[k] = matJeu(`pt-${k}`, bois2(`pt-${k}`, c, 5, 256, true), 1.4, {rug: 0.8});
	return m;
};

// ================================================================ géométries utiles
/** UV « monde » : projection sur la face dominante (comme `pave`). */
const uvMonde = (g: THREE.BufferGeometry, k = 1) => {
	const p = g.getAttribute("position"), n = g.getAttribute("normal");
	const uv = new Float32Array(p.count * 2);
	for (let i = 0; i < p.count; i++) {
		const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
		const [u, v] = ax >= ay && ax >= az ? [p.getZ(i), p.getY(i)] : ay >= az ? [p.getX(i), p.getZ(i)] : [p.getX(i), p.getY(i)];
		uv[i * 2] = u * k; uv[i * 2 + 1] = v * k;
	}
	g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
	return g;
};
/** Profil (x, y) extrudé en z de −d/2 à d/2, UV monde, normales à plat. */
const extruder = (pts: [number, number][], d: number) => {
	const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
	const g = new THREE.ExtrudeGeometry(s, {depth: d, bevelEnabled: false, curveSegments: 4}); g.translate(0, 0, -d / 2);
	const ng = g.toNonIndexed(); ng.computeVertexNormals(); return uvMonde(ng);
};
/** Rocher irrégulier à facettes. */
const cacheRoc = new Map<number, THREE.BufferGeometry>();
const rocGeo = (seed: number) => {
	let g = cacheRoc.get(seed); if (g) return g;
	g = new THREE.IcosahedronGeometry(1, 2); const p = g.getAttribute("position") as THREE.BufferAttribute, r = alea(seed);
	const ph = [r() * 6, r() * 6, r() * 6];
	for (let i = 0; i < p.count; i++) {const v = new THREE.Vector3().fromBufferAttribute(p, i); const k = 1 + 0.18 * Math.sin(v.x * 2.3 + ph[0]) * Math.sin(v.z * 1.9 + ph[1]) + 0.1 * Math.sin(v.y * 3.7 + ph[2]); v.multiplyScalar(k); if (v.y < -0.3) v.y = -0.3 + (v.y + 0.3) * 0.3; p.setXYZ(i, v.x, v.y, v.z);}
	g = g.toNonIndexed(); g.computeVertexNormals(); uvMonde(g, 1); cacheRoc.set(seed, g); return g;
};
const DEMI_SPHERE = new THREE.SphereGeometry(1, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2);

// ================================================================ l'eau de la rivière (shader : courant, reflets, glace et sable aux bords)
const EAU_V = `attribute float aU; varying float vU; varying vec3 vL; varying vec3 vW;
void main() {vU = aU; vL = position; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;}`;
const EAU_F = `varying float vU; varying vec3 vL; varying vec3 vW;
uniform float uT; uniform float uNuit; uniform vec3 uSol; uniform vec3 uFog; uniform vec2 uFogD;
uniform vec3 uProfG; uniform vec3 uProfD; uniform vec3 uBordG; uniform vec3 uBordD; uniform vec3 uCielG; uniform vec3 uCielD;
float h1(vec2 p) {return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);}
float n2(vec2 p) {vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y);}
float fbm(vec2 p) {float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) {s += a * n2(p); p = p * 2.03 + 7.1; a *= 0.5;} return s;}
void main() {
	float larg = 30.0 - 18.0 * smoothstep(38.0, 54.0, vL.z) * (1.0 - smoothstep(72.0, 90.0, vL.z));
	float vit = 30.0 / larg;
	vec2 q = vec2(vL.x * 0.28, vL.z * 0.05 - uT * 0.32 * vit);
	float f = fbm(q), f2 = fbm(vec2(vL.x * 0.9, vL.z * 0.2 - uT * 1.1 * vit) + f * 1.5);
	vec3 col = mix(uProfG, uProfD, smoothstep(0.4, 0.6, vU));
	col *= 0.85 + 0.3 * f;
	// côté hiver : plaques de glace flottantes (pâles, bords nets)
	float glace = smoothstep(0.585, 0.625, fbm(vec2(vL.x * 0.2 + 3.0, vL.z * 0.085 - uT * 0.05))) * (1.0 - smoothstep(0.34, 0.5, vU)) * (1.0 - 0.7 * uNuit);
	col = mix(col, vec3(0.78, 0.88, 0.95) * (0.88 + 0.22 * f), glace * 0.92);
	// bords : eau froide pâle à gauche (glace), turquoise clair sur sable à droite
	col = mix(col, uBordG, smoothstep(0.16, 0.0, vU) * 0.85);
	col = mix(col, uBordD, smoothstep(0.8, 1.0, vU) * 0.75);
	// stries d'écume qui filent avec le courant
	float strie = smoothstep(0.58, 0.78, f2) * (0.35 + 0.65 * smoothstep(0.0, 0.3, abs(vU - 0.5)));
	col += vec3(0.75, 0.85, 0.9) * strie * (0.16 + 0.14 * (vit - 1.0)) * (1.0 - 0.6 * uNuit);
	// reflet du ciel (Fresnel) avec une normale qui ondule
	vec3 V = normalize(vW - cameraPosition);
	vec2 g = vec2(fbm(q + vec2(0.07, 0.0)) - f, fbm(q + vec2(0.0, 0.07)) - f) * 6.0;
	vec3 N = normalize(vec3(g.x, 1.0, g.y));
	float fres = 0.05 + 0.6 * pow(1.0 - abs(dot(-V, N)), 4.0);
	vec3 ciel = mix(uCielG, uCielD, smoothstep(0.35, 0.65, vU));
	col = mix(col, ciel, fres);
	// éclats du soleil (ou de la lune) côté été
	vec3 R = reflect(V, N);
	float s = max(dot(R, normalize(uSol)), 0.0);
	col += (uNuit > 0.5 ? vec3(0.5, 0.6, 0.9) * 0.6 : vec3(1.0, 0.9, 0.7)) * (pow(s, 220.0) * 3.5 + pow(s, 30.0) * 0.12) * smoothstep(0.35, 0.7, vU);
	// liseré d'écume contre les berges
	col = mix(col, vec3(0.92, 0.96, 1.0) * (1.0 - 0.55 * uNuit), smoothstep(0.035, 0.0, vU) * 0.7 + smoothstep(0.965, 1.0, vU) * 0.55);
	float d = length(vW - cameraPosition);
	col = mix(col, uFog, smoothstep(uFogD.x, uFogD.y, d));
	gl_FragColor = vec4(col, 1.0);
}`;
const Riviere: React.FC<{t: number; nuit: boolean}> = ({t, nuit}) => {
	const geo = useMemo(() => {
		const pos: number[] = [], au: number[] = [], idx: number[] = [], NX = 14;
		const zs: number[] = []; for (let z = -900; z <= 900; z += z > -120 && z < 160 ? 1.5 : 12) zs.push(z);
		zs.forEach((z, j) => {
			const w = largRiviere(z);
			for (let i = 0; i <= NX; i++) {const u = i / NX; pos.push(-w / 2 - 0.6 + u * (w + 1.2), EAU_Y, z); au.push(u); if (j > 0 && i < NX) {const a = (j - 1) * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1; idx.push(a, c, b, b, c, d);}}
		});
		const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("aU", new THREE.Float32BufferAttribute(au, 1)); g.setIndex(idx);
		return g;
	}, []);
	const mat = useMemo(() => new THREE.ShaderMaterial({vertexShader: EAU_V, fragmentShader: EAU_F, fog: false, uniforms: {
		uT: {value: 0}, uNuit: {value: 0}, uSol: {value: new THREE.Vector3(0.6, 0.55, 0.4)}, uFog: {value: new THREE.Color()}, uFogD: {value: new THREE.Vector2(200, 900)},
		uProfG: {value: new THREE.Color()}, uProfD: {value: new THREE.Color()}, uBordG: {value: new THREE.Color()}, uBordD: {value: new THREE.Color()}, uCielG: {value: new THREE.Color()}, uCielD: {value: new THREE.Color()}}}), []);
	const U = mat.uniforms;
	U.uT.value = t; U.uNuit.value = nuit ? 1 : 0;
	U.uProfG.value.set(nuit ? "#0a2030" : "#2a4868"); U.uProfD.value.set(nuit ? "#0c2a3a" : "#1f8a98");
	U.uBordG.value.set(nuit ? "#3a4a6a" : "#9ab4c8"); U.uBordD.value.set(nuit ? "#1a4a5a" : "#6ad8cc");
	U.uCielG.value.set(nuit ? "#1a2448" : "#b8c4d2"); U.uCielD.value.set(nuit ? "#141c40" : "#9acff4");
	U.uFog.value.set(nuit ? "#141c3a" : "#d8dee6"); U.uSol.value.set(nuit ? 0.7 : 0.6, nuit ? 0.5 : 0.55, nuit ? -0.3 : 0.4);
	return <mesh geometry={geo} material={mat} receiveShadow={false} />;
};
/** Berges : sol plat jusqu'au haut de la pente, pente jusque sous l'eau ; `cote` −1 hiver, +1 été. */
const berge = (cote: -1 | 1) => {
	const pos: number[] = [], idx: number[] = [];
	const zs: number[] = []; for (let z = -1200; z <= 1200; z += z > -140 && z < 180 ? 1.5 : 20) zs.push(z);
	const xs = (z: number) => {const e = cote * largRiviere(z) / 2; return [cote * 1500, e + cote * 3.2, e + cote * 0.55, e - cote * 1.2];};
	const ys = [0, 0, EAU_Y + 0.28, EAU_Y - 1.6];
	zs.forEach((z, j) => {
		const X = xs(z); for (let i = 0; i < 4; i++) pos.push(X[i], ys[i] + (i === 1 ? 0.02 * Math.sin(z * 0.9) : 0), z);
		if (j > 0) for (let i = 0; i < 3; i++) {const a = (j - 1) * 4 + i, b = a + 1, c = a + 4, d = c + 1; if (cote < 0) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c);}
	});
	const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
	const ng = g.toNonIndexed(); ng.computeVertexNormals(); return uvMonde(ng);
};

// ================================================================ le pont
const Pont: React.FC<{t: number; nuit: boolean; M: Record<string, THREE.Material>; echarpe: boolean; lanternes: number; lampes: number; sansLant?: boolean}> = ({t, nuit, M, echarpe, lanternes, lampes, sansLant}) => {
	const G = useMemo(() => {
		const N = 48, top: [number, number][] = [];
		for (let i = 0; i <= N; i++) {const x = -24.5 + (49 * i) / N; top.push([x, yPont(x)]);}
		const arche: [number, number][] = []; for (let i = 0; i <= 28; i++) {const x = 13.5 - (27 * i) / 28; arche.push([x, yArche(x)]);}
		const corps = extruder([[-24.5, -3], ...top, [24.5, -3], [13.5, -3], ...arche, [-13.5, -3]], 2 * PARAPET_Z - 0.5);
		// teinte : moitié gauche froide (gris bleuté, humide), moitié droite chaude (pierre claire, sèche)
		const teinter = (g: THREE.BufferGeometry) => {const p = g.getAttribute("position"), c: number[] = []; for (let i = 0; i < p.count; i++) {const k = sm(-8, 8, p.getX(i)); c.push(0.8 + 0.3 * k, 0.86 + 0.2 * k, 0.98 + 0.0 * k);} g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3)); return g;};
		teinter(corps);
		const parapet = (z: number) => {const pts: [number, number][] = []; for (let i = 0; i <= N; i++) {const x = -24.5 + (49 * i) / N; pts.push([x, yPont(x) + PARAPET_H]);} for (let i = N; i >= 0; i--) {const x = -24.5 + (49 * i) / N; pts.push([x, yPont(x) - 0.2]);} const g = extruder(pts, 0.5); g.translate(0, 0, z); return teinter(g);};
		const chape = (z: number) => {const pts: [number, number][] = []; for (let i = 0; i <= N; i++) {const x = -25 + (50 * i) / N; pts.push([x, yPont(Math.max(-24.5, Math.min(24.5, x))) + PARAPET_H + CHAPE]);} for (let i = N; i >= 0; i--) {const x = -25 + (50 * i) / N; pts.push([x, yPont(Math.max(-24.5, Math.min(24.5, x))) + PARAPET_H]);} const g = extruder(pts, 0.72); g.translate(0, 0, z); return teinter(g);};
		// neige du tablier (moitié hiver), épaisse côté rive et qui s'amincit vers le milieu (elle fond)
		const neige = (x0: number, x1: number, haut: (x: number) => number, ep: number, d: number, z: number, n = 40) => {
			const pts: [number, number][] = [];
			for (let i = 0; i <= n; i++) {const x = x0 + ((x1 - x0) * i) / n; pts.push([x, haut(x) + ep * sm(x1, x1 - 7, x) * (0.85 + 0.15 * Math.sin(x * 1.7))]);}
			for (let i = n; i >= 0; i--) {const x = x0 + ((x1 - x0) * i) / n; pts.push([x, haut(x) - 0.06]);}
			const g = extruder(pts, d); g.translate(0, 0, z); return g;
		};
		const neiges = [neige(-26, -0.4, yPont, 0.34, 2 * PARAPET_Z - 0.55, 0), ...[-1, 1].map((s) => neige(-25.2, -0.8, (x) => yPont(Math.max(-24.5, x)) + PARAPET_H + CHAPE, 0.26, 0.8, s * PARAPET_Z, 40))];
		// voussoirs : claveaux en relief autour de l'arche, sur les deux faces
		const L = new Lot();
		for (let i = 0; i <= 22; i++) {
			const a = Math.PI * (i / 22), x = Math.cos(a) * 13.5, y = -1.7 + Math.sin(a) * 4.3, nx = Math.cos(a) / 13.5, ny = Math.sin(a) / 4.3, an = Math.atan2(ny, nx);
			for (const s of [-1, 1]) L.add(M.voussoir, boite(0.62, 1.05, 0.2), [x + Math.cos(an) * 0.48, y + Math.sin(an) * 0.48, s * (PARAPET_Z - 0.2)], [0, 0, an - Math.PI / 2]);
		}
		// piliers des bouts du parapet, socles des lanternes
		for (const x of [-24.9, 24.9]) for (const s of [-1, 1]) {L.add(M.voussoir, boite(1.0, PARAPET_H + 1.0, 1.0), [x, yPont(x) + (PARAPET_H + 1.0) / 2 - 0.1, s * PARAPET_Z]); L.add(M.voussoir, boite(1.2, 0.2, 1.2), [x, yPont(x) + PARAPET_H + 1.0, s * PARAPET_Z]);}
		for (const s of [-1, 1]) {L.add(M.voussoir, boite(1.0, 0.8, 0.9), [0, yPont(0) + PARAPET_H + 0.35, s * PARAPET_Z]); L.add(M.voussoir, boite(1.15, 0.16, 1.05), [0, yPont(0) + PARAPET_H + 0.8, s * PARAPET_Z]);}
		// culées dans les berges, avant-becs dans l'eau
		for (const s of [-1, 1]) L.add(M.pierrePont, boite(3.0, 4.2, 2 * PARAPET_Z + 1.2), [s * 14.9, -2.4, 0]);
		return {corps, parapets: [parapet(PARAPET_Z), parapet(-PARAPET_Z)], chapes: [chape(PARAPET_Z), chape(-PARAPET_Z)], neiges, lot: L.fusion()};
	}, [M]);
	const matPierre = useMemo(() => {const m = (M.pierrePont as THREE.MeshStandardMaterial).clone(); m.vertexColors = true; return m;}, [M]);
	const matChape = useMemo(() => {const m = (M.voussoir as THREE.MeshStandardMaterial).clone(); m.vertexColors = true; return m;}, [M]);
	// glaçons sous l'arche (moitié hiver) et sous le parapet ; herbes sèches côté été
	const glacons = useMemo(() => {const r = alea(55), L: {p: V3; s: V3}[] = [];
		for (let x = -13; x < -1; x += 0.35 + r() * 0.4) for (const s of [-1, 1]) L.push({p: [x, yArche(x) - 0.02, s * (PARAPET_Z - 0.3 - r() * 0.3)], s: [1.2, 0.4 + r() * 1.4 * sm(-1, -6, x), 1.2]});
		for (let x = -24; x < -2; x += 0.45 + r() * 0.5) for (const s of [-1, 1]) L.push({p: [x, yPont(x) - 0.22, s * (PARAPET_Z + 0.27)], s: [1, 0.3 + r() * 0.9 * sm(-1, -6, x), 1]});
		return L;}, []);
	const herbes = useMemo(() => {const r = alea(66), L: {p: V3; s: V3; ry: number}[] = [];
		for (let x = 2.5; x < 24; x += 0.8 + r() * 1.4) for (const s of [-1, 1]) if (r() < 0.6) L.push({p: [x, yPont(x), s * (PARAPET_Z - 0.38)], s: [0.25 + r() * 0.2, 0.35 + r() * 0.4, 0.25 + r() * 0.2], ry: r() * 6});
		return L;}, []);
	const lumL = nuit ? lanternes : lampes;
	return (<group>
		<mesh geometry={G.corps} material={matPierre} castShadow receiveShadow />
		{G.parapets.map((g, i) => <mesh key={i} geometry={g} material={matPierre} castShadow receiveShadow />)}
		{G.chapes.map((g, i) => <mesh key={`c${i}`} geometry={g} material={matChape} castShadow receiveShadow />)}
		{G.neiges.map((g, i) => <mesh key={`n${i}`} geometry={g} material={M.neige} castShadow receiveShadow />)}
		<Maillages lot={G.lot} />
		<Inst geo={STALAC} mat={M.glace} items={glacons} ombre={false} />
		<Inst geo={memoCone} mat={M.herbe} items={herbes} ombre={false} />
		{/* une fleur dans une fente, côté été */}
		<Fleur p={[8.4, yPont(8.4) - 0.05, PARAPET_Z - 0.4]} c="#e8423a" s={0.55} h={0.9} ry={30} rx={-12} />
		{/* la flaque fumante au milieu */}
		{!sansLant && <mesh position={[0.3, yPont(0) + 0.025, 0.4]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.9, 1.3, 1]} renderOrder={1}><circleGeometry args={[1, 28]} /><meshStandardMaterial color="#56687a" roughness={0.04} metalness={0.55} polygonOffset polygonOffsetFactor={-3} /></mesh>}
		{!sansLant && <Vapeur p={[0.3, yPont(0) + 0.1, 0.4]} t={t} larg={2.6} haut={3.2} n={12} o={nuit ? 0.28 : 0.42} c={nuit ? "#c8d4ff" : "#ffffff"} />}
		{/* les deux lanternes du milieu */}
		{!sansLant && [-1, 1].map((s) => <group key={s} position={[0, yPont(0) + PARAPET_H + 0.88, s * PARAPET_Z]}>
			<mesh material={M.fer} position={[0, 0.8, 0]} castShadow><cylinderGeometry args={[0.07, 0.1, 1.6, 8]} /></mesh>
			<mesh material={M.fer} position={[0, 2.45, 0]}><coneGeometry args={[0.42, 0.34, 4]} /></mesh>
			<mesh material={lumL > 0 ? matLumi("#ffc468", 1.2 + lumL * 1.4) : matUni("#c8c0a8", 0.2, 0.1, 0.05)} position={[0, 2.0, 0]}><boxGeometry args={[0.46, 0.62, 0.46]} /></mesh>
			{[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <mesh key={i} material={M.fer} position={[a * 0.25, 2.0, b * 0.25]}><boxGeometry args={[0.05, 0.7, 0.05]} /></mesh>)}
			<mesh material={M.fer} position={[0, 1.66, 0]}><boxGeometry args={[0.56, 0.08, 0.56]} /></mesh>
			{lumL > 0 && <Halo p={[0, 2.0, 0]} c="#ffb860" s={3.4} o={0.45 * lumL} />}
			{lumL > 0 && <Point p={[0, 2.0, s * 0.6]} c="#ffb45a" i={34 * lumL * (1 + Math.sin(t * 6 + s) * 0.03)} portee={13} />}
		</group>)}
		{echarpe && <group position={PONT.echarpe}><EcharpePendue t={t} /></group>}
	</group>);
};
const memoCone = (() => {const g = new THREE.ConeGeometry(0.5, 1, 5); g.translate(0, 0.5, 0); return g;})();

// ================================================================ maisons d'été (enduits pastel, toits de tuiles)
type MaiE = {x: number; z: number; ry: number; w: number; d: number; h: number; seed: number; volet?: string; allume?: number};
const ajouteMaisonEte = (l: Lot, m: MaiE, M: Record<string, THREE.Material>, nuit: boolean) => {
	const r = alea(m.seed), c = Math.cos(m.ry), s = Math.sin(m.ry);
	const P = (x: number, y: number, z: number): V3 => [m.x + x * c + z * s, y, m.z - x * s + z * c];
	const R = (rx = 0, rz = 0): V3 => [rx, m.ry, rz];
	const {w, d, h} = m, mur = M["pastel" + Math.floor(r() * 8)], volet = M[m.volet ?? ["voletBleu", "voletVert", "voletJaune", "voletRose"][Math.floor(r() * 4)]];
	l.add(mur, boite(w, h, d), P(0, h / 2, 0), R());
	l.add(M.soubas, boite(w + 0.2, 0.7, d + 0.2), P(0, 0.35, 0), R());
	l.add(M.cadre, boite(w + 0.3, 0.3, d + 0.3), P(0, h - 0.15, 0), R());
	// toit à quatre pans peu pentu (tuiles), débord
	const ht = 1.6 + r() * 0.8, tm = r() < 0.5 ? M.tuile : M.tuile2;
	for (const f of [1, -1]) {
		const L = Math.hypot(d / 2 + 0.7, ht), a = Math.atan2(ht, d / 2 + 0.7);
		l.add(tm, boite(w + 1.4, 0.22, L), P(0, h + ht / 2, f * (d / 2 + 0.7) / 2), [f * a, m.ry, 0]);
	}
	for (const f of [1, -1]) {const g = new THREE.BufferGeometry(); const q = [[0, 0, -d / 2 - 0.7], [0, 0, d / 2 + 0.7], [0, ht, 0]]; g.setAttribute("position", new THREE.Float32BufferAttribute(q.flat(), 3)); g.computeVertexNormals(); l.add(tm, g, P(f * (w / 2 + 0.7), h, 0), R());}
	// façade : porte en plein cintre, fenêtres à volets ouverts, jardinière fleurie
	const nf = Math.max(2, Math.floor(w / 3.4)), cw = w / nf, porte = Math.floor(r() * nf);
	for (let i = 0; i < nf; i++) {
		const x = -w / 2 + (i + 0.5) * cw;
		if (i === porte) {l.add(M.cadre, boite(2.4, 4.2, 0.2), P(x, 2.1, d / 2 + 0.05), R()); l.add(volet, boite(1.9, 3.8, 0.16), P(x, 1.9, d / 2 + 0.12), R()); continue;}
		const lit = nuit && r() < (m.allume ?? 0.55);
		l.add(M.cadre, boite(1.9, 2.4, 0.18), P(x, h * 0.55, d / 2 + 0.05), R());
		l.add(lit ? (r() < 0.5 ? M.chaud : M.chaud2) : M.fenEte, boite(1.5, 2.0, 0.12), P(x, h * 0.55, d / 2 + 0.1), R());
		for (const sx of [-1, 1]) l.add(volet, boite(0.85, 2.2, 0.1), P(x + sx * 1.45, h * 0.55, d / 2 + 0.14), R(0, 0));
		l.add(M.boisClair, boite(1.8, 0.35, 0.45), P(x, h * 0.55 - 1.3, d / 2 + 0.3), R());
	}
	// fenêtres arrière (pour les vues d'en face)
	for (let i = 0; i < nf; i++) {const x = -w / 2 + (i + 0.5) * cw, lit = nuit && r() < 0.35; l.add(lit ? M.chaud : M.fenEte, boite(1.5, 2.0, 0.12), P(x, h * 0.55, -d / 2 - 0.08), R());}
	return {fleurs: Array.from({length: nf}, (_, i) => P(-w / 2 + (i + 0.5) * cw, h * 0.55 - 1.05, d / 2 + 0.3)).filter((_, i) => i !== porte)};
};

// ================================================================ ciel coupé en deux (couvert à gauche, bleu à droite)
const CIEL_V = `varying vec3 vD; void main() {vD = normalize(position); vec4 w = modelMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * viewMatrix * w;}`;
const CIEL_F = `varying vec3 vD; uniform float uNuit; uniform vec3 uHZ; uniform vec3 uHH; uniform vec3 uEZ; uniform vec3 uEH; uniform vec3 uSol;
float h1(vec3 p) {return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453);}
float n3(vec3 p) {vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
	return mix(mix(mix(h1(i), h1(i + vec3(1, 0, 0)), f.x), mix(h1(i + vec3(0, 1, 0)), h1(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h1(i + vec3(0, 0, 1)), h1(i + vec3(1, 0, 1)), f.x), mix(h1(i + vec3(0, 1, 1)), h1(i + vec3(1, 1, 1)), f.x), f.y), f.z);}
float fbm(vec3 p) {float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) {s += a * n3(p); p = p * 2.02 + 3.1; a *= 0.5;} return s;}
void main() {
	vec3 d = normalize(vD); float y = max(d.y, 0.0);
	float k = smoothstep(-0.16, 0.16, d.x + 0.05 * (fbm(d * 3.0) - 0.5));
	// hiver : couvert, nuages gris bleutés en couches
	vec3 hiv = mix(uHH, uHZ, pow(y, 0.55));
	float nu = fbm(vec3(d.x * 3.0, d.y * 7.0, d.z * 3.0));
	hiv = mix(hiv, hiv * (0.82 + 0.3 * nu), 0.9);
	// été : bleu franc, horizon pâle, soleil
	vec3 ete = mix(uEH, uEZ, pow(y, 0.5));
	float s = max(dot(d, normalize(uSol)), 0.0);
	ete += (uNuit > 0.5 ? vec3(0.0) : vec3(1.0, 0.92, 0.75) * (pow(s, 900.0) * 6.0 + pow(s, 30.0) * 0.18));
	// étoiles (nuit, côté été et un peu au zénith)
	if (uNuit > 0.5) {vec3 g = floor(d * 220.0); float e = h1(g); float b = step(0.9975, e) * smoothstep(0.02, 0.2, y) * (0.6 + 0.4 * h1(g + 3.0)); ete += vec3(b) * 1.6; hiv += vec3(step(0.9993, e)) * 0.4 * smoothstep(0.3, 0.8, y);}
	vec3 col = mix(hiv, ete, k);
	if (d.y < 0.0) col = mix(uHH, uEH, k) * 0.9;
	gl_FragColor = vec4(col, 1.0);
}`;
const CielCoupe: React.FC<{nuit: boolean}> = ({nuit}) => {
	const m = useMemo(() => new THREE.ShaderMaterial({vertexShader: CIEL_V, fragmentShader: CIEL_F, side: THREE.BackSide, depthWrite: false, fog: false,
		uniforms: {uNuit: {value: 0}, uHZ: {value: new THREE.Color()}, uHH: {value: new THREE.Color()}, uEZ: {value: new THREE.Color()}, uEH: {value: new THREE.Color()}, uSol: {value: new THREE.Vector3(0.6, 0.45, -0.5)}}}), []);
	m.uniforms.uNuit.value = nuit ? 1 : 0;
	m.uniforms.uHZ.value.set(nuit ? "#0a1230" : "#7a889e"); m.uniforms.uHH.value.set(nuit ? "#1c2850" : "#a8b4c4");
	m.uniforms.uEZ.value.set(nuit ? "#050a26" : "#2a78d8"); m.uniforms.uEH.value.set(nuit ? "#16245a" : "#bfe0f6");
	const cam = useThree().camera.position;
	return <mesh material={m} position={[cam.x - PONT.O[0], cam.y - PONT.O[1], cam.z - PONT.O[2]]} renderOrder={-10} frustumCulled={false}><sphereGeometry args={[2400, 48, 24]} /></mesh>;
};
/** Nuages : gris et bas au-dessus de l'hiver, cumulus blancs au loin côté été. */
const texNuagePont = (k: number) => toile(`nuage-pont-${k}`, 512, 256, (g) => {
	g.clearRect(0, 0, 512, 256); const r = alea(400 + k);
	for (let i = 0; i < 30; i++) {const x = 60 + r() * 392, y = 150 - Math.sin(((x - 60) / 392) * Math.PI) * (40 + r() * 50) + r() * 20, rr = 28 + r() * 48;
		const d = g.createRadialGradient(x, y, rr * 0.2, x, y, rr); d.addColorStop(0, "rgba(255,255,255,0.95)"); d.addColorStop(0.65, "rgba(255,255,255,0.7)"); d.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = d; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill();}
	g.globalCompositeOperation = "source-atop"; const v = g.createLinearGradient(0, 60, 0, 220); v.addColorStop(0, "rgba(255,255,255,0)"); v.addColorStop(1, "rgba(120,130,150,0.5)"); g.fillStyle = v; g.fillRect(0, 0, 512, 256);
});
const Nuages: React.FC<{centre: V3; etendue: V3; n: number; seed: number; taille?: number; c: string; o?: number}> = ({centre, etendue, n, seed, taille = 1, c, o = 0.95}) => {
	const L = useMemo(() => {const r = alea(seed); return Array.from({length: n}, () => ({p: [centre[0] + (r() - 0.5) * etendue[0], centre[1] + (r() - 0.5) * etendue[1], centre[2] + (r() - 0.5) * etendue[2]] as V3, s: (50 + r() * 70) * taille, k: Math.floor(r() * 4)}));}, [n, seed]);
	return <>{L.map((q, i) => <sprite key={i} position={q.p} scale={[q.s, q.s / 2, 1]}><spriteMaterial map={texNuagePont(q.k)} color={c} transparent depthWrite={false} fog={false} opacity={o} /></sprite>)}</>;
};

// ================================================================ le lieu
export type PropsPont = {t: number; nuit?: boolean;
	/** neige qui tombe côté hiver (vrai) ; `neigeTaille` = taille des flocons du rideau (plans larges : 0,7-1) ; `neigeProche` = flocons autour de la caméra */
	neige?: boolean; neigeTaille?: number; neigeProche?: number;
	/** l'écharpe nouée au parapet (vrai ; faux quand maman la tient, plan 20) */ echarpe?: boolean;
	/** lanternes du pont 0…1 (nuit) */ lanternes?: number;
	/** parterre de vraies fleurs de Lou (vrai), valise (faux), jardin aux fleurs en laine (vrai), étal (vrai) */ parterre?: boolean; valise?: boolean; jardin?: boolean; etal?: boolean;
	/** rideau dense de flocons au-dessus de la rivière (vrai ; faux en vue aérienne : il formait une colonne blanche) et couche large de flocons répartis sur toute la rive hiver */ rideau2?: boolean; neigeLarge?: boolean; /** crépuscule : lampion de la terrasse allumé */ crep?: boolean; /** lanternes du pont allumées de jour / au crépuscule, 0…1 */ lampes?: number; /** parasols de la plage (faux pour dégager un gros plan) */ parasols?: boolean;
	/** décors de la partie 2 (v11) : ponts, fenêtre de Léo, champ de Lou, vieux pont ; absent = rendu inchangé */ p2?: PropsPontP2};
export const LieuPont: React.FC<PropsPont> = ({t, nuit = false, neige = true, neigeTaille = 0.42, neigeProche = 1500, echarpe = true, lanternes = 1, parterre = true, valise = false, jardin = true, etal = true, rideau2 = true, neigeLarge = false, crep = false, lampes = 0, parasols = true, p2}) => {
	const M = useMemo(MATS, []);
	const ville = useMemo(() => {
		const hiv = new Lot(), ete = new Lot(), D: DecoH = {couronnes: [], ampoules: [], stalactites: [], lanternes: []};
		const r = alea(1936), conges: {p: V3; s: V3; ry: number}[] = [], fumees: V3[] = [], fleursEte: V3[] = [];
		// ---- hiver : rangées de maisons, façades vers la rivière (+x) ou vers la rue
		const libreH = (x: number, z: number, w: number) => (Math.abs(z) < 9 + w / 2) || (x > -60 && z > 40 && z < 92) || (Math.abs(x - PONT.jardin[0] + 3) < 16 && Math.abs(z - PONT.jardin[2]) < 12);
		for (const [x0, pas] of [[-34, 0], [-56, 1], [-80, 0], [-104, 1], [-130, 0], [-158, 1], [-186, 0]] as [number, number][]) for (let z = -380 + pas * 8; z < 200; z += 15 + r() * 7) {
			const w = 9 + Math.floor(r() * 5), d = 8 + Math.floor(r() * 3), x = x0 + (r() - 0.5) * 5;
			if (libreH(x, z, w) || (x0 < -40 && r() < 0.12)) continue;
			const et = r() < 0.6 ? 1 : 2, ry = x0 > -40 || r() < 0.55 ? Math.PI / 2 : [0, Math.PI, -Math.PI / 2][Math.floor(r() * 3)], seed = Math.floor(r() * 9999), mur = Math.floor(r() * 7);
			const {H, yR} = ajouteMaisonH(hiv, {x, z, ry, w, d, et, seed, colomb: r() < 0.6, mur, allume: nuit ? 0.75 : 0.45, guirlande: false, couronne: r() < 0.3}, M, D);
			ajouteConges(conges, {x, z, w, d, H, seed, mur, ry}, r);
			if (r() < 0.75) fumees.push([x + (r() - 0.5) * 2, yR + 2.6, z + (r() - 0.5) * 3]);
		}
		// maison enfouie du jardin aux fleurs en laine
		{const x = PONT.jardin[0] - 11, z = PONT.jardin[2], w = 11, d = 9, seed = 4141, mur = 2;
			const {H, yR} = ajouteMaisonH(hiv, {x, z, ry: Math.PI / 2, w, d, et: 1, seed, colomb: true, mur, allume: 0.8, couronne: true}, M, D);
			ajouteConges(conges, {x, z, w, d, H, seed, mur, ry: Math.PI / 2}, r); fumees.push([x, yR + 2.6, z + 1]);}
		// ---- été : maisons basses pastel, façades vers la rivière (−x) ou la rue
		const libreE = (x: number, z: number, w: number) => (Math.abs(z) < 9 + w / 2) || (Math.abs(x - PONT.maisonLeo[0]) < 9 && Math.abs(z - PONT.maisonLeo[2]) < 9) || (Math.abs(x - PONT.boulangerie[0] - 9) < 7 && Math.abs(z - PONT.boulangerie[2]) < 8);
		for (const [x0, pas] of [[38, 0], [57, 1], [77, 0], [98, 1], [122, 0], [146, 1]] as [number, number][]) for (let z = -380 + pas * 7; z < 200; z += 13 + r() * 9) {
			const w = 8 + Math.floor(r() * 6), d = 7 + Math.floor(r() * 4), x = x0 + (r() - 0.5) * 6;
			if (libreE(x, z, w) || (x0 > 40 && r() < 0.15)) continue;
			const ry = x0 < 40 || r() < 0.5 ? -Math.PI / 2 : [0, Math.PI, Math.PI / 2][Math.floor(r() * 3)];
			const res = ajouteMaisonEte(ete, {x, z, ry, w, d, h: r() < 0.25 ? 7.2 + r() * 1.6 : 4.4 + r() * 2.2, seed: Math.floor(r() * 9999)}, M, nuit);
			fleursEte.push(...res.fleurs);
		}
		// maison de Léo (porte bleue) et boutique derrière l'étal
		fleursEte.push(...ajouteMaisonEte(ete, {x: PONT.maisonLeo[0], z: PONT.maisonLeo[2], ry: -Math.PI / 2, w: 12, d: 9, h: 5.4, seed: 1212, volet: "voletBleu", allume: 0.9}, M, nuit).fleurs);
		fleursEte.push(...ajouteMaisonEte(ete, {x: PONT.boulangerie[0] + 9, z: PONT.boulangerie[2], ry: -Math.PI / 2, w: 11, d: 8, h: 5.6, seed: 2323, volet: "voletJaune"}, M, nuit).fleurs);
		return {hiv: hiv.fusion(), ete: ete.fusion(), D, conges, fumees, fleursEte};
	}, [M, nuit]);
	const berges = useMemo(() => ({g: berge(-1), d: berge(1)}), []);
	// rochers de l'étroit et des berges, plaques de glace, galets clairs
	const roches = useMemo(() => {
		const r = alea(62), L: {p: V3; s: V3; ry: number; seed: number; cote: number}[] = [], z0 = PONT.etroit.z;
		for (let z = z0 - 18; z < z0 + 20; z += 1.6 + r() * 1.6) for (const cote of [-1, 1]) {
			const e = cote * largRiviere(z) / 2, s = 1.2 + r() * 1.8;
			if (z > z0 - 3 && z < z0 + 12) continue; // les places de Lou et Léo, et la vue depuis l'aval, restent dégagées
			L.push({p: [e + cote * (0.4 + r() * 1.6), -0.6 + r() * 0.5, z], s: [s * (1 + r() * 0.4), s * (0.7 + r() * 0.5), s], ry: r() * 6, seed: Math.floor(r() * 999), cote});
		}
		for (let i = 0; i < 40; i++) {const z = -120 + r() * 240; if (Math.abs(z) < 8 || (z > 40 && z < 84)) continue; const cote = r() < 0.5 ? -1 : 1, e = cote * largRiviere(z) / 2, s = 0.5 + r() * 1.1; L.push({p: [e + cote * (r() * 1.5 - 0.4), -0.9, z], s: [s * 1.3, s * 0.7, s], ry: r() * 6, seed: Math.floor(r() * 999), cote});}
		return L;
	}, []);
	const glaces = useMemo(() => {const r = alea(81), L: {p: V3; s: V3; ry: number}[] = [];
		for (let z = -200; z < 220; z += 1.2 + r() * 2.2) {if (Math.abs(z) < 4) continue; const e = -largRiviere(z) / 2; L.push({p: [e + 0.6 + r() * 2.4, EAU_Y + 0.04, z], s: [0.7 + r() * 1.6, 0.08, 0.5 + r() * 1.3], ry: r() * 6});}
		return L;}, []);
	const glaconsBerge = useMemo(() => {const r = alea(83), L: {p: V3; s: V3}[] = []; for (let z = -150; z < 160; z += 0.5 + r() * 0.8) {if (Math.abs(z) < 7) continue; const e = -largRiviere(z) / 2; if (r() < 0.6) L.push({p: [e - 0.25, EAU_Y + 0.55 + r() * 0.2, z], s: [1, 0.4 + r() * 0.9, 1]});} return L;}, []);
	// sapins chargés (hiver), palmiers (été), parasols et serviettes (plage), réverbères enneigés
	const sapins0 = useMemo(() => {const r = alea(91), L: {p: V3; s: number; ry: number}[] = [];
		for (let i = 0; i < 220; i++) {const x = -24 - r() * 200, z = -400 + r() * 600; if (Math.abs(z) < 10 || (x > -62 && z > 38 && z < 92 && x < -30) || (Math.abs(x + 34) < 16 && Math.abs(z - 32) < 14)) continue; L.push({p: [x, 0, z], s: 2.2 + r() * 2.6, ry: r() * 6});}
		for (const [x, z] of [[-16, 50], [-19, 72], [-22, 58], [-26, 80], [-17, 40], [-30, 66]]) L.push({p: [x, 0, z], s: 2.6 + r() * 1.4, ry: r() * 6});
		for (let i = 0; i < 260; i++) {const x = -240 - r() * 500, z = -700 + r() * 1100; L.push({p: [x, 0, z], s: 3 + r() * 4, ry: r() * 6});}
		return L;}, []);
	const sapins = useMemo(() => p2?.degage ? sapins0.filter((f) => Math.hypot(f.p[0] - p2.degage![0], f.p[2] - p2.degage![1]) > p2.degage![2]) : sapins0, [sapins0, p2?.degage]);
	const palmiers = useMemo(() => {const r = alea(93), L: [V3, number, number][] = [];
		for (let z = -150; z < 160; z += 9 + r() * 10) {if (Math.abs(z) < 9) continue; const x = 23 + r() * 7 + (z > 45 && z < 85 ? -6 : 0); L.push([[x, 0, z], 20 + Math.floor(r() * 30), 0.9 + r() * 0.4]);}
		for (let i = 0; i < 50; i++) L.push([[44 + r() * 120, 0, -380 + r() * 560], 60 + (i % 30), 0.9 + r() * 0.4]);
		for (let z = -380; z < -150; z += 12 + r() * 10) L.push([[23 + r() * 7, 0, z], 20 + Math.floor(r() * 30), 0.9 + r() * 0.4]);
		return L;}, []);
	const plage = useMemo(() => {const r = alea(95), P: {p: V3; c: number; ry: number}[] = [], S: {p: V3; c: string; ry: number}[] = [];
		for (let z = -110; z < 120; z += 5 + r() * 7) {if (Math.abs(z) < 9 || (z > 16 && z < 30) || (z > 46 && z < 80)) continue; P.push({p: [18 + r() * 9, 0, z], c: Math.floor(r() * 4), ry: r() * 6});
			S.push({p: [18.5 + r() * 8, 0.03, z + 1.5 + r() * 2], c: ["#e8423a", "#2a8ac8", "#f2c636", "#3ab8a0", "#e86ab8"][Math.floor(r() * 5)], ry: r() * 3});}
		for (const [x, z] of [[3.5, -4.5], [5.5, 1.5], [-0.5, -7]]) P.push({p: [PONT.plageMaire[0] + x, 0, PONT.plageMaire[2] + z], c: Math.floor(r() * 4), ry: r() * 6});
		return {P, S};}, []);
	const reverberes = useMemo<V3[]>(() => [[-30, 0, -9], [-30, 0, 9], [-52, 0, -9], [-52, 0, 9], [-22, 0, 22], [-22, 0, -30], [-25, 0, 44]], []);
	const matsTissu = useMemo(() => ["#e8423a", "#2a8ac8", "#f2c636", "#3ab8a0"].map((c) => {const tx = toile(`parasol-${c}`, 256, 64, (g) => {for (let i = 0; i < 8; i++) {g.fillStyle = i % 2 ? "#f6efe0" : c; g.fillRect(i * 32, 0, 32, 64);}}); return new THREE.MeshStandardMaterial({map: tx, roughness: 0.8, side: THREE.DoubleSide});}), []);
	return (
		<group>
			<CielCoupe nuit={nuit} />
			{/* nuages : couvert gris sur l'hiver, cumulus blancs sur l'été */}
			{!nuit && <Nuages centre={[-220, 175, -60]} etendue={[360, 40, 600]} n={30} seed={11} taille={1.6} c="#b8c0cc" o={0.8} />}
			{!nuit && <Nuages centre={[-90, 120, -60]} etendue={[140, 30, 400]} n={18} seed={12} taille={1.1} c="#c4ccd6" o={0.8} />}
			{!nuit && <Nuages centre={[320, 110, -300]} etendue={[400, 40, 500]} n={16} seed={13} taille={1.2} c="#fffaf2" />}
			{nuit && <Nuages centre={[-220, 150, -120]} etendue={[360, 40, 700]} n={30} seed={11} taille={1.6} c="#3a4468" o={0.7} />}
			{nuit && <group position={[260, 210, -380]}><mesh><sphereGeometry args={[16, 24, 16]} /><meshBasicMaterial color={new THREE.Color(1.9, 1.9, 1.95)} toneMapped={false} fog={false} /></mesh><sprite scale={[120, 120, 1]}><spriteMaterial map={halo2()} color="#8aa0ff" transparent opacity={0.35} depthWrite={false} {...ADDITIF} toneMapped={false} fog={false} /></sprite></group>}
			{/* l'eau, les berges */}
			<Riviere t={t} nuit={nuit} />
			<mesh geometry={berges.g} material={M.neige} receiveShadow />
			<mesh geometry={berges.d} material={M.sable} receiveShadow />
			<mesh material={matUni("#2a3a3c", 1)} position={[0, EAU_Y - 3, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[60, 2400]} /></mesh>
			{/* routes : tranchée dans la neige côté hiver, pavés clairs côté été */}
			<mesh geometry={boite(140, 0.06, 6)} material={M.rue} position={[-95, 0.03, 0]} receiveShadow />
			<Inst geo={DEMI_SPHERE} mat={M.neige} items={useMemo(() => {const L: {p: V3; s: V3}[] = []; for (let x = -28; x > -170; x -= 6) for (const s of [-1, 1]) L.push({p: [x, 0, s * 4.4], s: [4.2, 1.3 + Math.sin(x) * 0.25, 1.3]}); return L;}, [])} />
			<mesh geometry={boite(140, 0.06, 6)} material={M.paveEte} position={[95, 0.03, 0]} receiveShadow />
			<mesh geometry={boite(4, 0.05, 200)} material={M.paveEte} position={[20, 0.025, -20]} receiveShadow />
			{/* la ville */}
			<Maillages lot={ville.hiv} />
			<Maillages lot={ville.ete} />
			<Inst geo={DEMI_SPHERE} mat={M.neige} items={ville.conges} />
			<Inst geo={STALAC} mat={M.glace} items={useMemo(() => ville.D.stalactites.map(([p, l]) => ({p, s: [1, l, 1] as V3})), [ville])} ombre={false} />
			<Inst geo={COURONNE} mat={matCouronne()} items={useMemo(() => ville.D.couronnes.map(([p, ry]) => ({p, s: 1, ry})), [ville])} />
			<Inst geo={LANTERNE} mat={matLumi("#ffd890", nuit ? 1.8 : 1.2)} items={useMemo(() => ville.D.lanternes.map((p) => ({p, s: 1})), [ville])} ombre={false} />
			{ville.fumees.map((p, i) => <Vapeur key={i} p={p} t={t + i * 1.7} larg={1.2} haut={9} n={7} o={nuit ? 0.25 : 0.5} c={nuit ? "#8a94b8" : "#d8dce4"} />)}
			<Inst geo={memoBouquet} mat={matInst("bouquet-ete", () => new THREE.MeshStandardMaterial({roughness: 0.7}))} items={useMemo(() => ville.fleursEte.map((p, i) => ({p, s: 1, c: ["#e8423a", "#f2a01e", "#e8509a", "#f4f0e4", "#c83aa0"][i % 5]})), [ville])} ombre={false} />
			{/* sapins chargés de neige */}
			<Inst geo={SAPIN_GEO} mat={matInst("foret", () => new THREE.MeshStandardMaterial({color: "#2a4a3a", roughness: 0.95}))} items={sapins} />
			<Inst geo={SAPIN_GEO} mat={matInst("foret-neige", () => new THREE.MeshStandardMaterial({color: "#eef3f8", roughness: 0.9}))} items={useMemo(() => sapins.map((f) => ({p: [f.p[0], f.p[1] + 0.25 * f.s, f.p[2]] as V3, s: [f.s * 0.8, f.s * 0.64, f.s * 0.8] as V3, ry: f.ry})), [sapins])} />
			{/* rochers, glace, glaçons de la berge */}
			{roches.map((k, i) => <group key={i}>
				<mesh geometry={rocGeo(k.seed)} material={k.cote < 0 ? M.roche : M.rocheChaude} position={k.p} scale={k.s} rotation={[0, k.ry, 0]} castShadow receiveShadow />
				{k.cote < 0 && <mesh geometry={DEMI_SPHERE} material={M.neige} position={[k.p[0], k.p[1] + k.s[1] * 0.72, k.p[2]]} scale={[k.s[0] * 0.82, k.s[1] * 0.34, k.s[2] * 0.82]} rotation={[0, k.ry, 0]} castShadow receiveShadow />}
			</group>)}
			<Inst geo={memoPlaque} mat={M.glacePlaque} items={glaces} ombre={false} />
			<Inst geo={STALAC} mat={M.glace} items={glaconsBerge} ombre={false} />
			{/* l'étroit : replat enneigé de Lou, rocher plat chaud de Léo */}
			<mesh geometry={DEMI_SPHERE} material={M.neige} position={[PONT.etroit.lou[0] - 1.2, -0.25, PONT.etroit.z]} scale={[4.2, 0.4, 4.6]} receiveShadow />
			<group position={[PONT.etroit.leo[0] + 0.4, 0, PONT.etroit.z]}>
				<mesh material={M.rocheChaude} position={[0, 0.3, 0]} scale={[2.6, 0.62, 2.4]} castShadow receiveShadow><cylinderGeometry args={[1, 1.08, 1, 9]} /></mesh>
				<mesh geometry={rocGeo(712)} material={M.rocheChaude} position={[2.2, 0.2, -2.2]} scale={[1.6, 1.4, 1.5]} castShadow receiveShadow />
			</group>
			{parterre && <ParterreNeige p={PONT.parterre} ry={90} n={21} rangs={3} />}
			{valise && <group position={PONT.valise}><ValiseNeige /></group>}
			{/* le pont et ses panneaux */}
			<Pont t={t} nuit={nuit} M={M} echarpe={echarpe} lanternes={lanternes} lampes={lampes} sansLant={p2?.sansLanternes} />
			{PONT.panneaux.map((q, i) => <PanneauUneFois key={i} p={q.p} ry={q.ry} neige={i === 0} lanterne={nuit ? 1 : 0} />)}
			{/* jardin aux fleurs en laine (barrière basse enneigée) */}
			{jardin && <group position={PONT.jardin}>
				<JardinLaine p={[0, 0, 0]} n={30} larg={9} prof={7} />
				{Array.from({length: 13}, (_, i) => <group key={i} position={[4.8, 0, -4.5 + i * 0.75]}><mesh material={M.boisClair} position={[0, 0.6, 0]} castShadow><boxGeometry args={[0.14, 1.2, 0.3]} /></mesh><mesh material={M.neige} position={[0, 1.25, 0]} scale={[0.14, 0.1, 0.22]}><sphereGeometry args={[1, 8, 6]} /></mesh></group>)}
				<mesh material={M.boisClair} position={[4.8, 0.85, 0]}><boxGeometry args={[0.1, 0.12, 9.5]} /></mesh>
			</group>}
			{/* été : palmiers, parasols, serviettes, étal, thermomètre */}
			{palmiers.map(([p, seed, s]) => <Palmier key={`${seed}-${p[2]}`} p={p} seed={seed} s={s} ry={seed} />)}
			{parasols && plage.P.map((q, i) => <group key={i} position={q.p} rotation={[0.08, q.ry, 0.05]}><mesh material={matUni("#e8e2d8", 0.6)} position={[0, 2.4, 0]}><cylinderGeometry args={[0.07, 0.07, 4.8, 8]} /></mesh><mesh material={matsTissu[q.c]} position={[0, 4.8, 0]} castShadow><coneGeometry args={[2.6, 1.0, 16, 1, true]} /></mesh></group>)}
			{plage.S.map((q, i) => <mesh key={i} material={matUni(q.c, 0.95)} position={q.p} rotation={[0, q.ry, 0]} receiveShadow><boxGeometry args={[1.5, 0.05, 3.0]} /></mesh>)}
			<TerrasseLeo M={M} lampion={nuit || crep ? 1 : 0} />
			{etal && <EtalGlace p={PONT.boulangerie} ry={-90} t={t} />}
			<Thermometre p={PONT.thermometre} ry={-90} />
			{reverberes.map((p, i) => <ReverbereNeige key={i} p={p} t={t} on={nuit ? 1 : 0} />)}
			{/* lointain : montagnes enneigées (hiver), mer et dunes (été) */}
			<Montagnes nuit={nuit} />
			<mesh position={[900, EAU_Y + 0.4, -200]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1000, 3000]} /><meshStandardMaterial color={nuit ? "#0a1a3a" : "#2a8ac0"} roughness={0.15} metalness={0.2} /></mesh>
			{[[260, -300, 90], [300, 200, 110], [220, -700, 120], [340, -1000, 140]].map(([x, z, r], i) => <mesh key={i} material={M.sable} position={[x, -6, z]} scale={[r, 22 + i * 4, r * 0.6]} receiveShadow><sphereGeometry args={[1, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>)}
			{/* neige qui tombe côté hiver et s'arrête net au milieu de la rivière ; lucioles la nuit côté été */}
			{neige && <NeigeRideau t={t} O={PONT.O} boite={[-320, 0, -2, 90, -300, 180]} xMax={0} n={nuit ? 12000 : 14000} taille={neigeTaille} proche={neigeProche} nuit={nuit} />}
			{/* rideau dense au-dessus de la rivière et de la berge : son bord net au milieu de l'eau se lit en plan large */}
			{neige && rideau2 && <NeigeRideau t={t} O={PONT.O} boite={[-34, 0, -2, 40, -160, 22]} xMax={0} n={4500} taille={neigeTaille * 1.1} fonte={0.15} graine={7} nuit={nuit} />}
			{neige && neigeLarge && <NeigeRideau t={t} O={PONT.O} boite={[-130, 0, -1, 90, -170, 110]} xMax={0} n={9000} taille={neigeTaille * 1.25} fonte={0.15} graine={11} nuit={nuit} />}
			{nuit && <Lucioles t={t} boite={[2, 30, 0.5, 5, -40, 90]} n={220} taille={0.22} />}
			{p2 && <DecorsPontP2 t={t} {...p2} />}
		</group>
	);
};
const halo2 = () => toile("halo-pont", 128, 128, (g) => {const d = g.createRadialGradient(64, 64, 2, 64, 64, 62); d.addColorStop(0, "rgba(255,255,255,1)"); d.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = d; g.fillRect(0, 0, 128, 128);});
const memoPlaque = (() => {const g = new THREE.CylinderGeometry(1, 1, 1, 7); return g;})();
const memoBouquet = (() => {const g = new THREE.IcosahedronGeometry(0.42, 0); g.scale(2.0, 0.7, 0.6); return g;})();
/** Congères contre les quatre côtés d'une maison (demi-sphères à moitié dans le mur), tranchée devant la porte. */
const ajouteConges = (L: {p: V3; s: V3; ry: number}[], m: {x: number; z: number; w: number; d: number; H: number; seed: number; mur: number; ry: number}, r: () => number) => {
	const c = Math.cos(m.ry), s = Math.sin(m.ry), P = (x: number, z: number): V3 => [m.x + x * c + z * s, 0, m.z - x * s + z * c];
	// porte : même tirage que ajouteMaisonH (mur donné → premier tirage = porte)
	const rr = alea(m.seed), nw = Math.max(2, Math.floor(m.w / 3.6)), cw = m.w / nw, porte = Math.floor(rr() * nw), xp = -m.w / 2 + (porte + 0.5) * cw;
	const hF = Math.min(m.H * 0.6, 4.2), hC = Math.min(m.H * 0.78, 6.4);
	// devant : de part et d'autre de la porte
	const g0 = -m.w / 2 - 1, g1 = xp - 2.2, d0 = xp + 2.2, d1 = m.w / 2 + 1;
	if (g1 - g0 > 0.8) L.push({p: P((g0 + g1) / 2, m.d / 2), s: [(g1 - g0) / 2 + 0.6, hF * (0.85 + r() * 0.3), 2.4 + r()], ry: m.ry});
	if (d1 - d0 > 0.8) L.push({p: P((d0 + d1) / 2, m.d / 2), s: [(d1 - d0) / 2 + 0.6, hF * (0.85 + r() * 0.3), 2.4 + r()], ry: m.ry});
	L.push({p: P(0, -m.d / 2), s: [m.w / 2 + 2.4, hC, 4.2 + r() * 1.5], ry: m.ry});
	for (const f of [-1, 1]) L.push({p: P(f * m.w / 2, 0), s: [4.2 + r() * 1.5, hC * (0.85 + r() * 0.15), m.d / 2 + 2.6], ry: m.ry});
};
/** Montagne : champ de hauteurs à facettes (plusieurs pics de tailles différentes, arêtes), roche gris-bleu en bas, sommets blancs à modelé bleuté
 *  (neige là où la pente le permet). Géométrie unitaire (x, z de −1 à 1, y de 0 à 1) ; on l'agrandit par `scale`. */
const cacheMont = new Map<number, THREE.BufferGeometry>();
const geoMontagne = (seed: number) => {
	let g = cacheMont.get(seed); if (g) return g;
	const r = alea(seed), N = 54;
	const pics = Array.from({length: 6}, (_, i) => i === 0 ? {x: (r() - 0.5) * 0.2, z: (r() - 0.5) * 0.2, h: 1, R: 0.62} : {x: (r() - 0.5) * 1.3, z: (r() - 0.5) * 1.1, h: 0.32 + r() * 0.42, R: 0.26 + r() * 0.2});
	const ph = [r() * 6, r() * 6, r() * 6, r() * 6];
	const H = (u: number, v: number) => {
		let h = 0; for (const q of pics) {const d = Math.hypot(u - q.x, v - q.z) / q.R; h = Math.max(h, q.h * Math.pow(Math.max(0, 1 - d), 1.1));}
		const cr = 1 - Math.abs(Math.sin(u * 6.5 + ph[0]) * Math.cos(v * 5.2 + ph[1]) + 0.55 * Math.sin(u * 13 + v * 9 + ph[2]) + 0.3 * Math.sin(u * 27 - v * 21 + ph[3]));
		return Math.max(0, h * (0.82 + 0.3 * cr) - 0.012);
	};
	const P: number[] = [], C: number[] = [];
	const pt = (i: number, j: number): V3 => {const u = -1 + (2 * i) / N, v = -1 + (2 * j) / N; return [u, H(u, v), v];};
	const roche = [new THREE.Color("#56637c"), new THREE.Color("#46526a"), new THREE.Color("#66738a"), new THREE.Color("#5a6a84")], blanc = new THREE.Color("#f4f8ff"), bleu = new THREE.Color("#8aa4d2");
	for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
		const a = pt(i, j), b = pt(i + 1, j), c = pt(i, j + 1), d = pt(i + 1, j + 1);
		for (const T of [[a, c, b], [b, c, d]]) {
			const [p0, p1, p2] = T.map((q) => new THREE.Vector3(q[0] * 330, q[1] * 300, q[2] * 330));
			const n = new THREE.Vector3().subVectors(p1, p0).cross(new THREE.Vector3().subVectors(p2, p0)).normalize(); if (n.y < 0) n.negate();
			const y = (T[0][1] + T[1][1] + T[2][1]) / 3, k = r();
			const neige = y > 0.3 + 0.07 * (k - 0.5) && n.y > 0.42 + 0.2 * (1 - sat((y - 0.3) / 0.25));
			const col = neige ? blanc.clone().lerp(bleu, sat(0.7 - n.y * 0.55 + (n.x < 0 ? 0.3 : 0) + 0.15 * k)) : roche[Math.floor(k * 4)].clone().multiplyScalar(0.85 + 0.35 * sat(n.y) + (y > 0.18 ? 0.1 : 0));
			for (const q of T) {P.push(q[0], q[1], q[2]); C.push(col.r, col.g, col.b);}
		}
	}
	g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals();
	cacheMont.set(seed, g); return g;
};
/** Montagnes enneigées au loin, côté hiver (et derrière, en amont) ; la grande (`PONT.montagne`) est celle du contrechamp 15b. */
const Montagnes: React.FC<{nuit?: boolean}> = ({nuit = false}) => {
	const L = useMemo(() => {const r = alea(77), out: {p: V3; s: V3; ry: number; seed: number}[] = [];
		for (let i = 0; i < 18; i++) {const a = Math.PI * (0.55 + r() * 0.75), d = 900 + r() * 600, w = 330 + r() * 260; out.push({p: [Math.cos(a) * d - 80, -10, -Math.sin(a) * d + 60], s: [w, 0.55 + r() * 0.35, w], ry: r() * 6, seed: 5 + Math.floor(r() * 5)});}
		out.push({p: [PONT.montagne[0], -10, PONT.montagne[2]], s: [330, 0.62, 330], ry: 0.4, seed: 3});
		return out;}, []);
	const mat = useMemo(() => new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.95, flatShading: true, fog: false, color: nuit ? "#5a6690" : "#ffffff"}), [nuit]);
	return (<>{L.map((m, i) => <mesh key={i} geometry={geoMontagne(m.seed)} material={mat} position={m.p} rotation={[0, m.ry, 0]} scale={[m.s[0], m.s[1] * 480, m.s[2]]} />)}</>);
};
/** Terrasse en bois de la maison de Léo (plans 18) : plancher, table de bois (dessus à y 2,6, ~4,2 × 2,4, centre `TABLE_LEO`), deux bancs, lampion chaud au-dessus. */
export const TABLE_LEO: V3 = [PONT.maisonLeo[0] - 4.5 - 3.2, 2.62, PONT.maisonLeo[2]];
const TerrasseLeo: React.FC<{M: Record<string, THREE.Material>; lampion: number}> = ({M, lampion}) => {
	const bois = M.boisClair, fonce = matUni("#6a4428", 0.9);
	return <group position={[PONT.maisonLeo[0] - 4.5, 0, PONT.maisonLeo[2]]}>
		<mesh material={bois} position={[-3.4, 0.1, 0]} receiveShadow castShadow><boxGeometry args={[7, 0.22, 13]} /></mesh>
		{Array.from({length: 12}, (_, i) => <mesh key={i} material={fonce} position={[-3.4, 0.222, -5.9 + i * 1.07]}><boxGeometry args={[7, 0.01, 0.05]} /></mesh>)}
		<group position={[-3.2, 0, 0]}>
			<mesh material={bois} position={[0, 2.5, 0]} castShadow receiveShadow><boxGeometry args={[2.5, 0.14, 4.4]} /></mesh>
			{Array.from({length: 4}, (_, i) => <mesh key={i} material={fonce} position={[-0.95 + i * 0.63, 2.575, 0]}><boxGeometry args={[0.02, 0.01, 4.4]} /></mesh>)}
			{[[-1.1, -2], [1.1, -2], [-1.1, 2], [1.1, 2]].map(([a, b], i) => <mesh key={i} material={fonce} position={[a, 1.2, b]} castShadow><boxGeometry args={[0.2, 2.4, 0.2]} /></mesh>)}
			<mesh material={fonce} position={[0, 0.95, 0]}><boxGeometry args={[2.2, 0.12, 0.12]} /></mesh>
		</group>
		{[-1, 1].map((s) => <group key={s} position={[-3.2 + s * 2.6, 0, 0]}><mesh material={bois} position={[0, 1.45, 0]} castShadow><boxGeometry args={[0.9, 0.12, 4]} /></mesh>{[-1.6, 1.6].map((z) => <mesh key={z} material={fonce} position={[0, 0.7, z]}><boxGeometry args={[0.8, 1.4, 0.14]} /></mesh>)}</group>)}
		<group position={[-3.2, 7.0, 0]}>
			<mesh material={matUni("#3a2a1a", 0.5, 0.5)} position={[0, 0.5, 0]}><cylinderGeometry args={[0.02, 0.02, 1.2, 4]} /></mesh>
			<mesh material={new THREE.MeshBasicMaterial({color: new THREE.Color("#ffc060").multiplyScalar(1.2 + lampion), toneMapped: false})}><sphereGeometry args={[0.2, 14, 10]} /></mesh>
			<pointLight color="#ffb050" intensity={34 * lampion} distance={14} decay={2} />
		</group>
	</group>;
};
/** Réverbère enneigé (chapeau de neige, glaçons) ; `on` 0…1 = allumé. */
const ReverbereNeige: React.FC<{p: V3; t: number; on: number}> = ({p, t, on}) => {
	const fer = matUni("#22222a", 0.5, 0.6);
	return (<group position={p}>
		<mesh geometry={cylindre(0.13, 0.16, 6.4, 8)} material={fer} position={[0, 3.2, 0]} castShadow />
		<mesh material={on > 0 ? matLumi("#ffc070", 2.2) : matUni("#e8e0c8", 0.2, 0, 0.1)} position={[0, 6.8, 0]}><sphereGeometry args={[0.5, 14, 10]} /></mesh>
		<mesh geometry={cylindre(0.15, 0.45, 0.3, 8)} material={fer} position={[0, 7.4, 0]} />
		<mesh material={matUni("#eef2f8", 0.9)} position={[0, 7.6, 0]} scale={[0.55, 0.25, 0.55]}><sphereGeometry args={[1, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
		{on > 0 && <Point p={[0, 6.8, 0]} c="#ffc070" i={26 * on * (1 + Math.sin(t * 5) * 0.02)} portee={15} />}
		{on > 0 && <Halo p={[0, 6.8, 0]} c="#ffc070" s={3.5} o={0.45} />}
	</group>);
};
/** Valise posée dans la neige (plan 15a), un peu enfoncée. */
const ValiseNeige: React.FC = () => {
	return <group><Valise p={[0, -0.12, 0]} ry={20} /><mesh material={matUni("#eef2f8", 0.9)} position={[0, -0.05, 0]} scale={[1.5, 0.3, 0.8]}><sphereGeometry args={[1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh></group>;
};

// ================================================================ lumière (préréglages)
type P = Partial<Eclairage4Props>;
const face = (c: string, i: number) => ({c, i, az: 0, el: 8});
/** Soleil d'été : haut, doré, venu de la rive été (+x) et de l'aval (+z) ; l'hiver garde son voile gris par la matière et le ciel. */
const SOLEIL: V3 = [60, 52, 34];
export const ECL_PONT = {
	/** rive hiver, jour couvert : lumière froide douce, neige qui garde du modelé (jamais au blanc pur) */
	hiver: {amb: "jour", ciel: "#c8d0da", brume: ["#cfd6e0", 120, 1500], hemi: ["#dfe6f4", "#a8b2c2", 1.35], soleil: {c: "#e8eeff", i: 1.5, dir: [40, 40, 30], ombre: 30},
		face: face("#e4e8ff", 3.4), ombreSoleil: true, etal: {expo: 1.0, sat: 0.1, pastel: 0.22, balance: "#eef2ff"}} as P,
	/** rive été, plein soleil doré */
	ete: {amb: "jour", ciel: "#9acff4", brume: ["#f0dcb8", 200, 1800], hemi: ["#a8c8ff", "#e0b878", 1.4], soleil: {c: "#ffd08a", i: 4.2, dir: SOLEIL, ombre: 30},
		face: face("#d4dcff", 4), ombreSoleil: true, etal: {expo: 1.15}} as P,
	/** plan aérien (carte postale) : un seul soleil, côté été ; zone d'ombre large */
	aerien: {amb: "jour", ciel: "#b8c8d8", brume: ["#b8c6da", 380, 1700], hemi: ["#c8d6f0", "#c8b088", 1.3], soleil: {c: "#ffd8a0", i: 3.6, dir: SOLEIL, ombre: 120},
		face: face("#e4e8ff", 2), etal: {expo: 0.98, sat: 0.2, pastel: 0.06}} as P,
	/** l'étroit (Lou et Léo face à face) : soleil côté Léo, voile froid côté Lou ; zone d'ombre serrée */
	etroit: {amb: "jour", ciel: "#b8c8d8", brume: ["#d8dee6", 150, 1600], hemi: ["#d8e2f4", "#c8b898", 1.4], soleil: {c: "#ffe0b0", i: 3.0, dir: SOLEIL, ombre: 30},
		face: face("#e4e8ff", 3.6), ombreSoleil: true, etal: {expo: 1.06, sat: 0.1, pastel: 0.16}} as P,
	/** crépuscule doré (plans 14-17) */
	crepuscule: {amb: "crepuscule", brume: ["#e8c8a8", 80, 600], soleil: {c: "#ffb070", i: 3.0, dir: [70, 14, 20], ombre: 40}, face: face("#e0d0ff", 3.6), ombreSoleil: true, etal: {expo: 1.1}} as P,
	/** nuit au pont (plan large) : lune côté été, lanternes ; tout baigne dans le bleu */
	nuitPont: {amb: "nuit", ciel: "#0a1230", brume: ["#141c3a", 60, 500], hemi: ["#7a8ae8", "#1a2050", 1.0], soleil: {c: "#b8c8ff", i: 2.6, dir: [50, 40, -60], ombre: 40},
		face: {c: "#a8b4ff", i: 1.2, az: 0, el: 8}, etal: {expo: 1.05}} as P,
	/** nuit, gros plans au milieu du pont : clé chaude de la lanterne, contre-jour bleu */
	nuitProche: {amb: "nuit", ciel: "#0a1230", brume: ["#141c3a", 40, 300], hemi: ["#7a8ae8", "#1a2050", 0.95], soleil: {c: "#b8c8ff", i: 2.2, dir: [50, 40, -60], ombre: 20},
		face: {c: "#ffd8b0", i: 1.6, az: 0, el: 8}, cleAuto: true, etal: {expo: 1.08}} as P,
};
/** Registre (à ajouter à `LIEUX` de Decors4). */
export const LIEUX_PONT = {
	pont: {O: PONT.O, Comp: LieuPont as React.FC<{t: number}>, ecl: ECL_PONT.ete},
};
