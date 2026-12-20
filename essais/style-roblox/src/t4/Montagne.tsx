// « La montagne de cadeaux » partie 1 (v02-montagne-p1, chaîne ville-absurde, 17/12/2026) : épisode t4 complet, 9:16, ~91 s + carton « À SUIVRE ».
// Plan de fabrication : episodes/v02-montagne-p1/plan-fabrication.md. Une seule horloge : la voix (lignes.json / mots.json).
// Structure copiée de MurEau.tsx : un plan = {n, t (début, s), vue (repère LOCAL du lieu), lum (préréglage ECL_MONT), lieu (props du décor,
// ou fonction du temps), jeu}. Relecture : RelectureMontagne. Seul Léo parle (voix off) : aucune bouche ne bouge, sauf à la ligne 24.
import React from "react";
import {AbsoluteFill, Audio, Sequence, getInputProps, interpolate, spring, staticFile, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Angles4, Perso4Props, Tenue4, usePret4} from "./Perso4";
import {PersoVif4, Vif} from "./PersoVif4";
import {Humeur, Partie, VIF, bruit, choc, ressortT} from "./Anim4";
import {Cam4, V, V3, Vue4, cibleVue} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {ECL_MONT, LieuMontagne, MONT, PropsMontagne} from "./LieuMontagne";
import {CHAMBRE, CUISINE, FOUR, Kevin, TUNNEL, ptTunnel, repereTunnel} from "./MontagneDedans";
import {PaquetSeul} from "./PaquetsCadeaux";
import {LEO_HIVER, MAIRE_CASQUE, MAIRE_HIVER, figurantHiver, papiHiver} from "./TroupeHiver";
import {Barbe, ChapeauMelon, MoustacheGuidon} from "./AccessoiresVille";
import {matUni} from "./Mat4";
import {pose} from "./Poses4";
import {CartonFin, DUREE_CARTON_FIN} from "./CartonFin";
import mots from "../../episodes/v02-montagne-p1/mots.json";
import lignesVoix from "../../episodes/v02-montagne-p1/lignes.json";

const SLUG = "v02-montagne-p1";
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
const T_FIGE = M(24, "même", 0.3);
const T_NOIR = LG[24].fin + 0.22;
const FIN = T_NOIR + 0.45;
export const DUREE_MONTAGNE = Math.round((FIN + DUREE_CARTON_FIN / 30) * 30) / 30;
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
type AcP = Omit<Perso4Props, "parle" | "nom"> & Vif & {nom: string; parle?: number};
const HumeurCtx = React.createContext<Humeur>("calme");
const humeurDe = (t: number): Humeur => t < L(3) ? "joyeux" : t < L(5) ? "joyeux" : t < L(7) ? "nerveux" : t < L(11) ? "attentif" : t < L(12) ? "tendu" : t < L(19) ? "attentif" : t < L(23) ? "nerveux" : "tendu";
/** Un personnage vivant (couche vivante partout, vif ≥ 1,3). Seul Léo parle, en voix off : aucune bouche ne bouge sauf `parle` donné. */
const Ac: React.FC<AcP> = ({vif, humeur, parties, parle, ...p}) => {
	const hc = React.useContext(HumeurCtx);
	const lev = (x?: number | number[]) => Math.abs(Array.isArray(x) ? x[0] ?? 0 : x ?? 0);
	const levee = !!p.a && (lev(p.a.brasD) > 50 || lev(p.a.brasG) > 50);
	return <PersoVif4 ampl={0.6} parties={parties === VIF.assis ? (["cou", "taille", "epaules"] as Partie[]) : parties ?? (levee ? VIF.souffle : autoParties(p.a))} vif={Math.max(vif ?? 1.45, levee ? 1.0 : 1.3)} humeur={humeur ?? hc} {...p} parle={parle ?? 0} />;
};
const REST_B = [8, 8, 14, 0, 4];
const MAINS: Angles4 = {brasD: REST_B as Angles4["brasD"], brasG: REST_B as Angles4["brasG"]};
type Br = Angles4["brasG"];
const mixA = (r: number[], c: number[], k: number) => r.map((v, i) => v + ((c[i] ?? 0) - v) * k) as unknown as Br;
const imp = (t: number, t0: number, f = 3.4, z = 0.38) => ressortT(t - t0, f, z);
/** Sursaut (ressort) : buste en arrière, bras qui se lèvent, tête rejetée. */
const sursaut = (t: number, t0: number, force = 1, bras = true): Angles4 => {
	const e = imp(t, t0, 4.2, 0.3) * (1 - lis(k01(t, t0 + 0.8, t0 + 1.5))) * force;
	return {taille: [-10 * e, 0, 4 * e], cou: [-8 * e, 0, 0], racine: [0, -5 * e, 0], ...(bras ? {brasD: mixA(REST_B, [28, 38, 48, 0, 0], e), brasG: mixA(REST_B, [26, 40, 52, 0, 0], e)} : {})};
};
/** Tête qui se lève vers le plafond (ligne `t0`) : cou en arrière, regard en l'air. */
const leve = (t: number, t0: number, fo = 1): Angles4 => {const e = imp(t, t0, 3.4, 0.4) * fo; return {cou: [-26 * e, 6 * e, 0], taille: [-3 * e, 0, 0]};};
/** Marche avec pose « marcher » (bras légers). */
const marche = (t: number, v = 1.1, bras: Br = REST_B as Br): Angles4 => {const a = pose("marcher", t, {vitesse: v}); return {...a, brasD: bras, brasG: bras};};

// ---------------------------------------------------------------- repères
const PAPI_T = (lampe = 1, lum = 60) => papiHiver(lampe, lum);
const PAPI_TUN = PAPI_T(1, 60), PAPI_VILLE = PAPI_T(1, 0), PAPI_OFF = PAPI_T(0, 0);
const TOIT: V3 = (() => {const a = (150 * Math.PI) / 180, x = -0.85 * 1.7, z = 0.75 * 1.7, P = MONT.pelleteuseMaire; return [P[0] + x * Math.cos(a) + z * Math.sin(a), 8.15, P[2] - x * Math.sin(a) + z * Math.cos(a)];})();
const TR = MONT.trou;                                          // trou derrière le sapin
const TU = (u: number, x = 0, y = 4.4): V3 => ptTunnel(u, x, y);  // point du passage
const TS = (u: number, x = 0): V3 => ptTunnel(u, x, 0.25);       // sol du passage
const LT = (u: number, d = 0) => repereTunnel(u).lacet + d;
/** Abscisse de papi dans le passage (u) : il marche, sûr de lui ; Léo à 2,7 derrière. */
const T_ENTREE = L(9);
const up = (t: number) => cl(0.035 + 0.0635 * (t - T_ENTREE), 0.03, 0.9);
// cavité : la boîte et ses repères (f = le long du passage vers le fond, r = vers la droite du passage)
const CAVL = TUNNEL.cavite, BOITE: V3 = [CAVL[0], CAVL[1] + TUNNEL.socle, CAVL[2]];
const R1 = repereTunnel(1);
const HD = new THREE.Vector3(R1.dir.x, 0, R1.dir.z).normalize(), RD = new THREE.Vector3(R1.droite.x, 0, R1.droite.z).normalize();
const LH = (Math.atan2(HD.x, HD.z) * 180) / Math.PI;
const cv = (f: number, r: number, y = 0): V3 => [BOITE[0] + HD.x * f + RD.x * r, BOITE[1] + y, BOITE[2] + HD.z * f + RD.z * r];
const solC = (f: number, r: number): V3 => cv(f, r, -TUNNEL.socle + 0.25);
const RYB = Math.atan2(R1.dir.x, R1.dir.z) + Math.PI;
/** Point du couvercle (toile 1700 × 1200) → lieu, à `h` au-dessus du couvercle. */
const couv = (cx: number, cy: number, h = 0): V3 => {
	const x = (cx / 1700 - 0.5) * 1.62, z = (cy / 1200 - 0.5) * 1.14, c = Math.cos(RYB), s = Math.sin(RYB);
	return [BOITE[0] + x * c + z * s, BOITE[1] + 0.9 + h, BOITE[2] - x * s + z * c];
};
/** Caméra au-dessus du couvercle : vise (cx, cy), recule de `dy` px côté lecteur, à `h` ; `a` = fin du travelling. */
const lid = (cx: number, cy: number, o: {dy?: number; h?: number; fov?: number; flou?: number; cx2?: number; cy2?: number; h2?: number} = {}): Vue => {
	const dy = o.dy ?? 800, h = o.h ?? 2.8, cx2 = o.cx2 ?? cx, cy2 = o.cy2 ?? cy, h2 = o.h2 ?? h;
	return {de: couv(cx, cy + dy, h), vers: couv(cx, cy, 0), a: couv(cx2, cy2 + dy, h2), aVers: couv(cx2, cy2, 0), fov: o.fov ?? 36, flou: o.flou ?? 2};
};
/** v4 : les deux mains sur les bords du couvercle (Léo à gauche, le maire à droite), pas l'une sur l'autre */
const PAIR = {f: 1.5, lev: 56, cou: 30, tors: 0};
const BD = (g = 1): Br => [PAIR.lev, 6, PAIR.cou, PAIR.tors, 0] as unknown as Br;
const BRAS = {brasD: [6, 8] as [number, number], brasG: [6, 8] as [number, number]};
const T_POSE = M(20, "sauté") + 0.95, T_T0 = T_POSE - Math.sqrt((2 * 12) / 30);

// ---------------------------------------------------------------- accessoires du film
/** Maquette de château (le deuxième du maire) : base, quatre tours à toit rouge, donjon, fanion. Repère de la main (−y vers les doigts). */
const Chateau: React.FC<{s?: number}> = ({s = 1}) => <group position={[0, -0.7, 0.35]} scale={s}>
	<mesh material={matUni("#e8dcc0", 0.8)} position={[0, 0.3, 0]} castShadow><boxGeometry args={[1.9, 0.6, 1.4]} /></mesh>
	{[[-0.85, -0.6], [0.85, -0.6], [-0.85, 0.6], [0.85, 0.6]].map(([x, z], i) => <group key={i} position={[x, 0, z]}>
		<mesh material={matUni("#d8ccb0", 0.8)} position={[0, 0.8, 0]} castShadow><cylinderGeometry args={[0.24, 0.26, 1.2, 10]} /></mesh>
		<mesh material={matUni("#b8302a", 0.6)} position={[0, 1.65, 0]} castShadow><coneGeometry args={[0.32, 0.5, 10]} /></mesh>
	</group>)}
	<mesh material={matUni("#e0d4b8", 0.8)} position={[0, 1.0, 0]} castShadow><boxGeometry args={[0.7, 1.0, 0.6]} /></mesh>
	<mesh material={matUni("#b8302a", 0.6)} position={[0, 1.75, 0]} castShadow><coneGeometry args={[0.5, 0.6, 4]} /></mesh>
	<mesh material={matUni("#c8202a", 0.6)} position={[0.0, 2.25, 0]}><boxGeometry args={[0.3, 0.18, 0.03]} /></mesh>
	<mesh material={matUni("#3a2a1a", 0.8)} position={[0, 2.0, 0]}><cylinderGeometry args={[0.02, 0.02, 0.6, 5]} /></mesh>
</group>;
/** Toque du boulanger. */
const Toque: React.FC = () => <group position={[0, 0.5, -0.02]}>
	<mesh material={matUni("#f6f2ea", 0.9)} position={[0, 0.2, 0]} castShadow><cylinderGeometry args={[0.52, 0.5, 0.5, 18]} /></mesh>
	<mesh material={matUni("#f6f2ea", 0.9)} position={[0, 0.55, 0]} scale={[1.05, 0.7, 1.05]} castShadow><sphereGeometry args={[0.55, 16, 10]} /></mesh>
</group>;
/** Pull XXXL de Léo : un pull immense qui descend jusqu'aux genoux, manches qui traînent (repère du buste : torse de y 0 à 2). */
const PullXXXL: React.FC = () => <group>
	<mesh material={matUni("#d7d2c4", 0.95)} position={[0, -0.2, 0]} castShadow><boxGeometry args={[3.5, 3.1, 2.0]} /></mesh>
	<mesh material={matUni("#8a2a3a", 0.9)} position={[0, 1.55, 0]}><boxGeometry args={[3.55, 0.28, 2.05]} /></mesh>
	{[-1, 1].map((k) => <mesh key={k} material={matUni("#d7d2c4", 0.95)} position={[k * 2.15, -0.9, 0.35]} rotation={[0, 0, k * -0.12]} castShadow><boxGeometry args={[1.0, 2.9, 1.1]} /></mesh>)}
</group>;
const LEO_PULL: Tenue4 = {...LEO_HIVER, extraBuste: <PullXXXL />};
const BOULANGER: Tenue4 = {...figurantHiver(41, {bonnet: false}), extraTete: <Toque />};
const MAMAN: Tenue4 = figurantHiver(8, {genre: "fille", bonnet: false});

/** Le maire sans melon (le melon s'envole pendant sa chute). */
const MAIRE_NU: Tenue4 = {...MAIRE_HIVER, extraTete: React.createElement(MoustacheGuidon, {c: "#3e2c22"})};
/** Chute du maire (pieds en avant) : hauteur au-dessus du sol de la cavité à l'instant t. */
const chuteMaire = (t: number) => {const d = t - T_T0; return d < 0 ? 60 : Math.max(0, 12 - 15 * d * d);};
const ECART: Br = [18, 72, 10, 0, 0] as unknown as Br;
/** Poussière de paillettes dorées qui tombe d'un plafond qui craque (centre `c`, hauteur `h`, rayon `r`). */
const Brillants: React.FC<{t: number; c: V3; n?: number; h?: number; r?: number}> = ({t, c, n = 54, h = 9, r = 3.6}) => {
	const mat = React.useMemo(() => new THREE.MeshBasicMaterial({color: new THREE.Color("#ffe9a8").multiplyScalar(1.6), toneMapped: false}), []);
	return <group position={c}>{Array.from({length: n}, (_, i) => {
		const ph = (i * 0.618) % 1, a = i * 2.4, rr = r * ((i * 0.37) % 1), y = h - ((t * 0.7 + ph) % 1) * h;
		return <mesh key={i} material={mat} position={[Math.cos(a) * rr, y, Math.sin(a) * rr]} rotation={[t * 3 + i, t * 2, 0]} scale={0.09 + 0.06 * (i % 3)}><boxGeometry args={[1, 1, 0.3]} /></mesh>;
	})}</group>;
};
/** Papi tête nue (avant le bonnet) : même barbe, pas de bonnet ni de lampe. */
const PAPI_NU: Tenue4 = {...papiHiver(0, 0), extraTete: React.createElement(Barbe, {c: "#f4f1ea"})};
const lacetVers = (a: V3, b: V3) => (Math.atan2(b[0] - a[0], b[2] - a[2]) * 180) / Math.PI;
/** Nuage de paillettes dorées qui jaillit d'un point (atterrissage du maire) : `age` en s depuis l'impact. */
const Paillettes: React.FC<{p: V3; age: number}> = ({p, age}) => {
	if (age < 0 || age > 1.7) return null;
	const mat = React.useMemo(() => new THREE.MeshBasicMaterial({color: new THREE.Color("#ffe58a").multiplyScalar(1.7), toneMapped: false, transparent: true}), []);
	mat.opacity = Math.max(0, 1 - age / 1.7);
	const sz = 0.16 * (1 - age / 2.2);
	return <group position={p}>{Array.from({length: 54}, (_, i) => {
		const a = i * 2.39996, v = 2.0 + (i % 7) * 0.55, up = 2.2 + (i % 5) * 0.9, r = v * age * (1 - 0.25 * age);
		return <mesh key={i} material={mat} position={[Math.cos(a) * r, 0.25 + Math.max(0, up * age - 3.2 * age * age), Math.sin(a) * r]} rotation={[age * 6 + i, age * 5, 0]} scale={sz}><boxGeometry args={[1, 1, 0.3]} /></mesh>;
	})}</group>;
};
// ---------------------------------------------------------------- types de plan
type Ctx = {t: number; d: number; k: number; dur: number};
type Plan = {
	n: string; t: number; vue: Vue; lum?: keyof typeof ECL_MONT; lieu?: Partial<PropsMontagne> | ((c: Ctx) => Partial<PropsMontagne>);
	sujet?: V3 | null; rayon?: number; ecl?: Partial<Eclairage4Props>; jeu: (c: Ctx) => React.ReactNode;
	kf?: (k: number) => number; st?: number; chocs?: number[];
};
const FACE_CAV = {c: "#ffe2b0", i: 3.2, az: 0, el: 8};
const FACE_TUN = {c: "#ffd8b0", i: 2.6, az: 0, el: 6};
const ECL_GP: Partial<Eclairage4Props> = {face: FACE_CAV};
const tienGom = <PaquetSeul p={[0.55, -0.55, 0.35]} w={1.3} h={0.9} d={1.0} graine={5} />;
const tient = (g: number) => <PaquetSeul p={[0.55, -0.55, 0.35]} w={1.3} h={0.9} d={1.0} graine={g} />;
const PORTE = {brasD: [62, -14, 38] as Br, brasG: [62, -14, 38] as Br};
/** Les deux, de profil autour de la boîte : Léo à gauche de l'image côté passage, le maire en face. */
const LEO_C = (r = 0): V3 => solC(-2.2, r), MAIRE_C = (r = 0): V3 => solC(2.2, r);
const LP = solC(-2.2, 0.3), PP = solC(-2.6, -2.1);
const T_CHUTE = M(20, "sauté");
/** Léo et papi autour de la boîte, de face, éclairés par elle (contrechamp « ils lisent, ils réagissent »). */
const VUE_DUO: Vue = {de: cv(4.9, -0.7, 2.7), vers: cv(-2.4, -0.7, 2.4), a: cv(4.1, -0.7, 2.7), aVers: cv(-2.4, -0.7, 2.4), fov: 52, flou: 3};
const Duo: React.FC<{t: number; leo?: Ex; papi?: Ex; choc?: number}> = ({t, leo = "surpris", papi = "surpris", choc: c}) => <>
	<Ac nom="Leo" t={t} {...LEO_HIVER} pos={LP} lacet={LH} a={{...MAINS, ...(c !== undefined ? sursaut(t, c, 0.8, false) : {})}} expr={leo} regard={[0, -0.3]} />
	<Ac nom="Papi" t={t} {...PAPI_TUN} pos={PP} lacet={LH} a={{...MAINS, ...(c !== undefined ? sursaut(t, c + 0.05, 0.6, false) : {})}} expr={papi} regard={[0, -0.3]} />
</>;
const jeuDuo = (leo?: Ex, papi?: Ex, c?: () => number) => ({t}: Ctx) => <Duo t={t} leo={leo} papi={papi} choc={c ? c() : undefined} />;
const ouv = (t: number) => lis(k01(t, M(19, "plafond") - 0.45, M(19, "ouvert") + 0.1));
/** Lumière d'appoint dans le passage (le tunnel est noir : seule la lampe de papi ne suffit pas à lire un plan). */
const SRC = (u: number, x = 0, y = 4.4, i = 22): Eclairage4Props["source"] => ({p: add(TU(u, x, y), MONT.O), c: "#ffd8a8", i, portee: 16});
const TUN = {hemi: ["#ffb070", "#3a2010", 0.55], face: FACE_TUN, etal: {expo: 1.3}} as unknown as Partial<Eclairage4Props>;
/** Caméra qui recule devant les deux marcheurs (même vitesse qu'eux : 0,0635 u/s) : `ahead` en u devant papi, x et y dans le passage. */
const trk = (u0: number, dur: number, ahead: number, x: number, y: number, o: {fov?: number; vx?: number; vy?: number} = {}): Vue => {
	const u1 = u0 + 0.0635 * dur, vx = o.vx ?? 0, vy = o.vy ?? 4.3;
	return {de: TU(u0 + ahead, x, y), vers: TU(u0, vx, vy), a: TU(u1 + ahead, x, y), aVers: TU(u1, vx, vy), fov: o.fov ?? 44, flou: 2};
};
/** Papi et Léo qui marchent côte à côte dans le passage (papi sûr de lui, Léo un peu derrière, regards vers le plafond). */
const Pair: React.FC<{t: number; leo?: Ex; papi?: Ex}> = ({t, leo = "surpris", papi = "determine"}) => <>
	<Ac nom="Papi" t={t} {...PAPI_TUN} pos={TS(up(t), -1.0)} lacet={LT(up(t), 4)} a={marche(t, 1.15, [10, 8, 24, 0, 0])} parties={VIF.marche} expr={papi} />
	<Ac nom="Leo" t={t} {...LEO_HIVER} pos={TS(up(t) - 0.005, 1.1)} lacet={LT(up(t), -6)} a={marche(t + 0.4, 1.15)} parties={VIF.marche} expr={leo} regard={[0.2, 0.3]} />
</>;

// ---------------------------------------------------------------- les plans
const PLANS: Plan[] = [
	// ======================================== ligne 0 : la ville, la montagne qui grossit
	{n: "0a", t: 0, vue: {de: [-34, 118, 340], vers: [-14, 34, 0], a: [-22, 62, 262], aVers: [-14, 36, 0], fov: 46}, sujet: null, jeu: () => null},
	{n: "0b", t: M(0, "Et") - 0.1, vue: {de: [88, 26, 196], vers: [0, 40, 10], a: [60, 34, 150], aVers: [0, 44, 10], fov: 52}, sujet: null, jeu: () => null},
	// ======================================== ligne 1 : un par jour
	{n: "1a", t: L(1), vue: {de: [-6, 5.0, 106], vers: [-19, 3.6, 84], a: [-9, 4.6, 98], aVers: [-18, 3.8, 82], fov: 42, flou: 2}, lum: "jourProche", sujet: [-17, 4.6, 92], rayon: 4,
		jeu: ({t}) => <>{[0, 1, 2, 3, 4, 5].map((i) => <Ac key={i} nom={"F" + i} t={t} {...figurantHiver(i * 5 + 2, {genre: i % 2 ? "fille" : "garcon"})} pos={[-21 + (i % 2) * 2.2, 0, 72 + i * 4.3 + 1.6 * (t - L(1))]} lacet={25 - (i % 3) * 8}
			a={{...marche(t + i, 0.9, PORTE.brasD)}} parties={VIF.marche} expr={i % 3 ? "sourire" : "neutre"} objetD={tient(i + 1)} />)}</>},
	{n: "1b", t: M(1, "un") - 0.1, vue: gros([-17.5, 4.6, 94], 12, 9.0, {fov: 34, flou: 3, dy: 0.2, pas: 1.4, tourne: -10}), lum: "jourProche", lieu: {autres: false}, sujet: [-17.5, 4.7, 94], rayon: 2.8,
		jeu: ({t}) => <Ac nom="F7" t={t} {...figurantHiver(77, {genre: "fille", bonnet: true})} pos={[-17.5, 0, 94]} lacet={12} a={{brasD: [28 + 6 * sin(t * 6), -8, 76], brasG: [28, -10, 76], cou: [4, 0, 0]}} expr="joie" objetD={tient(9)} /> },
	// ======================================== ligne 2 : four en or, château, 47e plancha
	{n: "2a", t: L(2), vue: {de: add(FOUR.O, [-5.5, 6.4, 12.5]), vers: add(FOUR.O, [3.0, 3.4, -1.5]), a: add(FOUR.O, [-3.8, 6.0, 10.2]), aVers: add(FOUR.O, [3.0, 3.8, -1.5]), fov: 50, flou: 1}, lum: "interieur", lieu: {zone: "four"}, sujet: add(FOUR.O, [1.8, 4.4, 3.0]), rayon: 4,
		jeu: ({t}) => <Ac nom="Bou" t={t} {...BOULANGER} pos={add(FOUR.O, [1.8, 0, 3.0])} lacet={-38} a={{brasD: [105 + 6 * sin(t * 4), 20, 40], brasG: [40, 20, 70, 0, 0]}} expr="joie" /> },
	{n: "2b", t: M(2, "Le", 0, 1) - 0.1, vue: gros([8.6, 4.8, 113], 18, 10.5, {fov: 38, flou: 3, dy: -0.4, pas: 1.3, tourne: -10}), lum: "jourProche", sujet: [8.6, 4.8, 113], rayon: 3,
		jeu: ({t}) => <><PaquetSeul p={[8.6, 0, 112.5]} w={2.2} h={1.2} d={1.8} graine={3} />
			<Ac nom="Maire" t={t} {...MAIRE_HIVER} pos={[8.6, 0, 113.4]} lacet={18} a={{brasG: [112 + 5 * sin(t * 5), 26, 50, 0, 0], brasD: [30, 12, 40], cou: [3, 0, 0]}} objetG={<Chateau s={1.0} />} expr="joie" regard={[0.1, 0.2]} /></> },
	{n: "2c", t: M(2, "Maman") - 0.1, vue: {de: add(CUISINE.O, [1.5, 6.6, 9.2]), vers: add(CUISINE.O, [-0.5, 2.6, -2.5]), a: add(CUISINE.O, [3.2, 6.4, 8.6]), aVers: add(CUISINE.O, [-0.5, 3.4, -2.5]), fov: 62}, lum: "interieur", lieu: {zone: "cuisine"}, sujet: add(CUISINE.O, [1.0, 4.5, 3.4]), rayon: 3,
		jeu: ({t}) => <Ac nom="Maman" t={t} {...MAMAN} pos={add(CUISINE.O, [1.0, 0, 3.4])} lacet={-15} a={{brasD: [48 + 10 * sin(t * 5), 10, 60], brasG: [50, 10, 60]}} objetD={tient(14)} expr="sourire" /> },
	// ======================================== ligne 3 : le cadeau spécial, tout au fond
	{n: "3a", t: L(3), vue: {de: [38, 2.5, 126], vers: [-6, 15, 60], a: [18, 5, 128], aVers: [-3, 20, 58], fov: 58}, lieu: ({t}) => ({fuite: 0.75 + 0.25 * lis(k01(t, L(3), M(3, "cadeau") + 0.4)), sapin: false}), sujet: null, jeu: () => null},
	{n: "3b", t: M(3, "Celui") - 0.1, vue: {de: [14, 6, 130], vers: [-2, 22, 56], a: [-22, 16, 132], aVers: [0, 33, 52], fov: 58}, lieu: {fuite: 1, sapin: false}, sujet: null, jeu: () => null},
	// ======================================== ligne 4 : Léo, les gommes, le pull, Kevin
	{n: "4a", t: L(4), vue: {de: add(CHAMBRE.O, [4.0, 6.8, 14.5]), vers: add(CHAMBRE.O, [-1.6, 3.6, 2.0]), a: add(CHAMBRE.O, [2.6, 6.2, 12.6]), aVers: add(CHAMBRE.O, [-1.6, 4.4, 2.0]), fov: 48}, lum: "interieur", lieu: {zone: "chambre"}, sujet: add(CHAMBRE.O, [-1.6, 6.0, 2.2]), rayon: 3,
		jeu: ({t}) => <Ac nom="Leo" t={t} {...LEO_HIVER} pos={add(CHAMBRE.O, [-1.6, 1.4, 2.2])} lacet={15} a={{brasD: [30, 60, 20], brasG: [30, 60, 20], cou: [0, 0, 0]}} expr="sourire" /> },
	{n: "4b", t: M(4, "Trois") - 0.1, vue: {de: add(CHAMBRE.O, [6.0, 3.6, 7.0]), vers: add(CHAMBRE.O, [3.0, 1.2, 1.0]), a: add(CHAMBRE.O, [5.0, 2.8, 5.4]), aVers: add(CHAMBRE.O, [3.0, 1.6, 1.0]), fov: 56}, lum: "interieur", lieu: {zone: "chambre"}, sujet: null, jeu: () => null},
	{n: "4c", t: M(4, "Un") - 0.1, vue: gros(add(CHAMBRE.O, [-2, 4.4, 3]), 10, 14.0, {fov: 42, flou: 3, dy: 0.0, pas: 1.4, tourne: -8}), lum: "interieur", lieu: {zone: "chambre"}, sujet: add(CHAMBRE.O, [-2, 4.6, 3]), rayon: 3.4,
		jeu: ({t}) => <Ac nom="Leo" t={t} {...LEO_PULL} pos={add(CHAMBRE.O, [-2, 1.4, 3])} lacet={10} a={{brasD: [8, 8, 14], brasG: [8, 8, 14], taille: [0, 0, 5 * sin(t * 2)]}} expr={[[0, "gene"], [M(4, "XL"), "sourire"]]} />},
	{n: "4d", t: M(4, "Et") - 0.1, vue: {de: add(CHAMBRE.O, [-3.6, 3.9, 0.4]), vers: add(CHAMBRE.O, [-6.4, 2.8, -5.0]), a: add(CHAMBRE.O, [-4.4, 3.6, -1.2]), aVers: add(CHAMBRE.O, [-6.4, 2.9, -5.0]), fov: 38, flou: 3}, lum: "interieur", lieu: {zone: "chambre"}, sujet: add(CHAMBRE.O, [-6.5, 2.8, -5]), jeu: () => null},
	{n: "4e", t: M(4, "Je") - 0.15, vue: gros(add(CHAMBRE.O, [-1.5, 5.9, 2.2]), 10, 9.5, {fov: 34, flou: 3, dy: -0.6, pas: 1.3, tourne: -8}), lum: "interieur", lieu: {zone: "chambre"}, sujet: add(CHAMBRE.O, [-1.5, 5.9, 2.2]), rayon: 2.8,
		jeu: ({t}) => <Ac nom="Leo" t={t} {...LEO_HIVER} pos={add(CHAMBRE.O, [-1.5, 1.4, 2.2])} lacet={10} a={{brasG: [8, 8, 14], brasD: [62, -16, 98, 0, 0], taille: [0, 0, 3 * sin(t * 2)]}} objetD={<Kevin p={[0, -1.3, 0.5]} s={0.3} ry={0} />} expr={[[0, "sourire"], [M(4, "Kevin"), "joie"]]} /> },
	// ======================================== ligne 5 : la boulangerie avalée, notre maison
	{n: "5a", t: L(5), vue: {de: [138, 19, 4], vers: [74, 24, -14], a: [118, 21, -2], aVers: [74, 25, -14], fov: 50}, sujet: null, jeu: () => null},
	{n: "5b", t: M(5, "Le") - 0.05, vue: {de: [-58, 10, 40], vers: [-90, 6, 17], a: [-66, 9, 34], aVers: [-90, 7, 17], fov: 46}, sujet: null, jeu: () => null},
	{n: "5c", t: M(5, "notre") - 0.1, vue: gros([-82, 4.6, 36], 150, 9.0, {fov: 34, flou: 3, dy: -0.3, pas: 1.3, tourne: 8}), lum: "jourProche", sujet: [-82, 4.7, 36], rayon: 2.8,
		jeu: ({t}) => <Ac nom="Leo" t={t} {...LEO_HIVER} pos={[-82, 0, 36]} lacet={150} a={{...MAINS, ...sursaut(t, M(5, "maison") - 0.15, 0.9, false)}} expr={[[0, "gene"], [M(5, "maison"), "peur"]]} regard={[0.5, 0]} /> },
	// ======================================== ligne 6 : le maire et ses douze pelleteuses
	{n: "6a", t: L(6), vue: {de: [-36.5, 11.5, 79.5], vers: [-28, 11, 52], a: [-34.5, 11.2, 74], aVers: add(TOIT, [0, 4.4, 0]), fov: 46, flou: 1.5}, lum: "jourProche", lieu: {autres: false}, sujet: add(TOIT, [0, 4.6, 0]), rayon: 3.5,
		jeu: ({t}) => <Ac nom="Maire" t={t} {...MAIRE_CASQUE} pos={TOIT} lacet={-18} a={{brasD: [150 + 6 * sin(t * 5), 20, 20], brasG: [10, 10]}} expr={[[0, "determine"], [M(6, "panique"), "sourire"]]} /> },
	{n: "6b", t: M(6, "Et") - 0.1, vue: {de: [-4, 16, 124], vers: [-34, 10, 56], a: [-12, 18, 116], aVers: [-30, 10, 52], fov: 60}, lum: "jour", sujet: null, jeu: () => null},
	{n: "6c", t: M(6, "Pour") - 0.1, vue: {de: add(TOIT, [5.8, 2.6, 7.2]), vers: add(TOIT, [0, 4.5, 0]), a: add(TOIT, [4.6, 3.2, 6.0]), aVers: add(TOIT, [0, 4.7, 0]), fov: 36, flou: 2}, lum: "jourProche", lieu: {autres: false}, sujet: add(TOIT, [0, 4.6, 0]), rayon: 3,
		jeu: ({t}) => <Ac nom="Maire" t={t} {...MAIRE_CASQUE} pos={TOIT} lacet={20} a={{brasG: [10, 10], brasD: [18, 14, 20]}} expr={[[0, "determine"], [M(6, "monde"), "mepris"]]} regard={[-0.3, 0.1]} /> },
	// ======================================== ligne 7 : papi met son bonnet, prend sa lampe (dans la neige, devant la maison)
	{n: "7a", t: L(7), vue: gros([-80, 4.6, 40], 150, 10.6, {fov: 34, flou: 3, dy: -0.1, pas: 1.2, tourne: 8}), lum: "jourProche", sujet: [-80, 4.7, 40], rayon: 3,
		jeu: ({t}) => {const tb = M(7, "bonnet"), e = imp(t, tb - 0.25, 3.6, 0.4) * (1 - lis(k01(t, tb + 0.45, tb + 0.85)));
			return <Ac nom="Papi" t={t} {...(t < tb + 0.12 ? PAPI_NU : PAPI_OFF)} pos={[-80, 0, 40]} lacet={150} a={{brasD: mixA(REST_B, [100, 10, 112, 0, 0], e), brasG: [8, 8], taille: [3 * e, 0, 0]}} expr="determine" />;}},
	{n: "7b", t: M(7, "Il") - 0.15, vue: gros([-80, 4.6, 40], 162, 8.8, {fov: 32, flou: 3, dy: -0.1, pas: 1.2, tourne: -8}), lum: "jourProche", sujet: [-80, 4.7, 40], rayon: 2.8,
		jeu: ({t}) => {const tl = M(7, "lampe"), e = imp(t, tl - 0.3, 3.6, 0.4) * (1 - lis(k01(t, tl + 0.3, tl + 0.7)));
			return <Ac nom="Papi" t={t} {...(t > tl + 0.1 ? PAPI_VILLE : PAPI_OFF)} pos={[-80, 0, 40]} lacet={150} a={{brasD: mixA(REST_B, [98, 8, 112, 0, 0], e), brasG: [8, 8]}} expr="determine" />;}},
	{n: "7c", t: M(7, "Et") - 0.1, vue: gros([-80, 4.6, 40], 140, 10.8, {fov: 34, flou: 3, dy: -0.1, pas: 1.6, tourne: 10}), lum: "jourProche", sujet: [-80, 4.7, 40], rayon: 3,
		jeu: ({t}) => {const ts = M(7, "Suis-moi"), e = imp(t, ts - 0.4, 3.4, 0.4) * (1 - lis(k01(t, ts + 0.5, ts + 0.9)));
			return <Ac nom="Papi" t={t} {...PAPI_VILLE} pos={[-80, 0, 40]} lacet={150} a={{brasD: [8, 8], brasG: mixA(REST_B, [70 + 16 * sin(t * 9), 14, 70, 0, 0], e), cou: [7 * Math.max(0, sin((t - ts + 0.3) * 9)) * (t > ts - 0.3 && t < ts + 0.6 ? 1 : 0), 0, 0]}} expr="determine" />;}},
	// ======================================== ligne 8 : le passage derrière le sapin
	{n: "8a", t: L(8), vue: {de: [-14.5, 4.6, 95], vers: [-17, 4.7, 107], a: [-14.5, 4.6, 98], aVers: [-17, 4.7, 105], fov: 44, flou: 1}, lum: "jourProche", sujet: [-17, 4.6, 106], rayon: 5,
		jeu: ({t}) => <><Ac nom="Papi" t={t} {...PAPI_VILLE} pos={[-16.2, 0, 113 - 6.0 * (t - L(8))]} lacet={185} a={marche(t, 1.15, [10, 8, 24, 0, 0])} parties={VIF.marche} expr="determine" />
			<Ac nom="Leo" t={t} {...LEO_HIVER} pos={[-19.4, 0, 116 - 6.0 * (t - L(8))]} lacet={178} a={marche(t + 0.3, 1.15)} parties={VIF.marche} expr="neutre" /></>},
	{n: "8b", t: M(8, "Un") - 0.1, vue: {de: [-7.5, 4.4, 87], vers: [0, 3.6, 70.5], a: [-5.4, 4.2, 82], aVers: [0, 3.6, 70.5], fov: 46, flou: 1}, lum: "jourProche", sujet: null, jeu: () => null},
	{n: "8c", t: M(8, "derrière") - 0.05, vue: {de: [-3.5, 3, 73], vers: [0, 14, 94], a: [-3, 3.4, 75], aVers: [0, 18, 94], fov: 58}, lum: "jourProche", sujet: null, jeu: () => null},
	{n: "8d", t: M(8, "Comme") - 0.12, vue: {de: [5.2, 4.6, 84], vers: [-3.4, 4.0, 73.2], a: [4.2, 4.4, 80], aVers: [-3.4, 4.0, 73.2], fov: 38, flou: 2}, lum: "jourProche", lieu: ({t}) => ({passage: lis(k01(t, M(8, "Comme") + 0.05, M(8, "pris") + 0.1))}), sujet: [-3.6, 4.4, 73.6], rayon: 3.2,
		jeu: ({t}) => {const e = lis(k01(t, M(8, "Comme") + 0.0, M(8, "pris") + 0.05)); const g = [0.25 + 0.75 * sin(e * 6.0), 0];
			return <Ac nom="Papi" t={t} {...PAPI_VILLE} pos={[-3.8, 0, 73.6]} lacet={35} a={{brasG: [60 + 30 * e, 20 * e, 28 - 10 * e, 0, 0], brasD: [10, 8], taille: [6 * e, 0, 0]}} expr="determine" />;}},
	{n: "8e", t: M(8, "déjà") - 0.1, vue: gros([1.8, 4.6, 77.5], 205, 8.6, {fov: 32, flou: 3, dy: -0.2, pas: 1.2, tourne: 10}), lum: "jourProche", lieu: {passage: 1}, sujet: [1.8, 4.7, 77.5], rayon: 2.8,
		jeu: ({t}) => <Ac nom="Leo" t={t} {...LEO_HIVER} pos={[1.8, 0, 77.5]} lacet={205} a={{...MAINS, ...sursaut(t, M(8, "déjà") - 0.1, 0.8, false)}} expr="surpris" regard={[0.7, 0]} /> },
];
PLANS.push(
	// ======================================== ligne 9 : dedans, il fait chaud
	{n: "9a", t: L(9), vue: trk(up(L(9)), M(9, "faisait") - 0.05 - L(9), 0.125, 0, 3.8, {fov: 46, vy: 4.3}), lum: "tunnel", lieu: {zone: "tunnel"}, ecl: {...TUN, source: SRC(0.09, 0, 4.4, 18)}, sujet: TU(0.07, 0, 4.4), rayon: 4, kf: lineaire,
		jeu: ({t}) => <Pair t={t} /> },
	{n: "9b", t: M(9, "faisait") - 0.05, vue: trk(up(M(9, "faisait") - 0.05), M(9, "Ça") - 0.1 - M(9, "faisait") + 0.05, 0.105, 0.4, 4.3, {fov: 32, vx: 1.1, vy: 4.6}), lum: "tunnel", lieu: {zone: "tunnel"}, ecl: {...TUN, source: SRC(0.12, 0.6, 4.4, 16)}, sujet: TU(0.11, 1.1, 4.6), rayon: 3, kf: lineaire,
		jeu: ({t}) => <Pair t={t} leo="surpris" /> },
	{n: "9c", t: M(9, "Ça") - 0.1, vue: trk(up(M(9, "Ça") - 0.1), M(9, "cadeau") - M(9, "Ça"), 0.105, 0.4, 4.3, {fov: 32, vx: 1.1, vy: 4.6}), lum: "tunnel", lieu: {zone: "tunnel"}, ecl: {...TUN, source: SRC(0.16, 0.6, 4.4, 16)}, sujet: TU(0.15, 1.1, 4.6), rayon: 3, kf: lineaire,
		jeu: ({t}) => <Pair t={t} leo="joie" /> },
	{n: "9d", t: M(9, "cadeau") - 0.1, vue: trk(up(M(9, "cadeau") - 0.1), L(10) - M(9, "cadeau") + 0.1, 0.105, -0.5, 4.3, {fov: 32, vx: -1.0, vy: 4.6}), lum: "tunnel", lieu: {zone: "tunnel"}, ecl: {...TUN, source: SRC(0.2, -0.6, 4.4, 14)}, sujet: TU(0.19, -1.0, 4.6), rayon: 3, kf: lineaire,
		jeu: ({t}) => <Pair t={t} leo="sourire" papi="sourire" /> },
	// ======================================== ligne 10 : de plus en plus vieux
	{n: "10a", t: L(10), vue: trk(up(L(10)), M(10, "Mille") - 0.12 - L(10), 0.125, 0.2, 3.9, {fov: 46}), lum: "tunnel", lieu: {zone: "tunnel"}, ecl: {...TUN, source: SRC(0.3, 0, 4.4, 18)}, sujet: TU(0.28, 0, 4.4), rayon: 4, kf: lineaire,
		jeu: ({t}) => <Pair t={t} /> },
	{n: "10b", t: M(10, "Mille") - 0.12, vue: {de: TU(0.19, -0.6, 4.4), vers: TU(0.25, 2.4, 4.3), a: TU(0.22, -0.4, 4.4), aVers: TU(0.25, 2.4, 4.3), fov: 40, flou: 3}, lum: "tunnel", lieu: {zone: "tunnel"}, ecl: {...TUN, source: SRC(0.22, 0, 4.6, 30)}, st: 1560, sujet: null, jeu: () => null},
	{n: "10c", t: M(10, "Mille", 0, 1) - 0.12, vue: {de: TU(0.425, -0.6, 4.4), vers: TU(0.45, 2.4, 4.3), a: TU(0.435, -0.4, 4.4), aVers: TU(0.45, 2.4, 4.3), fov: 40, flou: 3}, lum: "tunnel", lieu: {zone: "tunnel"}, ecl: {...TUN, source: SRC(0.42, 0, 4.6, 30)}, st: 1560, sujet: null, jeu: () => null},
	{n: "10d", t: M(10, "Mille", 0, 2) - 0.12, vue: {de: TU(0.625, -0.6, 4.4), vers: TU(0.65, 2.4, 4.3), a: TU(0.635, -0.4, 4.4), aVers: TU(0.65, 2.4, 4.3), fov: 40, flou: 3}, lum: "tunnel", lieu: {zone: "tunnel"}, ecl: {...TUN, source: SRC(0.62, 0, 4.6, 30)}, st: 1560, sujet: null, jeu: () => null},
	// ======================================== ligne 11 : le plafond tremble, les pelleteuses
	{n: "11a", t: L(11), vue: {de: TU(0.735, 0.6, 3.0), vers: TU(0.64, 0, 6.5), a: TU(0.73, 0.4, 3.2), aVers: TU(0.65, 0, 6.2), fov: 58, flou: 0}, lum: "tunnel", lieu: ({t}) => ({zone: "tunnel", tremble: lis(k01(t, L(11), L(11) + 1.0))}), ecl: {...TUN, source: SRC(0.66, 0, 2.6, 28)}, sujet: TU(0.665, 0, 4.6), rayon: 3,
		jeu: ({t}) => <><Ac nom="Papi" t={t} {...PAPI_TUN} pos={TS(0.665, 0.4)} lacet={LT(0.665, 15)} a={{...BRAS, ...leve(t, L(11))}} expr="peur" />
			<Ac nom="Leo" t={t} {...LEO_HIVER} pos={TS(0.645, -0.9)} lacet={LT(0.645, -10)} a={{...BRAS, ...leve(t, L(11) + 0.1)}} expr="peur" /></>},
	{n: "11b", t: M(11, "entendait") - 0.1, vue: gros(TU(0.645, -0.9, 4.6), 0, 7.6, {fov: 32, flou: 3, dy: -0.4, pas: 0.8, tourne: 0}), lum: "tunnel", lieu: {zone: "tunnel", tremble: 1}, ecl: {face: FACE_TUN}, sujet: TU(0.645, -0.9, 4.7), rayon: 2.6,
		jeu: ({t}) => <Ac nom="Leo" t={t} {...LEO_HIVER} pos={TS(0.645, -0.9)} lacet={LT(0.645, 180)} a={{...MAINS, cou: [-14, 0, 0], ...sursaut(t, M(11, "entendait"), 0.5, false)}} expr="peur" regard={[0, 0.9]} /> },
	{n: "11c", t: M(11, "pelleteuses") - 0.08, vue: {de: TU(0.62, 0.2, 2.0), vers: TU(0.64, 0, 7.5), a: TU(0.62, 0.2, 2.2), aVers: TU(0.65, 0, 7.5), fov: 62, flou: 0}, lum: "tunnel", lieu: {zone: "tunnel", tremble: 1}, ecl: {...TUN, source: SRC(0.635, 0, 3.0, 40)}, sujet: null, jeu: () => null},
	{n: "11d", t: M(11, "De") - 0.05, vue: {de: TU(0.775, 0.4, 4.5), vers: TU(0.665, 0.4, 4.7), a: TU(0.765, 0.4, 4.5), aVers: TU(0.665, 0.4, 4.8), fov: 30, flou: 3}, lum: "tunnel", lieu: {zone: "tunnel", tremble: 0}, ecl: {...TUN, source: SRC(0.7, 0.4, 4.6, 26)}, sujet: TU(0.665, 0.4, 4.7), rayon: 2.6,
		jeu: ({t}) => <Ac nom="Papi" t={t} {...PAPI_TUN} pos={TS(0.665, 0.4)} lacet={LT(0.665, 4)} a={{...MAINS, cou: [-12, 0, 0]}} expr="peur" regard={[0, 0.8]} /> },
	// ======================================== ligne 12 : une petite boîte brillait
	{n: "12a", t: L(12), vue: {de: TU(0.985, 0.4, 3.6), vers: add(BOITE, [0, 0.6, 0]), a: TU(0.99, 0.3, 3.5), aVers: add(BOITE, [0, 0.7, 0]), fov: 48, flou: 2}, lum: "cavite", lieu: {zone: "tunnel"}, sujet: add(BOITE, [0, 0.6, 0]), jeu: () => null},
	{n: "12b", t: M(12, "petite") - 0.05, vue: {de: cv(-6.4, 0.6, 2.8), vers: cv(0, 0, 0.8), a: cv(-4.6, 0.4, 2.4), aVers: cv(0, 0, 0.9), fov: 40, flou: 2}, lum: "cavite", lieu: {zone: "tunnel"}, sujet: cv(0, 0, 0.8), jeu: () => null},
	{n: "12c", t: M(12, "brillait") - 0.05, vue: {de: cv(4.8, 0.6, 2.4), vers: add(LP, [0, 4.6, 0]), a: cv(4.0, 0.5, 2.4), aVers: add(LP, [0, 4.6, 0]), fov: 32, flou: 3}, lum: "cavite", lieu: {zone: "tunnel"}, ecl: ECL_GP, sujet: add(LP, [0, 4.6, 0]), rayon: 2.6,
		jeu: ({t}) => <Ac nom="Leo" t={t} {...LEO_HIVER} pos={LP} lacet={LH} a={{...MAINS, cou: [3, 0, 0]}} expr="surpris" regard={[0, -0.3]} /> },
	{n: "12d", t: M(12, "brillait") + 0.7, vue: {de: cv(4.8, -1.4, 2.4), vers: add(PP, [0, 4.6, 0]), a: cv(4.0, -1.3, 2.4), aVers: add(PP, [0, 4.6, 0]), fov: 32, flou: 3}, lum: "cavite", lieu: {zone: "tunnel"}, ecl: ECL_GP, sujet: add(PP, [0, 4.6, 0]), rayon: 2.6,
		jeu: ({t}) => <Ac nom="Papi" t={t} {...PAPI_TUN} pos={PP} lacet={LH} a={{...MAINS, cou: [3, 0, 0]}} expr="surpris" regard={[0, -0.3]} /> },
	// ======================================== lignes 13-15 : la liste des vœux (une ligne entière par plan, ≤ 1,2 s, contrechamps de Léo et papi)
	{n: "13a", t: L(13), vue: lid(850, 640, {dy: 400, h: 4.7, cy2: 620, h2: 4.4, fov: 38}), lum: "cavite", lieu: {zone: "tunnel"}, st: 1640, sujet: couv(850, 600), jeu: () => null},
	{n: "13r", t: M(13, "Tous") - 0.1, vue: VUE_DUO, lum: "cavite", lieu: {zone: "tunnel"}, ecl: ECL_GP, sujet: cv(-2.4, -0.9, 2.4), rayon: 3.4, jeu: jeuDuo("surpris", "surpris")},
	{n: "14a", t: L(14) - 0.05, vue: lid(550, 448, {dy: 330, h: 3.1, cx2: 570, h2: 2.95, fov: 36}), lum: "cavite", lieu: {zone: "tunnel"}, st: 1640, sujet: couv(540, 448), jeu: () => null},
	{n: "14r", t: M(14, "Plus") + 0.07, vue: VUE_DUO, lum: "cavite", lieu: {zone: "tunnel"}, ecl: ECL_GP, sujet: cv(-2.4, -0.9, 2.4), rayon: 3.4, jeu: jeuDuo("gene", "triste")},
	{n: "14b", t: M(14, "Mille", 0, 1) - 0.05, vue: lid(550, 656, {dy: 330, h: 3.1, cx2: 570, h2: 2.95, fov: 36}), lum: "cavite", lieu: {zone: "tunnel"}, st: 1640, sujet: couv(540, 656), jeu: () => null},
	{n: "14d", t: M(14, "Encore") - 0.08, vue: VUE_DUO, lum: "cavite", lieu: {zone: "tunnel"}, ecl: ECL_GP, sujet: cv(-2.4, -0.9, 2.4), rayon: 3.4, jeu: jeuDuo("determine", "triste")},
	{n: "15a", t: L(15) - 0.05, vue: lid(620, 864, {dy: 330, h: 3.3, cx2: 650, h2: 3.15, fov: 36}), lum: "cavite", lieu: {zone: "tunnel"}, st: 1640, sujet: couv(760, 864), jeu: () => null},
	{n: "15b", t: M(15, "signé") - 0.1, vue: lid(1420, 880, {dy: 500, h: 2.1, cx2: 1440, h2: 1.9, fov: 34}), lum: "cavite", lieu: {zone: "tunnel"}, st: 1640, sujet: couv(1420, 880), jeu: () => null},
	{n: "15c", t: M(15, "Une") - 0.1, vue: VUE_DUO, lum: "cavite", lieu: {zone: "tunnel"}, ecl: ECL_GP, sujet: cv(-2.4, -0.9, 2.4), rayon: 3.4, jeu: ({t}) => <Duo t={t} leo={[[0, "surpris"], [M(15, "infinité"), "choque"]]} papi={[[0, "surpris"], [M(15, "infinité"), "peur"]]} choc={M(15, "infinité") - 0.05} />},
	// ======================================== ligne 16 : la montagne, c'était nous
	{n: "16a", t: L(16), vue: {de: [-26, 1.6, 116], vers: [-2, 64, 0], a: [-22, 1.6, 104], aVers: [-2, 60, 0], fov: 62}, sujet: null, jeu: () => null},
	{n: "16b", t: M(16, "Chaque") - 0.08, vue: {de: [-31, 4.4, 84], vers: [-21, 4.2, 82], a: [-30, 4.2, 88], aVers: [-21, 4.4, 88], fov: 46, flou: 2}, lum: "jourProche", sujet: [-20, 4.6, 86], rayon: 4,
		jeu: ({t}) => <>{[0, 1, 2, 3, 4, 5].map((i) => <Ac key={i} nom={"F" + i} t={t} {...figurantHiver(i * 5 + 2, {genre: i % 2 ? "fille" : "garcon"})} pos={[-21 + (i % 2) * 2.2, 0, 70 + i * 4.3 + 1.6 * (t - L(16))]} lacet={12 - (i % 3) * 6}
			a={{...marche(t + i, 0.9, PORTE.brasD)}} parties={VIF.marche} expr="neutre" objetD={tient(i + 1)} />)}</>},
	// ======================================== ligne 17 : le tout premier vœu, l'étoile, papi
	{n: "17a", t: L(17), vue: lid(850, 640, {dy: 400, h: 4.7, cy2: 620, h2: 4.4, fov: 38}), lum: "cavite", lieu: {zone: "tunnel"}, st: 1640, sujet: couv(850, 600), jeu: () => null},
	{n: "17r", t: L(17) + 0.95, vue: VUE_DUO, lum: "cavite", lieu: {zone: "tunnel"}, ecl: ECL_GP, sujet: cv(-2.4, -0.9, 2.4), rayon: 3.4, jeu: jeuDuo("surpris", "determine")},
	{n: "17b", t: M(17, "Mille") - 0.1, vue: lid(630, 240, {dy: 330, h: 3.5, cx2: 640, h2: 3.35, fov: 36}), lum: "cavite", lieu: {zone: "tunnel"}, st: 1640, sujet: couv(610, 240), jeu: () => null},
	{n: "17c", t: M(17, "Pas") - 0.05, vue: lid(660, 240, {dy: 300, h: 2.9, cx2: 700, h2: 2.75, fov: 34}), lum: "cavite", lieu: {zone: "tunnel"}, st: 1640, sujet: couv(680, 240), jeu: () => null},
	{n: "17d", t: M(17, "Juste") - 0.09, vue: lid(1110, 300, {dy: 420, h: 1.5, cx2: 1110, cy2: 290, h2: 1.2, fov: 30, flou: 3}), lum: "cavite", lieu: {zone: "tunnel"}, st: 1640, sujet: couv(1110, 240), jeu: () => null},
	{n: "17e", t: M(17, "dessinée") - 0.1, vue: {de: cv(5.0, -1.6, 2.5), vers: add(PP, [0, 4.5, 0]), a: cv(4.0, -1.8, 2.5), aVers: add(PP, [0, 4.5, 0]), fov: 32, flou: 3}, lum: "cavite", lieu: {zone: "tunnel"}, ecl: ECL_GP, sujet: add(PP, [0, 4.6, 0]), rayon: 2.6, kf: lineaire,
		jeu: ({t}) => <Ac nom="Papi" t={t} {...PAPI_TUN} pos={PP} lacet={LH} a={{...MAINS, cou: [8, 0, 0]}} vif={1.0} expr={[[0, "surpris"], [M(17, "effacé"), "triste"]]} regard={[0.0, -0.4]} humeur="triste" /> },
	// ======================================== ligne 18 : je savais quoi souhaiter
	{n: "18a", t: L(18) - 0.05, vue: {de: cv(4.8, 0.4, 2.4), vers: add(LEO_C(0), [0, 4.55, 0]), a: cv(3.8, 0.4, 2.4), aVers: add(LEO_C(0), [0, 4.55, 0]), fov: 32, flou: 3}, lum: "cavite", lieu: {zone: "tunnel"}, ecl: ECL_GP, sujet: add(LEO_C(0), [0, 4.6, 0]), rayon: 2.6,
		jeu: ({t}) => <Ac nom="Leo" t={t} {...LEO_HIVER} pos={LEO_C(0)} lacet={LH} a={{brasD: [36, 6, 36, 0, 0], brasG: [36, 6, 36, 0, 0], cou: [2, 0, 0]}} expr="determine" /> },
	{n: "18b", t: M(18, "Un") - 0.12, vue: {de: cv(4.0, 5.6, 3.6), vers: cv(-1.8, -1.0, 2.6), a: cv(3.2, 5.2, 3.4), aVers: cv(-1.8, -1.0, 2.6), fov: 54, flou: 2}, lum: "cavite", lieu: {zone: "tunnel"}, ecl: ECL_GP, sujet: cv(-2.4, -1.0, 2.6), rayon: 4,
		jeu: ({t}) => <><Ac nom="Leo" t={t} {...LEO_HIVER} pos={LEO_C(0.3)} lacet={LH + 20} a={{brasD: [36, 6, 36, 0, 0], brasG: [36, 6, 36, 0, 0], cou: [2, 0, 0]}} expr="determine" />
			<Ac nom="Papi" t={t} {...PAPI_TUN} pos={PP} lacet={LH + 20} a={MAINS} expr="triste" regard={[0.4, -0.2]} /></>},
	{n: "18c", t: M(18, "Celui") - 0.1, vue: {de: cv(4.8, 0.8, 2.4), vers: add(LEO_C(0), [0, 4.55, 0]), a: cv(3.8, 0.7, 2.4), aVers: add(LEO_C(0), [0, 4.55, 0]), fov: 32, flou: 3}, lum: "cavite", lieu: {zone: "tunnel"}, ecl: ECL_GP, sujet: add(LEO_C(0), [0, 4.6, 0]), rayon: 2.6,
		jeu: ({t}) => <Ac nom="Leo" t={t} {...LEO_HIVER} pos={LEO_C(0)} lacet={LH + 12} a={{brasD: [36, 6, 36, 0, 0], brasG: [36, 6, 36, 0, 0], cou: [0, 8, 0]}} expr="determine" regard={[0.5, 0]} /> },
	// ======================================== ligne 19 : le plafond s'ouvre (jamais de plafond vide : la lumière et le bras de la pelleteuse dès la première image)
	{n: "19a", t: L(19) - 0.05, vue: {de: cv(4.9, -0.7, 2.3), vers: cv(-2.4, -0.7, 3.0), a: cv(4.1, -0.7, 2.4), aVers: cv(-2.4, -0.7, 3.3), fov: 50, flou: 3}, lum: "ouvert", lieu: {zone: "tunnel"}, ecl: ECL_GP, sujet: cv(-2.4, -0.7, 2.4), rayon: 3.4,
		jeu: ({t}) => <><Brillants t={t} c={BOITE} />
			<Ac nom="Leo" t={t} {...LEO_HIVER} pos={LP} lacet={LH} a={{...MAINS, ...leve(t, L(19) - 0.05, 1)}} expr="peur" regard={[0, 0.9]} />
			<Ac nom="Papi" t={t} {...PAPI_TUN} pos={PP} lacet={LH} a={{...MAINS, ...leve(t, L(19), 1)}} expr="surpris" regard={[0, 0.9]} /></>},
	{n: "19c", t: M(19, "plafond") - 0.15, vue: {de: add(CAVL, [-5.2, 2.0, -2.4]), vers: add(CAVL, [1.0, 16, 0.5]), a: add(CAVL, [-4.2, 2.0, -2.0]), aVers: add(CAVL, [0.8, 20, 0.5]), fov: 60}, lum: "ouvert", lieu: ({t}) => ({zone: "tunnel", ouvert: ouv(t)}), sujet: null, jeu: () => null},
	{n: "19b", t: M(19, "ouvert") - 0.05, vue: {de: cv(4.8, 0.4, 2.0), vers: add(LEO_C(0), [0, 4.45, 0]), a: cv(4.0, 0.4, 2.0), aVers: add(LEO_C(0), [0, 4.45, 0]), fov: 32, flou: 3}, lum: "ouvert", lieu: ({t}) => ({zone: "tunnel", ouvert: ouv(t)}), ecl: {face: FACE_CAV}, sujet: add(LEO_C(0), [0, 4.45, 0]), rayon: 2.6,
		jeu: ({t}) => <Ac nom="Leo" t={t} {...LEO_HIVER} pos={LEO_C(0)} lacet={LH} a={{brasD: [30, 6, 30, 0, 0], brasG: [30, 6, 30, 0, 0], ...leve(t, M(19, "ouvert") - 0.05, 0.8)}} expr="surpris" regard={[0, 0.8]} /> },
	// ======================================== ligne 20 : le maire saute (de face), atterrit dans un nuage de paillettes, deux mains sur la boîte
	{n: "20a", t: T_T0 - 0.08, kf: lineaire, vue: {de: cv(2.2, 7.4, 0.4), vers: cv(2.2, 0, 12.5), a: cv(2.2, 6.8, 0.6), aVers: cv(2.2, 0, 6.2), fov: 62}, lum: "ouvert", lieu: {zone: "tunnel", ouvert: 1}, ecl: {face: FACE_CAV}, sujet: cv(2.2, 0, 6.5), rayon: 8,
		jeu: ({t}) => {const y = chuteMaire(t), p = MAIRE_C(0), q: V3 = [p[0], p[1] + y, p[2]], cam = cv(2.2, 7.4, 0.4), tH = T_T0 + 0.4, dh = t - tH, hat = t >= tH, y0 = 12 - 15 * 0.4 * 0.4;
			return <><Ac nom="Maire" t={t} {...(hat ? MAIRE_NU : MAIRE_HIVER)} pos={q} lacet={lacetVers(q, cam)} a={{brasD: ECART, brasG: ECART, jambeD: [-6, 8], jambeG: [6, 8], cou: [-6, 0, 0]}} parties={VIF.souffle} vif={1.0} expr="choque" parle={0.9} />
				{hat && <group position={[p[0] - 0.8 * dh, p[1] + y0 + 5.4 + 5.0 * dh - 4.0 * dh * dh, p[2] + 0.5 * dh]} rotation={[0.5 * dh * 6, dh * 5, 0.8]} scale={1.1}><ChapeauMelon c="#26222c" /></group>}</>;}},
	{n: "20b", t: M(20, "Il") - 0.1, vue: {de: cv(-4.6, 6.0, 2.4), vers: cv(2.2, 0, 3.2), a: cv(-3.6, 5.4, 2.4), aVers: cv(2.1, 0, 2.2), fov: 58, flou: 2}, lum: "ouvert", lieu: {zone: "tunnel", ouvert: 1}, ecl: {face: FACE_CAV}, sujet: cv(2.2, 0, 3.5), rayon: 6,
		jeu: ({t}) => {const y = chuteMaire(t), p = MAIRE_C(0), lg = lis(k01(t, T_POSE - 0.1, T_POSE + 0.2)), g = lis(k01(t, T_POSE + 0.1, M(20, "attrapé") + 0.2)), b = imp(t, T_POSE, 4, 0.35);
			return <><Paillettes p={p} age={t - T_POSE} /><Ac nom="Maire" t={t} {...MAIRE_NU} pos={[p[0], p[1] + y, p[2]]} lacet={lacetVers(p, cv(-3.0, 5.4, 3.0)) - 25 * g} a={{brasG: mixA(ECART as unknown as number[], [20, 10, 26, 0, 0], lg), brasD: mixA(mixA(ECART as unknown as number[], [20, 10, 26, 0, 0], lg) as unknown as number[], [80, 6, 8, 0, 0], g), taille: [10 * g + 14 * b, 0, 0], jambeD: [-70 * b, 100 * b], jambeG: [-70 * b, 100 * b], racine: [1.3 * b, 10 * b, 0]}} expr={[[0, "choque"], [T_POSE + 0.2, "determine"]]} parle={y > 0.05 ? 0.9 : 0} /></>;}},
	{n: "20c", t: M(20, "attrapé") - 0.05, vue: {de: cv(0.2, 6.3, 3.2), vers: cv(0, 0, 2.9), a: cv(0.2, 5.7, 3.2), aVers: cv(0, 0, 2.9), fov: 68, flou: 2}, lum: "cavite", lieu: {zone: "tunnel"}, ecl: {face: FACE_CAV}, sujet: cv(0, 0, 2.6), rayon: 5,
		jeu: ({t}) => <><Ac nom="Maire" t={t} {...MAIRE_HIVER} pos={solC(PAIR.f, 0)} lacet={LH + 230} a={{brasG: [10, 8, 14], brasD: BD(), taille: [10, 0, 0]}} expr="determine" />
			<Ac nom="Leo" t={t} {...LEO_HIVER} pos={solC(-PAIR.f, 0)} lacet={LH - 50} a={{...MAINS, taille: [4, 0, 0]}} expr="surpris" /></>},
	{n: "20d", t: M(20, "Moi") - 0.12, vue: {de: cv(0.2, 6.3, 3.2), vers: cv(0, 0, 2.9), a: cv(0.2, 5.5, 3.2), aVers: cv(0, 0, 2.9), fov: 66, flou: 2}, lum: "cavite", lieu: {zone: "tunnel"}, ecl: {face: FACE_CAV}, sujet: cv(0, 0, 2.6), rayon: 5,
		jeu: ({t}) => {const g = lis(k01(t, M(20, "Moi") - 0.2, M(20, "Moi") + 0.15));
			return <><Ac nom="Maire" t={t} {...MAIRE_HIVER} pos={solC(PAIR.f, 0)} lacet={LH + 230} a={{brasG: [10, 8, 14], brasD: BD(), taille: [10, 0, 0]}} expr="mepris" />
				<Ac nom="Leo" t={t} {...LEO_HIVER} pos={solC(-PAIR.f, 0)} lacet={LH - 50} a={{brasD: [10, 8, 14], brasG: mixA(REST_B, BD() as unknown as number[], g), taille: [8 * g, 0, 0]}} expr="determine" /></>;}},
	// ======================================== lignes 21-22 : la nouvelle ligne (la phrase entière dans le cadre pendant qu'elle s'écrit)
	{n: "21a", t: L(21), vue: lid(850, 820, {dy: 420, h: 4.9, cy2: 840, h2: 4.6, fov: 38}), lum: "cavite", lieu: ({t}) => ({zone: "tunnel", k: lis(k01(t, M(21, "nouvelle") - 0.1, M(21, "apparue") + 0.5))}), st: 1660, sujet: couv(850, 900), jeu: () => null},
	{n: "22a", t: L(22), vue: lid(850, 820, {dy: 420, h: 4.8, cy2: 840, h2: 4.5, fov: 38}), lum: "cavite", lieu: {zone: "tunnel", k: 1}, st: 1660, sujet: couv(850, 900), jeu: () => null},
	{n: "22b", t: L(22) + 1.15, vue: {de: cv(-3.4, 5.2, 2.6), vers: add(cv(1.9, 0, 0), [0, 2.5, 0]), a: cv(-2.8, 4.9, 2.6), aVers: add(cv(1.9, 0, 0), [0, 2.5, 0]), fov: 34, flou: 3}, lum: "cavite", lieu: {zone: "tunnel", k: 1}, ecl: {face: FACE_CAV}, sujet: add(MAIRE_C(0), [0, 4.75, 0]), rayon: 2.6,
		jeu: ({t}) => <Ac nom="Maire" t={t} {...MAIRE_HIVER} pos={MAIRE_C(0)} lacet={LH + 215} a={{brasG: [10, 8, 14], brasD: [78, 6, 10, 0, 0], taille: [10, 0, 0]}} expr="determine" regard={[0, -0.5]} /> },
	// ======================================== ligne 23 : contrechamps (visages entiers, la main proche baissée hors du cadre)
	{n: "23a", t: L(23) - 0.05, vue: {de: cv(-3.4, 5.2, 2.8), vers: add(cv(1.9, 0, 0), [0, 2.55, 0]), a: cv(-2.6, 4.8, 2.8), aVers: add(cv(1.9, 0, 0), [0, 2.55, 0]), fov: 34, flou: 3}, lum: "cavite", lieu: {zone: "tunnel", k: 1}, ecl: {face: FACE_CAV}, sujet: add(MAIRE_C(0), [0, 4.75, 0]), rayon: 2.6, kf: lineaire,
		jeu: ({t}) => <Ac nom="Maire" t={t} {...MAIRE_HIVER} pos={MAIRE_C(0)} lacet={LH + 215} a={{brasG: [10, 8, 14], brasD: [78, 6, 10, 0, 0], taille: [8, 0, 0]}} expr={[[0, "determine"], [M(23, "regardé"), "mepris"]]} regard={[0, -0.1]} /> },
	{n: "23b", t: M(23, "Je") - 0.1, vue: {de: cv(3.4, 5.2, 2.8), vers: add(cv(-1.9, 0, 0), [0, 2.5, 0]), a: cv(2.6, 4.8, 2.8), aVers: add(cv(-1.9, 0, 0), [0, 2.5, 0]), fov: 34, flou: 3}, lum: "cavite", lieu: {zone: "tunnel", k: 1}, ecl: {face: FACE_CAV}, sujet: add(LEO_C(0), [0, 4.6, 0]), rayon: 2.6, kf: lineaire,
		jeu: ({t}) => <Ac nom="Leo" t={t} {...LEO_HIVER} pos={LEO_C(0)} lacet={LH - 35} a={{brasD: [10, 8, 14], brasG: [78, 4, 10, 0, 0], taille: [6, 0, 0]}} expr="determine" regard={[0, -0.1]} /> },
	// ======================================== ligne 24 : on a ouvert la bouche. En même temps.
	{n: "24a", t: L(24) - 0.1, vue: {de: cv(0.1, 7.2, 3.3), vers: cv(0.0, 0, 2.7), a: cv(0.1, 6.5, 3.3), aVers: cv(0.0, 0, 2.7), fov: 64, flou: 1}, lum: "cavite", lieu: {zone: "tunnel", k: 1}, ecl: {face: FACE_CAV}, sujet: cv(0, 0, 2.6), rayon: 5, kf: lineaire,
		jeu: ({t}) => {const o = lis(k01(t, M(24, "ouvert") + 0.02, M(24, "ouvert") + 0.12)) * 0.9;
			return <><Ac nom="Maire" t={t} {...MAIRE_HIVER} pos={solC(PAIR.f, 0)} lacet={LH + 230} a={{brasG: [10, 8, 14], brasD: BD(), taille: [8, 0, 0]}} expr="determine" parle={o} />
				<Ac nom="Leo" t={t} {...LEO_HIVER} pos={solC(-PAIR.f, 0)} lacet={LH - 50} a={{brasD: [10, 8, 14], brasG: BD(), taille: [6, 0, 0]}} expr="determine" parle={o} /></>;}},
);
// vérification de l'ordre des plans
PLANS.forEach((p, i) => {if (i > 0 && p.t < PLANS[i - 1].t) throw new Error(`plans dans le désordre : ${PLANS[i - 1].n} → ${p.n}`);});

// ---------------------------------------------------------------- scène
const w = (q: V3) => V(q[0] + MONT.O[0], q[1] + MONT.O[1], q[2] + MONT.O[2]);
const Scene: React.FC<{t: number}> = ({t: tv}) => {
	const pret = usePret4();
	const t = Math.min(tv, T_FIGE);
	let i = 0; for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j;
	const p = PLANS[i], fin = i + 1 < PLANS.length ? PLANS[i + 1].t : T_FIGE + 0.5, d = t - p.t, k = d / (fin - p.t);
	// caméra à la main (bruit lent)
	const hn = (g: number, am: number): V3 => [bruit(t * 0.9, g) * am, bruit(t * 1.1, g + 3) * am * 0.8, bruit(t * 0.8, g + 6) * am];
	const od = hn(1, 0.07), ov = hn(5, 0.1);
	const ad = (q: V3, o: V3): V3 => [q[0] + o[0], q[1] + o[1], q[2] + o[2]];
	const vue: Vue4 = {de: w(ad(p.vue.de, od)), vers: w(ad(p.vue.vers, ov)), a: p.vue.a ? w(ad(p.vue.a, od)) : undefined, aVers: p.vue.aVers ? w(ad(p.vue.aVers, ov)) : undefined, fov: p.vue.fov, flou: p.vue.flou, penche: p.vue.penche};
	if (p.n === "11a" || p.n === "11b" || p.n === "11c" || p.n === "11d") vue.secousse = 0.05 + 0.03 * sin(t * 3);
	if (p.n === "19a" || p.n === "19c") vue.secousse = 0.04;
	if (p.n === "20b") vue.secousse = 0.09 * Math.exp(-(t - T_POSE) * 6) * (t > T_POSE ? 1 : 0);
	const kc = (p.kf ?? vif)(Math.min(1, k));
	const cam = cibleVue(vue, kc);
	const sujet = p.sujet === null ? null : p.sujet ? w(p.sujet) : cam;
	const base = ECL_MONT[p.lum ?? "jour"];
	const ecl = {...base, ...(p.ecl ?? {}), etal: {...(base.etal ?? {}), ...(p.ecl?.etal ?? {})}};
	const ctx = {t, d, k, dur: fin - p.t};
	const lieu = typeof p.lieu === "function" ? p.lieu(ctx) : p.lieu;
	return (<>
		<Cam4 v={vue} k={kc} t={t} />
		<Eclairage4 amb="jour" {...ecl} cible={(sujet ?? cam).toArray() as V3} sujets={sujet ? [sujet] : []} rayon={p.rayon ?? 3} flou={p.vue.flou ?? 0} net={sujet ?? cam} {...(getInputProps() as Partial<Eclairage4Props>)} />
		<group position={MONT.O}>
			<LieuMontagne t={t} {...(lieu ?? {})} />
			{pret && <HumeurCtx.Provider value={humeurDe(t)}>{p.jeu(ctx)}</HumeurCtx.Provider>}
		</group>
	</>);
};

// ---------------------------------------------------------------- sous-titres
const AFF: [string[], string][] = [
	[["Mille", "neuf", "cent", "quatre-vingt-dix"], "1990"], [["Mille", "neuf", "cent", "soixante"], "1960"], [["Mille", "neuf", "cent", "trente"], "1930"],
	[["Mille", "neuf", "cent", "cinquante", "et", "un"], "1951"], [["Mille", "neuf", "cent", "quatre-vingt-huit"], "1988"], [["Deux", "mille", "dix-neuf"], "2019"],
	[["Mille", "neuf", "cent", "vingt-quatre"], "1924"], [["Trois", "mille"], "3 000"], [["douze", "pelleteuses"], "12 pelleteuses"], [["Douze", "ans"], "12 ans"], [["triple", "XL"], "XXXL"],
];
const MOTS: Mot[] = (() => {
	const out: Mot[] = [];
	for (let i = 0; i < MT.length; i++) {
		const f = AFF.find(([ws]) => ws.every((x, j) => MT[i + j] && MT[i + j].ligne === MT[i].ligne && MT[i + j].mot === x));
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
const COUL: [RegExp, string][] = [[/^(19|20)\d\d$|3 000|12 |XXXL/, "#ffd93b"], [/vœu|cadeau spécial|boîte|Kevin/i, "#ffd93b"], [/maire/i, "#ff9a8a"], [/papi/i, "#9ad0ff"]];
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
/** Noir sec après la dernière phrase. */
const Voiles: React.FC<{t: number}> = ({t}) => t >= T_NOIR ? <AbsoluteFill style={{backgroundColor: "#000"}} /> : null;

const rendu = (t: number) => (
	<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
		<Scene t={t} />
	</ThreeCanvas>
);
export const Montagne: React.FC = () => {
	const f = useCurrentFrame(), t = f / 30;
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<Sequence from={0} durationInFrames={Math.round(FIN * 30)}>
				{rendu(t)}
				<Voiles t={t} />
				<SousTitres f={f} />
			</Sequence>
			<Audio src={staticFile(`ep/${SLUG}/voice.mp3`)} />
			{/* sans musique (règle de la chaîne) : voix + bruitages seulement */}
			<Audio src={staticFile(`ep/${SLUG}/bruitages.mp3`)} />
			<Sequence from={Math.round(FIN * 30)} durationInFrames={DUREE_CARTON_FIN}>
				<CartonFin fond={`ep/${SLUG}/fond-carton.jpg`} partie={1} titre="Qui a parlé en premier ?" haut={170} />
			</Sequence>
		</AbsoluteFill>
	);
};

/** Relecture : sans props, images 0…N-1 à 12 %, N…2N-1 à 50 %, 2N…3N-1 à 92 % de chaque plan ; `liste` = [[n° du plan, instant 0…1], …] ;
 * `pas` = une image tous les `pas` s ; `sansTexte` (image sans sous-titres, pour le fond du carton). */
export const N_RELECTURE_MONTAGNE = PLANS.length * 3;
export const PLANS_MONTAGNE = PLANS.map((p) => ({n: p.n, t: p.t}));
export const T_FIGE_MONTAGNE = T_FIGE;
const POS3 = [0.12, 0.5, 0.92];
export const RelectureMontagne: React.FC<{pos?: number; liste?: [string, number][]; pas?: number; sansTexte?: boolean}> = ({pos, liste, pas, sansTexte}) => {
	const f = useCurrentFrame(), N = PLANS.length;
	let i = f % N, u = pos ?? POS3[Math.floor(f / N) % 3];
	if (liste) {const e = liste[Math.min(f, liste.length - 1)]; i = Math.max(0, PLANS.findIndex((q) => q.n === e[0])); u = e[1];}
	let t = 0;
	if (pas) {t = Math.min(f * pas, T_FIGE); i = 0; for (let j = 0; j < N; j++) if (t >= PLANS[j].t) i = j; u = (t - PLANS[i].t) / ((i + 1 < N ? PLANS[i + 1].t : T_FIGE + 0.5) - PLANS[i].t);}
	else {const a = PLANS[i].t, b = i + 1 < N ? PLANS[i + 1].t : T_FIGE + 0.5; t = a + (b - a) * u;}
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			{rendu(t)}
			{!sansTexte && <><SousTitres f={Math.round(t * 30)} />
				<div style={{position: "absolute", top: 40, left: 40, fontSize: 90, fontFamily: "Outfit", fontWeight: 900, color: "#fff", WebkitTextStroke: "8px #000", paintOrder: "stroke fill"}}>{PLANS[i].n}<span style={{fontSize: 50}}> {Math.round(u * 100)}%</span></div></>}
		</AbsoluteFill>
	);
};
