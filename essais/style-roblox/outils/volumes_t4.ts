// Volumes d'un personnage t4 (R6) pour les contrôles chiffrés (20/12/2026, v11-pont-p2 v3) : d'après `squelette4` (Perso4.tsx).
//  - tête : capsule verticale de rayon 0,6 (cylindre bombé de 1,2 de large) ;
//  - torse : deux boîtes orientées (bas : repère du torse, haut : repère plié à la taille), 2 × 1 × 1 chacune ;
//  - bras : capsules épaule → coude → paume (rayon 0,47), jambes : hanche → pied (0,45).
// Distances en unités du monde (taille comprise) ; < 0 = recouvrement.
import * as THREE from "three";
import {squelette4} from "../src/t4/Perso4";

export type Prim = {a: THREE.Vector3; b: THREE.Vector3; r: number; part: string};
export type Boite = {m: THREE.Matrix4; inv: THREE.Matrix4; c: THREE.Vector3; h: THREE.Vector3; s: number; part: string};
export type Corps = {nom: string; prims: Prim[]; boites: Boite[]; sk: ReturnType<typeof squelette4>};

export const corpsDe = (nom: string, sk: ReturnType<typeof squelette4>, O: THREE.Vector3): Corps => {
	const s = sk.taille, T = new THREE.Matrix4().makeTranslation(O.x, O.y, O.z);
	const prims: Prim[] = [];
	const tm = T.clone().multiply(sk.tete);
	prims.push({a: new THREE.Vector3(0, -0.05, 0).applyMatrix4(tm), b: new THREE.Vector3(0, 0.05, 0).applyMatrix4(tm), r: 0.6 * s, part: "tete"});
	sk.bras.forEach((b, c) => {
		const ep = b.epaule.clone().add(O), co = b.coude.clone().add(O), ma = b.main.clone().add(O);
		// le bras part du haut de l'épaule (pivot) : on commence la capsule 0,45 plus bas pour ne pas compter le torse voisin
		prims.push({a: ep.clone().lerp(co, 0.5), b: co, r: 0.47 * s, part: c ? "brasD" : "brasG"}, {a: co, b: ma, r: 0.45 * s, part: c ? "mainD" : "mainG"});
	});
	sk.jambes.forEach((j, c) => prims.push({a: j.hanche.clone().add(O), b: j.pied.clone().add(O), r: 0.45 * s, part: c ? "jambeD" : "jambeG"}));
	const boites: Boite[] = [[sk.torse, 0.5, "torse"], [sk.haut, 1.5, "torse"]].map(([m0, y, part]) => {
		const m = T.clone().multiply(m0 as THREE.Matrix4);
		return {m, inv: m.clone().invert(), c: new THREE.Vector3(0, y as number, 0), h: new THREE.Vector3(1, 0.5, 0.5), s, part: part as string};
	});
	return {nom, prims, boites, sk};
};
/** Distance signée d'un point du monde à une boîte orientée (unités du monde). */
export const dBoite = (p: THREE.Vector3, b: Boite) => {
	const q = p.clone().applyMatrix4(b.inv).sub(b.c), d = [Math.abs(q.x) - b.h.x, Math.abs(q.y) - b.h.y, Math.abs(q.z) - b.h.z];
	const dehors = Math.hypot(Math.max(d[0], 0), Math.max(d[1], 0), Math.max(d[2], 0));
	return (dehors > 0 ? dehors : Math.max(d[0], d[1], d[2])) * b.s;
};
const POINTS_BOITE = (() => {const r: number[][] = []; for (const x of [-1, -0.5, 0, 0.5, 1]) for (const y of [-1, 0, 1]) for (const z of [-1, 0, 1]) if (Math.abs(x) === 1 || Math.abs(y) === 1 || Math.abs(z) === 1) r.push([x, y, z]); return r;})();
export const pointsBoite = (b: Boite) => POINTS_BOITE.map(([x, y, z]) => new THREE.Vector3(b.c.x + x * b.h.x, b.c.y + y * b.h.y, b.c.z + z * b.h.z).applyMatrix4(b.m));
// distance entre deux segments (Ericson)
export const segSeg = (p1: THREE.Vector3, q1: THREE.Vector3, p2: THREE.Vector3, q2: THREE.Vector3) => {
	const d1 = q1.clone().sub(p1), d2 = q2.clone().sub(p2), r = p1.clone().sub(p2), a = d1.dot(d1), e = d2.dot(d2), f = d2.dot(r);
	let s = 0, t = 0;
	if (a <= 1e-9 && e <= 1e-9) return p1.distanceTo(p2);
	if (a <= 1e-9) {t = THREE.MathUtils.clamp(f / e, 0, 1);}
	else {
		const c = d1.dot(r);
		if (e <= 1e-9) {s = THREE.MathUtils.clamp(-c / a, 0, 1);}
		else {
			const b = d1.dot(d2), den = a * e - b * b;
			s = den !== 0 ? THREE.MathUtils.clamp((b * f - c * e) / den, 0, 1) : 0;
			t = (b * s + f) / e;
			if (t < 0) {t = 0; s = THREE.MathUtils.clamp(-c / a, 0, 1);} else if (t > 1) {t = 1; s = THREE.MathUtils.clamp((b - c) / a, 0, 1);}
		}
	}
	return p1.clone().addScaledVector(d1, s).distanceTo(p2.clone().addScaledVector(d2, t));
};
const primBoiteD = (p: Prim, b: Boite) => {let m = 1e9; for (let i = 0; i <= 10; i++) m = Math.min(m, dBoite(p.a.clone().lerp(p.b, i / 10), b) - p.r); return m;};
const boiteBoiteD = (A: Boite, B: Boite) => Math.min(...pointsBoite(A).map((p) => dBoite(p, B)), ...pointsBoite(B).map((p) => dBoite(p, A)));
/** Distance minimale entre deux corps ; `exclu(partA, partB)` = paire à ignorer (contact voulu). */
export const distCorps = (A: Corps, B: Corps, exclu: (pa: string, pb: string) => boolean = () => false) => {
	let m = 1e9, qui = "";
	const essai = (d: number, pa: string, pb: string) => {if (!exclu(pa, pb) && d < m) {m = d; qui = `${A.nom}.${pa}/${B.nom}.${pb}`;}};
	for (const p of A.prims) for (const q of B.prims) essai(segSeg(p.a, p.b, q.a, q.b) - p.r - q.r, p.part, q.part);
	for (const p of A.prims) for (const b of B.boites) essai(primBoiteD(p, b), p.part, b.part);
	for (const b of A.boites) for (const q of B.prims) essai(primBoiteD(q, b), b.part, q.part);
	for (const a of A.boites) for (const b of B.boites) essai(boiteBoiteD(a, b), a.part, b.part);
	return {d: m, qui};
};
/** Distance d'un corps à une boîte alignée du monde [mn, mx] (sol, mur, appui). */
export const distBoiteMonde = (A: Corps, mn: number[], mx: number[]) => {
	const c = new THREE.Vector3((mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2);
	const B: Boite = {m: new THREE.Matrix4().makeTranslation(c.x, c.y, c.z), inv: new THREE.Matrix4().makeTranslation(-c.x, -c.y, -c.z), c: new THREE.Vector3(), h: new THREE.Vector3((mx[0] - mn[0]) / 2, (mx[1] - mn[1]) / 2, (mx[2] - mn[2]) / 2), s: 1, part: "decor"};
	let m = 1e9, qui = "";
	for (const p of A.prims) {const d = primBoiteD(p, B); if (d < m) {m = d; qui = p.part;}}
	for (const b of A.boites) {const d = Math.min(...pointsBoite(b).map((p) => dBoite(p, B)), ...pointsBoite(B).map((p) => dBoite(p, b))); if (d < m) {m = d; qui = b.part;}}
	return {d: m, qui};
};
