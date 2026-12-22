// Essai « lumière douce » (22/12/2026) : volumes d'une seule pièce (main gantée à cinq doigts, cheveux en épis, foulard) obtenus par un
// champ de distance maillé une fois (surface nets), puis gardé en cache. Aucune couture entre les doigts et la paume.
import * as THREE from "three";

export type Sdf = (x: number, y: number, z: number) => number;
type P3 = [number, number, number];
export const smin = (a: number, b: number, k: number) => {const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25;};
export const smax = (a: number, b: number, k: number) => -smin(-a, -b, k);
/** Capsule dont le rayon passe de ra à rb. */
export const cone = (x: number, y: number, z: number, a: P3, b: P3, ra: number, rb: number) => {
	const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2];
	const h = Math.min(1, Math.max(0, (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz)));
	return Math.hypot(px - bx * h, py - by * h, pz - bz * h) - (ra + (rb - ra) * h);
};
export const boite = (x: number, y: number, z: number, hx: number, hy: number, hz: number, r: number) => {
	const qx = Math.abs(x) - hx + r, qy = Math.abs(y) - hy + r, qz = Math.abs(z) - hz + r;
	return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r;
};
/** Maillage lisse d'un champ de distance (surface nets naïf), normales = gradient. */
export const mailler = (f: Sdf, min: P3, max: P3, pas: number, couleur?: (x: number, y: number, z: number) => THREE.Color) => {
	const nx = Math.ceil((max[0] - min[0]) / pas) + 1, ny = Math.ceil((max[1] - min[1]) / pas) + 1, nz = Math.ceil((max[2] - min[2]) / pas) + 1;
	const v = new Float32Array(nx * ny * nz), I = (i: number, j: number, k: number) => i + nx * (j + ny * k);
	for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) v[I(i, j, k)] = f(min[0] + i * pas, min[1] + j * pas, min[2] + k * pas);
	const idx = new Int32Array(nx * ny * nz).fill(-1), pos: number[] = [], tri: number[] = [];
	for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
		let n = 0, sx = 0, sy = 0, sz = 0, m = 0;
		const c = [0, 1, 2, 3, 4, 5, 6, 7].map((q) => v[I(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))]);
		for (let q = 0; q < 8; q++) if (c[q] < 0) m++;
		if (m === 0 || m === 8) continue;
		for (const [a, b] of ARETES) if (c[a] < 0 !== c[b] < 0) {
			const t = c[a] / (c[a] - c[b]);
			sx += (a & 1) + t * ((b & 1) - (a & 1)); sy += ((a >> 1) & 1) + t * (((b >> 1) & 1) - ((a >> 1) & 1)); sz += (a >> 2) + t * ((b >> 2) - (a >> 2)); n++;
		}
		idx[I(i, j, k)] = pos.length / 3; pos.push(min[0] + (i + sx / n) * pas, min[1] + (j + sy / n) * pas, min[2] + (k + sz / n) * pas);
	}
	const quad = (a: number, b: number, c: number, d: number, inv: boolean) => {if (a < 0 || b < 0 || c < 0 || d < 0) return; if (inv) tri.push(a, c, b, a, d, c); else tri.push(a, b, c, a, c, d);};
	for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
		const a = v[I(i, j, k)] < 0;
		if (a !== v[I(i + 1, j, k)] < 0) quad(idx[I(i, j - 1, k - 1)], idx[I(i, j, k - 1)], idx[I(i, j, k)], idx[I(i, j - 1, k)], !a);
		if (a !== v[I(i, j + 1, k)] < 0) quad(idx[I(i - 1, j, k - 1)], idx[I(i - 1, j, k)], idx[I(i, j, k)], idx[I(i, j, k - 1)], !a);
		if (a !== v[I(i, j, k + 1)] < 0) quad(idx[I(i - 1, j - 1, k)], idx[I(i, j - 1, k)], idx[I(i, j, k)], idx[I(i - 1, j, k)], !a);
	}
	const g = new THREE.BufferGeometry(), nor = new Float32Array(pos.length), col = couleur ? new Float32Array(pos.length) : null, e = pas * 0.6;
	for (let q = 0; q < pos.length; q += 3) {
		const [x, y, z] = [pos[q], pos[q + 1], pos[q + 2]];
		const gx = f(x + e, y, z) - f(x - e, y, z), gy = f(x, y + e, z) - f(x, y - e, z), gz = f(x, y, z + e) - f(x, y, z - e), l = Math.hypot(gx, gy, gz) || 1;
		nor[q] = gx / l; nor[q + 1] = gy / l; nor[q + 2] = gz / l;
		if (col) {const c = couleur!(x, y, z); col[q] = c.r; col[q + 1] = c.g; col[q + 2] = c.b;}
	}
	g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
	if (col) g.setAttribute("color", new THREE.BufferAttribute(col, 3));
	g.setIndex(tri); g.computeBoundingSphere();
	return g;
};
const ARETES = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]] as const;

// ---------------------------------------------------------------- main à doigts (option)
/** `plis` = repli de pouce, index, majeur, annulaire, auriculaire (0 tendu … 1 fermé) ; `ecart` = éventail des doigts en degrés. */
export type PoseMain = {plis: [number, number, number, number, number]; ecart?: number; /** pouce opposé vers la paume, 0…1 */ oppose?: number};
const cacheMain = new Map<string, THREE.BufferGeometry>();
/** Main de la même famille que le corps cubique : paume en bloc de la largeur du bras (0,98), doigts courts et carrés à arêtes arrondies.
 *  Paume vers +z, doigts vers +y, pouce vers −x ; le bas (y = −0,3) se cache dans la manchette. */
export const geoMain = (p: PoseMain) => {
	const cle = JSON.stringify(p); let g = cacheMain.get(cle); if (g) return g;
	const rd = THREE.MathUtils.degToRad, ec = rd(p.ecart ?? 3), X = [-0.366, -0.122, 0.122, 0.366], Lg = [0.4, 0.46, 0.43, 0.34];
	/** bloc de longueur l au départ de (bx, by, bz), tourné de az (dans la paume) puis de pli (vers +z) */
	const bloc = (x: number, y: number, z: number, b: P3, az: number, pli: number, l: number, hx: number, hz: number) => {
		const dx = x - b[0], dy = y - b[1], dz = z - b[2], u = dx * Math.cos(az) - dy * Math.sin(az), v = dx * Math.sin(az) + dy * Math.cos(az), w = v * Math.cos(pli) + dz * Math.sin(pli), t = -v * Math.sin(pli) + dz * Math.cos(pli);
		return boite(u, w - l / 2, t, hx, l / 2 + 0.05, hz, 0.075);
	};
	const op = p.oppose ?? 0;
	const f: Sdf = (x, y, z) => {
		let d = boite(x, y - 0.12, z, 0.49, 0.44, 0.3, 0.13), doigts = 9;
		for (let i = 0; i < 4; i++) {
			const k = p.plis[i + 1], az = (i - 1.5) * ec, a1 = rd(80) * k, l = Lg[i] * 0.55, b: P3 = [X[i], 0.52, 0.02], n: P3 = [b[0] + Math.sin(az) * Math.cos(a1) * l, b[1] + Math.cos(az) * Math.cos(a1) * l, b[2] + Math.sin(a1) * l];
			doigts = Math.min(doigts, smin(bloc(x, y, z, b, az, a1, l, 0.113, 0.15), bloc(x, y, z, n, az, a1 + rd(90) * k, l * 0.8, 0.11, 0.145), 0.04));
		}
		d = smin(d, doigts, 0.03);
		const at = -0.85 + op * 0.5 + p.plis[0] * 0.3; return smin(d, bloc(x, y, z, [-0.4, -0.02, 0.08 + op * 0.16], at, op * 0.7 + p.plis[0] * 0.6, 0.46, 0.13, 0.15), 0.05);
	};
	g = mailler(f, [-1.1, -0.42, -0.42], [0.75, 1.25, 1.0], 0.02); cacheMain.set(cle, g); return g;
};

// ---------------------------------------------------------------- cheveux en mèches d'une pièce
export type Meche = {a: P3; b: P3; c: P3; r: number; /** racine fine (lisière du front, raie) : rayon en a, le plein est en b */ ra?: number; /** mèche libre lisse : courbe de Bézier a-b-c effilée aux deux bouts, sans stries */ lisse?: boolean};
/** Retire les fragments isolés (pointes plus fines que la grille) : ne garde que les morceaux de plus de 400 sommets. */
const sansMiettes = (g: THREE.BufferGeometry) => {
	const I = g.getIndex(); if (!I) return;
	const n = g.getAttribute("position").count, p = Int32Array.from({length: n}, (_, i) => i), T = new Int32Array(n), A = I.array, R: number[] = [];
	const rac = (i: number) => {while (p[i] !== i) {p[i] = p[p[i]]; i = p[i];} return i;};
	for (let i = 0; i < A.length; i += 3) {const r = rac(A[i]); p[rac(A[i + 1])] = r; p[rac(A[i + 2])] = r;}
	for (let i = 0; i < n; i++) T[rac(i)]++;
	for (let i = 0; i < A.length; i += 3) if (T[rac(A[i])] > 400) R.push(A[i], A[i + 1], A[i + 2]);
	g.setIndex(R);
};
const cacheMeches = new Map<string, THREE.BufferGeometry>();
/** Coiffure sculptée : calotte qui épouse la tête (demi-côté 0,6, coins ronds) + mèches effilées fondues entre elles. `front(x)` = hauteur
 *  de la lisière sur le front ; `cote` / `nuque` = bas des cheveux sur les côtés et derrière. */
export const geoCheveux = (cle: string, meches: () => Meche[], o: {front: (x: number) => number; cote: number; nuque: number; ep?: number; bas: string; haut: string; pas?: number; k?: number; /** bas de la grille (cheveux longs) */ ymin?: number; strie?: number; /** nombre de sillons par mèche : stries qui suivent chaque tronçon (mèches longues et courbes) */ brins?: number; /** sillons du peigne creusés dans la calotte (+ = creux) ; `bord` = arrondi de la lisière */ peigne?: Sdf; bord?: number; /** creuse la calotte sans l'assombrir (nuque relevée) */ galbe?: Sdf; /** amincit la calotte jusqu'à la peau à l'approche de la lisière : les cheveux naissent du crâne (valeur ≈ ep) */ racine?: number}) => {
	let g = cacheMeches.get(cle);
	if (g) return g;
	const M = meches(), ep = o.ep ?? 0.07, cb = new THREE.Color(o.bas), ch = new THREE.Color(o.haut), K = o.k ?? 0.05;
	const f: Sdf = (x, y, z) => {
		let d = boite(x, y - 0.03, z + 0.01, 0.6 + ep, 0.6 + ep, 0.6 + ep, 0.32);
		const lim = o.racine && z < -0.1 ? o.cote + (o.nuque - o.cote) * Math.min(1, (-0.1 - z) / 0.32) : z > 0.2 ? o.front(x) : z > -0.25 ? o.cote + (o.front(x) - o.cote) * Math.max(0, (z + 0.02) / 0.22) : o.nuque;
		if (o.peigne) d += o.peigne(x, y, z);
		if (o.galbe) d += o.galbe(x, y, z);
		if (o.racine) {const q = Math.max(0, 1 - Math.max(0, y - lim) / 0.26); d += o.racine * q * q;}
		d = smax(d, lim - y, o.bord ?? 0.05);
		for (const m of M) {
			const dx = x - m.b[0], dy = y - m.b[1], dz = z - m.b[2], R = 0.75;
			if (dx * dx + dy * dy + dz * dz > R * R) continue;
			if (m.lisse) {
				// point le plus proche sur la courbe (échantillons puis affinage) : rayon continu, donc aucun anneau
				const D = (t: number) => {const u = 1 - t, A = u * u, B = 2 * u * t, C = t * t; return Math.hypot(x - A * m.a[0] - B * m.b[0] - C * m.c[0], y - A * m.a[1] - B * m.b[1] - C * m.c[1], z - A * m.a[2] - B * m.b[2] - C * m.c[2]);};
				let t = 0, best = 9; for (let i = 0; i <= 8; i++) {const e = D(i / 8); if (e < best) {best = e; t = i / 8;}}
				if (best > m.r + 0.2) continue;
				for (let h = 1 / 16; h > 0.002; h /= 2) for (const n of [Math.max(0, t - h), Math.min(1, t + h)]) {const e = D(n); if (e < best) {best = e; t = n;}}
				const ra = m.ra ?? m.r * 0.5, w = Math.min(1, t / 0.45), sw = w * w * (3 - 2 * w), v = Math.max(0, (t - 0.35) / 0.65), u = 1 - t;
				const T = [0, 1, 2].map((j) => u * (m.b[j] - m.a[j]) + t * (m.c[j] - m.b[j])), l = Math.hypot(T[0], T[1], T[2]) || 1, W = [x, y, z].map((c, j) => c - u * u * m.a[j] - 2 * u * t * m.b[j] - t * t * m.c[j]);
				const e1 = [-T[1] / l, T[0] / l, 0], n1 = Math.hypot(e1[0], e1[1]) || 1, ex = e1[0] / n1, ey = e1[1] / n1, h1 = W[0] * ex + W[1] * ey, h2 = W[0] * (-T[2] / l * ey) + W[1] * (T[2] / l * ex) + W[2] * ((T[0] * ey - T[1] * ex) / l);
				const rr = Math.max(0.004, (ra * (1 - sw) + m.r * sw) * (1 - Math.pow(v, 1.7)));
				const brin = m.r > 0.08 ? 0.0055 * Math.min(1, (m.r - 0.075) / 0.04) * Math.cos(Math.atan2(h1, h2) * 9 + m.a[0] * 7) * (rr / m.r) : 0;
				const q = best - rr + brin;
				d = smin(d, q, K); continue;
			}
			const rb = m.ra === undefined ? m.r * 0.8 : m.r, q = smin(cone(x, y, z, m.a, m.b, m.ra ?? m.r, rb), cone(x, y, z, m.b, m.c, rb, 0.01), 0.04);
			// stries le long de la mèche : angle autour de son axe
			const ux = m.c[0] - m.a[0], uy = m.c[1] - m.a[1], uz = m.c[2] - m.a[2], px = uy * dz - uz * dy, py = uz * dx - ux * dz, pz = ux * dy - uy * dx, a = Math.atan2(px * 0.6 + py * 0.8, pz + px * 0.3);
			let st = (o.strie ?? 0.0045) * Math.cos(a * 7);
			if (o.brins) {
				const [ax, bx] = cone(x, y, z, m.a, m.b, m.ra ?? m.r, rb) < cone(x, y, z, m.b, m.c, rb, 0.01) ? [m.a, m.b] : [m.b, m.c], X = bx[0] - ax[0], Y = bx[1] - ax[1], Z = bx[2] - ax[2], l = Math.hypot(X, Y, Z) || 1, ref: P3 = [0.35, 0.2, 0.91];
				let e: P3 = [Y / l * ref[2] - Z / l * ref[1], Z / l * ref[0] - X / l * ref[2], X / l * ref[1] - Y / l * ref[0]]; const n = Math.hypot(...e) || 1; e = [e[0] / n, e[1] / n, e[2] / n];
				const h: P3 = [Y / l * e[2] - Z / l * e[1], Z / l * e[0] - X / l * e[2], X / l * e[1] - Y / l * e[0]], w: P3 = [x - ax[0], y - ax[1], z - ax[2]];
				st = (o.strie ?? 0.0045) * Math.max(0, Math.min(1, (m.r - 0.07) * 18)) * Math.cos(Math.atan2(w[0] * e[0] + w[1] * e[1] + w[2] * e[2], w[0] * h[0] + w[1] * h[1] + w[2] * h[2]) * o.brins);
			}
			d = smin(d, q + st, K);
		}
		return d;
	};
	g = mailler(f, [-1.25, o.ymin ?? -0.95, -1.25], [1.25, 1.5, 1.25], o.pas ?? 0.026, (x, y, z) => {
		const h = Math.max(0, Math.min(1, (boite(x, y, z, 0.62, 0.62, 0.62, 0.3)) / 0.32)), st = 0.93 + 0.07 * Math.sin((x * 3 + z * 2 + y * 0.6) * 24);
		return cb.clone().lerp(ch, h * 0.8 + 0.1).multiplyScalar(st * (o.peigne ? 1 - 9 * o.peigne(x, y, z) : 1));
	});
	if (M.some((m) => m.lisse)) sansMiettes(g);
	cacheMeches.set(cle, g); return g;
};
