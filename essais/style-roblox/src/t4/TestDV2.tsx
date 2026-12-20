// Contrôle des briques de « La deuxième vie » partie 2 (a29, 19/12/2026) : une image par vue, cadrages des plans de l'épisode qui s'y tournent.
// Rendu : ../../node_modules/.bin/remotion render src/index.ts TestDV2 out/t4/dv2/decors --sequence --image-format=jpeg --concurrency=1
// puis /usr/bin/python3 outils/planche_dv2_decors.py → out/t4/dv2/decors.jpg ; `--props='{"nom":"…"}'` ou `{"vue":{…}}` pour une seule vue.
import React from "react";
import {AbsoluteFill, getInputProps, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Perso4Props, Tenue4, usePret4} from "./Perso4";
import {Cam4, V3, Vue4} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {LIEUX} from "./Decors4";
import {Point} from "./Archi4";
import {ECL_DV} from "./LieuxDeuxiemeVie";
import {VILLAGE_FEU, ECL_VILLAGE_FEU, VillageEnFeu} from "./FXDeuxiemeVie";
import {CielRouge, Chaudron, DV2, ECL_DV2, FeuillesTombent, YeuxBraiseBete, passerellePas} from "./LieuxDV2";
import {DessinMural, EpeeFermier, FERMIER, Louche, tracePointe} from "./ObjetsDV2";
import {AUREL, KAEL, LINA} from "./TroupeDeuxiemeVie";

type NomVue = "dvMarais" | "dvCuisine" | "dvForet" | "dvChambre" | "dvPlace" | "dvFeu";
type Acteur = {tenue: Tenue4; pos: V3; lacet: number; a?: Perso4Props["a"]; expr?: Perso4Props["expr"]; objetD?: React.ReactNode; objetG?: React.ReactNode; parle?: number};
export type VueDV2 = {nom: string; lieu: NomVue; de: V3; vers: V3; fov?: number; flou?: number; t?: number; ecl?: Partial<Eclairage4Props>; props?: Record<string, unknown>; acteurs?: Acteur[]; sujet?: V3; rayon?: number; extra?: (t: number) => React.ReactNode};
const A = (tenue: Tenue4, p: V3, lacet: number, a?: Perso4Props["a"], expr: Perso4Props["expr"] = "neutre", extra: Partial<Acteur> = {}): Acteur => ({tenue, pos: p, lacet, a, expr, ...extra});
const BRAS = {brasD: [6, 8] as [number, number], brasG: [6, 8] as [number, number]};
const C = DV2.cuisine, M = DV2.marais, F = DV2.foret, Z = DV2.chambre.mural;
const marche = passerellePas(0.34);
const ZONE_F = {c: [0, 0, 0] as V3, r: 3.6, haut: 9};

export const VUES_DV2: VueDV2[] = [
	// ---- marais
	{nom: "marais-large", lieu: "dvMarais", ...M.vues.large, acteurs: [A(KAEL, [0, 0.55, 20], 180, {brasD: [14, 8], brasG: [10, 8]}, "determine")], sujet: [0, 3, 20], rayon: 4},
	{nom: "marais-cabane", lieu: "dvMarais", de: [6, 5.2, 2] as V3, vers: [0.4, 4.6, -33] as V3, fov: 44, acteurs: [A(KAEL, passerellePas(0.9).p, 180, BRAS, "neutre")], sujet: [1.5, 3, -20], rayon: 3},
	{nom: "marais-eau", lieu: "dvMarais", de: [-2, 1.4, 14], vers: [1.4, 2.4, -30], fov: 46},
	{nom: "marais-fenetre", lieu: "dvMarais", de: [3.5, 4.8, -22], vers: [2.8, 6.4, -33], fov: 40},
	// ---- cuisine
	{nom: "cuisine-large", lieu: "dvCuisine", ...C.vues.large, acteurs: [A(FERMIER, C.fermier.pos, C.fermier.lacet, {brasD: [100, 70, 30], brasG: [20, 8]}, "joie")], sujet: [-1.5, 4, -4.2], rayon: 5},
	{nom: "cuisine-touille", lieu: "dvCuisine", ...C.vues.touille, acteurs: [A(FERMIER, C.fermier.pos, C.fermier.lacet, {brasD: [62, 70, 40], brasG: [24, 8]}, "joie", {objetD: <EpeeFermier soupe={0.9} t={1.3} angle={0} tourne={0} />})], sujet: [-1.2, 4.4, -5.3], rayon: 4},
	{nom: "cuisine-gp-fermier", lieu: "dvCuisine", ...C.vues.gpFermier, flou: 6, acteurs: [A(FERMIER, C.fermier.pos, C.fermier.lacet, {brasD: [30, 6], brasG: [20, 8]}, "joie")], sujet: [-1.2, 4.7, -5.3], rayon: 2.8},
	{nom: "cuisine-echange", lieu: "dvCuisine", de: [0.4, 5.0, 6.6], vers: [-0.3, 4.0, -3.2], fov: 40, acteurs: [A(FERMIER, [-1.5, 0, -3.2], 40, {brasD: [50, 34, 10], brasG: [22, 8]}, "joie", {objetD: <EpeeFermier angle={25} soupe={0.7} t={1.3} />}), A(KAEL, [0.9, 0, -3.2], 300, {brasD: [88, 8, 8], brasG: [25, 8]}, "neutre", {objetD: <Louche tenue="bol" angle={0} neuve />})], sujet: [-0.3, 4.3, -3.2], rayon: 5},
	{nom: "epee-insert", lieu: "dvCuisine", de: [0.8, 4.2, 2.6], vers: [-1.4, 3.4, -3.3], fov: 40, extra: (t) => <group position={[-1.4, 1.8, -3.3]} rotation={[0, t * 0.9, 0.12]}><EpeeFermier cadre="lame" long={0.9} /></group>},
	// ---- forêt
	{nom: "foret-large", lieu: "dvForet", ...F.vues.large, acteurs: [A(KAEL, [0, 0, 0], 20, {brasD: [60, 20, 40], brasG: [10, 8]}, "determine", {objetD: <EpeeFermier angle={50} />})], sujet: [0, 4.4, 0], rayon: 4},
	{nom: "foret-gp", lieu: "dvForet", de: [3.2, 5.2, 9.2], vers: [0, 4.7, 0], fov: 32, flou: 6, acteurs: [A(KAEL, [0, 0, 0], 30, BRAS, "determine")], sujet: [0, 4.7, 0], rayon: 2.8},
	{nom: "foret-sol", lieu: "dvForet", ...F.vues.sol, acteurs: [A(KAEL, [2.2, 0, 1.0], 40, {brasD: [30, 8], brasG: [30, 8]}, "surpris")], sujet: [3.4, 0.8, 2.6], rayon: 3},
	{nom: "feuilles-ouverture", lieu: "dvForet", de: [3.4, 5.0, 11.0], vers: [0, 4.4, 0], fov: 40, t: 2.6, acteurs: [A(KAEL, [0, 0, 0], 20, {brasD: [10, 20, 20], brasG: [10, 8]}, "fermes", {objetD: <EpeeFermier angle={80} />})], sujet: [0, 4.6, 0], rayon: 3.5,
		extra: (t) => <FeuillesTombent t={t} n={26} zone={ZONE_F} chute={4} />},
	{nom: "feuilles-coupe", lieu: "dvForet", de: [3.0, 3.6, 8.5], vers: [0, 3.3, 0], fov: 38, t: 2.55, sujet: [0, 3.3, 0], rayon: 3,
		extra: (t) => <FeuillesTombent t={t} n={26} zone={ZONE_F} chute={4} grosses={1.6} coupees={[{i: 2, t: 2.2}, {i: 5, t: 2.3}, {i: 9, t: 2.4}, {i: 12, t: 2.0}]} />},
	{nom: "feuilles-sol", lieu: "dvForet", de: [2.6, 0.7, 6.2], vers: [0, 0.2, 0], fov: 40, t: 6.2, sujet: [0, 0.4, 0], rayon: 2,
		extra: (t) => <FeuillesTombent t={t} n={26} zone={ZONE_F} chute={4} grosses={1.6} boucle={false} coupees={[{i: 2, t: 2.2}, {i: 5, t: 2.3}, {i: 9, t: 2.4}, {i: 12, t: 2.0}]} />},
	// ---- chambre : le dessin
	{nom: "mural-entier", lieu: "dvChambre", de: [-2.6, 3.9, -1.7], vers: [7, 3.9, -1.7], fov: 46, ecl: ECL_DV2.chambreNuit, extra: () => <><DessinMural etat="entier" /><Point p={[2.4, 3.6, -1.7]} c="#ffb868" i={26} portee={14} /></>},
	{nom: "mural-trace", lieu: "dvChambre", de: [-1.0, 3.9, -1.7], vers: [7, 3.9, -1.7], fov: 46, ecl: ECL_DV2.chambreNuit, extra: () => <DessinMural etat="entier" trace={0.5} />},
	{nom: "mural-main", lieu: "dvChambre", de: [1.0, 4.0, 1.4], vers: [7, 3.9, -0.4], fov: 40, ecl: ECL_DV2.chambreNuit, extra: () => <><DessinMural etat="entier" /><Point p={[2.4, 3.6, -0.5]} c="#ffb868" i={26} portee={14} /></>},
	{nom: "mural-lave", lieu: "dvChambre", de: [-2.5, 4.2, -0.6], vers: [7, 3.0, 0.0], fov: 62, t: 2.5, extra: (t) => <DessinMural etat="lave" t={t} />},
	// ---- place la nuit, ciel rouge
	{nom: "place-nuit", lieu: "dvPlace", de: [3, 5.6, 18], vers: [0, 11, -60], fov: 54, ecl: ECL_DV2.placeNuit, props: {foule: false, figurants: false}, acteurs: [A(KAEL, [2, 0, 5], 200, BRAS, "neutre")], sujet: [2, 4.6, 5], rayon: 4},
	{nom: "place-ciel-rouge", lieu: "dvPlace", de: [0, 3.2, 16], vers: [0, 38, -250], fov: 62, ecl: ECL_DV2.placeNuitRouge, props: {foule: false, figurants: false}, extra: (t) => <CielRouge k={0.95} t={t} />},
	{nom: "place-gp-kael-rouge", lieu: "dvPlace", de: [-3.0, 5.0, 8.5], vers: [-0.6, 4.9, -1], fov: 32, flou: 7, ecl: ECL_DV2.placeNuitRouge, props: {foule: false, figurants: false}, acteurs: [A(KAEL, [-0.6, 0, -1], -14, BRAS, "determine", {objetD: <EpeeFermier angle={70} />})], sujet: [-0.6, 4.7, -1], rayon: 2.6, extra: (t) => <CielRouge k={1} t={t} />},
	// ---- la Bête
	{nom: "bete-rue", lieu: "dvFeu", ...VILLAGE_FEU.vues.rue, extra: (t) => <YeuxBraiseBete t={t} ouvre={1} />},
	{nom: "bete-yeux-gp", lieu: "dvFeu", de: [0, 26, -10], vers: [-1.5, 33, -50], fov: 34, extra: (t) => <YeuxBraiseBete t={t} ouvre={0.8} />},
	{nom: "bete-loin", lieu: "dvFeu", ...VILLAGE_FEU.vues.loin, extra: (t) => <YeuxBraiseBete t={t} ouvre={0.6} />},
	{nom: "chaudron", lieu: "dvCuisine", de: [-0.2, 4.2, -2.0], vers: [-3.5, 2.8, -5.9], fov: 38, extra: () => null},
];
void Chaudron; void LINA; void AUREL; void Louche; void ECL_DV;

const Scene: React.FC<{v: VueDV2}> = ({v}) => {
	const pret = usePret4(), t = v.t ?? 1.3;
	const feu = v.lieu === "dvFeu", L = feu ? null : LIEUX[v.lieu as keyof typeof LIEUX], O: V3 = feu ? VILLAGE_FEU.O : L!.O;
	const w = (p: V3): V3 => [p[0] + O[0], p[1] + O[1], p[2] + O[2]];
	const vue: Vue4 = {de: new THREE.Vector3(...w(v.de)), vers: new THREE.Vector3(...w(v.vers)), fov: v.fov ?? 40};
	const s = new THREE.Vector3(...w(v.sujet ?? v.vers));
	const Lieu = (feu ? VillageEnFeu : L!.Comp) as React.FC<Record<string, unknown>>;
	const ecl = v.ecl ?? (feu ? ECL_VILLAGE_FEU : L!.ecl);
	return (
		<>
			<Cam4 v={vue} k={0} t={t} />
			<Eclairage4 amb="jour" {...ecl} cible={w(v.sujet ?? v.vers)} sujets={v.acteurs?.length ? [s] : []} rayon={v.rayon ?? 3} flou={v.flou ?? 0} net={s} {...(getInputProps() as Partial<Eclairage4Props>)} />
			<group position={O}><Lieu t={t} {...v.props} />{v.extra?.(t)}</group>
			{pret && v.acteurs?.map((a, i) => <Perso4 key={i} nom={"A" + i} ouverts pos={w(a.pos)} lacet={a.lacet} t={t} ampl={0.15} {...a.tenue} expr={a.expr ?? "neutre"} a={a.a} objetD={a.objetD} objetG={a.objetG} />)}
		</>
	);
};
export const N_TEST_DV2 = VUES_DV2.length;
export const TestDV2: React.FC = () => {
	const f = useCurrentFrame(), ip = getInputProps() as {vue?: Partial<VueDV2>; nom?: string};
	const base = ip.nom ? VUES_DV2.find((v) => v.nom === ip.nom)! : VUES_DV2[Math.min(f, VUES_DV2.length - 1)];
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
				<Scene v={{...base, ...(ip.vue ?? {})}} />
			</ThreeCanvas>
		</AbsoluteFill>
	);
};
