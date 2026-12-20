// Contrôle des décors de « La deuxième vie » (a28, 17/12/2026) : une image par vue, cadrages proches des futurs plans de l'épisode 1,
// personnages de TroupeDeuxiemeVie posés pour l'échelle. Coordonnées LOCALES du lieu (ajoutées à son origine).
// Rendu : ../../node_modules/.bin/remotion render src/index.ts TestDeuxiemeVie out/t4/deuxieme-vie/decors --sequence --image-format=jpeg --concurrency=1
// puis /usr/bin/python3 outils/planche_dv_decors.py → out/t4/deuxieme-vie/decors.jpg ; `--props='{"nom":"…"}'` ou `{"vue":{…}}`.
import React from "react";
import {AbsoluteFill, getInputProps, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Perso4Props, Tenue4, usePret4} from "./Perso4";
import {Cam4, V3, Vue4} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {LIEUX} from "./Decors4";
import {Balai, DV, ECL_DV, flashPlace} from "./LieuxDeuxiemeVie";
import {AUREL, AUREL_GARDE, BOULANGERE, GARDIEN_CRISTAL, KAEL, KAEL_ROI, LINA, VAREN, mineur, soldat, gardeRoyal} from "./TroupeDeuxiemeVie";
import {PEAU_FONCEE} from "./EclRef";

type NomDV = "dvTrone" | "dvChambre" | "dvPlace" | "dvMine" | "dvCaserne" | "dvEscalier";
type Acteur = {tenue: Tenue4; pos: V3; lacet: number; a?: Perso4Props["a"]; expr?: Perso4Props["expr"]; objetD?: React.ReactNode};
export type VueDV = {nom: string; lieu: NomDV; de: V3; vers: V3; fov?: number; flou?: number; ecl?: Partial<Eclairage4Props>; props?: Record<string, unknown>; acteurs?: Acteur[]; sujet?: V3; rayon?: number};
const A = (tenue: Tenue4, p: V3, lacet: number, a?: Perso4Props["a"], expr: Perso4Props["expr"] = "neutre", extra: Partial<Acteur> = {}): Acteur => ({tenue, pos: p, lacet, a, expr, ...extra});
const BRAS = {brasD: [6, 8] as [number, number], brasG: [6, 8] as [number, number]};
const E = DV.trone.estrade, C = DV.place.cristal;
/** Main droite posée sur le cristal, corps de 3/4 vers la caméra (le cristal est à sa droite, derrière). */
const MAIN_CRISTAL = {brasD: [62, 55, 10] as [number, number, number], brasG: [6, 8] as [number, number]};
const MAIN_CRISTAL_G = {brasG: [62, 55, 10] as [number, number, number], brasD: [6, 8] as [number, number]};

export const VUES_DV: VueDV[] = [
	// ---- 1. salle du trône (flash-back du couronnement)
	{nom: "trone-large", lieu: "dvTrone", de: [0, 10, 24], vers: [0, 9, -40], fov: 50, acteurs: [A(KAEL_ROI, [0, E, -35.5], 180), A(GARDIEN_CRISTAL, [1.2, E, -38.4], 200, {brasD: [100, 10], brasG: [100, 10]}), A(AUREL_GARDE, [-2.4, E, -31.8], 170)], sujet: [0, E + 4.5, -35.5], rayon: 4},
	{nom: "trone-couronne", lieu: "dvTrone", de: [2.6, E + 5.2, -26], vers: [0, E + 5.4, -36], fov: 36, flou: 4, acteurs: [A(KAEL_ROI, [0, E, -35.5], 15, BRAS, "sourire"), A(GARDIEN_CRISTAL, [0.6, E, -38.6], 10, {brasD: [150, 15], brasG: [150, 15]}, "calme")], sujet: [0, E + 4.7, -35.5], rayon: 3},
	{nom: "trone-gp-aurel", lieu: "dvTrone", de: [1.2, E + 5.0, -21.8], vers: [-1.6, E + 4.9, -31.8], fov: 32, flou: 7, acteurs: [A(AUREL_GARDE, [-1.6, E, -31.8], 15, BRAS, "triste")], sujet: [-1.6, E + 4.7, -31.8], rayon: 2.6},
	{nom: "trone-cristal", lieu: "dvTrone", de: [2, 2.5, 7], vers: [0, 24, -9], fov: 52, sujet: [0, 25, -8], rayon: 3},
	{nom: "trone-contrechamp", lieu: "dvTrone", de: [1.5, E + 6, -28], vers: [0, 4, 20], fov: 48, flou: 1.5, acteurs: [A(KAEL_ROI, [0.8, 0, -18], 175, BRAS, "determine")], sujet: [0.8, 4.6, -18], rayon: 3},
	// ---- 2. chambre de Kael et Lina, à l'aube
	{nom: "chambre-plafond", lieu: "dvChambre", de: [-5, 1.9, -1.0], vers: [-1.6, 6.4, -5.2], fov: 64, sujet: [-1.6, 5, -5], rayon: 3},
	{nom: "chambre-large", lieu: "dvChambre", de: [6.2, 5.2, 4.9], vers: [-3, 2.6, -2.5], fov: 62, acteurs: [A(KAEL, [-2.4, 0, 1.2], 55, BRAS, "surpris"), A(LINA, [-0.2, 0, -2.0], 20, {brasD: [100, 20], brasG: [10, 10]}, "joie")], sujet: [-1.3, 4, -0.4], rayon: 4},
	{nom: "chambre-gp-lina", lieu: "dvChambre", de: [-3.6, 4.0, 4.6], vers: [0.6, 3.7, -0.4], fov: 34, flou: 5, acteurs: [A(LINA, [0.6, 0, -0.4], -40, BRAS, "joie")], sujet: [0.6, 3.75, -0.4], rayon: 2.4},
	{nom: "chambre-dessins", lieu: "dvChambre", de: [-3.4, 4.6, 3.6], vers: [6.8, 3.6, -1.2], fov: 44, flou: 1.5, acteurs: [A(LINA, [3.0, 0, 1.4], -55, BRAS, "sourire")], sujet: [3.0, 3.8, 1.4], rayon: 2.6},
	// ---- 3. place du cristal
	{nom: "place-large", lieu: "dvPlace", de: [4, 16, 34], vers: [0, 8, -24], fov: 52, props: {exalte: 0.3}, acteurs: [A(KAEL, [-3, 0, 6], 180), A(LINA, [-1.6, 0, 7.4], 180), A(AUREL, [3, 0, 4], 190)], sujet: [0, 4, 4], rayon: 5},
	{nom: "place-cristal-main", lieu: "dvPlace", de: [5.5, 6.0, C[2] + 13], vers: [0.8, 6.4, C[2]], fov: 40, flou: 2, acteurs: [A(KAEL, [2.3, 1.5, C[2] + 2.2], 25, MAIN_CRISTAL, "determine")], sujet: [2.3, 6.2, C[2] + 2.2], rayon: 3},
	{nom: "place-verdict-gris", lieu: "dvPlace", de: [3.5, 6.5, C[2] + 15], vers: [-0.5, 6.5, C[2]], fov: 50, props: {couleur: "gris", k: 1}, ecl: flashPlace("gris", 1), acteurs: [A(KAEL, [2.3, 1.5, C[2] + 2.2], 25, MAIN_CRISTAL, "choque"), A(VAREN, [-5, 0, -1], 150, BRAS, "moqueur")], sujet: [2.3, 6.2, C[2] + 2.2], rayon: 4},
	{nom: "place-verdict-bleu", lieu: "dvPlace", de: [-8, 8, 9], vers: [0, 7, C[2]], fov: 52, props: {couleur: "bleu", k: 1, exalte: 0.6}, ecl: flashPlace("bleu", 1), sujet: [0, 7, C[2]], rayon: 4},
	{nom: "place-verdict-or", lieu: "dvPlace", de: [-3.5, 6.5, C[2] + 15], vers: [0.5, 6.5, C[2]], fov: 50, props: {couleur: "or", k: 1, exalte: 1}, ecl: flashPlace("or", 1), acteurs: [A(AUREL, [-2.3, 1.5, C[2] + 2.2], -25, MAIN_CRISTAL_G, "sourire")], sujet: [-2.3, 6.2, C[2] + 2.2], rayon: 3},
	{nom: "place-duel-face", lieu: "dvPlace", de: [0.5, 5.6, 11.5], vers: [-0.6, 4.8, -2], fov: 38, flou: 2, acteurs: [A(KAEL, [2.4, 0, 5], 185, BRAS, "determine"), A(VAREN, [-0.6, 0, -2], 15, {brasD: [90, 20], brasG: [6, 8]}, "colere")], sujet: [-0.6, 4.8, -2], rayon: 4},
	{nom: "place-duel-profil", lieu: "dvPlace", de: [0, 7.5, 18], vers: [0, 4.4, 1], fov: 52, flou: 1.5, acteurs: [A(KAEL, [3.0, 0, 1], -90, BRAS, "determine"), A(VAREN, [-3.0, 0, 1], 90, {brasD: [90, 20], brasG: [6, 8]}, "moqueur")], sujet: [0, 4.8, 1], rayon: 5},
	{nom: "place-fontaine", lieu: "dvPlace", de: [-2, 7, 12], vers: [DV.place.fontaine[0], 2.6, DV.place.fontaine[2]], fov: 44, flou: 1.5, acteurs: [A(VAREN, [DV.place.fontaine[0] - 1.4, 0.95, DV.place.fontaine[2] + 2.0], -120, {brasD: [120, 40], brasG: [120, 40]}, "choque"), A(BOULANGERE, [6.5, 0, 0.5], -38, {brasD: [60, 10, 40], brasG: [6, 8]}, "colere", {objetD: <Balai p={[0, -0.4, 0]} />})], sujet: [8.6, 5.7, 6.0], rayon: 4, ecl: {...ECL_DV.place, ...PEAU_FONCEE}},
	{nom: "place-boulangere", lieu: "dvPlace", de: [-14, 5.6, 21], vers: [-21.5, 4.5, 14.4], fov: 38, flou: 3, props: {balai: false}, acteurs: [A(BOULANGERE, [-19.6, 0, 15.6], 55, {brasD: [40, 10, 50], brasG: [6, 8]}, "colere", {objetD: <Balai p={[0, -0.4, 0]} />})], sujet: [-19.6, 4.8, 15.6], rayon: 3, ecl: {...ECL_DV.place, ...PEAU_FONCEE}},
	{nom: "place-gp-aurel", lieu: "dvPlace", de: [-3.0, 5.0, 8.5], vers: [-0.6, 4.9, -1], fov: 32, flou: 7, acteurs: [A(AUREL, [-0.6, 0, -1], -14, BRAS, "sourire")], sujet: [-0.6, 4.7, -1], rayon: 2.6},
	{nom: "place-contrechamp", lieu: "dvPlace", de: [6, 7.5, -15], vers: [0, 5, 30], fov: 50, flou: 1, props: {exalte: 0.5}, acteurs: [A(LINA, [2, 0, -2], 163, {brasD: [150, 20], brasG: [150, 20]}, "joie")], sujet: [2, 3.8, -2], rayon: 3},
	{nom: "place-plongee", lieu: "dvPlace", de: [22, 42, 34], vers: [0, 0, -2], fov: 50, acteurs: [A(KAEL, [3, 0, 4], -90), A(VAREN, [-3, 0, 4], 90)], sujet: [0, 3, 4], rayon: 5},
	// ---- 4. vignettes des rangs
	{nom: "rang-mine", lieu: "dvMine", de: [1.2, 4.4, 10], vers: [-0.6, 4.0, -30], fov: 46, flou: 1, acteurs: [A(mineur(7), [-0.9, 0, 2], 15, BRAS, "malheureux")], sujet: [-0.9, 4.4, 2], rayon: 3},
	{nom: "rang-caserne", lieu: "dvCaserne", de: [12, 6, -11], vers: [0, 3.4, 8], fov: 50, sujet: [0.6, 4.6, 2], rayon: 5},
	{nom: "rang-caserne-table", lieu: "dvCaserne", de: [6, 5.4, 1.5], vers: [-1, 3.2, -4], fov: 40, flou: 2, sujet: [-0.6, 4.6, -0.4], rayon: 3},
	{nom: "rang-escalier", lieu: "dvEscalier", de: [3, 4.2, 22], vers: [0, 9, -30], fov: 48, acteurs: [A(gardeRoyal(3), [-3.4, 0, 6], 20, BRAS, "neutre")], sujet: [-3.4, 4.6, 6], rayon: 3},
];

const Scene: React.FC<{v: VueDV}> = ({v}) => {
	const pret = usePret4(), t = 1.3, L = LIEUX[v.lieu], O = L.O;
	const w = (p: V3): V3 => [p[0] + O[0], p[1] + O[1], p[2] + O[2]];
	const vue: Vue4 = {de: new THREE.Vector3(...w(v.de)), vers: new THREE.Vector3(...w(v.vers)), fov: v.fov ?? 40};
	const s = new THREE.Vector3(...w(v.sujet ?? v.vers));
	const Lieu = L.Comp as React.FC<Record<string, unknown>>;
	return (
		<>
			<Cam4 v={vue} k={0} t={t} />
			<Eclairage4 amb="jour" {...(v.ecl ?? L.ecl)} cible={w(v.sujet ?? v.vers)} sujets={v.acteurs?.length ? [s] : []} rayon={v.rayon ?? 3} flou={v.flou ?? 0} net={s} {...(getInputProps() as Partial<Eclairage4Props>)} />
			<group position={O}><Lieu t={t} {...v.props} /></group>
			{pret && v.acteurs?.map((a, i) => <Perso4 key={i} nom={"A" + i} ouverts pos={w(a.pos)} lacet={a.lacet} t={t} ampl={0} {...a.tenue} expr={a.expr ?? "neutre"} a={a.a} objetD={a.objetD} />)}
		</>
	);
};
export const N_TEST_DV = VUES_DV.length;
export const TestDeuxiemeVie: React.FC = () => {
	const f = useCurrentFrame(), ip = getInputProps() as {vue?: Partial<VueDV>; nom?: string};
	const base = ip.nom ? VUES_DV.find((v) => v.nom === ip.nom)! : VUES_DV[Math.min(f, VUES_DV.length - 1)];
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
				<Scene v={{...base, ...(ip.vue ?? {})}} />
			</ThreeCanvas>
		</AbsoluteFill>
	);
};
