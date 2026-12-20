// Contrôle des coupes de « La corde de lettres » p2 : pour chaque coupe, axe de la caméra (azimut) à la dernière image du plan et à la première du suivant,
// écart d'axe, rapport de distance au sujet (zoom), même lieu ou non. Usage : bash outils/coupes_corde2.sh
import {jeuPourControle, PLANS_CORDE_P2, FIN_CORDE_P2, T_FIGE_CORDE2} from "../src/t4/CordeP2";
import * as THREE from "three";
console.error = () => {};
(globalThis as any).location = {origin: "http://x"}; (globalThis as any).remotion_inputProps = "{}"; (globalThis as any).sessionStorage = {getItem: () => null}; (globalThis as any).localStorage = {getItem: () => null};
const lisse = (x: number) => {const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k);};
const cam = (t: number) => {const j = jeuPourControle(t), u = lisse(j.kc), v = j.vue, de = new THREE.Vector3(...v.de), a = new THREE.Vector3(...(v.a ?? v.de)), vers = new THREE.Vector3(...v.vers), av = new THREE.Vector3(...(v.aVers ?? v.vers));
	return {plan: j.plan, pos: de.clone().lerp(a, u), cible: vers.clone().lerp(av, u), haut: v.de[1] > 50};};
const az = (c: {pos: THREE.Vector3; cible: THREE.Vector3}) => THREE.MathUtils.radToDeg(Math.atan2(c.cible.x - c.pos.x, c.cible.z - c.pos.z));
const P = PLANS_CORDE_P2, out: string[] = [];
for (let i = 1; i < P.length; i++) {
	const tb = P[i].t, a = cam(tb - 1 / 60), b = cam(tb + 1 / 60);
	let d = Math.abs(az(a) - az(b)) % 360; if (d > 180) d = 360 - d;
	const da = a.pos.distanceTo(a.cible), db = b.pos.distanceTo(b.cible), memeLieu = a.haut === b.haut, dc = a.cible.distanceTo(b.cible);
	const verdict = !memeLieu ? "changement de lieu" : (d >= 30 ? "axe > 30°" : (dc > 6 ? "autre sujet (cible > 6 plus loin)" : "A VERIFIER (même axe)"));
	out.push(`${P[i - 1].n} → ${P[i].n} @${tb.toFixed(2)} s : axe ${az(a).toFixed(0)}° → ${az(b).toFixed(0)}° (écart ${d.toFixed(0)}°), distance ${da.toFixed(1)} → ${db.toFixed(1)} (x${(db / da).toFixed(2)}), cibles à ${dc.toFixed(1)}, ${memeLieu ? "même lieu" : "autre lieu"} : ${verdict}`);
}
console.log(out.join("\n")); void FIN_CORDE_P2; void T_FIGE_CORDE2;
process.exit(0);
