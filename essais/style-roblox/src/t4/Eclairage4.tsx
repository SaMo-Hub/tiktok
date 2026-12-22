// Lumière t4, deuxième version (15/12/2026) : ambiances calées image par image sur « The Black Orb »
// (extraits dans out/t4/ref/lumiere/), lumière de personnage réglable par plan et étalonnage de l'image.
// Trois couches, toutes dans <Eclairage> :
//  1. l'ambiance du lieu (fond, brume, ciel/sol, soleil à ombres portées) : elle éclaire le décor ;
//  2. la lumière des personnages (clé, contre-jour coloré, débouchage) : des projecteurs placés par rapport à la
//     caméra et au sujet, limités à quelques unités autour de lui (ils ne repeignent pas le décor) ;
//  3. l'étalonnage : occlusion, flou d'arrière-plan, halo sur ce qui dépasse le blanc, puis une passe maison
//     (exposition, ACES, courbe en S, noirs denses, teinte des ombres et des hautes lumières, saturation, vignette).
// Piège : dans un EffectComposer, le tone mapping du renderer est coupé (gl.toneMapping ignoré) : il est refait ici.
import React, {useMemo, useRef} from "react";
import {useFrame, useThree} from "@react-three/fiber";
import {Bloom, DepthOfField, EffectComposer, N8AO, SMAA} from "@react-three/postprocessing";
import {BlendFunction, DepthOfFieldEffect, Effect} from "postprocessing";
import * as THREE from "three";
import {degrade} from "./Tex4";
import type {V3} from "./Decor4";

const rad = THREE.MathUtils.degToRad;

// ---------------------------------------------------------------- réglages
/** Une source de personnage : `az` = direction d'où vient la lumière, en degrés autour du sujet (0 = depuis la caméra,
 * +90 = depuis la droite de l'image, 180 = de derrière le sujet) ; `el` = hauteur en degrés (négatif = par en dessous). */
export type Source = {c: string; i: number; az: number; el: number; /** largeur du faisceau (×rayon), 1 par défaut ; < 1 = seulement la tête */ r?: number};
export type Etal = {
	/** multiplie la lumière avant ACES */ expo: number;
	/** +0,3 = +30 % */ sat: number;
	/** pente de la courbe en S autour du gris moyen */ contraste: number;
	/** part des noirs écrasés (0,04 = les 4 % les plus sombres deviennent noirs) */ noirs: number;
	/** teinte ajoutée aux ombres et aux hautes lumières (couleurs #rrggbb, force) */ ombres: [string, number]; lumieres: [string, number];
	/** halo : force, seuil (luminance HDR), rayon 0…1 */ halo: number; seuil: number; rayon: number;
	vignette: number;
	/** occlusion ambiante (N8AO) */ ao: number;
	/** plafond des surfaces éclairées (0…1, épaule douce qui garde la teinte) : seules les sources émissives vont au blanc */ plafond: number;
	/** Lumière v5 : désaturation des hautes lumières (0…1) — la référence a des lumières crème, pas orange saturé */ pastel: number;
	/** Lumière v5 : balance des blancs (#rrggbb, luminance gardée) appliquée à la lumière avant exposition ; #ffffff = neutre */ balance: string;
	/** (20/12/2026, style Toro, additif) seuil 0…1 au-delà duquel un pixel presque blanc et peu saturé (blanc des yeux, chemise blanche)
	 *  est poussé au blanc pur malgré les épaules ; absent ou 0 = rendu inchangé. */ blanc?: number;
};
export type Reglage = {
	ciel: string | [number, string][];
	brume: [string, number, number];
	/** lumière du ciel et du sol (hémisphère) */ hemi: [string, string, number];
	/** soleil, lune ou grande source du lieu, à ombres portées : direction (vers la source) depuis la cible */ soleil: {c: string; i: number; dir: V3};
	/** lumière de personnage */ cle: Source; contre: Source; debouche: Source;
	etal: Etal;
	/** profondeur de champ par défaut des gros plans (bokeh) */ flou: number;
	/** false = clé fixe (az/el du réglage) au lieu de la source réelle la plus proche */ auto?: boolean;
	/** plafond de lumière sur le visage après exposition (défaut PLAFOND_VISAGE) ; plus bas = visage plus sombre et plus modelé */ plafondVisage?: number;
	/** Lumière v5 : densité de l'ombre propre de la clé (shadow.intensity, défaut 0,3) */ ombrePerso?: number;
	/** Lumière v5 : part de blanc dans la couleur de la clé auto (défaut 0,5 : la bougie ne teinte plus tout le visage en orange) */ cleBlanc?: number;
	/** Lumière v6 (contre-jour lisible) : débouchage frontal coloré qui suit la caméra (az ≈ 0) ; absent = aucun (épisodes d'avant) */ face?: Source;
	/** Lumière v6 : le soleil ne compte dans l'éclairement déjà reçu que s'il atteint vraiment le sujet (rayon vers le soleil) */ ombreSoleil?: boolean;
};
export type Ambiance = "bougies" | "salle" | "jour" | "nuit" | "pouvoir" | "crepuscule" | "vide";

const E = (o: Partial<Etal>): Etal => ({expo: 1, sat: 0.2, contraste: 0.05, noirs: 0.005, ombres: ["#000000", 0], lumieres: ["#000000", 0], halo: 1, seuil: 1, rayon: 0.75, vignette: 0.3, ao: 0.6, plafond: 0.93, pastel: 0.15, balance: "#ffffff", ...o});

/** Ambiances relevées sur la référence (voir CLAUDE.md, « Lumière t4 »). */
export const AMBIANCES: Record<Ambiance, Reglage> = {
	// Chaumière, bougie ou torche : visage orange brûlé côté flamme, tout le reste plonge dans le brun-noir,
	// fenêtre bleu nuit derrière ; cheveux bordés d'orange par les flammes de derrière.
	bougies: {
		ciel: "#07060c", brume: ["#120806", 30, 90], hemi: ["#ffb868", "#3a1a06", 0.45],
		soleil: {c: "#ff9a40", i: 0.35, dir: [-6, 10, 8]},
		cle: {c: "#ffac3c", i: 8, az: -62, el: 8, r: 0.55}, contre: {c: "#ffc070", i: 5.0, az: 140, el: 45, r: 0.7}, debouche: {c: "#6a6aff", i: 0.35, az: 75, el: 10},
		etal: E({expo: 1.75, sat: 0.18, contraste: 0.16, noirs: 0.02, ombres: ["#3a2600", 0.05], lumieres: ["#ffd040", 0.1], halo: 1.2, seuil: 1.15, rayon: 0.8, vignette: 0.45, ao: 0.9, pastel: 0.08}),
		flou: 5, plafondVisage: 3.0, ombrePerso: 0.45, cleBlanc: 0.3,
	},
	// Grande salle de jour : lumière chaude et douce, peau pêche claire, pierre brune, vitraux en taches floues.
	salle: {
		ciel: "#1a1220", brume: ["#2a1a18", 60, 170], hemi: ["#e0c8b8", "#5a3424", 0.85],
		soleil: {c: "#ffd6a8", i: 1.5, dir: [-12, 24, 22]},
		cle: {c: "#fff0e0", i: 2.3, az: -38, el: 28}, contre: {c: "#ffcf90", i: 2.2, az: 155, el: 35}, debouche: {c: "#b4b0ff", i: 1.4, az: 55, el: 5},
		etal: E({expo: 1.2, sat: 0.42, ombres: ["#3a2a6a", 0.025], lumieres: ["#fff0d8", 0.03], halo: 0.9, seuil: 1.15, vignette: 0.3, balance: "#ccd8ff"}),
		flou: 6, cleBlanc: 0.8,
	},
	// Extérieur de jour : soleil doré haut, ciel bleu franc, ombres nettes et chaudes, couleurs moins poussées.
	jour: {
		ciel: [[0, "#2f74e0"], [0.55, "#7cbcff"], [1, "#eaf4ff"]], brume: ["#c8dcf0", 110, 420], hemi: ["#bcd6ff", "#caa070", 1.45],
		soleil: {c: "#ffe2b0", i: 3.0, dir: [-30, 24, 12]},
		cle: {c: "#fff2dc", i: 0.9, az: -40, el: 30}, contre: {c: "#fff0c8", i: 1.9, az: 165, el: 32}, debouche: {c: "#a8c4ff", i: 1.2, az: 60, el: 0},
		etal: E({expo: 1.32, sat: 0.24, ombres: ["#3a4a9a", 0.04], lumieres: ["#ffe0b0", 0.04], halo: 0.85, seuil: 1.15, vignette: 0.25, pastel: 0.1}),
		flou: 5,
	},
	// Nuit : tout baigne dans un bleu saturé, la peau devient lavande, liseré bleu clair sur les épaules et les cheveux.
	nuit: {
		ciel: [[0, "#081664"], [0.5, "#1a3ab8"], [1, "#3a5ae8"]], brume: ["#14249a", 60, 240], hemi: ["#6a76d0", "#1a2260", 0.75],
		soleil: {c: "#a8b4ff", i: 1.5, dir: [-16, 30, 14]},
		cle: {c: "#dcd0ff", i: 3.2, az: -22, el: 35, r: 0.6}, contre: {c: "#8ab0ff", i: 2.8, az: 150, el: 30}, debouche: {c: "#7a84ff", i: 0.8, az: 70, el: 0},
		etal: E({expo: 0.95, sat: 0.3, contraste: 0.06, noirs: 0.01, ombres: ["#1a2280", 0.06], lumieres: ["#e0d8ff", 0.03], halo: 1.0, seuil: 1.15, vignette: 0.36}),
		flou: 4,
	},
	// Pouvoir dans la nuit : la source est l'effet lui-même (prop `source`), l'ambiance bleue est plus basse.
	pouvoir: {
		ciel: [[0, "#081664"], [0.5, "#1a3ab8"], [1, "#3a5ae8"]], brume: ["#14249a", 60, 240], hemi: ["#6a76d0", "#1a2260", 0.6],
		soleil: {c: "#98a4ff", i: 1.2, dir: [-16, 30, 14]},
		cle: {c: "#c8c0ff", i: 1.6, az: -30, el: 18, r: 0.6}, contre: {c: "#8aa8ff", i: 2.2, az: 150, el: 30}, debouche: {c: "#7a84ff", i: 0.6, az: 70, el: 0},
		etal: E({expo: 1.12, sat: 0.24, contraste: 0.06, noirs: 0.01, ombres: ["#1a2280", 0.06], lumieres: ["#fff0c0", 0.03], halo: 1.4, seuil: 1.15, rayon: 0.85, vignette: 0.4}),
		flou: 4,
	},
	// Heure dorée (16/12/2026, remplace le crépuscule rose rejeté par Sacha) : soleil bas orangé, ciel bleu qui pâlit en pêche,
	// ombres longues bleutées, peau dorée côté soleil, liseré pêche en contre-jour.
	crepuscule: {
		ciel: [[0, "#2a5ac8"], [0.55, "#7aa4e8"], [0.85, "#f0c8a0"], [1, "#ffb878"]], brume: ["#e8c8a8", 80, 420], hemi: ["#8aa8f0", "#8a5a38", 0.5],
		soleil: {c: "#ffb060", i: 4.2, dir: [-24, 9, 14]},
		cle: {c: "#ffd8a8", i: 2.0, az: -50, el: 15, r: 0.8}, contre: {c: "#ffc890", i: 2.4, az: 150, el: 20}, debouche: {c: "#9aa8ff", i: 1.1, az: 60, el: 0},
		etal: E({expo: 1.12, sat: 0.28, ombres: ["#3a3a8a", 0.05], lumieres: ["#ffd0a0", 0.04], halo: 0.8, seuil: 1.2, rayon: 0.8, vignette: 0.28}),
		flou: 6,
	},
	// Le vide : noir dense, une lumière rose-violette par en dessous, contre-jour violet, anneaux au sol.
	vide: {
		ciel: "#020106", brume: ["#020106", 30, 110], hemi: ["#3a2a6a", "#05020c", 0.25],
		soleil: {c: "#b89aff", i: 0.4, dir: [8, 22, 16]},
		cle: {c: "#ff90e8", i: 4.2, az: -40, el: -18}, contre: {c: "#b08aff", i: 4.5, az: 160, el: 25}, debouche: {c: "#5a4aff", i: 0.12, az: 70, el: 0},
		etal: E({expo: 1.25, sat: 0.4, contraste: 0.24, noirs: 0.06, ombres: ["#1a0640", 0.05], lumieres: ["#ffc0f0", 0.03], halo: 1.2, seuil: 1.1, vignette: 0.6, ao: 0.8, pastel: 0}),
		flou: 3, auto: false, ombrePerso: 0.5,
	},
};

// ---------------------------------------------------------------- étalonnage (passe maison)
const FRAG = /* glsl */ `
uniform float expo, sat, contraste, noirs, vign, plafond, pastel, blanc;
uniform vec3 tOmbres, tLumieres, bal;
vec3 rrt(vec3 v) {vec3 a = v * (v + 0.0245786) - 0.000090537; vec3 b = v * (0.983729 * v + 0.4329510) + 0.238081; return a / b;}
vec3 aces(vec3 c) {
	const mat3 I = mat3(vec3(0.59719, 0.07600, 0.02840), vec3(0.35458, 0.90834, 0.13383), vec3(0.04823, 0.01566, 0.83777));
	const mat3 O = mat3(vec3(1.60475, -0.10208, -0.00327), vec3(-0.53108, 1.10813, -0.07276), vec3(-0.07367, -0.00605, 1.07602));
	c /= 0.6; c = I * c; c = rrt(c); c = O * c; return clamp(c, 0.0, 1.0);
}
// ACES pur blanchit les hautes lumières (blond -> blanc, peau -> blanc) : on compresse la composante la plus forte avec
// la même courbe et on garde les rapports entre canaux (teinte et saturation conservées), mélangé à 25 % d'ACES.
vec3 tonemap(vec3 v) {
	float m = max(max(v.r, v.g), v.b);
	vec3 a = aces(v);
	if (m < 1e-5) return a;
	float g = aces(vec3(m)).g;
	vec3 h = v * (g / m);
	return clamp(mix(h, a, 0.25), 0.0, 1.0);
}
// Épaule douce (v7, 16/12/2026, « ça brûle les visages ») : la composante la plus forte est ramenée sous lim au-delà du genou k,
// les rapports entre canaux sont gardés (la peau reste pêche au lieu de virer au crème puis au blanc).
vec3 epaule(vec3 g, float k, float lim) {
	g = max(g, 0.0);
	float m = max(max(g.r, g.g), g.b);
	if (m <= k) return g;
	float w = lim - k;
	return g * ((k + w * (1.0 - exp(-(m - k) / w))) / m);
}
void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
	vec3 hdr = max(inputColor.rgb, 0.0);
	vec3 c = tonemap(hdr * bal * expo);
	vec3 g = pow(c, vec3(1.0 / 2.2));
	float l = dot(g, vec3(0.2126, 0.7152, 0.0722));
	g += tOmbres * (1.0 - smoothstep(0.0, 0.5, l)) + tLumieres * smoothstep(0.5, 1.0, l);
	g = epaule(g, 0.8, 1.0);
	vec3 s = g * g * (3.0 - 2.0 * g);
	g = mix(g, s, contraste);
	g = max(g - noirs, 0.0) / (1.0 - noirs);
	l = dot(g, vec3(0.2126, 0.7152, 0.0722));
	// v5 : saturation pleine dans les ombres et les tons moyens, hautes lumières pastel (crème, pas orange brûlant)
	g = mix(vec3(l), g, (1.0 + sat) * (1.0 - pastel * smoothstep(0.45, 0.9, l)));
	// seules les sources émissives (rayonnement propre >= ~2 : flammes, vitraux, orbe, effets, halo) peuvent aller au blanc ;
	// une surface éclairée (peau, cheveux clairs, mur, blanc des yeux) plafonne à plafond
	// (une peau sous la clé plafonnée reste vers 1,1 après exposition ; une matière lumi() est à 2,2 et plus, halo compris)
	float src = smoothstep(1.4, 2.1, max(max(hdr.r, hdr.g), hdr.b) * expo);
	g = epaule(g, mix(min(0.8, plafond - 0.12), 0.9, src), mix(plafond, 1.08, src));
	if (blanc > 0.0) {
		float mx = max(max(g.r, g.g), g.b), mn = min(min(g.r, g.g), g.b);
		float w = smoothstep(blanc, blanc + 0.05, mx) * (1.0 - smoothstep(0.06, 0.14, (mx - mn) / max(mx, 1e-3)));
		g = mix(g, vec3(1.0), w * 0.9);
	}
	vec2 d = (uv - 0.5) * vec2(0.85, 1.0);
	g *= mix(1.0, smoothstep(0.95, 0.2, length(d)), vign);
	outputColor = vec4(pow(clamp(g, 0.0, 1.0), vec3(2.2)), inputColor.a);
}`;
class EtalonnageEffet extends Effect {
	constructor() {
		super("Etalonnage4", FRAG, {blendFunction: BlendFunction.SRC, uniforms: new Map<string, THREE.Uniform>([
			["expo", new THREE.Uniform(1)], ["sat", new THREE.Uniform(0)], ["contraste", new THREE.Uniform(0)], ["noirs", new THREE.Uniform(0)],
			["vign", new THREE.Uniform(0)], ["plafond", new THREE.Uniform(0.93)], ["pastel", new THREE.Uniform(0)], ["blanc", new THREE.Uniform(0)], ["bal", new THREE.Uniform(new THREE.Vector3(1, 1, 1))], ["tOmbres", new THREE.Uniform(new THREE.Vector3())], ["tLumieres", new THREE.Uniform(new THREE.Vector3())],
		])});
	}
	regler(e: Etal) {
		const u = this.uniforms, teinte = ([c, f]: [string, number]) => {const k = new THREE.Color(c); return new THREE.Vector3(k.r, k.g, k.b).multiplyScalar(f / Math.max(0.001, Math.max(k.r, k.g, k.b)));};
		u.get("expo")!.value = e.expo; u.get("sat")!.value = e.sat; u.get("contraste")!.value = e.contraste * 2.2; u.get("noirs")!.value = e.noirs;
		u.get("vign")!.value = e.vignette; u.get("plafond")!.value = e.plafond; u.get("pastel")!.value = e.pastel; u.get("blanc")!.value = e.blanc ?? 0;
		{const b = new THREE.Color(e.balance), y = 0.2126 * b.r + 0.7152 * b.g + 0.0722 * b.b; u.get("bal")!.value = new THREE.Vector3(b.r / y, b.g / y, b.b / y);} u.get("tOmbres")!.value = teinte(e.ombres); u.get("tLumieres")!.value = teinte(e.lumieres);
	}
}

// ---------------------------------------------------------------- lumière de personnage
/** Position d'une source autour du sujet, relative à l'axe caméra → sujet. */
const placer = (cam: THREE.Vector3, sujet: THREE.Vector3, s: Source, d: number) => {
	const versCam = cam.clone().sub(sujet); versCam.y = 0;
	if (versCam.lengthSq() < 1e-6) versCam.set(0, 0, 1);
	versCam.normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), rad(s.az));
	const dir = versCam.multiplyScalar(Math.cos(rad(s.el))).add(new THREE.Vector3(0, Math.sin(rad(s.el)), 0));
	return sujet.clone().addScaledVector(dir, d);
};
type Rig = {cle: THREE.SpotLight; contre: THREE.SpotLight; debouche: THREE.SpotLight; face: THREE.SpotLight};
const D_SRC = 9;
const _v = new THREE.Vector3(), _w = new THREE.Vector3(), BLANC = new THREE.Color("#ffffff");
/** Source du décor qui éclaire le plus le point `p` (lumières ponctuelles, projecteurs, soleil/lune) : direction (de p vers elle),
 * couleur, part reçue. Les lumières de personnage (userData.rig) sont ignorées. */
export const sourceDominante = (scene: THREE.Object3D, p: THREE.Vector3) => {
	let best: {dir: THREE.Vector3; c: THREE.Color; e: number} | null = null;
	scene.traverse((o) => {
		const L = o as THREE.Light;
		if (!(L as any).isLight || L.userData.rig || !L.visible || L.intensity <= 0) return;
		let e = 0; const dir = new THREE.Vector3();
		if ((L as any).isDirectionalLight) {
			const D = L as THREE.DirectionalLight; D.getWorldPosition(_v); D.target.getWorldPosition(_w); dir.copy(_v).sub(_w).normalize(); e = D.intensity * 0.8;
		} else if ((L as any).isPointLight || (L as any).isSpotLight) {
			const P = L as THREE.PointLight; P.getWorldPosition(_v); dir.copy(_v).sub(p); const d = Math.max(0.6, dir.length()); dir.normalize();
			if (P.distance > 0 && d >= P.distance) return;
			const fen = P.distance > 0 ? Math.pow(Math.max(0, 1 - Math.pow(d / P.distance, 4)), 2) : 1;
			e = (P.intensity / Math.pow(d, P.decay)) * fen;
			if ((L as any).isSpotLight) {const S = L as THREE.SpotLight; S.target.getWorldPosition(_w); const ax = _w.sub(_v).normalize(); if (ax.dot(dir.clone().negate()) < Math.cos(S.angle)) return;}
		} else return;
		if (!best || e > best.e) best = {dir, c: L.color.clone(), e};
	});
	return best as {dir: THREE.Vector3; c: THREE.Color; e: number} | null;
};
/** Éclairement déjà reçu par la face visible du point `p` (vu depuis `cam`) : somme des lumières du décor (ponctuelles, projecteurs,
 * soleil/lune, hémisphère), chacune pondérée par son orientation vers la caméra (une lumière de derrière ne compte pas). Même unité
 * que l'intensité des projecteurs de personnage (sans décroissance). */
const _ray = new THREE.Raycaster();
/** Lumière v6 : vrai si un objet qui projette une ombre se trouve entre `p` et le soleil (direction `dir`, unitaire) dans `portee`
 * unités. Le rayon part à 1,4 du sujet (hors de sa propre tête) ; effets (ShaderMaterial), objets transparents ou cachés ignorés. */
export const aLOmbre = (scene: THREE.Object3D, p: THREE.Vector3, dir: THREE.Vector3, portee = 50) => {
	_ray.set(p.clone().addScaledVector(dir, 1.4), dir); _ray.near = 0; _ray.far = portee;
	const hits: THREE.Intersection[] = [];
	// parcours maison : sous-arbres cachés sautés, seuls les maillages qui projettent une ombre (pas de sprites : ils exigent une caméra)
	const voir = (o: THREE.Object3D) => {
		if (!o.visible || o.userData.rig) return;
		const m = o as THREE.Mesh;
		if ((m as any).isMesh && !(m as any).isSprite && m.castShadow) {
			const mat = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.Material;
			if (mat && !(mat as any).isShaderMaterial && !mat.transparent) {const n = hits.length; m.raycast(_ray, hits); if (hits.length > n) return;}
		}
		for (const c of o.children) {voir(c); if (hits.length) return;}
	};
	voir(scene);
	return hits.length > 0;
};
/** `face` (Lumière v6) : ne compte que ce qui frappe l'avant du visage (poids max(0, cos) au lieu de 0,3 + 0,7 cos) : une lanterne
 * ou un soleil de côté, qui n'éclaire qu'une joue, ne compte pas pour le débouchage frontal. */
export const eclairementVisage = (scene: THREE.Object3D, p: THREE.Vector3, cam: THREE.Vector3, ombreSoleil = false, face = false) => {
	const vc = cam.clone().sub(p).normalize(); let e = 0;
	scene.traverse((o) => {
		const L = o as THREE.Light;
		if (!(L as any).isLight || L.userData.rig || !L.visible || L.intensity <= 0) return;
		const dir = new THREE.Vector3(); let E = 0;
		if ((L as any).isHemisphereLight) {e += L.intensity * 0.8 * Math.max(L.color.r, L.color.g, L.color.b); return;}
		if ((L as any).isDirectionalLight) {const D = L as THREE.DirectionalLight; D.getWorldPosition(_v); D.target.getWorldPosition(_w); dir.copy(_v).sub(_w).normalize(); E = D.intensity; if (ombreSoleil && D.castShadow && aLOmbre(scene, p, dir)) return;}
		else if ((L as any).isPointLight || (L as any).isSpotLight) {
			const P = L as THREE.PointLight; P.getWorldPosition(_v); dir.copy(_v).sub(p); const d = Math.max(0.6, dir.length()); dir.normalize();
			if (P.distance > 0 && d >= P.distance) return;
			const fen = P.distance > 0 ? Math.pow(Math.max(0, 1 - Math.pow(d / P.distance, 4)), 2) : 1;
			E = (P.intensity / Math.pow(d, P.decay)) * fen;
			if ((L as any).isSpotLight) {const S = L as THREE.SpotLight; S.target.getWorldPosition(_w); const ax = _w.sub(_v).normalize(); if (ax.dot(dir.clone().negate()) < Math.cos(S.angle)) return;}
		} else return;
		e += E * Math.max(L.color.r, L.color.g, L.color.b) * (face ? Math.max(0, dir.dot(vc)) ** 2 : Math.max(0, 0.3 + 0.7 * dir.dot(vc)));
	});
	return e;
};
/** Plafond de lumière sur un visage, après exposition (v7, 16/12/2026) : peau d'albédo ~0,87 → valeur HDR ≈ 0,87 × E / π ; au-delà
 * de ~4,2 la peau passe au crème puis au blanc. La clé comble seulement ce qui manque (au moins 12 % de sa force, pour garder
 * le modelé) ; le contre-jour est plafonné à 4. */
export const PLAFOND_VISAGE = 3.6, PLAFOND_CONTRE = 3.0;
/** Trois projecteurs sur un sujet ; `rayon` = taille de la zone éclairée (2,5 buste, 4 en pied).
 * `auto` : la clé prend la direction et la couleur de la source réelle la plus forte au niveau du sujet (bougie, torche, vitrail, lune,
 * soleil), ramenée dans ±20-50° autour de l'axe caméra (le visage reste lisible, un côté dans l'ombre). */
const LumierePerso: React.FC<{sujet: THREE.Vector3; r: Pick<Reglage, "cle" | "contre" | "debouche"> & {face?: Source}; force: number; rayon: number; auto: boolean; expo: number; plafond: number; ombre: number; blanc: number; ombreSoleil?: boolean}> = ({sujet, r, force, rayon, auto, expo, plafond, ombre, blanc, ombreSoleil}) => {
	const {camera, scene} = useThree();
	const rig = useMemo<Rig>(() => {const R = {cle: new THREE.SpotLight(), contre: new THREE.SpotLight(), debouche: new THREE.SpotLight(), face: new THREE.SpotLight()}; for (const L of Object.values(R)) L.userData.rig = true; return R;}, []);
	const poser = () => {
		const src = auto ? sourceDominante(scene, sujet) : null;
		const recu = eclairementVisage(scene, sujet, camera.position, ombreSoleil);
		// Lumière v6 : débouchage frontal (suit la caméra), servi avant la clé : entier si l'avant du visage est sous le plafond,
		// réduit à 80 % quand une source le frappe déjà de face (il sert surtout au côté ombre, que rien d'autre n'éclaire)
		const manque = r.face ? Math.max(0, plafond / expo - eclairementVisage(scene, sujet, camera.position, ombreSoleil, true)) : 0;
		const fi = r.face ? Math.min(r.face.i, Math.max(0.8 * r.face.i, manque)) : 0;
		for (const k of ["face", "cle", "contre", "debouche"] as const) {
			const L = rig[k];
			// toujours présente (intensité 0 si absente) : le nombre de lumières ne change pas d'un plan à l'autre (pas de recompilation)
			if (k === "face" && !r.face) {L.intensity = 0; continue;}
			let s = r[k] as Source;
			if (k === "cle" && src) {
				const vc = camera.position.clone().sub(sujet); vc.y = 0; vc.normalize();
				const h = src.dir.clone(); h.y = 0; h.normalize();
				let az = THREE.MathUtils.radToDeg(Math.atan2(vc.clone().cross(h).y, vc.dot(h)));
				az = Math.sign(az || 1) * Math.min(50, Math.max(20, Math.abs(az)));
				const el = THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(Math.asin(THREE.MathUtils.clamp(src.dir.y, -1, 1))), -20, 35);
				s = {...s, az, el};
				L.color.copy(src.c).lerp(BLANC, blanc);
			} else L.color.set(s.c);
			L.intensity = k === "face" ? fi : s.i * force; L.decay = 0;
			if (k === "cle") L.intensity = THREE.MathUtils.clamp(plafond / expo - recu - fi, 0.12 * L.intensity, L.intensity);
			else if (k === "contre") L.intensity = Math.min(L.intensity, PLAFOND_CONTRE / expo);
			// portée juste au-delà du sujet : le sol sous lui n'est pas repeint (plus de tache en plongée)
			L.distance = D_SRC + Math.min(rayon * 0.6, 2.0);
			L.angle = Math.atan((rayon * 1.15 * (s.r ?? 1)) / D_SRC); L.penumbra = 0.6;
			L.position.copy(placer(camera.position, sujet, s, D_SRC)); L.target.position.copy(sujet); L.target.updateMatrixWorld();
		}
	};
	// la clé projette l'ombre du personnage sur lui-même (bras, col, frange) et sur ce qui l'entoure
	if (!rig.cle.castShadow) {const S = rig.cle.shadow; rig.cle.castShadow = true; S.mapSize.set(1024, 1024); S.bias = -0.0006; S.normalBias = 0.02; S.radius = 3;}
	rig.cle.shadow.intensity = ombre;
	poser(); useFrame(poser);
	return <>{(["cle", "contre", "debouche", "face"] as const).map((k) => <React.Fragment key={k}><primitive object={rig[k]} /><primitive object={rig[k].target} /></React.Fragment>)}</>;
};

// ---------------------------------------------------------------- l'ensemble
export type Eclairage4Props = {
	amb: Ambiance;
	/** centre de la zone filmée (le soleil d'ombre portée la suit) */ cible?: V3;
	/** points à éclairer (centre du buste ou de la tête de chaque personnage principal) ; vide = pas de lumière de personnage */
	sujets?: THREE.Vector3[];
	/** zone éclairée autour de chaque sujet : 2,5 en buste, 4 en pied */ rayon?: number;
	/** point net de la profondeur de champ (souvent le premier sujet) et force du flou ; flou 0 = net partout */
	net?: THREE.Vector3; flou?: number;
	/** retouches du plan */ cle?: Partial<Source>; contre?: Partial<Source>; debouche?: Partial<Source>; etal?: Partial<Etal>;
	/** multiplie l'ambiance du lieu (pas les personnages) */ force?: number;
	/** multiplie la lumière des personnages */ forcePerso?: number;
	/** source d'un effet (pouvoir, orbe, flamme) : lumière ponctuelle qui éclaire aussi le décor proche */
	source?: {p: V3; c: string; i: number; portee?: number};
	/** sans ciel ni brume (le décor les fournit) */ sansCiel?: boolean;
	/** clé prise sur la source réelle la plus proche (défaut : celui de l'ambiance, vrai sauf `vide`) */ cleAuto?: boolean;
	/** Lumière v6 : débouchage frontal coloré (az ≈ 0, suit la caméra) ; i 0 ou absent = aucun */ face?: Partial<Source>;
	/** Lumière v6 : plafond du visage pour ce plan */ plafondVisage?: number;
	/** Lumière v6 : peau foncée = multiplie le plafond du visage et le débouchage frontal (2,2 : une peau d'albédo ~0,35 se lit comme
	 * une peau claire ; sans ça elle reste noire à contre-jour). 1 par défaut. */ peau?: number;
	/** Lumière v6 : soleil ignoré dans l'éclairement reçu quand le sujet est à l'ombre (rue entre les maisons) */ ombreSoleil?: boolean;
	/** a27 v3 : ombres du soleil sans scintillement (le centre de la carte d'ombre est calé sur la grille de ses texels) ; absent = rendu d'origine. */ ombreFixe?: boolean;
	/** Retouches de l'ambiance par le lieu (Decors4 : `ECL_*`) : ciel, brume, hémisphère, soleil/lune.
	 * `soleil.ombre` = demi-largeur de la zone d'ombres portées (30 par défaut ; 60 pour l'arène) ; `soleil.i` 0 = pas de soleil. */
	ciel?: Reglage["ciel"]; brume?: Reglage["brume"]; hemi?: Reglage["hemi"]; soleil?: Partial<Reglage["soleil"]> & {ombre?: number};
	/** (18/12/2026, « La boule à neige ») profondeur de la zone nette en unités du monde (absent = 3,2, ou 2 si flou ≥ 5, comme avant) :
	 *  ~150 pour une boule de 110 de rayon filmée de dehors (la boule nette, le salon flou). */
	plageNette?: number;
	/** (21/12/2026, Anime Cube seulement) flou du décor DERRIÈRE le sujet, force du bokeh (3 à 6 ; 0 = effet monté mais rien de flou).
	 *  Tout ce qui est plus près que le sujet le plus lointain (`net` et `sujets`) + `margeFond` reste net : pas de flou proche.
	 *  Absent = rendu identique à avant (aucun effet monté). Garder la prop définie sur tous les plans d'un épisode qui s'en sert. */
	flouFond?: number;
	/** marge nette derrière le sujet le plus lointain, en unités (défaut 1,8) */ margeFond?: number;
};
// Flou du fond (21/12/2026) : le cercle de confusion de postprocessing vaut smoothstep(0, focusRange, |d − focusDistance|) (d = distance
// euclidienne à la caméra), canal rouge = devant le point net (flou proche), vert = derrière. On remet le rouge à 0 (rien de ce qui est
// devant ne floute), on pose le point net au sujet le plus lointain + marge, et la rampe et la force suivent la distance du sujet
// (plan large : presque rien ne change).
const COC_AVANT = "gl_FragColor.rg=magnitude*vec2(step(signedDistance,0.0),step(0.0,signedDistance));";
const COC_FOND = "gl_FragColor.rg=vec2(0.0,magnitude*step(0.0,signedDistance));";
// rayon du bokeh en pixels = PX_FOND × flouFond × min(1, 14 / distance du sujet)² (5 → 20 px en gros plan à ≤ 14 unités, ~9 à 20, ~2 à 40)
const MARGE_FOND = 1.8, D_REF_FOND = 14, PX_FOND = 4;
export const Eclairage4: React.FC<Eclairage4Props> = (p) => {
	const A = AMBIANCES[p.amb], force = p.force ?? 1, cible = p.cible ?? [0, 0, 0];
	const R: Reglage = {...A, ciel: p.ciel ?? A.ciel, brume: p.brume ?? A.brume, hemi: p.hemi ?? A.hemi, soleil: {...A.soleil, ...p.soleil}};
	const zone = p.soleil?.ombre ?? 30;
	const {scene, camera} = useThree();
	// (18/12/2026) la profondeur de champ garde le near/far de la caméra au moment de sa création : on les recopie à chaque image
	// (une caméra dont near/far ne changent jamais rend exactement comme avant ; « La boule à neige » les change d'un plan à l'autre)
	const dof = useRef<DepthOfFieldEffect>(null);
	useFrame(() => {
		(dof.current?.cocMaterial as unknown as {copyCameraSettings?: (c: THREE.Camera) => void} | undefined)?.copyCameraSettings?.(camera);
		const e = dof.current;
		if (!e || p.flouFond === undefined) return;
		const m = e.cocMaterial as unknown as THREE.ShaderMaterial & {focusDistance: number; focusRange: number};
		if (!m.userData.fond) {
			if (!m.fragmentShader.includes(COC_AVANT)) throw new Error("Eclairage4 flouFond : shader du cercle de confusion inconnu (postprocessing a changé)");
			m.fragmentShader = m.fragmentShader.replace(COC_AVANT, COC_FOND); m.needsUpdate = true; m.userData.fond = true;
		}
		const pts = [...(p.net ? [p.net] : []), ...(p.sujets ?? [])];
		if (!pts.length) pts.push(new THREE.Vector3(...(p.cible ?? [0, 0, 0])));
		let d = 0; for (const s of pts) d = Math.max(d, camera.position.distanceTo(s));
		m.focusDistance = d + (p.margeFond ?? MARGE_FOND);
		m.focusRange = Math.max(2, 0.5 * d);
		e.bokehScale = PX_FOND * Math.max(0, p.flouFond) * Math.min(1, D_REF_FOND / Math.max(d, 1)) ** 2;
	});
	if (!p.sansCiel) {
		scene.fog = new THREE.Fog(...R.brume);
		scene.background = typeof R.ciel === "string" ? new THREE.Color(R.ciel) : degrade("ecl-" + (p.ciel ? JSON.stringify(p.ciel) : p.amb), R.ciel);
	}
	const soleil = useMemo(() => {
		const d = new THREE.DirectionalLight(); d.castShadow = true; d.shadow.mapSize.set(4096, 4096);
		const c = d.shadow.camera; c.left = -30; c.right = 30; c.top = 30; c.bottom = -30; c.near = 1; c.far = 160; d.shadow.bias = -0.0004; d.shadow.normalBias = 0.05;
		return d;
	}, []);
	{const c = soleil.shadow.camera; if (c.right !== zone) {c.left = -zone; c.right = zone; c.top = zone; c.bottom = -zone; c.far = Math.max(160, zone * 5); c.updateProjectionMatrix();}}
	soleil.color.set(R.soleil.c); soleil.intensity = R.soleil.i * force; soleil.castShadow = R.soleil.i > 0;
	let cibleS: [number, number, number] = [cible[0], cible[1], cible[2]];
	if (p.ombreFixe) {
		const dv = new THREE.Vector3(...R.soleil.dir).normalize(), dr = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), dv).normalize(), du = new THREE.Vector3().crossVectors(dv, dr), px = (zone * 2) / 4096;
		const q = new THREE.Vector3(...cible), a = Math.round(q.dot(dr) / px) * px - q.dot(dr), b = Math.round(q.dot(du) / px) * px - q.dot(du);
		q.addScaledVector(dr, a).addScaledVector(du, b); cibleS = [q.x, q.y, q.z];
	}
	{const k = Math.max(1, (zone * 2.2) / Math.hypot(...R.soleil.dir)); soleil.position.set(cibleS[0] + R.soleil.dir[0] * k, cibleS[1] + R.soleil.dir[1] * k, cibleS[2] + R.soleil.dir[2] * k);}
	soleil.target.position.set(...cibleS); soleil.target.updateMatrixWorld();
	const peau = p.peau ?? 1;
	const faceR0 = p.face || R.face ? {c: "#c8c8ff", i: 0, az: 0, el: 8, ...R.face, ...p.face} as Source : undefined;
	const faceR = faceR0 ? {...faceR0, i: faceR0.i * peau} : undefined;
	const perso = {cle: {...R.cle, ...p.cle}, contre: {...R.contre, ...p.contre}, debouche: {...R.debouche, ...p.debouche}, face: faceR && faceR.i > 0 ? faceR : undefined};
	const etal = {...R.etal, ...p.etal};
	const effet = useMemo(() => new EtalonnageEffet(), []);
	effet.regler(etal);
	// Règle de Sacha (20/12/2026) : AUCUN flou dans aucune vidéo. La prop `flou` (et le `flou` des ambiances) est ignorée et l'effet
	// de profondeur de champ n'est plus monté. Ne pas le remettre.
	const flou = 0, net = p.net ?? p.sujets?.[0] ?? new THREE.Vector3(...cible);
	return (
		<>
			<hemisphereLight args={[R.hemi[0], R.hemi[1], R.hemi[2] * force]} />
			<primitive object={soleil} /><primitive object={soleil.target} />
			{(p.sujets ?? []).map((s, i) => <LumierePerso key={i} sujet={s} r={perso} force={p.forcePerso ?? 1} rayon={p.rayon ?? 2.6} auto={p.cleAuto ?? R.auto ?? true} expo={etal.expo} plafond={(p.plafondVisage ?? R.plafondVisage ?? PLAFOND_VISAGE) * peau} ombre={R.ombrePerso ?? 0.3} blanc={R.cleBlanc ?? 0.5} ombreSoleil={p.ombreSoleil ?? R.ombreSoleil} />)}
			{p.source && <pointLight position={p.source.p} color={p.source.c} intensity={p.source.i} distance={p.source.portee ?? 14} decay={1.6} />}
			<EffectComposer multisampling={0}>
				<N8AO aoRadius={1.6} intensity={etal.ao} distanceFalloff={1} quality="high" />
				{/* worldFocusRange reste constant : le changer recrée l'effet, qui sort alors à basse résolution (image entière floue) ;
				    la plage nette se règle par focusRange (même unité, réglable à chaud) */}
				{flou > 0 && <DepthOfField ref={dof} target={net} worldFocusRange={3.2} focusRange={p.plageNette ?? (flou >= 5 ? 2.0 : 3.2)} bokehScale={flou >= 5 ? flou * 1.8 : flou} />}
					{/* flouFond : sans cible (point net posé à chaque image dans useFrame), worldFocusRange constant */}
					{flou === 0 && p.flouFond !== undefined && <DepthOfField ref={dof} worldFocusRange={3.2} bokehScale={0} />}
				<Bloom intensity={etal.halo} luminanceThreshold={Math.max(etal.seuil, 1.35)} luminanceSmoothing={0.3} mipmapBlur radius={etal.rayon} />
				<primitive object={effet} dispose={null} />
				<SMAA />
			</EffectComposer>
		</>
	);
};
