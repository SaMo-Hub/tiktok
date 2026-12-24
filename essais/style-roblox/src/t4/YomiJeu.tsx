// « L'Ordre de Yomi » (a62) : banque de poses et outils de jeu. Une pose = PoseS (degrés) : bras {av vers l'avant, ec écart du corps, c coude, r rentré}, jambes {av, ec, g genou},
// `penche` buste vers l'avant, `tourne` buste, `cou` [baisse, tourne, incline], `saut` hauteur en unités du corps. Les pieds se posent seuls (le bassin descend quand on plie).
import React from "react";
import {PoseS} from "./Silhouette";
import {P3} from "./YomiFX";
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mel = (a: number, b: number, k: number) => a + (b - a) * k;
export const m3 = (a: P3, b: P3, k: number): P3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
/** 0 → 1 entre a et b, départ et arrivée doux. */
export const rampe = (a: number, b: number, x: number) => {const u = cl((x - a) / (b - a)); return u * u * (3 - 2 * u);};
/** 0 → 1 qui part vite et se pose. */
export const pose1 = (a: number, b: number, x: number, p = 3) => 1 - Math.pow(1 - cl((x - a) / (b - a)), p);
/** 0 → 1 avec dépassement (coup, arrivée) : dépasse de ~12 % puis se pose. */
export const ressort = (a: number, b: number, x: number, d = 0.35) => {const u = cl((x - a) / (b - a)); return u >= 1 ? 1 : 1 - Math.exp(-5.2 * u) * Math.cos(u * Math.PI * 2 * (0.6 + d)) * (1 - u);};
const AB = (a: PoseS["bD"], b: PoseS["bD"], k: number) => ({av: mel(a.av, b.av, k), ec: mel(a.ec, b.ec, k), c: mel(a.c, b.c, k), r: mel(a.r ?? 0, b.r ?? 0, k)}), AJ = (a: PoseS["jD"], b: PoseS["jD"], k: number) => ({av: mel(a.av, b.av, k), ec: mel(a.ec, b.ec, k), g: mel(a.g, b.g, k)});
export const fondre = (a: PoseS, b: PoseS, k: number): PoseS => ({bD: AB(a.bD, b.bD, k), bG: AB(a.bG, b.bG, k), jD: AJ(a.jD, b.jD, k), jG: AJ(a.jG, b.jG, k), penche: mel(a.penche ?? 0, b.penche ?? 0, k), tourne: mel(a.tourne ?? 0, b.tourne ?? 0, k), cou: m3((a.cou ?? [0, 0, 0]) as P3, (b.cou ?? [0, 0, 0]) as P3, k), saut: mel(a.saut ?? 0, b.saut ?? 0, k)});
export type Cle = [t: number, pose: PoseS, mode?: "doux" | "sec" | "ressort"];
/** Enchaîne des poses clés : à `t` la pose est atteinte. « sec » : part tard et claque ; « ressort » : dépasse et se tasse. La tête suit le corps avec un léger retard. */
export const suite = (T: number, K: Cle[]): PoseS => {
	const a = (x: number) => {let i = 0; while (K[i + 1] && x >= K[i + 1][0]) i++; const n = K[i + 1]; if (!n) return K[i][1]; const [t0, A] = K[i], [t1, B, m] = n; const u = (x - t0) / (t1 - t0); return fondre(A, B, m === "sec" ? Math.pow(cl(u), 3.2) : m === "ressort" ? ressort(0, 1, u) : rampe(0, 1, u));};
	const P = a(T), Q = a(T - 0.05); return {...P, cou: Q.cou};
};
/** Couche vivante : respiration, balancement, tête. k 1 calme, 1,6 à 2,5 énervé. */
export const vif = (P: PoseS, t: number, k = 1, g = 0): PoseS => {const a = Math.sin((t + g * 1.3) * 2.6), b = Math.sin((t + g) * 1.9 + 1), c = P.cou ?? [0, 0, 0]; return {...P, penche: (P.penche ?? 0) + 1.6 * k * a, bD: {...P.bD, ec: P.bD.ec + 2.4 * k * b, c: P.bD.c + 4 * k * a}, bG: {...P.bG, ec: P.bG.ec + 2.4 * k * a, c: P.bG.c + 4 * k * b}, cou: [c[0] + 2 * k * b, c[1] + 3 * k * a, c[2] + 2.4 * k * b]};};
const p = (bD: number[], bG: number[], jD: number[], jG: number[], penche = 0, tourne = 0, cou: P3 = [0, 0, 0], saut = 0): PoseS => ({bD: {av: bD[0], ec: bD[1], c: bD[2], r: bD[3] ?? 0}, bG: {av: bG[0], ec: bG[1], c: bG[2], r: bG[3] ?? 0}, jD: {av: jD[0], ec: jD[1], g: jD[2]}, jG: {av: jG[0], ec: jG[1], g: jG[2]}, penche, tourne, cou, saut});
export const POSE = {
	debout: p([4, 8, 14], [-3, 8, 20], [2, 4, 2], [-3, 4, 2]),
	fier: p([-14, 34, 78, 70], [4, 8, 14], [2, 9, 2], [-4, 9, 2], -5, 6, [-4, 4, 5]),
	/** garde de combat, appuis larges */ garde: p([46, 16, 82, 14], [70, 14, 70, 18], [30, 10, 42], [-26, 11, 26], 12, 18, [-8, -12, 0]),
	/** surf : genoux pliés, bras ouverts, de profil sur la glisse */ surf: p([36, 62, 18], [-34, 58, 22], [44, 13, 66], [-18, 15, 48], 20, 26, [-16, -18, 4]),
	/** surf très bas, une main au sol */ rase: p([52, 40, 8], [-58, 46, 14], [70, 16, 100], [-30, 24, 62], 40, 34, [-34, -20, 6]),
	/** appel du saut */ tasse: p([-48, 24, 24], [-52, 24, 28], [64, 8, 104], [38, 8, 96], 34, 0, [-24, 0, 0]),
	/** saut, corps groupé */ saute: p([-20, 60, 40], [70, 54, 40], [82, 8, 104], [20, 6, 70], 10, -12, [-6, 8, 0], 1.2),
	/** coup de talon latéral, jambe droite tendue à hauteur de tête */ talon: p([-46, 50, 40], [48, 34, 76, 20], [96, 10, 2], [-8, 6, 20], -24, -16, [14, 10, 0]),
	/** armé du talon : genou haut */ arme: p([30, 40, 66], [-30, 44, 50], [104, 14, 118], [-4, 6, 26], -8, 24, [-2, -14, 0]),
	/** frappe finale : talon tendu vers le bas, en l'air */ foudre: p([-70, 62, 14], [-40, 70, 26], [66, 4, 0], [58, 10, 118], -14, 8, [22, 0, 0], 0),
	/** course lancée (pied gauche devant) */ course: p([40, 12, 80, 12], [-50, 14, 72, 6], [-34, 3, 52], [48, 4, 50], 18, 8, [-12, -5, 0]),
	/** reçoit un coup, projeté en arrière */ recu: p([64, 44, 22], [72, 48, 26], [46, 10, 34], [30, 14, 46], -30, 6, [22, 0, 8], 0.4),
	/** un genou à terre, une main au sol */ genou: p([62, 14, 8], [18, 16, 60, 10], [82, 8, 88], [-6, 8, 96], 30, 8, [-26, 0, 0]),
	/** à genoux, vidé */ vide: p([8, 10, 12], [6, 10, 14], [6, 9, 98], [4, 9, 98], 14, 0, [26, 0, 6]),
	/** effondré assis, tête basse */ hante: p([22, 14, 24], [16, 14, 30], [10, 9, 96], [6, 9, 96], 24, -4, [34, 4, 10]),
	/** pointe du bras droit */ pointe: p([88, 10, 2], [-10, 22, 70, 60], [12, 8, 8], [-14, 8, 6], 5, 12, [-4, -8, 0]),
	/** ordre : bras droit lancé vers l'avant paume ouverte */ ordre: p([78, 34, 6], [-8, 14, 30], [10, 9, 6], [-12, 9, 6], 7, 14, [-6, -6, 0]),
	/** paume levée qui arrête (marié-Kuroma) */ barre: p([92, 6, 0], [-20, 34, 40], [20, 14, 26], [-22, 16, 20], 8, 20, [-4, -14, 0]),
	/** monstre voûté, bras pendants */ voute: p([26, 22, 26], [16, 26, 34], [14, 11, 26], [-10, 12, 22], 24, 6, [-14, 0, 8]),
	/** monstre qui charge bras tendus */ griffe: p([104, 20, 18], [88, 24, 26], [-30, 6, 50], [44, 6, 44], 22, 0, [-18, 0, 0]),
	/** monstre qui hurle, bras ouverts */ hurle: p([30, 74, 44], [24, 78, 48], [16, 16, 20], [-10, 17, 16], -14, 0, [-26, 0, 0]),
	/** étreinte (au cou de quelqu'un d'aussi grand) */ serre: p([80, 12, 42, 52], [70, 14, 50, 58], [4, 5, 6], [-8, 5, 4], 12, 0, [4, 14, 10]),
	/** serre quelqu'un à genoux */ serreBas: p([66, 14, 50, 50], [58, 14, 56, 54], [10, 8, 98], [6, 8, 98], 20, 0, [10, 12, 12]),
	/** bras ouverts, tendre (« Maman ») */ ouvre: p([52, 46, 16], [52, 46, 16], [4, 4, 4], [-4, 4, 3], 4, 0, [4, 0, 4]),
	/** mains sur la bouche */ choque: p([84, -8, 112, 14], [82, -8, 114, 14], [2, 4, 6], [-3, 4, 4], -6, 0, [6, 0, 4]),
	/** recule, mains devant */ recule: p([58, 26, 62, 6], [50, 28, 66, 6], [-20, 5, 14], [24, 5, 10], -12, 6, [6, 4, 4]),
	/** tisse : bras écartés, doigts tendus */ tisse: p([70, 62, 14], [66, 64, 16], [26, 12, 34], [-24, 13, 22], 8, 0, [-6, 0, 0]),
	/** tire les fils vers soi */ tire: p([-20, 44, 104, 10], [-16, 46, 108, 10], [38, 12, 50], [-30, 13, 26], -12, 0, [6, 0, 0]),
	/** doigt sur une épaule (Goro) */ doigt: p([84, 4, 6], [-14, 26, 82, 74], [4, 8, 4], [-3, 8, 3], 2, 8, [2, -8, 5]),
	/** assis sur un banc */ assis: p([32, 8, 42, 14], [30, 8, 46, 14], [86, 5, 88], [86, 5, 88], 2, 0, [0, 0, 0]),
	/** allongé sur le dos : à poser dans <Tourne x={-90}> */ couche: p([10, 40, 14], [-4, 32, 20], [4, 9, 6], [10, 11, 14], 0, 0, [-8, 20, 0]),
};
/** Cycle de course (pas par seconde `v`). `k` amplitude. */
export const courir = (T: number, v = 2.6, k = 1, bras = 1): PoseS => {const a = T * v * Math.PI, s = Math.sin(a), c = Math.cos(a), g = (x: number, dx: number) => 26 + 46 * Math.max(0, dx) + 10 * Math.abs(x); return p([-46 * s * k * bras, 12, 78, 10], [46 * s * k * bras, 12, 78, 10], [44 * s * k, 4, g(s, c) * k], [-44 * s * k, 4, g(-s, -c) * k], 15 * k, 9 * s * k, [-11 * k, -6 * s * k, 0], 0.16 * k * Math.abs(c));};
/** Marche. */
export const marcher = (T: number, v = 1.7, k = 1): PoseS => {const a = T * v * Math.PI, s = Math.sin(a), c = Math.cos(a); return p([-24 * s * k, 7, 20], [24 * s * k, 7, 20], [24 * s * k, 4, 6 + 26 * Math.max(0, c) * k], [-24 * s * k, 4, 6 + 26 * Math.max(0, -c) * k], 3, 5 * s * k, [-2, -3 * s, 1.5 * c]);};
/** Fait tourner un acteur autour de son centre (pirouette, salto, chute) : `h` = hauteur du centre, angles en degrés. */
export const Tourne: React.FC<{pos: P3; x?: number; y?: number; z?: number; h?: number; children: React.ReactNode}> = ({pos, x = 0, y = 0, z = 0, h = 0.8, children}) => {const d = Math.PI / 180; return <group position={[pos[0], pos[1] + h, pos[2]]} rotation={[x * d, y * d, z * d]} ><group position={[0, -h, 0]}>{children}</group></group>;};
/** Saut balistique : hauteur au temps T entre t0 et t1, sommet h. */
export const arc = (T: number, t0: number, t1: number, h: number) => {const u = cl((T - t0) / (t1 - t0)); return 4 * h * u * (1 - u);};
/** Courbe passant par des points datés [t, x, y, z] : vitesse continue (Catmull-Rom). */
export const chemin = (K: [number, number, number, number][]) => (T: number): P3 => {let i = 0; while (i < K.length - 2 && T >= K[i + 1][0]) i++; const A = K[Math.max(0, i - 1)], B = K[i], C = K[Math.min(K.length - 1, i + 1)], D = K[Math.min(K.length - 1, i + 2)], u = cl((T - B[0]) / Math.max(1e-6, C[0] - B[0])); const f = (n: number) => {const h = C[0] - B[0], m0 = (C[n] - A[n]) / Math.max(1e-6, C[0] - A[0]) * h, m1 = (D[n] - B[n]) / Math.max(1e-6, D[0] - B[0]) * h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * B[n] + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * C[n] + (u3 - u2) * m1;}; return [f(1), f(2), f(3)];};
/** Cap (degrés, pour `lacet`) de la vitesse d'un chemin. */
export const cap = (c: (T: number) => P3, T: number) => {const a = c(T - 0.03), b = c(T + 0.03); return Math.atan2(b[0] - a[0], b[2] - a[2]) * 180 / Math.PI;};
