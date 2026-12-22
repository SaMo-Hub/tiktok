// Distribution de « Dix pas » (a55, Anime Cube, épisode unique, 22/12/2026 ; script : episodes/a55-dix-pas/script.md). Une ville ronde
// dans un mur, vive et propre ; dehors, les disparus vivent dans des tissus cousus et rapiécés. Même compte TikTok que La flamme blanche,
// Le Roi Démon, La main vide… : rien ne rappelle Milo, Kael, Haru, Eli ou Nao (Nino : châtain clair en bataille, veste JAUNE à capuche,
// écharpe rouge ; Timo : noir en pics, bandana rouge noué au front, aux deux âges). Silhouettes opposées (retour de Sacha, 22/12) :
// Nino en bataille (`animeNinoDP` : la raie au milieu `animeNinoDP2` a été refusée par Sacha le 22/12), Timo hérissé, pics visibles de face au-dessus du bandana (`herisse` de `animeTimoDP`).
// Style Anime Cube façon Moussa City (`styleAC` : contour noir, yeux détaillés agrandis, sourcils épais) sur TOUS, puis la forme a52
// (`formeRD` : tête carrée 0,8, corps 0,82 ; Nino à 6 ans : tête 0,5, corps 0,74, plus ronde et plus grosse pour son corps). Têtes
// transparentes `tete-<nom>-1` (copies de tete-fig1-2) ; yeux dérivés par oeil_doux.py (+ iris_teinte.py), rangés À PART dans
// `yeuxDixPas.json` (outils/yeux2/exporter_dix_pas.py, commandes dans son en-tête) et ajoutés ici à `YEUX5` à l'import : yeux5.json ne
// change pas. Nino 191 (Nino à 6 ans : même œil, alias `nino6dp`, agrandi ×1,3), Timo 192, garde 193, second garde 194, l'homme qui
// disparaît 195, le mari 196, la femme 197, la vieille dame 198, la mère 199. Noms suffixés « dp » (`garde2` et `mere` existent déjà).
import React from "react";
import * as THREE from "three";
import {Angles4, Perso4Props, Tenue4, repereMain4} from "./Perso4";
import {YEUX5, R5} from "./Yeux5";
import {VISAGES_A_CHARGER} from "./Visage4";
import YEUX_DP from "./yeuxDixPas.json";
import "./TenuesDixPas";
import {BAS_VILLE_DP, COULEURS_VILLE_DP, C_DP, TONS_DEHORS_DP} from "./TenuesDixPas";
import {figurant, TETES_FIGURANTS} from "./Troupe4";
import {styleAC} from "./StyleAC";
import {VISAGE_PERSO} from "./VisageAnime";
import {alea} from "./Tex4";
import {formeRD} from "./TroupeRoiDemon";
import {BandanaDP, CasqueNasalDP, CharbonDP, EcharpeDP} from "./AccessoiresDixPas";

const h = React.createElement;
const SC = (dy: number, interieur: number, exterieur = 0, courbe = 0) => ({dy, interieur, exterieur, courbe});

// ---- visages : yeux et têtes enregistrés à l'import (idempotent) ; Nino à 6 ans = copie de l'œil de Nino sous son propre nom
const Y = YEUX5 as Record<string, unknown>;
const YD = YEUX_DP as Record<string, unknown>;
for (const [nom, y] of [...Object.entries(YD), ["nino6dp", YD.ninodp] as [string, unknown]]) {
	if (!Y[nom]) Y[nom] = y;
	const img = `tete-${nom}-1`; if (!VISAGES_A_CHARGER.includes(img)) VISAGES_A_CHARGER.push(img);
}
const tete = (nom: string, yeuxY: number) => ({visageImage: `tete-${nom}-1`, visageYeuxY: yeuxY, visageBoucheY: -0.05});
const CREME = "#fcdfd0";
/** Champs hérités d'un figurant à vider (le figurant porte parfois cape, capuche, chapeau…). */
const NU = {jupe: undefined, jupeModele: undefined, jupeTablier: undefined, pelerine: undefined, capuche: undefined, cape: undefined, capeCourte: undefined,
	chapeau: undefined, casque: undefined, extraTete: undefined, extraBuste: undefined, echarpe: undefined, galon: undefined, col: undefined, etole: undefined} as Partial<Tenue4>;

// ================================================================ Nino
// sérieux, un peu inquiet : sourcils légèrement relevés côté nez ; `fermes` = yeux SERRÉS de peur (« Huit. Neuf. ») ; `emu` = joie qui pleure
const EXPR_NINO = {
	neutre: {d: R5("neutre", {ouvre: 0.9, iris: 1.06}), g: R5("neutre", {ouvre: 0.9, iris: 1.06}), sourcil: SC(-8, -8, -2, 2)},
	fermes: {d: R5("ferme", {arc: -0.5}), g: R5("ferme", {arc: -0.5}), bouche: "grimace" as const, sourcil: SC(4, 30, -14, -2), sueur: 0.5},
};
const BASE_NINO = {peau: CREME, iris: "#7a5a2a", cheveux: "#544c48", cheveux2: "#6a625c", coiffure: "animeNinoDP",
	habit: {type: "mesure", modele: "ninoDP", c1: C_DP.jaune}, capuche: C_DP.jauneF, capeDoublure: "#8a5a08", extraBuste: h(EcharpeDP, {c: C_DP.rouge})};
/** Nino, 12 ans, héros et narrateur (taille 0,85) : châtain clair en bataille (`animeNinoDP` ; la raie au milieu
 *  `animeNinoDP2` a été refusée par Sacha le 22/12), veste jaune soleil à capuche rabattue,
 *  boutons de bois, poche ventrale, écharpe rouge épaisse (`EcharpeDP` en extraBuste), pantalon brun-rouge, bottes ; œil 191 (04 ouvert d'enfant, noisette). */
export const NINO: Tenue4 = formeRD(styleAC({...tete("ninodp", -0.0658), ...BASE_NINO, taille: 0.85} as Tenue4, {sat: 0.55, expr: EXPR_NINO}));
/** Nino à 6 ans (souvenir, taille 0,62) : même tenue, tête plus ronde (`teteCarree` 0,5) et plus grosse pour son corps (`corpsK` 0,74),
 *  yeux agrandis ×1,3 (alias à lui, `nino6dp`). */
export const NINO6: Tenue4 = formeRD(styleAC({...tete("nino6dp", -0.0658), ...BASE_NINO, taille: 0.62} as Tenue4, {sat: 0.55, k: 1.3, expr: EXPR_NINO}), 0.5, 0.74);

// ================================================================ Timo
// malicieux et sûr de lui : `malice` = « T'en as mis, du temps » ; `emu` ; effort (pousser la porte) = `rage` (dents serrées, grimace)
const EXPR_TIMO = {
	neutre: {d: R5("neutre", {ferme: 0.12}), g: R5("neutre", {ferme: 0.12}), sourcil: SC(-6, 2, -8, 2)},
	malice: {d: R5("neutre", {ferme: 0.28, bas: 0.08}), g: R5("neutre", {ferme: 0.16, bas: 0.06}), bouche: "sourireCoin" as const, sourcil: SC(-6, -2, -8, 4), sourcilG: SC(-16, -12, -12, 6)},
};
const BASE_TIMO = {peau: CREME, iris: "#5a3a1e", cheveux: "#1e1c24", cheveux2: "#34303e", coiffure: "animeTimoDP"} as const;
/** Timo à 13 ans (souvenir, taille 0,88) : noir en pics relevés (`animeTimoDP`), bandana rouge vif noué au front, tunique bleu roi à col
 *  en V blanc, ceinture, pantalon sable ; œil 192 (08 un peu fermé, coin relevé, brun). */
export const TIMO13: Tenue4 = formeRD(styleAC({...tete("timodp", -0.0796), ...BASE_TIMO, taille: 0.88,
	habit: {type: "mesure", modele: "timo13DP", c1: C_DP.bleu}, extraTete: h(BandanaDP, {c: C_DP.rouge})} as Tenue4, {sat: 0.55, expr: EXPR_TIMO}));
/** Timo à 19 ans (dehors, taille 1,05) : même coiffure, bandana rouge délavé et effiloché, tunique de quatre tissus cousus (ocre, lin,
 *  bleu délavé, rouge délavé) à pièces et coutures, manches retroussées, ceinture de corde, pantalon terre à genouillère olive. */
export const TIMO: Tenue4 = formeRD(styleAC({...tete("timodp", -0.0796), ...BASE_TIMO, taille: 1.05,
	habit: {type: "mesure", modele: "timo19DP", c1: C_DP.ocre}, extraTete: h(BandanaDP, {c: "#b8483e", use: true})} as Tenue4, {sat: 0.55, expr: EXPR_TIMO}));
/** Timo à 19 ans qui tient son bâton de charbon : `objetG` à passer à Perso4 (main gauche, la droite reste libre pour le ballon). */
export const CHARBON_DP = h(CharbonDP);

// ================================================================ les gardes
// `cri` = « Au feu ! » ; `peur` (+ pose `MAIN_YEUX_DP`) ; `choque` = stupéfait ; `emu`
const EXPR_GARDE = {neutre: {d: R5("neutre", {ferme: 0.18}), g: R5("neutre", {ferme: 0.18}), sourcil: SC(0, 18, -10, 0)}};
const BASE_GARDE = {habit: {type: "mesure", modele: "gardeDP", c1: C_DP.rouge}} as const;
/** Le garde sans casque (fin : il le retire) — taille 1,1, voix `come` : brun-noir court (`courtNet`), tabard
 *  rouge bordé d'or à l'emblème de la ville (anneau d'or et sa porte), manches de maille, gants à crispin, bottes hautes ; œil 193 (01
 *  mi-clos, gris). */
export const GARDE_DP_TETE: Tenue4 = formeRD(styleAC({...tete("gardedp", -0.0955), ...BASE_GARDE, peau: "#eab894", iris: "#7a8090", cheveux: "#2e2622", coiffure: "courtNet", taille: 1.1} as Tenue4, {sat: 1.0, expr: EXPR_GARDE}));
/** Le garde avec son casque rond à nasal (bombe d'acier, bord, arête et nasal dorés). */
export const GARDE_DP: Tenue4 = formeRD({...GARDE_DP_TETE, teteCarree: undefined, corpsK: undefined, extraTete: h(CasqueNasalDP)});
/** Le second garde (pousse la porte avec le premier), taille 1,05 : même uniforme et même casque, peau mate, œil 194 (21, brun). */
export const GARDE2_DP_TETE: Tenue4 = formeRD(styleAC({...tete("garde2dp", -0.0618), ...BASE_GARDE, peau: "#b07650", iris: "#5a3a22", cheveux: "#1a1616", coiffure: "fonduTexture", taille: 1.05} as Tenue4, {sat: 0.7, expr: EXPR_GARDE}));
export const GARDE2_DP: Tenue4 = formeRD({...GARDE2_DP_TETE, teteCarree: undefined, corpsK: undefined, extraTete: h(CasqueNasalDP)});

// ================================================================ la ville : l'homme, le couple, la mère
/** L'homme qui disparaît au dixième pas (adulte, taille 1,0) : tunique orange vif (se lit sur l'herbe vue du mur), col blanc, ceinture
 *  bleue, pantalon sable ; cheveux châtain foncé `raieCote` ; œil 195 (11, bleu). */
export const HOMME_DP: Tenue4 = formeRD(styleAC({...tete("hommedp", -0.0718), peau: "#f1cfae", iris: "#3a6ab0", cheveux: "#3a2e2a", coiffure: "raieCote", taille: 1.0,
	habit: {type: "mesure", modele: "hommeDP", c1: C_DP.orange}} as Tenue4, {sat: 1.0}));
const EXPR_RAVI = {neutre: {d: R5("neutre", {ferme: 0, ouvre: 1.08, iris: 1.1}), g: R5("neutre", {ferme: 0, ouvre: 1.08, iris: 1.1}), bouche: "grandSourire" as const, sourcil: SC(-20, -24, -4, 6)}};
/** Le mari « vue sur mur » (taille 1,02) : chemise moutarde à fleurs bleues, col ouvert, pantalon gris-bleu, chaussons rouges ; brun
 *  `fonduTexture`, peau dorée ; œil 196 (17, vert). Neutre = ravi (grand sourire). */
export const COUPLE_DP_A: Tenue4 = formeRD(styleAC({...tete("maridp", -0.0728), peau: "#e6b892", iris: "#4a8a4a", cheveux: "#2a2026", coiffure: "fonduTexture", taille: 1.02,
	habit: {type: "mesure", modele: "mariDP", c1: C_DP.moutarde}} as Tenue4, {sat: 1.0, expr: EXPR_RAVI}));
/** La femme « vue sur mur » (taille 0,96) : robe de chambre violette à pois blancs, revers et ceinture roses, chaussons roses ;
 *  cheveux noirs `chignonTire` ; œil 197 (20, cils, bleu-vert). Neutre = ravie. */
export const COUPLE_DP_B: Tenue4 = formeRD(styleAC({...tete("femmedp", -0.0625), peau: "#f8dccb", iris: "#3a8a90", cheveux: "#1e1a20", coiffure: "chignonTire", taille: 0.96,
	habit: {type: "mesure", modele: "femmeDP", c1: C_DP.violet}, jupe: C_DP.violet, jupeModele: "peignoirDP", jupeLong: 0.8} as Tenue4, {sat: 1.0, expr: EXPR_RAVI}));
/** La mère de Nino et Timo (ville, taille 0,95) : brun moyen, frange balayée, queue basse (`animeMereDP`), robe turquoise à col claudine
 *  blanc, ceinture jaune nouée ; œil 199 (15 doux, cils, brun). `choque`, `emu` (pleure de joie). */
export const MERE_DP: Tenue4 = formeRD(styleAC({...tete("meredp", -0.0645), peau: CREME, iris: "#6a4a26", cheveux: "#3a2e2e", cheveux2: "#4a3c3a", coiffure: "animeMereDP", taille: 0.95,
	habit: {type: "mesure", modele: "mereDP", c1: C_DP.turquoise}, jupe: C_DP.turquoise, jupeModele: "jupeMereDP", jupeLong: 0.9} as Tenue4, {sat: 0.55,
	expr: {neutre: {d: R5("neutre", {ferme: 0.1}), g: R5("neutre", {ferme: 0.1}), bouche: "sourire" as const, sourcil: SC(-10, -14, 0, 4)}}}));

// ================================================================ dehors : la vieille dame aux ballons
/** La vieille dame qui écrit sur un ballon (dehors, taille 0,9) : chignon blanc tiré (`chignonTire` : la frange de `animeVieilleMV` tombait sur ses yeux, placés plus haut), robe de lin couverte de pièces cousues
 *  (bleu, rouge, olive), châle moutarde (pèlerine) à galon crème ; œil 198 (25 adouci, cils fins, bleu-gris). Neutre = sourire doux. */
export const VIEILLE_DP: Tenue4 = formeRD(styleAC({...tete("vieilledp", -0.0668), peau: "#e8bf9e", iris: "#5a7a98", cheveux: "#bcbcc6", cheveux2: "#8e8e9a", coiffure: "chignonTire", taille: 0.9,
	habit: {type: "mesure", modele: "vieilleDP", c1: C_DP.lin}, jupe: C_DP.lin, jupeModele: "robeVieilleDP", jupeLong: 1.0, pelerine: "#c89a2e", galon: "#f0e6cc"} as Tenue4,
	{sat: 1.0, expr: {neutre: {d: R5("neutre", {ferme: 0.24}), g: R5("neutre", {ferme: 0.24}), bouche: "sourire" as const, sourcil: SC(-8, -16, 2, 2)}}}));
if (VISAGE_PERSO.vieilledpac) Object.assign(VISAGE_PERSO.vieilledpac, {pattes: 0.8});
// bouches des gardes plus grandes : « Au feu ! » et « Hé ! Petit ! » se lisent en gros plan sous le nasal
for (const n of ["gardedpac", "garde2dpac"]) if (VISAGE_PERSO[n]) Object.assign(VISAGE_PERSO[n], {bouche: 1.6});

// ================================================================ foules
/** Têtes de figurants sans yeux rouges ou roses sous `styleAC` (fig1, fig2, fig4, fig6 écartées comme en a52 et a54). */
const TETES_OK = TETES_FIGURANTS.filter(([n]) => !/tete-fig[1246]-/.test(n));
const PEAUX = ["#f8dccb", "#f1cfae", "#e6b892", "#d29a72", "#b07650", "#8a5a3c", "#6a4330"];
// teintes peu saturées : `styleAC` + `eclAC` poussent tout brun chaud vers l'orange vif
const CHEVEUX = ["#2a2026", "#4a3a32", "#5e4c40", "#9a8a72", "#3a3038", "#6a5a52", "#2a3550", "#1a1616"];
const BLANCS = ["#e4e2e6", "#c8c6cc", "#a8a6ae"];
const COUPES_G = ["courtNet", "fonduTexture", "afroCourt", "bol", "raieCote", "miLongs"] as const;
const COUPES_F = ["longsLisses", "carreFrange", "tresses", "chignonTire", "raieMilieu", "couettes"] as const;
const ECHARPES = ["#b8483e", "#c89a2e", "#4a6aa8", "#7a8c38", "#8a5a8a"];
type OptsFig = {genre?: "garcon" | "fille"; taille: number; adulte: boolean; vieux?: boolean};
const fig = (monde: "ville" | "dehors", graine: number, o: OptsFig): Tenue4 => {
	const r = alea((monde === "ville" ? 12101 : 12701) + graine * 97), tire = <T,>(l: readonly T[]): T => l[Math.floor(r() * l.length) % l.length];
	const genre = o.genre ?? (graine % 2 ? "fille" : "garcon");
	const [img, dy] = TETES_OK[(graine * 3 + (monde === "ville" ? 1 : 2)) % TETES_OK.length];
	const f = figurant((monde === "ville" ? 12000 : 12500) + graine * 13, {maison: "village", genre});
	const robe = genre === "fille" && r() < 0.6;
	let habit: Tenue4["habit"], jupe: string | undefined, jupeModele: string | undefined;
	if (monde === "ville") {
		const c = graine % COULEURS_VILLE_DP.length, bas = (graine * 7 + 1) % BAS_VILLE_DP.length;
		habit = {type: "mesure", modele: robe ? `robeVilleDP${c}` : `villeDP${c}-${bas}`, c1: COULEURS_VILLE_DP[c]};
		jupe = robe ? COULEURS_VILLE_DP[c] : undefined; jupeModele = robe ? `jupeVilleDP${c}` : undefined;
	} else {
		const i = graine % 12, ton = TONS_DEHORS_DP[(i + 2) % TONS_DEHORS_DP.length];
		habit = {type: "mesure", modele: robe ? `robeDehorsDP${i}` : `dehorsDP${i}`, c1: TONS_DEHORS_DP[i % TONS_DEHORS_DP.length]};
		jupe = robe ? ton : undefined; jupeModele = robe ? `jupeDehorsDP${i}` : undefined;
	}
	const echarpe = monde === "dehors" && r() < 0.4 ? tire(ECHARPES) : undefined;
	return formeRD(styleAC({...f, ...NU, visageImage: img, visageYeuxY: dy, peau: tire(PEAUX), cheveux: o.vieux ? tire(BLANCS) : tire(CHEVEUX),
		coiffure: genre === "fille" ? tire(COUPES_F) : tire(COUPES_G), taille: o.taille, iris: undefined, habit, jupe, jupeModele,
		jupeLong: jupe ? (o.adulte ? 0.95 : 0.5) : undefined, echarpe} as Tenue4));
};
/** Foule de la VILLE : couleurs vives et propres (10 couleurs franches, une tunique sur trois à rayures, robes), adultes (1,0 à 1,15) et
 *  un sur quatre enfant (0,62 à 0,75). Reproductible (même graine = même personne). */
export const fouleVille = (graine: number): Tenue4 => {
	const r = alea(12301 + graine * 7), enfant = graine % 4 === 3;
	return fig("ville", graine, {taille: enfant ? 0.62 + r() * 0.13 : 1.0 + r() * 0.15, adulte: !enfant});
};
/** Foule de DEHORS (les disparus et leurs descendants) : tissus cousus et rapiécés (lin, ocre, terre, grège, pièces de couleur, coutures,
 *  ceinture de corde, bandes aux chevilles), écharpes tricotées (2 sur 5) ; adultes, un sur cinq vieux (cheveux blancs), un sur quatre
 *  enfant ; toutes les peaux. */
export const fouleDehors = (graine: number): Tenue4 => {
	const r = alea(12901 + graine * 7), enfant = graine % 4 === 3, vieux = !enfant && graine % 5 === 1;
	return fig("dehors", graine, {taille: enfant ? 0.62 + r() * 0.13 : vieux ? 0.92 + r() * 0.08 : 1.0 + r() * 0.15, adulte: !enfant, vieux});
};

// ================================================================ poses utiles
/** Les deux bras serrent un ballon de rayon ~0,7 devant la poitrine (Timo, Nino) : centre du ballon = `centreBallonDP(props)`. */
export const PRISE_BALLON_DP: Angles4 = {brasD: [38, -16, 56, 12, 10, 0], brasG: [38, -16, 56, 12, 10, 0]};
/** Une main sur les yeux (le garde qui jette le ballon au feu sans regarder) : bras droit plié devant le visage. */
export const MAIN_YEUX_DP: Angles4 = {brasD: [58, -30, 146, 10, 0], brasG: [6, 8, 16, 0], cou: [-8, 0, 0]};
/** Centre (monde) d'un ballon tenu par `PRISE_BALLON_DP` : milieu des deux paumes, un peu devant. À calculer avec les props complètes du
 *  personnage (pos, lacet, taille, corpsK, pose `a`). */
export const centreBallonDP = (p: Perso4Props, avance = 0.18): THREE.Vector3 => {
	const a = new THREE.Vector3().setFromMatrixPosition(repereMain4(p, -1)), b = new THREE.Vector3().setFromMatrixPosition(repereMain4(p, 1));
	const m = a.add(b).multiplyScalar(0.5), l = THREE.MathUtils.degToRad(p.lacet ?? 0);
	return m.add(new THREE.Vector3(Math.sin(l) * avance, 0, Math.cos(l) * avance));
};

/** Fiche : personnages principaux [nom, légende, tenue]. */
export const TROUPE_DIX_PAS: [string, string, Tenue4][] = [
	["Nino", "héros · 12 ans · œil 191", NINO], ["Nino 6 ans", "souvenir · œil 191", NINO6], ["Timo", "19 ans · œil 192", TIMO], ["Timo 13 ans", "souvenir · œil 192", TIMO13],
	["Le garde", "œil 193", GARDE_DP], ["Le second garde", "œil 194", GARDE2_DP], ["L'homme", "œil 195", HOMME_DP], ["Le mari", "œil 196", COUPLE_DP_A],
	["La femme", "œil 197", COUPLE_DP_B], ["La vieille dame", "dehors · œil 198", VIEILLE_DP], ["La mère", "œil 199", MERE_DP],
];
