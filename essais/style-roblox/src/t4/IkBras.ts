// IK de bras par continuation, générique (v5 de « La corde de lettres » p2) : la paume part de celle de la pose de base et glisse vers la cible en 8 pas,
// chacun résolu (Levenberg-Marquardt, 3 angles : épaule avant, écart, coude) depuis le précédent. La solution est une fonction continue de la cible.
// `mk(q)` construit les props du personnage avec le bras `cote` aux angles q = [avant, écart, coude] ; les autres angles du bras (torsion, poignet) restent ceux de la base.
import * as THREE from "three";
import {Perso4Props, repereMain4} from "./Perso4";

const cl = THREE.MathUtils.clamp;
export const ikBras = (mk: (q: number[]) => Perso4Props, cote: 1 | -1, T: THREE.Vector3, q0: number[], pas = 8): number[] => {
	const palme = (q: number[]) => new THREE.Vector3().setFromMatrixPosition(repereMain4(mk(q), cote));
	const det = (m: number[][]) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
	const resoudre = (qd: number[], cible: THREE.Vector3, tol: number, maxIt: number): number[] => {
		let q = [qd[0], qd[1], cl(qd[2], 6, 150)], P = palme(q), e = cible.clone().sub(P), lam = 1e-3;
		for (let it = 0; it < maxIt && e.length() > tol; it++) {
			const J = [0, 1, 2].map((k) => {const q2 = q.slice(); q2[k] += 1; return palme(q2).sub(P);});
			const A = [0, 1, 2].map((r) => [0, 1, 2].map((c) => J[r].dot(J[c]) + (r === c ? lam : 0))), b = J.map((j) => j.dot(e));
			const D = det(A), dl = [0, 1, 2].map((c) => det(A.map((row, r) => row.map((v, cc) => (cc === c ? b[r] : v)))) / D);
			const qn = q.map((v, k) => v + cl(dl[k], -20, 20)); qn[0] = cl(qn[0], -150, 172); qn[1] = cl(qn[1], -125, 125); qn[2] = cl(qn[2], 6, 150);
			const Pn = palme(qn), en = cible.clone().sub(Pn);
			if (en.length() < e.length()) {q = qn; P = Pn; e = en; lam = Math.max(lam / 3, 1e-6);} else lam *= 4;
		}
		return q;
	};
	let q = [q0[0], q0[1], q0[2]];
	const P0 = palme(q);
	for (let k = 1; k <= pas; k++) q = resoudre(q, P0.clone().lerp(T, k / pas), k === pas ? 0.004 : 0.02, 12);
	return q;
};
