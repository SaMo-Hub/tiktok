// Sabre « couleur de l'âme » de « La lame rouge » (Anime Cube, a43-a48, 20/12/2026) : objet signature de la série.
// Katana à lame légèrement courbe (dos, arête, tranchant, pointe kissaki), garde ronde ajourée (tsuba), poignée tressée, pommeau ;
// fourreau à part (`FourreauSabre`, porté à la hanche). Même esprit que `EpeeLumiere` : lame émissive SOUS le seuil du Bloom (la
// forme se lit), cœur clair le long de la ligne de trempe, liseré au tranchant, halo en rubans face caméra (lisible par la tranche),
// vraie lumière ponctuelle de la couleur (≤ 18 près d'un visage).
//  - `couleur` "eteint" | "bleu" | "or" | "rouge" ; `allume` 0…1 : la couleur monte de la garde à la pointe (front clair) ;
//  - `tremble` 0…1 : vibration rapide + traction (`tire` = direction MONDE vers laquelle la pointe s'incline, jusqu'à 30°) ;
//  - `peinture` 0…1 : couche d'or peinte (opaque, or mat trop brillant, coups de pinceau, coulures), de la garde à la pointe ;
//    `ecaille` 0…1 : la peinture part par éclats qui tombent en paillettes, le rouge luit dessous ;
//  - `casse` : lame brisée net (moitié haute qui part, `casseAge`) ; `MoitieSabre` = la moitié seule (plantée au sol) ;
//  - `chiffon` 0…1 : lame emmaillotée dans un chiffon à partir de la garde, la couleur brille à travers ;
//  - `chant` : s depuis qu'on a fait « chanter » la lame (ondes de son de sa couleur, vibration).
// Repère (cadre "main", objetD d'un Perso4) : comme `EpeeLumiere` (`matriceLameDansMain`) : garde à 0,55 de la paume, `angle` 0 =
// lame perpendiculaire à l'avant-bras, 90 = dans son prolongement ; tranchant côté doigts, dos côté pouce. Cadre "lame" : origine =
// garde, lame vers +y, tranchant vers +z. Contrôle : composition `TestLameRouge` (src/index-lame-rouge-decors.tsx).
import React, {useMemo, useRef} from "react";
import * as THREE from "three";
import {useFrame, useThree} from "@react-three/fiber";
import {ADDITIF} from "./Archi4";
import {texBruit} from "./FX5";
import {alea} from "./Tex4";
import type {V3} from "./Decor4";
import {matriceLameDansMain} from "./EpeeLumiere";
import {Perso4Props, repereMain4} from "./Perso4";
import {Etincelles, EclairClaque} from "../../../../bibliotheque/three/effets/Etincelles";
import {OndeSon} from "../../../../bibliotheque/three/effets/OndeSon";

/** 21/12/2026 (retour de Sacha : « on ne voit que du rouge ») : la lumière jetée par la lame est ramenée à ~0,4 de l'ancienne valeur et à courte portée ;
 *  l'éclat de la lame elle-même (émissif, halo) ne change pas. `lumiere` garde son sens (14 = fort, 6 = discret). */
const LUM_ECHELLE = 0.4, LUM_PORTEE = 6;
const cl = THREE.MathUtils.clamp;
const rad = THREE.MathUtils.degToRad;
const k01 = (t: number, a: number, b: number) => cl((t - a) / (b - a), 0, 1);

// ---------------------------------------------------------------- couleurs
export type CouleurSabre = "eteint" | "bleu" | "or" | "rouge";
type Pal = {corps: V3; coeur: V3; lisere: V3; dos: V3; env: V3; axe: string; haloM: string; haloL: string; lum: string; front: V3; etinc: string};
/** Corps saturé sous le seuil du Bloom (≤ 1,3), cœur (ligne de trempe) et liseré au-dessus : ils bavent un peu, la forme reste. */
export const PAL_SABRE: Record<Exclude<CouleurSabre, "eteint">, Pal> = {
	rouge: {corps: [1.22, 0.05, 0.09], coeur: [3.4, 0.75, 0.62], lisere: [2.5, 0.32, 0.38], dos: [0.5, 0.015, 0.04], env: [1.0, 0.04, 0.08], axe: "#ffd4d4", haloM: "#ff2436", haloL: "#ff0a24", lum: "#ff1e32", front: [4.2, 2.4, 2.2], etinc: "#ff5a5a"},
	bleu: {corps: [0.09, 0.4, 1.25], coeur: [1.5, 2.7, 4.2], lisere: [0.5, 1.4, 2.9], dos: [0.02, 0.12, 0.55], env: [0.08, 0.38, 1.0], axe: "#dceeff", haloM: "#3a8cff", haloL: "#1658ff", lum: "#4a90ff", front: [2.6, 3.4, 4.4], etinc: "#8ac4ff"},
	or: {corps: [1.26, 0.86, 0.27], coeur: [4.0, 3.3, 2.0], lisere: [2.7, 1.7, 0.42], dos: [0.62, 0.36, 0.07], env: [0.95, 0.6, 0.18], axe: "#fff6e0", haloM: "#ffb84a", haloL: "#ff9a30", lum: "#ffc25a", front: [4.4, 4.0, 3.0], etinc: "#ffd27a"},
};

// ---------------------------------------------------------------- géométrie (repère de la lame : garde à l'origine, lame vers +y,
// tranchant vers +z, dos vers −z, plats vers ±x)
type Forme = {L: number; w0: number; w1: number; t0: number; t1: number; sori: number; kiss: number};
const FORME = (long = 1): Forme => ({L: 3.1 * long, w0: 0.27 * long, w1: 0.22 * long, t0: 0.08 * long, t1: 0.056 * long, sori: 0.15 * long, kiss: 0.13});
/** Section : [f (0 dos → 1 tranchant), épaisseur relative (×t/2, signe = côté)] ; f −0,08 = arête du dos. */
const SECTION: [number, number][] = [[-0.08, 0], [0, 0.62], [0.62, 1], [1, 0], [0.62, -1], [0, -0.62]];
/** Bris (même dentelure pour les deux moitiés) : décalage de s selon f. */
const dent = (f: number) => 0.012 * Math.sin(f * 19 + 1.3) + 0.008 * Math.sin(f * 43);
/** Point de la lame : s (0…1 le long), f (0 dos → 1 tranchant), e (épaisseur −1…1). */
const pointLame = (F: Forme, s: number, f: number, e: number, gonfle = 1, epais = 1): [number, number, number] => {
	const w = (F.w0 + (F.w1 - F.w0) * s) * gonfle, t = (F.t0 + (F.t1 - F.t0) * s) * epais;
	const zc = -F.sori * s * s;                                   // courbure vers le dos
	let zs = -w / 2, ze = w / 2;
	const s0 = 1 - F.kiss;
	if (s > s0) {const u = (s - s0) / F.kiss; zs = -w / 2 + 0.25 * w * u * u; ze = -0.25 * w + 0.75 * w * Math.sqrt(Math.max(0, 1 - u * u));}
	const ff = f < 0 ? 0 : f;
	const z = zs + (ze - zs) * ff + (f < 0 ? f * w * 0.4 : 0);
	const tk = s > s0 ? 1 - 0.7 * ((s - s0) / F.kiss) : 1;
	return [e * (t / 2) * tk, s * F.L, zc + z];
};
const memoG = new Map<string, THREE.BufferGeometry>();
/** Lame entre s0 et s1 (anneaux), capuchons aux bris ; attributs aS (s), aF (f) ; UV (f, s). */
const geoLame = (F: Forme, s0 = 0, s1 = 1, gonfle = 1, epais = 1, brisBas = false, brisHaut = false) => {
	const cle = `${F.L},${s0},${s1},${gonfle},${epais},${brisBas},${brisHaut}`;
	let g = memoG.get(cle); if (g) return g;
	const N = Math.max(4, Math.round(44 * (s1 - s0))), pos: number[] = [], aS: number[] = [], aF: number[] = [], uv: number[] = [];
	const sAt = (i: number, f: number) => {const s = s0 + (s1 - s0) * (i / N); return (i === 0 && brisBas) || (i === N && brisHaut) ? s + dent(f) : s;};
	const P = (i: number, j: number) => {const [f, e] = SECTION[j % 6], s = sAt(i, f); return {p: pointLame(F, Math.min(1, s), f, e, gonfle, epais), s, f};};
	for (let i = 0; i < N; i++) for (let j = 0; j < 6; j++) {
		const a = P(i, j), b = P(i, j + 1), c = P(i + 1, j + 1), d = P(i + 1, j);
		for (const q of [a, b, c, a, c, d]) {pos.push(...q.p); aS.push(q.s); aF.push(q.f); uv.push(Math.max(0, q.f), q.s);}
	}
	const cap = (i: number) => {const ring = Array.from({length: 6}, (_, j) => P(i, j)); const c = ring.reduce((m, q) => [m[0] + q.p[0] / 6, m[1] + q.p[1] / 6, m[2] + q.p[2] / 6], [0, 0, 0]);
		for (let j = 0; j < 6; j++) {const a = ring[j], b = ring[(j + 1) % 6]; const ord = i === 0 ? [b, a] : [a, b]; pos.push(...c, ...ord[0].p, ...ord[1].p); aS.push(a.s, a.s, b.s); aF.push(0.5, ord[0].f, ord[1].f); uv.push(0.5, a.s, Math.max(0, ord[0].f), a.s, Math.max(0, ord[1].f), b.s);}};
	if (brisBas) cap(0); if (brisHaut) cap(N);
	g = new THREE.BufferGeometry();
	g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("aS", new THREE.Float32BufferAttribute(aS, 1));
	g.setAttribute("aF", new THREE.Float32BufferAttribute(aF, 1)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
	g.computeVertexNormals(); memoG.set(cle, g); return g;
};
/** Nombre de sommets par anneau (drawRange de la peinture). */
const PAR_ANNEAU = 36;

// ---------------------------------------------------------------- matières
let ENV: THREE.Texture | null = null;
/** Reflet d'atelier pour l'acier (équirectangulaire peint : sol sombre, horizon clair, ciel gris-bleu) : sans lui le métal sort noir. */
const envAcier = () => {
	if (ENV) return ENV;
	const c = document.createElement("canvas"); c.width = 256; c.height = 128; const g = c.getContext("2d")!;
	const d = g.createLinearGradient(0, 0, 0, 128); d.addColorStop(0, "#5a6274"); d.addColorStop(0.42, "#c8ccd8"); d.addColorStop(0.5, "#f0f0f4"); d.addColorStop(0.56, "#4a4648"); d.addColorStop(1, "#141216");
	g.fillStyle = d; g.fillRect(0, 0, 256, 128);
	for (let i = 0; i < 6; i++) {g.fillStyle = "rgba(255,255,255,0.5)"; g.fillRect(i * 44 + 8, 36, 10, 22);}
	ENV = new THREE.CanvasTexture(c); ENV.mapping = THREE.EquirectangularReflectionMapping; ENV.colorSpace = THREE.SRGBColorSpace; return ENV;
};
const toileT = (w: number, h: number, dessin: (g: CanvasRenderingContext2D, r: () => number) => void, graine = 3, srgb = true, filtre = true) => {
	const c = document.createElement("canvas"); c.width = w; c.height = h; dessin(c.getContext("2d")!, alea(graine));
	const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
	if (!filtre) {t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;}
	return t;
};
/** Acier poli : dos et plats sombres, ligne de trempe (hamon) laiteuse ondulée, fil clair. UV = (f, s). */
const texAcier = () => toileT(128, 1024, (g, r) => {
	const d = g.createLinearGradient(0, 0, 128, 0); d.addColorStop(0, "#4c5058"); d.addColorStop(0.6, "#6a6e78"); d.addColorStop(0.62, "#555962"); d.addColorStop(1, "#5a5e66");
	g.fillStyle = d; g.fillRect(0, 0, 128, 1024);
	g.fillStyle = "#c4c8d0"; g.beginPath(); g.moveTo(128, 0);
	for (let y = 0; y <= 1024; y += 8) g.lineTo(128 * (0.72 + 0.05 * Math.sin(y * 0.09) + 0.03 * Math.sin(y * 0.23) + (r() - 0.5) * 0.015), y);
	g.lineTo(128, 1024); g.closePath(); g.fill();
	g.fillStyle = "#e4e8ee"; g.fillRect(122, 0, 6, 1024);
	for (let i = 0; i < 160; i++) {g.fillStyle = `rgba(255,255,255,${0.05 + r() * 0.08})`; g.fillRect(r() * 128, r() * 1024, 1 + r() * 2, 8 + r() * 30);}
});
const matAcier = () => new THREE.MeshStandardMaterial({map: texAcier(), envMap: envAcier(), envMapIntensity: 0.9, roughness: 0.26, metalness: 0.62, side: THREE.DoubleSide});
/** Peinture d'or de la lame : coups de pinceau le long, coulures vers le tranchant, grains ; UV = (f, s). */
const texOr = () => toileT(128, 1024, (g, r) => {
	g.fillStyle = "#e2a92e"; g.fillRect(0, 0, 128, 1024);
	for (let i = 0; i < 220; i++) {const y = r() * 1024, x = r() * 128; g.strokeStyle = r() < 0.55 ? `rgba(255,238,160,${0.18 + r() * 0.3})` : `rgba(150,88,8,${0.15 + r() * 0.22})`; g.lineWidth = 2 + r() * 6; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (r() - 0.5) * 20, y + 40, x + (r() - 0.5) * 10, y + 60 + r() * 120); g.stroke();}
	for (let i = 0; i < 26; i++) {const y = r() * 980, x = 70 + r() * 50, l = 20 + r() * 50; g.fillStyle = "rgba(196,124,18,0.85)"; g.beginPath(); g.roundRect(x, y, 4 + r() * 4, l, 3); g.fill(); g.fillStyle = "rgba(255,226,120,0.7)"; g.fillRect(x + 1, y, 1.5, l * 0.8);}
	for (let i = 0; i < 1400; i++) {g.fillStyle = `rgba(${r() < 0.5 ? "255,250,200" : "120,70,0"},${r() * 0.25})`; g.fillRect(r() * 128, r() * 1024, 1, 1);}
});
/** Éclats de peinture (canal vert = seuil 0…1 de chaque éclat, cellules de Voronoï à l'échelle du monde). */
type Eclat = {f: number; s: number; v: number};
let ECLATS: {tex: THREE.Texture; liste: Eclat[]} | null = null;
const eclats = () => {
	if (ECLATS) return ECLATS;
	const r = alea(41), N = 90, liste: Eclat[] = [];
	for (let i = 0; i < N; i++) liste.push({f: r(), s: r(), v: 0.02 + 0.97 * r()});
	// le tout premier éclat (ecaille ≈ 0,15) tombe au milieu de la lame, côté tranchant : là où on le filme
	liste[0] = {f: 0.7, s: 0.42, v: 0.03}; liste[1] = {f: 0.45, s: 0.47, v: 0.08}; liste[2] = {f: 0.8, s: 0.36, v: 0.12};
	const W = 64, H = 512, sx = 0.25 / W, sy = 3.1 / H;
	const tex = toileT(W, H, (g) => {
		const im = g.createImageData(W, H);
		for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
			let best = 1e9, v = 0;
			for (const e of liste) {const dx = (x / W - e.f) * W * sx, dy = (y / H - e.s) * H * sy; const d = dx * dx + dy * dy; if (d < best) {best = d; v = e.v;}}
			const k = (y * W + x) * 4, q = Math.round(v * 255); im.data[k] = q; im.data[k + 1] = q; im.data[k + 2] = q; im.data[k + 3] = 255;
		}
		g.putImageData(im, 0, 0);
	}, 41, false, false);
	ECLATS = {tex, liste}; return ECLATS;
};
const matPeinture = () => new THREE.MeshStandardMaterial({map: texOr(), alphaMap: eclats().tex, alphaTest: 0.002, roughness: 0.48, metalness: 0.32, envMap: envAcier(), envMapIntensity: 0.5,
	emissive: "#ffb436", emissiveIntensity: 0.16, side: THREE.DoubleSide});
/** Tresse de la poignée (ito) en losanges sur peau de raie claire (same). */
const texTresse = (ito: string, same: string) => toileT(128, 512, (g, r) => {
	g.fillStyle = same; g.fillRect(0, 0, 128, 512);
	for (let i = 0; i < 900; i++) {g.fillStyle = `rgba(160,140,110,${0.2 + r() * 0.3})`; g.beginPath(); g.arc(r() * 128, r() * 512, 1 + r() * 1.5, 0, 7); g.fill();}
	const P = 64; // un losange tous les 64 px le long, 2 au tour
	for (let y = -P; y < 512 + P; y += P) for (const sgn of [1, -1]) {
		g.strokeStyle = ito; g.lineWidth = 26; g.beginPath(); g.moveTo(0, y); g.lineTo(128, y + sgn * P); g.stroke();
		g.strokeStyle = "rgba(255,255,255,0.13)"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, y - 6); g.lineTo(128, y + sgn * P - 6); g.stroke();
		g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, y + 11); g.lineTo(128, y + sgn * P + 11); g.stroke();
	}
}, 7);
/** Garde ronde ajourée (tsuba) : disque, deux croissants et deux petits jours ; axe y (épaisseur), dans le plan xz. */
const geoTsuba = (R: number) => {
	const k = `tsuba${R}`; let g = memoG.get(k); if (g) return g;
	const s = new THREE.Shape(); s.absarc(0, 0, R, 0, Math.PI * 2, false);
	for (const c of [-1, 1]) {
		const h = new THREE.Path(); const cx = c * R * 0.55;
		h.absarc(cx, 0, R * 0.3, -Math.PI / 2, Math.PI / 2, c < 0); h.absarc(cx + c * R * 0.12, 0, R * 0.22, Math.PI / 2, -Math.PI / 2, c > 0); s.holes.push(h);
		const p = new THREE.Path(); p.absarc(0, c * R * 0.62, R * 0.09, 0, Math.PI * 2, true); s.holes.push(p);
	}
	g = new THREE.ExtrudeGeometry(s, {depth: 0.07, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 1, curveSegments: 28});
	g.translate(0, 0, -0.035); g.rotateX(Math.PI / 2); memoG.set(k, g); return g;
};
const MAT_CACHE = new Map<string, THREE.Material>();
const mStd = (c: string, rug = 0.5, metal = 0, env = 0) => {const k = `${c}${rug}${metal}${env}`; let m = MAT_CACHE.get(k); if (!m) {m = new THREE.MeshStandardMaterial({color: c, roughness: rug, metalness: metal, envMap: env ? envAcier() : null, envMapIntensity: env}); MAT_CACHE.set(k, m);} return m;};
const mTresse = (ito: string, same: string) => {const k = `ito${ito}${same}`; let m = MAT_CACHE.get(k); if (!m) {const t = texTresse(ito, same); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 1.4); m = new THREE.MeshStandardMaterial({map: t, roughness: 0.85}); MAT_CACHE.set(k, m);} return m;};
/** Garnitures (couleurs reprises des `GARNITURES` de AccessoiresLameRouge, session personnages) : `yuna` = fer bruni (sabre de
 *  forge) ; `darius` = garde dorée, tresse blanche et or, fourreau noir laqué ; `eleve` = sabre d'élève sobre. Alias : fer = yuna,
 *  or = darius, ecole = eleve. */
export type Garniture = "yuna" | "darius" | "eleve" | "fer" | "or" | "ecole";
type Garn = {tsuba: string; bord: string; ito: string; same: string; metal: number; laque: string; brillant: number; cordon: string};
const G_YUNA: Garn = {tsuba: "#4a4642", bord: "#8a7650", ito: "#24222a", same: "#8a8078", metal: 0.55, laque: "#2a201c", brillant: 0.45, cordon: "#5a5a62"};
const G_DARIUS: Garn = {tsuba: "#e0b040", bord: "#f4d070", ito: "#ece6d8", same: "#c89a30", metal: 0.8, laque: "#0c0c10", brillant: 0.12, cordon: "#d8a838"};
const G_ELEVE: Garn = {tsuba: "#5a5c62", bord: "#7a7c84", ito: "#1c1e26", same: "#6a6e7a", metal: 0.5, laque: "#1e1e22", brillant: 0.5, cordon: "#4a4e5a"};
const GARN: Record<Garniture, Garn> = {yuna: G_YUNA, fer: G_YUNA, darius: G_DARIUS, or: G_DARIUS, eleve: G_ELEVE, ecole: G_ELEVE};

// ---------------------------------------------------------------- shaders de la lame lumineuse
const VS_LAME = /* glsl */ `
attribute float aS; attribute float aF;
varying float vS; varying float vF; varying vec3 vN; varying vec3 vV;
void main() {
	vS = aS; vF = aF;
	vec4 w = modelMatrix * vec4(position, 1.0);
	vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz);
	gl_Position = projectionMatrix * viewMatrix * w;
}`;
const FS_LAME = /* glsl */ `
uniform sampler2D uB; uniform float uT; uniform float uLen; uniform float uK; uniform float uFront; uniform float uL;
uniform vec3 cC; uniform vec3 cM; uniform vec3 cL; uniform vec3 cD; uniform vec3 cF;
varying float vS; varying float vF; varying vec3 vN; varying vec3 vV;
void main() {
	if (vS > uLen) discard;
	float fw = fwidth(vF) * 0.8 + 0.004;
	float ham = 0.7 + 0.05 * sin(vS * uL * 8.5) + 0.03 * sin(vS * uL * 21.0 + 1.0);
	float kC = 1.0 - smoothstep(0.035, 0.035 + fw + 0.04, abs(vF - ham));
	float kL = smoothstep(0.9 - fw, 0.95, vF);
	float kD = 1.0 - smoothstep(0.02, 0.14, vF);
	vec3 col = mix(cM, cD, kD * 0.8);
	col = mix(col, cC, kC * 0.8);
	col = mix(col, cL, kL);
	float n = texture2D(uB, vec2(vS * 2.2 - uT * 0.45, vF * 0.6 + 0.2)).b;
	col += cC * smoothstep(0.66, 0.84, n) * 0.22 * (1.0 - kL) * (1.0 - kC);         // énergie qui file vers la pointe
	float fac = pow(abs(dot(normalize(vN), normalize(vV))), 1.4);
	float g = fract(vS * 0.9 - uT * 0.35);
	col += vec3(1.2) * smoothstep(0.0, 0.03, g) * (1.0 - smoothstep(0.03, 0.09, g)) * fac * 0.45;  // reflet qui glisse
	col *= mix(0.62, 1.08, fac);
	col = mix(col, cF, smoothstep(uLen - 0.07, uLen, vS) * uFront);                   // front d'allumage
	gl_FragColor = vec4(col * uK, 1.0);
}`;
const FS_ENV = /* glsl */ `
uniform float uLen; uniform float uK; uniform vec3 cL;
varying float vS; varying float vF; varying vec3 vN; varying vec3 vV;
void main() {
	if (vS > uLen) discard;
	float f = 1.0 - abs(dot(normalize(vN), normalize(vV)));
	gl_FragColor = vec4(cL * uK, (pow(f, 1.5) * 0.7 + 0.1) * uK);
}`;
const matLame = () => new THREE.ShaderMaterial({vertexShader: VS_LAME, fragmentShader: FS_LAME, toneMapped: false, fog: false, side: THREE.DoubleSide,
	uniforms: {uB: {value: texBruit()}, uT: {value: 0}, uLen: {value: 1}, uK: {value: 1}, uFront: {value: 0}, uL: {value: 3.7},
		cC: {value: new THREE.Vector3()}, cM: {value: new THREE.Vector3()}, cL: {value: new THREE.Vector3()}, cD: {value: new THREE.Vector3()}, cF: {value: new THREE.Vector3()}}});
const matEnv = () => new THREE.ShaderMaterial({vertexShader: VS_LAME, fragmentShader: FS_ENV, toneMapped: false, fog: false, transparent: true, depthWrite: false, side: THREE.FrontSide, ...ADDITIF,
	uniforms: {uLen: {value: 1}, uK: {value: 1}, cL: {value: new THREE.Vector3()}}});
/** Ruban toujours face caméra entre deux points du repère local (lueur d'axe, halo). */
const VS_AXE = /* glsl */ `
uniform vec3 uA; uniform vec3 uB2; uniform float uW; uniform float uX;
varying vec2 vQ; varying float vL;
void main() {
	vec3 a = (modelMatrix * vec4(uA, 1.0)).xyz, b = (modelMatrix * vec4(uB2, 1.0)).xyz;
	vec3 ax = b - a; float l = max(length(ax), 1e-4); ax /= l;
	float sc = length(modelMatrix[0].xyz), ext = uX * sc;
	vec3 p = mix(a - ax * ext, b + ax * ext, position.y);
	vec3 tc = normalize(cameraPosition - p); vec3 sd = cross(ax, tc);
	sd = length(sd) < 1e-3 ? vec3(1.0, 0.0, 0.0) : normalize(sd);
	p += sd * position.x * uW * sc;
	vQ = vec2(position.x, position.y * (l + 2.0 * ext) - ext); vL = l;
	gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`;
const FS_AXE = /* glsl */ `
uniform vec3 uC; uniform float uO; uniform float uDur; uniform float uX;
varying vec2 vQ; varying float vL;
void main() {
	float bout = smoothstep(-uX, 0.0, vQ.y) * (1.0 - smoothstep(vL - uX * 0.3, vL + uX, vQ.y));
	float eff = 1.0 - 0.55 * clamp(vQ.y / vL, 0.0, 1.0);
	float a = exp(-vQ.x * vQ.x * uDur / (eff * eff)) * bout;
	gl_FragColor = vec4(uC * uO, a * uO);
}`;
const PLAN_AXE = new THREE.PlaneGeometry(2, 1, 1, 8).translate(0, 0.5, 0);
const matAxe = (w: number, dur: number, x: number) => new THREE.ShaderMaterial({vertexShader: VS_AXE, fragmentShader: FS_AXE, toneMapped: false, fog: false, transparent: true, depthWrite: false, side: THREE.DoubleSide, ...ADDITIF,
	uniforms: {uA: {value: new THREE.Vector3()}, uB2: {value: new THREE.Vector3(0, 1, 0)}, uW: {value: w}, uX: {value: x}, uC: {value: new THREE.Color()}, uO: {value: 1}, uDur: {value: dur}}});
/** Étoile face caméra (éclat du bris, flash). */
const VS_FACE = /* glsl */ `
uniform float uS; varying vec2 vQ;
void main() {
	vec3 c = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; float sc = length(modelMatrix[0].xyz);
	vec3 R = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), U = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
	vQ = position.xy * 2.0; gl_Position = projectionMatrix * viewMatrix * vec4(c + (R * position.x + U * position.y) * uS * sc, 1.0);
}`;
const FS_FACE = /* glsl */ `
uniform vec3 uC; uniform float uO; varying vec2 vQ;
void main() {
	vec2 q = vQ; float r = length(q);
	float a = exp(-r * r * 22.0) * 1.4 + exp(-abs(q.x) * 60.0) * exp(-abs(q.y) * 2.8) + exp(-abs(q.y) * 60.0) * exp(-abs(q.x) * 2.8);
	a *= 1.0 - smoothstep(0.7, 1.0, r);
	gl_FragColor = vec4(uC * uO, a * uO);
}`;
const PLAN_FACE = new THREE.PlaneGeometry(1, 1);
const matFace = () => new THREE.ShaderMaterial({vertexShader: VS_FACE, fragmentShader: FS_FACE, toneMapped: false, fog: false, transparent: true, depthWrite: false, ...ADDITIF,
	uniforms: {uS: {value: 1}, uC: {value: new THREE.Color()}, uO: {value: 1}}});
/** Paillettes d'or qui tombent (points) : position locale de départ + chute calculée EN MONDE dans le shader (gravité vers −y monde). */
const VS_PAIL = /* glsl */ `
attribute float aT; attribute float aR; uniform float uEch;
varying float vA; varying float vR;
void main() {
	vec4 w = modelMatrix * vec4(position, 1.0);
	float t = aT;
	vec3 d = vec3(sin(aR * 31.0), 0.0, cos(aR * 17.0)) * 0.9;
	w.xyz += d * t + vec3(0.0, 0.7 * t - 7.5 * t * t, 0.0) + vec3(sin(t * 7.0 + aR * 9.0), 0.0, cos(t * 6.0 + aR * 5.0)) * 0.12 * t;
	vA = t < 0.0 ? 0.0 : (1.0 - smoothstep(1.0, 1.5, t)); vR = aR;
	vec4 mv = viewMatrix * w;
	gl_PointSize = (0.055 + 0.05 * fract(aR * 13.0)) * uEch / max(-mv.z, 0.1);
	gl_Position = projectionMatrix * mv;
}`;
const FS_PAIL = /* glsl */ `
uniform float uT; varying float vA; varying float vR;
void main() {
	vec2 q = gl_PointCoord * 2.0 - 1.0;
	float sp = sin(uT * (9.0 + vR * 8.0) + vR * 40.0);
	float a = 1.0 - smoothstep(0.75, 1.0, abs(q.x) * (0.6 + 0.4 * abs(sp)) + abs(q.y));
	if (a * vA < 0.01) discard;
	vec3 c = mix(vec3(0.7, 0.42, 0.08), vec3(2.2, 1.7, 0.7), 0.5 + 0.5 * sp);
	gl_FragColor = vec4(c, a * vA);
}`;

// ---------------------------------------------------------------- API
export type SabreProps = {
	couleur?: CouleurSabre;
	/** 0…1 : part de la lame allumée, de la garde à la pointe (front clair tant que < 1) */ allume?: number;
	/** s : pulsation, énergie qui file, scintillement (temps du plan) */ age?: number;
	/** 0…1 : vibration rapide + traction vers `tire` (jusqu'à 30°) */ tremble?: number;
	/** direction MONDE vers laquelle la pointe tire (ex. vers le directeur) ; absent = vibration seule */ tire?: V3;
	/** 0…1 : couche d'or peinte, de la garde à la pointe */ peinture?: number;
	/** 0…1 : la peinture s'écaille (éclats qui tombent en paillettes, le rouge luit dessous) */ ecaille?: number;
	/** durée (s) de la montée d'`ecaille` de 0 à 1 (vitesse de chute des éclats) et s écoulées depuis qu'elle ne monte plus */ dureeEcaille?: number; apresEcaille?: number;
	/** lame brisée net à `casseS` (0…1) ; `casseAge` = s depuis le bris (la moitié haute part en tournoyant pendant ~0,7 s) */ casse?: boolean; casseS?: number; casseAge?: number;
	/** 0…1 : lame emmaillotée dans un chiffon depuis la garde (la couleur brille à travers) */ chiffon?: number;
	/** s depuis qu'on l'a fait chanter (ondes de sa couleur, vibration) ; < 0 ou absent = rien */ chant?: number;
	/** lumière ponctuelle de la couleur (≤ 18 près d'un visage), ombres portées */ lumiere?: number; ombre?: boolean;
	/** sans halo large ni ondes (lointain, lames multiples) */ sobre?: boolean;
	cadre?: "main" | "lame"; angle?: number; roule?: number; tourne?: number; long?: number; garniture?: Garniture;
	/** poignée et garde seulement (lame rentrée dans le fourreau : à utiliser avec `FourreauSabre garni`) */ sansLame?: boolean;
};
/** Longueur de la lame (garde → pointe) et repères de prise (cadre "lame") : `paume` = main principale, `paume2` = seconde main (prise à deux mains). */
export const PRISE_SABRE = {garde: 0.55, paume: -0.55, paume2: -1.3, pommeau: -1.7};
export const longueurSabre = (long = 1) => FORME(long).L;
/** Repère monde de la lame (garde à l'origine, lame vers +y, tranchant +z) depuis le repère de la main (`repereMain4(propsVif(…), -1)`). */
export const repereSabre = (mMain: THREE.Matrix4, angle = 25, roule = 0, tourne = 0) => mMain.clone().multiply(matriceLameDansMain(angle, roule, tourne));
/** Point monde le long de la lame (s 0 garde … 1 pointe, sur l'axe), utile pour viser une caméra ou poser un choc. */
export const pointSabre = (mMain: THREE.Matrix4, s: number, angle = 25, roule = 0, tourne = 0, long = 1): V3 => {
	const F = FORME(long), p = pointLame(F, s, 0.5, 0); return new THREE.Vector3(...p).applyMatrix4(repereSabre(mMain, angle, roule, tourne)).toArray() as V3;
};

/** Sabre couleur de l'âme. Voir l'en-tête du fichier ; en `objetD` d'un Perso4 (cadre "main") ou posé par une matrice (cadre "lame"). */
export const SabreAme: React.FC<SabreProps> = (p) => {
	const {couleur = "eteint", age = 0, cadre = "main", angle = 25, roule = 0, tourne = 0, long = 1, garniture = "yuna", sobre = false, ombre = false} = p;
	const allume = couleur === "eteint" ? 0 : cl(p.allume ?? 1, 0, 1);
	const peinture = cl(p.peinture ?? 0, 0, 1), ecaille = cl(p.ecaille ?? 0, 0, 1), chiffon = cl(p.chiffon ?? 0, 0, 1);
	const chant = p.chant ?? -1, chantK = chant >= 0 ? Math.exp(-chant * 2.2) : 0;
	const tremble = cl((p.tremble ?? 0) + 0.35 * chantK, 0, 1.5);
	const F = FORME(long), pal = couleur === "eteint" ? null : PAL_SABRE[couleur];
	const casse = !!p.casse, sc = p.casseS ?? 0.5, ca = p.casseAge ?? 9;
	const {camera, size} = useThree();
	const M = useMemo(() => ({acier: matAcier(), lame: matLame(), env: matEnv(), peint: matPeinture(), axe: matAxe(0.035, 1.8, 0.12), haloM: matAxe(0.42, 2.6, 0.5), haloL: matAxe(1.05, 2.2, 1.0),
		etoile: matFace(), pail: new THREE.ShaderMaterial({vertexShader: VS_PAIL, fragmentShader: FS_PAIL, toneMapped: false, fog: false, transparent: true, depthWrite: false, uniforms: {uEch: {value: 900}, uT: {value: 0}}}),
		chiffon: new THREE.MeshStandardMaterial({color: "#cfc3ac", roughness: 1, emissive: "#ffffff", emissiveIntensity: 0, map: texChiffon(), emissiveMap: texChiffon()})}), []);
	const G = useMemo(() => {
		const bas = casse ? sc : 1;
		const pail = new THREE.BufferGeometry(), L = eclats().liste, r = alea(9);
		const pos: number[] = [], aT: number[] = [], aR: number[] = [];
		for (const e of L) for (let k = 0; k < 3; k++) {const pt = pointLame(F, Math.min(e.s, 0.97), e.f, (k % 2 ? 1 : -1) * 1.15); pos.push(pt[0], pt[1], pt[2]); aT.push(-1); aR.push(r());}
		pail.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); pail.setAttribute("aT", new THREE.Float32BufferAttribute(aT, 1)); pail.setAttribute("aR", new THREE.Float32BufferAttribute(aR, 1));
		// peinture et chiffon : copies propres à ce sabre (leur drawRange change d'un sabre à l'autre dans la même image)
		// acier et lumière : copies propres (drawRange) sur LES MÊMES sommets ; loin de l'origine (x 44 000) une couche « gonflée » de
		// quelques centièmes se bat en profondeur avec l'acier (précision float32) : l'acier ne se dessine que sur la partie éteinte
		return {lame: geoLame(F, 0, bas, 1, 1, false, casse).clone(), lum: geoLame(F, 0, bas, 1, 1, false, casse).clone(), env: geoLame(F, 0, bas, 1.3, 2.4, false, casse), peint: geoLame(F, 0, bas, 1.06, 1.6, false, casse).clone(),
			haut: geoLame(F, sc, 1, 1, 1, true, false), hautEnv: geoLame(F, sc, 1, 1.3, 2.4, true, false), pail, chiffon: geoChiffon(F).clone()};
	}, [long, casse, sc]);
	const piv = useRef<THREE.Group>(null);
	// ---------------- traction vers `tire` + vibration : rotation autour de la paume, calculée en monde à chaque image
	const tireV = p.tire;
	useFrame(() => {
		const g = piv.current; if (!g) return;
		const vib = new THREE.Quaternion().setFromEuler(new THREE.Euler(rad(tremble * 2.2 * Math.sin(age * 61 + 0.7)), rad(tremble * 1.2 * Math.sin(age * 47)), rad(tremble * 2.6 * Math.sin(age * 73))));
		let trac = new THREE.Quaternion();
		if (tireV && tremble > 0.001 && g.parent) {
			g.parent.updateWorldMatrix(true, false);
			const qp = new THREE.Quaternion(); g.parent.getWorldQuaternion(qp);
			const d = new THREE.Vector3(...tireV).normalize().applyQuaternion(qp.invert());
			// axe de la lame dans le repère du pivot : +y (cadre lame) ; vers la cible, au plus 30° × tremble
			const full = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
			const ang = 2 * Math.acos(cl(Math.abs(full.w), 0, 1)), max = rad(30) * Math.min(1, tremble);
			trac = new THREE.Quaternion().slerp(full, ang > 1e-4 ? Math.min(1, max / ang) : 0);
		}
		g.quaternion.copy(trac.multiply(vib));
	});
	// ---------------- intensités
	const pul = 1 + 0.05 * Math.sin(age * 6.3) + 0.03 * Math.sin(age * 15.1) + 0.25 * chantK * Math.sin(age * 40);
	const couvre = peinture * (1 - ecaille);                     // part de la lame cachée sous l'or
	const voile = 1 - 0.6 * chiffon;                             // le chiffon étouffe le halo
	const vis = allume * (1 - couvre) * voile;                   // lumière de couleur qui sort
	const L = F.L, yLen = L * allume * (casse ? Math.min(1, sc / Math.max(allume, 1e-3)) : 1);
	const front = allume > 0 && allume < 0.999 ? 1 : 0;
	if (pal) {
		const u = M.lame.uniforms;
		u.uT.value = age; u.uLen.value = allume * 1.001; u.uK.value = pul; u.uFront.value = front; u.uL.value = L;
		(u.cC.value as THREE.Vector3).set(...pal.coeur); (u.cM.value as THREE.Vector3).set(...pal.corps); (u.cL.value as THREE.Vector3).set(...pal.lisere); (u.cD.value as THREE.Vector3).set(...pal.dos); (u.cF.value as THREE.Vector3).set(...pal.front);
		M.env.uniforms.uLen.value = allume; M.env.uniforms.uK.value = 0.5 * vis * pul; (M.env.uniforms.cL.value as THREE.Vector3).set(...pal.env);
		const zA = pointLame(F, 0.02, 0.55, 0), zB = pointLame(F, Math.max(0.03, Math.min(allume, casse ? sc : 1) * 0.985), 0.45, 0);
		for (const [m, o, c] of [[M.axe, 0.55, pal.axe], [M.haloM, 0.3, pal.haloM], [M.haloL, sobre ? 0 : 0.14, pal.haloL]] as [THREE.ShaderMaterial, number, string][]) {
			m.uniforms.uA.value.set(...zA); m.uniforms.uB2.value.set(...zB); m.uniforms.uO.value = o * vis * pul; (m.uniforms.uC.value as THREE.Color).set(c);
		}
	}
	// faux éclat doré de la peinture (« un peu trop brillant »)
	const eclatOr = couvre * 0.22;
	M.peint.alphaTest = Math.max(0.002, ecaille * 1.01);
	M.peint.emissiveIntensity = 0.16 + 0.1 * Math.sin(age * 3);
	M.chiffon.emissive.set(pal ? new THREE.Color(pal.lum) : new THREE.Color("#000")); M.chiffon.emissiveIntensity = pal ? 0.45 * allume * pul : 0;
	// paillettes : temps depuis le décollement de chaque éclat
	if (ecaille > 0 && peinture > 0) {
		const T = G.pail.getAttribute("aT") as THREE.BufferAttribute, liste = eclats().liste, dur = p.dureeEcaille ?? 0.8, apres = p.apresEcaille ?? 0;
		liste.forEach((e, i) => {const tt = ecaille > e.v && e.s <= peinture ? (ecaille - e.v) * dur + apres : -1; for (let k = 0; k < 3; k++) T.setX(i * 3 + k, tt - k * 0.05);});
		T.needsUpdate = true;
		M.pail.uniforms.uEch.value = size.height / (2 * Math.tan(rad((camera as THREE.PerspectiveCamera).fov ?? 40) / 2)); M.pail.uniforms.uT.value = age;
	}
	const lum = (p.lumiere ?? 14) * LUM_ECHELLE * vis * pul * (couleur === "eteint" ? 0 : 1) * (0.4 + 0.6 * allume);
	const bas = casse ? sc : 1;
	const nPeint = Math.round(Math.max(4, Math.round(44 * bas)) * Math.min(1, peinture / bas)) * PAR_ANNEAU;
	G.peint.setDrawRange(0, peinture > 0 ? nPeint : 0);
	const nAnn = Math.max(4, Math.round(44 * bas)), allumes = pal ? Math.min(nAnn, Math.floor((Math.min(allume, bas) / bas) * nAnn)) : 0;
	G.lame.setDrawRange(allumes * PAR_ANNEAU, Infinity);
	G.chiffon.setDrawRange(0, Math.round(60 * chiffon) * 60);
	M.etoile.uniforms.uS.value = 1.6 + 3 * Math.max(0, ca); M.etoile.uniforms.uO.value = 1.6 * (1 - cl(ca / 0.35, 0, 1)); (M.etoile.uniforms.uC.value as THREE.Color).set(pal ? pal.axe : "#ffffff");
	// moitié haute qui part (repère de la lame) : poussée vers le dos et le haut, tourne autour de x
	const vol = casse && ca < 0.75 ? ca : -1;
	const yS = sc * L;
	const corps = (
		<group>
			<Garde F={F} garniture={garniture} />
			{!p.sansLame && <>
				<mesh geometry={G.lame} material={M.acier} castShadow />
				{pal && allume > 0 && <mesh geometry={G.lum} material={M.lame} renderOrder={3} />}
				{pal && allume > 0 && vis > 0.01 && <mesh geometry={G.env} material={M.env} renderOrder={6} />}
				{peinture > 0 && <mesh geometry={G.peint} material={M.peint} castShadow renderOrder={4} />}
				{peinture > 0 && ecaille > 0 && <points geometry={G.pail} material={M.pail} renderOrder={12} frustumCulled={false} />}
				{pal && allume > 0 && <>
					<mesh geometry={PLAN_AXE} material={M.axe} renderOrder={7} frustumCulled={false} />
					<mesh geometry={PLAN_AXE} material={M.haloM} renderOrder={6} frustumCulled={false} />
					<mesh geometry={PLAN_AXE} material={M.haloL} renderOrder={5} frustumCulled={false} />
				</>}
				{chiffon > 0 && <mesh geometry={G.chiffon} material={M.chiffon} castShadow />}
				{/* moitié haute en vol + éclat du bris */}
				{vol >= 0 && <group position={[0, yS + 1.6 * vol - 3.2 * vol * vol, -2.2 * vol]} rotation={[-9 * vol, 0, 1.5 * vol]}>
					<group position={[0, -yS, 0]}>
						<mesh geometry={G.haut} material={M.acier} />
						{pal && allume > sc && <><mesh geometry={G.haut} material={M.lame} renderOrder={3} /><mesh geometry={G.hautEnv} material={M.env} renderOrder={6} /></>}
					</group>
				</group>}
				{casse && ca >= 0 && ca < 0.35 && <>
					<mesh geometry={PLAN_FACE} material={M.etoile} position={[0, yS, 0]} renderOrder={11} frustumCulled={false} />
					<Etincelles p={[0, yS, 0]} age={ca} mode="eclat" n={50} rayon={1.2} taille={0.12} force={2} c={pal ? pal.etinc : "#fff0d0"} duree={0.6} graine={5} />
				</>}
			</>}
			{chant >= 0 && pal && !sobre && <OndeSon p={pointLame(F, 0.5, 0.5, 0)} age={chant} c={pal.axe} n={3} r={2.4} pas={0.18} duree={0.8} force={0.9} />}
			{lum > 0.05 && <pointLight position={pointLame(F, 0.4 * Math.min(1, allume) * bas + 0.05, 0.5, 0)} color={pal?.lum ?? "#ffffff"} intensity={lum} distance={LUM_PORTEE} decay={2} castShadow={ombre} shadow-mapSize-width={512} shadow-mapSize-height={512} shadow-bias={-0.004} />}
			{lum > 0.05 && allume > 0.5 && <pointLight position={pointLame(F, 0.85 * bas, 0.5, 0)} color={pal?.lum ?? "#ffffff"} intensity={lum * 0.45} distance={LUM_PORTEE * 0.8} decay={2} />}
			{eclatOr > 0.01 && <pointLight position={pointLame(F, 0.5, 0.5, 0)} color="#ffc860" intensity={(p.lumiere ?? 14) * LUM_ECHELLE * eclatOr * 0.6} distance={5} decay={2} />}
		</group>
	);
	const lame = <group ref={piv}><group scale={1}>{corps}</group></group>;
	if (cadre === "lame") return <group rotation={[0, rad(roule), 0]}>{lame}</group>;
	// cadre main : rotations d'EpeeLumiere, pivot (traction) à la paume
	return <group rotation={[0, rad(tourne), 0]}><group rotation={[rad(90 + angle), 0, 0]}><group rotation={[0, rad(roule), 0]}><group ref={piv}><group position={[0, PRISE_SABRE.garde, 0]}>{corps}</group></group></group></group></group>;
};

// ---------------------------------------------------------------- garde, poignée, pommeau
const Garde: React.FC<{F: Forme; garniture: Garniture}> = ({F, garniture}) => {
	const g = GARN[garniture], R = 0.42 * (F.L / 3.1);
	const tsuba = mStd(g.tsuba, 0.42, g.metal, 0.6), bord = mStd(g.bord, 0.3, 0.8, 0.8), fer = mStd("#24222a", 0.45, 0.6, 0.5);
	const tsuka = useMemo(() => {const gg = new THREE.CylinderGeometry(1, 1, 1, 12, 1); gg.scale(0.1, 1, 0.13); return gg;}, []);
	return (
		<group>
			{/* habaki (collier de la lame), seppa, tsuba ajourée et son liseré */}
			<mesh material={bord} position={[0, 0.11, -0.005]} castShadow><boxGeometry args={[0.13, 0.22, F.w0 + 0.05]} /></mesh>
			<mesh material={bord} position={[0, 0.01, 0]}><cylinderGeometry args={[0.2, 0.2, 0.03, 16]} /></mesh>
			<mesh geometry={geoTsuba(R)} material={tsuba} position={[0, -0.04, 0]} castShadow />
			<mesh material={bord} position={[0, -0.04, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[R, 0.028, 5, 32]} /></mesh>
			<mesh material={bord} position={[0, -0.095, 0]}><cylinderGeometry args={[0.2, 0.2, 0.03, 16]} /></mesh>
			{/* fuchi, poignée tressée, kashira */}
			<mesh material={fer} position={[0, -0.16, 0]} scale={[0.115, 0.1, 0.15]}><cylinderGeometry args={[1, 1, 1, 12]} /></mesh>
			<mesh geometry={tsuka} material={mTresse(g.ito, g.same)} position={[0, -0.91, 0]} scale={[1, 1.44, 1]} castShadow />
			<mesh material={fer} position={[0, -1.68, 0]} scale={[0.112, 0.12, 0.145]}><cylinderGeometry args={[1, 0.85, 1, 12]} /></mesh>
			<mesh material={bord} position={[0, -1.75, 0]} scale={[0.095, 0.03, 0.125]}><cylinderGeometry args={[0.85, 0.6, 1, 12]} /></mesh>
		</group>
	);
};

// ---------------------------------------------------------------- chiffon
let TEX_CHIFFON: THREE.Texture | null = null;
const texChiffon = () => {
	if (TEX_CHIFFON) return TEX_CHIFFON;
	TEX_CHIFFON = toileT(128, 256, (g, r) => {
		g.fillStyle = "#d8ccb4"; g.fillRect(0, 0, 128, 256);
		for (let y = 0; y < 256; y += 3) {g.fillStyle = `rgba(0,0,0,${0.03 + r() * 0.04})`; g.fillRect(0, y, 128, 1);}
		for (let k = 0; k < 9; k++) {const y = k * 29 + r() * 8; g.fillStyle = "rgba(60,40,20,0.35)"; g.fillRect(0, y, 128, 3); g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(0, y + 3, 128, 2);}
		for (let i = 0; i < 12; i++) {g.fillStyle = `rgba(90,60,30,${0.06 + r() * 0.1})`; g.beginPath(); g.ellipse(r() * 128, r() * 256, 8 + r() * 20, 4 + r() * 10, r() * 3, 0, 7); g.fill();}
	}, 13);
	TEX_CHIFFON.wrapS = TEX_CHIFFON.wrapT = THREE.RepeatWrapping; return TEX_CHIFFON;
};
/** Bandes de chiffon enroulées en spirale autour de la lame (de la garde à la pointe ; `chiffon` coupe par drawRange). */
const geoChiffon = (F: Forme) => {
	const k = `chiffon${F.L}`; let g = memoG.get(k); if (g) return g;
	const N = 60, M = 10, pos: number[] = [], uv: number[] = [];
	const P = (i: number, j: number) => {
		const s = 0.03 + 0.95 * (i / N), th = (j / M) * Math.PI * 2, c = pointLame(F, s, 0.45, 0), w = (F.w0 + (F.w1 - F.w0) * s) * (s > 0.86 ? 1 - (s - 0.86) * 4 : 1);
		const bosse = 1 + 0.22 * Math.pow(Math.abs(Math.sin(Math.PI * (s * F.L / 0.32) + th * 0.5)), 3);
		return [c[0] + Math.cos(th) * (0.07 + F.t0 * 0.5) * bosse * 1.2, c[1], c[2] + Math.sin(th) * (w * 0.62 + 0.05) * bosse];
	};
	for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
		const a = P(i, j), b = P(i, j + 1), c = P(i + 1, j + 1), d = P(i + 1, j), ua = [j / M, i / N * 6], ub = [(j + 1) / M, i / N * 6], uc = [(j + 1) / M, (i + 1) / N * 6], ud = [j / M, (i + 1) / N * 6];
		for (const [q, u] of [[a, ua], [c, uc], [b, ub], [a, ua], [d, ud], [c, uc]] as [number[], number[]][]) {pos.push(...q); uv.push(...u);}
	}
	g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
	g.computeVertexNormals(); g.userData.parAnneau = M * 6; g.userData.N = N; memoG.set(k, g); return g;
};

// ---------------------------------------------------------------- lame nue (forge)
let MAT_ACIER_PARTAGE: THREE.MeshStandardMaterial | null = null;
/** Lame nue d'acier, sans monture (râtelier de la forge, lame en cours) : soie brute et collier ; repère de la lame (garde à
 *  l'origine, pointe vers +y, tranchant +z), soie vers −y. */
export const LameNue: React.FC<{long?: number}> = ({long = 1}) => {
	const F = FORME(long);
	if (!MAT_ACIER_PARTAGE) MAT_ACIER_PARTAGE = matAcier();
	return <group>
		<mesh geometry={geoLame(F, 0, 1)} material={MAT_ACIER_PARTAGE} castShadow />
		<mesh material={mStd("#3a302c", 0.9, 0.3)} position={[0, -0.5 * long, -0.02]} castShadow><boxGeometry args={[0.07 * long, 1.0 * long, 0.2 * long]} /></mesh>
		<mesh material={mStd("#a8823a", 0.35, 0.75, 0.6)} position={[0, 0.06, -0.005]}><boxGeometry args={[0.12 * long, 0.14, F.w0 + 0.04]} /></mesh>
	</group>;
};

// ---------------------------------------------------------------- moitié seule, fourreau, choc
/** Moitié haute d'une lame brisée, seule (repère de la lame : origine = point de bris, pointe vers +y, tranchant +z) : à planter au sol
 *  par une matrice ou un groupe (`rotation`, `position`) ; mêmes couleurs que `SabreAme`. */
export const MoitieSabre: React.FC<{couleur?: CouleurSabre; allume?: number; casseS?: number; long?: number; age?: number; lumiere?: number}> = ({couleur = "or", allume = 1, casseS = 0.5, long = 1, age = 0, lumiere = 6}) => {
	const F = FORME(long), pal = couleur === "eteint" ? null : PAL_SABRE[couleur];
	const M = useMemo(() => ({acier: matAcier(), lame: matLame(), env: matEnv()}), []);
	const geo = geoLame(F, casseS, 1, 1, 1, true, false), env = geoLame(F, casseS, 1, 1.3, 2.4, true, false);
	if (pal) {
		const u = M.lame.uniforms; u.uT.value = age; u.uLen.value = allume > 0 ? 1.01 : 0; u.uK.value = 0.85; u.uFront.value = 0; u.uL.value = F.L;
		(u.cC.value as THREE.Vector3).set(...pal.coeur); (u.cM.value as THREE.Vector3).set(...pal.corps); (u.cL.value as THREE.Vector3).set(...pal.lisere); (u.cD.value as THREE.Vector3).set(...pal.dos); (u.cF.value as THREE.Vector3).set(...pal.front);
		M.env.uniforms.uLen.value = 1.01; M.env.uniforms.uK.value = 0.35 * allume; (M.env.uniforms.cL.value as THREE.Vector3).set(...pal.env);
	}
	const y0 = casseS * F.L;
	return <group position={[0, -y0, 0]}>
		<mesh geometry={geo} material={M.acier} castShadow />
		{pal && allume > 0 && <><mesh geometry={geo} material={M.lame} renderOrder={3} /><mesh geometry={env} material={M.env} renderOrder={6} /></>}
		{pal && allume > 0 && lumiere > 0 && <pointLight position={pointLame(F, (1 + casseS) / 2, 0.5, 0)} color={pal.lum} intensity={lumiere * allume} distance={10} decay={2} />}
	</group>;
};

/** Fourreau (saya) laqué noir, courbe comme la lame : embouchure de corne à l'origine, fourreau vers +y, tranchant +z ; `garni` = le
 *  sabre est dedans (garde et poignée dépassent vers −y) ; `garniture` du sabre ; `cordon` = couleur du cordon (sageo). */
export const FourreauSabre: React.FC<{garni?: boolean; garniture?: Garniture; long?: number; laque?: string; cordon?: string}> = ({garni = true, garniture = "yuna", long = 1, laque, cordon}) => {
	const gn = GARN[garniture];
	const F = FORME(long);
	const geo = useMemo(() => {
		const k = `saya${F.L}`; const c = memoG.get(k); if (c) return c;
		const N = 40, Mm = 12, pos: number[] = [];
		const P = (i: number, j: number) => {const s = -0.01 + 1.06 * (i / N), th = (j / Mm) * Math.PI * 2, cc = pointLame(F, Math.min(s, 0.995), 0.45, 0), w = F.w0 + (F.w1 - F.w0) * Math.min(1, s), fin = s > 0.97 ? Math.max(0.25, 1 - (s - 0.97) * 14) : 1;
			const ccTip = s > 0.995 ? [cc[0], cc[1] + (s - 0.995) * F.L, cc[2]] : cc;
			return [ccTip[0] + Math.cos(th) * (F.t0 * 0.5 + 0.06) * fin, ccTip[1], ccTip[2] + Math.sin(th) * (w * 0.5 + 0.06) * fin];};
		for (let i = 0; i < N; i++) for (let j = 0; j < Mm; j++) {const a = P(i, j), b = P(i, j + 1), c2 = P(i + 1, j + 1), d = P(i + 1, j); for (const q of [a, c2, b, a, d, c2]) pos.push(...q);}
		const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); memoG.set(k, g); return g;
	}, [long]);
	const laqueM = mStd(laque ?? gn.laque, gn.brillant, 0.1, 0.7), corne = mStd("#e8e0cc", 0.4), cord = mStd(cordon ?? gn.cordon, 0.85);
	const bout = pointLame(F, 1, 0.45, 0);
	return (
		<group>
			<mesh geometry={geo} material={laqueM} castShadow receiveShadow />
			{/* embouchure (koiguchi) de corne, bouton du cordon (kurigata), cordon noué, embout (kojiri) */}
			<mesh material={corne} position={[0, 0.06, 0]} scale={[F.t0 * 0.5 + 0.075, 0.12, F.w0 * 0.5 + 0.075]}><cylinderGeometry args={[1, 1, 1, 12]} /></mesh>
			<mesh material={laqueM} position={[F.t0 * 0.5 + 0.08, 0.55, 0]} scale={[0.08, 0.14, 0.08]}><sphereGeometry args={[1, 8, 6]} /></mesh>
			{[0.48, 0.62].map((y) => <mesh key={y} material={cord} position={[0, y, -0.01]} rotation={[Math.PI / 2, 0, 0]} scale={[F.t0 * 0.5 + 0.08, F.w0 * 0.5 + 0.08, 1]}><torusGeometry args={[1, 0.18, 5, 14]} /></mesh>)}
			<mesh material={cord} position={[F.t0 * 0.5 + 0.12, 0.3, 0.05]} rotation={[0, 0, 0.3]} scale={[0.035, 0.5, 0.035]}><cylinderGeometry args={[1, 1, 1, 5]} /></mesh>
			<mesh material={corne} position={[bout[0], bout[1] + 0.12, bout[2]]} scale={[0.065, 0.12, 0.12]}><sphereGeometry args={[1, 10, 6]} /></mesh>
			{garni && <group position={[0, 0.01, 0]}><SabreAme cadre="lame" couleur="eteint" garniture={garniture} long={long} sansLame /></group>}
		</group>
	);
};
/** Fourreau porté à la hanche gauche (`extraBassin` d'un Perso4) : poignée vers l'avant et un peu en haut, pointe vers l'arrière, tranchant en haut. */
export const FOURREAU_HANCHE = {p: [1.18, 2.15, 0.35] as V3, r: [rad(-108), rad(-6), rad(4)] as V3};
export const FourreauHanche: React.FC<React.ComponentProps<typeof FourreauSabre>> = (p) => (
	<group position={FOURREAU_HANCHE.p} rotation={FOURREAU_HANCHE.r}><FourreauSabre {...p} /></group>
);

/** Choc de deux lames (en monde) : étincelles de la couleur, éclat en étoile, anneau, flash de lumière ; `age` s depuis le choc. */
export const ChocLames: React.FC<{p: V3; age: number; couleur?: CouleurSabre; force?: number; lumiere?: number; graine?: number}> = ({p, age, couleur = "or", force = 1, lumiere = 18, graine = 3}) => {
	const pal = couleur === "eteint" ? null : PAL_SABRE[couleur];
	if (age < 0 || age > 1.2) return null;
	const c = pal?.etinc ?? "#fff0d8";
	const fl = Math.exp(-age * 14) * (1 - Math.exp(-age * 80 - 0.2));
	return (
		<group>
			<Etincelles p={p} age={age} mode="eclat" n={Math.round(70 * force)} rayon={1.6 * force} taille={0.13} force={2.4} c={c} duree={0.75} graine={graine} />
			<EclairClaque p={p} age={age} taille={2.6 * force} c={pal?.axe ?? "#fff6e0"} />
			<OndeSon p={p} age={age} c={pal?.axe ?? "#ffffff"} n={1} r={1.8 * force} duree={0.35} force={1.2} fente={0} />
			{fl > 0.01 && <pointLight position={p} color={pal?.lum ?? "#ffffff"} intensity={lumiere * fl * force} distance={14} decay={2} />}
		</group>
	);
};

// ---------------------------------------------------------------- prise à deux mains
/** Angles du bras gauche (`brasG` [lever, écart, coude]) qui posent la paume gauche sur la poignée, sous la main droite
 *  (`PRISE_SABRE.paume2`), pour un personnage dont le bras droit tient le sabre (props complètes, `propsVif` compris).
 *  Recherche par grille puis affinage (~1 000 évaluations de `repereMain4`, quelques ms). Renvoie aussi l'écart restant (unités). */
export const priseDeuxMains = (p: Perso4Props, angle = 25, roule = 0, tourne = 0): {brasG: [number, number, number]; ecart: number} => {
	const cible = new THREE.Vector3(0, PRISE_SABRE.paume2, 0).applyMatrix4(repereSabre(repereMain4(p, -1), angle, roule, tourne));
	const o = new THREE.Vector3();
	const err = (a: number, b: number, c: number) => {const m = repereMain4({...p, a: {...(p.a ?? {}), brasG: [a, b, c]}}, 1); o.setFromMatrixPosition(m); return o.distanceTo(cible);};
	let best = {a: 40, b: 0, c: 40, e: 1e9};
	for (let a = -40; a <= 200; a += 20) for (let b = -80; b <= 60; b += 20) for (let c = 0; c <= 150; c += 25) {const e = err(a, b, c); if (e < best.e) best = {a, b, c, e};}
	for (const pas of [10, 4, 1.5]) {
		const b0 = {...best};
		for (let da = -2; da <= 2; da++) for (let db = -2; db <= 2; db++) for (let dc = -2; dc <= 2; dc++) {const a = b0.a + da * pas, b = b0.b + db * pas, c = Math.max(0, b0.c + dc * pas), e = err(a, b, c); if (e < best.e) best = {a, b, c, e};}
	}
	return {brasG: [best.a, best.b, best.c], ecart: best.e};
};
