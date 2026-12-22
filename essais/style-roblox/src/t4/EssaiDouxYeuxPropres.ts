// Yeux 2 et 3 de la planche REDESSINÉS au propre à la demande de Sacha (22/12/2026) : tracés neufs, peu de nœuds, courbes de Bézier.
// Les originaux (yeux5.json, yeux*.json) ne sont ni lus ni modifiés. Repère des calques d'origine (576 × 384), tempe vers +x.
// Calques, du dessous au dessus : blanc, blanc-ombre, iris-* (disque, vert-sombre, vert-moyen, vert-clair, lueur, pupille-halo, pupille,
// masse-haut, reflet-*), trait-bas, paupiere-haute, cils, pli. Clignement et expressions : `ferme`, `ouvre`, `colere`, `bas` déplacent les nœuds.
import {Color, SRGBColorSpace} from "three";

type G = CanvasRenderingContext2D;
type P = [number, number];
export type OeilPropre = {
	/** 2 = œil d'origine redressé (iris à masse sombre), 3 = œil embelli */ forme: 2 | 3; /** dessin de l'iris, si différent de la forme */ iris?: 2 | 3;
	ferme?: number; ouvre?: number; /** paupière qui tombe côté nez */ colere?: number; /** paupière du bas qui remonte */ bas?: number; /** paupière qui tombe côté tempe */ triste?: number;
	/** étirement en largeur, taille, pente (px au coin externe, + = relevé) */ large?: number; k?: number; pente?: number; /** taille de l'iris */ r?: number;
	encre?: string; cils?: number; pli?: number; epais?: number; /** joie : œil fermé en arc (1) ou en chevron « > < » (2) */ rit?: 0 | 1 | 2;
};
type Forme = {sur: P[]; sous: P[]; pointe: P; pliH: P[]; pliB: P[]; iris: [number, number, number, number]; encre: string; blanc: string};
/** Bord du bas du blanc : du coin du nez au coin externe, un seul arc. */
const BAS: P[] = [[77, 304], [104, 325], [150, 338], [200, 345], [245, 346], [290, 338], [332, 320], [373, 295], [410, 262], [438, 226], [453, 191]];
/** Épaisseur du trait bas à chaque nœud de BAS : naît au tiers, s'épaissit vers la tempe. */
const EP_BAS = [0, 2.5, 5.5, 7.5, 8.5, 8.5, 9, 10.5, 12.5, 15, 18];
const FORMES: Record<2 | 3, Forme> = {
	3: {sur: [[70, 313], [92, 243], [143, 163], [205, 108], [284, 78], [350, 92], [405, 123], [446, 162]], sous: [[77, 304], [98, 250], [147, 180], [190, 128], [235, 104], [284, 97], [334, 105], [385, 134], [425, 164], [453, 191]], pointe: [494, 173],
		pliH: [[58, 226], [99, 146], [148, 77], [212, 33], [285, 15], [345, 24], [395, 48], [451, 93]], pliB: [[58, 226], [109, 151], [158, 88], [217, 44], [285, 25], [343, 32], [393, 54], [451, 93]], iris: [249, 225.6, 109.5, 116.5], encre: "#33191a", blanc: "#f4f0f3"},
	2: {sur: [[70, 313], [90, 250], [143, 171], [205, 124], [284, 102], [350, 112], [405, 134], [446, 164]], sous: [[77, 304], [98, 256], [147, 189], [190, 147], [235, 126], [284, 120], [334, 126], [385, 146], [425, 168], [453, 191]], pointe: [494, 174],
		pliH: [[58, 226], [99, 151], [148, 93], [212, 53], [285, 36], [345, 44], [395, 65], [451, 98]], pliB: [[58, 226], [109, 156], [158, 104], [217, 64], [285, 46], [343, 52], [393, 71], [451, 98]], iris: [240, 211, 119, 126], encre: "#0f0d10", blanc: "#fbf9fd"},
};
const interp = (L: P[], x: number) => {if (x <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (x <= L[i][0]) {const [a, b] = [L[i - 1], L[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]);} return L[L.length - 1][1];};
/** Nœuds → courbe de Bézier continue en tangente (Catmull-Rom), à la suite du chemin en cours. */
const suite = (g: G | Path2D, L: P[], t = 1 / 6) => {for (let i = 0; i < L.length - 1; i++) {const a = L[Math.max(0, i - 1)], b = L[i], c = L[i + 1], d = L[Math.min(L.length - 1, i + 2)]; g.bezierCurveTo(b[0] + (c[0] - a[0]) * t, b[1] + (c[1] - a[1]) * t, c[0] - (d[0] - b[0]) * t, c[1] - (d[1] - b[1]) * t, c[0], c[1]);}};
const forme = (dessus: P[], dessous: P[]) => {const p = new Path2D(), r = [...dessous].reverse(); p.moveTo(...dessus[0]); suite(p, dessus); p.lineTo(...r[0]); suite(p, r); p.closePath(); return p;};
const amande = (x: number, y: number, l: number, e: number, deg: number) => {const p = new Path2D(), a = deg * Math.PI / 180, R = (u: number, v: number): P => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]; const b = (u: number, v: number, q: number, w: number, s: number, t: number) => p.bezierCurveTo(...R(u, v), ...R(q, w), ...R(s, t)); p.moveTo(...R(-l, 0)); b(-l * 0.9, -e * 1.15, -l * 0.15, -e * 1.45, l, -e * 0.35); b(l * 1.08, e * 0.35, l * 0.1, e * 1.35, -l, 0); p.closePath(); return p;};
const ton = (c: string, l: number, s = 1, dh = 0) => {const h = {h: 0, s: 0, l: 0}; new Color(c).getHSL(h, SRGBColorSpace); return "#" + new Color().setHSL((h.h + dh + 1) % 1, h.s < 0.08 ? h.s : Math.min(0.9, h.s * s), l, SRGBColorSpace).getHexString();};

/** Iris 2 : masse sombre, pupille en ovale pointu, quatre verts francs, lueur basse, reflet en amande. Dessiné autour de (240, 211). */
const iris2 = (g: G, c: string) => {
	const plein = (p: Path2D, f: string | CanvasGradient) => {g.fillStyle = f; g.fill(p);}, ov = (k: number, dy = 0) => {const p = new Path2D(); p.ellipse(240, 211 + dy, 119 * k, 126 * k, 0, 0, 7); return p;}, noir = "#0f0d10";
	const chem = (dep: P, ...s: [P, P, P][]) => {const p = new Path2D(); p.moveTo(...dep); for (const [a, b, d] of s) p.bezierCurveTo(...a, ...b, ...d); p.closePath(); return p;};
	const VS = ton(c, 0.3, 1.05), VM = ton(c, 0.55, 1.5), VC = ton(c, 0.63, 1.7), VL = ton(c, 0.71, 2.1, 0.008);
	plein(ov(1), noir); // iris-disque
	g.save(); g.clip(ov(0.93));
	const d = g.createLinearGradient(0, 180, 0, 330); d.addColorStop(0, VS); d.addColorStop(1, ton(c, 0.4, 1.05)); g.fillStyle = d; g.fillRect(100, 60, 280, 300); // iris-vert-sombre
	g.save(); g.clip(ov(0.85));
	const m = g.createLinearGradient(0, 205, 0, 320); m.addColorStop(0, VM); m.addColorStop(1, VC); plein(chem([128, 240], [[165, 212], [200, 214], [240, 214]], [[285, 214], [320, 220], [350, 246]], [[340, 330], [140, 350], [128, 240]]), m); // iris-vert-moyen
	plein(chem([150, 262], [[172, 240], [196, 244], [222, 288]], [[250, 238], [282, 236], [312, 254]], [[306, 330], [160, 336], [150, 262]]), ton(c, 0.64, 1.9)); // iris-vert-clair
	plein(chem([176, 276], [[192, 262], [208, 272], [222, 296]], [[238, 268], [262, 258], [288, 272]], [[282, 330], [186, 330], [176, 276]]), VL); // iris-vert-pale
	g.restore();
	const lu = new Path2D(); lu.ellipse(231, 303, 43, 12, 0, 0, 7); plein(lu, ton(c, 0.8, 2.3, 0.012)); // iris-lueur
	g.restore();
	plein(chem([195, 206], [[198, 244], [210, 272], [223, 290]], [[236, 272], [249, 244], [251, 204]], [[240, 200], [206, 200], [195, 206]]), VS); // pupille-halo
	plein(chem([196, 190], [[196, 228], [209, 256], [223, 272]], [[237, 256], [250, 228], [250, 190]], [[240, 180], [206, 180], [196, 190]]), noir); // pupille
	g.save(); g.clip(ov(1)); plein(chem([100, 246], [[128, 240], [142, 206], [160, 204]], [[176, 203], [184, 218], [197, 214]], [[214, 206], [236, 206], [249, 208]], [[254, 186], [262, 182], [272, 190]], [[292, 206], [318, 212], [328, 226]], [[338, 236], [350, 214], [380, 190]], [[380, 40], [100, 40], [100, 246]]), noir); g.restore(); // iris-masse-haut
	plein(amande(319, 181, 50, 17, -21), VS); plein(amande(321, 180, 37, 9.5, -21), "#ffffff"); // reflet-amande et son bord
	const r = new Path2D(); r.ellipse(287, 206, 12, 8.5, -0.2, 0, 7); plein(r, "#ffffff"); const q = new Path2D(); q.arc(207, 263, 5.5, 0, 7); plein(q, "#ffffff"); // reflet-rond, reflet-point
	plein(amande(146, 262, 15, 4.5, -28), "#f2fbf8"); // reflet-bord
};

/** `g` centré sur l'œil, px du canevas du visage ; `s` = côté ; `iris3(g, r)` = iris détaillé de l'œil 3 (dessiné en 0, 0). */
export const dessinerPropre = (g: G, o: OeilPropre, s: 1 | -1, c: string, reg: P, iris3: (g: G, r: number) => void) => {
	const F = FORMES[o.forme], K = 0.7465 * (o.k ?? 1), enc = o.encre ?? F.encre, cx = 264, cy = 251, cl = (x: number) => Math.sin(Math.PI * Math.max(0, Math.min(1, (x - 77) / 376)));
	const pen = (x: number) => -(o.pente ?? 0) * Math.max(-0.4, (x - 264) / 188), bas = (x: number, y: number) => y - (o.bas ?? 0) * 60 * cl(x);
	const Lo = BAS.map(([x, y]) => [x, bas(x, y) + pen(x)] as P);
	const dy = (x: number) => {const xx = Math.max(77, Math.min(453, x)); return (o.ferme ?? 0) * (interp(BAS, xx) - (o.bas ?? 0) * 60 * cl(xx) - interp(F.sous, xx)) + (o.colere ?? 0) * 95 * cl(xx) * Math.pow(Math.max(0, 1 - (xx - 77) / 376), 0.55) + (o.triste ?? 0) * 80 * cl(xx) * Math.pow((xx - 77) / 376, 0.6) - (o.ouvre ?? 0) * 30 * cl(xx);};
	const T = (L: P[], k = 1) => L.map(([x, y]) => [x, y + dy(x) * k + pen(x)] as P), sous = T(F.sous), ep = o.epais ?? 1, sur = T(F.sur).map(([x, y], i) => {const u = F.sur[i], h = interp(F.sous, Math.max(77, u[0])) - u[1]; return [x, y - h * (ep - 1)] as P;}), pointe: P = [F.pointe[0], F.pointe[1] + pen(F.pointe[0]) + 0];
	if (o.rit) {
		// un seul trait plein, effilé aux deux bouts, à l'encre des paupières ; deux cils courts à la tempe
		g.save(); g.scale(s * K * (o.large ?? 1), K); g.translate(-cx, -cy); g.fillStyle = enc; const e = 15 * ep;
		if (o.rit === 1) {
			g.fill(forme([[66, 290], [104, 212], [172, 150], [262, 126], [352, 146], [420, 202], [474, 276]], [[66, 290], [118, 230], [184, 180 + e * 0.5], [262, 160 + e * 0.6], [342, 176 + e * 0.5], [406, 222], [474, 276]]));
			for (const [x, y, a, l] of [[430, 214, -0.42, 46], [396, 178, -0.72, 38]] as const) g.fill(forme([[x - 8, y - 6], [x + Math.cos(a) * l * 0.6, y + Math.sin(a) * l * 0.75], [x + Math.cos(a) * l, y + Math.sin(a) * l]], [[x + 6, y + 12], [x + Math.cos(a) * l * 0.65, y + Math.sin(a) * l * 0.45], [x + Math.cos(a) * l, y + Math.sin(a) * l]]));
		} else {
			const q = new Path2D(); q.moveTo(462, 118); q.quadraticCurveTo(300, 160, 96, 214 - e); q.quadraticCurveTo(82, 222, 96, 232 + e * 0.3); q.quadraticCurveTo(300, 290, 452, 338); q.quadraticCurveTo(330, 272, 188, 224); q.quadraticCurveTo(330, 184, 462, 118); q.closePath(); g.fill(q);
		}
		g.restore(); return;
	}
	g.save(); g.scale(s * K * (o.large ?? 1), K); g.translate(-cx, -cy); const px = Math.abs(g.getTransform().d);
	// blanc, d'un seul tenant
	const ouv = forme(sous, Lo); g.save(); g.clip(ouv); g.fillStyle = F.blanc; g.fillRect(0, 0, 576, 384);
	// blanc-ombre : portée par la paupière
	const omb = (h: number) => {const p = new Path2D(), b = sous.map(([x, y]) => [x, y + h * (0.35 + 0.65 * cl(x)) + 8 * Math.max(0, (x - 264) / 188)] as P).reverse(); p.moveTo(-40, -120); p.lineTo(620, -120); p.lineTo(b[0][0] + 30, b[0][1]); p.lineTo(...b[0]); suite(p, b); p.closePath(); return p;};
	if (o.forme === 3) {g.save(); g.filter = `blur(${11 * px}px)`; g.fillStyle = "rgba(92,66,112,0.72)"; g.fill(omb(20)); g.restore();} else {g.fillStyle = "#cbc3d6"; g.fill(omb(34));}
	// iris
	const I = FORMES[o.iris ?? o.forme].iris, k = o.r ?? 1, ry = I[3] * k, ix = I[0] + Math.max(-0.6, Math.min(0.6, reg[0] * s)) * ry * 0.4 / (o.large ?? 1), iy = I[1] - reg[1] * ry * 0.3 + (1 - k) * 8 + pen(I[0]);
	g.save(); g.translate(ix, iy); g.scale(1 / (o.large ?? 1), 1); if ((o.iris ?? o.forme) === 2) {g.scale(k, k); g.translate(-240, -211); iris2(g, c);} else {g.scale(s, 1); iris3(g, ry);} g.restore();
	// ombre de la paupière sur l'iris
	g.save(); g.filter = `blur(${8 * px}px)`; g.fillStyle = "rgba(30,14,40,0.34)"; g.fill(omb(o.forme === 3 ? 16 : 8)); g.restore();
	g.restore();
	g.fillStyle = enc;
	// trait-bas : unique, rejoint la pointe
	const Nrm = Lo.map((p, i) => {const a = Lo[Math.max(0, i - 1)], b = Lo[Math.min(Lo.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), e = EP_BAS[i] * ep; return [p[0] - (b[1] - a[1]) / l * e, p[1] + (b[0] - a[0]) / l * e] as P;});
	g.fill(forme(Lo.map(([x, y], i) => [x, y - (i ? 1 : 0)] as P), Nrm));
	// paupiere-haute : pleine au milieu, effilée vers le nez, pointe externe commune avec le trait du bas
	const p = new Path2D(), fin = sur[sur.length - 1], co = Lo[Lo.length - 1], bo = Nrm[Nrm.length - 1], rs = [...sous].reverse(); p.moveTo(...sur[0]); suite(p, sur); p.quadraticCurveTo(fin[0] + 14, fin[1] + 13, pointe[0], pointe[1]); p.quadraticCurveTo(bo[0] + 14, bo[1] - 8, bo[0], bo[1]); p.lineTo(...co); p.lineTo(...rs[0]); suite(p, rs); p.closePath(); g.fill(p);
	// cils (option)
	for (let j = 0; j < (o.cils ?? 0); j++) {const x = 428 - j * 34, y = interp(sur, x) + 3, a = -0.62 - j * 0.16, l = 44 - j * 6, q = new Path2D(), e: P = [x + Math.cos(a) * l, y + Math.sin(a) * l]; q.moveTo(x - 9, y); q.quadraticCurveTo(x + l * 0.35, y - 6, ...e); q.quadraticCurveTo(x + l * 0.5, y + 6, x + 9, y + 8); q.closePath(); g.fill(q);}
	// pli
	if ((o.pli ?? 1) > 0) {g.globalAlpha = o.pli ?? 1; g.fill(forme(T(F.pliH, 0.55), T(F.pliB, 0.55))); g.globalAlpha = 1;}
	g.restore();
};
