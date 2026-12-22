// « Le cadeau vide » partie 3 — Minuit (a36, Anime Cube, 18/12/2026) : la fin de la mini-série. Même structure que les parties 1 et 2
// (CadeauVideP1/P2.tsx) : un plan = {n, t, lieu, vue (repère LOCAL du lieu), jeu}, une seule horloge (la voix : lignes.json / mots.json de a36),
// Eclairage4, Anim4, visages animés. Lieux : l'atelier (cvAtelier, accroche, remplissage, combat, Anselme), la place (cvPlace : souvenirs
// de la partie 1, nuit de minuit, matin de Noël `ECL_CV.matin`). Nouveau : boîtes lancées, fils de pouvoir, rapetissement de l'Homme de suie,
// envol des boîtes, matin. Relecture : RelectureCV3. Pas de carton « À suivre » (c'est la fin).
import React from "react";
import {AbsoluteFill, Audio, Sequence, getInputProps, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Angles4, Perso4, Perso4Props, Tenue4, repereMain4, usePret4} from "./Perso4";
import {Vif, propsVif} from "./PersoVif4";
import {Partie, VIF, ajouter, rireVif, recul, sautille, marcheLasse, mix, pointerRire, tombeGenoux} from "./Anim4";
import {Cam4, V, V3, Vue4, cibleVue} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {LIEUX} from "./Decors4";
import {pose, poser, combiner} from "./Poses4";
import {Inst} from "./LieuMontagne";
import {BonhommeSuie, DoigtsLongs, ManteauOuvert, Pelle} from "./AccessoiresCadeauVide";
import {alea} from "./Tex4";
import {CV, ECL_CV} from "./LieuxCadeauVide";
import {ANSELME_VIEUX, GASPARD, MERE_SAM, MERE_SAM_MAINS, PIA, SAM, SAM_NU, anselmeSuie, bonhommeSuie, adoCeremonie, piaEtoile, figurantHiver, gaspardGlace} from "./TroupeCadeauVide";
import {BoiteRuban, Bocal, EtoilePia, Etiquette, FilPouvoir, GlacePouvoir, PORTE_BOITE, SuieTombe, posBoite} from "./ObjetsCadeauVide";
import {Pousses} from "./ObjetsCV1";
import {Sprites, Spr} from "./FXDeuxiemeVie";
import {Plan as _P, choc, gros, k01, lis, mx, vif} from "./FlammeBlanche";
import mots from "../../episodes/a36-cadeau-vide-p3/mots.json";
import bouches from "../../episodes/a36-cadeau-vide-p3/bouche.json";
import lignesVoix from "../../episodes/a36-cadeau-vide-p3/lignes.json";

void (null as unknown as _P);
const SLUG = "a36-cadeau-vide-p3";
// ---------------------------------------------------------------- horloge : la voix de a36
const LG = lignesVoix as {debut: number; fin: number}[];
const MT = (mots as {mots: {mot: string; debut: number; fin: number; ligne: number}[]}).mots;
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
export const ABSENTS: string[] = [];
const L = (i: number, k = 0) => LG[i].debut + k * (LG[i].fin - LG[i].debut);
/** Mot d'une ligne (casse et ponctuation ignorées), n-ième occurrence. Mot absent : repli proportionnel, signalé dans ABSENTS. */
const M = (i: number, m: string, k = 0, n = 0) => {
	const w = MT.filter((q) => q.ligne === i && norm(q.mot) === norm(m))[n];
	if (!w) {ABSENTS.push(`${i}:${m}`); return L(i, 0.5) + k * 0.2;}
	return w.debut + k * (w.fin - w.debut);
};
export const FIN_CV3 = LG[LG.length - 1].fin + 1.5;
export const DUREE_CV3 = Math.round(FIN_CV3 * 30) / 30;
const B = bouches as unknown as Record<string, string>;
const brut = (s: string, i: number) => (i >= 0 && i < s.length ? (s.charCodeAt(i) - 48) / 9 : 0);
const en = (qui: string, t: number) => {
	const s = B[qui]; if (!s) return 0;
	const i = Math.round(t * 30), m = (j: number) => Math.max(brut(s, j - 2), brut(s, j - 1), brut(s, j), brut(s, j + 1), brut(s, j + 2));
	return (m(i - 1) + 2 * m(i) + m(i + 1)) / 4;
};
type Ex = Perso4Props["expr"];
const S3 = Math.sin;
const rad = THREE.MathUtils.degToRad;

// ---------------------------------------------------------------- acteurs
type Boite = {charniere?: "avant" | "arriere"; lumiere?: number; ruban?: "vert" | "bleu" | "or" | "blanc"; ouvert?: number; s?: number; fondGrave?: boolean; fondLumiere?: number; rx?: number};
type PjP = {nom: string; tn: Tenue4; t: number; p: V3; lacet?: number; expr?: Ex; a?: Angles4; qui?: string; regard?: [number, number]; humeur?: Vif["humeur"]; vif?: number; parties?: readonly Partie[]; ampl?: number;
	boite?: Boite; tient?: (b: {p: V3; ry: number}) => React.ReactNode; tientS?: number; fx?: (pv: Perso4Props, main: (cote: 1 | -1) => V3) => React.ReactNode};
const handOf = (pv: Perso4Props, cote: 1 | -1): V3 => {const m = new THREE.Vector3().setFromMatrixPosition(repereMain4(pv, cote)); return [m.x, m.y, m.z];};
const specProps = (s: PjP): Perso4Props & Vif => {
	const {tn, qui, t, p, lacet = 0, ampl = 0.35, humeur = "calme", vif: v = 0.9, parties = VIF.debout, boite: _b, tient: _ti, tientS: _ts, fx: _f, ...r} = s;
	return {...tn, ...r, t, pos: p, lacet, ampl, parle: qui ? en(qui, t) : 0, humeur, vif: v, parties} as Perso4Props & Vif;
};
const Pj: React.FC<PjP> = (s) => {
	const pv = propsVif(specProps(s));
	const b = s.boite || s.tient ? posBoite(pv, s.boite?.s ?? s.tientS ?? 0.8) : null;
	return <>
		<Perso4 {...pv} />
		{b && s.boite && <BoiteRuban p={b.p} ry={b.ry} rx={s.boite.rx ?? 0} s={s.boite.s ?? 0.8} ouvert={s.boite.ouvert ?? 0} ruban={s.boite.ruban ?? "blanc"} fondGrave={s.boite.fondGrave} fondLumiere={s.boite.fondLumiere} lumiere={s.boite.lumiere} t={s.t} />}
		{b && s.tient?.(b)}
		{s.fx?.(pv, (c) => handOf(pv, c))}
	</>;
};
const mainDe = (s: PjP, cote: 1 | -1): V3 => handOf(propsVif(specProps(s)), cote);
const BR: Angles4 = {brasD: [8, 8, 20, 0, 0], brasG: [8, 8, 20, 0, 0]};
const FIG = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => figurantHiver(700 + i * 13, {genre: i % 3 === 2 ? "fille" : "garcon"}));
/** Figurants placés à la main : `l` = [x, z, lacet] ; `mode` = rire | pointe | choc | calme | leve ; `fig` = distribution (hiver ou époque). */
const Groupe: React.FC<{t: number; l: [number, number, number][]; mode?: "rire" | "pointe" | "choc" | "calme" | "leve"; expr?: Ex; g?: number; t0?: number; fig?: Tenue4[]}> = ({t, l, mode = "calme", expr, g = 0, t0 = 0, fig = FIG}) => (
	<>{l.map(([x, z, lac], i) => {
		const f = fig[(i + g) % fig.length];
		const a = mode === "rire" ? ajouter(rireVif(t, i * 1.9 + g), sautille(t, i, 0.6), ["jambeD", "jambeG", "racine"])
			: mode === "pointe" ? (i % 2 ? ajouter(rireVif(t, i * 1.9 + g), sautille(t, i, 0.5), ["jambeD", "jambeG", "racine"]) : pointerRire(Math.max(0, t - t0 - 0.12 * i), i + g))
			: mode === "choc" ? ajouter(recul(t - t0 - 0.05 * i, i), sautille(t, i, 0.3), ["jambeD", "jambeG"])
			: mode === "leve" ? ajouter({...BR, cou: [-26, 0, 0]}, sautille(t, i + g, 0.2), ["jambeD", "jambeG"])
			: ajouter(BR, sautille(t, i + g, 0.3), ["jambeD", "jambeG"]);
		const e: Ex = expr ?? (mode === "rire" || mode === "pointe" ? "rire" : mode === "choc" ? "surpris" : mode === "leve" ? "peur" : "neutre");
		return <Pj key={i} nom={"Fg" + i + "_" + g} tn={f} t={t + i * 0.7} p={[x, 0, z]} lacet={lac} expr={e} a={a} humeur={mode === "calme" ? "calme" : "nerveux"} vif={0.9} />;
	})}</>
);
// ---------------------------------------------------------------- lumières et temps clés
type Ecl = Partial<Eclairage4Props>;
const EW: Ecl = {...ECL_CV.place, forcePerso: 1.3, contre: {c: "#a8c0ff", i: 4.2, az: 150, el: 30}} as Ecl;
const EC = (extra: Ecl = {}): Ecl => ({...ECL_CV.placeProche, forcePerso: 1.8, contre: {c: "#a8c0ff", i: 4.6, az: 150, el: 30}, ...extra} as Ecl);
const ER = (extra: Ecl = {}): Ecl => ({...ECL_CV.rue, forcePerso: 1.8, contre: {c: "#a8c0ff", i: 4.4, az: 150, el: 30}, ...extra} as Ecl);
const EA = (extra: Ecl = {}): Ecl => ({...ECL_CV.atelier, forcePerso: 1.7, ...extra} as Ecl);
type Lieu3 = "cvPlace" | "cvRue" | "cvAtelier";
type Vue = {de: V3; vers: V3; a?: V3; aVers?: V3; fov?: number; flou?: number; penche?: number};
type PlanCV = {n: string; t: number; lieu?: Lieu3; vue: Vue; sujet?: V3 | null; rayon?: number; ecl?: Ecl | ((t: number) => Ecl); chocs?: number[]; st?: number; lp?: (t: number) => Record<string, unknown>;
	suivi?: (t: number) => {de: V3; vers: V3; fov?: number; flou?: number}; sujetF?: (t: number) => V3; kf?: (k: number) => number; jeu: (c: {t: number; d: number; k: number; dur: number}) => React.ReactNode};
const tete = (p: V3, taille = 1, dy = 0): V3 => [p[0], p[1] + 4.7 * taille + dy, p[2]];

const camPoignet = (s: PjP, dist = 9, haut = 0.35): {de: V3; vers: V3} => {
	const pv = propsVif(specProps({...s, vif: 0})), r = new THREE.Vector3(0, 0.4, 0).applyMatrix4(repereMain4(pv, 1));
	const Lc = rad((s.lacet ?? 0) + 75), d = new THREE.Vector3(Math.sin(Lc), haut, Math.cos(Lc)).normalize().multiplyScalar(dist);
	return {de: [r.x + d.x, r.y + d.y, r.z + d.z], vers: [r.x, r.y, r.z]};
};

// ---------------------------------------------------------------- repères de l'atelier (coordonnées locales), temps clés
const SAM_A: V3 = [-3.5, 0, 0.5];            // ouverture : debout, face à la porte, boîte vide dans les mains
const SAM_B: V3 = [0.4, 0, 3.1];             // devant l'établi (le remplissage, de dos à la porte)
const BOX_B: V3 = [0.4, 2.79, 1.95];         // la boîte posée sur l'établi
const BOCAL_B: V3 = [-1.6, 2.75, 1.7];
const SAM_C: V3 = [-3.6, 0, 0.2], GAS_C: V3 = [-6.6, 0, 4.6];
const SUIE_P0: V3 = [2.3, 0, 6.8];
const VIEUX_P: V3 = [2.3, 0, 6.8];
const SUIE_LAC = 222;                         // face à Sam
const LAC_SAM_C = 42;
/** Champ vertical (degrés) pour qu'une largeur `w` remplisse l'image à la distance `d` (9:16 : horizontal = 0,5625 × vertical). */
const fw = (d: number, w = 3.2) => (2 * Math.atan(w / (2 * d * 0.5625)) * 180) / Math.PI;
const rad2 = (d: number) => (d * Math.PI) / 180;
const fwd = (lacet: number): V3 => [Math.sin(rad2(lacet)), 0, Math.cos(rad2(lacet))];

const T_BOOM = M(6, "explosé") + 0.02;
const T_FALL = M(12, "rapetissait") + 0.3;
const T_PAL1 = M(12, "Il") + 0.12, T_PAL2 = M(12, "rapetissait") + 0.95, T_PAL3 = M(12, "suie") + 1.0;
const T_MINUIT = L(18);
const heureA = (t: number) => (t < L(13) ? 23.833 : t < L(18) ? 23.983 : 24);
const mixHex = (a: string, b: string, k: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), Math.min(1, Math.max(0, k))).getHexString();
const tailleSuie = (t: number) => 1.6 - 0.3 * lis(k01(t, T_PAL1, T_PAL1 + 0.16)) - 0.2 * lis(k01(t, T_PAL2, T_PAL2 + 0.16)) - 0.1 * lis(k01(t, T_PAL3, T_PAL3 + 0.25));
const SUIE_C = (t: number): V3 => {const k = (1.6 - tailleSuie(t)) / 0.6; return [SUIE_P0[0] + 0.5 * k, 0, SUIE_P0[2] + 0.9 * k];};

// ---------------------------------------------------------------- l'Homme de suie : spécification partagée entre caméra et rendu
type OSuie = {p?: V3; lacet?: number; a?: Angles4; ouvert?: number; yeux?: number; vif?: number; eteintes?: number; crochu?: number; qui?: string};
const suieSpec = (t: number, o: OSuie = {}): PjP => {
	const s = tailleSuie(t), k = (1.6 - s) / 0.6;
	const b = anselmeSuie(t, {ouvert: o.ouvert, yeux: o.yeux ?? 1 - 0.4 * k, eteintes: o.eteintes, fumee: 1 - k});
	let tn: Tenue4 = {...b, taille: s, habit: {...(b.habit as unknown as Record<string, unknown>), c1: mixHex("#16141a", "#4a4440", k)} as unknown as Tenue4["habit"]};
	if (o.crochu !== undefined) tn = {...tn, extraMainD: <DoigtsLongs cote={-1} crochu={o.crochu} />};
	return {nom: "Su", tn, t, p: o.p ?? SUIE_C(t), lacet: o.lacet ?? SUIE_LAC, a: o.a ?? poser(BR), humeur: "tendu", vif: o.vif ?? 0.25, parties: VIF.souffle, ampl: 0.2, qui: o.qui};
};
const Suie: React.FC<OSuie & {t: number}> = ({t, ...o}) => <Pj {...suieSpec(t, o)} />;
const SUIE_BRAS_TENDU = (lever: number, ecart = 14, torsion = 0): Angles4 => ({brasD: [lever, ecart, 6, torsion, 0], brasG: [8, 8, 20], taille: [3, 0, 0]});
const BRAS_RUBAN = {brasG: [62, -6, 40, 20] as [number, number, number, number], brasD: [6, 8] as [number, number]};
const LumMain: React.FC<{spec: PjP; d?: V3; i?: number; c?: string}> = ({spec, d = [0.6, 0.6, 2.0], i = 18, c = "#ffd9a0"}) => {const h = mainDe(spec, -1); return <pointLight position={[h[0] + d[0], h[1] + d[1], h[2] + d[2]]} color={c} intensity={i} distance={8} decay={2} />;};
/** Lumière chaude posée près du torse de l'Homme (noir sur nuit : sans elle, il disparaît). */
const LumSuie: React.FC<{t: number; i?: number; c?: string; d?: V3}> = ({t, i = 20, c = "#ffcf90", d = [-1.4, 1.2, -0.4]}) => {const p = SUIE_C(t), s = tailleSuie(t); return <pointLight position={[p[0] + d[0], 3.2 * s / 1.6 + d[1], p[2] + d[2]]} color={c} intensity={i} distance={9} decay={2} />;};

// ---------------------------------------------------------------- Sam, Gaspard, Vieux : acteurs
const PBL = (ouvert: number, extra: Partial<Boite> = {}): Boite => ({ruban: "blanc", ouvert, s: 0.8, ...extra});
const samA = (t: number, o: Partial<PjP> = {}): PjP => ({nom: "Sa", tn: SAM_NU, t, p: SAM_A, lacet: 30, expr: "triste", a: poser(PORTE_BOITE), humeur: "tendu", vif: 0.4, parties: VIF.haut, boite: PBL(1, {rx: 14}), ...o});
const BRAS_BANC: Angles4 = {brasD: [52, 8, 8, 0, 0], brasG: [52, 8, 8, 0, 0], taille: [8, 0, 0], cou: [10, 0, 0]};
const samB = (t: number, o: Partial<PjP> = {}): PjP => ({nom: "Sa", tn: SAM_NU, t, p: SAM_B, lacet: 180, expr: "fermes", a: poser(BRAS_BANC), humeur: "calme", vif: 0.4, parties: VIF.haut, ...o});
const samC = (t: number, o: Partial<PjP> = {}): PjP => ({nom: "Sa", tn: SAM_NU, t, p: SAM_C, lacet: LAC_SAM_C, expr: "determine", a: poser(PORTE_BOITE), humeur: "tendu", vif: 0.5, parties: VIF.haut, ...o});
const boiteSam = (t: number, s = 0.8, o: Partial<PjP> = {}) => posBoite(propsVif(specProps({...samC(t, o), vif: 0})), s).p;
/** Boîte posée par son fond, basculée de `tilt` degrés vers l'avant (rotation locale, après le lacet) : le contraire de `rx` de BoiteRuban (autour de X monde). */
const BoiteInc: React.FC<{p: V3; yaw?: number; tilt?: number; spin?: number} & Boite & {t?: number}> = ({p, yaw = 0, tilt = 0, spin = 0, t = 0, ...b}) => (
	<group position={p} rotation={[0, rad(yaw), 0]}><group position={[0, 0.4 * (b.s ?? 0.8), 0]} rotation={[rad(spin), 0, 0]}><group position={[0, -0.4 * (b.s ?? 0.8), 0]}>
		<BoiteRuban p={[0, 0, 0]} ry={0} rx={tilt} t={t} charniere={b.charniere} ruban={b.ruban ?? "blanc"} ouvert={b.ouvert ?? 1} s={b.s ?? 0.8} lumiere={b.lumiere} fondLumiere={b.fondLumiere} fondGrave={b.fondGrave} />
	</group></group></group>
);
const vieuxSpec = (t: number, o: Partial<PjP> = {}): PjP => ({nom: "An", tn: ANSELME_VIEUX, t, p: VIEUX_P, lacet: SUIE_LAC, expr: "triste", a: poser({...pose("aGenoux", t), brasD: [10, 6, 24, 10, 8], brasG: [10, 6, 24, 10, 8]}), humeur: "triste", vif: 0.4, parties: VIF.souffle, ...o});
/** Piste d'expressions : `base` en continu, avec de brefs clignements « pleure » (larmes) toutes les `pas` s entre t0 et t1. */
const pisteLarmes = (base: Ex & string, t0: number, t1: number, pas = 0.8, blink = 0.16): Ex => {
	const o: [number, string][] = [[0, base]];
	for (let q = t0 + pas * 0.6; q < t1; q += pas) {o.push([q, "pleure"]); o.push([q + blink, base]);}
	return o as unknown as Ex;
};
/** Tête relevée (il regarde Sam) : cou en arrière. */
const HAUT_V = (t: number, extra: Angles4 = {}): Angles4 => poser({...pose("aGenoux", t), brasD: [10, 6, 24, 10, 8], brasG: [10, 6, 24, 10, 8], cou: [-14, 0, 0], ...extra});

// ---------------------------------------------------------------- accessoires propres à la partie 3
/** Cendre : tas gris-noir aplati (restes d'un bonhomme de suie). */
const Cendre: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => <mesh position={[p[0], 0.18 * s, p[2]]} scale={[1.1 * s, 0.4 * s, 1.1 * s]}><coneGeometry args={[0.8, 0.9, 7]} /><meshStandardMaterial color="#26222a" roughness={1} flatShading /></mesh>;
const BON: [number, number, number][] = [[-0.6, 8.0, 0.9], [1.0, 8.6, -0.4], [5.2, 7.6, -1.2], [5.9, 4.8, -1.6], [0.4, 5.4, 0.2]];
/** Les bonshommes de suie s'engouffrent par la porte, puis s'effondrent en cendre quand l'Homme rapetisse. */
const Bonshommes: React.FC<{t: number; n?: number}> = ({t, n = BON.length}) => (
	<>{BON.slice(0, n).map(([x, z, ry], i) => {
		const t0 = T_BOOM + 0.1 + i * 0.09, u = lis(k01(t, t0, t0 + 0.8));
		if (t < t0) return null;
		const f0 = T_FALL + i * 0.07, fall = lis(k01(t, f0, f0 + 0.4));
		const px = mx(3.4, x, u), pz = mx(9.6, z, u);
		return <group key={i}>
			<group position={[px, 0, pz]} scale={[1 + 0.35 * fall, 1 - 0.9 * fall, 1 + 0.35 * fall]}>
				<BonhommeSuie {...bonhommeSuie(i + 1)} p={[0, 0, 0]} ry={rad(ry * 40 + 200)} t={t + i} bras={0.3 + 0.5 * (1 - fall)} penche={6} />
			</group>
			{fall > 0.55 && <Cendre p={[px, 0, pz]} s={fall} />}
		</group>;
	})}</>
);
/** Fond lumineux derrière l'Homme de suie : boîtes ouvertes dont le fond rayonne, halos or (il se découpe en silhouette noire). */
const BG: V3[] = [[0.2, 1.2, 8.3], [1.6, 3.0, 8.4], [3.2, 0.8, 8.1], [4.8, 2.6, 8.4], [5.9, 1.0, 7.8], [-0.6, 3.6, 8.4], [2.6, 5.6, 8.5], [4.4, 4.9, 8.5], [1.2, 5.2, 8.5]];
const FondBoites: React.FC<{t: number}> = ({t}) => (
	<>{BG.map((q, i) => <BoiteInc key={i} p={q} yaw={200 + 10 * (i % 3)} tilt={52} ouvert={1} ruban={(["vert", "bleu", "or"] as const)[i % 3]} s={1.1} fondLumiere={1} lumiere={0} t={t} />)}
		<Sprites forme="doux" melange="additif" items={BG.map((q) => ({p: [q[0], q[1] + 0.5, q[2] - 0.4] as V3, w: 6, h: 6, c: [1.9, 1.3, 0.45] as [number, number, number], a: 0.55}))} t={t} emissif={1.1} />
		<pointLight position={[2.6, 3.4, 8.6]} color="#ffc060" intensity={70} distance={9} decay={2} /></>
);
/** La porte arrachée qui vole vers l'intérieur et retombe à plat. */
const PorteVole: React.FC<{t: number}> = ({t}) => {
	const u = t - T_BOOM; if (u < 0) return null;
	const k = Math.min(1, u / 0.75), r = lis(k);
	return (
		<group position={[3.4 + 2.0 * k, 2.1 * (1 - k) * (1 - k) + 1.2 * Math.sin(Math.PI * Math.min(1, k * 1.15)) * (1 - k) + 0.12, 9 - 5.0 * k]} rotation={[-1.45 * r, 0.5 * r, 0.25 * r]}>
			<mesh castShadow><boxGeometry args={[2.2, 4.2, 0.16]} /><meshStandardMaterial color="#6a4528" roughness={0.85} /></mesh>
			<mesh position={[0, 1.2, 0.1]}><boxGeometry args={[2.0, 0.1, 0.04]} /><meshStandardMaterial color="#2a2a32" roughness={0.5} metalness={0.6} /></mesh>
			<mesh position={[0, -1.2, 0.1]}><boxGeometry args={[2.0, 0.1, 0.04]} /><meshStandardMaterial color="#2a2a32" roughness={0.5} metalness={0.6} /></mesh>
		</group>
	);
};
/** Nuage de suie noire qui jaillit de l'encadrement de la porte (u = s depuis l'explosion). */
const NuageSuie: React.FC<{t: number}> = ({t}) => {
	const u = t - T_BOOM; if (u < 0 || u > 2.2) return null;
	const R = React.useMemo(() => {const r = alea(361); return Array.from({length: 150}, () => r());}, []);
	const it: Spr[] = [];
	for (let i = 0; i < 44; i++) {
		const e = Math.min(1, u * (0.9 + R[i] * 0.8)), sz = (0.9 + 2.6 * R[i + 40]) * (0.4 + e);
		it.push({p: [3.4 + (R[i + 80] - 0.5) * 3.4 * (0.4 + e), 0.4 + R[i + 120 - 80] * 4.2 * (0.3 + e * 0.7), 8.8 - e * 4.5 * R[i + 100]], w: sz, h: sz * 0.85, rot: i + t * 0.4, c: [0.03, 0.028, 0.032], a: Math.min(1, u * 8) * Math.max(0, 1 - u / 2.1) * 0.9, q: 0, g: i * 0.3});
	}
	return <Sprites forme="fumee" melange="alpha" items={it} t={t} />;
};
const AMANDE = (() => {const sh = new THREE.Shape(); sh.moveTo(-1, -0.05); sh.quadraticCurveTo(-0.2, 0.75, 1, 0.42); sh.quadraticCurveTo(0.2, -0.62, -1, -0.05); return new THREE.ShapeGeometry(sh, 12);})();
/** Porte entrebâillée (vue de l'intérieur) : un mince filet noir le long du chambranle, deux yeux de braise en amande dedans. */
const FenteBraises: React.FC<{t: number; k: number}> = ({t, k}) => {
	const f = k * (0.92 + 0.08 * S3(t * 13));
	return (
		<group position={[4.3, 3.1, 8.82]}>
			<mesh><planeGeometry args={[0.34, 2.9]} /><meshBasicMaterial color="#000000" side={THREE.DoubleSide} /></mesh>
			<mesh position={[-0.2, 0, 0.004]}><planeGeometry args={[0.04, 2.9]} /><meshBasicMaterial color={[1.3, 0.5, 0.12]} toneMapped={false} side={THREE.DoubleSide} /></mesh>
			{[-1, 1].map((s) => <group key={s} position={[s * 0.075, 0.5, -0.02]} scale={[s * 0.07, 0.06, 1]}>
				<mesh geometry={AMANDE}><meshBasicMaterial color={[3.4 * f, 1.0 * f, 0.15 * f]} toneMapped={false} side={THREE.DoubleSide} /></mesh>
				<mesh geometry={AMANDE} position={[0.05, 0.1, -0.003]} scale={[0.55, 0.45, 1]}><meshBasicMaterial color={[4 * f, 3 * f, 1 * f]} toneMapped={false} side={THREE.DoubleSide} /></mesh>
			</group>)}
			<pointLight position={[0, 0.5, -0.7]} color="#ff7a20" intensity={5 * f} distance={4} decay={2} />
		</group>
	);
};
/** Fumée noire épaisse au ras du sol qui passe sous la porte (z0) et rampe vers la caméra (−z) sur `long` ; `k` 0…1. */
const FumeeSol: React.FC<{t: number; k: number; x: number; z0: number; larg: number; long: number}> = ({t, k, x, z0, larg, long}) => (
	<group>{Array.from({length: 34}, (_, i) => {
		const r1 = (Math.sin(i * 12.9898) * 43758.5453) % 1, r2 = (Math.sin(i * 78.233) * 12345.6789) % 1, u = ((i / 34) * 0.6 + 0.4 * Math.abs(r1)), adv = Math.min(1, k * 1.15 - 0.15 + 0.2 * Math.abs(r2)) * long * u;
		const sz = 0.35 + 0.5 * u + 0.1 * S3(t * 2 + i);
		return adv > 0.05 ? <mesh key={i} position={[x + r2 * larg + 0.12 * S3(t * 1.7 + i), 0.14 + 0.28 * Math.abs(r1) + 0.04 * S3(t * 3 + i), z0 - adv]} scale={[sz * 1.3, sz * 0.7, sz]}><sphereGeometry args={[1, 10, 8]} /><meshBasicMaterial color="#070608" transparent opacity={0.92} depthWrite={false} /></mesh> : null;
	})}</group>
);

/** Crayon (jaune, mine grise) : `p` = pointe, incliné vers la main. */
const Crayon: React.FC<{p: V3; ry?: number}> = ({p, ry = 0}) => (
	<group position={p} rotation={[0, rad(ry), 0]}><group rotation={[rad(-62), 0, 0]}>
		<mesh position={[0, 0.0, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.05, 0.16, 6]} /><meshStandardMaterial color="#2a2a30" roughness={0.6} /></mesh>
		<mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.05, 0.05, 0.84, 6]} /><meshStandardMaterial color="#e8b830" roughness={0.6} /></mesh>
	</group></group>
);
/** Banc de la place (siège à 1,95 : les pieds d'un personnage assis touchent le sol), neige dessus. */
const Banc: React.FC<{p: V3; ry?: number}> = ({p, ry = 0}) => (
	<group position={p} rotation={[0, rad(ry), 0]}>
		<mesh position={[0, 1.85, 0]} castShadow receiveShadow><boxGeometry args={[3.2, 0.2, 1.1]} /><meshStandardMaterial color="#6a4a30" roughness={0.9} /></mesh>
		<mesh position={[0, 2.97, -0.5]} castShadow><boxGeometry args={[3.2, 1.5, 0.14]} /><meshStandardMaterial color="#5a3e28" roughness={0.9} /></mesh>
		{[-1.4, 1.4].map((x) => <mesh key={x} position={[x, 0.9, 0]} castShadow><boxGeometry args={[0.2, 1.8, 0.9]} /><meshStandardMaterial color="#2a2a30" roughness={0.6} metalness={0.5} /></mesh>)}
		<mesh position={[0, 1.97, 0]}><boxGeometry args={[3.0, 0.05, 0.95]} /><meshStandardMaterial color="#f2f6fc" roughness={0.95} /></mesh>
	</group>
);
/** Tasse fumante tenue à la main. */
const Tasse: React.FC<{p: V3; t: number}> = ({p, t}) => {
	const v: Spr[] = [];
	for (let i = 0; i < 8; i++) {const a = (t * 0.7 + i / 8) % 1; v.push({p: [p[0] + 0.05 * Math.sin(t * 3 + i), p[1] + 0.3 + a * 1.1, p[2]], w: 0.18 + 0.4 * a, h: 0.18 + 0.4 * a, c: [0.95, 0.95, 0.97], a: 0.5 * (1 - a), rot: i, q: 0, g: i * 0.2});}
	return <group><mesh position={[p[0], p[1] + 0.1, p[2]]} castShadow><cylinderGeometry args={[0.22, 0.17, 0.4, 10]} /><meshStandardMaterial color="#e8e0d0" roughness={0.6} /></mesh><Sprites forme="fumee" melange="alpha" items={v} t={t} /></group>;
};

// ---------------------------------------------------------------- l'envol : boîtes dans l'atelier (vers l'oculus) puis dans la ville (vers les cheminées)
const GEO_BOITE = new THREE.BoxGeometry(1.1, 0.8, 0.9);
const MAT_BOITE = new THREE.MeshStandardMaterial({color: "#8a2a34", emissive: new THREE.Color("#ff9a30"), emissiveIntensity: 0.9, roughness: 0.5});
const T_ENV = M(18, "Toutes") - 0.05;
const ENV_R = (() => {const r = alea(3636); return Array.from({length: 600}, () => r());})();
const bez = (a: V3, c: V3, b: V3, u: number): V3 => [(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1], (1 - u) * (1 - u) * a[2] + 2 * u * (1 - u) * c[2] + u * u * b[2]];
const EnvolDedans: React.FC<{t: number; n?: number}> = ({t, n = 260}) => {
	const items: {p: V3; s: number; ry: number; rx: number}[] = [], lueurs: Spr[] = [], age = t - T_ENV;
	for (let i = 0; i < n; i++) {
		const side = i % 3, y0 = 1.2 + ENV_R[i] * 8.2, r2 = ENV_R[i + 300], de = ENV_R[i + 100] * 1.0, dur = 0.9 + ENV_R[i + 200] * 0.5;
		const a: V3 = side === 0 ? [-7.2, y0, -7 + r2 * 14] : side === 1 ? [7.2, y0, -7 + r2 * 14] : [-6 + r2 * 12, y0, -8.2];
		const u = (age - de) / dur;
		if (u < 0 || u > 1.3) continue;
		const c: V3 = [a[0] * 0.25, a[1] + 3.5 + ENV_R[i + 400] * 2, a[2] * 0.2 + 0.5], b: V3 = [0, 8.2, -13];
		const uu = lis(Math.min(1, u * 0.85)) * 0.5 + Math.min(1, u) * 0.5, p = bez(a, c, b, Math.min(1, uu));
		items.push({p, s: 0.42 + ENV_R[i + 500] * 0.2, ry: u * 7 + i, rx: u * 9});
		lueurs.push({p, w: 1.3, h: 1.3, c: [1.8, 1.2, 0.4], a: 0.3 * Math.min(1, u * 4) * (1 - Math.max(0, u - 0.9) * 3)});
	}
	return <><Inst geo={GEO_BOITE} mat={MAT_BOITE} items={items} ombre={false} /><Sprites forme="doux" melange="additif" items={lueurs} t={t} emissif={1.1} /></>;
};
/** Ville : à partir de `T_ENV + 0,5`, des boîtes sortent du cadran, montent, puis retombent dans chaque cheminée en traînant de l'or. */
const T_VILLE0 = T_ENV + 0.8;
const EnvolVille = (tops: V3[], t: number): React.ReactNode => {
	const items: {p: V3; s: number; ry: number; rx: number}[] = [], lueurs: Spr[] = [], age = t - T_VILLE0, D: V3 = [13, 23, -34.2];
	const N = Math.min(tops.length, 150);
	for (let i = 0; i < N; i++) {
		const top = tops[(i * 7) % tops.length], de = ENV_R[i] * 0.8, dur = 1.0 + ENV_R[i + 150] * 0.4, u = (age - de) / dur;
		if (u > 1.02) lueurs.push({p: [top[0], top[1] + 1.0, top[2]], w: 4.5, h: 4.5, c: [2.0, 1.4, 0.4], a: Math.min(1, (u - 1.02) * 4) * 0.8});
		if (u < 0 || u > 1.02) continue;
		const mid: V3 = [(D[0] + top[0]) / 2 + (ENV_R[i + 300] - 0.5) * 30, 26 + ENV_R[i + 450] * 16, (D[2] + top[2]) / 2 + 12];
		for (let j = 0; j < 4; j++) {
			const uj = Math.max(0, u - j * 0.035), pj = bez(D, mid, [top[0], top[1] + 0.8, top[2]], lis(Math.min(1, uj)));
			if (j === 0) items.push({p: pj, s: 1.6, ry: u * 9 + i, rx: u * 6});
			lueurs.push({p: pj, w: (j === 0 ? 6.5 : 4.6 - 0.9 * j), h: (j === 0 ? 6.5 : 4.6 - 0.9 * j), c: [2.2, 1.5, 0.45], a: Math.min(1, u * 6) * (1 - 0.22 * j) * (u > 0.97 ? 0 : 1)});
		}
	}
	return <><Inst geo={GEO_BOITE} mat={MAT_BOITE} items={items} ombre={false} /><Sprites forme="doux" melange="additif" items={lueurs} t={t} emissif={1.2} /></>;
};

// ---------------------------------------------------------------- combat : Gaspard lance, fils de pouvoir, pluie de fils
const POUVOIR_NOM: Record<string, string> = {vert: "#58e08a", bleu: "#6fb8ff", or: "#ffd93b"};
const TH = [M(10, "lançait") - 0.05, M(10, "boîtes") - 0.12, M(10, "vides") + 0.1];
const T_VOL = 0.38;
/** Gaspard (bras droit : balancier arrière, lancer, retour) ; lancers aux instants de `TH`. */
const gasp = (t: number, o: Partial<PjP> = {}): PjP => {
	let ang = 20, tal = 0;
	for (const th of TH) {
		const u = t - th;
		if (u > -0.4 && u < 0.5) {
			if (u < -0.12) {ang = mx(20, -55, lis(k01(u, -0.4, -0.12))); tal = -6 * lis(k01(u, -0.4, -0.12));}
			else if (u < 0.06) {ang = mx(-55, 112, lis(k01(u, -0.12, 0.06))); tal = mx(-6, 12, lis(k01(u, -0.12, 0.06)));}
			else {ang = mx(112, 30, lis(k01(u, 0.06, 0.45))); tal = mx(12, 0, lis(k01(u, 0.06, 0.45)));}
		}
	}
	return {nom: "Ga", tn: GASPARD, t, p: GAS_C, lacet: 145, expr: "determine", a: poser({brasD: [ang, 8, 10, 0, 0], brasG: [20, 20, 40], taille: [tal, 0, 0]}), humeur: "tendu", vif: 0.5, parties: VIF.corps, ...o};
};
const GasSpr: React.FC<{t: number}> = ({t}) => <Pj {...gasp(t)} />;
const RUBANS_LANCES = ["vert", "bleu", "or"] as const;
/** Les boîtes vides que Gaspard prend sur l'étagère, lance en arc vers Sam. */
const BoitesLancees: React.FC<{t: number}> = ({t}) => (
	<>{TH.map((th, i) => {
		if (t < th - 0.5 || t > th + T_VOL) return null;
		const h0 = mainDe(gasp(th - 0.04), -1), A: V3 = [h0[0] + 0.3, h0[1] + 0.25, h0[2] + 0.05];
		let p: V3, spin = 0;
		if (t < th) {const h = mainDe(gasp(t), -1), g = lis(k01(t, th - 0.5, th - 0.3)); p = [mx(-7.6, h[0] + 0.3, g), mx(3.6, h[1] + 0.25, g), mx(5.2, h[2] + 0.05, g)];}
		else {const u = k01(t, th, th + T_VOL), B = boiteSam(th + T_VOL); p = [mx(A[0], B[0], u), mx(A[1], B[1] + 0.4, u) + 1.5 * Math.sin(Math.PI * u), mx(A[2], B[2], u)]; spin = 560 * u;}
		return <BoiteInc key={i} p={p} yaw={90} spin={spin} ouvert={0.5} t={t} ruban={RUBANS_LANCES[i]} s={0.8} />;
	})}</>
);
/** Le manteau de l'Homme de suie, côté face (là d'où sortent les fils de pouvoir). */
const pitSuie = (t: number): V3 => {const p = SUIE_C(t), s = tailleSuie(t), n = fwd(SUIE_LAC); return [p[0] + n[0] * 0.9 * s / 1.6, 3.15 * s, p[2] + n[2] * 0.9 * s / 1.6];};
/** L'ouverture de la boîte de Sam (basculée vers l'Homme de suie). */
const creuxBoite = (t: number): V3 => {const b = boiteSam(t), n = fwd(LAC_SAM_C); return [b[0] + n[0] * 0.55, b[1] + 0.62, b[2] + n[2] * 0.55];};
/** Fils colorés qui quittent le manteau pour des boîtes ouvertes qui flottent autour de Sam (plan large, 11c). */
const FLOT: V3[] = Array.from({length: 10}, (_, i) => {const th = rad2(42 - 100 + i * 22), r = 2.4 + 0.5 * (i % 3); return [SAM_C[0] + Math.sin(th) * r, 1.6 + ((i * 0.9) % 4.0), SAM_C[2] + Math.cos(th) * r] as V3;});
const COUL_FLOT = ["vert", "bleu", "bleu", "or", "vert", "or", "bleu", "vert", "or", "bleu"] as const;
const PluieFils: React.FC<{t: number; d: number}> = ({t, d}) => (
	<>{FLOT.map((q, i) => {
		const bob = 0.12 * S3(t * 2 + i), p: V3 = [q[0], q[1] + bob, q[2]], k = lis(k01(d, 0.05 + i * 0.07, 0.55 + i * 0.07)), fin = lis(k01(d, 0.35 + i * 0.07, 0.95 + i * 0.07));
		return <React.Fragment key={i}>
			<BoiteInc p={p} yaw={LAC_SAM_C + (i % 2 ? 20 : -20)} tilt={55} ouvert={1} t={t} ruban={COUL_FLOT[i]} s={0.7} />
			<FilPouvoir de={pitSuie(t)} vers={[p[0] + 0.35, p[1] + 0.5, p[2] + 0.3]} k={k} fin={fin} t={t} couleur={COUL_FLOT[i]} arc={0.6 + (i % 3) * 0.5} largeur={0.8} lumiere={0} graine={i + 3} />
		</React.Fragment>;
	})}</>
);

// ---------------------------------------------------------------- remplissage : le bocal qu'on ouvre ; Sam à genoux
/** Bocal dont on dévisse le couvercle (`k` 0…0,45 : il monte en tournant et disparaît), puis qu'on penche (0,45…1) ; sans couvercle ensuite. */
const BocalOuvert: React.FC<{p: V3; t: number; k: number; etoile?: boolean}> = ({p, t, k, etoile = true}) => {
	const verre = React.useMemo(() => new THREE.MeshStandardMaterial({color: "#d8ecff", roughness: 0.05, metalness: 0.4, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide}), []);
	const bord = React.useMemo(() => new THREE.MeshStandardMaterial({color: "#e8f4ff", roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.55, depthWrite: false}), []);
	const u1 = lis(k01(k, 0, 0.45)), u2 = lis(k01(k, 0.45, 1)), s = 1.0;
	return (
		<group position={p} scale={s}>
			<group position={[0, 0.45, 0]} rotation={[-rad(105) * u2, 0, 0]}><group position={[0, -0.45, 0]}>
				{etoile && <EtoilePia p={[0, 0.42, 0]} t={t} s={0.16} lumiere={2} flotte={0} />}
				<mesh material={verre} position={[0, 0.44, 0]} renderOrder={9}><cylinderGeometry args={[0.42, 0.44, 0.88, 28, 1, true]} /></mesh>
				<mesh material={verre} position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={9}><circleGeometry args={[0.44, 28]} /></mesh>
				<mesh material={bord} position={[0, 0.9, 0]} rotation={[Math.PI / 2, 0, 0]} renderOrder={9}><torusGeometry args={[0.37, 0.035, 6, 28]} /></mesh>
				<mesh material={bord} position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]} renderOrder={9}><torusGeometry args={[0.43, 0.025, 6, 28]} /></mesh>
				{u1 < 0.98 && <group position={[0.5 * u1, 0.98 + 0.9 * u1, 0]} rotation={[0, u1 * 12, 0.4 * u1]} scale={1 - lis(k01(u1, 0.7, 1))}>
					<mesh castShadow><cylinderGeometry args={[0.4, 0.4, 0.14, 28]} /><meshStandardMaterial color="#9aa0a8" roughness={0.35} metalness={0.8} /></mesh>
				</group>}
			</group></group>
		</group>
	);
};
const SK: V3 = [0.9, 0, 5.0], LAC_SK = 38, T_K0 = M(16, "Avec") - 0.02;
const samAgenoux = (t: number): PjP => ({nom: "Sa", tn: SAM_NU, t, p: SK, lacet: LAC_SK, expr: "calme", a: poser({...tombeGenoux(Math.max(0, t - T_K0)), brasD: [58, -10, 40, 12, 10, 0], brasG: [58, -10, 40, 12, 10, 0], cou: [4, 0, 0]}), humeur: "calme", vif: 0.3, parties: VIF.souffle});
const etiqPos = (p: V3, ry: number): V3 => {const n = fwd(ry); return [p[0] + n[0] * 0.66, p[1] + 0.3, p[2] + n[2] * 0.66];};
const BR_RUB_V = (t: number): Angles4 => poser({...pose("aGenoux", t), ...BRAS_RUBAN, brasD: [10, 6, 24, 10, 8]});
/** Caméra sur une main (`cote` 1 = gauche, celle du ruban) : azimut `az` (degrés), distance `d`, hauteur relative `haut`. */
const camMain = (s: PjP, az: number, d: number, haut = 0.3, cote: 1 | -1 = 1): {de: V3; vers: V3} => {
	const pv = propsVif(specProps({...s, vif: 0})), r = new THREE.Vector3(0, 0.4, 0).applyMatrix4(repereMain4(pv, cote)), a = rad(az);
	return {de: [r.x + Math.sin(a) * d, r.y + haut * d, r.z + Math.cos(a) * d], vers: [r.x, r.y, r.z]};
};

// ---------------------------------------------------------------- lumières propres aux plans, paramètres de lieu
const lpA = (extra: Record<string, unknown> = {}) => (t: number): Record<string, unknown> => ({heure: heureA(t), lettre: true, ...extra});
const lpS = (extra: Record<string, unknown> = {}) => (_t: number): Record<string, unknown> => ({heure: 21, suie: 0, foule: 30, ...extra});
const lpM = (extra: Record<string, unknown> = {}) => (_t: number): Record<string, unknown> => ({matin: true, heure: 8, suie: 0, guirlandes: false, foule: 0, ...extra});
const EM = (extra: Ecl = {}): Ecl => ({...ECL_CV.matin, forcePerso: 1.3, ...extra} as Ecl);
const EN = (extra: Ecl = {}): Ecl => ({...ECL_CV.minuit, forcePerso: 1.4, ...extra} as Ecl);
/** Plan de buste : la largeur `w` (unités) remplit l'image à la distance `d` (fov calculé). */
const bust = (c: V3, az: number, d: number, w = 3.2, o: {flou?: number; pas?: number; dy?: number; tourne?: number; vy?: number} = {}) => gros(c, az, d, {fov: fw(d, w), flou: 3, pas: 0.6, dy: 0.1, tourne: -4, ...o});
/** Caméra qui suit la boîte de Sam (décalage monde `off` depuis le fond de la boîte, regard au-dessus du fond). */
const camBoite = (spec: (t: number) => PjP, off: V3, haut = 0.4, s = 0.8) => (t: number) => {const b = posBoite(propsVif(specProps({...spec(t), vif: 0})), s).p; return {de: [b[0] + off[0], b[1] + off[1], b[2] + off[2]] as V3, vers: [b[0], b[1] + haut, b[2]] as V3};};
const T_B1 = M(0, "dix") - 0.12;
// v5 : instants de la ligne 0 (coupe au début d'un mot)
const SZ0 = -21;
const T_0B = M(0, "un") - 0.1, T_0C = M(0, "L'Homme") - 0.15, T_0D = M(0, "Il") - 0.08, T_0E = M(0, "ma") - 0.1, T_0F = M(0, "Et") - 0.06, T_0G = M(0, "Il", 0, 2) - 0.06;
const NOM = "Pour Anselme";
const nomEcrit = (t: number) => NOM.slice(0, Math.round(NOM.length * lis(k01(t, M(16, "Une") + 0.35, M(16, "Avec") + 0.55))));
const G5: V3 = [-3.2, 0, 2.6];

/** v5 : grosses lumières volées reconnaissables (étoiles or, flocons bleus, flammes) dans le manteau ouvert ; `eteintes` 0…1, `or` 0…1 = lumière or qui s'ajoute (le vol). Repère `extraBuste`. */
const GROS_ECLATS: {x: number; y: number; f: "etoile" | "flamme"; c: [number, number, number]; s: number; seuil: number}[] = Array.from({length: 14}, (_, i) => {
	const r = alea(500 + i); const k = i % 3;
	return {x: (r() - 0.5) * 1.5, y: 0.3 + r() * 1.5, f: k === 2 ? "flamme" : "etoile", c: k === 0 ? [2.0, 1.5, 0.4] : k === 1 ? [0.5, 1.2, 2.4] : [2.2, 0.8, 0.2], s: 0.26 + 0.12 * r(), seuil: r()};
});
const GrosEclats: React.FC<{t: number; eteintes?: number; or?: number}> = ({t, eteintes = 0, or = 0}) => {
	const it: Spr[] = [], lu: Spr[] = [];
	GROS_ECLATS.forEach((e, i) => {
		const m = e.seuil - eteintes; if (m < 0) return;
		const v = m < 0.05 ? 0.4 + 0.6 * Math.abs(S3(t * 23 + i)) : 0.85 + 0.15 * S3(t * 3 + i);
		it.push({p: [e.x, e.y, 0.6], w: e.s, h: e.s, c: e.c, a: v, rot: (i % 2 ? 1 : -1) * t * 0.5 + i, q: 0.5, g: i});
		lu.push({p: [e.x, e.y, 0.62], w: e.s * 3, h: e.s * 3, c: e.c, a: 0.3 * v});
	});
	for (let j = 0; j < 8; j++) {const x = -0.7 + 0.2 * j, y = 0.5 + 1.1 * ((j * 0.37) % 1), a = or * (0.7 + 0.3 * S3(t * 9 + j)); if (or > 0.01) {it.push({p: [x, y, 0.6], w: 0.5, h: 0.5, c: [2.6, 2.0, 0.5], a, rot: t + j, q: 0.5, g: j + 30}); lu.push({p: [x, y, 0.62], w: 1.1, h: 1.1, c: [2.4, 1.7, 0.4], a: 0.45 * a});}}
	return <><Sprites forme="etoile" items={it.filter((_, i) => i < 99)} t={t} emissif={1.9} /><Sprites forme="doux" melange="additif" items={lu} t={t} emissif={1.3} />
		{or > 0.01 && <pointLight position={[0, 1.2, 1.6]} color="#ffc860" intensity={14 * or} distance={7} decay={2} />}</>;
};
/** L'Homme de suie de la ligne 0 : manteau grand ouvert, lumières reconnaissables, fumée du chapeau réglable (`fumee` 0 = coupée). */
const suieVol = (t: number, o: {eteintes?: number; fumee?: number; yeux?: number; or?: number; ferme?: boolean} = {}): Tenue4 => {
	const b = anselmeSuie(t, {ouvert: 0, yeux: o.yeux ?? 1, fumee: o.fumee ?? 1});
	if (o.ferme) return {...b, taille: 1.6};
	return {...b, taille: 1.6, extraBuste: <><ManteauOuvert t={t} ouvert={1.3} eteintes={o.eteintes ?? 0} n={170} lumiere={6} /><GrosEclats t={t} eteintes={o.eteintes ?? 0} or={o.or ?? 0} /></>};
};
const spSuie = (t: number, p: V3, lacet: number, a: Angles4, o: Parameters<typeof suieVol>[1] & {qui?: string} = {}): PjP => ({nom: "Su", tn: suieVol(t, o), t, p, lacet, a, humeur: "tendu", vif: 0.25, parties: VIF.souffle, ampl: 0.2, qui: o.qui});
/** v5 : fil de pouvoir or épais et très lumineux (cœur blanc, halo or, particules qui filent vers B) de A à B ; `k` 0…1 = la tête du fil, `fin` 0…1 = la queue ; `w` = largeur (unités). */
const FilOr: React.FC<{A: V3; B: V3; k: number; fin?: number; t: number; w?: number}> = ({A, B, k, fin = 0, t, w = 0.7}) => {
	if (k <= 0.01) return null;
	const N = 34, core: Spr[] = [], halo: Spr[] = [], part: Spr[] = [];
	const pt = (u: number, o = 0): V3 => [mx(A[0], B[0], u), mx(A[1], B[1], u) + o + 0.1 * S3(u * 12 - t * 9) * Math.sin(Math.PI * u), mx(A[2], B[2], u)];
	for (let i = 0; i <= N; i++) {
		const u = fin + (k - fin) * (i / N); if (k <= fin) break;
		const e = 1 - 0.25 * (i / N), p = pt(u);
		core.push({p, w: w * 0.62 * e, h: w * 0.62 * e, c: [3.4, 3.0, 2.3], a: 1});
		halo.push({p, w: w * 1.9 * e, h: w * 1.9 * e, c: [2.4, 1.45, 0.35], a: 0.6});
	}
	for (let i = 0; i < 26; i++) {const u = fin + (k - fin) * (((i / 26) + t * 1.4) % 1); part.push({p: pt(u, 0.18 * S3(i * 3.1 + t * 7)), w: 0.13, h: 0.13, c: [3.2, 2.4, 0.8], a: 1});}
	return <><Sprites forme="doux" melange="additif" items={halo} t={t} emissif={1.5} /><Sprites forme="doux" melange="additif" items={core} t={t} emissif={2.2} /><Sprites forme="braise" items={part} t={t} emissif={2.4} />
		<pointLight position={[(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + 0.3, (A[2] + B[2]) / 2 + 1.5]} color="#ffc860" intensity={26 * Math.min(1, k)} distance={9} decay={2} /></>;
};
const dirU = (de: V3, vers: V3) => Math.atan2(vers[0] - de[0], vers[2] - de[2]);
void dirU;

const PLANS_RAW: PlanCV[] = [
	// ======================================== accroche (ligne 0, v5 : intro claire pour qui n'a pas vu les parties 1 et 2)
	// 0a la place à minuit moins dix, l'Homme de suie devant le cadran ; 0b un ado ouvre sa boîte (glace) ; 0c l'Homme aspire une lueur ; 0d l'étoile dans le bocal ;
	// 0e Pia ; 0f l'Homme, les lumières volées s'éteignent ; 0g le dos du cadran puis 0h Sam, la boîte vide
	{n: "0a", t: 0, lieu: "cvPlace", vue: {de: [16.2, 1.0, -5.5], vers: [14.4, 13.2, -32], a: [15.0, 0.7, -8], aVers: [14.0, 12.6, -32], fov: 64, flou: 0}, sujet: [13, 7.4, SZ0], rayon: 6, ecl: EC({forcePerso: 1.7}), lp: (_t) => ({heure: 23.833, suie: 1, foule: 0}), st: 1350,
		jeu: ({t}) => <><Pj {...spSuie(t, [13, 0, SZ0], 0, poser({brasD: [78 + 4 * S3(t * 2.1), 84, 20], brasG: [78 + 4 * S3(t * 1.7 + 1), 84, 20], taille: [-3, 0, 0]}), {fumee: 0})} />
			<pointLight position={[13, 7.8, SZ0 + 2.4]} color="#ff8a3a" intensity={52} distance={9} decay={2} /></>},
	{n: "0b", t: T_0B, lieu: "cvPlace", vue: gros([-1.6, 4.5, 13.2], 38, 9.8, {fov: 40, flou: 2, pas: 1.4, dy: 0.9, tourne: -9}), sujet: [-1.6, 4.5, 13.2], rayon: 3.6, ecl: EC({forcePerso: 1.8}), lp: (_t) => ({heure: 23.833, suie: 0, foule: 0}), st: 1350,
		jeu: ({t, d}) => {const o = lis(k01(t, T_0B + 0.08, T_0B + 0.7)), g = lis(k01(t, M(0, "pouvoir") - 0.1, M(0, "pouvoir") + 0.35));
			const base = adoCeremonie(1, "bleu"), gl = <GlacePouvoir p={[0, -0.5, 0.3]} t={t} k={g} s={0.8} lumiere={3} />;
			return <Pj nom="Ad1" tn={{...base, extraMainD: g > 0.01 ? gl : undefined, extraMainG: g > 0.01 ? gl : undefined}} t={t} p={[-1.6, 0, 13.2]} lacet={38} expr={t < M(0, "Noël") ? "determine" : g < 0.3 ? "surpris" : "joie"} a={poser({...PORTE_BOITE, cou: [-4 - 6 * o, 0, 0]})}
				boite={{ruban: "bleu", ouvert: o, s: 0.8, fondLumiere: 0.55 * o, rx: 26}} humeur="attentif" vif={0.6} parties={VIF.haut} fx={() => <pointLight position={[-1.6, 3.6, 15.2]} color="#7ab0ff" intensity={5 * o} distance={5} decay={2} />} />;}},
	{n: "0c", t: T_0C, lieu: "cvPlace", vue: bust([-11.6, 4.4, 22.0], 0, 15.5, 11.7, {flou: 1.0, pas: 0.9, dy: -0.8, tourne: -4}), sujet: [-13.0, 4.8, 22.0], rayon: 6.4, ecl: EC({forcePerso: 2.0}), lp: (_t) => ({heure: 23.833, suie: 0.3, foule: 0}), st: 1350,
		jeu: ({t}) => {const lever = lis(k01(t, T_0C + 0.2, 3.0)), k = lis(k01(t, 3.0, 3.5)), fin = lis(k01(t, 4.2, 4.45)), u = Math.max(0, t - M(0, "vole")), c = lis(k01(u, 0, 0.4)), or = lis(k01(t, 3.45, 3.95));
			const bras = (l: number): Angles4 => poser({brasG: [mx(12, 58, l), mx(10, 6, l), 6, 4, 0], brasD: [8 + 3 * S3(t * 1.7), 10, 20], taille: [3, 0, 0]});
			const SP: V3 = [-15.4, 0, 22.0], sS = spSuie(t, SP, 62, bras(lever), {or}), h = mainDe(sS, 1), hF = mainDe(spSuie(1, SP, 62, bras(1), {}), 1);
			const PX = hF[0] + 4.5, PZ = hF[2] + 0.2, PL = -70;
			const P: PjP = {nom: "Pa", tn: FIG[3], t, p: [PX, 0, PZ], lacet: PL, expr: u > 0 ? "douleur" : t > 3.0 ? "surpris" : "sourire", a: poser({brasD: [18 + 20 * c, 14, 30], brasG: [18 + 20 * c, 14, 30], taille: [-6 * k + 16 * c, 0, 0], cou: [10 * c, 0, 0], jambeD: [-36 * c - 16 * Math.max(0, c - 0.99), 98 * c, -14 * c, 6], jambeG: [-36 * c, 98 * c, -14 * c, 6]}), humeur: u > 0 ? "tendu" : "joyeux", vif: 0.5, parties: VIF.souffle};
			return <><Pj {...sS} /><Pj {...P} />
				<pointLight position={[PX + 1.5, 6.4, PZ + 4.5]} color="#ffd8a0" intensity={18} distance={10} decay={2} />
				<pointLight position={[SP[0] + 2.0, 7.4, SP[2] + 3.6]} color="#ff8a3a" intensity={34} distance={9} decay={2} />
				<FilOr A={[PX - 0.55, 3.9 - 0.7 * c, PZ - 0.05]} B={[h[0], h[1] + 0.05, h[2]]} k={k} fin={fin} t={t} w={1.3} /></>;}},
	{n: "0d", t: T_0D, lieu: "cvAtelier", vue: gros([-1.6, 3.3, 1.7], 38, 6.2, {fov: 34, flou: 2, pas: 0.8, dy: 0.1, tourne: -10}), sujet: null, ecl: EA({forcePerso: 1.0}), lp: lpA({suiePorte: 0.3}), st: 1350,
		jeu: ({t}) => {const tri = (x: number) => 2 * Math.abs(((x % 1) + 1) % 1 - 0.5) * 2 - 1, B = 1.25, ex = 0.25 * tri(t * 1.1), ey = 0.46 + 0.26 * tri(t * 1.7 + 0.2), ez = 0.18 * tri(t * 0.8 + 0.5);
			const cogne = Math.max(0, 1 - Math.abs(Math.abs(ex) - 0.25) * 18) + Math.max(0, 1 - Math.abs(ey - 0.72) * 18);
			return <><Bocal p={BOCAL_B} s={B} t={t} etoile={false} /><EtoilePia p={[BOCAL_B[0] + ex * B, BOCAL_B[1] + ey * B, BOCAL_B[2] + ez * B]} t={t} s={0.32} lumiere={3} flotte={0} force={1.2 + 0.5 * Math.min(1, cogne)} />
				<pointLight position={[BOCAL_B[0] + 0.4, BOCAL_B[1] + 0.9, BOCAL_B[2] + 1.2]} color="#ffd890" intensity={2.5} distance={5} decay={2} /></>;}},
	{n: "0e", t: T_0E, lieu: "cvPlace", vue: gros([3.0, 4.5, 13.0], -22, 11.0, {fov: 34, flou: 4, pas: 2.6, dy: 0.1, tourne: 7}), sujet: [3.0, 4.6, 13.0], rayon: 2.8, ecl: EC({forcePerso: 1.9}), lp: (_t) => ({heure: 23.833, suie: 0, foule: 30}), st: 1350,
		jeu: ({t, d}) => <Pj nom="Pi" tn={PIA} t={t} p={[3.0, 0, 13.0]} lacet={-22 + 6 * S3(t * 0.9)} expr="triste" regard={[0.2 * S3(t * 1.1), -0.12]} a={poser({brasD: [14, 10, 34], brasG: [14, 10, 34], cou: [5 + 3 * S3(t * 1.4), 3 * S3(t * 0.8), 2 * S3(t * 0.6)], taille: [2.5 * S3(t * 1.6), 0, 0]})} humeur="triste" vif={0.9} parties={VIF.debout} />},
	{n: "0f", t: T_0F, lieu: "cvPlace", vue: gros([0, 4.5, 11], 36, 21.0, {flou: 2, pas: 2.0, fov: 42, dy: 0.6, tourne: -8}), sujet: [0, 5.0, 11], rayon: 4.6, ecl: EC({forcePerso: 1.7}), lp: (_t) => ({heure: 23.833, suie: 0.3, foule: 0}), st: 1350,
		jeu: ({t}) => {const e = lis(k01(t, M(0, "pour") - 0.02, M(0, "toujours") + 0.25));
			return <><Pj {...spSuie(t, [0, 0, 11], 14, poser({brasD: [64 + 4 * S3(t * 1.9), 66 - 18 * e, 20], brasG: [64 + 4 * S3(t * 1.5), 66 - 18 * e, 20], taille: [-3, 0, 0]}), {eteintes: e, yeux: 1 - 0.3 * e, fumee: 0.6})} />
				<pointLight position={[2.4, 7.6, 14.2]} color="#ff8a3a" intensity={34} distance={10} decay={2} />
				<pointLight position={[2.2, 3.6, 13.6]} color="#ff9a50" intensity={26} distance={9} decay={2} /></>;}},
	{n: "0g", t: T_0G, lieu: "cvAtelier", vue: {de: [0.3, 4.4, 4.8], vers: [0, 8.0, -8.85], a: [0.2, 4.6, 3.6], aVers: [0, 8.2, -8.85], fov: 46, flou: 0}, sujet: null, ecl: EA({forcePerso: 1.4}), lp: lpA({suiePorte: 0.4}), st: 1350, jeu: () => null},
	{n: "0h", t: T_B1, lieu: "cvAtelier", vue: gros([-3.5, 4.5, 0.5], 14, 7.4, {fov: 38, flou: 3, pas: 0.7, dy: 2.3, tourne: -6}), sujet: [-3.5, 4.5, 0.5], rayon: 2.8, ecl: EA({forcePerso: 1.9}), lp: lpA({suiePorte: 1}), st: 1350,
		jeu: ({t}) => <><Pj {...samA(t, {expr: "triste", boite: PBL(1, {rx: 26, fondGrave: true}), regard: [0.25 * S3(t * 0.9), -0.45], a: poser({...PORTE_BOITE, cou: [6 + 3 * S3(t * 1.3), 4 * S3(t * 0.7), 0], taille: [2 * S3(t * 1.5), 0, 0]}), vif: 0.8})} />
			<mesh position={[-6.1, 1.3, -2.3]} castShadow><boxGeometry args={[1.5, 2.6, 1.5]} /><meshStandardMaterial color="#6a4528" roughness={0.9} /></mesh><Bocal p={[-6.1, 2.6, -2.3]} s={1.1} t={t} /></>},
	// ======================================== l'Homme de suie derrière la porte (ligne 1) : son visage d'abord, puis la fente, puis la boîte
	{n: "1a", t: L(1) - 0.04, lieu: "cvAtelier", vue: gros([4.3, 7.3, 26], 0, 9.6, {fov: 30, flou: 1, pas: 1.6, dy: 0.15, tourne: 7}), sujet: [4.3, 7.2, 26], rayon: 3.4, ecl: EA({forcePerso: 2.0, brume: ["#060403", 6, 45], ciel: "#050302"}), lp: lpA({suiePorte: 0}), st: 1350,
		jeu: ({t}) => {const bl = Math.max(0, 1 - Math.abs(((t - 11.3) % 2.6) - 0.06) / 0.07), yv = (0.8 + 0.5 * en("suie", t)) * (1 - 0.95 * Math.min(1, bl));
			return <><Pj {...spSuie(t, [4.3, 0, 26], 0, poser({brasD: [8, 8, 20], brasG: [8, 8, 20]}), {yeux: yv, qui: "suie", fumee: 0.5, ferme: true})} />
			<pointLight position={[5.4, 7.6, 29.6]} color="#ffb050" intensity={34} distance={9} decay={2} />
			<group position={[4.12 + 0.04 * S3(t * 1.3), 7.2, 28.4]} rotation={[0, 0, rad(4)]}>
				<mesh><planeGeometry args={[0.035, 8]} /><meshBasicMaterial color={[2.6, 1.7, 0.5]} toneMapped={false} transparent opacity={0.95} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
				<mesh position={[0, 0, -0.01]}><planeGeometry args={[0.2, 8]} /><meshBasicMaterial color={[1.1, 0.6, 0.15]} toneMapped={false} transparent opacity={0.16} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh></group></>;}},
	{n: "1b", t: M(1, "Je") - 0.06, lieu: "cvAtelier", vue: {de: [4.3, 3.35, 5.6], vers: [4.3, 3.55, 9], a: [4.3, 3.3, 6.2], aVers: [4.3, 3.55, 9], fov: 22, flou: 1}, sujet: null, ecl: EA({forcePerso: 1.2}), lp: lpA({suiePorte: 0.4}), st: 1350,
		jeu: ({t, d}) => <><FenteBraises t={t} k={1 + 0.15 * lis(k01(d, 0.3, 1.5))} /><FumeeSol t={t} k={1} x={4.3} z0={8.7} larg={0.5} long={3.4} /></>},
	{n: "1c", t: M(1, "remplit") - 0.1, lieu: "cvAtelier", vue: {de: [0, 0, 0], vers: [0, 0, 1], fov: 34, flou: 2}, sujet: null, ecl: EA({forcePerso: 1.5}), lp: lpA({suiePorte: 1}), st: 1350,
		suivi: (t) => {const c = camBoite((q) => samA(q, {boite: PBL(1, {fondGrave: true, rx: 6}), expr: "triste"}), [0.5, 3.4, 1.9], 0.3); return {...c(t), fov: 34, flou: 2};},
		jeu: ({t}) => <Pj {...samA(t, {boite: PBL(1, {fondGrave: true, rx: 6}), expr: "triste", regard: [0, -0.6]})} />},
	// ======================================== remplir (lignes 2-5) : le souvenir de Pia, puis l'étoile
	{n: "2a", t: L(2) - 0.04, lieu: "cvAtelier", vue: bust([0.4, 4.5, 3.1], 195, 7.0, 3.2, {flou: 4, pas: 0.6, tourne: -6}), sujet: [0.4, 4.6, 3.1], rayon: 2.8, ecl: EA({forcePerso: 2.0}), lp: lpA({suiePorte: 1}), st: 1350,
		jeu: ({t, d}) => <><Pj {...samB(t, {expr: d < 0.45 ? "gene" : "joie", a: poser({...BRAS_BANC, brasD: [46, 8, 8, 0, 0], brasG: [46, 8, 8, 0, 0], taille: [1, 0, 0], cou: [-9, 0, 0]})})} /><BoiteInc p={[BOX_B[0] + 1.5, BOX_B[1], BOX_B[2]]} yaw={180} ouvert={1} t={t} fondGrave s={0.66} /><Bocal p={BOCAL_B} s={1.0} t={t} /></>},
	{n: "3a", t: L(3) - 0.04, vue: gros([-3.0, 4.6, 12.4], 14, 10.6, {flou: 5, pas: 1.2, fov: 32, dy: 0.0, tourne: -8}), sujet: [-3.0, 4.6, 12.4], rayon: 2.8, ecl: EC({forcePerso: 1.8}), lp: lpS(), st: 1350,
		jeu: ({t, d}) => {const sg = lis(k01(d, 0.35, 0.8));
			return <Pj nom="Pi" tn={PIA} t={t} p={[-3.0, 0, 12.4]} lacet={14} expr={d < 0.45 ? "sourire" : "joie"} regard={[mx(0.1, 0.95, sg), 0.05]} a={poser({...PORTE_BOITE, brasD: [34 + 16 * Math.max(0, S3(d * 11)) * sg, -16, 52, 12, 10, 0], cou: [0, 0, 7 * sg]})} boite={{ruban: "or", ouvert: 0, s: 0.8}} humeur="joyeux" vif={0.9} parties={VIF.haut} />;}},
	{n: "3b", t: M(3, "À", 0, 2) - 0.05, vue: {de: [0.2, 4.8, 24.2], vers: [0, 4.2, 12.1], a: [0.2, 4.5, 22.6], aVers: [0, 4.1, 12.1], fov: 38, flou: 1.5}, sujet: [0, 4.0, 12.1], rayon: 3.4, ecl: EC({forcePerso: 1.8}), lp: lpS(), st: 1350,
		jeu: ({t}) => <>
			<Pj nom="Pi" tn={PIA} t={t} p={[-1.55, 0, 12.2]} lacet={75} expr="sourire" a={poser({brasD: [64, 6, 8, 0, 0], brasG: [8, 8, 20]})} humeur="joyeux" vif={0.4} parties={VIF.haut} />
			<Pj nom="Sa" tn={SAM_NU} t={t} p={[1.5, 0, 12]} lacet={-75} expr="sourire" a={poser({brasG: [64, 6, 8, 0, 0], brasD: [8, 8, 20, 0, 0], cou: [6, 0, 0]})} humeur="calme" vif={0.4} parties={VIF.haut} /></>},
	{n: "3c", t: M(3, "sous") - 0.05, vue: {de: [0.4, 5.6, 27.5], vers: [0, 6.8, 12], a: [0.3, 5.4, 26.0], aVers: [0, 6.6, 12], fov: 46, flou: 0}, sujet: [0, 4.2, 12], rayon: 4, ecl: EC({forcePerso: 1.7}), lp: lpS(), st: 1350,
		jeu: ({t}) => <>
			<Pj nom="Pi" tn={PIA} t={t} p={[-1.55, 0, 12.2]} lacet={75} expr="sourire" a={poser({brasD: [64, 6, 8, 0, 0], brasG: [8, 8, 20]})} humeur="joyeux" vif={0.4} parties={VIF.haut} />
			<Pj nom="Sa" tn={SAM_NU} t={t} p={[1.5, 0, 12]} lacet={-75} expr="sourire" a={poser({brasG: [64, 6, 8, 0, 0], brasD: [8, 8, 20, 0, 0], cou: [6, 0, 0]})} humeur="calme" vif={0.4} parties={VIF.haut} /></>},
	// ======================================== le fond de la boîte s'allume (ligne 4)
	{n: "4a", t: L(4) - 0.04, lieu: "cvAtelier", vue: {de: [0.2, 6.6, -3.8], vers: [0.4, 3.9, 2.2], a: [0.3, 6.3, -3.0], aVers: [0.4, 3.9, 2.2], fov: 38, flou: 2}, sujet: [0.4, 4.4, 3.1], rayon: 3, ecl: EA({forcePerso: 1.9}), lp: lpA({suiePorte: 1}), st: 1350,
		jeu: ({t, d}) => <><Pj {...samB(t, {expr: d < 0.5 ? "surpris" : "sourire", regard: [0, -0.5]})} />
			<BoiteInc p={BOX_B} yaw={180} tilt={26} ouvert={1} t={t} fondGrave fondLumiere={lis(k01(d, 0.08, 0.7))} lumiere={3} /><Bocal p={BOCAL_B} s={1.0} t={t} /></>},
	{n: "4b", t: M(4, "allumé") - 0.15, lieu: "cvAtelier", vue: {de: [0.4, 6.6, -1.8], vers: [0.4, 3.0, 2.0], a: [0.4, 6.2, -1.2], aVers: [0.4, 3.0, 2.0], fov: 30, flou: 0}, sujet: null, ecl: EA({forcePerso: 1.1}), lp: lpA({suiePorte: 1}), st: 1350,
		jeu: ({t, d}) => <BoiteInc p={BOX_B} yaw={180} tilt={8} ouvert={1} t={t} fondGrave fondLumiere={lis(k01(d, 0, 0.5))} lumiere={2} />},
	// ======================================== le bocal, l'étoile (ligne 5)
	{n: "5a", t: L(5) - 0.04, lieu: "cvAtelier", vue: {de: [-1.4, 6.2, -3.2], vers: [0.4, 3.9, 2.6], a: [-1.1, 6.0, -2.6], aVers: [0.4, 3.8, 2.6], fov: 36, flou: 1}, sujet: [0.4, 4.2, 3.0], rayon: 3.2, ecl: EA({forcePerso: 1.8}), lp: lpA({suiePorte: 1}), st: 1350,
		jeu: ({t, d}) => {const u = lis(k01(d, 0.1, 0.9)), s = {...samB(t, {expr: "determine", a: poser({...PORTE_BOITE, cou: [8, 0, 0]})}), tientS: 1.0, tient: (b: {p: V3; ry: number}) => <BocalOuvert p={[b.p[0], b.p[1] + 0.2, b.p[2]]} t={t} k={u} />};
			return <><Pj {...s} /><BoiteInc p={BOX_B} yaw={180} tilt={12} ouvert={1} t={t} fondGrave fondLumiere={1} lumiere={3} /></>;}},
	{n: "5b", t: M(5, "L'étoile") - 0.06, lieu: "cvAtelier", vue: {de: [-1.2, 6.0, -2.4], vers: [0.4, 3.6, 2.4], a: [-0.9, 5.8, -1.8], aVers: [0.4, 3.6, 2.4], fov: 34, flou: 0}, sujet: [0.4, 3.6, 2.4], rayon: 2.8, ecl: EA({forcePerso: 1.5}), lp: lpA({suiePorte: 1}), st: 1350,
		jeu: ({t, d}) => {const u = lis(k01(d, 0.15, 1.0)); return <><BoiteInc p={BOX_B} yaw={180} tilt={14} ouvert={1} t={t} fondGrave fondLumiere={1} lumiere={3} />
			{u < 0.97 && <EtoilePia p={[mx(0.4, 0.4, u), mx(5.0, 3.5, u), mx(2.5, 2.1, u)]} t={t} force={1} s={mx(0.34, 0.2, u)} lumiere={0} />}
			<Pj {...samB(t, {expr: "surpris", regard: [0, -0.5], a: poser({...PORTE_BOITE, cou: [8, 0, 0]}), tientS: 1.0, tient: (b: {p: V3; ry: number}) => <BocalOuvert p={[b.p[0], b.p[1] + 0.2, b.p[2]]} t={t} k={1} etoile={false} />})} /></>;}},
	{n: "5c", t: M(5, "et") - 0.08, lieu: "cvAtelier", vue: bust([0.4, 4.5, 3.1], 190, 7.2, 3.6, {flou: 2, pas: 0.6, tourne: 0}), sujet: [0.4, 4.4, 3.1], rayon: 4, ecl: EA({forcePerso: 1.7}), chocs: [M(5, "ressortie")], lp: lpA({suiePorte: 1}), st: 1350,
		jeu: ({t, d}) => {const u = lis(k01(d, 0.1, 0.9)), a = t * 3.2;
			return <><Pj {...samB(t, {expr: "surpris", a: poser({...BRAS_BANC, brasD: [40, 20, 20], brasG: [40, 20, 20], cou: [-4, 0, 0]})})} />
				<BoiteInc p={BOX_B} yaw={180} tilt={14} ouvert={1} t={t} fondGrave fondLumiere={1} lumiere={2} />
				<EtoilePia p={[0.4 + 1.7 * Math.sin(a) * u, mx(3.4, 6.4, u) + 0.4 * Math.sin(a * 1.3), 2.6 - 1.2 * Math.cos(a) * u]} t={t} force={2} s={0.34} lumiere={4} /></>;}},
	{n: "5d", t: M(5, "deux") - 0.1, lieu: "cvAtelier", vue: bust([-3.2, 4.5, 2.6], 72, 6.8, 3.2, {flou: 3, pas: 0.6, tourne: 0}), sujet: [-3.2, 4.5, 2.6], rayon: 2.6, ecl: EA({forcePerso: 1.9}), lp: lpA({suiePorte: 1}), st: 1350,
		jeu: ({t}) => <><Pj nom="Ga" tn={GASPARD} t={t} p={G5} lacet={72} expr="surpris" a={poser({...BR, cou: [-6, 0, 0], taille: [-4, 0, 0]})} humeur="nerveux" vif={0.4} parties={VIF.haut} />
			<EtoilePia p={[-1.0, 5.8 + 0.2 * S3(t * 6), 3.4]} t={t} force={2} s={0.34} lumiere={3} /></>},

	// ======================================== le combat (lignes 6-12) : simulation continue en temps absolu dans l'atelier
	{n: "6a", t: L(6) - 0.04, lieu: "cvAtelier", vue: {de: [-2.6, 5.4, -4.4], vers: [3.4, 3.2, 9], a: [-2.0, 5.2, -3.6], aVers: [3.4, 3.2, 9], fov: 52, flou: 0}, sujet: null, ecl: EA({forcePerso: 1.4}), chocs: [T_BOOM, T_BOOM + 0.5], lp: (t) => ({heure: 23.833, lettre: true, porteArrachee: t >= T_BOOM, suiePorte: t >= T_BOOM ? 0 : 1}), st: 1350,
		jeu: ({t}) => <><Pj {...samC(t, {expr: t < T_BOOM ? "peur" : "surpris", regard: [0.2, 0.1]})} /><Pj {...gasp(t, {expr: t < T_BOOM ? "peur" : "horreur", a: poser(recul(Math.max(0, t - T_BOOM), 3))})} />
			<PorteVole t={t} /><NuageSuie t={t} /><Bonshommes t={t} />{t >= T_BOOM && <pointLight position={[3.4, 3.4, 8.0]} color="#ff9a40" intensity={24 * Math.exp(-(t - T_BOOM) * 2.4)} distance={12} decay={2} />}</>},
	{n: "7a", t: L(7) - 0.04, lieu: "cvAtelier", vue: {de: [-2.4, 3.4, -1.4], vers: [2.3, 4.8, 6.8], a: [-1.8, 3.5, -0.8], aVers: [2.3, 5.0, 6.8], fov: 52, flou: 0}, sujet: [2.3, 5.2, 6.8], rayon: 5, ecl: EA({forcePerso: 1.6}), lp: (t) => ({heure: 23.833, lettre: true, porteArrachee: true, suiePorte: 0}), st: 1350,
		jeu: ({t, d}) => {const k = lis(k01(d, 0.05, 0.7)), pp: V3 = [mx(3.4, SUIE_P0[0], k), 0, mx(9.4, SUIE_P0[2], k)], o: OSuie = {p: pp, a: {...SUIE_BRAS_TENDU(mx(30, 96, k), 14, mx(0, 25, k)), taille: [mx(52, 30, k), 0, 0], cou: [-22, 0, 0], jambeD: [-10, 34, 0, 4], jambeG: [-10, 34, 0, 4]}, crochu: mx(40, 6, k), yeux: 1, qui: "suie"};
			return <><Pj {...suieSpec(t, o)} /><LumMain spec={suieSpec(t, o)} d={[-1.6, 1.0, -2.0]} i={26} /><LumSuie t={t} i={16} d={[-2.6, 2.2, -2.8]} /><Bonshommes t={t} /></>;}},
	{n: "8a", t: L(8) - 0.03, lieu: "cvAtelier", vue: bust([-6.6, 4.5, 4.6], 135, 7.4, 3.0, {flou: 3, pas: 0.6, tourne: 0}), sujet: [-6.6, 4.6, 4.6], rayon: 2.6, ecl: EA({forcePerso: 2.0}), lp: lpA({porteArrachee: true}), st: 1350,
		jeu: ({t}) => <Pj {...gasp(t, {qui: "gaspard", expr: "peur", a: poser({...BR, brasD: [30, 20, 100, 0, 0], brasG: [20, 24, 60], cou: [-4, 8, 0]}), parties: VIF.haut})} />},
	{n: "9a", t: L(9) - 0.04, lieu: "cvAtelier", vue: bust([-3.6, 4.4, 0.2], 22, 7.2, 3.2, {flou: 3, pas: 0.6, tourne: -4}), sujet: [-3.6, 4.5, 0.2], rayon: 2.6, ecl: EA({forcePerso: 2.0}), lp: lpA({porteArrachee: true}), st: 1350,
		jeu: ({t}) => <Pj {...samC(t, {lacet: 38, expr: t < M(9, "Toi") ? "determine" : "malice", boite: PBL(1, {rx: 8})})} />},
	// ----- Gaspard lance, Sam attrape et ouvre vers l'Homme (ligne 10)
	{n: "10a", t: L(10) - 0.04, lieu: "cvAtelier", vue: bust([-6.8, 4.2, 4.6], 135, 7.4, 5.2, {flou: 2, pas: 0.6, tourne: 0}), sujet: [-6.6, 4.4, 4.6], rayon: 3.4, ecl: EA({forcePerso: 1.9}), lp: lpA({porteArrachee: true}), st: 1350,
		jeu: ({t}) => <><GasSpr t={t} /><BoitesLancees t={t} /></>},
	{n: "10b", t: TH[0] - 0.1, lieu: "cvAtelier", vue: {de: [1.4, 4.8, 7.8], vers: [-4.5, 3.8, 2.6], a: [1.0, 4.8, 7.4], aVers: [-4.5, 3.8, 2.6], fov: 60, flou: 0}, sujet: [-4.8, 4.0, 2.8], rayon: 6, ecl: EA({forcePerso: 1.6}), lp: lpA({porteArrachee: true}), st: 1350,
		jeu: ({t}) => <><GasSpr t={t} /><BoitesLancees t={t} /><Pj {...samC(t, {expr: "determine"})} /><LumSuie t={t} i={12} d={[-2.0, 1.6, -2.0]} /></>},
	{n: "10c", t: TH[1] - 0.12, lieu: "cvAtelier", vue: {de: [0.8, 5.0, -2.8], vers: [-6.0, 4.0, 4.4], a: [0.4, 4.9, -2.4], aVers: [-6.0, 4.0, 4.4], fov: 46, flou: 0}, sujet: [-6.0, 4.2, 4.4], rayon: 5, ecl: EA({forcePerso: 1.7}), lp: lpA({porteArrachee: true}), st: 1350,
		jeu: ({t}) => <><GasSpr t={t} /><BoitesLancees t={t} /><Pj {...samC(t, {expr: "determine"})} /></>},
	{n: "10d", t: M(10, "Moi") - 0.05, lieu: "cvAtelier", vue: bust([-3.6, 4.4, 0.2], 22, 7.2, 3.6, {flou: 2, pas: 0.6, tourne: 6}), sujet: [-3.6, 4.4, 0.2], rayon: 3, ecl: EA({forcePerso: 1.9}), lp: lpA({porteArrachee: true}), st: 1350,
		jeu: ({t}) => {const u = lis(k01(t, TH[2] + T_VOL, M(10, "ouvrais") + 0.2)); return <><Pj {...samC(t, {expr: "determine"})} /><BoitesLancees t={t} />{t >= TH[2] + T_VOL && <BoiteInc p={boiteSam(t)} yaw={LAC_SAM_C} tilt={mx(14, 66, u)} ouvert={1} t={t} />}<LumSuie t={t} i={12} d={[-1.6, 1.8, -1.4]} /></>;}},
	{n: "10e", t: M(10, "vers") - 0.08, lieu: "cvAtelier", vue: {de: [-5.8, 5.6, -4.4], vers: [-0.2, 4.2, 3.6], a: [-5.2, 5.5, -3.6], aVers: [-0.2, 4.2, 3.6], fov: 56, flou: 0}, sujet: [-1.0, 4.6, 4.2], rayon: 6, ecl: EA({forcePerso: 1.5}), lp: lpA({porteArrachee: true}), st: 1350,
		jeu: ({t}) => <><Suie t={t} a={poser({...SUIE_BRAS_TENDU(92, 16, 20), taille: [6, 0, 0]})} crochu={8} /><LumSuie t={t} i={22} /><Pj {...samC(t, {expr: "determine"})} /><BoiteInc p={boiteSam(t)} yaw={LAC_SAM_C} tilt={66} ouvert={1} t={t} /></>},
	// ----- les pouvoirs rentrent à la maison (ligne 11)
	{n: "11a", t: L(11) - 0.04, lieu: "cvAtelier", vue: {de: [-3.4, 5.4, 0.6], vers: [2.3, 4.8, 6.8], a: [-2.8, 5.3, 1.2], aVers: [2.3, 4.8, 6.8], fov: 50, flou: 0}, sujet: [2.3, 5.0, 6.8], rayon: 3.4, ecl: EA({forcePerso: 1.5}), lp: lpA({porteArrachee: true}), st: 1350,
		jeu: ({t, d}) => {const op = lis(k01(d, 0.2, 0.9)); return <><Suie t={t} ouvert={op} a={poser({brasD: [30 + 40 * op, 20 + 50 * op, 20], brasG: [30 + 40 * op, 20 + 50 * op, 20], taille: [3, 0, 0]})} />
			<LumSuie t={t} i={18} d={[-2.0, 1.8, -2.0]} />
			<FilPouvoir de={pitSuie(t)} vers={creuxBoite(t)} k={lis(k01(d, 0.5, 1.25))} fin={lis(k01(d, 0.9, 1.4))} t={t} couleur="vert" arc={0.9} largeur={0.9} lumiere={0} graine={1} /></>;}},
	...[["vert", "Vert", 0], ["bleu", "Bleu", 0], ["bleu", "Bleu", 1], ["or", "Or", 0]].map(([coul, mot, nth], i) => ({
		n: "11b" + "abcd"[i], t: M(11, mot as string, 0, nth as number) - 0.12, lieu: "cvAtelier" as Lieu3,
		vue: {de: [0, 0, 0] as V3, vers: [0, 0, 1] as V3, fov: 40, flou: 2}, sujet: null, ecl: EA({forcePerso: 1.4}), lp: lpA({porteArrachee: true}), st: 1350,
		suivi: (t: number) => {const b = boiteSam(t), sd = i % 2 ? -1 : 1; const dx = 0.67, dz = 0.74, px = 0.74, pz = -0.67; return {de: [b[0] + px * 4.4 - dx * 0.8 * sd, b[1] + 1.1, b[2] + pz * 4.4 - dz * 0.8 * sd] as V3, vers: [b[0] + dx * 0.7, b[1] + 0.9, b[2] + dz * 0.7] as V3, fov: 44, flou: 1.5};},
		jeu: ({t, d}: {t: number; d: number}) => {const k = lis(k01(d, 0.05, 0.6)), fin = lis(k01(d, 0.35, 0.95)), c = POUVOIR_NOM[coul as string], b = boiteSam(t);
			return <><Suie t={t} ouvert={1} eteintes={0.1 + 0.22 * i} a={poser({brasD: [70, 70, 20], brasG: [70, 70, 20], taille: [3, 0, 0]})} />
				<Pj {...samC(t, {expr: coul === "or" ? "joie" : "determine"})} /><BoiteInc p={b} yaw={LAC_SAM_C} tilt={66} ouvert={1} t={t} lumiere={0} ruban={coul as "vert" | "bleu" | "or"} />
				<FilPouvoir de={pitSuie(t)} vers={creuxBoite(t)} k={k} fin={fin} t={t} couleur={coul as "vert" | "bleu" | "or"} arc={0.9} largeur={1.2} lumiere={3} graine={i + 2} />
				{c && <pointLight position={[b[0] + 0.5, b[1] + 0.8, b[2] + 0.7]} color={c} intensity={4 * Math.sin(Math.PI * Math.min(1, Math.max(0, (d - 0.05) / 0.8)))} distance={5} decay={2} />}</>;},
	}) as PlanCV),
	{n: "11c", t: M(11, "Les") - 0.05, lieu: "cvAtelier", vue: {de: [-5.8, 5.8, -4.6], vers: [-0.2, 4.2, 3.6], a: [-5.2, 5.6, -3.8], aVers: [-0.2, 4.2, 3.6], fov: 56, flou: 0}, sujet: null, ecl: EA({forcePerso: 1.4}), lp: lpA({porteArrachee: true}), st: 1350,
		jeu: ({t, d}) => <><Suie t={t} ouvert={1} eteintes={0.5 + 0.5 * lis(k01(d, 0, 1))} a={poser({brasD: [70, 70, 20], brasG: [70, 70, 20], taille: [3, 0, 0]})} /><LumSuie t={t} i={16} d={[-2.0, 1.8, -2.0]} />
			<Pj {...samC(t, {expr: "joie"})} /><BoiteInc p={boiteSam(t)} yaw={LAC_SAM_C} tilt={66} ouvert={1} t={t} lumiere={0} />
			<PluieFils t={t} d={d} /></>},
	// ----- il rapetissait (ligne 12)
	{n: "12a", t: L(12) - 0.04, lieu: "cvAtelier", vue: {de: [-3.2, 4.6, 0.0], vers: [2.6, 4.4, 7.0], a: [-2.8, 4.7, 0.4], aVers: [2.6, 4.5, 7.0], fov: 54, flou: 0}, sujet: [2.6, 4.2, 6.8], rayon: 6, ecl: EA({forcePerso: 0.35}), lp: lpA({porteArrachee: true, lettre: false}), st: 1350,
		jeu: ({t, d}) => <><Suie t={t} ouvert={1} eteintes={0.9} a={poser({brasD: [64, 60, 20], brasG: [64, 60, 20], taille: [4, 0, 0]})} /><FondBoites t={t} /><Bonshommes t={t} />
			<FilPouvoir de={pitSuie(t)} vers={[1.0, 3.4, 8.3]} k={lis(k01(d, 0.1, 0.9))} fin={lis(k01(d, 0.5, 1.3))} t={t} couleur="vert" arc={0.8} largeur={0.9} lumiere={0} graine={11} />
			<FilPouvoir de={pitSuie(t)} vers={[5.0, 2.6, 8.2]} k={lis(k01(d, 0.2, 1.0))} fin={lis(k01(d, 0.6, 1.4))} t={t} couleur="bleu" arc={0.8} largeur={0.9} lumiere={0} graine={12} /></>},
	{n: "12b", t: T_PAL2 - 0.1, lieu: "cvAtelier", vue: {de: [-1.8, 2.4, 2.4], vers: [2.7, 4.2, 7.2], a: [-1.4, 2.5, 2.8], aVers: [2.7, 4.2, 7.2], fov: 44, flou: 0}, sujet: [2.7, 4.2, 7.2], rayon: 5, ecl: EA({forcePerso: 0.35}), lp: lpA({porteArrachee: true, lettre: false}), st: 1350,
		jeu: ({t, d}) => <><Suie t={t} ouvert={1} eteintes={1} a={poser({brasD: [50, 40, 20], brasG: [50, 40, 20], taille: [5, 0, 0]})} /><FondBoites t={t} /><Bonshommes t={t} />
			<FilPouvoir de={pitSuie(t)} vers={[3.2, 3.0, 8.4]} k={lis(k01(d, 0.0, 0.8))} fin={lis(k01(d, 0.4, 1.2))} t={t} couleur="or" arc={0.7} largeur={0.8} lumiere={0} graine={13} /></>},
	{n: "12c", t: M(12, "La") - 0.05, lieu: "cvAtelier", vue: {de: [-1.0, 3.9, 3.0], vers: [2.7, 5.2, 7.4], a: [-0.6, 4.2, 3.4], aVers: [2.7, 5.2, 7.4], fov: 48, flou: 0}, sujet: [2.7, 4.2, 7.4], rayon: 4, ecl: EA({forcePerso: 0.35}), lp: lpA({porteArrachee: true, lettre: false}), st: 1350,
		jeu: ({t}) => {const p = SUIE_C(t), s = tailleSuie(t); return <><Suie t={t} eteintes={1} ouvert={0.3} a={poser({...BR, taille: [8, 0, 0], cou: [18, 0, 0]})} /><FondBoites t={t} />
			<SuieTombe p={[p[0], 0, p[2]]} t={t} k={lis(k01(t, M(12, "La"), M(12, "tombait")))} r={1.4} h={Math.max(3.2, 5.2 * s / 1.6)} n={520} taille={0.2} /></>;}},
	// ======================================== Anselme (lignes 13-17)
	{n: "13a", t: L(13) - 0.04, lieu: "cvAtelier", vue: {de: [0.3, 4.0, 5.0], vers: [0, 8.0, -8.85], a: [0.2, 3.6, 4.0], aVers: [0, 8.2, -8.85], fov: 46, flou: 0}, sujet: null, ecl: EA({forcePerso: 1.3}), lp: lpA({porteArrachee: true}), st: 1350,
		jeu: ({t}) => <SuieTombe p={[2.3, 0, 6.8]} t={t} k={0.4} r={2.0} h={7} n={200} taille={0.2} />},
	{n: "13b", t: M(13, "Il") - 0.06, lieu: "cvAtelier", vue: bust([2.3, 3.0, 6.8], 205, 7.5, 3.4, {flou: 3, dy: 0.6, tourne: 3}), sujet: [2.3, 2.8, 6.8], rayon: 3.4, ecl: EA({forcePerso: 1.8}), lp: lpA({porteArrachee: true}), st: 1350,
		jeu: ({t}) => <><Pj {...vieuxSpec(t)} /><Cendre p={[1.2, 0, 7.6]} /><Cendre p={[3.5, 0, 6.0]} s={0.8} /><SuieTombe p={[2.3, 0, 6.8]} t={t} k={0.3} r={1.6} h={5.5} n={200} taille={0.16} />
			<pointLight position={[-0.4, 3.4, 3.6]} color="#ffd890" intensity={16} distance={9} decay={2} /></>},
	{n: "13c", t: M(13, "Avec") - 0.06, lieu: "cvAtelier", vue: {de: [0, 0, 0], vers: [0, 0, 1], fov: 30, flou: 2}, sujet: null, ecl: EA({forcePerso: 1.4}), lp: lpA({porteArrachee: true}), st: 1350,
		suivi: (t) => {const c = camMain(vieuxSpec(t, {a: BR_RUB_V(t), vif: 0}), 190, 7.4, 0.2); return {...c, fov: 30, flou: 2};},
		jeu: ({t}) => <><Pj {...vieuxSpec(t, {a: BR_RUB_V(t)})} /><pointLight position={[-0.4, 3.6, 3.8]} color="#ffd890" intensity={16} distance={9} decay={2} /></>},
	{n: "14a", t: L(14) - 0.04, lieu: "cvAtelier", vue: bust([2.3, 3.1, 6.8], 205, 7.2, 3.0, {flou: 4, dy: 0.5, tourne: 3}), sujet: [2.3, 3.0, 6.8], rayon: 2.6, ecl: EA({forcePerso: 2.0}), lp: lpA({porteArrachee: true}), st: 1350,
		jeu: ({t, d}) => <><Pj {...vieuxSpec(t, {qui: "suie", expr: pisteLarmes("malheureux", L(14), L(15), 0.75), a: HAUT_V(t), regard: [-0.4, 0.2]})} /><pointLight position={[-0.4, 3.6, 3.8]} color="#ffd890" intensity={14} distance={9} decay={2} /></>},
	{n: "14b", t: M(14, "personne") - 0.06, lieu: "cvAtelier", vue: {de: [-2.8, 3.6, 1.4], vers: [2.3, 2.8, 6.8], a: [-2.2, 3.5, 2.0], aVers: [2.3, 2.8, 6.8], fov: 40, flou: 2}, sujet: [2.3, 3.0, 6.8], rayon: 3, ecl: EA({forcePerso: 1.9}), lp: lpA({porteArrachee: true}), st: 1350,
		jeu: ({t}) => <><Pj {...vieuxSpec(t, {qui: "suie", expr: pisteLarmes("malheureux", L(14), L(15), 0.75), a: HAUT_V(t), regard: [-0.4, 0.2]})} /><Cendre p={[1.2, 0, 7.6]} /><Cendre p={[3.5, 0, 6.0]} s={0.8} /><pointLight position={[-0.4, 3.6, 3.8]} color="#ffd890" intensity={14} distance={9} decay={2} /></>},
	{n: "15a", t: L(15) - 0.04, lieu: "cvAtelier", vue: bust([-3.6, 4.3, 0.2], 22, 7.2, 3.4, {flou: 3, tourne: -4}), sujet: [-3.6, 4.4, 0.2], rayon: 2.8, ecl: EA({forcePerso: 2.0}), lp: lpA({porteArrachee: true}), st: 1350,
		jeu: ({t, d}) => <Pj {...samC(t, {lacet: 30, expr: d < 0.45 ? "gene" : "malheureux", a: poser({...PORTE_BOITE, cou: [14 * lis(k01(d, 0, 0.8)), 0, 0]}), boite: PBL(1, {rx: 12})})} />},
	{n: "15b", t: M(15, "Je") - 0.06, lieu: "cvAtelier", vue: bust([-3.6, 4.3, 0.2], 22, 7.0, 3.4, {flou: 3, tourne: -4}), sujet: [-3.6, 4.4, 0.2], rayon: 2.8, ecl: EA({forcePerso: 2.0}), lp: lpA({porteArrachee: true}), st: 1350,
		jeu: ({t, d}) => {const u = lis(k01(d, 0.2, 1.1)), p = boiteSam(t, 0.8, {lacet: 30});
			return <><Pj {...samC(t, {lacet: 30, expr: "malheureux", a: poser({...PORTE_BOITE, cou: [14, 0, 0]})})} /><BoiteInc p={[p[0], p[1] + 0.35 * u, p[2]]} yaw={30} tilt={mx(14, 160, u)} ouvert={1} t={t} /></>;}},
	{n: "16a", t: L(16) - 0.04, lieu: "cvAtelier", vue: bust([-3.6, 4.3, 0.2], 25, 7.2, 3.4, {flou: 3, tourne: -4}), sujet: [-3.6, 4.4, 0.2], rayon: 2.8, ecl: EA({forcePerso: 2.0}), lp: lpA({porteArrachee: true}), st: 1350,
		jeu: ({t, d}) => <Pj {...samC(t, {lacet: 30, expr: "gene", regard: [mx(0.6, -0.1, lis(k01(d, 0.2, 1.0))), 0.05], tientS: 0.8, tient: (b: {p: V3; ry: number}) => <><Etiquette p={[b.p[0], b.p[1] + 0.45, b.p[2]]} ry={b.ry} rx={-14} s={0.9} texte=" " /><Crayon p={[b.p[0] + 0.5, b.p[1] + 0.5, b.p[2] + 0.1]} ry={b.ry} /></>})} />},
	{n: "16b", t: M(16, "Une") - 0.06, lieu: "cvAtelier", vue: {de: [0, 0, 0], vers: [0, 0, 1], fov: 30, flou: 2}, sujet: null, ecl: EA({forcePerso: 1.4}), lp: lpA({porteArrachee: true}), st: 1350,
		suivi: (t) => {const c = camBoite((q) => samC(q, {lacet: 30, expr: "calme"}), [0.0, 1.2, 2.0], 0.55, 0.8); return {...c(t), fov: 30, flou: 2};},
		jeu: ({t}) => {const w = Math.min(1, Math.max(0, k01(t, M(16, "Une") + 0.35, M(16, "Avec") + 0.55)));
			return <Pj {...samC(t, {lacet: 30, expr: "calme", regard: [0.0, -0.5], tientS: 0.8, tient: (b: {p: V3; ry: number}) => <><Etiquette p={[b.p[0], b.p[1] + 0.45, b.p[2]]} ry={b.ry} rx={-14} s={0.9} texte={nomEcrit(t) || " "} /><Crayon p={[b.p[0] - 0.4 + 0.8 * w, b.p[1] + 0.48, b.p[2] + 0.08]} ry={b.ry} /></>})} />;}},
	{n: "16c", t: M(16, "Avec") + 0.1, lieu: "cvAtelier", vue: {de: [-3.0, 3.8, 8.4], vers: [1.7, 2.4, 5.9], a: [-2.6, 3.7, 8.2], aVers: [1.7, 2.4, 5.9], fov: 62, flou: 0}, sujet: [1.6, 2.6, 6.0], rayon: 4.4, ecl: EA({forcePerso: 1.7}), lp: lpA({porteArrachee: true}), st: 1350,
		jeu: ({t}) => {const sp = samAgenoux(t), b = posBoite(propsVif(specProps({...sp, vif: 0})), 0.8);
			return <><Pj {...vieuxSpec(t, {expr: "calme", regard: [0.2, -0.1]})} /><Pj {...sp} />
				<BoiteInc p={b.p} yaw={b.ry} tilt={10} ouvert={1} t={t} /><Etiquette p={etiqPos(b.p, b.ry)} ry={b.ry} rx={-6} s={0.8} texte={NOM} /></>;}},
	{n: "17a", t: L(17) - 0.04, lieu: "cvAtelier", vue: {de: [0, 0, 0], vers: [0, 0, 1], fov: 34, flou: 2}, sujet: null, ecl: EA({forcePerso: 1.5}), lp: lpA({porteArrachee: true}), st: 1350,
		suivi: (t) => {const sp = samAgenoux(t), b = posBoite(propsVif(specProps({...sp, vif: 0})), 0.8), e = etiqPos(b.p, b.ry), n = fwd(b.ry);
			return {de: [e[0] - n[2] * 0.8 + n[0] * 1.4, e[1] + 0.5, e[2] + n[0] * 0.8 + n[2] * 1.4] as V3, vers: [e[0], e[1], e[2]] as V3, fov: 36, flou: 1.5};},
		jeu: ({t}) => {const sp = samAgenoux(t), b = posBoite(propsVif(specProps({...sp, vif: 0})), 0.8), e = etiqPos(b.p, b.ry), n = fwd(b.ry);
			return <><Pj {...vieuxSpec(t, {expr: "choque"})} /><Pj {...sp} /><BoiteInc p={b.p} yaw={b.ry} tilt={10} ouvert={1} t={t} /><Etiquette p={e} ry={b.ry} rx={-6} s={0.8} texte={NOM} />
				<pointLight position={[e[0] + n[0] * 1.0, e[1] + 1.4, e[2] + n[2] * 1.0]} color="#ffe0b0" intensity={9} distance={5} decay={2} /></>;}},
	{n: "17b", t: L(17) + 0.5, lieu: "cvAtelier", vue: bust([2.3, 2.9, 6.8], 205, 7.6, 3.6, {flou: 3, dy: 0.6, tourne: 3}), sujet: [2.3, 2.9, 6.8], rayon: 2.8, ecl: EA({forcePerso: 2.0}), lp: lpA({porteArrachee: true}), st: 1350,
		jeu: ({t, d}) => <><Pj {...vieuxSpec(t, {expr: pisteLarmes("sourire", L(17), L(18) + 1, 0.7, 0.2), a: HAUT_V(t, {...PORTE_BOITE, cou: [-12, 0, 0]}), boite: PBL(0, {s: 0.8}), tientS: 0.8, tient: (b: {p: V3; ry: number}) => <Etiquette p={etiqPos(b.p, b.ry)} ry={b.ry} rx={-6} s={0.7} texte={NOM} />})} />
			<pointLight position={[-0.4, 3.6, 3.8]} color="#ffd890" intensity={14} distance={9} decay={2} /></>},

	// ======================================== minuit (ligne 18)
	{n: "18a", t: L(18) - 0.04, lieu: "cvAtelier", vue: {de: [0.3, 4.4, 4.8], vers: [0, 8.0, -8.85], a: [0.2, 4.6, 3.6], aVers: [0, 8.2, -8.85], fov: 42, flou: 0}, sujet: null, ecl: EA({forcePerso: 1.3}), chocs: [L(18) + 0.05, L(18) + 0.35], lp: lpA({porteArrachee: true}), st: 1350, jeu: () => null},
	{n: "18b", t: T_ENV, lieu: "cvAtelier", vue: {de: [0, 2.6, 3.0], vers: [0, 8.2, -8.0], a: [0, 3.4, 2.2], aVers: [0, 8.0, -8.5], fov: 64, flou: 0}, sujet: null, ecl: EA({forcePerso: 1.3}), lp: (t) => ({heure: 24, lettre: false, porteArrachee: true, boites: t < T_ENV + 0.85}), st: 1350,
		jeu: ({t}) => <><EnvolDedans t={t} /><pointLight position={[0, 7.5, -6]} color="#ffd890" intensity={90} distance={22} decay={2} /></>},
	{n: "18c", t: M(18, "parties") - 0.1, lieu: "cvPlace", vue: {de: [13, 19.5, -6], vers: [13, 24.5, -34.75], a: [13, 20.5, -8], aVers: [13, 25.5, -34.75], fov: 52, flou: 0}, sujet: null, ecl: EN({forcePerso: 1.2}), lp: (t) => ({heure: 24, suie: Math.max(0, 1 - k01(t, T_VILLE0, T_VILLE0 + 3)), foule: 0, surTops: EnvolVille}), st: 1350, jeu: () => null},
	{n: "18d", t: M(18, "cheminées") - 0.08, lieu: "cvPlace", vue: {de: [-6, 32, 58], vers: [0, 7, -8], a: [-3, 30, 54], aVers: [0, 11, -8], fov: 56, flou: 0}, sujet: null, ecl: EN({forcePerso: 1.2}), lp: (t) => ({heure: 24, suie: Math.max(0, 1 - k01(t, T_VILLE0, T_VILLE0 + 3)), foule: 0, surTops: EnvolVille}), st: 1350, jeu: () => null},

	// ======================================== le matin de Noël (lignes 19-22)
	{n: "19a", t: L(19) - 0.04, lieu: "cvPlace", vue: {de: [22, 7.0, -22], vers: [-9, 12, 12], a: [19, 6.4, -16], aVers: [-9, 12.5, 12], fov: 50, flou: 0}, sujet: null, ecl: EM({forcePerso: 1.0}), lp: lpM(), st: 1350, jeu: () => null},
	{n: "19b", t: M(19, "toute") - 0.06, lieu: "cvPlace", vue: {de: [0, 4.6, 31.5], vers: [0, 3.8, 13.2], a: [0.3, 4.4, 29.5], aVers: [0, 3.8, 13.2], fov: 44, flou: 1.5}, sujet: [0, 3.9, 13.2], rayon: 6, ecl: EM({forcePerso: 1.3}), lp: lpM(), st: 1350,
		jeu: ({t, d}) => <>{[["vert", -2.5], ["bleu", 0], ["or", 2.5]].map(([c, x], i) => {const k = lis(k01(d, 0.1 + 0.18 * i, 0.7 + 0.18 * i));
			const base = adoCeremonie(i, c as "vert" | "bleu" | "or"), tn: Tenue4 = c === "bleu" ? {...base, extraMainD: <GlacePouvoir p={[0, -0.4, 0.2]} t={t} k={k} lumiere={2} />} : c === "or" ? {...base, extraMainD: <EtoilePia p={[0, -0.9, 0.3]} t={t} force={1.5} s={0.3} lumiere={2} />} : base;
			return <Pj key={i} nom={"Ad" + i} tn={tn} t={t} p={[x as number, 0, 13.2]} lacet={0} expr="joie" a={poser({brasD: [28 + 14 * k, 58, 50, 0, 0], brasG: [8, 8, 20]})} humeur="joyeux" vif={0.7} parties={VIF.haut} />;})}
			<Pousses p={[-2.5, 0, 14.4]} age={t - (M(19, "toute") + 0.1)} r={1.6} n={9} h={0.8} /></>},
	{n: "19c", t: M(19, "retrouvé") - 0.04, lieu: "cvPlace", vue: {de: [0.2, 4.2, 29.0], vers: [0.2, 3.9, 16.4], a: [0.2, 4.1, 27.4], aVers: [0.2, 3.9, 16.4], fov: 46, flou: 1.5}, sujet: [0.2, 4.0, 16.4], rayon: 4, ecl: EM({forcePerso: 1.4}), lp: lpM(), st: 1350,
		jeu: ({t, d}) => {const k = lis(k01(d, 0.1, 0.8));
			return <><Pj nom="Ga" tn={gaspardGlace(t, k)} t={t} p={[-1.5, 0, 16.4]} lacet={90} expr="sourire" a={poser({brasD: [mx(40, 82, k), 14, 40, 0, 0], brasG: [8, 8, 20]})} humeur="fier" vif={0.5} parties={VIF.haut} />
				<Pj nom="Sa" tn={SAM_NU} t={t} p={[1.8, 0, 16.4]} lacet={-90} expr={d < 0.7 ? "surpris" : "sourire"} a={poser({brasD: [mx(8, 58, lis(k01(d, 0.5, 1.0))), 14, 40, 0, 0], brasG: [8, 8, 20]})} humeur="calme" vif={0.5} parties={VIF.haut} /></>;}},
	{n: "19d", t: M(19, "pouvoirs") - 0.06, lieu: "cvPlace", vue: {de: [0, 3.8, 30.5], vers: [0, 3.4, 18], fov: 44, flou: 1}, sujet: null, ecl: EM({forcePerso: 1.4}), lp: lpM(), st: 1350,
		suivi: (t) => {const u = lis(k01(t, M(19, "pouvoirs") - 0.06, M(19, "pouvoirs") + 1.5)), px = mx(-9.0, 0.0, u); return {de: [px + 3.0, 3.8, 31.5] as V3, vers: [px + 1.2, 3.4, 18.4] as V3, fov: 44, flou: 1};},
		sujetF: (t) => [mx(-9, 0.0, lis(k01(t, M(19, "pouvoirs") - 0.06, M(19, "pouvoirs") + 1.5))), 3.8, 18.4],
		jeu: ({t}) => {const u = lis(k01(t, M(19, "pouvoirs") - 0.06, M(19, "pouvoirs") + 1.5)), px = mx(-9.0, 0.0, u);
			return <><Pj nom="Pi" tn={piaEtoile(t, 2)} t={t} p={[px, 0, 18.4]} lacet={90} expr="joie" a={pose("courir", t, {vitesse: 1.15})} humeur="joyeux" vif={0.6} parties={VIF.tete} />
				<Pj nom="Sa" tn={SAM_NU} t={t} p={[2.6, 0, 18.4]} lacet={-90} expr="sourire" a={poser({brasD: [30, 30, 20], brasG: [30, 30, 20]})} humeur="calme" vif={0.5} parties={VIF.haut} /></>;}},
	{n: "19e", t: M(19, "Et") - 0.06, lieu: "cvPlace", vue: {de: [3.0, 3.8, 33.0], vers: [-2.0, 4.0, 16.0], a: [2.6, 3.8, 31.5], aVers: [-2.0, 4.0, 16.0], fov: 50, flou: 1.5}, sujet: [-1.2, 4.4, 17.0], rayon: 6, ecl: EM({forcePerso: 1.5}), lp: lpM(), st: 1350,
		jeu: ({t}) => <><Banc p={[-4.2, 0, 13.6]} ry={0} />
			<Pj nom="An" tn={ANSELME_VIEUX} t={t} p={[-4.2, 0.0, 13.6]} lacet={0} expr="sourire" a={poser({...pose("assis", t), brasD: [60, 8, 100, 0, 0], brasG: [30, 8, 70, 0, 0]})} humeur="calme" vif={0.3} parties={VIF.assis} fx={(_pv, main) => {const h = main(-1); return <Tasse p={[h[0], h[1] + 0.1, h[2] + 0.2]} t={t} />;}} />
			<BoiteInc p={[-3.9, 2.2, 14.3]} yaw={0} tilt={-10} ouvert={0} t={t} ruban="blanc" /><Etiquette p={[-3.9, 2.7, 14.92]} ry={0} rx={-12} s={0.55} texte={NOM} />
			<Pj nom="Sa" tn={SAM} t={t} p={[1.8, 0, 19.0]} lacet={0} expr="sourire" a={poser({brasD: [8, -4, 24], brasG: [8, -4, 24], taille: [-2, 0, 0]})} humeur="calme" vif={0.4} parties={VIF.haut} /></>},
	{n: "20a", t: L(20) - 0.04, lieu: "cvPlace", vue: {de: [9.0, 4.4, 21.0], vers: [0.3, 2.8, 11.2], a: [8.4, 4.2, 19.6], aVers: [0.3, 2.6, 11.2], fov: 44, flou: 1}, sujet: [0.4, 4.0, 12.6], rayon: 4.4, ecl: EM({forcePerso: 1.5}), lp: lpM(), st: 1350,
		jeu: ({t, d}) => {const k = lis(k01(d, 0.0, 0.8));
			return <><Pj nom="Me" tn={MERE_SAM} t={t} p={[0.6, 0, mx(17.5, 13.2, k)]} lacet={185} expr={d < 1.0 ? "neutre" : "surpris"} a={d < 0.8 ? poser(marcheLasse(t, {outil: true})) : poser({brasD: [8, 8, 20], brasG: [8, 8, 20]})} humeur="las" vif={0.4} parties={d < 0.8 ? VIF.marche : VIF.haut} />
				<BoiteInc p={[0.2, 0.0, 9.5]} yaw={-10} ouvert={0} ruban="or" s={1.1} t={t} /><pointLight position={[0.2, 1.8, 10.2]} color="#ffd060" intensity={5} distance={5} decay={2} />
				<Sprites forme="etoile" items={[0, 1, 2, 3, 4, 5].map((i) => ({p: [0.2 + 0.7 * Math.sin(i * 2.1 + t * 2), 1.0 + ((t * 0.8 + i * 0.17) % 1) * 1.2, 9.5 + 0.5 * Math.cos(i * 1.7)] as V3, w: 0.18, h: 0.18, c: [1.9, 1.4, 0.5] as [number, number, number], a: 0.9}))} t={t} emissif={1.3} /></>;}},
	{n: "20b", t: M(20, "Ruban") - 0.06, lieu: "cvPlace", vue: {de: [3.2, 2.6, 16.8], vers: [0.2, 0.85, 9.5], a: [2.8, 2.4, 15.6], aVers: [0.2, 0.85, 9.5], fov: 22, flou: 1.5}, sujet: null, ecl: EM({forcePerso: 1.2}), lp: lpM(), st: 1350,
		jeu: ({t}) => <><BoiteInc p={[0.2, 0.0, 9.5]} yaw={-10} ouvert={0} ruban="or" s={1.1} t={t} /><Etiquette p={[0.3, 0.55, 10.32]} ry={-10} rx={-8} s={0.7} texte="Pour maman" />
			<pointLight position={[0.2, 1.8, 10.2]} color="#ffd060" intensity={5} distance={5} decay={2} /></>},
	{n: "20c", t: M(20, "Pour") - 0.06, lieu: "cvPlace", vue: bust([0.2, 4.4, 11.4], 8, 11.0, 3.2, {flou: 3, tourne: -4, dy: 0.0}), sujet: [0.2, 4.4, 11.4], rayon: 2.8, ecl: EM({forcePerso: 1.7}), lp: lpM(), st: 1350,
		jeu: ({t, d}) => {const k = lis(k01(d, 0.3, 0.9));
			return <><Pj nom="Me" tn={MERE_SAM_MAINS} t={t} p={[0.2, 0, 11.4]} lacet={0} qui="mere" expr={d < 0.6 ? "surpris" : "triste"} a={poser(PORTE_BOITE)} boite={{ruban: "or", ouvert: 0, s: 0.8, fondLumiere: 0}} humeur="calme" vif={0.4} parties={VIF.haut} />
				<group position={[1.5, 2.45, 11.0]} rotation={[0, 0.3, 0.12 * k]}><Pelle /></group></>;}},
	{n: "21a", t: L(21) - 0.04, lieu: "cvPlace", vue: bust([0.2, 4.4, 11.4], 6, 11.0, 3.2, {flou: 3, tourne: -4, dy: 0.0}), sujet: [0.2, 4.4, 11.4], rayon: 2.6, ecl: EM({forcePerso: 1.7}), lp: lpM(), st: 1350,
		jeu: ({t, d}) => <><Pj nom="Me" tn={MERE_SAM_MAINS} t={t} p={[0.2, 0, 11.4]} lacet={0} qui="mere" expr={d < 0.5 ? "surpris" : "pleure"} a={poser(PORTE_BOITE)} boite={{ruban: "or", ouvert: lis(k01(d, 0, 0.3)), s: 0.8, fondLumiere: 0.8 * lis(k01(d, 0.1, 0.6)), lumiere: 2.5}} humeur="calme" vif={0.4} parties={VIF.haut} /></>},
	{n: "22a", t: L(22) - 0.04, lieu: "cvPlace", vue: bust([4.2, 4.5, 19.2], 160, 11.0, 3.2, {flou: 3, tourne: 4, dy: 0.0}), sujet: [4.2, 4.5, 19.2], rayon: 2.8, ecl: EM({forcePerso: 1.7}), lp: lpM(), st: 1350,
		jeu: ({t, d}) => <Pj nom="Sa" tn={SAM} t={t} p={[4.2, 0, 19.2]} lacet={200} expr={d < 0.4 ? "calme" : "sourire"} a={poser({brasD: [8, -4, 24], brasG: [8, -4, 24]})} humeur="calme" vif={0.4} parties={VIF.haut} />},
	{n: "22b", t: M(22, "Moi") - 0.06, lieu: "cvPlace", vue: {de: [1.0, 5.0, 32], vers: [0.4, 6.6, 13], a: [0.8, 4.8, 30.5], aVers: [0.4, 6.8, 13], fov: 46, flou: 0}, sujet: [0.4, 4.0, 16], rayon: 7, ecl: EM({forcePerso: 1.3}), lp: lpM(), st: 1350,
		jeu: ({t, d}) => {const k = lis(k01(d, 0.1, 0.9)), f = lis(k01(d, 0.3, 1.2));
			return <><Pj nom="Me" tn={MERE_SAM_MAINS} t={t} p={[mx(0.2, -0.7, f), 0, mx(12.4, 16.0, f)]} lacet={mx(0, 90, f)} expr="sourire" a={poser({brasD: [mx(8, 70, f), mx(0, 14, f), 40, 0, 0], brasG: [mx(8, 70, f), mx(0, 14, f), 40, 0, 0]})} humeur="joyeux" vif={0.5} parties={VIF.haut} />
				<Pj nom="Sa" tn={SAM} t={t} p={[mx(4.2, 0.9, f), 0, mx(19.2, 16.0, f)]} lacet={mx(200, -90, f)} expr="sourire" a={poser({brasD: [mx(8, 70, f), mx(0, 14, f), 40, 0, 0], brasG: [mx(8, 70, f), mx(0, 14, f), 40, 0, 0]})} humeur="joyeux" vif={0.5} parties={VIF.haut} />
				<Pj nom="Pi" tn={piaEtoile(t, 2)} t={t} p={[mx(-10, 3.0, k), 0, 17.6]} lacet={mx(90, 100, k)} expr="joie" a={k < 0.97 ? pose("courir", t, {vitesse: 1.15}) : poser({brasD: [60, 20, 20], brasG: [60, 20, 20]})} humeur="joyeux" vif={0.5} parties={VIF.tete} />
				<Banc p={[-10.0, 0, 13.0]} ry={20} /><Pj nom="An" tn={ANSELME_VIEUX} t={t} p={[-10.0, 0, 13.0]} lacet={20} expr="sourire" a={poser({...pose("assis", t), brasD: [60, 8, 100, 0, 0], brasG: [30, 8, 70, 0, 0]})} humeur="calme" vif={0.3} parties={VIF.assis} /></>;}},
];
const PLANS: PlanCV[] = [...PLANS_RAW].sort((a, b) => a.t - b.t);

// ---------------------------------------------------------------- scène
const idx = (t: number) => {let i = 0; for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j; return i;};
const Scene: React.FC<{t: number; repere?: boolean}> = ({t: tv, repere}) => {
	const pret = usePret4();
	const t = Math.min(tv, FIN_CV3 - 0.02), i = idx(t);
	const p = PLANS[i], fin = i + 1 < PLANS.length ? PLANS[i + 1].t : FIN_CV3, d = t - p.t, k = d / (fin - p.t);
	const Lx = LIEUX[p.lieu ?? "cvPlace"], O = Lx.O;
	const w = (q: V3) => V(q[0] + O[0], q[1] + O[1], q[2] + O[2]);
	const sv = pret ? p.suivi?.(t) : undefined;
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
		<Eclairage4 amb="nuit" {...Lx.ecl} {...e} cible={(sujet ?? cam).toArray() as V3} sujets={sujet ? [sujet] : []} rayon={p.rayon ?? 3} flou={vue.flou ?? 0} net={net} etal={{...(Lx.ecl.etal ?? {}), ...(e.etal ?? {})} as Eclairage4Props["etal"]} />
		{repere && sujet ? <mesh position={sujet} renderOrder={999}><sphereGeometry args={[0.72, 24, 16]} /><meshBasicMaterial color="#ff00ff" depthTest={false} toneMapped={false} /></mesh> : null}
		<group position={O}>
			<Lieu t={t} {...(p.lp?.(t) ?? {heure: 22})} />
			{pret && p.jeu({t, d, k, dur: fin - p.t})}
		</group>
	</>);
};

// ---------------------------------------------------------------- sous-titres, voiles, teintes, filtres, compositions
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
const COUL: [RegExp, string][] = [[/vert/i, "#58e08a"], [/bleu|glace/i, "#6fb8ff"], [/\bor\b|étoile/i, "#ffd93b"], [/suie|bonshommes|braise|minuit/i, "#ff9a3a"], [/blanc|ruban/i, "#ffffff"], [/vide|vides/i, "#cfe6ff"], [/lettre|nom|Sam/i, "#ffd93b"]];
const SousTitres: React.FC<{f: number}> = ({f}) => {
	const t = f / 30;
	let j = -1; for (let q = 0; q < BLOCS.length; q++) if (t >= BLOCS[q].debut - 0.03) j = q; else break;
	if (j < 0) return null;
	const b = BLOCS[j], suiv = BLOCS[j + 1];
	if (t > Math.min(b.fin + 0.55, suiv ? suiv.debut : 1e9)) return null;
	const pi = idx(t);
	const s = interpolate(Math.round((t - b.debut) * 30), [0, 3], [0.82, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
	const c = COUL.find(([r]) => r.test(b.m))?.[1] ?? "#ffffff";
	return (
		<AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: PLANS[pi].st ?? 1260}}>
			<div style={{transform: `scale(${s})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 104, lineHeight: 1, color: c, WebkitTextStroke: "16px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", textAlign: "center", maxWidth: 1000}}>{b.m}</div>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- voiles : flashs, teintes, souvenirs ; textes à l'écran ; compositions
const T_5C = M(5, "et") - 0.08;
const FLASHS: [number, string, number, number][] = [[T_BOOM - 0.02, "#ffb060", 0.55, 0.35], [T_5C + 0.12, "#ffe08a", 0.5, 0.4], [T_ENV + 0.85, "#ffe8b0", 0.5, 0.3], [L(18), "#fff0c0", 0.7, 0.45], [L(19) - 0.04, "#fff4e0", 0.6, 0.5]];
const TEINTES: [number, number, string, number][] = [[L(3) - 0.04, L(4) - 0.04, "#ffb840", 0.2], [T_BOOM, L(7) - 0.05, "#ff7a20", 0.1],
	[M(11, "Vert") - 0.1, M(11, "Bleu") - 0.12, "#2fe070", 0.12], [M(11, "Bleu") - 0.12, M(11, "Or") - 0.12, "#3a8cff", 0.12], [M(11, "Or") - 0.12, M(11, "Les") - 0.06, "#ffc030", 0.14],
	[L(19), LG[LG.length - 1].fin + 2, "#ffd8b0", 0.07]];
/** Souvenir de la partie 1 (Pia, les mains sous le sapin) : doux, chaud, un peu lumineux. */
const FILTRES: [number, number, string][] = [[L(3) - 0.04, L(4) - 0.04, "saturate(1.12) brightness(1.1) contrast(0.95) sepia(0.18)"]];
const filtreAt = (t: number) => FILTRES.find(([a, b]) => t >= a && t < b)?.[2];
const Voiles: React.FC<{t: number}> = ({t}) => {
	const fl = FLASHS.map(([t0, c, a, dd]) => (t >= t0 && t < t0 + dd ? {c, a: a * (1 - (t - t0) / dd)} : null)).filter(Boolean) as {c: string; a: number}[];
	const te = TEINTES.find(([a, b]) => t >= a && t < b);
	const souv = t >= L(3) - 0.04 && t < L(4) - 0.04;
	return <>
		{te && <AbsoluteFill style={{backgroundColor: te[2], opacity: te[3] * Math.min(1, (t - te[0]) / 0.12), mixBlendMode: "overlay"}} />}
		{souv && <><AbsoluteFill style={{background: "radial-gradient(ellipse at 50% 46%, rgba(255,214,140,0.0) 30%, rgba(60,30,0,0.5) 100%)"}} /><AbsoluteFill style={{background: "radial-gradient(ellipse at 50% 42%, rgba(255,222,150,0.22) 0%, rgba(255,222,150,0) 62%)", mixBlendMode: "screen"}} /></>}
		{fl.map((f, i) => <AbsoluteFill key={i} style={{backgroundColor: f.c, opacity: Math.min(1, f.a)}} />)}
	</>;
};
type Rep = {y?: number; t0: number; t1: number; txt: string; c?: string; coin?: boolean; fs?: number; bas?: boolean};
const REPS: Rep[] = [
	{t0: 0, t1: 0.84, txt: "MINUIT\nMOINS DIX", fs: 150},
	{t0: T_0G + 0.02, t1: L(1) - 0.05, txt: "MINUIT\nMOINS DIX", fs: 150},
	{t0: L(13) - 0.02, t1: M(13, "Il") - 0.1, txt: "23 H 59", coin: true, c: "#e8d9a8"},
	{t0: L(17) - 0.02, t1: L(18) - 0.15, txt: "POUR ANSELME", c: "#ffd93b", fs: 120},
	{t0: L(18) - 0.02, t1: L(18) + 0.55, txt: "MINUIT", c: "#ffd93b", fs: 200},
	{t0: LG[LG.length - 1].fin + 0.1, t1: FIN_CV3, txt: "FIN", bas: true, c: "#ffffff"},
];
const Reperes: React.FC<{t: number}> = ({t}) => {
	const r = REPS.find((q) => t >= q.t0 && t < q.t1);
	if (!r) return null;
	const u = Math.min(1, (t - r.t0) / 0.15), sc = 1 + 0.1 * (1 - u), fs = r.fs ?? 150;
	const trait = {fontFamily: "Outfit", fontWeight: 900, color: r.c ?? "#ffffff", WebkitTextStroke: "16px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", lineHeight: 1, whiteSpace: "pre-line"} as const;
	if (r.bas) return <AbsoluteFill style={{alignItems: "center", justifyContent: "flex-start", paddingTop: 1720}}><div style={{...trait, fontSize: 58, WebkitTextStroke: "10px #0d0d10", opacity: 0.85 * Math.min(1, (t - r.t0) / 0.4)}}>{r.txt}</div></AbsoluteFill>;
	if (r.coin) return <AbsoluteFill style={{alignItems: "flex-end", paddingTop: 70, paddingRight: 40}}><div style={{...trait, fontSize: 72, transform: `scale(${sc})`, transformOrigin: "top right"}}>{r.txt}</div></AbsoluteFill>;
	return <AbsoluteFill style={{alignItems: "center", paddingTop: r.y ?? 190}}><div style={{...trait, fontSize: fs, transform: `scale(${sc})`, textAlign: "center", maxWidth: 1000}}>{r.txt}</div></AbsoluteFill>;
};
const rendu = (t: number, repere = false) => (
	<AbsoluteFill style={{filter: filtreAt(t)}}>
		<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
			<Scene t={t} repere={repere} />
		</ThreeCanvas>
	</AbsoluteFill>
);
export const CadeauVideP3: React.FC = () => {
	const f = useCurrentFrame(), {fps} = useVideoConfig(), t = f / fps + 0.0007; // décalage infime : à t = 42,1333 s exactement une image sortait noire (valeur non définie quelque part)
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<Sequence durationInFrames={Math.round(DUREE_CV3 * 30)}>
				{rendu(t)}
				<Voiles t={t} />
				<Reperes t={t} /><SousTitres f={f} />
				<Audio src={staticFile(`ep/${SLUG}/voice.mp3`)} />
				{!(getInputProps() as {sansBruitages?: boolean}).sansBruitages && <Audio src={staticFile(`ep/${SLUG}/bruitages.mp3`)} />}
			</Sequence>
		</AbsoluteFill>
	);
};
export const DUREE_TOTALE_CV3 = Math.round(DUREE_CV3 * 30);
export const N_RELECTURE_CV3 = PLANS.length * 3;
export const PLANS_CV3 = PLANS.map((q) => ({n: q.n, t: q.t}));
const POS3 = [0.12, 0.5, 0.92];
export const RelectureCV3: React.FC<{pos?: number; liste?: [string, number][]; pas?: number; repere?: boolean; sansTexte?: boolean}> = ({pos, liste, pas, repere, sansTexte}) => {
	const f = useCurrentFrame(), N = PLANS.length;
	let i = f % N, u = pos ?? POS3[Math.floor(f / N) % 3];
	if (liste) {const e = liste[Math.min(f, liste.length - 1)]; i = Math.max(0, PLANS.findIndex((q) => q.n === e[0])); u = e[1];}
	let t = 0;
	if (pas) {t = Math.min(f * pas, FIN_CV3 - 0.02); i = idx(t); u = (t - PLANS[i].t) / ((i + 1 < N ? PLANS[i + 1].t : FIN_CV3) - PLANS[i].t);}
	else {const a = PLANS[i].t, b = i + 1 < N ? PLANS[i + 1].t : FIN_CV3; t = a + (b - a) * u;}
	if (repere) return <AbsoluteFill style={{backgroundColor: "#000"}}>{rendu(t, true)}</AbsoluteFill>;
	if (sansTexte) return <AbsoluteFill style={{backgroundColor: "#000"}}>{rendu(t)}</AbsoluteFill>;
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			{rendu(t)}
			<Voiles t={t} />
			<Reperes t={t} /><SousTitres f={Math.round(t * 30)} />
			<div style={{position: "absolute", top: 40, left: 40, fontSize: 90, fontFamily: "Outfit", fontWeight: 900, color: "#fff", WebkitTextStroke: "8px #000", paintOrder: "stroke fill"}}>{PLANS[i].n}<span style={{fontSize: 50}}> {Math.round(u * 100)}%</span></div>
		</AbsoluteFill>
	);
};
void [mix, pointerRire, sautille, rireVif, ABSENTS, BRAS_RUBAN, tete, MERE_SAM, SAM];
