// « Doomsday » partie 1 (a50, Anime Cube, 20/12/2026) : la bataille (lignes 9 à 16) comme UNE simulation continue en temps absolu, sur le
// modèle de FoudreSim.ts (a25) et FinaleSim.ts (a26) : positions = sommes de déplacements qui partent de 0 et y restent, poses = UNE
// suite `cles` par personnage, effets calculés depuis ces poses. Les plans (DoomsdayP1.tsx) ne font que filmer : rien ne saute à une coupe.
// Horloge = la voix de a50 (episodes/a50-doomsday-p1/{lignes,mots,bouche}.json). Repères : Fatalis debout en F, héros en demi-cercle.
import type {Angles4} from "./Perso4";
import {Humeur, Partie, VIF, COURBES, ajouter, cles, coupLame, encaisse, lancerFeu, lancerRoc, sautille, tombeGenoux, tremble, Cle} from "./Anim4";
import {pose} from "./Poses4";
import type {V3} from "./Decor4";
import {THOR, fatalis, marteauThor, TenueDD} from "./TroupeDoomsday";
import {BEN, CAP, CAP_SANS_BOUCLIER, JOHNNY, PANTHERE, REED, SPIDEY, SPIDEY_DECHIRE, STRANGE, SUE, fatalisDemasque, torche, wolverine} from "./TroupeDoomsdayP1";
import {DDP1} from "./LieuxDoomsdayP1";
import mots from "../../episodes/a50-doomsday-p1/mots.json";
import lignesVoix from "../../episodes/a50-doomsday-p1/lignes.json";

// ---------------------------------------------------------------- horloge : la voix de a50
const LG = lignesVoix as {debut: number; fin: number}[];
type Mot = {mot: string; debut: number; fin: number; ligne: number};
const MT = (mots as {mots: Mot[]}).mots;
export const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
export const ABSENTS: string[] = [];
export const L = (i: number, k = 0) => LG[i].debut + k * (LG[i].fin - LG[i].debut);
const mot = (i: number, m: string, n = 0) => {const w = MT.filter((q) => q.ligne === i && norm(q.mot) === norm(m))[n]; if (!w) ABSENTS.push(`${i}:${m}`); return w;};
export const M = (i: number, m: string, k = 0, n = 0) => {const w = mot(i, m, n); return w ? w.debut + k * (w.fin - w.debut) : L(i, 0.5);};
export const ME = (i: number, m: string, n = 0) => mot(i, m, n)?.fin ?? L(i, 0.5);
export const MOTS = MT;
export const NB_LIGNES = LG.length;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const k01 = (t: number, a: number, b: number) => cl((t - a) / (b - a));
export const lis = (k: number) => k * k * (3 - 2 * k);
export const mx = (a: number, b: number, s: number) => a + (b - a) * s;
const S3 = Math.sin;
const DEG = Math.PI / 180;
const sortie = COURBES.sortie, doux = COURBES.doux;

// ---------------------------------------------------------------- repères
export const F: V3 = DDP1.ville.fatalisDebout;
export type Id = "wolv" | "panthere" | "strange" | "cap" | "thor" | "spidey" | "torche" | "reed" | "sue" | "ben";
export const IDS: Id[] = ["wolv", "panthere", "strange", "cap", "thor", "spidey", "torche", "reed", "sue", "ben"];
const ARC_XZ: Record<Id, [number, number]> = {wolv: [-12.1, -45], panthere: [-10.2, -42.4], strange: [-7.7, -40.3], cap: [-4.8, -38.8], thor: [-1.6, -38.1], spidey: [1.6, -38.1], torche: [4.8, -38.8], reed: [7.7, -40.3], sue: [10.2, -42.4], ben: [12.1, -45]};
export const BASE = (id: Id): V3 => [ARC_XZ[id][0], 0, ARC_XZ[id][1]];
export const lacetVers = (de: V3, vers: V3) => Math.atan2(vers[0] - de[0], vers[2] - de[2]) / DEG;
export const LACET = (id: Id) => lacetVers(BASE(id), F);
const ES = (id: Id): V3 => {const b = BASE(id), d = Math.hypot(b[0] - F[0], b[2] - F[2]); return [(b[0] - F[0]) / d, 0, (b[2] - F[2]) / d];};   // direction « loin de Fatalis »
export const FAT_Y = 5.5;   // hauteur de la tête de Fatalis debout (taille 1,2)

// ---------------------------------------------------------------- temps clés (la voix)
export const T_B0 = L(9);
export const T_STRIKE = Math.max(M(10, "frappé", 0.3), M(10, "Thor") + 0.55);   // le marteau touche Fatalis
export const T_THOR_J = T_STRIKE - 0.5;                                           // envol
export const T_ECL = T_STRIKE;                                                    // l'éclair bleu du ciel
export const T_RET = M(10, "ressortie", 0.1);                                     // l'éclair vert part de la paume
export const T_RET_HIT = T_RET + 0.1;                                             // Thor touché
export const T_FEU = M(11, "enflammé") - 0.05;                                    // la flamme arrive sur Fatalis
export const T_VERT0 = M(11, "devenues"), T_VERT1 = T_VERT0 + 0.9;
export const T_RETOUR0 = M(11, "Et") + 0.05, T_RETOUR1 = T_RETOUR0 + 0.55;
export const T_TOR = M(11, "obéissaient") - 0.05;                                // la flamme verte frappe la Torche
export const T_LANCE = M(12, "bouclier") - 0.05;                                 // le bouclier part
export const T_DOIGT = T_LANCE + 0.55;                                           // il s'arrête sur le doigt
export const T_CLANG = M(12, "doigt") + 0.5;                                     // il tombe aux pieds de Fatalis
export const T_STAMP = M(13, "En") + 0.15;                                       // le talon de Fatalis
export const T_HITS = {panthere: T_STAMP + 0.45, wolv: T_STAMP + 0.85, ben: T_STAMP + 1.25, strange: T_STAMP + 1.65, cap: T_STAMP + 0.2, reed: T_STAMP + 0.5, sue: T_STAMP + 0.7};
export const T_GRAZE = T_STAMP + 0.25;                                            // l'éclair frôle Spider-Man
export const T_HAND0 = L(16) - 0.1, T_HAND1 = M(16, "masque");                   // la main monte au masque
export const T_LEVE1 = L(17) - 0.2, T_LEVE0 = L(17) - 1.8;                       // le casque se soulève
export const T_L1 = L(17) - 0.95;                                                // il le prend en main, puis l'écarte sur le côté
export const T_OFF = L(17) - 0.1;                                                // le casque passe dans la main
export const T_LACHE = M(17, "lâché");                                           // Spider-Man lâche sa toile
export const T_VERTYEUX0 = M(19, "gamin", 0.0) - 0.1;                            // les yeux de Tony virent au vert
export const T_NOIR = ME(19, "gamin") - 0.04;
export const FIN = T_NOIR + 0.2;
export const DUREE = Math.round(FIN * 30) / 30;
export const T_SPIDEY_MARCHE = T_STAMP + 1.6;

// ---------------------------------------------------------------- spécification d'un acteur
export type Spec = {nom: string; tn: TenueDD; t: number; p: V3; lacet: number; expr?: string; a: Angles4; parle?: number; regard?: [number, number]; humeur?: Humeur; vif?: number; parties?: readonly Partie[]; ampl?: number;
	/** 0…1 : corps embrasé (Torche) */ feu?: number; vertFeu?: boolean; /** 0…1 : invisibilité (Femme invisible) */ invis?: number; vis?: boolean};

// ---------------------------------------------------------------- poses de garde
const GARDE: Angles4 = {brasD: [52, 24, 70, 10, 0], brasG: [40, 12, 76, 10, 0], jambeD: [-26, 34, 0, 8], jambeG: [10, 26, 0, 8], racine: [0, 8, 0], taille: [6, 0, 8], cou: [-8, -6, 0]};
const G_CAP: Angles4 = {brasD: [50, 20, 70, 10, 0], brasG: [70, 10, 86, 10, 0], jambeD: [-22, 34, 0, 8], jambeG: [14, 26, 0, 8], racine: [0, 8, 0], taille: [6, 0, -6], cou: [-8, 8, 0]};
const G_WOLV: Angles4 = {brasD: [70, 34, 90, 10, 0], brasG: [64, -26, 96, 10, 0], jambeD: [-34, 54, 0, 8], jambeG: [-8, 50, 0, 8], racine: [0, 14, 0], taille: [14, 0, 0], cou: [-12, 0, 0]};
const G_PAN: Angles4 = {brasD: [70, 36, 80, 10, 0], brasG: [60, 20, 90, 10, 0], jambeD: [-36, 60, 0, 8], jambeG: [-6, 56, 0, 8], racine: [0, 16, 0], taille: [16, 0, 4], cou: [-12, 0, 0]};
const G_STR: Angles4 = {brasD: [86, 46, 24, 0, 0], brasG: [86, 46, 24, 0, 0], jambeD: [-8, 22, 0, 8], jambeG: [-4, 20, 0, 8], racine: [0, 4, 0], taille: [-2, 0, 0], cou: [-6, 0, 0]};
const G_THOR: Angles4 = {brasD: [34, 18, 40, 10, 0], brasG: [34, 14, 40, 10, 0], jambeD: [-24, 36, 0, 8], jambeG: [8, 26, 0, 8], racine: [0, 8, 0], taille: [6, 0, 0], cou: [-8, 0, 0]};
const G_BEN: Angles4 = {brasD: [66, 26, 104, 10, 0], brasG: [66, 26, 104, 10, 0], jambeD: [-14, 44, 0, 8], jambeG: [-8, 40, 0, 8], racine: [0, 6, 0], taille: [8, 0, 0], cou: [-8, 0, 0]};
const G_TORCHE: Angles4 = {brasD: [40, 30, 40, 10, 0], brasG: [40, 30, 40, 10, 0], jambeD: [-14, 30, 0, 8], jambeG: [4, 24, 0, 8], racine: [0, 6, 0], taille: [4, 0, 0], cou: [-6, 0, 0]};
const G_REED: Angles4 = {brasD: [48, 20, 74, 10, 0], brasG: [40, 12, 76, 10, 0], jambeD: [-22, 30, 0, 8], jambeG: [8, 24, 0, 8], racine: [0, 6, 0], taille: [6, 0, 6], cou: [-6, 0, 0]};
const G_SUE: Angles4 = {brasD: [80, 26, 30, 10, 0], brasG: [80, 26, 30, 10, 0], jambeD: [-14, 28, 0, 8], jambeG: [6, 22, 0, 8], racine: [0, 6, 0], taille: [2, 0, 0], cou: [-6, 0, 0]};
const G_SPI: Angles4 = {brasD: [38, 42, 66, 10, 0], brasG: [38, 42, 66, 10, 0], jambeD: [-20, 62, 0, 8], jambeG: [-10, 56, 0, 8], racine: [0, 14, 0], taille: [18, 0, 0], cou: [-16, 0, 0]};
const GARDES: Record<Id, Angles4> = {wolv: G_WOLV, panthere: G_PAN, strange: G_STR, cap: G_CAP, thor: G_THOR, spidey: G_SPI, torche: G_TORCHE, reed: G_REED, sue: G_SUE, ben: G_BEN};
const VIVE = (id: Id, t: number, base?: Angles4): Angles4 => ajouter(base ?? GARDES[id], sautille(t, IDS.indexOf(id) + 1, id === "strange" || id === "ben" ? 0.4 : 0.8));
const COUCHE_DEPUIS = (u: number): Angles4 => pose("chuteArriere", Math.max(0, u));
const VOLE: Angles4 = {racine: [0, -34, 4], taille: [-14, 0, 0], cou: [24, 0, 0], brasD: [130, 50, 20], brasG: [140, 56, 24], jambeD: [-50, 40, 0, 10], jambeG: [-30, 20, 0, 10]};

/** Poussée d'un héros loin de Fatalis : part de 0, glisse de `d` en `dur` s à partir de `t0`. */
const pousse = (id: Id, t: number, t0: number, d: number, dur: number): V3 => {const e = ES(id), k = sortie(k01(t, t0, t0 + dur)); return [e[0] * d * k, 0, e[2] * d * k];};
const somme = (...v: V3[]): V3 => v.reduce((s, q) => [s[0] + q[0], s[1] + q[1], s[2] + q[2]] as V3, [0, 0, 0] as V3);
const arc = (k: number, h: number) => h * 4 * k * (1 - k);

/** Héros qui encaisse le coup en `th` : projeté (vol `vol` s, hauteur `h`), puis couché sur le dos. Retourne pose et hauteur. */
const touche = (t: number, th: number, base: Angles4, vol = 0.5): Angles4 => cles(t, [{u: -99, a: base}, {u: th - 0.03, d: 0.05, c: "sortie", a: VOLE}, {u: th + vol * 0.55, d: vol * 0.45, c: "doux", a: () => COUCHE_DEPUIS(t - (th + vol * 0.5))}]);
const hauteurVol = (t: number, th: number, vol: number, h: number) => (t < th || t > th + vol ? 0 : arc(k01(t, th, th + vol), h));

// ---------------------------------------------------------------- Fatalis
const BR0: Angles4 = {brasD: [8, 8, 20, 0, 0], brasG: [8, 8, 20, 0, 0]};
const FAT_MAIN_THOR: Angles4 = {brasD: [92, 6, 6, 0, 0], brasG: [8, 8, 20, 0, 0], taille: [-3, 0, 0]};
const FAT_MAIN_G: Angles4 = {brasG: [100, 10, 30, 0, 0], brasD: [8, 8, 20, 0, 0], taille: [-4, 0, 0]};
const FAT_DOIGT: Angles4 = {brasD: [168, 6, 0, 0, 0], brasG: [8, 8, 20, 0, 0], taille: [-2, 0, 0]};
const FAT_TALON_AV: Angles4 = {brasD: [30, 30, 40, 0, 0], brasG: [30, 30, 40, 0, 0], jambeD: [-84, 20, 0, 14], jambeG: [4, 6, 0, 8], taille: [-6, 0, 0], racine: [0, -2, 0]};
const FAT_TALON: Angles4 = {brasD: [22, 24, 30, 0, 0], brasG: [22, 24, 30, 0, 0], jambeD: [-4, 8, 0, 8], jambeG: [4, 14, 0, 8], taille: [10, 0, 0], racine: [0, 10, 0], cou: [6, 0, 0]};
const FAT_MASQUE: Angles4 = {brasD: [150, 30, 70, 10, 0], brasG: [8, 8, 20, 0, 0], cou: [-3, 0, 0]};
const FAT_LEVE: Angles4 = {brasD: [150, 16, 60, 10, 0], brasG: [8, 8, 20, 0, 0], cou: [-4, 0, 0], taille: [-3, 0, 0]};
const FAT_COTE: Angles4 = {brasD: [70, 30, 56, 0, 0], brasG: [8, 8, 20, 0, 0], cou: [-2, 0, 0], taille: [-4, 0, 0]};
const FAT_BAS: Angles4 = {brasD: [14, 10, 24, 0, 0], brasG: [8, 8, 20, 0, 0], cou: [8, 0, 0], taille: [2, 0, 0]};
export const fatalisAng = (t: number): Angles4 => {
	const ks: Cle[] = [{u: -99, a: BR0}];
	ks.push({u: T_RET - 0.5, d: 0.3, c: "sortie", a: FAT_MAIN_THOR}, {u: T_RET + 0.7, d: 0.4, a: BR0});
	ks.push({u: T_RETOUR0 - 0.25, d: 0.25, c: "sortie", a: FAT_MAIN_G}, {u: T_TOR + 0.4, d: 0.4, a: BR0});
	ks.push({u: T_LANCE - 0.15, d: 0.35, c: "sortie", a: FAT_DOIGT}, {u: T_CLANG - 0.35, d: 0.3, a: {...FAT_DOIGT, brasD: [140, 6, 0, 0, 40]}}, {u: T_CLANG + 0.15, d: 0.35, a: BR0});
	ks.push({u: T_STAMP - 0.4, d: 0.3, c: "sortie", a: FAT_TALON_AV}, {u: T_STAMP, d: 0.06, c: "claque", a: FAT_TALON}, {u: T_STAMP + 0.45, d: 0.7, a: BR0});
	ks.push({u: T_HAND0, d: 1.1, c: "doux", a: FAT_MASQUE});
	ks.push({u: T_LEVE0, d: T_L1 - T_LEVE0, c: "doux", a: FAT_LEVE}, {u: T_L1, d: T_OFF - T_L1 + 0.1, c: "doux", a: FAT_COTE}, {u: T_OFF + 0.3, d: 0.6, a: FAT_BAS});
	return cles(t, ks);
};
export const fatalisPos = (t: number): V3 => {
	const rec = Math.exp(-(t - T_STAMP) * 8) * (t > T_STAMP ? 1 : 0);    // le sol vibre : léger tassement à l'impact du talon
	return [F[0], -0.12 * rec, F[2]];
};

/** Hauteur du casque (leve) pendant le déroulé : 0 en place, 1 dégagé. */
export const leve = (t: number) => (t < T_LEVE0 ? 0 : 0.2 * doux(k01(t, T_LEVE0, T_L1)));
export const vertYeux = (t: number) => k01(t, T_VERTYEUX0, T_VERTYEUX0 + 0.4);
export const fatalisSpec = (t: number, yeux = 0.6): Spec => {
	let tn: TenueDD;
	if (t < T_HAND0 - 0.05) tn = fatalis(t, {yeux}) as TenueDD;
	else if (t < T_L1) tn = fatalisDemasque(t, {leve: leve(t)});
	else tn = fatalisDemasque(t, {leve: null, vert: vertYeux(t)});
	return {nom: "Fa", tn, t, p: fatalisPos(t), lacet: 0, expr: "neutre", a: fatalisAng(t), humeur: "fier", vif: 0.4, parties: VIF.souffle, ampl: 0.4};
};

// ---------------------------------------------------------------- Thor
export const THOR_FRAPPE: V3 = [-0.8, 0, -47.0];
export const THOR_ATTERRI: V3 = [1.0, 0, -34.0];
const THOR_AIR: Angles4 = {racine: [0, -4, 0], taille: [-8, 0, 0], brasD: [168, 20, 30, 0, 0], brasG: [60, 30, 40], jambeD: [-62, 80, 0, 10], jambeG: [-40, 70, 0, 10], cou: [-12, 0, 0]};
const THOR_ANTIC: Angles4 = {racine: [0, 20, 0], taille: [16, 0, -8], brasD: [150, 30, 100, 0, 10], brasG: [20, 30, 50], jambeD: [-30, 70, 0, 10], jambeG: [-14, 60, 0, 10], cou: [-10, 0, 0]};
export const thorPos = (t: number): V3 => {
	const sp = T_THOR_J, base = BASE("thor");
	if (t < sp) return base;
	if (t < T_STRIKE) {const k = lis(k01(t, sp, T_STRIKE)); return [mx(base[0], THOR_FRAPPE[0], k), arc(k, 2.4), mx(base[2], THOR_FRAPPE[2], k)];}
	if (t < T_RET_HIT) return THOR_FRAPPE;
	const u = t - T_RET_HIT, k = sortie(k01(u, 0, 0.95));
	return [mx(THOR_FRAPPE[0], THOR_ATTERRI[0], k), arc(k01(u, 0, 0.6), 1.2) * (u < 0.6 ? 1 : 0), mx(THOR_FRAPPE[2], THOR_ATTERRI[2], k)];
};
export const thorAng = (t: number): Angles4 => cles(t, [
	{u: -99, a: () => VIVE("thor", t)},
	{u: T_THOR_J - 0.45, d: 0.3, c: "sortie", a: THOR_ANTIC},
	{u: T_THOR_J, d: 0.1, c: "sortie", a: THOR_AIR},
	{u: T_STRIKE - 0.34, d: 0.01, a: (x) => coupLame(x - 0.34, {sens: "bas", depart: THOR_AIR, tenue: 1.0}).a},
	{u: T_RET_HIT - 0.04, d: 0.05, c: "sortie", a: VOLE},
	{u: T_RET_HIT + 0.45, d: 0.4, c: "doux", a: () => COUCHE_DEPUIS(t - (T_RET_HIT + 0.5))},
]);
/** Le marteau quitte la main de Thor quand l'éclair vert le frappe, roule et s'arrête. */
export const marteauLibre = (t: number): {p: V3; roule: number} | null => {
	if (t < T_RET_HIT) return null;
	const u = t - T_RET_HIT, a = THOR_FRAPPE, b: V3 = [-2.6, 0.55, -41.0], k = sortie(k01(u, 0, 1.1));
	return {p: [mx(a[0], b[0], k), 3.2 + (b[1] - 3.2) * k + 1.2 * Math.abs(S3(u * 5)) * (1 - k), mx(a[2] + 0.6, b[2], k)], roule: u * 9 * (1 - k01(u, 0.2, 1.4))};
};

// ---------------------------------------------------------------- Torche
export const torcheAng = (t: number): Angles4 => cles(t, [
	{u: -99, a: () => VIVE("torche", t)},
	{u: T_FEU - 0.5, d: 0.3, c: "sortie", a: {...G_TORCHE, brasD: [-24, 14, 80, 10, 30], brasG: [30, 20, 40], taille: [-4, 2, -18], racine: [0, -4, 0], jambeD: [8, 20, 0, 6], jambeG: [-16, 22, 0, 8], cou: [6, 14, 0]}},
	{u: T_FEU - 0.06, d: 0.1, c: "claque", a: (x) => lancerFeu(x - (T_FEU - 0.06) - 0.0, {depart: G_TORCHE, tenue: 5}) as Angles4},
	{u: T_TOR - 0.02, d: 0.08, c: "sortie", a: {...tombeGenoux(0), racine: [0, -26, 4], taille: [-14, 0, 0], cou: [24, 0, 0], brasD: [120, 40, 30], brasG: [124, 44, 30], jambeD: [-40, 60, 0, 8], jambeG: [-20, 40, 0, 8]}},
	{u: T_TOR + 0.1, d: 0.15, c: "doux", a: () => tombeGenoux(t - (T_TOR + 0.1))},
	{u: T_TOR + 1.1, d: 0.5, c: "doux", a: () => COUCHE_DEPUIS(t - (T_TOR + 1.2))},
]);
export const torchePos = (t: number): V3 => somme(BASE("torche"), pousse("torche", t, T_TOR, 1.2, 0.3));
export const torcheFeu = (t: number) => 1 - 0.7 * k01(t, T_STAMP + 0.5, T_STAMP + 2.4);
export const kVert = (t: number) => k01(t, T_VERT0, T_VERT1);
export const kRetour = (t: number) => k01(t, T_RETOUR0, T_RETOUR1);

// ---------------------------------------------------------------- Captain
export const capAng = (t: number): Angles4 => cles(t, [
	{u: -99, a: () => VIVE("cap", t)},
	{u: T_LANCE - 0.62, d: 0.3, c: "sortie", a: (x) => lancerRoc(x - (T_LANCE - 0.62) - 0.55 + 0.0 * x, {cote: -1, depart: G_CAP}) as Angles4},
	{u: T_LANCE - 0.01, d: 0.01, a: (x) => lancerRoc(x, {cote: -1, depart: G_CAP, tenue: 0.9}) as Angles4},
	{u: T_HITS.cap - 0.03, d: 0.05, c: "sortie", a: VOLE},
	{u: T_HITS.cap + 0.3, d: 0.4, c: "doux", a: () => COUCHE_DEPUIS(t - (T_HITS.cap + 0.35))},
]);
export const capPos = (t: number): V3 => somme(BASE("cap"), pousse("cap", t, T_HITS.cap, 5, 0.6), [0, hauteurVol(t, T_HITS.cap, 0.5, 1.1), 0]);
export const capTn = (t: number): TenueDD => (t < T_LANCE ? CAP : CAP_SANS_BOUCLIER);
/** Le bouclier : sur le bras jusqu'au lâcher ; vol jusqu'au doigt (en tournant) ; sur le doigt ; chute aux pieds de Fatalis ; au sol. */
export const bouclierEtat = (t: number, mainCap: V3, mainFat: V3): {p: V3; rot: V3; spin: number; pose: "bras" | "vol" | "doigt" | "sol"} | null => {
	if (t < T_LANCE) return null;
	if (t < T_DOIGT) {const k = (t - T_LANCE) / (T_DOIGT - T_LANCE), p: V3 = [mx(mainCap[0], mainFat[0], k) + 1.4 * S3(Math.PI * k) * 0, mx(mainCap[1], mainFat[1], k) + 0.9 * S3(Math.PI * k), mx(mainCap[2], mainFat[2], k)];
		return {p, rot: [-Math.PI / 2 * k01(k, 0.7, 1) + 0.25 * S3(k * 6), 0, 0], spin: (t - T_LANCE) * 14 * 6.283, pose: "vol"};}
	if (t < T_CLANG) return {p: [mainFat[0], mainFat[1] + 0.03, mainFat[2]], rot: [-Math.PI / 2, 0, 0], spin: (T_DOIGT - T_LANCE) * 14 * 6.283 + (t - T_DOIGT) * (mx(14, 4, k01(t, T_DOIGT, T_CLANG))) * 6.283, pose: "doigt"};
	const u = t - T_CLANG, k = k01(u, 0, 0.35), sol: V3 = [F[0] + 0.5, 0.32, F[2] + 1.9];
	return {p: [mx(mainFat[0], sol[0], k), mx(mainFat[1], sol[1], k * k) + 0.2 * Math.abs(S3(u * 14)) * Math.exp(-u * 6), mx(mainFat[2], sol[2], k)], rot: [-Math.PI / 2 + 0.2 * Math.exp(-u * 4) * S3(u * 30), 0, 0], spin: 0, pose: "sol"};
};

// ---------------------------------------------------------------- Panthère, Wolverine, Ben, Strange, Reed, Sue, Spider-Man
export const T_PL0 = T_STAMP - 0.05;
export const panthereAng = (t: number): Angles4 => cles(t, [
	{u: -99, a: () => VIVE("panthere", t)},
	{u: T_PL0 - 0.12, d: 0.12, c: "sortie", a: {...G_PAN, racine: [0, 30, 0], taille: [20, 0, 0], jambeD: [-40, 90, 0, 8], jambeG: [-30, 84, 0, 8]}},
	{u: T_PL0, d: 0.1, c: "sortie", a: {racine: [0, -8, 0], taille: [-10, 0, 0], brasD: [120, 30, 30], brasG: [124, 30, 30], jambeD: [-60, 90, 0, 8], jambeG: [-20, 60, 0, 8], cou: [-6, 0, 0]}},
	{u: T_HITS.panthere - 0.03, d: 0.05, c: "sortie", a: VOLE},
	{u: T_HITS.panthere + 0.3, d: 0.4, c: "doux", a: () => COUCHE_DEPUIS(t - (T_HITS.panthere + 0.35))},
]);
export const panthPos = (t: number): V3 => {
	const b = BASE("panthere"), e = ES("panthere");
	if (t < T_PL0) return b;
	if (t < T_HITS.panthere) {const k = lis(k01(t, T_PL0, T_HITS.panthere)); return [b[0] - e[0] * 4.2 * k, arc(k, 2.4) + 0.6 * k, b[2] - e[2] * 4.2 * k];}
	const u = k01(t, T_HITS.panthere, T_HITS.panthere + 0.5);
	return [b[0] + e[0] * (-4.2 + 8.0 * sortie(u)), 0.6 * (1 - u) + arc(u, 0.8), b[2] + e[2] * (-4.2 + 8.0 * sortie(u))];
};
export const wolvAng = (t: number): Angles4 => cles(t, [
	{u: -99, a: () => VIVE("wolv", t)},
	{u: T_STAMP + 0.1, d: 0.15, c: "sortie", a: {racine: [0, 22, 0], taille: [26, 0, 0], brasD: [100, 30, 40], brasG: [104, 30, 40], jambeD: [-46, 40, 0, 8], jambeG: [18, 30, 0, 8], cou: [-14, 0, 0]}},
	{u: T_HITS.wolv - 0.03, d: 0.05, c: "sortie", a: {...VOLE, brasD: [150, 40, 10], brasG: [150, 40, 10]}},
	{u: T_HITS.wolv + 0.35, d: 0.4, c: "doux", a: () => COUCHE_DEPUIS(t - (T_HITS.wolv + 0.4))},
]);
export const wolvPos = (t: number): V3 => {
	const b = BASE("wolv"), e = ES("wolv");
	if (t < T_STAMP + 0.1) return b;
	if (t < T_HITS.wolv) {const k = k01(t, T_STAMP + 0.1, T_HITS.wolv); return [b[0] - e[0] * 4 * k, 0, b[2] - e[2] * 4 * k];}
	const k = sortie(k01(t, T_HITS.wolv, T_HITS.wolv + 0.55));
	return [b[0] + e[0] * (-4 + 9 * k), arc(k01(t, T_HITS.wolv, T_HITS.wolv + 0.55), 1.5), b[2] + e[2] * (-4 + 9 * k)];
};
export const benAng = (t: number): Angles4 => cles(t, [
	{u: -99, a: () => VIVE("ben", t)},
	{u: T_HITS.ben - 0.03, d: 0.06, c: "sortie", a: {racine: [0, -8, 0], taille: [-12, 0, 0], brasD: [100, 30, 60], brasG: [100, 30, 60], jambeD: [-30, 50, 0, 8], jambeG: [-26, 46, 0, 8], cou: [14, 0, 0]}},
	{u: T_HITS.ben + 0.45, d: 0.4, c: "doux", a: {racine: [0, 14, 0], taille: [20, 0, 0], brasD: [40, 20, 60], brasG: [40, 20, 60], jambeD: [-30, 90, -10, 8], jambeG: [-26, 80, -10, 8], cou: [24, 0, 0]}},
	{u: T_HITS.ben + 1.0, d: 0.6, c: "doux", a: () => COUCHE_DEPUIS(t - (T_HITS.ben + 1.1))},
]);
export const benPos = (t: number): V3 => somme(BASE("ben"), pousse("ben", t, T_HITS.ben, 7.5, 0.7));
export const strangeAng = (t: number): Angles4 => cles(t, [
	{u: -99, a: () => VIVE("strange", t)},
	{u: T_HITS.strange - 0.03, d: 0.05, c: "sortie", a: VOLE},
	{u: T_HITS.strange + 0.35, d: 0.4, c: "doux", a: () => COUCHE_DEPUIS(t - (T_HITS.strange + 0.4))},
]);
export const strangePos = (t: number): V3 => somme(BASE("strange"), pousse("strange", t, T_HITS.strange, 5.5, 0.55), [0, hauteurVol(t, T_HITS.strange, 0.5, 1.2), 0]);
/** Ouverture des portails de ses mains (rayon) : 0,8 en garde ; se referme sur lui-même au coup. */
export const strangePortail = (t: number) => (t < T_B0 - 0.2 ? 0 : t < T_HITS.strange ? 0.8 * lis(k01(t, T_B0 - 0.2, T_B0 + 0.3)) : 0.8 * (1 - sortie(k01(t, T_HITS.strange, T_HITS.strange + 0.2))));
export const reedAng = (t: number): Angles4 => cles(t, [{u: -99, a: () => VIVE("reed", t)}, {u: T_HITS.reed - 0.03, d: 0.05, c: "sortie", a: VOLE}, {u: T_HITS.reed + 0.35, d: 0.4, c: "doux", a: () => COUCHE_DEPUIS(t - (T_HITS.reed + 0.4))}]);
export const reedPos = (t: number): V3 => somme(BASE("reed"), pousse("reed", t, T_HITS.reed, 5, 0.55), [0, hauteurVol(t, T_HITS.reed, 0.5, 1.1), 0]);
export const sueAng = (t: number): Angles4 => cles(t, [{u: -99, a: () => VIVE("sue", t)}, {u: T_HITS.sue - 0.03, d: 0.05, c: "sortie", a: VOLE}, {u: T_HITS.sue + 0.35, d: 0.4, c: "doux", a: () => COUCHE_DEPUIS(t - (T_HITS.sue + 0.4))}]);
export const suePos = (t: number): V3 => somme(BASE("sue"), pousse("sue", t, T_HITS.sue, 5, 0.55), [0, hauteurVol(t, T_HITS.sue, 0.5, 1.1), 0]);
export const SPIDEY_FIN: V3 = [0.2, 0, -40.6];
export const T_RECUL = M(17, "visage");
export const spideyAng = (t: number): Angles4 => cles(t, [
	{u: -99, a: () => VIVE("spidey", t)},
	{u: T_GRAZE - 0.02, d: 0.06, c: "sortie", a: {...pose("unGenou", 0), racine: [0, 10, 0], brasD: [60, 30, 40], brasG: [60, 30, 40]}},
	{u: T_GRAZE + 0.6, d: 0.35, c: "doux", a: () => VIVE("spidey", t)},
	{u: T_SPIDEY_MARCHE - 0.1, d: 0.3, c: "doux", a: () => ({...pose("marcher", t, {vitesse: 0.9, sol: false}), taille: [10, 0, 0], cou: [-8, 0, 0]})},
	{u: L(14) + 0.3, d: 0.4, c: "doux", a: {brasD: [8, 10, 20, 0, 0], brasG: [8, 10, 20, 0, 0], taille: [6, 0, 0], cou: [-6, 0, 0], jambeD: [-6, 14, 0, 6], jambeG: [-2, 12, 0, 6]}},
]);
export const spideyPos = (t: number): V3 => {const b = BASE("spidey"), k = lis(k01(t, T_SPIDEY_MARCHE, L(14) + 0.3)), r = sortie(k01(t, T_RECUL, T_RECUL + 0.4)); return [mx(b[0], SPIDEY_FIN[0], k), 0, mx(b[2], SPIDEY_FIN[2], k) + 1.2 * r];};
export const spideyLacet = (t: number) => mx(LACET("spidey"), 180, lis(k01(t, T_SPIDEY_MARCHE, L(14) + 0.3)));

// ---------------------------------------------------------------- tous les acteurs de la bataille
const HUM = "tendu" as Humeur;
export const acteursBataille = (t: number): Spec[] => {
	const g = (id: Id): Pick<Spec, "nom" | "lacet" | "humeur" | "vif" | "parties" | "t"> => ({nom: id, lacet: LACET(id), humeur: HUM, vif: 0.45, parties: VIF.haut, t});
	const bas = (t0: number) => t > t0;
	const out: Spec[] = [];
	out.push({...g("wolv"), tn: wolverine(t < T_HITS.wolv ? 1 : 0.0, 0), p: wolvPos(t), expr: "colere", a: wolvAng(t), parties: bas(T_HITS.wolv) ? VIF.souffle : VIF.haut});
	out.push({...g("panthere"), tn: PANTHERE, p: panthPos(t), expr: "determine", a: panthereAng(t), parties: bas(T_HITS.panthere) ? VIF.souffle : VIF.haut});
	out.push({...g("strange"), tn: STRANGE, p: strangePos(t), expr: bas(T_HITS.strange) ? "choque" : "determine", a: strangeAng(t), parties: bas(T_HITS.strange) ? VIF.souffle : VIF.haut});
	out.push({...g("cap"), tn: capTn(t), p: capPos(t), expr: bas(T_HITS.cap) ? "choque" : "determine", a: capAng(t), parties: bas(T_HITS.cap) ? VIF.souffle : VIF.haut});
	out.push({...g("thor"), tn: {...THOR, objetD: t < T_RET_HIT ? marteauThor(-90, t > T_STRIKE - 0.2 ? 1 : 0.4, t) : undefined} as TenueDD, p: thorPos(t), expr: t > T_RET_HIT ? "choque" : "colere", a: thorAng(t), lacet: LACET("thor"), parties: t > T_THOR_J - 0.5 ? VIF.souffle : VIF.haut});
	out.push({...g("spidey"), tn: t < T_GRAZE + 0.25 ? SPIDEY : SPIDEY_DECHIRE, p: spideyPos(t), lacet: spideyLacet(t), expr: t > T_GRAZE + 1 ? "peur" : "determine", a: spideyAng(t)});
	out.push({...g("torche"), tn: torche(t >= T_TOR - 0.02), p: torchePos(t), expr: "neutre", a: torcheAng(t), feu: torcheFeu(t), vertFeu: t >= T_TOR - 0.02, parties: VIF.souffle});
	out.push({...g("reed"), tn: REED, p: reedPos(t), expr: bas(T_HITS.reed) ? "choque" : "determine", a: reedAng(t), parties: bas(T_HITS.reed) ? VIF.souffle : VIF.haut});
	out.push({...g("sue"), tn: SUE, p: suePos(t), expr: bas(T_HITS.sue) ? "choque" : "determine", a: sueAng(t), parties: bas(T_HITS.sue) ? VIF.souffle : VIF.haut});
	out.push({...g("ben"), tn: BEN, p: benPos(t), expr: bas(T_HITS.ben) ? "choque" : "colere", a: benAng(t), parties: bas(T_HITS.ben) ? VIF.souffle : VIF.haut});
	return out.map((s) => ({...s, p: [Math.max(-12.2, Math.min(12.2, s.p[0])), s.p[1], s.p[2]] as V3}));
};
void [JOHNNY, tremble];
