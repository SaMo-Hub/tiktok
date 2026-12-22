// Grande fiche de « Dix pas » (a55, Anime Cube, 22/12/2026) : tous les personnages de référence. De jour dans la cour de « La lame
// rouge » (`lrCour`, fond neutre emprunté : les décors de l'épisode se font à part) avec la lumière Anime Cube (`eclAC(ECL_LR.cour)`) ;
// vues de NUIT bleutée sur une herbe sombre (sol + `Herbe` de la bibliothèque, lumière `ECL_MV.toit` de La main vide) pour vérifier
// que Nino se détache. Caméra fixe devant (+z) : c'est le personnage qui tourne (3/4 = lacet 40, profil 90, dos 180). Calquée sur
// FicheMainVide. Deux compositions (entrée à part `src/index-a55-fiche.tsx`, jamais `src/index.ts`) :
//   FicheDixPas     1080 × 1350 : vues individuelles (pied, têtes, expressions, ballon, charbon, main sur les yeux, nuit)
//   FicheDixPasRang 1920 × 1080 : rangs (foule de la ville, foule de dehors, les deux âges, distribution, nuit)
// Rendu : ../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-a55-fiche.tsx FicheDixPas out/t4/dix-pas/rendu --sequence --image-format=jpeg --concurrency=1 --timeout=120000 --frames=0-<N-1>
//         idem FicheDixPasRang out/t4/dix-pas/rang --frames=0-<R-1>
// puis /usr/bin/python3 outils/planche_dix_pas.py → out/t4/dix-pas/fiche.jpg et fiche-visages.jpg.
import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Perso4Props, Tenue4, usePret4, Angles4, repereMain4} from "./Perso4";
import {Cam4, V3} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {ECL_LR, LIEUX_LR} from "./LieuxLameRouge";
import {ECL_MV} from "./LieuxMainVide";
import {eclAC} from "./StyleAC";
import type {Expr} from "./Visage4";
import {Herbe} from "../../../../bibliotheque/three/objets/ObjetsLac";
import {BallonEssaiDP} from "./AccessoiresDixPas";
import {CHARBON_DP, COUPLE_DP_A, COUPLE_DP_B, GARDE2_DP, GARDE_DP, GARDE_DP_TETE, HOMME_DP, MAIN_YEUX_DP, MERE_DP, NINO, NINO6, PRISE_BALLON_DP, TIMO, TIMO13, VIEILLE_DP,
	centreBallonDP, fouleDehors, fouleVille} from "./TroupeDixPas";

const H: V3 = [0, 0, 6], T0 = 4.7;
type Cadre = "pied" | "tete" | "buste";
type Vue = {nom: string; tn: Tenue4; cadre: Cadre; lacet?: number; expr?: Expr; a?: Angles4; nuit?: boolean; ballon?: boolean; mains?: boolean; objetG?: React.ReactNode};
const E = (nom: string, tn: Tenue4, expr: Expr, lacet = 0): Vue => ({nom, tn, cadre: "tete", expr, lacet});
const principal = (n: string, tn: Tenue4, complet = true): Vue[] => [
	{nom: `${n}-pied-face`, tn, cadre: "pied"}, {nom: `${n}-pied-34`, tn, cadre: "pied", lacet: 40},
	...(complet ? [{nom: `${n}-pied-profil`, tn, cadre: "pied", lacet: 90} as Vue] : []), {nom: `${n}-pied-dos`, tn, cadre: "pied", lacet: 180},
	{nom: `${n}-tete-face`, tn, cadre: "tete"}, ...(complet ? [{nom: `${n}-tete-34`, tn, cadre: "tete", lacet: 38} as Vue] : []),
];
const BRAS: Angles4 = {brasD: [6, 8, 16, 0], brasG: [6, 8, 16, 0]};
export const EXPR_NINO_DP: Expr[] = ["neutre", "triste", "surpris", "choque", "determine", "fermes", "peur", "emu"];
export const EXPR_TIMO_DP: Expr[] = ["neutre", "malice", "sourire", "emu", "rage"];
export const EXPR_GARDE_DP: Expr[] = ["cri", "peur", "choque", "emu"];
export const VUES_DP: Vue[] = [
	...principal("nino", NINO), ...principal("nino6", NINO6, false), ...principal("timo", TIMO), ...principal("timo13", TIMO13, false),
	...principal("garde", GARDE_DP), {nom: "gardetete-pied-face", tn: GARDE_DP_TETE, cadre: "pied"}, {nom: "gardetete-tete-34", tn: GARDE_DP_TETE, cadre: "tete", lacet: 38},
	...principal("garde2", GARDE2_DP, false), ...principal("homme", HOMME_DP, false), ...principal("mari", COUPLE_DP_A, false), ...principal("femme", COUPLE_DP_B, false),
	...principal("vieille", VIEILLE_DP), ...principal("mere", MERE_DP, false),
	// expressions
	...EXPR_NINO_DP.map((e) => E(`nino-${e}`, NINO, e)), E("nino6-sourire", NINO6, "sourire"), E("nino6-triste", NINO6, "triste"),
	...EXPR_TIMO_DP.map((e) => E(`timo-${e}`, TIMO, e)), E("timo13-malice", TIMO13, "malice"), E("timo13-sourire", TIMO13, "sourire"),
	...EXPR_GARDE_DP.map((e) => E(`garde-${e}`, GARDE_DP, e, 15)), E("gardetete-emu", GARDE_DP_TETE, "emu", 15),
	E("mere-choque", MERE_DP, "choque"), E("mere-emu", MERE_DP, "emu"), E("vieille-sourire", VIEILLE_DP, "sourire", 15),
	// accessoires et poses
	{nom: "timo-ballon", tn: TIMO, cadre: "pied", lacet: 30, a: PRISE_BALLON_DP, ballon: true, expr: "malice"},
	{nom: "nino-ballon", tn: NINO, cadre: "pied", lacet: -30, a: PRISE_BALLON_DP, ballon: true, expr: "determine"},
	{nom: "nino-mains", tn: NINO, cadre: "pied", a: PRISE_BALLON_DP, mains: true},
	{nom: "timo-charbon", tn: TIMO, cadre: "buste", lacet: -25, a: {brasD: [6, 8, 16, 0], brasG: [70, 12, 70, 0, 0]}, objetG: CHARBON_DP, expr: "malice"},
	{nom: "garde-mainyeux", tn: GARDE_DP, cadre: "pied", lacet: 20, a: MAIN_YEUX_DP, expr: "peur"},
	// nuit bleutée sur herbe sombre
	{nom: "nino-nuit-face", tn: NINO, cadre: "pied", nuit: true}, {nom: "nino-nuit-dos", tn: NINO, cadre: "pied", lacet: 180, nuit: true},
	{nom: "nino-nuit-tete", tn: NINO, cadre: "tete", lacet: 20, nuit: true, expr: "fermes"}, {nom: "timo-nuit-face", tn: TIMO, cadre: "pied", lacet: 20, nuit: true, expr: "malice"},
];
export const N_FICHE_DP = VUES_DP.length;

const L = LIEUX_LR.lrCour, O = L.O;
const w = (p: V3): V3 => [p[0] + O[0], p[1] + O[1], p[2] + O[2]];
const Vw = (p: V3) => new THREE.Vector3(...w(p));
const Lieu = L.Comp as React.FC<Record<string, unknown>>;
// ---- prairie de nuit (posée au même endroit que la cour, dans le groupe décalé de O)
const GEO_SOL = new THREE.PlaneGeometry(400, 400); GEO_SOL.rotateX(-Math.PI / 2);
const MAT_SOL = new THREE.MeshStandardMaterial({color: "#2a4a3a", roughness: 1});
const PrairieNuit: React.FC = () => (<group>
	<mesh geometry={GEO_SOL} material={MAT_SOL} receiveShadow />
	<Herbe larg={34} prof={34} n={5000} h={0.7} t={T0} graine={11} />
</group>);
/** Caméra d'un cadrage (personnage en H, face à +z) ; `ck` = échelle du corps : centre de la tête à (4 ck + 0,6) × taille. */
const camera = (c: Cadre, T: number, ck = 1) => {
	const z = H[2], yt = (4 * ck + 0.6) * T, d = yt - 4.6 * T;
	if (c === "pied") {const hh = (4 * ck + 1.3) * T; return {de: [0, hh * 0.55, z + hh * 2.5] as V3, vers: [0, hh * 0.5, z] as V3, fov: 32, sujetY: yt, rayon: 4};}
	if (c === "buste") return {de: [0, 4.4 * T + d, z + 9 * T] as V3, vers: [0, 3.9 * T + d, z] as V3, fov: 30, sujetY: yt, rayon: 2.8};
	return {de: [0, 4.75 * T + d, z + 6.2 * T] as V3, vers: [0, 4.6 * T + d, z] as V3, fov: 30, sujetY: yt, rayon: 2.4};
};
const props = (v: Vue): Perso4Props => ({nom: "V", ...v.tn, t: T0, pos: H, lacet: v.lacet ?? 0, expr: v.expr ?? "neutre", ouverts: true, regard: [0, 0], ampl: 0, a: v.a ?? BRAS, objetG: v.objetG});
const Scene: React.FC<{v: Vue}> = ({v}) => {
	const pret = usePret4(), T = v.tn.taille ?? 1, ck = v.tn.corpsK ?? 1;
	const c = camera(v.cadre, T, ck);
	const sujet = Vw([0, c.sujetY, H[2]]);
	const base = v.nuit ? ECL_MV.toit : eclAC(ECL_LR.cour);
	const p = props(v), cb = v.ballon ? centreBallonDP(p) : null;
	return (<>
		<Cam4 v={{de: Vw(c.de), vers: Vw(c.vers), fov: c.fov}} k={0} t={T0} />
		<Eclairage4 amb={v.nuit ? "nuit" : "jour"} {...base} cible={w([0, c.sujetY, H[2]])} sujets={[sujet]} rayon={c.rayon} net={sujet} etal={base.etal as Eclairage4Props["etal"]} />
		<group position={O}>
			{v.nuit ? <PrairieNuit /> : <Lieu t={T0} />}
			{pret && <Perso4 {...p} />}
			{pret && cb && <BallonEssaiDP pos={[cb.x, cb.y, cb.z]} />}
			{pret && v.mains && ([-1, 1] as const).map((k) => {const m = new THREE.Vector3().setFromMatrixPosition(repereMain4(p, k)); return <BallonEssaiDP key={k} r={0.08} c={k < 0 ? "#20e040" : "#2060ff"} pos={[m.x, m.y, m.z]} />;})}
		</group>
	</>);
};
export const FicheDixPas: React.FC = () => {
	const f = Math.min(useCurrentFrame(), N_FICHE_DP - 1);
	return (<AbsoluteFill style={{backgroundColor: "#000"}}>
		<ThreeCanvas width={1080} height={1350} shadows dpr={1} gl={{antialias: false}}><Scene v={VUES_DP[f]} /></ThreeCanvas>
	</AbsoluteFill>);
};

// ================================================================ rangs (1920 × 1080)
type Rang = {nom: string; tns: Tenue4[]; ecart?: number; nuit?: boolean};
export const RANGS_DP: Rang[] = [
	{nom: "ville", tns: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((g) => fouleVille(g)), ecart: 2.5},
	{nom: "dehors", tns: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((g) => fouleDehors(g)), ecart: 2.5},
	{nom: "ages", tns: [NINO6, NINO, TIMO13, TIMO], ecart: 3.2},
	{nom: "distribution", tns: [GARDE2_DP, GARDE_DP, HOMME_DP, COUPLE_DP_A, COUPLE_DP_B, MERE_DP, VIEILLE_DP], ecart: 3.0},
	{nom: "nuit", tns: [fouleDehors(3), fouleDehors(0), TIMO, NINO, VIEILLE_DP, fouleDehors(5)], ecart: 3.0, nuit: true},
	{nom: "deux-mondes", tns: [fouleVille(0), fouleVille(3), fouleVille(5), fouleVille(7), fouleDehors(1), fouleDehors(3), fouleDehors(4), fouleDehors(7)], ecart: 2.7},
];
export const N_RANGS_DP = RANGS_DP.length;
const SceneRang: React.FC<{r: Rang}> = ({r}) => {
	const pret = usePret4(), n = r.tns.length, ec = r.ecart ?? 2.55;
	const larg = (n - 1) * ec, ZR = 2, cam: V3 = [0, 3.6, ZR + Math.min(26, Math.max(14, larg * 0.95 + 6))];
	const ecl = r.nuit ? ECL_MV.toit : eclAC(ECL_LR.cour);
	return (<>
		<Cam4 v={{de: Vw(cam), vers: Vw([0, 2.9, ZR]), fov: 36}} k={0} t={T0} />
		<Eclairage4 amb={r.nuit ? "nuit" : "jour"} {...ecl} cible={w([0, 3, ZR])} sujets={r.tns.map((_, j) => Vw([(j - (n - 1) / 2) * ec, 4.3, ZR]))} rayon={3} net={Vw([0, 4.3, ZR])} etal={ecl.etal as Eclairage4Props["etal"]} />
		<group position={O}>
			{r.nuit ? <PrairieNuit /> : <Lieu t={T0} />}
			{pret && r.tns.map((t, j) => <Perso4 key={j} nom={"R" + j} {...t} t={T0} pos={[(j - (n - 1) / 2) * ec, 0, ZR]} lacet={[0, 12, -10, 18, -14, 8, -6, 14, -12, 6][j % 10]} expr="neutre" ouverts ampl={0} a={BRAS} />)}
		</group>
	</>);
};
export const FicheDixPasRang: React.FC = () => {
	const f = Math.min(useCurrentFrame(), N_RANGS_DP - 1);
	return (<AbsoluteFill style={{backgroundColor: "#000"}}>
		<ThreeCanvas width={1920} height={1080} shadows dpr={1} gl={{antialias: false}}><SceneRang r={RANGS_DP[f]} /></ThreeCanvas>
	</AbsoluteFill>);
};

// ================================================================ coupes (22/12/2026, retour de Sacha : raie au milieu pour Nino, Timo hérissé de face)
// FicheDixPasCoupes 1080 × 1350 : têtes de face, 3/4, profil, dos de Nino (ancienne `animeNinoDP`, `animeNinoDP2`, `animeNinoDP3`) et de
// Timo (après) ; l'« avant » de Timo vient des images gardées dans out/t4/dix-pas/avant/.
const COUPES_NINO = ["animeNinoDP", "animeNinoDP2", "animeNinoDP3"] as const;
const tetes4 = (n: string, tn: Tenue4): Vue[] => [0, 38, 90, 180].map((l) => ({nom: `${n}-${l}`, tn, cadre: "tete" as Cadre, lacet: l}));
export const VUES_COUPES: Vue[] = [
	...COUPES_NINO.flatMap((c) => tetes4(c, {...NINO, coiffure: c} as Tenue4)),
	...tetes4("timo", TIMO), ...tetes4("timo13", TIMO13),
];
export const N_COUPES = VUES_COUPES.length;
export const FicheDixPasCoupes: React.FC = () => {
	const f = Math.min(useCurrentFrame(), N_COUPES - 1);
	return (<AbsoluteFill style={{backgroundColor: "#000"}}>
		<ThreeCanvas width={1080} height={1350} shadows dpr={1} gl={{antialias: false}}><Scene v={VUES_COUPES[f]} /></ThreeCanvas>
	</AbsoluteFill>);
};
