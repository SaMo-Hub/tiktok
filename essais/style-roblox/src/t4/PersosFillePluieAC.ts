// Personnages de « La fille qui arrête la pluie » en style contour (`styleAC`, plan-ac.md § 2). Appliqué à chaque acteur à la volée :
// le seul travail lourd (copie et recoloration des yeux, textures du sweat) est fait une fois puis gardé en cache par StyleAC / Visage4.
// Mêmes corps, mêmes têtes (pas de `formeRD`) : tous les contacts réglés restent justes.
import React from "react";
import {Tenue4} from "./Perso4";
import {OptsStyleAC, styleAC} from "./StyleAC";
import {VISAGE_PERSO, oeilDeTete} from "./VisageAnime";
import {MODELES_TENUE, ModeleTenue} from "./Tenues4";
import {MALO_C} from "./TenuesFillePluie";
import {R5, ReglageOeil} from "./Yeux5";
import {CapucheSweat} from "./AccessoiresFillePluie";
import {LunettesAC} from "./LunettesAC";

/** Iris : teinte et saturation par œil (Malo gris-bleu, Sora miel, Nao brun-ambre) ; les figurants gardent leur teinte, saturation 1. */
export const IRIS_AC: Record<string, OptsStyleAC> = {
	fpmalo: {teinte: 214, sat: 0.95},
	fpsora: {teinte: 35, sat: 1.0},
	fpnao: {teinte: 27, sat: 0.72},
	fpmamie: {teinte: 212, sat: 0.9},
};
// ---------------------------------------------------------------- six expressions franches par héros (lisibles en vignette)
const SC = (dy: number, interieur: number, exterieur = 0, courbe = 0) => ({dy, interieur, exterieur, courbe});
const yeux = (d: ReglageOeil) => ({d, g: d});
const HEROS_EXPR: Record<string, NonNullable<OptsStyleAC["expr"]>> = {
	fpmalo: {
		surpris: {...yeux(R5("surpris", {ouvre: 1.25, iris: 0.82})), bouche: "o", sourcil: SC(-52, -44, -16, 14)},
		gene: {sourcil: SC(-22, -48, 14, 4), rougeur: 1, sueur: 0.9},
		tendre: {...yeux(R5("ferme_heureux", {arc: 0.9})), bouche: "sourire", sourcil: SC(-24, -30, 2, 10), rougeur: 0.6},
		triste: {...yeux(R5("triste", {ferme: 0.42, bas: 0.12, regard: [0, -0.4]})), bouche: "bas", sourcil: SC(-24, -62, 26, 0)},
		determine: {sourcil: SC(12, 56, -26, -6), bouche: "serre"},
	},
	fpsora: {
		triste: {...yeux(R5("triste", {ferme: 0.45, bas: 0.1, regard: [0, -0.45]})), bouche: "bas", sourcil: SC(-24, -60, 24, 0)},
		peur: {...yeux(R5("peur", {ouvre: 1.15, iris: 0.82})), bouche: "tremble", sourcil: SC(-40, -62, 18, 0), sueur: 1},
		rage: {...yeux(R5("ferme")), bouche: "serre", sourcil: SC(8, 44, -20, -4), sueur: 0},
	},
	fpnao: {
		colere: {sourcil: SC(16, 62, -28, -6), bouche: "dents"},
		cri: {...yeux(R5("colere", {ouvre: 1.2, iris: 0.86})), bouche: "rire", sourcil: SC(14, 58, -28, -6)},
		choque: {bouche: "o", sourcil: SC(-60, -56, -18, 14), sueur: 1},
	},
};
const IRIS_DEFAUT: OptsStyleAC = {sat: 1.05};
/** Malo : sweat anthracite un peu éclairci (le contour avalait le noir), cheveux un rien bleutés. */
export const MALO_AC = {sweat: "#4b5060", cote: "#414655", cheveux: "#1f2338", cheveux2: "#3a4264"};

// le modèle de sweat lit `MALO_C` au moment de peindre : copie qui l'échange le temps du dessin (ancienne toile intacte)
const eclairci = <A extends unknown[]>(f: (...a: A) => void) => (...a: A) => {
	const s = MALO_C.sweat, c = MALO_C.cote;
	MALO_C.sweat = MALO_AC.sweat; MALO_C.cote = MALO_AC.cote;
	try {f(...a);} finally {MALO_C.sweat = s; MALO_C.cote = c;}
};
const modeleMalo = () => {
	if (!MODELES_TENUE.moMaloAC) {
		const m: ModeleTenue = MODELES_TENUE.moMalo;
		MODELES_TENUE.moMaloAC = {torse: eclairci(m.torse), cote: eclairci(m.cote), manche: eclairci(m.manche), jambe: m.jambe};
	}
};
const CAPUCHE = React.createElement(CapucheSweat, {c: MALO_AC.sweat});
const LUNETTES = React.createElement(LunettesAC);
const faits = new Set<string>();

/** Tenue (ou acteur) → la même en style contour. `contour` = épaisseur du trait en pixels (plans larges : plus fin). */
export const persoAC = <T extends Tenue4>(tn: T, contour?: number): T => {
	let x: Tenue4 = tn;
	if (x.habit.type === "mesure" && x.habit.modele === "moMalo") {
		modeleMalo();
		x = {...x, habit: {...x.habit, modele: "moMaloAC", c1: MALO_AC.sweat}, extraTete: CAPUCHE, cheveux: MALO_AC.cheveux, cheveux2: MALO_AC.cheveux2};
	}
	const nom = x.visageImage ? oeilDeTete(x.visageImage) : null;
	// Nao : ses lunettes sont son seul accessoire de tête (soraEau n'en ajoute qu'à Sora)
	if (nom === "fpnao") x = {...x, extraTete: LUNETTES};
	const y = styleAC(x, {...(nom ? IRIS_AC[nom] ?? IRIS_DEFAUT : {}), expr: nom ? HEROS_EXPR[nom] : undefined, contour});
	const alias = y.visageImage ? oeilDeTete(y.visageImage) : null;
	// `styleAC` remplace les particularités du visage : on lui rend celles du personnage (taille de bouche, sourcils blancs…)
	if (nom && alias && alias !== nom && !faits.has(alias)) {
		const o = VISAGE_PERSO[nom], a = VISAGE_PERSO[alias];
		if (o && a) VISAGE_PERSO[alias] = {...o, ...a, expr: {...(o.expr ?? {}), ...(a.expr ?? {})}};
		faits.add(alias);
	}
	return y as T;
};
