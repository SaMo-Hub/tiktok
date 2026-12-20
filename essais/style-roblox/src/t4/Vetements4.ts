// Pièces de tenue modélisées en 3D (15/12/2026) : elles épousent le cou et les épaules au lieu d'être des blocs posés.
// Repère : groupe du buste (bas du torse à y = 0, haut des épaules à y = 2, devant vers +z, torse 2 × 2 × 1),
// tête cylindrique de rayon 0,6 dont le bas est à y = 2.
import * as THREE from "three";
import {mergeGeometries} from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const rad = THREE.MathUtils.degToRad;
const bruit = (x: number, y: number, z: number) => {
	const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
	return s - Math.floor(s);
};

/** Prépare une pièce pour la fusion : normales lisses calculées AVANT de séparer les faces, attributs réduits à position + normale. */
const nu = (g: THREE.BufferGeometry) => {
	if (g.index) g.computeVertexNormals();
	const n = g.index ? g.toNonIndexed() : g;
	for (const k of Object.keys(n.attributes)) if (k !== "position" && k !== "normal") n.deleteAttribute(k);
	return n;
};

/** Ruban épais (section rectangulaire) le long d'une courbe, posé à plat contre une surface de normale `face`. */
const ruban = (pts: THREE.Vector3[], larg: number, ep: number, face: THREE.Vector3, n = 24, fin = 1) => {
	const c = new THREE.CatmullRomCurve3(pts);
	const pos: number[] = [], idx: number[] = [];
	for (let i = 0; i <= n; i++) {
		const t = i / n, p = c.getPoint(t), tan = c.getTangent(t).normalize();
		const cote = new THREE.Vector3().crossVectors(tan, face).normalize(), nrm = new THREE.Vector3().crossVectors(cote, tan).normalize();
		const w = larg * (1 - (1 - fin) * t) / 2, e = ep / 2;
		for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
			const q = p.clone().addScaledVector(cote, a * w).addScaledVector(nrm, b * e);
			pos.push(q.x, q.y, q.z);
		}
	}
	for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) {
		const a = i * 4 + j, b = i * 4 + ((j + 1) % 4), d = (i + 1) * 4 + j, f = (i + 1) * 4 + ((j + 1) % 4);
		idx.push(a, b, d, b, f, d);
	}
	idx.push(0, 1, 2, 0, 2, 3, n * 4, n * 4 + 2, n * 4 + 1, n * 4, n * 4 + 3, n * 4 + 2);
	const g = new THREE.BufferGeometry();
	g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
	return g;
};

/** Écharpe : deux tours épais qui serrent le bas du cou (posés sur les épaules), un nœud, un pan qui tombe sur la poitrine
 * en suivant le torse, avec des franges. Renvoie {laine, franges}. */
export const echarpeGeo = () => {
	const tours: THREE.BufferGeometry[] = [];
	for (const [y, rx, rz, r, inc, ph] of [[1.98, 0.74, 0.64, 0.12, 0.03, 0], [2.07, 0.7, 0.62, 0.1, -0.03, 1.7]] as number[][]) {
		const pts = Array.from({length: 16}, (_, i) => {
			const a = (i / 16) * Math.PI * 2;
			return V(Math.sin(a) * rx, y + Math.sin(a + ph) * inc + Math.cos(a) * 0.03, Math.cos(a) * rz);
		});
		const t = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 64, r, 12, true);
		// laine un peu irrégulière : le tube gonfle et se creuse doucement
		const p = t.getAttribute("position");
		for (let i = 0; i < p.count; i++) {
			const x = p.getX(i), yy = p.getY(i), z = p.getZ(i), k = 1 + (bruit(x * 0.6, yy * 0.6, z * 0.6) - 0.5) * 0.05;
			p.setXYZ(i, x * k, yy, z * k);
		}
		t.computeVertexNormals(); tours.push(t);
	}
	// nœud sur le devant, côté droit de l'écran (gauche du perso)
	const noeud = new THREE.SphereGeometry(0.16, 14, 10); noeud.scale(1.15, 0.9, 0.7); noeud.translate(0.36, 1.98, 0.64);
	// pan qui tombe en suivant le torse (z ≈ 0,56), légèrement de biais, avec un pli
	const pan = ruban([V(0.36, 2.0, 0.66), V(0.42, 1.78, 0.6), V(0.5, 1.45, 0.575), V(0.53, 1.12, 0.57), V(0.56, 0.92, 0.575)], 0.36, 0.07, V(0, 0, 1), 20, 0.92);
	const pan2 = ruban([V(0.3, 1.98, 0.68), V(0.24, 1.8, 0.63), V(0.2, 1.58, 0.6)], 0.3, 0.06, V(0, 0, 1), 12, 0.9);
	const franges: THREE.BufferGeometry[] = [];
	for (let i = 0; i < 5; i++) {
		const x = 0.43 + i * 0.065;
		franges.push(ruban([V(x, 0.92, 0.58), V(x + 0.01, 0.84, 0.585), V(x + 0.015, 0.76, 0.59)], 0.035, 0.03, V(0, 0, 1), 4));
	}
	const laine = mergeGeometries([...tours, noeud, pan, pan2].map(nu), false)!;
	return {laine, franges: mergeGeometries(franges.map(nu), false)!};
};

/** Col montant d'uniforme : bande courbe qui entoure la nuque et les côtés du cou (ouverte devant), évasée vers le haut,
 * avec une épaisseur (face extérieure + doublure intérieure). Renvoie {exterieur, doublure}. */
export const colGeo = () => {
	// col montant du rival : haut, bien visible de face de chaque côté de la tête, ouvert en V devant, évasé vers le haut,
	// avec des pointes qui s'écartent ; doublure rouge visible à l'intérieur
	const ouvert = rad(30), long = Math.PI * 2 - 2 * ouvert;
	const ext = new THREE.CylinderGeometry(0.84, 0.7, 0.44, 48, 4, true, ouvert, long);
	const dbl = new THREE.CylinderGeometry(0.81, 0.67, 0.42, 48, 4, true, ouvert, long);
	for (const g of [ext, dbl]) {
		const p = g.getAttribute("position");
		for (let i = 0; i < p.count; i++) {
			const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
			const haut = (y + 0.22) / 0.44, a = Math.atan2(x, z); // a = 0 devant
			const bout = Math.max(0, 1 - (Math.abs(a) - ouvert) / rad(40)); // 1 au bord de l'ouverture
			// les pointes avant montent un peu et s'écartent vers l'extérieur
			p.setXYZ(i, x * (1 + haut * bout * 0.1), y + haut * bout * 0.1, z);
		}
		g.translate(0, 2.16, -0.04); g.computeVertexNormals();
	}
	// liseré : tube fin le long du bord supérieur du col, seulement sur les côtés visibles (derrière, il percerait les cheveux)
	const cote = (sgn: 1 | -1) => {
		const pts: THREE.Vector3[] = [];
		for (let k = 0; k <= 16; k++) {
			const a0 = ouvert + (rad(80) * k) / 16, a = sgn > 0 ? a0 : Math.PI * 2 - a0, bout = Math.max(0, 1 - (a0 - ouvert) / rad(40));
			pts.push(V(Math.sin(a) * 0.84 * (1 + bout * 0.1), 2.16 + 0.22 + bout * 0.1, Math.cos(a) * 0.84 - 0.04));
		}
		return nu(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, 0.035, 6, false));
	};
	const lisere = mergeGeometries([cote(1), cote(-1)], false)!;
	return {exterieur: ext, doublure: dbl, lisere};
};

/** Col montant de l'uniforme d'académie, relevé sur la référence : deux ailes qui flanquent la tête (jamais devant la joue),
 * évasées vers le haut, au bord avant en diagonale (ouverture de 26° en bas, 72° en haut : en haut les ailes sont sur les côtés de la tête, sinon elles couvrent la joue de trois quarts) et aux pointes relevées ; liseré d'or le long
 * du bord avant et du haut des ailes, doublure d'or visible à l'intérieur. Surface paramétrée (s autour, h en hauteur). */
export const colAcademieGeo = () => {
	const NS = 44, NH = 8;
	const ouv = (h: number) => rad(26 + 46 * h);
	const hTop = (s: number) => {const e = Math.min(s, 1 - s), pointe = Math.max(0, 1 - e / 0.2); return 0.3 + 0.22 * pointe;};
	const pt = (s: number, h: number, ep: number) => {
		const a = ouv(h) + s * (Math.PI * 2 - 2 * ouv(h)), rx = 0.78 + 0.16 * h - ep, rz = 0.64 - 0.04 * h - ep;
		return V(Math.sin(a) * rx, 1.96 + h * hTop(s), Math.cos(a) * rz - 0.04);
	};
	const nappe = (ep: number) => {
		const pos: number[] = [], idx: number[] = [];
		for (let j = 0; j <= NH; j++) for (let i = 0; i <= NS; i++) {const q = pt(i / NS, j / NH, ep); pos.push(q.x, q.y, q.z);}
		for (let j = 0; j < NH; j++) for (let i = 0; i < NS; i++) {const a = j * (NS + 1) + i, b = a + 1, c = a + NS + 1, d = c + 1; idx.push(a, b, c, b, d, c);}
		const g = new THREE.BufferGeometry();
		g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
		return g;
	};
	// liseré d'un seul tenant sur tout le contour visible : bord avant gauche (bas -> haut), haut de toute la collerette
	// (pointes, côtés et nuque), puis bord avant droit (haut -> bas)
	const contour = () => {
		const pts: THREE.Vector3[] = [];
		for (let j = 0; j <= NH; j++) pts.push(pt(0, j / NH, 0));
		for (let k = 1; k < 60; k++) pts.push(pt(k / 60, 1, 0));
		for (let j = NH; j >= 0; j--) pts.push(pt(1, j / NH, 0));
		return nu(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.034, 6, false));
	};
	return {exterieur: nappe(0), doublure: nappe(0.035), lisere: contour()};
};

/** Étole de fourrure : un boudin de fourrure qui passe derrière la nuque, sur les épaules, et retombe en deux pans sur la
 * poitrine. Surface ébouriffée (bosses irrégulières). Renvoie aussi la position des extrémités (pour les attaches). */
export const etoleGeo = () => {
	// fourrure du rival : boudin épais en grosses touffes, posé sur les épaules et qui descend en arc sur la poitrine jusqu'au
	// centre ; passe derrière la nuque. Les attaches dorées sont en haut de la fourrure, près du col.
	const pts = [V(-0.14, 1.44, 0.64), V(-0.5, 1.56, 0.66), V(-0.86, 1.8, 0.5), V(-1.0, 2.04, 0.05), V(-0.72, 2.12, -0.42), V(0, 2.14, -0.6),
		V(0.72, 2.12, -0.42), V(1.0, 2.04, 0.05), V(0.86, 1.8, 0.5), V(0.5, 1.56, 0.66), V(0.14, 1.44, 0.64)];
	const c = new THREE.CatmullRomCurve3(pts);
	const N = 120, R = 14;
	const g = new THREE.TubeGeometry(c, N, 0.2, R, false);
	const p = g.getAttribute("position");
	const n = new THREE.Vector3();
	for (let i = 0; i < p.count; i++) {
		const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
		const t = Math.floor(i / (R + 1)) / N, ax = c.getPoint(Math.min(1, t));
		n.set(x - ax.x, y - ax.y, z - ax.z);
		const fin = Math.min(1, Math.min(t, 1 - t) / 0.06);
		// grosses touffes régulières (comme la référence) + petit désordre
		const touffe = 0.82 + 0.22 * Math.abs(Math.sin(t * Math.PI * 22)) + 0.12 * bruit(Math.round(x * 8), Math.round(y * 8), Math.round(z * 8));
		n.multiplyScalar((0.5 + 0.5 * fin) * touffe);
		p.setXYZ(i, ax.x + n.x, ax.y + n.y, ax.z + n.z);
	}
	g.computeVertexNormals();
	return {fourrure: g, bouts: [pts[0], pts[pts.length - 1]], attaches: [V(-0.42, 1.78, 0.66), V(0.42, 1.78, 0.66)]};
};

/** Épaulière de cuir : trois plaques bombées qui se chevauchent sur l'épaule (cote : +1 = épaule gauche du perso, côté +x).
 * Le bras R6 est centré en x = ±1,5, son dessus à y = 2. */
export const epauliereGeo = (cote: 1 | -1) => {
	// épaulière de cuir : coque arrondie (bords très adoucis) posée sur le haut du bras, une lame en dessous qui s'écarte,
	// une sangle qui passe sous l'aisselle ; rivets
	const gs: THREE.BufferGeometry[] = [];
	const coque = new RoundedBoxGeometry(1.12, 0.42, 1.1, 5, 0.19); coque.translate(cote * 1.5, 1.86, 0); gs.push(coque);
	const lame = new RoundedBoxGeometry(1.16, 0.2, 1.12, 4, 0.08); lame.rotateZ(-cote * rad(9)); lame.translate(cote * 1.54, 1.6, 0); gs.push(lame);
	const sangle = new RoundedBoxGeometry(1.04, 0.09, 1.04, 2, 0.03); sangle.translate(cote * 1.5, 1.36, 0); gs.push(sangle);
	for (const z of [-0.4, 0.4]) {const r = new THREE.SphereGeometry(0.045, 10, 8); r.translate(cote * 1.5, 1.93, z * 1.03); gs.push(r);}
	return mergeGeometries(gs.map(nu), false)!;
};

/** Épaulière en lames étagées (17/12/2026, garde royale de « La deuxième vie ») : trois lames d'or minces qui épousent le coin de
 * l'épaule (dessus du bras puis face extérieure) et se chevauchent en descendant, chacune un peu plus courte ; un manchon ajusté,
 * pas un boudin. Même repère que `epauliereGeo` (bras centré en x = cote × 1,5, dessus à y ≈ 2). */
export const epauliereLamesGeo = (cote: 1 | -1) => {
	// v4 (17/12/2026, esprit R6 / Black Orb, comme le manchon de Milo) : COIFFE rectangulaire à bords chanfreinés qui épouse le haut
	// du bloc du bras (dessus + haut des 4 faces, 0,08 plus grande que le bras ; face intérieure au ras du bras pour ne pas entrer
	// dans le torse), bord inférieur en relief ; puis 2 LAMES étagées sur la face extérieure, en U (plaque extérieure + retours sur
	// les faces avant et arrière), plaquées et parallèles au bras (inclinées, elles faisaient des ailettes en T). Renvoie l'or et le liseré
	// (`lis`, couleur à part). Repère : bras centré en x = cote × 1,5 (x vers l'extérieur depuis son axe), dessus à y = 2.
	// (v1 boîtes empilées = « plateaux » en T ; v2 profil extrudé = contour fil de fer ; v3 dômes = coquilles détachées : rejetées.)
	const or: THREE.BufferGeometry[] = [], lis: THREE.BufferGeometry[] = [];
	const bloc = (dest: THREE.BufferGeometry[], x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, r = 0.03, rot = 0, pivot?: [number, number]) => {
		const g = new RoundedBoxGeometry(x1 - x0, y1 - y0, z1 - z0, 1, Math.min(r, (x1 - x0) / 2.1, (y1 - y0) / 2.1, (z1 - z0) / 2.1));
		g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
		if (rot && pivot) {g.translate(-pivot[0], -pivot[1], 0); g.rotateZ(-rot); g.translate(pivot[0], pivot[1], 0);}
		const n = nu(g);
		if (cote < 0) {
			// miroir en x et ordre des sommets retourné (faces à l'endroit)
			const p = n.getAttribute("position");
			for (let v = 0; v < p.count; v++) p.setX(v, -p.getX(v));
			for (let v = 0; v < p.count; v += 3) {const x = p.getX(v + 1), y = p.getY(v + 1), z = p.getZ(v + 1); p.setXYZ(v + 1, p.getX(v + 2), p.getY(v + 2), p.getZ(v + 2)); p.setXYZ(v + 2, x, y, z);}
			n.computeVertexNormals();
		}
		n.translate(cote * 1.5, 0, 0);
		dest.push(n);
	};
	// coiffe (pleine : aucun vide avec le bras), bord inférieur en relief, liseré au-dessus du bord
	bloc(or, -0.495, 0.58, 1.5, 2.08, -0.58, 0.58, 0.06);
	bloc(or, -0.495, 0.605, 1.47, 1.55, -0.605, 0.605, 0.025);
	bloc(lis, -0.495, 0.59, 1.56, 1.6, -0.59, 0.59, 0.012);
	// lames étagées : plaque extérieure + retours avant/arrière, inclinées vers le bas autour de leur bord haut ; liseré au bas
	const lame = (y0: number, y1: number, ext: number, prof: number, rot: number) => {
		const pv: [number, number] = [ext, y1];
		bloc(or, ext - 0.06, ext, y0, y1, -prof, prof, 0.02, rot, pv);
		for (const sz of [-1, 1]) bloc(or, 0.12, ext, y0, y1, sz > 0 ? prof - 0.06 : -prof, sz > 0 ? prof : -prof + 0.06, 0.02, rot, pv);
		bloc(lis, ext - 0.005, ext + 0.012, y0 + 0.02, y0 + 0.055, -prof + 0.02, prof - 0.02, 0.008, rot, pv);
		for (const sz of [-1, 1]) bloc(lis, 0.14, ext, y0 + 0.02, y0 + 0.055, sz > 0 ? prof - 0.005 : -prof - 0.012, sz > 0 ? prof + 0.012 : -prof + 0.005, 0.008, rot, pv);
	};
	// plaquées contre la face extérieure (parallèles au bras, débord ≤ 0,1) : l'étagement se lit par le décalage et le bord d'or
	lame(1.27, 1.5, 0.575, 0.6, 0);
	lame(1.05, 1.29, 0.6, 0.62, 0);
	// rivets sur le dessus de la coiffe
	for (const z of [-0.4, 0, 0.4]) {const r = new THREE.SphereGeometry(0.03, 8, 6); r.translate(cote * (1.5 + 0.3), 2.085, z); or.push(nu(r));}
	return {or: mergeGeometries(or, false)!, lis: mergeGeometries(lis, false)!};
};

/** Capuche baissée : grand pli de tissu qui repose sur la nuque et le haut du dos, sous la tête. */
export const capucheGeo = () => {
	const c = new THREE.SphereGeometry(1, 32, 16, rad(100), rad(160), rad(35), rad(110));
	c.scale(0.86, 0.46, 0.62); c.translate(0, 2.12, -0.38);
	const bord = new THREE.TorusGeometry(0.62, 0.07, 8, 32, Math.PI); bord.rotateX(rad(-70)); bord.scale(1.3, 1, 1); bord.translate(0, 2.22, -0.32);
	return {tissu: nu(c), bord: nu(bord)};
};

/** Sacoches de ceinture : deux petites poches de cuir à rabat sur les hanches. */
export const sacochesGeo = () => {
	const gs: THREE.BufferGeometry[] = [];
	for (const c of [-1, 1]) {
		const poche = new RoundedBoxGeometry(0.36, 0.36, 0.18, 3, 0.05); poche.translate(c * 0.72, 0.18, 0.56); gs.push(poche);
		const rabat = new RoundedBoxGeometry(0.38, 0.14, 0.2, 3, 0.04); rabat.translate(c * 0.72, 0.33, 0.57); gs.push(rabat);
	}
	return mergeGeometries(gs.map(nu), false)!;
};

/** Cape courte de combat : pan de tissu attaché aux épaules, qui tombe dans le dos jusqu'aux genoux, avec des plis et un
 * bas ondulé. Grille de surface (rendue des deux côtés : extérieur + doublure). */
export const capeGeo = () => {
	const nx = 28, ny = 22, pos: number[] = [], idx: number[] = [];
	for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
		const u = i / nx * 2 - 1, t = j / ny; // u : gauche-droite, t : haut (0) → bas (1)
		const largeur = 1.08 + 0.34 * t;
		const x = u * largeur;
		const pli = Math.sin(u * 7.5 + 0.6) * 0.06 * t;
		let z = -0.6 - 0.1 * t - (1 - u * u) * 0.08 + pli;
		// en haut, les bords passent par-dessus les épaules vers l'avant
		const epaule = Math.max(0, 1 - t / 0.12) * Math.max(0, Math.abs(u) - 0.55) / 0.45;
		z += epaule * 0.75;
		const y = 2.08 - t * 2.15 + (t > 0.9 ? Math.sin(u * 11) * 0.06 * (t - 0.9) * 10 : 0) - epaule * 0.02;
		pos.push(x, y, z);
	}
	for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
		const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1;
		idx.push(a, c, b, b, c, d);
	}
	const g = new THREE.BufferGeometry();
	g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
	return g;
};

/** Cape d'uniforme de l'académie (Milo) : pan qui part sous le mantelet (y 1,5), suit la largeur du dos, tombe collé au dos
 * avec trois plis doux et un bas droit. Deux coques : `dessus` (étoffe) et `doublure` (un peu plus large et plus longue, plus
 * foncée, qui borde les côtés et le bas). */
export const capeAcademieGeo = () => {
	const nx = 24, ny = 14;
	const coque = (marge: number, ep: number) => {
		const pos: number[] = [], idx: number[] = [];
		for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
			const u = i / nx * 2 - 1, t = j / ny;
			const x = u * (0.94 + 0.1 * t + marge);
			const pli = Math.sin(u * 9.4 + 0.4) * 0.045 * t;
			const z = -0.605 - 0.15 * t - (1 - u * u) * 0.03 * t + pli + ep;
			const y = 1.5 - t * (2.0 + marge);
			pos.push(x, y, z);
		}
		for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
			const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1;
			idx.push(a, c, b, b, c, d);
		}
		const g = new THREE.BufferGeometry();
		g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
		return g;
	};
	return {dessus: coque(0, 0), doublure: coque(0.05, 0.03)};
};

/** Demi-mantelet d'uniforme (cote : +1 = côté +x), généré directement (aucun miroir) : coque mince qui épouse le haut du
 * torse (devant, dessus, derrière) de l'ouverture centrale (|x| = 0,2) jusqu'au bout de l'épaule (|x| = 1,03). Son bord inférieur
 * est une ligne brisée en V (relevée sur la référence : y = 1,56 au bout de l'épaule, 1,25 à |x| = 0,62, 1,41 à l'ouverture).
 * Le galon d'or n'est PAS une pièce : il est peint dans la texture (`texPelerine`), coordonnée v = distance le long du profil
 * depuis le bord inférieur avant, donc la bande suit exactement le V. */
const MX0 = 0.2, MX1 = 1.03, ZF = 0.58;
const KNOTS: [number, number][] = [[MX0, 1.41], [0.62, 1.25], [MX1, 1.56]];
const bordV = (x: number) => {
	for (let k = 0; k < KNOTS.length - 1; k++) {
		const [x0, y0] = KNOTS[k], [x1, y1] = KNOTS[k + 1];
		if (x <= x1) return y0 + ((x - x0) / (x1 - x0)) * (y1 - y0);
	}
	return KNOTS[KNOTS.length - 1][1];
};
const dessusM = (x: number) => 2.05 - Math.pow(Math.max(0, (x - 0.72) / 0.31), 2) * 0.1;
/** Longueur de profil couverte par la hauteur de la texture, et épaisseur de la bande d'or (en unités). */
export const PEL_LONG = 3.2, PEL_BANDE = 0.15;
export const pelerineGeo = (cote: 1 | -1) => {
	const pos: number[] = [], uvs: number[] = [], idx: number[] = [];
	const xs: number[] = [];
	for (let i = 0; i <= 12; i++) xs.push(MX0 + (0.62 - MX0) * i / 12);
	for (let i = 1; i <= 16; i++) xs.push(0.62 + (MX1 - 0.62) * i / 16);
	const N = xs.length - 1;
	const K = 6;
	for (const x of xs) {
		const yt = dessusM(x), yb = bordV(x);
		const prof: [number, number][] = [[ZF, yb], [ZF, yt - 0.09], [ZF - 0.09, yt], [-ZF + 0.09, yt], [-ZF, yt - 0.09], [-ZF, 1.5]];
		let sAcc = 0;
		prof.forEach(([z, y], j) => {
			if (j > 0) sAcc += Math.hypot(z - prof[j - 1][0], y - prof[j - 1][1]);
			pos.push(cote * x, y, z); uvs.push((x - MX0) / (MX1 - MX0), 1 - sAcc / PEL_LONG);
		});
	}
	for (let i = 0; i < N; i++) for (let j = 0; j < K - 1; j++) {
		const a = i * K + j, b = a + 1, c = a + K, d = c + 1;
		if (cote > 0) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c);
	}
	// bouchons : ouverture centrale et bout d'épaule (polygones pleins)
	for (const i of [0, N]) {
		const o = i * K;
		for (let j = 1; j < K - 1; j++) {
			const outer = (i === N) === (cote > 0);
			if (outer) idx.push(o, o + j, o + j + 1); else idx.push(o, o + j + 1, o + j);
		}
	}
	const piece = new THREE.BufferGeometry();
	piece.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); piece.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
	piece.setIndex(idx); piece.computeVertexNormals();
	return {piece: piece.toNonIndexed()};
};

/** Fermoir d'uniforme : deux grosses perles au col (comme les boules de Côme). Col de chemise et cravate sont peints dans la texture du torse. */
export const fermoirGeo = () => {
	const perles = [-1, 1].map((c) => {const s = new THREE.SphereGeometry(0.12, 16, 12); s.translate(c * 0.33, 1.76, 0.64); return nu(s);});
	// chaînette fine qui pend en arc entre les deux perles, devant la cravate
	const pts = Array.from({length: 13}, (_, k) => {const t = k / 12; return V(-0.3 + 0.6 * t, 1.76 - Math.sin(t * Math.PI) * 0.17, 0.7);});
	const chaine = nu(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.02, 6, false));
	return {perles: mergeGeometries(perles, false)!, chaine};
};

/** Aiguillettes : deux cordons d'or tressés qui pendent de l'épaule et rejoignent un bouton de poitrine. */
export const aiguilletteGeo = (cote: 1 | -1) => {
	const gs: THREE.BufferGeometry[] = [];
	for (const [chute, dz] of [[0.36, 0], [0.24, 0.03]] as [number, number][]) {
		const pts = [V(cote * 1.05, 1.42, 0.68 + dz), V(cote * 0.8, 1.2 - chute * 0.6, 0.7 + dz), V(cote * 0.5, 1.1 - chute * 0.4, 0.66 + dz), V(cote * 0.3, 1.24, 0.6 + dz)];
		gs.push(nu(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.04, 8, false)));
	}
	const ferret = new THREE.ConeGeometry(0.05, 0.16, 8); ferret.rotateX(Math.PI); ferret.translate(cote * 1.08, 1.32, 0.7); gs.push(nu(ferret));
	return mergeGeometries(gs, false)!;
};

/** Broche : pierre taillée (octaèdre) sertie d'un anneau, au col. */
export const brocheGeo = () => {
	const pierre = new THREE.OctahedronGeometry(0.11, 0); pierre.scale(0.8, 1.1, 0.5); pierre.translate(0, 1.95, 0.66);
	const anneau = new THREE.TorusGeometry(0.11, 0.025, 8, 24); anneau.translate(0, 1.95, 0.64);
	return {pierre: nu(pierre), anneau: nu(anneau)};
};

/** Jupe longue (16/12/2026, la mère) : tube qui part de la taille et descend jusqu'aux chevilles en s'évasant un peu, pour que
 *  les jambes qui marchent dessous ne la traversent pas (hanches jusqu'à ±20°). REPÈRE DU BASSIN (pas du buste) : sol à y = 0,
 *  pivots des hanches à y = 2, bas du torse à y = 2. Section en super-ellipse (coins arrondis du corps R6), plis doux qui se creusent
 *  vers l'ourlet. UV : u = tour (0,5 = devant), v = 0 à la taille → 1 à l'ourlet (`texJupe`). Matériau à double face. */
export const JUPE = {haut: 2.24, bas: 0.44};
export const jupeGeo = () => {
	const nx = 72, ny = 18, pos: number[] = [], uv: number[] = [], idx: number[] = [];
	const sp = (v: number, n: number) => Math.sign(v) * Math.pow(Math.abs(v), 2 / n);
	for (let j = 0; j <= ny; j++) {
		const t = j / ny, y = JUPE.haut + (JUPE.bas - JUPE.haut) * t;
		// taille ajustée sur le haut (t < 0,12), puis évasement régulier jusqu'à l'ourlet
		const e = Math.max(0, (t - 0.12) / 0.88), f = e * (2 - e) * 0.6 + e * 0.4;
		// section presque carrée en haut (les coins des jambes R6 sont à (±1 ; ±0,5)), plus ronde et plus profonde vers l'ourlet (jambes à ±20°)
		const a = 1.1 + 0.17 * f, b = 0.6 + 0.54 * f, n = 6 - 2 * f;
		for (let i = 0; i <= nx; i++) {
			const u = i / nx, phi = (u - 0.5) * Math.PI * 2;
			const pli = 1 + 0.022 * f * Math.sin(phi * 9 + 0.6);
			pos.push(sp(Math.sin(phi), n) * a * pli, y, sp(Math.cos(phi), n) * b * pli);
			uv.push(u, t);
		}
	}
	for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
		const A = j * (nx + 1) + i, B = A + 1, C = A + nx + 1, D = C + 1;
		idx.push(A, C, B, B, C, D);
	}
	const g = new THREE.BufferGeometry();
	g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
	g.setIndex(idx); g.computeVertexNormals();
	// couture du dos (u = 0 et u = 1 au même endroit) : normales moyennées
	const nr = g.getAttribute("normal") as THREE.BufferAttribute;
	for (let j = 0; j <= ny; j++) {
		const a = j * (nx + 1), b = a + nx, m = V(nr.getX(a) + nr.getX(b), nr.getY(a) + nr.getY(b), nr.getZ(a) + nr.getZ(b)).normalize();
		nr.setXYZ(a, m.x, m.y, m.z); nr.setXYZ(b, m.x, m.y, m.z);
	}
	return g;
};
