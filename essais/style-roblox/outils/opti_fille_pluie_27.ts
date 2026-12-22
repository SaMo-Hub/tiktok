// Recherche des places et cibles de mains du canapé (27a) sans traversée (seule la main de Malo entre dans la main d'eau).
import * as THREE from "three";
import {squelette4} from "../src/t4/Perso4";
import {corpsDe, segSeg, dBoite, distBoiteMonde} from "./volumes_t4";
import {K27, sora27, malo27, T27A, T27B} from "../src/t4/FillePluieB";
import {rendus} from "../src/t4/FillePluieCommun";
import {FP} from "../src/t4/LieuFillePluie";
const S0 = FP.salon.O;
const bx = (mn: number[], mx: number[]) => [mn.map((v, i) => v + S0[i]), mx.map((v, i) => v + S0[i])];
const DECOR = [bx([-3.95, 0.6, -5.25], [-3.25, 2.5, -2.55]), bx([3.25, 0.6, -5.25], [3.95, 2.5, -2.55]), bx([-3.3, 1.1, -5.3], [3.3, 3.5, -4.7]), bx([-0.62, 1.42, -4.02], [0.62, 2.04, -2.48])];
const temps: number[] = []; for (let t = Math.ceil(T27A * 30) / 30; t < T27B; t += 4 / 30) temps.push(t);
temps.push(T27B - 1 / 30);
const corps = (a: any) => corpsDe(a.nom, squelette4(rendus(a) as any), new THREE.Vector3());
const score = () => {
	let s = 0, pire = 0, fin = 9, fautes: string[] = [];
	for (const t of temps) {
		const S = corps(sora27(t)), Ma = corps(malo27(t));
		for (const p of S.prims) for (const q of Ma.prims) {
			const d = segSeg(p.a, p.b, q.a, q.b) - p.r - q.r;
			if (p.part === "mainD" && q.part === "mainG") {if (d < -0.3) s += (-0.3 - d) * 4; continue;}
			if (d < 0) {s -= d * 10; pire = Math.min(pire, d);}
		}
		for (const [U, V] of [[S, Ma], [Ma, S]]) for (const p of U.prims) for (const b of V.boites) {let d = 9; for (let j = 0; j <= 6; j++) d = Math.min(d, dBoite(p.a.clone().lerp(p.b, j / 6), b) - p.r); if (d < 0) s -= d * 5;}
		for (const c of [S, Ma]) for (const p of c.prims) for (const [mn, mx] of DECOR) {const d = distBoiteMonde({...c, prims: [p], boites: []}, mn, mx).d; if (d < -0.05) {s -= (d + 0.05) * 5; if (t > T27A + 1) fautes.push(p.part);}}
		if (t > T27B - 1) {const p = S.prims.find((x) => x.part === "mainD")!, q = Ma.prims.find((x) => x.part === "mainG")!; fin = Math.min(fin, p.b.distanceTo(q.b) - p.r - q.r);}
	}
	s += Math.max(0, fin + 0.08) * 4;
	return {s, pire, fin, fautes: [...new Set(fautes)].join()};
};
let graine = 11; const al = () => (graine = (graine * 16807) % 2147483647) / 2147483647;
let best = score(), bk = JSON.parse(JSON.stringify(K27));
const BORNES: Record<string, [number, number][]> = {S: [[-0.4, 0.9], [2.4, 3.2], [-2.9, -1.6]], M: [[-0.7, 0.7], [2.6, 3.9], [-2.9, -1.5]], bS: [[10, 55], [-5, 30], [10, 70]], bM: [[10, 55], [-5, 30], [10, 70]]};
const t0 = Date.now();
for (let it = 0; it < 6000 && Date.now() - t0 < 420000; it++) {
	const k = JSON.parse(JSON.stringify(bk)), grand = it % 7 === 0;
	const cles = ["x", ...Object.keys(BORNES)];
	for (let n = 0; n < 1 + Math.floor(al() * 2); n++) {
		const c = cles[Math.floor(al() * cles.length)];
		if (c === "x") k.x = +Math.max(2.0, Math.min(2.28, k.x + (al() - 0.5) * 0.2)).toFixed(2);
		else BORNES[c].forEach(([a, b], i) => {const ech = c[0] === "b" ? 14 : 0.3; k[c][i] = +Math.max(a, Math.min(b, k[c][i] + (al() - 0.5) * ech * (grand ? 4 : 1))).toFixed(2);});
	}
	Object.assign(K27, k);
	const r = score();
	if (r.s < best.s) {best = r; bk = k; if (r.s < 0.01) break;}
	else Object.assign(K27, bk);
}
console.log(JSON.stringify(bk), JSON.stringify(best));
