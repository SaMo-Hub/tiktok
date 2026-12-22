// Visages de « Le pont d'une seule fois » (v08, 19/12/2026) : ALIAS de visages existants, enregistrés à l'import sans toucher aux
// fichiers partagés (yeux5.json, Visage4.ts) : même dessin de tête (copie PNG `public/visages/tete-<alias>-1.png`), mêmes yeux
// vectoriels (copie de `YEUX5[source]`), avec une teinte d'iris propre et des particularités (`VISAGE_PERSO[alias]` : joues rouges
// permanentes). Ainsi Léo garde son visage dans tous les autres épisodes, et seul « leoete » a le coup de soleil.
//  - `lou` = nina20 (visage jamais publié) à l'iris vert doux (plus de turquoise), joues rougies par le froid ;
//  - `leoete` = Léo, pommettes rouges (coup de soleil) ; `maireski` = le maire, joues rouges (il cuit dans sa combinaison).
import {R5, YEUX5} from "./Yeux5";
import {VISAGES_A_CHARGER} from "./Visage4";
import {VISAGE_PERSO, VisagePerso} from "./VisageAnime";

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
type Calque = {f?: string; [k: string]: unknown};
/** Recolore les calques de l'iris (disque, fond, facettes, bord, reflets colorés) : teinte imposée, saturation × `sat`. */
export const recolorer = (Y: Record<string, unknown>, teinte: number, sat: number) => {
	for (const k of ["disque", "fondIris", "facettes", "bordIris", "reflets", "pupille"]) {
		const v = Y[k]; if (!v) continue;
		for (const c of (Array.isArray(v) ? v : [v]) as Calque[]) if (typeof c.f === "string" && c.f.startsWith("#") && c.f.length === 7) {
			const [, s, l] = hsl(c.f); if (s > 0.15 && l > 0.06 && l < 0.92) c.f = hex(teinte, Math.min(1, s * sat), l);
		}
	}
};
/** Enregistre `alias` (copie des yeux de `source`, image `tete-<alias>-1`) ; idempotent. */
export const aliasVisage = (source: string, alias: string, o: {teinte?: number; sat?: number; perso?: VisagePerso} = {}) => {
	const Y = YEUX5 as Record<string, unknown>;
	if (!Y[alias] && Y[source]) {const c = JSON.parse(JSON.stringify(Y[source])) as Record<string, unknown>; if (o.teinte !== undefined) recolorer(c, o.teinte, o.sat ?? 1); Y[alias] = c;}
	if (o.perso && !VISAGE_PERSO[alias]) VISAGE_PERSO[alias] = o.perso;
	const img = `tete-${alias}-1`; if (!VISAGES_A_CHARGER.includes(img)) VISAGES_A_CHARGER.push(img);
};
// Lou : regard adouci (œil plus ouvert, coin externe qui tombe un peu, iris plus grand, sourcils relevés côté nez)
const DOUX = {ferme: 0.05, ouvre: 1.0, pente: -0.32, iris: 1.14};
const SC = (dy: number, interieur: number, exterieur = 0, courbe = 0) => ({dy, interieur, exterieur, courbe});
aliasVisage("nina20", "lou", {teinte: 128, sat: 0.62, perso: {joues: 0.7, pupille: 1, expr: {
	neutre: {d: R5("neutre", DOUX), g: R5("neutre", DOUX), sourcil: SC(-14, -22, 0, 6)},
	sourire: {d: R5("sourire", DOUX), g: R5("sourire", DOUX), sourcil: SC(-14, -22, 0, 6)},
	surpris: {sourcil: SC(-34, -36, -8, 10)},
	triste: {d: R5("triste", {iris: 1.12, ouvre: 0.9}), g: R5("triste", {iris: 1.12, ouvre: 0.9})},
}}});
aliasVisage("leo", "leoete", {perso: {joues: 0.75}});
aliasVisage("maire", "maireski", {perso: {joues: 0.9}});
