// Distribution de « Doomsday » (a49, Anime Cube, épisode unique, 20/12/2026 ; script : episodes/a49-doomsday/script.md).
// Un village d'anime, une famille propre à l'épisode (rien de Léo, papi, maman, Biscotte, ni de Milo, Côme, Kael, Lina, Sam, Pia…),
// et trois héros du film reconnaissables (décision de Sacha : les droits ne sont pas un sujet ici) : Thor, Hulk, Docteur Fatalis.
// Têtes transparentes `tete-<nom>-1` (copies de fig1) ; yeux dérivés par oeil_doux.py (+ iris_teinte.py), rangés À PART dans
// `yeuxDoomsday.json` (outils/yeux2/exporter_doomsday.py) et ajoutés ici à `YEUX5` à l'import : yeux5.json et Visage4.ts ne changent pas.
// Riku 71, la mère 72, le grand-père 73, le marchand de ramen 74, le chef 75, Thor 76, Hulk 77. Fatalis n'a pas de visage (masque).
import React from "react";
import {Perso4Props, Tenue4} from "./Perso4";
/** Tenue + objet tenu (les objets en main ne font pas partie de Tenue4). */
export type TenueDD = Tenue4 & Partial<Pick<Perso4Props, "objetD" | "objetG">>;
import {YEUX5} from "./Yeux5";
import {VISAGES_A_CHARGER} from "./Visage4";
import YEUX_DD from "./yeuxDoomsday.json";
import "./TenuesDoomsday";
import {VERT_HULK} from "./TenuesDoomsday";
import {TempesBlanches, Badge, Bequille, CapucheFatalis, ChaussureGeante, EcharpeBras, Hachimaki, Marteau, MasqueFatalis, PlatreBras, PlatrePied} from "./AccessoiresDoomsday";
import {CarteMembre} from "./ObjetsDoomsday";
import {Louche} from "./ObjetsDV2";
import {Barbe, Moustache, MoustacheGuidon} from "./AccessoiresVille";
import {Barbiche} from "./AccessoiresDeuxiemeVie";
import {Lunettes} from "./AccessoiresLutins";
import {VISAGE_PERSO} from "./VisageAnime";
import {R5} from "./Yeux5";
import {figurant} from "./Troupe4";

// ---- visages : yeux et têtes enregistrés à l'import (idempotent) ; Hulk : air bourru par défaut (paupières basses côté nez, gros
// sourcils froncés), penaud possible (`triste` garde ses sourcils relevés au milieu, épais)
for (const [nom, y] of Object.entries(YEUX_DD as Record<string, unknown>)) {
	if (!(YEUX5 as Record<string, unknown>)[nom]) (YEUX5 as Record<string, unknown>)[nom] = y;
	const img = `tete-${nom}-1`; if (!VISAGES_A_CHARGER.includes(img)) VISAGES_A_CHARGER.push(img);
}

if (!VISAGE_PERSO.hulk) VISAGE_PERSO.hulk = {sourcilEp: 2.1, expr: {
	neutre: {d: R5("neutre", {ferme: 0.3, pente: 0.28}), g: R5("neutre", {ferme: 0.3, pente: 0.28}), sourcil: {dy: 14, interieur: 30, exterieur: -10, courbe: -2}, bouche: "serre"},
	colere: {sourcil: {dy: 16, interieur: 52, exterieur: -22, courbe: -4}},
	triste: {sourcil: {dy: -6, interieur: -34, exterieur: 14, courbe: 0}},
}};
const h = React.createElement;
const tete = (nom: string, yeuxY: number) => ({visageImage: `tete-${nom}-1`, visageYeuxY: yeuxY, visageBoucheY: -0.05});
const CREME = "#fcdfd0";

/** Riku, 14 ans, narrateur, aucun pouvoir. Cheveux noirs-bruns en pointes relevées (`animeRiku`), sweat à capuche bleu ciel (capuche
 *  baissée), jogging gris, baskets ; œil 71 (brun chaud, rond). Taille 0,92. */
export const RIKU: Tenue4 = {...tete("riku", -0.0705), peau: CREME, iris: "#b0703a", cheveux: "#241a16", cheveux2: "#5a3a2a", coiffure: "animeRiku", taille: 0.92,
	habit: {type: "mesure", modele: "riku", c1: "#4f9ad6"}, capuche: "#4f9ad6", capeDoublure: "#3576b0"};
/** Riku avec son badge « VISITEUR » épinglé sur la poitrine (lignes 6, 7, 11, 12, 18). */
export const RIKU_BADGE: Tenue4 = {...RIKU, extraBuste: h(Badge)};

/** La mère de Riku : robe prune, grand tablier blanc (bavette peinte, bas en jupe 3D), chignon tiré brun, louche à la main droite ;
 *  œil 72 (brun-rouge, paupière un peu basse : autoritaire). */
export const MERE: Tenue4 = {...tete("mereriku", -0.0864), peau: "#f6d6c4", iris: "#9a3a24", cheveux: "#3a2418", cheveux2: "#5a3a26", coiffure: "chignonTire",
	habit: {type: "mesure", modele: "mereRiku", c1: "#7a3a52"}, jupe: "#7a3a52", jupeModele: "mereRiku", jupeLong: 0.82};
/** La louche de la mère, à passer en `objetD` (`angle` comme `Louche` de ObjetsDV2 : 25 = cuilleron devant ; −60 = brandie). */
export const loucheMere = (angle = 25, roule = 0) => h(Louche, {angle, roule, neuve: true});
/** La mère en tenue d'entraînement des Avengers (ligne 7) : survêtement bleu nuit à bandes rouge et blanche, « RECRUE » au dos,
 *  bandeau rouge noué ; elle garde sa louche. */
export const MERE_SPORT: Tenue4 = {...tete("mereriku", -0.0864), peau: "#f6d6c4", iris: "#9a3a24", cheveux: "#3a2418", cheveux2: "#5a3a26", coiffure: "chignonTire",
	habit: {type: "mesure", modele: "mereSport", c1: "#1f2e5a"}, extraTete: h(Hachimaki, {c: "#c81e24", r: 0.7, y: 0.4})};

/** Le grand-père : tout petit (taille 0,8), très vieux, calme absolu. Chauve, fines mèches blanches plaquées au-dessus des oreilles, petites lunettes
 *  rondes, barbiche blanche, kimono gris-bleu sous un haori sombre, hakama, chaussettes blanches et sandales de paille ; œil 73
 *  (gris, mi-clos, sans cils). */
export const GRAND_PERE: Tenue4 = {...tete("grandpere", -0.0695), peau: "#f0d2be", iris: "#8a8680", cheveux: "#e8e6e2", coiffure: "chauve", taille: 0.8,
	habit: {type: "mesure", modele: "grandPere", c1: "#2e3440"},
	extraTete: h(React.Fragment, null, h(TempesBlanches, {c: "#eeece8"}), h(Lunettes, {c: "#8a7a5a", y: -0.08, r: 0.18, ecart: 0.215}), h(Barbiche, {c: "#f2f0ec", c2: "#b8b4ae"}), h(Moustache, {c: "#eeece8", y: -0.26, large: 0.7}))};

/** Le marchand de ramen : jovial, chauve, bandeau blanc noué, moustache noire, veste de cuisinier blanche, tablier bleu marine
 *  « RAMEN » ; œil 74 (ambre, rond). Taille 1,05. */
export const RAMEN: Tenue4 = {...tete("ramen", -0.0677), peau: "#e8b894", iris: "#a87a40", cheveux: "#1a1410", coiffure: "chauve", taille: 1.05,
	habit: {type: "mesure", modele: "ramen", c1: "#f0ece2"}, joues: true,
	extraTete: h(React.Fragment, null, h(Hachimaki, {c: "#f4f0e6", y: 0.38}), h(MoustacheGuidon, {c: "#1a1410", large: 0.5, releve: 0.03, epais: 1.3}))};

/** Le chef du village : pompeux, cheveux gris plaqués en raie de côté, grosse moustache grise en guidon, haori noir aux blasons blancs,
 *  hakama rayé ; œil 75 (olive, paupière lourde). */
export const CHEF: Tenue4 = {...tete("chef", -0.0863), peau: "#f0cdb4", iris: "#8a7a3a", cheveux: "#a8a8b0", cheveux2: "#d0d0d6", coiffure: "raieCote", taille: 1.02,
	habit: {type: "mesure", modele: "chef", c1: "#1c1a20"},
	extraTete: h(MoustacheGuidon, {c: "#b8b8c0", large: 0.72, releve: 0.09, epais: 1.4})};
/** Le chef après le saut (ligne 4) : plâtre au bras droit (en écharpe) et à la jambe gauche, béquille sous le bras gauche. Pose
 *  conseillée : `brasD: [40, -20, 95, 80]` (avant-bras plié devant la poitrine), `brasG` le long du corps. */
export const CHEF_PLATRE: Tenue4 = {...CHEF, extraMainD: h(PlatreBras), extraPiedG: h(PlatrePied), extraBuste: h(EcharpeBras)};
export const bequilleChef = () => h(Bequille, {long: 2.15});

/** Thor : grand (1,15), blond doré aux cheveux longs (`animeThor`, volume contenu), barbe blonde courte, armure noire aux six disques d'argent, bras nus et brassards
 *  d'argent, longue cape rouge ; œil 76 (bleu). Le marteau se tient en `objetD` (`marteauThor()`). */
export const THOR: Tenue4 = {...tete("thor", -0.0796), peau: "#f6d4bc", iris: "#3a8ad8", cheveux: "#b8a070", cheveux2: "#ccb688", coiffure: "animeThor", taille: 1.15,
	habit: {type: "mesure", modele: "thor", c1: "#2a2a30"}, cape: "#b01c22",
	extraTete: h(Barbe, {c: "#c4a666", c2: "#9a8452", longueur: 0.4})};
/** Mjolnir à la main (`angle` −90 = tête en bas le long du bras qui pend ; 0 = tête devant ; 90 = levé si le bras est levé). */
export const marteauThor = (angle = -90, lueur = 0, t = 0) => h(Marteau, {angle, lueur, t});
/** Thor qui tend la carte de membre (ligne 18) : main droite. */
export const THOR_CARTE: Tenue4 = {...THOR, extraMainD: h(CarteMembre)};

/** Hulk : immense (taille 1,75 : `Perso4` agrandi, pas un bloc), peau verte musclée, cheveux noirs courts en épis (`animeHulk`), œil 78 lourd (paupière basse, sans cils), gros sourcils froncés au neutre, pantalon violet déchiré
 *  au mollet, baskets géantes (`HULK` les porte ; `HULK_PIEDS_NUS` les a retirées : voir `ChaussureGeante` posée au sol) ; œil 77 (vert). */
export const HULK: Tenue4 = {...tete("hulk", -0.0983), peau: VERT_HULK, iris: "#3c943a", cheveux: "#141a12", coiffure: "animeHulk", taille: 1.75,
	habit: {type: "mesure", modele: "hulk", c1: VERT_HULK},
	extraPiedD: h(ChaussureGeante, {cote: -1}), extraPiedG: h(ChaussureGeante, {cote: 1})};
export const HULK_PIEDS_NUS: Tenue4 = {...HULK, extraPiedD: undefined, extraPiedG: undefined};
/** Hulk qui retire sa basket droite (ligne 5) : la gauche est encore au pied ; la droite est dans sa main gauche. */
export const HULK_DECHAUSSE: Tenue4 = {...HULK, extraPiedD: undefined, extraMainG: h("group", {position: [0, -0.5, 0.2], rotation: [Math.PI / 2, 0, 0], scale: 0.9}, h(ChaussureGeante, {cote: -1}))};

/** Docteur Fatalis : 1,2 fois un adulte, casque-masque d'acier (aucun visage : `visageNu`), capuche et longue cape vertes, armure
 *  d'acier sombre sur tunique verte, ceinture à boucle d'or, gantelets. `yeux` 0…1 = lueur verte des fentes. */
export const fatalis = (t = 0, o: {yeux?: number; capuche?: boolean; cape?: boolean} = {}): Tenue4 => ({peau: "#9aa1aa", cheveux: "#000000", coiffure: "chauve", visageNu: true, taille: 1.2,
	habit: {type: "mesure", modele: "fatalis", c1: "#2a5a32", gant: "#5a6068"}, cape: o.cape === false ? undefined : "#245030",
	extraTete: h(React.Fragment, null, h(MasqueFatalis, {yeux: o.yeux ?? 0.7, t}), o.capuche === false ? null : h(CapucheFatalis, {c: "#245030"}))});
export const FATALIS = fatalis(0);
/** Fatalis à table (ligne 19) : sans cape ni capuche (posées sur la chaise), de dos on voit le casque d'acier. */
export const FATALIS_TABLE = fatalis(0, {cape: false, capuche: false, yeux: 0.4});
/** Fatalis qui tient le marteau (ligne 10, 16). */
export const fatalisMarteau = (t = 0, angle = -90): TenueDD => ({...fatalis(t), objetD: marteauThor(angle)});

/** Villageois de la file d'audition (tuniques et robes de village de Troupe4, peaux variées). */
export const villageois = (g: number) => figurant(900 + g * 7, {maison: "village"});

/** Fiche : les nouveaux personnages, dans l'ordre de la planche [nom, légende, tenue]. */
export const TROUPE_DOOMSDAY: [string, string, TenueDD][] = [
	["Riku", "narrateur · œil 71", RIKU_BADGE], ["La mère", "louche · œil 72", {...MERE, objetD: loucheMere()}], ["Mère (entraînement)", "survêtement · œil 72", {...MERE_SPORT, objetD: loucheMere()}],
	["Grand-père", "calme · œil 73", GRAND_PERE], ["Marchand de ramen", "nouilles · œil 74", RAMEN], ["Chef du village", "œil 75", CHEF], ["Chef plâtré", "béquille", {...CHEF_PLATRE, objetG: bequilleChef()}],
	["Thor", "marteau · œil 76", {...THOR, objetD: marteauThor()}], ["Hulk", "géant · œil 77", HULK], ["Fatalis", "masque · capuche", FATALIS], ["Fatalis à table", "sans cape", FATALIS_TABLE],
];
