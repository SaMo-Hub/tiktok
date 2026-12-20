// Distribution de « Le pont d'une seule fois » partie 2 (v11, 20/12/2026) : les NOUVEAUX personnages et variantes ; ceux de la p1
// (LOU, LEO_ETE, LEO_PULL, MAMAN_ETE, MAMAN_NUIT, MAIRE_SKI, BOULANGER_ETE, figurants) se reprennent tels quels de `TroupePont.ts`.
//  - PAPA (le père de Léo, côté été) : ALIAS d'une tête de figurant adulte (`VisagesPont.aliasVisage`), iris ambre comme Léo, cheveux
//    bruns, OREILLES DÉCOLLÉES (`OreillesDecollees`) = l'indice de la l. 4 ; `PAPA_12` = lui à 12 ans (souvenir) ;
//  - MAMAN_12 / MAMAN_18 : la tête de maman (`MAMAN`) à 12 et 18 ans ; MAMIE_HIVER / MAMIE_45 : `MAMIE` de TroupeLutins en manteau prune.
import React from "react";
import {Tenue4} from "./Perso4";
import {MAMAN, MAMIE} from "./TroupeLutins";
import {TETES_FIGURANTS} from "./Troupe4";
import {tailleM} from "./AccessoiresLutins";
import {BonnetTorsade, Rougeurs} from "./AccessoiresPont";
import {Couettes, EcharpeEntiere, OreillesDecollees, PanierCerises} from "./AccessoiresPontP2";
import {tenuePapa12, tenuePapaEte} from "./TenuesPontP2";
import "./TenuesPontP2";
import {aliasVisage} from "./VisagesPont";

const h = React.createElement;
const F = React.Fragment;

// ---------------------------------------------------------------- papa
/** Tête de figurant retenue pour papa (index dans `TETES_FIGURANTS`, 0 = fig1) : voir la planche des candidates de la fiche. */
export const PAPA_FIG = 2;
const [, PAPA_DY] = TETES_FIGURANTS[PAPA_FIG];
aliasVisage(`fig${PAPA_FIG + 1}`, "papa", {teinte: 38, sat: 1, perso: {joues: 0.45}});
export const PEAU_PAPA = "#eebf94";
const PAPA_BASE = {visageImage: "tete-papa-1", visageYeuxY: PAPA_DY, visageBoucheY: -0.05, peau: PEAU_PAPA, iris: "#e8a030", cheveux: "#4a2c1a", cheveux2: "#6a4228"};
/** Papa, ~40 ans, 1,72 m : chemisette bleu ciel à cerises, bermuda beige, sandales ; cheveux bruns courts un peu ébouriffés, GRANDES oreilles décollées. */
export const PAPA: Tenue4 = {...PAPA_BASE, coiffure: "mechesHautes", taille: tailleM(1.72), habit: {type: "mesure", modele: tenuePapaEte(PEAU_PAPA), c1: "#a8d4f0"},
	extraTete: h(F, null, h(OreillesDecollees, {peau: PEAU_PAPA}), h(Rougeurs, {nez: 0.35, c: "232,120,90"}))};
/** Papa à 12 ans (souvenir sépia) : même tête, mêmes oreilles (proportionnellement aussi grandes), cheveux en bataille, marinière, short, pieds nus. */
export const PAPA_12: Tenue4 = {...PAPA_BASE, coiffure: "pics", taille: 0.97, habit: {type: "mesure", modele: tenuePapa12(PEAU_PAPA), c1: "#f4f2ea"},
	extraTete: h(OreillesDecollees, {peau: PEAU_PAPA, k: 1.05})};
/** Papa à 12 ans avec le panier de cerises à la main gauche (à passer en `objetG`). */
export const PANIER = h(PanierCerises, {n: 16, s: 1});

// ---------------------------------------------------------------- maman, plus jeune
const PEAU_MAMAN = "#f2c9a8";
/** Maman à 12 ans (souvenir sépia) : tête `MAMAN` sur un corps d'enfant (0,97), deux couettes courtes châtain sous un bonnet tricoté moutarde, manteau brique, moufles, bottes. */
export const MAMAN_12: Tenue4 = {...MAMAN, coiffure: "chauve", taille: 0.97, echarpe: undefined, peau: PEAU_MAMAN, cheveux: "#5a3422", cheveux2: "#7a4a2e",
	habit: {type: "mesure", modele: "manteauBrique", c1: "#a8442e", gant: "#d8a83a", botte: "#2a1c16"},
	extraTete: h(F, null, h(Rougeurs, {nez: 0.7, joues: 0.5}), h(BonnetTorsade, {c: "#d8a83a", pompon: "#a8442e", oreilles: false, r: 0.74, bas: 0.15}), h(Couettes, {c: "#5a3422", c2: "#6a4028"}))};
/** Maman à 18 ans (souvenir sépia) : cheveux longs détachés, long manteau vert sapin ceinturé, l'écharpe rayée ENTIÈRE (long pan dans le dos). Valise : `objetD`. */
export const MAMAN_18: Tenue4 = {...MAMAN, coiffure: "longsLisses", echarpe: undefined, peau: PEAU_MAMAN,
	habit: {type: "mesure", modele: "manteauSapin", c1: "#2c5a3c", botte: "#2a1c16", gant: "#3a2a1c"}, jupe: "#2c5a3c", jupeModele: "manteauSapin", jupeLong: 0.8,
	extraBuste: h(EcharpeEntiere, {long: 1.9}), extraTete: h(Rougeurs, {nez: 0.4, joues: 0.35})};

// ---------------------------------------------------------------- mamie
const manteauMamie = (cheveux: string, bonnet: string, pompon: string): Tenue4 => ({...MAMIE, coiffure: "raieMilieu", cheveux, cheveux2: cheveux,
	habit: {type: "mesure", modele: "manteauPrune", c1: "#6e2f58", botte: "#4a3a30", gant: "#3a2a38"}, jupe: "#6e2f58", jupeModele: "manteauPrune", jupeLong: 0.8,
	extraTete: h(F, null, MAMIE.extraTete, h(Rougeurs, {nez: 0.45, joues: 0.4}), h(BonnetTorsade, {c: bonnet, pompon, oreilles: false, r: 0.74}))});
/** Mamie aujourd'hui (la mère de maman), rive hiver : manteau long prune, bonnet de laine gris, bottes fourrées, lunettes SUR les yeux. Sa moitié d'écharpe : `objetG`/`objetD`. */
export const MAMIE_HIVER: Tenue4 = manteauMamie("#aab0c4", "#9a9aa2", "#9a9aa2");
/** Mamie vers 45 ans (souvenir sépia) : même tête et mêmes lunettes, cheveux gris foncé, même manteau prune, bonnet bleu nuit. */
export const MAMIE_45: Tenue4 = manteauMamie("#6a6470", "#3a4a6a", "#3a4a6a");

// ---------------------------------------------------------------- maman d'été sans écharpe (l. 16 : elle porte l'écharpe nouée avec mamie)
/** `MAMAN_ETE` (ou toute variante) sans l'écharpe au cou ni les lunettes ni la sueur : pour `EcharpeNouee`. */
export const sansEcharpe = (m: Tenue4): Tenue4 => ({...m, extraBuste: undefined});

export const TROUPE_PONT_P2: [string, string, Tenue4][] = [
	["Papa", "fig1 · iris ambre · oreilles", PAPA], ["Papa 12 ans", "marinière · pieds nus", PAPA_12], ["Maman 12 ans", "couettes · bonnet moutarde", MAMAN_12],
	["Maman 18 ans", "manteau sapin · écharpe entière", MAMAN_18], ["Mamie", "hiver · prune · bonnet gris", MAMIE_HIVER], ["Mamie 45 ans", "prune · cheveux gris foncé", MAMIE_45],
];
