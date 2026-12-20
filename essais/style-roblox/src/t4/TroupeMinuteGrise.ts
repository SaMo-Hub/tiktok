// Distribution de « La minute grise » (v07, ville-absurde, 19/12/2026). Une ville coupée en deux par une ligne : côté jour
// (Léo, papi, maman), côté nuit (Lune, la vieille dame de la tour). Les personnages récurrents gardent leurs constantes
// (`TroupeVille.ts`, `TroupeLutins.ts`, intactes) ; ici, la nouvelle (Lune) et les variantes de l'épisode :
//  - `LUNE` / `lune(o)` : 12 ans, côté nuit ; tête `tete-lune-1` (copie de fig1), œil 37 (= 11 lavande argent en œil de fillette
//    curieuse, `oeil_doux.py 11 37 40 12 0.42 6 1.3`), carré court noir bleuté (`animeLune`), pyjama bleu nuit à étoiles et lunes
//    jaunes (`pyjamaLune`), chaussons de feutre lavande à pompon, lampe frontale posée sur les cheveux (`LampeFrontale2`) ;
//  - `mamieFenetre(lanterne, lumiere)` : la vieille dame de la tour = MAMIE (même tête, œil 28, mêmes lunettes) en cheveux gris
//    argent tirés en chignon bas (`animeMamie`) avec la MÈCHE BLANCHE, longue robe bleu nuit (`mamieNuit`), châle (mantelet 3D
//    `pelerine`), lanterne à la main droite ;
//  - `MAMAN_MECHE` : MAMAN_MAISON + la même mèche blanche, au même endroit (gauche de l'image vue de face, sa droite à elle) ;
//  - `papiCle(o)` / `PAPI_CLE` : PAPI + la clé au soleil sur un cordon (poitrine, sous la barbe) + pantoufles écossaises toujours
//    mouillées ; `PAPI_CLE_MAIN` = la clé dans la paume droite (gros plan 26b) ;
//  - `maireFiches(droite)` / `MAIRE_FICHES` : le maire, une fiche de paie dans chaque main (jour / nuit) ;
//  - `enfantMasque(front)` : l'enfant qui dort au masque de nuit (pyjama rayé) ; `MONSIEUR_CHAPEAU` / `MONSIEUR_SANS_CHAPEAU` :
//    le monsieur qui s'effondre sur la ligne (le chapeau seul : `ChapeauFeutre`) ; `figurantNuit(g)` : habitants du côté nuit.
import React from "react";
import {Angles4, Tenue4} from "./Perso4";
import {MAIRE, PAPI, figurantVille} from "./TroupeVille";
import {Barbe, Cheche} from "./AccessoiresVille";
import {MAMAN, MAMAN_MAISON, MAMIE} from "./TroupeLutins";
import {LanterneMain, MoustacheGuidon} from "./AccessoiresVille";
import {BranchesLunettes, CHAPEAU_SUR_TETE, ChapeauFeutre, ClefDansMain, CordonClef, LampeFrontale2, MasqueNuit, MecheBlanche} from "./AccessoiresMinuteGrise";
import {Chausson, FichePaie} from "../../../../bibliotheque/three/objets/ObjetsMaison";
import {alea} from "./Tex4";
import "./TenuesMinuteGrise";

const h = React.createElement;
const F = React.Fragment;
const tete = (nom: string, yeuxY: number) => ({visageImage: `tete-${nom}-1`, visageYeuxY: yeuxY, visageBoucheY: -0.05});

// ---------------------------------------------------------------- Lune
const LUNE_CH = "#1c2442", LUNE_CH2 = "#9eacd0";
export type OptsLune = {/** lampe allumée 0…1 */ lampe?: number; /** vrai projecteur (0 = aucun) */ lumiere?: number; /** faisceau visible 0…1 (0,2-0,4) */ faisceau?: number;
	/** faisceau baissé (°) */ incline?: number; /** faisceau tourné (°, + = vers sa gauche) */ lacet?: number; t?: number; /** clignotement 0…1 (elle tapote sa lampe) */ clignote?: number; long?: number};
const chaussonLune = h(Chausson, {c: "#9a8ccc", motif: "uni", col: "#f4f0fa", pompon: "#f6cf3a"});
/** Lune, 12 ans, côté nuit (voir l'en-tête) ; `o` = état de la lampe frontale. */
export const lune = (o: OptsLune = {}): Tenue4 => ({...tete("lune", -0.04), peau: "#f6dccd", iris: "#b8a8e8", cheveux: LUNE_CH, cheveux2: LUNE_CH2, coiffure: "animeLune", taille: 0.97,
	habit: {type: "mesure", modele: "pyjamaLune", c1: "#1e2756"},
	extraTete: h(LampeFrontale2, {coif: "animeLune", cheveux: LUNE_CH, cheveux2: LUNE_CH2, on: o.lampe ?? 0, lumiere: o.lumiere ?? 0, faisceau: o.faisceau ?? 0,
		incline: o.incline ?? 6, lacet: o.lacet ?? 0, t: o.t ?? 0, clignote: o.clignote ?? 0, long: o.long ?? 9}),
	extraPiedD: chaussonLune, extraPiedG: chaussonLune});
/** Lune, lampe éteinte. */
export const LUNE: Tenue4 = lune();
/** Lune, lampe allumée, faisceau visible (sans vrai projecteur : à ajouter par plan, `lumiere` ≈ 20-40). */
export const LUNE_LAMPE: Tenue4 = lune({lampe: 1, faisceau: 0.3});

// ---------------------------------------------------------------- la vieille dame de la tour (mamie)
const MAMIE_CH = "#636b80", MAMIE_CH2 = "#8992a8";
/** Cheveux de mamie et de maman pour `MecheBlanche` (la mèche se pose sur la vraie coiffure). */
export const mecheMamie = h(MecheBlanche, {coif: "animeMamie", cheveux: MAMIE_CH, cheveux2: MAMIE_CH2});
/** La vieille dame de la tour (voir l'en-tête) ; `lanterne` 0…1 = lanterne allumée à la main droite (null = sans lanterne),
 *  `lumiere` = vraie lumière de la lanterne (≤ 6 quand elle est sous le visage). */
export const mamieFenetre = (lanterne: number | null = 1, lumiere = 0): Tenue4 => ({...MAMIE, cheveux: MAMIE_CH, cheveux2: MAMIE_CH2, coiffure: "animeMamie",
	habit: {type: "mesure", modele: "mamieNuit", c1: "#1c2646"}, jupe: "#1c2646", jupeModele: "mamieNuit", jupeLong: 1.0,
	pelerine: "#8a849e", galon: "#d8d2e6",
	extraTete: h(F, null, MAMIE.extraTete, h(BranchesLunettes), mecheMamie),
	...(lanterne !== null ? {objetD: h(LanterneMain, {on: lanterne, lumiere})} : {})});
export const MAMIE_FENETRE: Tenue4 = mamieFenetre(1);
/** Bras droit de la vieille dame qui tient sa lanterne un peu devant elle (la main sort de la jupe longue). */
export const POSE_LANTERNE: Angles4 = {brasD: [14, 8, 46, 0]};

// ---------------------------------------------------------------- maman à la mèche
/** Maman (à la maison) avec la même mèche blanche que la vieille dame (l'indice). */
export const MAMAN_MECHE: Tenue4 = {...MAMAN_MAISON, extraTete: h(MecheBlanche, {coif: MAMAN.coiffure, cheveux: MAMAN.cheveux, cheveux2: MAMAN.cheveux2})};

// ---------------------------------------------------------------- papi à la clé
const pantoufle = (mouille: number, t: number) => h(Chausson, {c: "#7a4a32", motif: "ecossais", col: "#efe6d6", mouille, t});
export type OptsPapi = {/** éclat du soleil sur la clé 0…1 */ eclat?: number; /** pantoufles mouillées 0…1 */ mouille?: number; t?: number; /** balancement de la clé (°) */ balance?: number; /** clé sur la poitrine */ clef?: boolean};
/** Papi à la clé (voir l'en-tête). */
export const papiCle = (o: OptsPapi = {}): Tenue4 => ({...PAPI, jupeLong: 0.9,
	// barbe un peu plus courte (comme `PAPI_LIT`) : la clé se voit sous la pointe
	extraTete: h(F, null, h(Cheche, {c: "#f0e8d8", bande: "#2a3a6a"}), h(Barbe, {c: "#f4f1ea", longueur: 0.72})),
	...(o.clef === false ? {} : {extraBuste: h(CordonClef, {eclat: o.eclat ?? 0, t: o.t ?? 0, balance: o.balance ?? 0})}),
	extraPiedD: pantoufle(o.mouille ?? 0.7, o.t ?? 0), extraPiedG: pantoufle(o.mouille ?? 0.7, (o.t ?? 0) + 1.3)});
export const PAPI_CLE: Tenue4 = papiCle();
/** Papi endormi, la clé dans la paume droite (plus sur la poitrine). */
export const PAPI_CLE_MAIN: Tenue4 = {...papiCle({clef: false}), extraMainD: h(ClefDansMain)};
/** Bras droit tendu devant, main ouverte paume en l'air (la clé posée dessus se voit d'en haut). */
export const POSE_PAUME: Angles4 = {brasD: [78, 6, 8, 0]};

// ---------------------------------------------------------------- le maire aux deux salaires
/** Le maire, une fiche de paie TENUE dans chaque main, face à nous, devant lui ; à jouer avec `POSE_MAIRE_FICHES` (avant-bras
 *  tendus devant, mains à la taille : la feuille pend de la main, face vers l'avant) ; `droite` = fiche de la main droite. */
export const maireFiches = (droite: "jour" | "nuit" = "jour"): Tenue4 => {
	// repère de la main, avant-bras à l'horizontale : -y = vers l'avant, +z = vers le haut ; la feuille pivote de 90° autour de x
	const fiche = (cote: "jour" | "nuit") => h("group", {position: [0, -0.42, 0.42], rotation: [Math.PI / 2, 0, 0]}, h(FichePaie, {cote, s: 0.9}));
	return {...MAIRE, objetD: fiche(droite), objetG: fiche(droite === "jour" ? "nuit" : "jour")} as Tenue4;
};
/** Avant-bras du maire tendus devant lui (coude à 90°), pour tenir ses deux fiches face à nous. */
export const POSE_MAIRE_FICHES: Angles4 = {brasD: [22, -20, 78, 0], brasG: [22, -20, 78, 0]};
export const MAIRE_FICHES: Tenue4 = maireFiches();

// ---------------------------------------------------------------- figurants
/** L'enfant qui dort au masque de nuit (côté jour, plan 3b) : pyjama rayé ; `front` = masque remonté sur le front. */
export const enfantMasque = (front = false): Tenue4 => {
	const b = figurantVille(31, "sable", {genre: "garcon"});
	const coif = b.coiffure === "chauve" ? "raieCote" : b.coiffure;
	return {...b, coiffure: coif, taille: 0.78, habit: {type: "mesure", modele: "pyjamaRaye", c1: "#cfe6de"},
		extraTete: h(MasqueNuit, {coif, cheveux: b.cheveux, cheveux2: b.cheveux2, front})} as Tenue4;
};
export const ENFANT_MASQUE: Tenue4 = enfantMasque();
const MONSIEUR_BASE = figurantVille(12, "sable", {genre: "garcon"});
/** Le monsieur au chapeau (s'effondre sur la ligne, plan 2c). Le chapeau qui roule seul : `ChapeauFeutre`. */
// chauve (le gag quand le chapeau roule) à moustache ; peau moyenne (la bouche se lit)
const moustacheMonsieur = h(MoustacheGuidon, {c: "#3a2a22", y: -0.255, large: 0.42, releve: 0.06, epais: 1.0});
export const MONSIEUR_SANS_CHAPEAU: Tenue4 = {...MONSIEUR_BASE, peau: "#e0b08a", coiffure: "chauve", cheveux: "#3a2a22", extraTete: moustacheMonsieur, taille: 1.04,
	habit: {type: "tunique", c1: "#7a5a3a", chemise: "#efe2c4", pantalon: "#4a3a2a", graine: 2}} as Tenue4;
export const MONSIEUR_CHAPEAU: Tenue4 = {...MONSIEUR_SANS_CHAPEAU, extraTete: h(F, null, moustacheMonsieur, h("group", {position: CHAPEAU_SUR_TETE.p, rotation: CHAPEAU_SUR_TETE.r}, h(ChapeauFeutre)))};
const NUIT_C = ["#3a3f7a", "#5a3a6a", "#2f4a6a", "#4a4a78", "#6a4a5a", "#34506e"];
const NUIT_TAB = ["#c8c4e0", "#b8c8dc", "#dcd0e4"];
/** Habitant du côté nuit : même tirage que `figurantVille(g, "sable")`, vêtements aux teintes de nuit (indigo, prune, bleu ardoise). */
export const figurantNuit = (graine: number, o: {genre?: "garcon" | "fille"} = {}): Tenue4 => {
	const b = figurantVille(graine, "sable", o), r = alea(733 + graine * 17), tire = <T,>(l: T[]): T => l[Math.floor(r() * l.length) % l.length];
	const habit = b.habit.type === "robe" ? {...b.habit, c1: tire(NUIT_C), tablier: tire(NUIT_TAB)} : {...b.habit, c1: tire(NUIT_C), pantalon: "#22263a"};
	// cheveux jamais bleu nuit (ceux de Lune) : une teinte bleutée devient brun foncé
	const c = b.cheveux.replace("#", ""), [R, , B] = [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16));
	return {...b, habit, ...(B > R + 8 ? {cheveux: "#3a2a20"} : {})} as Tenue4;
};

/** Fiche : nouveaux personnages et variantes, dans l'ordre des gros plans (nom, tenue). */
export const GROS_PLANS_MINUTE: [string, Tenue4][] = [
	["LUNE (éteinte)", LUNE], ["LUNE_LAMPE", LUNE_LAMPE], ["MAMIE_FENETRE", MAMIE_FENETRE], ["MAMAN_MECHE", MAMAN_MECHE], ["PAPI_CLE", PAPI_CLE],
	["MAIRE_FICHES", MAIRE_FICHES], ["ENFANT_MASQUE", ENFANT_MASQUE], ["enfantMasque(front)", enfantMasque(true)], ["MONSIEUR_CHAPEAU", MONSIEUR_CHAPEAU],
	["figurantNuit(3)", figurantNuit(3, {genre: "fille"})], ["figurantNuit(8)", figurantNuit(8, {genre: "garcon"})],
];
