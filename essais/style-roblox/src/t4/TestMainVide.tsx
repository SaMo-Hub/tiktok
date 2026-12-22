// Banc des décors et objets de « La main vide » (a54, Anime Cube, 22/12/2026) : une image par vue, proche des plans du script.
// Personnages de test (héros de jour `HEROS_JOUR_MC` au style Anime Cube et figurants) pour l'échelle et la lumière des visages ; la troupe
// de l'épisode (Eli, Nao) est faite par une autre session. Coordonnées LOCALES du lieu (ajoutées à son origine).
// Rendu (entrée à part, indépendante des épisodes en cours) :
//   ../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-a54-decors.tsx TestMainVide out/t4/main-vide/vues --sequence --image-format=jpeg --concurrency=1 --timeout=120000
// puis /usr/bin/python3 outils/planche_main_vide_decors.py → out/t4/main-vide/decors.jpg ; `--props='{"nom":"…"}'` (une vue, `--frames=0`)
// ou `{"vue":{…}}` (surcharge d'un cadrage).
import React from "react";
import {AbsoluteFill, getInputProps, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Angles4, Perso4, Perso4Props, Tenue4, usePret4} from "./Perso4";
import {Cam4, V3, Vue4} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {figurant} from "./Troupe4";
import {pose} from "./Poses4";
import {HEROS_JOUR_MC} from "./HerosJour";
import {ECL_MV, LIEUX_MV, MV, ciblesFouleMV} from "./LieuxMainVide";
import {Baton, Carnet, Lumieres47, ModeL47} from "./ObjetsMainVide";

type NomLieu = keyof typeof LIEUX_MV;
type Lieu = {O: V3; Comp: React.FC<Record<string, unknown>>; ecl: Partial<Eclairage4Props>};
const REG = LIEUX_MV as unknown as Record<NomLieu, Lieu>;
type Acteur = {tenue: Tenue4; pos: V3; lacet: number; a?: Angles4; expr?: Perso4Props["expr"]; baton?: boolean; carnet?: number};
type L47 = {mode: ModeL47; k: number; centre: V3; dir?: V3; s?: number};
export type VueMV = {nom: string; lieu: NomLieu; de: V3; vers: V3; fov?: number; ecl?: Partial<Eclairage4Props>; props?: Record<string, unknown>; acteurs?: Acteur[]; sujet?: V3; rayon?: number;
	monde?: (w: (p: V3) => V3) => React.ReactNode; l47?: L47};

const FIG = (g: number) => figurant(g, {maison: "village"});
const A = (tenue: Tenue4, p: V3, lacet: number, extra: Partial<Acteur> = {}): Acteur => ({tenue, pos: p, lacet, ...extra});
const H = HEROS_JOUR_MC;
const BRAS: Angles4 = {brasD: [6, 8], brasG: [6, 8]};
const ASSIS: Angles4 = {...pose("assis"), brasD: [40, 6, 60, 0, 0], brasG: [40, 6, 60, 0, 0], cou: [6, 0, 0]};
const ECRIT: Angles4 = {...pose("assis"), brasD: [62, 4, 52, 0, 0], brasG: [55, -4, 60, 0, 0], cou: [4, 0, 0], taille: [6, 0, 0]};
const GARDE: Angles4 = {...pose("repos"), brasD: [52, -12, 38, 0, 0], brasG: [44, 18, 40], cou: [4, 0, 0]};
const TEND: Angles4 = {...pose("repos"), brasD: [70, -6, 20, 0, 0], brasG: [8, 8, 12], cou: [2, 0, 0]};
const TIENT: Angles4 = {...pose("repos"), brasG: [58, 10, 70, 0, 0], brasD: [8, -8, 12], cou: [14, 0, 0]};
const C = MV.cercle, T = MV.toit, Ch = MV.chambre, Co = MV.cour;
const CIBLES = ciblesFouleMV(47);

export const VUES_MV: VueMV[] = [
	// ======================================================== le Cercle
	{nom: "cercle-contreplongee", lieu: "mvCercle", de: [0, 0.9, 3], vers: [0, 13, -30], fov: 64, props: {foule: false}, ecl: ECL_MV.cercleContre, sujet: [0, 6, -20]},
	{nom: "cercle-zenith", lieu: "mvCercle", de: [0, 0.6, 6], vers: [0, 30, -24], fov: 70, props: {foule: false}, ecl: ECL_MV.cercleContre, sujet: [0, 20, -20]},
	{nom: "jour-du-cercle", lieu: "mvCercle", de: [0, 1.0, 8], vers: [0, 15, -30], fov: 62, props: {exalte: 0.35}, ecl: ECL_MV.cercleContre, sujet: [0, 10, -28]},
	{nom: "cercle-large", lieu: "mvCercle", de: [0, 18, 38], vers: [0, 2, -4], fov: 56, props: {exalte: 0.2}, sujet: [0, 3, 0], rayon: 12},
	{nom: "duel-face", lieu: "mvCercle", de: [0.8, 5.2, 16.5], vers: [0, 4.4, 0], fov: 50, acteurs: [A(H, C.duel[0], 90, {a: GARDE, expr: "determine"}), A(FIG(31), C.duel[1], -90, {a: GARDE})], sujet: [0, 4.6, 0], rayon: 4},
	{nom: "duel-epaule", lieu: "mvCercle", de: [-7.6, 5.4, 3.2], vers: [3.4, 4.5, 0], fov: 34, ecl: ECL_MV.cercleSol(-70), acteurs: [A(H, C.duel[0], 90, {a: GARDE}), A(FIG(31), C.duel[1], -90, {a: GARDE, expr: "determine"})], sujet: [3.4, 4.6, 0], rayon: 3},
	{nom: "duel-bas", lieu: "mvCercle", de: [-2, 1.2, 13], vers: [0.5, 5.4, -2], fov: 58, acteurs: [A(H, C.duel[0], 90, {a: GARDE}), A(FIG(31), C.duel[1], -90, {a: GARDE})], sujet: [0, 4.6, 0], rayon: 4},
	{nom: "gradins-face", lieu: "mvCercle", de: [3, 9.5, 0], vers: [32, 13, 0], fov: 42, props: {exalte: 0.6}, ecl: ECL_MV.cercleSol(-90), sujet: [28, 12, 0], rayon: 8},
	{nom: "gradins-vague", lieu: "mvCercle", de: [-4, 7, -4], vers: [-34, 14, 10], fov: 56, props: {exalte: 0.4, vague: 1}, ecl: ECL_MV.cercleSol(110), sujet: [-30, 12, 8], rayon: 10},
	{nom: "gradins-premiers-rangs", lieu: "mvCercle", de: [8, 10, 2.5], vers: [26, 9.5, 9], fov: 30, props: {exalte: 0.25}, ecl: ECL_MV.cercleSol(-110), sujet: [24, 8.6, 9], rayon: 4},
	{nom: "cercle-vide-dos", lieu: "mvCercle", de: [0, 5.4, 33], vers: [0, 4.4, 8], fov: 40, props: {foule: false, rebordFerme: true, sansTorchesEntree: true, sansArche: true}, ecl: {...ECL_MV.cercleSol(-55, 22), flouFond: 2},
		acteurs: [A(H, C.bordEntree[0], C.lacetBordEntree, {a: ASSIS}), A(FIG(31), C.bordEntree[1], C.lacetBordEntree, {a: ASSIS})], sujet: [0, 3.2, 17.6], rayon: 3},
	{nom: "piste-vide-entrainement", lieu: "mvCercle", de: [5, 5.2, 12], vers: [0, 4.0, 0], fov: 46, props: {foule: false}, acteurs: [A(H, [-2.4, 0, 1], 90, {a: TEND, baton: true}), A(FIG(31), [2.6, 0, 1], -90, {a: GARDE, baton: true})], sujet: [0, 4.6, 1], rayon: 4},
	{nom: "plaques", lieu: "mvCercle", de: [0, 4.4, 1.5], vers: [0, 2.8, -13.6], fov: 40, sujet: [0, 2.6, -13.6], rayon: 3},
	{nom: "plaques-allumees", lieu: "mvCercle", de: [0, 3.8, -0.6], vers: [0, 3.0, -13.6], fov: 40, props: {allume: 1}, sujet: [0, 3.0, -13.6], rayon: 3},
	{nom: "plaque-eli", lieu: "mvCercle", de: [-1.55, 3.4, -7.2], vers: [-1.55, 3.3, -13.6], fov: 34, props: {allume: [1, 0]}, sujet: [-1.55, 3.3, -13.6], rayon: 2},
	// ======================================================== cour d'entraînement
	{nom: "cour-entrainement", lieu: "mvCour", de: [0.6, 5.2, 7.5], vers: [0, 4.2, -3], fov: 50, acteurs: [A(H, [-2.0, 0, -3], 90, {a: TEND, baton: true}), A(FIG(31), [2.2, 0, -3], -90, {a: GARDE, baton: true}), A(FIG(12), [-8, 0, -9], 40, {a: BRAS}), A(FIG(13), [7, 0, -10], -30, {a: BRAS})], sujet: [0, 4.6, -3], rayon: 4},
	{nom: "cour-large", lieu: "mvCour", de: [-6, 7.5, 7], vers: [3, 5, -16], fov: 50, acteurs: [A(H, Co.eli, 90, {a: TEND}), A(FIG(31), Co.nao, -90, {a: GARDE})], sujet: [0, 4.6, -3], rayon: 8},
	{nom: "carnet-main", lieu: "mvCercle", props: {foule: false}, de: [0.4, 5.2, 13], vers: [0, 4.0, 0], fov: 40, acteurs: [-90, 90, 120].map((an, i) => A(FIG(31 + i), [(i - 1) * 3.2, 0, 0], 0, {a: TIENT, carnet: an})), sujet: [0, 4.4, 0], rayon: 2},
	// ======================================================== toit de nuit
	{nom: "toit-duel", lieu: "mvToit", de: [0, 6.5, 17], vers: [0, 4.4, 0], fov: 40, acteurs: [A(H, T.eli, 90, {a: TEND, baton: true}), A(FIG(31), T.nao, -90, {a: GARDE})], sujet: [0, 4.6, 1], rayon: 4},
	{nom: "toit-nao-gros", lieu: "mvToit", de: [-0.6, 5.1, 4.6], vers: [2.2, 4.6, 1], fov: 30, acteurs: [A(H, T.eli, 90, {a: TEND, baton: true}), A(FIG(31), T.nao, -90, {a: GARDE, expr: "sourire"})], sujet: [2.2, 4.7, 1], rayon: 2},
	{nom: "toit-ville", lieu: "mvToit", de: [0, 6, 5.5], vers: [-20, -10, -100], fov: 50, sujet: [-30, -2, -160], rayon: 30},
	{nom: "toit-lune-debut", lieu: "mvToit", de: [7, 2.8, 13], vers: [-160, 70, -380], fov: 52, props: {lune: 0.1}, ecl: ECL_MV.toitLune(0.1), acteurs: [A(H, T.eli, 90, {a: TEND, baton: true}), A(FIG(31), T.nao, -90, {a: GARDE})], sujet: [0, 4.6, 1], rayon: 4},
	{nom: "toit-lune-fin", lieu: "mvToit", de: [-7, 2.8, 13], vers: [160, 75, -380], fov: 52, props: {lune: 0.85}, ecl: ECL_MV.toitLune(0.85), acteurs: [A(H, T.eli, 90, {a: TEND, baton: true}), A(FIG(31), T.nao, -90, {a: GARDE})], sujet: [0, 4.6, 1], rayon: 4},
	{nom: "toit-neige", lieu: "mvToit", de: [9, 8, 15], vers: [-1, 3, -2], fov: 46, props: {saison: "neige"}, acteurs: [A(H, T.eli, 90, {a: TEND, baton: true}), A(FIG(31), T.nao, -90, {a: GARDE})], sujet: [0, 4.6, 1], rayon: 4},
	{nom: "toit-feuilles", lieu: "mvToit", de: [9, 8, 15], vers: [-1, 3, -2], fov: 46, props: {saison: "feuilles", lune: 0.6}, ecl: ECL_MV.toitLune(0.6), acteurs: [A(H, T.eli, 90, {a: TEND, baton: true}), A(FIG(31), T.nao, -90, {a: GARDE})], sujet: [0, 4.6, 1], rayon: 4},
	// ======================================================== chambre de Nao, couloir
	{nom: "chambre-nao-bougie", lieu: "mvChambre", de: [-5.6, 5.0, 4.3], vers: [-1.45, 3.45, -0.8], fov: 46, acteurs: [A(FIG(31), Ch.nao, -90, {a: ECRIT})], sujet: [-1.35, 4.2, -0.8], rayon: 2.5},
	{nom: "chambre-profil", lieu: "mvChambre", de: [-2.0, 4.6, 4.8], vers: [-2.2, 3.4, -0.9], fov: 52, acteurs: [A(FIG(31), Ch.nao, -90, {a: ECRIT})], sujet: [-1.35, 4.0, -0.8], rayon: 2.5},
	{nom: "chambre-large", lieu: "mvChambre", de: [4.5, 6.2, 4.2], vers: [-2.3, 3, -1.5], fov: 56, acteurs: [A(FIG(31), Ch.nao, -90, {a: ECRIT})], sujet: [-1.35, 4.2, -0.8], rayon: 4},
	{nom: "couloir-eli", lieu: "mvChambre", de: [3.6, 4.1, 4.4], vers: [3.6, 4.5, 7.6], fov: 40, props: {porte: 0.9, lueurPorte: 1}, ecl: ECL_MV.couloir, acteurs: [A(H, Ch.eli, 180, {a: BRAS, expr: "triste"})], sujet: [3.6, 4.7, 7.6], rayon: 2},
	{nom: "couloir-dos", lieu: "mvChambre", de: [8.0, 5.4, 9.6], vers: [-1.3, 3.4, -1], fov: 60, props: {porte: 0.9, lueurPorte: 1}, ecl: ECL_MV.couloir, acteurs: [A(H, Ch.eli, 180, {a: BRAS}), A(FIG(31), Ch.nao, -90, {a: ECRIT})], sujet: [3.6, 4.7, 7.6], rayon: 3},
	{nom: "carnet-ouvert", lieu: "mvChambre", de: [-1.7, 5.0, 0.3], vers: [-2.65, 2.4, 0.3], fov: 30, props: {barres: 0}, sujet: [-2.65, 2.45, 0.1], rayon: 1},
	{nom: "carnet-barre", lieu: "mvChambre", de: [-1.7, 5.0, 0.3], vers: [-2.65, 2.4, 0.3], fov: 30, props: {barres: 1}, sujet: [-2.65, 2.45, 0.1], rayon: 1},
	{nom: "carnet-double-page", lieu: "mvChambre", de: [-1.0, 5.6, -0.5], vers: [-2.65, 2.4, -0.5], fov: 54, props: {barres: 0.45}, sujet: [-2.65, 2.45, -0.5], rayon: 1.5},
	{nom: "carnet-ferme-bord", lieu: "mvCercle", de: [14.4, 5.0, -10.9], vers: [11.9, 1.45, -13.3], fov: 40, props: {foule: false}, ecl: ECL_MV.cercleSol(140, 28), sujet: [12.1, 1.45, -13.1], rayon: 1.5,
		monde: (w) => <Carnet p={w([11.6, 1.42, -13.4])} ry={-0.7} s={1} ouvert={0} />},
	// ======================================================== 47 lumières
	{nom: "l47-spirale", lieu: "mvCercle", de: [0, 4.5, 15], vers: [0, 7, 0], fov: 52, l47: {mode: "spirale", k: 0.55, centre: [0, 1.2, 0], s: 1.3}, sujet: [0, 6, 0], rayon: 5},
	{nom: "l47-hesite", lieu: "mvCercle", de: [0, 4.6, 12.5], vers: [0, 4.4, 2], fov: 40, acteurs: [A(H, [0, 0, 2], 0, {a: BRAS, expr: "surpris"})], l47: {mode: "hesite", k: 0.6, centre: [0, 3.7, 2.2]}, sujet: [0, 4.6, 2], rayon: 3},
	{nom: "l47-traverse", lieu: "mvCercle", de: [9, 4.4, 2.5], vers: [0, 3.9, 1.6], fov: 40, ecl: ECL_MV.cercleSol(90), acteurs: [A(H, [0, 0, 2], 0, {a: BRAS, expr: "surpris"})], l47: {mode: "traverse", k: 0.5, centre: [0, 3.7, 2.2], dir: [0, 0, -1]}, sujet: [0, 4.6, 2], rayon: 3},
	{nom: "l47-plonge", lieu: "mvCercle", de: [0, 3.5, 8], vers: [0, 12, -26], fov: 62, ecl: ECL_MV.cercleContre, l47: {mode: "plonge", k: 0.5, centre: [0, 3.7, 0], s: 2.6}, sujet: [0, 10, -26], rayon: 10},
];

const Scene: React.FC<{v: VueMV}> = ({v}) => {
	const pret = usePret4(), t = 1.3, L = REG[v.lieu], O = L.O;
	const w = (p: V3): V3 => [p[0] + O[0], p[1] + O[1], p[2] + O[2]];
	const Lieu = L.Comp;
	const P: Perso4Props[] = (v.acteurs ?? []).map((a, i) => ({nom: "A" + i, ouverts: true, pos: w(a.pos), lacet: a.lacet, t, ampl: 0, ...a.tenue, expr: a.expr ?? "neutre", a: a.a}));
	const vue: Vue4 = {de: new THREE.Vector3(...w(v.de)), vers: new THREE.Vector3(...w(v.vers)), fov: v.fov ?? 40};
	const s = new THREE.Vector3(...w(v.sujet ?? v.vers));
	return (
		<>
			<Cam4 v={vue} k={0} t={t} />
			<Eclairage4 {...(v.ecl ?? L.ecl) as Eclairage4Props} cible={w(v.sujet ?? v.vers)} sujets={v.acteurs?.length ? [s] : []} rayon={v.rayon ?? 3} net={s} {...(getInputProps() as Partial<Eclairage4Props>)} />
			<group position={O}><Lieu t={t} {...v.props} /></group>
			{pret && v.acteurs?.map((a, i) => <Perso4 key={i} {...P[i]} objetD={a.baton ? <Baton angle={0} /> : undefined} objetG={a.carnet !== undefined ? <Carnet cadre="main" s={0.9} ouvert={1} angle={a.carnet} /> : undefined} />)}
			{pret && v.monde?.(w)}
			{v.l47 && <Lumieres47 t={t} k={v.l47.k} mode={v.l47.mode} centre={w(v.l47.centre)} dir={v.l47.dir} s={v.l47.s} cibles={v.l47.mode === "plonge" ? CIBLES.map(w) : undefined} />}
		</>
	);
};
export const N_TEST_MV = VUES_MV.length;
export const TestMainVide: React.FC = () => {
	const f = useCurrentFrame(), ip = getInputProps() as {vue?: Partial<VueMV>; nom?: string};
	const base = ip.nom ? VUES_MV.find((v) => v.nom === ip.nom)! : VUES_MV[Math.min(f, VUES_MV.length - 1)];
	const v = {...base, ...(ip.vue ?? {})};
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
				<Scene v={v} />
			</ThreeCanvas>
		</AbsoluteFill>
	);
};
