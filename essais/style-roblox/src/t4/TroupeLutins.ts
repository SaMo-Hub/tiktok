// Distribution de « Les lutins » (v03-v04, ville-absurde, 17/12/2026). Personnages récurrents de la chaîne : Léo, papi, le maire
// (variantes d'hiver de `TroupeHiver.ts`, intactes), et les nouveaux : MAMIE (récurrente, œil 28), la MAMAN de Léo (œil 21), le
// BOULANGER (œil 07, banane de cheveux), Biscotte (`Biscotte.tsx`). Têtes transparentes `tete-<nom>-1` (copies de fig1, yeux
// reconstruits `outils/yeux2`, `PERSOS` d'exporter.py) ; `visageYeuxY` calé sur la ligne de paupière de Milo.
// Transformations (fonctions, applicables à n'importe quel Tenue4) :
//  - `lutin(t, o)` : bonnet vert à grelot, oreilles pointues, col à pointes rouge et vert ; taille × 0,9 (`o.reduc`) ; `o.habit` =
//    tunique de lutin à la place des vêtements (atelier), `o.chaussons` = chaussons à pointe ; `o.garde` = accessoires de tête à
//    garder sous le bonnet (barbe, moustache, lunettes) ; `o.bonnet: false` = pas de grand bonnet (le boulanger : mini-bonnet sur la banane) ;
//  - `manteauPereNoel(t, o)` : le manteau rouge du Père Noël porté TROP GRAND (jupe jusqu'au sol, col de fourrure énorme, poignets
//    de fourrure) ; garde la tête de `t` ;
//  - `mereNoel(decolle, travers)` : mamie en Père Noël (manteau, bonnet, barbe collée qui se décolle d'un coin) ;
//  - `maireTalons(pieds)` : le maire et ses chaussures à talonnette (relever `pos[1]` de TALON_H × taille sur un pied chaussé).
// Échelle des tailles (histoire) : 1 m = M_U unités ; `TAILLES_M` et `tailleM(m)` (AccessoiresLutins).
import React from "react";
import {Tenue4} from "./Perso4";
import type {Coif} from "./Cheveux4";
import {figurant} from "./Troupe4";
import {alea} from "./Tex4";
import {MAIRE} from "./TroupeVille";
import {LEO_HIVER, MAIRE_HIVER, PAPI_HIVER, figurantHiver} from "./TroupeHiver";
import {Barbe, MoustacheGuidon} from "./AccessoiresVille";
import {Banane, BarbeCollee, BonnetLutin, BonnetNuit, BonnetPereNoel, ChaussonLutin, ChaussureTalon, ColFourrure, ColLutin, Lunettes, OreillesLutin, tailleM} from "./AccessoiresLutins";
import "./TenuesLutins";

const h = React.createElement;
const F = React.Fragment;
const tete = (nom: string, yeuxY: number) => ({visageImage: `tete-${nom}-1`, visageYeuxY: yeuxY, visageBoucheY: -0.05});

/** Tailles de l'histoire (en mètres). Léo = 1,52 m = taille 1. */
export const TAILLES_M = {leo: 1.52, maman: 1.51, papi: 1.55, mamie: 1.45, maire: 1.49, boulanger: 1.5} as const;

// ---------------------------------------------------------------- transformations
/** Coupes qui passent sous un bonnet sans le traverser ; les autres deviennent `court`. */
const SOUS_BONNET: Coif[] = ["chauve", "court", "courtNet", "longsLisses", "couettes", "carre", "carreFrange", "raieMilieu"];
export type OptsLutin = {garde?: React.ReactNode; coiffure?: Coif; habit?: boolean; chaussons?: boolean; bonnet?: React.ReactNode | false; reduc?: number; col?: boolean; colSousBarbe?: boolean};
/** Passe n'importe quel personnage en lutin (voir l'en-tête). */
export const lutin = (t: Tenue4, o: OptsLutin = {}): Tenue4 => ({
	...t,
	coiffure: o.coiffure ?? (SOUS_BONNET.includes(t.coiffure) ? t.coiffure : "court"),
	taille: (t.taille ?? 1) * (o.reduc ?? 0.9),
	echarpe: undefined,
	...(o.habit ? {habit: {type: "mesure", modele: "lutin", c1: "#2f8a3e", poignet: "#c8262a"}, jupe: undefined, jupeModele: undefined, jupeLong: undefined} : {}),
	extraTete: h(F, null, o.garde ?? null, o.bonnet === false ? null : (o.bonnet ?? h(BonnetLutin)), h(OreillesLutin, {peau: t.peau})),
	extraBuste: h(F, null, o.habit ? null : t.extraBuste ?? null, o.col === false ? null : h(ColLutin, o.colSousBarbe ? {sousBarbe: true} : {})),
	...(o.chaussons ? {extraPiedD: h(ChaussonLutin), extraPiedG: h(ChaussonLutin)} : {}),
});
/** Manteau du Père Noël porté trop grand (voir l'en-tête) ; `long` = longueur de la jupe (1,04 = traîne par terre). */
export const manteauPereNoel = (t: Tenue4, o: {long?: number} = {}): Tenue4 => ({
	...t, echarpe: undefined,
	habit: {type: "mesure", modele: "manteauPN", c1: "#b81c22", poignet: "#f4f1ea", botte: "#141214"},
	jupe: "#b81c22", jupeModele: "manteauPN", jupeLong: o.long ?? 1.04, jupeFlotte: undefined,
	extraBuste: h(ColFourrure),
});

// ---------------------------------------------------------------- mamie
/** Mamie (1,45 m), récurrente : petite et ronde, chignon blanc, lunettes rondes dorées, joues roses, gilet prune sur chemisier à col
 *  claudine, jupe de tweed gris-bleu ; œil 28 (doux, cils). */
/** Lunettes de mamie posées SUR ses yeux (18/12/2026 : les valeurs par défaut de `Lunettes` les mettaient sur le front). */
const LUNETTES_MAMIE = {y: -0.08, ecart: 0.215, r: 0.18};
export const MAMIE: Tenue4 = {...tete("mamie", -0.0713), peau: "#f4cdb6", iris: "#8a6ad8", cheveux: "#e2e6f6", cheveux2: "#f6f8ff", coiffure: "chignon", joues: true,
	taille: tailleM(TAILLES_M.mamie), habit: {type: "mesure", modele: "mamieGilet", c1: "#6e2f58"}, jupe: "#5e6478", jupeModele: "mamieJupe", jupeLong: 0.8,
	extraTete: h(Lunettes, LUNETTES_MAMIE)};
/** Mamie en lutin (la photo encadrée du buffet ; et au bureau en partie 2 avant le manteau). */
export const MAMIE_LUTIN: Tenue4 = lutin(MAMIE, {garde: h(Lunettes, LUNETTES_MAMIE), coiffure: "carre"});
/** Mamie en Père Noël : manteau trop grand, bonnet, barbe collée ; `decolle` 0…1 = le coin droit se décolle, `travers` en degrés. */
export const mereNoel = (decolle = 0, travers = 0): Tenue4 => ({...manteauPereNoel(MAMIE_LUTIN, {long: 1.06}), coiffure: "carre",
	extraTete: h(F, null, h(Lunettes, LUNETTES_MAMIE), h(BarbeCollee, {decolle, travers, plaquee: true}), h(BonnetPereNoel, {r: 0.84}), h(OreillesLutin, {peau: MAMIE.peau}))});
export const MERE_NOEL = mereNoel(0.35);

// ---------------------------------------------------------------- maman de Léo
/** La maman de Léo (1,51 m) : pressée, à cheval sur les règles ; carré brun, manteau camel ceinturé, écharpe moutarde, bottes ; œil 21. */
export const MAMAN: Tenue4 = {...tete("mamanleo", -0.0603), peau: "#f2c9a8", iris: "#7a5ae0", cheveux: "#5a3422", cheveux2: "#7a4a2e", coiffure: "carre",
	taille: tailleM(TAILLES_M.maman), habit: {type: "mesure", modele: "mamanManteau", c1: "#b8875a", botte: "#2a1c16"}, echarpe: "#d8a83a"};
/** Maman à la maison (réveillon) : pull vert sapin à motifs, jean. */
export const MAMAN_MAISON: Tenue4 = {...MAMAN, habit: {type: "mesure", modele: "mamanMaison", c1: "#2c5a46"}, echarpe: undefined};
/** Maman lutin (chute de la partie 2). */
export const MAMAN_LUTIN: Tenue4 = lutin(MAMAN_MAISON);

// ---------------------------------------------------------------- le boulanger
const BOUL_CHEVEUX = "#3a2418";
/** Moustache de boulanger (18/12/2026 : les deux cônes de `Moustache` faisaient un bec de travers) : épaisse et fournie, plaquée sous
 *  le nez, symétrique, pointes à peine relevées ; plus courte et plus épaisse que le guidon fin du maire. */
const moustacheBoul = () => h(MoustacheGuidon, {c: BOUL_CHEVEUX, y: -0.262, large: 0.5, releve: 0.06, epais: 1.7});
/** Le boulanger, riche et malin : énorme banane gominée, fine moustache, veste blanche croisée, tablier bleu enfariné, pantalon
 *  pied-de-poule ; œil 07 (orange). */
export const BOULANGER: Tenue4 = {...tete("boulanger", -0.0828), peau: "#e6b38c", iris: "#e8782a", cheveux: BOUL_CHEVEUX, coiffure: "court",
	taille: tailleM(1.48), habit: {type: "mesure", modele: "boulanger", c1: "#f6f3ec", poignet: "#f6f3ec"},
	extraTete: h(F, null, h(Banane, {c: BOUL_CHEVEUX}), moustacheBoul())};
/** Le boulanger après le pouf : sa banane coiffée d'un mini-bonnet de lutin (pas de grand bonnet), oreilles pointues, col. */
export const BOULANGER_LUTIN: Tenue4 = lutin(BOULANGER, {bonnet: false, garde: h(F, null, h(Banane, {c: BOUL_CHEVEUX, bonnet: true}), moustacheBoul())});

// ---------------------------------------------------------------- Léo, papi, le maire (variantes)
/** Léo lutin (garde son duffle-coat et son cartable). */
export const LEO_LUTIN: Tenue4 = lutin(LEO_HIVER);
/** Léo en chaussettes (14a : « sans chaussures »), même manteau, bonnet moutarde. */
export const LEO_CHAUSSETTES: Tenue4 = {...LEO_HIVER, habit: {type: "mesure", modele: "leoChaussettes", c1: "#2f5470"}};
/** Papi lutin (garde sa barbe et son loden). */
export const PAPI_LUTIN: Tenue4 = lutin(PAPI_HIVER, {garde: h(Barbe, {c: "#f4f1ea"}), coiffure: "chauve", colSousBarbe: true});
/** Papi lutin dans le vrai manteau du Père Noël, trop grand (plan 23a). */
export const PAPI_LUTIN_PN: Tenue4 = {...manteauPereNoel(PAPI_LUTIN), extraTete: PAPI_LUTIN.extraTete};
/** Le maire au lit : pyjama rayé à « M », bonnet de nuit, moustache en guidon. */
export const MAIRE_NUIT: Tenue4 = {...MAIRE, coiffure: "courtNet", habit: {type: "mesure", modele: "pyjamaMaire", c1: "#2a3a6a"}, extraBuste: undefined,
	extraTete: h(F, null, h(BonnetNuit), h(MoustacheGuidon, {c: "#3e2c22"}))};
/** Le maire et ses chaussures vernies à talonnette (`pieds` : les deux, ou seulement "gauche"/"droit" quand Biscotte en a volé une). */
export const maireTalons = (pieds: "deux" | "gauche" | "droit" = "deux", base: Tenue4 = MAIRE_HIVER): Tenue4 => ({...base,
	...(pieds !== "gauche" ? {extraPiedD: h(ChaussureTalon)} : {}), ...(pieds !== "droit" ? {extraPiedG: h(ChaussureTalon)} : {})});
export const MAIRE_TALONS = maireTalons();
/** Le maire lutin (partie 2) : melon retiré, moustache gardée. */
export const MAIRE_LUTIN: Tenue4 = lutin(MAIRE_HIVER, {garde: h(MoustacheGuidon, {c: "#3e2c22"}), coiffure: "court"});
/** Le maire dans le manteau du Père Noël, barbe de travers (partie 2). */
export const MAIRE_PN: Tenue4 = {...manteauPereNoel(MAIRE_HIVER, {long: 1.02}), coiffure: "court",
	extraTete: h(F, null, h(BarbeCollee, {travers: -14, decolle: 0.15, plaquee: true}), h(BonnetPereNoel, {cote: -1}))};

// ---------------------------------------------------------------- figurants
/** Vieux lutin de l'atelier (plan 21a) : longue barbe blanche, tunique de lutin, chaussons à pointe. */
export const VIEUX_LUTIN: Tenue4 = lutin({...figurant(4242, {maison: "village", genre: "garcon"}), peau: "#e8b896", cheveux: "#e8e4dc", coiffure: "chauve", taille: 0.95},
	{habit: true, chaussons: true, garde: h(Barbe, {c: "#f4f1ea", longueur: 1.25}), colSousBarbe: true});
/** Lutin de l'atelier (habitant de la ville) : 1 sur 2 en tunique de lutin, sinon dans son manteau d'hiver ; même graine = même personne. */
export const figurantLutin = (graine: number, o: {genre?: "garcon" | "fille"} = {}): Tenue4 => {
	const r = alea(7717 + graine * 13), habit = r() < 0.5;
	return lutin(figurantHiver(graine, {genre: o.genre, bonnet: false}), {habit, chaussons: habit && r() < 0.6});
};
/** Le passant du plan 0a (avant / après le pouf). */
export const PASSANT: Tenue4 = figurantHiver(21, {genre: "garcon"});
export const PASSANT_LUTIN: Tenue4 = lutin(PASSANT);

/** Fiche : dans l'ordre de la planche (nom, détail, tenue). */
export const TROUPE_LUTINS: [string, string, Tenue4][] = [
	["Mamie", "œil 28 · 1,45 m", MAMIE], ["Mamie lutin", "photo du buffet", MAMIE_LUTIN], ["Mère Noël", "barbe décollée 0,35", MERE_NOEL],
	["Maman", "œil 21 · manteau", MAMAN], ["Maman", "maison", MAMAN_MAISON], ["Boulanger", "œil 07 · banane", BOULANGER], ["Boulanger", "lutin · mini-bonnet", BOULANGER_LUTIN],
	["Léo", "lutin", LEO_LUTIN], ["Léo", "en chaussettes", LEO_CHAUSSETTES], ["Papi", "lutin", PAPI_LUTIN], ["Papi", "lutin · manteau PN", PAPI_LUTIN_PN],
	["Le maire", "au lit", MAIRE_NUIT], ["Le maire", "talonnettes", MAIRE_TALONS], ["Le maire", "manteau PN (p2)", MAIRE_PN],
	["Vieux lutin", "atelier", VIEUX_LUTIN], ["Lutin", "figurantLutin(1)", figurantLutin(1)], ["Lutine", "figurantLutin(6)", figurantLutin(6, {genre: "fille"})], ["Maman", "lutin (p2)", MAMAN_LUTIN],
];
