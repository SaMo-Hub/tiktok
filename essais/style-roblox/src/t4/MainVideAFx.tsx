// « La main vide » (a54), lot A : nuages mats (poussière, neige, buée), arcs violets, veines, feuilles mortes.
import React, {useMemo} from "react";
import * as THREE from "three";
import {squelette4} from "./Perso4";
import {propsVif} from "./PersoVif4";
import {VIF} from "./Anim4";
import type {V3} from "./Decor4";
import type {Rep} from "./MainVideAOutils";

const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const h = (i: number) => {const x = Math.sin(i * 127.1 + 31.7) * 43758.5453; return x - Math.floor(x);};
// ---------------------------------------------------------------- nuages mats semi-transparents (mêmes props que Poussiere5)
let TEX: THREE.CanvasTexture | null = null;
const tex = () => {
	if (TEX) return TEX;
	const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!;
	for (const [x, y, r] of [[64, 68, 52], [44, 58, 34], [86, 60, 32], [64, 44, 30], [50, 84, 28], [82, 82, 28]]) {
		const d = g.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, "rgba(255,255,255,0.55)"); d.addColorStop(0.6, "rgba(255,255,255,0.32)"); d.addColorStop(1, "rgba(255,255,255,0)");
		g.fillStyle = d; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
	}
	TEX = new THREE.CanvasTexture(c); TEX.colorSpace = THREE.SRGBColorSpace; return TEX;
};
export const Nuage: React.FC<{p: V3; age: number; n?: number; rayon?: number; dur?: number; taille?: number; seed?: number; c?: string; o?: number}> = ({p, age, n = 9, rayon = 5, dur = 2.2, taille = 1.5, seed = 4, c = "#d9c3a0", o = 0.75}) => {
	const N = Math.round(n * 2.2);
	const mats = useMemo(() => Array.from({length: N}, (_, i) => new THREE.SpriteMaterial({map: tex(), color: c, transparent: true, depthWrite: false, rotation: h(seed + i) * 6.3})), [N, c, seed]);
	if (age < 0 || age > dur) return null;
	return <group position={p}>{mats.map((m, i) => {
		const a = cl((age - 0.12 * h(i * 3 + seed)) / (dur * 0.9)); if (a <= 0) return null;
		const u = 1 - (1 - a) ** 3, ang = h(i + seed * 7) * 6.28, R = rayon * (0.25 + 0.75 * h(i * 5 + seed)) * u * 0.8, s = taille * (1 + 2 * u) * (0.7 + 0.6 * h(i * 11 + seed));
		m.opacity = o * Math.min(1, a * 8) * (1 - a) ** 1.3;
		return <sprite key={i} material={m} position={[Math.cos(ang) * R, s * 0.35 + 0.6 * u * h(i * 13), Math.sin(ang) * R]} scale={[s, s * 0.85, 1]} />;
	})}</group>;
};
// ---------------------------------------------------------------- traits brisés (arcs, veines)
const TUBE = new THREE.CylinderGeometry(1, 1, 1, 5, 1).translate(0, 0.5, 0), Y = new THREE.Vector3(0, 1, 0);
const Trait: React.FC<{a: THREE.Vector3; b: THREE.Vector3; r: number; m: THREE.Material}> = ({a, b, r, m}) => {
	const d = b.clone().sub(a), L = d.length();
	return <mesh geometry={TUBE} material={m} position={a.toArray()} quaternion={new THREE.Quaternion().setFromUnitVectors(Y, d.normalize())} scale={[r, L * 1.06, r]} />;
};
const M_ARC = new THREE.MeshBasicMaterial({color: "#8a20ff", toneMapped: false}), M_ARC2 = new THREE.MeshBasicMaterial({color: "#c89aff", toneMapped: false});
/** Petits arcs électriques violets qui sortent d'entre les bandes autour de `p`. */
export const Arcs: React.FC<{p: V3; t: number; n?: number; r?: number}> = ({p, t, n = 6, r = 0.55}) => {
	const pas = Math.floor(t * 14);
	return <group position={p}>{Array.from({length: n}, (_, i) => {
		const s = pas * 17 + i * 5, ang = h(s) * 6.28;
		const pts = [new THREE.Vector3((h(s + 1) - 0.5) * 0.95, (h(s + 2) - 0.5) * 0.7, 0)];
		for (let k = 1; k <= 5; k++) pts.push(new THREE.Vector3(Math.cos(ang) * r * k / 5 + (h(s + k * 3) - 0.5) * 0.24, Math.sin(ang) * r * k / 5 + (h(s + k * 3 + 1) - 0.5) * 0.24, 0.03 * k));
		return <React.Fragment key={i}>{pts.slice(1).map((b, k) => <Trait key={k} a={pts[k]} b={b} r={0.011 - k * 0.0017} m={k > 1 ? M_ARC : M_ARC2} />)}</React.Fragment>;
	})}</group>;
};
const M_VEINE = new THREE.MeshBasicMaterial({color: "#2a0440"}), M_HALO_V = new THREE.MeshBasicMaterial({color: "#6a20b0", transparent: true, opacity: 0.09, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false});
/** Veines fines violet sombre à peine lumineuses : collées à l'épaule et à la base du cou, jamais plus haut que la mâchoire ; `k` 0…1. */
export const Veines: React.FC<{r: Rep; k: number}> = ({r, k}) => {
	const sq = squelette4(propsVif({...r.tn, nom: r.nom, t: r.t, pos: r.p, lacet: r.lacet, a: r.a, ampl: 0.4, humeur: "attentif", vif: r.vif ?? 1.6, parties: r.parties ?? VIF.debout}));
	const T = (x: number, y: number) => new THREE.Vector3(x, y, 0.515).applyMatrix4(sq.haut);
	/** chaque branche : points dans le plan du torse (x vers sa gauche, y depuis les hanches ; le torse finit à y 2) */
	const B: {pts: [number, number][]; u0: number; ep: number}[] = [
		{u0: 0, ep: 0.027, pts: [[-1.38, 1.12], [-1.1, 1.3], [-0.92, 1.52], [-0.66, 1.58], [-0.5, 1.78], [-0.3, 1.8], [-0.16, 1.93]]},
		{u0: 0.2, ep: 0.019, pts: [[-1.1, 1.3], [-0.86, 1.2], [-0.7, 0.98], [-0.46, 0.92], [-0.32, 0.72], [-0.1, 0.66]]},
		{u0: 0.35, ep: 0.017, pts: [[-0.92, 1.52], [-0.96, 1.74], [-0.82, 1.84], [-0.86, 1.95]]},
		{u0: 0.45, ep: 0.015, pts: [[-0.66, 1.58], [-0.42, 1.42], [-0.2, 1.46], [0.02, 1.3]]},
		{u0: 0.6, ep: 0.015, pts: [[-0.5, 1.78], [-0.56, 1.95]]},
		{u0: 0.55, ep: 0.015, pts: [[-0.46, 0.92], [-0.52, 0.66], [-0.4, 0.5]]},
		{u0: 0.7, ep: 0.012, pts: [[-0.2, 1.46], [-0.1, 1.68], [0.08, 1.76]]},
	];
	return <>{B.map((b, j) => {
		const pts = b.pts.map(([x, y]) => T(x, y)), n = pts.length - 1, v = cl((k - b.u0) / (1 - b.u0)) * n;
		return <React.Fragment key={j}>{pts.slice(1).map((q, i) => {
			if (v <= i) return null;
			const fin = pts[i].clone().lerp(q, cl(v - i)), ep = b.ep * (1 - 0.8 * i / n);
			return <React.Fragment key={i}><Trait a={pts[i]} b={fin} r={ep} m={M_VEINE} /><Trait a={pts[i]} b={fin} r={ep * 2} m={M_HALO_V} /></React.Fragment>;
		})}</React.Fragment>;
	})}</>;
};
// ---------------------------------------------------------------- feuilles mortes plates et mates
const G_FEUILLE = (() => {const s = new THREE.Shape(); s.moveTo(0, -1); s.quadraticCurveTo(0.75, -0.35, 0, 1); s.quadraticCurveTo(-0.75, -0.35, 0, -1); return new THREE.ShapeGeometry(s, 5);})();
const M_F = ["#8a4a1e", "#a8601e", "#6a3818", "#b57a2a"].map((c) => new THREE.MeshStandardMaterial({color: c, roughness: 1, side: THREE.DoubleSide}));
export const Feuilles: React.FC<{t: number}> = ({t}) => (<>
	{Array.from({length: 46}, (_, i) => {
		const y = 8.5 - ((t * (1.3 + h(i)) + h(i + 9) * 9) % 8.5), x = -6 + 12 * h(i * 3) + 0.7 * Math.sin(t * 2.1 + i), z = -3.5 + 7 * h(i * 7) + 0.4 * Math.cos(t * 1.7 + i);
		return <mesh key={i} geometry={G_FEUILLE} material={M_F[i % 4]} position={[x, y + 0.1, z]} rotation={[t * (2 + h(i)) + i, t * 3 * h(i + 2), i + Math.sin(t * 3 + i)]} scale={0.27 + 0.14 * h(i + 4)} />;
	})}
	{Array.from({length: 60}, (_, i) => <mesh key={`s${i}`} geometry={G_FEUILLE} material={M_F[(i + 1) % 4]} position={[-7 + 14 * h(i * 5 + 1), 0.03 + 0.001 * i, -5 + 10 * h(i * 9 + 2)]} rotation={[-Math.PI / 2, 0, i * 2.4]} scale={0.16 + 0.1 * h(i)} receiveShadow />)}
</>);
