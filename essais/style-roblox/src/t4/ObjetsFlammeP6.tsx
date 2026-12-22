// « La flamme blanche » partie 6 (a27, 20/12/2026) : objets propres à l'épisode (additifs : a22-a26 inchangés).
//  - `OmbreP6` : l'ombre géante de a26 à l'échelle de la ville (six yeux, sourire, gueule) avec pâleur / tordue / spirale ; deux yeux calmes une fois petite ;
//  - `RubanOmbre` : l'ombre d'un passant arrachée du sol, ruban noir à liseré violet qui monte vers la gueule ;
//  - `Filets` : filets de lumière aspirés par la gueule ; `ColonneFeu` : colonne de flammes de la salve ; `Convergence` : lumières de la ville qui
//    convergent dans la paume de Milo ; `BouleBlanche` ; `PointsChauds` : milliers de lueurs de la ville ;
//  - `Insigne`, `Toque`, `Grimoire` (+ double page peinte à l'encre), `OeilsRouges`, `Compteur`.
import React, {useLayoutEffect, useMemo, useRef} from "react";
import {useThree} from "@react-three/fiber";
import * as THREE from "three";
import type {V3} from "./Decor4";
import {ADDITIF, Halo, boite} from "./Archi4";
import {alea, halo} from "./Tex4";
import {matUni} from "./Mat4";
import {Perso4, Tenue4, Angles4} from "./Perso4";
import {FlammeCouleur} from "./FX5Extra";
import {hash, k01, lis, mx} from "./FlammeP6Sim";

const cl = THREE.MathUtils.clamp;

// ---------------------------------------------------------------- les yeux de l'ombre (même dessin que PetitOeil, paupière réglable sans transparence)
let TEX_OEIL: THREE.Texture | null = null;
const texOeil = () => {
	if (TEX_OEIL) return TEX_OEIL;
	const c = document.createElement("canvas"); c.width = 128; c.height = 64; const g = c.getContext("2d")!;
	g.fillStyle = "#f6f0ff"; g.beginPath(); g.moveTo(4, 36); g.quadraticCurveTo(64, -8, 124, 36); g.quadraticCurveTo(64, 70, 4, 36); g.fill();
	g.fillStyle = "#6a1ac8"; g.beginPath(); g.ellipse(64, 34, 16, 18, 0, 0, 7); g.fill(); g.fillStyle = "#12041e"; g.beginPath(); g.ellipse(64, 34, 5, 16, 0, 0, 7); g.fill();
	const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (TEX_OEIL = t);
};
const OeilG: React.FC<{p: V3; lacet: number; w: number; paup: number; o?: number}> = ({p, lacet, w, paup, o = 0.94}) => o <= 0.02 ? null :
	<mesh position={p} rotation={[0, lacet * Math.PI / 180, 0]} scale={[w, w * 0.5 * cl(paup, 0.12, 1), 1]} renderOrder={9}><planeGeometry args={[1, 1]} /><meshBasicMaterial map={texOeil()} transparent opacity={o} toneMapped={false} color={new THREE.Color(2.4, 2.0, 3.0)} /></mesh>;
let TEX_SOURIRE: THREE.Texture | null = null;
const texSourire = () => {
	if (TEX_SOURIRE) return TEX_SOURIRE;
	const c = document.createElement("canvas"); c.width = 512; c.height = 256; const g = c.getContext("2d")!;
	g.fillStyle = "#12041e"; g.beginPath(); g.moveTo(14, 26); g.quadraticCurveTo(256, 230, 498, 26); g.quadraticCurveTo(256, 100, 14, 26); g.fill();
	g.fillStyle = "#fbf6ff"; g.beginPath(); g.moveTo(14, 26); g.quadraticCurveTo(256, 230, 498, 26); g.quadraticCurveTo(256, 100, 14, 26); g.fill();
	g.fillStyle = "#12041e"; for (let i = 1; i < 11; i++) {const x = 14 + i * 44.4; g.fillRect(x - 2.2, 32 + Math.sin((i / 11) * Math.PI) * 52, 4.4, 26);}
	const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (TEX_SOURIRE = t);
};
const NOIR_B = new THREE.MeshBasicMaterial({color: "#05030a", side: THREE.DoubleSide});
const GUEULE_N = new THREE.MeshBasicMaterial({color: new THREE.Color(0.3, 0.06, 0.6), side: THREE.DoubleSide, toneMapped: false});
const GUEULE_L = new THREE.MeshBasicMaterial({color: new THREE.Color(2.4, 1.0, 5.0), toneMapped: false});
const DENT_M = new THREE.MeshBasicMaterial({color: new THREE.Color(1.6, 1.5, 1.8), toneMapped: false});

const texGueuleP6 = (() => {let tt: THREE.CanvasTexture | null = null; return () => {
	if (tt) return tt;
	const c = document.createElement("canvas"); c.width = 512; c.height = 512; const g = c.getContext("2d")!;
	g.fillStyle = "#06020c"; g.beginPath(); g.ellipse(256, 256, 238, 226, 0, 0, 7); g.fill();
	const gr = g.createRadialGradient(256, 420, 10, 256, 400, 200); gr.addColorStop(0, "rgba(150,60,255,0.95)"); gr.addColorStop(1, "rgba(20,4,40,0)"); g.fillStyle = gr; g.beginPath(); g.ellipse(256, 256, 232, 220, 0, 0, 7); g.fill();
	g.strokeStyle = "#a870ff"; g.lineWidth = 14; g.beginPath(); g.ellipse(256, 256, 236, 224, 0, 0, 7); g.stroke();
	g.fillStyle = "#f6f2ff";
	for (let i = 0; i < 9; i++) {const a = Math.PI + (i + 0.5) * (Math.PI / 9), x = 256 + Math.cos(a) * 214, y = 256 + Math.sin(a) * 204; g.beginPath(); g.moveTo(x - 20, y - 4); g.lineTo(x + 20, y - 4); g.lineTo(256 + Math.cos(a) * 130, 256 + Math.sin(a) * 100); g.closePath(); g.fill();}
	for (let i = 0; i < 9; i++) {const a = (i + 0.5) * (Math.PI / 9), x = 256 + Math.cos(a) * 214, y = 256 + Math.sin(a) * 204; g.beginPath(); g.moveTo(x - 20, y + 4); g.lineTo(x + 20, y + 4); g.lineTo(256 + Math.cos(a) * 130, 256 + Math.sin(a) * 100); g.closePath(); g.fill();}
	tt = new THREE.CanvasTexture(c); tt.colorSpace = THREE.SRGBColorSpace; return tt;
};})();
/** Gueule : ellipse presque noire à lueur violette au fond de la gorge, liseré violet, crocs blancs en haut et en bas ; largeur ~55 % de la tête ; `bo` 0…1 = ouverture. */
const Gueule: React.FC<{p: V3; la: number; s: number; bo: number}> = ({p, la, s, bo}) => (
	<mesh position={p} rotation={[0, la, 0]} scale={[0.66 * s, s * (0.22 + 0.4 * bo), 1]} renderOrder={8}><planeGeometry args={[1, 1]} /><meshBasicMaterial map={texGueuleP6()} transparent toneMapped={false} depthWrite={false} color={new THREE.Color(1.5, 1.4, 1.6)} /></mesh>
);

// ---------------------------------------------------------------- le visage peint sur la tête (v3, 20/12/2026, retour de Sacha : traits « au-dessus, dans un overlay »)
// Coque qui épouse la tête R6 (cylindre de rayon 0,6, flanc de y −0,3 à +0,3, congés de 0,3 : même profil que `profilTete` de Perso4), sur ±70° autour du nez,
// rayon ×1,012, dans le repère du centre de la tête (donc elle suit position, lacet, cou et inclinaison). Une seule texture : six yeux, UNE bouche (sourire
// qui s'ouvre en gueule : le même dessin).
const FACE_TH = 70 * Math.PI / 180, FACE_W = 1024, FACE_PX = FACE_W / (2 * 0.6 * FACE_TH), FACE_H = Math.round(1.2 * FACE_PX);
const rTete = (y: number) => Math.abs(y) <= 0.3 ? 0.6 : 0.3 + 0.3 * Math.cos(Math.asin(Math.min(1, (Math.abs(y) - 0.3) / 0.3)));
const geoCoque = (() => {let g: THREE.BufferGeometry | null = null; return () => {
	if (g) return g;
	const prof: [number, number][] = [];
	for (let i = 0; i <= 10; i++) {const q = -Math.PI / 2 + (i / 10) * (Math.PI / 2); prof.push([0.3 + Math.cos(q) * 0.3, -0.3 + Math.sin(q) * 0.3]);}
	for (let i = 1; i <= 10; i++) {const q = (i / 10) * (Math.PI / 2); prof.push([0.3 + Math.cos(q) * 0.3, 0.3 + Math.sin(q) * 0.3]);}
	const N = 40, pos: number[] = [], uv: number[] = [], idx: number[] = [];
	for (let j = 0; j < prof.length; j++) for (let i = 0; i <= N; i++) {
		const th = -FACE_TH + (i / N) * 2 * FACE_TH, [r, y] = prof[j];
		pos.push(Math.sin(th) * r * 1.012, y, Math.cos(th) * r * 1.012); uv.push(i / N, (y + 0.6) / 1.2);
	}
	for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < N; i++) {const a = j * (N + 1) + i, b = a + 1, c = a + N + 1, d = c + 1; idx.push(a, b, c, b, d, c);}
	g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
	return g;
};})();
/** Dessin du visage : coordonnées physiques (x à plat sur la tête, y de −0,6 à +0,6) converties en (arc, y) de la texture. */
const dessinerVisage = (c: HTMLCanvasElement, q: {paup: number; sourire: number; bouche: number; tord: number; t: number}) => {
	const g = c.getContext("2d")!; g.clearRect(0, 0, FACE_W, FACE_H);
	const PX = FACE_PX, X = (x: number, y: number) => FACE_W / 2 + 0.6 * Math.asin(Math.max(-1, Math.min(1, x / rTete(y)))) * PX, Y = (y: number) => FACE_H / 2 - y * PX;
	// ---- six yeux : trois rangées de deux ; rangée du milieu plus écartée
	const pk = cl(q.paup, 0.12, 1) * (1 + 0.28 * q.tord), pup = 1 - 0.4 * q.tord;
	const rangs: [number, number][] = [[0.31, 0.19], [0.11, 0.27], [-0.09, 0.19]];
	let n = 0;
	for (const [y0, x0] of rangs) for (const cote of [-1, 1]) {
		const i = n++, tx = 0.012 * q.tord * Math.sin(q.t * 9 + i * 1.7), ty = 0.012 * q.tord * Math.sin(q.t * 8 + i * 2.3);
		const cx = X(cote * x0 + tx, y0 + ty), cy = Y(y0 + ty), w = 0.26 * PX, h = 0.125 * PX * pk;
		const am = () => {g.beginPath(); g.moveTo(cx - w / 2, cy + h * 0.05); g.quadraticCurveTo(cx, cy - h * 1.12, cx + w / 2, cy + h * 0.05); g.quadraticCurveTo(cx, cy + h * 1.0, cx - w / 2, cy + h * 0.05); g.closePath();};
		g.save(); am(); g.fillStyle = "#f2ecff"; g.fill(); g.clip();
		g.fillStyle = "#6a1ac8"; g.beginPath(); g.ellipse(cx, cy, w * 0.19 * (0.7 + 0.3 * pup), Math.max(h * 0.85, 2), 0, 0, 7); g.fill();
		g.fillStyle = "#12041e"; g.beginPath(); g.ellipse(cx, cy, w * 0.052 * pup, Math.max(h * 0.8, 2), 0, 0, 7); g.fill();
		g.restore();
	}
	// ---- la bouche : un seul tracé ; `sm` = sourire serré (croissant blanc à dents), `bo` = gueule (intérieur sombre, crocs)
	const sm = cl(q.sourire, 0, 1), bo = cl(q.bouche, 0, 1), ouv = Math.max(sm * 0.07, 0) + 0.22 * bo;
	if (sm < 0.02 && bo < 0.02) return;
	const yc = -0.27 + 0.03 * sm, wh = 0.30 + 0.10 * Math.max(sm, Math.min(1, bo * 1.6));
	const yHaut = yc - 0.045 - 0.04 * sm, yBas = Math.max(-0.545, yHaut - Math.max(ouv + 0.1 * bo, 0.02));
	const pc = (x: number, y: number) => [X(x, y), Y(y)] as const;
	const [lx, ly] = pc(-wh, yc), [rx, ry] = pc(wh, yc), cxm = FACE_W / 2;
	const ctl = (ym: number) => 2 * Y(ym) - (ly + ry) / 2;
	const chemin = () => {g.beginPath(); g.moveTo(lx, ly); g.quadraticCurveTo(cxm, ctl(yHaut), rx, ry); g.quadraticCurveTo(cxm, ctl(yBas), lx, ly); g.closePath();};
	const pt = (u: number, ym: number) => {const cy2 = ctl(ym); return [(1 - u) * (1 - u) * lx + 2 * u * (1 - u) * cxm + u * u * rx, (1 - u) * (1 - u) * ly + 2 * u * (1 - u) * cy2 + u * u * ry] as const;};
	const ouverte = cl((bo - 0.05) / 0.3, 0, 1);   // 0 = sourire serré, 1 = gueule : fondu du même dessin
	g.save(); chemin(); g.clip();
	g.globalAlpha = 1 - ouverte; g.fillStyle = "#fbf6ff"; g.fillRect(0, 0, FACE_W, FACE_H);
	g.fillStyle = "#12041e"; for (let i = 1; i < 11; i++) {const u = i / 11, [tx2, ty2] = pt(u, yHaut), [bx, by] = pt(u, yBas); g.fillRect(tx2 - 2, Math.min(ty2, by), 4, Math.abs(by - ty2) + 1); void bx;}
	g.globalAlpha = ouverte; g.fillStyle = "#06020c"; g.fillRect(0, 0, FACE_W, FACE_H);
	const gr = g.createRadialGradient(cxm, Y(yBas) - 6, 4, cxm, Y(yBas) - 6, 0.34 * PX); gr.addColorStop(0, "rgba(160,70,255,0.95)"); gr.addColorStop(1, "rgba(20,4,40,0)"); g.fillStyle = gr; g.fillRect(0, 0, FACE_W, FACE_H);
	g.fillStyle = "#f6f2ff";
	const L = Math.min(0.045 + 0.05 * bo, 0.4 * Math.abs(yHaut - yBas)) * PX;
	for (let i = 1; i < 9; i++) {const u = i / 9, [tx2, ty2] = pt(u, yHaut), [bx, by] = pt(u, yBas), d = 0.021 * PX;
		g.beginPath(); g.moveTo(tx2 - d, ty2); g.lineTo(tx2 + d, ty2); g.lineTo(tx2, ty2 + L); g.fill();
		g.beginPath(); g.moveTo(bx - d, by); g.lineTo(bx + d, by); g.lineTo(bx, by - L * 0.85); g.fill();}
	g.restore(); g.globalAlpha = 1;
	chemin(); g.strokeStyle = `rgba(168,112,255,${0.25 + 0.7 * ouverte})`; g.lineWidth = 9; g.stroke();
};
/** Visage de l'ombre (repère du centre de la tête). Redessiné seulement quand un paramètre change. */
const VisageOmbre: React.FC<{paup: number; sourire: number; bouche: number; tord: number; t: number; pale: number; o: number}> = ({paup, sourire, bouche, tord, t, pale, o}) => {
	const cv = useMemo(() => {const c = document.createElement("canvas"); c.width = FACE_W; c.height = FACE_H; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return {c, tex, cle: ""};}, []);
	const r = (v: number) => Math.round(v * 200) / 200;
	const cle = [r(paup), r(sourire), r(bouche), r(tord), tord > 0.01 ? Math.round(t * 30) : 0].join("|");
	if (cle !== cv.cle) {cv.cle = cle; dessinerVisage(cv.c, {paup, sourire, bouche, tord, t}); cv.tex.needsUpdate = true;}
	return <mesh geometry={geoCoque()} renderOrder={9}><meshBasicMaterial map={cv.tex} transparent opacity={o * (1 - 0.5 * pale)} depthTest depthWrite={false} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2} toneMapped={false} color={new THREE.Color(1.9, 1.75, 2.2)} /></mesh>;
};

/** L'ombre de Milo, immense. `six` : six yeux + bouche (taille de ville) ; sinon la silhouette humaine aux deux yeux blancs calmes.
 *  `pale` 0…1 : grise, translucide, effilochée par le bas ; `tord` : tordue de peur (yeux agrandis, pupilles réduites, tremblement). */
export const OmbreP6: React.FC<{tenue: Tenue4; p: V3; lacet: number; t: number; s: number; a?: Angles4; six?: boolean; paup?: number; sourire?: number; bouche?: number; pale?: number; tord?: number; yeuxK?: number; o?: number}> =
({tenue, p, lacet, t, s, a, six = true, paup = 1, sourire = 0, bouche = 0, pale = 0, tord = 0, o = 1}) => {
	const ref = useRef<THREE.Group>(null);
	const {gl} = useThree();
	const mat = useMemo(() => new THREE.MeshBasicMaterial({color: "#05030a", side: THREE.DoubleSide, transparent: true}), []);
	const plan = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), []);
	gl.localClippingEnabled = true;
	mat.color.set("#05030a").lerp(new THREE.Color("#262448"), pale * 0.9); mat.opacity = o * (1 - 0.4 * pale);
	plan.constant = -(p[1] + 0.5 * pale * 5.6 * s);
	mat.clippingPlanes = pale > 0.01 ? [plan] : [];
	useLayoutEffect(() => {ref.current?.traverse((q) => {const m = q as THREE.Mesh; if (m.isMesh && !Array.isArray(m.material) && (m.material as THREE.Material).type === "MeshStandardMaterial") {m.material = mat; m.castShadow = false;}});});
	const tw = (i: number) => tord * s * 0.35 * Math.sin(t * 7 + i * 1.9);
	const vr = useMemo(() => {const rr = alea(91); return Array.from({length: 9}, () => ({x: (rr() - 0.5) * 3.4, z: (rr() - 0.5) * 2.4, h: 4 + rr() * 6, ph: rr() * 6.28, f: 1.2 + rr()}));}, []);
	const part = pale > 0.05 ? Array.from({length: 22}, (_, i) => {const u = (t * 0.35 + hash(i, 1)) % 1, hh = 0.5 * pale * 5.6 * s; return <Halo key={"pt" + i} p={[p[0] + (hash(i, 2) - 0.5) * 2.6 * s, p[1] + hh * (0.6 + 0.9 * u), p[2] + (hash(i, 3) - 0.5) * 1.2 * s]} c="#9a98d8" s={0.4 * s * (1 - u)} o={0.6 * (1 - u) * pale} />;}) : null;
	return <group>
		{part}
		<group ref={ref} rotation={[0, 0, 0]}><Perso4 nom="OmbreG" {...tenue} silhouette silhouetteSansYeux={six} cheveuxReculs={six ? 0.7 : undefined} extraTeteSil={six ? <VisageOmbre paup={paup} sourire={sourire} bouche={bouche} tord={tord} t={t} pale={pale} o={o} /> : undefined} pos={[p[0] + tw(0) * 0.3, p[1], p[2]]} lacet={lacet} t={t} ampl={0.5} taille={s} a={a} /></group>
		{six && pale < 0.05 && vr.map((v, i) => {
			const base: V3 = [p[0] + v.x * s * 0.5, p[1] + 0.05, p[2] + v.z * s * 0.5], H = v.h * s * 0.32 * (1 - 0.6 * pale);
			return <mesh key={i} position={[base[0] + Math.sin(t * v.f * 2 + v.ph) * 0.4 * s, base[1] + H * 0.5, base[2]]} rotation={[0, v.ph, Math.sin(t * v.f + v.ph) * 0.25]} scale={[0.22 * s, H, 0.22 * s]} material={NOIR_B}><boxGeometry args={[1, 1, 1]} /></mesh>;
		})}
	</group>;
};
/** Position de la gueule (centre de la bouche sur la coque du visage : y −0,42, z 0,53 dans la tête, tête à 4,6 s du sol). */
export const gueuleP = (p: V3, lacet: number, s: number): V3 => {const la = lacet * Math.PI / 180; return [p[0] + Math.sin(la) * 0.55 * s, p[1] + 4.6 * s - 0.42 * s, p[2] + Math.cos(la) * 0.55 * s];};

// ---------------------------------------------------------------- ruban d'ombre
/** Chemin d'un ruban : du pied (x, z) jusqu'à la gueule `cible`, en courbe haute. */
const cheminRuban = (pied: V3, cible: V3, f: number): V3 => {
	const pts: V3[] = [[pied[0], 0.18, pied[2]], [pied[0] * 0.9 + 0.8, 5, pied[2] - 4], [pied[0] * 0.6 - 1.2, 15, pied[2] - 20], [mx(pied[0], cible[0], 0.5), cible[1] * 0.45, mx(pied[2], cible[2], 0.55)], [cible[0] - 2, cible[1] * 0.8, cible[2] + 8], cible];
	const n = pts.length - 1, u = cl(f, 0, 1) * n, i = Math.min(n - 1, Math.floor(u)), k = u - i, a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(n, i + 2)];
	const k2 = k * k, k3 = k2 * k, h = (p0: number, p1: number, p2: number, p3: number) => 0.5 * ((2 * p1) + (-p0 + p2) * k + (2 * p0 - 5 * p1 + 4 * p2 - p3) * k2 + (-p0 + 3 * p1 - 3 * p2 + p3) * k3);
	return [h(a[0], b[0], c[0], d[0]), h(a[1], b[1], c[1], d[1]), h(a[2], b[2], c[2], d[2])];
};
const MAT_RUBAN = new THREE.MeshBasicMaterial({color: "#07040e", side: THREE.DoubleSide});
const MAT_LISERE = new THREE.MeshBasicMaterial({color: new THREE.Color(1.5, 0.45, 3.0), transparent: true, opacity: 0.55, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending, toneMapped: false});
/** `u` 0…1 = part d'ombre prise (0 = collée aux pieds, 1 = partie) ; `cible` = la gueule. */
export const RubanOmbre: React.FC<{pied: V3; cible: V3; u: number; t: number; epais?: number}> = ({pied, cible, u, t, epais = 0.4}) => {
	const head = cl(u * 1.35, 0, 1), tail = lis(k01(u, 0.3, 1));
	const geos = useMemo(() => {
		if (head - tail < 0.01) return null;
		const N = 22, pts: THREE.Vector3[] = [];
		for (let i = 0; i <= N; i++) {const q = cheminRuban(pied, cible, mx(tail, head, i / N)); pts.push(new THREE.Vector3(q[0] + Math.sin(i * 0.7 + t * 6) * 0.25, q[1], q[2]));}
		const cur = new THREE.CatmullRomCurve3(pts);
		return {a: new THREE.TubeGeometry(cur, 40, epais, 6, false), b: new THREE.TubeGeometry(cur, 40, epais * 1.55, 6, false)};
	}, [head.toFixed(3), tail.toFixed(3), pied[0], pied[2], cible[1].toFixed(0), Math.floor(t * 30)]);
	React.useEffect(() => () => {geos?.a.dispose(); geos?.b.dispose();}, [geos]);
	if (!geos) return null;
	return <><mesh geometry={geos.a} material={MAT_RUBAN} renderOrder={4} /><mesh geometry={geos.b} material={MAT_LISERE} renderOrder={3} /></>;
};

// ---------------------------------------------------------------- filets de lumière aspirés par la gueule
export type Filet = {src: V3; t0: number; c?: string};
/** Chaque filet : une lueur qui quitte sa source, se tord et file vers la gueule `cible` en `dur` s, avec une traîne. */
export const Filets: React.FC<{liste: Filet[]; cible: V3; t: number; dur?: number; s?: number; entree?: number}> = ({liste, cible, t, dur = 0.7, s = 1, entree = 0}) => <>
	{liste.map((f, i) => {
		const u = (t - f.t0) / dur;
		if (u < 0 || u > 1.25) return null;
		const tw = 0.6 + hash(i, 3), pos = (k: number): V3 => {
			const e = k * k * (3 - 2 * k) * 0.55 + k * 0.45, m: V3 = [mx(f.src[0], cible[0], 0.5) + 6 * tw * Math.sin(k * 6 + i), f.src[1] + 10 + 8 * tw, mx(f.src[2], cible[2], 0.5)];
			const a = 1 - e, b = e;
			return [a * a * f.src[0] + 2 * a * b * m[0] + b * b * cible[0], a * a * f.src[1] + 2 * a * b * m[1] + b * b * cible[1], a * a * f.src[2] + 2 * a * b * m[2] + b * b * cible[2]];
		};
		const o = cl(1.25 - u, 0, 1) * (entree > 0 ? lis(cl((t - f.t0) / entree, 0, 1)) : 1);   // `entree` : fondu d'apparition en s (v4 : plus de halo qui surgit d'un coup près de la caméra)
		return <React.Fragment key={i}>
			{Array.from({length: 7}, (_, j) => {const k = cl(u - j * 0.045, 0, 1); return <Halo key={j} p={pos(k)} c={f.c ?? "#ffc070"} s={(1 - j * 0.11) * 2.6 * s} o={o * (1 - j * 0.12)} />;})}
		</React.Fragment>;
	})}
</>;

// ---------------------------------------------------------------- colonne de feu de la salve
/** Une colonne de flammes qui file de `de` à `vers` (avancement `k` 0…1) avec une traîne. */
export const ColonneFeu: React.FC<{de: V3; vers: V3; k: number; t: number; g?: number; s?: number}> = ({de, vers, k, t, g = 0, s = 1}) => {
	if (k <= 0.001 || k >= 1) return null;
	const e = k * k * 0.35 + k * 0.65, p = (q: number): V3 => {const w = Math.min(1, Math.max(0, q)), a = w * w * 0.35 + w * 0.65; return [mx(de[0], vers[0], a), mx(de[1], vers[1], a) + 4 * Math.sin(w * Math.PI), mx(de[2], vers[2], a)];};
	void e;
	return <>
		<FlammeCouleur p={p(k)} c="#ff7a20" t={t + g} s={2.4 * s} graine={3 + g} emissif={[2.8, 1.7, 1.0]} />
		{[1, 2, 3, 4, 5].map((j) => <Halo key={j} p={p(k - j * 0.05)} c={j < 3 ? "#ffb060" : "#ff7a30"} s={(7 - j) * 1.15 * s} o={0.8 - j * 0.1} />)}
	</>;
};

// ---------------------------------------------------------------- lumières de la ville qui convergent dans la paume de Milo
const SOURCES_V = (() => {const r = alea(77), out: {p: V3; td: number; g: number}[] = []; for (let i = 0; i < 90; i++) out.push({p: [(r() - 0.5) * 220, -17 + r() * 8, -44 - r() * 130], td: r(), g: r()}); return out;})();
export const Convergence: React.FC<{vers: V3; t: number; t0: number; t1: number}> = ({vers, t, t0, t1}) => <>
	{SOURCES_V.map((q, i) => {
		const dep = t0 + q.td * (t1 - t0 - 0.9), u = (t - dep) / 0.9;
		if (u < 0 || u > 1.15) return null;
		const k = cl(u, 0, 1), e = k * k * (3 - 2 * k), m: V3 = [mx(q.p[0], vers[0], 0.5) + (q.g - 0.5) * 30, mx(q.p[1], vers[1], 0.5) + 14 + 16 * q.g, mx(q.p[2], vers[2], 0.5)];
		const pos = (w: number): V3 => {const ww = w * w * (3 - 2 * w), a = 1 - ww; return [a * a * q.p[0] + 2 * a * ww * m[0] + ww * ww * vers[0], a * a * q.p[1] + 2 * a * ww * m[1] + ww * ww * vers[1], a * a * q.p[2] + 2 * a * ww * m[2] + ww * ww * vers[2]];};
		void e;
		return <React.Fragment key={i}>{[0, 1, 2, 3, 4].map((j) => <Halo key={j} p={pos(cl(k - j * 0.04, 0, 1))} c={j ? "#ffd890" : "#fff4d0"} s={(4.2 - j * 0.7)} o={(1 - j * 0.16) * cl(1.15 - u, 0, 1)} />)}</React.Fragment>;
	})}
</>;
/** Boule de lumière dans la paume : s'agrandit et devient blanche à cœur bleuté (`b` 0…1 = blanc). */
export const BouleBlanche: React.FC<{p: V3; r: number; b: number; t: number; lumiere?: number}> = ({p, r, b, t, lumiere = 16}) => {
	const c = new THREE.Color(3.0, 2.2, 1.2).lerp(new THREE.Color(3.4, 3.4, 3.8), b), pulse = 1 + 0.05 * Math.sin(t * 24);
	return <group position={p}>
		<mesh scale={r * pulse}><sphereGeometry args={[1, 18, 14]} /><meshBasicMaterial color={c} toneMapped={false} /></mesh>
		<mesh scale={r * 0.62 * pulse}><sphereGeometry args={[1, 14, 10]} /><meshBasicMaterial color={new THREE.Color(1.2, 2.0 + b, 4.5)} toneMapped={false} transparent opacity={0.35 * b} /></mesh>
		<Halo p={[0, 0, 0]} c={b > 0.5 ? "#e8f0ff" : "#ffd890"} s={r * 3.6} o={0.4} />
		{b > 0.3 && r > 0.12 && <FlammeCouleur p={[0, -r * 0.4, 0]} c="#dfe8ff" t={t} s={r * 2.3} graine={5} emissif={[1.5, 1.7, 2.6]} />}
		<pointLight color={b > 0.5 ? "#f2f4ff" : "#ffd8a0"} intensity={lumiere * 0.5 * Math.min(1, r * 1.2)} distance={14} decay={1.6} />
	</group>;
};

// ---------------------------------------------------------------- points chauds : des milliers de lueurs dans la ville
const PTS = (() => {const r = alea(31), n = 2600, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) {pos[i * 3] = (r() - 0.5) * 250; pos[i * 3 + 1] = -17.2 + (r() < 0.55 ? 0 : r() * 8); pos[i * 3 + 2] = -38 - r() * 145;} return pos;})();
export const PointsChauds: React.FC<{lum: (x: number, z: number) => number; taille?: number}> = ({lum, taille = 2.2}) => {
	const geo = useMemo(() => {const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(PTS, 3)); g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(PTS.length), 3)); return g;}, []);
	const col = geo.getAttribute("color") as THREE.BufferAttribute;
	for (let i = 0; i < PTS.length / 3; i++) {const k = lum(PTS[i * 3], PTS[i * 3 + 2]) * (0.55 + 0.45 * hash(i)); col.setXYZ(i, 2.4 * k, 1.7 * k, 0.8 * k);}
	col.needsUpdate = true;
	return <points geometry={geo} renderOrder={6}><pointsMaterial size={taille} sizeAttenuation vertexColors map={halo()} transparent depthWrite={false} {...ADDITIF} toneMapped={false} fog={false} /></points>;
};

// ---------------------------------------------------------------- insigne, toque
/** Insigne de l'académie : disque à bord doré, flamme au centre (`c` = couleur de la maison ou blanc nacré) ; regarde vers +z. */
export const Insigne: React.FC<{p: V3; ry: number; c: string; blanc?: boolean; s?: number; t?: number}> = ({p, ry, c, blanc, s = 1, t = 0}) => {
	const col = blanc ? "#f6f2ff" : c, em = blanc ? "#c8d4ff" : c, ei = blanc ? 1.1 + 0.2 * Math.sin(t * 5) : 0.5;
	return <group position={p} rotation={[0, ry, 0]} scale={s}>
		<mesh scale={[0.2, 0.3, 0.05]}><sphereGeometry args={[1, 12, 10]} /><meshStandardMaterial color={col} emissive={em} emissiveIntensity={ei} roughness={0.3} metalness={0.2} toneMapped={false} /></mesh>
		<mesh position={[0, 0.3, 0]} scale={[0.12, 0.3, 0.04]}><coneGeometry args={[1, 2, 8]} /><meshStandardMaterial color={col} emissive={em} emissiveIntensity={ei} roughness={0.3} toneMapped={false} /></mesh>
		<mesh position={[0.1, 0.18, 0]} rotation={[0, 0, -0.5]} scale={[0.06, 0.18, 0.03]}><coneGeometry args={[1, 2, 6]} /><meshStandardMaterial color={col} emissive={em} emissiveIntensity={ei} toneMapped={false} /></mesh>
		<mesh position={[0, -0.02, -0.04]} scale={[0.27, 0.37, 0.02]}><sphereGeometry args={[1, 12, 10]} /><meshStandardMaterial color="#d6a437" metalness={0.8} roughness={0.3} /></mesh>
	</group>;
};
/** Toque de boulanger (`extraTete` : repère du centre de la tête, haut à +0,6). */
export const Toque: React.FC = () => <group position={[0, 0.66, -0.02]}>
	<mesh><cylinderGeometry args={[0.52, 0.5, 0.36, 14]} /><meshStandardMaterial color="#f4f0e8" roughness={0.9} /></mesh>
	<mesh position={[0, 0.42, 0]} scale={[1.15, 0.75, 1.15]}><sphereGeometry args={[0.52, 14, 10]} /><meshStandardMaterial color="#f8f4ec" roughness={0.9} /></mesh>
</group>;

// ---------------------------------------------------------------- yeux rouges de l'ombre de Côme
let TEX_ROUGE: THREE.Texture | null = null;
const texRouge = () => {
	if (TEX_ROUGE) return TEX_ROUGE;
	const c = document.createElement("canvas"); c.width = 128; c.height = 64; const g = c.getContext("2d")!;
	g.fillStyle = "#ffe9dc"; g.beginPath(); g.moveTo(4, 34); g.quadraticCurveTo(64, -6, 124, 34); g.quadraticCurveTo(64, 66, 4, 34); g.fill();
	g.fillStyle = "#ff1a10"; g.beginPath(); g.ellipse(64, 34, 22, 20, 0, 0, 7); g.fill(); g.fillStyle = "#300000"; g.beginPath(); g.ellipse(64, 34, 5, 17, 0, 0, 7); g.fill();
	const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (TEX_ROUGE = t);
};
/** Visage de l'ombre de Côme (`extraTeteSil` de Perso4) : deux yeux rouges peints sur la coque de la tête, `k` 0…1 = ouverture. */
let TEX_ROUGE2: THREE.CanvasTexture | null = null;
const texRouge2 = () => {
	if (TEX_ROUGE2) return TEX_ROUGE2;
	const c = document.createElement("canvas"); c.width = FACE_W; c.height = FACE_H; const g = c.getContext("2d")!, PX = FACE_PX;
	const X = (x: number, y: number) => FACE_W / 2 + 0.6 * Math.asin(x / rTete(y)) * PX, Y = (y: number) => FACE_H / 2 - y * PX;
	for (const cote of [-1, 1]) {
		const cx = X(cote * 0.2, 0.08), cy = Y(0.08), w = 0.3 * PX, h = 0.15 * PX;
		g.save(); g.beginPath(); g.moveTo(cx - w / 2, cy + h * 0.05); g.quadraticCurveTo(cx, cy - h * 1.12, cx + w / 2, cy + h * 0.05); g.quadraticCurveTo(cx, cy + h, cx - w / 2, cy + h * 0.05); g.closePath(); g.fillStyle = "#ffe9dc"; g.fill(); g.clip();
		g.fillStyle = "#ff1a10"; g.beginPath(); g.ellipse(cx, cy, w * 0.21, h * 0.9, 0, 0, 7); g.fill(); g.fillStyle = "#300000"; g.beginPath(); g.ellipse(cx, cy, w * 0.05, h * 0.85, 0, 0, 7); g.fill(); g.restore();
	}
	const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (TEX_ROUGE2 = t);
};
export const VisageRouge: React.FC<{k: number}> = ({k}) => k <= 0.02 ? null :
	<mesh geometry={geoCoque()} renderOrder={9}><meshBasicMaterial map={texRouge2()} transparent opacity={Math.min(1, k * 1.6)} depthTest depthWrite={false} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2} toneMapped={false} color={new THREE.Color(2.6, 1.6, 1.6)} /></mesh>;

// ---------------------------------------------------------------- grimoire fermé depuis mille ans
const texPages = (() => {
	let tt: THREE.CanvasTexture | null = null;
	return () => {
		if (tt) return tt;
		const c = document.createElement("canvas"); c.width = 1024; c.height = 700; const g = c.getContext("2d")!;
		g.fillStyle = "#e4d3a6"; g.fillRect(0, 0, 1024, 700);
		const gr = g.createRadialGradient(512, 350, 120, 512, 350, 620); gr.addColorStop(0, "rgba(255,244,210,0)"); gr.addColorStop(1, "rgba(120,80,30,0.45)"); g.fillStyle = gr; g.fillRect(0, 0, 1024, 700);
		g.fillStyle = "rgba(90,60,25,0.5)"; g.fillRect(508, 0, 8, 700);
		const encre = "#2a1a0e";
		// deux silhouettes d'ombre côte à côte, chacune avec ses yeux, au-dessus d'une ville en flammes
		const silh = (cx: number, ech: number) => {
			g.fillStyle = encre; g.beginPath(); g.ellipse(cx, 150, 34 * ech, 40 * ech, 0, 0, 7); g.fill();
			g.beginPath(); g.moveTo(cx - 78 * ech, 330); g.quadraticCurveTo(cx - 70 * ech, 196, cx, 192); g.quadraticCurveTo(cx + 70 * ech, 196, cx + 78 * ech, 330); g.closePath(); g.fill();
			g.fillStyle = "#e4d3a6"; for (const dx of [-14, 14]) {g.beginPath(); g.ellipse(cx + dx * ech, 146, 8 * ech, 4 * ech, 0, 0, 7); g.fill();}
		};
		silh(300, 1.5); silh(724, 1.5);
		// ville en flammes
		g.fillStyle = encre; for (let i = 0; i < 17; i++) {const x = 40 + i * 56, h = 60 + ((i * 53) % 90); g.fillRect(x, 640 - h, 44, h); g.beginPath(); g.moveTo(x - 4, 640 - h); g.lineTo(x + 22, 612 - h); g.lineTo(x + 48, 640 - h); g.fill();}
		g.strokeStyle = "#8a2a0e"; g.lineWidth = 6; g.lineCap = "round"; for (let i = 0; i < 24; i++) {const x = 60 + i * 38, y = 520 - ((i * 37) % 70); g.beginPath(); g.moveTo(x, y + 70); g.quadraticCurveTo(x - 14, y + 30, x + 4, y); g.quadraticCurveTo(x + 8, y + 30, x + 22, y + 52); g.stroke();}
		// légende illisible
		g.fillStyle = "rgba(42,26,14,0.8)"; for (let l = 0; l < 3; l++) {let x = 190; while (x < 834) {const w = 20 + ((x * 7 + l * 13) % 40); g.fillRect(x, 392 + l * 26, w, 6); x += w + 12;}}
		tt = new THREE.CanvasTexture(c); tt.colorSpace = THREE.SRGBColorSpace; return tt;
	};
})();
/** Gros grimoire posé à plat : `p` = le dos (la reliure), les pages s'étendent vers +x, la couverture pivote autour du dos (`ouvert` 0…1) et se couche à gauche ;
 *  la double page peinte (deux silhouettes d'ombre, ville en flammes) se lit depuis +z (le lecteur) ; `ry` tourne le livre. */
export const Grimoire: React.FC<{p: V3; ouvert: number; t: number; s?: number; ry?: number}> = ({p, ouvert, t, s = 1, ry = 0}) => {
	const o = lis(ouvert), W = 0.62, D = 0.86;
	return <group position={p} rotation={[0, ry, 0]} scale={s}>
		<mesh position={[W / 2, 0.07, 0]}><boxGeometry args={[W, 0.14, D]} /><meshStandardMaterial color="#e2d2a2" roughness={0.9} /></mesh>
		{/* v3 : la page de gauche et la double page grandissent avec l'ouverture (plus d'apparition d'un coup) */}
		{o > 0.003 && <group position={[0, 0.05, 0]} scale={[Math.max(0.001, o), 1, 1]}><mesh position={[-W / 2, 0, 0]}><boxGeometry args={[W, 0.1, D]} /><meshStandardMaterial color="#e2d2a2" roughness={0.9} /></mesh></group>}
		{o > 0.2 && <group scale={[Math.max(0.001, Math.min(1, (o - 0.2) / 0.6)), 1, 1]}><mesh position={[0, o > 0.99 ? 0.143 : 0.147, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[2 * W, D]} /><meshStandardMaterial map={texPages()} roughness={0.9} emissive="#4a3414" emissiveIntensity={0.3} /></mesh></group>}
		<group position={[0, 0.0, 0]} rotation={[0, 0, Math.PI * o]}>
			<mesh position={[W / 2, 0.16, 0]}><boxGeometry args={[W + 0.04, 0.05, D + 0.04]} /><meshStandardMaterial color="#4a1218" roughness={0.65} /></mesh>
			<mesh position={[W / 2, 0.19, 0]}><boxGeometry args={[W * 0.55, 0.02, D * 0.55]} /><meshStandardMaterial color="#d6a437" metalness={0.8} roughness={0.35} /></mesh>
		</group>
		{o < 0.3 && <mesh position={[W + 0.02, 0.1, 0]} scale={[1 - o / 0.3, 1 - o / 0.3, 1 - o / 0.3]}><boxGeometry args={[0.07, 0.14, 0.2]} /><meshStandardMaterial color="#d6a437" metalness={0.8} roughness={0.3} /></mesh>}
		{o > 0.1 && <Halo p={[0, 0.5, 0]} c="#ffe0a0" s={2.2 * o} o={0.22 * Math.min(1, (o - 0.1) / 0.3) + 0 * t} />}
	</group>;
};

// ---------------------------------------------------------------- compteur 1 000 → 10 000
export const formatCompteur = (n: number) => Math.round(n).toLocaleString("fr-FR").replace(/ | /g, " ");

// ---------------------------------------------------------------- le noir qui engloutit une lanterne (a27 v4, plan 3b)
const MAT_MASSE = new THREE.MeshBasicMaterial({color: "#030208"});
const MAT_MASSE_L = new THREE.MeshBasicMaterial({color: new THREE.Color(1.6, 0.5, 3.2), transparent: true, opacity: 0.45, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending, toneMapped: false});
const MAT_TENT = new THREE.MeshBasicMaterial({color: "#030208"});
const MAT_TENT_L = new THREE.MeshBasicMaterial({color: new THREE.Color(1.5, 0.45, 3.0), transparent: true, opacity: 0.55, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending, toneMapped: false});
/** Tube qui s'effile de l'origine (rayon `r`) vers la tête (40 % de `r`). */
const tubeNoir = (pts: THREE.Vector3[], r: number, seg = 26) => {
	const cur = new THREE.CatmullRomCurve3(pts), g = new THREE.TubeGeometry(cur, seg, r, 6, false), p = g.getAttribute("position");
	for (let i = 0; i <= seg; i++) {const c = cur.getPointAt(i / seg), k = 1 - 0.6 * Math.pow(i / seg, 0.8); for (let j = 0; j <= 6; j++) {const q = i * 7 + j; p.setXYZ(q, c.x + (p.getX(q) - c.x) * k, c.y + (p.getY(q) - c.y) * k, c.z + (p.getZ(q) - c.z) * k);}}
	return g;
};
/** Le noir de l'ombre arrive sur la lanterne `c` (centre de sa cage), l'enveloppe et l'étouffe : vrilles à liseré violet qui s'enroulent, masse noire qui gonfle,
 *  nappe noire qui s'étend au sol (`sol` = pied du poteau). `u` 0…1 = avancement (vrilles 0→0,55, masse 0,3→0,9, nappe 0→0,7). */
export const NoirAvale: React.FC<{c: V3; sol: V3; u: number; t: number; r?: number; nappe?: boolean; dec?: V3}> = ({c, sol, u, t, r = 0, nappe = true, dec = [0, 0, 0]}) => {
	const N = 7;
	const vrilles = useMemo(() => Array.from({length: N}, (_, i) => {
		const a = (i / N) * Math.PI * 2 + 0.6, far = 3.6 + 3.4 * hash(i, 1);
		return {o: new THREE.Vector3(c[0] + dec[0] + Math.cos(a) * far * 1.1, c[1] + dec[1] + 2 + 7 * hash(i, 2) - 3, c[2] + dec[2] - 3 - Math.abs(Math.sin(a)) * far), a, w: 0.12 + 0.08 * hash(i, 3), g: i};
	}), [c[0], c[1], c[2]]);
	const geos = useMemo(() => vrilles.map((v, i) => {
		const h = lis(k01(u, 0.0 + 0.02 * i, 0.4 + 0.02 * i)) * (1 - lis(k01(r, 0.15 + 0.04 * i, 0.75 + 0.04 * i)));
		if (h < 0.02) return null;
		const pts: THREE.Vector3[] = [], K = 14;
		for (let k = 0; k <= K; k++) {
			const s = (k / K) * h;     // 0 = origine, 1 = enroulée sur la cage
			const q = new THREE.Vector3().lerpVectors(v.o, new THREE.Vector3(c[0], c[1], c[2]), s * s * (3 - 2 * s) * 0.6 + s * 0.4);
			const spir = Math.pow(s, 3) * 3.4 * Math.PI, rr = (1 - s) * 0.1 + 0.62 * Math.pow(s, 3) * (0.6 + 0.4 * Math.sin(i));
			q.x += Math.cos(spir + v.a) * rr + Math.sin(s * 9 + t * 7 + i) * 0.28 * (1 - s); q.z += Math.sin(spir + v.a) * rr; q.y += Math.sin(spir * 0.5 + i) * rr * 0.5 + 1.4 * Math.sin(s * 3 + t * 4 + i) * (1 - s);
			pts.push(q);
		}
		return {a: tubeNoir(pts, v.w + 0.2 * lis(h)), b: tubeNoir(pts, (v.w + 0.2 * lis(h)) * 1.3)};
	}), [Math.floor(t * 30), u.toFixed(3), r.toFixed(3), vrilles]);
	React.useEffect(() => () => {geos.forEach((g) => {g?.a.dispose(); g?.b.dispose();});}, [geos]);
	const m = lis(k01(u, 0.2, 0.7)) * (1 - lis(k01(r, 0.0, 0.7))), nap = lis(k01(u, 0.0, 0.7)) * (1 - lis(k01(r, 0.1, 0.9)));
	const boules = useMemo(() => Array.from({length: 9}, (_, i) => ({d: [Math.cos(i * 2.4) * 0.4, Math.sin(i * 1.7) * 0.5, Math.sin(i * 2.4) * 0.4] as V3, r: 0.36 + 0.2 * hash(i, 5)})), []);
	return <>
		{geos.map((g, i) => g ? <React.Fragment key={i}><mesh geometry={g.a} material={MAT_TENT} renderOrder={4} /><mesh geometry={g.b} material={MAT_TENT_L} renderOrder={3} /></React.Fragment> : null)}
		{m > 0.01 && <group position={c}>
			{boules.map((b, i) => {const wob = 1 + 0.1 * Math.sin(t * 8 + i * 1.9), r = b.r * m * wob; return <group key={i} position={[b.d[0] * (1 - m * 0.4), b.d[1] * (1 - m * 0.4) + 0.05, b.d[2] * (1 - m * 0.4)]}>
				<mesh material={MAT_MASSE} scale={r} renderOrder={5}><sphereGeometry args={[1, 14, 10]} /></mesh>
				<mesh material={MAT_MASSE_L} scale={r * 1.08} renderOrder={3}><sphereGeometry args={[1, 14, 10]} /></mesh>
			</group>;})}
		</group>}
		{nappe && nap > 0.01 && <group position={[sol[0], 0.09, sol[2]]} rotation={[-Math.PI / 2, 0, 0]}>
			<mesh renderOrder={2}><circleGeometry args={[0.4 + 3.4 * nap, 36]} /><meshBasicMaterial color="#020106" transparent opacity={0.9} depthWrite={false} /></mesh>
			<mesh position={[0, 0, 0.01]} renderOrder={3}><ringGeometry args={[(0.4 + 3.4 * nap) * 0.97, (0.4 + 3.4 * nap) * 1.07, 36]} /><meshBasicMaterial color={new THREE.Color(1.4, 0.42, 2.8)} transparent opacity={0.6} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></mesh>
		</group>}
	</>;
};
