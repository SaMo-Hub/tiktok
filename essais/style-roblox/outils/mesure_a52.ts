// Mesures a52 (sans rendu) : recherche de poses de bras / angle d'épée, distances lame / tête. Usage : bash outils/mesure_a52.sh
import * as THREE from "three";
import {HARU, MOQUEUR} from "../src/t4/TroupeRoiDemon";
import {lameMain} from "../src/t4/RoiDemon";
console.error = () => {};
type V3 = [number, number, number];
const v = (q: V3) => new THREE.Vector3(...q);
const dSeg = (a: V3, b: V3, c: V3) => {const A = v(a), B = v(b), C = v(c), AB = B.clone().sub(A), t = Math.max(0, Math.min(1, C.clone().sub(A).dot(AB) / AB.lengthSq())); return A.clone().addScaledVector(AB, t).distanceTo(C);};
const arg = process.argv.slice(2);
if (arg[0] === "cherche") {
	const cible = v([0, 2.4, 1.2]);
	for (const [nom, tn, p, lac] of [["h", HARU, [-2.4, 0, 1.2], 75], ["m", MOQUEUR, [2.4, 0, 1.2], -75]] as [string, any, V3, number][]) {
		const res: any[] = [];
		for (let pit = 20; pit <= 80; pit += 5) for (let lat = -60; lat <= 40; lat += 10) for (let ang = 0; ang <= 120; ang += 10) {
			const [b, tp] = lameMain(tn, p, lac, {brasD: [pit, lat, 30, 0, 0]}, 0, ang, 1.6);
			const d = dSeg(b, tp, cible.toArray() as V3);
			const hautPointe = tp[1];
			const dTeteAutre = dSeg(b, tp, [-p[0], 3.6, 1.2]);
			if (d < 0.2 && dTeteAutre > 1.2 && tp[1] < 4 && b[1] > 1.3 && b[1] < 3.0) res.push({pit, lat, ang, d: +d.toFixed(2), base: b.map((x) => +x.toFixed(1)), tip: tp.map((x) => +x.toFixed(1)), dTeteAutre: +dTeteAutre.toFixed(2)});
		}
		console.log(nom, res.length); res.sort((a, b) => a.d - b.d).slice(0, 6).forEach((r) => console.log(JSON.stringify(r)));
	}
}
if (arg[0] === "duel") {
	const {lames18} = require("../src/t4/RoiDemon");
	const H = [-2.4, 3.55, 1.2] as V3, Mq = [2.4, 3.7, 1.2] as V3;
	let mini = 9, miniCorps = 9;
	for (let t = 28.05; t < 29.28; t += 1 / 60) {
		const L = lames18(t);
		for (const [q, l] of [["h", L.h], ["m", L.m]] as [string, [V3, V3]][]) {
			for (const [tn, c] of [["H", H], ["M", Mq]] as [string, V3][]) {
				const d = dSeg(l[0], l[1], c); if (!(q.toUpperCase() === tn)) mini = Math.min(mini, d);
			}
			// corps de l'adversaire : colonne x = adversaire ± 0,8, y 0…3,2
			const adv = q === "h" ? 2.4 : -2.4;
			for (let f = 0; f <= 1; f += 0.05) {const x = l[0][0] + (l[1][0] - l[0][0]) * f, y = l[0][1] + (l[1][1] - l[0][1]) * f; miniCorps = Math.min(miniCorps, Math.hypot(x - adv, 0) + (y < 3.2 && y > 0 ? 0 : 9));}
		}
	}
	console.log("distance mini lame / centre de la tête adverse :", mini.toFixed(2), "(moins rayon ~0,65 :", (mini - 0.65).toFixed(2) + ")", "distance mini lame / axe du corps adverse :", miniCorps.toFixed(2));
	for (const t of [28.05, 28.3, 28.55, 28.8, 29.2]) {const L = lames18(t); console.log(t, JSON.stringify(L.h.map((x: V3) => x.map((y) => +y.toFixed(1)))), JSON.stringify(L.m.map((x: V3) => x.map((y) => +y.toFixed(1)))));}
}
