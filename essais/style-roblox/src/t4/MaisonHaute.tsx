// « La maison la plus haute » partie 1 (v19-maison-haute-p1, chaîne ville-absurde, 22/12/2026). Kit t4, 9:16, 30 i/s, ~93 s, sans carton (coupe sèche).
// Plan de fabrication : episodes/v19-maison-haute-p1/plan-fabrication.md. Une seule horloge : la voix (lignes.json / mots.json). Voix off : Léo ne parle pas à l'image (bouches fermées).
// Décor LieuMaisonHaute / ManoirsMaisonHaute (repères `MH`), troupe TroupeMaisonHaute, objets bibliotheque/three/objets/.
// STRUCTURE (lot A = plans 1a à 15a, lot B = 16a à 30b) :
//  - `PLANS` : un objet par plan, rangés dans l'ordre. LOT A se termine à la ligne « // ====== FIN LOT A ». Le lot B AJOUTE ses plans juste après (avant `];`) et
//    met `LOT_B_FAIT = true` (sinon le dernier plan du lot A finit à `FIN_LOT_A` et la scène se fige). Chaque plan : {n, t, vue (ou fonction de t), kf, lum, lieu (ou fonction de t),
//    zones, sujet, rayon, st (y des sous-titres), jeu: ({t, d, k, dur}) => JSX}. Les acteurs se posent avec `<Ac {...leo(t, {…})} />` (helpers `leo`, `sami`, `merge`).
//  - horloges `L(i, k)` / `M(i, "mot")` (lignes et mots de `lignes.json` / `mots.json`), `gros()` (gros plan), `lineaire` / `vif` (rythme caméra).
//  - `tendre(acteur, cote, cible, 0)` = IK de la paume (copiée de CordeP2) ; `jambeVers` = IK de jambe ; l'échelle (11c) est un exemple complet de contacts main/pied.
//  - bruitages : `AVEC_BRUITAGES` (false tant que `bruitages.mp3` n'existe pas ; le lot B le passe à true après `feuille.py` + compose).
import React, {useMemo} from "react";
import {AbsoluteFill, Audio, Sequence, getInputProps, interpolate, spring, staticFile, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Angles4, Perso4Props, Tenue4, repereMain4, squelette4, usePret4} from "./Perso4";
import {Vif} from "./PersoVif4";
import {PersoVifDoux, propsVifDoux} from "./VifDoux";
import {Humeur, Partie, VIF, bruit, ressortT} from "./Anim4";
import {Cam4, V3, Vue4} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {CAB, ECL_MH, ECRANS_MH, Etat, LieuMaisonHaute, MH, N_ECRANS, MH_ESPACE, PropsMaisonHaute, TOURS, yCabine} from "./LieuMaisonHaute";
import {HALL} from "./ManoirsMaisonHaute";
import {LEO_BAS, SAMI, VIGILE, VIGILE_REFLET, MILLIARDAIRE, MILLIARDAIRE_COUPE, ENFANTS_RICHES, HABITANTS_BAS, BALAYEUSE, VIEUX_BIDON, MERE_BALCON, ENFANT_BALCON, poseCoucou, foule} from "./TroupeMaisonHaute";
import {habitantBas} from "./TroupeMaisonHaute";
import {pose, poser, melanger} from "./Poses4";
import {matUni} from "./Mat4";
import {Foule, Place} from "./Archi4";
import {alea} from "./Tex4";
import {CleOr, EcranGeant} from "./AccessoiresMaisonHaute";
import {CoupeVerre} from "../../../../bibliotheque/three/objets/ObjetsHauteur";
import {Dinosaure} from "../../../../bibliotheque/three/objets/Dinosaure";
import {CabineAscenseur, EchelleCassee, barreauxEchelle} from "../../../../bibliotheque/three/objets/ObjetsHauteur";
import {Mouette} from "../../../../bibliotheque/three/objets/ObjetsAltitude";
import mots from "../../episodes/v19-maison-haute-p1/mots.json";
import bouches from "../../episodes/v19-maison-haute-p1/bouche.json";
import lignesVoix from "../../episodes/v19-maison-haute-p1/lignes.json";

const SLUG = "v19-maison-haute-p1";
/** Passer à true quand `episodes/v19-maison-haute-p1/bruitages.mp3` existe (lot B). */
const ES = (x: number, y: number, z: number): V3 => [MH.espace.O[0] + x, MH.espace.O[1] + y, MH.espace.O[2] + z];
const AVEC_BRUITAGES = true;
/** Passer à true quand le lot B a ajouté ses plans. */
const LOT_B_FAIT = true;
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
const NL = LG.length - 1;
const T_FIN = LG[NL].fin + 0.5;                        // coupe sèche 0,5 s après le dernier mot
export const DUREE_MAISONHAUTE = Math.round(T_FIN * 30) / 30;
/** Fin du lot A (début de la ligne 15) : dernier instant des plans 1a à 15a. */
export const FIN_LOT_A = L(15) - 0.02;
export const FRAMES_LOT_A = Math.round(FIN_LOT_A * 30);
const T_FIN_PLANS = LOT_B_FAIT ? T_FIN : FIN_LOT_A;
const rad = THREE.MathUtils.degToRad;
const deg = THREE.MathUtils.radToDeg;
const cl = THREE.MathUtils.clamp;
const k01 = (t: number, a: number, b: number) => cl((t - a) / (b - a), 0, 1);
const lis = (k: number) => k * k * (3 - 2 * k);
const mx = (a: number, b: number, s: number) => a + (b - a) * s;
const sin = Math.sin, cos = Math.cos;
const hh = React.createElement;
// ---------------------------------------------------------------- caméra
type Vue = {de: V3; vers: V3; a?: V3; aVers?: V3; fov?: number; flou?: number; penche?: number; far?: number; near?: number; secousse?: number};
const invLis = (u: number) => 0.5 - Math.sin(Math.asin(1 - 2 * cl(u, 0, 1)) / 3);
const vif = (k: number) => invLis(1 - Math.pow(1 - cl(k, 0, 1), 1.7));
const lineaire = (k: number) => invLis(k);
/** Gros plan : caméra à `d` du point visé, côté `az` (degrés, 0 = +z ; az = lacet du personnage → de face), qui s'approche de `pas`. */
const gros = (c: V3, az: number, d = 9, o: {fov?: number; flou?: number; dy?: number; pas?: number; vy?: number; tourne?: number; penche?: number} = {}): Vue => {
	const s = sin(rad(az)), co = cos(rad(az)), dy = o.dy ?? 0.2, pas = o.pas ?? 0.9, vers: V3 = [c[0], c[1] + (o.vy ?? 0), c[2]];
	const az2 = az + (o.tourne ?? 0), s2 = sin(rad(az2)), c2 = cos(rad(az2));
	return {de: [c[0] + s * d, c[1] + dy, c[2] + co * d], vers, a: [c[0] + s2 * (d - pas), c[1] + dy, c[2] + c2 * (d - pas)], fov: o.fov ?? 32, flou: o.flou ?? 3, penche: o.penche};
};
// ---------------------------------------------------------------- voix off : aucune bouche ne bouge (Léo est le narrateur)
const autoParties = (a?: Angles4): readonly Partie[] => {
	if (!a) return VIF.debout;
	const j = (x?: number | number[]) => (Array.isArray(x) ? Math.abs(x[0] ?? 0) + Math.abs(x[1] ?? 0) : Math.abs(x ?? 0));
	return j(a.jambeD) + j(a.jambeG) > 24 || Math.abs(a.racine?.[1] ?? 0) > 6 ? VIF.haut : VIF.debout;
};
type AcP = Omit<Perso4Props, "parle" | "nom"> & Vif & {nom: string};
type Cote = "brasD" | "brasG";
type AcT = AcP & {tenus?: Cote[]};
const humeurDe = (_t: number): Humeur => "calme";
const argsAc = ({vif, humeur, parties, tenus, ...p}: AcT, hc: Humeur): Perso4Props & Vif => {
	const lev = (x?: number | number[]) => Math.abs(Array.isArray(x) ? x[0] ?? 0 : x ?? 0);
	const levee = !!p.a && (lev(p.a.brasD) > 50 || lev(p.a.brasG) > 50);
	let pa: readonly Partie[] = parties === VIF.assis ? (["cou", "taille", "epaules"] as Partie[]) : parties ?? (levee ? VIF.souffle : autoParties(p.a));
	if (tenus) pa = pa.filter((x) => !tenus.includes(x as Cote));
	return {ampl: 0.6, parties: pa, vif: Math.max(vif ?? 1.45, levee ? 1.0 : 1.3), humeur: humeur ?? hc, ...p, parle: 0} as Perso4Props & Vif;
};
const HumeurCtx = React.createContext<Humeur>("calme");
const Ac: React.FC<AcT> = (p) => {const hc = React.useContext(HumeurCtx); return <PersoVifDoux {...argsAc(p, hc)} />;};

// ---------------------------------------------------------------- acteurs : helpers
const merge = (b: AcT, o: Partial<AcT>): AcT => ({...b, ...o, a: {...b.a, ...(o.a ?? {})}} as AcT);
/** Léo d'en bas (voix off : bouche fermée). `pos` = pieds, `lacet` 0 = face +z. */
const leo = (t: number, o: Partial<AcT> = {}): AcT => merge({nom: "Leo", t, ...LEO_BAS, pos: MH.bas, lacet: 0, expr: "neutre", regard: [0, 0], humeur: "attentif"} as AcT, o);
const sami = (t: number, o: Partial<AcT> = {}): AcT => merge({nom: "Sami", t, ...SAMI, pos: [0, 0, 0], lacet: 0, expr: "sourire", regard: [0, 0], humeur: "joyeux"} as AcT, o);
const fig = (nom: string, T: Tenue4, t: number, o: Partial<AcT> = {}): AcT => merge({nom, t, ...T, pos: [0, 0, 0], lacet: 0, expr: "neutre", regard: [0, 0]} as AcT, o);
const marche = (t: number, ph = 0): Angles4 => pose("marcher", t + ph);
const cou = (p: number, y = 0, r = 0): Angles4 => ({cou: [p, y, r]});
const REST: number[] = [8, 8, 14, 0, 4];
const mixB = (r: number[], c: number[], k: number) => r.map((v, i) => v + ((c[i] ?? 0) - v) * k) as unknown as Angles4["brasD"];
const imp = (t: number, t0: number, f = 3.4, z = 0.38) => ressortT(t - t0, f, z);
/** Léo hausse les épaules (9a). */
const hausse = (t: number, t0: number): Angles4 => {
	const e = imp(t, t0, 3.6, 0.35) * (1 - lis(k01(t, t0 + 0.9, t0 + 1.6)));
	return {epaules: [0, 0.3 * e], brasD: mixB(REST, [22, 28, 58, 0, 0], e), brasG: mixB(REST, [22, 28, 58, 0, 0], e), cou: [0, 0, 11 * e]};
};

// ---------------------------------------------------------------- IK de jambe (plan sagittal, continue : aucune décision sur le résultat)
/** Pose la jambe `cote` pour que la cheville aille en `T` (monde) : cuisse et tibia de 0,9 × taille ; renvoie `f` avec la jambe réglée. La hanche vient du squelette (la position de la hanche ne dépend pas des angles de jambe). */
const jambeVers = (f: AcT, cote: 1 | -1, T: THREE.Vector3, cheville = 0): AcT => {
	const cle = cote < 0 ? "jambeD" : "jambeG";
	const f0: AcT = {...f, a: {...f.a, jambeD: [0, 0, 0, 0], jambeG: [0, 0, 0, 0]}};
	const sq = squelette4(propsVifDoux(argsAc(f0, "calme"))), Hh = sq.jambes[cote > 0 ? 0 : 1].hanche;
	const fx = sin(rad(f.lacet)), fz = cos(rad(f.lacet)), d = T.clone().sub(Hh), df = d.x * fx + d.z * fz, dv = -d.y;
	const L1 = 0.9 * (f.taille ?? 1), D = cl(Math.hypot(df, dv), 0.45 * L1, 2 * L1 - 0.01);
	const gam = Math.acos(cl((2 * L1 * L1 - D * D) / (2 * L1 * L1), -1, 1)), flex = Math.PI - gam;
	const al = Math.acos(cl(D / (2 * L1), -1, 1));
	const theta = Math.atan2(df, dv) + al;
	return {...f, a: {...f.a, [cle]: [-deg(theta), deg(flex), cheville, 0]} as Angles4};
};

// ---------------------------------------------------------------- objets locaux (tout en JSX stable, matériaux en cache)
const Bidon: React.FC<{p: V3; c?: string; h?: number}> = ({p, c = "#2e66b4", h = 1.5}) => <group position={p}>
	<mesh material={matUni(c, 0.45)} position={[0, h / 2, 0]} castShadow><cylinderGeometry args={[1, 1, h, 16]} /></mesh>
	<mesh material={matUni("#1c3a78", 0.5)} position={[0, h * 0.3, 0]}><cylinderGeometry args={[1.02, 1.02, 0.12, 16]} /></mesh>
	<mesh material={matUni("#1c3a78", 0.5)} position={[0, h * 0.7, 0]}><cylinderGeometry args={[1.02, 1.02, 0.12, 16]} /></mesh>
</group>;
/** Balai (manche le long de -y depuis la main, poils au bout) : à passer en `objetD`/`objetG` (repère de la main). */
const Balai: React.FC = () => <group position={[0, -0.2, 0.15]} rotation={[0, 0, 0]}>
	<mesh material={matUni("#9a7040", 0.8)} position={[0, -0.9, 0]}><cylinderGeometry args={[0.07, 0.07, 3.2, 8]} /></mesh>
	<mesh material={matUni("#d8b050", 0.9)} position={[0, -2.6, 0]}><boxGeometry args={[1.1, 0.55, 0.35]} /></mesh>
</group>;
const Arrosoir: React.FC = () => <group position={[0, -0.35, 0.3]}>
	<mesh material={matUni("#3a9a5a", 0.5, 0.3)} position={[0, 0, 0]}><cylinderGeometry args={[0.38, 0.34, 0.6, 12]} /></mesh>
	<mesh material={matUni("#3a9a5a", 0.5, 0.3)} position={[0, 0.2, 0.55]} rotation={[1.0, 0, 0]}><cylinderGeometry args={[0.05, 0.09, 0.95, 8]} /></mesh>
</group>;
/** Bouée ronde (anneau gonflable) posée à plat sur l'eau : centre en `p`, rayon `R`, couleurs en bandes. */
const Bouee: React.FC<{p: V3; R?: number; c?: string; tube?: number}> = ({p, R = 2.2, c = "#ff7a2a", tube = 0.75}) => <group position={p}>
	<mesh material={matUni(c, 0.35)} rotation={[Math.PI / 2, 0, 0]} castShadow><torusGeometry args={[R, tube, 12, 28]} /></mesh>
	{[0, 1, 2, 3].map((i) => <mesh key={i} material={matUni("#ffffff", 0.4)} position={[cos(i * 1.571 + 0.6) * R, 0, sin(i * 1.571 + 0.6) * R]} rotation={[0, -(i * 1.571 + 0.6), 0]}><boxGeometry args={[0.7, tube * 2.02, tube * 2.02]} /></mesh>)}
</group>;
const Journal: React.FC<{p: V3; ry?: number}> = ({p, ry = 0}) => <group position={p} rotation={[-0.15, ry, 0]}>
	<mesh material={matUni("#e8e4d8", 0.9)}><boxGeometry args={[1.9, 2.3, 0.06]} /></mesh>
	{[0.6, 0.2, -0.2, -0.6].map((y) => <mesh key={y} material={matUni("#3a3a40", 0.9)} position={[0, y, 0.04]}><boxGeometry args={[1.5, 0.12, 0.01]} /></mesh>)}
</group>;
/** Position et lacet (degrés) d'un glisseur sur un toboggan en spirale d'axe `c` (monde), rayon `R`, hauteur `haut`, `tours`, au point `f` 0…1 (0 = haut). */
const surToboggan = (c: V3, R: number, haut: number, tours: number, f: number): {p: V3; lacet: number} => {
	const th = f * tours * Math.PI * 2;
	return {p: [c[0] + cos(th) * R, c[1] + haut * (1 - f), c[2] + sin(th) * R], lacet: -deg(th)};
};

// ---------------------------------------------------------------- l'échelle cassée (11c)
const ECH = {pied: MH.echelle.pied, h: 12.57, incl: 24.9, n: 11, manque: 4, v: 2.1, s0: 4.3, d: 1.3};   // (v8) le barreau manquant (4, s 5,25) est dans le champ et enjambé
const AXE: V3 = [0, cos(rad(ECH.incl)), -sin(rad(ECH.incl))], NOR: V3 = [0, sin(rad(ECH.incl)), cos(rad(ECH.incl))];
const rungS = (i: number) => ECH.h * (0.09 + 0.82 * i / (ECH.n - 1));
/** Point de l'échelle : abscisse `s` le long des montants, décalage latéral `dx` (monde), décalage `dn` vers l'extérieur. */
const pEch = (s: number, dx = 0, dn = 0) => new THREE.Vector3(ECH.pied[0] + dx, ECH.pied[1] + AXE[1] * s + NOR[1] * dn, ECH.pied[2] + AXE[2] * s + NOR[2] * dn);
type Prise = {s: number; dx: number; dn: number};
/** Suite de prises : le membre quitte la prise i quand le bassin atteint `ecart(i)` au-dessus d'elle, voyage `sw` s, se pose sur la prise i+1. Position continue, départ fixe. */
const suitePrises = (prises: Prise[], lift: (g: Prise) => number, swf: number | ((a: Prise, b: Prise) => number), u: number): THREE.Vector3 => {
	const sw1 = (k: number) => (typeof swf === "number" ? swf : swf(prises[k], prises[k + 1]));
	let i = 0;
	while (i + 1 < prises.length && u >= lift(prises[i]) + sw1(i)) i++;
	const a = prises[i], tl = lift(a), sw = i + 1 < prises.length ? sw1(i) : 1;
	if (i + 1 < prises.length && u >= tl) {const w = (u - tl) / sw, b = prises[i + 1], e = lis(w); return pEch(mx(a.s, b.s, e), mx(a.dx, b.dx, e), mx(a.dn, b.dn, e) + 0.55 * sin(Math.PI * w));}
	return pEch(a.s, a.dx, a.dn);
};
const sHanche = (u: number) => ECH.s0 + ECH.v * u;
// (v8) pieds sur les barreaux ; le trou (barreau 4) est enjambé par un grand pas de 3 barreaux de chaque pied (2→5, 3→6), puis pas normaux de 2 barreaux
const PIEDS_G = [2, 5, 7, 9].map((r) => ({s: rungS(r) + 0.3, dx: -0.5, dn: 0.5}));
const PIEDS_D = [3, 6, 8, 10].map((r) => ({s: rungS(r) + 0.3, dx: 0.5, dn: 0.5}));
const MAINS_D = [6.75, 8.32, 9.89, 11.46].map((s) => ({s, dx: 0.8, dn: 0.3}));
const MAINS_G = [6.0, 7.57, 9.14, 10.71, 12.28].map((s) => ({s, dx: -0.8, dn: 0.3}));
const SW = 0.3;
const SWP = (a: Prise, b: Prise) => (b.s - a.s > 2.5 ? 0.5 : SW);
/** Léo qui grimpe, à l'instant `u` (s depuis le début du plan) : bassin sur une droite parallèle à l'échelle ; pieds et mains sur les prises (IK continue). */
const grimpe = (t: number, u: number): AcT => {
	const sh = sHanche(u), pel = pEch(sh, 0, ECH.d);
	let f = leo(t, {pos: [pel.x, pel.y - 2, pel.z], lacet: 180, parties: ["cou", "taille"] as Partie[], expr: "gene", regard: [0, 0.4],
		a: {taille: [6, 0, 0], cou: [-10, 0, 0], brasD: [150, 6, 40], brasG: [150, 6, 40]}});
	const liftPied = (g: Prise) => (g.s - 0.3 + 1.75 - ECH.s0) / ECH.v;
	f = jambeVers(f, 1, suitePrises(PIEDS_G, liftPied, SWP, u), -10); f = jambeVers(f, -1, suitePrises(PIEDS_D, liftPied, SWP, u), -10);
	const liftMain = (g: Prise) => (g.s - 1.45 - ECH.s0) / ECH.v;
	f = tendre(f, -1, suitePrises(MAINS_D, liftMain, SW, u), 0); f = tendre(f, 1, suitePrises(MAINS_G, liftMain, SW, u), 0);
	return f;
};
/** Contrôle chiffré (outils/controle_maison_haute.sh) : expose l'échelle et la grimpe. */
export const CTL_14A = {samiA14: (t: number) => samiA14(t), leoA14: (t: number, d: number) => leoA14(t, d), argsAc, propsVifDoux};
export const CTL_ECHELLE = {ECH, grimpe: (t: number, u: number) => grimpe(t, u), pEch, suitePrises, PIEDS_G, PIEDS_D, MAINS_G, MAINS_D, SWP, SW, argsAc, propsVifDoux, palmeDe: (p: AcT, c: 1 | -1) => palmeDe(p, c)};
/** Position (repère du lieu) de la paume : `cote` 1 = main gauche (brasG), -1 = droite (brasD). */
const palmeDe = (p: AcT, cote: 1 | -1): THREE.Vector3 => new THREE.Vector3().setFromMatrixPosition(repereMain4(propsVifDoux(argsAc(p, humeurDe(p.t))), cote));
/** Oriente le bras `cote` pour que sa paume arrive sur `T` (Gauss-Newton sur 3 angles, mêmes matrices que le rendu). */
const tendre1 = (f: AcT, cote: 1 | -1, T: THREE.Vector3): AcT => {
	const cle: Cote = cote < 0 ? "brasD" : "brasG", a0 = ((f.a?.[cle] as number[] | undefined) ?? [90, 4, 8, 0, 0]);
	const mk = (q: number[]): AcT => ({...f, tenus: f.tenus?.includes(cle) ? f.tenus : [...(f.tenus ?? []), cle], a: {...f.a, [cle]: [q[0], q[1], q[2], a0[3] ?? 0, a0[4] ?? 0, a0[5] ?? 0]} as Angles4});
	let q = [a0[0], a0[1], Math.max(a0[2] ?? 0, 10)];
	for (let it = 0; it < 14; it++) {
		const P = palmeDe(mk(q), cote), e = T.clone().sub(P);
		if (e.length() < 0.006) break;
		const J = [0, 1, 2].map((k) => {const q2 = q.slice(); q2[k] += 1.5; return palmeDe(mk(q2), cote).sub(P).multiplyScalar(1 / 1.5);});
		const A = [0, 1, 2].map((r) => [0, 1, 2].map((c) => J[r].dot(J[c]) + (r === c ? 0.02 : 0))), b = J.map((j) => j.dot(e));
		const det = (m: number[][]) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
		const D = det(A), dl = [0, 1, 2].map((c) => det(A.map((row, r) => row.map((v, cc) => (cc === c ? b[r] : v)))) / D);
		q = q.map((v, k) => v + cl(dl[k], -25, 25)); q[2] = cl(q[2], 0, 150);
	}
	return mk(q);
};
const STARTS: number[][] = [[80, 30, 135], [110, 0, 120], [100, -20, 135], [60, 40, 100], [130, 10, 110], [40, 20, 140], [90, 4, 8]];
/** v4 : le jeu de parties de la couche vivante est décidé UNE FOIS sur la pose demandée (avant IK). Avant, `argsAc` le décidait sur le résultat de l'IK
 *  (bras levé > 50°) : un bras résolu autour de 50° faisait basculer tête, jambes et regard d'une image à l'autre (9a, 2a, 11a). */
const partiesStables = (f: AcT): AcT => {
	if (f.parties) return f;
	const lev = (x?: number | number[]) => Math.abs(Array.isArray(x) ? x[0] ?? 0 : x ?? 0);
	const levee = !!f.a && (lev(f.a.brasD) > 50 || lev(f.a.brasG) > 50);
	return {...f, parties: levee ? VIF.souffle : autoParties(f.a)};
};
/** Journal de l'IK pour outils/controle_corde2.ts (jamais actif dans un rendu). */
export const IKLOG: {on: boolean; l: {nom: string; t: number; cote: number; e: number; ang: number[]}[]} = {on: false, l: []};
/** Gauss-Newton amorti (Levenberg-Marquardt) sur 3 angles (épaule avant, écart, coude) : la paume de `f` vient sur `T`. Amortissement en unités de degrés (l'ancien `tendre1`, à 0,02, avançait de < 1° par itération). */
const resoudre = (f: AcT, cote: 1 | -1, T: THREE.Vector3, tol = 0.004, maxIt = 30): AcT => {
	const cle: Cote = cote < 0 ? "brasD" : "brasG", a0 = (f.a?.[cle] as number[]) ?? STARTS[0];
	const mk = (q: number[]): AcT => ({...f, tenus: f.tenus?.includes(cle) ? f.tenus : [...(f.tenus ?? []), cle], a: {...f.a, [cle]: [q[0], q[1], q[2], a0[3] ?? 0, a0[4] ?? 0, a0[5] ?? 0]} as Angles4});
	let q = [a0[0], a0[1], cl(a0[2] ?? 0, 6, 150)], P = palmeDe(mk(q), cote), e = T.clone().sub(P), lam = 1e-3;
	for (let it = 0; it < maxIt && e.length() > tol; it++) {
		const J = [0, 1, 2].map((k) => {const q2 = q.slice(); q2[k] += 1; return palmeDe(mk(q2), cote).sub(P);});
		const A = [0, 1, 2].map((r) => [0, 1, 2].map((c) => J[r].dot(J[c]) + (r === c ? lam : 0))), b = J.map((j) => j.dot(e));
		const det = (m: number[][]) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
		const D = det(A), dl = [0, 1, 2].map((c) => det(A.map((row, r) => row.map((v, cc) => (cc === c ? b[r] : v)))) / D);
		const qn = q.map((v, k) => v + cl(dl[k], -20, 20)); qn[0] = cl(qn[0], -150, 172); qn[1] = cl(qn[1], -125, 125); qn[2] = cl(qn[2], 6, 150);   // v5 : coude jamais à 0 (le blocage à 0 faisait des pics de 8° à l'entrée / sortie du blocage) ; pas de bras à la verticale : c'est la singularité où la solution bascule de 180°
		const Pn = palmeDe(mk(qn), cote), en = T.clone().sub(Pn);
		if (en.length() < e.length()) {q = qn; P = Pn; e = en; lam = Math.max(lam / 3, 1e-6);} else lam *= 4;
	}
	return mk(q);
};
/** v4 : la cible d'une paume ne doit pas être dans le corps de celui qui la tend (torse élargi de `m`, tête) : elle est repoussée vers l'avant, le côté ou le haut selon la sortie
 *  la plus courte. Fonction continue de la cible (distance de sortie), jamais un seuil. `m` = marge (0 = désactivé, ex. un pot contre l'oreille). */
const evite = (f: AcT, T: THREE.Vector3, m = 0.55): THREE.Vector3 => {
	if (m <= 0) return T;
	const sq = squelette4(propsVifDoux(argsAc(f, humeurDe(f.t)))), tl = f.taille ?? 1, l = T.clone().applyMatrix4(sq.haut.clone().invert()).multiplyScalar(1 / tl);
	const hx = 1 + m, zf = 0.5 + m;
	if (Math.abs(l.x) < hx && l.y > -m && l.y < 2 + m && l.z > -zf && l.z < zf) {
		const cAv = zf - l.z, cCote = hx - Math.abs(l.x), cHaut = 2 + m - l.y, cArr = (l.z + zf) * 3;
		const mn = Math.min(cAv, cCote * 1.6, cHaut * 2, cArr);
		if (mn === cAv) l.z = zf; else if (mn === cCote * 1.6) l.x = Math.sign(l.x || 1) * hx; else if (mn === cHaut * 2) l.y = 2 + m; else l.z = -zf;
	}
	let w = l.multiplyScalar(tl).applyMatrix4(sq.haut);
	const c = new THREE.Vector3().setFromMatrixPosition(sq.tete), r = 1.0 * tl + 0.3, dv = w.clone().sub(c);
	if (dv.length() < r) w = c.clone().add(dv.length() > 1e-4 ? dv.setLength(r) : new THREE.Vector3(0, 0, r));
	return w;
};
/** IK par CONTINUATION (v4) : la paume part de celle de la pose demandée par le plan et glisse vers la cible en 8 pas, chacun résolu depuis le précédent ;
 *  la solution est donc une fonction continue de la cible (aucune bascule d'une solution à l'autre quand la cible bouge). Repli multi-départs seulement si la cible
 *  n'est pas atteinte à 0,12 près. */
const tendre = (f0: AcT, cote: 1 | -1, T0: THREE.Vector3, marge = 0.85): AcT => {
	const f = partiesStables(f0), T = evite(f, T0, marge), cle: Cote = cote < 0 ? "brasD" : "brasG", d0 = (f.a?.[cle] as number[] | undefined) ?? STARTS[0];
	let q: AcT = {...f, tenus: f.tenus?.includes(cle) ? f.tenus : [...(f.tenus ?? []), cle], a: {...f.a, [cle]: [d0[0], d0[1], d0[2] ?? 0, d0[3] ?? 0, d0[4] ?? 0, d0[5] ?? 0]} as Angles4};
	const P0 = palmeDe(q, cote);
	for (let k = 1; k <= 8; k++) q = resoudre(q, cote, P0.clone().lerp(T, k / 8), k === 8 ? 0.004 : 0.02, 12);
	let e = palmeDe(q, cote).distanceTo(T);
	if (e > 0.02) {q = resoudre(q, cote, T); e = palmeDe(q, cote).distanceTo(T);}
	// e > 0,02 : la cible est hors d'atteinte (la paume va au plus près, bras tendu) ; on ne change jamais de solution (pas de repli multi-départs : c'était la source des bascules).
	if (IKLOG.on) IKLOG.l.push({nom: f.nom, t: f.t, cote, e, ang: [...((q.a?.[cle] as number[]) ?? [])]});
	return q;
};

// ---------------------------------------------------------------- 14a : Sami et Léo (exportés pour le contrôle chiffré des distances)
export const samiA14 = (t: number): AcT => sami(t, {pos: [SX + 0.2, 0.4, ASC.sol[2] + 5.0], lacet: -30, a: {brasD: [100 + 10 * sin(t * 7), 50, 50 + 14 * sin(t * 7), 0, 0], cou: [-4, 0, 4]}, expr: "sourire", regard: [0.3, 0]});
export const leoA14 = (t: number, d: number): AcT => leo(t, {pos: [mx(SX + 8.6, SX + 6.6, lis(k01(d, 0, 1.6))), 0.4, mx(ASC.sol[2] + 6.4, ASC.sol[2] + 5.6, lis(k01(d, 0, 1.6)))], lacet: -95, a: marche(t), parties: VIF.marche, expr: "tendre", regard: [-0.3, 0.1]});
// ---------------------------------------------------------------- repères du lot A
const FY = -9;
const SX = TOURS[4].x, SZ = TOURS[4].z, E200Y = MH.e200.y;
const ASC = MH.ascenseur;
const T1 = TOURS[1];                                              // la tour des cabines du matin (devant la fosse)
const HOMME: Tenue4 = {...VIGILE, extraTete: undefined, cheveux: "#4a3a30", habit: {...(VIGILE.habit as object), c1: "#27365a"}} as Tenue4;
const CAB_Z = T1.z + T1.w / 2 + 2.7;                              // z du centre d'une cabine accrochée à la tour 1
const TOBO_E200: V3 = [MH.e200.toboggan[0], E200Y + 0.5, MH.e200.toboggan[2]];
const PISC_E200 = MH.e200.piscine;
const PISC_HAUT = {x: TOURS[0].x + 8, y: TOURS[0].H + 1.7 - 0.25, z: TOURS[0].z + 12};   // la piscine de la villa de la tour 0 (5a)
const BALC = MH.balcon;
const FEMME_TRANSAT = habitantBas(37, {genre: "fille", peau: 6});   // (v8) 5a : une autre femme que celle du balcon de 3a

// ---------------------------------------------------------------- types de plan
type Ctx = {t: number; d: number; k: number; dur: number};
type Plan = {
	n: string; t: number; vue: Vue | ((t: number, d: number, dur: number) => Vue); kf?: (k: number) => number; lum?: Etat; lieu?: Partial<PropsMaisonHaute> | ((t: number) => Partial<PropsMaisonHaute>);
	sujet?: V3 | null; rayon?: number; ecl?: Partial<Eclairage4Props>; st?: number; secousse?: (t: number) => number; jeu: (c: Ctx) => React.ReactNode;
};
const T_1A = 0, T_2A = M(1, "pauvres") - 0.05, T_2B = M(1, "petites") - 0.1, T_3A = L(2) - 0.05, T_3B = M(2, "petites") - 0.06, T_4A = L(3) - 0.1;
const T_5A = L(4) - 0.06, T_5B = M(4, "toboggans") - 0.65, T_5C = M(4, "ascenseurs") - 0.1, T_6A = L(5) - 0.05, T_7A = L(6) - 0.05, T_7B = M(6, "hautes") - 0.05, T_8A = L(7) - 0.07;
const T_9A = L(8) - 0.08, T_9B = M(8, "maison") + 0.2, T_10A = L(9) - 0.05, T_10B = M(9, "décharge") - 0.2, T_11A = L(10) - 0.04, T_11B = M(10, "pour") + 0.02, T_11C = M(10, "grimpe") - 0.1;
const T_12A = L(11) - 0.03, T_13A = L(12) - 0.05, T_13B = M(12, "une"), T_13C = M(12, "dinosaure") - 0.2, T_14A = L(13) - 0.05, T_14B = M(13, "Mais") - 0.06, T_14C = M(13, "mis") - 0.2, T_15A = M(14, "les") - 0.1;
const finDe = (i: number): number => (i + 1 < PLANS.length ? PLANS[i + 1].t : T_FIN_PLANS);

const SOUFFLE = (t: number, t0: number) => lis(k01(t, t0, t0 + 0.12)) * (1 - lis(k01(t, t0 + 0.12, t0 + 0.5)));
// ---------------------------------------------------------------- LOT B : helpers (lignes 16 à 30)
const T_BOUM = M(17, "boum");
const T_16A = L(15) - 0.04, T_17A = L(16) - 0.03, T_17B = M(16, "Le") - 0.05, T_17C = M(16, "Les") - 0.05, T_18A = L(17) - 0.03, T_18B = T_BOUM;
const T_19A = L(18) - 0.02, T_19B = M(18, "pile") - 0.1, T_20A = L(19) - 0.04, T_20B = M(19, "fenêtres") - 0.1, T_20C = M(19, "et") - 0.05, T_21A = L(20) - 0.04, T_21B = M(20, "Mais") - 0.08;
const T_22A = L(21) - 0.03, T_22B = M(21, "un") - 0.05, T_23A = L(22) - 0.03, T_23B = M(22, "posée") - 0.05, T_24A = L(23) - 0.03, T_24B = M(23, "les") - 0.04;
const T_25A = L(24) - 0.03, T_25B = M(24, "s'est") - 0.05, T_26A = L(25) - 0.03, T_26B = M(25, "identifié") - 0.1, T_27A = L(26) - 0.03, T_27B = M(26, "Même") - 0.1, T_28A = L(27) - 0.03;
const T_29A = L(28) - 0.03, T_29A2 = M(28, "L'ancien") - 0.05, T_29B = M(28, "On") - 0.1, T_30A = L(29) - 0.03, T_30B = M(29, "droit") - 0.08, T_30C = M(29, "vers") - 0.05;
/** Secousse de caméra LISSE : somme de sinus de 5 à 8 Hz, amplitude `a` (jamais de tirage aléatoire). */
const sec = (t: number, a: number): [number, number] => {
	const w = (f: number, p: number) => Math.sin(2 * Math.PI * f * t + p);
	return [a * (w(5.1, 0) + 0.7 * w(6.4, 1.3) + 0.5 * w(7.7, 2.1)) / 2.2, a * (w(5.7, 0.7) + 0.7 * w(7.1, 2.4) + 0.5 * w(8.3, 0.4)) / 2.2];
};
type VueF = Vue & {fovA?: number};
/** Vue en mouvement : de→a et vers→aVers (courbe `kf`), fov→fovA, plus une secousse lisse d'amplitude `amp(t)`. */
const mouv = (v: VueF, kf: (k: number) => number, amp?: (t: number) => number) => (t: number, d: number, dur: number): Vue => {
	const k = kf(cl(d / dur, 0, 1)), s: [number, number] = amp ? sec(t, amp(t)) : [0, 0];
	const L3 = (p: V3, q?: V3): V3 => (q ? [mx(p[0], q[0], k), mx(p[1], q[1], k), mx(p[2], q[2], k)] : p);
	const de = L3(v.de, v.a), vers = L3(v.vers, v.aVers);
	return {...v, a: undefined, aVers: undefined, de: [de[0] + s[0], de[1] + s[1], de[2]], vers: [vers[0] + s[0], vers[1] + s[1], vers[2]], fov: mx(v.fov ?? 50, v.fovA ?? v.fov ?? 50, k)};
};
const fond = (t: number, a: number, b: number, c: number, d: number) => lis(k01(t, a, b)) * (1 - lis(k01(t, c, d)));
const faceM = (x: number, z: number) => deg(Math.atan2(112 - x, -45 - z));       // lacet pour regarder le manoir
const LCAI_Z = -9.2;
// ---- foule devant le manoir : vivants (Perso4) + figurants instanciés derrière
type Viv = {x: number; z: number; expr: string; a: Angles4; tete: number};
const VIV: Viv[] = [
	{x: 70, z: 2, expr: "surpris", a: {brasD: [160, 24, 40], brasG: [160, -24, 40]}, tete: -22},
	{x: 80, z: -6, expr: "peur", a: {brasD: [120, 14, 130, 40, 0], brasG: [10, 8, 14]}, tete: -14},
	{x: 82, z: 10, expr: "surpris", a: {brasD: [86, 6, 4, 0, 4], brasG: [10, 8, 14]}, tete: -18},
	{x: 122, z: -6, expr: "choque", a: {brasD: [10, 8, 14], brasG: [110, -20, 130, 30, 0]}, tete: -20},
	{x: 130, z: 8, expr: "surpris", a: {brasD: [84, 4, 6, 0, 4], brasG: [84, -4, 6, 0, 4]}, tete: -12},
	{x: 140, z: -3, expr: "peur", a: {brasD: [150, 20, 30], brasG: [20, -8, 60]}, tete: -18},
	{x: 124, z: 16, expr: "surpris", a: {brasD: [10, 8, 14], brasG: [10, 8, 14]}, tete: -26},
	{x: 92, z: 18, expr: "choque", a: {brasD: [130, 10, 120, 30, 0], brasG: [130, -10, 120, 30, 0]}, tete: -10},
	{x: 88, z: -10, expr: "peur", a: {brasD: [10, 8, 14], brasG: [150, -16, 30]}, tete: -16},
];
const FOULE_T = foule(10, 200), FOULE_T2 = foule(4, 300);
const VIV28: [number, number][] = [[103, 6], [121, 5], [110, 13], [118, 15]];
const vivants = (t: number, recul = 0): AcT[] => VIV.map((v, i) => {
	const dx = v.x - 112, dz = v.z + 45, n = Math.hypot(dx, dz);
	return fig("Viv" + i, FOULE_T[i], t, {pos: [v.x + dx / n * recul, FY, v.z + dz / n * recul], lacet: faceM(v.x, v.z), expr: v.expr as AcT["expr"], a: {...v.a, cou: [v.tete + 2 * sin(t * 1.3 + i), 0.3 * 10 * sin(t * 0.7 + i * 2), 0]}, regard: [0, 0.8]});
});
const FOULE_BASE: {x: number; z: number; ph: number}[] = (() => {
	const r = alea(417), a: {x: number; z: number; ph: number}[] = [];
	const EX: [number, number, number][] = [...VIV.map((v) => [v.x, v.z, 6.5] as [number, number, number]), [96, 2, 8], [112, 6, 8], [112, -8, 9], [112, 2, 9], [112, 15, 10], ...VIV28.map(([x, z]) => [x, z, 6.5] as [number, number, number])];
	for (let z = -5; z <= 40; z += 4.2) for (let x = 56; x <= 168; x += 4.4) {
		const px = x + (r() - 0.5) * 2.2 + (Math.round((z + 5) / 4.2) % 2) * 2.2, pz = z + (r() - 0.5) * 2;
		if (pz > 43) continue;
		if (EX.some(([ex, ez, er]) => Math.hypot(px - ex, pz - ez) < er)) continue;
		a.push({x: px, z: pz, ph: r()});
	}
	return a;
})();
const FouleMH: React.FC<{t: number; recul?: number; exalte?: number; garde?: (p: {x: number; z: number}) => boolean}> = ({t, recul = 0, exalte = 0, garde}) => {
	const places: Place[] = FOULE_BASE.filter((p) => !garde || garde(p)).map((p) => {const dx = p.x - 112, dz = p.z + 45, n = Math.hypot(dx, dz); return {x: p.x + dx / n * recul, y: FY, z: p.z + dz / n * recul, lacet: Math.atan2(112 - p.x, -45 - p.z)};});
	return <Foule places={places} t={t} exalte={exalte} seed={9} echelle={1.05} ombre={false} />;
};
/** (LOT B v2) foule dense au centre (x 86…138), là où `FOULE_BASE` laisse la place aux vivants : figurants instanciés, couloir de 10 de large libre devant les marches (z < 5). */
const FOULE_C: {x: number; z: number}[] = (() => {
	const r = alea(517), a: {x: number; z: number}[] = [];
	for (let z = -12; z <= 22; z += 3.4) for (let x = 84; x <= 140; x += 3.9) {
		const px = x + (r() - 0.5) * 2 + (Math.round((z + 12) / 3.4) % 2) * 1.9, pz = z + (r() - 0.5) * 1.6;
		if (pz < 5 && Math.abs(px - 112) < 10) continue;
		if (VIV.some((v) => Math.hypot(px - v.x, pz - v.z) < 4.2) || VIV28.some(([vx, vz]) => Math.hypot(px - vx, pz - vz) < 4.2)) continue;
		a.push({x: px, z: pz});
	}
	return a;
})();
const FouleCentre: React.FC<{t: number; garde?: (p: {x: number; z: number}) => boolean}> = ({t, garde}) => {
	const places: Place[] = FOULE_C.filter((p) => !garde || garde(p)).map((p) => ({x: p.x, y: FY, z: p.z, lacet: Math.atan2(112 - p.x, -45 - p.z)}));
	return <Foule places={places} t={t} exalte={0} seed={13} echelle={1.05} ombre={false} />;
};
/** (LOT B v2, 24b) la foule rangée sur les côtés de l'allée (x 112 ± 5…11, devant les marches) : elle recule sur les côtés et vers la caméra. */
const vivants24 = (t: number, rec: number): AcT[] => VIV.map((v, i) => {
	const side = i % 2 ? 1 : -1, x = 112 + side * (5.2 + (i % 4) * 1.8 + 2.6 * rec), z = -19 + ((i * 5) % 11) * 1.5 + 1.8 * rec;
	return fig("Viv" + i, FOULE_T[i], t, {pos: [x, FY, z], lacet: faceM(x, z), expr: v.expr as AcT["expr"], a: {...v.a, cou: [v.tete + 2 * sin(t * 1.3 + i), 0.3 * 10 * sin(t * 0.7 + i * 2), 0]}, regard: [0, 0.8]});
});
/** Gravats qui tombent des toits (17b) : petits blocs, positions fonction du temps, `a` = quantité 0…1. */
const GRAV = Array.from({length: 22}, (_, i) => ({x: -80 + ((i * 17) % 64), z: -40 + ((i * 29) % 70), h: 5.6 + (i % 4) * 0.4, ph: (i * 0.37) % 1}));
const Gravats: React.FC<{t: number; a: number}> = ({t, a}) => <group>{GRAV.map((g, i) => {
	const u = (t * 1.6 + g.ph) % 1;
	return <mesh key={i} material={matUni("#c8b898", 1)} position={[g.x, FY + g.h - u * u * 5.5, g.z]} rotation={[u * 4, u * 3, 0]} scale={a * (1 - 0.6 * u)}><boxGeometry args={[0.35, 0.35, 0.35]} /></mesh>;
})}</group>;
/** Bidon couché qui roule vers +z (17b). */
const BidonRoule: React.FC<{p: V3; roule: number}> = ({p, roule}) => <group position={[p[0], p[1] + 1, p[2] + roule]} rotation={[0, 0, Math.PI / 2]}><group rotation={[0, roule, 0]}><Bidon p={[0, -0.75, 0]} h={1.5} c="#b43a2a" /></group></group>;
// ---- hall : l'écran géant
const HX = MH.hall.O[0];
const ECRAN_P: V3 = [HX, 5.43, -69.55];
const EcranHall: React.FC<{etat: "eteint" | "allume" | "visage" | "alerte"; t: number; lumiere?: number; couleur?: string}> = ({etat, t, lumiere = 0, couleur}) => <EcranGeant etat={etat} t={t} p={ECRAN_P} w={28} h={15.75} lumiere={lumiere} couleurLum={couleur} />;
/** (LOT B v2, 29) lumière rouge de l'alerte réduite de moitié environ sur les visages */
const ECL_DOUX = {hemi: ["#ffeae2", "#6a4a40", 1.0], face: {c: "#ffe8de", i: 1.5, az: 0, el: 8}} as unknown as Partial<Eclairage4Props>;
// ---- salon du manoir à dôme (27b) : dalle, cadre de baie, la Terre derrière
const S0 = ES(260, 62, -150);
const SalonDome: React.FC = () => <group position={S0}>
	<TerreBaie />
	<mesh material={matUni("#f2efe6", 0.4)} position={[0, -0.6, 0]} receiveShadow><boxGeometry args={[34, 1.2, 28]} /></mesh>
	<mesh material={matUni("#d9ae45", 0.3, 0.6)} position={[0, 0.05, 6]}><boxGeometry args={[34.4, 0.2, 0.6]} /></mesh>
	{[-14, 14].map((x) => <mesh key={x} material={matUni("#e8c458", 0.3, 0.7)} position={[x, 7, -9]} castShadow><boxGeometry args={[1.4, 14, 1.4]} /></mesh>)}
	<mesh material={matUni("#e8c458", 0.3, 0.7)} position={[0, 14.4, -9]}><boxGeometry args={[30, 1.4, 1.4]} /></mesh>
	{[-7, 0, 7].map((x) => <mesh key={x} material={matUni("#e8c458", 0.3, 0.7)} position={[x, 7, -9]}><boxGeometry args={[0.3, 14, 0.3]} /></mesh>)}
	<mesh material={matUni("#e8c458", 0.3, 0.7)} position={[0, 0.9, -9]}><boxGeometry args={[30, 1.8, 1.2]} /></mesh>
</group>;
// ---- la Terre vue par la baie du manoir à dôme (27b) : disque bleu, continents, nuages, halo
const TerreBaie: React.FC = () => {
	const [tex, halo] = useMemo(() => {
		const c = document.createElement("canvas"); c.width = 1024; c.height = 512; const g = c.getContext("2d")!, r = alea(2026);
		const o = g.createLinearGradient(0, 0, 0, 512); o.addColorStop(0, "#2d7fd6"); o.addColorStop(0.5, "#1b5fc0"); o.addColorStop(1, "#2d7fd6"); g.fillStyle = o; g.fillRect(0, 0, 1024, 512);
		for (let k = 0; k < 9; k++) {const cx = r() * 1024, cy = 110 + r() * 290; g.fillStyle = k % 3 === 0 ? "#caa86a" : "#3ea64a";
			for (let m = 0; m < 14; m++) {g.beginPath(); g.ellipse(cx + (r() - 0.5) * 150, cy + (r() - 0.5) * 70, 30 + r() * 55, 18 + r() * 34, r() * 3, 0, 6.3); g.fill();}}
		g.fillStyle = "#f4f8ff"; g.fillRect(0, 0, 1024, 26); g.fillRect(0, 486, 1024, 26);
		g.fillStyle = "rgba(255,255,255,0.72)"; for (let k = 0; k < 40; k++) {g.beginPath(); g.ellipse(r() * 1024, 40 + r() * 430, 40 + r() * 90, 6 + r() * 12, (r() - 0.5) * 0.6, 0, 6.3); g.fill();}
		const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping;
		const h = [new THREE.MeshBasicMaterial({color: "#7fc4ff", transparent: true, opacity: 0.34, side: THREE.BackSide, depthWrite: false, toneMapped: false}),
			new THREE.MeshBasicMaterial({color: "#bfe3ff", transparent: true, opacity: 0.16, side: THREE.BackSide, depthWrite: false, toneMapped: false})];
		return [t, h] as const;
	}, []);
	return <group position={[6, 6, -150]} rotation={[0.3, 2.4, 0.2]}>
		<mesh><sphereGeometry args={[48, 48, 32]} /><meshStandardMaterial map={tex} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={0.55} roughness={1} /></mesh>
		<mesh scale={1.07}><sphereGeometry args={[48, 40, 24]} /><primitive object={halo[0]} attach="material" /></mesh>
		<mesh scale={1.17}><sphereGeometry args={[48, 40, 24]} /><primitive object={halo[1]} attach="material" /></mesh>
	</group>;
};
const COUPE_G = 29;
/** Pouce levé dans la main (repère de la main, doigts vers -y) : petit bloc couleur peau de Léo dressé sur le côté (9b : « c'est ça », du pouce par-dessus l'épaule). */
const Pouce: React.FC = () => <mesh material={matUni(LEO_BAS.peau ?? "#e2ae84", 0.6)} position={[0.05, -0.12, 0.34]} rotation={[0.9, 0, 0]}><boxGeometry args={[0.36, 0.78, 0.34]} /></mesh>;
/** Léo, la clé à la main (30b, 30c) : bras tendu devant lui, yeux levés vers les manoirs. */
const leoCle = (t: number, d: number): AcT => leo(t, {pos: [112, FY, -8], lacet: 0, expr: "choqueMuet", a: {brasD: [32, 72, 92], brasG: [8, 8, 14], cou: [-30 * lis(k01(d, 0.1, 0.7)), 0, 0]}, objetD: hh(CleOr, {cadre: "main", reflet: 0.5, s: 1.15}), regard: [0.15, 0.7]});

const PLANS: Plan[] = [
	// ======================================== ligne 1 : « Dans cette ville, plus tu es riche, plus ta maison est haute. »
	{n: "1a", t: T_1A, vue: (t, d, dur) => {
			// (22/12, v8) départ haut et loin au-dessus de la fosse (cabanes autour de Léo, bords de la fosse), puis grue + panoramique lisse (angles) vers les manoirs ENTIERS
			const k = lis(cl(d / dur, 0, 1)), cam: V3 = [mx(4, 0, k), mx(6, 40, k), mx(40, 58, k)], pit = mx(5, 56, lis(k01(k, 0.05, 1))), az = mx(-18, -3, k);
			const dh = Math.cos(rad(pit)) * 1000, dy = Math.sin(rad(pit)) * 1000;
			return {de: cam, vers: [cam[0] + Math.sin(rad(az)) * dh, cam[1] + dy, cam[2] - Math.cos(rad(az)) * dh], fov: mx(66, 62, k), far: 30000, near: 2, flou: 0};
		}, lum: "jour", lieu: {cielHaut: 1, lune: true, nuagesCouches: true, villasDessous: true, manoirsEchelle: 1.7, trousA: [[-10, -80, 170], [-40, -150, 150]], trousB: [[-20, -320, 300], [-30, -150, 200]]}, sujet: [-5, -5, -4], rayon: 4, st: 1330,
		jeu: ({t, d}) => <Ac {...leo(t, {pos: MH.bas, lacet: 165, a: {cou: [-34 * lis(k01(d, 0.3, 2.4)), 0, 0], taille: [-4 * lis(k01(d, 0.3, 2.4)), 0, 0], brasD: [6, 8, 14, 0, 4], brasG: [6, 8, 14, 0, 4]}})} />},
	// ======================================== ligne 2 : les pauvres, tout en bas
	{n: "2a", t: T_2A, vue: {de: [-100, 14, 52], vers: [-40, -9, -14], a: [-64, 13, 57], aVers: [-30, -9, -14], fov: 58, flou: 0}, kf: lineaire, lum: "jour", sujet: null,
		jeu: ({t, d}) => <>
			<Ac {...fig("Balayeuse", BALAYEUSE, t, {pos: [-40, FY, 15], lacet: 90, objetD: hh(Balai), a: {brasD: [38 + 10 * sin(t * 5), 6, 14, 0, 0], brasG: [30, 10, 60], taille: [8 + 3 * sin(t * 5), 0, 0], cou: [10, 0, 0]}, parties: VIF.haut})} />
			<Bidon p={[-52, FY, 15]} h={1.5} />
			<Ac {...fig("Vieux", VIEUX_BIDON, t, {pos: [-52, FY + 1.5, 15], lacet: -80, a: {...pose("assis", t), cou: [6, 0, 0]}, parties: VIF.assis, expr: "neutre", humeur: "las"})} />
			<Ac {...fig("Hab0", HABITANTS_BAS[0], t, {pos: [-70 + 2.1 * (t - T_2A) + 2.1 * 0, FY, 6.2], lacet: 90, a: marche(t), parties: VIF.marche, expr: "sourire"})} />
			<Ac {...fig("Hab3", HABITANTS_BAS[3], t, {pos: [-18 - 2.0 * (t - T_2A), FY, -32.5], lacet: -90, a: marche(t, 0.3), parties: VIF.marche})} />
			<Ac {...fig("Hab1", HABITANTS_BAS[1], t, {pos: [-6.5, FY, 26], lacet: 90, a: {brasD: [30 + 14 * sin(t * 3), 10, 70]}, expr: "sourire"})} />
			<Ac {...fig("Hab2", HABITANTS_BAS[2], t, {pos: [-2.8, FY, 26], lacet: -90, a: {cou: [0, 8 * sin(t * 1.3), 0]}})} />
		</>},
	{n: "2b", t: T_2B, vue: {de: [-20, -2.4, 36], vers: [-40, -4.6, 8], a: [-28, -2.8, 30], aVers: [-44, -4.8, 8], fov: 58, flou: 0}, kf: vif, lum: "jour", sujet: null,
		jeu: ({t, d}) => {
			const c = CAB[18], co = cos(c.ry), si = sin(c.ry), P = (lx: number, ly: number, lz: number): V3 => [c.x + co * lx + si * lz, FY + ly, c.z - si * lx + co * lz];
			const grince = 0.55 * Math.sin(d * 21) * Math.exp(-d * 1.6) * lis(k01(d, 0.2, 0.5)) * (1 - lis(k01(d, 0.95, 1.2)));
			const ang = 70 * Math.min(lis(k01(d, 0.1, 0.55)), 1) * (1 - lis(k01(d, 0.95, 1.2))) + 4 * grince, hx = c.w * 0.22 - 0.8;
			const sort = lis(k01(d, 0.45, 1.15));
			return <group>
				<mesh material={matUni("#1a120c", 1)} position={P(c.w * 0.22, 1.85, c.d / 2 + 0.1)} rotation={[0, c.ry, 0]}><boxGeometry args={[1.5, 3.6, 0.05]} /></mesh>
				<group position={P(hx, 0, c.d / 2 + 0.16)} rotation={[0, c.ry - rad(ang), 0]}><mesh material={matUni("#b88a52", 0.8)} position={[0.8, 1.85, 0]} castShadow><boxGeometry args={[1.6, 3.7, 0.16]} /></mesh></group>
				<Ac {...fig("Hab5", HABITANTS_BAS[5], t, {pos: P(c.w * 0.22 - 0.4 - 3.4 * sort, 0, c.d / 2 + 0.9 + 4.2 * sort), lacet: deg(c.ry) + 25, a: marche(t, 0.5), parties: VIF.marche, expr: "sourire"})} />
				<Ac {...fig("Hab4", HABITANTS_BAS[4], t, {pos: [-18, FY, 20], lacet: 150, a: marche(t), parties: VIF.marche})} />
			</group>;
		}},
	// ======================================== ligne 3 : les petites tours
	{n: "3a", t: T_3A, vue: {de: [-62, -6, -118], vers: [-62, 6, -190], a: [-44, 24, -168], aVers: [-61, 26.5, -190], fov: 58, flou: 0}, kf: lineaire, lum: "jour", sujet: null, jeu: ({t}) => <>
			<Ac {...fig("MereB", MERE_BALCON, t, {pos: [BALC[0] - 2.4, BALC[1], BALC[2] + 0.5], lacet: 15, objetD: hh(Arrosoir), a: {brasD: [58, 10, 30 + 6 * sin(t * 2), 0, 0], cou: [14, 0, 0], taille: [4, 0, 0]}, expr: "sourire", regard: [0.2, -0.5]})} />
			<Ac {...fig("EnfB", ENFANT_BALCON, t, {pos: [BALC[0] + 2.2, BALC[1], BALC[2] + 0.5], lacet: -10, a: {cou: [-22 + 3 * sin(t * 1.4), 6, 0], brasD: [10, 8, 14], brasG: [10, 8, 14]}, expr: "surpris", regard: [0, 0.9]})} /></>},
	{n: "3b", t: T_3B, vue: {de: [-70.5, 26, -172.7], vers: [-60.5, 27, -190], a: [-66, 26.2, -176.5], aVers: [-60.5, 27.2, -190], fov: 50, flou: 1}, kf: vif, lum: "jour", sujet: [-60, 27, -190], rayon: 8, st: 1330,   // (v8) caméra passée à gauche : axe changé de ~68° par rapport à 3a
		jeu: ({t}) => <>
			<Ac {...fig("MereB", MERE_BALCON, t, {pos: [BALC[0] - 2.4, BALC[1], BALC[2] + 0.5], lacet: 15, objetD: hh(Arrosoir), a: {brasD: [58, 10, 30 + 6 * sin(t * 2), 0, 0], cou: [14, 0, 0], taille: [4, 0, 0]}, expr: "sourire", regard: [0.2, -0.5]})} />
			<Ac {...fig("EnfB", ENFANT_BALCON, t, {pos: [BALC[0] + 2.2, BALC[1], BALC[2] + 0.5], lacet: -10, a: {cou: [-22 + 3 * sin(t * 1.4), 6, 0], brasD: [10, 8, 14], brasG: [10, 8, 14]}, expr: "surpris", regard: [0, 0.9]})} /></>},
	// ======================================== ligne 4 : les familles riches
	{n: "4a", t: T_4A, vue: {de: [-128, 150, -140], vers: [-76, 215, -226], a: [-128, 345, -140], aVers: [-76, 372, -226], fov: 60, far: 15000, flou: 0}, kf: lineaire, lum: "jour", sujet: null, jeu: () => null},   // (v8) à 55 de la tour 0 : hors du surplomb de la villa ; traverse la couche de nuages (y 257-283) avec le voile blanc de blancDe
	// ======================================== ligne 5 : piscines géantes, toboggans, ascenseurs privés
	{n: "5a", t: T_5A, vue: {de: [-92, 426.5, -184], vers: [-62, 423.5, -214], a: [-84, 426, -188], aVers: [-62, 423.5, -214], fov: 56, near: 3, flou: 0}, kf: lineaire, lum: "jour", sujet: [PISC_HAUT.x, PISC_HAUT.y + 3, PISC_HAUT.z], rayon: 14,
		jeu: ({t}) => {
			const a = t * 0.9, ex = PISC_HAUT.x + 2 * cos(a) * 3, ez = PISC_HAUT.z + 3.2 * sin(a);
			return <>
				<Bouee p={[ex, PISC_HAUT.y + 0.35, ez]} R={1.35} tube={0.45} c="#ffd22a" />
				<Ac {...fig("EnfP", ENFANT_BALCON, t, {pos: [ex, PISC_HAUT.y - 2.9, ez], lacet: -deg(a) + 180, a: {brasD: [40 + 30 * sin(t * 4), 40, 40], brasG: [40 - 30 * sin(t * 4), 40, 40]}, parties: VIF.haut, expr: "rire", regard: [0.3, 0]})} />
				{/* la mère sur le transat 0 de la tour 0 (centre du transat [x-6, top+1,2, z+30], tourné de 0,2 rad ; assise sur le coussin) */}
				<Ac {...fig("Mere5", FEMME_TRANSAT, t, {pos: [TOURS[0].x - 6.2, TOURS[0].H + 2.45, TOURS[0].z + 29.0], lacet: 11.5, a: {...pose("assis", t), brasD: [30, 6, 90, 0, 0]}, parties: VIF.assis, expr: "sourire", humeur: "las"})} /></>;
		}},
	{n: "5b", t: T_5B, vue: (t, d) => {const T0 = TOURS[0], g = surToboggan([T0.x, T0.H - 52, T0.z], T0.w / 2 + 11, 54, 2.2, 0.2 + 0.32 * (d / 1.15)), ox = g.p[0] - T0.x, oz = g.p[2] - T0.z, n = Math.hypot(ox, oz) || 1, fx = sin(rad(g.lacet)), fz = cos(rad(g.lacet)); return {de: [g.p[0] + 13 * fx + 4 * ox / n, g.p[1] + 3.4, g.p[2] + 13 * fz + 4 * oz / n], vers: [g.p[0], g.p[1] + 2.6, g.p[2]], fov: 36, near: 1.5, flou: 0};}, kf: lineaire, lum: "jour", sujet: null,   // (v8) caméra DEVANT l'enfant à 13 unités, fov 36, cadré sur le torse : visage, bras ouverts, spirale autour de la tour derrière
		jeu: ({t, d}) => {
			const T0 = TOURS[0], f = 0.2 + 0.32 * (d / 1.15), g = surToboggan([T0.x, T0.H - 52, T0.z], T0.w / 2 + 11, 54, 2.2, f);
			return <Ac {...fig("EnfT", ENFANT_BALCON, t, {pos: [g.p[0], g.p[1] + 0.2, g.p[2]], lacet: g.lacet, a: {...pose("assis", t, {sol: false}), brasD: [15, 40, 12], brasG: [15, 40, 12], racine: [-0.2, -14, 0]}, parties: VIF.souffle, expr: "rire"})} />;
		}},
	{n: "5c", t: T_5C, vue: (t, d) => {
			const y0 = yCabine(1, 0, T_5C), y = yCabine(1, 0, t);
			return {de: [57 - 13, y0 + 11, CAB_Z + 20], vers: [57, y + 3.5, CAB_Z], fov: 40, flou: 0};
		}, kf: lineaire, lum: "jour", sujet: null,
		jeu: ({t}) => {
			const y = yCabine(1, 0, t);
			return <>
				<Ac {...fig("Homme", HOMME, t, {pos: [57, y + 0.45, CAB_Z + 0.2], lacet: 0, a: {brasD: [72, -8, 96, 0, 0], brasG: [72, 8, 96, 0, 0], cou: [12, 0, 0]}, parties: VIF.haut, expr: "neutre", humeur: "las"})} />
				<Journal p={[57, y + 3.2, CAB_Z + 1.35]} /></>;
		}},
	// ======================================== ligne 6 : « Mais les milliardaires ? »
	{n: "6a", t: T_6A, vue: (t) => {
			const z = 1 + 0.45 * lis(k01(t, M(5, "milliardaires") - 0.06, M(5, "milliardaires") + 0.28)) + 0.18 * k01(t, T_6A, T_7A);
			return {de: [T1.x + 22, -6, T1.z + 52], vers: [T1.x, 1500, T1.z], a: undefined, fov: 66 / z, far: 30000, flou: 0};
		}, lum: "jour", lieu: {cielHaut: 0.6}, sujet: null, jeu: () => null},
	// ======================================== ligne 7 : « …qu'elles touchent l'espace. »
	{n: "7a", t: T_7A, vue: {de: ES(34, 44, -110), vers: ES(0, 104, -250), a: ES(80, -90, 20), aVers: ES(0, -10, -250), fov: 66, far: 30000, flou: 0}, kf: lineaire, lum: "espace", lieu: {etat: "espace", zones: ["espace"]}, sujet: null, jeu: () => null},
	{n: "7b", t: T_7B, vue: {de: ES(30, 62, -70), vers: ES(142, 88, -340), a: ES(66, 74, -180), aVers: ES(146, 88, -340), fov: 44, far: 30000, flou: 0}, kf: lineaire, lum: "espace",   // (v8) beaucoup plus près : le manoir argenté (x 100) et la plateforme vide à la rambarde arrachée (x 186) se lisent
		ecl: {soleil: {c: "#ffffff", i: 7.5, dir: [95, 10, -12], ombre: 90}, hemi: ["#060c22", "#2c64c8", 0.5], etal: {expo: 1.1, sat: 0.3, contraste: 0.25}},
		lieu: {etat: "espace", zones: ["espace"]}, sujet: null, jeu: () => null},
	// ======================================== ligne 8 : la piscine qui flotte à côté de la Lune
	{n: "8a", t: T_8A, vue: (t, d, dur) => {
			// (v8) plan large en légère plongée depuis le bord du bassin (rayon 20) : le milliardaire dans le tiers haut, bassin rond, vide dessous, Lune derrière
			const P = MH_ESPACE.piscine, k = lineaire(cl(d / dur, 0, 1)), m0: V3 = [P[0] - 2, P[1] + 0.1, P[2] + 1];
			const cam: V3 = [mx(P[0] + 14, P[0] + 12.5, k), P[1] + mx(4.2, 3.8, k), mx(P[2] + 2.5, P[2] + 2, k)];
			return {de: cam, vers: [m0[0], m0[1] + 1.4, m0[2]], fov: 66, far: 30000, flou: 0};
		}, lum: "espace", lieu: {etat: "espace", zones: ["espace"]}, sujet: [MH_ESPACE.piscine[0] - 2, MH_ESPACE.piscine[1] + 1.2, MH_ESPACE.piscine[2] + 1], rayon: 3.5, st: 1330,
		jeu: ({t}) => {
			const P = MH_ESPACE.piscine, eau = P[1] - 0.25, bob = 0.18 * sin(t * 1.3);
			return <>
				<Bouee p={[P[0] - 2, eau + 0.35 + bob, P[2] + 1]} R={2.4} tube={0.8} c="#ff6a3a" />
				<Ac {...fig("Milliardaire", MILLIARDAIRE_COUPE(0.8), t, {pos: [P[0] - 2, eau - 1.15 + bob, P[2] + 1], lacet: 90, a: {racine: [-0.2, -52, 0], jambeD: [-8, 12, 0, 6], jambeG: [-8, 12, 0, 6], brasG: [22, 34, 30, 0, 0], brasD: [66 + 3 * sin(t * 1.1), 12, 76, 0, 0], cou: [14, 0, 0]}, parties: ["cou"] as Partie[], expr: "sourire", humeur: "las"})} />
			</>;
		}},
	// ======================================== ligne 9 : « Et moi ? Ben, ma maison, c'est ça. »
	{n: "9a", t: T_9A, vue: {de: [-1, -5.4, 7], vers: [-3.6, -4.3, -6], a: [-1.5, -5.2, 5.2], aVers: [-3.6, -4.2, -6], fov: 50, flou: 1}, kf: vif, lum: "jour", sujet: [-3.6, -4.3, -6], rayon: 4,
		jeu: ({t}) => <Ac {...leo(t, {pos: [-3.6, FY, -6], lacet: 0, expr: "soupir", a: {...hausse(t, T_9A + 0.8), cou: [0, 0, 0]}, regard: [0, 0], humeur: "las"})} />},
	{n: "9b", t: T_9B, vue: {de: [4.4, -5.0, -0.6], vers: [-3.6, -4.6, -6], a: [5.4, -4.8, 2.4], aVers: [-3.6, -4.7, -6], fov: 48, flou: 0}, kf: lineaire, lum: "jour", sujet: [-3.6, -4.3, -6], rayon: 4,
		jeu: ({t, d}) => {
			// pouce par-dessus l'épaule vers la caisse (derrière lui), bras droit = côté opposé à la caméra : le bras monte de côté, coude plié, la main passe derrière l'épaule
			const e = lis(k01(d, 0.0, 0.22)) * (1 - lis(k01(d, 0.64, 0.82)));
			return <Ac {...leo(t, {pos: [-3.6, FY, -6], lacet: 0, expr: "soupir", a: {brasD: mixB(REST, [-30, 70, 100, 0, 0], e), cou: [0, -6 * e, 0]}, regard: [0, 0], humeur: "las", objetD: e > 0.05 ? hh(Pouce) : undefined})} />;
		}},
	// ======================================== ligne 10 : la caisse et la décharge
	{n: "10a", t: T_10A, vue: {de: [10, -4.6, 8], vers: [-9, 0, -52], a: [8, -4.2, 4], aVers: [-9, 1, -52], fov: 56, flou: 0}, kf: lineaire, lum: "jour", sujet: [5.2, -4.3, -6], rayon: 4,
		jeu: ({t}) => <Ac {...leo(t, {pos: [5.2, FY, -6], lacet: 25, expr: "gene", a: {brasD: [146, 34, 118 + 4 * sin(t * 6), 0, 0], cou: [-6, 0, 8]}, regard: [-0.2, 0.2]})} />},
	{n: "10b", t: T_10B, vue: {de: [16, -3.8, 2], vers: [-13.7, -8, -24.8], a: [14, -3.9, 0], aVers: [-13, -7.8, -24], fov: 68, flou: 1}, kf: vif, lum: "jour", sujet: [-3.4, -5.5, -9.4], rayon: 3, st: 1300,   // (v8) axe à ~67° de 10a (29°) : vue de côté, toit de la caisse en profil (mouette, tôle qui ploie), décharge derrière, Léo plus bas
		lieu: (t) => ({toitPlie: lis(k01(t, T_10B + 0.62, T_10B + 0.72)) * (0.55 + 0.45 * Math.cos((t - T_10B - 0.65) * 17) * Math.exp(-(t - T_10B - 0.65) * 3))}),
		jeu: ({t, d}) => {
			const w = lis(k01(d, 0.1, 0.65));
			return <>
				<Mouette p={[mx(-30, -6, w), mx(14, -1.7, w), mx(-6, -16, w)]} ry={-1.6 + 0.4 * w} s={2.0} t={t} vol={1 - lis(k01(d, 0.5, 0.7))} />
				<Ac {...leo(t, {pos: [-3.4, FY, -9.4], lacet: 62, expr: d < 0.62 ? "gene" : "douleur", a: {cou: [-14 * lis(k01(d, 0.5, 0.7)), 8, 6], brasD: [3, 4, 8], brasG: [3, 4, 8]}, regard: [-0.3, 0.7]})} /></>;
		}},
	// ======================================== ligne 11 : les enfants riches, l'échelle cassée, le trottoir
	{n: "11a", t: T_11A, vue: (t, d) => {const ya = 3.4 + 150 * lis(k01(d, 0.75, 2.1)) ** 2.2; return {de: [46, ya + 3.2, CAB_Z + 19], vers: [52, ya + 1.6, CAB_Z], fov: 50, flou: 0};}, kf: lineaire, lum: "jour", sujet: null, st: 1420,   // (v8) la caméra suit la cabine (~45 % du cadre), deux enfants lisibles tout le plan
		jeu: ({t, d}) => {
			const ya = 3.4 + 150 * lis(k01(d, 0.75, 2.1)) ** 2.2, oa = 1 - lis(k01(d, 0.35, 0.65));
			return <>
				<CabineAscenseur p={[52, ya, CAB_Z]} ouvert={oa} etage="200" />
				<Ac {...fig("E0", ENFANTS_RICHES[0], t, {pos: [50.6, ya + 0.33, CAB_Z - 0.3], lacet: 0, expr: "sourire", a: {cou: [0, 6 * sin(t * 1.2), 0]}})} />
				<Ac {...fig("E1", ENFANTS_RICHES[1], t, {pos: [53.6, ya + 0.33, CAB_Z - 0.3], lacet: 0, expr: "joie", a: {brasD: [20, 10, 30]}})} />
			</>;
		}},
	{n: "11b", t: T_11B, vue: gros([30, -4.3, -132], 95, 9, {fov: 34, flou: 3, pas: 1.4, dy: 0.5}), kf: vif, lum: "jour", sujet: [30, -4.3, -132], rayon: 3,   // (v8) caméra de 3/4 face à droite : Léo lève les yeux vers les cabines, il ne regarde pas l'objectif
		jeu: ({t, d}) => <Ac {...leo(t, {pos: [30, FY, -132], lacet: 142, expr: "triste", a: {cou: [-24 + 4 * sin(t * 1.5), 0, 0], brasD: [8, 8, 14], brasG: [8, 8, 14]}, regard: [0.2, 0.95]})} />},
	{n: "11c", t: T_11C, vue: (t, d) => {const c = pEch(sHanche(d) + 1.2, 0, 1.3); return {de: [c.x + 3.5, c.y + 1.8, c.z + 15.5], vers: [c.x - 0.3, c.y + 1.0, c.z - 1.0], fov: 46, flou: 0};},   // (v8) 3/4 dos, Léo centré SUR l'échelle, la caméra monte avec lui
		kf: lineaire, lum: "jour", sujet: null, secousse: undefined,
		jeu: ({t, d}) => <>
			<EchelleCassee p={[ECH.pied[0], ECH.pied[1], ECH.pied[2]]} ry={0} h={ECH.h} incline={ECH.incl} n={ECH.n} manque={ECH.manque} oscille={0.014 * sin(t * 7) * (0.4 + 0.6 * k01(d, 0, 1))} />
			<Ac {...grimpe(t, d)} /></>},
	// ======================================== ligne 12 : Sami habite au deux-centième étage
	{n: "12a", t: T_12A, vue: (t, d) => {
			const k = lis(k01(d, 0, 1.1)), k2 = lis(k01(d, 1.1, 2.5));
			return {de: [SX + 3, mx(E200Y - 46, E200Y + 3.4, k), mx(SZ + 96, SZ + 64, k) - 3 * k2], vers: [SX + 3, mx(E200Y - 14, E200Y + 5.0, k), mx(SZ + 62, SZ + 42, k)], fov: 52, near: 2, flou: 0};
		}, lum: "jour", sujet: null,
		// (22/12, v7) montée depuis le dessous puis plan fixe sur Sami de face (~30 % de la hauteur de l'image), coucou du corps entier, pieds sur la dalle
		jeu: ({t, d}) => <Ac {...sami(t, {pos: [SX + 3, E200Y, SZ + 44], lacet: 0, a: poseCoucou(t - T_12A, -1), expr: "joie", regard: [0, 0.3]})} />},
	// ======================================== ligne 13 : toboggan, piscine, dinosaure
	{n: "13a", t: T_13A, vue: (t, d) => {
			const g = surToboggan(TOBO_E200, 6, 20, 2.2, 0.08 + 0.5 * (d / 1.25)), fx = sin(rad(g.lacet)), fz = cos(rad(g.lacet)), rx = g.p[0] - TOBO_E200[0], rz = g.p[2] - TOBO_E200[2], rn = Math.hypot(rx, rz);
			const cx0 = g.p[0] + 13 * fx + 7 * rx / rn, lim = SX + 14.5, cx = (cx0 + lim + Math.sqrt((cx0 - lim) ** 2 + 4)) / 2;   // jamais derrière le hall ni la villa (un montant blanc passait devant l'objectif)
			return {de: [cx, g.p[1] + 1.6, g.p[2] + 13 * fz + 7 * rz / rn], vers: [g.p[0], g.p[1] + 2.5, g.p[2]], fov: 42, near: 1.5, flou: 0};
		}, lum: "jour", sujet: null,
		jeu: ({t, d}) => {
			const g = surToboggan(TOBO_E200, 6, 20, 2.2, 0.08 + 0.5 * (d / 1.25));
			return <Ac {...sami(t, {pos: [g.p[0], g.p[1] + 0.25, g.p[2]], lacet: g.lacet, a: {...pose("assis", t, {sol: false}), brasD: [150, 24, 20], brasG: [150, 24, 20], racine: [-0.2, -14, 0]}, parties: VIF.souffle, expr: "rire"})} />;
		}},
	{n: "13b", t: T_13B, vue: {de: [PISC_E200[0] + 3, E200Y + 36, PISC_E200[2] + 17], vers: [PISC_E200[0], E200Y, PISC_E200[2] - 1], a: [PISC_E200[0] + 2, E200Y + 29, PISC_E200[2] + 13], aVers: [PISC_E200[0], E200Y, PISC_E200[2] - 1], fov: 58, near: 2, flou: 0}, kf: lineaire, lum: "jour", lieu: {sansPelouse: true}, sujet: null,   // (v8) vraie plongée (~65°) sur la grande piscine, qui remplit la largeur du cadre
		jeu: ({t}) => <Bouee p={[PISC_E200[0] + 1.5 * sin(t * 0.8), E200Y + 0.2, PISC_E200[2] + 0.5 * cos(t * 0.6)]} R={1.4} tube={0.5} c="#ff5a9a" />},
	{n: "13c", t: T_13C, vue: (t, d) => {const c: V3 = [SX - 12, E200Y, SZ + 32]; return {de: [c[0] + 0.4, c[1] + 5.6, c[2] + 15 - 1.2 * lis(k01(d, 0, 1.6))], vers: [c[0] - 0.7, c[1] + 2.8, c[2]], fov: 50, flou: 0};}, lum: "jour", sujet: [SX - 12, E200Y + 3.2, SZ + 32], rayon: 5,
		// (v8) le dinosaure ENTRE par la droite et s'arrête entier au centre-droit sur « dinosaure » (jamais coupé par le bord) ; Sami de 3/4 face qui rit
		jeu: ({t, d}) => {
			const c: V3 = [SX - 12, E200Y, SZ + 32], x = mx(3.4, 0.3, lis(k01(d, 0, 0.22)));
			return <>
				<Ac {...sami(t, {pos: [c[0] - 1.6, c[1], c[2]], lacet: -80 + 4 * sin(t * 0.9), expr: "rire", a: {...pose("rire", t), cou: [-2, 58, 0], brasD: [20, 14, 40], brasG: [20, 14, 40]}, regard: [0.2, 0]})} />
				<Dinosaure p={[c[0] + x, E200Y, c[2] + 3.6]} ry={-Math.PI / 2} s={0.78} t={t} course={d < 0.22 ? 1 : 0.15} bouche={0.5} joie={1} />
			</>;
		}},
	// ======================================== ligne 14 : le vigile
	{n: "14a", t: T_14A, vue: {de: [SX - 9.4, 5.5, ASC.sol[2] + 12.6], vers: [SX + 2.6, 4.3, ASC.sol[2] + 5.2], a: [SX - 8.6, 5.4, ASC.sol[2] + 12.0], aVers: [SX + 2.8, 4.3, ASC.sol[2] + 5.2], fov: 64, flou: 0}, kf: lineaire, lum: "jour", sujet: null,
		// (v8) Sami fait « viens » du bras droit, côté cabine (à l'opposé de Léo, qui arrive par +x) : aucun contact entre les deux (contrôle outils/controle_maison_haute.sh)
		jeu: ({t, d}) => <>
			<CabineAscenseur p={ASC.cabine} ouvert={1} etage="200" echelle={1.3} />
			<Ac {...samiA14(t)} />
			<Ac {...leoA14(t, d)} />
			<Ac {...fig("Vigile", VIGILE, t, {pos: ASC.vigile, lacet: 90, expr: "neutre", a: {brasD: [8, 8, 14], brasG: [8, 8, 14]}, humeur: "calme"})} />
		</>},
	{n: "14b", t: T_14B, vue: (t, d, dur) => {
			const V = ASC.vigile, fx = sin(rad(18)), fz = cos(rad(18));
			if (d >= 0.85) return {de: [V[0] + 1.4 + 4.6, 1.1, V[2] + 4.3 + 6.4], vers: [V[0] + 1.4, 2.1, V[2] + 4.3], fov: 48, flou: 0};   // insert : pièce bleue au coude et baskets de Léo
			const k = lis(k01(d, 0, 0.85)), R = mx(9.6, 6.2, k);
			return {de: [V[0] + R * fx + mx(2.6, 0, k), V[1] + mx(5.4, 5.0, k), V[2] + R * fz], vers: [V[0], V[1] + mx(4.9, 4.55, k), V[2]], fov: mx(40, 22, k), flou: 0};
		}, kf: lineaire, lum: "jour", sujet: [ASC.vigile[0], 5.0, ASC.vigile[2]], rayon: 4, st: 1290,
		// (22/12, v7) 0-0,4 s froid (neutre fermé), puis « mes habits » : mépris, la tête descend (il toise), la caméra se jette sur les lunettes (reflet de Léo dans les verres), puis insert de 0,43 s sur la pièce bleue du coude et les baskets
		jeu: ({t, d}) => <>
			<Ac {...fig("Vigile", VIGILE_REFLET, t, {pos: ASC.vigile, lacet: 18, expr: d < 0.5 ? "neutre" : "mepris", a: {cou: [6 + 24 * lis(k01(d, 0.42, 0.85)), 0, 0], brasD: [8, 8, 14], brasG: [8, 8, 14]}, humeur: "calme"})} />
			{d >= 0.85 && <Ac {...leo(t, {pos: [ASC.vigile[0] + 1.4, 0.4, ASC.vigile[2] + 4.3], lacet: 195, expr: "gene", a: {cou: [10, 0, 0], brasD: [8, 8, 14], brasG: [8, 8, 14]}, regard: [0, -0.2]})} />}
		</>},
	{n: "14c", t: T_14C, vue: {de: [SX + 1.5, 5.4, SZ + 37], vers: [SX + 0.5, 2.4, SZ + 10], a: [SX + 1.5, 5.2, SZ + 35], aVers: [SX + 0.5, 2.4, SZ + 10], fov: 62, flou: 0}, kf: lineaire, lum: "jour", sujet: null, st: 1330,
		// (v8) caméra de face (côté +z, devant les portes) : portes qui se ferment devant Léo qui recule, vigile de 3/4 face, Sami lisible derrière la vitre, dallage clair devant (plus de pelouse)
		jeu: ({t, d}) => {
			const rec = lis(k01(d, 0.3, 1.3)), clo = lis(k01(d, 0.5, 1.2));
			return <>
				<mesh material={matUni("#d9dde4", 0.6)} position={[SX, 0.28, SZ + 24]} receiveShadow><boxGeometry args={[90, 0.2, 40]} /></mesh>
				<CabineAscenseur p={ASC.cabine} ouvert={1 - clo} etage="200" echelle={1.3} />
				<Ac {...sami(t, {pos: [SX, 0.78, SZ + 8.2], lacet: 0, expr: "gene", a: {brasD: [10, 8, 14], brasG: [10, 8, 14], cou: [6, -4, 0]}, regard: [0, -0.2], humeur: "nerveux"})} />
				<Ac {...leo(t, {pos: [SX + 3.3 + 0.4 * rec, 0.4, SZ + 15.5 + 4.5 * rec], lacet: -155, a: {...pose("marcher", -(t) * 0.9), cou: [4, 0, 0]}, parties: VIF.marche, expr: "gene", regard: [0.3, 0]})} />
				<Ac {...fig("Vigile", VIGILE, t, {pos: [SX - 4.4, 0.4, SZ + 13.5], lacet: 38, expr: "mepris", a: {brasD: [88 * lis(k01(d, 0.1, 0.5)), -6, 6, 0, 0], brasG: [8, 8, 14]}, parties: VIF.haut, humeur: "calme"})} />
			</>;
		}},
	// ======================================== ligne 15 : « Apparemment, les gens d'en bas n'ont pas le droit… »
	{n: "15a", t: T_15A, vue: (t, d, dur) => {
			// (v8) caméra basse à 9 unités derrière Léo (tiers bas du cadre), qui se redresse sur la tour : contre-plongée centrée, les nuages en haut
			const k = lis(cl(d / dur, 0, 1)), pit = mx(12, 52, k), cam: V3 = [T1.x, mx(-4.7, -3.4, k), mx(-124.5, -126, k)];
			return {de: cam, vers: [cam[0], cam[1] + Math.sin(rad(pit)) * 100, cam[2] - Math.cos(rad(pit)) * 100], fov: 76, far: 30000, near: 2, flou: 0};
		}, lum: "jour", lieu: {cielHaut: 0.35, nuagesCouches: true, sansHerbes: true},
		ecl: {soleil: {c: "#fff0dc", i: 3.2, dir: [-70, 30, 10], ombre: 60}}, sujet: [T1.x, -4.3, -134], rayon: 4, st: 880,
		// (v8) soleil venu de la gauche (1a : de face) ; sous-titre au-dessus de Léo
		jeu: ({t, d}) => <Ac {...leo(t, {pos: [T1.x, FY, -134], lacet: 180, expr: "soupir", a: {cou: [-26 * lis(k01(d, 0.1, 1.4)), 0, 0], brasD: [8, 8, 14], brasG: [8, 8, 14]}, humeur: "triste"})} />},
	// ====== FIN LOT A (le lot B ajoute ses plans ici, à partir de 16a ; mettre LOT_B_FAIT = true et AVEC_BRUITAGES = true) ======
	// ======================================== LOT B ligne 16 : « Mais un matin, tout a changé. »
	{n: "16a", t: T_16A, vue: {de: [-4, -6.5, 34], vers: [-24, -3.5, -22], a: [-8, -6.3, 20], aVers: [-22, -3.3, -22], fov: 54, flou: 0}, kf: lineaire, lum: "matin", sujet: null, st: 1340,
		jeu: ({t, d}) => <>
			<Bidon p={[-3, FY, 14]} h={1.5} />
			<Ac {...fig("Vieux", VIEUX_BIDON, t, {pos: [-3, FY + 1.5, 14], lacet: -60, a: {...pose("assis", t), cou: [6, 0, 0]}, parties: VIF.assis, expr: "neutre", humeur: "las"})} />
			<Ac {...fig("Balay", BALAYEUSE, t, {pos: [-12, FY, 0], lacet: 120, objetD: hh(Balai), a: {brasD: [38 + 10 * sin(t * 4), 6, 14, 0, 0], brasG: [30, 10, 60], taille: [8 + 3 * sin(t * 4), 0, 0], cou: [10, 0, 0]}, parties: VIF.haut})} />
			<Mouette p={[mx(-60, 20, k01(d, 0, 1.9)), 9 + sin(t * 1.2), mx(30, -10, k01(d, 0, 1.9))]} ry={-1.2} s={2.0} t={t} vol={1} /></>},
	// ======================================== ligne 17 : le séisme
	{n: "17a", t: T_17A, vue: mouv({de: [-1.3, -5.0, -12.7], vers: [-9.4, -5.4, -17.0], a: [-1.6, -4.9, -12.9], aVers: [-9.4, -5.0, -16.6], fov: 52, near: 0.2, flou: 0}, lineaire, (t) => 0.1 * fond(t, T_17A, T_17A + 0.5, T_17B, T_17B + 0.3)),
		// LOT B v2 : caméra à la porte, côté pieds/épaule de Léo, 3/4 face quand il se redresse ; ampoule déplacée (plus haute, à 2 de la tête, lumière douce) et plus douce : dans le champ, loin du corps
		lum: "caisse", lieu: (t) => ({etat: "caisse", secousse: 0.2 + 0.8 * k01(t, T_17A, T_17B), ampouleDec: [-0.4, 0, -1.0], ampouleI: 45}), sujet: [-9.2, -5.4, -15.6], rayon: 3, st: 1340,
		jeu: ({t, d}) => {
			const up = lis(k01(d, 1.0, 1.35));
			const lie: Angles4 = {racine: [0, -88 * (1 - up), 0], jambeD: [0, 0, 0, 0], jambeG: [0, 0, 0, 0], brasD: [6, 8, 14], brasG: [6, 8, 14], taille: [0, 0, 0], cou: [-4 * (1 - up), 0, 0]};
			const assis: Angles4 = {...lie, jambeD: [-88 * up, 0, 0, 0], jambeG: [-88 * up, 0, 0, 0], brasD: [20 * up, 8, 30 * up + 14], brasG: [20 * up, 8, 30 * up + 14]};
			return <Ac {...leo(t, {pos: [-9.3, -7.0, -15.4], lacet: 38 * up, expr: up > 0.3 ? "surpris" : "gene", a: poser(assis), parties: ["cou"] as Partie[], regard: [0, 0.2], humeur: "attentif"})} />;
		}},
	{n: "17b", t: T_17B, vue: mouv({de: [8, -5.5, 36], vers: [-24, -3, 0], a: [5, -5.6, 31], aVers: [-24, -2.6, 0], fov: 54, flou: 0}, lineaire, (t) => 0.22 * fond(t, T_17B, T_17B + 0.3, T_17C, T_17C + 0.3)),
		lum: "matin", lieu: (t) => ({etat: "matin", seisme: 0.7}), sujet: null,
		jeu: ({t, d}) => <><Gravats t={t} a={1} /><BidonRoule p={[-8, FY, 20]} roule={5 * d} /></>},
	{n: "17c", t: T_17C, vue: mouv({de: [22, -6.2, 41], vers: [-4, -3.5, 22], a: [23, -6, 40], aVers: [-6, -3.4, 22], fov: 56, flou: 0}, lineaire, (t) => 0.22 * fond(t, T_17C, T_17C + 0.1, T_17C + 0.7, T_18A)),
		lum: "matin", lieu: {etat: "matin", seisme: 0.7}, sujet: null,
		jeu: ({t, d}) => <>
			<Gravats t={t} a={1} />
			{[[-12, 26, 2, 32, 0, 0], [-6, 12, 8, 22, 1, 1], [-22, 8, -8, 18, 2, 2]].map(([x0, z0, x1, z1, hi, ph], i) => {
				const u = d / 1.1, x = mx(x0, x1, u), z = mx(z0, z1, u), lac = deg(Math.atan2(x1 - x0, z1 - z0));
				return <Ac key={i} {...fig("Cour" + i, HABITANTS_BAS[hi], t, {pos: [x, FY, z], lacet: lac, a: {...pose("courir", t, {phase: ph * 0.2, sol: false}), brasD: [150, 24, 40], brasG: i === 1 ? [150, -24, 40] : pose("courir", t, {phase: ph * 0.2, sol: false}).brasG}, parties: VIF.marche, expr: "peur"})} />;
			})}</>},
	// ======================================== ligne 18 : « Et puis… boum ! »
	{n: "18a", t: T_18A, vue: mouv({de: [-2.2, -7.2, 0], vers: [-3.8, -6.2, -9], a: [-2.8, -7.0, -2.6], aVers: [-3.8, -4.4, -8.6], fov: 54, flou: 0}, lineaire),
		lum: "matin", lieu: {etat: "matin", caissePorte: 1}, sujet: [-3.6, -4.3, -8.4], rayon: 3,
		jeu: ({t, d}) => {
			const w = k01(d, 0, 0.35);
			return <Ac {...leo(t, {pos: [-3.6, FY, mx(-11.2, -8.4, lis(w))], lacet: 0, expr: "gene", a: {...(w < 1 ? marche(t) : {}), cou: [-34 * lis(k01(d, 0.2, 0.7)), 0, 0], brasD: [8, 8, 14], brasG: [8, 8, 14]}, parties: w < 1 ? VIF.marche : VIF.debout, regard: [0, 0.8]})} />;
		}},
	{n: "18b", t: T_18B, vue: mouv({de: [-26, -6, -4], vers: [80, 2, -30], a: [-22, -5.6, -5], aVers: [80, 3, -30], fov: 64, flou: 0}, lineaire, (t) => 0.5 * fond(t, T_18B, T_18B + 0.05, T_18B + 0.4, T_19A)),
		lum: "matin", lieu: (t) => ({etat: "matin", seisme: 1.2, impact: (t - T_18B) * 2.5}), sujet: [-14, -4.3, -8], rayon: 3,
		jeu: ({t, d}) => <Ac {...leo(t, {pos: [-14, FY, -8], lacet: 90, expr: "choqueMuet", a: {brasD: mixB(REST, [130, 20, 120], lis(k01(d, 0.05, 0.25))), brasG: mixB(REST, [130, 20, 120], lis(k01(d, 0.05, 0.25))), racine: [0, -6 * lis(k01(d, 0.05, 0.3)), 0]}, regard: [0.3, 0.3]})} />},
	// ======================================== ligne 19 : le manoir tombe
	{n: "19a", t: T_19A, vue: (t, d, dur) => {
			const k = 0.5 + 0.485 * (d / dur), y = FY - 0.4 + (1 - k) ** 2 * 1500, m: V3 = [MH.manoir.c[0] - 30 * (1 - k), y, MH.manoir.c[2] - 60 * (1 - k)];
			return {de: [mx(44, 82, d / dur), -7, mx(40, 36, d / dur)], vers: [m[0], m[1] * 0.85 - 4, m[2]], fov: 66, far: 30000, flou: 0};
		}, lum: "matin", lieu: (t) => ({etat: "matin", manoir: "chute", chuteK: 0.5 + 0.485 * k01(t, T_19A, T_19B)}), sujet: null, jeu: () => null},
	{n: "19b", t: T_19B, vue: mouv({de: [12, -2.0, 42], vers: [112, -0.5, -45], a: [13.5, -1.8, 40.8], aVers: [112, 1.0, -45], fov: 62, flou: 0}, lineaire, (t) => 0.55 * fond(t, T_19B + 0.28, T_19B + 0.34, T_19B + 0.6, T_19B + 1.2)),
		// LOT B v2 : caméra de niveau sur le terrain vague, Léo ENTIER dans le tiers bas (à 11 de la caméra, dans l'axe du manoir), le manoir qui tombe au loin
		lum: "matin", lieu: (t) => {
			const u = t - T_19B, imp = u - 0.3;
			return {etat: "matin", manoir: u < 0.3 ? "chute" : "pose", chuteK: 0.93 + 0.07 * k01(u, 0, 0.3), seisme: u < 0.3 ? 0 : 2.2 * Math.exp(-(u - 0.3) * 2.2), impactR: 55, impact: imp > 0 ? imp * 4.5 : undefined};
		}, sujet: [23.3, -4.3, 32.2], rayon: 3, st: 1340,
		jeu: ({t, d}) => <Ac {...leo(t, {pos: [23.3, FY, 32.2], lacet: 118, expr: "choqueMuet", a: {brasD: mixB(REST, [140, 18, 125], lis(k01(d, 0.25, 0.5))), brasG: mixB(REST, [140, 18, 125], lis(k01(d, 0.25, 0.5))), racine: [0, -8 * lis(k01(d, 0.25, 0.55)), 0]}, regard: [0.2, 0.2]})} />},
	// ======================================== ligne 20 : murs d'or, fenêtres en diamant, piscine
	{n: "20a", t: T_20A, vue: {de: [60, -2, -2], vers: [88, 9, -26], a: [82, -1, -6], aVers: [128, 9, -26], fov: 54, flou: 0}, kf: lineaire, lum: "matin", lieu: {etat: "matin", manoir: "pose"}, sujet: null, jeu: ({t}) => null},
	{n: "20b", t: T_20B, vue: {de: [180, -3, -16], vers: [144, 8, -29], a: [180, -2.4, -30], aVers: [144, 9, -38], fov: 50, flou: 0}, kf: lineaire, lum: "matin", lieu: {etat: "matin", manoir: "pose"}, sujet: null, jeu: () => null},
	{n: "20c", t: T_20C, vue: {de: [-20, 160, 60], vers: [66, -9, -80], a: [10, 140, 40], aVers: [78, -9, -86], fov: 62, flou: 0}, kf: lineaire, lum: "matin", lieu: {etat: "matin", manoir: "pose"}, sujet: null, jeu: () => null},
	// ======================================== ligne 21 : la foule
	{n: "21a", t: T_21A, vue: {de: [112, -1.5, 42], vers: [112, 6, -30], a: [112, -1.2, 39], aVers: [112, 7, -30], fov: 64, flou: 0}, kf: lineaire, lum: "matin", lieu: {etat: "matin", manoir: "pose"}, sujet: null, st: 1340,
		// LOT B v2 : plan large centré, foule à distance des marches (rien sous la caméra), manoir entier
		jeu: ({t}) => <><><FouleMH t={t} garde={(q) => q.z < 18} /><FouleCentre t={t} garde={(q) => q.z < 18} /></>{vivants(t).map((v, i) => <Ac key={i} {...v} />)}</>},
	{n: "21b", t: T_21B, vue: {de: [121, -4.4, 24], vers: [112, -1.5, -30], a: [119, -4.3, 21], aVers: [112, -1.2, -30], fov: 48, flou: 0}, kf: lineaire, lum: "matin", lieu: {etat: "matin", manoir: "pose"}, sujet: [112, -4.3, -6], rayon: 4, st: 1340,
		// LOT B v2 : un figurant en tenue colorée, filmé DE DOS vers les marches et les portes ; il avance d'un pas puis recule
		jeu: ({t, d}) => {
			const av = lis(k01(d, 0.1, 0.65)) * (1 - lis(k01(d, 1.0, 1.55)));
			const mv = d > 0.1 && d < 0.65 ? 1 : d > 1.0 && d < 1.55 ? -1 : 0;
			return <><><FouleMH t={t} garde={(q) => q.z < 18} /><FouleCentre t={t} garde={(q) => q.z < 18} /></>{vivants(t).map((v, i) => <Ac key={i} {...v} />)}
				<Ac {...fig("Homme", HABITANTS_BAS[4] ?? HABITANTS_BAS[1], t, {pos: [112, FY, -3.5 - 4.5 * av], lacet: 180, a: mv ? marche(t * mv) : {cou: [0, 0, 0]}, parties: mv ? VIF.marche : VIF.debout, expr: "peur", regard: [0.4 * sin(d * 3), 0.3]})} /></>;
		}},
	// ======================================== ligne 22 : un truc bizarre
	{n: "22a", t: T_22A, vue: gros([96, -4.3, 2], faceM(96, 2) - 22, 9, {fov: 34, flou: 3, pas: 1.6, dy: 0.2}), kf: vif, lum: "matin", lieu: {etat: "matin", manoir: "pose"}, sujet: [96, -4.3, 2], rayon: 3, st: 1340,
		jeu: ({t, d}) => <><FouleMH t={t} />{vivants(t).map((v, i) => <Ac key={i} {...v} />)}
			<Ac {...leo(t, {pos: [96, FY, 2], lacet: faceM(96, 2), expr: "surpris", a: {cou: [-2 + 20 * lis(k01(d, 0.7, 1.5)), 0, 0], brasD: [8, 8, 14], brasG: [8, 8, 14]}, regard: [0, 0.5 - 1.4 * lis(k01(d, 0.5, 1.2))]})} /></>},
	{n: "22b", t: T_22B, vue: gros([96, -4.55, 2], faceM(96, 2) + 20, 7.2, {fov: 26, flou: 3, pas: 0.6, dy: 0.1}), kf: vif, lum: "matin", lieu: {etat: "matin", manoir: "pose"}, sujet: [96, -4.3, 2], rayon: 3, st: 1340,
		jeu: ({t, d}) => <><FouleMH t={t} />{vivants(t).map((v, i) => <Ac key={i} {...v} />)}
			<Ac {...leo(t, {pos: [96, FY, 2], lacet: faceM(96, 2), expr: "surpris", a: {cou: [18, 0, 0], brasD: [8, 8, 14], brasG: [8, 8, 14]}, regard: [0.15 * sin(d * 2), -0.9]})} /></>},
	// ======================================== ligne 23 : la clé sur le seuil
	{n: "23a", t: T_23A, vue: {de: [-3.4, -6.4, -7.6], vers: [-4.2, -8.4, -10.7], a: [-3.9, -7.3, -9.0], aVers: [-4.2, -8.4, -10.7], fov: 34, flou: 0, near: 0.2}, kf: lineaire, lum: "matin", sujet: [-4.2, -8.4, -10.7], rayon: 1,
		jeu: ({t, d}) => <CleOr cadre="sol" p={MH.seuil} r={[0, 0.5, 0]} reflet={k01(d, 0.2, 1.4)} />},
	{n: "23b", t: T_23B, vue: {de: [-1.0, -5.8, -1.0], vers: [-4.2, -8.0, -11], a: [-3.0, -6.4, -3.4], aVers: [-4.2, -8.3, -11], fov: 52, flou: 0}, kf: lineaire, lum: "matin", sujet: null,
		jeu: ({t, d}) => <CleOr cadre="sol" p={MH.seuil} r={[0, 0.5, 0]} reflet={0.5} />},
	// ======================================== ligne 24 : la clé ramassée, les portes
	{n: "24a", t: T_24A, vue: mouv({de: [0.6, -6.5, -7.6], vers: [-4.2, -7.9, -10.6], a: [0.3, -6.3, -7.9], aVers: [-4.1, -7.3, -10.4], fov: 50, near: 0.2, flou: 0}, lineaire), lum: "matin", sujet: [-4.2, -7.6, -10.4], rayon: 3, st: 1340,
		// LOT B v2 : INSERT main + clé (caméra basse, de côté, ~4). La clé est posée à plat sur le seuil ; la main descend du haut du cadre, se pose dessus (contact à d = TC) ; dès le contact la clé est portée par le repère de la main (repereMain4), sa pose se fond de « à plat » à « tenue » en 5 images (position et orientation continues, aucun saut), puis elle est soulevée.
		jeu: ({t, d}) => {
			const TC = 0.5, BL = 0.17, w = lis(k01(d, TC, TC + BL)), SK = 0.95;
			const cleP = new THREE.Vector3(-4.2, -8.3, -10.7), haut = new THREE.Vector3(-3.8, -5.9, -10.3), debut = new THREE.Vector3(-4.2, -6.4, -9.5);
			const cible = (dd: number) => dd < TC ? debut.clone().lerp(cleP, lis(k01(dd, 0.02, TC))) : cleP.clone().lerp(haut, lis(k01(dd, TC + 0.1, 1.3)));
			const corps = (tt: number, T: THREE.Vector3): AcT => tendre(leo(tt, {pos: [-4.4, FY, -8.5], lacet: 180, expr: "neutre", regard: [0, -0.6], a: {...pose("unGenou", tt), taille: [24, 0, 0], cou: [-4, 0, 0], brasG: [20, 8, 40]}, parties: ["cou", "taille"] as Partie[]}), -1, T, 0);
			const f = corps(t, cible(d));
			// repère « main » équivalent de la clé à plat (CleOr cadre "sol" : p = seuil, r = [0, 0.5, 0] ; cadre "main" = Rx(90°) · T(0, 0,12 s, 0))
			const Kf = new THREE.Matrix4().compose(new THREE.Vector3(MH.seuil[0], MH.seuil[1] + 0.07 * SK, MH.seuil[2]), new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0.5, "XYZ")), new THREE.Vector3(1, 1, 1));
			const En = new THREE.Matrix4().makeRotationX(Math.PI / 2).multiply(new THREE.Matrix4().makeTranslation(0, 0.12 * SK, 0));
			const Hf = Kf.clone().multiply(En.clone().invert());
			let H = Hf;
			if (d >= TC) {
				const Hh = repereMain4(propsVifDoux(argsAc(f, "calme")), -1);
				const p1 = new THREE.Vector3(), q1 = new THREE.Quaternion(), s1 = new THREE.Vector3(), p2 = new THREE.Vector3(), q2 = new THREE.Quaternion(), s2 = new THREE.Vector3();
				Hf.decompose(p1, q1, s1); Hh.decompose(p2, q2, s2);
				H = new THREE.Matrix4().compose(p1.lerp(p2, w), q1.slerp(q2, w), new THREE.Vector3(1, 1, 1));
			}
			return <><group matrixAutoUpdate={false} matrix={H}><CleOr cadre="main" s={SK} /></group><Ac {...f} /></>;
		}},
	{n: "24b", t: T_24B, vue: {de: [112, -8.2, 38], vers: [112, 6, -27], a: [112, -8.0, 33.5], aVers: [112, 6.6, -27], fov: 52, flou: 0}, kf: lineaire, lum: "matin", lieu: (t) => ({etat: "matin", manoir: "pose", portes: lis(k01(t, T_24B + 0.15, T_24B + 1.5))}), sujet: [112, -4.3, -4], rayon: 4, st: 1340,
		// LOT B v2 : contre-plongée centrée SYMÉTRIQUE de loin ; Léo petit et bas, de dos, devant les marches ; portes, lumière dorée et foule qui recule sur les côtés dans le champ
		jeu: ({t, d}) => {
			const rec = lis(k01(d, 0.7, 1.2));
			return <>
				<FouleMH t={t} recul={2.2 * rec} garde={(q) => Math.abs(q.x - 112) > 14 && q.z < 14} />{vivants24(t, rec).map((v, i) => <Ac key={i} {...v} />)}
				<Ac {...leo(t, {pos: [112, FY, -4], lacet: 180, expr: "tendre", a: {brasD: [158, 12, 14], brasG: [8, 8, 14], cou: [-8, 0, 0]}, objetD: hh(CleOr, {cadre: "main", s: 1.6}), regard: [0, 0.4]})} /></>;
		}},
	// ======================================== ligne 25 : le hall, l'écran s'allume
	{n: "25a", t: T_25A, vue: mouv({de: [HX + 1.2, 4.8, -4], vers: [HX, 9.0, -69], a: [HX, 5.3, -39], aVers: [HX, 10.5, -69], fov: 58, flou: 0}, lineaire), lum: "hall", lieu: {etat: "hall", zones: ["hall"]}, sujet: [HX, 4.4, -34], rayon: 6, st: 1340,
		// LOT B v2 : 25a + 25b + 26a = UN SEUL plan, une lente avancée continue derrière Léo qui marche vers l'écran ; l'écran passe d'éteint à neige (« allumé ») puis au visage (« identifié »)
		jeu: ({t, d, dur}) => {
			const u = k01(d, 0, dur - 0.15), z = -16 - 36 * (0.7 * u + 0.3 * (1 - (1 - u) ** 2)), walk = u < 0.985;
			const etat = t < T_26A ? (t < T_25B + 0.15 ? "eteint" : "allume") : "visage";
			return <><EcranHall etat={etat} t={t} lumiere={etat === "visage" ? 110 : etat === "allume" ? 300 : 0} couleur={etat === "visage" ? "#d4e4ff" : undefined} />
				<Ac {...leo(t, {pos: [HX, 0.06, z], lacet: 180, a: walk ? marche(t * 1.4) : {cou: [-10, 0, 0], brasD: [8, 8, 14], brasG: [8, 8, 14]}, parties: walk ? VIF.marche : VIF.debout, expr: "tendre", regard: [0, 0.3]})} /></>;
		}},
	// ======================================== ligne 26 : « Nouveau propriétaire identifié. »
	{n: "26b", t: T_26B, vue: gros([HX, 4.8, -56], 180, 8.5, {fov: 36, flou: 3, pas: 1.2, tourne: -14, dy: 0.1}), kf: vif, lum: "hall", lieu: {etat: "hall", zones: ["hall"]}, sujet: [HX, 4.8, -56], rayon: 3, st: 1340,
		// LOT B v2 : sourire FERMÉ (voix off : aucune fausse parole), lumière d'écran moins froide
		jeu: ({t}) => <><EcranHall etat="visage" t={t} lumiere={110} couleur="#d4e4ff" />
			<Ac {...leo(t, {pos: [HX, 0.06, -56], lacet: 180, expr: "sourire", a: {cou: [-6, 0, 0], brasD: [8, 8, 14], brasG: [8, 8, 14]}, regard: [0, 0.2]})} /></>},
	// ======================================== ligne 27 : les écrans de la ville, le milliardaire
	{n: "27a", t: T_27A, vue: (t) => {
			// v3 : plan large fixe sur 6 écrans de façade (4 devant, 2 plus haut derrière), tous allumés avant « tous » ; léger glissement de caméra
			const u = cl((t - T_27A) / 1.8, 0, 1);
			return {de: [-190 + 6 * u, 16, -52], vers: [-186 + 4 * u, 50, -190], fov: 64, far: 30000, flou: 0};
		}, lum: "matin", lieu: (t) => ({etat: "matin", ecrans: cl(1 + Math.floor((t - T_27A - 0.05) / 0.18), 0, 6) * (t >= T_27A + 0.05 ? 1 : 0), manoir: "pose"}), sujet: null, st: 1340, jeu: () => null},
	{n: "27b", t: T_27B, vue: mouv({de: [S0[0] + 5.4, S0[1] + 5.0, S0[2] + 7.2], vers: [S0[0] - 2.0, S0[1] + 3.5, S0[2] - 8.5], a: [S0[0] + 4.6, S0[1] + 4.8, S0[2] + 6.4], aVers: [S0[0] - 2.2, S0[1] + 3.3, S0[2] - 8.5], fov: 46, flou: 0, far: 30000}, lineaire),
		// LOT B v2 : par-dessus l'épaule du milliardaire : l'écran (portrait de Léo) devant lui, la coupe qui tombe dans le champ (plus de mât ni de tige derrière sa tête)
		lum: "espace", lieu: {etat: "espace", zones: ["espace"]}, sujet: [S0[0], S0[1] + 4, S0[2] - 2.5], rayon: 4, st: 1340,
		jeu: ({t, d}) => {
			const td = M(26, "voir") - 0.25, ch = lis(k01(t, td, td + 0.2)), r = ressortT(t - td, 3.4, 0.4);
			const mk = (tt: number, avecCoupe: boolean): AcT => fig("Mill", avecCoupe ? MILLIARDAIRE_COUPE(0.8) : MILLIARDAIRE, tt, {pos: [S0[0] + 0.4, S0[1], S0[2] - 2.2], lacet: 155, expr: ch > 0.3 ? "choque" : "sourire", a: {brasD: mixB([44, 14, 100, 0, 0], [150, 30, 20, 0, 0], ch * r), brasG: mixB([12, 10, 30, 0, 0], [140, -30, 24, 0, 0], ch * r), cou: [-4 - 6 * ch, 0, 0], taille: [-3 * ch, 0, 0]}, parties: ["cou"] as Partie[], humeur: "las", regard: [0, 0]});
			const av = t < td;
			let coupe: React.ReactNode = null;
			if (!av) {
				const f0 = mk(td, true), P = palmeDe(f0, -1), tau = t - td, y = Math.max(S0[1] + 0.35, P.y - 0.5 * COUPE_G * tau * tau), sol = y <= S0[1] + 0.36;
				coupe = <CoupeVerre cadre="objet" p={[P.x + 0.6 * tau, y, P.z]} r={sol ? [0, 0, 1.4] : [0.5 * tau * 4, 0, 0.9 * tau * 3]} s={1.0} niveau={sol ? 0.1 : 0.7} />;
			}
			return <><SalonDome /><EcranGeant etat="visage" p={[S0[0] - 6.2, S0[1] + 0.2, S0[2] - 9.6]} ry={0.4} w={9.6} h={5.4} lumiere={0} /><Ac {...mk(t, av)} />{coupe}</>;
		}},
	// ======================================== ligne 28 : la foule se fige
	{n: "28a", t: T_28A, vue: mouv({de: [152, -4.5, 12], vers: [106, 10, -12], a: [148, -4.3, 9], aVers: [108, 11, -14], fov: 62, flou: 0}, lineaire), lum: "matin", lieu: {etat: "matin", manoir: "pose"}, sujet: null, st: 1340,
		// LOT B v2 : un écran géant (Léo) au-dessus des portes, foule vue de 3/4 qui lève les visages vers lui, poses vivantes
		jeu: ({t}) => <><><FouleMH t={t} garde={(q) => Math.hypot(q.x - 152, q.z - 12) > 16} /><FouleCentre t={t} /></>
			<EcranGeant etat="visage" p={[112, 13, -22.5]} w={21.3} h={12} lumiere={0} />
			{vivants(t).map((v, i) => <Ac key={i} {...merge(v, {a: {cou: [-26 + 2 * sin(t * 1.1 + i), 0, 0], brasD: [10 + 6 * sin(t * 1.3 + i), 8, 14], brasG: [10 + 6 * sin(t * 1.1 + i * 2), -8, 14]}, expr: "surpris", regard: [0, 0.9]})} />)}
			{VIV28.map(([x, z], i) => <Ac key={"e" + i} {...fig("Ex" + i, FOULE_T2[i], t, {pos: [x, FY, z], lacet: faceM(x, z) + (i % 2 ? 12 : -12), expr: i % 2 ? "choque" : "surpris", a: {cou: [-28 + 2 * sin(t * 1.1 + i), 0, 0], brasD: [10, 8, 14], brasG: i === 1 ? [130, -14, 120, 30, 0] : [10 + 8 * sin(t * 1.2 + i), 8, 14]}, regard: [0, 0.9]})} />)}</>},
	// ======================================== ligne 29 : « Attention. »
	{n: "29a", t: T_29A, vue: mouv({de: [HX, 4.6, -18], vers: [HX, 10, -69], a: [HX, 4.8, -26], aVers: [HX, 11, -69], fov: 62, flou: 0}, lineaire), lum: "alerte", ecl: ECL_DOUX, lieu: {etat: "alerte", zones: ["hall"]}, sujet: [HX, 4.4, -56], rayon: 4, st: 1340,
		jeu: ({t}) => <><EcranHall etat="alerte" t={t} lumiere={70} />
			<Ac {...leo(t, {pos: [HX, 0.06, -56], lacet: 180, expr: "choqueMuet", a: {cou: [-8, 0, 0], brasD: [8, 8, 14], brasG: [8, 8, 14]}, regard: [0, 0.3]})} /></>},
	{n: "29a2", t: T_29A2, vue: gros([HX, 4.8, -56], 190, 8.5, {fov: 36, flou: 3, pas: 1.0, tourne: -8, dy: 0.1}), kf: vif, lum: "alerte", ecl: ECL_DOUX, lieu: {etat: "alerte", zones: ["hall"]}, sujet: [HX, 4.8, -56], rayon: 3, st: 1340,
		jeu: ({t}) => <><EcranHall etat="alerte" t={t} lumiere={70} />
			<Ac {...leo(t, {pos: [HX, 0.06, -56], lacet: 180, expr: "choqueMuet", a: {cou: [-4, 0, 0], brasD: [8, 8, 14], brasG: [8, 8, 14]}, regard: [0, 0.1]})} /></>},
	{n: "29b", t: T_29B, vue: gros([HX, 4.75, -56], 155, 7.2, {fov: 26, flou: 3, pas: 0.7, dy: 0.1, penche: 8}), kf: vif, lum: "alerte", ecl: ECL_DOUX, lieu: {etat: "alerte", zones: ["hall"]}, sujet: [HX, 4.8, -56], rayon: 3, st: 1340,
		jeu: ({t}) => <><EcranHall etat="alerte" t={t} lumiere={70} />
			<Ac {...leo(t, {pos: [HX, 0.06, -56], lacet: 180, expr: "choqueMuet", a: {cou: [-2, 0, 0], brasD: [8, 8, 14], brasG: [8, 8, 14]}, regard: [0, 0.1]})} /></>},
	// ======================================== ligne 30 : les manoirs descendent
	{n: "30a", t: T_30A, vue: {de: [20, -6, 40], vers: [10, 190, -200], a: [60, -6, 40], aVers: [90, 130, -200], fov: 66, far: 30000, flou: 0}, kf: lineaire, lum: "ombre", lieu: (t) => ({etat: "ombre", descente: 0.3 + 0.7 * k01(t, T_30A, T_30B), manoir: "pose"}), sujet: null, jeu: () => null},
	{n: "30b", t: T_30B, vue: gros([112, -4.3, -8], 42, 11, {fov: 36, flou: 3, pas: 1.0, dy: 0.2}), kf: vif, lum: "ombre", lieu: {etat: "ombre", descente: 1, manoir: "pose"}, sujet: [112, -4.3, -8], rayon: 3, st: 1340,
		jeu: ({t, d}) => <Ac {...leoCle(t, d)} />},
	{n: "30c", t: T_30C, vue: gros([112, -3.6, -8], -40, 11, {fov: 44, flou: 2, pas: 0.9, dy: 0.2}), kf: vif, lum: "ombre", lieu: {etat: "ombre", descente: 1, manoir: "pose"}, sujet: [112, -4.3, -8], rayon: 3, st: 1340,
		jeu: ({t, d}) => <Ac {...merge(leoCle(t, d), {a: {brasD: [32, 72, 92], cou: [-34 * lis(k01(d, 0.1, 0.7)), 0, 0]}, regard: [-0.1, 0.8]})} />},

];

// ---------------------------------------------------------------- scène
const Scene: React.FC<{t: number}> = ({t: tv}) => {
	const pret = usePret4();
	const t = Math.min(tv + (Number(getInputProps().eps) || 0.0004), T_FIN_PLANS);
	let i = 0; for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j;
	const p = PLANS[i], fin = finDe(i), d = t - p.t, dur = fin - p.t, k = d / dur;
	const fn = typeof p.vue === "function";
	const v0: Vue = (getInputProps() as {vueDiag?: Vue}).vueDiag ?? (typeof p.vue === "function" ? p.vue(t, d, dur) : p.vue);   // vueDiag : caméra de diagnostic (props), jamais utilisée en rendu final
	// caméra à la main : bruit lent, proportionnel à la distance de visée (jamais un tirage par image)
	const dist = new THREE.Vector3(...v0.de).distanceTo(new THREE.Vector3(...v0.vers)), am = cl(0.0022 * dist, 0.03, 0.5);
	const hn = (g: number): V3 => [bruit(t * 0.9, g) * am, bruit(t * 1.1, g + 3) * am * 0.8, bruit(t * 0.8, g + 6) * am];
	const od = hn(1), ov = hn(5);
	const ad = (q: V3, o: V3): V3 => [q[0] + o[0], q[1] + o[1], q[2] + o[2]];
	const V = (q: V3) => new THREE.Vector3(...q);
	const vue: Vue4 = {de: V(ad(v0.de, od)), vers: V(ad(v0.vers, ov)), a: v0.a ? V(ad(v0.a, od)) : undefined, aVers: v0.aVers ? V(ad(v0.aVers, ov)) : undefined, fov: v0.fov, flou: v0.flou, penche: v0.penche, near: v0.near ?? 0.4, far: v0.far ?? 15000, secousse: p.secousse?.(t)};
	const kc = fn ? 0 : (p.kf ?? vif)(Math.min(1, k));
	const cam = V(v0.a ? ad(v0.a, od) : v0.de);
	const cible = v0.aVers && !fn ? V(v0.vers).lerp(V(v0.aVers), lis(kc)) : V(v0.vers);
	const sujet = p.sujet === null ? null : V(p.sujet ?? v0.vers);
	const lieu = typeof p.lieu === "function" ? p.lieu(t) : p.lieu ?? {};
	const etat: Etat = (lieu as {etat?: Etat}).etat ?? p.lum ?? "jour";
	const ecl = {...ECL_MH[p.lum ?? "jour"], ...(p.ecl ?? {})};
	return (<>
		<Cam4 v={vue} k={kc} t={t} />
		<Eclairage4 amb="jour" {...ecl} cible={((sujet ?? cible).toArray()) as V3} sujets={sujet ? [sujet] : []} rayon={p.rayon ?? 3} flou={v0.flou ?? 0} net={sujet ?? cible} {...(getInputProps() as Partial<Eclairage4Props>)} />
		<LieuMaisonHaute t={t} {...lieu} etat={etat} />
		{pret && <HumeurCtx.Provider value="calme">{p.jeu({t, d, k, dur})}</HumeurCtx.Provider>}
	</>);
};

// ---------------------------------------------------------------- sous-titres (comme MurEau : mots jaunes, jamais sur un visage ni sous ~1 450 px)
const AFF: [string[], string][] = [[["deux-centième"], "200ᵉ"]];
/** Mots jaunes de la partie 1 (liste du plan de fabrication ; le lot B complète si besoin). */
const JAUNE = /^(riche|haute|pauvres|milliardaires|l'espace|Lune|décharge|Sami|200ᵉ|dinosaure|vigile|manoir|diamant|diamants|clé|propriétaire|poussé|moi|or)$/i;
const MOTS: Mot[] = (() => {
	const out: Mot[] = [];
	for (let i = 0; i < MT.length; i++) {
		const f = AFF.find(([ws]) => ws.every((x, j) => MT[i + j] && MT[i + j].ligne === MT[i].ligne && MT[i + j].mot === x));
		if (f) {out.push({mot: f[1], debut: MT[i].debut, fin: MT[i + f[0].length - 1].fin, ligne: MT[i].ligne, fp: MT[i + f[0].length - 1].fp}); i += f[0].length - 1;} else out.push(MT[i]);
	}
	return out;
})();
type Bloc = {m: string; debut: number; fin: number; ligne: number};
const BLOCS: Bloc[] = (() => {
	const out: Bloc[] = [];
	for (let i = 0; i < MOTS.length; i++) {
		const a = MOTS[i], b = MOTS[i + 1];
		if (b && !a.fp && b.ligne === a.ligne && a.mot.length + b.mot.length <= 10 && b.debut - a.fin < 0.25) {out.push({m: `${a.mot} ${b.mot}`, debut: a.debut, fin: b.fin, ligne: a.ligne}); i++;}
		else out.push({m: a.mot, debut: a.debut, fin: a.fin, ligne: a.ligne});
	}
	return out;
})();
const SousTitres: React.FC<{f: number}> = ({f}) => {
	const t = f / 30;
	let j = -1; for (let q = 0; q < BLOCS.length; q++) if (t >= BLOCS[q].debut - 0.03) j = q; else break;
	if (j < 0 || t > T_FIN) return null;
	const b = BLOCS[j], suiv = BLOCS[j + 1];
	if (t > Math.min(b.fin + 0.55, suiv ? suiv.debut : 1e9)) return null;
	let pi = 0; for (let q = 0; q < PLANS.length; q++) if (Math.min(t, T_FIN_PLANS) >= PLANS[q].t) pi = q;
	const s = 0.86 + 0.14 * Math.min(1, Math.max(0, (t - b.debut) * 30) / 2);
	const jaune = b.m.split(" ").some((w) => JAUNE.test(w));
	return (
		<AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: PLANS[pi].st ?? 1250}}>
			<div style={{transform: `scale(${s})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 104, lineHeight: 1, color: jaune ? "#ffd93b" : "#ffffff", WebkitTextStroke: "16px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", textAlign: "center", maxWidth: 1000}}>{b.m}</div>
		</AbsoluteFill>
	);
};
/** Passage dans la couche de nuages (4a) : blanc de 5 images, jamais d'aplat dur. */
const blancDe = (t: number) => Math.max(0, 1 - Math.abs(t - (T_4A + 0.9)) / 0.085) * 0.9;
const Voiles: React.FC<{t: number}> = ({t}) => {
	const b = Math.max(blancDe(t), t >= T_BOUM - 1e-6 && t < T_BOUM + 1.9 / 30 ? 1 : 0), n = t >= T_FIN ? 1 : 0;
	return <>{b > 0.01 && <AbsoluteFill style={{backgroundColor: "#fff", opacity: b}} />}{n > 0 && <AbsoluteFill style={{backgroundColor: "#000"}} />}</>;
};
const rendu = (t: number) => (<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}><Scene t={t} /></ThreeCanvas>);
export const MaisonHaute: React.FC = () => {
	const f = useCurrentFrame(), t = f / 30;
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			{rendu(t)}
			<Voiles t={t} />
			{!getInputProps().sansSousTitres && <SousTitres f={f} />}
			<Audio src={staticFile(`ep/${SLUG}/voice.mp3`)} />
			{AVEC_BRUITAGES && <Audio src={staticFile(`ep/${SLUG}/bruitages.mp3`)} />}
		</AbsoluteFill>
	);
};

/** Relecture : sans props, images 0…N-1 à 12 %, N…2N-1 à 50 %, 2N…3N-1 à 92 % de chaque plan ; `liste` = [[n° du plan, instant 0…1], …] ; `pas` = une image tous les `pas` secondes (depuis `t0`) ; `sansTexte`. */
export const N_RELECTURE_MAISONHAUTE = PLANS.length * 3;
export const PLANS_MAISONHAUTE = PLANS.map((p) => ({n: p.n, t: p.t}));
const POS3 = [0.12, 0.5, 0.92];
export const RelectureMaisonHaute: React.FC<{pos?: number; liste?: [string, number][]; pas?: number; t0?: number; sansTexte?: boolean}> = ({pos, liste, pas, t0 = 0, sansTexte}) => {
	const f = useCurrentFrame(), N = PLANS.length;
	let i = f % N, u = pos ?? POS3[Math.floor(f / N) % 3];
	if (liste) {const e = liste[Math.min(f, liste.length - 1)]; i = Math.max(0, PLANS.findIndex((q) => q.n === e[0])); u = e[1];}
	let t = 0;
	if (pas) {t = Math.min(t0 + f * pas, T_FIN_PLANS); i = 0; for (let j = 0; j < N; j++) if (t >= PLANS[j].t) i = j; u = (t - PLANS[i].t) / (finDe(i) - PLANS[i].t);}
	else {const a = PLANS[i].t, b = finDe(i); t = a + (b - a) * u;}
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			{rendu(t)}
			<Voiles t={t} />
			{!sansTexte && <><SousTitres f={Math.round(t * 30)} />
				<div style={{position: "absolute", top: 40, left: 40, fontSize: 90, fontFamily: "Outfit", fontWeight: 900, color: "#fff", WebkitTextStroke: "8px #000", paintOrder: "stroke fill"}}>{PLANS[i].n}<span style={{fontSize: 50}}> {Math.round(u * 100)}%</span></div></>}
		</AbsoluteFill>
	);
};
