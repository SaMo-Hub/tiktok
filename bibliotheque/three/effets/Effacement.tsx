// Effacement discret d'une personne (kit t4, 22/12/2026, nées de « Le jour et la nuit » v18) : le corps pâlit et devient
// transparent du bas vers le haut en ~0,8 s pendant que quelques étincelles s'en échappent et montent ; l'apparition est l'inverse
// (quelques étincelles se rassemblent, le corps se remplit du haut vers le bas). Deux pièces :
//  - `Effacement` : les étincelles (points additifs HDR, `age` en s, tout calculé depuis `age`) ;
//  - `appliquerEfface(racine, efface)` : fondu du corps, appelé par `Perso4` (prop `efface`, additive : absente = rendu identique).
// Matières clonées UNE fois par racine (cache dans un WeakMap), uniforme changé sur l'instance, jamais de matière recréée par image.
import React, {useMemo} from "react";
import * as THREE from "three";
import {useThree} from "@react-three/fiber";

/** Durée du fondu du corps (s). */
export const EFFACE_DUREE = 0.8;
/** Avancement 0…1 du fondu à l'âge `age` (s ; < 0 = 0). */
export const effaceK = (age: number, duree = EFFACE_DUREE) => Math.min(1, Math.max(0, age / duree));
export type Efface = {/** « part » : 0 (corps entier) … 1 (disparu) ; « vient » : 0 (absent) … 1 (entier) */ k: number; sens: "part" | "vient";
	/** y monde des pieds */ y0: number; /** hauteur du corps (monde) */ h: number; /** couleur du voile pâle (défaut doré clair) */ c?: string; /** largeur du dégradé, fraction de la hauteur (0,35) */ bande?: number};

type U = {k: {value: number}; sens: {value: number}; y0: {value: number}; h: {value: number}; b: {value: number}; c: {value: THREE.Color}};
type Etat = {u: U; mats: Map<THREE.Material, THREE.Material>; clones: Set<THREE.Material>; actif: boolean};
const ETATS = new WeakMap<THREE.Object3D, Etat>();
const OK = (m: THREE.Material) => (m as THREE.MeshStandardMaterial).isMeshStandardMaterial || (m as THREE.MeshBasicMaterial).isMeshBasicMaterial || (m as THREE.MeshLambertMaterial).isMeshLambertMaterial || (m as THREE.MeshToonMaterial).isMeshToonMaterial || (m as THREE.MeshPhongMaterial).isMeshPhongMaterial;

const clone = (m: THREE.Material, u: U): THREE.Material => {
	const c = m.clone(), prev = m.onBeforeCompile, cleP = m.customProgramCacheKey;
	c.transparent = true; c.depthWrite = false;
	c.onBeforeCompile = (sh, r) => {
		prev?.call(c, sh, r);
		sh.uniforms.uEfK = u.k; sh.uniforms.uEfS = u.sens; sh.uniforms.uEfY0 = u.y0; sh.uniforms.uEfH = u.h; sh.uniforms.uEfB = u.b; sh.uniforms.uEfC = u.c;
		sh.vertexShader = "varying float vEfY;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvEfY = (modelMatrix * vec4(transformed, 1.0)).y;");
		sh.fragmentShader = "uniform float uEfK; uniform float uEfS; uniform float uEfY0; uniform float uEfH; uniform float uEfB; uniform vec3 uEfC; varying float vEfY;\n" + sh.fragmentShader.replace("#include <dithering_fragment>", `
			float sE = clamp((vEfY - uEfY0) / uEfH, 0.0, 1.0);
			float aE;
			if (uEfS < 0.5) { float th = uEfK * (1.0 + uEfB) - uEfB; aE = smoothstep(th, th + uEfB, sE); }
			else { float t2 = 1.0 - sE; aE = 1.0 - smoothstep(uEfK * (1.0 + uEfB) - uEfB, uEfK * (1.0 + uEfB), t2); }
			gl_FragColor.rgb = mix(gl_FragColor.rgb, uEfC * (0.55 + 0.45 * gl_FragColor.rgb), (1.0 - aE) * 0.55);
			gl_FragColor.a *= aE;
			if (gl_FragColor.a < 0.004) discard;
			#include <dithering_fragment>`);
	};
	c.customProgramCacheKey = () => (cleP ? cleP.call(m) : "") + "|efface4";
	return c;
};
/** Applique (ou retire, `e` null) le fondu à tout ce que contient `racine` (maillages à matière standard). */
export const appliquerEfface = (racine: THREE.Object3D | null, e: Efface | null) => {
	if (!racine) return;
	let S = ETATS.get(racine);
	if (!e && !S?.actif) return;
	if (!S) {S = {u: {k: {value: 0}, sens: {value: 0}, y0: {value: 0}, h: {value: 5}, b: {value: 0.35}, c: {value: new THREE.Color("#ffffff")}}, mats: new Map(), clones: new Set(), actif: false}; ETATS.set(racine, S);}
	const {u, mats, clones} = S;
	if (e) {u.k.value = e.k; u.sens.value = e.sens === "vient" ? 1 : 0; u.y0.value = e.y0; u.h.value = e.h; u.b.value = e.bande ?? 0.35; u.c.value.set(e.c ?? "#ffe9b0");}
	racine.traverse((o) => {
		const me = o as THREE.Mesh; if (!me.isMesh) return;
		const orig = me.userData.efOrig as THREE.Material | THREE.Material[] | undefined;
		if (!e) {if (orig) {me.material = orig; delete me.userData.efOrig;} return;}
		const cur = me.material;
		const un = (m: THREE.Material) => {
			if (clones.has(m) || !OK(m)) return m;
			let c = mats.get(m); if (!c) {c = clone(m, u); mats.set(m, c); clones.add(c);} return c;
		};
		if (Array.isArray(cur)) {if (cur.every((m) => clones.has(m) || !OK(m))) return; if (!orig) me.userData.efOrig = cur; me.material = cur.map(un);}
		else {if (clones.has(cur) || !OK(cur)) return; if (!orig) me.userData.efOrig = cur; me.material = un(cur);}
	});
	S.actif = !!e;
	if (!e) {for (const c of clones) c.dispose(); mats.clear(); clones.clear();}
};

const VERT = `attribute float aTaille; attribute vec3 aCouleur; varying vec3 vC; uniform float uEch;
void main(){ vC = aCouleur; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = aTaille * uEch / max(0.001, -mv.z); gl_Position = projectionMatrix * mv; }`;
const FRAG = `uniform sampler2D uTex; varying vec3 vC;
void main(){ vec4 t = texture2D(uTex, gl_PointCoord); gl_FragColor = vec4(vC * t.r, t.r); }`;
/** étoile à quatre branches fines et cœur minuscule (reste une étoile même en gros : jamais un disque) */
let ETOILE: THREE.CanvasTexture | null = null;
const texEclat = () => {
	if (ETOILE) return ETOILE;
	const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!;
	g.fillStyle = "#000"; g.fillRect(0, 0, 128, 128);
	const d = g.createRadialGradient(64, 64, 0, 64, 64, 26); d.addColorStop(0, "rgba(255,255,255,1)"); d.addColorStop(0.3, "rgba(255,255,255,0.35)"); d.addColorStop(1, "rgba(255,255,255,0)");
	g.fillStyle = d; g.fillRect(0, 0, 128, 128);
	g.fillStyle = "#fff";
	g.beginPath(); g.moveTo(64, 1); g.quadraticCurveTo(68, 60, 127, 64); g.quadraticCurveTo(68, 68, 64, 127); g.quadraticCurveTo(60, 68, 1, 64); g.quadraticCurveTo(60, 60, 64, 1); g.fill();
	ETOILE = new THREE.CanvasTexture(c); ETOILE.colorSpace = THREE.SRGBColorSpace; return ETOILE;
};
const alea = (s: number) => {let x = s * 9301 + 49297; return () => {x = (x * 9301 + 49297) % 233280; return x / 233280;};};
const VIE = 0.75;
/** Durée de vie des étincelles (s) : pour « vient », le corps se remplit pendant les `EFFACE_VIE` … `EFFACE_VIE + EFFACE_DUREE` premières secondes (`k = effaceK(age - EFFACE_VIE)`) ; durée totale = `EFFACE_DUREE + EFFACE_VIE`. */
export const EFFACE_VIE = VIE;
/** @brique effets — effacement discret d'une personne : quelques étincelles (étoiles additives, `n` 10 à 25) qui naissent du corps à mesure que le fondu monte (« part ») ou qui se rassemblent puis se posent (« vient ») ; origine = pieds, `h` = hauteur du corps (monde), `age` en s (< 0 : rien), `sens` "part" | "vient", `c` couleur (doré pour quelqu'un du jour, bleu argent pour quelqu'un de la nuit) ; le fondu du corps est la prop `efface` de `Perso4` (`effaceK(age)`, `EFFACE_DUREE` 0,8 s) */
export const Effacement: React.FC<{p?: [number, number, number]; age: number; sens?: "part" | "vient"; c?: string; h?: number; n?: number; graine?: number; duree?: number; taille?: number}> = ({p = [0, 0, 0], age, sens = "part", c = "#ffd878", h = 5.3, n = 18, graine = 1, duree = EFFACE_DUREE, taille}) => {
	const geo = useMemo(() => {
		const g = new THREE.BufferGeometry();
		g.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3));
		g.setAttribute("aTaille", new THREE.Float32BufferAttribute(new Float32Array(n), 1));
		g.setAttribute("aCouleur", new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3));
		return g;
	}, [n]);
	const m = useMemo(() => new THREE.ShaderMaterial({vertexShader: VERT, fragmentShader: FRAG, uniforms: {uTex: {value: texEclat()}, uEch: {value: 900}},
		transparent: true, depthWrite: false, toneMapped: false,
		blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor}), []);
	const {camera, size} = useThree(), fov = (camera as THREE.PerspectiveCamera).fov ?? 40;
	m.uniforms.uEch.value = size.height / (2 * Math.tan(THREE.MathUtils.degToRad(fov) / 2));
	const base = new THREE.Color(c), blanc = new THREE.Color("#fffaf0"), cc = new THREE.Color();
	const pos = geo.getAttribute("position") as THREE.BufferAttribute, ta = geo.getAttribute("aTaille") as THREE.BufferAttribute, co = geo.getAttribute("aCouleur") as THREE.BufferAttribute;
	const r = alea(graine * 131 + 11), tot = duree + VIE, s = h / 5.3, tt = taille ?? 0.2 * s;
	// « part » : l'âge est lu tel quel ; « vient » : le film est lu à l'envers (les étincelles reviennent au corps)
	const a = sens === "vient" ? tot - age : age;
	for (let i = 0; i < n; i++) {
		const fy = 0.08 + 0.9 * (i + r() * 0.8) / n, ang = r() * 6.283, rad = (0.2 + 0.7 * r()) * 0.9 * s, tw = r() * 20, v = r();
		// naissance quand le fondu (bas → haut, « part ») atteint la hauteur fy ; en lecture inversée « vient » le front part du haut : même formule
		const nais = (sens === "vient" ? 1 - fy : fy) * duree * 0.95, u = (a - nais) / VIE;
		let x = 0, y = 0, z = 0, k = 0;
		if (age >= 0 && u > 0 && u < 1) {
			const e = 1 - (1 - u) * (1 - u);
			x = Math.cos(ang) * rad * (1 + 0.5 * u) + Math.sin(u * 5 + tw) * 0.08 * s; z = Math.sin(ang) * rad * (1 + 0.5 * u);
			y = fy * h + e * (0.6 + 0.5 * v) * s * 2.2;
			k = Math.sin(Math.PI * Math.min(1, u * 1.15)) ** 0.7 * (0.7 + 0.3 * Math.sin(age * 30 + tw));
		}
		pos.setXYZ(i, x, y, z); ta.setX(i, k > 0 ? tt * (0.6 + 0.8 * v) * (0.6 + 0.4 * k) : 0);
		cc.copy(base).lerp(blanc, i % 3 === 0 ? 0.55 : 0.15).multiplyScalar(1.35 * k); co.setXYZ(i, cc.r, cc.g, cc.b);
	}
	pos.needsUpdate = true; ta.needsUpdate = true; co.needsUpdate = true;
	return <points geometry={geo} material={m} position={p} frustumCulled={false} renderOrder={20} />;
};
