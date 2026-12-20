// Distribution de « La lame rouge » (Anime Cube, 20/12/2026 ; bible : episodes/serie-lame-rouge.md). École de sabre : à quinze ans,
// la lame prend la couleur de l'âme (bleu = remparts, or = le roi, rouge = « assassin »). Même compte TikTok que La flamme blanche,
// La deuxième vie, Le cadeau vide et Doomsday : rien ne rappelle Milo, Côme, Kael, Aurel, Varen, Sam, Gaspard ni le grand-père de
// Doomsday (petit, chauve, lunettes, barbiche, kimono : le nôtre est grand, bandé, barbu, en tablier de forge).
// Têtes transparentes `tete-<nom>-1` (copies de tete-fig1-2) ; yeux dérivés par oeil_doux.py (+ iris_teinte.py), rangés À PART dans
// `yeuxLameRouge.json` (outils/yeux2/exporter_lame_rouge.py) et ajoutés ici à `YEUX5` à l'import : yeux5.json, Visage4.ts et
// VisageAnime.ts ne changent pas. Yuna 101 (24 relevé, gris acier, cils), Yuna à 8 ans 102 (24 en œil d'enfant), Darius 103
// (05 mi-clos, ambre-or, sans cils), le directeur 104 (11 paupière basse, gris très pâle, sans cils). Le forgeron n'a pas d'œil
// visible (bandeau) : son visage est un alias de celui de Darius, sans sourcils peints (ses sourcils sont en 3D, `SourcilsForgeron`).
import React from "react";
import {Perso4Props, Tenue4} from "./Perso4";
import {YEUX5, R5} from "./Yeux5";
import {VISAGES_A_CHARGER} from "./Visage4";
import {EXPRESSIONS_ANIM, VISAGE_PERSO} from "./VisageAnime";
import YEUX_LR from "./yeuxLameRouge.json";
import "./TenuesLameRouge";
import {figurant} from "./Troupe4";
import {Gorgerin} from "./AccessoiresDeuxiemeVie";
import {Bandage, BandeauForgeron, BarbeForgeron, CheveuxForgeron, ColDirecteur, CouleurLame, FourreauSabre, GantsCeinture, Hallebarde, MarteauForge,
	RubanYuna, Sabre, SourcilsForgeron, TablierBas, TachesOrMain, GARNITURES} from "./AccessoiresLameRouge";

/** Tenue + objet tenu (les objets en main ne font pas partie de Tenue4). */
export type TenueLR = Tenue4 & Partial<Pick<Perso4Props, "objetD" | "objetG">>;
const h = React.createElement;
const Frag = (...e: React.ReactNode[]) => h(React.Fragment, null, ...e);

// ---- visages : yeux et têtes enregistrés à l'import (idempotent)
const Y = YEUX5 as Record<string, unknown>;
for (const [nom, y] of Object.entries(YEUX_LR as Record<string, unknown>)) {
	if (!Y[nom]) Y[nom] = y;
	const img = `tete-${nom}-1`; if (!VISAGES_A_CHARGER.includes(img)) VISAGES_A_CHARGER.push(img);
}
// le forgeron : yeux de Darius (cachés sous le bandeau), aucun sourcil peint dans aucune expression, bouche un peu plus grande
if (!Y.forgeron) Y.forgeron = JSON.parse(JSON.stringify(Y.darius));
if (!VISAGES_A_CHARGER.includes("tete-forgeron-1")) VISAGES_A_CHARGER.push("tete-forgeron-1");
// yeux toujours fermés (une ligne à hauteur des yeux, sous le bandeau : grands ouverts, ils dépassaient au-dessus du tissu)
const SANS_SOURCILS = Object.fromEntries(EXPRESSIONS_ANIM.map((n) => [n, {sourcil: null, sourcilG: undefined, d: R5("ferme"), g: R5("ferme"), larmes: 0, coule: 0, sueur: 0}]));
if (!VISAGE_PERSO.forgeron) VISAGE_PERSO.forgeron = {bouche: 1.12, expr: SANS_SOURCILS};
const SC = (dy: number, interieur: number, exterieur = 0, courbe = 0) => ({dy, interieur, exterieur, courbe});
// le directeur : règle des méchants (paupière un peu plus basse, sourcil plus incliné), léger sourire immobile au neutre
if (!VISAGE_PERSO.directeur) VISAGE_PERSO.directeur = {expr: {
	neutre: {d: R5("neutre", {ferme: 0.16}), g: R5("neutre", {ferme: 0.16}), sourcil: SC(6, 16, -8, 0), bouche: "sourire"},
	sourire: {d: R5("neutre", {ferme: 0.22}), g: R5("neutre", {ferme: 0.22}), sourcil: SC(6, 16, -8, 0)},
}};
// Yuna : colère froide, un trait de sourcil discret même au neutre
if (!VISAGE_PERSO.yuna) VISAGE_PERSO.yuna = {expr: {neutre: {sourcil: SC(0, 10, -4, 0)}}};

const tete = (nom: string, yeuxY: number) => ({visageImage: `tete-${nom}-1`, visageYeuxY: yeuxY, visageBoucheY: -0.05});
const CREME = "#fcdfd0";
const HAKAMA = "#262a36";

// ================================================================ Yuna
/** Yuna, 15 ans, héroïne (lame rouge cachée). Noirs à reflets prune, longue queue de cheval haute nouée du RUBAN ROUGE de sa mère
 *  (`animeYuna` + `RubanYuna`), frange effilée qui dégage les sourcils ; uniforme de l'école (`ecole` + hakama 3D), bandage de forge
 *  à l'avant-bras droit (`Bandage`), fourreau à la hanche gauche ; œil 101 (gris acier, déterminé). */
export const YUNA: Tenue4 = {...tete("yuna", -0.0555), peau: CREME, iris: "#8e98a8", cheveux: "#1a1219", cheveux2: "#4a2440", coiffure: "animeYuna",
	habit: {type: "mesure", modele: "ecole", c1: "#4b5563"}, jupe: HAKAMA, jupeModele: "hakamaEcole", jupeLong: 0.8,
	extraTete: h(RubanYuna), extraMainD: h(Bandage), extraBassin: h(FourreauSabre, {garniture: "yuna"})};
/** Yuna sabre tiré (fourreau vide) : `yunaSabre(lame, lueur, angle)` en objetD. */
export const yunaSabre = (lame: CouleurLame = "acier", lueur = 0, angle = 0): TenueLR => ({...YUNA, extraBassin: h(FourreauSabre, {garniture: "yuna", vide: true}), objetD: h(Sabre, {lame, lueur, angle, garniture: "yuna"})});
/** Yuna la nuit (chambre, forge) : tunique de nuit beige grisé à cordon, pieds nus, mêmes cheveux et même ruban, bandage. */
export const YUNA_NUIT: Tenue4 = {...YUNA, habit: {type: "mesure", modele: "yunaNuit", c1: "#bdb3a2"}, jupe: undefined, jupeModele: undefined, jupeLong: undefined, extraBassin: undefined};
/** Yuna à 8 ans (souvenir de la nuit rouge) : œil 102 (rond d'enfant), cheveux aux épaules sans ruban, chemise de nuit claire longue. */
export const YUNA_ENFANT: Tenue4 = {...tete("yunaenfant", -0.035), peau: CREME, iris: "#8e98a8", cheveux: "#1a1219", cheveux2: "#4a2440", coiffure: "animeYunaEnfant", taille: 0.75,
	habit: {type: "mesure", modele: "yunaEnfant", c1: "#e8e2d6"}, jupe: "#e8e2d6", jupeModele: "chemiseNuit", jupeLong: 0.9};

// ================================================================ le forgeron (le grand-père)
export type OptForgeron = {/** expression portée par les sourcils 3D (nom d'ExprAnim ; dans un plan : `exprA(piste, t)`) */ sourcils?: string;
	/** gag de la partie 1 : sourcils dorés, peinture d'or sur les mains et le tablier */ dore?: boolean; /** 0…1 : il pâlit */ pale?: number;
	/** le marteau de forge à la main droite (angle comme `Sabre`) */ marteau?: number};
const PEAU_FORGERON = "#f0c9ae";
const mixHex = (a: string, b: string, k: number) => {const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16); return "#" + [16, 8, 0].map((s) => Math.round(((A >> s) & 255) + ((((B >> s) & 255) - ((A >> s) & 255)) * k))).map((v) => v.toString(16).padStart(2, "0")).join("");};
/** Le forgeron aveugle (~70 ans, taille 1,08) : bandeau bleu-gris délavé sur les yeux qui fait le tour de la tête, gros sourcils gris
 *  broussailleux en 3D au-dessus (ils portent ses expressions), barbe grise courte et drue à facettes, crâne dégarni et couronne de
 *  cheveux gris rejetés en arrière ; chemise écrue aux manches retroussées, avant-bras puissants, tablier de cuir épais roussi,
 *  gants de cuir à la ceinture. Bouche bien visible. */
export const forgeron = (o: OptForgeron = {}): TenueLR => ({...tete("forgeron", -0.0912), peau: o.pale ? mixHex(PEAU_FORGERON, "#e4dedc", o.pale) : PEAU_FORGERON, iris: "#8a8680",
	cheveux: "#9a968f", coiffure: "chauve", taille: 1.08,
	habit: {type: "mesure", modele: o.dore ? "forgeronDore" : "forgeron", c1: "#cbbd9c"},
	extraTete: Frag(h(CheveuxForgeron, {key: "c"}), h(BandeauForgeron, {key: "b"}), h(BarbeForgeron, {key: "ba"}), h(SourcilsForgeron, {key: "s", expr: o.sourcils ?? "neutre", dore: o.dore})),
	extraBassin: Frag(h(TablierBas, {key: "t", dore: o.dore}), h(GantsCeinture, {key: "g"})),
	extraMainD: o.dore ? h(TachesOrMain, {graine: 1}) : undefined, extraMainG: o.dore ? h(TachesOrMain, {graine: 2}) : undefined,
	objetD: o.marteau !== undefined ? h(MarteauForge, {angle: o.marteau}) : undefined});
export const FORGERON = forgeron();
/** Le matin du gag : sourcils dorés, or sur les mains et le tablier (fier). */
export const FORGERON_DORE = forgeron({dore: true});

// ================================================================ Darius
/** Darius, 15 ans, la brute, lame d'or, fils du directeur (taille 1,03) : blond cendré presque platine plaqué en arrière, une mèche
 *  qui retombe (`animeDarius`) ; même uniforme que tous en version riche (`ecoleOr` : liserés, boutons et écusson d'or, hakama à
 *  liseré d'or), aiguillette d'or à l'épaule, fourreau laqué noir et or ; œil 103 (ambre-or, mi-clos, hautain). */
export const DARIUS: Tenue4 = {...tete("darius", -0.0912), peau: CREME, iris: "#e0a030", cheveux: "#cfccc0", cheveux2: "#efede4", coiffure: "animeDarius", taille: 1.03,
	habit: {type: "mesure", modele: "ecoleOr", c1: "#4b5563"}, jupe: HAKAMA, jupeModele: "hakamaOr", jupeLong: 0.8, aiguillette: "#e2b648",
	extraBassin: h(FourreauSabre, {garniture: "darius"})};
export const dariusSabre = (lame: CouleurLame = "or", lueur = 0, angle = 0): TenueLR => ({...DARIUS, extraBassin: h(FourreauSabre, {garniture: "darius", vide: true}), objetD: h(Sabre, {lame, lueur, angle, garniture: "darius"})});

// ================================================================ le directeur
/** Le directeur de l'école (≈ 50 ans, grand : 1,1) : gris acier tirés en arrière (`animeDirecteur`), longue redingote noire à reflets
 *  bordeaux, boutons d'argent, chaîne de montre, pans jusqu'aux genoux (jupe 3D `redingote`), col montant raide boutonné jusque sous le
 *  menton (`ColDirecteur`, la bouche reste visible), gants blancs ; œil 104 (gris très pâle, paupière basse), léger sourire immobile. */
export const DIRECTEUR: Tenue4 = {...tete("directeur", -0.0798), peau: "#f2d8c8", iris: "#c8ccd0", cheveux: "#6e737c", cheveux2: "#a8adb6", coiffure: "animeDirecteur", taille: 1.1,
	habit: {type: "mesure", modele: "directeur", c1: "#17121a", gant: "#f2f0ea"}, jupe: "#17121a", jupeModele: "redingote", jupeLong: 0.55,
	extraBuste: h(ColDirecteur)};
/** Partie 5 : col défait (`ouvert` 0…1), la cicatrice rouge de l'épaule au cou apparaît. */
export const directeurCol = (ouvert = 1): Tenue4 => ({...DIRECTEUR, habit: {type: "mesure", modele: ouvert > 0.3 ? "directeurOuvert" : "directeur", c1: "#17121a", gant: "#f2f0ea"}, extraBuste: h(ColDirecteur, {ouvert})});
/** Main droite gantée au col (partie 1, « sa main va au col ») : le poing vient sur le côté droit du col, sous l'oreille ; visage et
 *  bouche restent visibles des deux côtés (fiche : col-a-face, col-a-main). Le poing R6 (1 × 1) est aussi large que la moitié de la
 *  tête : plus devant, il cache la bouche. `MAIN_AU_COL_DEVANT` = poing devant le col, à filmer SEULEMENT du côté gauche du personnage
 *  (caméra à az > +20°) : de son côté droit, l'avant-bras passe devant la bouche. */
export const MAIN_AU_COL = {brasD: [80, -20, 150, 50] as [number, number, number, number]};
export const MAIN_AU_COL_DEVANT = {brasD: [80, -10, 125, 70] as [number, number, number, number]};

// ================================================================ figurants et gardes
/** Élève de l'école de sabre (figurant) : tête, peau et coupe de `figurant()`, uniforme de l'école, hakama, fourreau. */
export const eleveSabre = (graine: number, o: {genre?: "garcon" | "fille"} = {}): Tenue4 => ({...figurant(700 + graine * 13, {maison: "village", genre: o.genre ?? (graine % 2 ? "fille" : "garcon")}),
	habit: {type: "mesure", modele: "ecole", c1: "#4b5563"}, jupe: HAKAMA, jupeModele: "hakamaEcole", jupeLong: 0.8, jupeTablier: undefined,
	extraBassin: h(FourreauSabre, {garniture: "eleve"})});
/** Élève sabre au clair (la cérémonie : les lames s'allument une à une). */
export const eleveSabreTire = (graine: number, lame: CouleurLame = "acier", lueur = 0, angle = 0, o: {genre?: "garcon" | "fille"} = {}): TenueLR => ({...eleveSabre(graine, o),
	extraBassin: h(FourreauSabre, {garniture: "eleve", vide: true}), objetD: h(Sabre, {lame, lueur, angle, garniture: "eleve"})});
/** Garde de l'école : brigandine sombre rivetée sur mailles, écusson de l'école, casque ouvert de fer, hallebarde (objetD). */
export const gardeEcole = (graine: number): TenueLR => ({...figurant(800 + graine * 11, {maison: "village", genre: "garcon"}),
	habit: {type: "mesure", modele: "gardeEcole", c1: "#2c2626"}, casque: "#55585f", casqueOuvert: true, epauliere: "#55585f", epaulieres: true, objetD: h(Hallebarde)});
/** Garde des remparts (palier « Bleu ») : mailles et tabard bleu franc bordé de blanc, casque ouvert d'acier sans plumet, lance. */
export const gardeRempart = (graine: number): TenueLR => ({...figurant(850 + graine * 11, {maison: "village", genre: "garcon"}),
	habit: {type: "armure", c1: "#8f96a8", accent: "#dfe4ec", tabard: "#2f63b8", tabardBord: "#eef0f4"}, casque: "#b4bac6", casqueOuvert: true, epauliere: "#b4bac6", epaulieres: true, objetD: h(Hallebarde)});
/** Chevalier d'or (palier « Or », devant le trône) : armure d'or en plaques, épaulières en lames, gorgerin à liseré rouge, casque
 *  ouvert doré à plumet rouge, longue cape blanche (la garde royale de La deuxième vie : cuirasse peinte, sans cape, plumet ivoire). */
export const chevalierOr = (graine: number): TenueLR => ({...figurant(900 + graine * 11, {maison: "village", genre: "garcon"}),
	habit: {type: "armure", c1: "#c39a3e", accent: "#f2dc8c"}, epauliereLames: "#e0b440", epauliereLis: "#c8202a", casque: "#d8b04a", casqueOuvert: true, plumet: "#c8202a",
	cape: "#ece6da", extraBuste: h(Gorgerin, {or: "#e0b440", lis: "#c8202a"}), objetD: h(Sabre, {lame: "or", lueur: 0.5, angle: -70, garniture: "darius"})});

/** Fiche : les nouveaux personnages, dans l'ordre de la planche [nom, légende, tenue]. */
export const TROUPE_LAME_ROUGE: [string, string, TenueLR][] = [
	["Yuna", "héroïne · œil 101", YUNA], ["Yuna (nuit)", "chambre, forge", YUNA_NUIT], ["Yuna à 8 ans", "souvenir · œil 102", YUNA_ENFANT],
	["Le forgeron", "aveugle · bandeau", FORGERON], ["Forgeron doré", "le gag", FORGERON_DORE], ["Darius", "lame d'or · œil 103", DARIUS],
	["Le directeur", "col montant · œil 104", DIRECTEUR],
];
export {GARNITURES};
