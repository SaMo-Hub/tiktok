// Grande fiche de « La main vide » (a54, Anime Cube, 22/12/2026) : tous les personnages de référence, de jour dans la cour de « La lame
// rouge » (`lrCour`, fond neutre emprunté : les décors de l'épisode se font à part) avec la lumière Anime Cube (`eclAC(ECL_LR.cour)`),
// caméra fixe devant (+z) : c'est le personnage qui tourne (3/4 = lacet 40, profil 90, dos 180). Une image par vue (`VUES_MV`, noms
// relus par la planche). Calquée sur FicheRoiDemon. Deux compositions (entrée à part `src/index-a54-fiche.tsx`, jamais `src/index.ts`) :
//   FicheMainVide     1080 × 1350 : vues individuelles (pied, têtes, expressions, bras de Nao)
//   FicheMainVideRang 1920 × 1080 : rangs (ados du tournoi, foule des gradins, toute la distribution)
// Rendu : ../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-a54-fiche.tsx FicheMainVide out/t4/main-vide/rendu --sequence --image-format=jpeg --concurrency=1 --timeout=120000 --frames=0-<N-1>
//         idem FicheMainVideRang out/t4/main-vide/rang --frames=0-2
// puis /usr/bin/python3 outils/planche_main_vide.py → out/t4/main-vide/fiche.jpg et fiche-visages.jpg.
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
import {COSTAUD, ELI, GAMINE, NAO, NAO_GUERI, VAINCU, VAINQUEUR, VIEILLE, adoMV, fouleMV, gamineMV, naoBandage} from "./TroupeMainVide";

const H: V3 = [0, 0, 6], T0 = 4.7;
type Cadre = "pied" | "tete" | "buste";
/** `abs` : caméra en coordonnées absolues relatives aux pieds du personnage (x, y, z), sans mise à l'échelle. */
type Vue = {nom: string; tn: Tenue4; cadre: Cadre; lacet?: number; expr?: Expr; a?: Angles4; abs?: {de: V3; vers: V3; fov: number}};
const E = (nom: string, tn: Tenue4, expr: Expr, lacet = 0): Vue => ({nom, tn, cadre: "tete", expr, lacet});
const principal = (n: string, tn: Tenue4, complet = true): Vue[] => [
	{nom: `${n}-pied-face`, tn, cadre: "pied"}, {nom: `${n}-pied-34`, tn, cadre: "pied", lacet: 40},
	...(complet ? [{nom: `${n}-pied-profil`, tn, cadre: "pied", lacet: 90} as Vue] : []), {nom: `${n}-pied-dos`, tn, cadre: "pied", lacet: 180},
	{nom: `${n}-tete-face`, tn, cadre: "tete"}, ...(complet ? [{nom: `${n}-tete-34`, tn, cadre: "tete", lacet: 38} as Vue] : []),
];
const BRAS: Angles4 = {brasD: [6, 8, 16, 0], brasG: [6, 8, 16, 0]};
const COUDE: Angles4 = {brasD: [48, 14, 100, 0], brasG: [6, 8, 16, 0]};
// bras droit de Nao en gros plan : lacet 40 (le côté droit vers la caméra), caméra sur l'épaule et la poitrine
const CAM_BRAS = {de: [-0.65, 2.95, 6.4] as V3, vers: [-0.65, 2.7, 0.94] as V3, fov: 32};
const CAM_BRAS_DOS = {de: [-1.6, 2.9, -5.2] as V3, vers: [-0.9, 2.65, -0.2] as V3, fov: 32};
const B = (nom: string, tn: Tenue4, lacet = 40, a: Angles4 = BRAS, abs = CAM_BRAS): Vue => ({nom, tn, cadre: "buste", lacet, a, abs});
export const EXPR_ELI_MV: Expr[] = ["neutre", "sourire", "determine", "surpris", "triste", "douleur", "colere"];
export const EXPR_NAO_MV: Expr[] = ["neutre", "sourire", "malice", "calme", "determine", "surpris", "triste", "douleur", "colere"];
export const VUES_MV: Vue[] = [
	...principal("eli", ELI), ...principal("nao", NAO), ...principal("gamine", GAMINE), ...principal("costaud", COSTAUD), ...principal("vieille", VIEILLE),
	...principal("vainqueur", VAINQUEUR, false), ...principal("vaincu", VAINCU, false),
	// expressions
	...EXPR_ELI_MV.map((e) => E(`eli-${e}`, ELI, e)),
	...EXPR_NAO_MV.map((e) => E(`nao-${e}`, NAO, e)),
	...(["neutre", "moqueur", "rire", "surpris", "emu"] as Expr[]).map((e) => E(`gamine-${e}`, GAMINE, e)),
	E("costaud-rire", COSTAUD, "rire", 20), E("vieille-emu", VIEILLE, "emu", 15), E("vaincu-vide", VAINCU, "vide"),
	// le bras droit de Nao : veines 0 / 0,5 / 1, coude plié, lueurs qui s'éteignent, bandage qui tombe, bras guéri, de dos
	B("nao-bras-v0", naoBandage({veines: 0})), B("nao-bras-v05", naoBandage({veines: 0.5})), B("nao-bras-v1", naoBandage({veines: 1})),
	B("nao-bras-coude", naoBandage({veines: 0.5}), 70, COUDE),
	B("nao-bras-sortie", naoBandage({veines: 1, sortie: 0.6})), B("nao-bras-tombe", naoBandage({veines: 1, tombe: 0.5})),
	B("nao-bras-gueri", NAO_GUERI), B("nao-bras-dos", naoBandage({veines: 0}), 40, BRAS, CAM_BRAS_DOS),
	// la main de la gamine qui se rallume
	{nom: "gamine-lueur", tn: gamineMV(1), cadre: "pied", lacet: 35, a: {brasD: [18, 30, 40, 0], brasG: [6, 8, 16, 0]}, expr: "emu"},
];
export const N_FICHE_MV = VUES_MV.length;

const L = LIEUX_LR.lrCour, O = L.O;
const w = (p: V3): V3 => [p[0] + O[0], p[1] + O[1], p[2] + O[2]];
const Vw = (p: V3) => new THREE.Vector3(...w(p));
const Lieu = L.Comp as React.FC<Record<string, unknown>>;
/** Caméra d'un cadrage (personnage en H, face à +z) ; `ck` = échelle du corps : centre de la tête à (4 ck + 0,6) × taille. */
const camera = (c: Cadre, T: number, ck = 1) => {
	const z = H[2], yt = (4 * ck + 0.6) * T, d = yt - 4.6 * T;
	if (c === "pied") {const hh = (4 * ck + 1.3) * T; return {de: [0, hh * 0.55, z + hh * 2.5] as V3, vers: [0, hh * 0.5, z] as V3, fov: 32, sujetY: yt, rayon: 4};}
	if (c === "buste") return {de: [0, 4.4 * T + d, z + 9 * T] as V3, vers: [0, 3.9 * T + d, z] as V3, fov: 30, sujetY: yt, rayon: 2.8};
	return {de: [0, 4.75 * T + d, z + 6.2 * T] as V3, vers: [0, 4.6 * T + d, z] as V3, fov: 30, sujetY: yt, rayon: 2.4};
};
const Scene: React.FC<{v: Vue}> = ({v}) => {
	const pret = usePret4(), T = v.tn.taille ?? 1, ck = v.tn.corpsK ?? 1;
	const c0 = camera(v.cadre, T, ck), ab = v.abs;
	const c = ab ? {...c0, de: [ab.de[0], ab.de[1], H[2] + ab.de[2]] as V3, vers: [ab.vers[0], ab.vers[1], H[2] + ab.vers[2]] as V3, fov: ab.fov} : c0;
	const sujet = Vw([0, c.sujetY, H[2]]);
	const base = eclAC(ECL_LR.cour);
	return (<>
		<Cam4 v={{de: Vw(c.de), vers: Vw(c.vers), fov: c.fov}} k={0} t={T0} />
		<Eclairage4 amb="jour" {...base} cible={w([0, c.sujetY, H[2]])} sujets={[sujet]} rayon={c.rayon} net={sujet} etal={base.etal as Eclairage4Props["etal"]} />
		<group position={O}>
			<Lieu t={T0} />
			{pret && <Perso4 nom="V" {...v.tn} t={T0} pos={H} lacet={v.lacet ?? 0} expr={v.expr ?? "neutre"} ouverts regard={[0, 0]} ampl={0} a={v.a ?? BRAS} />}
		</group>
	</>);
};
export const FicheMainVide: React.FC = () => {
	const f = Math.min(useCurrentFrame(), N_FICHE_MV - 1);
	return (<AbsoluteFill style={{backgroundColor: "#000"}}>
		<ThreeCanvas width={1080} height={1350} shadows dpr={1} gl={{antialias: false}}><Scene v={VUES_MV[f]} /></ThreeCanvas>
	</AbsoluteFill>);
};

// ================================================================ rangs (1920 × 1080)
type Rang = {nom: string; tns: Tenue4[]; ecart?: number};
export const RANGS_MV: Rang[] = [
	{nom: "ados", tns: [0, 1, 2, 3, 4, 5, 6, 7, 8].map((g) => adoMV(g)), ecart: 2.4},
	{nom: "foule", tns: [0, 1, 2, 3, 4, 5, 6, 7].map((g) => fouleMV(g)), ecart: 2.7},
	{nom: "distribution", tns: [VAINQUEUR, VAINCU, COSTAUD, NAO, ELI, GAMINE, VIEILLE], ecart: 3.0},
];
export const N_RANGS_MV = RANGS_MV.length;
const SceneRang: React.FC<{r: Rang}> = ({r}) => {
	const pret = usePret4(), n = r.tns.length, ec = r.ecart ?? 2.55;
	const larg = (n - 1) * ec, ZR = 2, cam: V3 = [0, 3.6, ZR + Math.min(24, Math.max(14, larg * 0.95 + 6))];
	const ecl = eclAC(ECL_LR.cour);
	return (<>
		<Cam4 v={{de: Vw(cam), vers: Vw([0, 2.9, ZR]), fov: 36}} k={0} t={T0} />
		<Eclairage4 amb="jour" {...ecl} cible={w([0, 3, ZR])} sujets={r.tns.map((_, j) => Vw([(j - (n - 1) / 2) * ec, 4.3, ZR]))} rayon={3} net={Vw([0, 4.3, ZR])} etal={ecl.etal as Eclairage4Props["etal"]} />
		<group position={O}>
			<Lieu t={T0} />
			{pret && r.tns.map((t, j) => <Perso4 key={j} nom={"R" + j} {...t} t={T0} pos={[(j - (n - 1) / 2) * ec, 0, ZR]} lacet={[0, 12, -10, 18, -14, 8, -6, 14, -12][j % 9]} expr="neutre" ouverts ampl={0} a={BRAS} />)}
		</group>
	</>);
};
export const FicheMainVideRang: React.FC = () => {
	const f = Math.min(useCurrentFrame(), N_RANGS_MV - 1);
	return (<AbsoluteFill style={{backgroundColor: "#000"}}>
		<ThreeCanvas width={1920} height={1080} shadows dpr={1} gl={{antialias: false}}><SceneRang r={RANGS_MV[f]} /></ThreeCanvas>
	</AbsoluteFill>);
};
