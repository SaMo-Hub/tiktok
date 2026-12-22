// Plan 27B (test d'animation, puis plan du film) : Nino se retourne, court et saute dans les bras de Timo, qui le soulève et le fait
// tourner ; orbite. Dehors, la porte calée derrière eux. Exporté à part : le lot B peut l'importer ou le reprendre.
// Fin du plan (91,24), pour le raccord de 28A : Timo en `T27` = (1,4 ; 0 ; 78,5), Nino dans ses bras à 1,15 devant lui, axe
// Timo → Nino à l'azimut `AXE_FIN`° ; caméra à l'azimut `CAM_FIN`° (0 = côté +z), distance 13,5, hauteur 5,2, visée (1,4 ; 3,9 ; 78,5). Nino est porté sur le côté (axe + 58°).
import React from "react";
import {DPD, ECL_DPD, PrairieDP} from "./LieuxDixPasDehors";
import {OUVERT_CALE} from "./ObjetsDixPas";
import {NINO, TIMO} from "./TroupeDixPas";
import {Angles4, Pj, PlanDP, REPOS, V3, allure, cl, k01, lis, mel, mel3, mix, orbite, rad, rebondSq, res, vise, S, C, VIF} from "./DixPasBase";

const T27: V3 = [DPD.timo[0], 0, DPD.timo[2]], N0: V3 = [DPD.onze[0], 0, DPD.onze[2]];
const AXE0 = vise(T27, N0), TOUR = 220, AXE_FIN = AXE0 + TOUR + 58;
const T_COURSE = 89.68, T_SAUT = 90.12, T_PRISE = 90.42, FIN = 91.24;
/** distance horizontale et hauteur des pieds de Nino porté ; `COTE` : il est porté sur le côté, le visage de Timo reste libre */
const COTE = 58;
const D_PORTE = 1.2, H_PORTE = 1.7;
const tourDe = (t: number) => {const u = cl((t - T_PRISE + 0.04) / (FIN - T_PRISE + 0.12)); return TOUR * (u < 0.15 ? u * u / 0.3 : (u - 0.075) / 0.925);};
const autour = (axe: number, d: number, y: number): V3 => [T27[0] + S(rad(axe)) * d, y, T27[2] + C(rad(axe)) * d];

const OUVRE: Angles4 = {brasD: [72, 46, 24, 0, -10], brasG: [72, 46, 24, 0, -10], taille: [8, 0, 0], jambeD: [-14, 24, 0, 10], jambeG: [14, 10, 0, 10], cou: [-2, 0, 0]};
/** Timo porte : bras tendus vers les hanches de Nino, buste en arrière pour faire contrepoids */
const PORTE_T: Angles4 = {brasD: [58, -2, 36, 0, -10], brasG: [80, -6, 30, 0, -10], taille: [-8, 0, 0], racine: [0, -4, 0], jambeD: [-8, 10, 0, 14], jambeG: [8, 10, 0, 14], cou: [-4, -34, 0]};
const BOND: Angles4 = {brasD: [116, 30, 16, 0, 0], brasG: [116, 30, 16, 0, 0], jambeD: [20, 62, 0, 6], jambeG: [-12, 76, 0, 6], taille: [6, 0, 0], cou: [-14, 0, 0]};
/** porté : mains sur les épaules de Timo, jambes repliées vers l'arrière */
const PERCHE: Angles4 = {brasD: [40, 34, 22, 0, 0], brasG: [40, 34, 22, 0, 0], jambeD: [8, 66, 0, 10], jambeG: [22, 84, 0, 10], taille: [-4, 0, 0], cou: [4, 18, 4]};

const Jeu: React.FC<{t: number}> = ({t}) => {
	const s = tourDe(t), axe = AXE0 + s;
	// ---- Nino : sursaut, volte-face, course sautillante, saut, porté
	const volte = res(t, 89.5, 2.6, 0.42), kc = k01(t, T_COURSE, T_SAUT), ks = k01(t, T_SAUT, T_PRISE);
	const depart = mel3(N0, autour(AXE0, 3.1, 0), kc * kc * 0.45 + kc * 0.55);
	const al = allure(t - T_COURSE, true, cl(kc * 5) * (1 - cl(ks * 4)), 0.1);
	let p: V3 = [depart[0], al.y, depart[2]], a: Angles4 = mix({...REPOS, cou: [-6, 0, 0]}, al.a, cl(kc * 4)), lacet = mel(180, 180 + (((vise(N0, T27) - 180 + 540) % 360) - 180), volte), sq = al.sq + rebondSq(t, 89.5, 0.11, 3.5, 7);
	if (t >= T_SAUT - 0.1) sq += -0.16 * S(Math.PI * k01(t, T_SAUT - 0.1, T_SAUT + 0.04));
	if (t >= T_SAUT) {
		const h = mel(0, H_PORTE, lis(ks)) + 0.75 * S(Math.PI * ks);
		p = mel3(autour(AXE0, 3.1, 0), autour(AXE0, D_PORTE, 0), ks); p[1] = h; a = mix(al.a, BOND, res(t, T_SAUT, 3.4, 0.45)); sq += 0.1 * S(Math.PI * ks);
	}
	if (t >= T_PRISE) {
		const r = t - T_PRISE, saut = H_PORTE + 0.3 * Math.exp(-r * 5) * S(r * 17) + 0.14 * lis(k01(t, T_PRISE, FIN));
		p = autour(axe + COTE * lis(k01(t, T_PRISE - 0.02, T_PRISE + 0.3)), D_PORTE, saut); a = mix(BOND, PERCHE, res(t, T_PRISE, 3, 0.4));
		// le bras côté caméra passe bas (autour du dos) : il ne barre pas le visage de Timo
		a = mix(a, {...a, brasG: [16, 40, 40, 0, 0]}, lis(k01(t, T_PRISE, T_PRISE + 0.3))); lacet = axe + 180 + COTE * lis(k01(t, T_PRISE - 0.02, T_PRISE + 0.3)); sq = 1 + rebondSq(t, T_PRISE, -0.12, 3.5, 6);
		a = mix(a, {...a, jambeD: [26 + 10 * S(t * 9), 46, 0, 12], jambeG: [34 - 10 * S(t * 9), 60, 0, 12]}, lis(k01(t, T_PRISE + 0.2, T_PRISE + 0.45)));
	}
	// ---- Timo : ouvre les bras, encaisse (tassement), soulève, tourne
	const ouvre = res(t, 89.72, 2.6, 0.38), prend = res(t, T_PRISE - 0.12, 3.2, 0.4);
	const aT = mix(mix({...REPOS, brasD: [8, 10, 20]}, OUVRE, ouvre), PORTE_T, prend);
	// il tourne en pas chassés : une jambe puis l'autre se lève, tout le corps rebondit
	const tourne = lis(k01(t, T_PRISE + 0.12, T_PRISE + 0.3)), pas = S((t - T_PRISE) * 15);
	const aTm = mix(aT, {...aT, jambeD: [-8 - 24 * Math.max(0, pas), 10 + 40 * Math.max(0, pas), 0, 14], jambeG: [8 - 24 * Math.max(0, -pas), 10 + 40 * Math.max(0, -pas), 0, 14]}, tourne);
	const sqT = 1 + rebondSq(t, T_PRISE, -0.14, 3.2, 5.5) + 0.05 * res(t, 89.72, 3, 0.35) * (1 - prend) + 0.05 * tourne * (Math.abs(pas) - 0.6);
	return (<>
		<Pj nom="timo" tn={TIMO} t={t} p={T27} lacet={axe} a={aTm} sq={sqT} expr={t < 89.9 ? "malice" : t < T_PRISE ? "sourire" : "emu"} qui="timo" vif={1.2} parties={["cou", "epaules"] as never} />
		<Pj nom="nino" tn={NINO} t={t} p={p} lacet={lacet} a={a} sq={sq} expr={t < 89.62 ? "choque" : t < T_PRISE ? "emu" : "sourire"} vif={1.2} parties={(t >= T_COURSE && t < T_PRISE ? ["cou"] : ["cou", "epaules", "taille"]) as never} />
	</>);
};
void VIF;

/** azimut de la caméra : de côté pendant la course, puis suit la moitié de la rotation */
// la caméra suit la rotation (le décor file), passe un peu derrière Timo au milieu puis finit de côté : les deux profils
const camAz = (t: number) => AXE0 - 44 + tourDe(t) - 34 * S((Math.PI * tourDe(t)) / TOUR);
export const CAM_FIN = camAz(FIN);
const centre = (t: number): V3 => mel3([(T27[0] + N0[0]) / 2, 2.6, (T27[2] + N0[2]) / 2], [T27[0], 3.9, T27[2]], lis(k01(t, 89.6, 90.45)));
const clesCam = Array.from({length: 17}, (_, i) => {
	const t = mel(89.5, FIN, i / 16), c = centre(t), az = rad(camAz(t)), k = lis(k01(t, 89.6, 90.5));
	const r = mel(15, 13.4, k) - 0.8 * lis(k01(t, 90.5, FIN)), h = mel(1.4, 1.0, k);
	return {t, de: [c[0] + S(az) * r, c[1] + h, c[2] + C(az) * r] as V3, vers: c, fov: 38, e: "lin" as const};
});
void orbite;

export const PLAN_27B: PlanDP[] = [{
	id: "27B", debut: 89.5, fin: FIN, flouFond: 4, ecl: {...ECL_DPD.village(180), forcePerso: 1.7}, cles: clesCam, sujet: () => [T27[0], 3.9, T27[2]], rayon: 3.5,
	Decor: PrairieDP, dp: () => ({moment: "apres", porte: OUVERT_CALE, porteProps: {ballon: true}}), Scene: Jeu, st: 1400,
	secousses: [{t: T_PRISE, amp: 0.09, dur: 0.4}],
}];
