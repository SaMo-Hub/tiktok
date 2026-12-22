// Yeux reconstruits t4 (16/12/2026) : les yeux de Sacha refaits en calques vectoriels propres et nommés (Figma, page
// « Yeux reconstruits t4 » ; chaîne outils/yeux2/ → src/t4/yeux5.json). Aucune déformation de pixels : chaque calque est un
// chemin vectoriel, dessiné en Canvas2D (Path2D, anticrénelé) à n'importe quelle échelle.
//   dedans (masqué par l'ouverture) : fond, ombre du blanc (haut/bas), iris (disque, fond d'iris, facettes, pupille, reflets)
//   dessus : contour du bas, masse des cils, pli de paupière
// Une expression = un jeu de réglages (src/t4/yeux5-etats.json, partagé avec outils/yeux2/expressions.py qui fabrique les
// variantes Figma) : la paupière du haut descend / monte / s'incline / se courbe, celle du bas remonte, par une seule
// déformation verticale continue des points des chemins (coins fixes). Comme tous les états ont la même structure, une
// transition ou un clignement est une simple interpolation des réglages : aucune couture possible.
import donnees from "./yeux5.json";
import etatsJ from "./yeux5-etats.json";

export type ReglageOeil = {ferme: number; pente: number; ouvre: number; bas: number; arc: number; incl: number; tasse: number;
	iris: number; pupille: number /* 0 = fente, 1 = point */; regard: [number, number]; bas_op: number;
	/** plis de douleur autour de l'œil fermé ; pale = iris voilé (regard vide) */ plis: number; pale: number};
type Calque = {d: string; f: string};
type Oeil5 = {oeil: string; xs: number[]; U: number[]; L: number[]; TH: number[]; iris: number[]; coupe?: number[]; ouverture: string;
	fond: Calque; disque: Calque; fondIris: Calque | null; facettes: Calque[]; reflets: Calque[]; pupille: Calque;
	masse: Calque[]; pli: Calque[]; ombreHaut: Calque[]; ombreBas: Calque[]; bas: Calque[];
	/** traits sombres au bord de l'iris (pris aux ombres du blanc) : suivent l'iris */ bordIris?: Calque[]};
const D = donnees as unknown as {repere: [number, number]; yeux: Record<string, Oeil5>};
export const YEUX5 = D.yeux;
export const REPERE5 = D.repere;

const brut = (etatsJ as unknown as {etats: Record<string, Record<string, unknown>>}).etats;
const reglage = (o: Record<string, unknown>): ReglageOeil => ({ferme: 0, pente: 0, ouvre: 0, bas: 0, arc: 0, incl: 0, tasse: 0, iris: 1, bas_op: 1, plis: 0, pale: 0, ...o,
	pupille: o.pupille === "point" ? 1 : 0, regard: (o.regard as [number, number]) ?? [0, 0]} as ReglageOeil);
/** États nommés (mêmes noms que les variantes Figma « expression=… »). */
export const ETATS5: Record<string, ReglageOeil> = Object.fromEntries(Object.entries(brut).map(([k, v]) => [k, reglage(v)]));
export const R5 = (nom: string, o: Partial<ReglageOeil> = {}): ReglageOeil => ({...ETATS5[nom], ...o});

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const melangerReglages = (a: ReglageOeil, b: ReglageOeil, k: number): ReglageOeil => ({
	ferme: lerp(a.ferme, b.ferme, k), pente: lerp(a.pente, b.pente, k), ouvre: lerp(a.ouvre, b.ouvre, k), bas: lerp(a.bas, b.bas, k),
	arc: lerp(a.arc, b.arc, k), incl: lerp(a.incl, b.incl, k), tasse: lerp(a.tasse, b.tasse, k), iris: lerp(a.iris, b.iris, k),
	pupille: lerp(a.pupille, b.pupille, k), regard: [lerp(a.regard[0], b.regard[0], k), lerp(a.regard[1], b.regard[1], k)], bas_op: lerp(a.bas_op, b.bas_op, k),
	plis: lerp(a.plis, b.plis, k), pale: lerp(a.pale, b.pale, k)});

// ---------------------------------------------------------------- chemins : analyse une fois, déformation à chaque état
type Gabarit = {cmd: string[]; n: number[]; nums: Float64Array};
const GAB = new Map<string, Gabarit>();
const gabarit = (d: string): Gabarit => {
	let g = GAB.get(d);
	if (g) return g;
	const cmd: string[] = [], n: number[] = [], v: number[] = [];
	const re = /([MCLZQ])|(-?\d*\.?\d+(?:e-?\d+)?)/gi;
	let m: RegExpExecArray | null, cur = -1;
	while ((m = re.exec(d))) {
		if (m[1]) {cmd.push(m[1].toUpperCase()); n.push(0); cur = cmd.length - 1;}
		else {v.push(parseFloat(m[2])); n[cur]++;}
	}
	g = {cmd, n, nums: Float64Array.from(v)};
	GAB.set(d, g);
	return g;
};
const chemin = (g: Gabarit, f?: (x: number, y: number) => number): Path2D => {
	const p = new Path2D(), v = g.nums;
	let i = 0;
	const X = () => v[i], Y = () => (f ? v[i + 1] + f(v[i], v[i + 1]) : v[i + 1]);
	for (let c = 0; c < g.cmd.length; c++) {
		const k = g.cmd[c], nb = g.n[c];
		if (k === "Z") {p.closePath(); continue;}
		for (let j = 0; j < nb; ) {
			if (k === "M") {p.moveTo(X(), Y()); i += 2; j += 2;}
			else if (k === "L") {p.lineTo(X(), Y()); i += 2; j += 2;}
			else if (k === "C") {const a = X(), b = Y(); i += 2; const c2 = X(), d2 = Y(); i += 2; const e = X(), h = Y(); i += 2; j += 6; p.bezierCurveTo(a, b, c2, d2, e, h);}
			else if (k === "Q") {const a = X(), b = Y(); i += 2; const e = X(), h = Y(); i += 2; j += 4; p.quadraticCurveTo(a, b, e, h);}
			else {i += 2; j += 2;}
		}
	}
	return p;
};
const interp = (xs: number[], v: ArrayLike<number>, x: number) => {
	const n = xs.length;
	if (x <= xs[0]) return v[0];
	if (x >= xs[n - 1]) return v[n - 1];
	let a = 0, b = n - 1;
	while (b - a > 1) {const m = (a + b) >> 1; if (xs[m] <= x) a = m; else b = m;}
	return lerp(v[a], v[b], (x - xs[a]) / (xs[b] - xs[a]));
};
const lisse = (t: number) => {const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u);};

// ---------------------------------------------------------------- géométrie d'un état (port exact de expressions.py)
export type Geo5 = {Up: Float64Array; Lp: Float64Array; haut: (x: number, y: number) => number; basf: (x: number, y: number) => number; basOp: number};
export const geometrie = (Y: Oeil5, s: ReglageOeil): Geo5 => {
	const xs = Y.xs, n = xs.length, xg = xs[0], xd = xs[n - 1];
	let hmax = 0; for (let i = 0; i < n; i++) hmax = Math.max(hmax, Y.L[i] - Y.U[i]);
	const Up = new Float64Array(n), Lp = new Float64Array(n), C = new Float64Array(n);
	for (let i = 0; i < n; i++) {
		const u = Math.max(0, Math.min(1, (xs[i] - xg) / (xd - xg))), b = Math.sin(Math.PI * u), U = Y.U[i], L = Y.L[i], h = L - U;
		const c = Math.max(0, Math.min(1, s.ferme + s.pente * (1 - 2 * u)));
		const A = U + 0.74 * h - s.arc * 0.34 * hmax * b + s.incl * 0.12 * hmax * (1 - 2 * u) * b;
		const Lb = L - s.bas * h * Math.pow(b, 0.7);
		let up = U + c * (A - U) - s.ouvre * 0.3 * hmax * Math.pow(b, 0.8) * (1 - c);
		const cf = Math.pow(Math.max(0, Math.min(1, (c - 0.7) / 0.3)), 2);
		const lp = Lb + cf * (Math.min(A, Lb) - Lb);
		up = Math.min(up, lp);
		Up[i] = up; Lp[i] = lp;
		C[i] = Math.max(0, Math.min(1, (up - U) / Math.max(1, 0.74 * (L - U))));
	}
	const dU = Up.map((v, i) => v - Y.U[i]), dL = Lp.map((v, i) => v - Y.L[i]);
	const R = 0.9 * hmax;
	const att = (x: number) => Math.exp(-Math.max(xg - x, x - xd, 0) / 40);
	const haut = (x: number, y: number) => {
		const xc = Math.min(Math.max(x, xg), xd), du = interp(xs, dU, xc), u0 = interp(xs, Y.U, xc), a = att(x);
		const hh = u0 - y;
		if (hh <= 0) return du * a;
		if (du <= 0) return du * (1 - 0.15 * lisse(hh / R)) * a;
		const th = interp(xs, Y.TH, xc), cc = interp(xs, C, xc), uu = (xc - xg) / (xd - xg);
		const kf = 0.3 - 0.1 * s.tasse + 0.4 * uu * uu * uu, sc = 1 - (1 - kf) * Math.pow(cc, 1.5);
		if (hh <= th) return (du + hh * (1 - sc)) * a;
		return (du + th * (1 - sc)) * (1 - 0.7 * lisse((hh - th) / 40)) * a;
	};
	const basf = (x: number, y: number) => {
		const xc = Math.min(Math.max(x, xg), xd), dl = interp(xs, dL, xc), l0 = interp(xs, Y.L, xc), a = att(x);
		const hh = y - l0;
		if (hh <= 0) return dl * a;
		return dl * (1 - 0.6 * lisse(hh / (0.5 * hmax))) * a;
	};
	// contour du bas : s'efface quand l'œil se ferme (un seul trait pour l'œil fermé)
	const fe = Math.min(1, s.ferme + Math.abs(s.pente) * 0.5);
	const basOp = Math.min(s.bas_op, Math.max(0, Math.min(1, (1 - fe) / 0.25)));
	return {Up, Lp, haut, basf, basOp};
};

/** Ouverture de l'état : ligne du haut (gauche → droite) puis du bas (droite → gauche), courbes par les milieux. */
const ouverture = (Y: Oeil5, G: Geo5): Path2D => {
	const xs = Y.xs, n = xs.length, pts: [number, number][] = [];
	for (let i = 0; i < n; i++) pts.push([xs[i], G.Up[i]]);
	for (let i = n - 2; i >= 1; i--) pts.push([xs[i], G.Lp[i]]);
	const p = new Path2D(), m = pts.length;
	// les coins (premier et n-ième point) restent vifs
	p.moveTo(pts[0][0], pts[0][1]);
	for (let i = 1; i < m; i++) {
		const a = pts[i], b = pts[(i + 1) % m];
		if (i === n - 1 || (i + 1) % m === 0) {p.lineTo(a[0], a[1]); continue;}
		p.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
	}
	p.closePath();
	return p;
};

const remplir = (g: CanvasRenderingContext2D, items: Calque[], f?: (x: number, y: number) => number) => {
	for (const c of items) {g.fillStyle = c.f; g.fill(chemin(gabarit(c.d), f), "evenodd");}
};
const POINT = new Map<string, Calque>();
const pupillePoint = (Y: Oeil5): Calque => {
	let c = POINT.get(Y.oeil);
	if (c) return c;
	const [cx, cy, r] = Y.iris, f = (v: number) => v.toFixed(2);
	const d = `M${f(cx)} ${f(cy - r * 0.2)}C${f(cx + r * 0.08)} ${f(cy - r * 0.08)} ${f(cx + r * 0.1)} ${f(cy)} ${f(cx + r * 0.1)} ${f(cy + r * 0.06)}` +
		`C${f(cx + r * 0.1)} ${f(cy + r * 0.16)} ${f(cx + r * 0.04)} ${f(cy + r * 0.2)} ${f(cx)} ${f(cy + r * 0.2)}` +
		`C${f(cx - r * 0.04)} ${f(cy + r * 0.2)} ${f(cx - r * 0.1)} ${f(cy + r * 0.16)} ${f(cx - r * 0.1)} ${f(cy + r * 0.06)}` +
		`C${f(cx - r * 0.1)} ${f(cy)} ${f(cx - r * 0.08)} ${f(cy - r * 0.08)} ${f(cx)} ${f(cy - r * 0.2)}Z`;
	c = {d, f: Y.pupille.f};
	POINT.set(Y.oeil, c);
	return c;
};

/** (21/12/2026, « Le Roi Démon » a52) iris et pupille façon Kuro, à la place des calques d'iris de l'œil (forme, paupières, cils et
 *  blanc inchangés) : grand iris cerclé d'un liseré sombre, dégradé sombre en haut → clair en bas, croissant pastel le long du bord
 *  inférieur, anneau concentrique plus foncé, pupille ronde un peu haute, gros reflet blanc en haut à gauche (écran) qui chevauche la
 *  pupille + petit point en bas à droite. Couleurs en hex ; `r` = rayon × celui de l'iris d'origine (défaut 1). Absent = rendu d'origine. */
export type IrisRD = {c: string; haut: string; croissant: string; anneau: string; pupille: string; lisere: string; r?: number};
export type Extras5 = {larmes?: number; coule?: number; reflets?: number; tremble?: number; t?: number; irisRD?: IrisRD;
	/** (21/12/2026, a52 variante C, retour de Sacha) sans le pli de paupière (trait fin au-dessus de l'œil) ; absent = rendu d'origine */ sansPli?: boolean};
const melHex = (a: string, b: string, k: number) => {
	const p = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
	const A = p(a), B = p(b);
	return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, "0")).join("");
};
/** Iris façon Kuro (repère local de l'œil, contexte déjà découpé à l'ouverture). `up` = ligne de paupière du haut (y à l'abscisse x). */
const dessinerIrisRD = (g: CanvasRenderingContext2D, o: IrisRD, ix: number, iy: number, R: number, cote: 1 | -1, up: (x: number) => number, lo: (x: number) => number, pale: number) => {
	const disque = () => {g.beginPath(); g.ellipse(ix, iy, R, R, 0, 0, Math.PI * 2);};
	g.save(); disque(); g.clip();
	// croissant pastel au bas : tout l'iris en pastel, puis un disque un peu plus petit et décalé vers le haut par-dessus
	g.fillStyle = o.croissant; disque(); g.fill();
	const d = g.createLinearGradient(0, iy - R, 0, iy + R);
	d.addColorStop(0, o.haut); d.addColorStop(0.36, o.haut); d.addColorStop(0.64, o.c); d.addColorStop(1, melHex(o.c, o.croissant, 0.12));
	g.fillStyle = d; g.beginPath(); g.ellipse(ix, iy - R * 0.1, R * 0.9, R * 0.9, 0, 0, Math.PI * 2); g.fill();
	// anneau concentrique plus foncé, pupille ronde un peu haute
	g.strokeStyle = o.anneau; g.lineWidth = R * 0.11; g.beginPath(); g.ellipse(ix, iy - R * 0.05, R * 0.6, R * 0.6, 0, 0, Math.PI * 2); g.stroke();
	g.fillStyle = o.pupille; g.beginPath(); g.ellipse(ix, iy - R * 0.08, R * 0.38, R * 0.38, 0, 0, Math.PI * 2); g.fill();
	g.restore();
	// liseré sombre tout autour
	g.strokeStyle = o.lisere; g.lineWidth = R * 0.13; disque(); g.stroke();
	if (pale > 0.5) return;
	// reflets : mêmes positions à l'écran sur les deux yeux (le repère de l'œil gauche est en miroir), le gros toujours sous la paupière
	const rx = ix - R * 0.3 * cote, ry = Math.max(iy - R * 0.3, up(rx) + R * 0.44);
	g.fillStyle = "#ffffff";
	g.beginPath(); g.ellipse(rx, ry, R * 0.4, R * 0.4, 0, 0, Math.PI * 2); g.fill();
	const px = ix + R * 0.42 * cote, py = Math.min(iy + R * 0.4, lo(px) - R * 0.24);
	g.beginPath(); g.ellipse(px, py, R * 0.15, R * 0.15, 0, 0, Math.PI * 2); g.fill();
};
/** Dessine un œil (repère local 576 × 384 de la variante Figma ; le contexte porte déjà l'échelle et le miroir).
 *  `cote` = 1 pour l'œil d'origine (à droite de l'écran), −1 pour son miroir ; `regard` en coordonnées écran. */
export const dessinerOeil5 = (g: CanvasRenderingContext2D, nom: string, s: ReglageOeil, cote: 1 | -1, regard: [number, number], ex: Extras5 = {}) => {
	const Y = YEUX5[nom]; if (!Y) return null;
	const G = geometrie(Y, s);
	const [cx, cy, r] = Y.iris;
	const ouv = ouverture(Y, G);
	// 1. dedans, masqué par l'ouverture
	g.save(); g.clip(ouv);
	remplir(g, [Y.fond]);
	remplir(g, Y.ombreHaut, G.haut);
	remplir(g, Y.ombreBas, G.basf);
	const t = ex.t ?? 0, tr = ex.tremble ?? 0;
	const rx = Math.max(-0.6, Math.min(0.6, (regard[0] + s.regard[0]) * cote)), ry = Math.max(-0.6, Math.min(0.6, regard[1] + s.regard[1]));
	const dx = rx * r * 0.62 + (tr ? Math.sin(t * 47) * 2.2 * tr : 0), dy = -ry * r * 0.34 + (tr ? Math.cos(t * 41) * 1.3 * tr : 0);
	if (s.iris > 0.01 && ex.irisRD) {
		dessinerIrisRD(g, ex.irisRD, cx + dx, cy + dy, r * (ex.irisRD.r ?? 1) * s.iris, cote, (x) => interp(Y.xs, G.Up, x), (x) => interp(Y.xs, G.Lp, x), s.pale);
		if (s.pale > 0.01) {g.globalAlpha = 0.8 * Math.min(1, s.pale); g.fillStyle = Y.fond.f; g.beginPath(); g.ellipse(cx + dx, cy + dy, r * s.iris * 1.05, r * s.iris * 1.05, 0, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;}
	} else if (s.iris > 0.01) {
		g.save();
		g.translate(cx + dx, cy + dy); g.scale(s.iris, s.iris); g.translate(-cx, -cy);
		// disque, facettes et pupille coupés au disque de l'iris (l'encre voisine prise avec le disque ne déborde plus)
		if (Y.bordIris) remplir(g, Y.bordIris);
		const rx1 = Y.iris[2] * 1.01, ry1 = Y.iris[3] * 1.01;
		// coupe ouverte au repos (neutre identique au dessin), serrée dès que l'iris rétrécit (œil écarquillé)
		const kc = 1.01 + 2 * (1 - lisse((1 - s.iris) / 0.15));
		const [kx, ky, kr, ks] = kc < 1.5 && Y.coupe ? Y.coupe : Y.iris;
		g.save(); g.beginPath(); g.ellipse(kx, ky, kr * kc, ks * kc, 0, 0, Math.PI * 2); g.clip();
		remplir(g, [Y.disque]);
		if (Y.fondIris && s.pupille > 0.01) {g.globalAlpha = s.pupille; remplir(g, [Y.fondIris]); g.globalAlpha = 1;}
		remplir(g, Y.facettes);
		if (s.pupille < 0.99) {g.globalAlpha = 1 - s.pupille; remplir(g, [Y.pupille]); g.globalAlpha = 1;}
		if (s.pupille > 0.01) {g.globalAlpha = s.pupille; remplir(g, [pupillePoint(Y)]); g.globalAlpha = 1;}
		g.restore();
		if (s.pale < 0.5) remplir(g, Y.reflets);
		if (s.pale > 0.01) {g.globalAlpha = 0.8 * Math.min(1, s.pale); g.fillStyle = Y.fond.f; g.beginPath(); g.ellipse(cx, cy, rx1, ry1, 0, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;}
		// reflets en plus (émotion) : deux petits éclats blancs dans l'iris
		if ((ex.reflets ?? 0) > 0.05 && s.pale < 0.5) {
			g.globalAlpha = Math.min(1, ex.reflets!); g.fillStyle = "#ffffff";
			g.beginPath(); g.ellipse(cx + r * 0.3, cy + r * 0.36, r * 0.1, r * 0.065, -0.3, 0, 7); g.fill();
			g.beginPath(); g.ellipse(cx - r * 0.26, cy + r * 0.12, r * 0.05, r * 0.04, 0, 0, 7); g.fill();
			g.globalAlpha = 1;
		}
		g.restore();
	}
	g.restore();
	// 2. larmes au bord de la paupière du bas (sous les cils du bas)
	if ((ex.larmes ?? 0) > 0.05) larmes(g, Y, G, ex);
	// 3. dessus : contour du bas, masse des cils, pli
	if (G.basOp > 0.01) {g.globalAlpha = G.basOp; remplir(g, Y.bas, G.basf); g.globalAlpha = 1;}
	// œil fermé : la masse des cils (et le pli) laisse place à une seule ligne, en fin de fermeture
	const fc = fonduFerme(s);
	if (fc < 0.999) {g.globalAlpha = 1 - fc; remplir(g, Y.masse, G.haut); if (!ex.sansPli) remplir(g, Y.pli, G.haut); g.globalAlpha = 1;}
	if (fc > 0.001) {g.globalAlpha = fc; g.fillStyle = Y.masse[0].f; for (const q of lignesFermees(nom, Y, s)) g.fill(q); g.globalAlpha = 1;}
	return G;
};

// ---------------------------------------------------------------- œil fermé : une seule ligne (port exact de lignes_fermees)
// ∪ (arc < 0) : épaisse au centre, pointe vers l'aile, 3 petits cils qui pendent ; ∩ (arc > 0) : effilée aux deux bouts ;
// plis (douleur) : deux plis courts côté nez. Couleur, épaisseur et aile tirées de la masse des cils de l'œil.
const smooth = (t: number) => {const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u);};
/** Épaisseur des yeux fermés par personnage (19/12/2026 : le Père Noël, dont l'œil 36 a une masse des cils fine ; absent = 1). */
export const EPAIS_FERME: Record<string, number> = {perenoel: 2.6};
export const fonduFerme = (s: ReglageOeil) => smooth((s.ferme - 0.8) / 0.2);
const LF = new Map<string, Path2D[]>();
const AILE = new Map<string, [number, number, number, number]>();
const lignesFermees = (nom: string, Y: Oeil5, s: ReglageOeil): Path2D[] => {
	const q = (v: number) => Math.round(v * 40) / 40;
	const cle = `${nom}|${q(s.arc)}|${q(s.incl)}|${q(s.plis)}`;
	const deja = LF.get(cle);
	if (deja) return deja;
	// une forme par trait : des contours de sens opposés qui se chevauchent se creuseraient
	const out: Path2D[] = [];
	let P = new Path2D();
	let a = AILE.get(nom);
	if (!a) {
		const v = gabarit(Y.masse[0].d).nums; let mx = -1e9, my = 0;
		for (let i = 0; i + 1 < v.length; i += 2) if (v[i] > mx) {mx = v[i]; my = v[i + 1];}
		const th = Array.from(Y.TH).sort((x, y) => x - y), n = th.length;
		const med = n % 2 ? th[(n - 1) / 2] : (th[n / 2 - 1] + th[n / 2]) / 2;
		let hmax = 0; for (let i = 0; i < Y.xs.length; i++) hmax = Math.max(hmax, Y.L[i] - Y.U[i]);
		a = [mx, my, med, hmax]; AILE.set(nom, a);
	}
	const [mx, my, TH, hmax] = a, xs = Y.xs, xg = xs[0], xd = xs[xs.length - 1];
	const arc = s.arc, incl = s.incl, heur = Math.max(0, Math.min(1, arc));
	const m0 = (v: number[], x: number) => {let t = 0; for (const d of [-12, -6, 0, 6, 12]) t += interp(xs, v, x + d); return t / 5;};
	const yA = (x: number) => m0(Y.U, x) + 0.74 * (m0(Y.L, x) - m0(Y.U, x));
	const Ny = yA(xg + 6), Ty = yA(xd - 6);
	const hm = interp(xs, Y.L, (xg + xd) / 2) - interp(xs, Y.U, (xg + xd) / 2);
	const B = -arc * 0.34 * hmax + 0.12 * hm * (1 - heur);
	const Yu = (u: number) => {const b = Math.sin(Math.PI * u); return Ny + (Ty - Ny) * u + B * b + incl * 0.12 * hmax * (1 - 2 * u) * b;};
	const tx = xd + (0.42 - 0.22 * heur) * (mx - xd), ty = Ty + (1 - heur) * 0.22 * (my - Ty) + heur * 0.05 * hmax;
	const du = 1e-3, dydx = (Yu(1) - Yu(1 - du)) / (du * (xd - xg));
	const lc = 0.5 * (tx - xd), cx = xd + lc, cy = Ty + dydx * lc;
	const E = Math.min(24, Math.max(14, 0.7 * TH)) * (1 - 0.2 * heur) * (EPAIS_FERME[nom] ?? 1);
	const c: [number, number][] = [];
	for (let i = 0; i <= 40; i++) c.push([xg + (xd - xg) * i / 40, Yu(i / 40)]);
	for (let j = 1; j <= 12; j++) {const w = j / 12; c.push([(1 - w) ** 2 * xd + 2 * (1 - w) * w * cx + w * w * tx, (1 - w) ** 2 * Ty + 2 * (1 - w) * w * cy + w * w * ty]);}
	const n = c.length;
	const T: [number, number][] = c.map((_, i) => {
		const p0 = c[Math.max(0, i - 1)], p1 = c[Math.min(n - 1, i + 1)], k = i === 0 || i === n - 1 ? 1 : 2;
		let x = (p1[0] - p0[0]) / k, y = (p1[1] - p0[1]) / k; const l = Math.hypot(x, y) || 1; x /= l; y /= l; return [x, y];
	});
	const N: [number, number][] = T.map(([x, y]) => [-y, x]);
	const sl = [0]; for (let i = 1; i < n; i++) sl.push(sl[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
	const v = sl.map((x) => x / sl[n - 1]);
	const ep = v.map((u) => heur > 0 ? E * Math.pow(Math.sin(Math.PI * u), 0.8)
		: E * Math.pow(Math.sin(Math.PI * Math.max(0, Math.min(1, u * 0.94 + 0.06))), 0.55) * (0.75 + 0.4 * u) * Math.pow(Math.min(1, (1 - u) / 0.25), 0.7));
	const contour = (pts: [number, number][], nr: [number, number][], e: number[]) => {
		P = new Path2D(); out.push(P);
		pts.forEach((p, i) => (i ? P!.lineTo(p[0] - nr[i][0] * e[i] * 0.5, p[1] - nr[i][1] * e[i] * 0.5) : P!.moveTo(p[0] - nr[i][0] * e[i] * 0.5, p[1] - nr[i][1] * e[i] * 0.5)));
		for (let i = pts.length - 1; i >= 0; i--) P!.lineTo(pts[i][0] + nr[i][0] * e[i] * 0.5, pts[i][1] + nr[i][1] * e[i] * 0.5);
		P!.closePath();
	};
	contour(c, N, ep);
	const cil = Math.max(0, Math.min(1, -arc * 3));
	if (cil > 0.01) for (const [vv, lg, ang] of [[0.6, 1.3, 0.4], [0.72, 1.7, 0.55], [0.83, 1.5, 0.75]]) {
		let i = 0; for (let j = 1; j < n; j++) if (Math.abs(v[j] - vv) < Math.abs(v[i] - vv)) i = j;
		const [tX, tY] = T[i], [nX, nY] = N[i], b0x = c[i][0] + nX * ep[i] * 0.3, b0y = c[i][1] + nY * ep[i] * 0.3;
		const dX = nX * Math.cos(ang) + tX * Math.sin(ang), dY = nY * Math.cos(ang) + tY * Math.sin(ang), L = lg * E * cil, w = E * 0.32;
		P = new Path2D(); out.push(P);
		P.moveTo(b0x - tX * w, b0y - tY * w);
		P.quadraticCurveTo(b0x + dX * L * 0.5 - tX * w * 0.1, b0y + dY * L * 0.5 - tY * w * 0.1, b0x + dX * L, b0y + dY * L);
		P.quadraticCurveTo(b0x + dX * L * 0.35 + tX * w * 0.8, b0y + dY * L * 0.35 + tY * w * 0.8, b0x + tX * w, b0y + tY * w);
		P.closePath();
	}
	if (s.plis > 0.01) for (const [v0, v1, off, k] of [[0.04, 0.46, -1, 0.85], [0.1, 0.36, 1, 0.7]]) {
		const idx = v.map((u, i) => [u, i]).filter(([u]) => u >= v0 && u <= v1).map(([, i]) => i), m = idx.length;
		if (m < 2) continue;
		const seg: [number, number][] = [], nr: [number, number][] = [], e: number[] = [];
		idx.forEach((i, j) => {
			const w = Math.sin(Math.PI * j / (m - 1)), o = off * (E * 0.9 + 6 + w * E * 1.3);
			seg.push([c[i][0] + N[i][0] * o, c[i][1] + N[i][1] * o]); nr.push(N[i]); e.push(0.5 * E * s.plis * k * Math.pow(w, 0.8));
		});
		contour(seg, nr, e);
	}
	LF.set(cle, out);
	return out;
};

/** Larmes : nappe claire le long de la paupière du bas, liseré blanc, goutte au coin ; traînée sur la joue (`coule`). */
const larmes = (g: CanvasRenderingContext2D, Y: Oeil5, G: Geo5, ex: Extras5) => {
	const [cx, , r] = Y.iris, xs = Y.xs;
	const a0 = cx - r * 1.3, a1 = cx + r * 1.5, Lf = (x: number) => interp(xs, G.Lp, x);
	g.save(); g.globalAlpha = Math.min(1, ex.larmes!);
	g.beginPath();
	for (let x = a0; x <= a1; x += 3) g.lineTo(x, Lf(x) - 8 * Math.sin(Math.PI * (x - a0) / (a1 - a0)));
	for (let x = a1; x >= a0; x -= 3) g.lineTo(x, Lf(x) + 1.5);
	g.closePath(); g.fillStyle = "rgba(170,225,255,0.78)"; g.fill();
	g.strokeStyle = "rgba(255,255,255,0.95)"; g.lineWidth = 1.8; g.lineCap = "round"; g.beginPath();
	for (let x = a0 + 12; x <= a1 - 12; x += 3) g.lineTo(x, Lf(x) - 7 * Math.sin(Math.PI * (x - a0) / (a1 - a0)));
	g.stroke();
	const gx = cx + r * 0.9, gy = Lf(gx) + 11;
	goutte5(g, gx, gy, 11, "#9fd8ff", "#3f7fb8");
	if ((ex.coule ?? 0) > 0.05) {
		g.globalAlpha = Math.min(1, ex.coule!) * 0.85; g.fillStyle = "rgba(160,215,250,0.7)";
		g.beginPath(); g.moveTo(gx - 6, gy); g.quadraticCurveTo(gx - 10, gy + 90, gx - 3, gy + 166); g.lineTo(gx + 5, gy + 166); g.quadraticCurveTo(gx + 1, gy + 90, gx + 6, gy); g.fill();
	}
	g.restore();
};
/** Goutte (larme, sueur) : aplat clair, trait fin, reflet blanc. */
export const goutte5 = (g: CanvasRenderingContext2D, x: number, y: number, r: number, fond: string, trait: string) => {
	g.beginPath(); g.moveTo(x, y - r * 2.1); g.bezierCurveTo(x + r * 0.35, y - r * 1.2, x + r, y - r * 0.4, x + r, y + r * 0.15);
	g.arc(x, y + r * 0.15, r, 0, Math.PI); g.bezierCurveTo(x - r, y - r * 0.4, x - r * 0.35, y - r * 1.2, x, y - r * 2.1); g.closePath();
	g.fillStyle = fond; g.fill(); g.lineWidth = Math.max(1.6, r * 0.16); g.strokeStyle = trait; g.stroke();
	g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(x - r * 0.38, y - r * 0.05, r * 0.2, r * 0.34, 0.3, 0, 7); g.fill();
};

/** Haut de l'encre (masse des cils + pli) au neutre, en unités du repère, à l'abscisse x : sert à poser les sourcils. */
const HAUTS = new Map<string, Float64Array>();
export const hautEncre = (nom: string, x: number) => {
	const Y = YEUX5[nom];
	let h = HAUTS.get(nom);
	if (!h) {
		const c = document.createElement("canvas"); c.width = 576; c.height = 384;
		const g = c.getContext("2d", {willReadFrequently: true})!;
		g.fillStyle = "#000"; for (const k of [...Y.masse, ...Y.pli]) g.fill(new Path2D(k.d), "evenodd");
		const d = g.getImageData(0, 0, 576, 384).data;
		h = new Float64Array(576).fill(-1);
		for (let xx = 0; xx < 576; xx++) for (let yy = 0; yy < 384; yy++) if (d[(yy * 576 + xx) * 4 + 3] > 100) {h[xx] = yy; break;}
		HAUTS.set(nom, h);
	}
	let m = 999;
	for (let d = -8; d <= 8; d++) {const v = h[Math.max(0, Math.min(575, Math.round(x) + d))]; if (v >= 0) m = Math.min(m, v);}
	return m === 999 ? 150 : m;
};

// ---------------------------------------------------------------- œil simplifié (21/12/2026, essai « style Moussa City », Anime Cube)
// Ajout : les yeux d'origine ne changent pas. Même géométrie de paupières que l'œil du personnage (forme d'ensemble, inclinaison,
// expressions) mais rendu en 4 calques nets : `blanc` (l'ouverture), `iris` (un seul aplat, plus petit, recentré dans l'ouverture),
// `pupille` + un seul `reflet` rond, `paupiere` (trait supérieur noir épais, effilé côté nez, petite aile côté tempe) et `bas`
// (trait fin partiel). Plus de cils fins, de dégradés, de facettes d'iris, de liseré ni de pli de paupière.
export type OptsOeilSimple = {iris: string; pupille?: string; blanc?: string; trait?: string;
	/** (21/12/2026, a52 variante « Moussa ») réglages en plus, absents = rendu d'origine : `aile` false = pas de pointe d'eye-liner au coin
	 *  externe ; `irisK` = rayon de l'iris × celui de l'œil (0,64) ; `pupilleK` = rayon de la pupille × celui de l'iris (0,46) ; `traitK` =
	 *  épaisseur du trait du haut (× 1) ; `basK` = épaisseur du trait du bas (× 1, soit 0,3 du trait du haut) ; `centre` 0…1 = iris recentré
	 *  dans l'ouverture (0,5 d'origine). */
	aile?: boolean; irisK?: number; pupilleK?: number; traitK?: number; basK?: number; centre?: number};
export const dessinerOeilSimple = (g: CanvasRenderingContext2D, nom: string, s: ReglageOeil, cote: 1 | -1, regard: [number, number], o: OptsOeilSimple) => {
	const Y = YEUX5[nom]; if (!Y) return null;
	const G0 = geometrie(Y, s), xs = Y.xs, n = xs.length, xg = xs[0], xd = xs[n - 1], W = xd - xg;
	let hmax = 0; for (let i = 0; i < n; i++) hmax = Math.max(hmax, Y.L[i] - Y.U[i]);
	// lignes de paupière lissées (moyenne glissante, coins fixes) : les petites ondulations des tracés d'origine faisaient des crans
	const lisser = (v: ArrayLike<number>) => {const o = new Float64Array(n); for (let i = 0; i < n; i++) {const k = Math.min(5, i, n - 1 - i); let t = 0; for (let j = -k; j <= k; j++) t += v[i + j]; o[i] = t / (2 * k + 1);} return o;};
	const Up = lisser(G0.Up), Lp = lisser(G0.Lp); for (let i = 0; i < n; i++) Lp[i] = Math.max(Lp[i], Up[i]);
	const G: Geo5 = {...G0, Up, Lp};
	const [cx0, cy0, r0] = Y.iris, trait = o.trait ?? "#15111a";
	// iris recentré à mi-hauteur de l'ouverture au repos (fixe : les paupières glissent dessus selon l'expression)
	const ce = o.centre ?? 0.5, cx = cx0, cy = (1 - ce) * cy0 + ce * (interp(xs, Y.U, cx0) + interp(xs, Y.L, cx0)) / 2;
	const fc = fonduFerme(s);
	if (fc < 0.999) {
		const ouv = ouverture(Y, G);
		g.save(); g.clip(ouv);
		g.fillStyle = o.blanc ?? "#fbf8f4"; g.fill(ouv);
		if (s.iris > 0.01) {
			const rx = Math.max(-0.6, Math.min(0.6, (regard[0] + s.regard[0]) * cote)), ry = Math.max(-0.6, Math.min(0.6, regard[1] + s.regard[1]));
			const R = r0 * (o.irisK ?? 0.64) * s.iris, ix = cx + rx * r0 * 0.55, iy = cy - ry * r0 * 0.3;
			g.fillStyle = o.iris; g.beginPath(); g.ellipse(ix, iy, R, R, 0, 0, 7); g.fill();
			g.fillStyle = o.pupille ?? "#0e0d14"; g.beginPath(); g.ellipse(ix, iy, R * (o.pupilleK ?? 0.46), R * (o.pupilleK ?? 0.46), 0, 0, 7); g.fill();
			// un seul reflet rond, en haut à gauche de l'écran sur les deux yeux, toujours sous la paupière
			const up = interp(xs, G.Up, ix), yr = Math.max(iy - R * 0.32, up + R * 0.3);
			g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(ix - R * 0.34 * cote, yr, R * 0.2, R * 0.2, 0, 0, 7); g.fill();
		}
		g.restore();
	}
	// trait de paupière supérieure : épais, effilé côté nez, petite aile au coin externe
	const E = Math.max(14, 0.24 * hmax) * (o.traitK ?? 1), haut: [number, number][] = [], bas: [number, number][] = [];
	for (let i = 0; i < n; i++) {
		const u = (xs[i] - xg) / W, e = E * (0.35 + 0.65 * Math.pow(u, 0.8)) * Math.pow(Math.min(1, u / 0.06 + 0.15), 0.6);
		haut.push([xs[i], G.Up[i] - e * 0.85]); bas.push([xs[i], G.Up[i] + e * 0.15]);
	}
	const yN = G.Up[n - 1], pente = (G.Up[n - 1] - G.Up[n - 4]) / (xs[n - 1] - xs[n - 4]);
	const pointe: [number, number] = [xd + 0.07 * W, yN + pente * 0.07 * W - 0.05 * W];
	const p = new Path2D();
	haut.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
	if (o.aile !== false) p.lineTo(pointe[0], pointe[1]);
	for (let i = n - 1; i >= 0; i--) p.lineTo(bas[i][0], bas[i][1]);
	p.closePath(); g.fillStyle = trait; g.fill(p);
	// trait du bas : fin, sur toute la longueur (il ferme le blanc), effilé aux deux bouts, effacé quand l'œil se ferme
	if (G.basOp > 0.01 && fc < 0.9) {
		const q = new Path2D(), e2 = E * 0.3 * (o.basK ?? 1), i0 = 0;
		for (let i = i0; i < n; i++) {const u = (i - i0) / (n - 1 - i0), e = e2 * Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.1)) ** 0.7; i === i0 ? q.moveTo(xs[i], G.Lp[i] - e * 0.5) : q.lineTo(xs[i], G.Lp[i] - e * 0.5);}
		for (let i = n - 1; i >= i0; i--) {const u = (i - i0) / (n - 1 - i0), e = e2 * Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.1)) ** 0.7; q.lineTo(xs[i], G.Lp[i] + e * 0.5);}
		q.closePath(); g.globalAlpha = G.basOp * (1 - fc); g.fill(q); g.globalAlpha = 1;
	}
	return G;
};
