// Première minute du pilote « gravité ×100 » : découpage commun aux deux essais de style (2D à plat et 3D).
// Les deux versions suivent exactement les mêmes plans, calés sur la voix, pour comparer le rendu et le temps de fabrication.
import React from "react";
import {interpolate, spring} from "remotion";
import mots from "./mots-minute.json";

export const FPS = 30;
export const DUREE_MINUTE = 49.4;
/** Début de chaque plan, en secondes (voir la liste commentée dans les fichiers de scène). */
export const PLANS = [0, 1.12, 2.45, 3.99, 5.42, 6.57, 8.3, 8.96, 10.16, 11.98, 14.35, 16.76, 18.66, 19.59, 21.65, 22.96, 24.21, 24.93, 27.14, 28.18,
	29.1, 30.71, 32.53, 33.97, 35.95, 37.52, 39.97, 42.09, 43.31, 44.37, 46.96, 47.65];
/** Plan courant, avancement k (0 → 1) et temps écoulé dans le plan. */
export const planA = (t: number) => {
	let n = 0;
	while (n + 1 < PLANS.length && PLANS[n + 1] <= t) n++;
	const fin = n + 1 < PLANS.length ? PLANS[n + 1] : DUREE_MINUTE;
	return {n, k: Math.min(1, (t - PLANS[n]) / (fin - PLANS[n])), dt: t - PLANS[n]};
};
/** Ouverture de la bouche (0 fermé, 1 moyen, 2 grand) d'après les mots de la voix. */
export const parle = (t: number) => {
	for (const [d, f] of mots as number[][]) if (t >= d && t < f) return Math.sin((t - d) * 26) > 0 ? 2 : 1;
	return 0;
};

const ENCRE = "#231a3d";
const police = {fontFamily: "Outfit, sans-serif", fontWeight: 900} as const;
const pop = (dt: number) => spring({frame: dt * FPS, fps: FPS, config: {damping: 11, stiffness: 190}});
const Plein: React.FC<{fond: string; children: React.ReactNode}> = ({fond, children}) =>
	<svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}}><rect width={1920} height={1080} fill={fond} />{children}</svg>;
const Texte: React.FC<{x: number; y: number; t: string; s: number; c?: string; trait?: number}> = ({x, y, t, s, c = "#fff", trait = 16}) =>
	<text x={x} y={y} textAnchor="middle" fontSize={s} fill={c} stroke={ENCRE} strokeWidth={trait} paintOrder="stroke fill" strokeLinejoin="round" {...police}>{t}</text>;

/** Inserts 2D, communs aux deux styles (TOI coupe aussi sa 3D par des inserts à plat). */
export const Inserts: React.FC<{n: number; dt: number; k: number}> = ({n, dt, k}) => {
	const s = pop(dt);
	if (n === 8) return (<svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}}>
		<g transform={`translate(1500 190) scale(${s}) rotate(-6)`}><rect x={-330} y={-110} width={660} height={220} rx={40} fill="#ffcc00" stroke={ENCRE} strokeWidth={14} /><Texte x={0} y={46} t="38 ÉLÈVES" s={120} c={ENCRE} trait={0} /></g>
	</svg>);
	if (n === 10) return (<Plein fond="#1e6fe0">
		<g transform={`translate(960 500) scale(${0.9 + 0.1 * s})`}>
			<rect x={-470} y={-230} width={940} height={460} rx={80} fill="#12162a" stroke={ENCRE} strokeWidth={18} />
			<text y={96} textAnchor="middle" fontSize={330} fill="#4dff88" {...police}>7:58</text>
		</g>
		<g transform={`translate(960 880) scale(${pop(Math.max(0, dt - 0.9))})`}><Texte x={0} y={0} t="2 MINUTES D'AVANCE" s={110} c="#ffcc00" /></g>
	</Plein>);
	if (n === 13) return (<svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}}>
		<g transform={`translate(1380 880) scale(${s}) rotate(-4)`}><rect x={-300} y={-96} width={600} height={170} rx={30} fill="#7a2cff" stroke={ENCRE} strokeWidth={14} /><Texte x={0} y={34} t="ENZO" s={130} trait={0} /></g>
	</svg>);
	if (n === 15) return (<Plein fond="#ff5c8a">
		<g transform={`translate(960 430) scale(${1.5 * s}) rotate(${-8 + Math.sin(dt * 7) * 4})`} stroke={ENCRE} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round">
			<path d="M -170 20 q 30 -150 190 -120 q 130 30 120 140 q -10 70 -90 60 q 60 -40 20 -90 q -60 -50 -150 10 q -50 40 -20 90 l -50 30 z" fill="#ff9a6b" />
			{[-60, 0, 60].map((x) => <path key={x} d={`M ${x} -86 q 10 60 -10 116`} fill="none" />)}
			<path d="M -170 20 l -70 -30 M -170 20 l -76 20" fill="none" /><circle cx={70} cy={-50} r={13} fill={ENCRE} stroke="none" />
			<path d="M 110 -70 q 90 -70 170 -40 M 120 -40 q 90 -20 150 30" fill="none" />
		</g>
		<Texte x={960} y={930} t="« LA CREVETTE »" s={170} />
	</Plein>);
	if (n === 31) return (<Plein fond="#231a3d">
		<g transform={`translate(960 430) rotate(${-k * 300})`} fill="none" stroke="#ffcc00" strokeWidth={34} strokeLinecap="round"><path d="M 0 -190 A 190 190 0 1 0 190 0" /><path d="M 190 0 l -60 -70 M 190 0 l 70 -60" /></g>
		<Texte x={960} y={890} t="15 ANS PLUS TÔT" s={190} c="#ffcc00" trait={0} />
	</Plein>);
	return null;
};
export const zoomDoux = (k: number, force = 0.06) => 1 + interpolate(k, [0, 1], [0, force]);
