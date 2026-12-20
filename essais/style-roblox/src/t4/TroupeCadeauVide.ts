// Distribution de « Le cadeau vide » (chaîne Anime Cube, mini-série de Noël, 18/12/2026 ; bible : episodes/serie-cadeau-vide.md).
// Ville d'hiver, nuit du 24 décembre. Rien ne doit rappeler Léo (ville-absurde : duffle-coat bleu, écharpe rouge, bonnet moutarde),
// ni Milo, Côme, Kael (même compte). Têtes transparentes `tete-<nom>-1` (copies de fig1, yeux vectoriels de `outils/yeux2`) ; un œil
// par personnage, dérivés par oeil_doux.py : Sam 29 (07 arrondi, sans cils), Pia 30 (05 adouci, cils), Gaspard 31 (03 mi-clos, sans
// cils), la mère 32 (25 fatigué), Anselme vieux 33 (01 tombant, sans cils). `visageYeuxY` = (186 − moyenne(U) × 900/576) / 1800.
// Couleurs : vert, bleu, or = les pouvoirs (rubans) ; blanc = le ruban de Sam ; noir de suie et braises orange = l'Homme de suie.
import React from "react";
import {Tenue4} from "./Perso4";
import {Bonnet} from "./AccessoiresHiver";
import {figurantHiver} from "./TroupeHiver";
import {DoigtsLongs, HautDeFormeCheminee, Macarons, MoustacheVieux, ManteauOuvert, Moufle, PansFumee, Pelle, Rosette, RubanPoignet, YeuxBraise} from "./AccessoiresCadeauVide";
import {EtoilePia, GlacePouvoir} from "./ObjetsCadeauVide";
import {FlammePoingDV} from "./FXDeuxiemeVie";
import {MANTEAUX_CEREMONIE} from "./TenuesCadeauVide";

const h = React.createElement;
const tete = (nom: string, yeuxY: number) => ({visageImage: `tete-${nom}-1`, visageYeuxY: yeuxY, visageBoucheY: -0.05});
const CREME = "#fcdfd0";

/** Sam, 15 ans, héros et narrateur (ruban blanc, boîte vide). Brun en bataille (`animeSam`), manteau de laine grise usé et rapiécé,
 *  écharpe rouge brique tricotée par sa mère, moufles dépareillées (vert sapin à droite, ocre à gauche) ; œil 29 (ambre chaud). */
export const SAM: Tenue4 = {...tete("sam", -0.0747), peau: CREME, iris: "#d08a3a", cheveux: "#4a2e1c", cheveux2: "#7a5034", coiffure: "animeSam",
	habit: {type: "mesure", modele: "samManteau", c1: "#6c6e74"}, echarpe: "#a8402e",
	extraMainD: h(Moufle, {c: "#2a4a3c", cote: -1}), extraMainG: h(Moufle, {c: "#8c6a24", cote: 1})};
/** Sam mains nues (quand il tient la boîte). */
export const SAM_NU: Tenue4 = {...SAM, extraMainD: undefined, extraMainG: undefined};
/** Pia, 15 ans, meilleure amie (ruban or : l'étoile). Noirs en deux macarons sous un bonnet bleu canard à pompon crème, manteau
 *  moutarde à brandebourgs de bois, collants sombres et bottes rouges ; œil 30 (or, doux). */
export const PIA: Tenue4 = {...tete("pia", -0.0694), peau: CREME, iris: "#f0c040", cheveux: "#1c1820", coiffure: "court", taille: 0.96,
	habit: {type: "mesure", modele: "piaManteau", c1: "#c9952c"},
	extraTete: h(React.Fragment, null, h(Bonnet, {c: "#2a5a5c", pompon: "#f4efe4", r: 0.74}), h(Macarons))};
/** Pia et son étoile dorée qui flotte près de son épaule droite (`force` 1 = normale, 2 = « deux fois plus fort »). */
export const piaEtoile = (t: number, force = 1): Tenue4 => ({...PIA, extraBuste: h(EtoilePia, {p: [-1.7, 2.95, 0.8], t, force, s: 0.36, lumiere: 4})});
/** Gaspard, 15 ans, fils du maire (ruban bleu : la glace). Blond miel plaqué en raie de côté, manteau bleu marine à double rangée de
 *  boutons d'or, col de fourrure (étole), bonnet bleu roi ; œil 31 (bleu glacier, paupière mi-close : suffisant). */
export const GASPARD: Tenue4 = {...tete("gaspard", -0.0791), peau: CREME, iris: "#7ac8ff", cheveux: "#d8b060", cheveux2: "#f0d48a", coiffure: "raieCote", taille: 1.02,
	habit: {type: "mesure", modele: "gaspardManteau", c1: "#1e2a4e"}, etole: "#d8cbb4",
	extraTete: h(Bonnet, {c: "#2a4a9a", pompon: null, r: 0.74})};
/** Gag de la partie 1 : le bonnet de Gaspard en feu (`age` = s depuis l'embrasement). */
export const gaspardFeu = (age: number): Tenue4 => ({...GASPARD, extraTete: h(React.Fragment, null, h(Bonnet, {c: "#2a4a9a", pompon: null, r: 0.74}), h(FlammePoingDV, {p: [0, 0.98, -0.02], age, s: 0.62, lumiere: 3, seed: 5}))});
/** Gaspard et sa glace : cristaux bleus autour de la main droite (`k` 0…1 = apparition). */
export const gaspardGlace = (t: number, k = 1): Tenue4 => ({...GASPARD, extraMainD: h(GlacePouvoir, {p: [0, -0.4, 0.2], t, k, lumiere: 3})});
/** La mère de Sam : pelleteuse de neige de la ville depuis vingt ans. Veste de travail orange à bandes réfléchissantes (« VOIRIE »
 *  au dos), bonnet gris, pantalon de travail, la pelle à la main droite ; carré châtain grisonnant ; œil 32 (gris-lavande, fatigué). */
export const MERE_SAM: Tenue4 = {...tete("meresam", -0.0604), peau: "#f2d4c2", iris: "#b8b4d8", cheveux: "#5a4232", cheveux2: "#8a7a70", coiffure: "carreFrange",
	habit: {type: "mesure", modele: "mereSamVeste", c1: "#d8661c"},
	extraTete: h(Bonnet, {c: "#5a5e6a", pompon: null, r: 0.74}), extraMainD: h(Pelle)};
/** La mère sans la pelle (mains libres). */
export const MERE_SAM_MAINS: Tenue4 = {...MERE_SAM, extraMainD: undefined};

export type OptSuie = {ouvert?: number; eteintes?: number; fumee?: number; yeux?: number};
/** L'Homme de suie (Anselme) : 1,6 fois un adulte, long manteau noir dont le bas part en fumée, haut-de-forme en cheminée de briques
 *  qui fume, visage noir mat (aucun trait) et deux braises orange pour yeux, longs doigts, et le RUBAN BLANC USÉ noué au poignet
 *  gauche. `t` anime fumée et braises ; `ouvert` 0…1 = manteau ouvert (lumières des pouvoirs), `eteintes` 0…1, `yeux` = intensité. */
export const anselmeSuie = (t: number, o: OptSuie = {}): Tenue4 => ({peau: "#141216", cheveux: "#000000", coiffure: "chauve", visageNu: true, taille: 1.6,
	habit: {type: "mesure", modele: "anselmeSuie", c1: "#16141a"},
	extraTete: h(React.Fragment, null, h(HautDeFormeCheminee, {t, fumee: o.fumee ?? 1}), h(YeuxBraise, {t, k: o.yeux ?? 1})),
	extraBassin: h(PansFumee, {t, fumee: o.fumee ?? 1}),
	extraBuste: o.ouvert ? h(ManteauOuvert, {t, ouvert: o.ouvert, eteintes: o.eteintes ?? 0}) : undefined,
	extraMainD: h(DoigtsLongs, {cote: -1}), extraMainG: h(React.Fragment, null, h(DoigtsLongs, {cote: 1}), h(RubanPoignet, {cote: 1, t}))});
export const ANSELME_SUIE = anselmeSuie(1.3);
/** Anselme à la fin : un vieux monsieur maigre aux cheveux blancs, les mêmes habits en loques délavés, le même ruban au poignet ; œil 33. */
export const ANSELME_VIEUX: Tenue4 = {...tete("anselme", -0.1001), peau: "#ecd4c6", iris: "#9a9aa4", cheveux: "#aab4d0", cheveux2: "#838caa", coiffure: "miLongs", taille: 0.97,
	habit: {type: "mesure", modele: "anselmeVieux", c1: "#4a4440"}, extraTete: h(MoustacheVieux), extraMainG: h(RubanPoignet, {cote: 1})};

/** Bonhomme de suie : réglages tirés de la graine (échelle, lacet de départ) pour `<BonhommeSuie {...bonhommeSuie(g)} p t />`. */
export const bonhommeSuie = (graine: number) => ({graine, s: 0.92 + ((graine * 37) % 10) / 50, penche: ((graine * 13) % 7) - 3});

/** Ados de cérémonie (15 ans, devant le sapin) : manteaux du dimanche, écharpe, rosette à la couleur de leur ruban (vert, bleu, or). */
const RUBANS = {vert: "#2fa860", bleu: "#3a7ae0", or: "#e8b830", blanc: "#f4f2ee"} as const;
export const adoCeremonie = (i: number, ruban: keyof typeof RUBANS = (["vert", "bleu", "or", "vert"] as const)[i % 4]): Tenue4 => {
	const base = figurantHiver(310 + i * 7, {genre: i % 2 ? "fille" : "garcon", bonnet: i % 3 === 0});
	return {...base, habit: {type: "mesure", modele: "ceremonie" + (i % MANTEAUX_CEREMONIE.length), c1: MANTEAUX_CEREMONIE[i % MANTEAUX_CEREMONIE.length]}, extraBuste: h(Rosette, {c: RUBANS[ruban]})};
};
export {figurantHiver, RUBANS};

/** Fiche : les nouveaux personnages, dans l'ordre de la planche [nom, légende, tenue]. */
export const TROUPE_CADEAU_VIDE: [string, string, Tenue4][] = [
	["Sam", "héros · œil 29", SAM], ["Pia", "ruban or · œil 30", PIA], ["Gaspard", "glace · œil 31", GASPARD], ["Mère de Sam", "pelleteuse · œil 32", MERE_SAM],
	["Homme de suie", "Anselme · braises", ANSELME_SUIE], ["Anselme vieux", "la fin · œil 33", ANSELME_VIEUX],
];
