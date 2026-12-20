// « Doomsday » (a49, Anime Cube, épisode unique, 20/12/2026). Même structure que CadeauVideP1.tsx : un plan = {n, t, lieu, vue (repère LOCAL
// du lieu), jeu}, une seule horloge (la voix : lignes.json / mots.json de a49), Eclairage4, Anim4, visages animés.
// Deux lieux : le village (LIEUX_DD.ddVillage) et la maison (ddMaison). Plan : episodes/a49-doomsday/plan-fabrication.md.
// Relecture : RelectureDoomsday (3 instants par plan, `liste`, `pas`, `sansTexte`).
import React from "react";
import {AbsoluteFill, Audio, Sequence, getInputProps, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Angles4, Perso4, Perso4Props, Tenue4, repereMain4, usePret4} from "./Perso4";
import {Vif, propsVif} from "./PersoVif4";
import {Partie, VIF, ajouter, cles, lancerLumiere, lancerRoc, marcheLasse, mix, recul, sautille, tombeGenoux, encourager} from "./Anim4";
import {Cam4, V, V3, Vue4, cibleVue} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {pose, poser} from "./Poses4";
import {DD, ECL_DD, LIEUX_DD, MaisonDD, PropsMaisonDD, PropsVillageDD, VillageDD, vertDD} from "./LieuxDoomsday";
import {CHEF, CHEF_PLATRE, GRAND_PERE, HULK, HULK_PIEDS_NUS, MERE, MERE_SPORT, RAMEN, RIKU, RIKU_BADGE, THOR, THOR_CARTE, TenueDD, bequilleChef, fatalis, loucheMere, marteauThor, villageois, FATALIS_TABLE} from "./TroupeDoomsday";
import {BolRamen, EclairVert, NouillesVol, Smartphone} from "./ObjetsDoomsday";
import {ChaussureGeante, Marteau} from "./AccessoiresDoomsday";
import {Anneau5, Etincelles5, Poussiere5} from "./FX5";
import {choc, gros, k01, lis, mx, vif} from "./FlammeBlanche";
import mots from "../../episodes/a49-doomsday/mots.json";
import bouches from "../../episodes/a49-doomsday/bouche.json";
import lignesVoix from "../../episodes/a49-doomsday/lignes.json";

const SLUG = "a49-doomsday";
// ---------------------------------------------------------------- horloge : la voix de a49
const LG = lignesVoix as {debut: number; fin: number}[];
type Mot = {mot: string; debut: number; fin: number; ligne: number};
const MT = (mots as {mots: Mot[]}).mots;
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
export const ABSENTS: string[] = [];
const L = (i: number, k = 0) => LG[i].debut + k * (LG[i].fin - LG[i].debut);
const mot = (i: number, m: string, n = 0) => {const w = MT.filter((q) => q.ligne === i && norm(q.mot) === norm(m))[n]; if (!w) ABSENTS.push(`${i}:${m}`); return w;};
const M = (i: number, m: string, k = 0, n = 0) => {const w = mot(i, m, n); return w ? w.debut + k * (w.fin - w.debut) : L(i, 0.5);};
const ME = (i: number, m: string, n = 0) => mot(i, m, n)?.fin ?? L(i, 0.5);
const T_VICTOR_FIN = ME(18, "Victor");
const T_NOIR = T_VICTOR_FIN + 1.5;
export const FIN_DD = T_NOIR + 0.4;
export const DUREE_DD = Math.round(FIN_DD * 30) / 30;
const B = bouches as unknown as Record<string, string>;
const brut = (s: string, i: number) => (i >= 0 && i < s.length ? (s.charCodeAt(i) - 48) / 9 : 0);
const en = (qui: string, t: number) => {
	const s = B[qui]; if (!s) return 0;
	const i = Math.round(t * 30), m = (j: number) => Math.max(brut(s, j - 2), brut(s, j - 1), brut(s, j), brut(s, j + 1), brut(s, j + 2));
	return (m(i - 1) + 2 * m(i) + m(i + 1)) / 4;
};
/** Seul le grand-père « parle » (phrases que Riku cite de lui) : énergie de la voix pendant ces mots. */
const FEN_GP: [number, number][] = [[M(7, "Il"), ME(7, "Victor")], [M(12, "Victor"), ME(12, "Victor")], [L(14), LG[14].fin]];
const parleGP = (t: number) => (FEN_GP.some(([a, b]) => t >= a - 0.05 && t <= b + 0.05) ? en("narr", t) : 0);
type Ex = Perso4Props["expr"];
const S3 = Math.sin;
const rad = THREE.MathUtils.degToRad;
const ease = (x: number) => lis(Math.min(1, Math.max(0, x)));

// ---------------------------------------------------------------- acteurs
type PjP = {nom: string; tn: TenueDD; t: number; p: V3; lacet?: number; expr?: Ex; a?: Angles4; parle?: number; regard?: [number, number]; humeur?: Vif["humeur"]; vif?: number; parties?: readonly Partie[]; ampl?: number};
const handOf = (pv: Perso4Props, cote: 1 | -1): V3 => {const m = new THREE.Vector3().setFromMatrixPosition(repereMain4(pv, cote)); return [m.x, m.y, m.z];};
const specProps = (s: PjP): Perso4Props & Vif => {
	const {tn, t, p, lacet = 0, ampl = 0.35, humeur = "calme", vif: v = 0.9, parties = VIF.debout, ...r} = s;
	return {...tn, ...r, t, pos: p, lacet, ampl, humeur, vif: v, parties} as Perso4Props & Vif;
};
const Pj: React.FC<PjP> = (s) => <Perso4 {...propsVif(specProps(s))} />;
const mainDe = (s: PjP, cote: 1 | -1): V3 => handOf(propsVif(specProps(s)), cote);
const tete = (p: V3, taille = 1, dy = 0): V3 => [p[0], p[1] + 4.7 * taille + dy, p[2]];
const BR: Angles4 = {brasD: [8, 8, 20, 0, 0], brasG: [8, 8, 20, 0, 0]};
const VIL = Array.from({length: 14}, (_, i) => villageois(i));
const AU: V3 = [0, 0, 0];
void AU;
/** La file d'audition : villageois face au vaisseau, petits pas sur place. */
const File: React.FC<{t: number; n: number; z0?: number; dx?: number; mode?: "attend" | "leve" | "relevent"; t0?: number}> = ({t, n, z0 = 10.5, dx = 0, mode = "attend", t0 = 0}) => (
	<>{Array.from({length: n}, (_, i) => {
		const lac = 180 + ((i % 3) - 1) * 12;
		let a: Angles4 = ajouter(BR, sautille(t, i, 0.45), ["jambeD", "jambeG"]);
		if (mode === "leve") a = ajouter({...BR, cou: [-28, 0, 0]}, sautille(t, i, 0.2), ["jambeD", "jambeG"]);
		if (mode === "relevent") {const k = ease((t - t0 - i * 0.12) / 0.55); a = mix(tombeGenoux(1.6), ajouter(BR, sautille(t, i, 0.45), ["jambeD", "jambeG"]), k);}
		return <Pj key={i} nom={"Vf" + i} tn={VIL[i % VIL.length]} t={t + i * 0.7} p={[dx + (i % 2 ? 0.5 : -0.4), 0, z0 + i * 1.7]} lacet={lac} expr={mode === "leve" ? "peur" : mode === "relevent" ? "sourire" : "neutre"} a={a} humeur={mode === "leve" ? "nerveux" : "calme"} vif={0.9} />;
	})}</>
);

// ---------------------------------------------------------------- lumières et lieux
type Ecl = Partial<Eclairage4Props>;
const EV = (extra: Ecl = {}): Ecl => ({...ECL_DD.jour, forcePerso: 1.5, ...extra} as Ecl);
const EG = (k: number, extra: Ecl = {}): Ecl => ({...vertDD(k), forcePerso: k > 0.5 ? 1.5 : 1.4, ...extra} as Ecl);
const EM = (extra: Ecl = {}): Ecl => ({...ECL_DD.maison, forcePerso: 1.5, ...extra} as Ecl);
type Vue = {de: V3; vers: V3; a?: V3; aVers?: V3; fov?: number; flou?: number; penche?: number};
type Lieu = "village" | "maison";
type PlanDD = {n: string; t: number; lieu?: Lieu; vue: Vue; sujet?: V3 | null; rayon?: number; ecl?: Ecl | ((t: number) => Ecl); chocs?: number[]; st?: number; lp?: (t: number) => Record<string, unknown>;
	suivi?: (t: number) => {de: V3; vers: V3; fov?: number; flou?: number}; sujetF?: (t: number) => V3; jeu: (c: {t: number; d: number; k: number; dur: number}) => React.ReactNode};

// ---------------------------------------------------------------- temps clés
const T_ARR = M(0, "Avengers") - 0.06, T_LAND = T_ARR + 0.3;
const shipY = (t: number) => (t < T_ARR ? mx(16, 2, ease(t / T_ARR)) : mx(2, 0, ease((t - T_ARR) / 0.3)));
const lpVillage0 = (t: number): Record<string, unknown> => ({vaisseauY: shipY(t), poussee: t < T_LAND ? 1 : Math.max(0, 1 - (t - T_LAND) * 4), rampe: t < T_ARR + 0.1 ? 0 : ease((t - T_ARR - 0.1) / 0.6), trains: t < T_LAND ? 0.4 : 1});
const T_LN = M(2, "lancer") + 0.3;
const T_SAUT = M(3, "sauté") - 0.3, T_CH = M(3, "Refusé") + 0.0;
const T_TH = M(9, "lancé") + 0.05, T_CATCH = M(9, "Fatalis", 0, 1) + 0.12, T_FLAND = L(9) + 1.3;
const FAT_P: V3 = [-2, 0, 13], THOR_P: V3 = [5, 0, 19];
const T_VERT = M(8, "ciel"), T_VERT1 = M(8, "vert");
const kVert = (t: number) => ease((t - (T_VERT1 - 0.06)) / 0.32);
const kBleu = (t: number) => 1 - ease((t - M(16, "douze") + 0.4) / 1.4);
const GP_P: V3 = [1.5, 0, 19], GP_LAC = 175;
const gpSpec = (t: number, o: Partial<PjP> = {}): PjP => ({nom: "Gp", tn: GRAND_PERE, t, p: GP_P, lacet: GP_LAC, expr: "neutre", a: poser(BR), parle: parleGP(t), humeur: "calme", vif: 0.5, parties: VIF.haut, ...o});
const fatSpec = (t: number, o: Partial<PjP> = {}): PjP => ({nom: "Fa", tn: fatalis(t, {yeux: 1}), t, p: FAT_P, lacet: 18, expr: "neutre", a: poser(BR), humeur: "fier", vif: 0.6, parties: VIF.haut, ...o});

// ---- Thor et le marteau (9) : lancer par-dessus l'épaule, impact à T_TH
const thorLance = (t: number): PjP => ({nom: "Th", tn: {...THOR, objetD: t < T_TH ? marteauThor(-60, 0.4, t) : undefined}, t, p: THOR_P, lacet: -130, expr: t > T_TH + 0.8 ? "choque" : "determine",
	a: poser(t < M(9, "Thor") - 0.2 ? {...BR} : lancerRoc(t - T_TH, {depart: BR})), humeur: "tendu", vif: 0.3, parties: VIF.corps});
const fatAttrape = (t: number): PjP => {
	const k = t < T_CATCH ? 0 : 1, glis = t < T_CATCH ? 0 : 0.3 * Math.exp(-(t - T_CATCH) * 6);
	const lac = 49, d: V3 = [S3(rad(lac)), 0, Math.cos(rad(lac))];
	const sol = t < T_FLAND ? mx(15, 0, ease((t - L(9)) / 1.3)) : 0;
	const a = t < T_FLAND ? {...BR, brasD: [20, 14, 20, 0, 0] as [number, number, number, number, number], cou: [-8, 0, 0] as [number, number, number]}
		: t < T_FLAND + 0.55 ? poser(pose("unGenou", t - T_FLAND))
		: t < T_CATCH - 0.35 ? {...BR, brasD: [20, 14, 20, 0, 0]} as Angles4
		: {...BR, brasD: [mx(40, 98, ease((t - T_CATCH + 0.35) / 0.3)), 20, 20, 0, 0], brasG: [10, 10], taille: [-4 * (1 - k), 0, 0]} as Angles4;
	return {nom: "Fa", tn: k ? ({...fatalis(t, {yeux: 1}), objetD: marteauThor(-10, 0.5, t)} as TenueDD) : fatalis(t, {yeux: 1}), t, p: [FAT_P[0] - d[0] * glis, sol, FAT_P[2] - d[2] * glis], lacet: lac, a: t < T_FLAND ? a : a, humeur: "fier", vif: 0.35, parties: VIF.corps};
};
const posMarteau = (t: number): {p: V3; r: V3} | null => {
	if (t < T_TH || t >= T_CATCH) return null;
	const a = mainDe(thorLance(T_TH), -1), b = mainDe(fatAttrape(T_CATCH + 0.001), -1), s = ease((t - T_TH) / (T_CATCH - T_TH)), u = (t - T_TH) / (T_CATCH - T_TH);
	return {p: [mx(a[0], b[0], u), mx(a[1], b[1], u) + 1.4 * S3(Math.PI * u), mx(a[2], b[2], u)], r: [t * 22, rad(49 + 180), s * 0]};
};
const Marteau5: React.FC<{t: number}> = ({t}) => {
	const m = posMarteau(t); if (!m) return null;
	return <><group position={m.p} rotation={[0, m.r[1], 0]}><group rotation={[m.r[0], 0, 0]}><Marteau cadre="libre" lueur={1} t={t} s={1} /></group></group>
		<Etincelles5 p={m.p} age={(t * 8) % 0.4} n={8} vitesse={4} dur={0.5} c="#9fd0ff" seed={Math.floor(t * 20)} haut={0.3} />
		<pointLight position={m.p} color="#8ac8ff" intensity={14} distance={9} decay={2} /></>;
};
// ---- le chef qui saute du toit (3b)
const chefSaut = (t: number): {p: V3; a: Angles4; lacet: number} => {
	const u = t - T_SAUT, base: V3 = [0, 9.0, -27.8];
	if (u < 0.3) {const k = ease(u / 0.3); return {p: base, a: {racine: [0, -8 * k, 0], jambeD: [-18 * k, 80 * k, 0, 6], jambeG: [-18 * k, 80 * k, 0, 6], taille: [18 * k, 0, 0], brasD: [-40 * k, 24, 30, 0, 0], brasG: [-40 * k, 24, 30, 0, 0], cou: [-6, 0, 0]} as Angles4, lacet: 100};}
	const v = u - 0.3, battre = 100 + 62 * S3(v * 6.283 * 4);
	let y = 0, z = 0;
	if (v < 0.35) {y = 2.4 * S3((v / 0.35) * Math.PI / 2); z = 0.8 * v;}
	else if (v < 0.95) {const w = v - 0.35; y = 2.4 + 0.25 * S3(w * 7) - 0.4 * w; z = 0.3 + 0.7 * w;}
	else {const w = v - 0.95; y = 2.4 - 0.2 - 1.1 * w - 40 * w * w; z = 1.0 + 0.5 * w;}
	return {p: [base[0], base[1] + y, base[2] + z * 2.2], a: {brasD: [battre, 40, 10, 0, 0], brasG: [battre, 40, 10, 0, 0], jambeD: [-30, 60, 0, 6], jambeG: [10, 40, 0, 6], taille: [-4, 0, 0], cou: [-8, 0, 0]} as Angles4, lacet: 100};
};
// ---- le lancer de nouilles (2b)
const ramenSpec = (t: number): PjP => {
	const u = t - T_LN, mid: Angles4 = {brasD: [30, 10, 40, 0, 0], brasG: [30, 10, 40, 0, 0], taille: [14, 0, 0]};
	const a = t < T_LN - 0.65 ? {...BR, taille: [10, 0, 0], brasD: [60, 8, 30, 0, 0], brasG: [30, 8, 30, 0, 0]} as Angles4
		: t < T_LN - 0.45 ? mid : lancerRoc(u, {depart: mid});
	return {nom: "Rm", tn: RAMEN, t, p: DD.village.marchand, lacet: 90, expr: "sourire", a, humeur: "joyeux", vif: 0.4, parties: VIF.corps};
};
const thorRamen = (t: number): PjP => {
	const croise = pose("brasCroises", t), leve: Angles4 = {...BR, brasD: [82, 10, 24, 0, 0], brasG: [8, 10], cou: [-4, 0, 0]};
	const a = cles(t - (T_LN - 0.2), [{u: -99, a: croise}, {u: 0, d: 0.25, a: leve}]);
	return {nom: "Th", tn: {...THOR, objetD: marteauThor(t < T_LN - 0.2 ? -90 : 0)}, t, p: [-11, 0, -0.6], lacet: -100, expr: t < T_LN + 0.3 ? "neutre" : "surpris", a, humeur: "fier", vif: 0.4, parties: VIF.corps};
};
// ---- la mère (4, 6, 10)
const MERE_P: V3 = [22.0, 0, -12.0];
const coupLouche = (t: number, tt: number[]): Angles4 => {
	const garde: Angles4 = {brasD: [70, 10, 100, 0, 0], brasG: [20, 12, 60, 0, 0], jambeD: [8, 30, 0, 6], jambeG: [-18, 30, 0, 6], taille: [-2, 0, 0], cou: [0, 0, 0]};
	const coup: Angles4 = {brasD: [120, 8, 24, 0, 0], brasG: [30, 14, 60, 0, 0], jambeD: [-18, 40, 0, 6], jambeG: [10, 30, 0, 6], taille: [14, 0, 0], cou: [6, 0, 0]};
	const ks: {u: number; a: Angles4; d?: number; c?: "claque" | "doux"}[] = [{u: -99, a: garde}];
	for (const x of tt) {ks.push({u: x - 0.2, a: {...garde, brasD: [30, 10, 140, 0, 0], taille: [-8, 0, 0]}, d: 0.15}); ks.push({u: x, a: coup, d: 0.09, c: "claque"}); ks.push({u: x + 0.28, a: garde, d: 0.22});}
	return cles(t, ks as never);
};

// ---------------------------------------------------------------- plans
const PLANS_RAW: PlanDD[] = [
	// ======================================== ligne 0 : le vaisseau se pose, les Avengers recrutent
	{n: "0a", t: 0, vue: {de: [9, 2.2, 22], vers: [0, 12, -6], a: [7, 2.0, 18], aVers: [0, 9.5, -6], fov: 50, flou: 0}, sujet: [0, 10, -6], rayon: 8, ecl: EV({forcePerso: 1.0}), st: 1400,
		lp: (t) => ({...lpVillage0(t), banderole: false, table: false}), jeu: () => null},
	{n: "0b", t: M(0, "avant") - 0.04, vue: {de: [0.5, 1.8, 10.6], vers: [0, 3.6, 21.5], a: [0.5, 3.0, 11.2], aVers: [0, 5.4, 21.5], fov: 44, flou: 0}, sujet: null, ecl: (t) => EV({forcePerso: 1.4, force: 0.78}), st: 1380,
		lp: (t) => ({...lpVillage0(t), banderole: false, table: false}),
		jeu: ({t}) => <>{[0, 1, 2, 3].map((i) => <Pj key={i} nom={"Lv" + i} tn={VIL[i]} t={t + i} p={[-2.6 + i * 1.8, 0, 21.5 + (i % 2) * 1.0]} lacet={180 + (i - 1.5) * -6} expr={i % 2 ? "surpris" : "peur"}
			a={ajouter({...BR, cou: [-32, 0, 0], taille: [-4, 0, 0]}, sautille(t, i, 0.3), ["jambeD", "jambeG"])} humeur="nerveux" vif={1.3} />)}</>},
	{n: "0c", t: M(0, "Avengers") - 0.06, vue: {de: [7, 2.6, 21], vers: [0, 4.6, -4], a: [8, 3.0, 20], aVers: [0, 4.0, -4], fov: 46, flou: 0}, sujet: null, ecl: EV({forcePerso: 1.2}), chocs: [T_LAND], st: 1400,
		lp: (t) => ({...lpVillage0(t), banderole: false, table: false}),
		jeu: ({t}) => <>{[[-6.5, 0.4, -1], [6.5, 0.4, -1], [0, 0.4, -15], [-4, 0.4, 5]].map((p, i) => <Poussiere5 key={i} p={p as V3} age={t - T_LAND} n={9} rayon={4} dur={1.6} taille={1.4} seed={i + 2} />)}</>},
	{n: "0d", t: M(0, "recruter") - 0.05, vue: {de: [14, 13, 28], vers: [-1, 5, -6], a: [16, 14.5, 29], aVers: [-1, 5, -6], fov: 48, flou: 0}, sujet: null, ecl: EV({forcePerso: 1.4}), st: 1400,
		jeu: ({t}) => <><File t={t} n={8} />
			<Pj nom="Th" tn={{...THOR, objetD: marteauThor(-90)}} t={t} p={[5.2, 0, 8.4]} lacet={20} expr="sourire" a={poser(pose("brasCroises", t))} humeur="fier" vif={0.7} /></>},

	// ======================================== ligne 1 : le dix-huit décembre, Doomsday
	{n: "1a", t: L(1) - 0.04, lieu: "maison", vue: {de: [-6.2, 5.6, -2.5], vers: [-9.95, 5.4, -2.5], a: [-7.4, 5.6, -2.5], aVers: [-9.95, 5.4, -2.5], fov: 34, flou: 3}, sujet: [-9.9, 5.4, -2.5], rayon: 2, ecl: EM({forcePerso: 1.2}), st: 1430,
		lp: (t) => ({soir: false, tele: 0, calendrier: t < M(1, "dix-huit") ? 0 : t < M(1, "Doomsday") ? mx(0, 0.8, ease((t - M(1, "dix-huit")) / 0.9)) : mx(0.8, 1, ease((t - M(1, "Doomsday")) / 0.3))}), jeu: () => null},
	{n: "1b", t: M(1, "jour") - 0.1, vue: {de: [2, 2.6, 22], vers: [0, 30, -60], a: [2, 3.2, 22], aVers: [0, 28, -60], fov: 66, flou: 0}, sujet: [-2.6, 4.7, 13], rayon: 3, ecl: EG(1), st: 1400,
		lp: (t) => ({vaisseau: false, banderole: false, table: false, orage: 1, apparition: ease((t - (M(1, "jour") - 0.1)) / 1.2)}),
		jeu: ({t}) => <>{[[-4.2, 15.5, 170], [4.6, 15, 200]].map(([x, z, lc], i) => <Pj key={i} nom={"Ap" + i} tn={VIL[9 + i]} t={t + i} p={[x, 0, z]} lacet={lc} expr="peur" a={ajouter(recul(t - (M(1, "jour") + 0.4 + i * 0.15), i), {cou: [-30, 0, 0]}, ["cou"])} humeur="nerveux" vif={0.8} />)}
			{[0, 1].map((i) => <EclairVert key={i} de={[-6 + i * 12, 40, -80]} vers={[-3 + i * 6, 2, -40]} age={t - (M(1, "attaque") - 0.05 + i * 0.25)} seed={i + 3} w={0.8} lumiere={120} />)}</>},

	// ======================================== ligne 2 : le marchand de ramen
	{n: "2a", t: L(2) - 0.04, vue: {de: [-4, 5.6, 19], vers: [-12.4, 4.6, 2.4], a: [-6, 5.4, 18], aVers: [-12.6, 4.6, 2.4], fov: 46, flou: 0}, sujet: [-12, 4.7, 3], rayon: 6, ecl: EV({forcePerso: 1.4}), lp: () => ({banderole: false}),
		jeu: ({t, d}) => <><Pj {...ramenSpec(t)} a={{...BR, taille: [mx(0, 38, Math.min(1, Math.sin(Math.min(d, 1.4) / 1.4 * Math.PI))), 0, 0], brasD: [30, 10, 40, 0, 0], brasG: [30, 10, 40, 0, 0], cou: [10, 0, 0]}} />
			<Pj {...thorRamen(t)} /></>},
	{n: "2b", t: T_LN - 0.7, vue: {de: [-5, 5.4, 18], vers: [-12.4, 5, 2.6], a: [-6, 5.4, 16.5], aVers: [-12.4, 5, 2.6], fov: 44, flou: 0}, sujet: [-12.4, 4.9, 4.2], rayon: 5, ecl: EV({forcePerso: 1.5}), lp: () => ({banderole: false}), chocs: [T_LN],
		jeu: ({t}) => {const r = ramenSpec(t), th = thorRamen(t), de = mainDe(r, -1), h = mainDe(th, -1), vers: V3 = [h[0] + 0.3, h[1] + 0.2, h[2] - 0.2];
			return <><Pj {...r} /><Pj {...th} />
				<BolRamen s={1.1} vapeur={1} />
				<NouillesVol de={de} vers={vers} k={ease((t - T_LN) / 0.45)} enroule={ease((t - T_LN - 0.4) / 0.35)} axe={[0, 0, 1]} t={t} /></>;}},
	{n: "2c", t: M(2, "Refusé") - 0.1, vue: gros([-11, 5.6, -0.6], 5, 10.4, {flou: 5, pas: 0.7, fov: 32, dy: -0.2, tourne: -6}), sujet: [-11, 5.7, -0.6], rayon: 2.8, ecl: EV({forcePerso: 1.8}), lp: () => ({banderole: false}), st: 1440,
		jeu: ({t, d}) => <><Pj nom="Th" tn={{...THOR, objetD: marteauThor(0)}} t={t} p={[-11, 0, -0.6]} lacet={5} expr="mepris" regard={[0.2, mx(0, 0.85, ease(d / 0.4))]} a={poser({brasD: [108, 62, 30, 0, 0], brasG: [8, 10], cou: [-6, 6, 0]})} humeur="fier" vif={0.5} />
			<mesh position={[-12.4, 3.0 - 0.5 * ((t * 1.7) % 1), -0.2]}><cylinderGeometry args={[0.05, 0.04, 1.2, 6]} /><meshStandardMaterial color="#e8c870" roughness={0.6} /></mesh></>},

	// ======================================== ligne 3 : le chef qui vole
	{n: "3a", t: L(3) - 0.04, vue: {de: [19.5, 9.6, -22.5], vers: [0, 10.6, -28], a: [19, 9.8, -23], aVers: [0, 10.8, -28], fov: 46, flou: 0}, sujet: [0, 11.5, -27.8], rayon: 4, ecl: EV({forcePerso: 1.6}), lp: () => ({banderole: false}),
		jeu: ({t, d}) => <><Pj nom="Ch" tn={CHEF} t={t} p={[0, 9.0, -27.8]} lacet={100} expr="determine" a={poser({brasD: [mx(60, 100, ease(d / 1.0)), mx(10, 70, ease(d / 1.0)), 30, 0, 0], brasG: [mx(60, 100, ease(d / 1.0)), mx(10, 70, ease(d / 1.0)), 30, 0, 0], taille: [-4, 0, 0], cou: [-8, 0, 0]})} humeur="fier" vif={0.6} />
			{[[-4, -24.4], [3.4, -23.5], [-1, -22.8]].map(([x, z], i) => <Pj key={i} nom={"Tv" + i} tn={VIL[i + 4]} t={t + i} p={[x, 0, z]} lacet={20 + i * 6} expr="surpris" a={ajouter({...BR, cou: [-20, 0, 0]}, sautille(t, i, 0.2), ["jambeD", "jambeG"])} humeur="attentif" vif={0.9} />)}</>},
	{n: "3b", t: T_SAUT - 0.1, vue: {de: [19.5, 9.6, -22.5], vers: [0, 10.2, -28], a: [19.4, 9.6, -22.6], aVers: [0, 10.2, -28], fov: 46, flou: 0}, sujet: null, ecl: EV({forcePerso: 1.6}), lp: () => ({banderole: false}),
		jeu: ({t}) => {const c = chefSaut(Math.max(t, T_SAUT)); return <Pj nom="Ch" tn={CHEF} t={t} p={c.p} lacet={c.lacet} expr={t - T_SAUT < 0.9 ? "determine" : "peur"} a={c.a} humeur="nerveux" vif={0.2} parties={VIF.souffle} />;}},
	{n: "3c", t: T_CH - 0.06, vue: {de: [13.5, 3.2, -20.5], vers: [0, 1.3, -23.5], a: [12.5, 3.6, -20.8], aVers: [0, 1.2, -23.5], fov: 40, flou: 0}, sujet: [0, 1.5, -23.5], rayon: 3, ecl: EV({forcePerso: 1.5}), lp: () => ({banderole: false}), chocs: [T_CH + 0.02], st: 1400,
		jeu: ({t}) => {const u = t - T_CH - 0.02;
			return <><Pj nom="Ch" tn={CHEF} t={t} p={[0, 0, -23.5]} lacet={110} expr="douleur" a={poser(pose("chuteArriere", Math.max(0, u) + 0.4))} humeur="tendu" vif={0.1} parties={VIF.souffle} />
				<Poussiere5 p={[-1.2, 0.3, -24.6]} age={u} n={4} rayon={1.5} dur={0.9} taille={0.4} seed={6} />
				<mesh position={[2 - 0.6 * Math.min(u, 0.9) , Math.max(0.12, 3.2 - 9 * Math.pow(Math.min(Math.max(u + 0.5, 0), 1.2), 2) / 1.5), -22]} rotation={[0.4 + u * 5, u * 3, 0.2]}><boxGeometry args={[0.9, 0.18, 0.5]} /><meshStandardMaterial color="#c8a468" roughness={0.9} /></mesh></>;}},
	{n: "3d", t: M(3, "plâtré") - 0.05, vue: {de: [-5, 4.8, 23], vers: [-8, 3.6, 12], a: [-5.4, 4.6, 22.2], aVers: [-8, 3.8, 12.6], fov: 40, flou: 1}, sujet: [-8, 4.7, 13], rayon: 3, ecl: EV({forcePerso: 1.6}), lp: () => ({banderole: false}), st: 1430,
		jeu: ({t, d}) => <Pj nom="Ch" tn={{...CHEF_PLATRE, objetG: bequilleChef()}} t={t} p={[-8, 0, 12 + 1.3 * Math.min(1, d / 0.9)]} lacet={20} expr="douleur" a={poser({...marcheLasse(t * 0.7), brasD: [18, -12, 80, 80], brasG: [24, 14, 20], cou: [-2, 0, 0], taille: [2, 0, 0]})} humeur="las" vif={0.3} parties={VIF.haut} />},

	// ======================================== ligne 4 : la mère et Hulk
	{n: "4a", t: L(4) - 0.04, vue: {de: [9.5, 6.4, 0.5], vers: [20, 5.0, -12.5], a: [10.5, 6.0, -1.5], aVers: [20, 5.0, -12.5], fov: 46, flou: 0}, sujet: [21, 4.7, -12.2], rayon: 5, ecl: EV({forcePerso: 1.5}), lp: () => ({porte: 1}), st: 1400,
		jeu: ({t}) => <><Pj nom="Mr" tn={{...MERE, objetD: loucheMere(-50)}} t={t} p={MERE_P} lacet={-90} expr="colere" parle={0.55 + 0.35 * Math.abs(S3(t * 17))} a={poser({brasD: [118 + 14 * S3(t * 9), 40, 90, 70, 0], brasG: [30, 40, 100, 80, 0], taille: [6 * S3(t * 9), 0, 0]})} humeur="tendu" vif={0.6} parties={VIF.haut} />
			<Pj nom="Hk" tn={{...HULK, objetD: undefined}} t={t} p={[18.2, 0, -14.8]} lacet={65} expr="triste" a={poser({...BR, cou: [12, 0, 0], taille: [8, 0, 0]})} humeur="triste" vif={0.8} /></>},
	{n: "4b", t: M(4, "chaussures") - 0.1, vue: {de: [10.5, 2.6, -5.5], vers: [19.8, 1.5, -12.4], a: [11.5, 2.8, -6.2], aVers: [19.8, 1.9, -12.4], fov: 42, flou: 1}, sujet: [19.8, 1.4, -12.4], rayon: 4, ecl: EV({forcePerso: 1.3}), lp: () => ({porte: 1}), st: 1420,
		jeu: ({t, d}) => {const tap = Math.max(0, S3(d * 11)), ss = Math.max(0, S3((d - 0.05) * 11));
			return <><group position={[19.6, 0, -11.0]} scale={1.75} rotation={[0, 1.4, 0]}><ChaussureGeante cote={-1} /></group>
				<group position={[19.6, 0, -13.8]} scale={1.75} rotation={[0, 1.4, 0]}><ChaussureGeante cote={1} /></group>
				<Pj nom="Mr" tn={{...MERE, objetD: loucheMere(40)}} t={t} p={[20.6, 0, -12.4]} lacet={-95} expr="colere" a={poser({brasD: [70 + 36 * tap, 12, 18, 40, 0], brasG: [30, 30, 90, 70, 0], taille: [10 + 12 * tap, 0, 0], cou: [18, 0, 0]})} humeur="tendu" vif={0.3} parties={VIF.souffle} />
				<Poussiere5 p={[19.6, 0.3, -12]} age={(d * 5) % 0.5} n={3} rayon={0.8} dur={0.6} taille={0.4} seed={ss > 0.9 ? 2 : 3} /></>;}},
	{n: "4c", t: M(4, "Hulk", 0, 1) - 0.1, vue: {de: [17.6, 8.6, 10], vers: [17.4, 7.8, -12.8], a: [18.4, 8.2, 9], aVers: [17.4, 7.4, -12.8], fov: 44, flou: 1}, sujet: [17.6, 7.6, -12.8], rayon: 6, ecl: EV({forcePerso: 1.7}), lp: () => ({porte: 1}), st: 1440,
		jeu: ({t, d}) => {const u = d / 1.0, hop = 0.12 * Math.abs(S3(d * 9)), fait = u > 0.55, fin = u > 0.85;
			const tn: Tenue4 = fin ? HULK_PIEDS_NUS : fait ? {...HULK, extraPiedD: undefined, extraMainG: <group position={[0, -0.5, 0.2]} rotation={[Math.PI / 2, 0, 0]} scale={0.9}><ChaussureGeante cote={-1} /></group>} : HULK;
			const a = fin ? {...BR, taille: [mx(30, 6, ease((u - 0.85) / 0.15)), 0, 0], cou: [16, 0, 0]} : fait ? {...BR, taille: [14, 0, 0], brasG: [38, 14, 50, 0, 0], jambeD: [-4, 10, 0, 6], cou: [8, 0, 0]} : {jambeD: [-60, 90, 0, 6], brasG: [40, -10, 40, 0, 0], brasD: [8, 8, 20], taille: [10, 0, 0], cou: [6, 0, 0]};
			return <><Pj nom="Hk" tn={tn} t={t} p={[17.6, hop, -12.8]} lacet={25} expr="triste" a={poser(a as Angles4)} humeur="triste" vif={0.5} parties={VIF.corps} />
				{fin && <><group position={[15.6, 0, -11.2]} scale={1.75} rotation={[0, 2.8, 0]}><ChaussureGeante cote={1} /></group><group position={[19.2, 0, -10.6]} scale={1.75} rotation={[0, 3.6, 0]}><ChaussureGeante cote={-1} /></group></>}</>;}},
	{n: "4d", t: M(4, "Elle") - 0.1, vue: gros([21.2, 5.1, -12.4], -85, 10.4, {flou: 5, pas: 0.7, fov: 32, dy: 0.7, tourne: 6}), sujet: [21.2, 4.9, -12.4], rayon: 2.6, ecl: EV({forcePerso: 1.9}), lp: () => ({porte: 1}), st: 1440,
		jeu: ({t}) => <Pj nom="Mr" tn={{...MERE, objetD: loucheMere(100)}} t={t} p={[21.2, 0, -12.4]} lacet={-85} expr="sourire" a={poser({...pose("brasCroises", t), epaules: [0.75, -0.22, 0.6], cou: [-8, 0, 0]})} humeur="fier" vif={0.5} parties={VIF.haut} />},

	// ======================================== ligne 5 : Riku et son badge
	{n: "5a", t: L(5) - 0.04, vue: {de: [-1.5, 4.3, 22], vers: [-4, 3.9, 12], a: [-2.2, 4.3, 20], aVers: [-4, 3.9, 12.4], fov: 30, flou: 3}, sujet: [-4, 4.3, 12.5], rayon: 2.5, ecl: EV({forcePerso: 1.8}), lp: () => ({banderole: false}), st: 1430,
		jeu: ({t, d}) => <Pj nom="Rk" tn={RIKU} t={t} p={[-4, 0, 12.5]} lacet={20} expr="neutre" a={poser({brasD: [8 + 130 * Math.max(0, S3(d * 9)) * ease(d / 0.3), 62, 20 + 20 * S3(d * 9), 0, 0], brasG: [8, 8, 20], taille: [-2, 0, 0]})} humeur="calme" vif={0.8} parties={VIF.haut} />},
	{n: "5b", t: M(5, "Aucun") - 0.1, vue: {de: [-1, 4.6, 25], vers: [-4, 3.6, 12.5], a: [-2, 4.4, 23.4], aVers: [-4, 3.6, 12.5], fov: 40, flou: 1}, sujet: [-4, 4.0, 12.5], rayon: 3.4, ecl: EV({forcePerso: 1.7}), lp: () => ({banderole: false}), st: 1400,
		jeu: ({t, d}) => {const u = t - (M(5, "pouvoir") - 0.1), a = u < -0.5 ? poser(BR) : poser(lancerLumiere(u, {variante: "paume", depart: BR}));
			return <><Pj nom="Rk" tn={RIKU} t={t} p={[-4, 0, 12.5]} lacet={10} expr={u < 0.3 ? "determine" : "triste"} a={a} humeur="tendu" vif={0.4} parties={VIF.corps} />
				<mesh position={[-4.8 + 0.5 * S3(d * 3.4), Math.max(1.2, 7 - 3.2 * d), 14.4]} rotation={[d * 2, d * 1.3, d * 3]}><boxGeometry args={[0.6, 0.04, 0.4]} /><meshStandardMaterial color="#6aa040" roughness={0.9} /></mesh></>;}},
	{n: "5c", t: M(5, "un") - 0.05, vue: gros([-4, 3.5, 12.5], -6, 12, {flou: 4, pas: 1.5, fov: 34, dy: 0.2, tourne: 5}), sujet: [-4, 4.1, 12.5], rayon: 3, ecl: EV({forcePerso: 1.8}), lp: () => ({banderole: false}), st: 1430,
		jeu: ({t, d}) => {const TC = M(5, "badge") + 0.1, contact = t >= TC, k = ease(d / 0.26);
			return <><Pj nom="Rk" tn={contact ? RIKU_BADGE : RIKU} t={t} p={[-4, 0, 12.5]} lacet={0} expr={contact ? "triste" : "neutre"} a={poser({...BR, cou: [contact ? mx(0, 12, ease((t - TC) / 0.2)) : 0, 0, 0]})} humeur="calme" vif={0.7} parties={VIF.haut} />
				<Pj nom="Th" tn={THOR} t={t} p={[-6.7, 0, 12.4]} lacet={85} a={poser({brasD: [mx(25, 56, k), mx(50, 4, k), 14, 0, 0], brasG: [8, 10]})} humeur="calme" vif={0.2} parties={VIF.souffle} /></>;}},
	{n: "5d", t: M(5, "visiteur") - 0.1, vue: gros([-4, 3.2, 12.5], 0, 8.2, {flou: 4, pas: 0.8, fov: 32, dy: 0.5, tourne: 4}), sujet: [-4, 3.4, 12.5], rayon: 2.4, ecl: EV({forcePerso: 1.9}), lp: () => ({banderole: false}), st: 1440,
		jeu: ({t, d}) => <Pj nom="Rk" tn={RIKU_BADGE} t={t} p={[-4, 0, 12.5]} lacet={0} expr="triste" regard={[0, -0.9]} a={poser({...BR, cou: [mx(4, 11, ease(d / 0.5)), 0, 0], taille: [mx(0, 8, ease(d / 0.6)), 0, 0], epaules: [0, -0.1 * ease(d / 0.6), 0]})} humeur="triste" vif={0.6} parties={VIF.haut} />},

	// ======================================== ligne 6 : la mère s'entraîne
	{n: "6a", t: L(6) - 0.04, vue: {de: [2.5, 5.6, 22.5], vers: [0, 5.8, 10], a: [3.5, 5.6, 21.5], aVers: [0, 5.8, 10], fov: 60, flou: 0}, sujet: null, ecl: EV({forcePerso: 1.5}), lp: () => ({banderole: false}), st: 1420,
		jeu: ({t}) => {const T1 = L(6) + 0.5, tt = [T1, T1 + 0.85];
			return <><Pj nom="Mr" tn={{...MERE_SPORT, objetD: loucheMere(-40)}} t={t} p={[0, 0, 12]} lacet={0} expr="determine" a={poser(coupLouche(t, tt))} humeur="fier" vif={0.3} parties={VIF.corps} />
				<Pj nom="Th" tn={{...THOR, objetD: marteauThor(-30)}} t={t} p={[-3.8, 0, 11]} lacet={15} expr="sourire" a={poser(coupLouche(t - 0.35, tt))} humeur="joyeux" vif={0.3} parties={VIF.corps} />
				<Pj nom="Hk" tn={HULK} t={t} p={[4.8, 0, 10.5]} lacet={-15} expr="sourire" a={poser(coupLouche(t - 0.5, tt))} humeur="joyeux" vif={0.3} parties={VIF.corps} />
				<mesh position={[-11, 0.27, 14]}><boxGeometry args={[1.6, 0.55, 1.6]} /><meshStandardMaterial color="#9a968c" roughness={0.9} /></mesh>
				<Pj nom="Rk" tn={RIKU} t={t} p={[-11, 0.55, 14]} lacet={60} expr="triste" a={poser(pose("assis", t))} humeur="triste" vif={0.6} parties={VIF.assis} /></>;}},
	{n: "6b", t: M(6, "Avec", 0, 1) - 0.05, vue: gros([0, 4.9, 12], 28, 10.6, {flou: 5, pas: 1.0, fov: 32, dy: -0.1, tourne: -5}), sujet: [0, 5.0, 12], rayon: 2.8, ecl: EV({forcePerso: 1.8}), lp: () => ({banderole: false}), st: 1440,
		jeu: ({t, d}) => {const s = {nom: "Mr", tn: {...MERE_SPORT, objetD: loucheMere(-60)} as TenueDD, t, p: [0, 0, 12] as V3, lacet: 0, expr: "determine" as Ex, a: poser({brasD: [mx(80, 168, ease(d / 0.3)), 24, 20, 0, 0], brasG: [20, 14, 60, 0, 0], taille: [-4, 0, 0], cou: [-4, 0, 0]}), humeur: "fier" as const, vif: 0.5, parties: VIF.haut};
			const h = mainDe(s, -1); return <><Pj {...s} /><Etincelles5 p={[h[0], h[1] + 1.2, h[2]]} age={Math.max(0, d - 0.3)} n={10} vitesse={3} dur={0.5} c="#fff6c0" seed={4} haut={0.8} /></>;}},
	{n: "6c", t: M(6, "louche") + 0.1, vue: {de: [0, 5.6, 23.5], vers: [0, 5.4, 12], a: [0.6, 5.4, 22.5], aVers: [0, 5.4, 12], fov: 44, flou: 0}, sujet: null, ecl: EV({forcePerso: 1.5}), lp: () => ({banderole: false}), st: 1420,
		jeu: ({t, d}) => <><Pj nom="Th" tn={THOR} t={t} p={[-2.6, 0, 12]} lacet={mx(50, 90, ease(d / 0.3))} expr="surpris" regard={[0.8, 0]} a={poser({...BR, cou: [0, 30, 0]})} humeur="nerveux" vif={0.8} />
			<Pj nom="Hk" tn={HULK} t={t} p={[3.2, 0, 12.4]} lacet={mx(-50, -90, ease(d / 0.3))} expr="surpris" regard={[-0.8, 0]} a={poser({...BR, cou: [0, -30, 0]})} humeur="nerveux" vif={0.8} /></>},

	// ======================================== ligne 7 : le soir, la télé, la photo
	{n: "7a", t: L(7) - 0.04, lieu: "maison", vue: {de: [-5.2, 2.9, -1.6], vers: [-5.5, 2.5, -5.5], a: [-5.4, 2.8, -2.8], aVers: [-5.5, 2.5, -5.5], fov: 34, flou: 3}, sujet: [-5.5, 2.5, -5.5], rayon: 2, ecl: EM({forcePerso: 1.2}), st: 330,
		lp: (t) => ({tele: 1, ecran: t < M(7, "Fatalis") ? "info" : "fatalis", calendrier: 1}), jeu: () => null},
	{n: "7b", t: M(7, "Mon") - 0.1, lieu: "maison", vue: {de: [-2.4, 3.3, -4.6], vers: [-5.5, 2.3, 1.2], a: [-3.0, 3.1, -3.6], aVers: [-5.5, 2.5, 1.2], fov: 46, flou: 0}, sujet: [-5.5, 3.6, 1.2], rayon: 3, ecl: EM({forcePerso: 1.7}), st: 1440,
		lp: () => ({tele: 1, ecran: "fatalis"}), jeu: ({t}) => <Pj nom="Gp" tn={GRAND_PERE} t={t} p={[DD.maison.coussinGP[0], 0.42, DD.maison.coussinGP[2]]} lacet={180} expr="sourire" parle={parleGP(t)} a={poser(pose("aGenoux", t))} humeur="calme" vif={0.6} parties={VIF.assis} />},
	{n: "7c", t: M(7, "Il") + 0.2, lieu: "maison", vue: {de: [-3.2, 2.5, -3.9], vers: [-3.75, 1.85, -6.05], a: [-3.5, 2.45, -4.5], aVers: [-3.75, 1.9, -6.05], fov: 30, flou: 5}, sujet: [-3.75, 1.9, -6.05], rayon: 2, ecl: EM({forcePerso: 1.2}), st: 1440,
		lp: () => ({tele: 1, ecran: "fatalis"}), jeu: ({t, d}) => <pointLight position={[-6 + 2.6 * ((d * 0.9) % 1.3), 2.6, -5.2]} color="#6aff8a" intensity={22} distance={5} decay={2} />},
	{n: "7d", t: M(7, "Je") - 0.05, lieu: "maison", vue: gros([-8.2, 3.2, -0.4], 100, 9.8, {flou: 4, pas: 0.8, fov: 32, dy: 0.1, tourne: -5}), sujet: [-8.2, 3.3, -0.4], rayon: 2.8, ecl: EM({forcePerso: 1.8}), st: 1440,
		lp: () => ({tele: 1, ecran: "fatalis"}),
		jeu: ({t, d}) => <><Pj nom="Rk" tn={{...RIKU_BADGE, objetD: <Smartphone lumiere={1.2} />}} t={t} p={[DD.maison.coussinRiku[0], 0.42, DD.maison.coussinRiku[2]]} lacet={100} expr="neutre" regard={[0.3, -0.5]} a={poser({...pose("aGenoux", t), brasD: [40, -10, 100, 60], cou: [mx(14, 26, ease(d / 0.6)), 0, 0]})} humeur="calme" vif={0.6} parties={VIF.assis} />
			<Pj {...gpSpec(t)} tn={GRAND_PERE} p={[DD.maison.coussinGP[0] + 0.6, 0.42, DD.maison.coussinGP[2] + 1.6]} lacet={150} a={poser(pose("aGenoux", t))} parle={0} parties={VIF.assis} /></>},

	// ======================================== ligne 8 : le ciel devient vert
	{n: "8a", t: L(8) - 0.04, vue: {de: [-14, 16, 34], vers: [0, 10, -20], a: [-12, 15, 30], aVers: [0, 10, -20], fov: 54, flou: 0}, sujet: [0, 4.7, 12], rayon: 6, ecl: EV({forcePerso: 1.4}), st: 1430, jeu: ({t}) => <File t={t} n={6} />},
	{n: "8b", t: M(8, "ciel") - 0.1, vue: {de: [17, 2.4, 20], vers: [-4, 24, -26], a: [17, 3.0, 20], aVers: [-4, 30, -26], fov: 62, flou: 0}, sujet: [-1, 4.7, 14], rayon: 6, ecl: (t) => EG(kVert(t)), st: 1430, chocs: [T_VERT1],
		lp: (t) => ({orage: kVert(t), banderole: false, table: false}),
		jeu: ({t}) => <><File t={t} n={5} z0={12} mode="leve" /><EclairVert de={[10, 34, -80]} vers={[4, 2, -40]} age={t - T_VERT1} seed={5} w={0.8} lumiere={120} /></>},

	// ======================================== ligne 9 : Fatalis descend, le marteau
	{n: "9a", t: L(9) - 0.04, vue: {de: [7, 2.0, 22.5], vers: [-2, 12, 13], a: [7, 2.4, 22], aVers: [-2, 3.6, 13], fov: 50, flou: 0}, sujet: [-2, 5.6, 13], rayon: 4, ecl: EG(1, {forcePerso: 1.5}), chocs: [T_FLAND], st: 1430, lp: () => ({orage: 1, banderole: false, table: false, rampe: 0}),
		jeu: ({t}) => <><Pj {...fatAttrape(t)} lacet={20} />
			{t >= T_FLAND && <><Anneau5 p={[FAT_P[0], 0.2, FAT_P[2]]} age={t - T_FLAND} rayon={8} dur={0.6} c="#b8ffb0" /><Poussiere5 p={[FAT_P[0], 0.4, FAT_P[2]]} age={t - T_FLAND} n={5} rayon={3} dur={1.3} taille={0.45} seed={7} c="#a8c8a0" /></>}</>},
	{n: "9b", t: M(9, "Thor") - 0.1, vue: {de: [15, 4.5, 11.5], vers: [1.5, 5, 16], a: [15, 4.8, 12.5], aVers: [1, 5.0, 16], fov: 50, flou: 0}, sujet: [1, 5, 16], rayon: 6, ecl: EG(1, {forcePerso: 1.6}), lp: () => ({orage: 1, banderole: false, table: false, rampe: 0}), st: 1430,
		jeu: ({t}) => <><Pj {...thorLance(t)} /><Pj {...fatAttrape(t)} t={t} /><Marteau5 t={t} /></>},
	{n: "9c", t: T_CATCH - 0.18, vue: {de: [0, 0, 0], vers: [0, 0, 1], fov: 30, flou: 3}, sujet: [-2.2, 5.0, 14], suivi: (t) => {const h = mainDe(fatAttrape(Math.max(t, T_CATCH + 0.02)), -1); return {de: [h[0] + 5.0, h[1] + 0.6, h[2] + 7.0], vers: [h[0], h[1], h[2]], fov: 30, flou: 3};}, rayon: 3, ecl: EG(1, {forcePerso: 1.6}), chocs: [T_CATCH, T_CATCH + 0.12], lp: () => ({orage: 1, banderole: false, table: false, rampe: 0}), st: 1430,
		jeu: ({t}) => <><Pj {...fatAttrape(t)} /><Marteau5 t={t} />{t >= T_CATCH && <Anneau5 p={[-0.5, 5.2, 14]} age={t - T_CATCH} rayon={5} dur={0.5} c="#b8e8ff" vertical />}</>},
	{n: "9d", t: M(9, "Et") - 0.05, vue: gros([5, 5.4, 19], -130, 10, {flou: 5, pas: 0.8, fov: 32, dy: -0.1, tourne: 6}), sujet: [5, 5.5, 19], rayon: 2.8, ecl: EG(1, {forcePerso: 1.7}), lp: () => ({orage: 1, banderole: false, table: false, rampe: 0}), st: 1440,
		jeu: ({t}) => <Pj nom="Th" tn={THOR} t={t} p={THOR_P} lacet={-130} expr="choque" a={poser({...BR, brasD: [78, 22, 20, 0, 0], cou: [-6, 0, 0]})} humeur="tendu" vif={0.4} parties={VIF.haut} />},
	{n: "9e", t: M(9, "gardé") + 0.3, vue: {de: [2, 5.4, 27], vers: [-2, 5.4, 13], a: [1, 5.6, 25], aVers: [-2, 5.5, 13], fov: 40, flou: 0}, sujet: [-2, 5.6, 13], rayon: 4, ecl: EG(1, {forcePerso: 1.6}), lp: () => ({orage: 1, banderole: false, table: false, rampe: 0}), st: 1430,
		jeu: ({t, d}) => <Pj {...fatAttrape(T_FLAND + 3)} t={t} lacet={20} tn={{...fatalis(t, {yeux: 1}), objetD: marteauThor(-60, 0.2, t)}} a={poser({...BR, brasD: [mx(40, 150, ease(d / 0.4)), 14, mx(90, 130, ease(d / 0.4)), 0, 0]})} /> },

	// ======================================== ligne 10 : la louche
	{n: "10a", t: L(10) - 0.04, vue: {de: [-10, 4.6, 11.5], vers: [1, 4.8, 19], a: [-10, 5.0, 12.5], aVers: [1.2, 5.0, 19], fov: 46, flou: 0}, sujet: [1.5, 4.9, 19], rayon: 4, ecl: EG(1, {forcePerso: 1.6}), lp: () => ({orage: 0.6, banderole: false, table: false}), st: 1430,
		jeu: ({t, d}) => <><Pj nom="Mr" tn={{...MERE_SPORT, objetD: loucheMere(-70)}} t={t} p={[1.5, 0, 19]} lacet={200} expr="colere" a={poser({brasD: [mx(40, 160, ease(d / 0.35)), 14, 24, 0, 0], brasG: [20, 30, 40, 0, 0], taille: [-2, 0, 0]})} humeur="tendu" vif={0.5} parties={VIF.haut} />
			<Pj {...fatSpec(t)} p={[-1.4, 0, 10.8]} /></>},
	{n: "10b", t: M(10, "Les") - 0.05, vue: {de: [-3, 5.5, 27], vers: [0, 5.5, 13], a: [-1.5, 5.4, 25.5], aVers: [0, 5.5, 13], fov: 44, flou: 0}, sujet: null, ecl: EG(1, {forcePerso: 1.5}), lp: () => ({orage: 0.6, banderole: false, table: false}), chocs: [M(10, "reculé")], st: 1420,
		jeu: ({t}) => {const T = M(10, "reculé") - 0.1, u = t - T;
			return <><Pj nom="Mr" tn={{...MERE_SPORT, objetD: loucheMere(-70)}} t={t} p={[2.6, 0, 20.5]} lacet={200} expr="colere" a={poser({brasD: [160, 14, 24, 0, 0], brasG: [20, 30, 40, 0, 0]})} humeur="tendu" vif={0.4} parties={VIF.haut} />
				<Pj nom="Th" tn={THOR} t={t} p={[-4.2, 0, 13.5 - 0.9 * Math.min(1, Math.max(0, u / 0.3))]} lacet={15} expr="peur" a={poser(recul(u, 1))} humeur="nerveux" vif={0.6} />
				<Pj nom="Hk" tn={HULK} t={t} p={[4.8, 0, 13 - 0.9 * Math.min(1, Math.max(0, u / 0.3))]} lacet={-15} expr="peur" a={poser(recul(u, 2))} humeur="nerveux" vif={0.6} />
				<Pj {...fatSpec(t)} p={[-0.2, 0, 10.6]} lacet={0} /></>;}},
	{n: "10c", t: M(10, "Fatalis") - 0.05, vue: gros([-0.2, 5.8, 10.6], 0, 14, {flou: 4, pas: 1.0, fov: 30, dy: -0.8, tourne: 4}), sujet: [-0.2, 5.8, 10.6], rayon: 3.2, ecl: EG(1, {forcePerso: 1.6}), lp: () => ({orage: 0.6, banderole: false, table: false}), st: 1430,
		jeu: ({t, d}) => <Pj {...fatSpec(t)} p={[-0.2, 0, 10.6 - 0.9 * ease((d - 0.15) / 0.3)]} lacet={0} a={poser(ajouter(recul(d - 0.12, 3), {cou: [6, 0, 0]}))} /> },
	{n: "10d", t: M(10, "Un") - 0.05, vue: {de: [4.6, 5.3, 24.6], vers: [-1.2, 5.0, 10.4], a: [4.2, 5.2, 23.6], aVers: [-1.2, 5.0, 10.4], fov: 34, flou: 5}, sujet: [-0.2, 5.4, 10.2], rayon: 3, ecl: EG(1, {forcePerso: 1.6}), lp: () => ({orage: 0.6, banderole: false, table: false}), st: 1440,
		jeu: ({t, d}) => <><Pj nom="Mr" tn={{...MERE_SPORT, objetD: loucheMere(-70)}} t={t} p={[2.2, 0, 21.4]} lacet={200} expr="colere" a={poser({brasD: [162, 14, 24, 0, 0], brasG: [20, 30, 40, 0, 0]})} humeur="tendu" vif={0.4} parties={VIF.haut} />
			<Pj {...fatSpec(t)} p={[-0.2, 0, 9.4 + 0.8 * (1 - ease(d / 0.5))]} lacet={0} a={poser({...BR, taille: [-10 * ease(d / 0.5), 0, 0], cou: [-6 * ease(d / 0.5), 0, 0], brasD: [30 * ease(d / 0.5), 14, 40, 0, 0], brasG: [30 * ease(d / 0.5), 14, 40, 0, 0], jambeD: [8, 10, 0, 6]})} vif={0.3} /></>},

	// ======================================== ligne 11 : Riku va chercher son grand-père
	{n: "11a", t: L(11) - 0.04, vue: {de: [-9, 3.2, 3.4], vers: [-15.4, 3.0, 0.8], a: [-9.6, 3.1, 3.0], aVers: [-15.4, 2.9, 0.8], fov: 32, flou: 3}, sujet: [-15.4, 3.0, 0.8], rayon: 2.4, ecl: EG(1, {forcePerso: 1.7}), lp: () => ({orage: 1, banderole: false, table: false}), st: 1440,
		jeu: ({t}) => <Pj nom="Rk" tn={RIKU_BADGE} t={t} p={[-16, 0, 0.8]} lacet={80} expr="peur" regard={[0.1, 0.6]} a={poser({...tombeGenoux(1.8), brasD: [40, 20, 60, 0, 0], brasG: [40, 20, 60, 0, 0], cou: [-10, 0, 0]})} humeur="nerveux" vif={0.5} parties={VIF.souffle} />},
	{n: "11b", t: M(11, "couru") - 0.15, vue: {de: [36, 4.4, 8], vers: [52, 4.4, 8], fov: 48, flou: 1}, sujet: null, ecl: EG(1, {forcePerso: 1.7}), lp: () => ({orage: 0.8}), st: 1440,
		suivi: (t) => {const x = RUN(t); return {de: [x - 11.5, 4.6, 8.2], vers: [x, 4.3, 8], fov: 48, flou: 1};}, sujetF: (t) => [RUN(t), 4.3, 8],
		jeu: ({t, d}) => <><Pj nom="Rk" tn={RIKU_BADGE} t={t} p={[RUN(t), 0, 8]} lacet={-90} expr="peur" a={poser(pose("courir", t * 1.1))} humeur="nerveux" vif={0.2} parties={VIF.souffle} />
			<EclairVert de={[80, 40, -30]} vers={[72, 3, 6]} age={(d * 1.0) % 0.9 - 0.2} seed={4} w={0.7} lumiere={60} /></>},

	// ======================================== ligne 12 : le grand-père arrive
	{n: "12a", t: L(12) - 0.04, vue: {de: [2.6, 0.6, 26], vers: [1.5, 0.7, 20], a: [2.4, 0.7, 25], aVers: [1.5, 0.8, 19.4], fov: 38, flou: 2}, sujet: [1.5, 0.8, 19.5], rayon: 2.4, ecl: EG(1, {forcePerso: 1.7}), lp: () => ({orage: 0.4, banderole: false, table: false}), st: 1440,
		jeu: ({t, d}) => <Pj {...gpSpec(t)} p={[1.5, 0, 21 - 1.6 * (d / 1.0)]} lacet={180} a={poser({...marcheLasse(t * 0.9), cou: [4, 0, 0]})} humeur="calme" vif={0.2} parties={VIF.marche} />},
	{n: "12b", t: M(12, "milieu") - 0.1, vue: {de: [1.8, 1.2, 22.8], vers: [-0.4, 6.4, 12.6], a: [1.8, 2.6, 22.8], aVers: [-0.4, 6.9, 12.6], fov: 50, flou: 0}, sujet: [0.4, 4.6, 16], rayon: 6, ecl: EG(1, {forcePerso: 1.6}), st: 1440, lp: () => ({orage: 0.4, banderole: false, table: false}),
		jeu: ({t}) => <><Pj {...gpSpec(t, {lacet: 185, p: [1.5, 0, 17.4], a: poser({brasD: [-14, 6, 40, 0, 0], brasG: [-14, 6, 40, 0, 0]})})} /><Pj {...fatSpec(t)} tn={{...fatalis(t, {yeux: 1}), taille: 1.6}} p={[-0.4, 0, 12.4]} lacet={10} />
			<Pj nom="Th" tn={THOR} t={t} p={[-3.4, 0, 11.4]} lacet={30} expr="surpris" a={poser(BR)} humeur="nerveux" vif={0.6} />
			<Pj nom="Hk" tn={HULK} t={t} p={[4.2, 0, 11.4]} lacet={-30} expr="surpris" a={poser(BR)} humeur="nerveux" vif={0.6} />
			<Pj nom="Mr" tn={{...MERE_SPORT, objetD: loucheMere(25)}} t={t} p={[-2.2, 0, 16.2]} lacet={30} expr="peur" a={poser(BR)} humeur="nerveux" vif={0.6} /></>},
	{n: "12c", t: M(12, "regardé") - 0.08, vue: gros([1.5, 3.9, 19], 135, 9.6, {flou: 5, pas: 0.8, fov: 32, dy: -0.1, tourne: -5}), sujet: [1.5, 3.9, 19], rayon: 2.6, ecl: EG(1, {forcePerso: 1.9, face: {c: "#d8ffd8", i: 5, az: 0, el: 8}} as Ecl), lp: () => ({orage: 0.3, banderole: false, table: false}), st: 1440,
		jeu: ({t, d}) => <Pj {...gpSpec(t, {lacet: 165, expr: "neutre", regard: [0, mx(0, 0.8, ease((d - 0.2) / 0.5))], a: poser({...BR, cou: [mx(2, -6, ease(d / 0.6)), 0, 0]}), vif: 0.5})} /> },
	{n: "12d", t: M(12, "dit") - 0.1, vue: gros([1.5, 3.9, 19], 130, 8.8, {flou: 5, pas: 0.5, fov: 32, dy: -0.1, tourne: -3}), sujet: [1.5, 3.9, 19], rayon: 2.6, ecl: EG(1, {forcePerso: 1.9, face: {c: "#d8ffd8", i: 5, az: 0, el: 8}} as Ecl), lp: () => ({orage: 0.3, banderole: false, table: false}), st: 1440,
		jeu: ({t}) => <Pj {...gpSpec(t, {lacet: 165, expr: "neutre", regard: [0, 0.5], a: poser({...BR, cou: [-4, 0, 0]}), vif: 0.5})} /> },

	// ======================================== ligne 13 : Fatalis s'arrête net
	{n: "13a", t: L(13) - 0.04, vue: gros([-0.4, 5.7, 13], 18, 12.5, {flou: 4, pas: 0.8, fov: 28, dy: -0.4, tourne: 3}), sujet: [-0.4, 5.7, 13], rayon: 3.2, ecl: EG(1, {forcePerso: 1.7}), lp: () => ({orage: 0.3, banderole: false, table: false}), st: 1440,
		jeu: ({t, d}) => <Pj nom="Fa" tn={fatalis(t, {yeux: mx(1, 0.5, ease(d / 1.2))})} t={t} p={[-0.4, 0, 13]} lacet={18} a={poser(BR)} humeur="calme" vif={0} ampl={0.15} />},

	// ======================================== ligne 14 : « Victor, ta mère ne serait pas fière de toi »
	{n: "14a", t: L(14) - 0.04, vue: {de: [-1.4, 3.5, 12.5], vers: [1.5, 3.3, 19], a: [-0.8, 3.6, 13.2], aVers: [1.5, 3.5, 19], fov: 34, flou: 2}, sujet: [1.5, 3.8, 19], rayon: 3, ecl: EG(1, {forcePerso: 1.9}), lp: () => ({orage: 0.2, banderole: false, table: false}), st: 1440,
		jeu: ({t, d}) => <Pj {...gpSpec(t, {lacet: 190, expr: "determine", a: poser({brasD: [78 + 4 * S3(d * 8), 26, 50, 0, 12 * S3(d * 14), 0], brasG: [8, 10, 20], taille: [3, 0, 0], cou: [2 + 2 * S3(d * 3), 0, 0]}), vif: 0.5, parties: VIF.corps})} /> },
	{n: "14b", t: M(14, "Rentre") - 0.06, vue: gros([-0.4, 5.6, 13], 18, 12.5, {flou: 4, pas: 0.8, fov: 30, dy: 0.4, tourne: 3}), sujet: [-0.4, 5.6, 13], rayon: 3.2, ecl: EG(0.95, {forcePerso: 1.7}), lp: () => ({orage: 0.2, banderole: false, table: false}), st: 1440,
		jeu: ({t, d}) => <Pj nom="Fa" tn={fatalis(t, {yeux: 0.6})} t={t} p={[-0.4, 0, 13]} lacet={18} a={poser({...BR, cou: [mx(0, 30, ease(d / 0.4)), 0, 0], taille: [mx(0, 10, ease(d / 0.4)), 0, 0], epaules: [0, -0.12 * ease(d / 0.4), 0]})} humeur="triste" vif={0.5} parties={VIF.tete} />},
	{n: "14c", t: M(14, "range") - 0.1, vue: {de: [4, 5.0, 26], vers: [0, 5.2, 12.5], a: [3, 5.2, 25], aVers: [0, 5.2, 12.5], fov: 40, flou: 0}, sujet: [-0.4, 5.4, 13], rayon: 4, ecl: EG(0.9, {forcePerso: 1.6}), lp: () => ({orage: 0.2, banderole: false, table: false}), st: 1420,
		jeu: ({t, d}) => {const k = ease(d / 0.5);
			return <><Pj nom="Fa" tn={fatalis(t, {yeux: 0.5})} t={t} p={[-0.4, 0, 13]} lacet={18} a={poser({...BR, cou: [26, 0, 0], taille: [8, 0, 0], brasD: [mx(8, 46, k), mx(8, -22, k), mx(20, 100, k), 0, 0], brasG: [mx(8, 46, k), mx(8, -22, k), mx(20, 100, k), 0, 0]})} humeur="triste" vif={0.5} parties={VIF.tete} />
				<Pj nom="Th" tn={THOR} t={t} p={[-5.6, 0, 11.2]} lacet={60} expr="surpris" regard={[0.8, 0]} a={poser(BR)} humeur="nerveux" vif={0.8} />
				<Pj nom="Hk" tn={HULK} t={t} p={[5.4, 0, 11]} lacet={-60} expr="surpris" regard={[-0.8, 0]} a={poser(BR)} humeur="nerveux" vif={0.8} /></>;}},

	// ======================================== ligne 15 : il rend le marteau et part
	{n: "15a", t: L(15) - 0.04, vue: {de: [2, 5.6, 25], vers: [-0.4, 5.4, 13], a: [1.2, 5.4, 22.5], aVers: [-0.4, 5.3, 13], fov: 36, flou: 1}, sujet: [-0.4, 5.4, 13], rayon: 3.4, ecl: EG(0.85, {forcePerso: 1.6}), lp: () => ({orage: 0.2, banderole: false, table: false}), st: 1430,
		jeu: ({t}) => <Pj nom="Fa" tn={{...fatalis(t, {yeux: 0.4}), objetD: marteauThor(-70, 0, t)}} t={t} p={[-0.4, 0, 13]} lacet={18} a={poser({...BR, cou: [28, 0, 0], taille: [8, 0, 0], brasD: [20, 14, 30, 0, 0]})} humeur="triste" vif={0.5} parties={VIF.tete} />},
	{n: "15b", t: M(15, "Il") - 0.05, vue: {de: [0.5, 5.4, 26], vers: [1.3, 5.2, 13], a: [0.8, 5.4, 25], aVers: [1.3, 5.3, 13], fov: 38, flou: 0}, sujet: [1.3, 5.3, 13], rayon: 4, ecl: EG(0.8, {forcePerso: 1.6}), lp: () => ({orage: 0.15, banderole: false, table: false}), st: 1430,
		jeu: ({t, d}) => {const k = ease(d / 0.45), pris = d > 0.85;
			return <><Pj nom="Fa" tn={{...fatalis(t, {yeux: 0.4}), objetD: pris ? undefined : marteauThor(180, 0, t)}} t={t} p={[-0.2, 0, 13]} lacet={90} a={poser({...BR, brasD: [mx(20, 84, k), 8, mx(30, 14, k), 0, 0], cou: [22, 0, 0]})} humeur="triste" vif={0.4} parties={VIF.tete} />
				<Pj nom="Th" tn={{...THOR, objetD: pris ? marteauThor(-90) : undefined}} t={t} p={[2.8, 0, 13]} lacet={-90} expr={pris ? "sourire" : "neutre"} a={poser({...BR, brasD: [mx(10, 80, ease((d - 0.3) / 0.4)), 10, 20, 0, 0]})} humeur="nerveux" vif={0.5} parties={VIF.corps} /></>;}},
	{n: "15c", t: M(15, "Et") - 0.05, vue: {de: [-17, 5.6, 17], vers: [0, 5.0, 19], a: [-17, 5.8, 17.4], aVers: [2, 5.0, 19.6], fov: 54, flou: 0}, sujet: null, ecl: (t) => EG(0.8 - 0.4 * ease((t - M(15, "Et")) / 1.2), {forcePerso: 1.5}), lp: (t) => ({orage: 0.15 * (1 - ease((t - M(15, "Et")) / 1.2)), banderole: false, table: false}), st: 1420,
		jeu: ({t, d}) => <><Pj nom="Fa" tn={fatalis(t, {yeux: 0.3})} t={t} p={[0, 0, 15.5 + 5.2 * (d / 1.3)]} lacet={0} a={poser({...marcheLasse(t * 0.8), cou: [22, 0, 0]})} humeur="triste" vif={0.2} parties={VIF.marche} />
			<Pj {...gpSpec(t)} p={[-9, 0, 17.6]} lacet={0} a={poser({...BR, brasD: [-22, 6, 20, 0, 0], brasG: [-22, 6, 20, 0, 0], cou: [-4, 0, 0]})} /></>},

	// ======================================== ligne 16 : douze minutes
	{n: "16a", t: L(16) - 0.04, vue: {de: [12, 8.4, -6], vers: [11, 9.5, -17.4], a: [12, 8.8, -4.6], aVers: [11, 9.5, -17.4], fov: 40, flou: 2}, sujet: [11, 9.5, -17.4], rayon: 2, ecl: (t) => EG(kBleu(t), {forcePerso: 1.2}), st: 1440,
		lp: (t) => ({heure: mx(9, 9.2, ease((t - L(16)) / (M(16, "douze") - L(16) + 0.3))), orage: kBleu(t) * 0.5}), jeu: () => null},
	{n: "16b", t: M(16, "minutes") + 0.1, vue: {de: [-14, 16, 33], vers: [0, 6, 4], a: [-12, 15, 29], aVers: [0, 6, 4], fov: 54, flou: 0}, sujet: null, ecl: (t) => EG(kBleu(t), {forcePerso: 1.4}), st: 1420, lp: (t) => ({orage: kBleu(t) * 0.5}),
		jeu: ({t}) => <File t={t} n={7} mode="relevent" t0={M(16, "minutes") + 0.1} />},

	// ======================================== ligne 17 : le soir, les Avengers veulent le grand-père
	{n: "17a", t: L(17) - 0.04, vue: {de: [11.5, 5.2, 0.5], vers: [19, 4.0, -13.5], a: [12, 5.0, -0.5], aVers: [19.4, 4.0, -13.5], fov: 56, flou: 0}, sujet: [20.5, 4.2, -12.5], rayon: 6, ecl: ECL_DD.soir as Ecl, st: 1420, lp: () => ({lanternes: 1, porte: 0.6}),
		jeu: ({t}) => <><Pj nom="Th" tn={THOR_CARTE} t={t} p={[18.8, 0, -12.6]} lacet={85} expr="sourire" a={poser({...BR, brasD: [80, 8, 10, 0, 0]})} humeur="fier" vif={0.5} parties={VIF.haut} />
			<Pj nom="Hk" tn={{...HULK_PIEDS_NUS, extraMainD: <group position={[0, -0.4, 0.3]} rotation={[Math.PI / 2, 0, 0]} scale={0.8}><ChaussureGeante cote={-1} /></group>, extraMainG: <group position={[0, -0.4, 0.3]} rotation={[Math.PI / 2, 0, 0]} scale={0.8}><ChaussureGeante cote={1} /></group>}}
				t={t} p={[16.8, 0, -15.6]} lacet={60} expr="sourire" a={poser({...BR, brasD: [40, 8, 70, 0, 0], brasG: [40, 8, 70, 0, 0]})} humeur="joyeux" vif={0.6} />
			<Pj nom="Mr" tn={MERE_SPORT} t={t} p={[18.9, 0, -16.2]} lacet={80} expr="sourire" a={poser(BR)} humeur="fier" vif={0.6} />
			<Pj nom="Gp" tn={GRAND_PERE} t={t} p={[22.2, 0, -12]} lacet={-90} expr="neutre" a={poser(BR)} humeur="calme" vif={0.5} parties={VIF.haut} /></>},
	{n: "17b", t: M(17, "Il", 0, 1) - 0.05, vue: gros([22.2, 3.9, -12], -70, 9.8, {flou: 5, pas: 0.8, fov: 32, dy: -0.1, tourne: 5}), sujet: [22.2, 3.9, -12], rayon: 2.6, ecl: {...ECL_DD.soir, forcePerso: 1.9} as Ecl, st: 1440, lp: () => ({lanternes: 1, porte: 0.6}),
		jeu: ({t, d}) => <Pj nom="Gp" tn={GRAND_PERE} t={t} p={[22.2, 0, -12]} lacet={-70} expr="sourire" a={poser({...BR, cou: [0, 0, 0]})} humeur="calme" vif={0.4} parties={VIF.corps} ampl={0.2}
			regard={[0, 0]} /> },
	{n: "17c", t: M(17, "avait") - 0.15, vue: {de: [12.5, 4.8, -3.0], vers: [21, 4.0, -12.5], a: [13, 4.7, -4], aVers: [21.2, 4.0, -12.5], fov: 50, flou: 0}, sujet: [20.5, 4.0, -12.5], rayon: 5, ecl: ECL_DD.soir as Ecl, st: 1420, chocs: [M(17, "dîner") + 0.4],
		lp: (t) => ({lanternes: 1, porte: t < M(17, "dîner") ? 0.6 : mx(0.6, 0, ease((t - M(17, "dîner")) / 0.4))}),
		jeu: ({t}) => <Pj nom="Th" tn={THOR_CARTE} t={t} p={[18.8, 0, -12.6]} lacet={85} expr="neutre" a={poser({...BR, brasD: [80, 8, 10, 0, 0]})} humeur="calme" vif={0.4} parties={VIF.haut} />},

	// ======================================== ligne 18 : la chute
	{n: "18a", t: L(18) - 0.15, lieu: "maison", vue: {de: [-9.4, 3.3, 4.6], vers: [5.4, 3.6, 0.1], a: [-8.4, 3.2, 4.2], aVers: [5.4, 3.6, 0.0], fov: 50, flou: 0}, sujet: [5.5, 3.8, 0], rayon: 7, ecl: EM({forcePerso: 1.9}), st: 1450,
		lp: () => ({capeChaise: true, ramen: true}),
		jeu: ({t}) => {const Ms = DD.maison, e = Math.max(0, S3(t * 3.4));
			const baguettes = <group position={[0, -0.3, 0.2]} rotation={[0.3, 0, 0]}>{[-0.07, 0.07].map((x) => <mesh key={x} position={[x, -0.5, 0]}><cylinderGeometry args={[0.035, 0.03, 2.2, 6]} /><meshStandardMaterial color="#5a3a20" /></mesh>)}</group>;
			return <><pointLight position={[5, 6.0, 0.5]} color="#ffd8a0" intensity={90} distance={11} decay={2} />
				<pointLight position={[-4, 5.6, 4.6]} color="#ffe0b8" intensity={70} distance={16} decay={2} /><pointLight position={[2.5, 5.2, -0.2]} color="#ffd8a0" intensity={50} distance={9} decay={2} />
				<Pj nom="Fa" tn={{...fatalis(t, {cape: false, capuche: true, yeux: 0.4}), objetD: baguettes} as TenueDD} t={t} p={[Ms.chaiseFatalis[0], 0.84, Ms.chaiseFatalis[2] - 0.1]} lacet={150} a={{...pose("assis", t), brasD: [mx(50, 112, e), 6, mx(70, 130, e), 12], brasG: [40, 6, 50, 12], taille: [0, 0, 0]}} humeur="calme" vif={0.4} parties={VIF.assis} />
				<Pj nom="Mr" tn={MERE} t={t} p={[8.8, 0, -0.5]} lacet={-95} expr="sourire" a={poser({...BR, brasD: [70, 10, 30, 0, 0], taille: [6, 0, 0]})} humeur="joyeux" vif={0.7} />
				<Pj nom="Gp" tn={GRAND_PERE} t={t} p={[Ms.chaiseFace[0], 1.06, Ms.chaiseFace[2]]} lacet={-60} expr="sourire" a={poser(pose("assis", t))} humeur="calme" vif={0.4} parties={VIF.assis} />
				<group position={[1.6, 0, -6.2]}><mesh position={[-1.1, 3.2, 0]}><boxGeometry args={[0.3, 6.4, 0.3]} /><meshStandardMaterial color="#3a2418" /></mesh><mesh position={[1.1, 3.2, 0]}><boxGeometry args={[0.3, 6.4, 0.3]} /><meshStandardMaterial color="#3a2418" /></mesh><mesh position={[0, 6.3, 0]}><boxGeometry args={[2.5, 0.3, 0.3]} /><meshStandardMaterial color="#3a2418" /></mesh></group>
				<Pj nom="Rk" tn={RIKU_BADGE} t={t} p={[1.6, 0, -5.7]} lacet={0} expr="choque" parle={0.8} a={poser({...BR, cou: [4, 0, 0]})} humeur="nerveux" vif={0.7} /></>;}},
];
// la course de Riku (11b) : x décroît de 70 à 52 pendant le plan
function RUN(t: number): number {return mx(70, 50, k01(t, M(11, "couru") - 0.15, M(11, "grand-père") + 0.4));}
const PLANS: PlanDD[] = [...PLANS_RAW].sort((a, b) => a.t - b.t);

// ---------------------------------------------------------------- scène
const idx = (t: number) => {let i = 0; for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j; return i;};
const Scene: React.FC<{t: number; repere?: boolean}> = ({t: tv, repere}) => {
	const pret = usePret4();
	const t = Math.min(tv, FIN_DD - 0.02), i = idx(t);
	const p = PLANS[i], fin = i + 1 < PLANS.length ? PLANS[i + 1].t : FIN_DD, d = t - p.t, k = d / (fin - p.t);
	const Lx = p.lieu === "maison" ? LIEUX_DD.ddMaison : LIEUX_DD.ddVillage, O = Lx.O;
	const w = (q: V3) => V(q[0] + O[0], q[1] + O[1], q[2] + O[2]);
	const sv = pret ? p.suivi?.(t) : undefined;
	const vue: Vue4 = sv ? {de: w(sv.de), vers: w(sv.vers), fov: sv.fov ?? p.vue.fov, flou: sv.flou ?? p.vue.flou, secousse: choc(t, p.chocs)}
		: {de: w(p.vue.de), vers: w(p.vue.vers), a: p.vue.a ? w(p.vue.a) : undefined, aVers: p.vue.aVers ? w(p.vue.aVers) : undefined, fov: p.vue.fov, flou: p.vue.flou, penche: p.vue.penche, secousse: choc(t, p.chocs)};
	const kc = sv ? k : vif(k);
	const cam = cibleVue(vue, kc);
	const sujet = p.sujetF ? w(p.sujetF(t)) : p.sujet === null ? null : p.sujet ? w(p.sujet) : cam;
	const net = sujet ?? cam;
	const e = typeof p.ecl === "function" ? p.ecl(t) : p.ecl ?? {};
	const Lieu = Lx.Comp as React.FC<Record<string, unknown>>;
	return (<>
		<Cam4 v={vue} k={kc} t={t} />
		<Eclairage4 amb="jour" {...Lx.ecl} {...e} cible={(sujet ?? cam).toArray() as V3} sujets={sujet ? [sujet] : []} rayon={p.rayon ?? 3} flou={vue.flou ?? 0} net={net} etal={{...(Lx.ecl.etal ?? {}), ...(e.etal ?? {})} as Eclairage4Props["etal"]} />
		{repere && sujet ? <mesh position={sujet} renderOrder={999}><sphereGeometry args={[0.72, 24, 16]} /><meshBasicMaterial color="#ff00ff" depthTest={false} toneMapped={false} /></mesh> : null}
		<group position={O}>
			<Lieu t={t} {...(p.lp?.(t) ?? {})} />
			{pret && p.jeu({t, d, k, dur: fin - p.t})}
		</group>
	</>);
};

// ---------------------------------------------------------------- sous-titres, tampons, noir
type Bloc = {m: string; debut: number; fin: number; ligne: number};
const BLOCS: Bloc[] = (() => {
	const out: Bloc[] = [];
	for (let i = 0; i < MT.length; i++) {
		const a = MT[i], b = MT[i + 1];
		if (b && b.ligne === a.ligne && a.mot.length + b.mot.length <= 10 && b.debut - a.fin < 0.25) {out.push({m: `${a.mot} ${b.mot}`, debut: a.debut, fin: b.fin, ligne: a.ligne}); i++;}
		else out.push({m: a.mot, debut: a.debut, fin: a.fin, ligne: a.ligne});
	}
	return out;
})();
const jaune = (b: Bloc) => /avengers|doomsday|fatalis|nouilles|refus|prise|visiteur|victor|douze|minutes|dîner/i.test(b.m) || ((b.ligne === 16 || (b.ligne === 0 && b.debut > 1.4)) && /fin|monde/i.test(b.m));
const SousTitres: React.FC<{f: number}> = ({f}) => {
	const t = f / 30;
	let j = -1; for (let q = 0; q < BLOCS.length; q++) if (t >= BLOCS[q].debut - 0.03) j = q; else break;
	if (j < 0 || t >= T_NOIR) return null;
	const b = BLOCS[j], suiv = BLOCS[j + 1];
	if (t > Math.min(b.fin + 0.55, suiv ? suiv.debut : 1e9)) return null;
	const s = interpolate(spring({frame: Math.round((t - b.debut) * 30), fps: 30, config: {damping: 12, stiffness: 260, mass: 0.5}}), [0, 1], [0.7, 1]);
	return (
		<AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: PLANS[idx(t)].st ?? 1330}}>
			<div style={{transform: `scale(${s})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 104, lineHeight: 1, color: jaune(b) ? "#ffd93b" : "#ffffff", WebkitTextStroke: "16px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", textAlign: "center", maxWidth: 1000}}>{b.m}</div>
		</AbsoluteFill>
	);
};
type Rep = {t0: number; t1: number; txt: string; c: string; rot: number; fs: number; claque?: boolean};
const REPS: Rep[] = [
	{t0: L(1) + 0.0, t1: M(1, "Doomsday") + 0.2, txt: "18 DÉCEMBRE", c: "#ffffff", rot: -4, fs: 120},
	{t0: M(2, "Refusé") - 0.02, t1: M(2, "Refusé") + 0.78, txt: "REFUSÉ", c: "#ff3b30", rot: -7, fs: 190, claque: true},
	{t0: M(3, "Refusé") - 0.02, t1: M(3, "Refusé") + 0.62, txt: "REFUSÉ", c: "#ff3b30", rot: 6, fs: 190, claque: true},
	{t0: M(4, "prise") - 0.03, t1: M(4, "prise") + 0.85, txt: "PRISE !", c: "#3ddc6a", rot: -5, fs: 190, claque: true},
	{t0: M(5, "Quatorze") - 0.3, t1: M(5, "Quatorze") + 1.0, txt: "RIKU · 14 ANS", c: "#ffffff", rot: -3, fs: 105},
	{t0: M(16, "douze") - 0.05, t1: M(16, "minutes") + 1.0, txt: "9 H 12", c: "#ffffff", rot: -4, fs: 170, claque: true},
	{t0: M(12, "Victor") - 0.05, t1: M(12, "Victor") + 1.0, txt: "VICTOR.", c: "#ffd93b", rot: -3, fs: 170, claque: true},
];
const Tampons: React.FC<{t: number}> = ({t}) => {
	const r = REPS.find((q) => t >= q.t0 && t < q.t1);
	if (!r) return null;
	const u = Math.min(1, (t - r.t0) / 0.1), sc = r.claque ? 1.6 - 0.6 * ease(u) : 1 + 0.08 * (1 - u), sh = r.claque && t - r.t0 < 0.25 ? Math.sin((t - r.t0) * 90) * 8 * (1 - (t - r.t0) / 0.25) : 0;
	return <AbsoluteFill style={{alignItems: "center", paddingTop: 170}}><div style={{fontFamily: "Outfit", fontWeight: 900, fontSize: r.fs, lineHeight: 1, color: r.c, WebkitTextStroke: "18px #0d0d10", paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(0,0,0,0.35)", transform: `translate(${sh}px,${sh * 0.6}px) rotate(${r.rot}deg) scale(${sc})`, textAlign: "center", maxWidth: 1000}}>{r.txt}</div></AbsoluteFill>;
};
const Voiles: React.FC<{t: number}> = ({t}) => <>{t >= T_NOIR && <AbsoluteFill style={{backgroundColor: "#000"}} />}</>;
const rendu = (t: number, repere = false) => (
	<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
		<Scene t={t} repere={repere} />
	</ThreeCanvas>
);
export const Doomsday: React.FC = () => {
	const f = useCurrentFrame(), {fps} = useVideoConfig(), t = f / fps, ip = getInputProps() as {sansMusique?: boolean; sansBruitages?: boolean};
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<Sequence durationInFrames={Math.round(DUREE_DD * 30)}>
				{rendu(t)}
				<Voiles t={t} /><Tampons t={t} /><SousTitres f={f} />
				<Audio src={staticFile(`ep/${SLUG}/voice.mp3`)} />
				{!ip.sansBruitages && <Audio src={staticFile(`ep/${SLUG}/bruitages.mp3`)} />}
				{!ip.sansMusique && <Audio src={staticFile(`ep/${SLUG}/musique.mp3`)} />}
			</Sequence>
		</AbsoluteFill>
	);
};
export const DUREE_TOTALE_DD = Math.round(DUREE_DD * 30);
export const N_RELECTURE_DD = PLANS.length * 3;
export const PLANS_DD = PLANS.map((q) => ({n: q.n, t: q.t}));
const POS3 = [0.12, 0.5, 0.92];
export const RelectureDoomsday: React.FC<{pos?: number; liste?: [string, number][]; pas?: number; repere?: boolean; sansTexte?: boolean}> = ({pos, liste, pas, repere, sansTexte}) => {
	const f = useCurrentFrame(), N = PLANS.length;
	let i = f % N, u = pos ?? POS3[Math.floor(f / N) % 3];
	if (liste) {const e = liste[Math.min(f, liste.length - 1)]; i = Math.max(0, PLANS.findIndex((q) => q.n === e[0])); u = e[1];}
	let t = 0;
	if (pas) {t = Math.min(f * pas, FIN_DD - 0.02); i = idx(t); u = (t - PLANS[i].t) / ((i + 1 < N ? PLANS[i + 1].t : FIN_DD) - PLANS[i].t);}
	else {const a = PLANS[i].t, b = i + 1 < N ? PLANS[i + 1].t : FIN_DD; t = a + (b - a) * u;}
	if (repere) return <AbsoluteFill style={{backgroundColor: "#000"}}>{rendu(t, true)}</AbsoluteFill>;
	if (sansTexte) return <AbsoluteFill style={{backgroundColor: "#000"}}>{rendu(t)}</AbsoluteFill>;
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			{rendu(t)}
			<Voiles t={t} /><Tampons t={t} /><SousTitres f={Math.round(t * 30)} />
			<div style={{position: "absolute", top: 40, left: 40, fontSize: 90, fontFamily: "Outfit", fontWeight: 900, color: "#fff", WebkitTextStroke: "8px #000", paintOrder: "stroke fill"}}>{PLANS[i].n}<span style={{fontSize: 50}}> {Math.round(u * 100)}%</span></div>
		</AbsoluteFill>
	);
};
void [cles, MaisonDD, VillageDD, CHEF, RAMEN, encourager, THOR_CARTE, Smartphone, ABSENTS];
export type {PropsMaisonDD, PropsVillageDD};
