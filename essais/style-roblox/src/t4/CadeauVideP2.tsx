// « Le cadeau vide » partie 2 — L'Homme de suie (a35, Anime Cube, 18/12/2026). Même structure que la partie 1 (CadeauVideP1.tsx) : un plan =
// {n, t, lieu, vue (repère LOCAL du lieu), jeu}, une seule horloge (la voix : lignes.json / mots.json de a35), Eclairage4, Anim4, visages animés.
// Trois lieux : la place (cvPlace), la rue (cvRue) et l'atelier sous l'horloge (cvAtelier). Flashback « il y a cent ans » en sépia + grain +
// vignette (filtre CSS sur le canevas). Personnages du souvenir : TroupeCV2.tsx. Relecture : RelectureCV2.
import React from "react";
import {AbsoluteFill, Audio, Sequence, getInputProps, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Angles4, Perso4, Perso4Props, Tenue4, repereMain4, usePret4} from "./Perso4";
import {Vif, propsVif} from "./PersoVif4";
import {Partie, VIF, ajouter, rireVif, recul, sautille, tombeGenoux, marcheLasse, mix, pointerRire, encourager} from "./Anim4";
import {Cam4, V, V3, Vue4, cibleVue} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {LIEUX} from "./Decors4";
import {pose, poser, combiner} from "./Poses4";
import {GrandSapin} from "./LieuMontagne";
import {Bonnet} from "./AccessoiresHiver";
import {BonhommeSuie, DoigtsLongs} from "./AccessoiresCadeauVide";
import {CV, ECL_CV} from "./LieuxCadeauVide";
import {GASPARD, PIA, SAM_NU, adoCeremonie, anselmeSuie, bonhommeSuie, figurantHiver} from "./TroupeCadeauVide";
import {BoiteRuban, Bocal, EtoilePia, FilPouvoir, Lettre, PORTE_BOITE, SuieTombe, TEXTE_LETTRE, posBoite} from "./ObjetsCadeauVide";
import {ANSELME_JEUNE, DONNEUR, LanterneMain, figurantEpoque} from "./TroupeCV2";
import {Pousses} from "./ObjetsCV1";
import {Sprites, Spr} from "./FXDeuxiemeVie";
import {Plan as _P, choc, gros, k01, lis, mx, vif} from "./FlammeBlanche";
import {CartonFin, DUREE_CARTON_FIN} from "./CartonFin";
import mots from "../../episodes/a35-cadeau-vide-p2/mots.json";
import bouches from "../../episodes/a35-cadeau-vide-p2/bouche.json";
import lignesVoix from "../../episodes/a35-cadeau-vide-p2/lignes.json";

void (null as unknown as _P);
const SLUG = "a35-cadeau-vide-p2";
// ---------------------------------------------------------------- horloge : la voix de a35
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
export const FIN_CV2 = LG[LG.length - 1].fin + 0.35;
export const DUREE_CV2 = Math.round(FIN_CV2 * 30) / 30;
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
type Boite = {lumiere?: number; ruban?: "vert" | "bleu" | "or" | "blanc"; ouvert?: number; s?: number; fondGrave?: boolean; fondLumiere?: number; rx?: number};
type PjP = {nom: string; tn: Tenue4; t: number; p: V3; lacet?: number; expr?: Ex; a?: Angles4; qui?: string; regard?: [number, number]; humeur?: Vif["humeur"]; parle?: number; vif?: number; parties?: readonly Partie[]; ampl?: number;
	boite?: Boite; tient?: (b: {p: V3; ry: number}) => React.ReactNode; tientS?: number; fx?: (pv: Perso4Props, main: (cote: 1 | -1) => V3) => React.ReactNode};
const handOf = (pv: Perso4Props, cote: 1 | -1): V3 => {const m = new THREE.Vector3().setFromMatrixPosition(repereMain4(pv, cote)); return [m.x, m.y, m.z];};
const specProps = (s: PjP): Perso4Props & Vif => {
	const {tn, qui, parle: parleF, t, p, lacet = 0, ampl = 0.35, humeur = "calme", vif: v = 0.9, parties = VIF.debout, boite: _b, tient: _ti, tientS: _ts, fx: _f, ...r} = s;
	return {...tn, ...r, t, pos: p, lacet, ampl, parle: parleF ?? (qui ? en(qui, t) : 0), humeur, vif: v, parties} as Perso4Props & Vif;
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
const FIGE = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => figurantEpoque(1600 + i * 17, {genre: i % 3 === 2 ? "fille" : "garcon"}));
/** Figurants placés à la main : `l` = [x, z, lacet] ; `mode` = rire | pointe | choc | calme | leve ; `fig` = distribution (hiver ou époque). */
const Groupe: React.FC<{t: number; l: [number, number, number][]; mode?: "rire" | "pointe" | "pointeTous" | "choc" | "calme" | "leve" | "murmure"; expr?: Ex; g?: number; t0?: number; fig?: Tenue4[]; regard?: [number, number]; yaw?: number}> = ({t, l, mode = "calme", expr, g = 0, t0 = 0, fig = FIG, regard, yaw = 0}) => (
	<>{l.map(([x, z, lac], i) => {
		const f = fig[(i + g) % fig.length];
		const a = mode === "rire" ? ajouter(rireVif(t, i * 1.9 + g), sautille(t, i, 0.6), ["jambeD", "jambeG", "racine"])
			: mode === "pointe" ? (i % 2 ? ajouter(rireVif(t, i * 1.9 + g), sautille(t, i, 0.5), ["jambeD", "jambeG", "racine"]) : pointerRire(Math.max(0, t - t0 - 0.12 * i), i + g))
			: mode === "choc" ? ajouter(recul(t - t0 - 0.05 * i, i), sautille(t, i, 0.3), ["jambeD", "jambeG"])
			: mode === "pointeTous" ? ajouter(pointerRire(Math.max(0, t - t0 - 0.1 * i), i + g), {cou: [0, yaw, 0]}, ["cou"])
			: mode === "murmure" ? ajouter({...BR, cou: [-2, (i % 2 ? 1 : -1) * (20 + 6 * S3(t * 1.7 + i)), (i % 2 ? 1 : -1) * 7], taille: [2, 0, (i % 2 ? -1 : 1) * 4], brasD: [8, 8, 20, 0, 0]}, sautille(t, i, 0.3), ["jambeD", "jambeG"])
			: mode === "leve" ? ajouter({...BR, cou: [-26, 0, 0]}, sautille(t, i + g, 0.2), ["jambeD", "jambeG"])
			: ajouter(BR, sautille(t, i + g, 0.3), ["jambeD", "jambeG"]);
		const e: Ex = expr ?? (mode === "rire" || mode === "pointe" || mode === "pointeTous" ? "rire" : mode === "choc" ? "surpris" : mode === "murmure" ? (i % 2 ? "choque" : "surpris") : mode === "leve" ? "peur" : "neutre");
		return <Pj key={i} nom={"Fg" + i + "_" + g} tn={f} t={t + i * 0.7} p={[x, 0, z]} lacet={lac} expr={e} regard={regard} parle={undefined} a={a} humeur={mode === "calme" ? "calme" : "nerveux"} vif={0.9} />;
	})}</>
);

/** Fil de pouvoir bleu épais (copie du fil or de la partie 3) : cœur blanc, halo bleu, particules qui filent de A vers B ; `k` = tête, `fin` = queue, `w` = largeur. */
const FilBleu: React.FC<{A: V3; B: V3; k: number; fin?: number; t: number; w?: number}> = ({A, B, k, fin = 0, t, w = 1.3}) => {
	if (k <= 0.01) return null;
	const N = 34, core: Spr[] = [], halo: Spr[] = [], part: Spr[] = [];
	const pt = (u: number, o = 0): V3 => [mx(A[0], B[0], u), mx(A[1], B[1], u) + o + 0.1 * S3(u * 12 - t * 9) * Math.sin(Math.PI * u), mx(A[2], B[2], u)];
	for (let i = 0; i <= N; i++) {
		const u = fin + (k - fin) * (i / N); if (k <= fin) break;
		const e = 1 - 0.25 * (i / N), p = pt(u);
		core.push({p, w: w * 0.62 * e, h: w * 0.62 * e, c: [2.8, 3.2, 3.6], a: 1});
		halo.push({p, w: w * 1.9 * e, h: w * 1.9 * e, c: [0.35, 0.9, 2.6], a: 0.6});
	}
	for (let i = 0; i < 26; i++) {const u = fin + (k - fin) * (((i / 26) + t * 1.4) % 1); part.push({p: pt(u, 0.18 * S3(i * 3.1 + t * 7)), w: 0.13, h: 0.13, c: [0.8, 2.0, 3.4], a: 1});}
	return <><Sprites forme="doux" melange="additif" items={halo} t={t} emissif={1.5} /><Sprites forme="doux" melange="additif" items={core} t={t} emissif={2.2} /><Sprites forme="braise" items={part} t={t} emissif={2.4} />
		<pointLight position={[(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + 0.3, (A[2] + B[2]) / 2 + 1.5]} color="#5aa8ff" intensity={26 * Math.min(1, k)} distance={9} decay={2} /></>;
};

// ---------------------------------------------------------------- lumières et temps clés
type Ecl = Partial<Eclairage4Props>;
const EW: Ecl = {...ECL_CV.place, forcePerso: 1.3, contre: {c: "#a8c0ff", i: 4.2, az: 150, el: 30}} as Ecl;
const EC = (extra: Ecl = {}): Ecl => ({...ECL_CV.placeProche, forcePerso: 1.8, contre: {c: "#a8c0ff", i: 4.6, az: 150, el: 30}, ...extra} as Ecl);
const ER = (extra: Ecl = {}): Ecl => ({...ECL_CV.rue, forcePerso: 1.8, contre: {c: "#a8c0ff", i: 4.4, az: 150, el: 30}, ...extra} as Ecl);
const EA = (extra: Ecl = {}): Ecl => ({...ECL_CV.atelier, forcePerso: 1.7, ...extra} as Ecl);
const SAM_P: V3 = [0.2, 0, 11.8], SUIE_P: V3 = [0, 0, 11];
const T_POUV = M(0, "pouvoir");
/** Bras bas : la boîte tenue au ventre, visage dégagé et couvercle qui bascule loin du menton. */
const BRAS_BAS = {brasD: [18, -14, 40, 10, 8, 0] as [number, number, number, number, number, number], brasG: [18, -14, 40, 10, 8, 0] as [number, number, number, number, number, number]};
/** Lieu de la cérémonie (intro v5) : la place en fête, sans suie. */
const lpC = (foule: number, extra: Record<string, unknown> = {}) => (_t: number): Record<string, unknown> => ({heure: 21, suie: 0, foule, ...extra});
/** Passant adulte (intro v5, plan 0g) : sa peau pâlit à mesure qu'on lui prend son pouvoir (`pale` 0…1). */
const PASSANT = (pale: number): Tenue4 => {const b = figurantHiver(2310, {genre: "garcon", bonnet: true}); return {...b, taille: 1.12, peau: pale > 0.01 ? "#" + [0xf4, 0xd2, 0xc0].map((v, i) => Math.round(v + (([0xd8, 0xdc, 0xe8][i]) - v) * pale).toString(16).padStart(2, "0")).join("") : b.peau} as Tenue4;};
const SAM_FACE: V3 = [-3.0, 0, 14.5], PIA_FACE: V3 = [-4.6, 0, 17.8];
// temps clés
const T_SEPIA0 = M(1, "j'ai") - 0.06, T_SEPIA1 = M(4, "pris") - 0.04, T_PRIS = M(4, "pris");
const T_ECHO0 = M(8, "repensé") - 0.08, T_ECHO1 = M(8, "rires") + 0.12;
const T_GRAB = L(12) + 0.46, T_OUVRE_PORTE = M(17, "Elle") + 0.02, T_NOIR = LG[LG.length - 1].fin - 0.12;
const heureP = (t: number) => (t < M(11, "disait") ? 22 : mx(22, 23, lis(k01(t, M(11, "disait"), M(11, "onze") + 0.35))));
const lpP = (foule: number, extra: Record<string, unknown> = {}) => (t: number): Record<string, unknown> => ({heure: heureP(t), suie: 1, foule, ...extra});
const lpS = (extra: Record<string, unknown> = {}) => (_t: number): Record<string, unknown> => ({heure: 21, suie: 0, foule: 0, sapin: false, cadeaux: false, guirlandes: false, ...extra});
const lpR = (extra: Record<string, unknown> = {}) => (t: number): Record<string, unknown> => ({heure: 23, suie: 1, ...extra, ...(t < 0 ? {} : {})});
const lpA = (extra: Record<string, unknown> = {}) => (_t: number): Record<string, unknown> => ({heure: 23.2, lettre: false, ...extra});

type Lieu3 = "cvPlace" | "cvRue" | "cvAtelier";
type Vue = {de: V3; vers: V3; a?: V3; aVers?: V3; fov?: number; flou?: number; penche?: number};
type PlanCV = {n: string; t: number; lieu?: Lieu3; vue: Vue; sujet?: V3 | null; rayon?: number; ecl?: Ecl | ((t: number) => Ecl); chocs?: number[]; st?: number; lp?: (t: number) => Record<string, unknown>;
	suivi?: (t: number) => {de: V3; vers: V3; fov?: number; flou?: number}; sujetF?: (t: number) => V3; kf?: (k: number) => number; jeu: (c: {t: number; d: number; k: number; dur: number}) => React.ReactNode};
const tete = (p: V3, taille = 1, dy = 0): V3 => [p[0], p[1] + 4.7 * taille + dy, p[2]];

// ---------------------------------------------------------------- L'Homme de suie (1,6 ×) : spécification partagée entre caméra et rendu
type OSuie = {p?: V3; lacet?: number; a?: Angles4; ouvert?: number; yeux?: number; vif?: number; eteintes?: number; crochu?: number};
const suieSpec = (t: number, o: OSuie = {}): PjP => {
	const b = anselmeSuie(t, {ouvert: o.ouvert, yeux: o.yeux, eteintes: o.eteintes});
	const tn = o.crochu !== undefined ? {...b, extraMainD: <DoigtsLongs cote={-1} crochu={o.crochu} />} as Tenue4 : b;
	return {nom: "Su", tn, t, p: o.p ?? SUIE_P, lacet: o.lacet ?? 0, a: o.a ?? poser(BR), humeur: "tendu", vif: o.vif ?? 0.25, parties: VIF.souffle, ampl: 0.2};
};
const Suie: React.FC<OSuie & {t: number}> = ({t, ...o}) => <Pj {...suieSpec(t, o)} />;
const SUIE_BRAS_TENDU = (lever: number, ecart = 14, torsion = 0): Angles4 => ({brasD: [lever, ecart, 6, torsion, 0], brasG: [8, 8, 20], taille: [3, 0, 0]});
const BRAS_RUBAN = {brasG: [62, -6, 40, 20] as [number, number, number, number], brasD: [6, 8] as [number, number]};
const camPoignet = (s: PjP, dist = 9, haut = 0.35): {de: V3; vers: V3} => {
	const pv = propsVif(specProps({...s, vif: 0})), r = new THREE.Vector3(0, 0.4, 0).applyMatrix4(repereMain4(pv, 1));
	const Lc = rad((s.lacet ?? 0) + 75), d = new THREE.Vector3(Math.sin(Lc), haut, Math.cos(Lc)).normalize().multiplyScalar(dist);
	return {de: [r.x + d.x, r.y + d.y, r.z + d.z], vers: [r.x, r.y, r.z]};
};
const SUIE_RUBAN = (t: number): PjP => suieSpec(t, {lacet: 0, a: BRAS_RUBAN as Angles4, vif: 0});
const PBL = (ouvert: number, extra: Partial<Boite> = {}): Boite => ({ruban: "blanc", ouvert, s: 0.8, ...extra});
/** Sam face à l'Homme de suie (26b → 28b de la partie 1) : position et pose. */
const samFace = (t: number, lacet = 150): PjP => ({nom: "Sa", tn: SAM_NU, t, p: SAM_FACE, lacet, a: poser({brasD: [34, 80, 24, 0, 0], brasG: [34, 80, 24, 0, 0], cou: [-4, 0, 0]}), humeur: "tendu", vif: 0.5, parties: VIF.haut, expr: "peur"});
/** Les deux rubans dans le même cadre : poignet de suie en haut, boîte de Sam en bas (cam28b de la partie 1). */
function cam2R(t: number): {de: V3; vers: V3; samPos: V3; lacetSam: number} {
	const c = camPoignet(SUIE_RUBAN(t), 13.5), w = new THREE.Vector3(...c.vers), cam = new THREE.Vector3(...c.de), dir = cam.clone().sub(w).normalize();
	const b = w.clone().addScaledVector(dir, 2.6).add(new THREE.Vector3(0, -3.9, 0));
	const az = (Math.atan2(dir.x, dir.z) * 180) / Math.PI;
	const lacetSam = az + 20;
	const off2 = posBoite(propsVif(specProps({nom: "Sa", tn: SAM_NU, t, p: [0, 0, 0], lacet: lacetSam, a: poser(PORTE_BOITE), humeur: "triste", vif: 0})), 0.8).p;
	const samPos: V3 = [b.x - off2[0], 0, b.z - off2[2]];
	const vers: V3 = [w.x, (w.y + off2[1]) / 2 + 0.2, w.z], de: V3 = [cam.x, cam.y - 0.9, cam.z];
	return {de, vers, samPos, lacetSam};
}

// ---------------------------------------------------------------- accessoires propres à la partie 2
/** Bonshommes de suie en cercle autour de l'Homme (la scène de la partie 1, vue de plus loin). */
const CERCLE: [number, number, number][] = [[-8.2, 12.4, 0.9], [-6.4, 7.6, 0.5], [6.6, 8.2, -0.5], [8.4, 12.6, -0.9], [-9.2, 17.6, 1.0], [8.8, 17.8, -1.0]];
const CercleSuie: React.FC<{t: number}> = ({t}) => <>{CERCLE.map(([x, z, ry], i) => <BonhommeSuie key={i} {...bonhommeSuie(i + 1)} p={[x, 0, z]} ry={ry} t={t + i} bras={i % 2 ? 0.25 : 0.1} />)}</>;
/** Traînée noire laissée sur la neige par un bonhomme de suie qui glisse (bande plate du point de départ à sa position). */
const Trace: React.FC<{x: number; z0: number; z1: number}> = ({x, z0, z1}) => (
	<mesh position={[x, 0.07, (z0 + z1) / 2]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.7, Math.abs(z1 - z0)]} /><meshBasicMaterial color="#08070a" transparent opacity={0.85} depthWrite={false} /></mesh>
);
/** Petit sapin pauvre du souvenir (la même place, plus petite, aucune guirlande électrique : lanternes aux branches). */
const PetitSapin: React.FC<{t: number}> = ({t}) => (
	<group>
		<GrandSapin p={[0, 0, 0]} h={11} t={t} />
		{[[-3.6, 3.2, 1.4], [3.4, 4.6, -1.6], [-2.8, 6.4, -2.0], [2.6, 7.8, 1.2]].map(([x, y, z], i) => (
			<group key={i} position={[x, y, z]}>
				<mesh><boxGeometry args={[0.34, 0.5, 0.34]} /><meshBasicMaterial color={[0.7, 0.46, 0.2]} toneMapped={false} /></mesh>
			</group>))}
		{[[3.4, 0.4, 9.0], [-4.0, 0.4, 8.4], [1.0, 0.35, 9.8]].map(([x, y, z], i) => <mesh key={i} position={[x, y, z]} rotation={[0, i, 0]} castShadow><boxGeometry args={[0.8, 0.7, 0.8]} /><meshStandardMaterial color={["#5a4630", "#3a4a3c", "#6a4a3a"][i]} roughness={0.9} /></mesh>)}
	</group>
);
/** La petite porte de l'atelier (sous le cadran) qui s'ouvre : lumière d'or qui jaillit et coule sur la neige, lumière réelle sur les visages. `k` 0…1. */
const PorteOuvre: React.FC<{k: number}> = ({k}) => {
	if (k <= 0.001) return null;
	const x0 = 16.0, z0 = -34.66;
	return (
		<group>
			<mesh position={[16.8, 1.6, z0 + 0.012]}><planeGeometry args={[1.56, 3.16]} /><meshBasicMaterial color={[3.2 * k, 2.2 * k, 0.9 * k]} toneMapped={false} /></mesh>
			<group position={[x0, 0, z0 + 0.05]} rotation={[0, -rad(98) * k, 0]}>
				<mesh position={[0.8, 1.6, 0.04]} castShadow><boxGeometry args={[1.6, 3.2, 0.12]} /><meshStandardMaterial color="#5a3a22" roughness={0.85} /></mesh>
			</group>
			<mesh position={[16.8, 0.09, -30.8]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[2.2 + 3.4 * k, 8 * k + 0.1]} /><meshBasicMaterial color={[1.6, 1.0, 0.35]} transparent opacity={0.5 * k} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></mesh>
			<pointLight position={[16.8, 2.2, -32.4]} color="#ffc060" intensity={60 * k} distance={16} decay={2} />
		</group>
	);
};
/** Deux braises dans la fente de la porte de l'atelier (vue de l'intérieur) : l'Homme est derrière. */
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
/** Brasero de rue (gag : les bonshommes de suie ne fondent pas) : cuve de fer, braises et flammes. */
const Brasero: React.FC<{p: V3; t: number}> = ({p, t}) => {
	const f = 1 + 0.12 * S3(t * 14) + 0.06 * S3(t * 31);
	return (
		<group position={p}>
			<mesh position={[0, 1.2, 0]} castShadow><cylinderGeometry args={[0.8, 0.5, 0.9, 12]} /><meshStandardMaterial color="#1e1b22" roughness={0.5} metalness={0.7} /></mesh>
			{[0, 1, 2].map((i) => <mesh key={i} position={[(i - 1) * 0.28, 1.95 + 0.2 * S3(t * 9 + i), 0]} scale={[0.34, 0.7 * f, 0.34]}><coneGeometry args={[1, 1, 7]} /><meshBasicMaterial color={[2.6, 1.1 + 0.3 * i, 0.2]} toneMapped={false} /></mesh>)}
			<mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.1, 0.14, 1.0, 6]} /><meshStandardMaterial color="#1e1b22" /></mesh>
			<pointLight position={[0, 2.2, 0.4]} color="#ff9a40" intensity={34 * f} distance={14} decay={2} />
		</group>
	);
};
/** Lumière chaude posée près de la main de l'Homme de suie (sa main noire sur la nuit : sans elle, elle disparaît). */
const LumMain: React.FC<{spec: PjP; d?: V3; i?: number; c?: string}> = ({spec, d = [0.6, 0.6, 2.0], i = 18, c = "#ffd9a0"}) => {const h = mainDe(spec, -1); return <pointLight position={[h[0] + d[0], h[1] + d[1], h[2] + d[2]]} color={c} intensity={i} distance={8} decay={2} />;};
const GASPARD_ROUSSI: Tenue4 = {...GASPARD, extraTete: <Bonnet c="#34343e" pompon={null} r={0.74} />};

// ---------------------------------------------------------------- plans
const AJ = ANSELME_JEUNE;
const COURSE = (t: number, bras = true): Angles4 => (bras ? pose("courir", t, {vitesse: 1.15}) : pose("courir", t, {vitesse: 1.15}));
const COURSE_PORTE = (t: number): Angles4 => combiner(pose("courir", t, {vitesse: 1.15}), poser(PORTE_BOITE), ["brasD", "brasG"]);
const bocalTient = (t: number, s = 1.0, etoile = true) => (b: {p: V3; ry: number}) => <Bocal p={b.p} s={s} t={t} etoile={etoile} ry={b.ry} />;
/** Position de Sam pendant la poursuite (11 → 15) : place puis rue. */
const SAM_L = 0, DONNEUR_P: V3 = [0.0, 0, 3.4];
const SAM_BANC: V3 = [0.7, 0, 3.9];
/** Sam lit la lettre à hauteur du ventre (le visage reste dégagé) : mains basses et en avant, la feuille penchée vers lui. */
const LETTRE_BAS = {brasD: [38, -16, 24, 12, 10, 0] as [number, number, number, number, number, number], brasG: [38, -16, 24, 12, 10, 0] as [number, number, number, number, number, number], cou: [14, 0, 0] as [number, number, number]};
const samLettre = (t: number, o: Partial<PjP> = {}): PjP => ({nom: "Sa", tn: SAM_NU, t, p: SAM_BANC, lacet: 180, expr: "triste", a: poser(LETTRE_BAS), humeur: "tendu", vif: 0.4, parties: VIF.haut, tientS: 0.8, ...o});
const A_LETTRE: V3 = [0.7, 2.79, 1.5];
const PLANS_RAW: PlanCV[] = [
	// ======================================== v5 : intro claire (ligne 0) : règle, cérémonie, pouvoir, vide, ruban blanc, foule, l'Homme, le vol
	{n: "0a", t: 0, vue: gros([0.2, 3.9, 11.8], -10, 14.5, {flou: 2, pas: 1.6, fov: 34, dy: -0.5, tourne: -8}), sujet: [0.2, 4.4, 11.8], rayon: 3.4, ecl: EC({forcePerso: 1.7}), lp: lpC(60), st: 1330, kf: (k) => k,
		jeu: ({t, d}) => <>
			<pointLight position={[1.1, 4.0, 15.0]} color="#cfe0ff" intensity={8} distance={6} decay={2} />
			<Pj nom="Sa" tn={SAM_NU} t={t} p={SAM_P} lacet={-6} expr="malheureux" regard={[mx(0.7, -0.7, lis(k01(d, 0.3, 1.2))), -0.15]} a={poser({brasD: [20 + 5 * S3(d * 9), -14, 42, 10, 8, 0], brasG: [20 + 5 * S3(d * 9), -14, 42, 10, 8, 0], cou: [mx(-8, -2, lis(k01(d, 0, 1))), mx(10, -12, lis(k01(d, 0.2, 1.2))), 0]})} boite={PBL(0, {s: 1.0, lumiere: 1})} humeur="triste" vif={0.6} parties={VIF.haut} />
			{([["vert", -2.3, 10.6, 22], ["or", 2.5, 10.4, -22], ["bleu", -0.6, 8.4, 8]] as ["vert" | "bleu" | "or", number, number, number][]).map(([r, x, z, lc], i) =>
				<Pj key={r} nom={"Ad" + i} tn={adoCeremonie(i, r)} t={t + i} p={[x, 0, z]} lacet={lc} expr="sourire" regard={[i === 1 ? -0.4 : 0.4, 0]} a={poser(BRAS_BAS)} boite={{ruban: r, ouvert: 0, s: 0.8, lumiere: 4}} humeur="joyeux" vif={0.8} parties={VIF.haut} />)}</>},
	{n: "0b", t: M(0, "un") - 0.05, vue: gros([0, 3.1, 11.6], 15, 13.6, {flou: 4, pas: 1.4, fov: 40, dy: 1.3, tourne: -7}), sujet: [0, 4.6, 11.6], rayon: 2.8, ecl: EC({forcePerso: 1.6}), lp: lpC(30), st: 1450,
		jeu: ({t}) => {const ou = k01(t, M(0, "donne") - 0.2, M(0, "donne") + 0.2);
			return <><Pousses p={[0, 0, 11.6]} age={t - T_POUV} n={46} h={2.6} r={3.2} />
			<pointLight position={[1.2, 3.0, 14.0]} color="#bcd8ff" intensity={9} distance={6} decay={2} />
			<Pj nom="Ad0" tn={adoCeremonie(0, "vert")} t={t} p={[0, 0, 11.6]} lacet={0} expr={t < T_POUV - 0.35 ? "neutre" : t < T_POUV + 0.3 ? "surpris" : "joie"} a={poser(BRAS_BAS)}
				boite={{ruban: "vert", ouvert: ou, s: 0.8, rx: 14 * ou, fondLumiere: 0.25 * lis(k01(t, T_POUV - 0.3, T_POUV + 0.3))}} humeur="attentif" vif={0.7} parties={VIF.haut} /></>;}},
	{n: "0c", t: M(0, "Le") - 0.05, vue: {de: [1.3, 7.6, 16.2], vers: [0.2, 0.5, 13.5], a: [0.6, 6.0, 15.0], aVers: [0.2, 0.4, 13.5], fov: 32, flou: 3}, sujet: [0.2, 0.6, 13.5], rayon: 2, ecl: EC({forcePerso: 1.2}), lp: lpC(20), st: 1340,
		jeu: ({t, d}) => <><BoiteRuban charniere="arriere" p={[0.2, 0.2, 13.5]} s={1.0} ouvert={1} ruban="blanc" t={t} lumiere={8} /></>},
	{n: "0d", t: M(0, "Ruban") - 0.05, vue: {de: [0.8, 3.8, 21.0], vers: [0, 1.0, 9.4], a: [0.4, 3.2, 18.8], aVers: [0, 1.0, 9.4], fov: 48, flou: 2}, sujet: [0, 1.2, 9.4], rayon: 3.6, ecl: EC({forcePerso: 1.2}), lp: lpC(20), st: 1340,
		jeu: ({t}) => <>
			{([["vert", -3.4, 9.0], ["bleu", -1.7, 10.0], ["or", 1.7, 10.0], ["vert", 3.4, 9.0], ["bleu", -5.1, 8.4], ["or", 5.1, 8.4]] as ["vert" | "bleu" | "or", number, number][]).map(([r, x, z], i) =>
				<BoiteRuban key={i} p={[x, 0, z]} s={1.2} ry={(i % 3 - 1) * 16} ruban={r} t={t} lumiere={8} />)}
			<BoiteRuban p={[0, 0, 10.4]} s={1.3} ry={-6} ruban="blanc" t={t} lumiere={5} />
			<pointLight position={[0.6, 3.6, 13.6]} color="#cfe0ff" intensity={9} distance={6} decay={2} /></>},
	{n: "0e", t: M(0, "Personne") - 0.05, vue: {de: [2.6, 5.0, 10.4], vers: [-0.3, 4.7, 21.5], a: [2.1, 5.0, 11.4], aVers: [-0.3, 4.7, 21.5], fov: 50, flou: 3}, sujet: [-0.1, 4.9, 21.0], rayon: 3.4, ecl: EC({forcePerso: 1.7}), lp: lpC(30), st: 1450,
		jeu: ({t}) => <>
			<Groupe t={t} l={[[-2.3, 21.8, 184], [-0.8, 20.6, 176], [0.7, 21.2, 182], [2.2, 21.9, 174]]} mode="murmure" g={3} regard={[0.8, -0.1]} /></>},
	{n: "0f", t: M(0, "sauf") - 0.06, vue: {de: [0, 0, 0], vers: [0, 0, 1], fov: 40, flou: 1}, sujet: null, ecl: EC({forcePerso: 1.4}), lp: lpP(30), st: 1450,
		suivi: (t) => {const c = camPoignet(SUIE_RUBAN(t), 7.2 - 0.5 * k01(t, M(0, "sauf"), M(0, "pouvoirs")), 0.3), w = new THREE.Vector3(...c.vers); return {de: c.de, vers: [w.x, w.y + 1.2, w.z], fov: 40, flou: 1};},
		jeu: ({t}) => {const c = camPoignet(SUIE_RUBAN(t), 7.2, 0.3), w = new THREE.Vector3(...c.vers), dir = new THREE.Vector3(...c.de).sub(w).normalize();
			return <><Pj {...SUIE_RUBAN(t)} />
				<pointLight position={[w.x + dir.x * 1.6, w.y - 0.3, w.z + dir.z * 1.6]} color="#ffffff" intensity={2.5} distance={4} decay={2} />
				<pointLight position={[w.x - dir.z * 2, w.y + 2.4, w.z + dir.x * 2]} color="#a8c0ff" intensity={14} distance={10} decay={2} /></>;}},
	{n: "0g", t: M(0, "volait") - 0.05, vue: {de: [7.6, 5.8, 28.0], vers: [0.9, 5.0, 12.0], a: [6.6, 5.7, 25.5], aVers: [0.9, 5.0, 12.0], fov: 52, flou: 1}, sujet: [1.8, 5.2, 11.8], rayon: 5.2, ecl: EC({forcePerso: 1.6}), lp: lpP(10), st: 1450,
		jeu: ({t, d}) => {const k = lis(k01(d, 0.05, 0.5)), aspi = lis(k01(d, 0.12, 0.8)), aff = lis(k01(d, 0.3, 1.3));
			const o: OSuie = {p: [3.4, 0, 11.2], lacet: -26, a: poser(SUIE_BRAS_TENDU(mx(20, 18, k), mx(14, 54, k), mx(0, 14, k))), crochu: mx(40, 0, k), yeux: 1};
			const sp = suieSpec(t, o), PP: V3 = [-1.2, 0, 12.4], hm = mainDe(sp, -1);
			const pass: PjP = {nom: "Pa", tn: PASSANT(aff), t, p: PP, lacet: 14, expr: aff < 0.4 ? "surpris" : "malheureux", a: poser({...BR, ...tombeGenoux(0.15 + 0.45 * aff), brasD: [4, 14, 20], brasG: [4, 14, 20], cou: [10 * aff, 0, 0]}), humeur: "nerveux", vif: 0.6, parties: VIF.haut};
			return <><Pj {...sp} />
				<pointLight position={[3.3 - 1.6, 8.0, 14.6]} color="#bcd0ff" intensity={30} distance={9} decay={2} />
				<Pj {...pass} />
				<pointLight position={[PP[0] + 0.5, 4.2, PP[2] + 1.6]} color="#4aa0ff" intensity={14 * (1 - 0.6 * aff)} distance={7} decay={2} />
				<FilBleu A={[PP[0] + 0.1, 3.9 - 1.0 * aff, PP[2] + 0.9]} B={[hm[0], hm[1] + 0.05, hm[2] + 0.2]} k={aspi} fin={lis(k01(d, 0.85, 1.6)) * 0.6} t={t} w={1.3} />
				<pointLight position={[hm[0] + 0.8, hm[1] + 0.8, hm[2] + 1.8]} color="#4a9aff" intensity={40 * lis(k01(d, 0.4, 0.8))} distance={7} decay={2} /></>;}},

	// ======================================== le souvenir d'Anselme (lignes 1-4) : sépia
	{n: "1a", t: L(1) - 0.04, vue: gros([0, 7.8, 11], 0, 11.2, {flou: 5, pas: 1.4, fov: 32, dy: -0.9, tourne: 6}), sujet: [0, 7.0, 11], rayon: 3.6, ecl: EC({forcePerso: 1.6, contre: {c: "#a8c0ff", i: 5.5, az: 150, el: 30}}), lp: lpP(40), st: 1300,
		jeu: ({t, d}) => <Suie t={t} lacet={0} a={poser({...BR, cou: [mx(26, 14, lis(k01(d, 0, 1.4))), 0, 0]})} yeux={1} />},
	{n: "1b", t: M(1, "j'ai") - 0.05, vue: gros([0, 4.3, 11.6], 0, 10.4, {flou: 4, pas: 1.4, fov: 32, dy: -0.4, tourne: 6}), sujet: [0, 4.6, 11.6], rayon: 3, ecl: EC({forcePerso: 2.0}), lp: lpS(), st: 1370,
		jeu: ({t, d}) => <><PetitSapin t={t} />
			<Pj nom="Aj" tn={AJ} t={t} p={[0, 0, 11.6]} lacet={0} expr={d < 0.7 ? "sourire" : "choque"} a={poser(BRAS_BAS)} boite={PBL(lis(k01(d, 0.15, 0.6)), {rx: 12 * lis(k01(d, 0.2, 0.7))})} humeur="attentif" vif={0.5} parties={VIF.haut} /></>},
	{n: "1c", t: M(1, "Sous") - 0.05, vue: {de: [3.2, 7.4, 22.0], vers: [0, 4.4, 8], a: [2.2, 7.0, 19.0], aVers: [0, 4.4, 8], fov: 40, flou: 0}, sujet: [0, 4.4, 11.6], rayon: 3.6, ecl: EC({forcePerso: 1.7}), lp: lpS(), st: 1350,
		jeu: ({t}) => <><group position={[0, -2.6, -5]}><PetitSapin t={t} /></group>
			<Pj nom="Aj" tn={AJ} t={t} p={[0, 0, 11.6]} lacet={0} expr="choque" a={poser(BRAS_BAS)} boite={PBL(1, {rx: 12})} humeur="tendu" vif={0.5} parties={VIF.haut} />
			<Groupe t={t} fig={FIGE} l={[[-4.6, 15.4, 50], [-2.4, 18.0, 25]]} mode="calme" g={1} /></>},
	{n: "2a", t: M(2, "Ils") - 0.06, vue: {de: [-5.6, 4.9, 25.0], vers: [1.4, 4.9, 11.9], a: [-4.6, 4.9, 22.6], aVers: [1.4, 4.9, 11.9], fov: 40, flou: 2}, sujet: [1.4, 5.0, 11.9], rayon: 3.6, ecl: EC({forcePerso: 1.9}), lp: lpS(), st: 1450,
		jeu: ({t}) => <><PetitSapin t={t} />
			<Groupe t={t} fig={FIGE} l={[[0.0, 11.9, 296], [1.4, 12.6, 292], [2.8, 11.7, 298]]} mode="pointeTous" t0={M(2, "Ils")} g={5} yaw={25} /> </>},
	{n: "2b", t: M(2, "eux") - 0.1, vue: gros([0, 4.5, 11.6], 0, 10.2, {flou: 5, pas: 0.9, fov: 32, dy: -0.2, tourne: -4}), sujet: [0, 4.7, 11.6], rayon: 2.8, ecl: EC({forcePerso: 2.0}), lp: lpS(), st: 1380,
		jeu: ({t, d}) => <><PetitSapin t={t} />
			<Pj nom="Aj" tn={AJ} t={t} p={[0, 0, 11.6]} lacet={0} expr={d < 0.5 ? "triste" : "malheureux"} a={poser({...BRAS_BAS, cou: [8 * lis(k01(d, 0.2, 0.9)), 0, 0]})} boite={PBL(1, {rx: 16})} humeur="triste" vif={0.3} parties={VIF.haut} /></>},
	// 3a : la rue la nuit, il marche une lanterne à la main
	{n: "3a", t: L(3) - 0.04, lieu: "cvRue", vue: {de: [0.4, 3.8, -24], vers: [0, 3.6, -34], fov: 40, flou: 1}, sujet: null, ecl: ER({forcePerso: 2.0}), lp: lpR({heure: 21, suie: 0, guirlandes: false}), st: 1300,
		suivi: (t) => {const z = mx(-27, -37, lis(k01(t, L(3), M(3, "pose")))); return {de: [0.9, 3.9, z + 10.5], vers: [0, 4.2, z], fov: 40, flou: 1};},
		sujetF: (t) => tete([0, 0, mx(-27, -37, lis(k01(t, L(3), M(3, "pose"))))]),
		jeu: ({t}) => {const z = mx(-27, -37, lis(k01(t, L(3), M(3, "pose"))));
			return <Pj nom="Aj" tn={{...AJ, extraMainD: <LanterneMain t={t} lumiere={26} />}} t={t} p={[0, 0, z]} lacet={180} expr="determine" a={{...poser(marcheLasse(t)), brasD: [38, 8, 70, 0, 0], cou: [6, 0, 0]}} humeur="tendu" vif={0.7} parties={VIF.marche} />;}},
	{n: "3b", t: M(3, "pose") - 0.05, lieu: "cvRue", vue: {de: [0.4, 3.0, -36], vers: [0, 12, -96], a: [0.2, 3.4, -39], aVers: [0, 16.0, -96], fov: 52, flou: 0}, sujet: [0, 4.6, -52], rayon: 4, ecl: ER({forcePerso: 2.0}), lp: lpR({heure: 23, suie: 0, guirlandes: false}), st: 1350,
		jeu: ({t, d}) => <Pj nom="Aj" tn={{...AJ, extraMainD: <LanterneMain t={t} lumiere={26} />}} t={t} p={[0, 0, -48]} lacet={180} expr="surpris" a={poser({brasD: [34, 8, 70, 0, 0], brasG: [8, 8, 20], cou: [-30 * lis(k01(d, 0.1, 0.7)), 0, 0]})} humeur="tendu" vif={0.5} parties={VIF.haut} />},
	{n: "3c", t: M(3, "Je") - 0.06, lieu: "cvAtelier", vue: {de: [2.8, 5.8, 8.6], vers: [0, 3.0, 1.6], a: [2.2, 5.6, 8.2], aVers: [0, 3.2, 1.6], fov: 66, flou: 1}, sujet: [0, 4.2, 3.3], rayon: 3.4, ecl: EA({forcePerso: 1.9}), lp: lpA({porteOuverte: 0.12}), st: 1350,
		jeu: ({t, d}) => <><pointLight position={[0, 7.5, -6.5]} color="#ffd890" intensity={90} distance={22} decay={2} /><Pj nom="Do" tn={DONNEUR} t={t} p={DONNEUR_P} lacet={180} expr="neutre" a={poser({brasG: [44 + 4 * S3(d * 2), 6, 24, 0, 0], brasD: [30, 10, 40, 0, 0], taille: [14, 0, 0], cou: [10, 0, 0]})} humeur="las" vif={0.4} parties={VIF.souffle} /></>},
	{n: "3d", t: M(3, "sous") - 0.05, lieu: "cvAtelier", vue: {de: [-3.4, 4.8, 8.4], vers: [0.8, 6.0, -7], a: [-2.8, 4.8, 7.4], aVers: [0.6, 6.6, -8], fov: 48, flou: 0}, sujet: null, ecl: EA({forcePerso: 1.7}), lp: lpA({porteOuverte: 0.12}), st: 1350,
		jeu: ({t, d}) => <><pointLight position={[0, 7.5, -6.5]} color="#ffd890" intensity={120} distance={22} decay={2} /><Pj nom="Do" tn={DONNEUR} t={t} p={DONNEUR_P} lacet={180} expr="neutre" a={poser({brasG: [44, 6, 24, 0, 0], brasD: [30, 10, 40, 0, 0], taille: [14, 0, 0], cou: [10 + 4 * lis(k01(d, 0, 1)), 0, 0]})} humeur="las" vif={0.3} parties={VIF.souffle} /></>},
	// 4a : par-dessus l'épaule du Donneur, sa main sur la boîte d'Anselme
	{n: "4a", t: L(4) - 0.04, lieu: "cvAtelier", vue: {de: [-3.8, 6.6, 8.6], vers: [0.7, 3.9, -0.2], a: [-3.2, 6.2, 7.8], aVers: [0.7, 3.9, -0.2], fov: 58, flou: 2}, sujet: [0.6, 4.7, -0.7], rayon: 3.4, ecl: EA({forcePerso: 2.0}), lp: lpA(), st: 1300,
		jeu: ({t, d}) => <><Pj nom="Do" tn={DONNEUR} t={t} p={DONNEUR_P} lacet={180} a={poser({brasG: [48 + 3 * S3(d * 3), 4, 18, 0, 0], brasD: [20, 12, 30, 0, 0], taille: [10, 0, 0], cou: [6, 0, 0]})} humeur="calme" vif={0.3} parties={VIF.souffle} />
			<BoiteRuban p={[0.55, 2.79, 1.7]} charniere="arriere" ry={20} s={0.8} ouvert={1} ruban="blanc" t={t} />
			<Pj nom="Aj" tn={AJ} t={t} p={[0.6, 0, -0.8]} lacet={0} expr={d < 0.9 ? "surpris" : "colere"} a={poser({...BR, taille: [-4, 0, 0]})} humeur="tendu" vif={0.5} parties={VIF.haut} /></>},
	{n: "4b", t: M(4, "Je") - 0.08, lieu: "cvAtelier", vue: {de: [-2.4, 5.4, 7.4], vers: [0.6, 4.7, -1.8], a: [-2.0, 5.2, 6.8], aVers: [0.6, 4.7, -1.8], fov: 32, flou: 3}, sujet: [0.6, 4.7, -1.8], rayon: 2.8, ecl: EA({forcePerso: 2.0}), lp: lpA(), st: 1350,
		jeu: ({t, d}) => <><Pj nom="Aj" tn={AJ} t={t} p={[0.6, 0, -1.8]} lacet={0} expr={d < 0.9 ? "colere" : "determine"} a={poser({...BR, cou: [0, 16 * S3(d * 9) * Math.exp(-d * 1.2), 0]})} humeur="tendu" vif={0.6} parties={VIF.haut} />
			<BoiteRuban p={[0.55, 2.79, 0.1]} charniere="arriere" ry={20} s={0.8} ouvert={1} ruban="blanc" t={t} />
			<Pj nom="Do" tn={DONNEUR} t={t} p={[0.4, 0, 3.6]} lacet={180} a={poser({brasG: [48, 4, 18, 0, 0], brasD: [20, 12, 30, 0, 0], taille: [10, 0, 0]})} humeur="calme" vif={0.2} parties={VIF.souffle} /></>},
	{n: "4c", t: M(4, "cru") + 0.2, lieu: "cvAtelier", vue: {de: [-0.2, 4.8, 6.4], vers: [-6.2, 3.6, -0.4], a: [-0.8, 4.6, 6.0], aVers: [-6.2, 3.6, -0.4], fov: 52, flou: 0}, sujet: [-5.4, 4.2, -0.4], rayon: 4, ecl: EA({forcePerso: 2.0}), lp: lpA(), st: 1350,
		jeu: ({t, d}) => {const u = k01(d, 0.05, 0.6), grabbed = u >= 0.62, bx = -6.9;
			return <><Pj nom="Aj" tn={AJ} t={t} p={[-5.2, 0, -0.4]} lacet={-90} expr="determine" a={grabbed ? poser(PORTE_BOITE) : poser({brasD: [96 + 12 * u, 8, 14, 0, 0], brasG: [30, 10, 30], taille: [-6, 0, 0], cou: [-14, 0, 0]})} humeur="tendu" vif={0.5} parties={VIF.haut}
				tient={grabbed ? (b) => <BoiteRuban p={b.p} ry={b.ry} s={0.8} ruban="or" ouvert={0} t={t} lumiere={4} /> : undefined} />
				{!grabbed && <BoiteRuban p={[bx, 3.55, -0.4]} ry={90} s={0.8} ruban="or" ouvert={0} t={t} lumiere={4} />}
				{grabbed && <SuieTombe p={[-5.5, 3, -0.4]} t={t} k={lis(k01(d, 0.45, 0.75))} r={1.6} h={2.2} n={420} taille={0.2} />}</>;}},
	{n: "4d", t: M(4, "Alors") - 0.06, lieu: "cvAtelier", vue: {de: [3.2, 3.6, 8.2], vers: [-2.0, 3.4, 2.0], a: [3.0, 3.6, 7.6], aVers: [-2.4, 3.4, 2.0], fov: 46, flou: 0}, sujet: [-2.4, 4.0, 3], rayon: 4, ecl: EA({forcePerso: 2.0}), lp: lpA(), st: 1350,
		jeu: ({t, d}) => {const x = mx(-5.3, -1.6, lis(k01(d, 0, 0.45))), z = mx(-0.3, 3.2, lis(k01(d, 0, 0.45)));
			return <><Pj nom="Aj" tn={AJ} t={t} p={[x, 0, z]} lacet={43} expr="determine" a={combiner(pose("courir", t, {vitesse: 1.15}), poser(PORTE_BOITE), ["brasD", "brasG"])} humeur="tendu" vif={0.5} parties={VIF.tete}
				tient={(b) => <><BoiteRuban p={b.p} ry={b.ry} s={0.8} ruban="or" ouvert={0} t={t} lumiere={0} /><SuieTombe p={b.p} t={t} k={1} r={1.0} h={1.6} n={380} taille={0.2} /></>} /></>;}},

	// ======================================== le manteau et l'offre (lignes 5-8) : retour en couleur sur « pris »
	{n: "4e", t: T_SEPIA1, vue: gros([0, 7.2, 11], 0, 7.4, {flou: 3, pas: 1.4, fov: 28, dy: 0.0, tourne: 0}), sujet: [0, 7.2, 11], rayon: 3.2, ecl: EC({forcePerso: 1.6, contre: {c: "#a8c0ff", i: 5.5, az: 150, el: 30}}), lp: lpP(30), chocs: [T_PRIS], st: 1350,
		jeu: ({t, d}) => <Suie t={t} lacet={0} a={poser({...BR, cou: [10, 0, 0]})} yeux={mx(0.2, 1.9, lis(k01(d, 0, 0.25)))} />},
	{n: "5a", t: L(5) - 0.04, vue: {de: [3.4, 1.0, 21], vers: [0, 5.2, 11], a: [2.6, 1.6, 19.4], aVers: [0, 5.6, 11], fov: 48, flou: 0}, sujet: [0, 5.6, 11], rayon: 5, ecl: EC({forcePerso: 1.9}), lp: lpP(40), st: 1350,
		jeu: ({t, d}) => {const op = lis(k01(d, 0.35, 1.2));
			return <Suie t={t} lacet={0} ouvert={op} a={poser({brasD: [18 + 54 * op, 20 + 52 * op, 20], brasG: [18 + 54 * op, 20 + 52 * op, 20], taille: [-3, 0, 0]})} />;}},
	{n: "5b", t: M(5, "Dedans") - 0.05, vue: gros([0, 4.9, 11], 0, 9.2, {flou: 3, pas: 0.9, fov: 36, dy: 0.0, tourne: 0}), sujet: [0, 5.0, 11], rayon: 4.4, ecl: EC({forcePerso: 1.4}), lp: lpP(40), st: 1350,
		jeu: ({t}) => <Suie t={t} lacet={0} ouvert={1} a={poser({brasD: [72, 72, 20], brasG: [72, 72, 20], taille: [-3, 0, 0]})} yeux={1} />},
	{n: "5c", t: M(5, "centaines") - 0.05, vue: gros([-3.0, 4.7, 14.5], 40, 9.6, {flou: 5, pas: 0.9, fov: 32, dy: -0.2, tourne: -6}), sujet: [-3.0, 4.8, 14.5], rayon: 2.8, ecl: EC({forcePerso: 1.3}), lp: lpP(40), st: 1350,
		jeu: ({t, d}) => <><pointLight position={[-0.6, 4.4, 17.4]} color="#58e08a" intensity={5} distance={9} decay={2} /><pointLight position={[-5.6, 5.4, 17.6]} color="#6fb8ff" intensity={7} distance={9} decay={2} /><pointLight position={[-3, 6.6, 18.0]} color="#ffd93b" intensity={9} distance={9} decay={2} />
			<Pj nom="Sa" tn={SAM_NU} t={t} p={SAM_FACE} lacet={40} expr="surpris" regard={[0.5, 0.2]} a={poser({...PORTE_BOITE, cou: [-4, 0, 0]})} boite={PBL(0, {s: 0.7})} humeur="tendu" vif={0.5} parties={VIF.haut} /></>},
	{n: "5d", t: M(5, "Et") - 0.05, vue: gros([0, 4.9, 11], 0, 9.2, {flou: 3, pas: 0.9, fov: 36, dy: 0.0, tourne: 0}), sujet: [0, 5.0, 11], rayon: 4.4, ecl: EC({forcePerso: 1.4}), lp: lpP(40), st: 1350,
		jeu: ({t, d}) => <Suie t={t} lacet={0} ouvert={1} eteintes={lis(k01(d, 0.1, 1.2))} a={poser({brasD: [72, 72, 20], brasG: [72, 72, 20], taille: [-3, 0, 0]})} yeux={1 - 0.5 * lis(k01(d, 0.2, 1.2))} />},
	{n: "6a", t: L(6) - 0.04, vue: gros([0, 7.5, 11], 30, 9.6, {flou: 4, pas: 1.4, fov: 32, dy: -1.3, tourne: -10}), sujet: [0, 6.8, 11], rayon: 3.4, ecl: EC({forcePerso: 1.7, contre: {c: "#a8c0ff", i: 5.5, az: 150, el: 30}}), lp: lpP(40), st: 1350,
		jeu: ({t, d}) => <Suie t={t} lacet={30} a={poser({...BR, cou: [mx(8, 20, lis(k01(d, 0.5, 1.6))), 0, 0]})} yeux={mx(0.9, 0.6, lis(k01(d, 0.5, 2.0)))} />},
	{n: "7a", t: L(7) - 0.04, vue: {de: [9.4, 6.4, 22.6], vers: [-2.0, 5.2, 13.2], a: [8.4, 6.2, 21.4], aVers: [-2.0, 5.2, 13.2], fov: 50, flou: 1}, sujet: [-1.2, 5.2, 12.8], rayon: 5, ecl: EC({forcePerso: 1.6}), lp: lpP(40), st: 1350,
		jeu: ({t, d}) => {const k = lis(k01(d, 0.1, 0.8));
			const o: OSuie = {lacet: -41, a: poser(SUIE_BRAS_TENDU(mx(30, 98, k), 14, mx(0, 25, k))), crochu: mx(40, 6, k), yeux: 1};
			return <><Suie t={t} {...o} /><LumMain spec={suieSpec(t, o)} d={[1.4, 1.0, 1.6]} i={22} />
				<Pj {...samFace(t, 150)} expr="surpris" fx={(pv, main) => {const h = main(1); return <BoiteRuban p={[h[0], h[1] - 0.45, h[2]]} s={0.7} ry={pv.lacet} ruban="blanc" ouvert={0} t={t} />;}} /></>;}},
	{n: "7b", t: M(7, "Ce") - 0.06, vue: {de: [-14.0, 9.8, 18.5], vers: [16, 4.0, 4], a: [-13.0, 9.8, 18.0], aVers: [16, 4.0, 4], fov: 54, flou: 0}, sujet: null, ecl: EW, lp: lpP(100), st: 1350,
		jeu: ({t, d}) => {const k = lis(k01(d, 0.1, 1.0));
			return <><Suie t={t} lacet={90} a={poser({brasD: [30 + 40 * k, 30 + 30 * k, 20], brasG: [30 + 40 * k, 30 + 30 * k, 20], taille: [-2, 0, 0]})} yeux={1} /><CercleSuie t={t} /></>;}},
	{n: "8a", t: L(8) - 0.03, vue: gros([-3.0, 4.6, 14.5], 40, 9.8, {flou: 5, pas: 0.7, fov: 32, dy: -0.2, tourne: -4}), sujet: [-3.0, 4.7, 14.5], rayon: 2.8, ecl: EC({forcePerso: 1.9}), lp: lpP(40), st: 1350,
		jeu: ({t, d}) => <Pj nom="Sa" tn={SAM_NU} t={t} p={SAM_FACE} lacet={40} expr={d < 0.5 ? "triste" : "malheureux"} regard={[0.7, mx(-0.5, 0.2, lis(k01(d, 0.3, 0.9)))]} a={poser({...PORTE_BOITE, cou: [6, -10, 0]})} boite={PBL(0, {s: 0.7})} humeur="tendu" vif={0.5} parties={VIF.haut} />},
	{n: "8b", t: T_ECHO0, vue: {de: [-2.4, 5.8, 21], vers: [3.0, 4.6, 11.6], a: [-1.6, 5.6, 19.6], aVers: [3.0, 4.6, 11.6], fov: 44, flou: 1}, sujet: [3.2, 4.8, 11.8], rayon: 4.4, ecl: EC({forcePerso: 1.7}), lp: lpP(80), st: 1350,
		jeu: ({t, d}) => <><Pj nom="Ga" tn={GASPARD} t={t} p={[3.4, 0, 11.6]} lacet={-62} expr="moqueur" a={poser({brasD: [84 + 3 * S3(d * 6), 4, 6, 0, 0], brasG: [8, 8, 20], taille: [3, 0, 6], cou: [0, 4, 0]})} humeur="fier" vif={0.5} parties={VIF.haut} />
			<Groupe t={t} l={[[-5.0, 15, 90], [-5.6, 18, 90], [-4.6, 21, 90], [8.0, 14.6, -90], [8.8, 17.6, -90], [7.8, 21, -90]]} mode="rire" g={1} />
			<Pj nom="Sa" tn={SAM_NU} t={t} p={[-0.8, 0, 11.8]} lacet={0} expr="triste" a={poser({...PORTE_BOITE})} boite={PBL(1, {rx: 14})} humeur="triste" vif={0.4} parties={VIF.haut} /></>},
	{n: "8c", t: T_ECHO1, vue: gros([-3.0, 4.7, 14.5], 40, 9.0, {flou: 5, pas: 0.5, fov: 30, dy: -0.2, tourne: 0}), sujet: [-3.0, 4.8, 14.5], rayon: 2.6, ecl: EC({forcePerso: 2.0}), lp: lpP(40), st: 1350,
		jeu: ({t, d}) => <Pj nom="Sa" tn={SAM_NU} t={t} p={SAM_FACE} lacet={40} expr="colere" regard={[0.7, 0]} a={poser({...PORTE_BOITE, cou: [8, -8, 0]})} boite={PBL(0, {s: 0.7})} humeur="tendu" vif={0.3} parties={VIF.souffle} />},

	// ======================================== le bocal et minuit (lignes 9-11)
	{n: "9a", t: L(9) - 0.04, vue: gros([-4.6, 4.5, 17.8], 135, 10.0, {flou: 5, pas: 1.2, fov: 32, dy: -0.2, tourne: -6}), sujet: [-4.6, 4.6, 17.8], rayon: 2.8, ecl: EC({forcePerso: 1.9}), lp: lpP(40), st: 1350,
		jeu: ({t, d}) => <><Pj nom="Pi" tn={PIA} t={t} p={PIA_FACE} lacet={135} expr="horreur" a={poser({brasD: [60 + 5 * S3(d * 20), 40, 90, 0, 0], brasG: [30, 24, 40], taille: [-8, 0, 0], cou: [-10, 0, 0]})} humeur="nerveux" vif={0.6} parties={VIF.souffle} />
			<BonhommeSuie {...bonhommeSuie(4)} p={[-6.0, 0, 16.6]} ry={rad(95)} t={t} bras={1} penche={10} />
			<EtoilePia p={[PIA_FACE[0] + 2.0, 6.2 + 0.2 * S3(t * 6), PIA_FACE[2] - 1.4]} t={t} force={1.6} s={0.34} lumiere={3} /></>},
	{n: "9b", t: M(9, "Un") - 0.06, vue: gros([-6.6, 3.2, 16.4], 60, 9.0, {flou: 4, pas: 1.4, fov: 32, dy: 0.2, tourne: -8}), sujet: [-6.6, 3.2, 16.4], rayon: 2.6, ecl: EC({forcePerso: 1.2}), lp: lpP(40), st: 1350,
		jeu: ({t, d}) => {const k = lis(k01(d, 0.2, 0.9));
			return <><BonhommeSuie {...bonhommeSuie(4)} p={[-7.6, 0, 16.2]} ry={rad(70)} t={t} bras={0.6} penche={8} />
				<Bocal p={[-6.4, 1.6, 16.9]} s={1.5} t={t} etoile={k > 0.99} />
				{k <= 0.99 && <EtoilePia p={[mx(-4.0, -6.4, k), mx(4.2, 2.2, k), mx(17.4, 16.9, k)]} t={t} force={1.6} s={mx(0.34, 0.2, k)} lumiere={3} />}</>;}},
	{n: "9c", t: M(9, "avait") - 0.05, vue: {de: [-4.2, 3.0, 23.6], vers: [-6.4, 2.3, 16.9], a: [-4.8, 2.9, 22.4], aVers: [-6.4, 2.3, 16.9], fov: 28, flou: 3}, sujet: [-6.4, 2.4, 16.9], rayon: 2.2, ecl: EC({forcePerso: 1.1}), lp: lpP(40), st: 1350,
		jeu: ({t}) => <><BonhommeSuie {...bonhommeSuie(4)} p={[-7.6, 0, 16.2]} ry={rad(70)} t={t} bras={0.6} penche={8} /><Bocal p={[-6.4, 1.6, 16.9]} s={1.5} t={t} etoile />
			<pointLight position={[-6.4, 2.8, 18.4]} color="#ffd060" intensity={8} distance={7} decay={2} /></>},
	{n: "10a", t: L(10) - 0.04, vue: gros([0, 7.0, 11], 0, 11.0, {flou: 5, pas: 1.4, fov: 32, dy: -0.4, tourne: 6}), sujet: [0, 7.0, 11], rayon: 3.6, ecl: EC({forcePerso: 1.7, contre: {c: "#a8c0ff", i: 5.5, az: 150, el: 30}}), lp: lpP(40), st: 1350,
		jeu: ({t, d}) => <Suie t={t} lacet={0} a={poser({...BR, cou: [12, 0, 0]})} yeux={mx(0.7, 1.6, lis(k01(d, 0, 1.0)))} />},
	{n: "10b", t: M(10, "tout") - 0.05, vue: {de: [0, 0, 0], vers: [0, 0, 1], fov: 34, flou: 2}, sujet: null, ecl: EC({forcePerso: 1.7}), lp: lpP(40), st: 1350,
		suivi: (t) => {const k = lis(k01(t, M(10, "tout") + 0.15, M(10, "tout") + 1.3)), h = mainDe(suieSpec(t, {lacet: -20, a: poser({brasD: [mx(40, 82, k), 10, 80, 0, 0], brasG: [8, 8, 20], taille: [4, 0, 0]}), vif: 0}), -1);
			return {de: [h[0] + 2.6, h[1] + 0.8, h[2] + 6.6], vers: [h[0], h[1] + 0.2, h[2]], fov: 34, flou: 2};},
		jeu: ({t, d}) => {const k = lis(k01(d, 0.2, 1.25)), o: OSuie = {lacet: -20, a: poser({brasD: [mx(40, 82, k), 10, 80, 0, 0], brasG: [8, 8, 20], taille: [4, 0, 0]}), crochu: mx(30, 90, k), yeux: 1.4};
			return <><Pj {...suieSpec(t, o)} fx={(pv, main) => {const h = main(-1); return <Bocal p={[h[0], h[1] - 0.2, h[2] + 0.2]} s={1.4} t={t} />;}} /><LumMain spec={suieSpec(t, o)} d={[1.6, 1.2, 2.4]} i={26} /></>;}},
	{n: "10c", t: M(10, "Pour") - 0.05, vue: gros([0, 7.0, 11], 0, 9.4, {flou: 5, pas: 1.0, fov: 30, dy: -0.4, tourne: 0}), sujet: [0, 7.0, 11], rayon: 3.4, ecl: EC({forcePerso: 1.7, contre: {c: "#a8c0ff", i: 6, az: 150, el: 30}}), lp: lpP(40), st: 1350,
		jeu: ({t, d}) => <Suie t={t} lacet={0} a={poser({...BR, cou: [mx(14, 4, lis(k01(d, 0, 1))), 0, 0]})} yeux={mx(1.4, 2.2, lis(k01(d, 0, 0.9)))} />},
	{n: "11a", t: L(11) - 0.04, vue: {de: [34, 9, 10], vers: [13, 22, -34], a: [32, 10, 6], aVers: [13, 23, -34], fov: 44, flou: 0}, sujet: null, ecl: EW, lp: lpP(0), chocs: [M(11, "onze") + 0.3, M(11, "onze") + 0.9], st: 1300,
		jeu: () => null},
	{n: "11b", t: M(11, "onze") - 0.06, vue: {de: [19, 21.5, -20], vers: [13, 23, -34.75], a: [16.4, 22.8, -26], aVers: [13, 23, -34.75], fov: 26, flou: 0}, sujet: null, ecl: EW, lp: lpP(0), chocs: [M(11, "onze") + 0.3, M(11, "onze") + 0.9], st: 1300,
		jeu: () => null},

	// ======================================== la poursuite (lignes 12-15)
	{n: "12a", t: L(12) - 0.04, vue: {de: [2.6, 5.4, 24.5], vers: [-3.4, 3.6, 16], a: [1.8, 5.2, 23.0], aVers: [-3.6, 3.6, 16], fov: 42, flou: 0}, sujet: [-3.2, 3.8, 16], rayon: 4.4, ecl: EC({forcePerso: 1.6}), lp: lpP(40), chocs: [T_GRAB], st: 1350,
		jeu: ({t}) => {const u = t - L(12), run = lis(k01(u, 0.06, 0.46)), g = t >= T_GRAB, sx = mx(-0.6, -3.7, run), sz = mx(14.6, 16.6, run);
			const aA: Angles4 = {brasD: [mx(40, 100, k01(u, 0, 0.4)), 8, 10, 0, 0], brasG: [mx(40, 100, k01(u, 0, 0.4)), 8, 10, 0, 0], taille: [8, 0, 0], racine: [0, 10, 0], jambeD: [-30 * S3(u * 22), 20, 0, 4], jambeG: [30 * S3(u * 22), 20, 0, 4]};
			return <><Pj nom="Sa" tn={SAM_NU} t={t} p={[sx, 0, sz]} lacet={-52} expr={g ? "determine" : "colere"} a={g ? poser(PORTE_BOITE) : poser(aA)} humeur="tendu" vif={0.5} parties={VIF.tete} tient={g ? bocalTient(t, 1.2) : undefined} />
				<BonhommeSuie {...bonhommeSuie(4)} p={[-5.4, 0, 17.4]} ry={rad(70) - (g ? 0.5 : 0)} t={t} bras={g ? 0.1 : 1} penche={g ? 22 : 8} />
				{!g && <Bocal p={[-4.6, 3.0, 17.0]} s={1.4} t={t} />}
				{g && <SuieTombe p={[-4.4, 3.0, 17.0]} t={t - T_GRAB} k={lis(k01(t, T_GRAB, T_GRAB + 0.4))} r={1.4} h={2.2} n={380} taille={0.2} />}</>;}},
	{n: "12b", t: M(12, "Et") - 0.03, vue: {de: [0, 0, 0], vers: [0, 0, 1], fov: 38, flou: 1}, sujet: null, ecl: EC({forcePerso: 1.8}), lp: lpP(40), st: 1350,
		suivi: (t) => {const z = mx(16.6, 34, lis(k01(t, M(12, "Et"), L(13)))), x = mx(-3.7, -0.8, lis(k01(t, M(12, "Et"), L(13)))); return {de: [x + 3.2, 3.6, z + 9.5], vers: [x, 3.8, z], fov: 38, flou: 1};},
		sujetF: (t) => tete([mx(-3.7, -0.8, lis(k01(t, M(12, "Et"), L(13)))), 0, mx(16.6, 34, lis(k01(t, M(12, "Et"), L(13))))], 1, -0.4),
		jeu: ({t}) => {const k = lis(k01(t, M(12, "Et"), L(13)));
			return <Pj nom="Sa" tn={SAM_NU} t={t} p={[mx(-3.7, -0.8, k), 0, mx(16.6, 34, k)]} lacet={mx(10, 0, k)} expr="determine" a={COURSE_PORTE(t)} humeur="tendu" vif={0.4} parties={VIF.tete} tient={bocalTient(t, 1.1)} />;}},
	{n: "13a", t: L(13) - 0.03, lieu: "cvRue", vue: {de: [0, 0, 0], vers: [0, 0, 1], fov: 40, flou: 1}, sujet: null, ecl: ER({forcePerso: 1.9}), lp: lpR({guirlandes: true}), st: 1350,
		suivi: (t) => {const z = mx(-8, -26, lis(k01(t, L(13), M(13, "Eux")))); return {de: [0.6, 3.9, z - 11.5], vers: [0, 3.4, z + 1.5], fov: 46, flou: 1};},
		sujetF: (t) => tete([0, 0, mx(-8, -26, lis(k01(t, L(13), M(13, "Eux"))))], 1, -0.4),
		jeu: ({t}) => {const k = lis(k01(t, L(13), M(13, "Eux"))), z = mx(-8, -26, k);
			return <><Pj nom="Sa" tn={SAM_NU} t={t} p={[0, 0, z]} lacet={180} expr="peur" a={COURSE_PORTE(t)} humeur="tendu" vif={0.4} parties={VIF.tete} tient={bocalTient(t, 1.1)} />
				{[[-1.6, 3.0], [1.7, 4.4], [0.0, 5.8]].map(([dx, dz], i) => <React.Fragment key={i}><BonhommeSuie {...bonhommeSuie(i + 1)} s={1.55} p={[dx, 0, z + dz]} ry={Math.PI + 0.1 * (i - 1)} t={t + i} bras={0.9} penche={20} /><Trace x={dx} z0={-8 + dz + 3} z1={z + dz} /></React.Fragment>)}</>;}},
	{n: "13b", t: M(13, "Eux") - 0.08, lieu: "cvRue", vue: {de: [2.4, 2.8, -47.5], vers: [-0.6, 2.8, -38], a: [2.2, 2.8, -46.5], aVers: [-0.6, 2.8, -38], fov: 46, flou: 1}, sujet: [-0.4, 3.0, -37], rayon: 4, ecl: ER({forcePerso: 1.7}), lp: lpR({guirlandes: true}), st: 1350,
		jeu: ({t, d}) => <><Brasero p={[-1.9, 0, -36.8]} t={t} />
			<BonhommeSuie {...bonhommeSuie(2)} s={1.3} p={[-0.2, 0, mx(-29, -44.5, lis(k01(d, 0, 1.0)))]} ry={Math.PI} t={t} bras={0.9} penche={20} />
			<BonhommeSuie {...bonhommeSuie(3)} s={1.2} p={[1.2, 0, mx(-26, -41.5, lis(k01(d, 0.05, 1.0)))]} ry={Math.PI} t={t + 1} bras={0.9} penche={20} /></>},
	{n: "14a", t: L(14) - 0.04, lieu: "cvRue", vue: {de: [0, 0, 0], vers: [0, 0, 1], fov: 38, flou: 1}, sujet: null, ecl: ER({forcePerso: 1.9}), lp: lpR({guirlandes: true}), st: 1350,
		suivi: (t) => {const z = mx(-40, -54, lis(k01(t, L(14), L(15)))); return {de: [2.7, 3.7, z - 10], vers: [0.6, 3.9, z], fov: 38, flou: 1};},
		sujetF: (t) => tete([0.2, 0, mx(-40, -54, lis(k01(t, L(14), L(15))))], 1, -0.6),
		jeu: ({t, d}) => {const z = mx(-40, -54, lis(k01(t, L(14), L(15)))), gx = mx(5.6, 1.7, lis(k01(d, 0, 0.55)));
			return <><Pj nom="Sa" tn={SAM_NU} t={t} p={[-0.7, 0, z]} lacet={180} expr="determine" a={COURSE_PORTE(t)} humeur="tendu" vif={0.4} parties={VIF.tete} tient={bocalTient(t, 1.1)} />
				<Pj nom="Ga" tn={GASPARD_ROUSSI} t={t} p={[gx, 0, z + 0.4]} lacet={180} qui="gaspard" expr="peur" a={pose("courir", t + 0.3, {vitesse: 1.1})} humeur="nerveux" vif={0.5} parties={VIF.tete} /></>;}},
	{n: "15a", t: L(15) - 0.03, lieu: "cvRue", vue: {de: [0, 0, 0], vers: [0, 0, 1], fov: 32, flou: 4}, sujet: null, ecl: ER({forcePerso: 2.0}), lp: lpR({guirlandes: true}), st: 1350,
		suivi: (t) => {const z = mx(-56, -62, lis(k01(t, L(15), LG[15].fin))); return {de: [-1.6, 4.6, z - 9.2], vers: [-0.7, 4.6, z], fov: 32, flou: 4};},
		sujetF: (t) => tete([-0.7, 0, mx(-56, -62, lis(k01(t, L(15), LG[15].fin)))], 1, -0.2),
		jeu: ({t}) => {const z = mx(-56, -62, lis(k01(t, L(15), LG[15].fin)));
			return <Pj nom="Sa" tn={SAM_NU} t={t} p={[-0.7, 0, z]} lacet={180} expr="sourire" regard={[0.0, -0.1]} a={COURSE_PORTE(t)} humeur="tendu" vif={0.3} parties={VIF.tete} tient={bocalTient(t, 1.1)} />;}},

	// ======================================== l'atelier (lignes 16-21)
	{n: "16a", t: L(16) - 0.04, lieu: "cvRue", vue: {de: [0, 0, 0], vers: [0, 0, 1], fov: 40, flou: 0}, sujet: null, ecl: ER({forcePerso: 1.7}), lp: lpR({guirlandes: true}), st: 1350,
		suivi: (t) => {const z = mx(-62, -78, lis(k01(t, L(16), M(16, "sous") + 0.12))); return {de: [0.4, 3.6, z + 12.5], vers: [0, 7.0, mx(-96, -92, 0.5)], fov: 40, flou: 0};},
		jeu: ({t}) => {const k = lis(k01(t, L(16), M(16, "sous") + 0.12)), z = mx(-62, -78, k), arret = t > M(16, "sous") + 0.12;
			const a = arret ? poser(recul(t - M(16, "sous") - 0.12, 1)) : COURSE_PORTE(t);
			return <><Pj nom="Sa" tn={SAM_NU} t={t} p={[-0.7, 0, z]} lacet={180} expr={arret ? "surpris" : "determine"} a={a} humeur="tendu" vif={0.4} parties={VIF.tete} tient={bocalTient(t, 1.1)} />
				<Pj nom="Ga" tn={GASPARD_ROUSSI} t={t} p={[1.1, 0, z + 0.3]} lacet={180} expr={arret ? "surpris" : "peur"} a={arret ? poser(recul(t - M(16, "sous") - 0.12, 2)) : pose("courir", t + 0.3, {vitesse: 1.1})} humeur="nerveux" vif={0.5} parties={VIF.tete} /></>;}},
	{n: "16b", t: M(16, "Le") - 0.05, vue: {de: [11.2, 2.8, -22], vers: [16.8, 2.0, -34.9], a: [12.4, 2.8, -24], aVers: [16.8, 2.2, -34.9], fov: 38, flou: 1}, sujet: null, ecl: EC({forcePerso: 1.4}), lp: lpP(0, {porteLueur: 0.3}), st: 1350,
		jeu: () => null},
	{n: "17a", t: L(17) - 0.04, vue: {de: [19.6, 3.6, -15.5], vers: [16.6, 2.8, -33.6], a: [19.2, 3.6, -16.5], aVers: [16.6, 3.0, -33.8], fov: 36, flou: 1}, sujet: [14.6, 4.2, -30], rayon: 4, ecl: EC({forcePerso: 1.7}), lp: lpP(0, {porteLueur: 0.7}), st: 1350,
		jeu: ({t, d}) => {const k = lis(k01(d, 0, 1.6)); return <Pj nom="Sa" tn={SAM_NU} t={t} p={[mx(15.2, 15.7, k), 0, mx(-25.2, -31.0, k)]} lacet={175 - 24 * k} expr="surpris" a={poser(marcheLasse(t))} humeur="attentif" vif={0.6} parties={VIF.marche} />;}},
	{n: "17b", t: M(17, "Je") - 0.06, vue: {de: [22.4, 4.8, -33.2], vers: [15.6, 4.8, -31.2], a: [21.4, 4.8, -32.8], aVers: [15.6, 4.8, -31.2], fov: 28, flou: 4}, sujet: [15.6, 4.9, -31.2], rayon: 2.8, ecl: EC({forcePerso: 1.5}), lp: lpP(0, {porteLueur: 0.8}), st: 1350,
		jeu: ({t}) => <><pointLight position={[17.4, 2.4, -33.4]} color="#ffc060" intensity={16} distance={10} decay={2} /><Pj nom="Sa" tn={SAM_NU} t={t} p={[15.6, 0, -31.2]} lacet={151} expr="surpris" regard={[0.2, 0.2]} a={poser({...BR, cou: [-8, 0, 0]})} humeur="attentif" vif={0.5} parties={VIF.haut} /></>},
	{n: "17c", t: T_OUVRE_PORTE - 0.1, vue: {de: [24.5, 4.6, -30.5], vers: [16.0, 3.6, -33.0], a: [23.5, 4.6, -30.8], aVers: [16.0, 3.8, -33.0], fov: 42, flou: 1}, sujet: [14.8, 4.8, -31.2], rayon: 4.4, ecl: EC({forcePerso: 1.5}), lp: lpP(0, {porteLueur: 1}), st: 1350, chocs: [T_OUVRE_PORTE],
		jeu: ({t}) => {const k = lis(k01(t, T_OUVRE_PORTE, T_OUVRE_PORTE + 1.1));
			return <><PorteOuvre k={k} />
				<Pj nom="Sa" tn={SAM_NU} t={t} p={[15.6, 0, -31.2]} lacet={151} expr="surpris" a={poser({...BR, cou: [-6, 0, 0]})} humeur="attentif" vif={0.5} parties={VIF.haut} />
				<Pj nom="Ga" tn={GASPARD_ROUSSI} t={t} p={[13.6, 0, -30.2]} lacet={151} expr="choque" a={poser({...BR, taille: [-4, 0, 0]})} humeur="nerveux" vif={0.5} parties={VIF.haut} /></>;}},
	{n: "18a", t: L(18) - 0.04, lieu: "cvAtelier", vue: {de: [0.4, 2.8, 8.2], vers: [0, 5.2, -6], a: [0.4, 6.4, 8.2], aVers: [0, 8.8, -8], fov: 66, flou: 0}, sujet: null, ecl: EA({forcePerso: 1.4}), lp: lpA({porteOuverte: 0.9}), st: 1350,
		jeu: () => null},
	{n: "18b", t: M(18, "Toutes") - 0.05, lieu: "cvAtelier", vue: gros([4.4, 4.5, 2.5], -90, 8.4, {flou: 4, pas: 1.0, fov: 32, dy: 0.2, tourne: 8}), sujet: [4.4, 4.6, 2.5], rayon: 2.8, ecl: EA({forcePerso: 1.9}), lp: lpA({porteOuverte: 0.9}), st: 1350,
		jeu: ({t, d}) => <Pj nom="Ga" tn={GASPARD_ROUSSI} t={t} p={[4.4, 0, 2.5]} lacet={-90} expr={d < 0.4 ? "surpris" : "triste"} a={poser(PORTE_BOITE)} boite={PBL(lis(k01(d, 0.1, 0.4)), {ruban: "or", rx: 16 * lis(k01(d, 0.2, 0.5))})} humeur="attentif" vif={0.6} parties={VIF.haut} />},
	{n: "18c", t: M(18, "Avec") - 0.05, lieu: "cvAtelier", vue: {de: [-2.8, 5.0, 6.8], vers: [2.8, 4.2, 2.8], a: [-2.4, 4.8, 6.4], aVers: [2.8, 4.2, 2.8], fov: 44, flou: 1}, sujet: [3.4, 4.6, 2.8], rayon: 4.4, ecl: EA({forcePerso: 1.8}), lp: lpA({porteOuverte: 0.9}), st: 1350,
		jeu: ({t, d}) => <><Pj nom="Ga" tn={GASPARD_ROUSSI} t={t} p={[4.6, 0, 2.5]} lacet={-100} expr={d < 0.6 ? "triste" : "peur"} regard={[mx(0, -0.7, lis(k01(d, 0.5, 0.9))), -0.2]} a={poser({...PORTE_BOITE, cou: [4, mx(0, 18, lis(k01(d, 0.5, 0.9))), 0]})} boite={PBL(lis(k01(d, 0.1, 0.4)), {ruban: "bleu", rx: 14})} humeur="tendu" vif={0.5} parties={VIF.haut} />
			<Pj nom="Sa" tn={SAM_NU} t={t} p={[1.0, 0, 3.4]} lacet={80} expr="triste" a={poser({...BR, cou: [6, 0, 0]})} humeur="tendu" vif={0.5} parties={VIF.haut} /></>},
	{n: "19a", t: L(19) - 0.04, lieu: "cvAtelier", vue: {de: [-4.6, 5.6, 6.4], vers: [-1.0, 3.4, 1.6], a: [-1.6, 4.6, 4.6], aVers: [0.5, 3.0, 1.6], fov: 34, flou: 2}, sujet: null, ecl: EA({forcePerso: 1.4}), lp: lpA({porteOuverte: 0.9}), st: 1350,
		jeu: ({t}) => <Lettre p={A_LETTRE} aPlat ry={-12} s={0.9} lignes={["Sam"]} />},
	{n: "19b", t: M(19, "Avec") - 0.08, lieu: "cvAtelier", vue: {de: [0.9, 6.2, 3.4], vers: [0.7, 2.8, 1.5], a: [0.9, 5.0, 2.8], aVers: [0.7, 2.8, 1.5], fov: 30, flou: 2}, sujet: null, ecl: EA({forcePerso: 1.4}), lp: lpA({porteOuverte: 0.9}), st: 1350,
		jeu: ({t}) => <Lettre p={A_LETTRE} aPlat ry={-12} s={0.9} lignes={["Sam"]} />},
	{n: "20a", t: L(20) - 0.04, lieu: "cvAtelier", vue: {de: [5.0, 8.4, 6.6], vers: [1.3, 3.5, 2.4], a: [4.4, 8.0, 6.0], aVers: [1.3, 3.5, 2.4], fov: 40, flou: 2}, sujet: null, ecl: EA({forcePerso: 1.7}), lp: lpA({porteOuverte: 0.9}), st: 1350,
		jeu: ({t, d}) => <Pj {...samLettre(t)} tient={(b) => <group position={b.p}><group scale={[1, lis(k01(d, 0.05, 0.6)) * 0.8 + 0.2, 1]}><Lettre p={[0, 0, 0]} ry={b.ry + 180} rx={-38} s={0.95} lignes={TEXTE_LETTRE} /></group></group>} />},
	{n: "20b", t: M(20, "Celui") - 0.05, lieu: "cvAtelier", vue: {de: [0, 0, 0], vers: [0, 0, 1], fov: 30, flou: 2}, sujet: null, ecl: EA({forcePerso: 1.5}), lp: lpA({porteOuverte: 0.9}), st: 1350,
		suivi: (t) => {const b = posBoite(propsVif(specProps({...samLettre(t), vif: 0})), 0.8).p,
			u = k01(t, M(20, "Celui"), M(20, "Il")); return {de: [b[0] + 3.0, b[1] + 6.0 - 1.4 * u, b[2] + 2.8 - 0.6 * u], vers: [b[0] + 0.55, b[1] + 0.3, b[2] - 0.5], fov: 30, flou: 2};},
		jeu: ({t}) => <Pj {...samLettre(t)} tient={(b) => <Lettre p={b.p} ry={b.ry + 180} rx={-38} s={0.95} lignes={TEXTE_LETTRE} />} />},
	{n: "20c", t: M(20, "Il") - 0.05, lieu: "cvAtelier", vue: {de: [0.7, 5.4, -4.8], vers: [0.7, 4.6, 3.9], a: [0.7, 5.3, -4.2], aVers: [0.7, 4.7, 3.9], fov: 28, flou: 3}, sujet: [0.7, 4.8, 3.9], rayon: 2.8, ecl: EA({forcePerso: 2.0}), lp: lpA({porteOuverte: 0.9}), st: 1350,
		jeu: ({t, d}) => <Pj {...samLettre(t, {expr: d < 0.7 ? "choque" : "malheureux", regard: [0, -0.5]})} tient={(b) => <Lettre p={b.p} ry={b.ry + 180} rx={-38} s={0.8} lignes={TEXTE_LETTRE} />} />},
	{n: "21a", t: L(21) - 0.04, lieu: "cvAtelier", vue: {de: [0.7, 5.4, -4.8], vers: [0.7, 4.6, 3.9], a: [0.7, 5.3, -3.6], aVers: [0.7, 4.7, 3.9], fov: 26, flou: 3}, sujet: [0.7, 4.8, 3.9], rayon: 2.8, ecl: EA({forcePerso: 2.0}), lp: lpA({porteOuverte: 0.9}), st: 1350,
		jeu: ({t, d}) => <><BoiteRuban p={[-0.9, 2.79, 2.0]} ry={14} s={0.7} charniere="arriere" ouvert={1} ruban="blanc" t={t} />
			<Pj nom="Sa" tn={SAM_NU} t={t} p={SAM_BANC} lacet={180} expr="choque" regard={[mx(0.1, -0.7, lis(k01(d, 0.6, 1.2))), mx(-0.5, -0.3, lis(k01(d, 0.6, 1.2)))]} a={poser(LETTRE_BAS)} humeur="tendu" vif={0.4} parties={VIF.haut} tientS={0.8}
				tient={(b) => <Lettre p={b.p} ry={b.ry + 180} rx={-38} s={0.8} lignes={TEXTE_LETTRE} />} /></>},
	{n: "21b", t: M(21, "C'est") - 0.06, lieu: "cvAtelier", vue: {de: [-0.9, 8.2, 4.4], vers: [-0.9, 2.8, 2.0], a: [-0.9, 7.0, 3.8], aVers: [-0.9, 2.8, 2.0], fov: 30, flou: 2}, sujet: null, ecl: EA({forcePerso: 1.4}), lp: lpA({porteOuverte: 0.9}), st: 1350,
		jeu: ({t, d}) => <BoiteRuban p={[-0.9, 2.79, 2.0]} ry={14} s={0.9} charniere="arriere" ouvert={1} ruban="blanc" t={t} fondLumiere={0.6 * lis(k01(d, 0.2, 1.2))} lumiere={4} />},

	// ======================================== la fin (lignes 22-23)
	{n: "22a", t: L(22) - 0.04, lieu: "cvAtelier", vue: {de: [0.2, 2.2, 7.8], vers: [0, 7.4, -8.8], a: [0.2, 2.6, 6.6], aVers: [0, 8.0, -8.8], fov: 46, flou: 0}, sujet: null, ecl: EA({forcePerso: 1.4}), lp: lpA({heure: 23.833, porteOuverte: 0}),
		chocs: [L(22) + 0.2, L(22) + 0.7, L(22) + 1.2], st: 1350,
		jeu: () => null},
	{n: "22b", t: M(22, "Sous") - 0.05, lieu: "cvAtelier", vue: {de: [1.4, 0.6, 0.6], vers: [3.4, 0.6, 8.8], a: [1.6, 0.55, 1.2], aVers: [3.4, 0.6, 8.8], fov: 50, flou: 1}, sujet: null, ecl: EA({forcePerso: 1.4}), lp: (t) => ({heure: 23.833, lettre: false, porteOuverte: 0, suiePorte: lis(k01(t, M(22, "Sous"), L(23)))}), st: 1350,
		jeu: ({t, d}) => <><pointLight position={[3.4, 0.9, 8.5]} color="#ffb060" intensity={34} distance={12} decay={2} /><pointLight position={[-2, 3.4, 1.2]} color="#ffcf90" intensity={24} distance={14} decay={2} />
			<FumeeSol t={t} k={lis(k01(d, 0, 1.4))} x={3.4} z0={8.7} larg={1.6} long={5.0} />
			<Pj nom="Ga" tn={GASPARD_ROUSSI} t={t} p={[mx(0.2, -0.9, lis(k01(d, 0.1, 1.3))), 0, mx(3.4, 2.2, lis(k01(d, 0.1, 1.3)))]} lacet={20} expr="peur" a={poser(recul(Math.max(0, d - 0.1), 3))} humeur="nerveux" vif={0.5} parties={VIF.haut} /></>},
	{n: "23a", t: L(23) - 0.03, lieu: "cvAtelier", vue: {de: [4.3, 3.5, 5.0], vers: [4.3, 3.2, 9], a: [4.3, 3.4, 6.2], aVers: [4.3, 3.2, 9], fov: 24, flou: 1}, sujet: null, ecl: EA({forcePerso: 1.2}), lp: lpA({heure: 23.833, porteOuverte: 0, suiePorte: 0.4}), st: 1350,
		jeu: ({t, d}) => <><FenteBraises t={t} k={lis(k01(d, 0.05, 0.4))} /><FumeeSol t={t} k={1} x={4.3} z0={8.7} larg={0.5} long={3.4} /></>},
	{n: "23b", t: M(23, "toi") - 0.12, lieu: "cvAtelier", vue: {de: [0.7, 5.2, -4.4], vers: [0.7, 4.6, 3.9], a: [0.7, 5.1, -3.8], aVers: [0.7, 4.7, 3.9], fov: 28, flou: 3}, sujet: [0.7, 4.8, 3.9], rayon: 2.8, ecl: EA({forcePerso: 2.0}), lp: lpA({heure: 23.833, porteOuverte: 0, suiePorte: 1}), st: 1350,
		jeu: ({t}) => <Pj nom="Sa" tn={SAM_NU} t={t} p={SAM_BANC} lacet={180} expr="choque" regard={[0.0, 0.1]} a={poser(PORTE_BOITE)} humeur="nerveux" vif={0.3} parties={VIF.souffle} tient={bocalTient(t, 1.0)}
			fx={(pv, main) => {const h = main(1); return <Lettre p={[h[0] + 0.2, h[1] - 0.3, h[2] + 0.3]} ry={20} rx={-8} s={0.45} lignes={TEXTE_LETTRE} />;}} />},
];
const PLANS: PlanCV[] = [...PLANS_RAW].sort((a, b) => a.t - b.t);

// ---------------------------------------------------------------- scène
const idx = (t: number) => {let i = 0; for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j; return i;};
const Scene: React.FC<{t: number; repere?: boolean}> = ({t: tv, repere}) => {
	const pret = usePret4();
	const t = Math.min(tv, FIN_CV2 - 0.02), i = idx(t);
	const p = PLANS[i], fin = i + 1 < PLANS.length ? PLANS[i + 1].t : FIN_CV2, d = t - p.t, k = d / (fin - p.t);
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
	if (t > T_NOIR) return null;
	const pi = idx(t);
	const s = interpolate(Math.round((t - b.debut) * 30), [0, 3], [0.85, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
	const c = COUL.find(([r]) => r.test(b.m))?.[1] ?? "#ffffff";
	return (
		<AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: PLANS[pi].st ?? 1160}}>
			<div style={{transform: `scale(${s})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 104, lineHeight: 1, color: c, WebkitTextStroke: "16px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", textAlign: "center", maxWidth: 1000}}>{b.m}</div>
		</AbsoluteFill>
	);
};
/** Flashs (couleur, amplitude, durée) et teintes dominantes (couleur franche par plan, mélange « overlay »). */
const FLASHS: [number, string, number, number][] = [[T_PRIS - 0.02, "#ff9a3a", 0.5, 0.3], [M(11, "heures"), "#ffd890", 0.25, 0.25], [T_GRAB, "#ffd890", 0.35, 0.2], [T_OUVRE_PORTE, "#ffe08a", 0.45, 0.4]];
const TEINTES: [number, number, string, number][] = [[L(5), M(5, "Et") - 0.05, "#ffb020", 0.2], [M(9, "Un") - 0.06, L(10) - 0.05, "#ffb020", 0.24], [L(10), L(11) - 0.05, "#a02a10", 0.22],
	[L(12), L(16) - 0.05, "#2a8cff", 0.16], [T_OUVRE_PORTE, L(19), "#ffb840", 0.26], [L(19), L(22) - 0.05, "#ffa830", 0.16], [M(22, "Sous") - 0.05, L(23), "#3a0a00", 0.22], [L(23), T_NOIR, "#ff7a18", 0.2]];
/** Filtres CSS sur le canevas : sépia du souvenir (« il y a cent ans »), écho désaturé de la partie 1. */
const FILTRES: [number, number, string][] = [[T_SEPIA0, T_SEPIA1, "sepia(0.95) saturate(1.25) contrast(1.1) brightness(1.28)"], [T_ECHO0, T_ECHO1, "grayscale(0.8) contrast(1.15) brightness(1.1)"]];
const filtreAt = (t: number) => FILTRES.find(([a, b]) => t >= a && t < b)?.[2];
const Grain: React.FC<{f: number}> = ({f}) => (
	<AbsoluteFill style={{mixBlendMode: "overlay", opacity: 0.4, pointerEvents: "none"}}>
		<svg width="1080" height="1920" xmlns="http://www.w3.org/2000/svg"><filter id="gr"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed={(f % 11) + 1} stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter><rect width="1080" height="1920" filter="url(#gr)" /></svg>
	</AbsoluteFill>
);
const Voiles: React.FC<{t: number}> = ({t}) => {
	const fl = FLASHS.map(([t0, c, a, dd]) => (t >= t0 && t < t0 + dd ? {c, a: a * (1 - (t - t0) / dd)} : null)).filter(Boolean) as {c: string; a: number}[];
	const te = TEINTES.find(([a, b]) => t >= a && t < b);
	const sep = t >= T_SEPIA0 && t < T_SEPIA1;
	return <>
		{te && <AbsoluteFill style={{backgroundColor: te[2], opacity: te[3] * Math.min(1, (t - te[0]) / 0.12), mixBlendMode: "overlay"}} />}
		{sep && <><AbsoluteFill style={{background: "radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 38%, rgba(30,14,0,0.62) 100%)"}} /><Grain f={Math.round(t * 30)} /></>}
		{fl.map((f, i) => <AbsoluteFill key={i} style={{backgroundColor: f.c, opacity: Math.min(1, f.a)}} />)}
		{t >= T_NOIR && <AbsoluteFill style={{backgroundColor: "#000"}} />}
	</>;
};
type Rep = {t0: number; t1: number; txt: string; c?: string; coin?: boolean; fs?: number};
const REPS: Rep[] = [
	{t0: 0, t1: M(0, "un") - 0.05, txt: "RUBAN BLANC :\nJAMAIS VU", fs: 108},
	{t0: M(11, "onze") - 0.1, t1: L(12) - 0.1, txt: "23 H", coin: true, c: "#e8d9a8"},
	{t0: M(20, "Il") - 0.02, t1: LG[20].fin + 0.45, txt: "IL N'Y A PLUS PERSONNE", c: "#ffd93b", fs: 112},
	{t0: M(21, "C'est") - 0.1, t1: L(22) - 0.05, txt: "C'EST TOI QUI LES REMPLIS", c: "#ffd93b", fs: 108},
	{t0: L(22) - 0.02, t1: M(22, "Sous") - 0.05, txt: "23 H 50", coin: true, c: "#e8d9a8"},
];
const Reperes: React.FC<{t: number}> = ({t}) => {
	const r = REPS.find((q) => t >= q.t0 && t < q.t1);
	if (!r) return null;
	const u = Math.min(1, (t - r.t0) / 0.15), sc = r.t0 === 0 ? 1 : 1 + 0.1 * (1 - u), fs = r.fs ?? 150;
	const trait = {fontFamily: "Outfit", fontWeight: 900, color: r.c ?? "#ffffff", WebkitTextStroke: "16px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", lineHeight: 1} as const;
	if (r.coin) return <AbsoluteFill style={{alignItems: "flex-end", paddingTop: 70, paddingRight: 40}}><div style={{...trait, fontSize: 72, transform: `scale(${sc})`, transformOrigin: "top right"}}>{r.txt}</div></AbsoluteFill>;
	return <AbsoluteFill style={{alignItems: "center", paddingTop: 260}}><div style={{...trait, fontSize: fs, transform: `scale(${sc})`, textAlign: "center", maxWidth: 1000, whiteSpace: "pre-line"}}>{r.txt}</div></AbsoluteFill>;
};
const rendu = (t: number, repere = false) => (
	<AbsoluteFill style={{filter: filtreAt(t)}}>
		<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
			<Scene t={t} repere={repere} />
		</ThreeCanvas>
	</AbsoluteFill>
);
export const CadeauVideP2: React.FC = () => {
	const f = useCurrentFrame(), {fps} = useVideoConfig(), t = f / fps;
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<Sequence durationInFrames={Math.round(DUREE_CV2 * 30)}>
				{rendu(t)}
				<Voiles t={t} />
				<Reperes t={t} /><SousTitres f={f} />
				<Audio src={staticFile(`ep/${SLUG}/voice.mp3`)} />
				{!(getInputProps() as {sansBruitages?: boolean}).sansBruitages && <Audio src={staticFile(`ep/${SLUG}/bruitages.mp3`)} />}
			</Sequence>
			<Sequence from={Math.round(DUREE_CV2 * 30)} durationInFrames={DUREE_CARTON_FIN}>
				<CartonFin fond={`ep/${SLUG}/fond-carton.jpg`} partie={3} titre="MINUIT" haut={130} />
			</Sequence>
		</AbsoluteFill>
	);
};
export const DUREE_TOTALE_CV2 = Math.round(DUREE_CV2 * 30) + DUREE_CARTON_FIN;
export const N_RELECTURE_CV2 = PLANS.length * 3;
export const PLANS_CV2 = PLANS.map((q) => ({n: q.n, t: q.t}));
const POS3 = [0.12, 0.5, 0.92];
export const RelectureCV2: React.FC<{pos?: number; liste?: [string, number][]; pas?: number; repere?: boolean; sansTexte?: boolean}> = ({pos, liste, pas, repere, sansTexte}) => {
	const f = useCurrentFrame(), N = PLANS.length;
	let i = f % N, u = pos ?? POS3[Math.floor(f / N) % 3];
	if (liste) {const e = liste[Math.min(f, liste.length - 1)]; i = Math.max(0, PLANS.findIndex((q) => q.n === e[0])); u = e[1];}
	let t = 0;
	if (pas) {t = Math.min(f * pas, FIN_CV2 - 0.02); i = idx(t); u = (t - PLANS[i].t) / ((i + 1 < N ? PLANS[i + 1].t : FIN_CV2) - PLANS[i].t);}
	else {const a = PLANS[i].t, b = i + 1 < N ? PLANS[i + 1].t : FIN_CV2; t = a + (b - a) * u;}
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
void [mix, encourager, tombeGenoux, CV, SAM_L, COURSE, tete, SAM_P, lpR];
