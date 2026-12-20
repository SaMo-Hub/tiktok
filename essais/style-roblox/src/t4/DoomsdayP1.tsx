// « Doomsday » partie 1 (a50, Anime Cube, 20/12/2026). Même structure que Doomsday.tsx (a49) : un plan = {n, t, lieu, vue (repère LOCAL du lieu), jeu},
// une seule horloge (la voix : episodes/a50-doomsday-p1/{lignes,mots,bouche}.json). La bataille (lignes 9 à 19) vient de DoomsdayP1Sim.ts
// (simulation continue : les plans ne font que filmer). Plan : episodes/a50-doomsday-p1/plan-fabrication.md. Relecture : RelectureDDP1.
import React from "react";
import {AbsoluteFill, Audio, Sequence, getInputProps, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Angles4, Perso4, Perso4Props, repereMain4, usePret4} from "./Perso4";
import {Vif, propsVif} from "./PersoVif4";
import {VIF, cles, ajouter, COURBES, sautille, reception, tombeGenoux, lancerFeu} from "./Anim4";
import {Cam4, V, V3, Vue4, cibleVue} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {pose} from "./Poses4";
import {DDP1, ECL_DDP1, EspaceDD, Fragment, LIEUX_DDP1, VilleRuinesDD} from "./LieuxDoomsdayP1";
import {THOR, fatalis, marteauThor, TenueDD} from "./TroupeDoomsday";
import {BEN, CAP, JOHNNY, PANTHERE, REED, SPIDEY, SPIDEY_DECHIRE, STRANGE, SUE, torche, wolverine} from "./TroupeDoomsdayP1";
import {BouclierCap, Embrase, Invisible} from "./ObjetsDoomsdayP1";
import {PeauBanane, PoubelleRue, TroneP1} from "./ObjetsDoomsdayP1Ep";
import {Marteau} from "./AccessoiresDoomsday";
import {ArcsArmure, BrasElastique, ChampForce, EclairDD, FlammesCorps, FumeeVerte, JetFlammes, PortailStrange, SignalCiel, Terre, TerreCubes, TerresAlignees, TirToile} from "./FXDoomsday";
import {Anneau5, Eclats5, Etincelles5, HaloFX, Poussiere5} from "./FX5";
import {choc, gros, vif} from "./FlammeBlanche";
import {
	ABSENTS, DUREE, F, FIN, IDS, L, M, ME, MOTS, NB_LIGNES, Spec, T_B0, T_CLANG, T_DOIGT, T_ECL, T_FEU, T_GRAZE, T_HITS, T_LACHE, T_LANCE, T_NOIR, T_OFF, T_RET, T_RET_HIT, T_RETOUR0, T_STAMP, T_STRIKE, T_THOR_J, T_TOR,
	T_VERT0, T_VERTYEUX0, acteursBataille, bouclierEtat, fatalisSpec, k01, kRetour, kVert, lis, marteauLibre, mx, spideyPos, strangePortail, thorPos, THOR_FRAPPE, vertYeux,
} from "./DoomsdayP1Sim";
import bouches from "../../episodes/a50-doomsday-p1/bouche.json";

const SLUG = "a50-doomsday-p1";
export {ABSENTS};
const B = bouches as unknown as Record<string, string>;
const brut = (s: string, i: number) => (i >= 0 && i < s.length ? (s.charCodeAt(i) - 48) / 9 : 0);
const en = (qui: string, t: number) => {
	const s = B[qui]; if (!s) return 0;
	const i = Math.round(t * 30), m = (j: number) => Math.max(brut(s, j - 2), brut(s, j - 1), brut(s, j), brut(s, j + 1), brut(s, j + 2));
	return (m(i - 1) + 2 * m(i) + m(i + 1)) / 4;
};
const S3 = Math.sin;
const rad = THREE.MathUtils.degToRad;
const ease = (x: number) => lis(Math.min(1, Math.max(0, x)));
const sortie = COURBES.sortie;
const arcY = (k: number, h: number) => h * 4 * k * (1 - k);
const Vl = DDP1.ville, Es = DDP1.espace;

// ---------------------------------------------------------------- acteurs
const handOf = (pv: Perso4Props, cote: 1 | -1): V3 => {const m = new THREE.Vector3().setFromMatrixPosition(repereMain4(pv, cote)); return [m.x, m.y, m.z];};
const specProps = (s: Spec): Perso4Props & Vif => {
	const {tn, t, p, lacet, ampl = 0.35, humeur = "calme", vif: v = 0.9, parties = VIF.debout, nom, expr, a, parle, regard} = s;
	return {...tn, nom, t, pos: p, lacet, ampl, humeur, vif: v, parties, expr: expr as Perso4Props["expr"], a, parle, regard} as Perso4Props & Vif;
};
const mainDe = (s: Spec, cote: 1 | -1, d = 0): V3 => {const m = new THREE.Vector3(0, -d, 0).applyMatrix4(repereMain4(propsVif(specProps(s)), cote)); return [m.x, m.y, m.z];};
const Pj: React.FC<{s: Spec}> = ({s}) => {
	if (s.vis === false) return null;
	let node: React.ReactNode = <Perso4 {...propsVif(specProps(s))} />;
	if (s.invis && s.invis > 0.01) node = <Invisible k={s.invis} t={s.t}>{node}</Invisible>;
	if (s.feu && s.feu > 0.01) node = <><Embrase k={s.feu}>{node}</Embrase><FlammesCorps centre={s.p} t={s.t} vert={s.vertFeu ? 1 : 0} s={s.tn.taille ?? 1} lacet={s.lacet} /></>;
	return <>{node}</>;
};
const BR: Angles4 = {brasD: [8, 8, 20, 0, 0], brasG: [8, 8, 20, 0, 0]};
const mk = (nom: string, tn: TenueDD, t: number, p: V3, lacet: number, a: Angles4, o: Partial<Spec> = {}): Spec => ({nom, tn, t, p, lacet, a, expr: "neutre", humeur: "calme", vif: 0.7, parties: VIF.corps, ...o});

// ---------------------------------------------------------------- lumières et vues
type Ecl = Partial<Eclairage4Props>;
const EV = (extra: Ecl = {}): Ecl => ({...ECL_DDP1.ville, forcePerso: 1.5, ...extra});
const ET = (extra: Ecl = {}): Ecl => ({...ECL_DDP1.trone, forcePerso: 1.5, ...extra});
const EE = (extra: Ecl = {}): Ecl => ({...ECL_DDP1.espace, forcePerso: 1.4, ...extra});
type Vue = {de: V3; vers: V3; a?: V3; aVers?: V3; fov?: number; flou?: number; penche?: number};
type Lieu = "espace" | "ville";
type Ctx = {t: number; d: number; k: number; dur: number; AB: () => Spec[]};
type PlanDP = {n: string; t: number; lieu?: Lieu; vue: Vue; sujet?: V3 | null; rayon?: number; ecl?: Ecl | ((t: number) => Ecl); chocs?: number[]; st?: number; lp?: (t: number) => Record<string, unknown>;
	suivi?: (t: number) => {de: V3; vers: V3; fov?: number; flou?: number}; sujetF?: (t: number) => V3; jeu: (c: Ctx) => React.ReactNode};
const vers = (t: number, de: V3, ve: V3, fov = 46, flou = 0): Vue => ({de, vers: ve, fov, flou});
void vers;

// ---------------------------------------------------------------- temps clés des plans plus anciens (lignes 0 à 8)
const T_CHOC = M(1, "choc") - 0.02;
const kCubes = (t: number) => mx(0, 0.7, sortie(k01(t, T_CHOC, T_CHOC + 1.7)));
const T_MIEN = M(3, "mien") + 0.05;
const T_SIG = M(4, "appelé", 0.3);
const T_OPEN = M(5, "ouvert");
const T_P0 = M(5, "arrivés") - 0.55;
const T_6A = M(6, "par") - 0.05, T_6B = M(6, "Black") + 0.05, T_W0 = M(6, "Wolverine") - 0.1, T_BIN = T_W0 + 0.4, T_POP = Math.max(T_BIN + 0.55, ME(6, "porte") - 1.05);
const T_7A0 = L(7), T_7A1 = M(7, "univers");
const T_ELAS = M(7, "élastique") - 0.45, T_INV = M(7, "invisible") - 0.5, T_IGN = M(7, "feu") - 0.25, T_CLAP = Math.max(ME(7, "parle") - 0.15, M(7, "rocher") + 0.3);
const T_SW0 = L(8) - 0.25, T_REL = M(8, "En") + 0.05, T_CRASH = T_REL + 0.36;
const WALK_Z0 = -19, WALK_Z1 = -8.5;
const FF_X = {reed: -4.5, sue: -1.5, johnny: 1.5, ben: 5};
const ANCRE: V3 = [-13.2, 34, 0];
const SP_S: V3 = [-9, 14, 24], SP_E: V3 = [0.5, 5.6, -1];
const norm3 = (v: V3): V3 => {const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l];};
const slerp3 = (a: V3, b: V3, k: number): V3 => {const d = Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])), th = Math.acos(d), s = Math.sin(th) || 1, A = Math.sin((1 - k) * th) / s, Bq = Math.sin(k * th) / s; return [A * a[0] + Bq * b[0], A * a[1] + Bq * b[1], A * a[2] + Bq * b[2]];};
const spideySwing = (t: number): V3 => {
	const RR = Math.hypot(SP_S[0] - ANCRE[0], SP_S[1] - ANCRE[1], SP_S[2] - ANCRE[2]);
	const s0 = norm3([SP_S[0] - ANCRE[0], SP_S[1] - ANCRE[1], SP_S[2] - ANCRE[2]]), s1 = norm3([SP_E[0] - ANCRE[0], SP_E[1] - ANCRE[1], SP_E[2] - ANCRE[2]]);
	if (t < T_REL) {const k = Math.pow(k01(t, T_SW0, T_REL), 1.15), u = slerp3(s0, s1, k); return [ANCRE[0] + u[0] * RR, ANCRE[1] + u[1] * RR, ANCRE[2] + u[2] * RR];}
	const ben: V3 = [FF_X.ben - 0.2, 4.0, WALK_Z1 + 1.2], k = k01(t, T_REL, T_CRASH);
	return [mx(SP_E[0], ben[0], k), mx(SP_E[1], ben[1], k) - 0.6 * S3(Math.PI * k), mx(SP_E[2], ben[2], k)];
};
const spideyGlisse = (t: number): V3 => {const k = k01(t, T_CRASH, T_CRASH + 0.5); return [FF_X.ben - 0.15, mx(4.0, 0, k * k), WALK_Z1 + 1.15 + 0.5 * sortie(k01(t, T_CRASH + 0.3, T_CRASH + 0.7))];};

// ---------------------------------------------------------------- plans
const FOUR = (t: number, k = 0): Spec[] => {
	const walk = (g: number, a: Angles4 = {}) => ajouter(pose("marcher", t + g * 0.3, {vitesse: 0.8, sol: false}), a, ["cou", "taille"]);
	const mkw = (nom: string, tn: TenueDD, x: number, g: number): Spec => {
		const kw = ease((t - T_7A0 - 0.15) / (T_7A1 - T_7A0)), z = t < T_7A1 + 0.3 ? mx(WALK_Z0, WALK_Z1, kw) : WALK_Z1, marche = t < T_7A1 + 0.1;
		return mk(nom, tn, t, [x, 0, z], 0 + (g - 1.5) * 4, marche ? walk(g) : ajouter(pose("repos", t, {sol: true}), {}), {expr: "determine", parties: marche ? VIF.haut : VIF.corps, vif: 0.8});
	};
	void k;
	return [mkw("reed", REED, FF_X.reed, 0), mkw("sue", SUE, FF_X.sue, 1), mkw("johnny", JOHNNY, FF_X.johnny, 2), mkw("ben", BEN, FF_X.ben, 3)];
};
// lignes 7b-7f : chaque pouvoir à son tour, le même quartet à (z −8,5)
const reed7 = (t: number): Spec => {
	const u = t - T_ELAS, tend = ease(u / 0.22) * (1 - ease((u - 0.6) / 0.25));
	const a = cles(t, [{u: -99, a: {...BR, cou: [-14, 0, 0]}}, {u: T_ELAS - 0.15, d: 0.15, c: "sortie", a: {brasD: [6, 40, 40], brasG: [8, 8, 20], taille: [0, 0, 6]}}, {u: T_ELAS + 0.05, d: 0.12, c: "claque", a: {brasD: [92, 78, 6, 0, 0], brasG: [8, 8, 20], taille: [0, 0, -10], cou: [0, -30, 0]}}, {u: T_ELAS + 0.85, d: 0.3, c: "doux", a: {...BR, cou: [-6, 0, 0]}}]);
	void tend;
	return mk("reed", REED, t, [FF_X.reed, 0, WALK_Z1], 0, a, {expr: "determine", parties: VIF.souffle, vif: 0.5});
};
const sue7 = (t: number): Spec => {
	const u = t - T_INV, inv = ease(u / 0.4) * (1 - ease((u - 0.9) / 0.4));
	const x = u < 0.65 ? FF_X.sue : 3.4;
	return mk("sue", SUE, t, [x, 0, u < 0.65 ? WALK_Z1 : WALK_Z1 - 1.5], 0, cles(t, [{u: -99, a: {...BR, cou: [-4, 12, 0]}}, {u: T_INV + 0.75, d: 0.2, c: "sortie", a: {brasD: [96, 26, 10, 0, 0], brasG: [96, 26, 10, 0, 0], taille: [-4, 0, 0]}}]), {expr: "determine", invis: inv, parties: VIF.souffle, vif: 0.6});
};
const johnny7 = (t: number): Spec => {
	const k = ease((t - T_IGN) / 0.25), up = t > T_IGN ? 2 * ease((t - T_IGN - 0.1) / 0.5) : 0;
	const a = cles(t, [{u: -99, a: {...BR, cou: [-4, 0, 0]}}, {u: T_IGN - 0.25, d: 0.2, c: "sortie", a: {brasD: [40, 40, 50], brasG: [40, 40, 50], taille: [6, 0, 0], jambeD: [-10, 24, 0, 6], jambeG: [-6, 20, 0, 6]}}, {u: T_IGN, d: 0.1, c: "claque", a: {brasD: [60, 80, 20], brasG: [60, 80, 20], taille: [-6, 0, 0], cou: [-14, 0, 0], jambeD: [-6, 8, 0, 6], jambeG: [-6, 8, 0, 6]}}]);
	return mk("johnny", t < T_IGN ? JOHNNY : torche(false), t, [FF_X.johnny, up, WALK_Z1], 0, a, {expr: "moqueur", feu: k, parties: VIF.souffle, vif: 0.6});
};
const ben7 = (t: number): Spec => {
	const clap = cles(t, [{u: -99, a: {...BR, cou: [-6, 0, 0]}}, {u: T_CLAP - 0.5, d: 0.3, c: "sortie", a: {brasD: [60, -30, 80, 30], brasG: [60, -30, 80, 30], taille: [-4, 0, 0]}}, {u: T_CLAP, d: 0.08, c: "claque", a: {brasD: [74, 6, 104, 30], brasG: [74, 6, 104, 30], taille: [6, 0, 0]}}]);
	return mk("ben", BEN, t, [FF_X.ben, 0, WALK_Z1], t < M(8, "Et") ? 0 : 180, clap, {expr: t < T_CLAP ? "mepris" : "neutre", parties: VIF.souffle, vif: 0.5});
};

// Strange (ligne 5) : mains croisées puis bras qui s'ouvrent en cercle ; le premier portail naît de ses mains
const strange5 = (t: number): Spec => {
	const a = cles(t, [{u: -99, a: pose("brasCroises", t)}, {u: T_OPEN - 0.3, d: 0.25, c: "sortie", a: {...pose("brasCroises", t), brasD: [60, 6, 100, 40, 30], brasG: [60, 6, 100, 40, 30]}}, {u: T_OPEN, d: 0.2, c: "sortie", a: {brasD: [100, 62, 30], brasG: [104, 70, 24], taille: [-2, 0, 0], cou: [-4, 0, 0]}}]);
	return mk("strange", STRANGE, t, [0, 0, 6], -18, a, {expr: "determine", parties: VIF.corps, vif: 0.7});
};
// Captain sur le toit (ligne 4)
const capToit = (t: number): Spec => {
	const ANTIC: Angles4 = {racine: [0, 10, 0], taille: [10, 0, 0], brasG: [40, 10, 80], brasD: [20, 10, 30], jambeD: [-20, 50, 0, 8], jambeG: [-10, 44, 0, 8], cou: [-4, 0, 0]};
	const HAUT: Angles4 = {brasG: [172, 10, 10], brasD: [10, 10, 20], taille: [-6, 0, 0], jambeD: [-8, 20, 0, 8], jambeG: [4, 16, 0, 8], cou: [-20, 0, 0], racine: [0, -4, 0]};
	const a = cles(t, [{u: -99, a: {...BR, brasG: [20, 10, 50], cou: [-8, 0, 0]}}, {u: T_SIG - 0.45, d: 0.3, c: "sortie", a: ANTIC}, {u: T_SIG, d: 0.12, c: "claque", a: HAUT}]);
	return mk("cap", CAP, t, [Vl.bordToit[0] - 0.6, Vl.toit[1], 11], 160, a, {expr: "determine", parties: VIF.souffle, vif: 0.6});
};

// ---- ligne 6 : les arrivées
const thor6 = (t: number): Spec => {
	const u = t - T_6A;
	const a = cles(t, [{u: -99, a: {racine: [0, 0, 0]}}, {u: T_6A, d: 0.01, a: (x) => reception(x, {super: true, releve: 1.1})}]);
	return mk("thor", {...THOR, objetD: marteauThor(-90, u < 0.8 ? 1 : 0.0, t)} as TenueDD, t, [-3, 0, -16], 30, a, {expr: "determine", parties: VIF.souffle, vif: 0.5, vis: t >= T_6A - 0.02});
};
const panth6 = (t: number): Spec => {
	const u = t - T_6B, k = k01(u, 0, 0.75), AIR: Angles4 = {racine: [0, 18, 0], taille: [10, 0, 0], brasD: [120, 40, 40, 20], brasG: [110, 30, 44, 20], jambeD: [-64, 96, 0, 8], jambeG: [-34, 70, 0, 8], cou: [-6, 0, 0]};
	const a = cles(t, [{u: -99, a: AIR}, {u: T_6B + 0.75, d: 0.01, a: (x) => reception(x - T_6B - 0.75, {super: true, releve: 1.0})}, {u: T_6B + 1.9, d: 0.5, c: "doux", a: {...BR, brasD: [50, 30, 70, 10, 0], brasG: [50, 30, 70, 10, 0], jambeD: [-26, 40, 0, 8], jambeG: [8, 30, 0, 8], taille: [8, 0, 0]}}]);
	const p: V3 = [5.5, mx(4.2, 0, Math.pow(k, 1.7)) + arcY(k, 1.0), mx(-15.0, -9.5, k)];
	return mk("panthere", PANTHERE, t, p, 0, a, {expr: "determine", parties: VIF.souffle, vif: 0.5, vis: t >= T_6B - 0.02});
};
const wolv6 = (t: number): Spec => {
	const bin = Vl.poubelle, fall = k01(t, T_W0, T_BIN), pop = k01(t, T_POP, T_POP + 0.5);
	const sortie6 = ease((t - (T_POP + 0.4)) / 0.15);
	let p: V3, a: Angles4, lacet = -60;
	const BAS: Angles4 = {racine: [0, 176, 0], brasD: [20, 30, 10], brasG: [20, 30, 10], jambeD: [-10, 20, 0, 6], jambeG: [-6, 14, 0, 6]};
	if (t < T_BIN) {p = [mx(bin[0] + 0.3, bin[0] + 0.2, fall), mx(8.4, 2.6, fall * fall), bin[2]]; a = {...BAS, jambeD: [-30 * S3(t * 25), 30, 0, 6], jambeG: [30 * S3(t * 25), 30, 0, 6]};}
	else if (t < T_POP) {const g = t - T_BIN; p = [bin[0] + 0.2, 2.6 + 0.12 * Math.exp(-g * 6) * S3(g * 28), bin[2]]; a = {...BAS, jambeD: [-40 * S3(g * 22), 36, 0, 6], jambeG: [40 * S3(g * 22 + 1.5), 36, 0, 6], brasD: [150, 30, 10], brasG: [150, 30, 10]};}
	else {
		const flip = ease(pop / 0.55), q = k01(t, T_POP, T_POP + 0.7);
		p = [mx(bin[0] + 0.2, bin[0] - 1.8, sortie(q)), mx(2.6, 0, q * q) + arcY(q, 2.6) * (q < 1 ? 1 : 0), mx(bin[2], bin[2] + 1.4, sortie(q))]; lacet = mx(-60, -38, flip);
		a = {...BAS, racine: [0, mx(176, 0, flip), 0], brasD: [mx(150, 70, flip), 30, 90, 10, 0], brasG: [mx(150, 70, flip), -30, 90, 10, 0], taille: [mx(0, 10, flip), 0, 0], jambeD: [-20, 40, 0, 8], jambeG: [8, 30, 0, 8]};
	}
	const base = wolverine(sortie6, sortie6 > 0.3 && sortie6 < 0.8 ? 1 : 0.0);
	const tn: TenueDD = t >= T_BIN - 0.1 && t < T_POP + 1.6 ? {...base, extraTete: <>{base.extraTete}<PeauBanane /></>} : base;
	return mk("wolv", tn, t, p, lacet, a, {expr: t > T_POP ? "colere" : "choque", parties: VIF.souffle, vif: 0.4, vis: t >= T_W0 - 0.02});
};

// ---- ligne 8 : Spider-Man en retard
const spidey8 = (t: number): Spec => {
	let p: V3, a: Angles4, lacet = 180;
	const SWING: Angles4 = {brasD: [165, 10, 0, 0, 0], brasG: [30, 20, 60], jambeD: [10, 30, 0, 6], jambeG: [-24, 44, 0, 6], racine: [0, -12, 0], taille: [-4, 0, 0], cou: [-10, 0, 0]};
	const FLY: Angles4 = {brasD: [140, 40, 10], brasG: [140, 40, 10], jambeD: [-10, 40, 0, 6], jambeG: [-24, 50, 0, 6], racine: [0, 24, 0], taille: [10, 0, 0], cou: [-6, 0, 0]};
	const STUCK: Angles4 = {brasD: [150, 70, 6], brasG: [150, 70, 6], jambeD: [0, 36, 0, 4], jambeG: [0, 36, 0, 4], racine: [0, 0, 0], taille: [-4, 0, 0], cou: [-20, 0, 0]};
	if (t < T_REL) {const q = spideySwing(t), qq = spideySwing(t + 0.02); p = [q[0], q[1] - 3.2, q[2]]; lacet = Math.atan2(qq[0] - q[0], qq[2] - q[2]) * 180 / Math.PI; a = SWING;}
	else if (t < T_CRASH) {const q = spideySwing(t); p = [q[0], q[1] - 3.2 * (1 - k01(t, T_REL, T_CRASH)) * 0 - 2.6, q[2]]; a = cles(t, [{u: -99, a: SWING}, {u: T_REL, d: 0.12, c: "sortie", a: FLY}]); lacet = 180;}
	else if (t < T_CRASH + 0.5) {const g = spideyGlisse(t); p = [g[0], g[1] - 2.6, g[2]]; a = STUCK;}
	else {const g = spideyGlisse(T_CRASH + 0.5); p = [g[0] + 0.1, 0, g[2]]; a = cles(t, [{u: -99, a: STUCK}, {u: T_CRASH + 0.5, d: 0.35, c: "sortie", a: () => pose("chuteArriere", t - T_CRASH - 0.5)}, {u: M(8, "Évidemment") - 0.05, d: 0.25, c: "doux", a: {...pose("chuteArriere", 2.0), brasD: [150, 20, 40, 0, 0], taille: [12, 0, 0]}}]); lacet = 0;}
	return mk("spidey", SPIDEY, t, p, lacet, a, {expr: t > T_CRASH ? "choque" : "determine", parties: VIF.souffle, vif: 0.4, humeur: "tendu"});
};
const ben8 = (t: number): Spec => mk("ben", BEN, t, [FF_X.ben, 0, WALK_Z1], 180 - 160 * ease((t - (M(8, "Évidemment") - 0.45)) / 0.3), cles(t, [{u: -99, a: {...BR, cou: [-6, 0, 0]}}, {u: M(8, "Évidemment") - 0.3, d: 0.3, c: "doux", a: {...BR, cou: [36, 0, 0], taille: [8, 0, 0]}}]), {expr: t > T_CRASH ? "mepris" : "neutre", parties: VIF.souffle, vif: 0.45});

// ---------------------------------------------------------------- la bataille : acteurs et effets
const HEROS_VIS = (AB: Spec[], montre?: string[]) => AB.filter((s) => !montre || montre.includes(s.nom));
const Bataille: React.FC<{AB: Spec[]; t: number; montre?: string[]; sansFatalis?: boolean; yeux?: number; fat?: Partial<Spec>}> = ({AB, t, montre, sansFatalis, yeux = 0.6, fat}) => (
	<>{HEROS_VIS(AB, montre).map((s) => <Pj key={s.nom} s={s} />)}{!sansFatalis && <Pj s={{...fatalisSpec(t, yeux), ...fat}} />}</>
);
const sp = (AB: Spec[], nom: string) => AB.find((s) => s.nom === nom)!;
const Effets: React.FC<{AB: Spec[]; t: number; portails?: boolean}> = ({AB, t, portails}) => {
	const fa = fatalisSpec(t), thor = sp(AB, "thor"), torchi = sp(AB, "torche"), cap = sp(AB, "cap"), strange = sp(AB, "strange");
	const out: React.ReactNode[] = [];
	const chestF: V3 = [F[0], 4.0, F[2] + 0.6];
	// portails de Strange
	const rP = strangePortail(t);
	if (portails && rP > 0.02) [1, -1].forEach((c) => {const h = mainDe(strange, c as 1 | -1, 0.3); out.push(<PortailStrange key={"ps" + c} p={[h[0], h[1], h[2] + 0.5]} r={rP} k={1} t={t} lumiere={10} n={160} />);});
	// la foudre de Thor entre dans l'armure
	const hM = mainDe(thor, -1, 0.2), hammer: V3 = [hM[0], hM[1] + 0.3, hM[2] - 0.6];
	if (t > T_ECL - 0.02 && t < T_ECL + 1.3) {
		out.push(<EclairDD key="eb1" de={[hammer[0], 80, hammer[2]]} vers={hammer} age={t - T_ECL} dur={0.3} c="#7ab8ff" w={0.3} lumiere={40} seed={4} />);
		out.push(<EclairDD key="eb2" de={hammer} vers={chestF} age={t - (T_ECL + 0.1)} dur={0.35} c="#7ab8ff" w={0.22} branches={2} lumiere={80} seed={7} />);
		out.push(<ArcsArmure key="arc" centre={F} h={6.4} age={t - (T_ECL + 0.15)} dur={0.9} c="#7ab8ff" />);
		out.push(<Anneau5 key="ab" p={[F[0], 3, F[2] + 1]} age={t - T_ECL} rayon={9} c="#bcd8ff" />);
		out.push(<Etincelles5 key="eb" p={chestF} age={t - T_ECL} n={30} vitesse={9} dur={0.8} c="#9fd0ff" seed={2} />);
	}
	// l'éclair vert ressort vers Thor
	if (t > T_RET - 0.05 && t < T_RET + 1.2) {
		const hp = mainDe(fa, -1, 0.1), tc: V3 = [THOR_FRAPPE[0], 3.6, THOR_FRAPPE[2]];
		out.push(<EclairDD key="ev" de={hp} vers={tc} age={t - T_RET} dur={0.5} c="#5aff6a" w={0.2} branches={3} lumiere={70} seed={11} />);
		out.push(<Anneau5 key="av" p={[tc[0], 2.6, tc[2]]} age={t - T_RET_HIT} rayon={8} c="#8affa0" />);
		out.push(<Etincelles5 key="ev2" p={tc} age={t - T_RET_HIT} n={26} vitesse={10} dur={0.9} c="#9aff9a" seed={5} />);
	}
	// le marteau lâché
	const ml = marteauLibre(t);
	if (ml) out.push(<group key="ml" position={ml.p}><group rotation={[ml.roule, 0.5, 0]}><Marteau cadre="libre" lueur={0.5} t={t} s={1} /></group></group>);
	// jet de flammes de la Torche : orange, vert, retour
	if (t > T_FEU - 0.3 && t < T_TOR + 0.25) {
		const hp = mainDe(torchi, -1, 0.3);
		out.push(<JetFlammes key="jet" de={hp} vers={[F[0] + 0.3, 3.3, F[2] + 1.0]} age={t - (T_FEU - 0.25)} vert={kVert(t)} retour={kRetour(t)} t={t} lumiere={30} />);
		if (t > T_RETOUR0) out.push(<Etincelles5 key="ef" p={mainDe(fa, 1, 0.2)} age={(t - T_RETOUR0) % 0.5} n={14} vitesse={5} dur={0.5} c="#7aff6a" seed={9} />);
	}
	if (t > T_TOR - 0.02 && t < T_TOR + 1.0) out.push(<Anneau5 key="at" p={[torchi.p[0], 2.5, torchi.p[2]]} age={t - T_TOR} rayon={7} c="#8aff70" />);
	// le bouclier
	const bm = bouclierEtat(t, mainDe(cap, 1, -0.3), mainDe(fa, -1, 0.34));
	if (bm) out.push(<group key="bc" position={bm.p} rotation={[bm.rot[0], 0, bm.spin]}><BouclierCap eclat={bm.pose === "doigt" && t < T_DOIGT + 0.15 ? 1 : 0} /></group>);
	if (t > T_DOIGT - 0.02 && t < T_DOIGT + 0.7) {const h = mainDe(fa, -1, 0.34); out.push(<Etincelles5 key="bs" p={h} age={t - T_DOIGT} n={22} vitesse={8} dur={0.6} c="#fff0b0" seed={13} />, <Anneau5 key="ba" p={h} age={t - T_DOIGT} rayon={3} c="#ffffff" />);}
	if (t > T_CLANG - 0.02 && t < T_CLANG + 0.7) out.push(<Etincelles5 key="bg" p={[F[0] + 0.5, 0.4, F[2] + 1.9]} age={t - T_CLANG - 0.3} n={14} vitesse={6} dur={0.6} c="#ffe8a0" seed={3} />);
	// le talon : onde verte et éclairs vers chaque héros touché
	if (t > T_STAMP - 0.02 && t < T_STAMP + 1.6) out.push(<Anneau5 key="st" p={[F[0], 0.3, F[2]]} age={t - T_STAMP} rayon={15} dur={0.9} c="#5aff6a" />, <Anneau5 key="st2" p={[F[0], 0.3, F[2]]} age={t - T_STAMP - 0.15} rayon={11} dur={0.9} c="#c8ffc8" />);
	(["panthere", "wolv", "ben", "strange", "cap", "reed", "sue"] as const).forEach((id, i) => {
		const th = T_HITS[id], hero = sp(AB, id === "wolv" ? "wolv" : id), bs: V3 = [hero.p[0], 3.4, hero.p[2]];
		if (t > th - 0.2 && t < th + 0.5) out.push(<EclairDD key={"es" + id} de={[F[0], 5.4, F[2] + 0.5]} vers={[bs[0], Math.max(3, hero.p[1] + 3), bs[2]]} age={t - (th - 0.14)} dur={0.3} c="#5aff6a" w={0.2} branches={2} lumiere={35} seed={20 + i} />);
	});
	if (t > T_GRAZE - 0.2 && t < T_GRAZE + 0.4) {const sp8 = sp(AB, "spidey"); out.push(<EclairDD key="eg" de={[F[0], 5.4, F[2] + 0.5]} vers={[sp8.p[0] + 1.6, 2.6, sp8.p[2] - 0.4]} age={t - (T_GRAZE - 0.12)} dur={0.3} c="#5aff6a" w={0.2} branches={1} lumiere={25} seed={31} />);}
	if (t > T_STAMP) out.push(<FumeeVerte key="fm" centre={[0, 0, -38]} t={t} k={ease((t - T_STAMP - 0.2) / 1.8)} />);
	return <>{out}</>;
};

// ---------------------------------------------------------------- plans
const SM = (t: number, c: V3, d = 9.5, h = 4.7, dx = -1.4): {de: V3; vers: V3; fov: number; flou: number} => ({de: [c[0] + dx, h, c[2] - d], vers: [c[0], h - 0.3, c[2]], fov: 32, flou: 5});
const PLANS_RAW: PlanDP[] = [
	// ======================================== ligne 0 : les milliers d'univers
	{n: "0a", t: 0, lieu: "espace", vue: {de: [9, 3.5, -16], vers: [-2, 0, -120], a: [5, 2.5, -24], aVers: [-2, 0, -120], fov: 46}, sujet: null, ecl: EE(), st: 1400, jeu: ({t}) => <TerresAlignees o={Es.file} t={t} />},
	{n: "0a2", t: M(0, "seul") - 0.25, lieu: "espace", vue: {de: [-9, 1.6, -22], vers: [0, 0, -110], a: [-5, 2.2, -32], aVers: [0, 0, -120], fov: 50}, sujet: null, ecl: EE(), st: 1400, jeu: ({t}) => <TerresAlignees o={Es.file} t={t} />},
	{n: "0b", t: M(0, "Il", 0, 1) - 0.05, lieu: "espace", vue: {de: [70, 26, -40], vers: [0, 0, -160], a: [60, 22, -70], aVers: [0, 0, -160], fov: 40}, sujet: null, ecl: EE(), st: 1400, jeu: ({t}) => <TerresAlignees o={Es.file} t={t} />},
	{n: "0c", t: M(0, "Empilés") - 0.05, lieu: "espace", vue: {de: [14, 2, -60], vers: [0, 0, -90], a: [14, 2, -110], aVers: [0, 0, -140], fov: 46}, sujet: null, ecl: EE(), st: 1400, jeu: ({t}) => <TerresAlignees o={Es.file} t={t} />},

	// ======================================== ligne 1 : les chocs
	{n: "1a", t: L(1) - 0.04, lieu: "espace", vue: {de: [4, 5, -10], vers: [4, 0, -40], a: [3, 4, -14], aVers: [4, 0, -40], fov: 60}, sujet: null, ecl: EE(), st: 1400,
		jeu: ({t}) => {const k = Math.pow(k01(t, T_CHOC - 1.5, T_CHOC), 2.2), x = mx(26, Es.choc[0] + 8.0, k), x2 = t < T_CHOC ? x : Es.choc[0] + 8 + 7 * sortie(k01(t, T_CHOC, T_CHOC + 1.5));
			return <><TerreCubes p={Es.choc} k={kCubes(t)} choc={[1, 0, 0]} t={t} /><Terre p={[x2, 0.2, Es.choc[2]]} seed={14} rot={t * 0.2} /></>;}},
	{n: "1b", t: T_CHOC - 0.14, lieu: "espace", vue: {de: [-3, 3, -26], vers: [4, 0, -40], a: [-4, 4, -29], aVers: [4, 0, -40], fov: 52}, sujet: null, ecl: EE(), chocs: [T_CHOC], st: 1400,
		jeu: ({t}) => {const k = Math.pow(k01(t, T_CHOC - 1.5, T_CHOC), 2.2), x2 = t < T_CHOC ? mx(26, Es.choc[0] + 8, k) : Es.choc[0] + 8 + 7 * sortie(k01(t, T_CHOC, T_CHOC + 1.5)), a = t - T_CHOC;
			return <><TerreCubes p={Es.choc} k={kCubes(t)} choc={[1, 0, 0]} t={t} /><Terre p={[x2, 0.2, Es.choc[2]]} seed={14} rot={t * 0.2} />
				{a > 0 && a < 0.4 && <HaloFX p={[Es.choc[0] + 4, 0.3, Es.choc[2] + 3]} c="#ffffff" s={18} o={0.3 * (1 - a / 0.4)} />}
				{a > 0 && <Anneau5 p={[Es.choc[0] + 4, 0, Es.choc[2]]} age={a} rayon={16} c="#ffffff" vertical />}</>;}},
	{n: "1c", t: M(1, "efface") - 0.05, lieu: "espace", vue: {de: [-6, 6, -14], vers: [0, 0, -40], a: [-10, 8, -6], aVers: [0, 0, -40], fov: 50}, sujet: null, ecl: EE(), st: 1400,
		jeu: ({t}) => <><TerreCubes p={Es.choc} k={kCubes(t)} choc={[1, 0, 0]} t={t} /><Terre p={[Es.choc[0] + 8 + 7 * sortie(k01(t, T_CHOC, T_CHOC + 1.5)), 0.2, Es.choc[2]]} seed={14} rot={t * 0.2} /></>},

	// ======================================== lignes 2-3 : Fatalis sur son trône
	{n: "2a", t: L(2) - 0.04, vue: {de: [0, 60, -20], vers: [0, 6, -70], a: [4, 12, -40], aVers: [0, 6, -70], fov: 50}, sujet: null, ecl: ET(), st: 1400, lp: () => ({eclairs: 1}), jeu: () => null},
	{n: "2b", t: M(2, "il") - 0.05, vue: {de: [6, 4.5, -36], vers: [0, 8, -70], a: [4, 5, -42], aVers: [0, 8, -70], fov: 44}, sujet: [0, 9, -69], rayon: 4, ecl: ET(), st: 1400, lp: () => ({eclairs: 1}),
		jeu: ({t}) => <Pj s={trone(t, 0.5)} />},
	{n: "2c", t: M(2, "Docteur") - 0.05, vue: {de: [3.4, 8.0, -57.5], vers: [0, 10.0, -69], a: [2.8, 8.2, -58.6], aVers: [0, 10.0, -69], fov: 34, flou: 3}, sujet: [0, 9.8, -69], rayon: 2.8, ecl: ET({forcePerso: 1.7}), st: 1440, lp: () => ({eclairs: 1}),
		jeu: ({t}) => <><Pj s={trone(t, 0.9)} /><pointLight position={[0.4, 6.4, -62.5]} color="#5aff6a" intensity={26} distance={10} decay={2} /></>},
	{n: "3a", t: L(3) - 0.04, vue: {de: [4.6, 7.0, -59.5], vers: [0, 10.4, -69], a: [3.6, 7.4, -61], aVers: [0, 10.6, -69], fov: 40, flou: 2}, sujet: [0, 9.8, -69], rayon: 3, ecl: ET({forcePerso: 1.7}), st: 1440, lp: () => ({eclairs: 1}),
		jeu: ({t, k}) => <><Pj s={trone(t, 0.4 + 0.45 * en("fatalis", t) + 0.15 * k)} /><pointLight position={[0.4, 6.4, -62.5]} color="#5aff6a" intensity={26} distance={10} decay={2} />
			{[0, 1].map((i) => <EclairDD key={i} de={[-7 + i * 12, 70, -88]} vers={[-5 + i * 9, 16, -86]} age={(t * 1.1 + i * 0.7) % 1.5} dur={0.3} c="#5aff6a" w={0.4} lumiere={30} seed={Math.floor((t * 1.1 + i * 0.7) / 1.5) + 3 + i} />)}</>},
	{n: "3b", t: T_MIEN - 0.4, vue: {de: [6, 5, -40], vers: [0, 6, -68], a: [4, 6, -44], aVers: [0, 6, -68], fov: 46}, sujet: [0, 7, -68], rayon: 5, ecl: ET(), chocs: [T_MIEN], st: 1400, lp: () => ({eclairs: 1}),
		jeu: ({t}) => <><Pj s={trone(t, 0.9, ease((t - T_MIEN + 0.1) / 0.15))} /><Anneau5 p={[0, 0.3, -66]} age={t - T_MIEN} rayon={30} dur={0.9} c="#5aff6a" /><Anneau5 p={[0, 0.3, -66]} age={t - T_MIEN - 0.2} rayon={22} dur={0.9} c="#b8ffc0" /></>},

	// ======================================== ligne 4 : Captain appelle tout le monde
	{n: "4a", t: L(4) - 0.04, vue: {de: [-6, 27.5, 25], vers: [-15, 28.5, 11], a: [-8, 27, 21], aVers: [-15, 28.5, 11], fov: 40}, sujet: [-15, 28.8, 11], rayon: 3, ecl: EV(), st: 1400, jeu: ({t}) => <Pj s={capToit(t)} />},
	{n: "4b", t: M(4, "fait") - 0.05, vue: gros([-15, 29.2, 11], 115, 10, {fov: 32, flou: 4, pas: 0.8, dy: -0.4, tourne: 8}), sujet: [-15, 29.2, 11], rayon: 3, ecl: EV({forcePerso: 1.7}), st: 1440, jeu: ({t}) => <Pj s={{...capToit(t), expr: "determine", a: {...capToit(t).a, cou: [-26, 0, 0], brasG: [20, 10, 50]}}} />},
	{n: "4c", t: M(4, "Il") - 0.1, vue: {de: [-18, 25.2, 4], vers: [-15, 30, 11], a: [-19, 25.0, 3], aVers: [-15, 31.5, 11], fov: 48}, sujet: [-15, 28, 11], rayon: 3.4, ecl: EV(), chocs: [T_SIG], st: 1400, jeu: ({t}) => {const c = capToit(t); return <><Pj s={c} /><SignalCiel de={mainDe(c, 1, -0.4)} haut={70} age={t - T_SIG} t={t} /></>;}},
	{n: "4d", t: M(4, "De") - 0.05, vue: {de: [2, 2.5, 30], vers: [-12, 60, -10], a: [2, 3, 26], aVers: [-12, 60, -10], fov: 60}, sujet: null, ecl: EV(), st: 1400, jeu: ({t}) => <SignalCiel de={[-15, 31, 11]} haut={50} age={t - T_SIG} t={t} />},
	{n: "4e", t: M(4, "univers") - 0.1, lieu: "espace", vue: {de: [14, 2, -60], vers: [0, 0, -90], a: [14, 2, -110], aVers: [0, 0, -140], fov: 46}, sujet: null, ecl: EE(), st: 1400,
		jeu: ({t, d}) => <><TerresAlignees o={Es.file} t={t} />{Array.from({length: 24}, (_, i) => {const age = d - i * 0.05 - 0.1; return age > 0 && age < 0.7 ? <Anneau5 key={i} p={[0, 0, -30 - 11 * i]} age={age} rayon={12} dur={0.6} c="#ffffff" /> : null;})}</>},

	// ======================================== ligne 5 : Strange ouvre les portes
	{n: "5a", t: L(5) - 0.04, vue: {de: [-3.4, 4.9, 17.5], vers: [1.2, 4.4, 5.5], a: [-2.4, 4.9, 14.5], aVers: [1.2, 4.4, 5.5], fov: 40}, sujet: [0.5, 4.7, 6], rayon: 3.4, ecl: EV({forcePerso: 1.7}), st: 1400, chocs: [T_OPEN],
		jeu: ({t}) => <><Pj s={strange5(t)} /><PortailStrange p={[2.9, 4.7, 6.3]} r={2.1} k={ease((t - T_OPEN - 0.05) / 0.4)} t={t} ry={-0.25} lumiere={10} /></>},
	{n: "5b", t: M(5, "Et") - 0.05, vue: {de: [3, 4, 26], vers: [0, 9, -10], a: [2, 5, 24], aVers: [0, 9, -10], fov: 52}, sujet: [0, 7, -6], rayon: 9, ecl: EV(), st: 1400,
		jeu: ({t}) => <><Pj s={strange5(t)} /><PortailStrange p={[2.9, 4.7, 6.3]} r={2.1} k={1} t={t} ry={-0.25} lumiere={10} />
			{([[-6, 10, -14, 3.5], [7, 13, -24, 4], [0, 18, -34, 5], [-10, 6, -30, 3], [11, 6, -6, 3]] as number[][]).map(([x, y, z, r], i) => <PortailStrange key={i} p={[x, y, z]} r={r} k={ease((t - (T_P0 + i * 0.15)) / 0.35)} t={t + i} lumiere={14} n={220} />)}</>},

	// ======================================== ligne 6 : Thor, Black Panther, Wolverine
	{n: "6a", t: M(6, "Thor") - 0.1, vue: {de: [-9, 3, 0], vers: [-3, 3.4, -16], a: [-7, 3.6, -3], aVers: [-3, 3.4, -16], fov: 50}, sujet: [-3, 4.5, -16], rayon: 4, ecl: EV(), chocs: [T_6A], st: 1400,
		jeu: ({t}) => <><Pj s={thor6(t)} />
			<EclairDD de={[-3, 70, -16]} vers={[-3, 0.2, -16]} age={t - T_6A} dur={0.35} c="#7ab8ff" w={0.3} lumiere={60} seed={4} />
			{t >= T_6A && <><Anneau5 p={[-3, 0.2, -16]} age={t - T_6A} rayon={7} c="#bcd8ff" /><Poussiere5 p={[-3, 0.4, -16]} age={t - T_6A} n={7} rayon={3.5} dur={1.4} taille={0.7} seed={3} c="#6a7a6a" /><pointLight position={[-3, 9, -14]} color="#8ac8ff" intensity={t - T_6A < 0.25 ? 120 : 0} distance={22} decay={2} /></>}</>},
	{n: "6b", t: M(6, "Black") - 0.1, vue: {de: [5.5, 1.4, 1.5], vers: [5.5, 3.4, -12], a: [5.5, 1.7, 0.2], aVers: [5.5, 3.4, -12], fov: 44}, sujet: [5.5, 3.2, -10], rayon: 4.5, ecl: EV({forcePerso: 2.2}), st: 1400, chocs: [T_6B + 0.75],
		jeu: ({t}) => <><PortailStrange p={[5.5, 5.6, -15.8]} r={3.4} k={ease((t - (T_6B - 0.3)) / 0.3) * (1 - ease((t - T_6B - 1.0) / 0.3))} t={t} lumiere={20} />
			<HaloFX p={[5.5, 4.4, -15.2]} c="#ffd8a0" s={11} o={0.22 * ease((t - (T_6B - 0.3)) / 0.3) * (1 - ease((t - T_6B - 1.0) / 0.3))} />
			<pointLight position={[5.5, 4.2, -14]} color="#d8a8ff" intensity={60} distance={14} decay={2} /><Pj s={panth6(t)} /></>},
	{n: "6c", t: M(6, "Wolverine") - 0.32, vue: {de: [3.5, 3.8, -3], vers: [11, 4.4, -14], a: [4.5, 3.8, -5], aVers: [11, 4.4, -14], fov: 46}, sujet: [11, 4.6, -14], rayon: 4, ecl: EV(), st: 1400,
		jeu: ({t}) => <><PortailStrange p={[11.2, 7.9, -14]} r={2.3} rx={-1.0} k={ease((t - (T_W0 - 0.2)) / 0.3) * (1 - ease((t - T_BIN - 0.1) / 0.3))} t={t} lumiere={10} /><PoubelleRue p={Vl.poubelle} /><Pj s={wolv6(t)} /></>},
	{n: "6d", t: T_BIN - 0.2, vue: {de: [4.5, 3.8, -2.5], vers: [11.2, 4.6, -14], a: [5, 3.9, -4], aVers: [11.2, 4.6, -14], fov: 48}, sujet: [11, 4.2, -14], rayon: 3.4, ecl: EV({forcePerso: 1.7}), chocs: [T_BIN], st: 1400,
		jeu: ({t}) => {const g = t - T_BIN, sh = g > 0 ? 0.07 * Math.exp(-g * 5) * S3(g * 40) : 0; return <><PoubelleRue p={[Vl.poubelle[0] + sh, Vl.poubelle[1], Vl.poubelle[2]]} /><Pj s={wolv6(t)} />{g > 0 && g < 0.9 && <Poussiere5 p={[11.2, 2.4, -14]} age={g} n={6} rayon={1.4} dur={0.9} taille={0.6} seed={8} c="#8a9a8a" />}</>;}},
	{n: "6e", t: T_POP - 0.1, vue: {de: [3.4, 2.9, -3.5], vers: [10, 3.7, -13], a: [4.2, 2.9, -5], aVers: [9.6, 3.6, -12.4], fov: 42, flou: 1}, sujet: [10, 3.4, -13], rayon: 3.6, ecl: EV({forcePerso: 1.9}), chocs: [T_POP + 0.7], st: 1400,
		jeu: ({t}) => <><PoubelleRue p={Vl.poubelle} /><Pj s={wolv6(t)} /></>},
	// ======================================== ligne 7 : les Quatre Fantastiques
	{n: "7a", t: L(7) - 0.04, vue: {de: [2, 4.6, 6], vers: [0, 5, -18], a: [2, 4.6, 10], aVers: [0, 5, -13], fov: 48}, sujet: [0, 4.6, -12], rayon: 6, ecl: EV(), st: 1400,
		jeu: ({t}) => <><PortailStrange p={[0, 6.5, -17]} r={6} k={ease((t - L(7) + 0.2) / 0.4)} couleur="bleu" t={t} lumiere={14} n={300} />{FOUR(t).map((s) => <Pj key={s.nom} s={s} />)}</>},
	{n: "7b", t: T_7A1 - 0.35, vue: {de: [3, 3.8, 3.5], vers: [0, 4.5, -10], a: [2, 4.0, 2], aVers: [0, 4.5, -10], fov: 46}, sujet: [0, 4.5, -9], rayon: 6, ecl: EV(), st: 1400,
		jeu: ({t}) => <>{FOUR(t).map((s) => {
			const u = t - T_7A1;
			if (s.nom === "johnny") return <Pj key={s.nom} s={{...s, expr: "moqueur", a: cles(t, [{u: -99, a: s.a}, {u: T_7A1 + 0.1, d: 0.2, a: {brasD: [140 + 20 * S3(t * 14), 20, 40], brasG: [8, 8, 20], taille: [0, 0, 6]}}]), parties: VIF.souffle}} />;
			if (s.nom === "ben") return <Pj key={s.nom} s={{...s, a: cles(t, [{u: -99, a: s.a}, {u: T_7A1 + 0.2, d: 0.2, a: {cou: [0, 0, 20], brasD: [60, 20, 70], brasG: [60, 20, 70]}}, {u: T_7A1 + 0.5, d: 0.1, a: {cou: [0, 0, -16], brasD: [60, 20, 70], brasG: [60, 20, 70]}}]), parties: VIF.souffle, expr: "mepris"}} />;
			if (s.nom === "sue") return <Pj key={s.nom} s={{...s, expr: "surpris", regard: [0.5 * S3(u * 3), 0.1], a: {...BR, cou: [-4, 24 * S3(u * 2.4), 0]}, parties: VIF.souffle}} />;
			return <Pj key={s.nom} s={{...s, expr: "surpris", a: {...BR, cou: [-32, 10, 0], taille: [-4, 0, 0]}, parties: VIF.souffle}} />;})}</>},
	{n: "7c", t: M(7, "Un", 0, 0) - 0.08, vue: {de: [6, 3.5, 3], vers: [-6, 5, -9], a: [5.5, 4, 1.8], aVers: [-7, 5.4, -9], fov: 50}, sujet: [-6, 5, -9], rayon: 7, ecl: EV(), st: 1400,
		jeu: ({t}) => {const r = reed7(t), u = t - T_ELAS, fy = Math.max(7.6, 15 - 20 * Math.max(0, u + 0.4)), hand = mainDe(r, -1, 0.1), tgt: V3 = [-11.5, fy + (u > 0.3 ? 0 : 0), -10];
			const ext = ease((u - 0.02) / 0.18) * (1 - ease((u - 0.6) / 0.25));
			const fin: V3 = [mx(hand[0], tgt[0], ext), mx(hand[1], tgt[1], ext), mx(hand[2], tgt[2], ext)], frag: V3 = u > 0.12 && u < 0.62 ? fin : u >= 0.62 ? [mx(tgt[0], -9, ease((u - 0.62) / 0.3)), mx(tgt[1], 0.9, ease((u - 0.62) / 0.3)), -10] : [tgt[0], fy, tgt[2]];
			return <>{FOUR(t).filter((s) => s.nom !== "reed").map((s) => <Pj key={s.nom} s={s} />)}<Pj s={r} />
				<Fragment p={frag} type={2} s={0.45} rot={[t * 1.5, t, 0]} />{ext > 0.02 && <BrasElastique de={hand} vers={fin} t={t} />}</>;}},
	{n: "7d", t: M(7, "Une") - 0.08, vue: {de: [-2, 4.6, 1], vers: [0, 4.5, -9], a: [-3.4, 4.8, -0.4], aVers: [0.6, 4.5, -9], fov: 48}, sujet: [1, 4.5, -9.5], rayon: 6, ecl: EV(), st: 1400,
		jeu: ({t}) => {const u = t - T_INV, k = ease((u - 0.65) / 0.3), poutre = Math.max(9.6, 22 - 40 * Math.max(0, u + 0.2) * Math.max(0, u + 0.2) * 0 - 30 * Math.max(0, u - 0.4));
			return <>{FOUR(t).filter((s) => s.nom !== "sue").map((s) => <Pj key={s.nom} s={s} />)}<Pj s={sue7(t)} />
				{u > 0.65 && <ChampForce p={[3.4, 4.4, WALK_Z1 - 1.5]} r={5} k={k} t={t} choc={u > 1.0 ? Math.exp(-(u - 1.0) * 5) : 0} />}
				<mesh position={[3.4, u > 1.0 ? 9.6 + 0.0 : poutre, WALK_Z1 - 1.5]} rotation={[0, 0.3, 0.1]} castShadow><boxGeometry args={[0.5, 0.5, 7]} /><meshStandardMaterial color="#6a5a48" roughness={0.9} /></mesh></>;}},
	{n: "7e", t: M(7, "Un", 0, 1) - 0.08, vue: {de: [4.5, 4.4, -1], vers: [1.5, 4, -9], a: [4, 4.8, -2.4], aVers: [1.5, 4.4, -9], fov: 50}, sujet: [1.5, 4.4, -9], rayon: 5, ecl: EV({forcePerso: 1.3}), chocs: [T_IGN], st: 1400,
		jeu: ({t}) => <>{FOUR(t).filter((s) => s.nom !== "johnny").map((s) => <Pj key={s.nom} s={s} />)}<Pj s={johnny7(t)} />
			{t > T_IGN && t < T_IGN + 0.3 && <HaloFX p={[FF_X.johnny, 5.5, WALK_Z1 + 0.5]} c="#ffb050" s={12} o={0.28 * (1 - (t - T_IGN) / 0.3)} />}</>},
	{n: "7f", t: M(7, "Et") - 0.08, vue: gros([FF_X.ben, 6.4, WALK_Z1], 0, 10.5, {fov: 32, flou: 5, pas: 0.8, dy: -0.3, tourne: -6}), sujet: [FF_X.ben, 6.4, WALK_Z1], rayon: 3, ecl: EV({forcePerso: 1.7}), st: 1440,
		jeu: ({t}) => <>{FOUR(t).filter((s) => s.nom !== "ben").map((s) => <Pj key={s.nom} s={s} />)}<Pj s={{...ben7(t), lacet: 0}} />
			{t > T_CLAP && t < T_CLAP + 0.8 && <Eclats5 p={[FF_X.ben, 4.2, WALK_Z1 + 1.2]} age={t - T_CLAP} n={16} vitesse={7} dur={0.9} taille={0.25} seed={6} />}</>},

	// ======================================== ligne 8 : Spider-Man en retard
	{n: "8a", t: L(8) - 0.05, vue: {de: [4, 2.5, 36], vers: [-9, 14, 24], fov: 52}, sujet: null, ecl: EV(), st: 1400, suivi: (t) => {const q = spideySwing(Math.min(t, T_REL)); return {de: [4, 2.5, q[2] + 12], vers: [q[0], q[1] - 3, q[2]], fov: 52, flou: 0};}, sujetF: (t) => {const q = spideySwing(Math.min(t, T_REL)); return [q[0], q[1] - 3, q[2]];},
		jeu: ({t}) => {const s = spidey8(t), h = mainDe(s, -1, 0); return <><Pj s={s} /><TirToile de={h} vers={ANCRE} k={t > T_SW0 ? 1 : 0} t={t} />{FOUR(Math.max(t, T_7A1 + 0.5)).slice(0, 3).map((q) => <Pj key={q.nom} s={q} />)}<Pj s={ben8(t)} /></>;}},
	{n: "8b", t: M(8, "En") - 0.05, vue: {de: [5, 5, 4], vers: [4, 3.4, -8], a: [5.5, 5, 2.4], aVers: [5, 3.4, -9], fov: 46}, sujet: [5, 3.4, -9], rayon: 5, ecl: EV(), chocs: [T_CRASH], st: 1400,
		jeu: ({t}) => {const s = spidey8(t), h = mainDe(s, -1, 0); return <><Pj s={s} /><TirToile de={h} vers={ANCRE} k={1} mou={ease((t - T_REL) / 0.4)} t={t} />{FOUR(T_7A1 + 0.5).slice(0, 3).map((q) => <Pj key={q.nom} s={{...q, t}} />)}<Pj s={ben8(t)} />
			{t > T_CRASH && t < T_CRASH + 0.9 && <Poussiere5 p={[5.2, 3.6, -8]} age={t - T_CRASH} n={7} rayon={1.2} dur={0.8} taille={0.6} seed={7} />}</>;}},
	{n: "8c", t: M(8, "Évidemment") - 0.06, vue: {de: [-0.5, 1.8, -1], vers: [4.6, 3.4, -8.5], a: [0.5, 1.6, -2.2], aVers: [4.8, 3.6, -8.5], fov: 52}, sujet: [5, 4.4, -8.5], rayon: 6, ecl: EV({forcePerso: 1.7}), st: 1400,
		jeu: ({t}) => <><Pj s={spidey8(t)} /><Pj s={ben8(t)} />{FOUR(T_7A1 + 0.5).slice(0, 3).map((q) => <Pj key={q.nom} s={{...q, t}} />)}</>},

	// ======================================== ligne 9 : cent contre un
	{n: "9a", t: L(9) - 0.04, vue: {de: [0, 5, -12], vers: [0, 3, -48], a: [0, 12, -8], aVers: [0, 3, -48], fov: 68}, sujet: [0, 5, -45], rayon: 10, ecl: EV({forcePerso: 1.3}), st: 1400, jeu: ({t, AB}) => <><Bataille AB={AB()} t={t} /><Effets AB={AB()} t={t} portails /></>},
	{n: "9b", t: M(9, "Fatalis") - 0.1, vue: {de: [2.5, 6, -58], vers: [0, 4, -40], a: [2.5, 6, -57], aVers: [0, 4, -40], fov: 46}, sujet: [0, 5, -46], rayon: 9, ecl: EV({forcePerso: 1.3}), st: 1400, jeu: ({t, AB}) => <><Bataille AB={AB()} t={t} /><Effets AB={AB()} t={t} /></>},
	{n: "9c", t: M(9, "pas") - 0.35, vue: {de: [1.5, 6.4, -42], vers: [0, 6.2, -52], a: [1, 6.2, -44], aVers: [0, 6.2, -52], fov: 34, flou: 2}, sujet: [0, 6.2, -52], rayon: 3, ecl: ET({forcePerso: 1.6}), st: 1440, jeu: ({t, AB, d}) => <><Bataille AB={AB()} t={t} montre={["thor"]} yeux={0.3 + 0.7 * ease(d / 0.6)} /></>},

	// ======================================== ligne 10 : la foudre de Thor
	{n: "10a", t: T_THOR_J - 0.35, vue: {de: [10, 5, -42], vers: [-1, 4, -42], fov: 50}, sujet: [-1, 5, -42], rayon: 5, ecl: EV(), st: 1400, suivi: (t) => {const p = thorPos(t); return {de: [-12, 4.6, p[2] + 2.5], vers: [p[0] - 0.5, 3.6 + p[1] * 0.5, p[2] - 1], fov: 50, flou: 0};}, sujetF: (t) => {const p = thorPos(t); return [p[0], 4.4 + p[1], p[2]];},
		jeu: ({t, AB}) => <><Bataille AB={AB()} t={t} montre={["thor"]} /><Effets AB={AB()} t={t} /></>},
	{n: "10b", t: T_STRIKE - 0.12, vue: {de: [-12, 5, -34], vers: [0, 5.5, -48], a: [-11, 5.5, -36], aVers: [0, 5.5, -48], fov: 50}, sujet: [0, 5.5, -49], rayon: 6, ecl: EV(), chocs: [T_STRIKE], st: 1400, jeu: ({t, AB}) => <><Bataille AB={AB()} t={t} montre={["thor"]} yeux={0.9} /><Effets AB={AB()} t={t} /></>},
	{n: "10b2", t: T_STRIKE + 0.55, vue: {de: [3.6, 6.2, -42.5], vers: [0, 5.8, -52], a: [3.2, 6.2, -43.5], aVers: [0, 5.8, -52], fov: 32, flou: 3}, sujet: [0, 5.8, -52], rayon: 3, ecl: ET({forcePerso: 1.6}), st: 1440, jeu: ({t, AB}) => <><Bataille AB={AB()} t={t} montre={[]} yeux={0.9} /><Effets AB={AB()} t={t} /></>},
	{n: "10c", t: T_RET - 0.5, vue: {de: [9, 5, -44], vers: [0, 4, -45], fov: 50}, sujet: [0, 4.5, -46], rayon: 6, ecl: EV(), chocs: [T_RET_HIT], st: 1400,
		suivi: (t) => {const p = thorPos(t); return {de: [-12, 4.6, p[2] + 6], vers: [p[0] * 0.7, 3.6, p[2] - 1], fov: 52, flou: 0};}, sujetF: (t) => {const p = thorPos(t); return [p[0] * 0.5, 4, p[2] - 2];},
		jeu: ({t, AB}) => <><Bataille AB={AB()} t={t} montre={["thor"]} yeux={1} /><Effets AB={AB()} t={t} /></>},

	// ======================================== ligne 11 : les flammes vertes
	{n: "11a", t: L(11) - 0.04, vue: {de: [8, 4.5, -24], vers: [2.4, 5, -46], a: [7, 4.6, -26], aVers: [2.4, 5, -46], fov: 48}, sujet: [2.4, 5, -46], rayon: 10, ecl: EV(), chocs: [T_FEU], st: 1400, jeu: ({t, AB}) => <><Bataille AB={AB()} t={t} montre={["torche"]} /><Effets AB={AB()} t={t} /></>},
	{n: "11b", t: T_VERT0 - 0.12, vue: {de: [-5.5, 5.6, -41.5], vers: [0, 4.9, -52], a: [-4.8, 5.5, -42.5], aVers: [0, 4.8, -52], fov: 36, flou: 2}, sujet: [0, 5.5, -52], rayon: 3, ecl: EV({forcePerso: 1.7}), st: 1440, jeu: ({t, AB}) => <><Bataille AB={AB()} t={t} montre={["torche"]} yeux={0.8} /><Effets AB={AB()} t={t} /></>},
	{n: "11c", t: T_RETOUR0 - 0.15, vue: {de: [8, 4.5, -24], vers: [2.4, 4.6, -46], a: [7, 4.6, -26], aVers: [2.4, 4.6, -46], fov: 48}, sujet: [2.4, 4.8, -46], rayon: 10, ecl: EV(), chocs: [T_TOR], st: 1400, jeu: ({t, AB}) => <><Bataille AB={AB()} t={t} montre={["torche"]} /><Effets AB={AB()} t={t} /></>},

	// ======================================== ligne 12 : le bouclier arrêté d'un doigt
	{n: "12a", t: L(12) - 0.04, vue: {de: [-11, 5, -28], vers: [-4.8, 4.5, -39], a: [-9, 5, -31], aVers: [-4.8, 4.5, -39], fov: 48}, sujet: [-4.8, 4.5, -39], rayon: 4, ecl: EV(), chocs: [T_LANCE], st: 1400,
		suivi: (t) => {const c = acteursBataille(t).find((s) => s.nom === "cap")!, fa = fatalisSpec(t), bm = bouclierEtat(t, mainDe(c, 1, -0.3), mainDe(fa, -1, 0.34)), k = k01(t, T_LANCE - 0.2, T_LANCE + 0.3), cible: V3 = bm ? bm.p : [c.p[0], 4.5, c.p[2]];
			return {de: [mx(-12, -8, k01(t, L(12), T_DOIGT)), 5.2, mx(-26, -30, k01(t, L(12), T_DOIGT))], vers: [mx(c.p[0], cible[0], k), mx(4.5, cible[1], k), mx(c.p[2], cible[2], k)], fov: 46, flou: 0};},
		jeu: ({t, AB}) => <><Bataille AB={AB()} t={t} montre={["cap"]} /><Effets AB={AB()} t={t} /></>},
	{n: "12b", t: T_DOIGT - 0.22, vue: {de: [5, 8, -39], vers: [-0.6, 7.2, -51], a: [4.5, 8.2, -40], aVers: [-0.8, 7.4, -51], fov: 40, flou: 2}, sujet: [-0.9, 7.6, -51.4], rayon: 3, ecl: EV({forcePerso: 1.5}), chocs: [T_DOIGT], st: 1440, jeu: ({t, AB}) => <><Bataille AB={AB()} t={t} montre={[]} /><Effets AB={AB()} t={t} /></>},
	{n: "12c", t: M(12, "D'un") - 0.05, vue: {de: [2.0, 9.6, -48], vers: [-1.3, 8.4, -51], a: [1.6, 9.3, -48.8], aVers: [-1.3, 8.2, -51], fov: 34, flou: 4}, sujet: [-1.3, 8.2, -51.2], rayon: 2.2, ecl: EV({forcePerso: 1.5}), st: 1440, jeu: ({t, AB}) => <><Bataille AB={AB()} t={t} montre={[]} /><Effets AB={AB()} t={t} /></>},

	// ======================================== ligne 13 : la moitié à terre (montage rapide)
	{n: "13a", t: M(13, "En") - 0.1, vue: {de: [-6, 5.8, -27], vers: [0, 3.6, -48], a: [-5, 5.6, -30], aVers: [0, 3.6, -48], fov: 56}, sujet: [0.5, 3.5, -44], rayon: 8, ecl: EV(), chocs: [T_STAMP], st: 1400, jeu: ({t, AB}) => <><Bataille AB={AB()} t={t} /><Effets AB={AB()} t={t} /></>},
	{n: "13p", t: T_HITS.panthere - 0.3, vue: {de: [5, 3.6, -27], vers: [-8, 3.4, -44], a: [4.4, 3.6, -27.8], aVers: [-8, 3.4, -44], fov: 52}, sujet: [-9, 3.4, -41], rayon: 6, ecl: EV(), chocs: [T_HITS.panthere], st: 1400, jeu: ({t, AB}) => <><Bataille AB={AB()} t={t} montre={["panthere", "wolv"]} /><Effets AB={AB()} t={t} /></>},
	{n: "13w", t: T_HITS.wolv - 0.25, vue: {de: [6, 3.4, -27], vers: [-11, 2.8, -46], a: [5.4, 3.4, -27.8], aVers: [-11, 2.8, -46], fov: 54}, sujet: [-12, 3, -46], rayon: 6, ecl: EV(), chocs: [T_HITS.wolv], st: 1400, jeu: ({t, AB}) => <><Bataille AB={AB()} t={t} montre={["wolv", "panthere"]} /><Effets AB={AB()} t={t} /></>},
	{n: "13r", t: T_HITS.ben - 0.25, vue: {de: [4, 3.6, -26], vers: [11, 3.6, -42], a: [4.6, 3.6, -26.8], aVers: [11, 3.6, -42], fov: 52}, sujet: [12, 3.4, -45], rayon: 6, ecl: EV(), chocs: [T_HITS.ben], st: 1400, jeu: ({t, AB}) => <><Bataille AB={AB()} t={t} montre={["ben", "sue", "reed"]} /><Effets AB={AB()} t={t} /></>},
	{n: "13s", t: T_HITS.strange - 0.22, vue: {de: [-10, 3.8, -29], vers: [-7.5, 4, -40.5], a: [-9.5, 3.8, -30], aVers: [-7.5, 4, -40.5], fov: 50}, sujet: [-7.7, 4, -41], rayon: 5, ecl: EV(), chocs: [T_HITS.strange], st: 1400, jeu: ({t, AB}) => <><Bataille AB={AB()} t={t} montre={["strange", "cap"]} /><Effets AB={AB()} t={t} portails /></>},
	{n: "13z", t: Math.max(T_HITS.strange + 0.2, M(13, "moitié") - 0.2), vue: {de: [8, 6, -22], vers: [0, 1.5, -40], a: [6, 9, -24], aVers: [0, 1.5, -40], fov: 50}, sujet: [0, 1.5, -40], rayon: 9, ecl: EV(), st: 1400, jeu: ({t, AB}) => <><Bataille AB={AB()} t={t} /><Effets AB={AB()} t={t} /></>},

	// ======================================== lignes 14-15 : Spider-Man seul
	{n: "14a", t: L(14) - 0.04, vue: {de: [2.8, 2.4, -29], vers: [0.2, 4.6, -44], a: [2.2, 2.5, -31], aVers: [0, 5.5, -50], fov: 46}, sujet: [0.2, 4.6, -40.6], rayon: 4, ecl: ET({forcePerso: 1.5}), st: 1400, jeu: ({t, AB}) => <><Bataille AB={AB()} t={t} /><Effets AB={AB()} t={t} /></>},
	{n: "14b", t: M(14, "Seul") - 0.05, vue: {de: [2.5, 6, -58], vers: [0, 2.5, -38], a: [2, 6.5, -57], aVers: [0, 2.5, -38], fov: 46}, sujet: [0.2, 4.4, -40.6], rayon: 5, ecl: ET({forcePerso: 1.5}), st: 1400, jeu: ({t, AB}) => <><Bataille AB={AB()} t={t} /><Effets AB={AB()} t={t} /></>},
	{n: "15a", t: L(15) - 0.04, vue: {de: [-1.6, 4.7, -50], vers: [0.2, 4.4, -40.6], fov: 32, flou: 5}, sujet: [0.2, 4.4, -40.6], rayon: 2.6, ecl: EV({forcePerso: 1.8}), st: 1440, suivi: (t) => SM(t, spideyPos(t), 9.5 - 0.6 * k01(t, L(15), ME(15, "pourquoi"))),
		jeu: ({t, AB}) => <><Pj s={spideyGP(AB(), t, 0)} /><Bataille AB={AB()} t={t} montre={["strange", "cap", "panthere", "reed"]} sansFatalis /></>},

	// ======================================== ligne 16 : le masque s'enlève
	{n: "16a", t: L(16) - 0.12, vue: {de: [1.5, 6.6, -40.5], vers: [0, 6.4, -52], a: [1.2, 6.6, -41.5], aVers: [0, 6.4, -52], fov: 32, flou: 2}, sujet: [0, 6.4, -52], rayon: 3, ecl: ET({forcePerso: 1.6}), st: 1440, jeu: ({t}) => <Pj s={fatalisSpec(t, 0.5)} />},
	{n: "16b", t: M(16, "Et") - 0.1, vue: {de: [2.6, 7.0, -40], vers: [-0.3, 6.6, -52], a: [1.8, 6.9, -42], aVers: [-0.3, 6.6, -52], fov: 38, flou: 2}, sujet: [-0.2, 6.4, -52], rayon: 3, ecl: ET({forcePerso: 1.4}), st: 1440, jeu: ({t}) => <Pj s={fatalisSpec(t, 0.5)} />},

	// ======================================== ligne 17 : la réaction de Spider-Man
	{n: "17a", t: L(17) - 0.02, vue: {de: [5.6, 3.8, -36.6], vers: [1.0, 3.2, -40.6], a: [5.2, 3.8, -37.0], aVers: [1.0, 3.1, -40.6], fov: 40, flou: 2}, sujet: [1.1, 3.0, -40.6], rayon: 2.2, ecl: EV({forcePerso: 1.7}), st: 1440,
		jeu: ({t, AB}) => {const s = spideyGP(AB(), t, 1), h = mainDe(s, -1, 0.1); return <><Pj s={s} /><TirToile de={h} vers={[-13.2, 16, -38]} k={1} mou={ease((t - T_LACHE) / 0.5)} t={t} /></>;}},
	{n: "17b", t: M(17, "visage") - 0.08, vue: {de: [-1.6, 4.7, -50], vers: [0.2, 4.4, -40.6], fov: 32, flou: 5}, sujet: [0.2, 4.4, -40.6], rayon: 2.6, ecl: EV({forcePerso: 1.8}), st: 1440, suivi: (t) => SM(t, spideyPos(t), 9.5),
		jeu: ({t, AB}) => <Pj s={spideyGP(AB(), t, 2)} />},
	{n: "17c", t: M(17, "vu") - 0.2, vue: {de: [-1, 4.6, -46], vers: [0.2, 4.45, -40.6], fov: 24, flou: 6}, sujet: [0.2, 4.45, -40.6], rayon: 2.2, ecl: EV({forcePerso: 1.9}), st: 1440, suivi: (t) => {const p = spideyPos(t); return {de: [p[0] - 0.9, 4.6, p[2] - 5.8 + 0.5 * k01(t, M(17, "vu"), L(18))], vers: [p[0] - 0.32, 4.45, p[2]], fov: 24, flou: 6};},
		jeu: ({t, AB}) => <Pj s={spideyGP(AB(), t, 3)} />},
	// ======================================== lignes 18-19 : « Monsieur Stark ? » / « Pas tout à fait, gamin. »
	{n: "18a", t: L(18) - 0.04, vue: {de: [1.9, 6.0, -56.4], vers: [0.2, 4.6, -40.6], a: [1.5, 5.9, -55.4], aVers: [0.2, 4.6, -40.6], fov: 30, flou: 3}, sujet: [0.2, 4.5, -40.6], rayon: 4, ecl: EV({forcePerso: 1.7}), st: 1440,
		jeu: ({t, AB}) => <><Pj s={spideyGP(AB(), t, 4)} /><Pj s={{...fatalisSpec(t), expr: "neutre"}} /></>},
	{n: "18b", t: ME(18, "Stark") + 0.1, vue: {de: [0.8, 6.0, -42.5], vers: [0, 5.7, -52], a: [0.6, 5.9, -44.0], aVers: [0, 5.7, -52], fov: 30, flou: 3}, sujet: [0, 5.7, -52], rayon: 2.6, ecl: ET({forcePerso: 0.7, hemi: ["#4a9a5a", "#0c140e", 0.8], cle: {c: "#b8d0ff", i: 1.3, az: -35, el: 10}, contre: {c: "#5aff6a", i: 2.4, az: 90, el: 15}, face: {c: "#d8ffe0", i: 0.5, az: 0, el: 8}}), st: 1440,
		jeu: ({t}) => <Pj s={{...fatalisSpec(t), expr: "neutre"}} />},
	{n: "19a", t: L(19) - 0.04, vue: {de: [0.7, 5.9, -43.8], vers: [0, 5.7, -52], a: [0.5, 5.8, -44.8], aVers: [0, 5.7, -52], fov: 32, flou: 3}, sujet: [0, 5.7, -52], rayon: 2.6, ecl: (t) => ET({forcePerso: mx(0.7, 1.8, ease((t - L(19)) / 0.6)), hemi: ["#6ad07a", "#1a221a", mx(0.8, 1.2, ease((t - L(19)) / 0.6))], face: {c: "#d8ffe0", i: mx(0.5, 2.6, ease((t - L(19)) / 0.6)), az: 0, el: 8}}), st: 1440,
		jeu: ({t}) => <Pj s={{...fatalisSpec(t), expr: t < M(19, "gamin") - 0.15 ? "moqueur" : "determine", parle: en("fatalis", t)}} />},
];

/** Spider-Man en gros plan : mêmes tenues et position que la simulation, bras le long du corps, la tête qui tremble. `mode` 0 = 15a, 1 = 17a (main), 2 = recul, 3 = souvenir, 4 = Stark. */
function spideyGP(AB: Spec[], t: number, mode: number): Spec {
	const s = sp(AB, "spidey"), tr = (g: number, f = 1) => 2.2 * S3(t * 23 * f + g) + 1.4 * S3(t * 41 * f);
	const tete: Angles4 = {cou: [-4 + (mode >= 2 ? -10 * ease((t - M(17, "visage")) / 0.3) : 0), tr(0) * 0.6, tr(2) * 0.5], taille: [4 + 1.2 * S3(t * 9), 0, 0], brasD: [8, 10, 20, 0, 0], brasG: [8, 10, 20, 0, 0], jambeD: [-4, 12, 0, 6], jambeG: [-2, 10, 0, 6]};
	const main: Angles4 = mode === 1 ? {...tete, brasD: [48, 14, 54, 0, 0]} : tete;
	const ex = mode === 0 ? (t < L(15) + 1.2 ? "peur" : "triste") : mode === 1 ? "triste" : mode === 2 ? "choque" : "triste";
	return {...s, a: main, expr: ex, parle: mode === 0 ? en("spidey", t) : mode === 4 ? en("spidey", t) : 0, parties: VIF.souffle, vif: 0.6};
}
function trone(t: number, yeux: number, serre = 0): Spec {
	const a: Angles4 = {...pose("assis", 0.4), brasD: [30 + 16 * serre, 10, 30 + 22 * serre], brasG: [30, 10, 30]};
	return {nom: "Fa", tn: fatalis(t, {yeux}) as TenueDD, t, p: Vl.siege, lacet: 0, a, expr: "neutre", humeur: "fier", vif: 0.35, parties: VIF.assis, ampl: 0.4};
}

const PLANS: PlanDP[] = [...PLANS_RAW].sort((a, b) => a.t - b.t);
export {Vl, THOR as _THOR};

// ---------------------------------------------------------------- scène
const idx = (t: number) => {let i = 0; for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j; return i;};
const Scene: React.FC<{t: number; repere?: boolean}> = ({t: tv, repere}) => {
	const pret = usePret4();
	const t = Math.min(tv, FIN - 0.02), i = idx(t);
	const p = PLANS[i], fin = i + 1 < PLANS.length ? PLANS[i + 1].t : FIN, d = t - p.t, k = d / Math.max(0.05, fin - p.t);
	const Lx = p.lieu === "espace" ? LIEUX_DDP1.ddEspace : LIEUX_DDP1.ddVille, O = Lx.O;
	const w = (q: V3) => V(q[0] + O[0], q[1] + O[1], q[2] + O[2]);
	const sv = pret ? p.suivi?.(t) : undefined;
	const vue: Vue4 = sv ? {de: w(sv.de), vers: w(sv.vers), fov: sv.fov ?? p.vue.fov, flou: sv.flou ?? p.vue.flou, secousse: choc(t, p.chocs), far: 1600}
		: {de: w(p.vue.de), vers: w(p.vue.vers), a: p.vue.a ? w(p.vue.a) : undefined, aVers: p.vue.aVers ? w(p.vue.aVers) : undefined, fov: p.vue.fov, flou: p.vue.flou, penche: p.vue.penche, secousse: choc(t, p.chocs), far: 1600};
	const kc = sv ? k : vif(k);
	const cam = cibleVue(vue, kc);
	const sujet = p.sujetF ? w(p.sujetF(t)) : p.sujet === null ? null : p.sujet ? w(p.sujet) : cam;
	const net = sujet ?? cam;
	const e = typeof p.ecl === "function" ? p.ecl(t) : p.ecl ?? {};
	const Lieu = Lx.Comp as React.FC<Record<string, unknown>>;
	let cache: Spec[] | null = null;
	const AB = () => (cache ??= acteursBataille(t));
	return (<>
		<Cam4 v={vue} k={kc} t={t} />
		<Eclairage4 amb="nuit" {...Lx.ecl} {...e} cible={(sujet ?? cam).toArray() as V3} sujets={sujet ? [sujet] : []} rayon={p.rayon ?? 3} flou={vue.flou ?? 0} net={net} />
		{repere && sujet ? <mesh position={sujet} renderOrder={999}><sphereGeometry args={[0.72, 24, 16]} /><meshBasicMaterial color="#ff00ff" depthTest={false} toneMapped={false} /></mesh> : null}
		<group position={O}>
			<Lieu t={t} {...(p.lieu === "espace" ? {} : {trone: false})} {...(p.lp?.(t) ?? {})} />
			{p.lieu !== "espace" && <TroneP1 p={Vl.trone} t={t} />}
			{pret && p.jeu({t, d, k, dur: fin - p.t, AB})}
		</group>
	</>);
};

// ---------------------------------------------------------------- sous-titres, tampons, noir
type Bloc = {m: string; debut: number; fin: number; ligne: number};
const BLOCS: Bloc[] = (() => {
	const out: Bloc[] = [];
	for (let i = 0; i < MOTS.length; i++) {
		const a = MOTS[i], b = MOTS[i + 1];
		if (b && b.ligne === a.ligne && a.mot.length + b.mot.length <= 10 && b.debut - a.fin < 0.25) {out.push({m: `${a.mot} ${b.mot}`, debut: a.debut, fin: b.fin, ligne: a.ligne}); i++;}
		else out.push({m: a.mot, debut: a.debut, fin: a.fin, ligne: a.ligne});
	}
	return out;
})();
const jaune = (b: Bloc) => /univers|efface|fatalis|quatre|fantastiques|spider|stark|doigt/i.test(b.m) || (b.ligne === 4 && /monde|tout/i.test(b.m)) || (b.ligne === 9 && /cent|contre|^un/i.test(b.m)) || (b.ligne === 12 && /d'un/i.test(b.m));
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
	{t0: 0, t1: ME(0, "univers") + 0.1, txt: "DES MILLIERS D'UNIVERS", c: "#ffffff", rot: -3, fs: 112},
	{t0: M(1, "efface") - 0.05, t1: M(1, "efface") + 1.1, txt: "EFFACÉ", c: "#ff3b30", rot: -6, fs: 190, claque: true},
	{t0: M(2, "Docteur") - 0.03, t1: M(2, "Docteur") + 1.3, txt: "DOCTEUR FATALIS", c: "#ffd93b", rot: -3, fs: 120, claque: true},
	{t0: M(4, "Captain") - 0.03, t1: M(4, "Captain") + 1.4, txt: "CAPTAIN AMERICA", c: "#ffffff", rot: -3, fs: 110},
	{t0: M(7, "Quatre") - 0.1, t1: M(7, "Quatre") + 2.0, txt: "LES QUATRE FANTASTIQUES", c: "#ffffff", rot: -3, fs: 100},
	{t0: M(9, "cent") - 0.1, t1: ME(9, "un") + 0.5, txt: "100 CONTRE 1", c: "#ffd93b", rot: -4, fs: 112, claque: true},
	{t0: M(12, "D'un") - 0.03, t1: T_CLANG + 0.3, txt: "D'UN DOIGT", c: "#ffd93b", rot: -4, fs: 150, claque: true},
	{t0: M(17, "l'avait") - 0.1, t1: L(18) + 0.2, txt: "IL L'AVAIT VU MOURIR", c: "#ffd93b", rot: -3, fs: 105, claque: true},
];
const Tampons: React.FC<{t: number}> = ({t}) => {
	const r = REPS.find((q) => t >= q.t0 && t < q.t1);
	if (!r) return null;
	const u = Math.min(1, (t - r.t0) / 0.1), sc = r.claque ? 1.6 - 0.6 * ease(u) : 1 + 0.08 * (1 - u), sh = r.claque && t - r.t0 < 0.25 ? Math.sin((t - r.t0) * 90) * 8 * (1 - (t - r.t0) / 0.25) : 0;
	return <AbsoluteFill style={{alignItems: "center", paddingTop: 170}}><div style={{fontFamily: "Outfit", fontWeight: 900, fontSize: r.fs, lineHeight: 1, color: r.c, WebkitTextStroke: "18px #0d0d10", paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(0,0,0,0.35)", transform: `translate(${sh}px,${sh * 0.6}px) rotate(${r.rot}deg) scale(${sc})`, textAlign: "center", maxWidth: 1000}}>{r.txt}</div></AbsoluteFill>;
};
const T_SOUV = M(17, "vu");
const Voiles: React.FC<{t: number}> = ({t}) => <>
	{t >= T_NOIR && <AbsoluteFill style={{backgroundColor: "#000"}} />}
	{t >= T_SOUV && t < T_SOUV + 0.16 && <AbsoluteFill style={{backgroundColor: "#fff", opacity: 0.55 * (1 - (t - T_SOUV) / 0.16)}} />}
</>;
const rendu = (t: number, repere = false) => (
	<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
		<Scene t={t} repere={repere} />
	</ThreeCanvas>
);
export const Doomsday1: React.FC = () => {
	const f = useCurrentFrame(), {fps} = useVideoConfig(), t = f / fps, ip = getInputProps() as {sansMusique?: boolean; sansBruitages?: boolean; muet?: boolean};
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<Sequence durationInFrames={Math.round(DUREE * 30)}>
				{rendu(t)}
				<Voiles t={t} /><Tampons t={t} /><SousTitres f={f} />
				{!ip.muet && <Audio src={staticFile(`ep/${SLUG}/voice.mp3`)} />}
				{!ip.muet && !ip.sansBruitages && <Audio src={staticFile(`ep/${SLUG}/bruitages.mp3`)} />}
				{!ip.muet && !ip.sansMusique && <Audio src={staticFile(`ep/${SLUG}/musique.mp3`)} />}
			</Sequence>
		</AbsoluteFill>
	);
};
export {Doomsday1 as DoomsdayP1};
export const DUREE_TOTALE_DDP1 = Math.round(DUREE * 30);
export const N_RELECTURE_DDP1 = PLANS.length * 3;
export const PLANS_DDP1 = PLANS.map((q) => ({n: q.n, t: q.t}));
const POS3 = [0.12, 0.5, 0.92];
export const RelectureDDP1: React.FC<{pos?: number; liste?: [string, number][]; pas?: number; repere?: boolean; sansTexte?: boolean}> = ({pos, liste, pas, repere, sansTexte}) => {
	const f = useCurrentFrame(), N = PLANS.length;
	let i = f % N, u = pos ?? POS3[Math.floor(f / N) % 3];
	if (liste) {const e = liste[Math.min(f, liste.length - 1)]; i = Math.max(0, PLANS.findIndex((q) => q.n === e[0])); u = e[1];}
	let t = 0;
	if (pas) {t = Math.min(f * pas, FIN - 0.02); i = idx(t); u = (t - PLANS[i].t) / ((i + 1 < N ? PLANS[i + 1].t : FIN) - PLANS[i].t);}
	else {const a = PLANS[i].t, b = i + 1 < N ? PLANS[i + 1].t : FIN; t = a + (b - a) * u;}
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
void [IDS, NB_LIGNES, T_B0, T_OFF, T_VERT0, T_VERTYEUX0, vertYeux, sautille, tombeGenoux, lancerFeu, BEN, SPIDEY_DECHIRE, PeauBanane, Embrase, Invisible];
