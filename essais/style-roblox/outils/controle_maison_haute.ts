// Contrôle chiffré de « La maison la plus haute » p1, plan 11c (échelle) : mains / montants, pieds / barreaux, sans rendu. Usage : bash outils/controle_maison_haute.sh
import * as THREE from "three";
import {squelette4, repereMain4} from "../src/t4/Perso4";
import {CTL_ECHELLE as C} from "../src/t4/MaisonHaute";
console.error = () => {};
(globalThis as any).location = {origin: "http://x"}; (globalThis as any).remotion_inputProps = "{}";
const DUR = Number(process.env.DUR ?? 2.55), DT = 1 / 30;
const {ECH, pEch} = C;
let pire = {m: 0, p: 0}, prev: THREE.Vector3[] | null = null, saut = 0;
for (let u = 0; u <= DUR + 1e-6; u += DT) {
	const f = C.grimpe(0, u), pr = C.propsVifDoux(C.argsAc(f, "calme")), sq = squelette4(pr);
	const sh = ECH.s0 + ECH.v * u;
	// distance de chaque paume et de chaque pied au point attendu de la prise courante (recalcul indépendant)
	const palmes = [1, -1].map((c) => new THREE.Vector3().setFromMatrixPosition(repereMain4(pr, c as 1 | -1)));
	const pieds = sq.jambes.map((j, i) => {
		const a = ((i === 0 ? f.a?.jambeG : f.a?.jambeD) as number[]), th = -a[0] * Math.PI / 180, fl = a[1] * Math.PI / 180, L1 = 0.9 * (f.taille ?? 1), lz = f.lacet * Math.PI / 180;
		const df = L1 * (Math.sin(th) + Math.sin(th - fl)), dv = L1 * (Math.cos(th) + Math.cos(th - fl));
		return j.hanche.clone().add(new THREE.Vector3(Math.sin(lz) * df, -dv, Math.cos(lz) * df));
	});
	// distance minimale à une des prises (la prise exacte change dans le temps : on exige un contact avec une prise existante ou un vol < 0,6 s)
	const dmin = (P: THREE.Vector3, L: {s: number; dx: number; dn: number}[]) => Math.min(...L.map((g) => P.distanceTo(pEch(g.s, g.dx, g.dn))));
	const dm = [dmin(palmes[1], C.MAINS_D), dmin(palmes[0], C.MAINS_G)], dp = [dmin(pieds[1], C.PIEDS_D), dmin(pieds[0], C.PIEDS_G)];
	const cur = [...palmes, ...pieds];
	if (prev) saut = Math.max(saut, ...cur.map((v, i) => v.distanceTo(prev![i])));
	prev = cur;
	console.log(`u=${u.toFixed(2)} hanche s=${sh.toFixed(2)} mainD ${dm[0].toFixed(3)} mainG ${dm[1].toFixed(3)} pieD ${dp[0].toFixed(3)} pieG ${dp[1].toFixed(3)}`);
}
console.log("saut max d'une image à l'autre (paumes, pieds) :", saut.toFixed(3));

// ---- 14a : distances Sami / Léo (parties du corps échantillonnées), tolérance zéro
import {CTL_14A as D} from "../src/t4/MaisonHaute";
const pts = (f: any) => {
	const sq = squelette4(D.propsVifDoux(D.argsAc(f, "calme"))), v = (m: THREE.Matrix4) => new THREE.Vector3().setFromMatrixPosition(m), out: THREE.Vector3[] = [v(sq.tete), v(sq.torse), v(sq.haut)];
	for (const b of sq.bras) for (let i = 0; i <= 4; i++) {out.push(b.epaule.clone().lerp(b.coude, i / 4)); out.push(b.coude.clone().lerp(b.main, i / 4));}
	for (const j of sq.jambes) {out.push(j.hanche.clone()); out.push(j.hanche.clone().lerp(j.hanche.clone().setY(0.4), 0.5)); out.push(j.hanche.clone().setY(0.4));}
	return out;
};
let dmin = 1e9, racine = 1e9;
for (let u = 0; u <= 1.67 + 1e-6; u += 1 / 30) {
	const a = D.samiA14(u), b = D.leoA14(u, u), pa = pts(a), pb = pts(b);
	for (const x of pa) for (const y of pb) dmin = Math.min(dmin, x.distanceTo(y));
	const ra = Array.isArray(a.pos) ? new THREE.Vector3(...(a.pos as number[])) : (a.pos as THREE.Vector3), rb = Array.isArray(b.pos) ? new THREE.Vector3(...(b.pos as number[])) : (b.pos as THREE.Vector3);
	racine = Math.min(racine, ra.distanceTo(rb));
}
console.log(`14a : distance minimale entre une partie du corps de Sami et une de Léo = ${dmin.toFixed(2)} ; entre les deux racines = ${racine.toFixed(2)} (exigé ≥ 2,4)`);
