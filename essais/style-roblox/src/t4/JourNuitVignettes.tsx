// « Le jour et la nuit » (v18) : incrustations du jeu des échanges (vignettes rondes en fondu, en haut de l'image, jamais sur un visage).
import React from "react";
import {AbsoluteFill} from "remotion";
import {k01, lis} from "./JourNuitCommun";

export type NomVignette = "ciel" | "papillon" | "ombre" | "lucioles" | "lune" | "lac";
const S = Math.sin, C = Math.cos;
const Dessin: React.FC<{nom: NomVignette; t: number}> = ({nom, t}) => {
	if (nom === "ciel") return (<>
		<rect x={-200} y={-200} width={400} height={400} fill="url(#jnCiel)" />
		<circle cx={82} cy={-84} r={44} fill="#fff2b0" /><circle cx={82} cy={-84} r={66 + 5 * S(t * 3)} fill="#fff2b0" opacity={0.28} />
		{[[-80, -10, 1], [50, 62, 0.8], [-20, 120, 1.15]].map(([x, y, s], i) => <g key={i} transform={`translate(${x + ((t * 22 + i * 40) % 60) - 30} ${y}) scale(${s})`} fill="#fff"><ellipse cx={0} cy={0} rx={62} ry={26} /><circle cx={-18} cy={-18} r={28} /><circle cx={22} cy={-14} r={22} /></g>)}
	</>);
	if (nom === "papillon") {
		const b = 0.35 + 0.65 * Math.abs(S(t * 13));
		return (<>
			<rect x={-200} y={-200} width={400} height={400} fill="#8fcf62" />
			{[[-110, 90], [90, 110], [-40, 135], [130, -30], [-135, -50]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}>{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={14 * C((a * Math.PI) / 180)} cy={14 * S((a * Math.PI) / 180)} r={11} fill={i % 2 ? "#fff" : "#ffd0e4"} />)}<circle r={9} fill="#ffc93c" /></g>)}
			<g transform={`translate(${28 * S(t * 2.1)} ${18 * S(t * 3.3) - 10}) rotate(${10 * S(t * 2)})`}>
				<g transform={`scale(${b} 1)`}><path d="M0 -8 C-40 -96 -128 -70 -108 -8 C-96 24 -40 26 0 4 Z" fill="#ff8a1e" stroke="#3a1c08" strokeWidth={8} /><path d="M0 8 C-44 20 -92 44 -70 80 C-46 108 -8 66 0 26 Z" fill="#ffb13c" stroke="#3a1c08" strokeWidth={8} /><path d="M0 -8 C40 -96 128 -70 108 -8 C96 24 40 26 0 4 Z" fill="#ff8a1e" stroke="#3a1c08" strokeWidth={8} /><path d="M0 8 C44 20 92 44 70 80 C46 108 8 66 0 26 Z" fill="#ffb13c" stroke="#3a1c08" strokeWidth={8} /></g>
				<rect x={-7} y={-34} width={14} height={76} rx={7} fill="#3a1c08" /><path d="M-3 -32 Q-18 -62 -30 -64 M3 -32 Q18 -62 30 -64" stroke="#3a1c08" strokeWidth={5} fill="none" />
			</g>
		</>);
	}
	if (nom === "ombre") {
		const a = 8 * S(t * 4);
		return (<>
			<rect x={-200} y={-200} width={400} height={400} fill="#9ad268" />
			{Array.from({length: 22}, (_, i) => <path key={i} d={`M${-170 + i * 16} ${40 + ((i * 53) % 120)} q4 -22 ${3 * S(t * 3 + i)} -30`} stroke="#5f9c3e" strokeWidth={6} fill="none" strokeLinecap="round" />)}
			{/* l'enfant et son ombre longue, au soleil bas */}
			<g fill="#2f5a2a" opacity={0.75} transform="translate(-48 66) skewX(-48) scale(1 0.62)"><circle cx={0} cy={118} r={30} /><rect x={-24} y={22} width={48} height={70} rx={12} /><rect x={-22} y={-4} width={18} height={34} /><rect x={4} y={-4} width={18} height={34} /><rect x={-56} y={30} width={34} height={15} rx={7} transform={`rotate(${a} -22 38)`} /><rect x={22} y={30} width={34} height={15} rx={7} transform={`rotate(${-a} 22 38)`} /></g>
			<g transform="translate(-48 66)"><rect x={-22} y={-20} width={18} height={30} fill="#6a4630" /><rect x={4} y={-20} width={18} height={30} fill="#6a4630" /><rect x={-26} y={-86} width={52} height={70} rx={12} fill="#c9962c" /><circle cx={0} cy={-112} r={30} fill="#e4bb90" /><path d="M-32 -116 Q-18 -158 14 -142 Q40 -136 32 -108 Q14 -132 -32 -116 Z" fill="#6a5a4c" /><rect x={-52} y={-80} width={30} height={14} rx={7} fill="#c9962c" transform={`rotate(${a} -24 -72)`} /><rect x={22} y={-80} width={30} height={14} rx={7} fill="#c9962c" transform={`rotate(${-a} 24 -72)`} /></g>
			<circle cx={104} cy={-104} r={36} fill="#fff2b0" />
		</>);
	}
	if (nom === "lucioles") return (<>
		<rect x={-200} y={-200} width={400} height={400} fill="url(#jnNuit)" />
		{Array.from({length: 24}, (_, i) => <path key={i} d={`M${-170 + i * 15} 170 q${6 * S(i)} -70 ${10 * S(t * 2 + i)} ${-90 - ((i * 37) % 60)}`} stroke="#0c2a30" strokeWidth={7} fill="none" strokeLinecap="round" />)}
		{Array.from({length: 16}, (_, i) => {const x = -120 + ((i * 73) % 240) + 16 * S(t * 1.7 + i * 2), y = -110 + ((i * 51) % 210) + 14 * C(t * 2.2 + i), o = 0.55 + 0.45 * S(t * 4 + i * 1.7); return <g key={i} opacity={o}><circle cx={x} cy={y} r={17} fill="url(#jnLueur)" /><circle cx={x} cy={y} r={4.5} fill="#fffbd0" /></g>;})}
	</>);
	if (nom === "lune") return (<>
		<rect x={-200} y={-200} width={400} height={400} fill="url(#jnNuit)" />
		{Array.from({length: 18}, (_, i) => <circle key={i} cx={-160 + ((i * 89) % 320)} cy={-160 + ((i * 61) % 320)} r={2.6 + (i % 3)} fill="#fff" opacity={0.4 + 0.5 * Math.abs(S(t * 2 + i))} />)}
		<circle cx={6} cy={-4} r={112} fill="url(#jnLueurL)" /><circle cx={6} cy={-4} r={74} fill="#f2f4ff" />
		{[[-18, -26, 17], [30, 10, 12], [-6, 34, 9]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#cdd4ee" />)}
	</>);
	return (<>
		<rect x={-200} y={-200} width={400} height={200} fill="url(#jnNuit)" /><rect x={-200} y={0} width={400} height={200} fill="#122a56" />
		<circle cx={30} cy={-84} r={32} fill="#f2f4ff" />
		<path d="M-200 0 L-120 -40 L-60 -6 L20 -30 L90 -8 L200 -36 L200 2 L-200 2 Z" fill="#0c1836" />
		{Array.from({length: 40}, (_, i) => {const y = 14 + ((i * 29) % 160), x = 30 + (((i * 47) % 140) - 70) * (0.25 + y / 120) + 8 * S(t * 2.6 + i), o = Math.max(0, S(t * 5 + i * 2.3)); return <rect key={i} x={x - 16} y={y} width={16 + (i % 4) * 9} height={5} rx={2.5} fill="#e8f0ff" opacity={0.25 + 0.75 * o} />;})}
	</>);
};
/** `liste` = [[dessin, début, fin], …] (temps de l'épisode) : une vignette à la fois, en fondu, centrée en haut. */
export const Vignettes: React.FC<{t: number; liste: [NomVignette, number, number][]}> = ({t, liste}) => (
	<AbsoluteFill style={{pointerEvents: "none"}}>
		<svg width={1080} height={1920} viewBox="0 0 1080 1920">
			<defs>
				<clipPath id="jnRond"><circle r={176} /></clipPath>
				<linearGradient id="jnCiel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2f86e6" /><stop offset="1" stopColor="#bfe6ff" /></linearGradient>
				<linearGradient id="jnNuit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0a1238" /><stop offset="1" stopColor="#27407a" /></linearGradient>
				<radialGradient id="jnLueur"><stop offset="0" stopColor="#fff07a" stopOpacity="0.95" /><stop offset="1" stopColor="#fff07a" stopOpacity="0" /></radialGradient>
				<radialGradient id="jnLueurL"><stop offset="0.5" stopColor="#c8d4ff" stopOpacity="0.7" /><stop offset="1" stopColor="#c8d4ff" stopOpacity="0" /></radialGradient>
			</defs>
			{liste.map(([nom, a, b], i) => {
				const o = lis(k01(t, a, a + 0.22)) * (1 - lis(k01(t, b - 0.14, b + 0.04)));
				if (o <= 0.001) return null;
				const s = 0.86 + 0.14 * lis(k01(t, a, a + 0.3)) + 0.03 * k01(t, a, b);
				const x = 540 + (i - 1) * 60, y = 400 + 8 * S(t * 2 + i);
				return (<g key={nom} transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
					<circle r={196} fill="#fff" opacity={0.25} />
					<g clipPath="url(#jnRond)"><Dessin nom={nom} t={t} /></g>
					<circle r={176} fill="none" stroke="#fff8e4" strokeWidth={11} />
				</g>);
			})}
		</svg>
	</AbsoluteFill>
);
