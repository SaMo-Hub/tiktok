// Décors « dehors » de « Dix pas » (a55, Anime Cube, 22/12/2026 ; géographie commune : docs/episodes/a55-dix-pas.md). Coordonnées du
// lieu = celles de la ville (origine au centre de la ville, porte en (0, 0, 47,5), dalles sur x = 0), MAIS dehors la ville, son mur et
// les dalles n'existent pas. Repères `DPD`, lumières `ECL_DPD` (sur `eclAC`), registre `LIEUX_DPD`.
//  - `PrairieDP` : la prairie à perte de vue (herbe de la bibliothèque près de la caméra, fleurs, sol peint, collines, arbres au loin),
//                  `moment` "avant" (nuit froide et grise) | "apres" (nuit après Onze : lune forte bleu-argent, ciel étoilé dense,
//                  lucioles, herbe qui scintille) | "matin" (lumière dorée, rosée) ; porte seule (`porte` = ouvert), village, pierre.
//  - `VillageDP` : le village des disparus (vers z 160, sur une pente douce) : cabanes de bois et de toile rapiécée, tentes, cordes à
//                  linge, ballons accrochés partout, feux de camp, lanternes, guirlandes : des centaines de lumières chaudes.
//  - `PierreNomsDP` : la grande pierre des noms (−14, 0, 95), noms gravés, bougies, fleurs ; « NINO » à hauteur d'yeux d'enfant.
//  - `EclatPorte` (3D) + `FlashChaud` (calque DOM plein cadre) : le flash de lumière chaude quand la porte cède (ligne 33).
// Contrôle : banc `TestDixPasDehors` (entrée src/index-a55-dehors.tsx) → outils/planche_dix_pas_dehors.py → out/t4/dix-pas/dehors.jpg.
import React, {useLayoutEffect, useMemo} from "react";
import {AbsoluteFill} from "remotion";
import * as THREE from "three";
import type {V3} from "./Decor4";
import {ADDITIF, Collines, Foule, Lot, Lune, Maillages, Nuages, Place, boite, cone, cylindre} from "./Archi4";
import {alea} from "./Tex4";
import {bois2, jeu, matJeu, matUni} from "./Mat4";
import type {Eclairage4Props} from "./Eclairage4";
import {eclAC} from "./StyleAC";
import {Herbe, LanterneFer, LingeFil} from "../../../../bibliotheque/three/objets/ObjetsLac";
import {Arbre} from "../../../../bibliotheque/three/decors/Arbre";
import {FeuCamp} from "../../../../bibliotheque/three/effets/FeuCamp";
import {BallonDP, COULEURS_BALLONS, PorteSeule, PorteSeuleProps} from "./ObjetsDixPas";

type P = Partial<Eclairage4Props>;
const rad = THREE.MathUtils.degToRad;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lis = (x: number) => {const k = cl(x); return k * k * (3 - 2 * k);};
const fr = (x: number) => x - Math.floor(x);
const h1 = (i: number, s = 1) => fr(Math.sin(i * 12.9898 + s * 78.233) * 43758.5453);
const cacheM = new Map<string, THREE.Material>();
const memoM = <T extends THREE.Material>(k: string, f: () => T): T => {let m = cacheM.get(k); if (!m) {m = f(); cacheM.set(k, m);} return m as T;};
const cacheG = new Map<string, THREE.BufferGeometry>();
const memoG = <T extends THREE.BufferGeometry>(k: string, f: () => T): T => {let g = cacheG.get(k); if (!g) {g = f(); cacheG.set(k, g);} return g as T;};
const cacheT = new Map<string, THREE.Texture>();
const memoT = (k: string, f: () => THREE.Texture) => {let t = cacheT.get(k); if (!t) {t = f(); cacheT.set(k, t);} return t;};
const cacheL = new Map<string, {m: THREE.Material; g: THREE.BufferGeometry}[]>();
const memoLot = (k: string, f: () => {m: THREE.Material; g: THREE.BufferGeometry}[]) => {let l = cacheL.get(k); if (!l) {l = f(); cacheL.set(k, l);} return l;};
const toile = (W: number, H: number) => {const c = document.createElement("canvas"); c.width = W; c.height = H; return c;};
const texDe = (c: HTMLCanvasElement, srgb = true) => {const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;};

// ================================================================ repères
/** Hauteur du sol du village (pente douce qui monte vers +z à partir de z 138) : les cabanes sont posées dessus. */
export const solVillage = (x: number, z: number) => 13 * Math.pow(lis((z - 138) / 95), 1.2) * (1 - lis((Math.abs(x) - 50) / 40));
const PIERRE_P: V3 = [-14, 0, 95];
/** la pierre regarde la porte (sa face gravée vers (0, 47,5)) */
const RY_PIERRE = Math.atan2(0 - PIERRE_P[0], 47.5 - PIERRE_P[2]);
const surPierre = (lx: number, y: number, lz: number): V3 => [PIERRE_P[0] + Math.cos(RY_PIERRE) * lx + Math.sin(RY_PIERRE) * lz, y, PIERRE_P[2] - Math.sin(RY_PIERRE) * lx + Math.cos(RY_PIERRE) * lz];
/** Repères (coordonnées du lieu = monde si `O` = 0). Un enfant de taille 0,85 a la tête vers y 3,3 ; un adulte vers 3,9. */
export const DPD = {
	O: [0, 0, 0] as V3,
	/** la porte seule (centre de l'ouverture au sol) ; le rectangle-portail est à z 47,8, on la regarde depuis z > 48 */
	porte: [0, 0, 47.5] as V3,
	/** centre (invisible dehors) de la dalle i ; `onze` = où se tient Nino au onzième pas */
	dalle: (i: number): V3 => [0, 0, 49 + 2.2 * i], onze: [0, 0, 73.2] as V3,
	/** Timo derrière Nino (ligne 27) ; Nino se retourne vers lui (lacet 0 = face à +z) */
	timo: [1.4, 0, 78.5] as V3,
	/** la pierre des noms : pied, orientation (rad), « NINO » (centre des lettres, monde), la bougie sous NINO, où se tient l'enfant qui lit
	 *  (2,6 devant la face ; `lacetLecteur` en degrés, comme Perso4 : regarde la pierre) */
	pierre: PIERRE_P, ryPierre: RY_PIERRE, nino: surPierre(0.1, 3.28, 0.8), bougieNino: surPierre(0.1, 2.86, 0.96),
	lecteur: surPierre(0.1, 0, 2.6), lacetLecteur: ((RY_PIERRE + Math.PI) * 180) / Math.PI,
	village: {
		c: [0, 0, 160] as V3,
		/** grand feu de la place, au pied du village ; places libres devant pour les personnages (Timo, Nino, les gens qui se lèvent) */
		feu: [0, 0, 141] as V3, devant: [[-2.4, 0, 133], [2.4, 0, 133], [-6, 0, 136], [6, 0, 136.5], [0, 0, 130]] as V3[],
		sol: solVillage,
	},
};

// ================================================================ lumières (sur eclAC : visages de face, flou du fond)
const dirA = (az: number, el: number): V3 => [Math.sin(rad(az)) * Math.cos(rad(el)) * 40, Math.sin(rad(el)) * 40, Math.cos(rad(az)) * Math.cos(rad(el)) * 40];
const face = (c: string, i: number) => ({c, i, az: 0, el: 8});
const CIEL_APRES: [number, string][] = [[0, "#030a2c"], [0.42, "#0b2672"], [0.78, "#2a5ab8"], [1, "#6a96e0"]];
const CIEL_AVANT: [number, string][] = [[0, "#0a0d16"], [0.5, "#1a1f2c"], [0.85, "#2c3240"], [1, "#3a404c"]];
const CIEL_MATIN: [number, string][] = [[0, "#5a9ae6"], [0.5, "#a8cdef"], [0.84, "#f2dcc0"], [1, "#ffd09a"]];
const apres = (azLune: number, el = 36, o: P = {}): P => eclAC({amb: "nuit", ciel: CIEL_APRES, brume: ["#2c4c9c", 240, 1400], hemi: ["#86a4ff", "#16244e", 0.8],
	soleil: {c: "#c4d4ff", i: 2.4, dir: dirA(azLune, el), ombre: 40} as P["soleil"], face: face("#d8e2ff", 2.2), etal: {expo: 1.1} as P["etal"]}, {contre: {c: "#a8c4ff", i: 3.2}, ...o});
/** Presets de lumière : azimut = direction VERS la lune ou le soleil (0 = vers +z, 90 = vers +x). Choisir l'astre du côté caméra
 *  (caméra qui regarde la porte, vers −z : az 0 à 40 ; caméra qui regarde le village, vers +z : az 160 à 200). `flouFond` 5 hérité
 *  d'eclAC : mettre `{...ECL_DPD.x, flouFond: 0}` sur un plan large. */
export const ECL_DPD = {
	/** nuit d'avant : froide, grise, lune faible */
	avant: (az = 20): P => eclAC({amb: "nuit", ciel: CIEL_AVANT, brume: ["#30343e", 160, 900], hemi: ["#7a8090", "#1a1c22", 0.55],
		soleil: {c: "#b8c0d0", i: 1.4, dir: dirA(az, 30), ombre: 34} as P["soleil"], face: face("#c8ccd8", 2.4), etal: {expo: 1.0, sat: -0.35} as P["etal"]}, {contre: {c: "#9aa4b8", i: 2.2}}),
	/** nuit après Onze : belle et lumineuse, lune forte bleu-argent */
	apres,
	/** la porte calée la nuit : lune de face-côté + contre-jour chaud de la fente */
	porte: (az = 25): P => apres(az, 34, {contre: {c: "#ffb868", i: 3.6}}),
	/** devant le village : contre-jour chaud des feux, lune du côté caméra */
	village: (az = 180): P => apres(az, 30, {contre: {c: "#ffa850", i: 3.8}, face: face("#ffe2c8", 3.0)}),
	/** matin doré, soleil bas, rosée */
	matin: (az = 30, el = 16): P => eclAC({amb: "jour", ciel: CIEL_MATIN, brume: ["#f2dcc4", 220, 1300], hemi: ["#c0d4ff", "#c8a878", 1.25],
		soleil: {c: "#ffd8a4", i: 3.4, dir: dirA(az, el), ombre: 50} as P["soleil"], face: face("#ffe6d0", 3.2), ombreSoleil: true, etal: {expo: 1.08, balance: "#fff6ea"} as P["etal"]}),
};

// ================================================================ halos instanciés (copie de `Lueurs` d'a54, pour ne pas dépendre d'un autre épisode)
const VS_H = `attribute vec3 iPos; attribute vec4 iCol; attribute float iTaille; varying vec2 vUv; varying vec4 vCol;
void main() {vUv = uv; vCol = iCol; vec4 mv = modelViewMatrix * vec4(iPos, 1.0); vCol.a *= smoothstep(2.0, 9.0, -mv.z); mv.xy += position.xy * iTaille; gl_Position = projectionMatrix * mv;}`;
const FS_H = `uniform float uDur; uniform float uCoeur; varying vec2 vUv; varying vec4 vCol;
void main() {float d = length(vUv - 0.5) * 2.0; if (d > 1.0 || vCol.a <= 0.0) discard; float a = pow(1.0 - d, uDur) + uCoeur * pow(max(0.0, 1.0 - d * 2.2), 2.0); gl_FragColor = vec4(vCol.rgb, a * vCol.a);}`;
/** `n` disques doux face caméra (un maillage) ; `maj(pos, col, taille)` remplit les tableaux à chaque image (col = r, g, b, alpha). */
const Halos: React.FC<{n: number; maj: (pos: Float32Array, col: Float32Array, taille: Float32Array) => void; dur?: number; coeur?: number; ordre?: number}> = ({n, maj, dur = 2.2, coeur = 0.6, ordre = 8}) => {
	const o = useMemo(() => {
		const base = new THREE.PlaneGeometry(1, 1), g = new THREE.InstancedBufferGeometry();
		g.index = base.index; g.setAttribute("position", base.getAttribute("position")); g.setAttribute("uv", base.getAttribute("uv"));
		const pos = new Float32Array(n * 3), col = new Float32Array(n * 4), taille = new Float32Array(n);
		g.setAttribute("iPos", new THREE.InstancedBufferAttribute(pos, 3)); g.setAttribute("iCol", new THREE.InstancedBufferAttribute(col, 4)); g.setAttribute("iTaille", new THREE.InstancedBufferAttribute(taille, 1));
		g.instanceCount = n;
		const m = new THREE.ShaderMaterial({vertexShader: VS_H, fragmentShader: FS_H, uniforms: {uDur: {value: dur}, uCoeur: {value: coeur}}, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false});
		return {g, m, pos, col, taille};
	}, [n, dur, coeur]);
	useLayoutEffect(() => () => {o.g.dispose(); o.m.dispose();}, [o]);
	useLayoutEffect(() => {maj(o.pos, o.col, o.taille); for (const a of ["iPos", "iCol", "iTaille"]) (o.g.getAttribute(a) as THREE.InstancedBufferAttribute).needsUpdate = true;});
	return <mesh geometry={o.g} material={o.m} frustumCulled={false} renderOrder={ordre} />;
};
const _c = new THREE.Color();
const setC = (col: Float32Array, i: number, c: string, k: number, a = 1) => {_c.set(c); col[i * 4] = _c.r * k; col[i * 4 + 1] = _c.g * k; col[i * 4 + 2] = _c.b * k; col[i * 4 + 3] = a;};

// ================================================================ sol, herbe, fleurs
const texPre = (moment: string) => memoT(`dp-pre-${moment}`, () => {
	const c = toile(1024, 1024), g = c.getContext("2d")!, r = alea(17);
	const base = moment === "avant" ? ["#46503e", "#3e4838", "#505a46"] : ["#4f8a34", "#5c9a3a", "#467e2e", "#6aa844"];
	g.fillStyle = base[0]; g.fillRect(0, 0, 1024, 1024);
	for (let i = 0; i < 900; i++) {const x = r() * 1024, y = r() * 1024, rr = 20 + r() * 80, d = g.createRadialGradient(x, y, 0, x, y, rr); d.addColorStop(0, base[1 + Math.floor(r() * (base.length - 1))] + "aa"); d.addColorStop(1, base[0] + "00"); g.fillStyle = d; g.fillRect(x - rr, y - rr, rr * 2, rr * 2);}
	g.lineCap = "round"; for (let i = 0; i < 14000; i++) {const x = r() * 1024, y = r() * 1024; g.strokeStyle = r() < 0.5 ? "rgba(140,200,90,0.35)" : "rgba(30,60,20,0.3)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y - 6 - r() * 10); g.stroke();}
	if (moment !== "avant") for (let i = 0; i < 1600; i++) {g.fillStyle = ["#ffffff", "#fff27a", "#ffb0d0", "#b8d0ff", "#ffd8a0"][Math.floor(r() * 5)]; g.beginPath(); g.arc(r() * 1024, r() * 1024, 1.5 + r() * 2.5, 0, 7); g.fill();}
	const t = texDe(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(260, 260); return t;
});
const matPre = (moment: string) => memoM(`dp-pre-${moment}`, () => new THREE.MeshStandardMaterial({map: texPre(moment), roughness: 0.95}));
const texFleur = () => memoT("dp-fleur", () => {
	const c = toile(128, 128), g = c.getContext("2d")!; g.clearRect(0, 0, 128, 128);
	for (let k = 0; k < 5; k++) {const a = (k / 5) * 6.28; g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(64 + Math.cos(a) * 30, 64 + Math.sin(a) * 30, 26, 17, a, 0, 7); g.fill();}
	g.fillStyle = "#ffcc33"; g.beginPath(); g.arc(64, 64, 16, 0, 7); g.fill();
	return texDe(c);
});
const COUL_FLEURS = ["#ffffff", "#fff07a", "#ff9ec8", "#a8c4ff", "#ffffff", "#ffb870", "#e8a8ff"];
/** Fleurs des champs (têtes à 5 pétales, instanciées) sur un rectangle ; `evite` = pas de fleur ici. */
const Fleurs: React.FC<{c: [number, number]; larg: number; prof: number; n: number; graine?: number; evite?: (x: number, z: number) => boolean}> = ({c, larg, prof, n, graine = 3, evite}) => {
	const im = useMemo(() => {
		const r = alea(graine), g = memoG("dp-fleur", () => {const p = new THREE.PlaneGeometry(0.42, 0.42); p.rotateX(-Math.PI / 2); return p;});
		const m = memoM("dp-fleur", () => new THREE.MeshStandardMaterial({map: texFleur(), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.8}));
		const M: THREE.Matrix4[] = [], C: THREE.Color[] = [];
		for (let i = 0; i < n; i++) {
			const x = c[0] + (r() - 0.5) * larg, z = c[1] + (r() - 0.5) * prof; if (evite && evite(x, z)) continue;
			const s = 0.7 + r() * 0.7;
			M.push(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.55 + r() * 0.5, z), new THREE.Quaternion().setFromEuler(new THREE.Euler((r() - 0.5) * 0.8, r() * 6.28, (r() - 0.5) * 0.8)), new THREE.Vector3(s, s, s)));
			C.push(new THREE.Color(COUL_FLEURS[Math.floor(r() * COUL_FLEURS.length)]));
		}
		const mesh = new THREE.InstancedMesh(g, m, Math.max(1, M.length)); M.forEach((x, i) => {mesh.setMatrixAt(i, x); mesh.setColorAt(i, C[i]);}); mesh.count = M.length; mesh.frustumCulled = false; return mesh;
	}, [c[0], c[1], larg, prof, n, graine, evite]);
	useLayoutEffect(() => () => im.dispose(), [im]);
	return <primitive object={im} />;
};
// fonctions stables (dépendances de useMemo d'Herbe et de Fleurs)
const evitePierre = (x: number, z: number) => Math.hypot(x - PIERRE_P[0], z - PIERRE_P[2]) < 2.6;
const eviteRien = undefined;
const geoMonticule = () => memoG("dp-monticule", () => {
	const g = new THREE.PlaneGeometry(240, 150, 80, 50); g.rotateX(-Math.PI / 2); g.translate(0, 0, 205);
	const p = g.getAttribute("position") as THREE.BufferAttribute;
	for (let i = 0; i < p.count; i++) p.setY(i, solVillage(p.getX(i), p.getZ(i)) - 0.02);
	g.computeVertexNormals(); return g;
});

/** Étoiles (denses en « apres », rares en « avant ») + bande de voie lactée, qui scintillent. */
const Etoiles: React.FC<{t: number; dense: number; centre: V3}> = ({t, dense, centre}) => {
	const N = 2600, n = Math.round(N * dense);
	const base = useMemo(() => {
		const r = alea(9); const L: [number, number, number, number, number][] = [];
		for (let i = 0; i < N; i++) {
			let th = r() * 6.28, ph = Math.asin(0.04 + r() * 0.96);
			if (i % 2) {const u = r() * 6.28; th = u; ph = Math.max(0.05, Math.abs(Math.sin(u) * 0.9 + (r() - 0.5) * 0.25));} // bande inclinée
			L.push([Math.cos(th) * Math.cos(ph), Math.sin(ph), Math.sin(th) * Math.cos(ph), 0.25 + Math.pow(r(), 3) * 1.9, r() * 6.28]);
		}
		return L;
	}, []);
	const maj = (pos: Float32Array, col: Float32Array, ta: Float32Array) => {
		for (let i = 0; i < N; i++) {
			const [x, y, z, s, g] = base[i], R = 760;
			pos[i * 3] = centre[0] + x * R; pos[i * 3 + 1] = centre[1] + y * R * 0.8; pos[i * 3 + 2] = centre[2] + z * R;
			const sc = 0.75 + 0.25 * Math.sin(t * (1.5 + g) + g * 7);
			setC(col, i, h1(i, 3) < 0.12 ? "#ffe2c0" : h1(i, 4) < 0.3 ? "#c8d8ff" : "#ffffff", 1.6 * sc, i < n ? 1 : 0);
			ta[i] = s * (s > 1.4 ? 3.2 : 2.2);
		}
	};
	return <Halos n={N} maj={maj} dur={3} coeur={1.2} ordre={1} />;
};
/** Lucioles et scintillement de l'herbe autour de `c` (rectangle larg × prof). */
const Lucioles: React.FC<{t: number; c: [number, number]; larg: number; prof: number; n: number; force: number; rosee?: boolean; graine?: number}> = ({t, c, larg, prof, n, force, rosee = false, graine = 2}) => {
	const maj = (pos: Float32Array, col: Float32Array, ta: Float32Array) => {
		for (let i = 0; i < n; i++) {
			const a = h1(i, graine), b = h1(i, graine + 1), e = h1(i, graine + 2), ph = e * 6.28;
			if (rosee) { // gouttes de rosée / herbe qui scintille : points fixes au ras de l'herbe, éclat bref
				pos[i * 3] = c[0] + (a - 0.5) * larg; pos[i * 3 + 1] = 0.35 + e * 0.6; pos[i * 3 + 2] = c[1] + (b - 0.5) * prof;
				const k = Math.pow(Math.max(0, Math.sin(t * (2 + e * 3) + ph * 3)), 12);
				setC(col, i, "#f4f8ff", 2.2 * k * force, 1); ta[i] = 0.07 + 0.07 * k;
			} else {
				pos[i * 3] = c[0] + (a - 0.5) * larg + Math.sin(t * 0.4 + ph) * 1.4; pos[i * 3 + 1] = 0.6 + e * 3.2 + Math.sin(t * 0.7 + ph * 2) * 0.5; pos[i * 3 + 2] = c[1] + (b - 0.5) * prof + Math.cos(t * 0.33 + ph) * 1.4;
				const k = 0.25 + 0.75 * Math.pow(Math.max(0, Math.sin(t * (0.8 + e) + ph)), 3);
				setC(col, i, "#d8ff6a", 2.4 * k * force, 1); ta[i] = 0.2 + 0.2 * k;
			}
		}
	};
	return <Halos n={n} maj={maj} dur={2} coeur={1.4} ordre={9} />;
};
const ARBRES: [number, number, number, number][] = [[-38, 70, 1.1, 1], [42, 88, 1.25, 2], [-60, 120, 1.4, 3], [70, 140, 1.3, 4], [-95, 60, 1.6, 5], [110, 75, 1.5, 6], [30, 215, 1.2, 7], [-30, 30, 1.3, 8]];

export type PrairieDPProps = {
	t: number; moment?: "avant" | "apres" | "matin";
	/** ouverture de la porte seule (0 ou absent = rien) et ses autres props */ porte?: number; porteProps?: Partial<PorteSeuleProps>;
	village?: boolean; pierre?: boolean;
	/** herbe de la bibliothèque : touffes près de la porte, de la pierre et devant le village (false = sol peint seulement) */ herbe?: boolean;
	/** 0…1, lucioles (par défaut 1 en « apres ») */ lucioles?: number;
	/** position du disque de lune dans le ciel (monde) ; la lumière est réglée à part (ECL_DPD) */ lune?: V3;
};
/** La prairie de dehors (aucune ville, aucun mur, aucune dalle). */
export const PrairieDP: React.FC<PrairieDPProps> = ({t, moment = "apres", porte = 0, porteProps = {}, village = true, pierre = true, herbe = true, lucioles, lune = [-150, 175, -520]}) => {
	const luc = lucioles ?? (moment === "apres" ? 1 : 0);
	const collines = moment === "avant" ? ["#2a3228", "#323a2e", "#262c24"] : moment === "matin" ? ["#5a9a42", "#6aa84a", "#4e8a3a", "#7ab454"] : ["#2f6a3a", "#3a7a44", "#2a5e36", "#468a4e"];
	return (
		<group>
			<mesh material={matPre(moment)} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 80]} receiveShadow><circleGeometry args={[1300, 64]} /></mesh>
			<Collines centre={[0, -0.5, 80]} r0={300} r1={1250} haut={34} couleurs={collines} seed={5} lueur={moment === "apres" ? "#0a1838" : "#000000"} />
			{ARBRES.map(([x, z, s, g], i) => <Arbre key={i} p={[x, 0, z]} s={s} graine={g} t={t} cols={moment === "matin" ? ["#5aa040", "#4a8e36", "#78b850"] : ["#2e6a34", "#245a2c", "#3a7a3e"]} />)}
			{moment !== "matin" && <Etoiles t={t} dense={moment === "apres" ? 1 : 0.18} centre={[0, -40, 80]} />}
			{moment !== "matin" && <Lune p={lune} d={moment === "apres" ? 64 : 40} />}
			{moment === "matin" && <Nuages centre={[0, 150, -300]} n={9} etendue={[900, 200]} seed={6} couleur="#fff6ea" ombre="#f0c8a8" taille={2.2} />}
			{herbe && <>
				<group position={[0, 0, 64]}><Herbe larg={46} prof={58} n={10000} h={0.95} t={t} graine={11} evite={eviteHerbePorte} /></group>
				<group position={[PIERRE_P[0], 0, PIERRE_P[2]]}><Herbe larg={30} prof={24} n={3600} h={0.85} t={t} graine={12} evite={eviteHerbePierre} /></group>
				<group position={[0, 0, 126]}><Herbe larg={72} prof={22} n={4800} h={0.9} t={t} graine={13} /></group>
			</>}
			{moment !== "avant" && <>
				<Fleurs c={[0, 64]} larg={46} prof={58} n={1400} graine={4} evite={eviteRien} />
				<Fleurs c={[PIERRE_P[0], PIERRE_P[2]]} larg={26} prof={20} n={700} graine={5} evite={evitePierre} />
				<Fleurs c={[0, 126]} larg={70} prof={20} n={900} graine={6} evite={eviteRien} />
			</>}
			{luc > 0 && <>
				<Lucioles t={t} c={[0, 66]} larg={50} prof={50} n={220} force={luc} />
				<Lucioles t={t} c={[-10, 110]} larg={60} prof={40} n={160} force={luc} graine={7} />
			</>}
			{moment === "apres" && <Lucioles t={t} c={[0, 70]} larg={46} prof={60} n={700} force={0.8} rosee graine={8} />}
			{moment === "matin" && <Lucioles t={t} c={[0, 70]} larg={46} prof={60} n={900} force={1} rosee graine={9} />}
			{village && <VillageDP t={t} moment={moment} />}
			{pierre && <PierreNomsDP t={t} moment={moment} />}
			{porte > 0 && <PorteSeule ouvert={porte} t={t} {...porteProps} />}
		</group>
	);
};
const eviteHerbePierre = (x: number, z: number) => Math.hypot(x, z) < 2.4;
/** pas d'herbe haute au pied de la fente (le ballon qui la cale doit se voir) ; repère du carré d'herbe centré en z 64 */
const eviteHerbePorte = (x: number, z: number) => Math.abs(x) < 2.6 && z + 64 > 42 && z + 64 < 50.5;

// ================================================================ le village des disparus
const texToile = () => jeu("dp-toile-rapiecee", 512, 512, (c, h, r) => {
	const T = ["#d8c8a4", "#c8a878", "#b88a5a", "#9aa880", "#c87a5a", "#7a98b0", "#d8b070", "#a8706a"];
	c.fillStyle = T[0]; c.fillRect(0, 0, 512, 512);
	for (let i = 0; i < 22; i++) {
		const x = r() * 470, y = r() * 470, w = 50 + r() * 140, hh = 40 + r() * 120;
		c.fillStyle = T[Math.floor(r() * T.length)]; c.fillRect(x, y, w, hh);
		c.strokeStyle = "rgba(60,40,20,0.7)"; c.setLineDash([6, 5]); c.lineWidth = 2; c.strokeRect(x + 4, y + 4, w - 8, hh - 8); c.setLineDash([]);
		h.fillStyle = "#909090"; h.fillRect(x, y, w, hh); h.strokeStyle = "#505050"; h.lineWidth = 3; h.strokeRect(x + 4, y + 4, w - 8, hh - 8);
	}
	for (let i = 0; i < 5000; i++) {c.fillStyle = `rgba(${r() < 0.5 ? "255,250,230" : "60,40,20"},0.06)`; c.fillRect(r() * 512, r() * 512, 2, 2);}
}, 2);
type Cabane = {x: number; z: number; y: number; w: number; d: number; h: number; ry: number; tente: boolean; g: number};
const CABANES: Cabane[] = (() => {
	const r = alea(41), L: Cabane[] = [];
	for (let row = 0; row < 9; row++) {
		const z = 146 + row * 8.5 + (r() - 0.5) * 2, n = 6 + row;
		for (let k = 0; k < n; k++) {
			const x = -58 + (116 * (k + 0.5)) / n + (r() - 0.5) * 6; if (Math.abs(x) < 4.5) continue;
			const zz = z + (r() - 0.5) * 3, tente = r() < 0.3;
			L.push({x, z: zz, y: solVillage(x, zz), w: 3.8 + r() * 2.2, d: 3.6 + r() * 2, h: 3 + r() * 1.6, ry: (r() - 0.5) * 0.5, tente, g: r()});
		}
	}
	return L;
})();
const locCab = (c: Cabane, lx: number, ly: number, lz: number): V3 => [c.x + Math.cos(c.ry) * lx + Math.sin(c.ry) * lz, c.y + ly, c.z - Math.sin(c.ry) * lx + Math.cos(c.ry) * lz];
/** fenêtres allumées (monde) : 1 à 2 par cabane, face vers la porte (−z) */
const FENETRES: {p: V3; ry: number}[] = (() => {
	const L: {p: V3; ry: number}[] = [];
	CABANES.forEach((c) => {
		if (c.tente) {L.push({p: locCab(c, 0, 1.25, -c.d * 0.36 - 0.06), ry: c.ry}); return;}
		for (const dx of c.g < 0.5 ? [-0.28] : [-0.28, 0.28]) L.push({p: locCab(c, dx * c.w, c.h * 0.55, -c.d / 2 - 0.04), ry: c.ry});
	});
	return L;
})();
const lotVillage = () => memoLot("dp-village", () => {
	const L = new Lot(), planche = matJeu("dp-cab-bois", bois2("dp-cab", "#8a6440", 5), 3, {relief: 1.3}), planche2 = matJeu("dp-cab-bois2", bois2("dp-cab2", "#6e5034", 4, 512, false), 3, {relief: 1.3});
	const toileM = matJeu("dp-toile", texToile(), 4, {double: true}), vitre = matUni("#ffae48", 0.4, 0, 2.6), porteM = matUni("#2a1a10", 0.9), poteau = matUni("#4a3424", 0.9);
	for (const c of CABANES) {
		const R: V3 = [0, c.ry, 0];
		const loc = (lx: number, ly: number, lz: number) => locCab(c, lx, ly, lz);
		if (c.tente) {
			L.add(toileM, cone(1, 1, 6), loc(0, c.h * 0.75, 0), R, [c.w * 0.6, c.h * 1.5, c.d * 0.6]);
			L.add(porteM, boite(0.9, 1.6, 0.05), loc(0, 0.8, -c.d * 0.36), R);
			L.add(poteau, cylindre(0.06, 0.06, 1.1, 5), loc(0, c.h * 1.5 + 0.2, 0), R);
		} else {
			L.add(c.g < 0.5 ? planche : planche2, boite(c.w, c.h, c.d), loc(0, c.h / 2, 0), R);
			// toit à deux pans de toile rapiécée ou de planches, qui déborde
			const toit = c.g < 0.62 ? toileM : planche2, pente = 0.5;
			for (const sg of [-1, 1]) L.add(toit, boite(c.w * 0.62, 0.16, c.d + 0.8), loc(sg * c.w * 0.25, c.h + 0.55, 0), [0, c.ry, -sg * pente]);
			L.add(planche2, boite(c.w, 1.1, 0.12), loc(0, c.h + 0.5, -c.d / 2 + 0.06), R);
			L.add(porteM, boite(1.0, 2.0, 0.06), loc(c.g < 0.5 ? 0.6 : 0, 1.0, -c.d / 2 - 0.02), R);
			if (c.g > 0.3) L.add(toileM, boite(c.w * 0.5, 0.08, 1.6), loc(-c.w * 0.18, 2.5, -c.d / 2 - 0.75), [0.35, c.ry, 0]); // auvent rapiécé
		}
	}
	for (const f of FENETRES) L.add(vitre, boite(0.75, 0.75, 0.05), f.p, [0, f.ry, 0]);
	// poteaux des lanternes et des guirlandes
	for (const [x, z] of POTEAUX) L.add(poteau, cylindre(0.1, 0.12, 4.6, 6), [x, solVillage(x, z) + 2.3, z]);
	return L.fusion();
});
const POTEAUX: [number, number][] = (() => {const r = alea(5), L: [number, number][] = []; for (let i = 0; i < 26; i++) {const z = 140 + r() * 70, x = (r() < 0.5 ? -1 : 1) * (4 + r() * 50); L.push([x, z]);} L.push([-4.5, 139], [4.5, 139]); return L;})();
/** guirlandes : paires de poteaux reliées (chaînette), ampoules chaudes et ballons pendus */
const GUIRLANDES: [V3, V3][] = (() => {
	const L: [V3, V3][] = [], top = (x: number, z: number): V3 => [x, solVillage(x, z) + 4.5, z];
	const S = [...POTEAUX].sort((a, b) => a[1] - b[1]);
	for (let i = 0; i + 1 < S.length; i++) {const a = S[i], b = S.reduce((m, p) => (p !== a && Math.hypot(p[0] - a[0], p[1] - a[1]) < Math.hypot(m[0] - a[0], m[1] - a[1]) ? p : m), S[(i + 1) % S.length]); if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 22) L.push([top(a[0], a[1]), top(b[0], b[1])]);}
	L.push([top(-4.5, 139), top(4.5, 139)]);
	return L;
})();
const chainette = (a: V3, b: V3, u: number, mou: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - mou * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u];
const geoFils = () => memoG("dp-fils", () => {
	const P: number[] = [];
	GUIRLANDES.forEach(([a, b]) => {for (let k = 0; k < 16; k++) {const p0 = chainette(a, b, k / 16, 1.2), p1 = chainette(a, b, (k + 1) / 16, 1.2); P.push(...p0, ...p1);}});
	const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); return g;
});
const AMPOULES: V3[] = GUIRLANDES.flatMap(([a, b]) => Array.from({length: 11}, (_, k) => chainette(a, b, (k + 0.5) / 11, 1.2)));
/** ballons accrochés : sous les guirlandes, en tas au pied des cabanes, sur les toits */
const BALLONS_V: {p: V3; c: string; s: number}[] = (() => {
	const r = alea(73), L: {p: V3; c: string; s: number}[] = [];
	GUIRLANDES.forEach(([a, b], i) => {for (let k = 0; k < 4; k++) {const q = chainette(a, b, (k + 0.6) / 4.6, 1.2); L.push({p: [q[0], q[1] - 0.9, q[2]], c: COULEURS_BALLONS[(i + k) % COULEURS_BALLONS.length], s: 0.55});}});
	CABANES.forEach((c, i) => {
		if (r() < 0.55) for (let k = 0; k < 3; k++) L.push({p: [c.x + c.w * 0.55 + (r() - 0.5) * 0.6, c.y + 0.5 + (k === 2 ? 0.75 : 0), c.z - c.d * 0.35 + k * 0.7], c: COULEURS_BALLONS[Math.floor(r() * 9)], s: 0.7});
		if (!c.tente && r() < 0.35) L.push({p: [c.x, c.y + c.h + 1.25, c.z], c: COULEURS_BALLONS[i % 9], s: 0.7});
	});
	return L;
})();
const Ballons3D: React.FC = () => {
	const im = useMemo(() => {
		const g = memoG("dp-bv", () => new THREE.SphereGeometry(0.7, 20, 14)), m = memoM("dp-bv", () => new THREE.MeshPhysicalMaterial({roughness: 0.4, clearcoat: 0.8, clearcoatRoughness: 0.2}));
		const mesh = new THREE.InstancedMesh(g, m, BALLONS_V.length), o = new THREE.Object3D();
		BALLONS_V.forEach((b, i) => {o.position.set(...b.p); o.scale.setScalar(b.s); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); mesh.setColorAt(i, new THREE.Color(b.c));});
		mesh.castShadow = true; return mesh;
	}, []);
	useLayoutEffect(() => () => im.dispose(), [im]);
	return <primitive object={im} />;
};
const FEUX: [number, number, number][] = [[0, 141, 1.35], [-16, 150, 1], [19, 156, 1], [-30, 170, 1], [9, 176, 1], [36, 186, 1], [-12, 194, 1], [-44, 199, 1]];
/** foule autour des feux (figurants instanciés), debout ou assis */
const PLACES_FOULE: Place[] = (() => {
	const r = alea(19), L: Place[] = [];
	FEUX.forEach(([x, z], j) => {const n = j === 0 ? 0 : 7; for (let k = 0; k < n; k++) {const a = (k / n) * 6.28 + r() * 0.4, rr = 2.6 + r() * 0.8, px = x + Math.sin(a) * rr, pz = z + Math.cos(a) * rr; L.push({x: px, y: solVillage(px, pz), z: pz, lacet: a + Math.PI});}});
	for (let i = 0; i < 26; i++) {const x = (r() - 0.5) * 90, z = 145 + r() * 60; if (Math.abs(x) < 3) continue; L.push({x, y: solVillage(x, z), z, lacet: r() * 6.28});}
	return L;
})();
/** lumières lointaines (plus haut sur la pente et au-delà) : fenêtres et feux trop loin pour être modelés */
const LOINTAINES: [number, number, number, number][] = (() => {const r = alea(88), L: [number, number, number, number][] = []; for (let i = 0; i < 320; i++) {const z = 205 + r() * 90, x = (r() - 0.5) * (160 + (z - 205) * 1.4); L.push([x, solVillage(x, Math.min(z, 232)) + 0.8 + r() * 2.5 + (z - 232 > 0 ? (z - 232) * 0.12 : 0), z, r()]);} return L;})();
const LINGES: [V3, V3][] = [[[-12, 0, 147], [-7, 0, 148]], [[9, 0, 152], [14, 0, 151]], [[-24, 0, 161], [-19, 0, 162.5]], [[23, 0, 166], [28, 0, 165]]];

/** Le village des disparus : centré vers (0, 0, 160), sur une pente douce (`solVillage`), allée libre |x| < 4. De loin, des centaines de
 *  lumières chaudes ; de près, on pose des personnages devant le grand feu (`DPD.village.devant`). */
export const VillageDP: React.FC<{t: number; moment?: "avant" | "apres" | "matin"; foule?: boolean}> = ({t, moment = "apres", foule = true}) => {
	const nuit = moment !== "matin", kL = nuit ? 1 : 0.35;
	const matFil = memoM("dp-fil", () => new THREE.LineBasicMaterial({color: "#2a1e14"}));
	const majLum = (pos: Float32Array, col: Float32Array, ta: Float32Array) => {
		let i = 0;
		for (const f of FENETRES) {pos.set(f.p, i * 3); setC(col, i, "#ffa848", 1.5 * kL * (0.9 + 0.1 * Math.sin(t * 2 + i)), 1); ta[i] = 2.4; i++;}
		for (const a of AMPOULES) {pos.set(a, i * 3); setC(col, i, h1(i, 2) < 0.25 ? "#ffd27a" : "#ffb658", 1.6 * kL, 1); ta[i] = 0.75; i++;}
		for (const [x, z] of FEUX) {pos[i * 3] = x; pos[i * 3 + 1] = solVillage(x, z) + 1.2; pos[i * 3 + 2] = z; setC(col, i, "#ff8a30", 1.3 * kL, 1); ta[i] = 7; i++;}
		for (const [x, y, z, g] of LOINTAINES) {pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; setC(col, i, g < 0.2 ? "#ff7a2a" : "#ffb050", (1.1 + g) * kL * (0.85 + 0.15 * Math.sin(t * 3 + g * 40)), 1); ta[i] = g < 0.2 ? 4 : 1.6 + g; i++;}
	};
	const nLum = FENETRES.length + AMPOULES.length + FEUX.length + LOINTAINES.length;
	return (
		<group>
			<mesh geometry={geoMonticule()} material={matPre(moment)} receiveShadow />
			<Maillages lot={lotVillage()} />
			<lineSegments geometry={geoFils()} material={matFil} />
			<Ballons3D />
			{FEUX.map(([x, z, s], i) => <FeuCamp key={i} p={[x, solVillage(x, z), z]} s={s} t={t + i * 1.7} graine={i + 1} allume={nuit ? 1 : 0.6} lumiere={i < 4 && nuit ? (i === 0 ? 46 : 26) : 0} portee={i === 0 ? 20 : 14} />)}
			{POTEAUX.slice(0, 12).map(([x, z], i) => <group key={i} position={[x + 0.35, solVillage(x, z) + 3.6, z]}><LanterneFer t={t + i} s={0.9} lumiere={0} allume={nuit ? 1 : 0.5} /></group>)}
			{LINGES.map(([a, b], i) => <LingeFil key={i} a={[a[0], solVillage(a[0], a[2]) + 3.4, a[2]]} b={[b[0], solVillage(b[0], b[2]) + 3.4, b[2]]} t={t + i} vent={0.6} mou={0.6}
				items={[{k: "drap", at: 0.25, c: "#e8e0d0"}, {k: "chemise", at: 0.55, c: COULEURS_BALLONS[i + 1]}, {k: "torchon", at: 0.8, c: "#c86a5a"}]} />)}
			{foule && <Foule places={PLACES_FOULE} t={t} seed={7} />}
			<Halos n={nLum} maj={majLum} dur={2.4} coeur={1.0} ordre={7} />
		</group>
	);
};

// ================================================================ la grande pierre des noms
const NOMS_PIERRE = ["ÉLISE BRUN", "MARCEL DORÉ", "JULES", "ANNA ROCHE", "SIMON", "LÉONIE FAURE", "PAUL ET JEANNE", "AGATHE", "ODILE MERCIER", "BASTIEN", "CLÉMENT VIDAL",
	"ROSE", "ARTHUR LENOIR", "MAYA", "VICTOR", "LOUISE GARNIER", "ÉMILE", "INÈS", "GASPARD ROY", "NINO", "LUCIE", "MATHIS", "SUZANNE PETIT", "OSCAR", "IRÈNE", "THÉO MARCHAND",
	"CAMILLE", "ABEL", "MARGOT", "FÉLIX", "ADÈLE BLANC", "HENRI", "LOU", "RAPHAËL", "NOÉMIE", "JEAN DUVAL", "ALICE", "SACHA", "MARTHE", "YVES"];
const POLICE_GRAVURE = "'Copperplate', 'Copperplate Gothic Bold', 'Optima', 'Trajan Pro', serif";
/** profil de la face (x, y), menhir de 3,6 de base, 7 de haut */
const PROFIL: [number, number][] = [[-1.8, 0], [1.8, 0], [1.72, 1.6], [1.55, 4.2], [1.4, 5.8], [1.05, 6.65], [0.4, 7.0], [-0.35, 6.95], [-1.05, 6.5], [-1.45, 5.4], [-1.62, 3.4], [-1.75, 1.4]];
const EP_PIERRE = 1.3, PX_U = 280, CW = 1024, CH = 2048;
const PIERRE_X0 = -1.83, PIERRE_Y0 = 0;
const shapePierre = () => {const s = new THREE.Shape(); PROFIL.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s;};
const geoPierre = () => memoG("dp-pierre", () => {
	const g = new THREE.ExtrudeGeometry(shapePierre(), {depth: EP_PIERRE, bevelEnabled: true, bevelThickness: 0.14, bevelSize: 0.12, bevelSegments: 1, curveSegments: 1});
	g.translate(0, 0, -EP_PIERRE / 2); const uv = g.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 3, uv.getY(i) / 3); return g;
});
/** y (unités) de la ligne de NINO sur la face : centre des lettres à 3,28 du sol (hauteur des yeux d'un enfant de taille 0,85) */
const Y_NINO = 3.28;
const lignesPierre = () => {
	// lignes de haut en bas, pas 0,27 ; NINO calé sur Y_NINO
	const pas = 0.27, L: {nom: string; y: number}[] = [], iN = NOMS_PIERRE.indexOf("NINO");
	NOMS_PIERRE.forEach((nom, i) => L.push({nom, y: Y_NINO + (iN - i - (i > iN ? 2 : 0)) * pas}));
	return L.filter((l) => l.y > 0.7 && l.y < 6.3);
};
const pierreJeu = () => jeu("dp-pierre-face", CW, CH, (c, h, r) => {
	c.fillStyle = "#a49c90"; c.fillRect(0, 0, CW, CH);
	for (let i = 0; i < 60000; i++) {c.fillStyle = r() < 0.5 ? `rgba(240,234,220,${0.05 + r() * 0.1})` : `rgba(70,62,52,${0.05 + r() * 0.12})`; c.fillRect(r() * CW, r() * CH, 1 + r() * 4, 1 + r() * 4);}
	for (let i = 0; i < 40; i++) {const x = r() * CW, y = CH * (0.55 + r() * 0.45), rr = 30 + r() * 110, d = c.createRadialGradient(x, y, 0, x, y, rr); d.addColorStop(0, `rgba(110,140,70,${0.25 + r() * 0.2})`); d.addColorStop(1, "rgba(110,140,70,0)"); c.fillStyle = d; c.fillRect(x - rr, y - rr, rr * 2, rr * 2);} // lichen en bas
	for (let k = 0; k < 9; k++) {c.strokeStyle = "rgba(60,52,44,0.35)"; h.strokeStyle = "#5a5a5a"; c.lineWidth = h.lineWidth = 2; let x = r() * CW, y = r() * CH; c.beginPath(); h.beginPath(); c.moveTo(x, y); h.moveTo(x, y); for (let s = 0; s < 7; s++) {x += (r() - 0.5) * 70; y += r() * 60; c.lineTo(x, y); h.lineTo(x, y);} c.stroke(); h.stroke();}
	c.textAlign = h.textAlign = "center"; c.textBaseline = h.textBaseline = "middle";
	for (const {nom, y} of lignesPierre()) {
		const nino = nom === "NINO", fs = nino ? 74 : 60, py = CH - ((y - PIERRE_Y0) / 7.3) * CH, px = ((0.1 - PIERRE_X0) / 3.66) * CW;
		c.font = h.font = `bold ${fs}px ${POLICE_GRAVURE}`;
		const vieux = y < 1.6;
		c.fillStyle = "rgba(255,250,236,0.55)"; c.fillText(nom, px + 3, py + 4); // arête claire du bas
		c.fillStyle = nino ? "rgba(70,60,50,0.95)" : vieux ? "rgba(80,74,62,0.55)" : "rgba(64,56,46,0.88)"; c.fillText(nom, px, py);
		c.fillStyle = "rgba(30,26,22,0.5)"; c.fillText(nom, px - 2, py - 3); // ombre du haut
		if (nino) {c.fillStyle = "rgba(255,244,220,0.18)"; c.fillText(nom, px, py);} // taille fraîche, plus claire
		h.filter = "blur(2px)"; h.fillStyle = "#181818"; h.fillText(nom, px, py); h.filter = "none";
	}
}, 5);
const geoFace = () => memoG("dp-pierre-face", () => {
	const g = new THREE.ShapeGeometry(shapePierre(), 1); const p = g.getAttribute("position") as THREE.BufferAttribute, uv = g.getAttribute("uv") as THREE.BufferAttribute;
	for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - PIERRE_X0) / 3.66, (p.getY(i) - PIERRE_Y0) / 7.3);
	return g;
});
const texBougie = () => memoT("dp-flamme-bougie", () => {
	const c = toile(64, 128), g = c.getContext("2d")!, d = g.createRadialGradient(32, 84, 2, 32, 76, 40);
	d.addColorStop(0, "rgba(255,255,240,1)"); d.addColorStop(0.35, "rgba(255,200,90,0.95)"); d.addColorStop(1, "rgba(255,120,20,0)");
	g.fillStyle = d; g.beginPath(); g.moveTo(32, 6); g.bezierCurveTo(52, 60, 50, 118, 32, 118); g.bezierCurveTo(14, 118, 12, 60, 32, 6); g.fill(); return texDe(c);
});
const BOUGIES: [number, number, number][] = [[-1.2, 0.5, 0.5], [-0.6, 0.85, 0.8], [0.1, 0.6, 0.45], [0.8, 0.95, 0.6], [1.4, 0.75, 0.4], [-1.6, 1.15, 0.55], [1.7, 1.3, 0.7], [0.4, 1.4, 0.35], [-0.2, 1.7, 0.5]];
/** La grande pierre des noms (−14, 0, 95), face gravée vers la porte : noms des « disparus » (les gens de la ville), « NINO » à 3,28 de haut
 *  sur une corniche qui porte sa bougie, bougies et fleurs au pied. */
export const PierreNomsDP: React.FC<{t: number; moment?: "avant" | "apres" | "matin"}> = ({t, moment = "apres"}) => {
	const j = pierreJeu();
	const mFace = memoM("dp-pierre-face", () => {const m = matJeu("dp-pierre-f", j, 1, {relief: 1.6, rug: 0.92}).clone(); m.map!.repeat.set(1, 1); m.normalMap!.repeat.set(1, 1); return m;});
	const mPierre = memoM("dp-pierre", () => new THREE.MeshStandardMaterial({color: "#a39b8f", roughness: 0.95, flatShading: true}));
	const cire = matUni("#f3e6c6", 0.6, 0, 0.15), mFlamme = memoM("dp-flamme", () => new THREE.SpriteMaterial({map: texBougie(), transparent: true, depthWrite: false, toneMapped: false, ...ADDITIF}));
	const nuit = moment !== "matin";
	const zf = EP_PIERRE / 2 + 0.141;
	return (
		<group position={PIERRE_P} rotation={[0, RY_PIERRE, 0]}>
			<mesh geometry={geoPierre()} material={mPierre} castShadow receiveShadow />
			<mesh geometry={geoFace()} material={mFace} position={[0, 0, zf]} receiveShadow />
			{/* corniche sous NINO + sa bougie */}
			<mesh geometry={boite(0.95, 0.12, 0.34)} material={mPierre} position={[0.1, 2.7, zf + 0.15]} castShadow receiveShadow />
			<mesh geometry={cylindre(0.07, 0.075, 0.26, 10)} material={cire} position={[0.1, 2.86, zf + 0.17]} />
			<sprite material={mFlamme} position={[0.1, 3.07, zf + 0.17]} scale={[0.12 * (1 + 0.1 * Math.sin(t * 13)), 0.24, 1]} />
			{nuit && <pointLight position={[0.1, 3.35, zf + 0.5]} color="#ffb060" intensity={5} distance={4.5} decay={1.6} />}
			{BOUGIES.map(([x, z, h], i) => <group key={i} position={[x, 0, zf + z]}>
				<mesh geometry={cylindre(0.09, 0.1, h, 10)} material={cire} position={[0, h / 2, 0]} />
				<sprite material={mFlamme} position={[0, h + 0.13, 0]} scale={[0.13 * (1 + 0.12 * Math.sin(t * 11 + i)), 0.26, 1]} />
			</group>)}
			{nuit && <pointLight position={[0, 1.2, zf + 1.4]} color="#ffa850" intensity={9} distance={7} decay={1.6} />}
			<Fleurs c={[0, zf + 1.1]} larg={4.2} prof={1.6} n={90} graine={21} />
			<BallonDP p={[-1.9, 0.48, zf + 0.6]} s={0.68} couleur="#2f7ef0" etoile={false} dos="" />
		</group>
	);
};

// ================================================================ le flash de la porte qui cède (ligne 33)
const ENV_FLASH = (age: number) => (age < 0 ? 0 : age < 0.06 ? age / 0.06 : age < 0.16 ? 1 : Math.max(0, 1 - (age - 0.16) / 0.75));
/** 3D : gerbe de lumière chaude qui jaillit de la porte (halos additifs, rayons, vraie lumière forte) ; `age` = s depuis que la porte cède. */
export const EclatPorte: React.FC<{age: number; p?: V3}> = ({age, p = [0, 6, 47.8]}) => {
	const k = ENV_FLASH(age);
	const m = memoM("dp-eclat", () => new THREE.SpriteMaterial({map: texBougie(), color: "#ffd8a0", transparent: true, depthWrite: false, toneMapped: false, ...ADDITIF}));
	const mh = memoM("dp-eclat-h", () => new THREE.MeshBasicMaterial({color: new THREE.Color(3, 2.2, 1.3), transparent: true, depthWrite: false, toneMapped: false, fog: false, ...ADDITIF}));
	if (k <= 0) return null;
	mh.opacity = k;
	return (
		<group position={p}>
			<mesh material={mh} scale={[9 + 30 * k, 13 + 20 * k, 1]}><planeGeometry args={[1, 1]} /></mesh>
			<sprite material={m} scale={[40 * k, 60 * k, 1]} />
			<pointLight color="#ffc070" intensity={900 * k} distance={90} decay={1.5} position={[0, 0, 3]} />
		</group>
	);
};
/** Calque DOM plein cadre (à poser AU-DESSUS du ThreeCanvas) : blanc chaud au centre, orangé au bord ; `age` en s. */
export const FlashChaud: React.FC<{age: number; force?: number}> = ({age, force = 1}) => {
	const k = ENV_FLASH(age) * force;
	if (k <= 0) return null;
	return <AbsoluteFill style={{background: "radial-gradient(ellipse at 50% 45%, #fffaf0 0%, #ffe2a8 38%, #ffaa50 75%, #f07a30 100%)", opacity: k, mixBlendMode: "screen", pointerEvents: "none"}} />;
};

// ================================================================ registre
export const LIEUX_DPD = {
	dpPrairie: {O: DPD.O, Comp: PrairieDP as React.FC<{t: number}>, ecl: ECL_DPD.apres(25)},
};
