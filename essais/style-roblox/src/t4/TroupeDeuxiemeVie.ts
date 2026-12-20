// Distribution de « La deuxième vie » (chaîne Anime Cube, 17/12/2026 ; bible : episodes/serie-deuxieme-vie.md). Même monde de
// fantasy que « La flamme blanche » et même compte TikTok : aucun personnage ne doit rappeler Milo ni Côme (coiffure, teinte,
// silhouette). Recette : docs/personnages-t4.md. Visages : têtes transparentes `tete-<nom>-1` (copies de fig1 : la peau vient de
// `peau`, la bande des yeux est redessinée en vectoriel avec l'œil du personnage, outils/yeux2 `PERSOS`). Un œil par personnage,
// aucun déjà vu sur ce compte : Kael 14, Lina 27 (14 en œil d'enfant, oeil_doux.py), Aurel 20, Varen 15, le Gardien 10,
// la boulangère 28 (10 adouci). `visageYeuxY` = ligne de paupière alignée sur Milo ((186 − moyenne(U) × 900/576) / 1800, puis
// recalé à l'œil pour les yeux ronds dérivés, comme Nina).
// Une couleur par pouvoir : Aurel (vent) vert d'eau, Varen (feu) rouge, le Gardien (cristal) gris et violet ; Kael (aucun pouvoir)
// et Lina (le temps, caché : rien de visible) en couleurs de village. Rangs de l'ouverture : mineurs gris (F), soldats bleus (B),
// garde royale or (S).
import React from "react";
import {Tenue4} from "./Perso4";
import {Barbiche, CouronneRoyale, FermoirCape, Fourreau, Gorgerin, ManteauRoyal} from "./AccessoiresDeuxiemeVie";
import {figurant} from "./Troupe4";
import "./TenuesDeuxiemeVie";

const tete = (nom: string, yeuxY: number) => ({visageImage: `tete-${nom}-1`, visageYeuxY: yeuxY, visageBoucheY: -0.05});
const CREME = "#fcdfd0";

/** Kael, 16 ans (19 dans la tête), héros et narrateur, rang F puis S, aucun pouvoir. Noir bleuté en pointes franches
 *  (`animeKael`), tunique bleu ardoise à manches retroussées, accent rouille (liseré du col, ceinture d'étoffe nouée, poignets) ; œil 14 (bleu pâle). */
export const KAEL: Tenue4 = {...tete("kael", -0.0728), peau: CREME, iris: "#a8b8e8", cheveux: "#1c2230", cheveux2: "#3e5070", coiffure: "animeKael",
	habit: {type: "mesure", modele: "kael", c1: "#3f4f66"}};
/** Kael roi (flash-back du couronnement, version « premium » du 17/12) : pourpoint ivoire brodé de rinceaux d'or, écharpe royale bleu roi
 *  à médaillon, ceinture d'or ouvragée, épaulettes à franges, gants blancs, bottes hautes à revers ; manteau bleu nuit doublé et bordé
 *  d'hermine, col d'hermine, fermoir d'or à chaîne (`ManteauRoyal`) ; `CouronneRoyale`. */
export const KAEL_ROI: Tenue4 = {...KAEL, habit: {type: "mesure", modele: "kaelRoi", c1: "#ece5d2", gant: "#f2eee4"},
	// couronne propre à la série (17/12) : la `couronne` de Perso4 (cônes et pierres posées à côté) faisait un objet cassé sur ces cheveux
	extraTete: React.createElement(CouronneRoyale), extraBuste: React.createElement(ManteauRoyal, {c: "#1f2b62"})};
/** Lina, 10 ans, petite sœur (vive, drôle, dessine au charbon ; pouvoir du temps caché : rien de visible). Plus petite (0,8),
 *  œil 27 (14 en œil d'enfant : rond, très ouvert, grand iris), brun très foncé chaud (Kael est noir bleuté) en deux couettes
 *  nouées au niveau des joues, liens dorés (`animeLina`),
 *  robe bleuet, tablier crème, jupe longue 3D. */
export const LINA: Tenue4 = {...tete("lina", -0.044), peau: CREME, iris: "#a8b8e8", cheveux: "#24150e", cheveux2: "#e0a33a", coiffure: "animeLina", taille: 0.8,
	habit: {type: "robe", c1: "#5a76b4", tablier: "#efe4cc", graine: 3, jupe: true}, jupe: "#5a76b4", jupeTablier: "#efe4cc"};
/** Aurel, 17 ans, meilleur ami, rang S, vent (vert d'eau ; calme, triste, mystérieux). Argent pâle à reflets vert d'eau, frange
 *  longue balayée, queue basse (`animeAurel`) ; tunique longue ardoise-vert, étoffe vert d'eau en bandoulière ;
 *  œil 20 (cyan). */
export const AUREL: Tenue4 = {...tete("aurel", -0.0758), peau: CREME, iris: "#2ad0d8", cheveux: "#8aa4b2", cheveux2: "#8fd2bf", coiffure: "animeAurel",
	habit: {type: "mesure", modele: "aurel", c1: "#2d3b3b"}};
/** Aurel en garde royale (flash-back, version « premium » du 17/12) : cuirasse d'or peinte et gravée bordée vert d'eau, mailles aux bords,
 *  épaulières en lames d'or, gorgerin, brassards ciselés, jupe d'armes vert d'eau à galon d'or, épée au fourreau, cape courte vert d'eau
 *  sourd doublée d'or à fermoir d'or ; pantalon et bottes sobres ; tête nue. */
export const AUREL_GARDE: Tenue4 = {...AUREL, habit: {type: "mesure", modele: "gardeAurel", c1: "#1c2442"}, epauliereLames: "#d6aa3e", epauliereLis: "#8fd2bf",
	capeCourte: "#4f8a80", capeDoublure: "#d6aa3e", jupe: "#3f7a70", jupeModele: "jupeArmesAurel", jupeLong: 0.42,
	extraBuste: React.createElement(React.Fragment, null, React.createElement(Gorgerin, {lis: "#8fd2bf"}), React.createElement(FermoirCape, {})),
	extraBassin: React.createElement(Fourreau)};
/** Varen, 16-17 ans, la brute, fils du gouverneur, rang S, feu (rouge ; arrogant). Rouge sombre plaqué en arrière et dressé
 *  (`animeVaren`, front dégagé), pourpoint noir sur gilet cramoisi, or, écusson flamme, épaulière noire, cape courte rouge ;
 *  œil 15 (ambre à anneau de feu). Traits un peu plus durs : silhouette anguleuse (épaulière, cape), front dégagé. */
export const VAREN: Tenue4 = {...tete("varen", -0.0732), peau: CREME, iris: "#e8a030", cheveux: "#7e1a20", cheveux2: "#c4302a", coiffure: "animeVaren", taille: 1.03,
	habit: {type: "mesure", modele: "varen", c1: "#1d1719"}, epauliere: "#241c1f", capeCourte: "#9c1c24", capeDoublure: "#1d1719"};
/** Le Gardien du cristal (âgé, doux en apparence, inquiétant ; gris et violet, longue robe ; autorité). Cheveux blancs longs et lisses
 *  (`longsLisses`, coupe lisse : autre forme que les mèches anime d'Aurel) ; barbiche blanche taillée en pointe sous la bouche (âge) ; robe grise à
 *  plastron violet et cristal, jupe longue 3D, mantelet gris à galon violet (pas de col montant : il cachait la bouche), cape longue
 *  violet sombre ; œil 10 (violet, étoile = le cristal). Un peu plus grand (1,08). */
export const GARDIEN_CRISTAL: Tenue4 = {...tete("cristal", -0.0864), peau: "#f4dccc", iris: "#8a5ae0", cheveux: "#c8c8d8", cheveux2: "#e8e8f2", coiffure: "longsLisses", taille: 1.08,
	habit: {type: "mesure", modele: "cristal", c1: "#4c4a58"}, jupe: "#4c4a58",
	pelerine: "#3c3a48", galon: "#8a64c8", cape: "#2e2444", extraTete: React.createElement(Barbiche, {c: "#ecebf2", c2: "#b8b4c8"})};
/** La boulangère (village ; balai de la partie 1, garde Lina en partie 4) : peau brune, robe brique, grand tablier blanc,
 *  jupe longue 3D ; œil 28 (10 adouci) ; afro court. */
export const BOULANGERE: Tenue4 = {...tete("boulangere", -0.0713), peau: "#9a6444", iris: "#8a5ae0", cheveux: "#1e1a1c", coiffure: "afroCourt", taille: 1.02,
	habit: {type: "robe", c1: "#8a3e2c", tablier: "#f4efe6", graine: 2, tablierPlein: true, jupe: true}, jupe: "#8a3e2c", jupeTablier: "#f4efe6"};

// ---------------------------------------------------------------- figurants de rang (ouverture : gris F, bleu B, or S)
/** Mineur (rang F, gris) : tunique grise, ceinture de corde, pantalon gris foncé. */
export const mineur = (graine: number): Tenue4 => ({...figurant(300 + graine, {maison: "village", genre: "garcon"}), habit: {type: "mesure", modele: "mineur", c1: "#6a6a70"}});
/** Soldat (rang B, bleu) : mailles, tabard bleu bordé d'argent, casque ouvert. */
export const soldat = (graine: number): Tenue4 => ({...figurant(400 + graine, {maison: "village", genre: "garcon"}),
	habit: {type: "armure", c1: "#8f96a8", accent: "#c8d0dc", tabard: "#2c4f8c", tabardBord: "#c8d0dc"}, casque: "#a4acbc", casqueOuvert: true, plumet: "#2c4f8c", epauliere: "#a4acbc", epaulieres: true});
/** Garde royale (rang S, or) : même famille qu'Aurel garde en plus simple : cuirasse d'or peinte bordée ivoire (sans gravures), mailles,
 *  épaulières en lames, gorgerin, brassard, casque ouvert doré à plumet ivoire. */
export const gardeRoyal = (graine: number): Tenue4 => ({...figurant(500 + graine, {maison: "village", genre: "garcon"}),
	habit: {type: "mesure", modele: "gardeRoyale", c1: "#1c2442"}, epauliereLames: "#d6aa3e", epauliereLis: "#efe6d0", casque: "#d8b45a", casqueOuvert: true, plumet: "#efe6d0",
	extraBuste: React.createElement(Gorgerin, {lis: "#efe6d0"})});

/** Fiche : les nouveaux personnages, dans l'ordre de la planche [nom, légende, tenue]. */
export const TROUPE_DEUXIEME_VIE: [string, string, Tenue4][] = [
	["Kael", "héros · œil 14", KAEL], ["Kael roi", "flash-back", KAEL_ROI], ["Lina", "sœur, 10 ans · œil 27", LINA],
	["Aurel", "vent · œil 20", AUREL], ["Aurel garde", "flash-back", AUREL_GARDE], ["Varen", "feu · œil 15", VAREN],
	["Le Gardien", "cristal · œil 10", GARDIEN_CRISTAL], ["Boulangère", "village · œil 28", BOULANGERE],
];
