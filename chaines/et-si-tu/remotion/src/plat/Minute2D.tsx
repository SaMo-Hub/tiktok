// Première minute en 2D à plat. Deux décors dessinés une fois (la route, le collège) ; chaque plan est un cadrage
// (centre + zoom) dans le décor, avec l'état des personnages. Les numéros de plan suivent Minute.tsx.
import React from "react";
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from "remotion";
import {ENCRE, Perso2D, Pose2D, Tenue2D} from "./Perso2D";
import {DUREE_MINUTE, FPS, Inserts, parle, planA, zoomDoux} from "../Minute";

const TOI: Tenue2D = {haut: "#ff6a00", bas: "#1f3fb0", chaussures: "#ff2d2d", cheveux: ENCRE, coiffure: "epi", sweat: true};
const ENZO: Tenue2D = {haut: "#7a2cff", bas: "#30323a", chaussures: "#ffffff", cheveux: "#ffd000", coiffure: "brosse", taille: 1.1, carrure: 1.25, manches: "courtes", bande: "#ffffff"};
const CHAUFFEUR: Tenue2D = {haut: "#1e90ff", bas: "#30323a", chaussures: "#2b2b33", cheveux: "#3a2a1e", coiffure: "couronne", moustache: "#3a2a1e", boutons: true, casquette: "#1f3fb0", carrure: 1.15};
const ELEVES: Tenue2D[] = [
	{haut: "#00c46a", bas: "#2b2b33", chaussures: "#ffffff", cheveux: "#b5521a", coiffure: "couettes", taille: 0.9, manches: "courtes"},
	{haut: "#ff2f6d", bas: "#1f3fb0", chaussures: "#ffcc00", cheveux: "#3a2a1e", coiffure: "meche", taille: 0.94},
	{haut: "#ffcc00", bas: "#4a4038", chaussures: "#ff2d2d", cheveux: "#5a2e1a", coiffure: "chignon", taille: 0.88, manches: "courtes"},
	{haut: "#12b4c4", bas: "#30323a", chaussures: "#ffffff", cheveux: "#231a3d", coiffure: "brosse", taille: 0.92},
];
const st = {stroke: ENCRE, strokeWidth: 8, strokeLinejoin: "round" as const};
const SOL = 980;

const Ciel: React.FC<{l: number}> = ({l}) => (<g>
	<rect x={-400} y={-600} width={l + 800} height={1700} fill="#27b4ff" />
	{[[260, 150, 1.1], [1180, 90, 0.8], [1900, 210, 1], [2700, 130, 0.9]].map(([x, y, s], i) => <g key={i} transform={`translate(${x} ${y}) scale(${s})`} fill="#fff"><ellipse rx={110} ry={38} /><ellipse cx={-50} cy={-26} rx={56} ry={38} /><ellipse cx={34} cy={-36} rx={66} ry={46} /></g>)}
</g>);
const Arbre: React.FC<{x: number; s?: number}> = ({x, s = 1}) => (<g transform={`translate(${x} 722) scale(${s})`}>
	<rect x={-20} y={-150} width={40} height={150} fill="#a8551f" {...st} />
	<path d="M -130 -170 q -30 -90 50 -110 q 20 -80 110 -50 q 90 -10 80 80 q 50 60 -30 100 q -120 40 -210 -20 z" fill="#3fd23a" {...st} />
</g>);
const Route: React.FC<{l: number; decal?: number}> = ({l, decal = 0}) => (<g>
	<rect x={-400} y={720} width={l + 800} height={400} fill="#4fdc3c" /><line x1={-400} y1={720} x2={l + 400} y2={720} {...st} />
	<rect x={-400} y={850} width={l + 800} height={900} fill="#5b6472" /><line x1={-400} y1={850} x2={l + 400} y2={850} {...st} />
	{Array.from({length: 10}, (_, i) => <rect key={i} x={((i * 520 - decal) % 5200 + 5200) % 5200 - 600} y={1010} width={260} height={14} fill="#fff" />)}
</g>);
const Car: React.FC<{x: number; y: number; rot?: number; verts?: boolean; choc?: boolean; porte?: boolean}> = ({x, y, rot = 0, verts, choc, porte}) => (<g transform={`translate(${x} ${y}) rotate(${rot})`}>
	<rect x={-520} y={-300} width={1040} height={300} rx={56} fill="#fff3c9" {...st} />
	<path d="M -520 -110 h 1040 v 54 q 0 56 -56 56 h -928 q -56 0 -56 -56 z" fill="#12b45c" {...st} />
	<rect x={-520} y={-136} width={1040} height={26} fill="#ffcc00" {...st} />
	{Array.from({length: 6}, (_, i) => <g key={i} transform={`translate(${-420 + i * 150} -256)`}>
		<rect width={118} height={104} rx={14} fill="#8fdcff" {...st} />
		<circle cx={59} cy={66} r={34} fill={verts ? "#b9ec9a" : "#fff"} stroke={ENCRE} strokeWidth={6} />
		<circle cx={47} cy={60} r={choc ? 9 : 5} fill={choc ? "#fff" : ENCRE} stroke={ENCRE} strokeWidth={choc ? 4 : 0} /><circle cx={71} cy={60} r={choc ? 9 : 5} fill={choc ? "#fff" : ENCRE} stroke={ENCRE} strokeWidth={choc ? 4 : 0} />
		{choc && <ellipse cx={59} cy={82} rx={7} ry={9} fill={ENCRE} />}
	</g>)}
	<rect x={430} y={-256} width={70} height={porte ? 250 : 150} rx={12} fill={porte ? "#2b2b33" : "#8fdcff"} {...st} />
	{[-330, 330].map((cx) => <g key={cx}><circle cx={cx} cy={10} r={74} fill="#2b2b33" {...st} /><circle cx={cx} cy={10} r={30} fill="#c9ccd6" {...st} /></g>)}
</g>);
const Velo: React.FC<{x: number; c: string}> = ({x, c}) => (<g transform={`translate(${x} ${SOL - 40})`} fill="none" stroke={ENCRE} strokeLinecap="round" strokeLinejoin="round">
	{[-70, 70].map((cx) => <circle key={cx} cx={cx} cy={-10} r={56} strokeWidth={12} />)}
	<path d="M -70 -10 L -20 -110 L 60 -110 L 70 -10 M -20 -110 L 14 -10 L 60 -110 M -36 -130 h 34 M 60 -110 l -8 -40 h 30" stroke={c} strokeWidth={14} />
</g>);
const Fumee: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => (<g>{[0, 1, 2, 3].map((i) => {
	const a = ((t * 0.55 + i * 0.25) % 1);
	return <circle key={i} cx={x + Math.sin(i * 2 + t * 2) * 26 + a * 40} cy={y - a * 260} r={34 + a * 60} fill="#5d5a66" opacity={0.85 * (1 - a)} stroke={ENCRE} strokeWidth={6} />;
})}</g>);
const College: React.FC = () => (<g transform="translate(700 722)">
	<rect x={0} y={-400} width={980} height={400} fill="#ffe08a" {...st} /><rect x={-20} y={-430} width={1020} height={34} fill="#fff" {...st} />
	{[0, 1].map((r) => Array.from({length: 6}, (_, i) => i === 3 && r === 1 ? null : <g key={`${r}${i}`} transform={`translate(${70 + i * 160} ${-330 + r * 170})`}><rect width={70} height={104} fill="#9fe0ff" {...st} /><rect x={-26} y={-4} width={22} height={112} fill="#1e6fe0" {...st} /><rect x={74} y={-4} width={22} height={112} fill="#1e6fe0" {...st} /></g>))}
	<rect x={500} y={-150} width={110} height={150} fill="#1e6fe0" {...st} />
	<rect x={270} y={-416} width={440} height={58} rx={10} fill="#1e6fe0" {...st} />
	<text x={490} y={-374} textAnchor="middle" fontFamily="Outfit, sans-serif" fontWeight={900} fontSize={38} fill="#fff">COLLÈGE JULES VERNE</text>
	{[-60, 1040].map((x) => <g key={x}><rect x={x - 40} y={-190} width={80} height={190} fill="#f3dcae" {...st} /><rect x={x - 54} y={-214} width={108} height={30} fill="#fff" {...st} /></g>)}
	<rect x={-700} y={-90} width={620} height={90} fill="#f3dcae" {...st} /><rect x={1080} y={-90} width={900} height={90} fill="#f3dcae" {...st} />
</g>);
const camera = (x: number, y: number, z: number) => `translate(960 540) scale(${z}) translate(${-x} ${-y})`;
const C = {gros: (x: number, taille = 1) => [x, SOL - 560 * taille, 2.5] as const};

const Scene: React.FC<{t: number}> = ({t}) => {
	const {n, k, dt} = planA(t);
	const z = zoomDoux(k), o = parle(t);
	const marche = (v = 9): Pose2D => ({jambeD: Math.sin(t * v) * 24, jambeG: -Math.sin(t * v) * 24, brasD: 12 + Math.sin(t * v) * 10});
	const porte = (x: number, y = SOL, rot = -4) => (<g>
		<Car x={x + 110} y={y - 600 + Math.sin(t * 9) * 5} rot={rot} choc />
		<Perso2D {...TOI} x={x} y={y} yeux="blase" bouche="malin" pose={{brasG: 172, ...marche()}} />
	</g>);
	// ------------------------------------------------ décor « route » (plans 0 à 10)
	if (n <= 9) {
		const cam: Record<number, readonly [number, number, number]> = {0: [1150, 470, 0.86], 1: [1040, 420, 2.1], 2: [1250, 560, 0.8], 3: C.gros(2030), 4: [1900, 620, 1.25], 5: [560, 640, 1.15], 6: C.gros(150), 7: [1150, 470, 0.86], 8: [1150, 250, 1.5], 9: [1150, 500, 0.8]};
		const [cx, cy, cz] = cam[n];
		const leve = n <= 1 || n >= 7;
		const enPanne = n >= 2 && n <= 6;
		return (<svg viewBox="0 0 1920 1080" width={1920} height={1080}>
			<g transform={camera(cx, cy, cz * z)}>
				<Ciel l={2600} />
				<g transform={`translate(${n === 9 ? -dt * 520 : 0} 0)`}>
					{[150, 900, 2300, 3100, 3900].map((x) => <Arbre key={x} x={x} s={1.2} />)}
					{n === 9 && <g transform="translate(2500 722)"><rect x={-10} y={-230} width={20} height={230} fill="#c9ccd6" {...st} /><rect x={-190} y={-330} width={380} height={130} rx={16} fill="#1e6fe0" {...st} /><text y={-240} textAnchor="middle" fontFamily="Outfit, sans-serif" fontWeight={900} fontSize={62} fill="#fff">COLLÈGE 4 km</text></g>}
				</g>
				<Route l={2600} decal={n === 9 ? dt * 520 : 0} />
				{enPanne && (<>
					<Car x={1250} y={SOL - 70} />
					<Fumee x={1790} y={SOL - 330} t={t} />
					{n >= 5 && [0, 1, 2, 3].map((i) => <Perso2D key={i} {...ELEVES[i]} x={380 + i * 110} y={SOL + (i % 2) * 26} yeux="colere" bouche="dents" pose={{brasG: 84, brasD: -84, penche: 14 + Math.sin(t * 8 + i) * 2, jambeD: -18, jambeG: 16}} />)}
					<Perso2D {...CHAUFFEUR} x={2030} y={SOL} miroir yeux={n === 3 ? "triste" : "neutre"} bouche={n === 3 ? "triste" : "o"} pose={n === 4 ? {brasG: 120 + Math.sin(t * 10) * 14, brasD: 20} : {brasG: 30, brasD: 30}} />
					{n === 6 && <Perso2D {...TOI} x={150} y={SOL} yeux="malin" bouche="malin" pose={{brasG: 150, brasD: 10}} />}
				</>)}
				{leve && porte(1040)}
			</g>
			{n === 0 && <rect width={1920} height={1080} fill="#fff" opacity={Math.max(0, 1 - dt * 5)} />}
		</svg>);
	}
	// ------------------------------------------------ flash-back du CP (plan 14)
	if (n === 14) return (<svg viewBox="0 0 1920 1080" width={1920} height={1080}>
		<g transform={camera(960, 560, 1.05 * z)}>
			<rect x={-200} y={-200} width={2400} height={1500} fill="#ffe7b0" /><rect x={-200} y={820} width={2400} height={500} fill="#e9b06a" /><line x1={-200} y1={820} x2={2200} y2={820} {...st} />
			<rect x={300} y={160} width={1320} height={420} rx={14} fill="#2f6b4f" stroke="#a8703a" strokeWidth={26} />
			<text x={960} y={400} textAnchor="middle" fontFamily="Outfit, sans-serif" fontWeight={900} fontSize={150} fill="#fff" opacity={0.9}>CP</text>
			<Perso2D {...ENZO} taille={0.62} x={700} y={SOL} yeux="content" bouche="rire" pose={{brasG: 100 + Math.sin(t * 12) * 6, brasD: 20}} />
			<Perso2D {...TOI} taille={0.5} x={1240} y={SOL} miroir yeux="triste" bouche="triste" pose={{brasG: 4, brasD: 4}} />
		</g>
		<rect width={1920} height={1080} fill="#ffb347" opacity={0.18} />
	</svg>);
	// ------------------------------------------------ décor « collège » (plans 11 à 30)
	const cam: Record<number, readonly [number, number, number]> = {11: [1100, 520, 0.84], 12: [520, 600, 1.35], 13: C.gros(520, 1.1), 16: C.gros(520, 1.1), 17: [1500, 480, 0.82], 18: [1380, 420, 2.5], 19: [1560, 760, 0.86],
		20: C.gros(520, 1.1), 21: [1390, 620, 2.6], 22: [1000, 540, 0.9], 23: C.gros(520, 1.1), 24: [2110, 640, 1.3], 25: [2330, 720, 1.15], 26: [2330, 620, 1.3], 27: C.gros(2500), 28: C.gros(2270), 29: [1250, 540, 0.72], 30: C.gros(1380)};
	const [cx, cy, cz] = cam[n] ?? [1100, 520, 0.84];
	const pose = n >= 19, descente = n === 17 ? Math.min(1, dt / 1.6) : n >= 18 ? 1 : 0;
	const yCar = SOL - 70 - (1 - descente) * 420, xT = 1380;
	const enzoYeux = n === 16 || n === 20 ? "neutre" : n === 22 || n === 23 ? "choque" : n === 11 ? "neutre" : "colere";
	return (<svg viewBox="0 0 1920 1080" width={1920} height={1080}>
		<g transform={camera(cx, cy, cz * z)}>
			<Ciel l={3000} /><Arbre x={120} s={1.2} /><Arbre x={2900} s={1.3} />
			<Route l={3000} /><College />
						{n >= 17 && <Car x={1560} y={yCar} rot={-(1 - descente) * 4} verts={n >= 24} choc={n < 24} porte={n >= 24} />}
			<Perso2D {...ENZO} x={520} y={SOL} yeux={enzoYeux} bouche={n === 23 ? "o" : n >= 22 ? "o" : "dents"} ouvre={n === 23 ? o : 0} regard={n >= 16 && n !== 21 ? [9, n === 16 ? -6 : 0] : [0, 0]}
				pose={{brasG: n === 12 ? 38 : 24, brasD: n === 12 ? 38 : 24}} />
			<Velo x={940} c="#ff2d2d" /><Velo x={2180} c="#1e90ff" />
			{n >= 17 && n <= 23 && n !== 19 && <Perso2D {...TOI} x={xT} y={SOL} yeux={n === 18 ? "colere" : "blase"} bouche={n === 18 ? "ligne" : "malin"} pose={{brasG: n === 17 ? 172 : pose ? 12 : 150, brasD: 12}} />}
			{n === 24 && <Perso2D {...TOI} x={2200} y={SOL} miroir yeux="blase" bouche="malin" pose={{brasD: 96, brasG: 10}} />}
			{n === 25 && [0, 1, 2, 3].map((i) => <Perso2D key={i} {...ELEVES[i]} tete="#b9ec9a" x={2150 + i * 150 + dt * 60} y={SOL + (i % 2) * 24} yeux="triste" bouche="triste" pose={{penche: Math.sin(t * 5 + i * 2) * 12, brasG: 30, brasD: 30}} />)}
			{n >= 26 && n <= 28 && (<>
				<Perso2D {...CHAUFFEUR} casquette={n === 28 ? undefined : "#1f3fb0"} x={2500} y={SOL} miroir yeux="content" bouche="sourire" ouvre={n === 27 ? o : 0} pose={{brasD: 20, brasG: n === 26 ? 100 : 30}} />
				<Perso2D {...TOI} casquette={n === 28 ? "#1f3fb0" : undefined} x={2270} y={SOL} yeux={n === 28 ? "blase" : "neutre"} bouche={n === 28 ? "malin" : "sourire"} pose={{brasG: 12, brasD: 12}} />
			</>)}
			{n >= 29 && <Perso2D {...TOI} casquette="#1f3fb0" x={1380} y={SOL} yeux="blase" bouche="malin" pose={{brasG: 12, brasD: 12}} />}
		</g>
	</svg>);
};
export const Minute2D: React.FC = () => {
	const f = useCurrentFrame(), t = f / FPS, {n, k, dt} = planA(t);
	return (<AbsoluteFill style={{background: "#27b4ff"}}>
		<Scene t={t} />
		<Inserts n={n} dt={dt} k={k} />
		<Audio src={staticFile("ep/gravite/voice.mp3")} />
	</AbsoluteFill>);
};
/** Relecture : une image au milieu de chaque plan. */
export const Apercu2D: React.FC = () => {
	const j = useCurrentFrame();
	const PL = [0, 1.12, 2.45, 3.99, 5.42, 6.57, 8.3, 8.96, 10.16, 11.98, 14.35, 16.76, 18.66, 19.59, 21.65, 22.96, 24.21, 24.93, 27.14, 28.18, 29.1, 30.71, 32.53, 33.97, 35.95, 37.52, 39.97, 42.09, 43.31, 44.37, 46.96, 47.65, DUREE_MINUTE];
	const t = (PL[j] + PL[j + 1]) / 2, {n, k, dt} = planA(t);
	return (<AbsoluteFill style={{background: "#27b4ff"}}><Scene t={t} /><Inserts n={n} dt={dt} k={k} />
		<div style={{position: "absolute", top: 20, left: 30, fontSize: 90, fontFamily: "Outfit", fontWeight: 900, color: "#fff", WebkitTextStroke: "10px #000", paintOrder: "stroke fill"}}>{j}</div></AbsoluteFill>);
};
