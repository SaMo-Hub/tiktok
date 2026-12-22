// Distribution de « La main vide » (a54, Anime Cube, épisode unique, 22/12/2026 ; script : episodes/a54-main-vide/script.md). Ville
// d'anime fantasy de pierre claire, tournoi des 15 ans dans le Cercle. Même compte TikTok que La flamme blanche, La deuxième vie, Le
// cadeau vide, Doomsday, La lame rouge, Le Système et Le Roi Démon : rien ne rappelle Milo, Kael, Sam, Riku, Yuna, Noa, Haru (Eli :
// châtain clair en épis, tunique ORANGE ; Nao : noir bleuté mi-longs à mèche, veste crème à liseré bleu, bras droit bandé).
// Style Anime Cube façon Moussa City (`styleAC` : contour noir, yeux détaillés agrandis, sourcils épais) sur TOUS, puis la forme a52
// (`formeRD` : tête carrée 0,8, corps 0,82). Têtes transparentes `tete-<nom>-1` (copies de tete-fig1-2) ; yeux dérivés par
// oeil_doux.py (+ iris_teinte.py), rangés À PART dans `yeuxMainVide.json` (outils/yeux2/exporter_main_vide.py, commandes dans son
// en-tête) et ajoutés ici à `YEUX5` à l'import : yeux5.json ne change pas. Eli 171, Nao 172, la gamine 173, le costaud 174, la vieille
// dame 175. Vainqueur, vaincu, ados et foule : têtes de figurants sans les yeux rouges ou roses (fig1, fig2, fig4 écartées comme en a52).
import React from "react";
import * as THREE from "three";
import {Tenue4} from "./Perso4";
import {YEUX5, R5} from "./Yeux5";
import {VISAGES_A_CHARGER} from "./Visage4";
import YEUX_MV from "./yeuxMainVide.json";
import "./TenuesMainVide";
import {BAS_MV, COULEURS_MV, C_MV} from "./TenuesMainVide";
import {figurant, TETES_FIGURANTS} from "./Troupe4";
import {styleAC} from "./StyleAC";
import {VISAGE_PERSO} from "./VisageAnime";
import {alea} from "./Tex4";
import {formeRD} from "./TroupeRoiDemon";
import {BandageNao, BarbeCostaud, BrasNuNao, LueurMain, VeinesNao} from "./AccessoiresMainVide";

const h = React.createElement;
const Frag = (...e: React.ReactNode[]) => h(React.Fragment, null, ...e);
const SC = (dy: number, interieur: number, exterieur = 0, courbe = 0) => ({dy, interieur, exterieur, courbe});

// ---- visages : yeux et têtes enregistrés à l'import (idempotent)
const Y = YEUX5 as Record<string, unknown>;
for (const [nom, y] of Object.entries(YEUX_MV as Record<string, unknown>)) {
	if (!Y[nom]) Y[nom] = y;
	const img = `tete-${nom}-1`; if (!VISAGES_A_CHARGER.includes(img)) VISAGES_A_CHARGER.push(img);
}
const tete = (nom: string, yeuxY: number) => ({visageImage: `tete-${nom}-1`, visageYeuxY: yeuxY, visageBoucheY: -0.05});
const CREME = "#fcdfd0";

// ================================================================ Eli
// vif et têtu : yeux bien ouverts, sourcils droits et un peu bas (regard décidé même au repos)
const EXPR_ELI = {
	neutre: {d: R5("neutre", {ouvre: 0.85, iris: 1.04}), g: R5("neutre", {ouvre: 0.85, iris: 1.04}), sourcil: SC(-6, 4, -8, 2)},
	surpris: {sourcil: SC(-16, -16, -6, 6)},
};
/** Eli, 15 ans, né sans pouvoir (héros, narrateur), taille 0,92 : châtain clair en épis (`animeEli`), tunique courte orange vif à col
 *  montant, capuche rabattue orange foncé, pièce recousue sur la poitrine, ceinture de cuir, avant-bras bandés de toile sable,
 *  pantalon sable, bottes ; œil 171 (07 ouvert, coin relevé, noisette). */
export const ELI: Tenue4 = formeRD(styleAC({...tete("eli", -0.0756), peau: CREME, iris: "#8a7430", cheveux: "#2e2626", cheveux2: "#3a302e", coiffure: "animeEli", taille: 0.92,
	habit: {type: "mesure", modele: "eliMV", c1: C_MV.orange}, capuche: C_MV.orangeF, capeDoublure: "#6e2a0a"} as Tenue4, {sat: 1.1, expr: EXPR_ELI}));

// ================================================================ Nao
// calme et un peu las : paupières mi-closes, sourcils plats ; `malice` = son sourire en coin ; `calme` = fatigué / las
const EXPR_NAO = {
	neutre: {d: R5("neutre", {ferme: 0.26}), g: R5("neutre", {ferme: 0.26}), sourcil: SC(-4, -2, -6, 2)},
	malice: {d: R5("neutre", {ferme: 0.3, bas: 0.08}), g: R5("neutre", {ferme: 0.22, bas: 0.06}), bouche: "sourireCoin" as const, sourcil: SC(-6, -4, -8, 4), sourcilG: SC(-12, -10, -10, 6)},
	calme: {d: R5("neutre", {ferme: 0.48, bas: 0.12, regard: [0, -0.15]}), g: R5("neutre", {ferme: 0.48, bas: 0.12, regard: [0, -0.15]}), bouche: "vague" as const, sourcil: SC(-6, -22, 8, 0)},
	surpris: {sourcil: SC(-16, -16, -6, 6)},
};
const PEAU_NAO = C_MV.peauNao;
const BASE_NAO: Tenue4 = styleAC({...tete("nao", -0.0812), peau: PEAU_NAO, iris: "#8a98b0", cheveux: "#1c2438", cheveux2: "#2c3a58", coiffure: "animeNao", taille: 1.05,
	habit: {type: "mesure", modele: "naoMV", c1: C_MV.creme}, jupe: C_MV.creme, jupeModele: "manteauNaoMV", jupeLong: 0.62} as Tenue4, {sat: 1.0, expr: EXPR_NAO});
export type OptsNao = {veines?: number; lueurs?: number; tombe?: number; sortie?: number; t?: number; teinte?: string; teinteK?: number};
/** Nao avec son bras droit bandé : `veines` 0…1 (0 = rien, 1 = jusqu'au sternum), `lueurs` 0…1 (47 lueurs sous les bandes),
 *  `sortie` 0…1 (elles s'éteignent), `tombe` 0…1 (le bandage se déroule et tombe : bras sain dessous), `t` (s, sinon temps de la
 *  composition). À rappeler à chaque image pour animer (aucune création coûteuse : géométries et matériaux en cache). */
export const naoBandage = (o: OptsNao = {}): Tenue4 => formeRD({...BASE_NAO,
	extraBrasD: (geo: THREE.BufferGeometry) => h(BandageNao, {geo, t: o.t, lueurs: o.lueurs ?? 1, sortie: o.sortie ?? 0, tombe: o.tombe ?? 0, veines: o.veines ?? 0, peau: PEAU_NAO, teinte: o.teinte, teinteK: o.teinteK}),
	extraBuste: (o.veines ?? 0) > 0.3 ? h(VeinesNao, {veines: o.veines ?? 0, t: o.t}) : undefined});
/** Nao, ~19 ans, le grand frère qui n'a jamais perdu (taille 1,05) : noir bleuté mi-longs à mèche (`animeNao`), longue veste crème
 *  croisée à liseré bleu franc qui laisse l'épaule droite nue, large ceinture bleue, pantalon ardoise ; bras droit bandé du poignet à
 *  l'épaule, 47 lueurs dessous ; œil 172 (03 un peu fermé, gris-bleu). Sans veines. */
export const NAO: Tenue4 = naoBandage();
/** Nao guéri (fin) : plus de bandage, bras droit nu et sain. */
export const NAO_GUERI: Tenue4 = formeRD({...BASE_NAO, extraBrasD: (geo: THREE.BufferGeometry) => h(BrasNuNao, {geo, peau: PEAU_NAO})});

// ================================================================ la gamine moqueuse
const EXPR_GAMINE = {
	neutre: {d: R5("neutre", {ferme: 0.1, bas: 0.04}), g: R5("neutre", {ferme: 0.02}), bouche: "coin" as const, sourcil: SC(-6, 6, -8, 2), sourcilG: SC(-18, -12, -12, 6)},
};
/** La gamine moqueuse (~10 ans, taille 0,75 ; « Hé, la case vide ! ») : brun roux, frange droite hachée et petite queue haute
 *  (`animeGamine`), robe-tablier vert pomme à col blanc, chaussettes blanches, souliers rouges ; œil 173 (09 rond d'enfant, cils, coin
 *  relevé, brun-orangé). Neutre = effrontée (sourire en coin, un sourcil levé). `lueurMain` 0…1 = son pouvoir revient (fin). */
export const gamineMV = (lueurMain = 0, couleur = "#ff9a1a"): Tenue4 => formeRD(styleAC({...tete("gamine", -0.0457), peau: CREME, iris: "#c06a2a", cheveux: "#24201f", cheveux2: "#302a28", coiffure: "animeGamine", taille: 0.75,
	habit: {type: "mesure", modele: "gamineMV", c1: C_MV.vert}, jupe: C_MV.vert, jupeModele: "jupeGamineMV", jupeLong: 0.36,
	extraMainD: lueurMain > 0 ? h(LueurMain, {k: lueurMain, c: couleur, cote: -1}) : undefined} as Tenue4, {sat: 1.15, expr: EXPR_GAMINE}));
export const GAMINE: Tenue4 = gamineMV(0);

// ================================================================ la foule : le costaud, la vieille dame
const EXPR_COSTAUD = {
	neutre: {d: R5("neutre", {ferme: 0.2}), g: R5("neutre", {ferme: 0.2}), bouche: "sourire" as const, sourcil: SC(-6, 4, -6, 2)},
};
/** L'homme costaud de la foule (adulte, taille 1,2 ; « Ça va durer trois secondes ! ») : brun sombre court (`courtNet`), barbe courte
 *  rousse-brune (`BarbeCostaud`), tunique sans manches rouille, bras nus et brassards, large ceinture ; œil 174 (23 mi-clos, brun).
 *  Neutre = rieur ; `rire` pour la moquerie. */
export const COSTAUD: Tenue4 = formeRD(styleAC({...tete("costaud", -0.0588), peau: "#e2b08a", iris: "#6a4428", cheveux: "#3e2416", coiffure: "courtNet", taille: 1.2,
	habit: {type: "mesure", modele: "costaudMV", c1: C_MV.rouille}, extraTete: h(BarbeCostaud, {c: "#6a3a1e"})} as Tenue4, {sat: 1.0, expr: EXPR_COSTAUD}));
/** La vieille dame de la foule (pleure de joie à la fin : `emu`), taille 0,9 : chignon bas gris (`chignonBas`), robe prune longue,
 *  châle bleu (pèlerine) ; œil 175 (10 adouci, coin tombant, bleu-gris). */
export const VIEILLE: Tenue4 = formeRD(styleAC({...tete("vieille", -0.0916), peau: "#f0cdb4", iris: "#5a7a98", cheveux: "#d8d8de", cheveux2: "#a8a8b2", coiffure: "animeVieilleMV", taille: 0.9,
	habit: {type: "mesure", modele: "vieilleMV", c1: C_MV.prune}, jupe: C_MV.prune, jupeModele: "robeVieilleMV", jupeLong: 1.0,
	pelerine: C_MV.chale, galon: "#f0e8d8"} as Tenue4, {sat: 1.0, expr: {neutre: {d: R5("neutre", {ferme: 0.22}), g: R5("neutre", {ferme: 0.22}), bouche: "sourire" as const, sourcil: SC(-8, -14, 2, 2)}}}));

// plan 46 : sa bouche se perdait dans la barbe en gros plan
if (VISAGE_PERSO.costaudac) Object.assign(VISAGE_PERSO.costaudac, {bouche: 1.8});
if (VISAGE_PERSO.vieilleac) Object.assign(VISAGE_PERSO.vieilleac, {pattes: 0.8});

// ================================================================ figurants : ados du tournoi, foule
/** Têtes de figurants sans yeux rouges ou roses (fig1 = œil 02 rouge, fig2, fig4 et fig6 roses ou violets sous `styleAC`) : restent fig3, fig5, fig7. */
const TETES_OK = TETES_FIGURANTS.filter(([n]) => !/tete-fig[1246]-/.test(n));
const PEAUX_MV = ["#f8dccb", "#f1cfae", "#e6b892", "#d29a72", "#b07650", "#8a5a3c"];
// teintes peu saturées : `styleAC` + `eclAC` poussent tout brun chaud vers l'orange vif
const CHEVEUX_MV = ["#2a2026", "#4a3a32", "#5e4c40", "#9a8a72", "#3a3038", "#6a5a52", "#2a3550", "#d8d4cc"];
const COUPES_G = ["courtNet", "fonduTexture", "afroCourt", "bol", "raieCote", "miLongs"] as const;
const COUPES_F = ["longsLisses", "carreFrange", "tresses", "chignonTire", "raieMilieu", "couettes"] as const;
const figMV = (graine: number, o: {genre?: "garcon" | "fille"; taille?: number; adulte?: boolean} = {}): Tenue4 => {
	const r = alea(6101 + graine * 97), tire = <T,>(l: readonly T[]): T => l[Math.floor(r() * l.length) % l.length];
	const genre = o.genre ?? (graine % 2 ? "fille" : "garcon");
	const [img, dy] = TETES_OK[(graine * 3 + 1) % TETES_OK.length];
	const f = figurant(6000 + graine * 13, {maison: "village", genre});
	const c = graine % COULEURS_MV.length, bas = (graine * 7 + 1) % BAS_MV.length, fille = genre === "fille" && r() < 0.6;
	return formeRD(styleAC({...f, visageImage: img, visageYeuxY: dy, peau: tire(PEAUX_MV), cheveux: tire(CHEVEUX_MV), coiffure: genre === "fille" ? tire(COUPES_F) : tire(COUPES_G),
		taille: o.taille ?? 0.9, iris: undefined,
		habit: {type: "mesure", modele: fille ? `robeMV${c}` : `tuniqueMV${c}-${bas}`, c1: COULEURS_MV[c]},
		jupe: fille ? COULEURS_MV[c] : undefined, jupeModele: fille ? `jupeMV${c}` : undefined, jupeLong: fille ? (o.adulte ? 0.95 : 0.5) : undefined, jupeTablier: undefined,
		capuche: undefined, pelerine: undefined, cape: undefined, capeCourte: undefined, chapeau: undefined, casque: undefined, extraTete: undefined, extraBuste: undefined} as Tenue4));
};
/** Ado du tournoi (15 ans, taille 0,88 à 0,96) : tunique ou robe de couleur franche (10 couleurs), coupe et peau variées.
 *  Reproductible (même graine = même ado). Les petits pouvoirs en main (flamme, glace, étincelles) viennent de FX5. */
export const adoMV = (graine: number): Tenue4 => figMV(graine, {taille: 0.88 + alea(5501 + graine)() * 0.08});
/** Spectateur des gradins : adultes (1,0 à 1,15) et un sur quatre enfant (0,7 à 0,8), habits de couleur. */
export const fouleMV = (graine: number): Tenue4 => {
	const r = alea(5701 + graine * 7), enfant = graine % 4 === 3;
	return figMV(200 + graine, {taille: enfant ? 0.7 + r() * 0.1 : 1.0 + r() * 0.15, adulte: !enfant});
};
/** Le vainqueur de l'ouverture (aspire la lumière bleue) : tunique bleu roi, sûr de lui ; le vaincu (à genoux, main éteinte) : tunique
 *  jaune moutarde. Deux ados de 15 ans, têtes de figurants différentes. */
// (22/12/2026, retour : iris des figurants trop pâles) yeux propres : vainqueur 176 (brun), vaincu 177 (bleu franc ; `vide` pour le
// très gros plan des yeux qui se vident)
export const VAINQUEUR: Tenue4 = formeRD(styleAC({...figurant(6311, {maison: "village", genre: "garcon"}), ...tete("vainqueur", -0.0835), peau: "#e6b892", cheveux: "#2a2026", coiffure: "fonduTexture", taille: 0.94, iris: "#6c3d16",
	habit: {type: "mesure", modele: "tuniqueMV0-3", c1: COULEURS_MV[0]}, jupe: undefined, jupeModele: undefined, jupeTablier: undefined, pelerine: undefined, capuche: undefined, cape: undefined, capeCourte: undefined, extraTete: undefined} as Tenue4, {sat: 0.55}));
export const VAINCU: Tenue4 = formeRD(styleAC({...figurant(6313, {maison: "village", genre: "garcon"}), ...tete("vaincu", -0.0553), peau: "#f1cfae", cheveux: "#9a8a72", coiffure: "raieMilieu", taille: 0.9, iris: "#2a70e0",
	habit: {type: "mesure", modele: "tuniqueMV3-1", c1: COULEURS_MV[3]}, jupe: undefined, jupeModele: undefined, jupeTablier: undefined, pelerine: undefined, capuche: undefined, cape: undefined, capeCourte: undefined, extraTete: undefined} as Tenue4));

/** Fiche : personnages principaux [nom, légende, tenue]. */
export const TROUPE_MAIN_VIDE: [string, string, Tenue4][] = [
	["Eli", "héros · œil 171", ELI], ["Nao", "grand frère · œil 172", NAO], ["La gamine", "œil 173", GAMINE],
	["Le costaud", "foule · œil 174", COSTAUD], ["La vieille dame", "foule · œil 175", VIEILLE], ["Le vainqueur", "ouverture", VAINQUEUR], ["Le vaincu", "ouverture", VAINCU],
];
void Frag;
