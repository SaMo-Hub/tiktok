// Contrôle chiffré du lot B (plans 18a à 36b) de « La fille qui arrête la pluie », sans rendu : traversées entre corps,
// sauts d'angles d'une image à l'autre, écart des mains aux contacts, sens des visages. Usage : bash outils/controle_fille_pluie_b.sh
import React from "react";
import * as THREE from "three";
import {squelette4} from "../src/t4/Perso4";
import {corpsDe, distCorps, distBoiteMonde, segSeg, dBoite} from "./volumes_t4";
import {PLANS_B, T_MAINS} from "../src/t4/FillePluieB";
import {Ac, Acteur, rendus, paume, visage, T_FIN} from "../src/t4/FillePluieCommun";

const acteurs = (n: React.ReactNode, out: Acteur[] = []): Acteur[] => {
	React.Children.forEach(n, (c: any) => {
		if (!c || typeof c !== "object") return;
		if (c.type === Ac) out.push(c.props);
		else if (c.props?.children) acteurs(c.props.children, out);
	});
	return out;
};
import {FP} from "../src/t4/LieuFillePluie";
const f2 = (v: number) => v.toFixed(2);
const S = FP.salon.O, T = FP.train.O;
type B = [string, number[], number[]];
const b = (n: string, O: number[], mn: number[], mx: number[]): B => [n, mn.map((v, i) => v + O[i]), mx.map((v, i) => v + O[i])];
const SALON: B[] = [b("table", S, [-2.1, 1.17, -0.8], [2.1, 1.33, 1.2]), b("livres", S, [-1.6, 1.33, -0.15], [-0.4, 1.67, 0.75]), b("tasse", S, [0.68, 1.33, 0.18], [1.12, 1.75, 0.62]),
	b("accoudoirG", S, [-3.95, 0.6, -5.25], [-3.25, 2.5, -2.55]), b("accoudoirD", S, [3.25, 0.6, -5.25], [3.95, 2.5, -2.55]), b("dossier", S, [-3.3, 1.1, -5.3], [3.3, 3.5, -4.7])];
const BX = 4.45;
const TOUS = PLANS_B;
const TRAIN: B[] = [b("dossierT", T, [-BX - 0.3, 1.3, -9.7], [-BX + 0.2, 3.5, 9.7])];
const EXTRA: Record<string, B[]> = {"18a": [b("coussinT", T, [-3.33, 1.41, -0.77], [-2.17, 2.03, 0.77])], "18b": [b("coussinT", T, [-3.33, 1.41, -0.77], [-2.17, 2.03, 0.77])],
	"27a": [b("coussinS", S, [-0.62, 1.42, -4.02], [0.62, 2.04, -2.48])]};
const seul = process.argv[2];
TOUS.forEach((P, i) => {
	if (seul && !seul.split(",").includes(P.n)) return;
	const fin = i + 1 < TOUS.length ? TOUS[i + 1].t : T_FIN, dur = fin - P.t;
	const pire: Record<string, [number, number]> = {}, mini: Record<string, [number, number]> = {};
	for (let f = Math.ceil(P.t * 30); f / 30 < fin; f++) {
		const t = f / 30, as = acteurs(P.jeu({t, d: t - P.t, k: (t - P.t) / dur, dur}));
		const corps = as.map((a) => {const r = rendus(a) as any; return corpsDe((a as any).nom, squelette4(r), new THREE.Vector3());});
		const note = (o: Record<string, [number, number]>, k: string, d: number) => {if (!o[k] || d < o[k][0]) o[k] = [d, t];};
		for (let x = 0; x < corps.length; x++) for (let y = x + 1; y < corps.length; y++) {
			const A = corps[x], C = corps[y];
			for (const p of A.prims) for (const q of C.prims) {const d = segSeg(p.a, p.b, q.a, q.b) - p.r - q.r; if (d < 0.02) note(pire, `${A.nom}.${p.part}/${C.nom}.${q.part}`, d);}
			for (const [U, V] of [[A, C], [C, A]]) for (const p of U.prims) for (const bx of V.boites) {let d = 1e9; for (let j = 0; j <= 10; j++) d = Math.min(d, dBoite(p.a.clone().lerp(p.b, j / 10), bx) - p.r); if (d < 0.02) note(pire, `${U.nom}.${p.part}/${V.nom}.torse`, d);}
			for (const p of A.prims) if (p.part.startsWith("main")) for (const q of C.prims) if (q.part.startsWith("main")) note(mini, `ecart ${A.nom}.${p.part}/${C.nom}.${q.part}`, p.b.distanceTo(q.b) - p.r - q.r);
		}
		for (const c of corps) for (const p of c.prims) {   // auto-collision : bras et avant-bras contre la tête et le torse du même acteur
			if (!p.part.startsWith("main") && !p.part.startsWith("bras")) continue;
			for (const q of c.prims) if (q.part === "tete") {const d = segSeg(p.a, p.b, q.a, q.b) - p.r - q.r; if (d < 0.12) note(pire, `AUTO ${c.nom}.${p.part}/tete`, d);}
			if (p.part.startsWith("main")) for (const bx of c.boites) {const d = dBoite(p.b, bx) - p.r; if (d < -0.1) note(pire, `AUTO ${c.nom}.${p.part}(paume)/torse`, d);}
		}
		if (P.n === "22a") corps.forEach((c) => c.prims.forEach((p) => {const x = p.b.x - S[0] + p.r; if (p.part.startsWith("main") && x > 7.85) note(pire, `${c.nom}.${p.part}/APPUI x=${x.toFixed(2)} y=${(p.b.y - S[1]).toFixed(2)}`, 7.85 - x);}));
		const lieu = typeof P.lieu === "function" ? P.lieu(t) : P.lieu;
		const boites = [...((lieu as any).zone === "salon" ? SALON : (lieu as any).zone === "train" ? TRAIN : []), ...(EXTRA[P.n] ?? [])];
		for (const c of corps) for (const [n, mn, mx] of boites) for (const p of c.prims) {
			const d = distBoiteMonde({...c, prims: [p], boites: []}, mn, mx).d; if (d < -0.05) note(pire, `${c.nom}.${p.part}/DECOR.${n}`, d);
		}
	}
	const p = Object.entries(pire).filter(([k, v]) => v[0] < (k.startsWith("AUTO") && k.endsWith("tete") ? 0.12 : -0.02)).sort((a, b) => a[1][0] - b[1][0]).map(([k, [d, t]]) => `${k} ${f2(d)}@${f2(t)}`);
	const m = Object.entries(mini).sort((a, b) => a[1][0] - b[1][0]).slice(0, 2).map(([k, [d, t]]) => `${k} ${f2(d)}@${f2(t)}`);
	console.log(`${P.n} ${f2(P.t)}-${f2(fin)} | ${p.join(" ; ") || "ok"}${m.length ? " || " + m.join(" ; ") : ""}`);
});
