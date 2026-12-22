// « La main vide » (a54), lot A : la chambre de Nao à la bougie (plans 35 à 40).
import React from "react";
import * as THREE from "three";
import type {Angles4} from "./Perso4";
import {cles} from "./Anim4";
import {pose, poser} from "./Poses4";
import type {V3} from "./Decor4";
import {ECL_MV, MV} from "./LieuxMainVide";
import {ELI, naoBandage} from "./TroupeMainVide";
import {P, Plan, Pj, S, cl, k01, lis, rebondSq} from "./MainVideBase";
import {MainCube} from "./MainVideAMain";
import {Veines} from "./MainVideAFx";
import {cadre, mainDe, teteDe} from "./MainVideAOutils";

const Ch = MV.chambre;
const PEAU = naoBandage({t: 0}).peau as string;
const chambre = (flou: number): P => ({...ECL_MV.chambre, flouFond: flou});
const vac = (t: number) => 0.9 + 0.07 * S(t * 11) + 0.05 * S(t * 27);
const vivant = (t: number, g: number, a: Angles4, k = 1): Angles4 => ({...a,
	taille: [(a.taille?.[0] ?? 0) + 1.2 * k * S(t * 3.2 + g), (a.taille?.[1] ?? 0) + 2.5 * k * S(t * 2.1 + g), (a.taille?.[2] ?? 0) + 2 * k * S(t * 1.5 + g)],
	cou: [(a.cou?.[0] ?? 0) + 2 * k * S(t * 3.5 + g), (a.cou?.[1] ?? 0) + 3 * k * S(t * 1.7 + g), (a.cou?.[2] ?? 0) + 5 * k * S(t * 2.4 + g)]});
const ASSIS = pose("assis");
const ECRIT: Angles4 = {...ASSIS, brasD: [70, 14, 46], brasG: [55, -4, 60], cou: [14, 0, 0], taille: [8, 0, 0]};

// ---------------------------------------------------------------- 35 : Eli dans le couloir devant la porte entrouverte
const E35 = (t: number) => ({nom: "Eli", tn: ELI, t, p: [3.9, 0.12 * Math.abs(S(k01(t, 66.2, 67.0) * Math.PI * 2)), 7.9 - 0.8 * lis(k01(t, 66.2, 67.0))] as V3, lacet: 228, a: poser(vivant(t, 0, cles(t, [
	{u: -99, a: {brasD: [6, 9, 10], brasG: [6, 9, 10], cou: [4, 0, 0]}},
	{u: 66.2, d: 0.25, a: {brasD: [30, 12, 60], brasG: [-14, 12, 40], jambeD: [-22, 26, 0, 6], jambeG: [14, 10, 0, 6], cou: [-2, 8, -6], taille: [8, 0, 0]}},
	{u: 67.0, c: "ressort", f: 2.2, z: 0.45, a: {brasD: [12, 12, 70, 20], brasG: [8, 10, 20], jambeD: [-10, 14, 0, 6], jambeG: [6, 8, 0, 6], cou: [-4, -6, 12], taille: [12, 6, -6]}},
])))});
const PLAN35: Plan = {
	n: "35", t: 65.52, lieu: "mvChambre", ecl: {...ECL_MV.couloir, flouFond: 3}, rayon: 3, lp: (t) => ({porte: 0.34, lueurPorte: vac(t), bougie: vac(t)}),
	cam: {de: [-2.6, 3.9, 8.0], vers: [3.8, 3.1, 7.0], fov: 52, av: 0.055}, sujet: (t) => teteDe(E35(t)),
	jeu: ({t}) => <Pj {...E35(t)} expr={[[0, "neutre"], [66.3, "surpris"], [67.1, "triste"]]} />,
};
const ENCRE_Z = (k: number) => -0.74 - 0.27 * k;
const G_PLUME = (() => {const f = new THREE.Shape(); f.moveTo(0, 0.1); f.quadraticCurveTo(0.17, 0.5, 0.02, 0.98); f.quadraticCurveTo(-0.11, 0.62, 0, 0.1); return new THREE.ShapeGeometry(f, 8);})(), G_TIGE = new THREE.CylinderGeometry(0.008, 0.012, 0.3, 6).translate(0, 0.08, 0), G_CACHE = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
const M_PLUME = new THREE.MeshStandardMaterial({color: "#f4efe4", roughness: 0.7, side: THREE.DoubleSide}), M_TIGE = new THREE.MeshStandardMaterial({color: "#2a2018"}), M_CACHE = new THREE.MeshStandardMaterial({color: "#e2cea2", roughness: 0.92});
// ---------------------------------------------------------------- 36 : par l'entrebâillement, Nao écrit
const N36 = (t: number) => ({nom: "Nao", tn: naoBandage({t}), t, p: Ch.nao, lacet: -22, vif: 0.6, parties: ["cou", "taille", "epaules"] as const, a: poser({...ECRIT,
	brasG: [46 + 4 * S(t * 13), -4 - 7 * S(t * 7), 56], cou: [12 + 4 * S(t * 2.9), 10 + 6 * S(t * 1.7), 7 * S(t * 2.3)], taille: [9 + 2 * S(t * 3), 3 * S(t * 2), 0]})});
const PLAN36: Plan = {
	n: "36", t: 68.03, lieu: "mvChambre", ecl: {...chambre(3), face: {c: "#ffd2a0", i: 5, az: 0, el: 6} as never}, rayon: 3, lp: (t) => ({porte: 2, bougie: vac(t), bougieP: [-2.65, 2.4, -2.5]}),
	cam: {de: [7.5, 4.8, 9.1], vers: [-1.1, 3.0, -0.3], fov: 32, av: 0.05}, sujet: () => [-1.35, 3.6, -0.8],
	jeu: ({t}) => {const m = mainDe(N36(t), 1); return (<><Pj {...N36(t)} expr="calme" />
		<group position={[m[0], m[1] + 0.3, m[2] + 0.12]} rotation={[0.3, 0, 0.55 + 0.08 * S(t * 17)]} scale={0.65}><mesh geometry={G_PLUME} material={M_PLUME} /><mesh geometry={G_TIGE} material={M_TIGE} /></group></>);},
};
// ---------------------------------------------------------------- 37 : le carnet, la plume trace le dernier nom
const Q37 = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(-0.97, 0.24, 0), new THREE.Vector3(0.24, 0.97, 0)));
const PLAN37: Plan = {
	n: "37", t: 69.88, lieu: "mvChambre", ecl: chambre(0), rayon: 1.5, lp: (t) => ({bougie: vac(t)}),
	cam: {de: [-1.05, 5.0, -0.66], vers: [-2.14, 2.6, -0.84], fov: 30, av: 0.05, zooms: [70.32]}, sujet: () => [-2.1, 2.65, -0.85],
	jeu: ({t}) => {
		const k = k01(t, 69.95, 71.05), z = ENCRE_Z(k), y = 2.624, ecrit = k < 1;
		const reste = ENCRE_Z(1) - 0.03;
		return (<>
			<group position={[-1.85, y + 0.09 + 0.25 * lis(k01(t, 71.05, 71.3)), z + 0.01]} quaternion={Q37} scale={0.17}><MainCube curl={0.72} pouce={0.7} peau={PEAU} toile="#e8e2d4" manche="#d9d0bc" /></group>
			{ecrit && <mesh geometry={G_CACHE} material={M_CACHE} position={[-2.028, y, (z + reste) / 2]} scale={[0.072, 1, Math.max(0.001, z - reste)]} receiveShadow />}
			<group position={[-2.03 + 0.008 * S(t * 41) * (ecrit ? 1 : 0), y + 0.035 + 0.25 * lis(k01(t, 71.05, 71.3)), z + 0.005 * S(t * 29)]} rotation={[0.2, 0, -0.95 + 0.05 * S(t * 17)]} scale={0.42}>
				<mesh geometry={G_TIGE} material={M_TIGE} />
				<mesh geometry={G_PLUME} material={M_PLUME} rotation={[0, 1.45, 0]} castShadow />
			</group>
		</>);
	},
};
// ---------------------------------------------------------------- 38 : son doigt glisse le long des noms
/** paume vers la page, doigts vers le début des noms (+z, à gauche de l'image), un peu piqués */
const Q38 = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, -0.14, 0.99), new THREE.Vector3(0, -0.99, -0.14)));
const PLAN38: Plan = {
	n: "38", t: 71.34, lieu: "mvChambre", ecl: chambre(0), rayon: 1.2, lp: (t) => ({bougie: vac(t)}),
	cam: {de: [-0.9, 4.4, 0.55], vers: [-2.35, 2.55, -0.82], fov: 24, av: 0.08}, sujet: () => [-2.4, 2.6, -0.8],
	jeu: ({t}) => {
		const k = lis(k01(t, 71.4, 72.65)), x = -2.75 + 0.66 * k;
		return (<group position={[x + 0.085, 2.73 + 0.012 * S(t * 23), -1.22]} quaternion={Q38} scale={0.22}>
			<MainCube index peau={PEAU} toile="#e8e2d4" manche="#d9d0bc" pouce={0.5} />
		</group>);
	},
};
// ---------------------------------------------------------------- 39 : les veines montent vers son cœur, vers son cou
const veines = (t: number) => 0.55 + 0.25 * k01(t, 72.8, 74.5);
const N39 = (t: number) => ({nom: "Nao", tn: naoBandage({t}), t, p: [0, 0, 0] as V3, lacet: 26, vif: 0.45, a: poser({brasD: [6, 26, 20], brasG: [5, 9, 12],
	taille: [-3 + 2 * S(t * 3.4), 0, 6], cou: [-3 - 3 * S(t * 2.4), 12 + 4 * S(t * 1.6), -3 + 3 * S(t * 2)], epaules: [0, 0.05 * Math.max(0, S(t * 5)), 0]})});
const PLAN39: Plan = {
	n: "39", t: 72.77, lieu: "mvCercle", ecl: {...ECL_MV.chambre, flouFond: 5, face: {c: "#ffe4d0", i: 10, az: 6, el: 2} as never}, rayon: 1.5, lp: () => ({plaques: false, foule: false}),
	cam: cadre([-0.4, 3.85, 0.4], 4.2, {az: -10, el: 3, fov: 24, fy: 0.47, av: 0.075}), sujet: () => [-0.7, 3.4, 0.4],
	jeu: ({t}) => (<><Pj {...N39(t)} expr="douleur" /><Veines r={N39(t)} k={0.12 + 0.88 * k01(t, 72.8, 74.45)} /></>),
};
// ---------------------------------------------------------------- 40 : il tousse, se plie, cache son bras ; la flamme vacille
const TOUX = [74.85, 75.35];
const toux = (t: number) => TOUX.reduce((s, tc) => s + (t > tc ? Math.exp(-(t - tc) * 9) * Math.min(1, (t - tc) * 18) : 0), 0);
const N40 = (t: number) => {
	const k = toux(t), c = lis(k01(t, 75.6, 76.0));
	return {nom: "Nao", tn: naoBandage({t, veines: 0.8}), t, p: Ch.nao, lacet: 24, vif: 0.5, parties: ["cou", "epaules"] as const, a: poser({...ASSIS,
		brasG: [118 - 62 * c, -58 + 22 * c, 122 - 46 * c], brasD: [50 - 30 * c, -10 - 30 * c, 76 + 30 * c, -40 * c], taille: [4 + 18 * k + 5 * c, 4 * S(t * 3), -10 * c], cou: [-2 + 20 * k, -14 * c, 6 * S(t * 4) + 8 * k], epaules: [0, 0.2 * k, 0]})};
};
const PLAN40: Plan = {
	n: "40", t: 74.69, lieu: "mvChambre", ecl: {...chambre(3), face: {c: "#ffdcc0", i: 4, az: 0, el: 6} as never}, rayon: 2.5, lp: (t) => ({porte: 0.2, bougie: cl(vac(t) - 0.55 * toux(t) - 0.2 * Math.max(0, S(t * 31)) * toux(t), 0.25, 1)}),
	cam: cadre([Ch.nao[0], 3.3, Ch.nao[2]], 5.0, {az: 10, el: 5, fov: 50, fy: 0.42, av: 0.06, chocs: TOUX}), sujet: () => [Ch.nao[0], 3.6, Ch.nao[2]],
	jeu: ({t}) => (<Pj {...N40(t)} expr={[[0, "douleur"], [75.7, "triste"]]} sq={1 + TOUX.reduce((s, tc) => s + rebondSq(t, tc, -0.06), 0)} />),
};
void mainDe;

export const PLANS_A5: Plan[] = [PLAN35, PLAN36, PLAN37, PLAN38, PLAN39, PLAN40];
