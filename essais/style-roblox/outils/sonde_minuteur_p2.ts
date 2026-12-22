// Sonde de cadrage de « Le minuteur » p2 : position à l'écran (1080×1920) des visages, mains et cadrans d'un plan.
import * as THREE from "three";
import {PLANS_MINUTEURP2, acteursDe, vueDe} from "../src/t4/MinuteurP2";
import {squel, paume, cadran} from "../src/t4/MinuteurP2Base";
console.error = () => {};
(globalThis as any).location = {origin: "http://x"}; (globalThis as any).remotion_inputProps = "{}";
const f = (v: THREE.Vector3) => v.toArray().map((x) => x.toFixed(2)).join(",");
for (const n of process.argv.slice(2)) {
	const i = PLANS_MINUTEURP2.findIndex((p) => p.n === n), p = PLANS_MINUTEURP2[i], t = p.t + (p.fin - p.t) * 0.5;
	const a = acteursDe(i, t), v = vueDe(i, t);
	const c = new THREE.PerspectiveCamera(v.fov, 9 / 16, 0.3, 3000); c.position.set(...v.de); if (v.up) c.up.set(...v.up); c.lookAt(...v.vers); c.updateMatrixWorld(); c.updateProjectionMatrix();
	const px = (q: THREE.Vector3) => {const s = q.clone().project(c); return `(${Math.round((s.x + 1) * 540)},${Math.round((1 - s.y) * 960)} d${q.distanceTo(c.position).toFixed(1)})`;};
	console.log(`== ${n} cam ${v.de.map((x) => x.toFixed(2))} fov ${v.fov.toFixed(0)}`);
	for (const x of a) {
		const m = squel(x).tete, H = new THREE.Vector3().setFromMatrixPosition(m);
		const loc = (q: [number, number, number]) => new THREE.Vector3(...q).applyMatrix4(m);
		const face = new THREE.Vector3(0, 0, 1).transformDirection(m), vu = c.position.clone().sub(H).normalize();
		const ang = (Math.acos(face.dot(vu)) * 180) / Math.PI;
		console.log(`${x.nom}: tete ${f(H)} ${px(H)} ech ${new THREE.Vector3().setFromMatrixScale(m).x.toFixed(2)} face ${f(face)} angle ${ang.toFixed(0)}° front ${px(loc([0, 0.3, 0.55]))} menton ${px(loc([0, -0.6, 0.5]))} sommet ${px(loc([0, 0.75, 0]))} G ${f(paume(x, 1))} ${px(paume(x, 1))} D ${px(paume(x, -1))} cadran ${px(cadran(x).c)} n.vu ${cadran(x).n.dot(c.position.clone().sub(cadran(x).c).normalize()).toFixed(2)}`);
	}
}
