// Briques 2D des raccords de la version « contour » (plan-ac.md § 6). Toutes sont des fonctions pures de leurs paramètres
// (aucun état, aucun canevas) : on les pose dans une liste RACCORDS_A / RACCORDS_B [{t, avant, apres, rendu}], où `t` est
// l'instant de la coupe et `rendu(d, t)` reçoit d = t − coupe (négatif avant). Le calque déborde donc librement sur les deux plans.
import React from "react";
import {AbsoluteFill} from "remotion";

export type Raccord = {
	/** instant de la coupe (s) */ t: number; /** durée avant la coupe */ avant: number; /** durée après */ apres: number;
	/** calque posé sur l'image (sous les sous-titres) */ rendu?: (d: number, t: number) => React.ReactNode;
	/** filtre CSS et transformation CSS de l'image 3D pendant le raccord */ filtre?: (d: number, t: number) => string | undefined; transforme?: (d: number, t: number) => string | undefined;
};

export const cl01 = (x: number) => Math.max(0, Math.min(1, x));
export const doux = (x: number) => {const k = cl01(x); return k * k * (3 - 2 * k);};
/** 0 → 1 entre d = a et d = b (adouci) */
export const entreD = (d: number, a: number, b: number) => doux((d - a) / (b - a));
/** monte jusqu'à 1 à la coupe puis retombe */
export const cloche = (d: number, avant: number, apres: number) => (d < 0 ? doux(1 + d / avant) : doux(1 - d / apres));
const alea = (i: number, g = 0) => {const s = Math.sin(i * 127.1 + g * 311.7) * 43758.5453; return s - Math.floor(s);};
const W = 1080, H = 1920;
const Svg: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => <AbsoluteFill style={style}><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>{children}</svg></AbsoluteFill>;

/** Rideau d'eau qui tombe. p : -1 = pas encore là, 0 = couvre tout, 1 = passé sous l'image. */
export const RideauEau: React.FC<{p: number; t: number}> = ({p, t}) => {
	if (p <= -1 || p >= 1) return null;
	const y = p * (H + 500);
	return <Svg><defs><linearGradient id="rac-rideau" x1="0" y1="0" x2="0" y2="1">
		<stop offset="0" stopColor="#8fc4f2" stopOpacity="0" /><stop offset="0.14" stopColor="#7fb8ee" stopOpacity="0.93" /><stop offset="0.86" stopColor="#4f8fd8" stopOpacity="0.95" /><stop offset="1" stopColor="#cfe6ff" stopOpacity="0" /></linearGradient></defs>
		<g transform={`translate(0 ${y})`}><rect x={0} y={-240} width={W} height={H + 480} fill="url(#rac-rideau)" />
			{Array.from({length: 46}, (_, i) => {const x = alea(i) * W, l = 180 + alea(i, 1) * 520, yy = ((alea(i, 2) * H + t * (1500 + 900 * alea(i, 3))) % (H + l)) - l;
				return <rect key={i} x={x} y={yy} width={4 + alea(i, 4) * 16} height={l} rx={8} fill="#eaf5ff" opacity={0.18 + 0.3 * alea(i, 5)} />;})}</g></Svg>;
};
/** Eau bleue plein cadre (on s'enfonce dedans), opacité `o`. */
export const EauBleue: React.FC<{o: number; t: number}> = ({o, t}) => o <= 0 ? null : (
	<Svg style={{opacity: cl01(o)}}><defs><radialGradient id="rac-eau" cx="0.5" cy="0.42" r="0.75"><stop offset="0" stopColor="#6fc0ff" /><stop offset="0.55" stopColor="#1f7ee6" /><stop offset="1" stopColor="#0b3f96" /></radialGradient></defs>
		<rect width={W} height={H} fill="url(#rac-eau)" />
		{Array.from({length: 7}, (_, i) => {const u = (t * 0.9 + i / 7) % 1;
			return <ellipse key={i} cx={W / 2 + (alea(i) - 0.5) * 360} cy={H * 0.45 + (alea(i, 1) - 0.5) * 600} rx={60 + u * 520} ry={(60 + u * 520) * 0.42} fill="none" stroke="#dff2ff" strokeWidth={10 * (1 - u) + 1} opacity={0.6 * (1 - u)} />;})}
		{Array.from({length: 22}, (_, i) => <circle key={i} cx={alea(i, 7) * W} cy={H - ((alea(i, 8) * H + t * (500 + 500 * alea(i, 9))) % H)} r={6 + alea(i, 10) * 18} fill="none" stroke="#eaf6ff" strokeWidth={4} opacity={0.55} />)}</Svg>);
/** Paupières (noir par le haut et le bas). ferme : 0 = ouvert, 1 = noir complet. */
export const Paupieres: React.FC<{ferme: number}> = ({ferme}) => {
	if (ferme <= 0) return null;
	const k = cl01(ferme), y = k * (H / 2 + 190), b = 190 * (1 - k * k * 0.6);
	return <Svg style={{filter: "blur(14px)"}}><path d={`M -60 -60 H ${W + 60} V ${y - b} Q ${W / 2} ${y + b} -60 ${y - b} Z`} fill="#05040a" />
		<path d={`M -60 ${H + 60} H ${W + 60} V ${H - y + b} Q ${W / 2} ${H - y - b} -60 ${H - y + b} Z`} fill="#05040a" /></Svg>;
};
export type Objet = "parapluie" | "parapluieFerme" | "sac" | "battant" | "ballon" | "ballonJaune" | "enfant";
const dessin: Record<Objet, React.ReactNode> = {
	parapluie: <><path d="M -900 0 C -860 -640 -430 -960 0 -960 C 430 -960 860 -640 900 0 Q 675 -150 450 0 Q 225 -150 0 0 Q -225 -150 -450 0 Q -675 -150 -900 0 Z" fill="#1b2236" /><rect x={-26} y={-20} width={52} height={1500} rx={20} fill="#10141f" /><path d="M -30 -950 Q -330 -650 -450 0 M 30 -950 Q 330 -650 450 0" stroke="#323d5c" strokeWidth={22} fill="none" /></>,
	parapluieFerme: <><path d="M 0 -1300 C 330 -700 420 -100 250 420 L -250 420 C -420 -100 -330 -700 0 -1300 Z" fill="#26324a" /><path d="M 0 -1280 L 0 420 M 0 -1280 Q 250 -500 140 420 M 0 -1280 Q -250 -500 -140 420" stroke="#44557c" strokeWidth={24} fill="none" /><path d="M -250 420 Q -125 520 0 420 Q 125 520 250 420" fill="#26324a" /><rect x={-330} y={-190} width={660} height={130} rx={50} fill="#c8a24a" /><path d="M 0 440 V 900 Q 0 1100 170 1100 Q 320 1100 320 940" stroke="#8a5a34" strokeWidth={96} strokeLinecap="round" fill="none" /></>,
	sac: <><rect x={-640} y={-900} width={1280} height={1800} rx={260} fill="#1f2a4a" /><rect x={-460} y={-80} width={920} height={760} rx={140} fill="#2b3a64" /><path d="M -360 -60 H 360" stroke="#c8cdda" strokeWidth={30} /><path d="M -300 -900 Q 0 -1240 300 -900" stroke="#161d33" strokeWidth={110} fill="none" /></>,
	battant: <><rect x={-560} y={-1300} width={1120} height={2600} fill="#2f6e70" /><rect x={-440} y={-1150} width={880} height={2300} fill="#a9cfd6" opacity={0.75} /><rect x={-390} y={-220} width={60} height={520} rx={24} fill="#dfe3e8" /></>,
	ballon: <><ellipse cx={0} cy={-260} rx={520} ry={620} fill="#d8404a" /><ellipse cx={-180} cy={-520} rx={130} ry={190} fill="#f08a8e" opacity={0.8} /><path d="M -60 350 L 60 350 L 0 430 Z" fill="#a82a34" /><path d="M 0 420 q 80 250 -30 500 q -80 220 20 480" stroke="#f4f4f4" strokeWidth={14} fill="none" /></>,
	ballonJaune: <><ellipse cx={0} cy={-260} rx={520} ry={620} fill="#f0b428" /><ellipse cx={-180} cy={-520} rx={130} ry={190} fill="#ffe08a" opacity={0.85} /><path d="M -60 350 L 60 350 L 0 430 Z" fill="#c08a14" /><path d="M 0 420 q 80 250 -30 500 q -80 220 20 480" stroke="#f4f4f4" strokeWidth={14} fill="none" /></>,
	enfant: <><rect x={-300} y={-900} width={600} height={540} rx={170} fill="#5a3a2c" /><rect x={-250} y={-760} width={500} height={420} rx={130} fill="#eab894" /><rect x={-380} y={-340} width={760} height={900} rx={90} fill="#e8a02c" /><rect x={-560} y={-300} width={180} height={620} rx={80} fill="#e8a02c" transform="rotate(24 -470 -280)" /><rect x={380} y={-300} width={180} height={620} rx={80} fill="#e8a02c" transform="rotate(-30 470 -280)" /><rect x={-340} y={540} width={300} height={760} rx={70} fill="#34508a" /><rect x={40} y={540} width={300} height={760} rx={70} fill="#34508a" /></>,
};
/** Objet flou qui passe devant l'objectif. p : 0 = hors champ à gauche, 0,5 = plein cadre, 1 = sorti à droite (sens = -1 : de droite à gauche). */
export const VoletFlou: React.FC<{p: number; objet: Objet; sens?: 1 | -1; y?: number; taille?: number; flou?: number; rot?: number}> = ({p, objet, sens = 1, y = 0.56, taille = 1.25, flou = 26, rot = 0}) => {
	if (p <= 0 || p >= 1) return null;
	const x = W / 2 + sens * (p - 0.5) * 2 * (W * 0.5 + 900 * taille);
	return <Svg style={{filter: `blur(${flou}px)`}}><g transform={`translate(${x} ${H * y}) rotate(${rot + sens * (p - 0.5) * 16}) scale(${taille})`}>{dessin[objet]}</g></Svg>;
};
/** Bande de lumière chaude en biais qui balaie l'image. p : 0 → 1. */
export const Balayage: React.FC<{p: number; c?: string; force?: number}> = ({p, c = "#ffdc96", force = 1}) => {
	if (p <= 0 || p >= 1) return null;
	const x = -900 + p * (W + 1800);
	return <AbsoluteFill style={{mixBlendMode: "screen", opacity: force}}><svg width={W} height={H}><defs><linearGradient id="rac-balai" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={c} stopOpacity="0" /><stop offset="0.5" stopColor={c} stopOpacity="1" /><stop offset="1" stopColor={c} stopOpacity="0" /></linearGradient></defs>
		<rect x={x - 650} y={-200} width={1300} height={H + 400} fill="url(#rac-balai)" transform={`skewX(-14) translate(${H * 0.12} 0)`} /></svg></AbsoluteFill>;
};
/** La lumière envahit l'image depuis (x, y) en part de l'image. o : 0 → 1. */
export const Envahit: React.FC<{o: number; c?: string; x?: number; y?: number; coeur?: string; mi?: string}> = ({o, c = "#ffd463", x = 0.5, y = 0.4, coeur = "#fffdf2", mi = "#fff0b8"}) => o <= 0 ? null : (
	<AbsoluteFill style={{opacity: cl01(o), background: `radial-gradient(circle at ${x * 100}% ${y * 100}%, ${coeur} 0%, ${mi} ${18 + 40 * o}%, ${c} ${40 + 60 * o}%, ${c}${o > 0.85 ? "" : "88"} 100%)`}} />);
/** Ombre qui monte du bas (la nuit tombe). bas / haut : bords de la zone couverte, en part de l'image depuis le bas (0 → 1,3). */
export const Ombre: React.FC<{haut: number; bas?: number; c?: string}> = ({haut, bas = -0.3, c = "#0a0c22"}) => haut <= bas ? null : (
	<AbsoluteFill style={{background: `linear-gradient(to top, transparent ${bas * 100 - 14}%, ${c} ${bas * 100}%, ${c} ${haut * 100}%, transparent ${haut * 100 + 22}%)`}} />);
/** Voile uni (la lumière baisse d'un cran). */
export const Voile: React.FC<{o: number; c?: string}> = ({o, c = "#0a0c22"}) => o <= 0 ? null : <AbsoluteFill style={{backgroundColor: c, opacity: cl01(o)}} />;
/** Iris rond (hublot) : noir hors du cercle de rayon r (px), liseré métal ; x, y en part de l'image. */
export const Rond: React.FC<{r: number; x?: number; y?: number; lisere?: string; fond?: string}> = ({r, x = 0.5, y = 0.5, lisere = "#c9d2dc", fond = "#0b0d16"}) => r >= 1150 ? null : (
	<Svg><path fillRule="evenodd" fill={fond} d={`M 0 0 H ${W} V ${H} H 0 Z M ${x * W - r} ${y * H} a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0 Z`} />
		<circle cx={x * W} cy={y * H} r={Math.max(0, r)} fill="none" stroke={lisere} strokeWidth={30} /></Svg>);
/** Cadre rectangulaire sombre (l'écran devient la vitre) : ouverture w × h en px. */
export const Cadre: React.FC<{w: number; h: number; o?: number; fond?: string}> = ({w, h, o = 1, fond = "#101118"}) => w >= W * 1.1 && h >= H * 1.1 ? null : (
	<Svg style={{opacity: o}}><path fillRule="evenodd" fill={fond} d={`M 0 0 H ${W} V ${H} H 0 Z M ${(W - w) / 2} ${(H - h) / 2} h ${w} v ${h} h ${-w} Z`} />
		<rect x={(W - w) / 2} y={(H - h) / 2} width={w} height={h} rx={36} fill="none" stroke="#3a3d4a" strokeWidth={34} /></Svg>);
/** Gouttes qui couvrent la vitre, opacité / densité o. */
export const Gouttes: React.FC<{o: number; t: number}> = ({o, t}) => o <= 0 ? null : (
	<Svg>{Array.from({length: Math.round(150 * cl01(o))}, (_, i) => {const x = alea(i, 11) * W, y = alea(i, 12) * H + 60 * ((t * (0.4 + alea(i, 14))) % 1), r = 14 + alea(i, 13) ** 2 * 62;
		return <g key={i}><ellipse cx={x} cy={y} rx={r * 0.82} ry={r} fill="#bfdcf8" opacity={0.55} stroke="#eef7ff" strokeWidth={5} /><circle cx={x - r * 0.26} cy={y - r * 0.34} r={r * 0.2} fill="#ffffff" opacity={0.9} /></g>;})}</Svg>);
/** Image d'impact (silhouettes sur blanc) : filtre à poser sur l'image 3D pendant deux images (seuil très dur). */
export const FILTRE_IMPACT = "grayscale(1) brightness(1.5) contrast(40)";
