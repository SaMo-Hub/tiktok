// Banc des décors « ville » de « Dix pas » (a55, Anime Cube, 22/12/2026) : une image par vue, proche des plans du script.
// Figurants t4 (village) pour l'échelle et la lumière des visages ; la troupe de l'épisode (Nino, Timo, garde) est faite par une autre session.
// Coordonnées MONDE (la ville est à l'origine). Rendu (entrée à part, indépendante des épisodes en cours) :
//   ../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-a55-ville.tsx TestDixPasVille out/t4/dix-pas/ville-vues --sequence --image-format=jpeg --concurrency=1 --timeout=120000
// puis /usr/bin/python3 outils/planche_dix_pas_ville.py → out/t4/dix-pas/ville.jpg ; `--props='{"nom":"…"}'` (une vue, `--frames=0`)
// ou `{"vue":{…}}` (surcharge d'un cadrage). `TestDixPasVille540` = même banc en 540 × 960.
import React from "react";
import {AbsoluteFill, getInputProps, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Angles4, Perso4, Perso4Props, Tenue4, usePret4} from "./Perso4";
import {Cam4, V3, Vue4} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {figurant} from "./Troupe4";
import {pose} from "./Poses4";
import {styleAC} from "./StyleAC";
import {DPV, ECL_DPV, VilleDP, VilleDPProps} from "./LieuxDixPasVille";

type Acteur = {tenue: Tenue4; pos: V3; lacet: number; a?: Angles4; expr?: Perso4Props["expr"]; taille?: number};
export type VueDPV = {nom: string; de: V3; vers: V3; fov?: number; ecl?: Partial<Eclairage4Props>; props?: Partial<VilleDPProps>; acteurs?: Acteur[]; sujet?: V3; rayon?: number};
const FIG = (g: number) => styleAC(figurant(g, {maison: "village"}));
const A = (tenue: Tenue4, p: V3, lacet: number, extra: Partial<Acteur> = {}): Acteur => ({tenue, pos: p, lacet, ...extra});
const BRAS: Angles4 = {brasD: [6, 8], brasG: [6, 8]};
const POUSSE: Angles4 = {...pose("repos"), brasD: [95, -10, 20, 0, 0], brasG: [95, 10, 20, 0, 0], taille: [14, 0, 0], cou: [-6, 0, 0]};
const deg = (r: number) => (r * 180) / Math.PI;
const Dp = DPV.disparus, Fe = DPV.feu, Vm = DPV.vueMur, Co = DPV.cour;
// lacet (°) d'un personnage qui regarde du point p vers q
const vise = (p: V3, q: V3) => deg(Math.atan2(q[0] - p[0], q[2] - p[2]));
const versCentre = (p: V3) => vise(p, [0, 0, 0]);

export const VUES_DPV: VueDPV[] = [
	// ======================================================== 1re image : plongée verticale (la caméra tombe vers la ville)
	{nom: "plongee-haut", de: [0, 360, 6], vers: [0, 0, 0], fov: 40, ecl: ECL_DPV.plongee, props: {herbe: false}},
	{nom: "plongee-mi", de: [0, 150, 8], vers: [0, 0, 2], fov: 42, ecl: ECL_DPV.plongee, props: {herbe: false}},
	{nom: "plongee-toits", de: [4, 52, 16], vers: [0, 0, 0], fov: 50, ecl: ECL_DPV.plongee},
	{nom: "plongee-oblique", de: [-40, 70, 95], vers: [0, 0, 6], fov: 46, ecl: ECL_DPV.jourSol(-20, 38)},
	// ======================================================== le mur, la porte, la pancarte
	{nom: "porte-contreplongee", de: [0, 0.8, 36], vers: [0, 10.5, 47], fov: 66, ecl: ECL_DPV.porte, sujet: [0, 8, 46]},
	{nom: "porte-entrouverte", de: [0, 0.8, 36], vers: [0, 10.5, 47], fov: 66, ecl: ECL_DPV.porte, props: {porte: 0.1, poutre: 0}, sujet: [0, 8, 46]},
	{nom: "porte-ouverte", de: [0, 4.6, 34], vers: [0, 3, 70], fov: 52, ecl: ECL_DPV.porte, props: {porte: 1, poutre: 0}, sujet: [0, 2, 60], rayon: 8},
	{nom: "porte-gardes", de: [4, 4.2, 37], vers: [0, 5, 46], fov: 50, ecl: ECL_DPV.porte, acteurs: [A(FIG(41), DPV.porte.gardes[0], 0, {a: POUSSE}), A(FIG(42), DPV.porte.gardes[1], 0, {a: POUSSE})], sujet: [0, 4.6, 45], rayon: 3},
	{nom: "pancarte-nino", de: [0, 1.8, 35.5], vers: [0, 8, 46.3], fov: 60, ecl: ECL_DPV.porteNuit, props: {nuit: true}, acteurs: [A(FIG(44), DPV.porte.nino, 0, {a: BRAS, taille: 0.82})], sujet: [-1.75, 7.2, 46], rayon: 4},
	{nom: "pancarte-gros", de: [-1.75, 6.6, 37.5], vers: [-1.75, 7.2, 46], fov: 36, ecl: ECL_DPV.porte, sujet: [-1.75, 7.2, 46]},
	// ======================================================== chemin de ronde, dalles, dehors
	{nom: "ronde-dalles", de: [0.8, 19.4, 46.6], vers: [0, 0, 61], fov: 56, ecl: ECL_DPV.jourSol(160), sujet: [0, 0, 62], rayon: 10,
		acteurs: [A(FIG(51), [-2.6, DPV.ronde.y, 47.6], 0, {a: BRAS}), A(FIG(52), [3.6, DPV.ronde.y, 47.6], 10, {a: BRAS})]},
	{nom: "ronde-vers-dehors", de: [-2.5, 18.8, 46.3], vers: [0.5, 2, 85], fov: 60, ecl: ECL_DPV.jourSol(170), sujet: [0, 4, 100], rayon: 20,
		acteurs: [A(FIG(53), [-6.4, DPV.ronde.y, 47.7], 0, {a: BRAS}), A(FIG(54), [-4.4, DPV.ronde.y, 47.7], 5, {a: BRAS}), A(FIG(55), [1.6, DPV.ronde.y, 47.7], -8, {a: BRAS})]},
	{nom: "dalles-depuis-porte", de: [0.6, 3.2, 47.8], vers: [0, 0.4, 64], fov: 50, ecl: ECL_DPV.jourSol(170), props: {porte: 1, poutre: 0}, sujet: [0, 0.3, 62], rayon: 8},
	{nom: "dalles-haut", de: [10, 26, 56], vers: [0, 0, 61], fov: 52, ecl: ECL_DPV.jourSol(60), sujet: [0, 0, 61], rayon: 12},
	{nom: "ronde-nuit-garde", de: [12, 18.5, 36], vers: [2.5, 16, 47.5], fov: 50, ecl: ECL_DPV.nuit, props: {nuit: true, fenetres: 1}, acteurs: [A(FIG(56), DPV.ronde.garde, 180, {a: {...BRAS, brasD: [150, -10, 10, 0, 0]}, expr: "colere"})], sujet: [3.6, 17.4, 47.5], rayon: 2},
	// ======================================================== vue sur mur
	{nom: "vuemur-chambre", de: Vm.camera, vers: Vm.local(0, 7.6, 0.4), fov: 62, ecl: ECL_DPV.chambre, props: {volets: 1},
		acteurs: Vm.couple.map((p, i) => A(FIG(61 + i), p, deg(Vm.ry) + 180 + (i ? -25 : 25), {a: BRAS, expr: "sourire"})), sujet: Vm.local(0, 8.9, 2.4), rayon: 3},
	{nom: "vuemur-fenetre", de: Vm.local(0.3, 8.6, 4.4), vers: Vm.local(0, 7.8, 0), fov: 56, ecl: ECL_DPV.chambre, props: {volets: 1}, sujet: Vm.local(0, 7.8, 0.6), rayon: 2},
	{nom: "vuemur-volets-fermes", de: Vm.camera, vers: Vm.local(0, 6.6, 0.4), fov: 58, ecl: ECL_DPV.chambre, props: {volets: 0}, sujet: Vm.local(0, 7, 0.9), rayon: 2},
	{nom: "vuemur-rue", de: Vm.local(7.5, 3.6, 9.6), vers: Vm.local(0, 5.5, 7.6), fov: 62, ecl: ECL_DPV.jourSol(deg(Vm.ry) + 200), sujet: Vm.local(0, 4, 7.6), rayon: 4},
	// ======================================================== feu aux ballons
	{nom: "feu-jour", de: [Fe.foyer[0] - 6.5, 5, Fe.foyer[2] - 7.5], vers: [Fe.foyer[0], 1.8, Fe.foyer[2]], fov: 50, ecl: ECL_DPV.feu, acteurs: [A(FIG(71), Fe.lancer, vise(Fe.lancer, Fe.foyer), {a: BRAS})], sujet: [Fe.foyer[0], 1.5, Fe.foyer[2]], rayon: 4},
	{nom: "feu-nuit", de: [Fe.foyer[0] - 6.5, 5, Fe.foyer[2] - 7.5], vers: [Fe.foyer[0], 1.8, Fe.foyer[2]], fov: 50, ecl: ECL_DPV.feuNuit, props: {nuit: true}, sujet: [Fe.foyer[0], 1.5, Fe.foyer[2]], rayon: 4},
	// ======================================================== mur des disparus
	{nom: "disparus-large", de: [Dp.centre[0] + 5.4, 5.2, Dp.centre[2] - 9], vers: [Dp.timo[0], 3.2, Dp.timo[2]], fov: 52, ecl: ECL_DPV.disparus, acteurs: [A(FIG(81), Dp.nino, vise(Dp.nino, Dp.timo), {a: BRAS, taille: 0.82})], sujet: Dp.timo, rayon: 4},
	{nom: "disparus-timo", de: [Dp.timo[0] + (Dp.centre[0] - Dp.timo[0]) * 1.4, 3.2, Dp.timo[2] + (Dp.centre[2] - Dp.timo[2]) * 1.4], vers: [Dp.timo[0], 2.6, Dp.timo[2]], fov: 40, ecl: ECL_DPV.disparus, sujet: Dp.timo, rayon: 1.5},
	// ======================================================== cour, place, rues
	{nom: "cour", de: DPV.cour.camera, vers: [Co.porche[0], 2.2, Co.porche[2]], fov: 58, ecl: ECL_DPV.jourSol(-72 + 180), acteurs: [A(FIG(91), Co.nino, versCentre(Co.nino), {a: BRAS, taille: 0.82})], sujet: Co.rebond, rayon: 3},
	{nom: "place-fontaine", de: [0.6, 10.5, 15.5], vers: [0, 2.0, 0], fov: 52, ecl: ECL_DPV.jourSol(20), sujet: [0, 3, 0], rayon: 6},
	{nom: "rue-jour", de: [1.2, 4.8, 13], vers: [0, 6, 46], fov: 54, ecl: {...ECL_DPV.porte, flouFond: 2}, sujet: [0, 4, 30], rayon: 8},
	{nom: "rue-nuit", de: [1.2, 4.8, 13], vers: [0, 6, 46], fov: 54, ecl: {...ECL_DPV.nuit, flouFond: 2}, props: {nuit: true, fenetres: 0}, sujet: [0, 4, 30], rayon: 8},
	{nom: "rue-nuit-fenetres", de: [1.2, 4.8, 13], vers: [0, 6, 46], fov: 54, ecl: {...ECL_DPV.nuit, flouFond: 2}, props: {nuit: true, fenetres: 1}, sujet: [0, 4, 30], rayon: 8},
	// ======================================================== variantes de lumière (même cadrage oblique)
	{nom: "lumiere-jour", de: [-26, 42, 70], vers: [0, 4, 20], fov: 50, ecl: ECL_DPV.jour, sujet: [0, 4, 30], rayon: 20},
	{nom: "lumiere-dore", de: [-26, 42, 70], vers: [0, 4, 20], fov: 50, ecl: ECL_DPV.dore, sujet: [0, 4, 30], rayon: 20},
	{nom: "lumiere-crepuscule", de: [-26, 42, 70], vers: [0, 4, 20], fov: 50, ecl: ECL_DPV.crepuscule, props: {fenetres: 0.5}, sujet: [0, 4, 30], rayon: 20},
	{nom: "lumiere-nuit", de: [-26, 42, 70], vers: [0, 4, 20], fov: 50, ecl: ECL_DPV.nuit, props: {nuit: true, fenetres: 1}, sujet: [0, 4, 30], rayon: 20},
];

const Scene: React.FC<{v: VueDPV}> = ({v}) => {
	const pret = usePret4(), t = 1.3;
	const P: Perso4Props[] = (v.acteurs ?? []).map((a, i) => ({nom: "A" + i, ouverts: true, pos: a.pos, lacet: a.lacet, t, ampl: 0, ...a.tenue, taille: a.taille ?? 1, expr: a.expr ?? "neutre", a: a.a}));
	const vue: Vue4 = {de: new THREE.Vector3(...v.de), vers: new THREE.Vector3(...v.vers), fov: v.fov ?? 40};
	const s = new THREE.Vector3(...(v.sujet ?? v.vers));
	return (
		<>
			<Cam4 v={vue} k={0} t={t} />
			<Eclairage4 {...(v.ecl ?? ECL_DPV.jour) as Eclairage4Props} cible={v.sujet ?? v.vers} sujets={v.acteurs?.length ? [s] : []} rayon={v.rayon ?? 3} net={s} {...(getInputProps() as Partial<Eclairage4Props>)} />
			<VilleDP t={t} {...v.props} />
			{pret && v.acteurs?.map((a, i) => <Perso4 key={i} {...P[i]} />)}
		</>
	);
};
export const N_TEST_DPV = VUES_DPV.length;
const Banc: React.FC<{w: number; h: number}> = ({w, h}) => {
	const f = useCurrentFrame(), ip = getInputProps() as {vue?: Partial<VueDPV>; nom?: string};
	const base = ip.nom ? VUES_DPV.find((v) => v.nom === ip.nom)! : VUES_DPV[Math.min(f, VUES_DPV.length - 1)];
	const v = {...base, ...(ip.vue ?? {})};
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<ThreeCanvas width={w} height={h} shadows dpr={1} gl={{antialias: false}}>
				<Scene v={v} />
			</ThreeCanvas>
		</AbsoluteFill>
	);
};
export const TestDixPasVille: React.FC = () => <Banc w={1080} h={1920} />;
export const TestDixPasVille540: React.FC = () => <Banc w={540} h={960} />;
