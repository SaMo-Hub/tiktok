// Variantes d'yeux du « Roi Démon » (a52, Anime Cube, 21/12/2026), pour que Sacha choisisse (planche out/t4/roi-demon/yeux-variantes.jpg,
// outils/planche_yeux_a52.py). Les personnages par défaut (HARU, AIKO…) ne changent pas : chaque variante est un ALIAS local du visage
// (`<œil>ac` + suffixe : copie des calques, réglages dans VISAGE_PERSO, même image de tête), comme `styleAC`.
//   A  actuel (styleAC : œil agrandi ×1,15 à largeur commune)
//   B  actuel plus petit : mêmes calques, sans l'agrandissement, l'œil occupe LARG_B de la largeur du visage (comme Kuro)
//   C  forme de B + iris et pupille façon Kuro (`irisRD`, Yeux5) ; Haru rouge = l'œil rouge de Kuro (couleurs relevées)
//   D  façon Moussa City : œil simplifié (`oeilSimple`) sans aile, grand iris en aplat, trait du bas épais, gros sourcils
// Rendu : ../../node_modules/.bin/remotion render src/index-a52-yeux.tsx YeuxRoiDemon out/t4/roi-demon/yeux --sequence --image-format=jpeg --concurrency=2 --frames=0-<N-1>
import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Tenue4, usePret4, Angles4} from "./Perso4";
import {Cam4, V3} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {ECL_LR, LIEUX_LR} from "./LieuxLameRouge";
import {eclAC, irisFranc, largeurOeil} from "./StyleAC";
import {IMAGES_VISAGE} from "./Visage4";
import type {Expr} from "./Visage4";
import {VISAGE_PERSO, VisagePerso} from "./VisageAnime";
import {IrisRD, R5, YEUX5} from "./Yeux5";
import {AIKO, HARU, HARU_ROUGE, K_TETE, MOQUEUR, TENZO} from "./TroupeRoiDemon";
import {Carre, LueurYeux} from "./AccessoiresRoiDemon";
const h = React.createElement;

const K = 900 / 576;
/** Largeur de l'œil (B, C) en part de la largeur du visage plat (1800 px) : Kuro ≈ 0,29. */
export const LARG_B = 0.29;
/** Descente de l'œil (et de son sourcil) en B, C, D, en px du visage plat (A : 5). */
export const DY_B = 26;
/** Écart entre les coins internes des yeux en B et C, en part de la largeur d'un œil réduit (retour de Sacha : « trop éloignés,
 *  rapproche-les un peu » ; avant : ≈ 0,71 pour Haru, Kuro ≈ 0,6). */
export const ECART_B = 0.5;
/** Décalage horizontal (px du visage plat, − = vers le nez) qui met les coins internes à `ECART_B` largeur d'œil l'un de l'autre. */
const dxB = (base: string, k: number) => {const xs = (YEUX5 as Record<string, {xs: number[]}>)[base].xs, xg = xs[0], xd = xs[xs.length - 1];
	return Math.round((ECART_B / 2 + 0.5) * k * K * (xd - xg) - K * (xg + xd) / 2);};
/** Agrandissement de l'œil pour B et C (≈ 0,86 pour Haru, contre 1,11 en A). */
export const kB = (base: string) => Math.round(LARG_B * 1800 / (K * largeurOeil(base)) * 100) / 100;

/** Iris façon Kuro par personnage (alias `<œil>ac`). Haru : lavande-gris de Kuro tiré vers le brun ; Haru rouge : relevé exact. */
export const IRIS_RD: Record<string, IrisRD> = {
	haruac: {c: "#6a56a0", haut: "#241a36", croissant: "#c4b2ec", anneau: "#3a2a62", pupille: "#100a1a", lisere: "#180f26"},
	harurougeac: {c: "#e0303a", haut: "#8a1020", croissant: "#ffb0b8", anneau: "#a01828", pupille: "#4a0810", lisere: "#4a0610"},
	aikoac: {c: "#7cb236", haut: "#2a4410", croissant: "#e4f0a0", anneau: "#44661a", pupille: "#101806", lisere: "#18280a"},
	tenzoac: {c: "#d49a3a", haut: "#6a4410", croissant: "#fbe2a0", anneau: "#8a5a18", pupille: "#221406", lisere: "#3a2408"},
	moqueurac: {c: "#4f92dc", haut: "#183a6a", croissant: "#c8e2fa", anneau: "#2a5a9a", pupille: "#0a1424", lisere: "#0e2040"},
};

/** Iris en aplat de la variante D (Moussa : brun franc, ou la couleur du personnage). */
const IRIS_D: Record<string, string> = {haruac: "#7a5034", harurougeac: "#e0303a", aikoac: "#7cb040", tenzoac: "#c8963e", moqueurac: "#4f8fd2"};
/** Neutre de la variante C (yeux ouverts comme Kuro). */
const OUV_C: Record<string, {d: ReturnType<typeof R5>; g: ReturnType<typeof R5>}> = {
	haruac: {d: R5("neutre", {ferme: 0.06, pente: -0.14, bas: 0.06}), g: R5("neutre", {ferme: 0.06, pente: -0.14, bas: 0.06})},
	tenzoac: {d: R5("neutre", {ferme: 0.08, pente: -0.1}), g: R5("neutre", {ferme: 0.08, pente: -0.1})},
	moqueurac: {d: R5("neutre", {ferme: 0.08, bas: 0.06}), g: R5("neutre", {ferme: 0.02})},
};
type Var = "A" | "B" | "C" | "D";
/** Copie locale du visage d'une tenue déjà passée par `styleAC` (visageImage `tete-<œil>ac-1`) avec la variante `v`. */
export const varianteYeux = (tn: Tenue4, v: Var): Tenue4 => {
	if (v === "A") return tn;
	const img = tn.visageImage!, base = img.replace(/^tete-/, "").replace(/-\d+$/, ""), alias = `${base}${v}`, imgA = `tete-${alias}-1`;
	const Y = YEUX5 as Record<string, unknown>;
	if (!Y[alias]) {
		Y[alias] = JSON.parse(JSON.stringify(Y[base]));
		const vb = VISAGE_PERSO[base] ?? {}, k0 = vb.oeil?.k ?? 1, k = kB(base);
		const ep = (vb.sourcilEp ?? 1) * k0 / k; // même épaisseur de sourcil à l'écran qu'en A
		// l'œil plus petit descend un peu (DY_B) : les sourcils sortent de sous la frange de Haru
		const o: VisagePerso = {...vb, oeil: {k, dx: dxB(base, k), dy: DY_B}, sourcilEp: ep};
		if (v === "C") {
			o.irisRD = IRIS_RD[base];
			o.sansPli = true; // retour de Sacha : pas de « sortie de paupière » (pli au-dessus de l'œil)
			// ouverture de Kuro : ~70 % de l'iris visible ; l'air blasé vient de la pente de la paupière (coin externe plus bas), pas de sa fermeture
			const ex = vb.expr ?? {}, ouv = OUV_C[base.replace(/rouge/, "")];
			o.expr = {...ex, ...(ouv ? {neutre: {...(ex.neutre ?? {}), d: ouv.d, g: ouv.g}} : {}),
				determine: {...(ex.determine ?? {}), d: R5("determine", {ferme: 0.02, pente: 0.16, bas: 0.12}), g: R5("determine", {ferme: 0.02, pente: 0.16, bas: 0.12})}};
		}
		if (v === "D") {
			const rouge = base.startsWith("harurouge");
			o.oeil = {k: Math.round(k * 1.15 * 100) / 100, dx: 0, dy: DY_B + 6};
			o.sourcilEp = ep * 1.9;
			o.oeilSimple = {iris: IRIS_D[base] ?? irisFranc(tn.iris ?? "#6a7ab8"), pupille: rouge ? "#3a0408" : "#0e0d14", aile: false,
				irisK: 0.78, pupilleK: 0.42, traitK: 1.05, basK: 2.4, centre: 0.75};
			// yeux grands ouverts au neutre (Moussa), sourcils du personnage
			const n = vb.expr?.neutre;
			o.expr = {...(vb.expr ?? {}), neutre: {...(n ?? {}), d: R5("neutre", {ouvre: 0.85, iris: 1}), g: R5("neutre", {ouvre: 0.85, iris: 1})}};
		}
		VISAGE_PERSO[alias] = o;
		if (!Object.getOwnPropertyDescriptor(IMAGES_VISAGE, imgA)) Object.defineProperty(IMAGES_VISAGE, imgA, {get: () => IMAGES_VISAGE[img], enumerable: true, configurable: true});
	}
	// yeux rouges en C : lueur bien plus faible (elle noyait l'anneau et la pupille)
	if (v === "C" && base.startsWith("harurouge")) return {...tn, visageImage: imgA, extraTete: h(Carre, {k: K_TETE}, h(LueurYeux, {k: 0.18, r: 0.14}))};
	return {...tn, visageImage: imgA};
};

// ---------------------------------------------------------------- vues de la planche (une rangée par variante)
type Vue = {nom: string; tn: Tenue4; lacet?: number; expr?: Expr; pres?: boolean};
export const COLONNES: [string, Tenue4, number, Expr][] = [
	["haru-face", HARU, 0, "neutre"], ["haru-34", HARU, 38, "neutre"], ["haru-surpris", HARU, 0, "surpris"], ["haru-determine", HARU, 0, "determine"],
	["haru-rouge", HARU_ROUGE, 0, "neutre"], ["aiko-face", AIKO, 0, "neutre"], ["aiko-sourire", AIKO, 0, "sourire"], ["tenzo-face", TENZO, 0, "neutre"], ["moqueur-face", MOQUEUR, 0, "neutre"],
];
export const VUES_YEUX: Vue[] = (["A", "B", "C", "D"] as Var[]).flatMap((v) => COLONNES.map(([n, tn, l, e]) => ({nom: `${v}-${n}`, tn: varianteYeux(tn, v), lacet: l, expr: e})));
/** Gros plans des yeux de Haru (face) : A, B, C, C rouge, D (après la grille). */
export const PRES: Vue[] = [["A", HARU], ["B", HARU], ["C", HARU], ["C", HARU_ROUGE], ["D", HARU]].map(([v, tn], i) => ({nom: `pres-${i}`, tn: varianteYeux(tn as Tenue4, v as Var), pres: true}));
VUES_YEUX.push(...PRES);
export const N_YEUX_RD = VUES_YEUX.length;

const H: V3 = [0, 0, 6], T0 = 4.7, DIST = 4.3;
const L = LIEUX_LR.lrCour, O = L.O;
const w = (p: V3): V3 => [p[0] + O[0], p[1] + O[1], p[2] + O[2]];
const Vw = (p: V3) => new THREE.Vector3(...w(p));
const Lieu = L.Comp as React.FC<Record<string, unknown>>;
const BRAS: Angles4 = {brasD: [6, 8, 16, 0], brasG: [6, 8, 16, 0]};
const Scene: React.FC<{v: Vue}> = ({v}) => {
	const pret = usePret4(), T = v.tn.taille ?? 1, ck = v.tn.corpsK ?? 1, yt = (4 * ck + 0.6) * T;
	const base = eclAC(ECL_LR.cour), sujet = Vw([0, yt, H[2]]);
	const tenzo = v.nom.includes("tenzo") ? 0.12 * T : v.pres ? -0.1 * T : 0, D = v.pres ? 3.3 : DIST;
	return (<>
		<Cam4 v={{de: Vw([0, yt + 0.04 * T + tenzo, H[2] + D * T]), vers: Vw([0, yt + tenzo, H[2]]), fov: 30}} k={0} t={T0} />
		<Eclairage4 amb="jour" {...base} cible={w([0, yt, H[2]])} sujets={[sujet]} rayon={2.4} net={sujet} etal={base.etal as Eclairage4Props["etal"]} />
		<group position={O}>
			<Lieu t={T0} />
			{pret && <Perso4 nom="V" {...v.tn} t={T0} pos={H} lacet={v.lacet ?? 0} expr={v.expr ?? "neutre"} ouverts regard={[0, 0]} ampl={0} a={BRAS} />}
		</group>
	</>);
};
export const YeuxRoiDemon: React.FC = () => {
	const f = Math.min(useCurrentFrame(), N_YEUX_RD - 1);
	return (<AbsoluteFill style={{backgroundColor: "#000"}}>
		<ThreeCanvas width={640} height={640} shadows dpr={1} gl={{antialias: false}}><Scene v={VUES_YEUX[f]} /></ThreeCanvas>
	</AbsoluteFill>);
};
