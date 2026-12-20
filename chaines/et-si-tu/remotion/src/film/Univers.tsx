// BANC D'ESSAI DE L'UNIVERS (15/12/2026) — quatre plans de référence dans le nouveau monde (film/Monde.tsx), à la bonne échelle.
// Image 0 : le parvis du collège · 1 : tu portes le bus dans la rue · 2 : le bus en panne · 3 : gros plan d'Enzo devant la grille.
// `UniversAnime` : les plans 1 puis 0 en mouvement (8 s), pour juger l'animation.
import React from "react";
import {useCurrentFrame} from "remotion";
import {Tenue} from "../plat/Heros";
import {ENZO2, TOI2} from "../plat/Troupe2D";
import {Acteur, V3, passagersBus} from "./Scene";
import {ImageEssai, PlanEssai} from "./Essai";
import {Bus, COLLEGE_X as X, CollegeJV, Quartier, Soleil} from "./Monde";

const PEAU = "#ffe0c2", PEAUX = ["#ffe0c2", "#f3c9a0", "#d9a878", "#ffe9d2", "#b9825a"];
const HAUTS = ["#2fb7a6", "#d94f8a", "#ffcc33", "#7a5ad0", "#3f6fd0", "#e8343a", "#58b84a", "#ff8a1f", "#f4f1ea", "#22b0e0"];
const BAS = ["#31406e", "#2b2b33", "#4a4038", "#6b5a44", "#3a3d48", "#5a3a6e"];
const CHEVEUX = ["#8a4f2a", "#2a2238", "#c8553d", "#f0c040", "#3a2a1e", "#b5521a", "#1d1a22"];
const COIFS = ["epi", "carre", "couettes", "ras", "epi", "carre"] as const;
/** Un élève varié et stable d'après son numéro. */
export const eleve = (i: number): Tenue & {s: number} => ({s: 0.86 + ((i * 7) % 5) * 0.035, haut: HAUTS[i % 10], bas: BAS[i % 6], chaussures: i % 3 ? "#f4f1ea" : "#ffd84a",
	cheveux: CHEVEUX[(i * 3) % 7], coiffure: COIFS[i % 6], peau: PEAUX[(i * 2) % 5], capuche: i % 4 === 0, cordons: i % 4 === 0 ? "#ffffff" : undefined,
	manches: i % 3 === 1 ? "courtes" : undefined, bande: i % 5 === 2 ? "#ffffff" : undefined, logo: i % 5 === 4 ? "#ffffff" : undefined});
const CHAUFFEUR = {s: 1.08, haut: "#3f6fd0", bas: "#30323a", chaussures: "#2b2b33", cheveux: "#3a2a1e", coiffure: "ras" as const, peau: PEAU, casquette: "#1f3fb0", capuche: false};

type Plan = PlanEssai & {cible: V3; lieu: "college" | "quartier"};
const CROISES = {brasDevant: [-22, 84] as [number, number], brasFond: [22, -84] as [number, number]}, HANCHES = {brasDevant: [-42, 58] as [number, number], brasFond: [40, -50] as [number, number]};
/** La sortie du collège, cadrée comme une photo de groupe : caméra basse et proche, personnages serrés qui se chevauchent, Enzo au centre. */
const cour = (t: number): Acteur[] => [
	// rang du fond, puis rang du milieu, puis premier rang : [x, z, tour, vers la gauche, pose, yeux, bouche]
	...([[-7.4, 1.6, 0.4, false, {}, "blase", "ligne"], [-4.6, 0.8, 0.3, false, CROISES, "ouvert", "sourire"], [-1.6, 0.4, 0.2, true, {}, "content", "sourire"], [1.8, 0.6, 0.3, true, HANCHES, "ouvert", "malin"], [4.8, 1.0, 0.4, true, {}, "surpris", "o"], [7.6, 1.8, 0.5, true, CROISES, "blase", "ligne"],
		[-6.0, 3.6, 0.4, false, HANCHES, "ouvert", "sourire"], [-3.0, 3.2, 0.3, false, {}, "blase", "malin"], [3.4, 3.2, 0.3, true, {brasDevant: [-150 + Math.sin(t * 6) * 14, -168]}, "content", "parle"], [6.4, 3.8, 0.5, true, {}, "ouvert", "sourire"]] as const)
		.map(([x, z, tour, g, pose, yeux, bouche], i) => ({nom: `c${i}`, ...eleve(i + 1), pos: [X + x, 0, z] as V3, tour, gauche: g, pose, yeux, bouche, ouvre: 0.5 + 0.4 * Math.sin(t * 9)} as Acteur)),
	{nom: "enzo", ...ENZO2, peau: PEAU, s: 1.14, pos: [X + 0.2, 0, 5.6], tour: 0.2, yeux: "colere", bouche: "dents", pose: {...CROISES, tete: Math.sin(t * 1.4) * 2}},
	...[0, 1].map((i) => ({nom: `m${i}`, ...eleve(i + 12), pos: [X + 30 - ((t * 3.2 + i * 14) % 60), 0, -3.4 - i * 1.6] as V3, tour: 0.9, gauche: true, marche: 8.5, yeux: "ouvert" as const, bouche: "sourire" as const})),
];
/** Complète un plan de ce fichier avec son décor (le collège ou le quartier, sous le soleil). */
const plein = (p: Omit<Plan, "decor">): Plan => ({...p, decor: () => <><Soleil cible={p.cible} />{p.lieu === "college" ? <CollegeJV /> : <Quartier />}</>});
const BRAS_LEVE = {brasDevant: [-158, -172] as [number, number], brasFond: [158, 172] as [number, number]};
export const PLANS: Plan[] = ([
	{lieu: "college", cible: [X, 0, -10], cam: {pos: [X + 1.6, 1.3, 16.5], vise: [X + 0.2, 3.0, 2], fov: 42, avance: 0.05}, acteurs: cour},
	{lieu: "quartier", cible: [-30, 0, 0], cam: {pos: [-10, 3.4, 40], vise: [-10, 5.4, 0], fov: 33, avance: 0}, dx: (t) => -t * 4.2,
		acteurs: (t) => [{nom: "toi", ...TOI2, peau: PEAU, pos: [-10, 0, 12], tour: 0.8, gauche: true, marche: 8.5, yeux: "blase", bouche: "malin", pose: BRAS_LEVE},
			...passagersBus([-10.5, 1.8 + Math.abs(Math.sin(t * 8.5)) * 0.12, 11], [0, 180, -2 + Math.sin(t * 4.25) * 0.8], -1, (i) => eleve(i + 3), (i) => ({yeux: i % 3 === 0 ? "surpris" : "ouvert", bouche: i % 2 ? "o" : "sourire"}))],
		objets: (t) => <Bus p={[-10.5 - t * 4.2, 1.8 + Math.abs(Math.sin(t * 8.5)) * 0.12, 11]} rot={[0, 180, -2 + Math.sin(t * 4.25) * 0.8]} passagers={false} />},
	{lieu: "quartier", cible: [30, 0, 0], cam: {pos: [22, 5.4, 46], vise: [26, 4.4, 0], fov: 34},
		acteurs: (t) => [{nom: "ch", ...CHAUFFEUR, pos: [42.5, 0, 14], tour: 0.4, gauche: true, yeux: "triste", bouche: "triste", pose: {brasDevant: [-150 + Math.sin(t * 6) * 10, -170], brasFond: [150 - Math.sin(t * 6) * 10, 170]}},
			...passagersBus([28, 0, 9], [0, 0, 0], 1, (i) => eleve(i + 7), (i) => ({yeux: i % 2 ? "blase" : "triste", bouche: "ligne"})),
			...[0, 1, 2, 3, 4].map((i) => ({nom: `e${i}`, ...eleve(i + 2), pos: [15.4 - (i % 2) * 1.5 + Math.sin(t * 7 + i) * 0.12, 0, 6.6 + i * 1.3] as V3, tour: 1, yeux: "colere" as const, bouche: "dents" as const,
				pose: {brasDevant: [84, 88] as [number, number], brasFond: [78, 86] as [number, number], buste: 16 + Math.sin(t * 7 + i) * 3, jambeDevant: [-24, -34] as [number, number], jambeFond: [18, 6] as [number, number]}}))],
		objets: (t) => <><Bus p={[28, 0, 9]} passagers={false} /><group position={[38.6, 6.4, 9]}>{[0, 1, 2, 3].map((i) => {const a = (t * 0.5 + i * 0.25) % 1;
			return <mesh key={i} position={[Math.sin(i * 2 + t * 2) * 0.5 + a * 0.8, a * 5, 0]} scale={0.6 + a * 1.4}><sphereGeometry args={[1, 14, 10]} /><meshBasicMaterial color="#6a6772" transparent opacity={0.85 * (1 - a)} /></mesh>;})}</group></>},
	{lieu: "college", cible: [X, 0, -10], cam: {pos: [X - 6.3, 2.55, 7.4], vise: [X - 5.5, 2.45, 1.2], fov: 26, flou: 7},
		acteurs: () => [{nom: "enzo", ...ENZO2, peau: PEAU, s: 1.12, pos: [X - 5.5, 0, 1.2], tour: 0.3, yeux: "colere", bouche: "dents", pose: {brasDevant: [-42, 58], brasFond: [40, -50]}}]},
] as Omit<Plan, "decor">[]).map((p) => plein(p));
const Image: React.FC<{n: number; t: number; k: number}> = ({n, t, k}) => <ImageEssai plan={PLANS[n]} t={t} k={k} />;
export const Univers: React.FC = () => <Image n={useCurrentFrame()} t={1.3} k={0.5} />;
export const DUREE_UNIVERS = 8;
export const UniversAnime: React.FC = () => {
	const t = useCurrentFrame() / 30;
	return t < 4 ? <Image n={1} t={t} k={t / 4} /> : <Image n={0} t={t - 4} k={(t - 4) / 4} />;
};
