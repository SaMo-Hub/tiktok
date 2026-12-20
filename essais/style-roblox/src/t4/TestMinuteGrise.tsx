// Contrôle du décor de « La minute grise » (v07, ville-absurde, 19/12/2026) : une image 9:16 par vue, cadrages des plans clés de
// `episodes/v07-minute-grise-p1/plan-fabrication.md`. Coordonnées LOCALES de LieuMinuteGrise (`MG.O` ajouté).
// Rendu (entrée réduite, indépendante des épisodes en cours) :
//   ../../node_modules/.bin/remotion render src/index-v07-decor.tsx TestMinuteGrise out/t4/minute/decor-brut --sequence --image-format=jpeg --concurrency=1
//   /usr/bin/python3 outils/planche_minute_decor.py → out/t4/minute/decor-1.jpg, decor-2.jpg
// `--props='{"nom":"carte"}'` (une vue, avec `remotion still`) ou `{"vue":{…}}` (surcharge) pour déboguer.
import React from "react";
import {AbsoluteFill, getInputProps, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Perso4Props, Tenue4, usePret4} from "./Perso4";
import {Cam4, V, V3} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {ECL_MG, LieuMinuteGrise, MG, PropsMinuteGrise} from "./LieuMinuteGrise";
import {LEO, NINA_V2} from "./TroupeVille";

type Acteur = {tn: Tenue4; p: V3; lacet: number; a?: Perso4Props["a"]; expr?: Perso4Props["expr"]};
type Vue = {nom: string; de: V3; vers: V3; fov?: number; flou?: number; ecl: Partial<Eclairage4Props>; sujets?: V3[]; rayon?: number; near?: number; far?: number; t?: number;
	lieu?: Partial<PropsMinuteGrise>; acteurs?: Acteur[]};
const Cu = MG.cuisine.O, Sa = MG.salon.O, Ch = MG.chambre.O;
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const tete = (p: V3): V3 => [p[0], p[1] + 4.7, p[2]];
const DEUX: Acteur[] = [{tn: LEO, p: MG.leoLigne, lacet: 52, expr: "sourire"}, {tn: NINA_V2, p: MG.luneLigne, lacet: -52, expr: "sourire"}];

export const VUES_MG: Vue[] = [
	// 1a : carte postale, plan aérien haut dans l'axe de la rue (soleil à gauche, nuit à droite, la tour au bout)
	{nom: "carte", de: [0, 70, 110], vers: [0, 34, -124], fov: 50, far: 2400, near: 1, ecl: ECL_MG.carte},
	// 1b : au ras de la rue, axe de la ligne, la tour au fond
	{nom: "rue-axe", de: [0, 3.2, 30], vers: [0, 13, -124], fov: 46, far: 2400, ecl: ECL_MG.ligne},
	// 2a : très bas sur la bande de laiton
	{nom: "ligne-sol", de: [0.35, 1.1, -12], vers: [0, 0.1, -24], fov: 50, far: 2400, ecl: ECL_MG.ligne},
	// 21a/21b : Léo (jour) et Lune (nuit) face à face de part et d'autre de la ligne, la tour derrière ; sans puis avec minute grise
	{nom: "deux-ligne", de: [0, 5.4, -38], vers: [0, 5.0, -58], fov: 34, far: 2400, ecl: ECL_MG.ligne, sujets: [tete(MG.leoLigne), tete(MG.luneLigne)], rayon: 3, acteurs: DEUX},
	{nom: "deux-ligne-gris", de: [0, 5.4, -38], vers: [0, 5.0, -58], fov: 34, far: 2400, ecl: ECL_MG.gris, sujets: [tete(MG.leoLigne), tete(MG.luneLigne)], rayon: 3, acteurs: DEUX, lieu: {gris: 1}},
	// 18a : la tour à cheval sur la ligne
	{nom: "tour-large", de: [0, 12, -48], vers: [0, 32, -124], fov: 50, far: 2400, ecl: ECL_MG.ligne},
	// 18b / 6a : le cadran coupé en deux
	{nom: "cadran", de: [0, 25.5, -95], vers: [0, 25.5, -112], fov: 40, far: 2400, ecl: ECL_MG.ligne, lieu: {heure: 6}},
	// 18c / 18d : les deux serrures
	{nom: "serrure-soleil", de: [-1.9, 23.0, -108.6], vers: MG.serrureSoleil, fov: 34, far: 2400, ecl: ECL_MG.ligne},
	{nom: "serrure-lune", de: [1.75, 23.0, -108.6], vers: [1.8, 22.9, -111.78], fov: 34, far: 2400, ecl: ECL_MG.ligne},
	// 19a : contre-plongée sur la fenêtre allumée
	{nom: "fenetre-haut", de: [7, 4, -92], vers: [8.2, 24.6, -112], fov: 36, far: 2400, ecl: ECL_MG.ligne},
	// 25a : escalier du jour (dedans)
	{nom: "tour-escalier", de: [-3.2, 4.5, -133.5], vers: [-9, 8.5, -118], fov: 50, far: 2400, ecl: ECL_MG.tour, sujets: [[-6, 6, -126]]},
	// 26a : salle du haut (rouages, dos du cadran, ligne au plancher, fenêtre jour et fenêtre lune)
	{nom: "tour-haut", de: [-9.2, 26, -134], vers: [3, 21, -116], fov: 56, far: 2400, ecl: ECL_MG.tour, sujets: [[0, 22, -120]]},
	// 15a / 20a / 13c : intérieurs
	{nom: "cuisine", de: plus(Cu, [10.5, 7.5, 9.5]), vers: plus(Cu, [-2, 4, -6]), fov: 54, far: 400, ecl: ECL_MG.cuisine, lieu: {zone: "maison"}, sujets: [plus(Cu, [0, 4, 0])]},
	{nom: "salon", de: plus(Sa, [10, 7.5, 9.5]), vers: plus(Sa, [-5, 3.5, -5]), fov: 52, far: 400, ecl: ECL_MG.salon, lieu: {zone: "maison", volets: 1}, sujets: [plus(Sa, [0, 4, 0])]},
	{nom: "chambre", de: plus(Ch, [7.5, 6.5, 7.5]), vers: plus(Ch, [-0.5, 3.6, -7]), fov: 54, far: 400, ecl: ECL_MG.chambre, lieu: {zone: "maison"}, sujets: [plus(Ch, [0, 4, 0])]},
	// 6b : minute grise, plan large de la rue
	{nom: "gris", de: [0, 16, 64], vers: [0, 15, -110], fov: 46, far: 2400, ecl: ECL_MG.gris, lieu: {gris: 1, luneCiel: [0.13, 0.2, -0.97]}},
	// 3a : façade aux volets en béton (à mi-fermeture) ; 4a : muret du coq, lune derrière
	{nom: "facade-3a", de: [4, 9, 64], vers: [-13, 13, 78], fov: 44, far: 2400, ecl: ECL_MG.facade, lieu: {volets: 0.5}},
	// 26a : gros plan des rouages ; la cloche dans le beffroi (planche de la bibliothèque `objets-horlogerie`)
	{nom: "rouages", de: [-4.5, 24.2, -119.2], vers: [0, 22.4, -126], fov: 44, far: 2400, ecl: ECL_MG.tour, sujets: [[0, 22.5, -125]], lieu: {rouages: 1}},
	{nom: "cloche", de: [0, 40.5, -99], vers: [0, 40.5, -124], fov: 34, far: 2400, ecl: ECL_MG.ligne, lieu: {cloche: 1}},
	{nom: "muret-coq", de: [17.2, 1.0, 156.4], vers: [24.9, 6.0, 146.2], fov: 50, far: 2400, ecl: ECL_MG.ligne, lieu: {luneCiel: [0.535, 0.454, -0.713]}},
];

const Scene: React.FC<{v: Vue}> = ({v}) => {
	const pret = usePret4(), t = v.t ?? 1.3, O = MG.O;
	const W = (p: V3): V3 => [p[0] + O[0], p[1] + O[1], p[2] + O[2]];
	const sujets = (v.sujets ?? []).map((s) => new THREE.Vector3(...W(s)));
	return (<>
		<Cam4 v={{de: V(...W(v.de)), vers: V(...W(v.vers)), fov: v.fov ?? 40, near: v.near ?? 0.1, far: v.far ?? 900}} k={0} t={t} />
		<Eclairage4 amb="jour" {...v.ecl} cible={W(v.sujets?.[0] ?? v.vers)} sujets={sujets} rayon={v.rayon ?? 3} flou={v.flou ?? 0} net={sujets[0] ?? new THREE.Vector3(...W(v.vers))} {...(getInputProps() as Partial<Eclairage4Props>)} />
		<group position={O}>
			<LieuMinuteGrise t={t} {...v.lieu} />
			{pret && v.acteurs?.map((a, i) => <Perso4 key={i} nom={"A" + i} ouverts pos={a.p} lacet={a.lacet} t={t} ampl={0} {...a.tn} expr={a.expr ?? "neutre"} a={a.a} />)}
		</group>
	</>);
};
export const N_TEST_MG = VUES_MG.length;
export const TestMinuteGrise: React.FC = () => {
	const f = useCurrentFrame(), ip = getInputProps() as {vue?: Partial<Vue>; nom?: string};
	const base = ip.nom ? VUES_MG.find((v) => v.nom === ip.nom)! : VUES_MG[Math.min(f, VUES_MG.length - 1)];
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
				<Scene v={{...base, ...(ip.vue ?? {})}} />
			</ThreeCanvas>
		</AbsoluteFill>
	);
};
