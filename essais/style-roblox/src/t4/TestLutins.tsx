// Contrôle des lieux de « Les lutins » (v03, ville-absurde, 17/12/2026) : une image 9:16 par vue, cadrages proches des plans du
// script (chaines/ville-absurde/scripts/10-lutins-p1.md). Coordonnées LOCALES du lieu (`LUTINS.<lieu>.O` ajouté).
// Rendu : ../../node_modules/.bin/remotion render src/index.ts TestLutins episodes/v03-lutins-p1/fiches/brut-lieux --sequence --image-format=jpeg --concurrency=1
// puis /usr/bin/python3 outils/planche_lutins.py lieux ; `--props='{"nom":"…"}'` ou `{"vue":{…}}` pour une vue seule.
import React from "react";
import {AbsoluteFill, getInputProps, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Perso4Props, Tenue4, usePret4} from "./Perso4";
import {Cam4, V, V3} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {AtelierLutins, BureauPN, ChambreMaire, ECL_LUTINS, LUTINS, PlaceLutins, SalonLeo} from "./LieuxLutins";
import {AfficheElecteur, Enveloppe, LIT_MAIRE, LitMaire, PelucheCroissant, PinceBarbecue, SacCroquettes, TALON_H, Tribune} from "./AccessoiresLutins";
import {BOULANGER_LUTIN, LEO_LUTIN, MAIRE_NUIT, MAMAN, MERE_NOEL, PAPI_LUTIN_PN, VIEUX_LUTIN, figurantLutin, maireTalons} from "./TroupeLutins";
import {LEO_HIVER, MAIRE_HIVER, PAPI_HIVER} from "./TroupeHiver";
import {Biscotte} from "./Biscotte";

type Lieu = "place" | "atelier" | "bureau" | "salon" | "chambre";
type Acteur = {tn: Tenue4; p: V3; lacet: number; a?: Perso4Props["a"]; expr?: Perso4Props["expr"]; objetD?: React.ReactNode; objetG?: React.ReactNode; incline?: [number, number]};
type Vue = {nom: string; lieu: Lieu; de: V3; vers: V3; fov?: number; flou?: number; ecl: Partial<Eclairage4Props>; sujet?: V3; rayon?: number; props?: Record<string, unknown>; acteurs?: Acteur[]; extra?: React.ReactNode};
const BR = {brasD: [6, 8] as [number, number], brasG: [6, 8] as [number, number]};
const A = (tn: Tenue4, p: V3, lacet: number, a: Perso4Props["a"] = BR, expr: Perso4Props["expr"] = "neutre", x: Partial<Acteur> = {}): Acteur => ({tn, p, lacet, a, expr, ...x});
const Ch = LUTINS.chambre, Pl = LUTINS.place, At = LUTINS.atelier, Bu = LUTINS.bureau, Sa = LUTINS.salon;
const ASSIS: Perso4Props["a"] = {jambeD: [-88, 88], jambeG: [-88, 88], brasD: [30, 6, 50], brasG: [30, 6, 50]};

export const VUES_LUTINS: Vue[] = [
	// 0a : la place, la toise géante au centre
	{nom: "0a-place", lieu: "place", de: [14, 6.5, 138], vers: [4, 6, 112], fov: 44, ecl: ECL_LUTINS.place, sujet: [5.9, 4.6, 116.5],
		acteurs: [A(figurantLutin(2), [Pl.dessous[0], 0, Pl.dessous[2]], -20, BR, "surpris"), A(LEO_HIVER, [-3, 0, 124], 30)]},
	// 3a : le maire au lit, chaussures à talonnette qui dépassent
	{nom: "3a-lit-maire", lieu: "chambre", de: [6.5, 7.5, 6.2], vers: [0.4, 2.4, -2.0], fov: 46, flou: 1, ecl: ECL_LUTINS.chambre, sujet: [0.6, 2.4, -4.6],
		acteurs: [A(MAIRE_NUIT, [Ch.lit[0], LIT_MAIRE.matelas + 0.35, Ch.lit[2] + 2.3], 0, {}, "endormi", {incline: [-88, 0]})]},
	// 5a : papi plie les genoux sous la toise, Léo regarde ailleurs
	{nom: "5a-papi-genoux", lieu: "place", de: [11, 4.4, 130], vers: [5.5, 3.6, 116.5], fov: 34, flou: 2, ecl: ECL_LUTINS.placeProche, sujet: [5.9, 4.3, 116.5],
		acteurs: [A(PAPI_HIVER, [Pl.dessous[0], -0.35, Pl.dessous[2]], -10, {...BR, jambeD: [-26, 52], jambeG: [-26, 52], taille: [10, 0, 0]}, "sourire"), A(LEO_HIVER, [10, 0, 118], 100)]},
	// 6a : le traîneau du soir décolle de la place, Léo et Biscotte sur le trottoir
	{nom: "6a-traineau", lieu: "place", de: [-22, 4.2, 142], vers: [-10, 6.5, 120], fov: 52, ecl: ECL_LUTINS.placeNuit, props: {nuit: true, traineau: 0.3}, sujet: [-14, 4.6, 128],
		acteurs: [A(LEO_HIVER, [-15, 0, 130], 160, {brasD: [150, 10], brasG: [6, 8]}, "triste")],
		extra: <Biscotte p={[-13, 0, 131]} ry={160} t={1.3} expr="triste" />},
	// 15a : la toise sous la lune
	{nom: "15a-toise-lune", lieu: "place", de: [9, 2.4, 128], vers: [4, 7, 110], fov: 46, ecl: ECL_LUTINS.placeNuit, props: {nuit: true}, sujet: [4, 5, 116]},
	// 16a : Léo sous le sac de croquettes, Biscotte indigné
	{nom: "16a-croquettes", lieu: "place", de: [9.5, 4.2, 128], vers: [5.6, 4.0, 116.5], fov: 34, flou: 2, ecl: ECL_LUTINS.placeProche, sujet: [5.9, 4.5, 116.5],
		acteurs: [A(LEO_HIVER, [Pl.dessous[0], 0, Pl.dessous[2]], -12, {brasD: [158, 12, 30], brasG: [158, 12, 30], cou: [8, 0, 0]}, "douleur")],
		extra: <><SacCroquettes p={[Pl.dessous[0], 5.15, Pl.dessous[2] + 0.1]} ecrase={0.8} r={[0, -0.2, 0]} /><Biscotte p={[Pl.dessous[0] + 2.6, 0, Pl.dessous[2] + 2]} ry={-60} t={1.3} expr="indigne" /></>},
	// 2a : maman ramasse ses clés avec une pince à barbecue (sur la place)
	{nom: "2a-maman-pince", lieu: "place", de: [-4, 3.4, 138], vers: [-9, 2.8, 122], fov: 40, flou: 2, ecl: ECL_LUTINS.placeProche, sujet: [-9, 4.5, 122],
		acteurs: [A(MAMAN, [-9, 0, 122], 20, {brasD: [42, 4, 0], brasG: [6, 8]}, "determine", {objetD: <PinceBarbecue ouvre={0.2} r={[0.2, 0, 0]} />})]},
	// 11b : le maire à la tribune, bras levés, affiche
	{nom: "11b-tribune", lieu: "place", de: [-8, 5.5, 140], vers: [-12, 5.5, 118], fov: 38, flou: 1.5, ecl: ECL_LUTINS.placeProche, sujet: [-12, 6, 119.6],
		extra: <><Tribune p={[-12, 0, 120.5]} /><AfficheElecteur p={[-18, 0, 119]} ry={15} /></>,
		acteurs: [A(maireTalons("deux", MAIRE_HIVER), [-12, 1.2 + TALON_H * 1.05, 119.6], 0, {brasD: [160, 20], brasG: [160, 20]}, "sourire")]},
	// 18a : l'atelier, plan large en grue au-dessus des établis
	{nom: "18a-atelier", lieu: "atelier", de: [2, 16, 16], vers: [0, 4, -40], fov: 50, ecl: ECL_LUTINS.atelier, sujet: [0, 3, -20]},
	{nom: "18b-atelier-bas", lieu: "atelier", de: [-12, 4.5, 14], vers: [-6, 3.6, -20], fov: 46, ecl: ECL_LUTINS.atelier, sujet: [-6, 4, 0],
		acteurs: [A(figurantLutin(3), [-4, 0, -3.5], 180, {brasD: [40, 0, 60], brasG: [40, 0, 60]}), A(figurantLutin(7, {genre: "fille"}), [-8, 0, -3.5], 180, {brasD: [40, 0, 60], brasG: [40, 0, 60]})]},
	// 19a : le boulanger lutin coud une peluche-croissant
	{nom: "19a-boulanger", lieu: "atelier", de: [-4.6, 5.2, -6.5], vers: [-6, 4.0, 3.2], fov: 36, flou: 3, ecl: ECL_LUTINS.atelier, sujet: [-6, 4.5, 4.2],
		acteurs: [A(BOULANGER_LUTIN, At.placeBoulanger, 180, {brasD: [52, -18, 60], brasG: [52, -18, 60]}, "sourire", {objetD: <PelucheCroissant p={[0.4, -0.2, 0.4]} r={[0, 1.2, 0]} aiguille />})]},
	// 20a : l'établi de papi vide, son bonnet sur le tabouret
	{nom: "20a-etabli-vide", lieu: "atelier", de: [8.5, 4.2, 10], vers: [6, 2.4, 3.6], fov: 36, flou: 3, ecl: ECL_LUTINS.atelier, sujet: [6, 2.4, 4.4]},
	// 21a : le vieux lutin montre l'escalier en colimaçon
	{nom: "21a-vieux-lutin", lieu: "atelier", de: [11, 5, 14], vers: [19, 6.5, -4], fov: 48, ecl: ECL_LUTINS.atelier, sujet: [17, 4.6, 3],
		acteurs: [A(VIEUX_LUTIN, [17, 0, 3], 0, {brasG: [100, 40], brasD: [6, 8]}, "sourire"), A(LEO_LUTIN, [14.5, 0, 5], 110, BR, "surpris")]},
	// 22a : Léo grimpe le colimaçon (vu d'en bas)
	{nom: "22a-colimacon", lieu: "atelier", de: [19, 1.5, 0], vers: [24, 16, -6], fov: 52, ecl: ECL_LUTINS.atelier, sujet: [24, 8, -6]},
	// 22b : la porte entrebâillée vue du palier
	{nom: "22b-porte", lieu: "bureau", de: [-2.6, 4.4, 12.4], vers: [-3.8, 3.4, 6], fov: 42, flou: 1, ecl: ECL_LUTINS.palier, sujet: [-3.5, 3.4, 6], props: {porte: 0.25}},
	// 23a : papi lutin en manteau rouge devant le miroir, vu par l'entrebâillement
	{nom: "23a-miroir", lieu: "bureau", de: [-4.3, 4.9, 10.5], vers: [-3.7, 4.0, -1.5], fov: 36, flou: 2, ecl: ECL_LUTINS.bureau, sujet: [Bu.devantMiroir[0], 4.4, Bu.devantMiroir[2]], props: {porte: 0.7},
		acteurs: [A(PAPI_LUTIN_PN, Bu.devantMiroir, 180, {brasD: [20, 10, 30], brasG: [20, 10, 30]}, "triste")]},
	// 24a : le fauteuil de dos, la neige dehors
	{nom: "24a-fauteuil-dos", lieu: "bureau", de: [0.6, 5.6, 5.6], vers: [0, 4.4, -4], fov: 50, flou: 1, ecl: ECL_LUTINS.bureau, sujet: [0, 4.6, -3.6], props: {pivot: 0, occupant: <Perso4 nom="mn" ouverts pos={[0, -0.05, -0.2]} lacet={0} t={1.3} ampl={0} {...MERE_NOEL} a={ASSIS} expr="sourire" />}},
	// 26a : le fauteuil a commencé à tourner (image figée avant de voir qui est assis)
	{nom: "26a-fauteuil-tourne", lieu: "bureau", de: [0.6, 5.6, 5.6], vers: [0, 4.4, -4], fov: 50, flou: 1, ecl: ECL_LUTINS.bureau, sujet: [0, 4.6, -3.6], props: {pivot: 62, occupant: <Perso4 nom="mn" ouverts pos={[0, -0.05, -0.2]} lacet={0} t={1.3} ampl={0} {...MERE_NOEL} a={ASSIS} expr="sourire" />}},
	// p2 : le fauteuil retourné, mamie minuscule dedans
	{nom: "p2-mamie-fauteuil", lieu: "bureau", de: [0.4, 4.8, 5.4], vers: [0, 3.6, -3.2], fov: 44, flou: 1.5, ecl: ECL_LUTINS.bureau, sujet: [0, 4.6, -3.1], props: {pivot: 180, occupant: <Perso4 nom="mn" ouverts pos={[0, -0.05, -0.2]} lacet={0} t={1.3} ampl={0} {...MERE_NOEL} a={ASSIS} expr="sourire" />}},
	// 7a : la photo de mamie en lutin sur le buffet
	{nom: "7a-photo", lieu: "salon", de: [4.8, 4.4, -3.2], vers: [5.6, 4.1, -7.2], fov: 34, flou: 3, ecl: ECL_LUTINS.salon, sujet: [5.6, 4.1, -7.2]},
	// 8a : papi détourne les yeux de la photo
	{nom: "8a-papi-photo", lieu: "salon", de: [0.5, 5.0, 2.5], vers: [3.4, 4.4, -5.0], fov: 40, flou: 2, ecl: ECL_LUTINS.salon, sujet: [3.0, 4.6, -4.0],
		acteurs: [A(PAPI_HIVER, [3.0, 0, -4.0], -30, BR, "triste")]},
	// 9a : la lettre dorée glissée sous la porte, Biscotte la renifle
	{nom: "9a-lettre", lieu: "salon", de: [6.2, 3.6, -1.8], vers: [8.5, 0.6, 4.0], fov: 42, flou: 2, ecl: ECL_LUTINS.salon, sujet: [8.6, 0.8, 4.4],
		extra: <><Enveloppe p={[8.8, 0.09, 3.3]} r={[0, 0.4, 0]} s={1.4} /><Biscotte p={[8.7, 0, 6.3]} ry={180} pose="renifle" t={1.3} /></>},
	// 12a : Léo devant le sapin, la chaise de papi vide
	{nom: "12a-sapin", lieu: "salon", de: [6, 5.2, 8.5], vers: [-2, 3.8, -2], fov: 44, flou: 1, ecl: ECL_LUTINS.salon, sujet: [-3, 4.6, -1.6],
		acteurs: [A(LEO_HIVER, [-3, 0, -1.6], 40, BR, "triste")]},
];

const Scene: React.FC<{v: Vue}> = ({v}) => {
	const pret = usePret4(), t = 1.3, O = LUTINS[v.lieu].O;
	const W = (p: V3): V3 => [p[0] + O[0], p[1] + O[1], p[2] + O[2]];
	const s = new THREE.Vector3(...W(v.sujet ?? v.vers));
	const pr = (v.props ?? {}) as Record<string, never>;
	return (<>
		<Cam4 v={{de: V(...W(v.de)), vers: V(...W(v.vers)), fov: v.fov ?? 40}} k={0} t={t} />
		<Eclairage4 amb="jour" {...v.ecl} cible={W(v.sujet ?? v.vers)} sujets={v.acteurs?.length ? [s] : []} rayon={v.rayon ?? 3} flou={v.flou ?? 0} net={s} {...(getInputProps() as Partial<Eclairage4Props>)} />
		<group position={O}>
			{v.lieu === "place" && <PlaceLutins t={t} {...pr} />}
			{v.lieu === "atelier" && <AtelierLutins t={t} {...pr} />}
			{v.lieu === "bureau" && <BureauPN t={t} {...pr} />}
			{v.lieu === "salon" && <SalonLeo t={t} {...pr} />}
			{v.lieu === "chambre" && <ChambreMaire t={t} {...pr} />}
			{v.extra}
		</group>
		{pret && v.acteurs?.map((a, i) => <Perso4 key={i} nom={"A" + i} ouverts pos={W(a.p)} lacet={a.lacet} t={t} ampl={0} {...a.tn} expr={a.expr ?? "neutre"} a={a.a} incline={a.incline} objetD={a.objetD} objetG={a.objetG} />)}
	</>);
};
export const N_TEST_LUTINS = VUES_LUTINS.length;
export const TestLutins: React.FC = () => {
	const f = useCurrentFrame(), ip = getInputProps() as {vue?: Partial<Vue>; nom?: string};
	const base = ip.nom ? VUES_LUTINS.find((v) => v.nom === ip.nom)! : VUES_LUTINS[Math.min(f, VUES_LUTINS.length - 1)];
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
				<Scene v={{...base, ...(ip.vue ?? {})}} />
			</ThreeCanvas>
		</AbsoluteFill>
	);
};
