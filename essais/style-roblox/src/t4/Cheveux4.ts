// Cheveux du style t4 (15/12/2026) : mèches épaisses balayées le long d'une courbe, striées dans leur longueur
// (crêtes claires, creux sombres) pour accrocher la lumière en bandes, comme les chevelures de la référence.
// Repère : centre de la tête à l'origine, sommet à y = +0,6, visage vers +z, rayon de la tête 0,62.
import * as THREE from "three";
import {mergeGeometries} from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {alea, toile} from "./Tex4";

export type Coif = "meches" | "mechesHautes" | "pics" | "blond" | "anime" | "longue" | "chignon" | "carre" | "court" | "boucles" | "chauve" | CoifAnime | CoifLisse;
/** Coupes « anime » réglées par personnage (16/12/2026) : même construction que Côme (épi en arrière du sommet, rubans fins en arc,
 *  pointes qui partent chacune dans leur sens, volume sur les côtés), réglages dans `REGLAGES_ANIME`. */
export type CoifAnime = "animeNaia" | "animeBastien" | "animeZephine" | "animeElio" | "animeMere" | "animeDirectrice"
	// « La deuxième vie » (17/12/2026, ajout : les coupes ci-dessus ne changent pas)
	| "animeKael" | "animeLina" | "animeAurel" | "animeVaren" | "animeCristal"
	// « Le cadeau vide » (18/12/2026, ajout)
	| "animeSam"
	// « La minute grise » (ville-absurde, 19/12/2026, ajout)
	| "animeLune" | "animeMamie" | "animeJNGarcon" | "animeJNLila"
	// « Doomsday » (a49, Anime Cube, 20/12/2026, ajout)
	| "animeRiku" | "animeThor" | "animeHulk"
	// « La lame rouge » (Anime Cube, 20/12/2026, ajout)
	| "animeYuna" | "animeYunaEnfant" | "animeDarius" | "animeDirecteur"
	// « Le Système » (Anime Cube, 20/12/2026, ajout)
	| "animeNoa" | "animeBao" | "animeSeraphin"
	// duo Kenzo et Ambre (nouvelle chaîne, 20/12/2026, ajout)
	| "animeKenzo" | "animeAmbre"
	| "animeMNHugo" | "animeMNHugoTrempe" | "animeMNLila" | "animeMNMaman" | "animeMNLilaVelo" | "animeMNLilaAdo" | "animeMNLilaMariee" | "animeMNLilaVieille"
	// troupe « style Toro » (nouvelle chaîne, 20/12/2026, ajout)
	| "animeToro" | "animeMia" | "animeJade"
	// « Le Roi Démon » (a52, Anime Cube, 21/12/2026, ajout)
	| "animeHaru" | "animeAiko" | "animeMoqueur"
	// « Le Roi Démon » v2 (21/12/2026, inspirée de la vidéo d'origine)
	| "animeHaru2" | "animeAiko2" | "animeTenzo"
	// « La main vide » (a54, Anime Cube, 22/12/2026, ajout)
	| "animeEli" | "animeNao" | "animeGamine" | "animeVieilleMV"
	// « La fille qui arrête la pluie » (v16, ville-absurde, 22/12/2026, ajout)
	| "animeFPMalo" | "animeFPSora" | "animeFPSoraVent" | "animeFPNao" | "animeFPMamie"
	// « Dix pas » (a55, Anime Cube, 22/12/2026, ajout)
	| "animeNinoDP" | "animeTimoDP" | "animeMereDP" | "animeNinoDP2" | "animeNinoDP3"
	// « Mon ange gardien, c'est la Mort » (v24, ville-absurde, 24/12/2026, ajout)
	| "animeEtoileMere" | "animeNoeAN" | "animeReineAN" | "animeMamanAN" | "animeAngeAN1" | "animeAngeAN2"
	// « Le sol de verre » (a63, Anime Cube, 24/12/2026, ajout)
	| "animeHerosSV" | "animeAmiSV" | "animeMaireSV" | "animeDameSV" | "animeFilleSV";
const rad = THREE.MathUtils.degToRad;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const dir = (az: number, r: number, y: number) => V(Math.sin(rad(az)) * r, y, Math.cos(rad(az)) * r);
const CENTRE = V(0, 0.05, 0);

/** Une mèche = un RUBAN plat à facettes (comme la référence) : section à arête centrale, 6 tronçons, ombrage plat,
 * pointe coupée en biais (ou effilée si `pointe`). Les stries viennent de la texture `stries()` (u en travers, v en long). */
const meche = (pts: THREE.Vector3[], w0: number, w1: number, ep: number, _lobes: number, base: THREE.Color, k = 1, pointe = false, doux = false, plat = false) => {
	const courbe = new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.5);
	const N = plat ? 10 : 6, M = 5, L = 1.28;
	const pos: number[] = [], col: number[] = [], uv: number[] = [], idx: number[] = [];
	const c = new THREE.Color();
	const U = [0.04, 0.5, 0.96, 0.9, 0.1];
	for (let i = 0; i <= N; i++) {
		const t = i / N, p = courbe.getPoint(t), tan = courbe.getTangent(t).normalize();
		const up = p.clone().sub(CENTRE).normalize();
		const cote = new THREE.Vector3().crossVectors(tan, up).normalize();
		const nrm = new THREE.Vector3().crossVectors(cote, tan).normalize();
		// `plat` : ruban fin, plus large à la racine, effilé régulièrement jusqu'à une pointe aiguë (mèche de cheveux, pas boudin)
		const fin = plat ? Math.max(0.015, 1 - Math.pow(t, 1.05)) : pointe ? Math.max(0.08, 1 - Math.pow(t, 1.8)) : (i === N ? 0.82 : 1);
		const w = (w0 + (w1 - w0) * t) * L * (plat ? 1 : 0.5 + 0.5 * Math.min(1, t / 0.2)) * fin;
		const e = ep * 1.35 * (plat ? 0.35 + 0.65 * fin : pointe ? 0.4 + 0.6 * fin : 1);
		const biais = !pointe && i === N ? 0.09 : 0;
		const racine = 0.7 + 0.3 * Math.min(1, t / 0.4);
		const prof: [number, number, number][] = [[-0.5, 0.2, biais], [0.06, 1, biais * 0.3], [0.5, 0.25, -biais * 0.6], [0.44, -0.4, -biais * 0.6], [-0.44, -0.4, biais]];
		prof.forEach(([sx, sy, st], j) => {
			const q = p.clone().addScaledVector(cote, sx * w).addScaledVector(nrm, e * sy).addScaledVector(tan, st);
			pos.push(q.x, q.y, q.z);
			c.copy(base).multiplyScalar(2.0 * k * (doux ? 0.9 + 0.1 * racine : racine) * (j >= 3 ? (doux ? 0.8 : 0.35) : 1));
			col.push(c.r, c.g, c.b); uv.push(U[j], t);
		});
	}
	for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
		const a = i * M + j, b = i * M + ((j + 1) % M), d = (i + 1) * M + j, f = (i + 1) * M + ((j + 1) % M);
		idx.push(a, b, d, b, f, d);
	}
	const fin = courbe.getPoint(1), n0 = pos.length / 3;
	pos.push(fin.x, fin.y, fin.z); c.copy(base).multiplyScalar(0.75 * k); col.push(c.r, c.g, c.b); uv.push(0.5, 1);
	for (let j = 0; j < M; j++) idx.push(N * M + j, N * M + ((j + 1) % M), n0);
	let g = new THREE.BufferGeometry();
	g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
	g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
	g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
	g.setIndex(idx);
	if (doux) {g.computeVertexNormals(); return g.toNonIndexed();} // ombrage lisse : normales calculées avant de séparer les faces
	g = g.toNonIndexed(); g.computeVertexNormals();
	return g;
};
/** (21/12/2026) Bout d'une mèche peint d'une autre couleur (mèches rouges de la frange de Haru) : au-delà de `t0` le long de la mèche
 *  (uv.y), la couleur vire à `c` en gardant l'ombrage de la mèche (rapport à la teinte de base `b`). */
const peindreBout = (g: THREE.BufferGeometry, b: THREE.Color, [c, t0]: [string, number]) => {
	const col = g.getAttribute("color"), uv = g.getAttribute("uv"), C = new THREE.Color(c), sb = Math.max(1e-4, b.r + b.g + b.b);
	if (!col || !uv) return;
	for (let i = 0; i < col.count; i++) {
		const t = uv.getY(i), f = Math.min(1, Math.max(0, (t - t0) / 0.12));
		if (f <= 0) continue;
		const ombre = Math.min(1.25, Math.max(0.35, (col.getX(i) + col.getY(i) + col.getZ(i)) / sb / 2));
		col.setXYZ(i, col.getX(i) * (1 - f) + C.r * ombre * f, col.getY(i) * (1 - f) + C.g * ombre * f, col.getZ(i) * (1 - f) + C.b * ombre * f);
	}
	col.needsUpdate = true;
};
/** Texture de stries des cheveux : bandes claires et sombres dans la longueur, reflet en bande à mi-hauteur. */
export const stries = () => toile("stries-cheveux-5", 256, 256, (g) => {
	const r = alea(4242);
	g.fillStyle = "rgb(104,90,86)"; g.fillRect(0, 0, 256, 256);
	// peu de bandes, larges et douces (dégradé sur les bords), comme des mèches peintes
	for (let i = 0; i < 7; i++) {
		const x = r() * 256, w = 34 + r() * 60, clair = r() > 0.42, a = clair ? 0.5 + r() * 0.3 : 0.3 + r() * 0.25;
		const d = g.createLinearGradient(x, 0, x + w, 0), c = clair ? "255,236,196" : "52,30,30";
		d.addColorStop(0, `rgba(${c},0)`); d.addColorStop(0.5, `rgba(${c},${a})`); d.addColorStop(1, `rgba(${c},0)`);
		g.fillStyle = d; g.fillRect(x, 0, w, 256); g.fillRect(x - 256, 0, w, 256);
	}
	for (let i = 0; i < 4; i++) {g.fillStyle = `rgba(40,24,26,${0.18 + r() * 0.15})`; g.fillRect(r() * 256, 0, 2, 256);}
	const d = g.createLinearGradient(0, 0, 0, 256);
	d.addColorStop(0, "rgba(0,0,0,0.28)"); d.addColorStop(0.3, "rgba(255,240,200,0)"); d.addColorStop(0.52, "rgba(255,240,200,0.3)"); d.addColorStop(0.72, "rgba(255,240,200,0)"); d.addColorStop(1, "rgba(0,0,0,0.16)");
	g.fillStyle = d; g.fillRect(0, 0, 256, 256);
	for (const x of [0, 226]) {const e = g.createLinearGradient(x, 0, x + 30, 0); e.addColorStop(x ? 1 : 0, "rgba(0,0,0,0.5)"); e.addColorStop(x ? 0 : 1, "rgba(0,0,0,0)"); g.fillStyle = e; g.fillRect(x, 0, 30, 256);}
});
/** Variante douce des stries (cheveux clairs et lisses) : fond clair, bandes peu contrastées, reflet en bande. */
export const striesDouces = () => toile("stries-cheveux-douces-2", 256, 256, (g) => {
	const r = alea(777);
	g.fillStyle = "rgb(196,186,180)"; g.fillRect(0, 0, 256, 256);
	for (let i = 0; i < 6; i++) {
		const x = r() * 256, w = 40 + r() * 60, clair = r() > 0.4, a = clair ? 0.35 + r() * 0.2 : 0.12 + r() * 0.1;
		const d = g.createLinearGradient(x, 0, x + w, 0), c = clair ? "255,226,176" : "120,90,70";
		d.addColorStop(0, `rgba(${c},0)`); d.addColorStop(0.5, `rgba(${c},${a})`); d.addColorStop(1, `rgba(${c},0)`);
		g.fillStyle = d; g.fillRect(x, 0, w, 256); g.fillRect(x - 256, 0, w, 256);
	}
	const d = g.createLinearGradient(0, 0, 0, 256);
	d.addColorStop(0, "rgba(120,90,80,0.12)"); d.addColorStop(0.35, "rgba(255,250,235,0)"); d.addColorStop(0.5, "rgba(255,232,180,0.22)"); d.addColorStop(0.65, "rgba(255,250,235,0)");
	g.fillStyle = d; g.fillRect(0, 0, 256, 256);
});
/** Calotte sombre sous les mèches, pour qu'on ne voie jamais la peau entre deux mèches. */
/** (19/12/2026, ajouts sans effet par défaut) `k` = teinte de la calotte (× couleur) ; `dos` = [début, étendue] en degrés de la
 *  calotte arrière (défaut 160, 220 : elle sort de la tête en bande de chaque côté du visage, cachée d'habitude par les côtés). */
const calotte = (base: THREE.Color, bas = 1.25, arriere = 2.25, k = 0.42, dos: [number, number] = [160, 220]) => {
	const gs: THREE.BufferGeometry[] = [];
	const a = new THREE.SphereGeometry(0.665, 28, 14, 0, Math.PI * 2, 0, Math.min(bas, 0.95)); a.translate(0, 0.02, 0); gs.push(a);
	const b = new THREE.SphereGeometry(0.67, 20, 14, rad(dos[0]), rad(dos[1]), 0, arriere); gs.push(b);
	gs.forEach((g) => {
		const n = g.getAttribute("position").count, col = new Float32Array(n * 3), c = base.clone().multiplyScalar(k);
		for (let i = 0; i < n; i++) {col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;}
		g.setAttribute("color", new THREE.BufferAttribute(col, 3)); 
	});
	return gs.map((g) => g.toNonIndexed());
};
type Opt = {lift?: number; tw?: number; flick?: number; w?: number; rr?: number; ep?: number; k?: number; lobes?: number; pointe?: boolean; doux?: boolean; plat?: boolean};
/** Mèche drapée depuis l'épi : passe sur le dessus de la tête puis retombe à l'azimut `az` jusqu'à `yFin`. */
const drapee = (base: THREE.Color, az: number, yFin: number, o: Opt = {}) => {
	const lift = o.lift ?? 0, tw = o.tw ?? 0, rr = o.rr ?? 1, w = o.w ?? 0.27;
	const A = (t: number) => az + tw * t;
	const pts = [
		dir(az, 0.05, 0.665 + lift).add(V(0.02, 0, -0.08)),
		dir(A(0.3), 0.36 * rr, 0.725 + lift),
		dir(A(0.6), 0.665 * rr, 0.53 + lift * 0.6),
		dir(A(0.85), 0.735 * rr, 0.5 + (yFin - 0.5) * 0.6),
		dir(A(1), (0.725 + (o.flick ?? 0)) * rr, yFin),
	];
	return o.plat ? meche(pts, w, w * 0.75, o.ep ?? 0.03, 2, base, o.k ?? 1, true, o.doux ?? false, true)
		: meche(pts, w * 0.62, w, o.ep ?? 0.09, o.lobes ?? 3, base, o.k ?? 1, o.pointe ?? false, o.doux ?? false);
};
/** Mèche longue qui tombe droit sous la tête (cheveux longs). */
const tombante = (base: THREE.Color, az: number, yFin: number, o: Opt = {}) => {
	const w = o.w ?? 0.3, tw = o.tw ?? 0;
	const pts = [dir(az * 0.2, 0.06, 0.675), dir(az * 0.7, 0.4, 0.69), dir(az, 0.69, 0.4), dir(az + tw * 0.5, 0.74, -0.1), dir(az + tw, 0.72 + (o.flick ?? 0), yFin * 0.6), dir(az + tw, 0.66 + (o.flick ?? 0), yFin)];
	return meche(pts, w * 0.6, w, o.ep ?? 0.085, o.lobes ?? 3, base, o.k ?? 1);
};
const pic = (base: THREE.Color, az: number, r0: number, y0: number, r1: number, y1: number, w = 0.24, k = 1, dAz = 12, doux = false) =>
	meche([dir(az, r0, y0), dir(az + dAz * 0.5, (r0 + r1) / 2, (y0 + y1) / 2 + 0.06), dir(az + dAz, r1, y1)], w, w * 0.9, 0.085, 2, base, k, true, doux);

/** Mèche d'animé : part de l'ÉPI (en arrière du sommet, pas du milieu), suit la surface du crâne en arc jusqu'à sa cible
 * (azimut `az`, hauteur `y`), puis se prolonge en pointe aiguë qui part dans sa propre direction (`dx` de côté, `out` vers
 * l'extérieur). Ruban à arête centrale, large à la racine, effilé régulièrement. */
const EPI = V(0.06, 0.62, -0.34);
const animee = (base: THREE.Color, az: number, y: number, o: {w?: number; dx?: number; out?: number; long?: number; bombe?: number; k?: number; ep?: number; depuis?: THREE.Vector3} = {}) => {
	const R = 0.7, bombe = o.bombe ?? 0.06;
	const a = (o.depuis ?? EPI).clone().sub(CENTRE).normalize(), cible = dir(az, 1, y).sub(CENTRE).normalize();
	const pts: THREE.Vector3[] = [];
	const n = 6;
	for (let i = 0; i <= n; i++) {
		const t = i / n, v = new THREE.Vector3().copy(a).lerp(cible, t).normalize();
		// le gonflement pousse surtout sur les côtés et l'avant, peu vers le haut (sinon la coupe monte et le front paraît immense)
		const g = bombe * Math.sin(Math.PI * Math.min(1, t * 1.15));
		pts.push(v.clone().multiplyScalar(R).add(V(v.x * g, v.y * g * 0.35, v.z * g)).add(CENTRE));
	}
	// prolongement : la pointe continue la course de la mèche, déviée de côté et vers l'extérieur
	const fin = pts[n], avant = fin.clone().sub(pts[n - 1]).normalize();
	const cote = new THREE.Vector3().crossVectors(avant, fin.clone().sub(CENTRE).normalize()).normalize();
	const L = o.long ?? 0.22;
	const p1 = fin.clone().addScaledVector(avant, L * 0.55).addScaledVector(cote, (o.dx ?? 0) * 0.4).addScaledVector(fin.clone().sub(CENTRE).normalize(), (o.out ?? 0.02) * 0.5);
	const p2 = fin.clone().addScaledVector(avant, L).addScaledVector(cote, o.dx ?? 0).addScaledVector(fin.clone().sub(CENTRE).normalize(), o.out ?? 0.02);
	pts.push(p1, p2);
	const w = o.w ?? 0.3;
	return meche(pts.slice(1), w, w * 0.85, o.ep ?? 0.05, 2, base, o.k ?? 1, true, true, true);
};

/** Réglages d'une coupe anime : frange [az, y, long, dx], largeur des mèches de frange, longueur des côtés et de l'arrière,
 *  gonflement, mèches longues jusqu'aux épaules, queue de cheval, chignon, épi. */
type ReglageAnime = {frange: [number, number, number, number][]; fw?: number; cote?: number; coteY?: number; dos?: number; bombe?: number; dessus?: number;
	longs?: number; queue?: boolean; chignon?: boolean; epi?: number; meche?: [number, number, number][]; apex?: boolean;
	/** (17/12/2026) deux couettes basses nouées sur les côtés (enfant) ; queue basse nouée à la nuque ; longueur de la queue basse. */
	couettes?: boolean; queueBasse?: boolean; queueLong?: number;
	/** (22/12/2026, « Le minuteur ») deux couettes HAUTES nouées au-dessus des oreilles, qui retombent en s'écartant. */
	couettesHautes?: boolean; /** hauteur des nœuds des couettes hautes ; queue de cheval haute rejetée sur le côté (visible de face) */ couettesY?: number; queueTouffe?: boolean;
	/** (17/12/2026) teinte du demi-cylindre de nuque (× couleur ; défaut 0,48 : sur cheveux noirs ou argent il faisait un pavé sombre de dos). */
	nuqueK?: number;
	/** (19/12/2026) teinte de la calotte (× couleur, défaut 0,42) ; calotte arrière limitée au dos (pas de bande sur les joues) ;
	 *  hauteur du chignon (défaut 0,12) et sa taille. */
	calotteK?: number; dosEtroit?: boolean; chignonY?: number; chignonK?: number;
	/** (20/12/2026, « La lame rouge ») queue de cheval haute (`queue`) : longueur (× sur la descente) et recul dans le dos (× sur la
	 *  profondeur) ; absents = 1, rendu d'origine (Zéphine). */
	queueK?: number; queueZ?: number;
	/** (20/12/2026, duo Kenzo et Ambre ; absents = rendu d'origine) `fines` = couche de mèches fines et effilées en plus (× nombre :
	 *  volume façon Toromation) ; `rebelles` = nombre de mèches qui partent vers l'extérieur ; `chignonHaut` = [y, z, taille] d'un
	 *  chignon décoiffé posé sur le dessus de la tête (axe vertical, mèches qui s'en échappent) ; `encadrent` = mèches libres
	 *  [azimut, hauteur de fin, largeur] qui encadrent le visage, posées hors du crâne et devant l'épaule ; `nuque` = nombre de
	 *  petites mèches libres dans la nuque. */
	fines?: number; rebelles?: number; chignonHaut?: [number, number, number]; encadrent?: [number, number, number][]; nuque?: number;
	/** `dosBas` = hauteur où finissent des rubans larges posés sur l'arrière du crâne (couvrent la nuque jusqu'au torse) ; `pointes` =
	 *  nombre de petites pointes qui sortent du volume et cassent le contour (aspect ébouriffé). */
	dosBas?: number; pointes?: number; /** largeur des mèches `fines` (défaut 0,19) et des `pointes` (défaut 0,3) */ finesW?: number; pointesW?: number;
	/** (21/12/2026, Haru de a52) bout des mèches de frange d'une autre couleur : [couleur, début (0…1 le long de la mèche)] ; absent = rendu d'origine */
	frangeBout?: [string, number];
	/** (22/12/2026, « Dix pas » a55 ; absents = rendu d'origine) `raie` = demi-largeur (°) d'une raie au milieu : les mèches fixes du dessus
	 *  et de la couche intermédiaire qui tombent au milieu du front sont repoussées à ±raie et déviées vers l'extérieur (le milieu du front
	 *  reste dégagé, rideau d'anime) ; `herisse` = nombre de pics dressés au-dessus du front et sur le dessus (visibles de face), plus une
	 *  couronne de pics vers l'arrière ; `herisseH` = hauteur de leur pointe (défaut 1,02). */
	raie?: number; herisse?: number; herisseH?: number;
	/** (24/12/2026, a63) une seule grosse mèche en virgule au sommet, épaisse à la base, recourbée vers +x (1) ou −x (−1) ; absent = rien. */ virgule?: 1 | -1};
const REGLAGES_ANIME = {
	// Naïa : carré long plongeant, frange balayée de côté, mèches qui encadrent le visage jusqu'aux épaules
	animeNaia: {frange: [[-56, 0.12, 0.2, -0.08], [-40, 0.16, 0.2, -0.1], [-22, 0.22, 0.2, -0.1], [-6, 0.26, 0.2, -0.08], [10, 0.3, 0.18, -0.06], [28, 0.3, 0.16, 0.06], [46, 0.22, 0.18, 0.08], [60, 0.14, 0.2, 0.06]],
		fw: 0.36, cote: 0.12, coteY: -0.1, dos: -0.5, bombe: 0.9, longs: -0.82, epi: 0.6},
	// Bastien : courte et drue, frange courte relevée, dessus plus haut et ébouriffé, côtés ras
	animeBastien: {frange: [[-46, 0.34, 0.14, -0.08], [-24, 0.38, 0.13, 0.08], [-4, 0.4, 0.14, -0.08], [16, 0.38, 0.13, 0.08], [38, 0.36, 0.14, -0.06], [56, 0.32, 0.12, 0.06]],
		fw: 0.4, cote: -0.06, coteY: 0.12, dos: -0.34, bombe: 1.1, dessus: 1.25, epi: 1.25},
	// Zéphine : frange en pointes effilées, longue queue de cheval haute qui part de l'arrière du crâne
	animeZephine: {frange: [[-52, 0.2, 0.2, -0.08], [-34, 0.14, 0.24, 0.1], [-16, 0.2, 0.22, -0.12], [2, 0.12, 0.26, 0.08], [18, 0.2, 0.22, -0.1], [36, 0.15, 0.24, 0.1], [54, 0.22, 0.2, 0.06]],
		fw: 0.32, cote: 0.12, coteY: -0.22, dos: -0.4, bombe: 0.95, queue: true, epi: 0.8, apex: true},
	// Elio : coupe douce et ronde de plus jeune, frange longue qui tombe sur le front (sourcils dégagés), volume rond sur les côtés
	animeElio: {frange: [[-50, 0.18, 0.2, 0.06], [-32, 0.16, 0.22, -0.06], [-14, 0.16, 0.22, 0.08], [4, 0.14, 0.24, -0.06], [22, 0.16, 0.22, 0.08], [40, 0.18, 0.2, -0.06], [56, 0.2, 0.18, 0.06]],
		fw: 0.38, cote: 0.1, coteY: -0.04, dos: -0.46, bombe: 1.25, epi: 1},
	// la mère de Milo : cheveux tirés en chignon bas, côtés qui encadrent le visage
	animeMere: {frange: [[-40, 0.36, 0.14, -0.1], [-20, 0.42, 0.12, -0.08], [20, 0.42, 0.12, 0.08], [40, 0.36, 0.14, 0.1]],
		fw: 0.38, cote: 0.0, coteY: 0.1, dos: -0.3, bombe: 0.7, chignon: true, epi: 0},
	// la directrice : cheveux tirés en arrière (front dégagé, autorité), chignon haut
	animeDirectrice: {frange: [[-30, 0.48, 0.12, -0.06], [-8, 0.52, 0.1, 0.06], [12, 0.52, 0.1, -0.06], [32, 0.48, 0.12, 0.06]],
		fw: 0.42, cote: 0.02, coteY: 0.0, dos: -0.4, bombe: 0.6, chignon: true, epi: 0},
} as Record<CoifAnime, ReglageAnime>;
// ---- « La deuxième vie » (17/12/2026) : réglages ajoutés, rien ne change pour les coupes précédentes
Object.assign(REGLAGES_ANIME, {
	// Kael : héros, mèches en pointes franches et asymétriques (deux longues qui tombent de côté sur le front, sourcils dégagés),
	// volume sur les côtés, épi marqué ; noir bleuté (Milo est châtain roux en `meches`, Côme blond)
	animeKael: {frange: [[-58, 0.3, 0.18, -0.1], [-38, 0.34, 0.2, -0.14], [-16, 0.4, 0.17, 0.1], [6, 0.36, 0.2, -0.12], [26, 0.4, 0.17, 0.12], [46, 0.34, 0.18, 0.12], [62, 0.3, 0.18, 0.08]],
		fw: 0.36, cote: 0.12, coteY: -0.06, dos: -0.5, bombe: 1.2, dessus: 1.1, epi: 1.35, nuqueK: 0.9},
	// Lina : petite fille, frange droite et douce, deux couettes basses nouées
	animeLina: {frange: [[-50, 0.3, 0.14, 0.04], [-30, 0.3, 0.15, -0.04], [-10, 0.32, 0.15, 0.04], [10, 0.32, 0.15, -0.04], [30, 0.3, 0.15, 0.04], [50, 0.3, 0.14, -0.04]],
		fw: 0.38, cote: 0.08, coteY: -0.08, dos: -0.46, bombe: 1.1, couettes: true, epi: 0.7, nuqueK: 0.9},
	// Aurel : frange longue balayée vers sa gauche (mystérieux), côtés qui descendent sur les joues, queue basse à la nuque
	animeAurel: {frange: [[-60, 0.14, 0.24, -0.12], [-40, 0.2, 0.26, -0.14], [-20, 0.24, 0.24, -0.14], [0, 0.28, 0.22, -0.12], [20, 0.32, 0.2, -0.1], [40, 0.34, 0.18, -0.08], [58, 0.28, 0.18, 0.04]],
		fw: 0.4, cote: 0.2, coteY: -0.2, dos: -0.56, bombe: 0.9, queueBasse: true, queueLong: 1, epi: 0.6, nuqueK: 0.9},
	// Varen : arrogant, plaqués en arrière et dressés (front dégagé), pointes vers l'arrière, épi haut
	animeVaren: {frange: [[-44, 0.5, 0.16, -0.08], [-22, 0.56, 0.14, 0.08], [0, 0.58, 0.16, -0.06], [22, 0.56, 0.14, 0.08], [44, 0.5, 0.16, -0.06]],
		fw: 0.4, cote: 0.0, coteY: 0.12, dos: -0.36, bombe: 1.05, dessus: 1.3, epi: 1.2, nuqueK: 0.9},
	// (non utilisée depuis le 17/12 : le Gardien porte `longsLisses`, autre forme que les mèches d'Aurel) tirés en arrière, longs dans le dos
	animeCristal: {frange: [[-34, 0.5, 0.12, -0.06], [-12, 0.54, 0.1, 0.06], [12, 0.54, 0.1, -0.06], [34, 0.5, 0.12, 0.06]],
		fw: 0.42, cote: 0.04, coteY: 0.02, dos: -0.44, bombe: 0.6, longs: -1.25, epi: 0, nuqueK: 0.9},
} as Partial<Record<CoifAnime, ReglageAnime>>);
// ---- « Le minuteur » (22/12/2026) : réglages ajoutés, rien ne change pour les coupes précédentes
Object.assign(REGLAGES_ANIME, {
	// Hugo : châtain foncé en bataille, mèches qui partent chacune de leur côté, frange haute qui laisse voir les yeux
	animeMNHugo: {frange: [[-60, 0.3, 0.2, -0.14], [-42, 0.38, 0.18, 0.14], [-24, 0.36, 0.2, -0.14], [-6, 0.44, 0.15, 0.16], [12, 0.38, 0.19, -0.12], [30, 0.34, 0.17, 0.14], [48, 0.34, 0.2, -0.12], [63, 0.26, 0.16, 0.08]],
		fw: 0.36, cote: 0.12, coteY: -0.04, dos: -0.48, bombe: 1.2, dessus: 1.05, epi: 1.2, nuqueK: 0.9},
	// trempé : mèches collées, plates, qui descendent sur le front sans cacher les yeux
	animeMNHugoTrempe: {frange: [[-56, 0.22, 0.14, 0.02], [-40, 0.3, 0.12, -0.04], [-22, 0.27, 0.13, 0.03], [-6, 0.34, 0.1, -0.02], [12, 0.28, 0.12, 0.04], [30, 0.31, 0.12, -0.03], [46, 0.26, 0.13, 0.02], [60, 0.2, 0.14, -0.02]],
		fw: 0.3, cote: 0.02, coteY: -0.22, dos: -0.54, bombe: 0.35, dessus: 0.3, epi: 0, nuqueK: 0.9},
	// Lila : frange droite au-dessus des sourcils, deux couettes hautes
	animeMNLila: {frange: [[-56, 0.33, 0.14, 0.02], [-40, 0.34, 0.14, -0.02], [-24, 0.34, 0.14, 0.02], [-8, 0.35, 0.14, -0.02], [8, 0.35, 0.14, 0.02], [24, 0.34, 0.14, -0.02], [40, 0.34, 0.14, 0.02], [56, 0.33, 0.14, -0.02]],
		fw: 0.4, cote: 0.06, coteY: -0.04, dos: -0.4, bombe: 0.75, dessus: 0.45, apex: true, epi: 0, couettesHautes: true, nuqueK: 0.95},
	animeMNLilaVelo: {frange: [[-48, 0.26, 0.1, 0.02], [-24, 0.27, 0.1, -0.02], [0, 0.27, 0.1, 0.02], [24, 0.27, 0.1, -0.02], [48, 0.26, 0.1, 0.02]],
		fw: 0.36, cote: 0.0, coteY: -0.1, dos: -0.4, bombe: 0.2, dessus: 0.0, epi: 0, couettesHautes: true, couettesY: -0.02, nuqueK: 0.95},
	animeMNLilaAdo: {frange: [[-52, 0.36, 0.14, 0.1], [-32, 0.4, 0.14, 0.12], [-12, 0.44, 0.12, 0.12], [30, 0.42, 0.12, -0.14], [50, 0.36, 0.14, -0.1]],
		fw: 0.4, cote: 0.05, coteY: -0.04, dos: -0.4, bombe: 0.75, dessus: 0.45, apex: true, epi: 0, queueTouffe: true, nuqueK: 0.95},
	animeMNLilaMariee: {frange: [[-48, 0.4, 0.14, -0.16], [-28, 0.5, 0.12, -0.14], [22, 0.48, 0.12, 0.14], [44, 0.4, 0.14, 0.16]],
		fw: 0.42, cote: 0.0, coteY: 0.04, dos: -0.34, bombe: 0.75, dessus: 0.5, apex: true, chignon: true, chignonY: -0.2, chignonK: 1.3, epi: 0, nuqueK: 0.95,
		meche: [[-78, -0.55, 0.12], [80, -0.55, 0.12]]},
	animeMNLilaVieille: {frange: [[-46, 0.44, 0.12, -0.18], [-24, 0.52, 0.1, -0.18], [20, 0.52, 0.1, 0.18], [44, 0.44, 0.12, 0.18]],
		fw: 0.44, cote: 0.02, coteY: 0.02, dos: -0.34, bombe: 0.6, dessus: 0.4, apex: true, couettesHautes: true, couettesY: -0.3, epi: 0, nuqueK: 0.95, calotteK: 0.85, dosEtroit: true},
	// maman : chignon bas, frange souple séparée au milieu (front dégagé), mèches échappées
	animeMNMaman: {frange: [[-50, 0.46, 0.12, -0.22], [-30, 0.58, 0.08, -0.26], [26, 0.57, 0.08, 0.26], [48, 0.45, 0.12, 0.22]],
		fw: 0.36, cote: 0.0, coteY: 0.06, dos: -0.32, bombe: 0.7, dessus: 0.45, chignon: true, chignonY: -0.2, chignonK: 1.15, epi: 0, nuqueK: 0.95,
		meche: [[-76, -0.7, 0.14], [79, -0.6, 0.13], [-92, -0.55, 0.1], [94, -0.5, 0.1]]},
} as Partial<Record<CoifAnime, ReglageAnime>>);
// ---- « Le cadeau vide » (18/12/2026) : réglage ajouté, rien ne change pour les coupes précédentes
Object.assign(REGLAGES_ANIME, {
	// Sam : brun, en bataille (mèches de longueurs inégales qui partent dans tous les sens, deux qui retombent sur le front, sourcils
	// dégagés), épi très marqué, volume rond sur les côtés (Kael est noir bleuté en pointes franches, Milo châtain roux, Elio roux)
	animeSam: {frange: [[-60, 0.22, 0.2, 0.14], [-42, 0.3, 0.16, -0.16], [-24, 0.26, 0.22, 0.16], [-6, 0.34, 0.15, -0.18], [12, 0.28, 0.2, 0.14], [30, 0.36, 0.14, -0.16], [48, 0.26, 0.2, 0.18], [64, 0.24, 0.16, -0.1]],
		fw: 0.34, cote: 0.16, coteY: -0.02, dos: -0.48, bombe: 1.35, dessus: 1.2, epi: 1.5, nuqueK: 0.9},
} as Partial<Record<CoifAnime, ReglageAnime>>);
// ---- « La minute grise » (ville-absurde, 19/12/2026) : réglage ajouté, rien ne change pour les coupes précédentes
Object.assign(REGLAGES_ANIME, {
	// Lune (12 ans, côté nuit) : carré court qui s'arrête à la mâchoire, frange légère qui dégage les sourcils, pointes qui rentrent
	// vers le visage, épi discret ; noir bleuté (Nina : longs turquoise ; la petite fille de la boule : couettes châtain)
	animeLune: {frange: [[-56, 0.27, 0.15, 0.05], [-38, 0.34, 0.14, -0.05], [-20, 0.37, 0.14, 0.06], [-3, 0.39, 0.13, -0.05], [14, 0.37, 0.14, 0.06], [32, 0.34, 0.14, -0.05], [50, 0.29, 0.15, 0.05]],
		fw: 0.36, cote: 0.14, coteY: -0.14, dos: -0.5, bombe: 1.08, longs: -0.48, epi: 0, apex: true, nuqueK: 0.9, calotteK: 0.85},
	// la vieille dame de la tour : cheveux tirés en arrière en chignon bas (comme `animeMere`), dessus sage et plat, sans épi, nuque
	// de la teinte des cheveux (gris argent : à 0,48 la nuque faisait un pavé sombre à côté des joues)
	animeMamie: {frange: [[-44, 0.36, 0.13, -0.04], [-22, 0.42, 0.12, -0.03], [0, 0.44, 0.11, 0.02], [22, 0.42, 0.12, 0.03], [44, 0.36, 0.13, 0.04]],
		fw: 0.5, cote: 0.0, coteY: 0.06, dos: -0.3, bombe: 0.45, dessus: 0.35, apex: true, chignon: true, chignonY: -0.2, chignonK: 1.25, epi: 0, nuqueK: 0.95, calotteK: 0.85, dosEtroit: true},
} as Partial<Record<CoifAnime, ReglageAnime>>);
// ---- « Le jour et la nuit » (v18, 22/12/2026) : deux coupes ajoutées, rien ne change pour les coupes précédentes
Object.assign(REGLAGES_ANIME, {
	// garçon du jour (13 ans) : châtain en bataille, mèches de longueurs inégales, volume sur les côtés, frange courte qui dégage
	// les sourcils (pointes à y 0,36-0,44 : aucune mèche ne descend devant les yeux), épi léger
	animeJNGarcon: {frange: [[-58, 0.3, 0.16, 0.1], [-40, 0.38, 0.15, -0.12], [-22, 0.36, 0.17, 0.12], [-4, 0.44, 0.13, -0.1], [14, 0.37, 0.16, 0.1], [32, 0.43, 0.14, -0.12], [50, 0.34, 0.16, 0.1], [64, 0.3, 0.14, -0.06]],
		fw: 0.3, cote: 0.14, coteY: -0.04, dos: -0.46, bombe: 1.3, dessus: 1.15, epi: 1.1, nuqueK: 0.9, calotteK: 0.9},
	// Lila (12 ans) : carré court jusqu'au menton, vraie frange en rubans pointus qui s'arrête au-dessus des sourcils, mèches qui rentrent vers les joues
	animeJNLila: {frange: [[-54, 0.3, 0.16, 0.06], [-38, 0.36, 0.15, -0.06], [-22, 0.38, 0.15, 0.07], [-6, 0.4, 0.14, -0.06], [10, 0.38, 0.15, 0.07], [26, 0.37, 0.15, -0.06], [42, 0.35, 0.15, 0.06], [56, 0.3, 0.16, -0.04]],
		fw: 0.3, cote: 0.12, coteY: -0.16, dos: -0.5, bombe: 0.85, longs: -0.55, epi: 0, apex: true, nuqueK: 0.9, calotteK: 0.9},
} as Partial<Record<CoifAnime, ReglageAnime>>);
// ---- « Doomsday » (a49, Anime Cube, 20/12/2026) : réglage ajouté, rien ne change pour les coupes précédentes
Object.assign(REGLAGES_ANIME, {
	// Riku (14 ans, sans pouvoir) : courts et drus, frange en pointes relevées qui partent vers le haut et sur les côtés (sourcils
	// dégagés), dessus haut, épi marqué (Kael : pointes qui retombent ; Sam : en bataille et rond)
	animeRiku: {frange: [[-56, 0.34, 0.16, -0.12], [-36, 0.42, 0.15, 0.1], [-14, 0.46, 0.16, -0.1], [8, 0.48, 0.15, 0.1], [30, 0.44, 0.16, -0.1], [50, 0.38, 0.15, 0.12], [64, 0.3, 0.14, -0.08]],
		fw: 0.36, cote: 0.06, coteY: 0.02, dos: -0.42, bombe: 1.15, dessus: 1.35, epi: 1.45, nuqueK: 0.9},
	// Thor : longs jusqu'aux épaules, front dégagé (mèches balayées vers l'arrière et sur les côtés), volume contenu (pas de crinière)
	animeThor: {frange: [[-54, 0.4, 0.14, -0.1], [-32, 0.52, 0.12, -0.12], [-10, 0.56, 0.1, -0.08], [12, 0.56, 0.1, 0.08], [34, 0.52, 0.12, 0.12], [54, 0.4, 0.14, 0.1]],
		fw: 0.3, cote: -0.02, coteY: -0.14, dos: -0.5, bombe: 0.52, dessus: 0.7, longs: -0.9, epi: 0.2, nuqueK: 0.9, calotteK: 0.85},
	// Hulk : courts, noirs, en épis désordonnés (pointes qui partent dans tous les sens, dessus haut), côtés ras
	animeHulk: {frange: [[-58, 0.36, 0.13, 0.14], [-40, 0.44, 0.15, -0.16], [-22, 0.4, 0.12, 0.18], [-4, 0.48, 0.14, -0.14], [14, 0.42, 0.13, 0.16], [32, 0.47, 0.15, -0.18], [50, 0.4, 0.13, 0.14], [64, 0.34, 0.12, -0.1]],
		fw: 0.36, cote: -0.04, coteY: 0.12, dos: -0.32, bombe: 1.0, dessus: 1.35, epi: 1.6, nuqueK: 0.9},
} as Partial<Record<CoifAnime, ReglageAnime>>);
// ---- « La lame rouge » (Anime Cube, 20/12/2026) : réglages ajoutés, rien ne change pour les coupes précédentes
Object.assign(REGLAGES_ANIME, {
	// Yuna (15 ans) : frange en mèches anime effilées qui dégagent les sourcils, longue
	// queue de cheval haute qui tombe dans le dos (nouée du ruban rouge de sa mère : `RubanYuna` en extraTete) ; noir à reflets prune
	// (Zéphine : framboise, queue plus courte qui part en arrière)
	animeYuna: {frange: [[-58, 0.2, 0.2, -0.1], [-38, 0.26, 0.22, 0.12], [-18, 0.3, 0.2, -0.12], [2, 0.27, 0.22, 0.1], [22, 0.31, 0.2, -0.1], [42, 0.26, 0.21, 0.12], [60, 0.2, 0.2, -0.08]],
		fw: 0.32, cote: 0.08, coteY: -0.12, dos: -0.66, bombe: 0.95, queue: true, queueK: 1.45, queueZ: 0.55, epi: 0.5, apex: true, nuqueK: 0.9, calotteK: 0.85},
	// Yuna à 8 ans : cheveux aux épaules (pas de couettes : celles de Lina), frange plus droite et douce, mêmes noirs à reflets prune
	animeYunaEnfant: {frange: [[-54, 0.24, 0.16, 0.04], [-34, 0.27, 0.17, -0.05], [-14, 0.29, 0.17, 0.05], [6, 0.29, 0.17, -0.05], [26, 0.28, 0.17, 0.05], [46, 0.25, 0.16, -0.04]],
		fw: 0.36, cote: 0.12, coteY: -0.12, dos: -0.5, bombe: 1.1, longs: -0.72, epi: 0.4, apex: true, nuqueK: 0.9, calotteK: 0.85},
	// Darius : blond cendré presque platine, plaqué en arrière (front dégagé, volume contenu), une seule mèche qui retombe sur le front
	// (Varen : rouge, dressé ; Gaspard : blond miel en raie de côté ; Côme : blond doré en rubans fins)
	animeDarius: {frange: [[-46, 0.5, 0.14, -0.08], [-26, 0.54, 0.13, -0.1], [-6, 0.56, 0.13, -0.08], [14, 0.24, 0.26, 0.16], [30, 0.54, 0.13, 0.1], [48, 0.5, 0.14, 0.08]],
		fw: 0.36, cote: -0.02, coteY: 0.06, dos: -0.4, bombe: 0.8, dessus: 0.85, epi: 0.5, apex: true, nuqueK: 0.9, calotteK: 0.85},
	// le directeur : gris acier tirés en arrière, nets et plats (pas de chignon : la directrice de La flamme blanche en a un), nuque courte
	animeDirecteur: {frange: [[-34, 0.5, 0.12, -0.05], [-12, 0.54, 0.11, 0.04], [12, 0.54, 0.11, -0.04], [34, 0.5, 0.12, 0.05]],
		fw: 0.44, cote: -0.04, coteY: 0.04, dos: -0.36, bombe: 0.5, dessus: 0.45, epi: 0, apex: true, nuqueK: 0.9, calotteK: 0.85, dosEtroit: true},
} as Partial<Record<CoifAnime, ReglageAnime>>);
// ---- « Le Système » (Anime Cube, 20/12/2026) : réglages ajoutés, rien ne change pour les coupes précédentes
Object.assign(REGLAGES_ANIME, {
	// Noa (17 ans) : noir d'encre, décoiffé sans effort, pointes qui retombent (pas dressées comme Kael ou Riku), une mèche plus longue
	// qui tombe entre les sourcils, côtés qui couvrent le haut des oreilles
	animeNoa: {frange: [[-60, 0.26, 0.18, -0.1], [-40, 0.3, 0.2, 0.1], [-20, 0.26, 0.21, -0.12], [-4, 0.12, 0.22, 0.14], [16, 0.28, 0.2, -0.1], [36, 0.31, 0.19, 0.12], [56, 0.27, 0.18, -0.08]],
		fw: 0.34, cote: 0.16, coteY: -0.12, dos: -0.5, bombe: 1.15, dessus: 0.95, epi: 0.9, apex: true, nuqueK: 0.9, calotteK: 0.85},
	// Bao (17 ans) : coupe ronde et douce, frange droite qui dégage les sourcils, volume rond sur les côtés, épi discret ; brun-noir chaud
	animeBao: {frange: [[-54, 0.3, 0.16, 0.04], [-34, 0.32, 0.17, -0.04], [-14, 0.33, 0.17, 0.04], [6, 0.33, 0.17, -0.04], [26, 0.32, 0.17, 0.04], [46, 0.3, 0.16, -0.04]],
		fw: 0.4, cote: 0.14, coteY: -0.06, dos: -0.46, bombe: 1.3, dessus: 0.9, epi: 0.5, apex: true, nuqueK: 0.9, calotteK: 0.85},
	// Séraphin (18 ans) : blanc argenté, mi-longs et soignés, frange balayée vers sa droite qui laisse un œil bien dégagé, côtés qui
	// tombent jusqu'à la mâchoire (Darius : platine plaqué en arrière ; Aurel : argent froid avec queue basse)
	animeSeraphin: {frange: [[-58, 0.2, 0.2, 0.14], [-38, 0.24, 0.22, 0.16], [-18, 0.28, 0.22, 0.16], [2, 0.34, 0.2, 0.14], [22, 0.4, 0.18, 0.12], [42, 0.38, 0.17, 0.08], [60, 0.28, 0.17, -0.06]],
		fw: 0.36, cote: 0.16, coteY: -0.22, dos: -0.52, bombe: 0.95, dessus: 0.8, longs: -0.5, epi: 0.4, apex: true, nuqueK: 0.9, calotteK: 0.85},
} as Partial<Record<CoifAnime, ReglageAnime>>);
// ---- duo Kenzo et Ambre (nouvelle chaîne, 20/12/2026) : réglages ajoutés, rien ne change pour les coupes précédentes
Object.assign(REGLAGES_ANIME, {
	// Kenzo (19 ans) : blanc neige, très fourni, nombreuses mèches fines en pointe, désordonné ; frange en pointes sur le front qui
	// dégage les yeux ; volume sur les côtés et l'arrière (pas vers le haut), quelques mèches rebelles
	animeKenzo: {frange: [[-62, 0.2, 0.24, -0.12], [-45, 0.27, 0.26, 0.13], [-29, 0.32, 0.24, -0.14], [-13, 0.34, 0.26, 0.12], [3, 0.33, 0.24, -0.13],
		[19, 0.34, 0.26, 0.13], [35, 0.31, 0.24, -0.14], [50, 0.26, 0.26, 0.12], [65, 0.2, 0.24, -0.1]],
		fw: 0.36, cote: 0.2, coteY: -0.1, dos: -0.85, bombe: 1.15, dessus: 0.95, epi: 0, apex: true, nuqueK: 2, calotteK: 1.5, fines: 0.7, finesW: 0.3, dosBas: -0.5, pointes: 32, pointesW: 0.32},
	// Ambre (19 ans) : blond platine crème, chignon haut décoiffé, longues mèches libres qui encadrent le visage jusqu'aux épaules,
	// frange légère balayée qui dégage les sourcils, quelques mèches dans la nuque
	animeAmbre: {frange: [[-54, 0.56, 0.15, 0.12], [-34, 0.66, 0.14, 0.14], [-14, 0.74, 0.13, 0.12], [6, 0.76, 0.13, 0.1], [26, 0.72, 0.13, 0.08], [46, 0.62, 0.14, 0.04], [60, 0.56, 0.15, -0.06]],
		fw: 0.42, cote: 0.02, coteY: 0.0, dos: -0.66, bombe: 0.85, dessus: 0.6, epi: 0, nuqueK: 2, calotteK: 1.5, dosBas: -0.52,
		chignonHaut: [0.9, -0.16, 1.45], encadrent: [[-64, -1.0, 0.4], [-78, -0.85, 0.32], [64, -1.05, 0.4], [79, -0.88, 0.3]]},
} as Partial<Record<CoifAnime, ReglageAnime>>);
// ---- troupe « style Toro » (nouvelle chaîne, 20/12/2026) : réglages ajoutés, rien ne change pour les coupes précédentes
Object.assign(REGLAGES_ANIME, {
	// Toro : blanc lumineux, très fourni et duveteux, nombreuses mèches pointues qui débordent du crâne, frange en pointes qui laisse
	// voir les yeux, côtés jusqu'aux joues, épi rebelle au sommet (calqué sur les gros plans de @Toromation, coupe différente de Kenzo :
	// frange plus longue et plus effilée, côtés plus bas, volume plus rond)
	animeToro: {frange: [[-66, 0.44, 0.2, -0.14], [-52, 0.5, 0.2, 0.15], [-38, 0.54, 0.18, -0.16], [-24, 0.56, 0.2, 0.14], [-10, 0.57, 0.17, -0.15], [4, 0.57, 0.2, 0.14],
		[18, 0.56, 0.17, -0.14], [32, 0.55, 0.2, 0.16], [46, 0.52, 0.18, -0.15], [60, 0.47, 0.2, 0.14]],
		fw: 0.3, cote: 0.12, coteY: 0.02, dos: -0.8, bombe: 1.25, dessus: 1.1, epi: 1.9, apex: true, nuqueK: 2, calotteK: 1.5,
		fines: 1.6, finesW: 0.13, dosBas: -0.5, pointes: 60, pointesW: 0.15},
	// Mia : blond très pâle, chignon haut décoiffé (plus gros que celui d'Ambre), mèches libres qui encadrent le visage jusqu'aux épaules,
	// frange légère et effilée qui dégage les sourcils, un peu de duvet sur les côtés
	animeMia: {frange: [[-56, 0.5, 0.18, 0.12], [-38, 0.58, 0.16, -0.12], [-20, 0.66, 0.15, 0.12], [-2, 0.7, 0.15, -0.1], [16, 0.66, 0.15, 0.12], [34, 0.6, 0.16, -0.1], [52, 0.52, 0.18, 0.1]],
		fw: 0.38, cote: 0.08, coteY: -0.04, dos: -0.66, bombe: 0.95, dessus: 0.7, epi: 0, nuqueK: 2, calotteK: 1.5, dosBas: -0.52,
		fines: 0.45, finesW: 0.2, chignonHaut: [0.95, -0.12, 1.7],
		encadrent: [[-58, -0.86, 0.34], [-70, -0.76, 0.3], [-82, -0.66, 0.28], [58, -0.88, 0.34], [71, -0.78, 0.3], [83, -0.68, 0.28]]},
	// Jade : carré brun foncé au menton, frange droite épaisse au ras des sourcils, petit chignon décoiffé sur le dessus (comme la
	// référence) ; les reflets bordeaux viennent du matériau (`CheveuxToro`)
	animeJade: {frange: [[-62, 0.5, 0.13, 0.02], [-46, 0.52, 0.13, -0.02], [-30, 0.53, 0.13, 0.02], [-15, 0.54, 0.13, -0.02], [0, 0.54, 0.13, 0.02], [15, 0.54, 0.13, -0.02],
		[30, 0.53, 0.13, 0.02], [46, 0.52, 0.13, -0.02], [62, 0.5, 0.13, 0.02]],
		fw: 0.38, cote: 0.06, coteY: 0.04, dos: -0.5, bombe: 1.05, dessus: 0.8, longs: -0.6, epi: 0, apex: true, nuqueK: 1.6, calotteK: 1.3,
		chignonHaut: [0.92, -0.2, 1.05]},
} as Partial<Record<CoifAnime, ReglageAnime>>);
// ---- « Le Roi Démon » (a52, Anime Cube, 21/12/2026) : réglages ajoutés, rien ne change pour les coupes précédentes
Object.assign(REGLAGES_ANIME, {
	// Haru (11-12 ans, le Roi Démon caché) : noir à reflets bleu nuit, en épis désordonnés et pleins de volume (pointes et mèches
	// fines en plus), frange en pointes inégales qui s'arrête au-dessus des sourcils (aucune mèche sur les yeux), côtés aux tempes,
	// épi marqué (Kael : pointes qui retombent ; Riku : relevées ; Noa : décoiffé plat ; Hulk : court et ras)
	animeHaru: {frange: [[-62, 0.38, 0.18, -0.16], [-44, 0.48, 0.2, 0.16], [-26, 0.52, 0.18, -0.18], [-8, 0.55, 0.2, 0.16], [10, 0.54, 0.18, -0.16], [28, 0.51, 0.2, 0.18], [46, 0.47, 0.18, -0.16], [64, 0.38, 0.16, 0.12]],
		fw: 0.34, cote: 0.1, coteY: 0.08, dos: -0.5, bombe: 1.35, dessus: 1.05, epi: 1.7, apex: true, nuqueK: 0.9, calotteK: 0.85},
	// Aiko (11-12 ans) : cuivre-orangé, frange légère et effilée au-dessus des sourcils, deux mèches qui encadrent le visage jusqu'à
	// la mâchoire, longue queue de cheval haute (plus courte et plus haute que celle de Yuna) nouée d'un ruban blanc (`RubanAiko`)
	animeAiko: {frange: [[-56, 0.36, 0.16, 0.12], [-38, 0.46, 0.14, -0.12], [-20, 0.4, 0.16, 0.14], [-2, 0.5, 0.13, -0.1], [16, 0.42, 0.16, 0.12], [34, 0.48, 0.14, -0.12], [52, 0.36, 0.16, 0.08]],
		fw: 0.3, cote: 0.06, coteY: 0.02, dos: -0.62, bombe: 1.0, dessus: 0.75, queue: true, queueK: 1.45, queueZ: 0.62, epi: 0.4, apex: true, nuqueK: 0.9, calotteK: 0.85,
		encadrent: [[-78, -0.46, 0.3], [78, -0.46, 0.3]]},
	// le garçon moqueur : blond, en brosse (courts et drus, pointes dressées, frange courte relevée qui dégage les sourcils), côtés ras
	// (construite sur `animeBastien`, frange plus haute et plus courte, épi plus marqué)
	animeMoqueur: {frange: [[-46, 0.44, 0.12, -0.08], [-24, 0.48, 0.11, 0.08], [-4, 0.5, 0.12, -0.08], [16, 0.48, 0.11, 0.08], [38, 0.46, 0.12, -0.06], [56, 0.4, 0.1, 0.06]],
		fw: 0.4, cote: -0.14, coteY: 0.26, dos: -0.34, bombe: 1.1, dessus: 1.3, epi: 1.45, apex: true, nuqueK: 0.9, calotteK: 0.85},
} as Partial<Record<CoifAnime, ReglageAnime>>);
// ---- « Le Roi Démon » v2 (a52, 21/12/2026, demande de Sacha : inspirés de la vidéo d'origine) : réglages ajoutés
Object.assign(REGLAGES_ANIME, {
	// Haru v2 (Kuro de l'original) : noirs, dessus relevé en épis vers le haut et l'arrière, frange courte en pointes dont le bout est
	// ROUGE franc (`frangeBout`), deux mèches fines qui tombent devant les oreilles (derrière les yeux agrandis)
	animeHaru2: {frange: [[-60, 0.36, 0.16, -0.1], [-44, 0.42, 0.18, 0.1], [-28, 0.45, 0.17, -0.12], [-12, 0.47, 0.18, 0.1], [4, 0.47, 0.17, -0.1], [20, 0.46, 0.18, 0.12], [36, 0.43, 0.17, -0.1], [52, 0.4, 0.18, 0.1], [66, 0.34, 0.15, -0.06]],
		fw: 0.3, cote: 0.08, coteY: 0.1, dos: -0.46, bombe: 1.3, dessus: 1.2, epi: 1.9, apex: true, nuqueK: 0.9, calotteK: 0.85,
		meche: [[-84, -0.5, 0.14], [84, -0.5, 0.14]], frangeBout: ["#d4141e", 0.62]},
	// Aiko v2 (Leah de l'original) : blanc argenté, mi-longs ébouriffés (mèches en pointes qui partent dans tous les sens), frange en
	// pointes au-dessus des sourcils, côtés jusqu'à la mâchoire
	animeAiko2: {frange: [[-60, 0.3, 0.2, 0.14], [-44, 0.38, 0.18, -0.14], [-28, 0.34, 0.2, 0.16], [-12, 0.42, 0.17, -0.12], [4, 0.38, 0.2, 0.14], [20, 0.43, 0.17, -0.14], [36, 0.36, 0.19, 0.14], [52, 0.4, 0.17, -0.12], [66, 0.3, 0.18, 0.1]],
		fw: 0.32, cote: 0.12, coteY: -0.02, dos: -0.62, bombe: 1.3, dessus: 1.0, epi: 1.2, apex: true, nuqueK: 1.6, calotteK: 1.3,
		pointes: 18, pointesW: 0.26, dosBas: -0.5},
	// Tenzo v2 : cheveux blancs qui dépassent sous la mitre (non utilisée : les couches du dessus tombaient sur le front ; Tenzo porte
	// `TouffesTenzo` d'AccessoiresRoiDemon)
	animeTenzo: {frange: [[-70, 0.22, 0.12, 0.06], [70, 0.22, 0.12, -0.06]],
		fw: 0.36, cote: 0.16, coteY: -0.02, dos: -0.4, bombe: 1.25, dessus: 0.5, epi: 0, nuqueK: 1.6, calotteK: 1.3},
} as Partial<Record<CoifAnime, ReglageAnime>>);
// ---- « La main vide » (a54, Anime Cube, 22/12/2026) : réglages ajoutés, rien ne change pour les coupes précédentes
Object.assign(REGLAGES_ANIME, {
	// Eli (15 ans, né sans pouvoir) : châtain clair en épis qui partent vers l'avant et de côté, frange courte au-dessus des sourcils,
	// dessus haut (Riku : relevés vers le haut ; Haru : noirs désordonnés ; Kael : pointes qui retombent)
	animeEli: {frange: [[-60, 0.41, 0.18, -0.16], [-42, 0.47, 0.19, 0.16], [-22, 0.51, 0.18, -0.18], [-2, 0.53, 0.19, 0.14], [18, 0.51, 0.18, -0.16], [38, 0.48, 0.19, 0.18], [56, 0.42, 0.18, -0.14]],
		fw: 0.34, cote: 0.08, coteY: 0.06, dos: -0.46, bombe: 1.3, dessus: 1.2, epi: 1.5, apex: true, nuqueK: 0.9, calotteK: 0.85},
	// Nao (19 ans, le grand frère) : noir bleuté mi-longs jusqu'à la mâchoire, frange balayée, UNE mèche plus longue qui tombe au
	// milieu du front entre les yeux (Thor : front dégagé ; Aurel : frange balayée et queue basse)
	animeNao: {frange: [[-62, 0.3, 0.2, -0.1], [-44, 0.38, 0.2, -0.12], [-26, 0.44, 0.18, -0.12], [-4, 0.26, 0.3, 0.06], [14, 0.46, 0.16, 0.1], [32, 0.44, 0.18, 0.12], [50, 0.38, 0.2, 0.12], [64, 0.3, 0.18, 0.08]],
		fw: 0.32, cote: 0.1, coteY: -0.12, dos: -0.56, bombe: 0.95, dessus: 0.95, longs: -0.6, epi: 0.6, apex: true, nuqueK: 0.9, calotteK: 0.85},
	// la gamine moqueuse (~10 ans) : frange droite hachée au-dessus des sourcils, petite queue de cheval haute et courte qui rebique
	// (Aiko : queue longue nouée d'un ruban ; Yuna : très longue)
	animeGamine: {frange: [[-54, 0.38, 0.14, 0.05], [-36, 0.4, 0.14, -0.05], [-18, 0.42, 0.14, 0.06], [0, 0.42, 0.14, -0.05], [18, 0.42, 0.14, 0.06], [36, 0.4, 0.14, -0.05], [54, 0.38, 0.14, 0.05]],
		fw: 0.36, cote: 0.06, coteY: -0.02, dos: -0.5, bombe: 1.05, dessus: 0.8, queue: true, queueK: 0.8, queueZ: 0.5, epi: 0.4, apex: true, nuqueK: 0.9, calotteK: 0.85},
	// la vieille dame (22/12/2026, retour « de face elle paraît chauve ») : raie au milieu, deux bandeaux qui descendent sur les tempes
	// (derrière le coin des yeux agrandis : azimuts ≥ 62°), chignon bas plus gros qui dépasse sur les côtés (base `animeMamie`)
	animeVieilleMV: {frange: [[-80, 0.02, 0.16, -0.04], [-64, 0.16, 0.18, -0.08], [-46, 0.3, 0.16, -0.1], [-26, 0.4, 0.14, -0.1], [-8, 0.47, 0.1, -0.08], [8, 0.47, 0.1, 0.08], [26, 0.4, 0.14, 0.1], [46, 0.3, 0.16, 0.1], [64, 0.16, 0.18, 0.08], [80, 0.02, 0.16, 0.04]],
		fw: 0.4, cote: 0.1, coteY: -0.04, dos: -0.34, bombe: 0.75, dessus: 0.5, apex: true, chignon: true, chignonY: -0.24, chignonK: 1.6, epi: 0, nuqueK: 0.95, calotteK: 0.85, dosEtroit: true},
} as Partial<Record<CoifAnime, ReglageAnime>>);
// ---- « La fille qui arrête la pluie » (v16, ville-absurde, 22/12/2026) : réglages ajoutés, rien ne change pour les coupes précédentes
Object.assign(REGLAGES_ANIME, {
	// Malo (16 ans) : noirs, courts et plats sur le dessus (ils restent SOUS la capuche relevée), mèches fines qui sortent sur le front et
	// les tempes, pointes à y 0,24-0,34 : rien devant les yeux ; volume réduit (bombe 0,7, dessus 0,55), sans épi
	animeFPMalo: {frange: [[-62, 0.18, 0.13, 0.08], [-44, 0.26, 0.14, -0.1], [-26, 0.24, 0.15, 0.1], [-8, 0.3, 0.14, -0.08], [10, 0.26, 0.15, 0.1], [28, 0.32, 0.13, -0.1], [46, 0.26, 0.14, 0.08], [62, 0.2, 0.13, -0.06]],
		fw: 0.3, cote: 0.06, coteY: -0.06, dos: -0.42, bombe: 0.7, dessus: 0.55, epi: 0, nuqueK: 0.9, calotteK: 0.9},
	// Sora (16 ans) : bleu nuit-violet, mi-longs jusqu'aux épaules, frange légère en rubans fins espacés qui s'arrête au-dessus des
	// sourcils (y 0,3-0,38), deux mèches libres devant les oreilles (`encadrent`), épi discret
	animeFPSora: {frange: [[-56, 0.35, 0.15, 0.05], [-36, 0.4, 0.15, -0.06], [-16, 0.42, 0.15, 0.06], [4, 0.43, 0.14, -0.05], [24, 0.41, 0.15, 0.06], [44, 0.38, 0.15, -0.05], [60, 0.35, 0.15, 0.04]],
		fw: 0.3, cote: 0.14, coteY: -0.2, dos: -0.52, bombe: 0.95, longs: -0.95, epi: 0.3, apex: true, nuqueK: 0.9, calotteK: 0.88,
		encadrent: [[-74, -0.82, 0.14], [74, -0.82, 0.14]]},
	// Sora au-dessus des nuages : la même, plus de petites mèches fines qui s'échappent (avec `flotte` : cheveux au vent)
	animeFPSoraVent: {frange: [[-56, 0.35, 0.15, 0.05], [-36, 0.4, 0.15, -0.06], [-16, 0.42, 0.15, 0.06], [4, 0.43, 0.14, -0.05], [24, 0.41, 0.15, 0.06], [44, 0.38, 0.15, -0.05], [60, 0.35, 0.15, 0.04]],
		fw: 0.3, cote: 0.14, coteY: -0.2, dos: -0.52, bombe: 0.95, longs: -0.95, epi: 0.3, apex: true, nuqueK: 0.9, calotteK: 0.88,
		encadrent: [[-74, -0.82, 0.14], [74, -0.82, 0.14]], nuque: 5},
	// Nao (11 ans) : bleu nuit, en bataille (mèches de longueurs inégales qui partent dans tous les sens, petites pointes qui cassent le
	// contour), frange courte au-dessus des lunettes (y 0,36-0,46), épi marqué
	animeFPNao: {frange: [[-60, 0.3, 0.16, 0.14], [-42, 0.38, 0.15, -0.16], [-24, 0.36, 0.17, 0.16], [-6, 0.44, 0.14, -0.16], [12, 0.38, 0.16, 0.14], [30, 0.45, 0.14, -0.16], [48, 0.36, 0.16, 0.16], [64, 0.3, 0.14, -0.1]],
		fw: 0.32, cote: 0.14, coteY: -0.02, dos: -0.46, bombe: 1.3, dessus: 1.2, epi: 1.4, nuqueK: 0.9, calotteK: 0.9, pointes: 7},
	// mamie au linge : cheveux blancs ondulés balayés de côté (raie sur sa gauche), chignon rond posé haut derrière la tête, sans épi
	animeFPMamie: {frange: [[-48, 0.52, 0.2, -0.2], [-24, 0.56, 0.2, -0.2], [0, 0.58, 0.2, -0.2], [24, 0.56, 0.2, 0.2], [48, 0.52, 0.2, 0.2]],
		fw: 0.22, cote: 0.0, coteY: 0.12, dos: -0.25, bombe: 0.15, dessus: 0.08, apex: true, chignon: true, chignonY: 0.12, chignonK: 1.3, epi: 0, nuqueK: 0.95, calotteK: 0.9, dosEtroit: true,
		encadrent: [[-70, -0.12, 0.08], [70, -0.12, 0.08]]},
} as Partial<Record<CoifAnime, ReglageAnime>>);
// ---- « Dix pas » (a55, Anime Cube, 22/12/2026) : réglages ajoutés, rien ne change pour les coupes précédentes
Object.assign(REGLAGES_ANIME, {
	// Nino (12 ans, et 6 ans) : châtain clair en bataille, mèches courtes qui partent dans tous les sens, frange au-dessus des sourcils,
	// petites pointes rebelles (Eli : épis vers l'avant ; Sam : rond) ; rien devant les yeux
	animeNinoDP: {frange: [[-62, 0.46, 0.17, 0.16], [-44, 0.54, 0.16, -0.18], [-26, 0.51, 0.19, 0.18], [-8, 0.58, 0.15, -0.18], [10, 0.52, 0.18, 0.16], [28, 0.58, 0.15, -0.18], [46, 0.5, 0.18, 0.18], [62, 0.45, 0.16, -0.12]],
		fw: 0.34, cote: 0.12, coteY: 0.0, dos: -0.48, bombe: 1.12, dessus: 1.05, epi: 1.4, apex: true, pointes: 7, nuqueK: 0.9, calotteK: 0.85},
	// Timo (13 et 19 ans) : noirs en pics relevés vers le haut et l'arrière, front dégagé (le bandana rouge passe dessous, y 0,26-0,42)
	animeTimoDP: {frange: [[-58, 0.5, 0.16, -0.14], [-38, 0.57, 0.15, 0.12], [-16, 0.61, 0.16, -0.12], [6, 0.63, 0.15, 0.12], [28, 0.6, 0.16, -0.12], [48, 0.55, 0.15, 0.14], [64, 0.46, 0.14, -0.1]],
		fw: 0.36, cote: 0.04, coteY: 0.12, dos: -0.42, bombe: 1.2, dessus: 1.45, epi: 1.7, apex: true, pointes: 14, pointesW: 0.38, rebelles: 5, herisse: 9, herisseH: 1.04, nuqueK: 0.9, calotteK: 0.85},
	// (22/12/2026, retour de Sacha « même coupe que Timo, essaie une middle part ») Nino v2 : raie au milieu nette, deux rideaux qui
	// tombent de chaque côté du front jusqu'aux tempes, milieu du front dégagé (sourcils visibles), volume sur les côtés, nuque un peu longue
	// `animeNinoDP2` = rideau court et net ; `animeNinoDP3` = rideau plus long et ébouriffé
	animeNinoDP2: {frange: [[-20, 0.36, 0.16, -0.22], [-30, 0.3, 0.18, -0.24], [-46, 0.2, 0.2, -0.18], [-62, 0.08, 0.22, -0.12], [20, 0.36, 0.16, 0.22], [30, 0.3, 0.18, 0.24], [46, 0.2, 0.2, 0.18], [62, 0.08, 0.22, 0.12]],
		fw: 0.36, cote: 0.12, coteY: -0.04, dos: -0.62, bombe: 1.15, dessus: 0.9, epi: 0.5, apex: true, raie: 20, nuqueK: 0.9, calotteK: 0.85},
	animeNinoDP3: {frange: [[-14, 0.3, 0.2, -0.26], [-28, 0.22, 0.24, -0.26], [-44, 0.12, 0.26, -0.2], [-60, 0.02, 0.28, -0.14], [14, 0.3, 0.2, 0.26], [28, 0.22, 0.24, 0.26], [44, 0.12, 0.26, 0.2], [60, 0.02, 0.28, 0.14]],
		fw: 0.34, cote: 0.16, coteY: -0.1, dos: -0.7, bombe: 1.25, dessus: 1.05, epi: 0.9, apex: true, raie: 14, pointes: 8, nuqueK: 0.9, calotteK: 0.85},
	// la mère de Nino et Timo : brun moyen, frange balayée de côté, queue basse nouée dans la nuque
	animeMereDP: {frange: [[-54, 0.48, 0.2, -0.1], [-34, 0.56, 0.19, -0.12], [-14, 0.63, 0.17, -0.12], [6, 0.66, 0.15, 0.08], [26, 0.63, 0.16, 0.1], [46, 0.54, 0.18, 0.1], [62, 0.42, 0.18, 0.06]],
		fw: 0.36, cote: 0.12, coteY: -0.1, dos: -0.5, bombe: 1.0, dessus: 0.9, queueBasse: true, queueLong: 1.0, epi: 0.5, apex: true, nuqueK: 0.9, calotteK: 0.85},
} as Partial<Record<CoifAnime, ReglageAnime>>);
// ---- « Mon ange gardien, c'est la Mort » (v24, ville-absurde, 24/12/2026) : réglages ajoutés, rien ne change pour les coupes précédentes
Object.assign(REGLAGES_ANIME, {
	// Noé (18, 13 et 7 ans) : noir bleuté en bataille, mèches inégales qui rebiquent, gros épi au sommet ; tempes couvertes, yeux dégagés
	animeNoeAN: {frange: [[-64, 0.3, 0.2, 0.14], [-46, 0.42, 0.18, -0.18], [-28, 0.38, 0.2, 0.18], [-10, 0.47, 0.16, -0.18], [8, 0.4, 0.2, 0.16], [26, 0.49, 0.16, -0.2], [44, 0.4, 0.19, 0.18], [62, 0.32, 0.18, -0.12]],
		fw: 0.34, cote: 0.14, coteY: -0.04, dos: -0.52, bombe: 1.2, dessus: 1.15, epi: 0, apex: true, pointes: 12, rebelles: 1, nuqueK: 0.9, calotteK: 0.88},
	// la Reine des anges : raie au milieu nette, longs cheveux lisses jusqu'au milieu du dos, deux longues mèches devant les épaules
	animeReineAN: {frange: [[-14, 0.4, 0.18, -0.22], [-30, 0.28, 0.2, -0.2], [-48, 0.1, 0.22, -0.12], [-64, -0.1, 0.24, -0.06], [14, 0.4, 0.18, 0.22], [30, 0.28, 0.2, 0.2], [48, 0.1, 0.22, 0.12], [64, -0.1, 0.24, 0.06]],
		fw: 0.36, cote: 0.12, coteY: -0.3, dos: -0.7, bombe: 0.9, dessus: 0.6, longs: -1.3, raie: 14, epi: 0, apex: true, nuqueK: 0.95, calotteK: 0.9,
		encadrent: [[-72, -0.46, 0.2], [72, -0.46, 0.2]]},
	// la maman : chignon lâche, frange séparée, mèches échappées devant les oreilles et dans la nuque
	animeMamanAN: {frange: [[-62, 0.26, 0.2, -0.1], [-42, 0.42, 0.18, -0.16], [-22, 0.52, 0.15, -0.18], [18, 0.52, 0.15, 0.18], [38, 0.44, 0.18, 0.16], [60, 0.28, 0.2, 0.1]],
		fw: 0.36, cote: 0.1, coteY: -0.02, dos: -0.4, bombe: 0.95, dessus: 0.8, chignon: true, chignonY: 0.1, chignonK: 1.35, epi: 0.4, apex: true, nuqueK: 0.95, calotteK: 0.88,
		nuque: 5},
	// anges gardiens : 1 = blonds aux épaules, 2 = roux longs, frange balayée
	animeAngeAN1: {frange: [[-56, 0.3, 0.18, 0.06], [-38, 0.4, 0.17, 0.1], [-20, 0.44, 0.17, 0.1], [-2, 0.47, 0.16, 0.12], [16, 0.44, 0.17, 0.12], [34, 0.36, 0.18, 0.1], [54, 0.26, 0.19, 0.06]],
		fw: 0.34, cote: 0.14, coteY: -0.2, dos: -0.55, bombe: 1.0, dessus: 0.8, longs: -0.85, epi: 0, apex: true, nuqueK: 0.95, calotteK: 0.9, encadrent: [[-74, -0.44, 0.16], [74, -0.44, 0.16]]},
	animeAngeAN2: {frange: [[-60, 0.3, 0.19, -0.06], [-42, 0.42, 0.17, -0.12], [-24, 0.5, 0.16, -0.14], [-6, 0.55, 0.14, -0.12], [12, 0.54, 0.14, 0.1], [32, 0.44, 0.17, 0.12], [54, 0.3, 0.19, 0.06]],
		fw: 0.36, cote: 0.12, coteY: -0.1, dos: -0.6, bombe: 1.0, dessus: 0.9, queue: true, queueK: 1.3, queueZ: 0.7, epi: 0.3, apex: true, nuqueK: 0.95, calotteK: 0.9},
} as Partial<Record<CoifAnime, ReglageAnime>>);
// ---- « Le sol de verre » (a63, Anime Cube, 24/12/2026) : réglages ajoutés, rien ne change pour les coupes précédentes
Object.assign(REGLAGES_ANIME, {
	// le héros ET son ami d'en bas (même coupe, deux couleurs) : en bataille, mèches qui rebiquent, grand épi au sommet
	animeHerosSV: {frange: [[-64, 0.38, 0.2, 0.18], [-46, 0.53, 0.17, -0.18], [-27, 0.5, 0.19, 0.22], [-9, 0.6, 0.16, -0.18], [9, 0.52, 0.19, 0.2], [27, 0.61, 0.15, -0.2], [45, 0.51, 0.18, 0.22], [62, 0.38, 0.19, -0.14]],
		fw: 0.34, cote: 0.14, coteY: -0.02, dos: -0.5, bombe: 1.18, dessus: 1.1, epi: 0, virgule: 1, apex: true, pointes: 9, rebelles: 1, nuqueK: 0.9, calotteK: 0.88},
	animeAmiSV: {frange: [[-64, 0.38, 0.2, 0.18], [-46, 0.53, 0.17, -0.18], [-27, 0.5, 0.19, 0.22], [-9, 0.6, 0.16, -0.18], [9, 0.52, 0.19, 0.2], [27, 0.61, 0.15, -0.2], [45, 0.51, 0.18, 0.22], [62, 0.38, 0.19, -0.14]],
		fw: 0.34, cote: 0.14, coteY: -0.02, dos: -0.5, bombe: 1.18, dessus: 1.1, epi: 0, virgule: -1, apex: true, pointes: 9, rebelles: 1, nuqueK: 0.9, calotteK: 0.88},
	// la maire : grande coiffure laquée, mèche balayée d'un seul côté, chignon haut et rond sur le dessus
	animeMaireSV: {frange: [[-60, 0.34, 0.2, -0.1], [-40, 0.52, 0.2, -0.2], [-18, 0.66, 0.2, -0.22], [6, 0.68, 0.2, -0.22], [30, 0.6, 0.2, -0.18], [54, 0.42, 0.18, -0.1]],
		fw: 0.38, cote: 0.08, coteY: 0.06, dos: -0.35, bombe: 1.4, dessus: 1.7, chignon: true, chignonY: 0.62, chignonK: 2.4, epi: 0, apex: true, nuqueK: 0.95, calotteK: 0.92},
	// la femme à la couverture : longs cheveux, raie au milieu, deux mèches devant les épaules
	animeDameSV: {frange: [[-14, 0.42, 0.18, -0.22], [-30, 0.3, 0.2, -0.2], [-48, 0.14, 0.22, -0.12], [-64, -0.06, 0.24, -0.06], [14, 0.42, 0.18, 0.22], [30, 0.3, 0.2, 0.2], [48, 0.14, 0.22, 0.12], [64, -0.06, 0.24, 0.06]],
		fw: 0.38, cote: 0.12, coteY: -0.3, dos: -0.7, bombe: 0.8, dessus: 0.35, longs: -1.1, raie: 7, epi: 0, apex: true, nuqueK: 0.95, calotteK: 0.9,
		encadrent: [[-72, -0.5, 0.18], [72, -0.5, 0.18]]},
	// la petite fille d'au-dessus : frange ronde et deux couettes hautes
	animeFilleSV: {frange: [[-50, 0.34, 0.18, 0.04], [-30, 0.38, 0.18, 0.04], [-10, 0.4, 0.18, 0.04], [10, 0.4, 0.18, -0.04], [30, 0.38, 0.18, -0.04], [50, 0.34, 0.18, -0.04]],
		fw: 0.36, cote: 0.1, coteY: -0.02, dos: -0.4, bombe: 1.1, dessus: 0.9, couettesHautes: true, couettesY: 0.3, epi: 0.4, apex: true, nuqueK: 0.95, calotteK: 0.9},
} as Partial<Record<CoifAnime, ReglageAnime>>);
const cacheGeo = new Map<string, THREE.BufferGeometry>();
export const coiffure = (style: Coif, couleur: string, couleur2?: string): THREE.BufferGeometry | null => {
	if (style === "chauve") return null;
	const cle = `${style}-${couleur}-${couleur2}`;
	let geo = cacheGeo.get(cle);
	if (geo) return geo;
	const b = new THREE.Color(couleur), b2 = new THREE.Color(couleur2 ?? couleur), r = alea(style.length * 97 + couleur.charCodeAt(2));
	const k = () => 0.82 + r() * 0.36;
	let gs: THREE.BufferGeometry[] = [];
	if ((COUPES_LISSES as readonly string[]).includes(style)) {
		b.multiplyScalar(1.3); b2.multiplyScalar(1.2);
		gs = coupeLisse(style as CoifLisse, b, b2, r);
	} else if (style === "meches" || style === "mechesHautes") {
		const haut = style === "mechesHautes";   // « Le mur d'eau » : frange relevée, les deux yeux dégagés
		gs = calotte(b);
		// frange désordonnée, raie décalée (mèche courte à +14°), côtés, nuque
		const liste: [number, number, Opt][] = [
			[-72, haut ? 0.16 : -0.02, {tw: 10, w: 0.4}], [-46, haut ? 0.44 : 0.2, {tw: 24, w: 0.4, flick: 0.04}], [-18, haut ? 0.5 : 0.3, {tw: 34, w: 0.42, flick: 0.06}], [12, haut ? 0.44 : 0.13, {tw: 30, w: 0.4, flick: 0.03}],
			[40, haut ? 0.52 : 0.36, {tw: -14, w: 0.3}], [60, haut ? 0.3 : 0.1, {tw: -22, w: 0.4, flick: 0.05}],
			[84, -0.26, {tw: -8, w: 0.44, flick: 0.05}], [112, -0.36, {w: 0.44, flick: 0.07}], [-96, -0.28, {tw: 8, w: 0.44, flick: 0.05}], [-120, -0.36, {w: 0.44, flick: 0.07}],
			[140, -0.46, {w: 0.46, flick: 0.06}], [168, -0.52, {w: 0.46, flick: 0.09}], [-166, -0.5, {w: 0.46, flick: 0.08}], [-142, -0.46, {w: 0.46, flick: 0.06}],
		];
		liste.forEach(([az, y, o]) => gs.push(drapee(b, az, y, {ep: 0.115, ...o, k: k()})));
		// couche du dessus : mèches plus courtes et soulevées, qui donnent le volume
		([[-52, haut ? 0.46 : 0.34, 26], [-8, haut ? 0.52 : 0.42, 34], [36, haut ? 0.48 : 0.36, -22], [84, 0.26, -18], [134, 0.16, 16], [-178, 0.12, -14], [-128, 0.18, 18], [-88, 0.28, 20]] as [number, number, number][]).forEach(([az, y, tw]) =>
			gs.push(drapee(b, az, y, {lift: 0.11, rr: 1.0, w: 0.42, tw, flick: 0.08, ep: 0.12, k: k() * 1.05})));
		// épi
		gs.push(pic(b, 150, 0.05, 0.74, 0.36, 1.02, 0.32, 1.08, 30), pic(b, -150, 0.08, 0.74, 0.3, 0.96, 0.28, 1.04, -26), pic(b, 20, 0.1, 0.76, 0.34, 0.95, 0.26, 1.06, 30));
	} else if (style === "blond") {
		// coupe du rival blond de la référence : rubans FINS et larges qui se chevauchent, chacun effilé en pointe aiguë
		// (pas de boudins), ombrage doux ; frange au-dessus des yeux avec une mèche au milieu ; côtés à hauteur des yeux
		b.multiplyScalar(1.3); b2.multiplyScalar(1.2);
		gs = calotte(b, 1.15, 2.2);
		const P = (az: number, y: number, o: Opt = {}) => gs.push(drapee(b, az, y, {plat: true, doux: true, ep: 0.03, w: 0.44, rr: 0.97, k: 0.92 + r() * 0.16, ...o}));
		// frange : deux couches décalées pour que les pointes se superposent
		([[-56, 0.24, 16], [-38, 0.14, 20], [-20, 0.2, 14], [-4, 0.04, 6], [12, 0.18, -12], [30, 0.12, -18], [48, 0.2, -16], [64, 0.26, -10]] as [number, number, number][])
			.forEach(([az, y, tw]) => P(az, y, {tw, flick: 0.02}));
		([[-46, 0.3, 22], [-28, 0.26, 10], [-12, 0.22, -6], [22, 0.28, 8], [40, 0.3, -20]] as [number, number, number][])
			.forEach(([az, y, tw]) => P(az, y, {tw, w: 0.38, lift: 0.02, flick: 0.03, k: 1.08}));
		// dessus : mèches courtes couchées vers l'avant
		([[-60, 0.44, 18], [-24, 0.48, 10], [12, 0.48, -8], [48, 0.44, -16], [90, 0.4, -10], [-96, 0.4, 10], [140, 0.36, 0], [-140, 0.36, 0]] as [number, number, number][])
			.forEach(([az, y, tw]) => P(az, y, {tw, lift: 0.1, w: 0.5, flick: 0.05}));
		// côtés : jusqu'à hauteur des yeux, pointes légèrement écartées
		for (const s of [-1, 1]) {
			([[76, -0.02, 0.44], [92, -0.1, 0.46], [110, -0.12, 0.46], [130, -0.12, 0.46]] as [number, number, number][]).forEach(([az, y, w]) => P(az * s, y, {tw: -8 * s, w, flick: 0.06}));
		}
		// arrière
		for (const az of [152, 172, -172, -152]) P(az, -0.22, {w: 0.5, flick: 0.04});
		// épi : trois petites pointes fines, rosées
		gs.push(pic(b2, 4, 0.06, 0.72, 0.14, 1.04, 0.13, 1.05, -22, true), pic(b2, 34, 0.08, 0.72, 0.24, 0.98, 0.12, 1.0, 30, true), pic(b2, -30, 0.08, 0.72, 0.22, 0.96, 0.11, 0.98, -30, true));
	} else if (style === "anime") {
		// cheveux d'animé : tout part de l'épi (arrière du sommet) et coule vers l'avant et les côtés ; pointes qui partent
		// chacune dans leur sens ; pas de raie au milieu ; mèches qui se croisent
		b.multiplyScalar(1.3); b2.multiplyScalar(1.2);
		gs = calotte(b, 1.15, 2.95);
		{	// la tête est un cylindre : la calotte sphérique ne couvre pas le bas de l'arrière ; on ajoute un demi-cylindre de nuque
			const c = new THREE.CylinderGeometry(0.665, 0.64, 0.42, 24, 1, true, rad(142), rad(76)); c.translate(0, -0.34, 0); // derrière seulement, sous les mèches
			const n = c.getAttribute("position").count, col = new Float32Array(n * 3), cc = b.clone().multiplyScalar(0.48);
			for (let q = 0; q < n; q++) {col[q * 3] = cc.r; col[q * 3 + 1] = cc.g; col[q * 3 + 2] = cc.b;}
			c.setAttribute("color", new THREE.BufferAttribute(col, 3)); gs.push(c.toNonIndexed());
		}
		const M = (az: number, y: number, o: Parameters<typeof animee>[3] = {}) => gs.push(animee(b, az, y, {k: 0.9 + r() * 0.2, ...o}));
		// frange : mèches de longueurs différentes qui se croisent, pointes déviées
		([[-50, 0.23, 0.18, -0.06], [-34, 0.2, 0.18, 0.08], [-18, 0.22, 0.17, -0.1], [-4, 0.16, 0.22, 0.06], [10, 0.22, 0.18, -0.08], [24, 0.19, 0.17, 0.1], [38, 0.22, 0.18, -0.04], [54, 0.25, 0.16, 0.08]] as [number, number, number, number][])
			.forEach(([az, y, long, dx]) => M(az, y, {long, dx, w: 0.34, bombe: 0.17}));
		// couche du dessus (plus courte, plus bombée) : donne le volume, pointes relevées
		([[-40, 0.42, -0.08], [-12, 0.46, 0.1], [16, 0.44, -0.1], [44, 0.42, 0.06]] as [number, number, number][]).forEach(([az, y, dx]) => M(az, y, {long: 0.22, dx, out: 0.12, w: 0.4, bombe: 0.28}));
		// dessus ébouriffé : mèches courtes couchées vers l'avant dont la pointe se soulève et part de côté
		([[-48, 0.95, 0.08], [-16, 1.05, -0.08], [14, 1.05, 0.08], [44, 0.95, -0.08]] as [number, number, number][])
			.forEach(([az, y, dx]) => M(az, y, {long: 0.13, dx, out: 0.09, w: 0.34, bombe: 0.16}));
		// couche intermédiaire, très bombée : remplit le volume entre le dessus et la frange
		([[-62, 0.36, 0.08], [-30, 0.38, -0.06], [0, 0.4, 0.08], [30, 0.38, -0.08], [62, 0.36, 0.06], [100, 0.3, 0], [-100, 0.3, 0], [140, 0.2, 0], [-140, 0.2, 0], [180, 0.16, 0]] as [number, number, number][])
			.forEach(([az, y, dx]) => M(az, y, {long: 0.18, dx, out: 0.1, w: 0.46, bombe: 0.22}));
		// côtés : descendent aux tempes, pointes écartées vers l'extérieur et un peu vers l'avant
		for (const s of [-1, 1]) {
			([[70, 0.04, 0.22], [88, -0.04, 0.26], [106, -0.08, 0.24], [126, -0.06, 0.22]] as [number, number, number][]).forEach(([az, y, long]) => M(az * s, y, {long, dx: 0.06 * s, out: 0.14, w: 0.38, bombe: 0.15}));
			// mèche qui remonte en haut du côté (comme la référence), fine
			M(62 * s, 0.42, {long: 0.22, dx: -0.04 * s, out: 0.2, w: 0.24, bombe: 0.26});
			// tempe : couvre le crâne entre la frange et les côtés
			M(80 * s, 0.2, {long: 0.18, dx: 0.04 * s, out: 0.1, w: 0.44, bombe: 0.18}); M(98 * s, 0.16, {long: 0.16, dx: -0.03 * s, out: 0.1, w: 0.44, bombe: 0.17});
		}
		// arrière : de l'épi vers la nuque, pointes qui s'écartent
		for (const az of [136, 150, 164, 178, -164, -150, -136]) M(az, -0.42 - r() * 0.08, {long: 0.2, dx: (az > 0 ? 0.05 : -0.05), out: 0.12, w: 0.44, bombe: 0.14});
		// nuque : couche basse et large, pour ne plus voir la peau sous l'arrière de la tête
		// (la cible est une direction : y = −1,3 vise ≈ −0,55 de hauteur réelle sur le crâne)
		for (const az of [180, 164, -164, 148, -148, 132, -132]) M(az, -2.6, {long: 0.3, dx: (r() - 0.5) * 0.1, out: 0.02, w: 0.5, bombe: 0.04});
		for (const s of [-1, 1]) M(116 * s, -0.24, {long: 0.2, dx: 0.04 * s, out: 0.12, w: 0.4, bombe: 0.14});
		// épi : trois pointes qui partent de l'épi vers le haut et l'arrière
		const SOM = V(0.04, 0.68, -0.12);
		// épi asymétrique : trois mèches courbées vers l'arrière, d'inégale longueur (pas une couronne)
		for (const [dx, dz, h, w] of [[0.04, -0.16, 0.3, 0.2], [0.17, -0.08, 0.22, 0.17], [-0.12, -0.12, 0.2, 0.15]] as [number, number, number, number][]) {
			const p0 = SOM.clone(), p1 = SOM.clone().add(V(dx * 0.4, h * 0.6, dz * 0.3)), p2 = SOM.clone().add(V(dx, h, dz));
			gs.push(meche([p0, p1, p2], w, w * 0.85, 0.05, 2, b2, 1.02, true, true, true));
		}
	} else if (style in REGLAGES_ANIME) {
		const R = REGLAGES_ANIME[style as CoifAnime], B = R.bombe ?? 1, C = R.cote ?? 0, CY = R.coteY ?? 0;
		b.multiplyScalar(1.3); b2.multiplyScalar(1.2);
		gs = calotte(b, 1.15, 2.95, R.calotteK ?? 0.42, R.dosEtroit ? [215, 110] : [160, 220]);
		{	// demi-cylindre de nuque (la calotte sphérique ne couvre pas le bas de l'arrière d'une tête cylindrique)
			const c = new THREE.CylinderGeometry(0.665, 0.64, 0.42, 24, 1, true, rad(142), rad(76)); c.translate(0, -0.34, 0);
			const n = c.getAttribute("position").count, col = new Float32Array(n * 3), cc = b.clone().multiplyScalar(R.nuqueK ?? 0.48);
			for (let q = 0; q < n; q++) {col[q * 3] = cc.r; col[q * 3 + 1] = cc.g; col[q * 3 + 2] = cc.b;}
			c.setAttribute("color", new THREE.BufferAttribute(col, 3)); gs.push(c.toNonIndexed());
		}
		const M = (az: number, y: number, o: Parameters<typeof animee>[3] = {}) => gs.push(animee(b, az, y, {k: 0.9 + r() * 0.2, ...o, bombe: (o.bombe ?? 0.15) * B}));
		R.frange.forEach(([az, y, long, dx]) => {M(az, y, {long, dx, w: R.fw ?? 0.34, bombe: 0.17}); if (R.frangeBout) peindreBout(gs[gs.length - 1], b, R.frangeBout);});
		const D = R.dessus ?? 1;
		// (18/12/2026) calotte du sommet : mèches courtes en couronne qui bouchent la tache sombre vue de haut ou de dos
		if (R.apex) for (const az of [0, 60, 120, 180, -120, -60]) M(az, 1.25, {long: 0.1, dx: 0, out: 0.03, w: 0.55, bombe: 0.22});
		// (22/12/2026) raie au milieu : mèche du milieu repoussée à ±RA et déviée vers l'extérieur ; az 0 sautée ; sans `raie` : inchangé
		const RA = R.raie ?? 0, raieAz = (az: number, dx: number): [number, number] | null => !RA ? [az, dx] : az === 0 ? null : Math.abs(az) < RA ? [Math.sign(az) * RA, Math.sign(az) * Math.abs(dx)] : [az, Math.sign(az) * Math.abs(dx)];
		([[-40, 0.42, -0.08], [-12, 0.46, 0.1], [16, 0.44, -0.1], [44, 0.42, 0.06]] as [number, number, number][]).forEach(([az0, y, dx0]) => {const q = raieAz(az0, dx0); if (q) M(q[0], y, {long: 0.2 * D, dx: q[1], out: 0.12 * D, w: 0.4, bombe: 0.26 * D});});
		([[-48, 0.95, 0.08], [-16, 1.05, -0.08], [14, 1.05, 0.08], [44, 0.95, -0.08]] as [number, number, number][]).forEach(([az, y, dx]) => M(az, y, {long: 0.12 * D, dx, out: 0.08 * D, w: 0.34, bombe: 0.16 * D}));
		([[-62, 0.36, 0.08], [-30, 0.38, -0.06], [0, 0.4, 0.08], [30, 0.38, -0.08], [62, 0.36, 0.06], [100, 0.3, 0], [-100, 0.3, 0], [140, 0.2, 0], [-140, 0.2, 0], [180, 0.16, 0]] as [number, number, number][])
			.forEach(([az0, y, dx0]) => {const q = Math.abs(az0) > 90 ? [az0, dx0] : raieAz(az0, dx0); if (q) M(q[0], y, {long: 0.16, dx: q[1], out: 0.08, w: 0.46, bombe: 0.2});});
		for (const s of [-1, 1]) {
			([[70, 0.04, 0.22], [88, -0.04, 0.26], [106, -0.08, 0.24], [126, -0.06, 0.22]] as [number, number, number][]).forEach(([az, y, long]) => M(az * s, y + CY, {long: Math.max(0.08, long + C), dx: 0.05 * s, out: 0.1, w: 0.38, bombe: 0.15}));
			M(80 * s, 0.2, {long: 0.16, dx: 0.04 * s, out: 0.08, w: 0.44, bombe: 0.18}); M(98 * s, 0.16, {long: 0.14, dx: -0.03 * s, out: 0.08, w: 0.44, bombe: 0.17});
			// cheveux longs (carré) : rubans qui partent du dessus, passent hors du crâne et tombent jusqu'à `longs` (hauteur, sous la tête)
			if (R.longs) for (const [az, w, dy] of [[64, 0.34, 0.04], [82, 0.38, 0], [100, 0.4, -0.04], [120, 0.42, -0.02], [140, 0.42, 0], [160, 0.42, -0.04], [178, 0.4, 0]] as [number, number, number][]) {
				const A = az * s, yF = R.longs + dy;
				const pts = [dir(A * 0.4, 0.12, 0.68), dir(A * 0.85, 0.5, 0.56), dir(A, 0.74, 0.18), dir(A + 4 * s, 0.77, (0.18 + yF) / 2), dir(A + 8 * s, 0.8, yF)];
				gs.push(meche(pts, w, w * 0.8, 0.03, 2, b, 0.9 + r() * 0.2, true, true, true));
			}
		}
		for (const az of [136, 150, 164, 178, -164, -150, -136]) M(az, (R.dos ?? -0.42) - r() * 0.08, {long: 0.2 + (R.longs ?? 0) * 0.5, dx: (az > 0 ? 0.05 : -0.05), out: 0.1, w: 0.44, bombe: 0.14});
		for (const az of [180, 164, -164, 148, -148, 132, -132]) M(az, -2.6, {long: 0.26 + (R.longs ?? 0) * 0.6, dx: (r() - 0.5) * 0.1, out: 0.02, w: 0.5, bombe: 0.04});
		for (const s of [-1, 1]) M(116 * s, -0.24, {long: 0.18, dx: 0.04 * s, out: 0.1, w: 0.4, bombe: 0.14});
		// mèches libres qui encadrent le visage (adultes)
		for (const [az, y, w] of R.meche ?? []) M(az, y, {long: 0.5, dx: 0, out: 0.12, w, bombe: 0.12});
		// (17/12/2026) queue basse nouée à la nuque : rubans pointus qui tombent dans le dos (`queueLong` = longueur)
		if (R.queueBasse) {
			const N0 = V(0, -0.36, -0.74), QL = R.queueLong ?? 1;
			for (const [dx, dy, dz, w] of [[0, -1.0, -0.2, 0.36], [0.12, -0.86, -0.16, 0.3], [-0.12, -0.88, -0.17, 0.3], [0.04, -1.12, -0.12, 0.26]] as [number, number, number, number][]) {
				const p1 = N0.clone().add(V(dx * 0.3, -0.06, -0.14)), p2 = N0.clone().add(V(dx * 0.7, dy * QL * 0.5, dz * 1.2 - 0.08)), p3 = N0.clone().add(V(dx, dy * QL, dz));
				gs.push(meche([N0.clone().add(V(0, 0.08, 0.06)), p1, p2, p3], w, w * 0.8, 0.05, 2, b, 0.95 + r() * 0.1, true, true, true));
			}
			const nd = new THREE.TorusGeometry(0.09, 0.04, 8, 16); nd.rotateX(rad(80)); nd.translate(N0.x, N0.y - 0.02, N0.z - 0.06);
			const n = nd.getAttribute("position").count, col = new Float32Array(n * 3), cc = b2.clone().multiplyScalar(0.7);
			for (let q = 0; q < n; q++) {col[q * 3] = cc.r; col[q * 3 + 1] = cc.g; col[q * 3 + 2] = cc.b;}
			nd.setAttribute("color", new THREE.BufferAttribute(col, 3)); gs.push(nd.toNonIndexed());
		}
		// (17/12/2026) deux couettes basses sur les côtés, nouées sous les oreilles, pointes qui s'écartent vers l'arrière
		if (R.couettes) for (const s of [-1, 1]) {
			const N0 = V(0.7 * s, -0.16, 0.02);
			for (const [dx, dy, dz, w] of [[0.2, -0.8, 0.02, 0.36], [0.32, -0.64, 0.1, 0.32], [0.12, -0.72, -0.14, 0.32]] as [number, number, number, number][]) {
				const p1 = N0.clone().add(V(dx * s * 0.5 + 0.08 * s, -0.12, dz * 0.3)), p2 = N0.clone().add(V(dx * s + 0.1 * s, dy * 0.6, dz * 0.8)), p3 = N0.clone().add(V(dx * s + 0.06 * s, dy, dz));
				gs.push(meche([N0.clone().add(V(-0.04 * s, 0.06, 0)), p1, p2, p3], w, w * 0.8, 0.05, 2, b, 0.95 + r() * 0.1, true, true, true));
			}
			const nd = new THREE.TorusGeometry(0.09, 0.045, 8, 14); nd.rotateZ(rad(90)); nd.translate(N0.x + 0.04 * s, N0.y - 0.04, N0.z);
			const n = nd.getAttribute("position").count, col = new Float32Array(n * 3), cc = b2.clone();
			for (let q = 0; q < n; q++) {col[q * 3] = cc.r; col[q * 3 + 1] = cc.g; col[q * 3 + 2] = cc.b;}
			nd.setAttribute("color", new THREE.BufferAttribute(col, 3)); gs.push(nd.toNonIndexed());
		}
		// (22/12/2026, « Le minuteur ») touffe nette et gonflée : rubans serrés autour d'une même courbe, qui se rejoignent en une seule
		// pointe, cœur plein du même ton
		const touffe = (pts: [number, number, number][], gonfle: number, noeudTilt: number) => {
			const [N0, q1, q2, q3] = pts.map((p) => V(...p));
			for (let i = 0; i < 6; i++) {
				const a = (i / 6) * Math.PI * 2 + 0.3, o = V(Math.cos(a), 0, Math.sin(a)).multiplyScalar(gonfle);
				const fin = q3.clone().add(o.clone().multiplyScalar(0.18));
				gs.push(meche([N0.clone(), q1.clone().add(o.clone().multiplyScalar(0.55)), q2.clone().add(o), fin], 0.3, 0.26, 0.09, 2, b, 0.93 + (i % 3) * 0.06, true, true, true));
			}
			const c = q1.clone().lerp(q2, 0.65), s0 = new THREE.SphereGeometry(gonfle * 1.25, 16, 12); s0.scale(1, 1.55, 1); s0.translate(c.x, c.y, c.z);
			const n0 = s0.getAttribute("position").count, col0 = new Float32Array(n0 * 3), c0 = b.clone().multiplyScalar(1.6);
			for (let q = 0; q < n0; q++) {col0[q * 3] = c0.r; col0[q * 3 + 1] = c0.g; col0[q * 3 + 2] = c0.b;}
			s0.setAttribute("color", new THREE.BufferAttribute(col0, 3)); gs.push(s0.toNonIndexed());
			const nd = new THREE.TorusGeometry(0.13, 0.065, 8, 16); nd.rotateY(rad(90)); nd.rotateZ(noeudTilt); nd.translate(N0.x, N0.y, N0.z);
			const n = nd.getAttribute("position").count, col = new Float32Array(n * 3), cc = b2.clone();
			for (let q = 0; q < n; q++) {col[q * 3] = cc.r; col[q * 3 + 1] = cc.g; col[q * 3 + 2] = cc.b;}
			nd.setAttribute("color", new THREE.BufferAttribute(col, 3)); gs.push(nd.toNonIndexed());
		};
		if (R.couettesHautes) for (const s of [-1, 1]) {
			const y = R.couettesY ?? 0.34;
			touffe([[0.62 * s, y, -0.12], [1.02 * s, y + 0.16, -0.14], [1.14 * s, y - 0.24, -0.12], [0.98 * s, y - 0.74, -0.1]], 0.15, rad(-35 * s));
		}
		if (R.queueTouffe) touffe([[0.22, 0.7, -0.3], [0.66, 1.08, -0.38], [1.1, 0.52, -0.34], [0.9, -0.62, -0.3]], 0.2, rad(-55));
		// queue de cheval : nouée haut à l'arrière, rubans pointus qui tombent dans le dos en s'écartant
		if (R.queue) {
			const N0 = V(0, 0.38, -0.7);
			for (const [dx, dy, dz, w] of ([[0, -1.0, -0.42, 0.42], [0.16, -0.84, -0.32, 0.36], [-0.16, -0.86, -0.34, 0.36], [0.06, -1.2, -0.26, 0.32], [-0.07, -0.66, -0.52, 0.32], [0.1, -0.5, -0.56, 0.28]] as [number, number, number, number][]).map(([x, y, z, w]) => [x, y * (R.queueK ?? 1), z * (R.queueZ ?? 1), w])) {
				const p1 = N0.clone().add(V(dx * 0.3, 0.12, -0.22)), p2 = N0.clone().add(V(dx * 0.7, dy * 0.45, dz * 1.1)), p3 = N0.clone().add(V(dx, dy, dz));
				gs.push(meche([N0.clone(), p1, p2, p3], w, w * 0.8, 0.05, 2, b, 0.95 + r() * 0.1, true, true, true));
			}
			const nd = new THREE.TorusGeometry(0.1, 0.045, 8, 16); nd.translate(0, 0, 0); nd.rotateX(rad(70)); nd.translate(N0.x, N0.y + 0.02, N0.z - 0.04);
			const n = nd.getAttribute("position").count, col = new Float32Array(n * 3), cc = b2.clone().multiplyScalar(0.6);
			for (let q = 0; q < n; q++) {col[q * 3] = cc.r; col[q * 3 + 1] = cc.g; col[q * 3 + 2] = cc.b;}
			nd.setAttribute("color", new THREE.BufferAttribute(col, 3)); gs.push(nd.toNonIndexed());
		}
		if (R.chignon) {
			// chignon : boule de rubans enroulés (pas une sphère lisse)
			const C0 = V(0, style === "animeDirectrice" ? 0.5 : R.chignonY ?? 0.12, -0.74), CK = R.chignonK ?? 1;
			for (let i = 0; i < 7; i++) {
				const a = (i / 7) * Math.PI * 2, p0 = C0.clone().add(V(Math.cos(a) * 0.12 * CK, Math.sin(a) * 0.12 * CK, 0.06));
				const p1 = C0.clone().add(V(Math.cos(a + 0.9) * 0.25 * CK, Math.sin(a + 0.9) * 0.23 * CK, -0.06 * CK)), p2 = C0.clone().add(V(Math.cos(a + 1.9) * 0.14 * CK, Math.sin(a + 1.9) * 0.13 * CK, -0.24 * CK));
				gs.push(meche([p0, p1, p2], 0.26 * CK, 0.2 * CK, 0.08, 2, b, 0.92 + r() * 0.16, true, true, true));
			}
			// cœur du chignon : même ton que les rubans (×1,9 ; à 0,95 il faisait un trou sombre au milieu, vu de dos) et plus gros pour combler le centre
			// rubans qui passent par-dessus le cœur (spirale fermée : plus de creux ni de boule lisse au centre, vu de dos)
			for (let i = 0; i < 4; i++) {
				const a = (i / 4) * Math.PI * 2 + 0.4, R = (u: number, r: number, dz: number) => C0.clone().add(V(Math.cos(a + u) * r * CK, Math.sin(a + u) * r * CK, dz * CK));
				gs.push(meche([R(0, 0.2, -0.12), R(1.1, 0.12, -0.3), R(2.4, 0.04, -0.34)], 0.22 * CK, 0.16 * CK, 0.07, 2, b, 0.95 + r() * 0.1, true, true, true));
			}
			const s = new THREE.SphereGeometry(0.25 * CK, 16, 12); s.scale(1, 1, 0.9); s.translate(C0.x, C0.y, C0.z - 0.1);
			const n = s.getAttribute("position").count, col = new Float32Array(n * 3), cc = b.clone().multiplyScalar(1.85);
			for (let q = 0; q < n; q++) {col[q * 3] = cc.r; col[q * 3 + 1] = cc.g; col[q * 3 + 2] = cc.b;}
			s.setAttribute("color", new THREE.BufferAttribute(col, 3)); gs.push(s.toNonIndexed());
		}
		// (20/12/2026, duo) couche de mèches fines : frange en pointes fines au-dessus des sourcils, côtés et arrière fournis
		if (R.fines) {
			const nF = Math.round(30 * R.fines);
			for (let i = 0; i < nF; i++) {
				const az = -172 + 344 * (i + 0.5) / nF + (r() - 0.5) * 7, A = Math.abs(az);
				const y = A < 62 ? 0.3 + r() * 0.1 : A < 125 ? 0.1 + CY - r() * 0.1 : (R.dos ?? -0.42) + 0.16 - r() * 0.14;
				M(az, y, {long: (A < 62 ? 0.16 : 0.22) + r() * 0.1, dx: (r() - 0.5) * 0.26, out: A < 62 ? 0.05 : 0.12, w: (R.finesW ?? 0.19) + r() * 0.07, bombe: A < 62 ? 0.2 : 0.26});
			}
		}
		if (R.rebelles) for (let i = 0; i < R.rebelles; i++) {
			const az = [70, -96, 132, -150, 104, -64, 170, 30][i % 8] + (r() - 0.5) * 10;
			M(az, Math.abs(az) < 62 ? 0.7 : 0.25, {long: 0.26 + r() * 0.08, dx: (r() - 0.5) * 0.3, out: 0.24, w: 0.16, bombe: 0.3});
		}
		if (R.chignonHaut) {
			// chignon haut décoiffé : boucles de rubans autour d'un axe vertical, cœur du même ton, mèches qui s'échappent
			const [cy, cz, CK] = R.chignonHaut, C0 = V(0, cy, cz);
			for (let i = 0; i < 7; i++) {
				const a = (i / 7) * Math.PI * 2, P = (u: number, rr: number, h: number) => C0.clone().add(V(Math.cos(a + u) * rr * CK, h * CK, Math.sin(a + u) * rr * CK));
				gs.push(meche([P(0, 0.2, -0.2), P(0.9, 0.31, -0.06), P(1.9, 0.29, 0.1), P(2.6, 0.14, 0.2)], 0.34 * CK, 0.26 * CK, 0.08, 2, b, 0.9 + r() * 0.2, true, true, true));
			}
			for (let i = 0; i < 4; i++) {
				const a = (i / 4) * Math.PI * 2 + 0.5, P = (u: number, rr: number, h: number) => C0.clone().add(V(Math.cos(a + u) * rr * CK, h * CK, Math.sin(a + u) * rr * CK));
				gs.push(meche([P(0, 0.16, 0.16), P(1.2, 0.2, 0.26), P(2.4, 0.06, 0.3)], 0.2 * CK, 0.14 * CK, 0.06, 2, b, 0.98 + r() * 0.1, true, true, true));
			}
			const s0 = new THREE.SphereGeometry(0.29 * CK, 18, 14); s0.scale(1, 0.85, 1); s0.translate(C0.x, C0.y + 0.04 * CK, C0.z);
			const n = s0.getAttribute("position").count, col = new Float32Array(n * 3), cc = b.clone().multiplyScalar(1.85);
			for (let q = 0; q < n; q++) {col[q * 3] = cc.r; col[q * 3 + 1] = cc.g; col[q * 3 + 2] = cc.b;}
			s0.setAttribute("color", new THREE.BufferAttribute(col, 3)); gs.push(s0.toNonIndexed());
			// mèches qui s'échappent du chignon (pointes fines dans tous les sens)
			for (let i = 0; i < 6; i++) {
				const a = (i / 6) * Math.PI * 2 + r() * 0.5, p0 = C0.clone().add(V(Math.cos(a) * 0.2 * CK, 0.02 * CK, Math.sin(a) * 0.2 * CK));
				const p1 = p0.clone().add(V(Math.cos(a) * 0.17 * CK, (0.02 + r() * 0.05) * CK, Math.sin(a) * 0.17 * CK)), p2 = p1.clone().add(V(Math.cos(a + 0.5) * 0.14 * CK, (-0.16 + r() * 0.06) * CK, Math.sin(a + 0.5) * 0.14 * CK));
				gs.push(meche([p0, p1, p2], 0.18 * CK, 0.14 * CK, 0.04, 2, b, 1 + r() * 0.1, true, true, true));
			}
		}
		// mèches libres qui encadrent le visage : rubans hors du crâne, devant l'épaule (sous y −0,6 elles passent à z > 0,55)
		for (const [az, yF, w] of R.encadrent ?? []) {
			const s = Math.sign(az) || 1, A = Math.abs(az), x = (rr: number, a: number) => Math.sin(rad(a)) * rr * s, z = (rr: number, a: number) => Math.cos(rad(a)) * rr;
			const pts = [V(x(0.2, A * 0.5), 0.68, z(0.2, A * 0.5)), V(x(0.64, A * 0.9), 0.5, z(0.64, A * 0.9)), V(x(0.76, A), 0.14, z(0.76, A)), V(x(0.78, A), -0.24, z(0.78, A) + 0.04),
				V(x(0.8, A) * 0.95, -0.56, Math.max(0.44, z(0.74, A) + 0.12)), V(x(0.7, A) * 0.86, Math.max(yF, -0.7), 0.6), V(x(0.7, A) * 0.82, yF, 0.62)];
			gs.push(meche(pts, w, w * 0.8, 0.03, 2, b, 0.92 + r() * 0.16, true, true, true));
		}
		if (R.nuque) for (let i = 0; i < R.nuque; i++) {
			const az = 180 + (i - (R.nuque - 1) / 2) * 16, x = (rr: number) => Math.sin(rad(az)) * rr, z = (rr: number) => Math.cos(rad(az)) * rr;
			gs.push(meche([V(x(0.6), 0.1, z(0.6)), V(x(0.69), -0.3, z(0.69)), V(x(0.7) * 1.1, -0.62 - r() * 0.08, z(0.7) - 0.02)], 0.16, 0.12, 0.03, 2, b, 0.9 + r() * 0.1, true, true, true));
		}
		// (20/12/2026, duo) arrière couvert jusqu'au torse : rubans larges qui suivent le crâne, pointes alternées
		if (R.dosBas !== undefined) for (let i = 0; i < 13; i++) {
			const az = 110 + i * 140 / 12 + (r() - 0.5) * 4, yF = R.dosBas - (i % 2) * 0.06 - r() * 0.04, d = (rr: number, y: number) => dir(az, rr, y);
			gs.push(meche([d(0.5, 0.5), d(0.72, 0.18), d(0.76, -0.16), d(0.74, (yF - 0.16) / 2 - 0.08), d(0.72, yF)], 0.5, 0.42, 0.04, 2, b, 0.9 + r() * 0.2, true, true, true));
		}
		if (R.pointes) for (let i = 0; i < R.pointes; i++) {
			const az = r() * 360 - 180, y = -0.22 + r() * 0.5; // sur les côtés et l'arrière (plus haut, une pointe sortait du dessus en aileron)
			if (Math.abs(az) < 58 && y < 0.42) continue; // jamais devant le visage
			// pointe de mèche qui suit la chute des cheveux (vers le bas) et se décolle à peine du volume : jamais une corne radiale
			const dA = (r() - 0.5) * 30, rr = 0.7 + 0.08 * Math.max(0, y);
			gs.push(meche([dir(az, rr, y + 0.18), dir(az + dA * 0.3, rr + 0.06, y + 0.04), dir(az + dA * 0.7, rr + 0.12, y - 0.1), dir(az + dA, rr + 0.15, y - 0.24)], R.pointesW ?? 0.3, (R.pointesW ?? 0.3) * 0.67, 0.03, 2, b, 0.92 + r() * 0.18, true, true, true));
		}
		// (22/12/2026) pics dressés : au-dessus du front (vus de face) et sur le dessus, pointe vers le haut et un peu vers l'extérieur ;
		// couronne de pics vers l'arrière ; absent = rien
		if (R.herisse) {
			const n = R.herisse, HH = R.herisseH ?? 1.02;
			for (let i = 0; i < n; i++) {
				const az = -72 + (144 * i) / Math.max(1, n - 1) + (r() - 0.5) * 6, h = HH * (0.9 + r() * 0.2) - Math.abs(az) / 72 * 0.14, ev = az * 0.22;
				gs.push(meche([dir(az, 0.5, 0.5), dir(az + ev * 0.3, 0.6, 0.66), dir(az + ev * 0.7, 0.68, (0.66 + h) / 2 + 0.04), dir(az + ev, 0.74, h)], 0.34, 0.22, 0.04, 2, b, 0.92 + r() * 0.16, true, true, true));
			}
			for (let i = 0; i < Math.ceil(n * 0.7); i++) {
				const az = 100 + (160 * i) / Math.max(1, Math.ceil(n * 0.7) - 1), h = HH * 0.82 + r() * 0.08;
				gs.push(meche([dir(az, 0.4, 0.56), dir(az, 0.58, 0.68), dir(az, 0.78, (0.68 + h) / 2), dir(az, 0.96, h - 0.08)], 0.38, 0.26, 0.04, 2, b, 0.92 + r() * 0.16, true, true, true));
			}
		}
		// (24/12/2026, a63) la mèche en virgule : forme pleine dans le plan de face, épaisse à la base, pointe fine recourbée
		if (R.virgule) {
			const d = R.virgule, f = new THREE.Shape();
			f.moveTo(-0.23 * d, 0.62);
			f.bezierCurveTo(-0.18 * d, 0.84, -0.1 * d, 1.08, 0.14 * d, 1.14);
			f.bezierCurveTo(0.32 * d, 1.18, 0.48 * d, 1.12, 0.6 * d, 0.95);
			f.bezierCurveTo(0.45 * d, 1.02, 0.33 * d, 1.02, 0.23 * d, 0.96);
			f.bezierCurveTo(0.16 * d, 0.88, 0.17 * d, 0.76, 0.19 * d, 0.62);
			f.closePath();
			const g = new THREE.ExtrudeGeometry(f, {depth: 0.16, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.05, bevelSegments: 3, curveSegments: 20});
			g.translate(0, 0, -0.08);
			// la mèche s'affine vers la pointe et tourne un peu : elle garde du volume de trois quarts et de profil
			const Q = g.getAttribute("position");
			for (let i = 0; i < Q.count; i++) Q.setZ(i, Q.getZ(i) * (1 - 0.82 * Math.min(1, Math.max(0, (Q.getY(i) - 0.7) / 0.45))));
			g.rotateY(-0.42 * d); g.computeVertexNormals();
			const n = g.getAttribute("position").count, col = new Float32Array(n * 3), uv = new Float32Array(n * 2), P = g.getAttribute("position");
			for (let i = 0; i < n; i++) {col.set([b.r * 2, b.g * 2, b.b * 2], i * 3); uv.set([0.5, Math.min(1, Math.max(0, (P.getY(i) - 0.66) / 0.56))], i * 2);}
			g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
			gs.push(g);
		}
		const SOM = V(0.04, 0.68, -0.12), E = R.epi ?? 1;
		if (E > 0) for (const [dx, dz, h, w] of [[0.04, -0.16, 0.3, 0.2], [0.17, -0.08, 0.22, 0.17], [-0.12, -0.12, 0.2, 0.15]] as [number, number, number, number][]) {
			const p0 = SOM.clone(), p1 = SOM.clone().add(V(dx * 0.4, h * 0.6 * E, dz * 0.3)), p2 = SOM.clone().add(V(dx, h * E, dz));
			gs.push(meche([p0, p1, p2], w, w * 0.85, 0.05, 2, b2, 1.02, true, true, true));
		}
	} else if (style === "pics") {
		gs = calotte(b, 1.2, 2.1);
		for (let i = 0; i < 12; i++) {const az = i * 30 + 8; gs.push(drapee(b, az, Math.abs(az - 180) > 110 ? 0.27 + r() * 0.08 : -0.12 - r() * 0.2, {flick: 0.07, w: 0.26, tw: (r() - 0.5) * 20, k: k(), lobes: 2}));}
		// pics dressés sur le dessus et petite frange en pointes
		for (let i = 0; i < 9; i++) {const az = i * 40 + r() * 20; gs.push(pic(b, az, 0.12, 0.66, 0.42 + r() * 0.16, 0.9 + r() * 0.12, 0.26, k() * 1.08, (r() - 0.5) * 40));}
		for (const az of [-40, -18, 6, 28, 46]) gs.push(pic(b, az, 0.55, 0.52, 0.74, 0.2 + r() * 0.08, 0.2, k(), (r() - 0.5) * 16));
	} else if (style === "longue" || style === "chignon" || style === "carre") {
		gs = calotte(b, 1.2, 2.5);
		const bas = style === "longue" ? -1.35 : style === "carre" ? -0.62 : -0.5;
		for (const s of [-1, 1]) {
			for (const [az, y, kk] of [[62, bas * 0.92, 1], [88, bas, 0.95], [114, bas, 1.02], [140, bas * 1.03, 0.95], [166, bas * 1.05, 1]] as [number, number, number][]) gs.push(tombante(b, az * s, y, {k: kk * k(), w: 0.34}));
			// rideau de frange : raie au milieu, deux mèches qui encadrent le visage (plus claires)
			gs.push(drapee(b, 24 * s, 0.2, {tw: 38 * s, w: 0.3, k: k()}));
			gs.push(tombante(b2, 46 * s, style === "longue" ? -1.05 : -0.78, {w: 0.2, k: couleur2 ? 1.05 : 1.12, tw: -4 * s, lobes: 2}));
		}
		gs.push(tombante(b, 180, bas * 1.05, {w: 0.36, k: 0.96}));
		if (style === "chignon") {
			const s = new THREE.SphereGeometry(0.3, 16, 12).toNonIndexed(); s.scale(1.05, 0.95, 0.95); s.translate(0, 0.2, -0.78); 
			const n = s.getAttribute("position").count, col = new Float32Array(n * 3);
			for (let i = 0; i < n; i++) {const c = b.clone().multiplyScalar(0.8 + 0.25 * Math.abs(Math.sin(i * 0.37))); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;}
			s.setAttribute("color", new THREE.BufferAttribute(col, 3)); gs.push(s);
		}
	} else if (style === "court") {
		gs = calotte(b, 1.3, 2.0);
		for (let i = 0; i < 12; i++) {const az = i * 30; gs.push(drapee(b, az, Math.abs(az - 180) > 105 ? 0.3 : 0.02 - r() * 0.1, {w: 0.3, k: k(), lobes: 2, ep: 0.07}));}
	} else if (style === "boucles") {
		gs = calotte(b, 1.3, 2.1);
		for (let i = 0; i < 46; i++) {
			const az = r() * 360, el = r(), y = 0.86 - el * 0.95;
			if (Math.abs(((az + 180) % 360) - 180) < 62 && y < 0.3) continue;
			const s = new THREE.IcosahedronGeometry(0.17 + r() * 0.07, 1); s.computeVertexNormals(); const rr = 0.3 + 0.44 * Math.sin(Math.min(1, el * 1.4) * Math.PI / 2);
			s.translate(Math.sin(rad(az)) * rr, y, Math.cos(rad(az)) * rr); 
			const n = s.getAttribute("position").count, col = new Float32Array(n * 3), c = b.clone().multiplyScalar(0.75 + r() * 0.5);
			for (let j = 0; j < n; j++) {col[j * 3] = c.r; col[j * 3 + 1] = c.g; col[j * 3 + 2] = c.b;}
			s.setAttribute("color", new THREE.BufferAttribute(col, 3)); gs.push(s);
		}
	}
	geo = mergeGeometries(gs.map((g) => (g.index ? g.toNonIndexed() : g)), false)!;
	cacheGeo.set(cle, geo);
	return geo;
};

// ================================================================ COUPES LISSES ET TEXTURÉES (16/12/2026)
// Retour de Sacha : trop de figurants avec la coupe de Côme. Coupes « occidentales » lisses (garçons), texturées (peaux foncées) et
// coupes de filles, construites autrement que les `anime*` : une COQUE posée sur la tête (de la ligne d'implantation au sommet, à
// distance réglable de la vraie surface de la tête R6), puis des LAMES (rubans lisses à arête centrale, largeur constante, pointe
// courte) qui suivent la surface d'un point à un autre. La surface est celle de la tête (cylindre à congés, `sdfTete`) : rien ne perce.
export const COUPES_LISSES = ["raieCote", "raieMilieu", "courtNet", "miLongs", "bol", "afroCourt", "fonduTexture", "longsLisses", "couettes", "carreFrange", "tresses", "chignonTire", "chignonBas"] as const;
export type CoifLisse = typeof COUPES_LISSES[number];
/** Coupes rendues avec le matériau doux (`matCheveuxDoux`) : `blond`, `anime*` et les coupes lisses. */
export const coiffureDouce = (c: Coif) => c === "blond" || c.startsWith("anime") || (COUPES_LISSES as readonly string[]).includes(c);

const HY = 0.03, HS = 0.99; // la maille des cheveux est posée à y + 0,03 et réduite à 0,99 en largeur (Perso4)
/** Distance signée à la tête R6 (rayon 0,6, hauteur 1,2, congés de 0,3). */
const sdfTete = (x: number, y: number, z: number) => {
	const q = Math.hypot(x, z) - 0.3, h = Math.abs(y) - 0.3;
	return Math.min(Math.max(q, h), 0) + Math.hypot(Math.max(q, 0), Math.max(h, 0)) - 0.3;
};
/** Direction (azimut, élévation en degrés ; az 0 = visage, 90 = côté +x). */
const AE = (az: number, el: number) => V(Math.sin(rad(az)) * Math.cos(rad(el)), Math.sin(rad(el)), Math.cos(rad(az)) * Math.cos(rad(el)));
/** Point à `off` de la surface de la tête dans la direction `d`, dans le repère de la maille des cheveux. */
const surf = (d: THREE.Vector3, off: number) => {
	const u = d.clone().normalize();
	let a = 0, b = 2;
	for (let i = 0; i < 28; i++) {const m = (a + b) / 2; if (sdfTete(u.x * m, u.y * m, u.z * m) < off) a = m; else b = m;}
	return V(u.x * a / HS, u.y * a - HY, u.z * a / HS);
};
const lisse = (t: number) => t * t * (3 - 2 * t);
const colorer = (g: THREE.BufferGeometry, c: THREE.Color) => {
	const n = g.getAttribute("position").count, col = new Float32Array(n * 3);
	for (let q = 0; q < n; q++) {col[q * 3] = c.r; col[q * 3 + 1] = c.g; col[q * 3 + 2] = c.b;}
	g.setAttribute("color", new THREE.BufferAttribute(col, 3));
	return g;
};
/** Lame : ruban lisse à arête centrale, largeur `w` → `w1`, pointe sur la dernière fraction `pointe` (pas de bout rond). */
let nLame = 0;
const lame = (pts: THREE.Vector3[], w: number, base: THREE.Color, o: {w1?: number; ep?: number; pointe?: number; k?: number; net?: boolean; doux?: boolean} = {}) => {
	// chaque lame ne prend qu'une tranche de la texture de stries (une ou deux bandes douces, pas des côtes serrées) ;
	// `net` : tranche très fine, la mèche est d'un seul ton (pas de stries ni d'effet paille)
	const u0 = o.net ? 0.3 : ((nLame++ * 0.37) % 0.75), du = o.net ? 0.02 : 0.22; // `net` : même tranche pour toutes les mèches (aucune bande de ton différent)
	const courbe = new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.5);
	const N = Math.max(10, pts.length * 2), M = 5, P = o.pointe ?? 0.28, ep = o.ep ?? 0.035, k = o.k ?? 1, w1 = o.w1 ?? w * 0.9;
	const pos: number[] = [], col: number[] = [], uv: number[] = [], idx: number[] = [];
	const c = new THREE.Color(), U = [0.04, 0.5, 0.96, 0.9, 0.1];
	const prof: [number, number][] = [[-0.5, 0.3], [0.04, 0.75], [0.5, 0.32], [0.44, -0.4], [-0.44, -0.4]]; // arête douce : larges mèches lisses, pas de côtes
	for (let i = 0; i <= N; i++) {
		const t = i / N, p = courbe.getPoint(t), tan = courbe.getTangent(t).normalize();
		const up = V(p.x, p.y * 0.5, p.z).normalize();
		const cote = new THREE.Vector3().crossVectors(tan, up).normalize();
		const nrm = new THREE.Vector3().crossVectors(cote, tan).normalize();
		const f = t < 1 - P ? 1 : Math.max(0.02, Math.pow((1 - t) / P, o.doux ? 0.5 : 0.85)); // `doux` : pointe en ogive (bout net, pas en dent de scie)
		const ww = (w + (w1 - w) * t) * f, e = ep * (0.45 + 0.55 * f);
		prof.forEach(([sx, sy], j) => {
			const q = p.clone().addScaledVector(cote, sx * ww).addScaledVector(nrm, e * sy);
			pos.push(q.x, q.y, q.z);
			c.copy(base).multiplyScalar(2.0 * k * (0.92 + 0.08 * Math.min(1, t / 0.3)) * (j >= 3 ? 0.8 : 1));
			col.push(c.r, c.g, c.b); uv.push(u0 + U[j] * du, t);
		});
	}
	for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
		const a = i * M + j, b = i * M + ((j + 1) % M), d = (i + 1) * M + j, f = (i + 1) * M + ((j + 1) % M);
		idx.push(a, b, d, b, f, d);
	}
	const g = new THREE.BufferGeometry();
	g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
	g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
	g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
	g.setIndex(idx); g.computeVertexNormals();
	// normales du dessus tirées vers la normale de la masse (vers l'extérieur de la tête) : les mèches se fondent en un volume
	// lisse qui prend la lumière d'un seul tenant ; seuls la silhouette et les pointes les détachent
	const nr = g.getAttribute("normal") as THREE.BufferAttribute, n = new THREE.Vector3(), o2 = new THREE.Vector3();
	for (let q = 0; q < nr.count; q++) {
		if (q % M >= 3) continue;
		o2.set(pos[q * 3], pos[q * 3 + 1] * 0.6, pos[q * 3 + 2]).normalize();
		n.set(nr.getX(q), nr.getY(q), nr.getZ(q)).lerp(o2, 0.7).normalize(); nr.setXYZ(q, n.x, n.y, n.z);
	}
	return g.toNonIndexed();
};
type Brin = {de: THREE.Vector3; a: THREE.Vector3; via?: THREE.Vector3; oa?: number; ob?: number; bombe?: number; w?: number; w1?: number; pointe?: number; k?: number; ep?: number; net?: boolean; doux?: boolean;
	/** points libres (repère de la tête) ajoutés après la fin posée sur la tête : cheveux qui pendent */
	puis?: [number, number, number][]};
/** Mèche posée : de la direction `de` à `a` (par `via`), collée à la surface de la tête à `oa` → `ob`, gonflée de `bombe` au milieu. */
const brin = (base: THREE.Color, b: Brin) => {
	const ctrl = b.via ? [b.de, b.via, b.a] : [b.de, b.a], n = 10, pts: THREE.Vector3[] = [];
	const oa = b.oa ?? 0.04, ob = b.ob ?? 0.04, bo = b.bombe ?? 0.04;
	for (let i = 0; i <= n; i++) {
		const t = i / n, s = t * (ctrl.length - 1), k0 = Math.min(ctrl.length - 2, Math.floor(s)), f = s - k0;
		const d = ctrl[k0].clone().normalize().lerp(ctrl[k0 + 1].clone().normalize(), f);
		pts.push(surf(d, oa + (ob - oa) * t + bo * Math.sin(Math.PI * t)));
	}
	for (const p of b.puis ?? []) pts.push(V(p[0] / HS, p[1] - HY, p[2] / HS));
	return lame(pts, b.w ?? 0.34, base, {w1: b.w1, ep: b.ep, pointe: b.pointe ?? (b.puis ? 0.2 : 0.3), k: b.k, net: b.net, doux: b.doux});
};
/** Ligne d'implantation symétrique : élévation (degrés) en fonction de |azimut|, interpolée entre les points donnés. */
const ligne = (pts: [number, number][]) => (az: number) => {
	const a = Math.abs(((az + 540) % 360) - 180);
	for (let i = 1; i < pts.length; i++) if (a <= pts[i][0]) {const [a0, e0] = pts[i - 1], [a1, e1] = pts[i]; return e0 + (e1 - e0) * (a - a0) / (a1 - a0);}
	return pts[pts.length - 1][1];
};
/** Bosses douces (somme de sinus) pour les cheveux texturés : valeur ≈ −1…1. */
const bosses = (d: THREE.Vector3, f: number, ph: number) =>
	(Math.sin(d.x * f + ph) * Math.sin(d.y * f * 1.1 + ph * 2.3) * Math.sin(d.z * f * 0.9 + ph * 0.7) * 1.6
	+ Math.sin(d.x * f * 2.1 + d.z * f * 0.7 + ph * 4.1) * Math.sin(d.y * f * 1.9 - ph) * 0.8) * 0.6;
/** Coque : surface de cheveux de la ligne d'implantation `hl(az)` jusqu'au sommet, à `off(az, el, s)` de la tête
 *  (s = 0 sur la ligne, 1 au sommet), teinte × `kf`. Normales lissées, couture de l'arrière recousue. */
const coque = (base: THREE.Color, hl: (az: number) => number, off: (az: number, el: number, s: number, d: THREE.Vector3) => number,
	kf: (az: number, el: number, s: number) => number = () => 0.8, nA = 96, nS = 30, uvFixe = false) => {
	const pos: number[] = [], col: number[] = [], uv: number[] = [], idx: number[] = [];
	const c = new THREE.Color();
	for (let i = 0; i <= nA; i++) {
		const az = -180 + (360 * i) / nA, e0 = hl(az);
		for (let j = 0; j <= nS; j++) {
			const s = j / nS, el = e0 + (89.6 - e0) * (1 - Math.pow(1 - s, 1.25)), d = AE(az, el);
			const p = surf(d, off(az, el, s, d));
			pos.push(p.x, p.y, p.z);
			c.copy(base).multiplyScalar(2.0 * kf(az, el, s)); col.push(c.r, c.g, c.b);
			uv.push(uvFixe ? 0.3 : i / nA, uvFixe ? 0.5 : 0.15 + 0.7 * (1 - s));
		}
	}
	const L = nS + 1;
	for (let i = 0; i < nA; i++) for (let j = 0; j < nS; j++) {const a = i * L + j, b = (i + 1) * L + j; idx.push(a, b, a + 1, b, b + 1, a + 1);}
	const g = new THREE.BufferGeometry();
	g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
	g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
	g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
	g.setIndex(idx); g.computeVertexNormals();
	const nr = g.getAttribute("normal") as THREE.BufferAttribute;
	for (let j = 0; j <= nS; j++) {
		const a = j, b = nA * L + j, m = V(nr.getX(a) + nr.getX(b), nr.getY(a) + nr.getY(b), nr.getZ(a) + nr.getZ(b)).normalize();
		nr.setXYZ(a, m.x, m.y, m.z); nr.setXYZ(b, m.x, m.y, m.z);
	}
	return g.toNonIndexed();
};
/** Point du dessus de la tête (x, z), pour placer une raie ou un sommet : renvoie une direction. */
const dessus = (x: number, z: number, y = 0.6) => V(x, y, z).normalize();
// le visage peint couvre ±70° : les côtés restent au-dessus de la hauteur des yeux jusqu'à 95°, puis la ligne descend vers la nuque
const H_GARCON: [number, number][] = [[0, 33], [40, 30], [60, 22], [78, 12], [84, 0], [91, -1], [98, 6], [120, -4], [150, -22], [180, -30]]; // pattes à 82-92°
// `chignonBas` : bandeaux sur les tempes (jusqu'au haut de l'oreille), puis une fine bande qui suit le bord d'un chapeau ; l'arrière
// descend en languette étroite vers le chignon (aucun aplat sur la joue ni la nuque)
const H_CHIGNON_BAS: [number, number][] = [[0, 30], [50, 24], [66, 10], [80, 0], [96, 8], [130, 14], [158, 10], [172, -8], [180, -20]];
const H_FILLE: [number, number][] = [[0, 33], [40, 30], [60, 22], [78, 12], [96, 2], [120, -10], [150, -26], [180, -34]];

const coupeLisse = (style: CoifLisse, b: THREE.Color, b2: THREE.Color, r: () => number): THREE.BufferGeometry[] => {
	const gs: THREE.BufferGeometry[] = [];
	const k = () => 0.92 + r() * 0.16;
	const B = (o: Brin) => gs.push(brin(b, {k: k(), ...o}));
	if (style === "raieCote") {
		// raie sur le côté (x = −0,26), mèche plaquée balayée vers l'autre côté, petit côté couché net, nuque propre
		gs.push(coque(b, ligne(H_GARCON), (_a, _e, s) => 0.022 + 0.02 * lisse(Math.min(1, s * 3))));
		const px = -0.26;
		// grand côté : balayé par-dessus la tête ; l'avant forme une mèche qui couvre le haut du front sans toucher les sourcils
		([[0.46, 22, 29, 0.46], [0.36, 42, 26, 0.48], [0.24, 62, 20, 0.5], [0.1, 82, 12, 0.5], [-0.04, 102, 3, 0.5], [-0.18, 124, -8, 0.5], [-0.3, 148, -22, 0.5]] as [number, number, number, number][])
			.forEach(([z, az, el, w]) => B({de: dessus(px + 0.04, z), a: AE(az, el), oa: 0.045, ob: 0.03, bombe: 0.07, w}));
		// seconde couche de l'avant (volume de la mèche, pointe qui retombe sur le front)
		B({de: dessus(px + 0.06, 0.44), a: AE(8, 31), oa: 0.06, ob: 0.04, bombe: 0.09, w: 0.4, pointe: 0.35});
		B({de: dessus(px + 0.1, 0.3), a: AE(34, 27), oa: 0.07, ob: 0.04, bombe: 0.1, w: 0.4});
		// petit côté : couché vers le bas, plaqué
		([[0.4, -36, 28], [0.24, -60, 20], [0.08, -82, 11], [-0.08, -104, 1], [-0.22, -128, -10]] as [number, number, number][])
			.forEach(([z, az, el]) => B({de: dessus(px - 0.02, z), a: AE(az, el), oa: 0.035, ob: 0.028, bombe: 0.025, w: 0.4}));
		// arrière : du sommet vers la nuque
		for (const az of [150, 166, 182, 198, 214]) B({de: dessus(-0.1, -0.3), a: AE(az, -30), oa: 0.04, ob: 0.028, bombe: 0.03, w: 0.46, pointe: 0.22});
	} else if (style === "courtNet") {
		// coupe courte nette : dessus un peu plus long, peigné vers l'avant avec une petite houppe ; côtés et nuque dégradés (plus ras, plus sombres)
		const hl = ligne([[0, 35], [40, 32], [60, 23], [78, 13], [84, 2], [91, 1], [98, 7], [120, -2], [150, -20], [180, -28]]);
		gs.push(coque(b, hl, (_a, el, s) => 0.018 + 0.05 * lisse(Math.min(1, Math.max(0, (el - 8) / 30))) * Math.min(1, s * 4),
			(_a, el) => 0.62 + 0.2 * lisse(Math.min(1, Math.max(0, (el - 0) / 30)))));
		for (const [az, el, x] of [[-40, 34, -0.18], [-22, 36, -0.08], [-4, 37, 0.02], [14, 36, 0.1], [32, 34, 0.18], [48, 30, 0.24], [-56, 30, -0.24]] as [number, number, number][])
			B({de: dessus(x * 0.6, -0.3), a: AE(az, el), oa: 0.05, ob: 0.075, bombe: 0.04, w: 0.36, pointe: 0.32});
		for (const az of [-70, -90, 70, 90, 120, -120, 150, -150, 180]) B({de: dessus(0, -0.15), a: AE(az, 22), oa: 0.05, ob: 0.04, bombe: 0.025, w: 0.38, pointe: 0.3});
	} else if (style === "raieMilieu") {
		// « middle part » (coupe garçon façon anime / K-pop) : raie au milieu, deux rideaux lisses qui retombent de chaque côté du front
		// jusqu'aux tempes, dessus gonflé, côtés et nuque plus courts (plus ras et plus sombres).
		// v3 (16/12/2026, retour de Sacha : de profil le dessus dépassait, de dos zones inégales sur le crâne) : le volume du dessus et de
		// l'arrière est porté par la COQUE (épaisse et d'un seul ton), les mèches restent basses (gonflement ≤ 0,05) et toutes du même ton
		const hl = ligne([[0, 34], [40, 31], [60, 22], [78, 13], [84, 2], [91, 1], [98, 7], [120, -2], [150, -20], [180, -28]]);
		const haut = (el: number) => lisse(Math.min(1, Math.max(0, (el - 6) / 30)));
		// raie = léger sillon de la coque sur le devant du crâne (x ≈ 0, z > 0) ; ton clair partout, qui fonce un peu vers la nuque
		gs.push(coque(b, hl, (_a, el, s, d) => (0.018 + 0.06 * haut(el) * Math.min(1, s * 4)) * (1 - 0.35 * Math.exp(-Math.pow(d.x / 0.09, 2)) * lisse(Math.min(1, Math.max(0, (d.z - 0.2) / 0.3)))),
			(_a, el) => 0.88 - 0.24 * (1 - lisse(Math.min(1, Math.max(0, (el + 28) / 44)))), 96, 30, true)); // uvFixe : même tranche de stries que les mèches `net`
		for (const s of [-1, 1]) {
			// racines étroites (w → w1) : à plat sur le sommet, aucun bord de ruban ne dépasse de profil
			// rideaux : partent de la raie, s'écartent en arc sur le front, pointes aux tempes (le milieu du front reste dégagé en V)
			([[0.44, 16, 24, 0.42], [0.38, 30, 18, 0.46], [0.3, 46, 13, 0.48], [0.2, 60, 4, 0.48], [0.1, 72, -4, 0.46]] as [number, number, number, number][])
				.forEach(([z, az, el, w]) => B({de: dessus(0.03 * s, z), a: AE(az * s, el), oa: 0.012, ob: 0.042, bombe: 0.025, w: 0.2, w1: w, pointe: 0.34, net: true, k: 0.93}));
			// dessus : de la raie vers le côté, au-dessus de l'oreille (côtés courts dessous)
			([[0.02, 86, 12], [-0.12, 106, 8], [-0.24, 130, 0]] as [number, number, number][])
				.forEach(([z, az, el]) => B({de: dessus(0.03 * s, z), a: AE(az * s, el), oa: 0.012, ob: 0.042, bombe: 0.025, w: 0.22, w1: 0.52, pointe: 0.22, net: true, k: 0.93}));
		}
		// arrière : éventail régulier de mèches basses, toutes du même ton, racines enfouies sous la coque derrière le sommet
		for (let az = 132; az <= 228; az += 16) B({de: dessus(0, -0.06), a: AE(az, -18), oa: 0.03, ob: 0.03, bombe: 0.035, w: 0.5, pointe: 0.22, net: true, k: 0.93});
		nLame += 23; // les mèches `net` ne font plus tourner le compteur de tons : on garde la suite des autres coupes (nombre de lames de la v2)
	} else if (style === "miLongs") {
		// cheveux mi-longs lisses (v3, 16/12/2026) : raie décalée, deux rideaux par côté, côtés et arrière qui tombent jusqu'à la mâchoire.
		// Retour de Sacha : le bas faisait des dents de scie → bas net et régulier : deux couches de mèches larges qui se chevauchent
		// (la couche du dessous comble les creux entre les pointes), toutes coupées à la même hauteur (ligne douce de la mâchoire à la
		// nuque), pointes en ogive courtes (`doux`), même ton partout
		gs.push(coque(b, ligne(H_GARCON), (_a, _e, s) => 0.025 + 0.03 * lisse(Math.min(1, s * 3)), () => 0.86));
		const px = -0.14, bas = (az: number) => -0.45 - 0.06 * Math.pow(Math.abs(az) / 180, 2);
		for (const s of [-1, 1]) {
			([[0.44, 28, 27], [0.34, 50, 17]] as [number, number, number][])
				.forEach(([z, az, el]) => B({de: dessus(px + 0.03 * s, z), a: AE(az * s, el), oa: 0.06, ob: 0.05, bombe: 0.08, w: 0.5, pointe: 0.3, net: true, k: 0.92}));
			// couche du dessous (décalée d'une demi-mèche, plus courte et rentrée : elle comble les creux entre les pointes), puis couche du dessus :
			// peu de mèches larges, pointes en ogive régulières
			for (const [az0, couche] of [[90, 0], [114, 0], [138, 0], [162, 0], [78, 1], [102, 1], [126, 1], [150, 1]] as [number, number][]) {
				const az = az0 * s, o = couche ? 0.075 : 0.05, p = surf(AE(az, -12), o), y1 = bas(az) + (couche ? 0 : 0.07), e = couche ? 1.07 : 1.04;
				B({de: dessus(px + 0.03 * s, 0.24 - (az0 - 78) * 0.0045), a: AE(az, -12), oa: 0.05, ob: o, bombe: couche ? 0.08 : 0.06, w: 0.68, w1: 0.66, pointe: 0.2, net: true, doux: true, k: 0.92,
					puis: [[p.x * e, -0.3, p.z * e], [p.x * (e - 0.035), y1, p.z * (e - 0.035)]]});
			}
		}
		{const p = surf(AE(180, -12), 0.075); B({de: dessus(px * 0.5, -0.2), a: AE(180, -12), oa: 0.05, ob: 0.075, bombe: 0.08, w: 0.68, w1: 0.66, pointe: 0.2, net: true, doux: true, k: 0.92,
			puis: [[p.x * 1.07, -0.3, p.z * 1.07], [p.x * 1.035, bas(180), p.z * 1.035]]});}
		nLame += 15; // idem (v2 : 15 lames)
	} else if (style === "bol") {
		// coupe au bol : tout part du sommet, frange droite au-dessus des sourcils, bord net à mi-tête, nuque rasée dessous
		gs.push(coque(b, ligne(H_GARCON), (_a, el, s) => 0.02 + 0.03 * lisse(Math.min(1, Math.max(0, (el + 6) / 20))) * Math.min(1, s * 5),
			(_a, el) => 0.3 + 0.42 * lisse(Math.min(1, Math.max(0, (el + 6) / 20)))));
		const bord = ligne([[0, 27], [40, 25], [70, 18], [100, 12], [140, 6], [180, 4]]);
		for (let az = -180; az < 180; az += 18) {
			const el = bord(az), avant = Math.abs(az) < 60;
			B({de: dessus(0, -0.05), a: AE(az, el), oa: 0.05, ob: 0.085, bombe: 0.09, w: avant ? 0.44 : 0.5, w1: avant ? 0.4 : 0.48, pointe: 0.1});
		}
	} else if (style === "afroCourt") {
		// afro court arrondi : volume régulier, ligne d'implantation nette, surface en petites bosses (frisure), sans mèches ni boudins
		const hl = ligne([[0, 31], [40, 28], [60, 20], [78, 10], [84, -1], [91, -2], [98, 4], [120, -6], [150, -24], [180, -32]]);
		gs.push(coque(b, hl, (az, el, s, d) => 0.02 + (0.17 + 0.05 * lisse(Math.max(0, (el - 10) / 70)) - 0.04 * Math.max(0, Math.cos(rad(az))) * (1 - s)) * lisse(Math.min(1, s * 3.2))
			+ 0.026 * bosses(d, 30, 1.3) * Math.min(1, s * 4),
			(_a, _e, s) => 0.78 + 0.08 * Math.min(1, s * 2), 128, 40, true));
	} else if (style === "fonduTexture") {
		// coupe courte texturée en fondu : dessus en petites bosses, côtés et nuque rasés (plus sombres et collés), contour net au front
		const hl = ligne([[0, 34], [30, 33], [48, 29], [62, 15], [84, 11], [110, 9], [140, 6], [180, 3]]);   // ligne d'implantation horizontale au-dessus de la nuque, tempes nettes au-dessus des oreilles
		gs.push(coque(b, hl, (_a, el, s, d) => {
			const dessusT = lisse(Math.min(1, Math.max(0, (el - 12) / 22)));
			return 0.016 + (0.08 + 0.024 * bosses(d, 40, 2.1)) * dessusT * Math.min(1, s * 5);
		}, (_a, el) => 0.5 + 0.42 * lisse(Math.min(1, Math.max(0, (el - 4) / 26))), 128, 40, true));
	} else if (style === "longsLisses") {
		// longs cheveux lisses détachés : raie sur le côté (x = +0,2), mèche longue balayée, deux mèches devant les épaules, le reste dans le dos
		gs.push(coque(b, ligne(H_FILLE), (_a, _e, s) => 0.025 + 0.03 * lisse(Math.min(1, s * 3))));
		const px = 0.2;
		// mèche balayée sur le front (grand côté) et petit côté
		B({de: dessus(px, 0.44), a: AE(-26, 26), via: AE(-4, 40), oa: 0.05, ob: 0.05, bombe: 0.06, w: 0.44, pointe: 0.4});
		B({de: dessus(px - 0.04, 0.3), a: AE(-58, 20), oa: 0.06, ob: 0.05, bombe: 0.07, w: 0.48});
		B({de: dessus(px + 0.02, 0.42), a: AE(32, 26), oa: 0.045, ob: 0.045, bombe: 0.04, w: 0.36, pointe: 0.4});
		for (const s of [-1, 1]) {
			// mèches devant les épaules : encadrent le visage puis descendent sur la poitrine
			const p0 = surf(AE(76 * s, 4), 0.06);
			B({de: dessus(px, 0.3), a: AE(76 * s, 4), oa: 0.05, ob: 0.06, bombe: 0.07, w: 0.46, w1: 0.42,
				puis: [[p0.x * 1.08, -0.36, p0.z + 0.12], [0.68 * s, -0.66, 0.58], [0.64 * s, -1.0, 0.6], [0.6 * s, -1.18, 0.6]]});
			// côtés : tombent puis passent derrière les épaules
			for (const [az, dx] of [[86, 0.0], [104, 0.04], [124, 0.0]] as [number, number][]) {
				const p = surf(AE(az * s, -22), 0.06);
				B({de: dessus(px, 0.1), a: AE(az * s, -22), oa: 0.05, ob: 0.06, bombe: 0.08, w: 0.5, w1: 0.46, pointe: 0.14,
					puis: [[p.x * 1.05, -0.48, -0.42], [(0.64 + dx) * s, -0.8, -0.66], [(0.58 + dx) * s, -1.5, -0.68]]});
			}
		}
		for (const az of [140, 152, 164, 176, 188, 200, 212, 224]) {
			const p = surf(AE(az, -30), 0.05), x = p.x * 1.05;
			B({de: dessus(px * 0.5, -0.1), a: AE(az, -30), oa: 0.05, ob: 0.05, bombe: 0.07, w: 0.5, w1: 0.48, pointe: 0.14, puis: [[x, -0.66, -0.72], [x * 0.95, -1.5 - 0.06 * Math.cos(az * 0.7), -0.7]]});
		}
	} else if (style === "couettes") {
		// deux couettes basses nouées derrière les oreilles, frange légère et effilée
		gs.push(coque(b, ligne(H_FILLE), (_a, _e, s) => 0.025 + 0.025 * lisse(Math.min(1, s * 3))));
		([[-44, 27, -0.1], [-26, 25, 0.06], [-8, 27, -0.08], [10, 25, 0.08], [28, 27, -0.06], [44, 28, 0.1]] as [number, number, number][])
			.forEach(([az, el, x]) => B({de: dessus(x, 0.1), a: AE(az, el), oa: 0.05, ob: 0.05, bombe: 0.06, w: 0.44, pointe: 0.3}));
		for (const s of [-1, 1]) {
			const N0 = surf(AE(112 * s, -8), 0.07);
			// cheveux tirés vers le nœud
			for (const [x, z] of [[0.18, 0.3], [0.2, 0.05], [0.16, -0.2], [0.06, -0.4]] as [number, number][])
				B({de: dessus(x * s, z), a: AE(112 * s, -4), oa: 0.045, ob: 0.06, bombe: 0.04, w: 0.42, pointe: 0.12});
			B({de: AE(150 * s, -34), a: AE(118 * s, -10), oa: 0.035, ob: 0.06, bombe: 0.02, w: 0.42, pointe: 0.12});
			// la couette : rubans qui partent du nœud, descendent derrière l'épaule en s'évasant
			for (const [dx, dz, w, ly] of [[0, 0, 0.34, -1.05], [0.08, -0.1, 0.3, -0.95], [-0.08, 0.06, 0.28, -0.98], [0.04, 0.12, 0.26, -0.88], [-0.04, -0.16, 0.28, -0.9]] as [number, number, number, number][]) {
				const p0 = N0.clone(), p1 = V(N0.x + (0.12 + dx) * s, N0.y - 0.16, N0.z - 0.1 + dz), p2 = V(N0.x + (0.16 + dx) * s, -0.52, -0.5 + dz * 0.6), p3 = V(N0.x + (0.12 + dx * 1.6) * s, ly, -0.62 + dz * 0.5);
				gs.push(lame([p0, p1, p2, p3], w, b, {w1: w * 1.1, pointe: 0.32, k: k()}));
			}
			const nd = new THREE.TorusGeometry(0.075, 0.035, 8, 16); nd.rotateY(rad(90 * s)); nd.rotateZ(rad(-30 * s)); nd.translate(N0.x + 0.02 * s, N0.y - 0.02, N0.z - 0.03);
			gs.push(colorer(nd.toNonIndexed(), b2.clone().multiplyScalar(0.7)));
		}
		for (const az of [150, 170, 190, 210]) B({de: dessus(0, -0.2), a: AE(az, -36), oa: 0.035, ob: 0.03, bombe: 0.03, w: 0.46, pointe: 0.2});
	} else if (style === "carreFrange") {
		// carré court à frange droite : frange épaisse au-dessus des sourcils, côtés et arrière à hauteur du menton, pointes rentrées
		gs.push(coque(b, ligne(H_FILLE), (_a, _e, s) => 0.025 + 0.035 * lisse(Math.min(1, s * 3))));
		const S0 = dessus(0, -0.1);
		for (let az = -50; az <= 50; az += 12.5) B({de: S0, a: AE(az, 25 - Math.abs(az) * 0.05), oa: 0.06, ob: 0.075, bombe: 0.08, w: 0.42, w1: 0.4, pointe: 0.1});
		for (const s of [-1, 1]) for (const [az, w] of [[86, 0.46], [102, 0.5], [118, 0.5], [134, 0.5], [148, 0.5]] as [number, number][]) {
			const p = surf(AE(az * s, -4), 0.09);
			B({de: S0, a: AE(az * s, -4), oa: 0.06, ob: 0.09, bombe: 0.1, w, w1: w * 0.95, pointe: 0.1, puis: [[p.x * 1.06, -0.34, p.z * 1.06], [p.x * 0.98, -0.46, p.z * 0.98]]});
		}
		for (const az of [156, 172, 188, 204]) {
			const p = surf(AE(az, -24), 0.08);
			B({de: S0, a: AE(az, -24), oa: 0.06, ob: 0.08, bombe: 0.09, w: 0.5, pointe: 0.1, puis: [[p.x * 1.05, -0.4, p.z * 1.05], [p.x * 0.98, -0.5, p.z * 0.98]]});
		}
	} else if (style === "tresses") {
		// (19/12/2026, Céleste de « La corde de lettres ») raie au milieu, cheveux tirés en deux bandeaux lisses vers deux nœuds bas
		// derrière les oreilles (AE(±114°, −16°)) ; les tresses elles-mêmes sont posées à part (TresseVivante, AccessoiresCorde.tsx)
		gs.push(coque(b, ligne(H_FILLE), (_a, _e, s) => 0.025 + 0.025 * lisse(Math.min(1, s * 3))));
		for (const s of [-1, 1]) {
			// bandeaux : de la raie vers le nœud, en passant au-dessus de la tempe (le front reste dégagé)
			([[0.44, 40, 32, 0.38], [0.3, 58, 28, 0.42], [0.14, 78, 22, 0.44], [-0.02, 96, 12, 0.46], [-0.18, 110, 2, 0.44], [-0.34, 128, -10, 0.44]] as [number, number, number, number][])
				.forEach(([z, az, el, w]) => B({de: dessus(0.03 * s, z), via: AE(az * s, el), a: AE(114 * s, -16), oa: 0.04, ob: 0.06, bombe: 0.03, w, pointe: 0.12}));
			// nuque : de l'arrière du sommet vers le nœud
			for (const az of [150, 170]) B({de: dessus(0.02 * s, -0.3), via: AE(az * s, -10), a: AE(116 * s, -18), oa: 0.04, ob: 0.06, bombe: 0.04, w: 0.44, pointe: 0.15});
			// élastique du nœud
			const N0 = surf(AE(114 * s, -16), 0.07);
			const nd = new THREE.TorusGeometry(0.085, 0.04, 8, 16); nd.rotateY(rad(90 * s)); nd.rotateZ(rad(-20 * s)); nd.translate(N0.x, N0.y, N0.z);
			gs.push(colorer(nd.toNonIndexed(), b2.clone().multiplyScalar(0.7)));
		}
		for (const az of [180, 196, 164]) B({de: dessus(0, -0.25), a: AE(az, -38), oa: 0.035, ob: 0.03, bombe: 0.03, w: 0.46, pointe: 0.2});
	} else if (style === "chignonTire" || style === "chignonBas") {
		// `chignonBas` (23/12/2026, la vieille dame de « Le jour et la nuit ») : même coque lisse, chignon plus petit et bas sur la nuque
		// (collé à la tête, il reste sous le bord d'un chapeau) ; `chignonTire` inchangé
		// (19/12/2026, Mathilde de « La corde de lettres ») raie au milieu, cheveux lisses tirés en bandeaux vers un chignon net sur la
		// nuque ; coque lisse épaisse, reflets gris perle par sommet (pas de mèches à pointes : elles faisaient « papier froissé »)
		gs.push(coque(b, ligne(style === "chignonBas" ? H_CHIGNON_BAS : H_FILLE), (_a, _e, s) => 0.03 + 0.03 * lisse(Math.min(1, s * 3)),
			(az, el, s) => 0.76 + 0.06 * Math.sin(rad(az) * 9 + el * 0.05) * (1 - s) + 0.05 * s, 120, 34));
		const bas = style === "chignonBas", K = bas ? 0.8 : 1;
		const C0 = AE(180, bas ? -26 : 12);
		// le chignon : cœur arrondi et deux tours bien serrés
		const N = surf(C0, bas ? 0.03 : 0.18);
		const coeur = new THREE.SphereGeometry(0.25 * K, 24, 16); coeur.scale(1, 0.9, 0.78); coeur.translate(N.x, N.y, N.z - (bas ? 0 : 0.05));
		gs.push(colorer(coeur.toNonIndexed(), b.clone().multiplyScalar(1.5)));
		for (const [r0, dz, k2] of [[0.21, 0.0, 1.42], [0.13, -0.1, 1.56]] as [number, number, number][]) {
			const t = new THREE.TorusGeometry(r0 * K, 0.085 * K, 12, 28); t.translate(N.x, N.y, N.z + dz * K * (bas ? 0.5 : 1) - (bas ? 0 : 0.05));
			gs.push(colorer(t.toNonIndexed(), b2.clone().multiplyScalar(k2)));
		}
	}
	return gs;
};

// ---- « Le prix des cadeaux » (v25, ville-absurde, 24/12/2026) : ajouts seulement
// la mère (vieille et jeune) : même base (raie au milieu, frange en rideau qui dégage le front, deux mèches libres devant les oreilles) ;
// le chignon bas (vieille) et la longue chevelure en demi-queue (jeune) sont des pièces animées d'AccessoiresEtoile
Object.assign(REGLAGES_ANIME, {
	animeEtoileMere: {frange: [[-64, 0.2, 0.2, -0.1], [-48, 0.42, 0.16, -0.2], [-30, 0.56, 0.1, -0.26], [28, 0.56, 0.1, 0.26], [46, 0.42, 0.16, 0.2], [62, 0.22, 0.2, 0.1]],
		fw: 0.36, cote: 0.06, coteY: 0.0, dos: -0.34, bombe: 0.8, dessus: 0.55, apex: true, raie: 14, epi: 0, nuqueK: 0.95, calotteK: 0.9,
		encadrent: [[-72, -0.5, 0.13], [72, -0.5, 0.13]]},
} as Partial<Record<CoifAnime, ReglageAnime>>);
/** Ruban de cheveux libre (mêmes mèches que les coupes anime), pour des pièces de coiffure animées posées en `extraTete` : points dans
 *  le repère de la tête, couleur des sommets blanche (la teinte vient de la matière). Géométrie neuve : à garder en cache par l'appelant. */
export const rubanCheveux = (pts: [number, number, number][], w: number, k = 1) =>
	meche(pts.map(([x, y, z]) => V(x, y, z)), w, w * 0.8, 0.04, 2, new THREE.Color(1, 1, 1), k, true, true, true);
