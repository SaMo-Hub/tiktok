// « La deuxième vie » partie 3 (a30, Anime Cube, 20/12/2026) : « La nuit des cendres ». Même mécanique que DeuxiemeVieP2.tsx :
// un plan = {n, t, lieu, vue (repère LOCAL du lieu), jeu}, une seule horloge (la voix : lignes.json / mots.json de a30), Eclairage4.
// La Bête des cendres, le puits, le beffroi et la grenouille viennent d'un autre fabricant (BeteDV3.tsx / LieuxDV3.tsx, decors-dv3.md) :
// tant que ces fichiers n'existent pas, les plans qui s'y tournent utilisent les pièces provisoires de la section PROV (repérées « PROV »).
// Relecture : RelectureDV3 (index-a30.tsx).
import React from "react";
import {AbsoluteFill, Audio, Sequence, getInputProps, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Angles4, Perso4Props, Tenue4, repereMain4, usePret4} from "./Perso4";
import {PersoVif4, Vif, propsVif} from "./PersoVif4";
import {Partie, VIF, mix, tremble, cles, bondLeve, recul, marcheFiere} from "./Anim4";
import {Cam4, V, V3, Vue4, cibleVue} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {LIEUX, NomLieu} from "./Decors4";
import {Poussiere5, Etincelles5} from "./FX5";
import {pose, poser} from "./Poses4";
import {figurant} from "./Troupe4";
import {DV, ECL_DV, Pioche} from "./LieuxDeuxiemeVie";
import {AUREL, KAEL, LINA, VAREN, gardeRoyal, mineur, soldat} from "./TroupeDeuxiemeVie";
import {Charbon} from "./ObjetsDV1";
import {CielRouge, DV2, ECL_DV2} from "./LieuxDV2";
import {BeteCendres, BeteProps, FOULEE_BETE, reperesBete} from "./BeteDV3";
import {Beffroi, CharretteRenversee, ChocMur, DV3, DV3_PUITS_O, ECL_DV3, Grenouille, PUITS, Puits, PuitsDedans, assiseSeau, mainManivelle} from "./LieuxDV3";
import {EpeeFermier} from "./ObjetsDV2";
import {Bouffees, FlammePoingDV, Sprites, Spr, ImpactFeuDV, PointeEpeeDV, VillageEnFeu, VILLAGE_FEU, ECL_VILLAGE_FEU} from "./FXDeuxiemeVie";
import {Plan as _P, choc, gros, k01, lis, mx, vif} from "./FlammeBlanche";
import {CartonFin, DUREE_CARTON_FIN} from "./CartonFin";
import {bouche60, caler60} from "./Fluide60";
import {SousTitresAC} from "./SousTitresAC";
import mots from "../../episodes/a30-nuit-des-cendres/mots.json";
import bouches from "../../episodes/a30-nuit-des-cendres/bouche.json";
import lignesVoix from "../../episodes/a30-nuit-des-cendres/lignes.json";

void (null as unknown as _P);
const SLUG = "a30-nuit-des-cendres";
// ---------------------------------------------------------------- horloge : la voix de a30
const LG = lignesVoix as {debut: number; fin: number}[];
const MT = (mots as {mots: {mot: string; debut: number; fin: number; ligne: number}[]}).mots;
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
export const ABSENTS: string[] = [];
const L = (i: number, k = 0) => LG[i].debut + k * (LG[i].fin - LG[i].debut);
/** Mot d'une ligne (casse et ponctuation ignorées). Mot absent : repli proportionnel, signalé dans ABSENTS. */
const M = (i: number, m: string, k = 0, n = 0) => {
	const w = MT.filter((q) => q.ligne === i && norm(q.mot) === norm(m))[n];
	if (!w) {ABSENTS.push(`${i}:${m}`); return L(i, 0.5) + k * 0.2;}
	return w.debut + k * (w.fin - w.debut);
};
export const FIN_DV3 = LG[LG.length - 1].fin + 0.12;
export const DUREE_DV3 = Math.round(FIN_DV3 * 30) / 30;
const B = bouches as unknown as Record<string, string>;
const brut = (s: string, i: number) => (i >= 0 && i < s.length ? (s.charCodeAt(i) - 48) / 9 : 0);
const en = (qui: string, t: number) => bouche60(B[qui], t);
type Ex = Perso4Props["expr"];
const S3 = Math.sin;

// ---------------------------------------------------------------- acteurs
type Pj = {nom: string; tn: Tenue4; t: number; p: V3; lacet?: number; expr?: Ex; a?: Angles4; qui?: string; regard?: [number, number]; humeur?: Vif["humeur"]; vif?: number; parties?: readonly Partie[]; objetD?: React.ReactNode; objetG?: React.ReactNode; ampl?: number; incline?: [number, number]; fantome?: Perso4Props["fantome"]};
const Pj: React.FC<Pj> = ({tn, qui, t, p, lacet = 0, ampl = 0.35, humeur = "calme", vif: v = 0.9, parties = VIF.debout, ...r}) => (
	<PersoVif4 {...tn} {...r} t={t} pos={p} lacet={lacet} ampl={ampl} parle={qui ? en(qui, t) : 0} humeur={humeur} vif={v} parties={parties} />
);
const BR: Angles4 = {brasD: [8, 8, 20, 0, 0], brasG: [8, 8, 20, 0, 0]};
const FIG = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => figurant(7300 + i * 17, {maison: "village", genre: i % 3 === 2 ? "fille" : "garcon"}));
const ENFANT: Tenue4 = {...figurant(7390, {maison: "village", genre: "fille"}), taille: 0.7};
const KC: Tenue4 = {...KAEL, extraTete: <Charbon forme="couronne" />};
const LC: Tenue4 = {...LINA, extraTete: <Charbon forme="couronne" az={0.7} y={-0.35} />};   // v4 : Lina porte la même couronne au charbon (0f)
/** Bâton de charbon tenu par Lina (v4, 0f). */
const BatonCharbon: React.FC<{r?: [number, number, number]}> = ({r = [0, 0, 0]}) => <group position={[0, -0.1, 0.25]} rotation={r}><mesh><cylinderGeometry args={[0.12, 0.14, 0.7, 6]} /><meshStandardMaterial color="#1a171a" roughness={1} /></mesh></group>;      // Kael et sa petite couronne au charbon (fil de la série)
const VAREN_M: Tenue4 = {...VAREN, habit: {type: "mesure", modele: "mineur", c1: "#6a6a70"}};
const ASSIS = (t: number, o: Angles4 = {}): Angles4 => poser({...pose("assis", t, {sol: false}), ...o});
const COURIR = (t: number, o: Angles4 = {}): Angles4 => poser({...pose("courir", t), ...o});
const EP = (angle = 25, o: {roule?: number; tourne?: number; long?: number} = {}) => <EpeeFermier angle={angle} {...o} />;

// ---------------------------------------------------------------- lumières
type Ecl = Partial<Eclairage4Props>;
const FLASH = (base: Partial<Eclairage4Props>): Partial<Eclairage4Props> => ({...base, etal: {...base.etal, sat: -0.62, ombres: ["#40362a", 0.06], lumieres: ["#e6d6b4", 0.1], vignette: 0.85, contraste: 0.12} as Eclairage4Props["etal"]});
/** v4 : gris intégral (saturation 0, flammes et ciel compris) pour la première vie de l'intro (0d-0f). */
const GRIS = (base: Partial<Eclairage4Props>): Partial<Eclairage4Props> => ({...base, etal: {...base.etal, sat: -1, ombres: ["#2c2c30", 0.05], lumieres: ["#e8e8ea", 0.08], vignette: 0.85, contraste: 0.14, pastel: 0} as Eclairage4Props["etal"]});
const E_CH = ECL_DV.chambre, E_ROUGE: Ecl = ECL_DV2.placeNuitRouge;
const E_V = (o: Ecl = {}): Ecl => ({...ECL_DV3.rue, ...o});
const E_AUBE: Ecl = ECL_DV3.cendresMatin;
const E_PUITS_EXT: Ecl = {...ECL_DV3.rue, force: 1.1, forcePerso: 2.0};
const ECL_MINE = {...ECL_DV.mine, force: 1.2, etal: {...ECL_DV.mine.etal, expo: 1.5, sat: -0.4}} as Ecl;
const hex = (c: THREE.Color) => "#" + c.getHexString();
const melange = (a: string, b: string, k: number) => hex(new THREE.Color(a).lerp(new THREE.Color(b), Math.max(0, Math.min(1, k))));

// ================================================================ lieux
const LIEU_FEU = {O: VILLAGE_FEU.O, Comp: VillageEnFeu, ecl: ECL_VILLAGE_FEU};
type NomLieuX = NomLieu | "feu" | "puits";
const LIEU_PUITS = {O: DV3_PUITS_O, Comp: PuitsDedans, ecl: ECL_DV3.puits};
const lieuDe = (n: NomLieuX) => (n === "feu" ? (LIEU_FEU as unknown as (typeof LIEUX)["dvPlace"]) : n === "puits" ? (LIEU_PUITS as unknown as (typeof LIEUX)["dvPlace"]) : LIEUX[n]);
const VF = "feu" as const, CH = "dvChambre" as const, MI = "dvMine" as const;

/** PROV — lance de garde (hampe + pointe). */
const Lance: React.FC = () => <group position={[0, -0.2, 0.2]} rotation={[1.2, 0, 0]}><mesh position={[0, 1.6, 0]}><cylinderGeometry args={[0.07, 0.07, 5, 6]} /><meshStandardMaterial color="#5a3c22" /></mesh><mesh position={[0, 4.2, 0]}><coneGeometry args={[0.2, 0.7, 6]} /><meshStandardMaterial color="#c8d0dc" metalness={0.7} roughness={0.4} /></mesh></group>;
const MineurTravail: React.FC<{t: number; tn: Tenue4; p: V3; lacet: number; ph: number; expr?: Ex}> = ({t, tn, p, lacet, ph, expr = "malheureux"}) => {
	const c = (t * 2.2 + ph) % 1, g = c < 0.5 ? lis(c / 0.5) : 1 - lis((c - 0.5) / 0.5), imp = c > 0.48 && c < 0.6, dirx = Math.sin(lacet * Math.PI / 180);
	return <>
		<Pj nom={"Mt" + ph} tn={tn} t={t} p={p} lacet={lacet} expr={expr} a={poser({brasD: [60 + 110 * g, 8, 50 - 30 * g, 0, 0], brasG: [50 + 100 * g, -8, 50 - 30 * g, 0, 0], taille: [-4 + 16 * (1 - g), 0, 0], cou: [6, 0, 0], jambeD: [-8, 14, 0, 6], jambeG: [8, 8, 0, 6]})} humeur="las" vif={0.3} parties={VIF.haut} objetD={<Pioche p={[0, -0.2, 0.3]} r={[0.5, 0, 0]} />} />
		{imp && <Etincelles5 p={[p[0] + dirx * 2.5, p[1] + 3.0, p[2]]} age={(c - 0.48) * 1.0} n={10} vitesse={4} dur={0.5} c="#ffd890" />}
		{c > 0.5 && c < 0.95 && <Poussiere5 p={[p[0] + dirx * 2.6, p[1] + 3.0, p[2]]} age={(c - 0.5) * 1.6} n={4} rayon={1.6} taille={0.6} dur={1.1} c="#9a9aa4" />}
	</>;
};

// ---------------------------------------------------------------- repères
const T_GRIS = M(0, "Dans", 0, 1) - 0.05;   // v4 : début de la séquence grise (« Dans la première, cette nuit-là »)
const KP: V3 = [0, 0, 14];               // Kael dans la rue du village en feu
const mainPos = (tn: Tenue4, nom: string, p: V3, lacet: number, a: Angles4, t: number, cote: 1 | -1, humeur: Vif["humeur"] = "tendu", v = 0.3): V3 => {
	const m = repereMain4(propsVif({nom, ...tn, pos: p, lacet, t, ampl: 0.35, a, humeur, vif: v, parties: VIF.corps}), cote), q = new THREE.Vector3(0, -0.4, 0.3).applyMatrix4(m);
	return [q.x, q.y, q.z];
};

// ---------------------------------------------------------------- plans
type Vue = {de: V3; vers: V3; a?: V3; aVers?: V3; fov?: number; flou?: number; penche?: number};
type Suivi = {de: V3; vers: V3; fov?: number; flou?: number};
type PlanDV = {n: string; t: number; lieu: NomLieuX; vue: Vue; sujet?: V3 | null; rayon?: number; ecl?: Ecl | ((t: number) => Ecl); chocs?: number[]; st?: number; lp?: (t: number) => Record<string, unknown>; suivi?: (t: number) => Suivi;
	sujetF?: (t: number) => V3; kf?: (k: number) => number; jeu: (c: {t: number; d: number; k: number; dur: number}) => React.ReactNode};
const T0 = 1.3, C0 = DV3.bete.combat, CH0 = DV3.bete.chute, PP = DV3.puits.p, KR = DV3.kael.rue;
type BP = Omit<BeteProps, "t">;
const B_RUE: BP = {p: C0.p, lacet: C0.lacet, tete: [0, -8], gueule: 0.15, fumee: 0.6, cendres: 0.6};
const B_RUGIT: BP = {p: C0.p, lacet: C0.lacet, tete: [-10, 62], gueule: 1, fumee: 0.3, cendres: 0.8};
const B_MORTE: BP = {p: CH0.p, lacet: CH0.lacet, effondre: 1, epee: true, cascadeExtinction: 1, oeil: [0, 0.35], oeilEteint: 1, braises: 1, lumiere: 0, lueurEcaille: 0.45};
const B_OEIL: BP = {p: CH0.p, lacet: CH0.lacet, effondre: 1, epee: true, cascadeExtinction: 0.55, oeil: [0, 0.9], pupille: 0.15, regard: [0.6, 0], fumee: 0.4};
const rep = (b: BP, t = T0) => reperesBete({...b, t});
// v2 : accroche (tête de profil qui rugit sur le ciel rouge), coup (tête levée : la gorge regarde vers l'avant), patte levée (14a-14c)
const B_ACCROCHE: BP = {p: C0.p, lacet: 50, tete: [25, 62], gueule: 1, fumee: 0.4, cendres: 1, lisere: 0.75};
const B_COUP: BP = {p: C0.p, lacet: 0, tete: [0, 35], gueule: 0.6, fumee: 0.2, cendres: 0.6, lumiere: 6};
const B_PATTE = (h: number): BP => ({...B_RUE, patte: {lequel: "avG", leve: h}, tete: [-40 * h, 22 * h], lumiere: 0});
/** v4 0e : la Bête de trois quarts, tête baissée vers la rue, cône de feu sur les toits (fe = 0…1). */
const B_0E = (fe: number): BP => ({p: C0.p, lacet: 28, tete: [-6, -42 * fe - 5], gueule: 0.25 + 0.75 * fe, feu: fe, braises: 1, lumiere: 0, lueurEcaille: 0, lisere: 0.8, fumee: 0.3, cendres: 0.6});
/** v4 0e : cône de feu épais de la gueule vers les toits du premier plan + flammes qui montent sur 3 toits. */
const TOITS_0E: V3[] = [[8.5, 12.4, 24.5], [10.5, 12.2, 19.5], [6.8, 12.6, 29]];
const FEU_0E = (t: number, fe: number, T: number): Spr[] => {
	const m = rep(B_0E(1)).museau, out: Spr[] = [], c = lis(k01(t, T + 0.15, T + 0.45));
	for (let j = 0; j < 24; j++) {
		const u = (j + 0.5) / 24, q: V3 = [m[0] + (TOITS_0E[0][0] - m[0]) * u, m[1] + (TOITS_0E[0][1] - m[1]) * u, m[2] + (TOITS_0E[0][2] - m[2]) * u], w = 3 + u * 7;
		out.push({p: q, w, h: w * 0.7, dir: [TOITS_0E[0][0] - m[0], TOITS_0E[0][1] - m[1], TOITS_0E[0][2] - m[2]], g: j * 0.41, a: fe * (0.5 + 0.5 * u), q: 0.5});
	}
	TOITS_0E.forEach((r, i) => {for (let j = 0; j < 5; j++) out.push({p: [r[0] + S3(j * 2.1 + i) * 1.6, r[1] + j * 1.5 * c, r[2] + S3(j * 1.3 + i * 3) * 1.4], w: 3.2 - j * 0.3, h: 5 + j * 0.8, dir: [0, 1, 0], g: j * 0.53 + i, a: c});});
	return out;
};
const rR = rep(B_RUE), rG = rep(B_RUGIT), rM = rep(B_MORTE), rO = rep(B_OEIL), rC = rep(B_COUP), rP = rep(B_PATTE(1));
/** Kael pendu à la patte avant levée (14b-14c) : mains sur l'avant-bras, corps devant la patte. */
const KPATTE = (q: ReturnType<typeof reperesBete>): V3 => [q.patteAvant[0] + q.patteDehors[0] * 0.8, q.patteAvant[1] - 6.3, q.patteAvant[2] + q.patteDehors[2] * 0.8];
/** Kael devant la gorge levée (16c) : poitrine à hauteur de l'écaille. */
const K16: V3 = [rC.ecaille.p[0] + rC.ecaille.n[0] * 3.0, rC.ecaille.p[1] - 4.2, rC.ecaille.p[2] + rC.ecaille.n[2] * 3.0];
/** Épée seule dont la lame part de `p` (garde) dans la direction `dir`. */
const EpeeVers: React.FC<{p: V3; dir: V3; long?: number}> = ({p, dir, long = 1}) => {
	const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...dir).normalize());
	return <group position={p} quaternion={q}><EpeeFermier cadre="lame" long={long} /></group>;
};
/** Éclairage de lisibilité des plans d'action (v2) : clé de face chaude, liseré orangé derrière Kael. */
const KL = (o: Ecl = {}): Ecl => E_V({forcePerso: 2.4, face: {c: "#ffc4a0", i: 3.4, az: 0, el: 10}, contre: {c: "#ff9a50", i: 2.6, az: 175, el: 25}, ...o});
const Bt = (t: number, b: BP) => <BeteCendres {...b} t={t} />;
const Ciel = (t: number, k = 1, dir?: number) => <CielRouge k={k} t={t} dir={dir} />;
const pw = (q: V3): V3 => [q[0] + PP[0], q[1] + PP[1], q[2] + PP[2]];
const ASSISB = pose("assis");
const seauHaut = PUITS.haut + 0.2, seauBas = -PUITS.profond + 0.25;
const linaSeau = (seau: number): V3 => {const a = assiseSeau(seau); return [a[0], a[1] - 1.5 * 0.8, a[2]];};
const vers = (p: V3, d: V3, k: number): V3 => [p[0] + d[0] * k, p[1] + d[1] * k, p[2] + d[2] * k];
const incl = (r: ReturnType<typeof reperesBete>) => {const f = r.avantTete, l = Math.hypot(f[0], f[2]) || 1, h = r.hautTete; return Math.atan2((h[0] * f[0] + h[2] * f[2]) / l, h[1]) * 180 / Math.PI;};
const KAELPOS: V3 = [KR[0], 0, KR[2]];
const K_OEIL: V3 = [-5.0, 0, 29.5], LAC_OEIL = Math.atan2(rO.oeilD[0] - K_OEIL[0], rO.oeilD[2] - K_OEIL[2]) * 180 / Math.PI;
const NOEIL: V3 = (() => {const d: V3 = [K_OEIL[0] - rO.oeilD[0], 0, K_OEIL[2] - rO.oeilD[2]], l = Math.hypot(d[0], d[2]) || 1; return [d[0] / l, 0, d[2] / l];})();
const COUPLE_K: V3 = [-10.4, 0, 34.0], COUPLE_L: V3 = [-9.7, 0.3, 35.3], SEAU_SOL: V3 = [-9.0, 0, 36.6];
const SeauSol: React.FC<{p: V3}> = ({p}) => <group position={p}><mesh position={[0, 0.65, 0]} castShadow><cylinderGeometry args={[1.5, 1.2, 1.3, 14, 1, true]} /><meshStandardMaterial color="#6a4a2a" roughness={0.85} side={THREE.DoubleSide} /></mesh><mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1.2, 14]} /><meshStandardMaterial color="#4a3018" /></mesh><mesh position={[0, 1.3, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.5, 0.08, 6, 20]} /><meshStandardMaterial color="#2a2a30" metalness={0.7} roughness={0.5} /></mesh></group>;
/** Kael serre Lina près du puits (dans les bras : bras enroulés). */
const SERRE = {brasD: [70, 30, 60, 0, 0], brasG: [70, -30, 60, 0, 0], taille: [8, 0, 0]} as Angles4;
const A1C: Angles4 = {brasD: [68, 16, 42, 0, 0], brasG: [8, 8, 20], cou: [20, 0, 0]};
const A4: Angles4 = {brasD: [14, 26, 30, 0, 0], brasG: [10, 10, 24], cou: [-3, 0, 0]};
const MAIN4: V3 = mainPos(KC, "Ka", KAELPOS, 12, poser(A4), 7, -1);
const MAIN1C: V3 = mainPos(KC, "Ka", KAELPOS, 28, poser(A1C), 7, -1);
const V14C: V3 = vers(vers(KPATTE(rP), [0, 4.0, 0], 1), [-0.94, 0, -0.34], 1.3);
/** Direction de la lame au coup (16b, 16d) : dans l'écaille, un peu vers le bas. */
const DIR16: V3 = (() => {const n = rC.ecaille.n, d = new THREE.Vector3(-n[0], -n[1] - 0.45, -n[2]).normalize(); return [d.x, d.y, d.z];})();
const LSEAU: V3 = vers(linaSeau(seauBas), [-0.35, 0, -0.35], 1);
const PLANS_RAW: PlanDV[] = [
	// ======================================== ouverture : la Bête (ligne 0)
	{n: "0a", t: 0, lieu: VF, vue: {de: [-2.4, 5.2, 47.5], vers: [9.6, 28.4, 7.7], a: [-1.5, 5.6, 44.8], aVers: [9.8, 29.0, 7.7], fov: 50, flou: 0}, sujet: null, ecl: E_V({force: 1.15}), chocs: [0.12],
		jeu: ({t}) => <>{Ciel(t)}{Bt(t, {...B_ACCROCHE, tete: [25, 46 + 16 * lis(k01(t, 0.0, 0.7))], gueule: 1 - 0.15 * lis(k01(t, 0.7, 1.5))})}</>},
	// v4 : 0c Kael présenté (plan poitrine, couleur) — « Moi, j'en suis à ma deuxième vie. »
	{n: "0c", t: M(0, "Moi") - 0.05, lieu: VF, vue: gros([KR[0], 3.7, KR[2]], 28, 11.5, {flou: 5, pas: 0.9, fov: 36, dy: 0.2, tourne: -8}), sujet: [KR[0], 4.6, KR[2]], rayon: 2.8, ecl: E_V({forcePerso: 1.9, face: {c: "#ffc4a0", i: 3.2, az: 0, el: 10}}),
		jeu: ({t}) => <><Pj nom="Ka" tn={KC} t={t} p={KAELPOS} lacet={28} expr={[[0, "determine"]]} ouverts a={poser({...BR, cou: [4, 0, 0]})} regard={[0, 0]} humeur="calme" vif={0.6} parties={VIF.corps} objetD={EP(82)} />{Ciel(t, 0.6)}</>},
	// v4 : 0d-0f PREMIÈRE VIE en gris (le souvenir) — la Bête au-dessus du village, le feu sur les toits, puis Lina
	{n: "0d", t: T_GRIS, lieu: VF, vue: {de: [-2.4, 5.2, 47.5], vers: [9.6, 28.4, 7.7], a: [-1.5, 5.6, 44.8], aVers: [9.8, 29.0, 7.7], fov: 50, flou: 0}, sujet: null, ecl: GRIS(E_V({force: 1.15})),
		jeu: ({t}) => <>{Ciel(t)}{Bt(t, {...B_ACCROCHE, tete: [25, 40 + 22 * lis(k01(t, T_GRIS, T_GRIS + 1.7))], gueule: 0.2, lumiere: 0, lueurEcaille: 0})}</>},
	{n: "0e", t: M(0, "la", 0, 1) - 0.05, lieu: VF, vue: {de: [4.6, 8.6, 26], vers: [-5.6, 12, 8], a: [4.6, 9, 24], aVers: [-5.6, 12.5, 6], fov: 48, flou: 0}, sujet: null, ecl: GRIS(E_V({force: 1.15})), chocs: [M(0, "brûlé") - 0.05],
		jeu: ({t}) => <>{Ciel(t)}{Bt(t, {...B_RUE, lacet: 14, cendres: 1, braises: 1, lueurEcaille: 0})}</>},
	{n: "0f", t: M(0, "ma", 0, 1) - 0.05, lieu: VF, vue: gros([KR[0] - 2, 3.45, KR[2]], 12, 8.0, {flou: 5, pas: 0.7, fov: 36, tourne: 0, dy: 0.0}), sujet: [KR[0] - 2, 3.45, KR[2]], rayon: 2.6, ecl: GRIS(E_V({forcePerso: 1.8})),
		jeu: ({t}) => {const T = M(0, "ma", 0, 1) - 0.05 + 0.6, k = lis(k01(t, T - 0.25, T)), r = lis(k01(t, T, T + 0.1));
			return <><Pj nom="Li" tn={LC} t={t} p={[KR[0] - 2, 0, KR[2]]} lacet={12} expr={[[0, "tendre"], [T, "fermes"], [T + 0.11, "tendre"]]} a={poser({brasD: [8, 8, 20], brasG: [8, 8, 20], cou: [-2, 0, 8]})} regard={[0, 0]} humeur="joyeux" vif={0.7} parties={VIF.corps} />{Ciel(t, 0.6)}</>;}},
	// ======================================== le futur a bougé (lignes 1-2)
	{n: "1a", t: L(1) - 0.04, lieu: VF, vue: {de: [0, 26, 34], vers: [0, 15, -50], a: [0, 25, 36], aVers: [0, 14, -50], fov: 46, flou: 0}, sujet: null, ecl: E_V({force: 0.4, forcePerso: 1}), lp: () => ({k: 0.55}),
		jeu: ({t}) => <>{Ciel(t)}{Ciel(t)}<mesh position={[0, 0, -43]} scale={[60, 19, 5]}><sphereGeometry args={[1, 24, 12]} /><meshBasicMaterial color="#0e080a" /></mesh>
			{Bt(t, {p: [0, 0, -48], lacet: 0, tete: [0, 4], gueule: 0.25 + 0.1 * S3(t * 3), fumee: 0, cendres: 0, braises: 0.05, lisere: 0.05, lumiere: 0, lueurEcaille: 0})}</>},
	{n: "1b", t: M(1, "À") - 0.1, lieu: VF, vue: gros([KR[0], 4.7, KR[2]], 18, 9.8, {flou: 5, pas: 1.0, fov: 32, dy: 0.0, tourne: -6}), sujet: [KR[0], 4.7, KR[2]], rayon: 2.6, ecl: E_V({forcePerso: 1.8}),
		jeu: ({t}) => {const u = t - (M(1, "À") - 0.1), g = lis(k01(t, M(1, "moi") - 0.2, M(1, "moi") + 0.15)), av = lis(k01(u, 0, 0.9)), d = Math.PI / 180 * 18;
			return <><Pj nom="Ka" tn={KC} t={t} p={[KAELPOS[0] + Math.sin(d) * 0.6 * av, 0, KAELPOS[2] + Math.cos(d) * 0.6 * av]} lacet={18} expr={[[0, "triste"], [M(1, "moi") - 0.2, "determine"]]} ouverts a={poser({...BR, cou: [2 + 5 * g, 0, 0]})} regard={[0, -0.1]} humeur="tendu" vif={0.5} parties={VIF.corps} objetD={EP(80)} />{Ciel(t, 0.6)}</>;}},
	// v4 : 2a la cloche entière en contre-plongée, qui sonne (chocs sur « cloches » et « sonné »)
	{n: "2a", t: L(2) - 0.04, lieu: VF, vue: {de: [19, 21, 48], vers: [17, 24.4, 37], a: [20, 19, 50], aVers: [17, 24.0, 37], fov: 40, flou: 0}, sujet: null, ecl: E_V({force: 1.1}), chocs: [M(2, "cloches"), M(2, "sonné")],
		jeu: ({t}) => <>{Ciel(t)}<Beffroi t={t} balance={0.55 * S3(t * 2.6)} lumiere={30} /></>},
	{n: "2c", t: M(2, "Le") - 0.1, lieu: VF, vue: {de: [0, 3.0, 42], vers: [0, 20, -50], a: [0, 3.4, 40], aVers: [0, 24, -52], fov: 60, flou: 0}, sujet: null, ecl: E_V({force: 1.1}),
		jeu: ({t}) => <>{Ciel(t)}{Bt(t, {p: [0, 0, -64], lacet: 0, tete: [0, 20], gueule: 0.2, fumee: 0.6, cendres: 0.6, oeil: [lis(k01(t, M(2, "Le"), M(2, "nord"))), lis(k01(t, M(2, "Le"), M(2, "nord")))]})}</>},
	// ======================================== première vie (ligne 3) : gris désaturé
	{n: "3a", t: L(3) - 0.04, lieu: MI, vue: {de: [0.6, 4.4, 12.5], vers: [-0.4, 3.6, -22], a: [0.2, 4.4, 9.5], aVers: [-0.4, 3.6, -22], fov: 52, flou: 0}, sujet: null, ecl: GRIS({...ECL_MINE, forcePerso: 1.9}), lp: () => ({mineurs: false}),
		jeu: ({t}) => <><MineurTravail t={t} tn={KAEL} p={[-0.5, 0, -2]} lacet={270} ph={0} expr="malheureux" />
			{[-2, -9, -16, -23].map((z, i) => <pointLight key={i} position={[0, 6.4, z]} color="#ffb060" intensity={60} distance={14} decay={1.5} />)}</>},
	{n: "4a", t: L(4) - 0.04, lieu: VF, vue: {de: [MAIN4[0] - 1.0 + 0.2 * 4.2, MAIN4[1] + 0.3, MAIN4[2] + 4.2], vers: [MAIN4[0] - 1.0, MAIN4[1] - 0.2, MAIN4[2]], a: [KR[0] + 1.0, 4.8, KR[2] + 7.4], aVers: [KR[0] - 0.2, 4.6, KR[2]], fov: 44, flou: 2}, sujet: [KR[0], 3.0, KR[2]], rayon: 4.2, ecl: E_V({forcePerso: 1.8}),
		jeu: ({t}) => <><Pj nom="Ka" tn={KC} t={t} p={KAELPOS} lacet={12} expr="determine" ouverts a={poser(A4)} regard={[0, 0]} humeur="tendu" vif={0.3} parties={VIF.souffle} objetD={EP(80)} />{Ciel(t)}{Bt(t, {...B_RUE, lacet: 12})}</>},
	// ======================================== la Bête entre au village (lignes 5-6)
	{n: "5a", t: L(5) - 0.04, lieu: VF, vue: {de: [2.2, 1.3, 44], vers: [0, 19, -50], a: [2.0, 1.5, 43], aVers: [0, 19, -48], fov: 54, flou: 0}, sujet: [-0.8, 4.6, 24], rayon: 3, ecl: E_V({force: 1.1, forcePerso: 1.3}),
		jeu: ({t}) => {const c = 0.25 + 0.5 * (t - L(5));
			return <>{Ciel(t)}{Bt(t, {p: [0, 0, -46 + FOULEE_BETE * (c - 0.25)], lacet: 0, tete: [0, 5], gueule: 0.25, marche: c, cendres: 0.6, fumee: 0.5})}
				<Pj nom="Ka" tn={KC} t={t} p={[-0.8, 0, 28]} lacet={180} expr="determine" a={poser({...BR})} humeur="tendu" vif={0.3} parties={VIF.souffle} objetD={EP(80)} /></>;}},
	{n: "5b", t: M(5, "Chaque") - 0.1, lieu: VF, vue: {de: [rR.pieds.avG[0] + 2.5, 2.4, rR.pieds.avG[2] + 14], vers: [rR.pieds.avG[0], 2.5, rR.pieds.avG[2]], fov: 50, flou: 0}, sujet: null, ecl: E_V({force: 1.1}), chocs: [M(5, "pas")],
		jeu: ({t}) => {const T = M(5, "pas"), a = Math.max(0, t - T);
			return <>{Ciel(t)}<pointLight position={[rR.pieds.avG[0] + 2, 4, rR.pieds.avG[2] + 8]} color="#ff9a60" intensity={90} distance={16} decay={1.4} />{Bt(t, {...B_RUE, patte: {lequel: "avG", leve: t < T ? 1 - 0.8 * lis(k01(t, T - 0.5, T)) : 0.2 * Math.exp(-a * 6)}, cendres: 1})}
				{a > 0 && a < 1.4 && <Poussiere5 p={[rR.pieds.avG[0], 0.6, rR.pieds.avG[2] + 1]} age={a} n={14} rayon={5} taille={1.4} dur={1.4} c="#6a4a3a" seed={7} />}
				{a > 0 && a < 1.0 && <Etincelles5 p={[rR.pieds.avG[0], 0.8, rR.pieds.avG[2] + 1]} age={a} n={30} vitesse={9} dur={1.0} c="#ff7a30" />}</>;}},
	{n: "5c", t: M(5, "mettait") - 0.1, lieu: VF, vue: {de: [4.6, 8.6, 26], vers: [-5.6, 12, 8], a: [4.6, 9, 24], aVers: [-5.6, 12.5, 6], fov: 48, flou: 0}, sujet: null, ecl: E_V({force: 1.15}),
		jeu: ({t}) => <>{Ciel(t)}{Bt(t, {...B_RUE, lacet: 14, cendres: 1, braises: 1})}</>},
	{n: "6a", t: L(6) - 0.04, lieu: VF, vue: {de: [0.6, 3.4, 45.5], vers: [0, 4.6, 30], a: [0.4, 3.5, 44.5], aVers: [0, 4.6, 30], fov: 46, flou: 0}, sujet: [0, 4.6, 37], rayon: 8, ecl: KL({force: 1.15}), chocs: [L(6) + 0.3],
		jeu: ({t}) => {const u = t - L(6);
			return <>{Ciel(t)}{Bt(t, B_RUE)}<pointLight position={[0, 7, 42]} color="#ffb070" intensity={16} distance={16} decay={1.2} />
				{[[-2.6, 0.0, 1], [0.3, 0.5, 2], [2.8, 0.9, 3]].map(([x, d, g], i) => <Pj key={i} nom={"G" + i} tn={soldat(g)} t={t + i * 0.2} p={[x, 0, Math.min(41, 27 + (u - d * 0.3) * 9)]} lacet={0} expr="peur" a={COURIR(t + i * 0.2, i === 1 ? {brasD: [-30 + 18 * S3(t * 9), 10, 40, 0, 0]} : {})} humeur="nerveux" vif={0.7} parties={VIF.haut} objetD={i === 1 ? <Lance /> : undefined} />)}</>;}},
	{n: "6b", t: M(6, "Les", 0, 1) - 0.1, lieu: VF, vue: {de: [0.2, 3.6, 49], vers: [0, 5.0, 34], a: [0.4, 3.8, 47.5], aVers: [0, 5.0, 34], fov: 40, flou: 0}, sujet: [0, 4.6, 38], rayon: 7, ecl: E_V({force: 1.15, forcePerso: 2.3}),
		jeu: ({t}) => {const u = t - (M(6, "Les", 0, 1) - 0.1), perd = lis(k01(u, 0.5, 1.0));
			return <>{Ciel(t)}{Bt(t, B_RUE)}{[[-1.8, 0], [1.6, 0.5]].map(([x, d], i) => <Pj key={i} nom={"Gr" + i} tn={i === 1 && perd >= 1 ? {...gardeRoyal(2), casque: undefined, plumet: undefined} : gardeRoyal(1 + i)} t={t + i * 0.15} p={[x, 0, Math.min(40, 26 + (u + d) * 12)]} lacet={i ? -18 : 18} expr="peur" a={COURIR(t + i * 0.15)} humeur="nerveux" vif={0.8} parties={VIF.haut} />)}
				{perd > 0 && <group position={[1.6 + 1.2 * perd, 6.2 + 2.4 * Math.sin(Math.PI * perd), Math.min(40, 26 + (u + 0.5) * 12) + 3 * perd]} rotation={[perd * 7, 0, 0]}><mesh><sphereGeometry args={[0.7, 10, 6, 0, 6.28, 0, 1.6]} /><meshStandardMaterial color="#d8b45a" metalness={0.7} roughness={0.4} side={THREE.DoubleSide} /></mesh></group>}</>;}},
	// ======================================== le puits (lignes 7-10) : bleu nuit
	{n: "7a", t: L(7) - 0.04, lieu: VF, vue: {de: [-0.4, 3.8, 44.0], vers: [-2.2, 3.4, 35.6], fov: 46, flou: 0}, sujet: null, ecl: KL({force: 1.1}),
		suivi: (t) => {const x = mx(-1.0, -7.6, lis(k01(t, L(7), L(7) + 1.6))); return {de: [x + 0.4, 3.4, 44.0], vers: [x + 0.2, 2.7, 32.4], fov: 54};},
		sujetF: (t) => [mx(-1.0, -7.6, lis(k01(t, L(7), L(7) + 1.6))) + 0.8, 4.0, 32.6],
		jeu: ({t}) => {const x = mx(-1.0, -7.6, lis(k01(t, L(7), L(7) + 1.6)));
			return <>{Ciel(t)}<Puits p={PP} t={t} seau={seauHaut} manivelle={0.6} /><pointLight position={[x + 1, 6.5, 39]} color="#ffb070" intensity={14} distance={12} decay={1.2} />
				<Pj nom="Ka" tn={KC} t={t} p={[x, 0, 32.2]} lacet={250} expr="determine" a={COURIR(t, {brasG: [-55, 20, 10, 0, 0]})} humeur="tendu" vif={0.8} parties={VIF.haut} />
				<Pj nom="Li" tn={LINA} t={t + 0.3} p={[x + 1.8, 0, 33.2]} lacet={250} expr="peur" a={COURIR(t + 0.3, {brasD: [60, -12, 10, 0, 0]})} humeur="nerveux" vif={0.8} parties={VIF.haut} /></>;}},
	{n: "7b", t: M(7, "Dans") - 0.1, lieu: VF, vue: {de: pw([-3.4, 7.4, 5.6]), vers: pw([0.9, 2.2, 0.4]), a: pw([-2.8, 6.8, 4.8]), aVers: pw([1.0, 2.0, 0.4]), fov: 54, flou: 0}, sujet: pw([0, 3.0, 0]), rayon: 4, ecl: E_PUITS_EXT,
		jeu: ({t}) => {const u = lis(k01(t, M(7, "Dans") + 0.2, L(7, 1))), sy = mx(seauHaut, 0.2, u), man = -u * 9;
			return <>{Ciel(t)}<Puits p={PP} t={t} seau={sy} manivelle={man} />
				<Pj nom="Li" tn={LINA} t={t} p={pw(linaSeau(sy))} lacet={-20} expr="peur" a={{...ASSISB, cou: [-10, 0, 0]}} humeur="nerveux" vif={0.4} parties={VIF.corps} />
				<Pj nom="Ka" tn={KC} t={t} p={pw([mainManivelle(0.6)[0] + 1.3, 0, 1.6])} lacet={-110} expr="determine" a={poser({brasG: [70 + 30 * S3(man), 10, 50, 0, 0], brasD: [20, 10, 30, 0, 0], taille: [8, 0, 0]})} humeur="tendu" vif={0.4} parties={VIF.corps} /></>;}},
	{n: "8a", t: L(8) - 0.04, lieu: "puits", vue: {de: [0.35, -4.6, 0.25], vers: [0, 3.5, 1.2], a: [0.35, -3.8, 0.4], aVers: [0, 3.9, 1.2], fov: 52, flou: 0}, sujet: [0, 3.2, 1.6], rayon: 2.6, ecl: {...ECL_DV3.puits, forcePerso: 1.9}, lp: () => ({seauVisible: false, rouge: 1}),
		jeu: ({t}) => <Pj nom="Ka" tn={KC} t={t} p={[0, 0, PUITS.R + 0.25]} lacet={180} expr="determine" qui="kael" a={poser({taille: [62, 0, 0], brasD: [70, 20, 20], brasG: [70, 20, 20], cou: [-10, 0, 0]})} humeur="tendu" vif={0.3} parties={VIF.souffle} />},
	{n: "9a", t: L(9) - 0.04, lieu: "puits", vue: {de: [1.0, -3.9, 1.0], vers: [-0.25, -7.5, -0.25], a: [0.98, -3.95, 0.98], aVers: [-0.25, -7.5, -0.25], fov: 52, flou: 1}, sujet: [-0.3, -7.0, -0.3], rayon: 2.2, ecl: {...ECL_DV3.puits, forcePerso: 2.0}, lp: () => ({seau: seauBas, ondes: 0.3, rouge: 1, seauRy: -Math.PI / 4, mou: 1}),
		jeu: ({t}) => <Pj nom="Li" tn={LINA} t={t} p={LSEAU} lacet={45} expr={[[0, "peur"], [L(9) + 0.5, "triste"]]} qui="lina" a={{...ASSISB, cou: [-44, 0, 0]}} regard={[0, 0.2]} humeur="nerveux" vif={0.4} parties={VIF.corps} />},
	{n: "10a", t: L(10) - 0.05, lieu: VF, vue: gros([-9.6, 4.7, 35.4], 12, 9.6, {flou: 5, pas: 0.8, fov: 32, dy: 0.0, tourne: -4}), sujet: [-9.6, 4.7, 35.4], rayon: 2.6, ecl: E_V({forcePerso: 1.8}),
		jeu: ({t}) => <>{Ciel(t, 0.7)}<Puits p={PP} t={t} seau={seauBas} manivelle={0.6} /><Pj nom="Ka" tn={KC} t={t} p={[-9.6, 0, 35.4]} lacet={12} expr={[[0, "determine"], [L(10) + 0.2, "sourire"]]} qui="kael" a={poser({...BR})} humeur="tendu" vif={0.4} parties={VIF.corps} objetD={EP(80)} /></>},
	// ======================================== le point faible (lignes 11-12)
	{n: "11a", t: L(11) - 0.04, lieu: VF, vue: {de: [-8.5, 2.6, 50], vers: [1, 18.5, 2], a: [-7.5, 2.8, 48], aVers: [1, 19.5, 2], fov: 62, flou: 0}, sujet: [1.5, 4.6, 31], rayon: 3, ecl: E_V({force: 1.15, forcePerso: 1.4}),
		jeu: ({t}) => <>{Ciel(t)}{Bt(t, {...B_RUE, lacet: 24, tete: [0, -8 - 8 * lis(k01(t, L(11), L(11, 1)))]})}<Pj nom="Ka" tn={KC} t={t} p={KAELPOS} lacet={175} expr="determine" a={poser({...BR})} humeur="tendu" vif={0.3} parties={VIF.souffle} objetD={EP(80)} /></>},
	{n: "11b", t: M(11, "Dans") - 0.1, lieu: VF, vue: {de: [-9, 9, 53], vers: [0, 7, 32], a: [-8, 9.5, 51.5], aVers: [0, 8, 30], fov: 54, flou: 0}, sujet: [0, 4.6, 41], rayon: 7, ecl: E_V({...FLASH(ECL_DV3.rue), force: 1.1, forcePerso: 2.2, etal: {expo: 1.2, sat: -1.0, contraste: 0.1, vignette: 0.8} as Ecl["etal"]}), chocs: [M(11, "coûté") + 0.1],
		jeu: ({t}) => {const T = M(11, "coûté") - 0.15, fe = lis(k01(t, T - 0.3, T + 0.3));
			return <>{Ciel(t)}{Bt(t, {...B_RUE, tete: [0, 4], gueule: 0.25 + 0.75 * fe, feu: fe, lumiere: 20})}
				{[-4.4, -2.2, 0, 2.2, 4.4].map((x, i) => <Pj key={i} nom={"S" + i} tn={soldat(10 + i)} t={t} p={[x, 0, 41 + (t > T + 0.3 + 0.12 * i ? 2.2 * lis(k01(t, T + 0.3 + 0.12 * i, T + 0.9 + 0.12 * i)) : 0)]} lacet={180} expr={t > T + 0.2 + 0.12 * i ? "peur" : "determine"} a={t > T + 0.35 + 0.12 * i ? poser(pose("chuteArriere", t - T - 0.35 - 0.12 * i)) : poser({...BR, brasD: [60, 8, 20, 0, 0]})} humeur="tendu" vif={0.4} parties={VIF.souffle} />)}</>;}},
	{n: "12a", t: L(12) - 0.04, lieu: VF, vue: {de: vers(rR.gorge, [0.25, -0.55, 0.8], 18), vers: [rR.gorge[0], rR.gorge[1] - 4, rR.gorge[2]], a: vers(rR.gorge, [0.25, -0.55, 0.8], 11), aVers: rR.gorge, fov: 44, flou: 0}, sujet: null, ecl: E_V({force: 1.15}),
		jeu: ({t}) => <>{Ciel(t)}{Bt(t, B_RUE)}</>},
	{n: "12b", t: M(12, "Une") - 0.1, lieu: VF, vue: {de: vers(rR.gorge, [0.25, -0.55, 0.8], 11), vers: rR.gorge, fov: 40, flou: 0}, sujet: null, ecl: E_V({force: 1.15}),
		jeu: ({t}) => <>{Ciel(t)}{Bt(t, {...B_RUE, visee: lis(k01(t, M(12, "Une") + 0.3, M(12, "pas") + 0.1))})}</>},
	// ======================================== les trois sauts (lignes 13-15)
	{n: "13a", t: L(13) - 0.04, lieu: VF, vue: {de: [4.2, 2.6, 45], vers: [-0.2, 8.5, 20], fov: 56, flou: 0}, sujet: null, ecl: KL({force: 1.15}),
		suivi: (t) => {const z = 34 - 7 * (t - L(13)); return {de: [1.8, 2.8, z + 12], vers: [0.0, 5.6, z - 14], fov: 60};},
		sujetF: (t) => [-0.6, 3.6, 34 - 7 * (t - L(13))],
		jeu: ({t}) => {const z = 34 - 7 * (t - L(13));
			return <>{Ciel(t)}{Bt(t, B_RUE)}<Pj nom="Ka" tn={KC} t={t} p={[-0.6, 0, z]} lacet={180} expr="determine" a={COURIR(t, {brasD: [50, 10, 40, 0, 0]})} humeur="tendu" vif={0.8} parties={VIF.haut} objetD={EP(60)} /></>;}},
	{n: "13b", t: M(13, "Premier") - 0.1, lieu: VF, vue: {de: [4.6, 1.4, 38], vers: [0.6, 13.5, 15], a: [4.4, 1.5, 37.2], aVers: [0.6, 14, 15], fov: 62, flou: 0}, sujet: null, ecl: KL({force: 1.15}),
		sujetF: (t) => {const u = t - (M(13, "Premier") - 0.1), k = lis(k01(u, 0.2, 0.8)); return [0.6, 3.5 + 4.4 * Math.sin(Math.PI * k), 22 - 3 * k];},
		jeu: ({t}) => {const u = t - (M(13, "Premier") - 0.1), k = lis(k01(u, 0.2, 0.8));
			return <>{Ciel(t)}{Bt(t, B_RUE)}<Pj nom="Ka" tn={KC} t={t} p={[0.6, 4.4 * Math.sin(Math.PI * k), 22 - 3 * k]} lacet={180} expr="determine" a={poser({...bondLeve(k01(u, 0.1, 0.9), 0), brasD: [170, 8, 10, 0, 0]})} humeur="tendu" vif={0.4} parties={VIF.souffle} objetD={EP(80)} /></>;}},
	{n: "13c", t: M(13, "trop") - 0.1, lieu: VF, vue: {de: [4.9, 3.6, 32], vers: [0.2, 10.5, 15], a: [4.7, 3.6, 31.2], aVers: [0.2, 10, 15], fov: 62, flou: 0}, sujet: null, ecl: KL({force: 1.15}), chocs: [M(13, "trop") + 0.35],
		sujetF: (t) => {const u = t - (M(13, "trop") - 0.1); return [0.6, 2.5, 19 + 2 * lis(k01(u, 0.4, 1.2))];},
		jeu: ({t}) => {const u = t - (M(13, "trop") - 0.1), k = lis(k01(u, 0, 0.5)), r = lis(k01(u, 0.4, 1.2));
			return <>{Ciel(t)}{Bt(t, B_RUE)}<Pj nom="Ka" tn={KC} t={t} p={[0.6, Math.max(0, 2.4 * (1 - k)), 19 + 2 * r]} lacet={180} expr="douleur" a={u < 0.5 ? poser(recul(u, 0)) : poser(pose("chuteArriere", Math.min(1.4, u - 0.4)))} humeur="tendu" vif={0.3} parties={VIF.souffle} />
				{u > 0.45 && u < 1.6 && <Poussiere5 p={[0.6, 0.4, 19.5]} age={u - 0.45} n={10} rayon={2.2} taille={0.7} dur={1.1} c="#6e6258" seed={3} />}</>;}},
	{n: "13d", t: M(13, "Sa") - 0.1, lieu: VF, vue: {de: [2.4, 6.2, -11.5], vers: [-1.6, 3.4, -26.5], a: [2.2, 6.0, -12.2], aVers: [-1.9, 3.4, -26.5], fov: 56, flou: 0}, sujet: [0, 4, -26.5], rayon: 6, ecl: KL({force: 1.2}), chocs: [M(13, "queue") + 0.08, M(13, "queue") + 0.47],
		jeu: ({t}) => {const T = M(13, "queue") - 0.15, u = t - T, k = lis(k01(u, -0.06, 0.54)), tq = mx(-40, 25, k), v = lis(k01(u, 0.25, 0.62)), apres = u > 0.62, a = u - 0.62;
			const p: V3 = apres ? [-4.85, Math.max(0, 1.0 - a * 2.2), -25.2] : [mx(2.4, -4.85, v), 1.6 * S3(Math.PI * v) + v, mx(-27, -25.2, v)];
			return <>{Ciel(t)}{Bt(t, {...B_RUE, queue: tq, cendres: 1})}<ChocMur age={a} /><pointLight position={[1.5, 7, -19]} color="#ffb070" intensity={16} distance={16} decay={1.2} />
				{u > 0.22 && u < 1.2 && <Etincelles5 p={[2.2, 4.2, -27]} age={u - 0.22} n={26} vitesse={7} dur={0.9} c="#ff8a30" />}
				<Pj nom="Ka" tn={KC} t={t} p={p} lacet={90} expr={u < 0.2 ? "choque" : "douleur"} a={u < 0.25 ? poser({...BR, brasD: [40, 20, 30, 0, 0], brasG: [40, 20, 30, 0, 0]}) : apres ? poser({brasD: [70, 75, 10, 0, 0], brasG: [70, 75, 10, 0, 0], cou: [-18, 0, 0]}) : poser(pose("chuteArriere", Math.max(0, u - 0.25)))} incline={apres ? [-9, 0] : undefined} humeur="tendu" vif={0.3} parties={VIF.souffle} /></>;}},
	{n: "14a", t: L(14) - 0.04, lieu: VF, vue: {de: [-3.2, 3.4, 31.5], vers: [3.2, 8.6, 14.5], a: [-2.8, 3.6, 30.5], aVers: [3.2, 9.2, 14], fov: 56, flou: 0}, sujet: null, ecl: KL({force: 1.15}),
		sujetF: (t) => {const u = t - L(14), k = lis(k01(u, 0.25, 0.95)), tg = KPATTE(rP); return [mx(DV3.charrette.dessus[0], tg[0], k), mx(DV3.charrette.dessus[1], tg[1], k) + 3.5, mx(DV3.charrette.dessus[2], tg[2], k)];},
		jeu: ({t}) => {const u = t - L(14), k = lis(k01(u, 0.25, 0.95)), tg = KPATTE(rP), d = DV3.charrette.dessus;
			return <>{Ciel(t)}{Bt(t, B_PATTE(lis(k01(u, 0.3, 1.0))))}<CharretteRenversee /><pointLight position={[0.5, 6, 22]} color="#ffb070" intensity={14} distance={12} decay={1.2} />
				<Pj nom="Ka" tn={KC} t={t} p={[mx(d[0], tg[0], k), mx(d[1], tg[1], k) + 2.6 * S3(Math.PI * k), mx(d[2], tg[2], k)]} lacet={180} expr="determine" a={poser({...bondLeve(k01(u, 0.1, 0.95), 0), brasD: [mx(60, 170, k), 8, 10, 0, 0], brasG: [mx(40, 170, k), 8, 10, 0, 0]})} humeur="tendu" vif={0.4} parties={VIF.souffle} /></>;}},
	{n: "14b", t: M(14, "je") - 0.1, lieu: VF, vue: {de: [-1.6, 2.4, 27.5], vers: [rP.patteAvant[0] - 0.6, rP.patteAvant[1] - 4.2, rP.patteAvant[2]], a: [-1.3, 2.6, 26.6], aVers: [rP.patteAvant[0] - 0.6, rP.patteAvant[1] - 3.8, rP.patteAvant[2]], fov: 52, flou: 0},
		sujetF: (t) => {const q = rep(B_PATTE(1), t), k = KPATTE(q); return [k[0], k[1] + 4.4, k[2]];}, rayon: 3, ecl: KL({force: 1.15}),
		jeu: ({t}) => {const b = B_PATTE(1), q = rep(b, t), k = KPATTE(q), g = S3(t * 9);
			return <>{Ciel(t)}{Bt(t, b)}<pointLight position={[0.5, 6, 18]} color="#ffb070" intensity={14} distance={12} decay={1.2} />
				<Pj nom="Ka" tn={KC} t={t} p={k} lacet={-20} expr="determine" a={poser({brasD: [165, -28, 55, 0, 0], brasG: [165, -28, 55, 0, 0], jambeD: [-12 + 18 * g, 6, 8], jambeG: [8 - 18 * g, 6, 8]})} humeur="tendu" vif={0.3} parties={VIF.souffle} /></>;}},
	{n: "14c", t: M(14, "Ma") - 0.1, lieu: VF, vue: {de: vers(V14C, [-0.25, 0.06, 0.97], 15), vers: V14C, a: vers(V14C, [-0.25, 0.06, 0.97], 14), aVers: V14C, fov: 34, flou: 3},
		sujet: vers(KPATTE(rP), [0, 4.7, 0], 1), rayon: 2.8, ecl: KL({forcePerso: 2.0}),
		jeu: ({t}) => {const b = B_PATTE(1), q = rep(b, t), k = KPATTE(q), g = S3(t * 11), a: Angles4 = {brasG: [172, 5, 10, 0, 0], brasD: [18 + 8 * g, 58 + 8 * g, 14, 0, 0], cou: [6, 0, -8], jambeD: [-20, 0, 25], jambeG: [10, 0, 10], taille: [0, 6 * g, 0]};
			return <>{Ciel(t, 0.8)}{Bt(t, b)}<Pj nom="Ka" tn={KC} t={t} p={k} lacet={-20} expr="douleur" a={poser(a)} humeur="tendu" vif={0.3} parties={VIF.souffle} objetD={<FlammePoingDV p={[0, 0.5, 0]} age={Math.max(0, t - M(14, "Ma") + 0.05)} s={1.5} lumiere={10} />} /></>;}},
	{n: "15a", t: M(15, "Troisième") - 0.04, lieu: VF, vue: {de: [4.5, 36, -9], vers: [0, 23, 8], a: [4.2, 35, -6], aVers: [0, 25, 11], fov: 46, flou: 0}, sujet: null, ecl: E_V({force: 1.15, forcePerso: 1.5}),
		jeu: ({t}) => {const k = lis(k01(t, M(15, "Troisième"), M(15, "grimpé") + 0.4)), p = vers(rR.garrot, [rR.nuque[0] - rR.garrot[0], rR.nuque[1] - rR.garrot[1], rR.nuque[2] - rR.garrot[2]], k) as V3;
			return <>{Ciel(t)}{Bt(t, B_RUE)}<Pj nom="Ka" tn={KC} t={t} p={[p[0], p[1] - 0.2, p[2] + 0.5]} lacet={0} expr="determine" a={poser({brasD: [150, 10, 20, 0, 0], brasG: [150, -10, 20, 0, 0], jambeD: [-30 + 25 * S3(t * 8), 10, 0, 40], jambeG: [-30 - 25 * S3(t * 8), 10, 0, 40]})} incline={[50, 0]} humeur="tendu" vif={0.3} parties={VIF.souffle} /></>;}},
	{n: "15b", t: M(15, "j'ai") - 0.1, lieu: VF, vue: {de: [17, 22, 46], vers: [-0.5, 28, 17], a: [16.5, 23, 45], aVers: [-0.5, 28.4, 17], fov: 50, flou: 0}, sujet: rG.teteHaut, rayon: 3, ecl: E_V({force: 1.15, forcePerso: 1.4}),
		jeu: ({t}) => <>{Ciel(t)}{Bt(t, B_RUGIT)}<Pj nom="Ka" tn={KC} t={t} p={rG.teteHaut} lacet={rG.lacetTete} expr="determine" a={poser({brasG: [160, 14, 15], brasD: [70, 50, 20]})} incline={[incl(rG), 0]} humeur="tendu" vif={0.4} parties={VIF.souffle} /></>},
	// ======================================== le coup (ligne 16)
	{n: "16a", t: L(16) - 0.04, lieu: VF, vue: {de: [21, 23, 31], vers: [1.2, 27, 17.5], fov: 44, flou: 0}, rayon: 4, ecl: KL({force: 1.15}),
		suivi: (t) => {const k = lis(k01(t, L(16), M(16, "L'écaille"))), q: V3 = [mx(1.6, K16[0], k) + 2.2 * S3(Math.PI * k), mx(rC.teteHaut[1] - 0.5, K16[1], k), mx(rC.teteHaut[2] + 0.5, K16[2], k)]; return {de: [q[0] + 13, q[1] + 1.5, q[2] + 8], vers: [q[0], q[1] + 2.6, q[2]], fov: 44};},
		sujetF: (t) => {const k = lis(k01(t, L(16), M(16, "L'écaille"))); return [mx(1.6, K16[0], k), mx(rC.teteHaut[1] - 0.5, K16[1], k) + 3.6, mx(rC.teteHaut[2] + 0.5, K16[2], k)];},
		jeu: ({t}) => {const k = lis(k01(t, L(16), M(16, "L'écaille")));
			return <>{Ciel(t)}{Bt(t, B_COUP)}<pointLight position={[5, 27, 24]} color="#ffb070" intensity={14} distance={10} decay={1.5} />
				<Pj nom="Ka" tn={KC} t={t} p={[mx(1.6, K16[0], k) + 2.2 * S3(Math.PI * k), mx(rC.teteHaut[1] - 0.5, K16[1], k), mx(rC.teteHaut[2] + 0.5, K16[2], k)]} lacet={mx(0, 180, k)} expr="determine" a={poser({brasD: [150, 10, 20, 0, 0], brasG: [120, -10, 20, 0, 0], jambeD: [-40, 0, 0, 50], jambeG: [-20, 0, 0, 30]})} humeur="tendu" vif={0.3} parties={VIF.souffle} objetD={EP(60)} /></>;}},
	{n: "16b", t: M(16, "L'écaille") - 0.1, lieu: VF, vue: {de: vers(rC.ecaille.p, [0.62, 0.25, 0.74], 9.5), vers: vers(rC.ecaille.p, rC.ecaille.n, 2.0), a: vers(rC.ecaille.p, [0.62, 0.25, 0.74], 8.8), aVers: vers(rC.ecaille.p, rC.ecaille.n, 2.0), fov: 44, flou: 0}, sujet: null, ecl: E_V({force: 1.15}),
		jeu: ({t}) => <>{Ciel(t)}{Bt(t, {...B_COUP, visee: 0.6})}<EpeeVers p={vers(rC.ecaille.p, DIR16, -4.45)} dir={DIR16} /></>},
	{n: "16c", t: M(16, "L'épée") - 0.1, lieu: VF, vue: {de: [K16[0] + 10.5, K16[1] + 5.0, K16[2] + 2.6], vers: [K16[0], K16[1] + 5.4, K16[2]], a: [K16[0] + 9.8, K16[1] + 5.0, K16[2] + 2.4], aVers: [K16[0], K16[1] + 5.6, K16[2]], fov: 44, flou: 0}, sujet: [K16[0], K16[1] + 4.6, K16[2]], rayon: 3, ecl: KL({force: 1.15}),
		jeu: ({t}) => {const k = lis(k01(t, M(16, "L'épée"), M(16, "garde") - 0.15));
			return <>{Ciel(t)}{Bt(t, B_COUP)}<pointLight position={[K16[0] + 2.5, K16[1] + 8.0, K16[2] + 2.5]} color="#ffd0a0" intensity={12} distance={7} decay={2} />
				<Pj nom="Ka" tn={KC} t={t} p={K16} lacet={75} expr="determine" a={poser({brasD: [mx(120, 168, k), -22, 15, 0, 0], brasG: [mx(120, 168, k), -22, 15, 0, 0], cou: [-12, 0, 0], jambeD: [-45, 0, 0, 60], jambeG: [-15, 0, 0, 30]})} humeur="tendu" vif={0.3} parties={VIF.souffle} objetD={EP(-62, {tourne: -40})} /></>;}},
	{n: "16d", t: M(16, "Jusqu'à") - 0.1, lieu: VF, vue: {de: vers(rC.ecaille.p, [0.93, 0.1, 0.35], 8.2), vers: vers(rC.ecaille.p, rC.ecaille.n, 1.6), a: vers(rC.ecaille.p, [0.93, 0.1, 0.35], 7.4), aVers: vers(rC.ecaille.p, rC.ecaille.n, 1.4), fov: 42, flou: 0, penche: -28}, sujet: null, ecl: E_V({force: 1.15}), chocs: [M(16, "garde")],
		jeu: ({t}) => {const T = M(16, "garde"), ap = t >= T - 0.02, c = lis(k01(t, T + 0.1, T + 1.3)), e = rC.ecaille, sg = mx(4.9, 0.5, lis(k01(t, T - 0.22, T - 0.02)));
			return <>{Ciel(t)}{Bt(t, {...B_COUP, cascadeExtinction: c, lumiere: 6 * (1 - c), lueurEcaille: 1 - 0.8 * c})}<pointLight position={vers(e.p, [0.6, 0.6, 0.6], 3.2)} color="#ffd8b0" intensity={10} distance={7} decay={2} />
				<EpeeVers p={vers(e.p, DIR16, -sg)} dir={DIR16} />
				{ap && <PointeEpeeDV p={vers(e.p, e.n, 0.3)} dir={e.n} k={1} age={Math.max(0, t - T)} long={2} s={1.1} />}</>;}},
	// ======================================== la chute et l'œil (lignes 17-21)
	{n: "17a", t: L(17) - 0.04, lieu: VF, vue: {de: [9, 17, 54], vers: [0, 2, 14], a: [9, 15, 52], aVers: [0, 3, 14], fov: 56, flou: 0}, sujet: [7.5, 4, 41], rayon: 4, ecl: E_V({force: 1.15, forcePerso: 1.4}), chocs: [M(17, "place") + 0.1],
		jeu: ({t}) => {const e = lis(k01(t, L(17) + 0.1, L(17) + 1.9));
			return <>{Ciel(t)}{Bt(t, {p: [0, 0, mx(0, 7, e)], lacet: 0, effondre: e, epee: true, cascadeExtinction: 1, oeil: [0, 0.35], oeilEteint: 1, braises: 1, lumiere: 0, lueurEcaille: 0.45})}
				<Pj nom="Ka" tn={KC} t={t} p={[mx(1, 7, lis(k01(t, L(17) + 0.3, L(17) + 1.2))), Math.max(0, mx(19, 0, lis(k01(t, L(17) + 0.3, L(17) + 1.2))) + 3 * S3(Math.PI * k01(t, L(17) + 0.3, L(17) + 1.2))), mx(24, 41, lis(k01(t, L(17) + 0.3, L(17) + 1.2)))]} lacet={200} expr="surpris" a={t < L(17) + 1.2 ? poser(bondLeve(k01(t, L(17) + 0.3, L(17) + 1.2), 0)) : poser(pose("unGenou", t))} humeur="tendu" vif={0.3} parties={VIF.souffle} /></>;}},
	{n: "17b", t: M(17, "Tout") - 0.1, lieu: VF, vue: {de: [-11, 5, 42], vers: [2, 6, 22], a: [-10, 5, 41], aVers: [2, 7, 20], fov: 52, flou: 0}, sujet: null, ecl: E_V({force: 1.15}), chocs: [M(17, "Tout") + 0.1],
		jeu: ({t}) => {const a = Math.max(0, t - M(17, "Tout"));
			return <>{Ciel(t)}{Bt(t, B_MORTE)}<Bouffees items={Array.from({length: 9}, (_, i) => ({p: [-6 + 1.6 * i, 0.9 + 0.45 * a * (1 + (i % 3)), 26 + 3 * S3(i * 2)], s: 0.6 + 1.4 * Math.min(1, a / 1.5), c: "#8a7c72", ero: Math.min(0.85, a * 0.3)}))} /></>;}},
	{n: "17c", t: M(17, "tremblé") - 0.35, lieu: "puits", vue: {de: [1.0, -4.4, 1.0], vers: [-0.2, -8.2, -0.2], fov: 46, flou: 0}, sujet: [-0.3, -7.0, -0.3], rayon: 2.2, ecl: ECL_DV3.puits, lp: (t) => ({seau: seauBas, ondes: lis(k01(t, M(17, "tremblé") - 0.3, M(17, "tremblé"))), rouge: 1, seauRy: -Math.PI / 4, mou: 1, reflet: "#6a9aff"}),
		jeu: ({t}) => <Pj nom="Li" tn={LINA} t={t} p={LSEAU} lacet={45} expr="peur" a={{...ASSISB, cou: [-28, 0, 0]}} humeur="nerveux" vif={0.4} parties={VIF.corps} />},
	{n: "18a", t: L(18) - 0.04, lieu: VF, vue: {de: [-1.8, 8.8, 44.2], vers: [-2.4, 4.4, 31.5], a: [-1.9, 8.6, 43.4], aVers: [-2.4, 4.5, 31.5], fov: 40, flou: 0}, sujet: [K_OEIL[0], 4.6, K_OEIL[2]], rayon: 3, ecl: KL({force: 1.1}),
		jeu: ({t}) => {const o = lis(k01(t, M(18, "ouvert") - 0.2, M(18, "œil") + 0.2));
			return <>{Ciel(t)}{Bt(t, {...B_OEIL, oeil: [0, 0.05 + 0.85 * o], pupille: 0.5})}<pointLight position={[-6, 6.5, 36]} color="#ffb070" intensity={12} distance={12} decay={1.3} />
				<Pj nom="Ka" tn={KC} t={t} p={vers(K_OEIL, NOEIL, 1.2 * (1 - lis(k01(t, L(18), M(18, "ouvert")))))} lacet={LAC_OEIL} expr="surpris" a={poser({...BR})} humeur="tendu" vif={0.3} parties={VIF.souffle} /></>;}},
	{n: "18b", t: M(18, "Et") - 0.1, lieu: VF, vue: gros([K_OEIL[0], 4.7, K_OEIL[2]], LAC_OEIL - 66, 9.8, {flou: 5, pas: 0.8, fov: 32, dy: 0.0}), sujet: [K_OEIL[0], 4.7, K_OEIL[2]], rayon: 2.6, ecl: E_V({forcePerso: 1.8}),
		jeu: ({t}) => {const k = lis(k01(t, M(18, "Et"), M(18, "Et") + 0.4));
			return <>{Ciel(t)}{Bt(t, B_OEIL)}<Pj nom="Ka" tn={KC} t={t} p={vers(K_OEIL, [NOEIL[0], 0, NOEIL[2]], 0.6 * k)} lacet={LAC_OEIL} expr="choque" a={poser({...BR, taille: [-6 * k, 0, 0]})} humeur="tendu" vif={0.4} parties={VIF.corps} /></>;}},
	{n: "19a", t: L(19) - 0.04, lieu: VF, vue: {de: vers(rO.oeilD, rO.nOeilD, 7.5), vers: rO.oeilD, a: vers(rO.oeilD, rO.nOeilD, 6.8), aVers: rO.oeilD, fov: 32, flou: 0}, sujet: null, ecl: {...ECL_DV3.rue, force: 0.9},
		jeu: ({t}) => <>{Ciel(t)}{Bt(t, {...B_OEIL, parle: en("bete", t), pupille: 0.5 - 0.4 * lis(k01(t, L(19), L(19, 1)))})}</>},
	{n: "20a", t: L(20) - 0.04, lieu: VF, vue: {de: [-24, 7.2, 32.6], vers: [-1.5, 4.2, 32.6], a: [-23, 7.1, 32.6], aVers: [-1.5, 4.2, 32.7], fov: 42, flou: 0}, sujet: [-3.4, 4.6, 34.6], rayon: 3, ecl: KL({force: 1.2}),
		jeu: ({t}) => <>{Ciel(t, 1, 90)}{Bt(t, {...B_OEIL, parle: en("bete", t), pupille: 0.15})}<pointLight position={[-8, 6.5, 36]} color="#ffb070" intensity={16} distance={12} decay={1.2} /><Pj nom="Ka" tn={KC} t={t} p={[-3.4, 0, 34.6]} lacet={150} expr="peur" a={poser({...BR})} humeur="tendu" vif={0.3} parties={VIF.souffle} /></>},
	{n: "21a", t: L(21) - 0.04, lieu: VF, vue: {de: vers(rO.oeilD, rO.nOeilD, 7.5), vers: rO.oeilD, a: vers(rO.oeilD, rO.nOeilD, 7.0), aVers: rO.oeilD, fov: 32, flou: 0}, sujet: null, ecl: {...ECL_DV3.rue, force: 0.9},
		jeu: ({t}) => {const e = lis(k01(t, L(21) + 0.3, L(21, 1) + 0.2));
			return <>{Ciel(t)}{Bt(t, {...B_OEIL, oeilEteint: e, fumee: 0.4 * (1 - e), oeil: [0, 0.9 - 0.3 * e]})}</>;}},
	// ======================================== Lina (lignes 22-26)
	{n: "22a", t: L(22) - 0.04, lieu: VF, vue: {de: [4.0, 3.8, 44.0], vers: [2.2, 3.4, 36.4], fov: 46, flou: 0}, sujet: null, ecl: KL({force: 1.1}),
		suivi: (t) => {const x = mx(3, -7.8, lis(k01(t, L(22), M(22, "J'ai", 0, 1) - 0.1))); return {de: [x - 2.6, 3.6, 44.0], vers: [x - 1.0, 3.2, 34.5], fov: 52};},
		sujetF: (t) => [mx(3, -7.8, lis(k01(t, L(22), M(22, "J'ai", 0, 1) - 0.1))), 4.2, 36.4],
		jeu: ({t}) => {const x = mx(3, -7.8, lis(k01(t, L(22), M(22, "J'ai", 0, 1) - 0.1)));
			return <>{Ciel(t, 0.7)}<Puits p={PP} t={t} seau={seauBas} manivelle={0.6} /><pointLight position={[x + 1, 6.5, 41]} color="#ffb070" intensity={14} distance={12} decay={1.2} />
				<Pj nom="Ka" tn={KC} t={t} p={[x, 0, 36.4]} lacet={270} expr="determine" a={COURIR(t)} humeur="tendu" vif={0.8} parties={VIF.haut} /></>;}},
	{n: "22b", t: M(22, "J'ai", 0, 1) - 0.1, lieu: VF, vue: {de: [-10.6, 7.4, 39.6], vers: [-7.6, 3.9, 31.6], a: [-10.3, 7.2, 39.0], aVers: [-7.6, 3.9, 31.6], fov: 44, flou: 0}, sujet: [-6.9, 4.7, 31.7], rayon: 3, ecl: KL({force: 1.1}),
		jeu: ({t}) => {const u = lis(k01(t, M(22, "J'ai", 0, 1), L(22, 1))), man = u * 22, c = (S3(man) + 1) / 2, a = poser({brasD: [mx(45, 80, c), -6, 25, 0, 0], brasG: [mx(45, 80, c), -16, 25, 0, 0], taille: [12, 0, 0], cou: [-6, 0, 0]});
			return <>{Ciel(t, 0.7)}<Puits p={PP} t={t} seau={mx(seauBas, seauHaut, u)} manivelle={man} seauVisible={u > 0.8} /><pointLight position={[-9.5, 6.5, 35.5]} color="#ffb070" intensity={12} distance={9} decay={1.4} />
				<Pj nom="Ka" tn={KC} t={t} p={[PP[0] + PUITS.poteaux + 0.75 + 1.75, 0, PP[2] + 0.2]} lacet={-90} expr="determine" a={a} humeur="tendu" vif={0.3} parties={VIF.souffle} /></>;}},
	{n: "23a", t: L(23) - 0.04, lieu: VF, vue: {de: [SEAU_SOL[0] + 3, 6.0, SEAU_SOL[2] + 12], vers: [SEAU_SOL[0], 3.2, SEAU_SOL[2]], a: [SEAU_SOL[0] + 2.4, 5.2, SEAU_SOL[2] + 10.6], aVers: [SEAU_SOL[0], 3.8, SEAU_SOL[2]], fov: 38, flou: 1}, sujet: [SEAU_SOL[0], 4.0, SEAU_SOL[2]], rayon: 3, ecl: E_V({forcePerso: 1.8}),
		jeu: ({t}) => <>{Ciel(t, 0.7)}<Puits p={PP} t={t} seau={seauHaut} manivelle={0.6} seauVisible={false} /><SeauSol p={SEAU_SOL} /><Pj nom="Li" tn={{...LINA, extraTete: <Grenouille p={[0, 0.78, 0.05]} s={1.1} t={t} regard={[0.4, 0]} />}} t={t} p={[SEAU_SOL[0], 0.45, SEAU_SOL[2]]} lacet={20} expr="colere" a={ASSISB} humeur="tendu" vif={0.4} parties={VIF.corps} />
			<Etincelles5 p={[SEAU_SOL[0], 3.6, SEAU_SOL[2] + 0.8]} age={(t * 1.4) % 1.2} n={6} vitesse={2} dur={1.2} c="#bcd8ff" haut={0.2} /></>},
	{n: "23b", t: M(23, "furieuse") - 0.1, lieu: VF, vue: gros([SEAU_SOL[0], 4.3, SEAU_SOL[2]], 20, 9.4, {flou: 5, pas: 0.7, fov: 32, dy: 0.0, tourne: 4}), sujet: [SEAU_SOL[0], 4.3, SEAU_SOL[2]], rayon: 2.6, ecl: E_V({forcePerso: 1.8}),
		jeu: ({t}) => <>{Ciel(t, 0.7)}<Puits p={PP} t={t} seau={seauHaut} manivelle={0.6} seauVisible={false} /><SeauSol p={SEAU_SOL} /><Pj nom="Li" tn={{...LINA, extraTete: <Grenouille p={[0, 0.78, 0.05]} s={1.1} t={t} regard={[0.4, 0]} />}} t={t} p={[SEAU_SOL[0], 0.45, SEAU_SOL[2]]} lacet={20} expr="colere" a={ASSISB} humeur="tendu" vif={0.4} parties={VIF.corps} /></>},
	{n: "23c", t: M(23, "Vivante") - 0.1, lieu: VF, vue: gros([COUPLE_K[0], 4.7, COUPLE_K[2]], 20, 9.6, {flou: 5, pas: 0.8, fov: 32, dy: 0.0, tourne: -4}), sujet: [COUPLE_K[0], 4.7, COUPLE_K[2]], rayon: 2.6, ecl: E_V({forcePerso: 1.8}),
		jeu: ({t}) => <>{Ciel(t, 0.7)}<Pj nom="Ka" tn={KC} t={t} p={COUPLE_K} lacet={20} expr={[[0, "choque"], [M(23, "Vivante") + 0.2, "sourire"]]} a={poser({...BR, cou: [0, 0, 0]})} humeur="calme" vif={0.4} parties={VIF.corps} /></>},
	{n: "24a", t: L(24) - 0.04, lieu: VF, vue: gros([SEAU_SOL[0], 4.3, SEAU_SOL[2]], 20, 9.4, {flou: 5, pas: 0.7, fov: 32, dy: 0.0, tourne: 4}), sujet: [SEAU_SOL[0], 4.3, SEAU_SOL[2]], rayon: 2.6, ecl: E_V({forcePerso: 1.8}),
		jeu: ({t}) => {const sa = k01(t, L(24, 1) - 0.4, L(24, 1)), saute = sa > 0;
			return <>{Ciel(t, 0.7)}<Puits p={PP} t={t} seau={seauHaut} manivelle={0.6} seauVisible={false} /><SeauSol p={SEAU_SOL} /><Pj nom="Li" tn={saute ? LINA : {...LINA, extraTete: <Grenouille p={[0, 0.78, 0.05]} s={1.1} t={t} regard={[0.4, 0]} />}} t={t} p={[SEAU_SOL[0], 0.45, SEAU_SOL[2]]} lacet={20} expr="colere" qui="lina" a={{...ASSISB, brasD: [30 + 30 * S3(t * 8), 20, 40, 0, 0], brasG: [30 - 30 * S3(t * 8), 20, 40, 0, 0]}} humeur="tendu" vif={0.5} parties={VIF.corps} />
				{saute && <Grenouille p={[SEAU_SOL[0] + 0.7 * sa, 4.2 + 2.4 * S3(Math.PI * Math.min(1, sa)) - 3.6 * Math.min(1, sa) * Math.min(1, sa), SEAU_SOL[2] + 0.9 * sa]} s={1.1} t={t} saut={Math.min(1, sa)} />}</>;}},
	{n: "25a", t: L(25) - 0.04, lieu: VF, vue: {de: [-9.0, 5.0, 45], vers: [-9.7, 4.2, 34.7], a: [-9.4, 4.8, 43.5], aVers: [-9.7, 4.2, 34.7], fov: 32, flou: 1}, sujet: [-9.7, 4.2, 34.7], rayon: 3, ecl: E_V({forcePerso: 1.7}),
		jeu: ({t}) => {const g = S3(t * 9);
			return <>{Ciel(t, 0.7)}<Puits p={PP} t={t} seau={seauHaut} manivelle={0.6} seauVisible={false} /><Pj nom="Ka" tn={KC} t={t} p={COUPLE_K} lacet={20} expr="sourire" a={poser(SERRE)} humeur="calme" vif={0.4} parties={VIF.corps} />
				<Pj nom="Li" tn={LINA} t={t} p={[COUPLE_L[0], 0.3 + 0.2 * Math.abs(g), COUPLE_L[2]]} lacet={20} expr="douleur" a={poser({brasD: [60, 20, 40, 0, 0], brasG: [60, -20, 40, 0, 0], jambeD: [-30 + 30 * g, 0, 0, 6], jambeG: [-30 - 30 * g, 0, 0, 6]})} humeur="nerveux" vif={0.6} parties={VIF.haut} /></>;}},
	{n: "26a", t: L(26) - 0.04, lieu: VF, vue: {de: [-15, 4.6, 45], vers: [-8.5, 6.2, 34.5], a: [-15, 9, 47], aVers: [-7.5, 8.0, 33.5], fov: 42, flou: 1}, sujet: [-9.7, 4.2, 34.7], rayon: 5, ecl: E_V({force: 1.1, forcePerso: 2.2}),
		jeu: ({t}) => <>{Ciel(t, 0.8)}{Bt(t, {...B_MORTE, cendres: 1})}<Puits p={PP} t={t} seau={seauHaut} manivelle={0.6} seauVisible={false} /><Pj nom="Ka" tn={KC} t={t} p={COUPLE_K} lacet={20} expr="sourire" a={poser(SERRE)} humeur="calme" vif={0.3} parties={VIF.souffle} />
			<Pj nom="Li" tn={LINA} t={t} p={COUPLE_L} lacet={20} expr="fermes" a={poser({brasD: [60, 20, 40, 0, 0], brasG: [60, -20, 40, 0, 0]})} humeur="calme" vif={0.3} parties={VIF.souffle} />
			<Etincelles5 p={[-6, 16, 30]} age={(t * 0.5) % 4} n={40} vitesse={0.8} dur={4} c="#ff8a30" haut={0.1} /></>},
	// ======================================== Aurel (lignes 27-30) : la lumière refroidit
	{n: "27a", t: L(27) - 0.04, lieu: VF, vue: {de: [-0.5, 5.2, 50.5], vers: [5.2, 3.6, 44], a: [-0.2, 5.1, 50], aVers: [4.4, 3.6, 44], fov: 44, flou: 0}, sujet: [5, 4.6, 44], rayon: 3.5, ecl: KL({force: 1.1}),
		jeu: ({t}) => {const u = lis(k01(t, L(27) + 0.1, L(27) + 1.3));
			return <>{Ciel(t, 0.8)}{Bt(t, B_MORTE)}<pointLight position={[3, 6, 48]} color="#ffb070" intensity={14} distance={12} decay={1.2} /><Pj nom="Au" tn={AUREL} t={t} p={[mx(8.0, 4.2, u), 0, 44]} lacet={225} expr="surpris" a={u < 1 ? COURIR(t) : poser({...BR, brasD: [20, 14, 40, 0, 0]})} humeur="nerveux" vif={0.7} parties={VIF.haut} /></>;}},
	{n: "27b", t: M(27, "Il") - 0.1, lieu: VF, vue: {de: [-16, 6, 47], vers: [0, 3.4, 29], a: [-15.4, 5.9, 46.3], aVers: [0, 3.4, 29], fov: 44, flou: 0}, sujet: null, ecl: E_V({force: 0.5}),
		jeu: ({t}) => <>{Ciel(t, 1)}{Bt(t, {...B_MORTE, lueurEcaille: 0.5, lisere: 0.12})}<pointLight position={[-3.6, 4.6, 28.2]} color="#ffe0c0" intensity={10} distance={6} decay={1.6} /></>},
	{n: "27c", t: M(27, "Il", 0, 1) - 0.1, lieu: VF, vue: {de: [-2, 4.8, 44], vers: [-9.7, 4.0, 34.7], a: [-3, 4.8, 43], aVers: [-9.7, 4.0, 34.7], fov: 34, flou: 1}, sujet: [-9.7, 4.2, 34.7], rayon: 3, ecl: E_V({forcePerso: 1.7}),
		jeu: ({t}) => <>{Ciel(t, 0.8)}<Puits p={PP} t={t} seau={seauHaut} manivelle={0.6} seauVisible={false} /><Pj nom="Ka" tn={KC} t={t} p={COUPLE_K} lacet={20} expr="sourire" a={poser(SERRE)} humeur="calme" vif={0.3} parties={VIF.souffle} />
			<Pj nom="Li" tn={LINA} t={t} p={COUPLE_L} lacet={20} expr="fermes" a={poser({brasD: [60, 20, 40, 0, 0], brasG: [60, -20, 40, 0, 0]})} humeur="calme" vif={0.3} parties={VIF.souffle} />
			<Grenouille p={[-7.0, 0, 36.6]} s={1.2} t={t} regard={[0.4, 0]} /></>},
	{n: "28a", t: L(28) - 0.04, lieu: VF, vue: {de: [-2.5, 4.8, 40.5], vers: [-1, 4.7, 31], a: [-2.2, 4.8, 39.5], aVers: [-1, 4.7, 31], fov: 32, flou: 6}, sujet: [-1, 4.7, 31], rayon: 2.6,
		ecl: (t) => ({...ECL_DV3.aurelFroid(k01(t, L(28), L(28) + 1.3)), forcePerso: 1.7}),
		jeu: ({t}) => {const k = lis(k01(t, L(28) + 0.5, L(28) + 1.0));
			return <>{Ciel(t, 0.6)}<Pj nom="Au" tn={AUREL} t={t} p={[-1 + 0.3 * k, 0, 31]} lacet={10} expr={[[0, "choque"], [L(28) + 0.7, "horreur"]]} a={poser({...BR, brasD: [20 + 20 * k, 14, 40, 0, 0]})} humeur="nerveux" vif={0.4} parties={VIF.corps} /></>;}},
	{n: "29a", t: L(29) - 0.04, lieu: VF, vue: {de: [-2.8, 4.8, 40.5], vers: [-1, 4.7, 31], a: [-2.4, 4.8, 39.6], aVers: [-1, 4.7, 31], fov: 32, flou: 6}, sujet: [-1, 4.7, 31], rayon: 2.6, ecl: {...ECL_DV3.aurelFroid(1), forcePerso: 1.8},
		jeu: ({t}) => <>{Ciel(t, 0.6)}<Pj nom="Au" tn={AUREL} t={t} p={[-0.7, 0, 31]} lacet={12} expr="horreur" qui="aurel" a={poser({...BR, brasD: [30, 14, 50, 0, 0]})} regard={[0.5, -0.3]} humeur="nerveux" vif={0.3} parties={VIF.souffle} /></>},
	{n: "30a", t: L(30) - 0.04, lieu: VF, vue: {de: [-1.6, 4.8, 40], vers: [-0.8, 4.7, 31], a: [-1.4, 4.8, 38.6], aVers: [-0.8, 4.7, 31], fov: 32, flou: 6}, sujet: [-0.8, 4.7, 31], rayon: 2.6, ecl: {...ECL_DV3.aurelFroid(1), forcePerso: 1.8},
		jeu: ({t}) => <>{Ciel(t, 0.6)}<Pj nom="Au" tn={AUREL} t={t} p={[-0.7, 0, 31]} lacet={4} expr={[[0, "triste"], [L(30) + 0.3, "horreur"]]} qui="aurel" a={poser({...BR, brasD: [20, 14, 50, 0, 0]})} regard={[0, 0]} humeur="calme" vif={0.15} parties={VIF.souffle} /></>},
	{n: "30b", t: LG[30].fin - 0.55, lieu: VF, vue: gros([-9.7, 4.4, 34.7], 15, 9.4, {flou: 5, pas: 0.5, fov: 32, dy: 0.0}), sujet: [-9.7, 4.4, 34.7], rayon: 2.6, ecl: E_V({forcePerso: 1.8}),
		jeu: ({t}) => <>{Ciel(t, 0.7)}<Pj nom="Ka" tn={KC} t={t} p={COUPLE_K} lacet={20} expr="surpris" a={poser(SERRE)} humeur="tendu" vif={0.3} parties={VIF.souffle} />
			<Pj nom="Li" tn={LINA} t={t} p={COUPLE_L} lacet={20} expr="peur" a={poser({brasD: [60, 20, 40, 0, 0], brasG: [60, -20, 40, 0, 0]})} humeur="nerveux" vif={0.3} parties={VIF.souffle} /></>},
];
const PLANS: PlanDV[] = caler60([...PLANS_RAW].sort((a, b) => a.t - b.t));

// ---------------------------------------------------------------- scène
const idx = (t: number) => {let i = 0; for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j; return i;};
const Scene: React.FC<{t: number; repere?: boolean}> = ({t: tv, repere}) => {
	const pret = usePret4();
	const t = Math.min(tv, FIN_DV3 - 0.02), i = idx(t);
	const p = PLANS[i], fin = i + 1 < PLANS.length ? PLANS[i + 1].t : FIN_DV3, d = t - p.t, k = d / (fin - p.t);
	const Lx = lieuDe(p.lieu), O = Lx.O;
	const w = (q: V3) => V(q[0] + O[0], q[1] + O[1], q[2] + O[2]);
	const sv = p.suivi?.(t);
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
		<Eclairage4 amb="salle" {...Lx.ecl} {...e} cible={(sujet ?? cam).toArray() as V3} sujets={sujet ? [sujet] : []} rayon={p.rayon ?? 3} flou={vue.flou ?? 0} net={net} etal={{...(Lx.ecl.etal ?? {}), ...(e.etal ?? {})} as Eclairage4Props["etal"]} />
		{repere && sujet ? <mesh position={sujet} renderOrder={999}><sphereGeometry args={[0.72, 24, 16]} /><meshBasicMaterial color="#ff00ff" depthTest={false} toneMapped={false} /></mesh> : null}
		<group position={O}>
			<Lieu t={t} {...(p.lp?.(t) ?? {})} />
			{pret && p.jeu({t, d, k, dur: fin - p.t})}
		</group>
	</>);
};

// ---------------------------------------------------------------- sous-titres, voiles, compositions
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
const COUL: [RegExp, string][] = [[/Aurel|vent/i, "#7fe0cc"], [/Bête|cendres|feu|brûl|flamme|queue/i, "#ff7a4a"], [/gorge|écaille|épée/i, "#ffd93b"], [/Lina|sœur/i, "#ffb8d8"]];
const T_NOIR = LG[LG.length - 1].fin - 0.12;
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
		<AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: PLANS[pi].st ?? 1250}}>
			<div style={{transform: `scale(${s})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 104, lineHeight: 1, color: c, WebkitTextStroke: "16px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", textAlign: "center", maxWidth: 1000}}>{b.m}</div>
		</AbsoluteFill>
	);
};
const T_COUP = M(16, "garde");
const Voiles: React.FC<{t: number}> = ({t}) => {
	const fl = (t0: number, f = 0.55, dd = 0.3) => t >= t0 && t < t0 + dd ? f * (1 - (t - t0) / dd) : 0;
	const flash = fl(T_COUP, 0.6, 0.1) + fl(L(4) - 0.04, 0.35, 0.12) + fl(M(13, "queue") + 0.2, 0.2, 0.12);
	const noir = t >= T_NOIR ? 1 : 0;
	return <>{flash > 0 && <AbsoluteFill style={{backgroundColor: "#fff4d8", opacity: Math.min(1, flash)}} />}{noir > 0 && <AbsoluteFill style={{backgroundColor: "#000", opacity: Math.min(1, noir)}} />}</>;
};

// ---------------------------------------------------------------- repères écrits (clarté)
type Rep = {t0: number; t1: number; txt: string; c?: string; coin?: boolean; fs?: number};
const REPS: Rep[] = [
	{t0: 0.0, t1: M(0, "on") - 0.1, txt: "LA BÊTE DES CENDRES", c: "#ff7a4a", fs: 120},
	{t0: M(0, "on") - 0.02, t1: M(0, "Moi") - 0.1, txt: "TOUS LES 100 ANS", c: "#ffd8a0"},
	{t0: M(0, "Moi") - 0.02, t1: T_GRIS - 0.05, txt: "2ᵉ VIE", c: "#fff2c8", fs: 180},
	{t0: T_GRIS, t1: L(1) - 0.04, txt: "PREMIÈRE VIE", coin: true, c: "#e8d9a8"},
	{t0: M(0, "ma", 0, 1) - 0.03, t1: L(1) - 0.1, txt: "LINA", c: "#fff2c8", fs: 180},
	{t0: M(1, "la") - 0.05, t1: M(1, "avance") + 0.35, txt: "EN AVANCE", c: "#ffd8a0"},
	{t0: L(2), t1: M(2, "cloches"), txt: "MINUIT", c: "#ffd8a0"},
	{t0: L(3), t1: L(4) - 0.04, txt: "PREMIÈRE VIE", coin: true, c: "#e8d9a8"},
	{t0: M(11, "coûté") - 0.1, t1: LG[11].fin + 0.1, txt: "100 SOLDATS", c: "#ff7a4a"},
	{t0: M(11, "Dans") - 0.1, t1: LG[11].fin + 0.2, txt: "PREMIÈRE VIE", coin: true, c: "#e8d9a8"},
	{t0: L(12), t1: M(12, "Une") - 0.05, txt: "POINT FAIBLE", c: "#ffd93b", fs: 150},
	{t0: M(13, "Premier"), t1: M(13, "Premier") + 0.9, txt: "1", fs: 300},
	{t0: L(14), t1: L(14) + 0.9, txt: "2", fs: 300},
	{t0: M(15, "Troisième"), t1: M(15, "Troisième") + 0.9, txt: "3", fs: 300},
];
const Reperes: React.FC<{t: number}> = ({t}) => <>{REPS.filter((q) => t >= q.t0 && t < q.t1).map((r, i) => <Repere key={i} t={t} r={r} />)}</>;
const Repere: React.FC<{t: number; r: Rep}> = ({t, r}) => {
	const u = Math.min(1, (t - r.t0) / 0.15), sc = 1 + 0.1 * (1 - u), fs = r.fs ?? 150;
	const trait = {fontFamily: "Outfit", fontWeight: 900, color: r.c ?? "#ffffff", WebkitTextStroke: "16px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", lineHeight: 1} as const;
	if (r.coin) return <AbsoluteFill style={{alignItems: "flex-end", paddingTop: 70, paddingRight: 40}}><div style={{...trait, fontSize: 64, transform: `scale(${sc})`, transformOrigin: "top right"}}>{r.txt}</div></AbsoluteFill>;
	return <AbsoluteFill style={{alignItems: "center", paddingTop: 190}}><div style={{...trait, fontSize: fs, transform: `scale(${sc})`, textAlign: "center", maxWidth: 1000}}>{r.txt}</div></AbsoluteFill>;
};
const rendu = (t: number, repere = false) => (
	<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
		<Scene t={t} repere={repere} />
	</ThreeCanvas>
);
export const DeuxiemeVieP3Fluide: React.FC = () => {
	const f = useCurrentFrame(), {fps} = useVideoConfig(), t = f / fps;
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<Sequence durationInFrames={Math.round(DUREE_DV3 * 30)}>
				{rendu(t)}
				<Voiles t={t} />
				<Reperes t={t} /><SousTitres f={f} />
				<Audio src={staticFile(`ep/${SLUG}/voice.mp3`)} />
				{!(getInputProps() as {sansBruitages?: boolean}).sansBruitages && <Audio src={staticFile(`ep/${SLUG}/bruitages.mp3`)} />}
			</Sequence>
			<Sequence from={Math.round(DUREE_DV3 * 30)} durationInFrames={DUREE_CARTON_FIN}>
				<CartonFin fond={`ep/${SLUG}/fond-carton.jpg`} partie={4} titre="POURQUOI ELLE DEVAIT MOURIR" haut={130} />
			</Sequence>
		</AbsoluteFill>
	);
};
export const DUREE_TOTALE_DV3 = Math.round(DUREE_DV3 * 30) + DUREE_CARTON_FIN;
export const N_RELECTURE_DV3 = PLANS.length * 3;
export const PLANS_DV3 = PLANS.map((q) => ({n: q.n, t: q.t}));
const POS3 = [0.12, 0.5, 0.92];
export const RelectureDV3: React.FC<{pos?: number; liste?: [string, number][]; pas?: number; repere?: boolean; sansTexte?: boolean}> = ({pos, liste, pas, repere, sansTexte}) => {
	const f = useCurrentFrame(), N = PLANS.length;
	let i = f % N, u = pos ?? POS3[Math.floor(f / N) % 3];
	if (liste) {const e = liste[Math.min(f, liste.length - 1)]; i = Math.max(0, PLANS.findIndex((q) => q.n === e[0])); u = e[1];}
	let t = 0;
	if (pas) {t = Math.min(f * pas, FIN_DV3 - 0.02); i = idx(t); u = (t - PLANS[i].t) / ((i + 1 < N ? PLANS[i + 1].t : FIN_DV3) - PLANS[i].t);}
	else {const a = PLANS[i].t, b = i + 1 < N ? PLANS[i + 1].t : FIN_DV3; t = a + (b - a) * u;}
	if (repere) return <AbsoluteFill style={{backgroundColor: "#000"}}>{rendu(t, true)}</AbsoluteFill>;
	if (sansTexte) return <AbsoluteFill style={{backgroundColor: "#000"}}>{rendu(t)}<Voiles t={t} /></AbsoluteFill>;
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			{rendu(t)}
			<Voiles t={t} />
			<Reperes t={t} /><SousTitres f={Math.round(t * 30)} />
			<div style={{position: "absolute", top: 40, left: 40, fontSize: 90, fontFamily: "Outfit", fontWeight: 900, color: "#fff", WebkitTextStroke: "8px #000", paintOrder: "stroke fill"}}>{PLANS[i].n}<span style={{fontSize: 50}}> {Math.round(u * 100)}%</span></div>
		</AbsoluteFill>
	);
};
void [mix, tremble, cles, marcheFiere, DV, DV2, mineur];

/** Extrait à 120 i/s (t = image / fps + début) : démonstration du kit 60 i/s + flou. */
export const Extrait120: React.FC<{debut?: number}> = ({debut = 0}) => {
	const f = useCurrentFrame(), {fps} = useVideoConfig(), t = debut + f / fps;
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			{rendu(t)}
			<Voiles t={t} />
			<Reperes t={t} />
			<SousTitresAC mots={MOTS as never} lignes={lignesVoix as never} st={(q) => PLANS[idx(q)].st ?? 1250} motsCles={["Bête", "deuxième vie", /écaill/, /braise/]} tFin={T_NOIR} f={t * fps} />
		</AbsoluteFill>
	);
};
