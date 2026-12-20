// Grande fiche de « Doomsday » (a49, Anime Cube, 20/12/2026) : tous les nouveaux personnages, Milo comme étalon d'échelle.
// Images (P = 12 personnages) : 0 → 4P-1 en pied, lumière neutre (face, trois quarts, profil, dos) ; 4P → 8P-1 têtes, mêmes angles ;
// 8P → 11P-1 trois gros plans par personnage (expressions) ; 11P → 12P-1 un plan par personnage sur la place du village (lumière de
// scène) ; puis les extras (`EXTRAS_DD` : poses et gestes du script).
// Rendu : ../../node_modules/.bin/remotion render src/index-a49.tsx FicheDoomsday out/t4/doomsday/rendu --sequence --image-format=jpeg --concurrency=1
// puis /usr/bin/python3 outils/planche_doomsday.py fiche → out/t4/doomsday/fiche.jpg (+ fiche-visages.jpg)
import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Perso4Props, usePret4} from "./Perso4";
import {Cam4, V, V3} from "./Decor4";
import {Eclairage4} from "./Eclairage4";
import {MILO} from "./Troupe4";
import {DD, ECL_DD, LIEUX_DD} from "./LieuxDoomsday";
import {CHEF_PLATRE, FATALIS, GRAND_PERE, HULK, HULK_DECHAUSSE, MERE, MERE_SPORT, RIKU_BADGE, THOR, THOR_CARTE, TROUPE_DOOMSDAY, TenueDD, bequilleChef, fatalis, loucheMere, marteauThor, villageois} from "./TroupeDoomsday";
import {ChaussureGeante} from "./AccessoiresDoomsday";
import {Vaisseau} from "./ObjetsDoomsday";
import type {Expr} from "./Visage4";
import {pose} from "./Poses4";

export const FICHE_DD: [string, string, TenueDD][] = [["Milo", "étalon (La flamme blanche)", MILO], ...TROUPE_DOOMSDAY];
const P = FICHE_DD.length, LACETS = [0, 40, 90, 180];
const EXPR3: Record<string, Expr[]> = {Milo: ["neutre", "colere", "surpris"], Riku: ["neutre", "triste", "surpris"], "La mère": ["neutre", "colere", "sourire"],
	"Mère (entraînement)": ["determine", "colere", "sourire"], "Grand-père": ["neutre", "sourire", "determine"], "Marchand de ramen": ["sourire", "surpris", "triste"],
	"Chef du village": ["neutre", "surpris", "douleur"], "Chef plâtré": ["douleur", "triste", "neutre"], Thor: ["neutre", "surpris", "choque"], Hulk: ["colere", "triste", "surpris"]} as Record<string, Expr[]>;
export const exprFicheDD = (nom: string): Expr[] => EXPR3[nom] ?? (["neutre", "neutre", "neutre"] as Expr[]);
const I_TETES = P * 4, I_EXPR = P * 8, I_SCENE = P * 11, I_EXTRA = P * 12;
const estFatalis = (nom: string) => nom.startsWith("Fatalis");
const Studio: React.FC = () => (<>
	<color attach="background" args={["#2a2d36"]} />
	<hemisphereLight args={["#fff6f0", "#d8b8ac", 1.5]} />
	<directionalLight position={[6, 12, 20]} intensity={0.9} />
	<directionalLight position={[-8, 6, -14]} intensity={0.35} />
</>);
const studio = (cam: {de: V3; vers: V3; fov: number}, enfant: React.ReactNode) => (<><Studio /><Cam4 v={{de: V(...cam.de), vers: V(...cam.vers), fov: cam.fov}} k={0} t={0} />{enfant}</>);
const t0 = 1.3;
type Extra = {nom: string; scene?: boolean; f: () => React.ReactElement};
const pp = (tenue: TenueDD, o: Partial<Perso4Props> = {}): Perso4Props => ({nom: "X", pos: [0, 0, 0], lacet: 0, t: t0, ampl: 0, ouverts: true, ...tenue, ...o} as Perso4Props);
const EXTRAS: Extra[] = [
	// Riku dépité, badge lisible en gros plan
	{nom: "riku-badge-gp", f: () => studio({de: [1.2, 3.9, 16], vers: [0, 3.5, 0], fov: 15}, <Perso4 {...pp(RIKU_BADGE, {expr: "triste", lacet: 8})} />)},
	// la mère poings sur les hanches (ligne 5), louche brandie (ligne 11)
	{nom: "mere-bras-croises", f: () => studio({de: [0, 3.2, 40], vers: [0, 3.0, 0], fov: 12}, <Perso4 {...pp(MERE, {expr: "colere", a: pose("brasCroises", 0.5)})} />)},
	{nom: "mere-louche-levee", f: () => studio({de: [3, 3.6, 40], vers: [0, 3.6, 0], fov: 13}, <Perso4 {...pp({...MERE_SPORT, objetD: loucheMere(-70)}, {expr: "colere", lacet: -15, a: {brasD: [160, 12, 20], brasG: [20, 30, 40]}})} />)},
	// le grand-père qui gronde, doigt levé (ligne 15)
	{nom: "gp-gronde", f: () => studio({de: [-3, 3.0, 32], vers: [0, 2.7, 0], fov: 12}, <Perso4 {...pp(GRAND_PERE, {expr: "determine", lacet: 20, a: {brasG: [100, -10, 40, 0, -20], brasD: [10, 6]}})} />)},
	// le chef plâtré en béquilles (ligne 4)
	{nom: "chef-platre", f: () => studio({de: [2, 3.0, 40], vers: [0, 3.0, 0], fov: 12}, <Perso4 {...pp({...CHEF_PLATRE, objetG: bequilleChef()}, {expr: "douleur", lacet: 15, a: {brasD: [40, -20, 95, 80], brasG: [8, 18]}})} />)},
	// Thor : marteau levé (lueur) ; Thor tend la carte de membre
	{nom: "thor-marteau-leve", f: () => studio({de: [0, 4.2, 44], vers: [0, 4.2, 0], fov: 13}, <Perso4 {...pp({...THOR, objetD: marteauThor(90, 1, t0)}, {expr: "determine", lacet: -10, a: {brasD: [170, 10, 10], brasG: [10, 10]}})} />)},
	{nom: "thor-carte", f: () => studio({de: [4, 4.6, 34], vers: [0, 4.0, 0], fov: 13}, <Perso4 {...pp(THOR_CARTE, {expr: "sourire", lacet: 10, a: {brasD: [80, 8, 10], brasG: [8, 8]}})} />)},
	// Hulk penaud qui retire sa basket ; les baskets au sol
	{nom: "hulk-dechausse", f: () => studio({de: [0, 5.0, 60], vers: [0, 5.0, 0], fov: 14}, <Perso4 {...pp(HULK_DECHAUSSE, {expr: "triste", lacet: 15, a: {brasG: [50, 10, 60], brasD: [10, 10], cou: [14, 0, 0]}})} />)},
	{nom: "baskets-sol", f: () => studio({de: [0, 3.2, 9], vers: [0, 0.6, 0], fov: 30}, <>{[-1, 1].map((k) => <group key={k} position={[k * 1.3, 0, 0]} scale={1.75} rotation={[0, k * 0.1, 0]}><ChaussureGeante cote={k as 1 | -1} /></group>)}</>)},
	// Fatalis : main tendue qui rattrape le marteau ; tête baissée (épaules basses) ; capuche de profil ; de dos sans cape
	{nom: "fatalis-attrape", f: () => studio({de: [5, 5.0, 46], vers: [0, 4.6, 0], fov: 14}, <Perso4 {...pp({...fatalis(t0, {yeux: 1}), objetD: marteauThor(0)}, {lacet: -20, a: {brasD: [95, 20, 20], brasG: [10, 10]}})} />)},
	{nom: "fatalis-tete-basse", f: () => studio({de: [3, 4.4, 46], vers: [0, 4.0, 0], fov: 14}, <Perso4 {...pp(fatalis(t0, {yeux: 0.25}), {lacet: 15, a: {cou: [26, 0, 0], brasD: [4, 4], brasG: [4, 4], epaules: [0, -0.1, 0.1]}})} />)},
	{nom: "fatalis-gp", f: () => studio({de: [3.5, 6.2, 12], vers: [0, 6.0, 0], fov: 26}, <Perso4 {...pp(fatalis(t0, {yeux: 1}), {lacet: 10})} />)},
	{nom: "fatalis-dos-table", scene: true, f: () => <SceneMaison />},
	// le vaisseau : de profil rampe fermée, de 3/4 arrière rampe ouverte
	{nom: "vaisseau-profil", f: () => studio({de: [60, 8, 0], vers: [0, 4, 0], fov: 30}, <Vaisseau t={t0} rampe={0} />)},
	{nom: "vaisseau-arriere", f: () => studio({de: [-30, 14, -40], vers: [0, 3, 0], fov: 34}, <Vaisseau t={t0} rampe={1} />)},
];
export const NOMS_EXTRAS_DD = EXTRAS.map((e) => e.nom);
export const N_FICHE_DD = I_EXTRA + EXTRAS.length;

const Neutre: React.FC<{f: number}> = ({f}) => {
	const pret = usePret4();
	if (!pret) return <Studio />;
	if (f < I_EXPR) {
		const pied = f < I_TETES, k = f % I_TETES, i = k >> 2, [nom, , tenue] = FICHE_DD[i], lacet = LACETS[k % 4], T = tenue.taille ?? 1, C = T * (estFatalis(nom) ? 1.05 : 1);
		const v = pied ? {de: [0, 2.95 * C, 70] as V3, vers: [0, 2.95 * C, 0] as V3, fov: 5.6 * C} : {de: [0, 4.42 * T + (estFatalis(nom) ? 0.1 : 0), 40] as V3, vers: [0, 4.42 * T, 0] as V3, fov: 3.4 * T * (estFatalis(nom) ? 1.2 : 1)};
		return studio(v, <Perso4 {...pp(tenue, {nom: "T", lacet, expr: "neutre"})} />);
	}
	const j = f - I_EXPR, i = Math.floor(j / 3), [nom, , tenue] = FICHE_DD[i], T = tenue.taille ?? 1;
	if (estFatalis(nom)) {
		const e = j % 3;
		if (e === 0) return studio({de: [0, 4.42 * T, 40], vers: [0, 4.42 * T, 0], fov: 3.6 * T}, <Perso4 {...pp({...tenue, extraTete: fatalis(t0, {yeux: 1, capuche: nom === "Fatalis", cape: nom === "Fatalis"}).extraTete}, {nom: "E"})} />);
		if (e === 1) return studio({de: [3, 2.0, 24], vers: [0, 6.6, 0], fov: 24}, <Perso4 {...pp(tenue, {nom: "E", lacet: 8, a: {brasD: [70, 30, 30], brasG: [6, 8]}})} />);
		return studio({de: [26, 4.42 * T, 30], vers: [0, 4.42 * T, 0], fov: 5 * T}, <Perso4 {...pp(tenue, {nom: "E", lacet: 0})} />);
	}
	const e = exprFicheDD(nom)[j % 3];
	return studio({de: [4 * T, 4.42 * T, 39.8], vers: [0, 4.42 * T, 0], fov: 3.1 * T}, <Perso4 {...pp(tenue, {nom: "E", expr: e})} />);
};

/** Plan sur la place du village (préréglage `jour`), personnage à (−4, 0, 14), temple et vaisseau derrière. */
const Scene: React.FC<{tenue: TenueDD; T?: number}> = ({tenue, T = 1}) => {
	const pret = usePret4(), t = t0, L = LIEUX_DD.ddVillage, O = L.O;
	const w = (p: V3): V3 => [p[0] + O[0], p[1] + O[1], p[2] + O[2]];
	const Pp: V3 = [-4, 0, 16], sujet: V3 = [Pp[0], 4.7 * T, Pp[2]];
	const c = {de: [-1.0, 5.0 * T + 0.6, 16 + 12 * T] as V3, vers: [Pp[0], 3.1 * T + 0.5, Pp[2]] as V3, fov: 30};
	return (<>
		<Cam4 v={{de: V(...w(c.de)), vers: V(...w(c.vers)), fov: c.fov}} k={0} t={t} />
		<Eclairage4 amb="jour" {...ECL_DD.jour} cible={w(sujet)} sujets={[new THREE.Vector3(...w(sujet))]} rayon={2.6 * T} flou={1.2} net={new THREE.Vector3(...w(sujet))} />
		<group position={O}><L.Comp t={t} /></group>
		{pret && <Perso4 {...pp(tenue, {nom: "S", pos: w(Pp), lacet: 12, expr: "neutre"})} />}
		{pret && [0, 1, 2].map((k) => <Perso4 key={k} {...pp(villageois(k), {nom: "V" + k, pos: w([3 + k * 2.4, 0, 18 + k * 1.2]), lacet: -30 + k * 20})} />)}
	</>);
};
/** Fatalis de dos à table dans la cuisine, cape sur la chaise, la mère sert (ligne 19). */
const SceneMaison: React.FC = () => {
	const pret = usePret4(), t = t0, L = LIEUX_DD.ddMaison, O = L.O, S = DD.maison;
	const w = (p: V3): V3 => [p[0] + O[0], p[1] + O[1], p[2] + O[2]];
	const F = fatalis(t0, {cape: false, capuche: false, yeux: 0.4});
	const Pf: V3 = [S.chaiseFatalis[0], 0, S.chaiseFatalis[2] - 0.1];
	return (<>
		<Cam4 v={{de: V(...w([1.6, 6.6, 6.6])), vers: V(...w([5.6, 3.0, -0.6])), fov: 62}} k={0} t={t} />
		<Eclairage4 amb="bougies" {...ECL_DD.maison} cible={w([5, 3, 0])} sujets={[new THREE.Vector3(...w([8, 4.7, 0.6]))]} rayon={2.6} flou={0.8} net={new THREE.Vector3(...w([5, 4, 1.5]))} />
		<group position={O}><L.Comp t={t} {...({capeChaise: true, ramen: true} as object)} /></group>
		{pret && <Perso4 {...pp(F, {nom: "F", pos: w(Pf), lacet: 180, a: {...pose("assis", 0.4), brasD: [40, 6, 50, 12], brasG: [40, 6, 50, 12]}})} />}
		{pret && <Perso4 {...pp(MERE, {nom: "M", pos: w(S.mereSert), lacet: -80, expr: "sourire", a: {brasD: [70, 10, 30], brasG: [10, 10]}})} />}
	</>);
};
const SceneI: React.FC<{i: number}> = ({i}) => {const [, , tenue] = FICHE_DD[i]; return <Scene tenue={tenue} T={tenue.taille ?? 1} />;};

export const FicheDoomsday: React.FC = () => {
	const f = Math.min(useCurrentFrame(), N_FICHE_DD - 1);
	const ex = f >= I_EXTRA ? EXTRAS[f - I_EXTRA] : null, scene = (f >= I_SCENE && f < I_EXTRA) || (ex && ex.scene);
	return (
		<AbsoluteFill style={{backgroundColor: "#2a2d36"}}>
			{scene ? (
				<ThreeCanvas width={1080} height={1080} shadows dpr={1} gl={{antialias: false}}>{ex ? ex.f() : <SceneI i={f - I_SCENE} />}</ThreeCanvas>
			) : (
				<ThreeCanvas width={1080} height={1080} dpr={1} gl={{antialias: true, toneMapping: THREE.NoToneMapping}}>{ex ? <ExtraStudio e={ex} /> : <Neutre f={f} />}</ThreeCanvas>
			)}
		</AbsoluteFill>
	);
};
const ExtraStudio: React.FC<{e: Extra}> = ({e}) => {const pret = usePret4(); return pret ? e.f() : <Studio />;};
void HULK; void THOR; void MERE_SPORT; void FATALIS;
