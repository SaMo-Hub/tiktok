// Accessoires de « La main vide » (a54, Anime Cube, 22/12/2026). Repères (comme AccessoiresRoiDemon) : `extraTete` = centre de la tête
// (visage vers +z ; sur une tête `tete-*-1` les yeux vers y −0,08, bouche −0,385, menton −0,6) ; `extraBuste` = haut des hanches (torse
// de y 0 à 2, devant à z +0,5, x −1 = côté DROIT du personnage) ; `extraMainD/G` = point de la paume (−y le long des doigts, +z devant
// quand le bras pend) ; `extraBrasD/G` (ajout additif de Perso4 du 22/12/2026) = fonction appelée avec la géométrie du bras de l'image
// (droite ou pliée au coude), rendue dans le repère du maillage du bras : une coque qui la suit épouse donc l'épaule, la torsion et le coude.
//  - `BandageNao {geo, t, lueurs, sortie, tombe, peau}` : bras droit de Nao. Coque « peau » (bras nu jusqu'au poignet, la main reste celle
//    du bras) + coque « bandage » (bandes blanc cassé enroulées en spirale continue d'une face à l'autre, relief peint) ; sous les bandes,
//    47 lueurs de couleurs différentes (`LUEURS_NAO`) qui palpitent chacune à son rythme et passent mieux entre les bandes. `lueurs` 0…1 =
//    intensité, `sortie` 0…1 = elles s'éteignent une à une (les pouvoirs sortent), `tombe` 0…1 = le bandage se déroule de l'épaule vers le
//    poignet le long de la spirale (1 = plus rien : bras sain). `t` absent = temps de la composition.
//  - `VeinesNao {veines, t}` (extraBuste) : veines sombres violacées qui sortent du haut du bandage (épaule droite) et montent vers le cou
//    et le cœur sur la peau nue de la poitrine : 0 = rien, 0,5 = mi-chemin, 1 = jusqu'au sternum. Elles poussent dans l'ordre (texture
//    d'ordre), palpitent faiblement.
//  - `LueurMain {k, c, cote, t}` (extraMainD/G) : petite lueur colorée dans la paume (la gamine qui retrouve son pouvoir), 0…1.
//  - `BarbeCostaud {c}` (extraTete) : barbe courte et pleine + moustache peintes sur une coque de la tête (bouche dégagée).
import React, {useEffect, useMemo} from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import * as THREE from "three";
import {alea, nuance, toile, G} from "./Tex4";

const memo = new Map<string, unknown>();
const memoV = <T,>(k: string, f: () => T): T => {let v = memo.get(k) as T | undefined; if (v === undefined) {v = f(); memo.set(k, v);} return v;};
/** Temps en secondes : celui donné, sinon celui de la composition. */
const useTemps = (t?: number) => {const f = useCurrentFrame(), {fps} = useVideoConfig(); return t ?? f / fps;};

// ================================================================ coques du bras (géométrie du bras gonflée, en cache)
// Faces de RoundedBoxGeometry (materialIndex) → rang autour du bras : +z (devant) 0, +x 1, −z 2, −x 3 (u continu d'une face à la
// suivante) ; dessus (épaule) 4 ; bout (doigts) −1 = jeté.
const RANG_FACE: Record<number, number> = {4: 0, 0: 1, 5: 2, 1: 3, 2: 4, 3: -1};
const DERIVES = new WeakMap<THREE.BufferGeometry, Map<number, THREE.BufferGeometry>>();
/** Copie de la géométrie du bras poussée de `off` le long des normales lissées (aucune fente aux arêtes), avec l'attribut `aFace`.
 *  Libérée avec sa source (le cache LRU des plis de Membres4 libère la source quand elle ne sert plus). */
const gonfler = (src: THREE.BufferGeometry, off: number): THREE.BufferGeometry => {
	let m = DERIVES.get(src);
	if (!m) {const mm = new Map<number, THREE.BufferGeometry>(); m = mm; DERIVES.set(src, mm); src.addEventListener("dispose", () => {for (const g of mm.values()) g.dispose(); mm.clear();});}
	let g = m.get(off);
	if (g) return g;
	const pos = src.getAttribute("position"), nor = src.getAttribute("normal"), uv = src.getAttribute("uv"), n = pos.count, idx = src.index;
	const cle = (i: number) => `${Math.round(pos.getX(i) * 2000)},${Math.round(pos.getY(i) * 2000)},${Math.round(pos.getZ(i) * 2000)}`;
	const somme = new Map<string, THREE.Vector3>();
	for (let i = 0; i < n; i++) {const k = cle(i); let v = somme.get(k); if (!v) {v = new THREE.Vector3(); somme.set(k, v);} v.x += nor.getX(i); v.y += nor.getY(i); v.z += nor.getZ(i);}
	for (const v of somme.values()) v.normalize();
	const p2 = new Float32Array(n * 3);
	for (let i = 0; i < n; i++) {const v = somme.get(cle(i))!; p2[i * 3] = pos.getX(i) + v.x * off; p2[i * 3 + 1] = pos.getY(i) + v.y * off; p2[i * 3 + 2] = pos.getZ(i) + v.z * off;}
	const face = new Float32Array(n).fill(-1);
	for (const gr of src.groups) {const f = RANG_FACE[gr.materialIndex ?? 0] ?? -1; for (let k = gr.start; k < gr.start + gr.count; k++) face[idx ? idx.getX(k) : k] = f;}
	g = new THREE.BufferGeometry();
	g.setAttribute("position", new THREE.BufferAttribute(p2, 3));
	g.setAttribute("normal", nor.clone());
	g.setAttribute("uv", uv.clone());
	g.setAttribute("aFace", new THREE.BufferAttribute(face, 1));
	if (idx) g.setIndex(idx.clone());
	if (src.userData.parCoin) g.userData.parCoin = true;
	g.computeBoundingSphere();
	m.set(off, g);
	return g;
};

// ---- bandage : toile 1024 × 512 = les 4 faces côte à côte (u = (rang + u_face) / 4), y 0 = épaule, main sous y 396 (transparente)
const PAS = 32; // largeur d'une bande (px ; 256 px = 1 unité)
const PENTE = (10 * PAS) / 1024; // la spirale monte de 10 bandes par tour (~17° sur une face) : raccord exact d'une face à l'autre
const BANDE_C = "#ebe6da", BANDE_F = "#b4a892", DESSOUS = "#6a5e50";
const texBandage = () => toile("mv-bandage", 1024, 512, (g: G) => {
	const W = 1024, r = alea(5411);
	g.clearRect(0, 0, W, 512);
	g.save(); g.beginPath(); g.rect(0, 0, W, 397); g.clip();
	g.fillStyle = DESSOUS; g.fillRect(0, 0, W, 397);
	// spirale : bande k le long de w = y − s·PENTE·x (s = ±1), de w = k·PAS à k·PAS + e ; 3 copies décalées d'un tour (raccord)
	const bande = (y0: number, e: number, s: number) => {
		for (const dx of [-W, 0, W]) {
			const quad = (a: number, b: number) => {g.beginPath(); g.moveTo(dx, y0 + a); g.lineTo(dx + W, y0 + a + s * PENTE * W); g.lineTo(dx + W, y0 + b + s * PENTE * W); g.lineTo(dx, y0 + b); g.closePath();};
			// relief : bord du haut éclairé, centre clair, bas ombré (la bande passe sur la suivante), fine ombre portée dessous
			g.fillStyle = BANDE_F; quad(0, e); g.fill();
			g.fillStyle = BANDE_C; quad(e * 0.08, e * 0.74); g.fill();
			g.fillStyle = "rgba(255,255,255,0.5)"; quad(e * 0.1, e * 0.18); g.fill();
			g.fillStyle = "rgba(60,48,36,0.55)"; quad(e * 0.88, e + 4); g.fill();
			g.fillStyle = "rgba(90,75,60,0.35)"; quad(0, e * 0.06); g.fill();
		}
	};
	const n = Math.ceil(PENTE * W * 2 / PAS) + 2;
	for (let k = -n; k < 397 / PAS + 3; k++) bande(k * PAS + (r() - 0.5) * 3, PAS * (0.86 + r() * 0.06), 1);
	// au coude, trois tours croisés (bandage en 8) par-dessus la spirale
	for (let k = 0; k < 3; k++) bande(150 + k * PAS + PENTE * W * 0.5 - 30 + (r() - 0.5) * 3, PAS * 0.9, -1);
	// deux bandes effilochées : bord déchiqueté et quelques fils qui pendent
	for (const [x0, y0] of [[300, 150], [760, 268]]) {
		g.fillStyle = BANDE_C;
		for (let i = 0; i < 9; i++) {const x = x0 + i * 14, y = y0 + x * PENTE - x0 * PENTE; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 7, y + 8 + r() * 10); g.lineTo(x + 14, y); g.closePath(); g.fill();}
		g.strokeStyle = BANDE_F; g.lineWidth = 1.5;
		for (let i = 0; i < 5; i++) {const x = x0 + 10 + r() * 110, y = y0 + (x - x0) * PENTE + 4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 6, y + 14, x + 2 + r() * 8, y + 22 + r() * 14); g.stroke();}
	}
	// trame du tissu : fils fins le long des bandes, petites taches
	g.globalAlpha = 0.14; g.strokeStyle = "#8a7a62"; g.lineWidth = 1;
	for (let i = 0; i < 1100; i++) {const x = r() * W, y = r() * 397, l = 10 + r() * 26; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y + l * PENTE); g.stroke();}
	g.globalAlpha = 1;
	g.fillStyle = "rgba(150,120,90,0.16)"; for (let i = 0; i < 26; i++) {g.beginPath(); g.ellipse(r() * W, r() * 397, 6 + r() * 12, 3 + r() * 5, 0, 0, 7); g.fill();}
	g.restore();
	// poignet : un tour droit qui ferme le bandage (jusqu'au bord de la main, y 397)
	g.fillStyle = BANDE_F; g.fillRect(0, 362, W, 35); g.fillStyle = BANDE_C; g.fillRect(0, 366, W, 24); g.fillStyle = "rgba(255,255,255,0.5)"; g.fillRect(0, 368, W, 4);
	g.fillStyle = "rgba(70,55,40,0.45)"; g.fillRect(0, 358, W, 4);
});

/** 47 pouvoirs : couleur de chacun (feu, glace, foudre, vent, eau, terre, poison, ombre, lumière, sang, fleur, cristal…). */
const PALETTE_47 = ["#ff5a00", "#00d8ff", "#9a20ff", "#20e040", "#1a50ff", "#d08a10", "#ffffff", "#ff1030", "#ffe000", "#ff30c0", "#00ffb0", "#ff8a00"];
export const LUEURS_NAO = (() => {
	const r = alea(4747), L: {s: number; v: number; ph: number; f: number; c: THREE.Color}[] = [];
	// réparties sur le tour et la longueur (de l'épaule, v 0,04, au poignet, v 0,7 en hauteur de toile / 512), à peu près régulièrement
	// grille 8 (autour) × 6 (le long) tirée au hasard dans chaque case, une case vide : réparties sans alignement
	const cases = Array.from({length: 48}, (_, k) => k);
	for (let k = 47; k > 0; k--) {const j = Math.floor(r() * (k + 1)); [cases[k], cases[j]] = [cases[j], cases[k]];}
	cases.pop();
	for (const [i, k] of cases.entries()) {
		const s = ((k % 8) + 0.15 + r() * 0.7) / 8, v = 0.05 + ((Math.floor(k / 8) + 0.15 + r() * 0.7) / 6) * 0.68;
		L.push({s, v, ph: r() * Math.PI * 2, f: 1.4 + r() * 3.6, c: new THREE.Color(PALETTE_47[i % PALETTE_47.length])});
	}
	return L;
})();

const VERT_COQUE = (s: THREE.WebGLProgramParametersWithUniforms) => {
	s.vertexShader = "attribute float aFace;\nvarying float vFaceMV;\nvarying vec2 vUvMV;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvFaceMV = aFace;\nvUvMV = uv;");
};
/** Matériau de la coque « peau » (bras nu jusqu'au poignet ; la main peinte du bras reste visible dessous). */
const matPeau = (peau: string) => memoV(`mv-peau-${peau}`, () => {
	const m = new THREE.MeshStandardMaterial({color: peau, roughness: 0.6});
	m.onBeforeCompile = (s) => {
		VERT_COQUE(s);
		s.fragmentShader = "varying float vFaceMV;\nvarying vec2 vUvMV;\n" + s.fragmentShader.replace("void main() {", "void main() {\nif (vFaceMV < -0.5 || (vFaceMV < 3.5 && vUvMV.y < 0.2246)) discard;");
	};
	m.customProgramCacheKey = () => "mv-peau";
	return m;
});
type UBandage = {uT: {value: number}; uLueurs: {value: number}; uSortie: {value: number}; uTombe: {value: number}};
/** Matériau du bandage (un par instance : uniformes propres ; créé une fois au montage, libéré au démontage). */
const creerMatBandage = () => {
	const map = texBandage();
	const u: UBandage & {uBande: {value: THREE.Texture}; uL: {value: THREE.Vector4[]}; uC: {value: THREE.Color[]}} = {
		uT: {value: 0}, uLueurs: {value: 1}, uSortie: {value: 0}, uTombe: {value: -99}, uBande: {value: map},
		uL: {value: LUEURS_NAO.map((l) => new THREE.Vector4(l.s, l.v, l.ph, l.f))}, uC: {value: LUEURS_NAO.map((l) => l.c)},
	};
	const m = new THREE.MeshStandardMaterial({color: "#ffffff", roughness: 1, metalness: 0}); // tissu mat
	m.onBeforeCompile = (s) => {
		Object.assign(s.uniforms, u);
		VERT_COQUE(s);
		s.fragmentShader = `uniform sampler2D uBande; uniform float uT, uLueurs, uSortie, uTombe; uniform vec4 uL[47]; uniform vec3 uC[47];
varying float vFaceMV; varying vec2 vUvMV;
` + s.fragmentShader
			.replace("void main() {", `void main() {
	if (vFaceMV < -0.5 || vFaceMV > 3.5) discard;
	vec2 sUv = vFaceMV > 3.5 ? vec2(0.37, 0.985) : vec2((vFaceMV + clamp(vUvMV.x, 0.0, 1.0)) / 4.0, vUvMV.y);
	vec4 bande = texture2D(uBande, sUv);
	float yC = (1.0 - sUv.y) * 512.0, xC = sUv.x * 1024.0;
	// (22/12/2026) le bandage commence sous l'épaule (y 64 + ondulation) : le haut du bras reste nu, les veines en sortent
	if (bande.a < 0.5 || yC < 64.0 + 8.0 * sin(xC * 0.025) || yC - ${PENTE.toFixed(6)} * xC < uTombe) discard;`)
			.replace("#include <map_fragment>", "diffuseColor.rgb *= bande.rgb;")
			.replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
	vec3 lueur = vec3(0.0);
	vec2 P = vec2(sUv.x * 4.0, (1.0 - sUv.y) * 2.0);
	for (int i = 0; i < 47; i++) {
		vec4 L = uL[i];
		float dx = abs(P.x - L.x * 4.0); dx = min(dx, 4.0 - dx);
		float dy = P.y - L.y * 2.0, d2 = dx * dx + dy * dy;
		float pul = 0.5 + 0.5 * sin(uT * L.w + L.z);
		float on = clamp((1.0 - uSortie) * 1.9 - fract(L.z * 0.53) * 0.9, 0.0, 1.0);
		// point net (disque de rayon ~0,05) + petit halo doux : une lueur distincte, de couleur franche
		float dd = sqrt(d2), coeur = smoothstep(0.058, 0.036, dd);
		lueur += (uC[i] * coeur * (0.75 + 0.5 * pul) * 1.6 + uC[i] * exp(-d2 / 0.0045) * (0.25 + 0.35 * pul)) * on;
	}
	float lumB = dot(bande.rgb, vec3(0.333));
	totalEmissiveRadiance += lueur * uLueurs * mix(1.0, 0.7, smoothstep(0.55, 0.85, lumB));
	diffuseColor.rgb *= 1.0 - 0.6 * clamp(dot(lueur, vec3(0.33)) * uLueurs, 0.0, 1.0); // sous le point, la couleur de la lueur prend la place du blanc`);
	};
	m.customProgramCacheKey = () => "mv-bandage";
	return {m, u};
};

export type OptsBandage = {t?: number; lueurs?: number; sortie?: number; tombe?: number; peau?: string};
/** Bras droit de Nao (via `extraBrasD`) : bras nu (coque peau) + bandage à 47 lueurs. Voir l'en-tête. */
// ---- veines du haut du bras (22/12/2026) : peintes sur la coque « peau », entre le haut du bandage (toile y ~64) et l'épaule (y 0), faces
// devant (rang 0), extérieure (3) et dos (2) ; ordre 0 au bandage → 0,3 à l'épaule (la suite monte sur l'épaule : `VeinesNao`)
const SEGS_BRAS = (() => {
	const r = alea(2211), segs: Seg[] = [];
	for (const [x0, n] of [[90, 3], [170, 2], [800, 3], [900, 2], [600, 2]] as [number, number][]) {
		let X = x0, Y = 70, d = 0;
		for (let i = 0; i < n + 2; i++) {const x2 = X + (r() - 0.5) * 26, y2 = Y - 70 / (n + 2), d2 = 0.3 * (i + 1) / (n + 2); segs.push({x0: X, y0: Y, x1: x2, y1: y2, w: 7 - i, d}); if (r() < 0.5) segs.push({x0: X, y0: Y, x1: X + (r() - 0.5) * 50, y1: Y - 14, w: 3, d}); X = x2; Y = y2; d = d2;}
	}
	return segs;
})();
const texVeinesBras = (ordre: boolean) => toile(`mv-veines-bras-${ordre}`, 1024, 512, (g) => {
	g.clearRect(0, 0, 1024, 512); g.lineCap = "round";
	for (const sg of SEGS_BRAS) {
		const v = Math.round(sg.d * 255);
		g.strokeStyle = ordre ? `rgb(${v},${v},${v})` : "rgba(70,14,90,0.4)"; g.lineWidth = sg.w * 1.6 + (ordre ? 8 : 6);
		g.beginPath(); g.moveTo(sg.x0, sg.y0); g.lineTo(sg.x1, sg.y1); g.stroke();
	}
	if (ordre) return;
	for (const sg of SEGS_BRAS) {g.strokeStyle = "#26062e"; g.lineWidth = sg.w * 1.3; g.beginPath(); g.moveTo(sg.x0, sg.y0); g.lineTo(sg.x1, sg.y1); g.stroke();}
}, undefined, !ordre);
const creerMatPeauVeines = (peau: string) => {
	const u = {uVB: {value: texVeinesBras(false)}, uVBO: {value: texVeinesBras(true)}, uVeines: {value: 0}};
	const m = new THREE.MeshStandardMaterial({color: peau, roughness: 0.6});
	m.onBeforeCompile = (sh) => {
		Object.assign(sh.uniforms, u);
		VERT_COQUE(sh);
		sh.fragmentShader = "uniform sampler2D uVB, uVBO; uniform float uVeines;\nvarying float vFaceMV;\nvarying vec2 vUvMV;\n" + sh.fragmentShader
			.replace("void main() {", "void main() {\nif (vFaceMV < -0.5 || (vFaceMV < 3.5 && vUvMV.y < 0.2246)) discard;")
			.replace("#include <map_fragment>", `#include <map_fragment>
	if (vFaceMV < 3.5) {
		vec2 vUv2 = vec2((vFaceMV + clamp(vUvMV.x, 0.0, 1.0)) / 4.0, vUvMV.y);
		vec4 vb = texture2D(uVB, vUv2);
		if (texture2D(uVBO, vUv2).r <= uVeines * 1.02) diffuseColor.rgb = mix(diffuseColor.rgb, vb.rgb, vb.a);
	}`);
	};
	m.customProgramCacheKey = () => "mv-peau-veines";
	return {m, u};
};
export const BandageNao: React.FC<OptsBandage & {geo: THREE.BufferGeometry; veines?: number; /** le bandage s'allume de cette couleur */ teinte?: string; teinteK?: number}> = ({geo, t, lueurs = 1, sortie = 0, tombe = 0, veines = 0, peau = "#f6dcca", teinte, teinteK = 0}) => {
	const mp = useMemo(() => creerMatPeauVeines(peau), [peau]);
	useEffect(() => () => mp.m.dispose(), [mp]);
	mp.u.uVeines.value = veines;
	const tt = useTemps(t);
	const mb = useMemo(creerMatBandage, []);
	useEffect(() => () => mb.m.dispose(), [mb]);
	if (teinte) mb.m.emissive.set(teinte);
	if (mb.m.emissiveIntensity !== undefined) mb.m.emissiveIntensity = teinte ? 1.5 * teinteK : 1;
	mb.u.uT.value = tt; mb.u.uLueurs.value = lueurs; mb.u.uSortie.value = sortie;
	const bas = -PENTE * 1024 - PAS - 4; // w = y − PENTE·x va de bas (épaule, dernière face) à ~397 (poignet)
	mb.u.uTombe.value = bas + Math.min(1, Math.max(0, tombe)) * (402 - bas);
	return (<>
		<mesh geometry={gonfler(geo, 0.014)} material={mp.m} receiveShadow />
		{tombe < 1 && <mesh key={tombe > 0.001 ? "defait" : "serre"} userData={{coqueContour4: tombe > 0.001}} geometry={gonfler(geo, 0.05)} material={mb.m} receiveShadow />}
	</>);
};
/** Bras droit nu et sain (Nao guéri : le bandage est tombé). */
export const BrasNuNao: React.FC<{geo: THREE.BufferGeometry; peau?: string}> = ({geo, peau = "#f6dcca"}) => (
	<mesh geometry={gonfler(geo, 0.014)} material={matPeau(peau)} receiveShadow />
);

// ================================================================ veines (extraBuste, sur la peau nue de la poitrine droite)
// Zone : x de −1 (épaule droite) à 0,3, y de 0,9 à 2 (torse de 0 à 2) ; toile 520 × 440 (400 px par unité).
const VX0 = -1.0, VX1 = -0.02, VY0 = 1.3, VY1 = 2.0, KV = 500, VW = Math.round((VX1 - VX0) * KV), VH = Math.round((VY1 - VY0) * KV);
type Seg = {x0: number; y0: number; x1: number; y1: number; w: number; d: number};
const SEGS_VEINES = (() => {
	const r = alea(1347), segs: Seg[] = [];
	const px = (x: number) => (x - VX0) * KV, py = (y: number) => (VY1 - y) * KV;
	// tronc : sort du haut du bandage (épaule, devant) ; branches vers le cou et vers le cœur (sternum), rameaux
	const pousse = (x: number, y: number, cx: number, cy: number, w: number, d0: number, d1: number, n: number, prof: number) => {
		let X = px(x), Y = py(y), d = d0;
		const TX = px(cx), TY = py(cy);
		for (let i = 0; i < n; i++) {
			const k = 1 / (n - i), ax = (TX - X) * k + (r() - 0.5) * 12, ay = (TY - Y) * k + (r() - 0.5) * 12;
			const x2 = X + ax, y2 = Y + ay, dd = d0 + (d1 - d0) * (i + 1) / n, ww = w * (1 - 0.55 * (i / n));
			segs.push({x0: X, y0: Y, x1: x2, y1: y2, w: ww, d: dd});
			if (prof > 0 && r() < 0.34 && i > 0) {
				const ang = Math.atan2(ay, ax) + (r() < 0.5 ? 1 : -1) * (0.5 + r() * 0.7), L = 30 + r() * 50;
				const bx = X + Math.cos(ang) * L, by = Y + Math.sin(ang) * L;
				pousseP(X, Y, bx, by, ww * 0.55, d, Math.min(1, d + 0.18), 3, prof - 1);
			}
			X = x2; Y = y2; d = dd;
		}
	};
	const pousseP = (X: number, Y: number, bx: number, by: number, w: number, d0: number, d1: number, n: number, prof: number) =>
		pousse(X / KV + VX0, VY1 - Y / KV, bx / KV + VX0, VY1 - by / KV, w, d0, d1, n, prof);
	// (22/12/2026) sur la peau nue de l'épaule droite seulement (le haut intérieur bleu nuit couvre la poitrine) : de l'épaule vers le
	// cou (ordre 1) et sous la clavicule (0,75), un rameau qui descend vers l'aisselle
	pousse(-0.98, 1.94, -0.78, 1.9, 9, 0.3, 0.45, 3, 0);
	pousse(-0.78, 1.9, -0.26, 1.98, 7, 0.45, 1.0, 7, 1);   // vers le cou
	pousse(-0.78, 1.9, -0.56, 1.89, 6, 0.45, 0.8, 4, 0);  // sous la clavicule
	pousse(-0.97, 1.9, -0.95, 1.7, 5, 0.35, 0.6, 3, 0);     // vers l'aisselle
	return segs;
})();
const dessinerVeines = (g: G, ordre: boolean) => {
	g.clearRect(0, 0, VW, VH); g.lineCap = "round"; g.lineJoin = "round";
	// rien hors de la peau nue de l'épaule (même polygone que la tenue `naoMV` : toile du torse 512 px = 2 unités, x 0 = x −1)
	g.save(); g.beginPath();
	[[0, 0], [200, 0], [110, 40], [0, 90]].forEach(([tx, ty], i) => {const x = (-1 + tx / 256 - VX0) * KV, y = (VY1 - (2 - ty / 256)) * KV; if (i) g.lineTo(x, y); else g.moveTo(x, y);});
	g.closePath(); g.clip();
	for (const s of SEGS_VEINES) {
		if (ordre) {const v = Math.round(Math.min(1, s.d) * 255); g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = s.w * 1.5 + 8;}
		else {g.strokeStyle = "rgba(70,14,90,0.38)"; g.lineWidth = s.w * 1.5 + 6;}
		g.beginPath(); g.moveTo(s.x0, s.y0); g.lineTo(s.x1, s.y1); g.stroke();
	}
	if (ordre) {g.restore(); return;}
	for (const s of SEGS_VEINES) {g.strokeStyle = "#26062e"; g.lineWidth = s.w * 1.3; g.beginPath(); g.moveTo(s.x0, s.y0); g.lineTo(s.x1, s.y1); g.stroke();}
	for (const s of SEGS_VEINES) if (s.w > 4) {g.strokeStyle = "rgba(150,70,180,0.5)"; g.lineWidth = s.w * 0.3; g.beginPath(); g.moveTo(s.x0 - 1, s.y0 - 1); g.lineTo(s.x1 - 1, s.y1 - 1); g.stroke();}
	g.restore();
};
const GEO_VEINES = memoV("mv-geo-veines", () => {const g = new THREE.PlaneGeometry(VX1 - VX0, VY1 - VY0); g.translate((VX0 + VX1) / 2, (VY0 + VY1) / 2, 0.512); return g;});
const creerMatVeines = () => {
	const map = toile("mv-veines", VW, VH, (g) => dessinerVeines(g, false)), ordre = toile("mv-veines-ordre", VW, VH, (g) => dessinerVeines(g, true), undefined, false); // ordre lu tel quel (sans conversion sRGB)
	const u = {uOrdre: {value: ordre}, uVeines: {value: 0}, uT: {value: 0}};
	const m = new THREE.MeshStandardMaterial({map, transparent: true, depthWrite: false, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3});
	m.onBeforeCompile = (s) => {
		Object.assign(s.uniforms, u);
		s.fragmentShader = "uniform sampler2D uOrdre; uniform float uVeines, uT;\n" + s.fragmentShader
			.replace("#include <map_fragment>", `#include <map_fragment>
	float ordreV = texture2D(uOrdre, vMapUv).r;
	if (ordreV > uVeines * 1.02 || diffuseColor.a < 0.04) discard;`)
			.replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
	totalEmissiveRadiance += vec3(0.22, 0.03, 0.3) * diffuseColor.a * (0.2 + 0.25 * sin(uT * 3.0 - ordreV * 14.0)) * step(0.5, diffuseColor.a);`);
	};
	m.customProgramCacheKey = () => "mv-veines";
	return {m, u};
};
/** Veines du bras de Nao sur la poitrine (extraBuste). `veines` 0…1. */
export const VeinesNao: React.FC<{veines: number; t?: number}> = ({veines, t}) => {
	const tt = useTemps(t);
	const mv = useMemo(creerMatVeines, []);
	useEffect(() => () => mv.m.dispose(), [mv]);
	mv.u.uVeines.value = veines; mv.u.uT.value = tt;
	return veines > 0.001 ? <mesh geometry={GEO_VEINES} material={mv.m} renderOrder={2} /> : null;
};

// ================================================================ lueur dans la paume (la gamine)
const texHalo = () => toile("mv-halo", 128, 128, (g) => {const d = g.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, "rgba(255,255,255,1)"); d.addColorStop(0.25, "rgba(255,255,255,0.6)"); d.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = d; g.fillRect(0, 0, 128, 128);});
const GEO_BOULE = memoV("mv-geo-boule", () => new THREE.SphereGeometry(1, 20, 14));
/** Petite lueur colorée dans la paume (extraMainD : `cote` −1 ; extraMainG : 1). `k` 0…1 (0 = rien). */
export const LueurMain: React.FC<{k: number; c?: string; cote?: 1 | -1; t?: number}> = ({k, c = "#ffb020", cote = -1, t}) => {
	const tt = useTemps(t);
	const mats = useMemo(() => ({
		boule: new THREE.MeshBasicMaterial({color: new THREE.Color(c).multiplyScalar(3), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false}),
		halo: new THREE.SpriteMaterial({map: texHalo(), color: new THREE.Color(c).multiplyScalar(2.2), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false}),
	}), [c]);
	useEffect(() => () => {mats.boule.dispose(); mats.halo.dispose();}, [mats]);
	if (k <= 0.001) return null;
	const p = 1 + 0.12 * Math.sin(tt * 5.3);
	mats.boule.opacity = Math.min(1, k * 1.2); mats.halo.opacity = Math.min(1, k);
	// au creux de la paume (côté du corps quand le bras pend), posée sur la peau
	return (<group position={[-cote * 0.54, -0.2, 0.06]}>
		<mesh geometry={GEO_BOULE} material={mats.boule} scale={0.2 * k * p} />
		<sprite material={mats.halo} scale={[1.5 * k * p, 1.5 * k * p, 1]} />
	</group>);
};

// ================================================================ barbe du costaud (coque peinte sur la tête)
const GEO_TETE_MV = memoV("mv-geo-tete", () => {
	const R = 0.6, H = 0.6, C = 0.3, pts: THREE.Vector2[] = [new THREE.Vector2(0.001, -H)];
	for (let i = 0; i <= 10; i++) {const a = -Math.PI / 2 + (i / 10) * (Math.PI / 2); pts.push(new THREE.Vector2(R - C + Math.cos(a) * C, -H + C + Math.sin(a) * C));}
	for (let i = 0; i <= 10; i++) {const a = (i / 10) * (Math.PI / 2); pts.push(new THREE.Vector2(R - C + Math.cos(a) * C, H - C + Math.sin(a) * C));}
	pts.push(new THREE.Vector2(0.001, H));
	const g = new THREE.LatheGeometry(pts, 96, Math.PI, Math.PI * 2);
	const p = g.getAttribute("position"), uv = g.getAttribute("uv");
	for (let i = 0; i < p.count; i++) uv.setY(i, (p.getY(i) + H) / (2 * H));
	g.computeVertexNormals();
	return g;
});
const CW = 1536, CH = 512;
const X = (th: number) => CW / 2 + (th / 360) * CW, Y = (y: number) => ((0.6 - y) / 1.2) * CH;
const chemin = (g: G, pts: [number, number][]) => {pts.forEach(([t, y], i) => (i ? g.lineTo(X(t), Y(y)) : g.moveTo(X(t), Y(y)))); g.closePath();};
const poils = (g: G, c: string, c2: string, seed: number, n = 2400) => {
	const r = alea(seed);
	g.save(); g.clip("evenodd"); g.fillStyle = c; g.fillRect(0, 0, CW, CH); g.lineCap = "round";
	for (let i = 0; i < n; i++) {const x = r() * CW, y = r() * CH, l = 6 + r() * 9; g.strokeStyle = r() < 0.55 ? c2 : nuance(c, 0.8); g.lineWidth = 1.8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 4, y + l); g.stroke();}
	g.restore();
};
/** Barbe courte et pleine + moustache (extraTete), bouche dégagée ; `c` = couleur. */
export const BarbeCostaud: React.FC<{c?: string}> = ({c = "#6a3a1e"}) => {
	const m = memoV(`mv-barbe-${c}`, () => {
		const map = toile(`mv-barbe-${c}`, CW, CH, (g) => {
			g.clearRect(0, 0, CW, CH);
			// favoris, joues, mâchoire, menton (forme pleine) moins la bouche (trou), puis la moustache au-dessus
			g.beginPath();
			chemin(g, [[-88, 0.04], [-76, 0.04], [-68, -0.14], [-52, -0.24], [-34, -0.3], [-24, -0.3], [-14, -0.29], [0, -0.285], [14, -0.29], [24, -0.3], [34, -0.3], [52, -0.24], [68, -0.14], [76, 0.04], [88, 0.04], [96, -0.62], [-96, -0.62]]);
			chemin(g, [[-19, -0.36], [-10, -0.335], [0, -0.33], [10, -0.335], [19, -0.36], [12, -0.43], [0, -0.445], [-12, -0.43]]);
			poils(g, c, nuance(c, 1.35), 7411);
			g.beginPath(); chemin(g, [[-26, -0.36], [-20, -0.29], [-10, -0.262], [0, -0.255], [10, -0.262], [20, -0.29], [26, -0.36], [18, -0.35], [12, -0.315], [0, -0.31], [-12, -0.315], [-18, -0.35]]);
			poils(g, nuance(c, 0.85), nuance(c, 1.3), 7412, 1600);
		});
		return new THREE.MeshStandardMaterial({map, alphaTest: 0.5, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2});
	});
	return <mesh geometry={GEO_TETE_MV} material={m} scale={[1.012, 1.012, 1.012]} receiveShadow />;
};
