// Fiche de contrôle des nouveaux éléments de « La boule à neige » v3 (v06, ville-absurde, 18/12/2026) : la petite fille et le Père Noël
// (studio : 4 angles en pied, têtes et expressions), puis chaque élément en situation, cadré comme son plan (plan-fabrication-v3.md).
// Rendu : ../../node_modules/.bin/remotion render src/index.ts FicheBouleV3 episodes/v06-boule-neige-p1/fiches/brut-v3 --sequence --image-format=jpeg --concurrency=1
// puis /usr/bin/python3 outils/planche_boule_v3.py → episodes/v06-boule-neige-p1/fiches/references-v3-<n>.jpg.
// Une vue : `--props='{"nom":"…"}'` (avec `--frames=0`) ; surcharge `{"vue":{…}}`.
import React from "react";
import {AbsoluteFill, getInputProps, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Perso4Props, Tenue4, repereMain4, usePret4} from "./Perso4";
import {PersoVif4} from "./PersoVif4";
import {Cam4, V, V3} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {BOULE, ECL_BOULE, LieuBoule, PropsLieuBoule, cm, surSphere} from "./LieuBoule";
import {MainEnfant} from "./AccessoiresBoule";
import {LEO_HIVER, MAIRE_HIVER, figurantHiver} from "./TroupeHiver";
import {MAMAN} from "./TroupeLutins";
import {Biscotte} from "./Biscotte";
import {pose} from "./Poses4";
import {CleGeante, FILLE, GEANT, Geant, PERE_NOEL, PN_FILLE_ECART, POINTS_VISAGE, POSE_FEUILLE, POSE_LOUPE, POSE_MAIN_TETE, POSE_PINCE, POSE_COLLE, TeteAuVerre, echelleRapetisse, noircir, poseClaque, poseRirePN} from "./PersosBoule";
import {CadeauBoite, CadeauCeinture, CadeauEcharpe, ConvoiNoel, Croquette, FeuilleFille, GuirlandeFissure, LaitBiscuits, LettrePliee, Loupe, PINCE_DOIGTS, PagesCharbon, Pouf, TRAINEAU_PLACE, TubeColle, etatConvoi, kFente, pointMain, posPNCheminee} from "./AccessoiresBouleV3";
import {AttelageNoel} from "../../../../bibliotheque/three/objets/TraineauNoel";
import {EclairClaque, Etincelles} from "../../../../bibliotheque/three/effets/Etincelles";

const C = BOULE.C, top = BOULE.sommet, O = BOULE.O;
const W = (p: V3): V3 => [p[0] + O[0], p[1] + O[1], p[2] + O[2]];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const T = 1.3;

// ---------------------------------------------------------------- vues de studio (personnages seuls, lumière neutre)
const Studio: React.FC = () => (<>
	<color attach="background" args={["#1d1f24"]} />
	<hemisphereLight args={["#fff6f0", "#d8b8ac", 1.5]} />
	<directionalLight position={[6, 12, 20]} intensity={0.9} />
	<directionalLight position={[-8, 6, -14]} intensity={0.35} />
</>);
type VueStudio = {nom: string; studio: true; rendu: () => React.ReactNode};
const enPied = (lacet: number): VueStudio => ({nom: `pied-${lacet}`, studio: true, rendu: () => <>
	<Studio /><Cam4 v={{de: V(0, 3.0, 70), vers: V(0, 3.0, 0), fov: 11}} k={0} t={0} />
	<Perso4 nom="F" ouverts pos={[-2.1, 0, 0]} lacet={lacet} t={T} ampl={0} {...FILLE} expr="sourire" />
	<Perso4 nom="PN" ouverts pos={[2.0, 0, 0]} lacet={lacet} t={T} ampl={0} {...PERE_NOEL} expr="sourire" />
</>});
const tete = (tn: Tenue4, lacet: number, expr: Perso4Props["expr"], nom: string): VueStudio => {const k = tn.taille ?? 1; return {nom, studio: true, rendu: () => <>
	<Studio /><Cam4 v={{de: V(0, 4.75 * k, 40), vers: V(0, 4.62 * k, 0), fov: 5.4 * k}} k={0} t={0} />
	<Perso4 nom="T" ouverts pos={[0, 0, 0]} lacet={lacet} t={T} ampl={0} {...tn} expr={expr} />
</>};};

// ---------------------------------------------------------------- vues en situation (repère LOCAL de LieuBoule)
type Vue = {nom: string; studio?: false; de: V3; vers: V3; fov?: number; flou?: number; ecl: Partial<Eclairage4Props>; sujet?: V3; rayon?: number; near?: number; sujets?: boolean;
	t?: number; lieu?: Partial<PropsLieuBoule>; ville?: (t: number) => React.ReactNode; salon?: (t: number) => React.ReactNode};
const dedans = ECL_BOULE.dedans, dedansP = ECL_BOULE.dedansProche;
/** Figurant de la ville à la bouche bée (18a, 24c). */
const Fig: React.FC<{g: number; p: V3; lacet: number; expr?: Perso4Props["expr"]; a?: Perso4Props["a"]; regard?: [number, number]}> = ({g, p, lacet, expr = "choque", a, regard}) =>
	<PersoVif4 nom={"fg" + g} ouverts pos={p} lacet={lacet} t={T} {...figurantHiver(g)} expr={expr} a={a} regard={regard} vif={0.6} />;
const teteFilleVerre = (d: number) => surSphere(18, 0, d);
// position des géants dans le salon : devant la commode, face à la boule (lacet 180)
const PIED_FILLE = cm(62, 0, 16), PIED_PN = cm(-70, 0, 80);
/** Repère monde → local d'un point de main d'un géant (pour poser un effet). */
const mainGeant = (p: Perso4Props, pied: V3, lacet: number, ech: number, cote: 1 | -1, local: V3 = [0, -0.75, 0]): V3 => {
	// `local` : point dans le repère de la main (−y = vers le bout des doigts) ; par défaut juste au-delà du bloc de la main (à cette
	// échelle la main R6 fait 33 cm : un effet posé en son centre est caché dedans)
	const m = repereMain4({...p, pos: [0, 0, 0], lacet: 0}, cote), v = new THREE.Vector3(...local).applyMatrix4(m).multiplyScalar(ech).applyAxisAngle(new THREE.Vector3(0, 1, 0), THREE.MathUtils.degToRad(lacet));
	return add(pied, v.toArray() as V3);
};
const PROPS_CLAQUE: Perso4Props = {nom: "pnG", pos: [0, 0, 0], lacet: 0, t: T, ...PERE_NOEL, a: poseClaque(0.04)};
const PIED_PN_CLAQUE = cm(-30, 0, 90);
const ECH_PETIT = echelleRapetisse(0.55);

const K_FENTE = kFente(1.5), CONV_SP = etatConvoi(0.5).elements[2].p as V3;
/** Main qui pince (19a insert) : pose de la main (repère local), bout des doigts en coordonnées locales (pour viser la caméra). */
const MAIN_PINCE = {p: cm(16, 98, 22), r: [-20, -10, 20] as V3};
const BOUT_PINCE = pointMain(MAIN_PINCE.p, MAIN_PINCE.r, PINCE_DOIGTS.bout), CAM_PINCE = pointMain(MAIN_PINCE.p, MAIN_PINCE.r, [-13, -7, 17]), LETTRE_PINCE = pointMain(MAIN_PINCE.p, MAIN_PINCE.r, [PINCE_DOIGTS.bout[0] - 0.7, PINCE_DOIGTS.bout[1] - 0.2, PINCE_DOIGTS.bout[2] + 0.6]);

export const VUES_V3: Vue[] = [
	// 17b : de dedans, l'œil de la fille collé au verre (énorme), la ville devant
	{nom: "17b-oeil-verre", de: [0, 58, -52], vers: teteFilleVerre(0), fov: 50, ecl: {...dedans, plageNette: 600}, sujet: [0, 30, 40], lieu: {verre: {flouSalon: 0}},
		ville: (t) => <><TeteAuVerre {...FILLE} nom="fV" t={t} lat={18} lon={0} d={0} vise={POINTS_VISAGE.oeilD} expr="surpris" ouverts regard={[0.1, -0.4]} /><Fig g={3} p={[-4, 0, 30]} lacet={170} regard={[0, 1]} a={{cou: [-30, 0, 0]}} /><Fig g={8} p={[5, 0, 26]} lacet={195} a={{cou: [-30, 0, 0]}} /></>},
	// 18a : elle recule ; son sourire à la dent manquante derrière le verre, les habitants bouche bée
	{nom: "18a-sourire", de: [0, 5, 10], vers: teteFilleVerre(70), fov: 52, ecl: {...dedans, plageNette: 800}, sujet: [0, 5, 40], lieu: {verre: {flouSalon: 0}},
		ville: (t) => <><TeteAuVerre {...FILLE} nom="fV" t={t} lat={18} lon={0} d={40} vise={POINTS_VISAGE.bouche} expr="joie" ouverts />
			<Fig g={3} p={[-4, 0, 40]} lacet={170} a={{cou: [-30, 0, 0]}} /><Fig g={11} p={[3.5, 0, 42]} lacet={190} a={{cou: [-30, 0, 0]}} expr="surpris" /><Fig g={8} p={[0.5, 0, 46]} lacet={178} a={{cou: [-34, 0, 0]}} /></>},
	// 19a : dehors, la fille en entier dans le salon, à côté de la commode, la main levée devant son œil (la lettre minuscule)
	{nom: "19a-fille-salon", de: cm(150, 100, 330), vers: cm(24, 80, 10), fov: 36, flou: 1, near: 20, ecl: {...ECL_BOULE.dehors, plageNette: 6000}, sujet: cm(24, 80, 10),
		salon: (t) => <><Geant {...FILLE} nom="fG" pos={PIED_FILLE} lacet={-28} t={t} a={POSE_PINCE} expr="sourire" ouverts vif={0.4} /><CleGeante sujet={add(PIED_FILLE, [0, 110 * BOULE.ECH, 0])} de={[1.2, 0.5, 1.6]} i={1.6} /></>},
	// 19a insert : deux doigts géants qui pincent la lettre minuscule
	{nom: "19a-pince", de: CAM_PINCE, vers: BOUT_PINCE, fov: 34, flou: 2, near: 5, ecl: {...ECL_BOULE.dehorsProche, plageNette: 200}, sujet: BOUT_PINCE,
		salon: () => <><MainEnfant p={MAIN_PINCE.p} r={MAIN_PINCE.r} doigts={PINCE_DOIGTS.doigts} pouce={PINCE_DOIGTS.pouce} /><LettrePliee p={LETTRE_PINCE} s={10} r={[0, 50, 20]} /></>},
	// 20a / 20b : la feuille « Le 24… » plaquée contre le verre, à l'envers de dedans, à l'endroit de dehors (la fille la tient sur le côté)
	{nom: "20a-feuille-dedans", de: [0, 46, -84], vers: [0, 80, 112], fov: 64, ecl: ECL_BOULE.dedansNuit, sujet: [0, 40, 60], lieu: {verre: {flouSalon: 0}, lampe: 1, dehors: <FeuilleFille retro={1} />, reverberes: 1}},
	{nom: "20b-feuille-dehors", de: cm(24, 104, 230), vers: cm(16, 94, 10), fov: 36, near: 10, flou: 1, ecl: {...ECL_BOULE.dehors, plageNette: 6000}, sujet: cm(14, 92, 10), lieu: {dehors: <FeuilleFille />},
		salon: (t) => <><Geant {...FILLE} nom="fG" pos={cm(50, 0, 0)} lacet={-70} t={t} a={{brasD: [80, 16, 8, 0, 0], brasG: [40, -6, 30, 0, 0], cou: [6, -10, 0]}} expr="joie" ouverts vif={0.3} /><CleGeante sujet={cm(50, 105, 0)} de={[0.6, 0.4, 1]} i={1.4} /></>},
	// 21a : la boule au pied du sapin géant, lait et biscuits à côté
	{nom: "21a-sapin", de: cm(-30, 30, 230), vers: cm(-96, 14, 70), fov: 36, near: 10, flou: 1, ecl: {...ECL_BOULE.dehorsNuit, plageNette: 4000, hemi: ["#ffb880", "#3a2a40", 0.7]}, sujet: cm(-96, 10, 70),
		lieu: {pose: {p: [-96 * BOULE.ECH, BOULE.sol - BOULE.base, 84 * BOULE.ECH]}, lampe: 0.35, guirlandes: 1, feu: 0.6},
		salon: () => <LaitBiscuits p={cm(-66, 0, 86)} ry={-20} />},
	// 21b : la cheminée : nuage de suie, deux bottes noires qui touchent les braises
	{nom: "21b-cheminee", de: cm(14, 32, 330), vers: cm(0, 34, 440), fov: 34, near: 10, flou: 1, ecl: {...ECL_BOULE.dehorsNuit, plageNette: 5000, hemi: ["#ffb880", "#3a2a40", 0.7]}, sujet: cm(0, 30, 440), lieu: {feu: 0.8, lampe: 0.2},
		salon: (t) => <><Geant {...PERE_NOEL} nom="pnC" pos={posPNCheminee(0.85)} lacet={180} t={t} a={{jambeD: [4, 6], jambeG: [-6, 10]}} vivant={false} />
			<Pouf p={cm(14, 30, 430)} age={0.55} s={300} c="#4a4440" n={14} /><CleGeante sujet={cm(0, 25, 440)} de={[0.2, -0.1, -1]} d={2000} i={3} c="#ffb070" angle={30} /></>},
	// 22a : de dedans, le visage du Père Noël derrière le verre, lunettes, barbe
	{nom: "22a-pn-verre", de: [0, 30, -90], vers: surSphere(14, 0, 60), fov: 50, ecl: {...dedans, plageNette: 900}, sujet: [0, 10, 30], lieu: {verre: {flouSalon: 0}},
		ville: (t) => <><TeteAuVerre {...PERE_NOEL} nom="pnV" t={t} lat={14} lon={0} d={40} vise={POINTS_VISAGE.visage} ech={GEANT * 1.1 * 0.26} expr="tendre" ouverts regard={[0, -0.45]} /><Fig g={5} p={[-3, 0, 20]} lacet={170} a={{cou: [-28, 0, 0]}} /></>},
	// 22b : dehors, il lit la lettre minuscule à la loupe, penché sur la boule
	{nom: "22b-loupe", de: cm(20, 140, 250), vers: cm(-30, 112, 14), fov: 40, near: 20, flou: 1, ecl: {...ECL_BOULE.dehors, plageNette: 6000}, sujet: cm(-30, 120, 14),
		salon: (t) => <><Geant {...PERE_NOEL} nom="pnL" pos={cm(-58, 0, 14)} lacet={90} t={t} a={POSE_LOUPE} expr="malice" ouverts vif={0.3} objetD={<Loupe />} /><CleGeante sujet={cm(-50, 130, 14)} de={[0.6, 0.4, 1]} i={1.4} /></>},
	// 23b : son rire sous la barbe (dehors, gros plan)
	{nom: "23b-rire", de: cm(-10, 150, 240), vers: cm(-30, 146, 90), fov: 30, near: 20, flou: 2, ecl: {...ECL_BOULE.dehorsProche, plageNette: 1200}, sujet: cm(-30, 146, 90),
		salon: (t) => <><Geant {...PERE_NOEL} nom="pnR" pos={cm(-30, 0, 90)} lacet={10} t={t} a={poseRirePN(t)} expr="rire" ouverts vif={0.2} /><CleGeante sujet={cm(-30, 146, 90)} de={[0.5, 0.3, 1]} i={1.3} /></>},
	// 24a : il claque des doigts (éclair, étincelles dorées)
	{nom: "24a-claque", de: cm(40, 130, 400), vers: cm(-40, 140, 90), fov: 44, near: 20, flou: 1, ecl: {...ECL_BOULE.dehors, plageNette: 6000}, sujet: cm(-30, 130, 90),
		salon: (t) => {const m = mainGeant(PROPS_CLAQUE, PIED_PN_CLAQUE, 10, GEANT, -1); return <>
			<Geant {...PROPS_CLAQUE} pos={PIED_PN_CLAQUE} lacet={10} t={t} expr="malice" ouverts vivant={false} />
			<EclairClaque p={m} age={0.04} taille={40 * BOULE.ECH} /><Etincelles p={m} age={0.3} mode="eclat" n={220} rayon={45 * BOULE.ECH} taille={4 * BOULE.ECH} force={3} />
			<CleGeante sujet={cm(-30, 130, 90)} de={[0.8, 0.3, 1.4]} i={1.4} /></>;}},
	// 24a suite : il a rapetissé (4 cm), sur le dessus de la commode, la spirale d'étincelles autour de lui
	{nom: "24a-rapetisse", de: cm(18, 93, 34), vers: cm(8, 88, 14), fov: 34, near: 2, flou: 3, ecl: {...ECL_BOULE.dehorsProche, plageNette: 160}, sujet: cm(8, 88, 14), sujets: false,
		salon: (t) => <><group position={cm(8, 85.05, 14)} rotation={[0, THREE.MathUtils.degToRad(20), 0]} scale={ECH_PETIT}><PersoVif4 {...PERE_NOEL} nom="pnP" pos={[0, 0, 0]} lacet={0} t={t} expr="joie" ouverts a={pose("poingLeve", t)} /></group>
			<Etincelles p={cm(8, 85.05, 14)} age={1.2} mode="spirale" n={140} rayon={4.5 * ECH_PETIT} haut={7 * ECH_PETIT} taille={0.5 * ECH_PETIT} /><CleGeante sujet={cm(8, 88, 14)} de={[0.4, 0.5, 1]} d={600} i={1.6} /></>},
	// 24b : le traîneau minuscule plonge dans la fissure (vu de dehors, de près) : rennes et traîneau s'aplatissent dans la fente
	{nom: "24b-fissure-dehors", de: [6, 176, 9], vers: [0, 166, 0], fov: 40, near: 0.3, ecl: {...ECL_BOULE.dehorsProche, plageNette: 20}, sujet: top, lieu: {verre: {fissure: 1, loupe: 0.1}},
		ville: (t) => <ConvoiNoel k={K_FENTE} t={t} />},
	{nom: "24b-fissure-dedans", de: [4, 152, 7], vers: [0, 164, 0], fov: 46, near: 0.3, ecl: ECL_BOULE.dedans, sujet: top, lieu: {verre: {fissure: 1, flouSalon: 0.6}, rai: 1},
		ville: (t) => <ConvoiNoel k={kFente(4)} t={t} />},
	// 24c : il descend en spirale au-dessus de la place, toute la ville lève la tête
	{nom: "24c-spirale", de: add(CONV_SP, [14, -50, 46]), vers: CONV_SP, fov: 44, ecl: dedans, sujet: [0, 5, 54],
		ville: (t) => <><ConvoiNoel k={0.5} t={t} />{[[-5, 0, 54, 3], [2, 0, 51, 8], [6, 0, 56, 11], [-1, 0, 59, 14]].map(([x, y, z, g], i) =>
			<Fig key={i} g={g} p={[x, y, z]} lacet={170 + i * 10} expr="joie" a={{cou: [-40, 0, 0], brasD: [150, 10, 20, 0, 0], brasG: i % 2 ? [150, 10, 20, 0, 0] : [10, 4, 10, 0, 0]}} />)}</>},
	// le Père Noël à l'échelle de la ville, sur la place, à côté du traîneau et des rennes ; Léo pour l'échelle
	{nom: "pn-place", de: [16, 6.5, 52], vers: [-4, 4, 24], fov: 44, ecl: dedans, sujet: [-6, 5, 27], sujets: true,
		ville: (t) => <><AttelageNoel p={TRAINEAU_PLACE.p} r={[0, TRAINEAU_PLACE.ry, 0]} t={t} n={4} rangs={2} />
			<PersoVif4 {...PERE_NOEL} nom="pnV2" pos={TRAINEAU_PLACE.pnDescend} lacet={30} t={t} expr="rire" ouverts objetD={<CadeauBoite s={0.45} c1="#2a7a4a" />} a={{brasD: [70, 6, 40, 10, 0]}} />
			<PersoVif4 {...LEO_HIVER} nom="leoP" pos={[2, 0, 31]} lacet={-70} t={t} expr="surpris" ouverts /></>},
	// 25a : le maire ouvre son cadeau : trois pages en charbon, « pouf » noir, le maire tout noir
	{nom: "25a-maire-avant", de: [44, 5, -14], vers: [36, 4.0, -26], fov: 42, ecl: dedansP, sujet: [36, 4.8, -26],
		ville: (t) => <><PersoVif4 {...MAIRE_HIVER} nom="mA" pos={[36, 0, -26]} lacet={20} t={t} expr="sourire" ouverts a={{brasD: [56, 8, 30, 0, 0], brasG: [56, 8, 30, 0, 0]}} />
			<CadeauBoite p={[37.2, 0, -22.4]} ry={20} ouvert={0.25}><PagesCharbon s={0.55} eventail={0} /></CadeauBoite></>},
	{nom: "25a-maire-pouf", de: [44, 5, -14], vers: [36, 4.0, -26], fov: 42, ecl: dedansP, sujet: [36, 4.8, -26],
		ville: (t) => <><PersoVif4 {...noircir(MAIRE_HIVER, 0.5)} nom="mA" pos={[36, 0, -26]} lacet={20} t={t} expr="choque" ouverts a={{brasD: [80, 8, 40, 0, 0], brasG: [80, 8, 40, 0, 0]}} objetD={<PagesCharbon s={0.5} debout eventail={1} />} />
			<Pouf p={[37, 3.2, -23.4]} age={0.25} s={2.2} /></>},
	{nom: "25a-maire-noir", de: [44, 5, -14], vers: [36, 4.0, -26], fov: 42, ecl: dedansP, sujet: [36, 4.8, -26],
		ville: (t) => <><PersoVif4 {...noircir(MAIRE_HIVER, 0.92)} nom="mA" pos={[36, 0, -26]} lacet={20} t={t} expr="choque" ouverts a={{brasD: [80, 8, 40, 0, 0], brasG: [80, 8, 40, 0, 0]}} objetD={<PagesCharbon s={0.5} debout eventail={1} />} />
			<Pouf p={[37, 3.2, -23.4]} age={1.5} s={2.2} /></>},
	// 26a : la croquette posée sur la place, plus haute que la mairie ; Biscotte fou de joie
	{nom: "26a-croquette", de: [-8, 4, 40], vers: [24, 14, -30], fov: 58, ecl: dedans, sujet: [12, 1.5, 0],
		ville: (t) => <><Croquette p={[14, 21.6, -20]} r={[0, -24, 4]} debout /><Biscotte p={[3, 0, 24]} ry={150} t={t} expr="content" queue={1} /></>},
	// 27a / 28a : maman et l'écharpe ; Léo et la ceinture
	{nom: "27a-echarpe", de: [-10, 4.6, 38], vers: [-14, 3.6, 26], fov: 44, ecl: dedansP, sujet: [-14, 4.8, 26],
		ville: (t) => <><PersoVif4 {...MAMAN} nom="maE" pos={[-14, 0, 26]} lacet={20} t={t} expr="emu" ouverts a={{brasD: [40, -10, 100, 40, 0], brasG: [40, -10, 100, 40, 0]}} />
			<CadeauEcharpe p={[-12.4, 0, 29.5]} ry={30} ouvert={1} sort={0.5} /></>},
	{nom: "28a-ceinture", de: [10, 4.2, 38], vers: [6, 3.4, 28], fov: 44, ecl: dedansP, sujet: [6, 4.6, 28],
		ville: (t) => <><PersoVif4 {...LEO_HIVER} nom="leoC" pos={[6, 0, 28]} lacet={-20} t={t} expr="mepris" ouverts /><CadeauCeinture p={[4.6, 0, 31]} ry={-30} ouvert={1} sort={0.6} /></>},
	// 29a : dehors, le Père Noël (grand de nouveau) et la fille au tube de colle devant la boule
	{nom: "29a-colle", de: cm(70, 120, 420), vers: cm(-10, 95, 40), fov: 40, near: 20, flou: 1, ecl: {...ECL_BOULE.dehors, plageNette: 6000}, sujet: cm(-10, 110, 40),
		salon: (t) => <><Geant {...FILLE} nom="fC" pos={PIED_FILLE} lacet={-62} t={t} a={POSE_COLLE} expr="determine" ouverts vif={0.3} objetD={<TubeColle s={1 / 30} r={[90, 0, 0]} />} />
			<Geant {...PERE_NOEL} nom="pnC2" pos={PIED_PN} lacet={70} t={t} expr="sourire" ouverts vif={0.4} /><CleGeante sujet={cm(-10, 130, 60)} de={[1, 0.4, 1.6]} i={1.4} /></>},
	// 30a : il pose la main sur la tête de la fille, clin d'œil (face caméra)
	{nom: "30a-main-tete", de: cm(-30, 115, 460), vers: cm(-30, 105, 70), fov: 40, near: 20, flou: 1, ecl: {...ECL_BOULE.dehors, plageNette: 6000}, sujet: cm(-30, 125, 70),
		salon: (t) => {const pp = cm(-60, 0, 70), ecart = PN_FILLE_ECART.map((v) => v * GEANT) as V3; return <>
			<Geant {...PERE_NOEL} nom="pnT" pos={pp} lacet={0} t={t} a={POSE_MAIN_TETE} expr="malice" ouverts vif={0.3} />
			<Geant {...FILLE} nom="fT" pos={add(pp, ecart)} lacet={-20} t={t} expr="joie" ouverts vif={0.3} a={{cou: [-14, 20, 0]}} />
			<CleGeante sujet={cm(-30, 125, 70)} de={[0, 0.4, 1]} i={1.3} /></>;}},
	// 30b : dernier plan, de dedans : la fissure, la guirlande minuscule autour, la neige qui tombe doucement
	{nom: "30b-guirlande", de: [4, 146, 12], vers: [0, 165, 0], fov: 44, ecl: ECL_BOULE.dedansNuit, sujet: top, lieu: {verre: {fissure: 1, flouSalon: 0.7}, rai: 0.5, lampe: 0.6},
		ville: (t) => <GuirlandeFissure t={t} />},
];

const Scene: React.FC<{v: Vue}> = ({v}) => {
	const pret = usePret4(), t = v.t ?? T;
	const s = new THREE.Vector3(...W(v.sujet ?? v.vers));
	return (<>
		<Cam4 v={{de: V(...W(v.de)), vers: V(...W(v.vers)), fov: v.fov ?? 40, near: v.near ?? 0.1, far: 30000}} k={0} t={t} />
		<Eclairage4 amb="jour" {...v.ecl} cible={W(v.sujet ?? v.vers)} sujets={v.sujets === false ? [] : v.ville || v.sujets ? [s] : []} rayon={v.rayon ?? 3} flou={v.flou ?? 0} net={s} />
		<group position={O}>
			<LieuBoule t={t} {...v.lieu}>{pret && v.ville?.(t)}</LieuBoule>
			{pret && v.salon?.(t)}
		</group>
	</>);
};
const Prets: React.FC<{children: React.ReactNode}> = ({children}) => {const pret = usePret4(); return pret ? <>{children}</> : null;};

const STUDIO: VueStudio[] = [
	...[0, 40, 90, 180].map(enPied),
	tete(FILLE, 0, "sourire", "fille-sourire"), tete(FILLE, 25, "joie", "fille-joie"), tete(FILLE, 0, "rire", "fille-rire"), tete(FILLE, -30, "surpris", "fille-surpris"),
	tete(PERE_NOEL, 0, "sourire", "pn-sourire"), tete(PERE_NOEL, 25, "rire", "pn-rire"), tete(PERE_NOEL, -25, "malice", "pn-malice"), tete(PERE_NOEL, 0, "triste", "pn-soupir"),
];
export const FICHE_BOULE_V3: (Vue | VueStudio)[] = [...STUDIO, ...VUES_V3];
export const N_FICHE_BOULE_V3 = FICHE_BOULE_V3.length;
export const FicheBouleV3: React.FC = () => {
	const f = useCurrentFrame(), ip = getInputProps() as {vue?: Partial<Vue>; nom?: string};
	const base = ip.nom ? FICHE_BOULE_V3.find((v) => v.nom === ip.nom)! : FICHE_BOULE_V3[Math.min(f, FICHE_BOULE_V3.length - 1)];
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			{base.studio ? (
				<ThreeCanvas width={1080} height={1920} dpr={1} shadows gl={{antialias: true, toneMapping: THREE.NoToneMapping}}><Prets>{base.rendu()}</Prets></ThreeCanvas>
			) : (
				<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}><Scene v={{...(base as Vue), ...(ip.vue ?? {})}} /></ThreeCanvas>
			)}
		</AbsoluteFill>
	);
};
