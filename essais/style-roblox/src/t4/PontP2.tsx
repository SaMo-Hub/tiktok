// « Le pont d'une seule fois » partie 2 / fin (v11-pont-p2, chaîne ville-absurde, 20/12/2026) : maman raconte son passé (souvenirs en sépia),
// Léo comprend qu'il n'y a pas qu'un seul pont, construit le sien avec Lou, toute la ville l'imite, maman retrouve sa mère par un pont en carton.
// Plan de fabrication : episodes/v11-pont-p2/plan-fabrication.md. Une seule horloge : la voix (lignes.json / mots.json / bouche.json).
// Sans musique : voix + bruitages. Gabarit : PontP1.tsx (mêmes aides, copiées : acteurs vivants, IK des paumes, sous-titres, relecture, carton).
import React, {useMemo} from "react";
import {AbsoluteFill, Audio, Sequence, getInputProps, interpolate, spring, staticFile, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Angles4, Perso4, Perso4Props, Tenue4, repereMain4, squelette4, usePret4} from "./Perso4";
import {Vif} from "./PersoVif4";
import {Humeur, Partie, VIF, ajouter, bruit, coudre, mix as mixAng, reposer, ressortT, sautille, vie4} from "./Anim4";
import {pose} from "./Poses4";
import {Cam4, V, V3, Vue4, cibleVue} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {ECL_PONT, LieuPont, PONT, PropsPont, TABLE_LEO, yPont} from "./LieuPont";
import {BOULANGER_ETE, LEO_ETE, LEO_PULL, LOU, MAIRE_SKI, MAMAN_ETE, MAMAN_NUIT, figurantEte, figurantHiverPont, leoPull, mamanEte, maireSki} from "./TroupePont";
import {MAMAN_12, MAMAN_18, MAMIE_45, MAMIE_HIVER, PANIER, PAPA, PAPA_12, sansEcharpe} from "./TroupePontP2";
import {EcharpeEntiere, EcharpeNoueeCous, MarteauClou, PaireCerises, PanierCerises, Planche, PorteGarage, Ruban} from "./AccessoiresPontP2";
import {matUni} from "./Mat4";
import {ALCOVE, Baguette, FENETRE_LEO, pontsVilleListe, yCarton} from "./DecorPontP2";
import {EcharpePendue, Fleur, Lucioles, Valise, Vapeur} from "./AccessoiresPont";
import {CartonFin, DUREE_CARTON_FIN} from "./CartonFin";
import mots from "../../episodes/v11-pont-p2/mots.json";
import bouches from "../../episodes/v11-pont-p2/bouche.json";
import lignesVoix from "../../episodes/v11-pont-p2/lignes.json";

const SLUG = "v11-pont-p2";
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
const NL = LG.length - 1;                                 // dernière ligne : « … Par mon pont. »
const T_FIGE = L(NL, 1);                                  // image figée au dernier mot
const T_NOIR = T_FIGE + 0.45;                             // puis coupe sèche
const FIN = T_NOIR + 0.2;                                 // ≤ 0,2 s de noir avant le carton
export const DUREE_PONT_P2 = Math.round((FIN + DUREE_CARTON_FIN / 30) * 30) / 30;
export {FIN as FIN_PONT_P2, T_FIGE as T_FIGE_PONT_P2};
const rad = THREE.MathUtils.degToRad;
const cl = THREE.MathUtils.clamp;
const k01 = (t: number, a: number, b: number) => cl((t - a) / (b - a), 0, 1);
const lis = (k: number) => k * k * (3 - 2 * k);
const mx = (a: number, b: number, s: number) => a + (b - a) * s;
const sin = Math.sin, cos = Math.cos;
// ---------------------------------------------------------------- les souvenirs en sépia (3a-6a) : entrées en fondu blanc, passage en couleur sur « papa »
const T_S0 = L(2) - 0.04;                                 // entrée dans le souvenir (maman à 12 ans)
const T_PAPA = M(3, "papa") - 0.1;                        // le sépia se colore : papa aujourd'hui
const T_S1 = L(4) - 0.04;                                 // retour au souvenir (maman à 18 ans)
const T_S2 = M(5, "pont") - 0.35;                         // fin du souvenir : l'écharpe d'aujourd'hui
const sepiaDe = (t: number) => {
	if (t >= T_S0 && t < T_PAPA + 0.5) return 1 - lis(k01(t, T_PAPA, T_PAPA + 0.45));
	if (t >= T_S1 && t < T_S2 + 0.5) return 1 - lis(k01(t, T_S2, T_S2 + 0.45));
	return 0;
};
const blancDe = (t: number) => {
	let b = 0;
	for (const T0 of [T_S0, T_S1]) {if (t > T0 - 0.25 && t <= T0) b = 0.92 * lis(k01(t, T0 - 0.25, T0)); else if (t > T0 && t < T0 + 0.5) b = 0.92 * (1 - lis(k01(t, T0, T0 + 0.5)));}
	return b;
};
// ---------------------------------------------------------------- voix : énergie lissée par locuteur
const B = bouches as unknown as Record<string, string>;
const brut = (s: string, i: number) => (i >= 0 && i < s.length ? (s.charCodeAt(i) - 48) / 9 : 0);
const en = (qui: string, t: number) => {
	const s = B[qui]; if (!s) return 0;
	const i = Math.round(t * 30), m = (j: number) => Math.max(brut(s, j - 2), brut(s, j - 1), brut(s, j), brut(s, j + 1), brut(s, j + 2));
	return (m(i - 1) + 2 * m(i) + m(i + 1)) / 4;
};

// ---------------------------------------------------------------- caméra
type Vue = {de: V3; vers: V3; a?: V3; aVers?: V3; fov?: number; flou?: number; penche?: number};
const invLis = (u: number) => 0.5 - Math.sin(Math.asin(1 - 2 * cl(u, 0, 1)) / 3);
const vif = (k: number) => invLis(1 - Math.pow(1 - cl(k, 0, 1), 1.7));
const lineaire = (k: number) => invLis(k);
/** Gros plan : caméra à `d` du point visé, côté `az` (degrés, 0 = +z ; az = lacet du personnage → de face), qui s'approche de `pas`. */
const gros = (c: V3, az: number, d = 9, o: {fov?: number; flou?: number; dy?: number; pas?: number; vy?: number; tourne?: number; penche?: number} = {}): Vue => {
	const s = Math.sin(rad(az)), co = Math.cos(rad(az)), dy = o.dy ?? 0.2, pas = o.pas ?? 0.9, vers: V3 = [c[0], c[1] + (o.vy ?? 0), c[2]];
	const az2 = az + (o.tourne ?? 0), s2 = Math.sin(rad(az2)), c2 = Math.cos(rad(az2));
	return {de: [c[0] + s * d, c[1] + dy, c[2] + co * d], vers, a: [c[0] + s2 * (d - pas), c[1] + dy, c[2] + c2 * (d - pas)], fov: o.fov ?? 32, flou: o.flou ?? 4, penche: o.penche};
};

// ---------------------------------------------------------------- acteurs
type AcP = Omit<Perso4Props, "parle" | "nom"> & Vif & {nom: string; qui?: string};
/** Humeur de la couche vivante, donnée par le plan (contexte) : joyeux, attentif, triste, nerveux, tendu. */
const HumeurCtx = React.createContext<Humeur>("calme");
/** Humeur de la couche vivante (par moments de l'histoire). */
const humeurDe = (t: number): Humeur => t < L(5) ? "calme" : t < L(8) ? "triste" : t < L(9) ? "attentif" : t < L(14) ? "joyeux" : t < L(16) ? "attentif" : "joyeux";
/** Débuts des plans (remplis après PLANS) : l'humeur est celle du début du plan, constante dans tout le plan (v3 : un changement
 *  d'humeur 0,05 s après une coupe changeait la vitesse et la posture de la couche vivante → la pose sautait). */
let DEBUTS: number[] = [];
const humeurPlan = (t: number): Humeur => {let d = -1; for (const x of DEBUTS) if (t >= x) d = x; return humeurDe(d >= 0 ? d + 0.06 : t);};
type Cote = "brasD" | "brasG";
/** `tenus` : bras qui tiennent une main (la couche vivante ne les touche pas : elle décollerait les mains). */
type AcT = AcP & {tenus?: Cote[]};
const graineNom = (nom: string) => [...nom].reduce((s, c, i) => (s * 31 + c.charCodeAt(0) * (i + 7)) % 9973, 17) / 97;   // = PersoVif4
/** Amplitude des regards (saccades de la tête) : 0,45 (v3). À 1, un regard de ±45° partait en un ressort de 0,25 s : en gros plan, la
 *  tête démarrait d'un coup (2e différence de 8 à 13° d'une image à l'autre, 50 px). */
const REGARDS = 0.45;
const levBras = (x?: number | number[]) => Math.abs(Array.isArray(x) ? x[0] ?? 0 : x ?? 0);
const jambePosee = (x?: number | number[]) => (Array.isArray(x) ? Math.abs(x[0] ?? 0) + Math.abs(x[1] ?? 0) : Math.abs(x ?? 0));
/** Poids (0…1) de la couche vivante par partie et amplitude, fonctions CONTINUES de la pose (v3). En v2, un seuil (bras levé > 50°,
 *  jambes > 24°) choisissait le jeu de parties : quand l'IK faisait osciller l'épaule autour de 50°, la tête perdait puis retrouvait
 *  sa couche (regards, cou) d'une image à l'autre → tête qui saute par paquets de 2-3 images. Ici la tête garde toujours sa couche. */
const poidsAc = (p: AcT) => {
	const a0 = p.a, kLev = a0 ? lis(k01(Math.max(levBras(a0.brasD), levBras(a0.brasG)), 30, 95)) : 0;
	const kJ = a0 ? Math.max(lis(k01(jambePosee(a0.jambeD) + jambePosee(a0.jambeG), 12, 40)), lis(k01(Math.abs(a0.racine?.[1] ?? 0), 4, 8))) : 0;
	const w: Record<Partie, number> = p.parties
		? Object.fromEntries(VIF.debout.map((x) => [x, (p.parties === VIF.assis ? ["cou", "taille", "epaules"] : p.parties!).includes(x) ? 1 : 0])) as Record<Partie, number>
		: {cou: 1, taille: 1, epaules: 1, jambeD: 1 - kJ, jambeG: 1 - kJ, buste: 1 - kJ, racine: 1 - kJ, brasD: (1 - kJ) * (1 - kLev), brasG: (1 - kJ) * (1 - kLev)};
	for (const c of p.tenus ?? []) w[c] = 0;
	return {w, amp: Math.max(p.vif ?? 1.45, mx(1.3, 1.0, kLev))};
};
/** Props finales de Perso4 d'un acteur (couche vivante continue) : le rendu et l'IK des mains passent par la même fonction. */
const finalAc = (p: AcT, hc: Humeur): Perso4Props => {
	const {qui, vif, humeur, parties, tenus, graine, ...q} = p;
	void vif; void parties; void tenus;
	const {w, amp} = poidsAc(p), v = vie4(q.t, graine ?? graineNom(q.nom), humeur ?? hc, {amp, regards: REGARDS});
	const couche = Object.fromEntries(Object.entries(v.a).map(([k, x]) => [k, (x as number[]).map((y) => y * (w[k as Partie] ?? 0))])) as Angles4;
	const base = q.a ?? {brasD: [3, 3, 8, 0, 4], brasG: [3, 3, 8, 0, 4], cou: [2, 0, 0]};
	const a = reposer(base, ajouter(base, couche));
	const regard = q.regard ?? (w.cou > 0 ? v.regard : undefined);
	return {ampl: 0.6, ...q, a, regard, parle: qui ? en(qui, q.t) : 0} as Perso4Props;
};
/** Contrôle chiffré (props `controle`) : chaque acteur écrit sa racine et ses deux paumes (console.warn « CTRL … »). */
let CUR = "";
const Ac: React.FC<AcT> = (p) => {
	const hc = React.useContext(HumeurCtx);
	if ((getInputProps() as {controle?: boolean}).controle) {
		const q = (v: THREE.Vector3) => [+v.x.toFixed(3), +v.y.toFixed(3), +v.z.toFixed(3)];
		const pos = Array.isArray(p.pos) ? p.pos : [p.pos.x, p.pos.y, p.pos.z];
		console.warn("CTRL " + JSON.stringify({plan: CUR, t: +p.t.toFixed(3), nom: p.nom, pos, taille: p.taille ?? 1, G: q(palmeDe(p, 1)), D: q(palmeDe(p, -1))}));
	}
	if (p.nom === "mamanN") {                                  // maman de nuit : l'écharpe du pont pend de sa main droite (posée dans le monde, pas dans la main : le poing la cachait)
		const q = palmeDe(p, -1);
		return <><Perso4 {...finalAc(p, hc)} /><group position={[q.x, q.y + 0.1, q.z]} rotation={[0, rad(p.lacet), 0]}><EcharpePendue t={p.t} long={1.25} vent={0.2} noeud={false} /></group></>;
	}
	return <Perso4 {...finalAc(p, hc)} />;
};
// ---------------------------------------------------------------- mains qui se rejoignent (IK à 2 segments, par image)
/** Position (repère du lieu) de la paume d'un acteur, avec la couche vivante : `cote` 1 = main gauche (brasG), -1 = droite (brasD). */
const palmeDe = (p: AcT, cote: 1 | -1): THREE.Vector3 => new THREE.Vector3().setFromMatrixPosition(repereMain4(finalAc(p, humeurPlan(p.t)), cote));
/** Oriente le bras `cote` de `f` (épaule [lever, écarter] + coude) pour que sa paume arrive sur `T` : Gauss-Newton amorti sur 3 angles,
 *  mêmes matrices que le rendu. Nombre d'itérations FIXE, sans arrêt sur un seuil (v3) : le résultat est une fonction continue du temps
 *  (un arrêt « dès que l'erreur < 0,006 » ou une reprise « si l'erreur > 0,02 » faisait varier la solution par à-coups).
 *  Départ = la pose déclarée par le plan. Renvoie `f` avec ce bras posé et exclu de la couche vivante. */
const tendre = (f: AcT, cote: 1 | -1, T: THREE.Vector3, n = 22): AcT => {
	const cle: Cote = cote < 0 ? "brasD" : "brasG", a0 = ((f.a?.[cle] as number[] | undefined) ?? [90, 4, 8, 0, 0]);
	const mk = (q: number[]): AcT => ({...f, tenus: [...(f.tenus ?? []), cle], a: {...f.a, [cle]: [q[0], q[1], q[2], a0[3] ?? 0, a0[4] ?? 0, a0[5] ?? 0]} as Angles4});
	let q = [a0[0], a0[1], Math.max(a0[2] ?? 0, 10)];
	for (let it = 0; it < n; it++) {
		const P = palmeDe(mk(q), cote), e = T.clone().sub(P);
		const J = [0, 1, 2].map((k) => {const q2 = q.slice(); q2[k] += 1.0; return palmeDe(mk(q2), cote).sub(P);});
		// (JᵀJ + λI) Δ = Jᵀe, 3×3
		const A = [0, 1, 2].map((r) => [0, 1, 2].map((c) => J[r].dot(J[c]) + (r === c ? 0.0004 : 0))), b = J.map((j) => j.dot(e));
		const det = (m: number[][]) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
		const D = det(A), dl = [0, 1, 2].map((c) => det(A.map((row, r) => row.map((v, cc) => (cc === c ? b[r] : v)))) / D);
		q = q.map((v, k) => v + cl(dl[k], -20, 20)); q[2] = cl(q[2], 0, 115);
	}
	return mk(q);
};

// ---------------------------------------------------------------- gestes
type Br = Angles4["brasG"];
const imp = (t: number, t0: number, f = 3.4, z = 0.38) => ressortT(t - t0, f, z);
const mixA = (r: number[], c: number[], k: number) => r.map((v, i) => v + ((c[i] ?? 0) - v) * k) as unknown as Br;
const REST_B = [8, 8, 14, 0, 4];
const merge = (b: AcT, o: Partial<AcT>): AcT => ({...b, ...o, a: {...b.a, ...(o.a ?? {})}} as AcT);
/** Un acteur : tenue `T`, nom, position (repère du lieu), lacet, temps, et réglages. */
const P = (T: Tenue4, nom: string, pos: V3, lacet: number, t: number, o: Partial<AcT> = {}): AcT => ({nom, t, ...T, pos, lacet, ...o} as AcT);
/** Interpolation douce entre des valeurs clés [t, v]. */
const kfv = (t: number, pts: [number, number][]) => {
	if (t <= pts[0][0]) return pts[0][1];
	for (let i = 0; i < pts.length - 1; i++) if (t < pts[i + 1][0]) return mx(pts[i][1], pts[i + 1][1], lis(k01(t, pts[i][0], pts[i + 1][0])));
	return pts[pts.length - 1][1];
};
/** Enveloppe : monte de a à b, redescend de c à d. */
const env = (t: number, a: number, b: number, c: number, d: number) => lis(k01(t, a, b)) * (1 - lis(k01(t, c, d)));
/** Lancer d'un objet à la main `cle` : armement (anticipation 0,5 s, bras en arrière, buste qui se tord), détente rapide jusqu'au lâcher en `tr`,
 *  suivi (bras tendu, buste en avant), retour. `sens` = côté de la torsion. */
const lancer = (t: number, tr: number, cle: Cote = "brasD", sens = 1): Angles4 => {
	const w = lis(k01(t, tr - 0.62, tr - 0.14)), f = lis(k01(t, tr - 0.14, tr + 0.04)), r = lis(k01(t, tr + 0.42, tr + 1.1)), q = 1 - r;
	let a = mixA(REST_B, [-34, 18, 66, 0, 0], w); a = mixA(a as number[], [132, 6, 6, 0, -12], f); a = mixA(a as number[], REST_B, r);
	const contre = cle === "brasD" ? "brasG" : "brasD";
	return {[cle]: a, [contre]: mixA(REST_B, [34, 14, 40, 0, 0], Math.max(w * 0.6, f) * q),
		taille: [(-6 * w + 16 * f) * q, 0, sens * (12 * w - 18 * f) * q], cou: [-3 * w * q, sens * (-8 * w + 8 * f) * q, 0], racine: [0, 7 * f * q, 0]} as Angles4;
};
/** Position d'un objet lancé : arc de A à B entre t0 et t1 (hauteur d'arc `haut`). */
const vol = (t: number, t0: number, t1: number, A: V3, Bp: V3, haut = 2): {p: V3; u: number} => {
	const u = k01(t, t0, t1);
	return {p: [mx(A[0], Bp[0], u), mx(A[1], Bp[1], u) + haut * sin(Math.PI * u), mx(A[2], Bp[2], u)], u};
};
/** Marche le long d'un chemin (points du lieu) : distance parcourue `s` → position et lacet. */
const chemin = (pts: V3[], s: number): {p: V3; lacet: number} => {
	let r = Math.max(0, s);
	for (let i = 0; i < pts.length - 1; i++) {
		const dx = pts[i + 1][0] - pts[i][0], dz = pts[i + 1][2] - pts[i][2], d = Math.hypot(dx, dz);
		if (r <= d || i === pts.length - 2) {const u = Math.min(1, r / d); return {p: [pts[i][0] + dx * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u, pts[i][2] + dz * u], lacet: Math.atan2(dx, dz) * 180 / Math.PI};}
		r -= d;
	}
	return {p: pts[0], lacet: 0};
};
const longueur = (pts: V3[]) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[2] - pts[i][2]), 0);
/** Marche : pose « marcher » à la vitesse du sol `v` (≈ 4 unités/s à vitesse 1). */
const marche = (t: number, v: number, g = 0): Pick<AcT, "a" | "parties"> => ({a: pose("marcher", t + g, {vitesse: Math.max(0.5, v / 4), sol: false}), parties: VIF.marche as Partie[]});
const yP = (x: number) => yPont(x);

// ---------------------------------------------------------------- repères
const LOU_P = PONT.etroit.lou, LEO_P = PONT.etroit.leo;
const O3 = PONT.O;
const w = (q: V3) => V(q[0] + O3[0], q[1] + O3[1], q[2] + O3[2]);
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const HD = 4.6;
const hd = (T: Tenue4, base: V3, dy = 0): V3 => [base[0], base[1] + HD * (T.taille ?? 1) + dy, base[2]];
/** Maman en plein soleil près du thermomètre (24 ; -12) : même cadre que l'écharpe du parapet (plans 11b et 12). */
const MAMAN_P: V3 = [21.8, 0, -10.7];
const T_ECH = PONT.echarpe;
/** Crépuscule : le soleil bas ne jette pas l'ombre de la maison de Léo sur toute la rive été ; visage mieux éclairé. */
const CREP: Partial<Eclairage4Props> = {soleil: {c: "#ffb070", i: 3.0, dir: [70, 26, 20], ombre: 40}, face: {c: "#ffe2c8", i: 4.6, az: 0, el: 8}};
/** Lumière de face un peu plus douce pour les gros plans de Lou (la neige + la peau claire brûlaient). */
const FACE_LOU: Partial<Eclairage4Props> = {face: {c: "#e4e8ff", i: 2.3, az: 0, el: 8}};
/** Larmes qui coulent sur les joues (repère de la tête : yeux y -0,1, joues x ±0,27) : filet clair + gouttes qui descendent en boucle ; `k` 0…1 = intensité. */
const Larmes: React.FC<{t: number; k?: number; ecart?: number}> = ({t, k = 1, ecart = 0.27}) => {
	const m = useMemo(() => new THREE.MeshBasicMaterial({color: "#d8f2ff", transparent: true, opacity: 0.85, toneMapped: false}), []);
	const f = useMemo(() => new THREE.MeshBasicMaterial({color: "#bfe6ff", transparent: true, opacity: 0.45, toneMapped: false}), []);
	if (k <= 0) return null;
	return <group>{[-1, 1].map((sd) => {
		const x = sd * ecart, z = Math.sqrt(Math.max(0.01, 0.36 - x * x)) + 0.012;
		return <group key={sd}>
			<mesh material={f} position={[x, -0.25, z]} scale={[0.028, 0.2 * k, 0.01]}><sphereGeometry args={[1, 8, 6]} /></mesh>
			{[0, 1].map((i) => {const u = (t * 0.9 + i * 0.5 + (sd > 0 ? 0.25 : 0)) % 1; return <mesh key={i} material={m} position={[x, -0.16 - 0.3 * u, z + 0.01]} scale={[0.035 * k, 0.055 * k, 0.02]}><sphereGeometry args={[1, 8, 6]} /></mesh>;})}
		</group>;
	})}</group>;
};
/** Lou en larmes : visage triste, joues mouillées. */
const louTriste = (t: number, k = 1): Tenue4 => ({...LOU, extraTete: <>{LOU.extraTete}<Larmes t={t} k={k} /></>});
/** Léo hausse les épaules (bras écartés, épaules qui montent, tête de côté). */
const hausse = (t: number, t0: number): Angles4 => {
	const e = imp(t, t0, 3.6, 0.35) * (1 - lis(k01(t, t0 + 0.9, t0 + 1.6)));
	return {epaules: [0, 0.3 * e], brasD: mixA(REST_B, [22, 28, 58, 0, 0], e), brasG: mixA(REST_B, [22, 28, 58, 0, 0], e), cou: [0, 0, 11 * e]};
};
/** Sursaut : buste en arrière, bras qui se lèvent. */
const sursaut = (t: number, t0: number, force = 1): Angles4 => {
	const e = imp(t, t0, 4.2, 0.3) * (1 - lis(k01(t, t0 + 0.8, t0 + 1.5))) * force;
	return {taille: [-10 * e, 0, 4 * e], cou: [-8 * e, 0, 0], racine: [0, -5 * e, 0], brasD: mixA(REST_B, [28, 38, 48, 0, 0], e), brasG: mixA(REST_B, [26, 40, 52, 0, 0], e)};
};
// ---------------------------------------------------------------- types de plan
type Ctx = {t: number; d: number; k: number; dur: number};
type Plan = {
	n: string; t: number; vue: Vue; lum?: keyof typeof ECL_PONT; lieu?: Partial<PropsPont> | ((t: number) => Partial<PropsPont>);
	sujet?: V3 | null; rayon?: number; ecl?: Partial<Eclairage4Props>; eclF?: (t: number) => Partial<Eclairage4Props>; jeu: (c: Ctx) => React.ReactNode;
	kf?: (k: number) => number; st?: number; sec?: number;
};
const NUIT_CLAIRE = {...ECL_PONT.nuitPont, ciel: "#27408a", brume: ["#2c3f80", 160, 1200], hemi: ["#b4c8ff", "#5a6cae", 3.0], soleil: {c: "#d8e4ff", i: 5.2, dir: [50, 40, -60], ombre: 80}} as Partial<Eclairage4Props>;
const TERR: V3 = [39, 0, 76];                                         // papa sur la terrasse (derrière la table), face à −x
/** Hauteur du pont bancal sous les pieds (v3 : marches adoucies sur 1,2 unité ; en v2 la hauteur sautait d'un coup de 0,2 à 0,35 en
 *  passant x = 6,3 / 0,3 / -5,6, et la tête de Léo qui court sautait d'autant d'une image à l'autre). */
const yBanc = (x: number) => {const m = (a: number, y0: number, y1: number) => mx(y0, y1, lis(k01(x, a - 0.6, a + 0.6))); return x > 3.3 ? m(6.3, 0.8, 0.62) : x > -2.6 ? m(0.3, 0.5, 0.8) : m(-5.6, 0.15, 0.5);};
const YB = (x: number) => yP(x);
const LEO_P3 = LEO_PULL;
/** Léo au pont, la nuit (sac, pull, fleur) : `x` = abscisse sur le tablier. */
const leoNuit = (t: number, x: number, lacet = -90, o: Partial<AcT> = {}): AcT => P(LEO_P3, "leo", [x, x > 24.5 ? 0.25 : YB(x), 0.4], lacet, t, {objetD: <Fleur p={[0, 0.02, 0.05]} s={1.0} h={0.8} rx={-8} />, ...o});
const MAM_N: V3 = [0.6, YB(0.6), -0.6];
/** Maman de nuit : l'écharpe du pont dans la main droite, la paume ramenée devant la poitrine (IK). */
const mamanNuit = (t: number, lacet: number, o: Partial<AcT> = {}): AcT => {
	const base = merge(P(MAMAN_NUIT, "mamanN", MAM_N, lacet, t, {a: {brasD: [58, 12, 94, 0, 0], brasG: [8, 8, 14, 0, 4]}}), o), r = rad(lacet);
	return tendre(base, -1, new THREE.Vector3(MAM_N[0] - cos(r) * 0.5 + sin(r) * 0.95, MAM_N[1] + 3.3, MAM_N[2] + sin(r) * 0.5 + cos(r) * 0.95));
};
const maman = (t: number, r = 0, o: Partial<AcT> = {}): AcT => P(mamanEte({remonte: r, t}), "maman", MAMAN_P, -90, t, o);
const J = "joie";
const MAMAN_18_COURT: Tenue4 = {...MAMAN_18, extraBuste: <EcharpeEntiere long={0.35} devant={0.6} />};
const MAMAN_SANS = sansEcharpe({...MAMAN_ETE, extraTete: undefined});
/** Mots clés des plans (temps) */
const LOU_E: V3 = [-4.3, 0.15, 62], LEO_E: V3 = [5.4, 0.62, 62];       // enfants au bord de l'étroit (plans de profil, 3a-4a, 10a)
const T_LC = M(2, "lançait") + 0.05;                                  // papa (12 ans) lance les cerises
const T_CC = T_LC + 0.5;                                              // maman (12 ans) les attrape
const PALME_LC: V3 = (() => {const q = palmeDe(papaLance(T_LC), -1); return [q.x, q.y, q.z];})();
function papaLance(t: number, o: Partial<AcT> = {}): AcT {
	return P(PAPA_12, "papa12", LEO_E, -90, t, {a: lancer(t, T_LC, "brasD", 1), expr: [[0, "sourire"], [T_LC, "joie"]] as never, objetD: t < T_LC + 0.02 ? <PaireCerises p={[0, -1.1, 0.05]} s={2.2} /> : undefined, ...o});
}
const CATCH2: V3 = [LOU_E[0] + 1.15, LOU_E[1] + 3.7, LOU_E[2] + 0.1];
/** Maman à 12 ans qui attrape les cerises à deux mains (moufles) et rit. */
const mamanAttrape = (t: number, o: Partial<AcT> = {}): {m: AcT; cerises: V3 | null} => {
	const ap = k01(t, T_CC - 0.55, T_CC - 0.05), nez: V3 = [LOU_E[0] + 1.0, LOU_E[1] + 2.0, LOU_E[2] + 0.4];
	let T1: V3 = [mx(LOU_E[0] + 0.6, CATCH2[0], lis(ap)), mx(LOU_E[1] + 2.6, CATCH2[1], lis(ap)), CATCH2[2]];
	if (t > T_CC) {const k1 = lis(k01(t, T_CC + 0.04, T_CC + 0.4)); T1 = [mx(CATCH2[0], nez[0], k1), mx(CATCH2[1], nez[1], k1), mx(CATCH2[2], nez[2], k1)];}
	const ar = lis(k01(t, T_CC - 0.55, T_CC - 0.05)), po = lis(k01(t, T_CC + 0.04, T_CC + 0.4));
	// avant la prise : bras tendus vers les cerises, mains ouvertes ; après : deux moufles jointes devant la poitrine, sous le menton
	const bras = () => mixA(mixA(REST_B, [88, 6, 30, 0, 0], ar) as unknown as number[], [28, -26, 90, 0, 0], po);
	const g = P(MAMAN_12, "maman12", LOU_E, 90, t, {expr: t < T_CC ? "surpris" : J, a: {cou: [mx(0, 8, k01(t, T_CC + 0.2, T_CC + 0.4)), 0, 0], brasD: bras(), brasG: bras()}, ...o});
	const pG = palmeDe(g, 1), pD = palmeDe(g, -1), m = pG.clone().add(pD).multiplyScalar(0.5);
	return {m: g, cerises: t >= T_CC ? [m.x, m.y - 0.1, m.z] : null};
};
// ---------------------------------------------------------------- personnages et composants propres à la p2
/** Léo à sa fenêtre (maison de Léo, façade vers −x) : hanches dans le mur (hors champ), buste penché (`bend`°) hors de la fenêtre, coudes sur le rebord. `dx` = pas en avant. */
const leoFenetre = (t: number, bend: number, o: Partial<AcT> = {}, dx = 0, up = 22, rel = 0): AcT =>
	P(LEO_ETE, "leoF", [FENETRE_LEO[0] + 0.55 + dx, 0, FENETRE_LEO[2]], -90, t, {a: {taille: [bend, 0, 0], cou: [-bend * 0.55 - up, 0, 0], brasD: mixA([70, -16, 54, 0, 0], [6, 6, 8, 0, 0], rel), brasG: mixA([70, -16, 54, 0, 0], [6, 6, 8, 0, 0], rel)}, ...o});
/** Léo dans l'alcôve de sa fenêtre (v3) : DERRIÈRE l'appui, penché de `bend`°, coudes posés SUR l'appui. `mode` "menton" (paumes sous le
 *  menton) ou "accoude" (avant-bras à plat sur l'appui, mains au milieu). Le corps est placé une fois par plan (pose de référence `bendRef`
 *  à `tRef`) pour que les coudes tombent sur l'appui ; ensuite seuls les bras suivent (IK continue). `rel` 0…1 : bras relâchés (9b, il se
 *  redresse sur place, sans avancer). En v2, Léo était posé dans un mur plein et passait à travers la fenêtre peinte. */
const PLACE_ALCOVE = new Map<string, V3>();
const COUDE_X = ALCOVE.XO + ALCOVE.e + 0.02, COUDE_Y = ALCOVE.appui.y1 + 0.47 * (LEO_ETE.taille ?? 1) + 0.01;
const MENTON_DEPART = [48, -42, 132];
const leoAlcoveBrut = (t: number, bend: number, mode: "menton" | "accoude", base: V3, up: number, o: Partial<AcT>): AcT => {
	// accoudé : bras posés à la main (bras vertical, coude sur l'appui, avant-bras à plat vers l'extérieur ; torse penché de `bend` : un bras
	// qui pend part en arrière d'autant, d'où + bend) ; menton : IK des paumes sous le menton, partie d'une pose coudes en avant
	// (`MENTON_DEPART`, proche de la solution : une IK partie de loin repliait les bras à l'horizontale)
	const br = mode === "accoude" ? [bend + 4, -8, 92, 0, 0] : [MENTON_DEPART[0], MENTON_DEPART[1], MENTON_DEPART[2], 0, 0];
	const f = P(LEO_ETE, "leoF", base, -90, t, {...o, tenus: ["brasD", "brasG"], a: {taille: [bend, 0, 0], cou: [-bend * 0.55 - up, 0, 0], brasD: br, brasG: br, ...(o.a ?? {})} as Angles4});
	if (mode === "accoude") return f;
	const h = squelette4(finalAc(f, humeurPlan(t))).tete;
	return tendre(tendre(f, 1, new THREE.Vector3(0.2, -1.0, 0.36).applyMatrix4(h)), -1, new THREE.Vector3(-0.2, -1.0, 0.36).applyMatrix4(h));
};
const leoAlcove = (t: number, q: {bend: number; bendRef?: number; mode: "menton" | "accoude"; tRef: number; rel?: number; up?: number; appuie?: boolean; o?: Partial<AcT>}): AcT => {
	const up = q.up ?? 22, o = q.o ?? {}, bendRef = q.bendRef ?? q.bend, cle = `${q.mode}|${bendRef}|${q.tRef.toFixed(3)}|${up}`;
	if (!PLACE_ALCOVE.has(cle)) {
		let b: V3 = [COUDE_X + 1.3, 0, ALCOVE.Z];
		for (let i = 0; i < 5; i++) {
			const sk = squelette4(finalAc(leoAlcoveBrut(q.tRef, bendRef, q.mode, b, up, o), humeurPlan(q.tRef)));
			const c = sk.bras[0].coude.clone().add(sk.bras[1].coude).multiplyScalar(0.5);
			b = [b[0] + COUDE_X - c.x, b[1] + COUDE_Y - c.y, b[2]];
		}
		PLACE_ALCOVE.set(cle, b);
	}
	const f0 = leoAlcoveBrut(t, q.bend, q.mode, PLACE_ALCOVE.get(cle)!, up, o), rel = q.rel ?? 0;
	let f = f0;
	if (q.appuie) {                                  // il se redresse en poussant sur l'appui : les paumes restent où elles étaient posées (IK locale)
		const ref = squelette4(finalAc(leoAlcoveBrut(q.tRef, bendRef, q.mode, PLACE_ALCOVE.get(cle)!, up, o), humeurPlan(q.tRef)));
		f = tendre(tendre(f0, 1, ref.bras[0].main), -1, ref.bras[1].main);
	}
	if (rel <= 0) return f;
	const repos = [6, 6, 10, 0, 4];
	return merge(f, {a: {brasD: mixA(f.a!.brasD as number[], repos, rel), brasG: mixA(f.a!.brasG as number[], repos, rel)} as Angles4});
};
/** Léo qui court sur le pont bancal (x en abscisse, marche du milieu prise en compte), `lacet` −90 vers l'hiver, 90 vers l'été. */
/** Rire sans à-coup (v3) : `pose("rire")` secoue en |sin| à 5 Hz, dont le rebond pointu tous les 0,2 s fait un aller-retour d'une image à
 *  l'autre ; ici une sinusoïde à 2,2 Hz, mêmes amplitudes. */
const rireDoux = (t: number): Angles4 => {const f = 0.5 - 0.5 * Math.cos(t * Math.PI * 2 * 2.2);
	return {taille: [-10 + 4 * f, 0, 0], cou: [-24 + 6 * f, 0, 4], brasD: [16 + 8 * f, 18, 72, 80, 10], brasG: [16 + 8 * f, 18, 72, 80, 10], jambeD: [0, 4], jambeG: [0, 4]} as Angles4;};
/** Course adoucie (v3) : même cycle que `pose("courir")`, mais sans la mise au carré (exposant 0,45 → 0,8) qui faisait claquer bras et
 *  torse en 1 à 2 images, torsion du torse réduite. */
const courirDoux = (t: number, vitesse = 2.0): Angles4 => {
	const ph = t * vitesse * Math.PI * 2 * 1.5, dur = (x: number) => Math.sign(x) * Math.pow(Math.abs(x), 0.8), pos = (x: number) => Math.max(0, x);
	const jambe = (p: number): [number, number, number, number] => [-20 - 55 * dur(sin(p)), 12 + 56 * pos(sin(p + Math.PI / 6)), 0, 2];
	const sv = dur(sin(ph)), bras = (k: number): [number, number, number, number, number] => [2 + 60 * k, 8, 95 - 45 * pos(-k), 6, 4];
	return {jambeD: jambe(ph), jambeG: jambe(ph + Math.PI), brasD: bras(-sv), brasG: bras(sv), racine: [0, 10, 0], taille: [2, 0, 3 * sin(ph)], cou: [-10, -2 * sin(ph), 0]} as Angles4;
};
const courseLeo = (t: number, x: number, lacet: number, expr: string): AcT => P(LEO_ETE, "leo", [x, yBanc(x), 62.3], lacet, t, {expr: expr as never, a: courirDoux(t, 1.6), parties: VIF.marche as Partie[]});
/** Passants sur les ponts bricolés (13a) et une famille d'hiver qui découvre le sable. */
const Passants: React.FC<{t: number}> = ({t}) => {
	const lst = useMemo(() => pontsVilleListe(0.5).filter((b) => b.z > 6 && b.z < 62 && [0, 1, 2, 7].includes(b.t)).slice(0, 8), []);
	return <>{lst.map((b, i) => {
		const sp = 2.0 + (i % 3) * 0.6, dir = i % 2 ? 1 : -1, x = ((((i * 7) % 34) + dir * sp * t) % 34 + 34) % 34 - 17;
		return <Ac key={i} {...P(i % 2 ? figurantEte(30 + i) : figurantHiverPont(30 + i), `pp${i}`, [x, b.y + 0.1, b.z + (i % 2 ? 0.3 : -0.3)], dir * 90, t, {expr: "sourire", ...marche(t, sp, i * 0.37)})} />;
	})}
		{[0, 1].map((i) => <Ac key={`f${i}`} {...P(figurantHiverPont(41 + i, {enfant: i === 1}), `fam${i}`, [16.0 + i * 1.4, 0, lst[0].z + 1.0 - i * 0.6], i ? 160 : 200, t, {expr: "surpris"})} />)}</>;
};
/** Étreinte de maman et mamie (v3) : maman à +x, mamie à −x et un peu devant (`dz`), tournées de `phi`° l'une vers l'autre, penchées à la
 *  taille (`L`°) et tête inclinée (`R`°) : les torses se touchent sans se traverser, joues au contact, bras intérieurs dans le dos (réglages
 *  cherchés par outils/design_pont_p2.ts, vérifiés par outils/controle_pont_p2.ts). En v2, côte à côte à 1,4 d'écart : torses mêlés. */
const COUPLE = {cx: -20.0, z: 32, d: 3.0, dz: 0.4, phi: 25, L: 22, R: 28, bi: [-40, -25, 40] as number[]};
type ReglageCouple = typeof COUPLE;
const coupleActeurs = (t: number, larmes: number, joie: number, bal = 0, o: Partial<ReglageCouple> = {}) => {
	const {cx, z, d, dz, phi, L: Lp, R, bi} = {...COUPLE, ...o}, ex = joie ? "joie" : "sourire", BI = [bi[0], bi[1], bi[2], 0, 0];
	const s = bal * 3 * sin(t * 1.6), rs = rad(s);                 // balancement : le couple tourne d'un bloc autour de son centre (le contact tient)
	const rot = (x: number, zz: number): V3 => [cx + (x - cx) * cos(rs) + (zz - z) * sin(rs), 0, z - (x - cx) * sin(rs) + (zz - z) * cos(rs)];
	const mam: Tenue4 = {...MAMAN_SANS, extraTete: <><Larmes t={t} k={larmes} ecart={0.3} /></>};
	const mie: Tenue4 = {...MAMIE_HIVER, extraTete: <>{MAMIE_HIVER.extraTete}<Larmes t={t} k={larmes} ecart={0.3} /></>};
	const souffle = (g: number) => 1.2 * sin(t * 1.7 + g);
	const A = P(mam, "maman", rot(cx + d / 2, z - dz / 2), -phi + s, t, {expr: ex as never, parties: ["epaules"] as Partie[], vif: 1.0, a: {taille: [souffle(0), Lp, 0], cou: [0, 0, R], brasD: BI, brasG: [6, 6, 12, 0, 4]} as Angles4});
	const B = P(mie, "mamie", rot(cx - d / 2, z + dz / 2), phi + s, t, {expr: ex as never, parties: ["epaules"] as Partie[], vif: 1.0, a: {taille: [souffle(1.3), -Lp, 0], cou: [0, 0, -R], brasG: BI, brasD: [6, 6, 12, 0, 4]} as Angles4});
	const cou = (q: AcT): V3 => {const v = new THREE.Vector3(0, -0.6, 0).applyMatrix4(squelette4(finalAc(q, humeurPlan(t))).tete); return [v.x, v.y, v.z];};
	return {A, B, cous: [cou(B), cou(A)] as [V3, V3], devant: [sin(rs), 0, cos(rs)] as V3};
};
const Couple: React.FC<{t: number; roule?: number; larmes: number; joie: number; bal?: number}> = ({t, larmes, joie, bal = 0}) => {
	const {A, B, cous, devant} = coupleActeurs(t, larmes, joie, bal);
	return <><Ac {...A} /><Ac {...B} /><EcharpeNoueeCous a={cous[0]} b={cous[1]} devant={devant} k={0.975} rho={0.86} /></>;
};
/** Bout d'écharpe déchirée (5c) : une dizaine de fils fins, rouges et blancs, qui pendent et dérivent depuis le bord (`sd` = sens vers l'extérieur de la moitié), `u` 0…1 = ampleur. */
const FilsDechires: React.FC<{p: V3; sd: number; u: number}> = ({p, sd, u}) => (
	<>{Array.from({length: 11}, (_, i) => {
		const z = 0.4 + (i - 5) * 0.012, y0 = p[1] + 0.26 - 0.05 * ((i * 7) % 5), long = (0.16 + 0.09 * ((i * 5) % 6)) * (0.3 + 0.7 * u), dx = sd * (0.04 + 0.025 * (i % 4)) * u;
		return <Ruban key={i} a={[p[0] - sd * 0.05 + sd * (i % 3) * 0.015, y0 - 0.06 * i * 0.2, z]} b={[p[0] + dx, y0 - long - 0.04 * i, z]} sag={0.01} larg={0.04} />;
	})}</>
);
// ---------------------------------------------------------------- les plans
const PLANS: Plan[] = [
	// ======================================== ligne 0 : « Dans cette ville, il neige… qu'une fois. » l'image choc, la carte postale de nuit
	{n: "1a", t: 0, vue: {de: [3, 46, 78], vers: [0, 3, -34], a: [3, 35, 66], aVers: [0, 3.4, -30], fov: 46, flou: 0}, lum: "nuitPont", ecl: NUIT_CLAIRE, lieu: {nuit: true, neigeTaille: 0.45, neigeProche: 0, rideau2: false, neigeLarge: true, p2: {luciolesPlus: true, halosPont: true}}, sujet: null, kf: lineaire, st: 1560,
		jeu: ({t}) => <>
			<Ac {...P(MAMAN_NUIT, "m1a", [-2.9, YB(-2.9), 0], 80, t, {taille: 2.0, expr: "neutre"})} />
			<Ac {...P(LEO_P3, "l1a", [2.9, YB(2.9), 0], -80, t, {taille: 2.0, expr: "neutre"})} /></>},
	{n: "1b", t: M(0, "Et") - 0.05, vue: {de: [9.6, 9.3, 4.8], vers: [0.2, 8.0, -0.6], a: [8.8, 8.9, 5.8], aVers: [0.1, 8.0, -0.6], fov: 38, flou: 0}, lum: "nuitProche", lieu: {nuit: true, echarpe: false}, sujet: [0.6, 8.3, -0.6], rayon: 5,
		jeu: ({t}) => {
			const th = 80, f: V3 = [sin(rad(th)), 0, cos(rad(th))], dr: V3 = [-cos(rad(th)), 0, sin(rad(th))], C: V3 = [MAM_N[0] + f[0] * 0.95, MAM_N[1] + 2.75, MAM_N[2] + f[2] * 0.95];
			const pG = new THREE.Vector3(C[0] - dr[0] * 0.5, C[1], C[2] - dr[2] * 0.5), pD = new THREE.Vector3(C[0] + dr[0] * 0.5, C[1] - 0.05, C[2] + dr[2] * 0.5);
			const m = tendre(tendre(P(MAMAN_NUIT, "m1b", MAM_N, th, t, {expr: "neutre", a: {brasD: [30, 10, 60, 0, 0], brasG: [30, -10, 60, 0, 0]}}), 1, pG), -1, pD);
			return <><Ac {...m} /><Ruban a={[pG.x - dr[0] * 0.35, pG.y + 0.05, pG.z - dr[2] * 0.35]} b={[pD.x + dr[0] * 0.65, pD.y - 0.25, pD.z + dr[2] * 0.65]} sag={0.12} larg={0.5} brule />
				<Ac {...leoNuit(t, 3.2, -54, {pos: [2.4, YB(2.4), -1.9], qui: "narr", expr: "sourire"})} /></>;
		}},
	// ======================================== ligne 1 : maman « Je suis née de l'autre côté, Léo. Dans la neige. »
	{n: "2a", t: L(1) - 0.05, vue: gros(hd(MAMAN_NUIT, MAM_N, 0.15), 45, 8.4, {fov: 28, pas: 1.5, dy: 0.1, flou: 3}), lum: "nuitProche", sujet: hd(MAMAN_NUIT, MAM_N), rayon: 3, lieu: {nuit: true, echarpe: false, neigeProche: 700, lanternes: 0.5},
		st: 1500, jeu: ({t}) => {
			const e = lis(k01(t, M(1, "neige") - 0.25, M(1, "neige") + 0.3));
			return <Ac {...mamanNuit(t, 45, {qui: "mere", expr: "sourire", a: {brasD: [64, 14, 96, 0, 0], cou: [0, -34 * e, 3 * e]}})} />;
		}},
	{n: "2b", t: M(1, "Dans") - 0.06, vue: gros(hd(LEO_P3, [2.4, YB(2.4), 0.4], 0.1), -70, 7.2, {fov: 30, pas: 0.6, dy: 0.2, flou: 3}), lum: "nuitProche", sujet: hd(LEO_P3, [2.4, YB(2.4), 0.4]), rayon: 3, lieu: {nuit: true, echarpe: false},
		st: 1500, jeu: ({t}) => <Ac {...leoNuit(t, 2.4, -70, {expr: [[0, "surpris"], [M(1, "neige") - 0.1, "triste"]] as never})} />},
	// ======================================== ligne 2 : (sépia) « À douze ans, à la rivière étroite… des cerises. »
	{n: "3a", t: L(2) - 0.05, vue: {de: [0.55, 9.6, 84], vers: [0.55, 2.0, 62], a: [0.55, 9.2, 81], aVers: [0.55, 2.0, 62], fov: 58, flou: 0}, lum: "etroit", sujet: [0, 4, 62], rayon: 14, lieu: {neigeProche: 1500},
		jeu: ({t}) => <>
			<Ac {...P(MAMAN_12, "maman12", LOU_E, 90, t, {expr: "sourire", a: {brasD: mixA(REST_B, [150 + 10 * sin(t * 8), 22, 24, 0, 0], env(t, L(2) + 0.6, L(2) + 0.9, L(2) + 2.0, L(2) + 2.3))}})} />
			<Ac {...P(PAPA_12, "papa12", LEO_E, -90, t, {expr: "joie", a: {brasG: mixA(REST_B, [30, 20, 60, 0, 0], env(t, L(2) + 1.0, L(2) + 1.3, M(2, "Il") - 0.1, M(2, "Il")))}, objetD: <PaireCerises p={[0, -1.1, 0.05]} s={2.2} />})} /></>},
	{n: "3b", t: M(2, "Il") - 0.1, vue: {de: [0.55, 9.6, 84], vers: [0.55, 2.0, 62], a: [0.55, 9.2, 81], aVers: [0.55, 2.0, 62], fov: 58, flou: 0}, lum: "etroit", sujet: [0, 4.4, 62], rayon: 14, lieu: {neigeProche: 800},
		jeu: ({t}) => {
			const f = vol(t, T_LC, T_CC, PALME_LC, CATCH2, 1.8), c = mamanAttrape(t);
			return <><Ac {...papaLance(t)} /><Ac {...c.m} />
				{t >= T_LC && t < T_CC && <PaireCerises p={f.p} rx={90 + 500 * f.u} ry={30 + 300 * f.u} s={2.4} />}
				{c.cerises && <PaireCerises p={c.cerises} rx={0} s={0.8} />}</>;
		}},
	{n: "3c", t: T_CC - 0.04, vue: gros([LOU_E[0] + 0.6, LOU_E[1] + 3.0, LOU_E[2]], 55, 11.0, {fov: 34, pas: 0.8, dy: 1.0, flou: 3}), lum: "etroit", sujet: [LOU_E[0], 4.0, LOU_E[2]], rayon: 3, lieu: {neigeProche: 1800},
		st: 1500, jeu: ({t}) => {const c = mamanAttrape(t); return <><Ac {...c.m} />{c.cerises && <PaireCerises p={[c.cerises[0], c.cerises[1] - 0.1, c.cerises[2]]} s={0.8} />}</>;}},
	// ======================================== ligne 3 : « Le garçon aux cerises, c'était papa. »
	{n: "4a", t: L(3) - 0.05, vue: gros(hd(PAPA_12, LEO_E), -50, 7.0, {fov: 30, pas: 0.8, dy: 0.2}), lum: "etroit", sujet: hd(PAPA_12, LEO_E), rayon: 3, st: 1500,
		jeu: ({t}) => <Ac {...P(PAPA_12, "papa12", LEO_E, -50, t, {expr: [[0, "sourire"], [0.35, J]] as never, a: rireDoux(t), objetG: PANIER})} />},
	{n: "4b", t: T_PAPA + 0.0, vue: gros(hd(PAPA, [35.2, 0, 76], 0.0), -62, 10.5, {fov: 32, pas: 0.6, dy: 1.6, vy: -1.1}), lum: "ete", sujet: hd(PAPA, [35.2, 0, 76]), rayon: 3, st: 1500,
		jeu: ({t}) => <><Ac {...P({...PAPA, coiffure: "pics"}, "papa", [35.2, 0, 76], -90, t, {expr: J, a: rireDoux(t)})} /><group position={[TABLE_LEO[0], TABLE_LEO[1] + 0.2, TABLE_LEO[2]]}><PanierCerises n={18} s={1.3} /></group></>},
	// ======================================== ligne 4 : (sépia) « À dix-huit ans, elle a traversé… le bout a brûlé. »
	{n: "5a", t: L(4) - 0.05, vue: {de: [7.5, 10.4, 9.0], vers: [-4.5, 6.9, 0.4], a: [7.5, 10.4, 9.0], aVers: [-3.4, 6.9, 0.4], fov: 40, flou: 0}, lum: "ete", ecl: {face: {c: "#fff0e0", i: 5.4, az: 0, el: 8}} as Partial<Eclairage4Props>, sujet: [-4, 5, 0.4], rayon: 6, lieu: {echarpe: false, neigeProche: 400, p2: {sansLanternes: true}}, kf: lineaire,
		jeu: ({t}) => {
			const t0 = L(4), dur = M(4, "retenait") - 0.1 - t0, x = mx(-11, 0.2, k01(t, t0, t0 + dur)), v = 11.2 / dur;
			return <Ac {...P(MAMAN_18, "maman18", [x, YB(x), 0.4], 90, t, {expr: "determine", ...marche(t, v), objetD: <group><Valise p={[0, -1.35, 0]} s={0.9} ry={90} /></group>})} />;
		}},
	{n: "5b", t: M(4, "retenait") - 0.35, vue: {de: [7.5, 15.5, 22], vers: [7.5, 5.0, 0.4], a: [7.5, 15, 20.5], aVers: [7.5, 4.9, 0.4], fov: 31, flou: 0}, lum: "ete", sujet: [7.5, 5.2, 0.4], rayon: 6, lieu: {echarpe: false, p2: {sansLanternes: true}},
		jeu: ({t}) => {
			const t0 = M(4, "retenait") - 0.35, tr = M(4, "déchirée") + 0.02, ta = lis(k01(t, t0, tr)), xm = mx(8.6, 9.5, ta), xe = 5.3;
			const B: V3 = [xe + 1.15, YB(xe) + 2.5, 0.4], A: V3 = [xm - 0.8, YB(xm) + 2.5, 0.4];
			const tire = P(MAMAN_18_COURT, "maman18", [xm, YB(xm), 0.4], 90, t, {expr: "determine", a: {taille: [6 * ta, 0, 0], cou: [-4, 0, 0]}});
			const mamie = tendre(tendre(P(MAMIE_45, "mamie45", [xe, YB(xe), 0.4], 90, t, {expr: "determine", a: {taille: [-14 * ta, 0, 0], cou: [6, 0, 0]}}), 1, new THREE.Vector3(B[0], B[1], B[2] - 0.2)), -1, new THREE.Vector3(B[0], B[1], B[2] + 0.2));
			return <><Ac {...tire} /><Ac {...mamie} />{t < tr && <Ruban a={[xm - 0.45, B[1], 0.4]} b={B} sag={0.03} larg={0.6} />}</>;
		}},
	{n: "5c", t: M(4, "déchirée") - 0.12, vue: {de: [7.95, 7.5, 4.5], vers: [7.95, 6.55, 0.4], a: [7.95, 7.4, 4.1], aVers: [7.95, 6.5, 0.4], fov: 56, flou: 1}, lum: "ete", sujet: [7.9, 6.0, 0.4], rayon: 4, lieu: {echarpe: false, p2: {sansLanternes: true}},
		jeu: ({t}) => {
			const tr = M(4, "déchirée") + 0.02, u = lis(k01(t, tr, tr + 0.7)), xm = 9.5 + 0.9 * u, xe = 5.3, xT = 7.85;
			const A: V3 = [xm - 0.45, YB(xm) + 3.0, 0.4], B: V3 = [xe + 1.15, YB(xe) + 3.0, 0.4];
			const yT = mx(B[1], A[1], (xT - B[0]) / (A[0] - B[0])), gap = 1.25 * u, drop = 0.75 * u;
			const bout = (x: number, sd: number) => ({p: [x, yT - drop, 0.4] as V3, sd});
			const g1 = bout(xT - gap / 2, -1), g2 = bout(xT + gap / 2, 1), tens = 0.025 * (1 - u);
			return <>
				<Ac {...P(MAMAN_18_COURT, "maman18", [xm, YB(xm), 0.4], 90, t, {expr: t < tr ? "determine" : "surpris", a: {taille: [8 - 6 * u, 0, 0]}})} />
				<Ac {...tendre(tendre(P(MAMIE_45, "mamie45", [xe, YB(xe), 0.4], 90, t, {expr: t < tr ? "determine" : "choque", a: {taille: [-6 + 12 * u, 0, 0]}}), 1, new THREE.Vector3(B[0], B[1] - 0.2 * u, B[2] - 0.2)), -1, new THREE.Vector3(B[0], B[1] - 0.2 * u, B[2] + 0.2))} />
				{t < tr ? <Ruban a={A} b={B} sag={tens} larg={0.55} /> : <>
					<Ruban a={A} b={g2.p} sag={0.04} larg={0.55} /><Ruban a={B} b={g1.p} sag={0.04} larg={0.55} />
					<FilsDechires p={g1.p} sd={-1} u={u} /><FilsDechires p={g2.p} sd={1} u={u} /></>}</>;
		}},
	{n: "5d", t: M(4, "brûlé") - 0.35, vue: {de: [4.3, 5.0, 1.2], vers: [9.6, 5.0, 0.4], a: [5.0, 5.0, 1.1], aVers: [9.6, 4.95, 0.4], fov: 30, flou: 4}, lum: "ete", sujet: null, lieu: {echarpe: false, p2: {sansLanternes: true}},
		jeu: ({t}) => {
			const k = k01(t, M(4, "brûlé") - 0.3, M(4, "brûlé") + 0.9), L = 1.75, h = 0.22 + 0.5 * k, em = 0.05 + 0.025 * Math.abs(sin(t * 9));
			const noir = new THREE.Color("#2a201a"), braise = new THREE.Color(9, 3.6, 0.6);
			return <>
				<group position={[9.6, 6.75, 0.4]} rotation={[0, rad(-90), 0]}>
					<Ruban a={[0, 0, 0]} b={[0, -L, 0.02 * sin(t * 2)]} sag={0.0} larg={0.58} brule />
					{Array.from({length: 7}, (_, i) => {
						const hh = h * (0.75 + 0.5 * ((i * 5) % 7) / 6), w = 0.58 / 7;
						return <group key={i} position={[-0.29 + w * (i + 0.5), -L, 0]}>
							<mesh position={[0, hh / 2 + 0.02, 0.05]}><boxGeometry args={[w * 0.98, hh, 0.02]} /><meshBasicMaterial color={noir} /></mesh>
							<mesh position={[0, hh + 0.02, 0.065]}><boxGeometry args={[w * 0.98, 0.1 + 0.04 * ((i * 3) % 3), 0.02]} /><meshBasicMaterial color={braise} toneMapped={false} /></mesh>
							<mesh position={[0, hh + 0.07, 0.075]}><sphereGeometry args={[em * (0.8 + 0.2 * (i % 2)), 8, 6]} /><meshBasicMaterial color={braise} toneMapped={false} /></mesh></group>;
					})}
				</group>
				{Array.from({length: 7}, (_, i) => {const u = (t * 0.55 + i / 7) % 1; return <mesh key={i} position={[9.45, 6.75 - L + h + 0.15 + u * 1.3, 0.5 + 0.13 * sin(t * 1.7 + i * 2) + 0.1 * u]} scale={0.07 + 0.2 * u}><sphereGeometry args={[1, 8, 6]} /><meshBasicMaterial color="#2c2824" transparent opacity={0.55 * (1 - u) * (0.5 + k)} depthWrite={false} /></mesh>;})}</>;
		}},
	// ======================================== ligne 5 : « Depuis, sa mère accroche sa moitié au pont. Et maman porte la sienne. Même à quarante degrés. »
	{n: "6a", t: L(5) - 0.05, vue: {de: [6.4, 8.9, 10.2], vers: [-0.4, 7.2, 2.0], a: [5.6, 8.8, 9.6], aVers: [-0.4, 7.3, 2.0], fov: 36, flou: 0}, lum: "crepuscule", ecl: CREP, sujet: [0.4, 5.3, 2.2], rayon: 6, lieu: {echarpe: false, crep: true, lampes: 0.5, p2: {sansLanternes: true}},
		jeu: ({t}) => {
			const k = lis(k01(t, L(5) + 0.4, M(5, "accroche") + 0.8)), osc = 0.1 * sin(t * 7);
			const base = P(MAMIE_45, "mamie45", [-0.6, YB(-0.6), 1.9], 52, t, {expr: "determine", a: {cou: [-6, 0, 0], taille: [4, 0, 0]}});
			const g = tendre(tendre(base, 1, new THREE.Vector3(T_ECH[0] - 0.4, T_ECH[1] - 0.2 + osc, T_ECH[2] - 0.45)), -1, new THREE.Vector3(T_ECH[0] + 0.2, T_ECH[1] - 0.2 - osc, T_ECH[2] - 0.45));
			return <><Ac {...g} /><group position={[T_ECH[0], T_ECH[1], T_ECH[2]]} scale={1.35}><EcharpePendue t={t} long={1.25 * k} vent={0.3} /></group></>;
		}},
	{n: "6a2", t: T_S2 + 0.2, vue: {de: [3.5, 5.6, 9.0], vers: [0.9, 4.8, 3.3], a: [2.2, 5.0, 6.6], aVers: [0.9, 4.7, 3.4], fov: 38, flou: 0}, lum: "ete", sujet: null, lieu: {p2: {sansLanternes: true}}, jeu: () => null},
	{n: "6b", t: M(5, "maman") - 0.08, vue: gros([MAMAN_P[0], 4.1, MAMAN_P[2]], -90, 6.4, {fov: 34, flou: 3, pas: 0.6, dy: 0.2}), lum: "ete", sujet: hd(MAMAN_ETE, MAMAN_P), rayon: 3, lieu: {parasols: false}, st: 1500,
		jeu: ({t}) => <Ac {...maman(t, 0.3, {expr: "gene", a: {brasD: mixA(REST_B, [100, -4, 104, 0, 0], env(t, M(5, "porte") - 0.1, M(5, "porte") + 0.4, 99, 100)), cou: [0, 0, 0]}})} />},
	{n: "6c", t: M(5, "quarante") - 0.12, vue: {de: [11.5, 4.7, -10.4], vers: [25.0, 4.3, -10.4], a: [12.0, 4.7, -10.4], aVers: [25.0, 4.3, -10.4], fov: 36, flou: 1}, lum: "ete", sujet: [25.4, 4.6, -9.9], rayon: 5, lieu: {parasols: false},
		jeu: ({t}) => {
			const t0 = M(5, "quarante") - 0.12, T = mx(30, 40, lis(k01(t, t0, M(5, "quarante") + 0.45))), yL = (v: number) => 3.6 + (0.5 - (440 - v * 7.2) / 512) * 2.4, yH = yL(40), yN = yL(T);
			return <>
				<group position={[PONT.thermometre[0], PONT.thermometre[1], PONT.thermometre[2]]} rotation={[0, rad(-90), 0]}>
					<mesh position={[0.18, (yH + yN) / 2, 0.046]}><planeGeometry args={[0.078, yH - yN + 0.01]} /><meshBasicMaterial color="#c8c8cc" /></mesh>
					{T < 39.5 && <mesh position={[0, 4.64, 0.046]}><planeGeometry args={[0.6, 0.2]} /><meshBasicMaterial color="#f4f0e6" /></mesh>}</group>
				<Ac {...P(mamanEte({t, sueur: true}), "maman", [25.8, 0, -9.9], -90, t, {expr: "gene", a: {brasD: [86 + 12 * sin(t * 9), 22, 92 + 14 * sin(t * 9), 0, 0], cou: [-6, 0, 0]}})} /></>;
		}},
	{n: "7a", t: L(6) - 0.06, vue: gros(hd(MAMAN_NUIT, MAM_N, 0.15), 45, 8.4, {fov: 28, pas: 1.8, dy: 0.1, flou: 3}), lum: "nuitProche", sujet: hd(MAMAN_NUIT, MAM_N), rayon: 3, lieu: {nuit: true, echarpe: false},
		st: 1500, jeu: ({t}) => {
			const e = lis(k01(t, M(6, "mère") - 0.3, M(6, "mère") + 0.2));
			return <><Ac {...mamanNuit(t, 45, {qui: "mere", extraTete: <>{MAMAN_NUIT.extraTete}<Larmes t={t} k={0.8 * k01(t, M(6, "ma") - 0.2, M(6, "mère") + 0.4)} ecart={0.3} /></>, expr: [[0, "triste"], [M(6, "ma") - 0.2, "malheureux"]] as never, a: {brasD: [64 + 2 * sin(t * 2.2), 14, 96, 0, 0], cou: [0, -24 * e, 0]}})} />
				<Lucioles t={t} boite={[1, 10, 5, 12, -4, 7]} n={80} taille={0.2} graine={9} /></>;
		}},
	// ======================================== ligne 7 : « Je suis rentré avec elle. Je n'ai pas dormi. J'ai regardé le pont toute la nuit. »
	{n: "8a", t: L(7) - 0.05, vue: {de: [7.5, 8.6, -0.4], vers: [29, 3.8, -0.6], a: [11, 8.3, 0.0], aVers: [33, 3.6, 0.6], fov: 42, flou: 0}, lum: "nuitPont", ecl: NUIT_CLAIRE, sujet: null, lieu: {nuit: true, echarpe: false, p2: {sansLanternes: true}}, kf: lineaire,
		jeu: ({t}) => {
			// v3 : sur la berge (le tablier entre les parapets est trop étroit pour deux corps côte à côte), maman un pas derrière Léo, à sa
			// gauche, la main droite POSÉE sur son épaule gauche (IK sur l'épaule de Léo, image par image) ; un vrai écart entre les corps.
			const pts: V3[] = [[27.0, 0.25, 0.9], [34, 0, 3.6], [41, 0, 7.4]], m = chemin(pts, 3.0 * (t - L(7)));
			const th = rad(m.lacet), dir = [sin(th), cos(th)], dr = [-cos(th), sin(th)];
			const l8 = P(LEO_P3, "l8", m.p, m.lacet, t, {expr: "triste", ...marche(t, 3.0)});
			const sl = squelette4(finalAc(l8, humeurPlan(t))), ep = sl.bras[0].epaule, tl = LEO_P3.taille ?? 1, tm = MAMAN_NUIT.taille ?? 1;
			const cible = new THREE.Vector3(ep.x - dr[0] * 0.05 - dir[0] * 0.05, ep.y + 0.12 * tl + 0.45 * tm, ep.z - dr[1] * 0.05 - dir[1] * 0.05);
			const pm: V3 = [m.p[0] - dir[0] * 1.7 - dr[0] * 3.9, m.p[1], m.p[2] - dir[1] * 1.7 - dr[1] * 3.9];
			const mk = marche(t, 3.0, 0.3);
			return <>
				<Ac {...tendre(P(MAMAN_NUIT, "m8", pm, m.lacet, t, {expr: "triste", ...mk, a: {...mk.a, brasD: [80, 20, 6, 0, 0]}}), -1, cible)} />
				<Ac {...l8} /></>;
		}},
	{n: "8b", t: M(7, "Je", 0, 1) - 0.05, vue: {de: [25.5, 4.6, 65.5], vers: [37.4, 3.0, 72], a: [27.5, 4.5, 67], aVers: [37.4, 3.05, 72], fov: 36, flou: 0}, lum: "nuitProche", ecl: {face: {c: "#ffe2c4", i: 4.6, az: 0, el: 12}} as Partial<Eclairage4Props>, sujet: [37.5, 4.4, 72], rayon: 4, lieu: {nuit: true, echarpe: false, p2: {fenetreLeo: true}},
		jeu: ({t}) => <Ac {...leoAlcove(t, {bend: 26, mode: "accoude", tRef: M(7, "Je", 0, 1), up: 12, o: {expr: "triste"}})} />},
	{n: "8c", t: M(7, "regardé") - 0.15, vue: {de: [36.3, 3.8, 74.0], vers: [2.5, 5.4, 2], a: [36.3, 3.9, 74.0], aVers: [2.5, 5.6, 2], fov: 24, flou: 0}, lum: "nuitPont", sujet: null, lieu: {nuit: true, echarpe: false, parasols: false, p2: {fenetreLeo: true}},
		eclF: (t) => {const k = k01(t, M(7, "regardé"), L(7, 1) + 1.5), c = new THREE.Color("#0a1230").lerp(new THREE.Color("#7a6a9a"), k * 0.8); return {ciel: "#" + c.getHexString()} as Partial<Eclairage4Props>;},
		jeu: () => null},
	// ======================================== ligne 8 : « Et j'ai compris… personne n'a jamais dit qu'il n'y avait qu'un seul pont. »
	{n: "9a", t: L(8) - 0.05, vue: {de: [31.5, 4.6, 66.5], vers: [38.0, 3.9, 72], a: [31, 4.6, 67.5], aVers: [38.0, 3.9, 72], fov: 36, flou: 3}, lum: "nuitProche", ecl: {face: {c: "#ffe2c4", i: 4.6, az: 0, el: 12}} as Partial<Eclairage4Props>, sujet: [37.5, 4.4, 72], rayon: 4, lieu: {nuit: true, echarpe: false, p2: {fenetreLeo: true}}, st: 1500,
		jeu: ({t}) => <Ac {...leoAlcove(t, {bend: 28, mode: "accoude", tRef: L(8), up: 20, o: {qui: "narr", expr: [[0, "neutre"], [M(8, "ne") - 0.1, "determine"]] as never}})} />},
	{n: "9b", t: M(8, "personne") - 0.12, vue: {de: [32.5, 4.8, 67.5], vers: [38.0, 4.2, 72], a: [18, 6.0, 58], aVers: [37.5, 4.4, 72], fov: 38, flou: 2}, lum: "nuitProche", ecl: {face: {c: "#ffe2c4", i: 4.6, az: 0, el: 12}} as Partial<Eclairage4Props>, sujet: [37.5, 4.4, 72], rayon: 4, lieu: {nuit: true, echarpe: false, p2: {fenetreLeo: true}}, kf: lineaire, st: 1500,
		jeu: ({t}) => {const u = lis(k01(t, M(8, "personne") - 0.12, M(8, "personne") + 0.22)); return <Ac {...leoAlcove(t, {bend: mx(28, 4, u), bendRef: 28, mode: "accoude", tRef: L(8), up: mx(20, 6, u), appuie: true, o: {qui: "narr", expr: [[0, "surpris"], [M(8, "personne") + 0.6, "determine"]] as never}})} />;}},
	// ======================================== ligne 9 : « Le lendemain, avec Lou… Chacun de son côté. On s'est rejoints au milieu. »
	{n: "10a", t: L(9) - 0.05, vue: {de: [0.55, 9.8, 89], vers: [0.55, 2.0, 62], a: [0.55, 9.4, 85.5], aVers: [0.55, 2.0, 62], fov: 56, flou: 0}, lum: "etroit", sujet: [0, 4, 62], rayon: 14, lieu: {neigeProche: 1200},
		jeu: ({t}) => <>
			<Ac {...P(LOU, "lou", [LOU_E[0] - 0.4, LOU_E[1], LOU_E[2]], 90, t, {expr: "sourire", ...marche(t, 1.5), objetD: <Planche long={3.0} p={[0, -0.9, 0.2]} rz={90} />})} />
			<Ac {...P(LEO_ETE, "leo", [LEO_E[0] + 0.4, LEO_E[1], LEO_E[2]], -90, t, {expr: "sourire", qui: "narr", ...marche(t, 1.5, 0.5), objetD: <Planche long={3.0} p={[0, -0.9, 0.2]} rz={90} c="#e8c43a" />})} /></>},
	{n: "10b", t: M(9, "Des") - 0.05, vue: {de: [4.8, 3.9, 67.0], vers: [6.8, 1.7, 62.2], a: [5.0, 3.7, 66.6], aVers: [6.8, 1.7, 62.2], fov: 44, flou: 2}, lum: "etroit", sujet: null, lieu: {neigeProche: 600},
		jeu: ({t}) => <group position={[5.9, 0.95, 62.2]} rotation={[0, 0.2, 0]}><MarteauClou t={t} t0={M(9, "Des")} /></group>},
	{n: "10c", t: M(9, "ficelle") - 0.1, vue: gros([LOU_P[0] + 1.0, LOU_P[1] + 2.9, LOU_P[2] + 0.5], 70, 9.2, {fov: 34, pas: 0.7, dy: 0.2, flou: 3}), lum: "hiver", sujet: [LOU_P[0] + 0.9, 3.4, LOU_P[2] + 0.4], rayon: 3, lieu: {neigeProche: 1800}, st: 1500,
		jeu: ({t}) => {
			const K = new THREE.Vector3(LOU_P[0] + 1.3, 2.5, LOU_P[2] + 0.6), o = 0.14 * sin(t * 9);
			const g = tendre(tendre(P(LOU, "lou", LOU_P, 40, t, {expr: "malice", a: {cou: [10, 0, 0], taille: [3, 0, 0]}}), 1, K.clone().add(new THREE.Vector3(0.0, o, -0.2))), -1, K.clone().add(new THREE.Vector3(0.0, -o, 0.2)));
			return <><Ac {...g} /><mesh position={[K.x + 0.25, 1.5, K.z]} castShadow><cylinderGeometry args={[0.12, 0.15, 3.0, 8]} /><meshStandardMaterial color="#8a6a48" roughness={0.9} /></mesh>
				{[0, 1, 2].map((i) => <mesh key={i} position={[K.x + 0.25, K.y - 0.12 * i, K.z]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.2, 0.07, 6, 14]} /><meshStandardMaterial color="#e0262a" roughness={0.7} /></mesh>)}
				<mesh position={[K.x + 0.25, 1.2, K.z + 0.9]} rotation={[0.8, 0, 0]}><cylinderGeometry args={[0.06, 0.06, 2.6, 6]} /><meshStandardMaterial color="#e0262a" roughness={0.7} /></mesh></>;
		}},
	{n: "10d", t: M(9, "porte") - 0.15, vue: {de: [12.0, 6.2, 76], vers: [15.5, 4.4, 59.8], a: [11.0, 6.0, 75], aVers: [14.5, 4.4, 59.8], fov: 46, flou: 0}, lum: "etroit", sujet: [13.5, 4.6, 59.8], rayon: 9, lieu: {neigeProche: 400},
		jeu: ({t}) => {
			const t0 = M(9, "porte") - 0.15, x = mx(17.6, 14.9, k01(t, t0, t0 + 0.95)), v = 3.0, z = 59.8;
			const bras = {brasD: [166, 10, 14, 0, 0], brasG: [166, -6, 14, 0, 0]} as Angles4;
			return <>
				<Ac {...P(PAPA, "papa", [x, 0, z], -75, t, {expr: J, ...marche(t, v), a: {...marche(t, v).a, ...bras}})} />
				<Ac {...P(LEO_ETE, "leo", [x + 5.0, 0, z], -90, t, {expr: "sourire", ...marche(t, v, 0.3), a: {...marche(t, v, 0.3).a, ...bras}})} />
				<group position={[x + 2.5, 4.75, z - 0.6]} rotation={[0, 0, rad(6)]}><PorteGarage long={7.4} larg={3.4} /></group></>;
		}},
	{n: "10e", t: M(9, "Chacun") - 0.1, vue: {de: [0.55, 9.8, 89], vers: [0.55, 2.0, 62], a: [0.55, 9.4, 85.5], aVers: [0.55, 2.0, 62], fov: 56, flou: 0}, lum: "etroit", sujet: [0, 3.2, 62], rayon: 14,
		lieu: (t) => ({neigeProche: 900, p2: {pontBancal: mx(0.3, 0.8, k01(t, M(9, "Chacun") - 0.1, M(9, "On") + 0.2))}}),
		jeu: ({t}) => {
			const c = sin(t * 11);
			return <>
				<Ac {...P(LOU, "lou", [-4.4, 0.15, 62.2], 90, t, {expr: "sourire", a: {brasD: [60 + 46 * c, 8, 70 - 20 * c, 0, 0], taille: [6, 0, 0]}})} />
				<Ac {...P(LEO_ETE, "leo", [5.6, 0.62, 62.2], -90, t, {expr: "joie", qui: "narr", a: {brasD: [60 + 46 * sin(t * 11 + 1), 8, 70, 0, 0], taille: [6, 0, 0]}})} /></>;
		}},
	{n: "10f", t: M(9, "milieu") - 0.95, vue: {de: [0.3, 6.8, 77], vers: [0.3, 1.6, 62], a: [0.3, 6.5, 75.5], aVers: [0.3, 1.6, 62], fov: 46, flou: 0}, lum: "etroit", sujet: [0.3, 2.2, 62], rayon: 3, lieu: {neigeProche: 700, p2: {pontBancal: 1}},
		jeu: ({t}) => {
			const J0 = new THREE.Vector3(0.3, 1.25, 62.2), o = 0.04 * sin(t * 8), ap = lis(k01(t, M(9, "milieu") - 0.6, M(9, "milieu") + 0.1));
			const l = tendre(tendre(P(LEO_ETE, "leo", [2.3, 0.8, 62.2], -62, t, {expr: "determine", a: pose("aGenoux", t)}), 1, J0.clone().add(new THREE.Vector3(mx(0.7, 0.14, ap), o, 0.12))), -1, J0.clone().add(new THREE.Vector3(mx(0.7, 0.14, ap), -o, -0.12)));
			const q = tendre(tendre(P(LOU, "lou", [-1.7, 0.5, 62.2], 62, t, {expr: "determine", a: pose("aGenoux", t, {phase: 0.4})}), 1, J0.clone().add(new THREE.Vector3(mx(-0.7, -0.14, ap), -o, 0.12))), -1, J0.clone().add(new THREE.Vector3(mx(-0.7, -0.14, ap), o, -0.12)));
			return <><Ac {...l} /><Ac {...q} /></>;
		}},
	// ======================================== ligne 10 : Lou « Il est un peu moche, ton pont. »
	{n: "11a", t: L(10) - 0.05, vue: {de: [9.6, 5.8, 67.8], vers: [-5.6, 3.8, 62.4], a: [9.0, 5.6, 67.0], aVers: [-5.6, 3.8, 62.4], fov: 40, flou: 0}, lum: "etroit", sujet: [-5.5, 3.6, 62.2], rayon: 8, lieu: {neigeProche: 1500, p2: {pontBancal: 1}},
		jeu: ({t}) => <Ac {...P(LOU, "lou", [-5.5, 0.15, 61.6], 80, t, {qui: "lou", expr: [[0, "malice"], [M(10, "pont") - 0.1, "sourire"]] as never, a: {...pose("brasCroises", t, {sol: false}), brasD: [6, -4, 82, 74, 0], brasG: [8, -4, 84, 74, 0]}})} />},
	{n: "11b", t: M(10, "pont") - 0.18, vue: gros(hd(LEO_ETE, LEO_P), -50, 7.0, {fov: 30, pas: 0.8, dy: 0.2}), lum: "etroit", sujet: hd(LEO_ETE, LEO_P), rayon: 3, st: 1500, lieu: {p2: {pontBancal: 1}},
		jeu: ({t}) => <Ac {...P(LEO_ETE, "leo", LEO_P, -50, t, {expr: "gene", a: {cou: [3, 0, -6], taille: [-2, 0, 0], brasD: [10, 8, 20, 0, 0]}})} />},
	// ======================================== ligne 11 : « J'ai traversé. Et je suis revenu. Ça marchait. » (montage rapide)
	{n: "12a", t: L(11) - 0.05, vue: {de: [9, 8.0, 74], vers: [5, 2.6, 62], a: [-1, 8.0, 74], aVers: [-4, 2.6, 62], fov: 46, flou: 0}, lum: "etroit", sujet: [0, 3.4, 62], rayon: 12, lieu: {neigeProche: 1200, p2: {pontBancal: 1}}, kf: lineaire,
		jeu: ({t}) => {const x = mx(7.7, -5.2, lis(k01(t, L(11) - 0.05, 45.85))); return <Ac {...courseLeo(t, x, -90, "determine")} />;}},
	{n: "12b", t: 45.85, vue: {de: [0.8, 2.8, 77.5], vers: [-10.8, 2.4, 61.0], a: [-0.4, 2.7, 75.0], aVers: [-10.8, 2.3, 61.0], fov: 46, flou: 0}, lum: "hiver", sujet: [-9.5, 3.0, 61.0], rayon: 6, lieu: {neigeProche: 2500, p2: {pontBancal: 1}}, st: 1500,
		jeu: ({t}) => {
			const t0 = 45.85, k = Math.max(0.02, lis(k01(t, t0, t0 + 0.4))), th = 34, f: V3 = [sin(rad(th)), 0, cos(rad(th))], dr: V3 = [-cos(rad(th)), 0, sin(rad(th))], L0: V3 = [-8.3, 0.15, 62.2];
			const flocons = <>{[0, 1, 2, 3, 4, 5, 6].map((i) => <mesh key={i} position={[-0.38 + 0.13 * i, 0.58 + 0.03 * ((i * 3) % 3), 0.05 + 0.18 * ((i * 5) % 4) - 0.25]} scale={[1, 0.6, 1]}><sphereGeometry args={[0.06 + 0.02 * (i % 3), 8, 6]} /><meshBasicMaterial color="#ffffff" /></mesh>)}</>;
			const leo: Tenue4 = {...LEO_ETE, extraTete: <>{LEO_ETE.extraTete}{flocons}</>};
			const base = P(leo, "leo", L0, th, t, {expr: [[0, "choque"], [t0 + 0.25, "surpris"], [t0 + 0.55, J]] as never, a: {...pose("unGenou", t, {force: k}), cou: [-24 * k, 0, 0], taille: [8 * k, 0, 0], brasG: [34, 62 * k, 18, 0, 0], brasD: [60 * k, 8, 20, 0, 0]}});
			const cible = new THREE.Vector3(L0[0] + f[0] * 1.0 + dr[0] * 0.5, 0.42, L0[2] + f[2] * 1.0 + dr[2] * 0.5);
			return <><Ac {...tendre(base, -1, cible)} />
				<Ac {...P(LOU, "lou", [-12.6, 0.1, 61.3], 30, t, {expr: "joie", a: rireDoux(t + 0.3)})} /></>;
		}},
	{n: "12c", t: 46.3, vue: {de: [-3, 9.0, 82], vers: [-3.5, 2.4, 62], a: [3.5, 9.0, 82], aVers: [4.5, 2.4, 62], fov: 50, flou: 0}, lum: "etroit", sujet: [2, 3.4, 62], rayon: 12, lieu: {neigeProche: 900, p2: {pontBancal: 1}}, kf: lineaire,
		jeu: ({t}) => {const x = mx(-5.2, 7.7, lis(k01(t, 46.3, 46.85))); return <Ac {...courseLeo(t, x, 90, "joie")} />;}},
	{n: "12d", t: 46.85, vue: {de: [0.0, 12.5, 92], vers: [0.0, 2.0, 62], a: [0.0, 12.0, 89], aVers: [0.0, 2.0, 62], fov: 64, flou: 0}, lum: "etroit", sujet: [6, 4, 62], rayon: 12, lieu: {neigeProche: 1500, p2: {pontBancal: 1}},
		jeu: ({t}) => {
			const t0 = 46.85, up = env(t, t0 + 0.05, t0 + 0.3, t0 + 0.9, t0 + 1.1);
			return <>
				<Ac {...P(LEO_ETE, "leo", [LEO_P[0], LEO_P[1] + 0.8 * sin((t - t0) * 6) ** 2 * up, LEO_P[2]], -35, t, {expr: J, qui: "narr", a: {brasD: [168, 10, 8, 0, 0], brasG: [168, 10, 8, 0, 0], jambeD: [-12 * up, 0, 0, 0], jambeG: [-12 * up, 0, 0, 0]}})} />
				<Ac {...P(LOU, "lou", LOU_P, 90, t, {expr: J, a: {brasD: [68 + 12 * sin(t * 12), 14, 100, 0, 0], brasG: [68 - 12 * sin(t * 12), -14, 100, 0, 0]}})} /></>;
		}},
	// ======================================== ligne 12 : « Deux jours plus tard, toute la ville construisait des ponts. Le boulanger… Le maire… »
	{n: "13a", t: L(12) - 0.05, vue: {de: [-6, 30, 62], vers: [0, 0, 8], a: [-3, 26, 54], aVers: [0, 0, 10], fov: 46, flou: 0}, lum: "ete", sujet: null, lieu: {parasols: false, neigeProche: 0, p2: {pontsVille: 0.5}}, kf: lineaire,
		jeu: ({t}) => <Passants t={t} />},
	{n: "13b", t: M(12, "boulanger") - 0.1, vue: {de: [5, 2.6, 37], vers: [-1, 5.0, 23.5], a: [4, 2.6, 35.5], aVers: [-1, 5.1, 23.5], fov: 40, flou: 1}, lum: "ete", sujet: [-1, 3.5, 23], rayon: 6, lieu: {parasols: false, p2: {pontsVille: 0.5}},
		jeu: ({t}) => {
			const e = env(t, M(12, "baguettes") - 0.25, M(12, "baguettes") + 0.2, M(12, "baguettes") + 1.4, M(12, "baguettes") + 1.9);
			return <Ac {...P(BOULANGER_ETE, "boulanger", [-1, 0.6, 24], 0, t, {expr: [[0, "malice"], [M(12, "baguettes"), J]] as never, qui: "narr", a: {brasD: mixA(REST_B, [96, -8, 118, 0, 0], e), cou: [-3 * e, 0, 0], taille: [3 * e, 0, 0]}, objetD: <Baguette p={[0, -0.1, 0.3]} long={2.4} r={0.2} rz={0.15} />})} />;
		}},
	{n: "13c", t: M(12, "payant") - 0.55, vue: {de: [1.5, 5.4, -28.2], vers: [11.0, 4.3, -31.2], a: [2.5, 5.3, -28.4], aVers: [11.0, 4.3, -31.2], fov: 54, flou: 1}, lum: "ete", sujet: [11.5, 4.2, -31.4], rayon: 6, lieu: {parasols: false, neigeProche: 0, p2: {pontsVille: 0.5}},
		jeu: ({t}) => {
			const e = env(t, M(12, "payant") - 0.2, M(12, "payant") + 0.2, M(12, "payant") + 1.5, M(12, "payant") + 1.9);
			return <>
				<Ac {...P(maireSki({skis: false, t}), "maire", [11.8, 0.47, -31.6], -80, t, {expr: "malice", a: {brasD: mixA(REST_B, [100, 6, 12, 0, 0], 0.4 + 0.6 * e), cou: [0, 0, 3]}})} />
				<Ac {...P(figurantHiverPont(31), "passant", [6.4, 0.47, -26.9], 90, t, {expr: [[0, "neutre"], [M(12, "payant") + 0.3, "gene"]] as never, a: {taille: [-3 * e, 0, 0], cou: [-6 * e, 0, 0]}})} /></>;
		}},
	// ======================================== ligne 13 : « Pour maman, j'en ai fait un en carton. Elle l'a regardé pendant une heure. »
	{n: "14a", t: L(13) - 0.05, vue: {de: [25.5, 8.5, 48.5], vers: [18.4, 3.0, 34], a: [24.5, 8.2, 47.5], aVers: [19.4, 3.0, 34], fov: 48, flou: 0}, lum: "ete", sujet: [19, 4, 35], rayon: 9, lieu: {parasols: false, p2: {pontCarton: true}},
		jeu: ({t}) => {
			const e = env(t, M(13, "carton") - 0.35, M(13, "carton") + 0.15, M(13, "carton") + 1.6, M(13, "carton") + 2.0);
			return <Ac {...P(LEO_ETE, "leo", [20.0, 0, 35.5], 18, t, {qui: "narr", expr: "joie", a: {brasD: mixA(REST_B, [44, 44, 12, 0, 0], 0.6 + 0.4 * e), brasG: mixA(REST_B, [44, 44, 12, 0, 0], 0.6 + 0.4 * e), cou: [0, 6 * e, 0]}})} />;
		}},
	{n: "14b", t: M(13, "Elle") - 0.1, vue: {de: [29, 8.0, 52], vers: [20.2, 3.6, 32], a: [28.2, 7.7, 51], aVers: [20.2, 3.6, 32], fov: 42, flou: 1}, lum: "ete", sujet: [20.8, 4.4, 32.6], rayon: 7, lieu: {parasols: false, p2: {pontCarton: true, degage: [30, 47, 12]}}, kf: lineaire,
		eclF: (t) => {const u = k01(t, M(13, "Elle") - 0.1, L(13, 1) + 0.3), c = new THREE.Color("#ffe0a8").lerp(new THREE.Color("#ff8a3a"), u); return {soleil: {c: "#" + c.getHexString(), i: 4.2 - 1.3 * u, dir: [40 + 45 * u, 62 - 50 * u, 20 - 14 * u], ombre: 40}} as Partial<Eclairage4Props>;},
		jeu: ({t}) => {
			const tb = M(13, "Elle") + 0.42 * (L(13, 1) - M(13, "Elle")), e = lis(k01(t, tb, tb + 0.4)) * (1 - lis(k01(t, tb + 1.0, tb + 1.4)));
			return <>
				<Ac {...P(mamanEte({t}), "maman", [20.4, 0, 32], -80, t, {expr: "neutre", a: {brasD: [14, 8, 20, 0, 0], cou: [-2, 0, 0]}})} />
				<Ac {...P(LEO_ETE, "leo", [24.0, 0, 34.2], 24, t, {expr: e > 0.3 ? "fermes" : [[0, "sourire"], [tb - 0.8, "soupir"]] as never, a: {...pose("assis", t, {sol: true}), brasD: mixA([34, 6, 46], [150, 20, 30], e), brasG: mixA([34, 6, 46], [150, 20, 30], e), cou: [6 + 10 * k01(t, tb - 0.6, tb - 0.2) - 24 * e, 0, 0]}})} /></>;
		}},
	// ======================================== ligne 14 : « Puis elle a traversé. De l'autre côté, une vieille dame l'attendait. Avec la moitié d'une écharpe. »
	{n: "15a", t: L(14) - 0.05, vue: {de: [-1.0, 6.0, 41], vers: [14.5, 3.8, 32], a: [-5, 5.8, 40], aVers: [4.0, 3.8, 32], fov: 38, flou: 0}, lum: "ete", sujet: [8, 4.4, 32], rayon: 10, lieu: {parasols: false, neigeProche: 700, p2: {pontCarton: true}},
		jeu: ({t}) => {
			const t0 = M(14, "traversé") - 0.35, x = mx(14.5, 2.0, k01(t, L(14) - 0.05, M(14, "vieille") - 0.15)), pli = 0.22 * Math.exp(-((x - 8) ** 2) / 14);
			return <Ac {...P(mamanEte({t}), "maman", [x, yCarton(x) - pli, 32], -90, t, {expr: "triste", ...marche(t, 4.6)})} />;
		}},
	{n: "15b", t: M(14, "vieille") - 0.15, vue: {de: [-10.0, 5.4, 35.7], vers: [-20.7, 3.9, 32.2], a: [-11.0, 5.2, 35.2], aVers: [-20.7, 3.9, 32.2], fov: 36, flou: 1}, lum: "hiver", sujet: [-20.8, 3.8, 32.2], rayon: 4, lieu: {neigeProche: 1800, p2: {pontCarton: true}}, st: 1640,
		jeu: ({t}) => {
			const th = 90, MP: V3 = [-21.3, 0, 32.2], C: V3 = [MP[0] + 0.95, MP[1] + 3.05, MP[2]], o = 0.03 * sin(t * 3);
			const pG = new THREE.Vector3(C[0], C[1] + o, C[2] - 0.5), pD = new THREE.Vector3(C[0], C[1] - o - 0.05, C[2] + 0.5);
			const g = tendre(tendre(P(MAMIE_HIVER, "mamie", MP, th, t, {expr: "emu", a: {cou: [-2, 0, 0], brasD: [30, 10, 60, 0, 0], brasG: [30, -10, 60, 0, 0]}}), 1, pG), -1, pD);
			return <><Ac {...g} /><Ruban a={[pG.x, pG.y + 0.05, pG.z - 0.7]} b={[pD.x + 0.1, pD.y - 0.2, pD.z + 0.75]} sag={0.12} larg={0.5} brule /></>;
		}},
	{n: "15c", t: M(14, "écharpe") - 0.3, vue: {de: [-23.5, 9.5, 43], vers: [-13.5, 3.6, 32], a: [-24.8, 9.5, 42.5], aVers: [-20.0, 3.6, 32], fov: 36, flou: 0}, lum: "hiver", sujet: [-17, 4, 32], rayon: 8, lieu: {neigeProche: 1500, p2: {pontCarton: true, degage: [-21, 40, 14]}}, kf: lineaire,
		jeu: ({t}) => {
			// v3 : maman court, descend du carton (petit saut, plus de pieds dans le carton), ralentit et se fond dans la pose de l'étreinte
			// de 16b (mêmes places, mêmes angles : `coupleActeurs`) ; mamie fait deux pas vers elle. Poses mélangées en continu (plus de bascule).
			const t0 = M(14, "écharpe") - 0.3, D = L(15) - 0.05 - t0, fin = coupleActeurs(t, 0, 1, 0);
			const u = k01(t, t0, t0 + D * 0.72), us = 1 - (1 - u) * (1 - u), h = lis(k01(t, t0 + D * 0.48, t0 + D * 0.86));
			const xA = mx(-8.5, (fin.A.pos as V3)[0], us), zA = mx(32, (fin.A.pos as V3)[2], us);
			const yA = xA > -16.8 ? yCarton(xA) : mx(yCarton(-16.8), 0, lis(k01(-xA, 16.8, 18.8)));
			const course: Angles4 = {...courirDoux(t, 2.0), taille: [10, 0, 0]};
			const aA = mixAng(course, fin.A.a as Angles4, h);
			const hb = lis(k01(t, t0 + D * 0.3, t0 + D * 0.8)), B0: V3 = [-21.3, 0, 32.2];
			const aB = mixAng({brasD: [30, 10, 60, 0, 0], brasG: [30, -10, 60, 0, 0], cou: [-2, 0, 0]}, fin.B.a as Angles4, hb);
			const pB: V3 = [mx(B0[0], (fin.B.pos as V3)[0], hb), 0, mx(B0[2], (fin.B.pos as V3)[2], hb)];
			return <>
				<Ac {...P(mamanEte({t}), "maman", [xA, yA, zA], mx(-90, fin.A.lacet, h), t, {expr: [[0, J], [t0 + D * 0.8, "triste"]] as never, parties: ["epaules"] as Partie[], vif: 1.0, a: aA})} />
				<Ac {...P(MAMIE_HIVER, "mamie", pB, mx(90, fin.B.lacet, hb), t, {expr: J, parties: ["epaules"] as Partie[], vif: 1.0, a: aB})} /></>;
		}},
	// ======================================== ligne 15 : « Elles ont noué les deux moitiés… un peu courte. Elles s'en fichaient. »
	{n: "16b", t: L(15) - 0.05, vue: gros([-19.8, 4.2, 32.0], -7, 13.4, {fov: 32, pas: 0.4, dy: 3.4, flou: 3}), lum: "hiver", ecl: FACE_LOU, sujet: [-20.0, 4.6, 32.4], rayon: 3, lieu: {neigeProche: 2200, p2: {degage: [-19.8, 44, 13]}}, st: 1500,
		jeu: ({t}) => {const k = lis(k01(t, M(15, "courte") - 0.75, M(15, "courte") + 0.3)); return <Couple t={t} larmes={k01(t, M(15, "courte") - 0.5, M(15, "courte") + 0.4)} joie={1} />;}},
	{n: "16c", t: M(15, "fichaient") - 0.4, vue: {de: [-16.6, 12.0, 55], vers: [-16.8, 3.0, 32], a: [-16.2, 11.6, 52], aVers: [-16.8, 3.0, 32], fov: 52, flou: 0}, lum: "hiver", sujet: [-16.5, 4, 32], rayon: 9, lieu: {neigeProche: 1600, p2: {degage: [-19.8, 44, 13], pontCarton: true}},
		jeu: ({t}) => <><Couple t={t} larmes={1} joie={1} bal={1} /><Ac {...P(LEO_ETE, "leo", [-12.3, yCarton(-12.3), 33.4], -28, t, {expr: "sourire", a: {cou: [0, 0, 4 * sin(t * 1.4)]}})} /></>},
	// ======================================== ligne 16 : « Lou est partie dans la montagne… des ponts, il y en a partout. La ville en a mille deux cents. »
	{n: "17a", t: L(16) - 0.05, vue: {de: [-336, 7, -262], vers: [-346, 4, -292], a: [-338, 6, -268], aVers: [-346, 4.2, -292], fov: 44, flou: 0}, lum: "hiver", sujet: [-346, 4.4, -292], rayon: 8, lieu: {neigeProche: 900}, kf: lineaire,
		jeu: ({t}) => {
			const tt = M(16, "Mais") - 0.2, tr = lis(k01(t, tt, tt + 0.6)), w2 = env(t, tt + 0.5, tt + 0.9, M(16, "partout") - 0.3, M(16, "partout"));
			return <Ac {...P(LOU, "lou", [-346, 0, -292], mx(180, 15, tr), t, {expr: "sourire", a: {brasD: mixA(REST_B, [150 + 14 * sin(t * 10), 22, 22, 0, 0], w2)}, objetG: <group><Valise p={[0, -1.35, 0]} s={0.7} ry={90} /></group>})} />;
		}},
	{n: "17b", t: M(16, "partout") - 0.4, vue: {de: [3, 60, 100], vers: [0, 4, -50], a: [3, 74, 112], aVers: [0, 4, -50], fov: 50, flou: 0}, lum: "aerien", lieu: {neigeTaille: 1.0, neigeProche: 0, rideau2: false, neigeLarge: true, p2: {pontsVille: 1}}, sujet: null, kf: lineaire, jeu: () => null},
	{n: "17c", t: M(16, "mille") - 0.15, vue: {de: [10, 140, 200], vers: [0, 0, -120], a: [10, 172, 236], aVers: [0, 0, -140], fov: 52, flou: 0}, lum: "aerien", lieu: {neigeTaille: 1.4, neigeProche: 0, p2: {pontsVille: 1}}, sujet: null, kf: lineaire, jeu: () => null},
	// ======================================== ligne 17 : « Elle garde toujours mes fleurs dans la neige… Il en manque une. Je la lui apporte demain. Par mon pont. »
	{n: "18a", t: L(17) - 0.05, vue: {de: [-92.5, 7.0, 240], vers: [-96.5, 0.8, 259], a: [-104.5, 7.0, 240], aVers: [-108.5, 0.8, 259], fov: 44, flou: 0}, lum: "hiver", sujet: [-100, 3.5, 258.4], rayon: 10, lieu: {neigeProche: 1200, p2: {champLou: true, trou: true}}, kf: lineaire,
		jeu: ({t}) => {
			const k = k01(t, L(17) - 0.05, M(17, "Il") - 0.12), x = mx(-97, -109, k), pl = env(t, L(17) + 0.4, L(17) + 0.9, L(17) + 1.9, L(17) + 2.5);
			return <Ac {...P(LOU, "lou", [x, 0, 258.4], -120, t, {expr: "sourire", a: {taille: [44 * pl, 0, 0], cou: [-16 * pl, 0, 0], brasD: [40 + 30 * pl, 8, 40, 0, 0]}, objetD: <Fleur p={[0, -0.2, 0.1]} s={0.9} h={0.8} rx={180} />})} />;
		}},
	{n: "18b", t: M(17, "Il") - 0.12, vue: {de: [-97.4, 8.4, 266.5], vers: [-100.8, 3.3, 259.0], a: [-97.8, 8.2, 265.5], aVers: [-100.8, 3.2, 259.0], fov: 42, flou: 1}, lum: "hiver", ecl: FACE_LOU, sujet: [-101.2, 3.0, 258.5], rayon: 5, lieu: {neigeProche: 1500, p2: {champLou: true, trou: true}}, st: 1500,
		jeu: ({t}) => {
			const k = lis(k01(t, M(17, "manque") - 0.2, M(17, "manque") + 0.25)), LP: V3 = [-102.0, 0, 257.0], th = -12, ep: V3 = [LP[0], 3.5, LP[2]];
			const dir = new THREE.Vector3(-100 - LP[0], 0, 260 - LP[2]).normalize();
			const base = P(LOU, "lou", LP, th, t, {expr: "sourire", a: {cou: [0, 0, 4], brasG: [8, 8, 14, 0, 4]}});
			const repos = palmeDe({...base, tenus: ["brasG"]}, 1), cible = new THREE.Vector3(ep[0] + dir.x * 2.6, 1.5, ep[2] + dir.z * 2.6);
			return <Ac {...tendre(base, 1, repos.clone().lerp(cible, k))} />;   // v3 : IK toujours appliquée (la main part du repos), plus de bascule à k = 0,05
		}},
	{n: "18c", t: M(17, "Je") - 0.1, vue: {de: [1.5, 14, 30], vers: [-6, 6, 110], a: [0.5, 13, 34], aVers: [-6, 6, 110], fov: 50, flou: 0}, lum: "etroit", sujet: [2, 4.5, 62], rayon: 10, lieu: {neigeProche: 400, p2: {pontBancal: 1, vieuxPont: true, vieuxZ: 185, eteLoin: true}}, kf: lineaire, st: 1790,
		jeu: ({t}) => {
			const t0 = M(17, "Je") - 0.1, x = mx(5.6, 0.2, k01(t, t0, T_FIGE)), w2 = env(t, t0 + 0.3, t0 + 0.7, 99, 100);
			return <>
				<Ac {...P(LEO_P3, "leo", [x, yBanc(x), 62.3], mx(-38, -90, lis(k01(t, t0 + 0.3, T_FIGE))), t, {qui: "narr", expr: "determine", ...marche(t, 2.2), a: {...marche(t, 2.2).a, brasD: [66, 8, 100, 0, 0]}, objetD: <Fleur p={[0, 0.0, 0.05]} s={1.15} h={0.8} rx={180} />})} />
				<Ac {...P(LOU, "lou", [-9.5, 0.05, 84], 160, t, {expr: "sourire", a: {brasD: mixA(REST_B, [150 + 14 * sin(t * 9), 22, 24, 0, 0], w2)}})} /></>;
		}},
];
PLANS.forEach((p, i) => {if (i > 0 && p.t < PLANS[i - 1].t) throw new Error(`plans dans le désordre : ${PLANS[i - 1].n} → ${p.n}`);});
DEBUTS = PLANS.map((p) => p.t);

// ---------------------------------------------------------------- scène
/** Plan et caméra de l'instant `t` (scène et contrôle chiffré : mêmes calculs). */
const vueDe = (t: number) => {
	let i = 0; for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j;
	const p = PLANS[i]; const fin = i + 1 < PLANS.length ? PLANS[i + 1].t : T_FIGE + 0.5, d = t - p.t, k = d / (fin - p.t);
	// caméra à la main (bruit lent)
	const hn = (g: number, am: number): V3 => [bruit(t * 0.9, g) * am, bruit(t * 1.1, g + 3) * am * 0.8, bruit(t * 0.8, g + 6) * am];
	const od = hn(1, 0.07), ov = hn(5, 0.1);
	const ad = (q: V3, o: V3): V3 => [q[0] + o[0], q[1] + o[1], q[2] + o[2]];
	const vue: Vue4 = {de: w(ad(p.vue.de, od)), vers: w(ad(p.vue.vers, ov)), a: p.vue.a ? w(ad(p.vue.a, od)) : undefined, aVers: p.vue.aVers ? w(ad(p.vue.aVers, ov)) : undefined, fov: p.vue.fov, flou: p.vue.flou, penche: p.vue.penche, near: 0.3, far: 6000};
	const kc = (p.kf ?? vif)(Math.min(1, k));
	return {i, p, fin, d, k, vue, kc};
};
const Scene: React.FC<{t: number}> = ({t: tv}) => {
	const pret = usePret4();
	const t = Math.min(tv, T_FIGE);
	const {p, fin, d, k, vue, kc} = vueDe(t); CUR = p.n;
	const cam = cibleVue(vue, kc);
	const sujet = p.sujet === null ? null : p.sujet ? w(p.sujet) : cam;
	const base = ECL_PONT[p.lum ?? "ete"];
	const ecl = {...base, ...(p.ecl ?? {}), ...(p.eclF ? p.eclF(t) : {})};
	const lieu = typeof p.lieu === "function" ? p.lieu(t) : p.lieu ?? {};
	return (<>
		<Cam4 v={vue} k={kc} t={t} />
		<Eclairage4 amb="jour" {...ecl} cible={(sujet ?? cam).toArray() as V3} sujets={sujet ? [sujet] : []} rayon={p.rayon ?? 3} flou={p.vue.flou ?? 0} net={sujet ?? cam} plageNette={p.vue.flou ? undefined : 4000} {...(getInputProps() as Partial<Eclairage4Props>)} />
		<group position={O3}>
			<LieuPont t={t} {...lieu} />
			{pret && <HumeurCtx.Provider value={humeurPlan(t)}>{p.jeu({t, d, k, dur: fin - p.t})}</HumeurCtx.Provider>}
		</group>
	</>);
};

// ---------------------------------------------------------------- sous-titres
const AFF: [string[], string][] = [[["quarante", "degrés"], "40 degrés"], [["mille", "deux", "cents"], "1 200"]];
/** Mots jaunes : qu'une fois (l. 0), cerises, papa, brûlé, 40 degrés, ma mère, qu'un seul pont, au milieu, Ça marchait, baguettes, payant, carton, la moitié d'une écharpe, s'en fichaient, 1 200, Par mon pont ; Lou en rose. */
const JAUNES: [number, string, number?][] = [[0, "qu'une"], [0, "fois"], [2, "cerises"], [3, "papa"], [4, "brûlé"], [5, "40 degrés"], [6, "ma"], [6, "mère"], [8, "qu'un"], [8, "seul"], [8, "pont", 1],
	[9, "au"], [9, "milieu"], [11, "Ça"], [11, "marchait"], [12, "baguettes"], [12, "payant"], [13, "carton"], [14, "la"], [14, "moitié"], [14, "d'une"], [14, "écharpe"], [15, "s'en"], [15, "fichaient"], [16, "1 200"], [17, "Par"], [17, "mon"], [17, "pont", 1]];
type MotJ = Mot & {jaune?: boolean};
const MOTS: MotJ[] = (() => {
	const out: MotJ[] = [];
	for (let i = 0; i < MT.length; i++) {
		const f = AFF.find(([ws]) => ws.every((x, j) => MT[i + j] && MT[i + j].ligne === MT[i].ligne && MT[i + j].mot === x));
		if (f) {out.push({mot: f[1], debut: MT[i].debut, fin: MT[i + f[0].length - 1].fin, ligne: MT[i].ligne, fp: MT[i + f[0].length - 1].fp}); i += f[0].length - 1;} else out.push({...MT[i]});
	}
	const vu = new Map<string, number>();
	out.forEach((m) => {
		const cle = `${m.ligne}|${m.mot}`, n = vu.get(cle) ?? 0; vu.set(cle, n + 1);
		if (JAUNES.some(([l, mo, o]) => l === m.ligne && mo === m.mot && (o === undefined || o === n))) m.jaune = true;
	});
	return out;
})();
type Bloc = {m: string; debut: number; fin: number; ligne: number; jaune?: boolean};
const BLOCS: Bloc[] = (() => {
	const out: Bloc[] = [];
	for (let i = 0; i < MOTS.length; i++) {
		const a = MOTS[i], b = MOTS[i + 1];
		if (b && !a.fp && b.ligne === a.ligne && !!a.jaune === !!b.jaune && a.mot.length + b.mot.length <= 10 && b.debut - a.fin < 0.25) {out.push({m: `${a.mot} ${b.mot}`, debut: a.debut, fin: b.fin, ligne: a.ligne, jaune: a.jaune}); i++;}
		else out.push({m: a.mot, debut: a.debut, fin: a.fin, ligne: a.ligne, jaune: a.jaune});
	}
	return out;
})();
const SousTitres: React.FC<{f: number}> = ({f}) => {
	const t = f / 30;
	let j = -1; for (let q = 0; q < BLOCS.length; q++) if (t >= BLOCS[q].debut - 0.03) j = q; else break;
	if (j < 0 || t > T_NOIR) return null;
	const b = BLOCS[j], suiv = BLOCS[j + 1];
	if (t > Math.min(b.fin + 0.55, suiv ? suiv.debut : 1e9)) return null;
	let pi = 0; for (let q = 0; q < PLANS.length; q++) if (Math.min(t, T_FIGE) >= PLANS[q].t) pi = q;
	const s = interpolate(spring({frame: Math.round((t - b.debut) * 30), fps: 30, config: {damping: 12, stiffness: 260, mass: 0.5}}), [0, 1], [0.7, 1]);
	const c = b.jaune ? "#ffd93b" : LG[b.ligne].qui === "lou" ? "#ff9ad0" : "#ffffff";
	return (
		<AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: PLANS[pi].st ?? 1250}}>
			<div style={{transform: `scale(${s})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 104, lineHeight: 1, color: c, WebkitTextStroke: "16px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", textAlign: "center", maxWidth: 1000}}>{b.m}</div>
		</AbsoluteFill>
	);
};
/** Coupe sèche après le dernier mot. */
const Voiles: React.FC<{t: number}> = ({t}) => t >= T_NOIR ? <AbsoluteFill style={{backgroundColor: "#000"}} /> : null;
const GRAIN = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.3  0 0 0 0 0.2  0 0 0 0 0.1  0 0 0 0.9 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>\")";
/** « UN SEUL PONT ? » claque à l'écran au-dessus de la tête de Léo (l. 8) : jamais sur son visage. */
const TitreUnSeul: React.FC<{t: number}> = ({t}) => {
	const t0 = M(8, "personne"), t1 = L(8, 1) + 0.35;
	if (t < t0 || t > t1) return null;
	const sc = interpolate(spring({frame: Math.round((t - t0) * 30), fps: 30, config: {damping: 9, stiffness: 300, mass: 0.5}}), [0, 1], [0.4, 1]);
	return <AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: 250}}>
		<div style={{transform: `scale(${sc}) rotate(${-4}deg)`, fontFamily: "Outfit", fontWeight: 900, fontSize: 168, lineHeight: 0.95, color: "#ffd93b", WebkitTextStroke: "22px #0d0d10", paintOrder: "stroke fill", textShadow: "0 10px 0 rgba(0,0,0,0.4)", textAlign: "center", maxWidth: 1000}}>UN SEUL PONT ?</div>
	</AbsoluteFill>;
};
const rendu = (t: number) => {
	const sp = sepiaDe(t), f = Math.round(t * 30), b = blancDe(t);
	return (<>
		<div style={{position: "absolute", inset: 0, filter: sp > 0.001 ? `sepia(${sp}) saturate(${1 - 0.3 * sp}) contrast(${1 + 0.08 * sp}) brightness(${1 + 0.05 * sp}) hue-rotate(${-4 * sp}deg)` : undefined}}>
			<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
				<Scene t={t} />
			</ThreeCanvas>
		</div>
		{sp > 0.001 && <>
			<AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 46%, rgba(60,36,10,0) 38%, rgba(48,26,6,${0.68 * sp}) 100%)`}} />
			<AbsoluteFill style={{backgroundImage: GRAIN, backgroundSize: "240px 240px", backgroundPosition: `${(f * 53) % 240}px ${(f * 97) % 240}px`, opacity: 0.2 * sp, mixBlendMode: "overlay"}} />
		</>}
		{b > 0.002 && <AbsoluteFill style={{backgroundColor: "#fff", opacity: b}} />}
	</>);
};
export const PontP2: React.FC = () => {
	const f = useCurrentFrame(), t = f / 30;
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<Sequence from={0} durationInFrames={Math.round(FIN * 30)}>
				{rendu(t)}
				<Voiles t={t} />
				<TitreUnSeul t={t} />
				<SousTitres f={f} />
			</Sequence>
			<Audio src={staticFile(`ep/${SLUG}/voice.mp3`)} />
			{/* sans musique (règle de la chaîne) : voix et bruitages seulement */}
			<Audio src={staticFile(`ep/${SLUG}/bruitages.mp3`)} />
			<Sequence from={Math.round(FIN * 30)} durationInFrames={DUREE_CARTON_FIN}>
				<CartonFin fond={`ep/${SLUG}/fond-carton.jpg`} partie={null} suite="FIN" haut={130} titre="Et toi, tu garderais ta traversée pour qui ?" />
			</Sequence>
		</AbsoluteFill>
	);
};

/** Relecture : sans props, images 0…N-1 à 12 %, N…2N-1 à 50 %, 2N…3N-1 à 92 % de chaque plan ; `liste` = [[n° du plan, instant 0…1], …] ;
 * `pas` = une image tous les `pas` secondes (à partir de `t0`) ; `sansTexte` (image sans sous-titres, pour le fond du carton). */
export const N_RELECTURE_PONT_P2 = PLANS.length * 3;
export const PLANS_PONT_P2 = PLANS.map((p) => ({n: p.n, t: p.t}));
const POS3 = [0.12, 0.5, 0.92];
export const RelecturePontP2: React.FC<{pos?: number; liste?: [string, number][]; pas?: number; t0?: number; sansTexte?: boolean}> = ({pos, liste, pas, t0 = 0, sansTexte}) => {
	const f = useCurrentFrame(), N = PLANS.length;
	let i = f % N, u = pos ?? POS3[Math.floor(f / N) % 3];
	if (liste) {const e = liste[Math.min(f, liste.length - 1)]; i = Math.max(0, PLANS.findIndex((q) => q.n === e[0])); u = e[1];}
	let t = 0;
	if (pas) {t = Math.min(t0 + f * pas, T_FIGE); i = 0; for (let j = 0; j < N; j++) if (t >= PLANS[j].t) i = j; u = (t - PLANS[i].t) / ((i + 1 < N ? PLANS[i + 1].t : T_FIGE + 0.5) - PLANS[i].t);}
	else {const a = PLANS[i].t, b = i + 1 < N ? PLANS[i + 1].t : T_FIGE + 0.5; t = a + (b - a) * u;}
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			{rendu(t)}
			{!sansTexte && <><TitreUnSeul t={t} /><SousTitres f={Math.round(t * 30)} />
				<div style={{position: "absolute", top: 40, left: 40, fontSize: 90, fontFamily: "Outfit", fontWeight: 900, color: "#fff", WebkitTextStroke: "8px #000", paintOrder: "stroke fill"}}>{PLANS[i].n}<span style={{fontSize: 50}}> {Math.round(u * 100)}%</span></div></>}
		</AbsoluteFill>
	);
};

/** Pour la fiche de contrôle (planches de test). */
export {Ac as AcP2, Couple, leoFenetre, mamanAttrape};

// ---------------------------------------------------------------- contrôle chiffré (outils/controle_pont_p2.ts, sans effet sur le rendu)
/** Acteurs `Ac` d'un arbre d'éléments (les composants sans crochets, comme `Couple`, sont développés ; ceux à crochets sont ignorés). */
const acteursDe = (n: React.ReactNode, out: AcT[]) => {
	if (!n || typeof n !== "object") return;
	if (Array.isArray(n)) {n.forEach((x) => acteursDe(x, out)); return;}
	if (!React.isValidElement(n)) return;
	const ty = n.type as unknown, pr = n.props as {children?: React.ReactNode};
	if (ty === Ac) out.push(pr as unknown as AcT);
	else if (typeof ty === "function" && ty !== Passants) {try {acteursDe((ty as (q: unknown) => React.ReactNode)(pr), out);} catch {/* composant à crochets */}}
	else acteursDe(pr.children, out);
};
/** État de l'image `tv` (s) : plan, caméra (position, cible, fov, penche) et props finales de chaque acteur (couche vivante comprise). */
export const etatPontP2 = (tv: number) => {
	const t = Math.min(tv, T_FIGE), {p, fin, d, k, vue, kc} = vueDe(t);
	const pos = cibleVue({...vue, vers: vue.de, aVers: vue.a}, kc), cible = cibleVue(vue, kc);
	const lst: AcT[] = []; CUR = p.n; acteursDe(p.jeu({t, d, k, dur: fin - p.t}), lst);
	const hc = humeurPlan(t);
	const lieu = typeof p.lieu === "function" ? p.lieu(t) : p.lieu ?? {};
	return {plan: p.n, t, lieu, cam: {pos, cible, fov: vue.fov ?? 40, penche: vue.penche ?? 0}, origine: O3,
		acteurs: lst.map((a) => {const w = poidsAc(a); return {nom: a.nom, brut: a, poids: w, final: finalAc(a, hc)};})};
};
/** Outils de conception et de contrôle (outils/*_pont_p2.ts), sans effet sur le rendu. */
export const OUTILS_PONT_P2 = {MENTON_DEPART, finalAc: (p: AcT) => finalAc(p, humeurPlan(p.t)), coupleActeurs, leoAlcove, M, L, P, tendre, palmeDe, MAMAN_SANS, MAMIE_HIVER, MAMAN_NUIT, LEO_P3, LEO_ETE};
