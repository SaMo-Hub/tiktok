// « La lame rouge » partie 1 (a43, Anime Cube, 20/12/2026). Même structure que CadeauVideP1.tsx : un plan = {n, t, lieu, vue (repère LOCAL du lieu), jeu},
// une seule horloge (la voix : lignes.json / mots.json de a43), Eclairage4, Anim4, visages animés. Sabres : SabreAme partout.
// Plan : episodes/a43-lame-rouge-p1/plan-fabrication.md. Relecture : RelectureLR1 (3 instants par plan, `liste`, `pas`, `sansTexte`).
import React from "react";
import {AbsoluteFill, Audio, Sequence, getInputProps, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Angles4, Perso4, Perso4Props, Tenue4, repereMain4, usePret4} from "./Perso4";
import {Vif, propsVif} from "./PersoVif4";
import {Partie, VIF, ajouter, cles, mix, recul, sautille} from "./Anim4";
import {Cam4, V, V3, Vue4, cibleVue} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {LIEUX} from "./Decors4";
import {pose, poser} from "./Poses4";
import {exprA} from "./VisageAnime";
import {figurant} from "./Troupe4";
import {ECL_LR, LR, placesCercle, placesRangs} from "./LieuxLameRouge";
import {ChocLames, FourreauHanche, Garniture, MoitieSabre, SabreAme, SabreProps, priseDeuxMains} from "./SabreAme";
import {DARIUS, DIRECTEUR, FORGERON_DORE, MAIN_AU_COL, YUNA, YUNA_ENFANT, YUNA_NUIT, chevalierOr, eleveSabre, forgeron, gardeEcole, gardeRempart} from "./TroupeLameRouge";
import {CouronneRoyale, ManteauRoyal} from "./AccessoiresDeuxiemeVie";
import {OndeSon} from "../../../../bibliotheque/three/effets/OndeSon";
import {Pinceau, PotPeinture} from "../../../../bibliotheque/three/objets/Forge";
import {Plan as _P, choc, gros, k01, lis, mx, vif} from "./FlammeBlanche";
import {CartonFin, DUREE_CARTON_FIN} from "./CartonFin";
import mots from "../../episodes/a43-lame-rouge-p1/mots.json";
import bouches from "../../episodes/a43-lame-rouge-p1/bouche.json";
import lignesVoix from "../../episodes/a43-lame-rouge-p1/lignes.json";

void (null as unknown as _P);
const SLUG = "a43-lame-rouge-p1";
// ---------------------------------------------------------------- horloge : la voix de a43
const LG = lignesVoix as {debut: number; fin: number}[];
const MT = (mots as {mots: {mot: string; debut: number; fin: number; ligne: number}[]}).mots;
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
export const ABSENTS: string[] = [];
const L = (i: number, k = 0) => LG[i].debut + k * (LG[i].fin - LG[i].debut);
const M = (i: number, m: string, k = 0, n = 0) => {
	const w = MT.filter((q) => q.ligne === i && norm(q.mot) === norm(m))[n];
	if (!w) {ABSENTS.push(`${i}:${m}`); return L(i, 0.5) + k * 0.2;}
	return w.debut + k * (w.fin - w.debut);
};
export const FIN_LR1 = LG[LG.length - 1].fin + 0.35;
export const DUREE_LR1 = Math.round(FIN_LR1 * 30) / 30;
const B = bouches as unknown as Record<string, string>;
const brut = (s: string, i: number) => (i >= 0 && i < s.length ? (s.charCodeAt(i) - 48) / 9 : 0);
const en = (qui: string, t: number) => {
	const s = B[qui]; if (!s) return 0;
	const i = Math.round(t * 30), m = (j: number) => Math.max(brut(s, j - 2), brut(s, j - 1), brut(s, j), brut(s, j + 1), brut(s, j + 2));
	return (m(i - 1) + 2 * m(i) + m(i + 1)) / 4;
};
type Ex = Perso4Props["expr"];
const S3 = Math.sin;
const cl = THREE.MathUtils.clamp;
const rad = THREE.MathUtils.degToRad;

// ---------------------------------------------------------------- acteurs
type SabAct = SabreProps & {deuxMains?: boolean};
type PjP = {nom: string; tn: Tenue4; t: number; p: V3; lacet?: number; expr?: Ex; a?: Angles4; qui?: string; regard?: [number, number]; humeur?: Vif["humeur"]; vif?: number; parties?: readonly Partie[]; ampl?: number;
	sab?: SabAct; fourreau?: Garniture | null; vide?: boolean; fx?: (pv: Perso4Props) => React.ReactNode; incline?: [number, number]; ouverts?: boolean};
const specProps = (s: PjP, a: Angles4 | undefined): Perso4Props & Vif => {
	const {tn, qui, t, p, lacet = 0, ampl = 0.35, humeur = "calme", vif: v = 0.9, parties = VIF.debout, sab, fourreau, vide, fx: _f, ...r} = s;
	void sab; void fourreau; void vide;
	return {...tn, ...r, a, t, pos: p, lacet, ampl, parle: qui ? en(qui, t) : 0, humeur, vif: v, parties} as Perso4Props & Vif;
};
const Pj: React.FC<PjP> = (s) => {
	let a = s.a;
	const sab = s.sab, ang = (sab?.angle ?? 25), rol = sab?.roule ?? 0, tou = sab?.tourne ?? 0;
	if (sab?.deuxMains) {
		const pv0 = propsVif(specProps({...s, parties: VIF.corps, vif: 0.5}, a));
		a = {...(a ?? {}), brasG: priseDeuxMains(pv0, ang, rol, tou).brasG};
	}
	const parties = sab?.deuxMains ? VIF.corps : s.parties;
	const pv = propsVif(specProps({...s, parties}, a));
	const {deuxMains: _d, ...sp} = sab ?? ({} as SabAct);
	const bassin = s.fourreau !== undefined ? (s.fourreau ? <FourreauHanche garni={!s.vide && !sab} garniture={s.fourreau} /> : undefined) : undefined;
	return <>
		<Perso4 {...pv} objetD={sab ? <SabreAme age={s.t} {...sp} /> : (s.tn as {objetD?: React.ReactNode}).objetD} extraBassin={s.fourreau !== undefined ? bassin : s.tn.extraBassin} />
		{s.fx?.(pv)}
	</>;
};
const handOf = (pv: Perso4Props, cote: 1 | -1): V3 => {const m = new THREE.Vector3().setFromMatrixPosition(repereMain4(pv, cote)); return [m.x, m.y, m.z];};
void handOf;
const BR: Angles4 = {brasD: [8, 8, 20, 0, 0], brasG: [8, 8, 20, 0, 0]};
// tenues avec fourreau à la hanche (SabreAme) : `F` = fourreau garni, sabre au fourreau
const YU_U = YUNA, DA_U = DARIUS;
const ELEVES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17].map((i) => eleveSabre(i + 2, {genre: i % 3 === 2 ? "fille" : "garcon"}));
// postures de sabre
const GARDE: Angles4 = {...pose("repos"), brasD: [52, -12, 38, 0, 0], brasG: [40, 10, 40], cou: [4, 0, 0]};
const GARDE_ANGLE = 18;
const DRESSE: Angles4 = {...pose("repos"), brasD: [34, 30, 80, -4, 0], brasG: [8, 8, 12], cou: [4, -12, 0]};
const LEVE: Angles4 = {...pose("repos"), brasD: [165, 18, 12, 0, 0], brasG: [20, 12, 20], cou: [-8, 0, 0]};
const ASSISE: Angles4 = {...pose("assis"), brasD: [22, -6, 34, 0, 0], brasG: [22, -6, 34, 0, 0], cou: [16, 0, 0]};
const sab = (couleur: SabreProps["couleur"], o: Partial<SabAct> = {}): SabAct => ({couleur, allume: 1, lumiere: 12, ...o});

/** Élèves placés à la main : `l` = [x, z, lacet] ; mode calme | recul (un pas en arrière, surpris, à t0) | murmure. */
const Eleves: React.FC<{t: number; l: [number, number, number][]; mode?: "calme" | "recul" | "murmure"; g?: number; t0?: number; expr?: Ex; centre?: V3}> = ({t, l, mode = "calme", g = 0, t0 = 0, expr, centre}) => (
	<>{l.map(([x, z, lac], i) => {
		const f = ELEVES[(i + g) % ELEVES.length];
		const u = Math.max(0, t - t0 - 0.04 * i);
		const dir = centre ? new THREE.Vector3(x - centre[0], 0, z - centre[2]).normalize() : new THREE.Vector3(-Math.sin(rad(lac)), 0, -Math.cos(rad(lac)));
		const pas = mode === "recul" ? 1.1 * lis(k01(u, 0, 0.3)) : 0;
		const a = mode === "recul" ? ajouter(recul(u, i), sautille(t, i, 0.3), ["jambeD", "jambeG"]) : ajouter(BR, sautille(t, i + g, 0.3), ["jambeD", "jambeG"]);
		const e: Ex = expr ?? (mode === "recul" ? "peur" : mode === "murmure" ? "surpris" : "neutre");
		return <Pj key={i} nom={"El" + i + "_" + g} tn={f} t={t + i * 0.7} p={[x + dir.x * pas, 0, z + dir.z * pas]} lacet={lac} expr={e} a={a} humeur={mode === "calme" ? "calme" : "nerveux"} vif={0.9} fourreau="eleve" />;
	})}</>
);
const RANGS = placesRangs(6), CERCLE = placesCercle(14, 9.5);
const AR = (n: number, mod = 1) => CERCLE.filter((q, i) => q.z < 10.5 && i % mod === 0).slice(0, n).map((q) => [q.x, q.z, q.lacet] as [number, number, number]);
const C = LR.cour, D = C.duel.c;

// ---------------------------------------------------------------- lumières et temps clés
type Ecl = Partial<Eclairage4Props>;
const fp = (e: Ecl, f = 1.5): Ecl => ({forcePerso: f, ...e});
const T_B1 = M(14, "Bleu") - 0.05, T_B2 = M(14, "Bleu", 0, 1) - 0.05, T_O14 = M(14, "Or") - 0.05;
const T_ROUGE = M(23, "Rouge") - 0.04;
const T_C1 = M(19, "bloqué") - 0.05, T_C2 = M(20, "éclat") - 0.55, T_ECL = M(20, "éclat") + 0.1, T_C3 = M(21, "coup") + 0.1, T_CASSE = M(21, "brisée") - 0.1;
const T_CHANT = M(10, "chanter") + 0.15;
const T_NOIR = FIN_LR1 - 0.2;
const T_YU_OR = M(16, "Or") - 0.1;
const couleurYuna = (t: number): SabreProps["couleur"] => (t < T_ECL - 0.02 ? "or" : "rouge");

type PlanLR = {n: string; t: number; lieu: keyof typeof LIEUX; vue: {de: V3; vers: V3; a?: V3; aVers?: V3; fov?: number; flou?: number; penche?: number}; sujet?: V3 | null; rayon?: number; ecl?: Ecl | ((t: number) => Ecl); chocs?: number[]; st?: number;
	lp?: (t: number) => Record<string, unknown>; suivi?: (t: number) => {de: V3; vers: V3; fov?: number; flou?: number}; sujetF?: (t: number) => V3; kf?: (k: number) => number;
	jeu: (c: {t: number; d: number; k: number; dur: number}) => React.ReactNode};

// ---------------------------------------------------------------- chambre
const CH = LR.chambre, YP: V3 = CH.yuna;
const genoux = (t: number, allume: number, o: Partial<SabreProps> = {}, dx = 0) => <group position={[YP[0] - 1.35 + dx, CH.genouxSabre, YP[2] + 1.15]} rotation={[0, 0, -Math.PI / 2]}><SabreAme cadre="lame" couleur="rouge" age={t} allume={allume} lumiere={4} {...o} /></group>;
const yunaLit = (t: number, expr: Ex, o: Partial<PjP> = {}) => <Pj nom="Yu" tn={YUNA_NUIT} t={t} p={YP} lacet={0} expr={expr} a={ASSISE} humeur="tendu" vif={0.5} parties={VIF.haut} {...o} />;
const ECH_R = (k = 1) => fp(ECL_LR.chambreRouge(k), 1.5);

// ---------------------------------------------------------------- forge
const FP: V3 = [-1.5, 0, 1.0];                     // place du forgeron pour les gros plans
const YF: V3 = [-3.3, 0, 3.7];                     // Yuna dans la forge
const lacetVers = (a: V3, b: V3) => (Math.atan2(b[0] - a[0], b[2] - a[2]) * 180) / Math.PI;
const FORGE_ECL = (k0 = 0, rp: V3 = [0.2, 3.1, -1.0]) => {const k = k0 * 0.3; return {ecl: fp(k > 0 ? ECL_LR.forgeRouge(k) : ECL_LR.forge, 1.6), lp: () => (k > 0 ? {rouge: k, rougeP: rp} : {})};};
const gF = (az: number, d = 8.5, o: Parameters<typeof gros>[3] = {}) => gros([FP[0], 4.9, FP[2]], az, d, {fov: 30, flou: 4, pas: 1.0, dy: -0.1, ...o});
const forgeronA = (t: number, o: Partial<PjP> = {}): PjP => ({nom: "Fo", tn: forgeron(), t, p: FP, lacet: 55, expr: "neutre", humeur: "attentif", vif: 0.6, ...o});
const sourcilsT = (t: number, piste: [number, string][]) => exprA(piste as never, t);

// ---------------------------------------------------------------- plans
type V5 = {brasD: [number, number, number, number, number]; angle: number; roule: number; tourne: number};
/** 5b : prise à deux mains (la gauche calculée par priseDeuxMains), lame de profil qui part vers la droite en légère montée, garde visible */
const P5B: V5 = {brasD: [8, -16, 80, 0, 0], angle: 8, roule: 270, tourne: 90};
const SOIR: Ecl = fp({...ECL_LR.courSoir, etal: {expo: 1.6, sat: 0.1}} as Ecl, 2.3);
const PLANS_RAW: PlanLR[] = [
	// ======================================== accroche : la lame rouge dans le noir
	{n: "0a", t: 0, lieu: "lrChambre", vue: {de: [0.7, 3.0, 3.5], vers: [-0.1, 2.93, 0.4], a: [0.4, 3.05, 3.4], aVers: [0.0, 2.95, 0.4], fov: 46, flou: 2}, sujet: [-0.1, 3.0, 0.4], rayon: 3, ecl: fp(ECL_LR.chambre, 1.0), lp: (t) => ({rouge: 0.5 + 0.12 * S3(t * 8)}), st: 1500,
		// v6 : la lame ENTIÈREMENT rouge dès l'image 0 (couverture), garde en bas à gauche au-dessus des sous-titres, pointe hors de l'image en haut à droite ; pulsation de lumière le long du fil
		jeu: ({t}) => <group position={[-0.3, 2.6, 0.4]} rotation={[0, 0, -0.55]}><group rotation={[0, 0.9, 0]}><SabreAme cadre="lame" couleur="rouge" age={t} allume={1} lumiere={9 + 3 * S3(t * 8)} /></group></group>},
	{n: "0b", t: M(0, "prend") - 0.06, lieu: "lrChambre", vue: {de: [0.0, 2.7, 3.5], vers: [0.0, 3.4, -1.4], a: [0.15, 2.9, 3.0], aVers: [0.0, 3.4, -1.4], fov: 56, flou: 2}, sujet: [0, 3.4, -1.4], rayon: 3.4, ecl: fp({...ECL_LR.chambre, hemi: ["#3a4290", "#06081a", 0.12], soleil: {c: "#9ab0ff", i: 0.1, dir: [6, 14, -18], ombre: 10}, etal: {expo: 1.1, sat: 0.25, contraste: 0.1}} as Ecl, 1.0), st: 1500,
		jeu: ({t}) => <>{(["bleu", "or", "rouge"] as const).map((c, i) => <group key={c} position={[(i - 1) * 0.95, 1.7, -1.4]} rotation={[0, 0, -(i - 1) * 0.1]}><SabreAme cadre="lame" couleur={c} age={t + i} garniture={c === "or" ? "darius" : "yuna"} allume={lis(k01(t, M(0, "prend") + 0.02 + i * 0.36, M(0, "prend") + 0.3 + i * 0.36))} lumiere={7} /></group>)}</>},
	{n: "1a", t: L(1) - 0.04, lieu: "terrasse", vue: {de: [8, 5.2, 9], vers: [-4, 5.4, -14], a: [6.5, 5.0, 7.5], aVers: [-3, 5.4, -14], fov: 48, flou: 1}, sujet: [2.4, 4.6, -8.2], rayon: 6, ecl: fp(ECL_LR.remparts, 1.6),
		jeu: ({t}) => <>{[0, 1, 2].map((i) => <Pj key={i} nom={"Gr" + i} tn={gardeRempart(i + 1)} t={t + i} p={[-1 + i * 3.4, 0, -6 - i * 2.2]} lacet={20} a={DRESSE} humeur="fier" vif={0.5} expr="determine"
			sab={sab("bleu", {angle: 0, roule: 90, lumiere: 9, allume: lis(k01(t, M(1, "Bleu") + 0.05 + i * 0.25, M(1, "Bleu") + 0.4 + i * 0.25))})} />)}</>},
	{n: "1b", t: M(1, "gardes") - 0.02, lieu: "terrasse", vue: {de: [2.6, 3.0, 6.2], vers: [0.2, 4.3, -6.5], a: [1.8, 3.1, 5.2], aVers: [0.2, 4.4, -6.5], fov: 48, flou: 1}, sujet: [0.6, 4.6, -6.5], rayon: 4, ecl: fp(ECL_LR.remparts, 1.6),
		// v6 : un garde de 3/4 face, sabre bleu tenu à la main (poing et poignée visibles), créneaux et lune derrière, plus de garde coupé au bord
		jeu: ({t}) => <Pj nom="Gm" tn={gardeRempart(4)} t={t} p={[0.6, 0, -6.5]} lacet={14} a={DRESSE} humeur="fier" vif={0.5} expr="neutre" sab={sab("bleu", {angle: 0, roule: 90, lumiere: 9})} />},
	{n: "2a", t: L(2) - 0.04, lieu: "dvTrone", vue: {de: [0.5, 6.4, -14.5], vers: [0, 6.0, -38], a: [0.2, 6.3, -17.5], aVers: [0, 6.0, -38], fov: 48, flou: 1}, sujet: [0, 7, -36], rayon: 5, ecl: fp(ECL_LR.trone, 1.5), lp: () => ({cristalK: 0}),
		jeu: ({t}) => <>{[-1, 1].map((s, i) => <Pj key={i} nom={"Ch" + i} tn={chevalierOr(i + 1)} t={t + i} p={[3.6 * s, 2.5, -33]} lacet={-15 * s} a={DRESSE} humeur="fier" vif={0.5} expr="determine"
				sab={sab("or", {angle: 0, roule: 90, garniture: "darius", lumiere: 9, allume: lis(k01(t, M(2, "Or") + 0.05 + i * 0.2, M(2, "Or") + 0.4 + i * 0.2))})} />)}
			<Pj nom="Roi" tn={{...figurant(77, {maison: "village", genre: "garcon"}), extraTete: <CouronneRoyale />, extraBuste: <ManteauRoyal />}} t={t} p={[0, 2.5, -41.5]} lacet={0} a={poser(pose("assis", t, {sol: false}))} humeur="calme" vif={0.4} expr="neutre" /></>},
	{n: "2b", t: M(2, "tu") - 0.05, lieu: "dvTrone", vue: {de: [-0.5, 5.6, -15], vers: [0, 5.8, -38], a: [0, 5.6, -18], aVers: [0, 5.8, -38], fov: 46, flou: 1}, sujet: [0, 7, -36], rayon: 5, ecl: fp(ECL_LR.trone, 1.5), lp: () => ({cristalK: 0}),
		jeu: ({t, d}) => {const k = lis(k01(d, 0.05, 0.5));
			return <>{[-1, 1].map((s, i) => <Pj key={i} nom={"Ch" + i} tn={chevalierOr(i + 1)} t={t + i} p={[3.6 * s, 2.5, -33]} lacet={-15 * s}
				a={poser(mix(DRESSE, {...pose("unGenou", t, {sol: false}), brasD: [34, 30, 80, -4, 0], brasG: [8, 8, 12]}, k))} humeur="fier" vif={0.3} parties={VIF.haut} expr="determine" sab={sab("or", {angle: 0, roule: 90, garniture: "darius", lumiere: 9})} />)}
				<Pj nom="Roi" tn={{...figurant(77, {maison: "village", genre: "garcon"}), extraTete: <CouronneRoyale />, extraBuste: <ManteauRoyal />}} t={t} p={[0, 2.5, -41.5]} lacet={0} a={poser(pose("assis", t, {sol: false}))} humeur="calme" vif={0.4} expr="neutre" /></>;}},
	{n: "3a", t: L(3) - 0.04, lieu: "lrCour", vue: gros([10.5, 5.6, -12], 28, 15, {fov: 38, flou: 2, pas: 1.2, dy: -1.6}), sujet: [10.5, 4.8, -12], rayon: 3, ecl: SOIR, lp: () => ({grille: 0.3}), st: 1440,
		// v6 : l'élève de 3/4 face, regard dur, lame rouge levée (grande), les autres reculent en fuyant
		jeu: ({t}) => <><Pj nom="Er" tn={eleveSabre(40)} t={t} p={[10.5, 0, -12]} lacet={-6} expr="colere" a={{...LEVE, brasD: [165, 28, 12, 0, 0]}} humeur="tendu" vif={0.4} parties={VIF.corps} fourreau="eleve" vide sab={sab("rouge", {lumiere: 12, allume: 1, angle: 80})} />
			<Eleves t={t} t0={L(3)} mode="recul" g={3} centre={[10.5, 0, -12]} l={[[7.4, -10.4, 119], [14.0, -10.2, -124], [8.2, -15.4, 35]]} /></>},
	{n: "3b", t: M(3, "On") - 0.05, lieu: "lrCour", vue: {de: [11.5, 6.4, 3.5], vers: [11.6, 4.4, -14.5], a: [11.8, 6.0, -1], aVers: [12.2, 4.4, -16.5], fov: 50, flou: 1}, sujet: [11, 4.6, -14], rayon: 4, ecl: SOIR, lp: (t) => ({grille: 0.3 + 0.1 * (t - L(3))}),
		jeu: ({t, d}) => {const u = lis(k01(d, 0, 0.9)), x = mx(10.5, 12.4, u), z = mx(-12, -16.5, u);
			const g1 = (s: number): PjP => ({nom: "Gg" + s, tn: ({...gardeEcole(s + 1), objetD: undefined} as Tenue4), t, p: [x - 2.3 * s, 0, z + 0.4], lacet: 160 + 20 * s * 0 + (s > 0 ? 20 : -20) * -1, a: poser({...pose("marcher", t, {vitesse: 1.1}), brasD: [64, s > 0 ? 20 : -20, 20], brasG: [64, 20, 20]}), humeur: "tendu", vif: 0.4, parties: VIF.haut, expr: "colere"});
			return <><Pj nom="Er" tn={eleveSabre(40)} t={t} p={[x, 0, z]} lacet={190} a={poser({...pose("marcher", t, {vitesse: 1.1}), brasD: [30, 70, 30], brasG: [30, 70, 30], racine: [0, -8, 0]})} humeur="tendu" vif={0.3} parties={VIF.haut} expr="horreur" fourreau="eleve" vide />
				<Pj {...g1(1)} /><Pj {...g1(-1)} />
				<group position={[10.0, 0.25, -12.8]} rotation={[0, 0.6, -Math.PI / 2]}><SabreAme cadre="lame" couleur="rouge" age={t} allume={1} lumiere={6} /></group></>;}},
	// 3c = une cellule : on filme à travers les barreaux de la grille (premier plan), l'élève dans le noir derrière, la lame rouge au sol s'éteint
	{n: "3c", t: M(3, "et") - 0.05, lieu: "lrCour", vue: {de: [12.9, 1.2, -14.6], vers: [13.5, 2.2, -24.5], a: [13.3, 1.35, -16.2], aVers: [13.5, 2.25, -24.5], fov: 44, flou: 1.5}, sujet: [13.5, 3.8, -24.6], rayon: 3.4, ecl: fp({...ECL_LR.courSoir, etal: {expo: 1.5, sat: 0.12}} as Ecl, 2.6), st: 1440,
		lp: (t) => ({grille: mx(0.6, 1, lis(k01(t, M(3, "personne") - 0.2, M(3, "personne") + 0.12) ** 2))}),
		jeu: ({t, d}) => <>
			<Pj nom="Er" tn={eleveSabre(40)} t={t} p={[13.5, -1.0, -25.2]} lacet={0} a={poser({...pose("repos"), brasD: [6, 8, 18], brasG: [6, 8, 18], cou: [8, 0, 0]})} humeur="tendu" vif={0.5} parties={VIF.haut} expr={d < 0.9 ? "horreur" : "triste"} fourreau="eleve" vide />
			<pointLight position={[13.5, 2.6, -21]} color="#ff2a3a" intensity={18 * (1 - lis(k01(t, M(3, "revoit") - 0.1, M(3, "revoit") + 0.5)))} distance={9} decay={2} />
			<group position={[13.0, 0.25, -18.7]} rotation={[0, 1.2, -Math.PI / 2]}><SabreAme cadre="lame" couleur="rouge" age={t} allume={1 - lis(k01(t, M(3, "revoit") - 0.1, M(3, "revoit") + 0.7))} lumiere={6} /></group></>},
	{n: "4a", t: L(4) - 0.04, lieu: "lrMaison", vue: {de: [-0.9, 3.0, 0.3], vers: [4.2, 3.0, -1.55], a: [-0.3, 3.0, 0.1], aVers: [4.2, 3.0, -1.55], fov: 34, flou: 2}, sujet: [4.4, 3.0, -1.6], rayon: 2, ecl: fp(ECL_LR.souvenir(0.3), 2.6), st: 1500,
		// v6 : elle se cache derrière le montant du couloir (premier plan flou), la cloison lumineuse au fond
		lp: () => ({rouge: 0.5, lame: 0.2, ouvert: 0.5, chaud: true}),
		jeu: ({t}) => <><Pj nom="Ye" tn={YUNA_ENFANT} t={t} p={[4.5, 0, -1.6]} lacet={-88} expr="peur" a={{...pose("repos"), brasD: [34, -10, 46, 118, 0], brasG: [34, 10, 46, 118, 0], cou: [0, 8, 0]}} humeur="tendu" vif={0.7} parties={VIF.haut} regard={[-0.8, 0]} />
			<mesh position={[3.4, 2.8, -0.9]} castShadow><boxGeometry args={[0.5, 5.6, 0.5]} /><meshStandardMaterial color="#2a1a10" roughness={0.9} /></mesh></>},
	{n: "4b", t: M(4, "a") - 0.05, lieu: "lrMaison", vue: {de: [-3.2, 3.2, 1.6], vers: [2.3, 3.0, -2.5], a: [-2.2, 3.1, 1.4], aVers: [2.3, 3.0, -2.5], fov: 46, flou: 1}, sujet: [2.2, 3.0, -2.4], rayon: 3, ecl: fp(ECL_LR.souvenir(0.8), 1.6), st: 1500,
		lp: (t) => ({rouge: 0.8, lame: (lis(k01(t, M(4, "une") - 0.05, M(4, "tuer") - 0.45)) * (1 - 0.85 * lis(k01(t, M(4, "tuer") - 0.4, M(4, "tuer") - 0.2)))), ouvert: 0.6, chaud: true}),
		jeu: () => null},
	{n: "4c", t: M(4, "tuer") - 0.15, lieu: "lrMaison", vue: {de: [4.4, 2.9, -0.5], vers: [-0.4, 3.1, -1.3], a: [3.8, 2.9, -0.7], aVers: [-0.4, 3.1, -1.3], fov: 36, flou: 1}, sujet: [-0.4, 3.0, -1.3], rayon: 2.4, ecl: (t) => fp(ECL_LR.souvenir(0.3 + 0.3 * lis(k01(t, M(4, "tuer") - 0.1, M(4, "tuer") + 0.4))), 2.8), st: 1500,
		// v6 : l'horreur — tête droite (menton relevé, frange au-dessus des sourcils), yeux grands ouverts, mains sur la bouche, voile rouge réduit
		lp: (t) => ({rouge: 0.6 + 0.2 * lis(k01(t, M(4, "tuer") - 0.1, M(4, "tuer") + 0.4)), lame: 1, ouvert: 0.6, chaud: true}),
		jeu: ({t}) => <Pj nom="Ye" tn={YUNA_ENFANT} t={t} p={LR.maison.enfant} lacet={100} expr="horreur" ouverts a={{...pose("repos"), brasD: [34, -10, 46, 118, 0], brasG: [34, 10, 46, 118, 0], cou: [-14, 6, 0]}} humeur="tendu" vif={0.6} parties={VIF.haut} />},
	{n: "4d", t: M(4, "Elle", 0, 1) - 0.05, lieu: "lrMaison", vue: {de: [6.2, 2.75, -0.4], vers: [-0.4, 3.05, -1.3], a: [5.6, 2.8, -0.5], aVers: [-0.4, 3.05, -1.3], fov: 32, flou: 2}, sujet: [-0.4, 3.0, -1.3], rayon: 2.2, ecl: (t) => fp(ECL_LR.souvenir(0.8 - 0.6 * lis(k01(t, M(4, "Elle", 0, 1), L(5) - 0.2))), 3.0), st: 1500,
		lp: (t) => ({rouge: 0.8 - 0.55 * lis(k01(t, M(4, "Elle", 0, 1), L(5) - 0.2)), lame: 1 - 0.6 * lis(k01(t, M(4, "Elle", 0, 1), L(5) - 0.2)), ouvert: 0.6}),
		jeu: ({t}) => <Pj nom="Ye" tn={YUNA_ENFANT} t={t} p={LR.maison.enfant} lacet={100} expr={t < M(4, "huit") - 0.1 ? "fermes" : "peur"} a={{...pose("repos"), brasD: [30, -8, 40, 110, 0], brasG: [30, 8, 40, 110, 0], cou: [-9, 8, 0]}} humeur="triste" vif={0.5} parties={VIF.haut} ouverts={t >= M(4, "huit") - 0.1} />},
	{n: "5a", t: L(5) - 0.04, lieu: "lrChambre", vue: {de: [1.9, 3.5, 3.4], vers: [-0.6, 3.35, -0.9], a: [1.4, 3.5, 3.0], aVers: [-0.6, 3.35, -0.9], fov: 50, flou: 2}, sujet: [-0.6, 4.3, -1.1], rayon: 2.6, ecl: fp(ECL_LR.chambre, 2.2), st: 1040,
		jeu: ({t}) => <>{yunaLit(t, "neutre", {regard: [0.1, -0.7]})}{genoux(t, 0, {couleur: "eteint"})}</>},
	// 5b : la lame de profil au premier plan (elle rougit de la garde à la pointe sur « rouge »), le visage dégagé au-dessus, rien devant lui (plus de couverture)
	{n: "5b", t: M(5, "et") - 0.05, lieu: "lrChambre", vue: {de: [-0.2, 3.3, 3.5], vers: [-0.3, 3.5, -1.2], a: [-0.3, 3.35, 3.2], aVers: [-0.3, 3.55, -1.2], fov: 62, flou: 2}, sujet: [-0.6, 4.3, -1.2], rayon: 2.6,
		ecl: (t) => fp(ECL_LR.chambreRouge(lis(k01(t, M(5, "rouge") - 0.1, M(5, "rouge") + 0.6))), 2.6), lp: (t) => ({rouge: lis(k01(t, M(5, "rouge") - 0.1, M(5, "rouge") + 0.6))}), st: 1520,
		jeu: ({t}) => {const a = lis(k01(t, M(5, "rouge") - 0.1, M(5, "rouge") + 0.6)), v = P5B;
			return yunaLit(t, t < M(5, "rouge") - 0.05 ? "neutre" : "choque", {a: {...ASSISE, brasD: v.brasD, brasG: v.brasD, cou: [16, 0, 0]}, regard: [0.1, t < M(5, "rouge") - 0.05 ? -0.7 : -0.5], sab: {couleur: "rouge", allume: a, lumiere: 4, angle: v.angle, roule: v.roule, tourne: v.tourne, deuxMains: true}});}},
	{n: "6a", t: L(6) - 0.04, lieu: "lrCour", vue: {de: [19.5, 9.4, -3.5], vers: [12, 4.2, -16], a: [18.5, 9.0, -6], aVers: [12.6, 4.2, -17.5], fov: 46, flou: 1}, sujet: [11.5, 4.6, -16], rayon: 5, ecl: SOIR, lp: () => ({grille: 0.1}),
		jeu: ({t, d}) => {const u = lis(k01(d, 0, 1.4)), x = mx(10.5, 13.5, u), z = mx(-14, -19.5, u);
			return <><Pj nom="Er" tn={eleveSabre(40)} t={t} p={[x, 0, z]} lacet={190} a={poser({...pose("marcher", t, {vitesse: 1.1}), brasD: [30, 70, 30], brasG: [30, 70, 30]})} humeur="tendu" vif={0.3} parties={VIF.haut} expr="horreur" fourreau="eleve" vide />
				{[-1, 1].map((s) => <Pj key={s} nom={"Gg" + s} tn={({...gardeEcole(s + 2), objetD: undefined} as Tenue4)} t={t} p={[x - 2.3 * s, 0, z + 0.4]} lacet={170} a={poser({...pose("marcher", t, {vitesse: 1.1}), brasD: [64, 20, 20], brasG: [64, 20, 20]})} humeur="tendu" vif={0.4} parties={VIF.haut} expr="colere" />)}
				<group position={[9.6, 0.25, -17.2]} rotation={[0, 0.3, -Math.PI / 2]}><SabreAme cadre="lame" couleur="eteint" age={t} /></group></>;}},
	{n: "6b", t: M(6, "c'est") - 0.05, lieu: "lrCour", vue: {de: [9, 4.8, -4], vers: [9.8, 4.8, -17], a: [9.4, 4.9, -8], aVers: [9.6, 5.0, -17], fov: 36, flou: 3}, sujet: [9.6, 5.0, -17], rayon: 3, ecl: fp(ECL_LR.courSoir, 1.7), lp: () => ({grille: 1}), st: 1440,
		jeu: ({t}) => <><Pj nom="Di" tn={DIRECTEUR} t={t} p={[9.6, 0, -17]} lacet={lacetVers([9.6, 0, -17], [9, 0, -4])} expr="neutre" a={{...pose("repos"), brasD: [6, 8, 14], brasG: [6, 8, 14]}} humeur="calme" vif={0.25} parties={VIF.souffle} />
			<group position={[9.6, 0.25, -17.2]} rotation={[0, 0.3, -Math.PI / 2]}><SabreAme cadre="lame" couleur="eteint" age={t} /></group></>},
	{n: "6c", t: M(6, "Lui-même") - 0.1, lieu: "lrCour", vue: {de: [9.4, 5.1, -9.2], vers: [9.6, 5.05, -17], a: [9.5, 5.05, -11], aVers: [9.6, 5.05, -17], fov: 28, flou: 4}, sujet: [9.6, 5.05, -17], rayon: 2.6, ecl: fp(ECL_LR.courSoir, 1.9), lp: () => ({grille: 1}), st: 1440,
		jeu: ({t}) => <Pj nom="Di" tn={DIRECTEUR} t={t} p={[9.6, 0, -17]} lacet={lacetVers([9.6, 0, -17], [9.4, 0, -9.5])} expr="sourire" a={{...pose("repos"), brasD: [6, 8, 14], brasG: [6, 8, 14]}} humeur="calme" vif={0.2} parties={VIF.souffle} regard={[-0.1, -0.5]} />},

	// ======================================== la forge
	{n: "7a", t: L(7) - 0.04, lieu: "lrCour", vue: {de: [9, 6, 22], vers: [-2, 5, -12], a: [6, 5.8, 17], aVers: [-1, 5, -12], fov: 52, flou: 1}, sujet: [0, 4, -8], rayon: 6, ecl: fp(ECL_LR.courNuit, 1.2), lp: () => ({nuit: 1}), jeu: () => null},
	{n: "7b", t: M(7, "Devant") - 0.05, lieu: "lrCour", vue: {de: [4, 24, 26], vers: [0, 0, -2], a: [2, 21, 21], aVers: [0, 0, -2], fov: 46, flou: 0}, sujet: null, ecl: fp(ECL_LR.courNuit, 1.2), lp: () => ({nuit: 1}), jeu: () => null},
	{n: "8a", t: L(8) - 0.04, lieu: "lrCour", vue: {de: [-9, 4.6, 12], vers: [-16.5, 4, 8], fov: 46, flou: 1}, sujet: null, rayon: 3, ecl: fp(ECL_LR.courNuit, 1.7), lp: () => ({nuit: 1}),
		suivi: (t) => {const z = 20 - 12 * (t - L(8)); return {de: [-7.5, 4.8, z - 8], vers: [-16.5, 4.4, z], fov: 46, flou: 1.5};}, sujetF: (t) => [-16.5, 4.4, 20 - 12 * (t - L(8))],
		jeu: ({t}) => <Pj nom="Yu" tn={{...YUNA_NUIT, cape: "#3a3548"}} t={t} p={[-16.5, 0, 20 - 12 * (t - L(8))]} lacet={180} a={pose("courir", t)} humeur="tendu" vif={0.2} parties={VIF.tete} expr="determine" sab={sab("rouge", {chiffon: 1, lumiere: 8, angle: 60})} />},
	{n: "8b", t: M(8, "Chez") - 0.05, lieu: "lrForge", vue: {de: [-6.2, 5.2, 6.4], vers: [0.6, 3.6, -0.2], a: [-5.4, 5.0, 5.6], aVers: [0.4, 3.8, -0.2], fov: 50, flou: 1}, sujet: [0, 4.6, 0.9], rayon: 3, ecl: fp(ECL_LR.forge, 2.2), lp: () => ({}), st: 1400,
				jeu: ({t, d}) => {const tourne = lis(k01(d, 1.0, 1.7)), s = S3(t * 9), m = Math.max(0, s);
			return <Pj nom="Fo" tn={forgeron({marteau: 0})} t={t} p={[0, 0, 0.9]} lacet={mx(180, 330, tourne)} a={tourne < 1 ? {...pose("repos"), brasD: [70 + 50 * m, 8, 40, 20 * m, 0], brasG: [30, 14, 40], taille: [10 * m, 0, 0]} : {...pose("repos"), brasD: [10, 8, 14], brasG: [10, 8, 14], cou: [-6, 10, 0]}} humeur="attentif" vif={0.4} parties={VIF.corps} expr="neutre" />;}},
	{n: "9a", t: L(9) - 0.04, lieu: "lrForge", vue: gF(55), sujet: [FP[0], 5.0, FP[2]], rayon: 2.8, ...FORGE_ECL(0), st: 1440,
		jeu: ({t}) => <Pj {...forgeronA(t, {tn: forgeron({sourcils: sourcilsT(t, [[0, "neutre"], [M(9, "rien"), "triste"]])}), a: {...pose("repos"), cou: [-4, 8, 12], brasD: [4, 8, 14], brasG: [4, 8, 14]}})} />},
	{n: "9b", t: M(9, "Mais") - 0.05, lieu: "lrForge", vue: {de: [-3.4, 4.4, 5.8], vers: [-8.6, 2.8, 0.4], a: [-3.8, 4.2, 4.6], aVers: [-8.6, 3.2, 0.2], fov: 48, flou: 1}, sujet: [-6.6, 4.6, -1.6], rayon: 3, ...FORGE_ECL(0), st: 1440,
		jeu: ({t}) => {const tp = (t - M(9, "chaque")) * 3.2, h = Math.max(0, S3(tp * 3.14)) ;
			return <><Pj nom="Fo" tn={forgeron()} t={t} p={[-6.6, 0, -1.6]} lacet={-95} a={{...pose("repos"), brasD: [72 + 6 * h, -4, 40, 0, 0], brasG: [20, 10, 30], cou: [-2, 0, 0]}} humeur="attentif" vif={0.4} parties={VIF.corps} expr="neutre" />
				{[0.4, 1.3, 2.2].map((dz, i) => <OndeSon key={i} p={[-8.55, 3.5 - i * 0.2, 1 + dz - 1.2]} age={t - (M(9, "reconnaît") + 0.15 + i * 0.45)} c="#cfe0ff" n={2} r={0.9} force={0.7} />)}</>;}},
	{n: "10a", t: L(10) - 0.04, lieu: "lrForge", vue: gF(35, 8, {fov: 34}), sujet: [FP[0], 5.0, FP[2]], rayon: 3, ecl: (t) => FORGE_ECL(lis(k01(t, T_CHANT - 0.2, T_CHANT + 0.2))).ecl, st: 1440,
		lp: (t) => ({rouge: lis(k01(t, T_CHANT - 0.2, T_CHANT + 0.2)) * 0.7, rougeP: [FP[0] + 1.6, 5.8, FP[2] + 1]}),
		jeu: ({t}) => {const fl = Math.exp(-Math.abs(t - T_CHANT) * 14);
			return <Pj {...forgeronA(t, {lacet: 35, tn: forgeron({sourcils: "neutre"}), a: {...pose("repos"), brasD: [34, 30, 80, -4, 0], brasG: [46 + 24 * fl, 10, 70, 0, 0], cou: [0, 6, 4]}, sab: sab("rouge", {chiffon: 0.55, angle: 0, roule: 90, lumiere: 3, chant: t - T_CHANT})})} />;}},
	{n: "10a2", t: M(10, "Une") - 0.1, lieu: "lrForge", vue: {de: FP.map((v, i) => v + [5.2, 4.9, 3.6][i]) as V3, vers: [FP[0] + 1.1, 5.2, FP[2] + 0.6], a: [FP[0] + 4.2, 5.0, FP[2] + 3.0], aVers: [FP[0] + 1.0, 5.3, FP[2] + 0.4], fov: 30, flou: 3}, sujet: [FP[0] + 1.1, 5.2, FP[2] + 0.6], rayon: 2.6,
		ecl: FORGE_ECL(0.7).ecl, lp: () => ({rouge: 0.7, rougeP: [FP[0] + 1.6, 5.8, FP[2] + 1]}), st: 1440,
		jeu: ({t}) => <Pj {...forgeronA(t, {lacet: 35, a: {...pose("repos"), brasD: [34, 30, 80, -4, 0], brasG: [50, 10, 70, 0, 0], cou: [0, 6, 4]}, sab: sab("rouge", {chiffon: 0.55, angle: 0, roule: 90, lumiere: 3, chant: t - T_CHANT})})} />},
	{n: "10b", t: M(10, "Et") - 0.05, lieu: "lrForge", vue: gF(50, 8.5, {fov: 30}), sujet: [FP[0], 5.0, FP[2]], rayon: 2.8, ecl: FORGE_ECL(0.5).ecl, lp: () => ({rouge: 0.5, rougeP: [FP[0] + 1.6, 5.8, FP[2] + 1]}), st: 1440,
		jeu: ({t, d}) => <>{<Pj {...forgeronA(t, {lacet: 50, tn: forgeron({pale: lis(k01(d, 0.3, 1.0)), sourcils: sourcilsT(t, [[0, "surpris"], [M(10, "pâle"), "choque"]])}), a: {...pose("repos"), brasD: [4, 8, 14], brasG: [4, 8, 14], cou: [-6, 0, 0]}})} />}
			<Pj nom="Yu" tn={YUNA_NUIT} t={t} p={YF} lacet={150} expr="peur" a={{...pose("repos"), brasD: [20, 10, 30], brasG: [20, 10, 30]}} humeur="tendu" vif={0.6} parties={VIF.haut} /></>},
	{n: "11a", t: L(11) - 0.04, lieu: "lrForge", vue: gF(60, 8.3, {fov: 30}), sujet: [FP[0], 5.0, FP[2]], rayon: 2.8, ecl: FORGE_ECL(0).ecl, st: 1440,
		jeu: ({t}) => <Pj {...forgeronA(t, {qui: "grandpere", lacet: 60, tn: forgeron({pale: 1, sourcils: "triste"}), a: {...pose("repos"), cou: [-2, 6, 0], brasD: [4, 8, 14], brasG: [4, 8, 14]}})} />},
	{n: "11a2", t: M(11, "je") - 0.08, lieu: "lrForge", vue: gF(38, 7.6, {fov: 30, tourne: -8}), sujet: [FP[0], 5.0, FP[2]], rayon: 2.8, ecl: FORGE_ECL(0).ecl, st: 1440,
		jeu: ({t}) => <Pj {...forgeronA(t, {qui: "grandpere", lacet: 38, tn: forgeron({pale: 1, sourcils: "triste"}), a: {...pose("repos"), cou: [2, -4, 0], brasD: [4, 8, 14], brasG: [4, 8, 14]}})} />},
	{n: "11b", t: M(11, "La") - 0.06, lieu: "lrForge", vue: gros([YF[0], 4.7, YF[2]], lacetVers(YF, [0.5, 0, -3.5]), 8.2, {fov: 30, flou: 4, pas: 1.0, dy: 0}), sujet: [YF[0], 4.8, YF[2]], rayon: 2.8, ecl: FORGE_ECL(0.3, [YF[0] + 3.2, 3.8, YF[2] - 3.6]).ecl, lp: () => ({rouge: 0.3, rougeP: [YF[0] + 3.2, 3.8, YF[2] - 3.6]}), st: 1440,
		jeu: ({t, d}) => <Pj nom="Yu" tn={YUNA_NUIT} t={t} p={YF} lacet={lacetVers(YF, [0.5, 0, -3.5])} expr={d < 0.7 ? "surpris" : "choque"} a={{...pose("repos"), brasD: [20, 10, 30], brasG: [20, 10, 30], cou: [-4, 0, 0]}} humeur="tendu" vif={0.5} parties={VIF.haut} />},
	{n: "12a", t: L(12) - 0.04, lieu: "lrForge", vue: {de: [1.6, 4.8, 5.6], vers: [-0.5, 3.7, -0.4], a: [1.2, 4.6, 4.8], aVers: [-0.4, 3.5, -0.6], fov: 50, flou: 1.5}, sujet: [-0.9, 4.4, -0.2], rayon: 3.4, ecl: fp(ECL_LR.forge, 2.0), lp: () => ({}), st: 1500,
		jeu: ({t, d}) => {const k = lis(k01(d, 0.2, 0.9));
			return <><Pj nom="Fo" tn={forgeron()} t={t} p={[-1.7, 0, -0.5]} lacet={mx(40, 105, k)} a={{...pose("repos"), brasD: [mx(30, 82, k), mx(30, 10, k), 40, 0, 0], brasG: [30, 14, 40]}} humeur="tendu" vif={0.4} parties={VIF.corps} expr="neutre" />
				<group position={[0.6, 2.42, -1.2]} rotation={[0, 0, -Math.PI / 2]}><group rotation={[0, Math.PI / 2, 0]}><SabreAme cadre="lame" couleur="rouge" age={t} allume={1} chiffon={0.4} lumiere={3} /></group></group></>;}},
	{n: "12b", t: M(12, "Il", 0, 1) - 0.05, lieu: "lrForge", vue: {de: [1.4, 4.9, 4.4], vers: [0.5, 3.4, -1.6], a: [1.6, 4.5, 3.4], aVers: [0.8, 3.4, -1.6], fov: 44, flou: 2}, sujet: [0.5, 2.8, -1.2], rayon: 3, ecl: fp(ECL_LR.forge, 1.6), lp: (t) => ({bougie: 1 - 0.8 * lis(k01(t, M(12, "Il", 0, 1), L(13)))}), st: 1440,
		jeu: ({t, d}) => {const k = lis(k01(t, M(12, "recouvrir"), M(12, "d'or") + 0.4)), y = mx(-1.2 - 1.8, -1.2 + 2.4, ((t * 1.1) % 1));
			return <><group position={[-0.7, 2.42, -1.2]} rotation={[0, 0, -Math.PI / 2]}><group rotation={[0, Math.PI / 2, 0]}><SabreAme cadre="lame" couleur="rouge" age={t} allume={1 - 0.5 * k} peinture={k} lumiere={2} /></group></group>
				<Pj nom="Fo" tn={forgeron()} t={t} p={[0.2, 0, -3.3]} lacet={0} a={{...pose("repos"), brasD: [66, 10, 14, 30, 0], brasG: [20, 10, 30], taille: [12, 0, 0]}} humeur="attentif" vif={0.3} parties={VIF.corps} expr="neutre"
					fx={(pv) => {const h = handOf(pv, -1); return <group position={[h[0], h[1] - 0.2, h[2]]} rotation={[Math.PI * 0.9, 0, 0.2]}><Pinceau s={1.1} /></group>;}} />
				<group position={[2.1, 2.4, -1.2]}><PotPeinture s={1.2} /></group></>;}},
	{n: "12c", t: M(12, "d'autre") + 0.35, lieu: "lrForge", vue: {de: [4.6, 4.3, 0.4], vers: [7.9, 2.9, 2.8], a: [5.2, 4.1, 0.8], aVers: [7.9, 2.9, 2.8], fov: 42, flou: 2}, sujet: [7.9, 2.8, 2.8], rayon: 3, ecl: fp(ECL_LR.forge, 2.2), lp: (t) => ({bougie: 1 - 0.9 * lis(k01(t, M(12, "Il", 0, 1), L(13)))}),
		jeu: () => <><pointLight position={[7.4, 3.6, 3]} color="#ffb060" intensity={40} distance={9} decay={2} /><mesh position={[7.9, 3.0, 3]}><sphereGeometry args={[0.12, 8, 6]} /><meshBasicMaterial color="#ffd080" toneMapped={false} /></mesh></>},
	{n: "12d", t: M(12, "recouvrir") - 0.1, lieu: "lrForge", vue: {de: [0.5, 4.2, 7.2], vers: [-7.4, 3.0, 5.6], a: [-1.5, 4.0, 7.0], aVers: [-7.4, 3.0, 5.6], fov: 40, flou: 2}, sujet: [-7.4, 2.8, 5.6], rayon: 2.6, ecl: fp(ECL_LR.forge, 1.9), lp: () => ({bougie: 0.3}), st: 1440,
		jeu: ({t}) => <Pj nom="Yu" tn={YUNA_NUIT} t={t} p={LR.forge.tabouret} lacet={-60} expr="fermes" a={poser({...pose("assis", t, {sol: false}), cou: [10, -10, 8], taille: [10, 0, 0], brasD: [30, 6, 50], brasG: [30, 6, 50]})} humeur="las" vif={0.4} parties={VIF.souffle} ouverts={false} />},
	{n: "13a", t: L(13) - 0.04, lieu: "lrForge", vue: {de: [-3.6, 4.3, 4.6], vers: [0.8, 2.6, -1.2], a: [-2.4, 4.0, 3.2], aVers: [0.8, 2.6, -1.2], fov: 44, flou: 1}, sujet: [0.8, 2.8, -1.2], rayon: 4, ecl: fp(ECL_LR.forgeAube, 1.7), lp: () => ({aube: 1, braises: 0.3, dore: 1, bougie: 0.05}), st: 1440,
		jeu: ({t}) => <group position={[0.6, 2.42, -1.2]} rotation={[0, 0, -Math.PI / 2]}><group rotation={[0, Math.PI / 2, 0]}><SabreAme cadre="lame" couleur="rouge" age={t} peinture={1} allume={0.2} lumiere={4} /></group></group>},
	{n: "13b", t: M(13, "Il") - 0.05, lieu: "lrForge", vue: {de: [-1.8, 4.1, 0.9], vers: [0.6, 2.45, -1.2], a: [1.4, 3.9, 0.6], aVers: [1.4, 2.45, -1.2], fov: 36, flou: 2}, sujet: [0.6, 2.6, -1.2], rayon: 2.6, ecl: fp(ECL_LR.forgeAube, 1.7), lp: () => ({aube: 1, braises: 0.3, dore: 1, bougie: 0.05}),
		jeu: ({t}) => <group position={[0.6, 2.42, -1.2]} rotation={[0, 0, -Math.PI / 2]}><group rotation={[0, Math.PI / 2, 0]}><SabreAme cadre="lame" couleur="rouge" age={t} peinture={1} allume={0.2} lumiere={4} /></group></group>},
	{n: "13b2", t: M(13, "Sur") - 0.05, lieu: "lrForge", vue: {de: [3.2, 4.2, 3.2], vers: [0, 2.0, -1.2], a: [3.4, 4.0, 2.2], aVers: [0, 2.2, -1.2], fov: 40, flou: 2}, sujet: [0, 2.3, -1.2], rayon: 3, ecl: fp(ECL_LR.forgeAube, 1.7), lp: () => ({aube: 1, braises: 0.3, dore: 1, bougie: 0.05}), jeu: () => null},
	{n: "13c", t: M(13, "Et") - 0.05, lieu: "lrForge", vue: gF(40, 8.2, {fov: 29, flou: 3}), sujet: [FP[0], 5.0, FP[2]], rayon: 2.8, ecl: fp(ECL_LR.forgeAube, 2.0), lp: () => ({aube: 1, braises: 0.3, dore: 1, bougie: 0.05}), st: 1440,
		jeu: ({t, d}) => <Pj {...forgeronA(t, {lacet: 40, tn: {...FORGERON_DORE, ...forgeron({dore: true, sourcils: sourcilsT(t, [[0, "neutre"], [M(13, "sourcils") + 0.05, "colere"]])})}, a: {...pose("repos"), brasD: [20, 30, 100], brasG: [20, 30, 100], cou: [-6, 0, 0], taille: [-4, 0, 0]}, humeur: "fier"})} />},

	// ======================================== la cérémonie
	{n: "14a", t: L(14) - 0.04, lieu: "lrCour", vue: {de: [14, 15, 34], vers: [0, 5, -14], a: [8, 11, 30], aVers: [0, 4.5, -12], fov: 52, flou: 0}, sujet: [0, 4.5, -3], rayon: 8, ecl: fp(ECL_LR.cour, 1.3), st: 1400,
		jeu: ({t}) => <><Pj nom="Di" tn={DIRECTEUR} t={t} p={C.estrade.directeur} lacet={0} expr="sourire" a={{...pose("repos"), brasD: [6, 8, 14], brasG: [6, 8, 14]}} humeur="calme" vif={0.25} parties={VIF.souffle} />
			<Eleves t={t} l={RANGS.map((q) => [q.x, q.z, q.lacet] as [number, number, number])} /></>},
	{n: "14b", t: M(14, "les") - 0.05, lieu: "lrCour", vue: {de: [-10, 4.8, -8], vers: [-4, 4.8, -1.6], a: [3, 4.8, -8], aVers: [5, 4.8, -1.6], fov: 48, flou: 1}, sujet: [0, 4.6, -1.6], rayon: 8, ecl: fp(ECL_LR.cour, 1.4), st: 1400,
		jeu: ({t}) => <Eleves t={t} l={RANGS.filter((_, i) => i < 12).map((q) => [q.x, q.z, q.lacet] as [number, number, number])} /> },
	{n: "14c", t: M(14, "Bleu") - 0.12, lieu: "lrCour", vue: gros([-3, 4.8, -1.6], 180 + 160, 9.6, {fov: 32, flou: 4, pas: 0.8, dy: 0}), sujet: [-3, 4.8, -1.6], rayon: 2.8, ecl: fp(ECL_LR.cour, 1.9), st: 1440,
		jeu: ({t}) => <Pj nom="E1" tn={eleveSabre(11)} t={t} p={[-3, 0, -1.6]} lacet={340} a={DRESSE} humeur="fier" vif={0.5} expr={t < T_B1 ? "determine" : "surpris"} fourreau="eleve" vide sab={sab("bleu", {angle: 0, roule: 90, lumiere: 12, allume: lis(k01(t, T_B1, T_B1 + 0.25))})} />},
	{n: "14d", t: M(14, "Bleu", 0, 1) - 0.12, lieu: "lrCour", vue: gros([2.4, 4.8, 0.2], 200, 9.6, {fov: 32, flou: 4, pas: 0.8, dy: 0}), sujet: [2.4, 4.8, 0.2], rayon: 2.8, ecl: fp(ECL_LR.cour, 1.9), st: 1440,
		jeu: ({t}) => <Pj nom="E2" tn={eleveSabre(12, {genre: "fille"})} t={t} p={[2.4, 0, 0.2]} lacet={200} a={DRESSE} humeur="fier" vif={0.5} expr={t < T_B2 ? "determine" : "joie"} fourreau="eleve" vide sab={sab("bleu", {angle: 0, roule: 90, lumiere: 12, allume: lis(k01(t, T_B2, T_B2 + 0.25))})} />},
	{n: "14e", t: M(14, "Or") - 0.12, lieu: "lrCour", vue: gros([5, 4.8, -1.6], 200, 9.6, {fov: 32, flou: 4, pas: 0.8, dy: 0}), sujet: [5, 4.8, -1.6], rayon: 2.8, ecl: fp(ECL_LR.cour, 1.9), st: 1440,
		jeu: ({t}) => <><Pj nom="E3" tn={eleveSabre(13)} t={t} p={[5, 0, -1.6]} lacet={200} a={DRESSE} humeur="fier" vif={0.5} expr={t < T_O14 ? "determine" : "sourire"} fourreau="eleve" vide sab={sab("or", {angle: 0, roule: 90, garniture: "darius", lumiere: 12, allume: lis(k01(t, T_O14, T_O14 + 0.25))})} />
			<Eleves t={t} l={[[2.4, -1.6, 160], [7.6, -1.6, 160]]} g={5} mode="murmure" /></>},
	{n: "15a", t: L(15) - 0.04, lieu: "lrCour", vue: gros([0.4, 4.9, -3.0], 185, 10, {fov: 32, flou: 4, pas: 1.0, dy: -0.1}), sujet: [0.4, 4.9, -3.0], rayon: 2.8, ecl: fp(ECL_LR.cour, 1.7), st: 1440,
		jeu: ({t, d}) => <><Pj nom="Da" tn={DA_U} t={t} p={[0.4, 0, mx(-6.4, -3.0, lis(k01(d, 0, 0.7)))]} lacet={185} expr="mepris" a={{...pose("repos"), brasD: [8, 14, 20], brasG: [8, 14, 20], cou: [-8, 0, 0]}} humeur="fier" vif={0.5} fourreau="darius" />
			<Pj nom="Di" tn={DIRECTEUR} t={t} p={C.estrade.directeur} lacet={0} expr="sourire" a={{...pose("repos"), brasD: [6, 8, 14], brasG: [6, 8, 14]}} humeur="calme" vif={0.2} parties={VIF.souffle} /></>},
	{n: "15b", t: M(15, "Lame") - 0.05, lieu: "lrCour", vue: gros([0.4, 5.8, -3.0], 150, 10.6, {fov: 40, flou: 4, pas: 1.0, dy: -0.8, tourne: -14}), sujet: [0.4, 4.9, -3.0], rayon: 2.8, ecl: fp(ECL_LR.cour, 1.9), st: 1440,
		jeu: ({t, d}) => {const k = lis(k01(d, 0, 0.5)), q = lis(k01(d, 0.5, 0.9));
			return <Pj nom="Da" tn={DA_U} t={t} p={[0.4, 0, -3.0]} lacet={150} expr="mepris" a={{...pose("repos"), brasD: [mx(10, 150, k) - 40 * q, 24, 30 + 40 * k, 0, 0], brasG: [8, 14, 20], cou: [-6, 0, 0], taille: [0, 0, 8 * k]}} humeur="fier" vif={0.5} parties={VIF.corps} fourreau="darius" vide
				sab={sab("or", {angle: 25 - 10 * q, garniture: "darius", lumiere: 12, allume: 1})} />;}},
	{n: "16a", t: L(16) - 0.04, lieu: "lrCour", vue: gros([-0.1, 4.8, 0.2], 195, 9.8, {fov: 32, flou: 4, pas: 1.0, dy: -0.1}), sujet: [-0.1, 4.8, 0.2], rayon: 2.8, ecl: fp(ECL_LR.cour, 1.9), st: 1440,
		jeu: ({t, d}) => <Pj nom="Yu" tn={YU_U} t={t} p={[-0.1, 0, 0.2]} lacet={195} expr={d < 0.8 ? "determine" : "peur"} a={{...pose("repos"), brasD: [26 + 10 * lis(k01(d, 0.2, 1.2)), 8, 40, 0, 0], brasG: [8, 14, 20], cou: [-4, 0, 0]}} humeur="tendu" vif={0.6} parties={VIF.corps} fourreau="yuna" />},
	{n: "16b", t: T_YU_OR - 0.05, lieu: "lrCour", vue: gros([-0.1, 4.8, 0.2], 215, 10, {fov: 32, flou: 4, pas: 0.9, dy: 0, tourne: 8}), sujet: [-0.1, 4.8, 0.2], rayon: 2.8, ecl: fp(ECL_LR.cour, 1.9), st: 1440,
		jeu: ({t, d}) => <><Pj nom="Yu" tn={YU_U} t={t} p={[-0.1, 0, 0.2]} lacet={215} expr="surpris" a={{...pose("repos"), brasD: [40, 34, 80, -4, 0], brasG: [8, 14, 20], cou: [-4, 0, 0]}} humeur="tendu" vif={0.5} parties={VIF.corps} fourreau="yuna" vide sab={sab("or", {peinture: 1, angle: 0, roule: 90, lumiere: 12, allume: 1})} />
			<Eleves t={t} t0={T_YU_OR} l={[[3.2, 3.6, 150], [-3.6, 3.4, 210], [5.0, 0.4, 120]]} g={8} mode="murmure" /></>},
	{n: "17a", t: M(17, "De") - 0.05, lieu: "lrCour", vue: gros([-2.4, 4.9, 5.0], 20, 9.6, {fov: 32, flou: 4, pas: 0.9, dy: -0.1}), sujet: [-2.4, 4.9, 5.0], rayon: 2.8, ecl: fp(ECL_LR.cour, 1.9), st: 1440,
		jeu: ({t}) => <Pj nom="Da" tn={DA_U} t={t} p={[-2.4, 0, 5.0]} lacet={20} qui="darius" expr="mepris" a={{...pose("repos"), brasD: [8, 14, 20], brasG: [8, 14, 20], cou: [-4, 0, 0]}} humeur="fier" vif={0.6} fourreau="darius" vide sab={sab("or", {angle: 30, garniture: "darius", lumiere: 10})} />},
	{n: "17b", t: M(17, "Prouve") - 0.08, lieu: "lrCour", vue: gros([-2.4, 4.9, 5.0], -25, 9.6, {fov: 32, flou: 4, pas: 0.9, dy: 0, tourne: 8}), sujet: [-2.4, 4.9, 5.0], rayon: 2.8, ecl: fp(ECL_LR.cour, 1.9), st: 1440,
		jeu: ({t, d}) => <Pj nom="Da" tn={DA_U} t={t} p={[-2.4, 0, 5.0]} lacet={-25} qui="darius" expr="colere" a={{...pose("repos"), brasD: [mx(40, 82, lis(k01(d, 0, 0.25))), 38, 6, 0, 0], brasG: [8, 14, 20], cou: [-4, 8, 0], taille: [8, 0, 10]}} humeur="tendu" vif={0.5} parties={VIF.corps} fourreau="darius" vide
			sab={sab("or", {angle: 70, garniture: "darius", lumiere: 8, roule: 0})} />},

	// ======================================== le duel
	{n: "18a", t: L(18) - 0.04, lieu: "lrCour", vue: {de: [-1.5, 5.4, 17.5], vers: [0, 4.6, 6], a: [-0.5, 5.4, 15], aVers: [0, 4.6, 6], fov: 46, flou: 1.5}, sujet: [0, 4.6, 6], rayon: 4, ecl: fp(ECL_LR.cour, 1.4), st: 1400,
		jeu: ({t, d}) => {const u = lis(k01(d, 0.2, 0.7));
			return <><Pj nom="Da" tn={DA_U} t={t} p={[mx(-5.6, -2.6, u), 0, 6]} lacet={90} expr="colere" a={{...pose("courir", t * 1.3), brasD: [52, -12, 38, 0, 0], brasG: [40, 10, 40]}} humeur="tendu" vif={0.2} parties={VIF.tete} fourreau="darius" vide sab={sab("or", {angle: GARDE_ANGLE, garniture: "darius", lumiere: 10})} />
				<Pj nom="Yu" tn={YU_U} t={t} p={[2.6, 0, 6]} lacet={-90} expr="determine" a={GARDE} humeur="tendu" vif={0.6} parties={VIF.corps} fourreau="yuna" vide sab={sab("or", {peinture: 1, angle: GARDE_ANGLE, lumiere: 10, deuxMains: true})} />
				<Eleves t={t} l={CERCLE.filter((_, i) => i % 2 === 0 && i < 12).map((q) => [q.x, q.z, q.lacet] as [number, number, number])} centre={[D[0], 0, D[2]]} g={4} t0={L(18)} mode="murmure" /></>;}},
	{n: "18b", t: M(18, "Devant") - 0.05, lieu: "lrCour", vue: {de: [10, 13, 24], vers: [0, 3, 4], a: [8, 14, 21], aVers: [0, 3, 4], fov: 48, flou: 0}, sujet: [0, 4.6, 6], rayon: 7, ecl: fp(ECL_LR.cour, 1.3), st: 1400,
		jeu: ({t}) => <><Duelistes t={t} />
			<Eleves t={t} l={CERCLE.map((q) => [q.x, q.z, q.lacet] as [number, number, number])} g={2} mode="murmure" centre={[D[0], 0, D[2]]} />
			<Pj nom="Di" tn={DIRECTEUR} t={t} p={C.estrade.directeur} lacet={0} expr="sourire" a={{...pose("repos"), brasD: [6, 8, 14], brasG: [6, 8, 14], taille: [10, 0, 0]}} humeur="calme" vif={0.3} parties={VIF.souffle} /></>},
	{n: "19a", t: L(19) - 0.04, lieu: "lrCour", vue: {de: [-0.8, 7.7, 15.5], vers: [0, 5.0, 6], a: [-0.2, 7.6, 13.5], aVers: [0, 5.0, 6], fov: 44, flou: 1.5}, sujet: [0, 4.8, 6], rayon: 4, ecl: fp(ECL_LR.cour, 1.5), chocs: [T_C1], st: 1400,
		jeu: ({t}) => <><Duelistes t={t} /><ChocLames p={[0, 5.0, 6]} age={t - T_C1} couleur="or" /><Eleves t={t} l={AR(5, 2)} g={4} centre={[D[0], 0, D[2]]} /></>},
	{n: "19b", t: M(19, "Sept") - 0.05, lieu: "lrCour", vue: {de: [4.6, 7.7, 14], vers: [2.4, 4.6, 6], a: [3.8, 7.6, 12.4], aVers: [2.2, 4.6, 6], fov: 34, flou: 3}, sujet: [2.4, 4.4, 6], rayon: 3, ecl: fp(ECL_LR.cour, 1.7), st: 1440,
		jeu: ({t}) => <><Duelistes t={t} /></>},
	{n: "20a", t: L(20) - 0.04, lieu: "lrCour", vue: {de: [-0.5, 7.7, 15], vers: [0, 5.2, 6], a: [0.3, 7.6, 13], aVers: [0, 5.2, 6], fov: 40, flou: 1.5}, sujet: [0, 4.8, 6], rayon: 4, ecl: fp(ECL_LR.cour, 1.5), chocs: [T_C2], st: 1400,
		jeu: ({t}) => <><Duelistes t={t} /><ChocLames p={[0, 5.0, 6]} age={t - T_C2} couleur="or" force={1.5} /></>},
	{n: "20b", t: T_ECL - 0.15, lieu: "lrCour", vue: {de: [0.2, 7.6, 12.6], vers: [0.8, 5.8, 6], a: [0.6, 7.5, 11.2], aVers: [0.8, 5.8, 6], fov: 26, flou: 3}, sujet: [1.4, 5.5, 6], rayon: 3, ecl: fp(ECL_LR.cour, 1.7), st: 1440,
		jeu: ({t}) => <><Duelistes t={t} ecaille={lis(k01(t, T_ECL, T_ECL + 0.4)) * 0.15} lent /></>},
	{n: "21a", t: L(21) - 0.04, lieu: "lrCour", vue: {de: [2.4, 7.7, 14.5], vers: [1.4, 5.0, 6], a: [1.8, 7.6, 13], aVers: [1.2, 5.0, 6], fov: 38, flou: 1.5}, sujet: [2.0, 4.8, 6], rayon: 3, ecl: fp(ECL_LR.cour, 1.7), chocs: [T_CASSE], st: 1400,
		jeu: ({t}) => <><Duelistes t={t} /></>},
	{n: "21b", t: T_CASSE - 0.2, lieu: "lrCour", vue: {de: [-3.6, 7.7, 14], vers: [-1.6, 5.2, 6], a: [-2.8, 7.6, 12.6], aVers: [-1.2, 5.2, 6], fov: 40, flou: 1}, sujet: [-1.8, 5, 6], rayon: 3.4, ecl: fp(ECL_LR.cour, 1.6), chocs: [T_CASSE], st: 1400,
		jeu: ({t}) => <><Duelistes t={t} /><ChocLames p={[-0.4, 5.4, 6]} age={t - T_CASSE} couleur="or" force={2} /></>},
	{n: "22a", t: L(22) - 0.04, lieu: "lrCour", vue: {de: [1.2, 7.6, 12.4], vers: [1.2, 5.6, 6], a: [1.4, 7.5, 11], aVers: [1.2, 5.6, 6], fov: 28, flou: 3}, sujet: [2.2, 5, 6], rayon: 3, ecl: fp(ECL_LR.cour, 1.7), st: 1440,
		jeu: ({t}) => <><Duelistes t={t} ecaille={lis(k01(t, M(22, "peinture") + 0.05, M(22, "peinture") + 0.9))} /></>},
	{n: "23a", t: L(23) - 0.05, lieu: "lrCour", vue: {de: [-1.8, 2.0, 13.8], vers: [-1.0, 6.8, 6], a: [-1.4, 1.9, 12.6], aVers: [-1.0, 7.0, 6], fov: 62, flou: 1}, sujet: [0, 4.7, 6], rayon: 4, ecl: (t) => fp(ECL_LR.courRouge(lis(k01(t, T_ROUGE - 0.02, T_ROUGE + 0.3))), 1.8), st: 1560,
		lp: (t) => ({rouge: lis(k01(t, T_ROUGE - 0.02, T_ROUGE + 0.3)), rougeP: [0.6, 8.4, 6]}),
		jeu: ({t}) => <><Pj nom="Yu" tn={YU_U} t={t} p={[0, 0, 6]} lacet={25} expr={t < T_ROUGE ? "surpris" : "determine"} a={{...LEVE, brasD: [165, 28, 12, 0, 0]}} humeur="tendu" vif={0.4} parties={VIF.corps} fourreau="yuna" vide sab={sab("rouge", {lumiere: 14, allume: 1, angle: 80})} />
			<Eleves t={t} l={CERCLE.slice(2, 12).map((q) => [q.x, q.z, q.lacet] as [number, number, number])} g={6} centre={[D[0], 0, D[2]]} mode="murmure" /></>},
	{n: "23b", t: M(23, "Devant") - 0.05, lieu: "lrCour", vue: {de: [14, 16, 30], vers: [0, 3, 2], a: [11, 17, 27], aVers: [0, 3, 2], fov: 50, flou: 0}, sujet: [0, 4.7, 6], rayon: 8, ecl: fp(ECL_LR.courRouge(1), 1.4), lp: () => ({rouge: 1, rougeP: [0.6, 8.4, 6]}), st: 1400,
		jeu: ({t}) => <><Pj nom="Yu" tn={YU_U} t={t} p={[0, 0, 6]} lacet={0} expr="determine" a={LEVE} humeur="tendu" vif={0.4} parties={VIF.corps} fourreau="yuna" vide sab={sab("rouge", {lumiere: 14, allume: 1})} />
			<Eleves t={t} t0={M(23, "Devant")} l={CERCLE.map((q) => [q.x, q.z, q.lacet] as [number, number, number])} g={6} centre={[D[0], 0, D[2]]} mode="recul" /></>},

	// ======================================== le directeur
	{n: "24a", t: L(24) - 0.04, lieu: "lrCour", vue: gros([-3.8, 2.6, 8.6], 20, 9.6, {fov: 32, flou: 4, pas: 1.2, dy: 1.6, vy: 0.4}), sujet: [-3.8, 3.2, 8.6], rayon: 2.8, ecl: fp(ECL_LR.courRouge(1), 2.3), lp: () => ({rouge: 1, rougeP: [0.6, 8.4, 6]}), st: 1440,
		jeu: ({t, d}) => <Pj nom="Da" tn={DA_U} t={t} p={[-3.8, 0, 8.6]} lacet={20} qui="darius" expr={d < 0.7 ? "horreur" : "colere"} a={poser({...pose("assis", t, {sol: false}), brasD: [30, 10, 30], brasG: [60, 20, 50], taille: [-10, 0, 0], cou: [-8, 0, 0]})} humeur="tendu" vif={0.6} parties={VIF.souffle} fourreau="darius" vide />},
	{n: "25a", t: L(25) - 0.04, lieu: "lrCour", vue: {de: [0, 8.2, 2], vers: [0, 3.2, -12], a: [1.5, 7.8, 0], aVers: [0, 3.2, -12], fov: 44, flou: 1}, sujet: [0, 4.2, -12], rayon: 4, ecl: fp(ECL_LR.courRouge(1), 1.8), lp: () => ({rouge: 1, rougeP: [0.6, 8.4, 6]}), st: 1400,
		jeu: ({t, d}) => <><Directeur t={t} z={mx(-14, -3.5, lis(k01(t, L(25) + 0.2, M(25, "Lui-même") + 0.8)))} />
			{[-1, 1].map((s) => <Pj key={s} nom={"Gg" + s} tn={gardeEcole(s + 3)} t={t} p={[3.4 * s, 0, mx(-14, -4, lis(k01(t, L(25) + 0.5, M(25, "Lui-même") + 1.1)))]} lacet={0} a={poser(pose("marcher", t, {vitesse: 0.9}))} humeur="calme" vif={0.2} parties={VIF.haut} expr="neutre" />)}</>},
	{n: "25b", t: M(25, "Lui-même") - 0.05, lieu: "lrCour", vue: {de: [0, 8.8, -10.8], vers: [0, 2.4, 0], a: [0, 8.2, -10.2], aVers: [0, 2.4, 0], fov: 56, flou: 1}, sujet: [0, 4.2, -4], rayon: 6, ecl: fp(ECL_LR.courRouge(1), 1.6), lp: () => ({rouge: 1, rougeP: [0.6, 8.4, 6]}), st: 1500,
		jeu: ({t}) => <><Directeur t={t} z={mx(-6.5, -1.5, lis(k01(t, M(25, "Lui-même") - 0.1, L(26))))} />
			<Eleves t={t} t0={M(25, "Lui-même")} mode="recul" g={9} centre={[0, 0, -2]} l={[[-2.4, -5.0, 0], [2.4, -4.6, 0], [-2.6, -2.2, 40], [2.6, -2.6, -40], [-2.8, 0.4, 60], [2.8, 0, -60], [-5.6, -4, 0], [5.6, -3.4, 0]]} /></>},
	{n: "26a", t: L(26) - 0.04, lieu: "lrCour", vue: {de: [-3.2, 5.8, -4.2], vers: [0, 5.1, 4.2], a: [-2.4, 5.6, -3.2], aVers: [0, 5.1, 4.2], fov: 38, flou: 1.5}, sujet: [0, 4.8, 4.2], rayon: 3, ecl: fp(ECL_LR.courRouge(0.7), 1.7), lp: () => ({rouge: 0.7, rougeP: [0, 6, 4.4]}), st: 1440,
		jeu: ({t}) => <Yuna26 t={t} tremble={lis(k01(t, M(26, "trembler") - 0.1, M(26, "trembler") + 0.4))} tire={[0, -0.1, -1]} />},
	{n: "26b", t: M(26, "Elle") - 0.05, lieu: "lrCour", vue: {de: [4.6, 5.8, -2.6], vers: [-1.8, 4.9, 5.4], a: [3.8, 5.6, -1.6], aVers: [-1.8, 4.9, 5.4], fov: 46, flou: 1.5}, sujet: [-1.8, 4.8, 5.4], rayon: 3.4, ecl: fp(ECL_LR.courRouge(0.7), 1.7), lp: () => ({rouge: 0.7, rougeP: [0, 6, 4.4]}), st: 1440,
		jeu: ({t, d}) => <><Yuna26 t={t} tremble={1} tire={[mx(-1, 0, lis(k01(d, 0.4, 1.4))), -0.1, mx(0.4, -1, lis(k01(d, 0.4, 1.4)))]} />
			<Pj nom="Da" tn={DA_U} t={t} p={[-5.2, 0, 6.4]} lacet={80} expr="horreur" a={poser({...pose("assis", t, {sol: false}), brasD: [30, 10, 30], brasG: [60, 20, 50], taille: [-10, 0, 0]})} humeur="tendu" vif={0.6} parties={VIF.souffle} fourreau="darius" vide /></>},
	{n: "26c", t: M(26, "Elle", 0, 1) - 0.05, lieu: "lrCour", vue: {de: [9.0, 5.6, 2.8], vers: [0, 5.2, 2.2], a: [8.2, 5.5, 2.6], aVers: [0, 5.2, 2.0], fov: 44, flou: 1.5}, sujet: [0, 4.8, 2.4], rayon: 3.4, ecl: fp(ECL_LR.courRouge(0.8), 1.7), lp: () => ({rouge: 0.8, rougeP: [0, 6, 4.4]}), st: 1440,
		jeu: ({t, d}) => <><Yuna26 t={t} tremble={1} tire={[0, -0.12, -1]} pas={lis(k01(d, 0.2, 0.8))} /><Directeur t={t} z={0.4} lacet={0} fixe /></>},
	{n: "27a", t: L(27) - 0.04, lieu: "lrCour", vue: {de: [10.4, 5.4, 4.4], vers: [0, 5.0, 2.0], a: [9.6, 5.4, 3.6], aVers: [0, 5.0, 2.0], fov: 42, flou: 1.5}, sujet: [0, 4.8, 2.6], rayon: 4, ecl: fp(ECL_LR.courRouge(0.8), 1.7), lp: () => ({rouge: 0.8, rougeP: [0, 6, 4.4]}), st: 1440,
		jeu: ({t}) => <><Yuna26 t={t} tremble={1} tire={[0, -0.12, -1]} pas={1} /><Directeur t={t} z={0.4} lacet={0} fixe /></>},
	{n: "27b", t: M(27, "Il", 0, 1) - 0.05, lieu: "lrCour", vue: {de: [5.4, 5.0, 11.6], vers: [0.2, 4.4, 0.4], a: [4.6, 4.9, 10.4], aVers: [0.2, 4.4, 0.4], fov: 40, flou: 3}, sujet: [0.3, 4.9, 0.4], rayon: 2.8, ecl: fp(ECL_LR.courRouge(0.8), 1.9), lp: () => ({rouge: 0.45, rougeP: [0, 6, 4.4]}), st: 1440,
		jeu: ({t}) => <Pj nom="Di" tn={DIRECTEUR} t={t} p={[0, 0, 0.4]} lacet={20} expr="neutre" regard={[0, t < M(27, "regardait", 0, 1) ? 0.1 : -0.6]} a={{...pose("repos"), ...(t > M(27, "sa") - 0.2 ? MAIN_AU_COL : {})}} humeur="tendu" vif={0.2} parties={VIF.souffle} />},
	{n: "28a", t: L(28) - 0.04, lieu: "lrCour", vue: {de: [5.9, 5.6, 14.5], vers: [0.4, 5.35, 0.4], a: [4.9, 5.55, 12.6], aVers: [0.4, 5.35, 0.4], fov: 24, flou: 3}, sujet: [0.5, 5.35, 1.7], rayon: 2.4, ecl: fp(ECL_LR.courRouge(0.9), 2.0), lp: () => ({rouge: 0.5, rougeP: [0, 6, 4.4]}), st: 1440,
		jeu: ({t}) => <Pj nom="Di" tn={DIRECTEUR} t={t} p={[0, 0, 0.4]} lacet={20} qui="directeur" expr="sourire" a={{...pose("repos"), ...MAIN_AU_COL}} humeur="calme" vif={0.15} parties={VIF.souffle} />},
];

// ---------------------------------------------------------------- scènes partagées
/** Le duel : Darius (−2,6) à gauche, Yuna à droite, lames d'or ; trois coups, la lame de Darius casse à T_CASSE. Une seule simulation, chaque plan la filme. */
const frappeW = (t: number, tC: number) => {const a = lis(k01(t, tC - 0.42, tC - 0.12)), b = lis(k01(t, tC - 0.12, tC)), c = lis(k01(t, tC, tC + 0.4)); return a * (1 - b) - 0.3 * b * (1 - c);};
const Duelistes: React.FC<{t: number; ecaille?: number; lent?: boolean}> = ({t, ecaille = 0, lent}) => {
	const w1 = frappeW(t, T_C1), w2 = frappeW(t, T_C2), wy = frappeW(t, T_C3 - 0.05);
	const wD = Math.max(w1, 0) + Math.max(w2, 0) + Math.min(w1, 0) + Math.min(w2, 0);
	const cass = t >= T_CASSE, ageC = t - T_CASSE, tomb = lis(k01(t, T_CASSE + 0.05, T_CASSE + 0.6));
	const brasDD: [number, number, number, number, number] = [52 + 85 * (w1 + w2), -12, 38, 0, 0];
	const aD: Angles4 = {...GARDE, brasD: brasDD, racine: [0, 6 * (w1 + w2) + 6 * wy, 0], taille: [-8 * (w1 + w2) * 0 + 8 * Math.abs(wD) * 0, 0, 0]};
	const aDd = tomb > 0 ? poser(mix(aD, {...pose("assis", t, {sol: false}), brasD: [-16, 30, 40], brasG: [-16, 30, 40], cou: [10, 0, 0], taille: [-8, 0, 0]}, tomb)) : aD;
	const aY: Angles4 = {...GARDE, brasD: [52 + 28 * (Math.max(0, w1) + Math.max(0, w2)) + 60 * Math.max(0, wy) - 8 * Math.min(0, wy), -12, 38, 0, 0], racine: [0, -6 * Math.max(0, w1) - 6 * Math.max(0, w2) + 8 * wy, 0]};
	const xD = -2.6 + 0.3 * lis(k01(t, T_C3 - 0.4, T_C3)) - 0.6 * lis(k01(t, T_CASSE, T_CASSE + 0.4));
	void lent;
	return <>
		<Pj nom="Da" tn={DA_U} t={t} p={[tomb > 0 ? xD - 0.5 * tomb : xD, 0, 6]} lacet={90} expr={cass ? "choque" : "colere"} a={aDd} humeur="tendu" vif={0.5} fourreau="darius" vide
			sab={sab("or", {angle: GARDE_ANGLE, garniture: "darius", lumiere: 10, deuxMains: tomb < 0.01, casse: cass, casseAge: ageC})} />
		<Pj nom="Yu" tn={YU_U} t={t} p={[2.6 - 0.4 * Math.max(0, w1) * 0, 0, 6]} lacet={-90} expr={t > T_ECL ? "surpris" : "determine"} a={aY} humeur="tendu" vif={0.5} fourreau="yuna" vide
			sab={sab(couleurYuna(t), {peinture: 1, ecaille, apresEcaille: Math.max(0, t - T_ECL - 0.4), angle: GARDE_ANGLE, lumiere: 10, deuxMains: true})} />
		{cass && ageC > 0.7 && <group position={[1.4, 0.9, 6.9]} rotation={[0.35, 0.4, 0.2]}><MoitieSabre couleur="or" /></group>}
	</>;
};
/** Le directeur qui avance vers Yuna (z), gants blancs, redingote. */
const Directeur: React.FC<{t: number; z: number; lacet?: number; fixe?: boolean}> = ({t, z, lacet = 0, fixe}) => {
	const s = Math.max(0, Math.min(1, (-10.8 - z) / 3.2)), y = z < -10.8 ? 0.4 * Math.floor(5 * s + 1e-6) : 0;
	return <Pj nom="Di" tn={DIRECTEUR} t={t} p={[0, y, z]} lacet={lacet} expr="sourire" a={fixe ? {...pose("repos")} : poser(pose("marcher", t, {vitesse: 0.75}))} humeur="calme" vif={0.2} parties={VIF.souffle} />;
};
/** Yuna qui tient la lame tremblante à deux mains (26-27) ; `pas` 0…1 : elle est entraînée d'un pas vers le directeur. */
const Yuna26: React.FC<{t: number; tremble: number; tire: V3; pas?: number}> = ({t, tremble, tire, pas = 0}) => (
	<Pj nom="Yu" tn={YU_U} t={t} p={[0, 0, 4.4 - 0.8 * pas]} lacet={180} expr="surpris" a={GARDE} humeur="tendu" vif={0.5} fourreau="yuna" vide
		sab={sab("rouge", {angle: GARDE_ANGLE, lumiere: 12, tremble, tire, deuxMains: true})} />
);

// ---------------------------------------------------------------- plans triés, scène
const PLANS: PlanLR[] = [...PLANS_RAW].sort((a, b) => a.t - b.t);
const idx = (t: number) => {let i = 0; for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j; return i;};
const Scene: React.FC<{t: number; repere?: boolean}> = ({t: tv, repere}) => {
	const pret = usePret4();
	const t = Math.min(tv, FIN_LR1 - 0.02), i = idx(t);
	const p = PLANS[i], fin = i + 1 < PLANS.length ? PLANS[i + 1].t : FIN_LR1, d = t - p.t, k = d / (fin - p.t);
	const Lx = LIEUX[p.lieu] as (typeof LIEUX)["lrCour"], O = Lx.O;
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
			<Lieu t={t} {...(p.lp?.(t) ?? {})} />
			{pret && p.jeu({t, d, k, dur: fin - p.t})}
		</group>
	</>);
};

// ---------------------------------------------------------------- sous-titres, voiles, repères, compositions
type Mot = {mot: string; debut: number; fin: number; ligne: number};
const MOTS = (mots as {mots: Mot[]}).mots;
type Bloc = {m: string; debut: number; fin: number};
const BLOCS: Bloc[] = (() => {
	const out: Bloc[] = [];
	for (let i = 0; i < MOTS.length; i++) {
		const a = MOTS[i], b = MOTS[i + 1];
		if (b && b.ligne === a.ligne && a.mot.length + b.mot.length <= 10 && b.debut - a.fin < 0.25 && !/^(Bleu|Or|Rouge)$/i.test(a.mot) && !/^(Bleu|Or|Rouge)$/i.test(b.mot)) {out.push({m: `${a.mot} ${b.mot}`, debut: a.debut, fin: b.fin}); i++;}
		else out.push({m: a.mot, debut: a.debut, fin: a.fin});
	}
	return out;
})();
const COUL: [RegExp, string][] = [[/rouge|assassin|sang|tué/i, "#ff4a5a"], [/bleu|remparts/i, "#6fb8ff"], [/\bor\b|d'or|dorée|sourcils/i, "#ffd93b"], [/lame|sabre/i, "#ffffff"]];
const SousTitres: React.FC<{f: number}> = ({f}) => {
	const t = f / 30;
	let j = -1; for (let q = 0; q < BLOCS.length; q++) if (t >= BLOCS[q].debut - 0.03) j = q; else break;
	if (j < 0) return null;
	const b = BLOCS[j], suiv = BLOCS[j + 1];
	if (t > Math.min(b.fin + 0.55, suiv ? suiv.debut : 1e9)) return null;
	if (t > T_NOIR) return null;
	const pi = idx(t);
	// v6 : dans l'intro, un sous-titre ne déborde pas sur la coupe suivante (mot fini + coupe survenue depuis son début)
	if (t < L(6) && t >= b.fin && PLANS[pi].t > b.debut + 0.02) return null;
	const s = interpolate(spring({frame: Math.round((t - b.debut) * 30), fps: 30, config: {damping: 12, stiffness: 260, mass: 0.5}}), [0, 1], [0.7, 1]);
	const c = PLANS[pi].n === "5b" ? "#ffffff" : COUL.find(([r]) => r.test(b.m))?.[1] ?? "#ffffff";
	return (
		<AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: PLANS[pi].st ?? 1260}}>
			<div style={{transform: `scale(${s})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 104, lineHeight: 1, color: c, WebkitTextStroke: "16px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", textAlign: "center", maxWidth: 1000}}>{b.m}</div>
		</AbsoluteFill>
	);
};
const FLASHS: [number, string, number, number][] = [[M(4, "tuer") - 0.1, "#ff3040", 0.4, 0.25], [T_ROUGE - 0.02, "#ff2a3a", 0.7, 0.35], [M(1, "Bleu") + 0.05, "#8ad0ff", 0.35, 0.2], [M(2, "Or") + 0.05, "#ffe08a", 0.35, 0.2], [M(3, "Rouge") + 0.05, "#ff2a3a", 0.35, 0.2], [M(5, "rouge") - 0.05, "#ff2a3a", 0.45, 0.3],
	[T_B1, "#8ad0ff", 0.4, 0.18], [T_B2, "#8ad0ff", 0.4, 0.18], [T_O14, "#ffe08a", 0.4, 0.18], [T_CHANT, "#ff5a6a", 0.3, 0.25], [T_YU_OR, "#ffe08a", 0.3, 0.2], [T_C1, "#fff0c0", 0.3, 0.1], [T_C2, "#fff0c0", 0.35, 0.1], [T_CASSE, "#fff0c0", 0.6, 0.2]];
const TEINTES: [number, number, string, number][] = [[L(1), L(2) - 0.05, "#2a8cff", 0.2], [L(2), L(3) - 0.05, "#ffc020", 0.12], [L(3), M(3, "et") - 0.05, "#ff2030", 0.12],
	[L(12), L(13) - 0.05, "#ff9a30", 0.12], [L(13), L(14) - 0.05, "#a0a8ff", 0.1]];
const Voiles: React.FC<{t: number}> = ({t}) => {
	const fl = FLASHS.map(([t0, c, a, dd]) => (t >= t0 && t < t0 + dd ? {c, a: a * (1 - (t - t0) / dd)} : null)).filter(Boolean) as {c: string; a: number}[];
	const te = TEINTES.find(([a, b]) => t >= a && t < b);
	return <>
		{te && <AbsoluteFill style={{backgroundColor: te[2], opacity: te[3] * Math.min(1, (t - te[0]) / 0.12), mixBlendMode: "overlay"}} />}
		{fl.map((f, i) => <AbsoluteFill key={i} style={{backgroundColor: f.c, opacity: Math.min(1, f.a)}} />)}
		{t >= T_NOIR && <AbsoluteFill style={{backgroundColor: "#000"}} />}
	</>;
};
type Rep = {t0: number; t1: number; txt: string; c?: string; fs?: number; top?: number; gauche?: boolean};
const REPS: Rep[] = [
	{t0: 0, t1: L(1) - 0.05, txt: "LA LAME ROUGE", c: "#ff4a5a", fs: 150, top: 150, gauche: true},
	{t0: L(1) - 0.02, t1: L(2) - 0.05, txt: "BLEU · LES REMPARTS", c: "#6fb8ff", fs: 80, top: 80},
	{t0: L(2) - 0.02, t1: L(3) - 0.05, txt: "OR · LE ROI", c: "#ffd93b", fs: 80, top: 80},
	{t0: L(3) - 0.02, t1: M(3, "et") - 0.05, txt: "ROUGE · ASSASSIN", c: "#ff4a5a", fs: 80, top: 80},
	{t0: L(4) + 0.1, t1: M(4, "tuer") - 0.1, txt: "IL Y A 7 ANS", c: "#ffffff", fs: 100, top: 160},
	{t0: M(7, "Devant") - 0.02, t1: L(8) - 0.05, txt: "CÉRÉMONIE DES LAMES", c: "#ffd93b", fs: 100, top: 160},
	{t0: T_ROUGE - 0.05, t1: M(23, "Devant") - 0.1, txt: "ROUGE", c: "#ff4a5a", fs: 230, top: 170},
];
const Reperes: React.FC<{t: number}> = ({t}) => {
	const r = REPS.find((q) => t >= q.t0 && t < q.t1);
	if (!r) return null;
	const u = Math.min(1, (t - r.t0) / 0.15), sc = 1 + 0.1 * (1 - u);
	const trait = {fontFamily: "Outfit", fontWeight: 900, color: r.c ?? "#ffffff", WebkitTextStroke: "16px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", lineHeight: 1} as const;
	return <AbsoluteFill style={{alignItems: r.gauche ? "flex-start" : "center", paddingTop: r.top ?? 190, paddingLeft: r.gauche ? 70 : 0}}><div style={{...trait, fontSize: r.fs ?? 150, transform: `scale(${r.gauche ? 1 : sc})`, transformOrigin: "left top", textAlign: r.gauche ? "left" : "center", maxWidth: r.gauche ? 640 : 1000}}>{r.txt}</div></AbsoluteFill>;
};
const rendu = (t: number, repere = false) => (
	<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
		<Scene t={t} repere={repere} />
	</ThreeCanvas>
);
export const LameRougeP1: React.FC = () => {
	const f = useCurrentFrame(), {fps} = useVideoConfig(), t = f / fps;
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<Sequence durationInFrames={Math.round(DUREE_LR1 * 30)}>
				{rendu(t)}
				<Voiles t={t} />
				<Reperes t={t} /><SousTitres f={f} />
				<Audio src={staticFile(`ep/${SLUG}/voice.mp3`)} />
				{!(getInputProps() as {sansBruitages?: boolean}).sansBruitages && <Audio src={staticFile(`ep/${SLUG}/bruitages.mp3`)} />}
			</Sequence>
			<Sequence from={Math.round(DUREE_LR1 * 30)} durationInFrames={DUREE_CARTON_FIN}>
				<CartonFin fond={`ep/${SLUG}/fond-carton.jpg`} partie={2} titre="LA NUIT ROUGE" haut={130} />
			</Sequence>
		</AbsoluteFill>
	);
};
export const DUREE_TOTALE_LR1 = Math.round(DUREE_LR1 * 30) + DUREE_CARTON_FIN;
export const N_RELECTURE_LR1 = PLANS.length * 3;
export const PLANS_LR1 = PLANS.map((q) => ({n: q.n, t: q.t}));
const POS3 = [0.12, 0.5, 0.92];
export const RelectureLR1: React.FC<{pos?: number; liste?: [string, number][]; pas?: number; repere?: boolean; sansTexte?: boolean}> = ({pos, liste, pas, repere, sansTexte}) => {
	const f = useCurrentFrame(), N = PLANS.length;
	let i = f % N, u = pos ?? POS3[Math.floor(f / N) % 3];
	if (liste) {const e = liste[Math.min(f, liste.length - 1)]; i = Math.max(0, PLANS.findIndex((q) => q.n === e[0])); u = e[1];}
	let t = 0;
	if (pas) {t = Math.min(f * pas, FIN_LR1 - 0.02); i = idx(t); u = (t - PLANS[i].t) / ((i + 1 < N ? PLANS[i + 1].t : FIN_LR1) - PLANS[i].t);}
	else {const a = PLANS[i].t, b = i + 1 < N ? PLANS[i + 1].t : FIN_LR1; t = a + (b - a) * u;}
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
void [cles, YU_U];
