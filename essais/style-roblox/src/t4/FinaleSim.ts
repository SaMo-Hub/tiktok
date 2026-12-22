// « La flamme blanche » partie 5 : « La finale » (a26, 18/12/2026) : tout ce qui bouge pendant le combat est une fonction du temps absolu de la voix
// (règle de Sacha : un combat = UNE simulation continue ; les plans ne font que filmer). Milo, Côme, la directrice, le dragon, l'ombre géante.
import type {Angles4} from "./Perso4";
import {COURBES, ajouter, cles, coupLame, courseFoudre, encaisse, lancerFeu, mix, prendre, sautEsquive, sautille, tombeGenoux, tremble, Cle} from "./Anim4";
import {pose} from "./Poses4";
import type {V3} from "./Decor4";
import mots from "../../episodes/a26-flamme-blanche-p5/mots.json";
import lignesVoix from "../../episodes/a26-flamme-blanche-p5/lignes.json";

// ---------------------------------------------------------------- horloge : la voix de a26
const LG = lignesVoix as {debut: number; fin: number}[];
const MT = (mots as {mots: {mot: string; debut: number; fin: number; ligne: number}[]}).mots;
export const L = (i: number, k = 0) => LG[i].debut + k * (LG[i].fin - LG[i].debut);
export const M = (i: number, m: string, k = 0, n = 0) => {const w = MT.filter((q) => q.ligne === i && q.mot === m)[n]; if (!w) throw new Error(`mot absent : ${i} ${m} (${MT.filter((q) => q.ligne === i).map((q) => q.mot).join("|")})`); return w.debut + k * (w.fin - w.debut);};
export const FIN_FINALE = LG[LG.length - 1].fin + 0.35;
export const DUREE_FINALE = Math.round(FIN_FINALE * 30) / 30;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const k01 = (t: number, a: number, b: number) => cl((t - a) / (b - a), 0, 1);
export const lis = (k: number) => k * k * (3 - 2 * k);
export const mx = (a: number, b: number, s: number) => a + (b - a) * s;
const S3 = Math.sin;
const DEG = Math.PI / 180;
export const lacetVers = (de: V3, vers: V3) => Math.atan2(vers[0] - de[0], vers[2] - de[2]) / DEG;

// ---------------------------------------------------------------- repères (arène, repère local)
export const MP: V3 = [0, 0, 6];                 // Milo, face à +z
export const CP: V3 = [0, 1.55, 26];             // Côme sur l'estrade, face à −z
export const DP: V3 = [2.6, 1.55, 26.0];         // la directrice, à sa droite (x > 0), à 2,6 : elle lève le poignet de Côme par le côté (v4)
export const PORTE_M: V3 = [-2.4, 0, -36.2];     // la porte du côté −z par laquelle Milo entre
export const MERE_TR: V3 = [-29.3, 7.62, 25.1];  // la chaise de la mère, sur la corniche du podium, côté −x (devant le premier rang des gradins)
export const MAIN_D = 7.6;                       // hauteur de la main levée de Côme au-dessus de l'estrade

// ---------------------------------------------------------------- repères de temps
export const T_R0 = L(8), T_R1 = L(8) + 2.35;
export const T_LEVE = M(8, "levait");
export const T_FB = M(10, "gong") - 0.38;                  // la boule de feu quitte la main de Côme
export const T_FBH = T_FB + 0.45;                          // elle arrive sur Milo
export const T_SW = T_FBH + 0.5;                           // l'épée de lumière naît dans la main de Milo
export const T_W1 = M(11, "mur"), T_W2 = M(11, "deuxième"), T_W3 = M(11, "toute") - 0.05;   // les trois murs de feu (instant où Côme lâche le geste ; il s'arme 0,5 s avant)
export const T_FONTE0 = M(12, "fondu") - 0.2, T_FONTE1 = M(12, "fondu") + 0.8, T_ETEINT = M(12, "éteinte");
export const T_ARMS = M(13, "levé") - 0.1;
export const T_DR0 = M(13, "levé") + 0.15;                 // le dragon sort de ses mains
export const T_BLANC0 = M(14, "brillait") - 0.2, T_BLANC1 = M(14, "blanche");
export const T_OMB0 = L(15) - 0.05, T_OMB1 = M(15, "taille") + 0.5;
export const T_LEVEE0 = M(18, "laissée") - 0.35, T_LEVEE1 = T_LEVEE0 + 1.25;     // l'ombre se lève derrière lui
export const T_YEUX0 = L(19) - 0.1;
export const T_AVALE = M(21, "avalé") + 0.1;
export const T_ENTRE = M(21, "Mon") + 0.0;                 // la tête du dragon passe les lèvres de l'ombre (insert des dents)
export const T_DIVE = T_ENTRE - 1.22;                      // il quitte son cercle et plonge
const T_DIVE_ = T_DIVE;
export const LAG_PLONGE = 0.6;                              // pendant la plongée le corps se ramasse (≈ 30 de long au lieu de 50)
export const T_CLAC = T_ENTRE + 44 * 0.022 * LAG_PLONGE + 0.04;   // la queue est passée : la gueule claque
export const T_CHUTE = T_CLAC + 0.06;                      // toutes les flammes tombent d'un coup
export const T_J2 = M(23, "ai");                           // la seconde épée de lumière (age 0 : la lame jaillit)
export const T_HIT = M(24, "même") + 0.05;                 // les deux coups à la fois
export const T_DASH0 = T_J2 + 0.819, T_L1 = T_J2 + 1.119, T_L2 = M(24, "d'ombre") + 0.08;   // l'élan (après 1 s de « J'en ai deux »), le coup de lumière, le coup d'ombre (avant les deux ensemble) ; v5 : relatifs à T_J2 (ils valaient 54,03 et 54,33 s)
/** v5 : repères du cachot, relatifs à la voix (ils valaient 16,5 / 16,9 / 16,95 s : Zéphine entre, Milo se met à courir) */
export const T_ZEPH0 = L(6) + 0.351, T_ZEPH1 = L(6) + 0.751, T_COURSE = L(6) + 0.801;
export const T_MUR = T_HIT + 0.34;                         // Côme arrive devant le mur (il s'arrête à 1,2 au moins : le trou à sa forme apparaît, on coupe)
/** Plan intérieur du mur du podium (côté +z) et contact : écart des centres Milo / Côme pendant les coups (bras tendus : seuls la pointe et le poing touchent). */
export const Z_MUR = 37.9, ECART_CONTACT = 3.2, COME_Z_COMBAT = 27.2, Z_BORD_ESTRADE = 22.8, H_ESTRADE = 1.55;
export const T_MERE0 = M(26, "levée") - 0.1;
export const T_TOURNE0 = M(27, "retournée") - 0.3, T_SOURIT = M(27, "souri") - 0.4;
export const T_NOIR = M(29, "éteintes");

// ---------------------------------------------------------------- Milo : poses
export const GARDE: Angles4 = {brasD: [52, 24, 70, 10, 0], brasG: [40, 12, 76, 10, 0], jambeD: [-26, 34, 0, 8], jambeG: [10, 26, 0, 8], racine: [0, 8, 0], taille: [6, 0, 8], cou: [-8, -6, 0]};
export const DEBOUT: Angles4 = {brasD: [12, 10, 22], brasG: [12, 10, 22], taille: [2, 0, 0], cou: [-4, 0, 0], jambeD: [-6, 14, 0, 8], jambeG: [4, 10, 0, 8]};
/** Assis par terre dos au mur, tête basse, mains sur les genoux. */
export const ASSIS_SOL: Angles4 = {jambeD: [-86, 8, 0, 6], jambeG: [-80, 14, 0, 10], taille: [6, 0, 0], cou: [4, 0, 0], brasD: [12, 24, 10, 0, 0], brasG: [12, 24, 10, 0, 0], racine: [0, 0, 0]};   // v4 : mains posées au sol à côté des hanches (plus d'avant-bras devant l'objectif)
/** Il tend la paume ouverte devant lui (la lumière n'y prend plus). */
export const PAUME: Angles4 = {...ASSIS_SOL, brasD: [64, 8, 26, 0, -64], taille: [8, 0, 0], cou: [6, 0, 0]};
const PEUR_M: Angles4 = {brasD: [34, 40, 70, 0, 0], brasG: [34, 40, 70, 0, 0], racine: [0, -14, 0], taille: [-8, 0, 0], cou: [-10, 0, 0], jambeD: [-12, 40, 0, 8], jambeG: [6, 30, 0, 8], epaules: [0.1, 0.1, 0]};
const GENOUX_HAUT: Angles4 = {jambeD: [2, 94, -40, 4], jambeG: [2, 94, -40, 4], taille: [8, 0, 0], cou: [-12, 0, 0], brasD: [78, 10, 4, 0, 0], brasG: [10, 14, 20, 0, 10]};
const REGARD_MERE: Angles4 = {...DEBOUT, cou: [-6, 0, 0]};
const OFFRE: Angles4 = {brasD: [20, 14, 30, 0, 0], brasG: [76, 8, 20, 0, 0], taille: [4, 0, 0], cou: [-12, 0, 0], jambeD: [-10, 20, 0, 8], jambeG: [4, 12, 0, 8]};
const SPRINT = (t: number): Angles4 => {const c = courseFoudre(t); return {...c, brasD: [-50, 12, 30, 0, 6], brasG: [-50, 12, 30, 0, 6]};};
const PUNCH: Angles4 = {brasG: [88, 4, 4, 0, 0], taille: [10, 0, -14], racine: [0, -14, 0], jambeG: [-34, 40, 0, 8], jambeD: [20, 10, 0, 6], cou: [-4, 8, 0]};

/** « J'en ai deux » : les deux avant-bras relevés sous le menton, de part et d'autre du visage (épée à droite, poing d'ombre à gauche). */
const DEUX: Angles4 = {...GARDE, brasD: [35, 12, 6, 0, 0], brasG: [72, 30, 44, 0, 0], taille: [2, 0, 0], racine: [0, 4, 0], cou: [-2, 0, 0]};   // v4 : épée basse vers l'avant (côté droit), main d'ombre écartée à gauche
const ESQ = (t: number) => sautEsquive(t - (T_FBH - 0.3), {dist: -4.2, h: 1.7, dur: 0.5});
/** Position de Milo (x, y, z) : la course depuis la porte, l'esquive de la boule de feu, le retour, l'élan du double coup. */
export const miloPos = (t: number): V3 => {
	if (t < T_R1) {const k = COURBES.sortie(k01(t, T_R0, T_R1)); return [mx(PORTE_M[0], MP[0], k), 0, mx(PORTE_M[2], MP[2], k)];}
	const e = ESQ(t), back = lis(k01(t, T_FBH + 1.0, T_W3 + 0.2));
	let x = MP[0] + e.d[0] * (1 - back), y = e.d[1] * (1 - back), z = MP[2] + e.d[2] * (1 - back);
	// il s'avance un peu quand il se relève et regarde Côme, puis recule du dragon
	z += 1.4 * lis(k01(t, T_W3 + 0.8, T_W3 + 1.8)) - 1.0 * lis(k01(t, T_DR0, T_DR0 + 1.2));
	const z0 = z, zC = COME_Z_COMBAT - ECART_CONTACT;
	const d = COURBES.sortie(k01(t, T_DASH0, T_L1 - 0.02));
	z = mx(z0, zC, d);
	if (t > T_HIT) z -= 0.6 * lis(k01(t, T_HIT + 0.25, T_HIT + 0.9)) + (zC - 0.6 - z0) * lis(k01(t, T_HIT + 1.5, T_HIT + 2.1));   // il revient en place pendant les plans de la mère
	// il bondit sur l'estrade (1,55) en fin d'élan, en redescend en revenant
	y += H_ESTRADE * lis(k01(z, Z_BORD_ESTRADE - 0.6, Z_BORD_ESTRADE + 0.3)) + (t > T_DASH0 && t < T_L1 ? 1.1 * Math.sin(Math.PI * lis(k01(t, T_L1 - 0.2, T_L1 - 0.02))) : 0);
	return [x, y, z];
};
export const miloLacet = (t: number): number => {
	if (t < T_R1) return 0;
	if (t > T_LEVEE0 - 2.2 && t < T_LEVEE0 - 0.4) return -40 * lis(k01(t, T_LEVEE0 - 2.2, T_LEVEE0 - 1.8)) * (1 - lis(k01(t, T_LEVEE0 - 0.9, T_LEVEE0 - 0.4)));   // il cherche sa mère du regard (tribunes côté −x)
	return 0;
};
/** Angles bruts de Milo (hors cachot). */
export const miloAng = (t: number): Angles4 => {
	const ks: Cle[] = [{u: -99, a: () => SPRINT(t)}];
	ks.push({u: T_R1 - 0.2, d: 0.35, c: "doux", a: () => ajouter(GARDE, sautille(t, 2, 0.9))});
	ks.push({u: T_FBH - 0.3, d: 0.05, a: (x) => ESQ(T_FBH - 0.3 + x).a});
	ks.push({u: T_FBH + 0.55, d: 0.3, c: "doux", a: () => ajouter(GARDE, sautille(t, 2, 0.9))});
	ks.push({u: T_FONTE0 - 0.2, d: 0.3, c: "sortie", a: () => ({...GARDE, brasD: [16, 60, 14, 0, 0], taille: [0, 0, 0]})});   // v4 : bras écarté, l'épée qui fond loin du visage
		ks.push({u: T_ETEINT - 0.2, d: 0.15, c: "sortie", a: () => ({...PEUR_M, brasD: [22 + 4 * tremble(t, 1, 2), 54, 24, 0, 0]})});   // v4 : le bras de l'épée reste écarté et bas (plus de lame devant le visage)
	ks.push({u: T_ETEINT + 0.5, d: 0.45, a: (x) => tombeGenoux(x)});
	ks.push({u: T_ARMS + 0.5, d: 0.7, c: "doux", a: () => ({...GENOUX_HAUT, taille: [8 + 1.5 * S3(t * 5), 0, 0]})});
	ks.push({u: L(16) + 1.5, d: 0.6, c: "sortie", a: () => ajouter(GARDE, sautille(t, 2, 0.6))});
	ks.push({u: L(17), d: 0.5, c: "doux", a: () => ajouter(REGARD_MERE, sautille(t, 2, 0.4))});
	ks.push({u: M(17, "hoché") - 0.2, d: 0.2, a: () => ({...REGARD_MERE, cou: [2, -8, 0]})});
	ks.push({u: M(17, "hoché") + 0.2, d: 0.35, c: "doux", a: () => ({...DEBOUT, cou: [-2, 0, 0]})});
	ks.push({u: T_LEVEE0 - 0.3, d: 0.35, c: "sortie", a: () => OFFRE});
	ks.push({u: T_LEVEE1 + 0.3, d: 0.6, c: "doux", a: () => ajouter(GARDE, sautille(t, 2, 0.6))});
	ks.push({u: T_J2 - 0.1, d: 0.3, c: "sortie", a: () => DEUX});
	const GAR = ajouter(GARDE, {});
	ks.push({u: T_DASH0 - 0.1, d: 0.1, c: "sortie", a: () => SPRINT(t)});
	ks.push({u: T_L1 - 0.32, d: 0.1, a: (x) => coupLame(x - 0.32, {sens: "horiz", depart: GARDE}).a});
	ks.push({u: T_L1 + 0.3, d: 0.15, c: "doux", a: () => ({...GARDE, brasD: [26, 46, 34, 10, 0], brasG: [58, 8, 50, 20, 0]})});   // v4 : l'épée ramenée bas et écartée (le visage reste visible pour le coup d'ombre)
	ks.push({u: T_L2 - 0.07, d: 0.07, c: "entree", a: () => prendre({...GARDE, brasD: [26, 46, 34, 10, 0]}, PUNCH, ["brasG", "taille", "racine", "jambeD", "jambeG", "cou"])});
	ks.push({u: T_L2 + 0.05, d: 0.2, c: "doux", a: () => ({...GARDE, brasD: [26, 46, 34, 10, 0], brasG: [58, 8, 50, 20, 0]})});
	void GAR;
	ks.push({u: T_HIT - 0.07, d: 0.07, c: "entree", a: () => prendre(coupLame(-0.0, {sens: "horiz", depart: GARDE}).a, PUNCH, ["brasG", "taille", "racine", "jambeD", "jambeG", "cou"])});
	ks.push({u: T_HIT, c: "ressort", f: 3.0, z: 0.4, a: () => prendre(coupLame(0.12, {sens: "horiz", depart: GARDE}).a, PUNCH, ["brasG", "taille", "racine", "jambeD", "jambeG", "cou"])});
	ks.push({u: T_HIT + 1.1, d: 0.7, c: "doux", a: () => ajouter(GARDE, sautille(t, 2, 0.6))});
	ks.push({u: M(26, "levée") - 0.4, d: 0.5, c: "doux", a: () => ({...DEBOUT, cou: [-4, 0, 0]})});
	return cles(t, ks);
};
/** v5 : recroquevillé au fond de la cellule (genoux remontés, bras autour des genoux, tête basse). */
export const ENROULE: Angles4 = {jambeD: [-112, 128, 8, 6], jambeG: [-108, 128, 8, 10], taille: [14, 0, 0], cou: [16, 0, 0], brasD: [62, 8, 74, 82, 0], brasG: [62, 8, 74, 82, 0], racine: [0, 0, 0]};
/** Milo dans le cachot : recroquevillé (intro), assis, il tend la paume (une étincelle), lève les yeux vers l'arène, puis se lève. */
export const miloCachot = (t: number): Angles4 => cles(t, [
	{u: -99, a: () => ajouter(ENROULE, {taille: [1.4 * S3(t * 1.9), 0, 0], cou: [-5 * lis(k01(t, 0.2, 1.1)) + 1.5 * S3(t * 1.3), 0, 0]})},
	{u: M(0, "avec") - 0.3, d: 0.5, c: "doux", a: () => ajouter(ENROULE, {taille: [1.4 * S3(t * 1.9), 0, 0], cou: [1.5 * S3(t * 1.3), 0, 0]})},
	{u: L(1) + 0.2, d: 0.7, c: "doux", a: () => ajouter(ASSIS_SOL, {taille: [1.2 * S3(t * 1.7), 0, 0], cou: [1.5 * S3(t * 1.3), 0, 0]})},
	{u: M(1, "Ma") - 0.4, d: 0.5, c: "doux", a: () => ({...PAUME, cou: [18, 0, 0]})},
	{u: M(1, "plus") + 0.3, d: 0.5, c: "doux", a: () => ({...ASSIS_SOL, cou: [12, 0, 0]})},
	{u: L(2) - 0.05, d: 0.6, c: "doux", a: () => ajouter(ASSIS_SOL, {cou: [-26, 0, 0], taille: [-2, 0, 0]})},   // v5 : il lève la tête vers l'arène au-dessus
	{u: L(3) + 0.1, d: 0.45, c: "doux", a: () => ({...ASSIS_SOL, cou: [4, 0, 0], taille: [4, 0, 0]})},
	{u: M(5, "clé") + 0.15, d: 0.7, c: "sortie", a: () => ({...DEBOUT, cou: [-2, 0, 0]})},
	{u: T_COURSE, d: 0.14, c: "sortie", a: () => SPRINT(t)},
]);

// ---------------------------------------------------------------- l'épée : naissance, fonte
export const epeeAge = (t: number) => t - T_SW;
export const epeeFonte = (t: number) => lis(k01(t, T_FONTE0, T_FONTE1));
export const epeeVisible = (t: number) => (t > T_SW - 0.46 && t < T_ETEINT + 0.05) || (t > T_J2 - 0.46 && t < T_MUR + 1.2);
export const epee2Age = (t: number) => t - T_J2;

// ---------------------------------------------------------------- Côme : poses
export const COME_BRAS_CROISES = (t: number): Angles4 => ajouter(pose("brasCroises", t), sautille(t, 5, 0.3));
const COME_LEVE: Angles4 = {brasD: [128, -24, 0, 0, 0], brasG: [128, -24, 0, 0, 0], taille: [-10, 0, 0], cou: [-14, 0, 0], jambeD: [-8, 40, 0, 8], jambeG: [4, 36, 0, 8], racine: [0, -4, 0]};
const COME_MAIN_LEVEE: Angles4 = {brasD: [160, 8, 10, 0, 0], brasG: [14, 12, 24], taille: [-4, 0, 0], cou: [-4, 0, 0]};
const COME_CHOC: Angles4 = {brasD: [40, 30, 50], brasG: [36, 30, 50], taille: [10, 0, 0], cou: [12, 0, 0], jambeD: [-14, 34, 0, 8], jambeG: [4, 26, 0, 8], racine: [0, 6, 0]};
const FEU = (x: number, o: {cote?: 1 | -1; variante?: string} = {}): Angles4 => lancerFeu(x, {depart: COME_BRAS_CROISES(0), ...o});
export const comeAng = (t: number): Angles4 => {
	const ks: Cle[] = [{u: -99, a: () => COME_BRAS_CROISES(t)}];
	ks.push({u: T_LEVE - 0.35, d: 0.35, c: "sortie", a: () => ({...COME_MAIN_LEVEE, brasD: [160 + 3 * S3(t * 4), 8, 10, 0, 0]})});
	ks.push({u: M(9, "Le") - 0.2, d: 0.3, c: "doux", a: () => ({brasD: [8, 16, 24], brasG: [8, 16, 24], taille: [-2, 0, 0], cou: [-3, 0, 0], jambeD: [-6, 14, 0, 8], jambeG: [4, 10, 0, 8]})});
	ks.push({u: M(9, "mère") + 0.5, d: 0.4, c: "doux", a: () => COME_BRAS_CROISES(t)});
	ks.push({u: T_FB - 0.5, d: 0.05, a: (x) => FEU(x - 0.5)});
	for (const tw of [T_W1, T_W2, T_W3]) ks.push({u: tw - 0.5, d: 0.05, a: (x) => FEU(x - 0.5, {variante: "forge"})});
	ks.push({u: T_FONTE0, d: 0.4, c: "doux", a: () => ({...COME_BRAS_CROISES(t), taille: [-4, 0, 0], cou: [-8, 0, 0]})});
	ks.push({u: T_ARMS - 0.15, d: 0.2, c: "sortie", a: () => ({brasD: [24, 74, 26], brasG: [24, 74, 26], taille: [-4, 0, 0], cou: [-4, 0, 0]})});
	ks.push({u: T_ARMS + 0.12, d: 0.4, c: "sortie", a: () => ajouter(COME_LEVE, {taille: [0, 0, 0], brasD: [2 * tremble(t, 1, 1.6), 0, 0], brasG: [2 * tremble(t, 2, 1.6), 0, 0]})});
	ks.push({u: T_AVALE - 0.1, d: 0.25, c: "sortie", a: () => ({...COME_LEVE, brasD: [150, 30, 40], brasG: [150, 30, 40], taille: [8, 0, 0], cou: [10, 0, 0]})});
	ks.push({u: T_AVALE + 0.35, d: 0.5, c: "doux", a: () => ({...COME_CHOC, brasD: [40 + 3 * tremble(t, 4, 2), 30, 50], brasG: [36 + 3 * tremble(t, 5, 2), 30, 50]})});
	ks.push({u: T_L1 - 0.02, d: 0.05, a: (x) => ajouter(COME_CHOC, {racine: [0, -6, 0], taille: [-6, 0, 0], cou: [-8 * Math.exp(-x * 8), 0, 0]})});
	ks.push({u: T_L1 + 0.35, d: 0.2, c: "doux", a: () => COME_BRAS_CROISES(t)});
	ks.push({u: T_L2 - 0.02, d: 0.05, a: () => ({...COME_CHOC, racine: [0, -10, 0], taille: [-8, 0, 0]})});
	ks.push({u: T_L2 + 0.3, d: 0.2, c: "doux", a: () => COME_BRAS_CROISES(t)});
	ks.push({u: T_HIT - 0.04, d: 0.04, a: (x) => encaisse(x)});
	ks.push({u: T_MUR - 0.05, d: 0.05, a: () => ({brasD: [100, 70, 20], brasG: [100, 70, 20], racine: [0, -5, 0], taille: [-4, 0, 0], cou: [-4, 0, 0], jambeD: [-10, 30, 0, 8], jambeG: [-6, 26, 0, 8]})});
	return cles(t, ks);
};
/** Côme : sur l'estrade jusqu'au choc, puis projeté vers le mur du podium (z ≈ 38). */
export const comePos = (t: number): V3 => {
	if (t < T_HIT) return [CP[0] + 0.0, CP[1], CP[2] + (COME_Z_COMBAT - CP[2]) * lis(k01(t, T_AVALE, T_AVALE + 0.6)) + 0.45 * Math.exp(-Math.abs(t - T_L1) * 9) * (t > T_L1 ? 1 : 0) + 0.45 * Math.exp(-Math.abs(t - T_L2) * 9) * (t > T_L2 ? 1 : 0)];
	const u = k01(t, T_HIT, T_MUR), v = COURBES.sortie(u);
	const x = CP[0] - 2.5 * u, y = mx(CP[1], 2.6, Math.sin(Math.PI * 0.5 * Math.min(1, u * 1.1))), z = mx(COME_Z_COMBAT, COME_Z_MUR, v);
	return [x, y, z];
};
export const comeLacet = (t: number): number => 180 + (t > T_HIT ? 14 : 0);
/** Centre de Côme quand il s'arrête devant le mur : tête (4,75 au-dessus, penchée de 5° vers le mur) à 1,2 au moins du plan du mur. */
export const COME_Z_MUR = 36.2;
/** Côme visible ? (il a « traversé » : on ne le montre plus une fois le trou ouvert, la coupe se fait sur le trou). */
export const comeVisible = (t: number) => t < T_MUR + 0.1;
/** La main (point de départ du feu) : au-dessus de l'estrade. */
export const MAIN_FEU: V3 = [0.4, CP[1] + 4.0, CP[2] - 1.0];

// ---------------------------------------------------------------- la boule de feu (ligne 10)
export const boulePos = (t: number): V3 | null => {
	if (t < T_FB || t > T_FBH) return null;
	const k = COURBES.entree(k01(t, T_FB, T_FBH)), a: V3 = [MAIN_FEU[0], MAIN_FEU[1], MAIN_FEU[2]], b: V3 = [MP[0] - 0.2, 3.4, MP[2] + 0.4];
	return [mx(a[0], b[0], k), mx(a[1], b[1], k) + 1.4 * Math.sin(Math.PI * k), mx(a[2], b[2], k)];
};

// ---------------------------------------------------------------- le dragon (v4 : dragon de feu, naît des mains jointes de Côme, cercle au-dessus des tours, plonge dans la gueule)
export const DRAGON_N = 44, DRAGON_LAG = 0.022;
/** Écart de temps entre deux anneaux du corps (le corps se ramasse pendant la plongée). */
export const lagDragon = (t: number) => DRAGON_LAG * mx(1, 0.6, lis(k01(t, T_DIVE, T_DIVE + 0.35)));
/** Mains jointes de Côme au-dessus et devant sa tête (repereMain4 à T_DR0, pose COME_LEVE). */
export const H0: V3 = [0, 7.6, 25.35];
/** Taille du dragon : minuscule à la naissance (aucun segment plus gros que la tête de Côme pendant 0,3 s), adulte en 1,8 s. */
export const tailleDragon = (t: number) => 0.13 + 0.87 * lis(k01(t, T_DR0 + 0.2, T_DR0 + 2.0));
const ORB_C: [number, number] = [0, 10];
const orbite = (t: number): V3 => {
	const u0 = Math.max(0, t - T_DR0), u = u0 - 0.35 * (1 - Math.exp(-u0 / 0.35));   // départ lent : il sort des mains en se tordant
	const helice = 2.0 * lis(k01(u0, 0, 0.45)) * (1 - lis(k01(u0, 1.0, 2.2)));
	const r = 40 * (1 - Math.exp(-u * 0.42)) + helice, y = H0[1] + 55 * (1 - Math.exp(-u * 0.52));
	const c = 1 - Math.exp(-u * 0.6), cx = mx(H0[0], ORB_C[0], c), cz = mx(H0[2], ORB_C[1], c);
	const a = A0 + 0.72 * u + 1.3 * (1 - Math.exp(-u * 1.2)) + 5.5 * (1 - Math.exp(-u0 * 1.4));
	return [cx + Math.sin(a) * r, y + 1.2 * S3(u * 1.7), cz + Math.cos(a) * r];
};
// phase de l'orbite choisie pour que le dragon soit au-dessus des gradins côté +z (angle ≈ 0) quand il plonge
const A0 = (() => {const u0 = T_DIVE_ - T_DR0, u = u0 - 0.35 * (1 - Math.exp(-u0 / 0.35)), base = 0.72 * u + 1.3 * (1 - Math.exp(-u * 1.2)) + 5.5 * (1 - Math.exp(-u0 * 1.4)); return -base + Math.round(base / (2 * Math.PI)) * 2 * Math.PI + 0.15;})();
/** Gueule de l'ombre géante (lacet 0, s 6,5, en GEANT_P) : milieu de l'ouverture et normale vers l'extérieur (quand elle est grande ouverte). */
export const BOUCHE_G: V3 = [3.0, 26.8, 5.0];
const F_PLONGE: V3 = [-7.0, 27.5, 17.0];
/** La tête du dragon : naît dans les mains, monte en spirale, tourne au-dessus des tours, plonge (≈ 45 u/s), entre dans la gueule à T_ENTRE. */
export const cheminDragon = (t: number): V3 => {
	if (t < T_DR0) return H0;
	if (t < T_DIVE) return orbite(t);
	const O = orbite(T_DIVE), dO = (() => {const a = orbite(T_DIVE), b = orbite(T_DIVE - 0.05); return [(a[0] - b[0]) / 0.05, (a[1] - b[1]) / 0.05, (a[2] - b[2]) / 0.05];})();
	const vIn = [BOUCHE_G[0] - F_PLONGE[0], BOUCHE_G[1] - F_PLONGE[1], BOUCHE_G[2] - F_PLONGE[2]], lIn = Math.hypot(vIn[0], vIn[1], vIn[2]), v = 45;
	const tF = T_ENTRE - lIn / v;
	if (t < tF) {
		// Hermite : part de l'orbite avec sa vitesse, arrive en F avec la vitesse d'entrée
		const D = tF - T_DIVE, k = (t - T_DIVE) / D, h00 = 2 * k ** 3 - 3 * k ** 2 + 1, h10 = k ** 3 - 2 * k ** 2 + k, h01 = -2 * k ** 3 + 3 * k ** 2, h11 = k ** 3 - k ** 2;
		return [0, 1, 2].map((j) => h00 * O[j] + h10 * D * dO[j] * 0.6 + h01 * F_PLONGE[j] + h11 * D * vIn[j] / lIn * v) as V3;
	}
	const w = (t - tF) * v / lIn;
	return [F_PLONGE[0] + vIn[0] * w, F_PLONGE[1] + vIn[1] * w, F_PLONGE[2] + vIn[2] * w];
};
export const dragonVisible = (t: number) => t >= T_DR0 - 0.05 && t < T_CLAC + 0.1;
/** Ouverture de la gueule de l'ombre (0…1) : grande ouverte quand la tête arrive, elle se referme à mesure que la queue (plus fine) passe, claque à T_CLAC. */
export const geantBouche = (t: number) => {
	const ouvre = lis(k01(t, T_DIVE + 0.2, T_ENTRE - 0.25));
	if (t < T_ENTRE) return ouvre;
		const i = (t - T_ENTRE) / (DRAGON_LAG * LAG_PLONGE), T = i / DRAGON_N;
	if (T >= 1) return Math.max(0, 0.16 * (1 - k01(t, T_CLAC - 0.02, T_CLAC + 0.06)));
	return Math.max(0.16, Math.min(1, 1.25 * rayonDragonS(Math.max(0, T - 0.06)) / 1.39));
};
/** Rayon du corps du dragon (s = 1) le long du corps (même formule que `rayonDragon` d'ObjetsFinale). */
export const rayonDragonS = (T: number) => (T < 0.16 ? mx(0.62, 1.32, lis(T / 0.16)) : 1.32 * Math.pow(Math.max(0, (1 - T) / 0.84), 1.2)) + 0.07;
/** Flammes : vivantes de la boule de feu jusqu'à la chute générale. */
export const feuVivant = (t: number) => t < T_CHUTE + 0.5;
/** 1 → 0 : toutes les flammes de l'arène tombent d'un coup après que la gueule s'est refermée. */
export const feuEchelle = (t: number) => 1 - lis(k01(t, T_CHUTE, T_CHUTE + 0.42));

// ---------------------------------------------------------------- blanc de l'arène, ombre
/** 0…1 : l'arène devient blanche (le dragon brille) puis retombe quand il est avalé. */
export const blanc = (t: number) => lis(k01(t, T_BLANC0, T_BLANC1)) * (1 - lis(k01(t, T_ENTRE - 0.1, T_CLAC)));
/** Longueur de l'ombre à plat (0…1), puis sa hauteur debout (0…1). */
export const ombrePlat = (t: number) => lis(k01(t, T_OMB0, T_OMB1));
export const ombreHaute = (t: number) => lis(k01(t, T_LEVEE0, T_LEVEE1));
export const GEANT_P: V3 = [3.0, 0, -3.5];
/** Lacet de l'ombre géante : elle regarde comme Milo (+z), puis se tourne vers lui. */
export const geantLacet = (t: number) => -88 * lis(k01(t, T_TOURNE0, T_TOURNE0 + 0.9));
export const geantYeux = (t: number): number[] => [0, 1, 2, 3, 4, 5].map((i) => (t < T_YEUX0 ? 0 : lis(k01(t, T_YEUX0 + i * 0.2, T_YEUX0 + i * 0.2 + 0.28))));
/** Bras de l'ombre géante : debout, puis les bras s'ouvrent quand elle avale, puis se retourne. */
export const geantAng = (t: number): Angles4 => {
	const o = lis(k01(t, T_DIVE, T_ENTRE));
	const r = 1 - lis(k01(t, T_CLAC + 0.1, T_CLAC + 0.8));
	return {brasD: [10 + 10 * o * r, 10 + 66 * o * r, 20, 0, 0], brasG: [10 + 10 * o * r, 10 + 66 * o * r, 20, 0, 0], cou: [-6, 0, 0], taille: [-4 * o, 0, 0], jambeD: [-4, 10, 0, 4], jambeG: [4, 10, 0, 4]};
};
export const MIX = mix;

// ---------------------------------------------------------------- la directrice : sur l'estrade (profil, côté opposé à la caméra), puis elle descend se ranger à l'écart
export const DP2: V3 = [10.5, 0, 20.0];
const DP_BORD: V3 = [6.4, H_ESTRADE, 24.6];
export const dirPos = (t: number): V3 => {
	const k1 = lis(k01(t, T_LEVE + 0.5, T_LEVE + 1.1)), k2 = lis(k01(t, T_LEVE + 1.05, T_LEVE + 1.9));
	if (k2 <= 0) return [mx(DP[0], DP_BORD[0], k1), H_ESTRADE, mx(DP[2], DP_BORD[2], k1)];
	return [mx(DP_BORD[0], DP2[0], k2), H_ESTRADE * (1 - lis(k01(k2, 0.05, 0.35))) + 0.5 * Math.sin(Math.PI * k01(k2, 0.05, 0.35)), mx(DP_BORD[2], DP2[2], k2)];
};
export const dirLacet = (t: number) => t < T_LEVE + 0.5 ? 270 : t < T_LEVE + 1.9 ? mx(270, 125, lis(k01(t, T_LEVE + 0.5, T_LEVE + 0.8))) : mx(125, 200, lis(k01(t, T_LEVE + 1.9, T_LEVE + 2.4)));

// ---------------------------------------------------------------- contrôle des distances entre personnages (≥ 2,2 entre centres, sauf contact voulu Milo-Côme)
export const MIN_DIST = 2.2;
const CONTACTS: [number, number][] = [[T_L1 - 0.12, T_L1 + 0.12], [T_L2 - 0.12, T_L2 + 0.12], [T_HIT - 0.12, T_HIT + 0.4]];
export const controleDistances = (t0 = T_R1, t1 = T_MUR + 0.5, dt = 1 / 30) => {
	const bad: {t: number; a: string; b: string; d: number}[] = [];
	for (let t = t0; t <= t1; t += dt) {
		const P: Record<string, V3> = {Milo: miloPos(t), Come: comePos(t), Dir: dirPos(t)};
		const ks = Object.keys(P);
		for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) {
			if (ks[i] === "Milo" && ks[j] === "Come" && CONTACTS.some(([a, b]) => t >= a && t <= b)) continue;
			const a = P[ks[i]], b = P[ks[j]], d = Math.hypot(a[0] - b[0], a[2] - b[2]);
			if (d < MIN_DIST) bad.push({t: Math.round(t * 100) / 100, a: ks[i], b: ks[j], d: Math.round(d * 100) / 100});
		}
	}
	return bad;
};
