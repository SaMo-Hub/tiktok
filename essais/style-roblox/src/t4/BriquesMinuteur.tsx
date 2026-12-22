// Briques en cache de « Le minuteur » : géométries et matériaux créés UNE fois (jamais pendant le rendu).
import React from "react";
import * as THREE from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {alea, toile, G} from "./Tex4";

export type V3 = [number, number, number];
const cG = new Map<string, THREE.BufferGeometry>(), cM = new Map<string, THREE.Material>();
export const memoG = <T extends THREE.BufferGeometry>(k: string, f: () => T): T => {let g = cG.get(k) as T | undefined; if (!g) {g = f(); cG.set(k, g);} return g;};
export const memoM = <T extends THREE.Material>(k: string, f: () => T): T => {let m = cM.get(k) as T | undefined; if (!m) {m = f(); cM.set(k, m);} return m;};
export const rbox = (w: number, h: number, d: number, r = 0.04) => memoG(`mn-rb${w},${h},${d},${r}`, () => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)));
export const cyl = (r1: number, r2: number, h: number, n = 20) => memoG(`mn-c${r1},${r2},${h},${n}`, () => new THREE.CylinderGeometry(r1, r2, h, n));
export const sph = (r: number, n = 16) => memoG(`mn-s${r},${n}`, () => new THREE.SphereGeometry(r, n, Math.round(n * 0.7)));
export const std = (c: string, rug = 0.75, metal = 0) => memoM(`mn-m${c}${rug}${metal}`, () => new THREE.MeshStandardMaterial({color: c, roughness: rug, metalness: metal}));
export const emi = (c: string, k = 1.5) => memoM(`mn-e${c}${k}`, () => new THREE.MeshBasicMaterial({color: new THREE.Color(c).multiplyScalar(k), toneMapped: false}));
/** Matière à texture peinte (cache par clé) ; `rep` = répétitions. */
export const peint = (cle: string, w: number, h: number, dessin: (g: G, r: () => number) => void, rep: [number, number] = [1, 1], o: THREE.MeshStandardMaterialParameters = {}) => memoM(`mn-p${cle}`, () => {
	const r = alea([...cle].reduce((a, c) => (Math.imul(a, 31) + c.charCodeAt(0)) | 0, 11));
	const t = toile(`mn-${cle}`, w, h, (g) => dessin(g, r)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]);
	return new THREE.MeshStandardMaterial({map: t, roughness: 0.82, ...o});
});

/** Boîte aux coins arrondis posée par son centre. */
export const Bx: React.FC<{p: V3; s: V3; c?: string; m?: THREE.Material; r?: number; rot?: V3; ombre?: boolean; rug?: number}> = ({p, s, c = "#888888", m, r = 0.04, rot, ombre = true, rug = 0.75}) => (
	<mesh geometry={rbox(s[0], s[1], s[2], r)} material={m ?? std(c, rug)} position={p} rotation={rot} castShadow={ombre} receiveShadow />);
export const Cy: React.FC<{p: V3; r: number; h: number; r2?: number; c?: string; m?: THREE.Material; rot?: V3; n?: number; ombre?: boolean}> = ({p, r, h, r2, c = "#888888", m, rot, n = 20, ombre = true}) => (
	<mesh geometry={cyl(r2 ?? r, r, h, n)} material={m ?? std(c)} position={p} rotation={rot} castShadow={ombre} receiveShadow />);
export const Sp: React.FC<{p: V3; r: number; c?: string; m?: THREE.Material; s?: V3; ombre?: boolean}> = ({p, r, c = "#888888", m, s, ombre = true}) => (
	<mesh geometry={sph(r)} material={m ?? std(c)} position={p} scale={s} castShadow={ombre} receiveShadow />);
