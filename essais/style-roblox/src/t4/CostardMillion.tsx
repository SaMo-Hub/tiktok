// « On m'a payé un million pour larguer ma copine devant tout le monde » (cb01, chaîne Costard blanc, 21/12/2026). Kit t4, 9:16, ~75 s.
// Plan de fabrication : episodes/cb01-million/plan-fabrication.md (règles mesurées sur @Toromation : docs/veille/2026-12-21-toromation-animation.md).
// Horloge : la voix (CostardHorloge.ts : JALONS datés par ligne/mot). Décors, tenues, objets : LieuxCostard / TroupeCostard / ObjetsCostard.
// Habillage 2D : HabillageCostard.tsx (sous-titres karaoké, PlanCam, Secousse, FlashBlanc, EcranTel, BullePensee). Aberration et glitch : ffmpeg
// (outils/cb01_fx.mjs + outils/assembler_cb01.sh), car les dessiner ici exigerait de rendre la scène 3D plusieurs fois par image.
// Caméra : vrai travelling avant (Cam4, +17 à +25 % d'échelle par plan) + roulis et dérive 2D (PlanCam, zoom 0), jamais fixe.
import React from "react";
import {AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Angles4, Perso4Props, Tenue4, usePret4} from "./Perso4";
import {PersoVif4, Vif} from "./PersoVif4";
import {Humeur, Partie, ajouter, bruit, cles, marcheFiere, recul, sautille} from "./Anim4";
import {gesteActeur, pleure} from "./GestesCostard";
import {Cam4, V3, Vue4} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {pose, poser} from "./Poses4";
import {PEAU_FONCEE} from "./EclRef";
import {BLANC_YEUX, usePretToro} from "./TroupeToro";
import {DORIAN, INES, ROMY, cb, figurantFete} from "./TroupeCostard";
import {CB, ECL_CB, LIEUX_CB, placesFete} from "./LieuxCostard";
import {FigurineSucre} from "./ObjetsCostard";
import {Collyre, Mallette, MicroMain, SmartphoneFilme} from "../../../../bibliotheque/three/objets/ObjetsSoiree";
import {BullePensee, EcranTel, FlashBlanc, PlanCam, Secousse, SousTitresKaraoke, type MotVoix, type StyleMot} from "./HabillageCostard";
import {E, JALONS, L, LG, MT, T_FIN, T_MONT, W} from "./CostardHorloge";
import {toile} from "./Tex4";
import bouches from "../../episodes/cb01-million/bouche.json";

const SLUG = "cb01-million";
const rad = THREE.MathUtils.degToRad;
const cl = THREE.MathUtils.clamp;
const sin = Math.sin;
const lis = (k: number) => k * k * (3 - 2 * k);
const k01 = (t: number, a: number, b: number) => cl((t - a) / (b - a), 0, 1);
export const DUREE_MILLION = Math.round(T_FIN * 30) / 30;
export {T_FIN as T_FIN_MILLION};

// ---------------------------------------------------------------- voix : énergie par locuteur → forme de bouche
type Q = "dorian" | "romy" | "ines";
const B = bouches as unknown as Record<string, string>;
const brut = (s: string, i: number) => (i >= 0 && i < s.length ? (s.charCodeAt(i) - 48) / 9 : 0);
/** Énergie de la voix du locuteur à l'image f, tenue 2 images (la bouche de la référence change toutes les 2-3 images). */
const enq = (q: string, f: number) => {const s = B[q]; if (!s) return 0; const i = Math.floor(f / 2) * 2; return Math.max(brut(s, i - 1), brut(s, i), brut(s, i + 1));};
// bases à bouche fermée → variante bouche ouverte (une expression = une image, la bouche ne s'anime pas : on alterne deux dessins)
const OUVRE: Record<Q, Record<string, [string, string]>> = {
	dorian: {neutre: ["sourire", "sourire"], sourire_leger: ["sourire", "sourire"], sourire_coin: ["sourire", "sourire"], moue: ["sourire", "sourire"], agace: ["sourire", "cri"], clin: ["sourire", "sourire"]},
	romy: {neutre: ["sourire", "sourire"], clin: ["sourire", "sourire"], colere: ["sourire", "sourire"]},
	ines: {sourire: ["rire", "rire"], moue: ["rire", "rire"]},
};
type Ex = string | [number, string][];
const exAt = (ex: Ex, tl: number) => typeof ex === "string" ? ex : ([...ex].reverse().find(([s]) => tl >= s) ?? ex[0])[1];
const exprVisage = (q: Q, base: string, f: number) => {
	const e = enq(q, f), o = OUVRE[q][base];
	if (!o || e < 0.2) return base;
	return e > 0.66 ? o[1] : o[0];
};

// ---------------------------------------------------------------- acteurs
type Pos = V3 | ((c: Ctx) => V3);
type Act = {q?: Q; fig?: Tenue4; fe?: string; pos: Pos; lacet: number | ((c: Ctx) => number); a?: Angles4 | ((c: Ctx) => Angles4); ex?: Ex;
	objD?: React.ReactNode; objG?: React.ReactNode; echar?: boolean; fige?: string; sansGeste?: boolean; sansAuto?: boolean; nod?: number; humeur?: Humeur; vif?: number; parties?: readonly Partie[]; taille?: number};
type Ctx = {t: number; tl: number; k: number; dur: number; f: number; i?: number; serre?: boolean; cam?: {de: V3; fov: number}};
const HAUT_PARTIES: readonly Partie[] = ["cou", "taille", "epaules"];
const apl = <T,>(x: T | ((c: Ctx) => T), c: Ctx): T => typeof x === "function" ? (x as (c: Ctx) => T)(c) : x;
/** Hochement de ~20° en 3 images (0,1 s) puis retour (0,15 s). */
const hoche = (tl: number, t0: number) => {const d = tl - t0; return d < 0 ? 0 : d < 0.1 ? d / 0.1 : d < 0.28 ? 1 - (d - 0.1) / 0.18 : 0;};
/** Humeur de la couche vivante (poids, regards, souffle) selon l'acteur et le moment : forte, jamais « calme ». */
const humeurQ = (q: Q | undefined, t: number): Humeur => q === "dorian" ? (t < L(10) - 0.4 ? "fier" : t < L(18) ? "tendu" : "joyeux")
	: q === "romy" ? (t < L(10) ? "joyeux" : t < L(18) ? "triste" : "fier") : q === "ines" ? (t < L(14) ? "joyeux" : "nerveux") : "nerveux";
const T_PLEURE0 = L(11) - 0.3, T_PLEURE1 = W(13, 10) + 0.3, T_QUITTE = E(10, 5) + 0.02;
const ActeurR: React.FC<{a: Act; i: number; c: Ctx}> = ({a, i, c}) => {
	const exBase = a.q === "dorian" && !a.sansAuto ? exDorian(c.i ?? 0, c.tl, a) : exAt(a.ex ?? "neutre", c.tl);
	const tenue = a.q ? cb(a.q, a.fige ? (enq(a.q, c.f) > 0.2 ? (a.fige === exBase ? "neutre" : a.fige) : exBase) : exprVisage(a.q, exBase, c.f)) : a.fig!;
	let ang = apl(a.a, c) ?? {brasD: [3, 3, 8, 0, 4], brasG: [3, 3, 8, 0, 4]} as Angles4;
	if (a.q && typeof a.a !== "function" && !a.sansGeste) {
		const lj = Array.isArray(ang.jambeD) ? ang.jambeD[0] : (ang.jambeD ?? 0);
		const pa = apl(a.pos, c), dcam = c.cam ? Math.hypot(pa[0] - c.cam.de[0], pa[2] - c.cam.de[2]) : 99, r = c.cam ? 5 / (2 * Math.max(dcam, 1) * Math.tan(rad(c.cam.fov) / 2)) : 0;
		const o = {assis: lj < -50, serre: r > 0.7, moyen: r > 0.38, sansD: !!a.objD, sansG: !!a.objG};
		if (a.q === "romy" && c.t >= T_PLEURE0 && c.t < T_PLEURE1) ang = pleure(c.t, ang, {...o, force: lis(k01(c.t, T_PLEURE0, T_PLEURE0 + 0.7)), cache: 0});
		else ang = gesteActeur(a.q, c.t, ang, o);
	}
	if (a.nod !== undefined) {const h = hoche(c.tl, a.nod); if (h > 0) ang = {...ang, cou: [(ang.cou?.[0] ?? 0) + 20 * h, ang.cou?.[1] ?? 0, ang.cou?.[2] ?? 0]};}
	const p = apl(a.pos, c), lacet = apl(a.lacet, c);
	const props = {nom: "A" + i, t: c.t, ampl: 0, pos: [p[0] + O_COURANT[0], p[1] + O_COURANT[1], p[2] + O_COURANT[2]] as V3, lacet, ...tenue, taille: a.taille ?? tenue.taille, expr: (a.fe ?? "neutre") as Perso4Props["expr"], a: ang,
		objetD: a.objD, objetG: a.objG, ...(a.echar ? {extraBuste: <Echarpe />} : {}), ouverts: true, humeur: a.humeur ?? humeurQ(a.q, c.t), vif: a.vif ?? 1.7, parties: a.parties ?? HAUT_PARTIES} as Perso4Props & Vif;
	return <PersoVif4 {...props} />;
};
let O_COURANT: V3 = [0, 0, 0];

// ---------------------------------------------------------------- décors : repères, caméras, poses
type NomLieu = keyof typeof LIEUX_CB;
const C = CB.cafe, CH = CB.chambre, F = CB.fete, R = CB.rue, LM = CB.limo;
const orb = (cible: V3, d: number, az: number, el: number): {de: V3; vers: V3} => {const a = rad(az), e = rad(el); return {de: [cible[0] + d * sin(a) * Math.cos(e), cible[1] + d * sin(e), cible[2] + d * Math.cos(a) * Math.cos(e)], vers: cible};};
const TETE_DEBOUT = 4.6, TETE_ASSIS = 3.65;
const tete = (p: V3, assis = false, taille = 1, dy = 0): V3 => [p[0], (assis ? TETE_ASSIS : TETE_DEBOUT) * taille + p[1] + dy, p[2]];
/** Vue en orbite : cible, distance, azimut, élévation, fov, flou. */
const gp = (c: V3, d: number, az: number, el: number, fov: number, flou = 4) => ({...orb(c, d, az, el), fov, flou});
const BRAS: Angles4 = {brasD: [6, 8], brasG: [6, 8]};
const ASSIS: Angles4 = {...pose("assis"), brasD: [16, 4, 30, 10, 0], brasG: [16, 4, 30, 10, 0]};
const ASSIS_TABLE: Angles4 = {...pose("assis"), brasD: [46, 8, 26, 6, 0], brasG: [46, 8, 26, 6, 0]};
const FILME: Angles4 = {brasD: [62, 2, 38, 0, 0], brasG: [6, 8], cou: [2, 8, 0]};
const MICRO_BOUCHE: Angles4 = {brasD: [48, -28, 98, 10, 0], brasG: [6, 8], cou: [-2, 0, 0]};
const PORTE: Angles4 = {brasD: [3, 9], brasG: [6, 8]};
const TEL = <SmartphoneFilme cadre="main" angle={0} roule={180} sec={14} lumiere={0.6} s={1.35} />;
const MALL: V3 = [C.mallette[0], C.mallette[1] + 0.3, C.mallette[2]];
const tg = F.tableGateau;
// acteurs de lieu (raccourcis)
const cD = (ex: Ex, o: Partial<Act> = {}): Act => ({q: "dorian", pos: C.dorian, lacet: C.lacetDorian, a: ASSIS_TABLE, ex, ...o});
const cI = (ex: Ex, o: Partial<Act> = {}): Act => ({q: "ines", pos: C.ines, lacet: C.lacetInes, a: ASSIS_TABLE, ex, ...o});
const hD = (ex: Ex, o: Partial<Act> = {}): Act => ({q: "dorian", pos: CH.dorian, lacet: CH.lacetDorian, a: ASSIS, ex, ...o});
const hR = (ex: Ex, o: Partial<Act> = {}): Act => ({q: "romy", pos: CH.romy, lacet: CH.lacetRomy, a: ASSIS, ex, ...o});
const fD = (ex: Ex, o: Partial<Act> = {}): Act => ({q: "dorian", pos: F.dorianMicro, lacet: 0, a: MICRO_BOUCHE, ex, objD: <MicroMain />, ...o});
const fR = (ex: Ex, o: Partial<Act> = {}): Act => ({q: "romy", pos: F.romy, lacet: 180, a: BRAS, ex, ...o});
const fI = (ex: Ex, o: Partial<Act> = {}): Act => ({q: "ines", pos: F.ines, lacet: 180, a: FILME, ex, objD: TEL, ...o});
const lR = (ex: Ex, o: Partial<Act> = {}): Act => ({q: "romy", pos: LM.romy, lacet: -6, a: ASSIS, ex, ...o});
const lD = (ex: Ex, o: Partial<Act> = {}): Act => ({q: "dorian", pos: LM.dorian, lacet: 6, a: ASSIS, ex, ...o});
const FOULE = placesFete(40);
const fg = (g: number): Tenue4 => figurantFete(g);
const FIGS: Tenue4[] = Array.from({length: 40}, (_, i) => fg(i + 10));
/** Foule de la fête : `n` figurants, `fe` expression, `vers` = tous tournés vers ce point (sinon vers l'estrade). */
const foule = (n: number, fe: string, vers?: V3, de = 0): Act[] => FOULE.slice(de, de + n).map((q, i) => ({fig: FIGS[(i + de) % 40], pos: [q.x, 0, q.z] as V3, lacet: vers ? Math.atan2(vers[0] - q.x, vers[2] - q.z) * 180 / Math.PI : q.lacet, a: (c) => Math.hypot(q.x - (c.cam?.de[0] ?? 99), q.z - (c.cam?.de[2] ?? 99)) < 6.5 ? BRAS : c.t < T_QUITTE ? ajouter(BRAS, sautille(c.t, i + de, 1.6)) : recul(c.t - T_QUITTE - ((i + de) % 5) * 0.035, i + de), fe, vif: 1.1}));
const fgA = (g: number, p: V3, lacet: number, fe = "sourire", o: Partial<Act> = {}): Act => ({fig: figurantFete(g), pos: p, lacet, a: BRAS, fe, ...o});
const poseEn = (nom: Parameters<typeof pose>[0], tl: number, o: Record<string, unknown> = {}) => pose(nom, tl, o as never);

// ---------------------------------------------------------------- objets propres au montage
const mat = (c: string, rug = 0.7, extra: Record<string, unknown> = {}) => new THREE.MeshStandardMaterial({color: c, roughness: rug, ...extra});
/** Écharpe de déléguée (souvenir) : bande en travers de la poitrine, texte « DÉLÉGUÉE ». */
const texEchar = () => toile("cb-echarpe", 512, 128, (g) => {g.fillStyle = "#c8203a"; g.fillRect(0, 0, 512, 128); g.fillStyle = "#f2c94c"; g.fillRect(0, 8, 512, 6); g.fillRect(0, 114, 512, 6);
	g.fillStyle = "#fff"; g.font = "900 72px Outfit, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("DÉLÉGUÉE", 256, 66);});
const Echarpe: React.FC = () => {
	const m = React.useMemo(() => new THREE.MeshStandardMaterial({map: texEchar(), roughness: 0.6}), []);
	return <group position={[0, 0.2, 0.56]} rotation={[0, 0, rad(-48)]}><mesh material={m}><boxGeometry args={[2.9, 0.5, 0.06]} /></mesh></group>;
};
/** Canette de soda (montage final). */
const Canette: React.FC<{c?: string}> = ({c = "#e23b3b"}) => <group>
	<mesh material={mat(c, 0.35, {metalness: 0.5})}><cylinderGeometry args={[0.2, 0.2, 0.62, 16]} /></mesh>
	<mesh material={mat("#d8dde4", 0.3, {metalness: 0.8})} position={[0, 0.33, 0]}><cylinderGeometry args={[0.18, 0.2, 0.05, 16]} /></mesh>
	<mesh material={mat("#fff", 0.5)} position={[0, 0.03, 0.2]} scale={[0.01, 0.2, 0.01]}><boxGeometry args={[18, 1, 1]} /></mesh></group>;
/** Billets qui volent (montage) : `n` petits billets verts lancés depuis `p0`, `age` en s. */
const Billets: React.FC<{p0: V3; age: number; n?: number}> = ({p0, age, n = 26}) => {
	const m = React.useMemo(() => new THREE.MeshStandardMaterial({color: "#6fcf8a", roughness: 0.6, side: THREE.DoubleSide, emissive: "#1f6a38", emissiveIntensity: 0.5}), []);
	return <>{Array.from({length: n}, (_, i) => {const r = (s: number) => {const x = sin(i * 12.9898 + s * 78.233) * 43758.5453; return x - Math.floor(x);};
		const v: V3 = [(r(1) - 0.5) * 4.2, 1.4 + r(2) * 3.2, (r(3) - 0.5) * 2.6], a = Math.max(0, age - r(4) * 0.25);
		return <mesh key={i} material={m} position={[p0[0] + v[0] * a, p0[1] + v[1] * a - 3.4 * a * a, p0[2] + v[2] * a]} rotation={[a * (3 + 5 * r(5)), a * 4 * r(6), a * (2 + 4 * r(7))]}><boxGeometry args={[0.7, 0.012, 0.36]} /></mesh>;})}</>;
};
/** Doigt à l'ongle rouge (insert 2b). */
const Doigt: React.FC = () => <group>
	<mesh material={mat("#7a5238", 0.7)} rotation={[0, 0, rad(90)]}><capsuleGeometry args={[0.11, 0.9, 6, 12]} /></mesh>
	<mesh material={mat("#c0182e", 0.2, {metalness: 0.2})} position={[0.52, 0.04, 0]} scale={[0.22, 0.07, 0.17]}><sphereGeometry args={[1, 12, 8]} /></mesh></group>;
/** Main d'enfant R6 (bloc) pour l'insert du collyre. */
const MainBloc: React.FC = () => <group>
	<mesh material={mat("#fde4b2", 0.7)}><boxGeometry args={[0.55, 0.75, 0.55]} /></mesh>
	<mesh material={mat("#f2c4cf", 0.7)} position={[0, 0.7, 0]}><boxGeometry args={[0.62, 0.7, 0.62]} /></mesh></group>;
/** Viseur d'un téléphone qui filme (REC, grille, coins) posé sur une image 3D. */
const HudRec: React.FC<{t: number}> = ({t}) => {
	const rec = Math.floor(t * 2) % 2 === 0, coin = (s: React.CSSProperties) => <div style={{position: "absolute", width: 80, height: 80, borderColor: "#fff", borderStyle: "solid", borderWidth: 0, ...s}} />;
	return <AbsoluteFill>
		<div style={{position: "absolute", inset: "150px 60px 360px", border: "0"}}>{coin({left: 0, top: 0, borderLeftWidth: 8, borderTopWidth: 8})}{coin({right: 0, top: 0, borderRightWidth: 8, borderTopWidth: 8})}
			{coin({left: 0, bottom: 0, borderLeftWidth: 8, borderBottomWidth: 8})}{coin({right: 0, bottom: 0, borderRightWidth: 8, borderBottomWidth: 8})}</div>
		{[1 / 3, 2 / 3].map((p) => <React.Fragment key={p}><i style={{position: "absolute", left: `${p * 100}%`, top: 0, bottom: 0, width: 2, background: "rgba(255,255,255,0.2)"}} /><i style={{position: "absolute", top: `${p * 100}%`, left: 0, right: 0, height: 2, background: "rgba(255,255,255,0.2)"}} /></React.Fragment>)}
		<div style={{position: "absolute", left: 70, top: 70, display: "flex", alignItems: "center", gap: 18, color: "#fff", fontFamily: "Outfit", fontWeight: 900, fontSize: 56, WebkitTextStroke: "6px #000", paintOrder: "stroke fill"}}>
			<span style={{width: 40, height: 40, borderRadius: 20, background: "#ff2d2d", opacity: rec ? 1 : 0.15, WebkitTextStroke: 0}} />REC</div>
		<div style={{position: "absolute", right: 70, top: 76, color: "#fff", fontWeight: 900, fontSize: 40, fontFamily: "Outfit", border: "4px solid #fff", borderRadius: 10, padding: "2px 14px"}}>HD</div>
	</AbsoluteFill>;
};
/** Écran de verrouillage d'un téléphone posé autour d'une image 3D (la photo de couple). */
const CadreVerrou: React.FC<{t: number; children: React.ReactNode}> = ({t, children}) => <AbsoluteFill style={{background: "radial-gradient(ellipse at 50% 40%, #2b2f44 0%, #0d0e14 80%)", overflow: "hidden"}}>
	<div style={{position: "absolute", left: "50%", top: "50%", width: 980, height: 1800, marginLeft: -490, marginTop: -900, borderRadius: 110, background: "#07070a", padding: 20, transform: `rotate(${-4 + sin(t * 1.3)}deg) scale(${1 + 0.04 * k01(t, 0, 1.2)})`, boxShadow: "0 40px 120px rgba(0,0,0,0.7)"}}>
		<div style={{position: "relative", width: "100%", height: "100%", borderRadius: 92, overflow: "hidden"}}>
			<div style={{position: "absolute", inset: 0, transform: "scale(1.5)", transformOrigin: "50% 40%"}}>{children}</div>
			<div style={{position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", color: "#fff", fontFamily: "-apple-system, Helvetica, Arial", textShadow: "0 4px 24px rgba(0,0,0,0.5)"}}>
				<div style={{fontSize: 40, fontWeight: 600, opacity: 0.9}}>vendredi 21 décembre</div><div style={{fontSize: 210, fontWeight: 700, lineHeight: 1.05}}>21:47</div></div>
			<div style={{position: "absolute", left: 50, right: 50, bottom: 160, borderRadius: 46, background: "rgba(255,255,255,0.78)", padding: "26px 36px", fontFamily: "-apple-system, Helvetica, Arial", color: "#111"}}>
				<div style={{fontWeight: 800, fontSize: 38}}>Romy</div><div style={{fontSize: 40}}>Je t'aime mon petit costard blanc ❤</div></div>
			<div style={{position: "absolute", left: "50%", top: 22, width: 230, height: 62, marginLeft: -115, borderRadius: 31, background: "#000"}} />
		</div></div></AbsoluteFill>;

// ---------------------------------------------------------------- scènes (un plan = un lieu, une caméra, des acteurs)
type Sc = {
	lieu?: NomLieu; de?: V3; vers?: V3; fov?: number; flou?: number; a?: V3; aVers?: V3;
	props?: Record<string, unknown> | ((c: Ctx) => Record<string, unknown>); ecl?: Partial<Eclairage4Props>; acts?: Act[] | ((c: Ctx) => Act[]); monde?: React.ReactNode | ((c: Ctx) => React.ReactNode);
	sujet?: V3; rayon?: number; zoom?: number; sens?: "avant" | "arriere"; roulis?: number; derive?: number; fixe?: boolean; souvenir?: boolean;
	tel?: (c: Ctx) => React.ReactNode; hud?: boolean; verrou?: boolean; bulle?: string; st?: number; peau?: boolean};
const VUE = {
	c1a: gp([-1.1, 3.3, 4.6], 7.6, 112, 20, 36, 1), cDo: gp(tete(C.dorian, true), 8.5, -72, 4, 30), cIn: gp(tete(C.ines, true, 0.96), 8, 76, 18, 32),
	cLarge: {de: [10.5, 6.2, -6.4] as V3, vers: [-1, 2.6, 3.4] as V3, fov: 56, flou: 0},
	cDeux: gp([0, 3.5, 4.6], 11, 180, 8, 36, 1),
	cComptoir: {de: [-3.2, 4.6, 3.6] as V3, vers: [-9.4, 3.2, -1.0] as V3, fov: 46, flou: 1},
	hLarge: {de: [7, 5.4, 5.8] as V3, vers: [-3, 2.4, -1.4] as V3, fov: 58, flou: 0},
	hRomyFace: {de: [-7.3, 4.5, 5.2] as V3, vers: [-3.0, 3.0, -1.6] as V3, fov: 56, flou: 0.8},
	hDorian: gp(tete(CH.dorian, true), 6.8, -62, 4, 36),
	fGrue: {de: [15, 9.2, 5] as V3, vers: [-2, 2.6, -7] as V3, fov: 58, flou: 0},
	fRomy: gp(tete(F.romy, false, 0.96), 9, 165, 4, 30), fInes: gp([F.ines[0] + 0.6, 4.1, F.ines[2] - 0.8], 9, 205, 3, 34),
	fMicro: gp(tete(F.dorianMicro), 9, 35, 2, 30),
	lLarge: {de: [-1.2, 4.3, 6.4] as V3, vers: [0.2, 3.0, -4] as V3, fov: 52, flou: 0},
	lRomy: gp(tete(LM.romy, true, 0.96), 8, -18, 4, 30), lDorian: gp(tete(LM.dorian, true), 8, 18, 4, 30),
};
const ECL_SOUVENIR = ECL_CB.cafe;
const ECL_LIMO = {...ECL_CB.limo, face: {c: "#fff4e6", i: 2.8, az: 0, el: 8}, etal: {...ECL_CB.limo.etal, balance: "#fff0e2", ombres: ["#2a1a3a", 0.04], sat: 0.34, expo: 1.26}} as Partial<Eclairage4Props>;
const ECL_RUE = {...ECL_CB.rue, etal: {...ECL_CB.rue.etal, expo: 1.4}} as Partial<Eclairage4Props>;
const LAMPE_RUE = <pointLight color="#ffd8a8" intensity={110} distance={18} decay={2} position={[-6, 5.5, 2.5]} />;
const FETE_SIL = {ecl: ECL_CB.feteSilence, props: {fete: 0, micro: false}};
/** Deux invitées de la fête, bouche ouverte (13b, 17c). */
const DEUX = (fe: string): Act[] => [fgA(3, [-6.2, 0, -2.0], 180, fe), fgA(8, [-4.6, 0, -2.1], 180, fe)];
const SCENES: Record<string, Sc> = {
	// ================================================ ligne 0 : la mallette, Inès, un million
	"1a": {lieu: "cbCafe", ...VUE.c1a, de: orb([-1.1, 3.3, 4.6], 7.0, 112, 20).de, props: {mallette: 1}, acts: [cI("sourire"), cD("neutre")], sujet: tete(C.ines, true, 0.96), rayon: 2.6, zoom: 0.3, roulis: 0, derive: 0.04},
	"1b": {lieu: "cbCafe", ...gp(MALL, 2.9, 92, 52, 34, 2.5), props: {mallette: 1}, zoom: 0.2, roulis: 4},
	"1b2": {lieu: "cbCafe", ...gp(MALL, 2.5, 128, 38, 34, 2.5), props: {mallette: 1}, zoom: 0.2, roulis: -4},
	"1c": {lieu: "cbCafe", ...VUE.cDo, props: {mallette: 1}, acts: [cD("neutre"), cI("sourire")], sujet: tete(C.dorian, true), rayon: 2.4, roulis: 0},
	"1d": {lieu: "cbCafe", ...VUE.cIn, props: {mallette: 1}, acts: [cI("moue"), cD("neutre")], sujet: tete(C.ines, true, 0.96), rayon: 2.4, roulis: 5},
	"1e": {lieu: "cbCafe", ...VUE.cLarge, props: {mallette: 1}, acts: [cI("sourire", {a: ASSIS}), cD("neutre", {a: ASSIS}), fgA(3, [-6, 0, -C.Z + 1.0], 0, "sourire", {a: ASSIS}), fgA(8, [6.6, 0, -C.Z + 1.0], 0, "sourire", {a: ASSIS})], sujet: [0, 3.6, 4.6], rayon: 4, sens: "arriere", zoom: 0.07, roulis: -3},
	// ================================================ ligne 1 : Inès « Demain soir, à sa fête. Au micro. Devant tout le monde. »
	"2a": {lieu: "cbCafe", ...gp(tete(C.ines, true, 0.96), 7.4, 120, 26, 30), props: {mallette: 1}, acts: [cI("sourire"), cD("neutre")], sujet: tete(C.ines, true, 0.96), rayon: 2.4, roulis: 4},
	"2a2": {lieu: "cbCafe", ...gp(tete(C.ines, true, 0.96), 6.4, 134, 22, 30), props: {mallette: 1}, acts: [cI("sourire"), cD("neutre")], sujet: tete(C.ines, true, 0.96), rayon: 2.4, roulis: -4},
	"2b": {lieu: "cbCafe", ...gp([C.mallette[0], 2.8, 4.6], 4.8, 180, 24, 40, 2.5), props: {mallette: -1},
		monde: ({tl}) => {const s = 0.9 * lis(k01(tl, 0.05, 0.55)); return <><group position={[C.mallette[0] - 0.2 + s, C.mallette[1], C.mallette[2]]} rotation={[0, rad(90), 0]}><Mallette ouvert={0.2} /></group>
			<group position={[C.mallette[0] - 1.65 + s, C.mallette[1] + 0.2, C.mallette[2] - 0.05]}><Doigt /></group></>;}, zoom: 0.14, roulis: 3},
	"2c": {lieu: "cbCafe", ...gp(tete(C.ines, true, 0.96), 6.2, 102, 22, 26), props: {mallette: 1}, acts: [cI("sourire"), cD("neutre")], sujet: tete(C.ines, true, 0.96), rayon: 2.4, roulis: -3},
	"2d": {lieu: "cbCafe", ...VUE.cDo, props: {mallette: 1}, acts: [cD([[0, "neutre"], [0.3, "sourire_coin"]]), cI("sourire")], sujet: tete(C.dorian, true), rayon: 2.4, roulis: 4},
	// ================================================ ligne 2 : le souvenir (café vu côté comptoir, étalonnage teinté)
	"3a": {lieu: "cbCafe", ...VUE.cIn, props: {mallette: 1}, acts: [cI("moue"), cD("neutre")], sujet: tete(C.ines, true, 0.96), rayon: 2.4, roulis: -4},
	"3b0": {lieu: "cbCafe", de: [-0.5, 5.2, 4.2] as V3, vers: [-8.6, 3.7, -1.2] as V3, fov: 50, flou: 1, props: {mallette: -1}, souvenir: true, acts: [{q: "romy", pos: [-8.2, 0, -0.4], lacet: 62, a: BRAS, ex: "sourire", echar: true} as Act, {q: "ines", pos: [-10.0, 0, -3.0], lacet: 48, a: BRAS, ex: "moue"}], sujet: [-8.8, 3.6, -1.6], rayon: 3.5, zoom: 0.16, roulis: 4},
	"3b": {lieu: "cbCafe", ...gp(tete([-8.2, 0, -0.4], false, 0.96), 6.4, 62, 6, 32), props: {mallette: -1}, souvenir: true, acts: [{q: "romy", pos: [-8.2, 0, -0.4], lacet: 62, a: BRAS, ex: "sourire", echar: true} as Act, {q: "ines", pos: [-10.0, 0, -3.0], lacet: 48, a: BRAS, ex: "moue"}], sujet: tete([-8.2, 0, -0.4], false, 0.96), rayon: 2.4, roulis: -4},
	"3b2": {lieu: "cbCafe", ...gp(tete([-10.0, 0, -3.0], false, 0.96), 6.6, 62, 10, 32), props: {mallette: -1}, souvenir: true, acts: [{q: "romy", pos: [-8.2, 0, -0.4], lacet: 62, a: BRAS, ex: "sourire"} as Act, {q: "ines", pos: [-10.0, 0, -3.0], lacet: 48, a: BRAS, ex: "moue"}], sujet: tete([-10.0, 0, -3.0], false, 0.96), rayon: 2.4, roulis: 4},
	"3c": {lieu: "cbCafe", de: [-0.5, 5.2, 4.2] as V3, vers: [-8.6, 3.7, -1.2] as V3, fov: 50, flou: 1, props: {mallette: -1}, souvenir: true, acts: [{q: "ines", pos: [-10.0, 0, -3.0], lacet: 48, a: BRAS, ex: "moue"}, {q: "romy", pos: [-7.0, 0, 0.6], lacet: 62, a: BRAS, ex: "sourire"}, fgA(21, [-8.6, 0, -0.9], 70, "sourire")], sujet: [-8.4, 3.6, -1.2], rayon: 3.5, zoom: 0.18, roulis: -4},
	"3d": {lieu: "cbCafe", de: [-0.5, 5.2, 4.2] as V3, vers: [-8.6, 3.7, -1.2] as V3, fov: 50, flou: 1, props: {mallette: -1}, souvenir: true, acts: [{q: "ines", pos: [-10.8, 0, -3.4], lacet: 48, a: BRAS, ex: "moue"}, {q: "dorian", pos: [-7.0, 0, -0.2], lacet: -105, a: {brasD: [30, 18, 40], brasG: [6, 8]}, ex: "sourire_coin"}, {q: "romy", pos: [-8.4, 0, 0.5], lacet: -105, a: {brasG: [36, -10, 40], brasD: [6, 8]}, ex: "sourire"}], sujet: [-8.4, 3.6, -1.4], rayon: 3.5, zoom: 0.18, roulis: 4},
	"3e": {lieu: "cbCafe", ...gp(tete(C.dorian, true), 8, -70, 4, 34), props: {mallette: 1}, acts: [cD("sourire_coin", {a: {...ASSIS_TABLE, brasD: [34, 22, 70, 6, 0], brasG: [34, 22, 70, 6, 0]}}), cI("sourire")], sujet: tete(C.dorian, true), rayon: 2.4, roulis: -4},
	// ================================================ ligne 3 : Romy, c'est ma copine depuis deux ans
	"4a": {lieu: "cbChambre", ...gp(tete([-2.6, 0, 1.6], false, 0.96), 7, 110, 6, 44), props: {reflet: false}, acts: [{q: "romy", pos: [-2.6, 0, 1.6], lacet: 110, a: {brasD: [40, -10, 50, 0, 0], brasG: [12, 8]}, ex: "sourire"}], sujet: tete([-2.6, 0, 1.6], false, 0.96), rayon: 2.4, roulis: -4},
	"4b": {lieu: "cbChambre", de: [-1.4, 4.7, 5.9], vers: [-1.4, 3.9, -1.7], fov: 56, flou: 1, props: {reflet: false},
		acts: [hD("sourire_coin", {pos: [-0.35, 0, -1.7], lacet: -90, a: {...ASSIS, cou: [0, 0, -6]}}), {q: "romy", pos: [-2.4, 0, -1.7], lacet: 90, a: {brasD: [80, 2, 40, 0, 0], brasG: [8, 8]}, ex: "sourire"}], sujet: [-1.4, 3.8, -1.7], rayon: 3, roulis: 4},
	"4c": {lieu: "cbChambre", verrou: true, de: [-1.75, 4.6, 5.9], vers: [-1.75, 4.1, -1.7], fov: 40, flou: 1, props: {reflet: false},
		acts: [{q: "dorian", pos: [-1.0, 0, -1.7], lacet: 6, a: {brasD: [6, 8], brasG: [6, 8], cou: [0, 6, 7]}, ex: "sourire_coin"} as Act, {q: "romy", pos: [-2.5, 0, -1.7], lacet: -6, a: {brasD: [10, 8], brasG: [6, 8], cou: [0, -6, -7]}, ex: "sourire"} as Act], sujet: [-1.7, 4.1, -1.7], rayon: 3.5, st: 1000},
	// ================================================ ligne 4 : le deal
	"5a": {lieu: "cbCafe", ...gp(MALL, 2.7, 96, 54, 34, 2.5), props: {mallette: 1}, zoom: 0.22, roulis: -4},
	"5b": {lieu: "cbCafe", ...gp(tete(C.ines, true, 0.96), 8, 80, 16, 30), props: {mallette: 1}, acts: [cI([[0, "moue"], [0.3, "sourire"]]), cD("neutre")], sujet: tete(C.ines, true, 0.96), rayon: 2.4, roulis: 4},
	"5c": {lieu: "cbCafe", ...gp(tete(C.dorian, true), 6.3, -72, 3, 17, 4), props: {mallette: 1}, acts: [cD("neutre"), cI("sourire")], sujet: tete(C.dorian, true), rayon: 2, bulle: "UN *MILLION*…", zoom: 0.22, roulis: 0, st: 1580},
	"5d": {lieu: "cbCafe", ...gp([0, 3.9, 4.6], 10, 180, 6, 42, 2), props: {mallette: 1},
		acts: [cI("sourire", {pos: [-1.8, 0, 4.6], a: {...pose("assis"), brasD: [84, -12, 8, 0, 0], brasG: [46, 8, 26, 6, 0]}}), cD("sourire_coin", {pos: [1.8, 0, 4.6], a: {...pose("assis"), brasD: [84, 12, 8, 0, 0], brasG: [46, 8, 26, 6, 0]}})],
		monde: <><group position={[0, 3.42, 4.5]}><mesh material={mat("#fde4b2", 0.7)}><boxGeometry args={[1.0, 0.55, 0.5]} /></mesh></group></>, sujet: [0, 3.8, 4.6], rayon: 3, zoom: 0.14, roulis: 4},
	"5e": {lieu: "cbCafe", ...gp(tete(C.ines, true, 0.96), 7.6, 70, 12, 28), props: {mallette: 1}, acts: [cI("rire"), cD("sourire_coin")], sujet: tete(C.ines, true, 0.96), rayon: 2.4, roulis: -4},
	// ================================================ ligne 5 : le lendemain, la chambre
	"6a": {lieu: "cbChambre", ...VUE.hLarge, props: {reflet: false}, acts: [hR("neutre"), hD("neutre")], sujet: [-2.6, 3.6, -0.4], rayon: 4, sens: "arriere", zoom: 0.07, roulis: -3},
	"6tel": {tel: ({tl}) => <EcranTel t={tl} type="messages" contact="Romy" heure="19:12" penche={-7} messages={[{de: "lui", t: 0.05, texte: "Hâte d'être à ta fête demain 🥰"}, {de: "lui", t: 0.28, texte: "T'as pas oublié mon cadeau ?"}, {de: "moi", t: 0.5, texte: "Jamais 🙂"}]} />, st: 1500},
	"6b": {lieu: "cbChambre", ...gp([-7.0, 2.85, 2.0], 3.8, 70, 22, 36, 3), props: {reflet: false, sac: true},
		monde: ({tl}) => {const k = lis(k01(tl, 0.02, 0.42));
			return <><group position={[-7.2, 2.42 + 1.0 * (1 - k) + 0.1, 2.25]} rotation={[0, 0.4, 0]}><Collyre s={0.9} /></group><group position={[-7.2, 3.3 + 1.0 * (1 - k), 2.25]} scale={0.7}><MainBloc /></group></>;}, zoom: 0.2, roulis: 4},
	"6c": {lieu: "cbChambre", ...VUE.hDorian, props: {reflet: false}, acts: [hD("neutre")], sujet: tete(CH.dorian, true), rayon: 2.4, roulis: 0},
	"6d": {lieu: "cbChambre", ...gp(tete(CH.romy, true, 0.96), 5.0, -4, 8, 40, 2), props: {reflet: false}, acts: [hR("neutre", {lacet: -35, a: {...ASSIS, brasD: [102, -14, 104, 0, 0]}}), hD("neutre")], sujet: tete(CH.romy, true, 0.96), rayon: 2.4, roulis: -4},
	// ================================================ lignes 6 et 7 : « T'es bizarre ce soir, toi. » « Moi ? Je suis toujours bizarre. »
	"7a": {lieu: "cbChambre", de: [-1.2, 4.6, 5.9], vers: [-1.2, 3.9, -1.7], fov: 54, flou: 1, props: {reflet: false},
		acts: [hD("neutre", {pos: [-0.35, 0, -1.7], lacet: -90, a: {...ASSIS, cou: [0, 0, -4]}}), {q: "romy", pos: [-2.2, 0, -1.7], lacet: 90, a: {brasD: [86, 6, 50, 0, 0], brasG: [8, 8]}, ex: "neutre"}], sujet: [-1.2, 3.9, -1.7], rayon: 3, roulis: 4},
	"7b": {lieu: "cbChambre", ...VUE.hDorian, props: {reflet: false}, acts: [hD([[0, "neutre"], [0.45, "moue"]], {nod: 0.9})], sujet: tete(CH.dorian, true), rayon: 2.4, roulis: -4},
	"8a": {lieu: "cbChambre", ...gp(tete(CH.dorian, true), 6.2, -56, 4, 34), props: {reflet: false}, acts: [hD("sourire_coin")], sujet: tete(CH.dorian, true), rayon: 2.4, roulis: 4},
	"8b": {lieu: "cbChambre", ...gp(tete([-2.2, 0, -1.7], false, 0.96), 5.6, 62, 6, 40), props: {reflet: false}, acts: [hD("neutre", {pos: [-0.35, 0, -1.7], lacet: -90}), {q: "romy", pos: [-2.2, 0, -1.7], lacet: 92, a: {brasD: [20, 8, 30], brasG: [8, 8], cou: [-18, 0, 4]}, ex: [[0, "neutre"], [0.35, "sourire"]]}], sujet: tete([-2.2, 0, -1.7], false, 0.96), rayon: 2.4, roulis: -4},
	// ================================================ ligne 8 : la fête
	"9a": {lieu: "cbFete", ...VUE.fGrue, props: {micro: true}, acts: [fR("sourire"), fI("sourire"), ...foule(28, "sourire")], sujet: [0, 4, -4], rayon: 9, sens: "arriere", zoom: 0.07, roulis: 3},
	"9b": {lieu: "cbFete", de: [-5, 2.6, 9], vers: [0, 7.4, -3], fov: 60, flou: 0, props: {micro: true}, acts: foule(26, "sourire"), sujet: [0, 5, -2], rayon: 8, roulis: -4},
	"9c": {lieu: "cbFete", de: [0.5, 4.6, -3], vers: [0, 7.2, -14.8], fov: 46, flou: 0.6, props: {micro: true}, acts: [fR("sourire"), fI("sourire"), ...foule(6, "sourire", undefined, 26)], sujet: [0, 7, -14], rayon: 4, zoom: 0.2, roulis: 4},
	"9d": {lieu: "cbFete", ...gp([tg[0], 3.9, tg[2]], 9, -25, 2, 32, 1.5), a: orb([tg[0], 3.9, tg[2]], 8.2, -25, 24).de, aVers: [tg[0], 4.6, tg[2]], props: {gateau: 0}, sujet: [tg[0], 4.2, tg[2]], rayon: 3, zoom: 0, roulis: 3},
	"9e": {lieu: "cbFete", ...gp([tg[0], 5.0, tg[2]], 3.6, -10, 10, 26, 3), props: {gateau: 0}, sujet: [tg[0], 5.0, tg[2]], rayon: 1.6, zoom: 0.22, roulis: -5},
	"9f": {lieu: "cbFete", ...VUE.fInes, acts: [fI("sourire"), ...foule(12, "sourire")], sujet: tete(F.ines, false, 0.96), rayon: 2.4, roulis: -3},
	"9g": {lieu: "cbFete", de: [F.ines[0] + 0.1, 4.6, F.ines[2] - 0.2], vers: [0, 4.8, -11.4], fov: 46, flou: 0.8, props: {micro: true}, hud: true, sujet: [0, 4.6, -11], rayon: 5, sens: "arriere", zoom: 0.06, roulis: 5, derive: 0.06},
	// ================================================ ligne 9 : « J'ai pris le micro. »
	"10a": {lieu: "cbFete", de: [4.2, 2.8, -2.2], vers: [0.7, 4.4, -10], fov: 46, flou: 1, props: {micro: true},
		acts: [{q: "dorian", pos: ({tl}) => [0.8, 1 * lis(k01(tl, 0.25, 0.65)), -8.0 - 2.9 * k01(tl, 0, 0.8)], lacet: 4, a: ({tl}) => poser(marcheFiere(tl * 1.3)), ex: "sourire_coin", parties: []} as Act], sujet: [0.7, 5, -10], rayon: 3, roulis: 4},
	"10b": {lieu: "cbFete", ...gp(tete(F.dorianMicro), 7.4, 35, 2, 28, 4), props: {micro: true}, acts: [fD("clin", {a: BRAS, objD: undefined})], sujet: tete(F.dorianMicro), rayon: 2.2, roulis: 0, zoom: 0.12},
	"10c": {lieu: "cbFete", ...gp(tete(F.dorianMicro), 7.4, 38, 8, 38, 1), props: {micro: false}, acts: [fD("neutre", {objD: <MicroMain angle={-8} />})], sujet: tete(F.dorianMicro), rayon: 2.6, roulis: 4},
	// ================================================ ligne 10 : « Romy… c'est fini. Je te quitte. »
	"11a": {lieu: "cbFete", ...VUE.fMicro, props: {micro: false}, acts: [fD("neutre", {fige: "moue"})], sujet: tete(F.dorianMicro), rayon: 2.4, roulis: -3},
	"11b": {lieu: "cbFete", ...VUE.fRomy, props: {micro: false}, acts: [fR("sourire"), fI("sourire"), ...foule(10, "sourire")], sujet: tete(F.romy, false, 0.96), rayon: 2.4, roulis: 3},
	"11c": {lieu: "cbFete", ...gp(tete(F.dorianMicro), 8, 25, 3, 28), props: {micro: false}, acts: [fD("agace", {fige: "moue"})], sujet: tete(F.dorianMicro), rayon: 2.4, roulis: 4},
	"11c2": {lieu: "cbFete", ...gp(tete(F.dorianMicro), 7.2, 45, 2, 26), props: {micro: false}, acts: [fD("agace")], sujet: tete(F.dorianMicro), rayon: 2.4, roulis: -4},
	"11d": {lieu: "cbFete", ...gp(tete(F.romy, false, 0.96), 8, 168, 4, 28), props: {micro: false}, acts: [fR([[0, "neutre"], [0.2, "choc"]]), fI("sourire"), ...foule(10, "sourire")], sujet: tete(F.romy, false, 0.96), rayon: 2.4, roulis: 3},
	"11e1": {lieu: "cbFete", ...gp(tete(F.dorianMicro), 7.6, 35, 2, 20), props: {micro: false}, acts: [fD("agace")], sujet: tete(F.dorianMicro), rayon: 2.2, roulis: 4, zoom: 0.14},
	"11e2": {lieu: "cbFete", ...gp(tete(F.dorianMicro), 6.8, 35, 2, 18), props: {micro: false}, acts: [fD("agace", {fige: "moue"})], sujet: tete(F.dorianMicro), rayon: 2.2, roulis: 0, zoom: 0.14, st: 1580},
	"11f": {lieu: "cbFete", de: [4.5, 8.6, -13.5], vers: [-1, 2.4, 5], fov: 52, flou: 0.6, ...FETE_SIL, acts: [fR("choc"), fI("choc"), ...foule(30, "choque")], sujet: [2.2, 4.4, -5.2], rayon: 6, sens: "arriere", zoom: 0.06, roulis: 3},
	"11g": {lieu: "cbFete", ...gp(tete(F.romy, false, 0.96), 6.2, 165, 4, 18), ...FETE_SIL, acts: [fR("choc"), ...foule(8, "choque")], sujet: tete(F.romy, false, 0.96), rayon: 2.2, zoom: 0.18, roulis: 0, st: 1580},
	// ================================================ lignes 11 et 12 : Romy pleure, « je mérite mieux »
	"12a": {lieu: "cbFete", ...gp(tete(F.romy, false, 0.96), 8.6, 165, 4, 28), ...FETE_SIL, acts: [fR([[0, "choc"], [0.5, "triste"]]), ...foule(8, "choque")], sujet: tete(F.romy, false, 0.96), rayon: 2.4, roulis: -4},
	"12b": {lieu: "cbFete", ...gp(tete(F.dorianMicro), 8.4, 64, 3, 28), ...FETE_SIL, acts: [fD("neutre", {fige: "moue"})], sujet: tete(F.dorianMicro), rayon: 2.4, roulis: 3},
	"12c": {lieu: "cbFete", ...gp(tete(F.romy, false, 0.96), 7.6, 160, 4, 26), ...FETE_SIL, acts: [fR("pleurs"), ...foule(8, "choque")], sujet: tete(F.romy, false, 0.96), rayon: 2.4, roulis: 4},
	"13a": {lieu: "cbFete", ...gp(tete(F.dorianMicro), 8, 30, 3, 28), ...FETE_SIL, acts: [fD("neutre", {fige: "moue"})], sujet: tete(F.dorianMicro), rayon: 2.4, roulis: -4},
	"13b": {lieu: "cbFete", de: [-5.4, 5.0, -8.4], vers: [-5.4, 4.6, -2], fov: 40, flou: 1, ...FETE_SIL, acts: DEUX("surpris"), sujet: [-5.4, 4.4, -2], rayon: 3, roulis: 5},
	"13c": {lieu: "cbFete", ...gp(tete(F.dorianMicro), 7.2, 38, 2, 26), ...FETE_SIL, acts: [fD("moue", {fige: "neutre"})], sujet: tete(F.dorianMicro), rayon: 2.4, roulis: 3},
	"13d": {lieu: "cbFete", ...gp(tete(F.romy, false, 0.96), 7.2, 165, 4, 26), ...FETE_SIL, acts: [fR("pleurs"), ...foule(8, "choque")], sujet: tete(F.romy, false, 0.96), rayon: 2.4, roulis: -4},
	"13e": {lieu: "cbFete", de: [-3.6, 4.7, -4.4], vers: [0.2, 4.5, -10], fov: 38, flou: 0.8, ...FETE_SIL, hud: true,
		acts: [fD("neutre", {fige: "moue", a: {brasG: [48, 28, 98, 10, 0], brasD: [6, 8], cou: [-2, 0, 0]}, objD: undefined, objG: <MicroMain roule={180} />}), fR("pleurs", {pos: [-1.0, 0, -6.4], lacet: 150}), ...foule(10, "choque")], sujet: [0, 4.6, -9], rayon: 5, roulis: 5, derive: 0.06},
	// ================================================ ligne 13 : le mascara, la course, le gâteau
	"14a0": {lieu: "cbFete", ...gp(tete(F.romy, false, 0.96), 8.6, 165, 4, 30), ...FETE_SIL, acts: [fR("pleurs"), ...foule(8, "choque")], sujet: tete(F.romy, false, 0.96), rayon: 2.4, roulis: 4},
	"14a": {lieu: "cbFete", ...gp(tete(F.romy, false, 0.96), 6.0, 165, 4, 17), ...FETE_SIL, acts: [fR("pleurs")], sujet: tete(F.romy, false, 0.96), rayon: 2.2, zoom: 0.2, roulis: 0, st: 1580},
	"14b": {lieu: "cbFete", de: [-1, 5.6, 13.6], vers: [1, 3, -2], fov: 52, flou: 0.6, ...FETE_SIL,
		acts: [{q: "romy", pos: ({tl}) => [2.2 - 1.0 * k01(tl, 0.25, 1.2), 0, -5.2 + 11 * k01(tl, 0.32, 1.2)], lacet: ({tl}) => 180 - 180 * lis(k01(tl, 0.2, 0.36)) + 4, a: ({tl}) => cles(tl, [{u: -99, a: (y) => ({brasD: [112, -10, 118, 0, 0], brasG: [112, -10, 118, 0, 0], taille: [16 + 3 * sin(tl * 38), 0, 0], cou: [22, 0, 0]})}, {u: 0.3, d: 0.1, c: "claque", a: () => poseEn("courir", tl)}]), ex: "pleurs", parties: []} as Act, ...foule(24, "choque", undefined, 4)], sujet: [1, 4, 0], rayon: 8, roulis: -5},
	"14c": {lieu: "cbFete", de: [0.2, 4.8, -12], vers: [0.2, 3.4, 6], fov: 46, flou: 0.6, ...FETE_SIL,
		acts: [{q: "romy", pos: ({tl}) => [0.4, 0, -2 + 12 * k01(tl, 0, 0.9)], lacet: 0, a: ({tl}) => poseEn("courir", tl), ex: "pleurs", parties: []} as Act, ...foule(34, "choque", undefined, 2)], sujet: [0.4, 4, 2], rayon: 8, roulis: 4},
	"14d": {lieu: "cbFete", ...gp([6.0, 3.5, -5.8], 9, -40, 10, 38, 1.5), props: {fete: 0, micro: false, gateau: 0}, ecl: ECL_CB.feteSilence,
		acts: [{q: "romy", pos: ({tl}) => [3.0 + 3.0 * k01(tl, 0, 0.5), 0, -6.0], lacet: 90, a: ({tl}) => poseEn("courir", tl), ex: "pleurs", parties: []} as Act], sujet: [6.0, 3.6, -5.8], rayon: 3, roulis: 5},
	"14e": {lieu: "cbFete", ...gp([6.0, 3.5, -5.8], 9, -40, 10, 38, 1.5), ecl: ECL_CB.feteSilence, props: ({tl}) => ({fete: 0, micro: false, gateau: lis(k01(tl, 0.05, 0.6))}),
		acts: [{q: "romy", pos: ({tl}) => [6.0 - 0.8 * k01(tl, 0, 0.6), 0, -6.0 - 2.5 * k01(tl, 0.1, 0.8)], lacet: ({tl}) => 90 - 100 * k01(tl, 0.1, 0.8), a: ({tl}) => poseEn("courir", tl), ex: "pleurs", parties: []} as Act], sujet: [6.0, 3.6, -5.8], rayon: 3, roulis: -5},
	"14f": {lieu: "cbFete", ...gp([5.75, 0.2, -1.75], 3.4, -30, 36, 36, 2.5), ecl: ECL_CB.feteSilence, props: {fete: 0, micro: false, gateau: 2}, sujet: [5.75, 0.2, -1.75], rayon: 2, zoom: 0.2, roulis: 4},
	"14g": {lieu: "cbFete", de: [-1, 5, -2.5], vers: [0, 3, 14], fov: 42, flou: 0.6, ...FETE_SIL,
		acts: [{q: "romy", pos: ({tl}) => [0.3, 0, 4 + 10.5 * k01(tl, 0, 0.9)], lacet: 0, a: ({tl}) => poseEn("courir", tl), ex: "pleurs", parties: []} as Act, ...foule(20, "choque", undefined, 4)], sujet: [0.3, 4, 10], rayon: 8, roulis: -4},
	// ================================================ lignes 14 à 17 : Inès applaudit, la mallette, la sortie
	"15a": {lieu: "cbFete", ...gp(tete(F.ines, false, 0.96), 9.4, 168, 4, 38), ...FETE_SIL, acts: [{q: "ines", pos: F.ines, lacet: 180, a: ({t, tl}) => ({...sautille(t, 3, 2.2), brasD: [60, 6 - 8 * Math.abs(sin(tl * 13)), 76, 0, 0], brasG: [60, -6 + 8 * Math.abs(sin(tl * 13)), 76, 0, 0], taille: [16 + 9 * sin(t * 9), 0, 3 * sin(t * 4.5)], cou: [-8, 4 * sin(t * 4.5), 0]}), ex: "rire"} as Act, ...foule(10, "choque")], sujet: [F.ines[0], 3.4, F.ines[2]], rayon: 3, roulis: 4},
	"15b": {lieu: "cbFete", de: [4.5, 8.6, -13.5], vers: [-1, 2.4, 5], fov: 52, flou: 0.6, ...FETE_SIL, acts: [fI("rire", {a: ({tl}) => ({brasD: [60, 6 - 8 * Math.abs(sin(tl * 9)), 76, 0, 0], brasG: [60, -6 + 8 * Math.abs(sin(tl * 9)), 76, 0, 0]}), objD: undefined}), ...foule(34, "choque", F.ines)], sujet: [-1, 4.4, -3], rayon: 6, roulis: -4},
	"15c": {lieu: "cbFete", ...gp(tete(F.ines, false, 0.96), 7.4, 170, 4, 26), ...FETE_SIL, acts: [{q: "ines", pos: F.ines, lacet: 180, a: ({t, tl}) => ({...sautille(t, 3, 1.0), brasD: [60, 6 - 5 * Math.abs(sin(tl * 5)), 76, 0, 0], brasG: [60, -6 + 5 * Math.abs(sin(tl * 5)), 76, 0, 0], taille: [8 + 4 * sin(t * 5), 0, 0], cou: [6, 0, 0]}), ex: "sourire"} as Act, ...foule(8, "colere")], sujet: tete(F.ines, false, 0.96), rayon: 2.4, roulis: 4, zoom: 0.2},
	"16a": {lieu: "cbFete", ...gp([-0.2, 4.0, -9.8], 12, 84, 6, 36), ...FETE_SIL,
		acts: [{q: "ines", pos: [-1.2, 0, -8.4], lacet: 180, a: {brasD: [30, 4, 20, 0, 0], brasG: [6, 8]}, ex: "sourire", objD: <Mallette cadre="main" />} as Act, {q: "dorian", pos: [0.7, 1, -10.9], lacet: 0, a: BRAS, ex: "neutre"} as Act], sujet: [-0.2, 4.0, -9.8], rayon: 4, roulis: -4},
	"16b": {lieu: "cbFete", ...gp(tete([0.7, 1, -10.9]), 8, -62, 4, 30), ...FETE_SIL, acts: [{q: "dorian", pos: [0.7, 1, -10.9], lacet: 0, a: BRAS, ex: "sourire_coin"} as Act], sujet: tete([0.7, 1, -10.9]), rayon: 2.4, roulis: 3},
	"17a": {lieu: "cbFete", ...gp([-1.1, 2.9, -10.3], 5.4, -78, 6, 40, 2.5), ...FETE_SIL,
		acts: [{q: "dorian", pos: [0.0, 1, -10.4], lacet: 20, a: {brasD: [6, 8], brasG: [6, 8]}, ex: "neutre", objD: <Mallette cadre="main" />} as Act], sujet: [-1.1, 2.9, -10.3], rayon: 2.4, zoom: 0.16, roulis: -4},
	"17b": {lieu: "cbFete", de: [0.2, 4.4, 2.6], vers: [0.5, 4.2, -5.5], fov: 40, flou: 0.8, ...FETE_SIL, a: [0.2, 4.4, 4.8],
		acts: [{q: "dorian", pos: ({tl}) => [0.5, 0, -7.8 + 9 * k01(tl, 0, 1.5)], lacet: 0, a: ({tl}) => ({...poser(marcheFiere(tl * 1.1)), brasD: [3, 9]}), ex: "neutre", objD: <Mallette cadre="main" />, parties: []} as Act, ...foule(34, "colere", undefined, 2)], sujet: [0.5, 4.2, -3], rayon: 8, roulis: -4, fixe: true},
	"17c": {lieu: "cbFete", de: [2.0, 4.9, -8.6], vers: [2.0, 4.5, -2.4], fov: 40, flou: 1, ...FETE_SIL, acts: [fgA(11, [1.4, 0, -4.0], 180, "colere"), fgA(15, [3.0, 0, -3.9], 180, "colere")], sujet: [2.2, 4.5, -4], rayon: 3, roulis: -5},
	"17d": {lieu: "cbFete", de: [0, 4.6, 6.2], vers: [0, 4.2, 15], fov: 40, flou: 0.6, ...FETE_SIL,
		acts: [{q: "dorian", pos: ({tl}) => [0.4, 0, 9.2 + 6.2 * k01(tl, 0, 1)], lacet: 0, a: ({tl}) => ({...poser(marcheFiere(tl * 1.2)), brasD: [3, 9]}), ex: "neutre", objD: <Mallette cadre="main" />, parties: []} as Act], sujet: [0.4, 4.4, 12], rayon: 5, roulis: 4},
	// ================================================ ligne 17 : dehors, la limousine
	"18a": {monde: LAMPE_RUE, lieu: "cbRue", de: [-15, 5.4, -8.6], vers: [-1.6, 2.8, -2.6], fov: 50, flou: 0, props: {porte: 1}, sujet: [R.seuil[0], 3, R.seuil[2]], rayon: 4, roulis: 4},
	"18b": {monde: LAMPE_RUE, lieu: "cbRue", de: [-14, 4.8, 0.6], vers: [-3, 2.6, -3.4], fov: 44, flou: 0.8, props: {porte: 1},
		acts: [fgA(60, [-1.6, 0, -4.6], 90, "neutre", {a: {brasD: [3, 9], brasG: [48, 20, 10, 0, 0]}})], sujet: [-2.4, 3.6, -4.4], rayon: 3, roulis: -4},
	"18c": {monde: LAMPE_RUE, lieu: "cbRue", de: [-13, 4.2, -9.4], vers: [0, 2.2, -1], fov: 50, flou: 0, props: ({tl}) => ({porte: 1 - 0.75 * k01(tl, 0.35, 0.8)}),
		acts: [{q: "dorian", pos: ({tl}) => [-3.0, 0, -4.2 + 1.6 * k01(tl, 0, 0.6)], lacet: 10, a: ({tl}) => ({...poser(marcheFiere(tl * 1.2)), brasD: [3, 9]}), ex: "neutre", objD: <Mallette cadre="main" />, parties: []} as Act], sujet: [-3, 2.6, -3], rayon: 4, roulis: 5},
	// ================================================ ligne 18 : le retournement
	"19a": {lieu: "cbLimo", de: [-2.2, 4.0, 2.6], vers: [1.0, 3.2, -4.7], fov: 40, flou: 1.5,
		acts: [lR("sourire", {a: {...ASSIS, brasD: [48, -12, 74, 0, 0]}, objD: <group position={[0, -0.2, 0.55]} rotation={[0.3, 0, 0]}><Collyre s={2.2} /></group>}), lD("sourire_coin")], sujet: tete(LM.romy, true, 0.96), rayon: 3, roulis: 3,
		monde: <group position={LM.mallette} rotation={[0, -Math.PI / 2, 0]}><Mallette ouvert={0} /></group>},
	"19b": {lieu: "cbLimo", ...gp(tete(LM.romy, true, 0.96), 5.8, -16, 4, 26, 2.5), st: 1580,
		acts: [lR([[0, "sourire"], [0.18, "clin"]])], monde: <group position={[LM.romy[0] - 0.15, 2.95, LM.romy[2] + 1.6]} rotation={[0.2, 0.3, -0.6]}><Collyre s={1.2} /></group>, sujet: tete(LM.romy, true, 0.96), rayon: 2.2, zoom: 0.14, roulis: 4},
	"19c": {lieu: "cbLimo", ...VUE.lRomy, acts: [lR("sourire"), lD("sourire_coin")], sujet: tete(LM.romy, true, 0.96), rayon: 2.2, roulis: -4},
	"20a": {lieu: "cbLimo", de: [0.2, 4.7, 3.9], vers: [0, 2.6, -4.7], fov: 52, flou: 1, acts: [lR("sourire"), lD("sourire_coin")], sujet: [0, 3.5, -4.7], rayon: 3.2, roulis: -4,
		monde: <group position={LM.mallette}><Mallette ouvert={1} lueur={2} /></group>},
	"20b": {lieu: "cbLimo", ...gp([0, 1.4, -4.85], 3.6, 12, 55, 36, 2.5), sujet: [0, 1.4, -4.85], rayon: 2, roulis: 4, zoom: 0.2,
		monde: <group position={LM.mallette}><Mallette ouvert={1} lueur={2} /></group>},
	"20c1": {tel: ({tl}) => <EcranTel t={tl} type="virement" montant={500000} destinataire="Romy" heure="21:58" penche={7} />, st: 1640},
	"20c2": {tel: ({tl}) => <EcranTel t={tl + 0.85} type="virement" montant={500000} destinataire="Romy" heure="21:58" penche={-6} />, st: 1640},
	"21a": {lieu: "cbLimo", ...gp(tete(LM.romy, true, 0.96), 8, -18, 4, 30), acts: [lR([[0, "neutre"], [0.4, "sourire"]]), lD("sourire_coin")], sujet: tete(LM.romy, true, 0.96), rayon: 2.2, roulis: 4},
	"21b": {lieu: "cbLimo", ...VUE.lDorian, acts: [lD("sourire_coin", {nod: 0.18}), lR("sourire")], sujet: tete(LM.dorian, true), rayon: 2.2, roulis: -4},
	"22a1": {lieu: "cbLimo", ...gp(tete(LM.dorian, true), 7.4, 18, 4, 20), acts: [lD("sourire_coin"), lR("sourire")], sujet: tete(LM.dorian, true), rayon: 2.2, zoom: 0.14, roulis: 3, st: 1580},
	"22a2": {lieu: "cbLimo", ...gp(tete(LM.dorian, true), 6.6, 18, 4, 18), acts: [lD("sourire_coin")], sujet: tete(LM.dorian, true), rayon: 2.2, zoom: 0.14, roulis: 0, st: 1580},
	// ================================================ montage-récompense muet
	"M1a": {lieu: "cbLimo", ...VUE.lLarge, acts: [lR("sourire", {a: ({tl}) => ({...ASSIS, brasD: [40 + 24 * k01(tl, 0, 0.35), -14, 60, 0, 0]}), objD: <group position={[0, -0.3, 0.5]}><Canette /></group>}),
		lD("sourire_coin", {a: ({tl}) => ({...ASSIS, brasD: [40 + 24 * k01(tl, 0, 0.35), 14, 60, 0, 0]}), objD: <group position={[0, -0.3, 0.5]}><Canette c="#2a7be0" /></group>})], sujet: [0, 3.5, -4.7], rayon: 4, roulis: 3},
	"M1b": {lieu: "cbLimo", ...gp(tete(LM.romy, true, 0.96), 7.6, -20, 6, 28), acts: [lR("sourire"), lD("sourire_coin")], sujet: tete(LM.romy, true, 0.96), rayon: 2.2, roulis: -4},
	"M2a": {lieu: "cbLimo", ...VUE.lLarge, acts: [lR("sourire", {a: {...ASSIS, brasD: [150, -20, 20, 0, 0], brasG: [150, 20, 20, 0, 0]}}), lD("sourire_coin")], sujet: [0, 3.5, -4.7], rayon: 4, roulis: -4,
		monde: ({tl}) => <Billets p0={[1.5, 3.9, -4.3]} age={tl} />},
	"M2b": {lieu: "cbLimo", ...gp(tete(LM.romy, true, 0.96), 7.6, -16, 6, 28), acts: [lR("sourire")], sujet: tete(LM.romy, true, 0.96), rayon: 2.2, roulis: 4,
		monde: ({tl}) => <Billets p0={[1.5, 3.9, -4.3]} age={tl + 0.5} />},
	"M3a": {lieu: "cbFete", de: [-9.6, 4.8, -13], vers: [-3.4, 3.8, -5.0], fov: 46, flou: 0.8, ...FETE_SIL, props: {fete: 0, micro: false, gateau: 2}, acts: [fI("sourire")], sujet: [-3.4, 4, -5], rayon: 4, sens: "arriere", zoom: 0.07, roulis: 3},
	"M3b": {lieu: "cbFete", ...VUE.fInes, ...FETE_SIL, acts: [fI("sourire")], sujet: tete(F.ines, false, 0.96), rayon: 2.4, roulis: -4},
	"M4a": {monde: LAMPE_RUE, lieu: "cbRue", de: [-13, 4.2, -9.4], vers: [0, 2.2, -1], fov: 50, flou: 0, props: ({tl}) => ({porte: 0.25 * (1 - k01(tl, 0, 0.3))}), sujet: [-3, 2.6, -3], rayon: 4, roulis: 3},
	"M4b": {monde: LAMPE_RUE, lieu: "cbRue", de: [-16, 3.2, 4.6], vers: [2, 2.2, 0.2], fov: 44, flou: 0, props: {porte: 0}, sujet: [-3, 2.6, 0], rayon: 4, sens: "arriere", zoom: 0.12, roulis: -3},
	"M5a": {lieu: "cbFete", ...gp([5.75, 0.25, -1.75], 3.8, -28, 38, 36, 2.5), ...FETE_SIL, props: {fete: 0, micro: false, gateau: 2}, sujet: [5.75, 0.25, -1.75], rayon: 2, zoom: 0.2, roulis: 4},
	"M5b": {lieu: "cbFete", ...gp(tete(F.ines, false, 0.96, 0.3), 8.4, 190, 4, 28), ...FETE_SIL, props: {fete: 0, micro: false, gateau: 2}, sujet: tete(F.ines, false, 0.96), rayon: 2.2, zoom: 0.16, roulis: 0, st: 1560,
		acts: [{q: "ines", pos: F.ines, lacet: 180, a: {brasD: [6, 8], brasG: [6, 8]}, ex: "sourire"} as Act], monde: <group position={[F.ines[0] - 1.0, 3.1, F.ines[2] - 0.7]} rotation={[0, Math.PI, 0]}><FigurineSucre qui="romy" casse={0.4} ech={0.13} /></group>},
};

// ---- scènes ajoutées après le calage sur la voix réelle (plans coupés pour tenir un plan médian de ~0,65 s)
SCENES["5a2"] = {lieu: "cbCafe", ...gp(MALL, 3.0, 150, 30, 34, 2.5), props: {mallette: 1}, zoom: 0.22, roulis: -4};
{const vieux5b = SCENES["5b"]; SCENES["5b2"] = vieux5b; SCENES["5b"] = {...SCENES["1c"], acts: [cD([[0, "neutre"], [0.2, "sourire_coin"]]), cI("sourire")], roulis: -4};}
SCENES["9d2"] = {lieu: "cbFete", ...gp([tg[0], 3.3, tg[2]], 6.6, -32, 6, 36, 1.5), props: {gateau: 0}, sujet: [tg[0], 3.6, tg[2]], rayon: 3, zoom: 0.2, roulis: -4};
SCENES["9e2"] = {lieu: "cbFete", ...gp([tg[0], 4.8, tg[2]], 3.0, 52, 22, 28, 3), props: {gateau: 0}, sujet: [tg[0], 5.0, tg[2]], rayon: 1.6, zoom: 0.2, roulis: 5};
SCENES["9f2"] = {lieu: "cbFete", ...gp(tete(F.ines, false, 0.96), 6.4, 198, 4, 28), acts: [fI("sourire"), ...foule(8, "sourire")], sujet: tete(F.ines, false, 0.96), rayon: 2.4, roulis: 4};
SCENES["13b2"] = {...SCENES["11f"]};
SCENES["14a0b"] = {...SCENES["12b"], roulis: -4};
SCENES["14a0c"] = {...SCENES["11f"], roulis: 4};
SCENES["14a2"] = {st: 1580, lieu: "cbFete", ...gp([F.romy[0], 4.0, F.romy[2]], 6.0, 158, 10, 18), ...FETE_SIL, acts: [fR("pleurs")], sujet: [F.romy[0], 4.0, F.romy[2]], rayon: 2.2, zoom: 0.14, roulis: 0};
SCENES["17a2"] = {lieu: "cbFete", ...gp([-1.7, 1.5, -10.2], 3.6, -62, 6, 40, 2.5), ...FETE_SIL,
	acts: [{q: "dorian", pos: [0.0, 1, -10.4], lacet: 20, a: {brasD: [14, 6, 10, 0, 0], brasG: [6, 8]}, ex: "neutre", objD: <Mallette cadre="main" />} as Act], sujet: [-1.7, 1.8, -10.2], rayon: 2.4, zoom: 0.16, roulis: 4};
SCENES["18a2"] = {monde: LAMPE_RUE, lieu: "cbRue", de: [-8, 3.4, 5.2], vers: [-1, 2.4, -2.6], fov: 50, flou: 0, props: {porte: 1}, sujet: [-3, 2.6, -3], rayon: 4, roulis: -4};
SCENES["20c"] = {tel: ({tl}) => <EcranTel t={tl * 1.35 + 0.05} type="virement" montant={500000} destinataire="Romy" heure="21:58" penche={7} />, st: 1500};
SCENES["21c"] = {...SCENES["21a"], ...gp(tete(LM.romy, true, 0.96), 7.4, -24, 4, 28), acts: [lR([[0, "neutre"], [0.3, "sourire"]]), lD("sourire_coin")], roulis: -4};
SCENES["21d"] = {...SCENES["21b"], acts: [lD("sourire_coin", {nod: 0.15}), lR("sourire")], roulis: 4};
SCENES["21b"] = {...SCENES["21b"], acts: [lD([[0, "neutre"], [0.3, "sourire_coin"]], {nod: 0.3}), lR("sourire")]};
SCENES["21a"] = {...SCENES["21a"], acts: [lR("neutre"), lD("sourire_coin")]};

// ---------------------------------------------------------------- plan courant
type Plan = {n: string; t: number; fin: number; sc: Sc; fx?: (typeof JALONS)[number]["fx"]; i: number};
const PLANS: Plan[] = JALONS.map((j, i) => {
	const sc = SCENES[j.n]; if (!sc) throw new Error("scène absente : " + j.n);
	return {n: j.n, t: j.t, fin: i + 1 < JALONS.length ? JALONS[i + 1].t : T_FIN, sc, fx: j.fx, i};
});
// ---------------------------------------------------------------- Dorian : une expression nouvelle à chaque plan, une autre à mi-plan si le plan dure > 0,7 s (v2)
const SET_PRE = ["sourire_coin", "moue", "agace", "sourire_leger", "sourire"], SET_FROID = ["neutre", "moue", "agace"], SET_POST = ["sourire_coin", "sourire", "agace", "clin"];
const setDe = (t: number) => t < L(10) - 0.4 ? SET_PRE : t < L(18) - 0.05 ? SET_FROID : SET_POST;
const memoD = new Map<string, string | null>();
const acteDorian = (idx: number): Act | null => {
	const p = PLANS[idx]; if (!p || !p.sc.acts) return null;
	const acts = apl(p.sc.acts, {t: p.t, tl: 0, k: 0, dur: p.fin - p.t, f: Math.round(p.t * 30), i: idx, serre: false});
	return acts.find((x) => x.q === "dorian") ?? null;
};
const suivante = (set: string[], e: string, pas: number) => {const k = set.indexOf(e); return set[((k < 0 ? 0 : k) + pas) % set.length];};
const premiereEx = (idx: number): string | null => {
	const key = "f" + idx; if (memoD.has(key)) return memoD.get(key)!;
	const a = acteDorian(idx); let r: string | null = null;
	if (a) {
		const e = exAt(a.ex ?? "neutre", 0), prev = derniereEx(idx - 1), set = setDe(PLANS[idx].t);
		r = prev !== null && e === prev ? suivante(set, e, 1 + (idx % 2)) : e;
		if (r === e && prev !== null && e === prev) r = suivante(set, e, 1);
	}
	memoD.set(key, r); return r;
};
const derniereEx = (idx: number): string | null => {
	for (let j = idx; j >= Math.max(0, idx - 3); j--) {
		const key = "l" + j; if (memoD.has(key)) {const v = memoD.get(key)!; if (v !== null) return v; continue;}
		const a = acteDorian(j); let v: string | null = null;
		if (a) {const f = premiereEx(j)!; v = typeof a.ex === "string" && !a.fige && PLANS[j].fin - PLANS[j].t > 0.7 ? suivante(setDe(PLANS[j].t), f, 2) : f;}
		memoD.set(key, v); if (v !== null) return v;
	}
	return null;
};
const exDorian = (idx: number, tl: number, a: Act): string => {
	const f = premiereEx(idx) ?? exAt(a.ex ?? "neutre", tl), p = PLANS[idx];
	if (typeof a.ex !== "string" && a.ex) {const e = exAt(a.ex, tl); return e === a.ex[0][1] ? f : e;}
	return !a.fige && p && p.fin - p.t > 0.7 && tl >= (p.fin - p.t) * 0.55 ? suivante(setDe(p.t), f, 2) : f;
};
const planA = (t: number) => {let i = 0; for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j; return PLANS[i];};
export const PLANS_MILLION = PLANS.map((p) => ({n: p.n, t: p.t, fin: p.fin}));
const hn = (t: number, g: number, am: number): V3 => [bruit(t * 0.9, g) * am, bruit(t * 1.1, g + 3) * am * 0.8, bruit(t * 0.8, g + 6) * am];
const mix3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** Avancement du travelling : vif au début (25-40 % fait au premier tiers), presque linéaire ensuite. */
const vifK = (k: number) => 1 - Math.pow(1 - cl(k, 0, 1), 1.35);
/** Inverse de lisse(k) = k²(3−2k) : Cam4 applique lisse à son `k`, on lui donne l'inverse pour suivre exactement `vifK`. */
const invLis = (u: number) => 0.5 - Math.sin(Math.asin(1 - 2 * cl(u, 0, 1)) / 3);

/** Cadrage ~12 % plus large que voulu (le roulis et la dérive de PlanCam recadrent d'autant) : règle « cadrer plus large » du plan. */
const FOV_K = 1.12;
const SceneR: React.FC<{p: Plan; t: number}> = ({p, t}) => {
	const pret = usePret4(), pretT = usePretToro(), sc = p.sc, f = Math.round(t * 30), tl = t - p.t, dur = p.fin - p.t;
	const Lx = LIEUX_CB[sc.lieu!], O = Lx.O as V3;
	O_COURANT = O;
	BLANC_YEUX.k = 1.4;
	const k = cl(tl / dur, 0, 1), c: Ctx = {t, tl, k, dur, f, i: p.i, cam: {de: sc.de ?? [0, 0, 0], fov: (sc.fov ?? 40) * FOV_K}};
	const w = (q: V3): V3 => [q[0] + O[0], q[1] + O[1], q[2] + O[2]];
	const arriere = sc.sens === "arriere", z = sc.zoom ?? (arriere ? 0.07 : 0.24), g = z / (1 + z), de0 = sc.de!, vers0 = sc.vers!;
	let de = de0, a = sc.a, aVers = sc.aVers;
	if (!a && z > 0) {if (arriere) {de = mix3(de0, vers0, g); a = de0;} else a = mix3(de0, vers0, g); aVers = vers0;}
	const hd = hn(t, 1, 0.035), hv = hn(t, 5, 0.05);
	const vue: Vue4 = {de: new THREE.Vector3(...w(add3(de, hd))), vers: new THREE.Vector3(...w(add3(vers0, hv))), a: a ? new THREE.Vector3(...w(add3(a, hd))) : undefined,
		aVers: aVers ? new THREE.Vector3(...w(add3(aVers, hv))) : undefined, fov: (sc.fov ?? 40) * FOV_K, flou: sc.flou ?? 0, far: 900};
	const kc = vifK(k);
	const sujet = new THREE.Vector3(...w(sc.sujet ?? vers0));
	const acts = apl(sc.acts, c) ?? [];
	const base = {...(sc.ecl ?? (sc.lieu === "cbLimo" ? ECL_LIMO : sc.lieu === "cbRue" ? ECL_RUE : Lx.ecl))} as Partial<Eclairage4Props>;
	const props = apl(sc.props, c) ?? {};
	const Lieu = Lx.Comp as React.FC<Record<string, unknown>>;
	const monde = apl(sc.monde, c);
	return (<>
		<Cam4 v={vue} k={invLis(kc)} t={t} />
		<Eclairage4 amb="salle" {...base} {...(sc.peau ? PEAU_FONCEE : {})} cible={w(sc.sujet ?? vers0)} sujets={acts.length ? [sujet] : []} rayon={sc.rayon ?? 3} flou={sc.flou ?? 0} net={sujet} />
		<group position={O}><Lieu t={t} {...props} /></group>
		{pret && pretT && acts.map((a2, i) => <ActeurR key={i} a={a2} i={i} c={c} />)}
		{pret && pretT && monde && <group position={O}>{monde}</group>}
	</>);
};

// ---------------------------------------------------------------- sous-titres karaoké (mots de la voix, quelques mots fusionnés ou colorés)
const nm = (x?: {mot: string}) => x ? x.mot.toLowerCase().replace(/[.,!?…:;"«»]/g, "") : "";
const {MOTS, STYLES} = (() => {
	const out: MotVoix[] = [], st: Record<number, StyleMot> = {};
	for (let i = 0; i < MT.length; i++) {
		const m = MT[i], n1 = MT[i + 1], n2 = MT[i + 2];
		const fusion = (n: number, s: StyleMot) => {out.push({mot: MT.slice(i, i + n).map((x) => x.mot).join(" "), debut: m.debut, fin: MT[i + n - 1].fin, ligne: m.ligne}); st[out.length - 1] = s; i += n - 1;};
		if (m.ligne === 0 && nm(m) === "un" && nm(n1) === "million") {fusion(2, "choc-vert"); continue;}
		if (m.ligne === 10 && nm(m) === "je" && nm(n1) === "te" && nm(n2) === "quitte") {fusion(3, "choc-rouge"); continue;}
		if (m.ligne === 18 && nm(m) === "cinq" && nm(n1) === "cent" && nm(n2) === "mille") {fusion(3, "vert"); continue;}
		out.push(m);
		const n = nm(m), i2 = out.length - 1;
		if (m.ligne === 4 && n === "deal") st[i2] = "choc-vert";
		else if (m.ligne === 21 && n === "cadeau") st[i2] = "choc-vert";
		else if (m.ligne === 19 && n === "deal") st[i2] = "vert";
		else if (m.ligne === 18 && n === "chacun") st[i2] = "vert";
		else if (m.ligne === 10 && (n === "c'est" || n === "fini")) st[i2] = "rouge";
		else if (m.ligne === 12 && (n === "je" || n === "mérite" || n === "mieux")) st[i2] = "rouge";
	}
	return {MOTS: out, STYLES: st};
})();
const FLASHS = PLANS.filter((p) => p.fx?.flash).map((p) => p.t);
const T0 = Math.max(0, MT[0].debut - 0.03);
export const DUREE_MILLION_FRAMES = Math.round((T_FIN - T0) * 30);

const Couche: React.FC<{p: Plan; t: number}> = ({p, t}) => {
	const sc = p.sc, tl = t - p.t, dur = p.fin - p.t, c: Ctx = {t, tl, k: cl(tl / dur, 0, 1), dur, f: Math.round(t * 30)};
	if (sc.tel) return <>{sc.tel(c)}</>;
	const canvas = (<div style={{position: "absolute", inset: 0, filter: sc.souvenir ? "sepia(0.9) saturate(0.7) contrast(0.92) brightness(0.8) blur(3.4px)" : undefined}}>
		<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}><SceneR p={p} t={t} /></ThreeCanvas></div>);
	if (sc.verrou) return <CadreVerrou t={tl}>{canvas}</CadreVerrou>;
	const signe = p.i % 2 ? 1 : -1, roulis = (sc.roulis ?? 4 * signe) * 1.45, derive = sc.derive ?? 0.07 * signe;
	return <PlanCam t={tl} duree={dur} zoom={0} roulis={roulis} derive={derive}>{canvas}{sc.hud && <HudRec t={tl} />}</PlanCam>;
};

export const CostardMillion: React.FC = () => {
	const f = useCurrentFrame(), t = Math.min(f / 30 + T0, T_FIN - 1 / 30), p = planA(t), sc = p.sc, fx = p.fx;
	let img = <Couche p={p} t={t} />;
	if (fx?.secousse) img = <Secousse t={t} debut={p.t + fx.secousse[0]} duree={fx.secousse[1]} amp={fx.secousse[2]}>{img}</Secousse>;
	const dep = Math.round(T0 * 30);
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			{img}
			{fx?.flash && <FlashBlanc t={t} debut={p.t} images={fx.flash} />}
			{sc.bulle && <BullePensee texte={sc.bulle} t={t} debut={p.t + 0.04} fin={p.fin} />}
			<SousTitresKaraoke mots={MOTS} t={t} styles={STYLES} y={sc.st ?? 1340} masques={FLASHS} />
			<Audio src={staticFile(`ep/${SLUG}/voice.mp3`)} startFrom={dep} />
			<Audio src={staticFile(`ep/${SLUG}/bruitages.mp3`)} startFrom={dep} />
		</AbsoluteFill>
	);
};

/** Relecture : sans props, images 0…N-1 à 12 %, N…2N-1 à 50 %, 2N…3N-1 à 90 % de chaque plan ; `liste` = [[n° du plan, instant 0…1], …] ;
 *  `pas` = une image tous les `pas` secondes ; `sansTexte`. */
export const N_RELECTURE_MILLION = PLANS.length * 3;
const POS3 = [0.12, 0.5, 0.9];
export const RelectureMillion: React.FC<{liste?: [string, number][]; pas?: number; t0?: number; sansTexte?: boolean}> = ({liste, pas, t0 = 0, sansTexte}) => {
	const f = useCurrentFrame(), N = PLANS.length, ip = getInputProps() as {liste?: [string, number][]};
	const lst = liste ?? ip.liste;
	let i = f % N, u = POS3[Math.floor(f / N) % 3];
	if (lst) {const e = lst[Math.min(f, lst.length - 1)]; i = Math.max(0, PLANS.findIndex((q) => q.n === e[0])); u = e[1];}
	let t = 0;
	if (pas) {t = Math.min(t0 + f * pas, T_FIN - 0.05); i = PLANS.indexOf(planA(t)); u = (t - PLANS[i].t) / (PLANS[i].fin - PLANS[i].t);}
	else t = PLANS[i].t + (PLANS[i].fin - PLANS[i].t) * u;
	const p = PLANS[i];
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<Couche p={p} t={t} />
			{!sansTexte && <>{p.sc.bulle && <BullePensee texte={p.sc.bulle} t={t} debut={p.t + 0.04} fin={p.fin} />}<SousTitresKaraoke mots={MOTS} t={t} styles={STYLES} y={p.sc.st ?? 1340} masques={[]} />
				<div style={{position: "absolute", top: 40, left: 40, fontSize: 90, fontFamily: "Outfit", fontWeight: 900, color: "#fff", WebkitTextStroke: "8px #000", paintOrder: "stroke fill"}}>{p.n}<span style={{fontSize: 50}}> {Math.round(u * 100)}%</span></div></>}
		</AbsoluteFill>
	);
};
void INES; void DORIAN; void L; void E; void W; void LG; void T_MONT; void toile; void ECL_SOUVENIR; void Echarpe; void ROMY;
