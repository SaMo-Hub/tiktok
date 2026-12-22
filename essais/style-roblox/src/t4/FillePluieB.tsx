// « La fille qui arrête la pluie » : lot B (plans 18a à 36b, lignes 18 à 36). Voir FillePluieCommun.tsx pour le format.
// Repères `FP` (monde). Contrôle chiffré des corps : outils/controle_fille_pluie_b.sh. Aucune géométrie ni texture à l'image.
import React from "react";
import * as THREE from "three";
import {Angles4} from "./Perso4";
import {Partie} from "./Anim4";
import {V3} from "./Decor4";
import {FP} from "./LieuFillePluie";
import {GouttesTombent, GouttesPerlent} from "./AccessoiresFillePluie";
import {CHUTE_VENTRE, FILLETTE, MALO, MALO_SANS_SAC, NAO, PAPA, SAUVETEUR, SORA, SORA_PRAIRIE, soraEau, voisin} from "./TroupeFillePluie";
import {GoutteChute} from "../../../../bibliotheque/three/effets/Eclaboussure";
import {NuagesVolume} from "../../../../bibliotheque/three/decors/NuagesVolume";
import {memoM} from "./AccessoiresPont";
import {matUni} from "./Mat4";
import {Balcon, EcranSuppression, FenetrePluie, Flaquette, HorlogeFloue, Larme, SansPoignees, Triptyque, VentChute, arrondi, boite} from "./FillePluieBObjets";
import {Ac, Acteur, L, M, Plan, act, add, cl, k01, lis, mix3, mx, passe, paume, pose, rad, melanger, tendre, visage, os, T_FIN} from "./FillePluieCommun";

const TR = FP.train.O, S = FP.salon.O, I = FP.inondee.O, T = FP.toit, C = FP.ciel.O, R = FP.triptyque.rues[0];
const sin = Math.sin, cos = Math.cos;
const vers = (a: V3, b: V3) => (Math.atan2(b[0] - a[0], b[2] - a[2]) * 180) / Math.PI;
const tr = (p: V3): V3 => add(TR, p), sa = (p: V3): V3 => add(S, p), ci = (p: V3): V3 => add(C, p), toit = (p: V3): V3 => add(T.O, p);
/** trajectoire par instants [t, point], adoucie */
const chemin = (t: number, cles: [number, V3][]): V3 => {
	let p = cles[0][1];
	for (let i = 1; i < cles.length; i++) p = mix3(p, cles[i][1], passe(t, cles[i - 1][0], cles[i][0]));
	return p;
};
const pente = (t: number, cles: [number, number][]): number => {let v = cles[0][1]; for (let i = 1; i < cles.length; i++) v = mx(v, cles[i][1], passe(t, cles[i - 1][0], cles[i][0])); return v;};
const P = (...p: Partie[]) => p;
const assisA = (plus: Angles4): Angles4 => ({...pose("assis", 0, {sol: false}), ...plus});

// ---------------------------------------------------------------- instants (débuts de plans, au début d'un mot)
export const T18A = L(18) - 0.05, T18B = M(18, "Et") - 0.04, T19A = L(19) - 0.06, T19B = M(19, "Je") - 0.06, T20A = L(20) - 0.06, T20B = M(20, "Et") - 0.05;
export const T21A = L(21) - 0.06, T21B = M(21, "Le") - 0.06, T22A = L(22) - 0.06, T22B = M(22, "descendre") - 0.06;
export const T23A = L(23) - 0.06, T24A = L(23, 1) + 0.03, T25A = M(25, "ville") - 0.04, T25B = M(25, "La") - 0.05;
export const T26A = L(26) - 0.06, T27A = L(27) - 0.06, T27B = M(27, "et") - 0.07;
export const T28A = L(28) - 0.06, T28B = M(28, "au") - 0.16, T28C = M(28, "Le", 0, 1) - 0.04, T28D = M(28, "Et") - 0.06;
export const T29A = L(29) - 0.06, T30A = L(30) - 0.06, T31A = L(31) - 0.07, T31B = M(31, "dans") - 0.04;
export const T32A = L(32) - 0.07, T32B = M(32, "Et") - 0.04, T32C = M(32, "tu", 0, 1) - 0.05;
export const T33A = L(33) - 0.05, T34A = L(34) - 0.05, T35A = L(35) - 0.05, T36A = L(36) - 0.5, T36B = M(36, "n'importe") - 0.04;

// ================================================================ le train (18 à 20) : Sora à droite de l'image (z −2,15), Malo à gauche
const SX = FP.train.sieges[0][0] - TR[0];
/** places et cibles des mains du train (réglées par outils/opti_fille_pluie_18.ts : aucun bras ne traverse, seule la main de Malo entre dans la main d'eau) */
export const K18 = {zS: -2.43, zM: 2.55, PS: [-2.33, 2.68, -0.69] as V3, PM0: [-2.12, 2.62, 1.09] as V3, PM1: [-2.29, 2.6, 0.33] as V3, PM2: [-2.1, 2.55, -0.34] as V3, PM3: [-2.1, 2.71, 0.64] as V3};
const SORA_TR: V3 = [SX, 0, -2.35], MALO_TR: V3 = [SX, 0, 2.35];
const PS = tr([-2.55, 2.6, -0.65]);                                  // main d'eau de Sora (19a)
const CHEST = tr([-2.45, 3.0, -1.85]);                             // main d'eau levée devant la poitrine
export const kEau = (t: number) => 0.3 * passe(t, T18B + 0.02, M(18, "passent") + 0.05);
export const sora18 = (t: number): Acteur => {
	const peche = passe(t, M(18, "passent") - 0.02, M(18, "travers") + 0.1);
	return tendre(act("Sora", t, soraEau(kEau(t), t), {pos: tr([SX, 0, K18.zS]), lacet: 90, parties: P("cou", "taille", "epaules"), vif: 1.0,
		expr: [[0, "sourire"], [M(18, "passent") + 0.02, "surpris"], [M(18, "travers") + 0.25, "triste"]],
		regard: [-0.35 * passe(t, T18A, T18A + 0.8), -0.4 * peche],
		a: assisA({taille: [2 + 3 * peche, mx(10, 17, peche), 0], cou: [mx(3, 15, peche), mx(-16, -24, passe(t, T18A, T18A + 1.2)), mx(3, 9, peche)], brasD: [30, 8, 40], brasG: [30, 14, 25]})}), -1, tr(K18.PS));
};
export const malo18 = (t: number): Acteur => {
	const PM0 = tr(K18.PM0), PM1 = tr(K18.PM1), PM2 = tr(K18.PM2), PM3 = tr(K18.PM3);
	const cible = chemin(t, [[M(18, "prends") - 0.15, PM0], [M(18, "Sora") + 0.35, PM1], [T18B + 0.25, PM1], [M(18, "travers") + 0.05, PM2], [M(18, "travers") + 0.55, PM2], [T19A + 0.1, PM3]]);
	const s = passe(t, M(18, "passent"), M(18, "travers") + 0.1);
	return tendre(act("Malo", t, MALO_SANS_SAC, {pos: tr([SX, 0, K18.zM]), lacet: 90, parties: P("cou", "taille", "epaules"), vif: 1.0,
		expr: [[0, "gene"], [M(18, "Sora") - 0.1, "sourire"], [M(18, "passent") + 0.05, "surpris"], [M(18, "travers") + 0.12, "choque"]],
		regard: [0.35, -0.5 * passe(t, M(18, "prends") - 0.2, M(18, "main") + 0.2)],
		a: assisA({taille: [mx(2, 7, s), mx(-9, -18, passe(t, T18A, M(18, "Sora") + 0.3)), 0], cou: [mx(4, 15, s), mx(8, 17, passe(t, T18A, T18A + 1.0)), mx(-3, -8, s)], brasD: [30, 14, 25], brasG: [28, 2, 52, 30, 10]})}), 1, cible);
};
const CoussinTrain: React.FC<{p: V3}> = ({p}) => <group position={p}>
	<SansPoignees />
	<mesh geometry={boite(1.15, 0.62, 1.5)} material={matUni("#8a3a4a", 0.95)} castShadow receiveShadow />
	<mesh geometry={boite(1.19, 0.08, 1.54)} material={matUni("#e0b060", 0.9)} />
</group>;
/** reflets de la ville qui passent */
const Reflets: React.FC<{t: number; p?: V3; i?: number}> = ({t, p = TR, i = 34}) => {const u = (t * 0.75) % 1; return <pointLight position={add(p, [0.8, 5.2, mx(7, -7, u)])} color={Math.floor(t * 0.75) % 2 ? "#ffb060" : "#70b8ff"} intensity={i * sin(Math.PI * u)} distance={11} decay={2} />;};
/** gouttes qui giclent de la main d'eau */
const Jaillit: React.FC<{p: V3; age: number; s?: number}> = ({p, age, s = 1}) => age < 0 || age > 0.75 ? null : <>{[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
	const an = i * 2.4, v = 1.4 + 0.5 * (i % 3), vy = 2.2 + 0.7 * ((i * 2) % 3);
	const x = p[0] + cos(an) * v * age * 0.7, z = p[2] + sin(an) * v * age * 0.7, y = p[1] + vy * age - 7 * age * age;
	return <GoutteChute key={i} p={[x, z]} y={y} r={s * (0.085 - 0.06 * age) * (1 + 0.3 * (i % 2))} etire={0.4} t={age + i} />;
})}</>;

/** plouf : couronne de grosses gouttes qui jaillit de la flaque et retombe (sans nappe) */
const Plouf: React.FC<{p: V3; age: number}> = ({p, age}) => age < 0 || age > 1.4 ? null : <>{Array.from({length: 24}, (_, i) => {
	const an = i * 2.4, v = 1.3 + 0.55 * (i % 4), vy = 4.5 + 1.2 * ((i * 3) % 4);
	const x = p[0] + cos(an) * (0.5 + v * age), z = p[2] + sin(an) * (0.5 + v * age), y = p[1] + vy * age - 7 * age * age;
	return y < p[1] - 0.05 ? null : <GoutteChute key={i} p={[x, z]} y={y} r={(0.26 - 0.1 * age) * (1 + 0.35 * (i % 3) * 0.5)} etire={0.6} t={age + i} />;
})}</>;

export const sora19 = (t: number): Acteur => {
	const leve = passe(t, T19A + 0.02, M(19, "prie") + 0.1), mouille = passe(t, M(19, "change") - 0.2, M(19, "eau") + 0.2);
	return tendre(act("Sora", t, soraEau(0.3, t), {pos: tr(SORA_TR), lacet: 90, qui: "sora", parties: P("cou", "taille", "epaules"), vif: 1.0, humeur: "triste",
		expr: [[0, "triste"], [M(19, "change") - 0.05, "malheureux"]], regard: [0.1, -0.75 + 0.2 * mouille],
		a: assisA({taille: [6, 3, 0], cou: [mx(8, 19, leve), mx(-2, -12, leve), 6 + 2 * sin(t * 1.4)], brasD: [mx(30, 48, leve), mx(8, -6, leve), mx(40, 80, leve)], brasG: [28, 12, 28]})}), -1, mix3(PS, CHEST, leve));
};
export const sora19b = (t: number): Acteur => {
	const tourne = passe(t, T19B + 0.05, M(19, "quoi") + 0.1);
	return tendre(act("Sora", t, soraEau(0.3, t), {pos: tr(SORA_TR), lacet: 90, qui: "sora", parties: P("cou", "taille", "epaules"), vif: 1.0, humeur: "triste",
		expr: [[0, "triste"], [M(19, "Malo") - 0.15, "malheureux"]], regard: [-0.35 * tourne, -0.45 + 0.5 * tourne],
		a: assisA({taille: [6 - 3 * tourne, 4 * tourne, -5 * tourne], cou: [mx(-4, -8, tourne), mx(-14, -46, tourne), mx(6, 10, tourne)], brasD: [34, 2, 50], brasG: [28, 12, 28]})}), -1, mix3(add(CHEST, [0.45, -1.75, 0]), add(CHEST, [0.35, -1.85, -0.05]), tourne));
};
const coeur = (f: Acteur): V3 => {const v = new THREE.Vector3(0.05, 1.0, 1.05).applyMatrix4(os(f).haut); return [v.x, v.y, v.z];};
export const sora20 = (t: number): Acteur => {
	const hoche = (a: number) => sin(Math.PI * k01(t, a, a + 0.45));
	const h = hoche(M(20, "promettre") - 0.05) + 0.8 * hoche(M(20, "jamais") - 0.08) + 0.6 * hoche(M(20, "prier") - 0.02);
	const f = act("Sora", t, soraEau(0.3, t), {pos: tr(SORA_TR), lacet: 90, parties: P("cou", "taille", "epaules"), vif: 1.0, humeur: "triste",
		expr: [[0, "triste"], [M(20, "jamais") + 0.1, "emu"]], regard: [-0.3, 0.05 - 0.4 * h],
		a: assisA({taille: [2 + 3 * h, 4, -4], cou: [-4 + 13 * h, -36, 5], brasD: [34, -12, 100, 40, 0], brasG: [28, 12, 28]})});
	return tendre(f, -1, coeur(f));
};
export const malo20 = (t: number): Acteur => {
	const av = passe(t, M(20, "tu") - 0.1, M(20, "promettre") + 0.2);
	return act("Malo", t, MALO_SANS_SAC, {pos: tr(MALO_TR), lacet: 90, parties: P("cou", "taille", "epaules"), vif: 1.0, humeur: "tendu",
		expr: [[0, "determine"], [M(20, "jamais") - 0.05, "triste"]], regard: [0.45, -0.1],
		a: assisA({taille: [mx(3, 13, av), -6 - 3 * av, 0], cou: [mx(4, 8, av) + 3 * sin(Math.PI * k01(t, M(20, "plus"), M(20, "plus") + 0.6)), mx(26, 36, av), -5], brasD: [30, 14, 25], brasG: [mx(30, 44, av), 8, mx(30, 55, av)]})});
};

// ================================================================ le salon (23 à 28)
export const SORA_F: V3 = [6.35, 0, -1.3];
export const sora23 = (t: number): Acteur => {
	const pas = passe(t, M(23, "le") - 0.2, M(23, "disparu"));
	return act("Sora", t, soraEau(0.6, t), {pos: sa(SORA_F), lacet: -66 - 8 * pas, qui: "sora", parties: P("cou", "taille", "epaules", "jambeD", "jambeG"), vif: 1.1, humeur: "triste",
		expr: [[0, "triste"], [M(23, "passé") - 0.1, "peur"], [M(23, "disparu") - 0.1, "malheureux"]], regard: [0.1 * pas, -0.35 * (1 - pas)],
		a: {taille: [mx(7, 2, pas), 2 * sin(t * 1.2), 4 * pas], cou: [mx(5, -5, pas) + 2 * sin(t * 1.7), 4, mx(7, 3, pas)], brasD: [mx(30, 40, pas), 6, mx(66, 56, pas), 20], brasG: [mx(24, 34, pas), 6, mx(56, 66, pas), 20]}});
};
export const malo24 = (t: number): Acteur => {
	const u = passe(t, T24A, M(24, "Quoi") + 0.25);
	return act("Malo", t, MALO_SANS_SAC, {pos: sa([-2.05, 0, -3.55]), lacet: 38, qui: "narr", parties: P("cou", "taille"), vif: 1.0, humeur: "attentif",
		expr: [[0, "surpris"], [M(24, "Quoi") + 0.28, "peur"]], regard: [0.2, 0.15],
		a: assisA({taille: [mx(0, 14, u), 0, 0], cou: [mx(8, -6, u), mx(-2, 8, u), -5 * u], brasD: [30, 10, 35], brasG: [52, 10, 35]})});
};
export const sora25 = (t: number): Acteur => {
	const u = passe(t, M(25, "disparaîtrai") - 0.25, M(25, "disparaîtrai") + 0.3), v = passe(t, M(25, "moi") - 0.2, M(25, "aussi") + 0.2);
	return act("Sora", t, soraEau(0.62, t), {pos: sa(SORA_F), lacet: -79, qui: "sora", parties: P("cou", "taille", "epaules"), vif: 1.0, humeur: "triste",
		expr: [[0, "triste"], [M(25, "tant") - 0.1, "malheureux"], [M(25, "moi") - 0.05, "emu"]], regard: [0.05 * v, mx(-0.45, 0.1, u)],
		a: {taille: [mx(3, 1, u), 0, 0], cou: [mx(1, -5, u), mx(8, -4, u), mx(7, 4, v)], brasD: [22, -4, 70, 30], brasG: [22, -4, 70, 30]}});
};
export const malo26 = (t: number): Acteur => {
	const u = passe(t, M(26, "ne") - 0.1, M(26, "pas") + 0.25), a0 = assisA({brasD: [30, 10, 35], brasG: [52, 10, 35]});
	const a = melanger(a0, {jambeD: [0, 0], jambeG: [0, 0], brasD: [8, 10, 14], brasG: [8, 10, 14]}, u), penche = sin(Math.PI * u);
	return act("Malo", t, MALO_SANS_SAC, {pos: sa([-2.05, 0, mx(-3.55, -2.05, lis(k01(u, 0, 0.8)))]), lacet: 36, qui: "narr", parties: P("cou"), vif: 1.0, humeur: "tendu",
		expr: [[0, "peur"], [M(26, "Je") + 0.02, "determine"], [M(26, "faire") - 0.05, "colere"]], regard: [0.15, 0.1],
		a: {...a, taille: [18 * penche, 0, 0], cou: [-4 - 8 * penche + 6 * passe(t, M(26, "faire") - 0.1, M(26, "faire") + 0.3), 6, 0]}});
};
/** 27 : côte à côte sur le canapé, sa main sur ce qui reste de la main de Sora, posée sur un coussin */
export const K27 = {x: 2.24, bS: [40, 13, 27] as number[], bM: [35, 8, 35] as number[], S: [0.22, 2.48, -2.6] as V3, M: [-0.43, 2.6, -2.33] as V3};
export const sora27 = (t: number): Acteur => {
	const u = passe(t, T27A, M(27, "qui") + 0.3);
	return tendre(act("Sora", t, soraEau(0.85, t), {pos: sa([K27.x, 0, -3.55]), lacet: -8, parties: P("cou", "taille", "epaules"), vif: 0.9, humeur: "las",
		expr: [[0, "triste"], [M(27, "pour") - 0.1, "fermes"]], regard: [-0.2, -0.7],
		a: assisA({taille: [mx(4, 9, u), mx(5, 9, u), 0], cou: [mx(2, 9, u), mx(-4, -10, u), mx(5, 11, u) + 2 * sin(t * 1.1)], brasD: [30, 0, 40], brasG: [...K27.bS] as V3})}), -1, sa(K27.S));
};
export const malo27 = (t: number): Acteur => {
	const pose0 = passe(t, T27A, M(27, "tiens") + 0.2), c = passe(t, M(27, "tu", 0, 0) - 0.1, M(27, "tiens") + 0.4);
	return tendre(act("Malo", t, MALO_SANS_SAC, {pos: sa([-K27.x, 0, -3.55]), lacet: 8, parties: P("cou", "taille", "epaules"), vif: 0.9, humeur: "triste",
		expr: [[0, "determine"], [M(27, "qui") - 0.05, "triste"], [M(27, "prier") - 0.1, "tendre"]], regard: [0.45, -0.25],
		a: assisA({taille: [mx(2, 9, c), mx(-4, -9, c), 0], cou: [mx(-4, 1, c), mx(16, 26, c), -6 * c], brasD: [...K27.bM] as V3, brasG: [34, 0, 45]})}), 1, mix3(add(sa(K27.M), [-0.55, 0.55, -0.1]), sa(K27.M), pose0));
};
const CoussinSalon: React.FC = () => <group position={sa([0, 1.73, -3.25])}>
	<mesh geometry={arrondi(1.25, 0.62, 1.55, 0.2)} material={matUni("#e0a83a", 0.95)} castShadow receiveShadow />
</group>;
export const malo27b = (t: number): Acteur => {
	const tete = pente(t, [[T27B, 4], [M(27, "rester") - 0.1, 11], [M(27, "rester") + 0.45, 3], [M(27, "éveillé") + 0.1, 8], [T28A, 16]]);
	return act("Malo", t, MALO_SANS_SAC, {pos: sa([-K27.x, 0, -3.55]), lacet: 8, parties: P("cou"), vif: 0.45, humeur: "las",
		expr: [[0, "surpris"], [M(27, "essaies") + 0.12, "endormi"], [M(27, "rester"), "fermes"], [M(27, "rester") + 0.32, "surpris"], [M(27, "éveillé") - 0.12, "endormi"], [M(27, "éveillé") + 0.42, "fermes"]],
		ouverts: true, regard: [0, -0.1],
		a: assisA({taille: [2, -3, 0], cou: [tete, 6, -3], brasD: [30, 10, 30], brasG: [30, 10, 30]})});
};
export const malo28a = (t: number): Acteur => {
	const u = passe(t, T28A, M(28, "te") + 0.2), v = passe(t, M(28, "te") - 0.05, M(28, "réveilles") + 0.3);
	return act("Malo", t, MALO_SANS_SAC, {pos: sa([-1.75, 0, -3.55]), lacet: 8, parties: P("cou", "taille"), vif: 1.0, humeur: "calme",
		expr: [[0, "fermes"], [M(28, "tu") - 0.15, "endormi"], [M(28, "te") + 0.05, "surpris"]], regard: [0.7 * v, 0],
		a: assisA({taille: [mx(12, -3, u), mx(-9, 3, u), 0], cou: [mx(14, -6, u), mx(-4, 30, v), mx(-12, 0, u)], brasD: [mx(46, 60, sin(Math.PI * u)), 2, 36], brasG: [30, 4, 30]})});
};
export const malo28c = (t: number): Acteur => {
	const u = passe(t, M(28, "Le") + 0.1, M(28, "pièce"));
	return act("Malo", t, MALO_SANS_SAC, {pos: sa([-0.8, 0, -1.9]), lacet: mx(-22, -48, u), parties: P("cou", "taille", "epaules"), vif: 1.1, humeur: "calme",
		expr: [[0, "surpris"], [M(28, "soleil") + 0.1, "emu"]], regard: [0.1, 0.45 * u],
		a: {jambeD: [-3, 0, 0, 3], jambeG: [4, 0, 0, 3], taille: [mx(8, -5, u), 0, mx(-8, 6, u)], cou: [mx(6, -15, u), mx(-16, 8, u), 0], brasD: [mx(6, 18, u), 12, mx(10, 22, u)], brasG: [6, mx(8, 16, u), 12]}});
};
export const malo28d = (t: number): Acteur => {
	const leve = passe(t, T28D + 0.02, M(28, "main") + 0.2), v = passe(t, M(28, "dégouline") - 0.1, M(28, "d'eau") + 0.2);
	const f = act("Malo", t, {...MALO_SANS_SAC, extraMainD: <GouttesPerlent t={t} n={9} />}, {pos: sa([-0.8, 0, -1.9]), lacet: 62, parties: P("cou", "taille", "epaules"), vif: 1.0, humeur: "triste",
		expr: [[0, "surpris"], [M(28, "vide") - 0.05, "choque"], [M(28, "d'eau") - 0.05, "malheureux"]], regard: [-0.25, -0.75],
		a: {taille: [mx(2, 7, v), 0, 0], cou: [mx(8, 19, leve), mx(-4, -13, leve), 4], brasD: [mx(20, 55, leve), -10, mx(30, 90, leve), 30], brasG: [6, 10, 14]}});
	const base = new THREE.Vector3(-0.55, 1.15, 1.45).applyMatrix4(os(f).haut);
	return tendre(f, -1, [base.x, base.y - 0.45 * (1 - leve), base.z]);
};

// ================================================================ le toit au soleil (29 à 32)
export const NAO29: V3 = toit([-3.2, 0, -1.2]);
export const nao29 = (t: number): Acteur => {
	const cri = passe(t, M(29, "Je") - 0.15, M(29, "trouvée") + 0.05);
	const f = act("Nao", t, NAO, {pos: NAO29, lacet: vers(NAO29, T.porte), qui: "nao", gain: 1.4, parties: P("cou", "taille"), vif: 1.1, humeur: "joyeux",
		expr: [[0, "surpris"], [M(29, "Malo"), "cri"], [M(29, "trouvée") + 0.35, "surpris"]],
		a: {taille: [mx(-4, 9, sin(Math.PI * k01(t, T29A, M(29, "Je")))) - 4 * cri, 0, 3 * sin(t * 2.1)], cou: [mx(-2, -9, cri), 3 * sin(t * 3), 0], brasD: [70, 20, 100], brasG: [mx(40, 150, cri) + 8 * sin(t * 9) * cri, mx(14, 44, cri), mx(60, 20, cri)], jambeD: [-4, 0], jambeG: [7, 0]}});
	const m = os(f).tete, pt = new THREE.Vector3(-0.85, -0.5, 0.85).applyMatrix4(m);
	return tendre(f, -1, [pt.x, pt.y, pt.z]);
};
export const NAO30: V3 = toit([0, 0, -7.25]);
export const nao30 = (t: number): Acteur => {
	const leve = passe(t, M(30, "à", 0, 1) - 0.2, M(30, "flaque") - 0.1), montre = passe(t, M(30, "flaque") - 0.15, M(30, "sous") + 0.2);
	const g = pose("aGenoux", t, {sol: true}) as Angles4;
	return act("Nao", t, NAO, {pos: NAO30, lacet: mx(0, 8, leve), parties: P("cou", "taille"), vif: 1.0, humeur: "attentif",
		expr: [[0, "surpris"], [M(30, "même") - 0.1, "peur"]], regard: [0.3 * leve, mx(-0.8, 0.05, leve) - 0.5 * montre],
		a: {...g, taille: [mx(24, 6, leve) + 6 * montre, 0, 0], cou: [mx(18, -8, leve) + 14 * montre, mx(0, 16, leve) * (1 - montre), 0], brasD: [mx(20, 42, montre), 8, mx(26, 14, montre)], brasG: [18, 12, 30]}});
};
export const malo30 = (t: number): Acteur => {
	const arrive = T30A + 1.45, u = k01(t, T30A - 0.2, arrive), e = 1 - (1 - u) * (1 - u);
	const p = mix3(toit([4.3, 0, 3.6]), toit([2.75, 0, -4.6]), e), stop = passe(t, arrive - 0.35, arrive + 0.15);
	const a = melanger(pose("marcher", t * 0.9, {sol: false}), {jambeD: [-6, 6], jambeG: [8, 4], brasD: [10, 12, 30], brasG: [10, 12, 30], taille: [10, 0, 0]}, stop);
	return act("Malo", t, MALO_SANS_SAC, {pos: p, lacet: vers(toit([4.3, 0, 3.6]), toit([2.75, 0, -4.6])) * (1 - stop) + vers(toit([2.75, 0, -4.6]), NAO30) * stop, parties: P("cou"), vif: 1.0, humeur: "nerveux",
		expr: "surpris", a});
};
export const SORA_FLAQUE = (t: number): Acteur => act("SoraP", t, SORA_PRAIRIE, {pos: [0, 0, 0], lacet: 0, parties: P("cou", "taille", "racine", "epaules"), vif: 1.3, humeur: "las",
	expr: [[0, "triste"], [M(31, "Seule") + 0.2, "calme"]], regard: [0, 0.35],
	a: {cou: [-14 + 3 * sin(t * 1.4), 2 * sin(t * 0.9), 5 * sin(t * 1.1)], taille: [-2, 2.5 * sin(t * 1.6), 3 * sin(t * 1.2)], brasD: [8 + 5 * sin(t * 1.6), 16, 16], brasG: [8 - 5 * sin(t * 1.6), 16, 16]}});
export const malo31b = (t: number): Acteur => {
	const u = passe(t, T31B + 0.15, T31B + 0.75);
	return act("Malo", t, MALO_SANS_SAC, {pos: toit([0, 0, -2.0]), lacet: 180, parties: P("cou"), vif: 0.6, humeur: "attentif",
		expr: [[0, "surpris"], [T31B + 0.55, "determine"]], regard: [0, mx(-0.55, -0.05, u)], a: {cou: [mx(15, 4, u), 0, mx(5, 0, u)], taille: [8 - 3 * u, 0, 0], brasD: [6, 8, 10], brasG: [6, 8, 10]}});
};
/** plongeon tête la première : élan, saut, entrée dans la flaque (la dalle cache ce qui passe « sous l'eau ») */
export const T_PLOUF = M(32, "centimètres") - 0.12;
export const malo32a = (t: number): Acteur => {
	const t0 = M(32, "plonges") + 0.1;
	const elan = sin(Math.PI * k01(t, T32A, t0 + 0.08));
	const tete = passe(t, t0, T_PLOUF - 0.05);
	const z = pente(t, [[t0, -1.5], [t0 + 0.55, -3.0], [T_PLOUF + 0.1, -3.9]]) - 0.55 * passe(t, T_PLOUF + 0.1, T_PLOUF + 0.9);
	const dy = pente(t, [[T32A, 0], [t0, -0.35], [t0 + 0.5, 3.1], [T_PLOUF, 0.4]]) - 5.4 * passe(t, T_PLOUF, T_PLOUF + 0.95);
	const bras = pente(t, [[T32A, 10], [t0 - 0.05, -45], [t0 + 0.55, 160], [T_PLOUF, 176]]);
	return act("Malo", t, MALO_SANS_SAC, {pos: toit([0, 0, z]), lacet: 180, parties: P("cou"), vif: 0.8, humeur: "tendu",
		expr: [[0, "determine"], [T_PLOUF - 0.3, "fermes"]],
		a: {racine: [dy, 162 * tete, 0], taille: [22 * elan - 4 * tete, 0, 0], cou: [-22 * tete, 0, 0], brasD: [bras, 6, mx(12, 4, tete)], brasG: [bras, 6, mx(12, 4, tete)],
			jambeD: [-28 * elan + 8 * tete * sin(t * 14), 45 * elan + 8 * tete], jambeG: [-18 * elan - 8 * tete * sin(t * 14), 36 * elan + 8 * tete]}});
};
export const NAO32: V3 = toit([-4.3, 0, -1.2]);
export const nao32 = (t: number): Acteur => {
	const r = passe(t, T_PLOUF - 0.05, T_PLOUF + 0.3), pas = passe(t, T_PLOUF, T_PLOUF + 0.55);
	return act("Nao", t, NAO, {pos: add(NAO32, [-0.9 * pas, 0, 0.4 * pas]), lacet: 118, parties: P("cou"), vif: 1.0, humeur: "nerveux",
		expr: [[0, "peur"], [T_PLOUF - 0.05, "choque"]], regard: [0, -0.4],
		a: {taille: [mx(8, -16, r), 0, 0], cou: [mx(8, -2, r), 0, 0], brasD: [mx(20, 100, r), mx(10, 34, r), mx(40, 70, r)], brasG: [mx(20, 100, r), mx(10, 34, r), mx(40, 70, r)], jambeD: [30 * sin(Math.PI * pas), 30 * sin(Math.PI * pas)], jambeG: [-6 * r, 0]}});
};

// ================================================================ au-dessus des nuages (32b à 36b)
const MALO_V = {...MALO_SANS_SAC, flotte: 0.9};
/** hauteur de Malo (repère de l'îlot) pendant la chute */
export const chuteY = (t: number) => pente(t, [[T32B, 19], [T32B + 0.55, 23]]) - 2.3 * Math.max(0, t - T32B - 0.45);
export const malo32b = (t: number): Acteur => {
	const plat = passe(t, T32B + 0.3, T32B + 1.05), agite = sin(t * 9) * 8, c = CHUTE_VENTRE;
	const a = melanger({brasD: [168, 14, 8], brasG: [168, 14, 8], jambeD: [4, 8, 0, 4], jambeG: [-6, 22, 0, 4], cou: [-12, 0, 0]}, c, plat);
	const bD = a.brasD as number[], bG = a.brasG as number[];
	return act("Malo", t, MALO_V, {pos: ci([0, chuteY(t), 6]), lacet: 0, parties: P("cou"), vif: 1.0, humeur: "nerveux",
		expr: [[0, "fermes"], [T32B + 0.22, "choque"], [M(32, "tu", 0, 1) + 0.6, "surpris"]],
		a: {...a, racine: [0, 76 * plat, 7 * sin(t * 2.6) * plat], cou: [mx(-6, -36, plat), 8 * sin(t * 1.9), 0], brasD: [bD[0] + agite * plat, bD[1], bD[2] + 6 * sin(t * 11) * plat] as never, brasG: [bG[0] - agite * plat, bG[1], bG[2] - 6 * sin(t * 11) * plat] as never}});
};
/** même chute, tête relevée vers la caméra (32c) */
export const malo32c = (t: number): Acteur => {const f = malo32b(t), c = f.a!.cou as number[]; return {...f, a: {...f.a, cou: [-66, c[1], c[2]]}};};
export const soraIlot = (t: number, o: Partial<Acteur> = {}): Acteur => act("Sora", t, SORA_PRAIRIE, {pos: ci([0, 0, 0]), lacet: 0, parties: P("cou", "taille", "epaules", "racine"), vif: 1.1, humeur: "attentif", ...o});
export const sora33 = (t: number): Acteur => {
	const u = passe(t, T33A, M(33, "tu") + 0.2);
	return soraIlot(t, {qui: "sora", expr: [[0, "surpris"], [M(33, "tu") - 0.05, "peur"]], regard: [0, 0.15 * u],
		a: {cou: [mx(2, -17, u), 0, 4], taille: [mx(0, -5, u), 2 * sin(t * 2), 0], brasD: [mx(8, 26, u), 8, mx(16, 60, u)], brasG: [8, 14, 18]}});
};
export const malo34 = (t: number): Acteur => {
	const tend = passe(t, M(34, "Je") - 0.1, M(34, "ramener") + 0.1), c = CHUTE_VENTRE;
	return act("Malo", t, MALO_V, {pos: ci([0, 9.2 - 1.3 * passe(t, T34A - 0.3, T35A + 0.3), mx(8, 6.6, passe(t, T34A - 0.3, T35A))]), lacet: 180, qui: "narr", parties: P("cou"), vif: 1.0, humeur: "tendu",
		expr: [[0, "determine"], [M(34, "ramener") - 0.05, "sourire"]], regard: [0, -0.15],
		a: {...c, racine: [0, mx(70, 62, tend), 4 * sin(t * 2.4)], cou: [-44 - 4 * tend, 0, 0], brasD: [mx(70, 160, tend), mx(40, 12, tend), mx(30, 6, tend)], brasG: [40 + 6 * sin(t * 9), 62, 24]}});
};
export const sora35 = (t: number): Acteur => {
	const bas = passe(t, M(35, "si") - 0.1, M(35, "reviens") + 0.1), lui = passe(t, M(35, "il") - 0.2, M(35, "s'arrêtera") + 0.2), main = passe(t, M(35, "plus") - 0.2, M(35, "pleuvoir"));
	const v = bas * (1 - lui);
	return soraIlot(t, {qui: "sora", humeur: "triste", expr: [[0, "peur"], [M(35, "reviens") - 0.1, "triste"], [M(35, "jamais") - 0.1, "malheureux"]], regard: [-0.4 * v, 0.45 * lui - 0.55 * v],
		a: {cou: [-14 + 30 * v, -30 * v, 6 - 4 * lui], taille: [-2 + 5 * v, 0, -5 * v], brasD: [14, 14, 26], brasG: [mx(12, 62, main), mx(12, 4, main), mx(20, 70, main)]}});
};
/** 36 : face à face, mains du côté du fond (z −) qui se rejoignent au-dessus de la mer de nuages */
export const K36 = 0.45;
export const T_MAINS = M(36, "plus") - 0.04;
const P36 = ci([2.22, 3.4, -1.3]);
const approche = (t: number) => passe(t, T36A - 0.05, T_MAINS);
export const sora36 = (t: number): Acteur => {
	const u = approche(t);
	return tendre(soraIlot(t, {lacet: 90, parties: P("cou", "taille", "epaules"), humeur: "calme", expr: [[0, "triste"], [M(36, "veux") - 0.05, "surpris"], [T_MAINS + 0.05, "emu"]], regard: [-0.2, 0.15],
		a: {cou: [-16, -22, 2], taille: [mx(2, 11, u), 0, mx(0, 8, u)], brasD: [10, 14, 20], brasG: [70, 0, 30]}}), 1, add(P36, [mx(-0.95, -K36, u), mx(-0.35, 0, u), 0]));
};
export const malo36 = (t: number): Acteur => {
	const u = approche(t), vol = 0.12 * sin(t * 2.2);
	return tendre(act("Malo", t, MALO_V, {pos: ci([mx(4.8, 4.06, u), mx(1.5, 0.85, u) + vol, 0]), lacet: -74, qui: "narr", parties: P("cou", "taille", "epaules"), vif: 1.0, humeur: "calme",
		expr: [[0, "determine"], [M(36, "plus") - 0.05, "tendre"], [T_MAINS + 0.1, "sourire"]], regard: [0.2, -0.1],
		a: {cou: [4, 16, -4], taille: [mx(6, 15, u), 0, mx(0, -8, u)], brasD: [70, 0, 30], brasG: [8, 12, 22], jambeD: [8 + 8 * sin(t * 2), 18, 0, 3], jambeG: [-10 - 8 * sin(t * 2), 34, 0, 3]}}), -1, add(P36, [mx(1.05, K36, u), mx(0.45, 0, u) + vol * (1 - u), 0]));
};
/** cumulus supplémentaires, plus contrastés, pour donner du relief à la mer de nuages */
const Cumulus: React.FC<{t: number}> = ({t}) => <NuagesVolume centre={[C[0], C[1] - 9, C[2]]} etendue={[560, 560]} epaisseur={5} n={34} taille={0.42} t={t} vitesse={1.2} seed={23} trous={[[0, 0, 22], [26.7, -10, 40]]} ombre="#8fa8d8" lueur="#ffffff" />;

// ================================================================ balcons des voisins (28b)
const VOIS: [number, number, number][] = [[5.0, -6, 1], [11.0, 0, 2], [5.0, 6, 3], [12.5, -10, 4], [4.6, -15, 5]];

// ================================================================ plans
const TRAIN_ECL = {etal: {expo: 1.12, sat: 0.18}};
const lieuTrain = (station: number) => ({zone: "train" as const, station});
const lieuToitSec = {zone: "toit" as const, sec: true};

export const PLANS_B: Plan[] = [
	// ------------------------------------------------ train
	{n: "18a", t: T18A, lum: "train", st: 1450, ecl: TRAIN_ECL,
		vue: {de: tr([4.5, 4.5, 0.2]), a: tr([4.05, 4.4, 0.1]), vers: tr([-3.2, 3.65, 0.05]), fov: 77}, lieu: lieuTrain(5), sujet: tr([-3.5, 4.4, 0]), rayon: 4,
		jeu: ({t}) => <><CoussinTrain p={tr([-2.75, 1.72, 0])} /><Ac {...sora18(t)} /><Ac {...malo18(t)} /></>},
	{n: "18b", t: T18B, lum: "train", st: 1450, ecl: TRAIN_ECL, zooms: [[M(18, "travers") - 0.05, 0.06]],
		vue: {de: tr([4.2, 4.5, -0.3]), a: tr([3.85, 4.4, -0.3]), vers: tr([-3.1, 3.55, 0.05]), fov: 76}, lieu: lieuTrain(5), sujet: tr([-3.0, 4.0, 0]), rayon: 3,
		jeu: ({t}) => <><CoussinTrain p={tr([-2.75, 1.72, 0])} /><Ac {...sora18(t)} /><Ac {...malo18(t)} />
			<Jaillit p={add(tr(K18.PS), [0, 0.25, 0])} age={t - (M(18, "passent") + 0.12)} />
			<Jaillit p={add(tr(K18.PS), [0.1, 0.1, 0.1])} age={t - (M(18, "travers") + 0.05)} s={0.8} />
			<pointLight position={add(tr(K18.PS), [1.2, 0.8, 0.3])} color="#9ad8ff" intensity={5 * passe(t, T18B + 0.1, M(18, "passent") + 0.2)} distance={4} decay={2} /></>},
	{n: "19a", t: T19A, lum: "train", st: 1430, ecl: TRAIN_ECL,
		vue: {de: tr([3.3, 4.75, 2.8]), a: tr([2.7, 4.6, 2.2]), vers: tr([-3.0, 4.05, -1.95]), fov: 36}, lieu: lieuTrain(6), sujet: tr([-3.3, 4.3, -2.1]),
		jeu: ({t}) => {const s = sora19(t), p = paume(s, -1); return <><SansPoignees /><Ac {...s} /><GouttesTombent p={[p[0], p[1] - 0.25, p[2]]} t={t} sol={1.5} n={5} r={0.055} />
			<Reflets t={t} p={[p[0] - 0.2, p[1] - 4.6, p[2]]} i={9} /></>;}},
	{n: "19b", t: T19B, lum: "train", st: 1430, ecl: TRAIN_ECL, kf: (k) => k,
		vue: {de: tr([-0.7, 4.9, 2.7]), a: tr([-1.0, 4.85, 2.1]), vers: tr([-3.45, 4.05, -2.25]), fov: 40}, lieu: lieuTrain(6), sujet: tr([-3.4, 4.45, -2.1]),
		jeu: ({t}) => {const s = sora19b(t), p = paume(s, -1); return <><SansPoignees /><Ac {...s} />
			<Ac {...act("Malo", t, MALO_SANS_SAC, {pos: tr(MALO_TR), lacet: 90, parties: P("cou", "taille"), vif: 0.9, expr: "triste", a: assisA({cou: [2, 24, 0], taille: [2, -4, 0]})})} />
			<GouttesTombent p={[p[0], p[1] - 0.25, p[2]]} t={t} sol={1.5} n={3} r={0.05} /></>;}},
	{n: "20a", t: T20A, lum: "train", st: 1490, ecl: TRAIN_ECL, kf: (k) => k,
		vue: {de: tr([3.3, 4.3, 0.25]), a: tr([2.8, 4.15, 0.05]), vers: tr([-2.0, 3.85, 0]), fov: 41}, lieu: lieuTrain(7), sujet: tr([-1.6, 3.9, 0]),
		jeu: ({t}) => {
			const app = M(20, "supprimé") + 0.12;
			const va = passe(t, T20A + 0.15, app), ret = passe(t, app + 0.18, app + 0.45), presse = passe(t, app - 0.03, app + 0.05) * (1 - ret);
			const cible: V3 = [(570 - 410) / 500, (700 - 1015) / 500, 0];
			const doigt: V3 = [mx(mx(0.75, cible[0], va), 0.8, ret), mx(mx(-1.3, cible[1], va), -1.35, ret), mx(mx(0.5, 0.02, va), 0.45, ret) - 0.04 * presse];
			return <group position={tr([-1.6, 3.88 + 0.03 * sin(t * 2), 0])} rotation={[0, rad(90), 0]} scale={mx(0.93, 1, passe(t, T20A, T20A + 0.2))}>
				<EcranSuppression k={passe(t, M(20, "le") - 0.22, M(20, "le") + 0.02)} presse={presse} doigt={doigt} /></group>;
		}},
	{n: "20b", t: T20B, lum: "train", st: 1450, ecl: TRAIN_ECL,
		vue: {de: tr([4.4, 4.7, -0.7]), a: tr([3.9, 4.6, -0.6]), vers: tr([-3.2, 3.8, -0.05]), fov: 70}, lieu: lieuTrain(8), sujet: tr([-3.4, 4.4, -1.6]), rayon: 3,
		jeu: ({t}) => <><Ac {...sora20(t)} /><Ac {...malo20(t)} /></>},
	// ------------------------------------------------ deux semaines de pluie
	{n: "21a", t: T21A, lum: "salonGris", st: 1450, kf: (k) => k,
		vue: {de: sa([-4.4, 4.55, -0.35]), a: sa([-4.85, 4.45, -0.85]), vers: sa([-5.2, 4.3, -5.9]), fov: 52},
		lieu: (t) => ({zone: "salon", moment: "gris", barres: Math.min(14, Math.floor(1 + 13.99 * k01(t, T21A + 0.12, M(21, "s'arrêter") + 0.25))), heure: 10 + (t - T21A) * 3}),
		sujet: sa([-5.4, 4.4, -5.9]), rayon: 3,
		jeu: ({t}) => <group position={sa([-3.4, 4.4, -5.94])}><FenetrePluie t={t} /></group>},
	{n: "21b", t: T21B, lum: "inondee", st: 1400, kf: (k) => k, zooms: [[M(21, "déborde") - 0.04, 0.2]],
		vue: {de: add(I, [-1, 27, 49]), a: add(I, [-1.4, 22.5, 41]), vers: add(I, [-2, 4.5, -8]), fov: 56, far: 3000}, lieu: {zone: "inondee"}, sujet: add(I, [-2, 5, 0]), rayon: 20,
		jeu: () => null},
	{n: "22a", t: T22A, lum: "salonGris", st: 1500, kf: (k) => k, ecl: {face: {c: "#eef0f8", i: 1.6, az: 0, el: 8}},
		vue: {de: sa([-4.6, 7.93, 0.2]), a: sa([-2.6, 7.93, 0.05]), vers: sa([31.7, -3.3, 0]), fov: 33}, lieu: {zone: "salon", moment: "inondation", heure: 11}, sujet: sa([31.7, -3.0, 0]), rayon: 5,
		jeu: ({t}) => {const u = passe(t, M(22, "vous") - 0.2, M(22, "regardez") + 0.3); return <>
			<Ac {...act("Malo", t, MALO_SANS_SAC, {pos: sa([6.2, 0, -2.5]), lacet: 90, parties: P("cou", "taille"), vif: 1.0, a: {taille: [7 * u, 0, -4 * u], cou: [6 + 6 * u, -10 * u, 0], brasD: [6, 8, 8], brasG: [6, 10, 10 + 8 * u]}})} />
			<Ac {...act("Sora", t, soraEau(0.6, t), {pos: sa([6.2, 0, 2.5]), lacet: 90, parties: P("cou", "taille"), vif: 1.0, a: {taille: [5 * u, 0, 4 * u], cou: [6 + 8 * u, 12 * u, 6 * u], brasD: [8, 10, 20], brasG: [8, 10, 14]}})} />
			<group position={sa([31.7, -5, 0])}><Ac {...papa22a(t, u)} /><Ac {...fillette22a(t, u)} /></group></>;}},
	{n: "22b", t: T22B, lum: "inondee", st: 1420, kf: (k) => k,
		vue: (t, d, dur) => {const k = lis(k01(d, 0, dur)); return {de: add(I, mix3(K22S.de, K22S.a, k)), vers: add(I, K22S.vers), fov: K22S.fov, far: 3000};}, lieu: {zone: "inondee"}, sujet: add(I, [-5.8, 9.8, 6]), rayon: 3,
		jeu: ({t}) => {const u = passe(t, T22B, T23A + 0.1), v = passe(t, M(22, "dans") - 0.2, M(22, "secours") + 0.2); return <>
			<Ac {...papa22(t, u)} /><Ac {...fillette22(t, u)} />
			<Ac {...act("Sauveteur", t, SAUVETEUR, {pos: add(I, [-2.25, 4.75, 5.3]), lacet: vers(add(I, [-2.25, 0, 5.3]), add(I, [-5.45, 0, 6])), parties: P("cou"), vif: 1.0, expr: "determine", regard: [0, 0.5],
				a: {taille: [-4 * v + 2 * sin(t * 2.4), 0, 0], cou: [-16 - 6 * v, 0, 0], brasD: [mx(46, 76, v), 14, 24], brasG: [mx(46, 76, v), 14, 24]}})} /></>;}},
	// ------------------------------------------------ le salon, l'inondation
	{n: "23a", t: T23A, lum: "salonGris", st: 1420, kf: (k) => k,
		vue: {de: sa([-0.2, 4.9, 2.1]), a: sa([1.5, 4.8, 1.25]), vers: sa([6.4, 3.9, -1.3]), fov: 37}, lieu: {zone: "salon", moment: "inondation", heure: 14}, sujet: sa([6.35, 4.5, -1.3]),
		jeu: ({t}) => <><Ac {...sora23(t)} /><pointLight position={sa([5.2, 5.6 - ((t * 1.7) % 2.2), -0.2])} color="#a8d0ff" intensity={1.8} distance={3.4} decay={2} /></>},
	{n: "24a", t: T24A, lum: "salonGris", st: 1430,
		vue: {de: sa([3.5, 5.0, 2.9]), a: sa([2.8, 4.9, 1.95]), vers: sa([-2.0, 4.3, -3.4]), fov: 24}, lieu: {zone: "salon", moment: "inondation", heure: 14}, sujet: sa([-2.05, 4.5, -3.3]),
		jeu: ({t}) => <Ac {...malo24(t)} />},
	// ------------------------------------------------ triptyque
	{n: "25a", t: T25A, lum: "ete", st: 1400, kf: (k) => k, ecl: {etal: {expo: 1.0, sat: 0.12, vignette: 0.1}},
		vue: {de: add(R, [0, 6, 10]), vers: add(R, [0, 6, 0]), fov: 40}, lieu: {zone: "mamie"}, sujet: add(R, [0, 6, 0]),
		jeu: ({t, k}) => <group position={add(R, [0, 6, 10])}><Triptyque t={t} k={k} dist={10} fov={40} entree={passe(t, T25A - 0.05, T25A + 0.3)} /></group>},
	{n: "25b", t: T25B, lum: "salonGris", st: 1450, zooms: [[M(25, "disparaîtrai") - 0.04, 0.09]],
		vue: {de: sa([0.2, 4.55, -2.3]), a: sa([1.1, 4.55, -2.05]), vers: sa([6.35, 4.5, -1.3]), fov: 25}, lieu: {zone: "salon", moment: "inondation", heure: 14}, sujet: sa([6.35, 4.5, -1.3]),
		jeu: ({t}) => {const s = sora25(t), v = visage(s, -0.14), cote = new THREE.Vector3(1, 0, 0).transformDirection(os(s).tete);
			const g = k01(t, M(25, "pas") - 0.1, M(25, "moi") + 0.4);
			const p: V3 = [v.c[0] - cote.x * 0.27 + v.n.x * 0.06, v.c[1] - 0.06 - 0.36 * g * g, v.c[2] - cote.z * 0.27 + v.n.z * 0.06];
			return <><Ac {...s} />{g > 0 && <Larme p={p} s={passe(g, 0, 0.2)} />}</>;}},
	{n: "26a", t: T26A, lum: "salonGris", st: 1470, kf: (k) => k,
		vue: {de: sa([1.7, 2.7, 3.9]), a: sa([1.2, 2.6, 3.0]), vers: sa([-2.05, 3.85, -2.7]), aVers: sa([-2.05, 4.25, -2.4]), fov: 36}, lieu: {zone: "salon", moment: "inondation", heure: 14}, sujet: sa([-2.05, 4.5, -2.6]),
		jeu: ({t}) => <Ac {...malo26(t)} />},
	// ------------------------------------------------ la nuit
	{n: "27a", t: T27A, lum: "salonNuit", st: 1450, kf: (k) => k, ecl: {face: {c: "#ffe6cc", i: 5.5, az: 0, el: 8}, etal: {expo: 1.45, sat: 0.18}},
		vue: {de: sa([0.7, 5.5, 5.75]), a: sa([0.3, 5.1, 5.1]), vers: sa([0, 3.4, -3.2]), fov: 69}, lieu: {zone: "salon", moment: "nuit", heure: 1.4}, sujet: sa([0, 3.7, -3.0]), rayon: 4,
		jeu: ({t}) => <><pointLight position={sa([-1.5, 4.7, -1.1])} color="#ffcc98" intensity={16} distance={5.5} decay={2} /><CoussinSalon /><Ac {...sora27(t)} /><Ac {...malo27(t)} /></>},
	{n: "27b", t: T27B, lum: "salonNuit", st: 1440, kf: (k) => k,
		vue: (t, d, dur) => {
			const v = visage(malo27b(T27B), -0.06), k = lis(k01(d, 0, dur));
			const de: V3 = [v.c[0] + v.n.x * mx(6.6, 5.6, k) + 0.5, v.c[1] - 0.1, v.c[2] + v.n.z * mx(6.6, 5.6, k)];
			return {de, vers: [v.c[0], v.c[1] + 0.1, v.c[2]], fov: 24};
		},
		lieu: {zone: "salon", moment: "nuit", heure: 3}, sujet: sa([-2.42, 4.5, -3.3]),
		jeu: ({t}) => {
			// horloge floue : sur le mur, dans l'axe d'un point en haut à droite de l'image
			const v = visage(malo27b(T27B), -0.06), cam = new THREE.Vector3(v.c[0] + v.n.x * 6.1 + 0.5, v.c[1] - 0.1, v.c[2] + v.n.z * 6.1);
			const vise = new THREE.Vector3(v.c[0], v.c[1] + 0.1, v.c[2]), f = vise.clone().sub(cam).normalize(), dr = f.clone().cross(new THREE.Vector3(0, 1, 0)).normalize(), h = dr.clone().cross(f);
			const tg = Math.tan(rad(12)), ray = f.clone().addScaledVector(dr, 0.5 * tg * 0.5625).addScaledVector(h, 0.84 * tg);
			const q = cam.clone().addScaledVector(ray, (S[2] - 5.9 - cam.z) / ray.z);
			return <><group position={[q.x, q.y, q.z]}><HorlogeFloue r={0.55} /></group><Ac {...malo27b(t)} /></>;
		}},
	// ------------------------------------------------ le matin
	{n: "28a", t: T28A, lum: "salonMatin", st: 1450, kf: (k) => k,
		vue: {de: sa([2.2, 6.0, 5.7]), a: sa([1.6, 5.7, 5.0]), vers: sa([-0.55, 3.95, -3.4]), fov: 51}, lieu: {zone: "salon", moment: "matin", heure: 8}, sujet: sa([-2.05, 4.4, -3.4]), rayon: 4,
		jeu: ({t}) => <><group position={sa([0.95, 1.47, -3.4])}><Flaquette t={t} /></group><Ac {...malo28a(t)} /></>},
	{n: "28b", t: T28B, lum: "ete", st: 1430, kf: (k) => k,
		vue: {de: add(R, [-6.6, 11.6, 11]), a: add(R, [-5.6, 11.8, 9.2]), vers: add(R, [6.6, 10.0, -5]), fov: 56, far: 3000}, lieu: {zone: "triptyque"}, sujet: add(R, [8, 10, -2]), rayon: 8,
		jeu: ({t}) => <>{VOIS.map(([y, z, g], i) => {
			const clap = 0.5 - 0.5 * cos(t * 17 + i * 1.9), saut = Math.max(0, sin(t * 6 + i * 2)) * 0.18;
			return <group key={i}>
				<group position={add(R, [8.05, y, z])} rotation={[0, rad(-90), 0]}><Balcon w={4.2} /></group>
				<Ac {...act(`V${i}`, t + i, voisin(g), {pos: add(R, [7.8, y + saut, z]), lacet: -80 + 12 * sin(t * 1.3 + i), expr: "joie", humeur: "joyeux", parties: P("cou", "taille"),
					a: {cou: [-14, 6 * sin(t * 2 + i), 0], taille: [-3, 4 * sin(t * 3 + i), 0], brasD: [14 + 5 * clap, mx(16, -24, clap), 92], brasG: [14 + 5 * clap, mx(16, -24, clap), 92]}})} />
			</group>;})}</>},
	{n: "28c", t: T28C, lum: "salonMatin", st: 1450, kf: (k) => k,
		vue: {de: sa([-6.7, 4.3, 3.2]), a: sa([-5.7, 4.2, 2.4]), vers: sa([2.6, 3.9, -2.9]), fov: 58}, lieu: {zone: "salon", moment: "matin", heure: 8}, sujet: sa([-0.8, 4.5, -1.9]), rayon: 4,
		jeu: ({t}) => <Ac {...malo28c(t)} />},
	{n: "28d", t: T28D, lum: "salonMatin", st: 1460, zooms: [[M(28, "dégouline") - 0.04, 0.14]],
		vue: {de: sa([4.6, 5.1, 1.7]), a: sa([3.8, 4.9, 1.1]), vers: sa([-0.8, 3.25, -1.75]), fov: 41}, lieu: {zone: "salon", moment: "matin", heure: 8}, sujet: sa([-0.8, 4.4, -1.8]),
		jeu: ({t}) => {const m = malo28d(t), p = paume(m, -1); return <><Ac {...m} />
			<GouttesTombent p={[p[0], p[1] - 0.3, p[2]]} t={t} n={12} r={0.085} per={0.7} />
			<GouttesTombent p={[p[0] + 0.25, p[1] - 0.35, p[2] + 0.2]} t={t + 0.31} n={9} r={0.065} per={0.55} /></>;}},
	// ------------------------------------------------ le toit au soleil
	{n: "29a", t: T29A, lum: "ete", st: 1420, zooms: [[M(29, "trouvée") - 0.04, 0.15]],
		vue: (t, d, dur) => {
			const az = rad(vers(NAO29, T.porte) + 38), r = mx(9.2, 8.0, lis(k01(d, -0.3, dur)));
			return {de: [NAO29[0] + sin(az) * r, 5.3, NAO29[2] + cos(az) * r], vers: add(NAO29, [0, 3.7, 0]), fov: 43};
		},
		lieu: lieuToitSec, sujet: add(NAO29, [0, 4.0, 0]),
		jeu: ({t}) => <Ac {...nao29(t)} />},
	{n: "30a", t: T30A, lum: "ete", st: 1500, kf: (k) => k,
		vue: {de: add(T.portail, [0, 2.6, 13.6]), a: add(T.portail, [0, 2.4, 11.6]), vers: add(T.portail, [0, 3.9, 0]), fov: 60}, lieu: lieuToitSec, sujet: add(NAO30, [0, 2.8, 0]), rayon: 4,
		jeu: ({t}) => <><Ac {...nao30(t)} /><Ac {...malo30(t)} /></>},
	{n: "31a", t: T31A, lum: "ete", st: 1480, kf: (k) => k,
		vue: {de: add(T.flaque, [0, 8.0, 0.06]), a: add(T.flaque, [0, 5.3, 0.04]), vers: T.flaque, fov: 50},
		lieu: (t) => ({zone: "toit", sec: true, flaquePrairie: true, flaqueVue: {de: [0, mx(6.4, 6.0, k01(t, T31A, T31B)), mx(15.5, 12.0, k01(t, T31A, T31B))], vers: [0, 3.0, 0], fov: 31}, flaqueScene: <Ac {...SORA_FLAQUE(t)} />}),
		sujet: T.flaque, rayon: 3, jeu: () => null},
	{n: "31b", t: T31B, lum: "ete", st: 1440, kf: (k) => k,
		vue: (t, d, dur) => {
			const v = visage(malo31b(T31B + 0.5), -0.06), k = lis(k01(d, -0.2, dur));
			const r = mx(5.9, 4.8, k);
			return {de: [v.c[0] + 0.35, v.c[1] - 0.45, v.c[2] - r], vers: [v.c[0], v.c[1] + 0.02, v.c[2]], fov: 23};
		},
		lieu: lieuToitSec, sujet: toit([0, 4.5, -2.0]),
		jeu: ({t}) => <Ac {...malo31b(t)} />},
	{n: "32a", t: T32A, lum: "ete", st: 1500, zooms: [[M(32, "plonges") - 0.02, 0.1]],
		vue: {de: toit([13.4, 2.5, -1.8]), a: toit([12.2, 2.2, -2.2]), vers: toit([0, 2.9, -3.3]), fov: 50}, lieu: {zone: "toit", sec: true, linge: false}, sujet: toit([0, 2.6, -3.0]), rayon: 4,
		jeu: ({t}) => <><Ac {...nao32(t)} /><Ac {...malo32a(t)} />
			<Plouf p={[T.flaque[0], T.flaque[1] + 0.1, T.flaque[2] + 0.3]} age={t - T_PLOUF} /></>},
	// ------------------------------------------------ au-dessus des nuages
	{n: "32b", t: T32B, lum: "ciel", st: 1450, kf: (k) => k,
		vue: (t, d, dur) => {
			const k = lis(k01(d, 0, dur)), y = chuteY(t), c = ci([0, y + 2.6, 6]);
			const az = rad(mx(34, 18, k)), r = mx(13, 10.5, k);
			return {de: [c[0] + sin(az) * r, c[1] - mx(3.4, 2.4, k), c[2] + cos(az) * r], vers: [c[0], c[1] + 0.1, c[2] + 0.6], fov: 42, far: 12000};
		},
		lieu: {zone: "ciel"}, sujet: (t) => ci([0, chuteY(t) + 3, 6.8]), rayon: 3,
		jeu: ({t}) => <><Ac {...malo32b(t)} /><VentChute p={ci([0, chuteY(t) + 2, 6])} t={t} /></>},
	{n: "32c", t: T32C, lum: "ciel", st: 1440, kf: (k) => k,
		vue: (t, d, dur) => {
			const k = lis(k01(d, -0.15, dur)), y = chuteY(t);
			const az = rad(mx(-24, -6, k)), r = mx(8.2, 9.6, k);
			const m = ci([0, y + 2.6, 6]);
			const de: V3 = [m[0] + sin(az) * r, m[1] + mx(0.9, 1.8, k), m[2] + cos(az) * r];
			const vers: V3 = [de[0] - sin(az) * 10, de[1] - mx(5.2, 6.0, k), de[2] - cos(az) * 10];
			return {de, vers, fov: 66, far: 14000};
		},
		lieu: {zone: "ciel"}, sujet: (t) => ci([0, chuteY(t) + 2.5, 6]), rayon: 4,
		jeu: ({t}) => <><Cumulus t={t} /><Ac {...soraIlot(t, {expr: "surpris", regard: [0, 0.3], a: {cou: [-24, 0, 4], brasD: [10, 14, 20], brasG: [10, 14, 20]}})} /><Ac {...malo32c(t)} /><VentChute p={ci([0, chuteY(t) + 2, 6])} t={t} n={22} r={8} /></>},
	{n: "33a", t: T33A, lum: "ciel", st: 1450,
		vue: {de: ci([2.9, 3.1, 9.4]), a: ci([2.3, 3.0, 8.0]), vers: ci([0, 4.15, 0]), fov: 33, far: 12000}, lieu: {zone: "ciel"}, sujet: ci([0, 4.6, 0]),
		jeu: ({t}) => <><Cumulus t={t} /><Ac {...sora33(t)} /></>},
	{n: "34a", t: T34A, lum: "ciel", st: 1450, kf: (k) => k,
		vue: (t, d, dur) => {
			const m = malo34(t), v = visage(m), k = lis(k01(d, 0, dur));
			const r = mx(1.12, 0.9, k);
			return {de: [v.c[0] - 3.9 * r, v.c[1] - 2.2 * r, v.c[2] - 8.6 * r], vers: [v.c[0] + 0.15, v.c[1] - 0.25, v.c[2] - 0.6], fov: 36, far: 12000};
		},
		lieu: {zone: "ciel"}, sujet: (t) => visage(malo34(t)).c, rayon: 3,
		jeu: ({t}) => <><Ac {...malo34(t)} /><VentChute p={add(malo34(t).pos as V3, [0, 2, 1])} t={t} n={20} r={5} /></>},
	{n: "35a", t: T35A, lum: "ciel", st: 1450, kf: (k) => k,
		vue: {de: ci([-5.4, 6.0, 6.9]), a: ci([-4.2, 5.6, 5.4]), vers: ci([0.1, 4.15, 0]), fov: 29, far: 12000}, lieu: {zone: "ciel"}, sujet: ci([0, 4.6, 0]),
		jeu: ({t}) => <><Cumulus t={t} /><Ac {...sora35(t)} /></>},
	{n: "36a", t: T36A, lum: "ciel", st: 1430, kf: (k) => k,
		vue: {de: ci([3.6, 5.8, 17.0]), a: ci([2.9, 5.1, 14.4]), vers: ci([2.1, 3.85, -0.6]), fov: 45, far: 12000}, lieu: {zone: "ciel"}, sujet: ci([2.2, 4.4, 0]), rayon: 4,
		jeu: ({t}) => <><Cumulus t={t} /><Ac {...sora36(t)} /><Ac {...malo36(t)} />
			<pointLight position={add(P36, [0, 0, 0.7])} color="#fff2c8" intensity={2.4 * passe(t, T_MAINS - 0.1, T_MAINS + 0.15)} distance={3} decay={2} /></>},
	{n: "36b", t: T36B, lum: "ciel", st: 560, kf: (k) => k, ecl: {face: {c: "#f4f8ff", i: 1.2, az: 0, el: 8}},
		vue: {de: ci([10, 4.6, 26]), a: ci([12.5, 5.6, 34]), vers: ci([1.6, 6.6, -2]), aVers: ci([1.0, 8.0, -4]), fov: 50, far: 14000}, lieu: {zone: "ciel"}, sujet: ci([2.2, 4, 0]), rayon: 5,
		jeu: ({t}) => <><Cumulus t={t} /><Ac {...sora36(Math.min(t, T_FIN))} /><Ac {...malo36(Math.min(t, T_FIN))} /></>},
];

/** 22 : les mains du papa sous les aisselles (écart à la fillette mesuré), les bras de la fillette vers le sauveteur, loin de la tête du papa */
/** 22b : places, bras et caméra réglés par outils/opti_fille_pluie_22.ts (aucun bras près de la tête du papa, son visage jamais masqué) */
export const K22S = {px: -7.37, pz: 6.34, pl: 92.6, pt: 18, pc: -0.6, cx: 0.8, cy: -2, fx: -5.26, fy: 7.6, fz: 6, fl: 86, hx: -0.24, hy: 1.75, hz: 1.18, bD: [80, 32, 4] as number[], bG: [68, 10, 6] as number[],
	de: [2.06, 10.95, 15.44] as V3, a: [3.06, 9.61, 13.41] as V3, vers: [-6.55, 8.6, 5.93] as V3, fov: 39};
export const K22 = {x: 0.3, y: 1.75, z: 1.12};
export const K22B = {x: -0.05, y: 1.55, z: 1.14};
const BRAS22: V3 = [42, 34, 10];

// ---------------------------------------------------------------- 22b : le papa descend la fillette (posés après les plans : hissage des fonctions)
export function fillette22a(t: number, u: number): Acteur {
	return act("Fillette", t, FILLETTE, {pos: [-2.6, 0.74 - 0.22 * u, -0.5], lacet: -90, parties: P("cou"), expr: "peur", a: {cou: [8, 0, 0], brasD: [...BRAS22], brasG: [...BRAS22]}});
}
export function papa22a(t: number, u: number): Acteur {
	const f = act("Papa", t, PAPA, {pos: [-0.3, 0, -0.5], lacet: -90, parties: P("cou"), expr: "peur", a: {taille: [5 + 2 * sin(t * 3), 0, 0], cou: [-4, 0, 0], brasD: [66, 0, 14], brasG: [66, 0, 14]}});
	const c = fillette22a(t, u).pos as V3;
	return tendre(tendre(f, -1, add(c, [K22.x, K22.y, -K22.z])), 1, add(c, [K22.x, K22.y, K22.z]));
}
export function papa22(t: number, u: number): Acteur {
	const f = act("Papa", t, PAPA, {pos: add(I, [K22S.px, 6.4, K22S.pz]), lacet: K22S.pl, parties: P("cou"), vif: 0.9, expr: "peur", regard: [0, -0.5],
		a: {taille: [K22S.pt + 6 * u, K22S.pc, 0], cou: [K22S.cx + 4 * u, K22S.cy, 0], brasD: [80, -8, 14], brasG: [80, -8, 14], jambeD: [-4, 0], jambeG: [8, 0], epaules: [0, 0, 0.45]}});
	const c = fillettePos(t, u);
	return tendre(tendre(f, -1, add(c, [K22S.hx, K22S.hy, K22S.hz])), 1, add(c, [K22S.hx, K22S.hy, -K22S.hz]));
}
export function fillettePos(t: number, u: number): V3 {return add(I, [K22S.fx + 0.05 * u, K22S.fy - 0.8 * u + 0.04 * sin(t * 5), K22S.fz]);}
export function fillette22(t: number, u: number): Acteur {
	return act("Fillette", t, FILLETTE, {pos: fillettePos(t, u), lacet: K22S.fl, parties: P("cou"), vif: 1.0, expr: [[0, "peur"], [T22B + 1.3, "surpris"]], regard: [0, -0.5],
		a: {cou: [10, 6 * sin(t * 4), 0], brasD: [...K22S.bD] as V3, brasG: [...K22S.bG] as V3, jambeD: [-14 + 9 * sin(t * 7), 14], jambeG: [-14 - 9 * sin(t * 7), 14]}});
}
