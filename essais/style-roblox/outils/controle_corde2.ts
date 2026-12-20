// Contrôle chiffré de « La corde de lettres » p2 (v12) : image par image, tous les personnages de chaque plan, sans rendu : outils/controle_corde2.sh
// 1. SAUTS : pour chaque personnage et chaque plan, discontinuité des angles (cou, bras, taille, racine, jambes) et de la paume d'une image à l'autre.
// (avant-bras : les 40 % du bout, la main, ne comptent pas entre deux personnages : deux mains qui se passent un objet se touchent)
// 2. CORPS : marge minimale (signée, < 0 = pénétration) entre les parties d'un personnage et les autres personnages / son propre corps.
import React from "react";
import {renderToStaticMarkup} from "react-dom/server";
import * as THREE from "three";
import {ESPION4, Perso4Props, squelette4} from "../src/t4/Perso4";
import {jeuPourControle, FIN_CORDE_P2, T_FIGE_CORDE2, FAUTEUIL_CTL, PLANS_CORDE_P2, IKLOG, OBJLOG} from "../src/t4/CordeP2";

console.error = () => {};
(globalThis as any).location = {origin: "http://x"}; (globalThis as any).remotion_inputProps = "{}"; (globalThis as any).sessionStorage = {getItem: () => null}; (globalThis as any).localStorage = {getItem: () => null};
const arg = process.argv.slice(2), mode = arg[0] ?? "tout";
const DT = 1 / 30, rad = THREE.MathUtils.degToRad;
type Acteur = {nom: string; p: Perso4Props; sq: ReturnType<typeof squelette4>};
let courant: Acteur[] = [];
const fauteuil = new THREE.Matrix4().compose(new THREE.Vector3(...FAUTEUIL_CTL.pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rad(FAUTEUIL_CTL.lacet), 0)), new THREE.Vector3(1, 1, 1));
ESPION4.f = (p) => {
	let q = p;
	if (p.nom === "Mathilde") {
		// repère du fauteuil : on applique la transformation du groupe à la position et au lacet
		const pos = Array.isArray(p.pos) ? new THREE.Vector3(...p.pos) : p.pos.clone();
		const w = pos.applyMatrix4(fauteuil);
		q = {...p, pos: [w.x, w.y, w.z], lacet: p.lacet + FAUTEUIL_CTL.lacet};
	}
	courant.push({nom: p.nom, p: q, sq: squelette4(q)});
};
type Mes = {plan: string; t: number; cam: THREE.Vector3[]; objs: typeof OBJLOG.l; acteurs: Record<string, {ang: number[]; main: THREE.Vector3[]; sq: Acteur["sq"]; p: Perso4Props}>};
const angles = (p: Perso4Props): number[] => {
	const a = p.a ?? {}, f = (x: unknown, n: number) => Array.from({length: n}, (_, i) => (Array.isArray(x) ? (x[i] as number) ?? 0 : i === 0 ? (x as number) ?? 0 : 0));
	return [...f(a.cou, 3), ...f(a.brasD, 6), ...f(a.brasG, 6), ...f(a.taille, 3), ...f(a.racine, 3), ...f(a.jambeD, 4), ...f(a.jambeG, 4), ...f(a.buste, 2), ...(p.regard ?? [0, 0])];
};
const NOMS_ANG = ["cou0", "cou1", "cou2", ...["brasD", "brasG"].flatMap((b) => [0, 1, 2, 3, 4, 5].map((i) => b + i)), "taille0", "taille1", "taille2", "racine0", "racine1", "racine2", "jD0", "jD1", "jD2", "jD3", "jG0", "jG1", "jG2", "jG3", "buste0", "buste1", "regX", "regY"];
const MES: Mes[] = [];
IKLOG.on = true; OBJLOG.on = true;
const lisseC = (x: number) => {const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k);};
const erreurs = new Map<string, number>();
const TA = Number(process.env.T0 ?? 0), TB = Number(process.env.T1 ?? 1e9);   // restreindre à une fenêtre (secondes) pour itérer vite
for (let t = 0; t < T_FIGE_CORDE2; t += DT) {
	if (t < TA || t > TB) continue;
	courant = []; OBJLOG.l = [];
	const j = jeuPourControle(t);
	try {renderToStaticMarkup(React.createElement(React.Fragment, null, j.node));} catch (e) {const m = String((e as Error).message).slice(0, 90); erreurs.set(j.plan + " " + m, (erreurs.get(j.plan + " " + m) ?? 0) + 1);}
	const uC = lisseC(j.kc), dv = j.vue.de, av = j.vue.a ?? j.vue.de;
	const m: Mes = {plan: j.plan, t, cam: [new THREE.Vector3(dv[0] + (av[0] - dv[0]) * uC, dv[1] + (av[1] - dv[1]) * uC, dv[2] + (av[2] - dv[2]) * uC)], objs: OBJLOG.l.slice(), acteurs: {}};
	for (const a of courant) m.acteurs[a.nom] = {ang: angles(a.p), main: a.sq.bras.map((b) => b.main), sq: a.sq, p: a.p};
	MES.push(m);
}
for (const [k, n] of erreurs) console.log(`ERREUR de rendu ${k} (${n} images)`);

if (process.env.DUMP) for (const m of MES) if (Math.abs(m.t - Number(process.env.DUMP)) < 0.017) for (const o of m.objs) if (o.nom !== "ficelle" && o.nom !== "ballon") console.log(`DUMPOBJ ${m.t.toFixed(2)} ${m.plan} ${o.kind} ${o.nom} r${o.r} ` + o.pts.map((q) => `(${q.map((v) => v.toFixed(1)).join(",")})`).join(" "));
if (process.env.DUMP) for (const m of MES) if (Math.abs(m.t - Number(process.env.DUMP)) < 0.017) for (const [n, a] of Object.entries(m.acteurs)) {
	const f = (v: THREE.Vector3) => `(${v.x.toFixed(1)},${v.y.toFixed(1)},${v.z.toFixed(1)})`;
	console.log(`DUMP ${m.t.toFixed(2)} ${m.plan} ${n} racine ${f(new THREE.Vector3(...(Array.isArray(a.p.pos) ? a.p.pos : a.p.pos.toArray())))} lacet ${a.p.lacet} tete ${f(new THREE.Vector3().setFromMatrixPosition(a.sq.tete))} torse ${f(new THREE.Vector3().setFromMatrixPosition(a.sq.haut))} ` + a.sq.bras.map((b, i) => `bras${i} ép${f(b.epaule)} co${f(b.coude)} ma${f(b.main)}`).join(" "));
}
// ------------------------------------------------------------------ 1. sauts
// Un saut = pic d'accélération (|x[i+1] - 2 x[i] + x[i-1]|) isolé : plus de SEUIL et plus de 3 fois la médiane des accélérations voisines (un geste lisse ou un cycle de course n'est pas un saut).
const SEUIL_ANG = Number(process.env.SEUIL_ANG ?? 8), SEUIL_MAIN = Number(process.env.SEUIL_MAIN ?? 0.4);
const med = (v: number[]) => {const s = [...v].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 0;};
let nSauts = 0;
const lignes: string[] = [];
const parPlan = new Map<string, Mes[]>();
for (const m of MES) {if (!parPlan.has(m.plan)) parPlan.set(m.plan, []); parPlan.get(m.plan)!.push(m);}
for (const [plan, fr] of parPlan) {
	const noms = new Set<string>(); fr.forEach((m) => Object.keys(m.acteurs).forEach((n) => noms.add(n)));
	for (const nom of noms) {
		const F = fr.map((m) => m.acteurs[nom]);
		const nb = NOMS_ANG.length + 2;
		const serie = (k: number) => F.map((x) => (x ? (k < NOMS_ANG.length ? x.ang[k] : (x.main[k - NOMS_ANG.length] as unknown as THREE.Vector3).length()) : NaN));
		for (let k = 0; k < nb; k++) {
			const v = k < NOMS_ANG.length ? serie(k) : null;
			if (v && k < NOMS_ANG.length - 2) for (let i = 1; i < v.length; i++) {while (v[i] - v[i - 1] > 180) v[i] -= 360; while (v[i] - v[i - 1] < -180) v[i] += 360;}   // 190° ≡ -170° : pas un saut
			const acc: number[] = F.map(() => 0);
			if (k < NOMS_ANG.length) {for (let i = 1; i < F.length - 1; i++) acc[i] = Math.abs(v![i + 1] - 2 * v![i] + v![i - 1]);}
			else {const c = k - NOMS_ANG.length; for (let i = 1; i < F.length - 1; i++) if (F[i - 1] && F[i] && F[i + 1]) acc[i] = F[i - 1]!.main[c].clone().add(F[i + 1]!.main[c]).sub(F[i]!.main[c].clone().multiplyScalar(2)).length();}
			const seuil = k < NOMS_ANG.length - 2 ? SEUIL_ANG : k < NOMS_ANG.length ? 0.9 : SEUIL_MAIN;
			for (let i = 1; i < F.length - 1; i++) {
				if (acc[i] <= seuil) continue;
				const vois = [...acc.slice(Math.max(1, i - 6), i), ...acc.slice(i + 1, Math.min(F.length - 1, i + 7))];
				if (acc[i] > 3 * med(vois) + seuil * 0.25) {
					nSauts++;
					const nm = k < NOMS_ANG.length ? NOMS_ANG[k] : "paume" + (k - NOMS_ANG.length ? "D" : "G");
					lignes.push(`${fr[i].t.toFixed(2)} s (image ${Math.round(fr[i].t * 30)}) plan ${plan} ${nom} : ${nm} ${k < NOMS_ANG.length ? `${v![i - 1].toFixed(0)}→${v![i].toFixed(0)}→${v![i + 1].toFixed(0)}` : acc[i].toFixed(2)}`);
				}
			}
		}
	}
}
lignes.sort();
// IK : cibles non atteintes
const ikMal = IKLOG.l.filter((x) => x.e > 0.5);
if (mode === "tout" || mode === "sauts") {
	console.log(`== SAUTS : ${nSauts} pics (acteur, angle, image) (seuils : angle ${SEUIL_ANG}°, paume ${SEUIL_MAIN}, et > 3 fois la médiane voisine)`);
	console.log(lignes.slice(0, Number(process.env.MAX ?? 80)).join("\n"));
	console.log(`== IK : ${IKLOG.l.length} résolutions, ${ikMal.length} hors d\'atteinte (paume à plus de 0,5 de la cible) (pire ${Math.max(0, ...IKLOG.l.map((x) => x.e)).toFixed(2)})`);
	const g = new Map<string, number>(); for (const x of ikMal) {const pl = MES.find((m) => Math.abs(m.t - x.t) < 1e-6)?.plan ?? "?"; const k = `${pl} ${x.nom} cote ${x.cote}`; g.set(k, (g.get(k) ?? 0) + 1);}
	[...g.entries()].slice(0, 40).forEach(([k, n]) => console.log(`  ${k} : ${n} images`));
}

// ------------------------------------------------------------------ 2. corps
type Prim = {k: "boite"; m: THREE.Matrix4; inv: THREE.Matrix4; lo: THREE.Vector3; hi: THREE.Vector3; nom: string} | {k: "sphere"; c: THREE.Vector3; r: number; nom: string} | {k: "capsule"; a: THREE.Vector3; b: THREE.Vector3; r: number; nom: string};
const sdfBoite = (p: THREE.Vector3, P: Extract<Prim, {k: "boite"}>) => {
	const l = p.clone().applyMatrix4(P.inv), c = P.lo.clone().add(P.hi).multiplyScalar(0.5), h = P.hi.clone().sub(P.lo).multiplyScalar(0.5);
	const d = new THREE.Vector3(Math.abs(l.x - c.x) - h.x, Math.abs(l.y - c.y) - h.y, Math.abs(l.z - c.z) - h.z);
	const ext = new THREE.Vector3(Math.max(d.x, 0), Math.max(d.y, 0), Math.max(d.z, 0)).length();
	return ext + Math.min(Math.max(d.x, d.y, d.z), 0);
};
const ptSeg = (p: THREE.Vector3, a: THREE.Vector3, b: THREE.Vector3) => {const ab = b.clone().sub(a), t = THREE.MathUtils.clamp(p.clone().sub(a).dot(ab) / (ab.lengthSq() || 1), 0, 1); return p.distanceTo(a.clone().addScaledVector(ab, t));};
const sdf = (p: THREE.Vector3, P: Prim) => P.k === "boite" ? sdfBoite(p, P) : P.k === "sphere" ? p.distanceTo(P.c) - P.r : ptSeg(p, P.a, P.b) - P.r;
const prims = (A: Acteur["sq"], nom: string, taille: number): Prim[] => {
	const out: Prim[] = [];
	const boite = (m: THREE.Matrix4, lo: [number, number, number], hi: [number, number, number], n: string): Prim => ({k: "boite", m, inv: m.clone().invert(), lo: new THREE.Vector3(...lo).multiplyScalar(taille), hi: new THREE.Vector3(...hi).multiplyScalar(taille), nom: nom + ":" + n});
	out.push(boite(A.haut, [-1, 0, -0.5], [1, 2, 0.5], "torse"));
	out.push({k: "sphere", c: new THREE.Vector3().setFromMatrixPosition(A.tete), r: 1.0 * taille, nom: nom + ":tete"});
	A.bras.forEach((b, i) => {out.push({k: "capsule", a: b.epaule, b: b.coude, r: 0.5 * taille, nom: nom + ":bras" + i}, {k: "capsule", a: b.coude, b: b.coude.clone().lerp(b.main, 0.6), r: 0.5 * taille, nom: nom + ":avbras" + i});});
	A.jambes.forEach((j, i) => out.push({k: "capsule", a: j.hanche, b: j.pied, r: 0.5 * taille, nom: nom + ":jambe" + i}));
	return out;
};
/** Points d'un acteur avec leur rayon propre : (point, rayon, étiquette). */
const points = (A: Acteur["sq"], taille: number): {p: THREE.Vector3; r: number; e: string; bras?: boolean; main?: boolean}[] => {
	const out: {p: THREE.Vector3; r: number; e: string; bras?: boolean; main?: boolean}[] = [];
	const L = (m: THREE.Matrix4, x: number, y: number, z: number) => new THREE.Vector3(x * taille, y * taille, z * taille).applyMatrix4(m);
	for (const x of [-0.8, 0.8]) for (const y of [0.2, 1.8]) for (const z of [-0.3, 0.3]) out.push({p: L(A.haut, x, y, z), r: 0.15, e: "torse"});
	out.push({p: L(A.haut, 0, 1, 0), r: 0.5, e: "torse"});
	out.push({p: new THREE.Vector3().setFromMatrixPosition(A.tete), r: 1.0 * taille, e: "tete"});
	A.bras.forEach((b, i) => {
		for (let u = 0.35; u <= 1.001; u += 0.2) out.push({p: b.coude.clone().lerp(b.main, u), r: 0.5 * taille, e: "avbras" + i, bras: true, main: u > 0.6});
		for (let u = 0.45; u < 1; u += 0.25) out.push({p: b.epaule.clone().lerp(b.coude, u), r: 0.5 * taille, e: "bras" + i, bras: true});
	});
	A.jambes.forEach((j, i) => {for (const u of [0.3, 0.6, 1]) out.push({p: j.hanche.clone().lerp(j.pied, u), r: 0.5 * taille, e: "jambe" + i});});
	return out;
};
if (mode === "tout" || mode === "corps") {
	const MARGE_MIN = Number(process.env.MARGE ?? -0.1);
	const pires = new Map<string, {m: number; t: number}>(); let nDef = 0, minGlobal = 1e9, quand = "";
	const defauts = new Map<string, number>(), imagesGraves = new Set<number>(), SEUIL_GRAVE = Number(process.env.GRAVE ?? -0.3);
	for (const mes of MES) {
		const noms = Object.keys(mes.acteurs);
		for (const na of noms) for (const nb of noms) {
			if (na === nb) continue;
			const A = mes.acteurs[na], B = mes.acteurs[nb], tA = A.p.taille ?? 1, tB = B.p.taille ?? 1;
			const PB = prims(B.sq, nb, tB);
			for (const q of points(A.sq, tA)) {
				// marge d'un point contre les formes de B : distance au corps de B moins le rayon propre du point
				for (const P of PB) {
					if (q.main && P.nom.includes("avbras")) continue;   // deux mains qui se passent un objet : le contact des paumes est voulu
					const g = sdf(q.p, P) - q.r + (P.k === "capsule" ? 0 : 0);
					// torse contre torse : on compte le point lui-même (r 0,15) ; membres : rayon du membre
					const cle = `${mes.plan} ${na}/${q.e} ~ ${P.nom}`;
					if (g < minGlobal && !(q.e.startsWith("jambe") && P.nom.includes("jambe"))) {minGlobal = g; quand = `${mes.t.toFixed(2)} s plan ${mes.plan} ${cle} ${g.toFixed(2)}`;}
					if (g < SEUIL_GRAVE) imagesGraves.add(Math.round(mes.t * 30)); if (g < MARGE_MIN) {const o = pires.get(cle); if (!o || g < o.m) pires.set(cle, {m: g, t: mes.t}); defauts.set(cle, (defauts.get(cle) ?? 0) + 1);}
				}
			}
		}
		// soi-même : un avant-bras contre l'autre (axes à moins de 0,75 sur la partie haute, hors des 25 % de la main)
		for (const na of noms) {
			const A = mes.acteurs[na], tA = A.p.taille ?? 1, [b0, b1] = A.sq.bras;
			let dm = 1e9;
			for (let u = 0.1; u <= 0.75; u += 0.15) for (let v = 0.1; v <= 0.75; v += 0.15) dm = Math.min(dm, b0.coude.clone().lerp(b0.main, u).distanceTo(b1.coude.clone().lerp(b1.main, v)));
			const g = dm - 0.75 * tA;
			if (g < MARGE_MIN - 0.2) {const cle = `${mes.plan} ${na}/avbras0 ~ soi:avbras1`; const o = pires.get(cle); if (!o || g < o.m) pires.set(cle, {m: g, t: mes.t}); defauts.set(cle, (defauts.get(cle) ?? 0) + 1);}
		}
		// soi-même : avant-bras et main contre son propre torse / sa tête
		for (const na of noms) {
			const A = mes.acteurs[na], tA = A.p.taille ?? 1, PA = prims(A.sq, na, tA).filter((x) => x.nom.endsWith(":torse") || x.nom.endsWith(":tete"));
			A.sq.bras.forEach((b, i) => {
				for (let u = 0.3; u <= 1.001; u += 0.35) {
					const p = b.coude.clone().lerp(b.main, u);
					for (const P of PA) {
						const g = sdf(p, P) - 0.35 * tA * (u > 0.9 ? 0.5 : 1);
						if (g < SEUIL_GRAVE) imagesGraves.add(Math.round(mes.t * 30)); if (g < MARGE_MIN - 0.1) {const cle = `${mes.plan} ${na}/avbras${i} ~ soi:${P.nom.split(":")[1]}`; const o = pires.get(cle); if (!o || g < o.m) pires.set(cle, {m: g, t: mes.t}); defauts.set(cle, (defauts.get(cle) ?? 0) + 1);}
					}
				}
			});
		}
	}
	console.log(`== CORPS : marge minimale (hors jambes entre elles) ${minGlobal.toFixed(2)} : ${quand}`);
	nDef = [...defauts.values()].reduce((s, x) => s + x, 0);
	console.log(`images avec une pénétration > ${-SEUIL_GRAVE} : ${imagesGraves.size} / ${MES.length}`);
	console.log(`${pires.size} paires en défaut (marge < ${MARGE_MIN}), ${nDef} (point, image)`);
	[...pires.entries()].sort((a, b) => a[1].m - b[1].m).slice(0, Number(process.env.MAX ?? 80)).forEach(([k, v]) => console.log(`${k} : pire ${v.m.toFixed(2)} à ${v.t.toFixed(2)} s, ${defauts.get(k)} images-points`));
}

// ------------------------------------------------------------------ 3. fils, cordes, objets tenus contre toutes les têtes ; 4. caméra contre tous les personnages
if (mode === "tout" || mode === "fils") {
	const SEUIL_FIL = Number(process.env.SEUIL_FIL ?? 0.3), SEUIL_CAM = Number(process.env.SEUIL_CAM ?? 1.5);
	const pi = new Map<string, {m: number; t: number}>(), nI = new Map<string, number>(); let minFil = 1e9, quandFil = "", minCam = 1e9, quandCam = "";
	const segPts = (pts: THREE.Vector3[]) => {const out: [THREE.Vector3, THREE.Vector3][] = []; for (let i = 0; i + 1 < pts.length; i++) out.push([pts[i], pts[i + 1]]); return out;};
	for (const mes of MES) {
		for (const o of mes.objs) {
			const P = o.pts.map((q) => new THREE.Vector3(q[0], q[1], q[2])); if (o.nom.startsWith("F:")) P.forEach((v) => v.applyMatrix4(fauteuil));
			for (const [nom, a] of Object.entries(mes.acteurs)) {
				if (o.contact && o.contact === nom) continue;   // pot contre l'oreille : contact voulu avec sa propre tête
				const c = new THREE.Vector3().setFromMatrixPosition(a.sq.tete), rt = 1.0 * (a.p.taille ?? 1);
				const d = P.length === 1 ? P[0].distanceTo(c) : Math.min(...segPts(P).map(([u, v]) => ptSeg(c, u, v)));
				const g = d - rt - o.r;
				if (g < minFil) {minFil = g; quandFil = `${mes.t.toFixed(2)} s plan ${mes.plan} ${o.nom} ~ tête ${nom} ${g.toFixed(2)}`;}
				if (g < SEUIL_FIL) {const cle = `${mes.plan} ${o.nom} ~ tête ${nom}`, q = pi.get(cle); if (!q || g < q.m) pi.set(cle, {m: g, t: mes.t}); nI.set(cle, (nI.get(cle) ?? 0) + 1);}
			}
		}
		for (const cam of mes.cam) for (const [nom, a] of Object.entries(mes.acteurs)) {
			const dm = Math.min(...prims(a.sq, nom, a.p.taille ?? 1).map((P) => sdf(cam, P)));
			if (dm < minCam) {minCam = dm; quandCam = `${mes.t.toFixed(2)} s plan ${mes.plan} caméra ~ ${nom} ${dm.toFixed(2)}`;}
			if (dm < SEUIL_CAM) {const cle = `${mes.plan} caméra ~ ${nom}`, q = pi.get(cle); if (!q || dm < q.m) pi.set(cle, {m: dm, t: mes.t}); nI.set(cle, (nI.get(cle) ?? 0) + 1);}
		}
	}
	console.log(`== FILS / OBJETS vs TÊTES (surface, seuil ${SEUIL_FIL}) : marge minimale ${minFil.toFixed(2)} : ${quandFil}`);
	console.log(`== CAMÉRA vs PERSONNAGES (surface, seuil ${SEUIL_CAM}) : distance minimale ${minCam.toFixed(2)} : ${quandCam}`);
	console.log(`${pi.size} cas en défaut`);
	[...pi.entries()].sort((a, b) => a[1].m - b[1].m).slice(0, Number(process.env.MAX ?? 80)).forEach(([k, v]) => console.log(`${k} : pire ${v.m.toFixed(2)} à ${v.t.toFixed(2)} s, ${nI.get(k)} images`));
}
void FIN_CORDE_P2; void PLANS_CORDE_P2;
process.exit(0);
