// Grande fiche de « La lame rouge » (Anime Cube, 20/12/2026) : tous les nouveaux personnages, Milo comme étalon d'échelle.
// Images (P = 8 personnages) : 0 → 4P-1 en pied, lumière neutre (face, trois quarts, profil, dos) ; 4P → 8P-1 têtes, mêmes angles ;
// 8P → 11P-1 trois gros plans par personnage (neutre, colère ou peur, surpris) ; 11P → 12P-1 un plan par personnage en lumière de
// scène (nuit à la lueur rouge pour Yuna, braises pour le forgeron, matin pour Darius et le directeur) ; puis les extras (`EXTRAS`).
// Rendu (entrée à part, sans les épisodes en cours) :
//   ../../node_modules/.bin/remotion render src/index-lame-rouge-fiche.tsx FicheLameRouge out/t4/lame-rouge/rendu --sequence --image-format=jpeg --concurrency=1
// puis /usr/bin/python3 outils/planche_lame_rouge.py → out/t4/lame-rouge/fiche.jpg (+ fiche-visages.jpg)
import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, usePret4} from "./Perso4";
import {Cam4, V, V3} from "./Decor4";
import {Eclairage4} from "./Eclairage4";
import {LIEUX} from "./Decors4";
import {ECL_REF} from "./EclRef";
import {MILO} from "./Troupe4";
import type {Expr} from "./Visage4";
import {DARIUS, DIRECTEUR, FORGERON, MAIN_AU_COL, MAIN_AU_COL_DEVANT, TROUPE_LAME_ROUGE, TenueLR, YUNA, YUNA_ENFANT, YUNA_NUIT, chevalierOr, dariusSabre,
	directeurCol, eleveSabre, forgeron, gardeEcole, gardeRempart, yunaSabre} from "./TroupeLameRouge";
import {Sabre} from "./AccessoiresLameRouge";

export const FICHE_LR: [string, string, TenueLR][] = [["Milo", "étalon (La flamme blanche)", MILO], ...TROUPE_LAME_ROUGE];
const P = FICHE_LR.length, LACETS = [0, 40, 90, 180];
const EXPR3: Record<string, Expr[]> = {Milo: ["neutre", "colere", "surpris"], Yuna: ["neutre", "colere", "surpris"], "Yuna (nuit)": ["neutre", "peur", "triste"],
	"Yuna à 8 ans": ["neutre", "peur", "surpris"], "Le forgeron": ["neutre", "colere", "surpris"], "Forgeron doré": ["joie", "neutre", "surpris"],
	Darius: ["neutre", "colere", "surpris"], "Le directeur": ["neutre", "colere", "surpris"]} as Record<string, Expr[]>;
export const exprFicheLR = (nom: string): Expr[] => EXPR3[nom] ?? (["neutre", "neutre", "neutre"] as Expr[]);
/** Tenue d'un personnage pour une expression (le forgeron : ses sourcils 3D suivent l'expression). */
const tenueExpr = (i: number, e: Expr): TenueLR => {
	const [nom, , tenue] = FICHE_LR[i];
	if (nom === "Le forgeron") return forgeron({sourcils: e});
	if (nom === "Forgeron doré") return forgeron({sourcils: e, dore: true});
	return tenue;
};
const I_TETES = P * 4, I_EXPR = P * 8, I_SCENE = P * 11, I_EXTRA = P * 12;
type Extra = {nom: string; scene?: boolean; f: () => React.ReactElement};
const Studio: React.FC = () => (<>
	<color attach="background" args={["#2a2d36"]} />
	<hemisphereLight args={["#fff6f0", "#d8b8ac", 1.5]} />
	<directionalLight position={[6, 12, 20]} intensity={0.9} />
	<directionalLight position={[-8, 6, -14]} intensity={0.35} />
</>);
const studio = (cam: {de: V3; vers: V3; fov: number}, enfant: React.ReactNode) => (<><Studio /><Cam4 v={{de: V(...cam.de), vers: V(...cam.vers), fov: cam.fov}} k={0} t={0} />{enfant}</>);
const t0 = 1.3;
/** Plan buste de trois quarts (caméra à `az` degrés autour du personnage, + = vers sa gauche). */
const buste = (tenue: TenueLR, o: {lacet?: number; az?: number; a?: React.ComponentProps<typeof Perso4>["a"]; expr?: Expr; dy?: number; fov?: number; dist?: number} = {}) => {
	const T = tenue.taille ?? 1, az = THREE.MathUtils.degToRad(o.az ?? 0), d = o.dist ?? 40, y = (o.dy ?? 3.9) * T;
	return studio({de: [Math.sin(az) * d, y, Math.cos(az) * d], vers: [0, y, 0], fov: (o.fov ?? 6.2) * T},
		<Perso4 nom="X" ouverts pos={[0, 0, 0]} lacet={o.lacet ?? 0} t={t0} ampl={0} {...tenue} expr={o.expr ?? "neutre"} a={o.a} />);
};
const pied = (tenue: TenueLR, o: {az?: number; lacet?: number; a?: React.ComponentProps<typeof Perso4>["a"]; expr?: Expr} = {}) => {
	const T = tenue.taille ?? 1, az = THREE.MathUtils.degToRad(o.az ?? 0);
	return studio({de: [Math.sin(az) * 70, 2.95 * T, Math.cos(az) * 70], vers: [0, 2.95 * T, 0], fov: 5.6 * T},
		<Perso4 nom="X" ouverts pos={[0, 0, 0]} lacet={o.lacet ?? 0} t={t0} ampl={0} {...tenue} expr={o.expr ?? "neutre"} a={o.a} />);
};
const rang = (tenues: TenueLR[], dos = false) => studio({de: [0, 3.2, 90], vers: [0, 3.2, 0], fov: 9.4},
	<>{tenues.map((t, j) => <Perso4 key={j} nom={"R" + j} ouverts pos={[(j - (tenues.length - 1) / 2) * 2.9, 0, 0]} lacet={dos ? 160 + j * 5 : [0, 15, -10, 20, -15, 10][j % 6]} t={t0} ampl={0} {...t} expr="neutre" />)}</>);
const GARDE_SABRE = {brasD: [62, 6, 34, 0] as [number, number, number, number], brasG: [6, 8] as [number, number]};
const EXTRAS: Extra[] = [
	// 0 : toute la troupe côte à côte avec Milo (échelle) ; 1 : élèves de l'école (figurants) ; 2 : les mêmes de dos ; 3 : gardes
	{nom: "echelle", f: () => studio({de: [0, 3.3, 100], vers: [0, 3.3, 0], fov: 9.6}, <>{[MILO, YUNA, YUNA_ENFANT, FORGERON, DARIUS, DIRECTEUR].map((t, j) => <Perso4 key={j} nom={"E" + j} ouverts pos={[(j - 2.5) * 2.75, 0, 0]} lacet={0} t={t0} ampl={0} {...t} expr="neutre" />)}</>)},
	{nom: "eleves", f: () => rang([0, 1, 2, 3, 4].map((g) => eleveSabre(g)))},
	{nom: "eleves-dos", f: () => rang([0, 1, 2, 3, 4].map((g) => eleveSabre(g)), true)},
	{nom: "gardes", f: () => rang([gardeEcole(1), gardeEcole(2), gardeRempart(1), gardeRempart(2), chevalierOr(1)])},
	// 4-5 : Yuna sabre au clair (acier), puis la lame rouge allumée ; 6 : Yuna de dos 3/4 (queue de cheval, ruban) ; 7 : Darius lame d'or
	{nom: "yuna-sabre", f: () => pied(yunaSabre("acier", 0, 0), {az: 35, lacet: 10, a: GARDE_SABRE, expr: "determine"})},
	{nom: "yuna-lame-rouge", f: () => buste(yunaSabre("rouge", 1, 0), {az: 30, lacet: 10, a: GARDE_SABRE, expr: "peur", dy: 3.9, fov: 9})},
	{nom: "yuna-ruban", f: () => buste(YUNA, {az: 145, dy: 4.3, fov: 4.6})},
	{nom: "darius-sabre", f: () => pied(dariusSabre("or", 0.7, 0), {az: -35, lacet: -10, a: GARDE_SABRE, expr: "moqueur"})},
	// 8-9 : le forgeron lève le marteau ; il pâlit (gros plan)
	{nom: "forgeron-marteau", f: () => buste(forgeron({marteau: -50, sourcils: "determine"}), {az: 40, lacet: 10, a: {brasD: [100, 10, 40, 0], brasG: [20, 10, 30]}, expr: "determine", dy: 4.4, fov: 11})},
	{nom: "forgeron-pale", f: () => buste(forgeron({pale: 1, sourcils: "peur"}), {az: 25, expr: "peur", dy: 4.42, fov: 3.4})},
	// 10-13 : le directeur, main au col (variante basse sous 3 angles, variante haute), col défait (partie 5)
	{nom: "col-face", f: () => buste(DIRECTEUR, {az: 30, a: MAIN_AU_COL, dy: 4.0, fov: 5})},
	{nom: "col-main", f: () => buste(DIRECTEUR, {az: -40, a: MAIN_AU_COL, dy: 4.0, fov: 5})},
	{nom: "col-dos", f: () => buste(DIRECTEUR, {az: -130, a: MAIN_AU_COL, dy: 4.0, fov: 5})},
	{nom: "col-devant", f: () => buste(DIRECTEUR, {az: 30, a: MAIN_AU_COL_DEVANT, dy: 4.0, fov: 5})},
	{nom: "col-ouvert", f: () => buste(directeurCol(1), {az: 20, dy: 4.2, fov: 3.8, expr: "colere"})},
	// 14 : les quatre couleurs de lame côte à côte (acier, bleu, or, rouge)
	{nom: "lames", f: () => studio({de: [0, 0.4, 30], vers: [0, 0.4, 0], fov: 14}, <>{(["acier", "bleu", "or", "rouge"] as const).map((l, j) => <group key={l} position={[(j - 1.5) * 1.6, -1.4, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 2]}><Sabre lame={l} lueur={l === "acier" ? 0 : 1} garniture={j === 2 ? "darius" : "eleve"} /></group>)}</>)},
];
export const N_FICHE_LR = I_EXTRA + EXTRAS.length;

const Neutre: React.FC<{f: number}> = ({f}) => {
	const pret = usePret4();
	if (!pret) return <Studio />;
	if (f < I_EXPR) {
		const enPied = f < I_TETES, k = f % I_TETES, i = k >> 2, [, , tenue] = FICHE_LR[i], lacet = LACETS[k % 4], T = tenue.taille ?? 1;
		const v = enPied ? {de: [0, 2.95 * T, 70] as V3, vers: [0, 2.95 * T, 0] as V3, fov: 5.6 * T} : {de: [0, 4.42 * T, 40] as V3, vers: [0, 4.42 * T, 0] as V3, fov: 3.4 * T};
		return studio(v, <Perso4 nom="T" ouverts pos={[0, 0, 0]} lacet={lacet} t={t0} ampl={0} {...tenue} expr="neutre" />);
	}
	const j = f - I_EXPR, i = Math.floor(j / 3), [nom, , tenue0] = FICHE_LR[i], e = exprFicheLR(nom)[j % 3], tenue = tenueExpr(i, e), T = tenue0.taille ?? 1;
	return studio({de: [4 * T, 4.42 * T, 39.8], vers: [0, 4.42 * T, 0], fov: 3.1 * T}, <Perso4 nom="E" ouverts pos={[0, 0, 0]} lacet={0} t={t0} ampl={0} {...tenue} expr={e} />);
};

/** Lumière de scène : nuit à la lueur rouge (chaumière : Yuna), braises (chaumière : le forgeron), matin (village : les autres). */
const Scene: React.FC<{i: number}> = ({i}) => {
	const pret = usePret4(), t = t0, [nom, , tenue0] = FICHE_LR[i];
	const nuit = nom.startsWith("Yuna"), forge = nom.includes("orgeron");
	const tenue: TenueLR = nom === "Yuna (nuit)" ? {...YUNA_NUIT, objetD: <Sabre lame="rouge" lueur={1} angle={-10} garniture="yuna" />} : tenue0;
	const T = tenue.taille ?? 1;
	if (nuit || forge) {
		const L = LIEUX.chaumiere, O = L.O, w = (p: V3): V3 => [p[0] + O[0], p[1] + O[1], p[2] + O[2]];
		const Pp: V3 = [-2.4, 0, -0.4], sujet: V3 = [Pp[0], 4.6 * T, Pp[2]];
		const src = nuit ? {p: w([Pp[0] + 0.6, 2.6 * T, Pp[2] + 1.6]), c: "#ff2a3a", i: 3, portee: 6} : {p: w([Pp[0] + 1.2, 1.4, Pp[2] + 2.2]), c: "#ff8a2a", i: 4, portee: 7};
		const a = nom === "Yuna (nuit)" ? {brasD: [40, 4, 60, 0] as [number, number, number, number]} : undefined;
		return (<>
			<Cam4 v={{de: V(...w([-1.0, 4.9 * T, 7.6 + 2 * (T - 1)])), vers: V(...w([Pp[0], 4.4 * T, Pp[2]])), fov: 38}} k={0} t={t} />
			<Eclairage4 amb="bougies" {...L.ecl} {...ECL_REF.bougie} source={src} cible={w(sujet)} sujets={[new THREE.Vector3(...w(sujet))]} rayon={2.4} flou={2} net={new THREE.Vector3(...w(sujet))} />
			<group position={O}><L.Comp t={t} /></group>
			{pret && <Perso4 nom="S" ouverts pos={w(Pp)} lacet={12} t={t} ampl={0} {...tenue} expr={nuit ? "peur" : "neutre"} a={a} />}
		</>);
	}
	const L = LIEUX.village, O = L.O, w = (p: V3): V3 => [p[0] + O[0], p[1] + O[1], p[2] + O[2]];
	const Pp: V3 = [-2, 0, 22], sujet: V3 = [Pp[0], 4.7 * T, Pp[2]];
	return (<>
		<Cam4 v={{de: V(...w([-0.4, 5.0 * T + 0.3, 33.5])), vers: V(...w([Pp[0], 3.0 * T + 0.4, Pp[2]])), fov: 30}} k={0} t={t} />
		<Eclairage4 amb="jour" {...L.ecl} {...ECL_REF.villeJour} cible={w(sujet)} sujets={[new THREE.Vector3(...w(sujet))]} rayon={2.6} flou={1.5} net={new THREE.Vector3(...w(sujet))} />
		<group position={O}><L.Comp t={t} /></group>
		{pret && <Perso4 nom="S" ouverts pos={w(Pp)} lacet={12} t={t} ampl={0} {...tenue} expr="neutre" />}
	</>);
};

export const FicheLameRouge: React.FC = () => {
	const f = Math.min(useCurrentFrame(), N_FICHE_LR - 1);
	const ex = f >= I_EXTRA ? EXTRAS[f - I_EXTRA] : null, scene = (f >= I_SCENE && f < I_EXTRA) || (ex && ex.scene);
	return (
		<AbsoluteFill style={{backgroundColor: "#2a2d36"}}>
			{scene ? (
				<ThreeCanvas width={1080} height={1080} shadows dpr={1} gl={{antialias: false}}>{ex ? ex.f() : <Scene i={f - I_SCENE} />}</ThreeCanvas>
			) : (
				<ThreeCanvas width={1080} height={1080} dpr={1} gl={{antialias: true, toneMapping: THREE.NoToneMapping}}>{ex ? <ExtraStudio e={ex} /> : <Neutre f={f} />}</ThreeCanvas>
			)}
		</AbsoluteFill>
	);
};
const ExtraStudio: React.FC<{e: Extra}> = ({e}) => {const pret = usePret4(); return pret ? e.f() : <Studio />;};
export const NOMS_EXTRAS_LR = EXTRAS.map((e) => e.nom);
