// Style Anime Cube « façon Moussa City » (21/12/2026, validé par Sacha sur les planches `out/t4/kael-moussa/`) : règle des nouvelles
// vidéos d'Anime Cube. Un appel par personnage, un objet à étaler par plan ; les personnages des épisodes publiés ne changent pas.
//   const HEROS = styleAC(TENUE);                    // contour 6 px, yeux agrandis (selon la taille de l'œil), sourcils épais
//   const HEROS_S = styleAC(TENUE, {simple: true});  // idem, œil simplifié (blanc, iris en aplat, un reflet, trait de paupière épais)
//   ecl: eclAC(ECL_DU_LIEU, {contre: {c: "#ff8a3c"}}) // lumière : débouchage frontal, clé fixe claire, liseré, étalonnage, flouFond 5
// Le visage est un ALIAS de celui du personnage (`<œil>ac` ou `<œil>acs`) : copie des calques d'œil, réglages dans VISAGE_PERSO,
// même image de tête (aucun fichier à copier : l'image de l'alias renvoie celle d'origine).
// Règles d'animation, de bouches, de caméra et de raccords de ce style : docs/style-contour.md.
import {Tenue4} from "./Perso4";
import {R5, YEUX5} from "./Yeux5";
import {IMAGES_VISAGE} from "./Visage4";
import {VISAGE_PERSO, VisagePerso, oeilDeTete} from "./VisageAnime";
import {recolorer} from "./VisagesPont";
import type {Eclairage4Props, Etal, Source} from "./Eclairage4";

type Sourcil = {dy: number; interieur: number; exterieur: number; courbe: number};
const SC = (dy: number, interieur: number, exterieur = 0, courbe = 0): Sourcil => ({dy, interieur, exterieur, courbe});

/** Réglages communs (validés le 21/12/2026). */
export const AC = {
	contour: 6,
	/** agrandissement de l'œil de référence (14, Kael) ; les autres yeux sont agrandis à la même largeur à l'écran */
	kRef: 1.15, largeurRef: 375.5,
	/** décalage vers la tempe par point d'agrandissement (px du visage plat) ; dy = vers le bas */
	dxParK: 260, dy: 5,
	sourcilEp: 2.6, sourcil: SC(-16, -14, -14, 6),
	ouvre: 0.62, iris: 1.0,
};
/** Largeur mesurée d'un œil (repère 576 × 384 des calques). */
export const largeurOeil = (nom: string) => {const Y = YEUX5[nom]; return Y ? Y.xs[Y.xs.length - 1] - Y.xs[0] : AC.largeurRef;};
/** Agrandissement automatique : même largeur à l'écran que l'œil 14 agrandi de `kRef` (14 → 1,15 ; 20 → 1,20). */
export const agrandissementAC = (nom: string) => Math.round(AC.kRef * AC.largeurRef / largeurOeil(nom) * 100) / 100;

const hsl = (hex: string): [number, number, number] => {
	const n = parseInt(hex.slice(1), 16), r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
	const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
	if (d < 1e-6) return [0, 0, l];
	const s = d / (1 - Math.abs(2 * l - 1)), h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
	return [(h * 60 + 360) % 360, s, l];
};
const hex = (h: number, s: number, l: number) => {
	const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
	const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
	return "#" + [r, g, b].map((v) => Math.round((v + m) * 255).toString(16).padStart(2, "0")).join("");
};
/** Iris franc pour l'œil simplifié : teinte de l'iris du personnage, saturée, luminosité moyenne. */
export const irisFranc = (c: string) => {const [h, s] = hsl(c); return hex(h, Math.min(0.78, Math.max(0.5, s * 1.2)), 0.56);};

export type OptsStyleAC = {
	/** œil simplifié au lieu des calques détaillés */ simple?: boolean;
	/** agrandissement imposé (défaut : `agrandissementAC` de l'œil) */ k?: number;
	contour?: number; sourcil?: Sourcil; sourcilEp?: number;
	/** iris recoloré (œil détaillé) : teinte imposée (défaut : la sienne), saturation × `sat` (défaut 1,5) */ teinte?: number; sat?: number;
	/** couleur de l'iris de l'œil simplifié (défaut : `irisFranc(tenue.iris)`) */ irisSimple?: string;
	/** expressions retouchées en plus (fusionnées avec celles du style) */ expr?: VisagePerso["expr"];
};
const hueDe = (nom: string) => {
	const Y = YEUX5[nom] as unknown as {facettes?: {f: string}[]};
	const f = (Y.facettes ?? []).map((c) => hsl(c.f)).filter(([, s, l]) => s > 0.25 && l > 0.3 && l < 0.85);
	return f.length ? f[0][0] : 220;
};
/** Applique le style Anime Cube à une tenue (personnage à visage-image `tete-<œil>-N`). Idempotent ; renvoie une nouvelle tenue. */
export const styleAC = (tn: Tenue4, o: OptsStyleAC = {}): Tenue4 => {
	const img = tn.visageImage, nom = img ? oeilDeTete(img) : null;
	if (!img || !nom) return {...tn, contour: o.contour ?? AC.contour};
	const alias = `${nom}${o.simple ? "acs" : "ac"}`, imgAlias = `tete-${alias}-1`;
	const Yt = YEUX5 as Record<string, unknown>;
	if (!Yt[alias]) {
		const c = JSON.parse(JSON.stringify(Yt[nom])) as Record<string, unknown>;
		if (!o.simple) recolorer(c, o.teinte ?? hueDe(nom), o.sat ?? 1.5);
		Yt[alias] = c;
		const k = o.k ?? agrandissementAC(nom), ouvert = {ouvre: AC.ouvre, iris: AC.iris}, sc = o.sourcil ?? AC.sourcil;
		VISAGE_PERSO[alias] = {
			oeil: {k, dx: Math.round(AC.dxParK * (k - 1)), dy: AC.dy}, sourcilEp: o.sourcilEp ?? AC.sourcilEp,
			...(o.simple ? {oeilSimple: {iris: o.irisSimple ?? irisFranc(tn.iris ?? "#6a7ab8")}} : {}),
			expr: {neutre: {d: R5("neutre", ouvert), g: R5("neutre", ouvert), sourcil: sc}, ...(o.expr ?? {})},
		};
		// même image de tête que le personnage d'origine (chargée par usePret4 sous son propre nom)
		if (!Object.getOwnPropertyDescriptor(IMAGES_VISAGE, imgAlias)) Object.defineProperty(IMAGES_VISAGE, imgAlias, {get: () => IMAGES_VISAGE[img], enumerable: true, configurable: true});
	}
	return {...tn, visageImage: imgAlias, contour: o.contour ?? AC.contour};
};

type P = Partial<Eclairage4Props>;
/** Lumière Anime Cube d'un plan : le lieu garde son ambiance (ciel, soleil, feu) ; le personnage reçoit un débouchage frontal blanc
 *  chaud, une clé fixe claire et un liseré de derrière (`contre.c` à adapter : orange la nuit de feu, crème de jour) ; étalonnage
 *  moins teinté et plus saturé ; flou du fond 5. `o` = retouches du plan (étalées en dernier). */
export const eclAC = (base: P, o: P & {contre?: Partial<Source>} = {}): P => {
	const {contre, ...reste} = o;
	return {...base,
		face: {c: "#ffeadc", i: 3.6, az: 0, el: 10},
		cleAuto: false, cle: {c: "#ffeedc", i: 2.3, az: -32, el: 23},
		contre: {c: "#ffe8c0", i: 3.0, az: 168, el: 28, ...contre},
		debouche: {c: "#9aa0ff", i: 0.6, az: 70, el: 0},
		flouFond: 5,
		etal: {...(base.etal ?? {}), sat: 0.3, contraste: 0.04, ombres: ["#24102e", 0.03], lumieres: ["#fff2e4", 0.02], pastel: 0.12, vignette: 0.24} as Etal,
		...reste};
};
