// « Dix pas » (a55), lot A, séquence 2 « Nino et Timo » (20,85 → 35,17) : plans 6A → 9A.
import React from "react";
import * as THREE from "three";
import {AbsoluteFill} from "remotion";
import {DPV, ECL_DPV, VilleDP} from "./LieuxDixPasVille";
import {memoG, memoM} from "./ObjetsDixPasVille";
import {BallonDP, R_BALLON} from "./ObjetsDixPas";
import {GARDE_DP, GARDE2_DP, NINO, NINO6, TIMO13} from "./TroupeDixPas";
import {Angles4, Pj, PlanDP, V3, allure, cl, k01, lis, mel, mel3, mix, rebondSq, res, vise, plus, S, pose, poser, REPOS} from "./DixPasBase";
import {Fig, PjA, tourne, ecart} from "./DixPasACommun";
import {PrairieA} from "./DixPasAPrairie";
import {CM, ryCour} from "./DixPasA3";
import {polaire} from "./DixPasA1";

// ---------------------------------------------------------------- 6A : au milieu des rires, près du feu
const AN = 21 * Math.PI / 180;
/** repère du plan : u = le long du mur, v = vers le mur (dehors) depuis Nino */
const N6 = polaire(AN, 37, 0);
const R6 = (u: number, v: number, y = 0): V3 => [N6[0] + Math.sin(AN) * v + Math.cos(AN) * u, y, N6[2] + Math.cos(AN) * v - Math.sin(AN) * u];
const Jeu6A: React.FC<{t: number}> = ({t}) => {
	const serre = res(t, 22.66, 2.2, 0.45), rire = (i: number) => Math.abs(S(t * 9 + i * 2));
	const cam = vise(N6, R6(0, 8));
	return (<>
		<PjA nom="nino" tn={NINO} t={t} p={N6} lacet={cam + 22 - 8 * serre} a={{brasD: [6, 8, 12], brasG: [6, 8, 12], cou: [mel(-3, 3, serre), mel(8, 2, serre), 0], taille: [mel(0, 6, serre), 2 * S(t * 2.2), 0]}}
			regard={[0.25, 0]} expr={t < 22.66 ? "neutre" : t < 23.3 ? "triste" : "endormi"} sq={1 + rebondSq(t, 22.7, -0.05, 2.4, 5)} />
		{/* ceux qui discutent et rient : devant, aux bords ; derrière, dans le fond */}
		{([[-2.35, -0.7, 6, 34], [2.4, -0.9, 1, -38], [-2.7, -3.0, 4, 50], [-1.1, -4.2, 9, -30], [1.6, -3.6, 13, 20], [3.0, -2.6, 8, -55]] as const).map(([u, v, g, l], i) => {
			const p = R6(u, v), k = rire(i);
			return <Fig key={i} g={g} t={t} p={[p[0], 0.14 * k, p[2]]} lacet={vise(p, R6(0, 8)) + l} expr={k > 0.5 ? "rire" : "sourire"} sq={1 + 0.04 * k}
				a={{brasD: i % 2 ? [12 + 14 * k, 14, 40] : [8, 10, 14], brasG: i % 2 ? [8, 10, 14] : [10 + 12 * k, 16, 45], taille: [-7 * k, 0, 4 * S(t * 3 + i)], cou: [-10 * k, 0, 6 * S(t * 2 + i)]}} />;
		})}
	</>);
};
const c6 = (d: number, y: number): V3 => R6(0, d, y);

// ---------------------------------------------------------------- 7 : le souvenir doré
const ZD = (i: number) => 49 + 2.2 * i;
const Dore: React.FC<{t: number}> = () => <AbsoluteFill style={{background: "radial-gradient(ellipse 72% 62% at 50% 45%, rgba(255,200,110,0) 52%, rgba(255,190,100,0.30) 78%, rgba(120,62,18,0.72) 100%)"}} />;
const N7: V3 = [-1.3, 0, 47.9];
const Ni6: React.FC<{t: number; p?: V3; a?: Angles4; tour?: number}> = ({t, p = N7, a, tour = 0}) => <PjA nom="nino6" tn={NINO6} t={t} p={p} lacet={vise(p, [0, 0, 62]) + ecart(vise(p, [0, 0, 62]), 130) * tour} a={a ?? {brasD: [8, 10, 14], brasG: [8, 10, 14], cou: [-4, 0, 3 * S(t * 2)]}} expr="neutre" />;
const Jeu7A: React.FC<{t: number}> = ({t}) => {
	const n = cl((t - 23.6) / 3.0) * 4, i = Math.floor(n), k = lis(cl((n - i) * 1.35)), z = ZD(mel(1 + i, 2 + Math.min(i, 3), k)), h = S(k * Math.PI) * 0.4;
	return (<>
		<PrairieA t={t} ton="dore" />
		<Ni6 t={t} />
		<PjA nom="timo13" tn={TIMO13} t={t} p={[0, 0.1 + h, Math.min(z, ZD(5))]} lacet={0} a={poser(mix(REPOS, pose("marcher", t * 1.4, {sol: false}), S(k * Math.PI)))} expr="sourire" sq={1 + rebondSq(t, 23.6 + (i + 0.74) * 0.6, -0.08, 3.4, 7)} />
	</>);
};
/** plus près : Timo s'éloigne vers la caméra et se retourne à moitié, Nino reste au seuil */
const Jeu7Ab: React.FC<{t: number}> = ({t}) => {
	const z = 51.5 + (t - 24.6) * 0.9, pas = t * 1.4;
	return (<>
		<PrairieA t={t} ton="dore" />
		<Ni6 t={t} p={[-1.8, 0, 50.0]} />
		<PjA nom="timo13" tn={TIMO13} t={t} p={[1.02, 0.1 + Math.abs(S(pas * Math.PI * 1.4)) * 0.18, z]} lacet={-6} a={poser(pose("marcher", pas, {sol: false}))} expr="sourire" />
	</>);
};
const Jeu7B: React.FC<{t: number}> = ({t}) => {
	const tour = res(t, 26.78, 2.2, 0.45), recul = lis(k01(t, 27.45, 27.85)), p: V3 = [0, 0.1 + S(recul * Math.PI) * 0.4, ZD(9) + 2.2 * recul];
	return <><PrairieA t={t} ton="dore" /><PjA nom="timo13" tn={TIMO13} t={t} p={p} lacet={tourne(t, 26.78, 0, 140)} a={poser({brasD: [6, 10, 12], brasG: mel3([6, 12, 16], [18, 46, 60], res(t, 27.05, 2.4, 0.4)), cou: [-7 * tour, 0, 0], taille: [0, 0, 3 * S(tour * 2.4)]})} expr={t < 26.9 ? "neutre" : "sourire"} sq={1 + rebondSq(t, 26.85, 0.07, 2.6, 4)} /></>;
};
export const porte7 = (t: number) => 1 - Math.pow(k01(t, 28.55, 29.1), 1.4);
const Jeu7C: React.FC<{t: number}> = ({t}) => {
	const choc = res(t, 28.34, 2.6, 0.4), p: V3 = [-0.55, 0, 47.6 + 0.5 * choc];
	return (<>
		<PrairieA t={t} ton="dore" />
		<Ni6 t={t} p={p} tour={res(t, 28.34, 2.4, 0.55)} a={mix({brasD: [8, 10, 14], brasG: [8, 10, 14]}, {brasD: [62, 8, 24], brasG: [10, 18, 20], taille: [10, 0, 0], cou: [-17, 0, 0]}, choc)} />
		{t < 28.3 && <PjA nom="timo13" tn={TIMO13} t={t} p={[0, 0.1 + S(k01(t, 27.95, 28.25) * Math.PI) * 0.4, ZD(10) + 0 * t]} lacet={0} a={{brasD: [8, 12, 14], brasG: [8, 12, 14]}} expr="sourire" />}
		{[-1, 1].map((s) => {
			const a = porte7(t) * 92, ra = (a + 20) * Math.PI / 180;
			return <PjA key={s} nom={"g7" + s} tn={s < 0 ? GARDE_DP : GARDE2_DP} t={t} p={[s * (4 - 2.9 * Math.cos(ra)), 0, 46.0 - 2.9 * Math.sin(ra)]} lacet={-s * a}
				a={poser({brasD: [90, 6, 16], brasG: [84, 6, 26], taille: [26, 0, 0], jambeD: [-30, 46, 0, 4], jambeG: [30, 14, 0, 4], cou: [-18, 0, 0]})} expr="determine" />;
		})}
	</>);
};

// ---------------------------------------------------------------- 8A : le mur des disparus
const AD = DPV.disparus.a, TG: V3 = [Math.cos(AD), 0, -Math.sin(AD)];
const P8 = (s: number, r: number, y: number): V3 => plus(polaire(AD, r, y), [TG[0] * s, 0, TG[2] * s]);
const Jeu8A: React.FC<{t: number}> = ({t}) => {
	const pose8 = res(t, 30.9, 1.7, 0.5);
	const b = DPV.disparus.bougieTimo, p: V3 = P8(-2.1, 43.4, 0);
	const a = pose("unGenou", t, {sol: false});
	const bras: Angles4 = {...a, brasD: mel3([34, 8, 30], [42, 6, 16], pose8), brasG: [16, 10, 30], taille: [mel(3, 11, pose8), 0, 0], cou: [mel(-18, -12, pose8), mel(18, 30, pose8), 0]};
	const geo = memoG("dpa-bougie", () => new THREE.CylinderGeometry(0.09, 0.09, 0.5, 8));
	const cire = memoM("dpa-cire", () => new THREE.MeshStandardMaterial({color: "#f2ead8", emissive: "#5a3a18", roughness: 0.6}));
	const flamme = memoM("dpa-flamme", () => new THREE.MeshBasicMaterial({color: "#ffc060", toneMapped: false}));
	const pos: V3 = mel3([p[0] + TG[0] * 0.95, 1.75, p[2] + TG[2] * 0.95], [p[0] + TG[0] * 1.25, 0.9, p[2] + TG[2] * 1.25], pose8);
	return (<>
		<PjA nom="nino" tn={NINO} t={t} p={p} lacet={vise(p, plus(p, TG))} a={poser(bras)} expr={t < 31.2 ? "triste" : "emu"} sq={1 + rebondSq(t, 31.1, -0.05, 2.2, 4)} />
		<group position={pos}>
			<mesh geometry={geo} material={cire} />
			<mesh geometry={memoG("dpa-meche", () => new THREE.SphereGeometry(0.09, 8, 6))} material={flamme} position={[0, 0.34, 0]} scale={[1, 1.7 + 0.25 * S(t * 23), 1]} />
		</group>
	</>);
};
const c8 = (s: number, r: number, y: number) => P8(s, r, y);

// ---------------------------------------------------------------- 9A : le ballon retombe dans la cour
const PN9 = CM(-0.3, 0, 6.2), R9 = R_BALLON * 0.81;
const K9: [number, number, number, number][] = [[32.2, 0.55, 5.6, 4.5], [32.92, 0.4, R9, 4.7], [33.35, 0.95, 2.3, 4.9], [33.75, 0.55, R9, 5.05], [34.05, 0.15, 1.55, 5.18], [34.35, -0.18, R9, 5.32], [34.55, -0.24, 0.92, 5.42], [34.75, -0.3, R9, 5.52]];
const bal9 = (t: number): V3 => {
	let i = 0; while (i < K9.length - 2 && t >= K9[i + 1][0]) i++;
	const a = K9[i], b = K9[i + 1], k = k01(t, a[0], b[0]), monte = b[2] > a[2];
	const y = mel(a[2], b[2], monte ? 1 - (1 - k) * (1 - k) : k * k);
	return CM(mel(a[1], b[1], k), y, mel(a[3], b[3], k));
};
const Jeu9A: React.FC<{t: number}> = ({t}) => {
	const touche = res(t, 34.55, 2.6, 0.4);
	return (<>
		<PjA nom="nino" tn={NINO} t={t} p={PN9} lacet={vise(PN9, CM(0.9, 0, 2.4))} a={mix({brasD: [8, 10, 14], brasG: [8, 10, 14], cou: [-16, 6, 0]}, {brasD: [22, 26, 44], brasG: [22, 26, 44], cou: [mel(11, -2, res(t, 34.85, 2.2, 0.5)), 0, 0], taille: [mel(4, -4, res(t, 34.85, 2.2, 0.5)), 0, 0]}, touche)}
			expr={t < 34.55 ? "neutre" : "surpris"} sq={1 + rebondSq(t, 34.55, 0.09, 3, 5)} />
		<BallonDP p={bal9(t)} s={0.81} etat="use" rot={[(t - 32.3) * 5 * (1 - k01(t, 34.5, 34.95)), ryCour + 3.14, 0]} />
	</>);
};

export const PLANS_A2: PlanDP[] = [
	{id: "6A", debut: 20.85, fin: 23.6, flouFond: 5, ecl: ECL_DPV.jourSol(20, 34), Decor: VilleDP, dp: () => ({foule: false}), sujet: () => [N6[0], 3, N6[2]], rayon: 3, Scene: Jeu6A, st: 1370,
		cles: [{t: 20.85, de: c6(12, 5.0), vers: c6(0, 2.3), fov: 46}, {t: 21.1, de: c6(11.6, 4.9), vers: c6(0, 2.3), fov: 46}, {t: 21.95, de: c6(5.6, 3.6), vers: c6(0, 2.85), fov: 38, e: "pop"}, {t: 23.6, de: c6(4.7, 3.5), vers: c6(0, 2.95), fov: 36, e: "lin"}]},
	{id: "7Ab", debut: 24.6, fin: 26.6, flouFond: 3, ecl: ECL_DPV.dore, Decor: VilleDP, dp: () => ({porte: 1, poutre: 0, herbe: false, foule: false}), sujet: () => [0, 2.8, 52], rayon: 6, Scene: Jeu7Ab, Dessus: Dore, st: 1400,
		cles: [{t: 24.6, de: [0.1, 4.0, 60.8], vers: [0.1, 2.8, 50], fov: 53}, {t: 26.6, de: [0.1, 3.85, 60.4], vers: [0.1, 2.85, 50], fov: 52, e: "out"}]},
	{id: "7A", debut: 23.6, fin: 24.6, flouFond: 0, ecl: ECL_DPV.dore, Decor: VilleDP, dp: () => ({porte: 1, poutre: 0, herbe: false, foule: false}), sujet: () => [0, 2.5, 52], rayon: 8, Scene: Jeu7A, Dessus: Dore, st: 1400,
		cles: [{t: 23.6, de: [-0.9, 4.0, 30.6], vers: [-0.2, 3.6, 56], fov: 58}, {t: 24.6, de: [-0.8, 3.8, 32.2], vers: [-0.15, 3.3, 56], fov: 54, e: "out"}]},
	{id: "7B", debut: 26.6, fin: 27.9, flouFond: 4, ecl: ECL_DPV.dore, Decor: VilleDP, dp: () => ({porte: 1, poutre: 0, herbe: false, foule: false}), sujet: () => [0, 3, ZD(9)], rayon: 2, Scene: Jeu7B, Dessus: Dore, st: 1390,
		cles: [{t: 26.6, de: [3.2, 4.0, 60.4], vers: [-0.1, 2.9, ZD(9)], fov: 33}, {t: 27.9, de: [2.7, 3.8, 61.0], vers: [-0.1, 3.3, ZD(9) + 0.8], fov: 33, e: "out"}]},
	{id: "7C", debut: 27.9, fin: 29.13, flouFond: 0, ecl: ECL_DPV.dore, Decor: VilleDP, dp: (t) => ({porte: porte7(t), poutre: 0, herbe: false, foule: false}), sujet: () => [0, 2.5, 52], rayon: 8, Scene: Jeu7C, Dessus: Dore, st: 1380,
		cles: [{t: 27.9, de: [0.3, 3.5, 43.0], vers: [-1.1, 1.9, 58], fov: 47}, {t: 28.3, de: [0.25, 3.45, 43.2], vers: [-1.2, 1.95, 58], fov: 47}, {t: 28.75, de: [0.45, 3.35, 43.6], vers: [-3.7, 2.2, 60], fov: 46, e: "out"}, {t: 29.13, de: [0.6, 3.3, 44.1], vers: [-3.7, 2.2, 60], fov: 46}]},
	{id: "8A", debut: 29.13, fin: 32.11, flouFond: 0, ecl: ECL_DPV.disparus, Decor: VilleDP, dp: () => ({foule: false}), sujet: () => c8(-0.6, 45, 2.4), rayon: 4, Scene: Jeu8A, st: 1380,
		cles: [{t: 29.13, de: c8(1.2, 36.6, 3.4), vers: c8(-1.9, 45.0, 2.9), fov: 48}, {t: 29.9, de: c8(1.2, 37.2, 3.1), vers: c8(-1.9, 43.4, 2.5), fov: 44, e: "out"}, {t: 32.11, de: c8(0.7, 38.0, 3.35), vers: c8(-1.95, 43.4, 2.55), fov: 41, e: "out"}]},
	{id: "9A", debut: 32.11, fin: 35.17, flouFond: 0, ecl: ECL_DPV.jourSol(108), Decor: VilleDP, dp: () => ({foule: false, linge: false}), sujet: () => CM(-0.1, 2, 5), rayon: 4, Scene: Jeu9A, st: 1400,
		cles: [{t: 32.11, de: CM(-1.7, 2.2, 0.55), vers: CM(0.0, 2.35, 5.6), fov: 72}, {t: 33.4, de: CM(-1.6, 2.1, 0.7), vers: CM(0.0, 2.25, 5.8), fov: 70}, {t: 34.5, de: CM(-1.4, 2.0, 0.95), vers: CM(-0.1, 2.15, 5.9), fov: 68},
			{t: 35.17, de: CM(-1.0, 2.4, 2.5), vers: CM(-0.3, 3.05, 6.2), fov: 49, e: "pop"}]},
];
void allure;
