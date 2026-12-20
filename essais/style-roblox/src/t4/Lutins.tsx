// « Les lutins » partie 1 (v03-lutins-p1, chaîne ville-absurde, 17/12/2026) : épisode t4 complet, 9:16, ~79 s + carton « À SUIVRE ».
// Plan de fabrication : episodes/v03-lutins-p1/plan-fabrication.md. Une seule horloge : la voix (lignes.json / mots.json).
// Structure copiée de Montagne.tsx : un plan = {n, t, lieu (place | atelier | bureau | salon | chambre), vue (repère LOCAL du lieu), lum (ECL_LUTINS),
// lp (props du lieu, fonction du temps), jeu}. Seul Léo parle (voix off) : aucune bouche ne bouge. Sans musique : voix + bruitages.
import React from "react";
import {AbsoluteFill, Audio, Sequence, getInputProps, interpolate, spring, staticFile, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Angles4, Perso4, Perso4Props, Tenue4, usePret4} from "./Perso4";
import {PersoVif4, Vif} from "./PersoVif4";
import {Humeur, Partie, VIF, bruit, ressortT} from "./Anim4";
import {Cam4, V, V3, Vue4, cibleVue} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {AtelierLutins, BureauPN, ChambreMaire, ECL_LUTINS, LUTINS, PlaceLutins, SalonLeo} from "./LieuxLutins";
import {AfficheElecteur, Enveloppe, LIT_MAIRE, Lettre, PelucheCroissant, PinceBarbecue, Pouf, SacCroquettes, TALON_H, TRAINEAU_PLACES, Tribune, poufRebond, poufTenue} from "./AccessoiresLutins";
import {BOULANGER, BOULANGER_LUTIN, LEO_CHAUSSETTES, LEO_LUTIN, MAIRE_NUIT, MAMAN, MERE_NOEL, PAPI_LUTIN, PAPI_LUTIN_PN, PASSANT, PASSANT_LUTIN, VIEUX_LUTIN, figurantLutin, maireTalons} from "./TroupeLutins";
import {LEO_HIVER, MAIRE_HIVER, PAPI_HIVER} from "./TroupeHiver";
import {Biscotte} from "./Biscotte";
import {pose, poser} from "./Poses4";
import {CartonFin, DUREE_CARTON_FIN} from "./CartonFin";
import mots from "../../episodes/v03-lutins-p1/mots.json";
import lignesVoix from "../../episodes/v03-lutins-p1/lignes.json";

const SLUG = "v03-lutins-p1";
type Ex = Perso4Props["expr"];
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
const T_FIGE = M(26, "tourner", 0.9);
const T_NOIR = LG[26].fin + 0.22;
const FIN = T_NOIR + 0.45;
export const DUREE_LUTINS = Math.round((FIN + DUREE_CARTON_FIN / 30) * 30) / 30;
const rad = THREE.MathUtils.degToRad;
const cl = THREE.MathUtils.clamp;
const k01 = (t: number, a: number, b: number) => cl((t - a) / (b - a), 0, 1);
const lis = (k: number) => k * k * (3 - 2 * k);
const mx = (a: number, b: number, s: number) => a + (b - a) * s;
const sin = Math.sin;

// ---------------------------------------------------------------- caméra
type Vue = {de: V3; vers: V3; a?: V3; aVers?: V3; fov?: number; flou?: number; penche?: number};
const invLis = (u: number) => 0.5 - Math.sin(Math.asin(1 - 2 * cl(u, 0, 1)) / 3);
const vif = (k: number) => invLis(1 - Math.pow(1 - cl(k, 0, 1), 1.7));
const lineaire = (k: number) => invLis(k);
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------------------------------------------------------- acteurs
const autoParties = (a?: Angles4): readonly Partie[] => {
	if (!a) return VIF.debout;
	const j = (x?: number | number[]) => (Array.isArray(x) ? Math.abs(x[0] ?? 0) + Math.abs(x[1] ?? 0) : Math.abs(x ?? 0));
	return j(a.jambeD) + j(a.jambeG) > 24 || Math.abs(a.racine?.[1] ?? 0) > 6 ? VIF.haut : VIF.debout;
};
type AcP = Omit<Perso4Props, "parle" | "nom"> & Vif & {nom: string; parle?: number};
const humeurDe = (t: number): Humeur => t < L(7) ? "joyeux" : t < L(12) ? "attentif" : t < L(14) ? "tendu" : t < L(18) ? "nerveux" : t < L(22) ? "attentif" : "tendu";
const HumeurCtx = React.createContext<Humeur>("calme");
/** Un personnage vivant (couche vivante partout, vif ≥ 1,3). Seul Léo parle, en voix off : aucune bouche ne bouge. */
const Ac: React.FC<AcP> = ({vif, humeur, parties, parle, ...p}) => {
	const hc = React.useContext(HumeurCtx);
	const lev = (x?: number | number[]) => Math.abs(Array.isArray(x) ? x[0] ?? 0 : x ?? 0);
	const levee = !!p.a && (lev(p.a.brasD) > 50 || lev(p.a.brasG) > 50);
	return <PersoVif4 ampl={0.6} parties={parties ?? (levee ? VIF.souffle : autoParties(p.a))} vif={Math.max(vif ?? 1.45, levee ? 1.0 : 1.3)} humeur={humeur ?? hc} {...p} parle={parle ?? 0} />;
};
const REST_B = [8, 8, 14, 0, 4];
const MAINS: Angles4 = {brasD: REST_B as Angles4["brasD"], brasG: REST_B as Angles4["brasG"]};
type Br = Angles4["brasG"];
const mixA = (r: number[], c: number[], k: number) => r.map((v, i) => v + ((c[i] ?? 0) - v) * k) as unknown as Br;
const imp = (t: number, t0: number, f = 3.4, z = 0.38) => ressortT(t - t0, f, z);
/** Marche avec pose « marcher » (bras légers). */
const marche = (t: number, v = 1.1, bras: Br = REST_B as Br): Angles4 => {const a = pose("marcher", t, {vitesse: v}); return {...a, brasD: bras, brasG: bras};};
/** Tenue qui change dans le nuage d'un pouf commencé à `t0` ; la taille rebondit autour de la bascule. */
const Pf: React.FC<Omit<AcP, keyof Tenue4> & {avant: Tenue4; apres: Tenue4; t0: number; h?: number; lumiere?: number}> = ({avant, apres, t0, h = 5.2, lumiere = 14, ...p}) => {
	const age = p.t - t0, tn = poufTenue(avant, apres, age), pos = p.pos as V3;
	return <>
		<Ac {...p} {...tn} taille={(tn.taille ?? 1) * poufRebond(age)} />
		<Pouf p={[pos[0], pos[1], pos[2]]} age={age} s={(avant.taille ?? 1)} h={h} lumiere={lumiere} />
	</>;
};

// ---------------------------------------------------------------- repères
const Pl = LUTINS.place, D = Pl.dessous, At = LUTINS.atelier, Bu = LUTINS.bureau, Sa = LUTINS.salon, Ch = LUTINS.chambre;
const T_POUF0 = 1.1, T_POUF1 = M(1, "Pouf") - 0.04, T_POUF5 = L(5, 1) - 0.1, T_POUF17 = M(17, "Pouf") - 0.03;
const TR0 = 21.3;
const T_TRIB0 = L(11) + 0.04, T_TRIB1 = 37.6;
/** Progression du décollage du traîneau (0,06 → 0,9) : PlaceLutins la reprend pour son placement. */
const kTr = (t: number) => cl(0.06 + 0.9 * Math.pow(k01(t, TR0, 24.4), 2), 0, 0.92);
const trSeat = (k: number, i: number): V3 => {
	const x = k * 34, y = Math.pow(k, 1.6) * 22, P = Pl.traineau, s = TRAINEAU_PLACES[i];
	const o = new THREE.Vector3(...s).applyEuler(new THREE.Euler(rad(-Math.min(18, k * 30)), rad(90), 0, "XYZ"));
	return [P[0] + x + o.x, P[1] + y + o.y, P[2] + o.z];
};
const ASSIS: Angles4 = {jambeD: [-88, 88], jambeG: [-88, 88], brasD: [30, 6, 50], brasG: [30, 6, 50]};
/** Qui est dans le fauteuil : jamais montré en partie 1 (le dossier haut le cache ; au mieux une manche rouge à poignet blanc). */
const OCCUPANT = <Perso4 nom="mn" ouverts pos={[0, -0.05, -0.2]} lacet={0} t={1.3} ampl={0} {...MERE_NOEL} a={ASSIS} expr="sourire" />;

// ---------------------------------------------------------------- types de plan
type Ctx = {t: number; d: number; k: number; dur: number};
type Plan = {
	n: string; t: number; lieu: "place" | "atelier" | "bureau" | "salon" | "chambre"; vue: Vue; lum: keyof typeof ECL_LUTINS; lp?: (c: Ctx) => Record<string, unknown>;
	cam?: (t: number) => Vue; sujet?: V3 | null; rayon?: number; ecl?: Partial<Eclairage4Props>; jeu: (c: Ctx) => React.ReactNode; kf?: (k: number) => number; st?: number;
};
const MAIRE_T = maireTalons("deux", MAIRE_HIVER);
const POUF_VOL = 0;

// ---------------------------------------------------------------- les plans
const PLANS: Plan[] = [
	// ======================================== ligne 0 : la toise géante, un passant devient lutin
	{n: "0a", t: 0, lieu: "place", lum: "place", vue: {de: [12.5, 4.9, 137], vers: [5.9, 4.4, 116.5], a: [11.5, 4.8, 135], aVers: [5.9, 4.4, 116.5], fov: 42, flou: 1}, sujet: [D[0], 4.6, 117.6], rayon: 6, kf: lineaire,
		jeu: ({t}) => <Pf nom="Pass" t={t} t0={T_POUF0} avant={PASSANT} apres={PASSANT_LUTIN} pos={[D[0], 0, 117.6]} lacet={8} a={MAINS} expr={t < T_POUF0 + 0.1 ? "surpris" : "joie"} />},
	{n: "0b", t: 2.45, lieu: "place", lum: "placeProche", vue: {de: [11.5, 4.4, 128], vers: [5.9, 4.3, 116.5], a: [10, 4.4, 125], aVers: [5.9, 4.4, 116.5], fov: 34, flou: 3}, sujet: [D[0], 4.6, 117.6], rayon: 4,
		jeu: ({t}) => <Pf nom="Pass" t={t} t0={T_POUF0} avant={PASSANT} apres={PASSANT_LUTIN} pos={[D[0], 0, 117.6]} lacet={8} a={MAINS} expr={t < T_POUF0 + 0.1 ? "surpris" : "joie"} />},
	// ======================================== ligne 1 : le boulanger, sa banane, pouf
	{n: "1a", t: L(1), lieu: "place", lum: "placeProche", vue: {de: [12.5, 4.8, 129], vers: [5.9, 4.8, 116.5], a: [10.5, 4.8, 126.5], aVers: [5.9, 5.0, 116.5], fov: 34, flou: 3}, sujet: [D[0], 4.8, 117], rayon: 4,
		jeu: ({t}) => <Pf nom="Boul" t={t} t0={T_POUF1} avant={BOULANGER} apres={BOULANGER_LUTIN} pos={[D[0], 0, 117]} lacet={10} a={MAINS} expr={t < T_POUF1 + 0.1 ? "malice" : "joie"} />},
	{n: "1b", t: T_POUF1 - 0.12, lieu: "place", lum: "placeProche", vue: {de: [11.5, 4.4, 128.5], vers: [5.9, 4.8, 116.5], a: [10, 4.2, 126], aVers: [5.9, 4.4, 116.5], fov: 32, flou: 3}, sujet: [D[0], 4.8, 117], rayon: 4,
		jeu: ({t}) => <Pf nom="Boul" t={t} t0={T_POUF1} avant={BOULANGER} apres={BOULANGER_LUTIN} pos={[D[0], 0, 117]} lacet={10} a={MAINS} expr={t < T_POUF1 + 0.1 ? "malice" : "joie"} />},
	// ======================================== ligne 2 : maman et sa pince à barbecue
	{n: "2a", t: L(2), lieu: "place", lum: "placeProche", vue: {de: [-3, 3.6, 139], vers: [-9, 3.4, 122], a: [-4.2, 3.2, 134], aVers: [-9, 3.0, 122], fov: 40, flou: 2}, sujet: [-9, 4.5, 122], rayon: 5,
		jeu: ({t}) => <Ac nom="Maman" t={t} {...MAMAN} pos={[-9, 0, 122]} lacet={20} a={{brasD: [42 + 28 * sin((t - L(2)) * 2.4) ** 2, 4, 0], brasG: [4, 8, 12]}} expr="determine" objetD={<PinceBarbecue ouvre={0.4 + 0.4 * sin((t - L(2)) * 4.8)} r={[0.2, 0, 0]} />} />},
	{n: "2b", t: M(2, "En"), lieu: "place", lum: "placeProche", vue: {de: [-5.4, 4.4, 132], vers: [-9, 4.5, 122], a: [-6.4, 4.4, 129.5], aVers: [-9, 4.5, 122], fov: 36, flou: 3}, sujet: [-9, 4.8, 122], rayon: 4,
		jeu: ({t}) => <Ac nom="Maman" t={t} {...MAMAN} pos={[-9, 0, 122]} lacet={14} a={{brasD: [44 + 28 * sin((t - L(2)) * 2.4) ** 2, 4, 0], brasG: [4, 8, 12]}} expr="determine" objetD={<PinceBarbecue ouvre={0.4 + 0.4 * sin((t - L(2)) * 4.8)} r={[0.2, 0, 0]} />} />},
	// ======================================== ligne 3 : le maire et ses chaussures
	{n: "3a", t: L(3), lieu: "chambre", lum: "chambre", vue: {de: [6.6, 9.4, 9.0], vers: [0.7, 2.5, -1.7], a: [5.8, 8.4, 8.0], aVers: [0.6, 2.6, -1.9], fov: 54, flou: 0}, sujet: [0.4, 2.4, -0.8], rayon: 8,
		ecl: {face: {c: "#fff0dc", i: 3.4, az: 0, el: 20}, hemi: ["#ffe0c0", "#6a3a2a", 1.0]},
		jeu: ({t}) => <>
			<Ac nom="Maire" t={t} {...MAIRE_NUIT} pos={[Ch.lit[0], LIT_MAIRE.matelas + 0.35, Ch.lit[2] + 2.3]} lacet={0} a={{}} incline={[-88, 0]} expr="endormi" parties={VIF.tete} />
			<pointLight position={[Ch.lit[0] + 1, 7, Ch.lit[2] + 1]} color="#ffd9a8" intensity={34} distance={22} decay={2} />
		</>},
	// ======================================== ligne 4 : Léo, un mètre cinquante-deux
	{n: "4a", t: L(4), lieu: "place", lum: "placeProche", vue: {de: [13, 5.4, 130], vers: [5.9, 5.0, 116.5], a: [11, 5.3, 127], aVers: [5.9, 5.2, 116.5], fov: 33, flou: 3}, sujet: [D[0], 4.8, 117.2], rayon: 4,
		jeu: ({t}) => <Ac nom="Leo" t={t} {...LEO_HIVER} pos={[D[0], 0, 117.2]} lacet={-8} a={MAINS} expr="sourire" regard={[0.2, 0.2]} />},
	{n: "4b", t: M(4, "Un"), lieu: "place", lum: "placeProche", vue: {de: [9.2, 5.1, 125.5], vers: [5.9, 5.3, 116.5], a: [8.2, 5.3, 123.5], aVers: [5.9, 5.3, 116.5], fov: 26, flou: 3}, sujet: [D[0], 5.0, 117.2], rayon: 4,
		jeu: ({t}) => <Ac nom="Leo" t={t} {...LEO_HIVER} pos={[D[0], 0, 117.2]} lacet={-6} a={{...MAINS, cou: [-4 + 7 * lis(k01(t, M(4, "Tranquille") - 0.1, M(4, "Tranquille") + 0.5)), 0, 0]}} expr={t < M(4, "Tranquille") ? "sourire" : "calme"} regard={[0.2, 0.2]} />},
	// ======================================== ligne 5 : papi plie les genoux sous la toise (Léo regarde ailleurs), pouf
	{n: "5a", t: L(5), lieu: "place", lum: "placeProche", vue: {de: [15.5, 2.6, 122.5], vers: [6.2, 2.8, 116.8], a: [14.5, 2.7, 123.5], aVers: [6.0, 3.0, 116.8], fov: 40, flou: 3}, sujet: [D[0], 3.0, 117.2], rayon: 6,
		ecl: {face: {c: "#fff0e0", i: 5.5, az: 20, el: 5}},
		jeu: ({t}) => {
			const f = lis(k01(t, M(5, "Mais") - 0.25, M(5, "Mais") + 0.3));
			return <>
				<Pf nom="Papi" t={t} t0={T_POUF5} avant={{...PAPI_HIVER, jupeLong: 0.82 - 0.42 * f}} apres={PAPI_LUTIN} pos={[D[0], 0, 117.2]} lacet={20}
					a={poser({brasD: [8, 8, 14, 0, 4], brasG: [8, 8, 14, 0, 4], jambeD: [-48 * f, 92 * f], jambeG: [-48 * f, 92 * f], taille: [14 * f, 0, 0]})} expr={t < T_POUF5 + 0.14 ? "sourire" : "joie"} parties={VIF.haut} />
				<Ac nom="Leo" t={t} {...LEO_HIVER} pos={[0.6, 0, 120]} lacet={-100} a={MAINS} expr="calme" regard={[-0.4, 0.5]} />
			</>;
		}},
	{n: "5b", t: T_POUF5 - 0.3, lieu: "place", lum: "placeProche", vue: {de: [16, 4.6, 141], vers: [5.9, 4.4, 116.5], a: [15, 4.6, 139], aVers: [5.9, 4.5, 116.5], fov: 40, flou: 3}, sujet: [D[0], 4.2, 117.2], rayon: 4,
		jeu: ({t}) => <Pf nom="Papi" t={t} t0={T_POUF5} avant={{...PAPI_HIVER, jupeLong: 0.4}} apres={PAPI_LUTIN} pos={[D[0], 0, 117.2]} lacet={-8}
			a={t < T_POUF5 + 0.14 ? poser({brasD: [8, 8, 14, 0, 4], brasG: [8, 8, 14, 0, 4], jambeD: [-48, 92], jambeG: [-48, 92], taille: [14, 0, 0]}) : {brasD: [150 + 18 * sin(t * 9), 10, 20, 0, 0], brasG: REST_B as Br}} expr={t < T_POUF5 + 0.14 ? "sourire" : "joie"} parties={VIF.haut} />},
	// ======================================== ligne 6 : le traîneau du soir
	{n: "6a", t: L(6), lieu: "place", lum: "placeNuit", vue: {de: [-4, 9.9, 123], vers: [-7.5, 5.9, 112], fov: 30, flou: 2}, cam: (t) => {const q = trSeat(kTr(t), 1); return {de: [q[0] + 3.5, q[1] + 8.2, q[2] + 11], vers: [q[0], q[1] + 4.2, q[2]], fov: 30, flou: 2};}, st: 1520, sujet: [-4, 5.2, 112], rayon: 8,
		lp: ({t}) => ({nuit: true, traineau: kTr(t)}),
		jeu: ({t}) => <>
			{TRAINEAU_PLACES.map((_, i) => i === 1 || i === 0 || i === 3 ? null : <Ac key={i} nom={"Lut" + i} t={t + i} {...figurantLutin(i + 3, {genre: i % 2 ? "fille" : "garcon"})} pos={trSeat(kTr(t), i)} lacet={90} a={{...MAINS, ...(i % 3 === 0 ? {brasD: [140 + 20 * sin(t * 8 + i), 10, 20, 0, 0]} : {})}} expr="joie" parties={VIF.souffle} />)}
			<Ac nom="PapiL" t={t} {...PAPI_LUTIN} pos={trSeat(kTr(t), 1)} lacet={28} a={{brasD: [152 + 22 * sin(t * 9), 12, 24, 0, 0], brasG: REST_B as Br}} expr="joie" parties={VIF.souffle} />
		</>},
	{n: "6b", t: M(6, "Et"), lieu: "place", lum: "placeNuit", vue: {de: [-23, 4.0, 143], vers: [-4, 9, 118], fov: 50, flou: 3}, cam: (t) => {const q = trSeat(kTr(t), 4); return {de: [-23, 4.2, 143], vers: [mx(-6, q[0], 0.85), mx(7, q[1], 0.9), 118], fov: 50, flou: 3};}, sujet: [-15, 4.5, 130], rayon: 8,
		lp: ({t}) => ({nuit: true, traineau: kTr(t)}),
		jeu: ({t}) => <>
			{TRAINEAU_PLACES.map((_, i) => <Ac key={i} nom={"Lut" + i} t={t + i} {...(i === 1 ? PAPI_LUTIN : figurantLutin(i + 3, {genre: i % 2 ? "fille" : "garcon"}))} pos={trSeat(kTr(t), i)} lacet={90} a={{...MAINS, ...(i % 3 === 0 ? {brasD: [140 + 20 * sin(t * 8 + i), 10, 20, 0, 0]} : {})}} expr="joie" parties={VIF.souffle} />)}
			<Ac nom="Leo" t={t} {...LEO_HIVER} pos={[-15, 0, 130]} lacet={165} a={{brasD: [150 + 14 * sin(t * 4), 10, 16, 0, 0], brasG: REST_B as Br}} expr="triste" parties={VIF.souffle} />
			<Biscotte p={[-13, 0, 131]} ry={165} t={t} expr="triste" pose="assis" queue={0.3} />
		</>},
	// ======================================== ligne 7 : mamie, la photo
	{n: "7a", t: L(7), lieu: "salon", lum: "salon", vue: {de: [4.0, 4.4, -2.6], vers: [5.6, 4.1, -7.2], a: [5.2, 4.2, -5.0], aVers: [5.6, 4.1, -7.2], fov: 34, flou: 3}, sujet: null, jeu: () => null, kf: lineaire},
	// ======================================== ligne 8 : papi détourne les yeux
	{n: "8a", t: L(8), lieu: "salon", lum: "salon", vue: {de: [0.5, 5.0, 2.5], vers: [3.4, 4.4, -5.0], a: [1.2, 5.0, 1.2], aVers: [3.2, 4.5, -4.6], fov: 40, flou: 2}, sujet: [3.0, 4.6, -4.0], rayon: 4,
		jeu: ({t}) => <Ac nom="Papi" t={t} {...PAPI_HIVER} pos={[3.0, 0, -4.0]} lacet={-30 - 40 * lis(k01(t, M(8, "n'en"), M(8, "jamais") + 0.3))} a={MAINS} expr="triste" regard={[-0.3, -0.1]} />},
	// ======================================== ligne 9 : la lettre sous la porte
	{n: "9a", t: L(9), lieu: "salon", lum: "salon", vue: {de: [6.2, 3.6, -1.8], vers: [8.5, 0.6, 4.0], a: [6.6, 3.0, -0.4], aVers: [8.3, 0.5, 4.2], fov: 42, flou: 2}, sujet: [8.6, 0.8, 4.4], rayon: 4,
		jeu: ({t}) => {
			const k = lis(k01(t, M(9, "une") - 0.8, M(9, "une") + 0.2));
			return <>
				<Enveloppe p={[mx(10.6, 8.7, k), 0.09, 3.4]} r={[0, 0.4, 0]} s={1.4} />
				<Biscotte p={[8.7, 0, 6.3]} ry={180} pose="renifle" t={t} tete={[0, 0]} queue={0.8} />
			</>;
		}},
	// ======================================== ligne 10 : la lettre (EN MARS)
	{n: "10a", t: L(10), lieu: "salon", lum: "salon", vue: {de: [-0.5, 5.4, 3.6], vers: [-0.5, 5.4, -0.5], a: [-0.5, 5.4, 3.1], aVers: [-0.5, 5.4, -0.5], fov: 30, flou: 0}, sujet: [-0.5, 5.4, -0.5], rayon: 3,
		jeu: ({t}) => <Lettre p={[-0.5, 5.4 + 0.02 * sin(t * 1.5), -0.5]} r={[0, 0, 0.03 * sin(t * 1.2)]} s={1.3} />},
	// ======================================== ligne 11 : la signature, le maire en tribune
	{n: "11b", t: T_TRIB0, lieu: "place", lum: "placeProche", vue: {de: [-11.2, 5.2, 142], vers: [-14.3, 4.8, 119.6], a: [-12, 5.6, 138], aVers: [-14.4, 5.4, 119.6], fov: 41, flou: 1.5}, sujet: [-13, 6, 119.6], rayon: 7,
		jeu: ({t}) => {
			const g = lis(k01(t, T_TRIB0 + 0.25, T_TRIB0 + 0.85)), o = 1 + 0.08 * sin(k01(t, T_TRIB0 + 0.25, T_TRIB0 + 1.2) * Math.PI) * (1 - g * 0.3);
			return <>
				<Tribune p={[-12, 0, 120.5]} />
				<AfficheElecteur p={[-16.6, 0, 119.6]} ry={12} w={4.4} />
				<Ac nom="Maire" t={t} {...MAIRE_T} pos={[-12, 1.2 + TALON_H * 1.05, 119.6]} lacet={-6} a={{brasD: mixA(REST_B, [160 * o, 20, 10, 0, 0], g), brasG: mixA(REST_B, [160 * o, 20, 10, 0, 0], g)}} expr="sourire" />
			</>;
		}},
	// ======================================== ligne 12 : un Noël sans papi
	{n: "12a", t: T_TRIB1, lieu: "salon", lum: "salon", vue: {de: [6, 5.2, 8.5], vers: [-2, 3.8, -2], a: [3.6, 5.0, 6.4], aVers: [-2.6, 4.2, -1.8], fov: 44, flou: 1}, sujet: [-3, 4.6, -1.6], rayon: 4,
		jeu: ({t}) => <Ac nom="Leo" t={t} {...LEO_HIVER} pos={[-3, 0, -1.6]} lacet={40} a={MAINS} expr="triste" regard={[0.3, -0.2]} />},
	{n: "12b", t: M(12, "Le"), lieu: "salon", lum: "salon", vue: {de: [-0.2, 5.2, 4.4], vers: [-3, 4.9, -1.6], a: [-1.0, 5.1, 3.0], aVers: [-3, 4.9, -1.6], fov: 30, flou: 2}, sujet: [-3, 4.9, -1.6], rayon: 3,
		jeu: ({t}) => <Ac nom="Leo" t={t} {...LEO_HIVER} pos={[-3, 0, -1.6]} lacet={30} a={MAINS} expr="malheureux" regard={[0.1, -0.1]} />},
	// ======================================== ligne 13 : décidé de rapetisser
	{n: "13a", t: L(13), lieu: "place", lum: "placeProche", vue: {de: [11.5, 4.9, 128], vers: [5.9, 5.0, 116.5], a: [9.2, 4.9, 124.5], aVers: [5.9, 5.0, 116.5], fov: 33, flou: 3}, sujet: [D[0], 4.8, 117.2], rayon: 4,
		jeu: ({t}) => <Ac nom="Leo" t={t} {...LEO_HIVER} pos={[D[0], 0, 117.2]} lacet={-8} a={{brasD: mixA(REST_B, [34, 8, 100, 0, 0], lis(k01(t, L(13), L(13) + 0.35))), brasG: mixA(REST_B, [34, 8, 100, 0, 0], lis(k01(t, L(13), L(13) + 0.35)))}} expr="determine" />},
	// ======================================== ligne 14 : chaussettes, tête rentrée
	{n: "14a", t: L(14), lieu: "place", lum: "placeProche", vue: {de: [9.5, 2.9, 126.5], vers: [5.9, 3.6, 116.5], a: [8.5, 3.6, 125], aVers: [5.9, 4.4, 116.5], fov: 40, flou: 3}, sujet: [D[0], 3.8, 117.2], rayon: 5,
		jeu: ({t}) => <Ac nom="Leo" t={t} {...LEO_CHAUSSETTES} pos={[D[0], 0, 117.2]} lacet={-8} a={{...MAINS, taille: [-4, 0, 0]}} expr="determine" />},
	{n: "14b", t: M(14, "La"), lieu: "place", lum: "placeProche", vue: {de: [9.3, 5.0, 125.8], vers: [5.9, 5.1, 116.5], a: [8.4, 5.0, 124.2], aVers: [5.9, 5.2, 116.5], fov: 25, flou: 3}, sujet: [D[0], 5.0, 117.2], rayon: 4,
		jeu: ({t}) => {
			const k = lis(k01(t, M(14, "La"), M(14, "rentrée") + 0.2));
			return <Ac nom="Leo" t={t} {...LEO_CHAUSSETTES} pos={[D[0], 0, 117.2]} lacet={-6} a={{...MAINS, cou: [18 * k, 0, 0], taille: [8 * k, 0, 0], epaules: [0.5 * k, 0.5 * k, 0]}} expr="determine" regard={[0.1, 0.1]} />;
		}},
	// ======================================== ligne 15 : la science, la toise sous la lune
	{n: "15a", t: L(15), lieu: "place", lum: "placeNuit", vue: {de: [9.2, 3.8, 127], vers: [5.8, 5.0, 116.5], a: [8.4, 4.4, 124], aVers: [5.8, 5.2, 116.5], fov: 40, flou: 3}, sujet: [D[0], 4.8, 117.2], rayon: 5,
		lp: () => ({nuit: true}),
		jeu: ({t}) => <Ac nom="Leo" t={t} {...LEO_HIVER} pos={[D[0], 0, 117.2]} lacet={-6} a={{...MAINS, cou: [8, 0, 0], taille: [5, 0, 0]}} expr="endormi" />},
	// ======================================== ligne 16 : le sac de croquettes, 1,49
	{n: "16a", t: L(16), lieu: "place", lum: "placeProche", vue: {de: [11, 3.8, 129], vers: [6.2, 3.9, 117.2], a: [10, 4.0, 127], aVers: [6.0, 4.1, 117.2], fov: 40, flou: 2}, sujet: [D[0], 4.5, 117.2], rayon: 5,
		jeu: ({t}) => {
			const tomb = M(16, "tête") - 0.25, k = k01(t, tomb, tomb + 0.4), e = lis(k01(t, tomb + 0.3, tomb + 0.9)), haut = t < tomb ? 11 : mx(11, 5.15, k * k);
			const bras = lis(k01(t, tomb - 0.35, tomb + 0.3));
			return <>
				<Ac nom="Leo" t={t} {...LEO_HIVER} pos={[D[0], 0, 117.2]} lacet={-12} a={{brasD: mixA(REST_B, [158, 12, 30, 0, 0], bras), brasG: mixA(REST_B, [158, 12, 30, 0, 0], bras), cou: [8 * e, 0, 0], taille: [10 * e, 0, 0]}} expr={e > 0.3 ? "douleur" : "determine"} />
				<SacCroquettes p={[D[0], haut, 117.3]} ecrase={0.8 * e} r={[0, -0.2, 0]} />
				<Biscotte p={[D[0] + 1.9, 0, 119.6]} ry={-40} t={t} expr="indigne" pose="assis" />
			</>;
		}},
	// ======================================== ligne 17 : Pouf, Léo lutin
	{n: "17a", t: T_POUF17 - 0.14, lieu: "place", lum: "placeProche", vue: {de: [9.4, 4.0, 126.5], vers: [5.8, 4.0, 116.5], a: [8.0, 3.9, 123.0], aVers: [5.9, 4.1, 116.5], fov: 32, flou: 2}, sujet: [D[0], 4.2, 117.2], rayon: 5,
		jeu: ({t}) => {
			const age = t - T_POUF17, apres = age >= 0.14, mains = lis(k01(t, T_POUF17 + 0.55, T_POUF17 + 0.9));
			return <>
				<Pf nom="Leo" t={t} t0={T_POUF17} avant={LEO_HIVER} apres={LEO_LUTIN} pos={[D[0], 0, 117.2]} lacet={-12}
					a={apres ? {brasD: mixA(REST_B, [74, -6, 96, 0, 0], mains), brasG: mixA(REST_B, [74, 6, 96, 0, 0], mains), cou: [14 * mains, 0, 0]} : {brasD: [158, 12, 30, 0, 0], brasG: [158, 12, 30, 0, 0]}} expr={apres ? "joie" : "douleur"} />
				{!apres ? <SacCroquettes p={[D[0], 5.15, 117.3]} ecrase={0.8} r={[0, -0.2, 0]} /> : <SacCroquettes p={[D[0] + 2.2, 0, 118.2]} ecrase={0} r={[0, 0.6, 0]} />}
				<Biscotte p={[D[0] + 2.6, 0, 119.2]} ry={-60} t={t} expr={apres ? "surpris" : "indigne"} pose="assis" />
			</>;
		}},
	// ======================================== lignes 18-19 : l'atelier
	{n: "18a", t: L(18), lieu: "atelier", lum: "atelier", vue: {de: [2, 16, 16], vers: [0, 4, -40], a: [2.5, 9.5, 7], aVers: [0, 4.5, -40], fov: 50, flou: 2}, sujet: null, jeu: () => null, kf: lineaire},
	{n: "18b", t: M(18, "Des"), lieu: "atelier", lum: "atelier", vue: {de: [-12, 4.5, 14], vers: [-6, 3.6, -20], a: [-10.5, 4.6, 10.5], aVers: [-6, 3.8, -20], fov: 46, flou: 1.5}, sujet: [-6, 4, 0], rayon: 8,
		jeu: ({t}) => <>
			<Ac nom="L1" t={t} {...figurantLutin(3)} pos={[-4, 0, -3.5]} lacet={180} a={{brasD: [40 + 14 * sin(t * 9), 0, 60], brasG: [40 + 14 * sin(t * 9 + 2), 0, 60]}} expr="sourire" parties={VIF.haut} />
			<Ac nom="L2" t={t} {...figurantLutin(7, {genre: "fille"})} pos={[-8, 0, -3.5]} lacet={180} a={{brasD: [40 + 14 * sin(t * 8), 0, 60], brasG: [40 + 14 * sin(t * 8 + 1), 0, 60]}} expr="joie" parties={VIF.haut} />
		</>},
	{n: "19a", t: L(19), lieu: "atelier", lum: "atelier", vue: {de: [-4.6, 5.2, -6.5], vers: [-6, 4.0, 3.2], a: [-5.3, 5.0, -4.6], aVers: [-6, 4.1, 3.4], fov: 36, flou: 3}, sujet: [-6, 4.5, 4.2], rayon: 4,
		jeu: ({t}) => <Ac nom="Boul" t={t} {...BOULANGER_LUTIN} pos={At.placeBoulanger} lacet={180} a={{brasD: [52 + 6 * sin(t * 10), -18, 60], brasG: [52, -18, 60]}} expr="sourire" parties={VIF.haut} objetD={<PelucheCroissant p={[0.4, -0.2, 0.4]} r={[0, 1.2, 0]} aiguille />} />},
	// ======================================== ligne 20 : l'établi vide
	{n: "20a", t: L(20), lieu: "atelier", lum: "atelier", vue: {de: [13, 5.6, 23], vers: [6.5, 3.6, 3.6], a: [10.5, 5.0, 18], aVers: [6.3, 3.4, 3.6], fov: 42, flou: 2}, sujet: [8, 4, 8], rayon: 6,
		jeu: ({t}) => <Ac nom="Leo" t={t} {...LEO_LUTIN} pos={[8.6, 0, mx(11.5, 7.2, k01(t, L(20), M(20, "Juste")))]} lacet={185} a={t < M(20, "Juste") ? marche(t, 0.9) : MAINS} parties={t < M(20, "Juste") ? VIF.marche : undefined} expr="triste" />},
	{n: "20b", t: M(20, "Juste"), lieu: "atelier", lum: "atelier", vue: {de: [8.5, 4.2, 10], vers: [6, 2.4, 3.6], a: [7.6, 3.6, 8.2], aVers: [6, 2.5, 4.0], fov: 36, flou: 3}, sujet: [6, 2.4, 4.4], rayon: 3, jeu: () => null},
	// ======================================== ligne 21 : le vieux lutin, l'escalier
	{n: "21a", t: L(21), lieu: "atelier", lum: "atelier", vue: {de: [11.5, 4.8, 15.5], vers: [17.5, 5.6, 2], a: [12.5, 4.9, 14], aVers: [18, 5.8, 2], fov: 46, flou: 2}, sujet: [17, 4.6, 3], rayon: 6,
		jeu: ({t}) => <>
			<Ac nom="Vieux" t={t} {...VIEUX_LUTIN} pos={[17, 0, 3]} lacet={0} a={{brasG: [100 + 14 * sin(t * 2.2), 40], brasD: REST_B as Br}} expr="sourire" />
			<Ac nom="Leo" t={t} {...LEO_LUTIN} pos={[12.9, 0, 6.6]} lacet={115} a={MAINS} expr="surpris" />
		</>},
	{n: "21b", t: M(21, "Tous"), lieu: "atelier", lum: "atelier", vue: {de: [19, 1.5, 0], vers: [24, 9, -6], a: [19.5, 1.5, 0.6], aVers: [24, 19, -6], fov: 52, flou: 2}, sujet: [24, 8, -6], rayon: 10, jeu: () => null, kf: lineaire},
	// ======================================== ligne 22 : la porte entrouverte
	{n: "22a", t: L(22), lieu: "bureau", lum: "palier", vue: {de: [-2.2, 5.0, 20], vers: [-3.7, 3.8, 6], a: [-2.9, 4.8, 17.5], aVers: [-3.8, 3.8, 5.6], fov: 42, flou: 1}, sujet: [-3.5, 3.4, 6], rayon: 5,
		lp: ({t}) => ({porte: 0.22 + 0.06 * k01(t, L(22), L(22, 1))}),
		jeu: ({t}) => <Ac nom="Leo" t={t} {...LEO_LUTIN} pos={[-3.6, 0, mx(10.6, 8.2, lis(k01(t, L(22), L(22, 1))))]} lacet={180} a={t < L(22, 0.8) ? marche(t, 0.9) : MAINS} parties={VIF.marche} expr="neutre" />},
	// ======================================== ligne 23 : papi dans le manteau rouge
	{n: "23a", t: L(23), lieu: "bureau", lum: "bureau", vue: {de: [2.4, 3.9, 5.9], vers: [-3.7, 2.7, 0.8], a: [1.6, 3.8, 5.3], aVers: [-3.7, 2.7, 0.8], fov: 58, flou: 1}, sujet: [Bu.devantMiroir[0], 2.6, Bu.devantMiroir[2]], rayon: 6,
		ecl: {face: {c: "#fff0dc", i: 3.6, az: 20, el: 8}},
		lp: () => ({porte: 0.7}),
		jeu: ({t}) => <Ac nom="Papi" t={t} {...PAPI_LUTIN_PN} pos={Bu.devantMiroir} lacet={50} a={{brasD: [20, 10, 30], brasG: [20, 10, 30]}} expr="triste" />},
	{n: "23b", t: M(23, "Le"), lieu: "bureau", lum: "bureau", vue: {de: [-0.8, 4.8, -1.6], vers: [-3.7, 4.2, 1.3], a: [-1.4, 4.7, -0.9], aVers: [-3.7, 4.2, 1.3], fov: 46, flou: 2}, sujet: [Bu.devantMiroir[0], 4.2, Bu.devantMiroir[2]], rayon: 4,
		lp: () => ({porte: 0.7}),
		jeu: ({t}) => <Ac nom="Papi" t={t} {...PAPI_LUTIN_PN} pos={Bu.devantMiroir} lacet={mx(50, 138, lis(k01(t, M(23, "Le"), M(23, "vrai"))))} a={{brasD: [20, 10, 30], brasG: [20, 10, 30]}} expr="triste" />},
	// ======================================== ligne 24 : le fauteuil de dos
	{n: "24a", t: L(24), lieu: "bureau", lum: "bureau", vue: {de: [4.8, 4.4, 4.2], vers: [-0.6, 4.4, -4.4], a: [4.2, 4.6, 3.6], aVers: [-0.7, 4.5, -4.4], fov: 54, flou: 1}, sujet: [0, 4.6, -3.6], rayon: 5,
		lp: () => ({pivot: 0, occupant: OCCUPANT}), jeu: () => null},
	// ======================================== ligne 25 : la voix, papi se fige
	{n: "25a", t: M(25, "Et"), lieu: "bureau", lum: "bureau", vue: {de: [-1.0, 4.6, -1.8], vers: [-3.7, 4.2, 1.3], a: [-1.7, 4.5, -1.2], aVers: [-3.7, 4.2, 1.3], fov: 36, flou: 2}, sujet: [Bu.devantMiroir[0], 4.2, Bu.devantMiroir[2]], rayon: 4,
		lp: () => ({porte: 0.7, pivot: 0, occupant: OCCUPANT}),
		jeu: ({t}) => <Ac nom="Papi" t={t} {...PAPI_LUTIN_PN} pos={Bu.devantMiroir} lacet={138} a={{brasD: [20, 10, 30], brasG: [20, 10, 30]}}
			expr={t < M(25, "chéri") ? "choque" : "pleure"} regard={[0, 0]} parties={VIF.tete} />},
	// ======================================== ligne 26 : le fauteuil pivote, image figée, noir
	{n: "26a", t: L(26), lieu: "bureau", lum: "bureau", vue: {de: [4.8, 4.4, 4.2], vers: [-0.6, 4.4, -4.4], a: [4.4, 4.5, 3.8], aVers: [-0.7, 4.5, -4.4], fov: 54, flou: 1}, sujet: [0, 4.6, -3.6], rayon: 5,
		lp: ({t}) => ({pivot: 54 * lis(k01(t, M(26, "fauteuil") + 0.05, T_FIGE)), occupant: OCCUPANT}),
		jeu: () => null},
];

// ---------------------------------------------------------------- scène
const Lieu: React.FC<{p: Plan; t: number; props: Record<string, unknown>}> = ({p, t, props}) => {
	if (p.lieu === "place") return <PlaceLutins t={t} {...(props as object)} />;
	if (p.lieu === "atelier") return <AtelierLutins t={t} {...(props as object)} />;
	if (p.lieu === "bureau") return <BureauPN t={t} {...(props as object)} />;
	if (p.lieu === "salon") return <SalonLeo t={t} {...(props as object)} />;
	return <ChambreMaire t={t} {...(props as object)} />;
};
const Scene: React.FC<{t: number}> = ({t: tv}) => {
	const pret = usePret4();
	const t = Math.min(tv, T_FIGE);
	let i = 0; for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j;
	const p = PLANS[i], fin = i + 1 < PLANS.length ? PLANS[i + 1].t : T_FIGE + 0.5, d = t - p.t, k = d / (fin - p.t);
	const O = LUTINS[p.lieu].O, w = (q: V3) => V(q[0] + O[0], q[1] + O[1], q[2] + O[2]);
	// caméra à la main (bruit lent)
	const hn = (g: number, am: number): V3 => [bruit(t * 0.9, g) * am, bruit(t * 1.1, g + 3) * am * 0.8, bruit(t * 0.8, g + 6) * am];
	const od = hn(1, 0.07), ov = hn(5, 0.1);
	const ad = (q: V3, o: V3): V3 => [q[0] + o[0], q[1] + o[1], q[2] + o[2]];
	const pv = p.cam ? p.cam(t) : p.vue;
	const vue: Vue4 = {de: w(ad(pv.de, od)), vers: w(ad(pv.vers, ov)), a: pv.a ? w(ad(pv.a, od)) : undefined, aVers: pv.aVers ? w(ad(pv.aVers, ov)) : undefined, fov: pv.fov, flou: pv.flou, penche: pv.penche};
	const kc = (p.kf ?? vif)(Math.min(1, k));
	const cam = cibleVue(vue, kc);
	const sujet = p.sujet === null ? null : p.sujet ? w(p.sujet) : cam;
	const ecl = {...ECL_LUTINS[p.lum], ...(p.ecl ?? {})};
	const ctx = {t, d, k, dur: fin - p.t};
	const props = p.lp ? p.lp(ctx) : {};
	return (<>
		<Cam4 v={vue} k={kc} t={t} />
		<Eclairage4 amb="jour" {...ecl} cible={(sujet ?? cam).toArray() as V3} sujets={sujet ? [sujet] : []} rayon={p.rayon ?? 3} flou={pv.flou ?? 0} net={sujet ?? cam} {...(getInputProps() as Partial<Eclairage4Props>)} />
		<group position={O}>
			<Lieu p={p} t={t} props={props} />
			{pret && <HumeurCtx.Provider value={humeurDe(t)}>{p.jeu(ctx)}</HumeurCtx.Provider>}
		</group>
	</>);
};

// ---------------------------------------------------------------- sous-titres
const AFF: [string[], string][] = [
	[["moins", "d'un", "mètre", "cinquante"], "moins d'1,50 m"],
	[["un", "mètre", "cinquante", "et", "un"], "1,51 m"], [["un", "mètre", "cinquante", "et", "demi"], "1,505 m"],
	[["un", "mètre", "cinquante-deux"], "1,52 m"], [["un", "mètre", "cinquante-cinq"], "1,55 m"], [["un", "mètre", "quarante-cinq"], "1,45 m"], [["un", "mètre", "quarante-neuf"], "1,49 m"],
	[["vingt-cinq"], "25"], [["vingt", "décembre"], "20 décembre"],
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
const COUL: [RegExp, string][] = [[/\d/, "#ffd93b"], [/lutin|Pouf|mars|rapetisser/i, "#ffd93b"], [/maire/i, "#ff9a8a"], [/papi/i, "#9ad0ff"], [/mamie/i, "#ffb0dc"], [/Biscotte/i, "#e8b878"]];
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
// ---------------------------------------------------------------- cartons jaunes et compteurs (haut de l'image)
type Carton = {t0: number; t1: number; l: string[]; y: number; fs: number; c?: string};
const CARTONS: Carton[] = [
	{t0: 0.3, t1: 3.95, l: ["MOINS D'1 M 50", "= LUTIN"], y: 250, fs: 112},
	{t0: M(10, "mars") - 0.1, t1: T_TRIB0, l: ["EN MARS"], y: 70, fs: 128, c: "#ff5a4a"},
	{t0: M(14, "un") + 0.3, t1: M(14, "La") - 0.05, l: ["1,51"], y: 330, fs: 250},
	{t0: M(14, "un", 0, 2) + 0.4, t1: L(15) - 0.05, l: ["1,505"], y: 330, fs: 250},
	{t0: M(15, "Le") + 0.55, t1: L(15, 1) + 0.2, l: ["−1 CM", "LE SOIR"], y: 270, fs: 168},
	{t0: M(16, "quarante-neuf") - 0.05, t1: T_POUF17 + 0.05, l: ["1,49"], y: 330, fs: 250},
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
/** Noir sec après la dernière phrase. */
const Voiles: React.FC<{t: number}> = ({t}) => t >= T_NOIR ? <AbsoluteFill style={{backgroundColor: "#000"}} /> : null;

const rendu = (t: number) => (
	<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
		<Scene t={t} />
	</ThreeCanvas>
);
export const Lutins: React.FC = () => {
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
			{/* sans musique (règle de la chaîne) : voix + bruitages seulement */}
			<Audio src={staticFile(`ep/${SLUG}/bruitages.mp3`)} />
			<Sequence from={Math.round(FIN * 30)} durationInFrames={DUREE_CARTON_FIN}>
				<CartonFin fond={`ep/${SLUG}/fond-carton.jpg`} partie={1} titre="Qui est dans le fauteuil ?" haut={170} tailleTitre={72} />
			</Sequence>
		</AbsoluteFill>
	);
};

/** Relecture : sans props, images 0…N-1 à 12 %, N…2N-1 à 50 %, 2N…3N-1 à 92 % de chaque plan ; `liste` = [[n° du plan, instant 0…1], …] ;
 * `pas` = une image tous les `pas` s ; `sansTexte` (image sans sous-titres, pour le fond du carton). */
export const N_RELECTURE_LUTINS = PLANS.length * 3;
export const PLANS_LUTINS = PLANS.map((p) => ({n: p.n, t: p.t}));
export const T_FIGE_LUTINS = T_FIGE;
const POS3 = [0.12, 0.5, 0.92];
export const RelectureLutins: React.FC<{pos?: number; liste?: [string, number][]; pas?: number; sansTexte?: boolean}> = ({pos, liste, pas, sansTexte}) => {
	const f = useCurrentFrame(), N = PLANS.length;
	let i = f % N, u = pos ?? POS3[Math.floor(f / N) % 3];
	if (liste) {const e = liste[Math.min(f, liste.length - 1)]; i = Math.max(0, PLANS.findIndex((q) => q.n === e[0])); u = e[1];}
	let t = 0;
	if (pas) {t = Math.min(f * pas, T_FIGE); i = 0; for (let j = 0; j < N; j++) if (t >= PLANS[j].t) i = j; u = (t - PLANS[i].t) / ((i + 1 < N ? PLANS[i + 1].t : T_FIGE + 0.5) - PLANS[i].t);}
	else {const a = PLANS[i].t, b = i + 1 < N ? PLANS[i + 1].t : T_FIGE + 0.5; t = a + (b - a) * u;}
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			{rendu(t)}
			{!sansTexte && <><Cartons f={Math.round(t * 30)} /><SousTitres f={Math.round(t * 30)} />
				<div style={{position: "absolute", top: 40, left: 40, fontSize: 90, fontFamily: "Outfit", fontWeight: 900, color: "#fff", WebkitTextStroke: "8px #000", paintOrder: "stroke fill"}}>{PLANS[i].n}<span style={{fontSize: 50}}> {Math.round(u * 100)}%</span></div></>}
		</AbsoluteFill>
	);
};
void POUF_VOL; void Sa; void ASSIS; void Enveloppe;
