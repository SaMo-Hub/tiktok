// Distribution de « Doomsday » partie 1 (a50, Anime Cube, 20/12/2026 ; script : episodes/a50-doomsday-p1/script.md).
// Thor et Fatalis viennent de a49 (`TroupeDoomsday.ts`, réutilisés tels quels) ; ici les nouveaux héros, reconnaissables au premier
// coup d'œil (décision de Sacha : les droits ne sont pas un sujet ici) et Fatalis démasqué (le visage de Tony Stark).
// Têtes transparentes `tete-<nom>-1` (copies de fig1) ; yeux dérivés par oeil_doux.py (+ iris_teinte.py), rangés À PART dans
// `yeuxDoomsdayP1.json` (outils/yeux2/exporter_doomsday_p1.py) et ajoutés à `YEUX5` à l'import : yeux5.json et Visage4.ts intacts.
// Œils : Captain 81 (dérivé de 03, bleu), Strange 82, Reed 84, Sue 85, Johnny 86, Ben 87, Peter 88, Tony 89 (90 = le même, iris vert). Black Panther et
// Spider-Man intact portent un masque plein ; Wolverine garde la tête de figurant fig2 sous sa capuche (yeux cachés par ses verres).
import React from "react";
import type {Tenue4} from "./Perso4";
import {YEUX5} from "./Yeux5";
import {VISAGES_A_CHARGER} from "./Visage4";
import YEUX_P1 from "./yeuxDoomsdayP1.json";
import "./TenuesDoomsday";
import {ROC_CHOSE, ROUGE_SPIDEY} from "./TenuesDoomsdayP1";
import {THOR, fatalis, marteauThor, TenueDD} from "./TroupeDoomsday";
import {CapucheFatalis, MasqueFatalis} from "./AccessoiresDoomsday";
import {Amulette, BouclierCap, CasqueCap, Griffes, LueurYeux, MasqueFatalisLeve, MasquePanthere, MasqueSpidey, MasqueWolverine, Pilosite, TeteFeu, TeteRoc, masqueFatalisMain, FlammesTete, FlammesBuste, FlammesMembre} from "./ObjetsDoomsdayP1";

for (const [nom, y] of Object.entries(YEUX_P1 as Record<string, unknown>)) {
	if (!(YEUX5 as Record<string, unknown>)[nom]) (YEUX5 as Record<string, unknown>)[nom] = y;
	const img = `tete-${nom}-1`; if (!VISAGES_A_CHARGER.includes(img)) VISAGES_A_CHARGER.push(img);
}
const h = React.createElement;
const tete = (nom: string, yeuxY: number) => ({visageImage: `tete-${nom}-1`, visageYeuxY: yeuxY, visageBoucheY: -0.05});

/** Captain America (1,08) : casque bleu à « A » blanc et petites ailes, armure souple bleu nuit, grande étoile blanche, bandes rouges et
 *  blanches au ventre, harnais et ceinture de cuir, gants rouges, bottes brunes ; œil 81 (bleu, droit) ; bouclier sur l'avant-bras gauche. */
export const CAP: TenueDD = {...tete("cap", -0.0804), peau: "#f4d2ba", iris: "#3a6ad8", cheveux: "#b89050", coiffure: "chauve", taille: 1.08,
	habit: {type: "mesure", modele: "capDD", c1: "#1f3a7a", gant: "#b8202a"}, extraTete: h(CasqueCap), objetG: h(BouclierCap, {cadre: "bras"})};
/** Captain sans bouclier (lancé) ; `bouclierMain(angle)` = le bouclier tenu par la poignée à la main droite (prêt à lancer). */
export const CAP_SANS_BOUCLIER: TenueDD = {...CAP, objetG: undefined};
export const bouclierMain = (eclat = 0) => h("group", {position: [0, 0, 0.2], rotation: [0, 0, 0]}, h(BouclierCap, {eclat}));

/** Doctor Strange (1,05) : cape rouge à haut col, tunique bleu nuit croisée, étole-ceinture ocre, poignets bandés, Œil d'Agamotto ;
 *  cheveux presque noirs en raie de côté, tempes grises, bouc et moustache pleins (peints sur la peau) ; œil 82 (vert-gris, lourd). */
export const STRANGE: TenueDD = {...tete("strange", -0.0909), peau: "#f2d0b8", iris: "#6a8a6a", cheveux: "#241812", coiffure: "raieCote", taille: 1.05,
	habit: {type: "mesure", modele: "strangeDD", c1: "#1c2a5c"}, cape: "#a8161c", capeDoublure: "#5a0a10", col: "#a8161c", colDoublure: "#6a0c12",
	extraTete: h(Pilosite, {type: "strange", c: "#241812"}), extraBuste: h(Amulette)};

/** Black Panther (1,05) : noir intégral, masque à oreilles pointues et yeux d'argent, lignes d'argent et liserés violets, collier de
 *  griffes d'argent ; aucun visage (masque plein). */
export const PANTHERE: TenueDD = {peau: "#141418", cheveux: "#000000", coiffure: "chauve", visageNu: true, taille: 1.05,
	habit: {type: "mesure", modele: "panthereDD", c1: "#141418", gant: "#24242c"}, extraTete: h(MasquePanthere)};

/** Wolverine (0,95, petit et trapu) : tenue jaune et bleue à rayures noires, ceinture rouge à X, capuche jaune à pointes noires, yeux
 *  blancs, favoris noirs ; `wolverine(sortie)` = griffes sorties des deux poings (0…1). */
export const wolverine = (sortie = 0, eclat = 0): TenueDD => ({visageImage: "tete-fig2-2", visageYeuxY: -0.037, visageBoucheY: -0.05, peau: "#ecc6a4", cheveux: "#1c1612", coiffure: "chauve", taille: 0.95,
	habit: {type: "mesure", modele: "wolverineDD", c1: "#f0c020", gant: "#1e4a9e"}, extraTete: h(MasqueWolverine),
	extraMainD: sortie > 0 ? h(Griffes, {sortie, eclat}) : undefined, extraMainG: sortie > 0 ? h(Griffes, {sortie, eclat}) : undefined});
export const WOLVERINE = wolverine(0), WOLVERINE_GRIFFES = wolverine(1);

/** Mr Fantastique (1,08) : combinaison bleue « 4 », châtain en raie au milieu, tempes grises ; œil 84 (brun, calme). Son bras qui
 *  s'étire : `BrasElastique` (FXDoomsday) posé depuis sa main. */
export const REED: TenueDD = {...tete("reed", -0.0756), peau: "#f2d2bc", iris: "#7a5a3a", cheveux: "#4a3020", coiffure: "raieMilieu", taille: 1.08,
	habit: {type: "mesure", modele: "ffDD", c1: "#3a74c8", gant: "#1a2c50"}, extraTete: h(Pilosite, {type: "reed"})};
/** La Femme invisible (0,98) : combinaison bleue « 4 », longs cheveux blonds ; œil 85 (bleu, cils). Transparence : `Invisible` ;
 *  champ de force : `ChampForce` (FXDoomsday). */
export const SUE: TenueDD = {...tete("sue", -0.0793), peau: "#f8dcc8", iris: "#3a8ae0", cheveux: "#e0bc68", coiffure: "longsLisses", taille: 0.98,
	habit: {type: "mesure", modele: "ffDD", c1: "#3a74c8", gant: "#1a2c50"}};
/** La Torche (1,0) en civil : combinaison « 4 », blond en pointes ; œil 86 (bleu, effronté). */
export const JOHNNY: TenueDD = {...tete("johnny", -0.0829), peau: "#f4d0b4", iris: "#2a9ae0", cheveux: "#d8b050", coiffure: "animeRiku", taille: 1.0,
	habit: {type: "mesure", modele: "ffDD", c1: "#3a74c8", gant: "#1a2c50"}};
/** La Torche embrasée : corps entier de flammes (peau peinte `torcheFeuDD` / `torcheVertDD`, à envelopper dans `Embrase`), tête unie de
 *  feu, yeux blancs lumineux, et (20/12, retour de Sacha) les flammes EN VOLUME portées par le corps : cheveux de feu, langues sur le
 *  buste, les bras et les jambes (elles suivent la pose), braises, halo de chaleur (`FlammesTete`, `FlammesBuste`, `FlammesMembre`). */
export const torche = (vert = false): TenueDD => ({peau: vert ? "#a8ff80" : "#ffc050", cheveux: "#000000", coiffure: "chauve", visageNu: true, taille: 1.0,
	habit: {type: "mesure", modele: vert ? "torcheVertDD" : "torcheFeuDD", c1: vert ? "#6af040" : "#ffa020", gant: vert ? "#d8ffb0" : "#ffe08a"},
	extraTete: h(React.Fragment, null, h(TeteFeu, {vert}), h(LueurYeux, {k: 0.9, c: vert ? "#f0ffe0" : "#fffae0", y: -0.06}), h(FlammesTete, {vert})),
	extraBuste: h(FlammesBuste, {vert}),
	extraMainD: h(FlammesMembre, {vert, graine: 531, cote: -1}), extraMainG: h(FlammesMembre, {vert, graine: 541, cote: 1}),
	extraPiedD: h(FlammesMembre, {vert, jambe: true, graine: 551, cote: -1}), extraPiedG: h(FlammesMembre, {vert, jambe: true, graine: 561, cote: 1})});
/** La Chose (1,4) : corps de plaques de roche orange, slip bleu « 4 », arcade de roche ; œil 87 (bleu, petit, paupière lourde). */
export const BEN: TenueDD = {...tete("ben", -0.0648), peau: ROC_CHOSE, iris: "#3a7ad0", cheveux: "#5a2a10", coiffure: "chauve", taille: 1.4,
	habit: {type: "mesure", modele: "choseDD", c1: ROC_CHOSE, gant: "#c86c2c"}, extraTete: h(TeteRoc, {c: ROC_CHOSE})};
/** Spider-Man (0,94) : rouge à toile noire, flancs bleus, araignée noire, masque à grands yeux blancs ; dessous, le visage d'ado de
 *  Peter (œil 88, brun, rond). `SPIDEY_DECHIRE` = masque déchiré sur l'œil gauche (on voit son œil). */
export const SPIDEY: TenueDD = {...tete("peter", -0.0778), peau: "#f6d8c4", iris: "#8a5a30", cheveux: "#3a2618", coiffure: "chauve", taille: 0.94,
	habit: {type: "mesure", modele: "spideyDD", c1: ROUGE_SPIDEY, gant: ROUGE_SPIDEY}, extraTete: h(MasqueSpidey)};
export const SPIDEY_DECHIRE: TenueDD = {...SPIDEY, extraTete: h(MasqueSpidey, {dechire: true})};

/** Fatalis qui se démasque : sous le casque, le visage de Tony Stark (œil 89 fatigué, iris brun ; `vert` 0…1 = iris qui vire au vert
 *  (œil 90) + lueur), cheveux bruns plaqués (`raieCote` : coupe posée sur le crâne, qui tient sous la capuche ; `animeVaren` la traversait), bouc en ancre et moustache fine (peints sur la peau).
 *  `leve` 0…1 = le casque se soulève (`MasqueFatalisLeve`) ; `null` = casque ôté (tenu à la main droite : `objetD`).
 *  La capuche verte reste relevée : le visage apparaît dans son ombre. */
export const fatalisDemasque = (t = 0, o: {leve?: number | null; vert?: number; capuche?: boolean; masqueMain?: boolean} = {}): TenueDD => {
	const vert = o.vert ?? 0, leve = o.leve === undefined ? 1 : o.leve;
	const base = fatalis(t, {capuche: false});
	return {...base, visageNu: false, ...tete(vert > 0.5 ? "tonyvert" : "tony", -0.0661), peau: "#f0cdb4", iris: "#6a4a2a", cheveux: "#2e2018", coiffure: "raieCote",
		extraTete: h(React.Fragment, null,
			h(Pilosite, {type: "stark", c: "#2a1a12"}),
			leve !== null ? h(MasqueFatalisLeve, {leve, t}) : null,
			o.capuche === false ? null : h(CapucheFatalis, {c: "#245030"}),
			h(LueurYeux, {k: vert})),
		objetD: leve === null && o.masqueMain !== false ? masqueFatalisMain(0.1, t) : undefined};
};
/** Tony Stark démasqué, casque à la main (lignes 19-20). */
export const TONY = fatalisDemasque(0, {leve: null});
export const TONY_VERT = fatalisDemasque(0, {leve: null, vert: 1});

/** Fiche : les nouveaux personnages, dans l'ordre de la planche [nom, légende, tenue]. */
export const TROUPE_DOOMSDAY_P1: [string, string, TenueDD][] = [
	["Captain America", "bouclier · œil 81", CAP], ["Doctor Strange", "cape · œil 82", STRANGE], ["Black Panther", "masque plein", PANTHERE],
	["Wolverine", "griffes", WOLVERINE_GRIFFES], ["Mr Fantastique", "« 4 » · œil 84", REED], ["Femme invisible", "« 4 » · œil 85", SUE],
	["La Torche", "« 4 » · œil 86", JOHNNY], ["La Torche (feu)", "corps en flammes", torche()], ["La Torche (vert)", "flammes vertes", torche(true)], ["La Chose", "roche · œil 87", BEN],
	["Spider-Man", "masque", SPIDEY], ["Spider-Man (déchiré)", "œil 88", SPIDEY_DECHIRE], ["Fatalis", "a49", fatalis(0, {yeux: 1})],
	["Fatalis démasqué", "Tony · œil 89", TONY], ["Thor", "a49 · œil 76", {...THOR, objetD: marteauThor()}],
];
void MasqueFatalis;
