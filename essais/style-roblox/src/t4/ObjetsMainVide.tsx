// Objets de « La main vide » (a54, Anime Cube, 22/12/2026 ; script : episodes/a54-main-vide/script.md) :
//  - `Carnet`        : vieux carnet de cuir de Nao, colonne de noms manuscrits avec un petit trait devant chacun ; `barres` = les noms
//                      se barrent un à un (fin de la vidéo) ; `ouvert` 0…1.
//  - `PlaquesTirage` : deux stèles de pierre claire côte à côte, noms gravés (« ELI », « NAO ») qui s'allument (`allume` 0…1).
//  - `Lumieres47`    : 47 boules de lumière (une couleur par pouvoir) avec halo et traîne : `spirale`, `hesite`, `traverse`, `plonge`.
//  - `Lueurs`        : halos instanciés face caméra (un seul maillage, shader additif ou alpha) ; `Flocons` (neige, feuilles qui tombent).
//  - `Baton` (bibliothèque, réexporté) ; la bougie est `BougieC` de LieuChaumiere (réexportée).
// Aucune géométrie, matière ni texture n'est créée dans le corps d'un rendu (caches au niveau du module, `useMemo`).
import React, {useEffect, useLayoutEffect, useMemo, useRef} from "react";
import * as THREE from "three";
import type {V3} from "./Decor4";
import {alea} from "./Tex4";
import {normale} from "./Mat4";

export {Baton} from "../../../../bibliotheque/three/armes/Baton";
export {BougieC} from "./LieuChaumiere";

const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lis = (k: number) => {const x = cl(k); return x * x * (3 - 2 * x);};
const fr = (x: number) => x - Math.floor(x);
const h1 = (i: number, s = 1) => fr(Math.sin(i * 12.9898 + s * 78.233) * 43758.5453);
const cacheM = new Map<string, THREE.Material>();
const memoM = <T extends THREE.Material>(k: string, f: () => T): T => {let m = cacheM.get(k); if (!m) {m = f(); cacheM.set(k, m);} return m as T;};
const cacheG = new Map<string, THREE.BufferGeometry>();
const memoG = <T extends THREE.BufferGeometry>(k: string, f: () => T): T => {let g = cacheG.get(k); if (!g) {g = f(); cacheG.set(k, g);} return g as T;};
const cacheT = new Map<string, THREE.Texture>();
const memoT = (k: string, f: () => THREE.Texture) => {let t = cacheT.get(k); if (!t) {t = f(); cacheT.set(k, t);} return t;};
const toile = (W: number, H: number) => {const c = document.createElement("canvas"); c.width = W; c.height = H; return c;};
const texDe = (c: HTMLCanvasElement, srgb = true) => {const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;};

// ================================================================ halos instanciés face caméra
const VS_LUEUR = `
attribute vec3 iPos; attribute vec4 iCol; attribute float iTaille;
varying vec2 vUv; varying vec4 vCol;
void main() {
	vUv = uv; vCol = iCol;
	vec4 mv = modelViewMatrix * vec4(iPos, 1.0);
	mv.xy += position.xy * iTaille;
	gl_Position = projectionMatrix * mv;
}`;
const FS_LUEUR = `
uniform float uDur; uniform float uCoeur;
varying vec2 vUv; varying vec4 vCol;
void main() {
	float d = length(vUv - 0.5) * 2.0;
	if (d > 1.0 || vCol.a <= 0.0) discard;
	float a = pow(1.0 - d, uDur) + uCoeur * pow(max(0.0, 1.0 - d * 2.2), 2.0);
	gl_FragColor = vec4(vCol.rgb, a * vCol.a);
}`;
/** Halos instanciés : `n` disques doux toujours face caméra, un seul maillage. `maj(pos, col, taille)` remplit les tableaux (monde
 *  du groupe parent ; `col` = r, g, b (peut dépasser 1), alpha ; `taille` = diamètre en unités) à chaque image. `melange` : additif
 *  (lumières) ou alpha (neige, feuilles). */
export const Lueurs: React.FC<{n: number; maj: (pos: Float32Array, col: Float32Array, taille: Float32Array) => void; melange?: "additif" | "alpha"; dur?: number; coeur?: number; ordre?: number}> = ({n, maj, melange = "additif", dur = 2.2, coeur = 0.6, ordre = 8}) => {
	const ref = useRef<THREE.Mesh>(null);
	const o = useMemo(() => {
		const base = new THREE.PlaneGeometry(1, 1), g = new THREE.InstancedBufferGeometry();
		g.index = base.index; g.setAttribute("position", base.getAttribute("position")); g.setAttribute("uv", base.getAttribute("uv"));
		const pos = new Float32Array(n * 3), col = new Float32Array(n * 4), taille = new Float32Array(n);
		g.setAttribute("iPos", new THREE.InstancedBufferAttribute(pos, 3)); g.setAttribute("iCol", new THREE.InstancedBufferAttribute(col, 4)); g.setAttribute("iTaille", new THREE.InstancedBufferAttribute(taille, 1));
		g.instanceCount = n;
		const m = new THREE.ShaderMaterial({vertexShader: VS_LUEUR, fragmentShader: FS_LUEUR, uniforms: {uDur: {value: dur}, uCoeur: {value: coeur}}, transparent: true, depthWrite: false,
			blending: melange === "additif" ? THREE.AdditiveBlending : THREE.NormalBlending, toneMapped: false});
		return {g, m, pos, col, taille};
	}, [n, melange, dur, coeur]);
	useEffect(() => () => {o.g.dispose(); o.m.dispose();}, [o]);
	useLayoutEffect(() => {
		maj(o.pos, o.col, o.taille);
		for (const a of ["iPos", "iCol", "iTaille"]) (o.g.getAttribute(a) as THREE.InstancedBufferAttribute).needsUpdate = true;
	});
	return <mesh ref={ref} geometry={o.g} material={o.m} frustumCulled={false} renderOrder={ordre} />;
};

/** Flocons de neige (ou feuilles mortes) qui tombent dans une boîte centrée sur `centre` (taille `etendue`), en boucle. */
export const Flocons: React.FC<{t: number; centre: V3; etendue: V3; n?: number; vitesse?: number; taille?: number; couleurs?: string[]; balance?: number; graine?: number}> = ({t, centre, etendue, n = 900, vitesse = 1.6, taille = 0.16, couleurs = ["#ffffff"], balance = 0.6, graine = 3}) => {
	const cols = useMemo(() => couleurs.map((c) => new THREE.Color(c)), [couleurs.join()]);
	const maj = (pos: Float32Array, col: Float32Array, ta: Float32Array) => {
		const [ex, ey, ez] = etendue;
		for (let i = 0; i < n; i++) {
			const a = h1(i, graine), b = h1(i, graine + 1), c = h1(i, graine + 2), v = vitesse * (0.7 + 0.6 * h1(i, graine + 3));
			const y = fr(c - (t * v) / ey) * ey;
			pos[i * 3] = centre[0] + (a - 0.5) * ex + Math.sin(t * 1.3 + i) * balance;
			pos[i * 3 + 1] = centre[1] - ey / 2 + y;
			pos[i * 3 + 2] = centre[2] + (b - 0.5) * ez + Math.cos(t * 1.1 + i * 0.7) * balance;
			const k = cols[i % cols.length]; col[i * 4] = k.r; col[i * 4 + 1] = k.g; col[i * 4 + 2] = k.b; col[i * 4 + 3] = 0.9;
			ta[i] = taille * (0.6 + 0.8 * h1(i, graine + 4));
		}
	};
	return <Lueurs n={n} maj={maj} melange="alpha" dur={1.2} coeur={0.8} ordre={3} />;
};

// ================================================================ 47 lumières
const BASE_47 = ["#ff7a1a", "#5ae6ff", "#a86aff", "#c6ffa8", "#2a86ff", "#d89a44", "#fff2d6", "#ff3446", "#36e06c", "#ffd02e", "#ff62cc", "#86f2dc", "#ff9c66", "#aebcff", "#e2ff52", "#7c5cff"];
/** Palette des 47 pouvoirs (feu orange, glace cyan, foudre violet, vent vert pâle, eau bleue, terre ocre, lumière blanche, sang, plante,
 *  or, rose, brume, braise, ciel, poison, ombre violette…), chaque teinte reprise trois fois avec un léger décalage. */
export const COULEURS_47: string[] = Array.from({length: 47}, (_, i) => {const c = new THREE.Color(BASE_47[i % 16]); c.offsetHSL(((i / 16) | 0) * 0.025 * (i % 2 ? 1 : -1), 0, ((i / 16) | 0) * 0.03); return "#" + c.getHexString();});
export type ModeL47 = "spirale" | "hesite" | "traverse" | "plonge";
/** Cibles par défaut de `plonge` : couronne de 47 poitrines à 25 du centre, à hauteur de gradins. */
const ciblesDefaut = (c: V3): V3[] => Array.from({length: 47}, (_, i) => {const a = (i / 47) * Math.PI * 2; return [c[0] + Math.sin(a) * 26, c[1] + 8 + (i % 4) * 1.4, c[2] + Math.cos(a) * 26];});
/** Position (et taille 0…1) de la lumière `i` dans un mode, pour l'avancement `k` et le temps `t` (exportée pour viser une caméra). */
export const posLumiere = (i: number, mode: ModeL47, k: number, t: number, centre: V3, cible?: V3, dir: V3 = [0, 0, -1]): {p: V3; s: number; flash: number} => {
	const g1 = h1(i, 1), g2 = h1(i, 2), g3 = h1(i, 3);
	if (mode === "spirale") {
		const u = lis((k - (i / 47) * 0.4) / 0.6), a = i * 2.39996 + u * Math.PI * 3.2 + t * 0.6, r = 0.3 + 3.6 * u * (0.75 + 0.5 * g1);
		return {p: [centre[0] + Math.cos(a) * r, centre[1] + 0.1 + 9.5 * u * (0.8 + 0.4 * g2) + Math.sin(t * 2 + i) * 0.15 * u, centre[2] + Math.sin(a) * r], s: lis(u * 6), flash: 0};
	}
	if (mode === "hesite") {
		const r = 3.0 - 1.6 * k * (0.6 + 0.4 * Math.sin(t * 2.6 + i * 1.7)), a = i * 2.39996 + t * (0.6 + 0.4 * g2) * (i % 2 ? 1 : -1);
		return {p: [centre[0] + Math.cos(a) * r, centre[1] + (g1 - 0.5) * 3.4 + Math.sin(t * 1.9 + i) * 0.25, centre[2] + Math.sin(a) * r], s: 1, flash: 0};
	}
	if (mode === "traverse") {
		const d = new THREE.Vector3(...dir).normalize(), cote = new THREE.Vector3(0, 1, 0).cross(d).normalize(), haut = d.clone().cross(cote).normalize();
		const s = cl(k * 1.7 - (i / 47) * 0.7), le = -3.5 + 8 * s, serre = 1 - 0.75 * Math.exp(-le * le * 0.8);
		const o = cote.multiplyScalar((g1 - 0.5) * 2.2 * serre).add(haut.multiplyScalar((g2 - 0.5) * 2.4 * serre));
		return {p: [centre[0] + d.x * le + o.x, centre[1] + d.y * le + o.y, centre[2] + d.z * le + o.z], s: 1, flash: 0};
	}
	const dep: V3 = [centre[0] + (g1 - 0.5) * 7, centre[1] + 7 + g2 * 3, centre[2] + (g3 - 0.5) * 7], c = cible ?? ciblesDefaut(centre)[i];
	const d0 = (i / 47) * 0.45, u = cl((k - d0) / 0.5), s = lis(u), arc = 6 * s * (1 - s) * (1 + g1);
	const flash = u >= 1 ? Math.exp(-(k - d0 - 0.5) * 9) : 0;
	return {p: [dep[0] + (c[0] - dep[0]) * s, dep[1] + (c[1] - dep[1]) * s + arc, dep[2] + (c[2] - dep[2]) * s], s: u >= 1 ? 0 : 1, flash};
};
const TRAINE = 7;
/** 47 boules de lumière de couleurs différentes avec halo et traîne. `centre` (monde) = poitrine d'où elles sortent (`spirale`),
 *  devant laquelle elles hésitent (`hesite`), qu'elles traversent selon `dir` (`traverse`, de l'avant vers l'arrière), ou au-dessus
 *  de laquelle elles partent vers les `cibles` (`plonge` : 47 poitrines, éclair doux à l'arrivée). `k` 0…1 = avancement du mouvement,
 *  `t` (s) = vie (rotation, hésitation). Deux vraies lumières seulement (`lumiere`, 0 = aucune), aux barycentres de chaque moitié. */
export const Lumieres47: React.FC<{t: number; k: number; centre: V3; mode: ModeL47; cibles?: V3[]; dir?: V3; s?: number; lumiere?: number}> = ({t, k, centre, mode, cibles, dir, s = 1, lumiere = 14}) => {
	const coeurs = useRef<THREE.InstancedMesh>(null);
	const mats = useMemo(() => ({coeur: new THREE.MeshBasicMaterial({color: "#ffffff", toneMapped: false, fog: false})}), []);
	useEffect(() => () => mats.coeur.dispose(), [mats]);
	const geo = memoG("l47-sphere", () => new THREE.SphereGeometry(1, 14, 10));
	const cols = useMemo(() => COULEURS_47.map((c) => new THREE.Color(c)), []);
	const etats = Array.from({length: 47}, (_, i) => posLumiere(i, mode, k, t, centre, cibles?.[i], dir));
	const dk = mode === "hesite" ? 0 : mode === "plonge" ? 0.014 : 0.012, dt = mode === "hesite" ? 0.055 : 0.02;
	useLayoutEffect(() => {
		const m = coeurs.current; if (!m) return;
		const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3(), c = new THREE.Color();
		etats.forEach((e, i) => {const r = 0.15 * s * e.s; M.compose(P.set(...e.p), Q, S.set(r, r, r)); m.setMatrixAt(i, M); m.setColorAt(i, c.copy(cols[i]).lerp(new THREE.Color("#ffffff"), 0.35).multiplyScalar(2.6));});
		m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
	});
	const maj = (pos: Float32Array, col: Float32Array, ta: Float32Array) => {
		let j = 0;
		const met = (p: V3, c: THREE.Color, a: number, taille: number, f = 1.6) => {pos[j * 3] = p[0]; pos[j * 3 + 1] = p[1]; pos[j * 3 + 2] = p[2]; col[j * 4] = c.r * f; col[j * 4 + 1] = c.g * f; col[j * 4 + 2] = c.b * f; col[j * 4 + 3] = a; ta[j] = taille; j++;};
		for (let i = 0; i < 47; i++) {
			const e = etats[i], c = cols[i];
			met(e.p, c, 0.9 * e.s, 1.5 * s);
			for (let q = 1; q <= TRAINE; q++) {const p = posLumiere(i, mode, k - q * dk, t - q * dt, centre, cibles?.[i], dir); const f = 1 - q / (TRAINE + 1); met(p.p, c, 0.55 * f * Math.min(e.s, p.s) * (mode === "hesite" ? 0.7 : 1), 0.62 * s * f);}
			met(cibles?.[i] ?? ciblesDefaut(centre)[i], c, e.flash * 0.9, 3.4 * s * (1 + (1 - e.flash)), 2.2);
		}
	};
	// deux vraies lumières : barycentres des deux moitiés visibles, couleur moyenne éclaircie
	const L = [0, 1].map((h) => {
		const P = new THREE.Vector3(), C = new THREE.Color(0, 0, 0); let w = 0;
		etats.forEach((e, i) => {if (i % 2 !== h || e.s <= 0.02) return; P.add(new THREE.Vector3(...e.p)); C.add(cols[i]); w++;});
		return w ? {p: P.multiplyScalar(1 / w), c: C.multiplyScalar(1 / w).lerp(new THREE.Color("#ffffff"), 0.4), k: w / 23.5} : null;
	});
	return (
		<group>
			<instancedMesh ref={coeurs} args={[geo, mats.coeur, 47]} frustumCulled={false} renderOrder={9} />
			<Lueurs n={47 * (TRAINE + 2)} maj={maj} dur={2.4} coeur={0.7} />
			{lumiere > 0 && L.map((l, i) => l && <pointLight key={i} position={l.p} color={l.c} intensity={lumiere * l.k} distance={16} decay={1.6} />)}
		</group>
	);
};

// ================================================================ carnet de cuir
/** Noms du carnet : inventés, variés ; les 24 premiers sont lisibles (12 par page). */
export const NOMS_CARNET = ["Ada Marin", "Tobias Rhée", "Lou Vasseur", "Kenji Oro", "Sofia Bel", "Yanis Crau", "Maëlle Dune", "Pip Galant", "Rosa Ilé", "Hugo Tarn", "Nell Arvo", "Samir Okò",
	"Iris Penn", "Bran Lessa", "Jade Morvan", "Oskar Vil", "Talia Rond", "Gus Ferrand", "Mina Sato", "Elio Brac", "Zoé Kaan", "Rufus Mal", "Anouk Lé", "Ivo Castel",
	"Vera Sol", "Marius Fen", "Lila Hart", "Noé Brisac", "Agathe Roux", "Sacha Lun", "Ren Ashida", "Clovis Mer", "Ysée Tan", "Dario Peck", "Flore Azin", "Matti Nor", "Célia Orme", "Basile Grin",
	"Nour Haddi", "Léonce Val", "Kira Moss", "Aurel Duc", "Paloma Cruz", "Timéo Sar", "Wanda Pohl", "Elias Ronce", "June Okra"];
const ENCRE = "#2a2218";
const POLICE_CARNET = "'Bradley Hand', 'Noteworthy', 'Marker Felt', cursive";
const PAGE = {W: 1024, H: 1450, x0: 186, y0: 150, pas: 53, px: 46};
/** 47 noms : 24 sur la page de gauche, 23 sur celle de droite. */
const PAR_PAGE = 24;
const lignesPage = (cote: 0 | 1) => (cote ? NOMS_CARNET.length - PAR_PAGE : PAR_PAGE);
/** Largeurs mesurées des noms (px de la page), remplies au dessin des pages. */
const LARG_NOMS: number[] = [];
const texPage = (cote: 0 | 1) => memoT(`carnet-page-${cote}`, () => {
	const c = toile(PAGE.W, PAGE.H), g = c.getContext("2d")!, r = alea(31 + cote);
	g.fillStyle = "#efe2c2"; g.fillRect(0, 0, PAGE.W, PAGE.H);
	for (let i = 0; i < 22000; i++) {g.fillStyle = r() < 0.5 ? `rgba(255,250,230,${0.05 + r() * 0.12})` : `rgba(140,110,60,${0.04 + r() * 0.08})`; g.fillRect(r() * PAGE.W, r() * PAGE.H, 1 + r() * 2.5, 1 + r() * 2.5);}
	const v = g.createRadialGradient(PAGE.W / 2, PAGE.H / 2, PAGE.H * 0.3, PAGE.W / 2, PAGE.H / 2, PAGE.H * 0.8); v.addColorStop(0, "rgba(150,110,50,0)"); v.addColorStop(1, "rgba(150,100,40,0.42)"); g.fillStyle = v; g.fillRect(0, 0, PAGE.W, PAGE.H);
	// côté reliure plus sombre (ombre du pli)
	const pli = g.createLinearGradient(cote ? 0 : PAGE.W, 0, cote ? 90 : PAGE.W - 90, 0); pli.addColorStop(0, "rgba(90,60,20,0.35)"); pli.addColorStop(1, "rgba(90,60,20,0)"); g.fillStyle = pli; g.fillRect(0, 0, PAGE.W, PAGE.H);
	for (let k = 0; k < 4; k++) {g.fillStyle = `rgba(150,105,50,${0.08 + r() * 0.08})`; g.beginPath(); g.ellipse(r() * PAGE.W, r() * PAGE.H, 30 + r() * 70, 20 + r() * 50, r() * 3, 0, 7); g.fill();}
	g.strokeStyle = "rgba(90,110,150,0.28)"; g.lineWidth = 2; for (let y = PAGE.y0 + 12; y < PAGE.H - 30; y += PAGE.pas) {g.beginPath(); g.moveTo(60, y); g.lineTo(PAGE.W - 50, y); g.stroke();}
	g.strokeStyle = "rgba(190,70,60,0.35)"; g.beginPath(); g.moveTo(140, 40); g.lineTo(140, PAGE.H - 40); g.stroke();
	g.font = `${PAGE.px}px ${POLICE_CARNET}`; g.textBaseline = "alphabetic";
	for (let j = 0; j < lignesPage(cote); j++) {
		const n = cote * PAR_PAGE + j, y = PAGE.y0 + j * PAGE.pas;
		g.save(); g.translate(PAGE.x0, y); g.rotate((h1(n, 7) - 0.5) * 0.03);
		g.strokeStyle = ENCRE; g.lineCap = "round"; g.lineWidth = 5; g.beginPath(); g.moveTo(-48, -13); g.lineTo(-20, -14 + (h1(n, 8) - 0.5) * 3); g.stroke();
		g.fillStyle = ENCRE; g.globalAlpha = 0.88 + h1(n, 9) * 0.12; g.fillText(NOMS_CARNET[n], 0, 0); g.globalAlpha = 1;
		LARG_NOMS[n] = g.measureText(NOMS_CARNET[n]).width; g.restore();
	}
	return texDe(c);
});
const texCuir = () => memoT("carnet-cuir", () => {
	const c = toile(512, 720), g = c.getContext("2d")!, r = alea(77);
	g.fillStyle = "#5a3220"; g.fillRect(0, 0, 512, 720);
	for (let i = 0; i < 16000; i++) {g.fillStyle = r() < 0.5 ? `rgba(255,200,150,${0.03 + r() * 0.06})` : `rgba(20,8,2,${0.05 + r() * 0.1})`; g.fillRect(r() * 512, r() * 720, 1 + r() * 3, 1 + r() * 3);}
	const v = g.createRadialGradient(256, 360, 120, 256, 360, 460); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(20,8,0,0.55)"); g.fillStyle = v; g.fillRect(0, 0, 512, 720);
	g.strokeStyle = "rgba(230,190,140,0.5)"; g.setLineDash([10, 8]); g.lineWidth = 3; g.strokeRect(26, 26, 460, 668); g.setLineDash([]);
	g.strokeStyle = "rgba(25,10,2,0.6)"; g.lineWidth = 7; g.beginPath(); g.arc(256, 330, 92, 0, 7); g.stroke(); g.lineWidth = 3; g.beginPath(); g.arc(256, 330, 70, 0, 7); g.stroke();
	g.strokeStyle = "rgba(240,200,150,0.22)"; g.lineWidth = 2; g.beginPath(); g.arc(258, 332, 92, 0, 7); g.stroke();
	for (let k = 0; k < 14; k++) {g.strokeStyle = `rgba(230,180,130,${0.08 + r() * 0.12})`; g.lineWidth = 1 + r() * 2; g.beginPath(); const x = r() * 512, y = r() * 720; g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 80, y + (r() - 0.5) * 30); g.stroke();}
	return texDe(c);
});
const texTranche = () => memoT("carnet-tranche", () => {
	const c = toile(64, 256), g = c.getContext("2d")!, r = alea(5);
	g.fillStyle = "#e6d4ac"; g.fillRect(0, 0, 64, 256);
	for (let y = 0; y < 256; y += 2) {g.fillStyle = `rgba(120,90,40,${0.08 + r() * 0.16})`; g.fillRect(0, y, 64, 1);}
	return texDe(c);
});
const CARNET = {W: 1.5, L: 2.1, ep: 0.05, th: 0.22};
const matsCarnet = () => ({
	cuir: memoM("carnet-cuir", () => new THREE.MeshStandardMaterial({map: texCuir(), roughness: 0.62})),
	tranche: memoM("carnet-tranche", () => new THREE.MeshStandardMaterial({map: texTranche(), roughness: 0.9})),
	page0: memoM("carnet-page0", () => new THREE.MeshStandardMaterial({map: texPage(0), roughness: 0.92})),
	page1: memoM("carnet-page1", () => new THREE.MeshStandardMaterial({map: texPage(1), roughness: 0.92})),
	encre: memoM("carnet-encre", () => new THREE.MeshStandardMaterial({color: "#1c1820", roughness: 0.55, polygonOffset: true, polygonOffsetFactor: -2})),
});
/** Orientation de la page de gauche (dans la charnière) : à carnet ouvert, texte lisible du côté +z, haut de page vers −z. */
const ROT_GAUCHE = new THREE.Euler().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, -1, 0)));
/** Traits qui barrent les noms d'une page (dans le repère du plan de page : x à droite, y en haut). */
const Barres: React.FC<{cote: 0 | 1; barres: number; PW: number; PH: number; trait?: {c: string; ep: number}}> = ({cote, barres, PW, PH, trait}) => {
	const geo = memoG("carnet-barre", () => new THREE.PlaneGeometry(1, 1));
	const m = trait ? memoM(`carnet-trait-${trait.c}`, () => new THREE.MeshStandardMaterial({color: trait.c, roughness: 0.55, polygonOffset: true, polygonOffsetFactor: -2})) : matsCarnet().encre;
	return <>{Array.from({length: lignesPage(cote)}, (_, j) => {
		const n = cote * PAR_PAGE + j, p = cl(barres * NOMS_CARNET.length - n); if (p <= 0) return null;
		const w = (LARG_NOMS[n] ?? 260) + 84, x0 = PAGE.x0 - 54, y = PAGE.y0 + j * PAGE.pas - 16;
		const L = (w / PAGE.W) * PW * p, X = (x0 / PAGE.W - 0.5) * PW + L / 2, Y = (0.5 - y / PAGE.H) * PH;
		return <mesh key={n} geometry={geo} material={m} position={[X, Y + (h1(n, 5) - 0.5) * 0.01, 0.0015]} rotation={[0, 0, -0.02 + (h1(n, 6) - 0.5) * 0.03]} scale={[L, ((trait?.ep ?? 6) / PAGE.H) * PH, 1]} />;
	})}</>;
};
/** Milieu du nom `n` (carnet ouvert posé, repère du carnet avant échelle), pour y poser un éclat. */
export const posNomCarnet = (n: number): V3 => {
	const cote = n < PAR_PAGE ? 0 : 1, j = n - cote * PAR_PAGE, PH = CARNET.L - 0.16;
	const y = PAGE.y0 + j * PAGE.pas - 16;
	return [(cote ? 1 : -1) * (CARNET.W / 2 - 0.02), CARNET.ep + CARNET.th + 0.05, -(0.5 - y / PAGE.H) * PH];
};
export const NB_NOMS_CARNET = NOMS_CARNET.length;
/** Vieux carnet de cuir de Nao. `cadre: "table"` (défaut) : posé à plat, origine au sol de la reliure (dos le long de z), fermé à droite
 *  de l'origine (x 0…1,5 × s), ouvert = double page centrée sur l'origine, lisible depuis +z (haut des pages vers −z) ; `cadre: "main"`
 *  (`objetG`/`objetD` d'un Perso4) : posé sur la paume, reliure au milieu de la main, pages vers +y de la main (`angle` = rotation
 *  autour de l'axe x de la main, en degrés : voir le banc `carnet-main` pour la valeur qui tourne les pages vers le visage). `ouvert` 0…1,
 *  `barres` 0…1 = les 47 noms se barrent un à un, `s` = échelle (1 sur une table, 1,6 en main), `p`, `ry`. */
export const Carnet: React.FC<{ouvert?: number; barres?: number; s?: number; cadre?: "main" | "table"; p?: V3; ry?: number; angle?: number; trait?: {c: string; ep: number}}> = ({ouvert = 1, barres = 0, s = 1, cadre = "table", p = [0, 0, 0], ry = 0, angle = 30, trait}) => {
	const M = matsCarnet(), {W, L, ep, th} = CARNET, PW = W - 0.12, PH = L - 0.16;
	const gCouv = memoG("carnet-couv", () => new THREE.BoxGeometry(W, ep, L)), gBloc = memoG("carnet-bloc", () => new THREE.BoxGeometry(W - 0.08, th, L - 0.1)), gPage = memoG("carnet-page", () => new THREE.PlaneGeometry(PW, PH));
	const gDos = memoG("carnet-dos", () => new THREE.BoxGeometry(0.06, 2 * th + 2 * ep, L));
	const th0 = Math.PI * lis(ouvert);
	const corps = (
		<group>
			<mesh geometry={gCouv} material={M.cuir} position={[W / 2, ep / 2, 0]} castShadow receiveShadow />
			<mesh geometry={gBloc} material={M.tranche} position={[W / 2 - 0.02, ep + th / 2, 0]} castShadow receiveShadow />
			<group position={[W / 2 - 0.02, ep + th + 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
				<mesh geometry={gPage} material={M.page1} receiveShadow />
				<Barres cote={1} barres={barres} PW={PW} PH={PH} trait={trait} />
			</group>
			<group position={[0, ep + th, 0]} rotation={[0, 0, th0]}>
				<mesh geometry={gBloc} material={M.tranche} position={[W / 2 - 0.02, th / 2 + 0.001, 0]} castShadow receiveShadow />
				<mesh geometry={gCouv} material={M.cuir} position={[W / 2, th + ep / 2 + 0.002, 0]} castShadow receiveShadow />
				<group position={[W / 2 - 0.02, -0.0015, 0]} rotation={ROT_GAUCHE}>
					<mesh geometry={gPage} material={M.page0} receiveShadow />
					<Barres cote={0} barres={barres} PW={PW} PH={PH} trait={trait} />
				</group>
			</group>
			{ouvert < 0.15 && <mesh geometry={gDos} material={M.cuir} position={[-0.02, ep + th, 0]} castShadow />}
		</group>
	);
	if (cadre === "main") return <group rotation={[THREE.MathUtils.degToRad(angle), 0, 0]}><group position={[0, -0.15, 0.55]} scale={s}><group position={[0, -(ep + th) * (1 - lis(ouvert)), -0.0]}>{corps}</group></group></group>;
	return <group position={p} rotation={[0, ry, 0]} scale={s}>{corps}</group>;
};

// ================================================================ plaques du tirage
const POLICE_GRAVURE = "'Copperplate', 'Copperplate Gothic Bold', 'Optima', 'Trajan Pro', serif";
/** Lettres gravées d'un nom : couleur (fond transparent, creux sombres, arête claire), relief, masque de lueur (flouté). */
const gravure = (nom: string) => {
	const k = `grav-${nom}`;
	return {
		map: memoT(k + "-c", () => {
			const c = toile(1024, 512), g = c.getContext("2d")!; g.clearRect(0, 0, 1024, 512);
			g.font = `bold 300px ${POLICE_GRAVURE}`; g.textAlign = "center"; g.textBaseline = "middle";
			g.fillStyle = "rgba(255,248,232,0.75)"; g.fillText(nom, 512 + 5, 280 + 6);
			g.fillStyle = "rgba(104,88,66,0.95)"; g.fillText(nom, 512, 280);
			g.fillStyle = "rgba(60,48,34,0.6)"; g.fillText(nom, 512 - 4, 280 - 5);
			return texDe(c);
		}),
		relief: memoT(k + "-n", () => {
			const h = toile(1024, 512), g = h.getContext("2d")!; g.fillStyle = "#808080"; g.fillRect(0, 0, 1024, 512);
			g.font = `bold 300px ${POLICE_GRAVURE}`; g.textAlign = "center"; g.textBaseline = "middle"; g.filter = "blur(4px)"; g.fillStyle = "#101010"; g.fillText(nom, 512, 280);
			return texDe(normale(h, 4), false);
		}),
		masque: memoT(k + "-m", () => {
			const c = toile(1024, 512), g = c.getContext("2d")!; g.fillStyle = "#000"; g.fillRect(0, 0, 1024, 512);
			g.font = `bold 300px ${POLICE_GRAVURE}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fff"; g.fillText(nom, 512, 280);
			return texDe(c);
		}),
		lueur: memoT(k + "-l", () => {
			const c = toile(1024, 512), g = c.getContext("2d")!; g.clearRect(0, 0, 1024, 512);
			g.font = `bold 300px ${POLICE_GRAVURE}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fff";
			g.filter = "blur(26px)"; g.fillText(nom, 512, 280); g.filter = "blur(10px)"; g.fillText(nom, 512, 280);
			return texDe(c);
		}),
	};
};
const texPierreStele = () => memoT("stele-pierre", () => {
	const c = toile(512, 768), g = c.getContext("2d")!, r = alea(91);
	g.fillStyle = "#e6dcc6"; g.fillRect(0, 0, 512, 768);
	for (let i = 0; i < 30000; i++) {g.fillStyle = r() < 0.5 ? `rgba(255,252,240,${0.06 + r() * 0.12})` : `rgba(120,100,70,${0.05 + r() * 0.12})`; g.fillRect(r() * 512, r() * 768, 1 + r() * 3, 1 + r() * 3);}
	for (let k = 0; k < 7; k++) {g.strokeStyle = `rgba(110,92,66,${0.18 + r() * 0.15})`; g.lineWidth = 1.2; g.beginPath(); let x = r() * 512, y = r() * 768; g.moveTo(x, y); for (let s = 0; s < 6; s++) {x += (r() - 0.5) * 60; y += r() * 40; g.lineTo(x, y);} g.stroke();}
	const v = g.createLinearGradient(0, 768, 0, 500); v.addColorStop(0, "rgba(120,96,60,0.35)"); v.addColorStop(1, "rgba(120,96,60,0)"); g.fillStyle = v; g.fillRect(0, 0, 512, 768);
	const t = texDe(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
});
const STELE = {w: 2.2, h: 2.9, ep: 0.5};
const geoStele = () => memoG("stele", () => {
	const {w, h} = STELE, s = new THREE.Shape();
	s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.absarc(0, h, w / 2, 0, Math.PI, false); s.lineTo(-w / 2, 0);
	const g = new THREE.ExtrudeGeometry(s, {depth: STELE.ep, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 2, curveSegments: 20});
	g.translate(0, 0, -STELE.ep / 2);
	const uv = g.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 3 + 0.5, uv.getY(i) / 4.4);
	return g;
});
/** Deux stèles de pierre claire côte à côte sur un socle commun, noms gravés (`noms`, « ELI » et « NAO » par défaut) et cercle gravé ;
 *  `allume` 0…1 (ou une valeur par stèle) = les lettres s'allument d'une lumière d'or blanche (lueur, une vraie lumière entre les deux).
 *  Origine au sol au centre du socle, faces gravées vers +z ; stèles à x ±1,55, lettres vers y 2,6. */
export const PlaquesTirage: React.FC<{noms?: [string, string]; allume?: number | [number, number]; t?: number; p?: V3; ry?: number; s?: number; /** visibilité des noms éteints */ grave?: number; /** allumage orange saturé, lisible en plein soleil */ orange?: boolean}> = ({noms = ["ELI", "NAO"], allume = 0, t = 0, p = [0, 0, 0], ry = 0, s = 1, grave = 1, orange = false}) => {
	const A = typeof allume === "number" ? [allume, allume] : allume;
	const pierre = memoM("stele-mat", () => new THREE.MeshStandardMaterial({map: texPierreStele(), roughness: 0.86}));
	const socle = memoM("stele-socle", () => new THREE.MeshStandardMaterial({map: texPierreStele(), roughness: 0.9, color: "#d8ccb4"}));
	const gNom = memoG("stele-nom", () => new THREE.PlaneGeometry(2.0, 1.0)), gAnneau = memoG("stele-anneau", () => new THREE.RingGeometry(0.42, 0.52, 40)), gAnneau2 = memoG("stele-anneau2", () => new THREE.RingGeometry(0.2, 0.25, 32));
	const gSocle = memoG("stele-socle", () => new THREE.BoxGeometry(6.0, 0.5, 1.5)), gMarche = memoG("stele-marche", () => new THREE.BoxGeometry(6.8, 0.22, 2.2));
	const creux = memoM("stele-creux", () => new THREE.MeshStandardMaterial({color: "#6a5a44", roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -1}));
	const vac = 1 + 0.05 * Math.sin(t * 9) + 0.03 * Math.sin(t * 23);
	return (
		<group position={p} rotation={[0, ry, 0]} scale={s}>
			<mesh geometry={gMarche} material={socle} position={[0, 0.11, 0.1]} castShadow receiveShadow />
			<mesh geometry={gSocle} material={socle} position={[0, 0.47, 0]} castShadow receiveShadow />
			{[-1, 1].map((sg, i) => {
				const nom = noms[i], G = gravure(nom), a = cl(A[i]);
				const m = memoM(`stele-lettres-${nom}`, () => new THREE.MeshStandardMaterial({map: G.map, normalMap: G.relief, transparent: true, roughness: 0.9, emissive: "#ffc860", emissiveMap: G.masque, emissiveIntensity: 0, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false}));
				m.emissiveIntensity = 0;
				m.opacity = grave + (1 - grave) * a;
				const lu = memoM(`stele-lueur-${nom}`, () => new THREE.MeshBasicMaterial({map: G.lueur, color: new THREE.Color(2.6, 1.6, 0.55), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false}));
				lu.opacity = 0.32 * a * vac;
				const halo = memoM(`stele-halo-${nom}`, () => new THREE.MeshBasicMaterial({map: G.lueur, color: new THREE.Color(1, 0.36, 0), transparent: true, opacity: 0, depthWrite: false, toneMapped: false}));
				halo.opacity = Math.min(1, a * vac);
				const nette = memoM(`stele-nette-${nom}`, () => new THREE.MeshBasicMaterial({color: new THREE.Color(1.5, 0.92, 0.22), alphaMap: G.masque, transparent: true, opacity: 0, depthWrite: false, toneMapped: false}));
				nette.opacity = a * vac;
				if (orange) {nette.color.setRGB(1.7, 0.42, 0.0); lu.opacity = 0.2 * a * vac;} else nette.color.setRGB(1.5, 0.92, 0.22);
				const z = STELE.ep / 2 + 0.065;
				return <group key={i} position={[sg * 1.55, 0.72, 0]}>
					<mesh geometry={geoStele()} material={pierre} castShadow receiveShadow />
					<mesh geometry={gAnneau} material={creux} position={[0, 3.35, z]} />
					<mesh geometry={gAnneau2} material={creux} position={[0, 3.35, z]} />
					<mesh geometry={gNom} material={m} position={[0, 1.9, z + 0.002]} />
					<mesh geometry={gNom} material={nette} position={[0, 1.9, z + 0.01]} renderOrder={7} />
					<mesh geometry={gNom} material={lu} position={[0, 1.9, z + 0.05]} scale={[1.25, 1.3, 1]} renderOrder={6} />
					{orange && a > 0 && <mesh geometry={gNom} material={halo} position={[0, 1.9, z + 0.006]} scale={[1.25, 1.9, 1]} renderOrder={5} />}
					{orange && a > 0 && <pointLight position={[0, 1.9, z + 0.9]} color="#ff8a10" intensity={9 * a} distance={6} decay={1.6} />}
				</group>;
			})}
			{Math.max(A[0], A[1]) > 0.02 && <pointLight position={[0, 2.8, 1.6]} color="#ffdc9a" intensity={9 * Math.max(A[0], A[1]) * vac} distance={9} decay={1.6} />}
		</group>
	);
};
