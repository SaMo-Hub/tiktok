// Contrôle du décor de « Le jour et la nuit » (v18, ville-absurde, 22/12/2026) : une image 9:16 par vue, cadrages des plans clés de
// `episodes/v18-jour-nuit/plan-fabrication.md`. Coordonnées LOCALES de LieuJourNuit (`JN.O` ajouté ; pour la chambre, celles de la pièce).
// Rendu : ../../node_modules/.bin/remotion render src/index-v18-decor.tsx TestJourNuit out/t4/jourNuit/decor --sequence --image-format=jpeg --concurrency=1
//   /usr/bin/python3 outils/planche_jour_nuit_decor.py → out/t4/jourNuit/decor-1.jpg … decor-3.jpg
// `--props='{"nom":"carte"}'` (une vue) ou `{"vue":{…}}` (surcharge) pour déboguer.
import React from "react";
import {AbsoluteFill, getInputProps, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Cam4, V, V3} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {ECL_JN, JN, LieuJourNuit, PropsJourNuit} from "./LieuJourNuit";
import {Facades, CARTE_JN} from "./CarteJourNuit";

type Vue = {nom: string; de: V3; vers: V3; fov?: number; ecl: Partial<Eclairage4Props>; lieu?: Partial<PropsJourNuit>; t?: number; far?: number};

export const VUES_JN: Vue[] = [
	// 1a : la carte (couverture, sans les personnages : voir la composition CarteJourNuit)
	{nom: "carte", de: CARTE_JN.de, vers: CARTE_JN.vers, fov: CARTE_JN.fov, ecl: ECL_JN.crep(0.5, 0), lieu: {lum: "crep", soleil: 0.5, phare: 0.7, phareX: CARTE_JN.phareX}},
	// 2a : la rive est en plein soleil, depuis l'eau : le pont en arche, les canards, le lac au fond
	{nom: "riviere-jour", de: [1.6, -0.5, 100], vers: [0, 2.2, 40], fov: 64, ecl: {...ECL_JN.jour, etal: {...ECL_JN.jour.etal, ao: 0.15}}, lieu: {lum: "jour"}},
	// 2b : l'autre rive, la nuit : fenêtres allumées, lanternes, étoiles
	{nom: "riviere-nuit", de: [-8.6, 3.2, 112], vers: [12, 8, 70], fov: 62, ecl: ECL_JN.nuit, lieu: {lum: "nuit"}},
	// 3c : le linge tendu d'une rive à l'autre
	{nom: "linge", de: [-2, 2, 150], vers: [1, 30, 182], fov: 62, ecl: ECL_JN.jour, lieu: {lum: "jour"}},
	// 4b : la lanterne sur la marche, côté nuit
	{nom: "lanternes", de: [4.5, 1.2, 72], vers: [8.0, -0.6, 82], fov: 38, ecl: ECL_JN.nuit, lieu: {lum: "nuit"}},
	// 7a : le quai au crépuscule (maisons à gauche, arbres, balustrade et lac au bout)
	{nom: "quai-crepuscule", de: [-2, 6.2, 36], vers: [-18, 6.6, 22], fov: 58, ecl: {...ECL_JN.crep(0.62, 0), soleil: {c: "#ffa860", i: 4.2, dir: [0.8, 0.35, -0.45], ombre: 90}}, lieu: {lum: "crep", soleil: 0.62, phare: 0.5, phareX: 62}},
	// 13,9 / 19,7 de l'original : le même quai en plein jour
	{nom: "quai-jour", de: [-2, 6.2, 36], vers: [-18, 6.6, 22], fov: 58, ecl: ECL_JN.jour, lieu: {lum: "jour"}},
	// 9a : intérieur de la boulangerie, depuis la porte
	{nom: "boulangerie-int", de: [-19.2, 5.6, 88.0], vers: [-28, 4, 80], fov: 56, ecl: ECL_JN.boulangerie, lieu: {lum: "jour"}},
	// 3b / 11a : la façade de la boulangerie au bord de l'eau
	{nom: "boulangerie-facade", de: [7, 4.5, 85], vers: [-18, 11.5, 84], fov: 66, ecl: ECL_JN.jour, lieu: {lum: "jour"}},
	// 12a : les roseaux
	{nom: "roseaux", de: [-101, 7.6, 34], vers: [-103.5, 11.4, -60], fov: 48, ecl: ECL_JN.crep(0.7, 0), lieu: {lum: "crep", soleil: 0.7, phareX: -55}},
	// 13a : la barque de 3/4 depuis la terre, vers le lac (soleil et phare derrière, roseaux sur les côtés)
	{nom: "barque-face", de: [-128, 4.6, 32], vers: [-126, 3.4, 8], fov: 48, ecl: ECL_JN.crep(0.8, 0), lieu: {lum: "crep", soleil: 0.8, phare: 0.5, phareX: -63}},
	// 19a : trois quarts arrière, face au soleil
	{nom: "barque-deux", de: [-138, 8, 42], vers: [-124, 2.6, 8], fov: 36, ecl: ECL_JN.crep(0.8, 0), lieu: {lum: "crep", soleil: 0.8, phare: 0.5, phareX: -63}},
	// 22a : plongée sur la barque, marques
	{nom: "plongee-barque", de: [-124, 13, 17], vers: [-124, 1.7, 10], fov: 40, ecl: ECL_JN.jour, lieu: {lum: "jour", traits: 212}},
	// 30a : le soleil à moitié dans le lac, entre les roseaux
	{nom: "soleil-moitie", de: [-124, 7.6, 27], vers: [-124, 7.2, -60], fov: 48, ecl: ECL_JN.crep(0.5, 0), lieu: {lum: "crep", soleil: 0.5, phare: 0.6, phareX: -65}},
	// 30b : un filet de soleil, violet, le faisceau
	{nom: "filet", de: [-48, 7, -4], vers: [-49, 6.4, -70], fov: 42, ecl: ECL_JN.crep(0.1, 0.45), lieu: {lum: "crep", soleil: 0.1, etoiles: 0.45, phare: 1, phareX: 14}},
	// 34a : contre-plongée, le ciel plein d'étoiles
	{nom: "etoiles", de: [-51.5, 3.4, 24], vers: [-50, 17, -40], fov: 60, ecl: ECL_JN.nuit, lieu: {lum: "nuit", phare: 0.9, phareX: 30}},
	// 40a : la rue côté nuit
	{nom: "rue-nuit", de: [13.6, 4.5, 125], vers: [13.6, 5, 40], fov: 42, ecl: ECL_JN.nuit, lieu: {lum: "nuit"}},
	// 41a : le marché, vitrine éteinte
	{nom: "marche-nuit", de: [-8, 4.6, 98], vers: [-17.6, 4, 84], fov: 42, ecl: ECL_JN.nuit, lieu: {lum: "nuit", boutique: 0}},
	// 6a : la chambre, fenêtre qui pâlit
	{nom: "chambre", de: JN.chambre.cam, vers: [-2.9, 3.6, -4.2], fov: 64, far: 200, ecl: ECL_JN.chambre, lieu: {lum: "nuit", zone: "chambre", fenetre: 0.6}},
	// 6b : la fenêtre de la chambre (petits carreaux, volets, rideaux)
	{nom: "chambre-fenetre", de: [-1.5, 5.4, 6.5], vers: [0.2, 5.6, -8.8], fov: 56, far: 200, ecl: ECL_JN.chambre, lieu: {lum: "nuit", zone: "chambre", fenetre: 0.2}},
	// 24a : l'affiche, neige fine
	{nom: "affiche", de: [-30.5, 5.6, 24], vers: [-30, 5.3, 6.8], fov: 34, ecl: ECL_JN.jour, lieu: {lum: "jour", affiche: true, neige: 1}},
	// 26a : souvenir en noir et blanc, depuis le pont
	{nom: "souvenir-nb", de: [0, 7, 60], vers: [-12, 6, 110], fov: 46, ecl: ECL_JN.nb(ECL_JN.jour), lieu: {lum: "jour", nb: true}},
];

const Scene: React.FC<{v: Vue}> = ({v}) => {
	const t = v.t ?? 1.3, O = JN.O, ch = v.lieu?.zone === "chambre", Z = ch ? JN.chambre.O : [0, 0, 0] as V3;
	const W = (p: V3): V3 => [p[0] + O[0] + Z[0], p[1] + O[1] + Z[1], p[2] + O[2] + Z[2]];
	return (<>
		<Cam4 v={{de: V(...W(v.de)), vers: V(...W(v.vers)), fov: v.fov ?? 40, near: 0.1, far: v.far ?? 2600}} k={0} t={t} />
		<Eclairage4 amb="jour" {...v.ecl} cible={W(v.vers)} sujets={[]} rayon={3} flou={0} net={new THREE.Vector3(...W(v.vers))} {...((getInputProps() as {ecl?: Partial<Eclairage4Props>}).ecl ?? {})} />
		<group position={O}><LieuJourNuit t={t} {...v.lieu} /></group>
				{v.nom === "carte" && <Facades />}
	</>);
};
/** + 1 : l'image 0 est une image d'échauffement (le premier rendu d'un navigateur sort noir), les vues sont aux images 1 à N */
export const N_TEST_JN = VUES_JN.length + 1;
const cl = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
export const TestJourNuit: React.FC = () => {
	const f = useCurrentFrame(), ip = getInputProps() as {vue?: Partial<Vue>; nom?: string};
	const base = ip.nom ? VUES_JN.find((v) => v.nom === ip.nom)! : VUES_JN[cl(f - 1, 0, VUES_JN.length - 1)];
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
				<Scene v={{...base, ...(ip.vue ?? {})}} />
			</ThreeCanvas>
		</AbsoluteFill>
	);
};
