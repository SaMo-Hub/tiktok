// Yeux anime propres : `oeilPropre("nina", {teinte: "#c03cff", etat: "surpris"})` → calques ; `dessinerYeuxPropres(g, …)` → canevas.
// Ajouter un œil = une entrée dans formes.ts (tracée sur la grille de `outils/planche.mjs grille <nom>`), avec un iris de iris.ts.
import {YEUX_PROPRES} from "./formes";
import {IRIS} from "./iris";
import {calquesOeil, peindreOeil, type OptionsOeil} from "./moteur";

export * from "./moteur";
export {IRIS} from "./iris";
export {YEUX_PROPRES} from "./formes";

/** @brique yeux — calques d'un œil propre par son nom ; options : teinte, iris échangé, traits, cils, pli, état, regard, facette */
export const oeilPropre = (nom: string, opt: OptionsOeil = {}) => {const o = YEUX_PROPRES[nom]; if (!o) throw new Error("œil propre inconnu : " + nom); return calquesOeil(o, IRIS, opt);};
/** @brique yeux — dessine un œil propre (repère 576 × 384, contexte déjà placé) : même appel que dessinerOeil5, `cote` −1 = miroir */
export const dessinerOeilPropre = (g: CanvasRenderingContext2D, nom: string, opt: OptionsOeil = {}) => peindreOeil(g, oeilPropre(nom, opt));
/** @brique yeux — dessine la paire, miroir exact : centre entre les yeux (x, y), `ecart` entre les centres, `largeur` d'un œil ; regard en repère écran */
export const dessinerYeuxPropres = (g: CanvasRenderingContext2D, nom: string, x: number, y: number, ecart: number, largeur: number, opt: OptionsOeil = {}) => {
	for (const cote of [1, -1] as const) {g.save(); g.translate(x + cote * ecart / 2, y); g.scale(cote * largeur / 576, largeur / 576); g.translate(-288, -224); dessinerOeilPropre(g, nom, {...opt, cote}); g.restore();}
};
