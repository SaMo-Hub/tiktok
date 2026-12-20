// « La boule à neige » partie 1 : « La lettre » (v06-boule-neige-p1, chaîne ville-absurde, 18/12/2026) : épisode t4 complet, 9:16, ~80 s + carton.
// Plan de fabrication : episodes/v06-boule-neige-p1/plan-fabrication.md. Références : docs/episodes/v06-boule-neige.md. Une seule horloge : la voix.
// Structure copiée de Lutins.tsx : un plan = {n, t, lieu (boule | piece), vue (repère LOCAL), lum, lp (props de LieuBoule), jeu}. Seul Léo parle (voix off).
// Sans musique : voix + bruitages.
import React from "react";
import {AbsoluteFill, Audio, Sequence, getInputProps, interpolate, spring, staticFile, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Angles4, Perso4, Perso4Props, Tenue4, repereMain4, usePret4} from "./Perso4";
import {PersoVif4, Vif} from "./PersoVif4";
import {Humeur, Partie, VIF, bruit} from "./Anim4";
import {Cam4, V, V3, Vue4} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {BOULE, ECL_BOULE, LieuBoule, PropsLieuBoule, cm, eclAllumage, hautVerre, surSphere} from "./LieuBoule";
import {FeuilleVivants, LeoAuVerre, MainEnfant, etatSecousse, poseEmporte, POSE_COLLE} from "./AccessoiresBoule";
import {Agrafeuse, Cadeau, Ceinture, Echarpe, EtalCroissants, FumeeCheminees, LettreRoulee, LettreVille, LivreEte, Medailles, PagesListe, PieceMaison, PropsPiece, RouleauDents, StatueDoree, Stylo, TableLettre, Visseuse} from "./AccessoiresBouleP1";
import {LEO_HIVER, MAIRE_HIVER, figurantHiver} from "./TroupeHiver";
import {BOULANGER, MAMAN} from "./TroupeLutins";
import {Biscotte, BiscotteProps} from "./Biscotte";
import {pose, poser} from "./Poses4";
import {CleGeante, FILLE, GEANT, Geant, PERE_NOEL, PN_FILLE_ECART, POINTS_VISAGE, POSE_LOUPE, POSE_MAIN_TETE, POSE_PINCE, POSE_COLLE as POSE_COLLE_F, TeteAuVerre, echelleRapetisse, noircir, poseClaque, poseRirePN} from "./PersosBoule";
import {CadeauBoite, CadeauCeinture, CadeauEcharpe, ConvoiNoel, Croquette, FeuilleFille, GuirlandeFissure, LaitBiscuits, LettrePliee, Loupe, PINCE_DOIGTS, PagesCharbon, Pouf, TRAINEAU_PLACE, TubeColle, etatConvoi, kFente, pointMain, posPNCheminee} from "./AccessoiresBouleV3";
import {AttelageNoel} from "../../../../bibliotheque/three/objets/TraineauNoel";
import {EclairClaque, Etincelles} from "../../../../bibliotheque/three/effets/Etincelles";
import mots from "../../episodes/v06-boule-neige-p1/mots.json";
import lignesVoix from "../../episodes/v06-boule-neige-p1/lignes.json";

const SLUG = "v06-boule-neige-p1";
// ---------------------------------------------------------------- horloge : la voix
const LG = lignesVoix as {debut: number; fin: number; qui: string}[];
type Mot = {mot: string; debut: number; fin: number; ligne: number; fp?: boolean};
const MT = (mots as {mots: Mot[]}).mots.map((m) => ({...m}));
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
export const T_NOIR = LG[29].fin + 1.5;
const T_FIGE = T_NOIR;
const FIN = T_NOIR + 0.3;
export const DUREE_BOULE = Math.round(FIN * 30) / 30;
const rad = THREE.MathUtils.degToRad;
const cl = THREE.MathUtils.clamp;
const k01 = (t: number, a: number, b: number) => cl((t - a) / (b - a), 0, 1);
const lis = (k: number) => k * k * (3 - 2 * k);
const mx = (a: number, b: number, s: number) => a + (b - a) * s;
const sin = Math.sin;
const invLis = (u: number) => 0.5 - Math.sin(Math.asin(1 - 2 * cl(u, 0, 1)) / 3);
const vif = (k: number) => invLis(1 - Math.pow(1 - cl(k, 0, 1), 1.7));
const lineaire = (k: number) => invLis(k);
const lerp3 = (a: V3, b: V3, s: number): V3 => [mx(a[0], b[0], s), mx(a[1], b[1], s), mx(a[2], b[2], s)];

// ---------------------------------------------------------------- secousses (la main d'enfant) et heure
const T_SEC = [M(1, "quelqu'un") - 0.36, M(7, "secoue") - 0.85, M(13, "volé") - 1.25];
const sec = (t: number) => {let u = -1; for (const T of T_SEC) if (t >= T - 0.05) u = t - T; return u;};
const tempeteAt = (t: number) => {const u = sec(t); return u < 0 ? 0 : etatSecousse(u).tempete;};
const T_SEC8 = T_SEC[1], T_SEC16 = T_SEC[2];
const heureAt = (t: number) => (t >= M(15, "n'a") && t < M(15, "Pour") ? 18 + 1 / 60 : t >= M(15, "Pour") && t < L(16) ? 18 + 2 / 60 : t < L(1) ? 17.9 : 18);

// ---------------------------------------------------------------- acteurs
type AcP = Omit<Perso4Props, "parle" | "nom"> & Vif & {nom: string; parle?: number};
const HumeurCtx = React.createContext<Humeur>("calme");
const autoParties = (a?: Angles4): readonly Partie[] => {
	if (!a) return VIF.debout;
	const j = (x?: number | number[]) => (Array.isArray(x) ? Math.abs(x[0] ?? 0) + Math.abs(x[1] ?? 0) : Math.abs(x ?? 0));
	return j(a.jambeD) + j(a.jambeG) > 24 || Math.abs(a.racine?.[1] ?? 0) > 6 ? VIF.haut : VIF.debout;
};
const Ac: React.FC<AcP> = ({vif, humeur, parties, parle, ...p}) => {
	const hc = React.useContext(HumeurCtx);
	const lev = (x?: number | number[]) => Math.abs(Array.isArray(x) ? x[0] ?? 0 : x ?? 0);
	const levee = !!p.a && (lev(p.a.brasD) > 50 || lev(p.a.brasG) > 50);
	return <PersoVif4 ampl={0.6} parties={parties ?? (levee ? VIF.souffle : autoParties(p.a))} vif={Math.max(vif ?? 1.45, levee ? 1.0 : 1.3)} humeur={humeur ?? hc} {...p} parle={parle ?? 0} />;
};
const REST_B = [8, 8, 14, 0, 4] as Angles4["brasD"];
const MAINS: Angles4 = {brasD: REST_B, brasG: REST_B};
const fcache = new Map<string, Tenue4>();
const fig = (g: number, o: {genre?: "garcon" | "fille"; bonnet?: boolean} = {}) => {const k = `${g}-${o.genre}-${o.bonnet}`; let v = fcache.get(k); if (!v) {v = figurantHiver(g, o); fcache.set(k, v);} return v;};
const LEO_LETTRE: Tenue4 = {...LEO_HIVER, extraTete: React.createElement(React.Fragment, null, LEO_HIVER.extraTete, React.createElement(RouleauDents))};
const MAIRE_STATUE = MAIRE_HIVER;

// ---------------------------------------------------------------- caméra
type Vue = {de: V3; vers: V3; a?: V3; aVers?: V3; fov?: number; flou?: number; penche?: number; secousse?: number; near?: number; aNear?: number};
type Ctx = {t: number; d: number; k: number; dur: number};
type Plan = {
	n: string; t: number; lieu: "boule" | "piece"; vue?: Vue; lum: Partial<Eclairage4Props>; lp?: (c: Ctx) => Partial<PropsLieuBoule>; piece?: (c: Ctx) => Partial<PropsPiece>;
	cam?: (t: number) => Vue; sujet?: V3 | null; rayon?: number; jeu?: (c: Ctx) => React.ReactNode; salon?: (c: Ctx) => React.ReactNode; sujets?: boolean; kf?: (k: number) => number; st?: number;
};
const ECL_PIECE: Partial<Eclairage4Props> = {amb: "salle", ciel: "#140c08", hemi: ["#ffe6c8", "#7a5a44", 1.6], soleil: {c: "#ffe2b8", i: 0.5, dir: [0.4, 1, 0.6]},
	face: {c: "#fff0dc", i: 3.4, az: 0, el: 10}, etal: {expo: 1.2, sat: 0.18, pastel: 0.15, vignette: 0.3, balance: "#fff4e4"}} as Partial<Eclairage4Props>;
const DEDANS = ECL_BOULE.dedansProche, DEDANS_L = ECL_BOULE.dedans, TEMP = ECL_BOULE.dedansTempete, NUIT = ECL_BOULE.dedansNuit;
const DEHORS = {...ECL_BOULE.dehors, plageNette: 900}, DEHORS_P = ECL_BOULE.dehorsProche;
const SOMMET = BOULE.sommet, C = BOULE.C;
/** Point hors de la boule : à `d` du verre, à la latitude/longitude données, décalé de `cote` vers l'est (vue rasante). */
const horsVerre = (lat: number, lon: number, d: number, cote = 0): V3 => {
	const a = rad(lat), b = rad(lon), n: V3 = [Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b)], p = surSphere(lat, lon, 0), e: V3 = [Math.cos(b), 0, -Math.sin(b)];
	return [p[0] + n[0] * d + e[0] * cote, p[1] + n[1] * d + e[1] * cote, p[2] + n[2] * d + e[2] * cote];
};
const V_SANS_EMPR = {empreintes: 0};
const lpDedans = (extra: Partial<PropsLieuBoule> = {}) => (c: Ctx): Partial<PropsLieuBoule> => ({tempete: tempeteAt(c.t), heure: heureAt(c.t), verre: V_SANS_EMPR, ...extra});

// ---------------------------------------------------------------- scènes réutilisées
const PLACE_Z = 8;
const Foule: React.FC<{t: number; liste: [number, number, number, number][]; ceinture?: boolean; expr?: Perso4Props["expr"]; a?: (t: number, i: number) => Angles4}> = ({t, liste, ceinture = false, expr = "neutre", a}) => (<>
	{liste.map(([g, x, z, lacet], i) => (<React.Fragment key={i}>
		<Ac nom={"F" + g} t={t + i * 0.37} {...fig(g, {genre: g % 2 ? "fille" : "garcon"})} pos={[x, 0, z]} lacet={lacet} a={a ? a(t, i) : MAINS} expr={expr} />
		{ceinture && <Ceinture p={[x, 0, z]} lacet={lacet} />}
	</React.Fragment>))}
</>);
const FOULE_PLACE: [number, number, number, number][] = [[1, -9, 26, 10], [2, -4, 30, -6], [3, 4, 28, 8], [4, 10, 24, -12], [5, -14, 20, 20], [6, 15, 18, -18], [7, -2, 38, 0], [8, 8, 36, 6], [9, -11, 34, -8], [10, 13, 30, 14], [11, 0, 22, 4]];
const Leo: React.FC<{t: number; p: V3; lacet?: number; a?: Angles4; expr?: Perso4Props["expr"]; tn?: Tenue4; regard?: [number, number]; ceinture?: number}> = ({t, p, lacet = 0, a = MAINS, expr = "neutre", tn = LEO_HIVER, regard, ceinture}) => (<>
	<Ac nom="Leo" t={t} {...tn} pos={p} lacet={lacet} a={a} expr={expr} regard={regard} />
	{ceinture !== undefined && <Ceinture p={p} lacet={lacet} pend={ceinture} />}
</>);
/** Louche de maman (bout plein tourné vers le haut). */
const Louche: React.FC = () => (<group position={[0, -0.3, 0.1]} rotation={[0, 0, 0]}>
	<mesh material={new THREE.MeshStandardMaterial({color: "#b8bcc4", metalness: 0.85, roughness: 0.3})} position={[0, -0.9, 0]}><cylinderGeometry args={[0.06, 0.06, 2.2, 8]} /></mesh>
	<mesh material={new THREE.MeshStandardMaterial({color: "#b8bcc4", metalness: 0.85, roughness: 0.3})} position={[0, -2.05, 0]}><sphereGeometry args={[0.42, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /></mesh>
</group>);

// ---------------------------------------------------------------- v3 : géants du salon, aides de cadrage
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const PIED_FILLE = cm(62, 0, 16), PIED_PN = cm(-70, 0, 80), PIED_PN_CLAQUE = cm(-30, 0, 90);
const teteFilleVerre = (d: number) => surSphere(18, 0, d);
const Fig: React.FC<{g: number; p: V3; lacet: number; expr?: Perso4Props["expr"]; a?: Perso4Props["a"]; regard?: [number, number]; t: number}> = ({g, p, lacet, expr = "choque", a, regard, t}) =>
	<PersoVif4 nom={"fg" + g} ouverts pos={p} lacet={lacet} t={t} {...fig(g)} expr={expr} a={a} regard={regard} vif={0.6} />;
const mainGeant = (p: Perso4Props, pied: V3, lacet: number, ech: number, cote: 1 | -1, local: V3 = [0, -0.75, 0]): V3 => {
	const m = repereMain4({...p, pos: [0, 0, 0], lacet: 0}, cote), v = new THREE.Vector3(...local).applyMatrix4(m).multiplyScalar(ech).applyAxisAngle(new THREE.Vector3(0, 1, 0), rad(lacet));
	return add(pied, v.toArray() as V3);
};
const MAIN_PINCE = {p: cm(16, 98, 22), r: [-20, -10, 20] as V3};
const BOUT_PINCE = pointMain(MAIN_PINCE.p, MAIN_PINCE.r, PINCE_DOIGTS.bout), CAM_PINCE = pointMain(MAIN_PINCE.p, MAIN_PINCE.r, [-13, -7, 17]);
const LETTRE_PINCE = pointMain(MAIN_PINCE.p, MAIN_PINCE.r, [PINCE_DOIGTS.bout[0] - 0.7, PINCE_DOIGTS.bout[1] - 0.2, PINCE_DOIGTS.bout[2] + 0.6]);
const NUIT_SALON = {...ECL_BOULE.dehorsNuit, plageNette: 4000, hemi: ["#ffb880", "#3a2a40", 0.7]} as Partial<Eclairage4Props>;
const DEHORS_G = {...ECL_BOULE.dehors, plageNette: 6000} as Partial<Eclairage4Props>;
const D23 = L(24) - L(23);
const k24c = (t: number) => k01(t, L(23) + 0.19 * D23, L(23) + 0.33 * D23);
/** Le Père Noël rapetisse en s'élevant du sol vers la commode (k 0…1) : position du pied et échelle de personnage. */
const rapetisse = (k: number) => {const kk = lis(k); return {pos: lerp3(PIED_PN_CLAQUE, cm(8, 85.05, 14), lis(k01(k, 0.15, 1))), e: echelleRapetisse(0.55 * kk)};};
const T_CLAQUE = () => L(23) + 0.55;
const CRI: [number, number, number, number][] = [[-5, 0, 54, 3], [2, 0, 51, 8], [6, 0, 56, 11], [-1, 0, 59, 14]];
/** Avancement du convoi du Père Noël (0 = piqué, 1 = posé sur la place) : de « Même les toutes petites » à l'arrivée des cadeaux. */
const kConvoi = (t: number) => kFente(4) + 0.012 + (0.9 - kFente(4) - 0.012) * k01(t, L(23) + 0.68 * D23, L(24) - 0.43);

// ---------------------------------------------------------------- les plans
const PLANS: Plan[] = [
	// ======================================== ligne 0 : on vit dans une boule à neige (0a dehors, 0b la caméra traverse le verre)
	{n: "0a", t: 0, lieu: "boule", lum: {...DEHORS, plageNette: 2200}, vue: {de: [90, 84, 1240], vers: [0, 118, 0], a: cm(30, 100, 33), aVers: [0, 62, 0], fov: 31, flou: 3, near: 20}, sujet: C, kf: (k) => lineaire(k01(k, 0.38, 1)), lp: () => ({verre: V_SANS_EMPR})},
	{n: "0b", t: 0.78, lieu: "boule", lum: {...ECL_BOULE.dehorsProche, plageNette: 400}, vue: {de: [0, 150, 175], vers: [0, 40, -10], a: [0, 118, 92], aVers: [0, 12, -12], fov: 46, near: 3, aNear: 0.4}, sujet: [0, 40, 0], kf: lineaire, lp: () => ({verre: V_SANS_EMPR})},
	{n: "0c", t: 1.28, lieu: "boule", lum: DEDANS_L, vue: {de: [0, 118, 84], vers: [0, 10, -12], a: [0, 58, 64], aVers: [0, 8, 2], fov: 50, near: 0.3}, sujet: [0, 8, 2], lp: lpDedans()},
	// ======================================== ligne 1 : 365 jours, l'« été », un livre
	/*1a*/
	/*1b*/
	/*1c*/
	{n: "2a", t: L(1), lieu: "boule", lum: DEDANS, vue: {de: [-17, 23.5, -14], vers: [-26, 26, -32], a: [-19, 24.5, -18], aVers: [-26, 26, -32], fov: 38}, sujet: null, lp: lpDedans()},
	{n: "2b", t: T_SEC[0], lieu: "boule", lum: DEHORS_P, vue: {de: cm(20, 110, 92), vers: [-40, 130, 0], a: cm(20, 110, 92), aVers: [0, 190, 0], fov: 40, flou: 2, near: 20}, sujet: C, kf: lineaire,
		lp: ({t}) => {const s = etatSecousse(Math.max(0, t - T_SEC[0])); return {pose: s.pose, tempete: s.tempete, main: <MainEnfant {...s.main} />, verre: V_SANS_EMPR};}},
	// ======================================== ligne 3 : le boulanger visse, le maire s'attache à sa statue, maman sert la soupe au plafond
	{n: "3a", t: L(2), lieu: "boule", lum: TEMP, vue: {de: [-17, 5.2, 54], vers: [-30, 3.4, 22], a: [-22, 4.8, 48], aVers: [-30, 3.4, 22], fov: 40, penche: 5, secousse: 0.12}, sujet: [-30, 3.8, 23], rayon: 4, lp: lpDedans({tempete: 0.9}),
		jeu: ({t}) => <>
			<EtalCroissants p={[-30, 0, 25.2]} />
			<Ac nom="Boul" t={t} {...BOULANGER} pos={[-30, 0, 22.2]} lacet={0} a={{brasD: [72, 12, 66], brasG: [60, 20, 70]}} expr="malice" objetD={<Visseuse p={[0.15, -0.35, 0.5]} r={[-90, 0, 0]} tourne={t * 5} />} />
		</>},
	{n: "3b", t: M(2, "visse"), lieu: "boule", lum: TEMP, vue: {de: [-36, 6.0, 38], vers: [-30.5, 3.9, 24], a: [-34, 5.6, 35], aVers: [-30.5, 3.9, 24], fov: 36, penche: 4, secousse: 0.1}, sujet: [-30.5, 3.9, 23.4], rayon: 3.4, lp: lpDedans({tempete: 0.9}),
		jeu: ({t}) => <>
			<EtalCroissants p={[-30, 0, 25.2]} vis={1} />
			<Ac nom="Boul" t={t} {...BOULANGER} pos={[-30, 0, 22.2]} lacet={0} a={{brasD: [72, 12, 66], brasG: [60, 20, 70]}} expr="joie" objetD={<Visseuse p={[0.15, -0.35, 0.5]} r={[-90, 0, 0]} tourne={t * 6} />} />
		</>},
	{n: "3c", t: L(2, 0.255), lieu: "boule", lum: TEMP, vue: {de: [4, 5.6, 48], vers: [14, 3.2, 22], a: [7, 5.4, 44], aVers: [14, 3.8, 21.5], fov: 40, penche: 4, secousse: 0.12}, sujet: [14, 3.6, 21.8], rayon: 4, lp: lpDedans({tempete: 0.9}),
		jeu: ({t}) => <>
			<StatueDoree p={[14, 0, 19.4]} />
			<Ac nom="Maire" t={t} {...MAIRE_STATUE} pos={[14, 1.6, 22.0]} lacet={-6} a={{...MAINS, brasD: [8, 8, 14, 0, 4]}} expr="joie" />
			<Ceinture p={[14, 1.6, 22.0]} lacet={-6} /><Medailles p={[14, 1.6, 22.0]} lacet={-6} t={t} tinte={t > M(2, "s'attache") ? 1 : 0} />
			<mesh position={[14, 4.6, 20.6]}><boxGeometry args={[1.9, 0.26, 2.6]} /><meshStandardMaterial color="#16161a" roughness={0.7} /></mesh>
		</>},
	{n: "3d", t: M(2, "statue") - 0.35, lieu: "boule", lum: TEMP, vue: {de: [20, 5.6, 42], vers: [14, 3.9, 21.5], a: [18, 5.4, 38], aVers: [14, 3.9, 21.5], fov: 32, penche: 3, secousse: 0.1}, sujet: [14, 4.0, 21.8], rayon: 3, lp: lpDedans({tempete: 0.85}),
		jeu: ({t}) => <>
			<StatueDoree p={[14, 0, 19.4]} />
			<Ac nom="Maire" t={t} {...MAIRE_STATUE} pos={[14, 1.6, 22.0]} lacet={-6} a={{...MAINS, brasD: [8, 8, 14, 0, 4]}} expr="joie" />
			<Ceinture p={[14, 1.6, 22.0]} lacet={-6} /><Medailles p={[14, 1.6, 22.0]} lacet={-6} t={t} tinte={1} />
			<mesh position={[14, 4.6, 20.6]}><boxGeometry args={[1.9, 0.26, 2.6]} /><meshStandardMaterial color="#16161a" roughness={0.7} /></mesh>
		</>},
	{n: "3e", t: M(2, "Maman"), lieu: "piece", lum: ECL_PIECE, vue: {de: [-7, 2.6, 15.5], vers: [-1.5, 6.2, 3], a: [-5.6, 2.8, 14], aVers: [-1, 7.4, 3], fov: 58}, sujet: [-4, 4, 2.6], rayon: 5, piece: () => ({soupe: 1, armoire: 0}),
		jeu: ({t}) => <Ac nom="Maman" t={t} {...MAMAN} pos={[-1.8, 0, 4.8]} lacet={-22} a={{brasG: [172, 6, 8, 0, 0], brasD: [6, 8, 14], cou: [-26, 0, 0]}} expr="surpris" regard={[0.1, 0.9]} objetG={<Louche />} />},
	// ======================================== ligne 4 : le pire, c'est Noël
	{n: "4a", t: L(3), lieu: "boule", lum: DEDANS_L, vue: {de: [18, 4.5, 50], vers: [-2, 46, -14], a: [14, 5.2, 48], aVers: [-2, 40, -14], fov: 52}, sujet: [0, 12, 0], lp: lpDedans()},
	// ======================================== ligne 5 : le Père Noël n'est jamais venu, aucune cheminée ne sort de la boule
	{n: "5a", t: L(4), lieu: "piece", lum: ECL_PIECE, vue: {de: [-4.4, 4.8, 12], vers: [-7, 3.6, -8], a: [-5, 4.6, 9], aVers: [-7.4, 3.9, -8], fov: 50}, sujet: [-3.2, 3.4, -3], rayon: 4, piece: () => ({soupe: 0, armoire: 0}),
		jeu: ({t}) => <Ac nom="Kid" t={t} {...fig(5, {genre: "fille"})} pos={[-3.4, 0, -3]} lacet={-20} a={MAINS} expr="triste" regard={[-0.6, 0.5]} />},
	{n: "5b", t: M(4, "Jamais"), lieu: "piece", lum: ECL_PIECE, vue: {de: [-1, 5.0, 8], vers: [-6.6, 3.8, -8], a: [-2.4, 4.8, 5], aVers: [-6.8, 3.9, -8], fov: 40}, sujet: [-4.4, 4.0, -4], rayon: 3.5, piece: () => ({soupe: 0, armoire: 0}),
		jeu: ({t}) => <Ac nom="Kid" t={t} {...fig(5, {genre: "fille"})} pos={[-4.2, 0, -5.4]} lacet={-26} a={{brasD: [6, 8, 14], brasG: [6, 8, 14], cou: [8, 0, 0]}} expr="malheureux" regard={[-0.6, 0.5]} />},
	{n: "5c", t: M(4, "Aucune") - 0.1, lieu: "boule", lum: {...DEHORS, plageNette: 900}, vue: {de: [30, 92, 400], vers: [0, 78, 0], a: [16, 112, 330], aVers: [0, 112, 0], fov: 34, flou: 0, near: 10}, sujet: C, kf: lineaire, lp: () => ({verre: {empreintes: 0, loupe: 0.15}}),
		jeu: ({t}) => <FumeeCheminees t={t + 6} s={1.5} />},
	// ======================================== ligne 6 : on s'offre les cadeaux, une écharpe, la même
	{n: "6a", t: L(5), lieu: "boule", lum: DEDANS, vue: {de: [5, 4.8, 50], vers: [0, 3.2, 28], a: [3, 4.6, 45], aVers: [0, 3.4, 28], fov: 40}, sujet: [0, 3.2, 29], rayon: 5, lp: lpDedans(),
		jeu: ({t}) => <><Cadeau p={[1.3, 0, 31.4]} s={1.0} ouvert={k01(t, 19.3, 20.0)} /><Leo t={t} p={[0, 0, 29]} lacet={0} expr={t < 19.7 ? "neutre" : "mepris"} a={{brasD: [36, 10, 70], brasG: [36, 10, 70]}} /></>},
	{n: "6b", t: M(5, "Maman"), lieu: "boule", lum: DEDANS, vue: {de: [-1, 5.0, 50], vers: [1, 3.6, 28.5], a: [0, 4.8, 46], aVers: [1, 3.6, 28.5], fov: 38}, sujet: [1.5, 3.8, 29], rayon: 5, lp: lpDedans(),
		jeu: ({t}) => <>
			<Ac nom="Maman" t={t} {...MAMAN} pos={[3.1, 0, 28]} lacet={-70} a={{brasD: [66, 8, 70], brasG: [66, 8, 70]}} expr="joie" objetD={<Echarpe p={[0, -0.1, 0.6]} l={2.4} r={[70, 0, 0]} />} />
			<Leo t={t} p={[-0.6, 0, 28.6]} lacet={70} expr="mepris" a={{brasD: [28, 10, 30], brasG: [28, 10, 30]}} />
		</>},
	{n: "6c", t: M(5, "Tous"), lieu: "piece", lum: ECL_PIECE, vue: {de: [1, 5.2, 13], vers: [6.5, 4.6, -7], a: [2.4, 5.0, 11.4], aVers: [6.6, 4.4, -7], fov: 50}, sujet: [3.4, 3.6, -2.2], rayon: 5, piece: ({t}) => ({soupe: 0, armoire: lis(k01(t, 21.8, 22.4))}),
		jeu: ({t}) => <Leo t={t} p={[3.0, 0, -2.4]} lacet={0} expr="mepris" a={{brasD: [10, 8, 14], brasG: [10, 8, 14]}} />},
	{n: "6d", t: M(5, "La"), lieu: "piece", lum: ECL_PIECE, vue: {de: [4, 3.0, 8.4], vers: [5.5, 1.7, -2.5], a: [4.6, 2.8, 7.4], aVers: [5.5, 1.7, -2.5], fov: 40}, sujet: [5.2, 1.8, -2.4], rayon: 3, piece: () => ({soupe: 0, armoire: 1}),
		jeu: ({t}) => <>
			<Biscotte p={[5.2, 0, -2.6]} ry={-6} t={t} pose="assis" expr={t > M(5, "même") + 0.05 ? "content" : "neutre"} queue={t > M(5, "même") ? 0.9 : 0.2} s={1.0} echarpe />
					</>},
	// ======================================== ligne 7 : Moi, c'est Léo. Je ne m'attache jamais.
	{n: "7a", t: L(6), lieu: "boule", lum: DEDANS, vue: {de: [4.6, 4.6, 48], vers: [0, 3.6, 30], a: [2.4, 4.6, 43], aVers: [0, 4.0, 30], fov: 36}, sujet: [0, 4.2, 30.5], rayon: 3.4, lp: lpDedans(),
		jeu: ({t}) => <Leo t={t} p={[0, 0, 30]} lacet={0} expr="sourire" a={{brasD: [8, 8, 14], brasG: [12, 10, 20]}} />},
	{n: "7b", t: M(6, "Et"), lieu: "boule", lum: DEDANS, vue: {de: [12, 6.4, 62], vers: [0, 3.8, 30], a: [6, 5.4, 56], aVers: [0, 3.8, 30], fov: 46}, sujet: [0, 3.8, 32], rayon: 9, lp: lpDedans(),
		jeu: ({t}) => <>
			<Foule t={t} liste={[[1, -7, 34, 8], [2, 6, 36, -10], [3, -3, 40, 0], [4, 9, 28, -20], [6, -9, 26, 20]]} ceinture />
			<Leo t={t} p={[0, 0, 30]} lacet={0} expr="neutre" ceinture={0.8} a={{brasD: [8, 8, 14], brasG: [8, 8, 14]}} />
		</>},
	{n: "7c", t: M(6, "C'est", 0, 0), lieu: "boule", lum: DEDANS, vue: {de: [2.8, 5.0, 42], vers: [-0.2, 4.2, 30], a: [2, 5.0, 38.5], aVers: [-0.2, 4.2, 30], fov: 32}, sujet: [-0.2, 4.4, 30.4], rayon: 3, lp: lpDedans(),
		jeu: ({t}) => <><Leo t={t} p={[0, 0, 30]} lacet={-6} expr={t > M(6, "trop") ? "endormi" : "mepris"} ceinture={0.8} a={{brasD: [8, 8, 14], brasG: [8, 8, 14], cou: [8, 0, 0]}} /></>},
	// ======================================== ligne 8 : quand on secoue la boule, je vole avec la neige. Jusqu'en haut. Contre le verre.
	{n: "8a", t: L(7), lieu: "boule", lum: TEMP, vue: {de: [6, 4.6, 48], vers: [0, 4.0, 30], a: [4, 5.0, 44], aVers: [0, 5.0, 30], fov: 40, penche: 12, secousse: 0.35}, sujet: [0, 4.4, 30.5], rayon: 4, lp: lpDedans(),
		jeu: ({t}) => <Leo t={t} p={[0, 0, 30]} lacet={0} expr="neutre" ceinture={0.8} a={{brasD: [8, 8, 14], brasG: [8, 8, 14], taille: [0, 0, 6 * sin(t * 30)]}} />},
	{n: "8b", t: M(7, "je"), lieu: "boule", lum: DEDANS_L, cam: (t) => {const q = leoVol(t); return {de: [q[0] + 12, q[1] - 2, q[2] + 14], vers: [q[0], q[1] + 1, q[2]], fov: 44, flou: 1.5, penche: 10, secousse: 0.2};}, sujet: null, rayon: 3, lp: lpDedans({tempete: 0.8}),
		jeu: ({t}) => <Ac nom="Leo" t={t} {...LEO_HIVER} pos={leoVol(t)} lacet={25 + t * 90} a={poseEmporte(t)} expr="choque" roulis={25} incline={[0, 0]} parties={VIF.souffle} />},
	{n: "8c", t: M(7, "Jusqu'en"), lieu: "boule", lum: DEDANS_L, cam: (t) => {const q = leoVol(t); return {de: [q[0] + 6, q[1] - 12, q[2] + 14], vers: [q[0], q[1] + 4, q[2]], fov: 50, penche: 8, secousse: 0.2};}, sujet: null, rayon: 3, lp: lpDedans({tempete: 0.8}),
		jeu: ({t}) => <Ac nom="Leo" t={t} {...LEO_HIVER} pos={leoVol(t)} lacet={25 + t * 90} a={poseEmporte(t)} expr="choque" roulis={25} parties={VIF.souffle} />},
	{n: "8d", t: M(7, "Contre") - 0.05, lieu: "boule", lum: {...DEHORS_P, plageNette: 40}, vue: {de: horsVerre(57, 0, 24, 16), vers: surSphere(58, 0, 0), a: horsVerre(58, 0, 17, 11), aVers: surSphere(59, 2, -2), fov: 30, near: 1}, sujet: surSphere(59, 2, -2), rayon: 3, lp: () => ({tempete: 0.5, verre: {loupe: 0.2, reflet: 1.6, empreintes: 0}}),
		jeu: ({t}) => <LeoAuVerre tenue={LEO_HIVER} lat={58} lon={0} t={t} expr="douleur" buee={0.7} />},
	// ======================================== ligne 9 : de là-haut, on voit dehors : sapin, guirlandes, cheminée, une vraie
	{n: "9a", t: L(8), lieu: "boule", lum: DEDANS_L, vue: {de: surSphere(30, -10, -8), vers: cm(-128, 130, 30), a: surSphere(30, -10, -8), aVers: cm(-128, 130, 30), fov: 46}, sujet: [0, 60, 0], lp: ({t}) => ({verre: {empreintes: 0, flouSalon: mx(0.9, 0.08, k01(t, L(8), M(8, "Un")))}, tempete: tempeteAt(t)})},
	{n: "9b", t: M(8, "Un"), lieu: "boule", lum: DEDANS_L, vue: {de: surSphere(30, -10, -8), vers: cm(-128, 110, 30), a: surSphere(30, -10, -8), aVers: cm(-128, 150, 30), fov: 40}, sujet: [0, 60, 0], lp: () => ({verre: {empreintes: 0, flouSalon: 0.05}})},

	{n: "9d", t: M(8, "Et", 0, 1), lieu: "boule", lum: DEDANS_L, vue: {de: surSphere(22, 4, -7), vers: cm(0, 120, 460), a: surSphere(22, 4, -7), aVers: cm(0, 70, 460), fov: 36}, sujet: [0, 60, 0], lp: () => ({verre: {empreintes: 0, flouSalon: 0.18}})},
	{n: "9e", t: M(8, "Une"), lieu: "boule", lum: DEDANS_L, vue: {de: surSphere(20, 2, -6), vers: cm(0, 60, 440), a: surSphere(20, 2, -6), aVers: cm(0, 50, 440), fov: 24}, sujet: [0, 60, 0], lp: () => ({verre: {empreintes: 0, flouSalon: 0.05}})},
	// ======================================== ligne 10 : dehors, le Père Noël passe ; il faut juste qu'il sache qu'on existe
	{n: "10a", t: L(9), lieu: "boule", lum: {...DEHORS_P, plageNette: 40}, vue: {de: horsVerre(58, 0, 20, 9), vers: surSphere(60, 0, -1), a: horsVerre(58, 0, 14, 5), aVers: surSphere(60.4, 0, -1), fov: 26, near: 1}, sujet: surSphere(60, 2, -2), rayon: 3, lp: () => ({verre: {loupe: 0.2, reflet: 1.6, empreintes: 0}}),
		jeu: ({t}) => <LeoAuVerre tenue={LEO_HIVER} lat={58} lon={0} t={t} expr="surpris" buee={0.5} />},
	{n: "10b", t: M(9, "Il"), lieu: "boule", lum: {...DEHORS_P, plageNette: 40}, vue: {de: horsVerre(58, 0, 14, 3), vers: surSphere(58.4, 0, -1), a: horsVerre(58, 0, 10, 1.5), aVers: surSphere(58.6, 0, -1), fov: 22, near: 0.5}, sujet: surSphere(60, 2, -2), rayon: 3, lp: () => ({verre: {loupe: 0.15, reflet: 1.6, empreintes: 0}}),
		jeu: ({t}) => <LeoAuVerre tenue={LEO_HIVER} lat={58} lon={0} t={t} expr="sourire" buee={0.5} />},
	// ======================================== ligne 11 : j'ai écrit une lettre, signée par toute la ville
	{n: "11a", t: L(10), lieu: "boule", lum: DEDANS, vue: {de: [-10, 5.0, 40], vers: [0, 3.0, 24], a: [-6, 4.6, 38], aVers: [0, 3.0, 24], fov: 44}, sujet: [0, 3, 26], rayon: 8, lp: lpDedans(),
		jeu: ({t}) => <>
			<TableLettre p={[0, 0, 22]} /><LettreVille p={[0, 2.5, 22]} signatures={Math.floor(k01(t, L(10), L(11)) * 9)} />
			<Foule t={t} liste={[[1, -4, 30, 10], [2, -1, 33, 2], [3, 2, 36, 0], [4, 5, 39, -4], [5, -3, 42, 0]]} expr="sourire" a={(tt, i) => ({brasD: REST_B, brasG: REST_B, cou: [6 * sin(tt * 2 + i), 0, 0]})} />
			<Ac nom="Sign" t={t} {...fig(7)} pos={[0, 0, 26.6]} lacet={180} a={{brasD: [58, 8, 50], brasG: [10, 8, 20]}} expr="determine" />
		</>},
	{n: "11b", t: M(10, "Signée"), lieu: "boule", lum: DEDANS, vue: {de: [-1, 6.2, 30], vers: [0, 2.7, 22], a: [-0.4, 5.6, 28], aVers: [0, 2.6, 22], fov: 36}, sujet: [0, 2.8, 22], rayon: 3, lp: lpDedans(),
		jeu: ({t}) => <><TableLettre p={[0, 0, 22]} /><LettreVille p={[0, 2.5, 22]} signatures={9 + Math.floor(k01(t, M(10, "Signée"), M(10, "ville")) * 5)} /><Stylo p={[1.0, 2.9, 22 - 0.8 * sin(t * 12)]} r={[-30, 20, 0]} /></>},
	// ======================================== ligne 12 : Biscotte, patte ; le maire signe trois fois, ajoute sa liste, trois pages
	{n: "12a", t: L(11), lieu: "boule", lum: DEDANS, vue: {de: [-3, 6.0, 38], vers: [-0.4, 3.4, 22], a: [-2, 5.4, 34], aVers: [-0.4, 3.4, 22], fov: 36}, sujet: [-0.4, 3.2, 22.2], rayon: 3.4, lp: lpDedans(),
		jeu: ({t}) => <>
			<TableLettre p={[0, 0, 22]} /><LettreVille p={[0, 2.5, 22]} signatures={14} patte={t > M(11, "patte") - 0.05} />
			<Biscotte p={[-0.8, 2.55, 22.8]} ry={0} t={t} pose="assis" expr="content" queue={0.9} s={0.55} />
		</>},
	{n: "12b", t: M(11, "Le"), lieu: "boule", lum: DEDANS, vue: {de: [5, 6.4, 38], vers: [0.4, 3.4, 20.5], a: [3.4, 5.8, 35], aVers: [0.4, 3.6, 20.5], fov: 36}, sujet: [0.4, 3.8, 19.4], rayon: 3.8, lp: lpDedans(),
		jeu: ({t}) => <>
			<TableLettre p={[0, 0, 22]} /><LettreVille p={[0, 2.5, 22]} signatures={14 + Math.min(3, Math.floor(k01(t, M(11, "signé"), M(11, "fois") + 0.3) * 4))} patte />
			<Ac nom="Maire" t={t} {...MAIRE_HIVER} pos={[0.4, 0, 17.4]} lacet={0} a={{brasD: [66 + 8 * sin(t * 14), 4, 76], brasG: [30, 8, 40], taille: [16, 0, 0]}} expr="malice" objetD={<Stylo p={[0, -0.2, 0.4]} r={[60, 0, 0]} />} />
		</>},
	{n: "12c", t: M(11, "Et"), lieu: "boule", lum: DEDANS, vue: {de: [-3, 6.2, 37], vers: [1.2, 3.4, 21], a: [-1.4, 5.6, 33], aVers: [1.4, 3.6, 21], fov: 36}, sujet: [1.4, 3.8, 20], rayon: 3.8, lp: lpDedans(),
		jeu: ({t}) => <>
			<TableLettre p={[0, 0, 22]} /><LettreVille p={[0, 2.5, 22]} signatures={17} patte />
			<PagesListe p={[2.4, 2.5, 22]} n={Math.min(3, 1 + Math.floor(k01(t, M(11, "ajouté"), M(11, "pages")) * 3))} agrafes={t > M(11, "Trois") ? Math.floor(k01(t, M(11, "Trois"), M(11, "Trois") + 0.9) * 3) + 1 : 0} />
			<Agrafeuse p={[2.4, 2.65, 22.8]} abaisse={t > M(11, "Trois") ? Math.max(0, sin((t - M(11, "Trois")) * 14)) : 0} s={1.5} />
			<Ac nom="Maire" t={t} {...MAIRE_HIVER} pos={[2.4, 0, 17.6]} lacet={0} a={{brasD: [66, 6, 80], brasG: [52, 12, 70], taille: [16, 0, 0]}} expr="malice" />
		</>},
	{n: "12d", t: M(11, "pages") - 0.15, lieu: "boule", lum: DEDANS, vue: {de: [-3, 5.0, 44], vers: [-1.4, 4.0, 26], a: [-2.4, 4.8, 41], aVers: [-1.4, 4.0, 26], fov: 38}, sujet: [-1.8, 4.0, 28], rayon: 5, lp: lpDedans(),
		jeu: ({t}) => <><TableLettre p={[0, 0, 22]} /><LettreVille p={[0, 2.5, 22]} signatures={17} patte /><PagesListe p={[2.4, 2.5, 22]} n={3} agrafes={3} />
			<Ac nom="Maire" t={t} {...MAIRE_HIVER} pos={[2.4, 0, 17.6]} lacet={0} a={{brasD: [30, 6, 40], brasG: [30, 12, 40]}} expr="joie" />
			<Leo t={t} p={[-3.2, 0, 29]} lacet={-12} a={{...MAINS, cou: [0, -14, 0]}} expr="moqueur" regard={[0.6, 0.1]} /></>},
	// ======================================== ligne 13 : restait un problème, le verre est partout, même sous nos pieds

	{n: "14a", t: L(12), lieu: "boule", lum: DEDANS_L, vue: {de: [10, 96, 34], vers: [0, 165, 0], a: [6, 120, 22], aVers: [0, 165, 0], fov: 50}, sujet: SOMMET, lp: () => ({verre: {...V_SANS_EMPR, fissure: 1}, rai: 1})},
	{n: "14b", t: M(12, "il"), lieu: "boule", lum: DEDANS_L, vue: {de: [5, 150, 9], vers: [0, 165, 0], a: [3, 156, 6], aVers: [0, 165, 0], fov: 38}, sujet: SOMMET, lp: () => ({verre: {...V_SANS_EMPR, fissure: 1, flouSalon: 0.7}, rai: 1})},
	{n: "14c", t: M(12, "Grande"), lieu: "boule", lum: DEDANS_L, vue: {de: [-16, 142, 22], vers: [0, 160, 0], a: [-12, 148, 16], aVers: [0, 163, 0], fov: 50}, sujet: SOMMET, lp: () => ({verre: {...V_SANS_EMPR, fissure: 1}, rai: 1}),
		jeu: ({t}) => <Leo t={t} p={[-1, 0, 0]} lacet={0} expr="neutre" a={MAINS} />},
	{n: "15a", t: L(13), lieu: "boule", lum: DEDANS, vue: {de: [4, 5.4, 62], vers: [0, 4.2, 34], a: [2, 5.0, 56], aVers: [0, 4.2, 34], fov: 42}, sujet: [0, 4, 32], rayon: 8, lp: lpDedans(),
		jeu: ({t}) => <>
			<Foule t={t} liste={[[1, -8, 38, 8], [2, 8, 40, -8], [3, -13, 33, 16], [4, 13, 34, -14], [5, -5, 44, 0], [6, 5, 46, -6]]} ceinture />
			<Leo t={t} p={[0, 0, 30]} lacet={0} expr="determine" ceinture={0.8} tn={LEO_LETTRE} a={{...MAINS, brasD: [30, 10, 90, 0, 0], brasG: [34, 12, 92, 0, 0]}} />
		</>},
	{n: "15c", t: M(13, "dix-huit"), lieu: "boule", lum: DEDANS, vue: {de: [3.2, 4.4, 38], vers: [0, 4.8, 30], a: [1.6, 4.6, 35], aVers: [0, 4.8, 30], fov: 30}, sujet: [0, 4.4, 30.5], rayon: 3, lp: lpDedans(),
		jeu: ({t}) => <Leo t={t} p={[0, 0, 30]} lacet={0} expr="determine" tn={LEO_LETTRE} ceinture={0.8} a={{brasD: [10, 78, 8, 0, 0], brasG: [10, 78, 8, 0, 0]}} />},
	{n: "16a", t: T_SEC16 + 0.3, lieu: "boule", lum: DEHORS_P, vue: {de: cm(24, 112, 118), vers: [-20, 120, 0], a: cm(24, 112, 118), aVers: [0, 220, 0], fov: 43, flou: 2, near: 20}, sujet: C, kf: lineaire,
		lp: ({t}) => {const s = etatSecousse(Math.max(0, t - T_SEC16)); return {pose: s.pose, tempete: s.tempete, main: <MainEnfant {...s.main} />, verre: V_SANS_EMPR};}},
	{n: "16b", t: M(13, "volé") - 0.12, lieu: "boule", lum: DEDANS_L, cam: (t) => {const q = leoVol2(t); return {de: [q[0] + 8, q[1] - 6, q[2] + 12], vers: [q[0], q[1] + 2, q[2]], fov: 46, penche: 10, secousse: 0.2};}, sujet: null, rayon: 3, lp: lpDedans({tempete: 0.9}),
		jeu: ({t}) => <Ac nom="Leo" t={t} {...LEO_LETTRE} pos={leoVol2(t)} lacet={20 + t * 70} a={poseEmporte(t)} expr="determine" roulis={20} parties={VIF.souffle} />},
	{n: "17a", t: L(14), lieu: "boule", lum: {...DEHORS_P, plageNette: 40}, vue: {de: horsVerre(74, 0, 22, 14), vers: surSphere(81, 0, -2), a: horsVerre(77, 0, 15, 8), aVers: surSphere(82, 0, -2), fov: 26, near: 1}, sujet: surSphere(81, 0, -2), rayon: 3, lp: () => ({verre: {...V_SANS_EMPR, fissure: 1, loupe: 0.2, reflet: 1.4}}),
		jeu: ({t}) => <LeoAuVerre tenue={LEO_LETTRE} lat={79} lon={0} t={t} expr="determine" buee={0.3} a={{...POSE_COLLE, brasD: [150, 50, 20, 0, 0], brasG: [150, 50, 20, 0, 0], cou: [-20, 0, 0]}} />},
	{n: "17b", t: M(14, "Elle"), lieu: "boule", lum: {...DEHORS_P, plageNette: 4000}, cam: (t) => {const p = lettreChute(t); return {de: [p[0] + 60, p[1] + 26, p[2] + 110], vers: [p[0], p[1] - 4, p[2]], fov: 40, near: 6};}, sujet: null, lp: ({t}) => ({verre: {...V_SANS_EMPR, fissure: 1}, dehors: <LettreRoulee p={lettreChute(t)} t={t} s={1} />})},
	{n: "20a", t: L(15), lieu: "boule", lum: DEDANS_L, vue: {de: [-14, 19, 0], vers: [-26, 26, -32], a: [-18, 22, -4], aVers: [-26, 26, -32], fov: 36}, sujet: null, lp: lpDedans()},
	{n: "20b", t: M(15, "personne"), lieu: "boule", lum: DEDANS, vue: {de: [3, 5.0, 74], vers: [0, 6, 30], a: [2, 4.8, 62], aVers: [0, 6, 30], fov: 46}, sujet: [0, 4, 36], rayon: 9, lp: lpDedans(),
		jeu: ({t}) => <Foule t={t} liste={FOULE_PLACE} ceinture expr="surpris" a={(tt, i) => ({brasD: REST_B, brasG: REST_B, cou: [0, 28 * sin(tt * 1.3 + i * 2), 0]})} />},
	{n: "20c", t: M(15, "Pour"), lieu: "boule", lum: DEDANS_L, vue: {de: [-14, 19, 0], vers: [-26, 26, -32], a: [-20, 24, -8], aVers: [-26, 26, -32], fov: 30}, sujet: null, lp: lpDedans()},
	// ======================================== ligne 21 : à minuit, une lumière s'est allumée dehors
	{n: "21a", t: L(16), lieu: "boule", lum: ECL_BOULE.dehorsNuit, vue: {de: cm(26, 108, 56), vers: [0, 60, 0], a: cm(20, 106, 48), aVers: [0, 62, 0], fov: 38, flou: 2, near: 20}, sujet: C, lp: ({t}) => {const k = lis(k01(t, M(16, "lumière") - 0.1, M(16, "allumée") + 0.3)); return {lampe: k, sapinSalon: 0.3 + 0.7 * k, feu: 0.15 + 0.5 * k, guirlandes: k, verre: {...V_SANS_EMPR, loupe: 0.55}};}},
	// ======================================== ligne 17 : à minuit, une lumière dehors ; derrière le verre, un œil énorme
	{n: "17c", t: M(16, "Derrière") - 0.05, lieu: "boule", lum: {...DEDANS_L, plageNette: 600}, vue: {de: [0, 58, -52], vers: teteFilleVerre(0), a: [0, 58, -46], aVers: teteFilleVerre(0), fov: 50}, sujet: [0, 30, 40], lp: () => ({lampe: 1, verre: {empreintes: 0, flouSalon: 0}}),
		jeu: ({t}) => <><TeteAuVerre {...FILLE} nom="fV" t={t} lat={18} lon={0} d={0} vise={POINTS_VISAGE.oeilD} expr="surpris" ouverts regard={[0.1, -0.4]} />
			<Fig t={t} g={3} p={[-4, 0, 30]} lacet={170} regard={[0, 1]} a={{cou: [-30, 0, 0]}} /><Fig t={t} g={8} p={[5, 0, 26]} lacet={195} a={{cou: [-30, 0, 0]}} /></>},
	// ======================================== ligne 18 : puis un sourire, avec une dent en moins
	{n: "18c", t: L(17), lieu: "boule", lum: {...DEDANS_L, plageNette: 800}, vue: {de: [0, 5, 10], vers: teteFilleVerre(70), a: [0, 5, 14], aVers: teteFilleVerre(70), fov: 52}, sujet: [0, 5, 40], lp: () => ({lampe: 1, verre: {empreintes: 0, flouSalon: 0}}),
		jeu: ({t, k}) => <><TeteAuVerre {...FILLE} nom="fV" t={t} lat={18} lon={0} d={mx(24, 40, lis(k01(k, 0, 0.5)))} vise={POINTS_VISAGE.bouche} expr={t < M(17, "Avec") ? "sourire" : "joie"} ouverts />
			<Fig t={t} g={3} p={[-4, 0, 40]} lacet={170} a={{cou: [-30, 0, 0]}} /><Fig t={t} g={11} p={[3.5, 0, 42]} lacet={190} a={{cou: [-30, 0, 0]}} expr="surpris" /><Fig t={t} g={8} p={[0.5, 0, 46]} lacet={178} a={{cou: [-34, 0, 0]}} /></>},
	// ======================================== ligne 19 : une petite fille, sa boule, elle nous secouait pour qu'on ait de la neige
	{n: "19c", t: L(18), lieu: "boule", lum: DEHORS_G, vue: {de: cm(150, 100, 330), vers: cm(24, 80, 10), a: cm(128, 100, 300), aVers: cm(24, 84, 10), fov: 36, flou: 1, near: 20}, sujet: cm(24, 80, 10), sujets: false, lp: () => ({verre: V_SANS_EMPR}),
		salon: ({t}) => <><Geant {...FILLE} nom="fG" pos={PIED_FILLE} lacet={-28} t={t} a={POSE_PINCE} expr="sourire" ouverts vif={0.4} /><CleGeante sujet={add(PIED_FILLE, [0, 110 * BOULE.ECH, 0])} de={[1.2, 0.5, 1.6]} i={1.6} /></>},
	{n: "19d", t: M(18, "C'était"), lieu: "boule", lum: {...DEHORS_G, plageNette: 3000}, vue: {de: cm(30, 118, 170), vers: cm(62, 106, 16), a: cm(34, 118, 150), aVers: cm(62, 108, 16), fov: 28, near: 10, flou: 1}, sujet: cm(64, 106, 16), sujets: false, lp: () => ({verre: V_SANS_EMPR}),
		salon: ({t}) => <><Geant {...FILLE} nom="fG" pos={PIED_FILLE} lacet={-28} t={t} a={POSE_PINCE} expr="joie" ouverts vif={0.4} /><CleGeante sujet={add(PIED_FILLE, [0, 110 * BOULE.ECH, 0])} de={[0.9, 0.4, 1.6]} i={1.8} /></>},
	{n: "19e", t: M(18, "Elle"), lieu: "boule", lum: DEHORS_G, vue: {de: cm(110, 100, 300), vers: cm(20, 92, 10), a: cm(96, 100, 280), aVers: cm(20, 92, 10), fov: 34, flou: 1, near: 20}, sujet: cm(20, 92, 10), sujets: false,
		lp: ({t}) => ({pose: {p: [0, 10 * sin(t * 6), 0], r: [2.5 * sin(t * 5), 0, 3.5 * sin(t * 6)]}, tempete: 0.3, verre: V_SANS_EMPR}),
		salon: ({t}) => <><Geant {...FILLE} nom="fG" pos={PIED_FILLE} lacet={-28} t={t} a={POSE_PINCE} expr="joie" ouverts vif={0.4} /><CleGeante sujet={add(PIED_FILLE, [0, 110 * BOULE.ECH, 0])} de={[1.2, 0.5, 1.6]} i={1.6} /></>},
	{n: "19f", t: M(18, "pour"), lieu: "boule", lum: DEDANS_L, vue: {de: [0, 4, 70], vers: [0, 22, 12], a: [0, 5, 62], aVers: [0, 40, 10], fov: 58}, sujet: [0, 30, 20], rayon: 3, lp: () => ({tempete: 0.35, verre: V_SANS_EMPR}),
		jeu: ({t}) => <Foule t={t} liste={[[1, -8, 38, 8], [2, 8, 40, -8], [4, 13, 34, -14], [5, -5, 44, 0]]} expr="sourire" a={(tt, i) => ({brasD: REST_B, brasG: REST_B, cou: [-28, 0, 0]})} />},
	// ======================================== ligne 20 : elle a écrit, en énorme : « Le 24, je vous mets sous le sapin. »
	{n: "20d", t: L(19), lieu: "boule", lum: ECL_BOULE.dedansNuit, vue: {de: [0, 46, -84], vers: [0, 80, 112], a: [0, 46, -76], aVers: [0, 76, 112], fov: 64}, sujet: [0, 40, 60], lp: () => ({verre: {empreintes: 0, flouSalon: 0}, lampe: 1, dehors: <FeuilleFille retro={1} />, reverberes: 1})},
	{n: "20e", t: M(19, "Le"), lieu: "boule", lum: DEHORS_G, vue: {de: cm(22, 104, 180), vers: cm(15, 94, 10), a: cm(20, 104, 164), aVers: cm(15, 94, 10), fov: 30, near: 10, flou: 1}, sujet: cm(14, 92, 10), sujets: false, lp: () => ({dehors: <FeuilleFille />, verre: V_SANS_EMPR}),
		salon: ({t}) => <><Geant {...FILLE} nom="fG" pos={cm(50, 0, 0)} lacet={-70} t={t} a={{brasD: [80, 16, 8, 0, 0], brasG: [40, -6, 30, 0, 0], cou: [6, -10, 0]}} expr="joie" ouverts vif={0.3} /><CleGeante sujet={cm(50, 105, 0)} de={[0.6, 0.4, 1]} i={1.4} /></>},
	// ======================================== ligne 21 : le 24, à minuit, des bottes descendent dans la cheminée
	{n: "21c", t: L(20), lieu: "boule", lum: NUIT_SALON, vue: {de: cm(-30, 30, 230), vers: cm(-96, 14, 70), a: cm(-40, 32, 214), aVers: cm(-96, 16, 70), fov: 36, near: 10, flou: 1}, sujet: cm(-96, 10, 70), sujets: false,
		lp: () => ({pose: {p: [-96 * BOULE.ECH, BOULE.sol - BOULE.base, 84 * BOULE.ECH]}, lampe: 0.35, guirlandes: 1, feu: 0.6, verre: V_SANS_EMPR}), salon: () => <LaitBiscuits p={cm(-66, 0, 86)} ry={-20} />},
	{n: "21d", t: M(20, "des"), lieu: "boule", lum: NUIT_SALON, vue: {de: cm(14, 32, 330), vers: cm(0, 34, 440), a: cm(10, 32, 318), aVers: cm(0, 34, 440), fov: 34, near: 10, flou: 1}, sujet: cm(0, 30, 440), sujets: false, lp: () => ({feu: 0.8, lampe: 0.2, verre: V_SANS_EMPR}),
		salon: ({t, k}) => <><Geant {...PERE_NOEL} nom="pnC" pos={posPNCheminee(mx(0.25, 0.85, lis(k01(k, 0, 0.7))))} lacet={180} t={t} a={{jambeD: [4, 6], jambeG: [-6, 10]}} vivant={false} />
			<Pouf p={cm(14, 30, 430)} age={0.2 + k * 0.5} s={160} c="#4a4440" n={10} /><CleGeante sujet={cm(0, 25, 440)} de={[0.2, -0.1, -1]} d={2000} i={3} c="#ffb070" angle={30} /></>},
	// ======================================== ligne 22 : le Père Noël se penche sur la boule, lit la lettre, même les trois pages du maire
	{n: "22d", t: L(21), lieu: "boule", lum: {...DEDANS_L, plageNette: 900}, vue: {de: [0, 30, -90], vers: surSphere(14, 0, 60), a: [0, 30, -84], aVers: surSphere(14, 0, 60), fov: 50}, sujet: [0, 10, 30], lp: () => ({lampe: 1, verre: {empreintes: 0, flouSalon: 0}}),
		jeu: ({t}) => <><TeteAuVerre {...PERE_NOEL} nom="pnV" t={t} lat={14} lon={0} d={40} vise={POINTS_VISAGE.visage} ech={GEANT * 1.1 * 0.2} expr="tendre" ouverts regard={[0, -0.45]} /><Fig t={t} g={5} p={[-3, 0, 20]} lacet={170} a={{cou: [-28, 0, 0]}} /></>},
	{n: "22e", t: M(21, "Il"), lieu: "boule", lum: DEHORS_G, vue: {de: cm(60, 150, 250), vers: cm(-30, 118, 14), a: cm(50, 148, 236), aVers: cm(-30, 118, 14), fov: 40, near: 20, flou: 1}, sujet: cm(-30, 120, 14), sujets: false, lp: () => ({verre: V_SANS_EMPR}),
		salon: ({t}) => <><Geant {...PERE_NOEL} nom="pnL" pos={cm(-58, 0, 14)} lacet={60} t={t} a={POSE_LOUPE} expr="sourire" ouverts vif={0.3} objetD={<Loupe />} /><CleGeante sujet={cm(-50, 130, 14)} de={[0.6, 0.4, 1]} i={1.4} /></>},
	// ======================================== ligne 23 : puis il a regardé la fissure, et il a souri
	{n: "23c", t: L(22), lieu: "boule", lum: DEDANS_L, vue: {de: [4, 150, 8], vers: [0, 164, 0], a: [2, 156, 5], aVers: [0, 165, 0], fov: 44}, sujet: SOMMET, lp: () => ({lampe: 1, verre: {empreintes: 0, fissure: 1, flouSalon: 0.7}, rai: 1})},
	{n: "23d", t: M(22, "Et"), lieu: "boule", lum: {...ECL_BOULE.dehorsProche, plageNette: 1200}, vue: {de: cm(-10, 150, 240), vers: cm(-30, 146, 90), a: cm(-14, 150, 220), aVers: cm(-30, 146, 90), fov: 30, near: 20, flou: 2}, sujet: cm(-30, 146, 90), sujets: false, lp: () => ({verre: V_SANS_EMPR}),
		salon: ({t}) => <><Geant {...PERE_NOEL} nom="pnR" pos={cm(-30, 0, 90)} lacet={10} t={t} a={poseRirePN(t)} expr="rire" ouverts vif={0.2} /><CleGeante sujet={cm(-30, 146, 90)} de={[0.5, 0.3, 1]} i={1.3} /></>},
	// ======================================== ligne 24 : un Père Noël ça passe par toutes les cheminées, même les toutes petites
	{n: "24b", t: L(23), lieu: "boule", lum: DEHORS_G, vue: {de: cm(26, 100, 460), vers: cm(-30, 104, 90), a: cm(22, 102, 440), aVers: cm(-30, 104, 90), fov: 42, near: 20, flou: 1}, sujet: cm(-30, 104, 90), sujets: false, lp: () => ({verre: V_SANS_EMPR}),
		salon: ({t}) => {const u = t - T_CLAQUE(), pr = {nom: "pnG", pos: [0, 0, 0] as V3, lacet: 0, t, ...PERE_NOEL, a: poseClaque(u)} as Perso4Props, m = mainGeant(pr, PIED_PN_CLAQUE, 6, GEANT, -1); return <>
			<Geant {...PERE_NOEL} nom="pnG" pos={PIED_PN_CLAQUE} lacet={6} t={t} a={poseClaque(u)} expr={u > -0.1 ? "clin" : "sourire"} ouverts vivant={false} />
			{u > 0 && <><EclairClaque p={m} age={u} taille={40 * BOULE.ECH} /><Etincelles p={m} age={u} mode="eclat" n={220} rayon={45 * BOULE.ECH} taille={4 * BOULE.ECH} force={3} /></>}
			<CleGeante sujet={cm(-30, 130, 90)} de={[0.8, 0.3, 1.4]} i={1.4} /></>;}},
	{n: "24c", t: L(23) + 0.19 * D23, lieu: "boule", lum: DEHORS_G, cam: (t) => {const {pos, e} = rapetisse(k24c(t)), H = 5.7 * e, v: V3 = [pos[0], pos[1] + 0.5 * H, pos[2]], d = Math.max(1.7 * H, 34 * BOULE.ECH); return {de: [v[0] + 0.45 * d, v[1] + 0.12 * d, v[2] + 0.88 * d], vers: v, fov: 40, near: 5};}, sujet: cm(-10, 100, 50), sujets: false, lp: () => ({verre: V_SANS_EMPR}),
		salon: ({t}) => {const k = k24c(t), kk = lis(k), {pos, e} = rapetisse(k); return <>
			<group position={pos} rotation={[0, rad(mx(6, 20, kk)), 0]} scale={e}><PersoVif4 {...PERE_NOEL} nom="pnP" pos={[0, 0, 0]} lacet={0} t={t} expr="joie" ouverts a={kk < 0.4 ? poseClaque(0.3 + kk) : pose("poingLeve", t)} /></group>
			<Etincelles p={[pos[0], pos[1] + 2.8 * e, pos[2]]} age={0.25 + k * 0.9} mode="spirale" n={220} rayon={3.2 * e} haut={5 * e} taille={0.28 * e} />
			<CleGeante sujet={[pos[0], pos[1] + 2.8 * e, pos[2]]} de={[0.8, 0.3, 1.4]} i={1.4} d={Math.max(300, 14 * e)} /></>;}},
	{n: "24d", t: L(23) + 0.33 * D23, lieu: "boule", lum: {...ECL_BOULE.dehorsProche, plageNette: 160}, vue: {de: cm(18, 93, 34), vers: cm(8, 88, 14), a: cm(16, 92, 30), aVers: cm(8, 88, 14), fov: 34, near: 2, flou: 3}, sujet: cm(8, 88, 14), sujets: false, lp: () => ({verre: V_SANS_EMPR}),
		salon: ({t, k}) => {const e = echelleRapetisse(0.55), pop = lis(k01(k, 0.0, 0.5)); return <><group position={cm(8, 85.05, 14)} rotation={[0, rad(20), 0]} scale={e}><PersoVif4 {...PERE_NOEL} nom="pnP" pos={[0, 0, 0]} lacet={0} t={t} expr="sourire" ouverts a={pose("poingLeve", t)} />
			<group scale={Math.max(0.01, pop)}><AttelageNoel p={[-9, 0, -4]} r={[0, 100, 0]} t={t} n={4} rangs={2} galop={0.4} /></group></group>
			<Etincelles p={cm(8, 85.05, 14)} age={0.2 + k * 0.8} mode="spirale" n={160} rayon={4.5 * e} haut={7 * e} taille={0.5 * e} /><CleGeante sujet={cm(8, 88, 14)} de={[0.4, 0.5, 1]} d={600} i={1.6} /></>;}},
	{n: "24e", t: L(23) + 0.44 * D23, lieu: "boule", lum: {...ECL_BOULE.dehorsProche, plageNette: 20}, vue: {de: [6, 176, 9], vers: [0, 166, 0], fov: 40, near: 0.3}, sujet: SOMMET, lp: () => ({verre: {...V_SANS_EMPR, fissure: 1, loupe: 0.1}}), jeu: ({t, k}) => <ConvoiNoel k={mx(kFente(0) - 0.006, kFente(4) + 0.012, k)} t={t} />},
	{n: "24f", t: L(23) + 0.68 * D23, lieu: "boule", lum: DEDANS_L, cam: (t) => {const q = etatConvoi(kConvoi(t)).elements[2].p as V3, w = lis(k01(q[1], 125, 70)); return {de: lerp3([q[0] + 10, q[1] - 12, q[2] + 24], [q[0] * 0.35 + 6, Math.max(14, q[1] + 2), 70], w), vers: q, fov: 46};}, sujet: [0, 5, 54], rayon: 3, lp: () => ({lampe: 1, verre: {empreintes: 0}}),
		jeu: ({t}) => <><ConvoiNoel k={kConvoi(t)} t={t} />{CRI.map(([x, y, z, g], i) => <Fig key={i} t={t} g={g} p={[x, y, z]} lacet={170 + i * 10} expr="joie" a={{cou: [-40, 0, 0], brasD: [150, 10, 20, 0, 0], brasG: i % 2 ? [150, 10, 20, 0, 0] : [10, 4, 10, 0, 0]}} />)}</>},
	{n: "24g", t: L(24) - 0.43, lieu: "boule", lum: DEDANS, vue: {de: [16, 6.5, 52], vers: [-4, 4.5, 24], a: [14, 6.5, 50], aVers: [-4, 4.5, 24], fov: 44}, sujet: [-4, 4, 28], rayon: 5, lp: lpDedans(),
		jeu: ({t, k}) => <><AttelageNoel p={[TRAINEAU_PLACE.p[0], mx(11, 0.2, lis(k)), TRAINEAU_PLACE.p[2]]} r={[mx(-16, 0, k), TRAINEAU_PLACE.ry, 0]} t={t} n={4} rangs={2} galop={1 - k} />{CRI.map(([x, y, z, g], i) => <Fig key={i} t={t} g={g} p={[x * 0.6 - 4, y, z - 24]} lacet={150 + i * 12} expr="joie" a={{cou: [-14, 0, 0], brasD: [150, 10, 20, 0, 0], brasG: [150, 10, 20, 0, 0]}} />)}</>},
	// ======================================== ligne 25 : le maire a eu ses trois pages, en charbon
	{n: "25b", t: L(24), lieu: "boule", lum: DEDANS, vue: {de: [44, 5, -14], vers: [36, 4.0, -26], a: [42, 5, -16], aVers: [36, 4.0, -26], fov: 42}, sujet: [36, 4.8, -26], lp: lpDedans(),
		jeu: ({t}) => {const tp = M(24, "En") - 0.05, age = t - tp; return age < 0 ? <><PersoVif4 {...MAIRE_HIVER} nom="mA" pos={[36, 0, -26]} lacet={20} t={t} expr="sourire" ouverts a={{brasD: [56, 8, 30, 0, 0], brasG: [56, 8, 30, 0, 0]}} />
			<CadeauBoite p={[37.2, 0, -22.4]} ry={20} ouvert={0.25}><PagesCharbon s={0.55} eventail={0} /></CadeauBoite></>
			: <><PersoVif4 {...noircir(MAIRE_HIVER, Math.min(0.92, 0.3 + age))} nom="mA" pos={[36, 0, -26]} lacet={20} t={t} expr="choque" ouverts a={{brasD: [80, 8, 40, 0, 0], brasG: [80, 8, 40, 0, 0]}} objetD={<PagesCharbon s={0.5} debout eventail={1} />} />
			<Pouf p={[37, 3.2, -23.4]} age={age} s={2.2} /></>;}},
	{n: "25c", t: M(24, "charbon") + 0.35, lieu: "boule", lum: DEDANS, vue: {de: [4, 5.6, 72], vers: [0, 5, 30], a: [2, 5.4, 66], aVers: [0, 5, 30], fov: 50}, sujet: [0, 4, 36], rayon: 7, lp: lpDedans(),
		jeu: ({t}) => <Foule t={t} liste={[[1, -4, 38, 8], [2, 1.5, 42, -8], [3, -7, 33, 16], [4, 6, 34, -14], [5, -1, 31, 0], [6, 8, 40, -6]]} expr="rire" a={(tt, i) => ({brasD: [70, 8, 60, 0, 0], brasG: [70, 8, 60, 0, 0], taille: [8 * sin(tt * 12 + i), 0, 0]})} />},
	// ======================================== ligne 26 : Biscotte, une croquette de dehors, plus grande que la mairie
	{n: "26b", t: L(25), lieu: "boule", lum: DEDANS, vue: {de: [-8, 4, 40], vers: [24, 14, -30], a: [-4, 4, 36], aVers: [20, 12, -30], fov: 58}, sujet: [12, 1.5, 0], lp: lpDedans(),
		jeu: ({t}) => <><Croquette p={[14, 21.6, -20]} r={[0, -24, 4]} debout /><Biscotte p={[3, 0, 24]} ry={150} t={t} expr="content" queue={1} /></>},
	{n: "26c", t: M(25, "Plus") - 0.1, lieu: "boule", lum: DEDANS, vue: {de: [-6, 3.0, 44], vers: [6, 3.2, 24], a: [-3, 3.2, 40], aVers: [6, 3.4, 24], fov: 44}, sujet: [3, 2, 24], rayon: 3.4, lp: lpDedans(),
		jeu: ({t}) => <><Croquette p={[14, 21.6, -20]} r={[0, -24, 4]} debout /><Biscotte p={[3, Math.max(0, 1.6 * Math.abs(sin(t * 7))), 24]} ry={170} t={t} expr="content" queue={1} /></>},
	// ======================================== ligne 27 : maman, une écharpe, la première de sa vie
	{n: "27b", t: L(26), lieu: "boule", lum: DEDANS, vue: {de: [-10, 4.6, 38], vers: [-14, 3.6, 26], a: [-11, 4.6, 36], aVers: [-14, 3.8, 26], fov: 44}, sujet: [-14, 4.8, 26], lp: lpDedans(),
		jeu: ({t}) => <><PersoVif4 {...MAMAN} nom="maE" pos={[-14, 0, 26]} lacet={20} t={t} expr="pleure" ouverts a={{brasD: [40, -10, 100, 40, 0], brasG: [40, -10, 100, 40, 0]}} /><CadeauEcharpe p={[-12.4, 0, 29.5]} ry={30} ouvert={1} sort={0.5} />
			<Leo t={t} p={[-10, 0, 28]} lacet={40} expr="surpris" a={MAINS} /></>},
	// ======================================== ligne 28 : et moi, une ceinture, pour m'attacher à 18 h, jamais mise
	{n: "28b", t: L(27), lieu: "boule", lum: DEDANS, vue: {de: [10, 4.2, 38], vers: [6, 3.4, 28], a: [9, 4.2, 36], aVers: [6, 3.6, 28], fov: 44}, sujet: [6, 4.6, 28], lp: lpDedans(),
		jeu: ({t}) => <><PersoVif4 {...LEO_HIVER} nom="leoC" pos={[6, 0, 28]} lacet={-20} t={t} expr="mepris" ouverts /><CadeauCeinture p={[4.6, 0, 31]} ry={-30} ouvert={1} sort={0.6} /></>},
	{n: "28c", t: M(27, "Je"), lieu: "boule", lum: DEDANS, vue: {de: [12, 4.6, 40], vers: [6, 3.6, 28], a: [10, 4.6, 38], aVers: [6, 3.8, 28], fov: 46}, sujet: [6, 4.4, 29], rayon: 4, lp: lpDedans(),
		jeu: ({t}) => {const u = k01(t, M(27, "Je"), M(27, "Je") + 0.7); return <><PersoVif4 {...LEO_HIVER} nom="leoC" pos={[6, 0, 28]} lacet={-20} t={t} expr="mepris" ouverts a={{brasD: [mx(40, 150, u), 8, 20, 0, 0], brasG: [30, 8, 30, 0, 0]}} />
			<Biscotte p={[mx(3, 9, u), Math.max(0, 1.3 * sin(u * 3.1)), 32]} ry={-90} t={t} expr="content" queue={1} /></>;}},
	// ======================================== ligne 29 : en partant, la petite fille voulait recoller la fissure
	{n: "29b", t: L(28), lieu: "boule", lum: DEHORS_G, vue: {de: cm(70, 120, 420), vers: cm(-10, 95, 40), a: cm(60, 120, 400), aVers: cm(-10, 98, 40), fov: 40, near: 20, flou: 1}, sujet: cm(-10, 110, 40), sujets: false, lp: () => ({verre: V_SANS_EMPR}),
		salon: ({t}) => <><Geant {...FILLE} nom="fC" pos={PIED_FILLE} lacet={-62} t={t} a={POSE_COLLE_F} expr="determine" ouverts vif={0.3} objetD={<TubeColle s={1 / 30} r={[90, 0, 0]} />} />
			<Geant {...PERE_NOEL} nom="pnC2" pos={PIED_PN} lacet={70} t={t} expr="sourire" ouverts vif={0.4} /><CleGeante sujet={cm(-10, 130, 60)} de={[1, 0.4, 1.6]} i={1.4} /></>},
	// ======================================== ligne 30 : « Non. Laisse-la. Comme ça, je pourrai revenir. »
	{n: "30c", t: L(29), lieu: "boule", lum: DEHORS_G, vue: {de: cm(-30, 115, 460), vers: cm(-30, 105, 70), a: cm(-30, 118, 440), aVers: cm(-30, 108, 70), fov: 40, near: 20, flou: 1}, sujet: cm(-30, 125, 70), sujets: false, lp: () => ({verre: V_SANS_EMPR}),
		salon: ({t}) => {const pp = cm(-60, 0, 70), ecart = PN_FILLE_ECART.map((v) => v * GEANT) as V3; return <>
			<Geant {...PERE_NOEL} nom="pnT" pos={pp} lacet={t < M(29, "Comme") ? 0 : -14} t={t} a={{...POSE_MAIN_TETE, brasG: [34, 26, 36, -8, -12]}} expr={t < M(29, "Comme") ? "sourire" : "clin"} ouverts vif={0.3} />
			<Geant {...FILLE} nom="fT" pos={add(pp, [ecart[0] * 0.92, 0, ecart[2] * 1.5])} lacet={-24} t={t} expr="joie" ouverts vif={0.3} a={{cou: [-22, 14, 0]}} />
			<CleGeante sujet={cm(-30, 125, 70)} de={[0, 0.4, 1]} i={1.3} /></>;}},
	{n: "30d", t: M(29, "Comme") + 0.55, lieu: "boule", lum: ECL_BOULE.dedansNuit, vue: {de: [4, 146, 12], vers: [0, 165, 0], a: [3, 150, 10], aVers: [0, 165, 0], fov: 44}, sujet: SOMMET, lp: () => ({verre: {empreintes: 0, fissure: 1, flouSalon: 0.7}, rai: 0.5, lampe: 0.6, tempete: 0.15}), jeu: ({t}) => <GuirlandeFissure t={t} />},

];
/** Léo emporté (8) : monte du sol au verre en tourbillonnant. */
function leoVol(t: number): V3 {const u = lis(k01(t, M(7, "je"), M(7, "Contre")));return [mx(0, 10, u) + 6 * sin(t * 3.1) * u, mx(5, 118, u), mx(30, 10, u) + 8 * Math.cos(t * 2.6) * u];}
/** Léo emporté (16-17) : monte plus haut, vers la fissure. */
function leoVol2(t: number): V3 {const u = lis(k01(t, M(13, "volé") - 0.1, L(14) + 0.25));return [mx(0, 4, u) + 5 * sin(t * 3.1) * u, mx(5, 150, u), mx(30, -4, u) + 6 * Math.cos(t * 2.6) * u];}
/** La lettre qui tombe dehors, de la fissure (sommet) au tapis. */
function lettreChute(t: number): V3 {
	const k = k01(t, M(14, "Elle") + 0.05, M(14, "passée") + 0.95), p0: V3 = [0, 172, 0], p1: V3 = [BOULE.piedCommode[0] + 40, BOULE.piedCommode[1] + 6, BOULE.piedCommode[2] + 120];
	const d = k * k; return [mx(p0[0], p1[0], k) + 30 * Math.sin(k * 5) * k, mx(p0[1], p1[1], d), mx(p0[2], p1[2], k) + 20 * k];
}
const Bx: React.FC<{p: V3; s: V3; c: string}> = ({p, s, c}) => <mesh position={p} castShadow receiveShadow><boxGeometry args={s} /><meshStandardMaterial color={c} roughness={0.7} /></mesh>;
void lerp3; void hautVerre; void Cadeau; void bruit;

// ---------------------------------------------------------------- scène
const Scene: React.FC<{t: number}> = ({t: tv}) => {
	const pret = usePret4();
	const t = Math.min(tv, T_FIGE);
	let i = 0; for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j;
	const p = PLANS[i], fin = i + 1 < PLANS.length ? PLANS[i + 1].t : T_FIGE + 0.5, d = t - p.t, k = d / (fin - p.t);
	const O: V3 = p.lieu === "piece" ? [BOULE.O[0], BOULE.O[1] + 20000, BOULE.O[2]] : BOULE.O;
	const w = (q: V3): V3 => [q[0] + O[0], q[1] + O[1], q[2] + O[2]];
	const hn = (g: number, am: number): V3 => [bruit(t * 0.9, g) * am, bruit(t * 1.1, g + 3) * am * 0.8, bruit(t * 0.8, g + 6) * am];
	const pv = p.cam ? p.cam(t) : p.vue!;
	const big = p.lieu === "boule" && (pv.near ?? 0.1) >= 3;
	const od = big ? [0, 0, 0] as V3 : hn(1, 0.07), ov = big ? [0, 0, 0] as V3 : hn(5, 0.1);
	const ad = (q: V3, o: V3): V3 => [q[0] + o[0], q[1] + o[1], q[2] + o[2]];
	const vue: Vue4 = {de: V(...w(ad(pv.de, od))), vers: V(...w(ad(pv.vers, ov))), a: pv.a ? V(...w(ad(pv.a, od))) : undefined, aVers: pv.aVers ? V(...w(ad(pv.aVers, ov))) : undefined, fov: pv.fov, flou: pv.flou, penche: pv.penche, secousse: pv.secousse, near: pv.near, aNear: pv.aNear, far: 30000};
	const kc = (p.kf ?? vif)(Math.min(1, k));
	const cam = vue.aVers ? vue.vers.clone().lerp(vue.aVers, kc) : vue.vers;
	const sujet = p.sujet === null ? null : p.sujet ? V(...w(p.sujet)) : cam;
	const ecl = {...p.lum};
	const ctx = {t, d, k, dur: fin - p.t};
	return (<>
		<Cam4 v={vue} k={kc} t={t} />
		<Eclairage4 amb="jour" {...ecl} cible={(sujet ?? cam).toArray() as V3} sujets={p.sujets === false ? [] : sujet && p.jeu ? [sujet] : []} rayon={p.rayon ?? 3} flou={pv.flou ?? 0} net={sujet ?? cam} {...(getInputProps() as Partial<Eclairage4Props>)} />
		<group position={O}>
			{p.lieu === "boule"
				? <><LieuBoule t={t} {...(p.lp ? p.lp(ctx) : {})}><HumeurCtx.Provider value="calme">{pret && p.jeu?.(ctx)}</HumeurCtx.Provider></LieuBoule>{pret && p.salon?.(ctx)}</>
				: <><PieceMaison t={t} {...(p.piece ? p.piece(ctx) : {})} /><HumeurCtx.Provider value="calme">{pret && p.jeu?.(ctx)}</HumeurCtx.Provider></>}
		</group>
	</>);
};

// ---------------------------------------------------------------- sous-titres
const AFF: [string[], string][] = [
	[["vingt-quatre"], "24"], [["trois", "cent", "soixante-cinq"], "365"], [["dix-huit", "heures", "moins", "une"], "18 h moins 1"], [["dix-huit", "heures"], "18 h"], [["douze", "ans"], "12 ans"], [["vingt", "décembre"], "20 décembre"],
];
const MOTS: Mot[] = (() => {
	const out: Mot[] = [];
	for (let i = 0; i < MT.length; i++) {
		const f = AFF.find(([ws]) => ws.every((x, j) => MT[i + j] && MT[i + j].ligne === MT[i].ligne && MT[i + j].mot.toLowerCase() === x));
		if (f) {out.push({mot: f[1], debut: MT[i].debut, fin: MT[i + f[0].length - 1].fin, ligne: MT[i].ligne, fp: MT[i + f[0].length - 1].fp}); i += f[0].length - 1;} else out.push(MT[i]);
	}
	return out;
})();
type Bloc = {m: string; debut: number; fin: number};
const BLOCS: Bloc[] = (() => {
	const out: Bloc[] = [];
	for (let i = 0; i < MOTS.length; i++) {
		const a = MOTS[i], b = MOTS[i + 1];
		if (b && !a.fp && b.ligne === a.ligne && a.mot.length + b.mot.length <= 10 && b.debut - a.fin < 0.25) {out.push({m: `${a.mot} ${b.mot}`, debut: a.debut, fin: b.fin}); i++;}
		else out.push({m: a.mot, debut: a.debut, fin: a.fin});
	}
	return out;
})();
const COUL: [RegExp, string][] = [[/\d/, "#ffd93b"], [/boule|neige/i, "#ffd93b"], [/dix-huit/i, "#ffd93b"], [/Père|Noël/i, "#ffd93b"], [/lettre/i, "#ffd93b"], [/fissure/i, "#ffd93b"], [/dent|moins|toutes|petites|revenir/i, "#ffd93b"], [/maire/i, "#ff9a8a"], [/Biscotte/i, "#e8b878"]];
const SousTitres: React.FC<{f: number}> = ({f}) => {
	const t = f / 30;
	let j = -1; for (let q = 0; q < BLOCS.length; q++) if (t >= BLOCS[q].debut - 0.03) j = q; else break;
	if (j < 0 || t > T_NOIR) return null;
	const b = BLOCS[j], suiv = BLOCS[j + 1];
	if (t > Math.min(b.fin + 0.55, suiv ? suiv.debut : 1e9)) return null;
	let pi = 0; for (let q = 0; q < PLANS.length; q++) if (Math.min(t, T_FIGE) >= PLANS[q].t) pi = q;
	const s = interpolate(spring({frame: Math.round((t - b.debut) * 30), fps: 30, config: {damping: 12, stiffness: 260, mass: 0.5}}), [0, 1], [0.7, 1]);
	const c = COUL.find(([r]) => r.test(b.m))?.[1] ?? "#ffffff";
	return (
		<AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: PLANS[pi].st ?? 1250}}>
			<div style={{transform: `scale(${s})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 104, lineHeight: 1, color: c, WebkitTextStroke: "16px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", textAlign: "center", maxWidth: 1000}}>{b.m}</div>
		</AbsoluteFill>
	);
};
// ---------------------------------------------------------------- cartons jaunes (haut de l'image) et compteur « J-4 » (coin)
type Carton = {t0: number; t1: number; l: string[]; y: number; fs: number; c?: string};
const CARTONS: Carton[] = [
	{t0: 0.0, t1: 2.3, l: ["ON VIT DANS UNE", "BOULE À NEIGE"], y: 250, fs: 104},
	{t0: L(1), t1: T_SEC[0] + 0.3, l: ["18 H"], y: 330, fs: 230, c: "#ff5a4a"},
	{t0: M(15, "soir") - 0.05, t1: M(15, "personne"), l: ["18 H"], y: 330, fs: 230, c: "#ff5a4a"},
];
const Cartons: React.FC<{f: number}> = ({f}) => {
	const t = f / 30;
	return <>{CARTONS.filter((c) => t >= c.t0 && t < c.t1).map((c, i) => {
		const s = interpolate(spring({frame: Math.round((t - c.t0) * 30), fps: 30, config: {damping: 10, stiffness: 240, mass: 0.6}}), [0, 1], [0.55, 1]);
		return <AbsoluteFill key={i} style={{justifyContent: "flex-start", alignItems: "center", paddingTop: c.y}}>
			<div style={{transform: `scale(${s})`, fontFamily: "Outfit", fontWeight: 900, fontSize: c.fs, lineHeight: 1.02, color: c.c ?? "#ffd93b", WebkitTextStroke: `${Math.round(c.fs / 6.5)}px #0d0d10`, paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(0,0,0,0.35)", textAlign: "center", maxWidth: 1020}}>
				{c.l.map((x, j) => <div key={j}>{x}</div>)}
			</div>
		</AbsoluteFill>;
	})}</>;
};
const Voiles: React.FC<{t: number}> = ({t}) => t >= T_NOIR ? <AbsoluteFill style={{backgroundColor: "#000"}} /> : null;

const rendu = (t: number) => (
	<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
		<Scene t={t} />
	</ThreeCanvas>
);
export const BouleP1: React.FC = () => {
	const f = useCurrentFrame(), t = f / 30;
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<Sequence from={0} durationInFrames={Math.round(FIN * 30)}>
				{rendu(t)}
				<Voiles t={t} />
				<Cartons f={f} />
				
				<SousTitres f={f} />
			</Sequence>
			<Audio src={staticFile(`ep/${SLUG}/voice.mp3`)} />
			<Audio src={staticFile(`ep/${SLUG}/bruitages.mp3`)} />
		</AbsoluteFill>
	);
};

/** Relecture : sans props, images 0…N-1 à 12 %, N…2N-1 à 50 %, 2N…3N-1 à 92 % de chaque plan ; `liste` = [[n° du plan, instant 0…1], …] ;
 * `pas` = une image tous les `pas` s ; `sansTexte` (image sans sous-titres, pour le fond du carton). */
export const N_RELECTURE_BOULE = PLANS.length * 3;
export const PLANS_BOULE = PLANS.map((p) => ({n: p.n, t: p.t}));
export const T_FIGE_BOULE = T_FIGE;
const POS3 = [0.12, 0.5, 0.92];
export const RelectureBoule: React.FC<{pos?: number; liste?: [string, number][]; pas?: number; sansTexte?: boolean; t0?: number}> = ({pos, liste, pas, sansTexte, t0}) => {
	const f = useCurrentFrame(), N = PLANS.length;
	let i = f % N, u = pos ?? POS3[Math.floor(f / N) % 3];
	if (liste) {const e = liste[Math.min(f, liste.length - 1)]; i = Math.max(0, PLANS.findIndex((q) => q.n === e[0])); u = e[1];}
	let t = 0;
	if (pas) {t = Math.min((t0 ?? 0) + f * pas, T_FIGE); i = 0; for (let j = 0; j < N; j++) if (t >= PLANS[j].t) i = j; u = (t - PLANS[i].t) / ((i + 1 < N ? PLANS[i + 1].t : T_FIGE + 0.5) - PLANS[i].t);}
	else {const a = PLANS[i].t, b = i + 1 < N ? PLANS[i + 1].t : T_FIGE + 0.5; t = a + (b - a) * u;}
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			{rendu(t)}
			{!sansTexte && <><Cartons f={Math.round(t * 30)} /><SousTitres f={Math.round(t * 30)} />
				<div style={{position: "absolute", top: 40, left: 40, fontSize: 90, fontFamily: "Outfit", fontWeight: 900, color: "#fff", WebkitTextStroke: "8px #000", paintOrder: "stroke fill"}}>{PLANS[i].n}<span style={{fontSize: 50}}> {Math.round(u * 100)}%</span></div></>}
		</AbsoluteFill>
	);
};
