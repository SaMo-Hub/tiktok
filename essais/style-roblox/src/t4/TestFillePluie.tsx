// Banc des décors et effets de « La fille qui arrête la pluie » (v16, 22/12/2026) : une image par vue, cadrages proches du tableau des plans
// (`episodes/v16-fille-pluie/plan-fabrication.md`). Coordonnées du MONDE (repères `FP`). Léo (taille 5) sert de mannequin d'échelle.
// Rendu : ../../node_modules/.bin/remotion render src/index-v16-decor.tsx TestFillePluie out/t4/fillePluie/decor-brut --sequence --image-format=jpeg --concurrency=1
// `--props='{"nom":"1a"}'` (une vue) ou `{"vue":{…}}` (surcharge).
import React from "react";
import {AbsoluteFill, getInputProps, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Perso4Props, Tenue4, usePret4} from "./Perso4";
import {Cam4, V3, Vue4} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {ECL_FP, FP, LieuFillePluie, PropsFillePluie} from "./LieuFillePluie";
import {pose} from "./Poses4";
import {LEO} from "./TroupeVille";

type Acteur = {pos: V3; lacet: number; assis?: boolean; a?: Perso4Props["a"]};
export type VueFP = {nom: string; de: V3; vers: V3; fov?: number; near?: number; far?: number; ecl: Partial<Eclairage4Props>; lieu: PropsFillePluie | Omit<PropsFillePluie, "t">; acteurs?: Acteur[]; sujet?: V3; t?: number; prairie?: boolean};
const a = (p: V3, d: V3): V3 => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];
const T = FP.toit, R = FP.rue.O, L = FP.laverie.O, S = FP.salon, Tr = FP.train, I = FP.inondee.O, C = FP.ciel.O;
const assis = pose("assis", 0);
const tete = (p: V3, assisK = false): V3 => [p[0], p[1] + (assisK ? 4.3 : 4.7), p[2]];
export const VUES_FP: VueFP[] = [
	// 1a : image choc, contre-plongée sur Sora sous le trou de ciel, colonne de soleil
	{nom: "1a", de: a(T.sora, [0, 1.0, 11.4]), vers: a(T.sora, [0, 7, 0]), fov: 50, ecl: ECL_FP.pluie, lieu: {zone: "toit", soleil: {cible: T.sora, r: 2.8, k: 1}}, acteurs: [{pos: T.sora, lacet: 0}], sujet: tete(T.sora)},
	{nom: "1a-gouttes", de: a(T.sora, [0.6, 4.2, 9]), vers: a(T.sora, [0, 4.8, 0]), fov: 34, ecl: ECL_FP.pluie, lieu: {zone: "toit", soleil: {cible: T.sora, r: 2.8, k: 1}, objectif: 1}, acteurs: [{pos: T.sora, lacet: 0}], sujet: tete(T.sora)},
	// 1b : plongée haute sur la ville, une seule tache de soleil
	{nom: "1b", de: a(T.sora, [22, 32, 42]), vers: a(T.sora, [0, -4, -4]), fov: 52, ecl: ECL_FP.pluie, lieu: {zone: "toit", soleil: {cible: T.sora, r: 2.8, k: 1}}, acteurs: [{pos: T.sora, lacet: 0}]},
	// le trou de ciel vu d'en bas (effet TrouCiel)
	{nom: "trou-ciel", de: a(T.O, [6, 1.5, 10.4]), vers: a(T.O, [0, 40, -30]), fov: 62, ecl: ECL_FP.pluie, lieu: {zone: "toit", soleil: {cible: T.sora, r: 2.8, k: 1}}},
	{nom: "trou-ciel-k04", de: a(T.O, [6, 1.5, 10.4]), vers: a(T.O, [0, 40, -30]), fov: 62, ecl: ECL_FP.pluie, lieu: {zone: "toit", soleil: {cible: T.sora, r: 2.8, k: 0.4}}},
	// 2a : mur d'affiches DISPARUE
	{nom: "2a", de: a(R, [-3.2, 4.2, -6.5]), vers: a(R, [-8.85, 3.7, 0.6]), fov: 52, ecl: ECL_FP.pluie, lieu: {zone: "rue"}},
	// 3a : la rue, Malo arrive vers la caméra
	{nom: "3a", de: a(R, [1.5, 5.2, 28]), vers: a(R, [0, 4.5, -20]), fov: 52, ecl: ECL_FP.pluie, lieu: {zone: "rue"}, acteurs: [{pos: a(R, [1.5, 0, 6]), lacet: 0}], sujet: tete(a(R, [1.5, 0, 6]))},
	// 4a : la laverie depuis le fond
	{nom: "4a", de: a(L, [-1.5, 5.6, -19]), vers: a(L, [1.5, 3.4, 0]), fov: 56, ecl: ECL_FP.laverie, lieu: {zone: "laverie"}, acteurs: [{pos: FP.laverie.entree, lacet: 180}], sujet: tete(FP.laverie.entree)},
	// 4b : le comptoir, Sora derrière, Malo de 3/4 dos
	{nom: "4b", de: a(L, [0.6, 6.4, -4.2]), vers: a(L, [3.5, 4.0, -17.5]), fov: 44, ecl: ECL_FP.laverie, lieu: {zone: "laverie"}, acteurs: [{pos: FP.laverie.sora, lacet: 0}, {pos: FP.laverie.malo, lacet: 180}], sujet: tete(FP.laverie.sora)},
	// 4c : hublot
	{nom: "4c", de: a(FP.laverie.hublot(1), [3.4, 0.4, 0.4]), vers: FP.laverie.hublot(1), fov: 52, ecl: ECL_FP.laverie, lieu: {zone: "laverie"}},
	// 5a : le linge, plan moyen latéral
	{nom: "5a", de: a(T.O, [-5.5, 4.6, 10.6]), vers: a(T.O, [-8, 4.2, 4]), fov: 58, ecl: ECL_FP.pluie, lieu: {zone: "toit"}, acteurs: [{pos: a(T.O, [-11.5, 0, 1.2]), lacet: 20}], sujet: tete(a(T.O, [-11.5, 0, 1.2]))},
	// 5b : contre-plongée centrée et symétrique sur le portail
	{nom: "5b", de: a(T.portail, [0, 0.8, 9.5]), vers: a(T.portail, [0, 6.2, 0]), fov: 52, ecl: ECL_FP.pluie, lieu: {zone: "toit"}},
	// 6a : la flaque en plongée verticale
	{nom: "6a", de: a(T.flaque, [0, 8, 0.05]), vers: T.flaque, fov: 50, ecl: ECL_FP.pluie, lieu: {zone: "toit"}},
	{nom: "6a-34", de: a(T.flaque, [0, 4.2, 6.5]), vers: T.flaque, fov: 42, ecl: ECL_FP.pluie, lieu: {zone: "toit"}},
	// 7b : le rayon tombe pile sur le caleçon
	{nom: "7b", de: a(T.calecon, [2.2, -0.6, 7.5]), vers: a(T.calecon, [0, 0.4, 0]), fov: 40, ecl: ECL_FP.pluie, lieu: {zone: "toit", soleil: {cible: a(T.calecon, [0, -0.2, 0]), r: 1.2, k: 1, i: 7, o: 0.6}}},
	// 8a : Nao à la porte de la cage d'escalier
	{nom: "8a", de: a(T.nao, [1.2, 2.4, 12]), vers: a(T.porte, [0, 3.3, 0]), fov: 50, ecl: ECL_FP.pluie, lieu: {zone: "toit"}, acteurs: [{pos: T.nao, lacet: 0}], sujet: tete(T.nao)},
	// 29a/30a : le toit au soleil
	{nom: "30a-soleil", de: a(T.portail, [0, 0.8, 9.5]), vers: a(T.portail, [0, 6.2, 0]), fov: 52, ecl: ECL_FP.ete, lieu: {zone: "toit", sec: true}},
	// 31a : flaque prairie (Sora = mannequin dans la scène secondaire)
	{nom: "31a", de: a(T.flaque, [0, 8, 0.05]), vers: T.flaque, fov: 50, ecl: ECL_FP.ete, lieu: {zone: "toit", sec: true, flaquePrairie: true}, prairie: true},
	{nom: "31a-34", de: a(T.flaque, [0, 4.2, 6.5]), vers: T.flaque, fov: 42, ecl: ECL_FP.pluie, lieu: {zone: "toit", flaquePrairie: true}, prairie: true},
	// 10a : salon de nuit, frontal sur le canapé
	{nom: "10a", de: a(S.O, [0, 4.8, 5.3]), vers: a(S.O, [0, 3.4, -4]), fov: 52, ecl: ECL_FP.salonNuit, lieu: {zone: "salon", moment: "nuit"}, acteurs: [{pos: S.sieges[0], lacet: 0, assis: true}], sujet: tete(S.sieges[0], true)},
	// 21a : calendrier, jours barrés
	{nom: "21a", de: a(S.calendrier, [1.6, 0.1, 4.6]), vers: a(S.calendrier, [0.6, -0.2, 0]), fov: 42, ecl: ECL_FP.salonGris, lieu: {zone: "salon", moment: "gris", barres: 8}},
	// 22a : par la fenêtre, le bateau de secours (inondation)
	{nom: "22a", de: a(S.O, [5.2, 7.5, 0]), vers: a(S.balcon, [0, 1.8, 0]), fov: 40, ecl: ECL_FP.salonGris, lieu: {zone: "salon", moment: "inondation"}, acteurs: [{pos: S.devantFenetre[0], lacet: 90}, {pos: S.devantFenetre[1], lacet: 90}, {pos: S.balcon, lacet: -90}], sujet: tete(S.balcon)},
	// 28a : matin, rayons francs par la fenêtre
	{nom: "28a", de: a(S.O, [-6.5, 5.6, 5]), vers: a(S.O, [2, 2.6, -3]), fov: 58, ecl: ECL_FP.salonMatin, lieu: {zone: "salon", moment: "matin"}, acteurs: [{pos: S.sieges[0], lacet: 0, assis: true}], sujet: tete(S.sieges[0], true)},
	// 12a : la rame depuis le bout
	{nom: "12a", de: a(Tr.O, [0.6, 4.8, 18.5]), vers: a(Tr.O, [-1.2, 3.8, -6]), fov: 52, ecl: ECL_FP.train, lieu: {zone: "train", station: 3}, acteurs: Tr.sieges.map((p) => ({pos: p, lacet: 90, assis: true})), sujet: tete(Tr.sieges[0], true)},
	// 12b : plan serré à deux, axe de face
	{nom: "12b", de: a(Tr.O, [3.4, 4.6, 0]), vers: a(Tr.O, [-3.5, 4.1, 0]), fov: 46, ecl: ECL_FP.train, lieu: {zone: "train", station: 3}, acteurs: Tr.sieges.map((p) => ({pos: p, lacet: 90, assis: true})), sujet: tete(Tr.sieges[0], true)},
	// 13b : plan de ligne lumineux
	{nom: "13b", de: a(Tr.plans[1], [3.6, -1.0, 0]), vers: a(Tr.plans[1], [0, -0.72, 0]), fov: 84, ecl: ECL_FP.train, lieu: {zone: "train", station: 6, quai: 1}},
	// 21b : la ville inondée en plongée
	{nom: "21b", de: a(I, [-1, 24, 46]), vers: a(I, [-3, 4.5, -14]), fov: 58, far: 3000, ecl: ECL_FP.inondee, lieu: {zone: "inondee"}},
	// 22a (dehors) : le balcon du 1er étage et le bateau orange
	{nom: "22a-bateau", de: a(I, [3.5, 8.2, 20]), vers: a(I, [-6.5, 6.4, 6]), fov: 46, ecl: ECL_FP.inondee, lieu: {zone: "inondee"}, acteurs: [{pos: FP.inondee.papa, lacet: 90}], sujet: tete(FP.inondee.papa)},
	// 32b : chute au-dessus des nuages, la ville par une trouée
	{nom: "32b", de: a(C, [-14, 27, 19]), vers: a(C, [33.2, -11, -14.8]), fov: 62, far: 12000, ecl: ECL_FP.ciel, lieu: {zone: "ciel"}, acteurs: [{pos: FP.ciel.chute, lacet: 126, a: {racine: [0, 80, 0], brasD: [110, 35, 10], brasG: [110, 35, 10], jambeD: [-10, 25], jambeG: [-25, 35]} as Perso4Props["a"]}]},
	// 33a : l'îlot de prairie
	{nom: "33a", de: a(C, [0, 4.5, 17]), vers: a(C, [0, 0, 0]), fov: 54, far: 12000, ecl: ECL_FP.ciel, lieu: {zone: "ciel"}, acteurs: [{pos: C, lacet: 0}], sujet: tete(C)},
	// 36b : grand plan large, deux silhouettes sur l'îlot face au soleil, au-dessus de la mer de nuages
	{nom: "36b", de: a(C, [25, -1, 37.4]), vers: a(C, [-24, 46, -36]), fov: 62, far: 12000, ecl: {...ECL_FP.ciel, face: {c: "#f4f8ff", i: 0.8, az: 0, el: 8}}, lieu: {zone: "ciel"}, acteurs: [{pos: a(C, [-1.4, 0, 0]), lacet: 214}, {pos: a(C, [1.4, 0, 0]), lacet: 214}]},
	// 17b, 17c, 17d : montage de l'été
	{nom: "17b", de: a(FP.mariage.O, [0, 4.6, 28]), vers: a(FP.mariage.O, [0, 7.5, 0]), fov: 56, ecl: ECL_FP.ete, lieu: {zone: "mariage"}, acteurs: [{pos: a(FP.mariage.couple, [-1.3, 0, 0]), lacet: 0}, {pos: a(FP.mariage.couple, [1.3, 0, 0]), lacet: 0}], sujet: tete(FP.mariage.couple)},
	{nom: "17c", de: a(FP.kermesse.O, [10, 6.5, 16]), vers: a(FP.kermesse.O, [0, 3.6, -6]), fov: 54, ecl: ECL_FP.ete, lieu: {zone: "kermesse"}, acteurs: [{pos: a(FP.kermesse.stand, [2.6, 0, 1.8]), lacet: 180}], sujet: tete(a(FP.kermesse.stand, [2.6, 0, 1.8]))},
	{nom: "17d", de: a(FP.mamie.O, [5, 7.2, 15]), vers: a(FP.mamie.O, [0, 9.2, 1.2]), fov: 46, ecl: ECL_FP.ete, lieu: {zone: "mamie"}, acteurs: [{pos: FP.mamie.balcon, lacet: 0}], sujet: tete(FP.mamie.balcon)},
	// 25a : triptyque (trois vues, à couper en bandes)
	...FP.triptyque.rues.map((r, i) => ({nom: `25a-${["londres", "newyork", "paris"][i]}`, de: a(r, [0, 4.5, 20]), vers: a(r, [0, 16, -100]), fov: 52, far: 3000, ecl: ECL_FP.ete, lieu: {zone: "triptyque" as const}})),
];
const Acteurs: React.FC<{acteurs?: Acteur[]; t: number}> = ({acteurs, t}) => {
	const pret = usePret4();
	return <>{pret && acteurs?.map((x, i) => <Perso4 key={i} nom={"A" + i} ouverts pos={x.pos} lacet={x.lacet} t={t} ampl={0} {...(LEO as Tenue4)} expr="neutre" a={x.a ?? (x.assis ? assis : {brasD: [6, 8], brasG: [6, 8]} as Perso4Props["a"])} />)}</>;
};
const Scene: React.FC<{v: VueFP}> = ({v}) => {
	const t = v.t ?? 1.3;
	const vue: Vue4 = {de: new THREE.Vector3(...v.de), vers: new THREE.Vector3(...v.vers), fov: v.fov ?? 50, near: v.near ?? 0.3, far: v.far ?? 2500};
	const s = new THREE.Vector3(...(v.sujet ?? v.vers));
	const pret = usePret4();
	return <>
		<Cam4 v={vue} k={0} t={t} />
		<Eclairage4 amb="jour" {...v.ecl} cible={v.sujet ?? v.vers} sujets={v.acteurs?.length && v.sujet ? [s] : []} rayon={3} flou={0} net={s} />
		<LieuFillePluie {...(v.lieu as PropsFillePluie)} t={t} flaqueScene={v.prairie && pret ? <Perso4 nom="SoraPrairie" ouverts pos={[0, 0, 0]} lacet={0} t={t} ampl={0} {...(LEO as Tenue4)} expr="neutre" a={{brasD: [6, 8], brasG: [6, 8]} as Perso4Props["a"]} /> : undefined} />
		<Acteurs acteurs={v.acteurs} t={t} />
	</>;
};
export const N_TEST_FP = VUES_FP.length;
export const TestFillePluie: React.FC = () => {
	const f = useCurrentFrame(), ip = getInputProps() as {vue?: Partial<VueFP>; nom?: string};
	const base = ip.nom ? VUES_FP.find((v) => v.nom === ip.nom)! : VUES_FP[Math.min(f, VUES_FP.length - 1)];
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
				<Scene v={{...base, ...(ip.vue ?? {})}} />
			</ThreeCanvas>
		</AbsoluteFill>
	);
};
