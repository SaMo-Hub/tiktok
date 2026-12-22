// Horloge de « On m'a payé un million pour larguer ma copine devant tout le monde » (cb01, Costard blanc, 21/12/2026).
// Module PUR (aucun import 3D) : lu par la composition Remotion (CostardMillion.tsx) et par outils/cb01_fx.mjs (esbuild → node) qui en tire
// les images de l'aberration chromatique et du glitch (appliqués par ffmpeg, au montage final).
// Une seule horloge : la voix (episodes/cb01-million/{lignes,mots,bouche}.json). Chaque plan est daté par un mot ou une ligne.
import mots from "../../episodes/cb01-million/mots.json";
import lignes from "../../episodes/cb01-million/lignes.json";

export type Mot = {mot: string; debut: number; fin: number; ligne: number; qui?: string};
export const LG = lignes as {debut: number; fin: number; qui: string; texte: string}[];
export const MT: Mot[] = (mots as {mots: Mot[]}).mots.map((m) => ({...m}));
export const NL = LG.length - 1;
/** Début de la ligne i (k = fraction de la ligne). */
export const L = (i: number, k = 0) => LG[i].debut + k * (LG[i].fin - LG[i].debut);
/** Début du n-ième mot de la ligne i (0 = premier ; au-delà du dernier : le dernier). */
export const W = (i: number, n = 0) => {const w = MT.filter((m) => m.ligne === i); return w[Math.max(0, Math.min(w.length - 1, n))].debut;};
/** Fin du n-ième mot de la ligne i. */
export const E = (i: number, n = 0) => {const w = MT.filter((m) => m.ligne === i); return w[Math.max(0, Math.min(w.length - 1, n))].fin;};
export const FINVOIX = LG[NL].fin;

/** Effets d'un plan : flash blanc (images) à l'entrée, aberration chromatique (images) à l'entrée, glitch (images, décalage en s depuis l'entrée),
 *  secousse [décalage s, durée s, amplitude]. Aberration et glitch sont posés par ffmpeg (outils/cb01_fx.mjs). */
export type Fx = {flash?: 2 | 3; aberr?: number; glitch?: [number, number]; secousse?: [number, number, number]};
export type Jalon = {n: string; t: number; fx?: Fx};
const J = (n: string, t: number, fx?: Fx): Jalon => ({n, t, fx});

const CHOC: [number, number, number] = [0.06, 0.4, 0.03];
const LARSEN: [number, number, number] = [0.0, 0.5, 0.022];
export const T_MONT = E(NL, 2) + 0.12;               // début du montage-récompense muet
const PM = 0.72;                                      // durée d'un plan de montage
export const T_FIN = T_MONT + 10 * PM + 0.2;
export const JALONS: Jalon[] = [
	// ---- ligne 0 : « La pire ennemie de ma copine m'a proposé un million… pour la larguer devant tout le monde. »
	J("1a", 0), J("1b", W(0, 4) - 0.04), J("1c", W(0, 8) - 0.04), J("1d", W(0, 10) - 0.02), J("1e", W(0, 13) - 0.04),
	// ---- ligne 1 : Inès « Demain soir, à sa fête. Au micro. Devant tout le monde. »
	J("2a", L(1) - 0.03), J("2a2", W(1, 2) - 0.03), J("2b", W(1, 5) - 0.05), J("2c", W(1, 7) - 0.04), J("2d", W(1, 10) - 0.08),
	// ---- ligne 2 : le souvenir
	J("3a", L(2) - 0.03), J("3b0", W(2, 2) - 0.03, {flash: 3}), J("3b", W(2, 6) - 0.03), J("3b2", W(2, 10) - 0.03), J("3c", W(2, 14) - 0.03), J("3d", W(2, 17) - 0.03),
	J("3e", LG[2].fin + 0.02, {flash: 3}),
	// ---- ligne 3 : « Romy, c'est ma copine depuis deux ans. »
	J("4a", L(3) - 0.03), J("4b", W(3, 3) - 0.03), J("4c", W(3, 5) - 0.03),
	// ---- ligne 4 : « J'ai regardé la mallette. J'ai regardé Inès. Et j'ai dit : deal. »
	J("5a", L(4) - 0.03), J("5a2", W(4, 3) - 0.1), J("5b", W(4, 4) - 0.03), J("5b2", W(4, 6) - 0.1), J("5c", W(4, 7) - 0.03), J("5d", W(4, 10) - 0.05, {glitch: [0.05, 2]}), J("5e", E(4, 10) + 0.16),
	// ---- ligne 5 : « Le lendemain, je n'ai rien dit à Romy. Rien du tout. »
	J("6a", L(5) - 0.03), J("6tel", W(5, 3) - 0.08), J("6b", W(5, 6) - 0.07), J("6c", W(5, 6) + 0.43), J("6d", W(5, 10) - 0.0),
	// ---- lignes 6 et 7
	J("7a", L(6) - 0.03), J("7b", W(6, 3) - 0.03), J("8a", L(7) - 0.03), J("8b", W(7, 3) - 0.03),
	// ---- ligne 8 : la fête
	J("9a", L(8) - 0.03), J("9b", W(8, 2) - 0.03), J("9c", W(8, 3) + 0.1), J("9d", W(8, 4) - 0.03), J("9d2", W(8, 6) + 0.02), J("9e", W(8, 9) - 0.03), J("9e2", W(8, 13) - 0.04),
	J("9f", W(8, 14) - 0.03), J("9f2", W(8, 17) + 0.1), J("9g", W(8, 19) - 0.02),
	// ---- ligne 9 : « J'ai pris le micro. »
	J("10a", L(9) - 0.4), J("10b", W(9, 1) - 0.1), J("10c", W(9, 3) + 0.1, {secousse: LARSEN}),
	// ---- ligne 10 : « Romy… c'est fini. Je te quitte. »
	J("11a", L(10) - 0.03), J("11c", W(10, 1) - 0.05), J("11d", W(10, 3) - 0.15), J("11e2", W(10, 5) - 0.05, {aberr: 2, secousse: CHOC}), J("11g", E(10, 5) + 0.15),
	// ---- lignes 11 et 12
	J("12a", L(11) - 0.03), J("12b", W(11, 1) - 0.03), J("12c", W(11, 2) - 0.03),
	J("13a", L(12) - 0.03), J("13b", W(12, 3) - 0.45), J("13b2", W(12, 4) + 0.0), J("13c", W(12, 6) + 0.0), J("13d", W(12, 8) - 0.02), J("13e", LG[12].fin + 0.2),
	// ---- ligne 13 : le gâteau
	J("14a0", L(13) - 0.03), J("14a0b", W(13, 3) - 0.1), J("14a0c", W(13, 5) + 0.15), J("14a", W(13, 7) - 0.05, {flash: 2}), J("14a2", W(13, 9) + 0.0), J("14b", W(13, 10) - 0.05),
	J("14c", W(13, 12) + 0.28), J("14d", W(13, 15) - 0.2, {secousse: CHOC}), J("14e", W(13, 18) - 0.03, {secousse: [0.0, 0.5, 0.025]}), J("14f", W(13, 20) - 0.03), J("14g", W(13, 22) - 0.03),
	// ---- lignes 14 à 17
	J("15a", L(14) - 0.03), J("15b", E(14, 1) - 0.0), J("15c", W(14, 2) - 0.03),
	J("16a", L(15) - 0.03), J("16b", W(15, 3) - 0.03),
	J("17a", L(16) - 0.03), J("17a2", W(16, 2) + 0.05), J("17b", W(16, 4) - 0.03), J("17c", W(16, 8) - 0.12), J("17d", W(16, 8) + 0.28),
	J("18a", L(17) - 0.03), J("18a2", W(17, 1) - 0.03), J("18b", W(17, 3) + 0.2), J("18c", W(17, 6) + 0.1),
	// ---- ligne 18 : le retournement
	J("19a", L(18) - 0.02, {flash: 2}), J("19b", W(18, 2) + 0.03), J("19c", W(18, 3) + 0.2),
	J("20a", L(19) - 0.1), J("20c", W(19, 2) + 0.0),
	J("21a", L(20) - 0.03), J("21b", W(20, 2) - 0.05), J("21c", W(20, 5) - 0.04), J("21d", W(20, 6) + 0.17),
	J("22a1", W(21, 0) - 0.35), J("22a2", W(21, 2) - 0.03, {glitch: [0.04, 2]}),
	// ---- montage-récompense muet
	...["M1a", "M1b", "M2a", "M2b", "M3a", "M3b", "M4a", "M4b", "M5a", "M5b"].map((n, i) => J(n, T_MONT + i * PM, i === 0 ? {flash: 2} : undefined)),
];
/** Plans décalés parce qu'ils tombaient à moins de 0,2 s du précédent (à relire : le plan était daté sur un mot qui suit de trop près). */
export const ALERTES: string[] = [];
JALONS.forEach((p, i) => {if (i > 0 && p.t < JALONS[i - 1].t + 0.2) {ALERTES.push(`${p.n} : ${p.t.toFixed(2)} → ${(JALONS[i - 1].t + 0.2).toFixed(2)}`); p.t = JALONS[i - 1].t + 0.2;}});
