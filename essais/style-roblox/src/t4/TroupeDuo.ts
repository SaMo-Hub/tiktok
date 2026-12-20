// Duo Kenzo et Ambre (nouvelle chaîne, 20/12/2026) : couple vedette dans le genre du duo de @toromation (même archétype, même
// silhouette, même ambiance), mais nos personnages : pas de croix ni de costume à rayures, nos yeux (dérivés de ceux de Sacha),
// nos noms et nos détails (plaque d'argent, bracelet de perles, top festonné).
// Têtes transparentes `tete-<nom>-1` (copies de tete-fig1-2) ; yeux dérivés par oeil_doux.py (+ iris_teinte.py), rangés À PART dans
// `yeuxDuo.json` (outils/yeux2/exporter_duo.py : le reflet en cœur d'Ambre est ajouté là) et ajoutés ici à `YEUX5` à l'import :
// yeux5.json, Visage4.ts et VisageAnime.ts ne changent pas. Kenzo 131 (01 mi-clos, gris très foncé, sans cils), Ambre 132 (09 grand
// et rond, cils, brun chaud, cœur dans la pupille).
import React from "react";
import {Tenue4} from "./Perso4";
import {YEUX5, R5} from "./Yeux5";
import {VISAGES_A_CHARGER} from "./Visage4";
import {VISAGE_PERSO} from "./VisageAnime";
import YEUX_DUO from "./yeuxDuo.json";
import "./TenuesDuo";
import {BraceletPerles, ChaineKenzo, CheveuxDuo, CollierAmbre} from "./AccessoiresDuo";

const h = React.createElement;

// ---- visages : yeux et têtes enregistrés à l'import (idempotent)
const Y = YEUX5 as Record<string, unknown>;
for (const [nom, y] of Object.entries(YEUX_DUO as Record<string, unknown>)) {
	if (!Y[nom]) Y[nom] = y;
	const img = `tete-${nom}-1`; if (!VISAGES_A_CHARGER.includes(img)) VISAGES_A_CHARGER.push(img);
}
const SC = (dy: number, interieur: number, exterieur = 0, courbe = 0) => ({dy, interieur, exterieur, courbe});
// Kenzo : blasé et sûr de lui (paupière basse au neutre, sourcils plats) ; sa moue blasée = `mepris` (paupières lourdes, regard de
// côté, bouche en coin, un sourcil levé)
if (!VISAGE_PERSO.kenzo) VISAGE_PERSO.kenzo = {expr: {
	neutre: {d: R5("neutre", {ferme: 0.14}), g: R5("neutre", {ferme: 0.14}), sourcil: SC(4, 2, 0, 0)},
	mepris: {d: R5("neutre", {ferme: 0.44, regard: [0.35, 0.05]}), g: R5("neutre", {ferme: 0.44, regard: [0.35, 0.05]}), bouche: "sourireCoin", sourcil: SC(8, 6, 2, 0), sourcilG: SC(-26, -14, -18, 8)},
}};
// Ambre : pupille ronde (le cœur blanc s'y pose), grands yeux ouverts
if (!VISAGE_PERSO.ambre) VISAGE_PERSO.ambre = {pupille: 1, bouche: 1.2, expr: {
	sourire: {bouche: "grandSourire", sourcil: SC(-12, -14, -2, 6)},
}};

const tete = (nom: string, yeuxY: number) => ({visageImage: `tete-${nom}-1`, visageYeuxY: yeuxY, visageBoucheY: -0.05});
// crème chaude, beige-jaune (retour du coordinateur, v2 : la crème rosée des héros t4 tirait au rose sur les bras)
export const PEAU_DUO = "#ffecca";
const CREME = PEAU_DUO;

/** Kenzo, ~19 ans, le héros : cheveux blanc neige froid très fournis (`animeKenzo`), blazer blanc cassé ouvert sur chemise noire au
 *  col ouvert, fine chaîne d'argent à plaque rectangulaire, pantalon blanc cassé, baskets blanches ; œil 131 (gris très foncé, blasé). */
export const KENZO: Tenue4 = {...tete("kenzo", -0.0995), peau: CREME, iris: "#3a3a3e", cheveux: "#eef2f8", coiffure: "chauve",
	habit: {type: "mesure", modele: "kenzo", c1: "#f8f6f1"}, extraBuste: h(ChaineKenzo), extraTete: h(CheveuxDuo, {style: "animeKenzo", c: "#eef2f8", emissif: 0.12})};
/** Ambre, ~19 ans, l'héroïne (taille 0,96) : blond platine crème (`animeAmbre` : chignon haut décoiffé, mèches qui encadrent le
 *  visage jusqu'aux épaules), top blanc à fines bretelles, jean bleu clair taille haute, baskets blanches, fin collier d'argent,
 *  bracelet de perles roses et blanches au poignet gauche ; œil 132 (brun chaud, cœur dans la pupille). */
export const AMBRE: Tenue4 = {...tete("ambre", -0.057), peau: CREME, iris: "#3a2418", cheveux: "#f2e4bc", coiffure: "chauve", taille: 0.96,
	habit: {type: "mesure", modele: "ambre", c1: "#ffffff"}, extraBuste: h(CollierAmbre), extraMainG: h(BraceletPerles), extraTete: h(CheveuxDuo, {style: "animeAmbre", c: "#f2e4bc"})};

/** Fiche : [nom, légende, tenue]. */
export const TROUPE_DUO: [string, string, Tenue4][] = [["Kenzo", "héros · œil 131", KENZO], ["Ambre", "héroïne · œil 132", AMBRE]];
