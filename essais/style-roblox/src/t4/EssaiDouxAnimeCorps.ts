// Extrait animé du style « lumière douce » (22/12/2026) : le corps. Tout dépend du temps en secondes.
// Pieds posés (appuis fixes au sol, talon puis pointe, jambes par cinématique inverse), main qui vise un point, ressorts, étoffes souples.
import * as THREE from "three";
import {Angles4, AnglesBras, repereMain4} from "./EssaiDouxPerso4";
import {COURBES, Courbe, ressortT} from "./Anim4";

export type P3 = [number, number, number];
const rd = THREE.MathUtils.degToRad, dg = THREE.MathUtils.radToDeg;
export const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const pas01 = (a: number, b: number, x: number) => {const k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k);};
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const smin = (a: number, b: number, k: number) => {const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25;};
const smax = (a: number, b: number, k: number) => -smin(-a, -b, k);

/** Piste de nombres : [instant, valeur, durée, courbe | fréquence du ressort, amortissement]. Chaque clé part de la valeur courante. */
export type CleN<V> = [number, V, number?, (Courbe | number)?, number?];
const passe = (t: number, k: CleN<unknown>) => typeof k[3] === "number" ? ressortT(t - k[0], k[3], k[4] ?? 0.42) : COURBES[(k[3] ?? "doux") as keyof typeof COURBES](cl((t - k[0]) / (k[2] || 1e-3)));
export const piste = (t: number, L: CleN<number>[]) => {let v = L[0][1]; for (let i = 1; i < L.length && t >= L[i][0]; i++) v += (L[i][1] - v) * passe(t, L[i]); return v;};
export const pisteV = <V extends readonly number[]>(t: number, L: CleN<V>[]): V => {let v = [...L[0][1]] as number[]; for (let i = 1; i < L.length && t >= L[i][0]; i++) {const p = passe(t, L[i]); v = v.map((x, j) => x + (L[i][1][j] - x) * p);} return v as unknown as V;};

// ---------------------------------------------------------------- appuis
export type Appui = {t0: number; t1: number; x: number; z: number; l: number};
export type Chemin = (t: number) => {x: number; z: number; l: number};
/** Sème les appuis d'une marche : `contacts` = instants où un pied touche le sol, en alternance à partir de `premier` (−1 = droit).
 *  Un pied reste vol secondes en l'air avant son contact ; il se pose sous le bassin tel qu'il sera au milieu de l'appui. */
export const semer = (ch: Chemin, contacts: number[], o: {vol: number; ecart: number; premier: 1 | -1; fin: number; debut?: number; avance?: number}): [Appui[], Appui[]] => {
	const P = (t: number, c: number) => {const q = ch(t), a = rd(q.l); return {x: q.x + Math.cos(a) * o.ecart * c, z: q.z - Math.sin(a) * o.ecart * c, l: q.l};};
	return ([-1, 1] as const).map((c) => {
		const T = contacts.filter((_, i) => (i % 2 === 0 ? o.premier : -o.premier) === c), L: Appui[] = [{t0: -1e3, t1: T.length ? T[0] - o.vol : 1e6, ...P(o.debut ?? -1e3, c)}];
		T.forEach((t, i) => {const der = i === T.length - 1, t1 = der ? 1e6 : T[i + 1] - o.vol; L.push({t0: t, t1, ...P(der ? o.fin : t + (Math.min(t1, t + 0.6) - t) * (o.avance ?? 0.5), c)});});
		return L;
	}) as [Appui[], Appui[]];
};
type PiedT = {x: number; z: number; l: number; y: number; pitch: number; jeu: number};
const piedA = (t: number, L: Appui[], o: {leve: number; talon: number; pointe: number}): PiedT => {
	let i = 0; while (i < L.length - 1 && t >= L[i + 1].t0) i++;
	const a = L[i], b = L[i + 1];
	if (!b || t < a.t1) {
		const deb = i ? 1 - pas01(0, 0.07, t - a.t0) : 0, fin = b ? pas01(a.t1 - Math.min(0.13, (a.t1 - a.t0) * 0.5), a.t1, t) : 0;
		return {x: a.x, z: a.z, l: a.l, y: 0, pitch: -o.talon * deb + o.pointe * fin, jeu: 0};
	}
	const u = (t - a.t1) / (b.t0 - a.t1), k = u * u * (3 - 2 * u), dl = ((b.l - a.l + 540) % 360) - 180;
	return {x: lerp(a.x, b.x, k), z: lerp(a.z, b.z, k), l: a.l + dl * k, y: o.leve * Math.sin(Math.PI * Math.pow(u, 0.85)), pitch: lerp(o.pointe, -o.talon, pas01(0.25, 0.95, u)) + 10 * Math.sin(Math.PI * u), jeu: Math.min(1, 5 * Math.min(u, 1 - u))};
};
export type Rep = {x: number; y: number; z: number; l: number; s: number; kx?: number; kz?: number};
export const SOL = 0.026;
/** Pose les deux jambes sur leurs appuis. `a.racine[0]` = hauteur voulue du bassin (négatif = genoux fléchis) ; elle baisse d'elle-même si un
 *  pied est trop loin. Rend les angles complets et la rotation des chaussures (toujours à plat, orientées comme l'appui). */
export const poser = (R: Rep, a: Angles4, L: [Appui[], Appui[]], t: number, o: {leve?: number; talon?: number; pointe?: number; /** décalage au sol des pieds posés (m) : dérapage */ glisse?: [number, number]; /** saut : 0-1, les pieds quittent leurs appuis */ libre?: number} = {}) => {
	const kx = R.kx ?? 1, kz = R.kz ?? 1, A = rd(R.l), [ry0, rp, rr] = a.racine ?? [0, 0, 0], M = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rd(rp || 0.01), 0, rd(rr || 0.01))), Mi = M.clone().transpose();
	const pieds = L.map((l) => piedA(t, l, {leve: o.leve ?? 0.5, talon: o.talon ?? 14, pointe: o.pointe ?? 26}));
	const cib = pieds.map((p) => {
		const th = rd(p.pitch), s = Math.sin(th), c = Math.cos(th), ay = Math.max(0.5 * c + 0.7 * s, 0.5 * c - 0.4 * s) + p.y, az = th > 0 ? 0.7 - (0.7 * c - 0.5 * s) : -0.4 + 0.4 * c + 0.5 * s;
		const dx = p.x - R.x + (o.glisse?.[0] ?? 0), dz = p.z - R.z + (o.glisse?.[1] ?? 0), dl = rd(p.l) - A, lx = (Math.cos(A) * dx - Math.sin(A) * dz) / (R.s * kx) + Math.sin(dl) * az, lz = (Math.sin(A) * dx + Math.cos(A) * dz) / (R.s * kz) + Math.cos(dl) * az;
		return {v: new THREE.Vector3(lx, ay + (SOL - R.y) / R.s, lz), th, dl, jeu: p.jeu};
	});
	const hx = [-1, 1].map((c) => new THREE.Vector3(0.5 * c, 0, 0).applyMatrix4(M)), Lm = 1.494;
	let dy = ry0; cib.forEach((q, i) => {const d2 = (q.v.x - hx[i].x) ** 2 + (q.v.z - hx[i].z) ** 2; dy = smin(dy, q.v.y + Math.sqrt(Math.max(0.2, Lm * Lm - d2)) - 2 - hx[i].y + 3 * (q.jeu + (o.libre ?? 0)), 0.06);});
	const res = cib.map((q, i) => {
		const c = i ? 1 : -1, v = q.v.clone().sub(new THREE.Vector3(hx[i].x, 2 + dy + hx[i].y, hx[i].z)).applyMatrix4(Mi); let d = v.length(); if (d > Lm) {v.multiplyScalar(Lm / d); d = Lm;} if (d < 0.75) {v.multiplyScalar(0.75 / d); d = 0.75;}
		const g = Math.max(rd(0.2), Math.acos(cl((d * d - 0.95 * 0.95 - 0.55 * 0.55) / (2 * 0.95 * 0.55), -1, 1))), py = -0.95 - 0.55 * Math.cos(g), pz = -0.55 * Math.sin(g), be = Math.asin(cl(v.x / -py, -0.6, 0.6));
		let h = Math.atan2(v.z, v.y) - Math.atan2(pz, py * Math.cos(be)); h = ((h + 3 * Math.PI) % (2 * Math.PI)) - Math.PI;
		const J = M.clone().multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(h, 0, be))).multiply(new THREE.Matrix4().makeRotationX(g)), V = new THREE.Matrix4().makeRotationY(q.dl).multiply(new THREE.Matrix4().makeRotationX(q.th)), e = new THREE.Euler().setFromRotationMatrix(J.transpose().multiply(V));
		return {ang: [dg(h), dg(g), 0, dg(be) * c] as [number, number, number, number], chev: [cl(e.x, -0.95, 0.95), cl(e.y, -0.6, 0.6), cl(e.z, -0.5, 0.5)] as P3, h, g};
	});
	return {a: {...a, racine: [dy, rp || 0.01, rr || 0.01], jambeD: res[0].ang, jambeG: res[1].ang} as Angles4, chevD: res[0].chev, chevG: res[1].chev, jambes: res.map(({h, g}) => [h, g] as [number, number]), dy};
};

// ---------------------------------------------------------------- main qui vise un point
/** Bras dont la prise (paume cubique) atteint `cible` (monde), au plus près de la pose `b0`. */
export const viser = (R: Rep, corpsS: {taille: number; corpsK: number}, a: Angles4, cote: 1 | -1, cible: THREE.Vector3, b0: [number, number, number, number]) => {
	const kx = R.kx ?? 1, kz = R.kz ?? 1, A = rd(R.l), dx = cible.x - R.x, dz = cible.z - R.z, but = new THREE.Vector3((Math.cos(A) * dx - Math.sin(A) * dz) / kx, cible.y - R.y, (Math.sin(A) * dx + Math.cos(A) * dz) / kz), q = [b0[0], b0[1], b0[2]];
	const nom = cote < 0 ? "brasD" : "brasG", f = (b: number[]) => new THREE.Vector3(0, -0.2, 0).applyMatrix4(repereMain4({nom: "ed", t: 1, ampl: 0, pos: [0, 0, 0], lacet: 0, taille: corpsS.taille, corpsK: corpsS.corpsK, a: {...a, [nom]: [b[0], b[1], b[2], b0[3]] as AnglesBras}} as unknown as Parameters<typeof repereMain4>[0], cote)), lam = 1e-7;
	for (let n = 0; n < 14; n++) {
		const p = f(q), e = but.clone().sub(p), J = [0, 1, 2].map((i) => {const r = [...q]; r[i] += 0.5; return f(r).sub(p).multiplyScalar(2);}), H = new THREE.Matrix3(), g = J.map((j, i) => j.dot(e) - lam * (q[i] - b0[i]));
		const m = J.map((x, i) => J.map((y, k) => x.dot(y) + (i === k ? lam + 1e-8 : 0))); H.set(m[0][0], m[0][1], m[0][2], m[1][0], m[1][1], m[1][2], m[2][0], m[2][1], m[2][2]); const d = new THREE.Vector3(...g as P3).applyMatrix3(H.invert());
		q[0] += cl(d.x, -25, 25); q[1] = cl(q[1] + cl(d.y, -25, 25), -6, 120); q[2] = cl(q[2] + cl(d.z, -25, 25), 2, 130);
	}
	const p = f(q); return {bras: [q[0], q[1], q[2], b0[3]] as AnglesBras, prise: new THREE.Vector3(R.x + Math.cos(A) * p.x * kx + Math.sin(A) * p.z * kz, R.y + p.y, R.z - Math.sin(A) * p.x * kx + Math.cos(A) * p.z * kz)};
};

// ---------------------------------------------------------------- étoffes : sommets déplacés sur une copie gardée en cache
type Def = (x: number, y: number, z: number, cle: string) => P3;
const COPIES = new Map<string, {g: THREE.BufferGeometry; b: Float32Array; q: number}>();
/** Fonction à donner au contexte `Souple` : `qui` = personnage, `quand` = instant (une seule déformation par image). */
export const souple = (qui: string, quand: number, f: Def) => (cle: string, g0: THREE.BufferGeometry) => {
	const k = `${qui}:${cle}`; let e = COPIES.get(k);
	if (!e) {const g = g0.clone(); g.userData = {...g0.userData}; e = {g, b: new Float32Array(g0.getAttribute("position").array as ArrayLike<number>), q: NaN}; (g.getAttribute("position") as THREE.BufferAttribute).setUsage(THREE.DynamicDrawUsage); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 2, 0), 9); COPIES.set(k, e);}
	if (e.q === quand) return e.g;
	const P = e.g.getAttribute("position") as THREE.BufferAttribute, A = P.array as Float32Array, B = e.b;
	for (let i = 0; i < B.length; i += 3) {const r = f(B[i], B[i + 1], B[i + 2], cle); A[i] = r[0]; A[i + 1] = r[1]; A[i + 2] = r[2];}
	P.needsUpdate = true; const nn = e.g.userData.nappe as [number, number] | undefined;
	if (nn) {
		e.g.computeVertexNormals(); const n = e.g.getAttribute("normal") as THREE.BufferAttribute, [nt, nv] = nn;
		if (!/^jup[A-Z][ei]$|^col/.test(cle) || cle === "jupE") for (let j = 0; j <= nv; j++) {const a = j * (nt + 1), b = a + nt, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z) || 1; n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l);}
		n.needsUpdate = true;
	}
	e.q = quand; return e.g;
};
/** Jupe ou pans de manteau (repère du bassin) : ils traînent derrière la marche, ondulent, et les jambes les poussent sans jamais les traverser.
 *  `traine` = [avant, côté] (unités, au bas), `jambes` = [hanche, genou] (rad) droite puis gauche, `prof` = profondeur du devant en haut et en bas. */
export const jupe = (o: {t: number; traine: [number, number]; onde: number; jambes: [number, number][]; prof: [number, number]; bas: number; ouvre?: number; marge?: number}): Def => {
	const J = o.jambes.map(([h, g]) => {const ky = 2 - 0.95 * Math.cos(h), kz = -0.95 * Math.sin(h), ay = ky - 0.7 * Math.cos(h + g), az = kz - 0.7 * Math.sin(h + g); // genou plié : son coin dépasse devant ; pied levé : la chaussure dépasse sous l'ourlet
		const coin = 0.34 * Math.sin(Math.min(1.5, g)), pied = Math.max(0, ay - 0.62);
		return (y: number): [number, number, number] => {const b = coin * Math.exp(-(((y - ky) / 0.34) ** 2)) + Math.min(0.42, pied * 2.2) * (1 - pas01(ay, ay + 0.45, y)); return y > ky ? [(kz * (2 - y)) / (2 - ky), 1 / Math.max(0.6, Math.cos(h)), b] : [kz + ((az - kz) * (ky - y)) / Math.max(0.1, ky - ay), 1 / Math.max(0.6, Math.cos(h + g)), b];};});
	return (x, y, z, cle) => {
		if (cle.startsWith("col")) return [x, y, z];
		const v = cl((2.05 - y) / (2.05 - o.bas)), v2 = v * v, w = pas01(-0.13, 0.13, x), d0 = lerp(o.prof[0], o.prof[1], v), fr = pas01(0.45, 0.92, Math.abs(z) / d0), ep = /i$/.test(cle) ? 0.0 : /b[01]$|bas$/.test(cle) ? 0.03 : /E[bg]$/.test(cle) ? 0.09 : 0.055;
		let X = x + o.traine[1] * v2 + (o.ouvre ?? 0) * v2 * Math.sign(x) * pas01(0, 0.5, z) , Z = z + o.traine[0] * v2 + o.onde * v * Math.sin(o.t * 7.5 - v * 3.2 + x * 2.1 + (z > 0 ? 0 : 1.4)), Y = y;
		if (fr > 0) {
			const [a, ka, ga] = J[0](y), [b, kb, gb] = J[1](y), c = lerp(a, b, w), e = 0.5 * lerp(ka, kb, w) + (o.marge ?? 0.05) + ep + (z > 0 ? lerp(ga, gb, w) : 0);
			const Zc = z > 0 ? smax(Z, c + e, 0.12) : smin(Z, c - e, 0.12); Y += 0.12 * Math.min(1.2, Math.abs(Zc - Z)) * v * fr; Z = lerp(Z, Zc, fr);
		}
		return [X, Y, Z];
	};
};
/** Cape du géant : le haut suit le corps, le bas arrive en retard (torsion), s'évase avec la vitesse, et respire au vent. */
export const cape = (t: number, lacet: (t: number) => number, vent = 1): Def => {
	const N = 24, L0 = lacet(t), tw = Array.from({length: N + 1}, (_, i) => rd(lacet(t - 0.34 * (i / N)) - L0)), w = Math.abs(lacet(t + 0.02) - lacet(t - 0.12)) / 0.14;
	const ev = Math.min(0.24, w * 0.0011);
	return (x, y, z, cle) => {
		const pel = cle.startsWith("pel"), k = pel ? cl((4.2 - y) / 1.1) * 0.35 : cl((3.95 - y) / 3.5), q = k * N, i = Math.min(N - 1, Math.floor(q)), a = lerp(tw[i], tw[i + 1], q - i), th = Math.atan2(x, z);
		const s = 1 + ev * k * k + vent * 0.028 * k * Math.sin(t * 2.1 + th * 3 + k * 3.6) + 0.02 * k * Math.sin(t * 3.7 - th * 5 + k * 5), c = Math.cos(a), n = Math.sin(a), X = x * s, Z = z * s + vent * 0.05 * k * k * Math.sin(t * 1.5 + 0.6);
		return [X * c + Z * n, y + ev * 0.5 * k * k, -X * n + Z * c];
	};
};
