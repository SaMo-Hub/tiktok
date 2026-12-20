// Distribution de la série « La lanterne noire » (style t4, 15/12/2026). Personnages originaux.
import {Tenue4} from "./Perso4";
import {MAISONS, Maison} from "./Tenues4";
import {Coif} from "./Cheveux4";
import {alea} from "./Tex4";

export const MILO: Tenue4 = {formeOeil: "video", visageImage: "tete-milo-5", visageYeuxY: -0.085, visageBoucheY: -0.05, peau: "#fcdfd0", iris: "#4f9a62", cheveux: "#a86a22", coiffure: "meches",
	habit: {type: "signature", perso: "paysan", c1: "#7d6c4c"}, echarpe: "#2f7f86"};
/** Milo à l'académie de magie : uniforme d'école bleu et or (comme le héros de la référence et les autres élèves). */
export const MILO_MAGE: Tenue4 = {...MILO, echarpe: undefined, habit: {type: "signature", perso: "academie", c1: "#27247a"}, col: "#27247a", colDoublure: "#f5c518", colLisere: "#f5c518", pelerine: "#27247a", galon: "#f5c518", fermoir: "#eeeaf4", fermoirChaine: "#f5c518", capeCourte: "#f0bc1c", capeDoublure: "#c8920e"};
/** Tenue de mage de combat (invention, gardée de côté). */
export const MILO_COMBAT: Tenue4 = {...MILO, habit: {type: "signature", perso: "mage", c1: "#26304e"}, epauliere: "#5a3a22", capeCourte: "#1f2640", capeDoublure: "#7a1f2e", capuche: "#1f2640", sacoches: "#5a3a22"};
export const MILO_ECOLE: Tenue4 = {...MILO, habit: {type: "uniforme", c1: "#7a1f2e", accent: "#e8b93c", embleme: "lune"}, col: "#7a1f2e"};
export const COME: Tenue4 = {formeOeil: "feroce", visageImage: "tete-come-5", visageYeuxY: -0.07, visageBoucheY: -0.05, peau: "#fbd6c8", iris: "#e01f2c", cheveux: "#f9dcae", cheveux2: "#f2c2b4", coiffure: "anime",
	habit: {type: "signature", perso: "rival", c1: "#2a2440"}, col: "#141020", colDoublure: "#b3202e",
	// mantelet de Milo recoloré (prune-marine, galon rouge) ; fermoir doré (deux boules d'or + chaînette) à la place de l'étole de fourrure
	pelerine: "#2a2440", galon: "#b3202e", fermoir: "#f2c248", fermoirChaine: "#f6cc5a", fermoirOr: true};
export const MERE: Tenue4 = {peau: "#f6d2bc", iris: "#6a4a2e", cheveux: "#6a4426", cheveux2: "#c9a27a", coiffure: "chignon", joues: true,
	habit: {type: "robe", c1: "#3f6a52", tablier: "#e6dcc6", graine: 2}};
export const DIRECTRICE: Tenue4 = {peau: "#e9c3a4", iris: "#7a5ac8", cheveux: "#d9d6e4", cheveux2: "#ffffff", coiffure: "longue",
	habit: {type: "mage", c1: "#4a2a7a", accent: "#e8b93c"}, chapeau: "#3a2062", taille: 1.08};
export const GARDE: Tenue4 = {peau: "#e8bf9c", cheveux: "#333", coiffure: "court", habit: {type: "armure", c1: "#8f96a8", accent: "#e8b93c"}, casque: "#9aa2b4", plumet: "#b3202a"};
const eleve = (peau: string, cheveux: string, coiffure: Tenue4["coiffure"], c1: string, accent: string, embleme: any, iris = "#5b6f9c", cheveux2?: string): Tenue4 =>
	({peau, iris, cheveux, cheveux2, coiffure, habit: {type: "uniforme", c1, accent, embleme}, col: c1});
export const ELEVES: Tenue4[] = [
	eleve("#c88a62", "#1e1a22", "boucles", "#b3202a", "#f0c040", "flamme", "#7a4a2a"),
	eleve("#f1cfae", "#7a3a22", "longue", "#1f6a3a", "#e6d27a", "feuille", "#3f8a4a", "#c9804a"),
	eleve("#8a5a3c", "#15131a", "carre", "#23348c", "#e8e8f4", "goutte", "#3a2a1a"),
	eleve("#f4d6bb", "#d8c06a", "court", "#6a2a9a", "#f0c040", "eclair", "#8a5ac8"),
	eleve("#e9bf98", "#3a2a22", "meches", "#b3202a", "#f0c040", "flamme", "#5a3a2a"),
	eleve("#f1cfae", "#a8421c", "chignon", "#23348c", "#e8e8f4", "goutte", "#4a7ac8"),
];

/** Personnage d'essai (visage « grands yeux ») : fille aux cheveux longs violets à mèches roses. */
export const LUNE: Tenue4 = {peau: "#fbe4d8", iris: "#a44be8", cheveux: "#4a2ab0", cheveux2: "#ff5fb4", coiffure: "longue", joues: true,
	habit: {type: "robe", c1: "#e8b93c", tablier: "#fff4d0", graine: 3}};

// ================================================================ TROUPE DU 16/12/2026 (« La flamme blanche »)
// Même uniforme d'académie pour tous les élèves (coupe de MILO_MAGE : mantelet, col, cravate peinte, cape, ceinture, manches à grains),
// seules les couleurs de la maison changent (MAISONS, Tenues4.ts). Visages : têtes de Sacha dans Figma (« Têtes troupe t4 », 507:129),
// un œil différent par personnage ; `visageYeuxY` aligne les yeux sur Milo et Côme (mesuré sur chaque export).
type Uni = {cape: string; capeD: string; fermoir: string; chaine: string; or?: boolean};
const UNI: Record<Maison, Uni> = {
	lumiere: {cape: "#f0bc1c", capeD: "#c8920e", fermoir: "#eeeaf4", chaine: "#f5c518"},
	feu: {cape: "#a8202a", capeD: "#4a0c14", fermoir: "#f2c248", chaine: "#f6cc5a", or: true},
	eau: {cape: "#2a8fbe", capeD: "#16507a", fermoir: "#e6eef6", chaine: "#c6d3e0"},
	terre: {cape: "#b47c26", capeD: "#5e3e12", fermoir: "#e8dcb8", chaine: "#c98f2c"},
	foudre: {cape: "#9a3cc4", capeD: "#e2cc58", fermoir: "#f6eec0", chaine: "#f4e27a"},
	air: {cape: "#8ccfc6", capeD: "#f2f6f4", fermoir: "#ffffff", chaine: "#f2f5f2"},
};
/** Uniforme d'académie d'une maison (pièces peintes + pièces 3D aux couleurs de la maison). */
export const uniforme = (m: Maison): Partial<Tenue4> => {
	const P = MAISONS[m], U = UNI[m];
	return {habit: {type: "signature", perso: "academie", c1: P.base, maison: m}, col: P.base, colDoublure: P.accent, colLisere: P.accent, pelerine: P.base, galon: P.accent,
		fermoir: U.fermoir, fermoirChaine: U.chaine, fermoirOr: U.or, capeCourte: U.cape, capeDoublure: U.capeD};
};
const tete = (nom: string, yeuxY: number) => ({visageImage: nom, visageYeuxY: yeuxY, visageBoucheY: -0.05});

/** Naïa — eau. Élève calme et brillante ; bleu profond, argent, cape cyan ; œil 03 (bleu) ; carré long, frange balayée, bleu nuit. */
export const NAIA: Tenue4 = {...tete("tete-naia-2", -0.084), peau: "#fcdfd0", iris: "#3a8ad8", cheveux: "#27395c", coiffure: "animeNaia", ...uniforme("eau")} as Tenue4;
/** Bastien — terre. Costaud, lent à parler ; vert mousse et ocre ; œil 23 (ambre) ; courte et drue, brun presque noir. */
export const BASTIEN: Tenue4 = {...tete("tete-bastien-2", -0.063), peau: "#fcdfd0", iris: "#d89a2a", cheveux: "#2e231d", coiffure: "animeBastien", taille: 1.06, ...uniforme("terre")} as Tenue4;
/** Zéphine — foudre. Rapide, provocante ; violet et jaune pâle, cape violette ; œil 04 (violet) ; queue de cheval haute, rose framboise. */
export const ZEPHINE: Tenue4 = {...tete("tete-zephine-2", -0.083), peau: "#fcdfd0", iris: "#9a4ae0", cheveux: "#b0407a", coiffure: "animeZephine", ...uniforme("foudre")} as Tenue4;
/** Elio — air. Rêveur, plus jeune (un peu plus petit) ; turquoise pâle et blanc ; œil 09 (cyan) ; coupe ronde et douce, roux cuivré. */
export const ELIO: Tenue4 = {...tete("tete-elio-2", -0.056), peau: "#fcdfd0", iris: "#3ab8d8", cheveux: "#c05a2c", coiffure: "animeElio", taille: 0.93, ...uniforme("air")} as Tenue4;
/** La mère de Milo — villageoise, sans pouvoir. Robe simple, jupe longue en 3D jusqu'aux chevilles (montée sur le bassin) et tablier par-dessus ;
 *  œil 21 (lavande, doux) ; chignon bas, brun chaud. */
export const MERE4: Tenue4 = {...tete("tete-mere-2", -0.067), peau: "#f8dacb", iris: "#8a7ad0", cheveux: "#74482a", coiffure: "animeMere",
	habit: {type: "robe", c1: "#566273", tablier: "#e4dac4", graine: 5, jupe: true}, jupe: "#566273", jupeTablier: "#e4dac4"};
/** La directrice — autorité de l'académie. Robe longue indigo et or, col haut, mantelet, cape ; œil 16 (paupière lourde, plus dur) ; argent, chignon haut. */
export const DIRECTRICE4: Tenue4 = {...tete("tete-directrice-2", -0.076), peau: "#f6d6c4", iris: "#8a8aa0", cheveux: "#c9c6d2", coiffure: "animeDirectrice", taille: 1.08,
	habit: {type: "mage", c1: "#211d5c", accent: "#e8b93c"}, col: "#211d5c", colDoublure: "#e8b93c", colLisere: "#e8b93c", pelerine: "#211d5c", galon: "#e8b93c",
	fermoir: "#f2c248", fermoirChaine: "#f6cc5a", fermoirOr: true, capeCourte: "#211d5c", capeDoublure: "#b8902a"};
/** Gardes de l'académie : cotte de mailles unie, spalières (épaulières d'acier aux deux bras), brassards et genouillères peints, tabard indigo
 *  à galon d'or et étoile, casque ouvert à plumet ; œil 01 (gris) et 05 (jaune). Armure sobre depuis le 16/12/2026 (anneaux rejetés). */
export const GARDE4_A: Tenue4 = {...tete("tete-garde1-2", -0.084), peau: "#e2b48c", cheveux: "#3a2a22", coiffure: "court",
	habit: {type: "armure", c1: "#8f96a8", accent: "#e8b93c", tabard: "#27247a", tabardBord: "#e8b93c"}, casque: "#b4bccc", casqueOuvert: true, plumet: "#27247a", epauliere: "#aab2c4", epaulieres: true};
export const GARDE4_B: Tenue4 = {...tete("tete-garde2-2", -0.083), peau: "#8a5a3c", cheveux: "#1c1816", coiffure: "court",
	habit: {type: "armure", c1: "#8f96a8", accent: "#e8b93c", tabard: "#27247a", tabardBord: "#e8b93c"}, casque: "#b4bccc", casqueOuvert: true, plumet: "#e8b93c", epauliere: "#aab2c4", epaulieres: true};

// ---------------------------------------------------------------- figurants
/** Têtes de figurants (transparentes : la peau vient de `peau`) et leur décalage d'yeux. Yeux 02, 24, 07, 08, 11, 17, 25. */
export const TETES_FIGURANTS: [string, number][] = [["tete-fig1-2", -0.052], ["tete-fig2-2", -0.037], ["tete-fig3-2", -0.082], ["tete-fig4-2", -0.055], ["tete-fig5-2", -0.075], ["tete-fig6-2", -0.051], ["tete-fig7-2", -0.062]];
/** Peaux des figurants (les principaux restent crème). */
export const PEAUX_FIGURANTS = ["#f8dccb", "#f1cfae", "#e6b892", "#d29a72", "#b07650", "#8a5a3c", "#6a4330"];
const TEINTES_FIG = ["#1e1a1c", "#3a2a20", "#5a3a22", "#7a4a24", "#a8642a", "#c8a060", "#2a3550", "#6a2a1e", "#4a3a3a"];
const COUPES_FIG: Coif[] = ["court", "meches", "pics", "boucles", "carre", "chignon"];
const VILLAGE_HAUT = ["#6a5a3c", "#5a6a4a", "#7a4a2e", "#4a5a6a", "#7a6a52"];
const VILLAGE_ROBE = ["#6a3a3a", "#3f6a52", "#4f5d6e", "#7a6040"];
/** Maisons qui ont des élèves (la lumière est vide depuis mille ans). */
export const MAISONS_ELEVES: Maison[] = ["feu", "eau", "terre", "foudre", "air"];
/** Coupes de figurants (16/12/2026, retour de Sacha : trop de coupes de Côme). Garçons à peau claire : 3 coupes lisses (+ `bol` 1 fois
 *  sur 30) ; peaux foncées : afro court ; filles : 3 coupes. */
// retours de Sacha (16/12/2026) : `courtNet` remplacée par `raieMilieu`, `fonduTexture` retirée, `bol` très rare (≈ 1 sur 30)
export const COUPES_GARCONS: Coif[] = ["raieCote", "raieMilieu", "miLongs"];
export const COUPES_TEXTUREES: Coif[] = ["afroCourt"];
// les anciennes `longue` et `chignon` (mèches à facettes striées) font des dreadlocks à distance : retirées du tirage
export const COUPES_FILLES: Coif[] = ["longsLisses", "couettes", "carreFrange"];
const TEINTES_FONCEES = ["#1e1a1c", "#2a2020", "#3a2a20"];
/** Figurant reproductible : même `graine` = même personnage. `maison` impose l'uniforme d'une maison ou les habits de village ;
 *  sans elle, tirage entre les cinq maisons et le village. Tire peau, tête (œil), coiffure et sa teinte. `genre` (facultatif) :
 *  sinon une robe de village fait une fille, une tunique un garçon, et un élève est tiré à pile ou face. `coiffure` force une coupe.
 *  Coupe : peau foncée (4 teintes les plus sombres de `PEAUX_FIGURANTS`) → afro court 3 fois sur 4 (fille : une fois sur 2),
 *  sinon une coupe de son genre ; garçon : `bol` 1 fois sur 30, sinon une des 3 coupes lisses ; fille : `COUPES_FILLES` ; peau foncée : cheveux toujours foncés. Les tirages de peau, tête,
 *  maison et habit n'ont pas changé (même suite de `r`) ; le genre et la coupe ont leur propre suite (`r2`). */
export const figurant = (graine: number, o: {maison?: Maison | "village"; genre?: "garcon" | "fille"; coiffure?: Coif} = {}): Tenue4 => {
	const r = alea(7919 + graine * 104729), r2 = alea(31337 + graine * 7727);
	const tire = <T,>(l: T[], g = r): T => l[Math.floor(g() * l.length) % l.length];
	const m = o.maison ?? tire<Maison | "village">([...MAISONS_ELEVES, "village"]);
	const [img, dy] = tire(TETES_FIGURANTS), peau = tire(PEAUX_FIGURANTS);
	tire(COUPES_FIG); // ancienne coupe : tirage gardé pour ne pas décaler la suite
	let cheveux = tire(TEINTES_FIG);
	const robe = m === "village" ? r() >= 0.5 : false;
	const genre = o.genre ?? (m === "village" ? (robe ? "fille" : "garcon") : (r2() < 0.5 ? "fille" : "garcon"));
	const fonce = PEAUX_FIGURANTS.indexOf(peau) >= 3;
	let coiffure: Coif;
	if (fonce && (genre === "garcon" ? r2() < 0.75 : r2() < 0.5)) coiffure = "afroCourt";
	else if (genre === "garcon") coiffure = r2() < 1 / 30 ? "bol" : tire(COUPES_GARCONS, r2);
	else coiffure = tire(COUPES_FILLES, r2);
	if (o.coiffure) coiffure = o.coiffure;
	if (fonce) cheveux = tire(TEINTES_FONCEES, r2);
	const base = {...tete(img, dy), peau, cheveux, coiffure};
	if (m !== "village") return {...base, ...uniforme(m)} as Tenue4;
	return !robe ? {...base, habit: {type: "tunique", c1: tire(VILLAGE_HAUT), graine: graine % 5}}
		: {...base, habit: {type: "robe", c1: tire(VILLAGE_ROBE), tablier: tire(["#e6dcc6", "#d8ccb0", "#ece4d2"]), graine: graine % 5, tablierPlein: true}};
};
