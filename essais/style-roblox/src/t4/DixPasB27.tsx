// « Dix pas » (a55), plan 27B refait (22/12/2026, relecture : l'étreinte portée se traversait). Nino se retourne, court et ARRIVE AU SOL ;
// Timo s'accroupit dans l'herbe, les deux se tiennent côte à côte, de trois quarts face, têtes à la même hauteur, le bras de Timo autour des
// épaules de Nino PAR DERRIÈRE. Aucun corps n'entre dans l'autre. Exporte aussi l'état de fin pour le raccord de 28A.
import React from "react";
import {DPD, ECL_DPD, PrairieDP} from "./LieuxDixPasDehors";
import {OUVERT_CALE} from "./ObjetsDixPas";
import {NINO, TIMO} from "./TroupeDixPas";
import {propsPorte} from "./DixPasB0";
import {Angles4, Cle, PlanDP, Pj, REPOS, V3, allure, cl, k01, lis, mel, mel3, mix, rad, rebondSq, res, vise, S, C} from "./DixPasBase";

export const T27: V3 = [DPD.timo[0], 0, DPD.timo[2]];
const N0: V3 = [DPD.onze[0], 0, DPD.onze[2]];
const T_COURSE = 89.68, T_ARR = 90.3, FIN = 91.24;
/** fin du plan : places et poses, reprises par 28A */
export const TIMO_FIN: V3 = [T27[0], -0.75, T27[2]];
export const NINO_FIN: V3 = [T27[0] - 2.0, 0, T27[2] - 0.8];
const P_ARR: V3 = [NINO_FIN[0] - 0.25, 0, NINO_FIN[2] - 0.9];
/** accroupi : un genou dans l'herbe */
const ACCROUPI = {jambeD: [-74, 74, 0, 10] as [number, number, number, number], jambeG: [6, 70, 0, 12] as [number, number, number, number]};
/** bras de Timo (côté Nino) : ouvert puis passé derrière les épaules ; l'autre posé */
export const TIMO_TIENT: Angles4 = {brasD: [14, 16, 28], brasG: [-24, 66, 22], cou: [2, -10, -9], taille: [3, 0, -4], ...ACCROUPI};
export const NINO_TIENT: Angles4 = {brasD: [4, 3, 8], brasG: [34, 16, 56], cou: [-4, 12, 10], taille: [0, 0, 5]};

const nino = (t: number) => {
	const volte = res(t, 89.5, 2.6, 0.42), kc = k01(t, T_COURSE, T_ARR), piv = res(t, T_ARR - 0.32, 3.6, 0.62), rec = lis(k01(t, T_ARR + 0.12, T_ARR + 0.45));
	const al = allure(t - T_COURSE, true, cl(kc * 5) * (1 - lis(k01(t, T_ARR - 0.12, T_ARR + 0.04))), 0.1);
	const p = mel3(mel3(N0, P_ARR, kc * kc * 0.4 + kc * 0.6), NINO_FIN, rec);
	const versT = 180 + (((vise(N0, P_ARR) - 180 + 540) % 360) - 180);
	const lacet = mel(mel(180, versT, volte), 180, piv);
	const a = mix(mix({...REPOS, cou: [-6, 0, 0]}, al.a, cl(kc * 4) * (1 - rec)), NINO_TIENT, res(t, 90.62, 2.6, 0.5));
	const sq = al.sq + rebondSq(t, 89.5, 0.11, 3.5, 7) + rebondSq(t, T_ARR, -0.14, 3.2, 6) + rebondSq(t, 90.78, -0.05, 3, 6);
	return {p: [p[0], al.y * (1 - rec), p[2]] as V3, lacet, a, sq};
};
const Jeu: React.FC<{t: number}> = ({t}) => {
	const n = nino(t), baisse = res(t, 89.95, 2.4, 0.55), bras = res(t, 90.55, 2.6, 0.5), ouvre = res(t, 89.72, 2.6, 0.38);
	const debout: Angles4 = {...REPOS, brasD: [30, 40, 24], brasG: [30, 40, 24]};
	const aT = mix(mix(mix(REPOS, debout, ouvre), {...debout, ...ACCROUPI, brasG: [-10, 74, 14], cou: [8, -6, -4]}, baisse), TIMO_TIENT, bras);
	const sqT = 1 + rebondSq(t, 90.2, -0.08, 3, 6) + rebondSq(t, 90.75, -0.05, 3.2, 6) + 0.012 * S(t * 7);
	return (<>
		<Pj nom="timo" tn={TIMO} t={t} p={[TIMO_FIN[0], TIMO_FIN[1] * cl(baisse, 0, 1.03), TIMO_FIN[2]]} lacet={mel(184, 180, baisse)} a={aT} sq={sqT} expr={t < 89.9 ? "malice" : t < 90.6 ? "sourire" : "emu"} qui="timo" vif={1.5} parties={["cou"] as never} />
		<Pj nom="nino" tn={NINO} t={t} p={n.p} lacet={n.lacet} a={n.a} sq={n.sq} expr={t < 89.62 ? "choque" : t < 90.55 ? "emu" : "sourire"} vif={1.5} parties={["cou"] as never} />
	</>);
};

/** caméra : de côté pendant la course, puis elle arrive de face sur les deux visages */
export const CAM_FIN_AZ = 180, CAM_FIN_R = 12, CAM_FIN_H = 1.0;
export const CENTRE_FIN: V3 = [T27[0] - 0.95, 3.0, T27[2] - 0.4];
const clesCam: Cle[] = Array.from({length: 17}, (_, i) => {
	const t = mel(89.5, FIN, i / 16), k = lis(k01(t, 89.55, 90.6)), k2 = lis(k01(t, 89.9, 91.0));
	const c = mel3([(T27[0] + N0[0]) / 2, 2.6, (T27[2] + N0[2]) / 2], CENTRE_FIN, k);
	const az = rad(mel(128, CAM_FIN_AZ, k2)), r = mel(20, CAM_FIN_R + 0.8, k) - 0.5 * lis(k01(t, 90.6, FIN)), h = mel(1.6, CAM_FIN_H, k);
	return {t, de: [c[0] + S(az) * r, c[1] + h, c[2] + C(az) * r] as V3, vers: c, fov: mel(40, 36, k), e: "lin" as const};
});

export const PLAN_27B_NEUF: PlanDP = {
	id: "27B", debut: 89.5, fin: FIN, flouFond: 3, ecl: {...ECL_DPD.village(180), forcePerso: 1.7}, cles: clesCam, sujet: () => CENTRE_FIN, rayon: 3.5,
	Decor: PrairieDP, dp: (t) => ({moment: "apres", porte: OUVERT_CALE, porteProps: propsPorte(t), pierre: false}), Scene: Jeu, st: 1400,
};
