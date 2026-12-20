// Conception de l'étreinte de maman et mamie (16b, 16c) : recherche des réglages de `coupleActeurs` (écart d, décalage en profondeur dz,
// rotation l'une vers l'autre phi, penché à la taille L, tête inclinée R) : torses qui se touchent sans se traverser, joues au contact,
// visages peu cachés l'un par l'autre (vus de face), écharpe nouée qui ne rentre dans aucune tête. Usage : bash outils/design_pont_p2.sh
import * as THREE from "three";
console.error = () => {}; process.on("unhandledRejection", () => {});
import {OUTILS_PONT_P2 as U} from "../src/t4/PontP2";
import {squelette4} from "../src/t4/Perso4";
import {tourEcharpeCous} from "../src/t4/AccessoiresPontP2";
import {corpsDe, distCorps, segSeg} from "./volumes_t4";
const O = new THREE.Vector3(0, 0, 0);
const TS = [61.0, 62.0, 63.0, 64.0, 64.9];
const evalue = (o: Record<string, unknown>, bal = 1, rho = 0.72) => {
	let tor = 1e9, tetMin = 1e9, tetMax = -1e9, autre = 1e9, dx = 1e9, ech = 1e9;
	for (const t of TS) {
		const c = U.coupleActeurs(t, 1, 1, bal, o);
		const fa = U.finalAc(c.A), fb = U.finalAc(c.B), sa = squelette4(fa), sb = squelette4(fb);
		const ca = corpsDe("maman", sa, O), cb = corpsDe("mamie", sb, O);
		const inner = (pa: string, pb: string) => ["brasD", "mainD"].includes(pa) || ["brasG", "mainG"].includes(pb);
		tor = Math.min(tor, distCorps(ca, cb, (pa, pb) => pa === "tete" || pb === "tete" || inner(pa, pb)).d);
		const th = distCorps(ca, cb, (pa, pb) => !(pa === "tete" && pb === "tete")).d; tetMin = Math.min(tetMin, th); tetMax = Math.max(tetMax, th);
		autre = Math.min(autre, distCorps(ca, cb, (pa, pb) => (pa === "tete" && pb === "tete") || inner(pa, pb)).d);
		const ha = new THREE.Vector3().setFromMatrixPosition(sa.tete), hb = new THREE.Vector3().setFromMatrixPosition(sb.tete);
		dx = Math.min(dx, Math.abs(ha.x - hb.x));
		for (const q of tourEcharpeCous(c.cous[0], c.cous[1], c.devant, 0.975, rho)) for (const cc of [ca, cb]) {const h = cc.prims[0]; ech = Math.min(ech, segSeg(q.p, q.p, h.a, h.b) - h.r - q.r);}
	}
	return {tor, tetMin, tetMax, autre, dx, ech};
};
const res: {s: number; txt: string}[] = [];
if (process.argv.includes("--tout")) {
	const out: {s: number; txt: string}[] = [];
	for (const d of [2.7, 2.8, 2.9, 3.0, 3.1]) for (const dz of [0.4, 0.6, 0.8]) for (const phi of [20, 25, 30]) for (const L of [18, 20, 22, 24]) for (const R of [24, 28, 32]) for (const bi of [[-40, -25, 40], [-55, -20, 30]]) {
		let tout = 1e9, tet = 1e9, tetM = -1e9, ech = 1e9;
		for (const t of [61.0, 63.0, 64.9]) {
			const c = U.coupleActeurs(t, 1, 1, 1, {d, dz, phi, L, R, bi} as never);
			const sa = squelette4(U.finalAc(c.A)), sb = squelette4(U.finalAc(c.B)), ca = corpsDe("maman", sa, O), cb = corpsDe("mamie", sb, O);
			tout = Math.min(tout, distCorps(ca, cb, (pa, pb) => (pa === "tete" && pb === "tete") || (["brasD", "mainD"].includes(pa) && ["brasG", "mainG"].includes(pb))).d);
			const th = distCorps(ca, cb, (pa, pb) => !(pa === "tete" && pb === "tete")).d; tet = Math.min(tet, th); tetM = Math.max(tetM, th);
			for (const q of tourEcharpeCous(c.cous[0], c.cous[1], c.devant, 0.975, 0.92)) for (const cc of [ca, cb]) {const h = cc.prims[0]; ech = Math.min(ech, segSeg(q.p, q.p, h.a, h.b) - h.r - q.r);}
		}
		const sc = Math.max(0, -tout) * 10 + Math.max(0, -tet - 0.05) * 8 + Math.max(0, tetM - 0.06) * 6 + Math.max(0, -ech) * 3 + (L + R) * 0.004 + phi * 0.002;
		out.push({s: sc, txt: `d ${d} dz ${dz} phi ${phi} L ${L} R ${R} bi ${bi} : corps ${tout.toFixed(2)} têtes ${tet.toFixed(2)}…${tetM.toFixed(2)} écharpe ${ech.toFixed(2)}`});
	}
	out.sort((a, b) => a.s - b.s); console.log(out.slice(0, 12).map((r) => r.s.toFixed(3) + " " + r.txt).join("\n")); process.exit(0);
}
if (process.argv.includes("--bras")) {
	const base = {d: 2.3, dz: 0.6, phi: 25, L: 14, R: 20}, out: {s: number; txt: string}[] = [];
	for (const lv of [-20, -40, -60, -80, -100]) for (const ec of [-30, -10, 10, 30]) for (const co of [0, 30, 60, 90]) {
		let pen = 1e9, pen2 = 1e9;
		for (const t of TS) {
			const c = U.coupleActeurs(t, 1, 1, 1, {...base, bi: [lv, ec, co]} as never);
			const ca = corpsDe("maman", squelette4(U.finalAc(c.A)), O), cb = corpsDe("mamie", squelette4(U.finalAc(c.B)), O);
			pen = Math.min(pen, distCorps(ca, cb, (pa, pb) => (pa === "tete" && pb === "tete")).d);
			pen2 = Math.min(pen2, distCorps(ca, cb, (pa, pb) => (pa === "tete" && pb === "tete") || (pa === "brasD" && pb === "brasG") || (pa === "mainD" && pb === "mainG") || (pa === "brasD" && pb === "mainG") || (pa === "mainD" && pb === "brasG")).d);
		}
		out.push({s: -pen2, txt: `bras intérieurs [${lv}, ${ec}, ${co}] : min ${pen.toFixed(2)}, sans bras contre bras ${pen2.toFixed(2)}`});
	}
	out.sort((a, b) => a.s - b.s); console.log(out.slice(0, 10).map((r) => r.txt).join("\n")); process.exit(0);
}
for (const d of [1.9, 2.0, 2.1, 2.2, 2.3])
for (const dz of [0.4, 0.6, 0.8])
for (const phi of [25, 30, 35, 40])
for (const L of [8, 10, 12, 14])
for (const R of [12, 16, 20, 24]) {
	const o = {d, dz, phi, L, R}, e = evalue(o);
	const s = Math.max(0, -e.tor) * 10 + Math.max(0, -e.autre) * 10 + Math.max(0, -e.tetMin - 0.04) * 8 + Math.max(0, e.tetMax - 0.04) * 6 + Math.max(0, 1.0 - e.dx) * 3 + Math.max(0, e.tor - 0.12) * 2 + Math.max(0, -e.ech) * 6 + (L + R) * 0.003;
	res.push({s, txt: `d ${d} dz ${dz} phi ${phi} L ${L} R ${R} : torses ${e.tor.toFixed(2)} têtes ${e.tetMin.toFixed(2)}…${e.tetMax.toFixed(2)} autres ${e.autre.toFixed(2)} dx ${e.dx.toFixed(2)} écharpe/têtes ${e.ech.toFixed(2)}`});
}
res.sort((a, b) => a.s - b.s);
for (const rho of [0.7, 0.75, 0.8, 0.85, 0.9]) for (const o of [{d: 3.0, dz: 0.4, phi: 25, L: 22, R: 28, bi: [-40, -25, 40]}]) {const e = evalue(o, 1, rho); console.log(`rho ${rho} ${JSON.stringify(o)} écharpe/têtes ${e.ech.toFixed(2)}`);}
if (process.argv.includes('--grille')) console.log(res.slice(0, 12).map((r) => r.s.toFixed(3) + "  " + r.txt).join("\n"));
