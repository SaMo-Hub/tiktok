// « La flamme blanche » partie 4 : « La foudre » (a25, 17/12/2026) — objets propres à l'épisode (additifs : a22-a24 inchangés).
//  - `Eclair` : arc de foudre dentelé et ramifié (prismes fins, cœur blanc-violet + halo additif), re-tiré toutes les 2 images ;
//    `EclairsCorps` (arcs courts autour d'un corps) ; `ImpactFoudre` (éclat blanc-violet, étincelles, fumée) ;
//  - `MarquesBrulees` (étoiles brûlées sur le sable, braise qui s'éteint) ;
//  - `OmbreLevee` (l'ombre de Milo qui se décolle du sol : silhouette agrandie, six yeux, vrilles) ;
//  - `Torches` (cent torches en couronne, InstancedMesh : flammes qui blanchissent), `CordesLumiere` (sillages de Milo) ;
//  - `EclairBrise` (arc figé qui se fend en éclats anguleux violets) ;
//  - `PlanchesPorte` (porte enfoncée), `Menottes` (chaînes aux poignets) ;
//  - `SableTombant` (couloir sous l'arène), `Couloir` (lieu).
import React, {useLayoutEffect, useMemo, useRef} from "react";
import * as THREE from "three";
import {ADDITIF, Halo, Lot, Maillages, Point, boite, cylindre} from "./Archi4";
import {Etincelles5, Poussiere5, Eclats5, Anneau5, Lumiere5, Feu5} from "./FX5";
import {GrandOeil5} from "./FX5Extra";
import {Flamme, V3} from "./Decor4";
import {alea} from "./Tex4";
import {Perso4, Tenue4, Angles4} from "./Perso4";
import {pose} from "./Poses4";
import {PersoVif4} from "./PersoVif4";
import {VIF} from "./Anim4";
import {matJeu, matUni, pierre2, dalles3, bois2, enduit} from "./Mat4";
import type {Eclairage4Props} from "./Eclairage4";

const cl = THREE.MathUtils.clamp;
export const k01 = (t: number, a: number, b: number) => cl((t - a) / (b - a), 0, 1);
export const lis = (k: number) => k * k * (3 - 2 * k);
export const mx = (a: number, b: number, s: number) => a + (b - a) * s;
const COURBES_DOUX = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const sortie = (k: number) => 1 - Math.pow(1 - cl(k, 0, 1), 3);

// ---------------------------------------------------------------- géométrie : prismes fins le long d'une ligne brisée
const prismes = (pts: V3[], rayon: (i: number) => number): THREE.BufferGeometry => {
	const pos: number[] = [];
	const A = new THREE.Vector3(), B = new THREE.Vector3(), D = new THREE.Vector3(), U = new THREE.Vector3(), W = new THREE.Vector3(), H = new THREE.Vector3();
	for (let i = 0; i < pts.length - 1; i++) {
		A.set(...pts[i]); B.set(...pts[i + 1]); D.subVectors(B, A); if (D.lengthSq() < 1e-8) continue; D.normalize();
		H.set(Math.abs(D.y) > 0.9 ? 1 : 0, Math.abs(D.y) > 0.9 ? 0 : 1, 0); U.crossVectors(D, H).normalize(); W.crossVectors(D, U).normalize();
		const ra = rayon(i), rb = rayon(i + 1);
		const c = (P: THREE.Vector3, r: number, k: number): [number, number, number] => {const a = k * Math.PI / 2; return [P.x + (U.x * Math.cos(a) + W.x * Math.sin(a)) * r, P.y + (U.y * Math.cos(a) + W.y * Math.sin(a)) * r, P.z + (U.z * Math.cos(a) + W.z * Math.sin(a)) * r];};
		for (let k = 0; k < 4; k++) {
			const a0 = c(A, ra, k), a1 = c(A, ra, k + 1), b0 = c(B, rb, k), b1 = c(B, rb, k + 1);
			pos.push(...a0, ...b0, ...a1, ...a1, ...b0, ...b1);
		}
	}
	const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); return g;
};
/** Ligne dentelée de a à b (déplacements latéraux aléatoires, nuls aux extrémités). */
export const chemin = (a: V3, b: V3, seed: number, n = 11, amp = 0.07): V3[] => {
	const r = alea(Math.floor(seed * 977) + 13), A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), D = new THREE.Vector3().subVectors(B, A), L = D.length();
	const d = D.clone().normalize(), h = new THREE.Vector3(Math.abs(d.y) > 0.9 ? 1 : 0, Math.abs(d.y) > 0.9 ? 0 : 1, 0), u = new THREE.Vector3().crossVectors(d, h).normalize(), w = new THREE.Vector3().crossVectors(d, u).normalize();
	const pts: V3[] = [a];
	for (let i = 1; i < n; i++) {
		const f = i / n, env = Math.sin(f * Math.PI) ** 0.6, P = A.clone().addScaledVector(D, f).addScaledVector(u, (r() - 0.5) * 2 * L * amp * env).addScaledVector(w, (r() - 0.5) * 2 * L * amp * env);
		pts.push([P.x, P.y, P.z]);
	}
	pts.push(b); return pts;
};
const COEUR = new THREE.Color(3.4, 3.0, 4.2), LUEUR = new THREE.Color(1.0, 0.38, 2.2);

/** Arc de foudre de `de` vers `vers` : `age` = s depuis l'éclair, `dur` = durée de vie, `w` = épaisseur du cœur. Re-tiré toutes les 2 images (crépite)
 *  sauf `fige` (arc figé : la forme ne change plus). `coul` change la teinte (cœur). */
/** `vrai` (a25 v5) : l'épaisseur est dans la géométrie. Sans lui (ancien comportement, gardé pour les plans déjà validés) tout le tracé est mis à l'échelle autour de l'origine du groupe : l'arc se recroqueville vers (0, 0, 0). */
export const Eclair: React.FC<{de: V3; vers: V3; age: number; dur?: number; seed?: number; w?: number; branches?: number; fige?: boolean; n?: number; amp?: number; halo?: number; vrai?: boolean}> = ({de, vers, age, dur = 0.22, seed = 1, w = 0.11, branches = 2, fige, n = 11, amp = 0.07, halo = 1, vrai}) => {
	const pas = fige ? 0 : Math.floor(Math.max(age, 0) * 30 / 2);
	const vq = 1 - age / dur, epq = w * (0.4 + 0.6 * vq) * (0.85 + 0.3 * Math.abs(Math.sin(age * 90 + seed)));
	const cle = [...de, ...vers].map((x) => x.toFixed(2)).join() + seed + "|" + pas + "|" + n + amp + (vrai ? "|" + epq.toFixed(3) : "");
	const {g1, g2} = useMemo(() => {
		const main = chemin(de, vers, seed * 7.1 + pas * 1.37, n, amp), seg: V3[][] = [main];
		const r = alea(Math.floor(seed * 311) + pas * 5 + 3);
		for (let b = 0; b < branches; b++) {
			const i = 2 + Math.floor(r() * (main.length - 4)), P = main[i], Q = main[i + 1];
			const L = Math.hypot(vers[0] - de[0], vers[1] - de[1], vers[2] - de[2]) * (0.14 + 0.1 * r());
			const dir: V3 = [(r() - 0.5) * 2, (r() - 0.5) * 2, (r() - 0.5) * 2], nn = Math.hypot(...dir) || 1;
			const E: V3 = [P[0] + (Q[0] - P[0]) * 0.5 + dir[0] / nn * L, P[1] + (Q[1] - P[1]) * 0.5 + dir[1] / nn * L, P[2] + (Q[2] - P[2]) * 0.5 + dir[2] / nn * L];
			seg.push(chemin(P, E, seed * 3 + b + pas, 5, 0.12));
		}
		const mk = (k: number) => mergeSeg(seg.map((s, j) => prismes(s, (i) => (j === 0 ? 1 : 0.55) * k * (vrai ? epq : 1) * (1 - 0.55 * i / s.length))));
		return {g1: mk(1), g2: mk(4.2)};
	}, [cle]);
	const m1 = useMemo(() => new THREE.MeshBasicMaterial({color: COEUR, toneMapped: false, fog: false}), []);
	const m2 = useMemo(() => new THREE.MeshBasicMaterial({color: LUEUR, transparent: true, opacity: 0.4, depthWrite: false, toneMapped: false, fog: false, ...ADDITIF}), []);
	if (age < 0 || age > dur) return null;
	const v = 1 - age / dur, ep = w * (0.4 + 0.6 * v) * (0.85 + 0.3 * Math.abs(Math.sin(age * 90 + seed)));
	m2.opacity = 0.42 * v * halo;
	return <group>
		{vrai ? <mesh geometry={g1} material={m1} renderOrder={12} frustumCulled={false} /> : <group scale={[ep, ep, ep]}><mesh geometry={g1} material={m1} renderOrder={12} /></group>}
		{vrai ? <mesh geometry={g2} material={m2} renderOrder={11} frustumCulled={false} /> : <group scale={[ep, ep, ep]}><mesh geometry={g2} material={m2} renderOrder={11} /></group>}
		{halo > 0 && <Halo p={[(de[0] + vers[0]) / 2, (de[1] + vers[1]) / 2, (de[2] + vers[2]) / 2]} c="#b070ff" s={Math.max(3, Math.hypot(vers[0] - de[0], vers[1] - de[1], vers[2] - de[2]) * 0.55)} o={0.18 * v * halo} />}
	</group>;
};
const mergeSeg = (gs: THREE.BufferGeometry[]): THREE.BufferGeometry => {
	let n = 0; for (const g of gs) n += g.getAttribute("position").count;
	const a = new Float32Array(n * 3); let o = 0;
	for (const g of gs) {const p = g.getAttribute("position").array as Float32Array; a.set(p, o); o += p.length;}
	const out = new THREE.BufferGeometry(); out.setAttribute("position", new THREE.BufferAttribute(a, 3)); return out;
};

/** Arcs courts qui crépitent autour d'un corps (centre `p`, rayon `r`) : `n` arcs re-tirés toutes les 2 images. */
export const EclairsCorps: React.FC<{p: V3; t: number; r?: number; n?: number; seed?: number; o?: number; vrai?: boolean}> = ({p, t, r = 1.8, n = 3, seed = 1, o = 1, vrai}) => {
	if (o <= 0.01) return null;
	const pas = Math.floor(t * 30 / 2);
	return <>{Array.from({length: n}, (_, i) => {
		const rr = alea(pas * 17 + i * 5 + seed * 3), a = rr() * 6.28, b = rr() * 6.28, h = (rr() - 0.4) * r * 1.8, ph = (rr() - 0.5) * r * 2.2;
		const de: V3 = [p[0] + Math.cos(a) * r * 0.25, p[1] + h * 0.4, p[2] + Math.sin(a) * r * 0.25], vers: V3 = [p[0] + Math.cos(b) * r, p[1] + h + ph * 0.3, p[2] + Math.sin(b) * r];
		return <Eclair key={i} de={de} vers={vers} age={0.01} dur={0.5} seed={seed * 9 + i + pas * 0.13} w={0.05 * o} branches={1} n={6} amp={0.1} halo={0} fige vrai={vrai} />;
	})}</>;
};

/** Impact d'un éclair sur un point `p` (monde) : éclat blanc-violet qui gonfle, anneau, étincelles, petite fumée. `age` = s depuis le coup. */
export const ImpactFoudre: React.FC<{p: V3; age: number; s?: number; seed?: number; fumee?: boolean}> = ({p, age, s = 1, seed = 1, fumee = false}) => {
	if (age < 0 || age > 1.6) return null;
	const f = Math.exp(-age * 9) * (age < 0.03 ? age / 0.03 : 1);
	return <group>
		<Halo p={p} c="#ffffff" s={5.5 * s * (0.6 + 0.8 * Math.min(1, age * 14))} o={0.85 * f} />
		<Halo p={p} c="#b070ff" s={11 * s} o={0.5 * f} />
		<Anneau5 p={p} age={age} rayon={6 * s} dur={0.4} c="#e6d0ff" />
		<Etincelles5 p={p} age={age} n={22} vitesse={9 * s} dur={0.7} c="#e8c8ff" seed={seed} haut={0.4} />
		{fumee && age > 0.1 && age < 1.2 && <Poussiere5 p={[p[0], p[1] + 0.2, p[2]]} age={age - 0.1} n={3} rayon={0.3 * s} taille={0.1 * s} dur={1.0} c="#4a4048" seed={seed + 3} />}
	</group>;
};

// ---------------------------------------------------------------- marques brûlées sur le sable
let TEX_MARQUE: {noir: THREE.Texture; braise: THREE.Texture} | null = null;
const texMarques = () => {
	if (TEX_MARQUE) return TEX_MARQUE;
	const mk = () => {const c = document.createElement("canvas"); c.width = c.height = 256; return c;};
	const c1 = mk(), g = c1.getContext("2d")!, r = alea(41);
	const f = g.createRadialGradient(128, 128, 0, 128, 128, 52); f.addColorStop(0, "rgba(14,8,6,0.94)"); f.addColorStop(0.5, "rgba(22,13,9,0.6)"); f.addColorStop(1, "rgba(30,18,12,0)");
	g.fillStyle = f; g.fillRect(0, 0, 256, 256);
	g.fillStyle = "rgba(14,8,6,0.9)";
	for (let i = 0; i < 9; i++) {
		const a = (i / 9) * 6.28 + r() * 0.4, L = 70 + r() * 56, w = 0.07 + r() * 0.08;
		g.beginPath(); g.moveTo(128 + Math.cos(a - w) * 14, 128 + Math.sin(a - w) * 14); g.lineTo(128 + Math.cos(a + (r() - 0.5) * 0.25) * L, 128 + Math.sin(a + (r() - 0.5) * 0.25) * L); g.lineTo(128 + Math.cos(a + w) * 14, 128 + Math.sin(a + w) * 14); g.fill();
		const a2 = a + (r() - 0.5) * 0.9, L2 = L * 0.55; g.lineWidth = 3; g.strokeStyle = "rgba(14,8,6,0.8)"; g.beginPath(); g.moveTo(128 + Math.cos(a) * L * 0.5, 128 + Math.sin(a) * L * 0.5); g.lineTo(128 + Math.cos(a2) * (L * 0.5 + L2), 128 + Math.sin(a2) * (L * 0.5 + L2)); g.stroke();
	}
	const c2 = mk(), h = c2.getContext("2d")!, f2 = h.createRadialGradient(128, 128, 0, 128, 128, 70);
	f2.addColorStop(0, "rgba(255,240,200,1)"); f2.addColorStop(0.3, "rgba(255,150,40,0.9)"); f2.addColorStop(1, "rgba(120,20,0,0)"); h.fillStyle = f2; h.fillRect(0, 0, 256, 256);
	const t1 = new THREE.CanvasTexture(c1), t2 = new THREE.CanvasTexture(c2); t1.colorSpace = t2.colorSpace = THREE.SRGBColorSpace;
	return (TEX_MARQUE = {noir: t1, braise: t2});
};
export type Marque = {p: V3; t0: number; r?: number; rot?: number};
/** Étoiles brûlées au sol (une par impact) : noires et permanentes, une braise orange qui s'éteint en ~1,6 s. */
const UneMarque: React.FC<{m: Marque; t: number; i: number; y: number}> = ({m, t, i, y}) => {
	const tx = texMarques();
	const mn = useMemo(() => new THREE.MeshBasicMaterial({map: tx.noir, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}), [tx]);
	const mb = useMemo(() => new THREE.MeshBasicMaterial({map: tx.braise, transparent: true, depthWrite: false, toneMapped: false, ...ADDITIF}), [tx]);
	const geo = useMemo(() => new THREE.PlaneGeometry(1, 1), []);
	const r = m.r ?? 1.5, rot = m.rot ?? i * 2.1, e = Math.exp(-(t - m.t0) * 1.7), k = 0.55 + 0.45 * Math.min(1, (t - m.t0) * 10);
	mb.opacity = 0.9 * e;
	return <group position={[m.p[0], y, m.p[2]]} rotation={[-Math.PI / 2, 0, rot]}>
		<mesh geometry={geo} material={mn} scale={[r * 2.3 * k, r * 2.3 * k, 1]} renderOrder={3} />
		{e > 0.03 && <mesh geometry={geo} material={mb} scale={[r * 2.4, r * 2.4, 1]} renderOrder={4} />}
	</group>;
};
/** Étoiles brûlées au sol (une par impact) : noires et permanentes, une braise orange qui s'éteint en ~1,6 s. */
export const MarquesBrulees: React.FC<{marques: Marque[]; t: number; y?: number}> = ({marques, t, y = 0.07}) =>
	<>{marques.map((m, i) => t >= m.t0 ? <UneMarque key={i} m={m} t={t} i={i} y={y} /> : null)}</>;

// ---------------------------------------------------------------- l'ombre de Milo qui se lève
/** Silhouette noire de Milo agrandie (`s`) derrière lui : `k` 0 (à plat, sous le sol) → 1 (debout, haute), six yeux, vrilles noires qui tirent
 *  vers le haut ; `tord` = torsion (elle se tord en redescendant). `p` = point au sol, `lacet` = direction où elle regarde. */
export const OmbreLevee: React.FC<{tenue: Tenue4; p: V3; lacet: number; k: number; t: number; s?: number; tord?: number; yeux?: number}> = ({tenue, p, lacet, k, t, s = 1.9, tord = 0, yeux = 1}) => {
	if (k <= 0.004) return null;
	const kk = sortie(k), y = -(1 - kk) * 10.5 * s * 0.6;
	const a: Angles4 = {...pose("repos", t), brasD: [24 + 26 * kk, 50 * kk + 10, 24, 0, 0], brasG: [24 + 26 * kk, 50 * kk + 10, 24, 0, 0], cou: [-8 * kk + 12 * tord, 10 * tord, 6 * tord], taille: [6 * tord, 0, 10 * tord], racine: [0, 0, 8 * tord]};
	const la = lacet * Math.PI / 180, fw: V3 = [Math.sin(la), 0, Math.cos(la)], dr: V3 = [Math.cos(la), 0, -Math.sin(la)];
	const tete: V3 = [p[0], p[1] + y + 4.95 * s, p[2]];
	const eyes: [number, number, number][] = [[-0.3, 0.62, 0.36], [0.3, 0.62, 0.36], [-0.78, 0.12, 0.3], [0.78, 0.12, 0.3]];
	const rr = alea(55);
	const vrilles = useMemo(() => Array.from({length: 7}, (_, i) => ({x: (rr() - 0.5) * 3.4, z: (rr() - 0.5) * 2.4, h: 4 + rr() * 5, ph: rr() * 6.28, f: 1.2 + rr()})), []);
	return <group>
		<NoirPlat><Perso4 nom="OmbreL" {...tenue} silhouette pos={[p[0], p[1] + y, p[2]]} lacet={lacet} t={t} ampl={0.5} taille={s} a={a} /></NoirPlat>
		{yeux > 0 && eyes.map(([dx, dy, sc], i) => <PetitOeil key={i} p={[tete[0] + dr[0] * dx * s + fw[0] * 0.7 * s, tete[1] + dy * s, tete[2] + dr[2] * dx * s + fw[2] * 0.7 * s]} lacet={lacet} w={0.62 * s * sc} o={lis(k01(kk, 0.2 + i * 0.05, 0.5 + i * 0.05)) * yeux} />)}
		{vrilles.map((v, i) => {
			const base: V3 = [p[0] + v.x * s * 0.5, p[1] + 0.05, p[2] + v.z * s * 0.5 - 1.2 * s], H = v.h * s * kk * 0.9;
			const pts: V3[] = Array.from({length: 9}, (_, j) => {const f = j / 8; return [base[0] + Math.sin(t * v.f * 2 + v.ph + f * 3) * 0.5 * f * s * (1 + tord), base[1] + f * H, base[2] + Math.cos(t * v.f * 1.6 + v.ph + f * 2.4) * 0.4 * f * s];});
			return <mesh key={i} geometry={prismes(pts, (j) => 0.16 * s * (1 - j / 10))} material={NOIR_BASIC} renderOrder={2} />;
		})}
	</group>;
};
let TEX_PETIT: THREE.Texture | null = null;
const texPetit = () => {
	if (TEX_PETIT) return TEX_PETIT;
	const c = document.createElement("canvas"); c.width = 128; c.height = 64; const g = c.getContext("2d")!;
	g.fillStyle = "#f6f0ff"; g.beginPath(); g.moveTo(4, 36); g.quadraticCurveTo(64, -8, 124, 36); g.quadraticCurveTo(64, 70, 4, 36); g.fill();
	g.fillStyle = "#6a1ac8"; g.beginPath(); g.ellipse(64, 34, 16, 18, 0, 0, 7); g.fill(); g.fillStyle = "#12041e"; g.beginPath(); g.ellipse(64, 34, 5, 16, 0, 0, 7); g.fill();
	const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (TEX_PETIT = t);
};
/** Petit œil d'ombre (sans lumière propre) : amande claire, iris violet, pupille en fente ; `o` 0…1 = paupière. */
export const PetitOeil: React.FC<{p: V3; lacet: number; w: number; o: number}> = ({p, lacet, w, o}) => o <= 0.02 ? null :
	<mesh position={p} rotation={[0, lacet * Math.PI / 180, 0]} scale={[w, w * 0.5 * Math.min(1, o * 1.4), 1]} renderOrder={9}><planeGeometry args={[1, 1]} /><meshBasicMaterial map={texPetit()} transparent opacity={o} toneMapped={false} color={new THREE.Color(2.4, 2.0, 3.0)} /></mesh>;
const NOIR_BASIC = new THREE.MeshBasicMaterial({color: "#05030a", side: THREE.DoubleSide});
/** Rend noir mat (non éclairé) tout ce que contient l'enveloppe, sauf les matières déjà « basic » (yeux blancs). */
export const NoirPlat: React.FC<{children: React.ReactNode}> = ({children}) => {
	const ref = useRef<THREE.Group>(null);
	useLayoutEffect(() => {ref.current?.traverse((o) => {const m = o as THREE.Mesh; if (m.isMesh && !Array.isArray(m.material) && (m.material as THREE.Material).type === "MeshStandardMaterial") {m.material = NOIR_BASIC; m.castShadow = false;}});});
	return <group ref={ref}>{children}</group>;
};

// ---------------------------------------------------------------- cent torches
export const TORCHES_N = 100, TORCHES_R = 33, TORCHES_H = 4.35;
export const posTorche = (i: number, r = TORCHES_R): V3 => {const a = (i / TORCHES_N) * Math.PI * 2; return [Math.sin(a) * r, 0, Math.cos(a) * r];};
export const hautTorche = (i: number): V3 => {const p = posTorche(i); return [p[0], TORCHES_H + 0.4, p[2]];};
/** Torche la plus proche d'un point (monde local de l'arène). */
export const torcheProche = (x: number, z: number) => {let b = 0, d = 1e9; for (let i = 0; i < TORCHES_N; i++) {const p = posTorche(i), q = (p[0] - x) ** 2 + (p[2] - z) ** 2; if (q < d) {d = q; b = i;}} return b;};
const GLOW_GEO = new THREE.PlaneGeometry(1, 1);
let GEO_T: {fut: THREE.BoxGeometry; coupe: THREE.CylinderGeometry; flamme: THREE.BufferGeometry} | null = null;
/** Flamme en goutte (révolution d'un profil à pointe), hauteur 1 pour un rayon 1 : plus lisible qu'une sphère. */
const goutte = () => new THREE.LatheGeometry([[0, 0], [0.55, 0.05], [0.8, 0.3], [0.72, 0.65], [0.46, 1.05], [0.22, 1.55], [0.06, 2.0], [0, 2.3]].map(([x, y]) => new THREE.Vector2(x, y)), 10);
/** Couronne de torches (InstancedMesh : 4 maillages pour les cent) ; `blanches` : torche → degré 0…1 (la flamme blanchit et grandit) ; `n` torches allumées. */
let TEX_GLOW: THREE.Texture | null = null;
const texGlow = () => {
	if (TEX_GLOW) return TEX_GLOW;
	const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!, f = g.createRadialGradient(64, 64, 0, 64, 64, 64);
	f.addColorStop(0, "rgba(255,255,255,1)"); f.addColorStop(0.35, "rgba(255,255,255,0.45)"); f.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = f; g.fillRect(0, 0, 128, 128);
	const tt = new THREE.CanvasTexture(c); tt.colorSpace = THREE.SRGBColorSpace; return (TEX_GLOW = tt);
};
/** `feu` : torches (les plus proches de la caméra, ≤ 8) dont la flamme est un vrai `Feu5` ; les autres gardent la flamme en goutte. Lueur orangée au sol sous chaque torche. */
/** `exactes` (a26 v4, additif) : la grande flamme de chaque torche est posée sur sa torche (sans lui, le vecteur position est réutilisé comme
 *  axe de rotation et les cent grandes flammes s'empilent au centre de l'arène : rendu d'origine gardé pour a25). */
export const Torches: React.FC<{t: number; blanches?: Record<number, number>; n?: number; echelle?: number; feu?: number[]; exactes?: boolean}> = ({t, blanches = {}, n = TORCHES_N, echelle = 1, feu = [], exactes}) => {
	const G = GEO_T ?? (GEO_T = {fut: new THREE.BoxGeometry(0.34, 3.7, 0.34), coupe: new THREE.CylinderGeometry(0.62, 0.36, 0.55, 10), flamme: goutte()});
	const mats = useMemo(() => ({fer: new THREE.MeshStandardMaterial({color: "#2a2630", roughness: 0.6, metalness: 0.5}), or: new THREE.MeshStandardMaterial({color: "#8a6a30", roughness: 0.4, metalness: 0.7}), f1: new THREE.MeshBasicMaterial({color: "#ffffff", toneMapped: false}), f2: new THREE.MeshBasicMaterial({color: "#ffffff", toneMapped: false}), glow: new THREE.MeshBasicMaterial({map: texGlow(), transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false, ...ADDITIF})}), []);
	const rGlow = useRef<THREE.InstancedMesh>(null), rFut = useRef<THREE.InstancedMesh>(null), rCoupe = useRef<THREE.InstancedMesh>(null), rF1 = useRef<THREE.InstancedMesh>(null), rF2 = useRef<THREE.InstancedMesh>(null);
		const cle = Object.entries(blanches).map(([i, k]) => i + ":" + k.toFixed(3)).join() + "|" + t.toFixed(4) + "|" + n + "|" + echelle + "|" + feu.join() + (exactes ? "|x" : "");
	useLayoutEffect(() => {
		const M = new THREE.Matrix4(), c = new THREE.Color(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3();
		for (let i = 0; i < TORCHES_N; i++) {
			const p = posTorche(i), a = (i / TORCHES_N) * Math.PI * 2;
			M.compose(P.set(p[0], 1.85, p[2]), Q.identity(), S.set(1, 1, 1)); rFut.current?.setMatrixAt(i, M);
			M.compose(P.set(p[0], 3.9, p[2]), Q.identity(), S.set(1, 1, 1)); rCoupe.current?.setMatrixAt(i, M);
			const b = blanches[i] ?? 0, on = i < n && !feu.includes(i) ? 1 : 0, vrai = feu.includes(i), fl = 1 + 0.09 * Math.sin(t * 11 + i * 2.1) + 0.05 * Math.sin(t * 19 + i * 1.3), g = (1 + 1.6 * b) * echelle * on * 1.25;
						if (exactes) {Q.setFromAxisAngle(P.set(0, 1, 0), a); M.compose(P.set(p[0] + 0.03 * Math.sin(t * 7 + i), 4.2, p[2]), Q, S.set(0.55 * g, 0.62 * g * fl, 0.55 * g));}
			else M.compose(P.set(p[0] + 0.03 * Math.sin(t * 7 + i), 4.2, p[2]), Q.setFromAxisAngle(P.set(0, 1, 0), a), S.set(0.55 * g, 0.62 * g * fl, 0.55 * g));
			rF1.current?.setMatrixAt(i, M);
			M.compose(P.set(p[0], 4.2, p[2]), Q, S.set(0.28 * g, 0.34 * g * fl, 0.28 * g)); rF2.current?.setMatrixAt(i, M);
			M.compose(P.set(p[0], 0.12, p[2]), Q.setFromAxisAngle(S.set(1, 0, 0), -Math.PI / 2), S.set(1, 1, 1).multiplyScalar((i < n ? 1 : 0) * (5.5 + 5 * b))); rGlow.current?.setMatrixAt(i, M); rGlow.current?.setColorAt(i, c.setRGB(mx(1.2, 2.4, b) * (vrai ? 1 : 0.8), mx(0.5, 2.2, b), mx(0.1, 1.8, b)));
			rF1.current?.setColorAt(i, c.setRGB(mx(1.7, 3.6, b), mx(0.32, 3.4, b), mx(0.02, 3.0, b)));
			rF2.current?.setColorAt(i, c.setRGB(mx(2.1, 4.0, b), mx(0.7, 3.8, b), mx(0.08, 3.6, b)));
		}
		for (const r of [rGlow, rFut, rCoupe, rF1, rF2]) {if (r.current) {r.current.instanceMatrix.needsUpdate = true; if (r.current.instanceColor) r.current.instanceColor.needsUpdate = true;}}
	}, [cle]);
	const lumieres = Object.entries(blanches).filter(([, k]) => k > 0.05).slice(0, 2);
	return <group>
		<instancedMesh ref={rGlow} args={[GLOW_GEO, mats.glow, TORCHES_N]} frustumCulled={false} renderOrder={2} />
		{feu.map((i) => <Feu5 key={i} p={[posTorche(i)[0], 4.1, posTorche(i)[2]]} age={t + i * 0.37} dur={999} forme="nappe" s={0.3 * echelle} seed={(i % 7) + 1} lumiere={0} />)}
		<instancedMesh ref={rFut} args={[G.fut, mats.fer, TORCHES_N]} castShadow frustumCulled={false} />
		<instancedMesh ref={rCoupe} args={[G.coupe, mats.or, TORCHES_N]} castShadow frustumCulled={false} />
		<instancedMesh ref={rF1} args={[G.flamme, mats.f1, TORCHES_N]} frustumCulled={false} renderOrder={5} />
		<instancedMesh ref={rF2} args={[G.flamme, mats.f2, TORCHES_N]} frustumCulled={false} renderOrder={6} />
		{lumieres.map(([i, k]) => <React.Fragment key={i}><pointLight position={hautTorche(+i)} color="#fff4d8" intensity={30 * k} distance={20} decay={1.6} /><Halo p={hautTorche(+i)} c="#fff6e0" s={4 + 5 * k} o={0.4 * k} /></React.Fragment>)}
	</group>;
};

/** Cordes de lumière : sillages (arc légèrement bombé) de `a` à `b`, nés à `t0`, qui s'effacent en `dur` s. */
export type Corde = {a: V3; b: V3; t0: number; dur?: number; h?: number; pousse?: number};
const UneCorde: React.FC<{c: Corde; t: number; ep: number}> = ({c, t, ep}) => {
	const mc = useMemo(() => new THREE.MeshBasicMaterial({color: new THREE.Color(4.2, 3.7, 2.6), toneMapped: false}), []);
	const mg = useMemo(() => new THREE.MeshBasicMaterial({color: new THREE.Color(1.5, 1.15, 0.5), transparent: true, opacity: 0.4, depthWrite: false, toneMapped: false, ...ADDITIF}), []);
	const age = t - c.t0, d = c.dur ?? 1.6, v = 1 - age / d, N = 16, h = c.h ?? 2.5;
	const gr = c.pousse ? COURBES_DOUX(cl(age / c.pousse, 0, 1)) : 1;
	const pts: V3[] = Array.from({length: N + 1}, (_, j) => {const f = j / N, g = f * gr; return [mx(c.a[0], c.b[0], g), mx(c.a[1], c.b[1], g) + h * 4 * g * (1 - g), mx(c.a[2], c.b[2], g)];});
	mg.opacity = 0.42 * v;
	return <group>
		<mesh geometry={prismes(pts, () => 0.11 * ep * (0.3 + 0.7 * v))} material={mc} renderOrder={12} />
		<mesh geometry={prismes(pts, () => 0.5 * ep * (0.3 + 0.7 * v))} material={mg} renderOrder={11} />
	</group>;
};
export const CordesLumiere: React.FC<{cordes: Corde[]; t: number; ep?: number}> = ({cordes, t, ep = 1}) =>
	<>{cordes.map((c, i) => t >= c.t0 && t < c.t0 + (c.dur ?? 1.6) ? <UneCorde key={i} c={c} t={t} ep={ep} /> : null)}</>;

// ---------------------------------------------------------------- éclair brisé comme du verre
const SHARD = new THREE.TetrahedronGeometry(1, 0);
/** Un arc de foudre qui se fige à `t0` (de `de` à `vers`), puis se fend à `tf` en éclats anguleux violets translucides qui tombent et s'éteignent. */
export const EclairBrise: React.FC<{de: V3; vers: V3; t: number; t0: number; tf: number; seed?: number; n?: number}> = ({de, vers, t, t0, tf, seed = 4, n = 46}) => {
	const eclats = useMemo(() => {
		const r = alea(seed * 71 + 5), pts = chemin(de, vers, seed * 3.3, 11, 0.06);
		return Array.from({length: n}, (_, i) => {
			const f = r(), j = Math.min(pts.length - 2, Math.floor(f * (pts.length - 1))), u = f * (pts.length - 1) - j, A = pts[j], B = pts[j + 1];
			return {p: [mx(A[0], B[0], u), mx(A[1], B[1], u), mx(A[2], B[2], u)] as V3, v: [(r() - 0.5) * 5, 1 + r() * 4, (r() - 0.5) * 5] as V3, s: 0.22 + r() * 0.5, rot: [r() * 6, r() * 6, r() * 6] as V3, w: [(r() - 0.5) * 9, (r() - 0.5) * 9, (r() - 0.5) * 9] as V3, c: r()};
		});
	}, [de.join(), vers.join(), seed, n]);
	const mats = useMemo(() => [0, 1, 2].map((i) => new THREE.MeshStandardMaterial({color: ["#b78cff", "#8a5cf0", "#d8c0ff"][i], emissive: ["#8a40ff", "#6a28e8", "#b08cff"][i], emissiveIntensity: 1.5, transparent: true, opacity: 0.7, roughness: 0.15, metalness: 0.2, flatShading: true, depthWrite: false})), []);
	if (t < t0) return null;
	if (t < tf) return <Eclair de={de} vers={vers} age={0.02} dur={0.5} seed={seed} w={0.34} branches={4} fige halo={1.6} />;
	const a = t - tf, e = Math.max(0, 1 - a / 1.7);
	if (e <= 0.001) return null;
	return <group>
		{a < 0.18 && <Eclair de={de} vers={vers} age={a} dur={0.18} seed={seed} w={0.14} branches={3} fige halo={0.6} />}
		{eclats.map((q, i) => {
			const m = mats[i % 3], g = 22, y = Math.max(0.15, q.p[1] + q.v[1] * a - 0.5 * g * a * a);
			m.opacity = 0.7 * Math.min(1, e * 1.8); m.emissiveIntensity = 0.3 + 1.6 * e;
			return <mesh key={i} geometry={SHARD} material={m} position={[q.p[0] + q.v[0] * a * 0.5, y, q.p[2] + q.v[2] * a * 0.5]} rotation={[q.rot[0] + q.w[0] * a, q.rot[1] + q.w[1] * a, q.rot[2] + q.w[2] * a]} scale={[q.s * 0.45, q.s * 1.5 * (0.5 + 0.5 * e), q.s * 0.3]} />;
		})}
		{a < 0.5 && <Etincelles5 p={[(de[0] + vers[0]) / 2, (de[1] + vers[1]) / 2, (de[2] + vers[2]) / 2]} age={a} n={40} vitesse={9} dur={0.9} c="#e0c8ff" seed={seed} />}
	</group>;
};

// ---------------------------------------------------------------- porte enfoncée, chaînes
const MAT_PLANCHE = new THREE.MeshStandardMaterial({color: "#5a3218", roughness: 0.85});
const MAT_PLANCHE_C = new THREE.MeshStandardMaterial({color: "#c89a64", roughness: 0.9});
/** La porte de la chaumière (mur x = +11, z = −2.5) vole en planches vers l'intérieur (−x) à partir de `t0`. Repère local de la chaumière. */
export const PlanchesPorte: React.FC<{t: number; t0: number}> = ({t, t0}) => {
	const pl = useMemo(() => {const r = alea(88); return Array.from({length: 8}, (_, i) => ({z: -2.5 + (i - 3.5) * 0.4, h: 5.6 + r() * 0.8, v: [-9 - r() * 6, 4 + r() * 5, (r() - 0.5) * 6] as V3, w: [(r() - 0.5) * 12, (r() - 0.5) * 8, (r() - 0.5) * 10] as V3, y0: 3.2 + (r() - 0.5) * 0.4}));}, []);
	const a = t - t0;
	if (a < 0) return <>{pl.map((q, i) => <mesh key={i} geometry={boite(0.3, q.h, 0.4)} material={MAT_PLANCHE} position={[11.05, q.y0, q.z]} castShadow />)}</>;
	const g = 24;
	return <group>
		{pl.map((q, i) => {const x = 11.05 + q.v[0] * Math.min(a, 0.6) * 0.55, y = Math.max(0.3, q.y0 + q.v[1] * a - 0.5 * g * a * a); return <mesh key={i} geometry={boite(0.3, q.h, 0.4)} material={i % 3 ? MAT_PLANCHE : MAT_PLANCHE_C} position={[x, y, q.z + q.v[2] * a * 0.3]} rotation={[q.w[0] * Math.min(a, 0.7), q.w[1] * Math.min(a, 0.7), q.w[2] * Math.min(a, 0.7)]} castShadow />;})}
		{a < 1.4 && <Eclats5 p={[10.2, 3.2, -2.5]} age={a} n={30} vitesse={11} taille={0.3} mat={MAT_PLANCHE_C} dur={1.4} seed={5} />}
		{a < 2.4 && <Poussiere5 p={[9.2, 1.0, -2.5]} age={a} rayon={3} n={6} taille={0.7} c="#a89878" dur={2.4} seed={8} />}
		{a < 0.35 && <Halo p={[11, 3.2, -2.5]} c="#ffd8a0" s={14} o={0.6 * (1 - a / 0.35)} />}
	</group>;
};
const MAT_FER = new THREE.MeshStandardMaterial({color: "#6a6e78", roughness: 0.4, metalness: 0.85});
/** Menottes + chaîne entre deux poignets (monde) : `k` 0…1 = la chaîne se tend / les bracelets se ferment ; `claque` = secousse après la fermeture. */
export const Menottes: React.FC<{a: V3; b: V3; t: number; t0: number}> = ({a, b, t, t0}) => {
	const u = t - t0, ferme = lis(k01(u, 0, 0.1)), sag = 0.9 * Math.exp(-Math.max(0, u - 0.1) * 5) * Math.cos(Math.max(0, u - 0.1) * 26) + 0.55;
	const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), N = 9, liens = Array.from({length: N}, (_, i) => {const f = (i + 0.5) / N; return A.clone().lerp(B, f).add(new THREE.Vector3(0, -Math.sin(f * Math.PI) * sag, 0));});
	const dir = new THREE.Vector3().subVectors(B, A).normalize(), ang = Math.atan2(dir.x, dir.z);
	return <group>
		{[A, B].map((P, i) => <mesh key={i} position={P.toArray() as V3} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 1 - 0.0 * ferme]} material={MAT_FER} castShadow><torusGeometry args={[0.46 - 0.04 * ferme, 0.12, 6, 12]} /></mesh>)}
		{liens.map((P, i) => <mesh key={i} position={P.toArray() as V3} rotation={[i % 2 ? Math.PI / 2 : 0, ang + Math.PI / 2, 0.5 * Math.sin(u * 20 + i) * Math.exp(-u * 3)]} material={MAT_FER} castShadow><torusGeometry args={[0.2, 0.06, 5, 8]} /></mesh>)}
		{u > 0.04 && u < 0.5 && <><Etincelles5 p={A.toArray() as V3} age={u - 0.04} n={14} vitesse={6} dur={0.5} c="#ffe8c0" seed={2} /><Etincelles5 p={B.toArray() as V3} age={u - 0.04} n={14} vitesse={6} dur={0.5} c="#ffe8c0" seed={5} /></>}
	</group>;
};

// ---------------------------------------------------------------- sable qui tombe du plafond
export const SableTombant: React.FC<{t: number; z0: number; z1: number; x0?: number; x1?: number; y?: number; n?: number; o?: number}> = ({t, z0, z1, x0 = -3, x1 = 3, y = 10, n = 34, o = 1}) => {
	const mat = useMemo(() => new THREE.MeshBasicMaterial({color: "#c8a468", transparent: true, opacity: 0.7, depthWrite: false, side: THREE.DoubleSide}), []);
	const g = useMemo(() => new THREE.PlaneGeometry(1, 1), []);
	const gs = useMemo(() => {const r = alea(19); return Array.from({length: n}, () => ({x: mx(x0, x1, r()), z: mx(z0, z1, r()), v: 3 + r() * 5, ph: r() * 9, h: 0.08 + r() * 0.2, w: 0.03 + r() * 0.04}));}, [n, z0, z1, x0, x1]);
	mat.opacity = 0.62 * o;
	return <>{gs.map((q, i) => {const yy = y - ((t * q.v + q.ph) % (y + 0.5)); return <mesh key={i} geometry={g} material={mat} position={[q.x, yy, q.z]} scale={[q.w, q.h, 1]} />;})}</>;
};

// ---------------------------------------------------------------- couloir sous l'arène (lieu)
export const COULOIR = {O: [36000, 0, 0] as V3, X: 4.6, Z0: -30, Z1: 30, H: 7.4};
/** Voûte de pierre étroite sous les gradins : deux torches murales (vraies lumières), grille de fer au fond (z −28), sable qui tombe du plafond (l'arène au-dessus). */
export const Couloir: React.FC<{t: number; sansMurG?: boolean}> = ({t, sansMurG}) => {
	const {X, Z0, Z1, H} = COULOIR;
	const lot = useMemo(() => {
		const pi = matJeu("cou-pierre", pierre2("couloir", ["#6a5e52", "#7a6c5c", "#5a5046", "#827462"], "#1e1812", 6), 4, {relief: 1.1});
		const sol = matJeu("cou-sol", dalles3("couloir", ["#5a5048", "#6a5e52", "#4e463e"], "#1a1410", 5), 8, {rug: 0.9});
		const fer = matUni("#1e1b22", 0.5, 0.75);
		const l = new Lot();
		for (const s of [-1, 1]) if (!(sansMurG && s < 0)) l.add(pi, boite(0.8, H, Z1 - Z0 + 4), [s * (X + 0.4), H / 2, (Z0 + Z1) / 2]);
		// fond fermé (z +30) : mur de pierre sombre et grille de fer, plus de trou sur le ciel
		l.box(pi, [0, H / 2, Z1 + 0.6], [2 * X + 2, H, 0.6]);
		for (let i = -4; i <= 4; i++) l.box(fer, [i * 0.95, 3.4, Z1 - 0.1], [0.14, 6.4, 0.14]);
		for (const y of [1.4, 3.2, 5.0]) l.box(fer, [0, y, Z1 - 0.1], [2 * X - 0.3, 0.16, 0.16]);
		l.add(sol, boite(2 * X + 1.6, 0.4, Z1 - Z0 + 4), [0, -0.2, (Z0 + Z1) / 2]);
		l.add(pi, boite(2 * X + 1.6, 0.8, Z1 - Z0 + 4), [0, H + 0.4, (Z0 + Z1) / 2]);
		// voûte : arc brisé tous les 8
		for (let z = Z0; z <= Z1; z += 8) for (const s of [-1, 1]) {l.add(pi, boite(1.0, 1.0, 1.1), [s * (X - 0.2), H - 0.6, z]); l.add(pi, boite(1.6, 0.9, 1.1), [s * (X - 1.1), H - 0.1, z]); l.add(pi, boite(2.2, 0.9, 1.1), [s * (X - 2.3), H + 0.3, z]);}
		// grille de fer au fond
		l.box(pi, [0, H / 2, Z0 - 0.6], [2 * X + 2, H, 0.6]);
		for (let i = -4; i <= 4; i++) l.box(fer, [i * 0.95, 3.4, Z0 + 0.1], [0.14, 6.4, 0.14]);
		for (const y of [1.4, 3.2, 5.0]) l.box(fer, [0, y, Z0 + 0.1], [2 * X - 0.3, 0.16, 0.16]);
		// poutres, caisses
		l.box(matJeu("cou-bois", bois2("cou-b", "#4a2c18", 4), 2), [X - 0.9, 0.9, 12], [1.4, 1.8, 1.4]);
		l.box(matJeu("cou-bois", bois2("cou-b", "#4a2c18", 4), 2), [-X + 1.0, 0.7, -10], [1.6, 1.4, 1.2]);
		return l.fusion();
	}, [sansMurG]);
	return <group>
		<Maillages lot={lot} />
		{[[-1, 4], [1, 7], [-1, -16], [1, 14]].map(([s, z], i) => <group key={i}>
			<mesh geometry={boite(0.3, 0.3, 0.9)} material={matUni("#1e1b22", 0.5, 0.75)} position={[s * (X - 0.2), 5.2, z]} />
			<mesh geometry={cylindre(0.14, 0.2, 1.6, 6)} material={matUni("#4a2c18", 0.9)} position={[s * (X - 0.7), 5.5, z]} rotation={[0, 0, -s * 0.6]} />
			<Flamme p={[s * (X - 1.2), 6.5, z]} s={1.6} t={t} g={i * 2} />
			<Point p={[s * (X - 1.6), 5.4, z]} c="#ff9440" i={i === 1 ? 10 : i === 0 ? 34 : 30} portee={30} />
		</group>)}
		<SableTombant t={t} z0={-14} z1={14} y={H} />
	</group>;
};
export const ECL_COULOIR: Partial<Eclairage4Props> = {amb: "bougies", soleil: {c: "#ff9a50", i: 0.2, ombre: 20}, hemi: ["#ffb060", "#1a0c04", 0.05]};

export {PersoVif4, VIF, Lumiere5, enduit, GrandOeil5};

// ---------------------------------------------------------------- l'ombre au sol de Milo (a25 v4) : silhouette noire nette, six yeux groupés dans la tête
const SIL_OMBRE = (() => {
	const sh = new THREE.Shape(), r = (x0: number, y0: number, x1: number, y1: number) => {sh.moveTo(x0, y0); sh.lineTo(x1, y0); sh.lineTo(x1, y1); sh.lineTo(x0, y1); sh.closePath();};
	sh.moveTo(-0.62, 0); sh.lineTo(0.62, 0); sh.lineTo(0.66, 1.3); sh.lineTo(1.05, 1.5); sh.lineTo(1.12, 3.0); sh.lineTo(0.78, 3.15); sh.lineTo(0.3, 3.35); sh.lineTo(0.34, 3.5);
	sh.absellipse(0, 4.05, 0.62, 0.72, -Math.PI / 2 + 0.5, Math.PI * 1.5 - 0.5, false);
	sh.lineTo(-0.34, 3.5); sh.lineTo(-0.3, 3.35); sh.lineTo(-0.78, 3.15); sh.lineTo(-1.12, 3.0); sh.lineTo(-1.05, 1.5); sh.lineTo(-0.66, 1.3); sh.closePath(); void r;
	return new THREE.ShapeGeometry(sh, 16);
})();
/** Ombre de Milo agenouillé couchée sur le sol, pieds en `p`, allongée vers `dir` (degrés, 0 = +z), `s` = échelle ; six yeux dans la tête qui s'ouvrent l'un après l'autre dès `t0`. */
export const OmbreSol: React.FC<{p: V3; dir: number; t: number; t0: number; s?: number; ecart?: number; dur?: number}> = ({p, dir, t, t0, s = 1.15, ecart = 0.13, dur = 0.25}) => {
	const eyes: [number, number][] = [[-0.34, 0.24], [0, 0.3], [0.34, 0.24], [-0.3, -0.18], [0, -0.24], [0.3, -0.18]];
	return <group position={[p[0], 0.1, p[2]]} rotation={[0, (dir + 180) * Math.PI / 180, 0]} scale={s}>
		<group rotation={[-Math.PI / 2, 0, 0]}>
			<mesh geometry={SIL_OMBRE} renderOrder={6}><meshBasicMaterial color="#020106" polygonOffset polygonOffsetFactor={-4} polygonOffsetUnits={-4} depthWrite={false} /></mesh>
			{eyes.map(([x, y], i) => {const o = lis(k01(t, t0 + i * ecart, t0 + i * ecart + dur)); return o > 0.02 ? <mesh key={i} position={[x * 0.95, 4.05 + y * 0.95, 0.02]} scale={[0.46, 0.46 * 0.5 * Math.min(1, o * 1.4), 1]} renderOrder={9}><planeGeometry args={[1, 1]} /><meshBasicMaterial map={texPetit()} transparent opacity={o} toneMapped={false} color={new THREE.Color(2.4, 2.0, 3.0)} depthWrite={false} /></mesh> : null;})}
		</group>
	</group>;
};

// ---------------------------------------------------------------- fumée grise translucide (Milo après les dix coups)
let TEX_FUMEE: THREE.Texture | null = null;
const texFumee = () => {
	if (TEX_FUMEE) return TEX_FUMEE;
	const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!, f = g.createRadialGradient(64, 64, 0, 64, 64, 64);
	f.addColorStop(0, "rgba(255,255,255,0.8)"); f.addColorStop(0.5, "rgba(255,255,255,0.32)"); f.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = f; g.fillRect(0, 0, 128, 128);
	const tt = new THREE.CanvasTexture(c); tt.colorSpace = THREE.SRGBColorSpace; return (TEX_FUMEE = tt);
};
/** Volutes de fumée grise translucide qui montent de `p`, grossissent et s'effacent ; `k` (0…1) = intensité globale (fondu de sortie). */
export const FumeeGrise: React.FC<{p: V3; t: number; k?: number; n?: number}> = ({p, t, k = 1, n = 6}) => {
	if (k <= 0.01) return null;
	const tex = texFumee();
	return <>{Array.from({length: n}, (_, i) => {
		const cyc = 1.7, u = ((t + i * cyc / n) % cyc) / cyc, id = Math.floor((t + i * cyc / n) / cyc), r = alea(i * 13 + id * 7 + 3);
		const x = p[0] + (r() - 0.5) * 0.7 + 0.5 * u, y = p[1] + 0.2 + 3.3 * u, z = p[2] + (r() - 0.5) * 0.5, sc = 0.7 + 1.9 * u, o = 0.4 * Math.sin(Math.PI * Math.min(1, u * 1.05)) * k;
		return <sprite key={i} position={[x, y, z]} scale={[sc, sc, 1]} renderOrder={4}><spriteMaterial map={tex} color="#6c6c76" transparent opacity={o} depthWrite={false} toneMapped={false} /></sprite>;
	})}</>;
};
