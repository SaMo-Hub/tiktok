// Banc de contrôle des références de « Costard blanc » cb01 (21/12/2026) : tenues (FicheCostard, carrée) et décors + objets (TestCostard,
// 9:16), cadrages proches de ceux du plan de fabrication, personnages en place. Coordonnées LOCALES du lieu (ajoutées à son origine).
// Rendu (entrée à part, indépendante des épisodes en cours) :
//   ../../node_modules/.bin/remotion render src/index-cb01.tsx TestCostard out/t4/cb01/vues --sequence --image-format=jpeg --concurrency=1
//   ../../node_modules/.bin/remotion render src/index-cb01.tsx FicheCostard out/t4/cb01/fiche --sequence --image-format=jpeg --concurrency=1
// puis /usr/bin/python3 outils/planche_cb01.py → out/t4/cb01/references/{tenues,decors,objets}.jpg ;
// une vue : `remotion still … TestCostard x.jpg --props='{"nom":"cafe-1a"}'` ; `{"vue":{…}}` surcharge un cadrage.
import React from "react";
import {AbsoluteFill, getInputProps, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Angles4, Perso4, Perso4Props, Tenue4, usePret4} from "./Perso4";
import {Cam4, V, V3, Vue4} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {pose} from "./Poses4";
import {BLANC_YEUX, usePretToro} from "./TroupeToro";
import {DORIAN, INES, ROMY, cb, figurantFete} from "./TroupeCostard";
import {CB, ECL_CB, LIEUX_CB, placesFete} from "./LieuxCostard";
import {FigurineSucre, GateauRomy, GateauRomyEcrase} from "./ObjetsCostard";
import {Collyre, Liasse, Mallette, MicroMain, MicroPied, SacMain, SmartphoneFilme} from "../../../../bibliotheque/three/objets/ObjetsSoiree";
import {Limousine} from "../../../../bibliotheque/three/objets/Limousine";

type NomLieu = keyof typeof LIEUX_CB;
type Acteur = {tenue: Tenue4; pos: V3; lacet: number; a?: Angles4; expr?: Perso4Props["expr"]; objetD?: React.ReactNode; objetG?: React.ReactNode; regard?: [number, number]};
export type VueCB = {nom: string; lieu: NomLieu; de: V3; vers: V3; fov?: number; flou?: number; ecl?: Partial<Eclairage4Props>; props?: Record<string, unknown>; acteurs?: Acteur[]; sujet?: V3; rayon?: number;
	/** objets posés dans le lieu (repère local) */ monde?: React.ReactNode};

const A = (tenue: Tenue4, p: V3, lacet: number, extra: Partial<Acteur> = {}): Acteur => ({tenue, pos: p, lacet, ...extra});
const BRAS: Angles4 = {brasD: [6, 8], brasG: [6, 8]};
const ASSIS: Angles4 = {...pose("assis"), brasD: [16, 4, 30, 10, 0], brasG: [16, 4, 30, 10, 0]};
const ASSIS_TABLE: Angles4 = {...pose("assis"), brasD: [46, 8, 26, 6, 0], brasG: [46, 8, 26, 6, 0]};
/** Inès filme : avant-bras levé devant le visage, téléphone tenu à hauteur des yeux, écran vers elle. */
const FILME: Angles4 = {brasD: [62, 2, 38, 0, 0], brasG: [6, 8], cou: [2, 8, 0]};
const MICRO_BOUCHE: Angles4 = {brasD: [48, -28, 98, 10, 0], brasG: [6, 8], cou: [-2, 0, 0]};
const PORTE: Angles4 = {brasD: [3, 9], brasG: [6, 8]};
const C = CB.cafe, CH = CB.chambre, F = CB.fete, R = CB.rue, L = CB.limo;
const fig = (g: number) => figurantFete(g);
const foule = placesFete(40);

const tel = <SmartphoneFilme cadre="main" angle={0} roule={180} sec={14} lumiere={0.6} s={1.35} />;
/** Caméra en orbite autour d'une cible : `az` (°) autour de y depuis +z (90 = côté +x), `el` (°) au-dessus de l'horizontale, `d` distance. */
const orb = (cible: V3, d: number, az: number, el: number): {de: V3; vers: V3} => {const a = THREE.MathUtils.degToRad(az), e = THREE.MathUtils.degToRad(el); return {de: [cible[0] + d * Math.sin(a) * Math.cos(e), cible[1] + d * Math.sin(e), cible[2] + d * Math.cos(a) * Math.cos(e)], vers: cible};};
/** Hauteur du centre de la tête : debout 4,6 × taille, assis (assise 1,05) ≈ 3,65 × taille. */
const TETE_DEBOUT = 4.6, TETE_ASSIS = 3.65;
const tete = (p: V3, assis = false, taille = 1, dy = 0): V3 => [p[0], (assis ? TETE_ASSIS : TETE_DEBOUT) * taille + p[1] + dy, p[2]];
const FIG = (g: number) => A(fig(g), [0, 0, 0], 0);
void FIG;
const figs = (n: number, de = 0) => foule.slice(de, de + n).map((q, i) => A(fig(i + de + 10), [q.x, 0, q.z], q.lacet, {a: BRAS, expr: "sourire"}));
const tg = F.tableGateau, MALL: V3 = [C.mallette[0], C.mallette[1] + 0.3, C.mallette[2]];
export const VUES_CB: VueCB[] = [
	// ======================================================== café chic (jour)
	{nom: "cafe-1a", lieu: "cbCafe", ...orb([-1.1, 3.3, 4.6], 9, 112, 20), fov: 38, flou: 1, props: {mallette: 1},
		acteurs: [A(INES, C.ines, C.lacetInes, {a: ASSIS_TABLE, expr: "sourire"}), A(DORIAN, C.dorian, C.lacetDorian, {a: ASSIS_TABLE})], sujet: tete(C.ines, true, 0.96), rayon: 2.6},
	{nom: "cafe-1b-dorian", lieu: "cbCafe", ...orb(tete(C.dorian, true), 8.5, -72, 4), fov: 30, flou: 4, props: {mallette: 1},
		acteurs: [A(INES, C.ines, C.lacetInes, {a: ASSIS_TABLE, expr: "sourire"}), A(cb("dorian", "neutre"), C.dorian, C.lacetDorian, {a: ASSIS_TABLE, regard: [0, -0.6]})], sujet: tete(C.dorian, true), rayon: 2.4},
	{nom: "cafe-2-ines", lieu: "cbCafe", ...orb(tete(C.ines, true, 0.96), 8, 76, 18), fov: 32, flou: 4, props: {mallette: 1},
		acteurs: [A(cb("ines", "moue"), C.ines, C.lacetInes, {a: ASSIS_TABLE}), A(DORIAN, C.dorian, C.lacetDorian, {a: ASSIS_TABLE})], sujet: tete(C.ines, true, 0.96), rayon: 2.4},
	{nom: "cafe-large", lieu: "cbCafe", de: [10.5, 6.2, -6.4], vers: [-1, 2.6, 3.4], fov: 56, props: {mallette: 0},
		acteurs: [A(INES, C.ines, C.lacetInes, {a: ASSIS}), A(DORIAN, C.dorian, C.lacetDorian, {a: ASSIS}), A(fig(3), [-6, 0, -C.Z + 1.0], 0, {a: ASSIS, expr: "sourire"}), A(fig(8), [6.6, 0, -C.Z + 1.0], 0, {a: ASSIS, expr: "sourire"})], sujet: [0, 3.6, 4.6], rayon: 4},
	{nom: "cafe-comptoir", lieu: "cbCafe", de: [-3.2, 4.6, 3.6], vers: [-10.4, 3.4, -2.4], fov: 48, props: {mallette: 1},
		acteurs: [A(fig(21), [-11.2, 0, -0.6], 90, {a: {brasD: [40, 6, 40], brasG: [6, 8]}, expr: "sourire"})], sujet: tete([-11.2, 0, -0.6]), rayon: 3},
	{nom: "cafe-baie", lieu: "cbCafe", de: [-6.5, 5.2, -1.5], vers: [0.6, 3.0, 6.4], fov: 54, props: {mallette: 1},
		acteurs: [A(INES, C.ines, C.lacetInes, {a: ASSIS_TABLE, expr: "sourire"}), A(DORIAN, C.dorian, C.lacetDorian, {a: ASSIS_TABLE})], sujet: [0, 3.6, 4.6], rayon: 4},
	// ======================================================== chambre de Romy (soir)
	{nom: "chambre-6a", lieu: "cbChambre", de: [-0.8, 5.0, 5.8], vers: [-5.0, 3.0, -1.2], fov: 54, flou: 0.6, props: {reflet: false},
		acteurs: [A(cb("romy", "sourire"), CH.romy, CH.lacetRomy, {a: {...ASSIS, brasD: [70, -14, 80, 0, 0]}}), A(DORIAN, CH.dorian, CH.lacetDorian, {a: ASSIS})], sujet: tete(CH.romy, true, 0.96), rayon: 3},
	{nom: "chambre-6a-face", lieu: "cbChambre", de: [-7.3, 4.5, 5.2], vers: [-3.0, 3.0, -1.6], fov: 56, flou: 0.8, props: {reflet: false},
		acteurs: [A(cb("romy", "sourire"), CH.romy, CH.lacetRomy, {a: {...ASSIS, brasD: [70, -14, 80, 0, 0]}}), A(DORIAN, CH.dorian, CH.lacetDorian, {a: ASSIS})], sujet: tete(CH.romy, true, 0.96), rayon: 3},
	{nom: "chambre-large", lieu: "cbChambre", de: [7, 5.4, 5.8], vers: [-3, 2.4, -1.4], fov: 58, props: {reflet: false},
		acteurs: [A(ROMY, CH.romy, CH.lacetRomy, {a: ASSIS}), A(DORIAN, CH.dorian, CH.lacetDorian, {a: ASSIS})], sujet: [-2.6, 3.6, -0.4], rayon: 4},
	{nom: "chambre-8-dorian", lieu: "cbChambre", ...orb(tete(CH.dorian, true), 6.8, -62, 4), fov: 36, flou: 4, props: {reflet: false},
		acteurs: [A(cb("dorian", "sourire_coin"), CH.dorian, CH.lacetDorian, {a: ASSIS})], sujet: tete(CH.dorian, true), rayon: 2.4},
	{nom: "chambre-7-romy", lieu: "cbChambre", ...orb(tete([-2.6, 0, 1.6], false, 0.96), 7, 110, 6), fov: 44, flou: 4, props: {reflet: false},
		acteurs: [A(cb("romy", "neutre"), [-2.6, 0, 1.6], 110, {a: {brasD: [40, -10, 50, 0, 0], brasG: [12, 8]}})], sujet: tete([-2.6, 0, 1.6], false, 0.96), rayon: 2.4},
	// ======================================================== salle de fête
	{nom: "fete-9a", lieu: "cbFete", de: [15, 9.2, 5], vers: [-2, 2.6, -7], fov: 58, props: {micro: true},
		acteurs: [A(cb("romy", "sourire"), F.romy, 180, {a: BRAS}), A(INES, F.ines, 180, {a: FILME, objetD: tel}), ...figs(40)], sujet: [0, 4, -4], rayon: 9},
	{nom: "fete-10a-estrade", lieu: "cbFete", de: [2.2, 3.2, -3.2], vers: [0, 5.6, -11.5], fov: 42, flou: 1, props: {micro: false},
		acteurs: [A(DORIAN, F.dorianMicro, 0, {a: MICRO_BOUCHE, objetD: <MicroMain angle={-8} />})], sujet: tete(F.dorianMicro), rayon: 2.6},
	{nom: "fete-11a-micro", lieu: "cbFete", ...orb(tete(F.dorianMicro), 9, 35, 2), fov: 30, flou: 4, props: {micro: false},
		acteurs: [A(cb("dorian", "neutre"), F.dorianMicro, 0, {a: MICRO_BOUCHE, objetD: <MicroMain />})], sujet: tete(F.dorianMicro), rayon: 2.4},
	{nom: "fete-9c-ines", lieu: "cbFete", ...orb([F.ines[0] + 0.6, 4.1, F.ines[2] - 0.8], 9, 205, 3), fov: 34, flou: 4,
		acteurs: [A(INES, F.ines, 180, {a: FILME, objetD: tel}), ...figs(14)], sujet: tete(F.ines, false, 0.96), rayon: 2.4},
	{nom: "fete-9b-gateau", lieu: "cbFete", ...orb([tg[0], 3.9, tg[2]], 9, -25, 10), fov: 32, flou: 1.5, props: {gateau: 0}, sujet: [tg[0], 4.2, tg[2]], rayon: 3},
	{nom: "fete-13b-foule", lieu: "cbFete", de: [4.5, 8.6, -13.5], vers: [-1, 2.4, 5], fov: 52, flou: 0.6, props: {micro: false},
		acteurs: [A(cb("romy", "choc"), F.romy, 180, {a: BRAS}), A(INES, F.ines, 180, {a: FILME, objetD: tel}), ...foule.map((q, i) => A(fig(i + 10), [q.x, 0, q.z], q.lacet, {a: BRAS, expr: i % 3 ? "choque" : "surpris"}))], sujet: [2.2, 4.4, -5.2], rayon: 6},
	{nom: "fete-12-romy", lieu: "cbFete", ecl: ECL_CB.feteSilence, ...orb(tete(F.romy, false, 0.96), 9, 165, 4), fov: 30, flou: 4, props: {fete: 0, micro: false},
		acteurs: [A(cb("romy", "pleurs"), F.romy, 180, {a: BRAS}), ...figs(16)], sujet: tete(F.romy, false, 0.96), rayon: 2.4},
	{nom: "fete-14b-large", lieu: "cbFete", ecl: ECL_CB.feteSilence, de: [-1, 9, 14.4], vers: [3, 2.0, -5], fov: 54, props: {fete: 0, micro: true, gateau: 0.3},
		acteurs: [A(cb("romy", "pleurs"), [4.4, 0, -4.4], 120, {a: pose("courir", 0.2)}), ...foule.map((q, i) => A(fig(i + 10), [q.x, 0, q.z], q.lacet, {a: BRAS, expr: "choque"}))], sujet: [4.4, 4.4, -4.4], rayon: 6},
	// ======================================================== rue de nuit et limousine
	{nom: "rue-18", lieu: "cbRue", de: [-15, 5.4, -8.6], vers: [-1.6, 2.8, -2.6], fov: 50, props: {porte: 1},
		acteurs: [A(DORIAN, R.seuil, 10, {a: PORTE, objetD: <Mallette cadre="main" />})], sujet: tete(R.seuil), rayon: 3},
	{nom: "rue-large", lieu: "cbRue", de: [-22, 6.5, -7.4], vers: [2, 3.2, -3], fov: 54, props: {porte: 1},
		acteurs: [A(DORIAN, R.seuil, 10, {a: PORTE, objetD: <Mallette cadre="main" />})], sujet: tete(R.seuil), rayon: 3},
	{nom: "rue-porte", lieu: "cbRue", de: [-14, 4.8, 0.6], vers: [-3, 2.6, -3.4], fov: 44, flou: 0.8, props: {porte: 1},
		acteurs: [A(DORIAN, R.seuil, 10, {a: PORTE, objetD: <Mallette cadre="main" />})], sujet: tete(R.seuil), rayon: 3},
	{nom: "rue-facade", lieu: "cbRue", de: [4, 3.2, 9], vers: [0, 7, -10], fov: 58, props: {porte: 0}, sujet: [0, 5, -10], rayon: 4},
	{nom: "limo-19", lieu: "cbLimo", de: [-2.2, 4.0, 2.6], vers: [1.0, 3.2, -4.7], fov: 40, flou: 1.5,
		acteurs: [A(cb("romy", "sourire"), L.romy, -6, {a: {...ASSIS, brasD: [48, -12, 74, 0, 0]}, objetD: <group position={[0, -0.2, 0.55]} rotation={[0.3, 0, 0]}><Collyre s={2.2} /></group>}), A(cb("dorian", "sourire_coin"), L.dorian, 6, {a: ASSIS})], sujet: tete(L.romy, true, 0.96), rayon: 3,
		monde: <group position={L.mallette} rotation={[0, -Math.PI / 2, 0]}><Mallette ouvert={0} /></group>},
	{nom: "limo-20", lieu: "cbLimo", de: [0.2, 4.6, 3.2], vers: [0, 2.6, -4.7], fov: 46, flou: 1,
		acteurs: [A(cb("romy", "sourire"), L.romy, -8, {a: ASSIS}), A(cb("dorian", "sourire_coin"), L.dorian, 8, {a: ASSIS})], sujet: [0, 3.5, -4.7], rayon: 3.2,
		monde: <group position={L.mallette}><Mallette ouvert={1} lueur={2} /></group>},
	{nom: "limo-large", lieu: "cbLimo", de: [-1.2, 4.3, 6.4], vers: [0.2, 3.0, -4], fov: 52,
		acteurs: [A(ROMY, L.romy, 0, {a: ASSIS}), A(DORIAN, L.dorian, 0, {a: ASSIS})], sujet: [0, 3.5, -4.7], rayon: 4},
	{nom: "limo-21-romy", lieu: "cbLimo", ...orb(tete(L.romy, true, 0.96), 8, -18, 4), fov: 30, flou: 4,
		acteurs: [A(cb("romy", "clin"), L.romy, -10, {a: ASSIS}), A(DORIAN, L.dorian, 8, {a: ASSIS})], sujet: tete(L.romy, true, 0.96), rayon: 2.2},
	// ======================================================== objets (inserts)
	{nom: "obj-mallette-ouverte", lieu: "cbCafe", ...orb(MALL, 3.8, 92, 46), fov: 40, flou: 2.5, props: {mallette: 1}, sujet: MALL, rayon: 2},
	{nom: "obj-mallette-fermee", lieu: "cbCafe", ...orb(MALL, 3.8, 125, 32), fov: 40, flou: 2.5, props: {mallette: 0}, sujet: MALL, rayon: 2},
	{nom: "obj-mallette-main", lieu: "cbRue", de: [-9.5, 2.4, -5.8], vers: [-4.5, 1.6, -4.3], fov: 30, flou: 2, props: {porte: 1},
		acteurs: [A(DORIAN, R.seuil, 10, {a: PORTE, objetD: <Mallette cadre="main" />})], sujet: [R.seuil[0] - 1.5, 2.0, R.seuil[2]], rayon: 2.6},
	{nom: "obj-gateau", lieu: "cbFete", ...orb([tg[0], 3.7, tg[2]], 7.5, -15, 12), fov: 34, flou: 2, props: {gateau: 0}, sujet: [tg[0], 3.7, tg[2]], rayon: 2},
	{nom: "obj-gateau-figurines", lieu: "cbFete", ...orb([tg[0], 5.0, tg[2]], 3.6, -10, 10), fov: 26, flou: 3, props: {gateau: 0}, sujet: [tg[0], 5.0, tg[2]], rayon: 1.6},
	{nom: "obj-gateau-bascule", lieu: "cbFete", ...orb([tg[0], 3.4, tg[2] + 0.8], 8, -40, 10), fov: 36, flou: 1.5, props: {gateau: 0.45}, sujet: [tg[0], 3.6, tg[2] + 0.8], rayon: 2.4},
	{nom: "obj-gateau-ecrase", lieu: "cbFete", ...orb([tg[0] - 0.4, 0.5, tg[2] + 2.6], 6.5, -20, 38), fov: 40, flou: 1.5, props: {gateau: 2}, sujet: [tg[0] - 0.4, 0.5, tg[2] + 2.6], rayon: 2.4},
	{nom: "obj-figurines-cassees", lieu: "cbFete", ...orb([5.75, 0.2, -1.75], 3.4, -30, 36), fov: 36, flou: 2.5, props: {gateau: 2}, sujet: [5.75, 0.2, -1.75], rayon: 2},
	{nom: "obj-micro-pied", lieu: "cbFete", ...orb([F.micro[0], 5.0, F.micro[2]], 4.6, 20, 6), fov: 32, flou: 2.5, props: {micro: true}, sujet: [F.micro[0], 5.0, F.micro[2]], rayon: 2},
	{nom: "obj-telephone", lieu: "cbFete", de: [-0.6, 5.2, -1.6], vers: [-2.0, 3.9, -6.6], fov: 40, flou: 2,
		acteurs: [A(INES, F.ines, 180, {a: FILME, objetD: tel})], sujet: [-1.9, 4.2, -7.0], rayon: 2},
	{nom: "obj-collyre-sac", lieu: "cbChambre", ...orb([-7.0, 2.85, 2.0], 3.8, 70, 22), fov: 36, flou: 3, props: {reflet: false},
		monde: <group position={[-6.8, 2.42, 1.65]} rotation={[0, 0.4, 0]}><Collyre s={0.9} /></group>, sujet: [-7.0, 2.75, 2.0], rayon: 1.6},
	{nom: "obj-liasses", lieu: "cbLimo", ...orb([0, 1.4, -4.85], 3.6, 12, 55), fov: 36, flou: 2.5,
		monde: <><group position={L.mallette}><Mallette ouvert={1} lueur={2} /></group><group position={[0.95, 1.07, -4.0]} rotation={[0, 0.3, 0]}><Liasse /></group></>, sujet: [0, 1.4, -4.85], rayon: 2},
	{nom: "obj-limousine", lieu: "cbRue", de: [-13, 4.2, -9.4], vers: [0, 2.2, -1], fov: 50, props: {porte: 1}, sujet: [-3, 2.6, -3], rayon: 4},
	{nom: "obj-micro-main", lieu: "cbFete", ...orb([F.dorianMicro[0] - 0.6, 5.0, F.dorianMicro[2] + 1.2], 4.2, 40, 6), fov: 34, flou: 2.5, props: {micro: false},
		acteurs: [A(DORIAN, F.dorianMicro, 0, {a: MICRO_BOUCHE, objetD: <MicroMain />})], sujet: [F.dorianMicro[0] - 0.6, 5.0, F.dorianMicro[2] + 1.2], rayon: 2},
];

const Scene: React.FC<{v: VueCB}> = ({v}) => {
	const pret = usePret4(), pretT = usePretToro(), t = 1.3, Lx = LIEUX_CB[v.lieu], O = Lx.O;
	const w = (p: V3): V3 => [p[0] + O[0], p[1] + O[1], p[2] + O[2]];
	const Lieu = Lx.Comp as React.FC<Record<string, unknown>>;
	BLANC_YEUX.k = 1.4;
	const vue: Vue4 = {de: new THREE.Vector3(...w(v.de)), vers: new THREE.Vector3(...w(v.vers)), fov: v.fov ?? 40};
	const s = new THREE.Vector3(...w(v.sujet ?? v.vers));
	return (
		<>
			<Cam4 v={vue} k={0} t={t} />
			<Eclairage4 amb="salle" {...(v.ecl ?? Lx.ecl)} cible={w(v.sujet ?? v.vers)} sujets={v.acteurs?.length ? [s] : []} rayon={v.rayon ?? 3} flou={v.flou ?? 0} net={s} {...(getInputProps() as Partial<Eclairage4Props>)} />
			<group position={O}><Lieu t={t} {...v.props} /></group>
			{pret && pretT && v.acteurs?.map((a, i) => <Perso4 key={i} nom={"A" + i} ouverts pos={w(a.pos)} lacet={a.lacet} t={t} ampl={0} {...a.tenue} expr={a.expr ?? "neutre"} a={a.a} regard={a.regard} objetD={a.objetD} objetG={a.objetG} />)}
			{pret && pretT && v.monde && <group position={O}>{v.monde}</group>}
		</>
	);
};
export const N_TEST_CB = VUES_CB.length;
export const NOMS_VUES_CB = VUES_CB.map((v) => v.nom);
export const TestCostard: React.FC = () => {
	const f = useCurrentFrame(), ip = getInputProps() as {vue?: Partial<VueCB>; nom?: string};
	const base = ip.nom ? VUES_CB.find((v) => v.nom === ip.nom)! : VUES_CB[Math.min(f, VUES_CB.length - 1)];
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
				<Scene v={{...base, ...(ip.vue ?? {})}} />
			</ThreeCanvas>
		</AbsoluteFill>
	);
};

// ================================================================ fiche des tenues (carrée) : 4 angles en studio + tête de 3/4 en scène
const Studio: React.FC = () => (<>
	<color attach="background" args={["#2a2d36"]} />
	<hemisphereLight args={["#fff8f2", "#d4c8bc", 1.92]} />
	<directionalLight position={[6, 12, 20]} intensity={1.14} />
	<directionalLight position={[-8, 6, -14]} intensity={0.4} />
</>);
const FIGS_FICHE = ([["fille", "f-robe-rouge"], ["garcon", "g-blazer-nuit"], ["fille", "f-top-argent"], ["garcon", "g-chemise-verte"], ["fille", "f-robe-emeraude"], ["garcon", "g-pull-marine"]] as const).map(([genre, style], i) => figurantFete([1, 2, 4, 5, 6, 11][i], {genre, style}));
export const PERSOS_FICHE: [string, Tenue4][] = [["Dorian", DORIAN], ["Romy", cb("romy", "sourire")], ["Inès", INES], ...FIGS_FICHE.map((t, i) => [`figurant ${i + 1}`, t] as [string, Tenue4])];
const ANGLES = [0, 40, 90, 180];
/** Images : 0…4n−1 = pour chaque personnage 4 vues en pied en studio (face, 3/4, profil, dos) ; 4n = amorce (la première image d'une scène
 *  après le studio sort avec l'image précédente : ignorée) ; 4n+1… = une tête de 3/4 par personnage en lumière de scène (salle de fête). */
const NP = PERSOS_FICHE.length;
export const N_FICHE_CB = NP * 5 + 1;
const enPied = (t: Tenue4, lacet: number) => {const T = t.taille ?? 1; return (<><Studio /><Cam4 v={{de: V(0, 2.95 * T, 70), vers: V(0, 2.95 * T, 0), fov: 5.6 * T}} k={0} t={0} />
	<Perso4 nom="T" ouverts pos={[0, 0, 0]} lacet={lacet} t={1.3} ampl={0} {...t} expr={t === INES || FIGS_FICHE.includes(t) ? "sourire" : "neutre"} a={{brasD: [4, 6], brasG: [4, 6]}} /></>);};
const TeteScene: React.FC<{t: Tenue4}> = ({t}) => {
	const Lx = LIEUX_CB.cbFete, O = Lx.O, T = t.taille ?? 1, P0: V3 = [4, 0, 2], y = 4.55 * T, a = THREE.MathUtils.degToRad(30);
	const w = (p: V3): V3 => [p[0] + O[0], p[1] + O[1], p[2] + O[2]];
	BLANC_YEUX.k = 1.4;
	return (<>
		<Cam4 v={{de: V(...w([P0[0] + Math.sin(a) * 11, y + 0.2, P0[2] + Math.cos(a) * 11])), vers: V(...w([P0[0], y - 0.35, P0[2]])), fov: 18}} k={0} t={1.3} />
		<Eclairage4 amb="salle" {...ECL_CB.fete} cible={w([P0[0], y, P0[2]])} sujets={[new THREE.Vector3(...w([P0[0], y, P0[2]]))]} rayon={2.2} flou={5} net={new THREE.Vector3(...w([P0[0], y, P0[2]]))} />
		<group position={O}><Lx.Comp t={1.3} /></group>
		<Perso4 nom="T" ouverts pos={w(P0)} lacet={0} t={1.3} ampl={0} {...t} expr={t === INES || FIGS_FICHE.includes(t) ? "sourire" : "neutre"} a={{brasD: [6, 6], brasG: [6, 6]}} />
	</>);
};
const VueFiche: React.FC<{f: number}> = ({f}) => {
	const pret = usePret4(), pretT = usePretToro();
	if (!pret || !pretT) return <Studio />;
	if (f < 4 * NP) {BLANC_YEUX.k = 1; return enPied(PERSOS_FICHE[Math.floor(f / 4)][1], ANGLES[f % 4]);}
	return <TeteScene t={PERSOS_FICHE[Math.max(0, f - 4 * NP - 1)][1]} />;
};
export const FicheCostard: React.FC = () => {
	const f = Math.min(useCurrentFrame(), N_FICHE_CB - 1), scene = f >= 4 * NP;
	return (
		<AbsoluteFill style={{backgroundColor: "#2a2d36"}}>
			{scene ? <ThreeCanvas width={1080} height={1080} shadows dpr={1} gl={{antialias: false}}><VueFiche f={f} /></ThreeCanvas>
				: <ThreeCanvas width={1080} height={1080} dpr={1} gl={{antialias: true, toneMapping: THREE.NoToneMapping}}><VueFiche f={f} /></ThreeCanvas>}
		</AbsoluteFill>
	);
};
void FigurineSucre; void GateauRomy; void GateauRomyEcrase; void MicroPied; void SacMain; void Limousine; void BRAS;
