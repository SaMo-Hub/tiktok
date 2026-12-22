// Contrôle des corps en version « contour » : mêmes mesures que controle_fille_pluie_tout.ts, avec le JEU des tables AC appliqué
// (le style `styleAC` ne change pas la géométrie). `--sans` = ancienne version. Usage : bash outils/controle_fille_pluie_b_ac.sh [--sans]
import {MODE_AC} from "../src/t4/ModeAC";
import {Acteur} from "../src/t4/FillePluieCommun";
import {PLANS_A} from "../src/t4/FillePluieA";
import {PLANS_B} from "../src/t4/FillePluieB";
import {D3, JEU_AC} from "../src/t4/JeuFillePluieAC";
import {JEU_A} from "../src/t4/FillePluieACA";
import {JEU_B} from "../src/t4/FillePluieACB";
const PL = [...PLANS_A, ...PLANS_B], JEU = {...JEU_AC, ...JEU_A, ...JEU_B};
if (!process.argv.includes("--sans")) {
	MODE_AC.actif = true;
	MODE_AC.transformer = (f: Acteur) => {
		let i = 0; PL.forEach((p, j) => {if (f.t >= p.t) i = j;});
		const j = JEU[PL[i].n]?.[(f as any).nom];
		if (!j) return f;
		const r: any = {...f}, t = f.t;
		if (j.expr) r.expr = j.expr;
		if (j.regard) r.regard = j.regard(t);
		const a: any = {...(r.a ?? {brasD: [3, 3, 8, 0, 4], brasG: [3, 3, 8, 0, 4], cou: [2, 0, 0]})};
		let touche = false;
		for (const k of ["cou", "taille", "racine", "epaules"] as const) {
			const d: D3 | undefined = j[k]?.(t);
			if (d) {touche = true; a[k] = [0, 1, 2].map((n) => (a[k]?.[n] ?? 0) + d[n]);}
		}
		if (touche) r.a = a;
		return r;
	};
}
import React from "react";
import * as THREE from "three";
import {squelette4} from "../src/t4/Perso4";
import {corpsDe, distCorps, segSeg, dBoite} from "./volumes_t4";
const TOUS = PL; import {Ac, rendus, paume, visage, T_FIN} from "../src/t4/FillePluieCommun";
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
		const t = f / 30, as = acteurs(P.jeu({t, d: t - P.t, k: (t - P.t) / dur, dur}));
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
