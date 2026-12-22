// « La flamme blanche » partie 6 : « La flamme blanche » (a27, fin de la saison 1, 20/12/2026) : horloge de la voix et tous les repères de temps,
// en temps absolu (règle : un phénomène continu = UNE simulation ; `Monde` dessine, les plans ne font que filmer).
// Ombre géante (taille, bouche, spirale finale), lumières de la ville (mangées, rallumées, aspirées par Milo), rubans d'ombre arrachés aux passants,
// salve de feu, compteur de lumières, ombre de Côme.
import type {V3} from "./Decor4";
import mots from "../../episodes/a27-flamme-blanche-p6/mots.json";
import lignesVoix from "../../episodes/a27-flamme-blanche-p6/lignes.json";

// ---------------------------------------------------------------- horloge : la voix de a27
const LG = lignesVoix as {debut: number; fin: number}[];
const MT = (mots as {mots: {mot: string; debut: number; fin: number; ligne: number}[]}).mots;
export const L = (i: number, k = 0) => LG[i].debut + k * (LG[i].fin - LG[i].debut);
export const M = (i: number, m: string, k = 0, n = 0) => {const w = MT.filter((q) => q.ligne === i && q.mot === m)[n]; if (!w) throw new Error(`mot absent : ${i} ${m} (${MT.filter((q) => q.ligne === i).map((q) => q.mot).join("|")})`); return w.debut + k * (w.fin - w.debut);};
export const FIN_P6 = LG[LG.length - 1].fin + 0.3;
export const DUREE_P6 = Math.round(FIN_P6 * 30) / 30;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const k01 = (t: number, a: number, b: number) => cl((t - a) / (b - a), 0, 1);
export const lis = (k: number) => k * k * (3 - 2 * k);
export const mx = (a: number, b: number, s: number) => a + (b - a) * s;
const S3 = Math.sin;
export const DEG = Math.PI / 180;
export const lacetVers = (de: V3, vers: V3) => Math.atan2(vers[0] - de[0], vers[2] - de[2]) / DEG;
/** pseudo-aléa déterministe 0…1 */
export const hash = (i: number, j = 0) => {const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s);};

// ---------------------------------------------------------------- repères de temps
export const T_FENETRE = 0.25;                                   // la dernière fenêtre proche est aspirée par la gueule
export const T_ORBE0 = L(2), T_ORBE1 = L(2, 1);
export const T_LANT = M(3, "lanternes"), T_TORCHE = M(3, "torches"), T_FEN = M(3, "fenêtres"), T_RUE = M(3, "Rue");
/** v4 : la vague de fenêtres qui s'éteignent (plans 3d et 3e, exception tolérée comme la lanterne) : allumées à `T_FENW0`, chacune s'éteint à `teFen`, de la plus proche vers l'ombre ; flash violet-blanc froid de 0,2 s au moment où elle meurt. */
export const T_FENW0 = M(3, "fenêtres") - 0.1;
export const teFen = (x: number, z: number) => T_FENW0 + 0.14 + 1.2 * cl((-z - 30) / 105, 0, 1) + 0.12 * hash(x * 0.7, z * 0.4);
export const flashFen = (t: number) => (x: number, z: number) => {const te = teFen(x, z); return lis(k01(t, te - 0.03, te + 0.02)) * (1 - lis(k01(t, te + 0.02, te + 0.2)));};
export const T_EAT_FIN = L(3, 1) + 0.25;                         // la dernière rue est mangée
export const T_RUB0 = M(4, "ombres") - 0.3;                               // les premiers rubans d'ombre
export const T_MERE_OMB = M(5, "première");                      // l'ombre de la mère est tirée
export const T_FEU_ORD = L(6) + 0.1;                             // « Le feu ! »
export const T_SALVE = M(7, "tiré") - 0.12;                      // les élèves de feu tirent
export const T_IMP = L(8) - 0.02;                                // impact : l'ombre gonfle
export const T_DBL1 = T_IMP + 0.6;
export const T_ORBE9 = L(9);
export const T_APRES_FEU = L(10);
export const T_DEMO = L(11), T_DEMO_RING = M(11, "partout") - 0.25;   // démonstration « lumière de partout » : une lanterne, puis le cercle de lueurs
export const T_CLIMB0 = L(12) + 0.1, T_CLIMB1 = M(12, "toit") + 0.05;
export const T_CRI = M(13, "Tous") - 0.1;
export const T_FILLE = M(15, "fillette") - 0.1;                  // la lueur de la fillette
export const T_ALLUM = M(16, "l'allumeur"), T_BOUL = M(16, "boulanger"), T_RUE_L = M(16, "toute");
export const T_MERE_L = M(17, "allumé") - 0.1;                   // la mère allume sa bougie
export const T_RISE0 = L(18) - 0.2, T_RISE1 = L(18, 1) + 0.1;    // la ville se rallume de partout
export const T_SANSOMBRE = L(19) + 0.2;
export const T_PALE0 = L(20) - 0.05;                             // « Même pas elle » : l'ombre pâlit
export const T_PRISE0 = L(22) - 0.05, T_PRISE1 = M(22, "blanches");   // les lumières convergent dans sa paume
export const T_BLANC = T_PRISE1;                                 // la boule devient blanche
export const T_SAUT0 = M(23, "posée") - 0.55, T_POSE = M(23, "posée") + 0.15, T_ONDE = T_POSE + 0.1;   // Milo saute jusqu'à son cœur, onde blanche
export const T_RENDU = M(24, "rendu") - 0.1;                     // les rubans redescendent
export const T_SHRINK0 = L(25) + 0.05, T_SHRINK1 = M(25, "petite") + 0.15;
export const T_BADGE = M(28, "donné");
export const T_OIS_M = M(29, "oiseau") - 0.1, T_OIS_2 = M(29, "deuxième") - 0.55, T_ENVOL = L(30) - 0.1;
export const T_LIVRE = M(31, "ouvert") - 0.3;
export const T_ARRET = M(33, "arrêtée") - 0.3, T_YEUX = M(33, "arrêtée") + 0.05;

// ---------------------------------------------------------------- repères de lieux
/** terrasse (repère du lieu `terrasse`) */
export const MILO_T: V3 = [0, 0, -15.5];
export const MERLON: V3 = [-0.2, 2.5, -22.0];
export const GEANT_T: V3 = [0, -18, -110];
/** village de nuit : le plus loin de la rue, derrière l'enceinte, l'ombre au-dessus des toits */
export const GEANT_V: V3 = [0, 0, -100];
export const ECH_V = 2.6;                                        // l'ombre est plus grande vue du village

// ---------------------------------------------------------------- ombre géante : taille, bouche, spirale
export const S0 = 9.5, S1 = 19;
/** taille (terrasse) : S0, gonfle ×2 à l'impact des flammes, rétrécit en spirale (ligne 25) */
export const geantS = (t: number) => {
	const u = k01(t, T_IMP, T_DBL1), g = mx(S0, S1, lis(u)) + 0.9 * S3(Math.PI * k01(t, T_IMP + 0.3, T_IMP + 1.3));
	const r = k01(t, T_SHRINK0, T_SHRINK1);
	return r <= 0 ? g : mx(g, 1.15, Math.pow(lis(r), 0.8));
};
export const shrink = (t: number) => lis(k01(t, T_SHRINK0, T_SHRINK1));
/** gueule (0 fermée…1 grande ouverte) ; `voix` = énergie de la voix de l'Orbe */
export const geantBouche = (t: number, voix: number) => {
	if (t < T_ORBE0) return 0.85 + 0.1 * S3(t * 5);
	if (t < T_ORBE1) return 0.15 + 0.85 * voix;
	if (t < T_EAT_FIN) return 0.7 + 0.25 * S3(t * 6);
	if (t < T_SALVE) return 0.05;
	if (t < T_IMP + 0.4) return 0.35 + 0.55 * k01(t, T_SALVE + 0.2, T_IMP);
	if (t < L(10)) return 0.12 + 0.88 * voix;
	if (t < T_PALE0) return 0.04;
	if (t < L(22)) return 0.1 + 0.9 * voix * 0.0 + 0.5 * k01(t, T_PALE0, L(21) + 0.4);
	return 0.04;
};
/** sourire (0…1) : large dès qu'elle mange, disparaît quand elle a peur */
export const geantSourire = (t: number) => {
	const a = lis(k01(t, T_ORBE0 - 0.4, T_ORBE0 + 0.4)) * (1 - lis(k01(t, T_PALE0, T_PALE0 + 0.4)));
	return a;
};
/** paupières : 1 = grands ouverts, 0,45 = plissés de plaisir (ligne 9) ou de peur (lignes 20-21) */
export const geantPaupieres = (t: number) => {
	const plaisir = lis(k01(t, T_ORBE9 - 0.1, T_ORBE9 + 0.35)) * (1 - lis(k01(t, L(9, 1) - 0.1, L(9, 1) + 0.3)));
	const peur = lis(k01(t, L(20) + 0.1, L(21) + 0.1)) * (1 - lis(k01(t, T_PRISE0, T_PRISE0 + 0.6)));
	return 1 - 0.55 * plaisir + 0.0 * peur;
};
/** voile de pâleur (0 = noire…1 = grise et translucide) */
export const geantPale = (t: number) => lis(k01(t, T_PALE0, L(21) + 0.5)) * (1 - lis(k01(t, T_SAUT0 - 0.2, T_SAUT0 + 0.2)));
export const geantTord = (t: number) => (lis(k01(t, T_PALE0 + 0.1, T_PALE0 + 0.6)) * (1 - lis(k01(t, T_PRISE0, T_PRISE0 + 0.8)))) * 1;
/** position (terrasse) : sur place, puis spirale vers Milo (ligne 25) */
export const OMBRE_FIN: V3 = [2.3, 0, MILO_T[2] + 2.4];
export const geantPos = (t: number): V3 => {
	const e = shrink(t), a = (1 - e) * 7.2 + 0.0, r = 26 * (1 - e) * e * 2.2 + 0;
	return [mx(GEANT_T[0], OMBRE_FIN[0], e) + Math.cos(a) * r * 0.5, mx(GEANT_T[1], OMBRE_FIN[1], Math.pow(e, 0.6)), mx(GEANT_T[2], OMBRE_FIN[2], e) + Math.sin(a) * r * 0.35];
};
/** direction de son regard : vers la terrasse (0), tourne en spirale pendant qu'elle rétrécit, finit face à la ville comme Milo (180) */
export const geantLacet = (t: number) => {const e = shrink(t); return e <= 0 ? 0 : e >= 1 ? 180 : 180 * e + 540 * lis(e);};
/** inclinaison de l'ombre (penchée sur la ville, ou redressée) */
export const geantPenche = (t: number) => 16 * (1 - shrink(t)) * (1 - 0.7 * lis(k01(t, T_PALE0, T_PALE0 + 0.5))) + 10 * S3(t * 0.8) * 0.3;

// ---------------------------------------------------------------- lumières de la ville (repère de la terrasse)
export const FENETRE_P: V3 = [8, -10, -60];
/** Toute la ville est noire dès la ligne 0, sauf la dernière fenêtre proche (aspirée à T_FENETRE) et quelques points au loin ; rallumée de partout ; aspirée par Milo ; rendue par l'onde. */
export const lumVille = (t: number) => (x: number, z: number): number => {
	const f = cl((-z - 20) / 170, 0, 1);
	let k: number;
	if (z > -26) k = 1 - lis(k01(t, T_TORCHE + 0.12, T_TORCHE + 0.3));
	else if (Math.hypot(x - FENETRE_P[0], z - FENETRE_P[2]) < 7) k = 1 - lis(k01(t, T_FENETRE, T_FENETRE + 0.3));
	else if (t >= T_FENW0 - 0.02 && t < 12.7) k = lis(k01(t, T_FENW0 - 0.02, T_FENW0 + 0.02)) * (1 - lis(k01(t, teFen(x, z), teFen(x, z) + 0.08)));   // v4 : seule la vague de fenêtres des plans 3d-3e
	else k = 0;
	const rise = cl((t - T_RISE0 - dRise(x, z) / 24) / 0.35, 0, 1);
	const gone = 1 - cl((t - T_PRISE0 - 0.15 - 1.55 * (1 - f) * (0.4 + 0.6 * hash(x * 0.37, z * 0.21))) / 0.22, 0, 1);
	const back = cl((t - T_ONDE - Math.hypot(x - GEANT_T[0], z - GEANT_T[2]) / 62) / 0.3, 0, 1);
	if (t >= T_ONDE) return Math.max(k, back);
	if (t >= T_PRISE0) return Math.max(k, rise * gone);
	return Math.max(k, rise);
};
const SEEDS: [number, number][] = [[-95, -60], [-40, -165], [70, -150], [110, -75], [20, -55], [-70, -120], [0, -100]];
const dRise = (x: number, z: number) => SEEDS.reduce((m, [sx, sz]) => Math.min(m, Math.hypot(x - sx, z - sz)), 1e9);
/** compteur affiché (1 000 → 10 000) sur « Mille… Dix mille » */
export const compteur = (t: number) => {
	const a = M(18, "Mille"), b = M(18, "Dix"), c = M(18, "mille", 1) + 0.15;
	if (t < a) return 0;
	if (t < b) return 1000;
	return 1000 + 9000 * lis(k01(t, b - 0.05, c));
};

// ---------------------------------------------------------------- village de nuit (repère du lieu `village`)
/** lanternes de la rue (x, z) : s'éteignent de la plus lointaine à la plus proche pendant la ligne 3, se rallument pendant les lignes 15 à 19 */
export const LANTERNES_V: V3[] = (() => {const out: V3[] = []; for (let i = 0; i < 12; i++) for (const c of [-1, 1]) out.push([c * 7.2, 0, 66 - i * 14 + (c > 0 ? 7 : 0)]); return out;})();
export const lanterneOn = (z: number, t: number) => {
	const f = cl((66 - z) / 160, 0, 1);       // 0 = près de la porte (z 66), 1 = loin
	const mange = 1 - lis(k01(t, T_LANT - 0.05 + (1 - f) * 2.9, T_LANT + 0.25 + (1 - f) * 2.9));
	const al = lis(k01(t, T_RISE0 - 0.1 + f * 1.2, T_RISE0 + 0.4 + f * 1.2));
	return Math.max(mange, al);
};
// passants à qui l'on arrache l'ombre : index → position dans la rue
export type PassantV = {i: number; p: V3; lacet: number; t0: number; g: number};
export const PASSANTS_V: PassantV[] = [
	{i: 0, p: [-4.2, 0, 8], lacet: 160, t0: T_RUB0 + 0.0, g: 311},
	{i: 1, p: [3.6, 0, 3], lacet: 205, t0: T_RUB0 + 0.35, g: 322},
	{i: 2, p: [-1.0, 0, -2], lacet: 175, t0: T_RUB0 + 0.7, g: 333},
	{i: 3, p: [5.6, 0, 11], lacet: 190, t0: T_RUB0 + 1.1, g: 344},
	{i: 4, p: [-6.2, 0, 2], lacet: 150, t0: T_RUB0 + 1.5, g: 355},
];
/** part d'ombre prise (0 = intacte, 1 = envolée) : arrachée en 1,1 s, rendue en 0,9 s (ligne 24) */
export const priseOmbre = (t: number, t0: number) => lis(k01(t, t0, t0 + 1.1)) * (1 - lis(k01(t, T_RENDU + 0.15 * (t0 - T_RUB0), T_RENDU + 0.9 + 0.15 * (t0 - T_RUB0))));
/** la mère : son ombre est tirée à la ligne 5, rendue à la ligne 24 */
export const MERE_V: V3 = [1.2, 0, 14];
export const priseMere = (t: number) => lis(k01(t, T_MERE_OMB - 0.2, T_MERE_OMB + 1.3)) * (1 - lis(k01(t, T_RENDU + 0.2, T_RENDU + 1.1)));

// ---------------------------------------------------------------- la salve de feu (village) et les inserts
export const ELEVES_V: V3[] = [[-6.5, 0, -24], [3.9, 0, -24], [-3.9, 0, -20.8], [1.3, 0, -20.8], [6.5, 0, -20.8]];
export const COME_V: V3 = [-1.3, 0, -24];     // Côme au premier rang, au centre
export const DIR_V: V3 = [0, 0, -14];          // la directrice, face à l'ombre, derrière le premier rang
export const salveK = (t: number) => k01(t, T_SALVE, T_IMP);   // avancement des colonnes de feu

// ---------------------------------------------------------------- Côme dans la rue vide (dernière scène)
export const COME_RUE0: V3 = [0.4, 0, 6];      // il part de là, de dos, vers −z
export const comeRue = (t: number): V3 => {const t0 = L(33) + 0.2; return [COME_RUE0[0] + 0.5 * Math.max(0, t - t0), 0, COME_RUE0[2] - 2.2 * Math.max(0, t - t0)];};
export const LANT_COME: V3 = [1.2, 0, -40];    // la lanterne devant lui : son ombre s'étire derrière lui, vers la caméra
export const ombreComeRise = (t: number) => lis(k01(t, T_YEUX - 0.25, T_YEUX + 0.55));
