// Fiche de contrôle de « Le pont d'une seule fois » (v08, ville-absurde, 19/12/2026) : (1) chaque personnage et variante en studio
// (tête face, 3/4, profil, puis en pied), (2) le décor `LieuPont` en situation, cadré comme les plans (les cadrages sont des exemples
// qui marchent pour l'épisode). Entrée réduite : `src/index-pont.tsx`.
// Rendu : remotion bundle src/index-pont.tsx --out-dir=out/t4/pont/bundle, puis
// remotion render out/t4/pont/bundle FichePont episodes/v08-pont-p1/fiches/brut --sequence --image-format=jpeg --concurrency=1 --port=<libre>
// Une vue : `--props='{"nom":"…"}' --frames=0` ; surcharge `{"vue":{…}}` ; une section : `{"section":"persos"|"decor"}`.
import React from "react";
import {AbsoluteFill, getInputProps, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Perso4Props, Tenue4, repereMain4, usePret4} from "./Perso4";
import {PersoVif4, propsVif} from "./PersoVif4";
import {Cam4, V, V3} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {ECL_PONT, LieuPont, PONT, PropsPont, TABLE_LEO, yPont} from "./LieuPont";
import {BOULANGER} from "./TroupeLutins";
import {BOULANGER_ETE, LEO_ETE, LEO_PULL, LOU, MAIRE_SKI, MAMAN_ETE, MAMAN_NUIT, TROUPE_PONT, figurantEte, figurantHiverPont} from "./TroupePont";
import {AiguillesFleur, BatonSki, BouleNeigeFond, EcharpePendue, Fleur, FleurLaine, PinceSucre, PullPlie, SacRando, Valise} from "./AccessoiresPont";

const O = PONT.O;
const W = (p: V3): V3 => [p[0] + O[0], p[1] + O[1], p[2] + O[2]];
const T = 1.3;
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------------------------------------------------------- studio
const Studio: React.FC = () => (<>
	<color attach="background" args={["#1d1f24"]} />
	<hemisphereLight args={["#fff6f0", "#d8b8ac", 1.5]} />
	<directionalLight position={[6, 12, 20]} intensity={0.9} />
	<directionalLight position={[-8, 6, -14]} intensity={0.35} />
</>);
type VueStudio = {nom: string; studio: true; rendu: () => React.ReactNode};
const tete = (tn: Tenue4, lacet: number, expr: Perso4Props["expr"], nom: string, haut = 0): VueStudio => {const k = tn.taille ?? 1; return {nom, studio: true, rendu: () => <>
	<Studio /><Cam4 v={{de: V(0, (4.6 + haut) * k, 40), vers: V(0, (4.4 + haut) * k, 0), fov: 8.2 * k}} k={0} t={0} />
	<Perso4 nom="T" ouverts pos={[0, 0, 0]} lacet={lacet} t={T} ampl={0} {...tn} expr={expr} />
</>};};
const pied = (tn: Tenue4, nom: string, lacet = 25, a?: Perso4Props["a"], extra?: Partial<Perso4Props>): VueStudio => ({nom, studio: true, rendu: () => <>
	<Studio /><Cam4 v={{de: V(0, 3.2, 70), vers: V(0, 3.0, 0), fov: 9.5}} k={0} t={0} />
	<Perso4 nom="P" ouverts pos={[0, 0, 0]} lacet={lacet} t={T} ampl={0} {...tn} expr="sourire" a={a} {...extra} />
</>});
const paire = (a: Tenue4, b: Tenue4, nom: string, lacet = 20): VueStudio => ({nom, studio: true, rendu: () => <>
	<Studio /><Cam4 v={{de: V(0, 3.0, 70), vers: V(0, 2.9, 0), fov: 10.5}} k={0} t={0} />
	<Perso4 nom="A" ouverts pos={[-2.2, 0, 0]} lacet={lacet} t={T} ampl={0} {...a} expr="sourire" />
	<Perso4 nom="B" ouverts pos={[2.2, 0, 0]} lacet={-lacet} t={T} ampl={0} {...b} expr="sourire" />
</>});
const BATONS = {objetD: <BatonSki />, objetG: <BatonSki />};
const PRINCIPAUX: [string, Tenue4, Perso4Props["expr"][], number?][] = [
	["lou", LOU, ["sourire", "triste", "neutre"], 0.1], ["leo-ete", LEO_ETE, ["sourire", "determine", "choque"]], ["leo-pull", LEO_PULL, ["sourire", "determine", "neutre"]],
	["maman-ete", MAMAN_ETE, ["sourire", "triste", "neutre"]], ["maire-ski", MAIRE_SKI, ["sourire", "gene", "neutre"], 0.15], ["boulanger-ete", BOULANGER_ETE, ["sourire", "malice", "neutre"], 0.1],
];
export const STUDIO: VueStudio[] = [
	...PRINCIPAUX.flatMap(([n, tn, ex, haut]) => [tete(tn, 0, ex[0], `${n}-face`, haut ?? 0), tete(tn, 35, ex[1], `${n}-34`, haut ?? 0), tete(tn, 90, ex[2], `${n}-profil`, haut ?? 0), pied(tn, `${n}-pied`, 25, undefined, n === "maire-ski" ? BATONS : n === "boulanger-ete" ? {objetD: <PinceSucre />} : {})]),
	tete(BOULANGER, 90, "neutre", "boulanger-origine-profil", 0.1), pied(LOU, "lou-dos", 160), pied(MAMAN_ETE, "maman-dos", 150), pied(LEO_PULL, "leo-pull-dos", 160),
	paire(figurantHiverPont(4, {enfant: true}), figurantHiverPont(11), "fig-hiver"), paire(figurantEte(1), figurantEte(2, {genre: "fille"}), "fig-ete-1"), paire(figurantEte(5), figurantEte(7, {genre: "fille"}), "fig-ete-2"),
	paire(figurantEte(9), figurantEte(12, {genre: "fille", enfant: true}), "fig-ete-3"),
];

// ---------------------------------------------------------------- décor (coordonnées LOCALES de LieuPont)
type Vue = {nom: string; studio?: false; de: V3; vers: V3; fov?: number; flou?: number; ecl: Partial<Eclairage4Props>; sujet?: V3; rayon?: number; near?: number; sujets?: boolean;
	t?: number; lieu?: Partial<PropsPont>; scene?: (t: number) => React.ReactNode};
const Ac: React.FC<Perso4Props & {vif?: number}> = (p) => <PersoVif4 ouverts vif={0.5} {...p} />;
const LOU_P = PONT.etroit.lou, LEO_P = PONT.etroit.leo;
const PROPS_BOUL: Perso4Props = {nom: "boul", pos: add(PONT.boulangerie, [2.6, 0, 0]), lacet: -115, t: T, ...BOULANGER_ETE, a: {brasD: [88, 14, 46, 0, 0], brasG: [20, 4, 30, 0, 0], cou: [-4, 0, 0]}};
const MAIN_BOUL = new THREE.Vector3(0, -1.2, 0).applyMatrix4(repereMain4(PROPS_BOUL, -1)).toArray() as V3;
const yP = (x: number) => yPont(x);
const TETE_BOUL = add(PROPS_BOUL.pos as V3, [0, 4.6 * (BOULANGER_ETE.taille ?? 1), 0]), MILIEU_BOUL = [(MAIN_BOUL[0] + TETE_BOUL[0]) / 2, (MAIN_BOUL[1] + TETE_BOUL[1]) / 2, (MAIN_BOUL[2] + TETE_BOUL[2]) / 2] as V3;

export const VUES: Vue[] = [
	// 1a : la carte postale aérienne : la rivière coupe l'image en deux, le pont seul au centre-bas, neige à gauche, plage à droite
	{nom: "1a-aerien", de: [0, 27, 70], vers: [0, 1, -42], fov: 52, ecl: ECL_PONT.aerien, sujets: false, lieu: {neigeTaille: 0.75, neigeProche: 0}},
	{nom: "1a-aerien-haut", de: [6, 150, 172], vers: [0, 0, -46], fov: 46, ecl: ECL_PONT.aerien, sujets: false, lieu: {neigeTaille: 1.4, neigeProche: 0}},
	// 1a (carte postale, vue du plan) : aérien haut de 3/4, rivière verticale au centre, pont au tiers bas, neige à gauche / été à droite
	{nom: "1a-carte", de: [3, 60, 100], vers: [0, 4, -50], fov: 50, ecl: ECL_PONT.aerien, sujets: false, lieu: {neigeTaille: 1.0, neigeProche: 0, rideau2: false, neigeLarge: true}},
	// 1b : au ras de l'eau, au milieu de la rivière, en aval : neige qui tombe à gauche, soleil à droite, le pont au fond
	{nom: "1b-rasant", de: [0.5, 0.6, 46], vers: [0, 4, -10], fov: 52, ecl: ECL_PONT.aerien, sujets: false, lieu: {neigeTaille: 0.5, neigeProche: 2500}},
	// 2a : le pont de 3/4, de la rive été
	{nom: "2a-pont-34", de: [13, 7.5, 34], vers: [0, 3.4, 0], fov: 44, ecl: ECL_PONT.ete, sujets: false},
	// 2b : le panneau « UNE FOIS. PAS DE RETOUR. » (bout été), plan rapproché
	{nom: "2b-panneau", de: [41.5, 5.1, 5.6], vers: [27.5, 4.9, 5], fov: 36, ecl: ECL_PONT.ete, sujets: false},
	// 2c : un habitant de l'hiver s'arrête au bout du pont, panneau enneigé à côté
	{nom: "2c-bout-hiver", de: [-15, 7.4, 6], vers: [-26.5, 4.2, -1], fov: 40, ecl: ECL_PONT.hiver, sujet: [-26.5, 4.6, -1],
		scene: (t) => <Ac {...figurantHiverPont(11)} nom="h2c" pos={[-26.5, 0, -1]} lacet={110} t={t} expr="peur" />},
	// 3a : le jardin aux fleurs en laine, deux enfants en bonnet
	{nom: "3a-jardin", de: [-19, 6.4, 40], vers: [-36, 2, 30], fov: 40, ecl: ECL_PONT.hiver, sujet: [-34, 3.8, 31],
		scene: (t) => <><Ac {...figurantHiverPont(4, {enfant: true})} nom="e1" pos={[-34, 0, 32]} lacet={60} t={t} expr="joie" /><Ac {...figurantHiverPont(6, {genre: "fille", enfant: true})} nom="e2" pos={[-37.5, 0, 28.5]} lacet={40} t={t} expr="sourire" /></>},
	// 3b : insert, fleur tricotée (aiguilles) — la fleur finie piquée dans la neige
	{nom: "3b-fleur-laine", de: [-29.6, 2.4, 36.4], vers: [-33.4, 1.1, 32.4], fov: 36, flou: 3, ecl: ECL_PONT.hiver, sujets: false,
		scene: () => <FleurLaine p={[-33.4, 0, 32.4]} c="#e86ab8" s={1.3} />},
	// 4b : le boulanger derrière son étal de glace pilée, file d'attente au soleil
	{nom: "4b-etal", de: [16, 5.4, 14], vers: [29.5, 3.8, 23], fov: 42, ecl: ECL_PONT.ete, sujet: [31.6, 5.2, 22],
		scene: (t) => <><Ac {...PROPS_BOUL} t={t} expr="malice" objetD={<PinceSucre t={t} />} vif={0.3} />
			{[0, 1, 2, 3].map((i) => <Ac key={i} {...figurantEte(20 + i, {genre: i % 2 ? "fille" : "garcon"})} nom={`q${i}`} pos={[26.8, 0, 26.2 + i * 2.5]} lacet={-170} t={t} expr="sourire" />)}</>},
	// 4c : gros plan de la pince à sucre et du flocon unique
	{nom: "4c-flocon", de: add(MAIN_BOUL, [-5.8, 0.4, -2.6]), vers: MILIEU_BOUL, fov: 40, flou: 3, ecl: ECL_PONT.ete, sujet: add(PROPS_BOUL.pos as V3, [0, 5.2, 0]), lieu: {etal: false},
		scene: (t) => <Perso4 {...PROPS_BOUL} t={t} expr="malice" ouverts objetD={<PinceSucre t={t} />} />},
	// 5a : le maire sur la plage en combinaison de ski, skis aux pieds, parasols
	{nom: "5a-maire-plage", de: [14.5, 5.0, -21.5], vers: [22, 3.6, -30], fov: 42, ecl: ECL_PONT.ete, sujet: [22, 5.2, -30],
		scene: (t) => <Ac {...MAIRE_SKI} nom="maire" pos={PONT.plageMaire} lacet={-50} t={t} expr="gene" {...BATONS} a={{brasD: [22, 14, 20, 0, 0], brasG: [22, 14, 20, 0, 0]}} vif={0.4} />},
	// 6a / 6b : Léo sur son rocher (été), Lou sur son replat (hiver), parterre derrière elle
	{nom: "6a-leo-rocher", de: [12.5, 6.4, 74], vers: [7.7, 5.0, 62], fov: 38, ecl: ECL_PONT.etroit, sujet: add(LEO_P, [0, 4.8, 0]),
		scene: (t) => <Ac {...LEO_ETE} nom="leo" pos={LEO_P} lacet={-25} t={t} expr="sourire" />},
	{nom: "6b-lou-replat", de: [-3.2, 6.0, 73], vers: [-8.2, 4.4, 62], fov: 38, ecl: ECL_PONT.hiver, sujet: add(LOU_P, [0, 4.6, 0]), lieu: {neigeProche: 2500},
		scene: (t) => <Ac {...LOU} nom="lou" pos={LOU_P} lacet={30} t={t} expr="sourire" a={{brasD: [150, 20, 20, 0, 0]}} />},
	// 7a : l'étroit de profil, plan large : Léo à droite au soleil, Lou à gauche sous la neige
	{nom: "7a-etroit", de: [0, 6.4, 100], vers: [0, 3.6, 62], fov: 50, ecl: ECL_PONT.etroit, sujet: [0, 4, 62], lieu: {neigeProche: 1500},
		scene: (t) => <><Ac {...LOU} nom="lou" pos={LOU_P} lacet={55} t={t} expr="sourire" /><Ac {...LEO_ETE} nom="leo" pos={LEO_P} lacet={-55} t={t} expr="sourire" /></>},
	// 9c : le parterre de vraies fleurs piquées dans la neige derrière Lou
	{nom: "9c-parterre", de: [-6.5, 3.4, 67], vers: [-11.5, 0.7, 60.5], fov: 40, flou: 2, ecl: ECL_PONT.hiver, sujets: false, lieu: {neigeProche: 2500}},
	// 10b : la boule de neige qui fond au-dessus de l'eau
	{nom: "10b-boule-fond", de: [2, 4.6, 70], vers: [0, 4.2, 62], fov: 36, flou: 2, ecl: ECL_PONT.etroit, sujets: false,
		scene: (t) => <><BouleNeigeFond p={[-2.6, 4.6, 62]} k={0.1} t={t} /><BouleNeigeFond p={[0, 4.4, 62]} k={0.5} t={t} /><BouleNeigeFond p={[2.6, 4.1, 62]} k={0.95} t={t} /></>},
	// 11b : gros plan de l'écharpe nouée au parapet, jusqu'au bout calciné
	{nom: "11b-echarpe", de: [2.9, 5.0, 8.4], vers: [0.9, 4.6, 3.6], fov: 34, flou: 3, ecl: ECL_PONT.ete, sujets: false},
	{nom: "11b-bout-brule", de: [1.6, 4.0, 6.0], vers: [1.0, 4.05, 3.65], fov: 32, flou: 4, ecl: ECL_PONT.ete, sujets: false},
	// 12a : maman au soleil, l'écharpe rayée au cou, thermomètre à 40 °C derrière elle
	{nom: "12a-maman-soleil", de: [13.5, 5.2, -3], vers: [21.5, 4.4, -9.5], fov: 38, ecl: ECL_PONT.ete, sujet: [21, 4.9, -9],
		scene: (t) => <Ac {...MAMAN_ETE} nom="maman" pos={[21, 0, -9]} lacet={-70} t={t} expr="sourire" />},
	// 13a : plongée, maman et Léo sur le chemin de la berge, elle s'écarte de l'eau
	{nom: "13a-chemin", de: [6, 32, 62], vers: [24, 0, 34], fov: 40, ecl: ECL_PONT.ete, sujet: [26, 4, 32],
		scene: (t) => <><Ac {...MAMAN_ETE} nom="maman" pos={[26.5, 0, 30]} lacet={-30} t={t} expr="neutre" /><Ac {...LEO_ETE} nom="leo" pos={[24.2, 0, 31.5]} lacet={-20} t={t} expr="sourire" /></>},
	// 15a / 15b : Lou et sa valise ; la montagne au loin, côté hiver
	{nom: "15a-valise", de: [-4.5, 5.6, 71], vers: [-8.6, 4.2, 62.5], fov: 38, ecl: ECL_PONT.hiver, sujet: add(LOU_P, [0, 4.6, 0]), lieu: {valise: true, neigeProche: 2500},
		scene: (t) => <Ac {...LOU} nom="lou" pos={LOU_P} lacet={40} t={t} expr="triste" />},
	{nom: "15b-montagne", de: [-9, 24, 72], vers: [-380, 150, -400], fov: 44, ecl: {...ECL_PONT.hiver, brume: ["#cfd6e0", 300, 3000]} as Partial<Eclairage4Props>, sujets: false},
	// 17b : le pont au loin (crépuscule), lanternes
	{nom: "17b-pont-loin", de: [9, 4.4, 58], vers: [0, 4, 0], fov: 34, ecl: ECL_PONT.crepuscule, sujets: false},
	// 18 : inserts sur la table de la terrasse de Léo, au coucher du soleil (sac ouvert, pull plié, fleur rouge)
	{nom: "18-table", de: [TABLE_LEO[0] - 5.2, TABLE_LEO[1] + 3.4, TABLE_LEO[2] + 2.2], vers: [TABLE_LEO[0], TABLE_LEO[1] + 0.9, TABLE_LEO[2]], fov: 40, ecl: ECL_PONT.crepuscule, sujets: false, lieu: {crep: true},
		scene: () => <><SacRando p={add(TABLE_LEO, [0.1, 0.07, -0.6])} ouvert={1} s={1.3} ry={-80} /><PullPlie p={add(TABLE_LEO, [-0.3, 0.07, 1.4])} ry={90} s={1.5} /><Fleur p={add(TABLE_LEO, [0.6, 0.12, 0.2])} rx={80} ry={30} s={1.2} /></>},
	// 19a : nuit, Léo en pull au bout du pont côté été, panneau éclairé
	{nom: "19a-bout-nuit", de: [37.5, 6.0, 11], vers: [26.6, 4.4, 3.8], fov: 46, ecl: ECL_PONT.nuitPont, sujet: [24.6, 4.8, 0.4], lieu: {nuit: true},
		scene: (t) => <Ac {...LEO_PULL} nom="leoP" pos={[24.6, 0, 0.4]} lacet={-105} t={t} expr="determine" objetD={<Fleur s={0.5} ry={0} rx={-80} />} />},
	// 19c : le milieu du pont de nuit, une silhouette à contre-jour des lanternes
	{nom: "19c-silhouette", de: [19, 6.2, 1.2], vers: [0, 5.6, 0], fov: 36, ecl: ECL_PONT.nuitPont, sujet: [0.6, 8.6, -0.6], lieu: {nuit: true},
		scene: (t) => <Ac {...MAMAN_NUIT} nom="mN" pos={[0.6, yP(0.6), -0.6]} lacet={-95} t={t} expr="neutre" />},
	// 20a : maman se retourne, visage éclairé par la lanterne, l'écharpe brûlée en main
	{nom: "20a-maman-nuit", de: [8.4, 9.6, 3.4], vers: [0.6, 8.7, -0.3], fov: 34, flou: 3, ecl: ECL_PONT.nuitProche, sujet: [0.6, 8.9, -0.6], lieu: {nuit: true, echarpe: false},
		scene: (t) => <Ac {...MAMAN_NUIT} nom="mN" pos={[0.6, yP(0.6), -0.6]} lacet={70} t={t} expr="triste" a={{brasG: [40, 6, 60, 0, 0]}} objetG={<group position={[0, -0.3, 0.2]} rotation={[0, Math.PI / 2, 0]}><EcharpePendue t={t} long={1.1} vent={0.2} /></group>} />},
	// couverture : le pont moitié neige moitié été entre eux, Lou sur la berge hiver (bout gauche), Léo sur la berge été (bout droit), de face
	{nom: "couv", de: [0.3, 9, 94], vers: [0, 7.6, 0], fov: 58, ecl: ECL_PONT.etroit, sujet: [0, 8.6, 6], rayon: 14, lieu: {neigeProche: 1200},
		scene: (t) => <><Ac {...LOU} nom="lou" pos={[-18.8, 0, 8]} lacet={24} t={t} expr="sourire" taille={(LOU.taille ?? 1) * 2.7} /><Ac {...LEO_ETE} nom="leo" pos={[18.8, 0, 8]} lacet={-24} t={t} expr="sourire" taille={(LEO_ETE.taille ?? 1) * 2.7} /></>},
	// vue de contrôle : la rive été depuis le pont, plage et maisons
	{nom: "rive-ete", de: [10, 9, -2], vers: [40, 2, -40], fov: 46, ecl: ECL_PONT.ete, sujets: false},
	{nom: "rive-hiver", de: [-10, 9, 2], vers: [-46, 2, 30], fov: 46, ecl: ECL_PONT.hiver, sujets: false},
	{nom: "valise-insert", de: [-2.4, 2.8, 69.5], vers: [-5.9, 0.8, 64.2], fov: 36, flou: 2, ecl: ECL_PONT.hiver, sujets: false, lieu: {valise: true}},
];

const Scene: React.FC<{v: Vue}> = ({v}) => {
	const pret = usePret4(), t = v.t ?? T;
	const s = new THREE.Vector3(...W(v.sujet ?? v.vers));
	return (<>
		<Cam4 v={{de: V(...W(v.de)), vers: V(...W(v.vers)), fov: v.fov ?? 40, near: v.near ?? 0.3, far: 6000}} k={0} t={t} />
		<Eclairage4 amb="jour" {...v.ecl} cible={W(v.sujet ?? v.vers)} sujets={v.sujets === false ? [] : [s]} rayon={v.rayon ?? 3} flou={v.flou ?? 0} net={s} plageNette={v.flou ? undefined : 4000} />
		<group position={O}>
			<LieuPont t={t} {...v.lieu} />
			{pret && v.scene?.(t)}
		</group>
	</>);
};
const Prets: React.FC<{children: React.ReactNode}> = ({children}) => {const pret = usePret4(); return pret ? <>{children}</> : null;};

export const FICHE_PONT: (Vue | VueStudio)[] = [...STUDIO, ...VUES];
export const N_FICHE_PONT = FICHE_PONT.length;
export const NOMS_FICHE_PONT = FICHE_PONT.map((v) => v.nom);
export const FichePont: React.FC = () => {
	const f = useCurrentFrame(), ip = getInputProps() as {vue?: Partial<Vue>; nom?: string; section?: "persos" | "decor"};
	const liste: (Vue | VueStudio)[] = ip.section === "persos" ? STUDIO : ip.section === "decor" ? VUES : FICHE_PONT;
	const base = ip.nom ? FICHE_PONT.find((v) => v.nom === ip.nom)! : liste[Math.min(f, liste.length - 1)];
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
