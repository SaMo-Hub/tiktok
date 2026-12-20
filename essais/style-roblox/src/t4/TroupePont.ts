// Distribution de « Le pont d'une seule fois » (v08, ville-absurde, 19/12/2026). Variantes des personnages validés (Léo, maman,
// le maire, le boulanger : mêmes têtes, mêmes yeux, mêmes moustaches) et LOU, nouvelle venue côté hiver SANS nouvelle tête : elle
// prend la tête `tete-nina20-1` (visage jamais publié) avec ses propres cheveux roux en tresses, iris vert, bonnet à torsades et
// doudoune bleu ciel : rien de Nina (ni turquoise, ni cheveux qui flottent). Côté été : peau un peu dorée, coup de soleil.
import React from "react";
import {Tenue4} from "./Perso4";
import {figurant} from "./Troupe4";
import {alea} from "./Tex4";
import {LEO, MAIRE} from "./TroupeVille";
import {figurantHiver} from "./TroupeHiver";
import {BOULANGER, MAMAN} from "./TroupeLutins";
import {Banane} from "./AccessoiresLutins";
import {MoustacheGuidon} from "./AccessoiresVille";
import {BonnetTorsade, ChapeauPaille, ColRoule, EcharpeRayeeCou, LunettesSoleilTete, MasqueSki, Rougeurs, SacRando, Ski, Sueur, Tresses} from "./AccessoiresPont";
import {tenueBoulangerEte, tenueLeoEte, tenueMamanEte, tenuePlageChemise, tenuePlageMariniere, tenuePlageRobe} from "./TenuesPont";
import "./TenuesPont";
import "./VisagesPont";

const h = React.createElement;
const F = React.Fragment;

// ---------------------------------------------------------------- Lou (côté hiver)
export const LOU_CHEVEUX = {c: "#b8532a", c2: "#e07a3c"};
/** Lou, 12 ans, côté hiver (voix nina) : tête `tete-nina20-1`, iris vert, peau claire, nez et joues rouges en permanence (froid),
 *  deux tresses rousses qui sortent du bonnet blanc cassé à torsades (pompon rouge, oreilles couvertes), doudoune longue bleu ciel
 *  matelassée, moufles rouges, bottes fourrées. Un peu plus petite que Léo (−3 %). */
export const LOU: Tenue4 = {visageImage: "tete-lou-1", visageYeuxY: -0.0758, visageBoucheY: -0.05, peau: "#f6d6c4", iris: "#5fb07a",
	cheveux: LOU_CHEVEUX.c, cheveux2: LOU_CHEVEUX.c2, coiffure: "raieMilieu", taille: 0.97,
	habit: {type: "mesure", modele: "louDoudoune", c1: "#8cc4ec", gant: "#c8262a"}, jupe: "#8cc4ec", jupeModele: "louDoudoune", jupeLong: 0.55,
	extraTete: h(F, null, h(Rougeurs, {nez: 1}), h(BonnetTorsade, {c: "#efe6d2", pompon: "#c8262a"}), h(Tresses, {c: LOU_CHEVEUX.c, c2: LOU_CHEVEUX.c2}))};

// ---------------------------------------------------------------- Léo (côté été)
const PEAU_LEO_ETE = "#eebf94";
/** Léo en été : son visage et ses mèches, t-shirt jaune soleil, short en jean, tongs ; aucune écharpe ni foulard ; coup de soleil
 *  permanent (nez et pommettes rouges, peau qui pèle), peau un peu plus dorée. */
export const LEO_ETE: Tenue4 = {...LEO, visageImage: "tete-leoete-1", peau: PEAU_LEO_ETE, echarpe: undefined, extraBuste: undefined,
	habit: {type: "mesure", modele: tenueLeoEte(PEAU_LEO_ETE), c1: "#f2c636"},
	extraTete: h(Rougeurs, {nez: 1, pele: 0.8, c: "232,78,60"})};
/** Léo en gros pull (plans 18-19) : pull vert sapin à torsades et col roulé, pantalon, baskets, sac à dos de randonnée. La fleur rouge
 *  se pose dans le plan (`objetD`). `sac` = sac sur le dos. */
export const leoPull = (sac = true): Tenue4 => ({...LEO_ETE, coiffure: "mechesHautes", habit: {type: "mesure", modele: "leoPull", c1: "#2f5a3a"},
	extraBuste: h(F, null, h(ColRoule, {c: "#2f5a3a"}), sac ? h(SacRando, {porte: true}) : null),
	extraTete: h(F, null, h(Rougeurs, {nez: 1, pele: 0.8, c: "232,78,60"}), h(Sueur, {n: 3, taille: 0.8}))});
export const LEO_PULL = leoPull(true);

// ---------------------------------------------------------------- maman (côté été)
const PEAU_MAMAN_ETE = "#f0c4a0";
/** Maman en été : son visage (`MAMAN`), robe de lin jaune pâle à manches courtes, sandales, lunettes de soleil remontées sur la tête,
 *  ÉCHARPE longue à rayures rouge et blanc enroulée deux fois autour du cou, un pan devant au bout brûlé (la même que celle du pont),
 *  sueur légère. `remonte` 0…1 = elle remonte l'écharpe ; `sueur` = gouttes. */
export const mamanEte = (o: {remonte?: number; sueur?: boolean; lunettes?: boolean; t?: number} = {}): Tenue4 => ({...MAMAN, peau: PEAU_MAMAN_ETE, echarpe: undefined,
	habit: {type: "mesure", modele: tenueMamanEte(PEAU_MAMAN_ETE), c1: "#f2e2a2"}, jupe: "#f2e2a2", jupeModele: "mamanEte", jupeLong: 0.72,
	extraBuste: h(EcharpeRayeeCou, {brule: true, remonte: o.remonte ?? 0}),
	extraTete: h(F, null, (o.lunettes ?? true) ? h(LunettesSoleilTete) : null, (o.sueur ?? true) ? h(Sueur, {n: 3, taille: 0.75, t: o.t ?? 0}) : null)});
export const MAMAN_ETE = mamanEte();
/** Maman de nuit au pont (plans 19c-21a) : même robe, écharpe au cou, sans lunettes. */
export const MAMAN_NUIT: Tenue4 = mamanEte({lunettes: false, sueur: false});

// ---------------------------------------------------------------- le maire en combinaison de ski
/** Le maire en combinaison de ski années 90 (violet, bandes turquoise et rose fluo) : bonnet de ski et masque remonté sur le front à
 *  la place du melon, moustache guidon, skis aux pieds, joues rouges, grosses gouttes de sueur. Bâtons : `objetD/G = h(BatonSki)`. */
export const maireSki = (o: {skis?: boolean; t?: number} = {}): Tenue4 => ({...MAIRE, visageImage: "tete-maireski-1", echarpe: undefined, extraBuste: undefined,
	habit: {type: "mesure", modele: "maireSki", c1: "#6a3a9a", gant: "#1c1a24"},
	extraTete: h(F, null, h(Rougeurs, {nez: 0.5, c: "226,70,70"}), h(MasqueSki), h(MoustacheGuidon, {c: "#3e2c22"}), h(Sueur, {n: 6, taille: 1.6, t: o.t ?? 0, graine: 8})),
	...((o.skis ?? true) ? {extraPiedD: h(Ski), extraPiedG: h(Ski)} : {})});
export const MAIRE_SKI = maireSki();

// ---------------------------------------------------------------- le boulanger en été
const PEAU_BOUL_ETE = "#e6b08a";
/** Le boulanger en été : marcel blanc côtelé, tablier bleu enfariné (flocon brodé), bras nus, sa banane et sa moustache.
 *  La pince à sucre et son flocon : `objetD = h(PinceSucre, {t})`. */
export const BOULANGER_ETE: Tenue4 = {...BOULANGER, peau: PEAU_BOUL_ETE, habit: {type: "mesure", modele: tenueBoulangerEte(PEAU_BOUL_ETE), c1: "#f6f3ec"},
	extraTete: h(F, null, h(Banane, {c: "#3a2418"}), h(MoustacheGuidon, {c: "#3a2418", y: -0.262, large: 0.5, releve: 0.06, epais: 1.7}), h(Sueur, {n: 2, taille: 0.7}))};

// ---------------------------------------------------------------- figurants
/** Habitant de l'hiver (enfants en bonnet, passants) : `figurantHiver` de TroupeHiver + rougeurs du froid. */
export const figurantHiverPont = (graine: number, o: {genre?: "garcon" | "fille"; enfant?: boolean} = {}): Tenue4 => {
	const f = figurantHiver(graine, {genre: o.genre, bonnet: true});
	return {...f, taille: o.enfant ? 0.8 : f.taille, extraTete: h(F, null, h(Rougeurs, {nez: 0.8, joues: 0.6}), f.extraTete ?? null)};
};
/** Gens de la plage (file d'attente, plage) : chemises à fleurs, marinières, robes d'été, chapeaux de paille ; aucune nouvelle tête. */
export const figurantEte = (graine: number, o: {genre?: "garcon" | "fille"; enfant?: boolean} = {}): Tenue4 => {
	const base = figurant(graine + 1300, {maison: "village", genre: o.genre});
	const r = alea(5521 + graine * 29), fille = (o.genre ?? (base.habit.type === "robe" ? "fille" : "garcon")) === "fille";
	const k = Math.floor(r() * 6), chapeau = r() < 0.45;
	let tenue: Partial<Tenue4>;
	if (fille && r() < 0.7) {const rb = tenuePlageRobe(k, base.peau); tenue = {habit: {type: "mesure", modele: rb.modele, c1: rb.jupe}, jupe: rb.jupe, jupeModele: rb.jupeModele, jupeLong: 0.62};}
	else if (r() < 0.55) tenue = {habit: {type: "mesure", modele: tenuePlageChemise(k, base.peau), c1: "#e8582a"}};
	else tenue = {habit: {type: "mesure", modele: tenuePlageMariniere(k, base.peau), c1: "#1f3a6a"}};
	return {...base, ...tenue, taille: o.enfant ? 0.78 : base.taille, ...(chapeau ? {coiffure: "court", extraTete: h(ChapeauPaille, {ruban: ["#c8302a", "#2a5aa0", "#2a8a5a"][k % 3]})} : {})} as Tenue4;
};

/** Fiche : dans l'ordre de la planche (nom, détail, tenue). */
export const TROUPE_PONT: [string, string, Tenue4][] = [
	["Lou", "nina20 · iris vert · 0,97", LOU], ["Léo", "été · coup de soleil", LEO_ETE], ["Léo", "pull · sac (18-19)", LEO_PULL],
	["Maman", "été · écharpe rayée", MAMAN_ETE], ["Le maire", "combinaison de ski", MAIRE_SKI], ["Le boulanger", "été · marcel", BOULANGER_ETE],
	["Enfant hiver", "figurantHiverPont(4)", figurantHiverPont(4, {enfant: true})], ["Passant hiver", "figurantHiverPont(11)", figurantHiverPont(11)],
	["Plage", "figurantEte(1)", figurantEte(1)], ["Plage", "figurantEte(2, fille)", figurantEte(2, {genre: "fille"})], ["Plage", "figurantEte(5)", figurantEte(5)], ["Plage", "figurantEte(7, fille)", figurantEte(7, {genre: "fille"})],
];
