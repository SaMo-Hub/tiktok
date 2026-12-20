// ESSAI DE DIRECTION ARTISTIQUE « autocollant » (14/12/2026, d'après neuf planches d'émoticônes de jeu envoyées par Sacha) :
// gros trait noir, ombre portée dure décalée, aplats saturés, un seul reflet blanc, yeux = ovales noirs pleins, joues,
// bouches à dents quadrillées, accessoires flottants (cœur, goutte, étoiles, poing). Notre personnage, pas ceux des planches.
import React from "react";

const N = "#141018", EP = 9;
const bord = {stroke: N, strokeWidth: EP, strokeLinejoin: "round" as const, strokeLinecap: "round" as const};
const trait = {...bord, fill: "none"};
export const PINS = ["neutre", "content", "rire", "malin", "pleure", "colère", "amour", "surpris", "bravo", "blasé"] as const;
export type PinE = (typeof PINS)[number];
type Couleurs = {peau?: string; cheveux?: string; reflet?: string; /** taille des yeux (1 = essai d'origine) */ yeuxK?: number; /** posé sur un corps : ni ombre propre ni poings flottants */ corps?: boolean};

const Coeur: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = "#ff3f86"}) => (<g transform={`translate(${x} ${y}) scale(${s})`}>
	<path d="M 0 30 C -52 -4 -34 -44 0 -18 C 34 -44 52 -4 0 30 Z" fill={c} {...bord} /><ellipse cx={-14} cy={-14} rx={8} ry={6} fill="#ffffff" transform="rotate(-30 -14 -14)" /></g>);
const Goutte: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (<g transform={`translate(${x} ${y}) scale(${s})`}>
	<path d="M 0 -34 C 26 0 26 28 0 28 C -26 28 -26 0 0 -34 Z" fill="#3fd0ff" {...bord} /><circle cx={-8} cy={10} r={6} fill="#ffffff" /></g>);
const Etoile: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (<g transform={`translate(${x} ${y}) scale(${s})`}>
	<path d="M 0 -30 Q 5 -5 30 0 Q 5 5 0 30 Q -5 5 -30 0 Q -5 -5 0 -30 Z" fill="#ffe23a" {...bord} strokeWidth={7} /></g>);
const Nuage: React.FC<{x: number; y: number}> = ({x, y}) => (<g transform={`translate(${x} ${y})`}>
	<path d="M -30 16 Q -46 10 -38 -6 Q -40 -30 -16 -26 Q -4 -44 14 -30 Q 38 -34 36 -10 Q 48 6 30 16 Q 10 20 2 34 Q 0 18 -30 16 Z" fill="#bfe6ff" {...bord} strokeWidth={7} /></g>);
/** Poing en moufle, pouce levé ou non. */
const Poing: React.FC<{x: number; y: number; peau: string; pouce?: boolean; rot?: number}> = ({x, y, peau, pouce, rot = 0}) => (<g transform={`translate(${x} ${y}) rotate(${rot})`}>
	{pouce && <path d="M -18 -22 Q -26 -62 -4 -62 Q 14 -62 8 -22 Z" fill={peau} {...bord} />}
	<rect x={-36} y={-28} width={72} height={62} rx={20} fill={peau} {...bord} />
	<path d="M -14 -4 Q 6 -10 16 4 M 16 4 V 18" {...trait} strokeWidth={5.5} />
	<ellipse cx={-20} cy={-14} rx={7} ry={4.5} fill="#ffffff" opacity={0.8} /></g>);

let n0 = 0;
export const Pin: React.FC<{e: PinE} & Couleurs> = ({e, peau: peau0 = "#ffe0c2", cheveux = "#8a4f2a", reflet = "#b9753f", yeuxK = 1, corps}) => {
	const dk = yeuxK - 1, ex = 40 + dk * 9, ey = 10 + dk * 9;
	const id = React.useMemo(() => `pin${n0++}`, []);
	const rouge = e === "colère", peau = rouge ? "#f0483c" : peau0, ombre = rouge ? "#c9302c" : "#f2b894";
	const tete = "M -104 6 C -104 -62 -62 -92 0 -92 C 62 -92 104 -62 104 6 C 104 62 62 92 0 92 C -62 92 -104 62 -104 6 Z";
	const oeil = (c: number) => {
		const x = c * 40, y = 10;
		switch (e) {
			case "content": case "rire": case "amour": return <path key={c} d={e === "amour" ? `M ${x - 18} ${y - 2} Q ${x} ${y + 16} ${x + 18} ${y - 2}` : `M ${x - 18} ${y + 8} Q ${x} ${y - 20} ${x + 18} ${y + 8}`} {...trait} />;
			case "pleure": return (<g key={c}><path d={`M ${x - 9} ${y + 6} V ${y + 52} A 15 15 0 1 0 ${x + 9} ${y + 52} V ${y + 6} Z`} fill="#3fd0ff" {...bord} strokeWidth={7} /><circle cx={x - 3} cy={y + 60} r={4.5} fill="#ffffff" />
				<path d={`M ${x - 20} ${y - 2 - c * 5} L ${x + 20} ${y - 2 + c * 5}`} {...trait} strokeWidth={11} /></g>);
			case "colère": return (<g key={c}><path d={`M ${x - c * 24} ${y - 4} L ${x + c * 24} ${y - 22} Q ${x + c * 28} ${y + 16} ${x + c * 2} ${y + 18} Q ${x - c * 22} ${y + 18} ${x - c * 24} ${y - 4} Z`} fill="#ffffff" {...bord} strokeWidth={7} />
				<path d={`M ${x - c * 28} ${y - 4} L ${x + c * 26} ${y - 24}`} {...trait} strokeWidth={11} /></g>);
			case "malin": case "blasé": return (<g key={c}><clipPath id={`${id}m${c}`}><rect x={x - 30} y={y - 4} width={60} height={40} /></clipPath>
				<ellipse cx={x} cy={y} rx={14} ry={18} fill={N} clipPath={`url(#${id}m${c})`} /><path d={`M ${x - 20} ${y - 4} H ${x + 20}`} {...trait} /></g>);
			case "surpris": return <g key={c}><circle cx={x} cy={y} r={19} fill="#ffffff" {...bord} strokeWidth={7} /><circle cx={x} cy={y} r={5} fill={N} /></g>;
			case "bravo": if (c === 1) return <path key={c} d={`M ${x - 18} ${y + 2} L ${x + 4} ${y - 8} M ${x - 18} ${y + 2} L ${x + 6} ${y + 10}`} {...trait} />;
			// le clin d'œil de « bravo » : l'autre œil reste ouvert
			default: return <g key={c}><ellipse cx={x} cy={y} rx={14} ry={18} fill={N} /><circle cx={x - 5} cy={y - 7} r={4} fill="#ffffff" /></g>;
		}
	};
	const sourcil = (c: number) => {
		const x = c * 40, p = ({neutre: 2, content: 4, rire: 4, malin: c === 1 ? -9 : 1, pleure: 0, colère: 0, amour: 5, surpris: 3, bravo: 4, "blasé": -1} as Record<string, number>)[e];
		if (e === "colère" || e === "pleure") return null;
		const h = e === "surpris" ? -34 : e === "malin" && c === 1 ? -34 : -26;
		return <path key={c} d={`M ${x - 17} ${h + c * p} Q ${x} ${h - 8} ${x + 17} ${h - c * p}`} {...trait} strokeWidth={10} />;
	};
	const dents = (l: number, h: number, y: number) => (<g>
		<clipPath id={`${id}d`}><rect x={-l} y={y} width={l * 2} height={h} rx={h * 0.42} /></clipPath>
		<rect x={-l} y={y} width={l * 2} height={h} rx={h * 0.42} fill="#ffffff" {...bord} strokeWidth={8} />
		<g clipPath={`url(#${id}d)`} {...trait} strokeWidth={6}>{[-0.5, 0, 0.5].map((u) => <line key={u} x1={u * l * 1.05} y1={y} x2={u * l * 0.95} y2={y + h} />)}{e === "colère" && <line x1={-l} y1={y + h / 2} x2={l} y2={y + h / 2} />}</g>
	</g>);
	const bouche = () => {
		switch (e) {
			case "content": case "colère": return dents(e === "colère" ? 36 : 44, e === "colère" ? 34 : 38, 40);
			case "rire": case "bravo": return (<g><path id={`${id}b`} d="M -34 40 H 34 Q 32 82 0 82 Q -32 82 -34 40 Z" fill="#6a1024" {...bord} strokeWidth={8} /><clipPath id={`${id}cb`}><use href={`#${id}b`} /></clipPath>
				<g clipPath={`url(#${id}cb)`}><ellipse cx={2} cy={82} rx={20} ry={14} fill="#ff6f9a" /><rect x={-40} y={36} width={80} height={13} fill="#ffffff" /></g><use href={`#${id}b`} fill="none" {...bord} strokeWidth={8} /></g>);
			case "pleure": return <path d="M -16 66 Q 0 48 16 66" {...trait} />;
			case "surpris": return <ellipse cx={0} cy={60} rx={9} ry={13} fill={N} />;
			case "malin": return <path d="M -22 52 Q 0 68 26 44" {...trait} />;
			case "blasé": return <path d="M -16 58 H 16" {...trait} />;
			case "amour": return <path d="M -12 52 Q 0 64 12 52" {...trait} />;
			default: return <path d="M -20 50 Q 0 68 20 50" {...trait} />;
		}
	};
	return (<g style={corps ? undefined : {filter: `drop-shadow(8px 10px 0 ${N})`}}>
		{/* masse de cheveux derrière, oreilles, tête */}
		{[-1, 1].map((c) => <ellipse key={c} cx={c * 104} cy={18} rx={15} ry={19} fill={peau} {...bord} />)}
		<clipPath id={`${id}t`}><path d={tete} /></clipPath>
		<path d={tete} fill={peau} />
		<g clipPath={`url(#${id}t)`}>
			<path d={tete} fill="none" stroke={ombre} strokeWidth={34} transform="translate(-10 12)" />
			{!rouge && [-1, 1].map((c) => <ellipse key={c} cx={c * 66} cy={40} rx={17} ry={10} fill="#ff7fa0" opacity={e === "amour" ? 1 : 0.75} />)}
		</g>
		<path d={tete} {...trait} />
		{[-1, 1].map((c) => <g key={c} transform={`translate(${c * ex} ${ey}) scale(${yeuxK}) translate(${-c * 40} -10)`}>{oeil(c)}</g>)}
		<g transform={`translate(0 ${-dk * 14})`}>{[-1, 1].map((c) => <g key={c} transform={`translate(${c * dk * 9} 0)`}>{sourcil(c)}</g>)}</g>
		<g transform={`translate(0 ${dk * 14})`}>{bouche()}</g>
		{/* frange en trois grosses mèches + épi, avec un seul reflet */}
		{/* cheveux de la tête « formes » (préférés par Sacha) : calotte coupée par le crâne, frange en dents, épi */}
		<g clipPath={`url(#${id}t)`}><path d="M -120 -110 H 120 V -52 L 80 -42 L 60 -66 L 36 -46 L 12 -68 L -14 -48 L -40 -64 L -64 -28 L -120 -4 Z" fill={cheveux} {...bord} />
			<path d="M -78 -50 Q -62 -78 -26 -82" stroke={reflet} strokeWidth={12} fill="none" strokeLinecap="round" /></g>
		<path d={tete} {...trait} />
		<path d="M -30 -89 Q -36 -130 -4 -136 Q -12 -116 6 -108 Q 14 -132 42 -126 Q 26 -108 30 -89 Z" fill={cheveux} {...bord} />
		<ellipse cx={-58} cy={-22} rx={0} ry={0} />
		{/* accessoires */}
		{e === "amour" && <Coeur x={96} y={-104} s={1.05} />}
		{e === "surpris" && <Goutte x={104} y={-96} s={0.95} />}
		{e === "colère" && <Nuage x={100} y={-110} />}
		{e === "bravo" && <><Etoile x={104} y={-112} s={0.95} /><Etoile x={138} y={-66} s={0.5} />{!corps && <Poing x={-104} y={74} peau={peau} pouce rot={-8} />}</>}
		{e === "malin" && !corps && <Poing x={98} y={78} peau={peau} rot={10} />}
		{e === "blasé" && <g {...trait} strokeWidth={7} stroke="#27306e">{[0, 1, 2].map((i) => <line key={i} x1={66 + i * 20} y1={-150} x2={66 + i * 20} y2={-118 + (i % 2) * 14} />)}</g>}
	</g>);
};
