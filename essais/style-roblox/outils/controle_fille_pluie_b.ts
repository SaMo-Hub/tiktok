// Contrôle chiffré du lot B (plans 18a à 36b) de « La fille qui arrête la pluie », sans rendu : traversées entre corps,
// sauts d'angles d'une image à l'autre, écart des mains aux contacts, sens des visages. Usage : bash outils/controle_fille_pluie_b.sh
import React from "react";
import * as THREE from "three";
import {squelette4} from "../src/t4/Perso4";
import {corpsDe, distCorps} from "./volumes_t4";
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
const f2 = (v: number) => v.toFixed(2);
PLANS_B.forEach((P, i) => {
	const fin = i + 1 < PLANS_B.length ? PLANS_B[i + 1].t : T_FIN, dur = fin - P.t;
	const pen: Record<string, [number, number]> = {}, saut: Record<string, [number, number]> = {};
	let avant: Record<string, number[]> = {};
	for (let f = Math.ceil(P.t * 30); f / 30 < fin; f++) {
		const t = f / 30, as = acteurs(P.jeu({t, d: t - P.t, k: (t - P.t) / dur, dur}));
		const corps = as.map((a) => {const r = rendus(a) as any; return {a, r, c: corpsDe((a as any).nom, squelette4(r), new THREE.Vector3())};});
		for (let x = 0; x < corps.length; x++) for (let y = x + 1; y < corps.length; y++) {
			const d = distCorps(corps[x].c, corps[y].c);
			const k = `${corps[x].c.nom}/${corps[y].c.nom}`;
			if (d.d < -0.03 && (!pen[k + " " + d.qui] || d.d < pen[k + " " + d.qui][0])) pen[k + " " + d.qui] = [d.d, t];
		}
		const ici: Record<string, number[]> = {};
		corps.forEach(({a, r}) => {
			const nom = (a as any).nom;
			Object.entries(r.a ?? {}).forEach(([cle, v]) => (v as number[]).forEach((x, j) => {ici[`${nom}.${cle}${j}`] = [x];}));
			(r.pos as number[]).forEach((x, j) => {ici[`${nom}.pos${j}`] = [x * 60];});
			ici[`${nom}.lacet`] = [r.lacet];
		});
		Object.entries(ici).forEach(([k, [v]]) => {if (avant[k]) {const d = Math.abs(v - avant[k][0]); if (d > 16 && (!saut[k] || d > saut[k][0])) saut[k] = [d, t];}});
		avant = ici;
	}
	const p = Object.entries(pen).sort((a, b) => a[1][0] - b[1][0]).slice(0, 3).map(([k, [d, t]]) => `${k} ${f2(d)}@${f2(t)}`);
	const s = Object.entries(saut).sort((a, b) => b[1][0] - a[1][0]).slice(0, 3).map(([k, [d, t]]) => `${k} ${d.toFixed(0)}@${f2(t)}`);
	console.log(`${P.n.padEnd(4)} ${f2(P.t)} (${f2(dur)} s)${p.length ? " | traversee " + p.join(" ; ") : ""}${s.length ? " | saut " + s.join(" ; ") : ""}`);
});
// contacts
const jeu = (n: string, t: number) => {const P = PLANS_B.find((q) => q.n === n)!; return acteurs(P.jeu({t, d: t - P.t, k: 0, dur: 1}));};
const paire = (n: string, t: number, ca: 1 | -1, cb: 1 | -1) => {const [a, b] = jeu(n, t), x = paume(a, ca), y = paume(b, cb); console.log(`mains ${n} @${f2(t)} ${f2(Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]))} | ${x.map(f2)} | ${y.map(f2)}`);};
const at = (n: string, u: number) => {const i = PLANS_B.findIndex((q) => q.n === n); return PLANS_B[i].t + u * ((i + 1 < PLANS_B.length ? PLANS_B[i + 1].t : T_FIN) - PLANS_B[i].t);};
for (const u of [0.3, 0.55, 0.7, 0.9]) paire("18b", at("18b", u), -1, 1);
paire("27a", at("27a", 0.7), -1, 1);
paire("36a", T_MAINS + 0.1, 1, -1); paire("36b", at("36b", 0.8), 1, -1);
for (const [n, u] of [["19b", 0.9], ["20b", 0.6], ["23a", 0.5], ["24a", 0.8], ["25b", 0.5], ["28c", 0.9], ["28d", 0.8], ["31b", 0.8], ["35a", 0.5]] as [string, number][]) {
	const a = jeu(n, at(n, u))[0], v = visage(a), P = PLANS_B.find((q) => q.n === n)!, t = at(n, u);
	const w = typeof P.vue === "function" ? P.vue(t, t - P.t, 1) : P.vue;
	const vers = new THREE.Vector3(...(w.de as [number, number, number])).sub(new THREE.Vector3(...v.c)).normalize();
	console.log(`visage ${n} angle camera ${(Math.acos(v.n.dot(vers)) * 180 / Math.PI).toFixed(0)}° tete ${v.c.map(f2)}`);
}
