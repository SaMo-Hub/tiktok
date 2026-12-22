// Contrôle chiffré des poses de « La fille qui arrête la pluie » (v16), sans rendu : prière de Sora (avant-bras en V qui ne se
// touchent qu'aux mains, aucune traversée), bras croisés de Nao (avant-bras empilés, rien devant le visage), main du passant au
// parapluie (mât à côté de la tête). Usage : bash outils/controle_fille_pluie.sh [prier|croises|parapluie|verif]
import * as THREE from "three";
import {Angles4, repereMain4, squelette4} from "../src/t4/Perso4";
import {pose} from "../src/t4/Poses4";
import {Boite, dBoite, pointsBoite, corpsDe} from "./volumes_t4";
import {PRIER, naoBrasCroises, POSE_PARAPLUIE_FP} from "../src/t4/TroupeFillePluie";

const props = (a: Angles4, taille = 1) => ({nom: "x", t: 0, ampl: 0, pos: [0, 0, 0], lacet: 0, taille, a} as any);
const avantBras = (a: Angles4, cote: 1 | -1, taille = 1): {b: Boite; tip: THREE.Vector3; coude: THREE.Vector3} => {
	const p = props(a, taille), m = repereMain4(p, cote), sk = squelette4(p), coude = sk.bras[cote > 0 ? 0 : 1].coude;
	const tip = new THREE.Vector3(0, -0.18, 0).applyMatrix4(m), c = coude.clone().add(tip).multiplyScalar(0.5);
	const R = new THREE.Matrix4().extractRotation(m), ax = new THREE.Vector3().setFromMatrixColumn(R, 0).normalize(), ay = coude.clone().sub(tip).normalize();
	const az = ax.clone().cross(ay).normalize(), ax2 = ay.clone().cross(az).normalize();
	const M = new THREE.Matrix4().makeBasis(ax2, ay, az).setPosition(c);
	return {b: {m: M, inv: M.clone().invert(), c: new THREE.Vector3(), h: new THREE.Vector3(0.5 * taille, coude.distanceTo(tip) / 2, 0.5 * taille), s: 1, part: "ab"}, tip, coude};
};
const dBB = (A: Boite, B: Boite) => Math.min(...pointsBoite(A).map((q) => dBoite(q, B)), ...pointsBoite(B).map((q) => dBoite(q, A)));
const torse = (a: Angles4, taille = 1) => corpsDe("x", squelette4(props(a, taille)), new THREE.Vector3()).boites;
const f2 = (v: number) => v.toFixed(2), V = (v: THREE.Vector3) => `(${f2(v.x)}, ${f2(v.y)}, ${f2(v.z)})`;
const mode = process.argv[2] ?? "verif";

if (mode === "prier") {
	const res: [number, string][] = [];
	for (const L of [5, 15, 25, 35, 45]) for (const E of [-30, -20, -10, 0]) for (const C of [70, 90, 110, 125, 140]) for (const T of [0, 15, 30, 45, 60, 75]) for (const er of [0, 0.3, 0.55, 0.75]) {
		const arm = [L, E, C, T, 0, 0] as any, a: Angles4 = {brasD: arm, brasG: arm, epaules: [er, 0.05, 0.3], cou: [10, 0, 0]};
		const D = avantBras(a, -1), G = avantBras(a, 1), d = dBB(D.b, G.b), tips = D.tip.distanceTo(G.tip);
		const dT = Math.min(...torse(a).flatMap((t) => [dBB(D.b, t), dBB(G.b, t)]));
		const y = (D.tip.y + G.tip.y) / 2, ecartCoudes = Math.abs(D.coude.x - G.coude.x);
		if (d < 0 || dT < -0.02) continue;
		const pen = Math.abs(tips - 1.0) * 4 + Math.max(0, y - 3.45) * 3 + Math.max(0, 3.0 - y) * 3 + Math.max(0, D.tip.z - 1.3) * 3 + Math.max(0, 0.8 - D.tip.z) * 3 + Math.max(0, 2.0 - ecartCoudes) + Math.max(0, d - 0.08) * 2;
		res.push([pen, `pen ${f2(pen)} bras [${L},${E},${C},${T}] ep ${er} | dAB ${f2(d)} dTorse ${f2(dT)} bouts ${f2(tips)} y ${f2(y)} z ${f2(D.tip.z)} coudes ${f2(ecartCoudes)}`]);
	}
	res.sort((x, y) => x[0] - y[0]).slice(0, 8).forEach((r) => console.log(r[1]));
}
if (mode === "croises") {
	const res: [number, string][] = [];
	const base = pose("brasCroises", 0.5);
	for (const LD of [20, 30, 40, 50]) for (const LG of [15, 25, 35, 45]) for (const E of [-30, -15, 0, 6]) for (const C of [85, 95, 105, 115]) for (const T of [80, 90, 100]) for (const er of [0.5, 0.75, 0.9]) for (const av of [0.4, 0.6, 0.8, 1.0]) {
		const a: Angles4 = {...base, brasD: [LD, E, C, T, 45], brasG: [LG, E, C, T, 45], epaules: [er, 0.12, av]};
		const D = avantBras(a, -1, 0.85), G = avantBras(a, 1, 0.85), d = dBB(D.b, G.b);
		const dT = Math.min(...torse(a, 0.85).flatMap((t) => [dBB(D.b, t), dBB(G.b, t)]));
		const hMax = Math.max(D.tip.y, G.tip.y), menton = 4.0 * 0.85;
		const pen = Math.max(0, -d) * 20 + Math.max(0, -0.03 - dT) * 20 + Math.max(0, hMax - (menton - 0.5)) * 8 + Math.max(0, dT - 0.08) * 2 + Math.max(0, d - 0.08) * 2 + Math.abs(D.tip.x - 0.85 * 0.9) * 2 + Math.abs(G.tip.x + 0.85 * 0.9) * 2;
		res.push([pen, `pen ${f2(pen)} D [${LD},${E},${C},${T}] G [${LG},${E},${C},${T}] ep [${er}, 0.12, ${av}] | dAB ${f2(d)} dTorse ${f2(dT)} mains ${V(D.tip)} ${V(G.tip)} menton ${f2(menton)}`]);
	}
	res.sort((x, y) => x[0] - y[0]).slice(0, 8).forEach((r) => console.log(r[1]));
}
if (mode === "parapluie") {
	// main droite à côté de l'épaule, avant-bras qui monte : on cherche une main vers x ≈ -1,5, y ≈ 2,3-2,9 (repère du torse + 2), z 0,1-0,4
	const res: [number, string][] = [];
	for (const L of [0, 10, 20, 30, 40]) for (const E of [0, 8, 16, 24]) for (const C of [80, 95, 110, 125, 140]) for (const T of [-20, 0, 20]) {
		const a: Angles4 = {brasD: [L, E, C, T, 0, 0]};
		const m = repereMain4(props(a), -1), p = new THREE.Vector3().setFromMatrixPosition(m), dT = Math.min(...torse(a).map((t) => dBB(avantBras(a, -1).b, t)));
		if (dT < -0.02) continue;
		const pen = Math.abs(p.x + 1.55) * 2 + Math.max(0, 3.2 - p.y) * 2 + Math.max(0, p.y - 3.5) * 2 + Math.abs(p.z - 0.25) * 2;
		res.push([pen, `pen ${f2(pen)} brasD [${L},${E},${C},${T}] | main ${V(p)} dTorse ${f2(dT)}`]);
	}
	res.sort((x, y) => x[0] - y[0]).slice(0, 6).forEach((r) => console.log(r[1]));
}
if (mode === "verif") {
	const D = avantBras(PRIER, -1), G = avantBras(PRIER, 1);
	console.log(`PRIER : dAB ${f2(dBB(D.b, G.b))} dTorse ${f2(Math.min(...torse(PRIER).flatMap((t) => [dBB(D.b, t), dBB(G.b, t)])))} bouts ${f2(D.tip.distanceTo(G.tip))} mains ${V(D.tip)} ${V(G.tip)}`);
	const n = naoBrasCroises(0.5), ND = avantBras(n, -1, 0.85), NG = avantBras(n, 1, 0.85);
	console.log(`Nao : dAB ${f2(dBB(ND.b, NG.b))} dTorse ${f2(Math.min(...torse(n, 0.85).flatMap((t) => [dBB(ND.b, t), dBB(NG.b, t)])))} mains ${V(ND.tip)} ${V(NG.tip)} (menton ≈ 3.40)`);
	const m = repereMain4(props(POSE_PARAPLUIE_FP), -1);
	const R = new THREE.Matrix4().extractRotation(m).invert(), d = new THREE.Vector3(Math.sin(0.21), Math.cos(0.21), -0.05).normalize().applyMatrix4(R);
	console.log(`Parapluie : main ${V(new THREE.Vector3().setFromMatrixPosition(m))} rx ${f2(Math.atan2(d.z, d.y) * 180 / Math.PI)} rz ${f2(Math.asin(-d.x) * 180 / Math.PI)}`);
}
