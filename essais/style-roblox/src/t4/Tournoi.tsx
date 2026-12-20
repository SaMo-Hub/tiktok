// « La flamme blanche » partie 3 : « Le tournoi » (a24, 17/12/2026). Même technique que a23 (PrixOmbre.tsx) : un plan = {n, t, lieu, vue (repère LOCAL du lieu), jeu},
// une seule horloge (la voix : lignes.json / mots.json de a24), Eclairage4 + ECL_REF, FX5, poses/animations Anim4, visages animés.
// Objets propres à l'épisode : ObjetsTournoi.tsx (rochers, soleil concentré, sable → verre, barrière, gong, tableau des combats, cachot, ombre qui rit)
// et la prop `fantome` de Perso4 (mains qui s'effacent). Relecture : RelectureTournoi (3 instants par plan, `liste`, `sansTexte`).
import React from "react";
import {AbsoluteFill, Audio, getInputProps, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Angles4, Perso4Props, repereMain4, usePret4} from "./Perso4";
import {PersoVif4, Vif, propsVif} from "./PersoVif4";
import {Partie, VIF, mix, lancerTerre, lancerFoudre, rireVif, recul, pointerRire, coudre as coudreA, cles, ajouter, prendre, COURBES, tremble, sautille, frappeSol, lancerRoc, coupLame, sautEsquive, roulade, glissadeGenoux, reception, encaisse, encourager, tombeGenoux, marcheFiere, lancerEau} from "./Anim4";
import {Champs, LanterneRue5} from "./Ville5";
import {Cam4, V, V3, Vue4, cibleVue, Flamme} from "./Decor4";
import {COME, DIRECTRICE4, BASTIEN, ZEPHINE, MERE4, MILO, NAIA, figurant} from "./Troupe4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {ECL_REF, PEAU_FONCEE} from "./EclRef";
import {LIEUX} from "./Decors4";
import {Vide} from "./Lieux4";
import {Etincelles5, Feu5, Lumiere5, Poussiere5, Eclats5, Foudre5, Anneau5, Terre5, Eau5} from "./FX5";
import {EpeeLumiere, TraineeEpee} from "./EpeeLumiere";
import {GrandOeil5, FlammeCouleur} from "./FX5Extra";
import {OmbrePlate} from "./Ombre5";
import {combiner, miroir, pose, poser} from "./Poses4";
import {Arene} from "./LieuArene";
import {ChaumiereNuit} from "./LieuChaumiere";
import mots from "../../episodes/a24-flamme-blanche-p3/mots.json";
import bouches from "../../episodes/a24-flamme-blanche-p3/bouche.json";
import lignesVoix from "../../episodes/a24-flamme-blanche-p3/lignes.json";
import {
	ALLUMEUR, ELEVE_FEU, MERE_C, Plan, Etoffe, accel, choc, gros, k01, lis, mx, vif, paume, OmbreDebout, SolLueur,
} from "./FlammeBlanche";
import {SansOmbre} from "./ObjetsPrixOmbre";
import {
	BarriereBois, Cachot, Cuillere, Gong, OmbreRieuse, OmbreSeule, VagueDalles, PlaqueSable, Roc, RocCoupe, SoleilCiel, SoleilConcentre, TableauCombats, VerrePlaque, MAT_BOIS, ColonneEau, BullesEau, NuageVapeur, VapeurStagne, TEINTES_BLEU, MAT_ROC,
} from "./ObjetsTournoi";
import {SautBlanc} from "./ObjetsPrixOmbre";

const SLUG = "a24-flamme-blanche-p3";
// ---------------------------------------------------------------- horloge : la voix de a24
const LG = lignesVoix as {debut: number; fin: number}[];
const MT = (mots as {mots: {mot: string; debut: number; fin: number; ligne: number}[]}).mots;
const L = (i: number, k = 0) => LG[i].debut + k * (LG[i].fin - LG[i].debut);
const M = (i: number, m: string, k = 0, n = 0) => {const w = MT.filter((q) => q.ligne === i && q.mot === m)[n]; if (!w) throw new Error(`mot absent : ${i} ${m}`); return w.debut + k * (w.fin - w.debut);};
export const FIN_TOURNOI = LG[LG.length - 1].fin + 0.3;
export const DUREE_TOURNOI = Math.round(FIN_TOURNOI * 30) / 30;
const B = bouches as unknown as Record<string, string>;
const brut = (s: string, i: number) => (i >= 0 && i < s.length ? (s.charCodeAt(i) - 48) / 9 : 0);
const en = (qui: string, t: number) => {
	const s = B[qui]; if (!s) return 0;
	const i = Math.round(t * 30), m = (j: number) => Math.max(brut(s, j - 2), brut(s, j - 1), brut(s, j), brut(s, j + 1), brut(s, j + 2));
	return (m(i - 1) + 2 * m(i) + m(i + 1)) / 4;
};
type Pi = Perso4Props["expr"];
const VG = "village" as const, CH = "chaumiere" as const, AR = "arene" as const, VI = "vide" as const;
const S3 = Math.sin;

// ---------------------------------------------------------------- lumières
const NUIT_RUE: Partial<Eclairage4Props> = {...ECL_REF.toitNuit, hemi: ["#8a94e8", "#222a5a", 1.5]};
/** Soleil de l'arène : la caméra est toujours du côté du soleil (visages éclairés de face). */
const SOL_PLUS: Partial<Eclairage4Props> = {soleil: {c: "#ffc884", i: 4.4, dir: [-26, 21, 20], ombre: 66}};
const SOL_MOINS: Partial<Eclairage4Props> = {soleil: {c: "#ffc884", i: 4.4, dir: [-26, 21, -20], ombre: 66}};
const SOL_COTE: Partial<Eclairage4Props> = {soleil: {c: "#ffc884", i: 4.4, dir: [-8, 21, 30], ombre: 66}};
const SOL_G: Partial<Eclairage4Props> = {soleil: {c: "#ffc884", i: 4.4, dir: [-30, 21, -4], ombre: 66}};
const SOL_HAUT: Partial<Eclairage4Props> = {soleil: {c: "#ffd49a", i: 4.6, dir: [-12, 34, -8], ombre: 66}};
const SOL_D: Partial<Eclairage4Props> = {soleil: {c: "#ffc884", i: 4.4, dir: [30, 21, -4], ombre: 66}};
const DIR_SOL: V3 = [-26, 21, 20];

// ---------------------------------------------------------------- repères de l'arène (locaux)
const MZ = -22, BZ = -6, TAILLE_B = 1.75, MZ2 = -27, MF = -9;
const BAST_P: V3 = [0, 0, BZ];
const PODIUM_Y = 7.6;
const COME_P: V3 = [0, PODIUM_Y, 38.7], AMI_P: V3[] = [[-3.5, PODIUM_Y, 38.5], [3.7, PODIUM_Y, 38.5]];
const LOGE_P: V3 = [0, 11.8, -45.8];
const PORTE: V3 = [2.4, 0, 36.2];
const MUR_Z = -36.6;
const BARR_Z = 24;

// ---------------------------------------------------------------- distribution
const BAST = {...BASTIEN, taille: TAILLE_B};
const AMI_A = figurant(5201, {maison: "feu", genre: "garcon"}), AMI_B = figurant(5207, {maison: "feu", genre: "garcon"});
const FOULE_F = [0, 1, 2, 3, 4, 5].map((i) => figurant(5400 + i * 13, {maison: (["feu", "eau", "terre", "foudre", "air", "feu"] as const)[i], genre: i % 3 === 2 ? "fille" : "garcon"}));
const VICTIME = {...figurant(4829, {maison: "air", genre: "garcon"}), taille: 1.1};

type Ex = Perso4Props["expr"];
const MiloA: React.FC<{t: number; p?: V3; lacet?: number; expr?: Ex; a?: Angles4; regard?: [number, number]; humeur?: Vif["humeur"]; vif?: number; parties?: readonly Partie[]; parle?: number; nom?: string; objetD?: React.ReactNode}> = ({t, p = [0, 0, MZ], lacet = 0, expr = "determine", a, regard, humeur = "tendu", vif = 1, parties, nom = "Mi", objetD}) => (
	<PersoVif4 nom={nom} {...MILO} pos={p} lacet={lacet} t={t} ampl={0.4} expr={expr} a={a ?? pose("repos", t)} regard={regard} humeur={humeur} vif={vif} parties={parties} objetD={objetD} />
);
const aBast = (t: number): Angles4 => ({...pose("repos", t), brasD: [40, 16, 112 + 6 * S3(t * 9), 0, 0], brasG: [40, 16, 112 + 6 * S3(t * 9 + 2), 0, 0], jambeD: [-4, 6, 0, 10], jambeG: [-4, 6, 0, 10], taille: [6, 0, 0]});
const Bast: React.FC<{t: number; p?: V3; lacet?: number; expr?: Ex; a?: Angles4; humeur?: Vif["humeur"]; parties?: readonly Partie[]; vif?: number; nom?: string}> = ({t, p = BAST_P, lacet = 180, expr = "determine", a, humeur = "fier", parties, vif = 0.6, nom = "Ba"}) => (
	<PersoVif4 nom={nom} {...BAST} pos={p} lacet={lacet} t={t} ampl={0.4} expr={expr} a={a ?? aBast(t)} humeur={humeur} vif={vif} parties={parties} />
);
const Come: React.FC<{t: number; p?: V3; expr?: Ex; a?: Angles4; parle?: boolean; regard?: [number, number]}> = ({t, p = COME_P, expr = "mepris", a, parle, regard}) => (
	<PersoVif4 nom="Come" {...COME} pos={p} lacet={180} t={t} ampl={0.3} expr={expr} parle={parle ? en("come", t) : 0} a={a ?? pose("brasCroises", t)} regard={regard} humeur="fier" vif={0.9} parties={VIF.corps} />
);
const Amis: React.FC<{t: number; rire?: boolean; debout?: boolean}> = ({t, rire, debout}) => <>
	<PersoVif4 nom="Ami1" {...AMI_A} pos={AMI_P[0]} lacet={176} t={t + 1} ampl={0.4} expr={rire ? "rire" : "moqueur"} a={rire ? poser(ajouter(rireVif(t, 6.1), sautille(t, 1, 0.5), ["jambeD", "jambeG", "racine"])) : poser(ajouter(pose("repos", t, {sol: false}), sautille(t, 1, 0.3)))} humeur="joyeux" vif={0.9} parties={debout ? VIF.haut : VIF.corps} />
	<PersoVif4 nom="Ami2" {...AMI_B} pos={AMI_P[1]} lacet={186} t={t + 2} ampl={0.4} expr={rire ? "rire" : "moqueur"} a={rire ? poser(rireVif(t, 8.3, {manière: "genou"})) : poser(ajouter(pose("repos", t, {sol: false}), sautille(t, 4, 0.3)))} humeur="joyeux" vif={0.9} parties={debout ? VIF.haut : VIF.corps} />
</>;
const Dir: React.FC<{t: number; p?: V3; expr?: Ex; parle?: boolean}> = ({t, p = LOGE_P, expr = "mepris", parle}) => (
	<PersoVif4 nom="Dir" {...DIRECTRICE4} pos={p} lacet={0} t={t} ampl={0.4} expr={expr} parle={parle ? en("directrice", t) : 0} a={poser({brasG: [24, 4, 82, 70, 10], brasD: [24, 4, 82, 70, 10], cou: [4 + 10 * lis(k01(t, M(4, "voit") - 0.2, M(4, "voit") + 0.3)), 0, 0], taille: [8 * lis(k01(t, M(4, "voit") - 0.2, M(4, "voit") + 0.3)), 0, 0], racine: [0, 4 * lis(k01(t, M(4, "voit") - 0.2, M(4, "voit") + 0.3)), 0]})} humeur="fier" vif={0.9} parties={VIF.debout} />
);

// ---------------------------------------------------------------- temps clés
const T_FRAP1 = M(9, "sol");
const T_EPEE = L(10) - 0.12, T_C1 = M(10, "rocher") + 0.02, T_C2 = M(10, "autre") + 0.02, T_LANCE = M(10, "lançait") - 0.2;
const T_ECRASE = M(11, "écrasé") - 0.02, T_MUR = M(11, "contre") + 0.1;
const T_SOLEIL = M(13, "soleil"), T_SERRE = M(13, "serré"), T_POINT = M(13, "point");
const T_ROUGE0 = L(14) + 0.1, T_ROUGE = M(14, "rouge"), T_BLANC = M(14, "blanc"), T_VERRE = M(14, "verre");
const T_FRAP2 = M(15, "sol");
const T_GLISSE = M(16, "glissé"), T_DASH = M(16, "Un") - 0.16, T_COUP2 = M(16, "coup") + 0.07, T_BAR = M(16, "traversé") - 0.2;
const T_GONG = M(6, "Premier") + 0.05;
const T_CUILLERE = M(28, "tenir") + 0.12;
const T_ECLAIR = M(32, "seconde") - 0.05;
const H15: V3 = (() => {const p: Perso4Props = {nom: "Ba", ...BAST, pos: BAST_P, lacet: 180, t: 0, ampl: 0.3, a: lancerTerre(0.04, {variante: "frappe"})}; return paume(p, 0.1, -0.2);})();

// ---------------------------------------------------------------- animations
/** Coup d'épée de Milo vers le bas-gauche : bras armé puis frappe à `tc` (repris de a23 `propsCoup`). */
const angCoup = (tt: number, tc: number): Angles4 => {
	const t = tt - tc + 1.0, arme = lis(k01(t, 0.1, 0.88)), coup = k01(t, 0.88, 1.08), cc = 1 - Math.pow(1 - coup, 2.4), r = lis(k01(t, 1.3, 1.9));
	const lever = coup > 0 ? mx(160, 28, cc) : mx(40, 160, arme), ecart = coup > 0 ? mx(30, -34, cc) : mx(0, 30, arme), coude = coup > 0 ? mx(50, 6, cc) : mx(60, 50, arme);
	return {...pose("repos", tt), brasD: [mx(lever, 40, r * 0.3), mx(ecart, -20, r * 0.3), coude, 0, 0], brasG: [mx(14, 30, cc), mx(8, 20, cc), 40], taille: [mx(-6 * arme, 16, cc), mx(-10 * arme, 14, cc), 0], cou: [mx(0, 10, cc), 0, 0], racine: [0, mx(0, 6, cc), 0]};
};
const angDeuxCoups = (t: number): Angles4 => mix(angCoup(t, T_C1), angCoup(t, T_C2), lis(k01(t, T_C1 + 0.2, T_C1 + 0.46)));
const propsMiloCoups = (t: number, p: V3 = [0, 0, MZ], lacet = 0): Perso4Props => ({nom: "Mi", ...MILO, pos: p, lacet, t, ampl: 0.3, expr: "colere", a: angDeuxCoups(t)});
/** Milo qui se prépare à l'épée : poing serré devant la poitrine, la lame jaillit à `T_EPEE`. */
const angNaissance = (t: number): Angles4 => {const k = lis(k01(t, T_EPEE - 0.6, T_EPEE - 0.05)); return {...pose("repos", t), brasD: [mx(22, 14, k), mx(16, 56, k), mx(84, 74, k), mx(6, -24, k), 0], brasG: [12, 8, 20], taille: [mx(4, 0, k), 0, 0], cou: [mx(10, 4, k), mx(0, -14, k), 0]};};

// ---------------------------------------------------------------- v4 : combat de la terre, une seule action continue (lignes 9-11)
// Retour de Sacha sur la v3 (« pas très fluide ») : tout le combat est maintenant UNE simulation en fonction du temps absolu (positions,
// poses, rochers), que chaque plan filme avec sa caméra : aucune pose ni aucun rocher ne saute à une coupe. Chorégraphie relevée sur
// « The Black Orb » (Dg8GdiUR 39-44 s, Dg63r 70-75 s) : Bastien frappe le sol de tout le corps, Milo est projeté (salto arrière) et se
// reçoit accroupi, l'épée naît, deux rochers coupés en avançant d'un pas, une rafale de rochers (roulade, saut de côté, glissade sur
// les genoux), le dernier l'emporte jusqu'au mur.
const CZ = {b: -6, m: -15};
const BAST_C: V3 = [0, 0, CZ.b];
const T_LANC = T_FRAP1 + 0.3, T_ATT = T_LANC + 0.9;                 // envol de Milo (les dalles arrivent), réception
const R1 = T_C1 - 0.5, R2 = T_C2 - 0.5;                              // lâchers des deux rochers coupés
const RAF0 = M(10, "Il") - 0.18, RAF_DT = 0.13, RAF_N = 7, VOL = 0.46; // rafale : 7 rochers frappés du poing
const T_ROUL = M(10, "lançait") - 0.04, T_SAUT = T_ROUL + 0.55, T_GLIS = T_SAUT + 0.45;
const T_BIG = T_ECRASE - 0.45;                                       // le dernier rocher, lancé à deux mains
const Z_MUR_M = MUR_Z + 1.3;
const GARDE_E: Angles4 = {brasD: [52, 24, 70, 10, 0], brasG: [40, 12, 76, 10, 0], jambeD: [-26, 34, 0, 8], jambeG: [10, 26, 0, 8], racine: [0, 8, 0], taille: [6, 0, 8], cou: [-8, -6, 0]};
const BAST_G: Angles4 = {brasD: [44, 18, 104, 0, 0], brasG: [44, 18, 104, 0, 0], jambeD: [-16, 24, 0, 12], jambeG: [-4, 18, 0, 12], taille: [8, 0, 0], racine: [0, 6, 0], cou: [-6, 0, 0]};
/** Position de Milo pendant le combat (somme de déplacements qui partent de 0 et y restent : continue par construction). */
const miloPos = (t: number): {p: V3; tour: number} => {
	if (t > T_ECRASE) {
		const h = miloPos(T_ECRASE).p, k = k01(t, T_ECRASE, T_MUR), kk = 1 - Math.pow(1 - k, 1.25);
		const z = t < T_MUR ? mx(h[2], Z_MUR_M, kk) : Z_MUR_M + 0.35 * COURBES.sortie(k01(t, T_MUR, T_MUR + 0.6));
		return {p: [mx(h[0], 0.4, kk), t < T_MUR ? 1.4 * 4 * kk * (1 - kk) + h[1] * (1 - kk) : 0, z], tour: 0};
	}
	let x = 0, y = 0, z = CZ.m;
	z -= 0.7 * lis(k01(t, T_FRAP1 - 0.6, T_FRAP1 - 0.05));
	const s = k01(t, T_LANC, T_ATT);
	z -= 4.2 * COURBES.douce2(s); if (s > 0 && s < 1) y += 5.4 * 4 * s * (1 - s);
	z -= 0.9 * COURBES.sortie(k01(t, T_ATT, T_ATT + 0.35));
	z += 0.9 * COURBES.sortie(k01(t, T_C1 - 0.09, T_C1 + 0.08)) + 0.9 * COURBES.sortie(k01(t, T_C2 - 0.09, T_C2 + 0.08));
	z += 4.2 * COURBES.sortie(k01(t, T_ROUL, T_ROUL + 0.45));
	const sj = k01(t, T_SAUT, T_SAUT + 0.42); x += 3.2 * COURBES.douce2(sj); if (sj > 0 && sj < 1) y += 1.5 * 4 * sj * (1 - sj);
	z += 4.6 * COURBES.sortie(k01(t, T_GLIS, T_GLIS + 0.6));
	const kf = k01(t, T_LANC + 0.04, T_ATT - 0.06), kr = k01(t, T_ROUL, T_ROUL + 0.45);
	const tour = (kf > 0 && kf < 1 ? -360 * COURBES.douce2(kf) : 0) + (kr > 0 && kr < 1 ? 360 * COURBES.douce2(kr) : 0);
	return {p: [x, y, z], tour};
};
/** Angles de Milo (bruts, posés ensuite) : une seule suite de clés sur le temps absolu. */
const miloAng = (t: number): Angles4 => {
	const garde = (): Angles4 => ajouter(t < T_EPEE ? {...pose("garde", t, {sol: false}), cou: [-4, -6, 0]} : GARDE_E, sautille(t, 2, 0.9));
	const a = cles(t, [
		{u: -99, a: garde},
		{u: T_FRAP1 - 0.55, d: 0.3, c: "sortie", a: {brasD: [104, -18, 112, 40, 0], brasG: [98, -14, 118, 40, 0], jambeD: [-40, 62, 0, 10], jambeG: [-6, 46, 0, 10], racine: [0, 10, 0], taille: [8, 0, 0], cou: [-4, 0, 0]}},
		{u: T_LANC, d: 0.1, c: "sortie", a: {brasD: [150, 54, 30], brasG: [140, 58, 40], jambeD: [-84, 116, 0, 8], jambeG: [-64, 104, 0, 8], taille: [22, 0, 0], cou: [22, 0, 0]}},
		{u: T_LANC + 0.4, d: 0.3, c: "doux", a: {brasD: [120, 72, 20], brasG: [110, 78, 30], jambeD: [-52, 74, 0, 10], jambeG: [-24, 44, 0, 10], taille: [-8, 0, 0], cou: [-12, 0, 0]}},
		{u: T_ATT, d: 0.06, c: "sortie", a: (x) => reception(x, {super: true, releve: 9})},
		{u: T_EPEE - 0.42, d: 0.36, c: "doux", a: {jambeD: [-52, 74, 0, 10], jambeG: [-6, 64, 0, 10], brasD: [40, 56, 74, -24, 0], brasG: [30, 22, 40], racine: [0, 12, 0], taille: [6, 0, -6], cou: [-12, -14, 0]}},
		{u: T_EPEE + 0.05, c: "ressort", f: 2.2, z: 0.5, a: GARDE_E},
		{u: T_C1 - 0.34, d: 0.1, a: (x) => coupLame(x - 0.34, {sens: "bas", depart: GARDE_E, tenue: 0.32}).a},
		{u: T_C2 - 0.34, d: 0.1, a: (x) => coupLame(x - 0.34, {sens: "revers", depart: GARDE_E, tenue: 0.3}).a},
		{u: T_ROUL - 0.14, d: 0.08, a: (x) => roulade(x - 0.14, {dist: 4.2, dur: 0.45}).a},
		{u: T_SAUT - 0.14, d: 0.08, a: (x) => sautEsquive(x - 0.14, {dist: 3.2, h: 1.5, dur: 0.42}).a},
		{u: T_GLIS - 0.12, d: 0.08, a: (x) => {const g = glissadeGenoux(x - 0.12, {dist: 4.6, dur: 0.6}).a; return prendre(g, coupLame(x - 0.12 - 0.2, {sens: "horiz"}).a, ["brasD", "brasG"]);}},
		{u: T_ECRASE, d: 0.05, c: "sortie", a: (x) => encaisse(x)},
		{u: T_MUR, d: 0.05, c: "sortie", a: {brasD: [64, 40, 40], brasG: [60, 40, 40], taille: [20, 0, 0], jambeD: [-20, 40, 0, 8], jambeG: [-12, 30, 0, 8], racine: [0, -10, 0], cou: [16, 0, 0]}},
		{u: T_MUR + 0.22, d: 0.5, c: "doux", a: (x) => ({...pose("aGenoux", x, {sol: false}), cou: [6, 0, 0]})},
	]);
	return a;
};
const MILO_EXPR: Ex = [[0, "determine"], [T_FRAP1 - 0.4, "peur"], [T_LANC, "choque"], [T_ATT, "douleur"], [T_EPEE - 0.35, "determine"], [T_C1 - 0.25, "colere"], [T_ROUL - 0.2, "determine"], [T_GLIS, "colere"], [T_ECRASE, "choque"], [T_MUR + 0.05, "douleur"]];
const propsMiloC = (t: number): Perso4Props & Vif => {
	const {p, tour} = miloPos(t), a0 = poser(miloAng(t)), r = a0.racine ?? [0, 0, 0];
	return {nom: "Mi", ...MILO, pos: p, lacet: 0, t, ampl: 0.3, a: {...a0, racine: [r[0], (r[1] ?? 0) + tour, r[2] ?? 0]}, humeur: "tendu", vif: 0.5, parties: VIF.souffle};
};
/** Bastien : une seule suite de clés (frappe, deux lancers, rafale aux poings, le gros rocher à deux mains). */
const rafale = (x: number): Angles4 => {
	const ph = (x - 0.15) / (RAF_DT * 2), eR = Math.pow(Math.max(0, Math.cos(ph * PI2)), 2), eL = Math.pow(Math.max(0, Math.cos((ph - 0.5) * PI2)), 2);
	const bras = (e: number): number[] => [mx(56, 96, e), mx(16, -4, e), mx(112, 6, e), mx(20, 0, e), 0];
	return {brasD: bras(eR) as Angles4["brasD"], brasG: bras(eL) as Angles4["brasG"], taille: [10, 0, 18 * (eR - eL)], racine: [0, 14 + 3 * (eR + eL), 0], jambeD: [-30, 34, 0, 14], jambeG: [16, 22, 0, 14], cou: [-10, -6 * (eR - eL), 0]};
};
const PI2 = Math.PI * 2;
const bastAng = (t: number): Angles4 => cles(t, [
	{u: -99, a: () => ajouter(BAST_G, sautille(t, 5, 0.5))},
	{u: T_FRAP1 - 0.85, d: 0.08, a: (x) => frappeSol(x - 0.85, {depart: BAST_G, tenue: 0.55})},
	{u: R1 - 0.62, d: 0.1, a: (x) => lancerRoc(x - 0.62, {depart: BAST_G, tenue: 0.38})},
	{u: R2 - 0.62, d: 0.1, a: (x) => lancerRoc(x - 0.62, {cote: -1, depart: miroir(BAST_G), tenue: 0.3})},
	{u: RAF0 - 0.15, d: 0.12, c: "sortie", a: rafale},
	{u: T_BIG - 0.42, d: 0.22, c: "sortie", a: {brasD: [172, 12, 40, 0, 0], brasG: [172, 12, 40, 0, 0], racine: [0, -9, 0], taille: [-12, 0, 0], jambeD: [-30, 34, 0, 16], jambeG: [-10, 24, 0, 16], cou: [-18, 0, 0], epaules: [0, 0.1, 0]}},
	{u: T_BIG - 0.08, d: 0.08, c: "entree", a: {brasD: [70, 6, 8, 0, 0], brasG: [70, 6, 8, 0, 0], racine: [0, 26, 0], taille: [18, 0, 0], jambeD: [-50, 56, 0, 16], jambeG: [20, 20, 0, 16], cou: [-24, 0, 0]}},
	{u: T_BIG, c: "ressort", f: 2.4, z: 0.42, a: {brasD: [50, 10, 14, 0, 0], brasG: [50, 10, 14, 0, 0], racine: [0, 22, 0], taille: [16, 0, 0], jambeD: [-48, 54, 0, 16], jambeG: [18, 20, 0, 16], cou: [-22, 0, 0]}},
	{u: T_BIG + 0.75, d: 0.6, c: "doux", a: () => ajouter(BAST_G, sautille(t, 5, 0.5))},
]);
const BAST_EXPR: Ex = [[0, "mepris"], [T_FRAP1 - 0.6, "colere"], [RAF0 - 0.2, "rire"], [T_BIG - 0.45, "colere"], [T_ECRASE, "rire"]];
const propsBastC = (t: number): Perso4Props & Vif => ({nom: "Ba", ...BAST, pos: BAST_C, lacet: 180, t, ampl: 0.3, a: poser(bastAng(t)), humeur: "tendu", vif: 0.5, parties: VIF.souffle});
const mainB = (t: number, cote: 1 | -1): V3 => {const v = new THREE.Vector3(0, -0.35, 0.25).applyMatrix4(repereMain4(propsVif(propsBastC(t)), cote)); return [v.x, v.y, v.z];};
const milieu = (a: V3, b: V3): V3 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
const devantMilo = (t: number, dy = 3.6, dz = 1.9): V3 => {const p = miloPos(t).p; return [p[0], dy, p[2] + dz];};
/** Rochers : naissance (du sol à la main), tenue en main, vol en arc jusqu'à la cible, puis coupé, écrasé au sol ou emporté. */
type Rocher = {nait: number; lache: number; arrive: number; cote: 1 | -1 | 0; de: V3; vers: V3; s: number; seed: number; h: number; fin: "coupe" | "sol" | "milo"; incl?: number};
const solB = (cote: number): V3 => [1.4 * -cote, 0, CZ.b - 2.6];
const ROCHERS: Rocher[] = (() => {
	const out: Rocher[] = [];
	out.push({nait: R1 - 0.6, lache: R1, arrive: T_C1, cote: -1, de: mainB(R1, -1), vers: devantMilo(T_C1), s: 1.35, seed: 4, h: 2.2, fin: "coupe", incl: 35});
	out.push({nait: R2 - 0.6, lache: R2, arrive: T_C2, cote: 1, de: mainB(R2, 1), vers: devantMilo(T_C2, 3.2, 1.8), s: 1.3, seed: 7, h: 2.0, fin: "coupe", incl: -40});
	for (let i = 0; i < RAF_N; i++) {
		const l = RAF0 + i * RAF_DT, c: 1 | -1 = i % 2 === 0 ? -1 : 1, arr = l + VOL, cible = miloPos(arr - 0.24).p;
		out.push({nait: l - 0.2, lache: l, arrive: arr, cote: c, de: mainB(l, c), vers: [cible[0] + Math.sin(i * 2.3) * 0.8, 0.4, cible[2] + Math.cos(i * 1.7) * 0.6], s: 0.75 + (i % 3) * 0.18, seed: 11 + i, h: 2.6 + (i % 3) * 0.7, fin: "sol"});
	}
	out.push({nait: T_BIG - 0.45, lache: T_BIG, arrive: T_ECRASE, cote: 0, de: milieu(mainB(T_BIG, -1), mainB(T_BIG, 1)), vers: devantMilo(T_ECRASE, 3.3, 1.7), s: 2.3, seed: 12, h: 1.6, fin: "milo"});
	return out;
})();
const arcV = (de: V3, vers: V3, u: number, h: number): V3 => [mx(de[0], vers[0], u), mx(de[1], vers[1], u) + h * 4 * u * (1 - u), mx(de[2], vers[2], u)];
const RocherVol: React.FC<{r: Rocher; t: number}> = ({r, t}) => {
	if (t < r.nait) return null;
	const rot: V3 = [(t - r.nait) * 7, (t - r.nait) * 4 + r.seed, r.seed * 0.7];
	if (t < r.lache) {
		const tenu = r.cote === 0 ? milieu(mainB(t, -1), mainB(t, 1)) : mainB(t, r.cote);
		const monte = k01(t, r.nait, r.nait + 0.22), sol = r.cote === 0 ? [0, 0, CZ.b - 3] as V3 : solB(r.cote);
		const p: V3 = monte < 1 ? [mx(sol[0], tenu[0], COURBES.sortie(monte)), mx(sol[1], tenu[1], COURBES.sortie(monte)) + 0.8 * Math.sin(Math.PI * monte), mx(sol[2], tenu[2], COURBES.sortie(monte))] : tenu;
		return <>{monte < 1 && <Poussiere5 p={[sol[0], 0.2, sol[2]]} age={t - r.nait} rayon={1.2} n={4} taille={0.5} c="#d8c090" dur={0.9} />}<Roc p={p} s={r.s * (0.4 + 0.6 * COURBES.sortie(monte))} seed={r.seed} rot={rot} /></>;
	}
	const u = (t - r.lache) / (r.arrive - r.lache);
	if (u <= 1) return <Roc p={arcV(r.de, r.vers, u, r.h)} s={r.s} seed={r.seed} rot={rot} />;
	const a = t - r.arrive;
	if (r.fin === "sol") return a < 1.4 ? <><Eclats5 p={[r.vers[0], 0.4, r.vers[2]]} age={a} n={10} vitesse={7} taille={0.3 * r.s} dur={1.2} seed={r.seed} mat={MAT_ROC} /><Poussiere5 p={[r.vers[0], 0.3, r.vers[2]]} age={a} rayon={1.8} n={5} taille={0.45} c="#d8c090" dur={1.1} /></> : null;
	if (r.fin === "coupe") {
		const e = 0.01, v = [(arcV(r.de, r.vers, 1, r.h)[0] - arcV(r.de, r.vers, 1 - e, r.h)[0]) / e / (r.arrive - r.lache), (arcV(r.de, r.vers, 1, r.h)[1] - arcV(r.de, r.vers, 1 - e, r.h)[1]) / e / (r.arrive - r.lache), (arcV(r.de, r.vers, 1, r.h)[2] - arcV(r.de, r.vers, 1 - e, r.h)[2]) / e / (r.arrive - r.lache)];
		if (a > 1.2) return null;
		const p: V3 = [r.vers[0] + v[0] * a * 0.6, Math.max(0.6, r.vers[1] + v[1] * a * 0.6 - 9 * a * a), r.vers[2] + v[2] * a * 0.6];
		return <><RocCoupe p={p} s={r.s} seed={r.seed} k={Math.max(0.001, k01(t, r.arrive, r.arrive + 0.8))} incl={r.incl} ry={0.3} />
			{a < 0.6 && <><Etincelles5 p={r.vers} age={a} n={28} vitesse={10} c="#ffe08a" /><Poussiere5 p={r.vers} age={a} rayon={1.6} n={5} taille={0.45} c="#d8c890" dur={0.8} /></>}</>;
	}
	// emporté avec Milo jusqu'au mur, puis il retombe devant lui
	if (t < T_MUR) {const m = miloPos(t).p; return <Roc p={[m[0], 3.3, m[2] + 1.7]} s={r.s} seed={r.seed} rot={[rot[0] * 0.3, rot[1], rot[2]]} />;}
	const b = t - T_MUR, y = Math.max(r.s * 0.75, 3.3 - 12 * b * b), z = Z_MUR_M + 1.7 + 1.2 * COURBES.sortie(k01(b, 0, 0.7)), x = 0.4 + 3.6 * COURBES.sortie(k01(b, 0.15, 0.9));
	return <Roc p={[x, y, z]} s={r.s} seed={r.seed} rot={[0.3 + b * 0.4, r.seed, 0.4 - 2.2 * COURBES.sortie(k01(b, 0.15, 0.9))]} />;
};
const TRAINEE_C = (dt: number) => repereMain4(propsVif(propsMiloC(dt)), -1);
const CombatTerre: React.FC<{t: number; trainee?: boolean}> = ({t, trainee = true}) => {
	const pm = propsMiloC(t), epee = t > T_EPEE - 0.45;
	const coupe = (tc: number) => t > tc - 0.2 && t < tc + 0.35;
	return <>
		<PlaqueSable p={BAST_C} />
		<PersoVif4 {...propsBastC(t)} expr={BAST_EXPR} />
		<PersoVif4 {...pm} expr={MILO_EXPR} ouverts={t > T_EPEE - 0.2 && t < T_EPEE + 0.3} objetD={epee ? <EpeeLumiere age={t - T_EPEE} variante="etoile" angle={t < T_EPEE + 0.4 ? 0 : 30} roule={t < T_EPEE + 0.4 ? 90 : 0} tourne={t < T_EPEE + 0.4 ? -22 : 0} lumiere={14} /> : undefined} />
		{trainee && (coupe(T_C1) || coupe(T_C2) || (t > T_GLIS && t < T_GLIS + 0.6)) && <TraineeEpee histoire={(dt) => TRAINEE_C(t - dt)} t={t} variante="etoile" angle={30} />}
		<VagueDalles z0={CZ.b - 2} z1={CZ.m - 1} age={t - T_FRAP1} vitesse={30} />
		{t > T_FRAP1 && t < T_FRAP1 + 2.2 && <><Poussiere5 p={[0, 0.3, CZ.b - 3]} age={t - T_FRAP1} rayon={3.5} n={7} taille={0.9} c="#d8c090" /><Anneau5 p={[0, 0.3, CZ.b - 2]} age={t - T_FRAP1} rayon={10} c="#fff0d0" /></>}
		{t > T_LANC - 0.05 && t < T_LANC + 2 && <><Terre5 p={[0, 0, CZ.m - 0.5]} age={t - T_LANC + 0.05} n={4} taille={1.4} dur={1.15} lumiere={16} seed={6} /><Poussiere5 p={[0, 0.3, CZ.m]} age={t - T_LANC} rayon={4} n={6} taille={0.6} c="#d8c090" dur={1.3} /></>}
		{t > T_ATT && t < T_ATT + 1.2 && <Poussiere5 p={[miloPos(T_ATT).p[0], 0.2, miloPos(T_ATT + 0.3).p[2] - 1.2]} age={t - T_ATT} rayon={1.6} n={4} taille={0.32} c="#d8c090" dur={0.9} />}
		{t > T_ROUL + 0.1 && t < T_ROUL + 1.2 && <Poussiere5 p={[0, 0.2, miloPos(T_ROUL + 0.4).p[2]]} age={t - T_ROUL - 0.1} rayon={1.4} n={4} taille={0.3} c="#d8c090" dur={0.8} />}
		{t > T_GLIS && t < T_GLIS + 1.4 && [0, 1, 2].map((i) => {const q = miloPos(T_GLIS + i * 0.15).p; return <Poussiere5 key={i} p={[q[0], 0.15, q[2] - 0.8]} age={t - T_GLIS - i * 0.15} rayon={1.0} n={3} taille={0.28} c="#d8c090" dur={0.8} seed={i + 3} />;})}
		{ROCHERS.map((r, i) => <RocherVol key={i} r={r} t={t} />)}
		{t > T_ECRASE && t < T_ECRASE + 0.7 && <Etincelles5 p={devantMilo(T_ECRASE, 3.3, 1.2)} age={t - T_ECRASE} n={30} vitesse={11} c="#ffe08a" />}
		{t > T_MUR && <><Poussiere5 p={[0, 1.2, MUR_Z + 1]} age={t - T_MUR} rayon={4} n={10} taille={1.2} c="#cdbf9e" dur={2.6} /><Eclats5 p={[0, 3.6, MUR_Z + 0.6]} age={t - T_MUR} n={14} vitesse={6} taille={0.35} dur={1.4} seed={9} mat={MAT_ROC} /></>}
	</>;
};
/** Caméras qui suivent Milo (positions lissées : la caméra a un temps de retard, jamais d'à-coup). */
const suitMilo = (t: number, lag = 0.12): V3 => {const a = miloPos(t - lag).p, b = miloPos(t - lag * 2).p; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];};

// ---------------------------------------------------------------- v4 : combat de Côme contre Naïa (lignes 21-27), même principe (une simulation continue)
const NA0: V3 = [0, 0, 12], CO: V3 = [0, 0, 21];
const COME_SAUT: V3 = [0, PODIUM_Y, 37.4];
const T_SAUTC = L(21) + 0.1, T_ATTC = M(21, "Côme") - 0.02;
const T_MARC0 = T_ATTC + 0.3, T_FEUC = M(22, "Tout") - 0.05, T_VAGUE = M(22, "sait"), T_MARC1 = T_VAGUE - 0.1, T_HIT = M(22, "éteint");
const T_COL = M(23, "enfermé"), T_BLEU = M(24, "feu"), T_BLEU2 = M(24, "Bleu");
const T_BOUT0 = M(25, "colonne"), T_BOUT1 = M(25, "bouillir") + 0.55, T_EXPL = M(25, "explosé");
const T_SORT = T_EXPL + 0.4, T_GEN = M(26, "tombée") - 0.06, T_STOP = L(27) - 0.08;
const MILO_PORTE: V3 = [-2.3, 0, -35.0];
const bout = (t: number) => (t > T_EXPL ? 0 : COURBES.douce2(k01(t, T_BOUT0, T_BOUT1)));
const comePos = (t: number): V3 => {
	if (t < T_SAUTC) return COME_SAUT;
	const s = k01(t, T_SAUTC, T_ATTC);
	if (s < 1) return [0, Math.max(0, PODIUM_Y * (1 - s * s) + 3.2 * s * (1 - s)), mx(COME_SAUT[2], 27, COURBES.doux(s))];
	let x = 0, y = 0, z = 27;
	z -= (27 - CO[2]) * COURBES.doux(k01(t, T_MARC0, T_MARC1));
	z += 0.6 * COURBES.sortie(k01(t, T_HIT, T_HIT + 0.3)) - 0.6 * COURBES.doux(k01(t, T_HIT + 0.5, T_COL));
	if (t < T_EXPL) y += 1.3 * COURBES.doux(k01(t, T_COL + 0.3, T_COL + 1.6));
	else y += Math.max(0, 1.3 - 30 * Math.pow(t - T_EXPL, 2));
	const k = k01(t, T_SORT, T_STOP), kk = Math.pow(k, 1.15);
	z -= (CO[2] - 7) * kk; x += 2.7 * COURBES.doux(k01(k, 0, 0.6));
	return [x, y, z];
};
const COME_DEBOUT: Angles4 = {brasD: [8, 10, 18], brasG: [24, 4, 84, 70, 10], cou: [-6, 0, 0], taille: [-3, 0, 0]};
const comeAng = (t: number): Angles4 => cles(t, [
	{u: -99, a: () => ajouter(COME_DEBOUT, sautille(t, 3, 0.25))},
	{u: T_SAUTC - 0.3, d: 0.22, c: "sortie", a: {brasD: [-30, 20, 40], brasG: [-30, 20, 40], jambeD: [-40, 66, 0, 8], jambeG: [-34, 60, 0, 8], racine: [0, 18, 0], taille: [10, 0, 0], cou: [-14, 0, 0]}},
	{u: T_SAUTC, d: 0.12, c: "sortie", a: {brasD: [40, 70, 20], brasG: [36, 74, 24], jambeD: [-70, 96, 0, 8], jambeG: [-10, 40, 0, 8], racine: [0, 8, 0], taille: [-6, 0, 0], cou: [-8, 0, 0]}},
	{u: T_ATTC, d: 0.06, c: "sortie", a: (x) => reception(x, {super: true, releve: 0.3})},
	{u: T_MARC0, d: 0.25, a: () => marcheFiere(t, {vitesse: 1.3})},
	{u: T_FEUC, d: 0.22, c: "sortie", a: () => prendre(marcheFiere(t, {vitesse: 1.3}), {brasD: [48, -16, 100, 18, -40], brasG: [24, 4, 84, 70, 10]}, ["brasD", "brasG"])},
	{u: T_MARC1, d: 0.3, c: "doux", a: () => ajouter({brasD: [50, -16, 102, 18, -40], brasG: [24, 4, 84, 70, 10], cou: [-8, 10, 6], taille: [-4, 0, -4], jambeD: [-6, 8, 0, 8], jambeG: [4, 4, 0, 8]}, sautille(t, 3, 0.25))},
	{u: T_HIT, d: 0.08, c: "sortie", a: {brasD: [30, 30, 60], brasG: [24, 20, 70, 40, 10], racine: [0, -10, 0], taille: [-8, 0, 6], cou: [10, -26, 8], jambeD: [-24, 26, 0, 8], jambeG: [10, 10, 0, 8]}},
	{u: T_HIT + 0.1, c: "ressort", f: 2, z: 0.55, a: {brasD: [10, 12, 22], brasG: [24, 4, 84, 70, 10], racine: [0, -2, 0], taille: [-4, 0, 0], cou: [-6, 6, 4], jambeD: [-6, 8, 0, 8], jambeG: [4, 4, 0, 8]}},
	{u: T_COL + 0.2, d: 0.9, c: "doux", a: () => ({brasD: [22 + 4 * Math.sin(t * 1.1), 34, 30, 0, -10], brasG: [22 + 4 * Math.sin(t * 1.1 + 1), 34, 30, 0, -10], taille: [-3, 0, 0], jambeD: [-10 + 4 * Math.sin(t * 1.3), 22, -20, 6], jambeG: [-4 + 4 * Math.sin(t * 1.3 + 1), 16, -20, 6], cou: [-4 + 2 * Math.sin(t), 0, 0], racine: [0, 3 * Math.sin(t * 0.9), 0]})},
	{u: T_BLEU2 - 0.12, d: 0.18, c: "sortie", a: {brasD: [36, 58, 36, 0, -30], brasG: [36, 58, 36, 0, -30], jambeD: [-8, 20, -20, 10], jambeG: [-4, 16, -20, 10], taille: [-8, 0, 0], cou: [-10, 0, 0], epaules: [0, 0.06, 0]}},
	{u: T_BLEU2 + 0.06, c: "ressort", f: 2.4, z: 0.4, a: () => ({brasD: [32 + 3 * Math.sin(t * 6), 54, 40, 0, -24], brasG: [32 + 3 * Math.sin(t * 6 + 1), 54, 40, 0, -24], jambeD: [-8, 20, -20, 10], jambeG: [-4, 16, -20, 10], taille: [-6 + 2 * bout(t) * Math.sin(t * 20), 0, 0], cou: [-8, 0, 0], epaules: [0, 0.05, 0]})},
	{u: T_EXPL, d: 0.06, c: "sortie", a: (x) => reception(x, {releve: 0.25})},
	{u: T_SORT, d: 0.3, a: () => marcheFiere(t, {vitesse: 1.35, regard: 0})},
	{u: T_GEN + 0.3, d: 0.3, a: () => marcheFiere(t, {vitesse: 1.35, regard: -8})},
	{u: T_STOP, d: 0.35, c: "doux", a: () => ajouter({...COME_DEBOUT, brasD: [10, 14, 20], cou: [-16, 16, 4], taille: [-5, 0, -6]}, sautille(t, 3, 0.2))},
]);
const COME_EXPR: Ex = [[0, "mepris"], [T_ATTC, "moqueur"], [T_HIT, "mepris"], [T_COL + 0.3, "fermes"], [L(24) - 0.06, "determine"], [T_BLEU2 - 0.02, "mepris"], [T_EXPL + 0.3, "mepris"]];
const propsComeC = (t: number): Perso4Props & Vif => ({nom: "Come", ...COME, pos: comePos(t), lacet: 180, t, ampl: 0.3, a: poser(comeAng(t)), humeur: "fier", vif: 0.6, parties: t > T_COL && t < T_EXPL ? VIF.tete : VIF.souffle});
const naiaPos = (t: number): V3 => [0, 0, NA0[2] - 2.6 * COURBES.sortie(k01(t, T_EXPL, T_EXPL + 0.45)) - 0.5 * COURBES.doux(k01(t, T_BOUT0, T_EXPL))];
const GARDE_N: Angles4 = {brasD: [56, 24, 84, 20, -10], brasG: [50, 24, 90, 20, -10], jambeD: [-24, 30, 0, 10], jambeG: [12, 24, 0, 10], racine: [0, 6, 0], taille: [4, 0, -8], cou: [-6, 6, 0]};
const naiaAng = (t: number): Angles4 => {
	const a = cles(t, [
		{u: -99, a: () => ajouter(GARDE_N, ajouter(sautille(t, 7, 0.9), {brasD: [8 * Math.sin(t * 3.1), 6 * Math.cos(t * 3.1), 10 * Math.sin(t * 3.1 + 1)], brasG: [8 * Math.sin(t * 3.1 + 2), 6 * Math.cos(t * 3.1 + 2), 10 * Math.sin(t * 3.1 + 3)]}))},
		{u: T_VAGUE - 0.65, d: 0.1, a: (x) => lancerEau(x - 0.65, {depart: GARDE_N, tenue: 0.45})},
		{u: T_COL - 0.6, d: 0.1, a: (x) => lancerEau(x - 0.6, {depart: GARDE_N})},
		{u: T_EXPL, d: 0.05, c: "sortie", a: (x) => encaisse(x)},
		{u: T_EXPL + 0.55, d: 0.4, c: "doux", a: () => ({...pose("epuise", t, {sol: false}), cou: [-10, 0, 0]})},
		{u: T_GEN, d: 0.05, a: (x) => tombeGenoux(x)},
	]);
	const b = bout(t), e = t > T_COL && t < T_EXPL ? 0.35 + b : 0;
	return e ? ajouter(a, {brasD: [3 * e * tremble(t, 1, 1.5), 2 * e * tremble(t, 2), 3 * e * tremble(t, 3)], brasG: [3 * e * tremble(t, 4, 1.5), 2 * e * tremble(t, 5), 3 * e * tremble(t, 6)], jambeD: [-10 * b, 22 * b, 0, 0], jambeG: [-6 * b, 18 * b, 0, 0], racine: [0, -6 * b, 0], cou: [1.5 * e * tremble(t, 7), 0, 0]}) : a;
};
const NAIA_EXPR: Ex = [[0, "determine"], [T_VAGUE - 0.2, "colere"], [T_COL + 0.4, "determine"], [T_BOUT0 + 0.3, "peur"], [T_EXPL, "choque"], [T_GEN, "malheureux"], [T_GEN + 0.6, "pleure"]];
const propsNaiaC = (t: number): Perso4Props & Vif => ({nom: "Na", ...NAIA, pos: naiaPos(t), lacet: 0, t, ampl: 0.4, a: poser(naiaAng(t)), humeur: "tendu", vif: 0.6, parties: t > T_GEN ? VIF.tete : VIF.souffle});
const teteCome = (t: number): V3 => {const p = comePos(t); return [p[0], p[1] + 5.3, p[2]];};
const CombatEau: React.FC<{t: number; sansVapeur?: boolean; vapeur?: number; parle?: boolean; regardCome?: [number, number]; traits?: number; cam?: V3}> = ({t, sansVapeur, vapeur = 1, parle, regardCome, traits = 1, cam}) => {
	const pc = propsComeC(t), pn = propsNaiaC(t), b = bout(t), cp = comePos(t);
	const nais = COURBES.sortie(k01(t, T_COL - 0.05, T_COL + 0.6)), ouvert = t > T_COL - 0.05 && t < T_EXPL;
	const feuMain = t > T_FEUC && t < T_HIT, kVague = k01(t, T_VAGUE, T_HIT);
	return <>
		<PersoVif4 {...pc} expr={COME_EXPR} parle={parle ? en("come", t) : 0} regard={regardCome} />
		<PersoVif4 {...pn} expr={NAIA_EXPR} />
		{feuMain && <Feu5 p={paume(propsVif(pc), 0.45, 0.35)} age={t - T_FEUC} dur={9} forme="nappe" s={0.2} lumiere={18} />}
		{t > T_HIT && t < T_HIT + 1 && <NuageVapeur p={paume(propsVif(propsComeC(T_HIT)), 0.45, 0.2)} age={t - T_HIT} R={1.0} n={7} s={0.22} dur={1.0} haut={0.4} seed={2} />}
		{t > T_VAGUE - 0.05 && t < T_HIT + 0.9 && <Eau5 p={[0, 0, mx(NA0[2] + 1.2, CO[2] - 1.5, COURBES.entree(kVague) * 0.6 + kVague * 0.4)]} age={t - T_VAGUE + 0.05} dur={T_HIT - T_VAGUE + 0.75} forme="vague" s={1.5} lumiere={50} />}
		{t > T_HIT - 0.02 && t < T_HIT + 1.0 && <Eau5 p={[cp[0], 0, cp[2] - 0.6]} age={t - T_HIT + 0.02} dur={0.9} forme="colonne" s={0.45} lumiere={40} seed={6} />}
		{ouvert && <>
			<ColonneEau p={[CO[0], 0, CO[2]]} t={t} nais={nais} bout={b} feu={0.25 * k01(t, T_BLEU, T_BLEU + 0.4) + 0.75 * k01(t, T_BLEU2 - 0.04, T_BLEU2 + 0.3)} trait={traits} />
			<BullesEau p={[CO[0], 0, CO[2]]} t={t} r={3.1} h={22 * nais} bout={b} bleu={t > T_BLEU2 ? 1 : 0} />
			{t > T_COL - 0.05 && t < T_COL + 0.9 && <><Anneau5 p={[CO[0], 0.3, CO[2]]} age={t - T_COL} rayon={8} c="#eafcff" /><Eclats5 p={[CO[0], 1, CO[2]]} age={t - T_COL} n={14} vitesse={8} taille={0.3} dur={0.9} seed={3} /></>}
			{b > 0.05 && <VapeurStagne p={[CO[0], 21.5, CO[2]]} t={t} R={3} n={12} s={1.1 * b} o={b} haut={1.4} cycle={1.3} />}
		</>}
		{/* v5 : la flamme bleue, l'image forte. Braises bleues dès « feu », puis elle éclate sur « Bleu » : langues bleu vif à cœur blanc du sol
		    jusqu'au-dessus de la tête (derrière et sur les côtés : le visage reste libre), dessinées APRÈS l'eau (groupe renderOrder 20 : plus
		    lumineuse que l'eau), lumière bleue qui teinte l'eau et les bulles. */}
		{t > T_BLEU - 0.05 && t < T_EXPL && <group renderOrder={20}>
			{t < T_BLEU2 + 0.3 && [0, 1, 2, 3].map((i) => <FlammeCouleur key={i} p={[cp[0] + Math.cos(i * 1.57 + 0.8) * 1.3, cp[1] + 0.1, cp[2] + Math.sin(i * 1.57 + 0.8) * 1.3]} c="#2f7dff" emissif={[1.7, 1.7, 1.8]} t={t} s={0.55} nait={k01(t, T_BLEU + i * 0.08, T_BLEU + 0.3 + i * 0.08)} eteint={k01(t, T_BLEU2 + 0.1, T_BLEU2 + 0.3)} graine={i + 9} />)}
			{t > T_BLEU2 - 0.04 && <>
				<Feu5 p={[cp[0], cp[1] - 0.6, cp[2] + 1.5]} age={t - T_BLEU2 + 0.04} dur={99} forme="colonne" s={0.95} teintes={TEINTES_BLEU} cLum="#3f8cff" lumiere={10} seed={3} />
				<Feu5 p={[cp[0] - 1.65, cp[1] - 0.6, cp[2] - 0.3]} age={t - T_BLEU2 + 0.02} dur={99} forme="colonne" s={0.7} teintes={TEINTES_BLEU} cLum="#3f8cff" lumiere={0} seed={5} />
				<Feu5 p={[cp[0] + 1.65, cp[1] - 0.6, cp[2] - 0.3]} age={t - T_BLEU2} dur={99} forme="colonne" s={0.7} teintes={TEINTES_BLEU} cLum="#3f8cff" lumiere={0} seed={8} />
				<Feu5 p={[cp[0], cp[1] - 0.5, cp[2] - 1.0]} age={t - T_BLEU2} dur={99} forme="nappe" s={0.42} teintes={TEINTES_BLEU} cLum="#3f8cff" lumiere={0} seed={7} />
				{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {const a = i * 0.785 + t * 1.2; return <FlammeCouleur key={i} p={[cp[0] + Math.cos(a) * 2.3, cp[1] + 0.2 + (i % 2) * 1.0, cp[2] + Math.sin(a) * 2.3 + 0.4]} c="#2f7dff" emissif={[1.7, 1.7, 1.8]} t={t} s={1.5} nait={k01(t, T_BLEU2 + i * 0.02, T_BLEU2 + 0.18 + i * 0.02)} graine={i + 2} />;})}
				{[[-1.45, 2.6, 0], [1.45, 2.9, 1], [-1.2, 4.3, 2], [1.25, 4.6, 3], [-0.6, 0.9, 4], [0.7, 1.1, 5]].map(([dx, dy, g]) => <FlammeCouleur key={"c" + g} p={[cp[0] + dx, cp[1] + dy - 0.4, cp[2] - 0.45]} c="#2a6bff" emissif={[1.7, 1.7, 1.8]} t={t} s={1.25 + 0.25 * (g % 2)} nait={k01(t, T_BLEU2 + g * 0.025, T_BLEU2 + 0.16 + g * 0.025)} graine={g + 21} />)}
				<pointLight position={[cp[0], cp[1] + 3.5, cp[2] - 1.2]} color="#3a7dff" intensity={140 * COURBES.sortie(k01(t, T_BLEU2 - 0.04, T_BLEU2 + 0.25))} distance={16} decay={1.5} />
			</>}
		</group>}
		{!sansVapeur && t > T_EXPL && <>
			{vapeur > 0.5 && <NuageVapeur p={[CO[0], 0, CO[2]]} age={t - T_EXPL} R={30} n={56} dur={3.6 + 2.9 * vapeur} s={(0.6 + 0.65 * vapeur)} seed={5} evite={cam} rEvite={9} />}
			{t < T_EXPL + 0.8 && <><Anneau5 p={[CO[0], 3, CO[2]]} age={t - T_EXPL} rayon={26} dur={0.7} c="#ffffff" /><Anneau5 p={[CO[0], 0.4, CO[2]]} age={t - T_EXPL} rayon={30} dur={0.8} c="#eafcff" /><Eclats5 p={[CO[0], 6, CO[2]]} age={t - T_EXPL} n={22} vitesse={14} taille={0.4} dur={1.2} seed={8} /></>}
			<VapeurStagne p={[CO[0], 0, CO[2] - 4]} t={t} R={14} n={20} s={0.5 + 1.7 * vapeur} o={vapeur * (1 - k01(t, T_EXPL + 2.5, T_EXPL + 4.2))} haut={0.6} cycle={3.2} seed={4} />
		</>}
		{t > T_EXPL + 0.2 && <VapeurStagne p={teteCome(t)} t={t} R={0.5} n={7} s={0.32} o={1 - k01(t, T_STOP + 0.6, T_STOP + 1.2)} haut={0.9} cycle={1.1} seed={12} />}
	</>;
};
/** 27b : Milo au pied des tribunes, près de la porte : il encaisse la phrase, serre les poings, tout le corps se tend (épaules qui montent, poids vers l'avant, menton qui baisse). */
const MiloPoing: React.FC<{t: number}> = ({t}) => {
	const k = COURBES.sortie(k01(t, M(27, "paysan") - 0.05, M(27, "paysan") + 0.35));
	const a = poser(ajouter(mix({brasD: [8, 10, 20], brasG: [8, 10, 20], jambeD: [-6, 8, 0, 8], jambeG: [4, 6, 0, 8], cou: [-4, 0, 0]}, {brasD: [14, 16, 54, 20, 30], brasG: [14, 16, 54, 20, 30], jambeD: [-16, 22, 0, 10], jambeG: [8, 16, 0, 10], racine: [0, 6, 0], taille: [8, 0, 0], cou: [8, 0, 0], epaules: [0, 0.09, 0]}, k), {brasD: [k * 1.5 * tremble(t, 1), 0, k * 2 * tremble(t, 2)], brasG: [k * 1.5 * tremble(t, 3), 0, k * 2 * tremble(t, 4)]}));
	return <MiloA t={t} p={MILO_PORTE} lacet={0} expr={[[0, "triste"], [M(27, "paysan"), "colere"]]} a={a} humeur="tendu" vif={1} parties={VIF.corps} regard={[0.2, 0.25]} />;
};

// ---------------------------------------------------------------- mère : mains qui s'effacent
const MERE_A = (t: number, o: {cuillere?: boolean}): Angles4 => {
	const base: Angles4 = {...pose("assis", t, {sol: false}), brasD: [28, -10, 56, 18, 0], brasG: [28, 10, 56, 18, 0], cou: [-6, -14, 0]};
	if (o.cuillere) return {...base, brasD: [40 + 2.5 * S3(t * 23), -16, 72 + 4 * S3(t * 19), 8, -5], cou: [-4, -12, 0]};
	return base;
};
const Mere: React.FC<{t: number; k?: number; long?: number; cuillere?: boolean; expr?: Ex; parle?: boolean; sansOmbre?: boolean; cuillTombe?: number; regard?: [number, number]; grains?: boolean}> = ({t, k = 0, long = 0.5, cuillere, expr = "calme", parle, sansOmbre = true, cuillTombe, regard = [0, -0.5], grains}) => {
	const pm: Perso4Props & Vif = {nom: "Mere", ...MERE4, pos: MERE_C, lacet: 10, t, ampl: 0.5, parle: parle ? en("mere", t) : 0, a: MERE_A(t, {cuillere: cuillere && (cuillTombe === undefined || t < cuillTombe)}), expr, regard, vif: 1.0, humeur: "triste", parties: VIF.assis,
		fantome: k > 0 ? {k, long} : undefined, objetD: cuillere && (cuillTombe === undefined || t < cuillTombe) ? <Cuillere /> : undefined};
	const pv = propsVif(pm);
	const main = new THREE.Vector3(0, 0, 0.2).applyMatrix4(repereMain4(propsVif({...pm, t: cuillTombe ?? t, a: MERE_A(cuillTombe ?? t, {cuillere: true})}), -1));
	const u = cuillTombe === undefined ? -1 : t - cuillTombe, y = Math.max(3.38, main.y - 0.5 * 26 * u * u);
	const E = <SansOmbre actif={sansOmbre}><PersoVif4 {...pm} /></SansOmbre>;
	void pv;
	return <>{E}<Etoffe />
		{cuillTombe !== undefined && u >= 0 && <group position={[main.x + 0.05 * u, y, main.z + 0.15 * u]} rotation={[0.5 + u * 5, 0.3, y <= 3.4 ? 1.3 : u * 3]}><Cuillere /></group>}
		{grains && k > 0.1 && [0, 1, 2].map((i) => <Etincelles5 key={i} p={paume(pv, 0.2, -0.2)} age={((t * 1.1 + i * 0.37) % 1.3)} n={5} vitesse={0.8} dur={1.3} c="#a8d0ff" seed={i + 4} haut={1} />)}
	</>;
};
/** Mère assise à sa table (21-22) : `cuiller` = avant-bras sur la table, la main droite tient la cuillère ; `mains` = les deux mains levées de part et d'autre du buste, paumes vers elle ; `bas` = bras le long du corps. */
type ModeT = "cuiller" | "mains" | "bas";
const aTable = (t: number, mode: ModeT, tient: boolean): Angles4 => {
	const b: Angles4 = {...pose("assis", t, {sol: false}), taille: [4, 0, 0]};
	if (mode === "cuiller") return {...b, brasD: [52 + (tient ? 3 * S3(t * 21) : 0), -10, 18 + (tient ? 4 * S3(t * 17) : 0), 8, -6], brasG: [50, 10, 20, -8, 6], cou: [-4, -12, 0]};
	if (mode === "mains") return {...b, brasD: [24, -40, 98, 20, 0], brasG: [24, 40, 98, -20, 0], cou: [2, -6, 0], taille: [-2, 0, 0]};
	return {...b, brasD: [8, -6, 12, 0, 0], brasG: [8, 6, 12, 0, 0], cou: [0, -8, 0]};
};
const propsTable = (t: number, mode: ModeT, tient: boolean, o: {k?: number; long?: number; net?: boolean} = {}): Perso4Props & Vif => ({nom: "Mere", ...MERE4, pos: MERE_C, lacet: 10, t, ampl: 0.5, a: aTable(t, mode, tient), vif: 1.0, humeur: "nerveux", parties: mode === "bas" ? VIF.assis : VIF.haut, fantome: o.k ? {k: o.k, long: o.long ?? 0.65, net: o.net} : undefined});
const S_CUIL = 0.85, T_TOMBE = 0.28, Y_TABLE = 3.46;
const MereTable: React.FC<{t: number; sansMere?: boolean; mode?: ModeT; k?: number; long?: number; net?: boolean; expr?: Ex; parle?: boolean; regard?: [number, number]; grains?: boolean}> = ({t, sansMere, mode = "cuiller", k = 0, long = 0.65, net, expr = "malheureux", parle, regard = [0.1, -0.2], grains}) => {
	const tient = mode === "cuiller" && t < T_CUILLERE;
	const pm = {...propsTable(t, mode, tient, {k, long, net}), expr, regard, parle: parle ? en("mere", t) : 0, objetD: tient ? <Cuillere s={S_CUIL} /> : undefined};
	const pv = propsVif(pm);
	const hm = new THREE.Vector3(0, 0, 0.3).applyMatrix4(repereMain4(propsVif(propsTable(T_CUILLERE, "cuiller", true)), -1)), u = t - T_CUILLERE;
	let y = hm.y, rz = 0.2;
	if (u >= 0) {
		if (u < T_TOMBE) {y = hm.y - (hm.y - Y_TABLE) * Math.pow(u / T_TOMBE, 2); rz = 0.2 + u * 6;}
		else {const v = u - T_TOMBE, hop = v < 0.32 ? 0.35 * 4 * (v / 0.32) * (1 - v / 0.32) : 0; y = Y_TABLE + hop; rz = 1.5 + (v < 0.32 ? v * 3 : 0.9);}
	}
	const main = (c: -1 | 1) => paume({...pv, a: {...pv.a}}, 0.2, -0.2) && new THREE.Vector3(0, -0.2, 0.2).applyMatrix4(repereMain4(pv, c)).toArray() as V3;
	return <>
		{!sansMere && <SansOmbre><PersoVif4 {...pm} /></SansOmbre>}<Etoffe />
		{mode === "cuiller" && u >= 0 && <group position={[hm.x + 0.1 * Math.min(u, T_TOMBE), y, hm.z + 0.3 * Math.min(u, T_TOMBE)]} rotation={[0.35 + (u < T_TOMBE ? u * 3 : 0), 0.4, rz]}><Cuillere s={S_CUIL} /></group>}
		{grains && k > 0.1 && ([-1, 1] as const).flatMap((c) => [0, 1, 2].map((i) => <Etincelles5 key={`${c}${i}`} p={main(c)} age={((t * 1.1 + i * 0.4 + (c > 0 ? 0.5 : 0)) % 1.3)} n={6} vitesse={1.1} dur={1.3} c="#bfe0ff" seed={i + 4 + c} haut={1.3} />))}
	</>;
};
const POS_CUILLERE: V3 = (() => {const m = new THREE.Vector3(0, 0, 0.3).applyMatrix4(repereMain4(propsVif(propsTable(T_CUILLERE, "cuiller", true)), -1)); return [m.x + 0.1 * T_TOMBE, Y_TABLE, m.z + 0.3 * T_TOMBE];})();
const mainMere = (t: number, o: {cuillere?: boolean} = {}): V3 => paume(propsVif({nom: "Mere", ...MERE4, pos: MERE_C, lacet: 10, t, ampl: 0.5, a: MERE_A(t, o), vif: 0.6, parties: VIF.souffle}), 0.1, -0.2);

// ---------------------------------------------------------------- l'orbe (vide)
const MiloVideA: React.FC<{t: number; lacet: number; expr: Pi; regard?: [number, number]; reflet?: boolean; geste?: Angles4}> = ({t, lacet, expr, regard, reflet = true, geste}) => {
	const p: Perso4Props & Vif = {nom: "Mi", ...MILO, pos: [0, 0, 0], lacet, t, a: poser(ajouter({brasD: [6, 14, 10], brasG: [6, 14, 10], cou: [2, 0, 0]}, geste ?? {})), humeur: "nerveux", vif: 1.1, parties: VIF.debout};
	return <><PersoVif4 {...p} expr={expr} regard={regard} />{reflet && <group position={[0, -0.4, 0]} scale={[1, -1, 1]}><PersoVif4 {...p} expr={expr} regard={regard} /></group>}</>;
};
const SixYeux: React.FC<{t: number; t0: number; pulse: number; ferme?: number}> = ({t, t0, pulse, ferme = 0}) => {
	const P: V3[] = [[-9, 10.5, -26], [0, 14.5, -27], [9, 10.5, -26], [-5.5, 5.2, -25], [5.5, 5.2, -25], [0, 9.2, -24.6]];
	return <>{P.map((p, i) => <GrandOeil5 key={i} p={p} s={2.1} ouvre={lis(k01(t, t0 + i * 0.07, t0 + i * 0.07 + 0.28)) * (1 - ferme)} t={t + i * 0.7} pulse={pulse} regard={[0, -0.3]} />)}</>;
};

// ---------------------------------------------------------------- l'arène : décors de jeu
/** v4 : la foule du premier rang vit toujours (rire qui secoue et rebondit, joie = on exulte en vagues décalées, surprise = recul),
 *  sauf `gel` (le silence voulu du plan 17 : figée dans son recul). */
const Foule6: React.FC<{t: number; z?: number; expr?: Ex; rire?: boolean; gel?: boolean}> = ({t, z = 10, expr = "surpris", rire, gel}) => <>
	{FOULE_F.map((f, i) => {
		const a = gel ? recul(0.55, i) : rire ? ajouter(rireVif(t, i * 1.9), sautille(t, i, 0.6), ["jambeD", "jambeG", "racine"]) : expr === "joie" ? encourager(t, i * 1.7 + 0.3, 1) : ajouter(recul(t - 0.1 - i * 0.06, i), sautille(t, i, 0.3), ["jambeD", "jambeG"]);
		return <PersoVif4 key={i} nom={"Fg" + i} {...f} pos={[-7.5 + i * 3.0, 0, z + (i % 2) * 1.2]} lacet={180 + (i - 2.5) * 8} t={gel ? 17 + i : t + i * 0.7} ampl={gel ? 0 : 0.4} expr={rire ? "rire" : expr} a={poser(a)} humeur="nerveux" vif={gel ? 0 : 0.6} parties={gel ? VIF.tete : VIF.haut} ouverts={gel} />;
	})}
</>;
/** Rochers de Bastien lancés vers Milo : arc de (0,y0,BZ) à (xf,y1,zf), `u` 0…1 ; plusieurs numérotés. */
const arc = (de: V3, vers: V3, u: number, h = 9): V3 => [mx(de[0], vers[0], u), mx(de[1], vers[1], u) + h * 4 * u * (1 - u), mx(de[2], vers[2], u)];
const ROCS_10 = Array.from({length: 10}, (_, i) => ({t0: T_LANCE + i * 0.075, de: [S3(i * 2.1) * 1.6, 6.0 + (i % 3) * 0.6, BZ - 1.5] as V3, vers: [S3(i * 1.7 + 1) * 5.5, 1.6 + (i % 4) * 0.9, MZ + 1.5 - (i % 3) * 3] as V3, s: 0.95 + (i % 4) * 0.25, seed: 3 + i}));
const Volee: React.FC<{t: number; durVol?: number}> = ({t, durVol = 0.55}) => <>
	{ROCS_10.map((r, i) => {const u = (t - r.t0) / durVol; if (u < 0 || u > 1.15) return null; return <Roc key={i} p={arc(r.de, r.vers, Math.min(u, 1), 7)} s={r.s} seed={r.seed} rot={[u * 6, u * 4 + i, i]} />;})}
</>;
/** Une paire de rochers de la partie 10 : arrive vers Milo, tranché à `tc`. */
const RocheVersMilo: React.FC<{t: number; tc: number; seed: number; de: V3; vers: V3; incl?: number; s?: number; dur?: number}> = ({t, tc, seed, de, vers, incl = -25, s = 1.5, dur = 0.8}) => {
	const u = (t - (tc - dur)) / dur;
	if (u < 0) return null;
	const k = k01(t, tc, tc + 0.9);
	if (u <= 1) return <Roc p={arc(de, vers, u, 3.5)} s={s} seed={seed} rot={[u * 5, u * 3, 0.3]} />;
	return <RocCoupe p={[vers[0] + 0.4 * (t - tc), vers[1] - 2.5 * Math.pow(t - tc, 2), vers[2] + 1.5 * (t - tc)]} s={s} seed={seed} k={Math.max(k, 0.001)} incl={incl} ry={0.6} />;
};
const ENVOL_MILO = (t: number): V3 => {const u = k01(t, T_FRAP1 + 0.12, T_FRAP1 + 1.0); return [0, 0.1 + 11 * 4 * u * (1 - u), MZ - 7 * u];};

// ---------------------------------------------------------------- plans
type Suivi = {de: V3; vers: V3; fov?: number; flou?: number};
const VUE0 = {de: [0, 5, 0] as V3, vers: [0, 5, -1] as V3, fov: 40, flou: 0};
const PLANS: (Plan & {gel?: number; foule?: boolean; suivi?: (t: number) => Suivi; sujetF?: (t: number) => V3})[] = [
	// ======================================== A. rafale d'ouverture (ligne 0, 0.25-2.77) : quatre inserts
	{n: "o1", t: 0, lieu: VG, vue: gros([-4.3, 4.6, 47.7], -30, 9.4, {flou: 3, pas: 0.9, fov: 36, dy: 0.2}), sujet: [-4.3, 4.6, 47.7], rayon: 3, ecl: {...ECL_REF.villeSoir, ...PEAU_FONCEE, forcePerso: 1.5},
		jeu: ({t}) => <>
			<PersoVif4 nom="Al" {...ALLUMEUR} pos={[-4.3, 0, 47.7]} lacet={-30} t={t} ampl={0.3} expr={[[0, "vide"], [0.4, "triste"]]} a={poser({brasD: [60 - 14 * lis(k01(t, 0.15, 0.5)), 6, 50, 0, 0], brasG: [20, 8, 30], cou: [8 + 10 * lis(k01(t, 0.15, 0.5)), 0, 0], taille: [6 * lis(k01(t, 0.15, 0.5)), 0, 0], epaules: [0, -0.05 * lis(k01(t, 0.15, 0.5)), 0]})} humeur="las" vif={1.1} parties={VIF.corps} />
			<PersoVif4 nom="Fe" {...ELEVE_FEU} pos={[-1.6, 0, 52.4]} lacet={205} t={t} ampl={0.4} expr="rire" a={poser(miroir(pointerRire(t - 0.12, 3.1, 0.25)))} humeur="joyeux" vif={0.6} parties={VIF.tete} />
			<LanterneRue5 p={[-7.2, 0, 50]} on={0} t={t} />
		</>},
	{n: "o2", t: 0.55, lieu: AR, vue: {de: [1.0, 10.4, 24], vers: [5.5, 11.6, 38.4], a: [3.4, 10.6, 26], aVers: [5.9, 11.6, 38.4], fov: 32, flou: 1}, sujet: [5.6, 11.6, 38], rayon: 3, ecl: {...SOL_MOINS, forcePerso: 1.5},
		jeu: ({t}) => {
			const T = 0.55 + 0.7, close = lis(k01(t, T - 0.2, T + 0.12)), p: Perso4Props = {nom: "Come", ...COME, pos: [5.6, PODIUM_Y, 38.2], lacet: 195, t, ampl: 0.3, a: poser({brasD: [64 + 6 * close, -10, mx(84, 118, close), 0, 0], brasG: [20, 8, 20 + 30 * close], taille: [4 + 8 * close, 0, -10 * close], racine: [0, 5 * close, 0], cou: [6 * close, 8 * close, 0], jambeD: [-10 * close, 14 * close, 0, 8], jambeG: [6 * close, 6, 0, 8]})};
			return <><PersoVif4 {...p} expr="rire" humeur="fier" vif={0.9} parties={VIF.corps} />
				{t < T + 0.12 && <Lumiere5 p={paume(p, 0.42, 0.55)} age={t + 0.5} dur={3} forme="etoile" s={0.17 * (1 - 0.7 * close)} lumiere={8} />}
				{t > T && <Feu5 p={paume(p, 0.4, 0.5)} age={t - T} dur={0.7} forme="nappe" s={0.18} long={3} lumiere={20} />}</>;
		}},
	{n: "o3", t: 1.2, lieu: AR, vue: {de: [-8.5, 5.6, 3.0], vers: [-1.5, 5.4, 16], a: [-7.5, 5.7, 4.5], aVers: [-1.5, 5.5, 16], fov: 40, flou: 2}, sujet: [-1.5, 4.7, 14], rayon: 6, ecl: {...SOL_MOINS, forcePerso: 1.4},
		jeu: ({t}) => <Foule6 t={t + 3} z={14} rire />},
	{n: "o4", t: 1.8, lieu: AR, vue: {de: [2.4, 4.6, 24], vers: [2.4, 4.7, 37], a: [2.4, 4.7, 26], aVers: [2.4, 4.7, 37], fov: 38, flou: 0}, sujet: [2.4, 4.7, 36.4], rayon: 3, ecl: {...SOL_MOINS, forcePerso: 1.5},
		jeu: ({t}) => {const k = k01(t, 1.8, 2.45), a = cles(t, [{u: -99, a: () => pose("marcher", t, {vitesse: 1.0, sol: false})}, {u: 2.3, d: 0.35, c: "doux", a: {brasD: [10, 8, 46, 20, 20], brasG: [10, 8, 46, 20, 20], jambeD: [-8, 8, 0, 6], jambeG: [6, 4, 0, 6], cou: [-4, 0, 0]}}]);
			return <MiloA t={t} p={[PORTE[0], 0, 38.4 - 1.9 * COURBES.sortie(k)]} lacet={180} expr="determine" humeur="tendu" regard={[0, 0]} a={poser(a)} parties={VIF.corps} />;}},
	// ======================================== B. la mère qui s'efface (ligne 1, 2.85-5.98)
	{n: "1a", t: L(1) - 0.04, lieu: CH, vue: gros([MERE_C[0], 5.0, MERE_C[2]], -48, 10.5, {flou: 5, pas: 1.3, dy: 0.2, fov: 34}), sujet: [MERE_C[0], 5.0, MERE_C[2]], rayon: 2.4, ecl: {...ECL_REF.bougie, forcePerso: 0.75},
		jeu: ({t}) => <Mere t={t} expr="triste" regard={[0, -0.4]} />},
	{n: "1b", t: M(1, "Et") - 0.1, lieu: CH, vue: gros([MERE_C[0], 3.9, MERE_C[2]], -22, 8.6, {flou: 3, pas: 0.8, fov: 38, dy: 1.3}), sujet: [MERE_C[0], 3.9, MERE_C[2]], rayon: 2.6, ecl: {...ECL_REF.bougie, forcePerso: 0.9},
		jeu: ({t}) => <Mere t={t} k={lis(k01(t, M(1, "bout"), M(1, "doigts") + 0.3))} long={0.8} grains expr="triste" regard={[0, -0.5]} />},
	{n: "1c", t: M(1, "transparent") - 0.05, lieu: CH, vue: gros([-6.9, 5.4, -3.2], 40, 9.0, {flou: 5, pas: 1.0, dy: 0.1, fov: 34}), sujet: [-6.9, 5.4, -3.2], rayon: 2.4, ecl: {...ECL_REF.bougie, forcePerso: 1.0},
		jeu: ({t}) => <><Mere t={t} k={1} long={0.65} /><PersoVif4 nom="Mi" {...MILO} pos={[-6.9, 0.8, -3.2]} lacet={55} t={t} ampl={0.4} expr={[[0, "surpris"], [M(1, "transparent"), "horreur"]]} a={ajouter({...pose("assis", t, {sol: false}), cou: [-2, 0, 0]}, {taille: [12 * COURBES.sortie(k01(t, M(1, "transparent") - 0.1, M(1, "transparent") + 0.15)), 0, 0], epaules: [0, 0.08 * k01(t, M(1, "transparent"), M(1, "transparent") + 0.1), 0], brasD: [20 * k01(t, M(1, "transparent"), M(1, "transparent") + 0.2), 0, 30 * k01(t, M(1, "transparent"), M(1, "transparent") + 0.2)], brasG: [20 * k01(t, M(1, "transparent"), M(1, "transparent") + 0.2), 0, 30 * k01(t, M(1, "transparent"), M(1, "transparent") + 0.2)]})} humeur="tendu" vif={1} parties={VIF.assis} /></>},
	// ======================================== C. l'Orbe (lignes 2-3)
	{n: "2a", t: L(2) - 0.05, lieu: VI, videRose: 0.5, vue: {de: [0.6, 5.6, 12.5], vers: [0, 7.6, -26], a: [0.3, 5.9, 10], aVers: [0, 8.2, -26], fov: 46, flou: 0}, sujet: [0, 4.7, 0], rayon: 2.6, ecl: {contre: {c: "#d0a0ff", i: 5}, forcePerso: 1.2},
		jeu: ({t}) => <><MiloVideA t={t} lacet={180} expr="peur" geste={{racine: [0, -8 * COURBES.sortie(k01(t, L(2), L(2) + 0.3)), 0], jambeD: [-14 * COURBES.sortie(k01(t, L(2), L(2) + 0.3)), 18 * COURBES.sortie(k01(t, L(2), L(2) + 0.3)), 0, 0], cou: [-10 * COURBES.sortie(k01(t, L(2), L(2) + 0.3)), 0, 0], epaules: [0, 0.06, 0]}} /><SixYeux t={t} t0={L(2) - 0.1} pulse={en("orbe", t)} /></>},
	{n: "2b", t: M(2, "s'efface") - 0.1, lieu: VI, videRose: 0, vue: gros([0.3, 4.4, 1.0], 212, 10.5, {flou: 4, pas: 1.3, fov: 38, tourne: 4}), sujet: [0, 4.7, 0], rayon: 3, ecl: {contre: {c: "#b080ff", i: 7}, forcePerso: 1.7, cleAuto: false, cle: {c: "#ece4ff", i: 4.4, az: 25, el: 15}},
		jeu: ({t}) => <><SolLueur /><MiloVideA t={t} lacet={180} expr={[[0, "peur"], [M(2, "Elle"), "triste"]]} regard={[0.3, 0.2]} reflet={false} geste={{taille: [8 * lis(k01(t, M(2, "Elle"), M(2, "Elle") + 0.5)), 0, 0], cou: [12 * lis(k01(t, M(2, "Elle"), M(2, "Elle") + 0.5)), 0, 0], epaules: [0, -0.06 * lis(k01(t, M(2, "Elle"), M(2, "Elle") + 0.5)), 0]}} /></>},
	{n: "3a", t: L(3) - 0.05, lieu: VI, videRose: 0.5, vue: {de: [0.6, 6.4, 12.5], vers: [0, 8.2, -26], a: [0.3, 6.2, 10], aVers: [0, 8.2, -26], fov: 46, flou: 0}, sujet: [0, 4.7, 0], rayon: 2.6, ecl: {contre: {c: "#d0a0ff", i: 5}, forcePerso: 1.2},
		jeu: ({t}) => <><MiloVideA t={t} lacet={180} expr="surpris" geste={{brasD: [30 * lis(k01(t, L(3), L(3) + 0.4)), 10, 50 * lis(k01(t, L(3), L(3) + 0.4))], brasG: [10, 10, 20], taille: [-4, 0, 6 * lis(k01(t, L(3), L(3) + 0.4))], cou: [-8, 0, 0]}} /><SixYeux t={t} t0={-9} pulse={en("orbe", t)} /></>},
	{n: "3b", t: M(3, "et") - 0.2, lieu: VI, videRose: 0, vue: gros([0.3, 4.4, 1.0], 212, 10.5, {flou: 4, pas: 1.3, fov: 38, tourne: 4}), sujet: [0, 4.7, 0], rayon: 3, ecl: {contre: {c: "#b080ff", i: 7}, forcePerso: 1.7, cleAuto: false, cle: {c: "#ece4ff", i: 4.4, az: 25, el: 15}},
		jeu: ({t}) => <><SolLueur /><MiloVideA t={t} lacet={180} expr={[[0, "surpris"], [M(3, "rends") + 0.2, "triste"]]} regard={[0.3, 0.2]} reflet={false} geste={{taille: [6 * lis(k01(t, M(3, "rends"), M(3, "rends") + 0.5)), 0, 0], cou: [16 * lis(k01(t, M(3, "rends"), M(3, "rends") + 0.5)), 0, 0], brasD: [0, 0, 30], brasG: [0, 0, 30]}} /><OmbreDebout t={t} lv={lis(k01(t, M(3, "rends") - 0.3, M(3, "rends") + 0.3))} />
			<sprite position={[0.7, 6.0, 3.6]} scale={[14, 14, 1]}><spriteMaterial color="#6a38e8" transparent opacity={0.4} depthWrite={false} toneMapped={false} /></sprite></>},
	// ======================================== D. la directrice, le cachot, la mère seule (ligne 4)
	{n: "4a", t: L(4) - 0.05, lieu: AR, vue: gros([LOGE_P[0], LOGE_P[1] + 4.8, LOGE_P[2]], 0, 11.5, {flou: 5, pas: 1.4, dy: 0.0, fov: 34}), sujet: [LOGE_P[0], LOGE_P[1] + 4.8, LOGE_P[2]], rayon: 2.6, ecl: {...SOL_PLUS, forcePerso: 1.7},
		jeu: ({t}) => <Dir t={t} expr={[[0, "mepris"], [M(4, "voit"), "colere"]]} />},
	{n: "4b", t: M(4, "finis") - 0.1, lieu: VI, videRose: 0, vue: {de: [-1.0, 4.6, 12], vers: [1.6, 5.4, -2.5], a: [0, 4.8, 10], aVers: [2.0, 5.4, -2.5], fov: 34, flou: 0}, sujet: null, ecl: {force: 1.1},
		jeu: ({t}) => <Cachot t={t} />},
	{n: "4c", t: M(4, "Et") - 0.05, lieu: CH, vue: {de: [4.8, 8.2, 3.5], vers: [-3.2, 3.8, -5.2], a: [4.0, 7.6, 3.0], aVers: [-3.2, 3.8, -5.2], fov: 46, flou: 0}, sujet: [-2.8, 4.6, -5.8], rayon: 5, ecl: {...ECL_REF.bougie, forcePerso: 0.8},
		jeu: ({t}) => <><Mere t={t} k={0.8} long={0.65} expr="triste" regard={[0, -0.5]} /></>},
	// ======================================== E. Milo serre le poing (ligne 5)
	{n: "5a", t: L(5) - 0.04, lieu: AR, vue: gros([PORTE[0], 4.6, 36.2], 180, 8.6, {flou: 5, pas: 1.0, fov: 34, dy: 0.1}), sujet: [PORTE[0], 4.6, 36.2], rayon: 2.4, ecl: {...SOL_MOINS, forcePerso: 1.7},
		jeu: ({t}) => <MiloA t={t} p={[PORTE[0], 0, 36.2]} lacet={180} expr={[[0, "calme"], [M(5, "gagner") - 0.1, "determine"]]} a={poser({brasD: [6, 8, 12 + 30 * lis(k01(t, M(5, "gagner") - 0.2, M(5, "gagner") + 0.2)), 0, 20], brasG: [6, 8, 12 + 30 * lis(k01(t, M(5, "gagner") - 0.2, M(5, "gagner") + 0.2)), 0, 20], cou: [4 - 8 * lis(k01(t, M(5, "gagner") - 0.2, M(5, "gagner") + 0.2)), 0, 0], taille: [-3 * lis(k01(t, M(5, "gagner") - 0.2, M(5, "gagner") + 0.2)), 0, 0], epaules: [0, 0.05 * lis(k01(t, M(5, "gagner") - 0.2, M(5, "gagner") + 0.2)), 0]})} vif={1} parties={VIF.corps} />},
	{n: "5b", t: M(5, "Seulement") - 0.1, lieu: AR, vue: gros([PORTE[0], 3.6, 36.2], 208, 8.4, {flou: 4, pas: 0.9, fov: 34, dy: 0.4}), sujet: [PORTE[0], 3.8, 36.2], rayon: 2.6, ecl: {...SOL_MOINS, forcePerso: 1.4},
		jeu: ({t}) => {const kb = COURBES.sortie(k01(t, M(5, "Seulement") - 0.35, M(5, "Seulement") + 0.05));
			const p: Perso4Props = {nom: "Mi", ...MILO, pos: [PORTE[0], 0, 36.2], lacet: 180, t, ampl: 0.3, a: poser({brasD: [mx(14, 54, kb), mx(10, -16, kb), mx(30, 88, kb), mx(0, 16, kb), mx(10, -50, kb)], brasG: [6, 6, 10 + 30 * kb, 0, 20], taille: [4 * kb, 0, 8 * kb], cou: [10 * kb, -6 * kb, 0], racine: [0, 3 * kb, 0], jambeD: [-12 * kb, 14 * kb, 0, 8], jambeG: [6, 6, 0, 8], epaules: [0, 0.05 * kb, 0]})};
			const k = lis(k01(t, M(5, "Seulement"), M(5, "Seulement") + 0.5));
			return <><PersoVif4 {...p} expr="determine" humeur="tendu" vif={0.9} parties={VIF.corps} /><Lumiere5 p={paume(p, 0.45, 0.3)} age={t + 2} dur={20} forme="etoile" s={0.1 + 0.12 * k} lumiere={9 + 6 * k} /></>;}},
	// ======================================== F. l'arène : présentation (lignes 6-8)
	{n: "6a", t: L(6) - 0.02, lieu: AR, vue: {de: [-24, 17, -28], vers: [4, 6, 14], a: [-14, 14, -22], aVers: [3, 6, 14], fov: 56, flou: 0}, sujet: null, ecl: {...SOL_MOINS, force: 1.05},
		jeu: ({t}) => <MiloA t={t} p={[PORTE[0] - 2, 0, 34 - 2.5 * (t - L(6))]} lacet={180} expr="determine" a={pose("marcher", t, {vitesse: 0.9})} parties={VIF.marche} />, foule: true},
	{n: "6b", t: M(6, "Vingt") - 0.1, lieu: AR, vue: {de: [-3, 3.2, 12], vers: [3, 14, 44], a: [-2, 3.6, 14], aVers: [3, 15, 44], fov: 52, flou: 0}, sujet: null, ecl: {...SOL_MOINS, force: 1.05},
		jeu: ({t}) => <Foule6 t={t} z={18} expr="joie" rire />},
	{n: "6c", t: M(6, "Premier") - 0.35, lieu: AR, vue: {de: [-5.5, 4.6, -2], vers: [-5.5, 5.2, 24], a: [-5.5, 4.8, 0], aVers: [-5.5, 5.2, 24], fov: 36, flou: 1}, sujet: [-5.5, 5, 23], rayon: 6, ecl: {...SOL_MOINS, forcePerso: 1.3},
		jeu: ({t}) => <Gong p={[-5.5, 0, 24]} ry={0} age={t - T_GONG} />},
	{n: "7a", t: L(7) - 0.04, lieu: AR, vue: {de: [4.5, 1.4, -14.5], vers: [0.4, 6.4, -4.6], a: [3.0, 1.2, -13.4], aVers: [0.4, 6.8, -4.6], fov: 46, flou: 0}, sujet: [0, 6.0, -5], rayon: 4, ecl: {...SOL_MOINS, forcePerso: 1.6},
		jeu: ({t}) => {const k = k01(t, L(7) - 0.1, L(7, 0.55));
			const a = cles(t, [{u: -99, a: () => ajouter(prendre(pose("marcher", t, {vitesse: 0.85, sol: false}), {brasD: [30, 16, 96], brasG: [30, 16, 96]}, ["brasD", "brasG"]), {racine: [0, 6, 3 * S3(t * 5.3)], taille: [6, 0, 5 * S3(t * 5.3)], cou: [-6, 0, 0]})},
				{u: L(7, 0.5), d: 0.3, c: "sortie", a: () => ({...BAST_G, brasD: [58 + 10 * S3(t * 9), -14, 118, 30, 0], brasG: [58 + 10 * S3(t * 9 + 1), -14, 118, 30, 0], cou: [-10, 0, 3 * S3(t * 4)]})}]);
			return <><PlaqueSable p={BAST_P} /><Bast t={t} p={[0, 0, mx(1.5, -5, COURBES.doux(k))]} expr={[[0, "calme"], [M(7, "La"), "mepris"]]} a={poser(a)} vif={0.9} /></>;}},
	{n: "7b", t: M(7, "Deux") - 0.12, lieu: AR, vue: {de: [0, 5.6, -22.5], vers: [0, 5.3, -3.2], a: [0, 5.8, -20.5], aVers: [0, 5.3, -3.2], fov: 42, flou: 0}, sujet: [0, 5.2, -3.2], rayon: 6, ecl: {...SOL_MOINS, forcePerso: 1.5},
		jeu: ({t}) => <><PlaqueSable p={[0, 0, -3.2]} />
			<Bast t={t} p={[2.8, 0, -3.2]} expr="mepris" a={poser(ajouter({...BAST_G, brasD: [58 + 10 * S3(t * 9), -14, 118, 30, 0], brasG: [58 + 10 * S3(t * 9 + 1), -14, 118, 30, 0]}, sautille(t, 5, 0.6)))} vif={0.9} />
			<MiloA t={t} p={[-2.2 - 0.5 * COURBES.sortie(k01(t, M(7, "Deux"), M(7, "Deux") + 0.3)), 0, -3.2]} lacet={180} expr="peur" regard={[0.6, 0.5]} a={poser({brasD: [10, 10, 30], brasG: [10, 10, 30], cou: [-8, 0, 0], racine: [0, -5 * COURBES.sortie(k01(t, M(7, "Deux"), M(7, "Deux") + 0.3)), 0], jambeD: [-14 * COURBES.sortie(k01(t, M(7, "Deux"), M(7, "Deux") + 0.3)), 16, 0, 6], epaules: [0, 0.06, 0]})} humeur="nerveux" vif={1.1} parties={VIF.corps} /></>},
	{n: "8a", t: L(8) - 0.04, lieu: AR, vue: gros([COME_P[0], COME_P[1] + 4.8, COME_P[2]], 180, 10.0, {flou: 5, pas: 1.3, fov: 34, dy: 0.1, tourne: 6}), sujet: [COME_P[0], COME_P[1] + 4.8, COME_P[2]], rayon: 2.6, ecl: {...SOL_MOINS, forcePerso: 1.6},
		jeu: ({t}) => <Come t={t} parle expr={[[0, "moqueur"], [M(8, "tient"), "rire"]]} a={{...pose("repos", t), brasD: [96, -4, 120, 0, 0], brasG: [96, 4, 120, 0, 0], cou: [-4, 0, 0]}} />},
	{n: "8b", t: M(8, "trois") - 0.06, lieu: AR, vue: {de: [0, 10.0, 24.5], vers: [0, 11.0, 38.6], a: [0, 10.4, 26], aVers: [0, 11.0, 38.6], fov: 40, flou: 0}, sujet: [0, 11.2, 38.6], rayon: 5, ecl: {...SOL_MOINS, forcePerso: 1.4},
		jeu: ({t}) => <><Come t={t} expr="rire" a={poser(rireVif(t, 4.4, {manière: "pointe"}))} /><Amis t={t} rire /></>},
	// ======================================== G. Bastien frappe, rochers (lignes 9-11)
	{n: "9a", t: L(9) - 0.04, lieu: AR, vue: {de: [-9.8, 2.0, -19.6], vers: [0, 7.4, -6], a: [-8.6, 1.8, -18.2], aVers: [0, 5.6, -6], fov: 52, flou: 0}, sujet: null, ecl: {...SOL_MOINS, force: 1.05}, chocs: [T_FRAP1],
		jeu: ({t}) => <CombatTerre t={t} />},
	{n: "9b", t: T_FRAP1 + 0.15, lieu: AR, vue: VUE0, suivi: (t) => {const m = suitMilo(t, 0.06); return {de: [23, 4.6 + 0.45 * m[1], mx(m[2], CZ.b, 0.35) + 1], vers: [0, 3.6 + 0.7 * m[1], mx(m[2], CZ.b, 0.3)], fov: 56};}, sujet: null, ecl: {...SOL_D, force: 1.05}, chocs: [T_FRAP1 + 0.3],
		jeu: ({t}) => <CombatTerre t={t} />},
	{n: "9c", t: T_ATT - 0.2, lieu: AR, vue: VUE0, suivi: (t) => {const m = suitMilo(t, 0.05); return {de: [m[0] - 9.0, 2.4 + 0.5 * m[1], m[2] + 9.5], vers: [m[0], 2.6 + 0.8 * m[1], m[2]], fov: 46};}, sujet: null, ecl: {...SOL_PLUS, forcePerso: 1.4}, chocs: [T_ATT],
		jeu: ({t}) => <CombatTerre t={t} />},
	{n: "10a", t: T_EPEE - 0.16, lieu: AR, vue: VUE0, suivi: (t) => {const m = suitMilo(t, 0.05), k = lis(k01(t, T_EPEE - 0.16, T_C1 - 0.24)); return {de: [m[0] + 1.6 - 0.5 * k, 3.6, m[2] + 9.8 - 1.6 * k], vers: [m[0] + 0.4, 3.7, m[2]], fov: 40, flou: 3};}, sujetF: (t) => {const m = miloPos(t).p; return [m[0], 3.8, m[2]];}, rayon: 3, ecl: {...SOL_PLUS, forcePerso: 1.5},
		jeu: ({t}) => <CombatTerre t={t} />},
	{n: "10b", t: T_C1 - 0.24, lieu: AR, vue: VUE0, suivi: (t) => {const m = suitMilo(t, 0.08); return {de: [m[0] + 5.6, 3.8, m[2] - 12.5], vers: [m[0] - 0.6, 3.8, m[2] + 5], fov: 50};}, sujet: null, ecl: {...SOL_MOINS, forcePerso: 1.4}, chocs: [T_C1],
		jeu: ({t}) => <CombatTerre t={t} />},
	{n: "10c", t: M(10, "Puis") - 0.12, lieu: AR, vue: VUE0, suivi: (t) => {const m = suitMilo(t, 0.08); return {de: [m[0] - 13.5, 3.4, m[2] + 1.5], vers: [m[0] + 0.4, 3.8, m[2] + 2.2], fov: 48};}, sujet: null, ecl: {...SOL_PLUS, forcePerso: 1.4}, chocs: [T_C2],
		jeu: ({t}) => <CombatTerre t={t} />},
	{n: "10d", t: RAF0 - 0.05, lieu: AR, vue: {de: [21, 11, 5], vers: [-1, 3.6, -11], a: [20, 10.4, 3.6], aVers: [-0.6, 3.4, -10], fov: 52, flou: 0}, sujet: null, ecl: {...SOL_PLUS, force: 1.05}, chocs: ROCHERS.filter((r) => r.fin === "sol").map((r) => r.arrive).filter((x) => x < T_ROUL + 0.3).slice(0, 2),
		jeu: ({t}) => <CombatTerre t={t} />},
	{n: "10e", t: T_ROUL + 0.3, lieu: AR, vue: VUE0, suivi: (t) => {const m = suitMilo(t, 0.1); return {de: [m[0] - 11.5, 2.6 + 0.4 * m[1], m[2] + 1.8], vers: [m[0] + 0.6, 2.8 + 0.5 * m[1], m[2] + 0.8], fov: 50};}, sujet: null, ecl: {...SOL_PLUS, forcePerso: 1.3}, chocs: ROCHERS.filter((r) => r.fin === "sol").map((r) => r.arrive).filter((x) => x > T_ROUL + 0.3 && x < T_GLIS),
		jeu: ({t}) => <CombatTerre t={t} />},
	{n: "11a", t: T_GLIS - 0.02, lieu: AR, vue: VUE0, suivi: (t) => {const m = suitMilo(t, 0.07); return {de: [-17.5, 5.2, m[2] + 2.0], vers: [m[0], 3.6, m[2] - 0.5], fov: 50};}, sujet: null, ecl: {...SOL_G, force: 1.05}, chocs: [T_ECRASE],
		jeu: ({t}) => <CombatTerre t={t} />},
	{n: "11b", t: T_MUR - 0.18, lieu: AR, vue: {de: [-12.5, 4.8, MUR_Z + 6.4], vers: [0, 3.6, MUR_Z + 1.0], a: [-11.4, 4.6, MUR_Z + 5.8], aVers: [0, 3.3, MUR_Z + 1.0], fov: 42, flou: 0}, sujet: [0, 3.8, MUR_Z + 1.4], rayon: 3.4, ecl: {...SOL_G, forcePerso: 1.5}, chocs: [T_MUR, T_MUR + 0.02],
		jeu: ({t}) => <CombatTerre t={t} />},
	// ======================================== H. le soleil dans un point (lignes 12-14)
	{n: "12a", t: L(12) - 0.04, lieu: AR, vue: gros([0.4, 3.0, Z_MUR_M + 0.35], 0, 9.5, {flou: 5, pas: 1.0, fov: 34, dy: 0.6}), sujet: [0.4, 3.3, Z_MUR_M + 0.35], rayon: 2.6, ecl: {...SOL_PLUS, forcePerso: 1.6},
		jeu: ({t}) => {const h = Math.abs(S3(t * 7.5)), a = cles(t, [{u: -99, a: () => ({...pose("aGenoux", t, {sol: false}), taille: [16 + 4 * h, 0, 0], cou: [10 - 6 * h, 0, 0], epaules: [0, 0.05 * h, 0], brasD: [30, 10, 30, 0, 0], brasG: [34, 10, 26, 0, 0]})},
			{u: M(12, "frapper") - 0.1, d: 0.4, c: "sortie", a: () => ({...pose("unGenou", t, {sol: false}), taille: [8 + 3 * h, 0, 0], cou: [-14, 0, 0], epaules: [0, 0.04 * h, 0]})}]);
			return <><MiloA t={t} p={[0.4, 0, Z_MUR_M + 0.35]} lacet={0} expr={[[0, "douleur"], [M(12, "frapper") - 0.1, "determine"]]} a={poser(a)} parties={VIF.corps} vif={0.8} /><Roc p={[4.0, 2.3 * 0.75, Z_MUR_M + 2.9]} s={2.3} seed={12} rot={[1.5, 12, -1.8]} /></>;}},
	{n: "12b", t: M(12, "Mais") - 0.08, lieu: AR, vue: gros([0, 3.8, -30], -62, 9.0, {flou: 5, pas: 0.9, fov: 34, dy: -1.0, vy: -0.1}), sujet: [0, 4.4, -30], rayon: 2.4, ecl: {...SOL_PLUS, forcePerso: 1.8},
		jeu: ({t}) => {const k = lis(k01(t, M(12, "Mais"), M(12, "Mais") + 0.4)), kp = COURBES.sortie(k01(t, M(12, "Mais") - 0.1, M(12, "Mais") + 0.35));
			return <><MiloA t={t} p={[0.6 * kp, 0, -30 + 0.5 * kp]} lacet={-52} expr={[[0, "determine"], [M(12, "chauffer") - 0.2, "colere"]]} a={poser({cou: [-24 * k, 0, 0], brasD: [20, 10, 20 + 40 * kp, 0, 20], brasG: [20, 10, 20 + 40 * kp, 0, 20], taille: [-6 * k, 0, 0], racine: [0, -3 * k, 0], jambeD: [-18 * (1 - kp) - 4, 20 * (1 - kp), 0, 6], jambeG: [6, 4, 0, 6], epaules: [0, 0.06 * k, 0]})} parties={VIF.corps} vif={0.9} /></>;}},
	{n: "13a", t: L(13) - 0.04, lieu: AR, vue: {de: [10, 2.0, MZ2 - 6.5], vers: [0, 6.4, MZ2 + 2], a: [8.5, 2.2, MZ2 - 5.8], aVers: [0, 6.8, MZ2 + 2], fov: 50, flou: 0}, sujet: null, ecl: {...SOL_PLUS, force: 1.05}, chocs: [T_SERRE],
		jeu: ({t}) => <Milo13 t={t} vis={lis(k01(t, T_SOLEIL - 0.6, T_SOLEIL))} conv={lis(k01(t, T_SOLEIL + 0.2, T_SERRE))} fais={0} />},
	{n: "13b", t: M(13, "serré") - 0.25, lieu: AR, vue: {de: [3.5, 4.4, MZ2 + 15.5], vers: [0, 5.4, MZ2], a: [3.0, 4.6, MZ2 + 14], aVers: [0, 5.6, MZ2], fov: 42, flou: 0}, sujet: null, ecl: {...SOL_MOINS, force: 1.0}, chocs: [T_SERRE],
		jeu: ({t}) => <Milo13 t={t} vis={1} conv={lis(k01(t, T_SOLEIL + 0.2, T_SERRE))} fais={lis(k01(t, M(13, "seul"), M(13, "seul") + 0.3))} face />},
	{n: "13c", t: M(13, "point") - 0.28, lieu: AR, vue: {de: [-5.5, 9.0, -34], vers: [0.5, 3.0, -8], a: [-4.5, 8.4, -32], aVers: [0.5, 2.6, -8], fov: 46, flou: 0}, sujet: null, ecl: {...SOL_HAUT, force: 1.05},
		jeu: ({t}) => <><PlaqueSable p={BAST_P} /><Milo13 t={t} vis={1} conv={1} fais={1} /><Bast t={t} expr="surpris" a={poser(ajouter(recul(t - (M(13, "point") - 0.1), 3), sautille(t, 5, 0.4), ["jambeD", "jambeG"]))} vif={0.9} /></>},
	{n: "14a", t: L(14) - 0.04, lieu: AR, vue: {de: [9, 8.5, BZ - 18], vers: [0, 3.2, BZ], a: [7, 7.5, BZ - 15], aVers: [0, 3.0, BZ], fov: 42, flou: 0}, sujet: null, ecl: {...SOL_HAUT, force: 1.05},
		jeu: ({t}) => <Verre14 t={t} gros={false} />},
	{n: "14b", t: M(14, "pieds") - 0.12, lieu: AR, vue: {de: [3.2, 2.6, BZ - 7.5], vers: [0, 0.9, BZ], a: [2.6, 2.2, BZ - 6.4], aVers: [0, 0.7, BZ], fov: 40, flou: 3}, sujet: [0, 1.6, BZ], rayon: 3, ecl: {...SOL_HAUT, forcePerso: 1.3},
		jeu: ({t}) => <Verre14 t={t} gros />},
	{n: "14c", t: M(14, "Puis") - 0.12, lieu: AR, vue: gros([0, 4.8 * TAILLE_B * 0.85, BZ], 180, 11.5, {flou: 5, pas: 1.2, fov: 36, dy: -1.0}), sujet: [0, 7.6, BZ], rayon: 3.6, ecl: {...SOL_HAUT, forcePerso: 1.6},
		jeu: ({t}) => <><Verre14 t={t} gros={false} sansBast /><Bast t={t} expr={[[0, "surpris"], [T_BLANC + 0.3, "choque"]]} a={poser(ajouter(bastChaud(t, 1, false), {taille: [18 * lis(k01(t, T_ROUGE, T_BLANC)), 0, 0], cou: [24 * lis(k01(t, T_ROUGE, T_BLANC)), 0, 0]}))} vif={0.8} /></>},
	{n: "14d", t: M(14, "du") - 0.1, lieu: AR, vue: {de: [-5.0, 15, BZ - 20], vers: [0, 2.6, BZ], a: [-3.6, 13.4, BZ - 17], aVers: [0, 2.4, BZ], fov: 46, flou: 0}, sujet: null, ecl: {...SOL_HAUT, force: 1.05},
		jeu: ({t}) => <><Verre14 t={t} gros={false} sansBast /><Bast t={t} expr="choque" a={poser(ajouter(bastChaud(t, 1 - lis(k01(t, T_VERRE, T_VERRE + 0.6)), false), {taille: [12, 0, 0], cou: [18, 0, 0]}))} vif={0.8} /></>},
	// ======================================== I. il n'y a plus de terre (lignes 15-16)
	{n: "15a", t: L(15) - 0.04, lieu: AR, vue: {de: [-11, 5.5, BZ - 11], vers: [0, 5.0, BZ], a: [-9.6, 5.5, BZ - 9.5], aVers: [0, 4.6, BZ], fov: 42, flou: 0}, sujet: [0, 5, BZ], rayon: 5, ecl: {...SOL_HAUT, forcePerso: 1.4}, chocs: [T_FRAP2],
		jeu: ({t}) => <><Verre15 t={t} /><PersoVif4 nom="Ba" {...BAST} pos={BAST_P} lacet={180} t={t} ampl={0.3} expr={[[0, "colere"], [T_FRAP2 + 0.1, "surpris"]]} a={poser(frappeSol(t - T_FRAP2, {depart: BAST_G, tenue: 0.45}))} humeur="tendu" vif={0.5} parties={VIF.souffle} /></>},
	{n: "15b", t: T_FRAP2 - 0.1, lieu: AR, vue: {de: [-17, 7.5, BZ + 2.0], vers: [0, 2.6, BZ - 0.8], a: [-16, 7.0, BZ + 1.8], aVers: [0, 2.4, BZ - 0.8], fov: 52, flou: 0}, sujet: null, ecl: {...SOL_G, force: 1.05}, chocs: [T_FRAP2],
		jeu: ({t}) => <><PlaqueSable p={BAST_P} /><VerrePlaque p={BAST_P} rouge={1} blanc={1} verre={1} chaud={0} miroir fissure={lis(k01(t, T_FRAP2, T_FRAP2 + 0.25))} fp={[H15[0], H15[2]]} />
			<PersoVif4 nom="Ba" {...BAST} pos={BAST_P} lacet={180} t={t} ampl={0.3} expr={[[0, "colere"], [T_FRAP2 + 0.05, "surpris"]]} a={poser(frappeSol(t - T_FRAP2, {depart: BAST_G, tenue: 0.45}))} humeur="tendu" vif={0.5} parties={VIF.souffle} /></>},
	{n: "15c", t: M(15, "Rien") + 0.2, lieu: AR, vue: gros([0, 7.2, BZ], 180, 11.0, {flou: 5, pas: 1.1, fov: 36, dy: -1.2}), sujet: [0, 7.6, BZ], rayon: 3.6, ecl: {...SOL_HAUT, forcePerso: 1.7},
		jeu: ({t}) => <><Verre15 t={t} /><Bast t={t} expr="choque" a={poser(ajouter({brasD: [60, -10, 100, 30, 0], brasG: [30, 20, 40], taille: [10, 0, 0], cou: [14, 6, 0], jambeD: [-20, 30, 0, 12], jambeG: [-6, 20, 0, 12], racine: [0, 6, 0]}, {brasD: [2 * tremble(t, 1), 0, 3 * tremble(t, 2)], cou: [tremble(t, 3), 0, 0]}))} vif={0.9} /></>},
	{n: "16a", t: L(16) - 0.04, lieu: AR, vue: {de: [-5.5, 3.0, BZ - 10], vers: [0, 3.0, BZ], a: [-4.5, 3.2, BZ - 9], aVers: [0, 3.2, BZ], fov: 44, flou: 0}, sujet: [0, 3.5, BZ], rayon: 4, ecl: {...SOL_HAUT, forcePerso: 1.3},
		jeu: ({t}) => <><Verre15 t={t} />
			<Bast t={t} a={poser(cles(t, [{u: -99, a: {...BAST_G, brasD: [30, 20, 40], brasG: [30, 20, 40]}},
				{u: T_GLISSE - 0.12, d: 0.14, c: "entree", a: {jambeD: [-62, 10, 0, 16], jambeG: [-18, 30, 0, 22], racine: [0, -22, 6], taille: [-10, 0, 0], brasD: [120, 50, 20], brasG: [60, 60, 30], cou: [16, 0, 0]}},
				{u: T_GLISSE + 0.02, c: "ressort", f: 2.4, z: 0.4, a: (x) => ({jambeD: [-58, 14, 0, 16], jambeG: [-22, 34, 0, 22], racine: [0, -26, 6 - 3 * S3(x * 9)], taille: [-12, 0, 0], brasD: [120 + 40 * S3(x * 14), 56, 20], brasG: [70 + 40 * S3(x * 14 + 2), 60, 30], cou: [18, 0, 0]})}]))} expr={[[0, "surpris"], [T_GLISSE, "peur"]]} vif={0.6} /></>},
	{n: "16b", t: M(16, "Un") - 0.2, lieu: AR, vue: {de: [-9.5, 5.2, -14], vers: [0, 4.6, BZ - 3], a: [-8.5, 5.4, -13], aVers: [0, 4.6, BZ - 3], fov: 44, flou: 0}, sujet: null, ecl: {...SOL_G, force: 1.05}, chocs: [T_COUP2],
		jeu: ({t}) => <Coup16 t={t} />},
	{n: "16c", t: M(16, "et") - 0.18, lieu: AR, vue: {de: [-4.5, 6.0, BARR_Z + 15], vers: [0, 4.0, BARR_Z - 3], a: [-3.8, 5.4, BARR_Z + 12], aVers: [0, 4.0, BARR_Z - 3], fov: 46, flou: 0}, sujet: null, ecl: {...SOL_PLUS, force: 1.05}, chocs: [T_BAR],
		jeu: ({t}) => <Coup16 t={t} lointain />},
	// ======================================== J. silence, Côme applaudit (lignes 17-19)
	{n: "17a", t: L(17) - 0.04, lieu: AR, vue: {de: [-8, 4.2, -2.0], vers: [4, 3.6, 22], a: [-7, 4.4, -1], aVers: [4, 3.6, 23], fov: 54, flou: 0}, sujet: null, ecl: {...SOL_MOINS, force: 1.05}, gel: L(17) - 0.1,
		jeu: ({t}) => <Fige t={L(17) - 0.1} />},
	{n: "17b", t: M(17, "Ils") - 0.02, lieu: AR, vue: {de: [-3, 4.4, 4], vers: [-1.5, 4.5, 12], a: [-2, 4.5, 5], aVers: [-1.5, 4.5, 12], fov: 40, flou: 0}, sujet: null, ecl: {...SOL_MOINS, force: 1.05}, gel: L(17) - 0.1,
		jeu: () => <Foule6 t={0} z={11.5} expr="choque" gel />},
	{n: "18a", t: L(18) - 0.04, lieu: AR, vue: {de: [-4.5, 9.0, 23], vers: [0, 11.2, 38.4], a: [-3.5, 9.4, 25], aVers: [0, 11.6, 38.4], fov: 40, flou: 0}, sujet: [0, 11.2, 38.6], rayon: 5, ecl: {...SOL_MOINS, forcePerso: 1.4},
		jeu: ({t}) => <><Come t={t} expr={[[0, "mepris"], [M(18, "applaudi") - 0.2, "moqueur"]]} a={poser(cles(t, [{u: -99, a: {brasD: [70, -10, 50, 0, 0], brasG: [70, 10, 50, 0, 0], taille: [22, 0, 0], racine: [0, 10, 0], cou: [-20, 0, 0], jambeD: [-10, 10, 0, 6], jambeG: [6, 6, 0, 6]}},
				{u: M(18, "levé") - 0.25, d: 0.45, c: "sortie", a: {brasD: [60, -10, 100, 0, 0], brasG: [60, 10, 100, 0, 0], taille: [-4, 0, 0], racine: [0, -2, 0], cou: [-6, 0, 0], jambeD: [-4, 4, 0, 6], jambeG: [4, 2, 0, 6]}}]))} /><Amis t={t} /></>},
	{n: "18b", t: M(18, "Et") - 0.08, lieu: AR, vue: gros([COME_P[0], COME_P[1] + 4.7, COME_P[2]], 180, 9.0, {flou: 5, pas: 1.0, fov: 34, dy: 0.1, tourne: -6}), sujet: [COME_P[0], COME_P[1] + 4.7, COME_P[2]], rayon: 2.6, ecl: {...SOL_MOINS, forcePerso: 1.6},
		jeu: ({t}) => {const c = Math.max(0, S3((t - M(18, "applaudi")) * 5.2)), a = 1 - lis(k01(t, M(18, "Lentement") - 0.1, M(18, "Lentement") + 0.5));
			return <Come t={t} expr="mepris" a={poser({brasD: [mx(70, 62 - 6 * c, a), mx(-12, 2, a), 112, 0, 0], brasG: [mx(70, 62 - 6 * c, a), mx(12, -2, a), 112, 0, 0], taille: [2 * c, 0, 0], cou: [-4 + 3 * c, 0, 3 * Math.sin(t * 1.5)], racine: [0, 1.5 * c, 0]})} regard={[-0.4, -0.2]} />;}},
	{n: "19a", t: L(19) - 0.04, lieu: AR, vue: gros([COME_P[0], COME_P[1] + 4.8, COME_P[2]], 180, 10.0, {flou: 5, pas: 1.3, fov: 34, dy: 0.0, tourne: 6}), sujet: [COME_P[0], COME_P[1] + 4.8, COME_P[2]], rayon: 2.6, ecl: {...SOL_MOINS, forcePerso: 1.7},
		jeu: ({t}) => {const g = lis(k01(t, M(19, "ombre") - 0.3, M(19, "ombre") + 0.05)) * (1 - lis(k01(t, M(19, "retard") - 0.1, M(19, "retard") + 0.4)));
			return <Come t={t} parle expr={[[0, "moqueur"], [M(19, "ton") - 0.1, "mepris"]]} a={poser({brasD: [10 + 52 * g, 16 - 30 * g, 16 + 30 * g, 0, -30 * g], brasG: [24, 4, 84, 70, 10], cou: [2, mx(0, 10, k01(t, L(19), L(19, 0.5))), 8 * g], taille: [-3, 0, 8 * g], racine: [0, 2 * g, 0]})} />;}},
	{n: "19b", t: M(19, "en") - 0.12, lieu: AR, vue: {de: [-3, 14, -14], vers: [4.2, 0, -3.4], a: [-2, 12.5, -12.5], aVers: [4.2, 0, -3.4], fov: 40, flou: 0}, sujet: null, ecl: {...SOL_COTE, force: 1.05},
		jeu: ({t}) => <Ombre19 t={t} />},
	// ======================================== K. Milo baisse les yeux (ligne 20)
	{n: "20a", t: L(20) - 0.04, lieu: AR, vue: gros([0, 4.5, MF], 0, 8.8, {flou: 5, pas: 1.2, fov: 34, dy: -0.8}), sujet: [0, 4.6, MF], rayon: 2.4, ecl: {...SOL_PLUS, forcePerso: 1.7},
		jeu: ({t}) => <MiloA t={t} p={[0, 0, MF]} lacet={0} expr={[[0, "determine"], [M(20, "yeux") - 0.1, "peur"]]} a={poser({cou: [mx(-2, 16, lis(k01(t, M(20, "baissé"), M(20, "yeux")))), 0, 0], brasD: [10, 10, 20], brasG: [10, 10, 20], taille: [6 * lis(k01(t, M(20, "Il"), M(20, "Il") + 0.5)), 0, 0], epaules: [0, -0.06 * lis(k01(t, M(20, "Il"), M(20, "Il") + 0.5)), 0], jambeD: [-6, 8, 0, 6], jambeG: [4, 4, 0, 6]})} parties={VIF.corps} vif={0.9} />},
	{n: "20b", t: M(20, "Il") - 0.1, lieu: AR, vue: {de: [9, 6.5, -10.5], vers: [4.2, 0.2, -3.4], a: [8, 5.6, -9.5], aVers: [4.2, 0.2, -3.4], fov: 40, flou: 0}, sujet: null, ecl: {...SOL_COTE, force: 1.05},
		jeu: ({t}) => <Ombre19 t={t + 0.6} />},
	// ======================================== K2. v4 : le tour de Côme contre Naïa (lignes 21-27)
	{n: "21a", t: L(21) - 0.04, lieu: AR, vue: {de: [-6.2, 1.8, 17.5], vers: [0, 6.4, 33], a: [-5.0, 1.9, 19.2], aVers: [0, 3.8, 29], fov: 50, flou: 0}, sujet: null, ecl: {...SOL_MOINS, force: 1.05}, chocs: [T_ATTC],
		jeu: ({t}) => <CombatEau t={t} />},
	{n: "21b", t: M(21, "Contre") - 0.06, lieu: AR, vue: gros([NA0[0], 4.5, NA0[2]], 20, 9.4, {flou: 4, pas: 1.3, fov: 36, dy: -0.4, tourne: 8}), sujet: [NA0[0], 4.5, NA0[2]], rayon: 2.6, ecl: {...SOL_PLUS, forcePerso: 1.6},
		jeu: ({t}) => <CombatEau t={t} />},
	{n: "22a", t: M(22, "Tout") - 0.08, lieu: AR, vue: {de: [-24, 6.4, 16.5], vers: [0, 4.0, 16.5], a: [-21.5, 5.8, 17.2], aVers: [0, 4.0, 17.2], fov: 50, flou: 0}, sujet: null, ecl: {...SOL_G, force: 1.05},
		jeu: ({t}) => <CombatEau t={t} />},
	{n: "22b", t: T_HIT - 0.24, lieu: AR, vue: gros([0, 4.6, CO[2]], 105, 12.5, {flou: 0, pas: 1.2, fov: 40, dy: -0.2}), sujet: null, ecl: {...SOL_MOINS, forcePerso: 1.5}, chocs: [T_HIT],
		jeu: ({t}) => <CombatEau t={t} />},
	{n: "23a", t: L(23) - 0.04, lieu: AR, vue: {de: [3.7, 5.0, 4.2], vers: [0, 6.8, 22], a: [3.0, 4.6, 5.6], aVers: [0, 10.5, 22], fov: 50, flou: 0}, sujet: null, ecl: {...SOL_MOINS, force: 1.05}, chocs: [T_COL],
		jeu: ({t}) => <CombatEau t={t} />},
	{n: "23b", t: M(23, "haute") - 0.12, lieu: AR, vue: {de: [-12.5, 1.3, 4.6], vers: [0, 9, 20], a: [-11.4, 1.4, 6.2], aVers: [0, 14.5, 21], fov: 60, flou: 0}, sujet: null, ecl: {...SOL_MOINS, force: 1.05},
		jeu: ({t}) => <CombatEau t={t} />},
	{n: "24a", t: L(24) - 0.04, lieu: AR, vue: gros([0, 7.0, CO[2]], 180, 9.6, {flou: 5, pas: 1.4, fov: 36, dy: 0.2}), sujet: [0, 7.0, CO[2] - 3.4], rayon: 2.6, ecl: {...SOL_MOINS, forcePerso: 1.3},
		jeu: ({t}) => <CombatEau t={t} traits={0.12} />},
	{n: "24b", t: T_BLEU - 0.2, lieu: AR, vue: gros([0, 5.6, CO[2]], 172, 8.0, {flou: 4, pas: 1.6, fov: 36, dy: -0.4}), sujetF: (t) => {const h = teteCome(t); return [h[0], h[1] - 0.6, h[2]];}, rayon: 2.6, ecl: {...SOL_MOINS, forcePerso: 1.3},
		jeu: ({t}) => <CombatEau t={t} traits={0.12} />},
	{n: "24c", t: T_BLEU2 - 0.1, lieu: AR, vue: gros([0, 6.2, CO[2]], 194, 9.0, {flou: 2, pas: 1.4, fov: 50, dy: 0.6}), sujetF: (t) => {const h = teteCome(t); return [h[0], h[1] - 0.6, h[2]];}, rayon: 3, ecl: {...SOL_MOINS, forcePerso: 1.2},
		jeu: ({t}) => <CombatEau t={t} traits={0.12} />},
	{n: "25a", t: L(25) + 0.35, lieu: AR, vue: {de: [-19, 3.8, 12.5], vers: [0, 9, 18], a: [-18, 3.6, 13.6], aVers: [0, 10, 18.5], fov: 58, flou: 0}, sujet: null, ecl: {...SOL_G, force: 1.05},
		jeu: ({t}) => <CombatEau t={t} />},
	{n: "25b", t: M(25, "bouillir") + 0.05, lieu: AR, vue: gros([0, 6.2, CO[2]], 160, 9.5, {flou: 3, pas: 1.4, fov: 38, dy: 0.6}), sujet: [-1.1, 6.2, CO[2] - 3.2], rayon: 3, ecl: {...SOL_MOINS, forcePerso: 1.2},
		jeu: ({t}) => <CombatEau t={t} traits={0.35} />},
	{n: "25c", t: M(25, "Puis") - 0.08, lieu: AR, vue: {de: [-17, 8.6, -4], vers: [0, 8, 19], a: [-18.5, 9.4, -6], aVers: [0, 8, 19], fov: 60, flou: 0}, sujet: null, ecl: {...SOL_MOINS, force: 1.05}, chocs: [T_EXPL, T_EXPL + 0.03],
		jeu: ({t}) => <CombatEau t={t} cam={[mx(-17, -18.5, k01(t, M(25, "Puis") - 0.08, M(25, "vapeur") - 0.08)), 9, mx(-4, -6, k01(t, M(25, "Puis") - 0.08, M(25, "vapeur") - 0.08))]} />},
	{n: "25d", t: M(25, "vapeur") - 0.08, lieu: AR, vue: {de: [24, 17, -16], vers: [0, 2, 15], a: [25, 18, -18], aVers: [0, 2, 14], fov: 58, flou: 0}, sujet: null, ecl: {...SOL_D, force: 1.05},
		jeu: ({t}) => <CombatEau t={t} cam={[24.5, 17.5, -17]} />},
	{n: "26a", t: L(26) - 0.04, lieu: AR, vue: VUE0, suivi: (t) => {const c = comePos(t - 0.08); return {de: [c[0] + 1.6, 3.0, c[2] - 7.8], vers: [c[0], 4.3, c[2]], fov: 42};}, sujetF: (t) => teteCome(t), rayon: 3, ecl: {...SOL_MOINS, forcePerso: 1.5},
		jeu: ({t}) => <CombatEau t={t} vapeur={0.8} cam={(() => {const c = comePos(t - 0.08); return [c[0] + 1.6, 3.0, c[2] - 7.8] as V3;})()} />},
	{n: "26b", t: T_GEN - 0.08, lieu: AR, vue: VUE0, suivi: (t) => {const n = naiaPos(t), k = lis(k01(t, T_GEN - 0.08, M(26, "Il") - 0.1)); return {de: [n[0] - 3.6, 3.4 - 0.6 * k, n[2] + 8.6 - 1.2 * k], vers: [n[0], 3.4 - 1.0 * k, n[2]], fov: 40};}, sujetF: (t) => {const n = naiaPos(t); return [n[0], 3, n[2]];}, rayon: 3, ecl: {...SOL_PLUS, forcePerso: 1.5},
		jeu: ({t}) => <CombatEau t={t} vapeur={0.35} />},
	{n: "26c", t: M(26, "Il") - 0.1, lieu: AR, vue: {de: [-8.2, 2.5, 6.6], vers: [1.2, 3.6, 11.0], a: [-7.6, 2.5, 6.0], aVers: [1.4, 3.6, 9.4], fov: 46, flou: 0}, sujet: null, ecl: {...SOL_G, forcePerso: 1.4},
		jeu: ({t}) => <CombatEau t={t} vapeur={0.2} />},
	{n: "27a", t: L(27) - 0.04, lieu: AR, vue: VUE0, suivi: (t) => {const h = teteCome(t), k = lis(k01(t, L(27) - 0.04, L(27) + 0.7)); return {de: [h[0] + 0.8, h[1] - 0.6, h[2] - 7.2 + 0.9 * k], vers: [h[0], h[1] - 0.2, h[2]], fov: 34, flou: 5};}, sujetF: (t) => {const h = teteCome(t); return [h[0], h[1] - 0.4, h[2]];}, rayon: 2.4, ecl: {...SOL_MOINS, forcePerso: 1.6},
		jeu: ({t}) => <CombatEau t={t} vapeur={0.3} parle regardCome={[-0.25, 0.4]} />},
	{n: "27b", t: M(27, "paysan") - 0.1, lieu: AR, vue: gros([MILO_PORTE[0], 4.6, MILO_PORTE[2]], 0, 8.6, {flou: 5, pas: 1.3, fov: 34, dy: -0.4, tourne: -6}), sujet: [MILO_PORTE[0], 4.6, MILO_PORTE[2]], rayon: 2.4, ecl: {...SOL_PLUS, forcePerso: 1.7},
		jeu: ({t}) => <MiloPoing t={t} />},
	// ======================================== L. la mère le soir (lignes 21-22)
	{n: "28a", t: L(28) - 0.04, lieu: CH, vue: gros([MERE_C[0] - 0.4, 4.3, MERE_C[2] + 1.0], -45, 9.2, {flou: 2, pas: 1.2, dy: 0.7, fov: 40, vy: 0.0}), sujet: [MERE_C[0], 4.6, MERE_C[2] + 0.5], rayon: 4, ecl: {...ECL_REF.bougie, forcePerso: 1.3},
		jeu: ({t}) => <><pointLight position={[3, 8, 2]} color="#ffd8a8" intensity={40} distance={24} decay={1.5} /><MereTable t={t} mode="cuiller" expr={[[0, "malheureux"], [T_CUILLERE - 0.2, "peur"]]} regard={[0.15, -0.15]} /></>},
	{n: "28i", t: T_CUILLERE + 0.16, lieu: CH, vue: {de: [POS_CUILLERE[0] + 1.0, POS_CUILLERE[1] + 2.6, POS_CUILLERE[2] + 5.0], vers: [POS_CUILLERE[0], POS_CUILLERE[1] + 0.1, POS_CUILLERE[2]], a: [POS_CUILLERE[0] + 0.8, POS_CUILLERE[1] + 2.2, POS_CUILLERE[2] + 4.4], aVers: [POS_CUILLERE[0], POS_CUILLERE[1] + 0.1, POS_CUILLERE[2]], fov: 32, flou: 0}, sujet: [POS_CUILLERE[0], POS_CUILLERE[1], POS_CUILLERE[2]], rayon: 2.5, ecl: {...ECL_REF.bougie, forcePerso: 1.0}, chocs: [T_CUILLERE + T_TOMBE],
		jeu: ({t}) => <><pointLight position={[3, 8, 2]} color="#ffd8a8" intensity={40} distance={24} decay={1.5} /><MereTable t={t} sansMere mode="cuiller" /></>},
	{n: "28b", t: M(28, "Ses") - 0.1, lieu: CH, vue: gros([MERE_C[0] - 0.2, 4.5, MERE_C[2] + 0.6], -42, 8.4, {flou: 2, pas: 1.0, dy: 0.5, fov: 42}), sujet: [MERE_C[0], 4.6, MERE_C[2] + 0.5], rayon: 4, ecl: {...ECL_REF.bougie, forcePerso: 1.3},
		jeu: ({t}) => <><pointLight position={[3, 8, 2]} color="#ffd8a8" intensity={40} distance={24} decay={1.5} /><MereTable t={t} mode="mains" net k={lis(k01(t, M(28, "s'effaçaient") - 0.2, M(28, "coudes")))} long={1.0} expr="peur" regard={[0.0, -0.1]} grains /></>},
	{n: "29a", t: L(29) - 0.04, lieu: CH, vue: gros([MERE_C[0], 5.3, MERE_C[2]], -30, 8.4, {flou: 5, pas: 1.0, dy: 0.1, fov: 32}), sujet: [MERE_C[0], 5.2, MERE_C[2]], rayon: 2.4, ecl: {...ECL_REF.bougie, forcePerso: 0.9},
		jeu: ({t}) => <MereTable t={t} mode="bas" parle expr={[[0, "joie"], [M(29, "Gagne"), "sourire"]]} regard={[0.3, 0]} />},
	// ======================================== M. minuit : le tableau des combats (lignes 23-24)
	{n: "30a", t: L(30) - 0.05, lieu: VG, vue: {de: [-8, 6.4, 33], vers: [5.4, 5.6, 40], a: [-6.5, 6.2, 34], aVers: [5.4, 5.6, 40], fov: 44, flou: 0}, sujet: [5.4, 5.4, 40], rayon: 5, ecl: {...NUIT_RUE, forcePerso: 1.4},
		jeu: ({t}) => <Tableau t={t} />},
	{n: "30b", t: M(30, "affiché") - 0.05, lieu: VG, vue: {de: [-3.0, 6.0, 34.0], vers: [5.4, 5.4, 40], a: [-1.0, 5.8, 35.5], aVers: [5.4, 5.4, 40], fov: 26, flou: 0}, st: 1560, sujet: [5.4, 5.4, 40], rayon: 3, ecl: {...NUIT_RUE, forcePerso: 1.4},
		jeu: ({t}) => <Tableau t={t} />},
	{n: "31a", t: L(31) - 0.04, lieu: VG, vue: {de: [-5.0, 6.8, 30.5], vers: [5.4, 6.0, 40], a: [-3.4, 6.6, 32.5], aVers: [5.4, 6.0, 40], fov: 27, flou: 0}, st: 1560, sujet: [5.4, 6.1, 40], rayon: 3, ecl: {...NUIT_RUE, forcePerso: 1.3},
		jeu: ({t}) => <Tableau t={t} />},
	{n: "31b", t: M(31, "Zéphine") - 0.1, lieu: VG, vue: gros([0, 4.8, 64], 180, 9.6, {flou: 5, pas: 1.2, fov: 34, dy: 0.2}), sujet: [0, 4.8, 64], rayon: 2.6, ecl: {...NUIT_RUE, forcePerso: 1.8},
		jeu: ({t}) => <><PersoVif4 nom="Ze" {...ZEPHINE} pos={[0, 0, 64]} lacet={180} t={t} ampl={0.4} expr="moqueur" a={zephAng(t)} humeur="fier" vif={0.9} parties={VIF.corps} />
				<Foudre5 p={[0, 0, 64]} age={t - M(31, "Zéphine") + 0.5} dur={30} forme="sphere" r={1.45} seed={4} lumiere={24} />
			{[0, 1, 2].map((i) => <Foudre5 key={i} p={[S3(i * 2.4) * 3.2, 0, 64 + Math.cos(i * 2.4) * 1.6]} age={((t * 1.7 + i * 0.37) % 0.9)} dur={0.9} forme="eclair" h={13} seed={i + 2} lumiere={50} />)}</>},
	{n: "31c", t: M(31, "foudre") - 0.1, lieu: VG, vue: gros([0, 4.4, 64], 160, 8.4, {flou: 5, pas: 1.0, fov: 34, dy: -0.2}), sujet: [0, 4.6, 64], rayon: 2.6, ecl: {...NUIT_RUE, forcePerso: 1.8},
		jeu: ({t}) => <><PersoVif4 nom="Ze" {...ZEPHINE} pos={[0, 0, 64]} lacet={180} t={t} ampl={0.4} expr="moqueur" a={zephAng(t)} humeur="fier" vif={0.9} parties={VIF.corps} />
				<Foudre5 p={[0, 0, 64]} age={t - M(31, "foudre") + 0.5} dur={30} forme="sphere" r={1.45} seed={4} lumiere={24} /></>},
	// ======================================== N. personne n'avait tenu (ligne 25)
	{n: "32a", t: L(32) - 0.04, lieu: AR, vue: {de: [2.0, 6.5, 8], vers: [0, 4.2, -14], a: [1.6, 6.0, 4], aVers: [0, 4.2, -16], fov: 46, flou: 0}, sujet: [0, 4.6, -6], rayon: 5, ecl: {...SOL_PLUS, forcePerso: 1.3},
		jeu: ({t}) => <Eclair25 t={t} />},
	{n: "32b", t: T_ECLAIR - 0.12, lieu: AR, vue: {de: [-3.0, 5.4, -4], vers: [0, 4.6, -14], a: [-2.6, 5.2, -6], aVers: [0, 4.6, -14.5], fov: 40, flou: 0}, sujet: [0, 4.4, -14], rayon: 4, ecl: {...SOL_PLUS, forcePerso: 1.3}, chocs: [T_ECLAIR],
		jeu: ({t}) => <Eclair25 t={t} />},
	{n: "32c", t: T_ECLAIR + 0.35, lieu: AR, vue: gros([0, 3.0, -13.6], 20, 9, {flou: 5, pas: 1.0, fov: 34, dy: 1.0}), sujet: [0, 3.2, -13.6], rayon: 3, ecl: {...SOL_PLUS, forcePerso: 1.4},
		jeu: ({t}) => <Eclair25 t={t} />},
	// ======================================== O. sous le lit (ligne 26)
	{n: "33a", t: L(33) - 0.04, lieu: CH, vue: {de: [9.6, 7.4, 4.0], vers: [8.3, 2.6, -4.6], a: [9.2, 7.0, 3.2], aVers: [8.3, 2.6, -4.6], fov: 46, flou: 0}, sujet: [8.3, 3.0, -4.4], rayon: 4, ecl: {forcePerso: 0.9, force: 0.7, etal: {expo: 1.0}},
		jeu: ({t}) => <ChambreNuit t={t} />},
	{n: "33b", t: M(33, "noir") - 0.1, lieu: CH, vue: {de: [8.3, 1.9, 3.4], vers: [8.3, 0.9, -2.7], a: [8.3, 1.6, 2.2], aVers: [8.3, 0.9, -2.7], fov: 34, flou: 0}, sujet: null, ecl: {force: 0.55, etal: {expo: 1.0}},
		jeu: ({t}) => <><ChambreNuit t={t} /><OmbreRieuse p={[8.3, 0.85, -2.62]} ry={0} t={t} t0={M(33, "noir") + 0.1} rire={lis(k01(t, M(33, "ombre") + 0.15, M(33, "riait") + 0.1))} s={0.7} /></>},
];

// ---------------------------------------------------------------- scènes réutilisées par plusieurs plans
/** Milo, bras droit levé vers le ciel (13-14) : les rayons convergent dans sa paume, puis un fin faisceau vers le sable sous Bastien. */
const miloLeve = (t: number): Perso4Props => {const k = lis(k01(t, L(13), T_SOLEIL)), e = lis(k01(t, T_SOLEIL, T_SERRE));
	return {nom: "Mi", ...MILO, pos: [0, 0, MZ2], lacet: 0, t, ampl: 0.3, a: poser({brasD: [mx(40, 160, k), 10, 20], brasG: [20 + 10 * e, 10 + 20 * e, 20 + 50 * e, 0, 20 * e], cou: [-10 - 8 * k, 0, 0], taille: [-6 * k, -4 * k, 0], racine: [0, -3 * k, 0], jambeD: [-14 * k, 10 * k, 0, 10], jambeG: [8 * k, 6, 0, 10], epaules: [0, 0.04 * e, 0]})};};
const MAIN_LEVEE: V3 = paume(propsVif({...miloLeve(0), a: {...pose("repos", 0), brasD: [160, 10, 20], brasG: [20, 10, 20], cou: [-10, 0, 0]}}), 0.1, -0.2);
const Milo13: React.FC<{t: number; vis: number; conv: number; fais: number; face?: boolean}> = ({t, vis, conv, fais, face}) => <>
	<PersoVif4 {...miloLeve(t)} expr={face ? "colere" : "determine"} humeur="tendu" vif={0.9} parties={VIF.corps} />
	{!(getInputProps() as {noSol?: boolean}).noSol && <SoleilConcentre main={MAIN_LEVEE} cible={[0, 0.2, BZ]} vis={vis} conv={conv} fais={fais} dir={DIR_SOL} />}
</>;
/** v4 : Bastien sur le sable qui chauffe : il passe d'un pied sur l'autre de plus en plus vite (`k` 0…1), bras écartés pour l'équilibre. */
const bastChaud = (t: number, k: number, pose_ = true): Angles4 => {
	const f = 2.2 + 1.6 * k, s = S3(t * f * Math.PI * 2), lD = Math.max(0, s) * k, lG = Math.max(0, -s) * k;
	const a: Angles4 = {...BAST_G, brasD: [30 + 16 * k, 24 + 20 * k, 40, 0, 0], brasG: [30 + 16 * k, 24 + 20 * k, 40, 0, 0], jambeD: [-12 - 36 * lD, 18 + 62 * lD, 0, 12], jambeG: [-6 - 36 * lG, 14 + 62 * lG, 0, 12], racine: [0, 4, 6 * s * k], taille: [6, 4 * s * k, 0], cou: [12 * k, 0, -4 * s * k]};
	return pose_ ? poser(a) : a;
};
/** v4 : Zéphine : poids sur une hanche qui balance, une main sur la hanche, l'autre qui fait crépiter ses doigts. */
const zephAng = (t: number): Angles4 => poser(ajouter({brasD: [24, 16, 50, 0, -10 + 10 * S3(t * 9)], brasG: [24, 4, 84, 70, 10], cou: [0, 8, 4], taille: [0, 4, 0]}, ajouter(sautille(t, 6, 0.4), {racine: [0, 0, 3 * S3(t * 2.4)], brasD: [2 * tremble(t, 4, 2), 0, 3 * tremble(t, 5, 2)]})));
/** 14 : sable → braise → blanc → verre. `gros` : cadrage serré sur les pieds. */
const Verre14: React.FC<{t: number; gros: boolean; sansBast?: boolean}> = ({t, gros: g, sansBast}) => {
	const rouge = lis(k01(t, T_ROUGE0, T_ROUGE + 0.2)), blanc = lis(k01(t, T_BLANC - 0.2, T_BLANC + 0.3)), verre = lis(k01(t, T_VERRE - 0.15, T_VERRE + 0.25));
	return <>
		<PlaqueSable p={BAST_P} /><VerrePlaque p={BAST_P} rouge={rouge} blanc={blanc} verre={verre} chaud={1 - lis(k01(t, T_VERRE + 0.1, T_VERRE + 1.0))} />
		{!sansBast && <Bast t={t} expr="surpris" a={bastChaud(t, rouge)} vif={0.8} />}
		{!g && <PersoVif4 {...miloLeve(t)} expr="colere" humeur="tendu" vif={0.2} parties={VIF.souffle} />}
		<SoleilConcentre main={MAIN_LEVEE} cible={[0, 0.2, BZ]} vis={1} conv={1} fais={1 - lis(k01(t, T_VERRE, T_VERRE + 0.5)) * 0.2} dir={DIR_SOL} />
		{rouge > 0.1 && <Etincelles5 p={[0, 0.3, BZ]} age={(t - T_ROUGE0) % 0.9} n={14} vitesse={4} dur={0.9} c="#ff9a40" seed={3} />}
		{rouge > 0.2 && !g && <Poussiere5 p={[0, 0.3, BZ]} age={t - T_ROUGE0} rayon={3.5} n={5} taille={0.7} c="#fff0e0" dur={4} />}
	</>;
};
/** Verre refroidi (plans 15-16). */
const Verre15: React.FC<{t: number}> = ({t}) => <><PlaqueSable p={BAST_P} /><VerrePlaque p={BAST_P} rouge={1} blanc={1} verre={1} chaud={0.05} fissure={t > M(15, "Rien") ? 1 : 0} /></>;
/** 16 : Bastien glisse, Milo jaillit (traînée blanche), un seul coup, Bastien traverse la barrière. */
const BAST_FIN = (t: number): {p: V3; a: Angles4} => {
	const u = t - T_COUP2, k = lis(k01(u, 0, T_BAR - T_COUP2 + 0.4));
	const z = u < 0 ? BZ : BZ + 33 * Math.pow(k01(u, 0, 1.25), 0.82);
	return {p: [0, u < 0 ? 0 : 1.6 * Math.sin(Math.min(1, k01(u, 0, 0.6)) * Math.PI) + (u > 1.1 ? -1.2 * k01(u, 1.1, 1.4) : 0), z], a: u < 0 ? {...pose("repos", t), brasD: [90, 30, 20], brasG: [90, 30, 20], taille: [-8, 0, 0]} : pose("chuteArriere", u)};
};
const Coup16: React.FC<{t: number; lointain?: boolean}> = ({t, lointain}) => {
	const b = BAST_FIN(t), enplace = t < T_DASH + 0.2, zm = enplace ? MZ2 : BZ - 3.6;
	const age = t - T_COUP2;
	const a: Angles4 = enplace ? poser({...GARDE_E, brasD: [80, 30, 60], taille: [16, 0, 0], racine: [0, 14, 0], jambeD: [-40, 56, 0, 8], jambeG: [14, 36, 0, 8]}) : poser(coupLame(t - T_COUP2, {sens: "bas", depart: GARDE_E, tenue: 0.6}).a);
	return <>
		<Verre15 t={t} />
		<BarriereBois p={[0, 0, BARR_Z]} age={t > T_BAR ? t - T_BAR : -1} />
		<PersoVif4 nom="Ba" {...BAST} pos={b.p} lacet={180} t={t} ampl={0.1} a={b.a} expr={age > 0 ? "douleur" : "peur"} vif={0} />
		<PersoVif4 nom="Mi" {...MILO} pos={[0, 0, zm]} lacet={0} t={t} ampl={0.3} expr="colere" a={a} vif={0.2} parties={VIF.souffle} objetD={<EpeeLumiere age={Math.max(t - T_EPEE, 0.6)} variante="etoile" angle={30} />} />
		{!lointain && <SautBlanc a={[0, 3.2, MZ2]} b={[0, 3.2, BZ - 3.6]} age={t - T_DASH} seed={4} />}
		{age > -0.02 && age < 0.9 && <><Etincelles5 p={[0, 4.4, BZ - 1]} age={age} n={34} vitesse={12} c="#ffe08a" /><Anneau5 p={[0, 4.4, BZ - 1]} age={age} rayon={9} c="#ffffff" vertical /></>}
		{age > -0.15 && age < 1.5 && <TraineeEpee histoire={(dt) => repereMain4(propsVif({nom: "Mi", ...MILO, pos: [0, 0, BZ - 3.6], lacet: 0, t: t - dt, a: poser(coupLame(t - dt - T_COUP2, {sens: "bas", depart: GARDE_E, tenue: 0.6}).a), vif: 0.2, parties: VIF.souffle}), -1)} t={t} variante="etoile" angle={30} />}
	</>;
};
/** 17 : la foule figée (les gradins ne bougent plus). */
const Fige: React.FC<{t: number}> = ({t}) => <><Verre15 t={t} />
	<MiloA t={t} p={[0, 0, MF]} lacet={0} expr="calme" a={poser({brasD: [8, 10, 20], brasG: [8, 10, 20], taille: [6 + 3 * Math.abs(S3(t * 5)), 0, 0], epaules: [0, 0.04 * Math.abs(S3(t * 5)), 0]})} humeur="las" parties={VIF.debout} vif={1} />
	<BarriereBois p={[0, 0, BARR_Z]} age={9} />
	<PersoVif4 nom="Ba" {...BAST} pos={[0, 0.3, BARR_Z + 7]} lacet={180} t={t} ampl={0} a={pose("chuteArriere", 3)} expr="fermes" vif={0} /></>;
const T_SHAD = M(19, "ombre");
/** 19b : Milo bouge ; son ombre (plaque bleutée) le suit avec 0,3 s de retard. */
const xMilo = (t: number) => 2.0 * S3((t - L(19)) * 3.2);
const bras19 = (t: number): Angles4 => ({...pose("repos", t), brasD: [60 + 50 * S3((t - L(19)) * 4.4), 20, 20], brasG: [10, 10, 20], jambeD: [-10 * S3((t - L(19)) * 6.4), 10], jambeG: [10 * S3((t - L(19)) * 6.4), 10]});
const Ombre19: React.FC<{t: number}> = ({t}) => <>
	<SansOmbre><MiloA t={t} p={[xMilo(t) + 4.2, 0, -3.4]} lacet={90} expr="peur" a={bras19(t)} humeur="tendu" parties={VIF.souffle} vif={0.1} /></SansOmbre>
	<OmbreSeule><MiloA t={t - 0.3} nom="MiRetard" p={[xMilo(t - 0.3) + 4.2, 0, -3.4]} lacet={90} a={bras19(t - 0.3)} vif={0} /></OmbreSeule>
</>;
/** 23-24 : tableau des combats dans la rue la nuit (deux torches). */
const AVIS: V3 = [5.4, 0, 40];
const Tableau: React.FC<{t: number}> = ({t}) => <>
	<TableauCombats p={AVIS} ry={-Math.PI / 2} t={t} />
	{[-4.4, 4.4].map((dz, i) => <group key={i} position={[AVIS[0] - 0.4, 0, AVIS[2] + dz]}><mesh position={[0, 3.1, 0]}><cylinderGeometry args={[0.1, 0.12, 6.2, 6]} /><meshStandardMaterial color="#5a3a20" roughness={0.9} /></mesh>
		<pointLight position={[-0.6, 6.7, 0]} color="#ffa850" intensity={55 * (1 + 0.08 * S3(t * 11 + i))} distance={20} decay={1.6} />
		<Flamme p={[-0.6, 6.5, 0]} s={1.6} t={t} g={i} /></group>)}
</>;
/** 25 : Zéphine et sa victime ; l'éclair tombe à `T_ECLAIR`. */
const Eclair25: React.FC<{t: number}> = ({t}) => {
	const u = t - T_ECLAIR, vz = -14;
	return <>
		<PersoVif4 nom="Ze" {...ZEPHINE} pos={[0, 0, -4]} lacet={0} t={t} ampl={0.3} expr="moqueur" a={lancerFoudre(u, {})} humeur="fier" vif={0.2} parties={VIF.souffle} />
		<PersoVif4 nom="Vi" {...VICTIME} pos={[0, u < 0 ? 0 : 0.5 * Math.sin(Math.min(1, u * 3) * Math.PI), u < 0 ? vz : vz + 4 * k01(u, 0, 0.6)]} lacet={180} t={t} ampl={0.3} expr={u < 0 ? "determine" : "choque"} a={u < 0 ? poser(ajouter(pose("garde", t, {sol: false}), sautille(t, 9, 1))) : pose("chuteArriere", u)} humeur="tendu" vif={0.2} parties={VIF.haut} />
		{u > -0.03 && u < 1.5 && <Foudre5 p={[0, 0, vz]} age={u + 0.03} dur={1.2} forme="eclair" h={22} seed={5} lumiere={120} />}
	</>;
};
/** 26 : la chambre dans le noir, Milo endormi dans le lit (têtes vers -z), une faible lueur bleue de lune. */
const ChambreNuit: React.FC<{t: number}> = ({t}) => <>
	<group position={[8.3, 2.7, -3.9]} rotation={[0, Math.PI, 0]}><group rotation={[Math.PI / 2, 0, 0]}>
		<PersoVif4 nom="MiL" {...MILO} pos={[0, -2.1, 0]} lacet={180} t={t} ampl={0.25} expr="endormi" a={{...pose("repos", t), brasD: [14, 24, 26, 0, 0], brasG: [18, 26, 20, 0, 0], cou: [-6, -34, 0]}} vif={0.3} parties={VIF.souffle} />
	</group></group>
	<pointLight position={[6.0, 6.5, -1.0]} color="#7a8cff" intensity={46} distance={16} decay={1.5} />
</>;

// ---------------------------------------------------------------- scène
const Scene: React.FC<{t: number; repere?: boolean}> = ({t: tv, repere}) => {
	const pret = usePret4();
	const t = Math.min(tv, FIN_TOURNOI - 0.02);
	let i = 0; for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j;
	const p = PLANS[i], fin = i + 1 < PLANS.length ? PLANS[i + 1].t : FIN_TOURNOI, d = t - p.t, k = d / (fin - p.t);
	const Lx = LIEUX[p.lieu], O = Lx.O;
	const w = (q: V3) => V(q[0] + O[0], q[1] + O[1], q[2] + O[2]);
	const sv = p.suivi?.(t);
	const vue: Vue4 = sv ? {de: w(sv.de), vers: w(sv.vers), fov: sv.fov ?? p.vue.fov, flou: sv.flou ?? p.vue.flou, penche: p.vue.penche, secousse: choc(t, p.chocs)}
		: {de: w(p.vue.de), vers: w(p.vue.vers), a: p.vue.a ? w(p.vue.a) : undefined, aVers: p.vue.aVers ? w(p.vue.aVers) : undefined, fov: p.vue.fov, flou: p.vue.flou, penche: p.vue.penche, secousse: choc(t, p.chocs)};
	const kc = (p.kf ?? vif)(k);
	const cam = cibleVue(vue, kc);
	const sujet = p.sujetF ? w(p.sujetF(t)) : p.sujet === null ? null : p.sujet ? w(p.sujet) : cam;
	const net = sujet ?? cam;
	let decor: React.ReactNode = null, ecl: Partial<Eclairage4Props> = {};
	const tAr = p.gel ?? t;
	if (p.lieu === "chaumiere") {decor = <ChaumiereNuit t={t} bougie={0.9} ouvrage />; ecl = ECL_REF.bougie;}
	else if (p.lieu === "arene") {
		// v4 : la foule vit : exaltée à l'entrée, une ola fait le tour des gradins pendant les deux combats, figée seulement au silence (17)
		const combat = (t > L(9) - 0.1 && t < L(12)) || (t > L(21) && t < T_EXPL + 1.5);
		decor = <Arene t={tAr} exalte={p.gel ? 0 : t > M(6, "Vingt") - 0.2 && t < L(8) ? 0.7 : combat ? 0.55 : 0.35} vague={p.gel ? 0 : combat ? 0.85 : 0} />; ecl = {};
	}
	else if (p.lieu !== "vide") {decor = <Lx.Comp t={t} />;}
	return (<>
		<Cam4 v={vue} k={kc} t={t} />
		<Eclairage4 amb="salle" {...Lx.ecl} {...ecl} cible={(sujet ?? cam).toArray() as V3} sujets={sujet ? [sujet] : []} rayon={p.rayon ?? 3} flou={vue.flou ?? 0} net={net} {...p.ecl}
			etal={{...(ecl.etal ?? {}), ...(p.ecl?.etal ?? {})}} />
		{p.lieu === "vide" ? <><Vide t={t} rose={p.videRose ?? 1} /><Vide t={t} rose={p.videRose ?? 1} anneaux={false} /></> : null}
		{repere && sujet && (p.sujetF || (p.sujet && p.sujet[1] > 3)) ? <mesh position={sujet} renderOrder={999}><sphereGeometry args={[0.72, 24, 16]} /><meshBasicMaterial color="#ff00ff" depthTest={false} toneMapped={false} /></mesh> : null}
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
const COUL: [RegExp, string][] = [[/flamme|feu/i, "#ff6a4a"], [/ombre|noir/i, "#9b8cff"], [/lumière|lame|étincelle|éclair|soleil|verre|foudre/i, "#fff4c8"], [/tournoi|combat|oui|non|Zéphine|Bastien|rocher|arène/i, "#ffd93b"]];
const SousTitres: React.FC<{f: number}> = ({f}) => {
	const t = f / 30;
	let j = -1; for (let q = 0; q < BLOCS.length; q++) if (t >= BLOCS[q].debut - 0.03) j = q; else break;
	if (j < 0) return null;
	const b = BLOCS[j], suiv = BLOCS[j + 1];
	if (t > Math.min(b.fin + 0.55, suiv ? suiv.debut : 1e9)) return null;
	if (t > T_SILENCE0 && t < T_SILENCE1) return null;
	let pi = 0; for (let q = 0; q < PLANS.length; q++) if (t >= PLANS[q].t) pi = q;
	const s = interpolate(spring({frame: Math.round((t - b.debut) * 30), fps: 30, config: {damping: 12, stiffness: 260, mass: 0.5}}), [0, 1], [0.7, 1]);
	const c = COUL.find(([r]) => r.test(b.m))?.[1] ?? "#ffffff";
	return (
		<AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: PLANS[pi].st ?? 1250}}>
			<div style={{transform: `scale(${s})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 104, lineHeight: 1, color: c, WebkitTextStroke: "16px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", textAlign: "center", maxWidth: 1000}}>{b.m}</div>
		</AbsoluteFill>
	);
};
const T_SILENCE0 = 99999, T_SILENCE1 = 99999;
const Voiles: React.FC<{t: number}> = ({t}) => {
	const fl = (t0: number, f = 0.55, d = 0.3) => t >= t0 && t < t0 + d ? f * (1 - (t - t0) / d) : 0;
	const flash = fl(T_EPEE - 0.02, 0.2, 0.12) + fl(T_C1, 0.12, 0.1) + fl(T_C2, 0.12, 0.1) + fl(T_SERRE, 0.3, 0.2) + fl(T_COUP2, 0.4, 0.14) + (t >= T_ECLAIR && t < T_ECLAIR + 0.1 ? 0.95 : 0) + fl(T_ECLAIR + 0.1, 0.5, 0.2);
	const noir = t >= FIN_TOURNOI - 0.02 ? 1 : 0;
	return <>{flash > 0 && <AbsoluteFill style={{backgroundColor: "#fffaf0", opacity: Math.min(1, flash)}} />}{noir > 0 && <AbsoluteFill style={{backgroundColor: "#000", opacity: noir}} />}</>;
};
const rendu = (t: number, repere = false) => (
	<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
		<Scene t={t} repere={repere} />
	</ThreeCanvas>
);
export const Tournoi: React.FC = () => {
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
export const N_RELECTURE_TOURNOI = PLANS.length * 3;
export const PLANS_TOURNOI = PLANS.map((p) => ({n: p.n, t: p.t}));
const POS3 = [0.12, 0.5, 0.92];
export const RelectureTournoi: React.FC<{pos?: number; liste?: [string, number][]; pas?: number; repere?: boolean; sansTexte?: boolean}> = ({pos, liste, pas, repere, sansTexte}) => {
	const f = useCurrentFrame(), N = PLANS.length;
	let i = f % N, u = pos ?? POS3[Math.floor(f / N) % 3];
	if (liste) {const e = liste[Math.min(f, liste.length - 1)]; i = Math.max(0, PLANS.findIndex((q) => q.n === e[0])); u = e[1];}
	let t = 0;
	if (pas) {t = Math.min(f * pas, FIN_TOURNOI - 0.02); i = 0; for (let j = 0; j < N; j++) if (t >= PLANS[j].t) i = j; u = (t - PLANS[i].t) / ((i + 1 < N ? PLANS[i + 1].t : FIN_TOURNOI) - PLANS[i].t);}
	else {const a = PLANS[i].t, b = i + 1 < N ? PLANS[i + 1].t : FIN_TOURNOI; t = a + (b - a) * u;}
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
void [Champs, GrandOeil5, accel, miroir, combiner, recul, Eclats5, MAT_BOIS, Lumiere5, SoleilCiel, COUL];
