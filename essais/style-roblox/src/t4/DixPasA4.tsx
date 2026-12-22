// « Dix pas » (a55), lot A, séquence 4 « La porte » (55,18 → 66,76) : plans 16A → 19B.
import React from "react";
import * as THREE from "three";
import {LanterneFer} from "../../../../bibliotheque/three/objets/ObjetsLac";
import {ECL_DPV, VilleDP} from "./LieuxDixPasVille";
import {memoG, memoM} from "./ObjetsDixPasVille";
import {BallonDP, R_BALLON} from "./ObjetsDixPas";
import {NINO, PRISE_BALLON_DP, centreBallonDP} from "./TroupeDixPas";
import {repereMain4} from "./Perso4";
import {Acteur, Angles4, Pj, PlanDP, V3, allure, cl, k01, lis, mel, mel3, mix, propsDe, rebondSq, res, vise, S, C, pose, poser} from "./DixPasBase";
import {PjA, ecart} from "./DixPasACommun";
import {PrairieA} from "./DixPasAPrairie";

/** lanterne tenue par la main (côté -1 = droite), flamme couchée par `vent` */
const Lanterne: React.FC<{c: Acteur; cote?: 1 | -1; vent?: number}> = ({c, cote = -1, vent = 0}) => {
	const m = new THREE.Vector3().setFromMatrixPosition(repereMain4(propsDe(c), cote));
	return <group position={[m.x, m.y - 0.55, m.z]} rotation={[vent * (0.55 + 0.12 * S(c.t * 21)), 0, 0.06 * S(c.t * 7)]}><LanterneFer t={c.t} s={0.72} lumiere={16} /></group>;
};
const BALLON_BRAS: Angles4 = {brasG: [24, 26, 62, 30, 0]};
const BallonBras: React.FC<{c: Acteur}> = ({c}) => {
	const m = new THREE.Vector3().setFromMatrixPosition(repereMain4(propsDe(c), 1)), l = (c.lacet * Math.PI) / 180;
	return <BallonDP p={[m.x + Math.cos(l) * 0.28, m.y + 0.18, m.z - Math.sin(l) * 0.28]} s={0.7} etat="use" rot={[0, l + 0.5, 0]} />;
};

// ---------------------------------------------------------------- 16A : course dans la rue endormie
const z16 = (t: number) => 14 + (t - 55.18) * 5.4;
const Jeu16A: React.FC<{t: number}> = ({t}) => {
	const al = allure(t, true);
	const n: Acteur = {nom: "nino", tn: NINO, t, p: [0.35, al.y, z16(t)], lacet: 4 * S(t * 4.7), a: {...al.a, brasD: [62, 14, 40], ...BALLON_BRAS}, expr: t < 56.9 ? "determine" : "triste", sq: al.sq, parties: ["jambeD", "jambeG", "taille", "cou", "racine"] as never};
	return (<><PjA {...n} /><Lanterne c={n} /><BallonBras c={n} /></>);
};
// ---------------------------------------------------------------- 17A : minuscule devant la porte
const Jeu17A: React.FC<{t: number}> = ({t}) => {
	const leve = res(t, 58.3, 1.8, 0.45);
	const n: Acteur = {nom: "nino", tn: NINO, t, p: [-0.3, 0, 40.6], lacet: 0, a: {brasD: mel3([30, 14, 40], [128, 34, 30], leve), ...BALLON_BRAS, cou: [mel(4, -24, leve), 0, 0], taille: [mel(2, -6, leve), 0, 1.5 * S(t * 2)]}, expr: t < 58.75 ? "determine" : "surpris"};
	return (<><PjA {...n} /><Lanterne c={n} /><BallonBras c={n} /></>);
};
// 17B : la pancarte, lanterne qui vacille
const Vacille: React.FC<{t: number}> = ({t}) => <pointLight position={[0.6, 6.0, 43.4]} color="#ffb060" intensity={34 + 9 * S(t * 13) + 6 * S(t * 31)} distance={9} />;
// ---------------------------------------------------------------- 18A → 19B : la porte entrouverte
export const OUV = 0.47;
export const porte18 = (t: number) => OUV * lis(k01(t, 61.85, 62.75)) * (1 + 0.1 * Math.max(0, S((t - 62.75) * 11)) * Math.exp(-(t - 62.75) * 5));
const A18 = (OUV * 92 * Math.PI) / 180;
/** bords libres à l'ouverture OUV : où cale le ballon */
const ZB = 46.35 - 4 * Math.sin(A18);
const Feuilles: React.FC<{t: number}> = ({t}) => {
	const geo = memoG("dpa-feuille", () => new THREE.PlaneGeometry(0.26, 0.16));
	const mats = [0, 1].map((i) => memoM("dpa-feuille-" + i, () => new THREE.MeshStandardMaterial({color: i ? "#c8923a" : "#8a9a4a", side: THREE.DoubleSide, roughness: 1})));
	return <>{Array.from({length: 18}, (_, i) => {
		const t0 = 62.05 + (i % 9) * 0.09, v = t - t0;
		if (v < 0) return null;
		const sens = (i * 0.618) % 1 - 0.5;
		return <mesh key={i} geometry={geo} material={mats[i % 2]} position={[sens * (0.6 + v * 3.6), Math.max(0.08, 0.6 + ((i * 0.37) % 1) * 3 + S(v * 7 + i) * 0.5 - v * 0.9), ZB + 0.6 - v * (3.2 + (i % 5) * 0.5)]} rotation={[v * 7 + i, v * 5, i]} />;
	})}</>;
};
const PN18: V3 = [0.7, 0, ZB - 1.35];
const Jeu18A: React.FC<{t: number}> = ({t}) => {
	const tire = res(t, 61.85, 2.2, 0.45), ouvert = res(t, 62.55, 2.4, 0.4), vent = lis(k01(t, 62.3, 62.6));
	const p: V3 = [PN18[0], 0, PN18[2] - 0.55 * lis(k01(t, 61.85, 62.75))];
	const effort: Angles4 = {brasD: [26, -8, 14], brasG: [18, -6, 24], taille: [-16 - 3 * S(t * 19), 0, 0], racine: [0, -10, 0], jambeD: [-44, 16, 0, 6], jambeG: [8, 30, 0, 6], cou: [-14, 0, 0]};
	const froid: Angles4 = {brasD: [22, 26, 40], brasG: [22, 30, 40], taille: [-9, 0, 4 * S(t * 9)], cou: [-22, 0, 5]};
	const n: Acteur = {nom: "nino", tn: NINO, t, p, lacet: vise(p, [-0.4, 0, ZB - 0.3]) + ecart(vise(p, [-4, 0, 35.8]), vise(p, [-0.4, 0, ZB - 0.3])) * 0.3, a: mix(mix({brasD: [30, 14, 30], brasG: [30, 14, 30]}, poser(effort), tire), froid, ouvert), expr: t < 62.55 ? "determine" : "surpris", sq: 1 + rebondSq(t, 62.65, 0.08, 3, 4)};
	const lp: V3 = [3.0, 0.62, ZB - 1.8];
	return (<>
		<PjA {...n} />
		<BallonDP p={[2.7, R_BALLON * 0.85, ZB - 0.3]} s={0.85} etat="use" rot={[0, 2.4, 0]} />
		<group position={lp} rotation={[-vent * (0.3 + 0.08 * S(t * 25)), 0, 0]}><LanterneFer t={t} s={0.85} lumiere={16} /></group>
		<Feuilles t={t} />
	</>);
};
const Jeu19A: React.FC<{t: number}> = ({t}) => {
	const pose19 = res(t, 63.45, 1.9, 0.45), lache = res(t, 64.3, 2.2, 0.45);
	const p: V3 = [0.75, 0, ZB - 1.3];
	const a = pose("unGenou", t, {sol: false});
	// ballon tenu à hauteur de poitrine (prise validée, mains sur sa surface), puis posé dans la fente
	const bas = lis(k01(t, 64.0, 64.5)), bp = PRISE_BALLON_DP;
	const bras: Angles4 = {...mix({...bp, jambeD: a.jambeD, jambeG: a.jambeG}, {...a, brasD: [44, -4, 12], brasG: [44, -4, 12]}, bas), taille: [mel(3, 13, pose19) - 8 * lache, 0, 0], cou: [mel(-10, -8, pose19) - 10 * lache, mel(0, -14, lache), 0]};
	const n: Acteur = {nom: "nino", tn: NINO, t, p, lacet: vise(p, [-0.2, 0, ZB]) - 24, a: poser(bras), expr: t < 64.3 ? "determine" : "peur", sq: 1 + rebondSq(t, 64.1, -0.07, 3, 5)};
	const q = centreBallonDP(propsDe(n), 0.3);
	const b: V3 = mel3([q.x, q.y - 0.25, q.z], [-0.15, R_BALLON * 0.9, ZB - 0.05], bas);
	return (<>
		<PjA {...n} />
		<BallonDP p={b} s={0.9} etat="use" rot={[0, 3.6, 0]} ecrase={0.2 * res(t, 64.45, 3, 0.4)} />
		<group position={[2.6, 0.62, ZB - 1.9]}><LanterneFer t={t} s={0.85} lumiere={18} /></group>
	</>);
};
const Jeu19B: React.FC<{t: number}> = ({t}) => {
	const al = allure(t, false);
	const n: Acteur = {nom: "nino", tn: NINO, t, p: [0.25 * S(t * 2), al.y, 50 + (t - 64.9) * 3.2], lacet: 0, a: al.a, sq: al.sq, expr: "neutre"};
	return (<>
		<PjA {...n} />
		<PrairieA t={t} touffes={false} />
		<BallonDP p={[0, R_BALLON * 0.9, ZB]} s={0.9} etat="use" rot={[0, 3.6, 0]} ecrase={0.2} />
	</>);
};

const nuit = () => ({nuit: true, foule: false, herbe: false, fete: false, linge: false, fenetres: 0});
/** rue endormie : nuit bien plus sombre que le préréglage, bleu nuit, les lanternes font la chaleur */
const NU: any = ECL_DPV.nuit;
const DODO = {...NU, etal: {...NU.etal, expo: 0.64}, face: {...NU.face, c: "#b4c4ff", i: NU.face.i * 0.6}, hemi: [NU.hemi[0], NU.hemi[1], NU.hemi[2] * 0.6]};
export const PLANS_A4: PlanDP[] = [
	{id: "16A", debut: 55.18, fin: 58.19, flouFond: 4, ecl: DODO, Decor: VilleDP, dp: nuit, sujet: (t) => [0.3, 2.8, z16(t)], rayon: 3, Scene: Jeu16A, st: 1390,
		cles: [0, 1, 2, 3].map((i) => {const t = 55.18 + i * (3.01 / 3), z = z16(t); return {t, de: [mel(-1.7, 1.5, i / 3), 3.6, z + mel(7.6, 6.2, i / 3)] as V3, vers: [0.3, 2.35, z] as V3, fov: 57, e: "lin" as const};})},
	{id: "17A", debut: 58.19, fin: 59.4, flouFond: 0, ecl: ECL_DPV.porteNuit, Decor: VilleDP, dp: nuit, sujet: () => [0, 3, 41], rayon: 6, Scene: Jeu17A, st: 1430,
		cles: [{t: 58.19, de: [0, 1.5, 29.6], vers: [0, 7.2, 46.5], fov: 62}, {t: 59.4, de: [0, 1.6, 31.2], vers: [0, 7.4, 46.5], fov: 60, e: "out"}]},
	{id: "17B", debut: 59.4, fin: 61.75, flouFond: 0, ecl: ECL_DPV.porteNuit, Decor: VilleDP, dp: nuit, sujet: () => [-1.75, 7.2, 46], rayon: 3, Scene: Vacille, st: 1380,
		cles: [{t: 59.4, de: [-1.3, 6.4, 34.4], vers: [-1.75, 7.0, 46], fov: 40}, {t: 60.35, de: [-1.75, 6.9, 37.0], vers: [-1.75, 7.0, 46], fov: 40, e: "lin"}, {t: 60.75, de: [-1.75, 6.95, 37.3], vers: [-1.75, 7.0, 46], fov: 40, e: "pop"}, {t: 61.75, de: [-1.75, 6.95, 37.3], vers: [-1.75, 7.0, 46], fov: 40}]},
	{id: "18A", debut: 61.75, fin: 63.31, flouFond: 0, ecl: ECL_DPV.porteNuit, Decor: VilleDP, dp: (t) => ({...nuit(), porte: porte18(t), poutre: 0}), sujet: () => [-1, 2.5, ZB], rayon: 4, Scene: Jeu18A, st: 1390,
		cles: [{t: 61.75, de: [-4.6, 4.0, 35.6], vers: [0.7, 2.7, ZB - 1.3], fov: 50}, {t: 63.31, de: [-3.5, 3.8, 36.0], vers: [0.7, 2.6, ZB - 1.6], fov: 49, e: "out"}]},
	{id: "19A", debut: 63.31, fin: 64.9, flouFond: 3, ecl: ECL_DPV.porteNuit, Decor: VilleDP, dp: () => ({...nuit(), porte: OUV, poutre: 0}), sujet: () => [0.8, 1.6, ZB], rayon: 3, Scene: Jeu19A, st: 1390,
		cles: [{t: 63.31, de: [-5.6, 3.0, ZB - 3.6], vers: [0.3, 2.2, ZB - 0.9], fov: 52}, {t: 64.9, de: [-5.2, 2.9, ZB - 3.5], vers: [0.2, 2.1, ZB - 0.85], fov: 53, e: "out"}]},
	{id: "19B", debut: 64.9, fin: 66.76, flouFond: 0, ecl: ECL_DPV.porteNuit, Decor: VilleDP, dp: () => ({...nuit(), herbe: true, porte: OUV, poutre: 0}), sujet: (t) => [0, 2, 50 + (t - 64.9) * 3.2], rayon: 4, Scene: Jeu19B, st: 1390,
		cles: [{t: 64.9, de: [0.25, 4.2, ZB - 6.0], vers: [0, 0.9, 52], fov: 42}, {t: 66.76, de: [0.1, 3.5, ZB - 4.0], vers: [0, 1.2, 58], fov: 40, e: "out"}]},
];
void cl; void C;
