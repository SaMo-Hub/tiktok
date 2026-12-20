// Distribution de « Le mur d'eau » (v01, chaîne ville-absurde, 16/12/2026). Personnages propres à la chaîne (aucun de la
// série « La flamme blanche »). Une ville coupée en deux : côté sable (ocres, terre cuite) et côté eau (bleus, turquoise).
// Visages : têtes transparentes `tete-<nom>-1` (la peau vient de `peau`), yeux de Sacha reconstruits en calques (outils/yeux2,
// `PERSOS` d'exporter.py), un œil par personnage principal. `visageYeuxY` aligne la ligne de paupière sur celle de Milo.
// Les yeux 12, 13 et 18 ne passent pas `reconstruire.py` : le maire et le gardien prennent les yeux 16 et 01 (directrice et garde
// de « La flamme blanche », absents de cette chaîne).
import React from "react";
import {Tenue4} from "./Perso4";
import {figurant} from "./Troupe4";
import {alea} from "./Tex4";
import {Barbe, Canne, Cartable, ChapeauMelon, Cheche, CollierCoquillages, Coquillages, EcharpeMaire, Jumelles, Lance, LanceIncendie, LanterneMain, MechesLongues, Moustache, MoustacheGuidon} from "./AccessoiresVille";
import "./TenuesVille";

const h = React.createElement;
const tete = (nom: string, yeuxY: number) => ({visageImage: `tete-${nom}-1`, visageYeuxY: yeuxY, visageBoucheY: -0.05});

/** Léo, 12 ans, côté sable — le narrateur. Bruns en bataille, peau dorée, tunique sable à manches courtes, foulard rouge,
 *  cartable de cuir ; œil 15 (ambre doré, le soleil du désert). Expressif, un peu maladroit. */
export const LEO: Tenue4 = {...tete("leo", -0.0732), peau: "#f2c9a4", iris: "#e8a030", cheveux: "#4a2c1a", coiffure: "mechesHautes",
	habit: {type: "tunique", c1: "#d9b77e", chemise: "#f2c9a4", pantalon: "#7a5a3a", graine: 1}, echarpe: "#c4302a",
	extraBuste: h(Cartable, {c: "#7a4826"})};
/** Nina, 12 ans, côté eau. Longs cheveux turquoise jusqu'à la taille qui flottent en permanence comme des algues (`longsLisses` +
 *  `MechesLongues`), peau claire mais chaude ; robe corail et nacre (corsage à fines écailles, col rond nacré bordé de turquoise,
 *  taille marquée, manches fines nacrées, jupe 3D évasée qui flotte), collier et barrettes de coquillages ; œil 26 = version douce
 *  de l'œil 20 (outils/yeux2/oeil_doux.py). Ne parle jamais (elle écrit avec des bulles). */
export const NINA: Tenue4 = {...tete("nina", -0.0675), peau: "#f2c4a6", iris: "#2ad0d8", cheveux: "#2cb8b0", cheveux2: "#7ae8d8", coiffure: "longsLisses", flotte: 1,
	habit: {type: "mesure", modele: "ninaRobe", c1: "#ec7a62", poignet: "#1fa8a4"}, jupe: "#ec7a62", jupeModele: "ninaRobe", jupeFlotte: 1, jupeLong: 0.8,
	extraTete: h(React.Fragment, null, h(Coquillages), h(MechesLongues, {c: "#23a29a", c2: "#7ae0d4"})),
	extraBuste: h(CollierCoquillages)};
/** Nina, première tenue (v2 : tunique corail et jambières, jugée « pas assez féminine » ; œil 20), gardée pour la planche avant | après. */
export const NINA_V2: Tenue4 = {...NINA, ...tete("nina20", -0.0758), habit: {type: "mesure", modele: "nina", c1: "#e46a52", poignet: "#1f9a9a"}, jupe: undefined, jupeModele: undefined, jupeFlotte: undefined, jupeLong: undefined,
	extraBuste: h(Coquillages, {places: [[-0.32, 0.36, 0.55, 0], [-0.08, 0.4, 0.56, 0], [0.18, 0.35, 0.55, 0]]})};
/** Papi (sable) : barbe blanche, chèche blanc à bande indigo, djellaba claire (jupe longue), canne ; œil 14 (bleu pâle, givré). */
export const PAPI: Tenue4 = {...tete("papi", -0.0728), peau: "#e2b48c", iris: "#a8b8e8", cheveux: "#eeeae2", coiffure: "chauve", taille: 0.97,
	habit: {type: "robe", c1: "#e6dcc4", graine: 4, jupe: true}, jupe: "#e6dcc4",
	extraTete: h(React.Fragment, null, h(Cheche, {c: "#f0e8d8", bande: "#2a3a6a"}), h(Barbe, {c: "#f4f1ea"}))};
/** Papi tenant sa canne (main droite). */
export const PAPI_CANNE = {...PAPI, objetD: h(Canne)};
/** Papi couché (dans son lit) : barbe plus courte, qui ne traverse pas l'oreiller. */
export const PAPI_LIT: Tenue4 = {...PAPI, extraTete: h(React.Fragment, null, h(Cheche, {c: "#f0e8d8", bande: "#2a3a6a"}), h(Barbe, {c: "#f4f1ea", longueur: 0.55}))};
/** Le maire (sable) : ventru, moustache relevée, écharpe rouge, chapeau melon, jumelles ; œil 16 (paupière lourde). */
const MAIRE_HABIT = "#3a3346";
export const MAIRE: Tenue4 = {...tete("maire", -0.076), peau: "#eebc98", iris: "#7a6a5a", cheveux: "#5a4a40", coiffure: "raieCote", taille: 1.05,
	habit: {type: "uniforme", c1: MAIRE_HABIT, accent: "#e8b83a", embleme: "etoile"},
	extraTete: h(React.Fragment, null, h(ChapeauMelon, {c: "#26222c"}), h(MoustacheGuidon, {c: "#3e2c22"})),
	extraBuste: h(EcharpeMaire)};
/** Le maire aux jumelles collées aux yeux (portées par la tête ; bras levés vers elles : `brasD`/`brasG` ≈ [62, -28, 96]) ;
 *  `reflet` 0…1 = éclat du soleil sur les verres. */
export const MAIRE_JUMELLES = (reflet = 0) => ({...MAIRE, extraTete: h(React.Fragment, null, MAIRE.extraTete, h(Jumelles, {reflet, surTete: true}))});
/** La mère de Nina (eau) : cheveux turquoise sombre attachés (chignon bas), robe longue bleu nuit sur mesure (écailles argentées,
 *  étole teal en travers, ceinture) ; œil 10 (violet, étoile) ; visage inquiet (expressions `peur`, `triste`). */
export const MERE_NINA: Tenue4 = {...tete("merenina", -0.0864), peau: "#f4d2be", iris: "#8a5ae0", cheveux: "#1e7a7a", coiffure: "animeMere", flotte: 0.35,
	habit: {type: "mesure", modele: "mereNina", c1: "#1f3a5c", poignet: "#a8c8d0"}, jupe: "#1f3a5c"};
/** Le gardien (sable) : casque ouvert, tabard ocre à étoile sur cotte de mailles, lance (main droite) et lanterne (main gauche) ;
 *  œil 01 (gris). `lanterne` 0…1 = allumée, `lumiere` = vraie lumière portée par la lanterne. */
export const GARDIEN: Tenue4 = {...tete("gardien", -0.084), peau: "#c99a72", cheveux: "#2a2018", coiffure: "court",
	habit: {type: "armure", c1: "#8f96a8", accent: "#e8b93c", tabard: "#b07a3a", tabardBord: "#5a3a1a"}, casque: "#b4bccc", casqueOuvert: true, plumet: "#c4302a", epauliere: "#aab2c4", epaulieres: true};
export const GARDIEN_ARME = (lanterne = 1, lumiere = 0) => ({...GARDIEN, objetD: h(Lance), objetG: h(LanterneMain, {on: lanterne, lumiere})});

/** Pompier sous-marin : veste et pantalon de cuir brun à bandes réfléchissantes jaunes et argent, « POMPIER » dans le dos, bottes
 *  noires, casque rouge à cimier ; lance à incendie (main droite, `tuyau`). Le jet (`JetEau`) et le tuyau au sol (`Tuyau`) se posent
 *  dans le plan. `graine` = visage, peau, cheveux. */
export const pompier = (graine: number, tuyau = true): Tenue4 => {
	const f = figurant(200 + graine, {maison: "village", genre: graine % 3 === 2 ? "fille" : "garcon"});
	return {...f, flotte: 0.25, habit: {type: "mesure", modele: "pompier", c1: "#6e3a22", botte: "#1c1a1e"},
		casque: "#c8261e", casqueOuvert: true, plumet: "#f2d43a", ...(tuyau ? {objetD: h(LanceIncendie)} : {})} as Tenue4;
};

// ---------------------------------------------------------------- figurants
const OCRES = ["#c8925a", "#b8743a", "#d8b47a", "#9a6a3a", "#e0c08a", "#a8582e", "#c8a070"];
const SABLE_BAS = ["#6a4a2a", "#8a6a44", "#5a4030", "#7a5a3a"];
const BLEUS = ["#2a6a9a", "#1f4f7a", "#3a8aaa", "#2a7a8a", "#4a6aa8", "#2a5a6a", "#3a9aa0"];
const EAU_BAS = ["#1a3050", "#203a5a", "#2a4a5a", "#1a2a40"];
const CHEVEUX_EAU = ["#1e1a1c", "#2a3a4a", "#1e6a6a", "#3a2a20", "#2a8a8a", "#5a3a22"];
/** Figurant de la ville : `cote` "sable" (tons ocre, un homme sur trois porte le chèche) ou "eau" (tons bleus, cheveux qui flottent
 *  un peu, quelques teintes de cheveux bleu-vert). Même graine = même personnage. */
export const figurantVille = (graine: number, cote: "sable" | "eau", o: {genre?: "garcon" | "fille"} = {}): Tenue4 => {
	const base = figurant(graine + (cote === "eau" ? 500 : 0), {maison: "village", genre: o.genre});
	const r = alea(911 + graine * 37 + (cote === "eau" ? 7 : 0));
	const tire = <T,>(l: T[]): T => l[Math.floor(r() * l.length) % l.length];
	const robe = base.habit.type === "robe";
	if (cote === "sable") {
		const c1 = tire(OCRES), bas = tire(SABLE_BAS), cheche = !robe && r() < 0.34;
		const habit = robe ? {type: "robe" as const, c1, tablier: tire(["#efe2c4", "#e8d4a8", "#f4ead6"]), graine: graine % 5, tablierPlein: true}
			: {type: "tunique" as const, c1, chemise: tire(["#efe2c4", "#e0cca0"]), pantalon: bas, graine: graine % 5};
		return {...base, habit, ...(cheche ? {coiffure: "chauve" as const, extraTete: h(Cheche, {c: tire(["#f0e8d8", "#2a3a6a", "#c8a070", "#8a2a22"])})} : {})} as Tenue4;
	}
	const c1 = tire(BLEUS), bas = tire(EAU_BAS);
	const habit = robe ? {type: "robe" as const, c1, tablier: tire(["#d8eef0", "#bfe0e8", "#f0d8d0"]), graine: graine % 5, tablierPlein: true}
		: {type: "tunique" as const, c1, chemise: tire(["#d8eef0", "#e8d8c8"]), pantalon: bas, graine: graine % 5};
	const fonce = ["#1e1a1c", "#2a2020", "#3a2a20"].includes(base.cheveux);
	return {...base, habit, flotte: 0.4, cheveux: fonce ? base.cheveux : tire(CHEVEUX_EAU)} as Tenue4;
};
/** La famille du petit-déjeuner sous l'eau (plan 5a) : père, mère, enfant. */
export const FAMILLE_EAU: Tenue4[] = [figurantVille(3, "eau", {genre: "garcon"}), figurantVille(8, "eau", {genre: "fille"}), {...figurantVille(14, "eau", {genre: "garcon"}), taille: 0.78}];

/** Fiche : tous les nouveaux personnages, dans l'ordre de la planche. */
export const TROUPE_VILLE: [string, string, Tenue4][] = [
	["Léo", "sable · œil 15", LEO], ["Nina", "eau · œil 20", NINA], ["Papi", "sable · œil 14", PAPI_CANNE as Tenue4], ["Le maire", "sable · œil 16*", MAIRE],
	["Mère de Nina", "eau · œil 10", MERE_NINA], ["Le gardien", "sable · œil 01*", GARDIEN_ARME(1, 0) as Tenue4], ["Pompier", "eau · figurant", pompier(1)],
];
