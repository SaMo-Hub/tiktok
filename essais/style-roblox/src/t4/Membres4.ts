// Membres pliables du style t4 (15/12/2026) : coude et genou.
// Référence (The Black Orb, out/t4/ref/membres/) : rig Roblox « R15 » en blocs, chaque membre coupé un peu au-dessus du
// milieu ; au pli, les deux blocs se rejoignent en L (coin intérieur net, extérieur à peine arrondi), sans peau élastique.
// Ici : UN seul bloc arrondi (même géométrie et mêmes UV que le bras d'un seul tenant), recoupé en tranches autour du pli
// puis replié en onglet : coin intérieur net, coin extérieur arrondi de rayon R_EXT, aucune fente, texture continue.
// À pli nul, on rend la géométrie d'origine (rendu identique).
import * as THREE from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {passeCourante, recente} from "./Passe4";

/** Rayon du coin extérieur du pli (unités du membre, profondeur 1). */
export const R_EXT = 0.3;
/** Demi-largeur de la zone qui se replie de part et d'autre du pli : bras 0,46 (le bracelet commence à 0,475 sous le pli),
 *  jambe 0,3 (le revers de botte en relief commence à 0,33). Les pièces en relief doivent rester hors zone. */
export const ZONE_BRAS = 0.46, ZONE_JAMBE = 0.3;
const ZONE = ZONE_BRAS;
/** Position du pli dans le repère de la géométrie (hauteur 2, centre 0) : 0,05 = 47,5 % depuis le haut. */
export const Y_PLI = 0.05;
/** Poignet (16/12/2026) : pli de la main, sous le bracelet en relief (qui finit à -0,575 dans ce repère) ; la peau commence
 *  à -0,55. Zone courte et coin extérieur plus serré : la main est le bout du bras, le pli reste léger (≤ 45°). */
export const Y_POIGNET = -0.7, ZONE_POIGNET = 0.1, R_POIGNET = 0.16;
/** Cheville : pli du pied, sous le revers de botte (-0,41). */
export const Y_CHEVILLE = -0.72, ZONE_CHEVILLE = 0.1;
const QF = -0.5 + R_EXT; // lignes plus extérieures que QF : arrondies (repère « q » : + = côté vers lequel on plie)

// ---------------------------------------------------------------- découpe en tranches (exacte : attributs interpolés linéairement)
type Sommet = number[]; // x y z nx ny nz u v
const couper = (tris: Sommet[][], axe: number, c: number) => {
	const out: Sommet[][] = [];
	const mix = (a: Sommet, b: Sommet, t: number) => a.map((v, i) => v + (b[i] - v) * t);
	for (const tri of tris) {
		const d = tri.map((v) => v[axe] - c), s = d.map((x) => x >= 0);
		if (s[0] === s[1] && s[1] === s[2]) {out.push(tri); continue;}
		// sommet isolé en premier, ordre cyclique conservé (même sens des faces)
		const k = s[0] !== s[1] && s[0] !== s[2] ? 0 : s[1] !== s[0] && s[1] !== s[2] ? 1 : 2;
		const a = tri[k], b = tri[(k + 1) % 3], cc = tri[(k + 2) % 3], da = d[k], db = d[(k + 1) % 3], dc = d[(k + 2) % 3];
		const ab = mix(a, b, da / (da - db)), ac = mix(a, cc, da / (da - dc));
		out.push([a, ab, ac], [ab, b, cc], [ab, cc, ac]);
	}
	return out;
};

/** (22/12/2026, fuite mémoire) Sommets identiques (position, normale, UV exactement égales) fusionnés + index : la découpe
 *  laisse ~6 copies de chaque sommet (151 536 sommets pour 25 666 distincts dans un bras). Mêmes triangles dans le même ordre,
 *  donc même image ; chaque pli calcule 6 fois moins de sommets et un membre plié pèse ~1,2 Mo au lieu de ~5,5 Mo (+ sa coque).
 *  `userData.parCoin` : la géométrie vient d'un maillage sans index ; ceux qui pondèrent par sommet (normales de la coque du
 *  contour, `finBras`) parcourent l'index pour garder exactement le même résultat qu'avant. */
const indexer = (pos: number[], nor: number[], uv: number[]) => {
	const n = pos.length / 3, vu = new Map<string, number>(), idx = new Uint32Array(n), P: number[] = [], N: number[] = [], U: number[] = [];
	for (let i = 0; i < n; i++) {
		const k = `${pos[i * 3]},${pos[i * 3 + 1]},${pos[i * 3 + 2]},${nor[i * 3]},${nor[i * 3 + 1]},${nor[i * 3 + 2]},${uv[i * 2]},${uv[i * 2 + 1]}`;
		let j = vu.get(k);
		if (j === undefined) {j = P.length / 3; vu.set(k, j); P.push(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); N.push(nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]); U.push(uv[i * 2], uv[i * 2 + 1]);}
		idx[i] = j;
	}
	return {pos: new Float32Array(P), nor: new Float32Array(N), uv: new Float32Array(U), idx};
};
const avecIndex = (g: THREE.BufferGeometry, idx: Uint32Array) => {g.setIndex(new THREE.BufferAttribute(idx, 1)); g.userData.parCoin = true;};

/** Bloc de membre 1 × 2 × 1 (celui de Perso4) recoupé autour du pli : tranches en hauteur et quelques coupes en profondeur. */
const base = (() => {
	const g = new RoundedBoxGeometry(1, 2, 1, 3, 0.065);
	const P = g.getAttribute("position"), N = g.getAttribute("normal"), U = g.getAttribute("uv");
	const sortie: {pos: number[]; nor: number[]; uv: number[]; groupes: {start: number; count: number; materialIndex: number}[]} = {pos: [], nor: [], uv: [], groupes: []};
	for (const gr of g.groups) {
		let tris: Sommet[][] = [];
		for (let i = gr.start; i < gr.start + gr.count; i += 3) tris.push([0, 1, 2].map((j) => [P.getX(i + j), P.getY(i + j), P.getZ(i + j), N.getX(i + j), N.getY(i + j), N.getZ(i + j), U.getX(i + j), U.getY(i + j)]));
		for (let y = Y_PLI - ZONE - 0.04; y <= Y_PLI + ZONE + 0.05; y += 0.03) tris = couper(tris, 1, y);
		for (let y = Y_POIGNET - ZONE_POIGNET - 0.03; y <= Y_POIGNET + ZONE_POIGNET + 0.03; y += 0.025) tris = couper(tris, 1, y);
		for (const z of [-0.36, -0.24, -0.12, 0, 0.12, 0.24, 0.36]) tris = couper(tris, 2, z);
		const debut = sortie.pos.length / 3;
		for (const t of tris) for (const v of t) {sortie.pos.push(v[0], v[1], v[2]); sortie.nor.push(v[3], v[4], v[5]); sortie.uv.push(v[6], v[7]);}
		sortie.groupes.push({start: debut, count: sortie.pos.length / 3 - debut, materialIndex: gr.materialIndex ?? 0});
	}
	g.dispose();
	// les arrondis Float32 d'avant la fusion sont gardés (mêmes valeurs que l'ancien Float32Array)
	return {...indexer(Array.from(new Float32Array(sortie.pos)), Array.from(new Float32Array(sortie.nor)), Array.from(new Float32Array(sortie.uv))), groupes: sortie.groupes};
})();

// ---------------------------------------------------------------- pliage
/** Plie un point du membre droit. Repère (s, q) : s = distance sous le pli, q = profondeur côté pli (+ = intérieur).
 *  Charnière au centre du membre (comme les blocs R15 : avant-bras et tibia gardent leur longueur). Chaque ligne q se replie
 *  en onglet autour de son point de bissectrice ; les lignes extérieures (q < QF) tournent en arc autour de F, l'onglet de QF :
 *  coin extérieur arrondi de rayon R_EXT, coin intérieur net. Zone [-ZONE, ZONE] rééchelonnée, hors zone : rigide.
 *  Renvoie [s', q', angle local de la surface]. */
const plierPoint = (s: number, q: number, th: number, w: number, qf = -0.5 + R_EXT): [number, number, number] => {
	const ct = Math.cos(th), st = Math.sin(th), tg = Math.tan(th / 2);
	const bas = (t: number): [number, number, number] => [t * ct - q * st, t * st + q * ct, th];
	if (s <= -w) return [s, q, 0];
	if (s >= w) return bas(s);
	const QF = qf;
	if (q >= QF) {
		const tc = Math.min(q * tg, w - 0.015), L = 2 * (w - tc), sig = ((s + w) / (2 * w)) * L;
		return sig <= w - tc ? [sig - w, q, 0] : bas(tc + sig - (w - tc));
	}
	const tF = Math.min(QF * tg, w - 0.015), rho = QF - q, L = 2 * (w - tF) + rho * th, sig = ((s + w) / (2 * w)) * L;
	if (sig <= w - tF) return [sig - w, q, 0];
	if (sig <= w - tF + rho * th) {
		const f = (sig - (w - tF)) / rho; // F = point d'onglet de la ligne QF : (-tF, QF)
		return [-tF - (q - QF) * Math.sin(f), QF + (q - QF) * Math.cos(f), f];
	}
	return bas(tF + sig - (w - tF) - rho * th);
};

// ---------------------------------------------------------------- pli général (taille, poignet, cheville ; 16/12/2026)
/** Pli d'un bloc autour du plan horizontal y = `y` (repère de la géométrie). `haut` : la partie mobile est au-dessus (taille),
 *  sinon en dessous (poignet, cheville). `d` = direction horizontale (unitaire) vers laquelle la partie mobile bascule,
 *  `th` = angle (rad), `tw` = torsion (rad, autour de y, répartie dans la zone ; seulement pour `haut`), `w` = demi-zone,
 *  `demi` = demi-largeurs du bloc en x et z (pour placer le coin extérieur arrondi de rayon `rExt`). */
export type Pli = {y: number; haut: boolean; d: [number, number]; th: number; tw?: number; w: number; demi: [number, number]; rExt: number};
const lisse = (u: number) => {const v = Math.min(1, Math.max(0, u)); return v * v * (3 - 2 * v);};
/** Plie des sommets (positions et normales, en place). */
export const plierSommets = (pos: Float32Array, nor: Float32Array | null, P: Pli) => {
	const [dx, dz] = P.d, qf = -(Math.abs(dx) * P.demi[0] + Math.abs(dz) * P.demi[1]) + P.rExt, tw = P.tw ?? 0;
	const n = pos.length / 3;
	for (let i = 0; i < n; i++) {
		let x = pos[i * 3], z = pos[i * 3 + 2];
		const y = pos[i * 3 + 1], s = P.haut ? y - P.y : P.y - y;
		let ca = 1, sa = 0;
		if (tw) {const a = tw * lisse((s + P.w) / (2 * P.w)); ca = Math.cos(a); sa = Math.sin(a); const x2 = x * ca + z * sa; z = -x * sa + z * ca; x = x2;}
		const q = x * dx + z * dz, pp = -x * dz + z * dx;
		const [s2, q2, f] = P.th ? plierPoint(s, q, P.th, P.w, qf) : [s, q, 0];
		pos[i * 3] = q2 * dx - pp * dz; pos[i * 3 + 1] = P.haut ? P.y + s2 : P.y - s2; pos[i * 3 + 2] = q2 * dz + pp * dx;
		if (nor) {
			let nx = nor[i * 3], nz = nor[i * 3 + 2];
			if (tw) {const x2 = nx * ca + nz * sa; nz = -nx * sa + nz * ca; nx = x2;}
			const ns = P.haut ? nor[i * 3 + 1] : -nor[i * 3 + 1], nq = nx * dx + nz * dz, np = -nx * dz + nz * dx, c = Math.cos(f), sn = Math.sin(f);
			const ns2 = ns * c - nq * sn, nq2 = ns * sn + nq * c;
			nor[i * 3] = nq2 * dx - np * dz; nor[i * 3 + 1] = P.haut ? ns2 : -ns2; nor[i * 3 + 2] = nq2 * dz + np * dx;
		}
	}
};
/** Transformation rigide de la partie mobile (au-delà de la zone) : à appliquer aux pièces qui la suivent. Repère de la géométrie. */
export const matricePli = (P: Pli, dy = 0): THREE.Matrix4 => {
	const [dx, dz] = P.d, D = new THREE.Vector3(dx, 0, dz), Y = new THREE.Vector3(0, P.haut ? 1 : -1, 0);
	const axe = new THREE.Vector3().crossVectors(Y, D);
	const m = new THREE.Matrix4().makeTranslation(0, P.y + dy, 0);
	if (P.th && axe.lengthSq() > 1e-9) m.multiply(new THREE.Matrix4().makeRotationAxis(axe.normalize(), P.th));
	if (P.tw) m.multiply(new THREE.Matrix4().makeRotationY(P.tw));
	return m.multiply(new THREE.Matrix4().makeTranslation(0, -(P.y + dy), 0));
};
/** Pli à deux composantes (degrés) : `a` vers d (+z par défaut), `b` vers e (+x par défaut) → direction et angle. */
export const pliDe = (a: number, b: number, base: Omit<Pli, "d" | "th">, ez: [number, number] = [0, 1], ex: [number, number] = [1, 0]): Pli => {
	const vx = a * ez[0] + b * ex[0], vz = a * ez[1] + b * ex[1], l = Math.hypot(vx, vz);
	return {...base, d: l > 1e-6 ? [vx / l, vz / l] : [0, 1], th: THREE.MathUtils.degToRad(l)};
};
/** Poignet / cheville d'un membre : [flexion (+ = même sens que le coude du bras, vers l'avant), latéral (+ = vers +x)]. */
export const pliBout = (flex: number, lat: number, jambe = false): Pli | null => (flex || lat) ? pliDe(flex, lat, jambe
	? {y: Y_CHEVILLE, haut: false, w: ZONE_CHEVILLE, demi: [0.5, 0.5], rExt: R_POIGNET}
	: {y: Y_POIGNET, haut: false, w: ZONE_POIGNET, demi: [0.5, 0.5], rExt: R_POIGNET}) : null;

// Cache des plis (22/12/2026) : vrai LRU (une lecture remet l'entrée au bout) et jamais de libération d'une géométrie lue pendant
// la passe en cours ou la précédente (voir Passe4.ts). Avant : file simple (premier entré, premier libéré, même s'il venait d'être
// lu) → une géométrie encore affichée était libérée, rechargée par three.js puis jamais plus libérée (Roi Démon, photo de classe :
// ~70 membres perdus en 100 images). Au-delà de MAX, seules les entrées anciennes partent ; une passe qui en lit plus les garde.
const cache = new Map<string, {g: THREE.BufferGeometry; p: number}>(), MAX = 160;
const r1 = (x: number) => Number(x.toFixed(1));
const lire = (cle: string) => {
	const e = cache.get(cle);
	if (!e) return undefined;
	cache.delete(cle); e.p = passeCourante(); cache.set(cle, e);
	return e.g;
};
const garder = (cle: string, g: THREE.BufferGeometry) => {
	cache.set(cle, {g, p: passeCourante()});
	for (const [k, e] of cache) {
		if (cache.size <= MAX || recente(e.p)) break;
		e.g.dispose(); cache.delete(k);
	}
	return g;
};
/** Géométrie du membre plié de `deg` degrés au coude/genou (vers +z si `signe` = 1, vers -z sinon), avec en option le pli du
 *  bout (`bout` = [flexion, latéral] en degrés : poignet du bras, cheville de la jambe si `zone` = ZONE_JAMBE).
 *  Mise en cache (arrondie au dixième de degré). */
export const membrePlie = (deg: number, signe: 1 | -1, zone = ZONE_BRAS, bout?: [number, number]): THREE.BufferGeometry => {
	if (deg < 0) {deg = -deg; signe = -signe as 1 | -1;}
	const bf = r1(bout?.[0] ?? 0), bl = r1(bout?.[1] ?? 0);
	const cle = `${signe}:${zone}:${deg.toFixed(1)}:${bf}:${bl}`;
	let g = lire(cle);
	if (g) return g;
	const th = THREE.MathUtils.degToRad(r1(deg));
	const n = base.pos.length / 3, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3);
	const src = new Float32Array(base.pos), srcN = new Float32Array(base.nor);
	const pb = pliBout(bf, bl, zone === ZONE_JAMBE);
	if (pb) plierSommets(src, srcN, pb);
	for (let i = 0; i < n; i++) {
		const x = src[i * 3], y = src[i * 3 + 1], z = src[i * 3 + 2];
		const [s, q, f] = plierPoint(Y_PLI - y, signe * z, th, zone);
		// partie basse à peine plus large (1 %) : quand le pli dépasse ~110°, l'avant-bras chevauche le bras ; ses flancs passent
		// devant ceux du bras au lieu de clignoter avec eux (faces coplanaires)
		pos[i * 3] = x * (1 + 0.01 * (th > 0 ? f / th : 0)); pos[i * 3 + 1] = Y_PLI - s; pos[i * 3 + 2] = signe * q;
		const ns = -srcN[i * 3 + 1], nq = signe * srcN[i * 3 + 2], c = Math.cos(f), sn = Math.sin(f);
		nor[i * 3] = srcN[i * 3]; nor[i * 3 + 1] = -(ns * c - nq * sn); nor[i * 3 + 2] = signe * (ns * sn + nq * c);
	}
	g = new THREE.BufferGeometry();
	g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
	g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
	g.setAttribute("uv", new THREE.BufferAttribute(base.uv, 2));
	avecIndex(g, base.idx);
	for (const gr of base.groupes) g.addGroup(gr.start, gr.count, gr.materialIndex);
	g.computeBoundingSphere();
	return garder(cle, g);
};

// ---------------------------------------------------------------- taille (16/12/2026)
/** Taille : pli du torse entre le haut (poitrine, épaules) et le bas (ventre, bassin), comme les deux blocs UpperTorso /
 *  LowerTorso d'un avatar R15 (la référence plie et tord juste au-dessus de la ceinture, coin net). Repère du buste : hanches
 *  à y = 0, torse de 0 à 2. La ceinture en relief (0,21-0,41) et les sacoches restent sous la zone. */
export const Y_TAILLE = 0.62, ZONE_TAILLE = 0.18, R_TAILLE = 0.24;
/** Pli de la taille (repère du buste) depuis [avant, côté, torsion] en degrés : avant + = penché en avant, côté + = vers sa
 *  droite (-x, même sens que `roulis`), torsion + = épaule droite vers l'avant (même sens que `buste[1]`). */
export const pliTaille = (t: [number, number, number] | undefined, dy = 0): Pli | null => {
	if (!t || (!t[0] && !t[1] && !t[2])) return null;
	const p = pliDe(r1(t[0]), r1(t[1]), {y: Y_TAILLE + dy, haut: true, w: ZONE_TAILLE, demi: [1, 0.5], rExt: R_TAILLE}, [0, 1], [-1, 0]);
	return {...p, tw: THREE.MathUtils.degToRad(r1(t[2]))};
};
const baseTorse = (() => {
	const g = new RoundedBoxGeometry(2, 2, 1, 3, 0.065);
	const P = g.getAttribute("position"), N = g.getAttribute("normal"), U = g.getAttribute("uv");
	const sortie: {pos: number[]; nor: number[]; uv: number[]; groupes: {start: number; count: number; materialIndex: number}[]} = {pos: [], nor: [], uv: [], groupes: []};
	const yl = Y_TAILLE - 1; // repère de la géométrie (centre du torse)
	for (const gr of g.groups) {
		let tris: Sommet[][] = [];
		for (let i = gr.start; i < gr.start + gr.count; i += 3) tris.push([0, 1, 2].map((j) => [P.getX(i + j), P.getY(i + j), P.getZ(i + j), N.getX(i + j), N.getY(i + j), N.getZ(i + j), U.getX(i + j), U.getY(i + j)]));
		for (let y = yl - ZONE_TAILLE - 0.03; y <= yl + ZONE_TAILLE + 0.04; y += 0.025) tris = couper(tris, 1, y);
		for (const z of [-0.36, -0.24, -0.12, 0, 0.12, 0.24, 0.36]) tris = couper(tris, 2, z);
		for (const x of [-0.86, -0.7, -0.5, -0.25, 0, 0.25, 0.5, 0.7, 0.86]) tris = couper(tris, 0, x);
		const debut = sortie.pos.length / 3;
		for (const t of tris) for (const v of t) {sortie.pos.push(v[0], v[1], v[2]); sortie.nor.push(v[3], v[4], v[5]); sortie.uv.push(v[6], v[7]);}
		sortie.groupes.push({start: debut, count: sortie.pos.length / 3 - debut, materialIndex: gr.materialIndex ?? 0});
	}
	g.dispose();
	// les arrondis Float32 d'avant la fusion sont gardés (mêmes valeurs que l'ancien Float32Array)
	return {...indexer(Array.from(new Float32Array(sortie.pos)), Array.from(new Float32Array(sortie.nor)), Array.from(new Float32Array(sortie.uv))), groupes: sortie.groupes};
})();
/** Torse (géométrie centrée, comme `RoundedBoxGeometry(2, 2, 1)`) plié à la taille. */
export const torsePlie = (t: [number, number, number]): THREE.BufferGeometry => {
	const cle = `torse:${t.map(r1).join(":")}`;
	let g = lire(cle);
	if (g) return g;
	const pos = new Float32Array(baseTorse.pos), nor = new Float32Array(baseTorse.nor);
	plierSommets(pos, nor, pliTaille(t, -1)!);
	g = new THREE.BufferGeometry();
	g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
	g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
	g.setAttribute("uv", new THREE.BufferAttribute(baseTorse.uv, 2));
	avecIndex(g, baseTorse.idx);
	for (const gr of baseTorse.groupes) g.addGroup(gr.start, gr.count, gr.materialIndex);
	g.computeBoundingSphere();
	return garder(cle, g);
};
/** Pièce du buste qui traverse la taille (cape, pan) : même pli que le torse, appliqué à sa géométrie (repère du buste).
 *  `nom` sert de clé de cache. Les pièces entièrement au-dessus de la zone suivent simplement `matricePli(pliTaille(t))`. */
export const piecePliee = (nom: string, src: THREE.BufferGeometry, t: [number, number, number]): THREE.BufferGeometry => {
	const cle = `${nom}:${t.map(r1).join(":")}`;
	let g = lire(cle);
	if (g) return g;
	g = src.clone();
	const P = g.getAttribute("position") as THREE.BufferAttribute, N = g.getAttribute("normal") as THREE.BufferAttribute | undefined;
	const pos = new Float32Array(P.array as ArrayLike<number>), nor = N ? new Float32Array(N.array as ArrayLike<number>) : null;
	plierSommets(pos, nor, pliTaille(t)!);
	g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
	if (nor) g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
	g.computeBoundingSphere();
	return garder(cle, g);
};

/** Charnière de la partie basse (avant-bras, tibia) dans le repère de la géométrie : tout ce qui est attaché sous le pli
 *  (bracelet, botte, objet tenu) tourne de `rotX` autour de l'axe x passant par `centre`. */
export const charniere = (deg: number, signe: 1 | -1) => {
	if (deg < 0) {deg = -deg; signe = -signe as 1 | -1;}
	return {centre: [0, Y_PLI, 0] as [number, number, number], rotX: -signe * THREE.MathUtils.degToRad(Number(deg.toFixed(1)))};
};
