// « Dix pas » (a55), lot B, S5 « Onze » (2) : plans 27A → 30C (88,45 → 103,44 s). Timo, l'étreinte, le village, la vieille dame aux
// ballons, et côté ville le courrier qu'on brûle. 27B est CELUI de DixPasT27B.tsx (importé tel quel).
import React from "react";
import {DPD, ECL_DPD, PrairieDP, VillageDP} from "./LieuxDixPasDehors";
import {BallonDP, BallonsVol, OUVERT_CALE, VolBallon, rebondsBallon} from "./ObjetsDixPas";
import {DPV, ECL_DPV, VilleDP} from "./LieuxDixPasVille";
import {CHARBON_DP, GARDE_DP, NINO, TIMO, VIEILLE_DP, fouleDehors, MAIN_YEUX_DP} from "./TroupeDixPas";
import {boite} from "./Archi4";
import {matUni} from "./Mat4";
import {propsPorte} from "./DixPasB0";
import {PLAN_27B_NEUF, CAM_FIN_AZ, CAM_FIN_R, CAM_FIN_H, CENTRE_FIN, NINO_FIN, NINO_TIENT, T27, TIMO_FIN, TIMO_TIENT} from "./DixPasB27";
import {Acteur, Angles4, Cle, PlanDP, Pj, REPOS, V3, allure, cl, k01, lis, mel, mel3, mix, rad, rebondSq, res, vise, S, C} from "./DixPasBase";
import {grandeBouche, main, dansMots} from "./DixPasB0";

/** même lumière que 27B (personnages éclaircis) */
const ECL_ETR = {...ECL_DPD.village(180), forcePerso: 1.7};

// ---------------------------------------------------------------- 27A : « T'en as mis, du temps. »
const N27: V3 = [DPD.onze[0], 0, DPD.onze[2]];
/** le ballon bleu et le charbon que Timo tient en 27A, et qu'il lâche en 27B */
const BLEU = {s: 0.56, couleur: "#2f7ef0", etoile: false, dos: ""} as const;
const CHARBON_GROS = <group scale={2.2}>{CHARBON_DP}</group>;
// « T'en as mis, du temps » : bouche calée sur les mots (« rire » = grande ouverte), sourire en coin fermé entre eux
const TIMO_PARLE = grandeBouche(TIMO, 2.3, -30, {moqueur: {bouche: "rire"}});
const MOTS_27: [number, number][] = [[88.45, 88.63], [88.7, 88.84], [88.95, 89.08], [89.15, 89.28]];
const timo27 = (t: number): Acteur => {
	const dit = res(t, 88.45, 2.4, 0.38);
	return {nom: "timo", tn: TIMO_PARLE, t, p: T27, lacet: 190 - 6 * dit, parle: 0, expr: dansMots(t, MOTS_27) ? "moqueur" : "malice",
		a: {brasD: [mel(40, 70, dit), 62, mel(50, 56, dit), 10], brasG: [30, 24, 66, 10], cou: [-5, mel(-4, 6, dit), 10 * dit], taille: [-3 * dit, 0, 5 * dit]}, sq: 1 + rebondSq(t, 88.5, 0.06, 2.8, 5) + rebondSq(t, 88.95, -0.04, 3, 6),
		objetD: CHARBON_GROS, parties: ["cou", "epaules", "taille"] as never, vif: 1.5};
};
const posBleu = (t: number): V3 => {const m = main(timo27(t), 1, -0.1); return [m[0] - 0.15, m[1], m[2] - 0.45];};
const Jeu27A: React.FC<{t: number}> = ({t}) => {
	const k = res(t, 88.55, 3, 0.4);
	const nino: Acteur = {nom: "nino", tn: NINO, t, p: N27, lacet: 180 + 6 * k, a: {brasD: [8, 16 + 8 * k, 20 + 14 * k], brasG: [8, 16 + 8 * k, 20 + 14 * k], cou: [-4 * k, -10 * k, 0], taille: [-4 * k, 0, 0]},
		sq: 1 + rebondSq(t, 88.55, 0.08, 3, 6), expr: "choqueMuet", parties: ["cou"] as never, vif: 1.5};
	return (<><Pj {...nino} /><Pj {...timo27(t)} /><BallonDP p={posBleu(t)} {...BLEU} /></>);
};

// ---- 27B : la scène de DixPasT27B telle quelle, plus le ballon et le charbon qu'il lâche en ouvrant les bras
const Scene27B = PLAN_27B_NEUF.Scene as React.ComponentType<{t: number}>;
const T_OUVRE = 89.74;
const Jeu27Bplus: React.FC<{t: number}> = ({t}) => {
	const h = posBleu(89.5), c = main(timo27(89.5), -1), u = Math.max(0, t - T_OUVRE);
	const r = rebondsBallon(u, {h0: h[1], vy0: 0.5, v0: 3.0, R: 0.7 * BLEU.s});
	// il roule sur le côté, loin de la course de Nino
	const p: V3 = [h[0] - r.d * 0.9, r.y, h[2] - r.d * 0.35];
	const yc = Math.max(0.07, c[1] - 12 * u * u);
	return (<>
		<Scene27B t={t} />
		<BallonDP p={p} {...BLEU} rot={[r.ang * 0.35, 0, r.ang]} />
		<group position={[c[0] + 0.4 * Math.min(u, 0.6), yc, c[2] - 0.3 * Math.min(u, 0.6)]} rotation={[yc > 0.08 ? u * 9 : 0, 0.6, yc > 0.08 ? u * 5 : 0]}>{CHARBON_DP}</group>
	</>);
};

// ---------------------------------------------------------------- 28A : le village, les gens se lèvent et s'approchent
const DEV: [number, number][] = [[-2.6, 90], [1.9, 88.5], [4.6, 92], [-5.4, 94], [0.2, 95], [6.8, 97], [-3.6, 99], [3.0, 101], [-7.5, 103], [-0.8, 106], [5.2, 108], [-5, 111], [1.8, 113], [8.5, 106]];
const FIG = DEV.map((_, i) => fouleDehors(i < 5 ? 3 + i * 4 : i + 20));
const Gens: React.FC<{t: number}> = ({t}) => (<>
	{DEV.map(([x, z], i) => {
		const t0 = 91.3 + (i % 7) * 0.22, k = lis(k01(t, t0, t0 + 2.4)), leve = res(t, t0 - 0.2, 2.4, 0.42);
		const al = allure(t, false, k < 0.98 ? 1 : 0.0, i * 0.37);
		const z0 = z + 9, p: V3 = [x + 0.6 * S(i), al.y, mel(z0, z, k)];
		const salut: Angles4 = {brasD: i % 3 === 0 ? [118, 20, 44] : [6, 8, 14], brasG: [6, 8, 14], cou: [-4, 0, 5 * S(i)]};
		return <Pj key={i} nom={"v" + i} tn={FIG[i]} t={t + i} p={p} lacet={vise(p, [T27[0], 0, T27[2]])} a={mix(al.a, salut, lis(k01(t, t0 + 2.0, t0 + 2.6)))} sq={al.sq * (0.86 + 0.14 * Math.min(1.1, leve))}
			expr={i % 3 ? "sourire" : "emu"} vif={1.5} />;
	})}
</>);
const Jeu28: React.FC<{t: number}> = ({t}) => {
	// les bras se rabattent, Timo se relève, puis ils se tournent ensemble vers le village (+z)
	const lache = lis(k01(t, 91.28, 91.75)), leve = res(t, 91.45, 2.2, 0.55), tourne = res(t, 92.0, 1.3, 0.55);
	const aT = mix(TIMO_TIENT, {...REPOS, brasD: [8, 12, 18], brasG: [6, 8, 14], cou: [0, 10, 0]}, lache);
	const aN = mix(NINO_TIENT, {...REPOS, brasD: [5, 6, 12], brasG: [5, 6, 12], cou: [-6, -10, 0]}, lache);
	const jambes = {jambeD: mix(TIMO_TIENT, {jambeD: [0, 0, 0, 0]}, cl(leve)).jambeD, jambeG: mix(TIMO_TIENT, {jambeG: [0, 0, 0, 0]}, cl(leve)).jambeG};
	const nino: Acteur = {nom: "nino", tn: NINO, t, p: NINO_FIN, lacet: 180 - 172 * tourne, a: aN, sq: 1 + rebondSq(t, 92.05, -0.11, 3, 6), expr: "sourire", parties: ["cou"] as never, vif: 1.5};
	const timo: Acteur = {nom: "timo", tn: TIMO, t, p: [TIMO_FIN[0], TIMO_FIN[1] * (1 - cl(leve)), TIMO_FIN[2]], lacet: 180 - 186 * tourne, a: {...aT, ...jambes},
		sq: 1 + rebondSq(t, 92.1, -0.06, 3, 6), expr: "emu", parties: ["cou"] as never, vif: 1.5};
	return (<><Pj {...nino} /><Pj {...timo} /><Gens t={t} /></>);
};
const cam28 = (t: number): Cle => {
	const k = lis(k01(t, 91.24, 93.6));
	const az = rad(mel(CAM_FIN_AZ, 184, k)), r = mel(CAM_FIN_R, 25, lis(k01(t, 91.24, 95.1))), c0 = mel3(CENTRE_FIN, [T27[0], 3.9, T27[2]], k);
	const h = mel(CAM_FIN_H, 9.5, k), vers = mel3(c0, [T27[0] - 1, 5.0, 92], lis(k01(t, 92.2, 94.6)));
	return {t, de: [c0[0] + S(az) * r, c0[1] + h, c0[2] + C(az) * r], vers, fov: mel(36, 44, k), e: "lin"};
};
const cles28: Cle[] = Array.from({length: 21}, (_, i) => cam28(mel(91.24, 95.1, i / 20)));

// ---------------------------------------------------------------- 29A / 29B : la vieille dame
const V29: V3 = [-3.2, 0, 134.5];
const LACET_V = 150; // vers la caméra (côté −z)
const ENF: [number, number, number][] = [[-6.0, 134.0, 3], [-0.6, 135.0, 7], [-5.2, 137.6, 11]];
const FIGE = ENF.map(([, , g]) => fouleDehors(g));
const bois = () => matUni("#6a4428", 0.9);
const vieille = (t: number): Acteur => {
	const leve = res(t, 97.12, 2.2, 0.45), lache = res(t, 97.55, 3, 0.4), monte = res(t, 97.0, 2, 0.6);
	const ecrit = S(t * 11) * (t < 96.7 ? 1 : 0);
	const assise: Angles4 = {jambeD: [-84, 82, 0, 8], jambeG: [-84, 82, 0, 8], taille: [6, 0, 0], brasD: [30, -6, 62, 16], brasG: [34 + 3 * ecrit, -14 + 5 * ecrit, 68, 30], cou: [20, 0, 0]};
	const lance: Angles4 = {...assise, brasD: [150, 30, 20], brasG: [26, 16, 46], taille: [-10, 0, 0], cou: [-24, 0, 0]};
	const apres: Angles4 = {...assise, brasD: [112, 30, 16], brasG: [20, 20, 30], cou: [-28, 6, 0], taille: [-4, 0, 0]};
	return {nom: "vieille", tn: VIEILLE_DP, t, p: [V29[0], -0.55, V29[2]], lacet: LACET_V, a: mix(mix(mix(assise, lance, leve), apres, lache), {...assise, brasD: [62, 26, 50], cou: [-9 + 7 * S(t * 9), -8, 8]}, res(t, 98.7, 2.6, 0.4)), sq: 1 + 0.02 * monte + rebondSq(t, 97.55, 0.06, 3, 6),
		expr: "sourire", objetG: t < 97.0 ? CHARBON_DP : undefined, parties: ["cou"] as never, vif: 1.5};
};
const dirV: V3 = [S(rad(LACET_V)), 0, C(rad(LACET_V))];
const GENOUX: V3 = [V29[0] + dirV[0] * 0.85, 1.75, V29[2] + dirV[2] * 0.85];
/** instant où le ballon quitte les mains ; il disparaît net sur « mille » */
const T_LACHE = 97.45, T_FIN_VOL = 98.62;
const droiteV: V3 = [-C(rad(LACET_V)), 0, S(rad(LACET_V))];
const P_LACHE: V3 = [V29[0] + dirV[0] * 0.6 + droiteV[0] * 1.1, 4.6, V29[2] + dirV[2] * 0.6 + droiteV[2] * 1.1];
const volBallon = (t: number): V3 => {
	const u = k01(t, T_LACHE, T_FIN_VOL + 0.3);
	return [P_LACHE[0] - 1.5 * u, P_LACHE[1] + 17 * u - 4.5 * u * u, P_LACHE[2] - 14 * u];
};
const ballonV = (t: number): {p: V3; vu: boolean} => {
	if (t >= T_FIN_VOL) return {p: volBallon(T_FIN_VOL), vu: false};
	if (t >= T_LACHE) return {p: volBallon(t), vu: true};
	const k = lis(k01(t, 97.12, T_LACHE));
	return {p: mel3(GENOUX, P_LACHE, k), vu: true};
};
const AUTRES: VolBallon[] = [[-13, 138, 97.5], [8, 142, 97.62], [-9, 150, 97.8], [12, 134, 97.9], [3, 155, 97.72]].map(([x, z, t0], i) => ({
	de: [x, 3, z] as V3, vers: [x - 2, 17 + i, z - 20] as V3, t0, duree: 1.6, haut: 4, efface: 98.36 + i * 0.07, couleur: ["#ffc61a", "#2fbf5a", "#ff6fae", "#2f7ef0", "#8a5cf0"][i], dos: "", s: 0.9}));
const Jeu29: React.FC<{t: number}> = ({t}) => {
	const v = vieille(t), b = ballonV(t);
	return (<>
		<mesh geometry={boite(2.0, 0.75, 1.0)} material={bois()} position={[V29[0] - dirV[0] * 0.25, 0.38, V29[2] - dirV[2] * 0.25]} rotation={[0, rad(LACET_V), 0]} castShadow receiveShadow />
		<Pj {...v} />
		{b.vu ? <BallonDP p={b.p} s={0.72} couleur="#ffc61a" etoile={false} dos="ON EST" ecriture="dame" rot={[t > T_LACHE ? (t - T_LACHE) * 5 : -0.25, rad(LACET_V + 180 + 14), 0]} /> : null}
		<BallonsVol t={t} ballons={AUTRES} />
		{ENF.map(([x, z, g], i) => {
			const p: V3 = [x, 0, z], leve = res(t, 97.55 + i * 0.1, 2.6, 0.4), saut = Math.max(0, S(Math.PI * k01(t, 97.6 + i * 0.1, 98.0 + i * 0.1)));
			return <Pj key={i} nom={"e" + i} tn={FIGE[i]} t={t + i} p={[x, saut * 0.45, z]} lacet={vise(p, V29) - (i === 1 ? -14 : 14)}
				a={mix({brasD: [10, 10, 20], brasG: [10, 10, 20], cou: [12, 0, 4 * S(i * 3)]}, {brasD: [124, 30, 24], brasG: [30, 24, 30], cou: [-26, 0, 0]}, leve)} expr={t < 97.6 ? "surpris" : "sourire"} vif={1.5} />;
		})}
	</>);
};
const dp29 = () => ({moment: "apres", village: true, pierre: false, herbe: false});

// ---------------------------------------------------------------- côté ville : 30A, 30B, 30C
/** point d'apparition au-dessus du mur, puis chute vers la place de la porte */
const P30: V3 = [3.5, 21.5, 45];
const bal30 = (t: number): V3 => {const u = Math.max(0, t - 99.55); return [P30[0] - 1.2 * u, P30[1] + 0.5 * u - 9 * u * u, P30[2] - 4.5 * u];};
const Jeu30A: React.FC<{t: number}> = ({t}) => (t < 99.55 ? null :
	<BallonDP p={bal30(t)} s={1.0} couleur="#ffc61a" etoile={false} dos={"ON EST\nVIVANTS"} ecriture="dame" rot={[(t - 99.55) * 3, (t - 99.55) * 4, 0.2]} />);
const cles30A: Cle[] = Array.from({length: 9}, (_, i) => {
	const t = mel(99.43, 101.0, i / 8), b = bal30(Math.min(t, 100.9));
	const v = t < 99.9 ? P30 : mel3(P30, b, lis(k01(t, 99.9, 100.4)));
	return {t, de: [0.5 + 1.0 * (i / 8), 6.5, 23] as V3, vers: [v[0] - 0.9 * lis(k01(t, 100.2, 100.9)), v[1], v[2]] as V3, fov: 42 - 8 * lis(k01(t, 100.2, 100.9)), e: "lin" as const};
});

const L = DPV.feu.lancer, F = DPV.feu.foyer;
const Jeu30B: React.FC<{t: number}> = ({t}) => {
	const arme = res(t, 101.02, 3, 0.45), jet = res(t, 101.3, 3.4, 0.35);
	const g: Acteur = {nom: "garde", tn: GARDE_DP, t, p: L, lacet: vise(L, F), expr: "peur", vif: 1.5, parties: ["taille"] as never,
		a: {...MAIN_YEUX_DP, brasD: [6, 22, 14], brasG: [mel(mel(24, -24, arme), 36, jet), mel(50, 40, jet), mel(34, 8, jet)], taille: [mel(-6 * arme, 14, jet), 0, 0], cou: [-4, 24, 0], jambeD: [-14, 8], jambeG: [14, 6]},
		sq: 1 + rebondSq(t, 101.32, 0.08, 3, 6)};
	const m = main(g, 1, -0.3), u = k01(t, 101.36, 101.85), cible = DPV.feu.ballon;
	const av = t < 101.36 ? 0.7 : 0.7 * (1 - u) + 1.8 * S(Math.PI * u);
	const p: V3 = t < 101.36 ? [m[0] + 0.2, m[1], m[2] - av] : [mel(m[0] + 0.2, cible[0], u), mel(m[1], cible[1], u) + 2.0 * S(Math.PI * u), mel(m[2], cible[2], u) - (t < 101.36 ? 0 : av)];
	return (<><Pj {...g} /><BallonDP p={p} s={0.75} couleur="#ffc61a" etoile={false} dos={"ON EST\nVIVANTS"} ecriture="dame" rot={[u * 4, 1.2, 0]} brule={u >= 1 ? k01(t, 101.85, 102.0) * 0.1 : 0} /></>);
};
/** direction (horizontale) du foyer vers la caméra de l'insert */
const VC: V3 = (() => {const d = [L[0] - F[0] + 1.6, 0, L[2] - F[2] - 2.4], n = Math.hypot(d[0], d[2]); return [d[0] / n, 0, d[2] / n];})();
const Jeu30C: React.FC<{t: number}> = ({t}) => (
	<BallonDP p={[F[0] + VC[0] * 1.0, 2.75 + 0.04 * S(t * 7), F[2] + VC[2] * 1.0]} s={1.05} couleur="#ffc61a" etoile={false} dos={"ON EST\nVIVANTS"} ecriture="dame" bruleBas={t < 102.85 ? mel(0.1, 0.24, k01(t, 102.0, 102.85)) : mel(0.24, 0.52, k01(t, 102.85, 103.44))}
		rot={[0.06 * S(t * 5), Math.atan2(-VC[0], -VC[2]), -0.05]} />
);
const ins = (r: number, h: number): V3 => [F[0] + VC[0] * r, h, F[2] + VC[2] * r];

export const PLANS_B3: PlanDP[] = [
	{
		id: "27A", debut: 88.45, fin: 89.5, flouFond: 4, ecl: ECL_ETR, Decor: PrairieDP, dp: (t) => ({moment: "apres", porte: OUVERT_CALE, porteProps: propsPorte(t), pierre: false}), Scene: Jeu27A,
		sujet: () => [T27[0], 4.0, T27[2]], rayon: 3, st: 1420,
		cles: [
			{t: 88.45, de: [-19.0, 6.0, 59.6], vers: [0.45, 2.75, 75.6], fov: 28},
			{t: 89.5, de: [-17.4, 5.8, 61.0], vers: [0.5, 2.8, 75.9], fov: 27, e: "out"},
		],
	},
	{...PLAN_27B_NEUF, Scene: Jeu27Bplus},
	{
		id: "28A", debut: 91.24, fin: 95.1, flouFond: 2, ecl: ECL_ETR, Decor: PrairieDP, dp: (t) => ({moment: "apres", porte: OUVERT_CALE, porteProps: propsPorte(t), pierre: false}), Scene: Jeu28,
		sujet: (t) => [T27[0] - 0.8, mel(3.0, 3.6, lis(k01(t, 92.0, 93.5))), T27[2] + 4 * lis(k01(t, 92.0, 93.5))], rayon: 3.5, st: 1420, cles: cles28,
	},
	{
		id: "29A", debut: 95.1, fin: 97.03, flouFond: 3, ecl: ECL_DPD.village(180), Decor: PrairieDP, dp: dp29, Scene: Jeu29,
		sujet: () => [V29[0], 2.4, V29[2]], rayon: 4, st: 1420,
		cles: [
			{t: 95.1, de: [V29[0] + dirV[0] * 13 + 1.5, 4.2, V29[2] + dirV[2] * 13], vers: [V29[0] + 0.1, 2.2, V29[2]], fov: 34},
			{t: 97.03, de: [V29[0] + dirV[0] * 10 + 0.6, 3.7, V29[2] + dirV[2] * 10], vers: [V29[0] + 0.1, 2.25, V29[2]], fov: 33, e: "lin"},
		],
	},
	{
		id: "29B", debut: 97.03, fin: 99.43, flouFond: 0, ecl: ECL_DPD.village(180), Decor: PrairieDP, dp: dp29, Scene: Jeu29,
		sujet: (t) => (t < 97.6 || t > 99.0 ? [V29[0], 2.6, V29[2]] : volBallon(Math.min(t, T_FIN_VOL))), rayon: 4, st: 1420,
		cles: [
			{t: 97.03, de: [V29[0] + dirV[0] * 11.5 - 1.2, 3.2, V29[2] + dirV[2] * 11.5], vers: [V29[0], 2.9, V29[2]], fov: 40},
			{t: 97.5, de: [V29[0] + dirV[0] * 11.5 - 1.2, 3.0, V29[2] + dirV[2] * 11.5], vers: [V29[0], 4.0, V29[2]], fov: 41},
			{t: 98.0, de: [V29[0] + dirV[0] * 12 - 0.8, 2.9, V29[2] + dirV[2] * 12], vers: volBallon(98.0), fov: 40},
			{t: T_FIN_VOL, de: [V29[0] + dirV[0] * 12.3 - 0.6, 3.1, V29[2] + dirV[2] * 12.3], vers: volBallon(T_FIN_VOL), fov: 37},
			{t: 98.66, de: [V29[0] + dirV[0] * 12.3 - 0.6, 3.1, V29[2] + dirV[2] * 12.3], vers: volBallon(T_FIN_VOL), fov: 37},
			{t: 99.33, de: [V29[0] + dirV[0] * 12.6 - 0.6, 3.6, V29[2] + dirV[2] * 12.6], vers: [V29[0] - 0.2, 2.8, V29[2]], fov: 50},
			{t: 99.43, de: [V29[0] + dirV[0] * 12.2 - 0.5, 3.5, V29[2] + dirV[2] * 12.2], vers: [V29[0] - 0.2, 2.7, V29[2]], fov: 49},
		],
	},
	{
		id: "30A", debut: 99.43, fin: 101.0, flouFond: 0, ecl: ECL_DPV.porte, Decor: VilleDP, dp: () => ({}), Scene: Jeu30A,
		sujet: (t) => bal30(Math.min(t, 100.9)), rayon: 3, st: 1400, cles: cles30A,
	},
	{
		id: "30B", debut: 101.0, fin: 102.0, flouFond: 0, ecl: ECL_DPV.feu, Decor: VilleDP, dp: () => ({foule: false}), Scene: Jeu30B,
		sujet: () => [(L[0] + F[0]) / 2, 2.6, (L[2] + F[2]) / 2], rayon: 4, st: 1420,
		cles: [
			{t: 101.0, de: [L[0] + 2.4, 5.4, L[2] - 12.6], vers: [(L[0] + F[0]) / 2 - 1.35, 2.5, (L[2] + F[2]) / 2], fov: 52},
			{t: 102.0, de: [L[0] + 2.8, 5.1, L[2] - 11.8], vers: [(L[0] + F[0]) / 2 - 1.25, 2.5, (L[2] + F[2]) / 2], fov: 51, e: "lin"},
		],
	},
	{
		id: "30C", debut: 102.0, fin: 103.44, flouFond: 3, ecl: ECL_DPV.feu, Decor: VilleDP, dp: () => ({foule: false, feu: 0.36}), Scene: Jeu30C,
		sujet: () => ins(1.0, 2.75), rayon: 1.5, st: 1430,
		cles: [
			{t: 102.0, de: ins(8.0, 4.0), vers: ins(0.9, 2.4), fov: 32},
			{t: 103.44, de: ins(6.6, 3.6), vers: ins(0.9, 2.45), fov: 31, e: "lin"},
		],
	},
];
void VillageDP;
