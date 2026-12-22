// Contrôle chiffré des contacts de « Le minuteur » p2 : traversées entre personnages (toutes les 0,1 s de chaque plan à 2 personnages
// ou plus), distances des gestes voulus, point le plus bas de chaque corps.
import * as THREE from "three";
import {PLANS_MINUTEURP2, acteursDe} from "../src/t4/MinuteurP2";
import {squel, paume, teteDe, cadran} from "../src/t4/MinuteurP2Base";
import {corpsDe, distCorps, pointsBoite} from "./volumes_t4";
console.error = () => {};
(globalThis as any).location = {origin: "http://x"}; (globalThis as any).remotion_inputProps = "{}";

const det = process.argv.includes("--detail");
PLANS_MINUTEURP2.forEach((p, i) => {
	const pires = new Map<string, {d: number; qui: string; t: number}>(); let bas = 1e9, basQui = "";
	for (let t = p.t + 0.001; t < p.fin; t += 0.1) {
		const a = acteursDe(i, t), c = a.map((x) => corpsDe(x.nom, squel(x), new THREE.Vector3()));
		c.forEach((k) => {
			for (const b of k.boites) for (const q of pointsBoite(b)) if (q.y < bas) {bas = q.y; basQui = `${k.nom} ${b.part}`;}
			for (const s of k.prims) for (const q of [s.a, s.b]) if (q.y - s.r < bas) {bas = q.y - s.r; basQui = `${k.nom} ${s.part}`;}
		});
		for (let u = 0; u < c.length; u++) for (let v = u + 1; v < c.length; v++) {
			// les mains qui se tiennent / se posent sont des contacts voulus : mesurées à part
			const main = (x: string) => x.startsWith("main");
			const r = distCorps(c[u], c[v], (pa, pb) => main(pa) || main(pb));
			const rm = distCorps(c[u], c[v], (pa, pb) => !(main(pa) || main(pb)));
			const cle = `${a[u].nom}-${a[v].nom}`;
			const o = pires.get(cle); if (!o || r.d < o.d) pires.set(cle, {d: r.d, qui: r.qui, t});
			const om = pires.get(cle + " (mains)"); if (!om || rm.d < om.d) pires.set(cle + " (mains)", {d: rm.d, qui: rm.qui, t});
		}
	}
	const l = [...pires].map(([k, v]) => `${k} ${v.d.toFixed(3)}${v.d < -0.005 || det ? ` [${v.qui} @${v.t.toFixed(2)}]` : ""}`).join(" | ");
	if (pires.size || bas < -0.1) console.log(`${p.n.padEnd(5)} ${l}  bas=${bas > 1e8 ? "-" : bas.toFixed(2)}${bas < -0.1 ? ` (${basQui})` : ""}`);
});
// gestes voulus
const at = (n: string, f: number) => {const i = PLANS_MINUTEURP2.findIndex((p) => p.n === n), p = PLANS_MINUTEURP2[i]; return acteursDe(i, p.t + (p.fin - p.t) * f);};
const V = (q: number[]) => new THREE.Vector3(...(q as [number, number, number]));
for (const f of [0.1, 0.9]) {
	const P = new THREE.Vector3(0.35, 2.05, 3.0);
	const d = at("30a", f);
	console.log(`30a ${f} paumes au point commun : Hugo ${paume(d[0], 1).distanceTo(P).toFixed(2)} Lila ${paume(d[1], -1).distanceTo(P).toFixed(2)} (voulu ~0,42)`);
	const n = at("28c", f); console.log(`28c ${f} paume Hugo-paume Lila ${paume(n[0], 1).distanceTo(paume(n[1], -1)).toFixed(2)}`);
	for (const q of ["35a", "37a", "38a"]) {const m = at(q, f); console.log(`${q} ${f} main Hugo-main Lila ${paume(m[0], 1).distanceTo(paume(m[1], 1)).toFixed(2)}`);}
	const b = at("41a", 0.8); if (f > 0.5) console.log(`41a centres des têtes ${V(teteDe(b[0])).distanceTo(V(teteDe(b[1]))).toFixed(2)}`);
	for (const n of ["41a", "30b"]) if (f > 0.5) {const c = at(n, 0.8).map((x) => corpsDe(x.nom, squel(x), new THREE.Vector3())); const r = distCorps(c[0], c[1], (pa, pb) => !(pa === "tete" && pb === "tete")); console.log(`${n} tête-tête ${r.d.toFixed(3)}`);}
	const mm = at("31a", f); console.log(`31a main Maman-tête Lila ${paume(mm[0], -1).distanceTo(V(teteDe(mm[1]))).toFixed(2)}`);
	const po = at("31b", f); console.log(`31b paumes Maman ${paume(po[0], 1).toArray().map((x) => x.toFixed(1))} / ${paume(po[0], -1).toArray().map((x) => x.toFixed(1))} tête Lila ${teteDe(po[1]).map((x) => x.toFixed(1))} hanches ${(po[1].pos as number[]).map((x) => x.toFixed(1))}`);
	const h = at("41b", 0.85); if (f > 0.5) console.log(`41b main droite-cadran ${paume(h[0], -1).distanceTo(cadran(h[0]).c).toFixed(2)}`);
}
if (det) {const h = at("41b", 0.85)[0]; console.log("41b cadran", cadran(h).c.toArray().map((x) => x.toFixed(2)).join(), "droite", paume(h, -1).toArray().map((x) => x.toFixed(2)).join(), "gauche", paume(h, 1).toArray().map((x) => x.toFixed(2)).join(), "bras", JSON.stringify(h.a?.brasD), JSON.stringify(h.a?.brasG));}
