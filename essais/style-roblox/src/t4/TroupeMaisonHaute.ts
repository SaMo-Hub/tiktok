// Distribution de « La maison la plus haute » (v19, ville-absurde, 22/12/2026 ; plan : `episodes/v19-maison-haute-p1/plan-fabrication.md`).
// Visages NOUVEAUX par la chaîne des têtes : têtes `tete-<nom>-1` = copies de tete-fig1-2, yeux 161 à 163 dérivés par oeil_doux.py
// (+ iris_teinte.py), rangés À PART dans `yeuxMaisonHaute.json` (outils/yeux2/exporter_maison_haute.py) et ajoutés à `YEUX5` à l'import :
// yeux5.json ne change pas. Jamais l'œil de Léo, Nina, Lune, Lou, Céleste ni d'un héros d'Anime Cube.
//  - `LEO_BAS` : Léo, même tête, même œil 15, même coiffure que `TroupeVille.LEO`, en tenue « d'en bas » (sweat gris chiné, pièce bleue au
//    coude, jean, baskets blanches propres) ; sans cartable ;
//  - `SAMI` (12 ans, meilleur pote de Léo, RÉCURRENT possible de la chaîne : réutiliser tel quel) : œil 161 (rond, grand ouvert, sans cils,
//    iris brun chaud), peau brun moyen, cheveux noirs courts frisés (`fonduTexture`), gros sourcils (`VISAGE_PERSO.mhsami`), polo bleu ciel à col
//    blanc, short beige, baskets neuves blanc et or, montre dorée à la main gauche, petit sac à dos bleu avec porte-clés dinosaure vert ;
//  - `VIGILE` (~35 ans, taille 1,15) : œil 162 (gris acier, caché derrière des LUNETTES NOIRES posées sur les yeux), crâne rasé, tête carrée,
//    costume noir, chemise blanche, cravate noire peinte, oreillette ;
//  - `MILLIARDAIRE` (~55 ans) : œil 163 (bleu glacier), cheveux gris plaqués, fine moustache grise SOUS le nez, peignoir doré à col châle et
//    ceinture ; `MILLIARDAIRE_COUPE` = avec la coupe de verre dans la main droite ;
//  - `enfantRiche(g)` : uniforme bleu marine à écusson doré (garçon pantalon gris / fille jupe plissée), cartable neuf, tête et peau de figurant ;
//  - `habitantBas(g, o)` / `HABITANTS_BAS` (8) / `foule(n, g0)` : habitants d'en bas, tenues propres aux couleurs franches, 7 teintes de peau ;
//    `BALAYEUSE`, `VIEUX_BIDON`, `MERE_BALCON`, `ENFANT_BALCON` : figurants nommés des plans 2a et 3a.
import React from "react";
import {Angles4, Tenue4} from "./Perso4";
import {PEAUX_FIGURANTS, figurant} from "./Troupe4";
import {YEUX5} from "./Yeux5";
import {VISAGES_A_CHARGER} from "./Visage4";
import {VISAGE_PERSO} from "./VisageAnime";
import YEUX_MH from "./yeuxMaisonHaute.json";
import {alea} from "./Tex4";
import {LEO} from "./TroupeVille";
import {Cartable, MoustacheGuidon} from "./AccessoiresVille";
import {LunettesNoires, MontreDoree, Oreillette, SacADosSami} from "./AccessoiresMaisonHaute";
import {CoupeVerre} from "../../../../bibliotheque/three/objets/ObjetsHauteur";
import {HAUTS_BAS, BAS_BAS, moHabitant, moSami, moUniforme, moUniformeF} from "./TenuesMaisonHaute";
import "./TenuesMaisonHaute";

const h = React.createElement;
const F = React.Fragment;
// ---- visages : yeux et têtes enregistrés à l'import (idempotent)
const Y = YEUX5 as Record<string, unknown>;
for (const [nom, y] of Object.entries(YEUX_MH as Record<string, unknown>)) {
	if (!Y[nom]) Y[nom] = y;
	const img = `tete-${nom}-1`; if (!VISAGES_A_CHARGER.includes(img)) VISAGES_A_CHARGER.push(img);
}
const BROW = {dy: -6, interieur: -4, exterieur: 0, courbe: 4};
VISAGE_PERSO.mhsami = {sourcilEp: 2.2, bouche: 1.1, pupille: 1, expr: {neutre: {sourcil: BROW}, sourire: {sourcil: {...BROW, dy: -10}}, calme: {sourcil: BROW}}};
VISAGE_PERSO.mhvigile = {bouche: 1.0};
VISAGE_PERSO.mhmilliardaire = {sourcilEp: 1.2, sourcilC: "#c8ccd4"};
const tete = (nom: string, yeuxY: number) => ({visageImage: `tete-${nom}-1`, visageYeuxY: yeuxY, visageBoucheY: -0.05});
/** Tenue + objets tenus (les objets en main ne font pas partie de Tenue4). */
export type TenueMH = Tenue4 & Partial<Pick<import("./Perso4").Perso4Props, "objetD" | "objetG">>;

// ---------------------------------------------------------------- Léo d'en bas
export const LEO_BAS: Tenue4 = {...LEO, habit: {type: "mesure", modele: "moLeo", c1: "#a9afb8", semelle: "#c9ccd2"}, echarpe: undefined, extraBuste: undefined};

// ---------------------------------------------------------------- Sami
export const PEAU_SAMI = "#a9774c";
export const SAMI: Tenue4 = {...tete("mhsami", -0.0573), peau: PEAU_SAMI, iris: "#6a3e1e", cheveux: "#17110e", cheveux2: "#2a1e18", coiffure: "fonduTexture",
	habit: {type: "mesure", modele: moSami(PEAU_SAMI), c1: "#8dc8f0", semelle: "#f2efe6"}, extraBuste: h(SacADosSami, {}), extraMainG: h(MontreDoree, {cote: 1})};
/** Sami en grand coucou (bras gauche levé qui salue, l'autre qui pend) : `t` en s fait onduler la main ; à passer en `a` de `PersoVif4`. */
export const poseCoucou = (t: number, cote: 1 | -1 = -1): Angles4 => {
	const bras: [number, number, number, number, number, number] = [152, 26, 22 + 26 * Math.sin(t * 9), 0, 14 * Math.sin(t * 9), 0];
	return {[cote > 0 ? "brasG" : "brasD"]: bras, cou: [-4, 0, 6 * cote], taille: [0, 0, 6 * cote]} as Angles4;
};

// ---------------------------------------------------------------- le vigile
export const VIGILE: Tenue4 = {...tete("mhvigile", -0.0781), peau: "#c8966f", iris: "#8a8d92", cheveux: "#2a2220", coiffure: "chauve", taille: 1.15, teteCarree: 0.55,
	habit: {type: "mesure", modele: "moVigile", c1: "#17181d"}, extraTete: h(F, null, h(LunettesNoires, {}), h(Oreillette, {cote: 1}))};

/** Le vigile dont les verres reflètent une petite silhouette de Léo (très gros plan 14b). */
export const VIGILE_REFLET: Tenue4 = {...VIGILE, extraTete: h(F, null, h(LunettesNoires, {leo: true}), h(Oreillette, {cote: 1}))};

// ---------------------------------------------------------------- le milliardaire de l'espace
export const MILLIARDAIRE: Tenue4 = {...tete("mhmilliardaire", -0.0674), peau: "#d8a47c", iris: "#8ab4c8", cheveux: "#8d939e", cheveux2: "#a8aeb8", coiffure: "raieMilieu", taille: 1.02,
	habit: {type: "mesure", modele: "moPeignoir", c1: "#d9ae45"}, jupe: "#d9ae45", jupeModele: "moPeignoir", jupeLong: 0.9,
	extraTete: h(MoustacheGuidon, {c: "#7d838e", y: -0.315, large: 0.34, releve: 0.03, epais: 1.0})};
/** Le milliardaire avec la coupe de verre dans la main droite (à passer en `objetD`) ; `niveau` 0…1 = contenu. */
export const MILLIARDAIRE_COUPE = (niveau = 0.8): TenueMH => ({...MILLIARDAIRE, objetD: h(CoupeVerre, {niveau, s: 0.9})});

// ---------------------------------------------------------------- enfants riches en uniforme
const CARTABLES = ["#a8262e", "#c8872a", "#2a7a6a", "#7a2a8a"];
/** Enfant riche (graine 0, 1, 2…) : uniforme chic bleu marine à écusson doré, cartable neuf (couleur selon la graine) ; peau, tête et cheveux de figurant. `genre` : garçon (pantalon gris) ou fille (jupe plissée). */
export const enfantRiche = (graine: number, genre: "garcon" | "fille" = graine % 2 ? "fille" : "garcon"): Tenue4 => {
	const b = figurant(300 + graine, {maison: "village", genre});
	const idx = [0, 2, 4, 1, 5, 3][graine % 6], peau = PEAUX_FIGURANTS[idx], fonce = idx >= 3;
	const fille = genre === "fille";
	const t = {...b, peau, cheveux: fonce ? "#1e1a1c" : b.cheveux, extraBuste: h(Cartable, {c: CARTABLES[graine % CARTABLES.length]}),
		habit: {type: "mesure" as const, modele: fille ? moUniformeF(peau) : moUniforme(peau), c1: "#1c2a58"}} as Tenue4;
	return fille ? {...t, jupe: "#1f2d5e", jupeModele: "moJupeEcole", jupeLong: 0.5} : t;
};
export const ENFANTS_RICHES: Tenue4[] = [enfantRiche(0, "garcon"), enfantRiche(1, "fille"), enfantRiche(2, "garcon"), enfantRiche(3, "fille")];

// ---------------------------------------------------------------- habitants d'en bas, foule
/** Habitant d'en bas : tête et coupe d'un figurant, peau choisie (`peau` = indice 0…6 dans `PEAUX_FIGURANTS`, sinon tirée), tenue propre (haut de couleur franche, chemise claire, pantalon sombre, ou robe à tablier). */
export const habitantBas = (graine: number, o: {genre?: "garcon" | "fille"; peau?: number; vieux?: boolean} = {}): Tenue4 => {
	const b = figurant(graine, {maison: "village", genre: o.genre});
	const r = alea(5003 + graine * 71), tire = <T,>(l: T[]): T => l[Math.floor(r() * l.length) % l.length];
	const idx = o.peau ?? graine % PEAUX_FIGURANTS.length, peau = PEAUX_FIGURANTS[idx], fonce = idx >= 3;
	const c1 = tire(HAUTS_BAS);
	const bas = tire(BAS_BAS), habit = {type: "mesure" as const, modele: moHabitant(c1, bas, peau, r() < 0.3), c1};
	return {...b, peau, habit, cheveux: o.vieux ? "#d8d8dc" : fonce ? tire(["#1e1a1c", "#2a2020", "#3a2a20"]) : b.cheveux} as Tenue4;
};
export const HABITANTS_BAS: Tenue4[] = [habitantBas(1, {peau: 1}), habitantBas(2, {peau: 4}), habitantBas(3, {peau: 0}), habitantBas(4, {peau: 5}),
	habitantBas(5, {peau: 2}), habitantBas(6, {peau: 6}), habitantBas(7, {peau: 3}), habitantBas(8, {peau: 1})];
/** Figurants nommés : la balayeuse (2a), le vieux sur son bidon (2a), la mère qui arrose et son enfant au balcon (3a). */
export const BALAYEUSE = habitantBas(21, {genre: "fille", peau: 3});
export const VIEUX_BIDON: Tenue4 = {...habitantBas(22, {genre: "garcon", peau: 2, vieux: true}), coiffure: "courtNet", taille: 0.97};
export const MERE_BALCON = habitantBas(23, {genre: "fille", peau: 1});
export const ENFANT_BALCON: Tenue4 = {...habitantBas(24, {genre: "garcon", peau: 4}), taille: 0.78};
/** Foule de figurants variés (habitants d'en bas, peaux et couleurs mêlées) : `n` tenues, même graine de départ = même foule. */
export const foule = (n: number, g0 = 100): Tenue4[] => Array.from({length: n}, (_, i) => habitantBas(g0 + i, {genre: i % 2 ? "fille" : "garcon", peau: (i * 3 + g0) % PEAUX_FIGURANTS.length}));

// ---------------------------------------------------------------- planches
/** Expressions par personnage : [libellé du plan, `Expr` t4]. */
export const EXPR_LEO: [string, string][] = [["neutre", "neutre"], ["sourire", "sourire"], ["blasé", "soupir"], ["gêné", "gene"], ["surpris", "surpris"], ["choqué", "choque"], ["émerveillé", "tendre"]];
export const EXPR_SAMI: [string, string][] = [["sourire", "sourire"], ["rire", "rire"], ["coucou", "joie"], ["gêné", "gene"]];
export const EXPR_VIGILE: [string, string][] = [["froid", "neutre"], ["mépris", "mepris"]];
export const EXPR_MILLIARDAIRE: [string, string][] = [["content", "sourire"], ["choqué", "choque"]];
export const PERSOS_MH: [string, Tenue4, [string, string][]][] = [["LEO_BAS", LEO_BAS, EXPR_LEO], ["SAMI · œil 161", SAMI, EXPR_SAMI], ["VIGILE · œil 162", VIGILE, EXPR_VIGILE], ["MILLIARDAIRE · œil 163", MILLIARDAIRE, EXPR_MILLIARDAIRE]];
