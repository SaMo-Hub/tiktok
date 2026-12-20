// CHAPITRE 1 « Accroche » (lignes 0 à 13), refait le 15/12/2026 dans le nouveau monde (film/Monde.tsx), à l'échelle,
// cadré serré (personnages à 50-65 % de la hauteur) et animé par gestes (film/Anim.ts). Remplace l'ancien Ch1.tsx.
// Dans un plan, toutes les fonctions reçoivent `dt` = le temps écoulé depuis le début du plan (secondes).
import React from "react";
import {Tenue} from "../plat/Heros";
import {CHAUFFEUR2, ENZO2, PEAU, TOI2} from "../plat/Troupe2D";
import {Acteur, Cam, V3, passagersBus} from "./Scene";
import {PlanEssai} from "./Essai";
import {Bus, COLLEGE_X as X, CollegeJV, Quartier, Soleil, Velo} from "./Monde";
import {eleve} from "./Univers";
import {ENCRE, Etiquette, Plein, Texte, police, pop} from "./Ch1";
import {BOUT_DES_DOIGTS, CROISES, HANCHES, HAUSSE, LEVE, MONTRE, PANIQUE, POINTE, POUSSE, SURSAUT, elan, jouer} from "./Anim";

/** Un plan du film : un plan d'essai + son ancre sur la voix (ligne, mot, occurrence). */
export type PlanFilm = PlanEssai & {l: number; mot?: string; occ?: number};

// ---------------------------------------------------------------- cadrages types (personnage de 3,1 unités)
/** Plan moyen : le personnage occupe ≈ 60 % de la hauteur. `cote` décale la caméra sur le côté (−1 gauche … 1 droite). */
export const moyen = (x: number, z: number, cote = 0, extra: Partial<Cam> = {}): Cam => ({pos: [x + cote * 3, 1.6, z + 7.4], vise: [x, 2.15, z], fov: 40, ...extra});
/** Gros plan : tête et épaules, fond flou. */
export const gros = (x: number, z: number, cote = 0, taille = 1): Cam => ({pos: [x + cote * 1.4, 2.3 * taille, z + 4.4], vise: [x + 0.1, 2.3 * taille, z], fov: 30, flou: 7});
/** Plan d'ensemble : situe le lieu, les personnages font ≈ 25 % de la hauteur. */
export const large = (x: number, z: number, d = 26, h = 3.0): Cam => ({pos: [x, h, z + d], vise: [x, 3.4, z], fov: 36});

const rue = () => <><Soleil cible={[20, 0, 0]} /><Quartier /></>;
const clg = () => <><Soleil cible={[X, 0, -10]} /><CollegeJV /></>;
const toi = (a: Partial<Acteur> & {pos: V3}): Acteur => ({nom: "toi", ...TOI2, peau: PEAU, ...a});
const enzo = (a: Partial<Acteur> & {pos: V3}): Acteur => ({nom: "enzo", ...ENZO2, peau: PEAU, ...a});
const chauffeur = (a: Partial<Acteur> & {pos: V3}): Acteur => ({nom: "chauffeur", ...CHAUFFEUR2, peau: PEAU, ...a});
const figurant = (i: number, a: Partial<Acteur> & {pos: V3}): Acteur => ({nom: `f${i}`, ...eleve(i), ...a});
const vert = (i: number): Tenue & {s: number} => ({...eleve(i), peau: "#b9ec9a"});

// ---------------------------------------------------------------- la route : le bus en panne à x = 28, puis porté
const PANNE: V3 = [28, 0, 9];
const Fumee: React.FC<{p: V3; t: number}> = ({p, t}) => (<group position={p}>{[0, 1, 2, 3, 4].map((i) => {const a = (t * 0.5 + i * 0.2) % 1;
	return <mesh key={i} position={[Math.sin(i * 2 + t * 2) * 0.5 + a * 0.9, a * 5.5, 0]} scale={0.6 + a * 1.5}><sphereGeometry args={[1, 14, 10]} /><meshBasicMaterial color="#6a6772" transparent opacity={0.85 * (1 - a)} /></mesh>;})}</group>);
const busPanne = (dt: number) => <><Bus p={PANNE} passagers={false} /><Fumee p={[38.6, 6.4, 9]} t={dt} /></>;
const passagersPanne = (yeux: Acteur["yeux"] = "blase") => passagersBus(PANNE, [0, 0, 0], 1, (i) => eleve(i + 7), (i) => ({yeux: i % 3 === 1 ? "triste" : yeux, bouche: "ligne"}));
/** Le bus porté : il tangue au rythme des pas. `x` = position du porteur. */
const porte = (x: number, dt: number, h = 1.8) => ({p: [x - 0.5, h + Math.abs(Math.sin(dt * 8.5)) * 0.12, 11] as V3, rot: [0, 180, -2 + Math.sin(dt * 4.25) * 0.8] as V3});
const marchePortee = (x0: number, cam: Cam): Omit<PlanFilm, "l"> => ({cam, decor: rue, dx: (dt) => -dt * 4.2,
	acteurs: (dt) => [toi({pos: [x0, 0, 12], tour: 0.8, gauche: true, marche: 8.5, yeux: "blase", bouche: "malin", pose: LEVE}),
		...passagersBus(porte(x0, dt).p, porte(x0, dt).rot, -1, (i) => eleve(i + 3), (i) => ({yeux: i % 3 === 0 ? "surpris" : "ouvert", bouche: i % 2 ? "o" : "sourire"}))],
	objets: (dt) => <Bus p={[porte(x0, dt).p[0] - dt * 4.2, porte(x0, dt).p[1], 11]} rot={porte(x0, dt).rot} passagers={false} />});

// ---------------------------------------------------------------- le collège : Enzo devant la grille, la place du bus à droite
const ENZO_P: V3 = [X + 1, 0, 3.2], TOI_P: V3 = [X + 24, 0, 11.5], PLACE: V3 = [X + 38, 0, 7.4];
const VELOS = <><Velo p={[X + 25.6, 0, 6.4]} c="#e8343a" rot={0.2} /><Velo p={[X + 50.6, 0, 6.6]} c="#3f6fd0" rot={-0.25} /></>;
const attroupement = (dt: number): Acteur[] => ([[-6.6, 0.4, 0.4, false, {}, "blase", "ligne"], [-3.6, -0.2, 0.3, false, CROISES, "ouvert", "sourire"], [-0.8, -0.8, 0.2, true, {}, "content", "sourire"], [3.2, -0.4, 0.3, true, HANCHES, "ouvert", "malin"],
	[6.2, 0.2, 0.4, true, {}, "surpris", "o"], [8.8, 0.8, 0.5, true, CROISES, "blase", "ligne"], [-5.0, 2.2, 0.4, false, HANCHES, "ouvert", "sourire"], [4.6, 2.2, 0.4, true, {}, "ouvert", "sourire"]] as const)
	.map(([x, z, tour, g, pose, yeux, bouche], i) => figurant(i + 1, {pos: [X + 1 + x, 0, z + 1], tour, gauche: g, pose: {...pose, tete: Math.sin(dt * 1.2 + i) * 3}, yeux, bouche}));
const enzoGrille = (a: Partial<Acteur>): Acteur => enzo({pos: ENZO_P, ...a});
/** Le bus sur sa place, portes fermées ou non. */
const busPlace = (porteO = 0) => <><Bus p={PLACE} passagers={false} porte={porteO} />{VELOS}</>;
const passagersPlace = (yeux: Acteur["yeux"] = "ouvert") => passagersBus(PLACE, [0, 0, 0], 1, (i) => vert(i + 3), () => ({yeux, bouche: "triste"}));

export const CHAPITRE1: PlanFilm[] = [
	// 0 — « Et si tu avais grandi avec une gravité fois cent ? » : contre-plongée, tu avances avec le bus sur les mains
	{l: 0, ...marchePortee(-6, {pos: [-1, 1.2, 27], vise: [-7, 4.9, 11], fov: 42, avance: 0})},
	// 1 — « Ce matin, le bus du collège est tombé en panne. »
	{l: 1, cam: {pos: [31, 2.2, 31], vise: [30, 4.0, 9], fov: 40}, decor: rue, objets: busPanne,
		acteurs: (dt) => [chauffeur({pos: [42.6, 0, 13.4], tour: 0.5, gauche: true, ...jouer([{t: 0, pose: HAUSSE, yeux: "triste", bouche: "triste"}, {t: 1.1, pose: PANIQUE, yeux: "surpris", bouche: "o"}], dt)}), ...passagersPanne()]},
	// 2 — « Le chauffeur a demandé à tout le monde… » : il parle, puis montre l'arrière du bus
	{l: 2, cam: moyen(42.6, 13.4, 0.5), decor: rue, objets: busPanne,
		acteurs: (dt) => [chauffeur({pos: [42.6, 0, 13.4], tour: 0.4, gauche: true, parle: true, ...jouer([{t: 0, pose: MONTRE, yeux: "triste"}, {t: 0.9, pose: {...POINTE, brasFond: [40, -50]}, yeux: "ouvert"}], dt)})]},
	// 3 — « … de descendre pousser. » : cinq élèves poussent, rien ne bouge
	{l: 2, mot: "descendre", cam: {pos: [7.5, 1.5, 17.5], vise: [15.5, 2.3, 8.6], fov: 42}, decor: rue, objets: busPanne,
		acteurs: (dt) => [0, 1, 2, 3, 4].map((i) => figurant(i + 2, {pos: [15.6 - (i % 2) * 1.5 + Math.sin(dt * 7 + i) * 0.14, 0, 6.8 + i * 1.3], tour: 1, yeux: "colere", bouche: "dents",
			pose: {...POUSSE, buste: 16 + Math.sin(dt * 7 + i) * 4}}))},
	// 4 — « Toi, tu l'as posé… » : tu arrives, blasé, un doigt levé (« attendez »)
	{l: 3, cam: gros(9.5, 12.5), decor: rue, objets: busPanne,
		acteurs: (dt) => [toi({pos: [9.5, 0, 12.5], tour: 0.3, ...jouer([{t: 0, pose: {}, yeux: "blase", bouche: "ligne"}, {t: 0.25, pose: {brasDevant: [-128, -176], mainDevant: "index"}, bouche: "malin"}], dt)})]},
	// 5 — « … sur ton épaule. » : tu te glisses dessous et tu lèves le bus
	{l: 3, mot: "sur", cam: {pos: [22, 1.5, 30], vise: [27, 4.4, 10], fov: 42}, decor: rue,
		acteurs: (dt) => {const k = elan(dt / 0.7), y = k * 1.8; return [toi({pos: [28, 0, 12], tour: 0.2, ...jouer([{t: 0, pose: {brasDevant: [-150, -170], brasFond: [150, 170], jambeDevant: [-30, 30], jambeFond: [30, -30], saut: -34}, yeux: "colere", bouche: "ligne"}, {t: 0.05, d: 0.7, pose: LEVE, yeux: "blase", bouche: "malin"}], dt)}),
			...passagersBus([28, y, 11], [0, 0, 2 * k], 1, (i) => eleve(i + 7), () => ({yeux: "surpris", bouche: "o"})),
			...[0, 1, 2].map((i) => figurant(i + 2, {pos: [13.5 - i * 1.6, 0, 9 + i * 1.6], tour: 0.9, ...jouer([{t: 0, pose: POUSSE, yeux: "colere", bouche: "dents"}, {t: 0.3 + i * 0.1, pose: SURSAUT, yeux: "surpris", bouche: "o"}], dt)}))];},
		objets: (dt) => <Bus p={[28, elan(dt / 0.7) * 1.8, 11]} rot={[0, 0, 2 * elan(dt / 0.7)]} passagers={false} />},
	// 6 — « Avec les trente-huit élèves dedans. » : les vitres, de près
	{l: 4, cam: {pos: [27, 6.4, 24], vise: [27, 6.0, 11], fov: 30}, decor: rue,
		acteurs: (dt) => passagersBus([28, 1.8 + Math.sin(dt * 5) * 0.08, 11], [0, 0, 2], 1, (i) => eleve(i + 7), (i) => ({yeux: i % 2 ? "surpris" : "ouvert", bouche: "o", rot: Math.sin(dt * 5 + i) * 6})),
		objets: (dt) => <Bus p={[28, 1.8 + Math.sin(dt * 5) * 0.08, 11]} rot={[0, 0, 2]} passagers={false} />,
		insert: (dt) => <Etiquette x={1520} y={190} t="38 ÉLÈVES" fond="#ffcc00" c={ENCRE} dt={dt} />},
	// 7 — « Tu as fait les quatre kilomètres à pied… » : travelling de côté
	{l: 5, ...marchePortee(-40, {pos: [-40, 2.0, 30], vise: [-41, 4.6, 11], fov: 40, avance: 0})},
	// 8 — « … et tu es arrivé avec deux minutes d'avance. » : l'horloge
	{l: 5, mot: "et", cam: large(0, 0), decor: () => null, insert: (dt) => (<Plein fond="#1e6fe0">
		<g transform={`translate(960 480) scale(${0.9 + 0.1 * pop(dt)})`}><rect x={-470} y={-230} width={940} height={460} rx={80} fill="#12162a" stroke={ENCRE} strokeWidth={18} />
			<text y={96} textAnchor="middle" fontSize={330} fill="#4dff88" {...police}>7:58</text></g>
		<g transform={`translate(960 880) scale(${pop(Math.max(0, dt - 0.7))})`}><Texte x={0} y={0} t="2 MINUTES D'AVANCE" s={110} c="#ffcc00" /></g></Plein>)},
	// 9 — « Devant le portail, il y a Enzo. » : la sortie du collège, Enzo au milieu de sa bande
	{l: 6, cam: {pos: [X + 2.4, 1.3, 14.5], vise: [X + 1, 3.0, 0.5], fov: 42}, decor: clg,
		acteurs: (dt) => [...attroupement(dt), enzoGrille({tour: 0.2, yeux: "colere", bouche: "dents", pose: {...CROISES, tete: Math.sin(dt * 1.4) * 2}})]},
	// 10 — « Enzo, c'est le plus costaud du collège. »
	{l: 6, mot: "Enzo", occ: 2, cam: gros(ENZO_P[0], ENZO_P[2], -0.4, 1.14), decor: clg,
		acteurs: (dt) => [enzoGrille({tour: 0.2, ...jouer([{t: 0, pose: CROISES, yeux: "colere", bouche: "dents"}, {t: 0.5, pose: {brasDevant: [-128, -40], brasFond: [128, 40], mainDevant: "poing", mainFond: "poing"}, bouche: "malin"}], dt)})],
		insert: (dt) => <Etiquette x={1420} y={880} t="ENZO" fond="#e8343a" dt={dt} l={540} />},
	// 11 — « Depuis le CP, il t'appelle la crevette. » : les deux, tout petits, au même endroit
	{l: 7, cam: moyen(X + 1, 3.2, -0.3, {pos: [X + 0.4, 1.0, 9.2], vise: [X + 1.2, 1.4, 3.2]}), decor: clg,
		acteurs: (dt) => [enzo({nom: "enzoCP", s: 0.62, pos: [X - 0.6, 0, 3.2], tour: 0.6, yeux: "content", bouche: "dents", pose: {...POINTE, tete: Math.sin(dt * 9) * 3, saut: Math.abs(Math.sin(dt * 9)) * 8}}),
			toi({nom: "toiCP", s: 0.5, pos: [X + 3, 0, 3.2], tour: 0.3, gauche: true, yeux: "triste", bouche: "triste", pose: {brasDevant: [-10, 10], tete: 8}})],
		insert: () => <svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}}><rect width={1920} height={1080} fill="#ffb347" opacity={0.22} /><Texte x={250} y={170} t="AU CP" s={150} /></svg>},
	// 12 — « … la crevette. »
	{l: 7, mot: "la", cam: large(0, 0), decor: () => null, insert: (dt) => (<Plein fond="#ff5c8a">
		<g transform={`translate(960 430) scale(${1.5 * pop(dt)}) rotate(${-8 + Math.sin(dt * 7) * 4})`} stroke={ENCRE} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round">
			<path d="M -170 20 q 30 -150 190 -120 q 130 30 120 140 q -10 70 -90 60 q 60 -40 20 -90 q -60 -50 -150 10 q -50 40 -20 90 l -50 30 z" fill="#ff9a6b" />
			{[-60, 0, 60].map((x) => <path key={x} d={`M ${x} -86 q 10 60 -10 116`} fill="none" />)}
			<path d="M -170 20 l -70 -30 M -170 20 l -76 20" fill="none" /><circle cx={70} cy={-50} r={13} fill={ENCRE} stroke="none" />
			<path d="M 110 -70 q 90 -70 170 -40 M 120 -40 q 90 -20 150 30" fill="none" /></g>
		<Texte x={960} y={930} t="« LA CREVETTE »" s={170} /></Plein>)},
	// 13 — « Il te regarde poser le bus… » : Enzo sursaute
	{l: 8, cam: gros(ENZO_P[0], ENZO_P[2], 0.5, 1.14), decor: clg,
		acteurs: (dt) => [enzoGrille({tour: 0.6, ...jouer([{t: 0, pose: CROISES, yeux: "colere", bouche: "dents"}, {t: 0.2, pose: SURSAUT, yeux: "surpris", bouche: "o", regard: [8, -2]}], dt)})]},
	// 14 — tu poses le bus sur sa place
	{l: 8, mot: "poser", cam: {pos: [X + 30, 1.5, 30], vise: [X + 36, 4.2, 8], fov: 42}, decor: clg,
		acteurs: (dt) => {const k = elan(dt / 1.1), y = 1.8 * (1 - k); return [toi({pos: [X + 38, 0, 12.2], tour: 0.2, ...jouer([{t: 0, pose: LEVE, yeux: "blase", bouche: "ligne"}, {t: 0.05, d: 1.1, pose: {brasDevant: [-60, -120], brasFond: [60, 120], mainDevant: "ouverte", mainFond: "ouverte"}}, {t: 1.25, pose: HANCHES, bouche: "malin"}], dt)}),
			...passagersBus([PLACE[0], y, PLACE[2]], [0, 0, 2 * (1 - k)], 1, (i) => vert(i + 3), () => ({yeux: "surpris", bouche: "o"}))];},
		objets: (dt) => <><Bus p={[PLACE[0], 1.8 * (1 - elan(dt / 1.1)), PLACE[2]]} rot={[0, 0, 2 * (1 - elan(dt / 1.1))]} passagers={false} />{VELOS}</>},
	// 15 — « Délicatement. »
	{l: 8, mot: "Délicatement", cam: gros(X + 38, 12.2, -0.4), decor: clg, objets: () => busPlace(),
		acteurs: (dt) => [toi({pos: [X + 38, 0, 12.2], tour: 0.3, ...jouer([{t: 0, pose: {}, yeux: "blase", bouche: "ligne"}, {t: 0.1, pose: {brasDevant: [-100, -160], mainDevant: "index"}, yeux: "content", bouche: "sourire"}], dt)})]},
	// 16 — « Entre deux vélos. »
	{l: 8, mot: "Entre", cam: {pos: [X + 38, 1.4, 27], vise: [X + 38, 2.8, 7], fov: 44}, decor: clg, objets: () => busPlace(), acteurs: () => passagersPlace("surpris")},
	// 17 — « Il regarde le bus. »
	{l: 9, cam: gros(ENZO_P[0], ENZO_P[2], 0.5, 1.14), decor: clg, acteurs: (dt) => [enzoGrille({tour: 0.6, yeux: "surpris", bouche: "ligne", regard: [9, 0], pose: {tete: Math.min(6, dt * 20)}})]},
	// 18 — « Il regarde tes bras. » : tes petits bras
	{l: 9, mot: "Il", occ: 2, cam: {pos: [X + 24.4, 1.9, 16.6], vise: [X + 24, 1.9, 11.5], fov: 30, flou: 5}, decor: clg, objets: () => busPlace(),
		acteurs: (dt) => [toi({pos: TOI_P, tour: 0, yeux: "blase", bouche: "malin", ...jouer([{t: 0, pose: {}}, {t: 0.15, pose: {brasDevant: [-70, -150], brasFond: [70, 150], mainDevant: "poing", mainFond: "poing"}}], dt)})]},
	// 19 — « Il regarde encore le bus. »
	{l: 9, mot: "Il", occ: 3, cam: gros(ENZO_P[0], ENZO_P[2], 0.5, 1.14), decor: clg, acteurs: (dt) => [enzoGrille({tour: 0.6, yeux: "surpris", bouche: "o", regard: [9, 0], pose: {tete: 6 - Math.min(12, dt * 40)}})]},
	// 20 — « C'est… c'est un bus en plastique ? » : champ large, Enzo te montre le bus du doigt
	{l: 10, cam: {pos: [X + 12.4, 1.6, 17.6], vise: [X + 12.6, 2.3, 9.6], fov: 40}, decor: clg, objets: () => busPlace(),
		acteurs: (dt) => [enzo({pos: [X + 9.4, 0, 9.6], tour: 0.8, parle: true, ...jouer([{t: 0, pose: {}, yeux: "surpris"}, {t: 0.2, pose: POINTE}], dt)}), toi({pos: [X + 15.6, 0, 9.9], tour: 0.5, gauche: true, yeux: "blase", bouche: "malin", pose: HANCHES}), ...passagersPlace()]},
	{l: 10, mot: "c'est", occ: 2, cam: gros(X + 9.4, 9.6, 0.6, 1.14), decor: clg, acteurs: () => [enzo({pos: [X + 9.4, 0, 9.6], tour: 0.6, yeux: "surpris", parle: true, pose: POINTE})]},
	// 22 — « Tu ouvres la porte. »
	{l: 11, cam: {pos: [X + 41, 1.6, 19], vise: [X + 44.4, 2.4, 10.4], fov: 42}, decor: clg, objets: (dt) => busPlace(elan(dt / 0.5)),
		acteurs: (dt) => [toi({pos: [X + 42.4, 0, 11.6], tour: 0.7, ...jouer([{t: 0, pose: BOUT_DES_DOIGTS, yeux: "blase", bouche: "ligne"}, {t: 0.55, pose: MONTRE, bouche: "malin"}], dt)})]},
	// 23 — « Trente-huit élèves descendent, un peu verts. »
	{l: 11, mot: "Trente", cam: {pos: [X + 49, 1.5, 19], vise: [X + 47.5, 2.2, 11], fov: 42}, decor: clg, objets: () => busPlace(1),
		acteurs: (dt) => [0, 1, 2, 3, 4].map((i) => ({nom: `v${i}`, ...vert(i + 3), pos: [X + 45 + i * 1.5 + dt * 0.5, 0, 10.4 + (i % 2) * 1.3] as V3, tour: 0.6, gauche: i % 2 === 1, yeux: "triste" as const, bouche: "triste" as const,
			pose: {buste: Math.sin(dt * 5 + i * 2) * 9, tete: Math.sin(dt * 4 + i) * 9, brasDevant: [-20, 80] as [number, number], mainDevant: "ouverte" as const}}))},
	// 24 — « Le chauffeur te tend sa casquette. »
	{l: 12, cam: moyen(X + 47, 12, 0, {pos: [X + 47, 1.7, 20.4]}), decor: clg, objets: () => busPlace(1),
		acteurs: (dt) => [chauffeur({pos: [X + 49.4, 0, 12], tour: 0.8, gauche: true, yeux: "content", bouche: "sourire", casquette: dt > 0.35 ? undefined : CHAUFFEUR2.casquette, ...jouer([{t: 0, pose: {brasDevant: [-128, 170]}}, {t: 0.35, pose: {...MONTRE, mainDevant: "poing", tenu: CHAUFFEUR2.casquette}}], dt)}),
			toi({pos: [X + 44.6, 0, 12], tour: 0.8, yeux: "ouvert", bouche: "sourire"})]},
	// 25 — « Tiens. C'est toi le chauffeur, maintenant. »
	{l: 12, mot: "Tiens", cam: gros(X + 49.4, 12, 0.5, 1.06), decor: clg, objets: () => busPlace(1), acteurs: () => [chauffeur({pos: [X + 49.4, 0, 12], tour: 0.3, gauche: true, yeux: "content", parle: true, casquette: undefined, pose: {brasDevant: [78, 112], mainDevant: "poing", tenu: CHAUFFEUR2.casquette}})]},
	{l: 12, mot: "maintenant", cam: gros(X + 44.6, 12, -0.5), decor: clg, objets: () => busPlace(1),
		acteurs: (dt) => [toi({pos: [X + 44.6, 0, 12], tour: 0.2, casquette: dt > 0.55 ? CHAUFFEUR2.casquette : undefined, ...jouer([{t: 0, pose: {brasDevant: [40, 80], mainDevant: "poing", tenu: CHAUFFEUR2.casquette}, yeux: "ouvert", bouche: "ligne"}, {t: 0.2, pose: {brasDevant: [-140, 168], mainDevant: "poing", tenu: CHAUFFEUR2.casquette}}, {t: 0.55, pose: {brasDevant: [-140, 168]}, yeux: "blase", bouche: "malin"}], dt)})]},
	// 27 — « Pour comprendre comment une crevette porte un bus… »
	{l: 13, cam: {pos: [X + 30, 1.5, 22], vise: [X + 30, 2.6, 8], fov: 44}, decor: clg, objets: () => busPlace(1),
		acteurs: (dt) => [toi({pos: [X + 32, 0, 12], tour: 0.2, casquette: "#1f3fb0", ...jouer([{t: 0, pose: HANCHES, yeux: "blase", bouche: "malin"}, {t: 1.0, pose: HAUSSE, yeux: "content"}], dt)}),
			enzo({pos: [X + 24.5, 0, 10.5], tour: 0.7, yeux: "surpris", bouche: "o", pose: {brasDevant: [-8, 4], tete: 4}}), figurant(3, {pos: [X + 21.6, 0, 9.4], tour: 0.7, yeux: "surpris", bouche: "o"}), figurant(6, {pos: [X + 37, 0, 10], tour: 0.6, gauche: true, yeux: "content", bouche: "sourire", pose: LEVE})]},
	// 28 — « … il faut revenir quinze ans en arrière. »
	{l: 13, mot: "il", cam: large(0, 0), decor: () => null, insert: (dt) => (<Plein fond="#231a3d">
		<g transform={`translate(960 430) rotate(${-dt * 220})`} fill="none" stroke="#ffcc00" strokeWidth={34} strokeLinecap="round"><path d="M 0 -190 A 190 190 0 1 0 190 0" /><path d="M 190 0 l -60 -70 M 190 0 l 70 -60" /></g>
		<Texte x={960} y={890} t="15 ANS PLUS TÔT" s={190} c="#ffcc00" trait={0} /></Plein>)},
];
