// « Dix pas » (a55), lot B, S5 « Onze » (1) : plans 24A → 26B (77,03 → 88,45 s). Il rouvre les yeux, se retourne : la ville a disparu ;
// la porte seule dans la prairie (l'image de la vidéo).
import React from "react";
import {AbsoluteFill} from "remotion";
import {DPD, ECL_DPD, PrairieDP} from "./LieuxDixPasDehors";
import {OUVERT_CALE} from "./ObjetsDixPas";
import {NINO} from "./TroupeDixPas";
import {propsPorte} from "./DixPasB0";
import {Acteur, Angles4, Cle, PlanDP, Pj, REPOS, V3, k01, lis, mel, mel3, mix, rad, rebondSq, res, S, C} from "./DixPasBase";

const N: V3 = [DPD.onze[0], 0, DPD.onze[2]];
const Jeu24A: React.FC<{t: number}> = ({t}) => (
	<Pj nom="nino" tn={NINO} t={t} p={N} lacet={0} a={{...REPOS, cou: [mel(9, -3, res(t, 77.08, 2.6, 0.45)), 0, mel(5, 0, res(t, 77.08, 2.6, 0.45))]}}
		sq={1 + rebondSq(t, 77.22, 0.05, 3, 6)} expr={t < 77.18 ? "fermes" : "surpris"} parties={["cou"]} vif={1.5} />
);
/** le noir se lève avec les paupières : deux volets qui s'ouvrent depuis la ligne des yeux */
const Paupieres: React.FC<{t: number}> = ({t}) => {
	const k = lis(k01(t, 77.06, 77.5)); if (k >= 1) return null;
	const bande = (haut: boolean): React.CSSProperties => ({position: "absolute", left: "-10%", width: "120%", height: "70%", background: "#000", filter: "blur(28px)",
		...(haut ? {bottom: `${54 + 66 * k}%`} : {top: `${46 + 66 * k}%`})});
	return <AbsoluteFill style={{overflow: "hidden", opacity: k < 0.85 ? 1 : (1 - k) / 0.15}}><div style={bande(true)} /><div style={bande(false)} /></AbsoluteFill>;
};

const Jeu24B: React.FC<{t: number}> = ({t}) => {
	// tête baissée, mains ouvertes devant le ventre, paumes vers lui (puis il les retourne)
	const k = res(t, 77.9, 2.6, 0.4), tourne = res(t, 78.3, 2.8, 0.42);
	const mains: Angles4 = {brasD: [14, -4, 76, 26, 0], brasG: [14, -4, 76, 26, 0], cou: [13, 0, 0], taille: [4, 0, 0]};
	const a = mix(mix({...REPOS, cou: [4, 0, 0]}, mains, k), {...mains, brasD: [20, 0, 86, 38, 12], brasG: [20, 0, 86, 38, 12], cou: [11, 7, 6]}, tourne);
	return <Pj nom="nino" tn={NINO} t={t} p={N} lacet={0} a={a} sq={1 + rebondSq(t, 78.0, -0.07, 3, 6) + rebondSq(t, 78.34, 0.04, 3, 6)} expr={t < 78.3 ? "surpris" : "emu"} parties={["cou", "taille"]} vif={1.5} />;
};

// ---------------------------------------------------------------- 25A : il se retourne, la ville a disparu ; il cherche autour de lui
/** il se retourne et accompagne la caméra : toujours de trois quarts face */
const lacet25 = (t: number) => cam25Az(t) + mel(-42, 37, lis(k01(t, 79.5, 81.0))) + 5 * S(t * 2.4);
const nino25 = (t: number): Acteur => {
	const saut = S(Math.PI * k01(t, 79.55, 80.4)) + 0.7 * S(Math.PI * k01(t, 82.02, 82.65)), choc = res(t, 80.85, 3, 0.35), tourne = res(t, 82.1, 2.6, 0.4);
	const a: Angles4 = mix(mix({...REPOS, cou: [0, 0, 0]}, {brasD: [14, 30, 30], brasG: [14, 30, 30], cou: [-8, 0, 0], taille: [-4, 0, 0], jambeD: [-6, 8, 0, 8], jambeG: [6, 8, 0, 8]}, choc),
		{brasD: [16, 14, 30], brasG: [4, 14, 20], cou: [-12, -14, 6], taille: [-2, -6, 0], jambeD: [-10, 10, 0, 10], jambeG: [10, 10, 0, 8]}, tourne);
	const marche = saut * S(t * 16);
	return {nom: "nino", tn: NINO, t, p: [0, 0.22 * Math.min(1, saut) * Math.abs(S(t * 16)), N[2]], lacet: lacet25(t), a: {...a, jambeD: [(Array.isArray(a.jambeD) ? a.jambeD[0] : 0) - 24 * marche, 14 * saut, 0, 6], jambeG: [(Array.isArray(a.jambeG) ? a.jambeG[0] : 0) + 24 * marche, 14 * saut, 0, 6]},
		sq: 1 + rebondSq(t, 79.0, 0.09, 2.8, 5) + rebondSq(t, 80.9, -0.1, 3, 5) + rebondSq(t, 82.6, -0.07, 3, 5), expr: t < 79.8 ? "emu" : t < 80.85 ? "surpris" : "choque", parties: ["cou", "taille", "epaules"] as never, vif: 1.5};
};
const Jeu25: React.FC<{t: number}> = ({t}) => <Pj {...nino25(t)} />;
/** clés : [t, azimut (°, 0 = côté +z), rayon, hauteur, visée, fov] : derrière son dos, autour de lui, puis en contre-plongée basse */
const K25: [number, number, number, number, V3, number][] = [
	[78.67, 208, 9.5, 3.6, [0, 2.7, N[2]], 36], [79.5, 168, 9.6, 3.5, [0, 2.8, N[2]], 36], [80.4, 108, 10.4, 3.9, [0, 3.0, N[2] - 1], 40],
	[81.3, 66, 12.5, 4.2, [-0.3, 3.3, N[2] - 1.5], 44], [82.2, 56, 10.8, 2.3, [-0.7, 3.7, N[2] - 1.8], 46], [83.79, 66, 9.4, 1.25, [-0.5, 3.6, N[2] - 1], 46]];
function cam25Az(t: number): number {
	let i = 0; while (i < K25.length - 2 && t >= K25[i + 1][0]) i++;
	const a = K25[i], b = K25[i + 1]; return mel(a[1], b[1], k01(t, a[0], b[0]));
}
const cam25 = (t: number): Cle => {
	let i = 0; while (i < K25.length - 2 && t >= K25[i + 1][0]) i++;
	const a = K25[i], b = K25[i + 1], u = k01(t, a[0], b[0]), az = rad(mel(a[1], b[1], u)), r = mel(a[2], b[2], u), h = mel(a[3], b[3], u);
	// à partir du demi-tour : 18 % plus près, et Nino vers 35 % de la largeur
	const pres = lis(k01(t, 79.6, 80.5)), rr = r * mel(1, 0.82, pres), de: V3 = [S(az) * rr, h, N[2] + C(az) * rr];
	const v = mel3(a[4], b[4], u), dx = -de[0], dz = N[2] - de[2], d = Math.hypot(dx, dz), dec = rr * 0.03;
	const vers = mel3(v, [-dz / d * dec, v[1], N[2] + dx / d * dec], pres);
	return {t, de, vers, fov: mel(a[5], b[5], u), e: "lin" as const};
};
const cles25: Cle[] = Array.from({length: 33}, (_, i) => cam25(mel(78.67, 83.79, i / 32)));
// ---------------------------------------------------------------- 26A / 26B : la porte seule
const N26: V3 = [-1.55, 0, 61];
const Jeu26A: React.FC<{t: number}> = ({t}) => {
	const pas = 1 - k01(t, 85.4, 86.0), z = mel(62.0, 59.8, lis(k01(t, 83.79, 86.0))), ph = t * Math.PI * 2 * 0.9, arret = res(t, 85.6, 2.6, 0.4);
	const a: Angles4 = {brasD: [-18 * S(ph) * pas + 4, 8, 14], brasG: [18 * S(ph) * pas + 4, 8, 14 + 20 * arret * (1 - pas)], jambeD: [26 * S(ph) * pas, 14 * pas], jambeG: [-26 * S(ph) * pas, 14 * pas], cou: [-12 + 4 * S(t * 2), 6 * S(t * 1.3), 7 * S(t * 1.6)], taille: [3 * pas - 4 * arret * (1 - pas), 0, 0]};
	return <Pj nom="nino" tn={NINO} t={t} p={[N26[0], 0.16 * Math.abs(S(ph)) * pas, z]} lacet={172} a={a} sq={1 + 0.04 * (Math.abs(S(ph)) - 0.5) * pas + rebondSq(t, 85.75, -0.07, 3, 6)} expr="surpris" parties={["cou", "taille", "epaules"]} />;
};
const dp26 = (t: number) => ({moment: "apres", porte: OUVERT_CALE, porteProps: propsPorte(t), village: false, pierre: false, lune: [-110, 150, -430] as V3});

export const PLANS_B2: PlanDP[] = [
	{
		id: "24A", debut: 77.03, fin: 77.9, flouFond: 5, ecl: ECL_DPD.apres(30), Decor: PrairieDP, dp: () => ({village: false, pierre: false}), Scene: Jeu24A, Dessus: Paupieres,
		sujet: () => [0, 3.3, N[2]], rayon: 2, st: 1450,
		cles: [{t: 77.03, de: [-0.15, 3.3, N[2] + 3.4], vers: [0, 3.15, N[2]], fov: 27}, {t: 77.9, de: [0.1, 3.3, N[2] + 3.9], vers: [0, 3.17, N[2]], fov: 29}],
	},
	{
		id: "24B", debut: 77.9, fin: 78.67, flouFond: 4, ecl: ECL_DPD.apres(30), Decor: PrairieDP, dp: () => ({village: false, pierre: false}), Scene: Jeu24B,
		sujet: () => [0, 2.4, N[2]], rayon: 2.5, st: 1420,
		cles: [{t: 77.9, de: [3.6, 3.7, N[2] + 8.8], vers: [0, 2.3, N[2] + 0.2], fov: 33}, {t: 78.67, de: [2.9, 3.8, N[2] + 8.0], vers: [0, 2.35, N[2] + 0.2], fov: 32}],
	},
	{
		id: "25A", debut: 78.67, fin: 83.79, flouFond: 0, ecl: {...ECL_DPD.porte(30), forcePerso: 1.6}, Decor: PrairieDP, Scene: Jeu25,
		dp: (t) => ({...dp26(t), lune: [-235, 135, -345] as V3}), sujet: () => [0, 2.6, N[2]], rayon: 3, st: 1430, cles: cles25,
	},
	{
		id: "26A", debut: 83.79, fin: 86.4, flouFond: 0, ecl: ECL_DPD.porte(25), Decor: PrairieDP, dp: dp26, Scene: Jeu26A,
		sujet: () => [0, 4, 52], rayon: 6, st: 1440,
		cles: [{t: 83.79, de: [0.2, 4.8, 80], vers: [-0.5, 5.7, 47.5], fov: 41}, {t: 86.4, de: [-0.1, 4.6, 74.5], vers: [-0.7, 5.7, 47.5], fov: 41, e: "lin"}],
	},
	{
		id: "26B", debut: 86.4, fin: 88.45, flouFond: 0, ecl: ECL_DPD.porte(25), Decor: PrairieDP, dp: (t) => ({...dp26(t), herbe: false}), 
		sujet: () => [0, 1.5, 46], rayon: 3, st: 1400,
		cles: [{t: 86.4, de: [-0.9, 2.3, 55.8], vers: [0, 1.3, 45.6], fov: 38}, {t: 88.45, de: [1.0, 1.9, 53.6], vers: [0, 1.2, 45.4], fov: 37, e: "lin"}],
	},
];
