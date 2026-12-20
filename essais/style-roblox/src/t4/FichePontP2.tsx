// Fiche de contrôle de « Le pont d'une seule fois » partie 2 (v11, 20/12/2026) : (1) les candidates de tête pour papa, (2) chaque nouveau
// personnage / variante en studio (tête face, 3/4, profil, puis en pied), l'écharpe nouée, (3) les décors nouveaux de `LieuPont` (prop `p2`).
// Entrée : `src/index-pont.tsx`. Une vue : `--props='{"nom":"…"}' --frames=0` ; surcharge `{"vue":{…}}` ; section `persos` | `decor`.
import React from "react";
import {AbsoluteFill, getInputProps, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Perso4Props, Tenue4, usePret4} from "./Perso4";
import {PersoVif4} from "./PersoVif4";
import {Cam4, V, V3} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {ECL_PONT, LieuPont, PONT, PropsPont} from "./LieuPont";
import {LEO_ETE, LOU, MAIRE_SKI, MAMAN_ETE} from "./TroupePont";
import {MAMAN_12, MAMAN_18, MAMIE_45, MAMIE_HIVER, PANIER, PAPA, PAPA_12, PEAU_PAPA, sansEcharpe} from "./TroupePontP2";
import {EcharpeNouee, OreillesDecollees, PaireCerises} from "./AccessoiresPontP2";
import {EcharpeEnMain, Fleur, Valise} from "./AccessoiresPont";
import {pontsVilleListe} from "./DecorPontP2";
import {MAMAN_NUIT, LEO_PULL, figurantEte, figurantHiverPont} from "./TroupePont";
import {yPont} from "./LieuPont";
import {TETES_FIGURANTS} from "./Troupe4";
import {tailleM} from "./AccessoiresLutins";
import "./VisagesPont";
import {AcP2, Couple, leoFenetre} from "./PontP2";

const O = PONT.O;
const W = (p: V3): V3 => [p[0] + O[0], p[1] + O[1], p[2] + O[2]];
const T = 1.3;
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
	<Studio /><Cam4 v={{de: V(0, 3.2, 70), vers: V(0, 3.0, 0), fov: 10.5}} k={0} t={0} />
	<Perso4 nom="P" ouverts pos={[0, 0, 0]} lacet={lacet} t={T} ampl={0} {...tn} expr="sourire" a={a} {...extra} />
</>});
const nouee = (lacet: number, nom: string, rapproche = false): VueStudio => {
	const kA = 0.993, kB = 0.954, d = 1.75, yc = 3.88 * 0.975, a: Perso4Props["a"] = {cou: [0, 0, 15]}, b: Perso4Props["a"] = {cou: [0, 0, -15]};
	return {nom, studio: true, rendu: () => <>
		<Studio /><Cam4 v={{de: V(0, rapproche ? 4.6 : 3.6, 46), vers: V(0, rapproche ? 4.3 : 3.4, 0), fov: rapproche ? 7.5 : 11}} k={0} t={0} />
		<group rotation={[0, THREE.MathUtils.degToRad(lacet), 0]}>
			<Perso4 nom="A" ouverts pos={[-d / 2, 0, 0]} lacet={0} t={T} ampl={0} {...sansEcharpe({...MAMAN_ETE, extraTete: undefined})} expr="sourire" a={a} />
			<Perso4 nom="B" ouverts pos={[d / 2, 0, 0]} lacet={0} t={T} ampl={0} {...MAMIE_HIVER} extraTete={MAMIE_HIVER.extraTete} habit={{type: "mesure", modele: "manteauPrune", c1: "#6e2f58", botte: "#4a3a30", gant: "#3a2a38"}} expr="sourire" a={b} />
			<EcharpeNouee p={[0, yc, 0]} ry={0} d={d} k={(kA + kB) / 2} />
		</group>
	</>};
};
const PERSOS: [string, Tenue4, Perso4Props["expr"][], number?][] = [
	["papa", PAPA, ["sourire", "malice", "neutre"]], ["papa12", PAPA_12, ["joie", "sourire", "neutre"]], ["maman12", MAMAN_12, ["sourire", "neutre", "triste"]],
	["maman18", MAMAN_18, ["neutre", "determine", "triste"]], ["mamie-hiver", MAMIE_HIVER, ["sourire", "triste", "neutre"]], ["mamie45", MAMIE_45, ["neutre", "sourire", "determine"]],
];
const candidate = (i: number): VueStudio => {
	const [img, dy] = TETES_FIGURANTS[i], fig = `fig${i + 1}`; void fig;
	const tn: Tenue4 = {visageImage: img, visageYeuxY: dy, visageBoucheY: -0.05, peau: PEAU_PAPA, cheveux: "#4a2c1a", cheveux2: "#6a4228", coiffure: "meches", taille: tailleM(1.72),
		habit: PAPA.habit, extraTete: <OreillesDecollees peau={PEAU_PAPA} />};
	return tete(tn, 0, "sourire", `cand-${i + 1}`);
};
export const STUDIO: VueStudio[] = [
	...TETES_FIGURANTS.map((_, i) => candidate(i)),
	...PERSOS.flatMap(([n, tn, ex]) => [tete(tn, 0, ex[0], `${n}-face`), tete(tn, 35, ex[1], `${n}-34`), tete(tn, 90, ex[2], `${n}-profil`),
		pied(tn, `${n}-pied`, 25, undefined, n === "papa12" ? {objetG: PANIER} : n === "maman18" ? {objetD: <group position={[0, -0.0, 0]}><Valise p={[0, -1.5 * 0.9, 0]} s={0.9} ry={90} /></group>} : n === "papa" ? {objetD: <PaireCerises p={[0, -0.2, 0.1]} s={1.2} />} : undefined)]),
	pied(PAPA, "papa-dos", 160), pied(MAMAN_18, "maman18-dos", 160), pied(MAMIE_HIVER, "mamie-dos", 160),
	pied(MAMIE_HIVER, "mamie-echarpe", 20, {brasG: [40, 6, 60, 0, 0], brasD: [40, 6, 60, 0, 0]}, {objetG: <EcharpeEnMain t={T} long={1.1} />}),
	nouee(0, "nouee-face"), nouee(35, "nouee-34g"), nouee(-35, "nouee-34d"), nouee(180, "nouee-dos"), nouee(0, "nouee-gros", true),
];

// ---------------------------------------------------------------- décor (coordonnées LOCALES de LieuPont)
type Vue = {nom: string; studio?: false; de: V3; vers: V3; fov?: number; flou?: number; ecl: Partial<Eclairage4Props>; sujet?: V3; rayon?: number; near?: number; sujets?: boolean;
	t?: number; lieu?: Partial<PropsPont>; sepia?: number; scene?: (t: number) => React.ReactNode};
const Ac: React.FC<Perso4Props & {vif?: number}> = (p) => <PersoVif4 ouverts vif={0.5} {...p} />;
const LOU_P = PONT.etroit.lou, LEO_P = PONT.etroit.leo;
const P2 = (o: NonNullable<PropsPont["p2"]>) => o;
export const VUES: Vue[] = [
	// l'étroit : pont bancal (avancement 0,5 puis 1), de profil et de 3/4
	{nom: "bancal-05", de: [0, 5.0, 86], vers: [0, 2.2, 62], fov: 40, ecl: ECL_PONT.etroit, sujets: false, lieu: {neigeProche: 1500, p2: P2({pontBancal: 0.5})}},
	{nom: "bancal-1", de: [0, 5.0, 86], vers: [0, 2.2, 62], fov: 40, ecl: ECL_PONT.etroit, sujets: false, lieu: {neigeProche: 1500, p2: P2({pontBancal: 1})}},
	{nom: "bancal-1-gros", de: [-4, 5.0, 74], vers: [1.5, 1.3, 62], fov: 40, ecl: ECL_PONT.etroit, sujets: false, lieu: {neigeProche: 1500, p2: P2({pontBancal: 1})}},
	{nom: "bancal-1-dessus", de: [9, 9.0, 70], vers: [-1.5, 1.0, 62], fov: 40, ecl: ECL_PONT.etroit, sujets: false, lieu: {neigeProche: 800, p2: P2({pontBancal: 1})}},
	// ponts de la ville : plan aérien comme le 1a de la p1 (carte postale)
	{nom: "villes-05", de: [3, 60, 100], vers: [0, 4, -50], fov: 50, ecl: ECL_PONT.aerien, sujets: false, lieu: {neigeTaille: 1.0, neigeProche: 0, rideau2: false, neigeLarge: true, p2: P2({pontsVille: 0.5})}},
	{nom: "villes-1", de: [3, 60, 100], vers: [0, 4, -50], fov: 50, ecl: ECL_PONT.aerien, sujets: false, lieu: {neigeTaille: 1.0, neigeProche: 0, rideau2: false, neigeLarge: true, p2: P2({pontsVille: 1})}},
	{nom: "villes-1-haut", de: [6, 150, 172], vers: [0, 0, -46], fov: 46, ecl: ECL_PONT.aerien, sujets: false, lieu: {neigeTaille: 1.4, neigeProche: 0, p2: P2({pontsVille: 1})}},
	{nom: "villes-13a", de: [-6, 30, 62], vers: [0, 0, 8], fov: 46, ecl: ECL_PONT.ete, sujets: false, lieu: {neigeProche: 0, p2: P2({pontsVille: 0.5})}},
	{nom: "baguettes", de: [14, 8, 42], vers: [-2, 1.0, 22], fov: 42, ecl: ECL_PONT.ete, sujets: false, lieu: {p2: P2({pontsVille: 0.5})}},
	{nom: "payant", de: [-14, 9, -8], vers: [8, 1.5, -30], fov: 44, ecl: ECL_PONT.ete, sujets: false, lieu: {p2: P2({pontsVille: 0.5})}},
	{nom: "carton", de: [-20, 13, 50], vers: [0, 1.0, 32], fov: 42, ecl: ECL_PONT.ete, sujets: false, lieu: {p2: P2({pontCarton: true})}},
	{nom: "carton-gros", de: [-9, 7, 41], vers: [2, 1.0, 32], fov: 40, ecl: ECL_PONT.ete, sujets: false, lieu: {p2: P2({pontCarton: true})}},
	// fenêtre de Léo, la nuit : dehors vers la maison, puis contrechamp vers le pont
	{nom: "fenetre-dehors", de: [27, 4.4, 66], vers: [40, 3.2, 72], fov: 36, ecl: ECL_PONT.nuitProche, sujets: false, lieu: {nuit: true, p2: P2({fenetreLeo: true})}},
	{nom: "fenetre-contre", de: [38.5, 3.4, 76], vers: [0, 5.0, 4], fov: 30, ecl: ECL_PONT.nuitPont, sujets: false, lieu: {nuit: true, p2: P2({fenetreLeo: true})}},
	// champ de fleurs de Lou, dans la montagne
	{nom: "champ", de: [-70, 3.2, 232], vers: [-100, 1.2, 260], fov: 44, ecl: ECL_PONT.hiver, sujets: false, lieu: {neigeProche: 2500, p2: P2({champLou: true, trou: true})}},
	{nom: "champ-large", de: [-70, 14, 215], vers: [-110, 0.5, 265], fov: 50, ecl: ECL_PONT.hiver, sujets: false, lieu: {neigeProche: 0, p2: P2({champLou: true, trou: true})}},
	// vieux pont dans la brume, au fond du cadrage du 18c (3/4 arrière de Léo sur son pont, regard vers l'aval)
	{nom: "vieux-pont", de: [5, 5.8, 55], vers: [0, 3.4, 170], fov: 30, ecl: ECL_PONT.etroit, sujets: false, lieu: {neigeProche: 600, p2: P2({pontBancal: 1, vieuxPont: true})}},
	{nom: "vieux-pont-gros", de: [2, 6, 120], vers: [0, 3.5, 170], fov: 30, ecl: ECL_PONT.etroit, sujets: false, lieu: {neigeProche: 0, p2: P2({vieuxPont: true})}},
	// vues test : 1a carte postale de nuit (silhouettes au milieu du pont), 3a au sépia
	{nom: "1a-nuit", de: [3, 60, 100], vers: [0, 4, -50], fov: 50, ecl: ECL_PONT.nuitPont, sujets: false, lieu: {nuit: true, neigeTaille: 1.0, neigeProche: 0, rideau2: false, neigeLarge: true}},
	{nom: "3a-sepia", de: [0, 6.4, 100], vers: [0, 3.6, 62], fov: 50, ecl: ECL_PONT.etroit, sujet: [0, 4, 62], sepia: 1, lieu: {neigeProche: 1500},
		scene: (t) => <><Ac {...MAMAN_12} nom="m12" pos={LOU_P} lacet={55} t={t} expr="sourire" /><Ac {...PAPA_12} nom="p12" pos={LEO_P} lacet={-55} t={t} expr="joie" /></>},
	{nom: "4b-papa-terrasse", de: [24, 8, 60], vers: [38.5, 4.5, 76], fov: 40, ecl: ECL_PONT.ete, sujet: [38.5, 4.5, 76], lieu: {},
		scene: (t) => <Ac {...PAPA} nom="papa" pos={[38.5, 0.3, 76]} lacet={-90} t={t} expr="sourire" />},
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


// ---------------------------------------------------------------- corrections demandées après la première fiche (planche `corrections-1.jpg`)
const NUIT_CLAIRE = {...ECL_PONT.nuitPont, ciel: "#27408a", brume: ["#2c3f80", 160, 1200], hemi: ["#b4c8ff", "#5a6cae", 3.0], soleil: {c: "#d8e4ff", i: 5.2, dir: [50, 40, -60], ombre: 80}} as Partial<Eclairage4Props>;
const passantsPonts = (t: number) => {
	const L = pontsVilleListe(0.5).filter((b) => b.z > 6 && b.z < 62 && [0, 1, 2, 7].includes(b.t)).slice(0, 7);
	return <>{L.map((b, i) => <Ac key={i} {...(i % 2 ? figurantEte(30 + i) : figurantHiverPont(30 + i))} nom={`pp${i}`} pos={[(i % 3 - 1) * 4 - 1, b.y + 0.1, b.z]} lacet={i % 2 ? 90 : -90} t={t} expr="sourire" />)}</>;
};
export const COR: (Vue | VueStudio)[] = [
	tete(MAMAN_12, 0, "sourire", "c-maman12-face"), tete(MAMAN_12, 35, "neutre", "c-maman12-34"), tete(MAMAN_12, 90, "neutre", "c-maman12-profil"),
	{nom: "c-baguettes", de: [12, 12, 38], vers: [-2, 1.0, 22], fov: 40, ecl: ECL_PONT.ete, sujets: false, lieu: {p2: P2({pontsVille: 0.5})}},
	{nom: "c-baguettes-gros", de: [4, 6.5, 29], vers: [-4, 0.8, 22], fov: 36, ecl: ECL_PONT.ete, sujets: false, lieu: {p2: P2({pontsVille: 0.5})}},
	{nom: "c-champ", de: [-100, 5.5, 251], vers: [-100, 0.6, 260.5], fov: 36, ecl: ECL_PONT.hiver, sujets: false, lieu: {neigeProche: 1200, p2: P2({champLou: true, trou: true})}},
	{nom: "c-champ-large", de: [-70, 12, 220], vers: [-110, 0.5, 290], fov: 56, ecl: ECL_PONT.hiver, sujets: false, lieu: {neigeProche: 0, p2: P2({champLou: true, trou: true})}},
	{nom: "c-vieux-pont-18c", de: [-1, 6.2, 36], vers: [-9, 3.4, 108], fov: 52, ecl: ECL_PONT.etroit, sujet: [1.5, 4.5, 62], lieu: {neigeProche: 500, p2: P2({pontBancal: 1, vieuxPont: true, vieuxZ: 125})},
		scene: (t) => <><Ac {...LEO_PULL} nom="leo18" pos={[1.6, 0.8, 62]} lacet={-55} t={t} expr="sourire" objetD={<Fleur s={0.5} rx={-80} />} /><Ac {...LOU} nom="lou18" pos={LOU_P} lacet={125} t={t} expr="sourire" a={{brasD: [150, 20, 20, 0, 0]}} /></>},
	{nom: "c-vieux-pont-gros", de: [-26, 5, 100], vers: [-6, 2.2, 125], fov: 38, ecl: ECL_PONT.etroit, sujets: false, lieu: {neigeProche: 0, p2: P2({vieuxPont: true, vieuxZ: 125})}},
	{nom: "c-1a-nuit", de: [3, 46, 78], vers: [0, 3.0, -34], fov: 46, ecl: NUIT_CLAIRE, sujets: false, lieu: {nuit: true, neigeTaille: 0.45, neigeProche: 0, rideau2: false, neigeLarge: true, p2: P2({luciolesPlus: true, halosPont: true})},
		scene: (t) => <><Ac {...MAMAN_NUIT} nom="m1a" pos={[-2.3, yPont(-2.3), 0]} lacet={80} t={t} expr="neutre" taille={2.0} /><Ac {...LEO_PULL} nom="l1a" pos={[2.3, yPont(2.3), 0]} lacet={-80} t={t} expr="neutre" taille={2.0} /></>},
	{nom: "c-villes-05", de: [3, 60, 100], vers: [0, 4, -50], fov: 50, ecl: ECL_PONT.aerien, sujets: false, lieu: {neigeTaille: 1.0, neigeProche: 0, rideau2: false, neigeLarge: true, p2: P2({pontsVille: 0.5})}},
	{nom: "c-villes-1", de: [3, 60, 100], vers: [0, 4, -50], fov: 50, ecl: ECL_PONT.aerien, sujets: false, lieu: {neigeTaille: 1.0, neigeProche: 0, rideau2: false, neigeLarge: true, p2: P2({pontsVille: 1})}},
	{nom: "c-villes-1-mer", de: [10, 140, 200], vers: [0, 0, -120], fov: 52, ecl: ECL_PONT.aerien, sujets: false, lieu: {neigeTaille: 1.4, neigeProche: 0, p2: P2({pontsVille: 1})}},
	{nom: "c-13a", de: [-6, 30, 62], vers: [0, 0, 8], fov: 46, ecl: ECL_PONT.ete, sujets: false, lieu: {neigeProche: 0, p2: P2({pontsVille: 0.5})}, scene: (t) => passantsPonts(t)},
	{nom: "c-bancal-porte", de: [4, 6.0, 72], vers: [3.2, 0.8, 62], fov: 36, ecl: ECL_PONT.etroit, sujets: false, lieu: {neigeProche: 600, p2: P2({pontBancal: 1})}},
];
export const NOMS_COR = COR.map((v) => v.nom);


// ---------------------------------------------------------------- vues de test de l'épisode (positions des acteurs de PontP2)
export const TESTS: (Vue | VueStudio)[] = [
	{nom: "t-fenetre-60", de: [34, 4.6, 67], vers: [38.0, 3.9, 72], fov: 34, ecl: ECL_PONT.nuitProche, sujets: false, lieu: {nuit: true, echarpe: false, p2: {fenetreLeo: true}}, scene: (t) => <AcP2 {...leoFenetre(t, 60, {expr: "triste"})} />},
	{nom: "t-fenetre-30", de: [27, 5, 66], vers: [38.0, 4.2, 72], fov: 38, ecl: ECL_PONT.nuitProche, sujets: false, lieu: {nuit: true, echarpe: false, p2: {fenetreLeo: true}}, scene: (t) => <AcP2 {...leoFenetre(t, 34, {expr: "determine"}, -0.22)} />},
	{nom: "t-fenetre-large", de: [24, 6, 60], vers: [38.5, 3.8, 72], fov: 44, ecl: ECL_PONT.nuitProche, sujets: false, lieu: {nuit: true, echarpe: false, p2: {fenetreLeo: true}}, scene: (t) => <AcP2 {...leoFenetre(t, 60, {expr: "triste"})} />},
	{nom: "t-couple", de: [-17.7, 4.6, 40], vers: [-17.7, 4.0, 32.4], fov: 28, ecl: ECL_PONT.hiver, sujets: false, lieu: {neigeProche: 1500, p2: {degage: [-17.5, 44, 13]}}, scene: (t) => <Couple t={t} roule={9} larmes={1} joie={1} />},
	{nom: "t-couple-large", de: [-14, 6, 46], vers: [-17.7, 3.6, 32.4], fov: 40, ecl: ECL_PONT.hiver, sujets: false, lieu: {neigeProche: 600, p2: {degage: [-17.5, 44, 13]}}, scene: (t) => <Couple t={t} roule={9} larmes={0} joie={1} />},
];

export const FICHE_PONT_P2: (Vue | VueStudio)[] = [...STUDIO, ...VUES];
export const N_FICHE_PONT_P2 = Math.max(FICHE_PONT_P2.length, COR.length);
export const NOMS_FICHE_PONT_P2 = FICHE_PONT_P2.map((v) => v.nom);
export const FichePontP2: React.FC = () => {
	const f = useCurrentFrame(), ip = getInputProps() as {vue?: Partial<Vue>; nom?: string; section?: "persos" | "decor" | "corrections" | "tests"};
	const liste: (Vue | VueStudio)[] = ip.section === "persos" ? STUDIO : ip.section === "decor" ? VUES : ip.section === "corrections" ? COR : ip.section === "tests" ? TESTS : FICHE_PONT_P2;
	const base = ip.nom ? FICHE_PONT_P2.find((v) => v.nom === ip.nom)! : liste[Math.min(f, liste.length - 1)];
	const v = base.studio ? null : {...(base as Vue), ...(ip.vue ?? {})};
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			{base.studio ? (
				<ThreeCanvas width={1080} height={1920} dpr={1} shadows gl={{antialias: true, toneMapping: THREE.NoToneMapping}}><Prets>{base.rendu()}</Prets></ThreeCanvas>
			) : (
				<div style={{position: "absolute", inset: 0, filter: v!.sepia ? `sepia(${v!.sepia}) saturate(0.7) contrast(1.08) brightness(1.05) hue-rotate(-4deg)` : undefined}}>
					<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}><Scene v={v!} /></ThreeCanvas>
				</div>
			)}
		</AbsoluteFill>
	);
};
void LEO_ETE; void LOU; void MAIRE_SKI;
