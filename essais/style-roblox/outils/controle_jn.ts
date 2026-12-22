// Contrôle chiffré de « Le jour et la nuit » p1 (v18), sans rendu, sur TOUTES les images des plans : acteurs (données pures des plans)
// → squelette4 / repereMain4. Distances de racines et de volumes entre personnages, coque de la barque et pieds des assis, contacts
// (mains, étoile), sauts de paume d'une image à l'autre, caméra trop près d'une tête. Usage : bash outils/controle_jn.sh [--plans 8a,21a]
import * as THREE from "three";
console.error = () => {}; process.on("unhandledRejection", () => {});
import {PLANS_1} from "../src/t4/JourNuitPlans1";
import {PLANS_2} from "../src/t4/JourNuitPlans2";
import {AcT, FIN, argsAc, paume, tete} from "../src/t4/JourNuitCommun";
import {propsVif} from "../src/t4/PersoVif4";
import {squelette4} from "../src/t4/Perso4";
import {JN, coqueY} from "../src/t4/JourNuitBase";
import {corpsDe, distCorps} from "./volumes_t4";

const args = process.argv.slice(2), sel = args.includes("--plans") ? new Set(args[args.indexOf("--plans") + 1].split(",")) : null;
const PLANS = [...PLANS_1, ...PLANS_2], rad = THREE.MathUtils.degToRad;
const O = new THREE.Vector3();
const pos3 = (a: AcT) => (Array.isArray(a.pos) ? new THREE.Vector3(...a.pos) : a.pos.clone());
/** points des cuisses, des tibias et du bas du torse d'un assis (repère du lieu) */
const pointsJambes = (a: AcT) => {
	const sk = squelette4(propsVif(argsAc(a))), T = a.taille ?? 1, ang = (propsVif(argsAc(a)).a ?? {}) as any, out: {p: THREE.Vector3; part: string}[] = [];
	const R = new THREE.Matrix4().compose(pos3(a), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rad(a.lacet), 0)), new THREE.Vector3(T, T, T));
	const M = (x: number, y: number, z: number, e?: THREE.Euler) => {const m = new THREE.Matrix4(); if (e) m.makeRotationFromEuler(e); m.setPosition(x, y, z); return m;};
	if (ang.racine) {R.multiply(M(0, 2 + ang.racine[0], 0, new THREE.Euler(rad(ang.racine[1]), 0, rad(ang.racine[2])))); R.multiply(M(0, -2, 0));}
	for (const [c, j] of [[-1, ang.jambeD], [1, ang.jambeG]] as [number, number[]][]) {
		if (!j) continue;
		const H = R.clone().multiply(M(0.5 * c, 2, 0, new THREE.Euler(rad(j[0]), 0, rad((j[3] ?? 0) * c))));
		const K = H.clone().multiply(M(0, -0.95, 0, new THREE.Euler(rad(j[1]), 0, 0))).multiply(M(0, 0.95, 0));
		for (let y = -0.2; y >= -0.95; y -= 0.25) for (const x of [-0.45, 0.45]) for (const z of [-0.45, 0.45]) out.push({p: new THREE.Vector3(x, y, z).applyMatrix4(H), part: "cuisse"});
		for (let y = -1.05; y >= -2; y -= 0.19) for (const x of [-0.45, 0.45]) for (const z of [-0.45, 0.45]) out.push({p: new THREE.Vector3(x, y, z).applyMatrix4(K), part: "tibia"});
		out.push({p: new THREE.Vector3(0, -2, 0).applyMatrix4(K), part: "pied"});
	}
	void sk; return out;
};
const res: string[] = [];
let prev: Record<string, THREE.Vector3> = {};
for (let i = 0; i < PLANS.length; i++) {
	const p = PLANS[i], fin = Math.min(p.fin ?? 1e9, i + 1 < PLANS.length ? PLANS[i + 1].t : FIN);
	if (sel && !sel.has(p.n)) continue;
	const f0 = Math.ceil(p.t * 30 - 1e-6), f1 = Math.ceil(fin * 30 - 1e-6) - 1;
	let dRac = 1e9, dCorps = 1e9, quiCorps = "", penCoque = 0, quiCoque = "", piedMin = 1e9, piedMax = -1e9, saut = 0, quiSaut = "", cam = 1e9, mains = [1e9, -1e9];
	prev = {};
	const camMur: string[] = []; let ecart = -1;
	for (let f = f0; f <= f1; f++) {
		const t = f / 30, d = t - p.t, c = {t, d, k: d / (fin - p.t), dur: fin - p.t};
		const A = p.acteurs ? p.acteurs(c) : [];
		const v = typeof p.vue === "function" ? p.vue(t) : p.vue;
		const de = new THREE.Vector3(...v.de); if (v.a) de.lerp(new THREE.Vector3(...v.a), c.k);
		{const B = JN.boulangerie.coffre; if (de.y < 0.5 && de.z > 1) camMur.push(`sol t=${t.toFixed(2)}`); if (de.x > B.x0 && de.x < B.x1 && de.z > B.z0 && de.z < B.z1 && de.y < 9) camMur.push(`boulangerie t=${t.toFixed(2)}`);}
		if (p.n === "35a") {const g = A[0]; ecart = Math.max(ecart, Math.abs((g.pos[1] as number) - coqueY((g.pos[0] as number) - JN.barque.pos[0], 0.45)));}
		const C = A.map((a) => corpsDe(a.nom, squelette4(propsVif(argsAc(a))), O));
		A.forEach((a, n) => {
			cam = Math.min(cam, de.distanceTo(new THREE.Vector3(...tete(a))));
			for (const cote of [1, -1] as const) {
				const P = paume(a, cote), cle = a.nom + cote;
				if (prev[cle]) {const s = P.distanceTo(prev[cle]); if (s > saut) {saut = s; quiSaut = `${a.nom} ${cote > 0 ? "G" : "D"} t=${t.toFixed(2)}`;}}
				prev[cle] = P;
			}
			// barque : assis (pos sur les sièges) → jambes contre la coque, pieds au sol
			if ([JN.barque.sieges.gauche, JN.barque.sieges.droite].some((s) => Math.abs((a.pos[2] as number) - s.pos[2]) < 0.01)) for (const q of pointsJambes(a)) {
				const x = q.p.x - JN.barque.pos[0], z = q.p.z - JN.barque.pos[2];
				if (q.part === "pied") {piedMin = Math.min(piedMin, q.p.y); piedMax = Math.max(piedMax, q.p.y);}
				const h = coqueY(x, z), pen = h - q.p.y; // barque retournée : sous la peau = dans la coque
				if (q.part === "tibia" && h > 0 && pen > penCoque) {penCoque = pen; quiCoque = `${a.nom} t=${t.toFixed(2)} x=${x.toFixed(2)} z=${z.toFixed(2)} y=${q.p.y.toFixed(2)}`;}
			}
			for (let m = n + 1; m < A.length; m++) {
				const b = A[m], pa = pos3(a), pb = pos3(b);
				dRac = Math.min(dRac, Math.hypot(pa.x - pb.x, pa.z - pb.z) / Math.max(a.taille ?? 1, b.taille ?? 1));
				const contact = (p.contact ?? []).some(([x, y]) => (x === a.nom && y === b.nom) || (x === b.nom && y === a.nom));
				const D = distCorps(C[n], C[m], (x, y) => contact && /main|bras/.test(x) && /main|bras/.test(y));
				const val = typeof D === "number" ? D : (D as {m: number}).m, q = typeof D === "number" ? "" : (D as {qui: string}).qui;
				if (val < dCorps) {dCorps = val; quiCorps = `${a.nom}/${b.nom} ${q} t=${t.toFixed(2)}`;}
			}
		});
		if (["21a", "8a", "29b", "29c", "30a", "30b", "32a"].includes(p.n) && A.length > 1) {const d2 = paume(A[0], -1).distanceTo(paume(A[1], 1)); mains = [Math.min(mains[0], d2), Math.max(mains[1], d2)];}
	}
	const L = [`${p.n.padEnd(5)} ${p.t.toFixed(2)}→${fin.toFixed(2)} (${(fin - p.t).toFixed(2)} s)`];
	if (dRac < 1e8) L.push(`racines ${dRac.toFixed(2)}×T${dRac < 2.4 ? " !!" : ""}`);
	if (dCorps < 1e8) L.push(`corps ${dCorps.toFixed(2)}${dCorps < -0.05 ? ` !! ${quiCorps}` : ""}`);
	if (piedMin < 1e8) L.push(`pieds y ${piedMin.toFixed(2)}…${piedMax.toFixed(2)} · tibia dans coque ${penCoque.toFixed(2)}${penCoque > 0.12 ? ` !! ${quiCoque}` : ""}`);
	if (saut > 0.3) L.push(`paume max ${saut.toFixed(2)}/image (${quiSaut})`);
	if (cam < 4) L.push(`caméra à ${cam.toFixed(1)} d'une tête !!`);
	if (mains[0] < 1e8) L.push(`paumes ${mains[0].toFixed(2)}…${mains[1].toFixed(2)}`);
	// exceptions voulues (images vérifiées) : 3a filme au ras de la rivière, sous le niveau du sol ; 9a et 9a2 sont à l'intérieur de la boulangerie
	const VOULU: Record<string, string> = {"3a": "sol", "9a": "boulangerie", "9a2": "boulangerie"};
	if (camMur.length) L.push(`caméra ${VOULU[p.n] && camMur.every((m) => m.startsWith(VOULU[p.n])) ? "(voulu) " : "!! "}${camMur[0]}`);
	if (ecart >= 0) L.push(`pieds sur la coque ±${ecart.toFixed(2)}`);
	res.push(L.join(" | "));
}
console.log(res.join("\n"));
