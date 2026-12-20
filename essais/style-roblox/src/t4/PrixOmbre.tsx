// « La flamme blanche » partie 2 : « Le prix de l'ombre » (a23, 16/12/2026). Même technique que a22 (FlammeBlanche.tsx, dont on importe
// ce qui est exporté) : un plan = {n, t, lieu, vue (repère LOCAL du lieu), jeu}, une seule horloge (la voix : lignes.json / mots.json de a23),
// lumière Eclairage4 + ECL_REF, effets FX5, poses/animations Anim4, visages animés (bouche = énergie de la voix du locuteur).
// Objets propres à l'épisode : ObjetsPrixOmbre.tsx. Relecture : RelecturePrixOmbre (3 instants par plan, `liste`, `sansTexte`).
import React from "react";
import {AbsoluteFill, Audio, Sequence, getInputProps, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Angles4, Perso4Props, repereMain4, usePret4} from "./Perso4";
import {PersoVif4, Vif, propsVif} from "./PersoVif4";
import {Partie, VIF, mix, coudre as coudreA, lancerLumiere, lancerFeu, ordonner, recul, rireVif, marcheLasse} from "./Anim4";
import {ECL_VILLAGE_SOIR, Champs, LanterneRue5} from "./Ville5";
import {Cam4, V, V3, Vue4, cibleVue, Bougie} from "./Decor4";
import {COME, DIRECTRICE4, GARDE4_A, GARDE4_B, MERE4, MILO, figurant} from "./Troupe4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {ECL_REF, PEAU_FONCEE} from "./EclRef";
import {LIEUX, NomLieu} from "./Decors4";
import {GrandeSalle} from "./LieuSalle";
import {ChaumiereNuit} from "./LieuChaumiere";
import {TerrasseNuit} from "./LieuNuit";
import {Vide} from "./Lieux4";
import {Etincelles5, Feu5, Lumiere5, Poussiere5, Eclats5, matFX} from "./FX5";
import {EpeeLumiere, TraineeEpee} from "./EpeeLumiere";
import {GrandOeil5} from "./FX5Extra";
import {Pluie5, Eclabousses5, Flaques} from "./Pluie5";
import {OmbrePlate, OmbreChinoise, projeter} from "./Ombre5";
import {combiner, enchainer, miroir, pose, poser} from "./Poses4";
import {panneauOgive, boite} from "./Archi4";
import {matJeu, enduit} from "./Mat4";
import {Arene} from "./LieuArene";
import {matLumi} from "./Mat4";
import mots from "../../episodes/a23-flamme-blanche-p2/mots.json";
import bouches from "../../episodes/a23-flamme-blanche-p2/bouche.json";
import lignesVoix from "../../episodes/a23-flamme-blanche-p2/lignes.json";
import {
	ALLUMEUR, ELEVE_FEU, ELEVE_EAU, ELEVE_TERRE, ELEVE_LUMIERE, Etoffe, FLAMME_CH, MERE_C, MILO_CH, MUR_FOND, MAIN_MERE, AIGUILLE, MAT_AIGUILLE,
	LanternesRue, Perso4, Plan, Vue, accel, choc, gros, invLis, k01, lineaire, lis, mx, cl, rad, quinte, vif, paume, JeteCorps, Averse, ZF, OmbreDebout, SolLueur, ROC, PASSANTS_SOIR, Rebond, MAT_FLAQUE_LUMIERE,
} from "./FlammeBlanche";
import {halo} from "./Tex4";
import {OmbreBleue, MainOmbre, Epouvantail, MaisonGuerisseur, Muret, PanneauAffiche, SansOmbre, SautBlanc, SixYeuxSol, TorcheMain} from "./ObjetsPrixOmbre";

const SLUG = "a23-flamme-blanche-p2";
// ---------------------------------------------------------------- horloge : la voix de a23
const LG = lignesVoix as {debut: number; fin: number}[];
const MT = (mots as {mots: {mot: string; debut: number; fin: number; ligne: number}[]}).mots;
const L = (i: number, k = 0) => LG[i].debut + k * (LG[i].fin - LG[i].debut);
const M = (i: number, m: string, k = 0, n = 0) => {const w = MT.filter((q) => q.ligne === i && q.mot === m)[n]; if (!w) throw new Error(`mot absent : ${i} ${m}`); return w.debut + k * (w.fin - w.debut);};
export const FIN_PRIX = LG[LG.length - 1].fin + 0.3;
export const DUREE_PRIX = Math.round(FIN_PRIX * 30) / 30;
const B = bouches as unknown as Record<string, string>;
const brut = (s: string, i: number) => (i >= 0 && i < s.length ? (s.charCodeAt(i) - 48) / 9 : 0);
const en = (qui: string, t: number) => {
	const s = B[qui]; if (!s) return 0;
	const i = Math.round(t * 30), m = (j: number) => Math.max(brut(s, j - 2), brut(s, j - 1), brut(s, j), brut(s, j + 1), brut(s, j + 2));
	return (m(i - 1) + 2 * m(i) + m(i + 1)) / 4;
};
type Pi = Perso4Props["expr"];
const VG = "village" as const, S = "salle" as const, CH = "chaumiere" as const, TE = "terrasse" as const, CO = "cour" as const, AR = "arene" as const, VI = "vide" as const;

// ---------------------------------------------------------------- lumières
const NUIT_RUE: Partial<Eclairage4Props> = {...ECL_REF.toitNuit, hemi: ["#8a94e8", "#222a5a", 1.5]};
const NUIT_CHAMP: Partial<Eclairage4Props> = {...ECL_REF.toitNuit, ciel: [[0, "#01031a"], [0.5, "#050a3a"], [1, "#0e1858"]], hemi: ["#6a78d8", "#10163e", 0.5], brume: ["#080e30", 30, 240], soleil: {c: "#aab8ff", i: 2.8, dir: [-10, 16, 14], ombre: 30}};
/** Arène : soleil du côté de la caméra (+z par défaut ; `MOINS` quand on filme depuis la loge, vers +z). */
const SOL_PLUS: Partial<Eclairage4Props> = {soleil: {c: "#ffc884", i: 4.4, dir: [-26, 21, 20], ombre: 66}};
const SOL_COTE: Partial<Eclairage4Props> = {soleil: {c: "#ffc884", i: 4.4, dir: [-8, 21, 30], ombre: 66}};
const SOL_MOINS: Partial<Eclairage4Props> = {soleil: {c: "#ffc884", i: 4.4, dir: [-26, 21, -20], ombre: 66}};
const AUBE: Partial<Eclairage4Props> = {...ECL_REF.bougie, hemi: ["#a8b8ff", "#4a5aa8", 1.0], etal: {expo: 1.45}};

// ---------------------------------------------------------------- repères
const LANT_P: V3 = [-7.2, 0, 50], CAGE: V3 = [-6.1, 5.7, 50], ALLUMEUR_P: V3 = [-4.3, 0, 47.7], ENFANT_P: V3 = [2.4, 0, 47];
const CHAMP0: V3 = [0, 0, 90];
const LANTERNES_CH: {p: V3; ry: number}[] = [{p: [-8, 0, 100], ry: 0}, {p: [9, 0, 107], ry: Math.PI}, {p: [-9, 0, 115], ry: 0}, {p: [8, 0, 122], ry: Math.PI}, {p: [-5, 0, 131], ry: 0}];
/** Où Milo se tient près de chaque lanterne (côté du centre) et où brille sa cage. */
const pied = (i: number): V3 => {const l = LANTERNES_CH[i]; const s = l.ry ? -1 : 1; return [l.p[0] + s * 2.6, 0, l.p[2]];};
const cage = (i: number): V3 => {const l = LANTERNES_CH[i]; const s = l.ry ? -1 : 1; return [l.p[0] + s * 1.1, 5.7, l.p[2]];};
const MILO_CHAMP: V3 = [0, 0, 100];
const AVIS_P: V3 = [5.4, 0, 40], AFFICHE_P: V3 = [6.0, 0, 69];
const GUERIS_P: V3 = [0, 0, -12];

// ---------------------------------------------------------------- distribution propre
const GARDE_N1 = {...GARDE4_A}, GARDE_N2 = {...GARDE4_B};
const CAND = [4801, 4813, 4829, 4841, 4855, 4863, 4877].map((g, i) => ({...figurant(g, {maison: (["feu", "eau", "terre", "foudre", "air", "feu", "eau"] as const)[i], genre: i % 3 === 2 ? "fille" : "garcon"}), taille: [1.12, 1.2, 1.0, 1.15, 1.06, 1.0, 1.1][i]}));
const AMI_A = figurant(5201, {maison: "feu", genre: "garcon"}), AMI_B = figurant(5207, {maison: "feu", genre: "garcon"});
const GAMIN = {...figurant(212, {maison: "village", genre: "garcon"}), taille: 0.8};
const POSTE = {x: {milo: 0.6, come: 7.2, ami1: 10.8, ami2: 13.9, c1: -3.2, c2: 3.9, c3: -7.2, c4: -10.6}, z: 0};

// ---------------------------------------------------------------- petits composants de scène
const Garde: React.FC<{t: number; p: V3; lacet: number; tenue: typeof GARDE4_A; expr?: Pi; torche?: boolean; a?: Angles4; g?: number}> = ({t, p, lacet, tenue, expr = "mepris", torche = true, a, g = 0}) => (
	<Perso4 nom={"G" + g} {...tenue} pos={p} lacet={lacet} t={t} ampl={0.3} expr={expr} a={a ?? combiner(pose("marcher", t, {vitesse: 0.85, phase: g * 0.3}), {brasD: [52, -14, 78, 18, -38]}, ["brasD"])}
		humeur="tendu" vif={0.4} parties={VIF.marche} objetD={torche ? <TorcheMain t={t} g={g} /> : undefined} />
);
const MiloM: React.FC<{t: number; p: V3; lacet: number; expr?: Pi; a?: Angles4; regard?: [number, number]; parle?: number; humeur?: Vif["humeur"]; vif?: number; parties?: readonly Partie[]; nom?: string}> = ({t, p, lacet, expr = "determine", a, regard, humeur = "attentif", vif = 1, parties, nom = "Mi"}) => (
	<Perso4 nom={nom} {...MILO} pos={p} lacet={lacet} t={t} ampl={0.5} expr={expr} a={a ?? pose("repos", t)} regard={regard} humeur={humeur} vif={vif} parties={parties} />
);
/** Mère assise qui coud puis tousse (quinte à `tt`, `dur` s). */
const angMereT = (t: number, tt: number, dur: number): Angles4 => {
	const q = quinte(t, tt, dur);
	const coud: Angles4 = {...pose("assis", t, {sol: false}), ...coudreA(t), cou: [-10, -14, 0]};
	const toux: Angles4 = {...pose("assis", t, {sol: false}), brasD: [46, -14, 108, 20, 14], brasG: [34, 6, 70, 40, 10], taille: [6 + 8 * q, 0, 0], cou: [-4 + 8 * q, -4, 0], epaules: [0, 0.14 * q, 0.06 * q]};
	return mix(coud, toux, lis(k01(t, tt - 0.18, tt + 0.04)) * (1 - lis(k01(t, tt + dur - 0.2, tt + dur + 0.4))));
};
const MereToux: React.FC<{t: number; tt: number; dur?: number; expr?: Pi}> = ({t, tt, dur = 1.7, expr}) => (
	<><PersoVif4 nom="Mere" {...MERE4} pos={MERE_C} lacet={10} t={t} ampl={0.5} a={angMereT(t, tt, dur)} vif={0.6} parties={VIF.tete} expr={expr ?? [[0, "calme"], [tt, "douleur"], [tt + dur, "triste"]]} regard={t > tt ? [0, -0.5] : [0, -0.6]} /><Etoffe /></>
);
/** Pose d'un personnage couché sur le dos (têtes vers -z) dans le lit de la chaumière (x 8,3, dessus de la courtepointe à y 2,1). */
const CHAISE: V3 = [MILO_CH[0], MILO_CH[1], MILO_CH[2]];
const LIT: V3 = [8.3, 2.7, -3.9];
const Couchee: React.FC<{t: number; a: Angles4; expr: Pi; parle?: number; tenue?: typeof MERE4; quinte?: number}> = ({t, a, expr, tenue = MERE4, quinte: q = 0}) => (
	<group position={[LIT[0], LIT[1], LIT[2]]} rotation={[0, Math.PI, 0]}>
		<group rotation={[Math.PI / 2 + 0.02 * q, 0, 0]}>
			<PersoVif4 nom="MereL" {...tenue} pos={[0, -2.1, 0]} lacet={180} t={t} ampl={0.25} expr={expr} a={a} vif={0.3} parties={VIF.souffle} />
		</group>
	</group>
);
const aLit = (t: number, q = 0, souffre = false): Angles4 => souffre
	? {brasD: [64 + 12 * q, 14, 118, 20, 20], brasG: [28, 30, 70, 30, 10], jambeD: [-14, 22, 0, 6], jambeG: [-8, 16, 0, 6], taille: [4 + 8 * q, 0, 0], cou: [-6 + 10 * q, -30, 0]}
	: {brasD: [14, 24, 26, 0, 0], brasG: [18, 26, 20, 0, 0], jambeD: [-12, 18, 0, 6], jambeG: [-6, 12, 0, 6], taille: [1 + 1 * Math.sin(t * 1.6), 0, 0], cou: [-6, -34, 0]};
const Tabouret: React.FC<{p: V3}> = ({p}) => <mesh position={[p[0], 1.85, p[2]]} castShadow receiveShadow><cylinderGeometry args={[0.75, 0.72, 0.25, 12]} /><meshStandardMaterial color="#7a4a26" roughness={0.8} /></mesh>;

// ---------------------------------------------------------------- l'arène : file de candidats
const Candidat: React.FC<{t: number; i: number; x: number; lacet?: number; expr?: Pi; z?: number; a?: Angles4}> = ({t, i, x, lacet = 180, expr = "determine", z = 0, a}) => (
	<Perso4 nom={"C" + i} {...CAND[i % CAND.length]} pos={[x, 0, z]} lacet={lacet} t={t + i * 0.4} ampl={0.4} expr={expr} a={a ?? pose("repos", t)} humeur={i % 2 ? "nerveux" : "tendu"} />
);
const Fichue: React.FC<{t: number; milo?: boolean; ombreMilo?: boolean; rire?: boolean; sansCome?: boolean; ex?: Pi}> = ({t, milo = true, ombreMilo = true, rire, sansCome, ex}) => {
	const X = POSTE.x;
	return <>
		{[[0, X.c1], [1, X.c2], [2, X.c3], [3, X.c4]].map(([i, x]) => <Candidat key={i} t={t} i={i} x={x} z={(i % 2) * 0.5} expr={rire ? "rire" : ex ?? (["determine", "peur", "calme", "determine"] as Pi[])[i]} a={rire ? poser(rireVif(t, i * 2.1)) : undefined} />)}
		{!sansCome && <>
			<Perso4 nom="Come" {...COME} pos={[X.come, 0, 0]} lacet={180} t={t} ampl={0.4} expr={rire ? "rire" : "mepris"} a={rire ? poser(rireVif(t, 4.4, {manière: "pointe"})) : pose("brasCroises", t)} humeur="fier" />
			<Perso4 nom="Ami1" {...AMI_A} pos={[X.ami1, 0, 0.4]} lacet={178} t={t + 1} ampl={0.4} expr={rire ? "rire" : "moqueur"} a={rire ? poser(rireVif(t, 6.1)) : pose("repos", t)} />
			<Perso4 nom="Ami2" {...AMI_B} pos={[X.ami2, 0, -0.3]} lacet={184} t={t + 2} ampl={0.4} expr={rire ? "rire" : "moqueur"} a={rire ? poser(rireVif(t, 8.3, {manière: "genou"})) : pose("repos", t)} />
		</>}
		{milo && <SansOmbre actif={!ombreMilo}><MiloM t={t} p={[X.milo, 0, 0]} lacet={180} expr={ex ?? "determine"} humeur="tendu" /></SansOmbre>}
	</>;
};
const P18 = (t: number): Perso4Props => ({nom: "Mi", ...MILO, pos: [POSTE.x.milo, 0, 0], lacet: 180, t, ampl: 0.4, a: {...pose("repos", t), brasD: [50, -18, 82, 18, -40], brasG: [8, 8, 12], cou: [10, 0, 0]}});
const H18 = paume(P18(0), 0.4, 0.6);
const Etincelle: React.FC<{p: Perso4Props; age: number}> = ({p, age}) => age < 0 ? null : <Lumiere5 p={paume(p, 0.4, 0.6)} age={age} dur={6} forme="etoile" s={0.32} lumiere={11} />;

const P3 = (t: number): Perso4Props => ({nom: "Mi", ...MILO, pos: [0.4, 0, ZF + 11.6], lacet: 0, t, ampl: 0.3, expr: "triste", a: {...pose("repos", t), brasD: [50, -18, 82, 18, -40], brasG: [8, 6, 14]}});
const H3 = paume(P3(0), 0.55, 0.12);
const propsMilo7 = (t: number, serre = false): Perso4Props => ({nom: "Mi", ...MILO, pos: MILO_CHAMP, lacet: 0, t, ampl: 0.4, a: {...pose("repos", t), brasD: [50, -18, serre ? 98 : 82, 18, serre ? -66 : -40], brasG: [6, 6, 10]}});
const H7 = paume(propsMilo7(0), 0.55, 0.1);
// ---------------------------------------------------------------- v1 : temps clés
const T_O = [0, M(0, "monde") - 0.05, M(0, "jamais") - 0.05, M(0, "lumière") - 0.28];
const T_LANT = 0.32, T_SOUFFLE = M(0, "monde") + 0.1;
const T_JET = M(1, "jeté") - 0.07, T_SOL = T_JET + 0.5;
const T_CLAQUE = M(4, "ouvert") - 0.04;
const T_BLESSE = M(9, "brûlé") - 0.05;
const T_LAME = M(10, "Une") - 0.1, T_COUPE = M(10, "lame") + 0.14;
/** 10a : poing serré devant la poitrine (la lumière durcit), puis l'épée jaillit vers le haut sur « Une lame », tenue en garde. */
const propsLame = (t: number): Perso4Props => {
	const k = lis(k01(t, T_LAME - 0.5, T_LAME - 0.05)), s = lis(k01(t, T_LAME - 0.05, T_LAME + 0.2));
	return {nom: "Mi", ...MILO, pos: MILO_CHAMP, lacet: 180, t, ampl: 0.3, ouverts: t > T_LAME - 0.3, expr: t < T_LAME - 0.1 ? "determine" : "colere",
		a: {...pose("repos", t), brasD: [mx(22, 14, k) - 8 * s * (1 - s) * 4, mx(16, 56, k), mx(84, 74, k), mx(6, -24, k), 0], brasG: [12, 8, 20], taille: [mx(4, 0, k), 0, 0], cou: [mx(10, 4, k), mx(0, -14, k), 0]}};
};
/** 10b : déjà armé haut à la coupe du plan, tranche en diagonale sur l'épouvantail (impact à `T_COUPE`), suivi. */
const propsCoup = (tt: number): Perso4Props => {
	const t = tt - T_COUPE + 1.0, arme = lis(k01(t, 0.1, 0.88)), coup = k01(t, 0.88, 1.08), cc = 1 - Math.pow(1 - coup, 2.4), r = lis(k01(t, 1.3, 1.9));
	const lever = coup > 0 ? mx(160, 28, cc) : mx(40, 160, arme), ecart = coup > 0 ? mx(30, -34, cc) : mx(0, 30, arme), coude = coup > 0 ? mx(50, 6, cc) : mx(60, 50, arme);
	return {nom: "Mi", ...MILO, pos: [1.7, 0, 102.4], lacet: -90, t: tt, ampl: 0.3, expr: "colere",
		a: {...pose("repos", tt), brasD: [mx(lever, 40, r * 0.3), mx(ecart, -20, r * 0.3), coude, 0, 0], brasG: [mx(14, 30, cc), mx(8, 20, cc), 40], taille: [mx(-6 * arme, 16, cc), mx(-10 * arme, 14, cc), 0], cou: [mx(0, 10, cc), 0, 0], racine: [0, mx(0, 6, cc), 0]}};
};
const TOURNE_10A = Number((getInputProps() as {tourne?: number}).tourne ?? -22);
const MAT_ECLAT = matFX({teintes: ["#ffffff", "#fff0b0", "#ffc040"], coord: "facette", emissif: [2.6, 1.8, 1.3]});
const SAUTS = [M(11, "sautais") - 0.05, M(11, "lanterne") + 0.1, M(11, "lanterne", 0, 1) + 0.12, M(11, "vite") - 0.15, M(11, "éclair") - 0.25];
const T_MUR = L(13) - 0.02, T_MAIN = M(13, "ombre") - 0.25;
const T_YEUX = L(14) + 0.1, T_NON = L(15) - 0.12;
const T_ETINCELLE = M(18, "étincelle") - 0.15;
const TOUX_25 = L(25) + 0.12;

// ---------------------------------------------------------------- plans
const PLANS: Plan[] = [
	// ======================================== A. ouverture en rafale (ligne 0) : quatre inserts de 0,5 s
	{n: "o1", t: T_O[0], lieu: VG, vue: {de: [3.6, 4.7, 59.6], vers: [-5.6, 5.2, 49.4], a: [3.0, 4.8, 58.0], aVers: [-5.8, 5.3, 49.4], fov: 50, flou: 2}, sujet: [ALLUMEUR_P[0], 4.7, ALLUMEUR_P[2]], rayon: 3, ecl: {...ECL_REF.villeSoir, ...PEAU_FONCEE, forcePerso: 1.5},
		jeu: ({t}) => {
			const u = t - T_LANT, p = propsVif({nom: "Al", ...ALLUMEUR, pos: ALLUMEUR_P, lacet: -38, t, ampl: 0.3, expr: [[0, "vide"], [T_LANT + 0.3, "endormi"]], a: lancerLumiere(u, {variante: "pichenette"}), humeur: "las", vif: 0.6, parties: VIF.souffle});
			const doigt = paume(p, 0.1, -0.35), k = lis(k01(t, T_LANT, T_LANT + 0.2));
			const s: V3 = [mx(doigt[0], CAGE[0], k), mx(doigt[1], CAGE[1], k) + Math.sin(k * Math.PI) * 0.5, mx(doigt[2], CAGE[2], k)];
			return <>
				<PersoVif4 {...p} vif={0} />
				<LanterneRue5 p={LANT_P} on={lis(k01(t, T_LANT + 0.18, T_LANT + 0.3))} t={t} />
				{u > -0.02 && u < 0.26 && <Lumiere5 p={s} age={u + 0.02} dur={0.4} forme="etoile" s={0.14} lumiere={10} />}
				<LanternesRue t={t} />
			</>;
		}},
	// o2 : l'élève de feu souffle la lueur du gamin, en riant (profil, face à face)
	{n: "o2", t: T_O[1], lieu: VG, vue: {de: [1.0, 4.6, 68.0], vers: [1.6, 3.8, 46.4], a: [1.3, 4.4, 64.0], aVers: [1.6, 3.8, 46.4], fov: 34, flou: 1}, sujet: [1.5, 4.0, 46.4], rayon: 3.5, ecl: {...ECL_REF.villeSoir, forcePerso: 1.5},
		jeu: ({t}) => {
			const k = lis(k01(t, T_SOUFFLE - 0.35, T_SOUFFLE - 0.05));
			return <>
				<Perso4 nom="Gamin" {...GAMIN} pos={[4.2, 0, 46.4]} lacet={-90} t={t} ampl={0.4} expr={t < T_SOUFFLE ? "sourire" : "triste"} a={{...pose("repos", t), brasD: [66, -6, 58, 0, -30], brasG: [20, 8, 30]}} humeur="joyeux" vif={0.7} parties={VIF.haut} />
				<Perso4 nom="Fe" {...ELEVE_FEU} pos={[-1.0, 0, 46.4]} lacet={90} t={t} ampl={0.4} expr="rire" a={{...pose("repos", t), taille: [18 * k, 0, 0], cou: [24 * k, 0, 0], brasD: [10, 12, 20], brasG: [10, 12, 20]}} humeur="joyeux" vif={0.6} parties={VIF.haut} />
				{t < T_SOUFFLE && <Lumiere5 p={[1.6, 3.55, 46.4]} age={t - T_SOUFFLE + 1.2} dur={3} forme="etoile" s={0.13 * (1 - 0.6 * k)} lumiere={7} />}
				{t > T_SOUFFLE && <Poussiere5 p={[1.6, 3.5, 46.4]} age={t - T_SOUFFLE} rayon={0.5} n={4} taille={0.3} c="#6a6a78" />}
				<LanternesRue t={t} />
			</>;
		}},
	// o3 : insert main sous la pluie : la lueur minuscule s'éteint (cour)
	{n: "o3", t: T_O[2], lieu: CO, vue: {de: [3.8, 5.0, ZF + 20.5], vers: [0.2, 3.6, ZF + 12.0], a: [3.2, 4.8, ZF + 19.2], aVers: [0.2, 3.6, ZF + 12.0], fov: 36, flou: 2}, sujet: [0.4, 4.3, ZF + 11.6], rayon: 2.6, ecl: {forcePerso: 0.9, etal: {expo: 1.1}},
		jeu: ({t}) => {
			const p = P3(t);
			const T = M(0, "jamais") + 0.28;
			return <><Perso4 {...p} vif={0.4} parties={VIF.souffle} />{t < T + 0.1 && <Lumiere5 p={paume(p, 0.55, 0.12)} age={t - T + 0.9} dur={1.1} forme="etoile" s={0.3} lumiere={8} />}<Averse t={t} c={[0.4, 9, ZF + 13]} /></>;
		}},
	// o4 : Milo de dos face à la ville, sa lueur dans la paume
	{n: "o4", t: T_O[3], lieu: TE, vue: {de: [11.0, 6.0, -15.0], vers: [3.0, 3.6, -20.5], a: [10.0, 5.8, -16.0], aVers: [2.6, 3.5, -20.6], fov: 46, flou: 0}, sujet: [3, 4.6, -19.4], rayon: 3,
		jeu: ({t}) => {
			const p: Perso4Props = {nom: "Mi", ...MILO, pos: [3, 0, -19.4], lacet: 190, t, ampl: 0.4, a: {...pose("repos", t), brasD: [50, -8, 70, 10, -30], brasG: [6, 6, 10]}};
			return <><Perso4 {...p} expr="determine" regard={[0, -0.4]} humeur="tendu" /><Lumiere5 p={paume(p, 0.55, 0.12)} age={t - T_O[3] + 0.5} dur={20} forme="etoile" s={0.14} lumiere={12} /></>;
		}},
	// ======================================== B. rappel (ligne 1)
	{n: "1a", t: L(1) - 0.04, lieu: S, vue: {de: [9.7, 4.6, -17.3], vers: [0, 3.95, -22], a: [9.1, 4.5, -17.6], aVers: [0, 3.95, -22], fov: 34, flou: 6}, sujet: [0, 3.95, -22], rayon: 2, ecl: {force: 0.8},
		jeu: ({t}) => <Perso4 nom="Mi" {...MILO} pos={[-1.5, 0, -18.9]} lacet={180} t={t} ampl={0.4} expr="fermes" humeur="tendu" a={{...pose("repos"), brasD: [84, -2, 6, 0, -30], taille: [4, 0, 6]}} parties={VIF.haut} />},
	{n: "1b", t: M(1, "on") - 0.12, lieu: CO, vue: {de: [2.8, 1.3, ZF + 21], vers: [0, 3.2, ZF], a: [3.2, 1.0, ZF + 22.5], aVers: [0, 2.2, ZF + 6], fov: 46, flou: 0, penche: -3}, sujet: [0, 3, ZF + 8], rayon: 6, chocs: [T_SOL], ecl: {etal: {expo: 1.05}},
		jeu: ({t}) => <><PorteChaude t={t} tj={T_JET} /><JeteCorps t={t} tj={T_JET} ts={T_SOL} p0={[0, 3.4, ZF + 2.4]} pa={[0.4, 0, ZF + 10.6]} tenue={MILO} nom="Mi" /><Averse t={t} /></>},
	// ======================================== C. la recherche (lignes 2-3)
	{n: "2a", t: L(2) - 0.05, lieu: VG, vue: {de: [0.4, 4.2, 35.5], vers: [0, 4.8, 49], a: [0.2, 4.4, 38.5], aVers: [0, 4.8, 49], fov: 46, flou: 0}, sujet: [0, 4.8, 46], rayon: 6, ecl: {...NUIT_RUE, forcePerso: 1.5},
		jeu: ({t}) => <><Rue t={t} />{[-1, 1].map((c, i) => <Garde key={c} t={t} p={[c * 2.4, 0, 62 - (t - L(2) + 0.05) * 3.6 - i * 1.2]} lacet={180} tenue={i ? GARDE_N2 : GARDE_N1} g={i} />)}</>},
	{n: "2b", t: M(2, "cherchent") - 0.05, lieu: VG, vue: {de: [-5.0, 5.6, 44.2], vers: [AVIS_P[0], 5.0, AVIS_P[2]], a: [-3.8, 5.4, 43.0], aVers: [AVIS_P[0], 5.0, AVIS_P[2]], fov: 32, flou: 0}, sujet: [AVIS_P[0], 5.2, AVIS_P[2]], rayon: 3, ecl: {...NUIT_RUE, forcePerso: 1.3},
		jeu: ({t}) => <><Rue t={t} /><PanneauAffiche p={AVIS_P} ry={-Math.PI / 2} feuille="avis" t={t} vent={0.5} /></>},
	{n: "2c", t: M(2, "éteint") - 0.1, lieu: VG, vue: gros([3.6, 4.8, 40.4], 206, 10, {flou: 4, pas: 1.2, fov: 44, tourne: -4}), sujet: [3.6, 4.8, 40.4], rayon: 2.6, ecl: {...NUIT_RUE, forcePerso: 1.6},
		jeu: ({t}) => <><Rue t={t} /><PanneauAffiche p={AVIS_P} ry={-Math.PI / 2} feuille="avis" t={t} vent={0.5} />
			<Garde t={t} p={[3.6, 0, 40.4]} lacet={160} tenue={GARDE_N1} expr="colere" torche={false} g={2} a={{...pose("repos", t), brasD: [96, 6, 10, 0, 0], brasG: [20, 6, 30]}} />
			<Garde t={t} p={[1.2, 0, 44.4 - (t - M(2, "éteint")) * 1.0]} lacet={190} tenue={GARDE_N2} g={3} /></>},
	{n: "3a", t: L(3) - 0.04, lieu: VG, vue: gros([0.2, 4.9, 44], 180, 8.6, {flou: 5, pas: 1.4, fov: 34, dy: -0.3}), sujet: [0.2, 4.7, 44], rayon: 2.5, ecl: {...NUIT_RUE, forcePerso: 1.6},
		jeu: ({t}) => {
			const k = lis(k01(t, M(3, "moi") - 0.1, M(3, "moi") + 0.15));
			return <><Rue t={t} />
				<MiloM t={t} p={[0.2, 0, 44]} lacet={180} expr={[[0, "peur"], [M(3, "moi") - 0.05, "determine"]]} a={{...pose("repos", t), cou: [30 * (1 - k), 0, 0], taille: [6 * (1 - k), 0, 0], brasD: [20, 14, 30], brasG: [20, 14, 30]}} humeur="tendu" />
				<Garde t={t} p={[-2.4, 0, 49 - (t - L(3)) * 4.2]} lacet={180} tenue={GARDE_N1} g={4} />
				<Garde t={t} p={[3.0, 0, 38 + (t - L(3)) * 4.2]} lacet={0} tenue={GARDE_N2} g={5} /></>;
		}},
	// ======================================== D. la mère, le guérisseur (ligne 4)
	{n: "4a", t: L(4) - 0.1, lieu: CH, vue: gros([MERE_C[0], 5.0, MERE_C[2]], -44, 10.5, {flou: 5, pas: 1.4, dy: -0.4}), sujet: [MERE_C[0], 5.0, MERE_C[2]], rayon: 2.4, chocs: [L(4) + 0.95], ecl: {forcePerso: 0.7},
		jeu: ({t}) => <MereToux t={t} tt={L(4) + 0.95} dur={0.8} />},
	{n: "4b", t: M(4, "guérisseur") - 0.08, lieu: VG, vue: {de: [4.4, 4.8, 6.0], vers: [0.2, 4.0, -8.6], a: [3.6, 4.7, 4.2], aVers: [0.2, 4.0, -8.8], fov: 48, flou: 0}, sujet: [0.2, 4.4, -7.0], rayon: 5, chocs: [T_CLAQUE], ecl: {...NUIT_RUE, forcePerso: 1.5},
		jeu: ({t}) => {
			const ouv = t < T_CLAQUE - 0.3 ? lis(k01(t, M(4, "guérisseur"), M(4, "guérisseur") + 0.3)) * 0.35 : t < T_CLAQUE ? 0.35 : 0;
			const ou2 = t < T_CLAQUE ? ouv : 0;
			return <><Rue t={t} /><MaisonGuerisseur p={GUERIS_P} porte={t < T_CLAQUE - 0.06 ? ou2 : ou2 * Math.max(0, 1 - (t - T_CLAQUE + 0.06) / 0.06)} t={t} />
				<MiloM t={t} p={[0.2, 0, -6.2]} lacet={180} expr={[[0, "determine"], [T_CLAQUE, "choque"]]} a={t < T_CLAQUE ? {...pose("repos", t), brasD: [30, 6, 30]} : poser(recul(t - T_CLAQUE + 0.05, 3))} humeur="tendu" />
				<Poussiere5 p={[0, 0.3, -9.5]} age={t - T_CLAQUE} rayon={3.6} n={9} taille={0.8} c="#b8a486" /></>;
		}},
	{n: "4c", t: M(4, "porte") - 0.1, lieu: VG, vue: gros([0.2, 4.7, -8.1], 8, 9, {flou: 5, pas: 1.2, fov: 34, dy: 0.1}), sujet: [0.2, 4.7, -8.1], rayon: 2.4, ecl: {...NUIT_RUE, forcePerso: 1.7},
		jeu: ({t}) => <><Rue t={t} /><MaisonGuerisseur p={GUERIS_P} porte={0} t={t} /><MiloM t={t} p={[0.2, 0, -8.1]} lacet={mx(180, 12, lis(k01(t, T_CLAQUE + 0.1, T_CLAQUE + 0.5)))} expr="malheureux" a={{...pose("repos", t), cou: [14, 0, 0]}} humeur="triste" /></>},
	// ======================================== E. l'affiche (lignes 5-6)
	{n: "5a", t: L(5) - 0.04, lieu: VG, vue: {de: [-3.2, 4.6, 45.0], vers: [3.6, 5.0, 64.0], a: [-2.6, 4.8, 48.0], aVers: [4.2, 5.1, 67.0], fov: 46, flou: 0}, sujet: [2, 4.8, 62], rayon: 6, ecl: {...ECL_REF.villeJour, forcePerso: 1.4},
		jeu: ({t}) => <><PanneauAffiche p={AFFICHE_P} ry={-Math.PI / 2} feuille="tournoi" t={t} vent={0.6} /><MiloM t={t} p={[2.2, 0, 53.5 + (t - L(5)) * 2.8]} lacet={0} expr="determine" a={pose("marcher", t, {vitesse: 0.9})} /></>},
	{n: "5b", t: M(5, "lu") - 0.3, lieu: VG, vue: gros([2.2, 4.8, 64.4], 100, 6.8, {flou: 5, pas: 0.8, fov: 38, dy: 0.3}), sujet: [2.2, 4.8, 64.4], rayon: 2.5, ecl: {...ECL_REF.villeJour, forcePerso: 1.7},
		jeu: ({t}) => <><PanneauAffiche p={AFFICHE_P} ry={-Math.PI / 2} feuille="tournoi" t={t} vent={0.6} /><MiloM t={t} p={[2.2, 0, 64.4]} lacet={70} expr="surpris" a={{...pose("repos", t), cou: [-4, 20, 0]}} regard={[0.7, 0.3]} humeur="tendu" /></>},
	{n: "5c", t: M(5, "tournoi") - 0.2, lieu: VG, vue: {de: [-4.6, 5.4, 66.0], vers: [AFFICHE_P[0], 5.0, AFFICHE_P[2]], a: [-2.8, 5.2, 67.0], aVers: [AFFICHE_P[0], 5.0, AFFICHE_P[2]], fov: 30, flou: 0}, sujet: [AFFICHE_P[0], 5.2, AFFICHE_P[2]], rayon: 3, ecl: {...ECL_REF.villeJour, forcePerso: 1.2},
		jeu: ({t}) => <PanneauAffiche p={AFFICHE_P} ry={-Math.PI / 2} feuille="tournoi" t={t} vent={0.7} />},
	{n: "6a", t: L(6) - 0.02, lieu: VG, vue: {de: [-4.6, 5.4, 66.0], vers: [AFFICHE_P[0], 5.0, AFFICHE_P[2]], a: [-3.2, 5.2, 66.6], aVers: [AFFICHE_P[0], 5.0, AFFICHE_P[2]], fov: 27, flou: 0}, sujet: [AFFICHE_P[0], 5.0, AFFICHE_P[2]], rayon: 3, ecl: {...ECL_REF.villeJour, forcePerso: 1.2},
		jeu: ({t}) => <PanneauAffiche p={AFFICHE_P} ry={-Math.PI / 2} feuille="tournoi" t={t} vent={0.25} />},
	{n: "6b", t: M(6, "tu", 0, 1) - 0.1, lieu: VG, vue: gros([2.2, 4.6, 64.4], -20, 8.5, {flou: 5, pas: 1.3, fov: 34, dy: 0.2}), sujet: [2.2, 4.6, 64.4], rayon: 2.4, ecl: {...ECL_REF.villeJour, forcePerso: 1.7},
		jeu: ({t}) => {
			const k = lis(k01(t, M(6, "prends") - 0.1, M(6, "prends") + 0.2));
			return <><PanneauAffiche p={AFFICHE_P} ry={-Math.PI / 2} feuille="tournoi" t={t} vent={0.6} /><MiloM t={t} p={[2.2, 0, 64.4]} lacet={20} expr={[[0, "determine"], [M(6, "prends"), "colere"]]} a={{...pose("repos", t), brasD: [mx(14, 54, k), 8, mx(20, 118, k), 0, 0], cou: [-4, 0, 0]}} humeur="tendu" /></>;
		}},
	// ======================================== F. l'entraînement, la nuit hors des murs (lignes 7-13)
	{n: "7a", t: L(7) - 0.04, lieu: VG, vue: gros([MILO_CHAMP[0], 3.9, MILO_CHAMP[2]], 8, 10, {flou: 5, pas: 1.2, fov: 36, dy: 0.1}), sujet: [MILO_CHAMP[0], 4.5, MILO_CHAMP[2]], rayon: 2.4, ecl: {...NUIT_CHAMP, forcePerso: 1.6},
		jeu: ({t}) => <><ChampNuit t={t} /><Milo7 t={t} etoile={0.1} /></>},
	{n: "7b", t: M(7, "que") - 0.12, lieu: VG, vue: {de: [H7[0] + 1.4, H7[1] + 1.6, H7[2] + 7.0], vers: H7, a: [H7[0] + 1.0, H7[1] + 1.2, H7[2] + 5.8], aVers: H7, fov: 30, flou: 3}, sujet: H7, rayon: 1.6, ecl: {...NUIT_CHAMP, forcePerso: 1.0},
		jeu: ({t}) => <><ChampNuit t={t} /><Milo7 t={t} etoile={0.075} /></>},
	{n: "8a", t: L(8) - 0.04, lieu: VG, vue: gros([MILO_CHAMP[0], 4.2, MILO_CHAMP[2]], -22, 8.0, {flou: 5, pas: 1.4, fov: 34, dy: -0.2}), sujet: [MILO_CHAMP[0], 4.4, MILO_CHAMP[2]], rayon: 2.4, ecl: {...NUIT_CHAMP, forcePerso: 1.6},
		jeu: ({t}) => {
			const k = lis(k01(t, L(8) + 0.2, L(8) + 0.75));
			const p: Perso4Props = {nom: "Mi", ...MILO, pos: MILO_CHAMP, lacet: 0, t, ampl: 0.4, a: {...pose("repos", t), brasD: [54, -4, 76 + 18 * k, 10, -40 - 20 * k], brasG: [6, 6, 10], taille: [4 * k, 0, 0]}};
			return <><ChampNuit t={t} /><Perso4 {...p} expr={k > 0.3 ? "douleur" : "determine"} regard={[0, -0.4]} humeur="tendu" parties={VIF.haut} />
				<Lumiere5 p={paume(p, 0.55, 0.1)} age={t - L(8) + 0.4} dur={30} forme="rayons" s={mx(0.2, 0.11, k)} n={14} lumiere={10 + 4 * k} /><Etincelles5 p={paume(p, 0.55, 0.1)} age={t - L(8) - 0.3} n={12} vitesse={4} dur={0.8} /></>;
		}},
	{n: "8b", t: M(8, "chaque") - 0.02, lieu: VG, vue: {de: [-6.5, 5.0, 114], vers: [0.5, 4.0, 100], a: [-5.5, 5.2, 112], aVers: [0.5, 4.2, 100], fov: 44, flou: 0}, sujet: [0, 4.5, 100], rayon: 3, ecl: {...NUIT_CHAMP, forcePerso: 1.4},
		jeu: ({t}) => <><ChampNuit t={t} /><Milo7 t={t} etoile={0.15} serre /></>},
	// ligne 9 : elle brûle la main (éclat blanc, il secoue la main)
	{n: "9a", t: L(9) - 0.04, lieu: VG, vue: gros([MILO_CHAMP[0], 4.2, MILO_CHAMP[2]], 28, 8.2, {flou: 5, pas: 1.0, fov: 34, dy: -0.1}), sujet: [MILO_CHAMP[0], 4.4, MILO_CHAMP[2]], rayon: 2.4, chocs: [T_BLESSE], ecl: {...NUIT_CHAMP, forcePerso: 1.2},
		jeu: ({t}) => {
			const p: Perso4Props = {nom: "Mi", ...MILO, pos: MILO_CHAMP, lacet: 0, t, ampl: 0.3, a: t < T_BLESSE ? {...pose("repos", t), brasD: [54, -4, 92, 10, -60], brasG: [6, 6, 10]} : {...pose("repos", t), brasD: [64 + 18 * Math.sin(t * 40), -4, 72 + 20 * Math.sin(t * 38), 0, 20 * Math.sin(t * 44)], brasG: [18, 8, 30], taille: [8, 0, 0]}};
			return <><ChampNuit t={t} /><Perso4 {...p} expr={t < T_BLESSE ? "determine" : "douleur"} humeur="tendu" parties={VIF.haut} />
				{t > T_BLESSE - 0.02 && <><Lumiere5 p={paume(p, 0.55, 0.1)} age={t - T_BLESSE} dur={0.9} forme="rayons" s={1.1} n={26} lumiere={16} /><Etincelles5 p={paume(p, 0.55, 0.1)} age={t - T_BLESSE} n={32} vitesse={10} /></>}</>;
		}},
	{n: "9b", t: M(9, "main") - 0.3, lieu: VG, vue: gros([MILO_CHAMP[0], 4.6, MILO_CHAMP[2]], -8, 8.8, {flou: 5, pas: 1.2, fov: 34}), sujet: [MILO_CHAMP[0], 4.6, MILO_CHAMP[2]], rayon: 2.4, ecl: {...NUIT_CHAMP, forcePerso: 1.7},
		jeu: ({t}) => <><ChampNuit t={t} /><MiloM t={t} p={MILO_CHAMP} lacet={0} expr="douleur" a={{...pose("repos", t), brasD: [64 + 16 * Math.sin(t * 36), -4, 80, 0, 0], brasG: [18, 8, 30], taille: [10, 0, 0], cou: [12, 0, 0]}} parties={VIF.haut} /></>},
	// ligne 10 : la lumière devient dure, une lame ; il tranche un épouvantail (épée de lumière `EpeeLumiere`, 17/12/2026)
	{n: "10a", t: L(10) - 0.04, lieu: VG, vue: gros([0.9, 5.3, 100], 160, 11.4, {fov: 40, flou: 4, pas: 1.0, dy: -0.6}), sujet: [0, 4.7, 100], rayon: 3, ecl: {...NUIT_CHAMP, forcePerso: 1.4},
		jeu: ({t}) => {
			const p = propsLame(t);
			return <><ChampNuit t={t} />
				<Perso4 {...p} humeur="tendu" parties={VIF.souffle} objetD={<EpeeLumiere age={t - T_LAME} variante="etoile" angle={0} roule={90} tourne={TOURNE_10A} lumiere={18} />} />
			</>;
		}},
	{n: "10b", t: M(10, "lame"), lieu: VG, vue: {de: [-7.5, 4.2, 89.5], vers: [0, 4.6, 102.6], a: [-7.0, 4.3, 90.3], aVers: [0, 4.6, 102.6], fov: 40, flou: 0}, sujet: [0, 4.4, 102.5], rayon: 4, chocs: [T_COUPE], ecl: {...NUIT_CHAMP, forcePerso: 1.4},
		jeu: ({t}) => {
			const cut = k01(t, T_COUPE, T_COUPE + 0.7);
			return <><ChampNuit t={t} /><Epouvantail p={[-1.8, 0, 102.6]} ry={Math.PI} cut={cut} t={t} />
				<Perso4 {...propsCoup(t)} humeur="tendu" parties={VIF.haut} objetD={<EpeeLumiere age={Math.max(t - T_LAME, 0.6)} variante="etoile" angle={30} />} />
				<TraineeEpee histoire={(dt) => repereMain4(propsVif({...propsCoup(t - dt), humeur: "tendu", parties: VIF.haut}), -1)} t={t} variante="etoile" angle={30} />
				{t > T_COUPE - 0.02 && <><Etincelles5 p={[-1.2, 4.2, 102.6]} age={t - T_COUPE} n={30} vitesse={10} c="#ffe08a" /><Eclats5 p={[-1.2, 4.0, 102.6]} age={t - T_COUPE} n={10} vitesse={7} taille={0.16} mat={MAT_ECLAT} />
					<Poussiere5 p={[-1.4, 3.9, 102.6]} age={t - T_COUPE} rayon={1.8} n={6} taille={0.5} c="#d8c890" /></>}</>;
		}},
	// ligne 11 : de lanterne en lanterne, plus vite qu'un éclair
	{n: "11a", t: M(11, "cinquième") - 0.06, lieu: VG, vue: {de: [0, 5.6, 87], vers: [-2, 4.0, 104], a: [0.6, 5.8, 88.5], aVers: [0, 4.0, 108], fov: 56, flou: 0}, sujet: null, ecl: {...NUIT_CHAMP, forcePerso: 1.2}, chocs: [SAUTS[0], SAUTS[1]],
		jeu: ({t}) => <><ChampNuit t={t} /><ChampSauts t={t} /></>},
	{n: "11b", t: M(11, "lanterne", 0, 1) - 0.18, lieu: VG, vue: {de: [-20, 7.5, 106], vers: [1, 3.5, 116], a: [-19, 8.0, 108], aVers: [1, 3.5, 120], fov: 50, flou: 0}, sujet: null, ecl: {...NUIT_CHAMP, forcePerso: 1.2}, chocs: [SAUTS[2], SAUTS[3]],
		jeu: ({t}) => <><ChampNuit t={t} /><ChampSauts t={t} /></>},
	{n: "11c", t: M(11, "éclair") - 0.45, lieu: VG, vue: gros([pied(4)[0], 4.5, pied(4)[2]], -20, 9.5, {flou: 5, pas: 1.0, fov: 36, dy: 0.1}), sujet: [pied(4)[0], 4.6, pied(4)[2]], rayon: 2.6, chocs: [SAUTS[4]], ecl: {...NUIT_CHAMP, forcePerso: 1.7},
		jeu: ({t}) => <><ChampNuit t={t} /><ChampSauts t={t} gros /></>},
	// ligne 12 : plus sa lumière brille, plus son ombre grandit
	{n: "12a", t: L(12) - 0.04, lieu: VG, vue: gros([MILO_CHAMP[0], 4.4, MILO_CHAMP[2]], 20, 12, {flou: 4, pas: 1.8, fov: 38}), sujet: [MILO_CHAMP[0], 4.5, MILO_CHAMP[2]], rayon: 2.6, ecl: {...NUIT_CHAMP, forcePerso: 1.5},
		jeu: ({t}) => <><ChampNuit t={t} /><OmbreChamp t={t} /></>},
	{n: "12b", t: M(12, "plus", 0, 1) - 0.06, lieu: VG, vue: {de: [16, 16, 122], vers: [0, 0, 98], a: [15, 20, 126], aVers: [0, 0, 94], fov: 54, flou: 0}, sujet: null, ecl: {...NUIT_CHAMP, force: 1.1},
		jeu: ({t}) => <><ChampNuit t={t} /><OmbreChamp t={t} /></>},
	{n: "12c", t: M(12, "grandissait") - 0.5, lieu: VG, vue: gros([MILO_CHAMP[0], 4.6, MILO_CHAMP[2]], -30, 9, {flou: 5, pas: 1.2, fov: 34}), sujet: [MILO_CHAMP[0], 4.6, MILO_CHAMP[2]], rayon: 2.4, ecl: {...NUIT_CHAMP, forcePerso: 1.7},
		jeu: ({t}) => <><ChampNuit t={t} /><OmbreChamp t={t} gros /></>},
	// ligne 13 : le mur s'écroule, l'ombre le retient, Milo se retourne
	{n: "13a", t: L(13) - 0.04, lieu: VG, vue: {de: [24, 3.0, 106.4], vers: [0, 5.2, 109.8], a: [23, 3.0, 107.4], aVers: [0, 5.4, 109.8], fov: 46, flou: 0}, sujet: [2, 4.6, 108.6], rayon: 5, chocs: [T_MUR + 0.7], ecl: {...NUIT_CHAMP, forcePerso: 1.6, force: 1.4},
		jeu: ({t}) => <><ChampNuit t={t} /><MurEcroule t={t} main={false} /></>},
	{n: "13b", t: M(13, "ombre") - 0.12, lieu: VG, vue: {de: [-3.4, 1.8, 100.5], vers: [0.6, 4.4, 110.0], a: [-2.6, 1.8, 101.5], aVers: [0.6, 4.8, 110.0], fov: 56, flou: 0}, sujet: [1.4, 4.6, 108.6], rayon: 5, chocs: [T_MAIN + 0.1], ecl: {...NUIT_CHAMP, forcePerso: 1.6, force: 1.4},
		jeu: ({t}) => <><ChampNuit t={t} /><MurEcroule t={t} main /></>},
	{n: "13c", t: M(13, "Toute") - 0.1, lieu: VG, vue: gros([2.0, 4.6, 108.6], 170, 8.6, {flou: 5, pas: 1.2, fov: 34, dy: 0.5}), sujet: [2.0, 4.6, 108.6], rayon: 2.4, ecl: {...NUIT_CHAMP, forcePerso: 1.7},
		jeu: ({t}) => {
			const k = lis(k01(t, M(13, "Toute") - 0.05, M(13, "Toute") + 0.3));
			return <><ChampNuit t={t} /><MurEcroule t={t} main sansMilo />
				<MiloM t={t} p={[2.0, 0, 108.6]} lacet={mx(-10, 170, k)} expr={[[0, "surpris"], [M(13, "Toute") + 0.05, "choque"]]} a={{...pose("repos", t), cou: [mx(-18, 0, k), 0, 0], brasD: [30 * k, 12, 24], brasG: [30 * k, 12, 24]}} humeur="tendu" /></>;
		}},
	// ======================================== G. l'offre (lignes 14-15) : dans le noir, derrière lui
	{n: "14a", t: L(14) - 0.04, lieu: VI, videRose: 0.5, vue: {de: [0.6, 5.6, 12.5], vers: [0, 7.6, -26], a: [0.3, 5.9, 10], aVers: [0, 8.2, -26], fov: 46, flou: 0}, sujet: [0, 4.7, 0], rayon: 2.6, ecl: {contre: {c: "#d0a0ff", i: 5}, forcePerso: 1.2},
		jeu: ({t}) => <><MiloVideA t={t} lacet={180} expr="peur" /><SixYeux t={t} t0={T_YEUX} pulse={en("orbe", t)} /></>},
	{n: "14b", t: M(14, "ta") - 0.1, lieu: VI, videRose: 0, vue: gros([0.3, 4.4, 1.0], 212, 10.5, {flou: 4, pas: 1.3, fov: 38, tourne: 4}), sujet: [0, 4.7, 0], rayon: 3, ecl: {contre: {c: "#b080ff", i: 7}, forcePerso: 1.7, cleAuto: false, cle: {c: "#ece4ff", i: 4.4, az: 25, el: 15}},
		jeu: ({t}) => <><SolLueur /><MiloVideA t={t} lacet={180} expr={[[0, "surpris"], [M(14, "ta") + 0.2, "triste"]]} regard={[0.3, 0.2]} reflet={false} /><OmbreDebout t={t} lv={lis(k01(t, M(14, "ta") - 0.1, M(14, "ta") + 0.3))} /><sprite position={[0.7, 6.0, 3.6]} scale={[14, 14, 1]}><spriteMaterial map={halo()} color="#6a38e8" transparent opacity={0.4} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></sprite></>},
	{n: "15a", t: L(15) - 0.14, lieu: VI, videRose: 0.1, vue: {de: [6.0, 8.6, -10.5], vers: [0.2, 3.6, 1.2], a: [5.4, 7.6, -9.0], aVers: [0.2, 3.8, 1.2], fov: 46, flou: 0}, sujet: [0, 4.7, 0], rayon: 2.6, ecl: {forcePerso: 1.3, cleAuto: false, cle: {c: "#ece4ff", i: 3.0, az: 25, el: 15}},
		jeu: ({t}) => {
			const k = lis(k01(t, T_NON, T_NON + 0.12)), c = lis(k01(t, T_NON + 0.05, T_NON + 0.45));
			const p: Perso4Props = {nom: "Mi", ...MILO, pos: [0, 0, 0], lacet: 180, t, a: {...pose("repos", t), brasD: [mx(76, 40, k), -8, mx(60, 100, k), 16, mx(-40, 10, k)], brasG: [6, 10, 10]}};
			return <><SolLueur /><Perso4 {...p} expr={[[0, "determine"], [T_NON, "fermes"]]} humeur="tendu" parties={VIF.haut} />
				{t < T_NON + 0.04 && <Lumiere5 p={paume(p, 0.5, 0.1)} age={t - T_YEUX + 1} dur={6} forme="etoile" s={0.16} lumiere={9} />}
				<OmbreDebout t={t} lv={1 - c} /></>;
		}},
	{n: "15b", t: T_NON + 0.34, lieu: VI, videRose: 0.5, vue: {de: [0.6, 6.4, 12.5], vers: [0, 8.2, -26], a: [0.3, 6.2, 10], aVers: [0, 8.2, -26], fov: 46, flou: 0}, sujet: [0, 4.7, 0], rayon: 2.6, ecl: {contre: {c: "#d0a0ff", i: 5}, forcePerso: 1.2},
		jeu: ({t}) => <><MiloVideA t={t} lacet={180} expr="fermes" /><SixYeux t={t} t0={T_YEUX} pulse={0} ferme={lis(k01(t, T_NON + 0.36, T_NON + 0.62))} /></>},
	// ======================================== H. l'arène, les inscriptions (lignes 16-24)
	{n: "16a", t: L(16) - 0.04, lieu: AR, vue: {de: [-6, 15, 30], vers: [0, 9, -30], a: [-4, 13.5, 20], aVers: [0, 7, -30], fov: 56, flou: 0}, sujet: null, ecl: {...SOL_PLUS},
		jeu: ({t}) => <Piste t={t} />},
	{n: "16b", t: M(16, "toute") - 0.04, lieu: AR, vue: gros([POSTE.x.milo, 4.4, 0], 200, 11.5, {flou: 5, pas: 1.8, fov: 36, dy: 0.3, tourne: 8}), sujet: [POSTE.x.milo, 4.6, 0], rayon: 3.2, ecl: {...SOL_MOINS, forcePerso: 1.4},
		jeu: ({t}) => <Fichue t={t} sansCome />},
	{n: "17a", t: L(17) - 0.06, lieu: AR, vue: gros([POSTE.x.come, 4.9, 0], 182, 10.0, {flou: 5, pas: 1.4, fov: 34, dy: 0.0, tourne: -8}), sujet: [POSTE.x.come, 4.9, 0], rayon: 2.6, ecl: {...SOL_MOINS, forcePerso: 1.6},
		jeu: ({t}) => <><Perso4 nom="Come" {...COME} pos={[POSTE.x.come, 0, 0]} lacet={180} t={t} ampl={0.3} expr={[[0, "mepris"], [M(17, "Avec"), "moqueur"]]} parle={en("come", t)} a={{...pose("brasCroises", t), cou: [mx(2, 10, k01(t, L(17), L(17, 0.4))), 18, 4]}} regard={[-0.5, -0.3]} humeur="fier" parties={VIF.tete} /><Candidat t={t} i={3} x={POSTE.x.come + 4.0} z={1.6} /></>},
	{n: "17b", t: M(17, "Avec") - 0.04, lieu: AR, vue: gros([POSTE.x.ami1 + 1.4, 4.6, 0.6], 190, 11.5, {flou: 4, pas: 1.4, fov: 38, tourne: 8}), sujet: [POSTE.x.ami1 + 1.4, 4.6, 0.6], rayon: 3.4, ecl: {...SOL_MOINS, forcePerso: 1.5},
		jeu: ({t}) => <>
			<Perso4 nom="Ami1" {...AMI_A} pos={[POSTE.x.ami1, 0, 0.4]} lacet={186} t={t + 1} ampl={0.4} expr="moqueur" a={poser(rireVif(t, 6.1, {force: 0.7}))} humeur="joyeux" />
			<Perso4 nom="Ami2" {...AMI_B} pos={[POSTE.x.ami2, 0, -0.3]} lacet={176} t={t + 2} ampl={0.4} expr="rire" a={poser(rireVif(t, 8.3, {manière: "genou"}))} humeur="joyeux" /></>},
	{n: "18b", t: M(18, "étincelle") - 0.16, lieu: AR, vue: {de: [H18[0] + 0.9, H18[1] + 0.9, H18[2] - 5.6], vers: H18, a: [H18[0] + 0.5, H18[1] + 0.6, H18[2] - 4.4], aVers: H18, fov: 26, flou: 3}, sujet: H18, rayon: 1.8, ecl: {...SOL_MOINS, forcePerso: 1.4},
		jeu: ({t}) => {const p = P18(t); return <><Perso4 {...p} expr="determine" regard={[0, -0.5]} humeur="tendu" parties={VIF.haut} /><Etincelle p={p} age={t - T_ETINCELLE} /><Candidat t={t} i={1} x={POSTE.x.c2} z={0.6} /></>;}},
	{n: "18a", t: L(18) - 0.04, lieu: AR, vue: gros([POSTE.x.milo, 3.9, 0.4], 168, 8.4, {flou: 6, pas: 1.4, fov: 34, dy: 0.2}), sujet: [POSTE.x.milo, 4.4, 0], rayon: 2.4, ecl: {...SOL_MOINS, forcePerso: 1.6},
		jeu: ({t}) => {
			const p = P18(t);
			return <><Perso4 {...p} expr={[[0, "determine"], [T_ETINCELLE + 0.1, "gene"]]} regard={[0, -0.5]} humeur="tendu" parties={VIF.haut} /><Etincelle p={p} age={t - T_ETINCELLE} /></>;
		}},
	{n: "19a", t: L(19) - 0.04, lieu: AR, vue: {de: [-3, 12, -22], vers: [-16, 14, 20], a: [-2, 11.4, -22], aVers: [-18, 14.8, 22], fov: 54, flou: 0}, sujet: null, ecl: {...SOL_MOINS},
		jeu: ({t}) => <Piste t={t} rire />},
	{n: "19b", t: M(19, "éclaté") - 0.1, lieu: AR, vue: gros([POSTE.x.come, 4.8, 0], 176, 10.5, {flou: 5, pas: 1.4, fov: 34, tourne: 6}), sujet: [POSTE.x.come, 4.8, 0], rayon: 2.6, ecl: {...SOL_MOINS, forcePerso: 1.6},
		jeu: ({t}) => <Perso4 nom="Come" {...COME} pos={[POSTE.x.come, 0, 0]} lacet={180} t={t} ampl={0.3} expr="rire" a={poser(rireVif(t, 4.4, {manière: "pointe"}))} humeur="joyeux" vif={0.6} />},
	{n: "20a", t: L(20) - 0.04, lieu: AR, vue: {de: [-3.6, 4.6, -10.8], vers: [3.0, 4.8, 0], a: [-2.2, 4.7, -9.6], aVers: [3.4, 4.8, 0], fov: 38, flou: 3}, sujet: [3.3, 4.8, 0], rayon: 4, ecl: {...SOL_MOINS, forcePerso: 1.5},
		jeu: ({t}) => <Tapote t={t} />},
	{n: "20b", t: M(20, "pendant") - 0.1, lieu: AR, vue: gros([POSTE.x.milo, 4.6, 0], 188, 8.6, {flou: 5, pas: 1.2, fov: 34}), sujet: [POSTE.x.milo, 4.6, 0], rayon: 2.4, ecl: {...SOL_MOINS, forcePerso: 1.7},
		jeu: ({t}) => <><Perso4 nom="Mi" {...MILO} pos={[POSTE.x.milo, 0, 0]} lacet={180} t={t} ampl={0.3} expr={[[0, "gene"], [M(20, "frappe"), "colere"]]} a={{...pose("repos", t), cou: [6, mx(0, -16, k01(t, L(20), L(20, 0.6))), 0], brasD: [10, 10, 20], brasG: [10, 10, 20]}} regard={[-0.5, -0.1]} humeur="tendu" parties={VIF.debout} /></>},
	{n: "21a", t: L(21) - 0.04, lieu: AR, vue: {de: [-10, 4.6, -8], vers: [-4.8, 4.9, -22], a: [-9, 4.8, -9], aVers: [-4.8, 4.9, -20], fov: 46, flou: 0}, sujet: [-4.8, 4.9, -21], rayon: 6, ecl: {...SOL_PLUS, forcePerso: 1.4},
		jeu: ({t}) => <><Dir t={t} p={[-4.8, 0, -27 + (t - L(21) + 0.04) * 4.2]} lacet={0} marche /></>},
	{n: "21b", t: M(21, "regardé") - 0.55, lieu: AR, vue: {de: [-1.4, 14, -9.5], vers: [3.2, 0, -1.2], a: [-0.6, 13, -10.5], aVers: [4.4, 0, -0.6], fov: 52, flou: 0}, sujet: null, ecl: {...SOL_MOINS, force: 1.05},
		jeu: ({t}) => <><Dir t={t} p={[mx(13, -8, k01(t, M(21, "regardé") - 0.55, L(22))), 0, -5.2]} lacet={mx(-90, -90, 0)} marche /><Fichue t={t} /></>},
	{n: "21c", t: M(21, "l'ombre") - 0.2, lieu: AR, vue: gros([1.0, 5.2, -4.6], -30, 8.6, {flou: 5, pas: 1.3, fov: 34, dy: 0.2}), sujet: [1.0, 5.2, -4.6], rayon: 2.4, ecl: {...SOL_MOINS, forcePerso: 1.5},
		jeu: ({t}) => <><Dir t={t} p={[1.0, 0, -4.6]} lacet={-30} regard={[0.2, -0.7]} expr="mepris" /><Fichue t={t} /></>},
	{n: "22a", t: L(22) - 0.08, lieu: AR, vue: gros([2.8, 5.4, -4.8], 8, 9.4, {flou: 5, pas: 1.5, fov: 34, dy: -0.2}), sujet: [2.8, 5.4, -4.8], rayon: 2.6, ecl: {...SOL_PLUS, forcePerso: 1.6},
		jeu: ({t}) => <><Dir t={t} p={[2.8, 0, -4.8]} lacet={0} parle regard={[mx(0.3, 0, k01(t, L(22), L(22, 0.3))), mx(-0.7, 0.1, k01(t, L(22), L(22, 0.25)))]} expr={[[0, "mepris"], [L(22) + 0.1, "determine"]]} lev /></>},
	{n: "22b", t: M(22, "ville") - 0.3, lieu: AR, vue: gros([POSTE.x.milo, 4.5, 0], 186, 9.0, {flou: 5, pas: 1.2, fov: 34}), sujet: [POSTE.x.milo, 4.5, 0], rayon: 2.4, ecl: {...SOL_MOINS, forcePerso: 1.7},
		jeu: ({t}) => <><MiloM t={t} p={[POSTE.x.milo, 0, 0]} lacet={180} expr={[[0, "determine"], [M(22, "ici"), "peur"]]} a={{...pose("repos", t), cou: [mx(0, 8, k01(t, M(22, "ville"), M(22, "ici"))), 0, 0]}} humeur="tendu" /></>},
	{n: "23a", t: L(23) - 0.06, lieu: AR, vue: {de: [4.0, 26, -15], vers: [4.2, 0.0, -3.4], a: [4.0, 24.5, -14], aVers: [4.2, 0.0, -3.0], fov: 46, flou: 0}, sujet: null, ecl: {...SOL_COTE, force: 1.05},
		jeu: ({t}) => <OmbresGlisse t={t} />},
	{n: "23b", t: M(23, "Côme") - 0.4, lieu: AR, vue: gros([POSTE.x.milo, 4.5, 0], 176, 8.8, {flou: 5, pas: 1.1, fov: 34, dy: 0.1}), sujet: [POSTE.x.milo, 4.5, 0], rayon: 2.4, ecl: {...SOL_MOINS, forcePerso: 1.7},
		jeu: ({t}) => <SansOmbre><MiloM t={t} p={[POSTE.x.milo, 0, 0]} lacet={180} expr="peur" a={{...pose("repos", t), taille: [-2, 0, 0], cou: [-4, 0, 0]}} humeur="tendu" vif={0.3} parties={VIF.souffle} /></SansOmbre>},
	{n: "24a", t: L(24) - 0.04, lieu: AR, vue: {de: [-9, 4.6, -12], vers: [4, 4.8, -2.4], a: [-7, 4.8, -10], aVers: [4, 4.8, -2.4], fov: 40, flou: 2}, sujet: [3, 4.8, -4], rayon: 5, ecl: {...SOL_MOINS, forcePerso: 1.4},
		jeu: ({t}) => <><Dir t={t} p={[mx(7.5, -4, k01(t, L(24) - 0.2, M(24, "rien") + 0.2)), 0, -3.6]} lacet={-90} marche regard={[0.3, -0.7]} /><Fichue t={t} ombreMilo={false} /></>},
	{n: "24b", t: M(24, "rien") - 0.12, lieu: AR, vue: {de: [9.4, 7.0, -16.5], vers: [9.1, 0.2, -7.0], a: [9.4, 6.6, -15.5], aVers: [9.1, 0.2, -6.8], fov: 38, flou: 0}, sujet: null, ecl: {...SOL_COTE, force: 1.05},
		jeu: ({t}) => <><Fichue t={t} ombreMilo={false} /><SixYeuxSol p={[9.1, 0, -7.0]} o={t > M(24, "rien") + 0.02 && t < M(24, "rien") + 0.55 ? Math.min(1, k01(t, M(24, "rien") + 0.02, M(24, "rien") + 0.1) * (1 - k01(t, M(24, "rien") + 0.44, M(24, "rien") + 0.55))) : 0} s={2.2} dir={165} /></>},
	// ======================================== I. la nuit du oui (lignes 25-28)
	{n: "25a", t: L(25) - 0.04, lieu: CH, vue: {de: [9.6, 8.0, -0.6], vers: [7.2, 3.0, -5.6], a: [9.2, 7.8, -1.2], aVers: [7.2, 3.0, -5.8], fov: 46, flou: 0}, sujet: [7.6, 3.4, -5.4], rayon: 3.6, chocs: [TOUX_25 + 0.2], ecl: {forcePerso: 0.7},
		jeu: ({t}) => <><ChaumiereLit t={t} souffre /><Couchee t={t} a={aLit(t, quinte(t, TOUX_25, 1.6), true)} expr={[[0, "triste"], [TOUX_25, "douleur"]]} quinte={quinte(t, TOUX_25, 1.6)} /><Tabouret p={[5.3, 0, -4.4]} />
			<Perso4 nom="Mi" {...MILO} pos={[5.3, 0.7, -4.4]} lacet={90} t={t} ampl={0.4} expr="peur" a={{...pose("assis", t, {sol: false}), brasD: [66, -10, 40, 0, 0], brasG: [50, -6, 50, 0, 0], taille: [14, 0, 0], cou: [-6, 20, 0]}} humeur="tendu" parties={VIF.haut} /></>},
	{n: "25b", t: M(25, "n'arrivait") - 0.2, lieu: CH, vue: {de: [9.8, 6.4, -0.2], vers: [5.6, 4.4, -4.8], a: [9.4, 6.2, -1.0], aVers: [5.6, 4.4, -5.0], fov: 42, flou: 0}, sujet: [5.4, 4.8, -4.4], rayon: 3.2, ecl: {...ECL_REF.bougie, forcePerso: 0.9},
		jeu: ({t}) => <><ChaumiereLit t={t} souffre /><Couchee t={t} a={aLit(t, quinte(t, TOUX_25, 1.6), true)} expr="douleur" /><Tabouret p={[5.3, 0, -4.4]} />
			<Perso4 nom="Mi" {...MILO} pos={[5.3, 0.7, -4.4]} lacet={90} t={t} ampl={0.4} expr={[[0, "peur"], [M(25, "respirer"), "horreur"]]} a={{...pose("assis", t, {sol: false}), brasD: [66, -10, 40, 0, 0], brasG: [50, -6, 50, 0, 0], taille: [14, 0, 0], cou: [-6, 20, 0]}} humeur="tendu" parties={VIF.haut} /></>},
	{n: "26a", t: L(26) - 0.04, lieu: CH, vue: gros([5.3, 5.2, -4.4], 35, 8.4, {flou: 5, pas: 1.0, fov: 34, dy: -0.2}), sujet: [5.3, 5.0, -4.4], rayon: 2.4, ecl: {...ECL_REF.bougie, forcePerso: 1.1},
		jeu: ({t}) => <><ChaumiereLit t={t} /><Couchee t={t} a={aLit(t, quinte(t, TOUX_25, 1.6), true)} expr="douleur" /><Tabouret p={[5.3, 0, -4.4]} />
			<Perso4 nom="Mi" {...MILO} pos={[5.3, 0.7, -4.4]} lacet={55} t={t} ampl={0.3} expr={[[0, "horreur"], [M(26, "oui") - 0.1, "fermes"]]} a={{...pose("assis", t, {sol: false}), brasD: [66, -10, 40, 0, 0], brasG: [50, -6, 50, 0, 0], taille: [5, 0, 0], cou: [mx(-8, 2, k01(t, L(26), L(26, 0.8))), 20, 0]}} humeur="triste" parties={VIF.haut} /></>},
	{n: "27a", t: L(27) - 0.04, lieu: CH, vue: {de: [3.0, 6.0, 6.4], vers: [0.6, 4.6, -8], a: [1.6, 5.8, 5.6], aVers: [-1.4, 4.6, -8], fov: 48, flou: 0}, sujet: null, ecl: {...ECL_REF.bougie, force: 1.0},
		jeu: ({t}) => <><ChaumiereLit t={t} /><Couchee t={t} a={aLit(t, 0, true)} expr="douleur" /><Tabouret p={[5.3, 0, -4.4]} /><MiloAssis t={t} /><OmbreMur t={t} /></>},
	{n: "27b", t: M(27, "glissé") - 0.14, lieu: TE, vue: {de: [4.0, 7.0, -17], vers: [-0.5, -5.5, -56], a: [3.4, 7.8, -19], aVers: [-0.5, -6.0, -66], fov: 50, flou: 0}, sujet: null, ecl: {...ECL_REF.toitNuit, force: 1.0},
		jeu: ({t}) => <OmbreToits t={t} />},
	{n: "27c", t: M(27, "couchée") - 0.4, lieu: CH, vue: {de: [3.2, 8.2, -2.6], vers: [8.3, 2.8, -5.4], a: [3.8, 8.0, -3.0], aVers: [8.3, 2.8, -5.6], fov: 46, flou: 0}, sujet: [8.3, 3.0, -5.4], rayon: 3.4, ecl: {forcePerso: 0.7},
		jeu: ({t}) => {
			const c = lis(k01(t, M(27, "couchée") - 0.35, M(27, "couchée") + 0.45));
			return <><ChaumiereLit t={t} /><Couchee t={t} a={aLit(t, 0, false)} expr={[[0, "douleur"], [M(27, "couchée") + 0.3, "endormi"]]} />
				<OmbrePlate tenue={MILO} p={[mx(0.5, 8.3, c), 3.5, -4.2]} dir={180} long={0.86} large={1.05} a={pose("repos")} t={t} nom="OmbreLit" /></>;
		}},
	{n: "28a", t: L(28) - 0.04, lieu: CH, vue: {de: [10.2, 9.0, 4.0], vers: [6.8, 3.0, -5.0], a: [9.8, 8.6, 3.2], aVers: [6.8, 3.0, -5.2], fov: 50, flou: 0}, sujet: [7.0, 3.6, -5.0], rayon: 3.4, ecl: {...AUBE, forcePerso: 0.8},
		jeu: ({t}) => <><ChaumiereLit t={t} /><Couchee t={t} a={aLit(t, 0, false)} expr="endormi" /><Tabouret p={[5.3, 0, -4.4]} />
			<Perso4 nom="Mi" {...MILO} pos={[5.3, 0.7, -4.4]} lacet={90} t={t * 0.4} ampl={0.2} expr="endormi" a={{...pose("assis", t, {sol: false}), brasD: [66, -10, 40, 0, 0], brasG: [50, -6, 50, 0, 0], taille: [30, 0, 0], cou: [26, 20, 0]}} parties={VIF.souffle} vif={0.3} /></>},
	// ======================================== J. le prix (lignes 29-32)
	// ---- le matin : la mère assise sur la chaise (la bougie à côté d'elle, sur la table), caméra du côté opposé à la bougie
	{n: "29a", t: L(29) - 0.04, lieu: CH, vue: gros([CHAISE[0], 5.0, CHAISE[2]], 40, 10.5, {flou: 4, pas: 1.6, dy: 0.4, fov: 40}), sujet: [CHAISE[0], 5.0, CHAISE[2]], rayon: 2.6, ecl: {forcePerso: 0.7},
		jeu: ({t}) => <MatinMere t={t} t0={M(29, "allumé") + 0.1} /> },
	{n: "29b", t: M(29, "oiseau") - 0.4, lieu: CH, vue: gros([CHAISE[0], 5.0, CHAISE[2]], 40, 9.0, {flou: 4, pas: 1.0, dy: 0.5, fov: 36}), sujet: [CHAISE[0], 5.0, CHAISE[2]], rayon: 2.6, ecl: {forcePerso: 0.7},
		jeu: ({t}) => <MatinMere t={t} t0={-9} /> },
	{n: "30a", t: L(30) - 0.04, lieu: CH, vue: gros([CHAISE[0], 5.0, CHAISE[2]], 40, 8.0, {flou: 4, pas: 1.0, dy: 0.5, fov: 32}), sujet: [CHAISE[0], 5.0, CHAISE[2]], rayon: 2.4, ecl: {forcePerso: 0.7},
		jeu: ({t}) => <MatinMere t={t} t0={-9} sourire /> },
	// la révélation : plan large, mère lisible, bougie à côté d'elle, mur vide, ombres de la table et des tabourets
	{n: "31a", t: L(31) - 0.04, lieu: CH, vue: {de: [4.8, 8.8, 4.6], vers: [-4.2, 6.4, -7.4], a: [4.0, 8.6, 4.0], aVers: [-4.2, 6.6, -7.4], fov: 54, flou: 0}, sujet: [-3.2, 5.0, -4.6], rayon: 6, ecl: {forcePerso: 0.7},
		jeu: ({t}) => <DuoMur t={t} oiseau /> },
	{n: "31b", t: M(31, "plus") - 0.25, lieu: CH, vue: {de: [2.0, 7.4, 2.2], vers: [-6.4, 6.6, -7.4], a: [2.8, 7.4, 2.2], aVers: [-2.0, 7.4, -7.4], fov: 40, flou: 0}, sujet: [-3.2, 6.0, -5.4], rayon: 4, ecl: {forcePerso: 0.7},
		jeu: ({t}) => <DuoMur t={t} oiseau profil /> },
	{n: "31c", t: M(31, "ni", 0, 1) - 0.3, lieu: CH, vue: gros([-5.4, 4.6, -0.9], 25, 8.4, {flou: 5, pas: 1.2, dy: -0.5}), sujet: [-5.4, 4.6, -0.9], rayon: 2.4, ecl: {forcePerso: 0.9},
		jeu: ({t}) => <><MatinMere t={t} t0={-9} sourire /><Perso4 nom="Mi" {...MILO} pos={[-5.4, 0.7, -0.9]} lacet={25} t={t} expr={[[0, "horreur"], [M(31, "elle") + 0.2, "malheureux"]]} ampl={0.4} regard={[0.1, 0.1]} a={{...pose("assis", t, {sol: false}), cou: [-8, 0, 0]}} humeur="triste" /></>},
	{n: "32a", t: L(32) - 0.04, lieu: VI, videRose: 0, vue: {de: [0, 8.4, 12], vers: [0, 9.2, -26], a: [0.2, 8.8, 9], aVers: [0, 9.4, -26], fov: 44, flou: 0}, sujet: null, ecl: {contre: {c: "#d0a0ff", i: 6.5}},
		jeu: ({t}) => <><SixYeux t={t} t0={L(32) - 0.1} pulse={en("orbe", t)} /></>},
];

// ---------------------------------------------------------------- composants de scène qui utilisent PLANS-indépendants

const ChampNuit: React.FC<{t: number}> = ({t}) => <><Champs p={CHAMP0} />{LANTERNES_CH.map((l, i) => <LanterneRue5 key={i} p={l.p} ry={l.ry} on={1} t={t} g={i} />)}</>;
const Rue: React.FC<{t: number}> = ({t}) => <>
	<LanternesRue t={t} t0={-9} />
	<LanterneRue5 p={[-7.0, 0, -4]} ry={0} on={1} t={t} g={1} /><LanterneRue5 p={[7.0, 0, -17]} ry={Math.PI} on={1} t={t} g={2} />
</>;
/** Porte de la façade ouverte sur la salle chaude (a22 `PorteCour`, temps du jet paramétré), sans les gardes (ils sont hors champ). */
const PorteChaude: React.FC<{t: number; tj: number}> = ({t, tj}) => {
	const o = 1 - lis(k01(t, tj + 0.6, tj + 1.3));
	return <>
		{o > 0.01 && <mesh geometry={panneauOgive(7.0 * o, 7.9, 1.5)} material={matLumi("#ffc878", 1.6)} position={[0, 0, ZF - 0.35]} />}
		{o > 0.01 && <pointLight position={[0, 4, ZF + 3]} color="#ffb870" intensity={60 * o} distance={22} decay={1.4} />}
		{[-1, 1].map((c) => <Perso4 key={c} nom={c > 0 ? "GA" : "GB"} {...(c > 0 ? GARDE4_A : GARDE4_B)} pos={[c * 1.7, 1.5, ZF + 2.4]} lacet={-c * 8} t={t} ampl={0.2} expr="mepris"
			a={enchainer([{t: -1, pose: (u) => ({...pose("repos", u), brasD: [40, -20, 60], brasG: [40, -20, 60]})}, {t: tj - 0.05, pose: {brasD: [96, -10, 4, 0, -20], brasG: [96, -10, 4, 0, -20], taille: [10, 0, 0], jambeD: [-24, 10]}, raideur: 230}, {t: tj + 0.7, pose: "repos"}], t)} />)}
	</>;
};
const Milo7: React.FC<{t: number; etoile: number; serre?: boolean}> = ({t, etoile, serre}) => {
	const p = propsMilo7(t, serre);
	return <><Perso4 {...p} expr="determine" regard={[0, -0.4]} humeur="tendu" parties={VIF.haut} /><Lumiere5 p={paume(p, 0.55, 0.1)} age={t + 3} dur={60} forme="etoile" s={etoile} lumiere={9} /></>;
};
const MiloVideA: React.FC<{t: number; lacet: number; expr: Pi; regard?: [number, number]; reflet?: boolean}> = ({t, lacet, expr, regard, reflet = true}) => {
	const p: Perso4Props = {nom: "Mi", ...MILO, pos: [0, 0, 0], lacet, t, a: {...pose("repos", t), brasD: [6, 14, 10], brasG: [6, 14, 10]}};
	return <><Perso4 {...p} expr={expr} regard={regard} />{reflet && <group position={[0, -0.4, 0]} scale={[1, -1, 1]}><Perso4 {...p} expr={expr} regard={regard} /></group>}</>;
};
/** Six grands yeux dans le noir (disposés en toile), qui s'ouvrent l'un après l'autre à `t0`. `ferme` 0…1 : ils se referment. */
const SixYeux: React.FC<{t: number; t0: number; pulse: number; ferme?: number; gros?: boolean}> = ({t, t0, pulse, ferme = 0, gros}) => {
	const P: V3[] = gros ? [[-5, 10.5, -17], [0, 13.5, -17.5], [5, 10.5, -17], [-3, 5.4, -16.5], [3, 5.4, -16.5], [0, 8.4, -16.2]] : [[-9, 10.5, -26], [0, 14.5, -27], [9, 10.5, -26], [-5.5, 5.2, -25], [5.5, 5.2, -25], [0, 9.2, -24.6]];
	return <>{P.map((p, i) => <GrandOeil5 key={i} p={p} s={gros ? 3.0 : 2.1} ouvre={lis(k01(t, t0 + i * 0.07, t0 + i * 0.07 + 0.28)) * (1 - ferme)} t={t + i * 0.7} pulse={pulse} regard={[0, -0.3]} />)}</>;
};
/** Champ de nuit : Milo saute de lanterne en lanterne, traînée blanche, éclair à chaque arrivée. */
const DEPART: V3 = [0, 0, 95];
const PTS: V3[] = [DEPART, ...[0, 1, 2, 3, 4].map(pied)];
const SAUT_DUREE = 0.2;
const ChampSauts: React.FC<{t: number; gros?: boolean}> = ({t, gros}) => {
	let n = 0, vol = -1;
	for (let j = 0; j < SAUTS.length; j++) {if (t >= SAUTS[j] + SAUT_DUREE) n = j + 1; else if (t >= SAUTS[j]) vol = j;}
	const c = (j: number): V3 => [PTS[j][0], 3.2, PTS[j][2]];
	const suiv = PTS[Math.min(n + 1, PTS.length - 1)];
	const lacet = (Math.atan2(suiv[0] - PTS[n][0], suiv[2] - PTS[n][2]) * 180) / Math.PI;
	const avantSaut = n < SAUTS.length ? lis(k01(t, SAUTS[n] - 0.22, SAUTS[n] - 0.02)) : 0;
	const apres = t - (n > 0 ? SAUTS[n - 1] + SAUT_DUREE : -9);
	const pa: Perso4Props = {nom: "Mi", ...MILO, pos: PTS[n], lacet: gros ? 0 : lacet, t, ampl: 0.3, a: {...pose("repos", t), taille: [14 * avantSaut, 0, 0], jambeD: [-26 * avantSaut, 40 * avantSaut], jambeG: [10 * avantSaut, 20 * avantSaut], brasD: [54 + 20 * avantSaut, -4, 84, 10, -50], brasG: [-20 * avantSaut, 10, 14], racine: [-0.5 * avantSaut, 0, 0]}};
	return <>
		{vol < 0 && <>
			<Perso4 {...pa} expr={apres < 0.35 && n > 0 ? "determine" : "colere"} humeur="tendu" parties={VIF.haut} />
			<Lumiere5 p={paume(pa, 0.55, 0.1)} age={t + 3} dur={60} forme="etoile" s={0.2 + 0.1 * avantSaut} lumiere={10} />
			{n > 0 && apres < 0.45 && <><Lumiere5 p={[PTS[n][0], 3.4, PTS[n][2]]} age={apres} dur={0.5} forme="rayons" s={0.9} n={18} lumiere={30} /><Etincelles5 p={[PTS[n][0], 1.2, PTS[n][2]]} age={apres} n={20} vitesse={8} dur={0.6} /></>}
		</>}
		{vol >= 0 && <Lumiere5 p={[mx(PTS[vol][0], PTS[vol + 1][0], k01(t, SAUTS[vol], SAUTS[vol] + SAUT_DUREE)), 3.4, mx(PTS[vol][2], PTS[vol + 1][2], k01(t, SAUTS[vol], SAUTS[vol] + SAUT_DUREE))]} age={0.2} dur={0.4} forme="etoile" s={0.5} lumiere={26} />}
		{SAUTS.map((s, j) => <SautBlanc key={j} a={c(j)} b={c(j + 1)} age={t - s} seed={j + 1} />)}
		{SAUTS.map((s, j) => t > s - 0.02 && t < s + 0.3 ? <Lumiere5 key={`d${j}`} p={c(j)} age={t - s + 0.02} dur={0.4} forme="etoile" s={0.7} lumiere={20} /> : null)}
	</>;
};
/** Ombre de Milo dans le champ : elle s'étire vers la ville à chaque éclat (de ×1,6 à ×6). */
const OmbreChamp: React.FC<{t: number; gros?: boolean}> = ({t, gros}) => {
	const k = k01(t, L(12), L(12, 1)), eclats = [M(12, "brillait"), M(12, "ombre"), M(12, "grandissait")].reduce((s, e) => s + (t > e ? 0.35 * Math.exp(-(t - e) * 4) : 0), 0);
	const s = mx(0.3, 1.0, lis(k)) + eclats * 0.6;
	const p: Perso4Props = {nom: "Mi", ...MILO, pos: MILO_CHAMP, lacet: 0, t, ampl: 0.4, a: {...pose("repos", t), brasD: [64, -4, 70, 10, -30], brasG: [6, 6, 10]}};
	return <>
		<Perso4 {...p} expr="determine" humeur="tendu" parties={VIF.haut} regard={[0, -0.3]} />
		<Lumiere5 p={paume(p, 0.55, 0.12)} age={t + 3} dur={60} forme="etoile" s={s} lumiere={10 + 8 * s} />
		{!gros && <OmbrePlate tenue={MILO} p={[MILO_CHAMP[0], 0.36, MILO_CHAMP[2]]} dir={180} long={mx(1.5, 6.2, lis(k)) + eclats * 3} large={mx(0.9, 1.7, lis(k))} a={pose("repos")} t={t} nom="OmbreCh" />}
	</>;
};
/** Mur de ferme qui s'écroule vers Milo ; `main` : la main d'ombre géante le retient. */
const W_P: V3 = [0, 0, 113];
const MurEcroule: React.FC<{t: number; main: boolean; sansMilo?: boolean}> = ({t, main, sansMilo}) => {
	const k = k01(t, T_MUR, T_MAIN + 0.05), tenu = t >= T_MAIN + 0.05;
	const incl = -0.52 * Math.pow(k, 1.7) + (tenu ? 0.01 * Math.sin(t * 38) * Math.exp(-(t - T_MAIN) * 0.5) : 0);
	const eclate = Math.min(0.55, 0.55 * k01(t, T_MUR + 0.2, T_MAIN + 0.1));
	const hk = main ? lis(k01(t, T_MAIN, T_MAIN + 0.3)) : 0;
	return <>
		<group position={W_P} scale={1.4}><Muret p={[0, 0, 0]} incl={incl} eclate={eclate} t={t} /></group>
		{main && <MainOmbre p={[0.3, 0, 110.0]} k={hk} t={t} />}
		<pointLight position={[-1, 2.8, 103.5]} color="#ffc27a" intensity={140} distance={14} decay={1.6} />
		<pointLight position={[9, 7.5, 108]} color="#ffc27a" intensity={260} distance={30} decay={1.6} />
		{!sansMilo && <Perso4 nom="Mi" {...MILO} pos={[2.0, 0, 108.6]} lacet={t < T_MAIN ? 180 : -140} t={t} ampl={0.3} expr={t < T_MAIN - 0.2 ? "surpris" : "peur"} a={{...pose("repos", t), brasD: [mx(14, 100, k01(t, T_MUR + 0.2, T_MUR + 0.6)), 10, 30], brasG: [mx(14, 100, k01(t, T_MUR + 0.2, T_MUR + 0.6)), 10, 30], cou: [-24, 0, 0], taille: [-4, 0, 0]}} humeur="tendu" parties={VIF.souffle} />}
		{t > T_MUR + 0.4 && t < T_MUR + 1.6 && <Poussiere5 p={[0, 0.5, 112]} age={t - T_MUR - 0.4} rayon={5} n={8} taille={0.6} c="#5a5470" />}
		{t > T_MAIN - 0.02 && <><Eclats5 p={[-1, 4.6, 110.6]} age={t - T_MAIN} n={16} vitesse={5} taille={0.3} seed={21} mat={ROC} /></>}
	</>;
};

// ---------------------------------------------------------------- l'arène
const FOULE_PISTE = Array.from({length: 16}, (_, i) => ({i, g: 5300 + i * 17, x: -22 + (i * 7.3) % 44, z: (i % 2 ? 1 : -1) * (5 + ((i * 5) % 9)) + (i % 3) * 2, l: 120 + ((i * 53) % 120)})).filter((e) => Math.abs(e.z) > 3.5 || Math.abs(e.x - POSTE.x.milo) > 18);
const Piste: React.FC<{t: number; rire?: boolean}> = ({t, rire}) => <>
	<Fichue t={t} rire={rire} />
	{FOULE_PISTE.map((e) => <Perso4 key={e.i} nom={"F" + e.i} {...figurant(e.g, {maison: (["feu", "eau", "terre", "foudre", "air"] as const)[e.i % 5]})} pos={[e.x, 0, e.z + 8]} lacet={e.l} t={t + e.i} ampl={0.4} expr={rire ? "rire" : "calme"} a={rire ? poser(rireVif(t, e.i * 1.7)) : pose("repos", t)} humeur="nerveux" />)}
</>;
/** La directrice : mains jointes, marche, ou debout ; `lev` = relève la tête (gros plan). */
const Dir: React.FC<{t: number; p: V3; lacet: number; marche?: boolean; parle?: boolean; expr?: Pi; regard?: [number, number]; lev?: boolean}> = ({t, p, lacet, marche, parle, expr = "mepris", regard, lev}) => {
	const mains: Angles4 = {brasG: [24, 4, 82, 70, 10], brasD: [24, 4, 82, 70, 10]};
	const a: Angles4 = marche ? combiner(pose("marcher", t, {vitesse: 0.8}), mains, ["brasD", "brasG"]) : {...pose("repos", t), ...mains, cou: [lev ? mx(24, 0, lis(k01(t, L(22) - 0.1, L(22) + 0.35))) : 4, 0, 0]};
	return <Perso4 nom="Dir" {...DIRECTRICE4} pos={p} lacet={lacet} t={t} ampl={0.4} expr={expr} parle={parle ? en("directrice", t) : 0} regard={regard} a={a} humeur="fier" vif={0.6} parties={marche ? VIF.haut : VIF.debout} />;
};
const Tapote: React.FC<{t: number}> = ({t}) => {
	const X = POSTE.x, tt = L(20) + 0.25, k = lis(k01(t, tt - 0.25, tt + 0.1)), claque = Math.max(0, Math.sin((t - tt) * 18)) * (t > tt ? 1 : 0);
	return <>
		<Candidat t={t} i={2} x={-5.2} z={0.8} /><Candidat t={t} i={1} x={9.6} z={0.9} />
		<Perso4 nom="Mi" {...MILO} pos={[3.2, 0, 0]} lacet={200} t={t} ampl={0.3} expr="gene" a={{...pose("repos", t), cou: [4, 10, 0], brasD: [8, 10, 20], brasG: [8, 10, 20]}} regard={[-0.6, -0.1]} humeur="tendu" vif={0.5} parties={VIF.souffle} />
		<Perso4 nom="Come" {...COME} pos={[0.4, 0, -0.5]} lacet={92} t={t} ampl={0.3} expr={[[0, "moqueur"], [L(20) + 1.0, "mepris"]]} parle={en("come", t)} a={{...pose("repos", t), brasG: [mx(8, 78, k), mx(10, -22, k), mx(20, 46 + 26 * claque, k), 0, 0], taille: [4 * k, 0, 0], cou: [-2, -10, 0]}} humeur="fier" vif={0.5} parties={VIF.tete} />
	</>;
};
/** Les deux ombres, à plat sous le soleil de l'arène : celle de Milo (plaque noire, il ne projette plus rien) glisse sous celle de Côme. */
const OmbresGlisse: React.FC<{t: number}> = ({t}) => {
	const X = POSTE.x, k = lis(k01(t, L(23) + 0.2, L(23) + 1.35));
	return <>
		<Fichue t={t} ombreMilo={false} />
		<OmbreBleue><OmbrePlate tenue={MILO} p={[mx(X.milo, X.come, k), 0.02, 0]} dir={165} long={1.48} large={1.0} a={pose("repos", t)} t={t} nom="OmbreMilo" /></OmbreBleue>
	</>;
};

// ---------------------------------------------------------------- chaumière
const ChaumiereLit: React.FC<{t: number; souffre?: boolean}> = ({t, souffre}) => <pointLight position={[6.2, 5.4, -1.0]} color="#ffb464" intensity={souffre ? 40 * (0.9 + 0.15 * Math.sin(t * 17)) : 36} distance={16} decay={1.6} />;
const MiloAssis: React.FC<{t: number}> = ({t}) => <Perso4 nom="Mi" {...MILO} pos={[5.3, 0.7, -4.4]} lacet={90} t={t} ampl={0.3} expr="fermes" a={{...pose("assis", t, {sol: false}), brasD: [66, -10, 40, 0, 0], brasG: [50, -6, 50, 0, 0], taille: [16, 0, 0], cou: [14, 20, 0]}} humeur="triste" parties={VIF.haut} />;
/** Son ombre (silhouette à plat sur le mur du fond) se décolle et glisse jusqu'à la fenêtre, puis dehors. */
const OmbreMur: React.FC<{t: number}> = ({t}) => {
	const k = lis(k01(t, L(27) + 0.1, L(27) + 1.0)), dehors = lis(k01(k, 0.86, 1));
	const x = mx(5.6, -4.5, k), y = mx(2.6, 3.9, lis(k01(k, 0.15, 0.9)));
	return <group position={[x, y, mx(-6.5, -8.7, dehors)]} scale={[1, 1, 0.05]}>
		<Perso4 nom="OmbreM" {...MILO} silhouette pos={[0, 0, 0]} lacet={mx(120, 180, k)} t={t} ampl={0.2} taille={0.62} a={pose("marcher", t, {vitesse: 0.7})} />
	</group>;
};
const OmbreToits: React.FC<{t: number}> = ({t}) => {
	const k = k01(t, M(27, "glissé") - 0.15, M(27, "toits") + 0.5);
	return <OmbrePlate tenue={MILO} p={[mx(1.2, -3.0, k) + 0.4 * Math.sin(k * 9), -6.8, mx(-30, -78, k)]} dir={180} long={1.5} large={1.2} a={pose("courir", t, {vitesse: 1.1})} t={t} nom="OmbreToits" />;
};
const angOiseau = (t: number, t0: number): Angles4 => {
	const w = Math.sin(t * Math.PI * 2 * 1.6) * 22;
	const coud: Angles4 = {...pose("assis", t, {sol: false}), ...coudreA(t), cou: [-6, -14, 0]};
	const D: Angles4 = {brasD: [92, 52, 62, 30, w]};
	const oiseau: Angles4 = {...pose("assis", t, {sol: false}), brasD: D.brasD, brasG: miroir(D).brasG, cou: [-6, -14, 0], taille: [-2, 0, 0]};
	return t0 < 0 ? oiseau : enchainer([{t: 0, pose: coud}, {t: t0, pose: () => oiseau, raideur: 150}], t);
};

const MAINS_OISEAU: V3 = [-3.7, 5.3, -4.6];
/** Le matin : la mère, la bougie, l'oiseau en ombre chinoise sur le mur ; `sansOmbre` : elle ne projette plus rien (ni mains, ni oiseau, ni elle). */
const MatinMere: React.FC<{t: number; t0: number; sourire?: boolean; sansOmbre?: boolean; bas?: boolean}> = ({t, t0, sourire, bas}) => {
	const pm: Perso4Props = {nom: "Mere", ...MERE4, pos: CHAISE, lacet: 10, t, ampl: 0.5, a: bas ? {...pose("assis", t, {sol: false}), brasD: [40, -2, 70, 20, 0], brasG: [40, 2, 70, 20, 0], cou: [2, -14, 0]} : angOiseau(t, t0)};
	const leve = !bas && t > t0 + 0.1;
	return <>
		<SansOmbre><PersoVif4 {...pm} vif={0.5} parties={VIF.souffle} expr={sourire || leve ? "joie" : "calme"} regard={bas ? [0.5, 0.1] : [-0.3, 0.6]} /></SansOmbre>
		<Etoffe />
	</>;
};

// ---------------------------------------------------------------- la révélation par contraste : Milo et sa mère face au mur, la bougie derrière eux
const DUO_Z = -4.6, MERE_X = -2.4, MILO_X = -4.0, MUR_Z = -7.45, ECH = 2.5;
const angOiseauMur = (t: number): Angles4 => {const w = Math.sin(t * Math.PI * 2 * 1.6) * 22; const D: Angles4 = {brasD: [162, 16, 24, 20, w]}; return {...pose("repos", t), brasD: D.brasD, brasG: miroir(D).brasG, cou: [-8, 0, 0]};};
/** Ombre de Milo peinte sur le mur : silhouette `Perso4` aplatie (de dos, ×2,5 : la bougie est derrière eux), devant les poutres. */
const OmbreMiloMur: React.FC<{t: number}> = ({t}) => (
	<group position={[-2 + (MILO_X + 2) * ECH + 0.1 * Math.sin(t * 2.3), -6.7, MUR_Z]} scale={[ECH, ECH, 0.04]}>
		<Perso4 nom="OmbreMiloMur" {...MILO} silhouette pos={[0, 0, 0]} lacet={180} t={t} ampl={0.3} a={pose("repos", t)} />
	</group>
);
const DuoMur: React.FC<{t: number; oiseau: boolean; profil?: boolean}> = ({t, oiseau, profil}) => <>
	<SansOmbre><Perso4 nom="Mere" {...MERE4} pos={[MERE_X, 0, DUO_Z]} lacet={profil ? 215 : 165} t={t} ampl={0.4} expr="sourire" a={oiseau ? angOiseauMur(t) : {...pose("repos", t), brasD: [30, 10, 50], brasG: [30, -10, 50]}} regard={[0.4, 0]} humeur="calme" vif={0.5} parties={VIF.souffle} /></SansOmbre>
	<SansOmbre><Perso4 nom="Mi" {...MILO} pos={[MILO_X, 0, DUO_Z]} lacet={185} t={t} ampl={0.4} expr="triste" a={pose("repos", t)} regard={[0.3, 0]} humeur="calme" vif={0.5} parties={VIF.souffle} /></SansOmbre>
	<OmbreMiloMur t={t} />
	{/* le mur du fond sans fenêtre : un pan de crépi bouche l'ouverture (la révélation se lit sur un mur plein) */}
	<mesh geometry={boite(4.4, 4.2, 0.1)} material={matJeu("ch-enduit", enduit("ocre", "#d29a58"), 5, {rug: 0.95, relief: 1.2})} position={[-4.5, 5.5, -7.86]} />
	<pointLight position={[-3.0, 7.5, -1.2]} color="#ffb464" intensity={90} distance={16} decay={1.5} />
</>;

// ---------------------------------------------------------------- scène
const Scene: React.FC<{t: number; repere?: boolean}> = ({t: tv, repere}) => {
	const pret = usePret4();
	const t = Math.min(tv, FIN_PRIX - 0.02);
	let i = 0; for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j;
	const p = PLANS[i], fin = i + 1 < PLANS.length ? PLANS[i + 1].t : FIN_PRIX, d = t - p.t, k = d / (fin - p.t);
	const Lx = LIEUX[p.lieu], O = Lx.O;
	const w = (q: V3) => V(q[0] + O[0], q[1] + O[1], q[2] + O[2]);
	const vue: Vue4 = {de: w(p.vue.de), vers: w(p.vue.vers), a: p.vue.a ? w(p.vue.a) : undefined, aVers: p.vue.aVers ? w(p.vue.aVers) : undefined, fov: p.vue.fov, flou: p.vue.flou, penche: p.vue.penche, secousse: choc(t, p.chocs)};
	const kc = (p.kf ?? vif)(k);
	const cam = cibleVue(vue, kc);
	const sujet = p.sujet === null ? null : p.sujet ? w(p.sujet) : cam;
	const net = sujet ?? cam;
	let decor: React.ReactNode = null, ecl: Partial<Eclairage4Props> = {};
	if (p.lieu === "salle") {decor = <GrandeSalle t={t} orbe="#a45cff" orbeK={0} orbeLueur={0} eleves={false} exalte={0} orbeSombre={1} candelabres aspire={0.6} />; ecl = {face: ECL_REF.salleJour.face, ...ECL_REF.salleSombre(1)};}
	else if (p.lieu === "chaumiere") {decor = <ChaumiereNuit t={t} bougie={0.9} ouvrage />; ecl = ECL_REF.bougie;}
	else if (p.lieu === "terrasse") {decor = <TerrasseNuit t={t} ville />; ecl = ECL_REF.toitNuit;}
	else if (p.lieu === "arene") {decor = <Arene t={t} exalte={t > L(19) - 0.1 && t < L(20) ? 0.9 : t > L(16) && t < L(17) ? 0.45 : 0.3} />; ecl = {};}
	else if (p.lieu !== "vide") {decor = <Lx.Comp t={t} />; if (p.lieu === "cour") ecl = ECL_REF.cour;}
	return (<>
		<Cam4 v={vue} k={kc} t={t} />
		<Eclairage4 amb="salle" {...Lx.ecl} {...ecl} cible={(sujet ?? cam).toArray() as V3} sujets={sujet ? [sujet] : []} rayon={p.rayon ?? 3} flou={p.vue.flou ?? 0} net={net} {...p.ecl}
			etal={{...(ecl.etal ?? {}), ...(p.ecl?.etal ?? {})}} />
		{p.lieu === "vide" ? <><Vide t={t} rose={p.videRose ?? 1} /><Vide t={t} rose={p.videRose ?? 1} anneaux={false} /></> : null}
		{repere && sujet && p.sujet && p.sujet[1] > 3 ? <mesh position={sujet} renderOrder={999}><sphereGeometry args={[0.72, 24, 16]} /><meshBasicMaterial color="#ff00ff" depthTest={false} toneMapped={false} /></mesh> : null}
		<group position={O}>
			{decor}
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
const COUL: [RegExp, string][] = [[/flamme|feu/i, "#ff6a4a"], [/ombre|noir/i, "#9b8cff"], [/lumière|lame|étincelle|éclair|bougie/i, "#fff4c8"], [/prix|tournoi|mur|oui|non|éteint|affiche|orbe/i, "#ffd93b"]];
const SousTitres: React.FC<{f: number}> = ({f}) => {
	const t = f / 30;
	let j = -1; for (let q = 0; q < BLOCS.length; q++) if (t >= BLOCS[q].debut - 0.03) j = q; else break;
	if (j < 0) return null;
	const b = BLOCS[j], suiv = BLOCS[j + 1];
	if (t > Math.min(b.fin + 0.55, suiv ? suiv.debut : 1e9)) return null;
	let pi = 0; for (let q = 0; q < PLANS.length; q++) if (t >= PLANS[q].t) pi = q;
	const s = interpolate(spring({frame: Math.round((t - b.debut) * 30), fps: 30, config: {damping: 12, stiffness: 260, mass: 0.5}}), [0, 1], [0.7, 1]);
	const c = COUL.find(([r]) => r.test(b.m))?.[1] ?? "#ffffff";
	return (
		<AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: PLANS[pi].st ?? 1250}}>
			<div style={{transform: `scale(${s})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 104, lineHeight: 1, color: c, WebkitTextStroke: "16px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", textAlign: "center", maxWidth: 1000}}>{b.m}</div>
		</AbsoluteFill>
	);
};
const Voiles: React.FC<{t: number}> = ({t}) => {
	const fl = (t0: number, f = 0.55, d = 0.3) => t >= t0 && t < t0 + d ? f * (1 - (t - t0) / d) : 0;
	const flash = fl(T_BLESSE, 0.55, 0.28) + SAUTS.reduce((s, x) => s + fl(x + SAUT_DUREE, 0.22, 0.16), 0) + fl(T_COUPE, 0.18, 0.12) + fl(T_MUR + 0.6, 0.12, 0.1);
	const noir = t >= FIN_PRIX - 0.02 ? 1 : 0;
	return <>{flash > 0 && <AbsoluteFill style={{backgroundColor: "#fffaf0", opacity: Math.min(1, flash)}} />}{noir > 0 && <AbsoluteFill style={{backgroundColor: "#000", opacity: noir}} />}</>;
};
const rendu = (t: number, repere = false) => (
	<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
		<Scene t={t} repere={repere} />
	</ThreeCanvas>
);
export const PrixOmbre: React.FC = () => {
	const f = useCurrentFrame(), {fps} = useVideoConfig(), t = f / fps;
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			{rendu(t)}
			<Voiles t={t} />
			<SousTitres f={f} />
			<Audio src={staticFile(`ep/${SLUG}/voice.mp3`)} />
			{!(getInputProps() as {sansBruitages?: boolean}).sansBruitages && <Audio src={staticFile(`ep/${SLUG}/bruitages.mp3`)} />}
		</AbsoluteFill>
	);
};
export const N_RELECTURE_PRIX = PLANS.length * 3;
export const PLANS_PRIX = PLANS.map((p) => ({n: p.n, t: p.t}));
const POS3 = [0.12, 0.5, 0.92];
export const RelecturePrixOmbre: React.FC<{pos?: number; liste?: [string, number][]; pas?: number; repere?: boolean; sansTexte?: boolean}> = ({pos, liste, pas, repere, sansTexte}) => {
	const f = useCurrentFrame(), N = PLANS.length;
	let i = f % N, u = pos ?? POS3[Math.floor(f / N) % 3];
	if (liste) {const e = liste[Math.min(f, liste.length - 1)]; i = Math.max(0, PLANS.findIndex((q) => q.n === e[0])); u = e[1];}
	let t = 0;
	if (pas) {t = Math.min(f * pas, FIN_PRIX - 0.02); i = 0; for (let j = 0; j < N; j++) if (t >= PLANS[j].t) i = j; u = (t - PLANS[i].t) / ((i + 1 < N ? PLANS[i + 1].t : FIN_PRIX) - PLANS[i].t);}
	else {const a = PLANS[i].t, b = i + 1 < N ? PLANS[i + 1].t : FIN_PRIX; t = a + (b - a) * u;}
	if (repere) return <AbsoluteFill style={{backgroundColor: "#000"}}>{rendu(t, true)}</AbsoluteFill>;
	if (sansTexte) return <AbsoluteFill style={{backgroundColor: "#000"}}>{rendu(t)}<Voiles t={t} /></AbsoluteFill>;
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			{rendu(t)}
			<Voiles t={t} />
			<SousTitres f={Math.round(t * 30)} />
			<div style={{position: "absolute", top: 40, left: 40, fontSize: 90, fontFamily: "Outfit", fontWeight: 900, color: "#fff", WebkitTextStroke: "8px #000", paintOrder: "stroke fill"}}>{PLANS[i].n}<span style={{fontSize: 50}}> {Math.round(u * 100)}%</span></div>
		</AbsoluteFill>
	);
};
