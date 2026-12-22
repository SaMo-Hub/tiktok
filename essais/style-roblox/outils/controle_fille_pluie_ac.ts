// Variante « contour » (ModeAC) de controle_fille_pluie_tout.ts : mêmes mesures avec le jeu AC appliqué.
// sauts d'angles d'une image à l'autre, écart des mains aux contacts, sens des visages. Usage : bash outils/controle_fille_pluie_b.sh
import "../src/t4/AllumerAC";
import {dansPlan} from "../src/t4/TransformerAC";
import React from "react";
import * as THREE from "three";
import {squelette4} from "../src/t4/Perso4";
import {corpsDe, distCorps, segSeg, dBoite} from "./volumes_t4";
import {PLANS_B} from "../src/t4/FillePluieB";
import {PLANS_A} from "../src/t4/FillePluieA";
const TOUS = [...PLANS_A, ...PLANS_B];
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
TOUS.forEach((P, i) => {
	const fin = i + 1 < TOUS.length ? TOUS[i + 1].t : T_FIN, dur = fin - P.t;
	const pen: Record<string, [number, number]> = {}, saut: Record<string, [number, number]> = {};
	let avant: Record<string, number[]> = {};
	// auto-collision : avant-bras et main contre la tête et le torse du même acteur (signalée sous −0,05)
	const soi: Record<string, [number, number]> = {};
	for (let f = Math.ceil(P.t * 30); f / 30 < fin; f++) {
		const t = f / 30, as = acteurs(dansPlan(P.n, t, () => P.jeu({t, d: t - P.t, k: (t - P.t) / dur, dur})));
		const corps = as.map((a) => {const r = rendus(a) as any; return {a, r, c: corpsDe((a as any).nom, squelette4(r), new THREE.Vector3())};});
		for (let x = 0; x < corps.length; x++) for (let y = x + 1; y < corps.length; y++) {
			const d = distCorps(corps[x].c, corps[y].c);
			const k = `${corps[x].c.nom}/${corps[y].c.nom}`;
			if (d.d < -0.03 && (!pen[k + " " + d.qui] || d.d < pen[k + " " + d.qui][0])) pen[k + " " + d.qui] = [d.d, t];
		}
		corps.forEach(({c}) => {
			const tete = c.prims.find((p) => p.part === "tete")!;
			for (const m of c.prims.filter((p) => p.part === "mainD" || p.part === "mainG")) {
				const note = (k: string, d: number) => {const q = `${c.nom}.${m.part}/${k}`; if (d < -0.05 && (!soi[q] || d < soi[q][0])) soi[q] = [d, t];};
				note("tete", segSeg(m.a, m.b, tete.a, tete.b) - m.r - tete.r);
				for (const bx of c.boites) for (let j = 3; j <= 10; j++) note("torse", dBoite(m.a.clone().lerp(m.b, j / 10), bx) - m.r);
			}
		});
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
	const so = Object.entries(soi).sort((a, b) => a[1][0] - b[1][0]).slice(0, 3).map(([k, [d, t]]) => `${k} ${f2(d)}@${f2(t)}`);
	console.log(`${P.n.padEnd(4)} ${f2(P.t)} (${f2(dur)} s)${p.length ? " | traversee " + p.join(" ; ") : ""}${s.length ? " | saut " + s.join(" ; ") : ""}${so.length ? " | soi " + so.join(" ; ") : ""}`);
});
