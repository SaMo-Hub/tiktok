// « Le mur d'eau » partie 3 « 1526 » (v05-mur-eau-p3, chaîne ville-absurde, 18/12/2026) : fin de la série. Suite directe de MurEauP2.tsx
// (même décor LieuMurEau, même troupe TroupeVille, helpers copiés de la partie 2 pour ne rien changer à son rendu). ~96 s + carton.
// Plan de fabrication : episodes/v05-mur-eau-p3/plan-fabrication.md. Une seule horloge : la voix (lignes.json / mots.json / bouche.json).
// Sans musique : voix + bruitages (episodes/v05-mur-eau-p3/feuille.py → musique.json → outils/musique/compose.py → bruitages.mp3).
// Flashback de 1526 : même lieu SANS mur (`sansMur`), étalonné en sépia par CSS (`grade`) au-dessus du canevas 3D.
import React, {useMemo} from "react";
import {AbsoluteFill, Audio, Sequence, getInputProps, interpolate, spring, staticFile, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Angles4, Perso4Props, Tenue4, repereMain4, usePret4} from "./Perso4";
import {PersoVif4, Vif, propsVif} from "./PersoVif4";
import {Humeur, Partie, VIF, bruit, ressortT} from "./Anim4";
import {Cam4, V, V3, Vue4, cibleVue} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {Bulles, BullesVoix, ECL_MUR, LieuMurEau, Meduse, MUR, PropsMurEau, Raie, texCoeur} from "./LieuMurEau";
import {LEO, MAIRE, MERE_NINA, NINA, PAPI, figurantVille, pompier} from "./TroupeVille";
import {BOULANGER} from "./TroupeLutins";
import {Barbe, Cheche, CollierCoquillages, Coquillages, Homard, MechesLongues, TEMPS_VILLE} from "./AccessoiresVille";
import {matLumi, matUni} from "./Mat4";
import {toile} from "./Tex4";
import {pose} from "./Poses4";
import {CartonFin, DUREE_CARTON_FIN} from "./CartonFin";
import {BarriereChantier, Megaphone, SacSable, ValveNacree, VoitureAncienne} from "../../../../bibliotheque/three/objets/ObjetsVille";
import {Eclaboussure, GoutteChute} from "../../../../bibliotheque/three/effets/Eclaboussure";
import mots from "../../episodes/v05-mur-eau-p3/mots.json";
import bouches from "../../episodes/v05-mur-eau-p3/bouche.json";
import lignesVoix from "../../episodes/v05-mur-eau-p3/lignes.json";

const SLUG = "v05-mur-eau-p3";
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
const NL = LG.length - 1;                                 // dernière ligne (« Et en dessous, une date… »)
const T_FIGE = L(NL, 1) + 0.9;                            // le travelling continue 0,9 s après le dernier mot, puis image figée
const T_NOIR = T_FIGE + 0.5;
const FIN = T_NOIR + 0.4;
export const DUREE_MUREAU_P3 = Math.round((FIN + DUREE_CARTON_FIN / 30) * 30) / 30;
export {FIN as FIN_MUREAU_P3, T_FIGE as T_FIGE_P3};
const rad = THREE.MathUtils.degToRad;
const cl = THREE.MathUtils.clamp;
const k01 = (t: number, a: number, b: number) => cl((t - a) / (b - a), 0, 1);
const lis = (k: number) => k * k * (3 - 2 * k);
const mx = (a: number, b: number, s: number) => a + (b - a) * s;
const sin = Math.sin;
// ---------------------------------------------------------------- voix : énergie lissée par locuteur
const B = bouches as unknown as Record<string, string>;
const brut = (s: string, i: number) => (i >= 0 && i < s.length ? (s.charCodeAt(i) - 48) / 9 : 0);
const en = (qui: string, t: number) => {
	const s = B[qui]; if (!s) return 0;
	const i = Math.round(t * 30), m = (j: number) => Math.max(brut(s, j - 2), brut(s, j - 1), brut(s, j), brut(s, j + 1), brut(s, j + 2));
	return (m(i - 1) + 2 * m(i) + m(i + 1)) / 4;
};
const NINA_LIGNES = [7, 22];
const MERE_LIGNES = [1, 3, 5, 8];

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
const autoParties = (a?: Angles4): readonly Partie[] => {
	if (!a) return VIF.debout;
	const j = (x?: number | number[]) => (Array.isArray(x) ? Math.abs(x[0] ?? 0) + Math.abs(x[1] ?? 0) : Math.abs(x ?? 0));
	return j(a.jambeD) + j(a.jambeG) > 24 || Math.abs(a.racine?.[1] ?? 0) > 6 ? VIF.haut : VIF.debout;
};
type AcP = Omit<Perso4Props, "parle" | "nom"> & Vif & {nom: string; qui?: string};
/** Un personnage vivant ; `qui` = locuteur dont la voix anime la bouche (rien = bouche fermée). */
/** Humeur de la couche vivante, donnée par le plan (contexte) : joyeux, attentif, triste, nerveux, tendu. */
const HumeurCtx = React.createContext<Humeur>("calme");
/** Humeur de la couche vivante (par moments de l'histoire). */
const humeurDe = (t: number): Humeur => t < L(1) ? "tendu" : t < L(7) ? "attentif" : t < L(9) ? "triste" : t < L(12) ? "nerveux" : t < L(16) ? "triste" : t < L(20) ? "joyeux" : "calme";
type Cote = "brasD" | "brasG";
/** `tenus` : bras qui tiennent une main (la couche vivante ne les touche pas : elle décollerait les mains). */
type AcT = AcP & {tenus?: Cote[]};
/** Props de PersoVif4 d'un acteur (mêmes calculs que `Ac`), pour le rendu et pour l'IK des mains. */
const argsAc = ({qui, vif, humeur, parties, tenus, ...p}: AcT, hc: Humeur): Perso4Props & Vif => {
	const lev = (x?: number | number[]) => Math.abs(Array.isArray(x) ? x[0] ?? 0 : x ?? 0);
	const levee = !!p.a && (lev(p.a.brasD) > 50 || lev(p.a.brasG) > 50);
	let pa: readonly Partie[] = parties === VIF.assis ? (["cou", "taille", "epaules"] as Partie[]) : parties ?? (levee ? VIF.souffle : autoParties(p.a));
	if (tenus) pa = pa.filter((x) => !tenus.includes(x as Cote));
	return {ampl: 0.6, parties: pa, vif: Math.max(vif ?? 1.45, levee ? 1.0 : 1.3), humeur: humeur ?? hc, ...p, parle: qui ? en(qui, p.t) : 0} as Perso4Props & Vif;
};
/** Contrôle chiffré (props `controle`) : chaque acteur écrit sa racine et ses deux paumes (console.warn « CTRL … »), lues par outils/controle_mureau_p3.py. */
let CUR = "";
const Ac: React.FC<AcT> = (p) => {
	const hc = React.useContext(HumeurCtx);
	if ((getInputProps() as {controle?: boolean}).controle) {
		const q = (v: THREE.Vector3) => [+v.x.toFixed(3), +v.y.toFixed(3), +v.z.toFixed(3)];
		const pos = Array.isArray(p.pos) ? p.pos : [p.pos.x, p.pos.y, p.pos.z];
		console.warn("CTRL " + JSON.stringify({plan: CUR, t: +p.t.toFixed(3), nom: p.nom, pos, taille: p.taille ?? 1, G: q(palmeDe(p, 1)), D: q(palmeDe(p, -1))}));
	}
	return <PersoVif4 {...argsAc(p, hc)} />;
};
// ---------------------------------------------------------------- mains qui se rejoignent (IK à 2 segments, par image)
/** Position (repère du lieu) de la paume d'un acteur, avec la couche vivante : `cote` 1 = main gauche (brasG), -1 = droite (brasD). */
const palmeDe = (p: AcT, cote: 1 | -1): THREE.Vector3 => new THREE.Vector3().setFromMatrixPosition(repereMain4(propsVif(argsAc(p, humeurDe(p.t))), cote));
/** Oriente le bras `cote` de `f` (épaule [lever, écarter] + coude) pour que sa paume arrive sur `T` : Gauss-Newton sur 3 angles, mêmes
 *  matrices que le rendu. Renvoie `f` avec ce bras posé et exclu de la couche vivante. */
const tendre1 = (f: AcT, cote: 1 | -1, T: THREE.Vector3): AcT => {
	const cle: Cote = cote < 0 ? "brasD" : "brasG", a0 = ((f.a?.[cle] as number[] | undefined) ?? [90, 4, 8, 0, 0]);
	const mk = (q: number[]): AcT => ({...f, tenus: [...(f.tenus ?? []), cle], a: {...f.a, [cle]: [q[0], q[1], q[2], a0[3] ?? 0, a0[4] ?? 0, a0[5] ?? 0]} as Angles4});
	let q = [a0[0], a0[1], Math.max(a0[2] ?? 0, 10)];
	for (let it = 0; it < 14; it++) {
		const P = palmeDe(mk(q), cote), e = T.clone().sub(P);
		if (e.length() < 0.006) break;
		const J = [0, 1, 2].map((k) => {const q2 = q.slice(); q2[k] += 1.5; return palmeDe(mk(q2), cote).sub(P).multiplyScalar(1 / 1.5);});
		// (JᵀJ + λI) Δ = Jᵀe, 3×3
		const A = [0, 1, 2].map((r) => [0, 1, 2].map((c) => J[r].dot(J[c]) + (r === c ? 0.02 : 0))), b = J.map((j) => j.dot(e));
		const det = (m: number[][]) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
		const D = det(A), dl = [0, 1, 2].map((c) => det(A.map((row, r) => row.map((v, cc) => (cc === c ? b[r] : v)))) / D);
		q = q.map((v, k) => v + cl(dl[k], -25, 25)); q[2] = cl(q[2], 0, 115);
	}
	return mk(q);
};
/** IK répétée jusqu'à ce que la paume soit à moins de 0,02 de la cible (repereMain4 via palmeDe). */
const tendre = (f: AcT, cote: 1 | -1, T: THREE.Vector3): AcT => {
	let q = tendre1(f, cote, T);
	for (let i = 0; i < 3 && palmeDe(q, cote).distanceTo(T) > 0.02; i++) q = tendre1(q, cote, T);
	return q;
};
/** Deux acteurs qui se tiennent la main : `l` (meneur) a son bras `cl` fixe, `f` tend son bras `cf` jusqu'à la paume de `l`. */
const Couple: React.FC<{l: AcT; cl: 1 | -1; f: AcT; cf: 1 | -1}> = ({l, cl: c1, f, cf}) => {
	const lt: AcT = {...l, tenus: [...(l.tenus ?? []), c1 < 0 ? "brasD" : "brasG"]};
	const T = palmeDe(lt, c1), ft = tendre(f, cf, T);
	const dbg = !!(getInputProps() as {mainsDebug?: boolean}).mainsDebug;
	return <><Ac {...lt} /><Ac {...ft} />
		{dbg && <>{[[T, "#ff0000", 0.22], [palmeDe(ft, cf), "#00ff00", 0.12]].map(([q, c, r], i) => <mesh key={i} position={q as THREE.Vector3} renderOrder={50}><sphereGeometry args={[r as number, 10, 8]} /><meshBasicMaterial color={c as string} depthTest={false} toneMapped={false} /></mesh>)}</>}</>;
};
/** Deux personnages qui se joignent la main SUR la membrane (plan x = `x`) : la paume du meneur est calée sur le plan (repereMain4 via palmeDe, avec la couche vivante), l'autre racine est symétrique,
 *  chaque bras est enfoncé de moitié ; l'IK du second est repassée jusqu'à ce que les deux paumes soient à moins de 0,02. */
const CoupleMur: React.FC<{l: AcT; cl: 1 | -1; f: AcT; cf: 1 | -1; x?: number}> = ({l, cl: c1, f, cf, x = SX}) => {
	const cle = c1 < 0 ? "brasD" : "brasG", ab = ((l.a?.[cle] as number[] | undefined) ?? [90, 4, 8]);
	const lt0: AcT = {...l, a: {...l.a, [cle]: [ab[0], ab[1], ab[2] ?? 8, ab[3] ?? 0, ab[4] ?? 0]} as Angles4, tenus: [...(l.tenus ?? []), cle], ampl: 0.12, parties: ["cou"] as Partie[]};
	const P0 = lt0.pos as V3, p0 = palmeDe(lt0, c1);
	const lt: AcT = {...lt0, pos: [P0[0] + (x - p0.x), P0[1], P0[2]]};
	const T = palmeDe(lt, c1), F0 = f.pos as V3;
	let ft = tendre({...f, ampl: 0.12, parties: ["cou"] as Partie[], pos: [x - 0.94 * ((lt.pos as V3)[0] - x), F0[1], F0[2]]} as AcT, cf, T);
	for (let i = 0; i < 6; i++) {const q = palmeDe(ft, cf); if (q.distanceTo(T) < 0.015) break; const fp = ft.pos as V3; ft = tendre({...ft, pos: [fp[0] + (T.x - q.x), fp[1], fp[2]]} as AcT, cf, T);}
	if ((getInputProps() as {controle?: boolean}).controle) console.warn("DBG " + JSON.stringify({l: l.nom, res: +palmeDe(ft, cf).distanceTo(T).toFixed(3), lpx: +(lt.pos as V3)[0].toFixed(2), fpx: +(ft.pos as V3)[0].toFixed(2), T: [T.x, T.y, T.z].map((v) => +v.toFixed(2)), fa: ft.a?.[cf < 0 ? "brasD" : "brasG"], la: lt.a?.[cle]}));
	return <><Ac {...lt} /><Ac {...ft} /></>;
};
const MAINS: Angles4 = {brasD: [4, 6, 12, 0, 4], brasG: [4, 6, 12, 0, 4]};
// ---------------------------------------------------------------- v6 : l'eau fait flotter davantage
const hh = React.createElement;
const NINA_V: Tenue4 = {...NINA, flotte: 1.2, jupeFlotte: 2.3, extraTete: hh(React.Fragment, null, hh(Coquillages), hh(MechesLongues, {c: "#23a29a", c2: "#7ae0d4", flotte: 1.3}))};
/** Gros plans de nuit : cheveux presque immobiles (les yeux restent visibles). */
const NINA_GP: Tenue4 = {...NINA_V, flotte: 0.3, extraTete: hh(React.Fragment, null, hh(Coquillages), hh(MechesLongues, {c: "#23a29a", c2: "#7ae0d4", flotte: 0.25}))};
const MERE_V: Tenue4 = {...MERE_NINA, flotte: 1.0};
const eau = (T: Tenue4): Tenue4 => ({...T, flotte: (T.flotte ?? 0) * 2.2 + 0.25});


// ---------------------------------------------------------------- lieux et repères (la place du village : le mur y a avancé, p2)
const CZ = MUR.cachette.z;                                // -162 : la cachette
const LZ = -160.8;
const HD = 4.7;
const LPX = -41.7, NPX = -38.3;                           // Léo et Nina à égale distance de la paroi (x = -40), un bras enfoncé de moitié chacun
const SX = -40;                                           // front du mur sur la place
const PLACE_Z = 8;
const FACE_AUBE = {c: "#ffe6d0", i: 4.2, az: 0, el: 8};
const AUBE: Partial<Eclairage4Props> = {soleil: {c: "#ff9a4a", i: 5.2, dir: [-18, 7, 12]}, face: FACE_AUBE, hemi: ["#a8b8e8", "#c8906a", 1.3]};
const AUBE_V: Partial<Eclairage4Props> = {soleil: {c: "#ff9a4a", i: 4.6, dir: [-18, 7, 12]}, face: {c: "#fff0e0", i: 5.5, az: 0, el: 8}, hemi: ["#a8b8e8", "#c8906a", 1.3]};
const CIEL_HAUT: Partial<Eclairage4Props> = {soleil: {c: "#fff0d8", i: 5.4, dir: [-18, 10, 12]}};
const MATIN: Partial<Eclairage4Props> = {soleil: {c: "#ffd8a0", i: 4.8, dir: [-14, 14, 10]}, face: {c: "#fff0e0", i: 5, az: 0, el: 8}, hemi: ["#b0c4f0", "#d8a878", 1.4]};
const SEPIA_E: Partial<Eclairage4Props> = {soleil: {c: "#ffcf90", i: 5.0, dir: [-10, 13, 8]}, face: {c: "#fff0dc", i: 5.2, az: 0, el: 8}, hemi: ["#d8c4a0", "#c8a070", 1.5]};
const PL = {lum: "sable" as const, ecl: AUBE, lieu: {panneau: false} as Partial<PropsMurEau>};
const FL = {lum: "sable" as const, ecl: SEPIA_E, lieu: {panneau: false, sansMur: true, sansCoeur: true, poissons: false} as Partial<PropsMurEau>};

// ---------------------------------------------------------------- tenues
const LEO_AIR: Tenue4 = {...LEO, flotte: 0.12};
/** Anaïs (1526) : variante de Nina, cheveux bleu nuit, robe nacre, coquillages. Martin : variante de Léo, châtain clair, tunique de lin écrue, chèche au cou, rien de moderne. */
const ANAIS: Tenue4 = {...NINA, cheveux: "#1a3c6a", cheveux2: "#3f6cb0", iris: "#3a8ad0", flotte: 1.0, jupeFlotte: 1.8,
	habit: {type: "mesure", modele: "ninaRobe", c1: "#efe3cf", poignet: "#c9b894"}, jupe: "#efe3cf", extraBuste: hh(CollierCoquillages),
	extraTete: hh(React.Fragment, null, hh(Coquillages), hh(MechesLongues, {c: "#1a3c6a", c2: "#3f6cb0", flotte: 1.1}))};
const MARTIN: Tenue4 = {...LEO, cheveux: "#b88c58", cheveux2: "#d0a870", flotte: 0, habit: {type: "tunique", c1: "#e9dec4", chemise: "#f2c9a4", pantalon: "#8c7552", graine: 3}, echarpe: "#efe6d0", extraBuste: undefined};
/** Pendentif de papi (cordon du plan 16 de la p2 + demi-coquillage « M ») : `k` 0…1 = sorti de la chemise. */
const PendentifPapi: React.FC<{k: number}> = ({k}) => {
	const m = matUni("#4a3220", 0.9);
	return <group>
		<mesh material={m} position={[0, 1.92, 0.12]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.5, 0.025, 6, 24]} /></mesh>
		<mesh material={m} position={[0.0, 1.62 - 0.1 * k, 0.78]} rotation={[0.05, 0, 0]} scale={[1, 0.8 + 0.2 * k, 1]}><cylinderGeometry args={[0.022, 0.022, 0.6, 5]} /></mesh>
		<group position={[0, 1.28 + 0.1 * (1 - k), 0.92 - 0.2 * (1 - k)]} rotation={[0.1, 0, 0]} scale={0.001 + 1.0 * k}><ValveNacree lettre="M" bas /></group>
	</group>;
};
const papiColl = (k: number): Tenue4 => ({...PAPI, extraBuste: hh(PendentifPapi, {k})});
/** Le maire trempé : cheveux plaqués. Mégaphone en main droite (tenue `MAIRE_MEGA`). */
const MAIRE_MEGA: Tenue4 & {objetG?: React.ReactNode} = {...MAIRE, objetG: hh("group", {position: [0, 1.25, 0.05]}, hh(Megaphone, {long: 1.5}))};
const OUVRIER = (g: number): Tenue4 => {const f = figurantVille(g, "sable", {genre: "garcon"}) as Tenue4 & {habit: {c1?: string}}; return {...f, habit: {...f.habit, c1: "#e8761a"}} as Tenue4;};

// ---------------------------------------------------------------- voix : bulles qui sortent de la bouche
const ParoleBulles: React.FC<{t: number; bouche: V3; lignes: number[]; dir?: V3}> = ({t, bouche, lignes, dir}) => <>
	{lignes.map((i) => t > LG[i].debut - 0.2 && t < LG[i].fin + 2.2 ? <BullesVoix key={i} de={bouche} dir={dir ?? [-0.8, -0.12, 0.7]} t={t} t0={LG[i].debut} t1={LG[i].fin} taux={11} vit={1.1} vie={1.4} leve={0.12} taille={0.065} /> : null)}
</>;
const ParoleNina: React.FC<{t: number; bouche: V3; dir?: V3}> = ({t, bouche, dir}) => <ParoleBulles t={t} bouche={bouche} lignes={NINA_LIGNES} dir={dir} />;
/** Gouttes d'eau qui tombent d'une tête mouillée (Nina ou Léo dans l'air) : `p` = centre de la tête, `k` 0…1 = quantité. */
const Gouttes: React.FC<{p: V3; t: number; n?: number; k?: number; r?: number}> = ({p, t, n = 14, k = 1, r = 0.9}) => {
	const im = useMemo(() => {const m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshStandardMaterial({color: "#c8ecff", roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.85, emissive: "#6aa8c8", emissiveIntensity: 0.25}), n); m.frustumCulled = false; return m;}, [n]);
	const o = new THREE.Object3D();
	for (let i = 0; i < n; i++) {
		const g = i * 2.399 + 1.3, u = (t * (0.7 + (i % 5) * 0.09) + (i * 0.37) % 1) % 1, h = p[1] + 0.3 - u * u * 4.4;
		const on = i < n * k && h > 0.05;
		o.position.set(p[0] + Math.sin(g) * r * (0.6 + 0.4 * u), h, p[2] + Math.cos(g * 1.7) * r * 0.8);
		o.scale.set(on ? 0.05 : 0, on ? 0.085 : 0, on ? 0.05 : 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
	}
	im.instanceMatrix.needsUpdate = true;
	return <primitive object={im} />;
};

// ---------------------------------------------------------------- bornes de plan et accessoires (copiés de la p2)

/** Surface du mur autour des doigts (lumineuse, qui ondule) : deux feuilles minces de part et d'autre de x = 0 ; `k` 0…1 = la surface
 *  frémit puis se creuse vers les doigts (`dir` : -1 vers Léo, +1 vers Nina). Posée en (0, y, z), vue de profil. */
const Membrane: React.FC<{p: V3; t: number; k: number}> = ({p, t, k}) => {
	const mats = useMemo(() => [-1, 1].map((dir) => new THREE.ShaderMaterial({
		transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false,
		uniforms: {uT: {value: 0}, uK: {value: 0}, uDir: {value: dir}, uC: {value: new THREE.Color(dir < 0 ? "#ffd8a0" : "#9adcff")}},
		vertexShader: `uniform float uT; uniform float uK; uniform float uDir; varying vec2 vP;
			void main() {vec3 q = position; float r = length(q.xy); vP = q.xy;
				float cr = 0.03 * sin(r * 15.0 - uT * 7.0) * exp(-r * 0.8) * (0.5 + uK);
				float dim = uK * uK * 0.5 * exp(-r * r * 2.4);
				q.z += uDir * (cr + dim);
				gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.0);}`,
		fragmentShader: `uniform float uT; uniform float uK; uniform vec3 uC; varying vec2 vP;
			void main() {float r = length(vP); float ring = 0.5 + 0.5 * sin(r * 15.0 - uT * 7.0);
				float a = smoothstep(2.1, 0.4, r) * (0.09 + 0.3 * ring * ring) + 0.55 * exp(-r * r * 3.2) * (0.2 + uK);
				vec3 c = mix(uC, vec3(1.0), ring * 0.5 + 0.3 * exp(-r * r * 4.0));
				gl_FragColor = vec4(c * a, a);}`,
	})), []);
	mats.forEach((m) => {m.uniforms.uT.value = t; m.uniforms.uK.value = k;});
	return <group position={p} rotation={[0, Math.PI / 2, 0]}>
		<mesh position={[0, 0, -0.015]} material={mats[0]}><planeGeometry args={[4.6, 3.8, 72, 56]} /></mesh>
		<mesh position={[0, 0, 0.015]} material={mats[1]}><planeGeometry args={[4.6, 3.8, 72, 56]} /></mesh>
	</group>;
};
/** Lumières des deux mains : lanterne chaude côté sable, méduses bleues côté eau. */
const LumieresMains: React.FC<{i?: number}> = ({i = 9}) => <>
	<pointLight color="#ffb060" intensity={i} distance={8} decay={2} position={[-0.8, 3.7, -161.6]} />
	<pointLight color="#6ad8ff" intensity={i} distance={8} decay={2} position={[0.8, 3.7, -161.6]} />
</>;
// ---------------------------------------------------------------- types de plan
type Ctx = {t: number; d: number; k: number; dur: number};
type Plan = {
	n: string; t: number; vue: Vue; lum?: keyof typeof ECL_MUR; lieu?: Partial<PropsMurEau> | ((t: number) => Partial<PropsMurEau>);
	sujet?: V3 | null; rayon?: number; ecl?: Partial<Eclairage4Props>; jeu: (c: Ctx) => React.ReactNode;
	kf?: (k: number) => number; st?: number; chocs?: number[];
};
// ---------------------------------------------------------------- v6 : un geste par réplique, des réactions, des gags
type Br = Angles4["brasG"];
const imp = (t: number, t0: number, f = 3.4, z = 0.38) => ressortT(t - t0, f, z);
const mixA = (r: number[], c: number[], k: number) => r.map((v, i) => v + ((c[i] ?? 0) - v) * k) as unknown as Br;
const REST_B = [8, 8, 14, 0, 4];
/** Nina qui parle (ligne i) : anticipation (0,12 s), tête penchée, buste vers le mur avec dépassement, une main qui accompagne, tenue qui vibre. */
const parleNina = (t: number, i: number, main: "mur" | "poitrine" | "bouche" | "ouverte" = "mur"): Angles4 => {
	const l = LG[i], p = imp(t, l.debut - 0.12) * (1 - lis(k01(t, l.fin + 0.1, l.fin + 0.7)));
	const v = (Math.sin(t * 17 + i) + Math.sin(t * 29)) * 0.5 * p;
	const a: Angles4 = {cou: [-2 * p, 5 * sin(t * 2.3 + i) * p, 5 * p + v], taille: [1.5 * p, 0, -2 * p + v * 0.5]};
	if (main === "poitrine") a.brasG = mixA(REST_B, [14 + 2 * v, -22, 80, 10, 10], p);
	if (main === "bouche") a.brasG = mixA(REST_B, [16, -14, 60, 0, 0], p); if (main === "bouche") a.brasD = mixA(REST_B, [72, 34, 118 + 4 * v, 0, 0], p);
	if (main === "mur") a.brasD = mixA(REST_B, [70 + 4 * v, 10, 40, 0, 0], p);
	if (main === "ouverte") {a.brasG = mixA(REST_B, [14, 38, 26 + 3 * v, 0, 0], p); a.brasD = mixA(REST_B, [14, 38, 26 - 3 * v, 0, 0], p);}
	return a;
};
/** Nina se rapproche du mur (x) pendant sa réplique. */
const nx = (t: number, i: number) => -0.15 * imp(t, LG[i].debut - 0.12, 3, 0.4) * (1 - lis(k01(t, LG[i].fin + 0.1, LG[i].fin + 0.7)));
/** Sursaut (spring) : buste en arrière, bras qui se lèvent, tête rejetée. */
const sursaut = (t: number, t0: number, force = 1, bras = true): Angles4 => {
	const e = imp(t, t0, 4.2, 0.3) * (1 - lis(k01(t, t0 + 0.8, t0 + 1.5))) * force;
	return {taille: [-10 * e, 0, 4 * e], cou: [-8 * e, 0, 0], racine: [0, -5 * e, 0], ...(bras ? {brasD: mixA(REST_B, [28, 38, 48, 0, 0], e), brasG: mixA(REST_B, [26, 40, 52, 0, 0], e)} : {})};
};
/** Léo hausse les épaules (bras écartés, épaules qui montent, tête de côté). */
const hausse = (t: number, t0: number): Angles4 => {
	const e = imp(t, t0, 3.6, 0.35) * (1 - lis(k01(t, t0 + 0.9, t0 + 1.6)));
	return {epaules: [0, 0.3 * e], brasD: mixA(REST_B, [22, 28, 58, 0, 0], e), brasG: mixA(REST_B, [22, 28, 58, 0, 0], e), cou: [0, 0, 11 * e]};
};
/** Au sol : la bande mouillée devant le mur et, un mètre à l'intérieur, la rangée de bornes blanches de l'ancienne limite. */
const TraceLimite: React.FC = () => <group>
	<mesh material={matUni("#2e2012", 1)} position={[SX - 1.0, 0.12, 0]} receiveShadow><boxGeometry args={[0.32, 0.05, 90]} /></mesh>
	<mesh material={matUni("#8a6a44", 1)} position={[SX - 0.5, 0.09, 0]} receiveShadow><boxGeometry args={[0.7, 0.04, 90]} /></mesh>
</group>;
/** Jarres, fruits et un étal qui flottent dans le mur avancé (le marché avalé). */
const AvaleDuMarche: React.FC<{t: number}> = ({t}) => <group>
	{Array.from({length: 16}, (_, i) => {
		const g = i * 2.399, y = 1.6 + (i * 1.37) % 7 + 0.35 * sin(t * 0.9 + g), x = SX + 3 + (i * 3.1) % 14, z = -8 + (i * 5.3) % 34;
		return i % 3 === 0
			? <mesh key={i} material={matUni(["#b8643a", "#a85a30", "#c87a4a"][i % 3], 0.8)} position={[x, y, z]} rotation={[0.4 * sin(t * 0.5 + g), g, 0.3 * sin(t * 0.7 + g)]} castShadow><cylinderGeometry args={[0.45, 0.3, 1.1, 10]} /></mesh>
			: <mesh key={i} material={matUni(["#e8a030", "#c83a2a", "#e8d040", "#7aa83a"][i % 4], 0.6)} position={[x, y, z]} castShadow><sphereGeometry args={[0.24, 10, 8]} /></mesh>;
	})}
	<group position={[SX + 7, 4.6 + 0.3 * sin(t * 0.6), 13]} rotation={[0.35, 0.8, 0.5 + 0.06 * sin(t * 0.8)]}>
		<mesh material={matUni("#7a5634", 0.9)} position={[0, 1.0, 0]}><boxGeometry args={[3.4, 0.2, 1.6]} /></mesh>
		{[[-1.5, -0.7], [1.5, -0.7], [-1.5, 0.7], [1.5, 0.7]].map(([a, b], k) => <mesh key={k} material={matUni("#6a4428", 0.9)} position={[a, 1.4, b]}><boxGeometry args={[0.12, 2.8, 0.12]} /></mesh>)}
		<mesh material={matUni("#c83a2a", 0.8)} position={[0, 2.85, 0]} rotation={[0.12, 0, 0]}><boxGeometry args={[3.8, 0.05, 2.2]} /></mesh>
	</group>
	<Raie p={[SX + 12, 9 + sin(t * 0.4), 4 - t * 0.5]} t={t} s={0.9} ry={Math.PI / 2} />
	{Array.from({length: 14}, (_, i) => {const z = -20 + ((i * 7.3 + t * (1.4 + (i % 3) * 0.4)) % 52), y = 3 + (i * 2.1) % 9 + 0.4 * sin(t * 2 + i), x = SX + 2.5 + (i * 1.7) % 10;
		return <group key={"p" + i} position={[x, y, z]} rotation={[0, 0, 0]}><mesh material={matUni(["#ffb03a", "#ff6a4a", "#f2e04a", "#5ad0e8"][i % 4], 0.5)} scale={[0.25, 0.28, 0.7]}><sphereGeometry args={[1, 10, 8]} /></mesh><mesh material={matUni("#ffffff", 0.6)} position={[0, 0, -0.8]} rotation={[Math.PI / 2, 0, 0]} scale={[0.25, 0.4, 0.04]}><coneGeometry args={[1, 1, 4]} /></mesh></group>;})}
</group>;
const FIG_SABLE = Array.from({length: 14}, (_, i) => figurantVille(31 + i * 3, "sable"));
/** Habitants de la place (x -52…-44, z -16…3) ; `tourne(i)` = lacet de chacun (degrés), `mar` = marche vers leur place depuis (x, z). */
const versLeo = (x: number, z: number) => Math.atan2(LPX - x, PLACE_Z - z) * 180 / Math.PI;
const MAIRE_P: V3 = [-47.5, 0, 5.5];
// ---------------------------------------------------------------- la fissure tout en haut du mur
const FISS_N = 70;
/** Fissure blanche et lumineuse dans la paroi (vue du côté sable, à x = -0,12) : marche aléatoire en zigzag depuis le centre, `k` 0…1 = longueur révélée. */
const Fissure: React.FC<{p: V3; k: number; t: number; echelle?: number; fin?: number}> = ({p, k, t, echelle = 1, fin = 1}) => {
	const geo = useMemo(() => {
		const r = (() => {let s = 77; return () => (s = (s * 16807) % 2147483647) / 2147483647;})();
		const pos: number[] = [], ap: number[] = [], idx: number[] = [];
		const branche = (z0: number, y0: number, dir: number, long: number, larg0: number, n: number) => {
			const larg = larg0 * fin;
			let z = z0, y = y0, base = pos.length / 3;
			for (let i = 0; i <= n; i++) {
				const u = i / n, w = larg * (1 - u * 0.85);
				pos.push(-z, y + w, 0, -z, y - w, 0); ap.push(u, u);
				const a = Math.atan2(0.5, 1) * (r() < 0.5 ? 1 : -1) * (0.4 + r());
				z += dir * (long / n) * Math.cos(a); y += (long / n) * Math.sin(a) * 1.2 * (i % 2 ? -1 : 1) + (r() - 0.5) * 0.4;
				if (i < n) idx.push(base + i * 2, base + i * 2 + 1, base + i * 2 + 2, base + i * 2 + 1, base + i * 2 + 3, base + i * 2 + 2);
			}
		};
		branche(0, 0, 1, 34, 1.3, FISS_N); branche(0, 0, -1, 30, 1.3, FISS_N);
		branche(8, 0.4, 1, 10, 0.6, 24); branche(-9, -0.5, -1, 9, 0.6, 24); branche(14, -0.6, 1, 8, 0.5, 20);
		const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("aU", new THREE.Float32BufferAttribute(ap, 1)); g.setIndex(idx);
		return g;
	}, [fin]);
	const m = useMemo(() => new THREE.ShaderMaterial({transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false, fog: false,
		uniforms: {uK: {value: 0}, uT: {value: 0}},
		vertexShader: `attribute float aU; varying float vU; void main() {vU = aU; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);}`,
		fragmentShader: `uniform float uK; uniform float uT; varying float vU; void main() {float a = smoothstep(uK, uK - 0.12, vU); vec3 c = mix(vec3(0.55, 0.85, 1.0), vec3(1.0), 0.6 + 0.4 * sin(uT * 9.0 + vU * 20.0)); gl_FragColor = vec4(c * 2.2 * a, a);}`}), []);
	m.uniforms.uK.value = k * 1.1; m.uniforms.uT.value = t;
	return <group position={p} rotation={[0, Math.PI / 2, 0]} scale={echelle}>
		<mesh geometry={geo} material={m} renderOrder={12} />
		<mesh geometry={geo} material={m} renderOrder={12} scale={[1, 1 + 1.4 * fin, 1]} />
	</group>;
};
/** Goutte géante qui se détache de la fissure : sphère d'eau translucide, `age` en secondes depuis son décrochage. */

// ---------------------------------------------------------------- le mur d'eau : feuille de la place, qui peut monter, s'ouvrir en arche
const MUR3_V = `varying vec3 vW; void main() {vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;}`;
const MUR3_F = `varying vec3 vW; uniform float uT; uniform float uA; uniform float uFond; uniform float uTop; uniform float uArc; uniform float uZc;
void main() {
	float y = vW.y, h = clamp(y / 90.0, 0.0, 1.0);
	if (y > uTop) discard;
	float R = max(3.0 * uArc, 0.001), Hh = 10.0 * uArc, dz = abs(vW.z - uZc), d = 1000.0;
	if (uArc > 0.001) {d = (y < Hh - R) ? dz - R : length(vec2(dz, y - (Hh - R))) - R; if (d < 0.0) discard;}
	vec3 deep = mix(vec3(0.03, 0.30, 0.45), vec3(0.01, 0.14, 0.34), h);
	float r1 = sin(vW.z * 0.9 + uT * 0.9 + y * 0.18) * 0.5 + 0.5, r2 = sin(vW.z * 2.3 - uT * 1.4 + y * 0.6) * 0.5 + 0.5;
	float caus = pow(r1 * r2, 3.0), glint = pow(sin(vW.z * 1.7 + y * 0.9 - uT * 2.1) * 0.5 + 0.5, 18.0);
	vec3 col = deep + vec3(0.25, 0.6, 0.65) * caus * 0.55 + vec3(1.0, 0.9, 0.7) * glint * 0.35;
	float men = 1.0 - smoothstep(0.0, 0.8 + 0.2 * sin(vW.z * 3.0 + uT * 3.0), y);
	col = mix(col, vec3(0.9, 0.99, 1.0), men);
	float a = uFond > 0.5 ? 0.97 : uA * (0.9 + 0.2 * caus);
	if (uFond > 0.5) col = vec3(0.01, 0.07, 0.17) + deep * 0.16 + vec3(0.1, 0.3, 0.4) * pow(r1, 6.0) * 0.12 * (1.0 - h);
	float rim = uArc > 0.001 ? smoothstep(1.4, 0.0, d) : 0.0;
	col = mix(col, vec3(0.8, 1.0, 1.0), rim * 0.9) + vec3(0.5, 0.8, 0.9) * rim * (0.4 + 0.3 * sin(vW.z * 5.0 + uT * 4.0 + y));
	float top = uTop < 1000.0 ? smoothstep(uTop - 2.2, uTop, y) : 0.0;
	col = mix(col, vec3(1.0), top * 0.92);
	gl_FragColor = vec4(col, max(max(mix(a, 0.97, men), rim), top));
}`;
/** Feuille du mur à x = `x` (fond d'eau profonde opaque 22 derrière) : `top` = hauteur de l'eau qui monte (1e9 = tout), `arc` 0…1 = arche ouverte (6 × 10 à 1), centrée en z = `zc`. */
const Mur3: React.FC<{t: number; x?: number; leger?: boolean; top?: number; arc?: number; zc?: number}> = ({t, x = SX, leger, top = 1e9, arc = 0, zc = PLACE_Z}) => {
	const ms = useMemo(() => [0, 1].map((f) => new THREE.ShaderMaterial({transparent: f === 0, depthWrite: f === 1, side: THREE.DoubleSide, fog: false, uniforms: {uT: {value: 0}, uA: {value: 0.4}, uFond: {value: f}, uTop: {value: 1e9}, uArc: {value: 0}, uZc: {value: PLACE_Z}}, vertexShader: MUR3_V, fragmentShader: MUR3_F})), []);
	ms.forEach((m) => {m.uniforms.uT.value = t; m.uniforms.uA.value = leger ? 0.22 : 0.34; m.uniforms.uTop.value = top; m.uniforms.uArc.value = arc; m.uniforms.uZc.value = zc;});
	return <group>
		<mesh material={ms[1]} position={[x + 22, 260, 0]} rotation={[0, Math.PI / 2, 0]} renderOrder={6}><planeGeometry args={[900, 520]} /></mesh>
		<mesh material={ms[0]} position={[x, 260, 0]} rotation={[0, Math.PI / 2, 0]} renderOrder={9}><planeGeometry args={[900, 520]} /></mesh>
	</group>;
};
/** Ce qu'on voit à travers l'arche : le sol de la ville d'eau au même niveau que celui de la place, maisons de corail, méduses-lampadaires, voile bleu. */
const VilleEauDerriere: React.FC<{t: number; k: number}> = ({t, k}) => {
	const M = ["#e88a70", "#6ac0b8", "#e8b0a0", "#7aa8d8"];
	return <group>
		<mesh material={matUni("#78aeb0", 0.9)} position={[SX + 12, 0.085, PLACE_Z]} receiveShadow><boxGeometry args={[24, 0.05, 44]} /></mesh>
		{[[SX + 13, -9], [SX + 15, 4], [SX + 14, 21], [SX + 12, 29], [SX + 16, -2]].map(([x, z], i) => <group key={i} position={[x, 0, z]}>
			<mesh material={matUni(M[i % 4], 0.8)} position={[0, 3.6, 0]} castShadow><boxGeometry args={[5.4, 7.2, 5.4]} /></mesh>
			<mesh material={matUni("#d86a58", 0.8)} position={[0, 7.4, 0]}><boxGeometry args={[6, 0.5, 6]} /></mesh>
			<mesh material={matLumi("#aef0ff", 1.2)} position={[-2.75, 4.3, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.7, 0.7, 0.1, 16]} /></mesh>
		</group>)}
		{[[SX + 5, 8, PLACE_Z - 5], [SX + 7, 7, PLACE_Z + 6], [SX + 9, 8.5, PLACE_Z + 1]].map(([x, y, z], i) => <Meduse key={i} p={[x, y, z]} t={t} c={i % 2 ? "#ff7ad8" : "#6af0ff"} i={14 * k} s={1.1} g={i * 1.7} />)}
		<pointLight color="#8ae8ff" intensity={60 * k} distance={26} decay={2} position={[SX + 5, 6, PLACE_Z]} />
		<mesh position={[SX + 15, 260, 0]} rotation={[0, Math.PI / 2, 0]} renderOrder={7}><planeGeometry args={[900, 520]} /><meshBasicMaterial color="#2a8aa8" transparent opacity={0.34} depthWrite={false} fog={false} /></mesh>
	</group>;
};
/** Lumière d'aube qui traverse l'eau : caustiques mouvantes sur le sable devant l'arche + rayons obliques. `k` 0…1. */
const LumiereArche: React.FC<{t: number; k: number}> = ({t, k}) => {
	const m = useMemo(() => new THREE.ShaderMaterial({transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false, uniforms: {uT: {value: 0}, uK: {value: 0}},
		vertexShader: `varying vec2 vU; varying vec3 vW; void main() {vU = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;}`,
		fragmentShader: `varying vec2 vU; varying vec3 vW; uniform float uT; uniform float uK; void main() {float a = sin(vW.z * 1.3 + uT * 1.1 + sin(vW.x * 0.9 + uT)) * 0.5 + 0.5, b = sin(vW.x * 2.1 - uT * 1.6 + vW.z * 0.7) * 0.5 + 0.5;
			float c = pow(a * b, 3.0) * 1.6; float f = smoothstep(0.0, 0.25, vU.x) * smoothstep(1.0, 0.45, vU.x) * smoothstep(0.0, 0.2, vU.y) * smoothstep(1.0, 0.8, vU.y);
			gl_FragColor = vec4(vec3(0.7, 0.95, 1.0) * c * f * uK, c * f * uK * 0.5);}`}), []);
	const r = useMemo(() => new THREE.ShaderMaterial({transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false, fog: false, uniforms: {uT: {value: 0}, uK: {value: 0}},
		vertexShader: `varying vec2 vU; void main() {vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);}`,
		fragmentShader: `varying vec2 vU; uniform float uT; uniform float uK; void main() {float f = smoothstep(0.0, 0.3, vU.y) * smoothstep(1.0, 0.5, vU.y) * smoothstep(0.0, 0.3, vU.x) * smoothstep(1.0, 0.7, vU.x); gl_FragColor = vec4(vec3(1.0, 0.92, 0.7) * f * uK * (0.12 + 0.05 * sin(uT * 2.0 + vU.y * 5.0)), 1.0);}`}), []);
	m.uniforms.uT.value = t; m.uniforms.uK.value = k; r.uniforms.uT.value = t; r.uniforms.uK.value = k;
	return <group>
		<mesh material={m} position={[SX - 6.5, 0.16, PLACE_Z]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={14}><planeGeometry args={[13, 22]} /></mesh>
		{[-3.2, -1.2, 0.8, 2.8].map((dz, i) => <mesh key={i} material={r} position={[SX - 3.5 - i * 0.4, 5.2, PLACE_Z + dz]} rotation={[0, Math.PI / 2, rad(-38)]} renderOrder={15}><planeGeometry args={[1.8, 14]} /></mesh>)}
	</group>;
};
/** Poissons qui traversent le ciel d'eau au-dessus de l'arche (devant la paroi, côté eau). */
const PoissonsArche: React.FC<{t: number; x0?: number; y0?: number; z0?: number; n?: number; ech?: number}> = ({t, x0 = SX + 1.2, y0 = 11.5, z0 = -8, n = 9, ech = 1}) => <group>
	{Array.from({length: n}, (_, i) => {const z = z0 + ((i * 6.7 * ech + t * (2.2 + (i % 3) * 0.5) * ech) % (40 * ech)), y = y0 + ((i * 1.7) % 6) * ech + 0.4 * sin(t * 2 + i), x = x0 + (i % 4) * 1.1;
		return <group key={i} position={[x, y, z]}><mesh material={matUni(["#ffb03a", "#ff6a4a", "#f2e04a", "#5ad0e8"][i % 4], 0.5)} scale={[0.3, 0.34, 0.85]}><sphereGeometry args={[1, 10, 8]} /></mesh>
			<mesh material={matUni("#ffffff", 0.6)} position={[0, 0, -0.95]} rotation={[Math.PI / 2, 0, 0]} scale={[0.3, 0.5, 0.05]}><coneGeometry args={[1, 1, 4]} /></mesh></group>;})}
</group>;

// ---------------------------------------------------------------- la foule de la place (têtes levées, réactions)
type Gens = {x: number; z: number; f: number};
const FOULE: [number, number, number][] = [[-45.5, -2, 0], [-48, -5, 1], [-50.5, -1, 2], [-46.5, -8.5, 3], [-49.5, -10.5, 4], [-44.5, -11.5, 5], [-52, -6, 6], [-47.5, -13.5, 7], [-51.5, 2, 8], [-46, 2.5, 9]];
const Foule: React.FC<{t: number; lacet: (i: number, x: number, z: number) => number; sans?: number[]; geste?: (i: number) => Angles4; expr?: (i: number) => string; regard?: [number, number]}> = ({t, lacet, sans = [], geste, expr, regard}) => <>
	{FOULE.map(([x, z, f], i) => sans.includes(i) ? null : <Ac key={i} nom={"Foule" + i} t={t} {...FIG_SABLE[f]} pos={[x, 0, z]} lacet={lacet(i, x, z)} a={{brasD: [10 + 4 * sin(t * 1.1 + i), 8], brasG: [12, 8], ...(geste?.(i) ?? {})}} expr={(expr?.(i) ?? (i % 3 === 0 ? "surpris" : i % 3 === 1 ? "peur" : "choque")) as never} regard={regard} vif={1.0} />)}
</>;
/** Habitants de l'eau derrière la paroi (x > -40), face au mur. */
const FIG_EAU = Array.from({length: 10}, (_, i) => eau(figurantVille(61 + i * 4, "eau", i % 3 === 0 ? {genre: "fille"} : {})));
const EAU_POS: [number, number][] = [[-37.2, 3], [-36.5, 6], [-36.4, 14.8], [-36.2, 18.2], [-34.5, 1.5], [-34, 10], [-33.8, 16.5], [-35.2, -3], [-33, 6], [-32.5, 22]];
const FouleEau: React.FC<{t: number; sans?: number[]; expr?: string; haut?: number; lacet?: (i: number) => number}> = ({t, sans = [], expr = "surpris", haut = 0, lacet}) => <>
	{EAU_POS.map(([x, z], i) => sans.includes(i) ? null : <Ac key={i} nom={"FEau" + i} t={t} {...FIG_EAU[i]} pos={[x, 0.15 + 0.12 * sin(t * 1.3 + i), z]} lacet={lacet ? lacet(i) : -90 + 12 * sin(i * 2.3)} a={{brasD: [10, 8], brasG: [12, 8], cou: [-haut * 24, 0, 0]}} expr={expr as never} regard={[0, haut * 0.9]} vif={1.0} />)}
</>;

// ---------------------------------------------------------------- chaînes de gens qui se tiennent la main
const Chaine: React.FC<{t: number; depart: V3; pas: [number, number]; lacet: number; gens: {T: Tenue4; nom: string; dy?: number; expr?: string}[]}> = ({t, depart, pas, lacet, gens}) => {
	const res: AcT[] = gens.map((g, i) => ({nom: g.nom, t, ...g.T, pos: [depart[0] + pas[0] * i, depart[1] + (g.dy ?? 0) + (g.dy ? 0.12 * sin(t * 1.4 + i) : 0), depart[2] + pas[1] * i], lacet, a: {brasD: [8, 8, 14], brasG: [8, 8, 14]}, expr: g.expr ?? (i % 2 ? "sourire" : "joie"), regard: [0, 0.1]} as AcT));
	for (let i = 0; i < res.length - 1; i++) {
		const lead = {...res[i], a: {...res[i].a, brasG: [90, 4, 8, 0, 0]}, tenus: [...(res[i].tenus ?? []), "brasG"]} as AcT;
		res[i] = lead; res[i + 1] = tendre(res[i + 1], -1, palmeDe(lead, 1));
	}
	return <>{res.map((p, i) => <Ac key={i} {...p} />)}</>;
};
const FS = Array.from({length: 8}, (_, i) => figurantVille(7 + i * 5, "sable", i % 3 === 1 ? {genre: "fille"} : {}));
const FE = Array.from({length: 8}, (_, i) => ({...figurantVille(9 + i * 5, "eau", i % 3 === 0 ? {genre: "fille"} : {}), flotte: 1.2} as Tenue4));
const gensAlt = (n: number, d: number, s0 = 0): {T: Tenue4; nom: string; dy?: number}[] => Array.from({length: n}, (_, i) => i % 2 === (s0 % 2) ? {T: FS[(i + d) % 8], nom: "S" + d + i} : {T: FE[(i + d) % 8], nom: "E" + d + i, dy: 0.32});
/** Nappe d'eau peu profonde au sol, côté eau de la rue de 1526 (pas d'eau en volume : une bande au sol, flaques). */
const NappeEau: React.FC<{t: number}> = ({t}) => {
	const m = useMemo(() => new THREE.MeshStandardMaterial({color: "#a8ecf8", roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.85, emissive: "#58c0d8", emissiveIntensity: 0.7}), []);
	const f = useMemo(() => new THREE.MeshBasicMaterial({color: "#ffffff", transparent: true, opacity: 0.8, toneMapped: false}), []);
	return <group>
		<mesh material={m} position={[9.5, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={4}><planeGeometry args={[19, 70]} /></mesh>
		<mesh material={f} position={[0.05, 0.13, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={5}><planeGeometry args={[0.45, 70]} /></mesh>
		{Array.from({length: 18}, (_, i) => <mesh key={i} material={f} position={[2 + (i * 1.9) % 15, 0.12, -26 + (i * 7.3 + t * (1.2 + (i % 3) * 0.4)) % 52]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 1, 1]} renderOrder={5}><planeGeometry args={[0.2, 1.6 + (i % 4) * 0.5]} /></mesh>)}
	</group>;
};
// ---------------------------------------------------------------- le cœur du rocher : usé (aujourd'hui), neuf (1526), « L + N » et la date illisible
const CX = -1.15 - 0.55 * 0.75 * 1.07 - 0.03, CY = MUR.cachette.coeur[1] + 0.1, CZZ = MUR.cachette.coeur[2];
const dessineCoeur = (g: CanvasRenderingContext2D, a: string, b: string, neuf: boolean, ep = 13) => {
	g.clearRect(0, 0, 512, 512); g.lineJoin = "round"; g.lineCap = "round";
	const coeur = () => {g.beginPath(); g.moveTo(256, 380); g.bezierCurveTo(120, 290, 70, 210, 110, 150); g.bezierCurveTo(150, 92, 230, 100, 256, 168); g.bezierCurveTo(282, 100, 362, 92, 402, 150); g.bezierCurveTo(442, 210, 392, 290, 256, 380); g.closePath();};
	const grave = (f: () => void, e: number) => {
		g.save(); g.translate(-3, -3); g.lineWidth = e + 6; g.strokeStyle = neuf ? "rgba(250,240,220,0.95)" : "rgba(236,224,200,0.75)"; f(); g.stroke(); g.restore();
		g.save(); g.lineWidth = e; g.strokeStyle = neuf ? "rgba(60,42,30,1)" : "rgba(48,40,34,0.92)"; f(); g.stroke(); g.restore();
		g.save(); g.translate(2, 2); g.lineWidth = e * 0.4; g.strokeStyle = "rgba(20,16,14,0.9)"; f(); g.stroke(); g.restore();
	};
	grave(coeur, ep);
	g.font = '900 96px Georgia, serif'; g.textAlign = "center"; g.textBaseline = "middle";
	for (const [l, x] of [[a, 196], [b, 318]] as [string, number][]) {g.save(); g.fillStyle = neuf ? "rgba(58,40,28,1)" : "rgba(58,48,40,0.33)"; if (neuf) {g.translate(-2, -2); g.fillStyle = "rgba(250,240,220,0.9)"; g.fillText(l, x, 245); g.translate(2, 2); g.fillStyle = "rgba(58,40,28,1)";} g.fillText(l, x, 245); g.restore();}
	g.fillStyle = neuf ? "rgba(58,40,28,1)" : "rgba(40,32,26,0.6)"; g.font = '900 54px Georgia, serif'; g.fillText("+", 256, 245);
	if (!neuf) for (let i = 0; i < 40; i++) {g.save(); g.globalCompositeOperation = "destination-out"; g.fillStyle = "rgba(0,0,0,0.5)"; g.beginPath(); g.ellipse(150 + ((i * 37) % 220), 200 + ((i * 53) % 90), 6 + (i % 5) * 4, 4 + (i % 3) * 3, i, 0, 7); g.fill(); g.restore();}
};
const CoeurRocher: React.FC<{vieux?: number; neuf?: number; ln?: number; date?: number}> = ({vieux = 0, neuf = 0, ln = 0, date = 0}) => {
	const tex = useMemo(() => ({
		vieux: texCoeur(),
		neuf: toile("coeur-neuf-1526", 512, 512, (g) => {dessineCoeur(g, "A", "M", true, 13); g.font = '900 92px Georgia, serif'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "rgba(250,240,220,0.9)"; g.fillText("1526", 254, 450); g.fillStyle = "rgba(58,40,28,1)"; g.fillText("1526", 256, 452);}),
		ln: toile("coeur-ln", 512, 512, (g) => {dessineCoeur(g, "L", "N", true, 15); g.save(); g.lineJoin = "round"; g.strokeStyle = "#f2e2b8"; g.lineWidth = 6; g.beginPath(); g.moveTo(256, 380); g.bezierCurveTo(120, 290, 70, 210, 110, 150); g.bezierCurveTo(150, 92, 230, 100, 256, 168); g.bezierCurveTo(282, 100, 362, 92, 402, 150); g.bezierCurveTo(442, 210, 392, 290, 256, 380); g.closePath(); g.stroke(); g.restore();}),
		date: toile("date-floue2", 128, 40, (g) => {
			g.clearRect(0, 0, 128, 40); g.font = '900 22px Georgia, serif'; g.textAlign = "center"; g.textBaseline = "middle"; g.filter = "blur(1.1px)";
			const T = "23.07.2047"; g.fillStyle = "rgba(168,150,126,0.9)"; g.fillText(T, 65, 21); g.fillStyle = "rgba(58,44,32,0.95)"; g.fillText(T, 64, 20);
		}),
	}), []);
	const mat = (map: THREE.Texture, o: number) => <meshStandardMaterial map={map} transparent opacity={o} roughness={1} depthWrite={false} polygonOffset polygonOffsetFactor={-4} />;
	return <group>
		{vieux > 0 && <mesh position={[CX, CY, CZZ]} rotation={[0, -Math.PI / 2, 0]} renderOrder={3}><planeGeometry args={[1.0, 1.0]} />{mat(tex.vieux, vieux)}</mesh>}
		{neuf > 0 && <mesh position={[CX - 0.002, CY, CZZ]} rotation={[0, -Math.PI / 2, 0]} renderOrder={4}><planeGeometry args={[1.0, 1.0]} />{mat(tex.neuf, neuf)}</mesh>}
		{ln > 0 && <mesh position={[CX - 0.004, CY - 0.58, CZZ]} rotation={[0, -Math.PI / 2, 0]} renderOrder={5}><planeGeometry args={[0.52, 0.52]} />{mat(tex.ln, ln)}</mesh>}
		{date > 0 && <group position={[CX - 0.5, 0, CZZ]} rotation={[0, -Math.PI / 2, 0]}>
			{/* petite dalle gravée posée au pied du rocher, la date à moitié sous le sable humide */}
			<mesh material={matUni("#8c7a64", 0.95)} position={[0, 0.025, 0]} rotation={[0, 0, 0.03]} receiveShadow castShadow><boxGeometry args={[0.95, 0.05, 0.36]} /></mesh>
			<mesh position={[0, 0.056, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={5}><planeGeometry args={[0.88, 0.28]} />{mat(tex.date, date)}</mesh>
			<mesh material={matUni("#9a8870", 1)} position={[0.42, 0.02, 0.05]} scale={[0.26, 0.08, 0.26]} receiveShadow><sphereGeometry args={[1, 14, 10]} /></mesh>
			<mesh material={matUni("#9a8870", 1)} position={[-0.42, 0.015, -0.1]} scale={[0.22, 0.07, 0.2]} receiveShadow><sphereGeometry args={[1, 12, 8]} /></mesh>
		</group>}
	</group>;
};

// ---------------------------------------------------------------- chantier du maire : barrières, voiture, sacs de sable
const MAIRE_X = -47.2, MAIRE_Z = -1.4;                    // le maire derrière ses barrières
const VOIT: V3 = [-49.8, 0, -7.6];                       // sa voiture
const Barrieres: React.FC = () => <group>{[-7.0, -3.8, -0.6, 2.6].map((z, i) => <group key={i} position={[-44.6, 0, z]}><BarriereChantier ry={Math.PI / 2 + 0.05 * (i - 1.5)} /></group>)}</group>;
/** Sacs de sable : `lance` = [t de lancer, z de départ, dy] ; ils volent jusqu'à la paroi, y entrent, puis remontent en flottant. */
const SACS: [number, number][] = [[0, -3.9], [0.28, -1.2], [0.55, 1.3], [1.0, -3.7], [1.3, -1.0]];
const SacsVolants: React.FC<{t: number; t0: number; tDans: number}> = ({t, t0, tDans}) => <group>
	{SACS.map(([dt, z], i) => {
		const ts = t0 + dt, u = k01(t, ts, ts + 0.75);
		if (t < ts) return null;
		const x0 = -43.2, y0 = 3.3, hit = SX - 0.05;
		// vol (parabole) puis, dans le mur, montée lente avec dérive
		let x = mx(x0, hit, u), y = y0 + 2.2 * Math.sin(u * Math.PI) - 1.8 * u, zz = z, rot = u * 5;
		if (u >= 1) {const w = t - (ts + 0.75), dans = k01(t, tDans, tDans + 3);
			x = hit + 0.25 + 1.5 * lis(k01(w, 0, 0.8)) + 0.6 * Math.sin(w * 0.8 + i); y = y0 - 1.8 + 0.7 * lis(k01(w, 0, 0.8)) + 8.5 * lis(dans) + 0.3 * Math.sin(w * 1.4 + i); zz = z + 0.5 * Math.sin(w * 0.7 + i * 2); rot = 5 + w * 0.7 * (i % 2 ? 1 : -1);}
		return <group key={i} position={[x, y, zz]} rotation={[rot * 0.3, rot, rot * 0.5]} scale={1.5}><SacSable /></group>;
	})}
</group>;

// ---------------------------------------------------------------- acteurs de la place (Léo et Nina main dans la main à travers la paroi)
const merge = (b: AcT, o: Partial<AcT>): AcT => ({...b, ...o, a: {...b.a, ...(o.a ?? {})}} as AcT);
const nP = (t: number, o: Partial<AcT> = {}): AcT => merge({nom: "Nina", t, ...NINA_V, pos: [NPX, 0, PLACE_Z], lacet: -90, a: {brasD: [90, 4, 8, 0, 0], brasG: [8, 8, 14]}, expr: "triste", regard: [-0.8, 0.1]} as AcT, o);
const lP = (t: number, o: Partial<AcT> = {}): AcT => merge({nom: "Leo", t, ...LEO_AIR, pos: [LPX, 0, PLACE_Z], lacet: 90, a: {brasG: [90, 4, 8, 0, 0], brasD: [8, 8, 14]}, expr: "determine", regard: [0.8, 0.1]} as AcT, o);
const LN: React.FC<{t: number; n?: Partial<AcT>; l?: Partial<AcT>; sansL?: boolean}> = ({t, n, l, sansL}) => sansL ? <Ac {...nP(t, n)} /> : <CoupleMur cl={-1} cf={1} l={nP(t, n)} f={lP(t, l)} />;
const MERE_P: V3 = [-38.6, 0, 11.2], PAPI_P: V3 = [-44.2, 0, 13.0];
const mereP = (t: number, o: Partial<AcT> = {}): AcT => merge({nom: "Mere", t, ...MERE_V, pos: MERE_P, lacet: -90, a: {brasD: [8, 8, 14], brasG: [8, 8, 14]}, expr: "triste", regard: [-0.5, 0], humeur: "triste"} as AcT, o);
const papiP = (t: number, k: number, o: Partial<AcT> = {}): AcT => merge({nom: "Papi", t, ...papiColl(k), pos: PAPI_P, lacet: 158, a: {brasD: [8, 8, 14], brasG: [8, 8, 14]}, expr: "triste", regard: [0.4, 0]} as AcT, o);
const teteN = (t: number, i: number): Angles4 => {const g = parleNina(t, i, "mur"); return {cou: g.cou, taille: g.taille};};
const VERS_HAUT: Angles4 = {cou: [-24, 0, 0]};
/** Tout le monde sur la place : le groupe commun des plans larges (foule de sable, habitants de l'eau, papi, mère, maire). */
const GENS_PLACE: React.FC<{t: number; sans?: string[]; haut?: number; expr?: string}> = ({t, sans = [], haut = 0, expr}) => <>
	{!sans.includes("foule") && <Foule t={t} lacet={() => 90} geste={() => ({cou: [-haut * 26, 0, 0]})} regard={[0, haut * 0.9]} expr={expr ? () => expr : undefined} />}
	{!sans.includes("eau") && <FouleEau t={t} haut={haut} expr={expr} />}
	{!sans.includes("papi") && <Ac {...papiP(t, 1, {a: {cou: [-haut * 20, 0, 0]}})} />}
	{!sans.includes("mere") && <Ac {...mereP(t, {a: {cou: [-haut * 20, 0, 0]}, regard: [-0.5, haut * 0.8]})} />}
</>;

// ---------------------------------------------------------------- 1526 : les deux enfants, les familles qui tirent, le mur qui se lève
const T_S = M(5, "lâcher");                                                  // les familles forcent les enfants
const T_SEP = M(6, "séparés");                                               // leurs doigts se séparent
const T_MUR = M(6, "dressée") - 0.15;                                        // l'eau se dresse
const gapK = (t: number) => 3.4 + 5.2 * lis(k01(t, T_SEP - 0.35, T_SEP + 1.5));
const PERS_Z = 0;
/** Martin (côté sable, x < 0) et Anaïs (côté eau, x > 0), main dans la main (leur main droite et gauche du côté +z) ; adultes derrière eux qui les tirent par les épaules. */
const Enfants: React.FC<{t: number; adultes?: boolean; lac?: number}> = ({t, adultes = true, lac = 90}) => {
	const g = gapK(t), pull = k01(t, L(5), T_S + 0.8), sep = k01(t, T_SEP - 0.3, T_SEP + 0.2);
	const sh = 0.03 * Math.sin(t * 21) * pull * (1 - sep), dx = Math.max(0, g - 3.4) / 2;
	const lean = 9 * pull * (1 - 0.5 * sep);
	const stepW = lis(k01(t, T_SEP - 0.1, T_SEP + 0.4)) * (1 - lis(k01(t, T_SEP + 0.9, T_SEP + 1.4))), pm = pose("marcher", t * 1.1 + 0.3), lg = (j?: unknown) => ((Array.isArray(j) ? j : [0, 0, 0, 0]) as number[]).map((v) => v * stepW) as never;
	const exM = [[0, "triste"], [T_S, "peur"]] as never, exA = [[0, "triste"], [T_S, "horreur"]] as never;
	// angles du bras d'Anaïs calculés avec l'écart 3.4 puis figés : au-delà, les doigts glissent
	const m00 = {nom: "Martin", t, ...MARTIN, pos: [0, 0, PERS_Z], lacet: lac, ampl: 0.12, parties: ["cou"] as Partie[], a: {brasD: [90, 4, 8, 0, 0], brasG: [8, 8, 14]}, tenus: ["brasD"]} as AcT;
	const o = -palmeDe(m00, -1).x * -1, m0 = {...m00, pos: [-Math.abs(o), 0, PERS_Z]} as AcT;      // paumes sur le plan x = 0
	const a0 = tendre({nom: "Anais", t, ...ANAIS, pos: [Math.abs(o), 0, PERS_Z], lacet: -lac, ampl: 0.12, parties: ["cou"] as Partie[], a: {brasG: [90, 4, 8, 0, 0], brasD: [8, 8, 14]}} as AcT, 1, palmeDe(m0, -1));
	const gg = g - 3.4 + 2 * Math.abs(o), xM = -gg / 2 + sh, xA = gg / 2 + sh, zS = PERS_Z;
	const MA = {...m0, pos: [xM, 0, zS], a: {...m0.a, taille: [-lean, 0, 0], cou: [lean * 0.7, 0, 0], jambeD: lg(pm.jambeD), jambeG: lg(pm.jambeG)}, expr: exM, regard: lac === 90 ? [0.8, 0.1] : [0.15, 0.1], vif: 1.1} as AcT;
	const AN = {...a0, pos: [xA, 0, zS], a: {...a0.a, taille: [-lean, 0, 0], cou: [lean * 0.7, 0, 0], jambeD: lg(pm.jambeD), jambeG: lg(pm.jambeG)}, expr: exA, regard: lac === 90 ? [-0.8, 0.1] : [-0.15, 0.1], vif: 1.1} as AcT;
	const adulte = (nom: string, T: Tenue4, kx: number, lac: number, expr: string, kid: number) => {
		const pos: V3 = [kx + Math.sign(kid) * (2.7 + 0.5 * pull), 0, zS];
		let p = {nom, t, ...T, pos, lacet: lac, a: {racine: [0, -lean, 0], taille: [-lean * 0.5, 0, 0], brasD: [8, 8, 14], brasG: [8, 8, 14]}, expr, regard: [0, 0.1], vif: 1.0} as AcT;
		const sx = kx + Math.sign(kid) * 0.35, zl = lac > 0 ? -0.95 : 0.95;
		p = tendre(p, 1, new THREE.Vector3(sx, 3.7, zS + zl)); p = tendre(p, -1, new THREE.Vector3(sx, 3.7, zS - zl));
		return <Ac key={nom} {...p} />;
	};
	return <>
		<Ac {...MA} /><Ac {...AN} />
		{adultes && <>
			{adulte("PS1", FS[2], xM, 90, "colere", -1)}{adulte("PE1", FE[1], xA, -90, "colere", 1)}
		</>}
	</>;
};
const Cercle: React.FC<{t: number; rayon?: number; sans?: number[]}> = ({t, rayon = 9, sans = []}) => <>
	{[240, 262, 285, 308, 332, 28, 52, 75, 98, 122].map((a, i) => {
		const x = rayon * Math.sin(rad(a)), z = rayon * Math.cos(rad(a)) * 0.9, sable = x < 0;
		return sans.includes(i) ? null : <Ac key={i} nom={"Cercle" + i} t={t} {...(sable ? FS[i % 8] : FE[i % 8])} pos={[x, sable ? 0 : 0.3 + 0.1 * sin(t + i), z]} lacet={Math.atan2(-x, -z) * 180 / Math.PI} a={{brasD: [10, 8], brasG: [12, 8]}} expr={(i % 2 ? "peur" : "surpris") as never} regard={[0, 0.05]} vif={1.0} />;
	})}
</>;
/** Début du flashback / fin : instants de la bascule en sépia (voir `grade`). */
const T_S0 = L(2) - 0.04;
const T_5B = M(4, "Le") - 0.1;                                            // le cœur neuf devient le cœur usé d'aujourd'hui
const T_5R = L(5) - 0.7;                                                   // retour en 1526
const T_7C = M(6, "Plus") - 0.2, T_7C1 = L(7) - 0.1;                          // la montée dissout le sépia
const sepiaDe = (t: number) => {
	let s = t >= T_S0 && t < T_7C1 ? 1 : 0;
	if (s > 0) s *= 1 - lis(k01(t, T_5B, T_5B + 0.4)) * (1 - lis(k01(t, T_5R, T_5R + 0.5)));
	if (t >= T_MUR) s *= 1 - lis(k01(t, T_MUR + 0.2, T_7C1));
	return s;
};
/** Fondu blanc court pour entrer dans le souvenir ; léger éclair au retour du cœur usé. */
const blancDe = (t: number) => {
	let b = 0;
	if (t > T_S0 - 0.25 && t <= T_S0) b = 0.92 * lis(k01(t, T_S0 - 0.25, T_S0));
	else if (t > T_S0 && t < T_S0 + 0.5) b = 0.92 * (1 - lis(k01(t, T_S0, T_S0 + 0.5)));
	return b;
};

// ---------------------------------------------------------------- repères du chantier du maire et des gags
const T_IMP = M(11, "voiture") - 0.02;                                       // la goutte écrase la voiture
const T_GOUTTE = L(10) + 0.05;                                               // elle se détache de la fissure
const T_ARC = M(20, "ouvert") - 0.1;                                         // la paroi s'ouvre
const arcK = (t: number) => lis(k01(t, T_ARC, T_ARC + 1.1));
const MH: V3 = [MAIRE_X, 0, MAIRE_Z];
/** Hauteur du centre de la goutte (chute depuis le repos à 143 unités, impact à T_IMP). */
const yGoutte = (t: number) => 3.2 + 76 * (1 - Math.pow(cl((t - T_GOUTTE) / (T_IMP - T_GOUTTE), 0, 1), 1.8));
const Chantier: React.FC<{t: number; maire?: boolean; voiture?: boolean; sacs?: boolean; ouvriers?: boolean; mAct?: Partial<AcT>}> = ({t, maire = true, voiture = true, sacs = true, ouvriers = true, mAct}) => {
	const k = lis(k01(t, T_IMP, T_IMP + 0.12));
	const mouille = t > T_IMP + 0.25;
	const tS = M(9, "ouvriers") + 0.05;
	const ouv = [[-3.9, 0], [-1.2, 1], [1.3, 2]] as [number, number][];
	return <>
		<Barrieres />
		{voiture && <group position={VOIT} rotation={[0, rad(95), 0]}><VoitureAncienne k={k} t={t} /></group>}
		{voiture && <Eclaboussure p={[VOIT[0], 0.1, VOIT[2]]} age={t - T_IMP} r={5.5} haut={8} />}
		{maire && <Ac {...(merge({nom: "Maire", t, ...(mouille ? {...MAIRE, cheveux: "#2a5a8c", cheveux2: "#4a8cc0"} : MAIRE_MEGA), pos: MH, lacet: 80, a: {brasD: [8, 8, 14], brasG: [8, 8, 14]}, expr: "colere", humeur: "tendu"} as AcT, mAct ?? {}))} />}
		{mouille && maire && <Gouttes p={[MAIRE_X, 5.5, MAIRE_Z]} t={t} n={22} k={1 - 0.5 * k01(t, T_IMP + 1.5, T_IMP + 4)} r={1.0} />}
		{ouvriers && ouv.map(([z, w], i) => {
			const lancers = SACS.map(([dt, zz], j) => ({j, ts: tS + dt, w: SACS_W[j]})).filter((q) => q.w === i).map((q) => q.ts);
			const e = lancers.reduce((m, ts) => Math.max(m, imp(t, ts - 0.05, 4.4, 0.4) * (1 - lis(k01(t, ts + 0.5, ts + 1.1))) * (t > ts - 0.4 ? 1 : 0)), 0);
			const prep = lancers.reduce((m, ts) => Math.max(m, lis(k01(t, ts - 0.5, ts - 0.12)) * (1 - lis(k01(t, ts - 0.1, ts + 0.05)))), 0);
			const br = [mx(mx(10, 32, prep), 112, e), mx(8, 14, prep) + 10 * e, mx(14, 70, prep) - 60 * e, 0, 0] as never;
			return <Ac key={i} nom={"Ouvrier" + i} t={t} {...OUVRIER(100 + i * 7)} pos={[-42.5 - 0.15 * i, 0, z]} lacet={90} a={{brasD: br, brasG: br, taille: [-9 * prep + 10 * e, 0, 0]}} expr={(e > 0.1 ? "colere" : "determine") as never} regard={[0.8, 0.1]} humeur="tendu" />;
		})}
	</>;
};
const SACS_W = [0, 1, 2, 0, 1];

// ---------------------------------------------------------------- les plans
const topMur = (t: number) => 0.2 + 560 * Math.pow(k01(t, T_MUR, T_MUR + 1.8), 1.3);
/** Membrane vue de face par une caméra sur l'axe z (anneaux lisibles), et lumières orange / bleue des deux mains à la place. */
const MembraneZ: React.FC<{p: V3; t: number; k: number}> = ({p, t, k}) => <group position={p} rotation={[0, -Math.PI / 2, 0]}><Membrane p={[0, 0, 0]} t={t} k={k} /></group>;
const LumieresPlace: React.FC<{i?: number; z?: number}> = ({i = 9, z = 7.4}) => <>
	<pointLight color="#ffb060" intensity={i} distance={9} decay={2} position={[SX - 1.2, 4.9, z]} />
	<pointLight color="#6ad8ff" intensity={i} distance={9} decay={2} position={[SX + 1.2, 4.9, z]} />
</>;
const wall = (t: number, o: {leger?: boolean} = {}) => <Mur3 t={t} leger={o.leger} />;
const PLANS: Plan[] = [
	// ======================================== ligne 0 : la fissure grandissait, toute la ville regardait en l'air
	{n: "1a", t: 0, vue: {de: [-108, 262, 22], vers: [-40, 180, 3], a: [-70, 122, 14], aVers: [-40, 96, 6], fov: 64, flou: 0}, lum: "sable", ecl: CIEL_HAUT, lieu: {panneau: false}, sujet: null, kf: lineaire,
		jeu: ({t}) => <><Mur3 t={t} /><Fissure echelle={1.9} p={[SX - 0.3, 200, 3]} k={1} t={t} />
			{[[-10, 1.35], [8, 1.9], [-24, 2.3], [20, 2.9]].map(([dz, ag], i) => <GoutteChute key={i} p={[SX - 1.2, 3 + dz]} y={198 - 15 * Math.pow(ag + t, 2)} r={4 + (i % 3) * 0.6} etire={0.9} t={t} />)}</>},
	{n: "1b", t: M(0, "Et") - 0.06, vue: {de: [-41.0, 1.4, 14.5], vers: [-47.5, 4.4, 1.5], a: [-41.2, 1.6, 13.8], aVers: [-47.6, 5.4, 1.2], fov: 62, flou: 1}, ...PL, sujet: [-46.5, 4.6, 3], rayon: 9,
		jeu: ({t}) => <><Mur3 t={t} /><TraceLimite />
			<GENS_PLACE t={t} haut={1} sans={["eau", "mere", "papi"]} />
			<LN t={t} n={{a: {cou: [-22, 0, 0]}, regard: [-0.3, 0.9], expr: "peur"}} l={{a: {cou: [-24, 0, 0]}, regard: [0.4, 0.9], expr: "surpris"}} /></>},
	{n: "1c", t: M(0, "regardait") - 0.1, vue: {de: [-45.5, 1.5, 19.5], vers: [-38.8, 5.0, 9.8], a: [-44.5, 1.6, 18.5], aVers: [-38.8, 5.4, 9.8], fov: 42, flou: 2}, ...PL, sujet: [-39.0, 4.9, 9.8], rayon: 4,
		jeu: ({t}) => <><Mur3 t={t} leger /><Ac {...nP(t, {a: {cou: [-26, 0, 0]}, regard: [-0.4, 0.95], expr: "peur"})} /><Ac {...mereP(t, {a: {cou: [-24, 0, 0]}, regard: [-0.5, 0.95], expr: "peur"})} /></>},
	// ======================================== ligne 1 : « En 1526, il n'y avait pas de mur. »
	{n: "2a", t: L(1) - 0.08, vue: gros([-38.6, 4.6, 11.2], -76, 8.6, {fov: 30, flou: 3, pas: 1.6, tourne: 6, dy: 0}), ...PL, sujet: [-38.6, 4.7, 11.2], rayon: 2.8,
		jeu: ({t}) => <><Mur3 t={t} leger /><ParoleBulles t={t} bouche={[-39.22, 3.95, 11.1]} lignes={[1]} /><Ac {...mereP(t, {qui: "mere", a: {brasD: [60, 14, 90, 0, 0], brasG: [14, 8, 30], cou: [-2, 3 * sin(t * 1.4), 2 * sin(t * 12)]}, expr: "triste", regard: [-0.5, 0.0]})} /></>},
	// ======================================== ligne 2 : une seule ville… main dans la main (souvenir en sépia)
	{n: "3a", t: L(2) - 0.05, vue: {de: [0, 15, -38], vers: [0, 1.5, 0], a: [0, 11.5, -32], aVers: [0, 2.0, 0], fov: 50, flou: 1}, ...FL, sujet: [0, 3, 0], rayon: 26,
		jeu: ({t}) => <><NappeEau t={t} />
			{[-6, 7].map((z, c) => <Chaine key={c} t={t} depart={[6.8, 0, z]} pas={[-3.4, 0]} lacet={180} gens={Array.from({length: 5}, (_, i) => i < 2 ? {T: FE[(i + c * 2) % 8], nom: "E" + c + i, dy: 0.3} : {T: FS[(i + c * 2) % 8], nom: "S" + c + i})} />)}</>},
	{n: "3b", t: M(2, "Main") - 0.12, vue: gros([0, 4.7, 0], -90, 15, {fov: 40, flou: 3, pas: 2.4, tourne: 0, dy: 0.1}), ...FL, sujet: [0, 4.4, 0], rayon: 3,
		jeu: ({t}) => <><NappeEau t={t} /><Couple cl={1} cf={-1} l={{nom: "Sab", t, ...FS[1], pos: [0, 0, -1.7], lacet: -90, a: {brasG: [90, 4, 8, 0, 0], brasD: [8, 8, 14]}, expr: "joie", regard: [-0.2, 0.1]} as AcT} f={{nom: "Eau", t, ...FE[0], pos: [0, 0.3 + 0.1 * sin(t * 1.4), 1.7], lacet: -90, a: {brasD: [8, 8, 14], brasG: [8, 8, 14]}, expr: "sourire", regard: [-0.2, 0.1]} as AcT} /></>},
	// ======================================== ligne 3 : Anaïs et Martin
	{n: "4a", t: L(3) - 0.1, vue: {de: [9.2, 4.6, -162.2], vers: [-2.8, 3.8, -162.0], a: [7.6, 4.5, -162.0], aVers: [-2.9, 3.8, -162.0], fov: 40, flou: 2}, ...FL, sujet: [-2.9, 3.8, -162], rayon: 5,
		jeu: ({t}) => <>
			<Ac nom="Martin" t={t} {...MARTIN} pos={[-3.0, 0, -163.4]} lacet={55} a={{...pose("assis", t), taille: [-6 + 3 * Math.abs(sin(t * 7)), 0, 0], cou: [-6, -8, 0]}} parties={VIF.assis} expr="rire" regard={[0.5, 0]} />
			<Ac nom="Anais" t={t} {...ANAIS} pos={[-3.0, 0, -160.6]} lacet={125} a={{...pose("assis", t + 0.4), taille: [-4 + 3 * Math.abs(sin(t * 6)), 0, 0], cou: [-4, 8, 0]}} parties={VIF.assis} expr="joie" regard={[-0.5, 0]} /></>},
	{n: "4b", t: M(3, "Anaïs") - 0.14, vue: gros([-3.0, 3.9, -160.6], 105, 7.4, {fov: 28, flou: 3, pas: 1.3, tourne: -8, dy: 0.1}), ...FL, sujet: [-3.0, 3.9, -160.6], rayon: 2.8, st: 1470,
		jeu: ({t}) => <><Ac nom="Martin" t={t} {...MARTIN} pos={[-3.0, 0, -163.4]} lacet={55} a={{...pose("assis", t)}} parties={VIF.assis} expr="rire" />
			<Ac nom="Anais" t={t} {...ANAIS} pos={[-3.0, 0, -160.6]} lacet={125} a={{...pose("assis", t + 0.4), cou: [-4, 8, 0], taille: [-3, 0, 0]}} parties={VIF.assis} expr={[[0, "joie"], [M(3, "Anaïs"), "sourire"]]} regard={[-0.4, 0.05]} /></>},
	{n: "4c", t: M(3, "Martin") - 0.14, vue: gros([-3.0, 3.9, -163.4], 72, 7.4, {fov: 28, flou: 3, pas: 1.3, tourne: 8, dy: 0.1}), ...FL, sujet: [-3.0, 3.9, -163.4], rayon: 2.8, st: 1470,
		jeu: ({t}) => <><Ac nom="Anais" t={t} {...ANAIS} pos={[-3.0, 0, -160.6]} lacet={125} a={{...pose("assis", t + 0.4)}} parties={VIF.assis} expr="joie" />
			<Ac nom="Martin" t={t} {...MARTIN} pos={[-3.0, 0, -163.4]} lacet={55} a={{...pose("assis", t), cou: [-4, -8, 0], taille: [-3, 0, 0]}} parties={VIF.assis} expr={[[0, "rire"], [M(3, "Martin"), "sourire"]]} regard={[0.4, 0.05]} /></>},
	// ======================================== ligne 4 : A plus M. Le cœur sur le rocher.
	{n: "5a", t: L(4) - 0.05, vue: {de: [-3.9, 1.2, -162.2], vers: [CX, 0.8, CZZ + 0.25], a: [-3.5, 1.15, -162.2], aVers: [CX, 0.78, CZZ + 0.25], fov: 62, flou: 2}, ...FL, sujet: [CX, 0.8, CZZ], rayon: 2.5, lieu: () => ({...FL.lieu}),
		jeu: ({t}) => {const y = 0.52 + 0.07 * sin(t * 15), z = CZZ + 0.42 + 0.06 * sin(t * 15 + 1);
			return <><CoeurRocher neuf={1} />
				{/* le bras de Martin (R6, tunique écrue) qui arrive de la droite, une pierre au poing */}
				<group position={[CX - 0.32, y, z]}>
					<mesh material={matUni("#f2c9a4", 0.8)} position={[0, 0, 0.7]} castShadow><boxGeometry args={[0.46, 0.46, 1.5]} /></mesh>
					<mesh material={matUni("#e9dec4", 0.9)} position={[0, 0.02, 2.0]} castShadow><boxGeometry args={[0.55, 0.55, 1.2]} /></mesh>
					<mesh material={matUni("#7a7468", 0.9)} position={[0.02, 0.0, -0.08]} scale={[0.2, 0.15, 0.24]} castShadow><sphereGeometry args={[1, 8, 6]} /></mesh>
				</group>
				{Array.from({length: 7}, (_, k) => <mesh key={k} material={matUni("#e8d8b0", 1)} position={[CX - 0.2 - 0.12 * ((t * 3 + k * 0.37) % 1), 0.5 - 0.5 * ((t * 3 + k * 0.37) % 1), z - 0.05 + 0.1 * Math.sin(k * 2.3)]} scale={0.03}><sphereGeometry args={[1, 5, 4]} /></mesh>)}</>;}},
	{n: "5b", t: T_5B, vue: {de: [-3.5, 1.15, -162.2], vers: [CX, 0.78, CZZ + 0.25], a: [-3.3, 1.12, -162.2], aVers: [CX, 0.76, CZZ + 0.25], fov: 62, flou: 2}, ...PL, sujet: [CX, 0.8, CZZ], rayon: 2.5, ecl: MATIN, lieu: (t) => ({panneau: false, sansCoeur: true, sansMur: t < T_5B + 0.3 || t > T_5R + 0.2, poissons: false}),
		jeu: ({t}) => {const u = lis(k01(t, T_5B, T_5B + 0.4)); return <CoeurRocher neuf={1 - u} vieux={u} />;}},
	// ======================================== ligne 5 : leurs familles ne voulaient pas… on les a forcés à se lâcher la main
	{n: "6a", t: L(5) - 0.05, vue: {de: [0, 8.5, -16.5], vers: [0, 3.6, 0], a: [0, 7.8, -14.5], aVers: [0, 3.7, 0], fov: 42, flou: 1}, ...FL, sujet: [0, 3.8, 0], rayon: 12,
		jeu: ({t}) => <><NappeEau t={t} /><Cercle t={t} rayon={12} /><Enfants t={t} /></>},
	{n: "6b", t: M(5, "se") - 0.1, vue: {de: [0, 3.9, -13.5], vers: [0, 3.7, 0.6], a: [0, 3.9, -12], aVers: [0, 3.7, 0.6], fov: 34, flou: 3}, ...FL, sujet: [0, 3.8, 0], rayon: 4,
		jeu: ({t}) => <><NappeEau t={t} /><Enfants t={t} /></>},
	// ======================================== ligne 6 : à la seconde où leurs doigts se sont séparés, l'eau s'est dressée
	{n: "7a", t: L(6) - 0.05, vue: {de: [0, 5.2, -12.5], vers: [0, 3.5, 0], a: [0, 5.0, -16], aVers: [0, 3.5, 0], fov: 46, flou: 2}, ...FL, sujet: [0, 3.6, 0.8], rayon: 3,
		jeu: ({t}) => <><NappeEau t={t} /><Enfants t={t} adultes={false} /></>},
	{n: "7b", t: T_MUR - 0.1, vue: {de: [-52, 10, -46], vers: [0, 30, 0], a: [-54, 14, -44], aVers: [0, 64, 0], fov: 60, flou: 1}, ...FL, sujet: [0, 20, 0], rayon: 40, kf: lineaire,
		jeu: ({t}) => <><Mur3 t={t} x={0} top={topMur(t)} /><NappeEau t={t} />
			{[-22, -9, 4, 17].map((z, i) => <Eclaboussure key={i} p={[0, 0.1, z]} age={t - T_MUR + 0.05 * i} r={6} haut={11} />)}
			{[-6, 8].map((z, i) => <Eclaboussure key={"h" + i} p={[0.4, Math.min(topMur(t), 500), z]} age={((t - T_MUR) * 1.4 + i * 0.7) % 1.8} r={9} haut={12} />)}
			<Cercle t={t} rayon={12} /><Enfants t={t} /></>},
	{n: "7c", t: T_7C, vue: {de: [-60, 40, -8], vers: [0, 70, 0], a: [-95, 152, -6], aVers: [0, 150, 0], fov: 60, flou: 0}, ...FL, ecl: {...SEPIA_E, ...CIEL_HAUT}, sujet: null, kf: lineaire,
		jeu: ({t}) => <><Mur3 t={t} x={0} top={topMur(t)} /><PoissonsArche t={t} x0={3} y0={118} z0={-60} n={16} ech={3} /><Bulles sources={[[4, 100, -30], [4, 110, 0], [4, 105, 30], [4, 120, -10]]} t={t} n={14} haut={30} taille={0.6} /></>},
	// ======================================== ligne 7 : Nina « Alors le mur… c'est leur chagrin ? »
	{n: "8a", t: L(7) - 0.06, vue: gros([NPX, 4.5, PLACE_Z], -78, 8.4, {fov: 28, flou: 3, pas: 1.3, tourne: 4, dy: 0}), ...PL, sujet: [NPX, 4.7, PLACE_Z], rayon: 2.8, ecl: AUBE_V,
		jeu: ({t}) => <><Mur3 t={t} leger /><ParoleNina t={t} bouche={[NPX - 0.62, 3.95, PLACE_Z - 0.1]} />
			<Ac {...nP(t, {qui: "nina", a: {...teteN(t, 7)}, expr: [[0, "triste"], [M(7, "chagrin") - 0.2, "malheureux"]] as never, regard: [-0.7, -0.15]})} /></>},
	// ======================================== ligne 8 : la mère « Cinq cents ans de chagrin. Et cette nuit, vous l'avez réveillé. »
	{n: "9a", t: L(8) - 0.06, vue: gros(MERE_P.map((v, i) => i === 1 ? 4.6 : v) as V3, -52, 6.8, {fov: 30, flou: 3, pas: 1.0, tourne: 6, dy: -1.2, vy: 0.4}), ...PL, sujet: [-38.6, 4.7, 11.2], rayon: 2.6, ecl: AUBE_V,
		jeu: ({t}) => {const s = lis(k01(t, M(8, "Et"), M(8, "Et") + 0.55));
			return <><Mur3 t={t} leger /><ParoleBulles t={t} bouche={[-39.22, 3.95, 11.1]} lignes={[8]} />
				<Ac {...mereP(t, {qui: "mere", a: {brasD: [60, 14, 90, 0, 0], brasG: [14, 8, 30], cou: [mx(-22, 6, s), 3 * sin(t * 1.3), 2 * sin(t * 13)]}, expr: [[0, "triste"], [M(8, "Et"), "horreur"]] as never, regard: [mx(-0.2, -0.45, s), mx(0.95, -0.55, s)]})} /></>;}},
	{n: "9b", t: M(8, "réveillé") - 0.3, vue: {de: [-125, 215, 14], vers: [-40, 198, 3], a: [-121, 216, 15], aVers: [-40, 198, 3], fov: 70, flou: 0}, lum: "sable", ecl: CIEL_HAUT, lieu: {panneau: false}, sujet: null,
		jeu: ({t}) => <><Mur3 t={t} /><Fissure echelle={1.9 + 0.9 * lis(k01(t, M(8, "réveillé") - 0.2, M(8, "réveillé") + 0.15))} p={[SX - 0.3, 200, 3]} k={1} t={t} />
			{[[-12, 0], [9, 0.35]].map(([dz, dt], i) => t > M(8, "réveillé") - 0.2 + dt ? <GoutteChute key={i} p={[SX - 1.2, 3 + dz]} y={198 - 26 * Math.pow(t - (M(8, "réveillé") - 0.2 + dt), 2)} r={4.2} etire={0.7} t={t} /> : null)}</>},
	// ======================================== ligne 9 : le maire a crié « Bouchez la fissure ! », les ouvriers lancent des sacs de sable
	{n: "10a", t: L(9) - 0.05, vue: gros([MAIRE_X, 4.8, MAIRE_Z], 50, 9.4, {fov: 40, flou: 3, pas: 1.2, tourne: -5, dy: 0.1}), ...PL, ecl: AUBE_V, sujet: [MAIRE_X, 4.9, MAIRE_Z], rayon: 3,
		jeu: ({t}) => <><Mur3 t={t} /><Chantier t={t} ouvriers={false} sacs={false} mAct={{qui: "narr", a: {brasG: [62, 66, 24, 0, 0], brasD: [14, 8, 30], taille: [-3, 0, 0], cou: [-3, 0, 0]}, expr: "colere"}} /></>},
	{n: "10b", t: M(9, "Ses") - 0.05, vue: {de: [-29, 14, 3], vers: [-42.5, 3.2, -1.2], a: [-29.6, 13.5, 2.6], aVers: [-42.5, 3.2, -1.2], fov: 50, flou: 1}, ...PL, sujet: [-41.5, 3.6, -1.2], rayon: 8,
		jeu: ({t}) => <><Mur3 t={t} leger /><Chantier t={t} maire={false} voiture={false} /><SacsVolants t={t} t0={M(9, "ouvriers") + 0.05} tDans={M(9, "remontés")} /></>},
	{n: "10c", t: M(9, "Dans") - 0.12, vue: {de: [-48.5, 4.2, -14], vers: [-41.5, 4.6, -0.5], a: [-48, 4.3, -13], aVers: [-41.2, 4.6, -0.5], fov: 48, flou: 2}, ...PL, sujet: [-44, 4, -3], rayon: 10,
		jeu: ({t}) => <><Mur3 t={t} leger /><Chantier t={t} voiture={false} mAct={{a: {brasD: [8, 8, 14], brasG: [8, 8, 14], cou: [-6, 0, 0]}, expr: "choque", regard: [0.6, 0.2], humeur: "nerveux"}} /><SacsVolants t={t} t0={M(9, "ouvriers") + 0.05} tDans={M(9, "remontés")} />
			<Bulles sources={[[SX + 0.4, 3.6, -3.4], [SX + 0.4, 3.4, -0.9], [SX + 0.5, 3.2, 1.4]]} t={t} n={6} haut={2.4} taille={0.07} /></>},
	{n: "10d", t: M(9, "Ils") - 0.05, vue: {de: [-46.0, 2.0, -7.5], vers: [-39.5, 5.5, -0.8], a: [-45.5, 2.4, -7.0], aVers: [-39.5, 9.5, -0.8], fov: 62, flou: 1}, ...PL, sujet: [-40.4, 7, -0.8], rayon: 8, kf: lineaire,
		jeu: ({t}) => <><Mur3 t={t} leger /><SacsVolants t={t} t0={M(9, "ouvriers") + 0.05} tDans={M(9, "remontés") - 0.3} /></>},
	{n: "10e", t: M(9, "flottant") - 0.35, vue: gros([MAIRE_X, 4.9, MAIRE_Z], 110, 7.6, {fov: 32, flou: 3, pas: 0.8, tourne: -4, dy: -0.8, vy: 0.5}), ...PL, ecl: AUBE_V, sujet: [MAIRE_X, 4.9, MAIRE_Z], rayon: 3,
		jeu: ({t}) => <><Chantier t={t} ouvriers={false} sacs={false} mAct={{a: {brasD: [8, 8, 14], brasG: [8, 8, 14], cou: [mx(0, -26, lis(k01(t, M(9, "flottant") - 0.3, M(9, "flottant") + 0.4))), 6 * sin(t * 1.2), 0]}, expr: "choque", regard: [0.2, 0.95], humeur: "nerveux"}} /></>},
	// ======================================== lignes 10-11 : une goutte grosse comme un bus, sur la voiture du maire
	{n: "11a", t: L(10) - 0.05, vue: {de: [-54.5, 3.0, 11.0], vers: [VOIT[0], 62, VOIT[2]], a: [-54.5, 3.2, 10.6], aVers: [VOIT[0], 22, VOIT[2]], fov: 52, flou: 0}, lum: "sable", ecl: AUBE_V, lieu: {panneau: false}, sujet: [VOIT[0], 3, VOIT[2]], rayon: 6, kf: lineaire,
		jeu: ({t}) => {const y = yGoutte(t), ombre = k01(t, T_GOUTTE + 1.6, T_IMP);
			return <><Mur3 t={t} /><Chantier t={t} maire={false} ouvriers={false} sacs={false} />
				<GoutteChute p={[VOIT[0], VOIT[2]]} y={y} r={5.6} etire={0.7} t={t} />
				<mesh position={[VOIT[0], 0.14, VOIT[2]]} rotation={[-Math.PI / 2, 0, 0]} scale={0.3 + 4.4 * ombre} renderOrder={5}><circleGeometry args={[1, 28]} /><meshBasicMaterial color="#05141c" transparent opacity={0.55 * ombre} depthWrite={false} /></mesh></>;}},
	{n: "11b", t: L(11) - 0.28, vue: {de: [-51, 9.0, 16.0], vers: [VOIT[0], 6.5, VOIT[2]], a: [-51, 8.6, 15.4], aVers: [VOIT[0], 5.0, VOIT[2]], fov: 52, flou: 1}, ...PL, ecl: AUBE_V, sujet: [VOIT[0], 5, VOIT[2]], rayon: 9, kf: lineaire,
		jeu: ({t}) => {const y = yGoutte(t), vis = t < T_IMP;
			return <><Mur3 t={t} /><Chantier t={t} ouvriers={false} sacs={false} mAct={{a: {brasD: [8, 8, 14], brasG: [8, 8, 14], cou: [mx(0, -20, lis(k01(t, T_IMP - 0.8, T_IMP - 0.1))), 0, 0]}, expr: t < T_IMP ? "surpris" : "choque", regard: [0, 0.6]}} />
				{t < T_IMP + 0.14 && <GoutteChute p={[VOIT[0], VOIT[2]]} y={t < T_IMP - 0.1 ? y : mx(y, 3.4, lis(k01(t, T_IMP - 0.1, T_IMP + 0.05)))} r={6.8} etire={0.7 * (1 - lis(k01(t, T_IMP - 0.35, T_IMP - 0.05)))} ecrase={lis(k01(t, T_IMP - 0.08, T_IMP + 0.1))} t={t} />}</>;}},
	{n: "11c", t: T_IMP + 0.45, vue: gros([MAIRE_X, 4.8, MAIRE_Z], 36, 7.2, {fov: 31, flou: 3, pas: 0.9, tourne: -5, dy: 0.1}), ...PL, ecl: AUBE_V, sujet: [MAIRE_X, 4.9, MAIRE_Z], rayon: 3,
		jeu: ({t}) => <><Chantier t={t} voiture={false} ouvriers={false} sacs={false} mAct={{a: {brasD: [8, 8, 14], brasG: [8, 8, 14], cou: [4, 0, 0], taille: [3, 0, 0]}, expr: "choque", regard: [0.3, -0.2], humeur: "nerveux"}} /></>},
	// ======================================== ligne 12 : papi sort un collier, un demi-coquillage, un M gravé
	{n: "12a", t: L(12) - 0.05, vue: gros([-44.2, 3.7, 13.0], 172, 7.6, {fov: 28, flou: 3, pas: 1.1, tourne: -6, dy: 0.4}), ...PL, ecl: AUBE_V, sujet: [-44.2, 3.9, 13.0], rayon: 2.8,
		jeu: ({t}) => {const k = lis(k01(t, M(12, "papi") + 0.1, M(12, "collier") + 0.5));
			return <Ac {...papiP(t, k, {a: {brasG: mixA(REST_B, [22, -26, 86, 14, 10], lis(k01(t, M(12, "papi"), M(12, "sorti"))))}, expr: "triste", regard: [0.2, 0.5], humeur: "triste"})} />;}},
	{n: "12b", t: M(12, "demi-coquillage") - 0.1, vue: gros([-44.2, 3.0, 13.5], 168, 5.0, {fov: 26, flou: 4, pas: 0.7, tourne: 4, dy: 0.6}), ...PL, ecl: AUBE_V, sujet: [-44.2, 3.2, 13.6], rayon: 2.2,
		jeu: ({t}) => <><pointLight color="#fff0e0" intensity={7} distance={6} decay={2} position={[-43.4, 3.9, 15.8]} /><Ac {...papiP(t, 1, {a: {brasG: [22, -26, 86, 14, 10]}, expr: "triste", regard: [0.1, 0.9]})} /></>},
	{n: "12c", t: M(12, "gravé") - 0.2, vue: gros([LPX, 4.6, PLACE_Z], 66, 8.2, {fov: 29, flou: 3, pas: 1.2, tourne: -6, dy: 0}), ...PL, ecl: AUBE_V, sujet: [LPX, 4.7, PLACE_Z], rayon: 2.8,
		jeu: ({t}) => <><Mur3 t={t} leger /><Ac {...lP(t, {expr: "choque", regard: [0.2, 0.0], a: {cou: [3, 0, 0]}})} /></>},
	// ======================================== ligne 13 : Martin, son très arrière-grand-père
	{n: "13a", t: L(13) - 0.05, vue: gros([-44.2, 4.6, 13.0], 170, 8.0, {fov: 30, flou: 3, pas: 1.4, tourne: -4, dy: 0.1}), ...PL, ecl: AUBE_V, sujet: [-44.2, 4.7, 13.0], rayon: 2.8, st: 1470,
		jeu: ({t}) => <><Mur3 t={t} /><Ac {...papiP(t, 1, {qui: "narr", a: {brasG: [22, -26, 86, 14, 10], cou: [0, 6 * sin(t * 0.8), 0]}, expr: [[0, "triste"], [M(13, "arrière-grand-père") - 0.2, "sourire"]] as never, regard: [0.8, 0.1], humeur: "triste"})} /></>},
	{n: "13b", t: M(13, "Que") - 0.1, vue: gros([LPX, 4.6, PLACE_Z], 32, 8.2, {fov: 30, flou: 3, pas: 1.4, tourne: -6, dy: 0.1}), ...PL, ecl: AUBE_V, sujet: [LPX, 4.7, PLACE_Z], rayon: 2.8, st: 1470,
		jeu: ({t}) => <><Mur3 t={t} leger /><Ac {...lP(t, {expr: [[0, "triste"], [M(13, "Mais"), "determine"]] as never, regard: [mx(-0.2, 0.6, lis(k01(t, M(13, "Mais") - 0.3, M(13, "Mais") + 0.3))), 0.0], a: {cou: [0, mx(-12, 10, lis(k01(t, M(13, "Mais") - 0.3, M(13, "Mais") + 0.4))), 0]}})} /></>},
	// ======================================== ligne 14 : la mère de Nina ouvre la main : l'autre moitié, un A
	{n: "14a", t: L(14) - 0.05, vue: gros([-39.4, 3.6, 11.9], -90, 7.6, {fov: 36, flou: 3, pas: 1.0, tourne: 0, dy: 0.5}), ...PL, ecl: AUBE_V, sujet: [-39.4, 4.0, 11.2], rayon: 2.4,
		jeu: ({t}) => {const k = lis(k01(t, L(14) + 0.5, M(14, "main") + 0.2));
			return <><Mur3 t={t} leger /><Ac {...mereP(t, {a: {brasG: mixA(REST_B, [72, 12, 96, 0, -20], k), brasD: [14, 8, 30]}, objetG: hh("group", {position: [0, -0.22, 0.28], rotation: [-0.7, 0, 0], scale: 0.95}, hh(ValveNacree, {lettre: "A"})), expr: "triste", regard: [-0.2, -0.4], humeur: "triste"})} /></>;}},
	{n: "14b", t: M(14, "L'autre") - 0.08, vue: {de: [-40.1, 4.0, 16.2], vers: [-40.1, 3.5, 11.2], a: [-40.1, 3.9, 15.4], aVers: [-40.1, 3.5, 11.2], fov: 62, flou: 2}, ...PL, ecl: AUBE_V, sujet: [-40.2, 3.6, 11.2], rayon: 3.5,
		jeu: ({t}) => {const g = 0.55 * (1 - lis(k01(t, M(14, "Avec") - 0.1, M(14, "A") + 0.3))), hy = 3.45, joint = 1 - g / 0.55;
			const TP = new THREE.Vector3(SX - 0.04 - g, hy, 11.2), TM = new THREE.Vector3(SX + 0.04 + g, hy, 11.2);
			const papi = tendre({...papiP(t, 1, {pos: [-41.9, 0, 11.2], lacet: 90, a: {brasG: [8, 8, 14], brasD: [86, 4, 8, 0, 0]}, expr: "determine", regard: [0.8, 0]}), tenus: []} as AcT, -1, TP);
			const mere = tendre(mereP(t, {pos: [-38.2, 0, 11.2], lacet: -90, a: {brasD: [8, 8, 14], brasG: [86, 4, 8, 0, 0]}, expr: "determine", regard: [-0.8, 0]}), 1, TM);
			return <><Mur3 t={t} leger /><Ac {...papi} /><Ac {...mere} />
				<group position={[TP.x - 0.05, hy + 0.9, 11.2]} rotation={[0, -Math.PI / 2 + 0.75, 0]}><ValveNacree lettre="M" halo={joint * 0.2} echelle={2.3} /></group>
				<group position={[TM.x + 0.05, hy + 0.9, 11.2]} rotation={[0, Math.PI / 2 - 0.75, 0]}><ValveNacree lettre="A" halo={joint * 0.2} echelle={2.3} /></group>
				{joint > 0.2 && <group position={[SX, hy + 0.3, 11.2]}><Membrane p={[0, 0, 0]} t={t} k={joint} /></group>}</>;}},
	// ======================================== ligne 15 : on les avait séparés devant tout le monde, il fallait faire l'inverse
	{n: "15a", t: L(15) - 0.05, vue: {de: [-40.3, 6.0, 16.2], vers: [-40.5, 3.4, -2], a: [-40.5, 6.4, 15.6], aVers: [-40.5, 3.4, -4], fov: 58, flou: 1}, ...PL, ecl: AUBE_V, sujet: [-40.4, 4, 8], rayon: 14,
		jeu: ({t}) => <><Mur3 t={t} leger /><Foule t={t} lacet={() => 90} regard={[0, 0.0]} expr={() => "determine"} /><FouleEau t={t} expr="determine" /><LN t={t} n={{expr: "determine", regard: [-0.2, 0.1]}} l={{expr: "determine", regard: [0.2, 0.1]}} />
			<Ac {...papiP(t, 1)} /><Ac {...mereP(t)} /></>},
	{n: "15b", t: M(15, "Alors") - 0.05, vue: gros([LPX, 4.6, PLACE_Z], 62, 8.0, {fov: 29, flou: 3, pas: 1.2, tourne: -6, dy: 0}), ...PL, ecl: AUBE_V, sujet: [LPX, 4.7, PLACE_Z], rayon: 2.8,
		jeu: ({t}) => <><Mur3 t={t} leger /><Ac {...lP(t, {qui: "narr", expr: "determine", regard: [mx(0.1, 0.55, lis(k01(t, M(15, "l'inverse") - 0.5, M(15, "l'inverse")))), 0], a: {cou: [2, mx(-8, 6, lis(k01(t, M(15, "il"), M(15, "l'inverse")))), 0]}})} /></>},
	{n: "15c", t: M(15, "Devant") - 0.12, vue: gros([NPX, 4.5, PLACE_Z], -76, 8.2, {fov: 29, flou: 3, pas: 1.2, tourne: 4, dy: 0}), ...PL, ecl: AUBE_V, sujet: [NPX, 4.7, PLACE_Z], rayon: 2.8,
		jeu: ({t}) => <><Mur3 t={t} leger /><Ac {...nP(t, {expr: "determine", regard: [-0.6, 0.05], a: {cou: [2, 4, 0]}})} /></>},
	// ======================================== ligne 16 : j'ai passé ma main à travers le mur, Nina l'a prise, toute la ville nous regardait
	{n: "16a", t: L(16) - 0.05, vue: {de: [-40.8, 3.6, 16.2], vers: [-40.8, 3.2, 8], a: [-40.8, 3.5, 15.2], aVers: [-40.8, 3.2, 8], fov: 64, flou: 2}, ...PL, ecl: AUBE_V, sujet: [-40.8, 3.4, 8], rayon: 5,
		jeu: ({t}) => {const k = lis(k01(t, L(16), M(16, "travers") + 0.2));
			return <><Mur3 t={t} leger /><MembraneZ p={[SX, 3.6, 7.4]} t={t} k={0.3 + 0.7 * k} /><LumieresPlace i={6 + 5 * k} />
				<CoupleMur cl={-1} cf={1} l={nP(t, {pos: [mx(NPX - 0.2, NPX, k), 0, PLACE_Z], expr: "surpris"})} f={lP(t, {pos: [mx(LPX - 0.45, LPX, k), 0, PLACE_Z], qui: "narr", expr: "determine"})} /></>;}},
	{n: "16b", t: M(16, "Nina") - 0.08, vue: {de: [-40.8, 3.6, 15.2], vers: [-40.8, 3.3, 8], a: [-40.8, 3.5, 14.0], aVers: [-40.8, 3.3, 8], fov: 58, flou: 2}, ...PL, ecl: AUBE_V, sujet: [-40.8, 3.4, 8], rayon: 5,
		jeu: ({t}) => <><Mur3 t={t} leger /><MembraneZ p={[SX, 3.6, 7.4]} t={t} k={1} /><LumieresPlace i={10} /><LN t={t} n={{expr: "joie"}} l={{expr: "joie"}} /></>},
	{n: "16c", t: M(16, "Et") - 0.06, vue: {de: [-58.5, 9.6, 3], vers: [-40, 3.8, 8], a: [-57.5, 9.4, 4], aVers: [-40, 3.8, 8], fov: 46, flou: 1}, ...PL, ecl: AUBE_V, sujet: [-40.5, 4.4, 8], rayon: 9,
		jeu: ({t}) => <><Mur3 t={t} leger /><LumieresPlace i={8} /><GENS_PLACE t={t} expr="surpris" sans={["foule"]} /><Foule t={t} lacet={() => 90} sans={[6, 7]} expr={() => "surpris"} />
			<LN t={t} n={{expr: "joie"}} l={{expr: "joie"}} /></>},
	// ======================================== ligne 17 : papi pose sa main à côté de la mienne, la mère de Nina en face
	{n: "17a", t: L(17) - 0.05, vue: {de: [-40.8, 15, 16.4], vers: [-40.8, 3.2, 6.4], a: [-40.8, 14.5, 16.4], aVers: [-40.8, 3.2, 6.2], fov: 46, flou: 2}, ...PL, ecl: AUBE_V, sujet: [-40.8, 3.7, 9], rayon: 5,
		jeu: ({t}) => {const k = lis(k01(t, L(17), M(17, "côté")));
			return <><Mur3 t={t} leger /><MembraneZ p={[SX, 3.6, 7.4]} t={t} k={0.8} /><LumieresPlace i={8} z={7.4} /><LN t={t} n={{expr: "joie"}} l={{expr: "joie"}} />
				<CoupleMur cl={-1} cf={1} l={mereP(t, {pos: [NPX, 0, 4.9], expr: [[0, "triste"], [M(17, "mère"), "sourire"]] as never, a: {brasD: [90, 4, 8, 0, 0], brasG: [8, 8, 14]}, regard: [-0.8, 0.1]})} f={papiP(t, 1, {pos: [LPX, 0, 4.9], lacet: 90, expr: "triste", a: {brasG: [90, 4, 8, 0, 0], brasD: [8, 8, 14]}, regard: [0.8, 0.1]})} /></>;}},
	// ======================================== ligne 18 : puis le boulanger, les pompiers de l'eau, le homard
	{n: "18a", t: L(18) - 0.05, vue: {de: [-40.8, 4.2, -3.4], vers: [-40.8, 3.4, 4.6], a: [-40.8, 4.2, -2.6], aVers: [-40.8, 3.4, 4.6], fov: 46, flou: 2}, ...PL, ecl: AUBE_V, sujet: [LPX, 4.8, 4.6], rayon: 3,
		jeu: ({t}) => {const k = lis(k01(t, L(18), M(18, "boulanger") + 0.2));
			return <><Mur3 t={t} leger /><Ac {...tendre({nom: "Boulanger", t, ...BOULANGER, pos: [mx(-45.4, LPX, k), 0, 4.6], lacet: 90, a: {brasD: [8, 8, 14], brasG: [8, 8, 14]}, expr: [[0, "determine"], [M(18, "boulanger"), "sourire"]], regard: [0.8, 0.1]} as AcT, 1, new THREE.Vector3(SX, 3.0, 4.2))} />
				<LN t={t} n={{expr: "joie"}} l={{expr: "joie"}} /></>;}},
	{n: "18b", t: M(18, "Les") - 0.06, vue: {de: [-40.8, 11, -9], vers: [-40.8, 3.2, 1.5], a: [-40.8, 10.5, -8], aVers: [-40.8, 3.2, 1.5], fov: 44, flou: 2}, ...PL, ecl: AUBE_V, sujet: [-40.8, 3.4, 1.8], rayon: 5,
		jeu: ({t}) => <><Mur3 t={t} leger />
			{[[0.8, 3], [3.6, 4], [-2.0, 5]].map(([z, g], i) => <CoupleMur key={i} cl={-1} cf={1} l={{nom: "Pomp" + i, t, ...eau(pompier(g)), pos: [NPX, 0.1, z], lacet: -90, a: {brasD: [90, 4, 8, 0, 0], brasG: [8, 8, 14]}, expr: "determine", regard: [-0.8, 0.1]} as AcT} f={{nom: "FigS" + i, t, ...FS[i + 3], pos: [LPX, 0, z], lacet: 90, a: {brasG: [90, 4, 8, 0, 0], brasD: [8, 8, 14]}, expr: "surpris", regard: [0.8, 0.1]} as AcT} />)}</>},
	{n: "18c", t: M(18, "Le") - 0.1, vue: {de: [-37.0, 7.5, 0.0], vers: [-41, 3.3, 4.6], a: [-37.4, 7.2, 0.8], aVers: [-41, 3.3, 4.6], fov: 36, flou: 3}, ...PL, ecl: AUBE_V, sujet: [-40.4, 3.4, 4.6], rayon: 3,
		jeu: ({t}) => {const T = new THREE.Vector3(SX, 2.6, 4.6), serre = lis(k01(t, M(18, "homard") - 0.1, M(18, "homard") + 0.12));
			return <><Mur3 t={t} leger /><Homard p={[SX + 1.9, 2.1 + 0.1 * sin(t * 2), 5.5]} lacet={-90} t={t} taille={1.15} blase={1} />
				<Ac {...tendre({nom: "Boulanger", t, ...BOULANGER, pos: [LPX, 0, 4.6], lacet: 90, a: {brasD: [8, 8, 14], brasG: [8, 8, 14], taille: [0, -4 * serre, 0]}, expr: [[0, "sourire"], [M(18, "homard") + 0.05, "douleur"]] as never, regard: [0.6, -0.1]} as AcT, 1, T)} /></>;}},
	{n: "18d", t: M(18, "homard") + 0.3, vue: {de: [-40.8, 12.5, -17], vers: [-40.8, 3.0, 4], a: [-40.8, 11, -13], aVers: [-40.8, 3.0, 4], fov: 46, flou: 2}, ...PL, ecl: AUBE_V, sujet: [-41, 3.6, 8], rayon: 14, kf: lineaire,
		jeu: ({t}) => <><Mur3 t={t} leger />
			{[[8, 1], [10.8, 1], [4.6, 1], [13.6, 1], [1.8, 1], [-1.0, 1], [-3.8, 1], [-6.6, 1]].map(([z], i) => i < 2 ? null : <CoupleMur key={i} cl={-1} cf={1} l={{nom: "PE" + i, t, ...(i % 3 === 0 ? eau(pompier(i)) : FE[i % 8]), pos: [NPX, 0.1, z], lacet: -90, a: {brasD: [90, 4, 8, 0, 0], brasG: [8, 8, 14]}, expr: "joie", regard: [-0.8, 0.1]} as AcT} f={{nom: "PS" + i, t, ...FS[i % 8], pos: [LPX, 0, z], lacet: 90, a: {brasG: [90, 4, 8, 0, 0], brasD: [8, 8, 14]}, expr: "sourire", regard: [0.8, 0.1]} as AcT} />)}
			<LN t={t} n={{expr: "joie"}} l={{expr: "joie"}} />
			<CoupleMur cl={-1} cf={1} l={mereP(t, {pos: [NPX, 0, 10.8], a: {brasD: [90, 4, 8, 0, 0], brasG: [8, 8, 14]}, expr: "sourire"})} f={papiP(t, 1, {pos: [LPX, 0, 10.8], lacet: 90, a: {brasG: [90, 4, 8, 0, 0], brasD: [8, 8, 14]}, expr: "sourire"})} /></>},
	// ======================================== ligne 19 : le maire reste derrière ses barrières, il regarde sa voiture, pose un doigt
	{n: "19a", t: L(19) - 0.05, vue: gros([MAIRE_X, 4.8, MAIRE_Z], 40, 9.0, {fov: 34, flou: 3, pas: 1.0, tourne: -4, dy: 0.4}), ...PL, ecl: AUBE_V, sujet: [MAIRE_X, 4.9, MAIRE_Z], rayon: 3,
		jeu: ({t}) => <><Chantier t={t + 20} ouvriers={false} sacs={false} mAct={{a: {brasD: [14, 42, 100, 0, 0], brasG: [14, 42, 100, 0, 0], cou: [2, 0, 0]}, expr: "mepris", regard: [0.6, 0], humeur: "tendu"}} /></>},
	{n: "19b", t: M(19, "Il") - 0.06, vue: {de: [-37.5, 6.5, 4.5], vers: [-48.4, 2.8, -4.4], a: [-38, 6.2, 4.0], aVers: [-48.4, 2.8, -4.4], fov: 46, flou: 2}, ...PL, ecl: AUBE_V, sujet: [-48, 3, -4], rayon: 9,
		jeu: ({t}) => <><Chantier t={t + 20} ouvriers={false} sacs={false} mAct={{a: {brasD: [14, 42, 100, 0, 0], brasG: [14, 42, 100, 0, 0], cou: [12, mx(0, 36, lis(k01(t, M(19, "regardé") - 0.3, M(19, "regardé") + 0.3))), 0]}, expr: "mepris", regard: [-0.6, -0.6], humeur: "tendu"}} /></>},
	{n: "19c", t: M(19, "Et") - 0.1, vue: {de: [-43.6, 4.0, -7.4], vers: [-42.6, 3.8, 0.4], a: [-42.8, 3.9, -6.4], aVers: [-41.8, 3.8, 1.2], fov: 40, flou: 2}, ...PL, ecl: AUBE_V, sujet: [-42, 3.9, 1.2], rayon: 4,
		jeu: ({t}) => {const w = lis(k01(t, M(19, "Et") - 0.1, M(19, "posé"))), fin = lis(k01(t, M(19, "posé"), M(19, "posé") + 0.35));
			const T = new THREE.Vector3(SX, 3.55, mx(-0.2, 1.6, w));
			return <><Mur3 t={t} leger /><group position={[SX, 3.55, T.z]}><Membrane p={[0, 0, 0]} t={t} k={0.5 * fin} /></group>
				<Ac {...tendre({nom: "Maire", t, ...{...MAIRE, cheveux: "#2a2420"}, pos: [mx(MAIRE_X, -41.8, w), 0, mx(MAIRE_Z, 1.0, w)], lacet: mx(80, 90, w), a: {...pose("marcher", t, {vitesse: 0.9}), brasD: [8, 8, 14]}, parties: VIF.marche, expr: [[0, "mepris"], [M(19, "doigt"), "gene"]] as never, regard: [0.7, -0.1]} as AcT, -1, T)} /></>;}},
	{n: "19d", t: M(19, "posé") - 0.05, vue: {de: [-40.8, 3.9, -6.2], vers: [-40.8, 3.6, 1.6], a: [-40.8, 3.9, -5.6], aVers: [-40.8, 3.6, 1.6], fov: 38, flou: 2}, ...PL, ecl: AUBE_V, sujet: [-40.8, 3.6, 1.6], rayon: 3,
		jeu: ({t}) => {const fin = lis(k01(t, M(19, "posé"), M(19, "posé") + 0.35)), T = new THREE.Vector3(SX, 3.55, 1.6);
			return <><Mur3 t={t} leger /><MembraneZ p={[SX, 3.55, 1.6]} t={t} k={0.2 + 0.6 * fin} />
				<Ac {...tendre({nom: "Maire", t, ...{...MAIRE, cheveux: "#2a2420"}, pos: [-41.8, 0, 1.0], lacet: 90, a: {brasD: [8, 8, 14]}, expr: "gene", regard: [0.7, -0.1]} as AcT, -1, T)} /></>;}},
	// ======================================== ligne 20 : la fissure se referme, le mur ne s'écroule pas, il s'ouvre comme une porte
	{n: "20a", t: L(20) - 0.05, vue: {de: [-125, 215, 14], vers: [-40, 198, 3], a: [-122, 214, 14], aVers: [-40, 198, 3], fov: 70, flou: 0}, lum: "sable", ecl: CIEL_HAUT, lieu: {panneau: false}, sujet: null,
		jeu: ({t}) => <><Mur3 t={t} /><Fissure echelle={2.8} p={[SX - 0.3, 200, 3]} k={1 - lis(k01(t, L(20) + 0.1, M(20, "écroulé") - 0.2))} t={t} /></>},
	{n: "20b", t: M(20, "écroulé") - 0.35, vue: {de: [-53.5, 11, -6.5], vers: [-45, 4, 3.5], a: [-53, 10.5, -5.5], aVers: [-45, 4.2, 3.5], fov: 52, flou: 1}, ...PL, ecl: AUBE_V, sujet: [-46, 4.8, 4], rayon: 9,
		jeu: ({t}) => {const r = lis(k01(t, M(20, "écroulé") - 0.05, M(20, "écroulé") + 0.4));
			return <><Mur3 t={t} /><TraceLimite /><Foule t={t} lacet={() => 90} regard={[0, 0.5]} expr={() => "peur"} geste={() => ({taille: [-6 * r, 0, 0], cou: [-8, 0, 0]})} />
				<Ac {...papiP(t, 1, {pos: [mx(-44.2, -45.4, r), 0, 13]})} />
				<LN t={t} n={{expr: "surpris"}} l={{expr: "surpris", pos: [mx(LPX, LPX - 0.0, r), 0, PLACE_Z]}} /></>;}},
	{n: "20c", t: T_ARC - 0.2, vue: {de: [-52.5, 5.6, 13.5], vers: [SX, 5.2, PLACE_Z], a: [-49.5, 5.4, 12.5], aVers: [SX, 5.2, PLACE_Z], fov: 44, flou: 1}, ...PL, ecl: AUBE_V, sujet: [SX - 1, 5.6, PLACE_Z], rayon: 10,
		jeu: ({t}) => {const a = arcK(t); return <><Mur3 t={t} arc={a} /><VilleEauDerriere t={t} k={a} /><LumiereArche t={t} k={a} /><PoissonsArche t={t} />
			<Foule t={t} lacet={() => 90} sans={[6, 7]} regard={[0, 0.3]} expr={() => "surpris"} /><LN t={t} n={{expr: "surpris"}} l={{expr: "surpris"}} /></>;}},
	{n: "20d", t: M(20, "Comme") - 0.12, vue: {de: [-52, 11.5, -1.5], vers: [SX + 3, 4.2, 8.4], a: [-50, 10.5, 0], aVers: [SX + 3, 4.2, 8.4], fov: 46, flou: 1}, ...PL, ecl: AUBE_V, sujet: [SX, 5.4, PLACE_Z], rayon: 12,
		jeu: ({t}) => <><Mur3 t={t} arc={1} /><VilleEauDerriere t={t} k={1} /><LumiereArche t={t} k={1} /><PoissonsArche t={t} />
			<Foule t={t} lacet={() => 90} sans={[2, 4, 6, 7, 8]} regard={[0, 0.2]} expr={() => "surpris"} /><FouleEau t={t} expr="surpris" sans={[0, 1, 4, 2, 5, 7]} />
			<LN t={t} n={{expr: "joie"}} l={{expr: "joie"}} /></>},
	// ======================================== ligne 21 : une porte dans le mur, elle ne s'ouvre que pour deux mains
	{n: "21a", t: L(21) - 0.05, vue: {de: [-52.5, 6.4, 2.5], vers: [SX, 4.6, PLACE_Z], a: [-50.5, 6.4, 3.5], aVers: [SX, 4.6, PLACE_Z], fov: 50, flou: 1}, lum: "sable", ecl: MATIN, lieu: {panneau: false}, sujet: [SX - 4, 4, PLACE_Z], rayon: 12,
		jeu: ({t}) => <><Mur3 t={t} arc={1} /><VilleEauDerriere t={t} k={1} /><LumiereArche t={t} k={1} /><PoissonsArche t={t} />
			{[[0, 1], [1.7, -1], [3.4, 1]].map(([dt, sens], i) => {const u = k01(t, L(21) + dt * 0.6 - 0.2, L(21) + dt * 0.6 + 3.8), x = sens > 0 ? mx(-58, -24, u) : mx(-24, -58, u), zc = PLACE_Z + (i - 1) * 0.0;
				return u > 0 && u < 1 ? <Couple key={i} cl={sens > 0 ? 1 : -1} cf={sens > 0 ? -1 : 1} l={{nom: "Mp" + i, t, ...FS[i], pos: [x, 0, zc + 1.9 * sens], lacet: sens * 90, a: {...pose("marcher", t + i * 0.3, {vitesse: 0.8}), brasG: [4, 19, 4, 0, 0], brasD: [4, 19, 4, 0, 0]}, parties: VIF.marche, expr: "joie"} as AcT} f={{nom: "Mq" + i, t, ...FE[i], pos: [x, 0, zc - 1.9 * sens], lacet: sens * 90, a: {...pose("marcher", t + i * 0.3 + 0.5, {vitesse: 0.8})}, parties: VIF.marche, expr: "sourire"} as AcT} /> : null;})}
			<Foule t={t} lacet={() => 90} sans={[0, 1, 2, 3, 4, 5, 6, 7]} expr={() => "joie"} />
			<Ac {...papiP(t, 1, {pos: [-46.5, 0, 17.5], lacet: 120, expr: "sourire", regard: [0.4, 0]})} /></>},
	{n: "21b", t: M(21, "Elle") - 0.1, vue: gros([SX + 1.4, 4.6, PLACE_Z], -92, 7.4, {fov: 28, flou: 3, pas: 1.0, tourne: 4, dy: 0.0}), lum: "sable", ecl: MATIN, lieu: {panneau: false}, sujet: [SX + 1.4, 4.7, PLACE_Z], rayon: 3,
		jeu: ({t}) => <><Mur3 t={t} arc={1} /><VilleEauDerriere t={t} k={1} /><LumiereArche t={t} k={1} />
			<Ac {...nP(t, {pos: [SX + 1.5, 0, PLACE_Z], a: {brasD: [74, 34, 6, 0, 8], brasG: [8, 8, 14], cou: [0, 0, 3 * sin(t * 1.2)]}, expr: "sourire", regard: [-0.6, 0], humeur: "joyeux"})} /></>},
	// ======================================== ligne 22 : Nina « Tu viens ? »
	{n: "22a", t: L(22) - 0.1, vue: gros([SX + 1.5, 4.6, PLACE_Z], -84, 6.4, {fov: 26, flou: 3, pas: 1.2, tourne: 3, dy: 0.0}), lum: "sable", ecl: MATIN, lieu: {panneau: false}, sujet: [SX + 1.5, 4.7, PLACE_Z], rayon: 2.6,
		jeu: ({t}) => <><Mur3 t={t} arc={1} /><VilleEauDerriere t={t} k={1} /><LumiereArche t={t} k={1} /><ParoleNina t={t} bouche={[SX + 0.88, 3.95, PLACE_Z - 0.1]} />
			<Ac {...nP(t, {pos: [SX + 1.5, 0, PLACE_Z], qui: "nina", a: {brasD: [74, 34, 6, 0, 8], brasG: [8, 8, 14], ...teteN(t, 22)}, expr: [[0, "sourire"], [M(22, "Tu") + 0.45, "joie"]] as never, regard: [-0.6, 0], humeur: "joyeux"})} /></>},
	// ======================================== ligne 23 : ce matin, sur le rocher, sous le cœur de 1526, un nouveau cœur L + N
	{n: "23a", t: L(23) - 0.05, vue: {de: [-9.2, 3.4, -152.5], vers: [-1.6, 1.4, -162.0], a: [-5.8, 2.4, -157.5], aVers: [CX, 0.95, CZZ], fov: 40, flou: 2}, lum: "sable", ecl: MATIN, lieu: {panneau: false, sansCoeur: true, barrieres: true}, sujet: [CX, 0.9, CZZ], rayon: 3,
		jeu: ({t}) => <><CoeurRocher vieux={1} /></>},
	{n: "23b", t: M(23, "sous") - 0.1, vue: {de: [-3.9, 1.5, -163.5], vers: [CX, CY + 0.15, CZZ], a: [-3.5, 0.95, -163.3], aVers: [CX, CY - 0.3, CZZ], fov: 28, flou: 3}, lum: "sable", ecl: MATIN, lieu: {panneau: false, sansCoeur: true}, sujet: [CX, CY - 0.1, CZZ], rayon: 2.2,
		jeu: ({t}) => <><CoeurRocher vieux={1} ln={lis(k01(t, M(23, "nouveau") - 0.1, M(23, "nouveau") + 0.45))} /></>},
	// ======================================== ligne 24 : et en dessous, une date qui n'est pas encore arrivée
	{n: "24a", t: L(24) - 0.05, vue: {de: [-2.5, 0.9, -162.4], vers: [CX, 0.3, CZZ], a: [-2.9, 1.5, -162.4], aVers: [CX - 0.5, 0.03, CZZ], fov: 70, flou: 3}, lum: "sable", ecl: MATIN, lieu: {panneau: false, sansCoeur: true}, sujet: [CX - 0.3, 0.1, CZZ], rayon: 2,
		jeu: ({t}) => <><CoeurRocher vieux={1} ln={1} date={lis(k01(t, L(24), M(24, "date") + 0.2))} /></>},
];
PLANS.forEach((p, i) => {if (i > 0 && p.t < PLANS[i - 1].t) throw new Error(`plans dans le désordre : ${PLANS[i - 1].n} → ${p.n}`);});
// ---------------------------------------------------------------- scène
const w = (q: V3) => V(q[0] + MUR.O[0], q[1] + MUR.O[1], q[2] + MUR.O[2]);
const Scene: React.FC<{t: number}> = ({t: tv}) => {
	const pret = usePret4();
	const t = Math.min(tv, T_FIGE);
	let i = 0; for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j;
	const p = PLANS[i]; CUR = p.n; const fin = i + 1 < PLANS.length ? PLANS[i + 1].t : T_FIGE + 0.5, d = t - p.t, k = d / (fin - p.t);
	// caméra à la main (bruit lent) + secousses (mur qui se lève, impact de la goutte, foule qui recule, arche)
	const hn = (g: number, am: number): V3 => [bruit(t * 0.9, g) * am, bruit(t * 1.1, g + 3) * am * 0.8, bruit(t * 0.8, g + 6) * am];
	const od = hn(1, 0.07), ov = hn(5, 0.1);
	const ad = (q: V3, o: V3): V3 => [q[0] + o[0], q[1] + o[1], q[2] + o[2]];
	const vue: Vue4 = {de: w(ad(p.vue.de, od)), vers: w(ad(p.vue.vers, ov)), a: p.vue.a ? w(ad(p.vue.a, od)) : undefined, aVers: p.vue.aVers ? w(ad(p.vue.aVers, ov)) : undefined, fov: p.vue.fov, flou: p.vue.flou, penche: p.vue.penche};
	if (p.n === "7b") vue.secousse = 0.2 * lis(k01(t, T_MUR, T_MUR + 0.25));
	if (p.n === "7c") vue.secousse = 0.1 * (1 - lis(k01(t, T_7C, T_7C + 0.9)));
	if (p.n === "9b") vue.secousse = 0.07 * lis(k01(t, M(8, "réveillé") - 0.2, M(8, "réveillé") + 0.1));
	if (p.n === "11b") vue.secousse = 0.24 * Math.exp(-6 * Math.max(0, t - T_IMP)) * (t >= T_IMP ? 1 : 0);
	if (p.n === "11c") vue.secousse = 0.08 * Math.exp(-4 * Math.max(0, t - T_IMP));
	if (p.n === "20b") vue.secousse = 0.1 * lis(k01(t, M(20, "écroulé") - 0.1, M(20, "écroulé") + 0.2)) * (1 - 0.5 * lis(k01(t, M(20, "écroulé") + 0.3, M(20, "écroulé") + 1)));
	if (p.n === "20c") vue.secousse = 0.06 * lis(k01(t, T_ARC, T_ARC + 0.3)) * (1 - lis(k01(t, T_ARC + 0.8, T_ARC + 1.8)));
	const kc = (p.kf ?? vif)(Math.min(1, k));
	const cam = cibleVue(vue, kc);
	const sujet = p.sujet === null ? null : p.sujet ? w(p.sujet) : cam;
	const base = ECL_MUR[p.lum ?? "sable"];
	const ecl = {...base, ...(p.ecl ?? {}), etal: {...(base.etal ?? {}), ...(p.ecl?.etal ?? {})}};
	const lieu = typeof p.lieu === "function" ? p.lieu(t) : p.lieu ?? {};
	return (<>
		<Cam4 v={vue} k={kc} t={t} />
		<Eclairage4 amb="jour" {...ecl} cible={(sujet ?? cam).toArray() as V3} sujets={sujet ? [sujet] : []} rayon={p.rayon ?? 3} flou={p.vue.flou ?? 0} net={sujet ?? cam} {...(getInputProps() as Partial<Eclairage4Props>)} />
		<group position={MUR.O}>
			<LieuMurEau t={t} {...lieu} />
			{pret && <HumeurCtx.Provider value={humeurDe(t)}>{p.jeu({t, d, k, dur: fin - p.t})}</HumeurCtx.Provider>}
		</group>
	</>);
};

// ---------------------------------------------------------------- sous-titres
const AFF: [string[], string][] = [[["mille", "cinq", "cent", "vingt-six"], "1526"]];
/** Mots jaunes : 1526, chagrin, Martin, Anaïs, devant tout le monde, porte, date ; Nina en rose. */
const JAUNE = /^(1526|chagrin|Martin|Anaïs|porte|date)$/i;
const MOTS: Mot[] = (() => {
	const out: Mot[] = [];
	for (let i = 0; i < MT.length; i++) {
		const f = AFF.find(([ws]) => ws.every((x, j) => MT[i + j] && MT[i + j].ligne === MT[i].ligne && MT[i + j].mot === x));
		if (f) {out.push({mot: f[1], debut: MT[i].debut, fin: MT[i + f[0].length - 1].fin, ligne: MT[i].ligne, fp: MT[i + f[0].length - 1].fp}); i += f[0].length - 1;} else out.push(MT[i]);
	}
	return out;
})();
type Bloc = {m: string; debut: number; fin: number; ligne: number; jaune?: boolean};
const BLOCS: Bloc[] = (() => {
	const out: Bloc[] = [];
	for (let i = 0; i < MOTS.length; i++) {
		const a = MOTS[i], b = MOTS[i + 1];
		if (b && !a.fp && b.ligne === a.ligne && a.mot.length + b.mot.length <= 10 && b.debut - a.fin < 0.25) {out.push({m: `${a.mot} ${b.mot}`, debut: a.debut, fin: b.fin, ligne: a.ligne}); i++;}
		else out.push({m: a.mot, debut: a.debut, fin: a.fin, ligne: a.ligne});
	}
	// « devant tout le monde » (deux fois) : tout le groupe en jaune, jusqu'à la fin de la phrase
	let dev = false;
	const MW = MOTS;
	out.forEach((b) => {
		const w = b.m.split(" ");
		const fpB = MW.some((q) => q.ligne === b.ligne && Math.abs(q.fin - b.fin) < 1e-6 && q.fp);
		if (b.ligne === 15) {if (w.some((x) => /^devant$/i.test(x))) dev = true; if (dev) b.jaune = true; if (dev && fpB) dev = false;}
	});
	return out;
})();
const COUL: [RegExp, string][] = [[/1526|chagrin|Martin|Anaïs|\bporte\b|\bdate\b/i, "#ffd93b"], [/^nina$/i, "#ff9ad0"]];
const SousTitres: React.FC<{f: number}> = ({f}) => {
	const t = f / 30;
	let j = -1; for (let q = 0; q < BLOCS.length; q++) if (t >= BLOCS[q].debut - 0.03) j = q; else break;
	if (j < 0 || t > T_NOIR) return null;
	const b = BLOCS[j], suiv = BLOCS[j + 1];
	if (t > Math.min(b.fin + 0.55, suiv ? suiv.debut : 1e9)) return null;
	let pi = 0; for (let q = 0; q < PLANS.length; q++) if (Math.min(t, T_FIGE) >= PLANS[q].t) pi = q;
	const s = interpolate(spring({frame: Math.round((t - b.debut) * 30), fps: 30, config: {damping: 12, stiffness: 260, mass: 0.5}}), [0, 1], [0.7, 1]);
	const c = b.jaune ? "#ffd93b" : COUL.find(([r]) => r.test(b.m))?.[1] ?? "#ffffff";
	return (
		<AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: PLANS[pi].st ?? 1250}}>
			<div style={{transform: `scale(${s})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 104, lineHeight: 1, color: c, WebkitTextStroke: "16px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", textAlign: "center", maxWidth: 1000}}>{b.m}</div>
		</AbsoluteFill>
	);
};
/** Noir sec après la fissure. */
const Voiles: React.FC<{t: number}> = ({t}) => t >= T_NOIR ? <AbsoluteFill style={{backgroundColor: "#000"}} /> : null;

/** Étalonnage du souvenir : sépia (filtre CSS sur le canevas), vignette brun-doré, grain, fondu blanc d'entrée. */
const GRAIN = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.5 0 0 0 0 0.4 0 0 0 0 0.3 0 0 0 1.6 -0.35'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";
const rendu = (t: number) => {
	const s = sepiaDe(t), f = Math.round(t * 30), b = blancDe(t);
	return (<>
		<div style={{position: "absolute", inset: 0, filter: s > 0.001 ? `sepia(${s}) saturate(${1 - 0.3 * s}) contrast(${1 + 0.08 * s}) brightness(${1 + 0.05 * s}) hue-rotate(${-4 * s}deg)` : undefined}}>
			<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
				<Scene t={t} />
			</ThreeCanvas>
		</div>
		{s > 0.001 && <>
			<AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 46%, rgba(60,36,10,0) 38%, rgba(48,26,6,${0.68 * s}) 100%)`}} />
			<AbsoluteFill style={{backgroundImage: GRAIN, backgroundSize: "240px 240px", backgroundPosition: `${(f * 53) % 240}px ${(f * 97) % 240}px`, opacity: 0.2 * s, mixBlendMode: "overlay"}} />
		</>}
		{b > 0.002 && <AbsoluteFill style={{backgroundColor: "#fff", opacity: b}} />}
	</>);
};
export const MurEauP3: React.FC = () => {
	const f = useCurrentFrame(), t = f / 30;
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<Sequence from={0} durationInFrames={Math.round(FIN * 30)}>
				{rendu(t)}
				<Voiles t={t} />
				<SousTitres f={f} />
			</Sequence>
			<Audio src={staticFile(`ep/${SLUG}/voice.mp3`)} />
			{/* sans musique (règle de la chaîne) : voix et bruitages seulement */}
			<Audio src={staticFile(`ep/${SLUG}/bruitages.mp3`)} />
			<Sequence from={Math.round(FIN * 30)} durationInFrames={DUREE_CARTON_FIN}>
				<CartonFin fond={`ep/${SLUG}/fond-carton.jpg`} suite="FIN… ?" partie={null} titre="C'est quoi, cette date, d'après toi ?" tailleTitre={104} />
			</Sequence>
		</AbsoluteFill>
	);
};

/** Relecture : sans props, images 0…N-1 à 12 %, N…2N-1 à 50 %, 2N…3N-1 à 92 % de chaque plan ; `liste` = [[n° du plan, instant 0…1], …] ;
 * `pas` = une image tous les `pas` secondes ; `sansTexte` (image sans sous-titres, pour le fond du carton). */
export const N_RELECTURE_MUREAU_P3 = PLANS.length * 3;
export const PLANS_MUREAU_P3 = PLANS.map((p) => ({n: p.n, t: p.t}));
const POS3 = [0.12, 0.5, 0.92];
export const RelectureMurEauP3: React.FC<{pos?: number; liste?: [string, number][]; pas?: number; t0?: number; sansTexte?: boolean}> = ({pos, liste, pas, t0 = 0, sansTexte}) => {
	const f = useCurrentFrame(), N = PLANS.length;
	let i = f % N, u = pos ?? POS3[Math.floor(f / N) % 3];
	if (liste) {const e = liste[Math.min(f, liste.length - 1)]; i = Math.max(0, PLANS.findIndex((q) => q.n === e[0])); u = e[1];}
	let t = 0;
	if (pas) {t = Math.min(t0 + f * pas, T_FIGE); i = 0; for (let j = 0; j < N; j++) if (t >= PLANS[j].t) i = j; u = (t - PLANS[i].t) / ((i + 1 < N ? PLANS[i + 1].t : T_FIGE + 0.5) - PLANS[i].t);}
	else {const a = PLANS[i].t, b = i + 1 < N ? PLANS[i + 1].t : T_FIGE + 0.5; t = a + (b - a) * u;}
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			{rendu(t)}
			{!sansTexte && <><SousTitres f={Math.round(t * 30)} />
				<div style={{position: "absolute", top: 40, left: 40, fontSize: 90, fontFamily: "Outfit", fontWeight: 900, color: "#fff", WebkitTextStroke: "8px #000", paintOrder: "stroke fill"}}>{PLANS[i].n}<span style={{fontSize: 50}}> {Math.round(u * 100)}%</span></div></>}
		</AbsoluteFill>
	);
};