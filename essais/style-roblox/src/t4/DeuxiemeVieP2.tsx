// « La deuxième vie » partie 2 (a29, Anime Cube, 19/12/2026) : « Celui qui se souvient ». Même mécanique que DeuxiemeVieP1.tsx :
// un plan = {n, t, lieu, vue (repère LOCAL du lieu), jeu}, une seule horloge (la voix : lignes.json / mots.json de a29), Eclairage4.
// Lieux neufs (marais, cuisine, forêt) et objets neufs : LieuxDV2.tsx / ObjetsDV2.tsx (autre session) ; tant que decors-dv2.md n'existe pas,
// les plans qui s'y tournent utilisent les pièces provisoires de la section PROV. Relecture : RelectureDV2.
import React from "react";
import {AbsoluteFill, Audio, Sequence, getInputProps, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Angles4, Perso4Props, Tenue4, repereMain4, usePret4} from "./Perso4";
import {PersoVif4, Vif, propsVif} from "./PersoVif4";
import {Partie, VIF, mix, tremble, cles, ajouter, sautille, marcheFiere, tombeGenoux, rireVif} from "./Anim4";
import {Cam4, V, V3, Vue4, cibleVue} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {LIEUX, NomLieu} from "./Decors4";
import {Poussiere5, Etincelles5} from "./FX5";
import {pose, poser} from "./Poses4";
import {figurant} from "./Troupe4";
import {DV, ECL_DV, flashPlace} from "./LieuxDeuxiemeVie";
import {AUREL, KAEL, KAEL_ROI, LINA, mineur, soldat} from "./TroupeDeuxiemeVie";
import {CouronneRoyale, ManteauRoyal} from "./AccessoiresDeuxiemeVie";
import {Charbon} from "./ObjetsDV1";
import {CielRouge, DV2, ECL_DV2, FeuillesTombent, LIEUX_DV2, YeuxBraiseBete, feuillePos, passerellePas} from "./LieuxDV2";
import {DessinMural, EpeeFermier, FERMIER, Louche, tracePointe} from "./ObjetsDV2";
import {PointeEpeeDV, VillageEnFeu, VILLAGE_FEU, ECL_VILLAGE_FEU} from "./FXDeuxiemeVie";
import {PEAU_FONCEE} from "./EclRef";
import {Plan as _P, choc, gros, k01, lis, mx, vif} from "./FlammeBlanche";
import {CartonFin, DUREE_CARTON_FIN} from "./CartonFin";
import mots from "../../episodes/a29-deuxieme-vie-p2/mots.json";
import bouches from "../../episodes/a29-deuxieme-vie-p2/bouche.json";
import lignesVoix from "../../episodes/a29-deuxieme-vie-p2/lignes.json";

void (null as unknown as _P);
const SLUG = "a29-deuxieme-vie-p2";
// ---------------------------------------------------------------- horloge : la voix de a29
const LG = lignesVoix as {debut: number; fin: number}[];
const MT = (mots as {mots: {mot: string; debut: number; fin: number; ligne: number}[]}).mots;
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
export const ABSENTS: string[] = [];
const L = (i: number, k = 0) => LG[i].debut + k * (LG[i].fin - LG[i].debut);
/** Mot d'une ligne (casse et ponctuation ignorées). Mot absent : repli proportionnel, signalé dans ABSENTS. */
const M = (i: number, m: string, k = 0, n = 0) => {
	const w = MT.filter((q) => q.ligne === i && norm(q.mot) === norm(m))[n];
	if (!w) {ABSENTS.push(`${i}:${m}`); return L(i, 0.5) + k * 0.2;}
	return w.debut + k * (w.fin - w.debut);
};
export const FIN_DV2 = LG[LG.length - 1].fin + 0.35;
export const DUREE_DV2 = Math.round(FIN_DV2 * 30) / 30;
const B = bouches as unknown as Record<string, string>;
const brut = (s: string, i: number) => (i >= 0 && i < s.length ? (s.charCodeAt(i) - 48) / 9 : 0);
const en = (qui: string, t: number) => {
	const s = B[qui]; if (!s) return 0;
	const i = Math.round(t * 30), m = (j: number) => Math.max(brut(s, j - 2), brut(s, j - 1), brut(s, j), brut(s, j + 1), brut(s, j + 2));
	return (m(i - 1) + 2 * m(i) + m(i + 1)) / 4;
};
type Ex = Perso4Props["expr"];
const S3 = Math.sin;
const E_T = DV.trone.estrade, FONT = DV.place.fontaine;

// ---------------------------------------------------------------- acteurs
type Pj = {nom: string; tn: Tenue4; t: number; p: V3; lacet?: number; expr?: Ex; a?: Angles4; qui?: string; regard?: [number, number]; humeur?: Vif["humeur"]; vif?: number; parties?: readonly Partie[]; objetD?: React.ReactNode; objetG?: React.ReactNode; ampl?: number; incline?: [number, number]; fantome?: Perso4Props["fantome"]};
const Pj: React.FC<Pj> = ({tn, qui, t, p, lacet = 0, ampl = 0.35, humeur = "calme", vif: v = 0.9, parties = VIF.debout, ...r}) => (
	<PersoVif4 {...tn} {...r} t={t} pos={p} lacet={lacet} ampl={ampl} parle={qui ? en(qui, t) : 0} humeur={humeur} vif={v} parties={parties} />
);
const BR: Angles4 = {brasD: [8, 8, 20, 0, 0], brasG: [8, 8, 20, 0, 0]};
const FIG = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => figurant(6100 + i * 17, {maison: "village", genre: i % 3 === 2 ? "fille" : "garcon"}));
const kaelRoi = (lame: number, couronne: boolean, age = 1): Tenue4 => ({...KAEL_ROI, extraTete: couronne ? <CouronneRoyale /> : undefined, extraBuste: <><ManteauRoyal c="#1f2b62" /><PointeEpeeDV p={[0.08, 1.1, 0.52]} dir={[-0.45, 0.5, 1]} k={lame} age={age} local /></>});
const ARM = {type: "armure" as const, c1: "#8f96a8", accent: "#c8d0dc", tabard: "#2c4f8c", tabardBord: "#c8d0dc"};
const ARM_K: Tenue4 = {...KAEL, habit: ARM, epauliere: "#a4acbc", epaulieres: true};
const ASSIS = (t: number, o: Angles4 = {}): Angles4 => poser({...pose("assis", t, {sol: false}), ...o});

// ---------------------------------------------------------------- lumières
const FLASH = (base: Partial<Eclairage4Props>): Partial<Eclairage4Props> => ({...base, etal: {...base.etal, sat: -0.62, ombres: ["#40362a", 0.06], lumieres: ["#e6d6b4", 0.1], vignette: 0.85, contraste: 0.12} as Eclairage4Props["etal"]});
type Ecl = Partial<Eclairage4Props>;
const E_TRONE = ECL_DV.trone, E_CH = ECL_DV.chambre;
const E_JOUR: Ecl = flashPlace("neutre", 0);
const E_NUIT: Ecl = ECL_DV2.placeNuit, E_ROUGE: Ecl = ECL_DV2.placeNuitRouge, E_CH_NUIT: Ecl = ECL_DV2.chambreNuit, E_FORET: Ecl = ECL_DV2.foret, E_MARAIS: Ecl = ECL_DV2.marais, E_CUISINE: Ecl = ECL_DV2.cuisine;
/** Heure dorée → mauve (la place à la fontaine). */
const E_SOIR: Ecl = {...ECL_DV.place, amb: "crepuscule", ciel: [[0, "#4a3a8a"], [0.45, "#b0609a"], [0.8, "#ff9a5a"], [1, "#ffd08a"]], brume: ["#d89a8a", 120, 600], hemi: ["#b090d8", "#c08060", 1.1],
	soleil: {c: "#ff9a58", i: 3.4, dir: [-26, 9, 16], ombre: 50} as Ecl["soleil"], face: {c: "#ffd0a8", i: 3, az: 0, el: 8} as Ecl["face"], etal: {expo: 1.15, sat: 0.15, ombres: ["#4a2a6a", 0.05], lumieres: ["#ffc890", 0.07]} as Ecl["etal"]};
/** La nuit tombe (Kael s'en va). */
const E_TOMBE: Ecl = {...E_SOIR, ciel: [[0, "#0a0a2a"], [0.5, "#2a2a6a"], [0.88, "#7a4a7a"], [1, "#c07a6a"]], hemi: ["#7a78c8", "#6a4a50", 0.9],
	soleil: {c: "#8a90e0", i: 1.6, dir: [-20, 14, 12], ombre: 40} as Ecl["soleil"], face: {c: "#b8b8f0", i: 3, az: 0, el: 8} as Ecl["face"], etal: {expo: 1.25, sat: 0.1, ombres: ["#1a1840", 0.06], lumieres: ["#ffb070", 0.05]} as Ecl["etal"]};
// ================================================================ lieux
const LIEU_FEU = {O: VILLAGE_FEU.O, Comp: VillageEnFeu, ecl: ECL_VILLAGE_FEU};
type NomLieuX = NomLieu | "feu" | "marais" | "cuisine" | "foret";
const lieuDe = (n: NomLieuX) => {
	if (n === "feu") return LIEU_FEU as unknown as (typeof LIEUX)["dvPlace"];
	if (n === "marais") return LIEUX_DV2.dvMarais as unknown as (typeof LIEUX)["dvPlace"];
	if (n === "cuisine") return LIEUX_DV2.dvCuisine as unknown as (typeof LIEUX)["dvPlace"];
	if (n === "foret") return LIEUX_DV2.dvForet as unknown as (typeof LIEUX)["dvPlace"];
	return LIEUX[n];
};
const EP = (angle = 25, o: {roule?: number; tourne?: number; soupe?: number; t?: number; long?: number} = {}) => <EpeeFermier angle={angle} {...o} />;
const FERM: Tenue4 = FERMIER;

// ---------------------------------------------------------------- repères de la place et de la chambre
const tete = (p: V3, taille = 1, dy = 0): V3 => [p[0], p[1] + 4.7 * taille + dy, p[2]];
const KP0: V3 = [0, 0, 3];
const AUR_RIM: V3 = [5.6, 1.4, 4];
const LIT_K: V3 = [-5, 1.1, -1.2];
const MUR_X = 7;
const mainPos = (tn: Tenue4, nom: string, p: V3, lacet: number, a: Angles4, t: number, cote: 1 | -1, humeur: Vif["humeur"] = "tendu", v = 0.3): V3 => {
	const m = repereMain4(propsVif({nom, ...tn, pos: p, lacet, t, ampl: 0.35, a, humeur, vif: v, parties: VIF.corps}), cote), q = new THREE.Vector3(0, -0.4, 0.3).applyMatrix4(m);
	return [q.x, q.y, q.z];
};

// ---------------------------------------------------------------- petits ensembles
const LinaDort: React.FC<{t: number; crayon?: boolean}> = ({t, crayon}) => (
	<group position={[5.2, 1.95, 1.5]} rotation={[-Math.PI / 2, 0, 0]}>
		<Pj nom="Li" tn={crayon ? {...LINA, extraTete: <Charbon forme="couronne" az={-0.7} />} : LINA} t={t} p={[0, 0, 0]} lacet={0} expr="endormi" a={{brasD: [8, 12, 24], brasG: [8, 12, 24]}} humeur="calme" vif={0.2} parties={VIF.souffle} />
	</group>
);
const CHARBON_OBJ = <mesh position={[0, -0.2, 0.2]} scale={[0.28, 0.1, 0.1]} rotation={[0, 0, 0.5]}><boxGeometry args={[1, 1, 1]} /><meshStandardMaterial color="#14121a" roughness={0.9} /></mesh>;
/** Les sept Aurel fantômes (vert d'eau, translucides) en arc derrière lui, qui apparaissent l'un après l'autre. */
const Sept: React.FC<{t: number; t0: number; centre: V3; pas?: number}> = ({t, t0, centre, pas = 0.3}) => <>
	{Array.from({length: 7}, (_, i) => {
		const j = i - 3, tt = t0 + pas * i, k = lis(k01(t, tt, tt + 0.3)); if (k <= 0) return null;
		const x = centre[0] + j * 1.3, z = centre[2] - 2.6 - 0.35 * Math.abs(j);
		return <Pj key={i} nom={"Sp" + i} tn={{...AUREL, taille: (AUREL.taille ?? 1) * (0.7 + 0.3 * k)}} t={t + i * 0.5} p={[x, 0.5 * (1 - k), z]} lacet={-j * 9} expr="neutre" a={poser({...BR, brasD: [6, 8, 22]})} humeur="calme" vif={0.3} parties={VIF.souffle} fantome={{k: 1, corps: 0.45}} />;
	})}
</>;
/** Vent vert d'eau : quelques grains qui montent autour d'un point. */
const VentVert: React.FC<{t: number; p: V3; n?: number}> = ({t, p, n = 6}) => <Poussiere5 p={p} age={(t * 0.7) % 1.8} n={n} rayon={1.6} taille={0.22} dur={1.8} c="#9be6d0" seed={9} />;

// ---------------------------------------------------------------- plans
type Vue = {de: V3; vers: V3; a?: V3; aVers?: V3; fov?: number; flou?: number; penche?: number};
type Suivi = {de: V3; vers: V3; fov?: number; flou?: number};
type PlanDV = {n: string; t: number; lieu: NomLieuX; vue: Vue; sujet?: V3 | null; rayon?: number; ecl?: Ecl | ((t: number) => Ecl); chocs?: number[]; st?: number; lp?: (t: number) => Record<string, unknown>; suivi?: (t: number) => Suivi;
	sujetF?: (t: number) => V3; kf?: (k: number) => number; jeu: (c: {t: number; d: number; k: number; dur: number}) => React.ReactNode};
const PL = "dvPlace" as const, CH = "dvChambre" as const, TR = "dvTrone" as const;
const SANS_FOULE = () => ({foule: false, figurants: false});
const BOUGIE = (p: V3, i = 24) => <pointLight position={p} color="#ffb060" intensity={i} distance={11} decay={1.6} />;
const ZONE_F = {c: [0, 0, 0] as V3, r: 4, haut: 11};
const CH_F = 6, SEED_F = 2;
/** Trois feuilles coupées par la lame : choisies pour passer à hauteur de poitrine de Kael, près de lui, aux trois temps du plan 20b. */
const CUTS = (() => {
	const T0 = L(20) + 0.9, out: {i: number; t: number; p: V3}[] = [];
	for (const tau of [0.2, 0.75, 1.3]) {
		let best: {i: number; t: number; p: V3; sc: number} | null = null;
		for (let i = 0; i < 26; i++) {
			if (out.some((q) => q.i === i)) continue;
			for (let dt = -0.5; dt <= 0.5; dt += 0.05) {
				const t = T0 + tau + dt, p = feuillePos(i, t, ZONE_F, CH_F, SEED_F, true), sc = Math.abs(p[1] - 4.6) * 2 + Math.hypot(p[0] - 0.4, p[2] - 0.6) * 0.7 + Math.abs(dt) * 2;
				if (!best || sc < best.sc) best = {i, t, p, sc};
			}
		}
		out.push(best!);
	}
	return out;
})();
const T_C0 = L(20) + 0.9;
/** Arc lumineux bleuté de la lame, qui traverse la feuille (apparaît 0,1 s avant la coupe, s'efface en 0,3 s). */
const ArcLame: React.FC<{t: number; p: V3; tc: number}> = ({t, p, tc}) => {
	const u = (t - (tc - 0.12)) / 0.42; if (u < 0 || u > 1) return null;
	return <group position={[p[0], p[1] - 0.6, p[2]]} rotation={[0, Math.atan2(3.6, 7.0), 0]}><mesh rotation={[0, 0, 0.4 - 0.2 * u]}><ringGeometry args={[1.35, 1.46, 24, 1, 0.3, 0.5 + 1.2 * Math.min(1, u * 2.5)]} /><meshBasicMaterial color="#8ac4ff" transparent opacity={0.8 * (1 - u)} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} /></mesh></group>;
};
const PLANS_RAW: PlanDV[] = [
	// ======================================== rappel : PREMIÈRE VIE (or) puis l'aube bleue (ligne 0)
	{n: "0a", t: 0, lieu: TR, vue: {de: [1.8, E_T + 1.8, -29.2], vers: [0, E_T + 5.4, -35.5], a: [1.0, E_T + 2.6, -30.6], aVers: [0, E_T + 5.2, -35.5], fov: 44, flou: 3}, sujet: [0, E_T + 4.7, -35.5], rayon: 3, ecl: {...E_TRONE, forcePerso: 1.7},
		jeu: ({t}) => {const u = k01(t, 0.15, M(0, "roi") + 0.05), cr = lis(u);
			return <><Pj nom="Ka" tn={kaelRoi(0, u >= 1)} t={t} p={[0, E_T, -35.5]} lacet={0} expr="neutre" a={poser({...BR, cou: [-4, 0, 0]})} humeur="fier" vif={0.5} />
				{u < 1 && <group position={[0, E_T + 4.7 + 2.6 * (1 - cr), -35.5]}><CouronneRoyale /></group>}</>;}},
	{n: "0b", t: M(0, "mon") - 0.15, lieu: TR, vue: gros([0.3, E_T + 4.0, -35.5], 38, 9.6, {flou: 5, pas: 1.2, fov: 32, dy: 0.0}), sujet: [0.2, E_T + 4.6, -35.5], rayon: 2.8, ecl: {...E_TRONE, forcePerso: 1.7}, chocs: [M(0, "tué")],
		jeu: ({t}) => {const T = M(0, "tué"), k = lis(k01(t, T - 0.1, T + 0.12)), sh = t > T ? 1 : 0;
			return <><Pj nom="Ka" tn={kaelRoi(k, true, t - (T - 0.1))} t={t} p={[0, E_T, -35.5]} lacet={0} expr={[[0, "neutre"], [T, "choque"]]} a={poser({brasD: [8 + 14 * sh, 12 + 10 * sh, 20 + 24 * sh, 0, 0], brasG: [8 + 14 * sh, 12 + 10 * sh, 20 + 24 * sh, 0, 0], cou: [-4 * sh, 0, 0]})} regard={[0, 0]} humeur="tendu" vif={0.3} parties={VIF.souffle} />
				<Pj nom="Au" tn={{...AUREL, habit: {type: "mesure", modele: "gardeAurel", c1: "#1c2442"}}} t={t} p={[0.3, E_T, -37.6]} lacet={0} expr="neutre" a={poser({...BR, brasD: [92, 4, 4, 0, 0], brasG: [92, -4, 4, 0, 0]})} humeur="tendu" vif={0.1} parties={VIF.souffle} /></>;}},
	{n: "0c", t: M(0, "tué") + 0.32, lieu: TR, vue: gros([0.6, E_T + 4.5, -36.3], 18, 11.0, {flou: 5, pas: 1.3, fov: 32, dy: 0.0, tourne: -10}), sujet: [0.6, E_T + 4.7, -36.3], rayon: 2.6, ecl: {...E_TRONE, forcePerso: 1.7},
		jeu: ({t}) => <Pj nom="Au" tn={{...AUREL, habit: {type: "mesure", modele: "gardeAurel", c1: "#1c2442"}}} t={t} p={[0.6, E_T, -36.3]} lacet={18} expr="triste" a={poser({brasD: [34, 18, 70, 0, 0], brasG: [10, 16, 30, 0, 0], cou: [4, -8, 0]})} regard={[-0.2, -0.1]} humeur="triste" vif={0.5} parties={VIF.corps} />},
	{n: "0d", t: M(0, "réveillé") - 0.12, lieu: CH, vue: {de: [-4.2, 4.9, 4.7], vers: [-5, 5.1, -1.4], a: [-4.6, 4.9, 3.9], aVers: [-5, 5.2, -1.4], fov: 52, flou: 0}, sujet: [-5, 4.5, -1.6], rayon: 3, ecl: {...E_CH, forcePerso: 1.7},
		jeu: ({t}) => {const T = M(0, "réveillé") - 0.05, k = lis(k01(t, T, T + 0.3)), s = 0.5 * S3(t * 17) * (1 - k);
			return <Pj nom="Ka" tn={KAEL} t={t} p={[LIT_K[0], LIT_K[1] - 0.2, LIT_K[2]]} lacet={0} expr={k < 0.4 ? "endormi" : "surpris"} a={mix({...pose("assis", t, {sol: false}), taille: [-34, 0, 0], cou: [-14, 0, 0], brasD: [10, 30, 40, 0, 0], brasG: [10, 30, 40, 0, 0]}, {...pose("assis", t, {sol: false}), brasD: [30, 30, 90, 0, 0], brasG: [34, 30, 80, 0, 0], taille: [-4, 0, 0], cou: [-6 + s, 0, 0]}, k)} humeur="tendu" vif={0.6} parties={VIF.haut} />;}},
	// ======================================== la main tendue (lignes 1-5), la place de jour, la foule
	{n: "1a", t: L(1) - 0.04, lieu: PL, vue: gros([0, 4.7, 3.4], 25, 11.5, {flou: 3, pas: 0.6, fov: 38, dy: 0.0, tourne: 55}), sujet: [0, 4.7, 3.4], rayon: 3, ecl: {...E_JOUR, forcePerso: 1.5},
		jeu: ({t}) => <Pj nom="Ka" tn={KAEL} t={t} p={[0, 0, 3.4]} lacet={25} expr={[[0, "determine"], [M(1, "seul") - 0.1, "malheureux"]]} a={poser({...BR, cou: [2, 0, 0]})} humeur="tendu" vif={0.6} parties={VIF.corps} />},
	{n: "2a", t: L(2) - 0.05, lieu: PL, vue: gros([3.0, 4.7, 2.0], -20, 9.6, {flou: 5, pas: 1.2, fov: 32, dy: 0.0, tourne: 8}), sujet: [3.0, 4.7, 2.0], rayon: 2.6, ecl: {...E_JOUR, forcePerso: 1.7},
		jeu: ({t}) => <><Pj nom="Au" tn={AUREL} t={t} p={[3.0, 0, 2.0]} lacet={-20} expr="sourire" qui="aurel" a={poser({...BR, brasD: [46, 14, 20, 0, 0], brasG: [8, 10, 24]})} humeur="calme" vif={0.6} parties={VIF.corps} />
			<VentVert t={t} p={[5.2, 3.4, 0.6]} /></>},
	{n: "3a", t: M(3, "envie") - 0.12, lieu: PL, vue: {de: [5.0, 3.8, 9.4], vers: [1.0, 2.4, 3.6], fov: 30, flou: 2}, sujet: null, ecl: {...E_JOUR, forcePerso: 1.5},
		suivi: (t) => {const k = lis(k01(t, M(3, "envie"), M(3, "frapper"))), h = mainPos(KAEL, "Ka", [0, 0, 3.4], 60, poser({brasD: [18 + 6 * k, 18, 30 + 40 * k, 0, 0], brasG: [8, 10, 24, 0, 0], taille: [3 * k, 0, 0], cou: [2, 0, 0]}), t, -1);
			return {de: [h[0] + 3.4, h[1] + 1.1, h[2] + 5.0], vers: [h[0], h[1] + 0.2, h[2]], fov: 30, flou: 2};},
		jeu: ({t}) => {const k = lis(k01(t, M(3, "envie"), M(3, "frapper"))), tr = 1.4 * k * tremble(t, 3, 1.4);
			return <Pj nom="Ka" tn={KAEL} t={t} p={[0, 0, 3.4]} lacet={60} expr="colere" a={poser({brasD: [18 + 6 * k + tr, 18, 30 + 40 * k, 0, 0], brasG: [8, 10, 24, 0, 0], taille: [3 * k, 0, 0], cou: [2, 0, 0]})} humeur="tendu" vif={0.2} parties={VIF.souffle} />;}},
	{n: "3b", t: M(3, "devant") - 0.1, lieu: PL, vue: {de: [0.2, 5.4, -3.6], vers: [0, 4.6, 14], a: [0.6, 5.2, -2.6], aVers: [0, 4.6, 14], fov: 52, flou: 0}, sujet: null, ecl: {...E_JOUR, force: 1.05},
		jeu: ({t}) => <><Pj nom="Fx" tn={FIG[5]} t={t} p={[-3.2, 0, 12]} lacet={175} expr="surpris" a={poser({brasD: [46, 14, 40, 0, 0], brasG: [46, 14, 40, 0, 0]})} humeur="nerveux" vif={0.6} parties={VIF.corps} />
			<Pj nom="Li" tn={LINA} t={t} p={[-3.2, 3.55, 12]} lacet={175} expr="surpris" a={{...pose("assis", t, {sol: false}), brasD: [150 + 10 * S3(t * 9), 44, 30, 0, -10], brasG: [150 + 10 * S3(t * 9 + 1.3), 44, 30, 0, -10], cou: [-6, 0, 0]}} humeur="joyeux" vif={0.8} parties={VIF.haut} />
			<Pj nom="Kb" tn={KAEL} t={t} p={[-1.5, 0, 5.0]} lacet={180} expr="colere" a={poser(BR)} humeur="tendu" vif={0.4} parties={VIF.corps} />
			<Pj nom="Au" tn={AUREL} t={t} p={[1.8, 0, 5.0]} lacet={185} expr="neutre" a={poser({...BR, brasD: [30, 14, 20, 0, 0]})} humeur="calme" vif={0.4} parties={VIF.corps} /></>},
	{n: "3c", t: M(3, "Je") - 0.1, lieu: PL, vue: gros([0, 4.7, 3.4], 40, 9.8, {flou: 5, pas: 1.0, fov: 32, dy: 0.0, tourne: -6}), sujet: [0, 4.7, 3.4], rayon: 2.6, ecl: {...E_JOUR, forcePerso: 1.7},
		jeu: ({t}) => <Pj nom="Ka" tn={KAEL} t={t} p={[0, 0, 3.4]} lacet={40} expr="colere" a={poser({...BR, cou: [-2, 0, 0]})} humeur="tendu" vif={0.25} parties={VIF.souffle} />},
	{n: "4a", t: L(4) - 0.04, lieu: PL, vue: gros([0, 4.7, 3.4], 38, 9.4, {flou: 5, pas: 0.8, fov: 32, dy: 0.0, tourne: -4}), sujet: [0, 4.7, 3.4], rayon: 2.6, ecl: {...E_JOUR, forcePerso: 1.7},
		jeu: ({t}) => <Pj nom="Ka" tn={KAEL} t={t} p={[0, 0, 3.4]} lacet={38} expr={[[0, "determine"], [L(4) + 0.2, "malheureux"]]} qui="kael" a={poser({...BR, cou: [2, 0, 0]})} humeur="tendu" vif={0.2} parties={VIF.souffle} />},
	{n: "5a", t: L(5) - 0.04, lieu: PL, vue: gros([3.0, 4.7, 2.0], -22, 9.6, {flou: 5, pas: 0.9, fov: 32, dy: 0.0}), sujet: [3.0, 4.7, 2.0], rayon: 2.6, ecl: {...E_JOUR, forcePerso: 1.7},
		jeu: ({t}) => <Pj nom="Au" tn={AUREL} t={t} p={[3.0, 0, 2.0]} lacet={-22} expr="neutre" qui="aurel" a={poser({...BR, brasD: [46, 14, 20, 0, 0]})} regard={[0, 0]} humeur="calme" vif={0.2} parties={VIF.souffle} />},
	{n: "5b", t: M(5, "Et") - 0.1, lieu: PL, vue: {de: [3.6, 4.8, 9.4], vers: [2.2, 4.4, 0], a: [3.6, 5.2, 10.8], aVers: [2.0, 4.4, -2.0], fov: 38, flou: 2}, sujet: null, ecl: {...E_JOUR, force: 1.05, forcePerso: 1.4},
		jeu: ({t}) => {const k = lis(k01(t, M(5, "Et") + 0.5, M(5, "faut") + 0.1)), T = M(5, "Et") + 0.3, tourne = lis(k01(t, T, T + 0.5));
			return <Pj nom="Au" tn={AUREL} t={t} p={[3.0 - 1.6 * k, 0, 2.0 - 4 * k]} lacet={-22 + 180 * tourne - 8 * tourne} expr="neutre" qui="aurel" a={poser(k > 0.05 ? marcheFiere(t, {vitesse: 0.85}) : {...BR, brasD: [46 * (1 - tourne) + 8 * tourne, 14, 20, 0, 0]})} humeur="calme" vif={0.3} parties={VIF.haut} />;}},
	// ======================================== la fontaine au crépuscule (lignes 6-12)
	{n: "6a", t: L(6) - 0.04, lieu: PL, vue: {de: [18, 34, 30], vers: [0, 0, -2], a: [14, 30, 26], aVers: [0, 0, -2], fov: 52, flou: 0}, sujet: null, ecl: {...E_SOIR, force: 1.05}, lp: SANS_FOULE,
		jeu: () => null},
	{n: "6b", t: M(6, "il") - 0.12, lieu: PL, vue: {de: [-5.4, 4.6, 14.6], vers: [5.4, 3.4, 3.6], a: [-3.4, 4.4, 13.0], aVers: [5.6, 3.4, 3.8], fov: 42, flou: 2}, sujet: [5.6, 3.8, 3.8], rayon: 3.4, ecl: {...E_SOIR, forcePerso: 1.4}, lp: SANS_FOULE,
		jeu: ({t}) => {const k = lis(k01(t, L(6) + 0.5, M(6, "fontaine") + 0.3));
			return <><Pj nom="Au" tn={AUREL} t={t} p={AUR_RIM} lacet={15} expr="neutre" a={ASSIS(t, {brasD: [20, 16, 40, 0, 0], brasG: [20, 16, 40, 0, 0]})} humeur="calme" vif={0.4} parties={VIF.haut} />
				<VentVert t={t} p={[5.0, 3.4, 3.4]} n={4} />
				<Pj nom="Ka" tn={KAEL} t={t} p={[-1.8 + 2.6 * k, 0, 6.4 - 0.6 * k]} lacet={114} expr="neutre" a={poser(marcheFiere(t, {vitesse: 0.8}))} humeur="tendu" vif={0.4} parties={VIF.haut} /></>;}},
	{n: "7a", t: L(7) - 0.04, lieu: PL, vue: gros([5.6, 4.9, 4.0], -25, 9.6, {flou: 5, pas: 0.9, fov: 32, dy: -0.2, tourne: 8}), sujet: [5.6, 5.0, 4.0], rayon: 2.6, ecl: {...E_SOIR, forcePerso: 1.7}, lp: SANS_FOULE,
		jeu: ({t}) => {const k = lis(k01(t, M(7, "vie") - 0.25, M(7, "vie") + 0.1));
			return <><Pj nom="Au" tn={AUREL} t={t} p={AUR_RIM} lacet={-25} expr={[[0, "neutre"], [M(7, "vie"), "triste"]]} qui="aurel" a={ASSIS(t, {brasD: [mx(20, 52, k), mx(16, 30, k), mx(40, 100, k), 0, 0], brasG: [20, 16, 40, 0, 0], cou: [2, 0, 0]})} humeur="calme" vif={0.4} parties={VIF.corps} />
				<VentVert t={t} p={[5.0, 3.4, 3.4]} n={8} /></>;}},
	{n: "7b", t: M(7, "Moi") - 0.1, lieu: PL, vue: {de: [4.4, 5.6, 19.0], vers: [5.6, 4.0, 2.4], a: [5.6, 6.0, 22.5], aVers: [5.6, 4.0, 1.4], fov: 46, flou: 1}, sujet: [5.6, 4.2, 2.6], rayon: 7, ecl: {...E_SOIR, forcePerso: 1.5, force: 1.05}, lp: SANS_FOULE,
		jeu: ({t}) => <>
			<Pj nom="Au" tn={AUREL} t={t} p={AUR_RIM} lacet={0} expr="triste" qui="aurel" a={ASSIS(t, {brasD: [20, 16, 40, 0, 0], brasG: [20, 16, 40, 0, 0]})} humeur="calme" vif={0.4} parties={VIF.haut} />
			<Sept t={t} t0={M(7, "Moi") + 0.1} centre={AUR_RIM} pas={0.2} /></>},
	{n: "7c", t: L(8) - 0.04, lieu: PL, vue: {de: [3.0, 4.6, 19.0], vers: [5.6, 4.0, 1.6], a: [8.0, 5.2, 22.0], aVers: [5.6, 4.0, 1.6], fov: 48, flou: 1}, sujet: [5.6, 4.2, 2.6], rayon: 7, ecl: {...E_SOIR, forcePerso: 1.5, force: 1.05}, lp: SANS_FOULE,
		jeu: ({t}) => <>
			<Pj nom="Au" tn={AUREL} t={t} p={AUR_RIM} lacet={0} expr="neutre" qui="aurel" a={ASSIS(t, {brasD: [20, 16, 40, 0, 0], brasG: [20, 16, 40, 0, 0]})} humeur="calme" vif={0.4} parties={VIF.haut} />
			<Sept t={t} t0={-9} centre={AUR_RIM} /></>},
	{n: "8a", t: M(8, "Toi") - 0.15, lieu: TR, vue: {de: [0, E_T + 5.2, -26.5], vers: [0, E_T + 4.2, -41.5], a: [0, E_T + 5.0, -29.5], aVers: [0, E_T + 4.2, -41.5], fov: 44, flou: 1}, sujet: [0, E_T + 4.2, -40.5], rayon: 3.4, ecl: FLASH({...E_TRONE, forcePerso: 1.5}),
		jeu: ({t}) => <Pj nom="Ka" tn={kaelRoi(0, true)} t={t} p={[0, E_T + 0.4, -41.0]} lacet={0} expr="vide" a={{...pose("assis", t, {sol: false}), brasD: [14, 24, 60, 0, 0], brasG: [14, 24, 60, 0, 0]}} humeur="triste" vif={0.3} parties={VIF.haut} />},
	{n: "8b", t: M(8, "royaume") - 0.25, lieu: "feu", vue: {...VILLAGE_FEU.vues.moyen, a: [27, 21, 27], aVers: [0, 4, -6], flou: 0}, sujet: null, ecl: {...ECL_VILLAGE_FEU, force: 1.1},
		jeu: () => null},
	{n: "9a", t: L(9) - 0.04, lieu: PL, vue: gros([-0.4, 5.1, 7.0], 160, 9.6, {flou: 5, pas: 1.0, fov: 32, dy: -0.2, tourne: -6}), sujet: [-0.4, 5.1, 7.0], rayon: 2.6, ecl: {...E_SOIR, forcePerso: 1.7}, lp: SANS_FOULE,
		jeu: ({t}) => <Pj nom="Ka" tn={KAEL} t={t} p={[-0.4, 0, 7.0]} lacet={125} expr={[[0, "determine"], [L(9) + 0.1, "colere"]]} qui="kael" a={poser({...BR, cou: [0, 0, 0]})} humeur="tendu" vif={0.4} parties={VIF.corps} />},
	{n: "10a", t: L(10) - 0.05, lieu: PL, vue: gros([5.6, 4.9, 4.0], -28, 9.6, {flou: 5, pas: 1.2, fov: 32, dy: -0.4, tourne: 8, vy: 0.2}), sujet: [5.6, 4.9, 4.0], rayon: 2.8, ecl: {...E_SOIR, forcePerso: 1.7}, lp: SANS_FOULE,
		sujetF: (t) => [5.6, 4.9 - 0.2 * (1 - lis(k01(t, L(10), L(10) + 0.7))), 4.0],
		jeu: ({t}) => {const u = lis(k01(t, L(10) + 0.05, L(10) + 0.75)), y = mx(AUR_RIM[1], 0, u), g = mix(ASSIS(t, {brasD: [20, 16, 40, 0, 0], brasG: [20, 16, 40, 0, 0]}), poser({...BR}), u);
			return <Pj nom="Au" tn={AUREL} t={t} p={[AUR_RIM[0], y, AUR_RIM[2] - 0.2 * u]} lacet={-28 + 28 * u} expr={[[0, "triste"], [M(10, "Lina") - 0.05, "neutre"]]} qui="aurel" a={g} regard={[0, 0]} humeur="calme" vif={0.3} parties={VIF.corps} />;}},
	{n: "11a", t: L(11) - 0.04, lieu: CH, vue: {de: [5.6, 6.2, 2.4], vers: [5.2, 2.5, -1.5], a: [5.4, 5.8, 2.0], aVers: [5.2, 2.5, -1.5], fov: 36, flou: 1}, sujet: [5.2, 2.4, -1.5], rayon: 2.6, ecl: {...E_CH, forcePerso: 1.9},
		jeu: ({t}) => <LinaDort t={t} crayon />},
	{n: "11b", t: M(11, "Dans") - 0.12, lieu: CH, vue: gros([-4.6, 5.1, -0.9], 40, 8.8, {flou: 4, pas: 1.2, fov: 30, dy: 0.0}), sujet: [-4.6, 5.1, -0.9], rayon: 2.4, ecl: FLASH({...E_CH, forcePerso: 2.2}),
		jeu: ({t}) => <Pj nom="Ka" tn={KAEL} t={t} p={[LIT_K[0], LIT_K[1], -0.9]} lacet={40} expr={[[0, "choque"], [M(11, "jamais") - 0.2, "mepris"]]} a={ASSIS(t, {brasD: [14, 20, 40, 0, 0], brasG: [14, 20, 40, 0, 0]})} humeur="tendu" vif={0.4} parties={VIF.corps} />},
	{n: "12a", t: L(12) - 0.04, lieu: PL, vue: {de: [4.0, 4.6, 21.0], vers: [2.0, 2.6, 4.0], a: [6.0, 4.8, 21.0], aVers: [2.8, 2.6, 4.0], fov: 46, flou: 0}, sujet: null, ecl: {...E_SOIR, force: 1.05, forcePerso: 1.3}, lp: SANS_FOULE,
		jeu: ({t}) => {const k = lis(k01(t, L(12) + 0.25, L(12) + 1.7));
			return <><Pj nom="Au" tn={AUREL} t={t} p={AUR_RIM} lacet={-90} expr="triste" a={ASSIS(t, {brasD: [20, 16, 40, 0, 0], brasG: [20, 16, 40, 0, 0], cou: [10, 0, 0]})} humeur="triste" vif={0.3} parties={VIF.haut} />
				<Pj nom="Ka" tn={KAEL} t={t} p={[1.6 - 4.6 * k, 0, 4.2]} lacet={270} expr="determine" a={poser(marcheFiere(t, {vitesse: 0.9}))} humeur="tendu" vif={0.5} parties={VIF.haut} /></>;}},
	{n: "12b", t: M(12, "Alors") - 0.12, lieu: PL, vue: {de: [0.6, 4.0, 13.0], vers: [-0.2, 4.6, -4.0], a: [0.4, 4.2, 11.0], aVers: [-0.2, 4.8, -4.0], fov: 42, flou: 1}, sujet: null, ecl: {...E_TOMBE, forcePerso: 1.7, force: 1.05}, lp: SANS_FOULE,
		sujetF: (t) => {const k = k01(t, M(12, "Alors") - 0.1, L(12, 1) + 0.3); return [0, 4.6, mx(-2.0, 7.0, k)];},
		jeu: ({t}) => {const k = k01(t, M(12, "Alors") - 0.1, L(12, 1) + 0.3);
			return <Pj nom="Ka" tn={KAEL} t={t} p={[0, 0, mx(-2.0, 7.0, k)]} lacet={0} expr="determine" a={poser(marcheFiere(t, {vitesse: 1.0}))} humeur="tendu" vif={0.6} parties={VIF.haut} />;}},
	// ======================================== la Bête et l'épée (lignes 13-14), le village qui brûlera
	{n: "13a", t: L(13) - 0.04, lieu: "feu", vue: {...VILLAGE_FEU.vues.loin, a: [-4.4, 26, 62], aVers: [-2, 8, 0], flou: 0}, sujet: null, ecl: FLASH({...ECL_VILLAGE_FEU, forcePerso: 1.4}),
		jeu: ({t}) => <Pj nom="Ka" tn={KAEL} t={t} p={VILLAGE_FEU.kael} lacet={180} expr="vide" a={poser({...BR, cou: [8, 0, 0]})} humeur="triste" vif={0.4} parties={VIF.souffle} />},
	{n: "13b", t: M(13, "monstre") - 0.2, lieu: "feu", vue: {de: [1.5, 3.4, 24], vers: [-0.6, 15, -48], a: [1.0, 3.8, 20], aVers: [-0.8, 18, -48], fov: 54, flou: 0}, sujet: null, ecl: {...ECL_VILLAGE_FEU, force: 1.1},
		jeu: ({t}) => <YeuxBraiseBete t={t} ouvre={0.35 + 0.65 * lis(k01(t, M(13, "monstre"), M(13, "monstre") + 0.9))} />},
	{n: "13c", t: M(13, "Bête") - 0.3, lieu: "feu", vue: {de: [-1.5, 31, 8], vers: [-1.5, 33, -50], a: [-1.5, 32, -4], aVers: [-1.5, 33, -50], fov: 38, flou: 0}, sujet: null, ecl: {...ECL_VILLAGE_FEU, force: 1.0}, chocs: [M(13, "Bête")],
		jeu: ({t}) => <YeuxBraiseBete t={t} ouvre={0.25 + 0.75 * lis(k01(t, M(13, "Bête") - 0.2, M(13, "Bête") + 0.4))} />},
	{n: "14a", t: L(14) - 0.04, lieu: "feu", vue: {de: [0.8, 3.4, 23], vers: [-0.4, 10.5, -30], a: [0.4, 3.2, 20.5], aVers: [-0.6, 11.5, -30], fov: 52, flou: 0}, sujet: [0, 5.2, 14], rayon: 3.4, ecl: {...ECL_VILLAGE_FEU, force: 1.25, forcePerso: 1.3, etal: {...(ECL_VILLAGE_FEU.etal as object), sat: -0.3, vignette: 0.7, expo: 1.3} as Ecl["etal"]},
		jeu: ({t}) => {const k = lis(k01(t, L(14), L(14) + 1.6));
			return <><Pj nom="Ka" tn={{...ARM_K, taille: 1.06}} t={t} p={[0, 0, 14]} lacet={180} expr="determine" a={poser({brasD: [mx(60, 168, k), 18, 14, 0, 0], brasG: [20, 24, 40, 0, 0], taille: [mx(0, -6, k), 0, 0]})} humeur="tendu" vif={0.4} parties={VIF.haut} objetD={EP(90, {long: 0.8})} />
				<YeuxBraiseBete t={t} ouvre={0.85} />
				<pointLight position={[0, 6, 6]} color="#ff7a30" intensity={180} distance={30} decay={1.5} /></>;}},
	{n: "14b", t: M(14, "Avec") - 0.1, lieu: PL, vue: {de: [1.6, 4.6, 10.6], vers: [0, 3.4, 4.0], a: [0.8, 4.4, 9.2], aVers: [0, 3.4, 4.0], fov: 36, flou: 2}, sujet: [0, 3.5, 4.0], rayon: 3, ecl: {...E_TOMBE, forcePerso: 1.4}, lp: SANS_FOULE,
		jeu: ({t}) => <group position={[0, 3.4, 4.0]} rotation={[0, 0, 0.75]}><group position={[0, 2.0, 0]} rotation={[0, t * 1.3, 0]}><group position={[0, -2.1, 0]}><EpeeFermier cadre="lame" t={t} /></group></group></group>},
	{n: "14c", t: M(14, "Et") - 0.1, lieu: PL, vue: gros([0, 4.7, 6.0], 15, 9.6, {flou: 5, pas: 1.1, fov: 32, dy: 0.0, tourne: -6}), sujet: [0, 4.7, 6.0], rayon: 2.6, ecl: {...E_TOMBE, forcePerso: 1.8}, lp: SANS_FOULE,
		jeu: ({t}) => <Pj nom="Ka" tn={KAEL} t={t} p={[0, 0, 6.0]} lacet={15} expr={[[0, "neutre"], [M(14, "savais") - 0.1, "determine"]]} a={poser({...BR, cou: [-2, 0, 0]})} humeur="fier" vif={0.5} parties={VIF.corps} />},
	// ======================================== le marais et la cuisine (lignes 15-17)
	{n: "15a", t: L(15) - 0.04, lieu: "marais", vue: {de: [-4, 5.2, 36], vers: [0.6, 4.6, -30], a: [-2.6, 4.9, 31], aVers: [0.6, 4.8, -30], fov: 50, flou: 0}, sujet: null, ecl: {...E_MARAIS, force: 1.05},
		jeu: ({t}) => {const q = passerellePas(0.2 + 0.1 * k01(t, L(15), L(15, 1)));
			return <Pj nom="Ka" tn={KAEL} t={t} p={q.p} lacet={q.lacet} expr="determine" a={poser(marcheFiere(t, {vitesse: 0.9}))} humeur="tendu" vif={0.4} parties={VIF.haut} />;}},
	{n: "15b", t: M(15, "Dans") - 0.1, lieu: "cuisine", vue: {de: [2.4, 5.4, 0.6], vers: [-4.2, 3.8, -5.6], a: [1.4, 5.2, -0.4], aVers: [-4.2, 3.8, -5.6], fov: 48, flou: 1}, sujet: [-5.7, 4.7, -5.3], rayon: 4, ecl: {...E_CUISINE, forcePerso: 1.6}, lp: () => ({vapeur: 0.7}),
		jeu: ({t}) => <Pj nom="Fe" tn={FERM} t={t} p={[-5.7, 0, -5.3]} lacet={80} expr="joie" a={poser({brasD: [78 + 6 * S3(t * 5), 12, 28, 0, 0], brasG: [14, 12, 30, 0, 0], taille: [4, 0, 0]})} humeur="joyeux" vif={0.7} parties={VIF.corps} />},
	{n: "16a", t: L(16) - 0.04, lieu: "cuisine", vue: {de: [0.2, 5.0, -1.6], vers: [-4.0, 4.3, -5.7], a: [-0.2, 4.9, -2.2], aVers: [-4.0, 4.3, -5.7], fov: 40, flou: 1}, sujet: [-5.7, 4.7, -5.4], rayon: 4, ecl: {...E_CUISINE, forcePerso: 1.7}, lp: () => ({vapeur: 0.08}),
		jeu: ({t}) => {const g = S3(t * 5);
			return <><Pj nom="Fe" tn={FERM} t={t} p={[-5.7, 0, -5.4]} lacet={80} expr="joie" a={poser({brasD: [96 + 4 * g, 4, 20, 0, 0], brasG: [90 + 4 * g, -6, 24, 0, 0], taille: [4, 2 * g, 0]})} humeur="joyeux" vif={0.7} parties={VIF.corps} />
				<group position={[-3.9 + 0.1 * g, 4.8, -5.8]} rotation={[0, 0, Math.PI]}><group rotation={[0.1 * g, t * 1.6, 0]}><EpeeFermier cadre="lame" long={0.9} soupe={0.9} t={t} /></group></group></>;}},
	{n: "16b", t: M(16, "touiller") + 0.25, lieu: "cuisine", vue: gros([1.4, 4.7, -1.4], -112, 8.6, {flou: 5, pas: 1.0, fov: 32, dy: 0.0, tourne: 6}), sujet: [1.4, 4.7, -1.4], rayon: 2.6, ecl: {...E_CUISINE, forcePerso: 1.8},
		jeu: ({t}) => <Pj nom="Ka" tn={KAEL} t={t} p={[1.4, 0, -1.4]} lacet={-112} expr={[[0, "surpris"], [M(16, "soupe") - 0.15, "choque"]]} a={poser({...BR, brasD: [20, 24, 60, 0, 0]})} humeur="tendu" vif={0.5} parties={VIF.corps} />},
	{n: "17a", t: L(17) - 0.04, lieu: "cuisine", vue: {de: [0.8, 4.4, 5.4], vers: [-0.3, 3.7, -1.0], a: [0.4, 4.3, 4.8], aVers: [-0.3, 3.7, -1.0], fov: 40, flou: 0}, sujet: [-1.5, 4.5, -1.0], rayon: 4, ecl: {...E_CUISINE, force: 1.4, forcePerso: 2.0},
		jeu: ({t}) => {const g = S3(t * 6);
			return <><Pj nom="Ka" tn={KAEL} t={t} p={[-1.6, 0, -1.0]} lacet={20} expr="determine" a={poser({brasG: [80, 72, 12, 0, 0], brasD: [8, 10, 24, 0, 0]})} humeur="tendu" vif={0.4} parties={VIF.corps} />
				<group position={[0.15, 3.55 + 0.04 * g, -0.7]} rotation={[0, 0, -Math.PI / 2]}><Louche cadre="libre" neuve long={1.2} /></group></>;}},
	{n: "17a2", t: M(17, "Il") - 1.2, lieu: "cuisine", vue: {de: [0.2, 4.4, 5.2], vers: [0.2, 3.7, -1.0], a: [0.6, 4.3, 4.6], aVers: [0.2, 3.7, -1.0], fov: 36, flou: 0}, sujet: [0.4, 4.5, -1.0], rayon: 4, ecl: {...E_CUISINE, force: 1.4, forcePerso: 2.0},
		jeu: ({t}) => {const g = S3(t * 6);
			return <><Pj nom="Fe" tn={FERM} t={t} p={[0.9, 0, -1.0]} lacet={-20} expr="joie" a={poser({brasD: [80, 72, 12, 0, 0], brasG: [8, 10, 24, 0, 0]})} humeur="joyeux" vif={0.6} parties={VIF.corps} />
				<group position={[-0.5, 3.4 + 0.04 * g, -0.4]} rotation={[0, 0, -Math.PI / 2]}><EpeeFermier cadre="lame" long={0.75} soupe={0.9} t={t} /></group></>;}},
	{n: "17b", t: M(17, "Il") - 0.1, lieu: "cuisine", vue: gros([-1.4, 4.4, -1.8], 62, 8.8, {flou: 5, pas: 1.0, fov: 32, dy: 0.0, tourne: 6}), sujet: [-1.4, 4.4, -1.8], rayon: 2.6, ecl: {...E_CUISINE, forcePerso: 1.8},
		jeu: ({t}) => <><Pj nom="Fe" tn={FERM} t={t} p={[-1.4, 0, -1.8]} lacet={62} expr="joie" a={poser({brasD: [64 + 6 * S3(t * 6), 10, 40, 0, 0], brasG: [14, 10, 24, 0, 0]})} humeur="joyeux" vif={0.8} parties={VIF.haut} objetD={<Louche neuve angle={25} soupe />} />
			<Pj nom="Ka" tn={KAEL} t={t} p={[-3.4, 0, -5.4]} lacet={62} expr="neutre" a={poser({brasD: [64, 20, 50, 0, 0], brasG: [50 + 14 * S3(t * 7), 30, 80, 0, 0]})} humeur="calme" vif={0.4} parties={VIF.corps} objetD={EP(40)} /></>},
	// ======================================== l'entraînement (lignes 18-20), la forêt de nuit
	{n: "18a", t: L(18) - 0.04, lieu: "foret", vue: {de: [3, 3.0, 13.5], vers: [0, 3.6, 0], a: [1.6, 3.2, 12.0], aVers: [0, 3.6, 0], fov: 46, flou: 0}, sujet: [0, 3.4, 0], rayon: 5, ecl: {...E_FORET, forcePerso: 1.8, force: 1.1},
		jeu: ({t}) => {const g = S3(t * 7);
			return <Pj nom="Ka" tn={KAEL} t={t} p={[0, 0, 0]} lacet={-20 + 20 * g} expr="determine" a={poser({brasD: [90 + 40 * g, 20, 20, 0, 0], brasG: [60, 20, 40, 0, 0], taille: [4, 14 * g, 0]})} humeur="tendu" vif={0.6} parties={VIF.haut} objetD={EP(25)} />;}},
	{n: "18b", t: M(18, "Ma") - 0.1, lieu: "foret", vue: gros([0, 4.7, 0], 30, 9.6, {flou: 5, pas: 1.0, fov: 32, dy: 0.0, tourne: -6}), sujet: [0, 4.7, 0], rayon: 2.6, ecl: {...E_FORET, forcePerso: 1.8},
		jeu: ({t}) => <Pj nom="Ka" tn={KAEL} t={t} p={[0, 0, 0]} lacet={30} expr="determine" a={poser({...BR, brasD: [20, 18, 50, 0, 0]})} regard={[0.5 * S3(t * 5), 0]} humeur="tendu" vif={0.4} parties={VIF.souffle} />},
	{n: "18c", t: M(18, "Mon") - 0.15, lieu: "foret", vue: {de: [-5.0, 5.0, 11.0], vers: [0, 3.2, 0], a: [-3.0, 4.8, 10.0], aVers: [0, 3.2, 0], fov: 42, flou: 0}, sujet: [0, 3.6, 0], rayon: 4, ecl: {...E_FORET, forcePerso: 1.5},
		jeu: ({t}) => {const u = t - M(18, "Mon");
			return <Pj nom="Ka" tn={KAEL} t={t} p={[0.6 * Math.sin(u * 3), 0, 0]} lacet={-30 + 55 * Math.sin(u * 4.5)} expr={[[0, "determine"], [M(18, "seize"), "douleur"]]} a={poser({brasD: [100, 30, 10, 0, 0], brasG: [60, 24, 30, 0, 0], taille: [10 + 6 * Math.sin(u * 4.5), 0, 14 * Math.sin(u * 4.5)], jambeD: [-18, 14, 0, 6], jambeG: [10, 8, 0, 6]})} humeur="tendu" vif={0.5} parties={VIF.haut} objetD={EP(25)} />;}},
	{n: "19a", t: L(19) - 0.04, lieu: "foret", vue: {de: [-0.5, 3.4, 15.5], vers: [0, 2.6, 0], a: [0.5, 3.2, 15.0], aVers: [0, 2.4, 0], fov: 46, flou: 0}, sujet: null, ecl: {...E_FORET, force: 1.1, forcePerso: 1.9}, chocs: [L(19) + 0.7],
		jeu: ({t}) => {const u = t - L(19), gl = lis(k01(u, 0.1, 0.7)), k = lis(k01(u, 0.55, 1.0));
			return <Pj nom="Ka" tn={KAEL} t={t} p={[mx(-2.6, 0.6, gl), 0, 0]} lacet={90} expr={u < 0.5 ? "determine" : "douleur"} a={poser({brasD: [mx(60, 150, k), 20, 10, 0, 0], brasG: [mx(60, 150, k), -20, 10, 0, 0], jambeD: [-40 * gl * (1 - k), 20, 0, 6], jambeG: [-20 * gl * (1 - k), 10, 0, 6], racine: [0, -88 * k, 0]})} humeur="tendu" vif={0.3} parties={VIF.souffle} objetD={EP(25)} />;}},
	{n: "19b", t: M(19, "tombé") - 0.3, lieu: "foret", vue: {de: [-0.5, 3.4, 15.5], vers: [0, 2.6, 0], a: [0.5, 3.2, 15.0], aVers: [0, 2.4, 0], fov: 46, flou: 0}, sujet: null, ecl: {...E_FORET, force: 1.1, forcePerso: 1.9}, chocs: [M(19, "tombé") + 0.45],
		jeu: ({t}) => {const u = t - (M(19, "tombé") - 0.3), fl = lis(k01(u, 0.1, 0.65));
			const a = u < 0.6 ? {brasD: [130, 20, 10, 0, 0], brasG: [130, -20, 10, 0, 0], racine: [0, 330 * fl, 0], jambeD: [-30, 40, 0, 6], jambeG: [-30, 40, 0, 6]} as Angles4 : tombeGenoux(Math.max(0, (u - 0.55) * 1.3));
			const ep = u > 0.6 ? lis(k01(u, 0.6, 1.1)) : 0;
			return <><Pj nom="Ka" tn={KAEL} t={t} p={[0, u < 0.6 ? 1.6 * Math.sin(Math.PI * fl) : 0, 0]} lacet={90} expr={u < 0.5 ? "surpris" : "douleur"} a={a} humeur="tendu" vif={0.3} parties={VIF.souffle} objetD={u > 0.6 ? undefined : EP(25)} />
				{u > 0.6 && <group position={[1.2 + 2.2 * ep, 0.5 + 2.2 * Math.sin(Math.PI * Math.min(1, ep * 1.05)), 0.3]} rotation={[0, 0, 1.4 + ep * 8]}><EpeeFermier cadre="lame" long={0.8} /></group>}</>;}},
	{n: "19c", t: M(19, "trois") - 0.1, lieu: "foret", vue: {de: [-7.5, 5.4, 11.0], vers: [2.4, 1.6, 1.4], a: [-5.5, 4.8, 10.0], aVers: [2.6, 1.4, 1.6], fov: 48, flou: 0}, sujet: null, ecl: {...E_FORET, force: 1.05, forcePerso: 1.5}, chocs: [M(19, "trois") + 0.45],
		jeu: ({t}) => {const u = t - (M(19, "trois") - 0.1), k = lis(k01(u, 0.4, 0.8)), av = lis(k01(u, 0, 0.55));
			return <Pj nom="Ka" tn={KAEL} t={t} p={[mx(-0.6, 3.0, av), 0, mx(-0.2, 2.5, av)]} lacet={50} expr={u < 0.45 ? "determine" : "douleur"} a={poser({brasD: [mx(40, 150, k), 20, 10, 0, 0], brasG: [mx(40, 150, k), 20, 10, 0, 0], taille: [74 * k, 0, 0], cou: [20 * k, 0, 0], jambeD: [-30 * (1 - k), 20, 0, 6], jambeG: [30 * (1 - k), 10, 0, 6]})} humeur="tendu" vif={0.3} parties={VIF.haut} objetD={EP(25)} />;}},
	{n: "20a", t: L(20) - 0.04, lieu: "foret", vue: gros([0, 4.7, 0], 20, 10.6, {flou: 4, pas: 1.0, fov: 34, dy: 0.2, tourne: 20}), sujet: [0, 4.7, 0], rayon: 3, ecl: {...E_FORET, forcePerso: 1.7},
		jeu: ({t}) => <><Pj nom="Ka" tn={KAEL} t={t} p={[0, 0, 0]} lacet={20} expr="fermes" a={poser({brasD: [30, 24, 70, 0, 0], brasG: [30, 24, 70, 0, 0]})} humeur="calme" vif={0.3} parties={VIF.souffle} objetD={EP(25)} />
			<FeuillesTombent t={t} n={26} zone={ZONE_F} chute={CH_F} seed={SEED_F} /></>},
	{n: "20b", t: M(20, "coupais") - 0.2, lieu: "foret", vue: {de: [3.2, 4.6, 8.4], vers: [0.6, 4.3, 0.6], a: [2.8, 4.6, 7.6], aVers: [0.6, 4.3, 0.6], fov: 50, flou: 0}, sujet: [0, 4.4, 0], rayon: 3.4, ecl: {...E_FORET, forcePerso: 1.6},
		jeu: ({t}) => {const c = CUTS.map((q) => Math.exp(-(((t - q.t + 0.08) / 0.14) ** 2)));
			return <><Pj nom="Ka" tn={KAEL} t={t} p={[-1.3, 0, -0.3]} lacet={-55} expr="fermes" a={poser({brasD: [60 + 70 * Math.max(...c), 24, 30, 0, 0], brasG: [30, 20, 60, 0, 0], taille: [0, 18 * c[1] - 12 * c[0] + 6 * c[2], 0]})} humeur="tendu" vif={0.2} parties={VIF.souffle} objetD={EP(25)} />
				<FeuillesTombent t={t} n={26} zone={ZONE_F} chute={CH_F} seed={SEED_F} coupees={CUTS.map((q) => ({i: q.i, t: q.t}))} grosses={3.2} />
				{CUTS.map((q, i) => <ArcLame key={i} t={t} p={q.p} tc={q.t} />)}</>;}},
	{n: "20c", t: M(20, "avant") - 0.1, lieu: "foret", vue: {de: [1.8, 0.9, 3.2], vers: [0.5, 0.1, 0.3], a: [1.5, 0.8, 2.8], aVers: [0.5, 0.1, 0.3], fov: 42, flou: 0}, sujet: null, ecl: {...E_FORET, force: 1.2},
		jeu: ({t, k}) => <>{[0, 1, 2].map((i) => {const q = lis(k01(k, 0.05 + 0.12 * i, 0.55 + 0.12 * i)); return [-1, 1].map((c) => <group key={i + "_" + c} position={[0.0 + 0.45 * i + c * (0.18 + 0.2 * q), 0.07 + 1.6 * (1 - q), 0.25 * i - 0.1 + c * 0.1 * q]} rotation={[-Math.PI / 2 + 0.3 * c * (1 - q), c * 0.3 * (1 - q) + i, c * 0.6]}><mesh><planeGeometry args={[0.9, 0.42]} /><meshStandardMaterial color={i === 1 ? "#d8d070" : "#b4d070"} emissive="#4a6a30" emissiveIntensity={0.5} side={THREE.DoubleSide} /></mesh></group>);})}
			<mesh position={[-0.6, 0.0, 0.2]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[3, 12]} /><meshStandardMaterial color="#1e4a4a" roughness={1} /></mesh>
			<group position={[3.6 - 1.6 * lis(k01(k, 0.5, 1)), 0.5, 0.9]} rotation={[0, 0, -1.25]}><EpeeFermier cadre="lame" long={0.5} /></group></>},
	// ======================================== le matin et le rêve (lignes 21-23), la chambre à l'aube
	{n: "21a", t: L(21) - 0.04, lieu: CH, vue: {de: [-3.8, 5.0, 5.2], vers: [-3.8, 4.6, -0.6], a: [-3.8, 5.0, 4.4], aVers: [-3.8, 4.6, -0.6], fov: 54, flou: 1}, sujet: [-3.8, 4.7, -0.6], rayon: 3.4, ecl: {...E_CH, forcePerso: 1.8},
		jeu: ({t}) => <><Pj nom="Ka" tn={KAEL} t={t} p={[-4.4, LIT_K[1], -0.6]} lacet={40} expr="sourire" a={ASSIS(t, {brasD: [10, 20, 40, 0, 0], brasG: [10, 20, 40, 0, 0], cou: [0, 0, 0]})} humeur="calme" vif={0.5} parties={VIF.haut} />
			<Pj nom="Li" tn={LINA} t={t} p={[-3.2, 1.7, -0.1]} lacet={300} expr="rire" a={poser({brasD: [88 + 6 * S3(t * 5), 30, 70, 0, 0], brasG: [20, 24, 40, 0, 0], taille: [6, 0, 0], cou: [6, 0, 0]})} humeur="joyeux" vif={0.8} parties={VIF.haut} objetD={CHARBON_OBJ} /></>},
	{n: "21b", t: M(21, "couronne") - 0.2, lieu: CH, vue: gros([-4.7, 4.7, -0.9], 40, 8.6, {flou: 4, pas: 1.0, fov: 30, dy: 0.0, tourne: 8}), sujet: [-4.7, 4.7, -0.9], rayon: 2.4, ecl: {...E_CH, forcePerso: 1.9},
		jeu: ({t}) => {const k = lis(k01(t, M(21, "couronne") - 0.1, M(21, "joue") + 0.1));
			return <Pj nom="Ka" tn={{...KAEL, extraTete: <Charbon forme="couronne" k={k} />}} t={t} p={[LIT_K[0], LIT_K[1], -0.9]} lacet={40} expr="sourire" a={ASSIS(t, {brasD: [14, 20, 40, 0, 0], brasG: [14, 20, 40, 0, 0], cou: [0, -4, 0]})} humeur="joyeux" vif={0.6} parties={VIF.corps} />;}},
	{n: "22a", t: L(22) - 0.04, lieu: CH, vue: gros([-4.8, 4.8, -0.9], 55, 8.4, {flou: 5, pas: 1.1, fov: 32, dy: 0.1}), sujet: [-4.8, 4.8, -0.9], rayon: 2.6, ecl: {...E_CH, forcePerso: 2.0},
		jeu: ({t}) => <Pj nom="Ka" tn={{...KAEL, extraTete: <Charbon forme="couronne" />}} t={t} p={[LIT_K[0] + 0.2, LIT_K[1], -0.9]} lacet={55} expr="neutre" qui="kael" a={ASSIS(t, {brasD: [14, 30, 50, 0, 0], brasG: [14, 30, 50, 0, 0]})} humeur="calme" vif={0.5} parties={VIF.corps} />},
	{n: "23a", t: L(23) - 0.04, lieu: CH, vue: gros([-3.6, 5.3, 0.6], 80, 8.0, {flou: 5, pas: 0.9, fov: 32, dy: 0.2, tourne: -8}), sujet: [-3.6, 5.3, 0.6], rayon: 2.4, ecl: {...E_CH, forcePerso: 2.0},
		jeu: ({t}) => {const k = lis(k01(t, M(23, "rêve") + 0.2, M(23, "rêve") + 0.7));
			return <Pj nom="Li" tn={LINA} t={t} p={[-3.6, 1.7 + 1.4 * Math.max(0, S3(Math.PI * k01(t, M(23, "rêve") + 0.5, L(23, 1) + 0.4))), 0.6]} lacet={80} expr={[[0, "neutre"], [M(23, "rêve"), "joie"]]} qui="lina" a={poser({brasD: [20 + 20 * k, 40 + 30 * k, 40, 0, 0], brasG: [20 + 20 * k, 40 + 30 * k, 40, 0, 0], epaules: [0, 0, 0]})} humeur="joyeux" vif={0.8} parties={VIF.corps} />;}},
	// ======================================== le dessin (lignes 24-28), la chambre de nuit puis l'aube
	{n: "24a", t: L(24) - 0.04, lieu: CH, vue: gros([-4.6, 4.6, -0.9], 40, 8.4, {flou: 5, pas: 0.8, fov: 32, dy: 0.0, tourne: 6}), sujet: [-4.6, 4.6, -0.9], rayon: 2.6, ecl: {...E_CH_NUIT, forcePerso: 2.0},
		jeu: ({t}) => {const k = lis(k01(t, L(24) + 0.15, L(24) + 0.5));
			return <Pj nom="Ka" tn={KAEL} t={t} p={[LIT_K[0], LIT_K[1], -0.9]} lacet={40} expr={k < 0.5 ? "fermes" : "surpris"} a={ASSIS(t, {brasD: [14, 20, 40, 0, 0], brasG: [14, 20, 40, 0, 0], taille: [-10 * (1 - k), 0, 0], cou: [0, 14 * (1 - k), 0]})} humeur="tendu" vif={0.4} parties={VIF.haut} />;}},
	{n: "24b", t: M(24, "Elle") - 0.1, lieu: CH, vue: {de: [-1.6, 5.0, 4.6], vers: [5.6, 3.2, 0.2], a: [-0.8, 4.8, 3.8], aVers: [5.8, 3.2, 0.2], fov: 40, flou: 1}, sujet: [6.0, 3.4, 0.2], rayon: 3.4, ecl: {...E_CH_NUIT, forcePerso: 1.7},
		jeu: ({t}) => <><Pj nom="Li" tn={LINA} t={t} p={[6.0, 0, 0.2]} lacet={80} expr="fermes" a={poser({...BR, brasD: [30, 14, 30, 0, 0], cou: [4, 0, 0]})} humeur="calme" vif={0.2} parties={VIF.souffle} objetD={CHARBON_OBJ} /><DessinMural trace={0} seau={false} /></>},
	{n: "24c", t: M(24, "charbon") - 0.25, lieu: CH, vue: {de: [4.2, 4.2, 4.4], vers: [6.8, 3.3, -3.0], a: [4.6, 4.1, 4.0], aVers: [6.8, 3.3, -2.8], fov: 40, flou: 1}, sujet: null, ecl: {...E_CH_NUIT, force: 1.1},
		jeu: ({t}) => {const tr = 0.04 + 0.2 * lis(k01(t, M(24, "charbon") - 0.1, L(24, 1) + 0.2)), h = tracePointe(tr), g = S3(t * 7);
			return <><Pj nom="Li" tn={LINA} t={t} p={[h[0] - 1.3, 0, h[2] - 0.2]} lacet={90} expr="fermes" a={poser({brasD: [118 + 8 * g + 30 * Math.max(0, h[1] - 3.2), 4, 20, 0, 0], brasG: [10, 12, 24, 0, 0]})} humeur="calme" vif={0.2} parties={VIF.souffle} objetD={CHARBON_OBJ} />
				{BOUGIE([3.4, 4.6, -3.6], 8)}<DessinMural trace={tr} seau={false} /><Poussiere5 p={[h[0] - 0.05, h[1] - 0.1, h[2]]} age={(t * 1.4) % 1.2} n={5} rayon={0.4} taille={0.12} dur={1.2} c="#202028" /></>;}},
	{n: "25a", t: L(25) - 0.04, lieu: CH, vue: {de: [-0.5, 3.9, -1.9], vers: [7, 3.9, -1.9], a: [1.4, 3.9, -1.8], aVers: [7, 3.9, -1.8], fov: 60, flou: 0}, sujet: null, ecl: {...E_CH_NUIT, force: 0.55},
		jeu: () => <>{BOUGIE([5.0, 4.2, -2.6], 5)}<DessinMural seau={false} /></>},
	{n: "25b", t: M(25, "trône") - 0.25, lieu: CH, vue: {de: [1.0, 3.9, -3.2], vers: [7, 3.9, -3.2], a: [1.6, 3.9, -2.6], aVers: [7, 3.9, -2.2], fov: 48, flou: 0}, sujet: null, ecl: {...E_CH_NUIT, force: 0.55},
		jeu: () => <>{BOUGIE([5.0, 4.2, -2.6], 5)}<DessinMural seau={false} /></>},
	{n: "25c", t: M(25, "Aurel") - 0.3, lieu: CH, vue: {de: [2.0, 4.6, -1.5], vers: [7, 4.6, -1.5], a: [2.8, 4.6, -1.5], aVers: [7, 4.7, -1.4], fov: 44, flou: 0}, sujet: null, ecl: {...E_CH_NUIT, force: 0.55},
		jeu: () => <>{BOUGIE([5.0, 4.6, -1.8], 5)}<DessinMural seau={false} /></>},
	{n: "26a", t: L(26) - 0.04, lieu: CH, vue: gros([-2.0, 4.8, 0.2], 60, 8.4, {flou: 5, pas: 1.0, fov: 32, dy: 0.0, tourne: -6}), sujet: [-2.0, 4.8, 0.2], rayon: 2.6, ecl: {...E_CH_NUIT, forcePerso: 2.0},
		jeu: ({t}) => <><Pj nom="Ka" tn={KAEL} t={t} p={[-2.0, 0, 0.2]} lacet={60} expr={[[0, "surpris"], [M(26, "morte") - 0.2, "peur"]]} a={poser({...BR, brasD: [60, 16, 80, 0, 0]})} humeur="tendu" vif={0.4} parties={VIF.corps} />
			<pointLight position={[-0.4, 4.2, 1.8]} color="#ffb060" intensity={14} distance={9} decay={1.6} /></>},
	{n: "26b", t: M(26, "Elle") - 0.1, lieu: CH, vue: {de: [2.4, 4.4, 3.4], vers: [5.9, 3.4, 0.4], a: [2.8, 4.4, 3.0], aVers: [5.9, 3.4, 0.4], fov: 34, flou: 1}, sujet: [5.9, 3.5, 0.4], rayon: 2.6, ecl: {...E_CH_NUIT, forcePerso: 1.9},
		jeu: ({t}) => {const k = lis(k01(t, M(26, "Elle") - 0.1, M(26, "jamais") - 0.1));
			return <Pj nom="Li" tn={LINA} t={t} p={[5.9, 0, 0.4]} lacet={95 - 145 * k} expr="fermes" a={poser({...BR, cou: [0, 0, 0], taille: [0, 0, 0]})} humeur="calme" vif={0.3} parties={VIF.souffle} />;}},
	{n: "27a", t: L(27) - 0.04, lieu: CH, vue: {de: [3.6, 4.2, -1.8], vers: [7, 4.1, -1.2], a: [3.6, 4.2, -0.6], aVers: [7, 4.2, -0.1], fov: 36, flou: 0}, sujet: null, ecl: {...E_CH_NUIT, force: 0.55},
		jeu: () => <>{BOUGIE([5.0, 4.4, -1.6], 5)}<DessinMural seau={false} /></>},
	{n: "27b", t: M(27, "Une") - 0.15, lieu: CH, vue: {de: [3.4, 4.2, -1.6], vers: [7, 4.0, -0.9], a: [4.0, 4.2, -1.4], aVers: [7, 4.0, -0.8], fov: 36, flou: 0}, sujet: null, ecl: {...E_CH_NUIT, force: 0.55},
		jeu: ({t, k}) => <>{BOUGIE([3.6 + 2.0 * k, 4.4, -1.4], 4 + 6 * k)}<DessinMural seau={false} /></>},
	{n: "28a", t: L(28) - 0.04, lieu: CH, vue: {de: [2.4, 5.4, 4.6], vers: [4.8, 3.9, -1.4], a: [3.2, 5.2, 4.0], aVers: [4.9, 3.9, -1.4], fov: 40, flou: 1}, sujet: [5.0, 3.4, -1.2], rayon: 3.4, ecl: {...E_CH, forcePerso: 1.7},
		jeu: ({t}) => {const k = lis(k01(t, L(28) + 0.2, L(28) + 1.0));
			return <Pj nom="Li" tn={LINA} t={t} p={[5.2, 1.5, -1.4]} lacet={20} expr="sourire" a={ASSIS(t, {brasD: [mx(20, 150, k), 30, 20, 0, 0], brasG: [mx(20, 150, k), 30, 20, 0, 0], taille: [-6 * k, 0, 0]})} humeur="joyeux" vif={0.7} parties={VIF.haut} />;}},
	{n: "28b", t: M(28, "Lina") - 0.1, lieu: CH, vue: gros([5.0, 4.2, -0.6], -30, 5.6, {flou: 5, pas: 0.5, fov: 34, dy: 0.0}), sujet: [5.0, 4.2, -0.6], rayon: 2.4, ecl: {...E_CH, forcePerso: 2.0},
		jeu: ({t}) => {const k = lis(k01(t, M(28, "rien") - 0.2, M(28, "rien") + 0.2));
			return <Pj nom="Li" tn={LINA} t={t} p={[5.0, 1.5, -0.6]} lacet={-30} expr={[[0, "neutre"], [M(28, "rien"), "surpris"]]} a={ASSIS(t, {brasD: [30, 40 + 20 * k, 60, 0, 0], brasG: [30, 40 + 20 * k, 60, 0, 0], cou: [0, 0, 8 * k]})} humeur="joyeux" vif={0.6} parties={VIF.corps} />;}},
	{n: "28c", t: M(28, "Et") - 0.12, lieu: CH, vue: {de: [-3.0, 4.2, -1.0], vers: [7, 3.2, -1.0], a: [-2.0, 4.1, -1.0], aVers: [7, 3.2, -1.0], fov: 62, flou: 0}, sujet: null, ecl: {...E_CH, force: 1.15},
		jeu: ({t}) => <><DessinMural etat="lave" t={t} /><Pj nom="Ka" tn={KAEL} t={t} p={[5.2, 0, -2.6]} lacet={90} expr="peur" a={poser({...BR, brasD: [10, 14, 24, 0, 0]})} humeur="tendu" vif={0.2} parties={VIF.souffle} /></>},
	// ======================================== le ciel rouge (lignes 29-30)
	{n: "29a", t: L(29) - 0.04, lieu: PL, vue: gros([0, 4.7, 6.0], 10, 10.0, {flou: 4, pas: 0.8, fov: 34, dy: -0.2, tourne: 10, vy: 0}), sujet: [0, 4.7, 6.0], rayon: 3, ecl: {...E_NUIT, forcePerso: 1.7}, lp: SANS_FOULE,
		jeu: ({t}) => {const k = lis(k01(t, M(29, "ciel") - 0.5, M(29, "ciel") + 0.1));
			return <><CielRouge k={0.15 * k} t={t} /><Pj nom="Ka" tn={KAEL} t={t} p={[0, 0, 6.0]} lacet={10} expr={[[0, "neutre"], [M(29, "ciel") - 0.2, "surpris"]]} a={poser({...BR, cou: [-26 * k, 0, 0]})} humeur="tendu" vif={0.4} parties={VIF.haut} /></>;}},
	{n: "29b", t: M(29, "ciel") - 0.35, lieu: PL, vue: {de: [0, 3.0, 10], vers: [0, 24, -34], a: [0, 6.0, 8], aVers: [0, 30, -36], fov: 58, flou: 0}, sujet: null, ecl: {...E_ROUGE, force: 1.05}, lp: SANS_FOULE, chocs: [M(29, "rouge")],
		jeu: ({t}) => <CielRouge k={0.4 + 0.5 * lis(k01(t, M(29, "ciel") - 0.35, M(29, "rouge") + 0.3))} t={t} />},
	{n: "29c", t: M(29, "nuit") - 0.12, lieu: "feu", vue: {...VILLAGE_FEU.vues.moyen, a: [27, 21, 27], aVers: [0, 4, -6], flou: 0}, sujet: null, ecl: FLASH({...ECL_VILLAGE_FEU, force: 1.1}),
		jeu: () => null},
	{n: "29d", t: M(29, "nuit") + 0.4, lieu: PL, vue: {de: [0, 3.0, 10], vers: [0, 24, -34], a: [0, 5.0, 8], aVers: [0, 27, -35], fov: 58, flou: 0}, sujet: null, ecl: {...E_ROUGE, force: 1.05}, lp: SANS_FOULE,
		jeu: ({t}) => <CielRouge k={1} t={t} />},
	{n: "30a", t: L(30) - 0.04, lieu: PL, vue: gros([0, 4.7, 6.0], 12, 9.4, {flou: 5, pas: 1.4, fov: 32, dy: 0.0, tourne: -4}), sujet: [0, 4.7, 6.0], rayon: 2.6, ecl: {...E_ROUGE, forcePerso: 1.9}, lp: SANS_FOULE,
		jeu: ({t}) => {const k = lis(k01(t, L(30) + 0.3, L(30) + 0.8));
			return <><CielRouge k={1} t={t} /><Pj nom="Ka" tn={KAEL} t={t} p={[0, 0, 6.0]} lacet={12} expr={[[0, "peur"], [L(30) + 0.4, "determine"]]} a={poser({brasD: [mx(16, 70, k), 14, mx(30, 90, k), 0, 0], brasG: [14, 14, 30, 0, 0]})} humeur="tendu" vif={0.4} parties={VIF.corps} objetD={EP(25)} /></>;}},
];
const PLANS: PlanDV[] = [...PLANS_RAW].sort((a, b) => a.t - b.t);

// ---------------------------------------------------------------- scène
const idx = (t: number) => {let i = 0; for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j; return i;};
const Scene: React.FC<{t: number; repere?: boolean}> = ({t: tv, repere}) => {
	const pret = usePret4();
	const t = Math.min(tv, FIN_DV2 - 0.02), i = idx(t);
	const p = PLANS[i], fin = i + 1 < PLANS.length ? PLANS[i + 1].t : FIN_DV2, d = t - p.t, k = d / (fin - p.t);
	const Lx = lieuDe(p.lieu), O = Lx.O;
	const w = (q: V3) => V(q[0] + O[0], q[1] + O[1], q[2] + O[2]);
	const sv = p.suivi?.(t);
	const vue: Vue4 = sv ? {de: w(sv.de), vers: w(sv.vers), fov: sv.fov ?? p.vue.fov, flou: sv.flou ?? p.vue.flou, secousse: choc(t, p.chocs)}
		: {de: w(p.vue.de), vers: w(p.vue.vers), a: p.vue.a ? w(p.vue.a) : undefined, aVers: p.vue.aVers ? w(p.vue.aVers) : undefined, fov: p.vue.fov, flou: p.vue.flou, penche: p.vue.penche, secousse: choc(t, p.chocs)};
	const kc = (p.kf ?? vif)(k);
	const cam = cibleVue(vue, kc);
	const sujet = p.sujetF ? w(p.sujetF(t)) : p.sujet === null ? null : p.sujet ? w(p.sujet) : cam;
	const net = sujet ?? cam;
	const e = typeof p.ecl === "function" ? p.ecl(t) : p.ecl ?? {};
	const Lieu = Lx.Comp as React.FC<Record<string, unknown>>;
	return (<>
		<Cam4 v={vue} k={kc} t={t} />
		<Eclairage4 amb="salle" {...Lx.ecl} {...e} cible={(sujet ?? cam).toArray() as V3} sujets={sujet ? [sujet] : []} rayon={p.rayon ?? 3} flou={vue.flou ?? 0} net={net} etal={{...(Lx.ecl.etal ?? {}), ...(e.etal ?? {})} as Eclairage4Props["etal"]} />
		{repere && sujet ? <mesh position={sujet} renderOrder={999}><sphereGeometry args={[0.72, 24, 16]} /><meshBasicMaterial color="#ff00ff" depthTest={false} toneMapped={false} /></mesh> : null}
		<group position={O}>
			<Lieu t={t} {...(p.lp?.(t) ?? {})} />
			{pret && p.jeu({t, d, k, dur: fin - p.t})}
		</group>
	</>);
};

// ---------------------------------------------------------------- sous-titres, voiles, compositions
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
const COUL: [RegExp, string][] = [[/Aurel|vent/i, "#7fe0cc"], [/Bête|cendres|feu|rouge|brûl/i, "#ff7a4a"], [/roi|trône|couronne/i, "#ffd93b"], [/Lina|sœur/i, "#ffb8d8"]];
const T_NOIR = LG[LG.length - 1].fin - 0.12;
const SousTitres: React.FC<{f: number}> = ({f}) => {
	const t = f / 30;
	let j = -1; for (let q = 0; q < BLOCS.length; q++) if (t >= BLOCS[q].debut - 0.03) j = q; else break;
	if (j < 0) return null;
	const b = BLOCS[j], suiv = BLOCS[j + 1];
	if (t > Math.min(b.fin + 0.55, suiv ? suiv.debut : 1e9)) return null;
	if (t > T_NOIR) return null;
	const pi = idx(t);
	const s = interpolate(spring({frame: Math.round((t - b.debut) * 30), fps: 30, config: {damping: 12, stiffness: 260, mass: 0.5}}), [0, 1], [0.7, 1]);
	const c = COUL.find(([r]) => r.test(b.m))?.[1] ?? "#ffffff";
	return (
		<AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: PLANS[pi].st ?? 1250}}>
			<div style={{transform: `scale(${s})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 104, lineHeight: 1, color: c, WebkitTextStroke: "16px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", textAlign: "center", maxWidth: 1000}}>{b.m}</div>
		</AbsoluteFill>
	);
};
const T_TUE = M(0, "tué"), T_ROUGE = M(29, "rouge");
const Voiles: React.FC<{t: number}> = ({t}) => {
	const fl = (t0: number, f = 0.55, dd = 0.3) => t >= t0 && t < t0 + dd ? f * (1 - (t - t0) / dd) : 0;
	const flash = fl(T_TUE, 0.35, 0.18) + fl(M(13, "Bête"), 0.2, 0.2) + fl(T_ROUGE, 0.22, 0.25) + fl(M(29, "nuit") - 0.12, 0.3, 0.14) + fl(M(7, "Moi") + 0.1, 0.12, 0.2);
	const noir = t >= T_NOIR ? 1 : (t >= M(0, "réveillé") - 0.16 && t < M(0, "réveillé") - 0.1) ? 1 : 0;
	return <>{flash > 0 && <AbsoluteFill style={{backgroundColor: "#fffaf0", opacity: Math.min(1, flash)}} />}{noir > 0 && <AbsoluteFill style={{backgroundColor: "#000", opacity: Math.min(1, noir)}} />}</>;
};

// ---------------------------------------------------------------- repères écrits (clarté)
type Rep = {t0: number; t1: number; txt: string; c?: string; coin?: boolean; fs?: number};
const REPS: Rep[] = [
	{t0: M(0, "trois") - 0.1, t1: M(0, "trois") + 1.5, txt: "3 ANS PLUS TÔT"},
	{t0: L(6) + 0.0, t1: L(6) + 1.4, txt: "LE SOIR", c: "#ffd8a0"},
	{t0: M(7, "Moi") + 0.0, t1: M(7, "Moi") + 1.8, txt: "7 VIES", c: "#7fe0cc", fs: 230},
	{t0: M(8, "Toi") - 0.15, t1: LG[8].fin + 0.1, txt: "PREMIÈRE VIE", coin: true, c: "#e8d9a8"},
	{t0: L(13), t1: L(13) + 1.4, txt: "DANS 6 MOIS", c: "#ffd8a0"},
	{t0: M(13, "Bête") - 0.2, t1: LG[13].fin + 0.1, txt: "LA BÊTE DES CENDRES", c: "#ff7a4a", fs: 120},
	{t0: L(14), t1: M(14, "Avec") - 0.1, txt: "PREMIÈRE VIE", coin: true, c: "#e8d9a8"},
	{t0: L(19), t1: L(19) + 0.95, txt: "1ER SOIR"},
	{t0: L(20), t1: L(20) + 1.5, txt: "1 MOIS PLUS TARD"},
	{t0: L(28), t1: L(28) + 1.3, txt: "LE LENDEMAIN"},
	{t0: L(30) - 0.02, t1: L(30) + 1.0, txt: "5 MOIS TROP TÔT", c: "#ff5a3a", fs: 130},
];
const Reperes: React.FC<{t: number}> = ({t}) => {
	const r = REPS.find((q) => t >= q.t0 && t < q.t1);
	if (!r) return null;
	const u = Math.min(1, (t - r.t0) / 0.15), sc = 1 + 0.1 * (1 - u), fs = r.fs ?? 150;
	const trait = {fontFamily: "Outfit", fontWeight: 900, color: r.c ?? "#ffffff", WebkitTextStroke: "16px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", lineHeight: 1} as const;
	if (r.coin) return <AbsoluteFill style={{alignItems: "flex-end", paddingTop: 70, paddingRight: 40}}><div style={{...trait, fontSize: 64, transform: `scale(${sc})`, transformOrigin: "top right"}}>{r.txt}</div></AbsoluteFill>;
	return <AbsoluteFill style={{alignItems: "center", paddingTop: 190}}><div style={{...trait, fontSize: fs, transform: `scale(${sc})`, textAlign: "center", maxWidth: 1000}}>{r.txt}</div></AbsoluteFill>;
};
const rendu = (t: number, repere = false) => (
	<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
		<Scene t={t} repere={repere} />
	</ThreeCanvas>
);
export const DeuxiemeVieP2: React.FC = () => {
	const f = useCurrentFrame(), {fps} = useVideoConfig(), t = f / fps;
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<Sequence durationInFrames={Math.round(DUREE_DV2 * 30)}>
				{rendu(t)}
				<Voiles t={t} />
				<Reperes t={t} /><SousTitres f={f} />
				<Audio src={staticFile(`ep/${SLUG}/voice.mp3`)} />
				{!(getInputProps() as {sansBruitages?: boolean}).sansBruitages && <Audio src={staticFile(`ep/${SLUG}/bruitages.mp3`)} />}
			</Sequence>
			<Sequence from={Math.round(DUREE_DV2 * 30)} durationInFrames={DUREE_CARTON_FIN}>
				<CartonFin fond={`ep/${SLUG}/fond-carton.jpg`} partie={3} titre="LA NUIT DES CENDRES" haut={130} />
			</Sequence>
		</AbsoluteFill>
	);
};
export const DUREE_TOTALE_DV2 = Math.round(DUREE_DV2 * 30) + DUREE_CARTON_FIN;
export const N_RELECTURE_DV2 = PLANS.length * 3;
export const PLANS_DV2 = PLANS.map((q) => ({n: q.n, t: q.t}));
const POS3 = [0.12, 0.5, 0.92];
export const RelectureDV2: React.FC<{pos?: number; liste?: [string, number][]; pas?: number; repere?: boolean; sansTexte?: boolean}> = ({pos, liste, pas, repere, sansTexte}) => {
	const f = useCurrentFrame(), N = PLANS.length;
	let i = f % N, u = pos ?? POS3[Math.floor(f / N) % 3];
	if (liste) {const e = liste[Math.min(f, liste.length - 1)]; i = Math.max(0, PLANS.findIndex((q) => q.n === e[0])); u = e[1];}
	let t = 0;
	if (pas) {t = Math.min(f * pas, FIN_DV2 - 0.02); i = idx(t); u = (t - PLANS[i].t) / ((i + 1 < N ? PLANS[i + 1].t : FIN_DV2) - PLANS[i].t);}
	else {const a = PLANS[i].t, b = i + 1 < N ? PLANS[i + 1].t : FIN_DV2; t = a + (b - a) * u;}
	if (repere) return <AbsoluteFill style={{backgroundColor: "#000"}}>{rendu(t, true)}</AbsoluteFill>;
	if (sansTexte) return <AbsoluteFill style={{backgroundColor: "#000"}}>{rendu(t)}<Voiles t={t} /></AbsoluteFill>;
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			{rendu(t)}
			<Voiles t={t} />
			<Reperes t={t} /><SousTitres f={Math.round(t * 30)} />
			<div style={{position: "absolute", top: 40, left: 40, fontSize: 90, fontFamily: "Outfit", fontWeight: 900, color: "#fff", WebkitTextStroke: "8px #000", paintOrder: "stroke fill"}}>{PLANS[i].n}<span style={{fontSize: 50}}> {Math.round(u * 100)}%</span></div>
		</AbsoluteFill>
	);
};
void [ajouter, sautille, rireVif, soldat, Etincelles5, PEAU_FONCEE, mainPos, tete, KP0, MUR_X, FONT, FIG, tombeGenoux];
