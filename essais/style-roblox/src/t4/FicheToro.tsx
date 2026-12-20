// Fiche « style Toro » (nouvelle chaîne inspirée de @Toromation, 20/12/2026) : Toro, Mia et Jade sur le corps t4 habituel, Milo
// comme étalon d'échelle, lumière neutre de studio. Images : voir `VUES` (nom de chaque image, dans l'ordre) puis les 20 expressions
// (têtes de face, `EXPR_TORO`). Rendu (entrée à part, sans les épisodes en cours) :
//   ../../node_modules/.bin/remotion render src/index-toro-fiche.tsx FicheToro out/t4/toro/rendu --sequence --image-format=jpeg --concurrency=1
// puis /usr/bin/python3 outils/planche_toro.py → out/t4/toro/fiche.jpg et fiche-visages.jpg
import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Tenue4, usePret4} from "./Perso4";
import {Cam4, V, V3} from "./Decor4";
import {Eclairage4} from "./Eclairage4";
import {LIEUX} from "./Decors4";
import {ECL_REF} from "./EclRef";
import {MILO} from "./Troupe4";
import {BLANC_YEUX, EXPR_TORO, JADE, MIA, PersoToro, TORO, exprToro, sansCheveux, usePretToro} from "./TroupeToro";

// Studio de FicheDuo, ~28 % plus fort et sol moins rosé (#d8b8ac tirait la crème vers le rose) : les références sont en plein jour.
const Studio: React.FC = () => (<>
	<color attach="background" args={["#2a2d36"]} />
	<hemisphereLight args={["#fff8f2", "#d4c8bc", 1.92]} />
	<directionalLight position={[6, 12, 20]} intensity={1.14} />
	<directionalLight position={[-8, 6, -14]} intensity={0.4} />
</>);
const t0 = 1.3;
const studio = (cam: {de: V3; vers: V3; fov: number}, enfant: React.ReactNode) => (<><Studio /><Cam4 v={{de: V(...cam.de), vers: V(...cam.vers), fov: cam.fov}} k={0} t={0} />{enfant}</>);
const P: React.FC<{t: Tenue4; x?: number; lacet?: number; n?: string}> = ({t, x = 0, lacet = 0, n = "T"}) => <Perso4 nom={n} ouverts pos={[x, 0, 0]} lacet={lacet} t={t0} ampl={0} {...t} expr="neutre" />;
const enPied = (t: Tenue4, lacet: number) => {const T = t.taille ?? 1; return studio({de: [0, 2.95 * T, 70], vers: [0, 2.95 * T, 0], fov: 5.6 * T}, <P t={t} lacet={lacet} />);};
const tete = (t: Tenue4, az = 0) => {const T = t.taille ?? 1, a = THREE.MathUtils.degToRad(az), y = 4.42 * T; return studio({de: [Math.sin(a) * 40, y, Math.cos(a) * 40], vers: [0, y, 0], fov: 3.4 * T}, <P t={t} />);};
const buste = (t: Tenue4, az = 0) => {const T = t.taille ?? 1, a = THREE.MathUtils.degToRad(az), y = 3.75 * T; return studio({de: [Math.sin(a) * 40, y, Math.cos(a) * 40], vers: [0, y, 0], fov: 5.2 * T}, <P t={t} />);};
const rang = (ts: Tenue4[]) => studio({de: [0, 3.2, 90], vers: [0, 3.2, 0], fov: 7.2}, <>{ts.map((t, j) => <P key={j} n={"R" + j} t={t} x={(j - (ts.length - 1) / 2) * 2.9} />)}</>);

/** Lumière de scène (v2, comme la référence : rue de jour ou grande salle chaude, flou d'arrière-plan, clé chaude douce, contre-jour qui
 *  détoure les cheveux, peau crème lumineuse). `cadre` : `buste` = même cadrage que les gros plans de la référence (tête en haut, ~46 %
 *  de la largeur d'un 9:16 tiré au centre de l'image carrée), `pied` = en pied, `trio` = les trois ensemble. */
/** Cadrage des bustes relevé sur la référence de chaque personnage (9:16 tiré au centre) : hauteur vue en unités (taille 1) et hauteur
 *  du centre de la tête depuis le haut, déduites de la largeur du visage et de la place des yeux dans l'image (Toro « I DIDN'T » :
 *  visage 83 % de la largeur, yeux à 45 % ; Mia mia-sourire-hd : 63 %, 45 % ; Jade jade-sourire-hd : ~55 %, 42 %). */
export const CADRE_BUSTE = {toro: [2.57, 0.44], mia: [3.39, 0.44], jade: [2.95, 0.42]} as const;
const Scene: React.FC<{tenues: Tenue4[]; lieu: "village" | "salle"; cadre: "buste" | "pied" | "trio"; az?: number; qui?: keyof typeof CADRE_BUSTE}> = ({tenues, lieu, cadre, az = 0, qui = "toro"}) => {
	const t = t0, L = LIEUX[lieu], O = L.O, w = (p: V3): V3 => [p[0] + O[0], p[1] + O[1], p[2] + O[2]];
	const P0: V3 = lieu === "village" ? [-2, 0, 22] : [3.6, 0, -1.2], T = tenues[0].taille ?? 1;
	const xs = tenues.map((_, j) => P0[0] + (j - (tenues.length - 1) / 2) * 2.7);
	const tt: V3 = [P0[0], 4.6 * T, P0[2]], a = THREE.MathUtils.degToRad(az);
	// buste : hauteur vue H, centre de la tête à `pc` du haut → viser 4,6 T − (0,5 − pc) × H (caméra à 12, fov qui donne H)
	const [H0, pc] = CADRE_BUSTE[qui], H = H0 * T;
	const [d, fov, vise] = cadre === "buste" ? [12, 2 * THREE.MathUtils.radToDeg(Math.atan(H / 2 / 12)), 4.6 * T - (0.5 - pc) * H] : cadre === "pied" ? [16, 34, 3.1] : [19, 36, 3.2];
	const cam: V3 = [P0[0] + Math.sin(a) * d, vise + (cadre === "buste" ? 0.15 : 0.6), P0[2] + Math.cos(a) * d];
	const ecl = lieu === "village" ? {amb: "jour" as const, ...L.ecl, ...ECL_REF.villeJour,
		hemi: ["#fff8f2", "#b8a088", 1.2] as [string, string, number], cle: {c: "#fff0de", i: 1.2, az: -38, el: 28}, contre: {c: "#fff4e0", i: 7, az: 165, el: 34},
		debouche: {c: "#eef0ff", i: 0.9, az: 60, el: 0}, face: {c: "#f8f6ff", i: 2.3, az: 0, el: 8}, ombreSoleil: false,
		etal: {expo: 1.2, sat: 0.52, contraste: 0.1, ombres: ["#3a3040", 0.03] as [string, number], lumieres: ["#fffaf0", 0.02] as [string, number], pastel: 0.04, balance: "#f2f4ff", halo: 0.9, blanc: 0.86}}
		: {amb: "salle" as const, ...L.ecl, ...ECL_REF.salleJour, cle: {c: "#ffd6a8", i: 1.3, az: -35, el: 26}, contre: {c: "#ffe6c4", i: 4.5, az: 160, el: 32},
			face: {c: "#fff0e0", i: 1.8, az: 0, el: 8}};
	return (<>
		<Cam4 v={{de: V(...w(cam)), vers: V(...w([P0[0], vise, P0[2]])), fov}} k={0} t={t} />
		<Eclairage4 {...ecl} cible={w(tt)} sujets={xs.map((x) => new THREE.Vector3(...w([x, 4.5 * T, P0[2]])))} rayon={cadre === "buste" ? 2.2 : 3.2}
			flou={cadre === "buste" ? 6 : 1.6} net={new THREE.Vector3(...w(tt))} />
		<group position={O}><L.Comp t={t} /></group>
		{tenues.map((tn, j) => <Perso4 key={j} nom={"S" + j} ouverts pos={w([xs[j], 0, P0[2]])} lacet={0} t={t} ampl={0} {...tn} expr="neutre" a={{brasD: [6, 4], brasG: [6, 4]}} />)}
	</>);
};

type Vue = {nom: string; scene?: boolean; f: () => React.ReactElement};
const VUES: Vue[] = [
	{nom: "toro-face", f: () => enPied(TORO, 0)}, {nom: "toro-34", f: () => enPied(TORO, 40)}, {nom: "toro-profil", f: () => enPied(TORO, 90)}, {nom: "toro-dos", f: () => enPied(TORO, 180)},
	{nom: "toro-buste", f: () => buste(TORO)}, {nom: "toro-buste-34", f: () => buste(TORO, 32)},
	{nom: "mia-face", f: () => enPied(MIA, 0)}, {nom: "jade-face", f: () => enPied(JADE, 0)},
	{nom: "echelle", f: () => rang([MILO, TORO, MIA, JADE])},
	{nom: "toro-tete-34", f: () => tete(TORO, 40)}, {nom: "toro-tete-dos", f: () => tete(TORO, 160)},
	{nom: "mia-tete-34", f: () => tete(MIA, 35)}, {nom: "jade-tete-34", f: () => tete(JADE, 35)},
	{nom: "toro-chauve-34", f: () => tete(sansCheveux(TORO), 40)},
	// la première image d'une scène sort encore avec la vue précédente (changement de canevas) : image d'amorce, ignorée
	{nom: "amorce", scene: true, f: () => <Scene tenues={[TORO]} lieu="village" cadre="buste" />},
	{nom: "scene-toro-buste", scene: true, f: () => <Scene tenues={[TORO]} lieu="village" cadre="buste" qui="toro" />},
	{nom: "scene-mia-buste", scene: true, f: () => <Scene tenues={[MIA]} lieu="village" cadre="buste" qui="mia" az={-12} />},
	{nom: "scene-jade-buste", scene: true, f: () => <Scene tenues={[JADE]} lieu="village" cadre="buste" qui="jade" az={12} />},
	{nom: "scene-toro-34", scene: true, f: () => <Scene tenues={[TORO]} lieu="village" cadre="buste" az={30} />},
	{nom: "scene-trio", scene: true, f: () => <Scene tenues={[MIA, TORO, JADE]} lieu="village" cadre="trio" />},
];
const TENUE: Record<PersoToro, Tenue4> = {toro: TORO, mia: MIA, jade: JADE};
export const EXPRS_FICHE: [PersoToro, string][] = (Object.keys(EXPR_TORO) as PersoToro[]).flatMap((p) => EXPR_TORO[p].map((e) => [p, e] as [PersoToro, string]));
export const NOMS_VUES_TORO = VUES.map((v) => v.nom);
export const N_FICHE_TORO = VUES.length + EXPRS_FICHE.length;

const Vue1: React.FC<{f: number}> = ({f}) => {
	const pret = usePret4(), pretT = usePretToro();
	if (!pret || !pretT) return <Studio />;
	// blanc des yeux : exact en studio (rendu sans étalonnage) ; en scène, au-dessus du plafond de l'étalonnage (×1,4 : juste sous le seuil du halo, pas de lueur autour des yeux),
	// puis poussé au blanc pur par `etal.blanc` (les épaules de l'étalonnage plafonnent toute surface vers 0,93)
	BLANC_YEUX.k = f < VUES.length && VUES[f].scene ? 1.4 : 1;
	if (f < VUES.length) return VUES[f].f();
	const [p, e] = EXPRS_FICHE[f - VUES.length];
	return tete(sansCheveux(exprToro(TENUE[p], p, e))); // chauves : visage entier visible, tête recadrée sur son bord haut
};
export const FicheToro: React.FC = () => {
	const f = Math.min(useCurrentFrame(), N_FICHE_TORO - 1), sc = f < VUES.length && VUES[f].scene;
	return (
		<AbsoluteFill style={{backgroundColor: "#2a2d36"}}>
			{sc ? <ThreeCanvas width={1080} height={1080} shadows dpr={1} gl={{antialias: false}}><Vue1 f={f} /></ThreeCanvas>
				: <ThreeCanvas width={1080} height={1080} dpr={1} gl={{antialias: true, toneMapping: THREE.NoToneMapping}}><Vue1 f={f} /></ThreeCanvas>}
		</AbsoluteFill>
	);
};
