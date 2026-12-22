// « Le jour et la nuit » p1 (v18, ville-absurde, 22/12/2026) : briques communes de l'épisode (horloge de la voix, acteurs, IK des mains,
// caméras, types de plan). Les plans sont dans `JourNuitPlans1.tsx` (lignes 1-21 du script) et `JourNuitPlans2.tsx` (suite), la
// composition dans `JourNuit.tsx`. TOUT est en coordonnées LOCALES de LieuJourNuit (origine JN.O).
// NB : les lignes du plan de fabrication sont numérotées à partir de 1, ici (lignes.json / mots.json) à partir de 0.
import React from "react";
import * as THREE from "three";
import {Angles4, Perso4Props, repereMain4, squelette4} from "./Perso4";
import {PersoVif4, Vif, propsVif} from "./PersoVif4";
import {Humeur, Partie, VIF} from "./Anim4";
import type {V3} from "./Decor4";
import type {Eclairage4Props} from "./Eclairage4";
import type {PropsJourNuit} from "./LieuJourNuit";
import {auSol, pose} from "./Poses4";
import {EFFACE_DUREE, EFFACE_VIE, Effacement, effaceK} from "../../../../bibliotheque/three/effets/Effacement";
import mots from "../../episodes/v18-jour-nuit-p1/mots.json";
import bouches from "../../episodes/v18-jour-nuit-p1/bouche.json";
import lignesVoix from "../../episodes/v18-jour-nuit-p1/lignes.json";

export const SLUG = "v18-jour-nuit-p1";
/** 22b : soir imposé pour rendre à part les images du fondu (voir outils/soirs_jn.sh) */
export const SOIR: {force?: number} = {};
// ---------------------------------------------------------------- horloge : la voix
export const LG = lignesVoix as unknown as {debut: number; fin: number; qui: string; texte: string}[];
export type Mot = {mot: string; debut: number; fin: number; ligne: number; /** dernier mot d'une phrase */ fp?: boolean};
export const MT: Mot[] = (mots as {mots: Mot[]}).mots.map((m) => ({...m}));
(() => {
	LG.forEach((l, i) => {
		const mw = MT.filter((m) => m.ligne === i); let k = -1;
		for (const t of l.texte.split(/\s+/)) {
			if (/[\p{L}\p{N}]/u.test(t)) {k++; if (mw[k] && /[.?!…]["»”]*$/.test(t)) mw[k].fp = true;}
			else if (k >= 0 && /[.?!…]/.test(t) && mw[k]) mw[k].fp = true;
		}
	});
})();
export const L = (i: number, k = 0) => LG[i].debut + k * (LG[i].fin - LG[i].debut);
export const M = (i: number, m: string, k = 0, n = 0) => {
	const w = MT.filter((q) => q.ligne === i && q.mot === m)[n];
	if (!w) throw new Error(`mot absent : ligne ${i} « ${m} »`);
	return w.debut + k * (w.fin - w.debut);
};
export const FIN_VOIX = LG[LG.length - 1].fin;
/** fin de la composition : voix + 0,8 s, pas de carton */
export const FIN = FIN_VOIX + 0.8;
export const DUREE_JOUR_NUIT = Math.round(FIN * 30) / 30;

export const rad = THREE.MathUtils.degToRad;
export const cl = THREE.MathUtils.clamp;
export const k01 = (t: number, a: number, b: number) => cl((t - a) / (b - a), 0, 1);
export const lis = (k: number) => k * k * (3 - 2 * k);
export const rampe = (t: number, a: number, b: number) => lis(k01(t, a, b));
export const mx = (a: number, b: number, s: number) => a + (b - a) * s;
export const lerp3 = (a: V3, b: V3, k: number): V3 => [mx(a[0], b[0], k), mx(a[1], b[1], k), mx(a[2], b[2], k)];
export const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const v3 = (p: V3) => new THREE.Vector3(...p);
export const t3 = (p: THREE.Vector3): V3 => [p.x, p.y, p.z];

// ---------------------------------------------------------------- voix : énergie lissée par locuteur
const B = bouches as unknown as Record<string, string>;
const brut = (s: string, i: number) => (i >= 0 && i < s.length ? (s.charCodeAt(i) - 48) / 9 : 0);
export const en = (qui: string, t: number) => {
	const s = B[qui]; if (!s) return 0;
	const i = Math.round(t * 30), m = (j: number) => Math.max(brut(s, j - 2), brut(s, j - 1), brut(s, j), brut(s, j + 1), brut(s, j + 2));
	return (m(i - 1) + 2 * m(i) + m(i + 1)) / 4;
};

// ---------------------------------------------------------------- acteurs
type Cote = "brasD" | "brasG";
export type Fx = {/** s depuis le début de l'effacement */ age: number; sens: "part" | "vient"; c: string; duree?: number; /** largeur du front de fondu (option) */ bande?: number};
export type AcT = Omit<Perso4Props, "parle" | "nom" | "efface"> & Vif & {
	nom: string;
	/** locuteur dont la voix anime la bouche (dialogue seulement : la narration est une voix off) */ qui?: "narr" | "lila";
	/** bras tenus sur un point (la couche vivante ne les touche pas) */ tenus?: Cote[];
	/** effacement / apparition (fondu du corps + étincelles) */ fx?: Fx;
};
export const DORE = "#ffc23c", ARGENT = "#7ab0ff";
/** Jeu de la couche vivante, décidé par les CLÉS de `a` (jamais par une valeur d'angle). */
const autoParties = (a?: Angles4): readonly Partie[] => {
	if (!a) return VIF.debout;
	if (a.jambeD || a.jambeG || a.racine) return VIF.haut;
	if (a.brasD || a.brasG) return VIF.corps;
	return VIF.debout;
};
export const argsAc = ({qui, vif, humeur, parties, tenus, fx, ...p}: AcT): Perso4Props & Vif => {
	let pa: readonly Partie[] = parties ?? autoParties(p.a);
	if (tenus) pa = pa.filter((x) => !tenus.includes(x as Cote));
	const o = {ampl: 0.6, ...p, parties: pa, vif: vif ?? 1.2, humeur: humeur ?? ("calme" as Humeur), parle: qui ? en(qui, p.t) : 0} as Perso4Props & Vif;
	if (fx) {
		const d = fx.duree ?? EFFACE_DUREE, k = fx.sens === "part" ? effaceK(fx.age, d) : effaceK(fx.age - EFFACE_VIE, d);
		const y0 = Array.isArray(p.pos) ? p.pos[1] : p.pos.y;
		if (fx.sens === "part" ? k > 0 : k < 1) o.efface = {k, sens: fx.sens, y0, h: 5.3 * (p.taille ?? 1), c: fx.c, bande: fx.bande ?? (fx.sens === "part" ? 0.16 : 0.8)};
	}
	return o;
};
/** Repère (matrice) de la paume, couche vivante comprise : `cote` 1 = main gauche (brasG), -1 = droite (brasD). */
export const mainM = (p: AcT, cote: 1 | -1) => repereMain4(propsVif(argsAc(p)), cote);
export const paume = (p: AcT, cote: 1 | -1) => new THREE.Vector3().setFromMatrixPosition(mainM(p, cote));
/** Centre de la tête au repos (sans couche vivante : cible de caméra et de lumière, stable). */
export const tete = (p: AcT, d = 0): V3 => {
	const sk = squelette4(propsVif({...argsAc({...p, fx: undefined}), vif: 0, parle: 0, ampl: 0}));
	const h = new THREE.Vector3().setFromMatrixPosition(sk.tete);
	return [h.x, h.y + d, h.z];
};
export const Ac: React.FC<{a: AcT}> = ({a}) => {
	const fx = a.fx, pos = (Array.isArray(a.pos) ? a.pos : t3(a.pos)) as V3, d = fx?.duree ?? EFFACE_DUREE, h = 5.3 * (a.taille ?? 1);
	return (<>
		<PersoVif4 {...argsAc(a)} />
		{fx && <Effacement p={pos} age={fx.age >= 0 && fx.age < d + EFFACE_VIE ? fx.age : -1} sens={fx.sens} c={fx.c} h={h} n={42} graine={a.nom.length + Math.round(Math.abs(pos[0]))} taille={0.34} duree={d} />}
	</>);
};

// ---------------------------------------------------------------- IK : la paume rejoint un point (itérations fixes, départ = pose déclarée)
const AMORCE = [60, 12, 40];
/** Pose le bras `cote` de `f` pour que sa paume arrive sur `T` : Levenberg-Marquardt, 14 pas, sans repli multi-départs (continu dans le temps). */
export const tendre = (f: AcT, cote: 1 | -1, T: THREE.Vector3): AcT => {
	const cle: Cote = cote < 0 ? "brasD" : "brasG", a0 = ((f.a?.[cle] as number[] | undefined) ?? AMORCE);
	const mk = (q: number[]): AcT => ({...f, tenus: [...(f.tenus ?? []), cle], a: {...f.a, [cle]: [q[0], q[1], q[2], a0[3] ?? 0, 0, 0]} as Angles4});
	let q = [a0[0], a0[1], Math.max(a0[2] ?? 30, 10)];
	for (let it = 0; it < 14; it++) {
		const P = paume(mk(q), cote), e = T.clone().sub(P);
		const J = [0, 1, 2].map((k) => {const q2 = q.slice(); q2[k] += 1.5; return paume(mk(q2), cote).sub(P).multiplyScalar(1 / 1.5);});
		const A = [0, 1, 2].map((r) => [0, 1, 2].map((c) => J[r].dot(J[c]) + (r === c ? 0.004 : 0))), b = J.map((j) => j.dot(e));
		const det = (m: number[][]) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
		const D = det(A), dl = [0, 1, 2].map((c) => det(A.map((row, r) => row.map((v, cc) => (cc === c ? b[r] : v)))) / D);
		q = q.map((v, k) => v + cl(dl[k], -18, 18));
		q = [cl(q[0], -40, 165), cl(q[1], -35, 80), cl(q[2], 0, 118)];
	}
	return mk(q);
};

// ---------------------------------------------------------------- caméra
export type Vue = {de: V3; vers: V3; a?: V3; aVers?: V3; fov?: number; flou?: number; penche?: number; near?: number; far?: number};
/** la courbe de Cam4 (smoothstep) rendue linéaire : la caméra bouge dès la 1re image, à vitesse constante */
export const invLis = (u: number) => 0.5 - Math.sin(Math.asin(1 - 2 * cl(u, 0, 1)) / 3);
type OV = {fov?: number; flou?: number; penche?: number; near?: number; vers?: V3; glisse?: V3};
/** Zoom avant (`pct` > 0) ou arrière (< 0) de `pct` de la distance caméra → cible sur la durée du plan ; `glisse` = déplacement ajouté. */
export const av = (de: V3, vers: V3, pct = 0.15, o: OV = {}): Vue => {
	const g = o.glisse ?? [0, 0, 0];
	return {de, vers, a: add3(lerp3(de, vers, pct), g), aVers: add3(o.vers ?? vers, g), fov: o.fov ?? 40, flou: o.flou ?? 0, penche: o.penche, near: o.near, far: 2600};
};
/** Caméra à `d` du point `c`, azimut `az` (degrés, 0 = +z, 90 = +x, 180 = côté lac), hauteur `dy` au-dessus, qui avance de `pct`. */
export const autour = (c: V3, az: number, d: number, pct = 0.14, o: OV & {dy?: number} = {}): Vue =>
	av([c[0] + Math.sin(rad(az)) * d, c[1] + (o.dy ?? 0.2), c[2] + Math.cos(rad(az)) * d], c, pct, {fov: 30, flou: 3, ...o});

// ---------------------------------------------------------------- types de plan
export type Ctx = {t: number; /** s depuis le début du plan */ d: number; /** 0…1 */ k: number; dur: number};
export type Lieu = Partial<PropsJourNuit>;
export type Plan = {
	n: string; t: number;
	/** texte dit (mémo pour la relecture) */ dit?: string;
	vue: Vue | ((t: number) => Vue);
	/** préréglage de `ECL_JN` (fonction du temps si le soleil descend) */ ecl: Partial<Eclairage4Props> | ((t: number) => Partial<Eclairage4Props>);
	lieu: Lieu | ((t: number) => Lieu);
	/** personnages du plan : données pures (le contrôle chiffré les lit sans rendu) */ acteurs?: (c: Ctx) => AcT[];
	/** objets, lumières (repère du lieu) */ deco?: (c: Ctx, a: AcT[]) => React.ReactNode;
	/** nœuds posés en coordonnées MONDE (plan 1a : la carte postale) */ monde?: (c: Ctx) => React.ReactNode;
	/** surimpression 2D (vignettes) */ surimp?: (c: Ctx) => React.ReactNode;
	/** fin forcée du plan (s) quand elle ne doit pas attendre le plan suivant */ fin?: number;
	/** points à éclairer (défaut : les têtes des 3 premiers acteurs) */ sujets?: V3[]; rayon?: number;
	/** position verticale du sous-titre (px) */ st?: number;
	/** contrôle : paires de noms au contact voulu (bras exclus des distances) */ contact?: [string, string][];
};
export const sujetsDe = (p: Plan, acteurs: AcT[]): V3[] => p.sujets ?? acteurs.slice(0, 3).map((a) => tete(a));

// ---------------------------------------------------------------- poses
/** Assis sur la coque retournée, PIEDS sur l'herbe : `pos` = le sol ; cuisses à ~30° sous l'horizontale, tibias droits ;
 *  dessous des cuisses à ≈ 1,05 × taille (= hauteur de la coque au siège). */
const ASSIS_B: Angles4 = {jambeD: [-58, 58, 0, 4], jambeG: [-58, 58, 0, 4], taille: [-2, 0, 0], brasD: [30, 2, 34, 0, 6], brasG: [30, 2, 34, 0, 6], cou: [3, 0, 0]};
const DY_B = auSol(ASSIS_B);
export const assisBarque = (o: Angles4 = {}): Angles4 => ({...ASSIS_B, racine: [DY_B, 0, 0], ...o});
export const REPOS_BRAS: Angles4 = {brasD: [6, 6, 12, 0, 4], brasG: [6, 6, 12, 0, 4]};
/** Geste doux d'une main qui accompagne un récit (bras `cote`), en boucle lente. */
export const raconte = (t: number, ph = 0): [number, number, number, number, number] => [48 + 12 * Math.sin(t * 2.1 + ph), 16 + 8 * Math.sin(t * 1.3 + ph * 2), 66 + 14 * Math.sin(t * 2.7 + ph), 12, 0];
export {VIF, EFFACE_VIE, EFFACE_DUREE};
