// Table des plans de la version « contour » : lumière par ambiance (`eclAC`), flou du fond de CHAQUE plan, caméra « Moussa » (elle
// part vite et se pose), coups de zoom, surcouche de raccord. `PLAN_AC[n]` complète le plan d'origine sans le remplacer.
import React from "react";
import {eclAC} from "./StyleAC";
import type {Eclairage4Props} from "./Eclairage4";
import {ECL_FP, FP} from "./LieuFillePluie";
import type {V3} from "./Decor4";
import {Ctx, Lieu, M, Plan, Vue, add, cl, mix3} from "./FillePluieCommun";

type P = Partial<Eclairage4Props>;
type Lum = keyof typeof ECL_FP;

// ---------------------------------------------------------------- lumière
type Amb = {contre: string; contreI?: number; cle: string; cleI: number; face: string; faceI: number; deb: string; sat: number; lumieres: string; ombres: string};
const GRIS: Amb = {contre: "#cfe0ff", contreI: 3.0, cle: "#f0f0f6", cleI: 1.8, face: "#eef0fa", faceI: 3.0, deb: "#9ab0d8", sat: 0.16, lumieres: "#eef3ff", ombres: "#141a34"};
const CHAUD: Amb = {contre: "#ffc890", contreI: 3.0, cle: "#ffeedc", cleI: 1.9, face: "#ffe6cc", faceI: 3.2, deb: "#8a86d8", sat: 0.2, lumieres: "#fff0e0", ombres: "#24102e"};
const CREME: Amb = {contre: "#ffe8c0", contreI: 2.6, cle: "#fff0e0", cleI: 1.9, face: "#fff2e4", faceI: 2.4, deb: "#9aa8ff", sat: 0.2, lumieres: "#fff2e4", ombres: "#1c1a40"};
export const AMB_AC: Record<Lum, Amb> = {pluie: GRIS, inondee: GRIS, salonGris: GRIS, laverie: CHAUD, salonNuit: CHAUD,
	train: {contre: "#9ab8ff", contreI: 3.0, cle: "#ffeedc", cleI: 1.9, face: "#ffe8d4", faceI: 3.1, deb: "#7a84e0", sat: 0.2, lumieres: "#fff0e0", ombres: "#141236"},
	salonMatin: CREME, ete: CREME, ciel: CREME};
/** liseré doré du rayon de soleil (Sora seulement sur ces plans) */
export const RAYON_AC = "#ffd98a";

export const eclPlanAC = (p: Plan, o: PlanAC): P => {
	const base: P = {...ECL_FP[p.lum], ...(p.ecl ?? {})}, A = AMB_AC[p.lum];
	// un plan qui avait poussé son débouchage (nuit) garde ce rapport
	const faceBase = ECL_FP[p.lum].face?.i ?? A.faceI, k = p.ecl?.face ? Math.min(1.7, p.ecl.face.i! / faceBase) : 1;
	return eclAC(base, {
		contre: {c: o.contre ?? A.contre, i: A.contreI},
		cle: {c: A.cle, i: A.cleI, az: -32, el: 23},
		face: {c: A.face, i: A.faceI * k, az: 0, el: 10},
		debouche: {c: A.deb, i: 0.6, az: 70, el: 0},
		etal: {...(base.etal ?? {}), sat: A.sat, contraste: 0.04, ombres: [A.ombres, 0.03], lumieres: [A.lumieres, 0.02], pastel: 0.12, vignette: 0.24} as Eclairage4Props["etal"],
		...(o.ecl ?? {}),
		flouFond: o.flou,
	});
};

// ---------------------------------------------------------------- caméra
/** Part du trajet à `d` secondes : ~66 % en 0,25 s (déjà lancée à la 1re image), puis avance presque imperceptible. */
export const moussa = (d: number, dur: number, part = 0.66, vite = 0.27) => {
	const a = 1 - Math.pow(1 - cl(d / vite, 0, 1), 2.6), b = cl((d - vite * 0.6) / Math.max(0.1, dur - vite * 0.6), 0, 1);
	return part * a + (1 - part) * b;
};
/** vue fonction dont le trajet est `lis(d / dur)` : temps déformé pour qu'elle suive la courbe `moussa` */
const tempsMoussa = (d: number, dur: number) => dur * (0.5 - Math.sin(Math.asin(1 - 2 * cl(moussa(d, dur), 0, 1)) / 3));

export type PlanAC = {
	/** flou du fond : gros plan 5, plan taille 4, à deux 3, large 1 à 1,5, insert d'écran et vues de ville 0 */ flou: number;
	/** point le plus lointain qui doit rester net (défaut : le sujet du plan) */ net?: V3;
	/** couleur du liseré si elle diffère de l'ambiance */ contre?: string;
	/** retouches d'éclairage du plan (après l'ambiance) */ ecl?: P;
	/** épaisseur du contour en px (défaut 6 ; plus fin quand les personnages sont petits) */ contour?: number;
	/** remplace la vue du plan */ vue?: Plan["vue"];
	/** la caméra part vite et se pose (mêmes cadrages d'arrivée) */ moussa?: boolean;
	/** remplace les coups de zoom */ zooms?: [number, number][];
	/** retouches du décor du plan */ lieu?: Partial<Lieu>;
	/** ajout 3D (pluie dégagée des visages…) ; `de` = position de la caméra */ decor?: (c: Ctx, de: V3) => React.ReactNode;
	/** raccords (lot suivant) : calque 2D posé sur l'image, filtre CSS de l'image 3D */ surcouche?: (c: Ctx) => React.ReactNode; filtre?: (c: Ctx) => string | undefined;
};
const SORA_P = FP.toit.sora, T = FP.toit, C = FP.ciel.O;

export const PLAN_AC: Record<string, PlanAC> = {
	// 1a : recul rapide depuis Sora, le trou de ciel est là dès l'image 1 ; arrivée = l'ancien cadrage
	"1a": {flou: 0.8, contre: RAYON_AC, moussa: true, contour: 3.5, vue: {de: mix3(add(SORA_P, [0, 7.2, 0]), add(SORA_P, [-0.2, 3.5, 11.3]), 0.88), a: add(SORA_P, [-0.2, 3.5, 11.3]), vers: add(SORA_P, [0, 7.2, 0]), fov: 63}},
	"1b": {flou: 0, contre: RAYON_AC, contour: 3},
	"2a": {flou: 2, contour: 3.5},
	"2b": {flou: 4, contre: RAYON_AC, contour: 5},
	"2c": {flou: 3, moussa: true, contour: 4.5},
	"3a": {flou: 1.5, contour: 3.5},
	"3b": {flou: 4, contour: 5},
	"3c": {flou: 3, contour: 4.5},
	"4a": {flou: 1.5, contour: 3.5},
	"4b": {flou: 3, contour: 4},
	"4c": {flou: 0, contour: 4},
	"4d": {flou: 5, contour: 6},
	"5a": {flou: 2, contour: 3.5},
	"5b": {flou: 1, contour: 3},
	"6a": {flou: 0, contour: 4},
	"6b": {flou: 4, contour: 5},
	"7a": {flou: 3, contre: RAYON_AC, contour: 4},
	"7b": {flou: 1.5, contour: 4},
	"7c": {flou: 5, contour: 5},
	"8a": {flou: 4, contour: 4},
	"9a": {flou: 4, moussa: true, contour: 4.5},
	"9b": {flou: 3, net: add(T.O, [-7.9, 3.4, -2.3]), contour: 3.5},
	"10a": {flou: 1.5, contour: 4},
	"11a": {flou: 0, contour: 4},
	"12a": {flou: 1.5, contour: 3.5},
	"12b": {flou: 3, contour: 4.5},
	"13a": {flou: 3, contour: 4.5},
	"13b": {flou: 0, contour: 4},
	"13c": {flou: 3, contour: 4.5},
	"14a": {flou: 5, moussa: true, contour: 6},
	"15a": {flou: 5, contour: 6},
	"16a": {flou: 5, contour: 6},
	"17a": {flou: 1.5, contour: 3.5},
	"17b": {flou: 1.5, contour: 3},
	"17c": {flou: 1.5, contour: 3.5},
	"17d": {flou: 1.5, contour: 4},
	"18a": {flou: 3, contour: 4},
	"18b": {flou: 3, moussa: true, zooms: [[M(18, "travers") - 0.05, 0.11]], contour: 4.5},
	"19a": {flou: 5, contour: 6},
	"19b": {flou: 4, contour: 5},
	"20a": {flou: 0, contour: 3.5},
	"20b": {flou: 3, contour: 4.5},
	"21a": {flou: 0, contour: 3},
	"21b": {flou: 0, contour: 3},
	"22a": {flou: 1, contour: 3.5},
	"22b": {flou: 2, contour: 3.5},
	"23a": {flou: 4, contour: 5},
	"24a": {flou: 5, contour: 6},
	"25a": {flou: 0, contour: 3.5},
	"25b": {flou: 5, contour: 6},
	"26a": {flou: 4, moussa: true, contour: 4.5},
	"27a": {flou: 2, contour: 4},
	"27b": {flou: 4, contour: 5},
	"28a": {flou: 1.5, contour: 3.5},
	"28b": {flou: 1.5, contour: 3.5},
	"28c": {flou: 2, contour: 4},
	"28d": {flou: 4, moussa: true, contour: 5},
	"29a": {flou: 4, contour: 4.5},
	"30a": {flou: 2, contour: 3.5},
	"31a": {flou: 0, contour: 4},
	"31b": {flou: 5, contour: 6},
	"32a": {flou: 1.5, contour: 3.5},
	"32b": {flou: 1.5, contour: 3.5},
	"32c": {flou: 1.5, net: add(C, [0, 3.5, 0]), contour: 3.5},
	"33a": {flou: 4, contour: 5},
	"34a": {flou: 4, contour: 5},
	"35a": {flou: 4, contour: 5},
	"36a": {flou: 3, moussa: true, contour: 4},
	"36b": {flou: 1, contour: 3},
};
export {tempsMoussa};
