// Recherche des places et cibles de mains du train (18a, 18b) sans traversée. Usage : bash outils/opti_fille_pluie_18.sh
import * as THREE from "three";
import {squelette4} from "../src/t4/Perso4";
import {corpsDe, segSeg, dBoite, distBoiteMonde} from "./volumes_t4";
import {K18, sora18, malo18, T18A, T18B, T19A} from "../src/t4/FillePluieB";
import {rendus, M} from "../src/t4/FillePluieCommun";
import {FP} from "../src/t4/LieuFillePluie";
const T = FP.train.O;
const mn = [T[0] - 3.33, T[1] + 1.41, T[2] - 0.77], mx = [T[0] - 2.17, T[1] + 2.03, T[2] + 0.77];
const temps: number[] = []; for (let t = Math.ceil(T18A * 30) / 30; t < T19A; t += 3 / 30) temps.push(t);
temps.push(T18B - 1 / 30);
const corps = (a: any) => corpsDe(a.nom, squelette4(rendus(a) as any), new THREE.Vector3());
const tr = M(18, "travers");
const score = () => {
	let s = 0, prof = 9, pire = 0, ecartA = 9;
	for (const t of temps) {
		const S = corps(sora18(t)), Ma = corps(malo18(t));
		for (const p of S.prims) for (const q of Ma.prims) {
			const d = segSeg(p.a, p.b, q.a, q.b) - p.r - q.r, mains = p.part === "mainD" && q.part === "mainG";
			if (mains && t >= T18B) continue;
			if (d < 0.02) {s += (0.02 - d) * 10; pire = Math.min(pire, d);}
			if (mains) ecartA = Math.min(ecartA, d);
		}
		for (const [U, V] of [[S, Ma], [Ma, S]]) for (const p of U.prims) for (const b of V.boites) {let d = 9; for (let j = 0; j <= 6; j++) d = Math.min(d, dBoite(p.a.clone().lerp(p.b, j / 6), b) - p.r); if (d < 0) s -= d * 5;}
		for (const c of [S, Ma]) for (const p of c.prims) {if (!p.part.startsWith("main")) continue; const d = distBoiteMonde({...c, prims: [p], boites: []}, mn, mx).d; if (d < 0) s -= d * 5;}
		if (t > tr - 0.05 && t < tr + 0.6) {const p = S.prims.find((x) => x.part === "mainD")!, q = Ma.prims.find((x) => x.part === "mainG")!; prof = Math.min(prof, p.b.distanceTo(q.b) - p.r - q.r);}
	}
	s += Math.max(0, prof + 0.4) * 6;                 // la main de Malo doit passer dans la main d'eau
	s += Math.max(0, ecartA - 0.12) * 1.5;            // 18a : mains tout près l'une de l'autre
	return {s, prof, pire, ecartA};
};
const depart = JSON.parse(JSON.stringify(K18));
let graine = 7; const al = () => (graine = (graine * 16807) % 2147483647) / 2147483647;
let best = score(), bk = JSON.parse(JSON.stringify(K18));
const BORNES: Record<string, [number, number][]> = {PS: [[-3.0, -1.9], [2.55, 3.2], [-1.1, -0.1]], PM0: [[-2.6, -1.4], [2.55, 3.4], [0.3, 1.6]], PM1: [[-2.6, -1.3], [2.6, 3.9], [-0.7, 0.8]], PM2: [[-3.0, -1.6], [2.55, 3.3], [-1.0, 0.2]], PM3: [[-2.6, -1.4], [2.55, 3.3], [0.2, 1.4]]};
const t0 = Date.now();
for (let it = 0; it < 4000 && Date.now() - t0 < 300000; it++) {
	const k = JSON.parse(JSON.stringify(bk)), ampli = it % 7 === 0 ? 0.7 : 0.18;
	const cles = ["zS", "zM", ...Object.keys(BORNES)];
	for (let n = 0; n < 1 + Math.floor(al() * 2); n++) {
		const c = cles[Math.floor(al() * cles.length)];
		if (c === "zS") k.zS = Math.max(-2.55, Math.min(-2.2, k.zS + (al() - 0.5) * ampli));
		else if (c === "zM") k.zM = Math.max(2.2, Math.min(2.55, k.zM + (al() - 0.5) * ampli));
		else BORNES[c].forEach(([a, b], i) => {k[c][i] = +Math.max(a, Math.min(b, k[c][i] + (al() - 0.5) * ampli * 1.4)).toFixed(2);});
	}
	Object.assign(K18, k);
	const r = score();
	if (r.s < best.s) {best = r; bk = k; if (r.s < 0.02) break;}
	else Object.assign(K18, bk);
}
console.log(JSON.stringify(bk), JSON.stringify(best));
