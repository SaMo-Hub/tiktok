// Contrôle des décors et du sabre de « La lame rouge » (a43, 20/12/2026) : une image par vue, silhouettes Perso4 neutres
// (figurants) pour l'échelle, sabre `SabreAme` tenu en main dans chaque état. Coordonnées LOCALES du lieu (ajoutées à son origine).
// Rendu (entrée à part, indépendante des épisodes en cours) :
//   ../../node_modules/.bin/remotion render src/index-lame-rouge-decors.tsx TestLameRouge out/t4/lame-rouge/vues --sequence --image-format=jpeg --concurrency=1
// puis /usr/bin/python3 outils/planche_lame_rouge_decors.py → out/t4/lame-rouge/decors.jpg et sabre.jpg ;
// `--props='{"nom":"…"}'` (une vue) ou `{"vue":{…}}` (surcharge d'un cadrage).
import React from "react";
import {AbsoluteFill, getInputProps, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Angles4, Perso4, Perso4Props, Tenue4, repereMain4, usePret4} from "./Perso4";
import {Cam4, V3, Vue4} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {LIEUX, Lieu} from "./Decors4";
import {figurant} from "./Troupe4";
import {pose} from "./Poses4";
import {ECL_LR, LIEUX_LR, LR, placesCercle, placesRangs} from "./LieuxLameRouge";
import {ChocLames, CouleurSabre, FourreauHanche, MoitieSabre, SabreAme, SabreProps, pointSabre, priseDeuxMains} from "./SabreAme";

type NomLieu = keyof typeof LIEUX_LR | "terrasse" | "dvTrone";
const REG: Record<NomLieu, Lieu> = {...(LIEUX_LR as Record<keyof typeof LIEUX_LR, Lieu>), terrasse: LIEUX.terrasse, dvTrone: LIEUX.dvTrone};
type Acteur = {tenue: Tenue4; pos: V3; lacet: number; a?: Angles4; expr?: Perso4Props["expr"]; sabre?: SabreProps; deuxMains?: boolean; fourreau?: boolean; taille?: number};
export type VueLR = {nom: string; lieu: NomLieu; de: V3; vers: V3; fov?: number; flou?: number; ecl?: Partial<Eclairage4Props>; props?: Record<string, unknown>; acteurs?: Acteur[]; sujet?: V3; rayon?: number;
	monde?: (w: (p: V3) => V3, mains: THREE.Matrix4[]) => React.ReactNode;
	/** cadrage calculé sur la lame du premier acteur : point `s` (0 garde … 1 pointe), distance `d`, azimut `az` (° autour de l'acteur,
	 *  0 = devant lui, + = vers sa gauche), élévation `el` (°) */
	surSabre?: {d: number; az: number; el: number; s?: number}};

// ---------------------------------------------------------------- figurants et poses
const FIG = (g: number) => figurant(g, {maison: "village"});
const ELEVE = (g: number) => figurant(g + 40, {maison: "village"});
const A = (tenue: Tenue4, p: V3, lacet: number, extra: Partial<Acteur> = {}): Acteur => ({tenue, pos: p, lacet, ...extra});
const BRAS = {brasD: [6, 8] as [number, number], brasG: [6, 8] as [number, number]};
/** Garde à deux mains (chudan) : bras droit en avant, lame vers l'avant et le haut ; le bras gauche est calculé par `priseDeuxMains`. */
const GARDE: Angles4 = {...pose("repos"), brasD: [52, -12, 38, 0, 0], brasG: [40, 10, 40], cou: [4, 0, 0]};
const GARDE_ANGLE = 18;
/** Lame dressée devant l'épaule (une main), pour les gros plans de lame. */
const DRESSE: Angles4 = {...pose("repos"), brasD: [34, 30, 80, -4, 0], brasG: [8, 8, 12], cou: [4, -12, 0]};
/** Lame levée au-dessus de la tête (cour rouge). */
const LEVE: Angles4 = {...pose("repos"), brasD: [165, 18, 12, 0, 0], brasG: [20, 12, 20], cou: [-8, 0, 0]};
/** Assise au bord du lit, sabre en travers des genoux (posé dans les deux mains). */
const ASSISE: Angles4 = {...pose("assis"), brasD: [22, -6, 34, 0, 0], brasG: [22, -6, 34, 0, 0], cou: [16, 0, 0]};
/** Sabre posé à plat en travers des cuisses d'un personnage assis au bord du lit (LR.chambre.yuna) : garde côté droit du personnage. */
const surGenoux = (w: (p: V3) => V3, s: Partial<SabreProps>) => <group position={w([LR.chambre.yuna[0] - 1.35, LR.chambre.genouxSabre, LR.chambre.yuna[2] + 1.15])} rotation={[0, 0, -Math.PI / 2]}><SabreAme cadre="lame" couleur="rouge" age={1.3} {...s} /></group>;
const sab = (couleur: CouleurSabre, o: Partial<SabreProps> = {}): SabreProps => ({couleur, allume: 1, age: 1.3, lumiere: 12, ...o});

const C = LR.cour, E = C.estrade.y, D = C.duel.c;
const rangs = placesRangs(6), cercle = placesCercle(12, 9.5);

export const VUES_LR: VueLR[] = [
	// ======================================================== cour de l'école (matin doré)
	{nom: "cour-large", lieu: "lrCour", de: [14, 15, 34], vers: [0, 5, -14], fov: 52,
		acteurs: [A(FIG(7), C.estrade.directeur, 0, {a: BRAS}), ...rangs.map((q, i) => A(ELEVE(i), [q.x, 0, q.z], q.lacet, {a: BRAS, fourreau: true}))], sujet: [0, 4.5, -3], rayon: 8},
	{nom: "cour-estrade", lieu: "lrCour", de: [3, 4.2, 4], vers: [0, 7.2, -17], fov: 46, flou: 1,
		acteurs: [A(FIG(7), C.estrade.directeur, 0, {a: BRAS, expr: "neutre"})], sujet: [0, E + 4.7, -17], rayon: 3},
	{nom: "cour-contrechamp", lieu: "lrCour", de: [-2, 6.5, -16], vers: [2, 6, 40], fov: 56,
		acteurs: [A(ELEVE(3), [1, 0, 6], 200, {a: BRAS, fourreau: true}), A(ELEVE(4), [-3, 0, 9], 170, {a: BRAS})], sujet: [1, 4.5, 6], rayon: 4},
	{nom: "cour-galerie", lieu: "lrCour", de: [-12, 4.6, 12], vers: [-22.5, 4.4, -8], fov: 50, flou: 0.5,
		acteurs: [A(ELEVE(8), [-19.6, 0, -6], 150, {a: BRAS, fourreau: true})], sujet: [-19.6, 4.5, -6], rayon: 3},
	{nom: "cour-pin", lieu: "lrCour", de: [-2, 5, 10], vers: [-15, 7, 23], fov: 54, sujet: [-15, 6, 21], rayon: 4},
	{nom: "cour-grille", lieu: "lrCour", de: [6.5, 4.6, -9], vers: [13.5, 3.2, -21.6], fov: 46, flou: 1, props: {grille: 1},
		acteurs: [A(FIG(7), [16.2, 0, -17.6], 200, {a: BRAS})], sujet: [16.2, 4.6, -17.6], rayon: 3},
	{nom: "cour-grille-ouverte", lieu: "lrCour", de: [12.6, 3.4, -12], vers: [13.5, 2.2, -24], fov: 40, props: {grille: 0}, sujet: [13.5, 2, -21.6], rayon: 3},
	{nom: "cour-duel", lieu: "lrCour", de: [0.5, 5.4, 19], vers: [0, 4.6, 6], fov: 42, flou: 1.5,
		acteurs: [A(ELEVE(1), [-2.6, 0, 6], 90, {a: GARDE, deuxMains: true, sabre: sab("or", {garniture: "darius"})}), A(FIG(12), [2.6, 0, 6], -90, {a: GARDE, deuxMains: true, sabre: sab("or", {peinture: 1})}),
			...cercle.slice(4, 10).map((q, i) => A(ELEVE(i + 20), [q.x, 0, q.z], q.lacet, {a: BRAS, fourreau: true}))],
		monde: () => <ChocLames p={[0, 5.0, 6]} age={0.06} couleur="or" />, sujet: [0, 4.6, 6], rayon: 4},
	{nom: "cour-rouge", lieu: "lrCour", de: [-3, 3.4, 12.5], vers: [0, 6.0, 6], fov: 46, ecl: ECL_LR.courRouge(1), props: {rouge: 1, rougeP: [0.6, 8.4, 6]},
		acteurs: [A(FIG(12), [0, 0, 6], 0, {a: LEVE, expr: "colere", sabre: sab("rouge", {lumiere: 14})}), ...cercle.slice(2, 12).map((q, i) => A(ELEVE(i + 20), [q.x, 0, q.z], q.lacet, {a: BRAS, fourreau: true}))],
		sujet: [0, 4.7, 6], rayon: 4},
	{nom: "cour-rouge-large", lieu: "lrCour", de: [14, 16, 30], vers: [0, 3, 2], fov: 50, ecl: ECL_LR.courRouge(1), props: {rouge: 1, rougeP: [0.6, 8.4, 6]},
		acteurs: [A(FIG(12), [0, 0, 6], 0, {a: LEVE, sabre: sab("rouge", {lumiere: 14})}), ...cercle.map((q, i) => A(ELEVE(i + 20), [q.x, 0, q.z], q.lacet, {a: BRAS}))], sujet: [0, 4.7, 6], rayon: 8},
	{nom: "cour-soir", lieu: "lrCour", de: [6, 5, 8], vers: [12, 4, -20], fov: 46, ecl: ECL_LR.courSoir, props: {grille: 0.3},
		acteurs: [A(ELEVE(2), [10.5, 0, -12], 200, {a: BRAS, sabre: sab("rouge", {lumiere: 10}), expr: "peur"}), A(FIG(9), [12.5, 0, -13], 200, {a: BRAS})], sujet: [10.5, 4.6, -12], rayon: 3},
	{nom: "cour-nuit", lieu: "lrCour", de: [9, 6, 22], vers: [-2, 5, -12], fov: 52, ecl: ECL_LR.courNuit, props: {nuit: 1}, sujet: [0, 4, -8], rayon: 6},
	// ======================================================== forge
	{nom: "forge-large", lieu: "lrForge", de: [-6.2, 5.6, 6.6], vers: [1.2, 2.4, -5], fov: 60,
		acteurs: [A(FIG(31), LR.forge.forgeron, 180, {a: {...pose("repos"), brasD: [70, 10, 40, 0, 0]}})], sujet: [0, 4.6, 0.9], rayon: 3},
	{nom: "forge-contrechamp", lieu: "lrForge", de: [2.2, 4.6, -4.0], vers: [0.2, 3.6, 8], fov: 58, props: {porte: 0.6},
		acteurs: [A(FIG(31), [-2.6, 0, 2.4], 150, {a: BRAS})], sujet: [-2.6, 4.6, 2.4], rayon: 3},
	{nom: "forge-enclume-doree", lieu: "lrForge", de: [3.2, 4.2, 3.2], vers: [0, 2.0, -1.2], fov: 40, flou: 2, props: {dore: 1}, sujet: [0, 2.3, -1.2], rayon: 3},
	{nom: "forge-etabli", lieu: "lrForge", de: [4.6, 4.3, 0.4], vers: [7.9, 2.6, 2.6], fov: 42, flou: 2, props: {bougie: 0.4}, sujet: [7.9, 2.6, 2.6], rayon: 3},
	{nom: "forge-lames", lieu: "lrForge", de: [-3.4, 4.4, 5.8], vers: [-8.6, 2.8, 0.4], fov: 48, flou: 1,
		acteurs: [A(FIG(31), [-6.6, 0, -1.6], -95, {a: {...pose("repos"), brasD: [80, 0, 30, 0, 0]}})], sujet: [-6.6, 4.6, -1.6], rayon: 3},
	{nom: "forge-rouge", lieu: "lrForge", de: [2.6, 4.4, 4.6], vers: [0, 2.8, -1.2], fov: 48, ecl: ECL_LR.forgeRouge(1), props: {rouge: 1, rougeP: [0.2, 3.1, -1.0]},
		acteurs: [A(FIG(31), [-1.6, 0, 1.0], 140, {a: BRAS})], sujet: [-1.6, 4.6, 1.0], rayon: 3,
		monde: (w) => <group position={w([0.6, 2.42, -1.2])} rotation={[0, 0, -Math.PI / 2]}><group rotation={[0, Math.PI / 2, 0]}><SabreAme cadre="lame" couleur="rouge" allume={1} age={1.3} lumiere={8} /></group></group>},
	{nom: "forge-aube", lieu: "lrForge", de: [-2.6, 4.2, -3.6], vers: [2.6, 3.2, 8], fov: 54, ecl: ECL_LR.forgeAube, props: {aube: 1, braises: 0.3, dore: 1, bougie: 0.05},
		sujet: [1, 3, 3], rayon: 4},
	// ======================================================== chambre (nuit) et souvenir
	{nom: "chambre-image0", lieu: "lrChambre", de: [0.7, 4.2, 3.5], vers: [-0.6, 2.7, -1.4], fov: 50, flou: 3, ecl: ECL_LR.chambreRouge(1), props: {rouge: 1},
		acteurs: [A(FIG(44), LR.chambre.yuna, 0, {a: ASSISE, expr: "peur"})], sujet: [-0.6, 3.6, -1.0], rayon: 2.6,
		monde: (w) => surGenoux(w, {allume: 1, lumiere: 10})},
	{nom: "chambre-nuit", lieu: "lrChambre", de: [4.6, 4.4, 3.6], vers: [-1, 1.8, -2.4], fov: 60, ecl: ECL_LR.chambre,
		acteurs: [A(FIG(44), LR.chambre.yuna, 0, {a: ASSISE})], sujet: [-0.6, 3.6, -1.0], rayon: 3, monde: (w) => surGenoux(w, {couleur: "eteint"})},
	{nom: "souvenir", lieu: "lrMaison", de: [6.4, 3.0, 1.6], vers: [0.8, 2.4, -2.0], fov: 52, ecl: ECL_LR.souvenir(0.7), props: {rouge: 0.75, lame: 0.8, ouvert: 0.3},
		acteurs: [A(FIG(50), LR.maison.enfant, 130, {a: {...pose("repos"), brasD: [120, -40, 100, 0, 0], brasG: [120, -40, 100, 0, 0]}, expr: "peur", taille: 0.72})], sujet: [-0.4, 3.0, -1.3], rayon: 2.4},
	{nom: "souvenir-rouge", lieu: "lrMaison", de: [5.0, 2.2, 1.8], vers: [0.6, 2.6, -2.4], fov: 52, ecl: ECL_LR.souvenir(1), props: {rouge: 1, lame: 1, ouvert: 0.6},
		acteurs: [A(FIG(50), LR.maison.enfant, 130, {a: BRAS, expr: "fermes", taille: 0.72})], sujet: [-0.4, 3.0, -1.3], rayon: 2.4},
	// ======================================================== échelle des couleurs : remparts bleus, trône or
	{nom: "remparts-bleu", lieu: "terrasse", de: [8, 5.2, 9], vers: [-4, 5.4, -14], fov: 48, ecl: ECL_LR.remparts,
		acteurs: [0, 1, 2].map((i) => A(FIG(60 + i), [-1 + i * 3.4, 0, -6 - i * 2.2], 20, {a: DRESSE, sabre: sab("bleu", {angle: 0, roule: 90, lumiere: 9})})), sujet: [2.4, 4.6, -8.2], rayon: 6},
	{nom: "trone-or", lieu: "dvTrone", de: [3, 6.5, -14], vers: [0, 6, -38], fov: 46, flou: 1, ecl: ECL_LR.trone, props: {cristalK: 0},
		acteurs: [A(FIG(70), [-2.4, 2.5, -31], 15, {a: DRESSE, sabre: sab("or", {angle: 0, roule: 90, garniture: "darius"})}), A(FIG(71), [2.4, 2.5, -31], -15, {a: DRESSE, sabre: sab("or", {angle: 0, roule: 90, garniture: "darius"})})],
		sujet: [0, 7, -31], rayon: 5},
	// ======================================================== sabre (planche « sabre ») : gros plans en main
	{nom: "sabre-eteint", lieu: "lrCour", de: [0, 0, 0], vers: [0, 0, 0], fov: 38, flou: 2, surSabre: {d: 7.5, az: 70, el: 6}, acteurs: [A(FIG(12), [0, 0, 4], 20, {a: GARDE, deuxMains: true, expr: "determine", sabre: sab("eteint", {angle: GARDE_ANGLE})})], sujet: [0, 4.7, 4], rayon: 3},
	{nom: "sabre-bleu", lieu: "lrCour", de: [0, 0, 0], vers: [0, 0, 0], fov: 38, flou: 2, surSabre: {d: 7.5, az: 70, el: 6}, ecl: ECL_LR.courNuit, props: {nuit: 1}, acteurs: [A(FIG(12), [0, 0, 4], 20, {a: GARDE, deuxMains: true, expr: "determine", sabre: sab("bleu", {angle: GARDE_ANGLE, garniture: "eleve"})})], sujet: [0, 4.7, 4], rayon: 3},
	{nom: "sabre-or", lieu: "lrCour", de: [0, 0, 0], vers: [0, 0, 0], fov: 38, flou: 2, surSabre: {d: 7.5, az: 70, el: 6}, ecl: ECL_LR.courNuit, props: {nuit: 1}, acteurs: [A(FIG(12), [0, 0, 4], 20, {a: GARDE, deuxMains: true, expr: "determine", sabre: sab("or", {angle: GARDE_ANGLE, garniture: "darius"})})], sujet: [0, 4.7, 4], rayon: 3},
	{nom: "sabre-rouge", lieu: "lrCour", de: [0, 0, 0], vers: [0, 0, 0], fov: 38, flou: 2, surSabre: {d: 7.5, az: 70, el: 6}, ecl: ECL_LR.courNuit, props: {nuit: 1}, acteurs: [A(FIG(12), [0, 0, 4], 20, {a: GARDE, deuxMains: true, expr: "determine", sabre: sab("rouge", {angle: GARDE_ANGLE})})], sujet: [0, 4.7, 4], rayon: 3},
	{nom: "sabre-allumage", lieu: "lrChambre", de: [2.0, 3.0, 3.4], vers: [-0.6, 1.9, -1.0], fov: 46, flou: 2, ecl: ECL_LR.chambreRouge(0.6), props: {rouge: 0.5},
		acteurs: [A(FIG(44), LR.chambre.yuna, 0, {a: ASSISE, expr: "surpris"})], sujet: [-0.6, 3.6, -1.0], rayon: 2.6, monde: (w) => surGenoux(w, {allume: 0.5, lumiere: 10})},
	{nom: "sabre-peint", lieu: "lrCour", de: [0, 0, 0], vers: [0, 0, 0], fov: 38, flou: 2, surSabre: {d: 7.5, az: 70, el: 6}, acteurs: [A(FIG(12), [0, 0, 4], 20, {a: GARDE, deuxMains: true, sabre: sab("rouge", {angle: GARDE_ANGLE, peinture: 1})})], sujet: [0, 4.7, 4], rayon: 3},
	{nom: "sabre-ecaille", lieu: "lrCour", de: [0, 0, 0], vers: [0, 0, 0], fov: 38, flou: 2, surSabre: {d: 7.5, az: 70, el: 6}, acteurs: [A(FIG(12), [0, 0, 4], 20, {a: GARDE, deuxMains: true, expr: "surpris", sabre: sab("rouge", {angle: GARDE_ANGLE, peinture: 1, ecaille: 0.5, apresEcaille: 0.15})})], sujet: [0, 4.7, 4], rayon: 3},
	{nom: "sabre-ecaille-debut", lieu: "lrCour", de: [0, 0, 0], vers: [0, 0, 0], fov: 30, flou: 3, surSabre: {d: 4.6, az: 75, el: 4, s: 0.45}, acteurs: [A(FIG(12), [0, 0, 4], 20, {a: GARDE, deuxMains: true, sabre: sab("rouge", {angle: GARDE_ANGLE, peinture: 1, ecaille: 0.15, apresEcaille: 0.2})})], sujet: [0, 4.7, 4], rayon: 3},
	{nom: "sabre-casse", lieu: "lrCour", de: [0, 0, 0], vers: [0, 0, 0], fov: 42, flou: 1, surSabre: {d: 8, az: 70, el: 8, s: 0.4}, acteurs: [A(FIG(12), [0, 0, 4], 20, {a: GARDE, deuxMains: true, expr: "choque", sabre: sab("or", {angle: GARDE_ANGLE, casse: true, casseAge: 0.12, garniture: "darius"})})], sujet: [0, 4.7, 4], rayon: 3,
		monde: (w) => <group position={w([1.8, 0.9, 6.2])} rotation={[0.35, 0.4, 0.2]}><MoitieSabre couleur="or" /></group>},
	{nom: "sabre-tremble", lieu: "lrCour", de: [-5, 5.4, 12], vers: [0.6, 5.2, 4], fov: 40, flou: 1.5, ecl: ECL_LR.courRouge(0.6), props: {rouge: 0.5, rougeP: [0, 6, 6]},
		acteurs: [A(FIG(12), [0, 0, 4], 20, {a: GARDE, deuxMains: true, expr: "surpris", sabre: sab("rouge", {angle: GARDE_ANGLE, tremble: 1, tire: [1, -0.15, -1]})}), A(FIG(7), [6, 0, -2], -40, {a: BRAS})], sujet: [0, 4.7, 4], rayon: 3},
	{nom: "sabre-chiffon", lieu: "lrForge", de: [0, 0, 0], vers: [0, 0, 0], fov: 38, flou: 2, surSabre: {d: 6.5, az: -65, el: 6}, acteurs: [A(FIG(31), [-1, 0, 1.4], 20, {a: GARDE, deuxMains: true, sabre: sab("rouge", {angle: GARDE_ANGLE, chiffon: 0.6, chant: 0.25})})], sujet: [-1, 4.7, 1.4], rayon: 2.6},
	{nom: "sabre-deux-mains", lieu: "lrCour", de: [0, 0, 0], vers: [0, 0, 0], fov: 40, flou: 1.5, surSabre: {d: 8, az: 35, el: 10, s: 0.1}, ecl: ECL_LR.courNuit, props: {nuit: 1},
		acteurs: [A(FIG(12), [0, 0, 4], 0, {a: GARDE, deuxMains: true, expr: "determine", sabre: sab("rouge", {angle: GARDE_ANGLE})})], sujet: [0, 4.7, 4], rayon: 2.6},
	{nom: "sabre-fourreau", lieu: "lrCour", de: [8.5, 4.2, 9.5], vers: [0.6, 2.8, 4], fov: 44, flou: 1.5, acteurs: [A(FIG(12), [0, 0, 4], 0, {a: BRAS, fourreau: true})], sujet: [0, 4.2, 4], rayon: 2.6},
	{nom: "sabre-macro", lieu: "lrForge", de: [0, 0, 0], vers: [0, 0, 0], fov: 30, flou: 3, surSabre: {d: 3.6, az: -60, el: 10, s: 0.05}, acteurs: [A(FIG(31), [-1, 0, 1.4], 20, {a: GARDE, deuxMains: true, sabre: sab("eteint", {angle: GARDE_ANGLE})})], sujet: [-1, 4.7, 1.4], rayon: 2.6},
];

const Scene: React.FC<{v: VueLR}> = ({v}) => {
	const pret = usePret4(), t = 1.3, L = REG[v.lieu], O = L.O;
	const w = (p: V3): V3 => [p[0] + O[0], p[1] + O[1], p[2] + O[2]];
	const Lieu = L.Comp as React.FC<Record<string, unknown>>;
	const props = (a: Acteur, i: number): Perso4Props => {
		const p: Perso4Props = {nom: "A" + i, ouverts: true, pos: w(a.pos), lacet: a.lacet, t, ampl: 0, ...a.tenue, taille: a.taille ?? a.tenue.taille, expr: a.expr ?? "neutre", a: a.a};
		if (a.deuxMains && a.sabre) {const r = priseDeuxMains(p, a.sabre.angle ?? 25, a.sabre.roule ?? 0, a.sabre.tourne ?? 0); p.a = {...(p.a ?? {}), brasG: r.brasG};}
		return p;
	};
	const P = (v.acteurs ?? []).map(props);
	const mains = P.map((p) => repereMain4(p, -1));
	let vue: Vue4 = {de: new THREE.Vector3(...w(v.de)), vers: new THREE.Vector3(...w(v.vers)), fov: v.fov ?? 40};
	const a0 = v.acteurs?.[0];
	if (v.surSabre && a0?.sabre && mains[0]) {
		const q = v.surSabre, c = new THREE.Vector3(...pointSabre(mains[0], q.s ?? 0.45, a0.sabre.angle ?? 25, a0.sabre.roule ?? 0, a0.sabre.tourne ?? 0));
		const az = THREE.MathUtils.degToRad(a0.lacet + q.az), el = THREE.MathUtils.degToRad(q.el);
		vue = {de: c.clone().add(new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(q.d)), vers: c, fov: v.fov ?? 40};
	}
	const s = v.surSabre ? new THREE.Vector3(...w(a0!.pos)).add(new THREE.Vector3(0, 4.7, 0)) : new THREE.Vector3(...w(v.sujet ?? v.vers));
	const net = v.surSabre ? vue.vers : s;	return (
		<>
			<Cam4 v={vue} k={0} t={t} />
			<Eclairage4 amb="jour" {...(v.ecl ?? L.ecl)} cible={w(v.sujet ?? v.vers)} sujets={v.acteurs?.length ? [s] : []} rayon={v.rayon ?? 3} flou={v.flou ?? 0} net={net} {...(getInputProps() as Partial<Eclairage4Props>)} />
			<group position={O}><Lieu t={t} {...v.props} /></group>
			{pret && v.acteurs?.map((a, i) => <Perso4 key={i} {...P[i]} objetD={a.sabre ? <SabreAme {...a.sabre} /> : undefined} extraBassin={a.fourreau ? <FourreauHanche garni garniture={a.sabre?.garniture ?? "eleve"} /> : undefined} />)}
			{pret && v.monde?.(w, mains)}
		</>
	);
};
export const N_TEST_LR = VUES_LR.length;
export const TestLameRouge: React.FC = () => {
	const f = useCurrentFrame(), ip = getInputProps() as {vue?: Partial<VueLR>; nom?: string};
	const base = ip.nom ? VUES_LR.find((v) => v.nom === ip.nom)! : VUES_LR[Math.min(f, VUES_LR.length - 1)];
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
				<Scene v={{...base, ...(ip.vue ?? {})}} />
			</ThreeCanvas>
		</AbsoluteFill>
	);
};
