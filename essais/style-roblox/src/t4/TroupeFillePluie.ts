// Distribution de « La fille qui arrête la pluie » (v16, ville-absurde, 22/12/2026 ; plan : `episodes/v16-fille-pluie/plan-fabrication.md`).
// Style ville-absurde (comme Léo, Nina, Sami : PAS `styleAC`). Visages NOUVEAUX : têtes `tete-<nom>-1` = copies de tete-fig1-2, yeux 181 à
// 184 dérivés par oeil_doux.py (+ iris_teinte.py), rangés À PART dans `yeuxFillePluie.json` (outils/yeux2/exporter_fille_pluie.py) et
// ajoutés à `YEUX5` à l'import : yeux5.json ne change pas. Aucun œil déjà porté dans la chaîne.
//  - `MALO` (16 ans, « tu ») : œil 181 (calme, paupière lourde, iris gris-bleu sombre), sweat anthracite capuche RELEVÉE (`CapucheSweat`),
//    cordons blancs, pièce nuage blanche, jean, baskets, sac à dos bleu marine ; `MALO_SANS_SAC`, `MALO_MOUILLE` (sac lustré) ;
//  - `SORA` (16 ans) : œil 182 (doux et grand, iris miel), ciré jaune d'or capuche baissée, poignets et ourlet blancs, pantalon marine,
//    bottes jaunes, cheveux bleu nuit-violet mi-longs (`animeFPSora`), barrette soleil au-dessus de l'oreille gauche ; `SORA_LAVERIE`
//    (ciré ouvert sur un pull crème), `SORA_PRAIRIE` (cheveux au vent), `soraEau(k, t)` (main(s) puis bras d'eau animés) ;
//  - `NAO` (11 ans, taille 0,85) : œil 183, lunettes rondes, cheveux bleu nuit en bataille, gilet vert sapin, t-shirt blanc, short beige ;
//  - `MAMIE` (œil 184, chignon blanc, gilet lilas, tablier), `PAPA` (imper beige), `FILLETTE` (ciré rouge), `SAUVETEUR` (gilet orange à
//    bandes, casque jaune), `MARIEE`, `MARIE`, `figurantPluie(g)` (imper + parapluie ouvert : poser `a: POSE_PARAPLUIE_FP`, mât à côté de la tête), `voisin(g)`.
// Poses : `PRIER` (mains jointes devant la poitrine sous le menton, tête un peu baissée), `CHUTE_VENTRE` (à plat ventre bras écartés).
import React from "react";
import {Angles4, Tenue4} from "./Perso4";
import {figurant} from "./Troupe4";
import {YEUX5} from "./Yeux5";
import {VISAGES_A_CHARGER} from "./Visage4";
import {VISAGE_PERSO} from "./VisageAnime";
import YEUX_FP from "./yeuxFillePluie.json";
import {NuqueCourte, Parapluie} from "./AccessoiresCorde";
import {POSE_PARAPLUIE, yeuxNaturels} from "./TroupeCorde";
import {habitantBas} from "./TroupeMaisonHaute";
import {BarretteSoleil, BasCireEau, CapucheBaissee, CapucheSweat, CasqueSauveteur, CordonsSweat, GouttesPerlent, JoueEau, LunettesRondes, MechesEau, SacADos, VoileMariee} from "./AccessoiresFillePluie";
import {MALO_C, moCire, moImper, moNao} from "./TenuesFillePluie";
import {alea} from "./Tex4";
import {pose} from "./Poses4";

const h = React.createElement;
const F = React.Fragment;
// ---- visages : yeux et têtes enregistrés à l'import (idempotent)
const Y = YEUX5 as Record<string, unknown>;
for (const [nom, y] of Object.entries(YEUX_FP as Record<string, unknown>)) {
	if (!Y[nom]) Y[nom] = y;
	const img = `tete-${nom}-1`; if (!VISAGES_A_CHARGER.includes(img)) VISAGES_A_CHARGER.push(img);
}
VISAGE_PERSO.fpmalo = {bouche: 0.95};
VISAGE_PERSO.fpsora = {bouche: 0.95};
VISAGE_PERSO.fpnao = {bouche: 1.0};
VISAGE_PERSO.fpmamie = {sourcilC: "#d8d6d2", bouche: 0.95};
const tete = (nom: string, yeuxY: number) => ({visageImage: `tete-${nom}-1`, visageYeuxY: yeuxY, visageBoucheY: -0.05});
export {POSE_PARAPLUIE};

// ---------------------------------------------------------------- Malo
export const PEAU_MALO = "#f0c6a4";
const MALO_BASE: Tenue4 = {...tete("fpmalo", -0.082), peau: PEAU_MALO, iris: "#4a5a78", cheveux: "#17171d", cheveux2: "#2c2c38", coiffure: "animeFPMalo" as Tenue4["coiffure"],
	habit: {type: "mesure", modele: "moMalo", c1: MALO_C.sweat, semelle: MALO_C.semelle}, extraTete: h(CapucheSweat, {c: MALO_C.sweat})};
export const MALO: Tenue4 = {...MALO_BASE, extraBuste: h(F, null, h(CordonsSweat), h(SacADos, {c: "#1f2a4a"}))};
export const MALO_SANS_SAC: Tenue4 = {...MALO_BASE, extraBuste: h(CordonsSweat)};
/** Malo qui arrive sous la pluie (3) : sac à dos mouillé (toile lustrée ; les gouttes qui coulent sont au plan). */
export const MALO_MOUILLE: Tenue4 = {...MALO_BASE, extraBuste: h(F, null, h(CordonsSweat), h(SacADos, {c: "#1f2a4a", mouille: true}))};

// ---------------------------------------------------------------- Sora
export const SORA_C = {cire: "#e8a81c", cheveux: "#4a4699", cheveux2: "#635eb4"};
const CIRE_SORA = moCire(SORA_C.cire, {pantalon: "#1f2a4a", botte: "#f0b424"});
const barrette = (coif: string) => h(BarretteSoleil, {coif: coif as Tenue4["coiffure"], c: SORA_C.cheveux, c2: SORA_C.cheveux2});
export const SORA: Tenue4 = {...tete("fpsora", -0.028), peau: "#f4cdb0", iris: "#c08a4a", cheveux: SORA_C.cheveux, cheveux2: SORA_C.cheveux2, coiffure: "animeFPSora" as Tenue4["coiffure"],
	habit: {type: "mesure", modele: CIRE_SORA, c1: SORA_C.cire, semelle: "#f6f4ec"}, jupe: SORA_C.cire, jupeModele: CIRE_SORA, jupeLong: 0.42,
	extraTete: barrette("animeFPSora"), extraBuste: h(CapucheBaissee, {c: SORA_C.cire})};
const CIRE_OUVERT = moCire(SORA_C.cire, {pantalon: "#1f2a4a", botte: "#f0b424", ouvert: true});
/** Sora à la laverie (4b) : ciré ouvert sur un pull crème. */
export const SORA_LAVERIE: Tenue4 = {...SORA, habit: {type: "mesure", modele: CIRE_OUVERT, c1: SORA_C.cire, semelle: "#f6f4ec"}, jupeModele: CIRE_OUVERT};
/** Sora au-dessus des nuages (33-36) : la même, entière (pas d'eau), cheveux au vent (`flotte`, temps = `t` de Perso4). */
export const SORA_PRAIRIE: Tenue4 = {...SORA, coiffure: "animeFPSoraVent" as Tenue4["coiffure"], flotte: 0.55, extraTete: barrette("animeFPSoraVent")};
const lerp = (a: number, b: number, u: number) => a + (b - a) * Math.max(0, Math.min(1, u));
/** Longueur d'eau des bras (studs depuis le bout des doigts, bras de 2) selon `k` : 0,3 = main jusqu'au poignet, 0,6 = avant-bras, 0,85 = bras entier. */
export const longEau = (k: number) => k <= 0.3 ? lerp(0, 0.52, k / 0.3) : k <= 0.6 ? lerp(0.52, 1.05, (k - 0.3) / 0.3) : lerp(1.05, 2.05, (k - 0.6) / 0.25);
/** Sora qui devient de l'eau. `k` 0 = normale ; 0,3 = main DROITE (jusqu'au poignet) ; 0,6 = deux mains + avant-bras + bouts de mèches +
 *  sa joue droite ; 0,85 = bras entiers + bas du ciré qui se trouble. `t` (s) anime l'eau (caustiques, perles, gouttes). Le visage reste
 *  net. Les gouttes qui TOMBENT des mains se posent au plan : `<GouttesTombent p={main par repereMain4} t />`. */
export const soraEau = (k: number, t = 0, base: Tenue4 = SORA): Tenue4 => {
	if (k <= 0.01) return base;
	const deux = k >= 0.45;
	return {...base,
		fantome: {k: 1, long: longEau(k), cotes: deux ? [-1, 1] : [-1], eau: t},
		extraMainD: h(GouttesPerlent, {t, n: deux ? 7 : 5}), extraMainG: deux ? h(GouttesPerlent, {t: t + 0.4, n: 6}) : undefined,
		extraTete: h(F, null, base.extraTete, k >= 0.5 ? h(JoueEau, {t, k: Math.min(1, (k - 0.45) / 0.3), cote: -1}) : null, k >= 0.5 ? h(MechesEau, {t, k: Math.min(1, (k - 0.45) / 0.2)}) : null),
		extraBassin: k >= 0.75 ? h(BasCireEau, {t, k: Math.min(1, (k - 0.7) / 0.15)}) : undefined};
};

// ---------------------------------------------------------------- Nao
export const PEAU_NAO = "#f2caa8";
/** Lunettes rondes de Nao (monture brun foncé) posées SUR ses yeux (centre des yeux dans la tête : y −0,1). */
export const LUNETTES_NAO = {c: "#3a2a22", y: -0.1, r: 0.165, ecart: 0.205};
export const NAO: Tenue4 = {...tete("fpnao", -0.055), peau: PEAU_NAO, iris: "#b07a3a", cheveux: "#1d2346", cheveux2: "#343f7c", coiffure: "animeFPNao" as Tenue4["coiffure"], taille: 0.85,
	habit: {type: "mesure", modele: moNao(PEAU_NAO), c1: "#1f5a44", semelle: "#eceae4"}, extraTete: h(LunettesRondes, LUNETTES_NAO)};

// ---------------------------------------------------------------- figurants
export const MAMIE: Tenue4 = {...tete("fpmamie", -0.055), peau: "#ecc6a8", iris: "#8a9aae", cheveux: "#9a9fab", cheveux2: "#bcc1cb", coiffure: "chignonTire" as Tenue4["coiffure"], taille: 0.95,
	habit: {type: "mesure", modele: "moMamie", c1: "#b6a2cc"}, jupe: "#5a6a8a", jupeModele: "moMamie", jupeLong: 0.85};
const IMPER_PAPA = moImper("#b39a72", {bas: "#2a3040"});
export const PAPA: Tenue4 = {...yeuxNaturels(figurant(1601, {maison: "village", genre: "garcon"})), peau: "#e6b892", habit: {type: "mesure", modele: IMPER_PAPA, c1: "#b39a72"}, jupe: "#b39a72", jupeModele: IMPER_PAPA, jupeLong: 0.6};
const CIRE_FILLETTE = moCire("#d8342c", {pantalon: "#2a3050", botte: "#d8342c"});
export const FILLETTE: Tenue4 = {...yeuxNaturels(figurant(1608, {maison: "village", genre: "fille"})), peau: "#f1cfae", taille: 0.66,
	habit: {type: "mesure", modele: CIRE_FILLETTE, c1: "#d8342c", semelle: "#f6f4ec"}, jupe: "#d8342c", jupeModele: CIRE_FILLETTE, jupeLong: 0.45, coiffure: "couettes", cheveux: "#5a3422", cheveux2: "#7a4a30", extraBuste: h(CapucheBaissee, {c: "#d8342c"})};
export const SAUVETEUR: Tenue4 = {...yeuxNaturels(figurant(1603, {maison: "village", genre: "garcon"})), peau: "#d29a72", cheveux: "#1e1a1c", coiffure: "chauve", taille: 1.05,
	habit: {type: "mesure", modele: "moSauveteur", c1: "#f06a1a"}, extraTete: h(CasqueSauveteur)};
export const MARIEE: Tenue4 = {...yeuxNaturels(figurant(1604, {maison: "village", genre: "fille"})), peau: "#f0d6c0", habit: {type: "mesure", modele: "moMariee", c1: "#fbfaf6"}, jupe: "#fbfaf6", jupeModele: "moMariee", jupeLong: 1,
	extraTete: h(VoileMariee)};
export const MARIE: Tenue4 = {...yeuxNaturels(figurant(1605, {maison: "village", genre: "garcon"})), peau: "#b07650", cheveux: "#1e1a1c", coiffure: "courtNet", habit: {type: "mesure", modele: "moMarie", c1: "#24417a"}, taille: 1.04};
const IMPERS = ["#5a6070", "#6a6458", "#4a5a6a", "#5c6450", "#3a4258", "#7a7268"], ACCENTS = ["#c8302a", "#e0a818", "#1f7a7a", "#c85a1a"];
const TOILES = ["#22242c", "#3a3e4a", "#2a3a4a", "#4a3a3a", "#33403a"];
/** Passant sous la pluie (graine 0, 1, 2…) : imperméable ceinturé de couleur sourde (un sur quatre a un accent franc), parapluie ouvert à
 *  la main droite (sourd ou accent), tête et coupe de figurant. À porter avec `a: POSE_PARAPLUIE` (le dôme couvre la tête). */
export const figurantPluie = (g: number): Tenue4 => {
	const r = alea(8111 + g * 53), tire = <T,>(l: T[]): T => l[Math.floor(r() * l.length) % l.length];
	const b = yeuxNaturels(figurant(1700 + g, {maison: "village", genre: g % 2 ? "fille" : "garcon"})), accent = g % 4 === 1;
	const c = accent ? tire(ACCENTS) : tire(IMPERS), nom = moImper(c, {bas: tire(["#2a2e38", "#3a3a40", "#2a3040"])});
	const toile = g % 4 === 3 ? tire(ACCENTS) : tire(TOILES);
	return {...b, habit: {type: "mesure", modele: nom, c1: c}, jupe: c, jupeModele: nom, jupeLong: 0.62, objetD: h(Parapluie, {c: toile, rx: 137.1, rz: 5.5, long: 2.6})} as Tenue4;
};
/** Voisin aux balcons qui applaudit (28b), enfants de kermesse : habitants aux couleurs franches (`habitantBas` de la maison haute). */
export const voisin = (g: number, o: {genre?: "garcon" | "fille"} = {}): Tenue4 => yeuxNaturels(habitantBas(900 + g, {genre: o.genre ?? (g % 2 ? "fille" : "garcon"), peau: (g * 3) % 7}));

// ---------------------------------------------------------------- poses
/** Sora qui prie : mains jointes devant la poitrine, sous le menton (jamais devant le visage), tête un peu baissée. Yeux fermés : `expr="calme"`. */
// (22/12, contrôle chiffré `outils/controle_fille_pluie.sh` : avant-bras en V, mains côte à côte à 1,0 d'axe en axe, aucune traversée)
export const PRIER: Angles4 = {brasD: [30, -10, 70, 15, 0, 0], brasG: [30, -10, 70, 15, 0, 0], epaules: [0.55, 0.05, 0.3], cou: [10, 0, 0]};
/** Malo en chute libre à plat ventre, bras et jambes écartés (32b) : corps horizontal, visage vers le bas (−y) ; tête relevée pour voir
 *  devant lui. Filmer de face et d'en dessous (le visage regarde la caméra). */
/** Bras croisés de Nao (petit gabarit) : `brasCroises` de Poses4 avec le bras droit abaissé (à 44° sa main montait devant le menton). */
export const naoBrasCroises = (t: number): Angles4 => ({...pose("brasCroises", t), brasD: [20, 0, 85, 90, 45], brasG: [15, 0, 85, 90, 45], epaules: [0.5, 0.12, 1]});
/** Main droite qui tient le parapluie à côté de l'épaule, avant-bras qui monte (le mât passe à côté de la tête, jamais devant). */
export const POSE_PARAPLUIE_FP: Angles4 = {brasD: [0, 16, 140, 0, 0]};
export const CHUTE_VENTRE: Angles4 = {racine: [0, 82, 0], brasD: [40, 70, 18, 0], brasG: [40, 70, 18, 0], jambeD: [-14, 26, 0, 14], jambeG: [-14, 26, 0, 14], cou: [-30, 0, 0]};
