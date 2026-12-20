// « La corde de lettres » partie 1 (v09-corde-p1, chaîne ville-absurde, 19/12/2026). Kit t4, 9:16, ~91 s + carton.
// Plan de fabrication : episodes/v09-corde-p1/plan-fabrication.md. Une seule horloge : la voix (lignes.json / mots.json / bouche.json).
// Sans musique : voix + bruitages (episodes/v09-corde-p1/feuille.py → musique.json → outils/musique/compose.py → bruitages.mp3).
// Décor `LieuCorde` (repère local, ajouter CORDE.O), troupe `TroupeCorde`, objets `ObjetsCorde` ; gabarit : MurEauP3.tsx.
import React, {useMemo} from "react";
import {AbsoluteFill, Audio, Sequence, getInputProps, interpolate, spring, staticFile, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Angles4, Perso4Props, Tenue4, repereMain4, usePret4} from "./Perso4";
import {PersoVif4, Vif, propsVif} from "./PersoVif4";
import {Humeur, Partie, VIF, bruit, ressortT} from "./Anim4";
import {Cam4, V3, Vue4} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {AnneauxCorde, CORDE, ECL_CORDE, LieuCorde, PropsLieuCorde, TasCorde, geoCorde} from "./LieuCorde";
import {CELESTE, FACTEUR_HAUT, MathildeAuFauteuil, POSE_PARAPLUIE, facteurVide, figurantBas, figurantHaut} from "./TroupeCorde";
import {LEO, MAIRE} from "./TroupeVille";
import {BOULANGER} from "./TroupeLutins";
import {pose} from "./Poses4";
import {CartonFin, DUREE_CARTON_FIN} from "./CartonFin";
import {toile, alea} from "./Tex4";
import {matUni} from "./Mat4";
import {Megaphone} from "../../../../bibliotheque/three/objets/ObjetsVille";
import {AfficheAscenseur, BoiteRuban, BocalFlaque, CiseauxGeants, Colis, Croissant, Dessin, Enveloppe, FEUILLE, FactureMairie, FilYaourt, LettreAmour, PileFactures,
	PluieEnveloppes, PotYaourt, SOMMET_POT, priseCiseaux} from "./ObjetsCorde";
import mots from "../../episodes/v09-corde-p1/mots.json";
import bouches from "../../episodes/v09-corde-p1/bouche.json";
import lignesVoix from "../../episodes/v09-corde-p1/lignes.json";

const SLUG = "v09-corde-p1";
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
const NL = LG.length - 1;
const T_FIGE = L(NL, 1) + 0.9;
const T_NOIR = T_FIGE + 0.2;
const FIN = T_NOIR + 0.2;
const T_CLAC = M(16, "Clac") - 0.02;
export const DUREE_CORDE_P1 = Math.round((FIN + DUREE_CARTON_FIN / 30) * 30) / 30;
export {FIN as FIN_CORDE_P1, T_FIGE as T_FIGE_CORDE};
const rad = THREE.MathUtils.degToRad;
const cl = THREE.MathUtils.clamp;
const k01 = (t: number, a: number, b: number) => cl((t - a) / (b - a), 0, 1);
const lis = (k: number) => k * k * (3 - 2 * k);
const mx = (a: number, b: number, s: number) => a + (b - a) * s;
const sin = Math.sin;
const H = CORDE.YH;
// ---------------------------------------------------------------- voix : énergie lissée par locuteur
const B = bouches as unknown as Record<string, string>;
const brut = (s: string, i: number) => (i >= 0 && i < s.length ? (s.charCodeAt(i) - 48) / 9 : 0);
const en = (qui: string, t: number) => {
	const s = B[qui]; if (!s) return 0;
	const i = Math.round(t * 30), m = (j: number) => Math.max(brut(s, j - 2), brut(s, j - 1), brut(s, j), brut(s, j + 1), brut(s, j + 2));
	return (m(i - 1) + 2 * m(i) + m(i + 1)) / 4;
};

// ---------------------------------------------------------------- caméra
type Vue = {de: V3; vers: V3; a?: V3; aVers?: V3; fov?: number; flou?: number; penche?: number; far?: number};
const invLis = (u: number) => 0.5 - Math.sin(Math.asin(1 - 2 * cl(u, 0, 1)) / 3);
const vif = (k: number) => invLis(1 - Math.pow(1 - cl(k, 0, 1), 1.7));
const lineaire = (k: number) => invLis(k);
/** Gros plan : caméra à `d` du point visé, côté `az` (degrés, 0 = +z ; az = lacet du personnage → de face), qui s'approche de `pas`. */
const gros = (c: V3, az: number, d = 9, o: {fov?: number; flou?: number; dy?: number; pas?: number; vy?: number; tourne?: number; penche?: number} = {}): Vue => {
	const s = Math.sin(rad(az)), co = Math.cos(rad(az)), dy = o.dy ?? 0.2, pas = o.pas ?? 0.9, vers: V3 = [c[0], c[1] + (o.vy ?? 0), c[2]];
	const az2 = az + (o.tourne ?? 0), s2 = Math.sin(rad(az2)), c2 = Math.cos(rad(az2));
	return {de: [c[0] + s * d, c[1] + dy, c[2] + co * d], vers, a: [c[0] + s2 * (d - pas), c[1] + dy, c[2] + c2 * (d - pas)], fov: o.fov ?? 32, flou: o.flou ?? 4, penche: o.penche};
};

// ---------------------------------------------------------------- acteurs (couche vivante)
const autoParties = (a?: Angles4): readonly Partie[] => {
	if (!a) return VIF.debout;
	const j = (x?: number | number[]) => (Array.isArray(x) ? Math.abs(x[0] ?? 0) + Math.abs(x[1] ?? 0) : Math.abs(x ?? 0));
	return j(a.jambeD) + j(a.jambeG) > 24 || Math.abs(a.racine?.[1] ?? 0) > 6 ? VIF.haut : VIF.debout;
};
type AcP = Omit<Perso4Props, "parle" | "nom"> & Vif & {nom: string; qui?: string};
const HumeurCtx = React.createContext<Humeur>("calme");
/** Humeur de la couche vivante (par moments de l'histoire). */
const humeurDe = (t: number): Humeur => t < L(1) ? "attentif" : t < L(5) ? "nerveux" : t < L(9) ? "triste" : t < L(11) ? "joyeux" : t < L(13) ? "attentif" : t < L(17) ? "tendu" : "triste";
type Cote = "brasD" | "brasG";
type AcT = AcP & {tenus?: Cote[]};
const argsAc = ({qui, vif, humeur, parties, tenus, ...p}: AcT, hc: Humeur): Perso4Props & Vif => {
	const lev = (x?: number | number[]) => Math.abs(Array.isArray(x) ? x[0] ?? 0 : x ?? 0);
	const levee = !!p.a && (lev(p.a.brasD) > 50 || lev(p.a.brasG) > 50);
	let pa: readonly Partie[] = parties === VIF.assis ? (["cou", "taille", "epaules"] as Partie[]) : parties ?? (levee ? VIF.souffle : autoParties(p.a));
	if (tenus) pa = pa.filter((x) => !tenus.includes(x as Cote));
	return {ampl: 0.6, parties: pa, vif: Math.max(vif ?? 1.45, levee ? 1.0 : 1.3), humeur: humeur ?? hc, ...p, parle: qui ? en(qui, p.t) : 0} as Perso4Props & Vif;
};
const Ac: React.FC<AcT> = (p) => {const hc = React.useContext(HumeurCtx); return <PersoVif4 {...argsAc(p, hc)} />;};
/** Position (repère du lieu) de la paume : `cote` 1 = main gauche (brasG), -1 = droite (brasD). */
const palmeDe = (p: AcT, cote: 1 | -1): THREE.Vector3 => new THREE.Vector3().setFromMatrixPosition(repereMain4(propsVif(argsAc(p, humeurDe(p.t))), cote));
/** Oriente le bras `cote` pour que sa paume arrive sur `T` (Gauss-Newton sur 3 angles, mêmes matrices que le rendu). */
const tendre1 = (f: AcT, cote: 1 | -1, T: THREE.Vector3): AcT => {
	const cle: Cote = cote < 0 ? "brasD" : "brasG", a0 = ((f.a?.[cle] as number[] | undefined) ?? [90, 4, 8, 0, 0]);
	const mk = (q: number[]): AcT => ({...f, tenus: [...(f.tenus ?? []), cle], a: {...f.a, [cle]: [q[0], q[1], q[2], a0[3] ?? 0, a0[4] ?? 0, a0[5] ?? 0]} as Angles4});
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
/** IK multi-départs (le départ donné par le plan d'abord, puis d'autres) : garde la solution dont la paume est la plus proche de `T`. */
const tendre = (f: AcT, cote: 1 | -1, T: THREE.Vector3): AcT => {
	const cle: Cote = cote < 0 ? "brasD" : "brasG", d0 = (f.a?.[cle] as number[] | undefined) ?? STARTS[0];
	let best: AcT | null = null, be = 1e9;
	for (const st of [d0, ...STARTS]) {
		let q = tendre1({...f, a: {...f.a, [cle]: [st[0], st[1], st[2], 0, 0]} as Angles4}, cote, T);
		for (let i = 0; i < 3 && palmeDe(q, cote).distanceTo(T) > 0.02; i++) q = tendre1(q, cote, T);
		const e = palmeDe(q, cote).distanceTo(T);
		if (e < be) {be = e; best = q;}
		if (be < 0.03) break;
	}
	return best as AcT;
};
const v3 = (p: V3) => new THREE.Vector3(p[0], p[1], p[2]);
const merge = <T extends AcT>(b: T, o: Partial<AcT> = {}): T => ({...b, ...o, a: {...(b.a ?? {}), ...(o.a ?? {})}} as T);
/** Vecteur « devant » (lacet en degrés) et « à droite du personnage ». */
const dev = (lacet: number): V3 => [Math.sin(rad(lacet)), 0, Math.cos(rad(lacet))];
const droite = (lacet: number): V3 => [-Math.cos(rad(lacet)), 0, Math.sin(rad(lacet))];
const plus = (p: V3, ...o: [V3, number][]): V3 => o.reduce((s, [v, k]) => [s[0] + v[0] * k, s[1] + v[1] * k, s[2] + v[2] * k] as V3, p);
/** Un acteur dont une main (cote) est amenée sur `T` ; `objet(T)` est dessiné dans la paume. */
const Tient: React.FC<{p: AcT; cote: 1 | -1; T: V3; children?: React.ReactNode | ((mp: (l: V3) => V3, inv: (w: V3) => V3) => React.ReactNode); rot?: V3; loc?: V3; echelle?: number; monde?: V3}> =
	({p, cote, T, children, rot = [0, 0, 0], loc = [0, 0, 0], echelle = 1, monde}) => {
		const TT = v3(T), q = tendre(p, cote, TT), M = repereMain4(propsVif(argsAc(q, humeurDe(q.t))), cote), P = new THREE.Vector3().setFromMatrixPosition(M);
		const dbg = !!(getInputProps() as {mainsDebug?: boolean}).mainsDebug;
		const Mi = M.clone().multiply(new THREE.Matrix4().compose(v3(loc), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(echelle, echelle, echelle))), Mv = Mi.clone().invert();
		const mp = (l: V3): V3 => {const w = new THREE.Vector3(...l).applyMatrix4(Mi); return [w.x, w.y, w.z];};
		const inv = (w: V3): V3 => {const l = new THREE.Vector3(...w).applyMatrix4(Mv); return [l.x, l.y, l.z];};
		const kid = typeof children === "function" ? children(mp, inv) : children;
		return <><Ac {...q} />
			{kid && (monde ? <group position={[P.x + monde[0], P.y + monde[1], P.z + monde[2]]} rotation={rot} scale={echelle}>{kid}</group>
				: <group matrixAutoUpdate={false} matrix={M}><group position={loc} rotation={rot} scale={echelle}>{kid}</group></group>)}
			{dbg && <>{[[TT, "#ff0000", 0.25], [P, "#00ff00", 0.14]].map(([c, col, r], i) => <mesh key={i} position={c as THREE.Vector3} renderOrder={50}><sphereGeometry args={[r as number, 10, 8]} /><meshBasicMaterial color={col as string} depthTest={false} toneMapped={false} /></mesh>)}</>}</>;
	};

// ---------------------------------------------------------------- types de plan
type Ctx = {t: number; d: number; k: number; dur: number; cp: V3; ct: V3};
type Plan = {
	n: string; t: number; vue: Vue; ecl: keyof typeof ECL_CORDE; eclX?: Partial<Eclairage4Props> & {cible?: V3}; lieu?: Partial<PropsLieuCorde> | ((t: number) => Partial<PropsLieuCorde>);
	sujet?: V3 | null; rayon?: number; jeu: (c: Ctx) => React.ReactNode; kf?: (k: number) => number; st?: number; mathilde?: boolean | V3; secousse?: (t: number) => number;
};
type Br = Angles4["brasG"];
const imp = (t: number, t0: number, f = 3.4, z = 0.38) => ressortT(t - t0, f, z);
const REST_B = [8, 8, 14, 0, 4];
const mixA = (r: number[], c: number[], k: number) => r.map((v, i) => v + ((c[i] ?? 0) - v) * k) as unknown as Br;
/** Léo hausse les épaules. */
const hausse = (t: number, t0: number): Angles4 => {
	const e = imp(t, t0, 3.6, 0.35) * (1 - lis(k01(t, t0 + 0.9, t0 + 1.6)));
	return {epaules: [0, 0.3 * e], brasD: mixA(REST_B, [22, 28, 58, 0, 0], e), brasG: mixA(REST_B, [22, 28, 58, 0, 0], e), cou: [0, 0, 11 * e]};
};
/** Tête levée (regarder le plafond gris). */
const HAUT: Angles4 = {cou: [-26, 0, 0]};

// ---------------------------------------------------------------- tenues et acteurs de base
const LEO_P: V3 = CORDE.leo, CEL_P: V3 = CORDE.celeste;
const leo = (t: number, o: Partial<AcT> = {}): AcT => merge({nom: "Leo", t, ...LEO, pos: LEO_P, lacet: 20, expr: "tendre", regard: [0, 0]} as AcT, o);
const cel = (t: number, o: Partial<AcT> = {}): AcT => merge({nom: "Celeste", t, ...CELESTE, pos: CEL_P, lacet: 35, expr: "sourire", regard: [0, 0]} as AcT, o);
const maire = (t: number, o: Partial<AcT> = {}): AcT => merge({nom: "Maire", t, ...MAIRE, pos: [1, H, -13], lacet: 0, expr: "moqueur", regard: [0, 0]} as AcT, o);
const FH: [Tenue4, V3, number][] = [[figurantHaut(1), [5.0, H, -3.6], -20], [figurantHaut(2, {genre: "fille"}), [11.2, H, -5.6], -40], [figurantHaut(5), [8.0, H, -10.0], 10]];
const FB: [Tenue4, V3, number, Angles4?][] = [[figurantBas(1), [-5.5, 0, 6.5], 160], [figurantBas(2, {genre: "fille"}), [6.5, 0, -2.5], 220], [figurantBas(3, {parapluie: true}), [-8.5, 0, -2.0], 120, POSE_PARAPLUIE]];
/** Gens d'en haut : sourient. */
const GensHaut: React.FC<{t: number; sans?: number[]; expr?: string}> = ({t, sans = [], expr = "sourire"}) => <>
	{FH.map(([T, pos, lacet], i) => sans.includes(i) ? null : <Ac key={i} nom={"FH" + i} t={t} {...T} pos={pos} lacet={lacet} expr={expr as never} />)}</>;
/** Gens d'en bas ; `haut` = regardent le plafond. */
const GensBas: React.FC<{t: number; sans?: number[]; haut?: boolean; expr?: string}> = ({t, sans = [], haut = false, expr = "neutre"}) => <>
	{FB.map(([T, pos, lacet, a], i) => sans.includes(i) ? null : <Ac key={i} nom={"FB" + i} t={t} {...T} pos={pos} lacet={lacet} a={{...(a ?? {}), ...(haut ? HAUT : {})}} expr={expr as never} />)}</>;
const MathildeBas: React.FC<{t: number; p?: V3}> = ({t, p}) => <group position={p ?? CORDE.fauteuil} rotation={[0, rad(CORDE.fauteuilLacet), 0]}><MathildeAuFauteuil t={t} /></group>;

// ---------------------------------------------------------------- accessoires propres au montage
const mat = (c: string, r = 0.8) => matUni(c, r);
/** Pigeon cartoon (corps gris-bleu, cou irisé vert-violet, pattes orange, œil rond) : axe vers -z (tête), queue en éventail vers +z. */
const Pigeon: React.FC<{t: number; batt?: number}> = ({t, batt = 14}) => {
	const m = useMemo(() => ({c: mat("#6f7a92", 0.85), c2: mat("#8d96aa", 0.85), cou: mat("#2f8f74", 0.4), cou2: mat("#7a4fb0", 0.4), t: mat("#4a5268", 0.9), bar: mat("#e8ecf2", 0.9), bec: mat("#e8b878", 0.6), oeil: mat("#e8742a", 0.4), p: mat("#f08a3a", 0.7)}), []);
	const a = 0.5 * sin(t * batt);
	return <group>
		<mesh material={m.c} scale={[0.6, 0.5, 0.95]} castShadow><sphereGeometry args={[1, 14, 10]} /></mesh>
		<mesh material={m.c2} position={[0, -0.12, -0.1]} scale={[0.5, 0.36, 0.8]}><sphereGeometry args={[1, 12, 8]} /></mesh>
		<mesh material={m.cou} position={[0, 0.36, -0.74]} scale={[0.38, 0.36, 0.38]}><sphereGeometry args={[1, 12, 9]} /></mesh>
		<mesh material={m.cou2} position={[0, 0.3, -0.66]} scale={[0.4, 0.2, 0.3]}><sphereGeometry args={[1, 10, 7]} /></mesh>
		<mesh material={m.c2} position={[0, 0.6, -1.0]} scale={[0.3, 0.29, 0.32]}><sphereGeometry args={[1, 12, 9]} /></mesh>
		<mesh material={m.bec} position={[0, 0.57, -1.3]} rotation={[rad(-90), 0, 0]}><coneGeometry args={[0.07, 0.2, 6]} /></mesh>
		{[-1, 1].map((s) => <mesh key={s} material={m.oeil} position={[s * 0.18, 0.67, -1.1]}><sphereGeometry args={[0.065, 8, 6]} /></mesh>)}
		{[-1, 1].map((s) => <mesh key={"a" + s} material={m.t} position={[s * 0.5, 0.12, 0.1]} rotation={[0, 0, s * (0.12 + 0.2 * a)]} scale={[0.14, 0.12, 0.7]}><sphereGeometry args={[1, 10, 6]} /></mesh>)}
		{[-1, 0, 1].map((k) => <mesh key={"q" + k} material={k === 0 ? m.bar : m.t} position={[k * 0.28, 0.0, 1.35]} rotation={[rad(-90), 0, k * 0.28]} scale={[0.5, 1, 0.07]}><coneGeometry args={[0.5, 1.1, 5]} /></mesh>)}
		{[-1, 1].map((s) => <group key={"p" + s} position={[s * 0.2, -0.45, 0.2 + 0.15 * sin(t * 21 + s)]} rotation={[0.4 * sin(t * 21 + s * 2), 0, 0]}>
			<mesh material={m.p}><cylinderGeometry args={[0.035, 0.035, 0.55, 5]} /></mesh><mesh material={m.p} position={[0, -0.3, -0.1]} scale={[0.22, 0.04, 0.3]}><boxGeometry args={[1, 1, 1]} /></mesh></group>)}
	</group>;
};
/** Mur de brume dense (paquets de nuages gris-lavande) : la face est le plan z ≈ 0.3, tout ce qui est derrière est avalé. */
const BrumeMur: React.FC = () => {
	const puffs = useMemo(() => {const r = alea(8); return Array.from({length: 46}, (_, i) => ({x: -7 + (i % 10) * 1.55 + r() * 0.5, y: 29.6 + Math.floor(i / 10) * 1.6 + r() * 0.5, z: -1.4 + r() * 0.9, s: 1.5 + r() * 0.9}));}, []);
	const m = useMemo(() => new THREE.MeshStandardMaterial({color: "#c9cfdb", roughness: 1}), []);
	return <group>{puffs.map((q, i) => <mesh key={i} material={m} position={[q.x, q.y, q.z]} scale={[q.s, q.s, q.s]} castShadow receiveShadow><sphereGeometry args={[1, 14, 10]} /></mesh>)}</group>;
};
/** Avion en papier plié : deux ailes blanches, fuselage (quille) plus gris ; axe vers +z. */
const AvionPapier: React.FC = () => {
	const geo = useMemo(() => {
		const g = new THREE.BufferGeometry(), v: number[] = [], c: number[] = [];
		const tri = (a: number[], b: number[], d: number[], col: number[]) => {v.push(...a, ...b, ...d); for (let i = 0; i < 3; i++) c.push(...col);};
		const N = [0, 0, 1.3], TL = [-1.05, 0.2, -0.9], TR = [1.05, 0.2, -0.9], C = [0, -0.05, -0.9], K = [0, -0.5, -0.75];
		tri(N, TL, C, [1, 1, 1]); tri(N, C, TR, [0.96, 0.96, 0.95]); tri(N, C, K, [0.78, 0.78, 0.76]); tri(N, K, C, [0.78, 0.78, 0.76]);
		g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g;
	}, []);
	return <mesh geometry={geo} castShadow><meshStandardMaterial vertexColors roughness={0.9} side={THREE.DoubleSide} emissive="#9a9890" emissiveIntensity={0.35} /></mesh>;
};
/** Plafond de brume vu d'en bas (disque gris translucide à y 24,6). */
const Plafond: React.FC = () => <mesh position={[0, 24.6, 0]} rotation={[rad(90), 0, 0]}><circleGeometry args={[18, 32]} /><meshStandardMaterial color="#9aa3b0" roughness={1} transparent opacity={0.6} side={THREE.DoubleSide} depthWrite={false} /></mesh>;
/** Réverbère allumé (poteau, lanterne chaude, lumière). */
const Lampe: React.FC<{p: V3; h?: number}> = ({p, h = 5.4}) => <group position={p}>
	<mesh material={mat("#2c3240", 0.6)} position={[0, h / 2, 0]} castShadow><cylinderGeometry args={[0.1, 0.16, h, 8]} /></mesh>
	<mesh position={[0, h + 0.3, 0]}><sphereGeometry args={[0.46, 12, 10]} /><meshBasicMaterial color="#ffd890" toneMapped={false} /></mesh>
	<mesh material={mat("#2c3240", 0.6)} position={[0, h + 0.85, 0]}><coneGeometry args={[0.55, 0.35, 8]} /></mesh>
	<mesh position={[0, h + 0.3, 0]}><sphereGeometry args={[1.5, 14, 10]} /><meshBasicMaterial color="#ffc070" transparent opacity={0.22} depthWrite={false} toneMapped={false} blending={THREE.AdditiveBlending} /></mesh>
	<pointLight color="#ffc878" intensity={7} distance={11} decay={2} position={[0, h + 0.3, 0]} />
</group>;
/** Deux mains qui tiennent chacune un objet (posé à la paume + décalage dans le monde). */
const Tient2: React.FC<{p: AcT; T1: V3; T2: V3; c1?: React.ReactNode; c2?: React.ReactNode; m1?: V3; m2?: V3; rot?: V3}> = ({p, T1, T2, c1, c2, m1 = [0, 0.3, 0], m2 = [0, 0.3, 0], rot = [0, 0, 0]}) => {
	const q = tendre(tendre(p, 1, v3(T1)), -1, v3(T2)), P1 = palmeDe(q, 1), P2 = palmeDe(q, -1);
	return <><Ac {...q} />{c1 && <group position={[P1.x + m1[0], P1.y + m1[1], P1.z + m1[2]]} rotation={rot}>{c1}</group>}{c2 && <group position={[P2.x + m2[0], P2.y + m2[1], P2.z + m2[2]]} rotation={rot}>{c2}</group>}</>;
};
/** Étoiles de choc qui tournent autour d'une tête (`p` = centre de la tête). */
const EtoilesChoc: React.FC<{p: V3; t: number; r?: number}> = ({p, t, r = 0.85}) => <>{[0, 1, 2, 3].map((i) => {
	const a = t * 6 + (i * Math.PI) / 2; return <mesh key={i} position={[p[0] + Math.cos(a) * r, p[1] + 0.55 + 0.08 * sin(t * 9 + i), p[2] + Math.sin(a) * r]} rotation={[0, t * 5, t * 3]} scale={0.2}>
		<octahedronGeometry args={[1, 0]} /><meshBasicMaterial color="#ffd93b" toneMapped={false} /></mesh>;})}</>;
/** Flaque au sol (eau grise, reflet chaud de réverbère). */
const Flaque: React.FC<{p: V3; r?: number}> = ({p, r = 1.5}) => <group position={p}>
	<mesh rotation={[rad(-90), 0, 0]} position={[0, 0.04, 0]} scale={[1.25, 1, 1]}><circleGeometry args={[r, 28]} /><meshStandardMaterial color="#8d9aa6" emissive="#2c343c" roughness={0.35} metalness={0.0} /></mesh>
	<mesh rotation={[rad(-90), 0, 0]} position={[-0.15, 0.05, 0.05]} scale={[1.25, 1, 1]}><circleGeometry args={[r * 0.22, 20]} /><meshBasicMaterial color="#e8f0f8" transparent opacity={0.3} toneMapped={false} /></mesh>
	{[0.5, 0.8, 1.1].map((k, i) => <mesh key={i} rotation={[rad(-90), 0, 0]} position={[0.2 * i - 0.2, 0.055, 0.1]} scale={[1.25, 1, 1]}><ringGeometry args={[r * k * 0.5, r * k * 0.5 + 0.035, 36]} /><meshBasicMaterial color="#dfe9f2" transparent opacity={0.5} toneMapped={false} /></mesh>)}
</group>;
/** Bande de papier tressé (bout de corde ramassé) : tube le long de `pts`, papier crème, écriture bleue. */
const texBande = () => toile("corde-bande", 256, 512, (g) => {
	const r = alea(9); g.fillStyle = "#e9dcb4"; g.fillRect(0, 0, 256, 512);
	for (let i = 0; i < 24; i++) {g.strokeStyle = r() < 0.5 ? "rgba(40,60,130,0.7)" : "rgba(120,80,30,0.6)"; g.lineWidth = 3; g.beginPath(); const y = 12 + i * 21; g.moveTo(10, y); for (let x = 10; x < 240; x += 12) g.lineTo(x + 6, y + (r() - 0.5) * 12); g.stroke();}
});
const BoutCorde: React.FC<{pts: V3[]}> = ({pts}) => {
	const geo = useMemo(() => geoCorde(pts.map(v3), 0.17, 0.05, 12), [JSON.stringify(pts)]);
	const m = useMemo(() => new THREE.MeshStandardMaterial({map: texBande(), roughness: 0.95}), []);
	return <mesh geometry={geo} material={m} castShadow />;
};
/** Objet posé devant la caméra de départ d'un plan (insert) : position et orientation figées dans le monde, la caméra s'en approche. */
const Devant: React.FC<{vue: Vue; d: number; dx?: number; dy?: number; roule?: number; children: React.ReactNode}> = ({vue, d, dx = 0, dy = 0, roule = 0, children}) => {
	const q = useMemo(() => {
		const de = v3(vue.de), vers = v3(vue.vers), f = vers.clone().sub(de).normalize(), r = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize(), u = new THREE.Vector3().crossVectors(r, f);
		const pos = de.clone().add(f.clone().multiplyScalar(d)).add(r.multiplyScalar(dx)).add(u.multiplyScalar(dy));
		const o = new THREE.Object3D(); o.position.copy(pos); o.up.set(0, 1, 0); o.lookAt(de); o.rotateZ(roule);
		return {pos, rot: o.rotation.clone()};
	}, [JSON.stringify(vue), d, dx, dy, roule]);
	return <group position={q.pos} rotation={q.rot}>{children}</group>;
};
const SEAU_BAS = 0.15;
const ARM_OREILLE = [80, 30, 135, 0, 0];
const FB6 = figurantBas(6), FB8 = figurantBas(8, {genre: "fille"}), FB9 = figurantBas(9);
const FH3 = figurantHaut(3), FB4 = figurantBas(4), FB1 = figurantBas(1), FB2 = figurantBas(2, {genre: "fille"}), FB3 = figurantBas(3, {parapluie: true});

// ---------------------------------------------------------------- les plans
const ecl = (n: keyof typeof ECL_CORDE) => ECL_CORDE[n];
const T = {
	p1b: M(0, "L'autre") - 0.06,
	p2a: L(1) - 0.08, p2b: M(1, "corde") - 0.15, p2c: M(1, "seau") - 0.12, p2d: M(1, "Rien") - 0.12,
	p3a: L(2) - 0.05, p3b: M(2, "En") - 0.05, p3c: M(2, "sur") - 0.2,
	p4a: L(3) - 0.05, p4b: M(3, "Ils") - 0.05, p4c: M(3, "Là-haut") - 0.1,
	p5a: L(4) - 0.05, p5b: M(4, "Il") - 0.05,
	p6a: L(5) - 0.05, p6b: M(5, "ciel") - 0.2, p6c: M(5, "Juste") - 0.12,
	p7a: L(6) - 0.05, p7b: M(6, "Du") - 0.1, p7c: M(6, "Signé") - 0.1,
	p8a: L(7) - 0.05, p8b: M(7, "Tout") - 0.05,
	p9a: L(8) - 0.05, p9b: M(8, "descend") - 0.2, p9c: M(8, "Elle", 0, 0) - 0.1, p9d: M(8, "Je") - 0.1, p9e: M(8, "Elle", 0, 1) - 0.1,
	p10a: L(9) - 0.05, p10b: M(9, "On") - 0.1,
	p11a: L(10) - 0.1, p11b: M(10, "Comme") - 0.1,
	p12a: L(11) - 0.05, p12b: M(11, "papier") - 0.2, p12c: M(11, "Des") - 0.1,
	p13a: L(12) - 0.05, p13b: M(12, "maire") - 0.15,
	p14a: L(13) - 0.05, p14b: M(13, "Payant") - 0.2,
	p15a: LG[13].fin + 0.04, p15b: M(14, "arrivé") - 0.05,
	p16a: L(15) - 0.05, p16b: M(15, "Attends") - 0.05,
	p17a: T_CLAC - 0.45, p17b: M(16, "La") - 0.05, p17c: M(16, "Des") + 0.0,
	p18a: LG[16].fin + 0.25,
	p19a: L(18) - 0.05, p19b: M(18, "C'était") - 0.15, p19c: M(18, "Mille") - 0.15,
	p20a: L(19) - 0.05, p20b: M(19, "Je") - 0.1,
	p21a: L(20) - 0.05,
};
/** Hauteur du seau (fond) au fil du récit. */
const seauY = (t: number): number => {
	if (t < T.p2c) return mx(40, 34, k01(t, 0, T.p2a));                         // carte postale : le seau descend un peu
	if (t < T.p4a - 0.5) return mx(26, 13, k01(t, T.p2c, T.p3a + 1.5));          // 2c : le seau descend dans la brume
	return 0;
};
const CURSEUR = {coupe: H + 3.4};
const PLANS: Plan[] = [
	// ======================================== ligne 0 : la carte postale, deux mondes
	{n: "1a", t: 0, ecl: "carte", eclX: {cible: [0, 40, 0]}, vue: {de: [0, 54, 122], vers: [0, 38, 0], a: [0, 29, 108], aVers: [0, 21, 0], fov: 42, flou: 0, far: 1500}, mathilde: true, sujet: null,
		lieu: (t) => ({vue: "carte", seau: mx(48, 40, k01(t, 0, T.p1b))}), kf: lineaire,
		jeu: ({t}) => <><Ac {...leo(t, {lacet: 200, expr: "sourire", a: HAUT})} /><Ac {...cel(t, {lacet: 0, expr: "joie"})} /><GensHaut t={t} /><GensBas t={t} haut /></>},
	{n: "1b", t: T.p1b, ecl: "bas", vue: {de: [3.0, 1.3, 14.0], vers: [0, 7.5, 0], a: [2.6, 1.5, 13.0], aVers: [0, 10, 0], fov: 64, flou: 0}, lieu: {vue: "bas", seau: 20}, sujet: [0, 4.6, 4], rayon: 9,
		jeu: ({t}) => <>
			<Ac {...leo(t, {pos: [0.0, 0, 6.2], lacet: 15, a: HAUT, expr: "tendre", regard: [0, 0.5]})} />
			<Ac nom="P1" t={t} {...FB1} pos={[-2.8, 0, 3.4]} lacet={40} a={HAUT} expr="surpris" regard={[0, 0.4]} /><Ac nom="P2" t={t} {...FB2} pos={[2.6, 0, 4.6]} lacet={-30} a={HAUT} expr="surpris" regard={[0, 0.4]} />
			<Ac nom="P3" t={t} {...FB3} pos={[-0.8, 0, 1.0]} lacet={20} a={{...POSE_PARAPLUIE, ...HAUT}} expr="surpris" regard={[0, 0.4]} /></>},
	// ======================================== ligne 1 : le brouillard, la corde, le seau
	{n: "2a", t: T.p2a, ecl: "dedans", vue: {de: [0.9, 36.4, 5.0], vers: [0.4, 35.6, 0], a: [0.9, 33.6, 5.0], aVers: [0.4, 32.8, 0], fov: 44, flou: 0}, lieu: (t) => ({vue: "dedans", seau: mx(38.4, 32.4, lis(k01(t, T.p2a, T.p2b)))}), sujet: [0.4, 35, 0], rayon: 4, kf: lineaire, jeu: () => null},
	{n: "2b", t: T.p2b, ecl: "dedans", vue: {de: [1.5, 28, 2.4], vers: [0.4, 31, 0], a: [1.5, 38.4, 2.4], aVers: [0.4, 40.3, 0], fov: 50, flou: 0}, lieu: (t) => ({vue: "dedans", seau: 39.4 - 8 * k01(t, T.p2b, T.p2c)}), sujet: null, kf: lineaire, jeu: () => null},
	{n: "2c", t: T.p2c, ecl: "bas", vue: {de: [3.4, 9, 6.2], vers: [0.3, 17, 0], a: [3.0, 10.5, 5.6], aVers: [0.3, 15, 0], fov: 40, flou: 0}, lieu: (t) => ({vue: "bas", seau: mx(20, 13, k01(t, T.p2c, T.p2d))}), sujet: [0.3, 15, 0], rayon: 4, jeu: () => null},
	{n: "2d", t: T.p2d, ecl: "bas", vue: {de: [3.2, 19, 6.6], vers: [0.4, 20, 0], a: [3.0, 9.5, 6.4], aVers: [0.4, 10.5, 0], fov: 46, flou: 0}, lieu: (t) => ({vue: "bas", seau: mx(26.5, 8.6, lis(k01(t, T.p2d, T.p3a)))}), sujet: [0.4, 14, 0], rayon: 5, kf: lineaire, jeu: () => null},
	// ======================================== ligne 2 : le facteur jette, on reçoit sur la tête
	{n: "3a", t: T.p3a, ecl: "haut", vue: {de: [-9.5, H + 4.2, 11.0], vers: [-3.6, H + 3.0, -2.5], a: [-8.2, H + 4.0, 9.4], aVers: [-3.4, H + 2.4, -2.0], fov: 46, flou: 0}, lieu: {vue: "haut", seau: H - 6}, sujet: [-3.4, H + 3.6, -3.2], rayon: 4,
		jeu: ({t, d}) => {const v = lis(k01(d, 0.3, 2.6)), r = alea(5);
			return <><Ac {...merge({nom: "Facteur", t, ...facteurVide(v), pos: [-4.2, H, -3.6], lacet: -15, expr: "joie", a: {brasD: [58 + 14 * sin(d * 7), 24, 30], brasG: [58 - 14 * sin(d * 7), 24, 30], taille: [-4 + 3 * sin(d * 6), 0, 0], cou: [-8, 0, 0]}} as AcT)} />
				{Array.from({length: 22}, (_, i) => {const t0 = 0.3 + i * 0.1, u = d - t0, ra = r(), rb = r(), rc = r(); if (u < 0) return null;
					const p: V3 = [-3.6 + 1.6 * (ra - 0.5) + u * 2 * (rb - 0.5) * 4, H + 3.1 + u * (2.6 + 2 * rc) - 12 * u * u, -2.6 + u * (4.4 + 3 * ra)];
					return <group key={i} position={p} rotation={[u * (4 + 6 * ra), u * 5, u * 3 * rb]} scale={1.15}>{i % 5 === 3 ? <group scale={0.55}><Colis /></group> : <Enveloppe c={["#f1e6cc", "#cfe0ee", "#f2d6d6"][i % 3]} />}</group>;})}</>;}},
	{n: "3b", t: T.p3b, ecl: "bas", vue: {de: [3.6, 1.8, 15.5], vers: [0.4, 8.0, 2], a: [3.0, 2.2, 14.4], aVers: [0.3, 10, 2], fov: 62, flou: 0}, lieu: {vue: "bas", seau: 14}, sujet: [0, 5, 4], rayon: 8,
		jeu: ({t}) => <><PluieEnveloppes t={t} n={34} largeur={12} profondeur={9} hauteur={22} vitesse={5.5} graine={11} colis={0.1} taille={1.5} />
			<Ac nom="Q1" t={t} {...FB1} pos={[-1.8, 0, 3.6]} lacet={15} a={{cou: [-14, 0, 0]}} expr="surpris" regard={[0, 0.2]} /><Ac nom="Q2" t={t} {...FB2} pos={[2.6, 0, 2.8]} lacet={-15} a={{cou: [-14, 0, 0]}} expr="surpris" regard={[0, 0.2]} />
			<Ac nom="Q3" t={t} {...FB3} pos={[-4.6, 0, 1.6]} lacet={30} a={{...POSE_PARAPLUIE, cou: [-14, 0, 0]}} expr="surpris" regard={[0, 0.2]} /></>},
	{n: "3c", t: T.p3c, ecl: "bas", vue: {de: [6.0, 5.0, 16.0], vers: [0.2, 4.0, 5.6], a: [5.0, 4.8, 14.6], aVers: [0.2, 4.0, 5.6], fov: 34, flou: 0}, lieu: {vue: "bas", seau: 14}, sujet: [0.2, 4.4, 5.6], rayon: 3.2,
		jeu: ({t, d}) => {const ti = M(2, "tête") - T.p3c, y0 = 4.95, y = d < ti ? y0 + 22 * Math.pow(ti - d, 2) : y0 + 0.5 * imp(d, ti, 7, 0.2), assis = lis(k01(d, ti + 0.45, ti + 0.9));
			const P: V3 = [0.2, 0, 5.6];
			return <><Ac {...merge({nom: "Passant", t, ...FB9, pos: P, lacet: 20, expr: d < ti ? "neutre" : "douleur", a: d > ti + 0.45 ? {...pose("assis", t), taille: [-10, 0, 0]} : {cou: [d > ti ? 14 : 0, 0, 0]}, parties: d > ti + 0.45 ? VIF.assis : undefined} as AcT)} />
				{d < ti + 0.45 && <group position={[0.2, y, 5.6]} rotation={[0.3 + (d < ti ? d * 3 : 0), 0.4, 0.2]}><Colis l={1.1} h={0.8} p={0.8} /></group>}
				{d > ti && d < ti + 1.8 && <EtoilesChoc p={[0.2, assis > 0.5 ? 3.0 : 4.65, 5.6]} t={t} />}
				{d > ti + 0.45 && <group position={[0.2 + 0.9, 0.35, 5.6 + 0.6]} rotation={[0, 0.5, 0.1]}><Colis l={1.1} h={0.8} p={0.8} /></group>}</>;}},
	// ======================================== ligne 3 : le boulanger, les croissants durs, le café
	{n: "4a", t: T.p4a, ecl: "bas", vue: {de: [-1.0, 4.2, 15.5], vers: [2.4, 3.2, 0.8], a: [-0.4, 4.0, 14.5], aVers: [2.4, 3.2, 0.8], fov: 42, flou: 0}, lieu: (t) => ({vue: "bas", seau: 0.2, contenu: <>{Array.from({length: Math.min(5, Math.floor((t - T.p4a) / 0.55))}, (_, i) => <group key={i} position={[(i % 3 - 1) * 0.22, 0.14 + 0.18 * Math.floor(i / 3), (i % 2 - 0.5) * 0.25]} rotation={[0, i * 1.3, 0]} scale={0.5}><Croissant dore={0.8} /></group>)}</>}),
		sujet: [1.2, 3.0, 0.8], rayon: 4.4, mathilde: true, eclX: {face: {c: "#fff0dc", i: 6.5, az: 0, el: 8}, plafondVisage: 1.6},
		jeu: ({t, d}) => {const cr = Math.floor(d / 0.55);
			return <><pointLight color="#ffd8a0" intensity={16} distance={10} decay={2} position={[1.4, 4.8, 6.0]} /><Tient p={merge({nom: "Boulanger", t, ...BOULANGER, pos: [2.8, 0, 1.6], lacet: -45, expr: "tendre", a: {taille: [8, 0, 0], cou: [6, 0, 0]}} as AcT)} cote={-1} T={[1.1, 3.0 + 0.8 * (1 - lis(k01(d % 0.55, 0, 0.3))), 0.8]} loc={[0, -0.4, 0]} echelle={0.9}>{cr < 5 ? <Croissant dore={0.8} /> : null}</Tient></>;}},
	{n: "4b", t: T.p4b, ecl: "haut", vue: {de: [4.8, H + 5.6, 14.0], vers: [2.8, H + 3.6, -0.2], a: [4.4, H + 5.4, 13.0], aVers: [2.8, H + 3.6, -0.2], fov: 40, flou: 0}, lieu: {vue: "haut", seau: H + 1.4}, sujet: [2.2, H + 3.8, -0.2], rayon: 3.8,
		jeu: ({t, d}) => {const ti = M(3, "durs") - T.p4b - 0.12; const tape = d > ti - 0.1 && d < ti + 0.5 ? sin((d - ti) * 30) * 0.12 : 0;
			return <Tient p={merge({nom: "Monsieur", t, ...FH3, pos: [2.5, H, 0.3], lacet: -15, expr: d < ti ? "tendre" : "surpris", a: {taille: [5, 0, 0], cou: [0, 0, 0]}} as AcT)} cote={-1} T={[1.1, H + 3.2 + tape, -0.1]} loc={[0, -0.4, 0]} echelle={1.0}><Croissant dore={0.85} /></Tient>;}},
	{n: "4c", t: T.p4c, ecl: "haut", vue: {de: [2.2, H + 6.4, 6.0], vers: [6.4, H + 3.6, -6.2], a: [3.0, H + 6.0, 4.4], aVers: [6.4, H + 3.6, -6.2], fov: 50, flou: 0}, lieu: {vue: "haut", seau: H + 1.4}, sujet: [6.4, H + 4.2, -6.4], rayon: 5,
		jeu: ({t, d}) => {const bis = M(3, "biscuit") - T.p4c, ph = (i: number) => 0.5 + 0.5 * sin(d * 4.2 + i * 2.1);
			const C: [Tenue4, V3, number, V3][] = [[FH[0][0], [4.0, H, -5.4], 90, [5.4, H + 3.0, -5.6]], [FH[1][0], [8.8, H, -5.4], -90, [7.4, H + 3.0, -5.5]], [FH[2][0], [6.4, H, -8.0], 0, [6.5, H + 3.0, -6.6]]];
			return <>{C.map(([Tn, pos, lac, tc], i) => {const bite = d > bis - 0.5 + i * 0.25 && d < bis + 0.2 + i * 0.25; const lev = bite ? 1.0 : ph(i) * 0.6;
				return <Tient key={i} p={merge({nom: "FH" + i, t, ...Tn, pos, lacet: lac, expr: d < bis - 0.6 ? "tendre" : d < bis + 0.2 ? "surpris" : "joie", a: {taille: [4, 0, 0]}} as AcT)} cote={-1}
					T={[tc[0], tc[1] + lev * 1.1, tc[2]]} loc={[0, -0.4, 0]} echelle={0.9}><Croissant dore={0.85} /></Tient>;})}</>;}},
	// ======================================== ligne 4 : le maire en haut envoie les factures
	{n: "5a", t: T.p5a, ecl: "haut", vue: {de: [4.6, H + 5.8, 14.4], vers: [1.6, H + 3.8, -0.2], a: [4.0, H + 5.6, 13.4], aVers: [1.6, H + 3.8, -0.2], fov: 42, flou: 0}, sujet: [1.8, H + 4.0, -0.4], rayon: 3.8,
		lieu: (t) => ({vue: "haut", seau: H + 1.4, contenu: t > T.p5a + 1.4 ? <group position={[0, 0.0, 0]} scale={0.42}><PileFactures n={14} /></group> : undefined}),
		jeu: ({t, d}) => <Tient p={maire(t, {pos: [2.6, H, 0.4], lacet: -15, expr: "moqueur", a: {taille: [6, 0, 0]}})} cote={-1} T={d < 1.4 ? [1.2, H + 2.6, -0.1] : [0.9, H + 3.0, -0.2]} loc={[0, -0.5, 0]} rot={[rad(90), 0, 0]} echelle={d < 1.4 ? 0.5 : 0.01}><PileFactures n={14} /></Tient>},
	{n: "5b", t: T.p5b, ecl: "bas", vue: {de: [4.8, 4.8, 13.0], vers: [1.9, 3.2, 2.2], a: [4.0, 4.6, 12.0], aVers: [1.9, 3.2, 2.2], fov: 44, flou: 0}, sujet: [0.8, 3.6, 2.4], rayon: 5.4,
		lieu: {vue: "bas", seau: 0.2, contenu: <group scale={0.42}><PileFactures n={14} /></group>},
		jeu: ({t, d}) => <>
			<Tient p={merge({nom: "H1", t, ...FB2, pos: [2.6, 0, 3.6], lacet: 25, expr: d > 0.5 ? "malheureux" : "neutre", a: {cou: [10 + 6 * sin(d * 3), 0, 0], taille: [10, 0, 0]}} as AcT)} cote={-1} T={[2.3, 2.6, 4.6]} loc={[0, -0.6, 0]} rot={[rad(90), 0, 0]} echelle={0.7}><PileFactures n={3} /></Tient>
			<Ac {...merge({nom: "H2", t, ...FB8, pos: [-3.6, 0, 4.4], lacet: -5, expr: "malheureux", a: {taille: [8 + 4 * sin(d * 2), 0, 0], cou: [8, 0, 0]}} as AcT)} /></>},
	// ======================================== ligne 5 : Moi, c'est Léo
	{n: "6a", t: T.p6a, ecl: "bas", vue: {de: [4.6, 3.2, 12.0], vers: [1.1, 3.8, 0.5], a: [4.0, 3.3, 11.0], aVers: [1.0, 3.9, 0.7], fov: 40, flou: 0.6}, lieu: {vue: "bas", seau: null}, sujet: [0.9, 4.4, 1.7], rayon: 2.8, mathilde: [2.1, 0, -2.3],
		jeu: ({t}) => <><Lampe p={[3.6, 0, -1.4]} /><Ac {...leo(t, {lacet: 20, a: {cou: [-26, 0, 0]}, expr: "tendre", regard: [0, 0.6], humeur: "attentif"})} /></>},
	{n: "6b", t: T.p6b, ecl: "bas", vue: {de: [1.3, 3.5, 5.4], vers: [0.3, 9.5, 0.3], a: [1.2, 3.7, 5.2], aVers: [0.2, 18, 0.2], fov: 76, flou: 0}, lieu: {vue: "bas", seau: null}, sujet: [0.9, 4.2, 1.9], rayon: 3, kf: lineaire,
		jeu: ({t}) => <Ac {...leo(t, {lacet: 200, a: {cou: [-30, 0, 0]}, expr: "tendre", humeur: "attentif"})} />},
	{n: "6c", t: T.p6c, ecl: "bas", vue: {de: [-4.8, 4.2, 15.0], vers: [0.7, 3.8, 1.7], a: [-4.0, 4.2, 14.0], aVers: [0.7, 3.8, 1.7], fov: 38, flou: 3}, lieu: {vue: "bas", seau: null}, sujet: [0.9, 4.6, 1.7], rayon: 2.8,
		jeu: ({t, d}) => <Ac {...leo(t, {lacet: -22, a: {...(d < 0.5 ? HAUT : {cou: [10, 0, 0], taille: [8 * lis(k01(d, 0.5, 1.2)), 0, 0], epaules: [0, -0.12 * lis(k01(d, 0.5, 1.2))]}), brasD: [3, 6, 8, 0, 0], brasG: [3, 6, 8, 0, 0]}, expr: d < 0.5 ? "tendre" : "soupir", humeur: "las", regard: [0, d < 0.5 ? 0.4 : -0.1]})} />},
	// ======================================== ligne 6 : le dessin du ciel, signé Céleste
	{n: "7a", t: T.p7a, ecl: "bas", vue: {de: [4.8, 3.8, 13.0], vers: [0.8, 2.6, 1.0], a: [4.2, 3.6, 12.0], aVers: [0.8, 2.7, 1.0], fov: 40, flou: 0}, sujet: [1.0, 3.2, 1.2], rayon: 3.4,
		lieu: (t) => ({vue: "bas", seau: mx(5, SEAU_BAS, lis(k01(t, T.p7a, T.p7a + 1.0))), contenu: t < T.p7a + 1.6 ? <group position={[0, 0.2, 0]} rotation={[0.2, 0.8, 0.3]} scale={0.35}><Dessin type="ciel" /></group> : undefined}),
		jeu: ({t, d}) => {const u = lis(k01(d, 1.1, 1.9));
			return <Tient p={leo(t, {pos: [0.1, 0, 1.5], lacet: 50, expr: "surpris", a: {cou: [-6, 0, 0]}})} cote={-1} T={[mx(0.75, 0.2, u), mx(1.5, 2.3, u), mx(0.7, 2.3, u)]} loc={[0, -0.7, 0.2]} echelle={0.35 + 0.65 * u}>{d > 1.1 ? <Dessin type="ciel" /> : null}</Tient>;}},
	{n: "7b", t: T.p7b, ecl: "bas", vue: {de: [0.9, 10.9, 7.6], vers: [0.9, 10.8, 1.5], a: [0.9, 10.85, 6.8], aVers: [0.9, 10.8, 1.5], fov: 32, flou: 0}, lieu: {vue: "bas", seau: null}, sujet: [0.9, 10.8, 1.7], rayon: 3.2, st: 1500,
		jeu: ({t, d}) => <Devant vue={{de: [0.9, 10.9, 6.4], vers: [0.9, 10.8, 1.5]}} d={3.9} roule={0.05 * sin(d * 1.6)}><group scale={1.55}><Dessin type="ciel" /></group></Devant>},
	{n: "7c", t: T.p7c, ecl: "bas", vue: {de: [1.65, 10.2, 6.4], vers: [1.65, 10.2, 2.5], a: [1.65, 10.2, 6.0], aVers: [1.65, 10.2, 2.5], fov: 34, flou: 0}, lieu: {vue: "bas", seau: null}, sujet: [1.8, 9.9, 2.5], rayon: 3.2, st: 1500,
		jeu: ({d}) => <Devant vue={{de: [0.9, 10.9, 6.4], vers: [0.9, 10.8, 1.5]}} d={3.9} roule={0.05 * sin(d * 1.6)}><group scale={1.55}><Dessin type="ciel" /></group></Devant>},
	// ======================================== ligne 7 : le dessin du brouillard ; première apparition de Céleste (plan tenu)
	{n: "8a", t: T.p8a, ecl: "bas", vue: {de: [4.8, 3.8, 13.0], vers: [0.8, 2.8, 1.0], a: [4.2, 3.8, 12.0], aVers: [0.8, 3.4, 1.0], fov: 40, flou: 0}, sujet: [1.0, 3.2, 1.2], rayon: 3.4,
		lieu: (t) => ({vue: "bas", seau: mx(SEAU_BAS, 9, lis(k01(t, T.p8a + 1.4, T.p8b + 0.4))), contenu: t > T.p8a + 1.2 ? <group position={[0, 0.2, 0]} rotation={[0.2, 0.8, 0.3]} scale={0.35}><Dessin type="brouillard" /></group> : undefined}),
		jeu: ({t, d}) => {const u = lis(k01(d, 0.8, 1.3));
			return <Tient p={leo(t, {pos: [0.1, 0, 1.5], lacet: 50, expr: "malice", a: {cou: [-4, 0, 0]}})} cote={-1} T={[mx(0.2, 0.75, u), mx(2.3, 1.6, u), mx(2.3, 0.7, u)]} loc={[0, -0.7, 0.2]} echelle={mx(1.0, 0.35, u)}>{d < 1.3 ? <Dessin type="brouillard" /> : null}</Tient>;}},
	{n: "8b", t: T.p8b, ecl: "haut", vue: {de: [-4.4, H + 5.6, -12.4], vers: [0.8, H + 4.0, -0.8], a: [-2.9, H + 5.0, -8.2], aVers: [1.0, H + 4.3, -0.8], fov: 40, flou: 3}, lieu: {vue: "haut", seau: H + 1.4}, sujet: [1.1, H + 4.4, -1.0], rayon: 3.2,
		jeu: ({t, d}) => {const f = dev(190), r = droite(190), main = plus(CEL_P, [r, 1.35], [f, 0.3], [[0, 1, 0], 2.6 + 0.2 * lis(k01(d, 0.1, 0.9))]);
			return <Tient p={cel(t, {lacet: 190, expr: d < 0.9 ? "surpris" : "tendre", a: {cou: [3 * sin(t * 1.4), 4 * (1 - lis(k01(d, 2.0, 2.8))), 0]}})} cote={-1} T={main} monde={[0, 0.5, 0.05]} rot={[0, rad(200), 0]} echelle={0.9}><Dessin type="brouillard" /></Tient>;}},
	// ======================================== ligne 8 : montage — le seau, les étoiles, la flaque dans un bocal
	{n: "9a", t: T.p9a, ecl: "dedans", vue: {de: [1.9, 30.5, 3.4], vers: [0.5, 32.6, 0], a: [1.9, 40.0, 3.4], aVers: [0.5, 42.1, 0], fov: 46, flou: 0}, lieu: (t) => ({vue: "dedans", seau: mx(30.8, 40.3, k01(t, T.p9a, T.p9b)), contenu: <group position={[0, 0.1, 0]} rotation={[0.15, 0.7, 0.2]} scale={0.38}><Dessin type="etoiles" /></group>}), sujet: [0.5, 33, 0], rayon: 4, kf: lineaire, jeu: () => null},
	{n: "9b", t: T.p9b, ecl: "bas", vue: {de: [3.4, 9, 6.2], vers: [0.3, 18, 0], a: [3.0, 6.0, 5.8], aVers: [0.3, 10, 0], fov: 42, flou: 0}, lieu: (t) => ({vue: "bas", seau: mx(22, 8, k01(t, T.p9b, T.p9c))}), sujet: [0.3, 14, 0], rayon: 4, kf: lineaire, jeu: () => null},
	{n: "9c", t: T.p9c, ecl: "bas", vue: {de: [0.9, 10.9, 7.6], vers: [0.9, 10.8, 1.5], a: [0.9, 10.85, 6.8], aVers: [0.9, 10.8, 1.5], fov: 32, flou: 0}, lieu: {vue: "bas", seau: null}, sujet: [0.9, 10.8, 1.7], rayon: 3.2, st: 1500,
		jeu: ({d}) => <Devant vue={{de: [0.9, 10.9, 6.4], vers: [0.9, 10.8, 1.5]}} d={3.9} roule={-0.05 + 0.04 * sin(d * 1.6)}><group scale={1.55}><Dessin type="etoiles" /></group></Devant>},
	{n: "9d", t: T.p9d, ecl: "bas", vue: {de: [3.8, 3.2, 14.4], vers: [-0.6, 1.6, 4.4], a: [3.2, 3.2, 13.2], aVers: [-0.6, 1.6, 4.4], fov: 44, flou: 0}, lieu: {vue: "bas", seau: null}, sujet: [-0.8, 2.0, 4.4], rayon: 3.6,
		jeu: ({t, d}) => <><Lampe p={[-3.6, 0, 3.4]} /><Flaque p={[-0.2, 0, 5.4]} r={1.4} />
			<Tient p={leo(t, {pos: [-1.3, 0, 3.8], lacet: 30, a: {...pose("aGenoux", t), cou: [-12, 0, 0]}, parties: VIF.haut, expr: "joie"})} cote={-1} T={[-0.5, 0.4 + 0.35 * (1 - lis(k01(d, 0.8, 1.6))), 5.0]} monde={[0.7, 0.0, 0.8]} echelle={0.9}><BocalFlaque couvercle={false} niveau={0.15 + 0.5 * lis(k01(d, 1.0, 1.8))} /></Tient></>},
	{n: "9e", t: T.p9e, ecl: "haut", vue: {de: [10.4, H + 5.8, 10.4], vers: [1.5, H + 4.4, -1.0], a: [9.2, H + 5.6, 9.0], aVers: [1.5, H + 4.4, -1.0], fov: 36, flou: 4}, lieu: {vue: "haut", seau: H + 1.4}, sujet: [1.1, H + 4.6, -1.0], rayon: 2.6,
		jeu: ({t, d}) => {const hold = lis(k01(d, 0.1, 0.8)); const f = dev(35), r = droite(35), J = plus(CEL_P, [[0, 1, 0], mx(2.4, 3.9, hold)], [r, 1.15], [f, 0.45]);
			return <><Tient p={cel(t, {lacet: 35, expr: "surpris", a: {cou: [-4, -16, 0]}, regard: [0.5, 0.1]})} cote={-1} T={J} /><group position={[J[0], J[1] + 0.05, J[2]]} scale={1.4}><BocalFlaque couvercle={false} niveau={0.45} /></group></>;}},
	// ======================================== ligne 9 : le pot de yaourt et le fil
	{n: "10a", t: T.p10a, ecl: "bas", vue: {de: [2.6, 3.4, 6.4], vers: [0.7, 1.8, 0.6], a: [2.3, 3.2, 5.6], aVers: [0.7, 2.0, 0.6], fov: 38, flou: 0}, sujet: [0.8, 2.6, 0.9], rayon: 4.0,
		lieu: (t) => ({vue: "bas", seau: SEAU_BAS + 3 * (1 - lis(k01(t, T.p10a, T.p10a + 0.9))), contenu: <group position={[0.0, 0.05, 0]} scale={1.5}><PotYaourt /></group>}),
		jeu: ({t, d}) => <><Ac {...leo(t, {pos: [-2.4, 0, 2.2], lacet: 40, expr: "surpris", a: {cou: [-6, 0, 0], brasD: [60 + 10 * sin(d * 3), 20, 60]}})} />
			<FilYaourt a={[0.52, 0.72 + SEAU_BAS + 3 * (1 - lis(k01(d, 0, 0.9))), 0.0]} b={[0.25, 24, 0.0]} mou={0} r={0.045} /></>},
	{n: "10b", t: T.p10b, ecl: "bas", vue: gros([0.9, 4.5, 1.7], 5, 11.4, {fov: 38, flou: 3, pas: 1.0, tourne: -6, dy: 0.0}), lieu: {vue: "bas", seau: null}, sujet: [0.9, 4.6, 1.7], rayon: 2.8,
		jeu: ({t, d}) => <Tient p={leo(t, {lacet: 5, expr: [[0, "surpris"], [T.p10b + 0.6, "tendre"]] as never, regard: [0, 0], a: {cou: [0, 0, 0], brasD: [70, 15, 125, 0, 0]}})} cote={-1} T={plus(LEO_P, [[0, 1, 0], 3.75], [dev(5), 0.75], [droite(5), 0.3])} rot={[0, 0, rad(180)]} loc={[0, -0.3, 0]} echelle={0.85}>{(mp, inv) => <><PotYaourt /><FilYaourt a={[0, 0.66, 0]} b={inv([0.25, 24, 0.1])} mou={0.02} r={0.045} /></>}</Tient>},
	// ======================================== ligne 10 : Céleste parle (plan tenu), puis Léo
	{n: "11a", t: T.p11a, ecl: "haut", vue: {de: [10.4, H + 5.8, 11.6], vers: [1.5, H + 4.4, -1.0], a: [9.2, H + 5.6, 10.0], aVers: [1.5, H + 4.4, -1.0], fov: 36, flou: 4}, lieu: {vue: "haut", seau: H + 1.4}, sujet: [1.1, H + 4.6, -1.0], rayon: 2.6,
		jeu: ({t}) => <Tient p={cel(t, {lacet: -23, qui: "nina", expr: "tendre", a: {cou: [0, -5, 6 * sin(t * 1.3)], taille: [0, 0, 2 * sin(t * 1.1)], brasD: ARM_OREILLE as never}})} cote={-1} T={plus(CEL_P, [[0, 1, 0], 4.15], [droite(-23), 0.72], [dev(-23), -0.05])} rot={[0, 0, rad(180)]} loc={[0, -0.3, 0]} echelle={0.85}>{(mp, inv) => <><PotYaourt bande="#e0527a" /><FilYaourt a={[0, 0.66, 0]} b={inv([0.1, H + 6.5, -0.1])} mou={0.05} r={0.045} /></>}</Tient>},
	{n: "11b", t: T.p11b, ecl: "bas", vue: gros([0.9, 4.5, 1.7], 5, 11.4, {fov: 38, flou: 3, pas: 0.9, tourne: 6, dy: 0.0}), lieu: {vue: "bas", seau: null}, sujet: [0.9, 4.6, 1.7], rayon: 2.8,
		jeu: ({t, d}) => <><Tient p={leo(t, {lacet: 5, expr: "tendre", regard: [0, 0], a: {cou: [0, 0, 0], brasD: [70, 15, 125, 0, 0]}, humeur: "triste"})} cote={-1} T={plus(LEO_P, [[0, 1, 0], 3.75], [dev(5), 0.75], [droite(5), 0.3])} rot={[0, 0, rad(180)]} loc={[0, -0.3, 0]} echelle={0.85}>{(mp, inv) => <><PotYaourt /><FilYaourt a={[0, 0.66, 0]} b={inv([0.25, 24, 0.1])} mou={0.02} r={0.045} /></>}</Tient>
			<mesh position={[LEO_P[0] - 0.42, 4.5 - 0.5 * lis(k01(d, 0.5, 1.5)), LEO_P[2] + 0.58]} scale={[0.07, 0.12, 0.07]}><sphereGeometry args={[1, 8, 6]} /><meshStandardMaterial color="#cfe4f2" roughness={0.1} transparent opacity={0.85} /></mesh></>},
	// ======================================== ligne 11 : la corde est en papier
	{n: "12a", t: T.p12a, ecl: "bas", vue: {de: [0.15, 4.2, 1.25], vers: [0, 4.0, 0], a: [0.5, 5.4, 1.5], aVers: [0, 5.4, 0], fov: 30, flou: 3}, lieu: {vue: "bas", seau: null}, sujet: [0, 4.4, 0], rayon: 3, jeu: () => null},
	{n: "12b", t: T.p12b, ecl: "bas", vue: {de: [-9.8, 4.6, 3.2], vers: [1.1, 4.0, 1.4], a: [-9.2, 4.6, 3.0], aVers: [1.1, 4.0, 1.4], fov: 40, flou: 3}, lieu: {vue: "bas", seau: null}, sujet: [0.6, 4.2, 1.2], rayon: 3.2,
		jeu: ({t, d}) => <Tient p={leo(t, {pos: [0.7, 0, 1.7], lacet: 200, expr: "surpris", regard: [0, -0.2], a: {cou: [4, 0, 0], taille: [2, 0, 0]}})} cote={-1} T={[0.12, 3.5 + 0.12 * sin(d * 4), 0.16]} />},
	{n: "12c", t: T.p12c, ecl: "bas", vue: {de: [-1.0, 2.4, 6.0], vers: [-2.0, 3.0, -1.0], a: [1.2, 12.0, 4.2], aVers: [0, 16, 0], fov: 50, flou: 0}, lieu: {vue: "bas", seau: null}, sujet: null, mathilde: true, kf: lineaire, jeu: () => null},
	// ======================================== ligne 12 : personne ne sait qui l'a faite ; le maire passe en tournant la tête
	{n: "13a", t: T.p13a, ecl: "bas", vue: {de: [-3.2, 1.8, 13.5], vers: [-1.8, 7.0, -1.0], a: [-3.0, 2.0, 12.8], aVers: [-1.4, 10, -0.8], fov: 52, flou: 0}, lieu: {vue: "bas", seau: null}, sujet: [-1.5, 3.0, 4.0], rayon: 7, mathilde: [-3.0, 0, 5.0], jeu: ({t}) => <Lampe p={[-4.6, 0, 4.0]} />},
	{n: "13b", t: T.p13b, ecl: "haut", vue: {de: [-1.4, H + 5.2, -12.6], vers: [0, H + 4.0, -1.6], a: [-1.0, H + 5.0, -11.4], aVers: [0, H + 4.0, -1.6], fov: 40, flou: 0}, lieu: {vue: "haut", seau: H + 1.4}, sujet: [0, H + 4.4, -1.8], rayon: 4,
		jeu: ({t, d}) => {const u = k01(d, 0.1, 3.4), x = mx(2.6, -2.6, u);
			return <Ac {...maire(t, {pos: [x, H, -1.8], lacet: -90, expr: "mepris", a: {...pose("marcher", t, {vitesse: 1.3}), cou: [-12, -55, 0]}, parties: VIF.marche})} />;}},
	// ======================================== ligne 13 : l'ascenseur payant
	{n: "14a", t: T.p14a, ecl: "haut", vue: {de: [1.8, H + 5.4, 8.0], vers: [2.2, H + 3.8, -7.0], a: [1.4, H + 5.2, 6.4], aVers: [2.2, H + 3.8, -7.0], fov: 46, flou: 0}, lieu: {vue: "haut", seau: H + 1.4}, sujet: [2.2, H + 4.0, -7], rayon: 5,
		jeu: ({t, d}) => <><group position={[-0.2, H, -9.0]} rotation={[0, rad(-6), 0]}><AfficheAscenseur /></group>
			<Tient p={maire(t, {pos: [3.6, H, -6.6], lacet: -60, expr: "moqueur", a: {taille: [-3, 0, 2 * sin(t * 2)], cou: [-3, -10, 0], brasD: [60, 30, 60, 0, 0]}})} cote={-1} T={plus([3.6, H, -6.6], [[0, 1, 0], 3.3], [dev(-60), 0.9], [droite(-60), 0.5])} loc={[0, 0.1, 0.1]} echelle={1}><Megaphone long={1.5} /></Tient>
			<Ac nom="FH1" t={t} {...FH[1][0]} pos={[-2.8, H, -5.0]} lacet={70} expr="surpris" /><Ac nom="FH2" t={t} {...FH[2][0]} pos={[-5.0, H, -7.0]} lacet={80} expr="tendre" /></>},
	{n: "14b", t: T.p14b, ecl: "haut", vue: gros([4.4, H + 4.6, -6.2], -25, 12.4, {fov: 32, flou: 3, pas: 1.0, tourne: 6, dy: 0.0}), lieu: {vue: "haut", seau: H + 1.4}, sujet: [4.4, H + 4.7, -6.2], rayon: 2.8,
		jeu: ({t, d}) => {const l = lis(k01(d, 0.1, 0.6)); return <Tient p={maire(t, {pos: [4.4, H, -6.2], lacet: -25, expr: "sourire", a: {cou: [-2, 8 * sin(t * 1.2), 0], brasD: [30, 70, 110, 0, 0]}})} cote={-1} T={plus([4.4, H, -6.2], [[0, 1, 0], mx(3.0, 4.35, l)], [dev(-25), 0.3], [droite(-25), mx(1.2, 0.95, l)])} />;}},
	// ======================================== ligne 14 : midi, les ciseaux
	{n: "15a", t: T.p15a, ecl: "haut", vue: {de: [-2.6, H + 6.0, 3.5], vers: [-6.5, H + 7.6, -5.5], a: [-3.2, H + 6.4, 2.6], aVers: [-6.5, H + 7.8, -5.5], fov: 34, flou: 0}, lieu: (t) => ({vue: "haut", seau: H + 1.4, heure: mx(11.4, 12.0, lis(k01(t, T.p15a, T.p15b)))}), sujet: null, jeu: () => null},
	{n: "15b", t: T.p15b, ecl: "haut", vue: {de: [2.6, H + 1.0, -6.6], vers: [-3.4, H + 3.8, -4.6], a: [2.2, H + 1.2, -6.0], aVers: [-3.0, H + 3.8, -4.6], fov: 46, flou: 0}, lieu: {vue: "haut", seau: H + 1.4}, sujet: [-3.4, H + 4.0, -4.6], rayon: 4.4,
		jeu: ({t, d}) => {const u = lis(k01(d, 0, 1.9)); return <Ciseaux avance={2.0} haut={2.5} p={maire(t, {pos: [mx(-8.0, -4.2, u), H, -4.6], lacet: 90, expr: "mepris", a: {...pose("marcher", t, {vitesse: 0.9}), cou: [-6, 0, 0]}, parties: VIF.marche})} ouvert={0.85} />;}},
	// ======================================== ligne 15 : Céleste « Il coupe la corde ! »
	{n: "16a", t: T.p16a, ecl: "haut", vue: {de: [-2.4, H + 4.8, 7.4], vers: [4.0, H + 3.4, -2.6], a: [-1.8, H + 4.6, 6.4], aVers: [3.2, H + 3.6, -1.8], fov: 46, flou: 2}, lieu: {vue: "haut", seau: H + 1.4}, sujet: [3.6, H + 4.0, -2.6], rayon: 4.4,
		jeu: ({t, d}) => {const u = lis(k01(d, 0.1, 1.6)), P: V3 = [mx(6.4, 3.4, u), H, mx(-5.2, -1.8, u)], lac = -42, f = dev(lac), r = droite(lac), B = plus(P, [f, 1.0], [[0, 1, 0], 2.5]);
			return <><Tient2 p={cel(t, {pos: P, lacet: lac, qui: "nina", expr: "peur", a: {...pose("courir", t, {vitesse: 1.1}), cou: [4, 0, 0]}, parties: VIF.marche})} T1={plus(B, [r, -0.7])} T2={plus(B, [r, 0.7])} />
				<group position={B} rotation={[0, rad(lac), 0]} scale={0.9}><BoiteRuban /></group></>;}},
	{n: "16b", t: T.p16b, ecl: "bas", vue: gros([0.9, 4.5, 1.7], 5, 11.4, {fov: 38, flou: 3, pas: 1.4, tourne: 0, dy: 0.0}), lieu: {vue: "bas", seau: null}, sujet: [0.9, 4.6, 1.7], rayon: 2.8,
		jeu: ({t, d}) => <Tient p={leo(t, {lacet: 5, expr: "choque", vif: 0.3, a: {cou: [-4, 0, 0], brasD: [70, 15, 125, 0, 0]}, humeur: "tendu"})} cote={-1} T={plus(LEO_P, [[0, 1, 0], 3.75], [dev(5), 0.75], [droite(5), 0.3])} rot={[0, 0, rad(180)]} loc={[0, -0.3, 0]} echelle={0.85}>{(mp, inv) => <><PotYaourt /><FilYaourt a={[0, 0.66, 0]} b={inv([0.25, 24, 0.1])} mou={0.02} r={0.045} /></>}</Tient>},
	// ======================================== ligne 16 : CLAC
	{n: "17a", t: T.p17a, ecl: "haut", vue: {de: [-1.2, H + 5.3, -18.0], vers: [-1.2, H + 6.2, 0], a: [-1.2, H + 5.2, -16.4], aVers: [-1.2, H + 6.1, 0], fov: 30, flou: 0}, lieu: (t) => ({vue: "haut", seau: H + 1.4, ...(t >= T_CLAC ? {coupe: H + 5.0, chute: lis(k01(t, T_CLAC, T_CLAC + 1.4))} : {})}), sujet: [-1.0, H + 5.0, -0.4], rayon: 5, secousse: (t) => 0.22 * Math.exp(-7 * Math.max(0, t - T_CLAC)) * (t >= T_CLAC ? 1 : 0),
		jeu: ({t, d}) => <CiseauxLibres x={mx(-4.6, -1.0, lis(k01(d, 0.0, 0.3)))} y={H + 5.0} ouvert={1 - lis(k01(t, T_CLAC - 0.05, T_CLAC + 0.05))} t={t} />},
	{n: "17b", t: T.p17b, ecl: "carte", eclX: {cible: [0, 40, 0]}, vue: {de: [0, 48, 118], vers: [0, 38, 0], a: [0, 36, 110], aVers: [0, 24, 0], fov: 44, flou: 0, far: 1500}, sujet: null, lieu: (t) => ({vue: "carte", coupe: CURSEUR.coupe, chute: lis(k01(t, T_CLAC, T_CLAC + 2.4)) * 0.6, seau: null}), kf: lineaire,
		jeu: ({d}) => <group position={[0.8, mx(H + 2, 24, lis(k01(d, 0, 1.6))), 0]} rotation={[d * 4, d * 3, d * 2]} scale={2.2}><PotYaourt bande="#e0527a" /></group>},
	{n: "17c", t: T.p17c, ecl: "bas", vue: {de: [0.4, 4.6, 11.0], vers: [4.8, 2.8, 3.2], a: [1.2, 4.2, 9.8], aVers: [4.8, 3.4, 3.2], fov: 52, flou: 0}, sujet: null, mathilde: true,
		lieu: (t) => ({vue: "bas", coupe: CURSEUR.coupe, chute: lis(k01(t, T_CLAC, T_CLAC + 2.4)), seau: null}),
		jeu: ({t, d}) => <><AnneauxCorde k={lis(k01(d, 0, 1.8))} /><TasCorde p={CORDE.passant} k={lis(k01(d, 0.1, 1.2))} />
			<Ac {...merge({nom: "Passant", t, ...FB4, pos: CORDE.passant, lacet: -34, expr: "surpris", a: {brasD: [60, 30, 40], brasG: [60, 30, 40]}} as AcT)} />
			<Ac {...leo(t, {pos: [-1.6, 0, 4.4], lacet: 20, expr: "choque", a: HAUT})} /></>},
	// ======================================== ligne 17 : Léo seul (plan tenu)
	{n: "18a", t: T.p18a, ecl: "bas", vue: {de: [2.6, 4.4, 13.0], vers: [0.9, 3.7, 1.7], a: [3.4, 6.2, 12.6], aVers: [0.9, 3.5, 1.7], fov: 38, flou: 3}, kf: lineaire, sujet: [0.9, 4.0, 1.9], rayon: 3.6,
		lieu: {vue: "bas", coupe: CURSEUR.coupe, chute: 1, seau: null},
		jeu: ({t}) => {const q = leo(t, {lacet: 15, expr: "triste", a: {cou: [0, 0, 0], taille: [2, 0, 0], brasD: [2, 8, 6, 0, 0], brasG: [2, 8, 6, 0, 0]}, humeur: "triste", vif: 0.6}), P = palmeDe(q, -1);
			return <><AnneauxCorde k={1} /><TasCorde p={[-3.0, 0, 3.6]} r={2.0} h={1.6} /><TasCorde p={[4.0, 0, 5.4]} r={2.0} h={1.4} /><TasCorde p={[0.6, 0, -2.8]} r={2.4} h={1.6} />
				<Ac {...q} /><group position={[P.x + 0.5, 0.32, P.z + 0.5]} rotation={[0, 0.6, rad(90)]} scale={0.9}><PotYaourt /></group>
				<FilYaourt a={[P.x, P.y - 0.2, P.z]} b={[P.x + 0.55, 0.5, P.z + 0.55]} mou={0.3} r={0.04} /></>;}},
	// ======================================== ligne 18 : le bout de corde, la lettre d'amour, 1966
	{n: "19a", t: T.p19a, ecl: "bas", vue: {de: [5.0, 2.6, 14.4], vers: [0.8, 2.3, 2.6], a: [4.2, 2.6, 13.4], aVers: [0.8, 2.3, 2.6], fov: 44, flou: 3}, sujet: [0.4, 2.0, 2.4], rayon: 3.6, lieu: {vue: "bas", coupe: CURSEUR.coupe, chute: 1, seau: null},
		jeu: ({t, d}) => <><AnneauxCorde k={1} /><TasCorde p={[-1.8, 0, 3.0]} r={2.2} h={1.0} />
			<Ac {...leo(t, {pos: [0.4, 0, 2.5], lacet: 60, expr: "surpris", a: {...pose("aGenoux", t), cou: [2, 0, 0]}, parties: VIF.haut})} />
			<group position={[1.3, 0.4, 3.4]} rotation={[0, 0.4, 0]}><BoutCorde pts={[[0, 0.3, -0.9], [0, 0.55, -0.3], [0, 0.45, 0.3], [0.1, 0.7 + 0.4 * lis(k01(d, 0.6, 2.0)), 0.9]]} /></group></>},
	{n: "19b", t: T.p19b, ecl: "bas", vue: {de: [0.4, 10.6, 7.2], vers: [0.4, 10.4, 1.5], a: [0.4, 10.5, 6.4], aVers: [0.4, 10.4, 1.5], fov: 32, flou: 0}, lieu: {vue: "bas", coupe: CURSEUR.coupe, chute: 1, seau: null}, sujet: [0.4, 10.4, 1.7], rayon: 3.4, st: 1560,
		jeu: ({d}) => <Devant vue={{de: [0.4, 10.6, 6.2], vers: [0.4, 10.4, 1.5]}} d={3.9} roule={0.04 * sin(d * 1.6)}><group scale={1.6}><LettreAmour deplie={lis(k01(d, 0.1, 1.9))} /></group></Devant>},
	{n: "19c", t: T.p19c, ecl: "bas", vue: {de: [0.95, 12.03, 6.4], vers: [0.95, 12.03, 2.3], a: [0.95, 12.03, 5.8], aVers: [0.95, 12.03, 2.3], fov: 40, flou: 0}, lieu: {vue: "bas", coupe: CURSEUR.coupe, chute: 1, seau: null}, sujet: [1.1, 11.8, 2.5], rayon: 3.4, st: 1560,
		jeu: ({d}) => <Devant vue={{de: [0.4, 10.6, 6.2], vers: [0.4, 10.4, 1.5]}} d={3.9} roule={0.04 * sin(d * 1.6)}><group scale={1.6}><LettreAmour deplie={1} /></group></Devant>},
	// ======================================== ligne 19 : l'écriture, la facture
	{n: "20a", t: T.p20a, ecl: "bas", vue: {de: [-3.4, 4.0, 12.6], vers: [0.9, 3.6, 1.8], a: [-2.8, 3.9, 11.4], aVers: [0.9, 3.6, 1.8], fov: 40, flou: 3}, sujet: [0.9, 3.8, 1.9], rayon: 3.4, lieu: {vue: "bas", coupe: CURSEUR.coupe, chute: 1, seau: null},
		jeu: ({t, d}) => {const f = dev(-10), r = droite(-10), u = lis(k01(d, 0.5, 1.5)), base = LEO_P;
			return <><AnneauxCorde k={1} /><TasCorde p={[-2.4, 0, 3.6]} r={2.2} h={1.0} /><TasCorde p={[3.6, 0, 3.4]} r={2.2} h={1.0} />
				<Tient2 p={leo(t, {pos: LEO_P, lacet: -10, expr: d < 1.5 ? "choque" : "choque", a: {cou: [2, 0, 0]}})} T1={plus(base, [[0, 1, 0], 2.5], [f, 0.9], [r, -0.95])} T2={plus(base, [[0, 1, 0], mx(1.7, 2.4, u)], [f, 0.9], [r, 0.95])}
					c1={<group scale={0.6}><LettreAmour deplie={1} /></group>} c2={<group scale={0.6}><FactureMairie /></group>} m1={[0, 0.7, 0.35]} m2={[0, 0.7, 0.35]} rot={[0, rad(-10), 0]} /></>;}},
	{n: "20b", t: T.p20b, ecl: "bas", vue: {de: [0.7, 3.8, 4.6], vers: [0.7, 0.0, 2.6], a: [0.7, 2.5, 3.7], aVers: [0.6, 0.0, 2.5], fov: 48, flou: 0}, sujet: [0.6, 0.6, 2.6], rayon: 3.0, st: 1620, lieu: {vue: "bas", coupe: CURSEUR.coupe, chute: 1, seau: null}, kf: lineaire,
		jeu: ({d}) => <><group position={[-0.4, 0.62, 2.6]} rotation={[rad(-90), 0, rad(8)]}><LettreAmour deplie={1} s={0.8} /></group><group position={[1.0, 0.62, 2.7]} rotation={[rad(-90), 0, rad(-4)]}><FactureMairie s={0.8} /></group></>},
	// ======================================== ligne 20 : signée… du maire (image figée)
	{n: "21a", t: T.p21a, ecl: "bas", vue: {de: [1.0, 9, 7.6], vers: [0.97, 8.95, 2.3], a: [0.98, 8.97, 6.6], aVers: [0.97, 8.95, 2.3], fov: 32, flou: 0}, lieu: {vue: "bas", seau: null}, sujet: [0.97, 8.95, 2.5], rayon: 3.4, st: 1620, kf: lineaire,
		jeu: () => <Devant vue={{de: [0.4, 10.6, 6.2], vers: [0.4, 10.4, 1.5]}} d={3.9}><group scale={1.6}><LettreAmour deplie={1} /></group></Devant>},
];
// ---------------------------------------------------------------- ciseaux tenus à deux mains
/** Le maire qui tient les ciseaux géants à deux mains devant lui, pointes vers l'extérieur ; `fixe` = ciseaux posés autour de la corde (plan 17a). */
const Ciseaux: React.FC<{p: AcT; ouvert: number; fixe?: boolean; avance?: number; haut?: number; ech?: number}> = ({p, ouvert, avance = 2.0, haut = 3.1, ech = 1.5}) => {
	const lac = p.lacet, f = dev(lac), r = droite(lac), pos = Array.isArray(p.pos) ? (p.pos as V3) : ([p.pos.x, p.pos.y, p.pos.z] as V3);
	// vis des ciseaux : devant la poitrine ; lames vers l'avant (+f), anneaux vers lui
	const vis = plus(pos, [f, avance], [[0, 1, 0], haut]);
	const q = useMemo(() => {const m = new THREE.Matrix4().makeBasis(v3(r).multiplyScalar(-1), v3(f), new THREE.Vector3(0, 1, 0).multiplyScalar(-1)); return new THREE.Euler().setFromRotationMatrix(m);}, [lac]);
	const pr = priseCiseaux(ouvert);
	const toW = (o: V3): V3 => {const e = new THREE.Vector3(...o).multiplyScalar(ech).applyEuler(q); return [vis[0] + e.x, vis[1] + e.y, vis[2] + e.z];};
	const T1 = toW(pr.gauche), T2 = toW(pr.droite);
	const a1 = tendre(p, -1, v3(T1)), a2 = tendre(a1, 1, v3(T2));
	return <><Ac {...a2} /><group position={vis} rotation={q} scale={ech}><CiseauxGeants ouvert={ouvert} /></group></>;
};
/** Ciseaux géants seuls (insert 17a) vus de face : vis en (x, y, -0,45), lames vers +x (à gauche de l'image vue du côté -z), anneaux vers -x ; ouverts en V dans un plan vertical, la tresse (x = 0, z = 0) passe derrière. Au mot « Clac », des bandes de papier s'ouvrent au point de coupe et tombent. */
const CiseauxLibres: React.FC<{x: number; y: number; ouvert: number; t: number}> = ({x, y, ouvert, t}) => {
	const q = useMemo(() => new THREE.Euler().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, -1))), []);
	const dt = t - T_CLAC, r = useMemo(() => {const a = alea(17); return Array.from({length: 9}, () => [a(), a(), a()]);}, []);
	const bande = useMemo(() => new THREE.MeshStandardMaterial({color: "#eadcb4", roughness: 0.95, side: THREE.DoubleSide}), []);
	return <>
		<group position={[x, y, -0.5]} rotation={q} scale={1.2}><CiseauxGeants ouvert={ouvert} acier="#646e7c" tranche="#262c36" /></group>
		<pointLight color="#ffffff" intensity={40} distance={16} decay={2} position={[x - 1.0, y + 2.6, -4.0]} />
		{dt > 0 && r.map((v, i) => {const vx = (v[0] - 0.5) * 1.8, vy = -1.6 - 2.2 * v[1], vz = (v[2] - 0.5) * 0.8;
			return <mesh key={i} material={bande} position={[0.1 * (i - 4) * 0.4 + vx * dt, y + vy * dt - 4.5 * dt * dt + 0.4, vz * dt]} rotation={[dt * (3 + 4 * v[0]), dt * 2 * v[1], dt * (2 + 3 * v[2])]}><boxGeometry args={[0.1, 0.65, 0.012]} /></mesh>;})}
	</>;
};
PLANS.forEach((p, i) => {if (i > 0 && p.t < PLANS[i - 1].t) throw new Error(`plans dans le désordre : ${PLANS[i - 1].n} → ${p.n}`);});

// ---------------------------------------------------------------- scène
const W = (q: V3): V3 => [q[0] + CORDE.O[0], q[1] + CORDE.O[1], q[2] + CORDE.O[2]];
const wv = (q: V3) => new THREE.Vector3(...W(q));
const Scene: React.FC<{t: number}> = ({t: tv}) => {
	const pret = usePret4();
	const t = Math.min(tv, T_FIGE);
	let i = 0; for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j;
	const p = PLANS[i], fin = i + 1 < PLANS.length ? PLANS[i + 1].t : T_FIGE + 0.5, d = t - p.t, k = d / (fin - p.t);
	const hn = (g: number, am: number): V3 => [bruit(t * 0.9, g) * am, bruit(t * 1.1, g + 3) * am * 0.8, bruit(t * 0.8, g + 6) * am];
	const od = hn(1, 0.05), ov = hn(5, 0.07);
	const ad = (q: V3, o: V3): V3 => [q[0] + o[0], q[1] + o[1], q[2] + o[2]];
	const vue: Vue4 = {de: wv(ad(p.vue.de, od)), vers: wv(ad(p.vue.vers, ov)), a: p.vue.a ? wv(ad(p.vue.a, od)) : undefined, aVers: p.vue.aVers ? wv(ad(p.vue.aVers, ov)) : undefined, fov: p.vue.fov, flou: p.vue.flou, penche: p.vue.penche, far: p.vue.far ?? 900};
	if (p.secousse) vue.secousse = p.secousse(t);
	const elarg = (getInputProps() as {elargir?: number}).elargir; if (elarg) vue.fov = (vue.fov ?? 40) * elarg;
	const kc = (p.kf ?? vif)(Math.min(1, k));
	const cibleCam = vue.aVers ? vue.vers.clone().lerp(vue.aVers, lis(kc)) : vue.vers;
	const posCam = vue.a ? vue.de.clone().lerp(vue.a, lis(kc)) : vue.de;
	const sujet = p.sujet === null ? null : p.sujet ? wv(p.sujet) : cibleCam;
	const {cible, ...base} = {...ECL_CORDE[p.ecl], ...(p.eclX ?? {})} as Partial<Eclairage4Props> & {cible?: V3};
	const lieu = typeof p.lieu === "function" ? p.lieu(t) : p.lieu ?? {};
	const ctx: Ctx = {t, d, k, dur: fin - p.t, cp: [posCam.x - CORDE.O[0], posCam.y - CORDE.O[1], posCam.z - CORDE.O[2]], ct: [0, 0, 0]};
	return (<>
		<Cam4 v={vue} k={kc} t={t} />
		<Eclairage4 amb="jour" {...base} cible={cible ? W(cible) : (sujet ?? cibleCam).toArray() as V3} sujets={sujet ? [sujet] : []} rayon={p.rayon ?? 3} flou={p.vue.flou ?? 0} net={sujet ?? cibleCam} />
		<group position={CORDE.O}>
			<LieuCorde t={t} {...lieu} soleil={(base.soleil?.dir as V3 | undefined) ?? undefined} />
			{pret && p.mathilde && <MathildeBas t={t} p={Array.isArray(p.mathilde) ? p.mathilde : undefined} />}
			{pret && <HumeurCtx.Provider value={humeurDe(t)}>{p.jeu(ctx)}</HumeurCtx.Provider>}
		</group>
	</>);
};

// ---------------------------------------------------------------- sous-titres
const AFF: [string[], string][] = [[["mille", "neuf", "cent", "soixante-six"], "1966"]];
const JAUNE = /^(nuages|ciel|corde|seau|facteur|croissants|factures|Léo|Céleste|flaque|yaourt|papier|lettres?|ascenseur|Payant|ciseaux|Clac|d'amour|1966|l'écriture)$/i;
const MOTS: Mot[] = (() => {
	const out: Mot[] = [];
	for (let i = 0; i < MT.length; i++) {
		const f = AFF.find(([ws]) => ws.every((x, j) => MT[i + j] && MT[i + j].ligne === MT[i].ligne && MT[i + j].mot.toLowerCase() === x));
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
	// « du maire » (dernière ligne) en jaune
	out.forEach((b) => {if (b.ligne === NL && /(^|\s)(du|maire)(\s|$)/i.test(b.m)) b.jaune = true;});
	return out;
})();
const SousTitres: React.FC<{f: number}> = ({f}) => {
	const t = f / 30;
	let j = -1; for (let q = 0; q < BLOCS.length; q++) if (t >= BLOCS[q].debut - 0.03) j = q; else break;
	if (j < 0 || t > T_NOIR) return null;
	const b = BLOCS[j], suiv = BLOCS[j + 1];
	if (t > Math.min(b.fin + 0.55, suiv ? suiv.debut : 1e9)) return null;
	let pi = 0; for (let q = 0; q < PLANS.length; q++) if (Math.min(t, T_FIGE) >= PLANS[q].t) pi = q;
	const s = interpolate(spring({frame: Math.round((t - b.debut) * 30), fps: 30, config: {damping: 12, stiffness: 260, mass: 0.5}}), [0, 1], [0.7, 1]);
	const c = b.jaune || b.m.split(" ").some((w) => JAUNE.test(w.replace(/[.,!?…]/g, ""))) ? "#ffd93b" : "#ffffff";
	return (
		<AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: PLANS[pi].st ?? 1250}}>
			<div style={{transform: `scale(${s})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 104, lineHeight: 1, color: c, WebkitTextStroke: "16px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", textAlign: "center", maxWidth: 1000}}>{b.m}</div>
		</AbsoluteFill>
	);
};
const Voiles: React.FC<{t: number}> = ({t}) => t >= T_NOIR ? <AbsoluteFill style={{backgroundColor: "#000"}} /> : null;
const rendu = (t: number) => (
	<div style={{position: "absolute", inset: 0}}>
		<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}><Scene t={t} /></ThreeCanvas>
	</div>
);
export const CordeP1: React.FC = () => {
	const f = useCurrentFrame(), t = f / 30;
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<Sequence from={0} durationInFrames={Math.round(FIN * 30)}>
				{rendu(t)}
				<Voiles t={t} />
				<SousTitres f={f} />
			</Sequence>
			<Audio src={staticFile(`ep/${SLUG}/voice.mp3`)} />
			<Audio src={staticFile(`ep/${SLUG}/bruitages.mp3`)} />
			<Sequence from={Math.round(FIN * 30)} durationInFrames={DUREE_CARTON_FIN}>
				<CartonFin fond={`ep/${SLUG}/fond-carton.jpg`} partie={1} titre="Pourquoi il a coupé sa propre corde ?" tailleTitre={92} haut={420} />
			</Sequence>
		</AbsoluteFill>
	);
};

/** Relecture : sans props, images 0…N-1 à 12 %, N…2N-1 à 50 %, 2N…3N-1 à 92 % de chaque plan ; `liste` = [[n° du plan, instant 0…1], …] ;
 * `pas` = une image tous les `pas` secondes ; `sansTexte` (image sans sous-titres, pour le fond du carton). */
export const N_RELECTURE_CORDE_P1 = PLANS.length * 3;
export const PLANS_CORDE_P1 = PLANS.map((p) => ({n: p.n, t: p.t}));
const POS3 = [0.12, 0.5, 0.92];
export const RelectureCordeP1: React.FC<{pos?: number; liste?: [string, number][]; pas?: number; t0?: number; sansTexte?: boolean}> = ({pos, liste, pas, t0 = 0, sansTexte}) => {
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
