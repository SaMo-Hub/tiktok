// Planches de référence de « Le minuteur » (v17/v20), rendues en images : `FichePersosMN` (1 image = 1 vue), `FicheGroupeMN`,
// `FicheMinuteurMN` (inserts du minuteur), `FicheDecorsMN` (un lieu par image), `PhotoGrandPereMN` (portrait du cadre).
// Entrée : src/index-v17.tsx ; assemblage : /usr/bin/python3 outils/planche_minuteur.py.
import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Perso4Props, Tenue4, repereMain4, usePret4} from "./Perso4";
import {Cam4, V, V3} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {ADOS, COUPLE, GRANDPERE, HUGO, HUGO_TREMPE, INFIRMIERE, LILA, LILA_ADO, LILA_BLOUSE, LILA_MARIEE, LILA_PYJAMA, LILA_VELO, LILA_VIEILLE, MAMAN, MEDECIN, MEDECIN_DOSSIER, PASSANTS, PERSOS_MN, avecMinuteur} from "./TroupeMinuteur";
import {CabinetMN, ChambreLilaMN, CouloirMN, CuisineMN, ECL_MN, ForaineMN, HopitalMN, JardinMN, OrageMN, COUETTE, RestaurantMN, RueMN, SalonMN, ToitMN, voieHuit} from "./LieuMinuteur";
import {BolGlace, Couverture, DonDore, MinuteurPoignet, Oreiller, Pancakes, Vernis} from "./ObjetsMinuteur";

type Vue = {nom: string; rendu: () => React.ReactNode; fond?: string};
const Studio: React.FC<{fond?: string}> = ({fond = "#2a2c33"}) => (<>
	<color attach="background" args={[fond]} />
	<hemisphereLight args={["#fff6f0", "#d8c8c0", 1.5]} />
	<directionalLight position={[6, 12, 20]} intensity={0.9} />
	<directionalLight position={[-8, 6, -14]} intensity={0.35} />
</>);
const P: React.FC<Partial<Perso4Props> & {tn: Tenue4; nom?: string}> = ({tn, nom = "T", ...o}) => {const pret = usePret4(); return pret ? <Perso4 ouverts pos={[0, 0, 0]} lacet={0} t={1.3} ampl={0} expr="neutre" {...tn} {...o} nom={nom} /> : null;};
const cam = (de: V3, vers: V3, fov: number) => <Cam4 v={{de: V(...de), vers: V(...vers), fov}} k={0} t={0} />;

// ---------------------------------------------------------------- personnages : face, 3/4, profil
const gros = (nom: string, tn: Tenue4, lacet: number, expr: Perso4Props["expr"] = "neutre"): Vue => {const T = tn.taille ?? 1; return {nom, rendu: () => <><Studio />{cam([0, 4.55 * T, 40], [0, 4.55 * T, 0], 3.5 * T)}<P tn={tn} lacet={lacet} expr={expr} /></>};};
const LISTE: [string, Tenue4][] = [...PERSOS_MN, ...PASSANTS.map((t, i) => [`passant ${i + 1}`, t] as [string, Tenue4]), ["ado 1", ADOS[0]], ["ado 2", ADOS[1]], ["couple H", COUPLE[0]], ["couple F", COUPLE[1]], ["infirmière", INFIRMIERE]];
const VUES_P: Vue[] = [
	...PERSOS_MN.flatMap(([n, t]) => [0, 40, 90].map((l) => gros(`${n}|${l}`, t, l))),
	// figurants : 3/4 seulement
	...LISTE.slice(PERSOS_MN.length).map(([n, t]) => gros(`${n}|35`, t, 35)),
	// expressions des héros
	...(["sourire", "rire", "triste", "surpris"] as const).map((e) => gros(`Hugo ${e}`, HUGO, 0, e)),
	...(["sourire", "rire", "triste", "malheureux"] as const).map((e) => gros(`Lila ${e}`, LILA, 0, e as Perso4Props["expr"])),
];
export const N_PERSOS_MN = VUES_P.length;
export const NOMS_P = VUES_P.map((v) => v.nom);

// ---------------------------------------------------------------- groupes en pied à la même échelle
const REPOS = {brasD: [0, 4], brasG: [0, 4]} as Perso4Props["a"];
const G1: Tenue4[] = [HUGO, LILA, MAMAN, MEDECIN_DOSSIER, GRANDPERE, HUGO_TREMPE, LILA_PYJAMA, LILA_BLOUSE];
const G2: Tenue4[] = [LILA, LILA_VELO, LILA_ADO, LILA_MARIEE, LILA_VIEILLE, ...ADOS, ...COUPLE, INFIRMIERE];
const groupe = (l: Tenue4[], nom: string): Vue => ({nom, rendu: () => <><Studio />{cam([0, 3.2, 146], [0, 2.9, 0], 0.52 * Math.max(8, l.length))}
	{l.map((tn, i) => <P key={i} nom={`g${i}`} tn={tn} pos={[(i - (l.length - 1) / 2) * 4.3, 0, 0]} a={REPOS} expr="sourire" />)}</>});
const VUES_G: Vue[] = [groupe(G1, "famille"), groupe(G2, "âges de Lila et figurants"), groupe(PASSANTS, "passants")];
export const N_GROUPE_MN = VUES_G.length;

// ---------------------------------------------------------------- le minuteur
/** Point et normale du cadran (repère monde) du poignet gauche. */
export const cadran = (p: Perso4Props) => {
	const m = repereMain4(p, 1);
	const c = new THREE.Vector3(0, 0.45, 0.66).applyMatrix4(m), n = new THREE.Vector3(0, 0, 1).transformDirection(m), haut = new THREE.Vector3(0, 1, 0).transformDirection(m);
	return {c, n, haut};
};
const insert = (nom: string, tn: Tenue4, texte: string, lacet = 0): Vue => ({nom, rendu: () => {
	const t = avecMinuteur(tn, {texte}), a = {brasG: [8, 16, 0, 0]} as Perso4Props["a"];
	const props = {...t, nom: "T", pos: [0, 0, 0] as V3, lacet, t: 1.3, a, ampl: 0} as Perso4Props;
	const {c, n} = cadran(props), T = tn.taille ?? 1;
	const de = c.clone().addScaledVector(n, 11).add(new THREE.Vector3(0.4, 0.9, 0));
	return <><Studio fond="#3a3440" />{cam([de.x, de.y, de.z], [c.x, c.y, c.z], 13 * T)}<P tn={t} lacet={lacet} a={a} /></>;
}});
const moyen = (nom: string, tn: Tenue4, texte: string): Vue => ({nom, rendu: () => {
	const t = avecMinuteur(tn, {texte}), a = {brasG: [48, -8, 28, 0], cou: [16, -14, 0]} as Perso4Props["a"];
	const T = tn.taille ?? 1;
	return <><Studio />{cam([3.5, 7.4 * T, 22], [0.5, 3.5 * T, 0], 19 * T)}<P tn={t} a={a} expr="triste" regard={[0.5, -0.6]} /></>;
}});
const VUES_M: Vue[] = [
	insert("2 J 21:14:06 (Lila)", LILA, "2 J 21:14:06"), insert("68 A 114 J (Hugo)", HUGO, "68 A 114 J"), insert("00:49:12 (Lila, blouse)", LILA_BLOUSE, "00:49:12"), insert("70 A (Lila)", LILA_BLOUSE, "70 A"),
	moyen("au poignet, plan moyen (Hugo)", HUGO, "68 A 114 J"), moyen("au poignet (Lila)", LILA, "2 J 21:14:06"),
	{nom: "les deux poignets", rendu: () => {
		const a1 = {brasG: [38, -4, 20, 0]} as Perso4Props["a"], a2 = {brasD: [38, -4, 20, 0], brasG: [6, 6]} as Perso4Props["a"];
		const h = avecMinuteur(HUGO, {texte: "68 A 114 J"}), l = avecMinuteur(LILA, {texte: "00:49:12"});
		return <><Studio fond="#3a3440" />{cam([-1.3, 8, 17], [-0.1, 2.3, 1], 24)}<P tn={h} pos={[-2.5, 0, 0]} a={a1} /><P tn={l} pos={[1.2, 0.7, 0.3]} a={a1} /></>;
	}},
	{nom: "le boîtier seul", rendu: () => <><Studio />{cam([1.6, 1.2, 7], [0, 0.45, 0], 22)}<group rotation={[0, -0.2, 0]}><MinuteurPoignet texte="2 J 21:14:06" /><mesh position={[0, 0.4, 0]}><boxGeometry args={[1, 3.4, 1]} /><meshStandardMaterial color="#f6d0b4" /></mesh></group></>},
];
export const N_MINUTEUR_MN = VUES_M.length;

// ---------------------------------------------------------------- les décors
const lieu = (nom: string, ecl: Partial<Eclairage4Props>, de: V3, vers: V3, fov: number, sujets: V3[], contenu: React.ReactNode, cible?: V3): Vue => ({nom, rendu: () => <>
	{cam(de, vers, fov)}<Eclairage4 amb="jour" {...ecl} cible={cible ?? sujets[0] ?? vers} sujets={sujets.map((s) => V(...s))} rayon={4.5} />{contenu}</>});
const assis = {jambeD: -88, jambeG: -88} as unknown as Perso4Props["a"];
const sur = (s: V3): V3 => [s[0], s[1] + 3.8, s[2]];
const PL = (tn: Tenue4, pos: V3, lacet: number, expr: Perso4Props["expr"] = "sourire", a: Perso4Props["a"] = REPOS, nom = "A") => <P nom={nom} tn={tn} pos={pos} lacet={lacet} expr={expr} a={a} />;
const u0 = 0.39;
const FOULE: [number, number, number, number][] = [[11, 1, -30, 0], [9, -4, 200, 2], [-10, -5, 140, 3], [12, -11, 30, 5], [-4, -13, 180, 6], [2.5, -18, -60, 7], [-13, -15, 60, 1], [16, -1, -70, 4]];
const VUES_D: Vue[] = [
	lieu("jardin (devant)", ECL_MN.jardin, [4, 7.5, 33], [-1, 4.4, -4], 46, [[-1.6, 3.8, 3], [1.8, 2.8, 3]], <><JardinMN t={1} />{PL(HUGO, [-1.6, 0, 3], 8)}{PL(LILA, [1.8, 0, 3], -10, "rire", REPOS, "B")}</>),
	lieu("jardin la nuit (derrière)", ECL_MN.jardinNuit, [3, 3.2, 24], [-1, 6.6, -6], 52, [[-1.4, 3.8, 3], [1.6, 2.8, 3]], <><JardinMN t={1} nuit derriere />{PL(HUGO, [-1.4, 0, 3], 14)}{PL(LILA_PYJAMA, [1.6, 0, 3], -16, "sourire", {brasD: [150, 16]} as Perso4Props["a"], "B")}</>),
	lieu("cuisine et escalier (matin)", ECL_MN.interieur, [0, 6.6, 9.6], [0.8, 3.9, -4], 62, [[-4, 3.8, -5.4], [3, 2.6, -3.6]], <><CuisineMN t={1} />{PL(HUGO, [-3, 0, -5.6], 160, "sourire", {brasD: [60, 6]} as Perso4Props["a"])}<P nom="B" tn={LILA_PYJAMA} pos={[3, -0.02, -3.7]} lacet={0} expr="rire" a={assis} /><group position={[3, 2.62, -0.4]}><Pancakes s={0.8} /></group></>),
	lieu("cuisine la nuit (Hugo derrière les barreaux)", ECL_MN.cuisineNuit, [-8, 6.2, 9], [4, 4.2, -3], 66, [[0, 3.8, -4], [9.6, 5, -0.5]], <><CuisineMN t={1} nuit />{PL(MAMAN, [0, 0, -4.6], 170, "triste")}<P nom="B" tn={HUGO} pos={[8.4, 2.4, -0.6]} lacet={-70} expr="triste" a={REPOS} /></>),
	lieu("couloir et porte d'Hugo (nuit)", ECL_MN.chambreSoir, [4.4, 6.2, 11.6], [-0.4, 3.6, 0], 56, [[-0.8, 2.6, 2]], <><CouloirMN t={1} />{PL(LILA_PYJAMA, [-0.8, 0, 1.9], 150, "triste", {brasD: [110, -6, 40]} as Perso4Props["a"])}</>),
	lieu("chambre d'Hugo (la nuit)", ECL_MN.chambreSoir, [1.2, 8, -0.8], [0, 3, -10.5], 78, [[-5.6, 3, -8], [3, 3, -9]], <><CouloirMN t={1} targette={1} /><P nom="A" tn={HUGO} pos={[-0.7, 0.2, -7.0]} lacet={12} expr="triste" a={assis} /></>),
	lieu("chambre d'Hugo (la porte, verrou)", ECL_MN.chambreSoir, [5.6, 6.4, -11.2], [-1.2, 3.2, -1], 62, [[0, 2.6, -1.4], [-0.2, 2.4, -3]], <><CouloirMN t={1} targette={1} /><P nom="A" tn={HUGO} pos={[-0.2, -1.55, -1.3]} lacet={180} expr="triste" a={{jambeD: -88, jambeG: -88, cou: [20, 0, 0]} as unknown as Perso4Props["a"]} /></>),
	lieu("chambre de Lila (soir)", ECL_MN.chambreSoir, [5.2, 8.2, 9.2], [-2.4, 3.2, -4.4], 58, [[0, 2.8, -3], [-4, 3, -4.6]], <><ChambreLilaMN t={1} soir />{PL(LILA_PYJAMA, [0.2, 0, -3], 20)}</>),
	lieu("chambre de Lila (matin, oreiller trempé)", ECL_MN.interieur, [0.6, 9.2, 0.6], [-3.8, 2.4, -6.8], 52, [[-4, 2.6, -6]], <><ChambreLilaMN t={1} trempe sansCouverture /><group position={[-4, 1.9, -5.35]} rotation={[-Math.PI / 2 + 0.2, 0, 0]}><P nom="A" tn={LILA_PYJAMA} expr="calme" /></group><Couverture cle="fiche-lit" p={[-4, 2.3, -5.0]} w={4.15} l={5.0} h={0.8} m={COUETTE()} /></>),
	lieu("salon : cabane", ECL_MN.chambreSoir, [1.5, 6.4, 10.4], [-2.6, 3, -4], 58, [[-3.4, 2.6, -1.4]], <><SalonMN t={1} cabane soir /><P nom="A" tn={LILA} pos={[-3.6, -1.1, -1.8]} lacet={10} expr="rire" a={assis} /><group position={[-1.2, 0.3, -0.6]}><BolGlace /></group><group position={[-5.6, 0.3, -0.8]}><Vernis s={1.2} /></group></>),
	lieu("salon : buffet et photo", ECL_MN.interieur, [2.4, 6.4, 6.5], [5.4, 4, -8], 46, [[3.6, 3.8, -5.6]], <><SalonMN t={1} />{PL(HUGO, [2.6, 0, -5.8], 40)}</>),
	lieu("rue", ECL_MN.jardin, [-27, 10.5, 16], [2, 2.4, 4], 56, [[-2, 3.8, 4], [2.4, 3.8, 4.6]], <><RueMN t={1} />{PASSANTS.slice(0, 6).map((tn, i) => <P key={i} nom={`p${i}`} tn={tn} pos={[-10 + i * 4.1, 0, 3 + (i % 3) * 1.4]} lacet={i % 2 ? -70 : 60} expr="sourire" />)}</>, [0, 2, 4]),
	lieu("fête foraine (grand huit)", ECL_MN.foraine, [5, 6.4, 17], [6.6, 6.4, -12], 66, [sur(voieHuit(u0).p)], <><ForaineMN t={1} u={u0}>{[ADOS[0], ADOS[1], PASSANTS[1], PASSANTS[4]].map((tn, i) => <group key={i} position={[i % 2 ? 0.82 : -0.82, -1.0, i < 2 ? 0.95 : -1.15]} scale={0.62}><P nom={`a${i}`} tn={tn} expr={i < 2 ? "surpris" : "rire"} a={{jambeD: -88, jambeG: -88, brasD: [158, 12], brasG: [158, 12]} as unknown as Perso4Props["a"]} /></group>)}</ForaineMN>{PL(HUGO, [-4, 0, 3], 20)}{FOULE.map(([x, z, a, i]) => <P key={`f${i}`} nom={`f${i}`} tn={PASSANTS[i % 8]} pos={[x, 0, z]} lacet={a} expr="sourire" />)}</>, [0, 2, 0]),
	lieu("restaurant", ECL_MN.restaurant, [0, 6.6, 9.6], [0, 3.4, -3], 58, [[-2.9, 3, -2], [2.9, 3, -2]], <><RestaurantMN t={1} /><P nom="A" tn={COUPLE[0]} pos={[-2.9, -0.5, -2]} lacet={70} expr="sourire" a={assis} /><P nom="B" tn={COUPLE[1]} pos={[2.9, -0.5, -2]} lacet={-70} expr="gene" a={assis} /></>),
	lieu("cabinet du médecin", ECL_MN.cabinet, [1.5, 7.2, 9.6], [-0.2, 3.7, -5], 60, [[0, 3.6, -6], [-2.6, 3, 0.6]], <><CabinetMN t={1} /><P nom="A" tn={MEDECIN} pos={[0, -0.5, -6]} expr="triste" a={assis} /><P nom="B" tn={MAMAN} pos={[-2.6, -0.55, 0.6]} lacet={165} expr="triste" a={assis} /><P nom="C" tn={LILA} pos={[2.6, -0.05, 0.6]} lacet={200} expr="sourire" a={assis} /></>),
	lieu("hôpital la nuit d'orage", ECL_MN.hopitalNuit, [4, 8.6, 3.4], [-0.2, 2.8, -6], 58, [[-2, 3, -6], [6.4, 3.8, -6.4]], <><HopitalMN t={1.3} /><group position={[-2, 2.0, -3.95]} rotation={[-Math.PI / 2 + 0.2, 0, 0]}><P nom="A" tn={LILA_BLOUSE} expr="sourire" /></group><Couverture cle="fiche-hop" p={[-2, 2.4, -3.3]} w={3.9} l={6.0} h={0.75} c="#cfe6f4" />{PL(HUGO_TREMPE, [6.6, 0, -7], -30, "triste")}</>),
	lieu("le toit au lever du soleil", ECL_MN.toit, [1, 5.6, 15], [-3.2, 3.8, -6], 62, [[-6.6, 2.4, -2]], <><ToitMN t={1} lever={0.85} /><P nom="A" tn={HUGO} pos={[-5.4, -1.6, -1.6]} lacet={70} expr="sourire" a={{jambeD: -86, jambeG: -86, cou: [-4, 14, 0]} as unknown as Perso4Props["a"]} /></>),
	lieu("route et jardins sous l'orage", ECL_MN.orage, [3, 5.6, 22], [-1, 5, -8], 58, [[0, 3.8, 3]], <><OrageMN t={1} eclair={0.55} /><P nom="A" tn={HUGO_TREMPE} pos={[0, 0.3, 3]} lacet={35} incline={[14, 0]} expr="determine" a={{jambeD: [-55, 30], jambeG: [30, 70], brasD: [55, 8, 80], brasG: [-40, 10, 70]} as unknown as Perso4Props["a"]} /></>),
	lieu("la lumière dorée (hôpital, aube)", ECL_MN.hopitalAube, [3.4, 6.4, 8.4], [-0.2, 2.9, -0.6], 52, [[-2.2, 3.8, 0], [1.9, 2.9, 0]], <><HopitalMN t={1.3} aube /><group position={[0, 0, -0.5]}><P nom="A" tn={HUGO} pos={[-2.5, 0, 0]} lacet={50} expr="sourire" a={{brasG: [62, -8, 10]} as Perso4Props["a"]} /><P nom="B" tn={LILA_BLOUSE} pos={[2.1, 0, 0]} lacet={-50} expr="calme" a={{brasD: [70, -6, 6]} as Perso4Props["a"]} />
		<DonDore de={[-1.0, 3.0, 0.9]} vers={[1.2, 2.55, 0.9]} t={1.3} /></group></>),
];
export const N_DECORS_MN = VUES_D.length;
export const NOMS_D = VUES_D.map((v) => v.nom);

// ---------------------------------------------------------------- rendus
const Rendu: React.FC<{v: Vue; w: number; h: number}> = ({v, w, h}) => (
	<AbsoluteFill style={{backgroundColor: "#1d1f24"}}>
		<ThreeCanvas width={w} height={h} dpr={1} shadows gl={{antialias: true, toneMapping: THREE.NoToneMapping}}>{v.rendu()}</ThreeCanvas>
	</AbsoluteFill>
);
const image = (l: Vue[], f: number) => l[Math.min(f, l.length - 1)];
export const FichePersosMN: React.FC = () => <Rendu v={image(VUES_P, useCurrentFrame())} w={640} h={640} />;
export const FicheGroupeMN: React.FC = () => <Rendu v={image(VUES_G, useCurrentFrame())} w={2400} h={700} />;
export const FicheMinuteurMN: React.FC = () => <Rendu v={image(VUES_M, useCurrentFrame())} w={1080} h={1920} />;
export const FicheDecorsMN: React.FC = () => <Rendu v={image(VUES_D, useCurrentFrame())} w={1080} h={1920} />;
/** Portrait du grand-père (photo du cadre), 720 × 920, fond sépia clair. */
export const PhotoGrandPereMN: React.FC = () => <Rendu w={720} h={920} v={{nom: "photo", rendu: () => <><Studio fond="#c8a878" />{cam([0, 4.4, 40], [0, 4.35, 0], 4.5)}<P tn={GRANDPERE} lacet={8} expr={"joie"} a={{brasG: [2, 6]} as Perso4Props["a"]} /></>}} />;

// ---------------------------------------------------------------- planche des corrections (22/12) : seulement ce qui a changé
const C = (n: string) => PERSOS_MN.find(([x]) => x === n)![1];
const CHANGES: [string, Tenue4][] = [["LILA", C("LILA")], ["LILA ~10", C("LILA vélo ~10")], ["LILA ~17", C("LILA ado ~17")], ["LILA ~28", C("LILA mariée ~28")], ["LILA ~80", C("LILA ~80")],
	["MAMAN", C("MAMAN")], ["GRAND-PÈRE", C("GRAND-PÈRE")], ["MÉDECIN", C("MÉDECIN")], ["couple H", COUPLE[0]], ["couple F", COUPLE[1]], ["ado 1", ADOS[0]], ["ado 2", ADOS[1]]];
const AGES: [string, Tenue4][] = [["vélo ~10", C("LILA vélo ~10")], ["ado ~17", C("LILA ado ~17")], ["mariée ~28", C("LILA mariée ~28")], ["~80", C("LILA ~80")]];
export const CORRECTIONS_PERSOS: Vue[] = CHANGES.flatMap(([n, tn]) => [gros(`${n} face`, tn, 0), gros(`${n} 3/4`, tn, 35)]);
export const CORRECTIONS_AGES: Vue[] = [{nom: "les 4 âges en pied", rendu: () => <><Studio />{cam([0, 4.4, 60], [0, 3.1, 0], 12)}{AGES.map(([n, tn], i) => <P key={n} nom={n} tn={tn} pos={[(i - 1.5) * 4.4, 0, 0]} lacet={12} expr="sourire" />)}</>}];
export const N_CORR_P = CORRECTIONS_PERSOS.length;
export const CorrPersosMN: React.FC = () => <Rendu v={image(CORRECTIONS_PERSOS, useCurrentFrame())} w={640} h={640} />;
export const CorrAgesMN: React.FC = () => <Rendu v={image(CORRECTIONS_AGES, useCurrentFrame())} w={1920} h={1100} />;
