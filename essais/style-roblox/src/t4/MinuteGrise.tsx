// « La minute grise » partie 1 (v07-minute-grise-p1, chaîne ville-absurde, 19/12/2026) : une ville coupée en deux par une ligne
// (côté jour / côté nuit, `LieuMinuteGrise`), Léo, Lune, papi, maman, la vieille dame de la tour. ~104 s + carton de 1 s.
// Plan de fabrication : episodes/v07-minute-grise-p1/plan-fabrication.md. Une seule horloge : la voix (lignes.json / mots.json / bouche.json).
// Sans musique : voix + bruitages (episodes/v07-minute-grise-p1/feuille.py → musique.json → outils/musique/compose.py → bruitages.mp3).
// Gabarit : MurEauP3.tsx (plans {n, t, vue, ecl, lieu, jeu}, `Ac` = PersoVif4 + contrôle chiffré, sous-titres, relecture).
// NB : les lignes du plan de fabrication sont numérotées à partir de 1, ici (lignes.json / mots.json) à partir de 0 : L(0) = ligne 1 du plan.
import React from "react";
import {AbsoluteFill, Audio, Sequence, getInputProps, interpolate, spring, staticFile, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Angles4, Perso4Props, Tenue4, repereMain4, usePret4} from "./Perso4";
import {PersoVif4, Vif, propsVif} from "./PersoVif4";
import {Humeur, Partie, VIF, bruit, ressortT} from "./Anim4";
import {Cam4, V, V3, Vue4, cibleVue} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {ECL_MG, LieuMinuteGrise, MG, PropsMinuteGrise} from "./LieuMinuteGrise";
import {LEO, MAIRE, PAPI, figurantVille} from "./TroupeVille";
import {LUNE, lune, mamieFenetre, MAMAN_MECHE, papiCle, PAPI_CLE_MAIN, maireFiches, POSE_MAIRE_FICHES, enfantMasque, MONSIEUR_CHAPEAU, MONSIEUR_SANS_CHAPEAU, figurantNuit, POSE_LANTERNE} from "./TroupeMinuteGrise";
import {ChapeauFeutre, ClefDansMain} from "./AccessoiresMinuteGrise";
import {pose, poser} from "./Poses4";
import {toile} from "./Tex4";
import {CartonFin, DUREE_CARTON_FIN} from "./CartonFin";
import {BocalLucioles, BolSoupe, CadrePhoto, ClefSoleil, Chausson, CombineTelephone, PierreChaude, Telephone, positionsLucioles} from "../../../../bibliotheque/three/objets/ObjetsMaison";
import {Coq, Pigeon} from "../../../../bibliotheque/three/objets/Oiseaux";
import mots from "../../episodes/v07-minute-grise-p1/mots.json";
import bouches from "../../episodes/v07-minute-grise-p1/bouche.json";
import lignesVoix from "../../episodes/v07-minute-grise-p1/lignes.json";

const SLUG = "v07-minute-grise-p1";
// ---------------------------------------------------------------- horloge : la voix
const LG = lignesVoix as {debut: number; fin: number; qui: string}[];
type Mot = {mot: string; debut: number; fin: number; ligne: number; fp?: boolean};
const MT = (mots as {mots: Mot[]}).mots.map((m) => ({...m}));
/** `fp` = dernier mot d'une phrase (. ? ! … :) d'après le texte de la ligne : un groupe de sous-titre ne le dépasse jamais. */
(() => {
	(lignesVoix as unknown as {texte: string}[]).forEach((l, i) => {
		const mw = MT.filter((m) => m.ligne === i); let k = -1;
		for (const t of l.texte.split(/\s+/)) {
			if (/[\p{L}\p{N}]/u.test(t)) {k++; if (mw[k] && /[.?!…:]["»”]*$/.test(t)) mw[k].fp = true;}
			else if (k >= 0 && /[.?!…:]/.test(t) && mw[k]) mw[k].fp = true;
		}
	});
})();
const L = (i: number, k = 0) => LG[i].debut + k * (LG[i].fin - LG[i].debut);
const M = (i: number, m: string, k = 0, n = 0) => {const w = MT.filter((q) => q.ligne === i && q.mot === m)[n]; if (!w) throw new Error(`mot absent : ${i} ${m}`); return w.debut + k * (w.fin - w.debut);};
const NL = LG.length - 1;                                 // dernière ligne : « Bonjour, Léo. »
const T_FIGE = L(NL, 1) + 0.04;                           // image figée de 28a juste après « Léo »
const T_NOIR = T_FIGE + 0.4;                              // coupe sèche
const FIN = T_NOIR + 0.14;                                // ≤ 0,2 s de noir, puis le carton
export const DUREE_MINUTE = Math.round((FIN + DUREE_CARTON_FIN / 30) * 30) / 30;
export {FIN as FIN_MINUTE, T_FIGE as T_FIGE_MINUTE};
const rad = THREE.MathUtils.degToRad;
const cl = THREE.MathUtils.clamp;
const k01 = (t: number, a: number, b: number) => cl((t - a) / (b - a), 0, 1);
const lis = (k: number) => k * k * (3 - 2 * k);
const mx = (a: number, b: number, s: number) => a + (b - a) * s;
const sin = Math.sin, cos = Math.cos;
const lerp3 = (a: V3, b: V3, k: number): V3 => [mx(a[0], b[0], k), mx(a[1], b[1], k), mx(a[2], b[2], k)];
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
// ---------------------------------------------------------------- voix : énergie lissée par locuteur
const B = bouches as unknown as Record<string, string>;
const brut = (s: string, i: number) => (i >= 0 && i < s.length ? (s.charCodeAt(i) - 48) / 9 : 0);
const en = (qui: string, t: number) => {
	const s = B[qui]; if (!s) return 0;
	const i = Math.round(t * 30), m = (j: number) => Math.max(brut(s, j - 2), brut(s, j - 1), brut(s, j), brut(s, j + 1), brut(s, j + 2));
	return (m(i - 1) + 2 * m(i) + m(i + 1)) / 4;
};

// ---------------------------------------------------------------- caméra
type Vue = {de: V3; vers: V3; a?: V3; aVers?: V3; fov?: number; flou?: number; penche?: number; near?: number; far?: number};
const invLis = (u: number) => 0.5 - Math.sin(Math.asin(1 - 2 * cl(u, 0, 1)) / 3);
const vif = (k: number) => invLis(1 - Math.pow(1 - cl(k, 0, 1), 1.7));
const lineaire = (k: number) => invLis(k);
/** Gros plan : caméra à `d` du point visé, côté `az` (degrés, 0 = +z ; az = lacet du personnage → de face), qui s'approche de `pas`. */
const gros = (c: V3, az: number, d = 9, o: {fov?: number; flou?: number; dy?: number; pas?: number; vy?: number; tourne?: number; penche?: number} = {}): Vue => {
	const s = Math.sin(rad(az)), co = Math.cos(rad(az)), dy = o.dy ?? 0.2, pas = o.pas ?? 0.9, vers: V3 = [c[0], c[1] + (o.vy ?? 0), c[2]];
	const az2 = az + (o.tourne ?? 0), s2 = Math.sin(rad(az2)), c2 = Math.cos(rad(az2));
	return {de: [c[0] + s * d, c[1] + dy, c[2] + co * d], vers, a: [c[0] + s2 * (d - pas), c[1] + dy, c[2] + c2 * (d - pas)], fov: o.fov ?? 32, flou: o.flou ?? 4, penche: o.penche, far: 2400};
};

// ---------------------------------------------------------------- acteurs
/** Jeu de la couche vivante, décidé par les CLÉS de `a` (jamais par une valeur d'angle : un seuil sur un angle fait sauter la tête et les bras
 *  d'une image à l'autre quand il est franchi) : jambes ou racine pilotées → buste, bras (si pilotés, `corps` = tout sauf les bras). */
const autoParties = (a?: Angles4): readonly Partie[] => {
	if (!a) return VIF.debout;
	if (a.jambeD || a.jambeG || a.racine) return VIF.haut;
	if (a.brasD || a.brasG) return VIF.corps;
	return VIF.debout;
};
type AcP = Omit<Perso4Props, "parle" | "nom"> & Vif & {nom: string; qui?: string};
/** Humeur de la couche vivante, donnée par le moment de l'histoire (contexte). */
const HumeurCtx = React.createContext<Humeur>("calme");
const humeurDe = (t: number): Humeur => t < L(5) ? "attentif" : t < L(13) ? "joyeux" : t < L(17) ? "calme" : t < L(19) ? "attentif" : "tendu";
type Cote = "brasD" | "brasG";
/** `tenus` : bras qui tiennent un point (la couche vivante ne les touche pas : elle décollerait les mains). */
type AcT = AcP & {tenus?: Cote[]};
const argsAc = ({qui, vif, humeur, parties, tenus, ...p}: AcT, hc: Humeur): Perso4Props & Vif => {
	let pa: readonly Partie[] = parties === VIF.assis ? (["cou", "taille", "epaules"] as Partie[]) : parties ?? autoParties(p.a);
	if (tenus) pa = pa.filter((x) => !tenus.includes(x as Cote));
	return {ampl: 0.6, parties: pa, vif: Math.max(vif ?? 1.45, 1.3), humeur: humeur ?? hc, ...p, parle: qui ? en(qui, p.t) : 0} as Perso4Props & Vif;
};
let CUR = "";
const CTRL = () => !!(getInputProps() as {controle?: boolean}).controle;
const q3 = (v: THREE.Vector3) => [+v.x.toFixed(3), +v.y.toFixed(3), +v.z.toFixed(3)];
/** Position (repère du lieu) de la paume d'un acteur, avec la couche vivante : `cote` 1 = main gauche (brasG), -1 = droite (brasD). */
const palmeDe = (p: AcT, cote: 1 | -1): THREE.Vector3 => new THREE.Vector3().setFromMatrixPosition(repereMain4(propsVif(argsAc(p, humeurDe(p.t))), cote));
/** Un personnage vivant ; `qui` = locuteur dont la voix anime la bouche (rien = bouche fermée). Contrôle chiffré : racine et paumes. */
const Ac: React.FC<AcT> = (p) => {
	const hc = React.useContext(HumeurCtx);
	if (CTRL()) {
		const pos = Array.isArray(p.pos) ? p.pos : [p.pos.x, p.pos.y, p.pos.z];
		console.warn("CTRL " + JSON.stringify({plan: CUR, t: +p.t.toFixed(3), nom: p.nom, pos, taille: p.taille ?? 1, G: q3(palmeDe(p, 1)), D: q3(palmeDe(p, -1))}));
	}
	return <PersoVif4 {...argsAc(p, hc)} />;
};
/** Contrôle chiffré d'un contact : un objet (position `o`) qui doit être exactement à `cible` (milieu des paumes, etc.). */
const ctrlObjet = (nom: string, t: number, o: V3, cible: V3) => {
	if (CTRL()) console.warn("CTRL2 " + JSON.stringify({plan: CUR, t: +t.toFixed(3), nom, o: o.map((v) => +v.toFixed(3)), cible: cible.map((v) => +v.toFixed(3)), d: +Math.hypot(o[0] - cible[0], o[1] - cible[1], o[2] - cible[2]).toFixed(3)}));
};
// ---------------------------------------------------------------- mains qui rejoignent un point (IK à 2 segments, par image)
/** Oriente le bras `cote` de `f` (épaule [lever, écarter] + coude) pour que sa paume arrive sur `T` : Gauss-Newton sur 3 angles, mêmes
 *  matrices que le rendu. Renvoie `f` avec ce bras posé et exclu de la couche vivante. */
const tendre1 = (f: AcT, cote: 1 | -1, T: THREE.Vector3): AcT => {
	const cle: Cote = cote < 0 ? "brasD" : "brasG", a0 = ((f.a?.[cle] as number[] | undefined) ?? [90, 4, 8, 0, 0]);
	const mk = (q: number[]): AcT => ({...f, tenus: [...(f.tenus ?? []), cle], a: {...f.a, [cle]: [q[0], q[1], q[2], a0[3] ?? 0, a0[4] ?? 0, a0[5] ?? 0]} as Angles4});
	let q = [a0[0], a0[1], Math.max(a0[2] ?? 0, 10)];
	for (let it = 0; it < 14; it++) {
		const P = palmeDe(mk(q), cote), e = T.clone().sub(P);
		if (e.length() < 0.006) break;
		const J = [0, 1, 2].map((k) => {const q2 = q.slice(); q2[k] += 1.5; return palmeDe(mk(q2), cote).sub(P).multiplyScalar(1 / 1.5);});
		const A = [0, 1, 2].map((r) => [0, 1, 2].map((c) => J[r].dot(J[c]) + (r === c ? 0.02 : 0))), b = J.map((j) => j.dot(e));
		const det = (m: number[][]) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
		const D = det(A), dl = [0, 1, 2].map((c) => det(A.map((row, r) => row.map((v, cc) => (cc === c ? b[r] : v)))) / D);
		q = q.map((v, k) => v + cl(dl[k], -25, 25)); q[2] = cl(q[2], 0, 115);
	}
	return mk(q);
};
/** IK répétée jusqu'à ce que la paume soit à moins de 0,02 de la cible (une seule amorce). */
const tendre0 = (f: AcT, cote: 1 | -1, T: THREE.Vector3): AcT => {
	let q = tendre1(f, cote, T);
	for (let i = 0; i < 3 && palmeDe(q, cote).distanceTo(T) > 0.02; i++) q = tendre1(q, cote, T);
	return q;
};
/** Amorces [lever, écarter, coude] essayées quand la première ne converge pas (Gauss-Newton : minima locaux près des butées du coude). */
const AMORCES = [[60, 28, 60], [30, 20, 100], [100, 8, 40], [8, 40, 92], [125, 6, 24], [48, -12, 76], [75, 55, 105], [15, -15, 50]];
/** IK de la paume sur `T` : la première amorce est l'angle actuel du bras, puis les autres tant que l'écart dépasse 0,03 ; garde la meilleure. */
const tendre = (f: AcT, cote: 1 | -1, T: THREE.Vector3): AcT => {
	const cle: Cote = cote < 0 ? "brasD" : "brasG", a0 = ((f.a?.[cle] as number[] | undefined) ?? [90, 4, 8, 0, 0]);
	let best = tendre0(f, cote, T), bd = palmeDe(best, cote).distanceTo(T);
	for (let i = 0; i < AMORCES.length && bd > 0.03; i++) {
		const f2: AcT = {...f, a: {...f.a, [cle]: [AMORCES[i][0], AMORCES[i][1], AMORCES[i][2], a0[3] ?? 0, a0[4] ?? 0, a0[5] ?? 0]} as Angles4};
		const q = tendre0(f2, cote, T), d = palmeDe(q, cote).distanceTo(T);
		if (d < bd - 0.08) {best = q; bd = d;}
	}
	return best;
};
const v3 = (p: V3) => new THREE.Vector3(...p);
/** Gauche du personnage (cote 1) dans le repère du lieu, d'après son lacet. */
const gaucheDe = (lacet: number) => new THREE.Vector3(Math.cos(rad(lacet)), 0, -Math.sin(rad(lacet)));
/** Contrôle chiffré du résidu de l'IK : écart entre la paume voulue et la paume obtenue (CTRL3). */
const ctrlRes = (nom: string, t: number, voulu: THREE.Vector3, f: AcT, cote: 1 | -1) => {
	if (CTRL()) console.warn("CTRL3 " + JSON.stringify({plan: CUR, t: +t.toFixed(3), nom, d: +palmeDe(f, cote).distanceTo(voulu).toFixed(3)}));
};
/** Les deux paumes de `f` autour du point `T` (écartées de `ecart` perpendiculairement à son regard) : un objet tenu à deux mains.
 *  Les blocs de main font 1 de large : `ecart` ≥ largeur de l'objet + 1 pour qu'elles se posent sur ses flancs. */
const deuxMains = (f: AcT, T: V3, ecart = 1.4): AcT => {
	const g = gaucheDe(f.lacet).multiplyScalar(ecart / 2), P = v3(T), PL = P.clone().add(g), PR = P.clone().sub(g);
	const r = tendre(tendre(f, 1, PL), -1, PR);
	ctrlRes("mains-g", f.t, PL, r, 1); ctrlRes("mains-d", f.t, PR, r, -1);
	return r;
};
const milieuMains = (f: AcT): V3 => {const a = palmeDe(f, 1), b = palmeDe(f, -1); return [(a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2];};
const MAINS: Angles4 = {brasD: [4, 6, 12, 0, 4], brasG: [4, 6, 12, 0, 4]};

// ---------------------------------------------------------------- gestes
type Br = Angles4["brasG"];
const imp = (t: number, t0: number, f = 3.4, z = 0.38) => ressortT(t - t0, f * 0.62, z);
const mixA = (r: number[], c: number[], k: number) => r.map((v, i) => v + ((c[i] ?? 0) - v) * k) as unknown as Br;
const REST_B = [8, 8, 14, 0, 4];
/** Un geste d'accompagnement de la parole d'un personnage qui dit la ligne `i` : tête, buste et une main. */
const parle = (t: number, i: number, main: "poitrine" | "ouverte" | "aucune" = "ouverte", cote: Cote = "brasD"): Angles4 => {
	const l = LG[i], p = imp(t, l.debut - 0.12) * (1 - lis(k01(t, l.fin + 0.1, l.fin + 0.7)));
	const v = (Math.sin(t * 17 + i) + Math.sin(t * 29)) * 0.5 * p;
	const a: Angles4 = {cou: [-2 * p, 5 * sin(t * 2.3 + i) * p, 5 * p + v], taille: [1.5 * p, 0, -2 * p + v * 0.5]};
	if (main === "ouverte") a[cote] = mixA(REST_B, [26 + 4 * v, 30, 40 + 6 * Math.abs(v), 0, 0], p);
	if (main === "poitrine") a[cote] = mixA(REST_B, [14 + 2 * v, -22, 80, 10, 10], p);
	return a;
};
/** Sursaut : buste en arrière, bras qui se lèvent, tête rejetée. */
const sursaut = (t: number, t0: number, force = 1): Angles4 => {
	const e = imp(t, t0, 4.2, 0.3) * (1 - lis(k01(t, t0 + 0.8, t0 + 1.5))) * force;
	return {taille: [-10 * e, 0, 4 * e], cou: [-8 * e, 0, 0], racine: [0, -5 * e, 0], brasD: mixA(REST_B, [28, 38, 48, 0, 0], e), brasG: mixA(REST_B, [26, 40, 52, 0, 0], e)};
};
const hausse = (t: number, t0: number): Angles4 => {
	const e = imp(t, t0, 3.6, 0.35) * (1 - lis(k01(t, t0 + 0.9, t0 + 1.6)));
	return {epaules: [0, 0.3 * e], brasD: mixA(REST_B, [22, 28, 58, 0, 0], e), brasG: mixA(REST_B, [22, 28, 58, 0, 0], e), cou: [0, 0, 11 * e]};
};
/** Marche sur place à la vitesse `v` (le déplacement est fait par la position). */
const marche = (t: number, v = 1, ph = 0): Angles4 => pose("marcher", t, {vitesse: v, phase: ph});
const course = (t: number, ph = 0): Angles4 => pose("courir", t, {phase: ph});

// ---------------------------------------------------------------- lieux et repères
const LX = -1.7, NX = 1.7, LZ = -58;                       // Léo (jour) et Lune (nuit) de part et d'autre de la ligne
const LEO_P: V3 = [LX, 0, LZ], LUNE_P: V3 = [NX, 0, LZ];
const CU = MG.cuisine.O, SA = MG.salon.O, CH = MG.chambre.O;
const pl = (O: V3, x: number, y: number, z: number): V3 => [O[0] + x, O[1] + y, O[2] + z];
const T_VOLETS = M(2, "volets") - 0.15;                          // les dalles de béton se ferment (3a2)
const T_SIX = M(5, "à") + 0.12;                              // la grande aiguille saute sur 12 (6a)
const T_GRIS0 = M(5, "minute") - 0.05, T_GRIS1 = T_GRIS0 + 1.25;
const grisDe = (t: number) => lis(k01(t, T_GRIS0, T_GRIS1));
const T_CLOCHE = T_SIX + 0.02;
const clocheDe = (t: number) => (t > T_CLOCHE ? Math.exp(-(t - T_CLOCHE) * 1.3) : 0);
const T_UNE = M(21, "sonné") - 0.2;                          // 6 h 01 (sans cloche)
const heureDe = (t: number) => (t < T_SIX ? 5.95 : 6 + (t > T_UNE - 0.2 ? lis(k01(t, T_UNE - 0.2, T_UNE)) / 60 : 0));

// ---------------------------------------------------------------- acteurs de l'épisode
const leo = (t: number, o: Partial<AcT> = {}): AcT => ({nom: "Leo", t, ...LEO, pos: LEO_P, lacet: 60, ...o} as AcT);
type OLune = Parameters<typeof lune>[0];
const lun = (t: number, o: Partial<AcT> = {}, lamp: OLune = {}): AcT => ({nom: "Lune", t, ...lune({lampe: 1, faisceau: 0.28, lumiere: 0, t, ...lamp}), pos: LUNE_P, lacet: -60, ...o} as AcT);
const fj = (g: number, o: {genre?: "garcon" | "fille"} = {}) => figurantVille(g, "sable", o);
const FJ_A = fj(11, {genre: "fille"}), FJ_B = fj(97, {genre: "garcon"});
const FJ = Array.from({length: 10}, (_, i) => fj(40 + i * 7, i % 3 === 1 ? {genre: "fille"} : {}));
const FN = Array.from({length: 10}, (_, i) => figurantNuit(60 + i * 5, i % 3 === 0 ? {genre: "fille"} : {}));
/** Un figurant (rangée `FJ` jour / `FN` nuit). */
const fig = (t: number, nom: string, T: Tenue4, pos: V3, lacet: number, o: Partial<AcT> = {}): AcT => ({nom, t, ...T, pos, lacet, expr: "sourire", regard: [0, 0.05], vif: 1.0, ...o} as AcT);
const TETE = 4.7;
const tete = (p: V3, d = 0): V3 => [p[0], p[1] + TETE + d, p[2]];

// ---------------------------------------------------------------- types de plan
type Ctx = {t: number; d: number; k: number; dur: number};
type Plan = {
	n: string; t: number; vue: Vue; ecl: Partial<Eclairage4Props>; lieu?: Partial<PropsMinuteGrise> | ((t: number) => Partial<PropsMinuteGrise>);
	sujets?: V3[]; rayon?: number; jeu: (c: Ctx) => React.ReactNode; kf?: (k: number) => number; st?: number;
	/** caméra calculée (t, k) : remplace `vue` */ cam?: (t: number, k: number) => Vue; secousse?: (t: number) => number; trot?: [number, number];
};
const GRIS = {gris: 1};
// ---------------------------------------------------------------- un lancer : tenu par la main du lanceur, parabole, puis tenu par le receveur
type Lance = {tL: number; tC: number; arc: number};
/** Position d'un objet lancé : tenu (`tenu(t)`) avant `tL`, parabole de sa position à tL jusqu'à `C` à tC, puis `apres(t)`. */
const trajet = (t: number, P: Lance, tenu: (t: number) => V3, C: V3, apres: (t: number) => V3): V3 => {
	if (t < P.tL) return tenu(t);
	if (t >= P.tC) return apres(t);
	const u = (t - P.tL) / (P.tC - P.tL), A = tenu(P.tL);
	return [mx(A[0], C[0], u), mx(A[1], C[1], u) + 4 * P.arc * u * (1 - u), mx(A[2], C[2], u)];
};

// ================================================================ les plans
// Début de chaque plan, calé sur les mots (indices de ligne : 0 = première ligne du script).
const T = {
	p1b: M(0, "Pour") - 0.05, p2a: M(1, "une") - 0.06, p2b: M(1, "Si") - 0.05, p2c: M(1, "Sur") - 0.29,
	p3a: L(2) - 0.05, p3a2: M(2, "On") - 0.05, p3b: T_VOLETS + 0.5,
	p4a: L(3) - 0.03, p4b: M(3, "quarante") - 0.1,
	p5a: M(4, "Et") - 0.05, p5a2: M(4, "Une") - 0.05, p5b: M(4, "Deux") - 0.05,
	p6a: M(5, "à") - 0.05, p6b: T_GRIS0 - 0.04, p6c: M(5, "Le") - 0.05, p6d: M(5, "Et") - 0.05,
	p7a: L(6) - 0.05, p7a2: M(6, "Et") - 0.05, p7b: M(6, "que") - 0.1,
	p8a: L(7) - 0.03, p8b: M(7, "Une") - 0.05, p8c: M(7, "avec") - 0.05,
	p9a: L(8) - 0.04, p9b: L(8, 1) + 0.12,
	p10a: L(9) - 0.04, p10a2: M(9, "On") - 0.05, p10b: M(9, "ce") - 0.08,
	p11a: L(10) - 0.04, p11b: M(10, "une") - 0.02, p11c: M(10, "chaude", 1) - 0.0,
	p12a: L(11) - 0.04,
	p13a: L(12) - 0.04, p13b: M(12, "lancé") + 0.06 + 0.5 - 0.15, p13c: M(12, "Dedans") + 0.15,
	p14a: L(13) - 0.04, p14a2: M(13, "à") - 0.05, p14b: M(13, "Je") - 0.06, p14c: M(13, "Elle") - 0.08,
	p15a: L(14) - 0.03, p15a2: M(14, "s'endort") - 0.05, p15b: M(14, "Dans") - 0.05, p15c: M(14, "Dans", 0, 1) - 0.05, p15d: M(14, "Debout") - 0.14,
	p16a: L(15) - 0.03, p16a2: M(15, "De") - 0.05, p16b: M(15, "Il") - 0.06,
	p17a: L(16) - 0.03, p17b: M(16, "Papi") - 0.06,
	p18a: L(17) - 0.03, p18b: M(17, "Une") - 0.06, p18c: M(17, "Un") - 0.04, p18d: M(17, "une", 0, 1) - 0.05, p18e: M(17, "Personne") - 0.06,
	p19a: L(18) - 0.03, p19b: M(18, "Une") - 0.06, p19c: M(18, "Tous") - 0.06,
	p20a: L(19) - 0.03, p20b: M(19, "Ni") - 0.08,
	p21a: L(20) - 0.04, p21b: M(20, "Lune") - 0.06,
	p22a: L(21) - 0.04, p22b: M(21, "Rien") - 0.04, p22c: M(21, "L'horloge") - 0.04, p22d: M(21, "sonné") + 0.2,
	p23a: L(22) - 0.04, p23b: M(22, "Un") - 0.04,
	p24a: L(23) - 0.03, p24b: M(23, "Je") - 0.05,
	p25a: L(24) - 0.03, p25b: M(24, "il") - 0.03, p25c: M(24, "Mouillé") + 0.18,
	p26a: L(25) - 0.03, p26b: M(25, "Sa") - 0.06,
	p27a: L(26) - 0.03, p27b: 97.0, p27c: M(26, "toujours") + 0.0,
	p28a: L(27) - 0.05,
};

// ---------------------------------------------------------------- 2b / 2c : le pigeon et le monsieur au chapeau
const T_PIG = M(1, "t'endors") - 0.12;                       // le pigeon s'endort
const pigX = (t: number) => -1.7 + 2.9 * k01(t, T.p2b, T_PIG);
const PigeonEndormi: React.FC<{t: number}> = ({t}) => <Pigeon p={[pigX(t), 0, -16]} ry={90} s={2.2} t={t} marche={t < T_PIG ? 1 : 0} chute={t < T_PIG ? -1 : (t - T_PIG) * 1.7} />;
const T_MON = M(1, "Sur") + 0.0;                             // le pied franchit la ligne
const T_CH = T_MON + 0.06;                                   // il s'effondre
const monX = (t: number) => -1.5 + 1.36 * k01(t, T.p2c, T_MON);
/** Le monsieur au chapeau : marche, pose un pied sur la ligne, s'effondre en arrière et ronfle ; le chapeau roule. */
const Monsieur: React.FC<{t: number; z: number}> = ({t, z}) => {
	const f = t - T_CH, tombe = f >= 0, k = tombe ? Math.min(1, f * 1.7) : 0, kk = k * k, reb = tombe && f > 0.6 ? 0.8 * Math.exp(-(f - 0.6) * 9) * Math.abs(sin((f - 0.6) * 14)) : 0;
	// il tombe d'un bloc en avant, vers la nuit (+x), raide comme une planche
	const a = tombe ? poser({racine: [0, 88 * kk, 0], brasD: [70 * kk, 8, 6, 0, 0], brasG: [70 * kk, 8, 6, 0, 0], cou: [-24 * kk, 0, 0], jambeD: [0, 2, 0, 4], jambeG: [0, 2, 0, 4]}) : {...marche(t, 1.5), brasD: [10, 8, 14, 0, 4], brasG: [10, 8, 14, 0, 4]} as Angles4;
	const x0 = monX(T_CH), u = Math.max(0, f - 0.12), R = 0.9, dist = 4.6 * (1 - Math.exp(-u * 2.2)), hx = x0 + 3.2 + dist, spin = -dist / R;
	const fall = lis(k01(u, 1.3, 1.9)), hy = (1 - fall) * R + fall * 0.12 + 0.35 * Math.abs(sin(u * 9)) * Math.exp(-u * 3.2) * (1 - fall);
	return <>
		<Ac nom="Monsieur" t={t} {...(tombe ? MONSIEUR_SANS_CHAPEAU : MONSIEUR_CHAPEAU)} pos={[tombe ? x0 : monX(t), reb, z]} lacet={90} a={a} parties={tombe ? ([] as Partie[]) : VIF.marche} ampl={tombe ? 0.15 : 0.6} expr={[[0, "neutre"], [T_CH, "endormi"]] as never} regard={[0.5, 0]} />
		{tombe && f > 0.1 && <group position={[f < 0.22 ? x0 + 2.4 + 0.8 * ((f - 0.1) / 0.12) : hx, f < 0.22 ? 1.6 : hy, z + 0.3]} rotation={[-0.3 * fall, 0, spin]}>
			<group rotation={[Math.PI / 2, 0, 0]}><group position={[0, -0.1, 0]}><ChapeauFeutre /></group></group></group>}
	</>;
};

// ---------------------------------------------------------------- le maire couché en travers de la ligne
const MAIRE_Z = 120;
const COUCHE: Angles4 = {racine: [0, -86, 0], brasD: [6, 20, 10, 0, 0], brasG: [6, 20, 10, 0, 0], jambeD: [0, 2, 0, 4], jambeG: [0, 2, 0, 4], cou: [4, 0, 0]};
const couche = (extra: Angles4 = {}): Angles4 => poser({...COUCHE, ...extra});
const MAIRE_POS: V3 = [0, 0.1, MAIRE_Z];
const T_ASSIS = M(5, "réveillé") - 0.3;                      // 6d : le maire se redresse
const maireAssis = (t: number): Angles4 => {
	const u = lis(k01(t, T_ASSIS, T_ASSIS + 0.9)), rb = 0.1 * sin(u * Math.PI);
	const a: Angles4 = {racine: [0, mx(-86, -6, u), 0], jambeD: [mx(0, -86, u), mx(2, 6, u), 0, 4], jambeG: [mx(0, -86, u), mx(2, 6, u), 0, 4], brasD: mixA([6, 20, 10], [20, 24, 20], u), brasG: mixA([6, 20, 10], [20, 24, 20], u), cou: [4 - 6 * u, 0, 0]};
	return poser({...a, racine: [a.racine![0], a.racine![1] + 8 * rb, 0]});
};
/** Bâillement : bras qui montent, tête en arrière (6d). */
const baille = (t: number, t0: number): Angles4 => {const e = lis(k01(t, t0, t0 + 0.35)) * (1 - lis(k01(t, t0 + 0.8, t0 + 1.2))); return {brasD: mixA([20, 24, 20], [150, 20, 30], e), brasG: mixA([20, 24, 20], [150, 20, 30], e), cou: [-22 * e, 0, 0]};};
const salut = (t: number, g: number, lacet: number): Angles4 => ({brasD: [150 + 16 * sin(t * 9 + g), 14, 14 + 10 * sin(t * 9 + g + 1), 0, 6], cou: [-4, lacet > 0 ? -8 : 8, 0]});
// ---------------------------------------------------------------- 11 / 13 : la pierre chaude et le bocal (lancer, parabole, prise à deux mains)
const LXW = -2.8, NXW = 2.8;                                 // pour les lancers, ils se tiennent un peu plus loin l'un de l'autre
const LEO_W: V3 = [LXW, 0, LZ], LUNE_W: V3 = [NXW, 0, LZ];
const T_REL = M(10, "lancé") + 0.1, T_CAT = M(10, "chaude", 1) + 0.0;              // pierre : lâchée, attrapée
const T_RELB = M(12, "lancé") + 0.06, T_CATB = T_RELB + 0.5;                       // bocal : lâché, attrapé
/** Bras de lancer par en dessous : tenu, élan en arrière, lancer, suivi ; `u` = secondes depuis le lâcher. */
const geste = (u: number): {br: number[]; lean: number} => {
	const hold = [30, 10, 72], back = [-44, 12, 26], fwd = [84, 8, 10];
	let br: number[];
	if (u < -0.5) br = hold; else if (u < -0.1) br = mixA(hold, back, lis((u + 0.5) / 0.4)) as number[]; else if (u < 0.12) br = mixA(back, fwd, lis((u + 0.1) / 0.22)) as number[]; else br = mixA(fwd, [20, 8, 30], lis(k01(u, 0.3, 0.9))) as number[];
	const lean = u < -0.1 ? -8 * lis(k01(u, -0.5, -0.1)) : mx(-8, 12, lis(k01(u, -0.1, 0.15))) * (1 - lis(k01(u, 0.4, 1.0)));
	return {br, lean};
};
const leoLance = (t: number): AcT => {
	const {br, lean} = geste(t - T_REL);
	return leo(t, {pos: LEO_W, lacet: 90, a: {brasD: br as never, brasG: [8, 8, 14, 0, 4], taille: [lean, 0, 0], racine: [0, lean * 0.4, 0], cou: [0, 0, 0]}, tenus: ["brasD"], expr: [[0, "determine"], [T_REL + 0.5, "sourire"]] as never, regard: [0.8, 0.1]});
};
const tenuLeo = (t: number): V3 => {const p = palmeDe(leoLance(t), -1); return [p.x, p.y + 0.32, p.z];};
const C_PIERRE: V3 = [NXW - 1.3, 3.5, LZ];                   // où Lune attrape la pierre
/** Joue gauche de Lune (elle regarde -x) : où se pose la pierre contre sa joue. */
const S_JOUE: V3 = [NXW - 1.25, 4.3, LZ + 0.85];
const S_POITRINE: V3 = [NXW - 1.0, 3.0, LZ];
const pierreK = (t: number) => lis(k01(t, T_CAT + 0.02, T_CAT + 1.0));
const T_BAS = L(11) - 0.9;                     // 12a : elle baisse la pierre de la joue vers la poitrine
/** Impulsion qui s'éteint (le ressort `imp` est une marche qui reste à 1) : amortissement de la prise. */
const ressaut = (t: number, t0: number, f = 4, z = 0.35, dur = 0.35) => imp(t, t0, f, z) * (1 - lis(k01(t, t0 + dur, t0 + dur + 0.5)));
const ECART_PIERRE = 1.5, ECART_BOCAL = 1.9;
/** Lune qui attrape la pierre à deux mains, la garde contre sa joue (main gauche dessous), puis la baisse devant sa poitrine (12a).
 *  La pierre est TOUJOURS posée d'après les paumes obtenues par l'IK (milieu des deux paumes, ou paume gauche + 0,42 quand la main
 *  est dessous) : elle ne peut pas quitter les mains. Renvoie l'acteur et la pierre. */
const luneRecoit = (t: number, o: Partial<AcT> = {}, lamp: OLune = {}) => {
	const u = pierreK(t), v = lis(k01(t, T_BAS, T_BAS + 0.8)), k = (1 - u) + v * u;     // k = 1 : deux mains de part et d'autre
	const g = gaucheDe(-90), rec = 0.25 * ressaut(t, T_CAT) * (t > T_CAT ? 1 : 0);
	const cible = lerp3(lerp3(C_PIERRE, S_JOUE, u), S_POITRINE, v), lat = 1.1 * (sin(Math.PI * u) * (1 - v) + sin(Math.PI * v)), C: V3 = [cible[0] + rec, cible[1], cible[2] + lat];     // la pierre passe à côté du visage, jamais devant
	const sousG = v3(C).add(new THREE.Vector3(0, -0.45, 0)), reposD = v3([NXW - 0.5, 2.9, LZ - 1.2]);
	const gp = v3(C).addScaledVector(g, ECART_PIERRE / 2 * k).lerp(sousG, 1 - k);
	const dp = v3(C).addScaledVector(g, -ECART_PIERRE / 2).lerp(reposD, u * (1 - v));
	const lacune = lun(t, {pos: LUNE_W, lacet: -90, expr: [[0, "surpris"], [T_CAT, "joie"]] as never, regard: [0.5, 0], humeur: "joyeux", a: {cou: [0, 0, 12 * u * (1 - v)], taille: [-3 * ressaut(t, T_CAT), 0, 0]}, ...o}, lamp);
	const f = tendre0(tendre0(lacune, 1, gp), -1, dp);     // une seule amorce : la multi-amorce faisait sauter la main d'une solution à l'autre quand la cible bouge
	ctrlRes("pierre-g", t, gp, f, 1); if (k > 0.5) ctrlRes("pierre-d", t, dp, f, -1);
	const pg = palmeDe(f, 1), pd = palmeDe(f, -1), mid: V3 = [(pg.x + pd.x) / 2, (pg.y + pd.y) / 2, (pg.z + pd.z) / 2], sous: V3 = [pg.x, pg.y + 0.45, pg.z];
	const pierre: V3 = lerp3(sous, mid, k);
	return {f, pierre};
};
const luneLance = (t: number): AcT => {
	const {br, lean} = geste(t - T_RELB);
	return lun(t, {pos: LUNE_W, lacet: -90, a: {brasG: br as never, brasD: [8, 8, 14, 0, 4], taille: [lean, 0, 0], racine: [0, lean * 0.4, 0]}, tenus: ["brasG"], expr: [[0, "determine"], [T_RELB + 0.4, "sourire"]] as never, regard: [-0.8, 0.1]}, {lacet: 25});
};
const tenuLune = (t: number): V3 => {const p = palmeDe(luneLance(t), 1); return [p.x, p.y + 0.45 * 1.5, p.z];};
const C_BOCAL: V3 = [LXW + 1.3, 3.0, LZ], H_BOCAL: V3 = [LXW + 1.2, 2.3, LZ];
/** Léo qui attrape le bocal à deux mains puis le serre contre lui ; le bocal est posé d'après les paumes obtenues (milieu des deux). */
const leoRecoit = (t: number, o: Partial<AcT> = {}) => {
	const u = lis(k01(t, T_CATB + 0.05, T_CATB + 0.5)), rec = 0.22 * ressaut(t, T_CATB) * (t > T_CATB ? 1 : 0);
	const T2: V3 = t < T_CATB ? C_BOCAL : [mx(C_BOCAL[0], H_BOCAL[0], u) - rec, mx(C_BOCAL[1], H_BOCAL[1], u), LZ];
	const f0 = leo(t, {pos: LEO_W, lacet: 90, expr: [[0, "surpris"], [T_CATB + 0.35, "sourire"]] as never, regard: [0.5, 0.1], a: {taille: [-4 * ressaut(t, T_CATB), 0, 0]}, ...o});
	const f = deuxMains(f0, T2, ECART_BOCAL);
	return {f, bocal: milieuMains(f)};
};
const PRISE_PIERRE: V3 = luneRecoit(T_CAT).pierre, PRISE_BOCAL: V3 = leoRecoit(T_CATB).bocal;     // où sont VRAIMENT les mains à la prise (IK)
/** Taches de lumière des lucioles au plafond de la chambre (13c), en phase avec celles du bocal. */
const texTache = () => toile("mg-tache-luciole", 128, 128, (g) => {const d = g.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, "rgba(255,255,255,0.85)"); d.addColorStop(0.3, "rgba(255,255,255,0.3)"); d.addColorStop(0.7, "rgba(255,255,255,0.06)"); d.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = d; g.fillRect(0, 0, 128, 128);});
const LuciolesPlafond: React.FC<{t: number; p: V3}> = ({t, p}) => <>
	{positionsLucioles(t, 9, 3).map(([x, , z, e], i) => <mesh key={i} position={[p[0] + x * 16, 9.94, p[2] + z * 16 + 2.0]} rotation={[Math.PI / 2, 0, 0]}>
		<planeGeometry args={[1.2 + 1.6 * e, 1.2 + 1.6 * e]} /><meshBasicMaterial map={texTache()} color="#d4f080" transparent opacity={0.22 + 0.5 * e} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></mesh>)}
	{/* et sur le mur du fond, au-dessus du lit */}
	{positionsLucioles(t, 9, 3).map(([x, y, z, e], i) => <mesh key={"m" + i} position={[p[0] - 2.4 + x * 14 - z * 6, 4.6 + (y - 0.2) * 12 + 0.8 * Math.sin(t * 0.5 + i), CH[2] - 9 + 0.06 + 0.0]}>
		<planeGeometry args={[1.0 + 1.6 * e, 1.0 + 1.6 * e]} /><meshBasicMaterial map={texTache()} color="#d4f080" transparent opacity={0.2 + 0.5 * e} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></mesh>)}
</>;
const OBJ_ECH = 1.5;

// ---------------------------------------------------------------- 15 : papi s'endort partout (cuisine)
const PAPI_CHAISE = pl(CU, -0.6, 1.05, 0.0), BOL_P = pl(CU, -0.6, 2.98, 1.7);
const SIT: Angles4 = pose("assis", 0);                          // assis, de face (poser : pieds au sol)
const T_SOUPE = M(14, "soupe") - 0.12;                           // le nez tombe dans le bol
/** Papi à table : `mode` "baille" (15a, il bâille, la clé brille), "soupe" (15b, le nez dans le bol). */
const PapiTable: React.FC<{t: number; mode: "baille" | "soupe" | "cle"}> = ({t, mode}) => {
	const u = mode === "soupe" ? lis(k01(t, T_SOUPE - 0.75, T_SOUPE)) : 0, tombe = mode === "soupe" && t >= T_SOUPE;
	const hoche = mode === "soupe" ? 8 * sin(t * 6) * lis(k01(t, T.p15b, T.p15b + 0.3)) * (1 - lis(k01(t, T_SOUPE, T_SOUPE + 0.4))) : 0;
	const by = mode === "baille" ? lis(k01(t, T.p15a + 0.3, T.p15a + 0.7)) * (1 - lis(k01(t, T.p15a + 1.2, T.p15a + 1.6))) : 0;
	const a: Angles4 = {...SIT, taille: [-2 + 58 * u + (tombe ? 4 * sin((t - T_SOUPE) * 3.1) : 0) + hoche, 0, 0], cou: [-6 * by + 22 * u, 0, 0],
		brasD: mode === "cle" ? [14, 10, 34, 0, 0] as never : mixA([34, 6, 46], [150, 8, 110], by) as never, brasG: mode === "cle" ? [14, 10, 34, 0, 0] as never : mixA([34, 6, 46], [20, 10, 40], by) as never};
	const ec = tombe ? 0.9 * Math.exp(-(t - T_SOUPE) * 1.6) : 0;
	return <>
		<Ac nom="Papi" t={t} {...papiCle({eclat: 1, t})} pos={PAPI_CHAISE} lacet={0} a={a} parties={VIF.assis} ampl={0.5} expr={(mode === "soupe" ? [[0, "fermes"], [T_SOUPE, "endormi"]] : mode === "baille" ? [[0, "endormi"], [T.p15a + 0.4, "surpris"], [T.p15a + 1.3, "endormi"]] : "endormi") as never} regard={[0, -0.1]} />
		{mode !== "cle" && <group position={BOL_P}><BolSoupe s={1.7} t={t} remous={ec} vapeur={!tombe} /></group>}
		{tombe && Array.from({length: 8}, (_, i) => {const f = t - T_SOUPE, vx = ((i * 5) % 9 - 4) * 0.2, vz = ((i * 37) % 7 - 3) * 0.16, vy = 1.6 + (i % 4) * 0.5, y = BOL_P[1] + 0.9 + vy * f - 9 * f * f;
			return y > BOL_P[1] + 0.5 && f > 0 && f < 0.7 ? <mesh key={i} position={[BOL_P[0] + vx * f * 1.2, y, BOL_P[2] + vz * f * 1.2]} scale={[1, 1.7, 0.6]}><sphereGeometry args={[0.035 + 0.015 * (i % 3), 8, 6]} /><meshStandardMaterial color="#d8822a" roughness={0.3} /></mesh> : null;})}
	</>;
};
/** Papi assis sur une marche de l'escalier de la cuisine, endormi (15c). */
const MARCHE_Y = 1.83, MARCHE_P = pl(CU, -12.0, MARCHE_Y, -7.8);
/** Papi debout contre le frigo, endormi, la clé sur la poitrine (15d) ; l'aimant rouge tombe. */
const FRIGO = MG.cuisine.frigo, PAPI_FRIGO = pl(CU, FRIGO[0] - 0.2, 0, FRIGO[2] + 2.55);
const T_AIMANT = M(14, "Debout") + 0.12;
const aimantPos = (t: number): V3 => {const f = Math.max(0, t - T_AIMANT), x = CU[0] + FRIGO[0] + 0.4 + 0.5 * f, y0 = 6.2, g = 40;
	const tc = Math.sqrt(2 * y0 / g), r = f < tc ? 0 : (f - tc); const rb = 2.4 * Math.abs(sin(r * 9)) * Math.exp(-r * 4.5);
	return [x, f < tc ? y0 - 0.5 * g * f * f : 0.17 + rb, CU[2] + FRIGO[2] + 1.45];};
/** Cadre photo du buffet : couché face contre le meuble, papi le redresse (17a), le regarde, le repose (17b). */
const BUFFET = MG.cuisine.buffet, CADRE_P = pl(CU, BUFFET[0] - 0.1, 3.27, 5.3);
const T_LEVE = L(16) + 0.3, T_DEPOSE = M(16, "qu'elle") + 0.1;
const cadreTheta = (t: number) => 90 * (1 - lis(k01(t, T_LEVE, T_LEVE + 0.55))) * (t < T_DEPOSE ? 1 : 0) + 90 * lis(k01(t, T_DEPOSE, T_DEPOSE + 0.45)) * (t >= T_DEPOSE ? 1 : 0);
const CADRE_S = 1.1;
const PAPI_BUFFET = pl(CU, BUFFET[0] - 0.3, 0, 7.1);

/** Le buffet : le cadre est couché face contre le meuble ; la main de papi le saisit, le redresse (dos vers la caméra, qui regarde le long du buffet),
 *  puis le repose et papi se détourne. Le centre du cadre suit un trajet fixe, la main est visée dessus (IK ; le résidu est contrôlé, CTRL3) ;
 *  papi est assez près du buffet pour l'atteindre sans tendre le bras. */
const CADRE_REST: V3 = pl(CU, 12.2, 3.32, 5.5), CADRE_UP: V3 = pl(CU, 12.2, 4.3, 5.75);
const CadreScene: React.FC<{t: number}> = ({t}) => {
	const kup = t < T_DEPOSE ? lis(k01(t, T_LEVE, T_LEVE + 0.6)) : 1 - lis(k01(t, T_DEPOSE, T_DEPOSE + 0.5));
	const C = lerp3(CADRE_REST, CADRE_UP, kup), theta = rad(90 * (1 - kup));
	const tourne = lis(k01(t, T_DEPOSE + 0.5, T_DEPOSE + 1.3));
	const base = fig(t, "Papi", papiCle({eclat: 1, t}), PAPI_BUFFET, mx(180, 112, tourne), {a: {cou: [mx(14, 22, tourne), 0, 0], brasG: [8, 8, 14, 0, 4]}, expr: [[0, "sourire"], [T_DEPOSE, "triste"]] as never, regard: [0, -0.2], vif: 0.8});
	const vise = v3([C[0], C[1] + 0.3, C[2] + 0.1]), tient = t < T_DEPOSE + 0.55, main = tient ? tendre(base, -1, vise) : base;
	if (tient) ctrlRes("cadre-main", t, vise, main, -1);
	return <>
		<Ac {...main} />
		<group position={C} rotation={[theta, 0, 0]}><group position={[0, -0.5 * CADRE_S, 0]}><CadrePhoto s={CADRE_S} incline={0} /></group></group>
	</>;
};
/** Maman au téléphone (salon, 20a) : debout près de la table (l'assiette de papi intacte derrière elle), le combiné à l'oreille (IK d'une seule amorce :
 *  la multi-amorce la mettait la main sur le front), inquiète, la mèche blanche vers la caméra ; le téléphone est posé sur la table. */
const MAMAN_P = pl(SA, 2.0, 0, -1.8), MAMAN_LAC = -27;
const MamanTel: React.FC<{t: number}> = ({t}) => {
	const droite = gaucheDe(MAMAN_LAC).multiplyScalar(-1);
	const oreille = v3([MAMAN_P[0], MAMAN_P[1] + 4.7, MAMAN_P[2]]).addScaledVector(droite, -0.9).add(new THREE.Vector3(0, -0.35, 0));
	const f0 = fig(t, "Maman", {...MAMAN_MECHE, objetG: <group rotation={[0, 0, Math.PI]} position={[0, 0.1, 0.1]}><CombineTelephone fil /></group>} as Tenue4, MAMAN_P, MAMAN_LAC, {a: {cou: [-2, 0, -4 + 3 * sin(t * 1.5)], taille: [0, 0, 2 * sin(t * 1.1)], brasD: [30, 6, 90, 0, 0], brasG: [70, 50, 112, 0, 0]}, expr: "triste", regard: [0.2, 0], humeur: "tendu", ouverts: true});
	const f = tendre0(f0, 1, oreille); ctrlRes("combine-oreille", t, oreille, f, 1);
	return <><Ac {...f} /><group position={pl(SA, 3.3, 3.0, -0.4)} rotation={[0, rad(-20), 0]} scale={1.6}><Telephone decroche /></group></>;
};
// ---------------------------------------------------------------- la tour : papi endormi en travers de la ligne, la vieille dame, la porte
const PAPI_COUCHE: V3 = [0, MG.couche[1] + 0.06, MG.couche[2]];
const papiL = (t: number, o: Partial<AcT> = {}): AcT => ({nom: "Papi", t, ...papiCle({clef: false, eclat: 0.6, t}), pos: PAPI_COUCHE, lacet: 90, a: couche({brasD: [4, 14, 8, 0, 0], brasG: [6, 20, 30, 0, 0]}), parties: [] as Partie[], ampl: 0.5, expr: "endormi", ...o} as AcT);
const PALME_PAPI = palmeDe(papiL(T.p26b), -1);
const T_PORTE = M(23, "entré") - 0.05;
const porteDe = (t: number) => lis(k01(t, T_PORTE, T_PORTE + 0.9));
/** Marche de l'escalier du jour (volée A) : hauteur de la surface à l'abscisse z. */
const escA = (z: number) => cl((z + 128.2) / 11.8, 0, 1) * 11 + 0.05;
const leoEsc = (t: number, z: number, o: Partial<AcT> = {}): AcT => leo(t, {pos: [-9.1, escA(z), z], lacet: 0, a: course(t * 1.1), parties: VIF.haut, ...o});
const DAME_X = 3.5, DAME_P: V3 = [DAME_X, MG.couche[1] + 0.05, -120.6];
const dame = (t: number, o: Partial<AcT> = {}, lum = 4): AcT => ({nom: "Mamie", t, ...mamieFenetre(1, lum), pos: DAME_P, lacet: -80, a: {...POSE_LANTERNE}, expr: "tendre", regard: [-0.5, -0.1], humeur: "calme", ...o} as AcT);
const T_DAME = M(26, "montait");

// ---------------------------------------------------------------- les plans
const PLANS: Plan[] = [
	// ======================================== ligne 1 : « Dans cette ville, une moitié vit le jour. L'autre, la nuit. Pour toujours. »
	{n: "1a", t: 0, vue: {de: [0, 70, 110], vers: [0, 34, -124], a: [0, 42, 52], aVers: [0, 30, -124], fov: 50, far: 2400, near: 1, flou: 0}, ecl: ECL_MG.carte, kf: lineaire, sujets: [], jeu: () => null},
	{n: "1b", t: T.p1b, vue: {de: [0, 3.2, 30], vers: [0, 13, -124], a: [0, 3.0, 4], aVers: [0, 13.5, -124], fov: 46, far: 2400}, ecl: ECL_MG.ligne, sujets: [[-3.4, 4.7, -8], [3.4, 4.7, -11]], rayon: 8,
		jeu: ({t}) => <>
			<Ac {...fig(t, "j0", FJ[0], [-3.4, 0, -2 - 2.2 * (t - 2.9)], 180, {a: marche(t, 0.95), parties: VIF.marche})} />
			<Ac {...fig(t, "j1", FJ[2], [-6.4, 0, -22 + 1.7 * (t - 2.9)], 0, {a: marche(t, 0.9, 0.4), parties: VIF.marche})} />
			<Ac {...fig(t, "n0", FN[1], [3.4, 0, -5 - 2.1 * (t - 2.9)], 180, {a: marche(t, 0.95, 0.2), parties: VIF.marche})} />
			<Ac {...fig(t, "n1", FN[3], [6.2, 0, -26 + 1.7 * (t - 2.9)], 0, {a: marche(t, 0.9, 0.7), parties: VIF.marche})} /></>},
	// ======================================== ligne 2 : « Entre les deux, une ligne. Si tu la passes, tu t'endors. Sur place. »
	{n: "2a", t: T.p2a, vue: {de: [0.35, 1.1, -12], vers: [0, 0.1, -24], a: [0.3, 1.0, -26], aVers: [0, 0.1, -40], fov: 50, far: 2400}, ecl: ECL_MG.ligne, sujets: [], jeu: () => null},
	{n: "2b", t: T.p2b, vue: {de: [0.2, 1.5, -3.5], vers: [0.1, 1.0, -16], a: [0.5, 1.4, -5.6], aVers: [0.2, 0.9, -16], fov: 52, far: 2400}, ecl: ECL_MG.ligne, sujets: [[0, 1.5, -16]], rayon: 3,
		jeu: ({t}) => <PigeonEndormi t={t} />},
	{n: "2c", t: T.p2c, vue: {de: [0.6, 2.4, -12], vers: [1.4, 2.8, -32], fov: 52, far: 2400}, ecl: ECL_MG.ligne, sujets: [[0.5, 3.0, -32]], rayon: 6,
		jeu: ({t}) => <Monsieur t={t} z={-32} />},
	// ======================================== ligne 3 : « Côté jour, personne n'a jamais vu une étoile. On dort avec des volets en béton. »
	{n: "3a", t: T.p3a, vue: {de: [-3.5, 2.2, 88], vers: [-7.5, 6.2, 64], a: [-3.0, 2.6, 86], aVers: [-7.5, 8.0, 64], fov: 46, far: 2400}, ecl: ECL_MG.facade, lieu: {volets: 0}, sujets: [[-8.4, 4.7, 72], [-5.0, 4.7, 70]], rayon: 8,
		jeu: ({t}) => <>
			<Ac {...fig(t, "j0", FJ_A, [-8.4, 0, 72], 0, {a: {cou: [-24, 0, 0]}, regard: [0.2, 0.9], expr: "surpris"})} />
			<Ac {...fig(t, "j1", FJ_B, [-5.0, 0, 70], 8, {a: {cou: [-26, 0, 0], brasD: [60, 20, 30, 0, 0]}, regard: [0, 0.95], expr: "sourire"})} /></>},
	{n: "3a2", t: T.p3a2, vue: {de: [4.5, 6.5, 54], vers: [-13, 12, 78], a: [3.5, 7.5, 58], aVers: [-13, 12.4, 78], fov: 50, far: 2400}, ecl: ECL_MG.facade, lieu: (t) => ({volets: lis(k01(t, T_VOLETS, T_VOLETS + 0.45))}), sujets: [], jeu: () => null},
	{n: "3b", t: T.p3b, vue: {de: pl(CH, 3.4, 6.8, 3.2), vers: pl(CH, -5.0, 3.6, -3.8), a: pl(CH, 2.6, 6.4, 2.2), aVers: pl(CH, -5.2, 3.6, -3.8), fov: 48, far: 400}, ecl: ECL_MG.chambre, lieu: {zone: "maison"}, sujets: [pl(CH, -5.2, 4.6, -4.4)], rayon: 5,
		jeu: ({t}) => <Ac nom="Enfant" t={t} {...enfantMasque()} pos={pl(CH, -5.2, 3.1, -2.4)} lacet={0} a={poser({...COUCHE, racine: [0, -86, 0], brasD: [14, 22, 20, 0, 0], brasG: [14, 22, 20, 0, 0]})} parties={[] as Partie[]} expr="endormi" ampl={0.4} />},
	// ======================================== ligne 4 : « Côté nuit, les coqs n'ont jamais chanté. Ils attendent depuis quarante ans. »
	{n: "4a", t: T.p4a, vue: {de: [17.2, 1.0, 156.4], vers: [24.9, 6.0, 146.2], a: [16.4, 1.4, 157.4], aVers: [24.6, 6.2, 146.2], fov: 50, far: 2400}, ecl: ECL_MG.ligne, lieu: {luneCiel: [0.535, 0.454, -0.713]}, sujets: [[22, 6.2, 150]], rayon: 4,
		jeu: ({t}) => <Coq p={[22, 3.62, 150]} ry={-37} s={1.7} t={t} gonfle={lis(k01(t, M(3, "coqs") - 0.1, M(3, "coqs") + 0.35))} bec={lis(k01(t, M(3, "chanté") - 0.25, M(3, "chanté")))} /> },
	{n: "4b", t: T.p4b, vue: {de: [18.6, 6.8, 155.2], vers: [22.0, 6.6, 150], a: [19.6, 6.9, 153.8], aVers: [22.0, 6.7, 150], fov: 32, far: 2400}, ecl: ECL_MG.ligne, lieu: {luneCiel: [0.535, 0.454, -0.713]}, sujets: [[22, 6.4, 150]], rayon: 3,
		jeu: ({t}) => <Coq p={[22, 3.62, 150]} ry={-2} s={1.7} t={t} gonfle={0.2} bec={0.55} toile={lis(k01(t, T.p4b, T.p4b + 0.3))} paupiere={0.5 + 0.5 * Math.max(0, sin((t - T.p4b) * 3.2))} /> },
	// ======================================== ligne 5 : « Et le maire dort pile sur la ligne. Une moitié de lui travaille le jour, l'autre la nuit. Deux salaires. »
	{n: "5a", t: T.p5a, vue: {de: [0, 30, 121.5], vers: [0, 0, 120], fov: 40, far: 2400}, cam: (t) => {const g = 0.5 + 0.55 * (t - T.p5a), R = 3.4; return {de: [R * sin(g), 30, MAIRE_Z + R * cos(g)], vers: [0, 0, MAIRE_Z], fov: 40, far: 2400};}, ecl: ECL_MG.ligne, sujets: [[-3.4, 1.2, MAIRE_Z]], rayon: 4,
		jeu: ({t}) => <Ac nom="Maire" t={t} {...MAIRE} pos={MAIRE_POS} lacet={90} a={couche()} parties={[] as Partie[]} ampl={0.5} expr="endormi" />},
	{n: "5a2", t: T.p5a2, vue: {de: [2, 2.2, 142], vers: [0, 1.4, 120], a: [-2, 2.6, 137], aVers: [0, 1.4, 120], fov: 40, far: 2400}, ecl: ECL_MG.ligne, sujets: [[-3.4, 1.2, MAIRE_Z]], rayon: 7,
		jeu: ({t}) => <Ac nom="Maire" t={t} {...MAIRE} pos={MAIRE_POS} lacet={90} a={couche()} parties={[] as Partie[]} ampl={0.5} expr="endormi" />},
	{n: "5b", t: T.p5b, vue: {de: [-5.5, 9.5, 124], vers: [-3.2, 1.3, 120], a: [-4.8, 8.6, 123.2], aVers: [-3.4, 1.3, 120], fov: 34, far: 2400, flou: 3}, ecl: ECL_MG.ligne, sujets: [[-3.8, 1.3, MAIRE_Z]], rayon: 3,
		jeu: ({t}) => <Ac nom="Maire" t={t} {...maireFiches()} pos={MAIRE_POS} lacet={90} a={couche({brasD: [60, 8, 60, 0, 0], brasG: [60, 8, 60, 0, 0]})} parties={[] as Partie[]} ampl={0.5} expr={[[0, "endormi"], [M(4, "Deux") + 0.1, "sourire"]] as never} />},
	// ======================================== ligne 6 : « Une seule fois par jour, à six heures, il y a la minute grise. Le ciel hésite. Et tout le monde est réveillé, des deux côtés. »
	{n: "6a", t: T.p6a, vue: {de: [0, 25.5, -95], vers: [0, 25.5, -112], a: [0, 25.8, -100], aVers: [0, 25.5, -112], fov: 40, far: 2400}, ecl: ECL_MG.ligne, sujets: [], jeu: () => null},
	{n: "6b", t: T.p6b, vue: {de: [0, 16, 64], vers: [0, 15, -110], a: [0, 14, 40], aVers: [0, 17, -110], fov: 46, far: 2400}, ecl: ECL_MG.gris, lieu: (t) => ({gris: grisDe(t), luneCiel: [0.13, 0.2, -0.97]}), sujets: [], jeu: () => null},
	{n: "6c", t: T.p6c, vue: {de: [0, 3, -4], vers: [0, 42, -64], a: [0, 3, -8], aVers: [0, 54, -64], fov: 62, far: 2400}, ecl: ECL_MG.gris, lieu: GRIS, sujets: [], jeu: () => null},
	{n: "6d", t: T.p6d, vue: {de: [0.4, 6.4, 137], vers: [0, 3.2, 112], a: [0.2, 6.0, 134], aVers: [0, 3.4, 112], fov: 52, far: 2400}, ecl: ECL_MG.gris, lieu: GRIS, sujets: [[0, 4.8, 120]], rayon: 14,
		jeu: ({t}) => <>
			<Ac nom="Maire" t={t} {...MAIRE} pos={MAIRE_POS} lacet={90} a={{...maireAssis(t), ...(t > T_ASSIS + 0.9 ? baille(t, T_ASSIS + 1.0) : {})}} parties={[] as Partie[]} ampl={0.6} expr={[[0, "endormi"], [T_ASSIS, "surpris"], [T_ASSIS + 1.0, "rire"]] as never} />
			{[[-5.6, 112, 0], [-6.8, 104, 1], [-4.4, 98, 2], [-7.4, 118, 3]].map(([x, z, g], i) => <Ac key={"d" + i} {...fig(t, "d" + i, FJ[i + 4], [x, 0, z], 90 - 18 * (i % 2), {a: {...salut(t, g * 2, 1)}, expr: "joie"})} />)}
			{[[5.6, 110, 0], [6.8, 102, 1], [4.4, 96, 2], [7.2, 116, 3]].map(([x, z, g], i) => <Ac key={"n" + i} {...fig(t, "n" + i, FN[i + 4], [x, 0, z], -90 + 18 * (i % 2), {a: {...salut(t, g * 2 + 1, -1)}, expr: "joie"})} />)}</>},
	// ======================================== ligne 7 : « Moi, c'est Léo. Côté jour. Douze ans. Et c'est pendant une minute grise que je l'ai vue. »
	{n: "7a", t: T.p7a, vue: {de: [-6.5, 5.2, -43], vers: [-1.7, 4.0, -58], a: [-5.6, 5.0, -46], aVers: [-1.4, 4.2, -58], fov: 38, far: 2400, flou: 2}, ecl: ECL_MG.gris, lieu: GRIS, sujets: [tete(LEO_P)], rayon: 3,
		jeu: ({t}) => <Ac {...leo(t, {lacet: -8, a: {brasD: [-6, 12, 20, 0, 4], brasG: [-6, 12, 20, 0, 4]}, expr: "sourire", regard: [0.5, 0.1], humeur: "attentif"})} />},
	{n: "7a2", t: T.p7a2, vue: {de: [-3.8, 6.4, -42], vers: [0.5, 9, -100], a: [-3.4, 6.0, -45], aVers: [0.5, 9, -100], fov: 50, st: 380, far: 2400}, ecl: ECL_MG.gris, lieu: GRIS, sujets: [tete(LEO_P)], rayon: 4,
		jeu: ({t}) => <Ac {...leo(t, {lacet: 80, a: {brasD: [4, 10, 20, 0, 4], brasG: [4, 10, 20, 0, 4]}, expr: "neutre", regard: [0.8, 0.2]})} />},
	{n: "7b", t: T.p7b, vue: gros(tete(LEO_P), 28, 10, {fov: 32, flou: 4, pas: 0.9, tourne: -6}), ecl: ECL_MG.gris, lieu: GRIS, sujets: [tete(LEO_P)], rayon: 2.6,
		jeu: ({t}) => <Ac {...leo(t, {lacet: 58, a: {brasD: [4, 10, 20, 0, 4], brasG: [4, 10, 20, 0, 4]}, expr: [[0, "surpris"], [M(6, "vue") - 0.15, "sourire"]] as never, regard: [0.8, 0.05], humeur: "attentif"})} />},
	// ======================================== ligne 8 : « De l'autre côté de la ligne. Une fille, en pyjama à étoiles, avec une lampe frontale. »
	{n: "8a", t: T.p8a, vue: {de: [-12.5, 5.6, -47.0], vers: [1.8, 4.4, -58.4], a: [-11.5, 5.5, -48.5], aVers: [1.8, 4.4, -58.4], fov: 36, far: 2400, flou: 2}, ecl: ECL_MG.gris, lieu: GRIS, sujets: [tete(LUNE_P)], rayon: 3,
		jeu: ({t}) => <>
			<Ac {...leo(t, {lacet: 90, a: {brasD: [4, 10, 20, 0, 4], brasG: [4, 10, 20, 0, 4], ...sursaut(t, T.p8a + 0.1, 0.5)}, expr: "surpris", regard: [0.8, 0.1]})} />
			<Ac {...lun(t, {lacet: -90, a: {brasD: [6, 10, 22, 0, 0], brasG: [6, 10, 22, 0, 0], cou: [0, 0, 5]}, expr: "sourire", regard: [-0.7, 0]}, {lacet: 22, incline: 8, faisceau: 0.32})} /></>},
	{n: "8b", t: T.p8b, vue: gros([NX, 3.4, LZ], -52, 14, {fov: 36, flou: 2, dy: 1.2, pas: 1.2, tourne: 8, vy: 0}), ecl: ECL_MG.gris, lieu: GRIS, sujets: [tete(LUNE_P)], rayon: 5,
		jeu: ({t}) => <Ac {...lun(t, {lacet: -62, a: {racine: [0, 3.5 * sin(t * 2.1), 0], brasD: [3, 6, 10, 0, 0], brasG: [3, 6, 10, 0, 0], cou: [0, 0, 4 * sin(t * 1.3)]}, expr: "sourire", regard: [-0.3, 0.05]}, {lacet: 28, incline: 8, faisceau: 0.25})} />},
	{n: "8c", t: T.p8c, vue: gros(tete(LUNE_P, -0.1), -34, 9.6, {fov: 32, flou: 4, pas: 0.7}), ecl: ECL_MG.gris, lieu: GRIS, sujets: [tete(LUNE_P)], rayon: 2.6,
		jeu: ({t}) => {const e = lis(k01(t, T.p8c + 0.2, T.p8c + 0.55)) * (1 - lis(k01(t, T.p8c + 0.95, T.p8c + 1.3))); const cl2 = k01(t, T.p8c + 0.45, T.p8c + 0.5) * (1 - k01(t, T.p8c + 1.0, T.p8c + 1.05));
			return <Ac {...lun(t, {lacet: -62, a: {brasD: mixA(REST_B, [128 + 6 * sin(t * 22), 18, 108, 0, 0], e), cou: [0, 0, 4]}, expr: "sourire", regard: [-0.2, 0.1]}, {lacet: 28, incline: 6, faisceau: 0.22, clignote: cl2})} />;}},
	// ======================================== ligne 9 : Lune « Tu dors jamais, toi ? »
	{n: "9a", t: T.p9a, vue: gros(tete(LUNE_P, -0.1), -38, 10, {fov: 32, flou: 4, pas: 0.9, tourne: -5}), ecl: ECL_MG.gris, lieu: GRIS, sujets: [tete(LUNE_P)], rayon: 2.6,
		jeu: ({t}) => <Ac {...lun(t, {lacet: -64, qui: "lune", a: {...parle(t, 8, "aucune"), cou: [0, 0, 5]}, expr: "sourire", regard: [-0.4, 0.05]}, {lacet: 34, incline: 8, faisceau: 0.22})} />},
	{n: "9b", t: T.p9b, vue: gros(tete(LEO_P), 28, 10, {fov: 32, flou: 4, pas: 0.6}), ecl: ECL_MG.gris, lieu: GRIS, sujets: [tete(LEO_P)], rayon: 2.6,
		jeu: ({t}) => <Ac {...leo(t, {lacet: 58, a: {brasD: [4, 10, 20, 0, 4], brasG: [4, 10, 20, 0, 4], cou: [-6 * imp(t, T.p9b, 4, 0.4), 0, 0]}, expr: "surpris", regard: [0.8, 0.05]})} />},
	// ======================================== ligne 10 : « Elle s'appelait Lune. On avait soixante secondes. Elle voulait savoir ce que ça fait, le soleil. »
	{n: "10a", t: T.p10a, vue: {de: [0, 5.2, -39], vers: [0, 4.4, -58], a: [0, 5.0, -42], aVers: [0, 4.4, -58], fov: 42, far: 2400, flou: 2}, ecl: ECL_MG.gris, lieu: GRIS, sujets: [tete(LEO_P), tete(LUNE_P)], rayon: 3,
		jeu: ({t}) => <>
			<Ac {...leo(t, {lacet: 90, a: {brasD: [4, 10, 20, 0, 4], brasG: [4, 10, 20, 0, 4]}, expr: "sourire", regard: [0.8, 0.05]})} />
			<Ac {...lun(t, {lacet: -90, a: {brasD: [4, 10, 20, 0, 4], brasG: [4, 10, 20, 0, 4], cou: [0, 0, 4]}, expr: "sourire", regard: [-0.8, 0.05]}, {lacet: 0, incline: 45, faisceau: 0.12})} /></>},
	{n: "10a2", t: T.p10a2, vue: {de: [0, 5.0, -42.5], vers: [0, 4.4, -58], a: [0, 4.9, -46], aVers: [0, 4.4, -58], fov: 42, far: 2400, flou: 2}, ecl: ECL_MG.gris, lieu: GRIS, sujets: [tete(LEO_P), tete(LUNE_P)], rayon: 3, trot: [T.p10a2, T.p10b],
		jeu: ({t}) => <>
			<Ac {...leo(t, {lacet: 90, a: {brasD: [4, 10, 20, 0, 4], brasG: [4, 10, 20, 0, 4]}, expr: "calme", regard: [0.8, 0.05]})} />
			<Ac {...lun(t, {lacet: -90, a: {brasD: [4, 10, 20, 0, 4], brasG: [4, 10, 20, 0, 4], cou: [0, 0, 4]}, expr: "sourire", regard: [-0.8, 0.05]}, {lacet: 0, incline: 45, faisceau: 0.12})} /></>},
	{n: "10b", t: T.p10b, vue: gros(tete(LUNE_P, -0.2), -40, 9.6, {fov: 32, flou: 4, pas: 0.8, tourne: 4}), ecl: ECL_MG.gris, lieu: GRIS, sujets: [tete(LUNE_P)], rayon: 2.8,
		jeu: ({t}) => {const k = lis(k01(t, T.p10b, T.p10b + 0.45)); const base = lun(t, {lacet: -90, a: {cou: [0, 0, 3], brasG: [4, 10, 20, 0, 4]}, expr: [[0, "sourire"], [M(9, "soleil") - 0.1, "joie"]] as never, regard: [-0.7, 0.1], humeur: "joyeux"}, {lacet: 35, incline: 8, faisceau: 0.18});
			return <Ac {...tendre(base, -1, v3(lerp3([NX - 0.9, 3.0, LZ - 0.6], [0.2, 3.7, LZ - 0.5], k)))} />;}},
	// ======================================== ligne 11 : « Le lendemain, je lui ai lancé une pierre chaude. Elle l'a gardée contre sa joue toute la minute. »
	{n: "11a", t: T.p11a, vue: {de: [0, 5.4, -43], vers: [0, 4.6, -58], a: [0.3, 5.2, -45], aVers: [0, 4.6, -58], fov: 50, far: 2400, flou: 2}, ecl: ECL_MG.gris, lieu: GRIS, sujets: [tete(LEO_W), tete(LUNE_W)], rayon: 4,
		jeu: ({t}) => {const Lu = luneRecoit(t, {}, {lacet: -20, incline: 30, faisceau: 0.12}); const P = trajet(t, {tL: T_REL, tC: T_CAT, arc: 3.0}, tenuLeo, PRISE_PIERRE, () => Lu.pierre);
			return <><Ac {...leoLance(t)} /><Ac {...Lu.f} /><group position={P}><PierreChaude t={t} s={1.5} lumiere={0} /></group></>;}},
	{n: "11b", t: T.p11b, vue: {de: [0.2, 5.2, -45], vers: [-0.4, 5.0, -58], a: [0.3, 5.0, -45], aVers: [0.7, 4.6, -58], fov: 38, far: 2400, flou: 2}, ecl: ECL_MG.gris, lieu: GRIS, sujets: [[0, 4.6, LZ]], rayon: 4,
		jeu: ({t}) => {const Lu = luneRecoit(t, {}, {lacet: -20, incline: 30, faisceau: 0.12}); const P = trajet(t, {tL: T_REL, tC: T_CAT, arc: 3.0}, tenuLeo, PRISE_PIERRE, () => Lu.pierre);
			return <><Ac {...leoLance(t)} /><Ac {...Lu.f} /><group position={P}><PierreChaude t={t} s={1.5} lumiere={0} /></group></>;}},
	{n: "11c", t: T.p11c, vue: gros(tete(LUNE_W, -0.1), -86, 10, {fov: 32, flou: 4, pas: 0.9, tourne: 4}), ecl: ECL_MG.gris, lieu: GRIS, sujets: [tete(LUNE_W)], rayon: 2.8,
		jeu: ({t}) => {const Lu = luneRecoit(t, {}, {lacet: 36, incline: 8, faisceau: 0.14});
			return <><Ac {...Lu.f} /><group position={Lu.pierre}><PierreChaude t={t} s={1.5} lumiere={6} /></group></>;}},
	// ======================================== ligne 12 : Lune « Demain, je t'apporte la nuit. »
	{n: "12a", t: T.p12a, vue: gros(tete(LUNE_W, -0.2), -74, 10, {fov: 32, flou: 4, pas: 0.9, tourne: 3, dy: 1.0}), ecl: ECL_MG.gris, lieu: GRIS, sujets: [tete(LUNE_W)], rayon: 2.8,
		jeu: ({t}) => {const Lu = luneRecoit(t, {qui: "lune", a: {...parle(t, 11, "aucune"), cou: [0, 0, 3]}}, {lacet: 30, incline: 8, faisceau: 0.14});
			return <><Ac {...Lu.f} /><group position={Lu.pierre}><PierreChaude t={t} s={1.5} lumiere={5} /></group></>;}},
	// ======================================== ligne 13 : « Elle m'a lancé un bocal. Dedans, des lucioles. »
	{n: "13a", t: T.p13a, vue: {de: [0, 5.4, -43], vers: [0, 4.4, -58], a: [0.2, 5.2, -46], aVers: [0, 4.6, -58], fov: 50, far: 2400, flou: 2}, ecl: ECL_MG.gris, lieu: GRIS, sujets: [tete(LEO_W), tete(LUNE_W)], rayon: 4,
		jeu: ({t}) => {const Le = leoRecoit(t); const P = trajet(t, {tL: T_RELB, tC: T_CATB, arc: 3.0}, tenuLune, PRISE_BOCAL, () => Le.bocal);
			return <><Ac {...luneLance(t)} /><Ac {...Le.f} /><BocalLucioles p={[P[0], P[1] - 0.45 * OBJ_ECH, P[2]]} t={t} s={OBJ_ECH} ry={t * 40} lumiere={0} /></>;}},
	{n: "13b", t: T.p13b, vue: gros(tete(LEO_W, -0.5), 62, 10, {fov: 32, flou: 4, pas: 0.9, tourne: -4, dy: 0.9}), ecl: ECL_MG.gris, lieu: GRIS, sujets: [tete(LEO_W)], rayon: 2.8,
		jeu: ({t}) => {const Le = leoRecoit(t);
			return <><Ac {...Le.f} /><BocalLucioles p={[Le.bocal[0], Le.bocal[1] - 0.45 * OBJ_ECH, Le.bocal[2]]} t={t} s={OBJ_ECH} ry={20} lumiere={0} /></>;}},
	{n: "13c", t: T.p13c, vue: {de: pl(CH, 0.4, 7.4, 0.8), vers: pl(CH, -3.4, 3.8, -5.6), a: pl(CH, 0.0, 7.0, 0.4), aVers: pl(CH, -3.5, 3.9, -5.6), fov: 64, far: 400, flou: 2}, ecl: ECL_MG.chambre, lieu: {zone: "maison"}, sujets: [pl(CH, -5.2, 4.8, -5.2)], rayon: 5,
		jeu: ({t}) => <>
			<Ac {...leo(t, {pos: pl(CH, -5.2, 3.1, -1.5), lacet: 0, a: poser({...COUCHE, racine: [0, -86, 0], brasD: [3, 6, 8, 0, 0], brasG: [3, 6, 8, 0, 0], cou: [-6, 38, 0]}), parties: [] as Partie[], ampl: 0.4, expr: [[0, "sourire"], [M(12, "lucioles") - 0.3, "joie"]] as never, regard: [0.2, 0.9], humeur: "calme"})} />
			<BocalLucioles p={pl(CH, -0.6, 2.3, -6.6)} t={t} s={2.0} ry={30} lumiere={9} />
			<LuciolesPlafond t={t} p={pl(CH, -0.6, 0, -6.6)} /></>},
	// ======================================== ligne 14 : « Depuis, chaque matin, à six heures, on a une minute. Je compte les secondes. Elle, elle compte les mots. »
	{n: "14a", t: T.p14a, vue: {de: [0.5, 5.2, -44], vers: [0, 4.4, -58], a: [0.3, 5.0, -47], aVers: [0, 4.4, -58], fov: 40, far: 2400, flou: 2}, ecl: ECL_MG.gris, lieu: GRIS, sujets: [tete(LEO_P), tete(LUNE_P)], rayon: 4,
		jeu: ({t}) => <>
			<Ac {...leo(t, {lacet: 56, a: pose("rire", t * 0.7, {force: 0.5, sol: false}), expr: "rire", regard: [0.3, 0.05]})} />
			<Ac {...lun(t, {lacet: -56, a: pose("rire", t * 0.7 + 0.4, {force: 0.45, sol: false}), expr: "rire", regard: [-0.3, 0.05]}, {lacet: 0, incline: 10, faisceau: 0.18})} /></>},
	{n: "14a2", t: T.p14a2, vue: {de: [-7.5, 6.4, -47], vers: [0.2, 4.4, -58], a: [-6.5, 6.0, -49], aVers: [0.2, 4.4, -58], fov: 46, far: 2400, flou: 2}, ecl: ECL_MG.gris, lieu: GRIS, sujets: [tete(LEO_P), tete(LUNE_P)], rayon: 4,
		jeu: ({t}) => <>
			<Ac {...leo(t, {lacet: 82, a: {brasD: [30, 20, 40, 0, 0], brasG: [4, 10, 20, 0, 4], cou: [0, 0, 4]}, expr: "joie", regard: [0.8, 0.05]})} />
			<Ac {...lun(t, {lacet: -82, a: {...parle(t, 13, "ouverte", "brasG"), cou: [0, 0, 4]}, expr: "joie", regard: [-0.8, 0.05]}, {lacet: 0, incline: 10, faisceau: 0.18})} /></>},
	{n: "14b", t: T.p14b, vue: gros(tete(LEO_P), 34, 10, {fov: 32, flou: 4, pas: 0.7, tourne: -4}), ecl: ECL_MG.gris, lieu: GRIS, sujets: [tete(LEO_P)], rayon: 2.6, trot: [T.p14b, T.p14c],
		jeu: ({t}) => <Ac {...leo(t, {lacet: 60, a: {jambeD: [-4 + 16 * Math.max(0, sin(t * 11)), 6 * Math.max(0, sin(t * 11)), 0, 0], brasD: [4, 10, 20, 0, 4], brasG: [4, 10, 20, 0, 4], cou: [-4, 0, 0]}, parties: VIF.haut, expr: "determine", regard: [0.2, 0.7]})} />},
	{n: "14c", t: T.p14c, vue: {de: [0.4, 5.2, -43.5], vers: [0.4, 4.4, -58], a: [0.6, 5.0, -46], aVers: [0.5, 4.4, -58], fov: 46, far: 2400, flou: 2}, ecl: ECL_MG.gris, lieu: GRIS, sujets: [tete(LEO_P), tete(LUNE_P)], rayon: 4,
		jeu: ({t}) => <>
			<Ac {...leo(t, {lacet: 68, a: {brasD: [4, 10, 20, 0, 4], brasG: [4, 10, 20, 0, 4], cou: [0, 0, 6]}, expr: "sourire", regard: [0.8, 0.05]})} />
			<Ac {...lun(t, {lacet: -68, a: {brasD: [74 + 8 * sin(t * 12), 42, 96, 0, 0], brasG: [4, 10, 20, 0, 4], cou: [0, 0, 4 * sin(t * 6)], taille: [2 * sin(t * 6), 0, 0]}, expr: "joie", regard: [-0.8, 0.05], vif: 1.8}, {lacet: 0, incline: 10, faisceau: 0.18})} /></>},
	// ======================================== ligne 15 : « Papi, lui, s'endort partout, ces temps-ci. Dans sa soupe. Dans l'escalier. Debout. »
	{n: "15a", t: T.p15a, vue: {de: pl(CU, 5.2, 7.0, 5.6), vers: pl(CU, -0.6, 4.1, 0.4), a: pl(CU, 4.4, 6.8, 6.0), aVers: pl(CU, -0.6, 4.1, 0.4), fov: 44, far: 400, flou: 2}, ecl: ECL_MG.cuisine, lieu: {zone: "maison"}, sujets: [pl(CU, -0.6, 4.2, 0.2)], rayon: 4,
		jeu: ({t}) => <PapiTable t={t} mode="baille" />},
	{n: "15a2", t: T.p15a2, vue: {de: pl(CU, 1.6, 4.9, 7.0), vers: pl(CU, -0.6, 3.9, 0.3), a: pl(CU, 0.6, 4.6, 5.6), aVers: pl(CU, -0.6, 3.7, 0.3), fov: 30, far: 400, flou: 3}, ecl: ECL_MG.cuisine, lieu: {zone: "maison"}, sujets: [pl(CU, -0.6, 3.6, 0.2)], rayon: 2.6,
		jeu: ({t}) => <PapiTable t={t} mode="cle" />},
	{n: "15b", t: T.p15b, vue: {de: pl(CU, 4.8, 5.8, 4.4), vers: pl(CU, -0.6, 4.2, 1.2), a: pl(CU, 4.0, 5.4, 4.0), aVers: pl(CU, -0.6, 4.0, 1.3), fov: 38, far: 400, flou: 3}, ecl: ECL_MG.cuisine, lieu: {zone: "maison"}, sujets: [pl(CU, -0.6, 3.6, 1.0)], rayon: 3,
		jeu: ({t}) => <PapiTable t={t} mode="soupe" />},
	{n: "15c", t: T.p15c, vue: {de: pl(CU, -5.6, 5.8, -1.6), vers: pl(CU, -12.0, 4.0, -7.8), a: pl(CU, -6.0, 5.6, -2.0), aVers: pl(CU, -12.0, 3.9, -7.8), fov: 44, far: 400, flou: 2}, ecl: ECL_MG.cuisine, lieu: {zone: "maison", aimant: 1}, sujets: [pl(CU, -12, 4.4, -7.8)], rayon: 4,
		jeu: ({t}) => <Ac nom="Papi" t={t} {...papiCle({eclat: 1, t})} pos={MARCHE_P} lacet={90} a={{...SIT, taille: [14, 0, 6], cou: [18 + 14 * Math.max(0, sin(t * 1.5)), 0, 12 + 12 * sin(t * 1.1)], brasD: [34, 6, 46, 0, 0], brasG: [34, 6, 46, 0, 0]}} parties={VIF.assis} ampl={0.5} expr="endormi" />},
	{n: "15d", t: T.p15d, vue: {de: pl(CU, 3.4, 5.8, 3.4), vers: pl(CU, 9.2, 4.4, -7.4), a: pl(CU, 4.6, 5.8, 2.2), aVers: pl(CU, 9.2, 4.4, -7.4), fov: 42, far: 400, flou: 2}, ecl: ECL_MG.cuisine, lieu: {zone: "maison", aimant: 0}, sujets: [pl(CU, 9.3, 4.6, -7.3)], rayon: 4,
		jeu: ({t}) => <>
			<Ac nom="Papi" t={t} {...papiCle({eclat: 1, t})} pos={PAPI_FRIGO} lacet={0} a={{racine: [0, -4, 0], cou: [-6, 0, 6], brasD: [6, 8, 14, 0, 4], brasG: [6, 8, 14, 0, 4], taille: [-2, 0, 0]}} parties={VIF.debout} ampl={0.5} expr="endormi" />
			<mesh position={aimantPos(t)} rotation={[0.4 * Math.max(0, t - T_AIMANT), 0, 0.5 * Math.max(0, t - T_AIMANT)]}><boxGeometry args={[0.36, 0.3, 0.1]} /><meshStandardMaterial color="#e83a4a" roughness={0.5} /></mesh></>},
	// ======================================== ligne 16 : « Et ses chaussons sont toujours mouillés. De la rosée. Il dit que c'est l'âge. »
	{n: "16a", t: T.p16a, vue: {de: pl(CU, -9.0, 2.2, 9.0), vers: pl(CU, -3.3, 0.6, 4.4), a: pl(CU, -8.0, 1.8, 8.0), aVers: pl(CU, -3.3, 0.6, 4.4), fov: 38, far: 400, flou: 2}, ecl: ECL_MG.cuisine, lieu: {zone: "maison"}, sujets: [pl(CU, -3.3, 0.6, 4.4)], rayon: 3,
		jeu: ({t}) => <><group position={pl(CU, -4.0, 0, 4.2)} rotation={[0, rad(14), 0]} scale={1.5}><Chausson c="#7a4a32" mouille={0.6} fin={0.3} goutte={t - M(15, "toujours")} t={t} /></group>
			<group position={pl(CU, -2.5, 0, 4.5)} rotation={[0, rad(-8), 0]} scale={1.5}><Chausson c="#7a4a32" mouille={0.6} fin={0.3} goutte={t - M(15, "mouillés") - 0.4} t={t + 1.3} /></group>
			<mesh position={pl(CU, -3.3, 0.02, 4.7)} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1.7, 28]} /><meshStandardMaterial color="#6a4a36" roughness={0.1} transparent opacity={0.32} /></mesh></>},
	{n: "16a2", t: T.p16a2, vue: {de: pl(CU, -7.5, 1.4, 7.4), vers: pl(CU, -4.0, 0.6, 4.5), a: pl(CU, -6.8, 1.1, 6.8), aVers: pl(CU, -4.0, 0.5, 4.5), fov: 34, far: 400, flou: 3}, ecl: ECL_MG.cuisine, lieu: {zone: "maison"}, sujets: [pl(CU, -3.9, 0.5, 4.4)], rayon: 2,
		jeu: ({t}) => <><group position={pl(CU, -4.0, 0, 4.2)} rotation={[0, rad(14), 0]} scale={1.5}><Chausson c="#7a4a32" mouille={0.6} fin={0.3} goutte={t - M(15, "rosée") + 0.1} t={t} /></group>
			<group position={pl(CU, -2.5, 0, 4.5)} rotation={[0, rad(-8), 0]} scale={1.5}><Chausson c="#7a4a32" mouille={0.6} fin={0.3} t={t + 1.3} /></group>
			<mesh position={pl(CU, -3.3, 0.02, 4.7)} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1.7, 28]} /><meshStandardMaterial color="#6a4a36" roughness={0.1} transparent opacity={0.32} /></mesh></>},
	{n: "16b", t: T.p16b, vue: gros(pl(CU, -2, 4.7, 0), 18, 8.4, {fov: 34, flou: 4, pas: 0.7}), ecl: ECL_MG.cuisine, lieu: {zone: "maison"}, sujets: [pl(CU, -2, 4.7, 0)], rayon: 2.8,
		jeu: ({t}) => <Ac nom="Papi" t={t} {...papiCle({eclat: 1, t})} pos={pl(CU, -2, 0, 0)} lacet={14} a={{...hausse(t, T.p16b + 0.25), brasD: hausse(t, T.p16b + 0.25).brasD ?? [8, 8, 14]}} expr="sourire" regard={[0.2, 0]} />},
	// ======================================== ligne 17 : « Mamie, je ne l'ai jamais connue. Papi dit qu'elle est partie quand maman était petite. »
	{n: "17a", t: T.p17a, vue: {de: pl(CU, 9.0, 5.8, 4.0), vers: pl(CU, 12.2, 4.0, 6.4), a: pl(CU, 9.4, 5.6, 3.6), aVers: pl(CU, 12.2, 4.0, 6.4), fov: 44, far: 400, flou: 2}, ecl: ECL_MG.cuisine, lieu: {zone: "maison"}, sujets: [pl(CU, 11.8, 4.6, 7.1)], rayon: 4,
		jeu: ({t}) => <CadreScene t={t} />},
	{n: "17b", t: T.p17b, vue: {de: pl(CU, 0.0, 6.6, -3.0), vers: pl(CU, 8.6, 4.2, 7.2), a: pl(CU, 1.0, 6.4, -2.2), aVers: pl(CU, 8.4, 4.2, 7.4), fov: 58, far: 400, flou: 2}, ecl: ECL_MG.cuisine, lieu: {zone: "maison"}, sujets: [pl(CU, 11.8, 4.6, 7.4)], rayon: 4,
		jeu: ({t}) => <><CadreScene t={t} />
			<Ac {...fig(t, "Maman", MAMAN_MECHE, pl(CU, mx(10.2, 5.0, k01(t, T.p17b + 0.5, T.p17b + 2.0)), 0, mx(10.0, 6.0, k01(t, T.p17b + 0.5, T.p17b + 2.0))), -128, {a: marche(t, 0.8), parties: VIF.marche, expr: "neutre", regard: [0, 0]})} /></>},
	// ======================================== ligne 18 : « Au milieu de la ligne, il y a une vieille tour. Une horloge, deux serrures. Un soleil d'un côté, une lune de l'autre. Personne ne sait qui la remonte. »
	{n: "18a", t: T.p18a, vue: {de: [0, 12, -48], vers: [0, 32, -124], a: [0, 36, -26], aVers: [0, 33, -124], fov: 50, far: 2400}, ecl: ECL_MG.ligne, sujets: [], jeu: () => null},
	{n: "18b", t: T.p18b, vue: {de: [0, 25.5, -95], vers: [0, 25.5, -112], a: [0, 25.6, -102], aVers: [0, 25.4, -112], fov: 40, far: 2400}, ecl: ECL_MG.ligne, sujets: [], jeu: () => null},
	{n: "18c", t: T.p18c, vue: {de: [-1.9, 23.0, -108.6], vers: MG.serrureSoleil, a: [-1.9, 22.95, -109.5], aVers: MG.serrureSoleil, fov: 34, far: 2400}, ecl: ECL_MG.ligne, sujets: [], jeu: () => null},
	{n: "18d", t: T.p18d, vue: {de: [1.75, 23.0, -108.6], vers: [1.8, 22.9, -111.78], a: [1.8, 22.95, -109.5], aVers: [1.8, 22.9, -111.78], fov: 34, far: 2400}, ecl: ECL_MG.ligne, sujets: [], jeu: () => null},
	{n: "18e", t: T.p18e, vue: {de: [3, 3, -80], vers: [0, 34, -124], a: [2, 3.6, -88], aVers: [0, 42, -124], fov: 50, far: 2400}, ecl: ECL_MG.ligne, sujets: [], jeu: () => null},
	// ======================================== ligne 19 : « Et tout en haut, côté nuit, il y a une fenêtre allumée. Une vieille dame y regarde vers chez nous. Tous les matins. »
	{n: "19a", t: T.p19a, vue: {de: [7, 4, -92], vers: [8.2, 24.6, -112], a: [7.4, 5.0, -96], aVers: [8.2, 25.4, -112], fov: 36, far: 2400}, ecl: ECL_MG.ligne, sujets: [], jeu: () => null},
	{n: "19b", st: 250, t: T.p19b, vue: {de: [5.9, 24.0, -103], vers: [7.6, 23.4, -112], a: [6.2, 23.9, -105], aVers: [7.6, 23.3, -112], fov: 22, far: 2400, flou: 2}, ecl: ECL_MG.ligne, lieu: {fenetreHaut: 0.18}, sujets: [[8.2, 24.4, -113.6]], rayon: 2.6,
		jeu: ({t}) => <Ac nom="Mamie" t={t} {...mamieFenetre(1, 0)} pos={[7.8, 18.7, MG.fenetreHautDedans[2]]} lacet={-10} a={{...POSE_LANTERNE, cou: [0, -6, 2]}} expr="calme" regard={[-0.6, 0]} />},
	{n: "19c", t: T.p19c, vue: gros([-3.5, 4.9, -80], 150, 10, {fov: 34, flou: 4, pas: 0.8, dy: -0.4}), ecl: ECL_MG.ligne, sujets: [[-3.5, 4.8, -80]], rayon: 2.8,
		jeu: ({t}) => <Ac {...leo(t, {pos: [-3.5, 0, -80], lacet: 148, a: {cou: [-24, 0, 0], brasD: [4, 10, 20, 0, 4], brasG: [4, 10, 20, 0, 4]}, expr: "surpris", regard: [0.5, 0.9], humeur: "attentif"})} />},
	// ======================================== ligne 20 : « Hier, papi n'est pas rentré dîner. Ni dormir. »
	{n: "20a", t: T.p20a, vue: {de: pl(SA, -3.2, 6.4, 8.4), vers: pl(SA, 2.6, 4.0, -0.6), a: pl(SA, -2.6, 6.2, 7.4), aVers: pl(SA, 2.8, 4.0, -0.6), fov: 46, far: 400, flou: 2}, ecl: {...ECL_MG.salon, forcePerso: 1.7}, lieu: {zone: "maison", volets: 1}, sujets: [pl(SA, 2.0, 4.7, -1.8)], rayon: 5,
		jeu: ({t}) => <MamanTel t={t} />},
	{n: "20b", t: T.p20b, vue: {de: pl(SA, 2.5, 4.6, 4.6), vers: pl(SA, -6, 3.2, -5.6), a: pl(SA, -1.2, 4.2, 0.6), aVers: pl(SA, -6, 3.0, -5.6), fov: 46, far: 400, flou: 3}, ecl: ECL_MG.salon, lieu: {zone: "maison", volets: 1}, sujets: [pl(SA, -6, 3.2, -5.6)], rayon: 4,
		jeu: () => null},
	// ======================================== ligne 21 : « Ce matin, à six heures, j'étais à la ligne. Lune aussi. »
	{n: "21a", t: T.p21a, vue: {de: [0, 32, -2], vers: [0, 10, -78], a: [0, 24, -14], aVers: [0, 9, -76], fov: 52, far: 2400, flou: 0}, ecl: ECL_MG.ligne, sujets: [tete(LEO_P), tete(LUNE_P)], rayon: 6,
		jeu: ({t}) => <>
			<Ac {...leo(t, {lacet: 72, a: {brasD: [4, 10, 20, 0, 4], brasG: [4, 10, 20, 0, 4], ...hausse(t, T.p21a + 0.6)}, expr: "neutre", regard: [0.7, 0.2]})} />
			<Ac {...lun(t, {lacet: -72, a: {brasD: [4, 10, 20, 0, 4], brasG: [4, 10, 20, 0, 4], cou: [0, 0, 3]}, expr: "neutre", regard: [-0.7, 0.2]}, {lacet: 0, incline: 38, faisceau: 0.1})} /></>},
	{n: "21b", t: T.p21b, vue: {de: [0, 4.9, -44.5], vers: [0, 4.5, -58], a: [0, 4.8, -47], aVers: [0, 4.5, -58], fov: 42, far: 2400, flou: 2}, ecl: ECL_MG.ligne, sujets: [tete(LEO_P), tete(LUNE_P)], rayon: 3,
		jeu: ({t}) => <>
			<Ac {...leo(t, {lacet: 90, a: {brasD: [4, 10, 20, 0, 4], brasG: [4, 10, 20, 0, 4]}, expr: "calme", regard: [0.8, 0.05]})} />
			<Ac {...lun(t, {lacet: -90, a: {brasD: [4, 10, 20, 0, 4], brasG: [4, 10, 20, 0, 4], cou: [0, 0, 3]}, expr: "calme", regard: [-0.8, 0.05]}, {lacet: 0, incline: 45, faisceau: 0.12})} /></>},
	// ======================================== ligne 22 : « Six heures. Rien. Pas de minute grise. L'horloge n'a pas sonné. »
	{n: "22a", t: T.p22a, vue: {de: [0, 25.5, -97], vers: [0, 25.5, -112], a: [0, 25.7, -102], aVers: [0, 25.5, -112], fov: 40, far: 2400}, ecl: ECL_MG.ligne, sujets: [], jeu: () => null},
	{n: "22b", t: T.p22b, vue: {de: [-6, 9, -26], vers: [0, 11, -62], a: [-4, 8, -34], aVers: [0, 10, -62], fov: 50, far: 2400, flou: 0}, ecl: ECL_MG.ligne, sujets: [tete(LEO_P), tete(LUNE_P)], rayon: 5,
		jeu: ({t}) => <>
			<Ac {...leo(t, {lacet: 80, a: {brasD: [4, 10, 20, 0, 4], brasG: [4, 10, 20, 0, 4], cou: [-12, 0, 0]}, expr: "neutre", regard: [0.7, 0.8], humeur: "tendu"})} />
			<Ac {...lun(t, {lacet: -80, a: {brasD: [4, 10, 20, 0, 4], brasG: [4, 10, 20, 0, 4], cou: [-12, 0, 0]}, expr: "neutre", regard: [-0.7, 0.8], humeur: "tendu"}, {lacet: 0, incline: 20, faisceau: 0.15})} /></>},
	{n: "22c", t: T.p22c, vue: {de: [0, 25.5, -96], vers: [0, 25.2, -112], a: [0, 25.5, -101], aVers: [0, 25.0, -112], fov: 38, far: 2400}, ecl: ECL_MG.ligne, sujets: [], jeu: () => null},
	{n: "22d", t: T.p22d, vue: {de: [0, 4.9, -44], vers: [0, 4.5, -58], a: [0, 4.9, -47], aVers: [0, 4.5, -58], fov: 42, far: 2400, flou: 2}, ecl: ECL_MG.ligne, sujets: [tete(LEO_P), tete(LUNE_P)], rayon: 3,
		jeu: ({t}) => <>
			<Ac {...leo(t, {lacet: 70, a: {brasD: [4, 10, 20, 0, 4], brasG: [4, 10, 20, 0, 4]}, expr: "peur", regard: [0.8, 0.05], humeur: "tendu"})} />
			<Ac {...lun(t, {lacet: -70, a: {brasD: [4, 10, 20, 0, 4], brasG: [4, 10, 20, 0, 4], cou: [0, 0, 4]}, expr: "triste", regard: [-0.8, 0.05], humeur: "tendu"}, {lacet: 0, incline: 45, faisceau: 0.12})} /></>},
	// ======================================== ligne 23 : Lune « Chez moi, on dit que c'est un vieux monsieur qui la remonte. Un vieux monsieur du jour. »
	{n: "23a", t: T.p23a, vue: gros(tete(LUNE_P, -0.1), -205, 10.6, {fov: 32, flou: 4, pas: 0.8, tourne: 6}), ecl: ECL_MG.ligne, sujets: [tete(LUNE_P)], rayon: 2.8,
		jeu: ({t}) => <Ac {...lun(t, {lacet: mx(-112, -150, lis(k01(t, T.p23a + 0.4, T.p23a + 1.6))), qui: "lune", a: {...parle(t, 22, "aucune"), cou: [-2, 0, 3]}, expr: "triste", ouverts: true, regard: [-0.2, 0.05], humeur: "tendu"}, {lacet: 0, incline: 4, faisceau: 0.3})} />},
	{n: "23b", t: T.p23b, vue: gros(tete(LEO_P), 28, 10, {fov: 32, flou: 4, pas: 0.9}), ecl: ECL_MG.ligne, sujets: [tete(LEO_P)], rayon: 2.8,
		jeu: ({t}) => <Ac {...leo(t, {lacet: 58, a: {brasD: [4, 10, 20, 0, 4], brasG: [4, 10, 20, 0, 4], cou: [mx(0, -20, lis(k01(t, M(22, "du", 1) - 0.1, M(22, "jour", 1) + 0.1))), 0, 0]}, expr: [[0, "surpris"], [M(22, "jour", 1) - 0.4, "choque"]] as never, regard: [0.3, mx(0.1, 0.9, lis(k01(t, M(22, "du", 1), M(22, "jour", 1))))], humeur: "tendu"})} />},
	// ======================================== ligne 24 : « Un vieux monsieur du jour. Je suis entré dans la tour. »
	{n: "24a", t: T.p24a, vue: {de: [-6.6, 5.6, -47], vers: [0.6, 4.2, -72], a: [-6.0, 5.4, -49], aVers: [0.2, 4.2, -76], fov: 44, far: 2400, flou: 1}, ecl: ECL_MG.ligne, sujets: [[-2.2, 4.7, -66]], rayon: 8,
		jeu: ({t}) => <>
			<Ac {...leo(t, {pos: [-2.2, 0, mx(-58, -72, lis(k01(t, T.p24a, T.p24b))) ], lacet: 180, a: course(t * 1.1), parties: VIF.haut, expr: "determine", regard: [0, 0]})} />
			<Ac {...lun(t, {lacet: 180 - 12 * k01(t, T.p24a, T.p24b), a: {brasD: [4, 10, 20, 0, 4], brasG: [26, 10, 60, 0, 0], cou: [0, 8, 0]}, expr: "triste", regard: [0, 0.1]}, {lacet: 0, incline: 6, faisceau: 0.22})} /></>},
	{n: "24b", t: T.p24b, vue: {de: [-27, 5.0, -124.5], vers: [-12, 4.2, -131.0], a: [-24.5, 5.0, -127.5], aVers: [-12, 4.2, -131.2], fov: 40, far: 2400, flou: 1}, ecl: ECL_MG.ligne, lieu: (t) => ({porteJour: porteDe(t)}), sujets: [[-14.2, 4.7, -130.9]], rayon: 4,
		jeu: ({t}) => {const w = lis(k01(t, T_PORTE + 0.35, T_PORTE + 1.1)), f0 = leo(t, {pos: [mx(-14.2, -11.4, w), 0, -130.9], lacet: 90, a: {...(w > 0 ? marche(t, 1.2) : {}), cou: [0, 0, 0]}, parties: VIF.marche, expr: "determine", regard: [0.2, 0.1], humeur: "tendu"});
			const T2 = v3([-12.7 + 1.1 * porteDe(t), 3.6, -129.9 - 0.9 * porteDe(t)]);
			const fm = w < 0.6 ? tendre(f0, -1, T2) : f0; if (w < 0.6) ctrlRes("porte-main", t, T2, fm, -1);
			return <Ac {...fm} />;}},
	// ======================================== ligne 25 : « Dans l'escalier, il y avait un chausson. Celui de papi. Mouillé de rosée. »
	{n: "25a", t: T.p25a, vue: {de: [-3.2, 4.5, -133.5], vers: [-9.0, 6.2, -122], a: [-3.6, 5.2, -132.5], aVers: [-9.1, 9.0, -119], fov: 50, far: 400}, ecl: ECL_MG.tour, sujets: [[-9.1, 6, -124]], rayon: 6,
		jeu: ({t}) => <Ac {...leoEsc(t, mx(-127.2, -121.0, k01(t, T.p25a, T.p25b + 0.3)), {expr: "determine", regard: [0, 0.2]})} />},
	{n: "25b", t: T.p25b, vue: {de: [-5.2, 9.2, -126.0], vers: [-9.1, 7.3, -121.2], a: [-6.2, 8.8, -124.6], aVers: [-9.1, 7.3, -121.2], fov: 34, far: 400, flou: 2}, ecl: ECL_MG.tour, sujets: [[-9.1, 7.3, -121.2]], rayon: 2.6,
		jeu: ({t}) => <group position={[-9.1, escA(-121.2) - 0.02, -121.2]} rotation={[0, rad(-20), 0]} scale={1.3}><Chausson c="#7a4a32" mouille={0.6} fin={0.3} goutte={t - M(24, "Mouillé") + 0.2} t={t} /></group>},
	{n: "25c", t: T.p25c, vue: {de: [-8.9, 12.4, -113.8], vers: [-9.1, 9.8, -123.0], a: [-8.9, 14.8, -113.8], aVers: [-9.1, 12.8, -120.0], fov: 44, far: 400, flou: 3}, ecl: ECL_MG.tour, sujets: [[-9.1, 9.6, -118.8]], rayon: 3,
		jeu: ({t}) => <Ac {...leoEsc(t, mx(-123.0, -119.8, k01(t, T.p25c, L(25))), {lacet: 0, expr: [[0, "choque"], [M(24, "rosée") + 0.35, "determine"]] as never, regard: [0, 0.1]})} />},
	// ======================================== ligne 26 : « Tout en haut, papi dormait. Allongé pile sur la ligne. Sa clé dans la main. »
	{n: "26a", t: T.p26a, vue: {de: [-9.0, 28.0, -128.0], vers: [-2.5, 19.5, -117.5], a: [-8.4, 27.6, -127.0], aVers: [-2.5, 19.3, -117.5], fov: 44, far: 400, flou: 1}, ecl: ECL_MG.tour, lieu: {rouages: 0.15}, sujets: [[-3.5, 22.7, -117], [0, 19.6, -120]], rayon: 6,
		jeu: ({t}) => <><Ac {...papiL(t)} /><Ac {...leo(t, {pos: [mx(-3.3, -2.9, lis(k01(t, T.p26a + 0.1, T.p26a + 1.5))), 18.02, -116.8], lacet: 80, a: marche(t, 0.8), parties: VIF.marche, expr: "surpris", regard: [0.7, -0.4], humeur: "tendu"})} /></>},
	{n: "26b", t: T.p26b, vue: {de: [PALME_PAPI.x - 1.4, PALME_PAPI.y + 5.4, PALME_PAPI.z + 3.6], vers: [PALME_PAPI.x, PALME_PAPI.y + 0.4, PALME_PAPI.z], a: [PALME_PAPI.x - 1.0, PALME_PAPI.y + 4.8, PALME_PAPI.z + 3.0], aVers: [PALME_PAPI.x, PALME_PAPI.y + 0.4, PALME_PAPI.z], fov: 30, far: 400, flou: 2}, ecl: ECL_MG.tour, lieu: {rouages: 0.15}, sujets: [[PALME_PAPI.x, PALME_PAPI.y + 0.6, PALME_PAPI.z]], rayon: 2.4,
		jeu: ({t}) => {const P = palmeDe(papiL(t), -1); return <><Ac {...papiL(t)} /><group position={[P.x, P.y + 0.5, P.z]} rotation={[-Math.PI / 2, 0, 0.2]}><ClefSoleil s={1.1} eclat={1} t={t} /></group></>;}},
	// ======================================== ligne 27 : « Et par l'escalier de la nuit montait la vieille dame de la fenêtre. Elle m'a regardé comme si elle me connaissait depuis toujours. »
	{n: "27a", t: T.p27a, vue: {de: [1.0, 15.0, -123.0], vers: [4.6, 15.0, -115.0], fov: 46, far: 400, flou: 1}, cam: (t) => {const x = mx(7.0, 6.0, lis(k01(t, T.p27a, T.p27b))), y = 11 + 7 * (7 - Math.min(x, 7)) / 6.5; return {de: [1.0, y + 3.6, -123.0], vers: [x - 0.6, y + 4.4, -115.0], fov: 46, far: 400, flou: 1};}, ecl: ECL_MG.tour, lieu: {rouages: 0.15}, sujets: [[4.0, 15.5, -114.9]], rayon: 5,
		jeu: ({t}) => {const x = mx(7.0, 6.0, lis(k01(t, T.p27a, T.p27b))), y = 11 + 7 * (7 - Math.min(x, 7)) / 6.5; return <><Ac {...dame(t, {pos: [x, y, -114.9], lacet: -125, a: {...marche(t, 0.8), ...POSE_LANTERNE}, parties: VIF.marche}, 5)} /><pointLight color="#ffb460" intensity={9} distance={11} decay={2} position={[x - 1.2, y + 3.2, -115.8]} /></>;}},
	{n: "27b", t: T.p27b, vue: {de: [-7.0, 23.4, -125.0], vers: [3.4, 21.6, -120.2], a: [-6.4, 23.2, -124.2], aVers: [3.4, 21.7, -120.4], fov: 34, far: 400, flou: 2}, ecl: ECL_MG.tour, lieu: {rouages: 0.15}, sujets: [[DAME_X, 22.7, -120.6]], rayon: 5,
		jeu: ({t}) => <><Ac {...papiL(t)} /><Ac {...leo(t, {pos: [-5.6, 18.02, -120.6], lacet: 86, a: {brasD: [4, 10, 20, 0, 4], brasG: [4, 10, 20, 0, 4]}, expr: "surpris", regard: [0.9, 0.1], humeur: "tendu"})} />
			<Ac {...dame(t, {lacet: -92, a: {...POSE_LANTERNE, cou: [6, 0, 2]}, expr: "tendre", regard: [-0.2, -0.4]}, 6)} /></>},
	{n: "27c", t: T.p27c, vue: gros([-5.6, 22.7, -120.6], 54, 8.8, {fov: 32, flou: 4, pas: 0.5, dy: 0}), ecl: ECL_MG.tour, lieu: {rouages: 0.15}, sujets: [[-5.6, 22.7, -120.6]], rayon: 2.6,
		jeu: ({t}) => <><Ac {...papiL(t)} /><Ac {...leo(t, {pos: [-5.6, 18.02, -120.6], lacet: 86, a: {brasD: [4, 10, 20, 0, 4], brasG: [4, 10, 20, 0, 4]}, expr: "surpris", regard: [0.9, 0.1], humeur: "tendu"})} />
			<Ac {...dame(t, {lacet: -92, a: {...POSE_LANTERNE}, expr: "tendre", regard: [-0.2, -0.4]}, 6)} /></>},
	// ======================================== ligne 28 : la vieille dame « Bonjour, Léo. » (image figée juste après)
	{n: "28a", t: T.p28a, vue: gros([DAME_X, 22.7, -120.6], -58, 8.4, {fov: 32, flou: 4, pas: 0.6, dy: -0.1, tourne: -4}), ecl: ECL_MG.tour, lieu: {rouages: 0.15}, sujets: [[DAME_X, 22.7, -120.6]], rayon: 2.6,
		jeu: ({t}) => <Ac {...dame(t, {lacet: -92, qui: "mamie", a: {...POSE_LANTERNE, ...parle(t, 27, "aucune"), cou: [2, 0, 3]}, expr: "tendre", regard: [-0.3, 0.05]}, 6)} />},
];
PLANS.forEach((p, i) => {if (i > 0 && p.t < PLANS[i - 1].t) throw new Error(`plans dans le désordre : ${PLANS[i - 1].n} → ${p.n}`);});
/** Essai de portée des bras (prop `portee`, jamais dans l'épisode) : Léo face à +x ; pour une grille de points devant son épaule droite,
 *  écrit le résidu de l'IK (CTRL3, nom = « avant/haut/côté »). */
const EssaiPortee: React.FC<{t: number}> = ({t}) => {
	const f = leo(t, {pos: [0, 0, 0], lacet: 90, a: {}});
	const ep = palmeDe(f, -1); // repère de comparaison
	if (CTRL()) for (const av of [0.8, 1.0, 1.2, 1.4, 1.6, 1.8]) for (const dy of [-1.2, -0.6, 0, 0.6, 1.2]) for (const lat of [0, 0.5, 1.0]) {
		const T = new THREE.Vector3(av, 3.9 + dy, 1.5 - lat);                            // épaule droite de Léo : z = +1,5 (il regarde +x)
		const q = tendre(f, -1, T); const d = palmeDe(q, -1).distanceTo(T);
		console.warn("CTRL3 " + JSON.stringify({plan: "zz", t: 0, nom: `av${av} dy${dy} lat${lat}`, d: +d.toFixed(3)}));
	}
	void ep;
	return <Ac {...f} />;
};
// ---------------------------------------------------------------- scène
const w = (q: V3) => V(q[0] + MG.O[0], q[1] + MG.O[1], q[2] + MG.O[2]);
const Scene: React.FC<{t: number}> = ({t: tv}) => {
	const pret = usePret4();
	const t = Math.min(tv, T_FIGE);
	let i = 0; for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j;
	const p = PLANS[i]; CUR = p.n; const fin = i + 1 < PLANS.length ? PLANS[i + 1].t : T_FIGE + 0.5, d = t - p.t, k = d / (fin - p.t);
	// caméra à la main (bruit lent) : intact sur les plans aériens
	const am = p.vue.fov && p.vue.fov > 46 ? 0.05 : 0.07;
	const hn = (g: number, a: number): V3 => [bruit(t * 0.9, g) * a, bruit(t * 1.1, g + 3) * a * 0.8, bruit(t * 0.8, g + 6) * a];
	const od = hn(1, am), ov = hn(5, am * 1.4);
	const ad = (q: V3, o: V3): V3 => [q[0] + o[0], q[1] + o[1], q[2] + o[2]];
	const fr = useCurrentFrame(), vd = (getInputProps() as {vueDebug?: Vue | Vue[]}).vueDebug, dbg = Array.isArray(vd) ? vd[Math.min(fr, vd.length - 1)] : vd;
	const v0 = dbg ? {...dbg, a: undefined, aVers: undefined} : p.cam ? p.cam(t, k) : p.vue;
	const vue: Vue4 = {de: w(ad(v0.de, od)), vers: w(ad(v0.vers, ov)), a: v0.a ? w(ad(v0.a, od)) : undefined, aVers: v0.aVers ? w(ad(v0.aVers, ov)) : undefined, fov: v0.fov, flou: v0.flou, penche: v0.penche, near: v0.near, far: v0.far ?? 2400};
	if (p.secousse) vue.secousse = p.secousse(t);
	if (p.n === "6a") vue.secousse = 0.12 * Math.exp(-5 * Math.max(0, t - T_CLOCHE)) * (t >= T_CLOCHE ? 1 : 0);
	const kc = (p.kf ?? vif)(Math.min(1, k));
	const cam = cibleVue(vue, kc);
	const sujets = (p.sujets ?? []).map((s) => w(s));
	const ecl = p.ecl;
	const lieu = {heure: heureDe(t), cloche: clocheDe(t), ...(typeof p.lieu === "function" ? p.lieu(t) : p.lieu ?? {})};
	return (<>
		<Cam4 v={vue} k={kc} t={t} />
		<Eclairage4 amb="jour" {...ecl} cible={(sujets[0] ?? cam).toArray() as V3} sujets={sujets} rayon={p.rayon ?? 3} flou={v0.flou ?? 0} net={sujets[0] ?? cam} {...(getInputProps() as Partial<Eclairage4Props>)} />
		<group position={MG.O}>
			<LieuMinuteGrise t={t} {...lieu} />
			{pret && <HumeurCtx.Provider value={humeurDe(t)}>{(getInputProps() as {portee?: boolean}).portee ? <EssaiPortee t={t} /> : p.jeu({t, d, k, dur: fin - p.t})}</HumeurCtx.Provider>}
		</group>
	</>);
};

// ---------------------------------------------------------------- sous-titres
/** Mots jaunes : le jour, la nuit, ligne, tu t'endors, minute grise, Lune, rosée, papi, Bonjour, Léo. */
const JAUNE = /^(jour|nuit|ligne|t'endors|minute|grise|Lune|rosée|papi|Bonjour|Léo)$/i;
type Bloc = {m: string; debut: number; fin: number; ligne: number};
const BLOCS: Bloc[] = (() => {
	const out: Bloc[] = [];
	for (let i = 0; i < MT.length; i++) {
		const a = MT[i], b = MT[i + 1];
		if (b && !a.fp && b.ligne === a.ligne && a.mot.length + b.mot.length <= 10 && b.debut - a.fin < 0.25) {out.push({m: `${a.mot} ${b.mot}`, debut: a.debut, fin: b.fin, ligne: a.ligne}); i++;}
		else out.push({m: a.mot, debut: a.debut, fin: a.fin, ligne: a.ligne});
	}
	return out;
})();
const SousTitres: React.FC<{f: number}> = ({f}) => {
	const t = f / 30;
	let j = -1; for (let q = 0; q < BLOCS.length; q++) if (t >= BLOCS[q].debut - 0.03) j = q; else break;
	if (j < 0 || t > T_FIGE + 0.02) return null;
	const b = BLOCS[j], suiv = BLOCS[j + 1];
	if (t > Math.min(b.fin + 0.55, suiv ? suiv.debut : 1e9)) return null;
	let pi = 0; for (let q = 0; q < PLANS.length; q++) if (Math.min(t, T_FIGE) >= PLANS[q].t) pi = q;
	const s = interpolate(spring({frame: Math.round((t - b.debut) * 30), fps: 30, config: {damping: 12, stiffness: 260, mass: 0.5}}), [0, 1], [0.7, 1]);
	const jaune = b.m.split(" ").some((x) => JAUNE.test(x));
	const c = jaune ? "#ffd93b" : "#ffffff";
	return (
		<AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: PLANS[pi].st ?? 1250}}>
			<div style={{transform: `scale(${s})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 104, lineHeight: 1, color: c, WebkitTextStroke: "16px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", textAlign: "center", maxWidth: 1000}}>{b.m}</div>
		</AbsoluteFill>
	);
};
/** Grande trotteuse en surimpression (10a2, 14b) : cadran translucide, discret, en haut de l'image (jamais sur un visage). */
const Trotteuse: React.FC<{t: number}> = ({t}) => {
	const pl2 = PLANS.find((q) => q.trot && t >= q.trot[0] && t < q.trot[1]);
	if (!pl2 || !pl2.trot) return null;
	const [a, b] = pl2.trot, o = 0.8 * lis(k01(t, a, a + 0.25)) * (1 - lis(k01(t, b - 0.25, b))), ang = ((t - a) / 2.4) * 360;
	return (<AbsoluteFill style={{pointerEvents: "none"}}><svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{opacity: o}}>
		<circle cx={540} cy={300} r={190} fill="rgba(20,20,40,0.35)" stroke="#fff" strokeWidth={10} />
		{Array.from({length: 60}, (_, i) => {const q = (i / 60) * 2 * Math.PI, g = i % 5 === 0; return <line key={i} x1={540 + Math.sin(q) * (g ? 160 : 172)} y1={300 - Math.cos(q) * (g ? 160 : 172)} x2={540 + Math.sin(q) * 184} y2={300 - Math.cos(q) * 184} stroke="#fff" strokeWidth={g ? 6 : 3} />;})}
		<line x1={540 - Math.sin(rad(ang)) * 30} y1={300 + Math.cos(rad(ang)) * 30} x2={540 + Math.sin(rad(ang)) * 172} y2={300 - Math.cos(rad(ang)) * 172} stroke="#ff5a4a" strokeWidth={7} strokeLinecap="round" />
		<circle cx={540} cy={300} r={12} fill="#ff5a4a" />
	</svg></AbsoluteFill>);
};
const rendu = (t: number) => (<>
	<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
		<Scene t={t} />
	</ThreeCanvas>
	<Trotteuse t={Math.min(t, T_FIGE)} />
</>);
/** Noir sec après « Bonjour, Léo » (coupe) avant le carton. */
const Voiles: React.FC<{t: number}> = ({t}) => t >= T_NOIR ? <AbsoluteFill style={{backgroundColor: "#000"}} /> : null;
export const MinuteGrise: React.FC = () => {
	const f = useCurrentFrame(), t = f / 30;
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<Sequence from={0} durationInFrames={Math.round(FIN * 30)}>
				{rendu(t)}
				<Voiles t={t} />
				<SousTitres f={f} />
			</Sequence>
			<Audio src={staticFile(`ep/${SLUG}/voice.mp3`)} />
			{/* sans musique (règle de la chaîne) : voix et bruitages seulement */}
			<Audio src={staticFile(`ep/${SLUG}/bruitages.mp3`)} />
			<Sequence from={Math.round(FIN * 30)} durationInFrames={DUREE_CARTON_FIN}>
				<CartonFin fond={`ep/${SLUG}/fond-carton.jpg`} partie={1} titre="C'EST QUI, D'APRÈS TOI ?" tailleTitre={96} />
			</Sequence>
		</AbsoluteFill>
	);
};

/** Relecture : sans props, images 0…N-1 à 12 %, N…2N-1 à 50 %, 2N…3N-1 à 92 % de chaque plan ; `liste` = [[n° du plan, instant 0…1], …] ;
 * `pas` = une image tous les `pas` secondes (à partir de `t0`) ; `sansTexte` (image sans sous-titres, pour le fond du carton). */
export const N_RELECTURE_MINUTE = PLANS.length * 3;
export const PLANS_MINUTE = PLANS.map((p) => ({n: p.n, t: p.t}));
const POS3 = [0.12, 0.5, 0.92];
export const RelectureMinuteGrise: React.FC<{pos?: number; liste?: [string, number][]; pas?: number; t0?: number; sansTexte?: boolean}> = ({pos, liste, pas, t0 = 0, sansTexte}) => {
	const f = useCurrentFrame(), N = PLANS.length;
	let i = f % N, u = pos ?? POS3[Math.floor(f / N) % 3];
	if (liste) {const e = liste[Math.min(f, liste.length - 1)]; i = Math.max(0, PLANS.findIndex((q) => q.n === e[0])); u = e[1];}
	let t = 0;
	if (pas) {t = Math.min(t0 + f * pas, T_FIGE); i = 0; for (let j = 0; j < N; j++) if (t >= PLANS[j].t) i = j; u = (t - PLANS[i].t) / ((i + 1 < N ? PLANS[i + 1].t : T_FIGE + 0.5) - PLANS[i].t);}
	else {const a = PLANS[i].t, b = i + 1 < N ? PLANS[i + 1].t : T_FIGE + 0.5; t = a + (b - a) * u;}
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			{rendu(t)}
			{!sansTexte && <><SousTitres f={Math.round(t * 30)} />
				<div style={{position: "absolute", top: 40, left: 40, fontSize: 90, fontFamily: "Outfit", fontWeight: 900, color: "#fff", WebkitTextStroke: "8px #000", paintOrder: "stroke fill"}}>{PLANS[i].n}<span style={{fontSize: 50}}> {Math.round(u * 100)}%</span></div></>}
		</AbsoluteFill>
	);
};
