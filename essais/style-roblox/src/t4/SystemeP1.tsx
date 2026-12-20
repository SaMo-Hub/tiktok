// « Le Système » partie 1 « Erreur » (a37, Anime Cube, 20/12/2026). Même structure que « Le cadeau vide » partie 1 (CadeauVideP1.tsx) :
// un plan = {n, t, lieu, vue (repère LOCAL du lieu), jeu}, une seule horloge (la voix : lignes.json / mots.json de a37), Eclairage4, Anim4, visages animés.
// Cinq lieux (LIEUX_SYS : cour, couloir, cantine, chambre, salle blanche), troupe TroupeSysteme, écrans EcranTete, fenêtres du Système en 2D (ObjetsSys1).
// Relecture : RelectureSys1 (3 instants par plan, `liste`, `pas`, `sansTexte`).
import React from "react";
import {AbsoluteFill, Audio, Sequence, getInputProps, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Angles4, Perso4, Perso4Props, repereMain4, usePret4} from "./Perso4";
import {Vif, propsVif} from "./PersoVif4";
import {Partie, VIF, ajouter, mix, rireVif, ressortT, sautille, marcheFiere, tremble} from "./Anim4";
import {Cam4, V, V3, Vue4, cibleVue} from "./Decor4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {pose, poser} from "./Poses4";
import {GARDE4_A} from "./Troupe4";
import {figurant} from "./Troupe4";
import {Plan as _P, choc, gros, k01, lis, mx, vif} from "./FlammeBlanche";
import {CartonFin, DUREE_CARTON_FIN} from "./CartonFin";
import {Pigeon} from "../../../../bibliotheque/three/objets/Oiseaux";
import {Point} from "./Archi4";
import {Etincelles} from "../../../../bibliotheque/three/effets/Etincelles";
import {OndeSon} from "../../../../bibliotheque/three/effets/OndeSon";
import {Baguette} from "../../../../bibliotheque/three/objets/ObjetsFete";
import {CharretteSys, LIEUX_SYS} from "./LieuxSysteme";
import {EcranTete, EtatEcran, Tartine, posEcran, DeuxDoigts, EpeeEntrainement} from "./AccessoiresSysteme";
import {BAO, NOA, SERAPHIN, TenueSys, correcteur, eleveSys} from "./TroupeSysteme";
import {Assiette, Baguettes, InsertLame, Fen, Fenetres, Flash, GlitchPlein, LignesCyan, Miettes, Mouche, PlateauVol} from "./ObjetsSys1";
import mots from "../../episodes/a37-systeme-p1/mots.json";
import bouches from "../../episodes/a37-systeme-p1/bouche.json";
import lignesVoix from "../../episodes/a37-systeme-p1/lignes.json";

void (null as unknown as _P);
const SLUG = "a37-systeme-p1";
const h = React.createElement;
// ---------------------------------------------------------------- horloge : la voix de a37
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
export const FIN_SYS1 = LG[LG.length - 1].fin + 0.12;
export const DUREE_SYS1 = Math.round(FIN_SYS1 * 30) / 30;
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
type Ec = [string, string, EtatEcran];
type PjP = {nom: string; tn: TenueSys; t: number; p: V3; lacet?: number; expr?: Ex; a?: Angles4; qui?: string; parle?: number; regard?: [number, number]; humeur?: Vif["humeur"]; vif?: number;
	parties?: readonly Partie[]; ampl?: number; ec?: Ec | null; es?: number; edy?: number; eg?: number; eo?: number; incline?: [number, number]; doigts?: boolean};
const specProps = (s: PjP): Perso4Props & Vif => {
	const {tn, qui, t, p, lacet = 0, ampl = 0.35, humeur = "calme", vif: v = 0.9, parties = VIF.debout, ec: _e, es: _s, edy: _d, eg: _g, eo: _o, doigts: _f, parle, ...r} = s;
	return {...tn, ...r, t, pos: p, lacet, ampl, parle: parle ?? (qui ? en(qui, t) : 0), humeur, vif: v, parties} as Perso4Props & Vif;
};
const Pj: React.FC<PjP> = (s) => {
	const pv = propsVif(specProps(s));
	return <>
		<Perso4 {...pv} />
		{s.doigts && <group matrixAutoUpdate={false} matrix={repereMain4(pv, 1)}><DeuxDoigts peau="#fcdfd0" ecart={0.34} /></group>}
		{s.ec && <EcranTete p={posEcran(s.p, s.tn.taille ?? 1, 0.95 + (s.edy ?? 0))} l1={s.ec[0]} l2={s.ec[1]} etat={s.ec[2]} t={s.t} s={s.es ?? 1} glitch={s.eg} opacite={s.eo ?? 1} />}
	</>;
};
const handOf = (pv: Perso4Props, cote: 1 | -1): V3 => {const m = new THREE.Vector3().setFromMatrixPosition(repereMain4(pv, cote)); return [m.x, m.y, m.z];};
const mainDe = (s: PjP, cote: 1 | -1): V3 => handOf(propsVif(specProps(s)), cote);
/** Point (repère local `v` de la main) dans le monde pour l'acteur `s` (vif coupé : même position que le rendu image fixe). */
const pointMain = (s: PjP, cote: 1 | -1, v: V3): V3 => {
	const pv = propsVif(specProps(s)), r = new THREE.Vector3(...v).applyMatrix4(repereMain4(pv, cote));
	return [r.x, r.y, r.z];
};
const tete = (p: V3, taille = 1, dy = 0): V3 => [p[0], p[1] + 4.7 * taille + dy, p[2]];
const BR: Angles4 = {brasD: [8, 8, 20, 0, 0], brasG: [8, 8, 20, 0, 0]};
const ASSIS = (t: number, o: Angles4 = {}): Angles4 => ({...pose("assis", t), ...o});
const REPOS_A: Angles4 = {brasD: [3, 3, 8, 0, 4], brasG: [3, 3, 8, 0, 4], cou: [2, 0, 0]};

// ---------------------------------------------------------------- troupe, écrans
const NOA_EC: Ec = ["ERREUR", "", "rouge"], BAO_EC: Ec = ["SOIGNEUR", "NIV. 6", "bleu"], SER_EC: Ec = ["ÉPÉISTE · RANG S", "NIV. 99", "or"];
const ELV = Array.from({length: 24}, (_, i) => eleveSys(i));
const CLS: [string, string][] = [["MAGE", "NIV. 21"], ["ARCHÈRE", "NIV. 17"], ["GUERRIER", "NIV. 32"], ["SOIGNEUSE", "NIV. 12"], ["VOLEUR", "NIV. 9"], ["INVOCATEUR", "NIV. 26"], ["ALCHIMISTE", "NIV. 15"], ["MAGE", "NIV. 35"]];
const BOULANGER = figurant(911, {maison: "village", genre: "garcon"}), BOULANGERE = figurant(910, {maison: "village", genre: "fille"});
type Mode = "calme" | "leve" | "rire" | "fige" | "incline" | "regarde";
type Eleve = {x: number; z: number; lacet: number; i?: number; mode?: Mode; ec?: boolean | Ec; es?: number; a?: Angles4; expr?: Ex; y?: number; t0?: number; vif?: number; edy?: number};
/** Élèves placés à la main (foule, rangées, passants). `ec` vrai = écran bleu de classe tiré de l'indice ; `es` = échelle des écrans (0,7 : foule proche). */
const Eleves: React.FC<{t: number; l: Eleve[]; g?: number}> = ({t, l, g = 0}) => (
	<>{l.map((e, k) => {
		const i = (e.i ?? k) + g, mode = e.mode ?? "calme";
		const a = e.a ?? (mode === "rire" ? ajouter(rireVif(t, i * 1.9), sautille(t, i, 0.6), ["jambeD", "jambeG", "racine"])
			: mode === "leve" ? ajouter({...BR, cou: [-28, 0, 0]}, sautille(t, i, 0.15), ["jambeD", "jambeG"])
			: mode === "incline" ? ajouter({...BR, taille: [30, 0, 0], cou: [18, 0, 0]}, sautille(t, i, 0.1), ["jambeD", "jambeG"])
			: mode === "fige" ? BR : ajouter(BR, sautille(t, i, 0.3), ["jambeD", "jambeG"]));
		const ec: Ec | null = e.ec ? (Array.isArray(e.ec) ? e.ec : [CLS[i % CLS.length][0], CLS[i % CLS.length][1], "bleu"]) : null;
		return <Pj key={k} nom={"E" + g + "_" + k} tn={ELV[i % ELV.length]} t={t + i * 0.7} p={[e.x, e.y ?? 0, e.z]} lacet={e.lacet} expr={e.expr ?? (mode === "rire" ? "rire" : mode === "leve" ? "surpris" : "neutre")}
			a={a} humeur={mode === "fige" ? "tendu" : "calme"} vif={e.vif ?? (mode === "fige" ? 0.3 : 0.9)} ec={ec} es={e.es ?? 0.7} edy={e.edy} />;
	})}</>
);
const faceA = (x: number, z: number, cx: number, cz: number) => (Math.atan2(cx - x, cz - z) * 180) / Math.PI;

// ---------------------------------------------------------------- lumières et temps clés
type Ecl = Partial<Eclairage4Props>;
const T_FEN1 = M(12, "ouverte") - 0.12;
const T_NOA3 = L(3), T_99 = M(7, "quatre-vingt-dix-neuf") - 0.05, T_MOI = M(7, "moi") - 0.12;
const T_BAO_VOL = M(15, "Bao") + 0.1, T_ECHEC = L(16);
const T_BITE = M(23, "mordu") - 0.1, T_SOULEVE = M(26, "soulevais") - 0.2, T_AVEC = M(26, "Avec");
const T_MOUCHE = M(27, "baguettes") - 0.1, T_PLAT = M(29, "renversé") + 0.1;
const T_URG = L(32), T_JUMP = L(32) + 1.45, T_CONTACT = M(32, "doigts") + 0.55, T_CHOC = L(34) + 0.13;
const T_CHIF = L(38) + 0.02, T_CALC = M(38, "calcul") - 0.05, T_IMP = M(38, "impossible"), T_ANO = M(38, "Anomalie") - 0.02, T_INDICE = T_ANO - 0.55;
const T_YEUX = M(39, "ouvert"), T_LACHE = M(40, "lâché") - 0.05, T_ERR2 = M(42, "j'ai") + 0.05, T_OR2 = LG[42].fin - 0.3;
const T_FIN = LG[LG.length - 1].fin + 0.12;

/** Solveur du contact (32-35) : Séraphin lève et abaisse l'épée, Noa se tient devant lui, l'index et le majeur de sa main droite au milieu de la lame.
 *  On cherche (hauteur de bras, angle de lame) pour que le milieu de la lame arrive à la hauteur des doigts, puis on place Séraphin pour que les deux points coïncident. */
const NOA_C: V3 = [2.85, 0, 1.5];
/** Noa attrape la lame de la main GAUCHE (sa gauche fait face à la droite de Séraphin : les deux mains sont sur la même ligne) ; la tartine reste dans la droite.
 *  Les deux doigts sont dessinés dans le repère de la main (`doigts` de Pj) : ils suivent la main exactement. */
const noaTenueContact = (mordue = 2): TenueSys => ({...NOA, objetD: h(Tartine, {cadre: "main", mordue})});
const NOA_A_CONTACT: Angles4 = {brasG: [152, 4, 8, 0, 0], brasD: [22, 16, 66, 0, 0], jambeD: [-6, 12, 0, 4], jambeG: [6, 10, 0, 4], cou: [-2, 0, 0], taille: [3, 0, 0]};
const noaContact = (t: number, o: Partial<PjP> = {}): PjP => ({nom: "No", tn: noaTenueContact(2), t, p: NOA_C, lacet: 90, a: NOA_A_CONTACT, expr: "neutre", humeur: "calme", vif: 0, parties: VIF.haut, ec: NOA_EC, edy: 0, doigts: true, ...o});
const FPT: V3 = [0, -0.55, 0.18];
const LONG = 1.3;
const NOA_MAT = repereMain4(propsVif(specProps(noaContact(0))), 1);
const CF = new THREE.Vector3(...FPT).applyMatrix4(NOA_MAT);
const CONTACT = {F: [CF.x, CF.y, CF.z] as V3, pos: [6.0, 0, 1.5] as V3, lev: 160, cou: 20};
const HX = new THREE.Vector3(1, 0, 0).transformDirection(NOA_MAT);
const SER_C = CONTACT.pos;
const SER_LEVE: Angles4 = {brasD: [166, 6, 30, 0, 0], brasG: [166, 6, 30, 0, 0], taille: [-6, 0, 0], cou: [-8, 0, 0]};
const SER_CONT: Angles4 = {brasD: [CONTACT.lev, 4, CONTACT.cou, 0, 0], brasG: [CONTACT.lev, 4, CONTACT.cou, 0, 0], taille: [6, 0, 0], cou: [-2, 0, 0]};
/** Séraphin dans l'épisode de la lame (l'épée est dessinée à part, `lameLibre`, pour passer toujours par les doigts de Noa) : `u` 0 = bras levés, 1 = au contact. */
const serEpee = (t: number, u: number, o: Partial<PjP> = {}): PjP => ({nom: "Se", tn: SERAPHIN, t, p: SER_C, lacet: -90, a: mix(SER_LEVE, SER_CONT, u), expr: "colere", qui: "seraphin", humeur: "tendu", vif: 0, parties: VIF.haut, ec: SER_EC, ...o});
/** Épée : sa garde est dans la main droite de Séraphin ; elle pointe vers les doigts de Noa à mesure que `u` va de 0 (lame vers le haut) à 1 (lame qui passe entre les deux doigts). */
const lameLibre = (spec: PjP, u: number) => {
	const H = new THREE.Vector3().setFromMatrixPosition(repereMain4(propsVif(specProps(spec)), -1));
	const d1 = new THREE.Vector3(...CONTACT.F).sub(H).normalize(), d0 = new THREE.Vector3(-0.35, 1, 0.1).normalize();
	const d = d0.clone().lerp(d1, u).normalize();
	const zt = HX.clone().sub(d.clone().multiplyScalar(HX.dot(d))).normalize(), xt = new THREE.Vector3().crossVectors(d, zt);
	const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(xt, d, zt));
	return {pos: H.clone().addScaledVector(d, 0.5 * LONG), q};
};
const SerEpee: React.FC<{t: number; u: number; o?: Partial<PjP>; libre?: boolean; trem?: number}> = ({t, u, o = {}, libre = false, trem = 0}) => {
	const spec = serEpee(t, u, o), L2 = lameLibre(spec, u);
	if (trem) {L2.pos.y += trem * 0.05 * S3(t * 83); L2.q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), trem * 0.03 * S3(t * 71)));}
	return <><Pj {...spec} />{!libre && <group position={L2.pos} quaternion={L2.q}><EpeeEntrainement cadre="lame" long={LONG} lueur={0.5 * (1 - u) + 0.12} /></group>}</>;
};

type Vue = {de: V3; vers: V3; a?: V3; aVers?: V3; fov?: number; flou?: number; penche?: number};
type Lieu = keyof typeof LIEUX_SYS;
type PlanS = {n: string; t: number; lieu: Lieu; vue: Vue; sujet?: V3 | null; rayon?: number; ecl?: Ecl | ((t: number) => Ecl); chocs?: number[]; st?: number; lp?: (t: number) => Record<string, unknown>;
	suivi?: (t: number) => {de: V3; vers: V3; fov?: number; flou?: number}; sujetF?: (t: number) => V3; kf?: (k: number) => number; jeu: (c: {t: number; d: number; k: number; dur: number}) => React.ReactNode};

const ECL_COUR: Ecl = {forcePerso: 1.25}, ECL_PROCHE: Ecl = {forcePerso: 1.7};
const GP = (c: V3, az: number, d = 10, o: Parameters<typeof gros>[3] = {}) => gros(c, az, d, {fov: 32, flou: 5, pas: 1.0, ...o});

// ---------------------------------------------------------------- gestes réutilisés
const CROISES = (t: number): Angles4 => ({...pose("brasCroises", t), cou: [0, 0, 0]});
const ACCROUPI = (t: number, o: Angles4 = {}): Angles4 => ({jambeD: [-72, 118, -22, 4], jambeG: [-72, 118, -22, 4], taille: [14, 0, 0], cou: [-10, 0, 0], brasD: [30, 10, 50, 0, 0], brasG: [30, 10, 50, 0, 0], ...o, racine: [0, 0, 0] as [number, number, number]});
const bouchee = (t: number, t0: number): number => {const u = t - t0; return u < 0 ? 0 : u < 0.5 ? S3((u / 0.5) * Math.PI) : 0;};
/** Bras qui porte une tartine à la bouche à chaque `bouchees[i]` (lever → bouche → retour). */
const mangerBras = (t: number, ts: number[], base: [number, number, number, number, number] = [30, 12, 60, 0, 0], haut: [number, number, number, number, number] = [118, 14, 124, 0, 0]): [number, number, number, number, number] => {
	const k = Math.max(0, ...ts.map((q) => bouchee(t, q)));
	return base.map((v, i) => v + (haut[i] - v) * k) as [number, number, number, number, number];
};
const POS_ASSIETTE: V3 = [-0.3, 2.42, 1.5];
const NOA_S: V3 = [-1.9, 0, 1.5], BAO_S: V3 = [1.9, 0, 1.5];
const noaAssis = (t: number, o: Partial<PjP> = {}): PjP => ({nom: "No", tn: NOA, t, p: NOA_S, lacet: 90, expr: "neutre", a: ASSIS(t), humeur: "calme", vif: 0.5, parties: VIF.assis, ec: NOA_EC, edy: -1.4, ...o});
const baoAssis = (t: number, o: Partial<PjP> = {}): PjP => ({nom: "Ba", tn: BAO, t, p: BAO_S, lacet: -90, expr: "sourire", a: ASSIS(t), humeur: "calme", vif: 0.5, parties: VIF.assis, ec: BAO_EC, edy: -1.4, qui: "bao", ...o});
const noaPose = (t: number, o: Partial<PjP> = {}): PjP => ({nom: "No", tn: NOA, t, p: [0, 0, 6], lacet: 0, expr: "neutre", a: REPOS_A, humeur: "calme", vif: 0.9, ec: NOA_EC, ...o});
const serPose = (t: number, o: Partial<PjP> = {}): PjP => ({nom: "Se", tn: SERAPHIN, t, p: [0, 0, 8], lacet: 0, expr: "mepris", a: REPOS_A, humeur: "fier", vif: 0.9, ec: SER_EC, ...o});

// ---------------------------------------------------------------- fenêtres du Système (2D)
const FENS: Fen[] = [
	{t0: T_FEN1, t1: LG[13].fin + 0.15, etat: "quete", titre: "QUÊTE DU JOUR", corps: ["MANGE TROIS TARTINES"], corpsT: [M(13, "mange") - 0.15], recomp: "RÉCOMPENSE : FORCE +1", recompT: M(13, "Récompense") - 0.1, top: 150},
	{t0: L(16) - 0.05, t1: LG[16].fin + 0.55, etat: "echouee", titre: "QUÊTE ÉCHOUÉE", corps: ["TARTINES MANGÉES : 2 / 3"], top: 150},
	{t0: L(19) - 0.05, t1: LG[19].fin + 0.2, etat: "reussie", titre: "QUÊTE RÉUSSIE", corps: ["3 TARTINES MANGÉES"], gain: "+ 1 FORCE", gainT: M(19, "Force") - L(19) + 0.0, top: 290},
	{t0: L(22) - 0.05, t1: LG[22].fin + 0.15, etat: "quete", titre: "QUÊTE DU JOUR", corps: ["DIS BONJOUR", "À DIX PIGEONS"], recomp: "RÉCOMPENSE : AGILITÉ +3", top: 120},
	{t0: L(24) - 0.05, t1: LG[24].fin + 0.12, etat: "quete", titre: "QUÊTE DU JOUR", corps: ["DORS NEUF HEURES"], recomp: "RÉCOMPENSE : ENDURANCE +5", top: 150},
	{t0: L(32) - 0.05, t1: LG[32].fin + 0.12, etat: "urgente", titre: "QUÊTE URGENTE", corps: ["ARRÊTE LA LAME", "AVEC DEUX DOIGTS"], top: 120},
];
// la fenêtre de 12b : vue de dos (miroir, translucide) pendant « Rien que pour moi »
const FENS_AFF = (t: number): Fen[] => FENS.map((f, i) => i === 0 && t >= M(12, "Rien") - 0.02 && t < L(13) - 0.02 ? {...f, miroir: true, top: 300} : f);

// ================================================================ plans
const N0: V3 = [0, 0, 6];
const FOULE0: [number, number][] = [[-4.5, 3.5], [-3.4, 8.4], [-6.6, 6.0], [3.9, 3.2], [4.4, 8.2], [6.9, 5.4], [0.9, -0.9], [-2.1, 0.1], [2.7, -0.3]];
const RING: Eleve[] = Array.from({length: 26}, (_, i) => {const a = i * 2.399963, r = 4.4 + (i % 5) * 1.8 + i * 0.1, x = N0[0] + Math.cos(a) * r, z = N0[2] + Math.sin(a) * r * 0.85; return {x, z, lacet: faceA(x, z, 0, 6) + (i % 3) * 20 - 20, ec: true, es: 0.95};});
const mxA = (a: number[], b: number[], k: number): number[] => a.map((v, i) => v + (b[i] - v) * k);
const BAG = h("group", {position: [0, -0.9, 0.18], rotation: [0, 0, -Math.PI / 2]}, h(Baguette, {taille: 0.5}));
const MARCHE = (t: number, v = 1): Angles4 => pose("marcher", t, {vitesse: v});
const LIGNE_COULOIR = (t: number, k: number) => ({x: 0, k, t});
void LIGNE_COULOIR;

const PLANS_RAW: PlanS[] = [
	// ======================================== accroche : un écran au-dessus de chaque tête, le sien dit ERREUR (lignes 0-4)
	{n: "0a", t: 0, lieu: "sysCour", lp: () => ({ecranGeant: false}), vue: {de: [0.6, 9.2, 19.5], vers: [0, 7.0, 6], a: [0.1, 5.3, 15.0], aVers: [0, 4.9, 6], fov: 44, flou: 2}, sujet: [0, 4.7, 6], rayon: 4, ecl: ECL_COUR, st: 1330,
		jeu: ({t}) => {const f = 1 + 0.32 * lis(k01(t, 0.4, 2.2));
			return <><Pj {...noaPose(t, {es: 1.7})} /><Eleves t={t} g={0} l={FOULE0.map(([x, z], i) => ({x: N0[0] + (x - N0[0]) * f, z: N0[2] + (z - N0[2]) * f, lacet: faceA(x, z, 0, 6) + (i % 2 ? 30 : -30), ec: true}))} /></>;}},
	{n: "1a", t: M(1, "Ton"), lieu: "sysCour", vue: {de: [7.0, 6.6, 1.0], vers: [17.9, 6.2, 6], a: [8.6, 6.4, 2.6], aVers: [17.9, 6.1, 6], fov: 46, flou: 1}, sujet: [17.9, 4.7, 6], rayon: 3, ecl: ECL_PROCHE,
		jeu: ({t}) => <Pj nom="Bk" tn={{...BOULANGERE, extraMainD: BAG}} t={t} p={[17.9, 0, 6]} lacet={-90} expr="sourire" a={{brasD: [58, 44, 40, 0, 0], brasG: [8, 8, 20, 0, 0]}} ec={["BOULANGÈRE", "NIV. 12", "bleu"]} edy={2.3} />},
	{n: "1b", t: M(1, "Ta"), lieu: "sysCour", vue: {de: [-0.5, 5.0, 13.0], vers: [-3, 5.0, 27], a: [-1.8, 5.0, 16.4], aVers: [-3, 4.9, 27], fov: 44, flou: 1}, sujet: [-3, 4.7, 27], rayon: 3, ecl: ECL_PROCHE,
		jeu: ({t}) => <Pj nom="Ch" tn={GARDE4_A} t={t} p={[-3, 0, 27]} lacet={180} expr="neutre" a={BR} ec={["CHEVALIER", "NIV. 40", "bleu"]} />},
	{n: "1c", t: M(1, "Ton", 0, 1), lieu: "sysCour", lp: () => ({pigeons: 0}), vue: {de: [-4.6, 1.9, 18.6], vers: [-7, 1.6, 12.5], a: [-5.6, 1.9, 16.6], aVers: [-7, 1.6, 12.5], fov: 48, flou: 2}, sujet: [-7, 1.4, 12.5], rayon: 2, ecl: ECL_PROCHE,
		jeu: ({t}) => <><Pigeon p={[-7, 0, 12.5]} ry={rad(160)} s={1.3} t={t} marche={0} /><Pigeon p={[-9.2, 0, 11]} ry={rad(40)} s={1.2} t={t} marche={1} graine={2} /><Pigeon p={[-5, 0, 10.6]} ry={rad(250)} s={1.2} t={t} marche={0} graine={5} />
			<EcranTete p={[-7, 2.55, 12.5]} l1="PIGEON" l2="NIV. 1" etat="bleu" t={t} s={0.6} /></>},
	{n: "2a", t: L(2), lieu: "sysCour", lp: () => ({ecranGeant: false}), vue: {de: [0.8, 1.3, 13.5], vers: [0, 6.0, 6], a: [0.2, 3.6, 12.8], aVers: [0, 6.6, 6], fov: 46, flou: 1}, sujet: [0, 5.0, 6], rayon: 3, ecl: ECL_COUR,
		jeu: ({t}) => <><Pj {...noaPose(t, {lacet: 180, es: 1.4})} /><Eleves t={t} l={[{x: -5, z: 3, lacet: 150, ec: true}, {x: 5.5, z: 4, lacet: 200, ec: true}]} /></>},
	{n: "3a", t: L(3), lieu: "sysCour", lp: () => ({ecranGeant: false}), vue: {de: [0, 6.4, 12.8], vers: [0, 6.2, 6], a: [0, 6.3, 9.6], aVers: [0, 6.3, 6], fov: 30, flou: 0}, sujet: [0, 6.2, 6], rayon: 3, ecl: ECL_COUR,
		jeu: ({t}) => <Pj {...noaPose(t, {lacet: 180, es: 1.35, eg: 1.5})} />},
	{n: "4a", t: L(4), lieu: "sysCour", lp: () => ({ecranGeant: false}), vue: GP([0, 4.6, 6], 0, 10.6, {fov: 34, dy: -0.2, tourne: 6}), sujet: [0, 4.5, 6], rayon: 3.2, ecl: ECL_PROCHE,
		jeu: ({t}) => {const sh = Math.max(0, S3((t - M(4, "ans")) * 3.2)) * (t > M(4, "ans") - 0.2 && t < M(4, "ans") + 0.9 ? 1 : 0);
			return <><Pj {...noaPose(t, {a: {brasD: [10 + 8 * sh, 16, 30, 0, 0], brasG: [10 + 8 * sh, 16, 30, 0, 0], cou: [-3 * sh, 0, 4 * sh], epaules: [0, 0.14 * sh, 0]}, humeur: "las", vif: 0.6})} />
				<Eleves t={t} l={[{x: -6, z: -3, lacet: 150, ec: true}, {x: 5.5, z: -4.5, lacet: 200, ec: true}, {x: 1.5, z: -9, lacet: 180, ec: true}]} /></>;}},
	{n: "4b", t: M(4, "Le"), lieu: "sysCour", vue: {de: [0.5, 24, 16], vers: [0, 0, 6], a: [0.3, 27, 11.5], aVers: [0, 0, 6], fov: 50, flou: 0}, sujet: null, ecl: ECL_COUR,
		jeu: ({t}) => <><Pj {...noaPose(t, {lacet: 0, es: 1.6})} /><Eleves t={t} g={3} l={RING} /></>},

	// ======================================== le rejet et l'enjeu (lignes 5-9)
	{n: "5a", t: L(5), lieu: "sysCouloir", vue: {de: [0.3, 4.6, 22], vers: [0, 4.2, 6], a: [0.3, 4.6, 28], aVers: [0, 4.2, 10], fov: 48, flou: 1}, sujet: [0, 4.4, 8], rayon: 4, ecl: {forcePerso: 1.3},
		jeu: ({t}) => {const z = 3 + 3.2 * (t - L(5)), k = lis(k01(t, L(5) + 0.3, L(5) + 2.2));
			const E: Eleve[] = ([[-1.2, -3.0, 6, 90], [1.0, 3.0, 8.5, -90], [-0.5, -3.0, 10.5, 90], [1.4, 3.0, 12.5, -90], [-1.6, -3.0, 14.5, 90], [0.8, 3.0, 17, -90]] as number[][]).map(([x0, x1, zz, lac], i) => (
				{x: mx(x0, x1, k), z: zz, lacet: i === 2 || i === 5 ? 180 - 180 * k : lac * k + (1 - k) * 180, mode: "calme" as Mode, ec: true}));
			return <><Pj {...noaPose(t, {p: [0.2, 0, z], a: MARCHE(t, 0.9), parties: VIF.marche, vif: 0.3, expr: "neutre"})} /><Eleves t={t} l={E} g={1} /></>;}},
	{n: "6a", t: L(6), lieu: "sysCouloir", vue: GP([0, 5.0, 8], 0, 10, {fov: 32, dy: -0.1}), sujet: [0, 5.0, 8], rayon: 3, ecl: ECL_PROCHE,
		jeu: ({t}) => <Pj {...serPose(t, {qui: "seraphin", a: {brasD: [14, 78, 24, 0, 0], brasG: [6, 6, 14], cou: [-2, -10, 0]}, humeur: "fier"})} />},
	{n: "6b", t: L(6, 0.8), lieu: "sysCouloir", vue: GP([0.5, 4.5, 9.3], 0, 11, {fov: 38, dy: 0, pas: 0.8}), sujet: [0.5, 4.6, 9.3], rayon: 3.6, ecl: ECL_PROCHE,
		jeu: ({t}) => <Eleves t={t} g={5} l={[{x: -1.5, z: 9.2, lacet: 10, mode: "rire", ec: true}, {x: 0.9, z: 10.2, lacet: -8, mode: "rire", ec: true}, {x: 2.4, z: 8.6, lacet: -20, mode: "rire", ec: true}]} />},
	{n: "7a", t: L(7), lieu: "sysCouloir", vue: {de: [0.9, 1.1, 19.5], vers: [0, 4.8, 8], a: [-0.6, 1.5, 17], aVers: [0, 4.9, 8], fov: 54, flou: 0}, sujet: [0, 4.9, 8], rayon: 3, ecl: {forcePerso: 1.5},
		jeu: ({t}) => <Pj {...serPose(t, {p: [0, 0, 5.4 + 2.2 * (t - L(7))], a: poser(marcheFiere(t, {vitesse: 1.0})), parties: VIF.marche, vif: 0.3})} />},
	{n: "7b", t: M(7, "Épéiste") - 0.03, lieu: "sysCouloir", vue: {de: [0.3, 5.6, 17.5], vers: [0, 5.4, 8], a: [0.1, 5.5, 15.0], aVers: [0, 5.4, 8], fov: 38, flou: 0}, sujet: [0, 5.2, 8], rayon: 3, ecl: {forcePerso: 1.4},
		jeu: ({t}) => {const u = t - T_99, es = u < 0 ? 1 : 1 + 0.38 * Math.exp(-u * 8) * Math.cos(u * 18);
			return <Pj {...serPose(t, {ec: ["ÉPÉISTE · RANG S", t < T_99 ? "NIV. --" : "NIV. 99", "or"], es, a: {brasD: [6, 8, 20], brasG: [6, 8, 20]}})} />;}},
	{n: "7c", t: M(7, "Le"), lieu: "sysCouloir", vue: {de: [1.0, 4.6, 24], vers: [0, 4.7, 8], a: [1.0, 4.8, 29], aVers: [0, 4.7, 10], fov: 48, flou: 0}, sujet: [0, 4.9, 8], rayon: 4, ecl: {forcePerso: 1.4},
		jeu: ({t}) => {const z = 6.0 + 3.4 * (t - M(7, "Le")), k = lis(k01(t, M(7, "Le") + 0.1, M(7, "Le") + 0.8));
			return <><Pj {...serPose(t, {p: [0, 0, z], a: poser(marcheFiere(t, {vitesse: 1.0})), parties: VIF.marche, vif: 0.3, expr: "mepris"})} />
				<Eleves t={t} g={7} l={([{x: -2.4, z: 9, lacet: 90, mode: "incline", ec: true}, {x: 2.5, z: 10.5, lacet: -90, mode: "incline", ec: true}, {x: -2.6, z: 13, lacet: 90, mode: "incline", ec: true}, {x: 2.4, z: 15, lacet: -90, mode: "incline", ec: true}] as Eleve[]).map((e) => ({...e, x: mx(e.x * 0.5, e.x, k)}))} /></>;}},
	{n: "7d", t: M(7, "Son"), lieu: "sysCouloir", vue: {de: [3.9, 4.8, 21], vers: [-1, 4.3, 9.5], a: [3.7, 4.8, 19.5], aVers: [-1.5, 4.3, 10.2], fov: 44, flou: 0}, sujet: [-1.2, 4.6, 9.5], rayon: 3.5, ecl: {forcePerso: 1.5}, chocs: [T_MOI],
		jeu: ({t}) => {const n = ressortT(t - T_MOI, 3.2, 0.45), sx = 0.55 - 0.8 * lis(k01(t, T_MOI - 0.4, T_MOI));
			return <><Pj {...serPose(t, {p: [sx, 0, 9.5 + 4.2 * (t - T_MOI)], a: ajouter(poser(marcheFiere(t, {vitesse: 1.1})), {taille: [0, 0, -8 * lis(k01(t, T_MOI - 0.3, T_MOI))]}), parties: VIF.marche, vif: 0.3, expr: "mepris", ec: SER_EC})} />
				<Pj {...noaPose(t, {p: [-1.4 - 1.55 * n, 0, 9.5], lacet: 70 * n, expr: n > 0.1 ? "douleur" : "neutre", a: {...REPOS_A, racine: [0, 0, 14 * n]}})} /></>;}},
	{n: "8a", t: L(8), lieu: "sysCour", lp: () => ({ecranTexte: "EXAMEN|DANS 7 JOURS"}), vue: {de: [0.5, 2.4, 20], vers: [0, 11.8, -27], a: [0.2, 3.6, 18.4], aVers: [0, 12.2, -27], fov: 42, flou: 0}, sujet: [0, 4.6, 8], rayon: 6, ecl: ECL_COUR,
		jeu: ({t}) => <Eleves t={t} g={9} l={[{x: -4.2, z: 9, lacet: 180, mode: "leve"}, {x: 4.4, z: 10, lacet: 185, mode: "leve"}, {x: -6.5, z: 5, lacet: 172, mode: "leve"}, {x: 7.2, z: 6, lacet: 188, mode: "leve"}, {x: -3.2, z: 3, lacet: 180, mode: "leve"}, {x: 3.6, z: 2.5, lacet: 176, mode: "leve"}, {x: 9.5, z: 9.5, lacet: 180, mode: "leve"}]} />},
	{n: "8b", t: M(8, "Sous"), lieu: "sysCour", lp: () => ({ecranGeant: false}), vue: GP([2, 4.6, 9], 0, 10, {fov: 34, dy: 0, pas: 0.8}), sujet: [2, 4.6, 9], rayon: 3, ecl: ECL_PROCHE,
		jeu: ({t}) => {const g = Math.max(0, S3((t - M(8, "niveau", 0, 0)) * 7));
			return <><Pj nom="Gl" tn={ELV[3]} t={t} p={[2, 0, 9]} lacet={0} expr="peur" a={{...BR, cou: [8 + 6 * g, 0, 0]}} humeur="tendu" vif={0.8} ec={["GUERRIER", "NIV. 9", "bleu"]} />
				<Eleves t={t} g={11} l={[{x: -3, z: 3, lacet: 0, ec: true, es: 0.9}]} /><Pj {...noaPose(t, {p: [-5.5, 0, 0], ec: NOA_EC})} /></>;}},
	{n: "9a", t: L(9), lieu: "sysCour", lp: () => ({ecranGeant: false}), vue: GP([0, 4.5, 6], 0, 10, {fov: 32, dy: -0.2, pas: 0.8}), sujet: [0, 4.5, 6], rayon: 3, ecl: ECL_PROCHE,
		jeu: ({t}) => <Pj {...noaPose(t, {expr: "malheureux", a: {...REPOS_A, cou: [-24, 0, 0]}, regard: [0, 0.85], humeur: "triste", vif: 0.6})} />},

	// ======================================== Bao et la première quête (lignes 10-20)
	...(() => {
		const HN: V3 = [-1.9, 3.5, 1.5], HB: V3 = [1.9, 3.5, 1.5];
		const baoMange = (mordue: number, hide = false): TenueSys => ({...BAO, objetG: hide ? undefined : h(Tartine, {cadre: "main", mordue})});
		const noaMange = (mordue: number, hide = false): TenueSys => ({...NOA, objetG: hide ? undefined : h(Tartine, {cadre: "main", mordue})});
		const mâche = (t: number, t0: number) => (t > t0 ? 0.35 + 0.35 * Math.abs(S3(t * 15)) : 0);
		const lum = (c: V3) => <pointLight position={[c[0] + 1.2, c[1] + 1.4, c[2] + 1.6]} color="#38d6ff" intensity={14} distance={6} decay={2} />;
		const T10C = M(10, "Il", 0, 1) - 0.3, B3 = [T10C + 0.25, T10C + 0.75, T10C + 1.2];
		const ST: Ecl = {forcePerso: 1.5};
		const TT = (t: number) => ({tt: t});
		void TT;
		const camN = (az: number, d: number, o: Parameters<typeof gros>[3] = {}) => GP(HN, az, d, o), camB = (az: number, d: number, o: Parameters<typeof gros>[3] = {}) => GP(HB, az, d, o);
		const T10B = M(10, "Soigneur") - 0.05;
		const mainsSoin = (t: number) => {
			const noa = noaAssis(t, {a: ASSIS(t, {brasD: [72, -8, 46, 0, 0]}), ec: null}), bao = baoAssis(t, {a: ASSIS(t, {brasG: [78, 8, 44, 0, 0]}), ec: BAO_EC});
			const a = mainDe(noa, -1), b = mainDe(bao, 1);
			return {noa, bao, m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.25, (a[2] + b[2]) / 2] as V3};
		};
		return [
			{n: "10a", t: L(10), lieu: "sysCantine", vue: {de: [-7.6, 5.0, 6.2], vers: [1.9, 3.7, 1.5], a: [-6.6, 4.7, 5.4], aVers: [1.9, 3.7, 1.5], fov: 40, flou: 1}, sujet: [1.9, 3.7, 1.5], rayon: 4, ecl: {forcePerso: 1.5},
				jeu: ({t}) => <><Pj {...noaAssis(t, {expr: "neutre", lacet: 110})} /><Pj {...baoAssis(t, {expr: "sourire", lacet: -70, a: ASSIS(t, {brasG: [128 + 12 * S3(t * 9), 26, 54, 0, 0]})})} /><group position={POS_ASSIETTE}><Assiette n={3} /></group></>} as PlanS,
			{n: "10b", t: T10B, lieu: "sysCantine", vue: {de: [0.2, 4.6, 11.0], vers: [0.1, 3.0, 1.6], a: [0.3, 4.3, 10.0], aVers: [0.1, 3.0, 1.6], fov: 44, flou: 1}, sujet: [0.1, 3.0, 1.6], rayon: 3, ecl: {forcePerso: 1.4},
				jeu: ({t}) => {const noa = noaAssis(t, {a: ASSIS(t, {brasD: [50, 8, 20, 0, 0]}), ec: null}), bao = baoAssis(t, {a: ASSIS(t, {brasG: [96, 8, 30, 0, 0]}), ec: BAO_EC});
					const a = mainDe(noa, -1), b = mainDe(bao, 1), u = t - T10B, g = lis(k01(u, 0.15, 0.4)) * (1 - 0.4 * lis(k01(u, 1.2, 1.6)));
					const m: V3 = [b[0], b[1] - 0.3, b[2]], sc: V3 = [a[0], a[1] + 0.25, a[2] + 0.05];
					return <><Pj {...noa} /><Pj {...bao} /><mesh position={m} scale={0.3 * g}><sphereGeometry args={[1, 14, 10]} /><meshBasicMaterial color={new THREE.Color("#4cff9a").multiplyScalar(2.0)} transparent opacity={0.45} toneMapped={false} depthWrite={false} /></mesh>
						<pointLight position={[m[0], m[1] + 0.8, m[2] + 1.0]} color="#4cff9a" intensity={5 * g} distance={4} decay={2} />
						<mesh position={sc} rotation={[0, 0, 0.5]}><boxGeometry args={[0.5, 0.04, 0.04]} /><meshBasicMaterial color="#e02a3a" transparent opacity={Math.max(0, 1 - 1.3 * lis(k01(u, 0.3, 0.9)))} /></mesh><group position={POS_ASSIETTE}><Assiette n={3} /></group></>;}} as PlanS,
			{n: "10c", t: T10C, lieu: "sysCantine", vue: camB(-50, 9, {fov: 34, dy: 0.2, pas: 0.9}), sujet: HB, rayon: 3, ecl: ST,
				jeu: ({t}) => {const nb = B3.filter((q) => t >= q + 0.2).length, br = mangerBras(t, B3), fini = t > B3[2] + 0.45;
					return <><Pj {...baoAssis(t, {tn: baoMange(Math.min(nb, 2), fini), a: ASSIS(t, {brasG: br}), lacet: -50, expr: "sourire", parle: mâche(t, B3[0] + 0.3), ec: null})} />
						<Pj {...noaAssis(t, {expr: "neutre"})} /><group position={POS_ASSIETTE}><Assiette n={3} /></group></>;}} as PlanS,
			{n: "11a", t: L(11), lieu: "sysCantine", vue: camB(-50, 9.5, {fov: 34, dy: 0.3, pas: 0.9}), sujet: HB, rayon: 3, ecl: ST,
				jeu: ({t}) => <><Pj {...baoAssis(t, {lacet: -50, expr: "sourire", regard: [0.5, -0.6], ec: BAO_EC, edy: -1.4, a: ASSIS(t, {cou: [4, 14, 0]})})} /><group position={POS_ASSIETTE}><Assiette n={3} /></group></>} as PlanS,
			{n: "12a", t: L(12), lieu: "sysCantine", vue: camN(50, 9.5, {fov: 34, dy: 0.3, pas: 0.9}), sujet: HN, rayon: 3, ecl: ST,
				jeu: ({t}) => <><Pj {...noaAssis(t, {lacet: 50, expr: [[0, "neutre"], [T_FEN1 + 0.05, "surpris"]] as Ex, ec: null, a: ASSIS(t, {cou: [-2, 0, 0]})})} />{t > T_FEN1 && lum(HN)}<group position={POS_ASSIETTE}><Assiette n={3} /></group></>} as PlanS,
			{n: "12b", t: M(12, "Rien") - 0.05, lieu: "sysCantine", vue: {de: [-7.5, 4.8, 4.0], vers: [1.9, 3.4, 1.5], a: [-6.3, 4.4, 3.4], aVers: [1.9, 3.4, 1.5], fov: 36, flou: 1}, sujet: HB, rayon: 3, ecl: ST,
				jeu: ({t}) => <><Pj {...baoAssis(t, {tn: baoMange(1), a: ASSIS(t, {brasG: [100, 14, 110, 0, 0]}), expr: "sourire", parle: mâche(t, 0), ec: BAO_EC})} /><Pj {...noaAssis(t, {lacet: 60, expr: "surpris", ec: null})} /><group position={POS_ASSIETTE}><Assiette n={3} /></group></>} as PlanS,
			{n: "13a", t: L(13), lieu: "sysCantine", vue: camN(50, 9.5, {fov: 34, dy: 0.3, pas: 1.0}), sujet: HN, rayon: 3, ecl: ST,
				jeu: ({t}) => <><Pj {...noaAssis(t, {lacet: 50, expr: [[0, "surpris"], [M(13, "mange"), "neutre"]] as Ex, ec: null, a: ASSIS(t, {cou: [-2, 0, 0]})})} />{lum(HN)}<group position={POS_ASSIETTE}><Assiette n={3} /></group></>} as PlanS,
			{n: "13b", t: M(13, "Récompense") - 0.05, lieu: "sysCantine", vue: {de: [-0.3, 8.6, 2.5], vers: [-0.3, 2.5, 1.5], a: [-0.3, 7.4, 2.1], aVers: [-0.3, 2.5, 1.5], fov: 40, flou: 1}, sujet: [-0.3, 2.5, 1.5], rayon: 2, ecl: ST,
				jeu: ({t}) => <><Pj {...noaAssis(t, {lacet: 90, expr: "neutre", ec: null})} /><Pj {...baoAssis(t, {tn: baoMange(0, true), ec: null})} /><group position={POS_ASSIETTE}><Assiette n={3} /></group></>} as PlanS,
			{n: "14a", t: L(14), lieu: "sysCantine", vue: camN(55, 9.5, {fov: 34, dy: 0.3, pas: 0.9}), sujet: HN, rayon: 3, ecl: ST,
				jeu: ({t}) => <><Pj {...noaAssis(t, {lacet: 55, expr: [[0, "neutre"], [M(14, "pour"), "malheureux"]] as Ex, regard: [0, 0], a: ASSIS(t, {cou: [-1, 0, 0]})})} /><group position={POS_ASSIETTE}><Assiette n={3} /></group></>} as PlanS,
			{n: "15a", t: L(15), lieu: "sysCantine", vue: camN(55, 8.5, {fov: 34, dy: 0.2, pas: 0.9}), sujet: HN, rayon: 3, ecl: ST,
				jeu: ({t}) => {const ts = [L(15) + 0.08, L(15) + 0.38], nb = ts.filter((q) => t >= q + 0.2).length;
					return <><Pj {...noaAssis(t, {tn: noaMange(nb), lacet: 55, expr: nb ? "calme" : "neutre", a: ASSIS(t, {brasG: mangerBras(t, ts)}), ec: null, parle: mâche(t, ts[0] + 0.3)})} /><group position={POS_ASSIETTE}><Assiette n={2} /></group></>;}} as PlanS,
			{n: "15a2", t: M(15, "deux") - 0.1, lieu: "sysCantine", vue: camN(75, 8.0, {fov: 34, dy: 0.2, pas: 0.9}), sujet: HN, rayon: 3, ecl: ST,
				jeu: ({t}) => {const ts = [M(15, "deux") - 0.05], nb = ts.filter((q) => t >= q + 0.2).length;
					return <><Pj {...noaAssis(t, {tn: noaMange(nb), lacet: 75, expr: "neutre", a: ASSIS(t, {brasG: mangerBras(t, ts)}), ec: null, parle: mâche(t, ts[0] + 0.3)})} /><group position={POS_ASSIETTE}><Assiette n={1} /></group></>;}} as PlanS,
			{n: "15b", t: M(15, "Bao") - 0.05, lieu: "sysCantine", vue: {de: [-2.4, 5.2, 5.4], vers: [0.5, 3.0, 1.5], a: [-1.8, 5.0, 4.8], aVers: [0.6, 3.1, 1.5], fov: 46, flou: 1}, sujet: [0.4, 3.2, 1.5], rayon: 4, ecl: ST,
				jeu: ({t}) => {const T = T_BAO_VOL, r = lis(k01(t, T - 0.3, T)), b = lis(k01(t, T + 0.05, T + 0.55));
					const br = mxA(mxA([8, 8, 20, 0, 0], [92, 6, 18, 0, 0], r), [118, 14, 124, 0, 0], b) as [number, number, number, number, number], vole = t >= T;
					return <><Pj {...baoAssis(t, {tn: baoMange(t > T + 0.4 ? 1 : 0, !vole), a: ASSIS(t, {brasG: br}), expr: vole ? "sourire" : "malice", ec: BAO_EC})} /><Pj {...noaAssis(t, {expr: "choque", lacet: 90, ec: NOA_EC, a: ASSIS(t, {brasG: [10, 8, 20, 0, 0], brasD: [10, 8, 20, 0, 0]})})} />
						<group position={POS_ASSIETTE}><Assiette n={vole ? 0 : 1} /></group></>;}} as PlanS,
			{n: "16a", t: L(16), lieu: "sysCantine", vue: camB(-50, 9.5, {fov: 34, dy: 0.2, pas: 1.0}), sujet: HB, rayon: 3, ecl: ST,
				jeu: ({t}) => <Pj {...baoAssis(t, {tn: baoMange(2), lacet: -50, expr: "sourire", parle: mâche(t, 0), ec: null, a: ASSIS(t, {brasG: [100, 14, 112, 0, 0]})})} />} as PlanS,
			{n: "17a", t: L(17), lieu: "sysCantine", vue: camB(-45, 9.5, {fov: 34, dy: 0.2, pas: 0.9}), sujet: HB, rayon: 3, ecl: ST,
				jeu: ({t}) => {const f: V3 = [Math.sin(rad(-45)), 0, Math.cos(rad(-45))];
					return <><Pj {...baoAssis(t, {lacet: -45, expr: "joie", qui: "bao", ec: BAO_EC, a: ASSIS(t, {brasG: [20, 12, 40, 0, 0]})})} /><Miettes p={[HB[0] + f[0] * 0.7, HB[1] - 0.55, HB[2] + f[2] * 0.7]} age={t - L(17) - 0.1} /></>;}} as PlanS,
			{n: "18a", t: L(18), lieu: "sysCantine", vue: {de: [-4.8, 6.0, 9.4], vers: [-0.2, 3.3, 1.5], a: [-4.0, 5.6, 8.6], aVers: [-0.2, 3.3, 1.5], fov: 44, flou: 1}, sujet: [-0.4, 3.4, 1.5], rayon: 4, ecl: ST,
				jeu: ({t}) => {const T = L(18) + 0.5, r = lis(k01(t, T - 0.3, T)), back = lis(k01(t, T + 0.1, T + 0.4));
					return <><Pj {...noaAssis(t, {expr: "colere", a: ASSIS(t, {taille: [18, 0, 0], cou: [-14, 0, 0], brasD: [54, 56, 70, 0, 0], brasG: [mx(54, 92, back), 40, 40, 0, 0]}), regard: [0.7, 0.1]})} />
					<Pj {...baoAssis(t, {expr: back > 0.5 ? "surpris" : "malice", a: ASSIS(t, {brasG: [mx(mx(10, 90, r), 20, back), 10, 20, 0, 0], taille: [mx(0, 6, back), 0, 0]})})} /><group position={POS_ASSIETTE}><Assiette n={3} /></group></>;}} as PlanS,
			{n: "19a", t: L(19), lieu: "sysCantine", vue: camN(50, 9.5, {fov: 34, dy: 0.3, pas: 1.0}), sujet: HN, rayon: 3, ecl: ST,
				jeu: ({t}) => <><Pj {...noaAssis(t, {lacet: 50, expr: [[0, "neutre"], [M(19, "Force"), "sourire"]] as Ex, ec: null})} />{lum(HN)}<group position={POS_ASSIETTE}><Assiette n={0} /></group></>} as PlanS,
			{n: "20a", t: L(20), lieu: "sysCour", vue: GP([0, 4.2, 6], 0, 10.5, {fov: 34, dy: -0.1, pas: 0.9}), sujet: [0, 4.3, 6], rayon: 3, ecl: ECL_PROCHE,
				jeu: ({t, d}) => {const u = d / 1.9, tn: TenueSys = {...NOA, extraMainD: h(LignesCyan, {u: k01(u, 0.1, 0.9)}), extraMainG: h(LignesCyan, {u: k01(u, 0.18, 0.95)})};
					return <Pj {...noaPose(t, {tn, expr: [[0, "neutre"], [M(20, "chauffé") - 0.1, "surpris"]] as Ex, a: {brasD: [62, -4, 100, 14, 0], brasG: [62, -4, 100, 14, 0], cou: [28, 0, 0]}, parties: VIF.souffle, vif: 0.5, ec: null})} />;}} as PlanS,
			{n: "21a", t: L(21), lieu: "sysCantine", vue: {de: [5.8, 4.0, 7.9], vers: [-1.9, 3.4, 1.5], a: [5.4, 4.2, 7.5], aVers: [-1.9, 4.6, 1.5], fov: 34, flou: 4}, sujet: [-1.9, 4.2, 1.5], rayon: 3, ecl: ST,
				jeu: ({t}) => {const k = lis(k01(t, L(21) + 0.12, L(21) + 0.3)), a = mix(ASSIS(t), {...REPOS_A, racine: [0, 0, 0], taille: [-4, 0, 0]}, k);
					return <><Pj {...noaAssis(t, {lacet: 50, expr: "determine", a, parties: VIF.souffle, vif: 0.5, ec: null})} /><Pj {...baoAssis(t, {expr: "choque", ec: null})} /></>;}} as PlanS,
		];
	})(),

	// ======================================== l'entraînement : la rafale (lignes 22-28)
	...(() => {
		const NP: V3 = [-3, 0, 12.5];
		const hh = (t: number) => {const k = lis(k01(t, L(24) + 0.05, L(24) + 2.2)), n = Math.floor(21 + 9 * k + 0.0001) % 24; return `${String(n).padStart(2, "0")}:00`;};
		const LIT: Angles4 = {racine: [0, -88, 0], brasD: [6, 10, 8, 0, 0], brasG: [6, 10, 8, 0, 0], jambeD: [0, 4, 0, 3], jambeG: [0, 4, 0, 3], cou: [-4, 0, 0]};
		const noaChar = (t: number, lift: number): {spec: PjP; cart: V3; main: V3} => {
			const a = poser(mix({jambeD: [-72, 118, -22, 4], jambeG: [-72, 118, -22, 4], taille: [20, 0, 0], brasD: [62, 8, 30, 0, 0], brasG: [62, 8, 30, 0, 0], cou: [-14, 0, 0]},
				{jambeD: [-4, 14, 0, 6], jambeG: [-4, 14, 0, 6], taille: [-2, 0, 0], brasD: [174, 8, 4, 0, 0], brasG: [174, 8, 4, 0, 0], cou: [-10, 0, 0]}, lift));
			const spec = noaPose(t, {a, expr: "determine", vif: 0.15, parties: VIF.souffle, ec: null}), hd = mainDe(spec, -1), hg = mainDe(spec, 1);
			return {spec, cart: [(hd[0] + hg[0]) / 2, (hd[1] + hg[1]) / 2 - 0.9 + 0.06 * S3(t * 24) * lift, (hd[2] + hg[2]) / 2], main: hd};
		};
		const tl = (t: number) => lis(k01(t, T_SOULEVE, T_SOULEVE + 0.8));
		const T27 = L(27);
		const baguettesMouche = (t: number) => {
			const noa: PjP = noaPose(t, {nom: "No", p: [-1.9, 0, 1.5], lacet: 90, tn: NOA, a: ASSIS(t, {brasD: [112 + 10 * lis(k01(t, T_MOUCHE - 0.05, T_MOUCHE + 0.05)), 4, 34, 0, 0]}), parties: VIF.assis, vif: 0.4, ec: NOA_EC, edy: -1.4});
			const tip = pointMain(noa, -1, [0, -2.15, 0.18]);
			return {noa, tip};
		};
		const mouchePos = (t: number, tip: V3): V3 => {
			const A = 0.9 * (1 - lis(k01(t, T_MOUCHE - 1.0, T_MOUCHE))) + 0.0, w = 9;
			return [tip[0] + A * Math.cos(w * t), tip[1] + A * 0.6 * Math.sin(1.4 * w * t), tip[2] + A * 0.8 * Math.sin(0.8 * w * t + 1)];
		};
		return [
			{n: "22a", t: L(22), lieu: "sysCour", vue: {de: [-10.5, 2.7, 18.0], vers: [-5.6, 2.2, 12.5], a: [-9.5, 2.5, 17.0], aVers: [-5.6, 2.2, 12.5], fov: 50, flou: 2}, sujet: [-3, 2.6, 12.5], rayon: 3, ecl: ECL_PROCHE,
				jeu: ({t}) => <Pj {...noaPose(t, {p: NP, lacet: -90, a: poser(ACCROUPI(t, {brasD: [112 + 18 * S3(t * 13), 20, 50 + 12 * S3(t * 13), 0, 0]})), expr: "sourire", parties: VIF.souffle, vif: 0.4, ec: null})} />} as PlanS,
			{n: "23a", t: L(23), lieu: "sysCour", lp: () => ({pigeons: 0}), vue: GP([-3.6, 2.5, 12.5], -90, 8.5, {fov: 42, dy: 0.0, pas: 0.7, flou: 3}), sujet: [-3.6, 2.6, 12.5], rayon: 3, ecl: ECL_PROCHE,
				jeu: ({t}) => {const u = t - T_BITE, r = u > 0 ? Math.exp(-u * 5) * 0 + lis(k01(u, 0, 0.18)) * (1 - lis(k01(u, 0.4, 0.9))) : 0;
					return <><Pj {...noaPose(t, {p: NP, lacet: -90, a: poser(ACCROUPI(t, {brasD: [mx(92, 40, r), 14, mx(40, 110, r), 0, 0]})), expr: u > 0 ? "douleur" : "sourire", parties: VIF.souffle, vif: 0.4, ec: null})} />
						<Pigeon p={[-4.9, 0, 12.3 - 0.05]} ry={rad(88)} s={1.35} t={t} marche={0} /><Pigeon p={[-6.2, 0, 11.2]} ry={rad(110)} s={1.2} t={t} marche={0} graine={3} /><Pigeon p={[-6.4, 0, 14.0]} ry={rad(80)} s={1.2} t={t} marche={1} graine={6} /></>;}} as PlanS,
			{n: "24a", t: L(24), lieu: "sysChambre", lp: (t) => ({heure: hh(t), jour: t > L(24) + 1.2}), vue: {de: [3.0, 6.4, -0.4], vers: [-2.7, 2.2, -3.4], a: [2.4, 6.0, -1.2], aVers: [-2.7, 2.2, -3.4], fov: 44, flou: 0}, sujet: [-3.9, 2.4, -1.8], rayon: 5, ecl: {forcePerso: 1.5},
				jeu: ({t}) => <Pj {...noaPose(t, {p: [-3.9, 0.3, -0.8], lacet: 0, a: LIT, expr: "calme", vif: 0.25, parties: VIF.souffle, ec: null})} />} as PlanS,
			{n: "25a", t: L(25), lieu: "sysChambre", lp: () => ({heure: "06:00", jour: true}), vue: {de: [-3.4, 6.3, -1.6], vers: [-3.9, 2.4, -4.0], a: [-3.6, 5.9, -2.3], aVers: [-3.9, 2.4, -4.0], fov: 34, flou: 2}, sujet: [-3.9, 2.5, -4.0], rayon: 2.5, ecl: {forcePerso: 1.7},
				jeu: ({t}) => <Pj {...noaPose(t, {p: [-3.9, 0.3, -0.8], lacet: 0, a: LIT, expr: "calme", vif: 0.25, parties: VIF.souffle, ec: null})} />} as PlanS,
			{n: "26a", t: L(26), lieu: "sysCour", lp: () => ({charrette: false}), vue: {de: [3.4, 1.8, 21], vers: [0, 5.2, 6], a: [2.6, 2.4, 19.5], aVers: [0, 6.0, 6], fov: 50, flou: 1}, sujet: [0, 4.0, 6], rayon: 4, ecl: ECL_PROCHE,
				jeu: ({t}) => {const {spec, cart} = noaChar(t, tl(t));
					return <><Pj {...spec} /><CharretteSys p={cart} ry={Math.PI / 2} s={0.8} auvent={true} /></>;}} as PlanS,
			{n: "26b", t: T_AVEC, lieu: "sysCour", lp: () => ({charrette: false}), vue: {de: [3.8, 6.8, 17.5], vers: [0, 8.4, 6], a: [3.0, 8.0, 16], aVers: [0, 8.6, 6], fov: 48, flou: 0}, sujet: [0, 8.6, 6], rayon: 5, ecl: ECL_COUR,
				jeu: ({t, d}) => {const {spec, cart} = noaChar(t, 1), deck = cart[1] + 2.95 * 0.8;
					return <><Pj {...spec} /><CharretteSys p={cart} ry={Math.PI / 2} s={0.8} auvent={false} />
						<Pj nom="Bk" tn={BOULANGER} t={t} p={[cart[0], deck - 1.42, cart[2]]} lacet={0} expr="choque" a={ASSIS(t, {brasD: [4, 10, 12, 0, 0], brasG: [4, 10, 12, 0, 0]})} humeur="tendu" vif={0.5} parties={VIF.assis} ec={["BOULANGER", "NIV. 12", "bleu"]} edy={-1.4} />
						{[0, 1, 2].map((i) => {const u = Math.max(0, d - 0.25 - i * 0.22);
							return u > 0 ? <group key={i} position={[cart[0] - 0.8 + i * 0.7 + 0.5 * u, deck + 0.2 - 9 * u * u, cart[2] + 0.5 + i * 0.4]} rotation={[u * 3, u * 2 + i, u * 4]}><Baguette taille={0.5} /></group> : null;})}</>;}} as PlanS,
			{n: "27a", t: T27, lieu: "sysCantine", vue: {de: [0, 0, 0], vers: [0, 0, 0], fov: 38, flou: 3}, rayon: 3, ecl: {forcePerso: 1.6},
				suivi: (t) => {const tip = baguettesMouche(t).tip, k = lis(k01(t, T27, T_MOUCHE + 0.3)); return {de: [-2.6 + 0.4 * k, 4.0, 7.6 - 0.4 * k], vers: [(tip[0] - 1.9) / 2 + 0.3, tip[1] - 0.9, (tip[2] + 1.5) / 2], fov: 46, flou: 3};},
				sujetF: (t) => baguettesMouche(t).tip,
				jeu: ({t}) => {const {noa, tip} = baguettesMouche(t), serre = lis(k01(t, T_MOUCHE - 0.06, T_MOUCHE + 0.04)), tn: TenueSys = {...NOA, extraMainD: h(Baguettes, {serre})};
					const mp = t < T_MOUCHE ? mouchePos(t, tip) : tip;
					return <><Pj {...noa} tn={tn} expr={t < T_MOUCHE ? "determine" : "sourire"} />
						<Pj {...baoAssis(t, {expr: t > T_MOUCHE - 0.5 ? "choque" : "sourire", parle: t > T_MOUCHE - 0.3 ? 0.9 : 0.3})} /><Mouche p={mp} t={t} s={0.85} vol={t < T_MOUCHE ? 1 : 0.25} ry={t * 5} /></>;}} as PlanS,
			{n: "28a", t: L(28), lieu: "sysCouloir", vue: {de: [0.3, 5.4, 24], vers: [0, 5.0, 8], a: [0.3, 5.1, 21.6], aVers: [0, 5.0, 8], fov: 44, flou: 1}, sujet: [0, 5.0, 10], rayon: 4, ecl: {forcePerso: 1.4},
				jeu: ({t}) => {const u = t - L(28), z = (z0: number, v: number) => z0 + v * u;
					const E: Eleve[] = [{x: -2.1, z: z(-6, 3.2), lacet: 0}, {x: 2.0, z: z(-1, 3.4), lacet: 0}, {x: -1.8, z: z(2, 3.0), lacet: 0}, {x: 2.2, z: z(-9, 3.4), lacet: 0}, {x: 1.0, z: z(4, 2.8), lacet: 0}];
					return <><Pj {...noaPose(t, {p: [0, 0, 10 - 0.6 * u], lacet: 180, a: MARCHE(t, 0.6), parties: VIF.marche, vif: 0.3, expr: "neutre", es: 1.1})} />
						{E.map((e, i) => <Pj key={i} nom={"Pa" + i} tn={ELV[(i + 9) % 24]} t={t + i} p={[e.x, 0, e.z]} lacet={0} expr="neutre" a={MARCHE(t + i * 0.37, 1.1)} parties={VIF.marche} vif={0.3} ec={[CLS[i][0], CLS[i][1], "bleu"]} es={0.7} />)}</>;}} as PlanS,
		];
	})(),

	// ======================================== la cantine : le climax (lignes 29-38)
	...(() => {
		const S0: V3 = [3.6, 0, 1.5], SC = SER_C, NC = NOA_C, F = CONTACT.F;
		const HBc: V3 = [1.9, 3.5, 1.5];
		const STUD: [number, number][] = [[-6.2, -4], [-6.2, 0.5], [-6.2, 4.5], [-6.2, 9], [6.8, -6], [6.8, -2], [6.8, 6.5], [-3.6, 10.5], [3.6, 10.5], [-12, 3], [12, 3], [-12, -5], [12, -5], [0, -10]];
		const studs = (n = STUD.length, mode: Mode = "fige", ecN = 4): Eleve[] => STUD.slice(0, n).map(([x, z], i) => ({x, z, lacet: faceA(x, z, 1.5, 1.5) + (i % 3) * 8 - 8, mode, ec: i < ecN ? true : false, es: 0.7}));
		const uLame = (t: number) => (t < L(32) + 0.3 ? 0 : t >= T_CHOC ? 1 : Math.pow(k01(t, L(32) + 0.3, T_CHOC), 2.0));
		const pos31 = (t: number): V3 => [mx(S0[0], SC[0], lis(k01(t, L(31), L(32) - 0.1))), 0, mx(S0[2], SC[2], lis(k01(t, L(31), L(32) - 0.1)))];
		const serT = (t: number, o: Partial<PjP> = {}): PjP => serEpee(t, uLame(t), {p: t < L(32) ? pos31(t) : SC, ...o});
		const SE: React.FC<{t: number; o?: Partial<PjP>; trem?: number}> = ({t, o, trem}) => <SerEpee t={t} u={uLame(t)} o={{p: t < L(32) ? pos31(t) : SC, ...o}} trem={trem} />;
		const baoCoeur = (t: number, o: Partial<PjP> = {}): PjP => baoAssis(t, {expr: "peur", a: ASSIS(t, {taille: [26, 0, 0], cou: [22, 0, 0], brasD: [132, 22, 112, 0, 0], brasG: [132, 22, 112, 0, 0]}), lacet: -70, ...o});
		const TUCK: Angles4 = {jambeD: [-62, 72, 0, 4], jambeG: [-62, 72, 0, 4], brasD: [62, 30, 44, 0, 0], brasG: [62, 30, 44, 0, 0], taille: [10, 0, 0]};
		const noaSaut = (t: number, o: Partial<PjP> = {}): PjP => {
			const k = k01(t, T_JUMP, T_JUMP + 0.5), kk = lis(k), arc = 3.8 * S3(Math.PI * k);
			const a0 = mix(ASSIS(t), NOA_A_CONTACT, kk), a = mix(a0, TUCK, 0.75 * S3(Math.PI * k));
			const base = noaContact(t, {tn: noaTenueContact(2), p: [mx(NOA_S[0], NC[0], kk), arc, mx(NOA_S[2], NC[2], kk)], a, vif: 0.3, ec: NOA_EC, edy: mx(-1.4, 0, kk)});
			return {...base, ...o};
		};
		const noaFixe = (t: number, o: Partial<PjP> = {}): PjP => noaContact(t, {a: NOA_A_CONTACT, vif: 0, ...o});
		const baoRelief = (t: number, o: Partial<PjP> = {}) => baoCoeur(t, o);
		const lumOr = <pointLight position={[SC[0] - 1.5, 5.5, SC[2] + 1.5]} color="#ffcf4a" intensity={10} distance={9} decay={2} />;
		const GS = (c: V3, az: number, d: number, o: Parameters<typeof gros>[3] = {}) => GP(c, az, d, o);
		const T36 = M(36, "tartine") - 0.35;
		const STUD2: [number, number][] = [[-4.5, -8], [-4.5, -4], [-4.5, 0], [-4.5, 4], [-4.5, 8], [3.8, -8], [3.8, -5], [3.8, 6], [3.8, 9], [13, -6], [13, 0], [13, 6], [-13, -3], [-13, 4], [0, 10.5]];
		const foule2 = (mode: Mode, n = STUD2.length): Eleve[] => STUD2.slice(0, n).map(([x, z], i) => ({x, z, lacet: faceA(x, z, 3.5, 1.5), mode, ec: i % 4 === 0, es: 0.7}));
		const lumsC = <><Point p={[0, 7, 1.5]} c="#f4f8ff" i={60} portee={22} /><Point p={[-5, 7, 5]} c="#f4f8ff" i={45} portee={18} /><Point p={[5, 7, -3]} c="#f4f8ff" i={45} portee={18} /><Point p={[3.5, 7, 4]} c="#fff4e0" i={40} portee={16} /></>;
		return [
			{n: "29a", t: L(29), lieu: "sysCantine", vue: {de: [-4.5, 4.6, 6.2], vers: [1.5, 3.6, 1.5], a: [-3.2, 4.2, 5.0], aVers: [1.5, 3.6, 1.5], fov: 44, flou: 1}, sujet: [2.4, 3.8, 1.5], rayon: 5, ecl: {forcePerso: 1.5},
				jeu: ({t}) => {const k = lis(k01(t, T_PLAT - 0.25, T_PLAT + 0.02)), r = k01(t, T_PLAT + 0.02, T_PLAT + 0.5);
					return <><Pj {...serPose(t, {p: S0, lacet: -90, a: {brasG: [mx(30, 100, k), mx(66, -12, k), 20, 0, 0], brasD: [8, 8, 20, 0, 0], taille: [mx(0, -10, k), 0, mx(0, 14, k)]}, expr: "mepris", parties: VIF.souffle, vif: 0.4})} />
						<Pj {...baoAssis(t, {expr: t < T_PLAT ? "sourire" : "horreur", a: ASSIS(t, {brasD: [mx(20, 70, r), 30, 80, 0, 0], brasG: [mx(20, 70, r), 30, 80, 0, 0]}), lacet: -80})} />
						<PlateauVol p0={[0.5, 2.5, 1.5]} dir={[-3.4, 1.6, 0.6]} age={Math.max(0, 0.42 * (t - T_PLAT))} /></>;}} as PlanS,
			{n: "30a", t: L(30), lieu: "sysCantine", vue: GS([S0[0], 5.0, S0[2]], -55, 10, {fov: 32, dy: 0, pas: 0.9}), sujet: [S0[0], 5.0, S0[2]], rayon: 3, ecl: ECL_PROCHE,
				jeu: ({t}) => <><Pj {...serPose(t, {p: S0, lacet: -55, a: {brasD: [14, 26, 50, 0, 0], brasG: [10, 10, 20, 0, 0], cou: [-2, 0, 0]}, qui: "seraphin", expr: "mepris", parties: VIF.souffle, vif: 0.5})} />{lumOr}</>} as PlanS,
			{n: "31a", t: L(31), lieu: "sysCantine", vue: {de: [3.0, 3.0, 12.4], vers: [4.6, 5.8, SC[2]], a: [3.4, 3.4, 11.6], aVers: [5.0, 6.0, SC[2]], fov: 64, flou: 0}, sujet: [5.0, 5.2, SC[2]], rayon: 4, ecl: {forcePerso: 1.6},
				jeu: ({t}) => <><SE t={t} o={{lacet: -75, expr: "colere"}} />{lumOr}<Pj {...baoCoeur(t)} /></>} as PlanS,
			{n: "31b", t: M(31, "Sur"), lieu: "sysCantine", vue: {de: [-4.5, 5.0, 6.5], vers: [3.8, 4.6, 1.5], a: [-3.6, 5.0, 5.6], aVers: [3.8, 4.6, 1.5], fov: 44, flou: 1}, sujet: [3.0, 4.0, 1.5], rayon: 3.5, ecl: {forcePerso: 1.5},
				jeu: ({t}) => <><Pj {...baoCoeur(t, {ec: null})} /><SE t={t} o={{lacet: -80, expr: "colere", ec: null}} /><Pj {...noaAssis(t, {expr: "peur", ec: null})} /></>} as PlanS,
			{n: "31c", t: M(31, "Devant"), lieu: "sysCantine", vue: {de: [-7.5, 6.2, -3.2], vers: [4.2, 3.8, 1.5], a: [-7.0, 6.2, -2.6], aVers: [4.4, 3.9, 1.5], fov: 55, flou: 0}, sujet: null, ecl: {forcePerso: 1.9},
				jeu: ({t}) => <><Eleves t={t} g={2} l={([[9.5, -4], [9.5, 2], [9.5, 7], [13, -2], [13, 5], [11, 10], [4.5, -8], [1, -9], [-3, -8], [4.5, 9.5], [0, 10]] as [number, number][]).map(([x, z], i) => ({x, z, lacet: faceA(x, z, 3.5, 1.5), mode: "fige" as Mode, ec: i % 4 === 0, es: 0.7}))} />{lumsC}<SE t={t} o={{lacet: -90}} /><Pj {...baoCoeur(t, {ec: null})} /><Pj {...noaAssis(t, {expr: "peur", ec: NOA_EC})} /></>} as PlanS,
			{n: "32a", t: L(32), lieu: "sysCantine", vue: {de: [-6.5, 6.0, 8.0], vers: [2.6, 4.4, 1.5], a: [-5.0, 5.6, 6.5], aVers: [2.6, 4.4, 1.5], fov: 48, flou: 1}, sujet: [2.4, 4.4, 1.5], rayon: 6, ecl: {forcePerso: 1.4},
				jeu: ({t}) => <><SE t={t} o={{lacet: -90, ec: null}} /><Pj {...baoCoeur(t, {ec: null})} />{t < T_JUMP ? <Pj {...noaAssis(t, {expr: "determine", ec: null})} /> : <Pj {...noaSaut(t, {ec: null})} />}<Eleves t={t} g={4} l={studs(8, "fige", 0)} /></>} as PlanS,
			{n: "33a", t: L(33), lieu: "sysCantine", vue: GS([NC[0], 4.7, NC[2]], 22, 10, {fov: 32, dy: 0, pas: 0.7}), sujet: [NC[0], 4.7, NC[2]], rayon: 3, ecl: ECL_PROCHE,
				jeu: ({t}) => <><Pj {...noaFixe(t, {expr: "neutre", humeur: "calme", vif: 0.3})} /><SE t={t} o={{lacet: -90, expr: "colere", ec: null}} /><Pj {...baoCoeur(t, {ec: null})} /></>} as PlanS,
			{n: "34a", t: L(34), lieu: "sysCantine", vue: {de: [F[0] + 2.9, F[1] + 1.6, F[2] + 4.6], vers: [F[0], F[1] - 0.2, F[2] - 0.6], a: [F[0] + 2.5, F[1] + 1.4, F[2] + 4.0], aVers: [F[0], F[1] - 0.2, F[2] - 0.6], fov: 34, flou: 4}, sujet: [F[0], F[1], F[2]], rayon: 2, ecl: ECL_PROCHE, chocs: [T_CHOC],
				jeu: ({t}) => {const u = t - T_CHOC;
					return <><InsertLame p={F} t={t} trem={0} /><pointLight position={[F[0] + 1.0, F[1] + 1.6, F[2] + 1.6]} color="#fff0d8" intensity={22} distance={9} decay={2} /><Etincelles p={F} age={u} mode="eclat" n={70} rayon={0.8} haut={0.6} taille={0.06} force={2.2} c="#ffcf5a" duree={1.2} /><OndeSon p={F} age={u} c="#fff2c0" n={2} r={1.3} force={1.3} />
						<pointLight position={[F[0], F[1] + 0.4, F[2] + 1.2]} color="#ffcf5a" intensity={u > 0 && u < 0.3 ? 30 * (1 - u / 0.3) : 0} distance={5} decay={2} /></>;}} as PlanS,
			{n: "34b", t: M(34, "Entre"), lieu: "sysCantine", vue: {de: [F[0] + 1.9, F[1] + 1.1, F[2] + 3.1], vers: [F[0], F[1], F[2] - 0.6], a: [F[0] + 1.6, F[1] + 1.0, F[2] + 2.7], aVers: [F[0], F[1], F[2] - 0.6], fov: 32, flou: 4}, sujet: [F[0], F[1], F[2]], rayon: 1.6, ecl: ECL_PROCHE,
				jeu: ({t}) => <><InsertLame p={F} t={t} trem={0} /><pointLight position={[F[0] + 1.0, F[1] + 1.6, F[2] + 1.6]} color="#fff0d8" intensity={22} distance={9} decay={2} /></>} as PlanS,
			{n: "35a", t: L(35), lieu: "sysCantine", vue: GS([SC[0], 5.0, SC[2]], -55, 10, {fov: 32, dy: 0, pas: 0.7}), sujet: [SC[0], 5.0, SC[2]], rayon: 3, ecl: ECL_PROCHE,
				jeu: ({t}) => {const tr = tremble(t, 3, 1.4);
					return <><SE t={t} o={{lacet: -55, expr: "colere", a: ajouter(SER_CONT, {taille: [2 * tr, 0, 3 * tr], cou: [1.5 * tr, 4 * tr, 0]}), vif: 0.15}} /><Pj {...noaFixe(t, {ec: null})} /></>;}} as PlanS,
			{n: "35b", t: M(35, "Pas"), lieu: "sysCantine", vue: {de: [F[0] + 2.9, F[1] + 1.6, F[2] + 4.6], vers: [F[0], F[1] - 0.2, F[2] - 0.6], a: [F[0] + 2.5, F[1] + 1.4, F[2] + 4.0], aVers: [F[0], F[1] - 0.2, F[2] - 0.6], fov: 34, flou: 4}, sujet: [F[0], F[1], F[2]], rayon: 2, ecl: ECL_PROCHE,
				jeu: ({t}) => <><InsertLame p={F} t={t} trem={1} /><pointLight position={[F[0] + 1.0, F[1] + 1.6, F[2] + 1.6]} color="#fff0d8" intensity={22} distance={9} decay={2} /></>} as PlanS,
			{n: "36a", t: L(36), lieu: "sysCantine", vue: {de: [NC[0] + 3.4, 5.0, NC[2] + 5.2], vers: [NC[0] + 0.1, 4.2, NC[2] + 0.3], a: [NC[0] + 2.6, 5.0, NC[2] + 4.2], aVers: [NC[0] + 0.1, 4.4, NC[2] + 0.3], fov: 38, flou: 2}, sujet: [NC[0], 4.4, NC[2]], rayon: 3, ecl: ECL_PROCHE,
				jeu: ({t}) => {const k = lis(k01(t, T36, T36 + 0.4)), nb = t > T36 + 0.4 ? 3 : 2;
					return <><Pj {...noaFixe(t, {tn: {...noaTenueContact(nb)}, a: {...NOA_A_CONTACT, brasD: mxA([40, 14, 80, 0, 0], [118, 14, 124, 0, 0], k) as [number, number, number, number, number]}, expr: "neutre", ec: null})} /><SE t={t} o={{ec: null}} /></>;}} as PlanS,
			{n: "37a", t: L(37), lieu: "sysCantine", vue: {de: [-3.6, 3.5, 9.6], vers: [3.2, 6.0, 1.5], a: [-3.0, 3.6, 9.0], aVers: [3.2, 6.2, 1.5], fov: 55, flou: 3}, sujet: [3.0, 5.6, 1.5], rayon: 6, ecl: {forcePerso: 1.9},
				jeu: ({t}) => <><Eleves t={t} g={6} l={[{x: -4.2, z: 6.2, lacet: faceA(-4.2, 6.2, 3, 1.5), mode: "leve"}, {x: 2.2, z: 9.4, lacet: faceA(2.2, 9.4, 3, 1.5), mode: "leve"},
					{x: 4.6, z: 7.5, lacet: faceA(4.6, 7.5, 3, 1.5), mode: "leve", ec: true}, {x: 9.5, z: 5, lacet: faceA(9.5, 5, 3, 1.5), mode: "leve", ec: true}, {x: 9.5, z: -3, lacet: faceA(9.5, -3, 3, 1.5), mode: "leve"}, {x: 3.8, z: -7, lacet: faceA(3.8, -7, 3, 1.5), mode: "leve"}, {x: -4.5, z: -3, lacet: faceA(-4.5, -3, 3, 1.5), mode: "leve", ec: true}]} />{lumsC}
					<Pj {...noaFixe(t, {expr: "neutre", es: 1.5})} /><SE t={t} o={{}} /><Pj {...baoCoeur(t, {ec: null})} /></>} as PlanS,
			{n: "38a", t: L(38), lieu: "sysCantine", vue: {de: [-3.0, 7.0, 6.5], vers: [3.2, 6.4, 1.5], a: [-2.0, 7.0, 5.5], aVers: [3.4, 6.4, 1.5], fov: 34, flou: 0}, sujet: [3.2, 6.0, 1.5], rayon: 6, ecl: {forcePerso: 1.3},
				jeu: ({t}) => {const chif = ["NIV. 1", "40", "99", "512", "999", "???"], i = Math.floor((t - T_CHIF) * 15), en = t < T_CALC ? [chif[Math.max(0, i) % chif.length], "", "bleu"] : t < T_ANO ? ["CALCUL", "IMPOSSIBLE", "rouge"] : ["ANOMALIE", "SIGNALÉE", "rouge"];
					const flick = t >= T_INDICE && t < T_INDICE + 0.07;
					return <><Pj {...noaFixe(t, {lacet: 90, ec: en as Ec, es: 1.25, eg: t < T_CALC ? 0.5 : 1.4, expr: "neutre"})} /><SE t={t} o={{ec: flick ? ["ÉPÉISTE · RANG S", "NIV. 99", "rouge"] : SER_EC}} />
						<Eleves t={t} g={8} l={studs(6, "leve", 0)} /></>;}} as PlanS,
			// ======================================== la menace et la chute (lignes 39-42)
			{n: "39a", t: L(39), lieu: "sysBlanc", vue: {de: [0, 4.8, 34], vers: [0, 4.6, 0], a: [0, 4.8, 25], aVers: [0, 4.6, 0], fov: 40, flou: 0}, sujet: [0, 5.0, 0], rayon: 10, ecl: {forcePerso: 1.2},
				jeu: ({t}) => <>{[-12, -8, -4, 0, 4, 8, 12].map((x, i) => <Pj key={i} nom={"Co" + i} tn={correcteur(t + i * 0.3, {allume: 0.3})} t={t + i} p={[x, 0, (i % 2) * 0.6]} lacet={0} expr="neutre" a={REPOS_A} humeur="calme" vif={0.15} ec={["", "", "curseur"]} />)}</>} as PlanS,
			{n: "39b", t: T_YEUX - 0.1, lieu: "sysBlanc", vue: {de: [1.2, 5.6, 9.0], vers: [0, 5.3, 0], a: [0.8, 5.5, 7.0], aVers: [0, 5.3, 0], fov: 30, flou: 0}, sujet: [0, 5.3, 0], rayon: 2.5, ecl: {forcePerso: 1.3},
				jeu: ({t}) => <Pj nom="Co0" tn={correcteur(t, {fendu: false, allume: lis(k01(t, T_YEUX - 0.05, T_YEUX + 0.35))})} t={t} p={[0, 0, 0]} lacet={0} expr="neutre" a={REPOS_A} humeur="calme" vif={0.1} ec={null} />} as PlanS,
			{n: "40a", t: L(40), lieu: "sysCantine", vue: GS([SC[0] - 0.2, 4.0, SC[2]], -55, 8.5, {fov: 38, dy: 0, pas: 0.6, flou: 3}), sujet: [SC[0], 4.0, SC[2]], rayon: 3.5, ecl: ECL_PROCHE,
				jeu: ({t}) => {const lache = t >= T_LACHE;
					const spec: PjP = serEpee(t, 1, {p: SC, lacet: -55, expr: lache ? "choque" : "colere", a: lache ? mix(SER_CONT, {...REPOS_A, brasD: [40, 14, 40, 0, 0]}, lis(k01(t, T_LACHE, T_LACHE + 0.25))) : SER_CONT});
					const L0 = lameLibre(serEpee(T_LACHE, 1, {p: SC}), 1), Lt = lameLibre(spec, 1), u = Math.max(0, t - T_LACHE);
					return <><Pj {...spec} />{lumOr}<group position={lache ? [L0.pos.x, L0.pos.y - 22 * u * u, L0.pos.z] : Lt.pos} quaternion={lache ? L0.q : Lt.q}><EpeeEntrainement cadre="lame" long={LONG} /></group></>;}} as PlanS,
			{n: "40b", t: M(40, "Pas"), lieu: "sysCantine", vue: GS([SC[0], 5.0, SC[2]], -55, 9.5, {fov: 30, dy: 0, pas: 1.0}), sujet: [SC[0], 5.0, SC[2]], rayon: 3, ecl: ECL_PROCHE,
				jeu: ({t}) => <><Pj {...serPose(t, {p: SC, lacet: -55, expr: [[0, "colere"], [M(40, "De") - 0.05, "peur"]] as Ex, regard: [0.06 * S3(t * 41), 0.05 * S3(t * 37)], a: {...REPOS_A, taille: [3, 0, 0]}, qui: "seraphin", humeur: "tendu", vif: 0.5})} /></>} as PlanS,
			{n: "41a", t: L(41), lieu: "sysCantine", vue: GS([SC[0] + 0.4, 5.0, SC[2]], -55, 10, {fov: 31, dy: 0, pas: 1.2}), sujet: [SC[0] + 0.4, 5.0, SC[2]], rayon: 3, ecl: ECL_PROCHE,
				jeu: ({t}) => {const k = lis(k01(t, L(41) + 0.25, L(41) + 0.8));
					return <Pj {...serPose(t, {p: [SC[0] + 0.9 * k, 0, SC[2]], lacet: -60, expr: "peur", a: k > 0 && k < 1 ? pose("marcher", -t, {vitesse: 0.8}) : REPOS_A, qui: "seraphin", humeur: "tendu", vif: 0.4, parties: VIF.souffle})} />;}} as PlanS,
			{n: "42a", t: L(42), lieu: "sysCantine", vue: GS([NC[0], 4.7, NC[2]], 22, 10, {fov: 32, dy: 0, pas: 0.9}), sujet: [NC[0], 4.7, NC[2]], rayon: 3, ecl: ECL_PROCHE,
				jeu: ({t}) => <><Pj {...noaFixe(t, {expr: [[0, "neutre"], [L(42) + 0.55, "surpris"]] as Ex, a: {...NOA_A_CONTACT, brasG: [10, 8, 20, 0, 0], cou: [-20 * lis(k01(t, L(42) + 0.1, L(42) + 0.5)), -16 * lis(k01(t, L(42) + 0.1, L(42) + 0.5)), 0]}, tn: noaTenueContact(3), ec: NOA_EC})} /></>} as PlanS,
			{n: "42b", t: T_ERR2 - 0.4, lieu: "sysCantine", vue: {de: [SC[0] - 3.6, 1.9, SC[2] + 5.6], vers: [SC[0] + 0.9, 5.4, SC[2]], a: [SC[0] - 2.6, 2.6, SC[2] + 5.0], aVers: [SC[0] + 0.9, 5.6, SC[2]], fov: 44, flou: 0}, sujet: [SC[0] + 0.9, 6.0, SC[2]], rayon: 3, ecl: {forcePerso: 1.5},
				jeu: ({t}) => {const err = t >= T_ERR2 && t < T_OR2;
					return <Pj {...serPose(t, {p: [SC[0] + 0.9, 0, SC[2]], lacet: -75, expr: "peur", a: REPOS_A, ec: err ? ["ERREUR", "", "rouge"] : SER_EC, es: 1.35, eg: err ? 1.2 : 0, humeur: "tendu", vif: 0.4, parties: VIF.souffle})} />;}} as PlanS,
		];
	})(),
];
const PLANS: PlanS[] = [...PLANS_RAW].sort((a, b) => a.t - b.t);

// ---------------------------------------------------------------- scène
const idx = (t: number) => {let i = 0; for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j; return i;};
const Scene: React.FC<{t: number; repere?: boolean}> = ({t: tv, repere}) => {
	const pret = usePret4();
	const t = Math.min(tv, FIN_SYS1 - 0.02), i = idx(t);
	const p = PLANS[i], fin = i + 1 < PLANS.length ? PLANS[i + 1].t : FIN_SYS1, d = t - p.t, k = d / (fin - p.t);
	const Lx = LIEUX_SYS[p.lieu], O = Lx.O;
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
		<Eclairage4 amb="jour" {...Lx.ecl} {...e} cible={(sujet ?? cam).toArray() as V3} sujets={sujet ? [sujet] : []} rayon={p.rayon ?? 3} flou={0} net={net} etal={{...(Lx.ecl.etal ?? {}), ...(e.etal ?? {})} as Eclairage4Props["etal"]} />
		{repere && sujet ? <mesh position={sujet} renderOrder={999}><sphereGeometry args={[0.72, 24, 16]} /><meshBasicMaterial color="#ff00ff" depthTest={false} toneMapped={false} /></mesh> : null}
		<group position={O}>
			<Lieu t={t} {...(p.lp?.(t) ?? {})} />
			{pret && p.jeu({t, d, k, dur: fin - p.t})}
		</group>
	</>);
};

// ---------------------------------------------------------------- sous-titres, voiles, teintes, repères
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
const COUL: [RegExp, string][] = [[/erreur|bug/i, "#ff5a68"], [/bao|soigneur/i, "#58e08a"], [/séraphin|épéiste|épée/i, "#ffd93b"], [/quête|récompense|fenêtre|écran|niveau/i, "#6fd0ff"], [/correcteur|blanche/i, "#ffffff"]];
const SousTitres: React.FC<{f: number}> = ({f}) => {
	const t = f / 30;
	let j = -1; for (let q = 0; q < BLOCS.length; q++) if (t >= BLOCS[q].debut - 0.03) j = q; else break;
	if (j < 0) return null;
	const b = BLOCS[j], suiv = BLOCS[j + 1];
	if (t > Math.min(b.fin + 0.55, suiv ? suiv.debut : 1e9)) return null;
	const pi = idx(t);
	const s = interpolate(spring({frame: Math.round((t - b.debut) * 30), fps: 30, config: {damping: 12, stiffness: 260, mass: 0.5}}), [0, 1], [0.7, 1]);
	const c = COUL.find(([r]) => r.test(b.m))?.[1] ?? "#ffffff";
	return (
		<AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: PLANS[pi].st ?? 1260}}>
			<div style={{transform: `scale(${s})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 104, lineHeight: 1, color: c, WebkitTextStroke: "16px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", textAlign: "center", maxWidth: 1000}}>{b.m}</div>
		</AbsoluteFill>
	);
};
const FLASHS: [number, string, number, number][] = [[T_99, "#ffe08a", 0.5, 0.25], [T_CHOC, "#fff0c0", 0.75, 0.22], [T_FEN1, "#8ad0ff", 0.3, 0.2], [FENS[1].t0, "#ff5a5a", 0.3, 0.18], [FENS[2].t0, "#8ad0ff", 0.3, 0.2],
	[FENS[3].t0, "#8ad0ff", 0.3, 0.2], [FENS[4].t0, "#8ad0ff", 0.3, 0.2], [T_URG, "#ff8a3a", 0.35, 0.2], [T_YEUX, "#ffffff", 0.3, 0.3], [T_ERR2, "#ff3a3a", 0.35, 0.2], [M(19, "Force"), "#8affc0", 0.3, 0.2]];
const TEINTES: [number, number, string, number][] = [[T_NOA3, L(4) - 0.05, "#ff2a3a", 0.3], [L(7), M(7, "Le") - 0.05, "#ffc020", 0.2], [M(10, "Soigneur") - 0.05, M(10, "Il") - 0.05, "#20e060", 0.3],
	[T_FEN1, FENS[0].t1, "#2a8cff", 0.2], [FENS[1].t0, FENS[1].t1, "#ff2a3a", 0.26], [FENS[2].t0, FENS[2].t1, "#2a8cff", 0.24], [FENS[3].t0, FENS[3].t1, "#2a8cff", 0.18], [FENS[4].t0, FENS[4].t1, "#2a8cff", 0.18],
	[FENS[5].t0, FENS[5].t1, "#ff6a20", 0.22], [T_CHIF, T_ANO + 1.0, "#ff2a3a", 0.14], [L(39), L(40) - 0.05, "#e8f0ff", 0.2]];
const Voiles: React.FC<{t: number}> = ({t}) => {
	const fl = FLASHS.map(([t0, c, a, dd]) => (t >= t0 && t < t0 + dd ? {c, a: a * (1 - (t - t0) / dd)} : null)).filter(Boolean) as {c: string; a: number}[];
	const te = TEINTES.find(([a, b]) => t >= a && t < b);
	const nuit = t >= L(24) - 0.02 && t < L(25) ? 0.6 * (1 - lis(k01(t, L(24) + 0.1, L(24) + 2.3))) : 0;
	return <>
		{te && <AbsoluteFill style={{backgroundColor: te[2], opacity: te[3] * Math.min(1, (t - te[0]) / 0.12), mixBlendMode: "overlay"}} />}
		{nuit > 0 && <AbsoluteFill style={{backgroundColor: "#060c28", opacity: nuit}} />}
		{fl.map((f, i) => <AbsoluteFill key={i} style={{backgroundColor: f.c, opacity: Math.min(1, f.a)}} />)}
	</>;
};
type Rep = {t0: number; t1: number; txt?: string | ((t: number) => string); parts?: [string, string][]; c?: string; coin?: boolean; fs?: number; top?: number};
const REPS: Rep[] = [
	{t0: 0.12, t1: L(1) - 0.05, parts: [["MON ÉCRAN : ", "#ffffff"], ["ERREUR", "#ff4a5a"]], fs: 88, top: 90},
	{t0: L(8), t1: M(8, "Sous") - 0.05, txt: "J-7", c: "#ff5a5a", coin: true, fs: 120},
	{t0: M(8, "Sous") - 0.02, t1: L(9) - 0.05, txt: "NIVEAU 10 MINIMUM", c: "#ff4a4a", fs: 84, top: 120},
	{t0: L(18) - 0.02, t1: L(19) - 0.05, txt: "JOUR 2", coin: true, c: "#e8d9a8", fs: 110},
	{t0: L(22) + 0.1, t1: LG[22].fin + 0.1, txt: (t) => `${Math.min(10, 1 + Math.floor((t - L(22) - 0.1) / 0.27))}/10`, coin: true, c: "#e8d9a8", fs: 110},
	{t0: M(23, "mordu") + 0.1, t1: M(23, "mordu") + 1.1, txt: "AGILITÉ +3", c: "#6dffb0", fs: 118, top: 200},
	{t0: L(25) + 0.1, t1: L(26) - 0.05, txt: "ENDURANCE +5", c: "#6dffb0", fs: 118, top: 200},
	{t0: L(26) - 0.02, t1: T_AVEC - 0.05, txt: "JOUR 4", coin: true, c: "#e8d9a8", fs: 110},
	{t0: L(27) - 0.02, t1: L(28) - 0.05, txt: "JOUR 6", coin: true, c: "#e8d9a8", fs: 110},
];
const Reperes: React.FC<{t: number}> = ({t}) => {
	const r = REPS.find((q) => t >= q.t0 && t < q.t1);
	if (!r) return null;
	const u = Math.min(1, (t - r.t0) / 0.15), sc = 1 + 0.1 * (1 - u), fs = r.fs ?? 120;
	const trait = {fontFamily: "Outfit", fontWeight: 900, color: r.c ?? "#ffffff", WebkitTextStroke: "14px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", lineHeight: 1} as const;
	const contenu = r.parts ? r.parts.map(([x, c], i) => <span key={i} style={{color: c}}>{x}</span>) : typeof r.txt === "function" ? r.txt(t) : r.txt;
	if (r.coin) return <AbsoluteFill style={{alignItems: "flex-end", paddingTop: 70, paddingRight: 40}}><div style={{...trait, fontSize: fs, transform: `scale(${sc})`, transformOrigin: "top right"}}>{contenu}</div></AbsoluteFill>;
	return <AbsoluteFill style={{alignItems: "center", paddingTop: r.top ?? 190}}><div style={{...trait, fontSize: fs, transform: `scale(${sc})`, textAlign: "center", maxWidth: 1000}}>{contenu}</div></AbsoluteFill>;
};
const Surimpressions: React.FC<{t: number}> = ({t}) => <>
	<Fenetres t={t} liste={FENS_AFF(t)} />
	<GlitchPlein t={t} t0={T_NOA3 - 0.03} d={0.55} /><GlitchPlein t={t} t0={T_IMP - 0.05} d={0.4} />
	<Flash t={t} t0={T_CHOC} d={0.2} />
</>;
const rendu = (t: number, repere = false) => (
	<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
		<Scene t={t} repere={repere} />
	</ThreeCanvas>
);
export const SystemeP1: React.FC = () => {
	const f = useCurrentFrame(), {fps} = useVideoConfig(), t = f / fps;
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<Sequence durationInFrames={Math.round(DUREE_SYS1 * 30)}>
				{rendu(t)}
				<Voiles t={t} /><Surimpressions t={t} />
				<Reperes t={t} /><SousTitres f={f} />
				<Audio src={staticFile(`ep/${SLUG}/voice.mp3`)} />
				{!(getInputProps() as {sansBruitages?: boolean}).sansBruitages && <Audio src={staticFile(`ep/${SLUG}/bruitages.mp3`)} />}
			</Sequence>
			<Sequence from={Math.round(DUREE_SYS1 * 30)} durationInFrames={DUREE_CARTON_FIN}>
				<CartonFin fond={`ep/${SLUG}/fond-carton.jpg`} partie={2} titre="L'EXAMEN" haut={130} />
			</Sequence>
		</AbsoluteFill>
	);
};
export const DUREE_TOTALE_SYS1 = Math.round(DUREE_SYS1 * 30) + DUREE_CARTON_FIN;
export const N_RELECTURE_SYS1 = PLANS.length * 3;
export const PLANS_SYS1 = PLANS.map((q) => ({n: q.n, t: q.t}));
const POS3 = [0.12, 0.5, 0.92];
export const RelectureSys1: React.FC<{pos?: number; liste?: [string, number][]; pas?: number; repere?: boolean; sansTexte?: boolean; info?: boolean; sansSousTitres?: boolean; sansEtiquette?: boolean}> = ({pos, liste, pas, repere, sansTexte, info, sansSousTitres, sansEtiquette}) => {
	const f = useCurrentFrame(), N = PLANS.length;
	let i = f % N, u = pos ?? POS3[Math.floor(f / N) % 3];
	if (liste) {const e = liste[Math.min(f, liste.length - 1)]; i = Math.max(0, PLANS.findIndex((q) => q.n === e[0])); u = e[1];}
	let t = 0;
	if (pas) {t = Math.min(f * pas, FIN_SYS1 - 0.02); i = idx(t); u = (t - PLANS[i].t) / ((i + 1 < N ? PLANS[i + 1].t : FIN_SYS1) - PLANS[i].t);}
	else {const a = PLANS[i].t, b = i + 1 < N ? PLANS[i + 1].t : FIN_SYS1; t = a + (b - a) * u;}
	if (info) return <AbsoluteFill style={{backgroundColor: "#111", color: "#fff", fontSize: 44, fontFamily: "monospace", padding: 40, whiteSpace: "pre-wrap"}}>{JSON.stringify({CONTACT: CONTACT.F, SER_C, NOA_C, ABSENTS, plans: PLANS_SYS1.map((q) => q.n + ":" + q.t.toFixed(2)).join(" "), fin: FIN_SYS1})}</AbsoluteFill>;
	if (repere) return <AbsoluteFill style={{backgroundColor: "#000"}}>{rendu(t, true)}</AbsoluteFill>;
	if (sansTexte) return <AbsoluteFill style={{backgroundColor: "#000"}}>{rendu(t)}</AbsoluteFill>;
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			{rendu(t)}
			<Voiles t={t} /><Surimpressions t={t} />
			<Reperes t={t} />{!sansSousTitres && <SousTitres f={Math.round(t * 30)} />}
			{!sansEtiquette && <div style={{position: "absolute", top: 40, left: 40, fontSize: 90, fontFamily: "Outfit", fontWeight: 900, color: "#fff", WebkitTextStroke: "8px #000", paintOrder: "stroke fill"}}>{PLANS[i].n}<span style={{fontSize: 50}}> {Math.round(u * 100)}%</span></div>}
		</AbsoluteFill>
	);
};
void [Pigeon, ressortT, DeuxDoigts, Tartine, posEcran, NOA, EcranTete, Baguettes];
