// Distribution du « Roi Démon » (a52, Anime Cube, partie 1, 21/12/2026 ; script : episodes/a52-roi-demon/script.md). Ville sainte
// de pierre claire, école en uniforme bordeaux. Même compte TikTok que La flamme blanche, La deuxième vie, Le cadeau vide, Doomsday,
// La lame rouge et Le Système : rien ne rappelle Milo, Kael, Sam, Riku, Yuna, Noa (Haru : noir à reflets bleu nuit en épis pleins de
// volume, blasé, veste bordeaux ; Aiko : cuivre, queue haute à grand nœud blanc ; Tenzo : prêtre ivoire et cramoisi, mitre, longue
// barbe blanche — le forgeron de La lame rouge est gris, bandé, en tablier).
// Style Anime Cube façon Moussa City (`styleAC` : contour noir, yeux détaillés agrandis, sourcils épais) sur TOUS les personnages.
// Têtes transparentes `tete-<nom>-1` (copies de tete-fig1-2) ; yeux dérivés par oeil_doux.py (+ iris_teinte.py), rangés À PART dans
// `yeuxRoiDemon.json` (outils/yeux2/exporter_roi_demon.py) et ajoutés ici à `YEUX5` à l'import : yeux5.json ne change pas.
// Haru 141 (02 blasé, brun foncé), Aiko 142 (08 ouvert, vert-ambre), Tenzo 143 (25 plissé, or pâle), le garçon moqueur 144 (04 mi-clos,
// bleu glacier), le professeur 145 (21 las, brun). Les yeux rouges de Haru = alias `harurouge` de l'œil 141 (iris rouge vif, contour
// du bas rouge) : même forme, il ne change que d'état (le Roi Démon se révèle).
// v2 (21/12/2026, demande de Sacha : « inspirés du style de la vidéo originale, mixés avec notre nouveau style ») : designs, couleurs,
// coiffures et tenues de la vidéo d'origine (Kuro, Leah, Malvar : `episodes/a52-roi-demon/reference/persos/`) sous notre style
// (`styleAC`) : gakuran bleu marine à liseré blanc (`gakuranArgent` / `gakuranOr` + mantelet marine bordé de blanc), Haru aux pointes
// de frange rouges (`animeHaru2`), Aiko aux cheveux blanc argenté et grands yeux bleus (œil 146, `animeAiko2`), Tenzo rasé à cheveux
// blancs, mitre blanche au soleil d'or, parements d'or et cape rouge ; paladins à casque d'or et lance. La v1 (uniforme bordeaux, Aiko
// cuivre au nœud blanc, Tenzo barbu) est gardée dans `TroupeRoiDemon-v1.ts.txt` et `out/t4/roi-demon/fiche-v1.jpg`.
import React from "react";
import {Perso4Props, Tenue4} from "./Perso4";
import {YEUX5, R5} from "./Yeux5";
import {VISAGES_A_CHARGER} from "./Visage4";
import {VISAGE_PERSO} from "./VisageAnime";
import YEUX_RD from "./yeuxRoiDemon.json";
import "./TenuesRoiDemon";
import {C_RD, C_RD2, COULEURS_VILLE} from "./TenuesRoiDemon";
import {figurant, TETES_FIGURANTS} from "./Troupe4";
import {styleAC} from "./StyleAC";
import {alea} from "./Tex4";
import {Gorgerin} from "./AccessoiresDeuxiemeVie";
import {BaguesTenzo, BarbeTenzo, Carre, LanceRD, LunettesEleve, LunettesProf, LunettesSoleilHaru, MedaillePaladin, MitreTenzo, MoustacheProf, RubanAiko} from "./AccessoiresRoiDemon";

/** Tenue + objet tenu (les objets en main ne font pas partie de Tenue4). */
export type TenueRD = Tenue4 & Partial<Pick<Perso4Props, "objetD" | "objetG">>;
const h = React.createElement;
const Frag = (...e: React.ReactNode[]) => h(React.Fragment, null, ...e);
const SC = (dy: number, interieur: number, exterieur = 0, courbe = 0) => ({dy, interieur, exterieur, courbe});

// ---- visages : yeux et têtes enregistrés à l'import (idempotent)
type Calque = {f?: string};
const Y = YEUX5 as Record<string, unknown>;
for (const [nom, y] of Object.entries(YEUX_RD as Record<string, unknown>)) {
	if (!Y[nom]) Y[nom] = y;
	const img = `tete-${nom}-1`; if (!VISAGES_A_CHARGER.includes(img)) VISAGES_A_CHARGER.push(img);
}
// yeux rouges de Haru : même œil, iris rouge vif et lumineux, pupille rouge sombre, contour du bas rouge
const hexRvb = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255);
const lum = (c: string) => {const [r, g, b] = hexRvb(c); return (Math.max(r, g, b) + Math.min(r, g, b)) / 2;};
const rouge = (l: number) => {const L = Math.min(0.72, Math.max(0.16, l)), v = (x: number) => Math.round(Math.min(1, Math.max(0, x)) * 255).toString(16).padStart(2, "0"); return "#" + v(Math.min(1, L * 1.9)) + v(L * 0.5) + v(L * 0.32);};
if (!Y.harurouge) {
	const c = JSON.parse(JSON.stringify(Y.haru)) as Record<string, Calque | Calque[]>;
	const passe = (k: string, f: (x: string) => string) => {const v = c[k]; if (!v) return; for (const q of (Array.isArray(v) ? v : [v])) if (typeof q.f === "string" && q.f.startsWith("#") && q.f.length === 7) q.f = f(q.f);};
	for (const k of ["disque", "fondIris", "facettes", "bordIris"]) passe(k, (x) => rouge(lum(x) * 1.9 + 0.12));
	passe("pupille", () => "#3a0406");
	passe("bas", (x) => rouge(lum(x) * 1.2 + 0.1));
	Y.harurouge = c;
	if (!VISAGES_A_CHARGER.includes("tete-harurouge-1")) VISAGES_A_CHARGER.push("tete-harurouge-1");
}

const tete = (nom: string, yeuxY: number) => ({visageImage: `tete-${nom}-1`, visageYeuxY: yeuxY, visageBoucheY: -0.05});
// ---- forme des corps (21/12/2026, retours de Sacha « rends la tête un peu plus carrée » et « réduis un peu la taille des corps ») :
// `teteCarree` et `corpsK` de Perso4 sur toute la troupe ; les accessoires de tête passent par `Carre` (déformés avec la tête).
/** Degré de carré de la tête (0 = ronde, rendu v2) et échelle du corps sous la tête (1 = v2), choisis sur `tete-carree.jpg` / `corps.jpg`. */
export const K_TETE = 0.8, K_CORPS = 0.82;
/** Applique la forme a52 à une tenue (tête carrée `k`, corps `c`) ; k = 0 et c = 1 : tenue inchangée. */
export const formeRD = <T extends Tenue4>(tn: T, k = K_TETE, c = K_CORPS): T => ({...tn, teteCarree: k || undefined, corpsK: c === 1 ? undefined : c,
	extraTete: tn.extraTete && k ? h(Carre, {k}, tn.extraTete) : tn.extraTete});
/** Gakuran de l'école (v2) : veste marine peinte (`gakuranArgent` pour Haru, `gakuranOr` pour les autres), mantelet marine bordé de
 *  blanc (le grand col blanc de l'original) ; `fille` = basque évasée sur le pantalon. */
const gakuranRD = (metal: "argent" | "or", fille = false): Partial<Tenue4> => ({habit: {type: "mesure", modele: metal === "argent" ? "gakuranArgent" : "gakuranOr", c1: C_RD2.marine},
	pelerine: C_RD2.marine, galon: C_RD2.blanc, ...(fille ? {jupe: C_RD2.marine, jupeModele: "basqueRD", jupeLong: 0.3} : {jupe: undefined, jupeModele: undefined, jupeLong: undefined}), jupeTablier: undefined});
const CREME = "#fcdfd0";
/** Après `styleAC` : retouches du visage de l'alias (joues, bouche, sourcils, pattes d'oie). */
const retouche = (t: Tenue4, o: Partial<(typeof VISAGE_PERSO)[string]>) => {const n = (t.visageImage ?? "").replace(/^tete-/, "").replace(/-\d+$/, ""); if (VISAGE_PERSO[n]) Object.assign(VISAGE_PERSO[n], o); return t;};

// ================================================================ Haru
// blasé : paupières mi-closes, sourcils plats et bas (le sourcil du style, relevé, lui donnait l'air étonné)
const EXPR_HARU = {
	neutre: {d: R5("neutre", {ferme: 0.3, iris: 1.02}), g: R5("neutre", {ferme: 0.3, iris: 1.02}), sourcil: SC(2, 2, -6, 2)},
	sourire: {d: R5("sourire", {ferme: 0.2}), g: R5("sourire", {ferme: 0.2}), bouche: "sourireCoin" as const, sourcil: SC(-10, -6, -10, 4)},
	// (21/12/2026) sourcils moins hauts que le « surpris » commun : ils restaient cachés sous la frange
	surpris: {sourcil: SC(-14, -14, -6, 6)},
};
const BASE_HARU: Tenue4 = {...tete("haru", -0.085), peau: CREME, iris: "#5a3a22", cheveux: "#1e2230", cheveux2: "#1e2230", coiffure: "animeHaru2", taille: 0.9,
	...gakuranRD("argent")} as Tenue4;
/** Haru, 11-12 ans, le Roi Démon (pouvoir caché à 1 %) : comme Kuro dans l'original, noirs relevés en épis vers le haut et l'arrière,
 *  pointes de la frange rouges ; gakuran marine à liseré blanc, boutons carrés et plaque d'argent ; œil 141 brun foncé en amande, trait
 *  d'eye-liner marqué, blasé au neutre (paupières mi-closes). */
const HARU_R: Tenue4 = styleAC(BASE_HARU, {sat: 1.1, expr: EXPR_HARU});
export const HARU: Tenue4 = formeRD(HARU_R);
/** Haru aux yeux rouges (le très gros plan final, l'éclair d'une demi-seconde) : iris rouge vif + halo additif sur les yeux. */
// (22/12/2026, retour de Sacha « pas une lueur chelou, vraiment rouge ») : œil 147 = œil 141 à l'iris rouge vif dans le modèle
// vectoriel (outils/yeux2/modele/oeil-147.json, exporté dans yeuxRoiDemon.json sous `harurouge`), plus de halo additif.
export const HARU_ROUGE: Tenue4 = formeRD(styleAC({...BASE_HARU, visageImage: "tete-harurouge-1", iris: "#e0101c"}, {sat: 1.0, expr: EXPR_HARU}));
// (22/12/2026, retour de Sacha « rapproche un peu les yeux de Haru ») : décalage des yeux vers le nez (dx en pixels de texture,
// + = vers la tempe), appliqué une seule fois aux alias de visage de Haru (normal, lunettes, rouge).
for (const a of ["haruac", "harurougeac"]) {
	const v = VISAGE_PERSO[a] as {oeil?: {k?: number; dx?: number; dy?: number}; _rapproche?: boolean} | undefined;
	if (v?.oeil && !v._rapproche) {v.oeil = {...v.oeil, dx: (v.oeil.dx ?? 0) - 36}; v._rapproche = true;}
}
/** Haru avec ses lunettes de soleil rondes (photos de classe) ; `lueur` 0…1 = lueur rouge derrière les verres. */
export const haruLunettes = (lueur = 0): Tenue4 => formeRD({...HARU_R, extraTete: h(LunettesSoleilHaru, {lueur})});
export const HARU_LUNETTES = haruLunettes(0);

// ================================================================ Aiko
const EXPR_AIKO = {
	neutre: {d: R5("neutre", {ouvre: 0.7, iris: 1.04}), g: R5("neutre", {ouvre: 0.7, iris: 1.04}), sourcil: SC(-14, -10, -12, 6)},
};
/** Aiko, 11-12 ans, fille d'un paladin mort contre les démons. Tête de la v1 (retour de Sacha : « Aiko était mieux avant ») :
 *  cuivre-orangé, queue de cheval haute au grand nœud blanc (`RubanAiko`), frange légère, œil 142 vert-ambre, joues ; uniforme marine
 *  v2 de l'école (gakuran à liseré blanc, boutons d'or, basque sur le pantalon noir) ; médaille de paladin de son père. */
const AIKO_R: Tenue4 = retouche(styleAC({...tete("aiko", -0.0585), peau: CREME, iris: "#8ab83a", cheveux: "#8e6450", cheveux2: "#a87058", coiffure: "animeAiko", taille: 0.88,
	...gakuranRD("or", true), extraTete: h(RubanAiko), extraBuste: h(MedaillePaladin)} as Tenue4, {sat: 1.2, expr: EXPR_AIKO}), {joues: 0.28});

// ================================================================ le Grand Prêtre Tenzo
// aimable en public (yeux plissés, sourire), dur quand il menace (paupières basses, sourcils froncés, bouche serrée)
const EXPR_TENZO = {
	neutre: {d: R5("neutre", {ferme: 0.32}), g: R5("neutre", {ferme: 0.32}), bouche: "sourire" as const, sourcil: SC(-8, -12, -6, 4)},
	sourire: {d: R5("ferme_heureux", {arc: 1.2}), g: R5("ferme_heureux", {arc: 1.2}), bouche: "sourire" as const, sourcil: SC(-12, -18, -4, 6)},
	colere: {d: R5("colere", {ferme: 0.2}), g: R5("colere", {ferme: 0.2}), bouche: "serre" as const, sourcil: SC(4, 40, -20, -4)},
	determine: {d: R5("determine", {ferme: 0.25}), g: R5("determine", {ferme: 0.25}), bouche: "serre" as const, sourcil: SC(2, 26, -12, 0)},
};
/** Le Grand Prêtre Tenzo (~65 ans, grand : 1,1), héros de la guerre des démons : version v1 (retour de Sacha : « le maître Tenzo était
 *  mieux avant ») : crâne rasé sous une haute mitre ivoire et or au soleil (`MitreTenzo`), longue barbe blanche (`BarbeTenzo`), sourcils
 *  blancs épais, longue robe ivoire et étole cramoisie brodée d'or, cape courte cramoisie, bagues ; œil 143 (plissé, or pâle).
 *  Expressions : `neutre` = aimable (sourire léger), `sourire` = yeux en croissants, `colere` / `determine` = dur. (La v2 façon Malvar
 *  — `TouffesTenzo`, `MitreTenzo2`, tenue `tenzo2` — reste dans les accessoires et les tenues, non utilisée.) */
const TENZO_R: Tenue4 = retouche(styleAC({...tete("tenzo", -0.0695), peau: "#f0cdb4", iris: "#d8b070", cheveux: "#f2efe8", coiffure: "chauve", taille: 1.1,
	habit: {type: "mesure", modele: "tenzo", c1: C_RD.ivoire}, jupe: C_RD.ivoire, jupeModele: "robeTenzo", jupeLong: 1.0,
	capeCourte: C_RD.cramoisi, capeDoublure: "#c89a3a",
	extraTete: Frag(h(BarbeTenzo, {key: "b"}), h(MitreTenzo, {key: "m"})), extraMainD: h(BaguesTenzo, {n: 1}), extraMainG: h(BaguesTenzo, {n: 2})},
{sat: 1.0, expr: EXPR_TENZO, sourcilEp: 3.4}), {sourcilC: "#f6f4ee", bouche: 2.0, pattes: 0.7});

export const AIKO: Tenue4 = formeRD(AIKO_R), TENZO: Tenue4 = formeRD(TENZO_R);
/** Les trois principaux sans la forme a52 (planches de comparaison : `formeRD(RONDS.haru, k, c)`). */
export const RONDS = {haru: HARU_R, aiko: AIKO_R, tenzo: TENZO_R};

// ================================================================ le garçon moqueur, le professeur
const EXPR_MOQUEUR = {
	neutre: {d: R5("neutre", {ferme: 0.22, bas: 0.06}), g: R5("neutre", {ferme: 0.08}), bouche: "coin" as const, sourcil: SC(-4, 8, -8, 2), sourcilG: SC(-22, -14, -14, 8)},
};
/** Le garçon moqueur (« Son aura, c'est moins mille ») : blond doré plaqué en raie de côté (`raieCote` ; la brosse `animeMoqueur`
 *  laissait une mèche plate sur la tempe de 3/4), rictus en coin au neutre, œil 144 (mi-clos, bleu glacier). */
export const MOQUEUR: Tenue4 = formeRD(styleAC({...tete("moqueur", -0.0852), peau: "#f6d6c0", iris: "#7ab0e1", cheveux: "#e2b640", cheveux2: "#f6d878", coiffure: "raieCote", taille: 0.93,
	...gakuranRD("or")} as Tenue4, {sat: 1.1, expr: EXPR_MOQUEUR}));
/** Le professeur (écrit le bulletin) : adulte (1,05), châtain grisonnant en raie de côté, lunettes rectangulaires, moustache, gilet gris
 *  sur chemise bleu pâle et cravate bordeaux ; œil 145 (las, brun). */
export const PROF: Tenue4 = formeRD(retouche(styleAC({...tete("prof", -0.0633), peau: "#f0cdb4", iris: "#79614c", cheveux: "#6b5a4c", coiffure: "raieCote", taille: 1.05,
	habit: {type: "mesure", modele: "profRD", c1: "#6f737c"},
	extraTete: Frag(h(MoustacheProf, {key: "m"}), h(LunettesProf, {key: "l"}))}, {expr: {neutre: {d: R5("neutre", {ferme: 0.2}), g: R5("neutre", {ferme: 0.2}), sourcil: SC(-8, -4, -4, 2)}}}), {bouche: 1.05}));

// ================================================================ figurants
/** Figurant sans les têtes aux yeux rouges ou roses (fig1 = œil 02 rouge, fig2 et fig4 = roses, rougis par `styleAC` : « les démons
 *  ont les yeux rouges »). */
const TETES_OK = TETES_FIGURANTS.filter(([n]) => !/tete-fig[124]-/.test(n));
const figurantRD = (graine: number, o: Parameters<typeof figurant>[1] = {}): Tenue4 => {
	const f = figurant(graine, o);
	if (/tete-fig[124]-/.test(f.visageImage ?? "")) {const [img, dy] = TETES_OK[graine % TETES_OK.length]; return {...f, visageImage: img, visageYeuxY: dy};}
	return f;
};
/** Élève de l'école (figurant) : tête, peau et coupe de `figurant()`, uniforme bordeaux (jupe plissée pour les filles), un sur quatre
 *  à lunettes rondes fines ; taille 0,86 à 0,95. Reproductible : même graine = même élève. */
export const eleveRD = (graine: number, o: {genre?: "garcon" | "fille"} = {}): Tenue4 => {
	const genre = o.genre ?? (graine % 2 ? "fille" : "garcon"), r = alea(9100 + graine * 31);
	const f = figurantRD(9000 + graine * 17, {maison: "village", genre});
	const lunettes = graine % 4 === 3;
	return formeRD(styleAC({...f, taille: 0.86 + r() * 0.09, ...gakuranRD("or", genre === "fille"), extraTete: lunettes ? h(LunettesEleve) : undefined} as Tenue4));
};
/** Villageois de la ville sainte (figurant) : habits de ville propres et vifs (tunique ceinturée ou robe à tablier). */
export const villageoisRD = (graine: number): Tenue4 => {
	const f = figurantRD(9500 + graine * 23, {maison: "village"}), i = graine % COULEURS_VILLE.length, fille = f.habit.type === "robe";
	return formeRD(styleAC({...f, habit: {type: "mesure", modele: fille ? `villageoiseRD${i}` : `villageoisRD${i}`, c1: COULEURS_VILLE[i]},
		jupe: fille ? COULEURS_VILLE[i] : undefined, jupeModele: fille ? `jupeVilleRD${i}` : undefined, jupeLong: fille ? 0.95 : undefined, jupeTablier: undefined}));
};
/** Paladin de l'escorte de Tenzo (adulte, 1,08), comme dans l'original : armure blanche et or au soleil, épaulières d'or en lames,
 *  gorgerin, gantelets, casque ouvert doré (visage visible), cape cramoisie, lance (`LanceRD` en objetD) ; `variante` 0 = casque d'or nu,
 *  1 = plumet blanc. */
export const paladinRD = (graine: number, variante: 0 | 1 = 0): TenueRD => {
	const f = figurantRD(9800 + graine * 11, {maison: "village", genre: "garcon"});
	return {...formeRD(styleAC({...f, taille: 1.08, habit: {type: "mesure", modele: "paladinRD", c1: C_RD.blanc, gant: "#d8b048"},
		jupe: undefined, jupeModele: undefined, jupeTablier: undefined,
		casque: "#e2b24a", casqueOuvert: true, plumet: variante ? "#f4f2ee" : undefined,
		epauliereLames: "#e2b24a", epauliereLis: C_RD.cramoisi, capeCourte: C_RD.cramoisi, capeDoublure: "#c89a3a",
		extraBuste: h(Gorgerin, {or: "#e2b24a", lis: C_RD.cramoisi})})), objetD: h(LanceRD)};
};
export const PALADIN_A = paladinRD(1, 0), PALADIN_B = paladinRD(4, 1);

/** Fiche : personnages principaux [nom, légende, tenue]. */
export const TROUPE_ROI_DEMON: [string, string, TenueRD][] = [
	["Haru", "héros · œil 141", HARU], ["Aiko", "œil 142", AIKO], ["Tenzo", "Grand Prêtre · œil 143", TENZO],
	["Le moqueur", "œil 144", MOQUEUR], ["Le prof", "œil 145", PROF],
];
