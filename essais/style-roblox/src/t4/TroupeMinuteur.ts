// Distribution de « Le minuteur » (v17 + v20, ville-absurde, 22/12/2026 ; plan : `episodes/v17-minuteur-p1/plan-fabrication.md`).
// Visages NOUVEAUX : têtes `tete-mn<nom>-1` = copies de tete-fig1-2, yeux 211 à 215 (oeil_doux.py + iris_teinte.py), rangés À PART dans
// `yeuxMinuteur.json` (outils/yeux2/exporter_minuteur.py) et ajoutés à `YEUX5` à l'import : yeux5.json ne change pas.
// TOUT LE MONDE porte un minuteur au poignet GAUCHE : chaque tenue a `extraMainG` = <MinuteurPoignet/> ; `avecMinuteur(tn, texte|valeur)`
// pose la valeur du plan (les secondes défilent si on passe `valeur` à chaque image).
//  - HUGO (13 ans, taille 1) : œil 211 (doux, noisette), sweat vert sapin ; HUGO_TREMPE (P2 orage, hôpital : sweat plus sombre, cheveux collés) ;
//  - LILA (7 ans, 0,72) : œil 212 (rond, vert), deux couettes hautes cuivre, barrettes étoile ; LILA_PYJAMA, LILA_BLOUSE ;
//    LILA_VELO (~10 ans), LILA_ADO (~17 ans), LILA_MARIEE (~28 ans), LILA_VIEILLE (~80 ans, couettes blanchies) ;
//  - MAMAN (~40 ans, œil 213, chignon bas, mèches échappées, pull mauve) ; MEDECIN (~55 ans, œil 214, dégarni, lunettes rondes SUR les yeux) ;
//  - GRANDPERE (œil 215, moustache SOUS le nez, cardigan marron) ; figurants : passant(g), ADOS, COUPLE, INFIRMIERE.
import React from "react";
import {Tenue4} from "./Perso4";
import {figurant} from "./Troupe4";
import {YEUX5} from "./Yeux5";
import {VISAGES_A_CHARGER} from "./Visage4";
import {VISAGE_PERSO} from "./VisageAnime";
import {R5} from "./Yeux5";
import YEUX_MN from "./yeuxMinuteur.json";
import {yeuxNaturels} from "./TroupeCorde";
import {habitantBas} from "./TroupeMaisonHaute";
import {MoustacheGuidon} from "./AccessoiresVille";
import {LunettesRondes} from "./AccessoiresFillePluie";
import {MinuteurPoignet} from "./ObjetsMinuteur";
import {BarrettesEtoiles, CasqueVelo, RidesDouces, CouronneFleurs, CouronneCheveux, Stethoscope, DossierMain, JoueRose} from "./AccessoiresMinuteur";
import {moBlouse} from "./TenuesMinuteur";
import "./TenuesMinuteur";
import "./TenuesFillePluie";

const h = React.createElement;
const F = React.Fragment;
const Y = YEUX5 as Record<string, unknown>;
// `mnlilav` = le même œil que Lila (la vieille dame), avec ses propres réglages
for (const [nom, y] of Object.entries({...(YEUX_MN as Record<string, unknown>), mnlilav: (YEUX_MN as Record<string, unknown>).mnlila})) {
	if (!Y[nom]) Y[nom] = y;
	const img = `tete-${nom}-1`; if (!VISAGES_A_CHARGER.includes(img)) VISAGES_A_CHARGER.push(img);
}
// sourcils adoucis (hauts, fins vers le nez, arrondis) : sans eux les yeux reconstruits donnent un air sévère
const DOUX = {dy: -10, interieur: -6, exterieur: 2, courbe: 6}, ENFANT = {dy: -14, interieur: -9, exterieur: 3, courbe: 8};
// neutre adouci : paupière relevée vers le nez et petit sourire (le neutre du kit fait une bouche tombante, air boudeur)
const CALME_OUVERT = R5("neutre", {pente: -0.22, bas: 0.08});
const sourcils = (b: typeof DOUX) => ({neutre: {d: CALME_OUVERT, g: CALME_OUVERT, bouche: "sourire" as const, sourcil: b}, sourire: {sourcil: {...b, dy: b.dy - 3}}, calme: {sourcil: b}, joie: {sourcil: {...b, dy: b.dy - 4}}, tendre: {sourcil: b}});
// (22/12/2026, corrections-b) l'œil 211 d'Hugo a la paupière haute qui descend à mi-iris côté nez (air blasé, malin) : paupière relevée
// (`ouvre`) dans TOUTES ses expressions ouvertes, iris à peine réduit ; triste = coin extérieur qui tombe et sourcils levés au centre.
const oeilsHugo = (o: typeof DOUCE, sc: {dy: number; interieur: number; exterieur: number; courbe: number}) => ({d: o, g: o, sourcil: sc});
const H_NEUTRE = R5("neutre", {ouvre: 0.62, iris: 0.94}), H_SC = {dy: -20, interieur: -10, exterieur: 2, courbe: 8};
const H_TRISTE = R5("triste", {ferme: 0.07, pente: -0.3, ouvre: 0.5, iris: 0.96, regard: [0, 0.1]}), H_SCT = {dy: -26, interieur: -92, exterieur: 34, courbe: 0};
const H_TENDRE = R5("neutre", {ouvre: 0.45, bas: 0.12, iris: 1.0});
VISAGE_PERSO.mnhugo = {sourcilEp: 2.0, bouche: 1.0, expr: {
	neutre: {...oeilsHugo(H_NEUTRE, H_SC), bouche: "sourire"}, calme: oeilsHugo(H_NEUTRE, H_SC),
	sourire: oeilsHugo(R5("sourire", {ouvre: 0.55, iris: 0.96}), {...H_SC, dy: -24}),
	triste: oeilsHugo(H_TRISTE, H_SCT), malheureux: oeilsHugo(R5("malheureux", {ferme: 0.07, pente: -0.32, ouvre: 0.5, iris: 0.96, regard: [0, 0.12]}), {...H_SCT, interieur: -70}),
	tendre: {...oeilsHugo(H_TENDRE, {dy: -22, interieur: -34, exterieur: 8, courbe: 8}), bouche: "sourire"}, emu: oeilsHugo(H_TENDRE, {dy: -18, interieur: -28, exterieur: 6, courbe: 6}),
	determine: oeilsHugo(R5("determine", {ferme: 0, pente: 0, ouvre: 0.4, bas: 0.12, iris: 0.94}), {dy: -10, interieur: 14, exterieur: -4, courbe: 2}),
	joie: {sourcil: {...H_SC, dy: -16}},
}};
VISAGE_PERSO.mnlila = {bouche: 1.2, sourcilEp: 1.2, sourcilC: "#9c6a2c", expr: sourcils(ENFANT)};
// maman, grand-père : yeux grands et doux (paupière à peine relevée vers le nez, bas qui sourit un peu)
const DOUCE = R5("neutre", {pente: -0.26, ouvre: 1.04, bas: 0.12, iris: 1.08}), RIEUR = R5("neutre", {pente: -0.24, ouvre: 1.0, bas: 0.26, iris: 1.1});
const doux = (o: typeof DOUCE) => ({...sourcils(DOUX), neutre: {d: o, g: o, bouche: "sourire" as const, sourcil: DOUX}, sourire: {d: o, g: o, sourcil: {...DOUX, dy: -13}}});
VISAGE_PERSO.mnmaman = {bouche: 0.95, expr: doux(DOUCE)};
const PLISSE = R5("neutre", {pente: -0.22, ouvre: 0.68, bas: 0.32});
VISAGE_PERSO.mnlilav = {bouche: 1.0, sourcilEp: 1.2, sourcilC: "#c8c4c0", pattes: 0.8, expr: {...sourcils(ENFANT), neutre: {d: PLISSE, g: PLISSE, bouche: "sourire", sourcil: ENFANT}, sourire: {d: PLISSE, g: PLISSE, sourcil: ENFANT}}};
VISAGE_PERSO.mnmedecin = {sourcilC: "#8a8078", bouche: 1.0, sourcilEp: 1.4, expr: sourcils(DOUX)};
// invités vus de près (couple du restaurant, ados du grand huit) : yeux ouverts et sympathiques
for (const n of ["mninvh", "mninvf"]) VISAGE_PERSO[n] = {bouche: 0.95, sourcilEp: 1.4, expr: sourcils(DOUX)};
// ados du grand huit : cri (yeux écarquillés, sourcils hauts, grande bouche ouverte)
const CRI = {d: R5("surpris", {iris: 0.85, pupille: 0}), g: R5("surpris", {iris: 0.85, pupille: 0}), bouche: "rire" as const, sourcil: {dy: -48, interieur: -44, exterieur: -8, courbe: 12}};
for (const n of ["mninvh", "mninvf"]) VISAGE_PERSO[n] = {...VISAGE_PERSO[n], bouche: 1.75, expr: {...VISAGE_PERSO[n]?.expr, cri: CRI}};
VISAGE_PERSO.mngrandpere = {sourcilC: "#efebe4", bouche: 1.1, sourcilEp: 2.4, pattes: 1, expr: doux(RIEUR)};
const tete = (nom: string, yeuxY: number) => ({visageImage: `tete-${nom}-1`, visageYeuxY: yeuxY, visageBoucheY: -0.05});

export type Valeur = {valeur?: number; texte?: string; s?: number; face?: "devant" | "dehors"; tourne?: number; eclat?: number};
/** La tenue avec son minuteur au poignet gauche (repris à chaque image : passer la valeur du plan). Les pièces de main droite restent. */
export const avecMinuteur = (tn: Tenue4, v: Valeur = {}): Tenue4 => ({...tn, extraMainG: h(MinuteurPoignet, {s: tn.taille && tn.taille < 0.85 ? 0.92 : 1, ...v})});

// ---------------------------------------------------------------- Hugo
export const PEAU_HUGO = "#f0c3a0";
const HUGO0: Tenue4 = {...tete("mnhugo", -0.0581), peau: PEAU_HUGO, iris: "#a06a2a", cheveux: "#3c2414", cheveux2: "#5a3a22", coiffure: "animeMNHugo" as Tenue4["coiffure"],
	habit: {type: "mesure", modele: "moHugo", c1: "#1f5a3e", semelle: "#f0f0ee"}};
export const HUGO = avecMinuteur(HUGO0, {texte: "68 A 114 J"});
export const HUGO_TREMPE = avecMinuteur({...HUGO0, cheveux: "#24150c", cheveux2: "#342014", coiffure: "animeMNHugoTrempe" as Tenue4["coiffure"],
	habit: {type: "mesure", modele: "moHugoTrempe", c1: "#12402c", semelle: "#d8dade"}}, {texte: "68 A 114 J"});

// ---------------------------------------------------------------- Lila
export const PEAU_LILA = "#f6d0b4";
const MIEL = "#c2903f", MIEL2 = "#e2b862";   // blond miel (jamais roux : la référence a une rousse)
const barrettes = () => h(BarrettesEtoiles, {});
const LILA0: Tenue4 = {...tete("mnlila", -0.0407), peau: PEAU_LILA, iris: "#4a9a52", joues: true, cheveux: MIEL, cheveux2: MIEL2, coiffure: "animeMNLila" as Tenue4["coiffure"], taille: 0.72,
	habit: {type: "mesure", modele: "moLila", c1: "#f7e28a", semelle: "#ffffff"}, jupe: "#8ecbf2", jupeModele: "moLila", jupeLong: 0.45,
	extraTete: h(F, null, barrettes(), h(JoueRose, {}))};
const L3 = "3 J 00:00:00";
export const LILA = avecMinuteur(LILA0, {texte: "2 J 21:14:06"});
export const LILA_PYJAMA = avecMinuteur({...LILA0, habit: {type: "mesure", modele: "moPyjama", c1: "#20306a", semelle: "#f0a0b4"}, jupe: undefined, jupeModele: undefined, jupeLong: undefined}, {texte: "2 J 13:39:35"});
export const LILA_BLOUSE = avecMinuteur({...LILA0, habit: {type: "mesure", modele: moBlouse(PEAU_LILA), c1: "#f6f8fc"}, jupe: "#f6f8fc", jupeModele: "moBlouse", jupeLong: 0.62}, {texte: "00:49:12"});
const coif = (c: string) => c as Tenue4["coiffure"];
const etoile = (x: number, y: number, z: number, a: number) => h(BarrettesEtoiles, {pos: [[x, y, z, a]]});
/** Lila à vélo (~10 ans) : mêmes couettes, casque de vélo. */
export const LILA_VELO = avecMinuteur({...LILA0, taille: 0.86, coiffure: coif("animeMNLilaVelo"),
	extraTete: h(F, null, h(CasqueVelo, {}), h(BarrettesEtoiles, {pos: [[-0.83, 0.0, 0.06, -50], [0.83, 0.0, 0.06, 50]]}), h(JoueRose, {}))}, {texte: "67 A 112 J"});
/** Lila ado (~17 ans) : grande queue de cheval haute, sweat. */
export const LILA_ADO = avecMinuteur({...LILA0, taille: 1.0, joues: false, coiffure: coif("animeMNLilaAdo"), habit: {type: "mesure", modele: "moSweatLila", c1: "#e6b23c", semelle: "#ffffff"}, jupe: undefined, jupeModele: undefined, jupeLong: undefined,
	extraTete: etoile(0.36, 0.76, 0.12, 20)}, {texte: "60 A 240 J"});
/** Lila mariée (~28 ans) : chignon bas, couronne de fleurs (sans voile : il se lisait comme un pan gris). */
export const LILA_MARIEE = avecMinuteur({...LILA0, taille: 1.02, joues: true, coiffure: coif("animeMNLilaMariee"), habit: {type: "mesure", modele: "moMariee", c1: "#fbfaf6"}, jupe: "#fbfaf6", jupeModele: "moMariee", jupeLong: 1,
	extraTete: h(F, null, h(CouronneFleurs, {}), etoile(-0.6, 0.34, 0.34, -55))}, {texte: "49 A 31 J"});
/** Lila vieille dame (~80 ans) : chignon blanc, lunettes rondes, cardigan, yeux plissés qui sourient, rides douces. */
export const LILA_VIEILLE = avecMinuteur({...LILA0, ...tete("mnlilav", -0.0407), taille: 1.04, peau: "#eec8b0", joues: true, cheveux: "#cfd2da", cheveux2: "#eef0f4", coiffure: coif("animeMNLilaVieille"),
	habit: {type: "mesure", modele: "moCardiganLila", c1: "#a8567a"}, jupe: "#4a5272", jupeModele: "moJupeVieille", jupeLong: 1,
	extraTete: h(F, null, h(LunettesRondes, {c: "#8a6a3a", y: -0.075, r: 0.17, ecart: 0.215}), h(RidesDouces, {}), etoile(0.42, 0.52, 0.42, 34))}, {texte: "7 A 91 J"});

// ---------------------------------------------------------------- Maman
export const MAMAN = avecMinuteur({...tete("mnmaman", -0.0473), peau: "#eec2a0", iris: "#6a4420", cheveux: "#3a2216", cheveux2: "#5c3a26", coiffure: "animeMNMaman" as Tenue4["coiffure"], taille: 1.05,
	habit: {type: "mesure", modele: "moMaman", c1: "#9a6a8c"}}, {texte: "39 A 201 J"});
// ---------------------------------------------------------------- le médecin
export const MEDECIN = avecMinuteur({...tete("mnmedecin", -0.0569), peau: "#e0ac88", iris: "#7a8a94", cheveux: "#8a8078", cheveux2: "#a49a90", coiffure: "chauve", taille: 1.1,
	habit: {type: "mesure", modele: "moMedecin", c1: "#f7f7f5"},
	extraTete: h(F, null, h(CouronneCheveux, {c: "#8a8078"}), h(LunettesRondes, {c: "#3a3440", y: -0.085, r: 0.165, ecart: 0.215})),
	extraBuste: h(Stethoscope, {})}, {texte: "27 A 8 J"});
export const MEDECIN_DOSSIER = {...MEDECIN, objetD: h(DossierMain, {})} as Tenue4;
// ---------------------------------------------------------------- le grand-père
export const GRANDPERE = avecMinuteur({...tete("mngrandpere", -0.0526), peau: "#e8b898", iris: "#6a4a2a", cheveux: "#dcdee4", cheveux2: "#eeeef2", coiffure: "raieCote", taille: 1.02,
	habit: {type: "mesure", modele: "moGrandpere", c1: "#7a4e30"},
	extraTete: h(MoustacheGuidon, {c: "#f6f2ea", y: -0.275, large: 0.44, releve: 0.03, epais: 1.9})}, {texte: "1 A 40 J"});

// ---------------------------------------------------------------- figurants
const TPS = ["41 A 12 J", "23 A 301 J", "57 A 44 J", "8 A 190 J", "63 A 9 J", "34 A 212 J", "15 A 77 J", "49 A 350 J", "72 A 3 J", "5 A 126 J", "28 A 260 J", "52 A 18 J"];
/** Passant varié (graine 0…) : âges (0,75 à 1,08), peaux, tenues ; minuteur au poignet. */
export const passant = (g: number): Tenue4 => {
	const b = yeuxNaturels(habitantBas(1200 + g, {genre: g % 2 ? "fille" : "garcon", peau: (g * 3 + 1) % 7, vieux: g % 5 === 3}));
	const taille = [1.02, 1, 1.06, 0.95, 1.04, 0.78, 1, 1.08][g % 8];
	return avecMinuteur({...b, taille}, {texte: TPS[g % TPS.length]});
};
export const PASSANTS: Tenue4[] = Array.from({length: 8}, (_, i) => passant(i));
const INVH = tete("mninvh", -0.05), INVF = tete("mninvf", -0.0442);
/** Deux ados du grand huit. */
export const ADOS: Tenue4[] = [
	avecMinuteur({...yeuxNaturels(habitantBas(1301, {genre: "garcon", peau: 2})), ...INVH, coiffure: "raieMilieu", taille: 0.98}, {texte: "55 A 80 J"}),
	avecMinuteur({...yeuxNaturels(habitantBas(1302, {genre: "fille", peau: 5})), ...INVF, coiffure: "couettes", taille: 0.95}, {texte: "61 A 14 J"}),
];
/** Couple timide du restaurant : chemise et robe. */
export const COUPLE: Tenue4[] = [
	avecMinuteur({...yeuxNaturels(figurant(1311, {maison: "village", genre: "garcon"})), ...INVH, peau: "#d8a078", cheveux: "#201a18", coiffure: "raieCote", habit: {type: "mesure", modele: "moMarie", c1: "#2f4c86"}}, {texte: "47 A 301 J"}),
	avecMinuteur({...yeuxNaturels(figurant(1312, {maison: "village", genre: "fille"})), ...INVF, peau: "#f2cdb4", cheveux: "#6a3a20", coiffure: "longsLisses", habit: {type: "robe", c1: "#c4405a", graine: 3, jupe: true}, jupe: "#c4405a", taille: 0.96}, {texte: "52 A 6 J"}),
];
export const INFIRMIERE = avecMinuteur({...yeuxNaturels(figurant(1320, {maison: "village", genre: "fille"})), peau: "#a9774c", cheveux: "#1e1a1c", coiffure: "chignonBas", habit: {type: "uniforme", c1: "#58b0a8", accent: "#ffffff", embleme: "etoile"}, taille: 1.02}, {texte: "36 A 110 J"});
// figurants adoucis de la même façon (propre à cet épisode : ce module n'est chargé que par lui)
for (const t of [...PASSANTS, INFIRMIERE]) {
	const tete = (t.visageImage ?? "").replace(/^tete-/, "").replace(/-\d+$/, "");
	// (corrections-b) paupière haute aussi pour eux : au repos ils avaient l'air blasé ou dédaigneux
	const o = R5("neutre", {ouvre: 0.55, iris: 0.96});
	if (tete) VISAGE_PERSO[tete] = {...VISAGE_PERSO[tete], expr: {...VISAGE_PERSO[tete]?.expr, neutre: {d: o, g: o, bouche: "sourire", sourcil: {...DOUX, dy: -16}}, sourire: {d: o, g: o, sourcil: {...DOUX, dy: -18}}}};
}

export const PERSOS_MN: [string, Tenue4][] = [["HUGO", HUGO], ["HUGO trempé", HUGO_TREMPE], ["LILA", LILA], ["LILA pyjama", LILA_PYJAMA], ["LILA blouse", LILA_BLOUSE],
	["LILA vélo ~10", LILA_VELO], ["LILA ado ~17", LILA_ADO], ["LILA mariée ~28", LILA_MARIEE], ["LILA ~80", LILA_VIEILLE], ["MAMAN", MAMAN], ["MÉDECIN", MEDECIN_DOSSIER], ["GRAND-PÈRE", GRANDPERE]];
