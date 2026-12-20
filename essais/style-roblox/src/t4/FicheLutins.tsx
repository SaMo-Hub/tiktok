// Fiche de contrôle de « Les lutins » (v03, ville-absurde, 17/12/2026) : personnages (4 angles en pied + 4 têtes, lumière neutre),
// rang de taille sur la place devant la toise, Biscotte, l'effet « pouf » image par image, accessoires.
// Rendu : ../../node_modules/.bin/remotion render src/index.ts FicheLutins episodes/v03-lutins-p1/fiches/brut --sequence --image-format=jpeg --concurrency=1
// puis /usr/bin/python3 outils/planche_lutins.py → episodes/v03-lutins-p1/fiches/*.jpg. `--props='{"section":"pouf"}'` = une section seule.
import React from "react";
import {AbsoluteFill, getInputProps, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Perso4Props, Tenue4, usePret4} from "./Perso4";
import {Cam4, V, V3} from "./Decor4";
import {Eclairage4} from "./Eclairage4";
import {TROUPE_LUTINS, PASSANT, PASSANT_LUTIN, MAMIE, MAMAN, BOULANGER, BOULANGER_LUTIN, MAIRE_TALONS, LEO_LUTIN, PAPI_LUTIN, MAMIE_LUTIN, MAMAN_MAISON, MAMAN_LUTIN, mereNoel, LEO_CHAUSSETTES, PAPI_LUTIN_PN, MAIRE_NUIT, MAIRE_LUTIN, MAIRE_PN, VIEUX_LUTIN} from "./TroupeLutins";
import {figurant} from "./Troupe4";
import {Barbe} from "./AccessoiresVille";
import {LEO_HIVER, PAPI_HIVER, MAIRE_HIVER} from "./TroupeHiver";
import {Biscotte, BiscotteProps} from "./Biscotte";
import {AfficheElecteur, BonnetPereNoel, ChaussureTalon, Enveloppe, LitMaire, Lettre, PelucheCroissant, PinceBarbecue, Pouf, SacCroquettes, TALON_H, Toise, Traineau, Tribune, poufRebond, poufTenue, toiseY} from "./AccessoiresLutins";
import {ECL_LUTINS, LUTINS, PlaceLutins} from "./LieuxLutins";

const NP = TROUPE_LUTINS.length, LACETS = [0, 40, 90, 180];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const W = (o: V3): V3 => add(o, LUTINS.place.O);
const Studio: React.FC<{fond?: string}> = ({fond = "#1d1f24"}) => (<>
	<color attach="background" args={[fond]} />
	<hemisphereLight args={["#fff6f0", "#d8b8ac", 1.5]} />
	<directionalLight position={[6, 12, 20]} intensity={0.9} />
	<directionalLight position={[-8, 6, -14]} intensity={0.35} />
</>);

// ---------------------------------------------------------------- sections
type Vue = {nom: string; rendu: (t: number) => React.ReactNode; plat?: boolean};
const enPied = (tenue: Tenue4, lacet: number): Vue => ({nom: "pied", plat: true, rendu: () => <><Studio /><Cam4 v={{de: V(0, 2.95, 70), vers: V(0, 2.95, 0), fov: 5.9}} k={0} t={0} /><Perso4 nom="T" ouverts pos={[0, tenue.extraPiedD ? TALON_H * (tenue.taille ?? 1) : 0, 0]} lacet={lacet} t={1.3} ampl={0} {...tenue} expr="neutre" /></>});
const teteV = (tenue: Tenue4, lacet: number): Vue => {const T = tenue.taille ?? 1; return {nom: "tete", plat: true, rendu: () => <><Studio /><Cam4 v={{de: V(0, 4.75 * T, 40), vers: V(0, 4.75 * T, 0), fov: 4.4 * T}} k={0} t={0} /><Perso4 nom="T" ouverts pos={[0, 0, 0]} lacet={lacet} t={1.3} ampl={0} {...tenue} expr={lacet === 180 ? "neutre" : lacet === 40 ? "sourire" : "neutre"} /></>};};

/** Personnage posé sur la place (repère local du lieu). */
const Pj: React.FC<{tn: Tenue4; p: V3; lacet: number; a?: Perso4Props["a"]; expr?: Perso4Props["expr"]; dy?: number; k?: number}> = ({tn, p, lacet, a, expr = "neutre", dy = 0, k = 1}) => {
	const pret = usePret4();
	return pret ? <Perso4 nom={"P" + p[0]} ouverts pos={W([p[0], p[1] + dy, p[2]])} lacet={lacet} t={1.3} ampl={0} {...tn} taille={(tn.taille ?? 1) * k} expr={expr} a={a} /> : null;
};
const Place: React.FC<{de: V3; vers: V3; fov: number; sujet?: V3; flou?: number; children?: React.ReactNode; lueur?: number}> = ({de, vers, fov, sujet, flou = 1, children, lueur = 0}) => (<>
	<Cam4 v={{de: V(...W(de)), vers: V(...W(vers)), fov}} k={0} t={1.3} />
	<Eclairage4 amb="jour" {...ECL_LUTINS.placeProche} cible={W(sujet ?? vers)} sujets={[new THREE.Vector3(...W(sujet ?? vers))]} rayon={4} flou={flou} net={new THREE.Vector3(...W(sujet ?? vers))} />
	<group position={LUTINS.place.O}><PlaceLutins t={1.3} lueur={lueur} /></group>
	{children}
</>);
const T0 = LUTINS.place.toise, D = LUTINS.place.dessous;
const rang: [Tenue4, string][] = [[LEO_HIVER, "Léo 1,52"], [MAMAN, "maman 1,51"], [PAPI_HIVER, "papi 1,55"], [MAMIE, "mamie 1,45"], [MAIRE_TALONS, "maire talons"], [BOULANGER, "boulanger"]];
const VUES_RANG: Vue[] = [
	{nom: "rang-large", rendu: () => <Place de={[10, 5.5, 150]} vers={[10, 4, 116]} fov={36} sujet={[10, 4.6, 119]}>
		{rang.map(([tn], i) => <Pj key={i} tn={tn} p={[7 + i * 2.9, 0, 119]} lacet={0} dy={tn === MAIRE_TALONS ? TALON_H * (tn.taille ?? 1) : 0} />)}
		<Pj tn={PAPI_LUTIN} p={[25, 0, 119]} lacet={-20} />
	</Place>},
	// Léo sous le trait (4a) : la tête juste au-dessus du bras rouge
	{nom: "leo-toise", rendu: () => <Place de={[D[0] + 1.5, 5.0, D[2] + 13]} vers={[D[0] - 0.5, 4.6, D[2]]} fov={30} sujet={[D[0], 4.8, D[2]]} flou={3}>
		<Pj tn={LEO_HIVER} p={D} lacet={-8} expr="sourire" />
	</Place>},
	{nom: "papi-genoux", rendu: () => <Place de={[D[0] + 3.5, 4.6, D[2] + 13]} vers={[D[0] - 0.5, 3.8, D[2]]} fov={34} sujet={[D[0], 4.4, D[2]]} flou={3}>
		<Pj tn={PAPI_HIVER} p={[D[0], -0.32, D[2]]} lacet={-15} expr="sourire" a={{jambeD: [-28, 52], jambeG: [-28, 52], taille: [12, 0, 0]}} />
		<Pj tn={LEO_HIVER} p={[D[0] + 3.2, 0, D[2] + 1.2]} lacet={70} />
	</Place>},
	{nom: "mamie-toise", rendu: () => <Place de={[D[0] + 1.5, 4.6, D[2] + 13]} vers={[D[0] - 0.5, 4.2, D[2]]} fov={30} sujet={[D[0], 4.5, D[2]]} flou={3}>
		<Pj tn={MAMIE} p={D} lacet={-8} expr="sourire" />
	</Place>},
];
const POUF_AGES = [-0.02, 0.04, 0.09, 0.14, 0.2, 0.3, 0.42, 0.62];
const VUES_POUF: Vue[] = POUF_AGES.map((age) => ({nom: `pouf-${age}`, rendu: () => {
	const tn = poufTenue(PASSANT, PASSANT_LUTIN, age), k = poufRebond(age);
	return (<Place de={[D[0] + 2, 5.2, D[2] + 17]} vers={[D[0] - 0.5, 4.0, D[2]]} fov={34} sujet={[D[0], 4.4, D[2]]} flou={2} lueur={age > 0 && age < 0.6 ? 1 - age / 0.6 : 0}>
		<Pj tn={tn} p={D} lacet={-10} k={k} expr={age < 0.14 ? "neutre" : "surpris"} />
		<Pouf p={W(D)} age={age} lumiere={18} />
	</Place>);
}}));
const VUES_BOUL: Vue[] = [0.0, 0.2].map((age) => ({nom: `boul-${age}`, rendu: () => (
	<Place de={[D[0] + 2.5, 5.6, D[2] + 15]} vers={[D[0] - 0.5, 4.6, D[2]]} fov={32} sujet={[D[0], 5, D[2]]} flou={2}>
		<Pj tn={age < 0.14 ? BOULANGER : BOULANGER_LUTIN} p={D} lacet={-12} expr={age < 0.14 ? "sourire" : "choque"} />
		{age > 0 && <Pouf p={W(D)} age={age} />}
	</Place>)}));

const chien = (o: BiscotteProps, de: V3, vers: V3, fov = 26): Vue => ({nom: "chien", plat: true, rendu: () => <><Studio fond="#2a2c33" /><Cam4 v={{de: V(...de), vers: V(...vers), fov}} k={0} t={0} /><Biscotte t={1.3} {...o} /></>});
const VUES_CHIEN: Vue[] = [
	chien({ry: 35, queue: 0.6}, [0, 2.4, 12], [0, 1.3, 0.3]),
	chien({ry: 90}, [0, 2.0, 12], [0, 1.3, 0.3]),
	chien({ry: 25, pose: "assis", expr: "content"}, [0, 2.4, 12], [0, 1.4, 0.3]),
	chien({ry: 20, pose: "couche", expr: "triste"}, [0, 2.0, 11], [0, 0.9, 0.5]),
	chien({ry: 60, pose: "renifle"}, [0, 2.2, 11], [0, 0.9, 0.8]),
	chien({ry: 0, expr: "indigne"}, [0, 2.4, 8], [0, 2.1, 1.5], 18),
	chien({ry: 0, expr: "content", oreilles: 0.8}, [0, 2.4, 8], [0, 2.1, 1.5], 18),
	chien({ry: 30, bouche: 0.6, gueule: <ChaussureTalon p={[0, -0.15, 0.1]} r={[0, Math.PI / 2, 0]} />}, [0, 2.4, 10], [0, 1.6, 0.6]),
];
const objet = (el: React.ReactNode, de: V3, vers: V3, fov = 30): Vue => ({nom: "objet", plat: true, rendu: () => <><Studio fond="#2a2c33" /><Cam4 v={{de: V(...de), vers: V(...vers), fov}} k={0} t={0} />{el}</>});
const VUES_OBJETS: Vue[] = [
	objet(<><Enveloppe p={[-0.6, 0, 0]} r={[0.5, 0.3, 0]} /><Enveloppe p={[0.6, 0, 0]} r={[0.5, -0.2, 0]} ouverte={1} /></>, [0, 1.6, 3.2], [0, 0, 0], 34),
	objet(<Lettre />, [0, 0, 2.3], [0, 0, 0], 30),
	objet(<><Tribune p={[0, 0, 0]} /><AfficheElecteur p={[4.5, 0, -1.5]} ry={-15} /></>, [3, 5, 22], [2, 4, 0], 36),
	objet(<><SacCroquettes p={[-1.6, 0, 0]} r={[0, 0.3, 0]} /><SacCroquettes p={[1.6, 0, 0]} r={[0, -0.3, 0]} ecrase={1} /></>, [0, 2.4, 10], [0, 1.3, 0], 34),
	objet(<><PinceBarbecue p={[-0.5, 1.4, 0]} ouvre={0} /><PinceBarbecue p={[0.6, 1.4, 0]} ouvre={1} cles={false} /><PelucheCroissant p={[2.2, 0.6, 0]} aiguille /></>, [0.8, 1.2, 6], [0.8, 0.6, 0], 34),
	objet(<><ChaussureTalon p={[-0.8, TALON_H + 0.04, 0]} r={[0, 0.5, 0]} /><ChaussureTalon p={[0.8, TALON_H + 0.04, 0]} r={[0, -0.4, 0]} /></>, [0, 1.6, 6], [0, 0.6, 0], 30),
	objet(<LitMaire />, [7, 7, 9], [0, 1.6, 0], 40),
	objet(<Traineau t={1.3} trainee={1} />, [16, 10, 18], [0, 2, -2], 42),
	objet(<><Toise geante={false} /><Toise p={[5, 0, 0]} /></>, [5, toiseY(1.4), 22], [3.5, toiseY(1.2), 0], 38),
];

// ---------------------------------------------------------------- gros plans des têtes (18/12/2026) : chaque tenue de TroupeLutins,
// de face, 3/4 des deux côtés et profil, cadrage serré sur le visage (lunettes, barbes, moustaches, bonnets, oreilles, cols).
/** Copie du vieux Père Noël du flash sépia de `LutinsP2.tsx` (non exporté là-bas) : à garder identique. */
const VIEUX_PN: Tenue4 = {...figurant(4242, {maison: "village", genre: "garcon"}), peau: "#e0b08c", cheveux: "#e8e4dc", coiffure: "chauve", taille: 1.0,
	habit: {type: "mesure", modele: "lutin", c1: "#6a5a4a", poignet: "#d8d0c0"}, jupe: undefined, jupeModele: undefined, jupeLong: undefined,
	extraTete: <><Barbe c="#f4f1ea" longueur={1.5} /><BonnetPereNoel c="#9a2a2a" /></>, extraBuste: undefined} as unknown as Tenue4;
export const GROS_PLANS: [string, Tenue4][] = [
	["MAMIE", MAMIE], ["MAMIE_LUTIN", MAMIE_LUTIN], ["mereNoel(0)", mereNoel(0)], ["mereNoel(0.35)", mereNoel(0.35)],
	["MAMAN", MAMAN], ["MAMAN_MAISON", MAMAN_MAISON], ["MAMAN_LUTIN", MAMAN_LUTIN],
	["BOULANGER", BOULANGER], ["BOULANGER_LUTIN", BOULANGER_LUTIN], ["LEO_LUTIN", LEO_LUTIN], ["LEO_CHAUSSETTES", LEO_CHAUSSETTES],
	["PAPI_LUTIN", PAPI_LUTIN], ["PAPI_LUTIN_PN", PAPI_LUTIN_PN], ["MAIRE_NUIT", MAIRE_NUIT], ["MAIRE_TALONS", MAIRE_TALONS], ["MAIRE_LUTIN", MAIRE_LUTIN], ["MAIRE_PN", MAIRE_PN],
	["VIEUX_LUTIN", VIEUX_LUTIN], ["VIEUX_PN (LutinsP2)", VIEUX_PN], ["PASSANT_LUTIN", PASSANT_LUTIN],
];
export const ANGLES_GROS_PLAN = [0, 40, -40, 90];
const grosPlan = (tenue: Tenue4, lacet: number): Vue => {const T = tenue.taille ?? 1; return {nom: "gp", plat: true, rendu: () => <><Studio /><Cam4 v={{de: V(0, 4.62 * T, 40), vers: V(0, 4.62 * T, 0), fov: 2.9 * T}} k={0} t={0} /><Perso4 nom="T" ouverts pos={[0, 0, 0]} lacet={lacet} t={1.3} ampl={0} {...tenue} expr="neutre" /></>};};

const SECTIONS: Record<string, Vue[]> = {
	persos: TROUPE_LUTINS.flatMap(([, , tn]) => LACETS.map((l) => enPied(tn, l))),
	tetes: TROUPE_LUTINS.flatMap(([, , tn]) => LACETS.map((l) => teteV(tn, l))),
	rang: VUES_RANG, pouf: [...VUES_POUF, ...VUES_BOUL], chien: VUES_CHIEN, objets: VUES_OBJETS,
	// gros plans : visages de face (mamie, maman, boulanger, Léo lutin, papi lutin, mamie lutin)
	grosPlans: GROS_PLANS.flatMap(([, tn]) => ANGLES_GROS_PLAN.map((l) => grosPlan(tn, l))),
	visages: [MAMIE, MAMAN, BOULANGER, LEO_LUTIN, PAPI_LUTIN, MAMIE_LUTIN, MAIRE_HIVER].map((tn) => teteV(tn, 15)),
};
export const ORDRE_FICHE_LUTINS = ["persos", "tetes", "rang", "pouf", "chien", "objets", "visages", "grosPlans"];
const TOUTES = ORDRE_FICHE_LUTINS.flatMap((s) => SECTIONS[s]);
export const N_FICHE_LUTINS = TOUTES.length;
export const FicheLutins: React.FC = () => {
	const f = useCurrentFrame(), ip = getInputProps() as {section?: string};
	const liste = ip.section ? SECTIONS[ip.section] : TOUTES, v = liste[Math.min(f, liste.length - 1)];
	return (
		<AbsoluteFill style={{backgroundColor: "#1d1f24"}}>
			{v.plat ? (
				<ThreeCanvas width={1080} height={1080} dpr={1} shadows gl={{antialias: true, toneMapping: THREE.NoToneMapping}}><Prets>{v.rendu(1.3)}</Prets></ThreeCanvas>
			) : (
				<ThreeCanvas width={1080} height={1080} shadows dpr={1} gl={{antialias: false}}>{v.rendu(1.3)}</ThreeCanvas>
			)}
		</AbsoluteFill>
	);
};
/** Attend les visages avant de rendre une vue de studio. */
const Prets: React.FC<{children: React.ReactNode}> = ({children}) => {const pret = usePret4(); return pret ? <>{children}</> : null;};
export const N_FICHE_SECTIONS = Object.fromEntries(ORDRE_FICHE_LUTINS.map((s) => [s, SECTIONS[s].length]));
