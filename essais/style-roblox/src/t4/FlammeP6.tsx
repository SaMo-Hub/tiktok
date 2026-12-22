// « La flamme blanche » partie 6 : « La flamme blanche » (a27, fin de la saison 1, 20/12/2026). Même technique que a26 (Finale.tsx) : un plan = {n, t, lieu, vue (repère LOCAL du lieu), jeu},
// une seule horloge (la voix : episodes/a27-flamme-blanche-p6/{lignes,mots,bouche}.json), Eclairage4 + ECL_REF, FX5, Anim4, visages animés.
// Tout ce qui bouge en continu est une fonction du temps absolu (FlammeP6Sim.ts) : l'ombre géante, les lumières de la ville, les rubans d'ombre,
// la salve de feu, la montée des lumières, la flamme blanche. Objets propres à l'épisode : ObjetsFlammeP6.tsx.
// Lieux : terrasse (le plus haut toit + la ville), village de nuit, salle de jour, chaumière, fenêtre de la tour.
import React from "react";
import {AbsoluteFill, Audio, getInputProps, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Angles4, Perso4, Perso4Props, Tenue4, repereMain4, usePret4} from "./Perso4";
import {PersoVif4, Vif, propsVif} from "./PersoVif4";
import {Partie, VIF, ajouter, COURBES, encourager, lancerFeu, lancerLumiere, recul, sautille} from "./Anim4";
import {Cam4, V, V3, Vue4, cibleVue, Bougie} from "./Decor4";
import {COME, DIRECTRICE4, MERE4, MILO, ZEPHINE, figurant} from "./Troupe4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {ECL_REF} from "./EclRef";
import {LIEUX} from "./Decors4";
import {Anneau5, Etincelles5, Feu5, Lumiere5, Poussiere5} from "./FX5";
import {pose, poser} from "./Poses4";
import {TerrasseNuit, TERRASSE} from "./LieuNuit";
import {Plan, choc, gros, vif} from "./FlammeBlanche";
import {ENFANT_LUM, ALLUMEUR, ELEVE_FEU, VILLAGEOIS, Allee, ALLEE, MAINS_OISEAU, MUR_FOND, FLAMME_CH, MERE_C, MILO_CH} from "./FlammeBlanche";
import {LanterneRue5} from "./Ville5";
import {OmbrePlate, OmbreChinoise, projeter} from "./Ombre5";
import {Halo, ADDITIF, boite, murPerce, panneauOgive} from "./Archi4";
import {matJeu, matUni, pierre2, PAL, dalles2} from "./Mat4";
import {Lune} from "./Archi4";
import {
	DEG, DUREE_P6, FIN_P6, L, M, k01, lis, mx, hash, lacetVers, T_ALLUM, T_ARRET, T_BADGE, T_BLANC, T_BOUL, T_CLIMB0, T_CLIMB1, T_CRI, T_DEMO, T_DEMO_RING, T_EAT_FIN, T_ENVOL, T_FILLE, T_IMP, T_LIVRE, T_MERE_L, T_MERE_OMB, T_OIS_2, T_OIS_M,
	T_ONDE, T_PALE0, T_POSE, T_PRISE0, T_PRISE1, T_RENDU, T_RISE0, T_RUB0, T_RUE_L, T_SALVE, T_SAUT0, T_SHRINK0, T_SHRINK1, T_TORCHE, T_YEUX, T_LANT, T_FEN, T_RUE, T_FENETRE, T_ORBE0, T_ORBE1,
	MILO_T, MERLON, GEANT_T, GEANT_V, ECH_V, S0, geantS, geantPos, geantLacet, geantBouche, geantSourire, geantPaupieres, geantPale, geantTord, shrink, lumVille, FENETRE_P, compteur, LANTERNES_V, lanterneOn, PASSANTS_V, priseOmbre,
	MERE_V, priseMere, flashFen, ELEVES_V, COME_V, salveK, COME_RUE0, comeRue, LANT_COME, ombreComeRise, OMBRE_FIN,
} from "./FlammeP6Sim";
import {GrandeSalle, SALLE2} from "./LieuSalle";
import {OmbreP6, gueuleP, NoirAvale, RubanOmbre, Filets, Filet, ColonneFeu, Convergence, BouleBlanche, PointsChauds, Insigne, Toque, VisageRouge, Grimoire, formatCompteur} from "./ObjetsFlammeP6";
import mots from "../../episodes/a27-flamme-blanche-p6/mots.json";
import bouches from "../../episodes/a27-flamme-blanche-p6/bouche.json";

const SLUG = "a27-flamme-blanche-p6";
export {DUREE_P6, FIN_P6};
const B = bouches as unknown as Record<string, string>;
const brut = (s: string, i: number) => (i >= 0 && i < s.length ? (s.charCodeAt(i) - 48) / 9 : 0);
const en = (qui: string, t: number) => {
	const s = B[qui]; if (!s || typeof s !== "string") return 0;
	const i = Math.round(t * 30), m = (j: number) => Math.max(brut(s, j - 2), brut(s, j - 1), brut(s, j), brut(s, j + 1), brut(s, j + 2));
	return (m(i - 1) + 2 * m(i) + m(i + 1)) / 4;
};
type Ex = Perso4Props["expr"];
const TE = "terrasse" as const, VI = "village" as const, SA = "salle" as const, CH = "chaumiere" as const;
const S3 = Math.sin;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// ---------------------------------------------------------------- lumières
/** Lune renforcée : l'ombre noire se découpe sur le ciel bleu nuit même quand toutes les lumières de la ville sont éteintes. */
const NUIT_CLAIRE: Partial<Eclairage4Props> = {...ECL_REF.toitNuit, ciel: [[0, "#1c2c9a"], [0.5, "#3452d0"], [0.85, "#4a6ae4"], [1, "#5a7cf0"]], hemi: ["#7a8cff", "#1c2454", 0.8], soleil: {c: "#c4ceff", i: 3.8, dir: [-10, 16, 12], ombre: 30}};
/** v4 (21/12/2026) : tant que la ville est éteinte (avant la montée des lumières, ligne 18), le ciel est un bleu nuit profond (luminance divisée par ~2,5), brume et lumière du ciel assombries ; la lune et le halo derrière l'ombre gardent la silhouette lisible. */
const CIEL_SOMBRE: [number, string][] = [[0, "#04092a"], [0.5, "#091456"], [0.85, "#0a1a58"], [1, "#0a1c52"]];
const SOMBRE_TER: Partial<Eclairage4Props> = {ciel: CIEL_SOMBRE, brume: ["#080e52", 15, 320], hemi: ["#5a66c0", "#141a42", 0.8]};
const SOMBRE_VIL: Partial<Eclairage4Props> = {ciel: CIEL_SOMBRE, brume: ["#080c40", 40, 430], hemi: ["#5a66b8", "#161c40", 0.42]};
/** Village de nuit : lune bleue, lanternes en accents. */
/** v4 : la salle de l'académie la nuit autour de l'orbe fissurée : lune froide par les vitraux, rien d'autre d'allumé. */
const ECL_ORBE_VIDE: Partial<Eclairage4Props> = {...ECL_REF.salleJour, hemi: ["#7a86d8", "#10163a", 0.1], soleil: {c: "#b8c8ff", i: 0.7, dir: [-8, 12, 10], ombre: 20}, etal: {expo: 1.0}};
const NUIT_V: Partial<Eclairage4Props> = {...ECL_REF.toitNuit, amb: "nuit", brume: ["#1c2870", 40, 430], hemi: ["#6a78d8", "#1c2250", 0.5], soleil: {c: "#b4c0ff", i: 2.2, dir: [-6, 30, 8], ombre: 40}};

// ---------------------------------------------------------------- distribution
const ELEVES_F = [0, 1, 2, 3, 4, 5].map((i) => figurant(7000 + i * 17, {maison: "feu", genre: i % 3 === 2 ? "fille" : "garcon"}));
const FOULE_F = Array.from({length: 14}, (_, i) => figurant(8100 + i * 19, {maison: "village", genre: i % 3 === 1 ? "fille" : "garcon"}));
const BOULANGER = figurant(8301, {maison: "village", genre: "garcon"});
const PASS_F = PASSANTS_V.map((q) => figurant(q.g, {maison: "village", genre: q.i % 2 ? "fille" : "garcon"}));
const ELEVE_SALLE = [figurant(9001, {maison: "eau", genre: "fille"}), figurant(9002, {maison: "terre", genre: "garcon"}), figurant(9003, {maison: "foudre", genre: "fille"}), figurant(9004, {maison: "air", genre: "garcon"}), figurant(9005, {maison: "feu", genre: "fille"})];
const COUL_INSIGNE = ["#d63a2a", "#2a6ad6", "#3a9a4a", "#8a4ad6", "#e8a02a"];

/** Pose de repos de l'ombre géante : bras le long du corps, qui respire (comme a26). */
const CORPS_OMBRE = poser({...pose("repos", 0, {sol: false}), brasD: [20, 14, 20], brasG: [20, 14, 20]});
const corpsOmbre = (t: number): Angles4 => {
	const aspire = lis(k01(t, T_LANT - 0.8, T_LANT)) * (1 - lis(k01(t, T_EAT_FIN, T_EAT_FIN + 0.5)));
	return {...CORPS_OMBRE, taille: [3 * S3(t * 5) + 5 * aspire, 0, 4 * S3(t * 3.1)], cou: [0, 0, 8 * S3(t * 4.3)], brasD: [20 + 6 * S3(t * 6) + 50 * aspire, 14 + 20 * aspire, 20], brasG: [20 + 6 * S3(t * 5.3) + 50 * aspire, 14 + 20 * aspire, 20]};
};

// ---------------------------------------------------------------- Milo sur la terrasse
const DEBOUT_A: Angles4 = {brasD: [10, 8, 20], brasG: [10, 8, 20], taille: [2, 0, 0], cou: [-4, 0, 0], jambeD: [-6, 14, 0, 8], jambeG: [4, 10, 0, 8]};
const HORREUR_A: Angles4 = {brasD: [12, 16, 30], brasG: [10, 14, 28], racine: [0, -10, 0], taille: [-6, 0, 0], cou: [-8, 0, 0], jambeD: [-12, 36, 0, 8], jambeG: [6, 28, 0, 8]};
const TEND_MAIN: Angles4 = {brasD: [74, 46, 16], brasG: [14, 12, 24], taille: [4, 0, 0], cou: [-4, 0, 0], jambeD: [-8, 20, 0, 8], jambeG: [4, 14, 0, 8]};
const REGARDE_BAS: Angles4 = {brasD: [10, 8, 20], brasG: [28, 14, 40, 10, 0], taille: [4, 0, 0], cou: [9, 0, 0], jambeD: [-6, 14, 0, 8], jambeG: [4, 10, 0, 8]};
const CRI_A: Angles4 = {brasD: [168, 26, 0], brasG: [168, 26, 0], taille: [-8, 0, 0], cou: [-16, 0, 0], jambeD: [-8, 30, 0, 8], jambeG: [4, 26, 0, 8]};
const SAUT_A: Angles4 = {brasD: [60, 20, 10], brasG: [60, 20, 10], taille: [10, 0, 0], jambeD: [-50, 60, 0, 8], jambeG: [-30, 50, 0, 8], racine: [0, -4, 0]};
const MAIN_BAS: Angles4 = {brasD: [98, 34, 62, 40, -30], brasG: [4, 6, 8], taille: [2, 0, 0], cou: [0, 0, 0], jambeD: [-8, 26, 0, 8], jambeG: [4, 22, 0, 8]};
const MAIN_HAUT: Angles4 = {brasD: [158, 26, 4], brasG: [14, 12, 22], taille: [-4, 0, 0], cou: [-10, 0, 0], jambeD: [-8, 26, 0, 8], jambeG: [4, 22, 0, 8]};
const PAUME_COEUR: Angles4 = {brasD: [92, 4, 6, 10, -30], brasG: [30, 20, 24], taille: [6, 0, 0], cou: [0, 0, 0], racine: [0, 0, 0], jambeD: [-30, 36, 0, 8], jambeG: [-26, 34, 0, 8]};
const SOURIT_A: Angles4 = {...DEBOUT_A, brasG: [8, 10, 20], taille: [0, 0, 0], cou: [-2, 0, 0]};
const seq = (t: number, ks: [number, Angles4][], d = 0.3): Angles4 => {
	let cur = ks[0][1];
	for (let i = 1; i < ks.length; i++) {const k = lis(k01(t, ks[i][0] - d, ks[i][0])); if (k <= 0) break; cur = mixA(cur, ks[i][1], k);}
	return cur;
};
const mixA = (a: Angles4, b: Angles4, k: number): Angles4 => {
	const out: Record<string, unknown> = {};
	for (const nom of new Set([...Object.keys(a), ...Object.keys(b)])) {
		const x = (a as Record<string, unknown>)[nom] as number[] | undefined, y = (b as Record<string, unknown>)[nom] as number[] | undefined;
		if (!x) out[nom] = y!.map((v) => v * k); else if (!y) out[nom] = x.map((v) => v * (1 - k));
		else {const n = Math.max(x.length, y.length); out[nom] = Array.from({length: n}, (_, i) => (x[i] ?? 0) + ((y[i] ?? 0) - (x[i] ?? 0)) * k);}
	}
	return out as Angles4;
};
/** Position de Milo sur la terrasse (repère du lieu) : sur place, saute sur le créneau, bondit jusqu'au cœur de l'ombre (traînée de lumière) et revient. */
const T_RET0 = T_POSE + 0.9, T_RET1 = T_POSE + 1.7;
export const CHEST = (t: number): V3 => {const s = geantS(t), g = geantPos(t); return [g[0], g[1] + 3.3 * s, g[2] + 0.5 * s + 1.4];};
export const miloPosT = (t: number): V3 => {
	if (t < T_CLIMB0) return MILO_T;
	if (t < T_SAUT0) {const k = lis(k01(t, T_CLIMB0, T_CLIMB1)); return [mx(MILO_T[0], MERLON[0], k), mx(MILO_T[1], MERLON[1], k) + 1.6 * S3(Math.PI * k), mx(MILO_T[2], MERLON[2], k)];}
	if (t < T_POSE) {const k = lis(k01(t, T_SAUT0, T_POSE)), c = CHEST(T_POSE); return [mx(MERLON[0], c[0], k), mx(MERLON[1], c[1] - 3.3, k) + 6 * S3(Math.PI * k) , mx(MERLON[2], c[2], k)];}
	if (t < T_RET0) {const c = CHEST(T_POSE); return [c[0], c[1] - 3.3, c[2]];}
	const k = lis(k01(t, T_RET0, T_RET1)), c = CHEST(T_RET0);
	return [mx(c[0], MILO_T[0], k), mx(c[1] - 3.3, 0, k) + 5 * S3(Math.PI * k), mx(c[2], MILO_T[2], k)];
};
const milo3 = (t: number): {p: V3; lacet: number; a: Angles4} => {
	const p = miloPosT(t);
	const enVol = t >= T_SAUT0 && t < T_POSE, auCoeur = t >= T_POSE && t < T_RET0, retour = t >= T_RET0 && t < T_RET1;
	let a: Angles4 = seq(t, [[0, HORREUR_A], [L(5) - 0.2, TEND_MAIN], [L(5, 1), HORREUR_A], [L(10) - 0.3, REGARDE_BAS], [L(10, 1) - 0.1, DEBOUT_A], [T_CLIMB0 - 0.1, SAUT_A], [T_CLIMB1 + 0.1, DEBOUT_A], [T_CRI - 0.2, CRI_A], [L(14) - 0.2, DEBOUT_A], [M(14, "Des") - 0.2, {...SOURIT_A, taille: [2, 0, 0], cou: [-2, 0, 0]}], [L(15), DEBOUT_A], [T_PRISE0 - 0.3, MAIN_HAUT], [M(22, "main") - 0.45, MAIN_BAS], [T_SAUT0 - 0.1, SAUT_A]], 0.3);
	if (enVol) a = {...SAUT_A, brasD: [100, 0, 0], brasG: [100, 0, 0], taille: [18, 0, 0], jambeD: [-6, 10, 0, 8], jambeG: [-6, 10, 0, 8]};
	if (auCoeur) a = PAUME_COEUR;
	if (retour) a = {...SAUT_A, brasD: [60, 20, 10], brasG: [60, 20, 10], jambeD: [-6, 10, 0, 8], jambeG: [-6, 10, 0, 8]};
	if (t >= T_RET1) a = seq(t, [[0, DEBOUT_A], [M(27, "Parce") - 0.2, SOURIT_A]], 0.3);
	const lacet = (t >= L(22) - 0.1 && t < T_SAUT0 - 0.1) ? 0 : 180;
	return {p, lacet, a};
};
const MILO_EXPR: Ex = [[0, "horreur"], [L(2) + 0.3, "peur"], [L(5) - 0.1, "horreur"], [L(6), "peur"], [L(10) - 0.2, "determine"], [T_CLIMB0, "determine"], [T_CRI, "colere"], [L(14) + 1.8, "triste"], [L(15), "surpris"], [T_MERE_L, "sourire"],
	[L(18), "determine"], [T_PALE0, "determine"], [T_POSE - 0.4, "determine"], [T_POSE + 0.4, "neutre"], [L(26), "neutre"], [M(27, "Parce"), "sourire"], [T_BADGE, "neutre"]];
/** Milo sur la terrasse (repère du lieu `terrasse`). */
const MiloTer: React.FC<{t: number; regard?: [number, number]; expr?: Ex}> = ({t, regard, expr}) => {
	if (t >= T_RET1 + 0.0 && t < T_SHRINK0 - 20) return null;
	const m = milo3(t);
	return <PersoVif4 nom="Mi" {...MILO} pos={m.p} lacet={m.lacet} t={t} ampl={0.3} expr={expr ?? MILO_EXPR} regard={t >= L(13) && t < L(13, 1) ? [0, 0.9] : regard} a={poser(m.a)} humeur="tendu" vif={t >= T_SAUT0 && t < T_RET1 ? 0.1 : 0.6} parties={VIF.souffle} parle={t >= L(13) && t < L(13, 1) ? 0.62 + 0.05 * Math.sin(t * 14) : 0} />;
};
/** Main de Milo (repère du lieu) : côté `cote` (−1 = bras droit) ; sert à poser l'étoile de lumière ou la boule. */
const mainTer = (t: number, cote: 1 | -1 = -1, dz = 0.5, dy = -0.1): V3 => {
	const m = milo3(t), pp = propsVif({nom: "Mi", ...MILO, pos: m.p, lacet: m.lacet, t, ampl: 0.3, a: poser(m.a), humeur: "tendu", vif: 0.6, parties: VIF.souffle});
	const v = new THREE.Vector3(0, dy, dz).applyMatrix4(repereMain4(pp, cote)); return [v.x, v.y, v.z];
};

// ---------------------------------------------------------------- l'ombre géante, ses filets de lumière et les lumières de la ville
const GeantT: React.FC<{t: number; sansBouche?: boolean}> = ({t}) => {
	const s = geantS(t), six = s > 3.4;
	const p = geantPos(t), lac = geantLacet(t);
	return <><OmbreP6 tenue={MILO} p={p} lacet={lac} t={t} s={s} a={six ? corpsOmbre(t) : poser({...pose("repos", t, {sol: false}), brasD: [10, 8, 20], brasG: [10, 8, 20], cou: [-4, 0, 0]})} six={six}
		paup={geantPaupieres(t)} sourire={six ? geantSourire(t) : 0} bouche={six ? geantBouche(t, en("orbe", t)) : 0} pale={geantPale(t)} tord={geantTord(t)} />{six && t < T_RISE0 && <HaloGeant p={p} s={s} />}</>;
};
const GeantV: React.FC<{t: number}> = ({t}) => {
	const s = geantS(t) * ECH_V;
	return <><OmbreP6 tenue={MILO} p={GEANT_V} lacet={0} t={t} s={s} a={corpsOmbre(t)} paup={geantPaupieres(t)} sourire={geantSourire(t)} bouche={geantBouche(t, en("orbe", t))} pale={geantPale(t)} tord={geantTord(t)} yeuxK={3} />{t < T_RISE0 && <HaloGeant p={GEANT_V} s={s} fort />}</>;
};
/** Halo bleu froid derrière la tête et le torse de l'ombre géante (additif, derrière elle : il la découpe sur le ciel sombre). */
const HaloGeant: React.FC<{p: V3; s: number; fort?: boolean}> = ({p, s, fort}) => <>
	{fort && <><Halo p={[p[0], p[1] + 4.3 * s, p[2] - 1.5 * s]} c="#dfe6ff" s={3.2 * s} o={0.7} /><Halo p={[p[0], p[1] + 4.3 * s, p[2] - 1.5 * s]} c="#6a82ff" s={8 * s} o={0.6} /></>}
	<Halo p={[p[0], p[1] + 4.3 * s, p[2] - 1.2 * s]} c="#4a62d8" s={6.5 * s} o={0.22} />
	<Halo p={[p[0], p[1] + 2.2 * s, p[2] - 1.2 * s]} c="#3a50c8" s={11 * s} o={0.1} />
</>;
/** Rangées de lumières mangées : à chacune, des filets de lumière filent vers la gueule. */
const T_ROW: number[] = [];   // v4 : plus de rangées aspirées pendant les lignes 0-2 (la ville est déjà éteinte)
const FILETS_T: Filet[] = (() => {
	const out: Filet[] = [];
	for (let r = 0; r < T_ROW.length; r++) for (let i = 0; i < 9; i++) {
		const z = -20 - ((r + 0.2 + 0.6 * hash(i, r)) / 8) * 170, x = (hash(i * 3, r) - 0.5) * (110 + r * 20);
		out.push({src: [x, -12 + hash(r, i) * 4, z], t0: T_ROW[r] - 0.35 + hash(i, r + 5) * 0.55});
	}
	return out;
})();
/** Filets des lumières de la ville aspirées, puis tirées vers la paume de Milo. */
const FiletsT: React.FC<{t: number}> = ({t}) => {
	if (t > T_EAT_FIN + 1) return null;
	const s = geantS(t), g = gueuleP(geantPos(t), geantLacet(t), s);
	return <><Filets liste={FILETS_T} cible={g} t={t} dur={0.9} s={1.6} entree={0.15} /><Filets liste={[{src: FENETRE_P, t0: 0.05, c: "#ffd890"}]} cible={g} t={t} dur={0.8} s={3.2} /></>;
};
const VilleLum: React.FC<{t: number; points?: boolean}> = ({t, points}) => {
	const lum = lumVille(t);
	return <>
		<FiletsT t={t} />
		{(points ?? (t > T_RISE0 - 0.6)) && <PointsChauds lum={lum} />}
		{t > T_PRISE0 && t < T_PRISE1 + 0.3 && <Convergence vers={mainTer(Math.min(t, T_PRISE1), -1, 0.7, 0.3)} t={t} t0={T_PRISE0} t1={T_PRISE1 - 0.1} />}
	</>;
};
/** Le fond de tous les plans de terrasse : décor + ville + ombre + Milo. */
const TerMonde: React.FC<{t: number; sansMilo?: boolean; sansGeant?: boolean; sansVille?: boolean; points?: boolean; luneP?: boolean}> = ({t, sansMilo, sansGeant, sansVille, points, luneP}) => <>
	{!sansGeant && <GeantT t={t} />}
	{!sansVille && <VilleLum t={t} points={points} />}
	{!sansMilo && <MiloTer t={t} />}
	{t >= T_PRISE0 + 0.1 && t < T_SAUT0 + 1.3 && <BouleMilo t={t} />}
	{t >= T_SAUT0 && t < T_RET1 && <TraineeSaut t={t} />}
	{t >= T_ONDE && t < T_ONDE + 1.4 && <OndeBlanche t={t} />}
	{luneP && <Lune p={[-30, 52, 130]} d={48} />}
</>;
/** La boule dans la paume de Milo : s'agrandit avec les lumières reçues, blanche à `T_BLANC`. */
const BouleMilo: React.FC<{t: number}> = ({t}) => {
	const k = lis(k01(t, T_PRISE0 + 0.15, T_PRISE1)), b = lis(k01(t, T_BLANC - 0.12, T_BLANC + 0.25));
	const p = t < T_SAUT0 ? mainTer(t, -1, 0.7, 0.3) : mainTer(t, -1, 0.6, 0.0);
	return <BouleBlanche p={p} r={0.08 + 0.26 * k + 0.1 * lis(k01(t, T_BLANC, T_BLANC + 0.4))} b={b} t={t} lumiere={t > T_BLANC ? 16 : 12} />;
};
const TraineeSaut: React.FC<{t: number}> = ({t}) => <>{[0, 1, 2, 3, 4, 5, 6, 7].map((j) => {
	const q = miloPosT(Math.max(0, t - j * 0.045)); const o = (1 - j / 8) * 0.9;
	return <Halo key={j} p={[q[0], q[1] + 2.6, q[2]]} c="#f4f6ff" s={(8 - j) * 1.0} o={o} />;
})}</>;
const OndeBlanche: React.FC<{t: number}> = ({t}) => {
	const c = CHEST(T_POSE), u = t - T_ONDE;
	return <>
		<Anneau5 p={[c[0], c[1] - 1.0, c[2] - 0.5]} age={u} rayon={55} dur={1.2} c="#f4f6ff" vertical />
		<Halo p={[c[0], c[1], c[2]]} c="#e8f0ff" s={40 * Math.exp(-u * 2.2)} o={0.8} />
	</>;
};

// ---------------------------------------------------------------- village de nuit
const DIR_V: V3 = [0, 0, -8];
const MOUTH_V = (t: number): V3 => gueuleP(GEANT_V, 0, geantS(t) * ECH_V);
const HEAD = (p: V3, dy = 4.65): V3 => [p[0], p[1] + dy, p[2]];
const LanternesVV: React.FC<{t: number; zc: number; larg?: number; ex?: (q: V3) => boolean}> = ({t, zc, larg = 30, ex}) => <>
	{LANTERNES_V.map((q, i) => Math.abs(q[2] - zc) < larg && !(ex && ex(q)) ? <LanterneRue5 key={i} p={q} ry={q[0] > 0 ? Math.PI : 0} on={lanterneOn(q[2], t)} t={t} g={i} /> : null)}
</>;
/** Cage de la lanterne (repère du village) : sert de départ aux filets de lumière. */
const cageV = (q: V3): V3 => [q[0] + (q[0] > 0 ? -1.1 : 1.1), 5.7, q[2]];
const corpsK = (t: number, u: number) => 0.6 * Math.pow(u, 0.7);
const A_MAINS: Angles4 = {brasD: [52, 18, 70, 30], brasG: [52, 18, 70, 30], taille: [6, 0, 0], cou: [18, 0, 0], jambeD: [-6, 14, 0, 8], jambeG: [4, 10, 0, 8]};
const A_COURT = (t: number): Angles4 => pose("courir", t, {sol: false});
type VProps = {t: number; nom: string; te: Tenue4; p: V3; lacet: number; u?: number; expr?: Ex; a?: Angles4; humeur?: Vif["humeur"]; taille?: number; extraTete?: React.ReactNode; regard?: [number, number]; objetD?: React.ReactNode; parties?: readonly Partie[]; vif?: number};
const Vil: React.FC<VProps> = ({t, nom, te, p, lacet, u = 0, expr = "surpris", a, humeur = "nerveux", taille, extraTete, regard, objetD, parties, vif: vf}) => (
	<PersoVif4 nom={nom} {...te} pos={p} lacet={lacet} t={t + (nom.length % 5) * 0.37} ampl={0.4} expr={expr} a={poser(a ?? pose("repos", t, {sol: false}))} humeur={humeur} vif={vf ?? 0.7} parties={parties ?? VIF.debout} taille={taille}
		fantome={u > 0.01 ? {k: 0, corps: corpsK(t, u)} : undefined} extraTete={extraTete} regard={regard} objetD={objetD} />
);
const OMB_DIR = 168;
const PassantsV: React.FC<{t: number; ids?: number[]; big?: boolean; mains?: boolean; at?: Record<number, V3>}> = ({t, ids, big, at, mains = true}) => <>
	{PASSANTS_V.filter((q) => !ids || ids.includes(q.i)).map((q0) => {
		const q = at && at[q0.i] ? {...q0, p: at[q0.i]} : q0;
		const u = priseOmbre(t, q.t0), mouth = MOUTH_V(t);
		return <React.Fragment key={q.i}>
			<Vil t={t} nom={"Pa" + q.i} te={PASS_F[q.i]} p={q.p} lacet={q.lacet} u={u} expr={t < q.t0 + 0.2 ? "surpris" : "peur"} a={mains && u > 0.15 && t < L(6) ? A_MAINS : undefined} humeur="nerveux" />
			{u < 0.45 && <OmbrePlate tenue={{...PASS_F[q.i], silhouetteSansYeux: true} as Tenue4} p={q.p} dir={OMB_DIR + 18 * u} long={0.05 + 1.5 * (1 - u / 0.45)} large={1.0 * (1 - 0.3 * u)} a={pose("repos", 0)} t={t} nom={"Om" + q.i} />}
			<RubanOmbre pied={q.p} cible={mouth} u={u} t={t} epais={big ? 0.9 : 0.4} />
		</React.Fragment>;
	})}
</>;
const MERE_A: Angles4 = {brasD: [4, 8, 14], brasG: [4, 8, 14], taille: [-4, 0, 0], cou: [-14, 0, 0], jambeD: [-8, 24, 0, 8], jambeG: [4, 18, 0, 8]};
const OFFRE_A: Angles4 = {brasD: [84, -6, 74, 36, -40], brasG: [8, 10, 20], taille: [-2, 0, 0], cou: [6, 0, 0], jambeD: [-6, 14, 0, 8], jambeG: [4, 10, 0, 8]};
const MERE_LAC = 168;
const mereV = (t: number) => {
	const lev = lis(k01(t, L(17) - 0.3, L(17) + 0.1));
	const a = lev > 0.01 ? mixA(MERE_A, OFFRE_A, lev) : MERE_A;
	return propsVif({nom: "MereV", ...MERE4, pos: MERE_V, lacet: MERE_LAC, t, ampl: 0.4, a: poser(a), humeur: "nerveux", vif: 0.5, parties: VIF.souffle});
};
const MERE_EXPR: Ex = [[0, "peur"], [L(5), "peur"], [L(17) - 0.05, "tendre"]];
const palmeV = (p: Perso4Props, cote: 1 | -1 = -1, dz = 0.5, dy = -0.1): V3 => {const v = new THREE.Vector3(0, dy, dz).applyMatrix4(repereMain4(p, cote)); return [v.x, v.y, v.z];};
const MereV: React.FC<{t: number; sansBougie?: boolean; opaque?: boolean; sansRuban?: boolean}> = ({t, sansBougie, opaque, sansRuban}) => {
	const u = opaque ? 0 : priseMere(t), p = mereV(t), mouth = MOUTH_V(t);
	const pm = palmeV(p, -1, 0.35, -0.05), bougie = t > L(17) - 0.15 && t < T_PRISE0 + 0.5;
	return <>
		<PersoVif4 nom="MereV" {...MERE4} pos={MERE_V} lacet={MERE_LAC} t={t} ampl={0.4} expr={MERE_EXPR} regard={t > L(17) - 0.3 ? [0.1, 0.8] : undefined} a={poser(t > L(17) - 0.3 ? mixA(MERE_A, OFFRE_A, lis(k01(t, L(17) - 0.3, L(17) + 0.1))) : MERE_A)} humeur="nerveux" vif={0.5} parties={VIF.souffle}
			parle={0} fantome={u > 0.01 ? {k: 0, corps: corpsK(t, u)} : undefined} />
		{u < 0.5 && <OmbrePlate tenue={{...MERE4, silhouetteSansYeux: true} as Tenue4} p={MERE_V} dir={OMB_DIR - 10} long={0.05 + 1.3 * (1 - u / 0.5)} large={1.1} a={pose("repos", 0)} t={t} nom="OmbreMV" />}
		{!sansRuban && <RubanOmbre pied={MERE_V} cible={mouth} u={u} t={t} epais={0.5} />}
		{bougie && !sansBougie && <Bougie p={[pm[0], pm[1] - 0.05, pm[2]]} h={0.75} t={t} g={3} lumiere={9} />}
	</>;
};
/** Les gens de la rue qui s'efface et qui allume : figurants + fillette, allumeur, boulanger. */
const EXTRAS: [number, number, number][] = [[6.2, 16, 170], [-4.2, 30, 180], [7, 31, 172], [-6.8, 36, 178], [-0.6, 37, 184],
	[-6.5, 43, 176], [-2.2, 43.5, 184], [2.2, 43, 178], [6.5, 43.5, 182], [-4.4, 48, 180], [0, 48.5, 176], [4.4, 48, 184], [-6.8, 53, 178], [-2.4, 53.5, 182], [2.4, 53, 176], [6.8, 53.5, 180], [0, 58, 180]];
const FILLE_V: V3 = [-4.6, 0, 26.4], ALLUM_V: V3 = [3.4, 0, 24.6], BOUL_V: V3 = [0.6, 0, 31.5];
const ENFANT = {...ENFANT_LUM};
const Perche: React.FC = () => <group>
	<mesh position={[0, 2.2, 0]}><cylinderGeometry args={[0.06, 0.06, 6.4, 6]} /><meshStandardMaterial color="#6a4a2a" roughness={0.8} /></mesh>
	<mesh position={[0.2, 5.4, 0]} rotation={[0, 0, 0.9]}><boxGeometry args={[0.5, 0.06, 0.06]} /><meshStandardMaterial color="#2a2a30" metalness={0.6} roughness={0.5} /></mesh>
</group>;
const T_LEVE_C = (i: number) => T_RUE_L + 0.05 + i * 0.075;
const ETOILE_C = [0.2, 0.24, 0.22];
const LEVE_A = (u: number, bas = 0): Angles4 => ({brasD: [mx(10, 84, lis(u)), mx(8, 30, lis(u)), mx(20, 68, lis(u)), mx(0, 40, lis(u)), -20 * lis(u)], brasG: [10, 8, 20], taille: [2, 0, 0], cou: [mx(bas, -6, lis(u)), 0, 0], jambeD: [-6, 14, 0, 8], jambeG: [4, 10, 0, 8]});
const FOULE_T0 = (i: number) => T_RUB0 + 0.4 + hash(i, 4) * 2.4;
const CrowdV: React.FC<{t: number; lumieres?: boolean; sansNomme?: boolean}> = ({t, lumieres = true, sansNomme}) => {
	const stars: React.ReactNode[] = [];
	const lev = (nom: string, i: number, p: V3, te: Tenue4, lacet: number, t0: number, o: {taille?: number; expr?: Ex; extraTete?: React.ReactNode; s?: number; ombreU?: number; objetD?: React.ReactNode; bas?: number; ghost?: boolean} = {}) => {
		const u = lis(k01(t, t0 - 0.35, t0 + 0.05));
		const a = LEVE_A(u, o.bas ?? 0);
		const u2 = o.ghost ? priseOmbre(t, FOULE_T0(i)) : 0;
		const pp = propsVif({nom, ...te, pos: p, lacet, t, ampl: 0.4, a: poser(a), taille: o.taille, humeur: "nerveux", vif: 0.5, parties: VIF.haut});
		if (lumieres && t >= t0 && t < T_PRISE0 + 0.5) stars.push(<Lumiere5 key={"s" + nom} p={palmeV(pp, -1, 0.65, 0.35)} age={t - t0} dur={60} forme="etoile" s={o.s ?? 0.2} lumiere={5} />);
		return <PersoVif4 key={nom} nom={nom} {...te} pos={p} lacet={lacet} t={t + i * 0.37} ampl={0.4} expr={o.expr ?? (u > 0.3 ? "determine" : "surpris")} a={poser(a)} humeur="nerveux" vif={0.5} parties={VIF.haut} taille={o.taille}
			fantome={u2 > 0.01 ? {k: 0, corps: corpsK(t, u2)} : undefined} extraTete={o.extraTete} objetD={o.objetD} />;
	};
	const T0 = [T_RUE_L, T_RUE_L, T_RUE_L];
	return <>
		{EXTRAS.map(([x, z, lc], i) => lev("Ex" + i, i + 3, [x, 0, z], FOULE_F[i % 14], lc, T_LEVE_C(i), {ghost: i % 3 === 0 && i < 6, expr: t < T_LEVE_C(i) ? (i % 2 ? "surpris" : "peur") : "determine"}))}
		{!sansNomme && lev("Fille", 20, FILLE_V, ENFANT, 165, T_FILLE, {taille: 0.85, s: 0.16, expr: t < T_FILLE ? "surpris" : "determine"})}
		{!sansNomme && lev("Allum", 21, ALLUM_V, ALLUMEUR, 190, T_ALLUM, {bas: 22, expr: t < T_ALLUM ? "vide" : "determine", })}
		{!sansNomme && lev("Boul", 22, BOUL_V, BOULANGER, 172, T_BOUL, {expr: t < T_BOUL ? "surpris" : "determine", extraTete: <Toque />})}
		{stars}
		<group position={[ALLUM_V[0] + 0.9, 0, ALLUM_V[2] - 0.5]} rotation={[0, 0, 0.12]}><Perche /></group>
		{void T0}
	</>;
};
const NOMMES = {Fille: {p: FILLE_V, te: ENFANT, lacet: 165, t0: T_FILLE, taille: 0.85}, Allum: {p: ALLUM_V, te: ALLUMEUR, lacet: 190, t0: T_ALLUM, taille: 1}, Boul: {p: BOUL_V, te: BOULANGER, lacet: 172, t0: T_BOUL, taille: 1}};
/** Paume levée (repère du village) d'un des trois personnages nommés qui allument. */
const palmNomme = (t: number, nom: keyof typeof NOMMES): V3 => {const q = NOMMES[nom], u = lis(k01(t, q.t0 - 0.35, q.t0 + 0.05)); return palmeV(propsVif({nom, ...q.te, pos: q.p, lacet: q.lacet, t, ampl: 0.4, a: poser(LEVE_A(u, nom === "Allum" ? 22 : 0)), taille: q.taille, humeur: "nerveux", vif: 0.5, parties: VIF.haut}), -1, 0.65, 0.35);};
/** Les passants en fuite (lignes 4 et 5) : ils courent vers la caméra, de la gueule vers la porte de ville. */
const FouleCourt: React.FC<{t: number}> = ({t}) => <>
	{Array.from({length: 9}, (_, i) => {
		const x = ((i * 37) % 13 - 6) * 0.75, z0 = -34 - (i % 5) * 4.4 - Math.floor(i / 5) * 2.0, v = 6.2 + (i % 3) * 0.7, z = z0 + v * (t - L(4) + 0.3);
		if (z > 26) return null;
		return <PersoVif4 key={i} nom={"Fu" + i} {...FOULE_F[i]} pos={[x, 0, z]} lacet={0 + (x * 4)} t={t + i * 0.3} ampl={0.4} expr={i % 2 ? "horreur" : "peur"} a={poser(A_COURT(t * 1.15 + i * 0.4))} humeur="nerveux" vif={0.3} parties={VIF.haut} />;
	})}
</>;
/** Côme et ses élèves de feu : la salve part ensemble, puis ils reculent. */
const T_FLEUR = 2;
const FeuV: React.FC<{t: number; sansColonnes?: boolean; expr?: Ex}> = ({t, sansColonnes, expr}) => {
	const cible: V3 = [0, 3.3 * geantS(T_IMP - 0.01) * ECH_V, GEANT_V[2] + 0.5 * geantS(T_IMP - 0.01) * ECH_V];
	const pers = [{n: "Cm", te: COME, p: COME_V}, ...ELEVES_V.map((p, i) => ({n: "El" + i, te: ELEVES_F[i], p}))];
	const dep: Angles4 = DEBOUT_A;
	return <>
		{pers.map((q, i) => {
			const u = t - T_SALVE + (i === 0 ? 0 : 0.03 * (i % 3));
			const a = poser(lancerFeu(u, {depart: dep, variante: i % 2 ? "forge" : undefined}));
			const rc = t > T_IMP + 0.2 ? lis(k01(t, T_IMP + 0.2, T_IMP + 0.7)) : 0;
			const pos: V3 = [q.p[0], q.p[1], q.p[2] + 1.2 * rc];
			return <React.Fragment key={q.n}>
				<PersoVif4 nom={q.n} {...q.te} colBas={1} pos={pos} lacet={180} t={t + i * 0.4} ampl={0.4} expr={expr ?? (t < T_SALVE ? "determine" : t < T_IMP + 0.3 ? "colere" : "choque")} a={a} humeur="tendu" vif={0.9} parties={VIF.corps} />
				{!sansColonnes && <ColonneFeu de={[q.p[0], 4.0, q.p[2] - 1.4]} vers={[cible[0] + (i - 3) * 3.6, cible[1] + (i % 3) * 3 - 3, cible[2]]} k={salveK(t) * 1.0 === 0 ? 0 : k01(t, T_SALVE + 0.02 * i, T_IMP + 0.0)} t={t} g={i} s={0.9} />}
				{!sansColonnes && t >= T_SALVE && t < T_SALVE + 0.5 && <Feu5 p={[q.p[0], 3.4, q.p[2] - 1.2]} age={t - T_SALVE} dur={0.5} forme="nappe" s={0.7} seed={i + 2} lumiere={0} />}
			</React.Fragment>;
		})}
		{t >= T_IMP && t < T_IMP + 1.0 && <>
			<Halo p={cible} c="#ffc880" s={90 * Math.exp(-(t - T_IMP) * 3)} o={0.9} />
			<Etincelles5 p={cible} age={t - T_IMP} n={40} vitesse={30} dur={0.8} c="#ffc070" seed={7} />
		</>}
		{void T_FLEUR}
	</>;
};
const DirV: React.FC<{t: number; parle?: boolean; expr?: Ex}> = ({t, parle, expr}) => {
	const pt = lis(k01(t, T_FEU_ORD_ - 0.2, T_FEU_ORD_ + 0.15)) * (1 - lis(k01(t, T_SALVE + 0.6, T_SALVE + 1.0)));
	const a: Angles4 = {brasD: [10 + 70 * pt, 8 + 17 * pt, 20 - 14 * pt], brasG: [10, 8, 20], taille: [-2 * pt, 0, 0], cou: [-4 * pt, 0, 0], jambeD: [-6, 14, 0, 8], jambeG: [4, 10, 0, 8]};
	return <PersoVif4 nom="DirV" {...DIRECTRICE4} pos={DIR_V} lacet={180} t={t} ampl={0.4} expr={expr ?? (t < L(6) - 0.1 ? "peur" : "colere")} parle={parle ? en("directrice", t) : 0} colBas={1} a={poser(a)} humeur="fier" vif={0.8} parties={pt > 0.05 ? VIF.corps : VIF.debout} />;
};
const T_FEU_ORD_ = L(6) + 0.1;
const GROUPE_V: React.FC<{t: number}> = ({t}) => <><PassantsV t={t} /><MereV t={t} /><CrowdV t={t} /></>;
const Rue: React.FC<{t: number; zc?: number; geant?: boolean; larg?: number; ex?: (q: V3) => boolean}> = ({t, zc = 0, geant = true, larg, ex}) => <>{geant && <GeantV t={t} />}<LanternesVV t={t} zc={zc} larg={larg} ex={ex} /></>;
/** Tapis rouge assombri de moitié (nuit). */
const TapisSombre: React.FC = () => <mesh position={[0, 0.07, -5]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[5.9, 74]} /><meshBasicMaterial color="#000" transparent opacity={0.5} depthWrite={false} /></mesh>;
/** Filet d'une lanterne avalée (insert). */
const FiletLanterne: React.FC<{t: number; q: V3}> = ({t, q}) => {
	const f = Math.min(1, Math.max(0, (66 - q[2]) / 160)), t0 = T_LANT - 0.05 + (1 - f) * 2.9;
	return <Filets liste={[{src: cageV(q), t0: t0 - 0.05}]} cible={MOUTH_V(t)} t={t} dur={1.1} s={0.8} />;
};
// démonstration « lumière de partout »
const DEMO_C: V3 = [0, 0, 68];
const T_DEMO1 = T_DEMO_RING, T_DEMO2 = T_DEMO1 + 0.9;
const Demo: React.FC<{t: number}> = ({t}) => {
	const ring = lis(k01(t, T_DEMO1, T_DEMO2)), n = 10;
	return <>
		<Vil t={t} nom="Dm" te={VILLAGEOIS} p={DEMO_C} lacet={180} expr="neutre" a={pose("repos", t, {sol: false})} humeur="calme" vif={0.3} parties={VIF.souffle} />
		<OmbrePlate tenue={{...VILLAGEOIS, silhouetteSansYeux: true} as Tenue4} p={DEMO_C} dir={-90} long={Math.max(0.05, mx(1.7, 0.05, lis(k01(t, T_DEMO1 + 0.15, T_DEMO2 + 0.2))))} large={mx(1.0, 0.9, ring)} a={pose("repos", 0)} t={t} nom="OmDm" />
		<LanterneRue5 p={[5.5, 0, 68]} ry={Math.PI} on={1} t={t} g={1} />
		{Array.from({length: n}, (_, i) => {
			const a = (i / n) * Math.PI * 2 + 0.3, k = lis(k01(t, T_DEMO1 + i * 0.07, T_DEMO1 + i * 0.07 + 0.25)), q: V3 = [DEMO_C[0] + Math.cos(a) * 7.5, 2.6, DEMO_C[2] + Math.sin(a) * 7.5];
			return k > 0.02 ? <React.Fragment key={i}><mesh position={q} scale={0.4 * k}><sphereGeometry args={[1, 10, 8]} /><meshBasicMaterial color={new THREE.Color(3, 2.3, 1.3)} toneMapped={false} /></mesh><Halo p={q} c="#ffc870" s={4.5 * k} o={0.9} /></React.Fragment> : null;
		})}
		{ring > 0.05 && <><pointLight position={[0, 6, 68]} color="#ffd8a0" intensity={90 * ring} distance={26} decay={1.5} /></>}
	</>;
};

// ---------------------------------------------------------------- Côme, directrice : la dernière scène (rue vide)
const RUE_L: V3[] = [[-7.2, 0, 8], [7.2, 0, -4], [-7.2, 0, -16], [7.2, 0, -28]];
const ComeRue: React.FC<{t: number}> = ({t}) => {
	const p = comeRue(t), arret = t >= T_ARRET;
	const stop = comeRue(T_ARRET), pos0 = stop;
	const k = ombreComeRise(t), marche = t > L(33) + 0.2;
	const a = marche ? poser(ajouter(pose("marcher", t, {vitesse: 0.62, force: 0.7, sol: false}), {taille: [6, 0, 0], cou: [12, 0, 0]})) : poser({...pose("repos", t, {sol: false})});
	const L_ = LANT_COME;
	// l'ombre : à l'opposé de la lanterne (devant lui), étirée derrière lui vers la caméra ; elle reste là où elle s'est arrêtée
	const base: V3 = arret ? stop : p;
	const dir = lacetVers(L_, base);   // direction lanterne → pieds, prolongée derrière lui
	const long = 2.6;
	return <>
		<PersoVif4 nom="ComeR" {...COME} pos={p} lacet={180} t={t} ampl={0.3} expr="neutre" a={a} humeur="las" vif={0.5} parties={VIF.marche} />
		{k < 0.9 && <OmbrePlate tenue={{...COME, silhouetteSansYeux: true} as Tenue4} p={[base[0], base[1], base[2]]} dir={dir} long={long * (1 - 0.0)} large={1.15} a={pose("repos", 0)} t={t} nom="OmCm" />}
		{k > 0.01 && <OmbreLevee t={t} base={[stop[0] - 1.4, 0, stop[2] + 1.5]} k={k} />}
		{void pos0}
	</>;
};
/** L'ombre de Côme qui se redresse devant la caméra, deux yeux rouges. */
const OmbreLevee: React.FC<{t: number; base: V3; k: number}> = ({t, base, k}) => <>
	<Perso4 nom="OmCmD" {...COME} silhouette silhouetteSansYeux cheveuxReculs={0.8} extraTeteSil={<VisageRouge k={k >= 0.4 ? (k - 0.4) / 0.6 : 0} />} pos={[base[0], base[1] - 5.6 * (1 - lis(k)) , base[2]]} lacet={0} t={t} ampl={0.3} taille={1.0} a={poser(pose("repos", t, {sol: false}))} />
</>;

// ---------------------------------------------------------------- chaumière : deux oiseaux d'ombre sur le mur
import {MAT_FLAQUE_LUMIERE} from "./FlammeBlanche";
const OISEAU_P = projeter(FLAMME_CH, MAINS_OISEAU, MUR_FOND);
const ASSIS_REPOS: Angles4 = {brasD: [30, 16, 34, 0, 0], brasG: [30, 16, 34, 0, 0], cou: [-4, -6, 0]};
const birdFlight = (t: number) => lis(k01(t, T_ENVOL, T_ENVOL + 2.2));
const MereCh: React.FC<{t: number; expr?: Ex}> = ({t, expr}) => {
	const ph = t * Math.PI * 2 * 1.6, w = Math.sin(ph) * 22, k = lis(k01(t, T_OIS_M - 0.45, T_OIS_M)) * (1 - lis(k01(t, T_ENVOL + 0.5, T_ENVOL + 1.0)));
	const oiseau: Angles4 = {...pose("assis", t, {sol: false}), brasD: [102, 30, 46, 40, w], brasG: [100, -50, 48, 40, -w], cou: [-8, -22, 0], taille: [-2, 4, -10]};
	const repos: Angles4 = {...pose("assis", t, {sol: false}), ...ASSIS_REPOS};
	return <PersoVif4 nom="MereC" {...MERE4} pos={MERE_C} lacet={10 - 80 * lis(k01(t, M(30, "ensemble") - 0.3, M(30, "ensemble") + 0.1))} t={t} ampl={0.5} expr={expr ?? "tendre"} regard={[0.3, 0.4]} a={mixA(repos, oiseau, k)} humeur="calme" vif={0.4} parties={VIF.souffle} />;
};
const MiloCh: React.FC<{t: number; expr?: Ex}> = ({t, expr}) => <PersoVif4 nom="MiloC" {...MILO} pos={MILO_CH} lacet={90} t={t} ampl={0.5} expr={expr ?? [[0, "neutre"], [T_OIS_2 - 0.2, "sourire"]]} regard={[0.4, 0.1]} a={{...pose("assis", t, {sol: false}), brasD: [28, 8, 20, 30, 0], brasG: [28, 8, 20, 30, 0], cou: [-2, 0, 0]}} humeur="calme" vif={0.4} parties={VIF.souffle} />;
const Oiseaux: React.FC<{t: number}> = ({t}) => {
	const p = OISEAU_P.p, s = OISEAU_P.s, fl = birdFlight(t);
	const o1 = lis(k01(t, T_OIS_M + 0.15, T_OIS_M + 0.45)) * (1 - lis(k01(t, T_ENVOL + 1.7, T_ENVOL + 2.3)));
	const o2 = lis(k01(t, T_OIS_2, T_OIS_2 + 0.5)) * (1 - lis(k01(t, T_ENVOL + 1.7, T_ENVOL + 2.3)));
	const ph = t * Math.PI * 2 * (1.6 + 0.9 * fl);
	const x1 = p[0] + 12 * fl, y1 = p[1] + 2.0 * fl + 0.35 * Math.sin(fl * 9), b2 = lis(k01(t, T_OIS_2, T_OIS_2 + 1.2)), x2 = mx(-9.4, p[0] + 4.3, b2) + 12 * fl, y2 = mx(5.0, p[1] + 1.6, b2) + 1.2 * fl + 0.3 * Math.sin(fl * 8 + 1);
	return <>
		<mesh position={[p[0] + 2.1, p[1] + 0.8, MUR_FOND + 0.02]} scale={[11 * s, 5.2 * s, 1]} material={MAT_FLAQUE_LUMIERE} renderOrder={2}><planeGeometry args={[1, 1]} /></mesh>
		{o1 > 0.01 && <OmbreChinoise p={[x1, y1, MUR_FOND + 0.03]} taille={0.62 * s} ph={ph} o={0.88 * o1} flou={2 + s} roule={-8 * DEG + 0.12 * fl} />}
		{o2 > 0.01 && <OmbreChinoise p={[x2, y2, MUR_FOND + 0.035]} taille={0.93 * s * (0.3 + 0.7 * lis(k01(t, T_OIS_2, T_OIS_2 + 0.6)))} ph={ph + 0.9} o={1.0 * o2} flou={1.5} roule={-6 * DEG + 0.1 * fl} c="#010003" />}
	</>;
};

// ---------------------------------------------------------------- salle de jour : l'insigne
const MILO_S: V3 = [0, 0, -8], DIR_S: V3 = [-2.7, 0, -8.2];
const Insigne6: React.FC<{t: number; p: V3; lacet: number; c: string; blanc?: boolean; s?: number}> = ({t, p, lacet, c, blanc, s = 1}) => {
	const l = lacet * DEG, f: V3 = [Math.sin(l), 0, Math.cos(l)], g: V3 = [Math.cos(l), 0, -Math.sin(l)];
	return <Insigne p={[p[0] + f[0] * 0.62 + g[0] * 0.5, 3.2, p[2] + f[2] * 0.62 + g[2] * 0.5]} ry={l} c={c} blanc={blanc} s={s} t={t} />;
};
const SalleP6: React.FC<{t: number; rangee?: boolean; sansPaire?: boolean; voisins?: boolean}> = ({t, rangee, sansPaire, voisins}) => {
	const pin = lis(k01(t, T_BADGE - 0.9, T_BADGE - 0.25)) * (1 - lis(k01(t, T_BADGE + 0.1, T_BADGE + 0.5)));
	return <>
		{ALLEE.filter((e) => Math.hypot(e.x + 7.4, e.z - 1.0) > 3.2 && Math.hypot(e.x - 7.4, e.z - 1.6) > 3.2).map((e) => <PersoVif4 key={e.i} nom={"A" + e.i} {...e.tenue} pos={[e.x, 0, e.z]} lacet={e.cote > 0 ? -90 : 90} t={t + e.i * 0.37} ampl={0.35} expr={e.i % 3 ? "joie" : "sourire"} a={poser(encourager(t, e.i * 1.3 + 0.2, 0.7))} humeur="joyeux" vif={0.3} parties={VIF.haut} />)}
		{!sansPaire && <>
			<PersoVif4 nom="MiloS" {...MILO} pos={MILO_S} lacet={0} t={t} ampl={0.3} expr={[[0, "surpris"], [T_BADGE, "sourire"]]} a={poser(DEBOUT_A)} humeur="calme" vif={0.5} parties={VIF.souffle} />
			<PersoVif4 nom="DirS" {...DIRECTRICE4} pos={DIR_S} lacet={90} t={t} ampl={0.4} expr={t < T_BADGE ? "sourire" : "tendre"} parle={0} a={poser({brasD: [10 + 70 * pin, 8, 20 + 40 * pin], brasG: [10, 8, 20], taille: [3 * pin, 0, 0], cou: [-4, 0, 0]})} humeur="fier" vif={0.7} parties={VIF.corps} />
			{t > T_BADGE - 0.3 && <Insigne6 t={t} p={MILO_S} lacet={0} c="#fff" blanc s={0.7 + 0.2 * Math.exp(-Math.max(0, t - T_BADGE) * 4)} />}
		</>}
		{voisins && [2, 3].map((j) => <React.Fragment key={j}><PersoVif4 nom={"VS" + j} {...ELEVE_SALLE[j]} pos={[(j - 1) * 2.6, 0, -8]} lacet={0} t={t + j} ampl={0.4} expr="sourire" a={poser(DEBOUT_A)} humeur="calme" vif={0.6} parties={VIF.souffle} /><Insigne6 t={t} p={[(j - 1) * 2.6, 0, -8]} lacet={0} c={COUL_INSIGNE[j]} s={1.3} /></React.Fragment>)}
		<PersoVif4 nom="ComeS" {...COME} pos={[-7.4, 0, 1.0]} lacet={90} t={t} ampl={0.4} expr="colere" a={poser(pose("brasCroises", t, {sol: false}))} humeur="fier" vif={0.8} parties={VIF.corps} />
		<PersoVif4 nom="ZephS" {...ZEPHINE} pos={[7.4, 0, 1.6]} lacet={-90} t={t} ampl={0.4} expr="sourire" a={poser(encourager(t, 2.2, 0.5))} humeur="joyeux" vif={0.5} parties={VIF.haut} />
		{rangee && ELEVE_SALLE.slice(0, 4).map((te, i) => <React.Fragment key={i}>
			<PersoVif4 nom={"RS" + i} {...te} pos={[-3.9 + i * 2.6, 0, -3.5]} lacet={0} t={t + i * 0.4} ampl={0.4} expr="sourire" a={poser(DEBOUT_A)} humeur="calme" vif={0.6} parties={VIF.souffle} />
			<Insigne6 t={t} p={[-3.9 + i * 2.6, 0, -3.5]} lacet={0} c={COUL_INSIGNE[i]} s={1.4} />
		</React.Fragment>)}
	</>;
};

// ---------------------------------------------------------------- la tour : le livre fermé depuis mille ans
const SET: V3 = [0, 150, 260];
const DIR_FEN: V3 = [SET[0], SET[1], SET[2] - 2.4];
const MAT_FOND = new THREE.MeshStandardMaterial({color: "#1a1318", roughness: 0.95, side: THREE.BackSide});
const T_LIVRE0 = T_LIVRE, T_LIVRE1 = T_LIVRE + 0.9;
const FenetreTour: React.FC<{t: number; expr?: Ex}> = ({t, expr}) => {
	const pm = matJeu("nuit-pierre", pierre2("bleue", PAL.bleue, "#262836", 6), 6, {relief: 1.1});
	const ouvert = lis(k01(t, T_LIVRE0, T_LIVRE1)), baisse = lis(k01(t, T_LIVRE0 - 0.5, T_LIVRE0)) * (1 - lis(k01(t, L(32) - 0.1, L(32) + 0.35)));
	return <>
		<mesh geometry={murPerce(14, 18, 1.0, [{x: 0, y: 9.3, w: 2.8, h: 2.2, k: 1.5}])} material={pm} position={[SET[0], SET[1] - 6, SET[2]]} />
		<mesh geometry={boite(3.6, 0.22, 1.5)} material={pm} position={[SET[0], SET[1] + 3.2, SET[2] + 0.15]} />
		<mesh material={MAT_FOND} position={[SET[0], SET[1] + 4, SET[2] - 4.2]}><boxGeometry args={[9, 9, 7]} /></mesh>
		<pointLight position={[SET[0] + 0.5, SET[1] + 4.6, SET[2] + 0.9]} color="#ffc880" intensity={12} distance={6} decay={1.6} />
		<Grimoire p={[SET[0] + 0.35, SET[1] + 3.31, SET[2] + 0.2]} ouvert={ouvert} t={t} ry={Math.PI} s={1.15} />
		<Bougie p={[SET[0] + 1.0, SET[1] + 3.31, SET[2] + 0.45]} h={0.42} t={t} g={2} lumiere={10} />
		{ouvert > 0.05 && t < T_LIVRE0 + 1.7 && <Poussiere5 p={[SET[0] + 0.3, SET[1] + 3.6, SET[2] + 0.2]} age={t - T_LIVRE0 - 0.1} n={5} rayon={1.2} dur={1.6} taille={0.12} c="#e8d8bc" seed={9} />}
		<PersoVif4 nom="DirT" {...DIRECTRICE4} pos={DIR_FEN} lacet={0} t={t} ampl={0.3} expr={expr ?? (t < L(32) ? "determine" : "peur")} parle={t > L(32) && t < L(32, 1) + 0.2 ? en("directrice", t) : 0} regard={t > M(32, "Où") - 0.2 ? [0.1, 0.8] : [0.15, -0.22]}
			a={poser({brasD: [30 + 20 * baisse, 6, 22, 30, 0], brasG: [24, 6, 20, 30, 0], cou: [2 + 26 * baisse, -6 * baisse, 0], taille: [8 * baisse, 0, 0]})} humeur="calme" vif={0.4} parties={VIF.souffle} />
	</>;
};

/** Sol de la terrasse recouvert de 1,2 cm : le dessus du bloc de pierre de `TerrasseNuit` est dans le même plan que sa dalle (z-fighting : le sol changeait de motif d'une image à l'autre, plan 25a). */
const SolTerrasse: React.FC = () => {
	const sol = matJeu("ter-sol", dalles2("terrasse", ["#5e6278", "#686c84", "#555a70", "#72768e"], "#1e2030", 4, 1024, 0.3, 0.1), 9, {rug: 0.85, relief: 1.2});
	return <mesh geometry={boite(2 * TERRASSE.C, 0.2, 2 * TERRASSE.C)} material={sol} position={[0, -0.088, 0]} receiveShadow />;
};
// ---------------------------------------------------------------- plans
import type {Vue as VueP} from "./FlammeBlanche";
type Pl = Plan & {decor?: (t: number) => React.ReactNode; suivi?: (t: number) => {de: V3; vers: V3; fov?: number; flou?: number}; sujetF?: (t: number) => V3; eclF?: (t: number) => Partial<Eclairage4Props>};
const Vw = (de: V3, vers: V3, fov = 46, a?: V3, aVers?: V3, flou = 0): VueP => ({de, vers, a, aVers, fov, flou});
type JeuP = Pl["jeu"];
const TP = (n: string, t: number, vue: VueP, jeu: JeuP, o: Partial<Pl> = {}): Pl => ({n, t, lieu: TE, vue, sujet: null, ecl: NUIT_CLAIRE, jeu, ...o});
const VP = (n: string, t: number, vue: VueP, jeu: JeuP, o: Partial<Pl> = {}): Pl => ({n, t, lieu: VI, vue, sujet: null, ecl: NUIT_V, jeu, ...o});
const GROS = (c: V3, az: number, d: number, o: Parameters<typeof gros>[3] = {}) => gros(c, az, d, {flou: 5, pas: 1.0, fov: 34, ...o});
const HM = (t: number): V3 => HEAD(miloPosT(t));
const MT_HEAD = HEAD(MILO_T), MR_HEAD = HEAD(MERLON);
const AZ = 218;   // Milo regarde la ville (−z) : la caméra le prend de face, un peu à sa gauche, la main droite (+x) du côté opposé
const T_3B0 = L(3) + 0.2;
const FIL_FEU: Filet[] = Array.from({length: 9}, (_, i) => ({src: [(hash(i, 1) - 0.5) * 70, 6 + hash(i, 2) * 38, -32 - hash(i, 3) * 20] as V3, t0: L(9) - 0.2 + i * 0.16, c: "#ff9a40"}));
const FeuMange: React.FC<{t: number; terrasse?: boolean}> = ({t}) => <Filets liste={FIL_FEU} cible={gueuleP(geantPos(t), 0, geantS(t))} t={t} dur={0.7} s={2.2} />;
const PLANS_RAW: Pl[] = [
	// ======================================== ligne 0 : « Dans ce monde, plus ta lumière est forte… plus ton ombre est grande. »
	TP("0a", 0, Vw([5, 6, -17.5], [0, 16, -110], 45, [3, 6.2, -21], [0, 17, -110]), ({t}) => <TerMonde t={t} sansMilo />, {ecl: {...NUIT_CLAIRE, force: 1.15}}),
	TP("0b", L(0) + 0.7, Vw([-8, -3, -66], [0, 17.5, -105], 62, [-6, -2, -70], [0, 18, -105]), ({t}) => <><TerMonde t={t} sansMilo /><Lune p={[4, 95, -185]} d={42} /></>),
	TP("0c", L(0) + 1.55, Vw([12, 25, -42], [0, 19.5, -105], 38, [8, 26, -48], [0, 20, -105]), ({t}) => <TerMonde t={t} sansMilo />),
	// ligne 1 : « Et la mienne venait d'éteindre toute la ville. »
	TP("1a", L(1) - 0.05, GROS(MT_HEAD, AZ, 10.5, {dy: -0.3, flou: 2}), ({t}) => <><TerMonde t={t} luneP /><OmbreP6 tenue={MILO} p={[125, -18, 100]} lacet={-133} t={t} s={9.5} a={corpsOmbre(t)} paup={1} sourire={1} bouche={0.5} /></>, {sujet: MT_HEAD, rayon: 2.6, ecl: {...NUIT_CLAIRE, forcePerso: 1.7}}),
	TP("1b", M(1, "toute") - 0.2, Vw([3, 8, -6], [0, 13, -100], 58, [2, 8.5, -9], [0, 15, -104]), ({t}) => <TerMonde t={t} sansMilo />),
	// ligne 2 (l'Orbe) : « Mille ans enfermée dans une orbe. Ce soir, je mange toutes vos lumières. »
	TP("2a", L(2) - 0.05, Vw([0, 24, -60], [0, 20.6, -103], 44, [0, 24.5, -66], [0, 21, -103]), ({t}) => <TerMonde t={t} sansMilo />),
	// v4 : insert de l'orbe fissurée et vide (salle de l'académie la nuit, lune par les vitraux), sur « Mille ans enfermée dans une orbe »
	{n: "2b", t: M(2, "enfermée") - 0.1, lieu: SA, vue: Vw([2.4, 4.7, -13.6], [0, 3.9, -22], 38, [0.9, 4.3, -15.8], [0, 3.85, -22]), sujet: null, rayon: 3, ecl: ECL_ORBE_VIDE, jeu: () => null,
		decor: (t) => <><GrandeSalle t={t} bougies={0} foule={false} eleves={false} orbeK={0} orbeFissure nuit /><pointLight position={[SALLE2.orbe[0] + 5.5, 8.5, SALLE2.orbe[2] + 8]} color="#cfd8ff" intensity={110} distance={30} decay={1.5} /><pointLight position={[SALLE2.orbe[0] - 4, 3.6, SALLE2.orbe[2] + 5]} color="#8a9cff" intensity={22} distance={14} decay={1.5} /></>},
	TP("2c", M(2, "Ce") - 0.05, Vw([6, 22, -62], [0, 21, -103], 40, [4, 22.5, -68], [0, 21.5, -103]), ({t}) => <TerMonde t={t} sansMilo />),
	// v4 : 3/4 de côté, plan moyen (épaules, ville en dessous), très différent du gros plan 2c
	TP("2d", M(2, "mange") - 0.2, Vw([-34, 26, -70], [0, 19.5, -105], 46, [-30, 27, -72], [0, 20, -105]), ({t}) => <TerMonde t={t} sansMilo />),
	// ligne 3 : « Elle avalait les lanternes, les torches, les fenêtres. Rue après rue. »
	TP("3a", L(3) - 0.05, Vw([0, 10, -30], [0, 22, -110], 56, [0, 12, -36], [0, 22, -110]), ({t}) => <TerMonde t={t} sansMilo />),
	// v4 : dans le même plan, le noir de l'ombre (vrilles à liseré violet, masse noire, nappe au sol) arrive sur la lanterne, l'enveloppe, et la flamme meurt
	VP("3b", T_3B0, Vw([-3.4, 4.6, -80.5], [-6.1, 5.0, -88], 40, [-3.9, 4.9, -81.5], [-6.0, 5.1, -88]), ({t}) => {
		const u = k01(t, T_3B0, T_3B0 + 0.42), r = k01(t, T_3B0 + 0.45, T_3B0 + 0.65), on = (1 - lis(k01(u, 0.55, 0.9)));
		return <><Rue t={t} zc={-84} geant={false} ex={(q) => q[0] < 0 && q[2] === -88} /><LanterneRue5 p={[-7.2, 0, -88]} ry={0} on={on} t={t} g={11} /><NoirAvale c={cageV([-7.2, 0, -88])} sol={[-7.2, 0, -88]} u={u} r={r} t={t} /></>;
	}, {sujet: null, ecl: {...NUIT_V, force: 1.1}}),
	TP("3c", M(3, "torches") - 0.2, Vw([-8.5, 5.8, -12.5], [-14.8, 5.4, -18.8], 40, [-9.5, 6, -13.5], [-14.8, 5.6, -18.8]), ({t}) => <><TerMonde t={t} sansMilo /><NoirAvale c={[-14.5, 6.1, -18.5]} sol={[-14.5, 0, -18.5]} nappe={false} dec={[5, 1, 6]} u={k01(t, M(3, "torches") - 0.17, M(3, "torches") + 0.33)} t={t} /></>),
	// v4 : une rangée de fenêtres allumées qui s'éteignent en vague vers l'ombre (flash violet-blanc froid), tête entière dans le cadre
	TP("3d", M(3, "fenêtres") - 0.1, Vw([12, 5, -14], [-2, -4, -100], 64, [9, 5.5, -20], [-2, -3.5, -100]), ({t}) => <TerMonde t={t} sansMilo />),
	TP("3e", M(3, "Rue") - 0.1, Vw([0, 30, -6], [0, -18, -90], 60, [0, 36, -4], [0, -18, -86]), ({t}) => <TerMonde t={t} sansMilo />),
	// ligne 4 : « Puis elle s'est mise à avaler les ombres des gens. Et sans ombre… on s'efface. »
	VP("4a", L(4) - 0.04, Vw([0, 2, 6], [0, 100, -100], 60, [0, 2.2, 4], [0, 102, -100]), ({t}) => <><Rue t={t} zc={-10} /><FouleCourt t={t} /></>, {sujet: null}),
	// v4 : 3/4 face, ruban épais qui monte au-dessus du sous-titre
	VP("4b", T_RUB0 - 0.2, Vw([5.5, 3.6, -2.2], [-4.2, 3.4, 8], 48, [5.0, 3.8, -1.2], [-4.2, 3.6, 8]), ({t}) => <><Rue t={t} zc={8} geant={false} /><PassantsV t={t} ids={[0]} big mains={false} /></>, {sujetF: () => [-4.2, 3.4, 8], rayon: 4, ecl: {...NUIT_V, forcePerso: 1.6}}),
	VP("4c", M(4, "gens") - 0.1, Vw([0, 2, 36], [0, 100, -100], 62, [0, 2.4, 38], [0, 104, -100]), ({t}) => <><Rue t={t} zc={0} /><PassantsV t={t} /><MereV t={t} /></>),
	VP("4d", M(4, "Et") - 0.1, GROS(HEAD([-1, 0, -2]), 205, 10, {dy: -0.1, pas: 2.2, fov: 32, tourne: 14, flou: 0, vy: -0.68}), ({t}) => <><Rue t={t} zc={-2} geant={false} /><PassantsV t={t} ids={[2]} /></>, {sujet: HEAD([-1, 0, -2]), rayon: 2.6, st: 1250, ecl: {...NUIT_V, forcePerso: 1.9}}),
	// v4 : deux figurants translucides au centre, éclairés par la lune
	VP("4e", M(4, "s'efface") - 0.2, Vw([0, 3.3, -10], [0, 3.1, 2], 46, [0.3, 3.5, -9], [0, 3.1, 2]), ({t}) => <><Rue t={t} zc={2} geant={false} /><PassantsV t={t} ids={[1, 4]} mains={false} at={{1: [-1.7, 0, 1.2], 4: [1.9, 0, 2.6]}} /></>, {sujet: [0, 4, 1.8], rayon: 4, ecl: {...NUIT_V, forcePerso: 3, source: {p: [0, 8, -4], c: "#b8c4ff", i: 110, portee: 22}}}),
	// ligne 5 : « La première qu'elle a tirée, c'était celle de ma mère. »
	// v4 : 3/4 face, caméra devant elle (côté ville), plan tenu avec un lent rapprochement ; le ruban d'ombre part de ses pieds dans le même plan
	VP("5a", L(5) - 0.04, Vw([-5.0, 4.2, 5.6], [1.2, 2.9, 14], 50, [-3.6, 4.0, 7.6], [1.2, 3.2, 14]), ({t}) => <><Rue t={t} zc={10} /><MereV t={t} /></>, {sujet: HEAD(MERE_V, 4.3), rayon: 3, ecl: {...NUIT_V, forcePerso: 1.8}}),
	TP("5c", M(5, "mère") - 0.25, GROS(MT_HEAD, AZ, 10.5, {dy: -0.2, pas: 0.9}), ({t}) => <TerMonde t={t} luneP />, {sujetF: (t) => HM(t), rayon: 2.6, ecl: {...NUIT_CLAIRE, forcePerso: 1.7}}),
	// ligne 6 : « Le feu ! Toute l'académie, brûlez-la ! »
	VP("6a", L(6) - 0.03, GROS(HEAD(DIR_V, 4.9), 230, 9.5, {fov: 32, dy: -0.4, pas: 1.0, vy: -0.65}), ({t}) => <><Rue t={t} zc={-14} geant={false} /><DirV t={t} parle /></>, {sujet: HEAD(DIR_V, 4.9), rayon: 2.8, st: 1250, ecl: {...NUIT_V, forcePerso: 1.8}}),
	VP("6b", M(6, "l'académie") - 0.1, Vw([-4, 2, 6], [0, 96, -100], 58, [-3, 2.2, 3], [0, 100, -100]), ({t}) => <><Rue t={t} zc={-14} /><DirV t={t} parle /><FeuV t={t} sansColonnes /></>, {sujet: null}),
	VP("6c", M(6, "brûlez-la") - 0.25, GROS(HEAD(DIR_V, 4.9), 200, 7.5, {fov: 36, dy: -0.4, pas: 1.4, tourne: 12, vy: -0.6}), ({t}) => <><Rue t={t} zc={-14} geant={false} /><DirV t={t} parle /></>, {sujet: HEAD(DIR_V, 4.9), rayon: 2.8, st: 1250, ecl: {...NUIT_V, forcePerso: 1.8}}),
	// ligne 7 : « Côme et tous les élèves de feu ont tiré en même temps. »
	VP("7a", M(7, "élèves") - 0.15, GROS(HEAD(COME_V, 4.75), 205, 10, {dy: -0.3, pas: 1.4, fov: 32, vy: -0.68}), ({t}) => <><Rue t={t} zc={-24} geant={false} /><FeuV t={t} sansColonnes /></>, {sujet: HEAD(COME_V, 4.75), rayon: 2.6, st: 1250, ecl: {...NUIT_V, forcePerso: 1.8, source: {p: [-1.3, 4, -27], c: "#ff9a40", i: 10, portee: 10}}}),
	VP("7b", L(7) - 0.03, Vw([0, 3.6, -44], [0, 4.4, -26], 52, [0, 3.8, -42], [0, 4.4, -26]), ({t}) => <><Rue t={t} zc={-26} geant={false} /><FeuV t={t} sansColonnes /></>, {sujet: [0, 4.4, -24], rayon: 8, ecl: {...NUIT_V, forcePerso: 1.6}}),
	VP("7c", M(7, "tiré") - 0.2, Vw([5, 3.0, -6], [0, 18, -70], 58, [4, 3.4, -6.5], [0, 22, -70]), ({t}) => <><Rue t={t} zc={-30} /><FeuV t={t} /></>, {sujet: null, ecl: {...NUIT_V, force: 1.1}}),
	// ligne 8 : « L'ombre a doublé. Plus on l'éclairait… plus elle grandissait. »
	TP("8a", T_IMP - 0.12, Vw([4, 6, -17.5], [0, 26, -110], 68, [2.5, 6.2, -20], [0, 30, -110]), ({t}) => <TerMonde t={t} sansMilo />, {chocs: [T_IMP]}),
	// v4 : 3/4 de loin, tête, yeux et épaules entiers dans le cadre, lune et halo derrière la silhouette (l'ancien plan de rue était presque noir)
	TP("8b", M(8, "Plus") - 0.15, Vw([-45, 10, -10], [0, 43, -105], 62, [-43, 11, -14], [0, 44, -105]), ({t}) => <><TerMonde t={t} sansMilo /><Lune p={[63, 130, -238]} d={90} /></>, {chocs: [T_IMP]}),
	VP("8c", M(8, "grandissait") - 0.4, GROS(HEAD(COME_V, 4.75), 195, 10, {dy: -0.3, pas: 0.5, fov: 32}), ({t}) => <><Rue t={t} zc={-24} geant={false} /><FeuV t={t} sansColonnes /></>, {sujet: HEAD(COME_V, 4.75), rayon: 2.6, ecl: {...NUIT_V, forcePerso: 1.8, source: {p: [-1.3, 4, -28], c: "#ff9a40", i: 12, portee: 10}}}),
	// ligne 9 (l'Orbe) : « Encore. Votre feu me nourrit. »
	TP("9a", L(9) - 0.04, Vw([0, 70, -26], [0, 60, -100], 40, [0, 72, -32], [0, 60.5, -100]), ({t}) => <><TerMonde t={t} sansMilo /><FeuMange t={t} /></>),
	TP("9b", M(9, "nourrit") - 0.5, Vw([-20, 14, -40], [0, 48, -108], 60, [-14, 16, -46], [0, 50, -108]), ({t}) => <><TerMonde t={t} sansMilo /><FeuMange t={t} /></>),
	// ligne 10 : « Contre une ombre, une lumière forte ne sert à rien. »
	TP("10a", L(10) - 0.03, GROS(MT_HEAD, AZ, 10.5, {dy: -0.9, pas: 1.1}), ({t}) => <TerMonde t={t} luneP />, {sujet: MT_HEAD, rayon: 2.6, ecl: {...NUIT_CLAIRE, forcePerso: 1.7}}),
	TP("10b", M(10, "lumière") - 0.2, Vw([-6, 2.4, -20.4], [1.0, 1.8, -15.5], 52, [-5.6, 2.6, -20.0], [1.2, 1.8, -15.5]), ({t}) => <><TerMonde t={t} sansGeant sansVille />
		<OmbrePlate tenue={{...MILO, silhouetteSansYeux: true} as Tenue4} p={MILO_T} dir={90} long={1.5} large={1.0} a={pose("repos", 0)} t={t} nom="OmMilo" />
		<Lumiere5 p={mainTer(t, 1, 0.65, 0.3)} age={t - (M(10, "lumière") - 0.5)} dur={20} forme="etoile" s={0.3} lumiere={10} /></>, {sujetF: (t) => HM(t), rayon: 3, ecl: {...NUIT_CLAIRE, force: 1.2, forcePerso: 1.6}}),
	// ligne 11 : « Il fallait une lumière qui vient de partout à la fois. Celle-là ne fait pas d'ombre. »
	VP("11a", T_DEMO - 0.03, Vw([2.8, 22, 69], [2.4, 0, 68], 44, [2.6, 21, 69.2], [2.4, 0, 68]), ({t}) => <><Demo t={t} /></>, {ecl: {...NUIT_V, force: 1.15}}),
	VP("11b", T_DEMO_RING - 0.1, Vw([0.4, 34, 69.4], [0, 0, 68], 46, [0.3, 33, 69.4], [0, 0, 68]), ({t}) => <><Demo t={t} /></>, {ecl: {...NUIT_V, force: 1.15}}),
	VP("11c", M(11, "Celle-là") - 0.1, Vw([0.3, 33, 69.4], [0, 0, 68], 46, [0.2, 32, 69.4], [0, 0, 68]), ({t}) => <><Demo t={t} /></>, {ecl: {...NUIT_V, force: 1.15}}),
	// ligne 12 : « Alors je suis monté sur le plus haut toit, et j'ai crié. »
	TP("12a", L(12) - 0.03, Vw([-4, 1.4, -26.5], [-0.2, 4.6, -20], 46, [-3.6, 1.8, -26], [-0.2, 6.0, -21]), ({t}) => <TerMonde t={t} luneP />, {sujetF: (t) => HM(t), rayon: 3, ecl: {...NUIT_CLAIRE, forcePerso: 1.6}}),
	TP("12b", M(12, "crié") - 0.45, GROS(MR_HEAD, AZ, 11, {dy: -0.9, pas: 1.4, fov: 38}), ({t}) => <TerMonde t={t} luneP />, {sujetF: (t) => HM(t), rayon: 2.8, ecl: {...NUIT_CLAIRE, forcePerso: 1.7}}),
	// ligne 13 : « Tous ceux qui ont la lumière… allumez-vous ! »
	TP("13a", L(13) - 0.03, GROS(MR_HEAD, AZ, 10.5, {dy: -0.8, pas: 1.3, fov: 36}), ({t}) => <TerMonde t={t} luneP />, {sujetF: (t) => HM(t), rayon: 2.6, ecl: {...NUIT_CLAIRE, forcePerso: 1.7}}),
	TP("13b", M(13, "allumez-vous") - 0.35, Vw([0, -2, -52], [-0.2, 7, -22], 56, [0, -1, -48], [-0.2, 8, -22]), ({t}) => <><TerMonde t={t} sansGeant luneP /><Lumiere5 p={mainTer(t, -1, 0.7, 0.3)} age={t - (M(13, "allumez-vous") - 0.3)} dur={30} forme="etoile" s={0.5} lumiere={14} /></>),
	// ligne 14 : « Personne n'a bougé. La lumière, c'est le pouvoir des allumeurs. Des gens comme moi. »
	VP("14a", L(14) - 0.03, Vw([0, 4.4, 12], [0, 4.6, 32], 50, [0, 4.6, 14], [0, 4.6, 32]), ({t}) => <><Rue t={t} zc={26} geant={false} /><CrowdV t={t} /></>, {sujet: [0, 4.6, 26], rayon: 9, ecl: {...NUIT_V, forcePerso: 1.5}}),
	VP("14b", M(14, "pouvoir") - 0.25, GROS([ALLUM_V[0], 3.4, ALLUM_V[2]], 215, 10.5, {dy: 0, pas: 1.2, fov: 36}), ({t}) => <><Rue t={t} zc={24} geant={false} /><CrowdV t={t} /></>, {sujet: [ALLUM_V[0], 3.6, ALLUM_V[2]], rayon: 3, ecl: {...NUIT_V, forcePerso: 1.9}}),
	TP("14c", M(14, "Des") - 0.1, GROS(MR_HEAD, AZ, 9.5, {dy: -0.8, pas: 0.9, fov: 34}), ({t}) => <TerMonde t={t} luneP />, {sujetF: (t) => HM(t), rayon: 2.6, ecl: {...NUIT_CLAIRE, forcePerso: 1.8}}),
	// ligne 15 : « Puis une fillette a levé la main. Une toute petite lueur. »
	VP("15a", L(15) - 0.03, GROS(HEAD(FILLE_V, 3.9), 195, 10, {dy: -0.1, pas: 1.0, fov: 32}), ({t}) => <><Rue t={t} zc={24} geant={false} /><CrowdV t={t} /></>, {sujet: HEAD(FILLE_V, 3.9), rayon: 2.4, ecl: {...NUIT_V, forcePerso: 1.9}}),
	VP("15b", M(15, "toute") - 0.15, Vw([0, 0, 0], [0, 0, 1], 26), ({t}) => <><Rue t={t} zc={24} geant={false} /><CrowdV t={t} /></>, {suivi: (t) => {const h = palmNomme(t, "Fille"); return {de: [h[0] - 1.6, h[1] + 0.5, h[2] - 2.4], vers: h, fov: 26, flou: 0};}, sujetF: (t) => palmNomme(t, "Fille"), rayon: 2.0, ecl: {...NUIT_V, force: 0.8, forcePerso: 0.6}}),
	// ligne 16 : « Puis l'allumeur. Puis le boulanger. Puis toute la rue. »
	VP("16a", L(16) - 0.03, GROS([ALLUM_V[0], 3.4, ALLUM_V[2]], 215, 10.5, {dy: 0, pas: 1.2, fov: 36}), ({t}) => <><Rue t={t} zc={24} geant={false} /><CrowdV t={t} /></>, {sujet: [ALLUM_V[0], 3.6, ALLUM_V[2]], rayon: 3, ecl: {...NUIT_V, forcePerso: 1.9}}),
	VP("16b", M(16, "boulanger") - 0.15, GROS([BOUL_V[0], 3.4, BOUL_V[2]], 195, 9.5, {dy: 0, pas: 1.2, fov: 36}), ({t}) => <><Rue t={t} zc={28} geant={false} /><CrowdV t={t} /></>, {sujet: [BOUL_V[0], 3.6, BOUL_V[2]], rayon: 3, ecl: {...NUIT_V, forcePerso: 1.9}}),
	VP("16c", M(16, "toute") - 0.15, Vw([0, 5, 6], [0, 6.5, 42], 64, [0, 5.4, 8], [0, 6.5, 42]), ({t}) => <><Rue t={t} zc={30} larg={40} geant={false} /><CrowdV t={t} /></>, {sujet: [0, 4.6, 30], rayon: 12, ecl: {...NUIT_V, forcePerso: 1.5}}),
	// ligne 17 : « Même ma mère a allumé sa bougie. »
	VP("17a", L(17) - 0.03, GROS(HEAD(MERE_V, 4.3), MERE_LAC + 28, 10, {dy: -0.3, pas: 0.9, fov: 32}), ({t}) => <><Rue t={t} zc={14} geant={false} /><MereV t={t} opaque /></>, {sujet: HEAD(MERE_V, 4.3), rayon: 2.6, ecl: {...NUIT_V, forcePerso: 1.7, source: {p: [MERE_V[0] - 0.4, 3.9, MERE_V[2] - 1.3], c: "#ffb060", i: 9, portee: 6}}}),
	TP("17b", M(17, "bougie") - 0.1, GROS(MR_HEAD, AZ, 9.5, {dy: -0.3, pas: 0.9, fov: 34}), ({t}) => <TerMonde t={t} luneP />, {sujetF: (t) => HM(t), rayon: 2.6, ecl: {...NUIT_CLAIRE, forcePerso: 1.8}}),
	// ligne 18 : « Mille lumières. Dix mille. De tous les côtés à la fois. »
	TP("18a", L(18) - 0.03, Vw([0, 28, -10], [0, -16, -90], 60, [0, 30, -12], [0, -16, -94]), ({t}) => <TerMonde t={t} sansMilo />),
	TP("18b", M(18, "Dix") - 0.1, Vw([-20, 24, -20], [10, -14, -90], 66, [-16, 26, -22], [10, -14, -92]), ({t}) => <TerMonde t={t} sansMilo />),
	TP("18c", M(18, "De") - 0.12, Vw([0, 46, 10], [0, -18, -100], 74, [0, 52, 12], [0, -18, -104]), ({t}) => <TerMonde t={t} sansMilo />),
	// ligne 19 : « Et sous dix mille lumières… plus rien n'avait d'ombre. »
	VP("19a", L(19) - 0.03, Vw([0, 26, 8], [0, 0, 30], 56, [1.2, 9, 21], [1.2, 0.6, 27]), ({t}) => <><Rue t={t} zc={20} geant={false} /><MereV t={t} opaque /><CrowdV t={t} />{[-0.8, 0.2, 4.2, 5.2].map((a, i) => {const q: V3 = [MERE_V[0] + Math.cos(a) * 3.0, 0.5, MERE_V[2] + Math.sin(a) * 3.0]; return <React.Fragment key={i}><mesh position={q} scale={0.25}><sphereGeometry args={[1, 10, 8]} /><meshBasicMaterial color={new THREE.Color(3, 2.3, 1.3)} toneMapped={false} /></mesh><Halo p={q} c="#ffc870" s={1.3} o={0.8} /></React.Fragment>;})}</>, {sujet: null, kf: (k) => k, ecl: {...NUIT_V, force: 1.3}}),
	// ligne 20 : « Même pas elle. »
	TP("20a", L(20) - 0.03, Vw([3, 6, -17.5], [0, 30, -110], 70, [2.5, 6.2, -19], [0, 34, -110]), ({t}) => <TerMonde t={t} sansMilo />),
	// ligne 21 (l'Orbe) : « Non… Non ! »
	TP("21a", L(21) - 0.03, Vw([0, 80, -26], [0, 62, -100], 46, [0, 82, -32], [0, 62.5, -100]), ({t}) => <TerMonde t={t} sansMilo />),
	TP("21b", M(21, "Non", 0, 1) - 0.1, Vw([-24, 20, -40], [0, 45, -108], 62, [-18, 22, -46], [0, 46, -108]), ({t}) => <TerMonde t={t} sansMilo />),
	// ligne 22 : « J'ai pris toutes ces lumières dans ma main. Elles sont devenues blanches. »
	TP("22a", L(22) - 0.05, Vw([7, 6.5, -12.5], [0, 6, -26], 52, [6, 6.5, -13.5], [0, 7, -26]), ({t}) => <TerMonde t={t} />, {sujetF: (t) => HM(t), rayon: 3, ecl: {...NUIT_CLAIRE, forcePerso: 1.5}}),
	TP("22b", M(22, "main") - 0.4, GROS(MR_HEAD, 14, 12, {dy: -0.7, pas: 0.9, fov: 40, flou: 0}), ({t}) => <TerMonde t={t} />, {sujetF: (t) => HM(t), rayon: 2.8, ecl: {...NUIT_CLAIRE, forcePerso: 1.3}}),
	TP("22c", T_BLANC - 0.15, GROS(MR_HEAD, 10, 12, {dy: -0.7, pas: 0.7, fov: 40, flou: 0}), ({t}) => <TerMonde t={t} />, {sujetF: (t) => HM(t), rayon: 2.8, ecl: {...NUIT_CLAIRE, forcePerso: 1.1}}),
	// ligne 23 : « Une flamme blanche. Et je l'ai posée sur son cœur. »
	TP("23a", L(23) - 0.03, GROS(MR_HEAD, 10, 12, {dy: -0.7, pas: 0.7, fov: 40, flou: 0}), ({t}) => <TerMonde t={t} />, {sujetF: (t) => HM(t), rayon: 2.8, ecl: {...NUIT_CLAIRE, force: 0.8, forcePerso: 0.9, etal: {expo: 0.9}}}),
	TP("23b", T_SAUT0 - 0.12, Vw([0, 0, 0], [0, 0, 1], 56), ({t}) => <TerMonde t={t} />, {suivi: (t) => {const m = miloPosT(t); return {de: [36, 10 + (m[1] - 2) * 0.5, mx(-30, m[2], 0.5)], vers: [m[0], m[1] + 3.5, m[2] - 4], fov: 56, flou: 0};}}),
	// ligne 24 : « Elle n'a pas disparu. Elle a rendu toutes les ombres. »
	TP("24a", L(24) - 0.03, Vw([4, 6, -17.5], [0, 30, -110], 70, [2.5, 6.4, -19], [0, 34, -110]), ({t}) => <TerMonde t={t} sansMilo />),
	VP("24b", M(24, "rendu") - 0.35, Vw([0, 34, 30], [0, 0, 4], 62, [0, 30, 26], [0, 0, 4]), ({t}) => <><Rue t={t} zc={6} geant={false} /><PassantsV t={t} big /><MereV t={t} /><CrowdV t={t} /></>, {ecl: {...NUIT_V, force: 1.3}}),
	VP("24c", M(24, "toutes") - 0.2, Vw([0, 0, 0], [0, 0, 1], 30), ({t}) => <><Rue t={t} zc={14} geant={false} /><MereV t={t} /></>, {suivi: (t) => {const q = mereV(t), a = palmeV(q, -1, 0.3, 0), b = palmeV(q, 1, 0.3, 0), m: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; return {de: [m[0] - 3.4, m[1] + 0.8, m[2] - 6.2], vers: m, fov: 32, flou: 0};}, sujetF: (t) => {const q = mereV(t), a = palmeV(q, -1, 0.3, 0); return a;}, rayon: 2.8, st: 1250, ecl: {...NUIT_V, forcePerso: 1.7}}),
	// ligne 25 : « Puis elle est redevenue petite. Juste assez pour tenir derrière moi. »
	TP("25a", L(25) - 0.03, Vw([10, 14, 32], [0, 10, -50], 56, [8, 12, 30], [0, 8, -50]), ({t}) => <TerMonde t={t} />),
	TP("25b", M(25, "Juste") - 0.1, GROS([0, 5.1, -13.8], AZ - 8, 12.5, {fov: 38, dy: -0.6, pas: 0.9}), ({t}) => <TerMonde t={t} luneP />, {sujet: [0, 4.4, -13.8], rayon: 5, ecl: {...NUIT_CLAIRE, forcePerso: 1.8}}),
	// ligne 26 (l'Orbe) : « Tu aurais pu me détruire. Pourquoi ? »
	TP("26a", L(26) - 0.03, GROS([0.2, 5.0, -13.6], AZ - 12, 12.5, {fov: 38, dy: 0.2, pas: 0.7}), ({t}) => <TerMonde t={t} luneP />, {sujet: [0.2, 4.8, -13.6], rayon: 4, ecl: {...NUIT_CLAIRE, forcePerso: 1.8}}),
	TP("26b", M(26, "Pourquoi") - 0.5, GROS(MT_HEAD, AZ, 10.2, {dy: -0.2, pas: 0.9}), ({t}) => <TerMonde t={t} luneP />, {sujet: MT_HEAD, rayon: 2.6, ecl: {...NUIT_CLAIRE, forcePerso: 1.7}}),
	// ligne 27 : « Parce qu'une lumière sans ombre, ça n'existe pas. »
	TP("27a", L(27) - 0.03, GROS(MT_HEAD, AZ - 4, 9.4, {dy: -0.2, pas: 1.3, fov: 33}), ({t}) => <TerMonde t={t} luneP />, {sujet: MT_HEAD, rayon: 2.6, ecl: {...NUIT_CLAIRE, forcePerso: 1.8}}),
	TP("27b", L(28) - 0.55, Vw([1.2, 5.5, -3], [1.2, 17, -50], 54, [1.2, 5.5, -4], [1.2, 17, -50]), ({t}) => <TerMonde t={t} />),
	// ligne 28 : « Le lendemain, la directrice m'a donné l'insigne de l'académie. Le premier insigne blanc de l'histoire. »
	{n: "28a", t: L(28) - 0.04, lieu: SA, vue: Vw([6, 4.6, -1.5], [-1, 4, -8], 44, [5.2, 4.6, -3], [-1, 4, -8]), sujet: [-1, 4, -8], rayon: 6, ecl: {forcePerso: 1.5}, jeu: ({t}) => <SalleP6 t={t} />},
	{n: "28b", t: T_BADGE - 0.25, lieu: SA, vue: Vw([1.9, 3.9, -2.4], [0.5, 3.2, -7.6], 28, [1.6, 3.8, -3.2], [0.5, 3.2, -7.6]), sujetF: () => [0.4, 3.4, -7.6], rayon: 2.4, ecl: {forcePerso: 1.2}, jeu: ({t}) => <SalleP6 t={t} />},
	{n: "28c", t: M(28, "Le", 0, 1) - 0.8, lieu: SA, vue: Vw([0, 7, 12], [0, 4, -9], 56, [0, 6, 9], [0, 4, -9]), sujet: null, ecl: {forcePerso: 1.2}, jeu: ({t}) => <SalleP6 t={t} />},
	{n: "28d", t: M(28, "premier") - 0.15, lieu: SA, vue: Vw([-5, 3.4, 5], [-1, 3.2, -3.5], 36, [5, 3.4, 5], [1, 3.2, -3.5]), sujet: null, ecl: {forcePerso: 1.2}, jeu: ({t}) => <SalleP6 t={t} rangee sansPaire />},
	{n: "28e", t: M(28, "blanc") - 0.45, lieu: SA, vue: GROS([-7.4, 3.6, 1.0], 90, 10.5, {fov: 36, dy: 0, pas: 0.6, flou: 2}), sujet: [-7.4, 4.2, 1.0], rayon: 2.6, ecl: {forcePerso: 1.7}, jeu: ({t}) => <SalleP6 t={t} />},
	{n: "28g", t: M(28, "blanc") - 0.05, lieu: SA, vue: GROS([7.4, 3.6, 1.6], -90, 10.5, {fov: 36, dy: 0, pas: 0.6, flou: 2}), sujet: [7.4, 4.2, 1.6], rayon: 2.6, ecl: {forcePerso: 1.7}, jeu: ({t}) => <SalleP6 t={t} />},
	{n: "28f", t: M(28, "blanc") + 0.3, lieu: SA, vue: Vw([2.8, 3.8, -2.4], [2.6, 3.3, -8], 42, [2.6, 3.8, -3.0], [2.6, 3.3, -8]), sujet: null, ecl: {forcePerso: 1.2}, jeu: ({t}) => <SalleP6 t={t} voisins />},
	// ligne 29 : « Le soir, ma mère a fait un oiseau sur le mur. Mon ombre en a fait un deuxième. »
	{n: "29a", t: L(29) - 0.03, lieu: CH, vue: Vw([4.4, 7.4, 4.2], [-5.0, 7.0, -7.5], 44, [3.6, 7.4, 3.4], [-4.8, 7.0, -7.5]), sujet: null, st: 800, ecl: ECL_REF.bougie, jeu: ({t}) => <><MereCh t={t} /><MiloCh t={t} /><Oiseaux t={t} /></>},
	{n: "29b", t: M(29, "mère") - 0.05, lieu: CH, vue: Vw([5.6, 6.6, 4.2], [-3.6, 3.8, -3.8], 54, [4.2, 6.1, 2.8], [-3.6, 3.9, -4.0]), sujet: [-2.8, 5.2, -6.0], rayon: 4, ecl: {...ECL_REF.bougie, forcePerso: 0.8}, jeu: ({t}) => <><MereCh t={t} /><MiloCh t={t} /><Oiseaux t={t} /></>},
	{n: "29b2", t: M(29, "mère") + 0.45, lieu: CH, vue: Vw([-0.5, 7.2, -1.2], [-6.5, 7.0, -7.5], 28, [-0.8, 7.2, -1.6], [-6.5, 7.0, -7.5]), sujet: null, ecl: ECL_REF.bougie, jeu: ({t}) => <><MereCh t={t} /><MiloCh t={t} /><Oiseaux t={t} /></>},
	{n: "29c", t: M(29, "Mon") - 0.12, lieu: CH, vue: Vw([6.5, 7.4, 6.0], [-5.8, 7.3, -7.5], 54, [6.0, 7.4, 5.4], [-5.6, 7.3, -7.5]), sujet: null, ecl: ECL_REF.bougie, jeu: ({t}) => <><MereCh t={t} /><MiloCh t={t} /><Oiseaux t={t} /></>},
	{n: "29d", t: M(29, "deuxième") - 0.2, lieu: CH, vue: GROS([MILO_CH[0], MILO_CH[1] + 4.7, MILO_CH[2]], 45, 9.5, {flou: 5, pas: 2.4, tourne: 14}), sujet: [MILO_CH[0], MILO_CH[1] + 4.7, MILO_CH[2]], rayon: 2.4, ecl: {...ECL_REF.bougie, forcePerso: 0.9}, jeu: ({t}) => <><MereCh t={t} /><MiloCh t={t} /><Oiseaux t={t} /></>},
	// ligne 30 : « Et ils se sont envolés ensemble. »
	{n: "30a", t: L(30) - 0.03, lieu: CH, vue: Vw([3.4, 7.4, 5.2], [-1.0, 7.6, -7.5], 56, [2.8, 7.4, 4.6], [0.4, 8.0, -7.5]), sujet: null, ecl: ECL_REF.bougie, jeu: ({t}) => <><MereCh t={t} /><MiloCh t={t} /><Oiseaux t={t} /></>},
	{n: "30b", t: M(30, "ensemble") - 0.1, lieu: CH, vue: Vw([-4.8, 6.2, 5.0], [-4.8, 4.8, -4.6], 46, [-4.8, 6.0, 4.4], [-4.8, 4.8, -4.6]), sujet: [-4.8, 5.0, -4.6], rayon: 5, ecl: {...ECL_REF.bougie, forcePerso: 0.9}, jeu: ({t}) => <><MereCh t={t} expr="tendre" /><MiloCh t={t} expr="tendre" /><Oiseaux t={t} /></>},
	// ligne 31 : « Mais dans sa tour, la directrice a ouvert un livre fermé depuis mille ans. »
	TP("31a", L(31) - 0.03, Vw([0, 154, 294], [0, 153, 260], 30, [0, 153.6, 276], [0, 153, 260]), ({t}) => <FenetreTour t={t} />, {ecl: {...NUIT_CLAIRE, force: 1.0}}),
	TP("31c", T_LIVRE - 0.35, Vw([0.45, 157.4, 260.0], [0.45, 153.35, 260.2], 58, [0.45, 156.8, 260.15], [0.45, 153.35, 260.2]), ({t}) => <FenetreTour t={t} />, {sujet: [0.3, 153.5, 260.2], rayon: 3.0, ecl: {...NUIT_CLAIRE, force: 0.9, forcePerso: 1.0}}),
	// ligne 32 (la directrice) : « Il y avait deux ombres. Où est la deuxième ? »
	TP("32a", L(32) - 0.03, GROS([0, 155.3, 257.95], 20, 8.5, {fov: 32, dy: 0, pas: 0.9, vy: -0.5}), ({t}) => <FenetreTour t={t} />, {sujet: [0, 155.1, 257.95], rayon: 2.4, st: 1250, ecl: {...NUIT_CLAIRE, force: 0.9, forcePerso: 1.7}}),
	TP("32b", M(32, "Où") - 0.15, GROS([0, 155.6, 257.95], -22, 8.8, {fov: 32, dy: -0.8, pas: 0.9, vy: -0.5}), ({t}) => <FenetreTour t={t} />, {sujet: [0, 155.1, 257.95], rayon: 2.4, st: 1250, ecl: {...NUIT_CLAIRE, force: 0.6, forcePerso: 1.2}}),
	// ligne 33 : « Dans la rue, Côme rentrait seul. Et derrière lui, son ombre s'est arrêtée. »
	VP("33a", L(33) - 0.03, Vw([0.2, 1.4, 36], [0, 5.6, 0], 36, [0.4, 1.6, 16], [0.4, 5.3, 1]), ({t}) => <><LanternesVV t={t} zc={-10} /><LanterneRue5 p={LANT_COME} ry={0} on={1} t={t} g={2} /><pointLight position={[0.6, 7, -6]} color="#ffc880" intensity={90} distance={36} decay={1.4} /><ComeRue t={t} /></>, {sujet: null, kf: (k) => k * k, ecl: {...NUIT_V, force: 0.9}}),
];
const sombre = (p: Pl): Pl => p.t < T_RISE0 && (p.lieu === TE || p.lieu === VI) && p.n !== "2b" ? {...p, ecl: {...p.ecl, ...(p.lieu === TE ? SOMBRE_TER : SOMBRE_VIL)}} : p;
export const PLANS: Pl[] = PLANS_RAW.map(sombre).sort((a, b) => a.t - b.t);

// ---------------------------------------------------------------- scène
const CamLibre = React.createContext<{de: V3; vers: V3; fov?: number} | null>(null);
const Scene: React.FC<{t: number; repere?: boolean}> = ({t: tv, repere}) => {
	const pret = usePret4(), libre = React.useContext(CamLibre);
	const t = Math.min(tv, FIN_P6 - 0.02);
	let i = 0; for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j;
	const p = PLANS[i], fin = i + 1 < PLANS.length ? PLANS[i + 1].t : FIN_P6, d = t - p.t, k = d / (fin - p.t);
	const Lx = LIEUX[p.lieu], O = Lx.O;
	const w = (q: V3) => V(q[0] + O[0], q[1] + O[1], q[2] + O[2]);
	const sv = libre ? {de: libre.de, vers: libre.vers, fov: libre.fov ?? 40, flou: 0} : p.suivi?.(t);
	const vue: Vue4 = sv ? {de: w(sv.de), vers: w(sv.vers), fov: sv.fov ?? p.vue.fov, flou: sv.flou ?? p.vue.flou, penche: p.vue.penche, secousse: choc(t, p.chocs)}
		: {de: w(p.vue.de), vers: w(p.vue.vers), a: p.vue.a ? w(p.vue.a) : undefined, aVers: p.vue.aVers ? w(p.vue.aVers) : undefined, fov: p.vue.fov, flou: p.vue.flou, penche: p.vue.penche, secousse: choc(t, p.chocs)};
	const kc = sv ? 0 : (p.kf ?? vif)(k);
	const cam = cibleVue(vue, kc);
	const sujet = p.sujetF ? w(p.sujetF(t)) : p.sujet === null ? null : p.sujet ? w(p.sujet) : cam;
	const net = sujet ?? cam;
	let decor: React.ReactNode;
	if (p.lieu === "terrasse") decor = <><TerrasseNuit t={t} ville lum={lumVille(t)} flash={flashFen(t)} lueur={t < T_RISE0 ? "#04061a" : undefined} collines={t < T_RISE0 ? ["#16301f", "#183822", "#122a1a", "#1c3a24"] : undefined} /><SolTerrasse /></>;
	else if (p.lieu === "village") decor = <Lx.Comp t={t} {...({nuit: p.n === "33a" ? 2 : 1} as object)} />;
	else decor = <Lx.Comp t={t} />;
	if (p.decor) decor = p.decor(t);
	const ef = p.eclF ? p.eclF(t) : {};
	return (<>
		<Cam4 v={vue} k={kc} t={t} />
		<Eclairage4 amb="salle" {...Lx.ecl} {...p.ecl} {...ef} etal={{...(p.ecl?.etal ?? {}), ...(ef.etal ?? {})}} ombreFixe cible={(sujet ?? cam).toArray() as V3} sujets={sujet ? [sujet] : []} rayon={p.rayon ?? 3} flou={vue.flou ?? 0} net={net} />
		<group position={O}>
			{decor}
			{pret && p.jeu({t, d, k, dur: fin - p.t})}
		</group>
		{repere && sujet ? <mesh position={sujet} renderOrder={999}><sphereGeometry args={[0.72, 24, 16]} /><meshBasicMaterial color="#ff00ff" depthTest={false} toneMapped={false} /></mesh> : null}
	</>);
};

// ---------------------------------------------------------------- texte de la règle du monde, compteur, sous-titres, voiles
const REGLES: {t0: number; t1: number; l1: string; l2: string}[] = [
	{t0: 0, t1: L(1, 1) + 0.2, l1: "PLUS DE LUMIÈRE", l2: "= PLUS D'OMBRE"},
	{t0: T_IMP - 0.05, t1: L(8, 1) + 0.15, l1: "PLUS DE FEU", l2: "= PLUS D'OMBRE"},
	{t0: T_DEMO + 0.15, t1: L(11, 1) + 0.25, l1: "LUMIÈRE DE PARTOUT", l2: "= ZÉRO OMBRE"},
];
const TXT_STYLE: React.CSSProperties = {fontFamily: "Outfit", fontWeight: 900, color: "#ffd93b", WebkitTextStroke: "14px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", textAlign: "center", lineHeight: 1.04};
const Regles: React.FC<{t: number}> = ({t}) => {
	const r = REGLES.find((q) => t >= q.t0 && t < q.t1);
	const c0 = M(18, "Mille") - 0.08, c1 = L(19) + 0.2;
	return <>
		{r && <AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: 205}}>
			<div style={{...TXT_STYLE, fontSize: 84, transform: `scale(${interpolate(spring({frame: Math.round((t - r.t0) * 30), fps: 30, config: {damping: 12, stiffness: 240, mass: 0.5}}), [0, 1], [0.75, 1])})`}}>{r.l1}<br />{r.l2}</div>
		</AbsoluteFill>}
		{t >= c0 && t < c1 && <AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: 200}}>
			<div style={{...TXT_STYLE, fontSize: 170, transform: `scale(${interpolate(spring({frame: Math.round((t - c0) * 30), fps: 30, config: {damping: 12, stiffness: 240, mass: 0.5}}), [0, 1], [0.75, 1])})`}}>{formatCompteur(compteur(t))}</div>
			<div style={{...TXT_STYLE, fontSize: 64, WebkitTextStroke: "11px #0d0d10", color: "#fff4c8"}}>LUMIÈRES</div>
		</AbsoluteFill>}
	</>;
};
type Mot = {mot: string; debut: number; fin: number; ligne: number};
const MOTS = (mots as {mots: Mot[]}).mots;
type Bloc = {m: string; debut: number; fin: number};
const BLOCS: Bloc[] = (() => {
	const out: Bloc[] = [];
	for (let i = 0; i < MOTS.length; i++) {
		const a = MOTS[i], b = MOTS[i + 1];
		if (b && b.ligne === a.ligne && a.mot.length + b.mot.length <= 10 && b.debut - a.fin < 0.25) {out.push({m: `${a.mot} ${b.mot}`, debut: a.debut, fin: b.fin}); i++;}
		else out.push({m: a.mot, debut: a.debut, fin: a.fin});
	}
	return out;
})();
const COUL: [RegExp, string][] = [[/flamme|feu|bougie|brûlez/i, "#ff8a4a"], [/ombre|noir|éteindre|Non|yeux/i, "#9b8cff"], [/lumière|lanternes|torches|fenêtres|lueur|blanche|lumières/i, "#fff4c8"], [/mère|Côme|insigne|directrice|oiseau|livre/i, "#ffd93b"]];
/** v4 : plans sur le visage violet de l'ombre : les mots restent blancs (le violet ne se lit pas sur la gueule). */
const SUR_OMBRE = new Set(["0a", "0b", "0c", "1a", "1b", "2a", "2c", "2d", "9a", "9b", "20a", "21a", "21b"]);
const SousTitres: React.FC<{f: number}> = ({f}) => {
	const t = f / 30;
	if (t > FIN_P6 - 0.12) return null;
	let j = -1; for (let q = 0; q < BLOCS.length; q++) if (t >= BLOCS[q].debut - 0.03) j = q; else break;
	if (j < 0) return null;
	const b = BLOCS[j], suiv = BLOCS[j + 1];
	if (t > Math.min(b.fin + 0.55, suiv ? suiv.debut : 1e9)) return null;
	let pi = 0; for (let q = 0; q < PLANS.length; q++) if (t >= PLANS[q].t) pi = q;
	const s = interpolate(spring({frame: Math.max(0, Math.round((t - (b.debut - 0.03)) * 30)), fps: 30, config: {damping: 12, stiffness: 260, mass: 0.5}}), [0, 1], [0.9, 1]);
	const c = SUR_OMBRE.has(PLANS[pi].n) ? "#ffffff" : COUL.find(([r]) => r.test(b.m))?.[1] ?? "#ffffff";
	return (
		<AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: PLANS[pi].st ?? 1250}}>
			<div style={{transform: `scale(${s})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 104, lineHeight: 1, color: c, WebkitTextStroke: "16px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", textAlign: "center", maxWidth: 1000}}>{b.m}</div>
		</AbsoluteFill>
	);
};
const Voiles: React.FC<{t: number}> = ({t}) => {
	const fl = (t0: number, f = 0.5, d = 0.07) => t >= t0 && t < t0 + d ? f * (1 - (t - t0) / d) : 0;
	const flash = fl(T_IMP, 0.3) + fl(T_BLANC, 0.3) + fl(T_POSE, 0.4) + fl(T_ONDE, 0.3);
	const haut = lis(k01(t, L(33) - 0.2, L(33) + 0.8));
	return <>{flash > 0 && <AbsoluteFill style={{backgroundColor: "#fff4e0", opacity: Math.min(0.7, flash)}} />}{haut > 0.01 && <AbsoluteFill style={{background: "linear-gradient(to bottom, rgba(0,0,6,0.92) 0%, rgba(0,0,6,0.85) 28%, rgba(0,0,6,0) 48%)", opacity: haut}} />}</>;
};
const rendu = (t: number, repere = false) => (
	<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
		<Scene t={t} repere={repere} />
	</ThreeCanvas>
);
export const FlammeP6: React.FC = () => {
	const f = useCurrentFrame(), {fps} = useVideoConfig(), t = f / fps;
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			{rendu(t)}
			<Voiles t={t} />
			<Regles t={t} />
			<SousTitres f={f} />
			<Audio src={staticFile(`ep/${SLUG}/voice.mp3`)} />
			{!(getInputProps() as {sansBruitages?: boolean}).sansBruitages && <Audio src={staticFile(`ep/${SLUG}/bruitages.mp3`)} />}
		</AbsoluteFill>
	);
};
export const N_RELECTURE_P6 = PLANS.length * 3;
export const PLANS_P6 = PLANS.map((p) => ({n: p.n, t: p.t}));
const POS3 = [0.12, 0.5, 0.92];
export const RelectureFlammeP6: React.FC<{pos?: number; liste?: [string, number][]; pas?: number; repere?: boolean; sansTexte?: boolean; temps?: number[]; libre?: [number, V3, V3, number][]}> = ({pos, liste, pas, repere, sansTexte, temps, libre}) => {
	const f = useCurrentFrame(), N = PLANS.length;
	let i = f % N, u = pos ?? POS3[Math.floor(f / N) % 3];
	if (liste) {const e = liste[Math.min(f, liste.length - 1)]; i = Math.max(0, PLANS.findIndex((q) => q.n === e[0])); u = e[1];}
	let t = 0;
	if (libre) {const e = libre[Math.min(f, libre.length - 1)]; return <AbsoluteFill style={{backgroundColor: "#000"}}><CamLibre.Provider value={{de: e[1], vers: e[2], fov: e[3]}}>{rendu(e[0])}</CamLibre.Provider></AbsoluteFill>;}
	if (temps) {t = Math.min(temps[Math.min(f, temps.length - 1)], FIN_P6 - 0.02); i = 0; for (let j = 0; j < N; j++) if (t >= PLANS[j].t) i = j; u = (t - PLANS[i].t) / ((i + 1 < N ? PLANS[i + 1].t : FIN_P6) - PLANS[i].t);}
	else if (pas) {t = Math.min(f * pas, FIN_P6 - 0.02); i = 0; for (let j = 0; j < N; j++) if (t >= PLANS[j].t) i = j; u = (t - PLANS[i].t) / ((i + 1 < N ? PLANS[i + 1].t : FIN_P6) - PLANS[i].t);}
	else {const a = PLANS[i].t, b = i + 1 < N ? PLANS[i + 1].t : FIN_P6; t = a + (b - a) * u;}
	if (repere) return <AbsoluteFill style={{backgroundColor: "#000"}}>{rendu(t, true)}</AbsoluteFill>;
	if (sansTexte) return <AbsoluteFill style={{backgroundColor: "#000"}}>{rendu(t)}<Voiles t={t} /></AbsoluteFill>;
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			{rendu(t)}
			<Voiles t={t} />
			<Regles t={t} />
			<SousTitres f={Math.round(t * 30)} />
			<div style={{position: "absolute", top: 40, left: 40, fontSize: 90, fontFamily: "Outfit", fontWeight: 900, color: "#fff", WebkitTextStroke: "8px #000", paintOrder: "stroke fill"}}>{PLANS[i].n}<span style={{fontSize: 50}}> {Math.round(u * 100)}%</span></div>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- contrôle des distances (outils/controle_distance_p6.sh)
/** Personnages présents (centres, repère du lieu) d'après le plan qui filme ; 2,6 entre centres. Village : passants, mère, foule, fillette, allumeur, boulanger, directrice, Côme et ses élèves. */
const camPos = (p: Pl, t: number): {de: V3; vers: V3} => {
	const fin = (() => {const i = PLANS.indexOf(p); return i + 1 < PLANS.length ? PLANS[i + 1].t : FIN_P6;})(), k = (t - p.t) / (fin - p.t), sv = p.suivi?.(t);
	if (sv) return {de: sv.de, vers: sv.vers};
	const kc = (p.kf ?? vif)(k), u = kc * kc * (3 - 2 * kc), a = p.vue.a ?? p.vue.de, av = p.vue.aVers ?? p.vue.vers;
	return {de: [mx(p.vue.de[0], a[0], u), mx(p.vue.de[1], a[1], u), mx(p.vue.de[2], a[2], u)], vers: [mx(p.vue.vers[0], av[0], u), mx(p.vue.vers[1], av[1], u), mx(p.vue.vers[2], av[2], u)]};
};
export const controleP6 = (dt = 1 / 30) => {
	const bad: string[] = []; let min = 1e9, quand = "";
	for (let t = 0; t < FIN_P6; t += dt) {
		let pi = 0; for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) pi = j;
		const p = PLANS[pi], A: {n: string; p: V3}[] = [];
		if (p.lieu === "village" && !p.n.startsWith("33")) {
			const n = p.n, num = parseInt(n);
			if (num === 4 || n === "24b") for (const q of PASSANTS_V) A.push({n: "Pa" + q.i, p: q.p});
			if (["4c", "4e", "5a", "5b", "17a", "19a", "19b", "24b", "24c"].includes(n)) A.push({n: "Mere", p: MERE_V});
			if (num === 14 || num === 15 || num === 16 || n === "19a" || n === "24b") {EXTRAS.forEach(([x, z], i) => A.push({n: "Ex" + i, p: [x, 0, z]})); A.push({n: "Fille", p: FILLE_V}, {n: "Allum", p: ALLUM_V}, {n: "Boul", p: BOUL_V});}
			if (num === 6 || num === 7 || num === 8) {A.push({n: "Dir", p: DIR_V}, {n: "Come", p: COME_V}); ELEVES_V.forEach((q, i) => A.push({n: "El" + i, p: q}));}
			if (num === 11) A.push({n: "Demo", p: DEMO_C});
			if (n === "4e") A.push({n: "Vo", p: [1.6, 0, -0.4]});
		} else if (p.lieu === "terrasse" && p.vue.de[1] < 100) {
			if (!(t > T_SHRINK0 - 1 && false)) A.push({n: "Milo", p: miloPosT(t)});
			if (t > T_SHRINK1) A.push({n: "Ombre", p: OMBRE_FIN});
		} else if (p.lieu === "village") {
			A.push({n: "Come", p: comeRue(t)});
		}
		for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) {
			const a = A[i], b = A[j], d = Math.hypot(a.p[0] - b.p[0], a.p[2] - b.p[2]);
			if (d - 2.6 < min) {min = d - 2.6; quand = `${t.toFixed(2)} ${p.n} ${a.n}/${b.n} ${d.toFixed(2)}`;}
			if (d < 2.6 - 1e-6) bad.push(`${t.toFixed(2)} s, plan ${p.n} : ${a.n} / ${b.n} = ${d.toFixed(2)} < 2,6`);
		}
		// caméra : aucun personnage à moins de 3 unités sauf le sujet voulu (celui qui est le plus proche du point visé)
		if (A.length && p.lieu !== "salle") {
			const c = camPos(p, t), cible = p.sujetF ? p.sujetF(t) : p.sujet ?? c.vers;
			let sujet = ""; let ds = 1e9;
			for (const q of A) {const d = Math.hypot(q.p[0] - cible[0], q.p[2] - cible[2]); if (d < ds) {ds = d; sujet = q.n;}}
			for (const q of A) {
				const d = Math.hypot(q.p[0] - c.de[0], q.p[1] + 2.5 - c.de[1], q.p[2] - c.de[2]);
				const dh = Math.hypot(q.p[0] - c.de[0], q.p[2] - c.de[2]);
				if (q.n !== sujet && (d < 3 || dh < 3) && c.de[1] < 12) bad.push(`${t.toFixed(2)} s, plan ${p.n} : ${q.n} à ${dh.toFixed(2)} de la caméra`);
				const sp = A.find((w) => w.n === sujet);
				if (sp && q.n !== sujet && c.de[1] < 12 && (p.sujet || p.sujetF) && !["16c", "25b", "26a"].includes(p.n)) {const vx = sp.p[0] - c.de[0], vz = sp.p[2] - c.de[2], L2 = vx * vx + vz * vz, u = ((q.p[0] - c.de[0]) * vx + (q.p[2] - c.de[2]) * vz) / (L2 || 1); if (u > 0 && u < 1) {const dl = Math.hypot(c.de[0] + vx * u - q.p[0], c.de[2] + vz * u - q.p[2]); if (dl < 1.6) bad.push(`${t.toFixed(2)} s, plan ${p.n} : ${q.n} devant ${sujet} (${dl.toFixed(2)})`);}}
			}
		}
	}
	return {bad: [...new Set(bad.map((b) => b.replace(/^[\d.]+ s, /, "").replace(/ = [\d.]+ < 2,6| à [\d.]+ de la caméra/, "")))], min, quand};
};
// ---------------------------------------------------------------- fiche de contrôle du visage de l'ombre (v3, 20/12/2026) : une image par vignette
type FV = {nom: string; az: number; el?: number; sm: number; bo: number; paup?: number; tord?: number; pale?: number; rouge?: boolean; d?: number; libre?: {de: V3; vers: V3; fov: number}};
export const FICHE_VISAGE_P6: FV[] = [
	{nom: "face, sourire", az: 0, sm: 1, bo: 0.0},
	{nom: "3/4 (45), sourire", az: 45, sm: 1, bo: 0.0},
	{nom: "profil (80), sourire", az: 80, sm: 1, bo: 0.0},
	{nom: "contre-plongee 0b, gueule", az: 0, sm: 0, bo: 0.9, libre: {de: [-8, -3, -66], vers: [0, 46, -110], fov: 62}},
	{nom: "face, gueule ouverte", az: 0, sm: 0, bo: 0.95},
	{nom: "3/4 (45), gueule", az: 45, sm: 0, bo: 0.95},
	{nom: "yeux plisses (9a)", az: 0, sm: 1, bo: 0.05, paup: 0.45},
	{nom: "peur (21a)", az: 0, sm: 0, bo: 0.55, tord: 1, pale: 0.85},
	{nom: "pale 0,5", az: 0, sm: 0, bo: 0.3, tord: 0.3, pale: 0.5},
	{nom: "sourire>gueule 0", az: 0, sm: 1, bo: 0},
	{nom: "sourire>gueule 0,5", az: 0, sm: 0.7, bo: 0.5},
	{nom: "sourire>gueule 1", az: 0, sm: 0.4, bo: 1},
	{nom: "yeux rouges (Come) face", az: 0, sm: 0, bo: 0, rouge: true},
	{nom: "yeux rouges 3/4", az: 40, sm: 0, bo: 0, rouge: true},
];
export const FicheVisageOmbreP6: React.FC = () => {
	const f = useCurrentFrame(), c = FICHE_VISAGE_P6[Math.min(Math.max(f - 1, 0), FICHE_VISAGE_P6.length - 1)], t = 0.4;
	const Lx = LIEUX[c.rouge ? "village" : "terrasse"], O = Lx.O, w = (q: V3) => V(q[0] + O[0], q[1] + O[1], q[2] + O[2]);
	const s = 9.5, tete: V3 = c.rouge ? [0, 4.6, 0] : [GEANT_T[0], GEANT_T[1] + 4.6 * s, GEANT_T[2]];
	const d = c.rouge ? 7 : 52, az = c.az * Math.PI / 180, ec = c.rouge ? (NUIT_V as Partial<Eclairage4Props>) : {...NUIT_CLAIRE, force: 1.15};
	const vue: Vue4 = c.libre ? {de: w(c.libre.de), vers: w(c.libre.vers), fov: c.libre.fov, flou: 0} : {de: w([tete[0] + Math.sin(az) * d, tete[1] + 1, tete[2] + Math.cos(az) * d]), vers: w(tete), fov: 34, flou: 0};
	const cam = cibleVue(vue, 0), sujet = w(tete);
	return <AbsoluteFill style={{backgroundColor: "#000"}}><ThreeCanvas width={720} height={1280} shadows dpr={1} gl={{antialias: false}}>
		<Cam4 v={vue} k={0} t={t} />
		<Eclairage4 amb="salle" {...Lx.ecl} {...ec} cible={sujet.toArray() as V3} sujets={[sujet]} rayon={c.rouge ? 3 : 14} flou={0} net={sujet} />
		<group position={O}>
			{c.rouge ? <>
				<Lx.Comp t={t} {...({nuit: 2} as object)} />
				<pointLight position={[0.6, 7, -6]} color="#ffc880" intensity={90} distance={36} decay={1.4} />
				<Perso4 nom="OmCmD" {...COME} silhouette silhouetteSansYeux cheveuxReculs={0.8} extraTeteSil={<VisageRouge k={1} />} pos={[0, 0, 0]} lacet={0} t={t} ampl={0.3} taille={1.0} a={poser(pose("repos", t, {sol: false}))} />
			</> : <>
				<TerrasseNuit t={t} ville lum={lumVille(t)} />
				<OmbreP6 tenue={MILO} p={GEANT_T} lacet={0} t={t} s={s} a={corpsOmbre(t)} paup={c.paup ?? 1} sourire={c.sm} bouche={c.bo} pale={c.pale ?? 0} tord={c.tord ?? 0} />
			</>}
		</group>
		{void cam}
	</ThreeCanvas></AbsoluteFill>;
};
void [Anneau5, Etincelles5, Feu5, Poussiere5, ADDITIF, lancerLumiere, recul, sautille, COURBES, T_ARRET, T_FENETRE, T_ORBE0, T_ORBE1, T_FEN, T_RUE, T_MERE_OMB, T_PALE0, T_SHRINK0, mx, S0, GEANT_T, matUni, DIRECTRICE4, OFFRE_A, lanterneOn, k01, hash, lacetVers, ENFANT_LUM, T_RENDU];
