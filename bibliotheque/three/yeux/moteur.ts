// Moteur des yeux anime propres (22/12/2026). Aucun import de projet, aucun fichier image : un œil = des nœuds (formes.ts) + un
// iris (iris.ts) + une palette. Le moteur sort une liste de calques vectoriels nommés, dessinés tels quels en Canvas2D ou en SVG.
// Repère 576 × 384 des anciens yeux (src/t4/Yeux5.ts) : nez vers −x, tempe vers +x.
// Calques, du dessous au dessus : blanc, blanc-ombre-2, blanc-ombre, iris-* (coupés à l'ouverture) ; facette (option), trait-bas,
// cil-bas-*, paupiere, fard-*, cil-*, pli.

/** Nœud : courbe lisse, ou angle vif avec un troisième champ à 1. */
export type N = [number, number] | [number, number, 1];
type P = [number, number];
type S = [P, P, P, P];
export type Ton = "noir" | "profond" | "sombre" | "moyen" | "clair" | "pale" | "lueur" | "eclat";
export type Palette = {
	/** teinte de référence de l'iris : c'est elle qu'on remplace pour recolorer */ teinte: string;
	/** tons relevés sur l'œil ; un ton absent se déduit de la teinte */ tons?: Partial<Record<Ton, string>>;
	encre: string; blanc: string; ombre: string; ombre2?: string; /** cils et facette de couleur */ accent?: string; accent2?: string; fard?: string; fard2?: string;
};
export type Trace = {d: N[]; f: "encre" | "accent" | "accent2" | "fard" | "fard2"};
export type Forme = {
	/** bords de l'ouverture, du nez à la tempe (mêmes extrémités) */ haut: N[]; bas: N[];
	/** contour extérieur de la paupière et du trait bas, du coin du nez à la pointe */ dessus: N[]; dessous: N[];
	/** point intérieur de la pointe (si elle passe sous le coin externe) */ aile?: P;
	pli: N[]; /** bord inférieur de l'ombre portée sur le blanc, et de la demi-ombre */ ombre: N[]; ombre2?: N[];
	/** premier et dernier nœud = la base du cil */ cils?: Trace[]; cilsBas?: Trace[]; fard?: Trace[];
	/** facette sous le coin externe : éteinte par défaut */ facette?: {cerne: N[]; d: N[]};
};
export type CalqueIris = {nom: string; f: Ton | [Ton, Ton]; d?: N[]; /** [x, y, rx, ry, degrés] */ o?: number[]; /** amande : [x, y, l, e, degrés] */ a?: number[];
	/** branches effilées : [x1, y1, largeur1, x2, y2, largeur2] */ b?: number[][]; /** dessiné hors du disque (reflet qui déborde) */ libre?: boolean};
export type Iris = {/** [cx, cy, rx, ry] du dessin */ r: [number, number, number, number]; calques: CalqueIris[]; /** ombre de la paupière sur l'iris, 0 à 1 */ ombre?: number};
export type Oeil = {nom: string; numero: string; forme: Forme; iris: string; /** [cx, cy, rx, ry] dans l'œil */ place: [number, number, number, number]; palette: Palette};

export type Reglage = {/** 1 = fermé */ ferme: number; ouvre: number; /** la paupière tombe côté nez */ colere: number; /** la paupière tombe côté tempe */ triste: number;
	/** la paupière du bas remonte */ bas: number; /** fermé en arc vers le haut (rire) */ arc: number; /** taille de l'iris */ iris: number; regard: P};
const R0: Reglage = {ferme: 0, ouvre: 0, colere: 0, triste: 0, bas: 0, arc: 0, iris: 1, regard: [0, 0]};
/** @brique yeux — états nommés des yeux propres (neutre, ferme, surpris, colere, triste, joie, doux, mefiant), à fondre avec melangerYeux */
export const ETATS_YEUX: Record<string, Reglage> = {
	neutre: R0, ferme: {...R0, ferme: 1}, surpris: {...R0, ouvre: 1, bas: -0.12, iris: 0.8}, colere: {...R0, colere: 1, bas: 0.16, iris: 0.96}, triste: {...R0, triste: 1, bas: 0.1, regard: [0, -0.12]},
	joie: {...R0, ferme: 1, arc: 1}, doux: {...R0, ferme: 0.12, bas: 0.3}, mefiant: {...R0, ferme: 0.42, bas: 0.28},
};
const lerp = (a: number, b: number, k: number) => a + (b - a) * k, borne = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lisse = (v: number) => {const t = borne(v); return t * t * (3 - 2 * t);};
/** @brique yeux — fond entre deux réglages d'yeux propres (k de 0 à 1) : transition d'expression ou clignement */
export const melangerYeux = (a: Reglage, b: Reglage, k: number): Reglage => ({ferme: lerp(a.ferme, b.ferme, k), ouvre: lerp(a.ouvre, b.ouvre, k), colere: lerp(a.colere, b.colere, k), triste: lerp(a.triste, b.triste, k),
	bas: lerp(a.bas, b.bas, k), arc: lerp(a.arc, b.arc, k), iris: lerp(a.iris, b.iris, k), regard: [lerp(a.regard[0], b.regard[0], k), lerp(a.regard[1], b.regard[1], k)]});
/** @brique yeux — clignement : `t` secondes depuis le début (0,28 s en tout), depuis n'importe quel état */
export const clignerYeux = (etat: Reglage, t: number): Reglage => t <= 0 || t >= 0.28 ? etat : melangerYeux(etat, {...etat, ferme: 1, colere: 0, triste: 0, ouvre: 0}, t < 0.09 ? lisse(t / 0.09) : t < 0.13 ? 1 : 1 - lisse((t - 0.13) / 0.15));

export type OptionsOeil = {
	etat?: string | Partial<Reglage>; /** direction du regard, −1 à 1, y vers le haut ; en repère écran si `cote` est donné */ regard?: P; cote?: 1 | -1;
	/** une seule couleur recolore tout l'œil */ teinte?: string; /** couleurs forcées, prioritaires */ palette?: Partial<Omit<Palette, "tons">> & {tons?: Partial<Record<Ton, string>>};
	/** couleur d'un calque précis, par son nom */ calques?: Record<string, string>; /** calques à ne pas dessiner */ sans?: string[];
	/** dessin d'iris d'un autre œil (clé de IRIS) */ iris?: string; tailleIris?: number;
	/** épaisseur des traits (paupière et trait bas) */ traits?: number; /** longueur des cils, 0 = aucun */ cils?: number; /** cils ajoutés côté tempe */ cilsPlus?: number; /** épaisseur du pli, 0 = aucun */ pli?: number;
	facette?: boolean;
};
export type Remplissage = string | {haut: string; bas: string; y0: number; y1: number};
export type Calque = {nom: string; d: string; f: Remplissage; opacite?: number; /** coupé à l'ouverture, ou à l'ouverture et au disque de l'iris */ dans?: "ouverture" | "iris"};
export type Dessin = {ouverture: string; disque: string; calques: Calque[]};

// ---------------------------------------------------------------- couleur
type HSL = [number, number, number];
const hsl = (c: string): HSL => {const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m, l = (M + m) / 2; if (d < 1e-6) return [0, 0, l]; const h = M === r ? (g - b) / d + (g < b ? 6 : 0) : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h / 6, d / (1 - Math.abs(2 * l - 1)), l];};
const hex = ([h, s, l]: HSL) => {const a = borne(s) * Math.min(l, 1 - l), f = (n: number) => {const k = (n + (((h % 1) + 1) % 1) * 12) % 12; return Math.round(255 * borne(l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, "0");}; return "#" + f(0) + f(8) + f(4);};
/** Clarté de chaque ton par rapport à la teinte : négatif = vers le noir, positif = vers le blanc. */
const NIVEAU: Record<Ton, number> = {noir: -0.96, profond: -0.76, sombre: -0.56, moyen: -0.32, clair: 0, pale: 0.4, lueur: 0.74, eclat: 1};
const deduire = (c: string, t: Ton) => {const [h, s, l] = hsl(c), k = NIVEAU[t]; return t === "eclat" ? "#ffffff" : hex([h, k < 0 ? s * (1 + 0.15 * k) : s, k < 0 ? l * (1 + k) : l + (1 - l) * k]);};
const ecart = (a: number, b: number) => {const d = Math.abs(a - b) % 1; return Math.min(d, 1 - d);};
/** Transporte une couleur relevée avec `de` vers la teinte `vers` : même place dans l'échelle des clartés, teinte et saturation décalées. */
const transporter = (c: string, de: string, vers: string, garderClarte = false) => {
	const [h, s, l] = hsl(c), [h0, s0, l0] = hsl(de), [h1, s1, l1] = hsl(vers), lx = garderClarte ? l : l <= l0 ? l * l1 / l0 : 1 - (1 - l) * (1 - l1) / (1 - l0);
	return hex([h + h1 - h0, s0 < 0.06 ? s1 : Math.min(1, s * Math.min(3, s1 / s0)), lx]);
};
const couleurs = (o: Oeil, opt: OptionsOeil) => {
	const p = o.palette, t = opt.teinte, T = (Object.keys(NIVEAU) as Ton[]).reduce((r, k) => {const b = p.tons?.[k] ?? deduire(p.teinte, k); r[k] = opt.palette?.tons?.[k] ?? (t && k !== "eclat" && k !== "noir" ? transporter(b, p.teinte, t) : b); return r;}, {} as Record<Ton, string>);
	// blancs, cils et fards colorés : suivent la teinte seulement s'ils sont de la même famille qu'elle
	const suit = (c: string) => {if (!t) return c; const [h, s] = hsl(c), [h0, s0] = hsl(p.teinte); if (s <= 0.13 || s0 <= 0.06 || ecart(h, h0) >= 0.17) return c; const [, st, l] = hsl(transporter(c, p.teinte, t, true)), d = ((h - h0 + 1.5) % 1) - 0.5; return hex([hsl(t)[0] + d * 0.25, st * (l > 0.6 ? 0.85 : 1), l]);};
	const q = opt.palette ?? {}, e = {encre: q.encre ?? p.encre, blanc: q.blanc ?? suit(p.blanc), ombre: q.ombre ?? suit(p.ombre), ombre2: q.ombre2 ?? suit(p.ombre2 ?? p.ombre), accent: q.accent ?? suit(p.accent ?? p.encre), accent2: q.accent2 ?? suit(p.accent2 ?? p.accent ?? p.encre), fard: q.fard ?? suit(p.fard ?? p.encre), fard2: q.fard2 ?? suit(p.fard2 ?? p.fard ?? p.encre)};
	return {T, e};
};

// ---------------------------------------------------------------- tracé : nœuds → Bézier
const moins = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1]], long = (a: P) => Math.hypot(a[0], a[1]) || 1e-6;
/** Bézier lisse par les nœuds : tangente du cercle qui passe par trois nœuds, poignées au tiers du segment (aucun dépassement). */
export const segments = (L: N[], ferme = false): S[] => {
	const n = L.length, m = ferme ? n : n - 1, at = (i: number) => L[((i % n) + n) % n] as P, coin = (i: number) => (L[((i % n) + n) % n].length === 3) || (!ferme && (i <= 0 || i >= n - 1)), out: S[] = [];
	const tan = (i: number): P => {const a = moins(at(i), at(i - 1)), b = moins(at(i + 1), at(i)), la = long(a), lb = long(b), t: P = [a[0] / la * lb + b[0] / lb * la, a[1] / la * lb + b[1] / lb * la], lt = long(t); return [t[0] / lt, t[1] / lt];};
	for (let i = 0; i < m; i++) {
		const a: P = [at(i)[0], at(i)[1]], d: P = [at(i + 1)[0], at(i + 1)[1]], l = long(moins(d, a)) / 3, ca = coin(i), cd = coin(i + 1);
		let b: P = a, c: P = d;
		if (!ca) {const t = tan(i); b = [a[0] + t[0] * l, a[1] + t[1] * l];}
		if (!cd) {const t = tan(i + 1); c = [d[0] - t[0] * l, d[1] - t[1] * l];}
		// à un angle vif, la poignée vise celle de l'autre bout : arc simple, sans méplat
		if (ca && cd) {b = [lerp(a[0], d[0], 1 / 3), lerp(a[1], d[1], 1 / 3)]; c = [lerp(a[0], d[0], 2 / 3), lerp(a[1], d[1], 2 / 3)];}
		else if (ca) b = [lerp(a[0], c[0], 0.5), lerp(a[1], c[1], 0.5)];
		else if (cd) c = [lerp(d[0], b[0], 0.5), lerp(d[1], b[1], 0.5)];
		out.push([a, b, c, d]);
	}
	return out;
};
const couper = ([a, b, c, d]: S, t: number): [S, S] => {const m = (p: P, q: P): P => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)], ab = m(a, b), bc = m(b, c), cd = m(c, d), x = m(ab, bc), y = m(bc, cd), z = m(x, y); return [[a, ab, x, z], [z, y, cd, d]];};
const fin = (L: S[]) => L.flatMap((s) => {const [u, r] = couper(s, 1 / 3), [v, w] = couper(r, 1 / 2); return [u, v, w];});
const renverser = (L: S[]): S[] => [...L].reverse().map(([a, b, c, d]) => [d, c, b, a]);
const droite = (a: P, b: P): S => [a, [lerp(a[0], b[0], 1 / 3), lerp(a[1], b[1], 1 / 3)], [lerp(a[0], b[0], 2 / 3), lerp(a[1], b[1], 2 / 3)], b];
const deplacer = (L: S[], f: (x: number, y: number) => P): S[] => L.map((s) => s.map((p) => f(p[0], p[1])) as S);
const debut = (L: S[]) => L[0][0], bout = (L: S[]) => L[L.length - 1][3];
const f1 = (v: number) => String(Math.round(v * 100) / 100), pt = (p: P) => f1(p[0]) + " " + f1(p[1]);
const enD = (L: S[]) => L.length ? "M" + pt(L[0][0]) + L.map((s, i) => (i && long(moins(s[0], L[i - 1][3])) > 0.02 ? "L" + pt(s[0]) : "") + "C" + pt(s[1]) + " " + pt(s[2]) + " " + pt(s[3])).join("") + "Z" : "";
const ovale = (x: number, y: number, rx: number, ry: number, deg = 0): S[] => {const k = 0.5523, a = deg * Math.PI / 180, R = (u: number, v: number): P => [x + u * rx * Math.cos(a) - v * ry * Math.sin(a), y + u * rx * Math.sin(a) + v * ry * Math.cos(a)]; return [[R(1, 0), R(1, k), R(k, 1), R(0, 1)], [R(0, 1), R(-k, 1), R(-1, k), R(-1, 0)], [R(-1, 0), R(-1, -k), R(-k, -1), R(0, -1)], [R(0, -1), R(k, -1), R(1, -k), R(1, 0)]];};
/** Reflet en amande : bout rond côté tempe, bout fin côté nez. */
const amande = (x: number, y: number, l: number, e: number, deg = 0): S[] => {const a = deg * Math.PI / 180, R = (u: number, v: number): P => [x + u * l * Math.cos(a) - v * e * Math.sin(a), y + u * l * Math.sin(a) + v * e * Math.cos(a)]; return [[R(-1, 0.1), R(-0.8, -0.75), R(0.1, -1.1), R(0.62, -0.95)], [R(0.62, -0.95), R(0.98, -0.8), R(1.08, -0.1), R(0.9, 0.3)], [R(0.9, 0.3), R(0.55, 1), R(-0.55, 1.15), R(-0.9, 0.55)], [R(-0.9, 0.55), R(-1, 0.4), R(-1.04, 0.25), R(-1, 0.1)]];};
const branche = ([x1, y1, w1, x2, y2, w2]: number[]): S[] => {const d: P = [x2 - x1, y2 - y1], l = long(d), n: P = [-d[1] / l, d[0] / l], q = (x: number, y: number, w: number): P => [x + n[0] * w / 2, y + n[1] * w / 2], a = q(x1, y1, w1), b = q(x2, y2, w2), c = q(x2, y2, -w2), e = q(x1, y1, -w1), o: P = [x2 + d[0] / l * w2, y2 + d[1] / l * w2]; return [droite(a, b), [b, [lerp(b[0], o[0], 0.8), lerp(b[1], o[1], 0.8)], [lerp(c[0], o[0], 0.8), lerp(c[1], o[1], 0.8)], c], droite(c, e), droite(e, a)];};

// ---------------------------------------------------------------- géométrie d'un état
type Table = {x0: number; x1: number; v: Float64Array};
const NT = 160;
/** y du bord en fonction de x (points de la courbe, puis interpolation). */
const table = (L: S[], x0: number, x1: number): Table => {
	const q: P[] = []; for (const [a, b, c, d] of L) for (let i = 0; i < 16; i++) {const t = i / 16, u = 1 - t; q.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]);} q.push(bout(L));
	const v = new Float64Array(NT + 1); let j = 0;
	for (let i = 0; i <= NT; i++) {const x = lerp(x0, x1, i / NT); while (j < q.length - 2 && q[j + 1][0] < x) j++; const [a, b] = [q[j], q[j + 1]]; v[i] = Math.abs(b[0] - a[0]) < 1e-6 ? b[1] : lerp(a[1], b[1], borne((x - a[0]) / (b[0] - a[0])));}
	return {x0, x1, v};
};
const lire = (T: Table, x: number, hors?: number) => {const u = (x - T.x0) / (T.x1 - T.x0) * NT; if (hors !== undefined && (u < 0 || u > NT)) return hors; const w = borne(u, 0, NT), i = Math.min(NT - 1, Math.floor(w)); return lerp(T.v[i], T.v[i + 1], w - i);};
/** Déplacement adouci le long de l'œil : le contour extérieur suit sans se plier près des coins. */
const adoucir = (T: Table, sigma: number): Table => {
	const m = 70, x0 = T.x0 - m, x1 = T.x1 + m, v = new Float64Array(NT + 1);
	for (let i = 0; i <= NT; i++) {const x = lerp(x0, x1, i / NT); let s = 0, p = 0; for (let k = -12; k <= 12; k++) {const w = Math.exp(-k * k / 32); s += w * lire(T, x + k * sigma / 4, 0); p += w;} v[i] = s / p;}
	return {x0, x1, v};
};
type Base = {haut: S[]; bas: S[]; U: Table; L: Table; xg: number; xd: number; hmax: number; epH: number; epB: number};
const BASES = new WeakMap<Forme, Base>();
const base = (F: Forme): Base => {
	let b = BASES.get(F); if (b) return b;
	const haut = fin(segments(F.haut)), bas = fin(segments(F.bas)), xg = debut(haut)[0], xd = bout(haut)[0], U = table(haut, xg, xd), L = table(bas, xg, xd);
	let hmax = 0; for (let i = 0; i <= NT; i++) hmax = Math.max(hmax, L.v[i] - U.v[i]);
	b = {haut, bas, U, L, xg, xd, hmax, epH: 0, epB: 0}; BASES.set(F, b);
	return b;
};
const champs = (F: Forme, s: Reglage, traits: number) => {
	const B = base(F), {U, L, xg, xd, hmax} = B, dU: Table = {x0: xg, x1: xd, v: new Float64Array(NT + 1)}, dL: Table = {x0: xg, x1: xd, v: new Float64Array(NT + 1)}, C = new Float64Array(NT + 1), E = new Float64Array(NT + 1);
	const q = lerp(0.88, 0.2, borne(s.arc));
	for (let i = 0; i <= NT; i++) {
		const u = i / NT, b = Math.sin(Math.PI * u), h = Math.max(0, L.v[i] - U.v[i]), fr = borne(s.ferme + s.colere * 0.62 * Math.pow(1 - u, 0.75) + s.triste * 0.5 * Math.pow(u, 0.9));
		const A = U.v[i] + q * h; let lp = L.v[i] - s.bas * 0.55 * h * Math.pow(b, 0.7);
		const cf = lisse((fr - 0.55) / 0.45); lp = lerp(lp, Math.min(A, lp), cf);
		const up = Math.min(lp, U.v[i] + fr * (A - U.v[i]) - (s.ouvre * 0.2 * hmax * Math.pow(b, 0.8) + s.triste * 0.08 * hmax * Math.pow(b, 0.8) * (1 - u)) * (1 - fr));
		dU.v[i] = up - U.v[i]; dL.v[i] = lp - L.v[i]; C[i] = Math.pow(fr, 1.5) * Math.pow(b, 0.5); E[i] = cf * Math.pow(b, 0.5);
	}
	const lU = adoucir(dU, 30), lL = adoucir(dL, 30), lP = adoucir(dU, 80), tC: Table = {x0: xg, x1: xd, v: C}, tE: Table = {x0: xg, x1: xd, v: E};
	const cx = (x: number) => borne(x, xg, xd), att = (x: number) => lisse((x - xg - 20) / 90) * lisse((xd - x) / 110);
	/** cils du nez : descendent avec la paupière sans s'écraser ni se casser au coin */
	const x0 = xg + 34, suit = (x: number) => x > x0 ? lire(lU, x, 0) : lire(lU, x0, 0) * (0.35 + 0.65 * lisse((x - xg + 40) / 74));
	/** paupière : suit le bord de l'ouverture, s'amincit un peu en se fermant */
	const haut = (x: number, y: number): P => {const hh = Math.max(0, lire(U, cx(x)) - y), k = lisse(hh / 14), ep = lerp(1, traits, att(x)) * (1 - 0.42 * lire(tC, x, 0)); return [x, y + lerp(lire(dU, x, 0), suit(x), k) + hh * (1 - ep)];};
	const bas = (x: number, y: number): P => {const hh = Math.max(0, y - lire(L, cx(x))), k = lisse(hh / 12), ep = lerp(1, traits, att(x)) * (1 - 0.6 * lire(tE, x, 0)); return [x, y + lerp(lire(dL, x, 0), lire(lL, x, 0), k) - hh * (1 - ep)];};
	const pli = (x: number, y: number): P => [x, y + 0.42 * lire(lP, x, 0)];
	/** contour extérieur : on déplace les nœuds puis on retrace, pour garder des courbes nettes ; les cils du nez suivent sans passer sous le coin */
	const yg = debut(B.haut)[1], contour = (L: N[], coin = true): N[] => L.map((p, i) => {if (coin && i === 0) return p; let y = haut(p[0], p[1])[1]; if (p[0] < x0) {y = p[1] + suit(p[0]); if (p[1] < yg) y = Math.min(y, Math.max(p[1], yg - 0.4 * (yg - p[1])));} return [p[0], y, ...p.slice(2)] as N;});
	return {B, haut, bas, pli, contour};
};

// ---------------------------------------------------------------- assemblage
/** @brique yeux — calques vectoriels nommés d'un œil propre (chemins « d » + couleurs), pour le canevas, le SVG ou Figma */
export const calquesOeil = (o: Oeil, IRIS: Record<string, Iris>, opt: OptionsOeil = {}): Dessin => {
	const F = o.forme, s: Reglage = typeof opt.etat === "string" ? ETATS_YEUX[opt.etat] ?? R0 : {...R0, ...opt.etat}, {T, e} = couleurs(o, opt), {B, haut, bas, pli, contour} = champs(F, s, opt.traits ?? 1), out: Calque[] = [];
	const mis = (nom: string, L: S[] | string, f: Remplissage, dans?: Calque["dans"], opacite?: number) => {if (opt.sans?.includes(nom)) return; const d = typeof L === "string" ? L : enD(L); if (d) out.push({nom, d, f: opt.calques?.[nom] ?? f, dans, opacite});};
	const bHaut = deplacer(B.haut, haut), bBas = deplacer(B.bas, bas), ouverture = enD([...bHaut, ...renverser(bBas)]);
	// blanc et ombre portée
	mis("blanc", "M-60 -60H640V450H-60Z", e.blanc, "ouverture");
	const nappe = (L: N[]) => {const g = fin(segments(L)), a = debut(g), z = bout(g); return deplacer([droite([-60, -90], [640, -90]), droite([640, -90], [640, z[1]]), droite([640, z[1]], z), ...renverser(g), droite(a, [-60, a[1]]), droite([-60, a[1]], [-60, -90])], (x, y) => [x, y < 0 ? y : y + (haut(x, lire(B.U, borne(x, B.xg, B.xd)))[1] - lire(B.U, borne(x, B.xg, B.xd))) * 0.85]);};
	if (F.ombre2) mis("blanc-ombre-2", nappe(F.ombre2), e.ombre2, "ouverture");
	mis("blanc-ombre", nappe(F.ombre), e.ombre, "ouverture");
	// iris : dessiné dans son repère, ramené à la place prévue dans l'œil
	const I = IRIS[opt.iris ?? o.iris], [ax, ay, arx, ary] = I.r, k = (opt.tailleIris ?? 1) * s.iris, [px, py, prx, pry] = o.place, ry0 = opt.regard ?? [0, 0], gx = borne((ry0[0] + s.regard[0]) * (opt.cote ?? 1), -0.7, 0.7), gy = borne(ry0[1] + s.regard[1], -0.7, 0.7);
	const cx = px + gx * prx * 0.5, cy = py - gy * pry * 0.3 + (1 - k) * pry * 0.12, kx = prx / arx * k, ky = pry / ary * k, M = (x: number, y: number): P => [cx + (x - ax) * kx, cy + (y - ay) * ky];
	const disque = enD(ovale(cx, cy, prx * k, pry * k)), teint = (f: CalqueIris["f"], L: S[]): Remplissage => {if (typeof f === "string") return T[f]; const ys = L.flat().map((p) => p[1]); return {haut: T[f[0]], bas: T[f[1]], y0: Math.min(...ys), y1: Math.max(...ys)};};
	// iris d'un autre œil : ses reflets hauts redescendent sous la paupière
	let dr = 0; if (opt.iris && opt.iris !== o.iris) for (const c of I.calques) {const q = c.a ?? c.o; if (!q || !/^reflet/.test(c.nom) || c.nom === "reflet-halo" || q[1] > ay) continue; const [x, y] = M(q[0], q[1]); dr = Math.max(dr, lire(B.U, borne(x, B.xg, B.xd)) + q[3] * ky + 8 - y);}
	// ombre de la paupière sur l'iris, sous les reflets
	let voile = !I.ombre; const ombrer = () => {voile = true; mis("iris-ombre", nappe(F.ombre.map((p) => [p[0], p[1] - 6]) as N[]), e.encre, "iris", I.ombre);};
	for (const c of I.calques) {
		if (!voile && c.nom.startsWith("reflet")) ombrer();
		const M2 = dr > 0 && /^reflet/.test(c.nom) && (c.a ?? c.o ?? [0, 1e3])[1] < ay + ary * 0.2 ? (x: number, y: number): P => {const p = M(x, y); return [p[0], p[1] + dr];} : M;
		const L = deplacer(c.d ? segments(c.d, true) : c.o ? ovale(c.o[0], c.o[1], c.o[2], c.o[3], c.o[4]) : c.a ? amande(c.a[0], c.a[1], c.a[2], c.a[3], c.a[4]) : [], M2), f = c.b ? T[typeof c.f === "string" ? c.f : c.f[0]] : teint(c.f, L);
		mis("iris-" + c.nom, c.b ? c.b.map((b) => enD(deplacer(branche(b), M))).join("") : L, f, c.libre ? "ouverture" : "iris");
	}
	if (!voile) ombrer();
	// traits : trait bas, cils du bas, paupière, fard, cils
	const ext = segments(F.dessus), sous = segments(F.dessous), pointe = bout(ext), coin = bout(B.haut), ai = F.aile;
	const mi: P = ai ? [ai[0] + 7, ai[1] - 10] : [lerp(coin[0], pointe[0], 0.45), lerp(coin[1], pointe[1], 0.45) - 5];
	if (opt.facette && F.facette) {mis("facette-cerne", deplacer(fin(segments(F.facette.cerne, true)), bas), e.encre);}
	mis("trait-bas", [...deplacer([...B.bas], (x, y) => {const p = bas(x, y); return [p[0], p[1] - 1.4];}), droite(coin, mi), droite(mi, pointe), ...deplacer(fin(renverser(sous)), bas)], e.encre);
	if (opt.facette && F.facette) mis("facette", deplacer(fin(segments(F.facette.d, true)), bas), e.accent2);
	const kc = opt.cils ?? 1, cil = (L: N[]): N[] => {const a = L[0], b = L[L.length - 1], m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; return L.map((p, i) => i === 0 || i === L.length - 1 ? p : [m[0] + (p[0] - m[0]) * kc, m[1] + (p[1] - m[1]) * kc, ...p.slice(2)] as N);};
	/** un cil suit le bord à sa racine, d'un bloc */
	const poser = (t: Trace, f: (x: number, y: number) => P) => {const L = cil(t.d), a = L[0], b = L[L.length - 1], x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, q = f(x, y); return deplacer(segments(L, true), (u, v) => [u + q[0] - x, v + q[1] - y]);};
	if (kc > 0.01) (F.cilsBas ?? []).forEach((t, i) => mis("cil-bas-" + (i + 1), poser(t, bas), e[t.f]));
	const inter: S[] = ai ? [droite(pointe, ai), droite(ai, coin)] : [droite(pointe, coin)];
	mis("paupiere", [...segments(contour(F.dessus)), ...inter, ...renverser(deplacer(B.haut, (x, y) => {const p = haut(x, y); return [p[0], p[1] + 1.4];}))], e.encre);
	(F.fard ?? []).forEach((t, i) => mis("fard-" + (i + 1), segments(contour(t.d, false), true), e[t.f]));
	if (kc > 0.01) (F.cils ?? []).forEach((t, i) => mis("cil-" + (i + 1), poser(t, haut), e[t.f]));
	if (opt.cilsPlus) {
		const T0 = table(fin(ext.filter((g) => g[3][0] > g[0][0] && g[0][0] >= B.xg - 5)), B.xg, B.xd);
		for (let j = 0; j < opt.cilsPlus; j++) {const x = B.xd - 22 - j * 32, y = lire(T0, x) + 5, a = -0.72 - j * 0.17, l = (62 - j * 7) * Math.max(kc, 0.3), z: P = [x + Math.cos(a) * l, y + Math.sin(a) * l]; mis("cil-plus-" + (j + 1), poser({f: "encre", d: [[x - 8, y, 1], [x + l * 0.3, y - l * 0.32], [z[0], z[1], 1], [x + l * 0.5, y - l * 0.14], [x + 9, y + 3, 1]]}, haut), e.encre);}
	}
	// œil fermé : un seul trait net, qui prend la place de la paupière et du trait bas en fin de fermeture
	const fe = lisse((s.ferme - 0.84) / 0.16);
	if (fe > 0.001) {
		for (let i = out.length - 1; i >= 0; i--) {const c = out[i]; if (!c.nom.startsWith("cil-plus")) {if (fe > 0.999) out.splice(i, 1); else c.opacite = (c.opacite ?? 1) * (1 - fe);} else if (fe > 0.999) out.splice(i, 1);}
		const [ng, nd, ar] = [debut(B.haut), bout(B.haut), borne(s.arc)], um = (B.xg + B.xd) / 2, h = lire(B.L, um) - lire(B.U, um), w = pointe[0] - nd[0], tr = opt.traits ?? 1;
		const z: P = [nd[0] + w * 0.62, lerp(nd[1] + h * 0.22, nd[1] + h * 0.62, ar)], g0: P = [ng[0] + 4, ng[1] - lerp(0, -4, ar)], fl = lerp(lire(B.L, um) - h * 0.08, lire(B.U, um) + h * 0.26, ar) - (g0[1] + z[1]) / 2;
		const E = borne(h * 0.2, 15, 24) * tr, axe = (u: number): P => [lerp(g0[0], z[0], u), lerp(g0[1], z[1], u) + fl * (1 - Math.pow(Math.abs(2 * u - 1), 2.1))], nor = (u: number): P => {const a = axe(u - 0.01), b = axe(u + 0.01), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];};
		const cote = (e: (u: number) => number, us: number[]) => us.map((u) => {const p = axe(u), n = nor(u), v = e(u); return [p[0] + n[0] * v, p[1] + n[1] * v] as N;}), us = [0.1, 0.24, 0.4, 0.56, 0.72, 0.86], ep = (u: number) => E * 0.5 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.02)), 0.6);
		mis("trait-ferme", segments([[g0[0], g0[1], 1], ...cote(ep, us), [z[0], z[1], 1], ...cote((u) => -ep(u), [...us].reverse())], true), e.encre, undefined, fe);
		// cils de l'œil fermé : autant que l'œil en montre, deux au minimum, vers la tempe
		const nb = kc > 0.01 ? Math.max(2, Math.min(4, (F.cils?.length ?? 0) - 1)) + (opt.cilsPlus ? 1 : 0) : 0;
		for (let j = 0; j < nb; j++) {const u = 0.9 - j * 0.115, p = axe(u), n = nor(u), sg = ar > 0.5 ? 1 : -1, t: P = [-n[1], n[0]], l = E * (1.75 - j * 0.22) * kc, a: P = [p[0] + n[0] * sg * E * 0.2, p[1] + n[1] * sg * E * 0.2], q = (k: number, m: number): P => [a[0] + (n[0] * sg * k + t[0] * m) * l, a[1] + (n[1] * sg * k + t[1] * m) * l]; mis("cil-ferme-" + (j + 1), segments([[...q(0, -0.26), 1], q(0.42, 0.12), [...q(0.8, 0.72), 1], q(0.3, 0.42), [...q(0, 0.26), 1]] as N[], true), e.encre, undefined, fe);}
	}
	// pli : ramené vers son axe quand on l'affine
	const kp = opt.pli ?? 1;
	if (kp > 0.01) {
		const G = segments(F.pli, true), xs = F.pli.map((p) => p[0]), a = F.pli.findIndex((p) => p[0] === Math.max(...xs)), th = kp === 1 ? null : [table(G.slice(0, a), Math.min(...xs), Math.max(...xs)), table(renverser(G.slice(a)), Math.min(...xs), Math.max(...xs))];
		mis("pli", deplacer(fin(G), (x, y) => {const m = th ? (lire(th[0], x) + lire(th[1], x)) / 2 : y; return pli(x, m + (y - m) * kp);}), e.encre);
	}
	return {ouverture, disque, calques: out};
};

/** @brique yeux — dessine en Canvas2D les calques d'un œil propre (le contexte porte déjà l'échelle et le miroir, repère 576 × 384) */
export const peindreOeil = (g: CanvasRenderingContext2D, D: Dessin) => {
	const o = new Path2D(D.ouverture), i = new Path2D(D.disque);
	for (const c of D.calques) {
		g.save(); if (c.dans) g.clip(o); if (c.dans === "iris") g.clip(i);
		if (c.opacite !== undefined) g.globalAlpha *= c.opacite;
		if (typeof c.f === "string") g.fillStyle = c.f; else {const d = g.createLinearGradient(0, c.f.y0, 0, c.f.y1); d.addColorStop(0, c.f.haut); d.addColorStop(1, c.f.bas); g.fillStyle = d;}
		g.fill(new Path2D(c.d)); g.restore();
	}
};
/** @brique yeux — le même œil en SVG à calques nommés (contenu d'un <g>, `id` unique dans la page), pour une planche sans navigateur ou Figma */
export const svgOeil = (D: Dessin, id: string) => {
	const G: string[] = [], c = D.calques.map((q, j) => {let f = q.f as string; if (typeof q.f !== "string") {G.push(`<linearGradient id="${id}g${j}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${f1(q.f.y0)}" y2="${f1(q.f.y1)}"><stop offset="0" stop-color="${q.f.haut}"/><stop offset="1" stop-color="${q.f.bas}"/></linearGradient>`); f = `url(#${id}g${j})`;}
		const p = `<path id="${id}-${q.nom}" d="${q.d}" fill="${f}"${q.opacite === undefined ? "" : ` opacity="${q.opacite}"`}/>`; return q.dans ? `<g clip-path="url(#${id}o)">${q.dans === "iris" ? `<g clip-path="url(#${id}i)">${p}</g>` : p}</g>` : p;});
	return `<defs><clipPath id="${id}o"><path d="${D.ouverture}"/></clipPath><clipPath id="${id}i"><path d="${D.disque}"/></clipPath>${G.join("")}</defs>${c.join("")}`;
};
