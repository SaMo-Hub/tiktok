// Tissu cousu (a62) : nappes à vraie épaisseur, plis, manches qui suivent le bras. Tout est calculé depuis la pose, donc animable.
import * as THREE from "three";
import {corps, Forme, PoseS} from "./Silhouette";

export type P3 = [number, number, number];
export type Surf = (u: number, v: number) => P3;
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const liss = (a: number, b: number, x: number) => {const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t);};

/** Coque d'épaisseur `ep` : `ext` = dehors + tranches, `int` = doublure. `axe` = centre (x, z) qui dit où est le dehors. */
export const coudre = (S: Surf, nu: number, nv: number, ep = 0.05, axe: [number, number] = [0, 0]) => {
	const P: THREE.Vector3[] = [], N: THREE.Vector3[] = [], n1 = nu + 1, h = 1e-3, V = (p: P3) => new THREE.Vector3(...p); let sg = 0;
	for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
		const u = i / nu, v = j / nv, p = V(S(u, v)), a = V(S(Math.min(1, u + h), v)).sub(V(S(Math.max(0, u - h), v))), b = V(S(u, Math.min(1, v + h))).sub(V(S(u, Math.max(0, v - h)))), n = a.cross(b).normalize();
		P.push(p); N.push(n); sg += n.x * (p.x - axe[0]) + n.z * (p.z - axe[1]);
	}
	const s = sg < 0 ? -1 : 1; N.forEach((n) => n.multiplyScalar(s));
	const Q = P.map((p, k) => p.clone().addScaledVector(N[k], ep));
	const faire = (L: THREE.Vector3[], dehors: boolean, bords: boolean) => {
		const pos: number[] = [], uv: number[] = [], ix: number[] = []; L.forEach((p, k) => {pos.push(p.x, p.y, p.z); uv.push((k % n1) / nu, 1 - Math.floor(k / n1) / nv);});
		const q = (a: number, b: number, c: number, d: number, inv: boolean) => inv ? ix.push(a, b, c, b, d, c) : ix.push(a, c, b, b, c, d);
		for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {const a = j * n1 + i; q(a, a + 1, a + n1, a + n1 + 1, (s > 0) === dehors);}
		if (bords) {const tr = (K: number[], inv: boolean) => {const o = pos.length / 3; for (const k of K) for (const w of [Q[k], P[k]]) {pos.push(w.x, w.y, w.z); uv.push((k % n1) / nu, 1 - Math.floor(k / n1) / nv);} for (let i = 0; i < K.length - 1; i++) q(o + i * 2, o + i * 2 + 1, o + i * 2 + 2, o + i * 2 + 3, inv);};
			const H = Array.from({length: n1}, (_, i) => i), G = Array.from({length: nv + 1}, (_, j) => j * n1); tr(H, s > 0); tr(H.map((i) => nv * n1 + i), s < 0); tr(G, s < 0); tr(G.map((k) => k + nu), s > 0);}
		const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
	};
	return {ext: faire(Q, true, true), int: faire(P, false, false)};
};
export type Piece = ReturnType<typeof coudre>;

/** Contour d'un rectangle arrondi, à la distance s du milieu de la face avant (vers +x) ; renvoie x, z et la normale. */
const cadre = (w: number, d: number, r: number, s0: number): [number, number, number, number] => {
	const q = (Math.PI * r) / 2, a = w - r, b = 2 * (d - r), T = 4 * a + 2 * b + 4 * q; let s = ((s0 % T) + T) % T; const m = s > T / 2; if (m) s = T - s; const k = m ? -1 : 1;
	if (s < a) return [k * s, d, 0, 1]; s -= a; if (s < q) {const t = s / r; return [k * (a + r * Math.sin(t)), d - r + r * Math.cos(t), k * Math.sin(t), Math.cos(t)];} s -= q;
	if (s < b) return [k * w, d - r - s, k, 0]; s -= b; if (s < q) {const t = s / r; return [k * (a + r * Math.cos(t)), -d + r - r * Math.sin(t), k * Math.cos(t), -Math.sin(t)];} s -= q; return [k * (a - s), -d, 0, -1];
};
const tourDe = (w: number, d: number, r: number) => 4 * (w - r) + 4 * (d - r) + 2 * Math.PI * r;
/** Profil lissé : lignes [y, demi-largeur, demi-profondeur, force des plis], du haut vers le bas. */
export type Profil = [number, number, number, number][];
const lire = (K: Profil, y: number) => {let i = 0; while (i < K.length - 2 && y < K[i + 1][0]) i++; const t = Math.min(1, Math.max(0, (y - K[i][0]) / (K[i + 1][0] - K[i][0]))), e = (j: number) => {const a = K[Math.max(0, i - 1)][j], b = K[i][j], c = K[i + 1][j], d = K[Math.min(K.length - 1, i + 2)][j], m1 = (c - a) / 2, m2 = (d - b) / 2, lo = Math.min(b, c), hi = Math.max(b, c), t2 = t * t, t3 = t2 * t; return Math.min(hi + 0.02, Math.max(lo - 0.02, (2 * t3 - 3 * t2 + 1) * b + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * c + (t3 - t2) * m2));}; return [e(1), e(2), e(3)];};
const onde = (a: number, g: number) => {const f = a + 0.7 * Math.sin(a * 0.41 + g), x = 0.7 * Math.sin(f) + 0.3 * Math.sin(1.83 * f + g * 2); return Math.sign(x) * Math.pow(Math.abs(x), 0.8);};
export type Pan = {K: Profil; /** bord de départ et d'arrivée sur la face avant (x) ; un départ négatif et une arrivée négative font passer un pan sur l'autre */ g: (v: number) => number; d: (v: number) => number; n: number; graine?: number; r?: number; /** écart du dernier tour : le pan du dessus passe devant */ spire?: number; ecart?: number; haut?: (x: number) => number; bas?: (x: number) => number; /** ourlet découpé en ogives : nombre, hauteur */ dents?: [number, number]};
/** Vêtement d'une seule pièce autour du buste, de l'épaule à l'ourlet. */
export const vetement = (o: Pan): Surf => (u, v) => {
	const y0 = o.K[0][0], y1 = o.K[o.K.length - 1][0], r = o.r ?? 0.2, X = cadre(1, 0.6, 0.2, lerp(o.g(v), tourDe(1, 0.6, 0.2) - o.d(v), u))[0], y = lerp(o.haut ? o.haut(X) : y0, o.bas ? o.bas(X) : y1, v);
	const [w, d, a] = lire(o.K, y), T = tourDe(w, d, r), s = lerp(o.g(v), T - o.d(v), u), [x, z, nx, nz] = cadre(w, d, Math.min(r, d * 0.9), s), e = (o.ecart ?? 0) + (o.spire ?? 0) * u + a * onde(u * o.n * Math.PI * 2, o.graine ?? 1);
	const D = o.dents ? -o.dents[1] * Math.pow(1 - Math.abs(2 * ((u * o.dents[0]) % 1) - 1), 0.72) * liss(0.45, 1, v) : 0;
	return [x + nx * e, y + D + 0.25 * a * Math.sin(u * o.n * 2.2 + 1) * liss(0.7, 1, v), z + nz * e];
};
/** Bande cousue (col, ceinture, bretelle) : bord intérieur `A`, bord extérieur `B`, courbes lisses. */
export const bande = (A: P3[], B: P3[]): Surf => {const c = (L: P3[]) => new THREE.CatmullRomCurve3(L.map((p) => new THREE.Vector3(...p)), false, "centripetal"), a = c(A), b = c(B); return (u, v) => a.getPoint(u).lerp(b.getPoint(u), v).toArray() as P3;};

/** Manche d'une seule pièce, de l'épaule à l'ourlet, dans le repère du buste (unités du corps). `fin` = où elle s'arrête (1 = poignet). */
export const manche = (F: Forme, P: PoseS, s: 1 | -1, o: {fin: number; ample: number; poche: number; graine?: number; pli?: number}): Surf => {
	const c = corps(F, P, false), b = s < 0 ? c.bD : c.bG, V = THREE.Vector3; [c.jD.g, c.jG.g, c.bD.g, c.bG.g].forEach((g) => g.dispose());
	const O = new V(s * (F.large / 2 + F.eb * 0.53), F.buste - F.eb * 0.42 - 0.05, 0), W = b.fin.clone(), E = W.clone().addScaledVector(b.f, -F.bras * 0.42), h = F.eb / 2, l1 = O.distanceTo(E), l2 = E.distanceTo(W), L = l1 + l2;
	const d1 = E.clone().sub(O).normalize(), d2 = b.f.clone().normalize(), bas = new V(0, -0.8, -0.42).normalize();
	return (u, v) => {
		const t = v * o.fin * L, k = liss(l1 - 0.35, l1 + 0.35, t), dir = d1.clone().lerp(d2, k).normalize(), A = O.clone().addScaledVector(d1, t), B = E.clone().addScaledVector(d2, t - l1), q = A.lerp(B, k);
		const cap = 1 - Math.pow(1 - Math.min(1, v / 0.16), 2.2); q.y += (F.eb * 0.42 + 0.09) * (1 - Math.min(1, v / 0.16)); q.x -= s * 0.2 * (1 - cap);
		const cx = b.cF.clone().addScaledVector(dir, -b.cF.dot(dir)).normalize(), cz = new V().crossVectors(cx, dir).normalize(), g = bas.clone().addScaledVector(dir, -bas.dot(dir)).normalize();
		const e = lerp(0.1, 1, cap) * (h + 0.05 + o.ample * liss(0.1, 1, v)), T = tourDe(e, e, e * 0.35), [x, z, nx, nz] = cadre(e, e, e * 0.35, u * T), f = (o.pli ?? 0.03) * liss(0.12, 0.6, v) * onde(u * 7 * Math.PI * 2 + 2 * v, o.graine ?? 2);
		q.addScaledVector(cx, x + nx * f).addScaledVector(cz, z + nz * f);
		const dg = (cx.dot(g) * x + cz.dot(g) * z) / e; q.addScaledVector(g, o.poche * liss(0.25, 0.95, v) * Math.max(0, (dg + 0.4) / 1.4));
		return [q.x, q.y, q.z];
	};
};
/** Jambe de pantalon : profil par hauteur (0 = hanche, 1 = cheville), centre le long de la jambe. */
export const jambe = (F: Forme, P: PoseS, s: 1 | -1, o: {K: Profil; n: number; graine?: number; net?: boolean}): Surf => {
	const c = corps(F, P, false), j = (s < 0 ? c.jD : c.jG).fin.clone(); [c.jD.g, c.jG.g, c.bD.g, c.bG.g].forEach((g) => g.dispose()); const x0 = s * F.large * 0.25;
	return (u, v) => {const [w, d, a] = lire(o.K, -v), r = Math.min(w, d) * 0.45, T = tourDe(w, d, r), [x, z, nx, nz] = cadre(w, d, r, u * T), ph = u * o.n * Math.PI * 2, f = a * (o.net ? 1.3 * (Math.abs((((u * o.n) % 1) + 1) % 1 - 0.5) * 2 - 0.5) : onde(ph + 3 * v, o.graine ?? 1)); return [lerp(x0, j.x, v) + x + nx * f, lerp(0.12, j.y, v), lerp(0, j.z, v) + z + nz * f];};
};
/** Morceau d'une surface (bordure, galon) : à coudre un peu plus épais que le tissu qu'il borde. */
export const morceau = (S: Surf, u0: number, u1: number, v0: number, v1: number): Surf => (u, v) => S(lerp(u0, u1, u), lerp(v0, v1, v));
