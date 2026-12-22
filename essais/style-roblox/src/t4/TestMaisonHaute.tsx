// Contrôle du décor « La maison la plus haute » (v19, 22/12/2026) : une image par vue, cadrages des plans de
// `episodes/v19-maison-haute-p1/plan-fabrication.md`. Coordonnées du MONDE (repères `MH`). Léo (taille 5) sert d'étalon d'échelle.
// Rendu : ../../node_modules/.bin/remotion render src/index-v19-decor.tsx TestMaisonHaute out/t4/maisonHaute/decor-brut --sequence --image-format=jpeg --concurrency=1
// puis python3 outils/planche_maison_haute.py → out/t4/maisonHaute/decor-<n>.jpg. `--props='{"nom":"carte"}'` (une vue, remotion still) ou `{"vue":{…}}`.
import React from "react";
import {AbsoluteFill, getInputProps, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Perso4Props, Tenue4, usePret4} from "./Perso4";
import {Cam4, V3, Vue4} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {ECL_MH, HALL, LieuMaisonHaute, MH, MH_ESPACE, PropsMaisonHaute} from "./LieuMaisonHaute";
import {LEO} from "./TroupeVille";

type Acteur = {tenue: Tenue4; pos: V3; lacet: number; a?: Perso4Props["a"]; expr?: Perso4Props["expr"]};
export type VueMH = {nom: string; de: V3; vers: V3; fov?: number; near?: number; far?: number; ecl: Partial<Eclairage4Props>; lieu?: Partial<PropsMaisonHaute>; acteurs?: Acteur[]; sujet?: V3; rayon?: number; t?: number; ecran?: boolean};
const FY = -9;
const BR = {brasD: [6, 8] as [number, number], brasG: [6, 8] as [number, number]};
const leo = (pos: V3, lacet: number, expr: Perso4Props["expr"] = "neutre"): Acteur => ({tenue: LEO, pos, lacet, a: BR, expr});
const E = MH_ESPACE, H0 = MH.hall.O;
const ES = (x: number, y: number, z: number): V3 => [MH.espace.O[0] + x, MH.espace.O[1] + y, MH.espace.O[2] + z];
const S = MH.e200;
const asc = MH.ascenseur;

export const VUES_MH: VueMH[] = [
	// 1a : carte postale, au ras du sol derrière Léo, la hiérarchie des hauteurs se lit d'un coup
	{nom: "carte", de: [-5, -6.8, 14], vers: [-4, 160, -300], fov: 74, far: 30000, ecl: ECL_MH.jour, lieu: {cielHaut: 1, lune: true}, acteurs: [leo(MH.bas, 180)], sujet: [-5, -5, -4], rayon: 4},
	// 2a : la fosse en légère plongée
	{nom: "bas", de: [-96, 14, 50], vers: [-38, -9, -14], fov: 58, ecl: ECL_MH.jour},
	// 3a : un immeuble de brique, balcon de la famille
	{nom: "petites-tours", de: [-52, 21, -160], vers: [-60, 27, -190], fov: 46, ecl: ECL_MH.jour},
	// 4a : le long d'une tour fine, dans la première couche de nuages
	{nom: "tour-monte", de: [60, 240, -140], vers: [60, 345, -172], fov: 62, ecl: ECL_MH.jour},
	// 5a : villa blanche et piscine à débordement au-dessus des nuages
	{nom: "villa", de: [-28, 436, -176], vers: [-62, 428, -222], fov: 52, ecl: ECL_MH.jour},
	// 5b : toboggan géant autour de la tour
	{nom: "toboggan", de: [-24, 392, -188], vers: [-70, 392, -232], fov: 50, ecl: ECL_MH.jour},
	// 7a : l'espace, la Terre en courbe, la tour à dôme
	{nom: "espace", de: ES(34, 44, -110), vers: ES(0, 104, -250), fov: 54, far: 30000, ecl: ECL_MH.espace, lieu: {etat: "espace", zones: ["espace"]}},
	// 7b : trois manoirs de l'espace, dont l'argenté à la rambarde arrachée et la plate-forme vide
	{nom: "espace-large", de: ES(36, 70, 420), vers: ES(60, 78, -340), fov: 44, far: 30000, ecl: ECL_MH.espace, lieu: {etat: "espace", zones: ["espace"]}},
	// 8a : la piscine qui flotte, la Lune derrière
	{nom: "piscine-lune", de: ES(430, 18, -905), vers: ES(335, 54, -952), fov: 50, far: 30000, ecl: ECL_MH.espace, lieu: {etat: "espace", zones: ["espace"]}},
	// 10a : la caisse de Léo, la décharge derrière
	{nom: "caisse", de: [12, -4.6, 8], vers: [-22, 0, -52], fov: 56, ecl: ECL_MH.jour, acteurs: [leo([2.5, FY, -6], 200, "neutre")], sujet: [2.5, -4.3, -6], rayon: 3},
	// 11c : le pied de l'échelle contre le mur du fond (l'échelle cassée est fournie par ObjetsMaisonHaute)
	{nom: "echelle", de: [-24, -3.6, -118], vers: [-30, -1, -150], fov: 40, ecl: ECL_MH.jour},
	// 12a : étage 200, la plaque dorée, la villa de Sami
	{nom: "e200", de: [-96, 812, -340], vers: [-110, 810, -394], fov: 50, ecl: ECL_MH.jour},
	// 14a : le hall au pied de la tour, la cabine (emplacement vide)
	{nom: "ascenseur", de: [asc.sol[0] + 7, 6.4, asc.sol[2] + 18], vers: [asc.sol[0] - 1, 6.6, asc.sol[2] - 1], fov: 62, ecl: ECL_MH.jour, acteurs: [leo([asc.sol[0] + 2, 0.4, asc.sol[2] + 11], 0, "neutre")], sujet: [asc.sol[0] + 2, 4.7, asc.sol[2] + 11], rayon: 3},
	// 17a : l'intérieur de la caisse (lit, ampoule, couverture rapiécée)
	{nom: "chambre", de: [-2.4, -4.3, -12.4], vers: [-9.2, -6.6, -17.4], fov: 64, near: 0.2, ecl: ECL_MH.caisse, lieu: {etat: "caisse", secousse: 0.5}, t: 0.9},
	// 19a : le manoir tombe à travers les nuages (contre-plongée depuis le sol)
	{nom: "chute", de: [-30, -7, 40], vers: [100, 240, -72], fov: 66, ecl: ECL_MH.jour, lieu: {manoir: "chute", chuteK: 0.6}},
	{nom: "chute2", de: [20, -7, 40], vers: [100, 110, -62], fov: 66, ecl: ECL_MH.jour, lieu: {manoir: "chute", chuteK: 0.78}},
	{nom: "chute3", de: [30, -7, 40], vers: [108, 30, -50], fov: 66, ecl: ECL_MH.jour, lieu: {manoir: "chute", chuteK: 0.92}},
	// 19b / 21a : le manoir posé, onde de poussière, foule dehors
	{nom: "pose", de: [52, -3.5, 40], vers: [112, 12, -38], fov: 56, ecl: ECL_MH.jour, lieu: {manoir: "pose", impact: 2.2}},
	// 20a : le mur de tuiles d'or, les fenêtres en losanges
	{nom: "mur-or", de: [64, -2, -8], vers: [90, 9, -28], fov: 52, ecl: ECL_MH.jour, lieu: {manoir: "pose"}},
	// 20c : plongée sur la piscine immense, les cabanes minuscules à côté
	{nom: "piscine-or", de: [-30, 150, 70], vers: [60, -9, -70], fov: 62, ecl: ECL_MH.jour, lieu: {manoir: "pose"}},
	// 24b : contre-plongée centrée sur les portes qui s'ouvrent
	{nom: "portes", de: [112, -7.4, 20], vers: [112, 8.5, -26], fov: 54, ecl: ECL_MH.jour, lieu: {manoir: "pose", portes: 0.85}, acteurs: [leo([112, FY, 6], 180)], sujet: [112, -4.3, 6], rayon: 3},
	// 25a : le hall (tapis rouge, colonnes, lustres)
	{nom: "hall", de: [H0[0], 6.2, 8], vers: [H0[0], 9, -50], fov: 58, ecl: ECL_MH.hall, lieu: {etat: "hall", zones: ["hall"]}, acteurs: [leo([H0[0], 0, -6], 180)], sujet: [H0[0], 4.3, -6], rayon: 3},
	// 26a : le fond du hall, l'écran géant (emplacement ; test : panneau bleu)
	{nom: "ecran", de: [H0[0], 6.2, -42], vers: [H0[0], 11, -69], fov: 46, ecl: ECL_MH.hall, lieu: {etat: "hall", zones: ["hall"]}, ecran: true, acteurs: [leo([H0[0], 0.8, -61], 180)], sujet: [H0[0], 5.2, -61], rayon: 3},
	// 27a : la ville, les écrans s'allument
	{nom: "ville-ecrans", de: [30, 55, -112], vers: [20, 110, -330], fov: 62, ecl: ECL_MH.jour, lieu: {ecrans: 9}},
	// 30a : les manoirs descendent (ombre)
	{nom: "manoirs-descendent", de: [20, -6, 40], vers: [10, 190, -200], fov: 66, ecl: ECL_MH.ombre, lieu: {etat: "ombre", descente: 0.72, manoir: "pose"}},
	{nom: "descend2", de: [60, -6, 40], vers: [90, 130, -200], fov: 66, ecl: ECL_MH.ombre, lieu: {etat: "ombre", descente: 1, manoir: "pose"}},
	// 11a : les cabines du matin au pied de la tour 1 (vue depuis la fosse)
	{nom: "gare", de: [36, -6.5, -124], vers: [60, 10, -170], fov: 60, ecl: ECL_MH.jour},
	// 13a : le toboggan et la piscine de Sami
	{nom: "e200-piscine", de: [S.piscine[0] + 40, S.y + 14, S.piscine[2] + 36], vers: [S.piscine[0] - 6, S.y + 6, S.piscine[2] - 14], fov: 58, ecl: ECL_MH.jour},
	// 16a : le quartier au petit matin
	{nom: "matin", de: [-14, -6.5, 22], vers: [-40, -3, -20], fov: 56, ecl: ECL_MH.matin, lieu: {etat: "matin"}},
	// 17b : les cabanes tremblent
	{nom: "seisme", de: [-28, -4, 30], vers: [-52, -2, -14], fov: 54, ecl: ECL_MH.matin, lieu: {etat: "matin", seisme: 1}, t: 0.37},
	// 6a : contre-plongée le long d'une tour, le ciel fonce
	{nom: "tour-infinie", de: [-110, 1500, -380], vers: [-110, 2100, -420], fov: 70, far: 30000, ecl: ECL_MH.jour},
];
const Scene: React.FC<{v: VueMH}> = ({v}) => {
	const pret = usePret4(), t = v.t ?? 1.3;
	const vue: Vue4 = {de: new THREE.Vector3(...v.de), vers: new THREE.Vector3(...v.vers), fov: v.fov ?? 50, near: v.near ?? 0.5, far: v.far ?? 15000};
	const s = new THREE.Vector3(...(v.sujet ?? v.vers));
	return <>
		<Cam4 v={vue} k={0} t={t} />
		<Eclairage4 amb="jour" {...v.ecl} cible={v.sujet ?? v.vers} sujets={v.acteurs?.length ? [s] : []} rayon={v.rayon ?? 3} flou={0} net={s} />
		<LieuMaisonHaute t={t} etat="jour" {...v.lieu} />
		{v.ecran && <mesh position={[H0[0] + HALL.ecran[0], HALL.ecran[1], HALL.ecran[2] + 0.3]}><planeGeometry args={[HALL.ecranW, HALL.ecranH]} /><meshBasicMaterial color="#3a8cff" toneMapped={false} /></mesh>}
		{pret && v.acteurs?.map((a, i) => <Perso4 key={i} nom={"A" + i} ouverts pos={a.pos} lacet={a.lacet} t={t} ampl={0} {...a.tenue} expr={a.expr ?? "neutre"} a={a.a} />)}
	</>;
};
export const N_TEST_MH = VUES_MH.length;
export const TestMaisonHaute: React.FC = () => {
	const f = useCurrentFrame(), ip = getInputProps() as {vue?: Partial<VueMH>; nom?: string};
	const base = ip.nom ? VUES_MH.find((v) => v.nom === ip.nom)! : VUES_MH[Math.min(f, VUES_MH.length - 1)];
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
				<Scene v={{...base, ...(ip.vue ?? {})}} />
			</ThreeCanvas>
		</AbsoluteFill>
	);
};
