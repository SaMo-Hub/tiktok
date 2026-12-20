// « Le cadeau vide » partie 1 (a34, Anime Cube, 18/12/2026). Même structure que « La deuxième vie » partie 1 (DeuxiemeVieP1.tsx) : un plan =
// {n, t, lieu, vue (repère LOCAL du lieu), jeu}, une seule horloge (la voix : lignes.json / mots.json de a34), Eclairage4, FX5, Anim4, visages animés.
// Tout se passe sur la place (LIEUX.cvPlace). Objets propres : ObjetsCV1.tsx. Relecture : RelectureCV1 (3 instants par plan, `liste`, `pas`, `sansTexte`).
import React from "react";
import {AbsoluteFill, Audio, Sequence, getInputProps, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Angles4, Perso4, Perso4Props, Tenue4, repereMain4, usePret4} from "./Perso4";
import {Vif, propsVif} from "./PersoVif4";
import {Partie, VIF, ajouter, rireVif, recul, cles, encourager, sautille, tombeGenoux, marcheLasse, mix} from "./Anim4";
import {Cam4, V, V3, Vue4, cibleVue} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {LIEUX} from "./Decors4";
import {pose, poser} from "./Poses4";
import {GARDE4_A} from "./Troupe4";
import {Bonnet} from "./AccessoiresHiver";
import {BonhommeSuie, MoustacheVieux} from "./AccessoiresCadeauVide";
import {CV, ECL_CV} from "./LieuxCadeauVide";
import {GASPARD, MERE_SAM, PIA, SAM_NU, adoCeremonie, anselmeSuie, bonhommeSuie, figurantHiver, gaspardFeu, gaspardGlace} from "./TroupeCadeauVide";
import {BoiteRuban, EtoilePia, FilPouvoir, GlacePouvoir, PORTE_BOITE, Ruban, SuieTombe, posBoite} from "./ObjetsCadeauVide";
import {Bourse, ColonneSuie, FleurBonnet, PanneauEcole, Pieces, Pousses, TOIT, ToitSuie, TraineeEtoile} from "./ObjetsCV1";
import {Pelle} from "./AccessoiresCadeauVide";
import {Plan as _P, choc, gros, k01, lis, mx, vif} from "./FlammeBlanche";
import {CartonFin, DUREE_CARTON_FIN} from "./CartonFin";
import mots from "../../episodes/a34-cadeau-vide-p1/mots.json";
import bouches from "../../episodes/a34-cadeau-vide-p1/bouche.json";
import lignesVoix from "../../episodes/a34-cadeau-vide-p1/lignes.json";

void (null as unknown as _P);
const SLUG = "a34-cadeau-vide-p1";
// ---------------------------------------------------------------- horloge : la voix de a34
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
export const FIN_CV1 = LG[LG.length - 1].fin + 0.35;
export const DUREE_CV1 = Math.round(FIN_CV1 * 30) / 30;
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
type Boite = {charniere?: "avant" | "arriere"; lumiere?: number; ruban?: Ruban; ouvert?: number; s?: number; fondGrave?: boolean; fondLumiere?: number; rx?: number};
type PjP = {nom: string; tn: Tenue4; t: number; p: V3; lacet?: number; expr?: Ex; a?: Angles4; qui?: string; regard?: [number, number]; humeur?: Vif["humeur"]; vif?: number; parties?: readonly Partie[]; ampl?: number;
	boite?: Boite; fx?: (pv: Perso4Props, main: (cote: 1 | -1) => V3) => React.ReactNode};
const handOf = (pv: Perso4Props, cote: 1 | -1): V3 => {const m = new THREE.Vector3().setFromMatrixPosition(repereMain4(pv, cote)); return [m.x, m.y, m.z];};
const specProps = (s: PjP): Perso4Props & Vif => {
	const {tn, qui, t, p, lacet = 0, ampl = 0.35, humeur = "calme", vif: v = 0.9, parties = VIF.debout, boite: _b, fx: _f, ...r} = s;
	return {...tn, ...r, t, pos: p, lacet, ampl, parle: qui ? en(qui, t) : 0, humeur, vif: v, parties} as Perso4Props & Vif;
};
const Pj: React.FC<PjP> = (s) => {
	const pv = propsVif(specProps(s));
	const b = s.boite ? posBoite(pv, s.boite.s ?? 0.8) : null;
	return <>
		<Perso4 {...pv} />
		{b && <BoiteRuban p={b.p} ry={b.ry} rx={s.boite!.rx ?? 0} s={s.boite!.s ?? 0.8} ouvert={s.boite!.ouvert ?? 0} ruban={s.boite!.ruban ?? "blanc"} fondGrave={s.boite!.fondGrave} fondLumiere={s.boite!.fondLumiere} lumiere={s.boite!.lumiere} charniere={s.boite!.charniere} t={s.t} />}
		{s.fx?.(pv, (c) => handOf(pv, c))}
	</>;
};
/** Position de la main (cote −1 = droite, 1 = gauche) d'un acteur décrit par `s` (mêmes angles que le rendu). */
const mainDe = (s: PjP, cote: 1 | -1): V3 => handOf(propsVif(specProps(s)), cote);
const tete = (p: V3, taille = 1, dy = 0): V3 => [p[0], p[1] + 4.7 * taille + dy, p[2]];
const BR: Angles4 = {brasD: [8, 8, 20, 0, 0], brasG: [8, 8, 20, 0, 0]};
const FIG = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => figurantHiver(700 + i * 13, {genre: i % 3 === 2 ? "fille" : "garcon"}));
/** Figurants placés à la main : `l` = [x, z, lacet] ; `mode` = cheer | rire | choc | calme | leve (tête en l'air). */
const Groupe: React.FC<{t: number; l: [number, number, number][]; mode?: "cheer" | "rire" | "choc" | "calme" | "leve"; expr?: Ex; g?: number; t0?: number}> = ({t, l, mode = "calme", expr, g = 0, t0 = 0}) => (
	<>{l.map(([x, z, lac], i) => {
		const f = FIG[(i + g) % FIG.length];
		const a = mode === "cheer" ? encourager(t, i * 1.7 + 0.3 + g, 1)
			: mode === "rire" ? ajouter(rireVif(t, i * 1.9 + g), sautille(t, i, 0.6), ["jambeD", "jambeG", "racine"])
			: mode === "choc" ? ajouter(recul(t - t0 - 0.05 * i, i), sautille(t, i, 0.3), ["jambeD", "jambeG"])
			: mode === "leve" ? ajouter({...BR, cou: [-26, 0, 0]}, sautille(t, i + g, 0.2), ["jambeD", "jambeG"])
			: ajouter(BR, sautille(t, i + g, 0.3), ["jambeD", "jambeG"]);
		const e: Ex = expr ?? (mode === "cheer" ? "joie" : mode === "rire" ? "rire" : mode === "choc" ? "surpris" : mode === "leve" ? "peur" : "neutre");
		return <Pj key={i} nom={"Fg" + i + "_" + g} tn={f} t={t + i * 0.7} p={[x, 0, z]} lacet={lac} expr={e} a={a} humeur={mode === "calme" ? "calme" : "nerveux"} vif={0.9} />;
	})}</>
);

// ---------------------------------------------------------------- lumières et temps clés
type Ecl = Partial<Eclairage4Props>;
const EW: Ecl = {...ECL_CV.place, forcePerso: 1.2} as Ecl;
const EC = (extra: Ecl = {}): Ecl => ({...ECL_CV.placeProche, forcePerso: 1.7, ...extra} as Ecl);
const SAM_P: V3 = [0.2, 0, 11.8], PIA_P: V3 = [-3.0, 0, 12.4], GAS_P: V3 = [3.4, 0, 11.6], SUIE_P: V3 = [0, 0, 11];
const BOX_P: V3 = [0.2, 0.2, 13.5];
const T_V = M(2, "vert"), T_B = M(3, "bleu"), T_O = M(4, "or"), T_PIA_OUVRE = M(6, "eu") - 0.1, T_FEU = M(7, "mis") + 0.05;
const T_RIEN = M(11, "Rien"), T_FIL = M(22, "Sa"), T_CONTACT = M(17, "main") + 0.05, T_DOUBLE = M(17, "deux") - 0.1;
const T_DIX = L(19), T_TOUTES = M(19, "toutes"), T_CHEM = M(19, "cheminées");
const heureAt = (t: number) => (t < L(19) - 0.05 ? 21 : mx(21.88, 22, lis(k01(t, L(19), M(19, "heures")))));
const suieAt = (t: number) => lis(k01(t, M(19, "cheminées") - 0.1, M(19, "noir") + 0.25));
const lpP = (foule: number) => (t: number): Record<string, unknown> => ({heure: heureAt(t), suie: suieAt(t), foule});
const T_NOIR = LG[LG.length - 1].fin - 0.12;
const T_VEXT = M(24, "Vert") - 0.03, T_B1 = M(24, "Bleu") - 0.03, T_B2 = M(24, "Bleu", 0, 1) - 0.03, T_OR24 = M(24, "Or") - 0.03;

type Vue = {de: V3; vers: V3; a?: V3; aVers?: V3; fov?: number; flou?: number; penche?: number};
type PlanCV = {n: string; t: number; vue: Vue; sujet?: V3 | null; rayon?: number; ecl?: Ecl | ((t: number) => Ecl); chocs?: number[]; st?: number; lp?: (t: number) => Record<string, unknown>;
	suivi?: (t: number) => {de: V3; vers: V3; fov?: number; flou?: number}; sujetF?: (t: number) => V3; kf?: (k: number) => number; jeu: (c: {t: number; d: number; k: number; dur: number}) => React.ReactNode};

// ---------------------------------------------------------------- acteurs récurrents (spécifications partagées entre caméra et rendu)
const SAM_JEUNE: Tenue4 = {...SAM_NU, taille: 0.64};
/** L'Homme de suie (1,6 ×), au pied du sapin ; `a` = pose, `ouvert` = manteau ouvert, `yeux` = intensité des braises. */
const suieSpec = (t: number, o: {p?: V3; lacet?: number; a?: Angles4; ouvert?: number; yeux?: number; vif?: number; eteintes?: number} = {}): PjP => ({nom: "Su", tn: anselmeSuie(t, {ouvert: o.ouvert, yeux: o.yeux, eteintes: o.eteintes}), t, p: o.p ?? SUIE_P, lacet: o.lacet ?? 0, a: o.a ?? poser(BR), humeur: "tendu", vif: o.vif ?? 0.25, parties: VIF.souffle, ampl: 0.2});
const Suie: React.FC<Parameters<typeof suieSpec>[1] & {t: number}> = ({t, ...o}) => <Pj {...suieSpec(t, o)} />;
const SUIE_BRAS_TENDU = (lever: number, ecart = 14): Angles4 => ({brasD: [lever, ecart, 6, 0, 0], brasG: [8, 8, 20], taille: [3, 0, 0]});
const BRAS_RUBAN = {brasG: [62, -6, 40, 20] as [number, number, number, number], brasD: [6, 8] as [number, number]};
/** Caméra de gros plan sur le ruban du poignet gauche de l'Homme de suie, calculée sur la vraie main. */
const camPoignet = (s: PjP, dist = 9, haut = 0.35): {de: V3; vers: V3} => {
	const pv = propsVif(specProps({...s, vif: 0})), r = new THREE.Vector3(0, 0.4, 0).applyMatrix4(repereMain4(pv, 1));
	const Lc = rad((s.lacet ?? 0) + 75), d = new THREE.Vector3(Math.sin(Lc), haut, Math.cos(Lc)).normalize().multiplyScalar(dist);
	return {de: [r.x + d.x, r.y + d.y, r.z + d.z], vers: [r.x, r.y, r.z]};
};
const SUIE_RUBAN = (t: number): PjP => suieSpec(t, {lacet: 0, a: BRAS_RUBAN as Angles4, vif: 0});
// Sam face à l'Homme de suie (26b → 28b) : sa position et sa pose
const SAM_FACE: V3 = [-3.0, 0, 14.5];
const samFace = (t: number, lacet = 150): PjP => ({nom: "Sa", tn: SAM_NU, t, p: SAM_FACE, lacet, a: poser({brasD: [34, 80, 24, 0, 0], brasG: [34, 80, 24, 0, 0], cou: [-4, 0, 0]}), humeur: "tendu", vif: 0.5, parties: VIF.haut, expr: "peur"});
/** Position du joueur d'étoile de Pia (épaule droite) : repère de l'étoile près d'elle. */
const etoilePos = (p: V3, t: number, force = 1): V3 => [p[0] - 1.7 * 0.96, p[1] + 2.95 * 0.96 + 0.15 * Math.sin(t * 2.2) * force, p[2] + 0.8 * 0.96];

// ---------------------------------------------------------------- plans
const T3B = M(3, "Tu") - 0.05, T_CAPE = T3B + 0.95;
/** Scène 3b (v4) : un garde de la ville pose une cape bleue et un casque sur l'ado au ruban bleu, qui salue, des cristaux de glace autour des mains. */
const mainsCape = (t: number, d: number) => {
	const k = lis(k01(d, 0.3, 0.95)), fait = d >= 0.95, sal = lis(k01(d, 1.05, 1.45));
	const base = adoCeremonie(1, "bleu");
	const ado: PjP = {nom: "Ad1", tn: {...base, ...(fait ? {cape: "#2a5ac8", casque: "#b4bccc", casqueOuvert: true, plumet: "#6fb0ff"} : {}),
		extraMainD: <GlacePouvoir p={[0, -0.5, 0.3]} t={t} k={1} s={0.8} lumiere={3} />, extraMainG: <GlacePouvoir p={[0, -0.5, 0.3]} t={t} k={1} s={0.8} lumiere={3} />},
		t, p: [0.5, 0, 11.8], lacet: 0, expr: fait ? "joie" : "determine", a: poser({brasD: [mx(40, 132, sal), mx(20, 8, sal), mx(40, 112, sal), 0, 0], brasG: [40, 20, 40, 0, 0], cou: [-3, 0, 0]}), humeur: "fier", vif: 0.5, parties: VIF.haut};
	const garde: PjP = {nom: "Gd", tn: GARDE4_A, t, p: [-2.3, 0, 11.9], lacet: 90, expr: "neutre", a: poser({brasD: [mx(62, 118, k), 14, 46, 0, 0], brasG: [8, 8, 24, 0, 0]}), humeur: "calme", vif: 0.3, parties: VIF.haut};
	const hG = mainDe(garde, -1);
	const S: V3 = [-0.2, 4.0, 11.9], P: V3 = [mx(hG[0], S[0], k), mx(hG[1], S[1], k) + 0.4 * Math.sin(Math.PI * k), mx(hG[2], S[2], k)];
	return {ado, garde, P, fait};
};
const PBL = (t: number, ouvert: number, extra: Partial<Boite> = {}): Boite => ({ruban: "blanc", ouvert, s: 0.8, ...extra});
const MARCHE = (t: number): Angles4 => poser(marcheLasse(t));
const FLEURS_ADO = (age: number): Tenue4 => {const b = adoCeremonie(0, "vert"); return {...b, extraTete: <>{b.extraTete}<FleurBonnet age={age} /></>};};
const PELLETEUR = (g: number): Tenue4 => ({...figurantHiver(820 + g * 11), habit: {type: "mesure", modele: "mereSamVeste", c1: "#d8661c"}, extraMainD: <Pelle />});
const pelleter = (t: number, g: number): Angles4 => {const s = S3((t * 1.1 + g * 0.37) * 6.283), u = Math.max(0, s);
	return {taille: [16 + 14 * u, 0, 0], cou: [10, 0, 0], brasD: [38 + 34 * u, 8, 40, 0, 6], brasG: [30 + 20 * u, 10, 46, 0, 6], jambeD: [-8 * u, 14, 0, 6], jambeG: [-4, 12, 0, 6], racine: [0, 3 * u, 0]};};
const PLANS_RAW: PlanCV[] = [
	// ======================================== accroche : la boîte vide devant toute la ville (ligne 0)
	{n: "0a", t: 0, vue: {de: [-1.6, 6.9, 22.8], vers: [0.2, 4.1, 11.8], a: [-0.6, 6.3, 20.0], aVers: [0.2, 4.0, 11.8], fov: 36, flou: 2}, sujet: [0.2, 4.4, 11.8], rayon: 3, ecl: EC({forcePerso: 1.9}), lp: lpP(60), st: 1330,
		jeu: ({t}) => <Pj nom="Sa" tn={SAM_NU} t={t} p={SAM_P} lacet={0} expr="malheureux" regard={[0, -0.85]} a={poser({...PORTE_BOITE, cou: [-3, 0, 0]})} boite={PBL(t, 1, {rx: 14})} humeur="triste" vif={0.5} parties={VIF.haut} />},
	{n: "0b", t: M(0, "un") - 0.1, vue: {de: [-6, 27, 36], vers: [0.5, 1.5, 8], a: [-3.5, 12.6, 27.5], aVers: [0.5, 1.5, 9.5], fov: 54, flou: 0}, sujet: null, ecl: EW, lp: lpP(100), st: 1400,
		jeu: ({t}) => <><Pj nom="Sa" tn={SAM_NU} t={t} p={SAM_P} lacet={0} expr="malheureux" a={poser(PORTE_BOITE)} boite={PBL(t, 1, {rx: 14})} humeur="triste" vif={0.5} parties={VIF.haut} />
			{([[-5.6, 9.9, "vert"], [-3.7, 10.5, "bleu"], [-1.9, 9.8, "or"], [2.6, 10.1, "vert"], [4.5, 10.6, "bleu"], [6.3, 9.9, "or"]] as [number, number, "vert" | "bleu" | "or"][]).map(([x, z, r], i) => <BoiteRuban key={i} p={[x, 0, z]} s={1.25} ry={(i - 2.5) * 14} ruban={r} t={t} lumiere={8} />)}</>},
	{n: "0c", t: M(0, "Le") - 0.06, vue: {de: [0.3, 7.4, 14.9], vers: [0.2, 0.5, 13.5], a: [0.25, 6.2, 14.5], aVers: [0.2, 0.5, 13.5], fov: 32, flou: 3}, sujet: [0.2, 0.6, 13.5], rayon: 2, ecl: EC({forcePerso: 1.2}), lp: lpP(20), st: 1420,
		jeu: ({t, d}) => <><BoiteRuban charniere="arriere" p={BOX_P} s={1.0} ouvert={1} ruban="blanc" t={t} lumiere={16} />
			<mesh position={[0.15 + 0.06 * S3(t * 5), 3.2 - 2.6 * Math.min(1, d / 0.7), 13.55]} scale={0.028}><sphereGeometry args={[1, 8, 6]} /><meshStandardMaterial color="#ffffff" emissive="#dfeaff" emissiveIntensity={1.2} /></mesh></>},

	// ======================================== la règle et les rubans (lignes 1-5)
	{n: "1a", t: L(1) - 0.04, vue: {de: [-3, 13.2, 38], vers: [-2.5, 3.6, 11], a: [-2.5, 12.4, 34.5], aVers: [-2.2, 3.7, 11], fov: 42, flou: 0}, sujet: null, ecl: EW, lp: lpP(70),
		jeu: ({t}) => <>{[-8.4, -5.6, -2.8, 0].map((x, i) => <Pj key={i} nom={"Ad" + i} tn={adoCeremonie(i, (["vert", "bleu", "bleu", "or"] as const)[i])} t={t + i} p={[x, 0, 11.8 + (i % 2) * 0.6]} lacet={[8, -6, 5, -8][i]} expr={i === 3 ? "sourire" : "neutre"} humeur="attentif" vif={0.9} />)}
			<Pj nom="Sa" tn={SAM_NU} t={t} p={[3.0, 0, 11.8]} lacet={-8} expr="neutre" a={poser(BR)} humeur="tendu" vif={0.9} /></>},
	{n: "1b", t: M(1, "Devant") - 0.05, vue: {de: [31, 9.5, 17], vers: [-4, 4.5, 2], a: [29, 9.0, 18], aVers: [-4, 4.5, 2], fov: 50, flou: 0}, sujet: null, ecl: EW, lp: lpP(110), st: 1400,
		jeu: ({t}) => <>{[-8.4, -5.6, -2.8, 0].map((x, i) => <Pj key={i} nom={"Ad" + i} tn={adoCeremonie(i, (["vert", "bleu", "bleu", "or"] as const)[i])} t={t + i} p={[x, 0, 11.8 + (i % 2) * 0.6]} lacet={[8, -6, 5, -8][i]} expr="neutre" humeur="attentif" vif={0.9} />)}
			<Pj nom="Sa" tn={SAM_NU} t={t} p={[3.0, 0, 11.8]} lacet={-8} expr="neutre" a={poser(BR)} humeur="tendu" vif={0.9} /></>},
	{n: "2a", t: L(2) - 0.04, vue: {de: [0, 4.6, 25.5], vers: [0, 3.0, 11.6], a: [0.6, 3.7, 22.5], aVers: [0, 3.0, 11.6], fov: 40, flou: 1}, sujet: [0, 3.2, 11.6], rayon: 3.4, ecl: EC({forcePerso: 1.4}), lp: lpP(40),
		jeu: ({t}) => <><Pousses p={[0, 0, 11.6]} age={t - T_V} n={34} h={1.5} r={3.4} />
			<Pj nom="Ad0" tn={adoCeremonie(0, "vert")} t={t} p={[0, 0, 11.6]} lacet={0} expr={t < T_V ? "neutre" : "surpris"} a={poser(PORTE_BOITE)} boite={{ruban: "vert", ouvert: lis(k01(t, T_V - 0.35, T_V + 0.1)), s: 0.8, fondLumiere: lis(k01(t, T_V - 0.1, T_V + 0.4))}} humeur="attentif" vif={0.6} parties={VIF.haut} /></>},
	{n: "2b", t: M(2, "Direction") - 0.05, vue: gros([0, 4.7, 11.6], 22, 10.6, {flou: 5, pas: 1.4, fov: 32, dy: 0.0, tourne: -8}), sujet: [0, 4.9, 11.6], rayon: 2.8, ecl: EC({forcePerso: 1.7}), lp: lpP(30),
		jeu: ({t, d}) => <><Pousses p={[0, 0, 11.6]} age={t - T_V} n={34} h={1.5} r={3.4} />
			<Pj nom="Ad0" tn={FLEURS_ADO(d - 0.3)} t={t} p={[0, 0, 11.6]} lacet={22} expr="joie" a={poser({brasD: [30, 24, 60, 0, 0], brasG: [30, 24, 60, 0, 0], cou: [-6, 0, 0]})} humeur="joyeux" vif={0.9} />
			<Groupe t={t} l={[[-3.6, 11.6, 20], [3.6, 11.4, -20], [-6.2, 12.6, 25]]} mode="cheer" g={2} /></>},
	{n: "3a", t: L(3) - 0.04, vue: gros([0.2, 3.8, 11.6], 0, 11.6, {flou: 4, pas: 1.4, fov: 34, dy: 0.2}), sujet: [0.2, 4.4, 11.6], rayon: 3, ecl: EC({forcePerso: 1.7}), lp: lpP(30),
		jeu: ({t}) => {const k = lis(k01(t, T_B - 0.15, T_B + 0.5)), gl = (x: number) => <GlacePouvoir p={[0, -0.5, 0.3]} t={t} k={k} s={x} lumiere={3} />;
			return <Pj nom="Ad1" tn={{...adoCeremonie(1, "bleu"), extraMainD: gl(0.8), extraMainG: gl(0.8)}} t={t} p={[0.2, 0, 11.6]} lacet={0} expr={t < T_B ? "neutre" : "surpris"} a={poser({brasD: [70, -22, 40, 0, 0], brasG: [70, -22, 40, 0, 0], cou: [-4, 0, 0]})} humeur="attentif" vif={0.4} parties={VIF.corps} />;}},
	{n: "3b", t: T3B, vue: gros([-0.5, 4.3, 11.8], 0, 15.0, {flou: 3, pas: 1.4, fov: 36, dy: 0.1}), sujet: [0.5, 4.6, 11.8], rayon: 4, ecl: EC({forcePerso: 1.5}), lp: lpP(30), st: 1380,
		jeu: ({t, d}) => {const m = mainsCape(t, d);
			return <><Pj {...m.ado} /><Pj {...m.garde} />
				{!m.fait && <mesh position={m.P} rotation={[0.4, 0.3, 0.2]}><boxGeometry args={[1.5, 0.12, 1.3]} /><meshStandardMaterial color="#2a5ac8" roughness={0.8} emissive="#1a3a90" emissiveIntensity={0.4} /></mesh>}</>;}},
	{n: "4a", t: L(4) - 0.04, vue: gros([0, 4.3, 11.6], 0, 11.4, {flou: 4, pas: 1.5, fov: 34, dy: -0.5, tourne: 6}), sujet: [0, 4.6, 11.6], rayon: 3, ecl: EC({forcePerso: 1.5}), lp: lpP(30),
		jeu: ({t}) => {const u = t - T_O, hb = [0.0, 3.3, 12.2] as V3;
			return <><Pj nom="Ad2" tn={adoCeremonie(2, "or")} t={t} p={[0, 0, 11.6]} lacet={0} expr={u < 0 ? "neutre" : "joie"} a={poser(PORTE_BOITE)} boite={{ruban: "or", ouvert: lis(k01(t, T_O - 0.35, T_O + 0.1)), s: 0.8}} humeur="attentif" vif={0.6} parties={VIF.haut} />
				{u > -0.05 && <EtoilePia p={[hb[0] + 0.3, hb[1] + 2.6 * lis(k01(u, 0, 1.0)), hb[2] + 0.4]} t={t} force={1.3} s={0.5 * lis(k01(u, 0, 0.3))} lumiere={4} />}</>;}},
	{n: "4b", t: M(4, "Les") - 0.05, vue: gros([0, 6.4, 11.6], 0, 13, {flou: 4, pas: 1.6, fov: 38, dy: -2.4, tourne: 5}), sujet: [0, 4.9, 11.6], rayon: 3.2, ecl: EC({forcePerso: 1.5}), lp: lpP(40),
		jeu: ({t, d}) => <><Pj nom="Ad2" tn={adoCeremonie(2, "or")} t={t} p={[0, 0, 11.6]} lacet={0} expr="joie" a={poser({brasD: [166, 22, 14, 0, 0], brasG: [30, 40, 50, 0, 0], cou: [-6, 0, 0]})} humeur="joyeux" vif={0.5}
				fx={(pv, main) => {const h = main(-1); return <EtoilePia p={[h[0], h[1] + 0.9, h[2]]} t={t} force={1.3} s={0.5} lumiere={4} />;}} />
			<Groupe t={t} l={[[-4.2, 11.4, 15], [4.2, 11.0, -15], [-7.4, 11.8, 20], [7.2, 11.6, -20]]} mode="cheer" g={4} /></>},
	{n: "5a", t: L(5) - 0.04, vue: {de: [-11.5, 1.1, 2.5], vers: [-6.5, 1.0, 6.5], a: [-8.5, 1.1, 9.8], aVers: [-4, 1.0, 7.5], fov: 54, flou: 2.5}, sujet: null, ecl: EC({forcePerso: 1.0}), lp: lpP(20), st: 1380,
		jeu: () => null},
	{n: "5b", t: M(5, "Et") - 0.05, vue: {de: [-6, 5.8, 27.5], vers: [3, 12.5, -8], a: [-3.5, 6.6, 26.5], aVers: [3, 12.5, -8], fov: 58, flou: 0}, sujet: null, ecl: EW, lp: lpP(70), st: 1420,
		jeu: ({t}) => <>{[-4.2, -1.4, 1.4, 4.2].map((x, i) => <Pj key={i} nom={"Af" + i} tn={FIG[i + 2]} t={t + i} p={[x, 0, 15.4 + (i % 2)]} lacet={180 + (i - 1.5) * 8} expr="neutre" a={poser(BR)} humeur="calme" vif={0.8} />)}</>},

	// ======================================== Pia et Gaspard (lignes 6-9)
	{n: "6a", t: L(6) - 0.04, vue: gros([-3.0, 4.5, 12.4], 14, 10.6, {flou: 5, pas: 1.2, fov: 32, dy: 0.0, tourne: -8}), sujet: [-3.0, 4.6, 12.4], rayon: 2.8, ecl: EC({forcePerso: 1.8}), lp: lpP(30),
		jeu: ({t, d}) => {const sg = lis(k01(d, 0.35, 0.8)), cl = d > 0.9 && d < 1.15;
			return <Pj nom="Pi" tn={PIA} t={t} p={PIA_P} lacet={14} expr={cl ? "ferme_heureux" : d < 0.45 ? "sourire" : "joie"} regard={[mx(0.1, 0.95, sg), 0.05]} a={poser({...PORTE_BOITE, brasD: [34 + 16 * Math.max(0, S3(d * 11)) * sg, -16, 52, 12, 10, 0], cou: [0, 0, 7 * sg]})} boite={{ruban: "or", ouvert: 0, s: 0.8}} humeur="joyeux" vif={0.9} parties={VIF.haut} />;}},
	{n: "6b", t: T_PIA_OUVRE - 0.35, vue: gros([-3.0, 4.6, 12.4], 6, 11.2, {flou: 4, pas: 1.8, fov: 34, dy: -0.2, tourne: 8}), sujet: [-3.0, 4.8, 12.4], rayon: 3, ecl: EC({forcePerso: 1.6}), lp: lpP(30),
		jeu: ({t}) => {const u = t - T_PIA_OUVRE, a0 = u * 6.5;
			return <><Pj nom="Pi" tn={PIA} t={t} p={PIA_P} lacet={6} expr={u < 0.1 ? "neutre" : u < 0.9 ? "surpris" : "rire"} a={poser(PORTE_BOITE)} boite={{ruban: "or", ouvert: lis(k01(t, T_PIA_OUVRE - 0.35, T_PIA_OUVRE + 0.1)), s: 0.8}} humeur="joyeux" vif={0.8} parties={VIF.haut} />
				{u > -0.05 && <EtoilePia p={[PIA_P[0] + Math.sin(a0) * 1.5, PIA_P[1] + 3.2 + 1.0 * lis(k01(u, 0, 1.0)) + 0.2 * S3(a0 * 2), PIA_P[2] + 0.9 + Math.cos(a0) * 0.5]} t={t} force={1} s={0.36 * lis(k01(u, 0, 0.3))} lumiere={4} />}</>;}},
	{n: "7a", t: L(7) - 0.04, vue: {de: [-11, 7.6, 27], vers: [3, 6.4, 15.5], a: [-8, 7.2, 26], aVers: [4, 6.4, 15.5], fov: 50, flou: 0}, sujet: null, ecl: EW, lp: lpP(60),
		jeu: ({t}) => {const p0 = (s: number): V3 => {const u = Math.max(0, s - L(7)), x = mx(-3, 13, lis(k01(u, 0, 1.6))), z = 13 + 6 * S3(u * 4.2) + 3 * k01(u, 0, 1.6);
				return [x, 6.4 + 1.4 * S3(u * 5.4) + 0.8 * k01(u, 0, 1), z];};
			return <><Groupe t={t} l={[[-6, 14, 40], [-2.4, 16.4, 20], [2.4, 17, -20], [6.6, 15, -40]]} mode="choc" t0={L(7) + 0.5} g={5} />
				<EtoilePia p={p0(t)} t={t} force={1.2} s={0.85} lumiere={8} /><TraineeEtoile pos={p0} t={t} s={0.8} /></>;}},
	{n: "7b", t: M(7, "mis") - 0.25, vue: gros([3.4, 4.8, 11.6], 10, 11.4, {flou: 4, pas: 1.6, fov: 34, dy: -0.1, tourne: -8}), sujet: [3.4, 4.9, 11.6], rayon: 3, ecl: EC({forcePerso: 1.7}), lp: lpP(30), chocs: [T_FEU],
		jeu: ({t}) => {const p0 = (s: number): V3 => [mx(-2.4, 6.2, lis(k01(s, T_FEU - 0.55, T_FEU + 0.5))), 5.6 + 0.6 * S3(s * 6) , mx(13.5, 10.8, lis(k01(s, T_FEU - 0.55, T_FEU + 0.5)))];
			return <><Pj nom="Ga" tn={t < T_FEU ? GASPARD : gaspardFeu(t - T_FEU)} t={t} p={GAS_P} lacet={10} expr={t < T_FEU ? "moqueur" : "choque"} a={poser(BR)} humeur="fier" vif={0.7} parties={VIF.haut} />
				<EtoilePia p={p0(t)} t={t} force={1.2} s={0.34} lumiere={3} /><TraineeEtoile pos={p0} t={t} n={5} s={0.3} /></>;}},
	{n: "8a", t: L(8) - 0.03, vue: gros([3.4, 4.8, 11.6], 0, 10.2, {flou: 5, pas: 0.7, fov: 32, dy: -0.1, tourne: 6}), sujet: [3.4, 4.9, 11.6], rayon: 2.6, ecl: EC({forcePerso: 1.2}), lp: lpP(30), chocs: [L(8) + 0.05], st: 1380,
		jeu: ({t, d}) => {const tap = S3(d * 26);
			return <><Pj nom="Ga" tn={gaspardFeu(t - T_FEU)} t={t} p={GAS_P} lacet={0} qui="gaspard" expr="choque" a={poser({brasD: [118 + 8 * tap, 62, 104, 0, 0], brasG: [118 - 8 * tap, 62, 104, 0, 0], cou: [-2, 0, 0]})} humeur="nerveux" vif={0.4} parties={VIF.souffle} />
				<Pj nom="Pi" tn={PIA} t={t} p={[1.4, 0, 10.2]} lacet={10} expr="surpris" a={poser({brasD: [150, 30, 120, 0, 0], brasG: [150, 30, 120, 0, 0]})} humeur="nerveux" vif={0.5} /></>;}},
	{n: "9a", t: L(9) - 0.04, vue: gros([3.4, 4.8, 11.6], 8, 10.6, {flou: 5, pas: 1.3, fov: 32, dy: -0.1, tourne: -6}), sujet: [3.4, 4.9, 11.6], rayon: 2.8, ecl: EC({forcePerso: 0.9}), lp: lpP(30),
		jeu: ({t, d}) => <><Pj nom="Ga" tn={GASPARD} t={t} p={GAS_P} lacet={8} expr={d < 0.5 ? "colere" : "moqueur"} a={poser({brasD: [10, 14, 30, 0, 0], brasG: [14, 12, 40, 0, 0], cou: [-8 * lis(k01(d, 0.3, 0.9)), 0, 0]})} humeur="fier" vif={0.7} parties={VIF.haut} />
			<Pj nom="Ma" tn={{...figurantHiver(910, {genre: "garcon", bonnet: false}), taille: 1.12, echarpe: "#c8302a"}} t={t} p={[6.8, 0, 9.8]} lacet={-12} expr="neutre" a={poser(BR)} humeur="fier" vif={0.6} /></>},
	{n: "9b", t: M(9, "Ruban") - 0.06, vue: gros([3.4, 4.6, 11.6], -10, 10.2, {flou: 4, pas: 1.2, fov: 32, dy: -0.1, tourne: 8}), sujet: [3.4, 4.8, 11.6], rayon: 2.8, ecl: EC({forcePerso: 0.9}), lp: lpP(30),
		jeu: ({t, d}) => <Pj nom="Ga" tn={gaspardGlace(t, lis(k01(d, 0.1, 0.5)))} t={t} p={GAS_P} lacet={-10} expr="moqueur" regard={[-0.7, 0]} a={poser({brasD: [75, 22, 52, 30, 0], brasG: [8, 8, 20], cou: [-6, 16, 0]})} humeur="fier" vif={0.6} parties={VIF.haut} />},

	// ======================================== la boîte vide (lignes 10-14)
	{n: "10a", t: L(10) - 0.04, vue: {de: [0.6, 5.6, 25.5], vers: [0.2, 4.4, 11], a: [0.4, 5.4, 25.5], aVers: [0.2, 4.4, 14], fov: 40, flou: 1}, sujet: null, ecl: EC({forcePerso: 1.5}), lp: lpP(70),
		suivi: (t) => {const z = mx(10.2, 14.0, lis(k01(t, L(10), M(10, "Ruban") - 0.05)));
			return {de: [0.9, 5.2, z + 12.5], vers: [0.2, 4.3, z], fov: 40, flou: 1};},
		sujetF: (t) => tete([0.2, 0, mx(10.2, 14.0, lis(k01(t, L(10), M(10, "Ruban") - 0.05)))]),
		jeu: ({t}) => {const z = mx(10.2, 14.0, lis(k01(t, L(10), M(10, "Ruban") - 0.05))), u = k01(t, L(10), M(10, "Ruban") - 0.05);
			return <Pj nom="Sa" tn={SAM_NU} t={t} p={[0.2, 0, z]} lacet={0} expr={u < 0.6 ? "triste" : "determine"} a={{...MARCHE(t), cou: [mx(22, -3, lis(k01(u, 0.3, 0.95))), 0, 0]}} humeur="tendu" vif={0.7} parties={VIF.marche} />;}},
	{n: "10b", t: M(10, "Ruban") - 0.05, vue: {de: [3.4, 1.7, 13.2], vers: [-1.3, 0.9, 9.2], a: [2.4, 1.4, 12.2], aVers: [-1.3, 0.8, 9.1], fov: 34, flou: 3}, sujet: [-1.3, 0.9, 9.2], rayon: 2.4, ecl: EC({forcePerso: 1.2}), lp: (t) => ({...lpP(20)(t), cadeaux: false}), st: 1420,
		jeu: ({t, d}) => <>{(["vert", "bleu", "or"] as const).map((r, i) => <BoiteRuban key={r} p={[-3.4 - i * 1.3, 0, 7.4 - i * 0.4]} s={0.8} ruban={r} ry={20 * i} t={t} lumiere={6} />)}
			<BoiteRuban p={[-1.3, 0, 9.1]} s={0.9} ruban="blanc" t={t} lumiere={16} ry={-10} />
			<Pj nom="Sa" tn={SAM_NU} t={t} p={[-1.0, 0, 10.9]} lacet={180} expr="neutre" a={{...tombeGenoux(Math.min(1, d * 1.4) + 0.4), brasD: [96 - 8 * lis(k01(d, 0.6, 1.1)), 4, 20, 0, 0], brasG: [80, 12, 30, 0, 0], taille: [8, 0, 0]}} humeur="tendu" vif={0.3} parties={VIF.souffle} /></>},
	{n: "10c", t: M(10, "Personne") - 0.05, vue: {de: [2.0, 6.2, 17.5], vers: [-9.5, 4.8, 9.0], a: [1.2, 6.0, 17.0], aVers: [-9.8, 4.8, 8.6], fov: 42, flou: 1}, sujet: [-9, 4.8, 9], rayon: 5, ecl: EC({forcePerso: 1.4}), lp: lpP(60),
		jeu: ({t}) => <>{[[-8.4, 7.4, 62], [-10.4, 10.4, 78], [-7.2, 12.3, 50], [-11.6, 5.0, 66]].map(([x, z, lc], i) =>
			<Pj key={i} nom={"Cf" + i} tn={FIG[i + 3]} t={t + i * 0.6} p={[x, 0, z]} lacet={lc} expr={(["surpris", "choque", "surpris", "peur"] as const)[i]} a={poser({...BR, cou: [4, i % 2 ? 12 : -12, i % 2 ? 8 : -8], taille: [4, 0, i % 2 ? 6 : -6]})} humeur="nerveux" vif={0.9} />)}</>},
	{n: "11a", t: L(11) - 0.04, vue: gros([0.2, 4.8, 11.8], 0, 10.2, {flou: 5, pas: 1.4, fov: 32, dy: -0.2, tourne: -6}), sujet: [0.2, 4.9, 11.8], rayon: 2.8, ecl: EC({forcePerso: 1.9}), lp: lpP(30),
		jeu: ({t, d}) => <Pj nom="Sa" tn={SAM_NU} t={t} p={SAM_P} lacet={0} expr={d < 0.5 ? "surpris" : "sourire"} regard={[0, -0.5]} a={poser(PORTE_BOITE)} boite={PBL(t, lis(k01(d, 0.12, 0.5)), {rx: 14 * lis(k01(d, 0.2, 0.6))})} humeur="tendu" vif={0.5} parties={VIF.haut} />},
	{n: "11b", t: M(11, "Rien") - 0.05, vue: {de: [0.2, 8.6, 14.0], vers: [0.2, 0.4, 13.5], a: [0.2, 7.4, 13.9], aVers: [0.2, 0.4, 13.5], fov: 30, flou: 3}, sujet: [0.2, 0.6, 13.5], rayon: 2, ecl: EC({forcePerso: 1.2}), lp: lpP(20),
		jeu: ({t}) => <BoiteRuban charniere="arriere" p={BOX_P} s={1.0} ouvert={1} ruban="blanc" t={t} lumiere={6} />},
	{n: "12a", t: L(12) - 0.04, vue: gros([0.2, 4.8, 11.8], 0, 10.4, {flou: 5, pas: 1.0, fov: 32, dy: -0.2, tourne: 6}), sujet: [0.2, 4.9, 11.8], rayon: 2.8, ecl: EC({forcePerso: 1.9}), lp: lpP(30),
		jeu: ({t, d}) => {const sh = S3(d * 13) * Math.exp(-d * 0.6), u = k01(d, 0.5, 2.6);
			return <Pj nom="Sa" tn={SAM_NU} t={t} p={SAM_P} lacet={0} expr={u < 0.3 ? "surpris" : u < 0.7 ? "triste" : "malheureux"} a={poser({...PORTE_BOITE, brasD: [34 + 8 * sh, -16, 52, 12, 10, 0], brasG: [34 + 8 * sh, -16, 52, 12, 10, 0], cou: [8 * u, 0, 0]})} boite={PBL(t, 1, {rx: 14 + 14 * sh})} humeur="tendu" vif={0.4} parties={VIF.souffle} />;}},
	{n: "12b", t: M(12, "Juste") - 0.05, vue: {de: [0.2, 4.9, 17.4], vers: [0.2, 0.4, 13.55], a: [0.2, 4.0, 16.0], aVers: [0.2, 0.4, 13.55], fov: 30, flou: 3}, sujet: [0.2, 0.5, 13.5], rayon: 2, ecl: EC({forcePerso: 1.2}), lp: lpP(20), st: 1440,
		jeu: ({t}) => <BoiteRuban charniere="arriere" p={BOX_P} s={1.0} ouvert={1} ruban="blanc" t={t} lumiere={4} />},
	{n: "13a", t: L(13) - 0.03, vue: gros([3.4, 4.8, 11.6], -22, 10.2, {flou: 5, pas: 0.7, fov: 32, dy: -0.1, tourne: 6}), sujet: [3.4, 4.9, 11.6], rayon: 2.6, ecl: EC({forcePerso: 1.2}), lp: lpP(30), st: 1380,
		jeu: ({t, d}) => <Pj nom="Ga" tn={GASPARD} t={t} p={GAS_P} lacet={-62} qui="gaspard" expr="moqueur" a={poser({brasD: [84 + 3 * S3(d * 6), 4, 6, 0, 0], brasG: [8, 8, 20], taille: [3, 0, 6], cou: [0, 4, 0]})} humeur="fier" vif={0.5} parties={VIF.haut} />},
	{n: "14a", t: L(14) - 0.04, vue: {de: [3, 13.2, 40], vers: [0.2, 3.0, 12], a: [3, 12.4, 46], aVers: [0.2, 3.4, 12], fov: 44, flou: 0}, sujet: null, ecl: EW, lp: lpP(90), st: 1400,
		jeu: ({t}) => <><Pj nom="Sa" tn={SAM_NU} t={t} p={SAM_P} lacet={0} expr="malheureux" a={poser(PORTE_BOITE)} boite={PBL(t, 1, {rx: 14})} humeur="triste" vif={0.5} parties={VIF.haut} />
			<Groupe t={t} l={[[-5.0, 15, 90], [-5.6, 18, 90], [-4.6, 21, 90], [5.0, 14.6, -90], [5.8, 17.6, -90], [4.8, 21, -90]]} mode="rire" g={1} /></>},
	{n: "14b", t: LG[14].fin - 0.12, vue: gros([0.2, 4.8, 11.8], 0, 10.2, {flou: 5, pas: 0.5, fov: 32, dy: -0.2, tourne: 0}), sujet: [0.2, 4.9, 11.8], rayon: 2.8, ecl: EC({forcePerso: 1.9}), lp: lpP(30), st: 1420,
		jeu: ({t}) => <Pj nom="Sa" tn={SAM_NU} t={t} p={SAM_P} lacet={0} expr="malheureux" a={poser({...PORTE_BOITE, cou: [6, 0, 0]})} boite={PBL(t, 1, {rx: 14})} humeur="triste" vif={0.3} parties={VIF.souffle} />},

	// ======================================== l'enjeu (lignes 15-16)
	{n: "15a", t: L(15) - 0.04, vue: {de: [-3, 6.8, 27.5], vers: [-12.4, 6.4, 15.0], a: [-5.5, 6.6, 25.5], aVers: [-12.4, 6.4, 15.0], fov: 40, flou: 1.5}, sujet: null, ecl: EC({forcePerso: 1.0}), lp: lpP(20),
		jeu: () => <PanneauEcole p={[-12.4, 0, 15.0]} ry={28} />},
	{n: "15b", t: M(15, "Tu") - 0.05, vue: {de: [5.0, 4.4, 19.6], vers: [-16, 3.6, 19.8], a: [3.0, 4.4, 20.0], aVers: [-18, 3.6, 19.8], fov: 46, flou: 1}, sujet: [-7, 4.6, 19.6], rayon: 6, ecl: EC({forcePerso: 2.0}), lp: lpP(20),
		jeu: ({t}) => <>{[-6, -9.2, -12.4, -15.6, -18.8].map((x, i) => <Pj key={i} nom={"Pe" + i} tn={PELLETEUR(i)} t={t + i * 0.3} p={[x, 0, 19.5 + (i % 2) * 0.8]} lacet={80 + i * 4} expr="neutre" a={poser(pelleter(t, i))} humeur="las" vif={0.4} parties={VIF.souffle} />)}</>},
	{n: "16a", t: L(16) - 0.04, vue: gros([-14, 4.8, 17.5], -30, 10.2, {flou: 5, pas: 1.2, fov: 32, dy: -0.1, tourne: 6}), sujet: [-14, 4.9, 17.5], rayon: 2.8, ecl: EC({forcePerso: 1.8}), lp: lpP(20),
		jeu: ({t, d}) => <><Pj nom="Me" tn={MERE_SAM} t={t} p={[-14, 0, 17.5]} lacet={-30} expr={d < 0.7 ? "neutre" : "triste"} regard={[mx(0, -0.8, lis(k01(d, 0.3, 0.9))), 0]} a={poser({brasD: [18, 8, 30, 0, 0], brasG: [14, 10, 34, 0, 0], cou: [2, 14 * lis(k01(d, 0.3, 0.9)), 0]})} humeur="las" vif={0.6} parties={VIF.haut} />
			{[[-18.5, 15.2, 60], [-11.2, 14.4, 70]].map(([x, z, lc], i) => <Pj key={i} nom={"Pf" + i} tn={PELLETEUR(i + 5)} t={t + i} p={[x, 0, z]} lacet={lc} expr="neutre" a={poser(pelleter(t, i + 2))} humeur="las" vif={0.4} parties={VIF.souffle} />)}</>},
	{n: "16b", t: M(16, "Toi") - 0.1, vue: {de: [0.0, 2.8, 26.0], vers: [0.0, 2.9, 12], a: [0.0, 2.9, 23.5], aVers: [0.0, 2.9, 12], fov: 32, flou: 3}, sujet: [0, 3.0, 12], rayon: 3.2, st: 1460,
		ecl: EC({forcePerso: 1.6, etal: {...(ECL_CV.placeProche.etal as object), vignette: 0.7, sat: 0.3, ombres: ["#5a3418", 0.08], lumieres: ["#ffc878", 0.14]} as Ecl["etal"]}), lp: lpP(20),
		jeu: ({t, d}) => <><Pj nom="Me" tn={{...MERE_SAM, extraMainD: undefined}} t={t} p={[-0.8, 0, 12]} lacet={62} expr="sourire" a={poser({...tombeGenoux(1.5), taille: [4, 0, 0], cou: [8, 0, 0], brasD: [30, 10, 66, 0, 0], brasG: [30, 10, 66, 0, 0]})} humeur="calme" vif={0.4} parties={VIF.souffle} />
			<Pj nom="Sj" tn={SAM_JEUNE} t={t} p={[0.8, 0, 12]} lacet={-62} expr="sourire" a={poser({...BR, cou: [-4 + 3 * S3(d * 2), 0, 0]})} humeur="calme" vif={0.4} parties={VIF.souffle} /></>},

	// ======================================== l'indice (lignes 17-18)
	{n: "17a", t: L(17) - 0.04, vue: {de: [0.4, 4.9, 24.0], vers: [0, 4.0, 12], a: [0.2, 4.7, 21.5], aVers: [0, 4.0, 12], fov: 38, flou: 1.5}, sujet: [0, 4.3, 12], rayon: 3.4, ecl: EC({forcePerso: 1.7}), lp: lpP(40),
		jeu: ({t}) => {const k = lis(k01(t, L(17), T_CONTACT)), px = mx(-5.2, -1.55, k);
			return <><Pj nom="Pi" tn={PIA} t={t} p={[px, 0, 12.2]} lacet={75} expr="sourire" a={t < T_CONTACT - 0.3 ? poser(marcheLasse(t)) : poser({brasD: [64, 6, 8, 0, 0], brasG: [8, 8, 20]})} humeur="joyeux" vif={0.5} parties={VIF.marche} />
				<Pj nom="Sa" tn={SAM_NU} t={t} p={[1.5, 0, 12]} lacet={-75} expr="surpris" a={poser({brasG: [64, 6, 8, 0, 0], brasD: [8, 8, 20, 0, 0], cou: [6, 0, 0]})} humeur="tendu" vif={0.5} parties={VIF.haut} /></>;}},
	{n: "17b", t: M(17, "Son") - 0.05, vue: {de: [-0.4, 5.2, 24.0], vers: [-0.3, 4.6, 12], a: [-0.4, 5.1, 22.0], aVers: [-0.3, 4.6, 12], fov: 38, flou: 1.5}, sujet: [-1.2, 4.5, 12], rayon: 3.6, ecl: EC({forcePerso: 1.6}), lp: lpP(40),
		jeu: ({t}) => {const f = 1 + lis(k01(t, T_DOUBLE, T_DOUBLE + 0.3)) * (1 - lis(k01(t, T_DOUBLE + 1.2, T_DOUBLE + 1.7))), pp: V3 = [-1.55, 0, 12.2];
			return <><Pj nom="Pi" tn={PIA} t={t} p={pp} lacet={75} expr="sourire" a={poser({brasD: [64, 6, 8, 0, 0], brasG: [8, 8, 20]})} humeur="joyeux" vif={0.4} parties={VIF.haut} />
				<Pj nom="Sa" tn={SAM_NU} t={t} p={[1.5, 0, 12]} lacet={-75} expr="surpris" a={poser({brasG: [64, 6, 8, 0, 0], brasD: [8, 8, 20, 0, 0], cou: [6, 0, 0]})} humeur="tendu" vif={0.4} parties={VIF.haut} />
				<EtoilePia p={[pp[0] - 0.6, 6.3 + 0.12 * S3(t * 2.2), pp[2] + 0.8]} t={t} force={f} s={0.4} lumiere={4} /></>;}},
	{n: "17c", t: M(17, "Personne") - 0.05, vue: gros([-0.1, 4.4, 12], 6, 11.8, {flou: 4, pas: 1.0, fov: 34, dy: -0.2, tourne: -6}), sujet: [-0.1, 4.5, 12], rayon: 3.6, ecl: EC({forcePerso: 1.7}), lp: lpP(40),
		jeu: ({t}) => {const pp: V3 = [-1.5, 0, 12.2];
			return <><Pj nom="Pi" tn={PIA} t={t} p={pp} lacet={75} expr="sourire" regard={[0.6, 0]} a={poser({brasD: [8, 8, 20, 0, 0], brasG: [8, 8, 20]})} humeur="calme" vif={0.6} parties={VIF.haut} />
				<Pj nom="Sa" tn={SAM_NU} t={t} p={[1.3, 0, 12.2]} lacet={-75} expr="malheureux" regard={[0, -0.8]} a={poser({...BR, cou: [14, 0, 0]})} humeur="triste" vif={0.5} parties={VIF.haut} />
				<EtoilePia p={etoilePos(pp, t, 1)} t={t} force={1} s={0.36} lumiere={3} /></>;}},
	{n: "18a", t: L(18) - 0.04, vue: {de: [0.2, 8.4, 15.4], vers: [0.2, 0.4, 13.55], a: [0.2, 6.8, 14.6], aVers: [0.2, 0.4, 13.55], fov: 28, flou: 3}, sujet: [0.2, 0.5, 13.5], rayon: 2, ecl: EC({forcePerso: 1.2}), lp: lpP(20), st: 1440,
		jeu: ({t}) => <BoiteRuban charniere="arriere" p={BOX_P} s={1.0} ouvert={1} ruban="blanc" fondGrave t={t} lumiere={4} />},
	{n: "18b", t: M(18, "toi") - 0.2, vue: {de: [0.2, 5.6, 14.3], vers: [0.2, 0.4, 13.55], a: [0.2, 4.8, 14.0], aVers: [0.2, 0.4, 13.55], fov: 24, flou: 2}, sujet: [0.2, 0.5, 13.5], rayon: 2, ecl: EC({forcePerso: 1.2}), lp: lpP(20), st: 1500,
		jeu: ({t, d}) => <BoiteRuban charniere="arriere" p={BOX_P} s={1.0} ouvert={1} ruban="blanc" fondGrave fondLumiere={0.55 * lis(k01(d, 0.3, 1.4))} t={t} lumiere={5} />},

	// ======================================== la suie (lignes 19-24)
	{n: "19a", t: L(19) - 0.04, vue: {de: [21, 13.5, -4], vers: [13, 23, -34.75], a: [19, 15, -9], aVers: [13, 23.3, -34.75], fov: 34, flou: 0}, sujet: null, ecl: EW, lp: lpP(0), chocs: [M(19, "heures") + 0.1, M(19, "heures") + 0.6], st: 1400,
		jeu: () => null},
	{n: "19b", t: T_TOUTES - 0.05, vue: {de: [-28, 35, 53], vers: [12, 8, -12], a: [-24, 33, 49], aVers: [12, 8, -12], fov: 52, flou: 0}, sujet: null, ecl: EW, lp: lpP(40), st: 1420,
		jeu: () => null},
	{n: "19c", t: M(19, "En") - 0.08, vue: {de: [1.6, 2.2, 16.5], vers: [-9.4, 5.4, 7.8], a: [1.0, 2.4, 15.6], aVers: [-9.6, 5.4, 7.8], fov: 42, flou: 1.5}, sujet: [-9, 5.0, 8.5], rayon: 5, ecl: EC({forcePerso: 1.3}), lp: lpP(40),
		jeu: ({t}) => <><pointLight position={[-7.5, 0.6, 9.5]} color="#ff6a2a" intensity={26} distance={13} />
			<Groupe t={t} l={[[-8.8, 7.2, 64], [-10.2, 10.4, 80], [-7.0, 12.6, 52], [-11.6, 4.6, 66]]} mode="leve" g={6} /></>},
	{n: "20a", t: L(20) - 0.04, vue: {de: [7.2, 20.5, 41.0], vers: [0, 11.6, 48.6], a: [6.0, 19.2, 41.8], aVers: [0, 11.6, 48.6], fov: 48, flou: 0}, sujet: null, ecl: {...EW, forcePerso: 1.3}, lp: lpP(30), st: 1400,
		jeu: ({t, d}) => {
			// un bonhomme (s 0,62 ≈ 1,5 × la cheminée) : A sort déjà de la cheminée à la 1re image puis saute sur la pente ; B et C glissent vers la caméra
			const Z0 = TOIT.p[2], CH = TOIT.cheminees, haut = 16.1;
			const bn = (x: number, tSl: number, dur: number, em: number) => {
				const g = Math.max(0, (d - tSl) / dur), hop = lis(k01(d, tSl, tSl + 0.2)), on = d >= tSl;
				const y = on ? mx(haut, 14.25 - 5 * Math.min(1, g), hop) : haut - 3.6 * (1 - em), zr = on ? mx(3.5, 4, hop) - 8 * Math.min(1, g) : 3.5;
				return {x, y, z: Z0 + zr, g: on ? Math.min(1, g) : 0, on, fin: g >= 1};
			};
			const A = bn(CH[1], 0.62, 1.1, 0.3 + 0.7 * lis(k01(d, 0, 0.5))), B = bn(CH[2], -0.4, 1.3, 1), C = bn(CH[3], 0.12, 1.2, 1);
			return <><ToitSuie traces={[A, B, C].map((q) => ({x: q.x, g: q.g}))} />
				<pointLight position={[3, 24, 42]} color="#bcd4ff" intensity={150} distance={34} decay={2} /><pointLight position={[-6, 9, 40]} color="#ffd8a0" intensity={60} distance={24} decay={2} />
				{[A, B, C].map((q, i) => <BonhommeSuie key={i} {...bonhommeSuie(i + 2)} s={0.62} yeux={1} p={[q.x, q.y, q.z]} ry={Math.PI + 0.25 * (i - 1)} t={t + i} bras={0.85} penche={q.on ? 24 : 4} />)}</>;}},
	{n: "20b", t: M(20, "Pas") - 0.05, vue: {de: [0, 3.0, 30], vers: [0, 3.8, 13], a: [0.6, 3.4, 26.5], aVers: [0, 3.8, 13], fov: 62, flou: 0}, sujet: [0, 3.2, 13], rayon: 6, ecl: {...EW, forcePerso: 1.2}, lp: lpP(80),
		jeu: ({t, d}) => <><pointLight position={[0, 7, 18]} color="#a8c4ff" intensity={90} distance={22} decay={2} /><pointLight position={[0, 3, 20]} color="#ffd8a0" intensity={30} distance={16} decay={2} />
			<Groupe t={t} l={[[-6.8, 16, 90], [-7.8, 19.5, 100], [6.8, 16.5, -90], [7.9, 20, -100], [-9.2, 23, 95], [9.4, 23.5, -95]]} mode="choc" t0={d < 0 ? 0 : t - d + 0.35} g={3} />
			{[[-4.2, 13], [0.4, 11.4], [4.8, 13.6]].map(([x, z], i) => <BonhommeSuie key={i} {...bonhommeSuie(i + 1)} s={1.5} yeux={1} p={[x, Math.max(0, 8 * (1 - lis(k01(d, i * 0.12, 0.5 + i * 0.12)))), z]} ry={[0.3, 0, -0.3][i]} t={t + i} bras={i === 1 ? 0.7 : 0.3} />)}</>},
	{n: "20c", t: M(20, "Des", 0, 1) - 0.05, vue: gros([0.5, 3.4, 11.5], 0, 7.6, {flou: 4, pas: 1.4, fov: 30, dy: 0.0, tourne: 6}), sujet: [0.5, 3.4, 11.5], rayon: 2.4, ecl: EC({forcePerso: 1.4}), lp: lpP(40),
		jeu: ({t, d}) => <><BonhommeSuie {...bonhommeSuie(1)} p={[0.5, 0, 11.5]} ry={0} t={t} bras={0.5} yeux={lis(k01(d, 0.1, 0.5))} />
			<BonhommeSuie {...bonhommeSuie(2)} p={[-3.2, 0, 12.5]} ry={0.4} t={t + 1} bras={0.2} yeux={lis(k01(d, 0.3, 0.7))} /><BonhommeSuie {...bonhommeSuie(3)} p={[4.2, 0, 12.8]} ry={-0.4} t={t + 2} bras={0.2} yeux={lis(k01(d, 0.2, 0.6))} /></>},
	{n: "21a", t: L(21) - 0.04, vue: {de: [3.8, 2.4, 27], vers: [-0.4, 8.5, 11], a: [2.6, 2.6, 24.5], aVers: [-0.2, 8.0, 11], fov: 50, flou: 0}, sujet: null, ecl: {...EW, forcePerso: 1.2}, lp: lpP(60), st: 1450,
		jeu: ({t, d}) => <><ColonneSuie de={[-4.5, 27, 9]} vers={[0, 1.0, 11]} t={t} k={lis(k01(d, 0, 1.2))} />
			<BonhommeSuie {...bonhommeSuie(1)} p={[-5.2, 0, 14.5]} ry={0.5} t={t} bras={0.2} yeux={1} /><BonhommeSuie {...bonhommeSuie(3)} p={[5.8, 0, 14.8]} ry={-0.5} t={t + 1} bras={0.2} yeux={1} /></>},
	{n: "21b", t: M(21, "L'Homme") - 0.18, vue: {de: [2.4, 1.4, 27.5], vers: [0, 6.6, 11], a: [1.6, 1.8, 24.5], aVers: [0, 7.0, 11], fov: 42, flou: 1}, sujet: [0, 6.6, 11], rayon: 5, ecl: EC({forcePerso: 1.8}), lp: lpP(60), chocs: [M(21, "L'Homme")], st: 1450,
		jeu: ({t}) => {const k = lis(k01(t, M(21, "L'Homme") - 0.18, M(21, "L'Homme") + 0.55));
			return <><Suie t={t} p={[0, -9 * (1 - k), 11]} lacet={4} a={poser({brasD: [16, 24, 10], brasG: [16, 24, 10], taille: [-2, 0, 0]})} yeux={lis(k01(t, M(21, "L'Homme") + 0.3, M(21, "L'Homme") + 0.7))} />
				<BonhommeSuie {...bonhommeSuie(1)} p={[-5.2, 0, 14.5]} ry={0.5} t={t} bras={0.2} /><BonhommeSuie {...bonhommeSuie(3)} p={[5.8, 0, 14.8]} ry={-0.5} t={t + 1} bras={0.2} /></>;}},
	{n: "22a", t: L(22) - 0.04, vue: {de: [9.5, 6.4, 26.0], vers: [-0.2, 5.8, 13.6], a: [8.0, 6.2, 24.5], aVers: [-0.2, 5.8, 13.6], fov: 46, flou: 0}, sujet: null, ecl: EC({forcePerso: 1.4}), lp: lpP(40),
		jeu: ({t, d}) => {const k = lis(k01(d, 0.2, 0.9));
			return <><Suie t={t} lacet={0} a={poser(SUIE_BRAS_TENDU(mx(14, 98, k)))} />
				<Pj nom="Ga" tn={GASPARD} t={t} p={[-0.6, 0, 17.4]} lacet={180} expr="peur" a={poser({brasD: [20, 30, 40], brasG: [20, 30, 40]})} humeur="nerveux" vif={0.7} /></>;}},
	{n: "22b", t: M(22, "Sa") - 0.05, vue: {de: [8.0, 5.4, 23.0], vers: [-0.6, 5.0, 15.4], a: [7.0, 5.3, 21.8], aVers: [-0.6, 5.0, 15.4], fov: 42, flou: 1}, sujet: [-0.6, 5.0, 16.5], rayon: 4, ecl: EC({forcePerso: 1.4}), lp: lpP(40), st: 1440,
		jeu: ({t}) => {const k = lis(k01(t, T_FIL, T_FIL + 0.8)), s = suieSpec(t, {lacet: 0, a: poser(SUIE_BRAS_TENDU(98))}), h = mainDe(s, -1);
			return <><Pj {...s} /><FilPouvoir de={[-0.6, 3.9, 17.1]} vers={h} k={k} t={t} couleur="bleu" lumiere={6} />
				<Pj nom="Ga" tn={GASPARD} t={t} p={[-0.6, 0, 17.4]} lacet={150} expr="douleur" a={poser({brasD: [30, 40, 40], brasG: [30, 40, 40], taille: [-18 * k, 0, 0], cou: [-16 * k, 0, 0]})} humeur="tendu" vif={0.3} parties={VIF.souffle} /></>;}},
	{n: "23a", t: L(23) - 0.03, vue: gros([-0.6, 3.0, 17.4], 6, 10.0, {flou: 5, pas: 0.6, fov: 32, dy: 0.3, tourne: -6}), sujet: [-0.6, 3.1, 17.4], rayon: 2.6, ecl: EC({forcePerso: 1.9}), lp: lpP(40),
		jeu: ({t, d}) => <Pj nom="Ga" tn={{...GASPARD, extraTete: <Bonnet c="#34343e" pompon={null} r={0.74} />}} t={t} p={[-0.6, 0, 17.4]} lacet={6} qui="gaspard" expr="peur" a={poser({...tombeGenoux(1.6), brasD: [44, 76, 40, 0, 0], brasG: [18, 30, 30, 0, 0], taille: [8, 0, 0], cou: [2, 0, 0]})} humeur="tendu" vif={0.5} parties={VIF.souffle} />},
	{n: "24a", t: T_VEXT - 0.06, vue: gros([-4.8, 3.6, 17.2], 14, 9.6, {flou: 4, pas: 1.4, fov: 34, dy: 0.0, tourne: 6}), sujet: [-4.8, 4.2, 17.2], rayon: 2.8, ecl: EC({forcePerso: 1.6}), lp: lpP(30),
		jeu: ({t}) => <><Pj nom="Ad0" tn={adoCeremonie(0, "vert")} t={t} p={[-4.8, 0, 17.2]} lacet={14} expr="horreur" a={poser({...BR, taille: [-8, 0, 0]})} humeur="nerveux" vif={0.6} parties={VIF.souffle} />
			<FilPouvoir de={[-4.8, 3.9, 17.9]} vers={[-1.5, 8.0, 12]} k={lis(k01(t, T_VEXT, T_VEXT + 0.35))} t={t} couleur="vert" lumiere={6} graine={1} /></>},
	{n: "24b", t: T_B1 - 0.06, vue: gros([-1.4, 3.6, 18.4], -8, 9.6, {flou: 4, pas: 1.4, fov: 34, dy: 0.0, tourne: -6}), sujet: [-1.4, 4.2, 18.4], rayon: 2.8, ecl: EC({forcePerso: 1.6}), lp: lpP(30),
		jeu: ({t}) => <><Pj nom="Ad1" tn={adoCeremonie(1, "bleu")} t={t} p={[-1.4, 0, 18.4]} lacet={-8} expr="peur" a={poser({...BR, taille: [-8, 0, 0]})} humeur="nerveux" vif={0.6} parties={VIF.souffle} />
			<FilPouvoir de={[-1.4, 3.9, 19.1]} vers={[1.5, 8.0, 12]} k={lis(k01(t, T_B1, T_B1 + 0.35))} t={t} couleur="bleu" lumiere={6} graine={2} /></>},
	{n: "24c", t: T_B2 - 0.06, vue: gros([2.4, 3.6, 18.8], 10, 9.6, {flou: 4, pas: 1.4, fov: 34, dy: 0.0, tourne: 8}), sujet: [2.4, 4.2, 18.8], rayon: 2.8, ecl: EC({forcePerso: 1.6}), lp: lpP(30),
		jeu: ({t}) => <><Pj nom="Ad3" tn={adoCeremonie(3, "bleu")} t={t} p={[2.4, 0, 18.8]} lacet={10} expr="horreur" a={poser({...BR, taille: [-8, 0, 0]})} humeur="nerveux" vif={0.6} parties={VIF.souffle} />
			<FilPouvoir de={[2.4, 3.9, 19.5]} vers={[-1.0, 8.0, 12]} k={lis(k01(t, T_B2, T_B2 + 0.35))} t={t} couleur="bleu" lumiere={6} graine={3} /></>},
	{n: "24d", t: T_OR24 - 0.06, vue: gros([6.2, 3.6, 17.0], 18, 9.6, {flou: 4, pas: 1.4, fov: 34, dy: 0.0, tourne: -8}), sujet: [6.2, 4.2, 17.0], rayon: 2.8, ecl: EC({forcePerso: 1.6}), lp: lpP(30),
		jeu: ({t}) => <><Pj nom="Ad2" tn={adoCeremonie(2, "or")} t={t} p={[6.2, 0, 17.0]} lacet={18} expr="peur" a={poser({...BR, taille: [-8, 0, 0]})} humeur="nerveux" vif={0.6} parties={VIF.souffle} />
			<FilPouvoir de={[6.2, 3.9, 17.7]} vers={[-2.0, 8.0, 12]} k={lis(k01(t, T_OR24, T_OR24 + 0.35))} t={t} couleur="or" lumiere={6} graine={4} /></>},
	{n: "24e", t: M(24, "Les") - 0.05, vue: {de: [0, 7.2, 28.4], vers: [0, 5.6, 13], a: [0.5, 6.6, 25.6], aVers: [0, 5.8, 13], fov: 48, flou: 0}, sujet: null, ecl: EC({forcePerso: 1.2}), lp: lpP(70), st: 1450,
		jeu: ({t, d}) => {const op = lis(k01(t, M(24, "Les"), M(24, "Les") + 1.0)), H: V3 = [0, 5.6, 12.6];
			return <><Suie t={t} lacet={0} ouvert={op} a={poser({brasD: [18, 72, 20], brasG: [18, 72, 20], taille: [-4, 0, 0]})} />
				{([[-6.4, 16.8, "vert"], [-3.2, 19.4, "bleu"], [3.4, 19.0, "bleu"], [6.8, 16.4, "or"], [-9, 15, "or"], [9.2, 14.6, "vert"]] as [number, number, "vert" | "bleu" | "or"][]).map(([x, z, c], i) => <React.Fragment key={i}>
					<Pj nom={"Fo" + i} tn={adoCeremonie(i, c)} t={t + i} p={[x, 0, z]} lacet={x * 4} expr="horreur" a={poser({...BR, taille: [-10 * (1 - d * 0), 0, 0]})} humeur="nerveux" vif={0.5} parties={VIF.souffle} />
					<FilPouvoir de={[x, 3.9, z + 0.6]} vers={H} k={lis(k01(t, M(24, "Les") + i * 0.12, M(24, "Les") + 0.9 + i * 0.12))} t={t} couleur={c} lumiere={5} graine={i + 5} arc={1.2 + (i % 3) * 0.5} /></React.Fragment>)}</>;}},

	// ======================================== la rencontre (lignes 25-29)
	{n: "25a", t: L(25) - 0.04, vue: {de: [-10.5, 5.4, 25.0], vers: [-2.6, 5.4, 14.0], a: [-9.5, 5.4, 23.4], aVers: [-2.6, 5.4, 14.0], fov: 46, flou: 1}, sujet: null, ecl: EC({forcePerso: 1.4}), lp: lpP(50),
		jeu: ({t}) => {const k = lis(k01(t, L(25) + 0.15, L(25) + 1.0)), pp: V3 = [mx(-4.4, -5.6, k), 0, mx(15.6, 16.2, k)];
			return <><Suie t={t} lacet={mx(0, -62, k)} a={poser(BR)} />
				<Pj nom="Pi" tn={PIA} t={t} p={pp} lacet={mx(10, 0, k)} expr="peur" a={poser({...BR, taille: [-6 * k, 0, 0]})} humeur="nerveux" vif={0.7} />
				<EtoilePia p={etoilePos(pp, t, 1)} t={t + k * 2} force={1} s={0.34} lumiere={3} /></>;}},
	{n: "26a", t: L(26) - 0.04, vue: gros([-3.0, 4.6, 14.5], 12, 10.2, {flou: 5, pas: 0.9, fov: 32, dy: -0.2, tourne: -6}), sujet: [-3.0, 4.7, 14.5], rayon: 2.8, ecl: EC({forcePerso: 1.9}), lp: lpP(40),
		jeu: ({t}) => <Pj nom="Sa" tn={SAM_NU} t={t} p={SAM_FACE} lacet={12} expr="peur" a={poser({...PORTE_BOITE, cou: [4, 0, 0]})} boite={PBL(t, 0, {s: 0.7})} humeur="tendu" vif={0.5} parties={VIF.haut} />},
	{n: "26b", t: M(26, "Je", 0, 1) - 0.1, vue: {de: [8.4, 5.4, 29], vers: [-1.4, 5.6, 14.0], a: [7.2, 5.4, 27.0], aVers: [-1.4, 5.8, 14.0], fov: 46, flou: 1}, sujet: [-2, 5.4, 14.5], rayon: 4, ecl: EC({forcePerso: 1.3}), lp: lpP(50), st: 1450,
		jeu: ({t}) => {const k = lis(k01(t, M(26, "Je", 0, 1) - 0.05, M(26, "Je", 0, 1) + 0.4)), pi: V3 = [-4.6, 0, 17.8];
			return <><Suie t={t} lacet={-48} a={poser(BR)} />
				<Pj {...samFace(t, mx(12, 150, k))} fx={(pv, main) => {const h = main(1); return <BoiteRuban p={[h[0], h[1] - 0.45, h[2]]} s={0.7} ry={pv.lacet} ruban="blanc" ouvert={0} t={t} />;}} />
				<Pj nom="Pi" tn={PIA} t={t} p={pi} lacet={160} expr="peur" a={poser({...BR, taille: [-6, 0, 0]})} humeur="nerveux" vif={0.7} />
				<EtoilePia p={etoilePos(pi, t, 1)} t={t} force={1} s={0.34} lumiere={3} /></>;}},
	{n: "27a", t: L(27) - 0.04, vue: {de: [-1.0, 5.6, 27.5], vers: [-1.6, 5.4, 13.5], a: [-1.2, 5.5, 26.0], aVers: [-1.7, 5.4, 13.5], fov: 52, flou: 2}, sujet: [0.4, 4.9, 14.0], rayon: 3.6, ecl: EC({forcePerso: 1.6}), lp: lpP(50), st: 1450,
		jeu: ({t}) => {const su = suie27(t), h = mainDe(su, -1);
			return <><Pj {...su} />
				<pointLight position={[h[0] - 0.6, h[1] + 1.2, h[2] - 3.2]} color="#ffd9a0" intensity={110} distance={10} decay={2} /><pointLight position={[h[0] - 1.0, h[1] + 1.5, h[2] + 3.5]} color="#ffe2c0" intensity={46} distance={9} decay={2} />
				<pointLight position={[h[0] + 0.5, h[1] + 2.4, h[2] - 1.5]} color="#a8c6ff" intensity={70} distance={9} decay={2} />
				<Pj nom="Sa" tn={SAM_NU} t={t} p={SAM27} lacet={-30} expr="peur" a={poser(PORTE_BOITE)} boite={PBL(t, 0, {s: 0.8})} humeur="tendu" vif={0.4} parties={VIF.haut} /></>;}},
	{n: "27b", t: M(27, "Il", 0, 1) - 0.08, vue: gros([0, 7.4, 11], -41, 11.5, {flou: 4, pas: 1.4, fov: 32, dy: -0.3, tourne: 6}), sujet: [0, 7.4, 11], rayon: 3.4, ecl: EC({forcePerso: 1.5}), lp: lpP(50),
		jeu: ({t, d}) => <Suie t={t} lacet={-41} a={poser({...SUIE_BRAS_TENDU(98), cou: [mx(-4, 30, lis(k01(d, 0.2, 1.1))), 0, 0]})} yeux={1} />},
	{n: "27c", t: M(27, "Mon") - 0.12, vue: gros([-3.0, 3.8, 14.5], 20, 8.8, {flou: 3, pas: 1.6, fov: 28, dy: 0.5, tourne: -6}), sujet: [-3.0, 3.9, 14.5], rayon: 2.6, ecl: EC({forcePerso: 1.5}), lp: lpP(50), st: 1450,
		jeu: ({t}) => <><Suie t={t} lacet={-41} a={poser(SUIE_BRAS_TENDU(98))} yeux={1} />
			<Pj nom="Sa" tn={SAM_NU} t={t} p={SAM_FACE} lacet={20} expr="peur" a={poser(PORTE_BOITE)} boite={PBL(t, 0, {s: 0.85})} humeur="tendu" vif={0.3} parties={VIF.souffle} /></>},
	{n: "28a", t: L(28) - 0.04, vue: {de: [0, 0, 0], vers: [0, 0, 1], fov: 30, flou: 0}, sujet: null, ecl: EC({forcePerso: 1.4}), lp: lpP(30),
		suivi: (t) => {const c = camPoignet(SUIE_RUBAN(t), 9 - 1.0 * k01(t, L(28), L(28) + 1.6)); return {de: c.de, vers: c.vers, fov: 30, flou: 0};},
		jeu: ({t}) => {const c = camPoignet(SUIE_RUBAN(t), 9); const lp: V3 = [c.vers[0] * 0.62 + c.de[0] * 0.38, c.vers[1] * 0.62 + c.de[1] * 0.38 + 0.6, c.vers[2] * 0.62 + c.de[2] * 0.38];
			return <><Pj {...SUIE_RUBAN(t)} /><pointLight position={lp} color="#ffe0b8" intensity={34} distance={9} decay={2} /></>;}},
	{n: "28b", t: M(28, "Gris") - 0.1, vue: {de: [0, 0, 0], vers: [0, 0, 1], fov: 38, flou: 1}, sujet: null, ecl: EC({forcePerso: 1.4}), lp: lpP(30), st: 1450,
		suivi: (t) => {const {de, vers} = cam28b(t); return {de, vers, fov: 38, flou: 1};},
		jeu: ({t}) => {const {samPos, lacetSam} = cam28b(t);
			return <><Pj {...SUIE_RUBAN(t)} /><pointLight position={[samPos[0], 6.2, samPos[2]]} color="#ffe0b8" intensity={12} distance={11} decay={2} />
				<Pj nom="Sa" tn={SAM_NU} t={t} p={samPos} lacet={lacetSam} expr="malheureux" a={poser(PORTE_BOITE)} boite={PBL(t, 0, {s: 0.8})} humeur="triste" vif={0} /></>;}},
	{n: "29a", t: L(29) - 0.04, vue: {de: [-8.5, 5.4, 18.5], vers: [1.2, 6.0, 13.2], a: [-7.5, 5.4, 17.8], aVers: [1.2, 6.0, 13.2], fov: 40, flou: 4}, sujet: [2.2, 6.6, 13], rayon: 4.4, ecl: EC({forcePerso: 1.8}), lp: lpP(40),
		jeu: ({t, d}) => {const k = lis(k01(d, 0.0, 0.8));
			return <><Suie t={t} p={[mx(3.0, 2.0, k), 0, 13]} lacet={-90} a={poser({...BR, taille: [mx(4, 24, k), 0, 0], cou: [mx(2, 16, k), 0, 0], jambeD: [-16 * k, 30 * k, -8 * k, 6], jambeG: [-16 * k, 30 * k, -8 * k, 6]})} yeux={mx(1, 0.45, lis(k01(d, 0.4, 1.6)))} />
				<Pj nom="Sa" tn={SAM_NU} t={t} p={[-1.4, 0, 13]} lacet={90} expr="malheureux" a={poser({...PORTE_BOITE, cou: [-4, 0, 0]})} boite={PBL(t, 0, {s: 0.7})} humeur="triste" vif={0.3} parties={VIF.souffle} /></>;}},
];
// Plan 27a (v3) : Sam au premier plan, la main de l'Homme de suie entre par la gauche et se fige à ~1 m (2,8 unités) de lui
const SAM27: V3 = [0.4, 0, 14.0];
function suie27(t: number): PjP {
	const lacet = 55, ax = Math.sin(rad(lacet)), az = Math.cos(rad(lacet));
	let best = 60, bd = 1e9, H0: V3 = [0, 0, 0];
	for (const lv of [30, 40, 50, 60, 70, 80, 90, 100]) {const h = mainDe(suieSpec(t, {p: [0, 0, 0], lacet, a: poser(SUIE_BRAS_TENDU(lv)), vif: 0}), -1), dd = Math.abs(h[1] - 5.0); if (dd < bd) {bd = dd; best = lv; H0 = h;}}
	const enter = 2.6 * (1 - lis(k01(t, L(27) - 0.35, L(27) + 0.3))), tr = t > L(27) + 0.3 ? 0.04 * Math.exp(-(t - L(27) - 0.3) * 5) * S3((t - L(27)) * 40) : 0;
	return suieSpec(t, {p: [SAM27[0] - ax * 2.8 - H0[0] - ax * (enter - tr), 0, SAM27[2] - az * 2.8 - H0[2] - az * (enter - tr)], lacet, a: poser(SUIE_BRAS_TENDU(best)), vif: 0.1, yeux: 1});
}
// Suite des fonctions de caméra propres aux plans 27-28
function armStop(t: number): number {const T = L(27) + 0.25; return t < T ? mx(40, 98, lis(k01(t, L(27) - 0.4, T))) : 98 + 2.5 * Math.exp(-(t - T) * 4) * S3((t - T) * 38);}
function cam28b(t: number): {de: V3; vers: V3; samPos: V3; lacetSam: number} {
	const c = camPoignet(SUIE_RUBAN(t), 13.5), w = new THREE.Vector3(...c.vers), cam = new THREE.Vector3(...c.de), dir = cam.clone().sub(w).normalize();
	const b = w.clone().addScaledVector(dir, 2.6).add(new THREE.Vector3(0, -3.9, 0));
	const off = posBoite(propsVif(specProps({nom: "Sa", tn: SAM_NU, t, p: [0, 0, 0], lacet: 0, a: poser(PORTE_BOITE), humeur: "triste", vif: 0})), 0.8).p;
	const az = (Math.atan2(dir.x, dir.z) * 180) / Math.PI;
	const lacetSam = az + 20, f = new THREE.Vector3(Math.sin(rad(lacetSam)), 0, Math.cos(rad(lacetSam)));
	void f; void off;
	// le lacet de Sam change la position du fond de la boîte par rapport à lui : on la recalcule avec le même lacet
	const off2 = posBoite(propsVif(specProps({nom: "Sa", tn: SAM_NU, t, p: [0, 0, 0], lacet: lacetSam, a: poser(PORTE_BOITE), humeur: "triste", vif: 0})), 0.8).p;
	const samPos: V3 = [b.x - off2[0], 0, b.z - off2[2]];
	const vers: V3 = [w.x, (w.y + off2[1]) / 2 + 0.2, w.z], de: V3 = [cam.x, cam.y - 0.9, cam.z];
	return {de, vers, samPos, lacetSam};
}
/** v2 : plans « suie » (22a à 29a) trop sombres en miniature : lumière de contour froide (lune) derrière et chaude (guirlandes) sur le côté, exposition relevée. */
const SUIE_PLANS: Record<string, V3> = {"22a": [0, 5.5, 14.5], "22b": [-0.5, 5.2, 16], "24e": [0, 6, 13.5], "25a": [-2.5, 5.5, 14], "26a": [-3, 5, 14.5], "26b": [-2, 5.5, 14], "27a": [-2.2, 5.2, 13], "27b": [0, 6.5, 11.5], "27c": [-3, 4.5, 14.5], "28a": [0, 6, 11.5], "28b": [0, 5.5, 13], "29a": [0.5, 6, 13]};
const PLANS: PlanCV[] = [...PLANS_RAW].map((q) => {
	const c = SUIE_PLANS[q.n]; if (!c) return q;
	const base = (typeof q.ecl === "function" ? q.ecl(0) : q.ecl ?? {}) as Ecl, ex = ((base.etal as {expo?: number} | undefined)?.expo ?? 1.2) * 1.22;
	return {...q, ecl: {...base, forcePerso: Math.max(base.forcePerso ?? 1.5, 1.9), etal: {...(base.etal as object), expo: ex} as Ecl["etal"]}, jeu: (cx) => <>{q.jeu(cx)}
		<pointLight position={[c[0] - 5, c[1] + 6, c[2] - 7]} color="#a8c6ff" intensity={70} distance={24} decay={2} />
		<pointLight position={[c[0] + 6, c[1] + 1.5, c[2] + 8]} color="#ffc890" intensity={26} distance={16} decay={2} /></>};
}).sort((a, b) => a.t - b.t);

// ---------------------------------------------------------------- scène
const idx = (t: number) => {let i = 0; for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j; return i;};
const Scene: React.FC<{t: number; repere?: boolean}> = ({t: tv, repere}) => {
	const pret = usePret4();
	const t = Math.min(tv, FIN_CV1 - 0.02), i = idx(t);
	const p = PLANS[i], fin = i + 1 < PLANS.length ? PLANS[i + 1].t : FIN_CV1, d = t - p.t, k = d / (fin - p.t);
	const Lx = LIEUX.cvPlace, O = Lx.O;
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
			<Lieu t={t} {...(p.lp?.(t) ?? {heure: 21})} />
			{pret && p.jeu({t, d, k, dur: fin - p.t})}
		</group>
	</>);
};

// ---------------------------------------------------------------- sous-titres, voiles, teintes, compositions
type Mot = {mot: string; debut: number; fin: number; ligne: number};
const MOTS = (mots as {mots: Mot[]}).mots;
type Bloc = {m: string; debut: number; fin: number};
const BLOCS: Bloc[] = (() => {
	const out: Bloc[] = [];
	for (let i = 0; i < MOTS.length; i++) {
		const a = MOTS[i], b = MOTS[i + 1];
		if (b && b.ligne === a.ligne && a.ligne !== 24 && a.mot.length + b.mot.length <= 10 && b.debut - a.fin < 0.25) {out.push({m: `${a.mot} ${b.mot}`, debut: a.debut, fin: b.fin}); i++;}
		else out.push({m: a.mot, debut: a.debut, fin: a.fin});
	}
	return out;
})();
const COUL: [RegExp, string][] = [[/vert/i, "#58e08a"], [/bleu|glace/i, "#6fb8ff"], [/\bor\b|étoile/i, "#ffd93b"], [/suie|bonshommes|braise/i, "#ff9a3a"], [/blanc/i, "#ffffff"], [/vide/i, "#cfe6ff"]];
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
		<AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: PLANS[pi].st ?? 1260}}>
			<div style={{transform: `scale(${s})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 104, lineHeight: 1, color: c, WebkitTextStroke: "16px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", textAlign: "center", maxWidth: 1000}}>{b.m}</div>
		</AbsoluteFill>
	);
};
/** Flashs (couleur, amplitude, durée) et teintes dominantes (couleur franche par plan, mélange « overlay »). */
const FLASHS: [number, string, number, number][] = [[T_V, "#7dff9a", 0.5, 0.3], [T_B, "#8ad0ff", 0.5, 0.3], [T_O, "#ffe08a", 0.5, 0.3], [T_O + 3.0, "#ffe08a", 0, 0.1],
	[T_PIA_OUVRE, "#ffe08a", 0.5, 0.3], [T_FEU, "#ff9a4a", 0.42, 0.22], [T_DOUBLE, "#ffeab0", 0.26, 0.3], [T_FIL, "#8ad0ff", 0.4, 0.3], [T_CAPE, "#8ad0ff", 0.4, 0.25],
	[T_VEXT, "#7dff9a", 0.35, 0.18], [T_B1, "#8ad0ff", 0.35, 0.18], [T_B2, "#8ad0ff", 0.35, 0.18], [T_OR24, "#ffe08a", 0.35, 0.18]];
const TEINTES: [number, number, string, number][] = [[L(2), L(3) - 0.05, "#20e060", 0.30], [L(3), L(4) - 0.05, "#2a8cff", 0.32], [L(4), L(5) - 0.05, "#ffc020", 0.30],
	[T_PIA_OUVRE - 0.4, L(8) - 0.05, "#ffb020", 0.22], [M(9, "Ruban") - 0.06, L(10) - 0.05, "#3a8aff", 0.26], [M(10, "Ruban") - 0.05, M(10, "Personne") - 0.05, "#e8f0ff", 0.22],
	[M(11, "Rien") - 0.05, L(12) - 0.05, "#c8dcff", 0.2], [L(16) + 0.0, L(17) - 0.05, "#ff7a18", 0.22], [M(16, "Toi") - 0.1, L(17) - 0.05, "#ffb860", 0.26],
	[L(19) + 0.6, L(22), "#3a0a00", 0.14], [T_FIL - 0.05, L(23) - 0.05, "#2a8cff", 0.3], [T_VEXT - 0.06, T_B1 - 0.06, "#20e060", 0.34], [T_B1 - 0.06, T_OR24 - 0.06, "#2a8cff", 0.34], [T_OR24 - 0.06, M(24, "Les") - 0.05, "#ffc020", 0.36]];
const Voiles: React.FC<{t: number}> = ({t}) => {
	const fl = FLASHS.map(([t0, c, a, dd]) => (t >= t0 && t < t0 + dd ? {c, a: a * (1 - (t - t0) / dd)} : null)).filter(Boolean) as {c: string; a: number}[];
	const te = TEINTES.find(([a, b]) => t >= a && t < b);
	return <>
		{te && <AbsoluteFill style={{backgroundColor: te[2], opacity: te[3] * Math.min(1, (t - te[0]) / 0.12), mixBlendMode: "overlay"}} />}
		{fl.map((f, i) => <AbsoluteFill key={i} style={{backgroundColor: f.c, opacity: Math.min(1, f.a)}} />)}
		{t >= T_NOIR && <AbsoluteFill style={{backgroundColor: "#000"}} />}
	</>;
};
type Rep = {t0: number; t1: number; txt: string; c?: string; coin?: boolean; fs?: number; top?: number};
const REPS: Rep[] = [
	{t0: L(2) - 0.02, t1: L(3) - 0.05, txt: "RUBAN VERT → FAIRE POUSSER", c: "#58e08a", fs: 80, top: 80},
	{t0: L(3) - 0.02, t1: L(4) - 0.05, txt: "RUBAN BLEU → LA GLACE", c: "#6fb8ff", fs: 80, top: 80},
	{t0: L(4) - 0.02, t1: L(5) - 0.05, txt: "RUBAN OR → UNE ÉTOILE", c: "#ffd93b", fs: 80, top: 80},
	{t0: 0.05, t1: M(0, "un") - 0.1, txt: "UNE BOÎTE VIDE", fs: 150},
	{t0: M(18, "toi") - 0.15, t1: LG[18].fin + 0.55, txt: "À TOI DE REMPLIR", c: "#ffd93b", fs: 135},
	{t0: L(19) - 0.02, t1: T_DIX + 3.2, txt: "22 H", coin: true, c: "#e8d9a8"},
];
const Reperes: React.FC<{t: number}> = ({t}) => {
	const r = REPS.find((q) => t >= q.t0 && t < q.t1);
	if (!r) return null;
	const u = Math.min(1, (t - r.t0) / 0.15), sc = 1 + 0.1 * (1 - u), fs = r.fs ?? 150;
	const trait = {fontFamily: "Outfit", fontWeight: 900, color: r.c ?? "#ffffff", WebkitTextStroke: "16px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", lineHeight: 1} as const;
	if (r.coin) return <AbsoluteFill style={{alignItems: "flex-end", paddingTop: 70, paddingRight: 40}}><div style={{...trait, fontSize: 72, transform: `scale(${sc})`, transformOrigin: "top right"}}>{r.txt}</div></AbsoluteFill>;
	return <AbsoluteFill style={{alignItems: "center", paddingTop: r.top ?? 190}}><div style={{...trait, fontSize: fs, transform: `scale(${sc})`, textAlign: "center", maxWidth: 1000}}>{r.txt}</div></AbsoluteFill>;
};
const rendu = (t: number, repere = false) => (
	<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
		<Scene t={t} repere={repere} />
	</ThreeCanvas>
);
export const CadeauVideP1: React.FC = () => {
	const f = useCurrentFrame(), {fps} = useVideoConfig(), t = f / fps;
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<Sequence durationInFrames={Math.round(DUREE_CV1 * 30)}>
				{rendu(t)}
				<Voiles t={t} />
				<Reperes t={t} /><SousTitres f={f} />
				<Audio src={staticFile(`ep/${SLUG}/voice.mp3`)} />
				{!(getInputProps() as {sansBruitages?: boolean}).sansBruitages && <Audio src={staticFile(`ep/${SLUG}/bruitages.mp3`)} />}
			</Sequence>
			<Sequence from={Math.round(DUREE_CV1 * 30)} durationInFrames={DUREE_CARTON_FIN}>
				<CartonFin fond={`ep/${SLUG}/fond-carton.jpg`} partie={2} titre="L'HOMME DE SUIE" haut={130} />
			</Sequence>
		</AbsoluteFill>
	);
};
export const DUREE_TOTALE_CV1 = Math.round(DUREE_CV1 * 30) + DUREE_CARTON_FIN;
export const N_RELECTURE_CV1 = PLANS.length * 3;
export const PLANS_CV1 = PLANS.map((q) => ({n: q.n, t: q.t}));
const POS3 = [0.12, 0.5, 0.92];
export const RelectureCV1: React.FC<{pos?: number; liste?: [string, number][]; pas?: number; repere?: boolean; sansTexte?: boolean}> = ({pos, liste, pas, repere, sansTexte}) => {
	const f = useCurrentFrame(), N = PLANS.length;
	let i = f % N, u = pos ?? POS3[Math.floor(f / N) % 3];
	if (liste) {const e = liste[Math.min(f, liste.length - 1)]; i = Math.max(0, PLANS.findIndex((q) => q.n === e[0])); u = e[1];}
	let t = 0;
	if (pas) {t = Math.min(f * pas, FIN_CV1 - 0.02); i = idx(t); u = (t - PLANS[i].t) / ((i + 1 < N ? PLANS[i + 1].t : FIN_CV1) - PLANS[i].t);}
	else {const a = PLANS[i].t, b = i + 1 < N ? PLANS[i + 1].t : FIN_CV1; t = a + (b - a) * u;}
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
void [mix, cles, pose, CV, GlacePouvoir, Pousses, PanneauEcole, MoustacheVieux];
