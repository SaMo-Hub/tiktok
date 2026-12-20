// Contrôle automatique a25 (v5) : distances horizontales entre personnages sur TOUTE la durée de l'épisode.
//  - duel Milo / Zéphine : ≥ 3 dès qu'ils sont visibles tous les deux (le coup final et la chute au sol exceptés : Milo y tombe sur elle) ;
//  - plan 11a (29,36-30,02, plongée sur l'arène) : ≥ 5 ;
//  - autres scènes (mère, Côme, amis, gardes, directrice) : ≥ 1,5 entre deux corps (positions recopiées des plans de Foudre.tsx).
// Usage : outils/controle_distance.sh
import {FIN_FOUDRE, L, M, T_COUP, miloEtat, zephEtat} from "../src/t4/FoudreSim";
type P2 = [number, number];
const d2 = (a: P2, b: P2) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const k01 = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const lis = (k: number) => k * k * (3 - 2 * k);
const mx = (a: number, b: number, s: number) => a + (b - a) * s;
const sortie = (k: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, k)), 3);
let n = 0, min = 1e9, tmin = 0, nom = "";
const bad: string[] = [];
const verif = (t: number, qui: string, d: number, seuil: number) => {
	if (d < min) {min = d; tmin = t; nom = qui;}
	if (d < seuil) {n++; if (bad.length < 20) bad.push(`${t.toFixed(2)} s ${qui} : ${d.toFixed(2)} (seuil ${seuil})`);}
};
const MERE: P2 = [-2.8, -6.1], COME_POD: P2 = [0, 38.7], COME_C: P2 = [1.4, 7.6];
const comeCoul = (t: number): P2 => [1.4 - 0.8 * lis(k01(t, L(22) - 0.1, L(22) + 0.9)), 7.6 - 1.7 * lis(k01(t, L(22) - 0.1, L(22) + 0.9))];
for (let i = 0; i < FIN_FOUDRE * 30; i++) {
	const t = i / 30, m = miloEtat(t), z = zephEtat(t);
	// duel
	if (m.vis && z.vis && Math.abs(m.p[1] - z.p[1]) < 6 && t < T_COUP - 0.5) verif(t, "Milo/Zéphine", d2([m.p[0], m.p[2]], [z.p[0], z.p[2]]), t > 29.3 && t < 30.1 ? 5 : 3);
	if (m.vis && z.vis && t >= T_COUP + 0.3) verif(t, "Milo/Zéphine", d2([m.p[0], m.p[2]], [z.p[0], z.p[2]]), 3);
	// chaumière : Milo et sa mère
	if (t >= 4.53 && t < 5.39) verif(t, "Milo/mère 1b", d2([MERE[0] - 0.4, MERE[1] - 1.9], MERE), 1.5);
	if (t >= 5.39 && t < 5.87) verif(t, "Milo/mère 1c", d2([-4.4, -1.8], MERE), 1.5);
	if (t >= L(25) - 0.04 && t < 63.04) {
		verif(t, "Milo/mère 25", d2(t < 61.99 ? [1.0, -3.2] : [-0.6, -4.0], MERE), 1.5);
		const e = sortie(k01(t, M(25, "enfoncé"), M(25, "enfoncé") + 0.5));
		verif(t, "Milo/garde 25", d2([-0.6, -4.0], [mx(12.6, 9.4, e), -0.9]), 1.5); verif(t, "Milo/garde2 25", d2([-0.6, -4.0], [mx(13.2, 9.8, e), -4.2]), 1.5);
	}
	if (t >= 63.04 && t < 64.38) {
		const a = sortie(k01(t, L(26) - 0.3, L(26) + 0.5)), dz = t > M(26, "Il") - 0.1 ? 3.2 : -2.7;
		for (const [q, p] of [["garde", [9.4, 1.8]], ["garde2", [9.8, -7.4]], ["directrice", [mx(14.5, 7.4, a), dz]]] as [string, P2][]) verif(t, "Milo/" + q + " 26", d2([3.8, -4.8], p), 1.5);
	}
	// arène : Côme et ses amis
	if (t >= 21.61 && t < 22.85) {verif(t, "Côme/ami1", d2(COME_POD, [-3.5, 38.5]), 1.5); verif(t, "Côme/ami2", d2(COME_POD, [3.7, 38.5]), 1.5);}
	if (t >= 50.28 && t < 51.08) {verif(t, "Côme/ami1 19", d2(COME_POD, [-3.5, 38.5]), 1.5); verif(t, "Côme/ami2 19", d2(COME_POD, [3.7, 38.5]), 1.5);}
	// couloir : Milo et Côme
	if (t >= 51.77 && t < 53.11) verif(t, "Milo/Côme 20b", d2([-3.0, 3.4], COME_C), 1.5);
	if (t >= 53.11 && t < 55.69) verif(t, "Milo/Côme 21", d2([-0.4, 3.4], COME_C), 1.5);
	if (t >= 55.69 && t < 57.95) verif(t, "Milo/Côme 22", d2([-3.0, 3.4], comeCoul(t)), 1.5);
	if (t >= 60.0 && t < 61.5) verif(t, "Milo/Côme 24a", d2([-2.7, mx(1.2, 9.0, k01(t, 60.0, 61.7))], COME_C), 3);
}
console.log(`distance minimale ${min.toFixed(2)} (${nom}) à ${tmin.toFixed(2)} s ; images sous le seuil : ${n}`);
if (n) console.log(bad.join("\n"));
process.exit(n ? 1 : 0);
