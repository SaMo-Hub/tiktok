// Contrôle chiffré du combat de « La main vide » (a54) : distances corps / corps de Eli et Nao (capsules du squelette), sans rendu.
import {eliEtat, naoEtat, squel} from "../src/t4/CombatMV";
import * as THREE from "three";
const segs = (s: ReturnType<typeof squel>) => {
	const P = (m: THREE.Matrix4, y: number) => new THREE.Vector3(0, y, 0).applyMatrix4(m), k = s.taille * 0.82;
	const t = [{a: P(s.haut, 0.2), b: P(s.haut, 1.8), r: 0.62 * k, n: "torse"}, {a: new THREE.Vector3().setFromMatrixPosition(s.tete), b: new THREE.Vector3().setFromMatrixPosition(s.tete), r: 0.62 * s.taille, n: "tete"}];
	for (const [i, br] of s.bras.entries()) t.push({a: br.coude, b: br.main, r: 0.3 * k, n: "bras" + i});
	for (const [i, j] of s.jambes.entries()) t.push({a: j.hanche, b: j.pied, r: 0.38 * k, n: "jambe" + i});
	return t;
};
const pres: Record<string, {t: number; d: number; q: string}> = {};
for (let t = 84.9; t < 137.1; t += 1 / 30) {
	if ((t > 103.75 && t < 104.95) || t < 84.9) continue;
	const A = segs(squel(eliEtat(t))), B = segs(squel(naoEtat(t)));
	let pire = 0, q = "";
	for (const a of A) for (const b of B) {
		let d = 1e9;
		for (let u = 0; u <= 1; u += 0.1) for (let v = 0; v <= 1; v += 0.1) d = Math.min(d, a.a.clone().lerp(a.b, u).distanceTo(b.a.clone().lerp(b.b, v)));
		const pen = a.r + b.r - d;
		if (pen > pire) {pire = pen; q = `${a.n}/${b.n}`;}
	}
	if (pire > 0.25) {const c = Math.round(t * 2) / 2; if (!pres[c] || pres[c].d < pire) pres[c] = {t: +t.toFixed(2), d: +pire.toFixed(2), q};}
}
console.log("pénétrations > 0,25 (Eli/Nao) :", Object.values(pres));
const m = (t: number) => {const E = squel(eliEtat(t)).bras, N = squel(naoEtat(t)).bras; return {t, eliD: E[1].main.toArray().map((x) => +x.toFixed(2)), eliG: E[0].main.toArray().map((x) => +x.toFixed(2)), naoG: N[0].main.toArray().map((x) => +x.toFixed(2)), naoD: N[1].main.toArray().map((x) => +x.toFixed(2)), tete: new THREE.Vector3().setFromMatrixPosition(squel(naoEtat(t)).tete).toArray().map((x) => +x.toFixed(2))};};
console.log(m(105.3)); console.log(m(135.0)); console.log(m(135.4)); console.log(m(136.6));
