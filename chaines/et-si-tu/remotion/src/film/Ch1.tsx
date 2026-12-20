// CHAPITRE 1 (« Accroche », lignes 0 à 13) + OUTILS COMMUNS à tous les chapitres. Écrit le 14/12/2026 : c'est le gabarit des suivants.
// Un plan = {l, mot} (ancre sur la voix), caméra, décor 3D, acteurs 2D, objets 3D, insert 2D.
import React from "react";
import {spring} from "remotion";
import {mat} from "../moteur/Perso";
import {ArbreE, Lumieres, MaisonE} from "../Etalon";
import {Plaque, affiche} from "../moteur/Lieux";
import {Car, College, Exterieur} from "../moteur/Decors";
import {ENZO2, TOI2} from "../plat/Troupe2D";
import {Acteur, Cam, FPS, V3} from "./Scene";

export const X = 200; // le collège est à x = 200, la route de la panne à x = 0
export const ENCRE = "#141018";
export const police = {fontFamily: "Outfit, sans-serif", fontWeight: 900} as const;
export const PEAU = "#ffe0c2";
const CHAUFFEUR = {s: 1.1, haut: "#3f6fd0", bas: "#30323a", chaussures: "#2b2b33", cheveux: "#3a2a1e", coiffure: "ras" as const, peau: PEAU};
const ELEVES = [
	{s: 0.9, haut: "#2fb7a6", bas: "#2b2b33", chaussures: "#f4f1ea", cheveux: "#b5521a", coiffure: "couettes" as const},
	{s: 0.94, haut: "#d94f8a", bas: "#31406e", chaussures: "#ffd84a", cheveux: "#3a2a1e", coiffure: "epi" as const},
	{s: 0.88, haut: "#ffcc33", bas: "#4a4038", chaussures: "#e8343a", cheveux: "#5a2e1a", coiffure: "carre" as const},
	{s: 0.92, haut: "#7a5ad0", bas: "#30323a", chaussures: "#f4f1ea", cheveux: "#1d1a22", coiffure: "ras" as const},
];
export const toi = (a: Partial<Acteur> & {pos: V3}): Acteur => ({nom: "toi", ...TOI2, peau: PEAU, ...a});
export const enzo = (a: Partial<Acteur> & {pos: V3}): Acteur => ({nom: "enzo", ...ENZO2, peau: PEAU, ...a});
export const chauffeur = (a: Partial<Acteur> & {pos: V3}): Acteur => ({nom: "chauffeur", ...CHAUFFEUR, casquette: "#1f3fb0", ...a});
export const BRAS_LEVE = {brasDevant: [-158, -172] as [number, number], brasFond: [158, 172] as [number, number]};
export const HANCHES = {brasDevant: [-42, 58] as [number, number], brasFond: [40, -50] as [number, number]};

export type Ctx = {t: number; dt: number; k: number};
/** `lieu` "aucun" = insert plein écran sans décor. `decor` = le décor 3D complet du plan (lumières comprises) ; absent = l'extérieur du chapitre 1. */
export type Plan = {l: number; mot?: string; occ?: number; cam: Cam; lieu: string; decor?: (c: Ctx) => React.ReactNode; dx?: (c: Ctx) => number;
	acteurs?: (c: Ctx) => Acteur[]; objets?: (c: Ctx) => React.ReactNode; insert?: (c: Ctx) => React.ReactNode};
export const gros = (x: number, z: number, y = 4.9, dx = -0.5): Cam => ({pos: [x + dx, y - 0.5, z + 9.4], vise: [x, y - 0.75, z], fov: 26, flou: 6});
export const pop = (dt: number) => spring({frame: dt * FPS, fps: FPS, config: {damping: 11, stiffness: 190}});

// ---------------------------------------------------------------- accessoires 3D et inserts
const Velo: React.FC<{pos: V3; c: string}> = ({pos, c}) => (<group position={pos}>
	{[-0.8, 0.8].map((x) => <mesh key={x} position={[x, 0.62, 0]} material={mat("#22232b", 0.7)}><torusGeometry args={[0.6, 0.08, 8, 22]} /></mesh>)}
	<mesh material={mat(c, 0.4)} position={[0, 1.0, 0]} rotation={[0, 0, 0.14]}><boxGeometry args={[1.7, 0.1, 0.1]} /></mesh>
	<mesh material={mat(c, 0.4)} position={[0.8, 1.2, 0]}><boxGeometry args={[0.1, 0.9, 0.1]} /></mesh>
	<mesh material={mat("#22232b", 0.6)} position={[-0.5, 1.3, 0]}><boxGeometry args={[0.5, 0.1, 0.24]} /></mesh>
</group>);
const Fumee: React.FC<{pos: V3; t: number}> = ({pos, t}) => (<group position={pos}>{[0, 1, 2, 3].map((i) => {
	const a = (t * 0.55 + i * 0.25) % 1;
	return <mesh key={i} position={[Math.sin(i * 2 + t * 2) * 0.4 + a * 0.6, a * 4, 0]} scale={0.5 + a * 1.1}><sphereGeometry args={[1, 16, 12]} /><meshBasicMaterial color="#5d5a66" transparent opacity={0.9 * (1 - a)} /></mesh>;
})}</group>);
export const Plein: React.FC<{fond: string; children: React.ReactNode}> = ({fond, children}) =>
	<svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}}><rect width={1920} height={1080} fill={fond} />{children}</svg>;
export const Texte: React.FC<{x: number; y: number; t: string; s: number; c?: string; trait?: number}> = ({x, y, t, s, c = "#fff", trait = 16}) =>
	<text x={x} y={y} textAnchor="middle" fontSize={s} fill={c} stroke={ENCRE} strokeWidth={trait} paintOrder="stroke fill" strokeLinejoin="round" {...police}>{t}</text>;
export const Etiquette: React.FC<{x: number; y: number; t: string; fond: string; dt: number; c?: string; l?: number}> = ({x, y, t, fond, dt, c = "#fff", l = 660}) => (
	<svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}}><g transform={`translate(${x} ${y}) scale(${pop(dt)}) rotate(-5)`}>
		<rect x={-l / 2} y={-105} width={l} height={210} rx={40} fill={fond} stroke={ENCRE} strokeWidth={12} /><Texte x={0} y={44} t={t} s={120} c={c} trait={0} /></g></svg>);

// ---------------------------------------------------------------- les plans du chapitre 1 (lignes 0 à 13)
const levage = (c: Ctx, tour = 0.5, marche = 0): Acteur[] => [toi({pos: [0, 0, 9.4], tour, yeux: "blase", bouche: "malin", pose: BRAS_LEVE, marche: marche || undefined})];
const busLeve = (c: Ctx, x = 0.8) => <Car pos={[x, 4.75 + Math.sin(c.t * 9) * 0.05, 7.6]} rot={[0, 0, -3]} echelle={0.9} />;
const panne = (c: Ctx) => <><Car pos={[0, 0, 9]} /><Fumee pos={[7.8, 4.2, 9]} t={c.t} /></>;
const pousseurs = (c: Ctx): Acteur[] => ELEVES.map((e, i) => ({nom: `el${i}`, ...e, peau: PEAU, pos: [-8.8 - (i % 2) * 0.6, 0, 7.4 + i * 1.2] as V3, tour: 1, yeux: "colere" as const, bouche: "dents" as const,
	pose: {brasDevant: [82, 86] as [number, number], brasFond: [76, 84] as [number, number], buste: 14, jambeDevant: [-22, -30] as [number, number], jambeFond: [16, 6] as [number, number]}}));
const enzoP = (x: Partial<Acteur>): Acteur => enzo({pos: [X - 10.5, 0, 10], ...x});
export const PLANS_CH1: Plan[] = [
	// 0 — « Et si tu avais grandi avec une gravité fois cent ? » : tu marches, le car sur l'épaule
	{l: 0, cam: {pos: [-2, 4.6, 36], vise: [0, 5.4, 8], fov: 31}, lieu: "route", dx: (c) => -c.dt * 7, acteurs: (c) => levage(c, 0.7, 9).map((a) => ({...a, gauche: true})), objets: (c) => busLeve(c)},
	// 1 — « Ce matin, le bus du collège est tombé en panne. »
	{l: 1, cam: {pos: [2, 4, 34], vise: [2, 3.5, 9], fov: 32}, lieu: "route", objets: panne, acteurs: () => [chauffeur({pos: [11.5, 0, 10.5], tour: 0.3, yeux: "triste", bouche: "triste"})]},
	// 2 — « Le chauffeur a demandé à tout le monde… » : gros plan chauffeur, qui parle
	{l: 2, cam: gros(11.5, 10.5), lieu: "route", objets: panne, acteurs: () => [chauffeur({pos: [11.5, 0, 10.5], tour: 0.2, yeux: "triste", parle: true, pose: {brasDevant: [-120, -150]}})]},
	// 3 — « … de descendre pousser. » : les élèves poussent, en vain
	{l: 2, mot: "descendre", cam: {pos: [-24, 5.5, 22], vise: [-8, 3.2, 9], fov: 30}, lieu: "route", objets: panne, acteurs: pousseurs},
	// 4 — « Toi, tu l'as posé… » : toi, un doigt levé
	{l: 3, cam: gros(-15, 11), lieu: "route", objets: panne, acteurs: () => [toi({pos: [-15, 0, 11], tour: 0.3, yeux: "blase", bouche: "malin", pose: {brasDevant: [-150, -172]}})]},
	// 5 — « … sur ton épaule. » : le car en l'air
	{l: 3, mot: "sur", cam: {pos: [-2, 4.6, 33], vise: [-1.5, 5.6, 8], fov: 31}, lieu: "route", acteurs: (c) => levage(c, 0.3), objets: (c) => busLeve(c)},
	// 6 — « Avec les trente-huit élèves dedans. »
	{l: 4, cam: {pos: [1.6, 9.2, 21], vise: [1.6, 8.9, 7.4], fov: 24}, lieu: "route", objets: (c) => busLeve(c), insert: (c) => <Etiquette x={1500} y={200} t="38 ÉLÈVES" fond="#ffcc00" c={ENCRE} dt={c.dt} />},
	// 7 — « Tu as fait les quatre kilomètres à pied… »
	{l: 5, cam: {pos: [-2, 4.6, 36], vise: [0, 5.4, 8], fov: 31}, lieu: "route", dx: (c) => -c.dt * 7, acteurs: (c) => levage(c, 0.7, 9).map((a) => ({...a, gauche: true})), objets: (c) => busLeve(c)},
	// 8 — « … et tu es arrivé avec deux minutes d'avance. » : insert horloge
	{l: 5, mot: "et", cam: {pos: [0, 4, 30], vise: [0, 4, 0], fov: 30}, lieu: "aucun", insert: (c) => (<Plein fond="#1e6fe0">
		<g transform={`translate(960 480) scale(${0.9 + 0.1 * pop(c.dt)})`}><rect x={-470} y={-230} width={940} height={460} rx={80} fill="#12162a" stroke={ENCRE} strokeWidth={18} />
			<text y={96} textAnchor="middle" fontSize={330} fill="#4dff88" {...police}>7:58</text></g>
		<g transform={`translate(960 880) scale(${pop(Math.max(0, c.dt - 0.7))})`}><Texte x={0} y={0} t="2 MINUTES D'AVANCE" s={110} c="#ffcc00" /></g></Plein>)},
	// 9 — « Devant le portail, il y a Enzo. »
	{l: 6, cam: {pos: [X - 12, 4.6, 27], vise: [X - 10.5, 4.3, 10], fov: 30}, lieu: "college", acteurs: () => [enzoP({tour: 0.2, yeux: "colere", bouche: "dents", pose: HANCHES})]},
	// 10 — « Enzo, c'est le plus costaud du collège. »
	{l: 6, mot: "Enzo", occ: 2, cam: gros(X - 10.5, 10, 5.4), lieu: "college", acteurs: () => [enzoP({tour: 0.2, yeux: "colere", bouche: "dents", pose: HANCHES})], insert: (c) => <Etiquette x={1400} y={880} t="ENZO" fond="#e8343a" dt={c.dt} l={560} />},
	// 11 — « Depuis le CP, il t'appelle la crevette. » : retour au CP
	{l: 7, cam: {pos: [X, 2.6, 2], vise: [X, 2.0, -12], fov: 30}, lieu: "college", acteurs: () => [
		enzo({nom: "enzoCP", s: 0.66, pos: [X - 2, 0, -12], tour: 0.6, yeux: "content", bouche: "dents", pose: {brasDevant: [70, 86]}}),
		toi({nom: "toiCP", s: 0.52, pos: [X + 2, 0, -12], tour: 0.3, gauche: true, yeux: "triste", bouche: "triste"})],
		insert: () => <svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}}><rect width={1920} height={1080} fill="#ffb347" opacity={0.2} /><Texte x={260} y={170} t="AU CP" s={150} /></svg>},
	// 12 — « … la crevette. » : insert
	{l: 7, mot: "la", cam: {pos: [0, 4, 30], vise: [0, 4, 0], fov: 30}, lieu: "aucun", insert: (c) => (<Plein fond="#ff5c8a">
		<g transform={`translate(960 430) scale(${1.5 * pop(c.dt)}) rotate(${-8 + Math.sin(c.dt * 7) * 4})`} stroke={ENCRE} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round">
			<path d="M -170 20 q 30 -150 190 -120 q 130 30 120 140 q -10 70 -90 60 q 60 -40 20 -90 q -60 -50 -150 10 q -50 40 -20 90 l -50 30 z" fill="#ff9a6b" />
			{[-60, 0, 60].map((x) => <path key={x} d={`M ${x} -86 q 10 60 -10 116`} fill="none" />)}
			<path d="M -170 20 l -70 -30 M -170 20 l -76 20" fill="none" /><circle cx={70} cy={-50} r={13} fill={ENCRE} stroke="none" />
			<path d="M 110 -70 q 90 -70 170 -40 M 120 -40 q 90 -20 150 30" fill="none" /></g>
		<Texte x={960} y={930} t="« LA CREVETTE »" s={170} /></Plein>)},
	// 13 — « Il te regarde poser le bus sur sa place de parking. » : Enzo, bouche bée
	{l: 8, cam: gros(X - 10.5, 10, 5.4), lieu: "college", acteurs: () => [enzoP({tour: 0.6, yeux: "surpris", bouche: "o"})]},
	// 14 — tu poses le car
	{l: 8, mot: "poser", cam: {pos: [X, 4.6, 36], vise: [X + 1, 4.5, 7], fov: 32}, lieu: "college", acteurs: (c) => [toi({pos: [X + 1.6, 0, 10.5], tour: 0.2, yeux: "blase", bouche: "malin",
		pose: c.dt < 1.6 ? BRAS_LEVE : {}}), enzoP({tour: 0.8, yeux: "surpris", bouche: "o"})],
		objets: (c) => <Car pos={[X + 3, (1 - Math.min(1, c.dt / 1.6)) * 4.75, 6.6]} rot={[0, 0, -(1 - Math.min(1, c.dt / 1.6)) * 3]} echelle={0.9} />},
	// 15 — « Délicatement. »
	{l: 8, mot: "Délicatement", cam: gros(X + 1.6, 10.5), lieu: "college", objets: () => <Car pos={[X + 3, 0, 6.6]} echelle={0.9} />, acteurs: () => [toi({pos: [X + 1.6, 0, 10.5], tour: 0.2, yeux: "blase", bouche: "ligne", pose: {brasDevant: [-150, -172]}})]},
	// 16 — « Entre deux vélos. »
	{l: 8, mot: "Entre", cam: {pos: [X + 3, 3, 27], vise: [X + 3, 2.6, 6.6], fov: 38}, lieu: "college", objets: () => <Car pos={[X + 3, 0, 6.6]} echelle={0.9} />},
	// 17 — « Il regarde le bus. »
	{l: 9, cam: gros(X - 10.5, 10, 5.4), lieu: "college", acteurs: () => [enzoP({tour: 0.6, yeux: "surpris", bouche: "ligne", regard: [8, 0]})]},
	// 18 — « Il regarde tes bras. »
	{l: 9, mot: "Il", occ: 2, cam: {pos: [X + 0.6, 2.9, 21], vise: [X + 1.6, 2.7, 10.5], fov: 24, flou: 4}, lieu: "college", objets: () => <Car pos={[X + 3, 0, 6.6]} echelle={0.9} />, acteurs: () => [toi({pos: [X + 1.6, 0, 10.5], tour: 0, yeux: "blase", bouche: "malin", pose: {brasDevant: [-34, -150], brasFond: [34, 150]}})]},
	// 19 — « Il regarde encore le bus. »
	{l: 9, mot: "Il", occ: 3, cam: gros(X - 10.5, 10, 5.4), lieu: "college", acteurs: () => [enzoP({tour: 0.6, yeux: "surpris", bouche: "o", regard: [8, 0]})]},
	// 20 — « C'est… c'est un bus en plastique ? »
	{l: 10, cam: {pos: [X - 10, 4.5, 30], vise: [X - 3, 4, 8], fov: 34}, lieu: "college", objets: () => <Car pos={[X + 3, 0, 6.6]} echelle={0.9} />, acteurs: () => [enzoP({tour: 0.8, yeux: "surpris", parle: true, pose: {brasDevant: [70, 84]}}), toi({pos: [X + 1.6, 0, 10.5], tour: 0.5, gauche: true, yeux: "blase", bouche: "malin"})]},
	{l: 10, mot: "c'est", occ: 2, cam: gros(X - 10.5, 10, 5.4), lieu: "college", acteurs: () => [enzoP({tour: 0.6, yeux: "surpris", parle: true})]},
	// 22 — « Tu ouvres la porte. »
	{l: 11, cam: {pos: [X + 13, 3.8, 26], vise: [X + 10.4, 3.3, 8.5], fov: 30}, lieu: "college", objets: () => <Car pos={[X + 3, 0, 6.6]} echelle={0.9} />, acteurs: () => [toi({pos: [X + 12.4, 0, 9.4], tour: 0.8, gauche: true, yeux: "blase", bouche: "malin", pose: {brasDevant: [78, 86]}})]},
	// 23 — « Trente-huit élèves descendent, un peu verts. »
	{l: 11, mot: "Trente", cam: {pos: [X + 14, 4, 25], vise: [X + 13.5, 3.4, 10.5], fov: 32}, lieu: "college", objets: () => <Car pos={[X + 3, 0, 6.6]} echelle={0.9} />,
		acteurs: (c) => ELEVES.map((e, i) => ({nom: `el${i}`, ...e, peau: "#b9ec9a", pos: [X + 11.4 + i * 1.7 + c.dt * 0.6, 0, 10 + (i % 2) * 1.6] as V3, tour: 0.5, gauche: i % 2 === 0, yeux: "triste" as const, bouche: "triste" as const, pose: {buste: Math.sin(c.t * 5 + i * 2) * 8, tete: Math.sin(c.t * 4 + i) * 8}}))},
	// 24 — « Le chauffeur te tend sa casquette. »
	{l: 12, cam: {pos: [X + 16, 3.9, 25], vise: [X + 16, 3.5, 11], fov: 30}, lieu: "college", acteurs: () => [chauffeur({pos: [X + 19, 0, 11], tour: 0.8, gauche: true, yeux: "content", bouche: "sourire", pose: {brasDevant: [-70, -84]}}), toi({pos: [X + 13, 0, 11], tour: 0.8, yeux: "ouvert", bouche: "sourire"})]},
	// 25 — « Tiens. C'est toi le chauffeur, maintenant. »
	{l: 12, mot: "Tiens", cam: gros(X + 19, 11, 4.9, 0.8), lieu: "college", acteurs: () => [chauffeur({pos: [X + 19, 0, 11], tour: 0.3, gauche: true, yeux: "content", parle: true, casquette: undefined})]},
	{l: 12, mot: "maintenant", cam: gros(X + 13, 11, 4.9, -0.8), lieu: "college", acteurs: () => [toi({pos: [X + 13, 0, 11], tour: 0.2, yeux: "blase", bouche: "malin", casquette: "#1f3fb0"})]},
	// 27 — « Pour comprendre comment une crevette porte un bus… »
	{l: 13, cam: {pos: [X, 4.6, 36], vise: [X, 4.5, 7], fov: 32}, lieu: "college", objets: () => <Car pos={[X + 3, 0, 6.6]} echelle={0.9} />, acteurs: () => [toi({pos: [X + 3, 0, 12], tour: 0, yeux: "blase", bouche: "malin", casquette: "#1f3fb0"}), enzoP({tour: 0.8, yeux: "surpris", bouche: "o"})]},
	// 28 — « … il faut revenir quinze ans en arrière. »
	{l: 13, mot: "il", cam: {pos: [0, 4, 30], vise: [0, 4, 0], fov: 30}, lieu: "aucun", insert: (c) => (<Plein fond="#231a3d">
		<g transform={`translate(960 430) rotate(${-c.k * 300})`} fill="none" stroke="#ffcc00" strokeWidth={34} strokeLinecap="round"><path d="M 0 -190 A 190 190 0 1 0 190 0" /><path d="M 190 0 l -60 -70 M 190 0 l 70 -60" /></g>
		<Texte x={960} y={890} t="15 ANS PLUS TÔT" s={190} c="#ffcc00" trait={0} /></Plein>)},
];
/** Décor du chapitre 1 : la route de la panne (x ≈ 0) et le collège (x ≈ 200), dans le même monde. */
export const decorExterieur = (lieu: string) => (<>
	<Lumieres cible={lieu === "college" ? [X, 0, 0] : [0, 0, 0]} />
	<Exterieur>
		{[-60, -34, -22, 25, 48, 80, 120, 160, 176, 226, 250].map((x, i) => <ArbreE key={x} pos={[x, 0, -7 - (i % 3) * 5]} s={1.0 + (i % 2) * 0.15} />)}
		<MaisonE pos={[-44, 0, -26]} l={16} h={9} p={11} mur="#efe7d2" /><MaisonE pos={[38, 0, -28]} l={18} h={10} p={12} />
		<College pos={[X, 0, -30]} />
		<group position={[-34, 0, 0]}>
			<mesh position={[0, 2.4, 0]} material={mat("#c9ccd6", 0.5)} castShadow><cylinderGeometry args={[0.14, 0.14, 4.8, 10]} /></mesh>
			<Plaque pos={[0, 5.2, 0.1]} l={6.4} h={1.7} tex={affiche(["COLLÈGE 4 km"], "#1e6fe0", "#ffffff", 900, 240, false)} cle="panneau4" ep={0.14} />
		</group>
		{lieu === "college" && <><Velo pos={[X - 5.4, 0, 6.6]} c="#ff2d2d" /><Velo pos={[X + 12.4, 0, 5.2]} c="#1e90ff" /></>}
	</Exterieur>
</>);
