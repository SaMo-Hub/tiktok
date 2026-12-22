// Visages « manga fin » du style t4 (15/12/2026) : peints directement sur la texture de la tête (cylindre bombé).
// Traits fins, yeux en amande à paupière épaisse, nez en deux points, bouche courte. Nos propres dessins.
import * as THREE from "three";
import {passeCourante, recente} from "./Passe4";
import {G, alea, melange, nuance, toile} from "./Tex4";
import {OEIL_TRACES} from "./OeilSacha";
import {CALQUES_A_CHARGER, ExprAnim, PisteExpr, composerVisage, etatVisage, exprA, oeilDeTete} from "./VisageAnime";

/** Expressions (liste complète et réglages des visages-images dans `VisageAnime.ts`). */
export type Expr = ExprAnim;
export type {PisteExpr};
export type VisageOpts = {yeuxY?: number; boucheY?: number; peau: string; expr: Expr | PisteExpr;
	/** Temps (s) et graine du personnage : clignement doux, transitions d'expression, bouche qui tremble (visages-images). */
	t?: number; graine?: number; ouverts?: boolean; iris?: string; ferme?: boolean; parle?: number; regard?: [number, number]; joues?: boolean; lueur?: boolean; barbe?: string; sourcil?: string; styleYeux?: StyleYeux; motif?: Motif; formeOeil?: FormeOeil;
	/** Visage dessiné à plat dans Figma (public/visages/<nom>.png, tête vue de face) : projeté tel quel sur la tête. */
	image?: string;
	/** Bouche qui parle « à plat » (a52 v2, 22/12/2026) : 3 ouvertures (fermée, entrouverte, ouverte), hauteur ouverte ≈ 1/3 de la largeur. */
	plat?: boolean};
/** Styles d'yeux à l'essai (15/12/2026), d'après les références de Sacha. Motifs et dessins originaux. */
export type StyleYeux = "vivant" | "cristal" | "motif" | "galaxie" | "manhwa" | "bijou";
export type Motif = "lune" | "flamme" | "etoile";

// Repère : unités de tête (x vers la droite du spectateur, y vers le haut, origine au centre de la tête).
const LARG = 1024, HAUT = 512, R = 0.6, H = 1.2;
const PX = LARG / (2 * Math.PI * R), PY = HAUT / H;
const X = (x: number) => LARG / 2 + x * PX, Y = (y: number) => HAUT / 2 - y * PY;
const TRAIT = "#120a0e";
let ST: StyleYeux = "vivant", MOTIF: Motif = "lune", LINER = TRAIT;
const K_OUV: Record<StyleYeux, number> = {vivant: 1, cristal: 1.18, motif: 1.2, galaxie: 1.25, manhwa: 0.74, bijou: 1.5};
const K_IRIS: Record<StyleYeux, number> = {vivant: 1, cristal: 1.02, motif: 0.9, galaxie: 1.08, manhwa: 0.95, bijou: 1.16};

type Oeil = {ouv: number; iris: number; tilt: number; forme: "ouvert" | "arcHaut" | "arcBas" | "croix" | "vide"};
type Reglage = {oeil: Oeil; sourcilInt: number; sourcilExt: number; sourcilY: number; asym?: number; bouche: "chat" | "trait" | "o" | "rire" | "sourire" | "moue" | "bas" | "vague" | "dents"; joues?: boolean};
const O = (ouv: number, iris = 1, tilt = 0, forme: Oeil["forme"] = "ouvert"): Oeil => ({ouv, iris, tilt, forme});
const REGLAGES: Record<Expr, Reglage> = {
	neutre: {oeil: O(0.72), sourcilInt: -0.01, sourcilExt: 0.0, sourcilY: 0.17, bouche: "trait"},
	sourire: {oeil: O(0.8), sourcilInt: 0.01, sourcilExt: 0.0, sourcilY: 0.19, bouche: "sourire"},
	determine: {oeil: O(0.7, 1, 0.012), sourcilInt: -0.05, sourcilExt: 0.02, sourcilY: 0.16, bouche: "trait"},
	surpris: {oeil: O(1.25, 0.78), sourcilInt: 0.03, sourcilExt: 0.02, sourcilY: 0.25, bouche: "o"},
	joie: {oeil: O(1, 1, 0, "arcHaut"), sourcilInt: 0.02, sourcilExt: 0.0, sourcilY: 0.2, bouche: "rire", joues: true},
	calme: {oeil: O(1, 1, 0, "arcBas"), sourcilInt: 0.0, sourcilExt: 0.0, sourcilY: 0.17, bouche: "sourire"},
	mepris: {oeil: O(0.5, 1, 0.01), sourcilInt: -0.03, sourcilExt: 0.02, sourcilY: 0.15, asym: 0.07, bouche: "moue"},
	colere: {oeil: O(0.78, 0.95, 0.03), sourcilInt: -0.09, sourcilExt: 0.04, sourcilY: 0.15, bouche: "bas"},
	douleur: {oeil: O(1, 1, 0, "croix"), sourcilInt: -0.05, sourcilExt: 0.03, sourcilY: 0.17, bouche: "vague"},
	vide: {oeil: O(1.1, 0, 0, "vide"), sourcilInt: 0.03, sourcilExt: 0.0, sourcilY: 0.24, bouche: "o"},
	triste: {oeil: O(0.68, 1, -0.02), sourcilInt: 0.06, sourcilExt: -0.03, sourcilY: 0.18, bouche: "bas"},
	malice: {oeil: O(0.8), sourcilInt: 0.0, sourcilExt: 0.02, sourcilY: 0.19, bouche: "chat", joues: true},
	peur: {oeil: O(1.3, 0.62), sourcilInt: 0.07, sourcilExt: -0.01, sourcilY: 0.25, bouche: "vague"},
	// expressions ajoutées le 16/12/2026 pour les visages-images : équivalent le plus proche pour le visage peint
	choque: {oeil: O(1.3, 0.55), sourcilInt: 0.05, sourcilExt: 0.02, sourcilY: 0.27, bouche: "o"},
	horreur: {oeil: O(1.35, 0.45), sourcilInt: 0.08, sourcilExt: -0.01, sourcilY: 0.26, bouche: "dents"},
	malheureux: {oeil: O(0.7, 1, -0.02), sourcilInt: 0.07, sourcilExt: -0.03, sourcilY: 0.18, bouche: "vague"},
	pleure: {oeil: O(1, 1, 0, "arcBas"), sourcilInt: 0.07, sourcilExt: -0.03, sourcilY: 0.18, bouche: "o"},
	gene: {oeil: O(0.75), sourcilInt: 0.04, sourcilExt: -0.01, sourcilY: 0.19, bouche: "vague", joues: true},
	moqueur: {oeil: O(0.6, 1, 0.01), sourcilInt: -0.02, sourcilExt: 0.02, sourcilY: 0.16, asym: 0.07, bouche: "chat"},
	fermes: {oeil: O(1, 1, 0, "arcBas"), sourcilInt: 0.0, sourcilExt: 0.0, sourcilY: 0.17, bouche: "trait"},
	endormi: {oeil: O(1, 1, 0, "arcBas"), sourcilInt: 0.0, sourcilExt: 0.0, sourcilY: 0.17, bouche: "o"},
	rire: {oeil: O(1, 1, 0, "arcHaut"), sourcilInt: 0.02, sourcilExt: 0.0, sourcilY: 0.2, bouche: "rire", joues: true},
	tendre: {oeil: O(0.85), sourcilInt: 0.04, sourcilExt: 0.0, sourcilY: 0.2, bouche: "sourire"},
	emu: {oeil: O(0.85), sourcilInt: 0.05, sourcilExt: 0.0, sourcilY: 0.2, bouche: "sourire"},
	// 19/12/2026 : visages peints en code, équivalents simples des expressions ajoutées aux visages animés
	ravi: {oeil: O(1), sourcilInt: 0.03, sourcilExt: 0.0, sourcilY: 0.21, bouche: "sourire", joues: true},
	clin: {oeil: O(0.8), sourcilInt: 0.0, sourcilExt: 0.02, sourcilY: 0.19, bouche: "chat", joues: true},
	soupir: {oeil: O(0.55, 1, -0.02), sourcilInt: 0.04, sourcilExt: -0.02, sourcilY: 0.18, bouche: "trait"},
};

// Formes d'œil (15/12/2026) : le contour est décrit par deux courbes de Bézier (paupière du haut, paupière du bas),
// l'épaisseur du trait, l'aile du coin externe et les cils. Coordonnées relatives : largeur = 1, hauteur = `h`.
export type FormeOeil = "feroce" | "video" | "grande" | "amande" | "ronde" | "tranchante" | "tombante" | "manga" | "miclose";
type Forme = {l: number; h: number; hb: number; yi: number; yo: number; u: [number, number, number, number]; d: [number, number, number, number];
	ep: [number, number]; aile: [number, number]; pli: number; iris: number; cils: [number, number, number][]; cilsBas: [number, number][]; bas: number};
const FORMES: Record<FormeOeil, Forme> = {
	// u = [x1, y1, x2, y2] des deux poignées du haut (x en fraction de largeur depuis chaque coin, y en fraction de h)
	amande: {l: 1, h: 1, hb: 1, yi: -0.012, yo: 0.022, u: [0.3, 1.35, 0.3, 1.2], d: [0.3, 1.25, 0.35, 1.1], ep: [0.01, 0.05], aile: [0.055, 0.045], pli: 0.055, iris: 1, cils: [[0.86, 0.06, 0.5], [0.96, 0.07, 0.25]], cilsBas: [[0.2, 0.02]], bas: 0.8},
	// grand œil rond de poupée : haut très bombé, bas arrondi, trait épais partout, cils en couronne
	ronde: {l: 0.92, h: 1.75, hb: 1.7, yi: 0.0, yo: 0.012, u: [0.12, 1.5, 0.12, 1.5], d: [0.14, 1.35, 0.14, 1.35], ep: [0.035, 0.06], aile: [0.04, 0.03], pli: 0.06, iris: 1.3, cils: [[0.62, 0.055, 1.2], [0.8, 0.07, 0.8], [0.95, 0.075, 0.35]], cilsBas: [[0.12, 0.03], [0.3, 0.03]], bas: 1},
	// œil de chat : coin externe relevé, coin interne plongeant en pointe, paupière presque droite, longue aile
	tranchante: {l: 1.12, h: 0.92, hb: 0.8, yi: -0.05, yo: 0.075, u: [0.2, 1.45, 0.45, 0.55], d: [0.5, 0.75, 0.25, 0.3], ep: [0.006, 0.07], aile: [0.13, 0.085], pli: 0.05, iris: 1, cils: [[0.9, 0.08, 0.35]], cilsBas: [[0.1, 0.035], [0.26, 0.03]], bas: 1},
	// œil doux tombant : coin externe plus bas que l'interne, haut bien rond, cil épais qui retombe
	tombante: {l: 1, h: 1.35, hb: 1.2, yi: 0.03, yo: -0.045, u: [0.2, 1.5, 0.25, 1.5], d: [0.3, 1.0, 0.3, 1.2], ep: [0.02, 0.06], aile: [0.05, -0.03], pli: 0.065, iris: 1.15, cils: [[0.9, 0.06, -0.5], [0.98, 0.055, -0.9]], cilsBas: [[0.15, 0.025]], bas: 0.7},
	// œil de manga anguleux : dessus plat et très noir, coins cassés, beaucoup de blanc autour d'un iris rond
	manga: {l: 1.08, h: 1.45, hb: 1.3, yi: 0.02, yo: 0.03, u: [0.04, 1.75, 0.04, 1.75], d: [0.1, 1.45, 0.2, 1.45], ep: [0.06, 0.075], aile: [0.03, 0.0], pli: 0.075, iris: 0.9, cils: [], cilsBas: [], bas: 0.55},
	// œil mi-clos, long et étroit : paupière lourde et droite, double trait, aile horizontale
	// œil féroce (référence de Sacha, 15/12/2026) : grand, anguleux, coin externe relevé, coin interne plongeant,
	// beaucoup de blanc, trait du haut épais à aile, sourcil épais en pente raide posé sur l'œil
	feroce: {l: 1.16, h: 2.05, hb: 1.5, yi: -0.008, yo: 0.012, u: [0.2, 1.3, 0.3, 1.05], d: [0.3, 1.0, 0.32, 0.6], ep: [0.022, 0.055], aile: [0.04, 0.036], pli: 0, iris: 1.18, cils: [], cilsBas: [], bas: 1},
	// œil de la vidéo de référence : large et plat, paupière du haut très noire et épaisse, iris à demi couvert, double pli
	video: {l: 1.26, h: 1.0, hb: 0.86, yi: -0.012, yo: 0.03, u: [0.14, 1.55, 0.42, 1.15], d: [0.42, 1.0, 0.3, 0.7], ep: [0.022, 0.075], aile: [0.05, 0.035], pli: 0.04, iris: 1.5, cils: [[0.97, 0.035, 0.3]], cilsBas: [], bas: 0.78},
	// très grand œil rond (visage « manga mignon ») : un quart du visage, bande de cils épaisse en haut, bas fin
	grande: {l: 1.06, h: 2.1, hb: 2.0, yi: 0.0, yo: 0.025, u: [0.1, 1.45, 0.14, 1.5], d: [0.16, 1.35, 0.16, 1.35], ep: [0.05, 0.085], aile: [0.05, 0.045], pli: 0.07, iris: 1.12, cils: [[0.7, 0.05, 1.0], [0.85, 0.06, 0.6], [0.96, 0.07, 0.3]], cilsBas: [], bas: 0.9},
	miclose: {l: 1.2, h: 0.58, hb: 0.62, yi: -0.006, yo: 0.03, u: [0.25, 1.5, 0.4, 0.9], d: [0.4, 1.2, 0.35, 0.9], ep: [0.02, 0.06], aile: [0.12, 0.03], pli: 0.035, iris: 1.05, cils: [[0.97, 0.05, 0.1]], cilsBas: [], bas: 1},
};
let FORME: FormeOeil = "amande";
/** Taille générale des yeux (1 = essais du 15/12 au matin, jugés trop gros par Sacha). */
const KY = 0.82;
const bez = (t: number, a: number, b: number, c: number, d: number) => {const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;};
const oeil = (g: G, cote: 1 | -1, o: Oeil, iris: string, regard: [number, number], lueur: boolean, emissif: boolean) => {
	const F = FORMES[FORME];
	const cx = (FORME === "grande" ? 0.285 : FORME === "video" ? 0.3 : FORME === "feroce" ? 0.27 : 0.268) * cote, cy = FORME === "grande" ? -0.1 : FORME === "video" ? -0.04 : FORME === "feroce" ? -0.05 : -0.075, L = 0.2 * F.l * KY;
	const xi = cx - L * cote, xo = cx + L * cote, yi = cy + F.yi - o.tilt * (FORME === "feroce" ? 0.25 : 1), yo = cy + F.yo + o.tilt * (FORME === "feroce" ? 0.25 : 1);
	const hu = 0.1 * o.ouv * K_OUV[ST] * F.h * KY, hl = 0.07 * Math.min(1.2, o.ouv) * K_OUV[ST] * F.hb * KY, W = 2 * L;
	// poignées des deux courbes
	const u1x = xi + F.u[0] * W * cote, u1y = yi + F.u[1] * hu, u2x = xo - F.u[2] * W * cote, u2y = yo + F.u[3] * hu;
	const d1x = xo - F.d[0] * W * cote, d1y = yo - F.d[1] * hl, d2x = xi + F.d[2] * W * cote, d2y = yi - F.d[3] * hl;
	const haut = (dy = 0) => g.bezierCurveTo(X(u1x), Y(u1y + dy), X(u2x), Y(u2y + dy), X(xo), Y(yo + dy));
	const hautInv = (dy = 0) => g.bezierCurveTo(X(u2x), Y(u2y + dy), X(u1x), Y(u1y + dy), X(xi), Y(yi + dy));
	const amande = () => {g.beginPath(); g.moveTo(X(xi), Y(yi)); haut(); g.bezierCurveTo(X(d1x), Y(d1y), X(d2x), Y(d2y), X(xi), Y(yi)); g.closePath();};
	const ptHaut = (t: number): [number, number] => [bez(t, xi, u1x, u2x, xo), bez(t, yi, u1y, u2y, yo)];
	const ptBas = (t: number): [number, number] => [bez(t, xo, d1x, d2x, xi), bez(t, yo, d1y, d2y, yi)];
	const sommet = ptHaut(0.5)[1], creux = ptBas(0.5)[1];
	const ix = cx + regard[0] * 0.035, iy = (sommet + creux) / 2 + regard[1] * 0.02 - 0.004 * F.h, R = 0.148 * o.iris * K_IRIS[ST] * F.iris * KY;
	if (emissif) {
		if (!lueur || o.forme !== "ouvert") return;
		g.save(); amande(); g.clip(); g.fillStyle = iris; g.beginPath(); g.ellipse(X(ix), Y(iy), R * PX, R * 1.05 * PY, 0, 0, 7); g.fill(); g.restore();
		return;
	}
	g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = TRAIT; g.fillStyle = TRAIT;
	if (o.forme === "arcHaut" || o.forme === "arcBas") {
		const sg = o.forme === "arcHaut" ? 1 : -1;
		g.beginPath(); g.moveTo(X(xi), Y(cy - 0.028 * sg)); g.quadraticCurveTo(X(cx), Y(cy + 0.075 * sg), X(xo), Y(cy - 0.028 * sg)); g.quadraticCurveTo(X(cx), Y(cy + 0.047 * sg), X(xi), Y(cy - 0.028 * sg)); g.fill();
		g.lineWidth = 3; g.beginPath(); g.moveTo(X(xi), Y(cy - 0.028 * sg)); g.quadraticCurveTo(X(cx), Y(cy + 0.075 * sg), X(xo), Y(cy - 0.028 * sg)); g.stroke();
		if (o.forme === "arcBas") {g.lineWidth = 3; for (const kk of [0.7, 1.0]) {g.beginPath(); g.moveTo(X(cx + L * cote * kk), Y(cy - 0.02)); g.lineTo(X(cx + L * cote * (kk + 0.14)), Y(cy - 0.05)); g.stroke();}}
		return;
	}
	if (o.forme === "croix") {
		g.lineWidth = 8; g.beginPath(); g.moveTo(X(xo), Y(cy + 0.06)); g.lineTo(X(cx - L * cote * 0.5), Y(cy)); g.lineTo(X(xo), Y(cy - 0.06)); g.stroke();
		return;
	}
	// ---- blanc nuancé + iris
	g.save(); amande(); g.clip();
	const blanc = g.createLinearGradient(0, Y(sommet), 0, Y(creux)); blanc.addColorStop(0, FORME === "feroce" ? "#d9d4de" : "#7f7a9c"); blanc.addColorStop(0.45, FORME === "feroce" ? "#ffffff" : "#e6e3ee"); blanc.addColorStop(1, "#ffffff");
	g.fillStyle = blanc; g.fillRect(X(cx) - 140, Y(cy) - 120, 280, 240);
	const coin = g.createRadialGradient(X(xi), Y(yi), 0, X(xi), Y(yi), 26); coin.addColorStop(0, "rgba(255,140,150,0.55)"); coin.addColorStop(1, "rgba(255,140,150,0)");
	if (FORME !== "feroce") {g.fillStyle = coin; g.fillRect(X(xi) - 26, Y(yi) - 26, 52, 52);}
	if (o.forme === "ouvert" && o.iris > 0) {
		const rx = R * PX, ry = R * 1.06 * PY, ox = X(ix), oy = Y(iy);
		if (FORME === "feroce") {
			g.save(); g.beginPath(); g.ellipse(ox, oy, rx, ry, 0, 0, 7); g.clip();
			const d = g.createLinearGradient(0, oy - ry, 0, oy + ry); d.addColorStop(0, nuance(iris, 0.5)); d.addColorStop(0.45, iris); d.addColorStop(1, melange(iris, "#ff8a70", 0.45));
			g.fillStyle = d; g.fillRect(ox - rx, oy - ry, rx * 2, ry * 2);
			g.fillStyle = nuance(iris, 0.28); g.beginPath(); g.ellipse(ox, oy, rx * 0.2, ry * 0.72, 0, 0, 7); g.fill();
			g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(ox - rx * 0.42, oy - ry * 0.3, rx * 0.18, ry * 0.16, -0.4, 0, 7); g.fill();
			g.restore(); g.strokeStyle = nuance(iris, 0.22); g.lineWidth = 2.4; g.beginPath(); g.ellipse(ox, oy, rx, ry, 0, 0, 7); g.stroke();
		} else if (ST !== "vivant") irisStyle(g, ox, oy, rx, ry, iris, lueur); else {
		const clair = melange(iris, "#ffffff", 0.55), fonce = nuance(iris, 0.38), tres = nuance(iris, 0.2);
		g.save(); g.beginPath(); g.ellipse(ox, oy, rx, ry, 0, 0, 7); g.clip();
		const d = g.createRadialGradient(ox, oy + ry * 0.35, rx * 0.08, ox, oy, Math.max(rx, ry));
		d.addColorStop(0, lueur ? "#fff6c8" : clair); d.addColorStop(0.5, iris); d.addColorStop(0.88, fonce); d.addColorStop(1, tres);
		g.fillStyle = d; g.fillRect(ox - rx, oy - ry, rx * 2, ry * 2);
		// fibres rayonnantes
		const rr = alea(Math.round(R * 1000) + (cote > 0 ? 7 : 3));
		for (let i = 0; i < 34; i++) {
			const a = (i / 34) * Math.PI * 2 + rr() * 0.12, r0 = 0.32 + rr() * 0.1, r1 = 0.86 + rr() * 0.12;
			g.strokeStyle = i % 2 ? `rgba(255,255,255,${0.16 + rr() * 0.2})` : `rgba(0,0,0,${0.14 + rr() * 0.2})`; g.lineWidth = 1 + rr() * 1.4;
			g.beginPath(); g.moveTo(ox + Math.cos(a) * rx * r0, oy + Math.sin(a) * ry * r0); g.lineTo(ox + Math.cos(a) * rx * r1, oy + Math.sin(a) * ry * r1); g.stroke();
		}
		// pupille à bord doux
		const pu = g.createRadialGradient(ox, oy - ry * 0.02, 0, ox, oy - ry * 0.02, rx * 0.34); pu.addColorStop(0, "#07050a"); pu.addColorStop(0.78, "#0b0810"); pu.addColorStop(1, "rgba(11,8,16,0)");
		g.fillStyle = lueur ? "#fff3b0" : pu; g.beginPath(); g.ellipse(ox, oy - ry * 0.02, rx * 0.34, ry * 0.34, 0, 0, 7); g.fill();
		// croissant de lumière en bas de l'iris
		const cr = g.createRadialGradient(ox, oy + ry * 0.78, 0, ox, oy + ry * 0.78, rx * 0.95); cr.addColorStop(0, melange(iris, "#ffffff", 0.82)); cr.addColorStop(0.55, "rgba(255,255,255,0.18)"); cr.addColorStop(1, "rgba(255,255,255,0)");
		g.globalAlpha = 0.85; g.fillStyle = cr; g.beginPath(); g.ellipse(ox, oy + ry * 0.62, rx * 0.8, ry * 0.42, 0, 0, 7); g.fill(); g.globalAlpha = 1;
		// ombre portée de la paupière sur le haut de l'iris
		const om = g.createLinearGradient(0, oy - ry, 0, oy + ry * 0.1); om.addColorStop(0, "rgba(6,4,12,0.6)"); om.addColorStop(1, "rgba(6,4,12,0)");
		g.fillStyle = om; g.fillRect(ox - rx, oy - ry, rx * 2, ry * 0.8);
		g.restore();
		g.strokeStyle = tres; g.lineWidth = 3.2; g.beginPath(); g.ellipse(ox, oy, rx, ry, 0, 0, 7); g.stroke();
		// reflets : un grand, un petit, une étincelle colorée
		g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(ox - rx * 0.36, oy - ry * 0.34, rx * 0.24, ry * 0.2, -0.4, 0, 7); g.fill();
		g.beginPath(); g.ellipse(ox + rx * 0.4, oy + ry * 0.32, rx * 0.1, ry * 0.09, 0, 0, 7); g.fill();
		g.fillStyle = melange(iris, "#ffffff", 0.7); g.beginPath(); g.ellipse(ox - rx * 0.52, oy + ry * 0.12, rx * 0.07, ry * 0.07, 0, 0, 7); g.fill();
	}}

	// ombre de la paupière sur le blanc
	const op = g.createLinearGradient(0, Y(sommet), 0, Y((sommet + creux) / 2)); op.addColorStop(0, FORME === "feroce" ? "rgba(40,30,70,0.15)" : "rgba(40,30,70,0.5)"); op.addColorStop(1, "rgba(40,30,70,0)");
	g.fillStyle = op; g.fillRect(X(cx) - 140, Y(sommet), 280, (sommet - creux) * PY * 0.5);
	g.restore();
	// fard léger au-dessus de la paupière
	const fa = g.createRadialGradient(X(cx + 0.03 * cote), Y(sommet + 0.03), 2, X(cx + 0.03 * cote), Y(sommet + 0.03), 70);
	fa.addColorStop(0, "rgba(190,90,90,0.28)"); fa.addColorStop(1, "rgba(190,90,90,0)");
	if (FORME !== "feroce") {g.fillStyle = fa; g.beginPath(); g.ellipse(X(cx + 0.03 * cote), Y(sommet + 0.04), 70, 32, 0, 0, 7); g.fill();}
	// paupière supérieure : forme pleine, d'épaisseur ep[0] au coin interne à ep[1] au coin externe, prolongée par l'aile
	g.fillStyle = LINER; g.beginPath(); g.moveTo(X(xi), Y(yi - 0.004));
	g.bezierCurveTo(X(u1x), Y(u1y + F.ep[0] + (F.ep[1] - F.ep[0]) * 0.4), X(u2x), Y(u2y + F.ep[1]), X(xo + F.aile[0] * cote), Y(yo + F.aile[1] + F.ep[1] * 0.4));
	g.lineTo(X(xo + 0.004 * cote), Y(yo - 0.012)); hautInv(-0.004); g.closePath(); g.fill();
	// cils du haut (pointes posées sur la courbe) et du bas
	for (const [t, lon, ang] of F.cils) {
		const [px, py] = ptHaut(t), a2 = ang, dx = Math.cos(a2) * lon * cote, dy = Math.sin(a2) * lon;
		g.beginPath(); g.moveTo(X(px - 0.026 * cote), Y(py + F.ep[1] * 0.5)); g.lineTo(X(px + dx + 0.02 * cote), Y(py + dy + F.ep[1])); g.lineTo(X(px + 0.03 * cote), Y(py + F.ep[1] * 0.2)); g.closePath(); g.fill();
	}
	for (const [t, lon] of F.cilsBas) {const [px, py] = ptBas(t); g.beginPath(); g.moveTo(X(px - 0.014 * cote), Y(py + 0.004)); g.lineTo(X(px + 0.012 * cote), Y(py - lon - 0.012)); g.lineTo(X(px + 0.016 * cote), Y(py + 0.004)); g.closePath(); g.fill();}
	// pli de paupière, puis paupière inférieure (trait qui part du coin externe et s'arrête à `bas` de la longueur)
	g.strokeStyle = TRAIT; g.lineWidth = 3; g.globalAlpha = FORME === "grande" || FORME === "ronde" || FORME === "tombante" || FORME === "video" || FORME === "feroce" ? 0 : 0.55;
	g.beginPath(); g.moveTo(X(xi + (FORME === "video" ? 0.12 : 0.03) * cote), Y(yi + F.pli + F.ep[0] + (FORME === "video" ? 0.03 : 0))); g.bezierCurveTo(X(u1x), Y(u1y + F.pli + F.ep[1]), X(u2x), Y(u2y + F.pli + F.ep[1]), X(xo - 0.01 * cote), Y(yo + F.pli + F.ep[1])); g.stroke();
	if (FORME === "video") {g.globalAlpha = 0.5; g.lineWidth = 2.6; g.beginPath(); for (let k = 0; k <= 10; k++) {const [px, py] = ptHaut(0.3 + (k / 10) * 0.66); (k ? g.lineTo(X(px), Y(py + F.ep[1] + 0.03)) : g.moveTo(X(px), Y(py + F.ep[1] + 0.03)));} g.stroke();}
	g.globalAlpha = 1; g.lineWidth = FORME === "manga" || FORME === "ronde" ? 5 : 4; g.beginPath();
	for (let k = 0; k <= 12; k++) {const [px, py] = ptBas((k / 12) * F.bas); (k ? g.lineTo(X(px), Y(py)) : g.moveTo(X(px), Y(py)));}
	g.stroke();
	if (FORME === "manga") {g.lineWidth = 5; g.beginPath(); g.moveTo(X(xi), Y(yi)); g.lineTo(X(xi), Y(yi - hl * 0.9)); g.stroke();}
	g.globalAlpha = FORME === "feroce" ? 0 : 0.5; g.lineWidth = 2.4; g.beginPath(); g.moveTo(X(cx - L * cote * 0.3), Y(creux - 0.03)); g.lineTo(X(cx + L * cote * 0.6), Y(creux - 0.022)); g.stroke(); g.globalAlpha = 1;
};
const etoile4 = (g: G, x: number, y: number, r: number, k = 0.22, n = 4) => {g.beginPath(); for (let i = 0; i < n * 2; i++) {const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2, R2 = i % 2 ? r * k : r; g.lineTo(x + Math.cos(a) * R2, y + Math.sin(a) * R2);} g.closePath(); g.fill();};
/** Iris des styles à l'essai. Dessine dans l'ellipse (ox, oy, rx, ry), déjà découpée par l'amande de l'œil. */
const irisStyle = (g: G, ox: number, oy: number, rx: number, ry: number, iris: string, lueur: boolean) => {
	const clair = melange(iris, "#ffffff", 0.6), fonce = nuance(iris, 0.4), tres = nuance(iris, 0.16), rr = alea(Math.round(rx * 31));
	g.save(); g.beginPath(); g.ellipse(ox, oy, rx, ry, 0, 0, 7); g.clip();
	if (ST === "cristal") {
		const d = g.createRadialGradient(ox, oy, rx * 0.05, ox, oy, Math.max(rx, ry)); d.addColorStop(0, "#ffffff"); d.addColorStop(0.22, clair); d.addColorStop(0.6, iris); d.addColorStop(1, fonce);
		g.fillStyle = d; g.fillRect(ox - rx, oy - ry, rx * 2, ry * 2);
		for (let i = 0; i < 18; i++) {                         // éclats de cristal rayonnants
			const a = (i / 18) * Math.PI * 2 + rr() * 0.2, w = 0.1 + rr() * 0.14, r0 = 0.22 + rr() * 0.12, r1 = 0.72 + rr() * 0.26;
			g.fillStyle = i % 2 ? `rgba(255,255,255,${0.35 + rr() * 0.3})` : `rgba(10,20,80,${0.14 + rr() * 0.16})`;
			g.beginPath(); g.moveTo(ox + Math.cos(a) * rx * r0, oy + Math.sin(a) * ry * r0); g.lineTo(ox + Math.cos(a - w) * rx * r1, oy + Math.sin(a - w) * ry * r1); g.lineTo(ox + Math.cos(a + w) * rx * r1, oy + Math.sin(a + w) * ry * r1); g.closePath(); g.fill();
		}
		g.strokeStyle = "rgba(255,255,255,0.75)"; g.lineWidth = 2.5; g.beginPath(); g.ellipse(ox, oy, rx * 0.5, ry * 0.5, 0, 0, 7); g.stroke();
		g.fillStyle = nuance(iris, 0.62); g.beginPath(); g.ellipse(ox, oy, rx * 0.2, ry * 0.2, 0, 0, 7); g.fill();
		g.fillStyle = "#ffffff"; etoile4(g, ox - rx * 0.1, oy - ry * 0.12, rx * 0.3, 0.25, 2); etoile4(g, ox + rx * 0.3, oy + ry * 0.38, rx * 0.16, 0.3, 2);
		g.strokeStyle = fonce; g.lineWidth = 3;
	} else if (ST === "motif") {
		g.fillStyle = iris; g.fillRect(ox - rx, oy - ry, rx * 2, ry * 2);
		g.fillStyle = "rgba(0,0,0,0.22)"; g.fillRect(ox - rx, oy - ry, rx * 2, ry * 0.75);
		g.strokeStyle = tres; g.lineWidth = 3; g.beginPath(); g.ellipse(ox, oy, rx * 0.62, ry * 0.62, 0, 0, 7); g.stroke();
		g.fillStyle = "#0e0a12";
		if (MOTIF === "lune") {g.beginPath(); g.arc(ox, oy, rx * 0.5, 0.75, Math.PI * 2 - 0.75); g.arc(ox + rx * 0.3, oy, rx * 0.4, Math.PI * 2 - 1.15, 1.15, true); g.closePath(); g.fill(); g.beginPath(); g.arc(ox + rx * 0.3, oy, rx * 0.09, 0, 7); g.fill();}
		else if (MOTIF === "flamme") {g.beginPath(); g.moveTo(ox, oy - ry * 0.58); g.bezierCurveTo(ox + rx * 0.6, oy - ry * 0.05, ox + rx * 0.42, oy + ry * 0.5, ox, oy + ry * 0.5); g.bezierCurveTo(ox - rx * 0.46, oy + ry * 0.5, ox - rx * 0.5, oy + ry * 0.05, ox - rx * 0.12, oy - ry * 0.12); g.bezierCurveTo(ox - rx * 0.02, oy - ry * 0.2, ox, oy - ry * 0.3, ox, oy - ry * 0.58); g.fill(); g.fillStyle = iris; g.beginPath(); g.ellipse(ox, oy + ry * 0.22, rx * 0.13, ry * 0.18, 0, 0, 7); g.fill();}
		else {etoile4(g, ox, oy, rx * 0.6, 0.3, 4); g.fillStyle = iris; g.beginPath(); g.arc(ox, oy, rx * 0.1, 0, 7); g.fill();}
		g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(ox - rx * 0.42, oy - ry * 0.4, rx * 0.13, ry * 0.1, -0.4, 0, 7); g.fill();
		g.strokeStyle = "#0e0a12"; g.lineWidth = 5;
	} else if (ST === "galaxie") {
		g.fillStyle = nuance(iris, 0.12); g.fillRect(ox - rx, oy - ry, rx * 2, ry * 2);
		for (const [c, n] of [[iris, 7], [melange(iris, "#ff4fd8", 0.6), 5], [melange(iris, "#4fd8ff", 0.6), 5]] as [string, number][]) for (let i = 0; i < n; i++) {
			const x = ox + (rr() - 0.5) * rx * 1.5, y = oy + (rr() - 0.5) * ry * 1.5, R2 = rx * (0.25 + rr() * 0.45), d = g.createRadialGradient(x, y, 0, x, y, R2);
			d.addColorStop(0, c); d.addColorStop(1, "rgba(0,0,0,0)"); g.globalAlpha = 0.6; g.fillStyle = d; g.fillRect(x - R2, y - R2, R2 * 2, R2 * 2);
		}
		g.globalAlpha = 1; g.fillStyle = "#ffffff"; for (let i = 0; i < 46; i++) {g.globalAlpha = 0.4 + rr() * 0.6; g.beginPath(); g.arc(ox + (rr() - 0.5) * rx * 1.8, oy + (rr() - 0.5) * ry * 1.8, 0.5 + rr() * 1.5, 0, 7); g.fill();}
		g.globalAlpha = 1; etoile4(g, ox, oy, rx * 0.62, 0.12, 3);
		g.strokeStyle = clair; g.lineWidth = 3.5;
	} else if (ST === "manhwa") {
		g.fillStyle = melange(iris, "#ffffff", 0.18); g.fillRect(ox - rx, oy - ry, rx * 2, ry * 2);
		g.fillStyle = fonce; g.fillRect(ox - rx, oy - ry, rx * 2, ry * 0.92);
		g.fillStyle = clair; g.beginPath(); g.ellipse(ox, oy + ry * 0.72, rx * 0.74, ry * 0.36, 0, 0, 7); g.fill();
		g.strokeStyle = melange(iris, "#ffffff", 0.4); g.lineWidth = 2.2; g.beginPath(); g.ellipse(ox, oy, rx * 0.62, ry * 0.62, 0, 0, 7); g.stroke();
		g.fillStyle = "#0e0a12"; g.beginPath(); g.ellipse(ox, oy, rx * 0.3, ry * 0.34, 0, 0, 7); g.fill();
		g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(ox - rx * 0.5, oy - ry * 0.18, rx * 0.2, ry * 0.11, -0.3, 0, 7); g.fill(); g.beginPath(); g.arc(ox + rx * 0.44, oy + ry * 0.4, rx * 0.08, 0, 7); g.fill();
		g.strokeStyle = tres; g.lineWidth = 3.5;
	} else {                                                   // bijou : bandes de couleur, pétales clairs, étincelles
		const d = g.createLinearGradient(0, oy - ry, 0, oy + ry); d.addColorStop(0, tres); d.addColorStop(0.3, fonce); d.addColorStop(0.58, iris); d.addColorStop(0.82, melange(iris, "#8fffe0", 0.5)); d.addColorStop(1, melange(iris, "#fff27a", 0.75));
		g.fillStyle = d; g.fillRect(ox - rx, oy - ry, rx * 2, ry * 2);
		g.fillStyle = melange(iris, "#ffffff", 0.45); g.globalAlpha = 0.75; for (const dx of [-0.48, 0, 0.48]) {g.beginPath(); g.ellipse(ox + rx * dx, oy + ry * 0.78, rx * 0.3, ry * 0.3, 0, 0, 7); g.fill();}
		g.globalAlpha = 1; g.strokeStyle = melange(iris, "#ffffff", 0.5); g.lineWidth = 2.4; g.beginPath(); g.ellipse(ox, oy + ry * 0.05, rx * 0.58, ry * 0.58, 0, 0, 7); g.stroke();
		g.fillStyle = tres; g.beginPath(); g.ellipse(ox, oy + ry * 0.04, rx * 0.3, ry * 0.36, 0, 0, 7); g.fill();
		g.fillStyle = melange(iris, "#ffffff", 0.3); g.beginPath(); g.ellipse(ox, oy + ry * 0.12, rx * 0.13, ry * 0.15, 0, 0, 7); g.fill();
		g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(ox - rx * 0.05, oy - ry * 0.56, rx * 0.34, ry * 0.2, 0, 0, 7); g.fill();
		etoile4(g, ox + rx * 0.5, oy - ry * 0.1, rx * 0.2, 0.2, 4); g.beginPath(); g.arc(ox - rx * 0.5, oy + ry * 0.3, rx * 0.07, 0, 7); g.fill();
		g.fillStyle = "#ff9ad0"; g.beginPath(); g.arc(ox + rx * 0.3, oy + ry * 0.5, rx * 0.07, 0, 7); g.fill();
		g.strokeStyle = tres; g.lineWidth = 4;
	}
	if (lueur) {g.fillStyle = "rgba(255,246,200,0.5)"; g.fillRect(ox - rx, oy - ry, rx * 2, ry * 2);}
	if (ST !== "galaxie" && ST !== "cristal") {const om = g.createLinearGradient(0, oy - ry, 0, oy - ry * 0.1); om.addColorStop(0, "rgba(6,4,12,0.6)"); om.addColorStop(1, "rgba(6,4,12,0)"); g.fillStyle = om; g.fillRect(ox - rx, oy - ry, rx * 2, ry * 0.9);}
	g.restore();
	g.beginPath(); g.ellipse(ox, oy, rx, ry, 0, 0, 7); g.stroke();
};

// Sourcil épais effilé, tout près de l'œil, avec quelques poils plus clairs pour qu'il ne soit pas un aplat.
const sourcil = (g: G, cote: 1 | -1, r: Reglage, teinte: string) => {
	const leve = r.asym && cote === 1 ? r.asym : 0, y0 = r.sourcilY + 0.035 + leve + (FORME === "grande" ? 0.115 : FORME === "video" ? -0.035 : 0);
	if (FORME === "feroce") {
		const b0 = 0.045 + (r.sourcilInt + 0.09) * 0.4, b1 = 0.2 + r.sourcilExt * 0.5 + leve;
		g.fillStyle = "#120a0e"; g.beginPath(); g.moveTo(X(0.05 * cote), Y(b0 + 0.045)); g.quadraticCurveTo(X(0.24 * cote), Y((b0 + b1) / 2 + 0.075), X(0.47 * cote), Y(b1));
		g.quadraticCurveTo(X(0.24 * cote), Y((b0 + b1) / 2 + 0.018), X(0.055 * cote), Y(b0 - 0.02)); g.closePath(); g.fill();
		g.save(); g.clip(); g.strokeStyle = "rgba(255,255,255,0.22)"; g.lineWidth = 1.4; for (let i = 0; i < 12; i++) {const x = (0.07 + i * 0.034) * cote; g.beginPath(); g.moveTo(X(x), Y(b0 - 0.03 + i * 0.012)); g.lineTo(X(x + 0.03 * cote), Y(b0 + 0.09 + i * 0.012)); g.stroke();} g.restore();
		return;
	}
	if (FORME === "grande") {g.strokeStyle = teinte; g.lineWidth = 6; g.lineCap = "round"; g.beginPath(); g.moveTo(X(0.12 * cote), Y(y0 + r.sourcilInt + 0.02)); g.quadraticCurveTo(X(0.29 * cote), Y(y0 + 0.075), X(0.46 * cote), Y(y0 + r.sourcilExt + 0.03)); g.stroke(); return;}
	const xi = 0.07 * cote, xo = 0.46 * cote, yi = y0 + r.sourcilInt + 0.03, yo = y0 + r.sourcilExt + 0.045, ym = y0 + 0.075;
	g.fillStyle = teinte; g.beginPath();
	g.moveTo(X(xi), Y(yi + 0.036)); g.quadraticCurveTo(X(0.27 * cote), Y(ym + 0.046), X(xo), Y(yo));
	g.quadraticCurveTo(X(0.27 * cote), Y(ym - 0.018), X(xi), Y(yi - 0.03)); g.closePath(); g.fill();
	g.save(); g.clip(); g.strokeStyle = "rgba(255,225,190,0.32)"; g.lineWidth = 1.6; g.lineCap = "round";
	for (let i = 0; i < 9; i++) {const t = i / 8, x = xi + (xo - xi) * t; g.beginPath(); g.moveTo(X(x), Y(yi - 0.03 + (yo - yi) * t)); g.lineTo(X(x + 0.035 * cote), Y(yi + 0.06 + (yo - yi) * t)); g.stroke();}
	g.restore();
};

const bouche = (g: G, forme: Reglage["bouche"], parle: number, plat = false) => {
	const y = FORME === "feroce" ? -0.38 : -0.455;
	g.strokeStyle = TRAIT; g.lineCap = "round"; g.lineWidth = 3.6;
	if (parle > 0.05) {                                       // bouche qui parle : ovale sombre, dents si grande
		const h = plat ? 0.02 + 0.03 * parle : 0.022 + 0.06 * parle, w = plat ? 0.07 + 0.05 * parle : 0.055 + 0.03 * parle;
		g.fillStyle = "#3b1418"; g.beginPath(); g.ellipse(X(0), Y(y), w * PX, h * PY, 0, 0, 7); g.fill(); g.stroke();
		if (parle > 0.5) {g.fillStyle = "#e86a6a"; g.beginPath(); g.ellipse(X(0), Y(y - h * 0.45), w * 0.6 * PX, h * 0.4 * PY, 0, 0, 7); g.fill();}
		return;
	}
	g.beginPath();
	if (forme === "chat") {
		g.lineWidth = 4.5; g.moveTo(X(-0.15), Y(y + 0.045)); g.bezierCurveTo(X(-0.11), Y(y - 0.03), X(-0.03), Y(y - 0.035), X(0.0), Y(y - 0.005)); g.bezierCurveTo(X(0.03), Y(y - 0.035), X(0.11), Y(y - 0.03), X(0.15), Y(y + 0.045)); g.stroke();
		g.fillStyle = "#ff8fa8"; g.beginPath(); g.moveTo(X(0.035), Y(y - 0.028)); g.quadraticCurveTo(X(0.05), Y(y - 0.11), X(0.095), Y(y - 0.1)); g.quadraticCurveTo(X(0.135), Y(y - 0.085), X(0.115), Y(y - 0.022)); g.closePath(); g.fill(); g.lineWidth = 3.4; g.stroke();
		g.beginPath();
	} else if (forme === "trait") {g.moveTo(X(-0.022), Y(y)); g.lineTo(X(0.022), Y(y));}
	else if (forme === "sourire") {g.moveTo(X(-0.07), Y(y + 0.012)); g.quadraticCurveTo(X(0), Y(y - 0.04), X(0.07), Y(y + 0.012));}
	else if (forme === "moue") {g.moveTo(X(-0.05), Y(y - 0.008)); g.quadraticCurveTo(X(0.01), Y(y - 0.012), X(0.07), Y(y + 0.03));}
	else if (forme === "bas") {g.moveTo(X(-0.085), Y(y - 0.03)); g.quadraticCurveTo(X(-0.06), Y(y + 0.004), X(-0.03), Y(y)); g.lineTo(X(0.03), Y(y)); g.quadraticCurveTo(X(0.06), Y(y + 0.004), X(0.085), Y(y - 0.03));}
	else if (forme === "vague") {g.moveTo(X(-0.07), Y(y)); g.bezierCurveTo(X(-0.035), Y(y + 0.035), X(-0.01), Y(y - 0.035), X(0.02), Y(y)); g.bezierCurveTo(X(0.04), Y(y + 0.03), X(0.055), Y(y - 0.02), X(0.07), Y(y));}
	else if (forme === "o") {g.ellipse(X(0), Y(y), 0.024 * PX, 0.03 * PY, 0, 0, 7); g.fillStyle = "#3b1418"; g.fill();}
	else if (forme === "rire" || forme === "dents") {
		g.moveTo(X(-0.085), Y(y + 0.03)); g.quadraticCurveTo(X(0), Y(y + 0.02), X(0.085), Y(y + 0.03)); g.quadraticCurveTo(X(0), Y(y - 0.11), X(-0.085), Y(y + 0.03)); g.closePath();
		g.fillStyle = "#4a161c"; g.fill();
		g.save(); g.clip(); g.fillStyle = "#f06a72"; g.beginPath(); g.ellipse(X(0), Y(y - 0.075), 0.05 * PX, 0.035 * PY, 0, 0, 7); g.fill();
		if (forme === "dents") {g.fillStyle = "#fff"; g.fillRect(X(-0.09), Y(y + 0.03), 0.18 * PX, 0.02 * PY);} g.restore();
	}
	g.stroke();
};

// ================================================================ visage « à l'encre » (15/12/2026)
// Retour de Sacha : fini les visages en trois formes géométriques. Chaque élément est tracé comme un dessin encré :
// un pinceau vectoriel (trait dont l'épaisseur varie le long d'une courbe lissée, ~50 points par trait), des doubles
// lignes, des hachures, des ombres de peau en aplats découpés, un iris en plusieurs couches.
type P2 = [number, number];
/** Courbe lissée (Catmull-Rom) passant par les points donnés, en pixels. */
const lisser = (pts: P2[], n = 14): P2[] => {
	const out: P2[] = [], q = [pts[0], ...pts, pts[pts.length - 1]];
	for (let i = 1; i < q.length - 2; i++) for (let k = 0; k < n; k++) {
		const t = k / n, t2 = t * t, t3 = t2 * t, [a, b, c, d] = [q[i - 1], q[i], q[i + 1], q[i + 2]];
		out.push([0.5 * (2 * b[0] + (c[0] - a[0]) * t + (2 * a[0] - 5 * b[0] + 4 * c[0] - d[0]) * t2 + (3 * b[0] - a[0] - 3 * c[0] + d[0]) * t3),
			0.5 * (2 * b[1] + (c[1] - a[1]) * t + (2 * a[1] - 5 * b[1] + 4 * c[1] - d[1]) * t2 + (3 * b[1] - a[1] - 3 * c[1] + d[1]) * t3)]);
	}
	out.push(pts[pts.length - 1]);
	return out;
};
/** Trait de pinceau : polygone plein le long de la courbe, d'épaisseur interpolée entre `larg` (pixels). */
const pinceau = (g: G, pts: P2[], larg: number[], couleur = TRAIT, alpha = 1) => {
	const c = lisser(pts), n = c.length, G1: P2[] = [], D1: P2[] = [];
	for (let i = 0; i < n; i++) {
		const a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
		const u = (i / (n - 1)) * (larg.length - 1), k = Math.min(larg.length - 2, Math.floor(u)), w = (larg[k] + (larg[k + 1] - larg[k]) * (u - k)) / 2;
		G1.push([c[i][0] - (dy / L) * w, c[i][1] + (dx / L) * w]); D1.push([c[i][0] + (dy / L) * w, c[i][1] - (dx / L) * w]);
	}
	g.globalAlpha = alpha; g.fillStyle = couleur; g.beginPath(); G1.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); D1.reverse().forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.fill(); g.globalAlpha = 1;
};
const U = (x: number, y: number): P2 => [X(x), Y(y)];
const chemin = (g: G, pts: P2[]) => {const c = lisser(pts); g.beginPath(); c.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));};

/** Visage encré, version épurée (retour de Sacha du 15/12/2026 : « trop de traits »). Tracé relevé point par point sur
 * sa référence : un œil large en trapèze incliné vers le nez, paupière du haut épaisse, un seul pli, un sourcil en barre
 * effilée, une bouche en trait fin. Rien d'autre : ni nez, ni joues, ni ombres. x = distance au centre du visage. */
const visageEncre = (g: G, o: VisageOpts, r: Reglage, ferme: boolean, emissif: boolean) => {
	const iris = o.iris ?? "#e01f2c", regard = o.regard ?? [0, 0], ouv = Math.max(0.4, Math.min(1.25, r.oeil.ouv / 0.78)), parle = o.parle ?? 0;
	const yeuxFermes = ferme || r.oeil.forme === "arcBas" || r.oeil.forme === "arcHaut" || r.oeil.forme === "croix";
	for (const c of [-1, 1] as const) {
		const Q = (x: number, y: number): P2 => U(x * c, y);
		// ---- œil fourni par Sacha (tracés vectoriels) : posé tel quel, en miroir pour l'autre côté
		if (!emissif && !yeuxFermes) {
			const k = (0.52 * PX) / 464;                       // la boîte du dessin (464) couvre 0,52 unité de visage
			g.save(); g.translate(X(0), Y(0.215)); g.scale(c, 1); g.translate(0.095 * PX, 0); g.scale(k, k * (PY / PX) * 1.0);
			for (const [dd, coul, op, regle] of OEIL_TRACES) {g.globalAlpha = op; g.fillStyle = coul; g.fill(new Path2D(dd), regle as CanvasFillRule);}
			g.restore(); g.globalAlpha = 1;
			continue;
		}
		if (emissif) continue;
		const haut: P2[] = [Q(0.162, -0.012), Q(0.2, 0.008), Q(0.25, 0.027), Q(0.31, 0.046), Q(0.37, 0.063), Q(0.43, 0.077), Q(0.49, 0.089), Q(0.535, 0.097), Q(0.565, 0.102)];
		const bas: P2[] = [Q(0.565, 0.102), Q(0.558, 0.06), Q(0.535, -0.015 * ouv), Q(0.5, -0.06 * ouv), Q(0.44, -0.074 * ouv), Q(0.36, -0.078 * ouv), Q(0.28, -0.079 * ouv), Q(0.22, -0.07 * ouv), Q(0.18, -0.045 * ouv), Q(0.162, -0.012)];
		const forme = () => {const a2 = lisser(haut), b2 = lisser(bas); g.beginPath(); a2.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); b2.forEach(([x, y]) => g.lineTo(x, y)); g.closePath();};
		const [ox, oy] = Q(0.348 + regard[0] * 0.03 * c, 0.004 + regard[1] * 0.02), rx = 0.112 * r.oeil.iris * PX, ry = 0.118 * r.oeil.iris * PY;
		if (emissif) {
			if (yeuxFermes || !o.lueur) continue;
			g.save(); forme(); g.clip(); g.fillStyle = iris; g.beginPath(); g.ellipse(ox, oy, rx, ry, 0, 0, 7); g.fill(); g.restore(); continue;
		}
		if (yeuxFermes) {
			pinceau(g, [Q(0.165, -0.02), Q(0.26, -0.035), Q(0.38, -0.03), Q(0.5, 0.01), Q(0.57, 0.05)], [1.5, 5, 6.5, 5.5, 1]);
			pinceau(g, [Q(0.22, 0.04), Q(0.34, 0.07), Q(0.48, 0.1)], [0.4, 1.3, 0.4], TRAIT, 0.8);
		} else {
			// blanc + légère ombre grise du côté externe et sous la paupière
			g.save(); forme(); g.clip();
			g.fillStyle = "#fbfaf8"; g.fillRect(X(0) - 400, Y(0) - 150, 800, 300);
			const gr = g.createLinearGradient(...Q(0.44, 0), ...Q(0.57, 0)); gr.addColorStop(0, "rgba(120,116,140,0)"); gr.addColorStop(1, "rgba(120,116,140,0.55)");
			g.fillStyle = gr; g.fillRect(X(0) - 400, Y(0) - 150, 800, 300);
			g.fillStyle = "rgba(120,116,140,0.35)"; g.beginPath(); const hh = lisser(haut); hh.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); [...hh].reverse().forEach(([x, y]) => g.lineTo(x, y + 0.02 * PY)); g.closePath(); g.fill();
			// iris : rouge sombre en haut, vif au centre, plus clair en bas ; anneau fin ; petit losange noir ; points blancs
			g.save(); g.beginPath(); g.ellipse(ox, oy, rx, ry, 0, 0, 7); g.clip();
			const d = g.createLinearGradient(0, oy - ry, 0, oy + ry); d.addColorStop(0, nuance(iris, 0.38)); d.addColorStop(0.4, nuance(iris, 0.9)); d.addColorStop(0.75, iris); d.addColorStop(1, melange(iris, "#ff8f6e", 0.4));
			g.fillStyle = d; g.fillRect(ox - rx, oy - ry, rx * 2, ry * 2);
			const cl = g.createRadialGradient(ox, oy + ry * 0.35, 0, ox, oy + ry * 0.35, rx * 0.8); cl.addColorStop(0, "rgba(255,120,110,0.55)"); cl.addColorStop(1, "rgba(255,120,110,0)");
			g.fillStyle = cl; g.fillRect(ox - rx, oy - ry, rx * 2, ry * 2);
			g.fillStyle = nuance(iris, 0.3); g.beginPath(); g.moveTo(ox, oy - ry * 0.36); g.quadraticCurveTo(ox + rx * 0.3, oy, ox, oy + ry * 0.34); g.quadraticCurveTo(ox - rx * 0.3, oy, ox, oy - ry * 0.36); g.fill();
			g.fillStyle = "#0a0508"; g.beginPath(); g.moveTo(ox, oy - ry * 0.26); g.quadraticCurveTo(ox + rx * 0.19, oy, ox, oy + ry * 0.24); g.quadraticCurveTo(ox - rx * 0.19, oy, ox, oy - ry * 0.26); g.fill();
			g.fillStyle = "#ffffff"; for (const [dx, dy, s3] of [[-0.3, -0.34, 0.085], [0.34, -0.3, 0.07], [-0.62, 0.3, 0.06], [0.62, 0.36, 0.065], [-0.08, -0.5, 0.045]]) {g.beginPath(); g.ellipse(ox + rx * dx, oy + ry * dy, rx * s3, ry * s3 * 1.5, 0, 0, 7); g.fill();}
			g.restore();
			g.strokeStyle = nuance(iris, 0.2); g.lineWidth = 2.2; g.beginPath(); g.ellipse(ox, oy, rx, ry, 0, 0, 7); g.stroke();
			g.restore();
			// encre : paupière du haut (fine au coin interne, épaisse vers l'extérieur, coin externe plein), bas fin, pli
			pinceau(g, haut, [2, 3.4, 4.4, 5, 5.6, 6.4, 7.4, 8.4, 7]);
			g.fillStyle = TRAIT; chemin(g, [Q(0.5, 0.092), Q(0.565, 0.108), Q(0.585, 0.11), Q(0.566, 0.07), Q(0.548, 0.03), Q(0.53, 0.06), Q(0.5, 0.092)]); g.fill();
			pinceau(g, bas.slice(1), [3.2, 2.6, 2.2, 1.9, 1.8, 1.8, 1.9, 2.2, 1.6]);
			pinceau(g, [Q(0.23, 0.058), Q(0.3, 0.083), Q(0.38, 0.105), Q(0.45, 0.12), Q(0.5, 0.128)], [0.4, 1.4, 1.5, 1.2, 0.4], TRAIT, 0.85);
		}
		// sourcil : barre épaisse au bout coupé côté nez, effilée vers la tempe, liseré de brillance sur le dessus
		const si = r.sourcilInt * 0.5, se = r.sourcilExt * 0.6 + (r.asym && c === 1 ? r.asym : 0), sy = (r.sourcilY - 0.15) * 0.6;
		const brow: P2[] = [Q(0.12, 0.07 + si + sy), Q(0.19, 0.105 + si * 0.7 + sy), Q(0.26, 0.142 + si * 0.4 + sy), Q(0.33, 0.177 + sy), Q(0.4, 0.21 + se * 0.6 + sy), Q(0.46, 0.236 + se + sy), Q(0.505, 0.254 + se + sy)];
		pinceau(g, brow, [19, 20, 18.5, 16, 13, 9, 3], "#0e090c");
		for (let i = 0; i < 16; i++) {const t = i / 15, x = 0.15 + t * 0.33, y = 0.1 + si * (1 - t) + t * 0.165 + se * t + sy; pinceau(g, [Q(x, y + 0.004), Q(x + 0.012, y + 0.026)], [0.3, 1.2, 0.3], "#ffffff", 0.45);}
	}
	if (emissif) return;
	// bouche : un seul trait fin, brun-gris, légèrement ondulé
	const y = -0.412, encre = "#5e4246";
	if (parle > 0.05) {
		const h = 0.018 + 0.05 * parle, w = 0.06 + 0.03 * parle;
		g.fillStyle = "#3b1418"; g.beginPath(); g.ellipse(X(0), Y(y), w * PX, h * PY, 0, 0, 7); g.fill(); g.strokeStyle = encre; g.lineWidth = 2; g.stroke();
	} else if (r.bouche === "sourire" || r.bouche === "moue" || r.bouche === "chat") {
		pinceau(g, [U(-0.1, y + 0.02), U(-0.06, y + 0.0), U(0, y - 0.012), U(0.06, y - 0.004), U(0.105, y + 0.026)], [0.4, 2, 2.3, 2, 0.4], encre);
	} else if (r.bouche === "rire" || r.bouche === "dents") {
		g.fillStyle = "#3b1418"; chemin(g, [U(-0.1, y + 0.035), U(0, y + 0.028), U(0.1, y + 0.035), U(0.06, y - 0.045), U(0, y - 0.065), U(-0.06, y - 0.045), U(-0.1, y + 0.035)]); g.fill();
		g.fillStyle = "#f2f0ee"; g.fillRect(X(-0.078), Y(y + 0.032), 0.156 * PX, 0.02 * PY);
	} else if (r.bouche === "o") {
		g.fillStyle = "#3b1418"; g.beginPath(); g.ellipse(X(0), Y(y), 0.026 * PX, 0.03 * PY, 0, 0, 7); g.fill();
	} else {
		const b2 = r.bouche === "trait" ? 0.3 : 1;
		pinceau(g, [U(-0.108, y - 0.012 * b2), U(-0.09, y + 0.002), U(-0.05, y + 0.006), U(-0.01, y + 0.002), U(0.03, y + 0.006), U(0.08, y + 0.002), U(0.108, y - 0.012 * b2)], [0.4, 1.8, 2.1, 2.1, 2.1, 1.8, 0.4], encre);
	}
};

/** Texture de la tête complète (peau + visage) et sa carte émissive (iris lumineux). */
/** Images de visages chargées par `usePret4` (nom → image). */
export const IMAGES_VISAGE: Record<string, HTMLImageElement> = {};
export const VISAGES_A_CHARGER = ["tete-come-5", "tete-milo-5",
	// troupe du 16/12/2026 (Figma « Têtes troupe t4 », 507:129) : principaux et adultes, puis têtes transparentes (gardes, figurants)
	"tete-naia-2", "tete-bastien-2", "tete-zephine-2", "tete-elio-2", "tete-mere-2", "tete-directrice-2",
	"tete-garde1-2", "tete-garde2-2", "tete-fig1-2", "tete-fig2-2", "tete-fig3-2", "tete-fig4-2", "tete-fig5-2", "tete-fig6-2", "tete-fig7-2",
	// « Le mur d'eau » (v01, 16/12/2026) : têtes transparentes (copie de fig1, bande des yeux redessinée en vectoriel avec l'œil du personnage)
	"tete-leo-1", "tete-nina-1", "tete-nina20-1", "tete-papi-1", "tete-merenina-1", "tete-maire-1", "tete-gardien-1",
	// « La deuxième vie » (Anime Cube, 17/12/2026) : mêmes têtes transparentes (copies de fig1), yeux 14, 27, 20, 15, 10, 28
	"tete-kael-1", "tete-lina-1", "tete-aurel-1", "tete-varen-1", "tete-cristal-1", "tete-boulangere-1",
	// « Les lutins » (v03, ville-absurde, 17/12/2026) : mamie (œil 28), maman de Léo (21), le boulanger (07)
	"tete-mamie-1", "tete-mamanleo-1", "tete-boulanger-1",
	// « Le cadeau vide » (Anime Cube, 18/12/2026) : Sam (œil 29), Pia (30), Gaspard (31), la mère de Sam (32), Anselme vieux (33)
	"tete-sam-1", "tete-pia-1", "tete-gaspard-1", "tete-meresam-1", "tete-anselme-1",
	// « La boule à neige » v3 (ville-absurde, 18/12/2026) : la petite fille (œil 34), le Père Noël (35)
	"tete-fille-1", "tete-perenoel-1",
	// « La minute grise » (v07, ville-absurde, 19/12/2026) : Lune (œil 37)
	"tete-lune-1",
	// « La corde de lettres » (v09, ville-absurde, 19/12/2026) : Céleste (œil 40)
	"tete-celeste-1",
	// figurants de « La corde de lettres » : têtes de fig1-fig7 aux iris naturels (yeux 61-67)
	"tete-corde1-1", "tete-corde2-1", "tete-corde3-1", "tete-corde4-1", "tete-corde5-1", "tete-corde6-1", "tete-corde7-1",
	// (les yeux animés sont vectoriels depuis le 16/12/2026 : `Yeux5.ts`, rien à charger)
	...CALQUES_A_CHARGER];
/** Projette un visage dessiné à plat (tête vue de face, bord à bord) sur la texture cylindrique : vu de face, le rendu
 * est identique au dessin ; les bords du dessin tournent avec la tête au lieu de s'écraser. */
const visageImage = (o: VisageOpts, img: HTMLImageElement) => toile(`vimg-${o.image}-${o.peau}-${o.yeuxY ?? 0}-${o.boucheY ?? 0}`, 2048, 1024, (g) => projeterVisage(g, o, img));
/** Projette le dessin plat (`img`, ou `compose` déjà recomposé par `VisageAnime` avec ses décalages) sur la texture cylindrique 2048 × 1024. */
const projeterVisage = (g: G, o: VisageOpts, img: HTMLImageElement, compose?: HTMLCanvasElement) => {
	g.fillStyle = o.peau; g.fillRect(0, 0, 2048, 1024);
	// `yeuxY` (fraction de la hauteur de tête, négatif = vers le haut) déplace la bande des yeux du dessin sans toucher la bouche
	let src: CanvasImageSource & {width: number; height: number} = compose ?? img;
	if (!compose && (o.yeuxY || o.boucheY)) {
		const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
		const h = c.getContext("2d")!; h.drawImage(img, 0, 0);
		const pk = h.getImageData(Math.round(img.width / 2), Math.round(img.height * 0.3), 1, 1).data;
		h.fillStyle = `rgb(${pk[0]},${pk[1]},${pk[2]})`;
		// bande des yeux (36 à 76 % de la hauteur) puis bande de la bouche (76 à 93 %), chacune déplacée de son propre décalage
		// x0..x1 : largeur de la bande (les yeux vont presque bord à bord, la bouche est au centre)
		const bande = (a0: number, a1: number, x0: number, x1: number, dy?: number) => {
			if (!dy) return;
			const y0 = Math.round(img.height * a0), y1 = Math.round(img.height * a1), d = Math.round(dy * img.height);
			const X = Math.round(img.width * x0), L = Math.round(img.width * (x1 - x0));
			if (pk[3] < 128) h.clearRect(X, y0, L, y1 - y0); else h.fillRect(X, y0, L, y1 - y0); // tête transparente (figurants : peau donnée par le code)
			h.drawImage(img, X, y0, L, y1 - y0, X, y0 + d, L, y1 - y0);
		};
		bande(0.36, 0.76, 0, 1, o.yeuxY); bande(0.76, 0.93, 0.3, 0.7, o.boucheY);
		src = c;
	}
	// peaux foncées (16/12/2026, retour de Sacha : de loin les yeux se lisent mal) : sur une tête TRANSPARENTE (figurants, gardes) posée
	// sur une peau foncée, le blanc des yeux et ses ombres mauves (pixels clairs peu saturés) sont éclaircis vers le blanc ; le dessin ne change pas
	const pc = new THREE.Color(o.peau), lum = 0.2126 * pc.r + 0.7152 * pc.g + 0.0722 * pc.b, force = Math.min(0.65, Math.max(0, (0.42 - lum) / 0.25));
	if (force > 0) {
		const c = document.createElement("canvas"); c.width = src.width; c.height = src.height;
		const h = c.getContext("2d")!; h.drawImage(src, 0, 0);
		const y0 = Math.round(src.height * 0.3), y1 = Math.round(src.height * 0.8), d = h.getImageData(0, y0, src.width, y1 - y0), px = d.data;
		const coin = h.getImageData(Math.round(src.width / 2), Math.round(src.height * 0.3), 1, 1).data;
		if (coin[3] < 128) {
			for (let i = 0; i < px.length; i += 4) {
				if (px[i + 3] < 200) continue;
				const mx = Math.max(px[i], px[i + 1], px[i + 2]), mn = Math.min(px[i], px[i + 1], px[i + 2]), l = (mx + mn) / 510;
				const sat = mx === mn ? 0 : (mx - mn) / (l > 0.5 ? 510 - mx - mn : mx + mn);
				if (l < 0.5 || sat > 0.3) continue;
				const k = force * Math.min(1, (l - 0.5) / 0.12);
				for (let j = 0; j < 3; j++) px[i + j] = px[i + j] + (255 - px[i + j]) * k;
			}
			h.putImageData(d, 0, y0); src = c;
		}
	}
	for (let px = 0; px < 2048; px++) {
		const th = ((px + 0.5) / 2048 - 0.5) * Math.PI * 2;
		if (Math.abs(th) >= Math.PI / 2) continue;
		const xs = (0.5 + 0.5 * Math.sin(th)) * img.width, dx = Math.max(0.6, 0.5 * Math.cos(th) * ((Math.PI * 2) / 2048) * img.width);
		g.drawImage(src, Math.max(0, Math.min(img.width - dx, xs - dx / 2)), 0, dx, img.height, px, 0, 1.2, 1024);
	}
};
// textures des visages animés : cache limité (les plus anciennes sont libérées ; une image n'en utilise jamais autant)
const ANIM = new Map<string, THREE.CanvasTexture>(), ANIM_MAX = 48;
const visageAnime = (o: VisageOpts, img: HTMLImageElement): THREE.Texture | null => {
	const nom = oeilDeTete(o.image!); if (!nom) return null;
	const oa = {image: img, nom, yeuxY: o.yeuxY ?? 0, boucheY: o.boucheY ?? 0, expr: o.expr, t: o.t, graine: o.graine ?? 0, ouverts: o.ouverts, ferme: o.ferme, parle: o.parle ?? 0, regard: o.regard ?? [0, 0] as [number, number]};
	const s = etatVisage(oa);
	const cle = `${o.image}-${o.peau}-${o.yeuxY ?? 0}-${o.boucheY ?? 0}-${s.cle}`;
	let tx = ANIM.get(cle);
	if (tx) {ANIM.delete(cle); ANIM.set(cle, tx); tx.userData.passe = passeCourante(); return tx;}
	const c = document.createElement("canvas"); c.width = 2048; c.height = 1024;
	projeterVisage(c.getContext("2d")!, o, img, composerVisage(oa, s));
	tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
	ANIM.set(cle, tx);
	tx.userData.passe = passeCourante();
	// (22/12/2026) jamais une texture lue pendant cette passe ou la précédente : encore affichée, three.js la rechargerait et elle
	// ne serait plus jamais libérée (voir Passe4.ts) ; une foule de plus de 48 visages garde donc ses textures le temps de l'image
	for (const [k, x] of ANIM) {if (ANIM.size <= ANIM_MAX || recente(x.userData.passe)) break; x.dispose(); ANIM.delete(k);}
	return tx;
};
/** Contrôle : `brut` = visage-image d'origine (dessin Figma tel quel, yeux non recomposés), pour comparer au rendu animé. */
export const VISAGE_CONTROLE = {brut: false};
export const visage = (o: VisageOpts): {map: THREE.Texture; emissif: THREE.Texture} => {
	if (o.image && IMAGES_VISAGE[o.image]) return {map: (VISAGE_CONTROLE.brut ? null : visageAnime(o, IMAGES_VISAGE[o.image])) ?? visageImage(o, IMAGES_VISAGE[o.image]), emissif: toile("vimg-noir", 8, 8, (g) => {g.fillStyle = "#000"; g.fillRect(0, 0, 8, 8);})};
	o = {...o, expr: exprA(o.expr, o.t)};
	const r = REGLAGES[o.expr as Expr];
	const yeux: Oeil = o.ferme && r.oeil.forme === "ouvert" ? O(1, 1, 0, "arcBas") : r.oeil;
	const regard = o.regard ?? [0, 0], iris = o.iris ?? "#5b6f9c";
	const parle = o.plat ? Math.round((o.parle ?? 0) * 2) / 2 : Math.round((o.parle ?? 0) * 4) / 4;
	const style = o.styleYeux ?? "vivant", motif = o.motif ?? "lune";
	const liner = style === "cristal" ? "#8f88c8" : style === "bijou" ? "#2a1030" : TRAIT;
	const forme = o.formeOeil ?? "amande";
	const cle = `v25-${forme}-${style}-${motif}-${o.sourcil ?? ""}-${o.peau}-${o.expr}-${iris}-${o.ferme ? 1 : 0}-${parle}-${regard.join("_")}-${o.joues ? 1 : 0}-${o.lueur ? 1 : 0}-${o.barbe ?? ""}${o.plat ? "-plat" : ""}`;
	const poil = melange(o.sourcil ?? "#2a1a14", "#120a0e", 0.45);
	const map = toile(cle, LARG * 2, HAUT * 2, (g) => {
		g.scale(2, 2); ST = style; MOTIF = motif; LINER = liner; FORME = forme;
		g.fillStyle = o.peau; g.fillRect(0, 0, LARG, HAUT);
		if ((forme as string) === "feroce") {visageEncre(g, o, r, !!o.ferme, false); return;}
		// peau nuancée : ombre des cheveux en haut, front clair, menton rosé, côtés un peu plus chauds
		const d = g.createLinearGradient(0, 0, 0, HAUT); d.addColorStop(0, "rgba(120,60,60,0.30)"); d.addColorStop(0.2, "rgba(255,255,255,0.14)"); d.addColorStop(0.55, "rgba(255,255,255,0)"); d.addColorStop(1, forme === "feroce" ? "rgba(235,110,100,0.08)" : "rgba(235,110,100,0.24)");
		g.fillStyle = d; g.fillRect(0, 0, LARG, HAUT);
		const lat = g.createLinearGradient(X(-0.62), 0, X(0.62), 0); lat.addColorStop(0, "rgba(230,120,120,0.12)"); lat.addColorStop(0.28, "rgba(230,120,120,0)"); lat.addColorStop(0.72, "rgba(230,120,120,0)"); lat.addColorStop(1, "rgba(230,120,120,0.12)");
		g.fillStyle = lat; g.fillRect(X(-0.7), 0, (1.4) * PX, HAUT);
		for (const c of [-1, 1]) {
			const fort = o.joues || r.joues ? 0.58 : forme === "feroce" ? 0 : 0.17;
			const j = g.createRadialGradient(X(0.36 * c), Y(-0.27), 0, X(0.36 * c), Y(-0.27), 50);
			j.addColorStop(0, `rgba(255,105,120,${fort})`); j.addColorStop(1, "rgba(255,105,120,0)");
			g.fillStyle = j; g.beginPath(); g.ellipse(X(0.36 * c), Y(-0.27), 50, 32, 0, 0, 7); g.fill();
			if (o.joues || r.joues) {g.strokeStyle = "rgba(210,70,90,0.5)"; g.lineWidth = 2; for (const k of [-10, 0, 10]) {g.beginPath(); g.moveTo(X(0.36 * c) + k - 4, Y(-0.27) + 7); g.lineTo(X(0.36 * c) + k + 4, Y(-0.27) - 7); g.stroke();}}
		}
		if (o.barbe) {
			g.fillStyle = o.barbe; g.beginPath(); g.moveTo(X(-0.5), Y(-0.2)); g.quadraticCurveTo(X(0), Y(-0.36), X(0.5), Y(-0.2)); g.lineTo(X(0.5), Y(-0.66)); g.lineTo(X(-0.5), Y(-0.66)); g.closePath(); g.fill();
		}
		if ((forme as string) === "feroce") {visageEncre(g, o, r, !!o.ferme, false); return;}
		for (const c of [-1, 1] as const) {oeil(g, c, yeux, iris, regard, !!o.lueur, false); sourcil(g, c, r, poil);}
		// nez : petite ombre rosée + deux traits ; bouche + ombre de la lèvre du bas
		const nz = g.createRadialGradient(X(0), Y(-0.33), 0, X(0), Y(-0.33), 22); nz.addColorStop(0, "rgba(220,110,100,0.30)"); nz.addColorStop(1, "rgba(220,110,100,0)");
		if (forme !== "feroce") {g.fillStyle = nz; g.fillRect(X(0) - 22, Y(-0.33) - 22, 44, 44);}
		g.strokeStyle = TRAIT; g.lineWidth = 3.4; g.lineCap = "round";
		if (forme === "grande") {g.fillStyle = "rgba(255,255,255,0.75)"; g.beginPath(); g.moveTo(X(-0.012), Y(-0.33)); g.quadraticCurveTo(X(0.02), Y(-0.3), X(0.012), Y(-0.36)); g.quadraticCurveTo(X(-0.006), Y(-0.37), X(-0.012), Y(-0.33)); g.fill(); g.lineWidth = 2.6; g.stroke();}
		else if (forme !== "feroce") for (const c of [-1, 1]) {g.beginPath(); g.moveTo(X(0.014 * c), Y(-0.365)); g.lineTo(X(0.044 * c), Y(-0.356)); g.stroke();}
		bouche(g, r.bouche, parle, o.plat);
		g.strokeStyle = forme === "feroce" ? "rgba(0,0,0,0)" : "rgba(200,90,90,0.45)"; g.lineWidth = 3; g.beginPath(); g.moveTo(X(-0.03), Y(-0.492)); g.quadraticCurveTo(X(0), Y(-0.505), X(0.03), Y(-0.492)); g.stroke();
	});
	// carte émissive : les reflets des yeux brillent toujours un peu (regard vivant) ; l'iris entier si `lueur`
	const emissif = toile(cle + "-e", LARG, HAUT, (g) => {
		g.fillStyle = "#000"; g.fillRect(0, 0, LARG, HAUT); ST = style; MOTIF = motif; LINER = liner;
		if ((forme as string) === "feroce") {visageEncre(g, o, r, !!o.ferme, true); return;} FORME = forme;
		if (style === "galaxie" || style === "cristal") {g.globalAlpha = style === "galaxie" ? 0.3 : 0.1; for (const c of [-1, 1] as const) oeil(g, c, yeux, style === "cristal" ? "#ffffff" : iris, regard, true, true); g.globalAlpha = 1;}
		else if (o.lueur) for (const c of [-1, 1] as const) oeil(g, c, yeux, iris, regard, true, true);
		else if (forme !== "feroce" && yeux.forme === "ouvert" && yeux.iris > 0) for (const c of [-1, 1]) {
			const ox = X(0.268 * c + regard[0] * 0.035), oy = Y(-0.075 + regard[1] * 0.02 + 0.004), rx = 0.148 * KY * yeux.iris * K_IRIS[style] * PX, ry = 0.148 * KY * yeux.iris * K_IRIS[style] * 1.06 * PY;
			g.fillStyle = "#9a9a9a"; g.beginPath(); g.ellipse(ox - rx * 0.36, oy - ry * 0.34, rx * 0.2, ry * 0.16, -0.4, 0, 7); g.fill();
		}
	});
	return {map, emissif};
};
