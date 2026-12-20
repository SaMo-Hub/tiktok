// Distribution de « La corde de lettres » (v09, ville-absurde, 19/12/2026). Troupe existante : `LEO`, `MAIRE` (TroupeVille),
// `BOULANGER` (TroupeLutins). Nouveaux :
//  - `CELESTE` (12 ans, fille du nuage, héroïne récurrente de la série) : peau brun doré, raie au milieu et deux longues tresses
//    noir-brun (coiffure `tresses` de Cheveux4 + `TresseVivante`) nouées de rubans jaune soleil, barrette soleil ; robe bleu ciel à
//    col claudine sous un gilet jaune beurre, collants et souliers vernis blancs ; œil 40 (04 ouvert, rond et joyeux, iris bleu ciel).
//  - `MATHILDE` (≈ 78 ans, d'en bas, indice de la partie 2) : tête de figurant (fig7, œil 25), chignon haut blanc, petites lunettes
//    rondes d'argent SUR les yeux, châle gris-mauve (mantelet `pelerine`), robe noire, mitaines, pantoufles. `MathildeAuFauteuil` =
//    elle dans son fauteuil à bascule qui tricote une bande de papier, la corbeille de feuilles à ses pieds (tout bascule ensemble).
//  - `FACTEUR_HAUT` : uniforme bleu marine à liserés jaunes, casquette, grosse sacoche de cuir débordante d'enveloppes.
//  - `figurantHaut(graine)` (gens d'en haut, pastel, chapeaux de paille, lunettes de soleil relevées) et `figurantBas(graine, {parapluie})`
//    (gens d'en bas en imperméable gris, écharpe, parapluie optionnel tenu à la main droite : pose `POSE_PARAPLUIE`).
import React from "react";
import {Angles4, Tenue4} from "./Perso4";
import {PEAUX_FIGURANTS, TETES_FIGURANTS, figurant} from "./Troupe4";
import type {Coif} from "./Cheveux4";
import {alea} from "./Tex4";
import {PersoVif4} from "./PersoVif4";
import {VIF, type Humeur} from "./Anim4";
import {AncreTresse, Aiguille, BandeTricot, BarretteSoleil, Casquette, CorbeillePapiers, FauteuilBascule, LunettesSoleil, NuqueCourte, Parapluie, Sacoche, TresseVivante} from "./AccessoiresCorde";
import {ChapeauPaille} from "./ObjetsDV2";
import {Lunettes} from "./AccessoiresLutins";
import {modeleHaut, modeleImper} from "./TenuesCorde";
import type {V3} from "./Decor4";

const h = React.createElement;
const F = React.Fragment;
const tete = (nom: string, yeuxY: number) => ({visageImage: `tete-${nom}-1`, visageYeuxY: yeuxY, visageBoucheY: -0.05});

// ---------------------------------------------------------------- Céleste
export const CELESTE_CHEVEUX = "#2a1810";
/** Céleste, 12 ans (même taille que Léo, un rien plus petite) : voir l'en-tête. */
export const CELESTE: Tenue4 = {...tete("celeste", -0.06), peau: "#b97a52", iris: "#5cc4ff", cheveux: CELESTE_CHEVEUX, cheveux2: "#4a2a1a", coiffure: "tresses", taille: 0.97,
	habit: {type: "mesure", modele: "celesteRobe", c1: "#8fc6ee"}, jupe: "#8fc6ee", jupeModele: "celesteRobe", jupeLong: 0.5,
	extraTete: h(F, null, h(AncreTresse), h(BarretteSoleil)),
	extraBuste: h(F, null, h(TresseVivante, {cote: 1, c: CELESTE_CHEVEUX}), h(TresseVivante, {cote: -1, c: CELESTE_CHEVEUX}))};

// ---------------------------------------------------------------- Mathilde
/** Petites lunettes rondes d'argent posées sur les yeux (vérifiées en gros plan, fiche v09). */
export const LUNETTES_MATHILDE = {y: -0.06, ecart: 0.22, r: 0.15, c: "#c8ccd4"};
export const TAILLE_MATHILDE = 0.88;
export const MATHILDE: Tenue4 = {visageImage: "tete-corde7-1", visageYeuxY: -0.062, visageBoucheY: -0.05, peau: "#f0d2c0", iris: "#7a8aa0", cheveux: "#d2d4dc", cheveux2: "#eceef4",
	coiffure: "chignonTire", taille: TAILLE_MATHILDE, joues: true,
	habit: {type: "mesure", modele: "mathildeRobe", c1: "#221d26"}, jupe: "#221d26", jupeModele: "mathildeRobe", jupeLong: 0.95,
	pelerine: "#8e7e94", galon: "#6e5e74",
	extraTete: h(Lunettes, LUNETTES_MATHILDE)};
/** Tricot (bras ramenés devant le ventre, aiguilles qui se croisent) ; `t` en s : les coudes battent doucement. */
export const poseTricot = (t: number): Angles4 => {
	const k = Math.sin(t * 5.2) * 5;
	return {brasD: [30 + k, -22, 58 - k, 18, 0], brasG: [30 - k, -22, 58 + k, 18, 0], cou: [16, 0, 0], taille: [4, 0, 0]};
};
/** Assise (jambes à angle droit) pour le fauteuil. */
export const POSE_ASSISE: Angles4 = {jambeD: [-88, 88, 0, 4], jambeG: [-88, 88, 0, 4]};
/** Mathilde dans son fauteuil à bascule (repère : pieds du fauteuil au sol en (0,0,0), elle regarde vers +z). `t` en s (bascule
 *  lente ±4°, tricot), `humeur` de la couche vivante (défaut `calme`), `expr`. La bande de papier part des aiguilles, passe sur ses
 *  genoux et descend jusqu'à la corbeille posée à sa droite. */
export const MathildeAuFauteuil: React.FC<{t: number; humeur?: Humeur; expr?: string; bascule?: number; corbeille?: boolean}> = ({t, humeur = "calme", expr = "neutre", bascule, corbeille = true}) => {
	const T = TAILLE_MATHILDE, assise = 1.5 * T, b = bascule ?? 4 * Math.sin(t * 1.3);
	const pose = {...poseTricot(t), ...POSE_ASSISE};
	return h(F, null,
		h(FauteuilBascule, {bascule: b, assise: assise + 0.07, largeur: 4.0 * T + 0.3},
			h(PersoVif4, {nom: "Mathilde", ...MATHILDE, pos: [0, 0.07, 0.15], lacet: 0, t, a: pose, humeur, parties: VIF.haut, vif: 0.5, expr: expr as never,
				objetD: h(Aiguille, {rx: 25, rz: 55}), objetG: h(Aiguille, {rx: 25, rz: -55})}),
			h(BandeTricot, {pts: [[0, 3.0 * T, 1.55 * T], [0.05, 2.15 * T, 1.35 * T], [0.1, 2.05 * T, 2.0 * T], [0.25, 1.4 * T, 2.6 * T], [0.6, 0.55, 2.9 * T]], w: 0.3})),
		corbeille ? h(CorbeillePapiers, {p: [1.3, 0, 2.8]}) : null);
};

// ---------------------------------------------------------------- yeux naturels des figurants
/** Les 7 têtes de figurants ont des iris rouges, roses ou orange (« possédés ») : dans cet épisode, on prend leurs copies aux iris
 *  naturels (yeux 61-67 : brun, noisette, bleu, brun foncé, gris-bleu, vert-noisette, gris ; `outils/yeux2/iris_figurants_corde.sh`). */
export const yeuxNaturels = (t: Tenue4): Tenue4 => {
	const m = /^tete-fig(\d)-2$/.exec(t.visageImage ?? "");
	return m ? {...t, visageImage: `tete-corde${m[1]}-1`} : t;
};
/** Une des 7 têtes aux iris naturels, avec le `visageYeuxY` de sa tête d'origine. */
const teteNaturelle = (k: number) => {const [img, dy] = TETES_FIGURANTS[k % TETES_FIGURANTS.length]; return {visageImage: img.replace(/^tete-fig(\d)-2$/, "tete-corde$1-1"), visageYeuxY: dy, visageBoucheY: -0.05};};

// ---------------------------------------------------------------- le facteur d'en haut
/** Casquette nette : tête sans coupe (`chauve`) + cheveux courts rentrés sur la nuque et les tempes (`NuqueCourte`). */
export const FACTEUR_HAUT: Tenue4 = {...yeuxNaturels(figurant(611, {maison: "village", genre: "garcon"})), habit: {type: "mesure", modele: "facteurHaut", c1: "#1e2a4e"}, coiffure: "chauve",
	extraTete: h(F, null, h(NuqueCourte, {c: "#2e2018"}), h(Casquette)), extraBuste: h(Sacoche)};
/** Le facteur dont la sacoche se vide (`vide` 0…1). */
export const facteurVide = (vide: number): Tenue4 => ({...FACTEUR_HAUT, extraBuste: h(Sacoche, {vide})});

// ---------------------------------------------------------------- figurants
const PASTELS = ["#f4b8c8", "#a8d8f0", "#fbe08a", "#b8e6c0", "#d8c4f0", "#ffc8a0", "#a8e0dc", "#f6d0e8", "#c8e0a8", "#fde4c8", "#b8c8f4", "#f0a8a0"];
const RUBANS = ["#e85a6a", "#4a8ad8", "#f0a830", "#6ab07a", "#9a6ad8"];
const CHEVEUX = ["#1e1a1c", "#3a2a20", "#5a3a22", "#8a5a32", "#c8a060", "#2a2a30", "#7a3a22", "#6a4a3a"];
const COUPES_G: Coif[] = ["raieCote", "raieMilieu", "miLongs", "court", "raieCote", "court"];
const COUPES_F: Coif[] = ["longsLisses", "couettes", "carreFrange", "chignonTire", "carreFrange", "longsLisses"];
/** Tirage propre à l'épisode (peau, tête aux iris naturels, coupe, teinte de cheveux), plus varié que `figurant` d'une graine à l'autre. */
const varier = (graine: number, genre: "garcon" | "fille", sel: number) => {
	const r = alea(sel + graine * 7919), tire = <T,>(l: T[]): T => l[Math.floor(r() * l.length) % l.length];
	const ip = Math.floor(r() * PEAUX_FIGURANTS.length), fonce = ip >= 4, vieux = r() < 0.15;
	const coiffure: Coif = fonce && r() < 0.6 ? "afroCourt" : tire(genre === "fille" ? COUPES_F : COUPES_G);
	const cheveux = vieux ? tire(["#b8b8bc", "#d0d0d4", "#9a9aa0"]) : fonce ? tire(["#1e1a1c", "#2a2020", "#3a2a20"]) : tire(CHEVEUX);
	return {...teteNaturelle(Math.floor(r() * 7)), peau: PEAUX_FIGURANTS[ip], coiffure, cheveux, taille: 0.94 + r() * 0.14, r, tire};
};
/** Gens d'en haut (pastel) : chemisette ou robe d'été pastel, un sur deux un chapeau de paille, un sur trois des lunettes de soleil
 *  relevées sur le front. Même graine = même personne. */
export const figurantHaut = (graine: number, o: {genre?: "garcon" | "fille"} = {}): Tenue4 => {
	const g0 = alea(5003 + graine * 31)(), genre = o.genre ?? (g0 < 0.5 ? "fille" : "garcon");
	const base = figurant(900 + graine, {maison: "village", genre}), {r, tire, ...v} = varier(graine, genre, 4211);
	const robe = genre === "fille" && r() < 0.7, c = tire(PASTELS), nom = modeleHaut(c, robe, graine);
	const paille = r() < 0.45, lunettes = r() < 0.34;
	return {...base, ...v, habit: {type: "mesure", modele: nom, c1: c}, ...(robe ? {jupe: c, jupeModele: nom, jupeLong: 0.55} : {jupe: undefined, jupeModele: undefined}),
		...(paille && v.coiffure !== "afroCourt" ? {coiffure: "court" as const} : {}),
		extraTete: paille || lunettes ? h(F, null, paille ? h(ChapeauPaille, {ruban: tire(RUBANS)}) : null, lunettes && !paille ? h(LunettesSoleil, {c: tire(["#f2f0ea", "#e85a6a", "#2a2a3a"])}) : null) : undefined} as Tenue4;
};
const IMPERS = ["#8a8c90", "#9a9488", "#7a8290", "#a8a298", "#6e747e", "#5e6a62", "#7a6a5e", "#4a5468", "#8c8478"];
const ECHARPES = ["#7a2a32", "#8a6a2a", "#3a4a6a", "#5a5a5e", "#6a3a5a", "#2e5a5a", "#9a4a2a"];
/** Pose pour tenir le parapluie de la main droite : bras le long du corps, coude plié, main à hauteur de poitrine sur le côté. */
export const POSE_PARAPLUIE: Angles4 = {brasD: [5, 6, 95, 0, 0]};
/** Gens d'en bas : imperméable ceinturé (gris, mastic, gris-bleu, olive, brun, marine) jusqu'aux genoux, écharpe sombre ; `parapluie` =
 *  parapluie ouvert à la main droite, à porter avec `a: POSE_PARAPLUIE` (le dôme couvre la tête). Même graine = même personne. */
export const figurantBas = (graine: number, o: {genre?: "garcon" | "fille"; parapluie?: boolean} = {}): Tenue4 => {
	const g0 = alea(6007 + graine * 37)(), genre = o.genre ?? (g0 < 0.5 ? "fille" : "garcon");
	const base = figurant(1300 + graine, {maison: "village", genre}), {r, tire, ...v} = varier(graine, genre, 7331);
	const c = tire(IMPERS), nom = modeleImper(c, graine);
	return {...base, ...v, habit: {type: "mesure", modele: nom, c1: c}, jupe: c, jupeModele: nom, jupeLong: 0.62, echarpe: tire(ECHARPES),
		...(o.parapluie ? {objetD: h(Parapluie, {c: tire(["#22242c", "#3a3e4a", "#5a2a30", "#2a3a4a", "#3a4a3a"]), rx: 100, rz: -13, long: 3.1})} : {})} as Tenue4;
};

/** Fiche : nouveaux personnages, dans l'ordre de la planche. */
export const TROUPE_CORDE: [string, string, Tenue4][] = [
	["Céleste", "œil 40 · 12 ans", CELESTE], ["Mathilde", "fig7 · lunettes", MATHILDE], ["Facteur d'en haut", "figurant 611", FACTEUR_HAUT],
	["Gens d'en haut", "figurantHaut(1)", figurantHaut(1)], ["Gens d'en haut", "figurantHaut(2, fille)", figurantHaut(2, {genre: "fille"})], ["Gens d'en haut", "figurantHaut(5)", figurantHaut(5)],
	["Gens d'en bas", "figurantBas(1)", figurantBas(1)], ["Gens d'en bas", "figurantBas(2, fille)", figurantBas(2, {genre: "fille"})], ["Gens d'en bas", "figurantBas(3) parapluie", figurantBas(3, {parapluie: true})],
];
export type {V3};
