// Grande fiche du « Roi Démon » (a52, Anime Cube, 21/12/2026) : tous les personnages de référence, de jour dans la cour de « La lame
// rouge » (`lrCour`) avec la lumière Anime Cube (`eclAC(ECL_LR.cour)`, comme le banc `TestHerosJour`), caméra fixe devant (+z) : c'est
// le personnage qui tourne (3/4 = lacet 40, dos = 180), le fond ne change pas. Une image par vue (`VUES`, noms relus par la planche).
// Deux compositions (entrée à part `src/index-a52-fiche.tsx`, jamais `src/index.ts`) :
//   FicheRoiDemon     1080 × 1350 : vues individuelles (pied, têtes, expressions, variantes)
//   FicheRoiDemonRang 1920 × 1080 : rangs (élèves, élèves de dos, villageois, paladins + prof + moqueur, Roi Démon géant)
// Rendu : ../../node_modules/.bin/remotion render src/index-a52-fiche.tsx FicheRoiDemon out/t4/roi-demon/rendu --sequence --image-format=jpeg --concurrency=2 --frames=0-<N-1>
//         ../../node_modules/.bin/remotion render src/index-a52-fiche.tsx FicheRoiDemonRang out/t4/roi-demon/rang --sequence --image-format=jpeg --concurrency=1 --frames=0-<M-1>
// puis /usr/bin/python3 outils/planche_roi_demon.py → out/t4/roi-demon/fiche.jpg et fiche-visages.jpg.
import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Tenue4, usePret4, Angles4} from "./Perso4";
import {Cam4, V3} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {ECL_LR, LIEUX_LR} from "./LieuxLameRouge";
import {eclAC} from "./StyleAC";
import type {Expr} from "./Visage4";
import {AIKO, HARU, HARU_LUNETTES, HARU_ROUGE, K_TETE, MOQUEUR, PALADIN_A, PALADIN_B, PROF, RONDS, TENZO, eleveRD, formeRD, haruLunettes, villageoisRD} from "./TroupeRoiDemon";
import {RoiDemonGeant} from "./AccessoiresRoiDemon";

const H: V3 = [0, 0, 6], T0 = 4.7;
type Cadre = "pied" | "tete" | "yeux" | "buste";
/** `cam` (comparaison à l'original) : caméra libre, en unités × taille, relative au personnage (x, y, z depuis ses pieds). */
type Vue = {nom: string; tn: Tenue4; cadre: Cadre; lacet?: number; expr?: Expr; a?: Angles4; regard?: [number, number]; cam?: {de: V3; vers: V3; fov: number};
	/** cadrage calculé pour cette échelle de corps (planche `corps` : même caméra pour les trois niveaux) */ ckCam?: number};
const E = (nom: string, tn: Tenue4, expr: Expr, cadre: Cadre = "tete", lacet = 0): Vue => ({nom, tn, cadre, expr, lacet});
const principal = (n: string, tn: Tenue4): Vue[] => [
	{nom: `${n}-pied-face`, tn, cadre: "pied"}, {nom: `${n}-pied-34`, tn, cadre: "pied", lacet: 40}, {nom: `${n}-pied-dos`, tn, cadre: "pied", lacet: 180},
	{nom: `${n}-tete-face`, tn, cadre: "tete"}, {nom: `${n}-tete-34`, tn, cadre: "tete", lacet: 38},
];
const BRAS: Angles4 = {brasD: [6, 8, 16, 0], brasG: [6, 8, 16, 0]};
export const VUES: Vue[] = [
	...principal("haru", HARU), ...principal("aiko", AIKO), ...principal("tenzo", TENZO),
	// expressions (6 pour Haru et Aiko ; Tenzo aimable / dur)
	...(["neutre", "sourire", "surpris", "peur", "determine", "triste"] as Expr[]).map((e) => E(`haru-${e}`, HARU, e)),
	...(["neutre", "sourire", "surpris", "peur", "determine", "triste"] as Expr[]).map((e) => E(`aiko-${e}`, AIKO, e)),
	E("tenzo-aimable", TENZO, "sourire"), E("tenzo-dur", TENZO, "colere"), E("tenzo-dur-34", TENZO, "determine", "tete", 30),
	{nom: "tenzo-profil", tn: TENZO, cadre: "tete", lacet: 90}, {nom: "tenzo-tete-dos", tn: TENZO, cadre: "tete", lacet: 160},
	// Haru : lunettes (face, 3/4, profil), lunettes à lueur rouge, yeux rouges (gros plan et très gros plan)
	{nom: "haru-lunettes", tn: HARU_LUNETTES, cadre: "tete"}, {nom: "haru-lunettes-34", tn: HARU_LUNETTES, cadre: "tete", lacet: 35}, {nom: "haru-lunettes-profil", tn: HARU_LUNETTES, cadre: "tete", lacet: 80},
	{nom: "haru-lunettes-lueur", tn: haruLunettes(1), cadre: "tete", lacet: 15},
	{nom: "haru-rouge", tn: HARU_ROUGE, cadre: "tete", expr: "determine"}, {nom: "haru-rouge-yeux", tn: HARU_ROUGE, cadre: "yeux", expr: "neutre"},
	{nom: "haru-yeux", tn: HARU, cadre: "yeux", expr: "neutre"},
	// Aiko : ruban de dos et de profil, médaille
	{nom: "aiko-buste-dos", tn: AIKO, cadre: "buste", lacet: 150}, {nom: "aiko-profil", tn: AIKO, cadre: "tete", lacet: 85}, {nom: "aiko-medaille", tn: AIKO, cadre: "buste", lacet: 15},
	// le moqueur, le professeur
	{nom: "moqueur-pied", tn: MOQUEUR, cadre: "pied"}, {nom: "moqueur-tete", tn: MOQUEUR, cadre: "tete"}, E("moqueur-34", MOQUEUR, "moqueur", "tete", 35), E("moqueur-rire", MOQUEUR, "rire"),
	{nom: "prof-pied", tn: PROF, cadre: "pied"}, {nom: "prof-tete", tn: PROF, cadre: "tete"}, {nom: "prof-34", tn: PROF, cadre: "tete", lacet: 35}, {nom: "prof-profil", tn: PROF, cadre: "tete", lacet: 85},
	// paladins
	{nom: "paladin-a", tn: PALADIN_A, cadre: "pied", lacet: 15}, {nom: "paladin-b", tn: PALADIN_B, cadre: "pied", lacet: -15}, {nom: "paladin-a-tete", tn: PALADIN_A, cadre: "tete", lacet: 20},
	{nom: "paladin-dos", tn: PALADIN_A, cadre: "pied", lacet: 160},
	// comparaison à la vidéo d'origine (mêmes cadrages que reference/persos/t79, t81, t57, t63, t60.5)
	{nom: "cmp-haru", tn: HARU, cadre: "tete", lacet: 6, cam: {de: [0.3, 4.3, 5.4], vers: [0, 4.4, 0], fov: 34}},
	{nom: "cmp-aiko", tn: AIKO, cadre: "buste", lacet: 12, expr: "surpris", cam: {de: [0.8, 3.7, 8.6], vers: [0, 3.9, 0], fov: 30}},
	{nom: "cmp-tenzo", tn: TENZO, cadre: "buste", lacet: 4, expr: "sourire", cam: {de: [0.2, 3.9, 7.0], vers: [0, 5.0, 0], fov: 36}},
	{nom: "cmp-eleve", tn: eleveRD(2), cadre: "buste", lacet: -40, cam: {de: [-0.6, 4.4, 7.6], vers: [0, 3.7, 0], fov: 32}},
	{nom: "cmp-paladin", tn: PALADIN_B, cadre: "pied", lacet: 20, cam: {de: [0.4, 3.2, 13.5], vers: [0, 3.0, 0], fov: 32}},
];
export const N_FICHE_RD = VUES.length;

const rad = THREE.MathUtils.degToRad;
const L = LIEUX_LR.lrCour, O = L.O;
const w = (p: V3): V3 => [p[0] + O[0], p[1] + O[1], p[2] + O[2]];
const Vw = (p: V3) => new THREE.Vector3(...w(p));
const Lieu = L.Comp as React.FC<Record<string, unknown>>;
/** Caméra d'un cadrage (personnage en H, face à +z) : distance, hauteur de l'œil, point visé, champ. */
/** `ck` = échelle du corps (`corpsK`) : le centre de la tête est à (4 ck + 0,6) × taille. */
const camera = (c: Cadre, T: number, haut: number, ck = 1) => {
	const z = H[2], yt = (4 * ck + 0.6) * T, d = yt - 4.6 * T;
	if (c === "pied") {const hh = (4 * ck + 1.3) * T + haut; return {de: [0, hh * 0.55, z + hh * 2.5] as V3, vers: [0, hh * 0.5, z] as V3, fov: 32, sujetY: yt, rayon: 4};}
	if (c === "buste") return {de: [0, 4.4 * T + d, z + 9 * T] as V3, vers: [0, 3.9 * T + d, z] as V3, fov: 30, sujetY: yt, rayon: 2.8};
	if (c === "yeux") return {de: [0, 4.6 * T + d, z + 3.3 * T] as V3, vers: [0, 4.58 * T + d, z] as V3, fov: 30, sujetY: yt, rayon: 2.4};
	return {de: [0, 4.75 * T + d, z + 6.2 * T] as V3, vers: [0, 4.6 * T + d, z] as V3, fov: 30, sujetY: yt, rayon: 2.4};
};
const Scene: React.FC<{v: Vue}> = ({v}) => {
	const pret = usePret4(), T = v.tn.taille ?? 1, haut = v.nom.includes("tenzo") ? 1.4 : 0;
	const ck = v.ckCam ?? v.tn.corpsK ?? 1, dy = (4 * ck - 4) * T;
	const c0 = camera(v.cadre, T, haut, ck), cm = v.cam;
	const c = cm ? {...c0, de: [cm.de[0] * T, cm.de[1] * T + dy, H[2] + cm.de[2] * T] as V3, vers: [cm.vers[0] * T, cm.vers[1] * T + dy, H[2] + cm.vers[2] * T] as V3, fov: cm.fov} : c0;
	const sujet = Vw([0, c.sujetY, H[2]]);
	const base = eclAC(ECL_LR.cour);
	return (<>
		<Cam4 v={{de: Vw(c.de), vers: Vw(c.vers), fov: c.fov}} k={0} t={T0} />
		<Eclairage4 amb="jour" {...base} cible={w([0, c.sujetY, H[2]])} sujets={[sujet]} rayon={c.rayon} net={sujet} etal={base.etal as Eclairage4Props["etal"]} />
		<group position={O}>
			<Lieu t={T0} />
			{pret && <Perso4 nom="V" {...v.tn} t={T0} pos={H} lacet={v.lacet ?? 0} expr={v.expr ?? "neutre"} ouverts regard={v.regard ?? [0, 0]} ampl={0} a={v.a ?? BRAS} />}
		</group>
	</>);
};
// ================================================================ planches de forme (tête carrée, taille du corps), 1080 × 1350
// tête : ronde | k 0,5 | k 0,8 (corps 1) × face, 3/4, profil ; corps (tête K_TETE) : 1 | 0,9 | 0,82 × pied face, 3/4 (caméra du corps 1)
const NIV_TETE = [0, 0.5, 0.8], NIV_CORPS = [1, 0.9, 0.82];
export const VUES_FORME: Vue[] = [
	...(["haru", "aiko", "tenzo"] as const).flatMap((n) => NIV_TETE.flatMap((k) => ([[0, "face"], [38, "34"], [85, "profil"]] as const).map(([l, a]) => ({nom: `tc-${n}-${k}-${a}`, tn: formeRD(RONDS[n], k, 1), cadre: "tete" as Cadre, lacet: l})))),
	...(["haru", "aiko", "tenzo"] as const).flatMap((n) => NIV_CORPS.flatMap((c) => ([[0, "face"], [40, "34"]] as const).map(([l, a]) => ({nom: `co-${n}-${c}-${a}`, tn: formeRD(RONDS[n], K_TETE, c), cadre: "pied" as Cadre, lacet: l, ckCam: 1})))),
];
export const N_FORME_RD = VUES_FORME.length;
export const FicheRoiDemonForme: React.FC = () => {
	const f = Math.min(useCurrentFrame(), N_FORME_RD - 1);
	return (<AbsoluteFill style={{backgroundColor: "#000"}}>
		<ThreeCanvas width={1080} height={1350} shadows dpr={1} gl={{antialias: false}}><Scene v={VUES_FORME[f]} /></ThreeCanvas>
	</AbsoluteFill>);
};

export const FicheRoiDemon: React.FC = () => {
	const f = Math.min(useCurrentFrame(), N_FICHE_RD - 1);
	return (<AbsoluteFill style={{backgroundColor: "#000"}}>
		<ThreeCanvas width={1080} height={1350} shadows dpr={1} gl={{antialias: false}}><Scene v={VUES[f]} /></ThreeCanvas>
	</AbsoluteFill>);
};

// ================================================================ rangs (1920 × 1080)
type Rang = {nom: string; tns: Tenue4[]; dos?: boolean; ecart?: number; roi?: boolean};
export const RANGS: Rang[] = [
	{nom: "eleves", tns: [0, 1, 2, 3, 4, 5, 6, 7].map((g) => eleveRD(g))},
	{nom: "eleves-dos", tns: [0, 1, 2, 3, 4, 5, 6, 7].map((g) => eleveRD(g)), dos: true},
	{nom: "villageois", tns: [0, 1, 2, 3, 4, 5].map((g) => villageoisRD(g)), ecart: 2.9},
	{nom: "escorte", tns: [PALADIN_A, TENZO, PALADIN_B, PROF, MOQUEUR, HARU, AIKO], ecart: 3.0},
	{nom: "roi-demon", tns: [HARU], roi: true},
];
export const N_RANGS_RD = RANGS.length;
const SceneRang: React.FC<{r: Rang}> = ({r}) => {
	const pret = usePret4(), n = r.tns.length, ec = r.ecart ?? 2.55;
	if (r.roi) {
		// le Roi Démon géant (taille 3,2) derrière la cour rougie, Haru au premier plan pour l'échelle
		const ecl = eclAC(ECL_LR.courRouge(1), {contre: {c: "#ff5a3c"}});
		const cible: V3 = [0, 8, H[2] - 10];
		return (<>
			<Cam4 v={{de: Vw([4, 4.2, H[2] + 22]), vers: Vw([0, 9, H[2] - 8]), fov: 42}} k={0} t={T0} />
			<Eclairage4 amb="jour" {...ecl} cible={w(cible)} sujets={[Vw([0, 15, H[2] - 14]), Vw([3.2, 4.2, H[2] + 6])]} rayon={6} net={Vw([3.2, 4.2, H[2] + 6])} etal={ecl.etal as Eclairage4Props["etal"]} />
			<group position={O}>
				<Lieu t={T0} rouge={1} />
				{pret && <>
					<RoiDemonGeant pos={[0, 0, H[2] - 14]} lacet={0} taille={3.2} t={T0} />
					<Perso4 nom="Hr" {...HARU} t={T0} pos={[3.2, 0, H[2] + 6]} lacet={160} expr="neutre" ouverts ampl={0} a={BRAS} />
				</>}
			</group>
		</>);
	}
	const larg = (n - 1) * ec, ZR = 2, cam: V3 = [0, 3.6, ZR + Math.min(24, Math.max(14, larg * 0.95 + 6))];
	const ecl = eclAC(ECL_LR.cour);
	return (<>
		<Cam4 v={{de: Vw(cam), vers: Vw([0, 2.9, ZR]), fov: 36}} k={0} t={T0} />
		<Eclairage4 amb="jour" {...ecl} cible={w([0, 3, ZR])} sujets={r.tns.map((_, j) => Vw([(j - (n - 1) / 2) * ec, 4.3, ZR]))} rayon={3} net={Vw([0, 4.3, ZR])} etal={ecl.etal as Eclairage4Props["etal"]} />
		<group position={O}>
			<Lieu t={T0} />
			{pret && r.tns.map((t, j) => <Perso4 key={j} nom={"R" + j} {...t} t={T0} pos={[(j - (n - 1) / 2) * ec, 0, ZR]} lacet={r.dos ? 180 : [0, 12, -10, 18, -14, 8, -6, 14][j % 8]} expr="neutre" ouverts ampl={0} a={BRAS} />)}
		</group>
	</>);
};
export const FicheRoiDemonRang: React.FC = () => {
	const f = Math.min(useCurrentFrame(), N_RANGS_RD - 1);
	return (<AbsoluteFill style={{backgroundColor: "#000"}}>
		<ThreeCanvas width={1920} height={1080} shadows dpr={1} gl={{antialias: false}}><SceneRang r={RANGS[f]} /></ThreeCanvas>
	</AbsoluteFill>);
};
void rad;
