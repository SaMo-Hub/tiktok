// Version 2D à plat du personnage « tête ronde » (essai du 14/12/2026) : tout en SVG, aplats et contour d'encre.
// Même troupe et mêmes couleurs que la version 3D (moteur/Troupe.ts). Origine du personnage : entre ses pieds.
import React from "react";

export const ENCRE = "#231a3d";
const T = 9; // épaisseur du trait
export type Yeux2D = "neutre" | "blase" | "content" | "choque" | "colere" | "malin" | "triste";
export type Bouche2D = "sourire" | "malin" | "o" | "dents" | "ligne" | "rire" | "triste";
export type Coiffure2D = "epi" | "brosse" | "couettes" | "couronne" | "chignon" | "meche";
export type Tenue2D = {haut: string; bas: string; chaussures: string; cheveux: string; coiffure: Coiffure2D; taille?: number; carrure?: number;
	manches?: "courtes"; bande?: string; tete?: string; casquette?: string; lunettes?: boolean; moustache?: string; sweat?: boolean; boutons?: boolean};
export type Pose2D = {brasG?: number; brasD?: number; jambeG?: number; jambeD?: number; tete?: number; penche?: number};
type Props = Tenue2D & {x: number; y: number; s?: number; miroir?: boolean; yeux?: Yeux2D; bouche?: Bouche2D; regard?: [number, number]; pose?: Pose2D; ouvre?: number};

const rad = (d: number) => d * Math.PI / 180;
/** Membre : un trait épais arrondi, doublé de son contour. Angle 0 = vers le bas, positif = vers l'extérieur (droite de l'image). */
const Membre: React.FC<{x: number; y: number; ang: number; l: number; ep: number; couleur: string; bout?: React.ReactNode; court?: string}> = ({x, y, ang, l, ep, couleur, bout, court}) => {
	const dx = Math.sin(rad(ang)) * l, dy = Math.cos(rad(ang)) * l;
	return (<g>
		<line x1={x} y1={y} x2={x + dx} y2={y + dy} stroke={ENCRE} strokeWidth={ep + T * 2} strokeLinecap="round" />
		<line x1={x} y1={y} x2={x + dx} y2={y + dy} stroke={couleur} strokeWidth={ep} strokeLinecap="round" />
		{court && <line x1={x} y1={y} x2={x + dx * 0.36} y2={y + dy * 0.36} stroke={court} strokeWidth={ep + 6} strokeLinecap="butt" />}
		{bout && <g transform={`translate(${x + dx} ${y + dy}) rotate(${-ang})`}>{bout}</g>}
	</g>);
};
const Oeil: React.FC<{x: number; type: Yeux2D; cote: -1 | 1; regard: [number, number]}> = ({x, type, cote, regard}) => {
	const y = -8, [gx, gy] = regard;
	if (type === "content") return <path d={`M ${x - 24} ${y + 6} Q ${x} ${y - 30} ${x + 24} ${y + 6}`} fill="none" stroke={ENCRE} strokeWidth={T} strokeLinecap="round" />;
	const rx = type === "choque" ? 25 : 23, ry = type === "choque" ? 33 : 29, ri = type === "choque" ? 10 : 15;
	const id = `c${x}${type}${cote}`;
	const coupe = type === "blase" ? y - 3 : type === "malin" ? y - (cote === 1 ? 2 : 14) : type === "triste" ? y - 12 : null;
	return (<g>
		<clipPath id={id}>{type === "colere"
			? <polygon points={`${x - cote * 40},${y - 22} ${x + cote * 40},${y - 2} ${x + cote * 40},${y + 60} ${x - cote * 40},${y + 60}`} />
			: <rect x={x - 40} y={coupe ?? y - 60} width={80} height={120} />}</clipPath>
		<g clipPath={`url(#${id})`}>
			<ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#fff" stroke={ENCRE} strokeWidth={7} />
			<circle cx={x + gx} cy={y + 4 + gy} r={ri} fill="#1f8fff" stroke={ENCRE} strokeWidth={4} />
			<circle cx={x + gx} cy={y + 5 + gy} r={ri * 0.5} fill={ENCRE} />
			<circle cx={x + gx - ri * 0.4} cy={y + gy - ri * 0.3} r={ri * 0.32} fill="#fff" />
		</g>
		{coupe !== null && <line x1={x - 30} y1={coupe} x2={x + 30} y2={coupe} stroke={ENCRE} strokeWidth={T} strokeLinecap="round" />}
		{type === "colere" && <line x1={x - cote * 32} y1={y - 20} x2={x + cote * 32} y2={y - 4} stroke={ENCRE} strokeWidth={T} strokeLinecap="round" />}
		{(type === "neutre" || type === "choque") && <path d={`M ${x - rx} ${y - 6} A ${rx} ${ry} 0 0 1 ${x + rx} ${y - 6}`} fill="none" stroke={ENCRE} strokeWidth={T + 2} strokeLinecap="round" />}
	</g>);
};
const SOURCILS: Record<Yeux2D, [number, number]> = {neutre: [-52, 4], blase: [-40, -3], content: [-54, 6], choque: [-68, 4], colere: [-34, -24], malin: [-46, -10], triste: [-50, 22]};
export const Perso2D: React.FC<Props> = (p) => {
	const k = p.carrure ?? 1, s = (p.s ?? 1) * (p.taille ?? 1), pose = p.pose ?? {};
	const L = 190 /* jambe */, H = 205 /* torse */, lt = 150 * k, R = 96;
	const yH = -L - 22, yE = yH - H + 44 /* épaules */, yT = yH - H - R + 22;
	const blanc = p.tete ?? "#fff";
	const main = <circle r={32} fill={blanc} stroke={ENCRE} strokeWidth={T} />;
	const pied = (c: number) => (<g>
		<path d={`M -30 -20 h 52 q 44 2 44 38 v 6 h -96 z`} transform={c < 0 ? "scale(-1 1)" : undefined} fill={p.chaussures} stroke={ENCRE} strokeWidth={T} strokeLinejoin="round" />
		<rect x={c < 0 ? -66 : -30} y={16} width={96} height={11} rx={5} fill="#fff" stroke={ENCRE} strokeWidth={5} />
	</g>);
	const yeux = p.yeux ?? "neutre", regard = p.regard ?? [0, 0], [sh, sa] = SOURCILS[yeux];
	const bras = (c: -1 | 1, ang: number) => <Membre x={c * (lt / 2 - 8)} y={yE} ang={c * ang} l={168} ep={42} couleur={p.manches ? blanc : p.haut} court={p.manches ? p.haut : undefined} bout={main} />;
	const cheveux = () => {
		const f = p.cheveux, st = {fill: f, stroke: ENCRE, strokeWidth: T, strokeLinejoin: "round" as const};
		switch (p.coiffure) {
			case "epi": return <path d="M -34 -86 q 4 -44 26 -40 q 6 -22 26 -8 q 22 -8 22 46 z" {...st} />;
			case "brosse": return <path d="M -92 -34 q -8 -78 92 -78 q 100 0 92 78 q -90 -44 -184 0 z" {...st} />;
			case "couettes": return <g><circle cx={-104} cy={-24} r={34} {...st} /><circle cx={104} cy={-24} r={34} {...st} /><path d="M -94 -22 q -6 -84 94 -84 q 100 0 94 84 q -40 -50 -94 -40 q -54 -10 -94 40 z" {...st} /></g>;
			case "couronne": return <g><ellipse cx={-92} cy={0} rx={18} ry={36} {...st} /><ellipse cx={92} cy={0} rx={18} ry={36} {...st} /></g>;
			case "chignon": return <g><circle cx={0} cy={-112} r={34} {...st} /><path d="M -95 -20 q -4 -86 95 -86 q 99 0 95 86 q -60 -62 -190 0 z" {...st} /></g>;
			case "meche": return <path d="M -94 -24 q -8 -86 94 -86 q 102 0 94 86 q -30 -60 -120 -44 q -40 8 -68 44 z" {...st} />;
		}
	};
	return (
		<g transform={`translate(${p.x} ${p.y}) scale(${p.miroir ? -s : s} ${s}) rotate(${pose.penche ?? 0})`}>
			<Membre x={-34} y={yH} ang={pose.jambeD ?? 0} l={L} ep={46} couleur={p.bas} bout={pied(-1)} />
			<Membre x={34} y={yH} ang={pose.jambeG ?? 0} l={L} ep={46} couleur={p.bas} bout={pied(1)} />
			{(pose.brasD ?? 8) > 100 || <></>}
			{bras(-1, pose.brasD ?? 8)}
			<rect x={-lt / 2} y={yH - H + 16} width={lt} height={H} rx={54} fill={p.haut} stroke={ENCRE} strokeWidth={T} />
			{p.bande && <rect x={-lt / 2 + 4} y={yH - H + 70} width={lt - 8} height={38} fill={p.bande} />}
			{p.sweat && (<g>
				<path d={`M -46 ${yH - 44} h 92 v 26 q 0 14 -14 14 h -64 q -14 0 -14 -14 z`} fill="none" stroke={ENCRE} strokeWidth={6} strokeLinejoin="round" opacity={0.75} />
				{[-16, 16].map((x) => <line key={x} x1={x} y1={yH - H + 50} x2={x} y2={yH - H + 96} stroke="#fff" strokeWidth={8} strokeLinecap="round" />)}
			</g>)}
			{p.boutons && [0, 1, 2].map((i) => <circle key={i} cx={0} cy={yH - H + 66 + i * 46} r={7} fill="#fff" stroke={ENCRE} strokeWidth={3} />)}
			{bras(1, pose.brasG ?? 8)}
			<g transform={`translate(0 ${yT}) rotate(${pose.tete ?? 0})`}>
				<circle r={R} fill={blanc} stroke={ENCRE} strokeWidth={T} />
				{cheveux()}
				{p.casquette && <g fill={p.casquette} stroke={ENCRE} strokeWidth={T} strokeLinejoin="round"><path d="M -94 -34 q 0 -72 94 -72 q 94 0 94 72 z" /><path d="M 60 -40 h 84 q 14 0 8 14 h -110 z" /></g>}
				{[-1, 1].map((c) => <ellipse key={c} cx={c * 60} cy={30} rx={20} ry={12} fill="#ff6f8f" opacity={0.3} />)}
				<Oeil x={-36} type={yeux} cote={-1} regard={regard} /><Oeil x={36} type={yeux} cote={1} regard={regard} />
				{[-1, 1].map((c) => <line key={c} x1={c * 58} y1={sh - c * 0} x2={c * 14} y2={sh - sa} stroke={ENCRE} strokeWidth={11} strokeLinecap="round" />)}
				{p.lunettes && <g fill="none" stroke={ENCRE} strokeWidth={7}><circle cx={-36} cy={-8} r={32} /><circle cx={36} cy={-8} r={32} /><line x1={-4} y1={-8} x2={4} y2={-8} /></g>}
				{p.moustache && <path d="M -34 34 q 34 -22 68 0 q -34 16 -68 0 z" fill={p.moustache} stroke={ENCRE} strokeWidth={6} strokeLinejoin="round" />}
				<g transform={`translate(0 ${p.moustache ? 58 : 46})`} fill="none" stroke={ENCRE} strokeWidth={T} strokeLinecap="round" strokeLinejoin="round">
					{(p.ouvre ?? 0) > 0 && <ellipse cx={0} cy={6} rx={p.ouvre === 2 ? 24 : 20} ry={p.ouvre === 2 ? 24 : 11} fill="#7a1f33" />}
					{!p.ouvre && (p.bouche ?? "sourire") === "sourire" && <path d="M -28 -4 q 28 26 56 0" />}
					{!p.ouvre && p.bouche === "malin" && <path d="M -26 4 q 30 12 54 -14" />}
					{!p.ouvre && p.bouche === "ligne" && <path d="M -22 2 h 44" />}
					{!p.ouvre && p.bouche === "triste" && <path d="M -26 10 q 26 -24 52 0" />}
					{!p.ouvre && p.bouche === "o" && <ellipse cx={0} cy={6} rx={18} ry={26} fill="#7a1f33" />}
					{!p.ouvre && p.bouche === "rire" && <g><path d="M -36 -8 h 72 q -4 44 -36 44 q -32 0 -36 -44 z" fill="#7a1f33" /><path d="M -22 22 q 22 -16 44 0 q -22 18 -44 0 z" fill="#ff7a8f" stroke="none" /></g>}
					{!p.ouvre && p.bouche === "dents" && <g><rect x={-34} y={-12} width={68} height={30} rx={12} fill="#fff" />{[-17, 0, 17].map((x) => <line key={x} x1={x} y1={-12} x2={x} y2={18} strokeWidth={5} />)}<line x1={-34} y1={3} x2={34} y2={3} strokeWidth={5} /></g>}
				</g>
			</g>
		</g>
	);
};
