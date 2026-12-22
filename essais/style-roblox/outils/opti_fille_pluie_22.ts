// 22b : cherche places, bras et caméra pour que les bras de la fillette restent loin de la tête du papa et que son visage ne soit jamais masqué.
// Usage : bash outils/opti_fille_pluie_22.sh [verif]
import * as THREE from "three";
import {squelette4} from "../src/t4/Perso4";
import {corpsDe, segSeg, dBoite, Corps} from "./volumes_t4";
import {K22S, papa22, fillette22, T22B, T23A, PLANS_B} from "../src/t4/FillePluieB";
import {rendus, visage, paume, Ac} from "../src/t4/FillePluieCommun";
const temps: number[] = []; for (let f = Math.ceil(T22B * 30); f / 30 < T23A; f += process.argv[2] ? 1 : 9) temps.push(f / 30);
if (!process.argv[2]) temps.push(T23A - 1 / 30);
const jeu = PLANS_B.find((p) => p.n === "22b")!;
const corps = (a: any) => {const r = rendus(a) as any, sk = squelette4(r); return {sk, c: corpsDe(a.nom, sk, new THREE.Vector3())};};
const occulte = (cam: THREE.Vector3, p: THREE.Vector3, c: Corps, parts: string[]) => {
	for (const q of c.prims) if (parts.includes(q.part) && segSeg(cam, p.clone().lerp(cam, 0.01), q.a, q.b) < q.r + 0.04) return true;
	if (parts.includes("torse")) for (const b of c.boites) for (let j = 1; j < 60; j++) if (dBoite(p.clone().lerp(cam, j / 120), b) < 0) return true;
	return false;
};
const score = () => {
	let s = 0, dmin = 9, masq = 0, masqF = 0, pire = 0, total = 0;
	for (const t of temps) {
		const u = Math.min(1, Math.max(0, (t - T22B) / (T23A + 0.1 - T22B))), uu = u * u * (3 - 2 * u);
		const P = papa22(t, uu), F = fillette22(t, uu), Sa = (() => {let a: any; const R = require("react"); const w = (n: any) => R.Children.forEach(n, (c: any) => {if (!c || typeof c !== "object") return; if (c.type === Ac && c.props.nom === "Sauveteur") a = c.props; else if (c.props?.children) w(c.props.children);}); w(jeu.jeu({t, d: t - T22B, k: u, dur: T23A - T22B})); return a;})();
		const A = corps(P), B = corps(F), C = corps(Sa);
		const v = (jeu.vue as any)(t, t - T22B, T23A - T22B), cam = new THREE.Vector3(...(v.de as [number, number, number]));
		// bras de la fillette (depuis l'épaule) contre la tête du papa
		const tete = A.c.prims.find((q) => q.part === "tete")!;
		for (const b of B.sk.bras) for (const [a0, a1] of [[b.epaule.clone().lerp(b.coude, 0.25), b.coude], [b.coude, b.main]]) {const d = segSeg(a0, a1, tete.a, tete.b) - 0.47 * B.sk.taille - tete.r; dmin = Math.min(dmin, d); if (d < 0.25) s += (0.25 - d) * 20;}
		// visages : points du visage visibles depuis la caméra
		for (const [qui, moi, autres] of [[P, A, [B, C]], [F, B, [A, C]]] as any[]) {
			const m = squelette4(rendus(qui) as any).tete;
			for (const [x, y] of [[0, -0.08], [-0.27, 0.05], [0.27, 0.05], [0, -0.38], [-0.27, -0.25], [0.27, -0.25]]) {
				const p = new THREE.Vector3(x, y, 0.62).applyMatrix4(m);
				const cache = autres.some((o: any) => occulte(cam, p, o.c, ["bras", "brasD", "brasG", "mainD", "mainG", "tete", "torse"])) || occulte(cam, p, moi.c, ["brasD", "brasG", "mainD", "mainG"]);
				total++;
				if (cache) {if (moi === A) {masq++; s += 1.5;} else {masqF++; s += 0.8;}}
			}
			const n = new THREE.Vector3(0, 0, 1).transformDirection(m), vers = cam.clone().sub(new THREE.Vector3().setFromMatrixPosition(m)).normalize();
			const ang = n.dot(vers); if (ang < 0.55) s += (0.55 - ang) * 4;
		}
		// traversées papa / fillette / sauveteur
		for (const [U, V] of [[A, B], [B, C], [A, C]]) for (const p of U.c.prims) for (const q of V.c.prims) {const d = segSeg(p.a, p.b, q.a, q.b) - p.r - q.r; if (d < -0.0) {s -= d * 8; pire = Math.min(pire, d);}}
		for (const [U, V] of [[A, B], [B, A]]) for (const p of U.c.prims) for (const b of V.c.boites) {let d = 9; for (let j = 0; j <= 6; j++) d = Math.min(d, dBoite(p.a.clone().lerp(p.b, j / 6), b) - p.r); if (d < -0.04) s -= (d + 0.04) * 8;}
		// les mains du papa atteignent la fillette, au moins la main proche se voit
		for (const c of [-1, 1] as const) {const h = new THREE.Vector3(...paume(P, c)), F0 = fillette22(t, uu).pos as number[]; const but = new THREE.Vector3(F0[0] + K22S.hx, F0[1] + K22S.hy, F0[2] - c * K22S.hz); s += Math.max(0, h.distanceTo(but) - 0.1) * 4;}
		const mains = ([-1, 1] as const).map((c) => new THREE.Vector3(...paume(P, c)));
		const vues = mains.filter((h) => !occulte(cam, h.clone().lerp(cam, 0.05), B.c, ["brasD", "brasG", "mainD", "mainG", "torse"])).length; if (!vues) s += 1.5;
		// les deux visages dans le champ 9:16
		const c3 = new THREE.PerspectiveCamera(v.fov, 1080 / 1920, 0.1, 3000); c3.position.copy(cam); c3.lookAt(new THREE.Vector3(...(v.vers as [number, number, number]))); c3.updateMatrixWorld();
		for (const q of [P, F]) {const p = new THREE.Vector3(...visage(q).c).project(c3); s += Math.max(0, Math.abs(p.x) - 0.6) * 5 + Math.max(0, p.y - 0.6) * 5 + Math.max(0, -0.35 - p.y) * 5;}
	}
	return {s: s / temps.length, dmin, masq, masqF, total: total / 2, pire};
};
if (process.argv[2]) {console.log(JSON.stringify(score()));}
else {
	let graine = 5; const al = () => (graine = (graine * 16807) % 2147483647) / 2147483647;
	const B: Record<string, [number, number, number]> = {px: [-7.5, -7.0, 0.15], pz: [4.2, 7.8, 0.4], pl: [40, 140, 12], pt: [0, 32, 6], pc: [-22, 22, 8], cx: [-6, 14, 5], cy: [-45, 45, 10], fx: [-5.9, -4.9, 0.15], fy: [7.3, 8.2, 0.15], fz: [5.5, 6.5, 0.2], fl: [55, 125, 10],
		hx: [-0.25, 0.3, 0.1], hy: [1.0, 1.8, 0.15], hz: [1.08, 1.2, 0.04], fov: [34, 46, 2]};
	const V: Record<string, [number, number, number][]> = {bD: [[10, 110, 18], [-5, 70, 12], [0, 40, 10]], bG: [[10, 110, 18], [-5, 70, 12], [0, 40, 10]], de: [[-2, 8, 1.2], [9, 13, 0.6], [10, 20, 1.2]], a: [[-2, 8, 1.2], [9, 13, 0.6], [10, 20, 1.2]], vers: [[-7.2, -5.2, 0.3], [8.2, 9.6, 0.2], [5, 7, 0.3]]};
	const cles = [...Object.keys(B), ...Object.keys(V)];
	const lire = () => JSON.parse(JSON.stringify(K22S));
	let best = score(), bk = lire(); const t0 = Date.now(); let it = 0;
	while (Date.now() - t0 < 450000 && best.s > 0.02) {
		it++; const k: any = JSON.parse(JSON.stringify(bk)), grand = it % 9 === 0 ? 4 : 1;
		for (let n = 0; n < 1 + Math.floor(al() * 3); n++) {
			const c = cles[Math.floor(al() * cles.length)];
			if (B[c]) {const [a, b, e] = B[c]; k[c] = +Math.max(a, Math.min(b, k[c] + (al() - 0.5) * 2 * e * grand)).toFixed(2);}
			else V[c].forEach(([a, b, e], i) => {k[c][i] = +Math.max(a, Math.min(b, k[c][i] + (al() - 0.5) * 2 * e * grand)).toFixed(2);});
		}
		Object.assign(K22S, k);
		const r = score();
		if (r.s < best.s) {best = r; bk = k;} else Object.assign(K22S, bk);
	}
	console.log(it, JSON.stringify(bk), JSON.stringify(best));
}

// ---- 22a (vérification seule) : bras de la fillette contre la tête du papa, visage du papa vu de la caméra
if (process.argv[2]) {
	const P0 = PLANS_B.find((p) => p.n === "22a")!, fin = PLANS_B.find((p) => p.n === "22b")!.t, R = require("react");
	let dmin = 9, masq = 0, total = 0;
	for (let f = Math.ceil(P0.t * 30); f / 30 < fin; f++) {
		const t = f / 30, k = (t - P0.t) / (fin - P0.t), m: any = {};
		const w = (n: any, o: number[]) => R.Children.forEach(n, (c: any) => {if (!c || typeof c !== "object") return; if (c.type === Ac) m[c.props.nom] = {a: c.props, o}; else if (c.props?.children) w(c.props.children, c.props.position ? o.map((v, i) => v + c.props.position[i]) : o);});
		w(P0.jeu({t, d: t - P0.t, k, dur: fin - P0.t}), [0, 0, 0]);
		const tout = Object.entries(m).map(([nom, {a, o}]: any) => {const sk = squelette4(rendus(a) as any), O = new THREE.Vector3(...(o as [number, number, number])); return {nom, sk, O, c: corpsDe(nom, sk, O)};});
		const P = tout.find((x) => x.nom === "Papa")!, F = tout.find((x) => x.nom === "Fillette")!, tete = P.c.prims.find((q) => q.part === "tete")!;
		for (const b of F.sk.bras) for (const [a0, a1] of [[b.epaule.clone().lerp(b.coude, 0.25), b.coude], [b.coude, b.main]]) dmin = Math.min(dmin, segSeg(a0.clone().add(F.O), a1.clone().add(F.O), tete.a, tete.b) - 0.47 * F.sk.taille - tete.r);
		const v: any = P0.vue, u = typeof v === "function" ? v(t, t - P0.t, fin - P0.t) : v, cam = new THREE.Vector3(...(u.de as [number, number, number]));
		for (const [x, y] of [[0, -0.08], [-0.27, 0.05], [0.27, 0.05], [0, -0.38], [-0.27, -0.25], [0.27, -0.25]]) {
			const p = new THREE.Vector3(x, y, 0.62).applyMatrix4(P.sk.tete).add(P.O); total++;
			if (tout.some((o) => o !== P && occulte(cam, p, o.c, ["bras", "brasD", "brasG", "mainD", "mainG", "tete", "torse"]))) masq++;
		}
	}
	console.log("22a", JSON.stringify({dmin, masq, total}));
}
