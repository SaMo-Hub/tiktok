// Contrôle chiffré des contacts de « Le minuteur » p1 (mains sur l'autre, corps qui se traversent, sol / porte), sans rendu. Usage : bash outils/controle_minuteur.sh
import * as THREE from "three";
import {squelette4} from "../src/t4/Perso4";
import {propsVifDoux} from "../src/t4/VifDoux";
import {CONTACTS, DUREE_MINUTEUR_P1, PLANS_MN1, argsAc} from "../src/t4/MinuteurP1";
console.error = () => {};
(globalThis as any).location = {origin: "http://x"}; (globalThis as any).remotion_inputProps = "{}";
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
type Corps = {k: number; tete: THREE.Vector3; haut: THREE.Matrix4; torse: THREE.Matrix4; membres: [string, THREE.Vector3][]; axeTorse: THREE.Vector3[]; mains: THREE.Vector3[]};
const corps = (a: any): Corps => {
	const f = a.G ? a.f : a, G: THREE.Matrix4 | undefined = a.G, sq = squelette4(propsVifDoux(argsAc(f)));
	const g = (m: THREE.Matrix4) => (G ? G.clone().multiply(m) : m), p = (v: THREE.Vector3) => (G ? v.clone().applyMatrix4(G) : v);
	const pos = (m: THREE.Matrix4) => V().setFromMatrixPosition(m);
	const membres: [string, THREE.Vector3][] = [];
	sq.bras.forEach((b, i) => {const n = i ? "D" : "G"; for (let j = 2; j <= 4; j++) membres.push(["avbras" + n, p(b.coude.clone().lerp(b.main, j / 4))]); for (let j = 2; j <= 4; j++) membres.push(["bras" + n, p(b.epaule.clone().lerp(b.coude, j / 4))]);});
	sq.jambes.forEach((j, i) => {for (let u = 2; u <= 4; u++) membres.push(["jambe" + (i ? "D" : "G"), p(j.hanche.clone().lerp(j.pied, u / 4))]);});
	const H = g(sq.haut), T = g(sq.torse);
	const axeTorse: THREE.Vector3[] = [];
	for (const y of [0.3, 1, 1.7]) for (const x of [-0.6, 0, 0.6]) axeTorse.push(V(x, y, 0).applyMatrix4(H));
	return {k: sq.taille, tete: pos(g(sq.tete)), haut: H, torse: T, membres, axeTorse, mains: sq.bras.map((b) => p(b.main))};
};
/** profondeur (>0) d'un point dans la boîte du torse de B (x ±1, y 0…2, z ±0,5 en repère local) ; négatif = dehors (distance). */
const dansTorse = (P: THREE.Vector3, B: Corps) => {
	const l = P.clone().applyMatrix4(B.haut.clone().invert()), d = [1 - Math.abs(l.x), 1 - Math.abs(l.y - 1), 0.5 - Math.abs(l.z)];
	if (d.every((v) => v > 0)) return Math.min(...d) * B.k;
	return -Math.hypot(...d.map((v) => Math.max(0, -v))) * B.k;
};
const DT = 1 / 30;
for (const c of CONTACTS) {
	const pire: Record<string, number> = {}, mains: Record<string, {min: number; max: number}> = {};
	const noter = (k: string, v: number) => {pire[k] = Math.max(pire[k] ?? -9, v);};
	let sol = 9, zmin = 9, zmax = -9;
	for (let d = 0; d <= c.dur + 1e-6; d += DT) {
		const t = c.t0 + d, acts = c.acteurs(t, d), C = Object.fromEntries(Object.entries(acts).map(([n, a]) => [n, corps(a)]));
		for (const [n, X] of Object.entries(C)) {
			for (const m of X.mains) sol = Math.min(sol, m.y);
			for (const [, P] of X.membres) {zmin = Math.min(zmin, P.z); zmax = Math.max(zmax, P.z);}
			for (const m of X.mains) {zmin = Math.min(zmin, m.z); zmax = Math.max(zmax, m.z);}
			void n;
		}
		for (const [a, b] of c.paires) for (const [x, y] of [[a, b], [b, a]]) {
			const A = C[x], B = C[y];
			for (const [nom, P] of A.membres) noter(`${x}.${nom} dans torse ${y}`, dansTorse(P, B));
			for (const P of A.axeTorse) noter(`torse ${x} dans torse ${y}`, dansTorse(P, B));
			noter(`tête ${x} dans torse ${y}`, dansTorse(A.tete, B) + 0.55 * A.k);
			if (x === a) noter(`têtes (chevauchement)`, 1.15 * (A.k + B.k) / 2 - A.tete.distanceTo(B.tete));
			for (const [nom, P] of A.membres) noter(`${x}.${nom} dans tête ${y}`, 0.55 * B.k - P.distanceTo(B.tete));
			A.mains.forEach((m, i) => {const e = -dansTorse(m, B), k = `${x} main ${i ? "D" : "G"} → torse ${y}`; const r = (mains[k] ??= {min: 9, max: 0}); r.min = Math.min(r.min, e); r.max = Math.max(r.max, e);});
		}
	}
	const pb = Object.entries(pire).filter(([, v]) => v > 0.02).sort((a, b) => b[1] - a[1]).slice(0, 8);
	console.log(`== ${c.n} (${c.dur.toFixed(2)} s) sol(mains) ${sol.toFixed(2)} ; z ${zmin.toFixed(2)}…${zmax.toFixed(2)}`);
	for (const [k, v] of pb) console.log(`   PENETRE ${v.toFixed(2)}  ${k}`);
	for (const [k, v] of Object.entries(mains)) if (v.min < 0.8) console.log(`   main ${k} : ${v.min.toFixed(2)}…${v.max.toFixed(2)}`);
}

// ---- mains sur les objets fixes (paume -> point visé, à la fin du geste), et main de Hugo sous le poignet de Lila (23a)
const cible: [string, number, (a: any) => any, number, [number, number, number]][] = [
	["6b cadre de la photo", 0.9, (a) => a.H, 1, [7.42, 3.55, -8.72]],
	["13a manche de la poêle", 0.95, (a) => a.H, 0, [-4.45, 3.7, -6.95]],
	["19d targette", 0.9, (a) => a.H, 0, [0.78, 4.1, -0.62]],
];
for (const [nom, k, qui, main, P] of cible) {
	const c = CONTACTS.find((x) => x.n === nom.split(" ")[0])!, d = c.dur * k, X = corps(qui(c.acteurs(c.t0 + d, d)));
	console.log(`${nom} : paume à ${X.mains[main].distanceTo(V(...P)).toFixed(2)}`);
}
{
	const c = CONTACTS.find((x) => x.n === "23a")!, d = c.dur * 0.97, A = c.acteurs(c.t0 + d, d), H = corps(A.H), L = corps(A.L);
	console.log(`23a main de Hugo sous le poignet de Lila : ${H.mains[0].distanceTo(L.mains[0]).toFixed(2)}`);
}

console.log("plans : " + PLANS_MN1.map((p) => `${p.n} ${p.t.toFixed(2)}`).join(" | ") + ` | durée ${DUREE_MINUTEUR_P1.toFixed(2)}`);

{ // 23a : buste d'Hugo hors du matelas (lit x -6,1…-1,9), à genoux
	const c = CONTACTS.find((x) => x.n === "23a")!;
	let xmin = 9;
	for (let d = 1.3; d <= c.dur; d += DT) {
		const H = corps(c.acteurs(c.t0 + d, d).H);
		for (const x of [-1, 1]) for (const y of [0, 1, 2]) for (const z of [-0.5, 0.5]) xmin = Math.min(xmin, V(x, y, z).applyMatrix4(H.haut).x);
	}
	console.log(`23a buste de Hugo : x mini ${xmin.toFixed(2)} (bord du matelas -1.90 ; exigé ≥ -1.90)`);
}
