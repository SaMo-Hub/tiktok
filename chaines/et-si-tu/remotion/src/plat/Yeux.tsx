// FORMES D'YEUX relevées sur les cinq planches d'inspiration de Sacha (14/12/2026) : la paire est dessinée d'un bloc,
// parce que plusieurs formes se chevauchent ou se soudent. Repère : origine au milieu des deux yeux, x vers la droite.
// `a` = rotation de la tête (0 face, 1 profil vers la droite) : l'œil de droite s'écrase.
import React from "react";

const TRAIT = "#3a1f2e";
export const NOMS_YEUX = ["1 · gros yeux qui se chevauchent", "2 · feuilles penchées", "3 · demi-cercles collés", "4 · masque soudé", "5 · rond à paupière épaisse", "6 · trapèze à paupière lourde",
	"7 · galet large", "8 · gros cil sans contour", "9 · lentille mi-close", "10 · rond à cils en pointes", "11 · haricots pleins", "12 · ovales à monture"];
const trait = {stroke: TRAIT, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none"};
/** Pupille « pacman » : un ovale sombre entaillé en haut à gauche. */
const Pac: React.FC<{x: number; y: number; rx: number; ry: number; fond: string}> = ({x, y, rx, ry, fond}) => (<>
	<ellipse cx={x} cy={y} rx={rx} ry={ry} fill={TRAIT} />
	<polygon points={`${x},${y} ${x - rx * 1.4},${y - ry * 0.1} ${x - rx * 0.8},${y - ry * 1.25}`} fill={fond} />
</>);
let n0 = 0;
export const YeuxRef: React.FC<{n: number; a?: number; regard?: [number, number]}> = ({n, a = 0, regard = [0, 0]}) => {
	const id = React.useMemo(() => `y${n0++}`, []), [gx, gy] = regard, kF = 1 - a * 0.32;
	/** Un œil : c = -1 (gauche, devant) ou 1 (droite, au fond, écrasé). `d` = demi-écart. */
	const oeil = (c: -1 | 1, d: number, contenu: React.ReactNode) => <g key={c} transform={`translate(${c * d * (c === 1 ? 1 - a * 0.2 : 1)} 0) scale(${c === 1 ? kF : 1} 1)`}>{contenu}</g>;
	const paire = (d: number, f: (c: -1 | 1) => React.ReactNode, ordre: (-1 | 1)[] = [1, -1]) => <>{ordre.map((c) => oeil(c, d, f(c)))}</>;
	const sourcils = (h: number, l = 15, ep = 6) => <>{[-1, 1].map((c) => <path key={c} d={`M ${c * 30 - l} ${h + 3} Q ${c * 30} ${h - 6} ${c * 30 + l} ${h + 3}`} {...trait} strokeWidth={ep} />)}</>;
	const dessous = (c: number, y: number) => <>{[0, 1].map((i) => <path key={i} d={`M ${c * (4 + i * 4) - 14} ${y + i * 7} Q ${c * 8} ${y + 7 + i * 7} ${c * (10 - i * 4) + 14} ${y - 2 + i * 7}`} {...trait} strokeWidth={3.5} />)}</>;
	switch (n) {
		case 1: return (<g>{sourcils(-50, 13, 5)}{paire(24, (c) => (<>
			<ellipse rx={c === 1 ? 30 : 33} ry={c === 1 ? 36 : 39} fill="#ffffff" stroke={TRAIT} strokeWidth={6.5} />
			<ellipse cx={9 + gx} cy={4 + gy} rx={13} ry={19} fill={TRAIT} /></>))}</g>);
		case 2: return (<g>{paire(21, (c) => (<g transform={`rotate(${-c * 11})`}>
			<ellipse cx={-6} cy={7} rx={24} ry={37} fill="#b9b3c9" />
			<ellipse rx={24} ry={37} fill="#ffffff" stroke={TRAIT} strokeWidth={6} />
			<g transform={`rotate(${c * 11})`}><Pac x={3 + gx} y={5 + gy} rx={11} ry={16} fond="#ffffff" /></g></g>))}</g>);
		case 3: return (<g>{paire(28, (c) => (<>
			<clipPath id={`${id}${c}`}><path d="M -31 -10 H 31 A 31 36 0 0 1 -31 -10 Z" /></clipPath>
			<path d="M -31 -10 H 31 A 31 36 0 0 1 -31 -10 Z" fill="#8fdcf0" />
			<g clipPath={`url(#${id}${c})`}><ellipse cx={0} cy={-16} rx={27} ry={34} fill="#ffffff" /><circle cx={4 + gx} cy={-2 + gy} r={13} fill={TRAIT} /><circle cx={0 + gx} cy={-6 + gy} r={4} fill="#ffffff" /></g>
			<path d="M -31 -10 H 31 A 31 36 0 0 1 -31 -10 Z" {...trait} strokeWidth={6} /></>))}</g>);
		case 4: return (<g>
			{[-1, 1].map((c) => <circle key={c} cx={c * 23} cy={0} r={33} fill="none" stroke={TRAIT} strokeWidth={13} />)}
			{[-1, 1].map((c) => <circle key={c} cx={c * 23} cy={0} r={33} fill="#ff4fa3" />)}
			{[-1, 1].map((c) => <circle key={c} cx={c * 23 - 7} cy={-2} r={31} fill="#ffffff" />)}
			<circle cx={-30} cy={0} r={30} fill="#ffffff" />
			{[-1, 1].map((c) => <g key={c}><circle cx={c * 21 + gx} cy={14 + gy} r={14} fill="#ffc93a" stroke={TRAIT} strokeWidth={4} /><circle cx={c * 21 + gx} cy={14 + gy} r={6} fill={TRAIT} /></g>)}</g>);
		case 5: return (<g>{paire(40, (c) => (<>
			<clipPath id={`${id}${c}`}><circle r={30} /></clipPath>
			<circle r={30} fill="#f6efe2" />
			<g clipPath={`url(#${id}${c})`}><rect x={-40} y={-40} width={80} height={30} fill="#aab4c4" />
				<circle cx={4 + gx} cy={4 + gy} r={19} fill="#c9702a" /><circle cx={4 + gx} cy={4 + gy} r={15.5} fill="#ff9a2e" />
				<path d={`M ${-6 + gx} ${15 + gy} Q ${4 + gx} ${21 + gy} ${14 + gx} ${15 + gy}`} stroke="#7df0e0" strokeWidth={3} strokeDasharray="5 3" fill="none" />
				<Pac x={4 + gx} y={4 + gy} rx={9.5} ry={9.5} fond="#ff9a2e" /></g>
			<ellipse cx={17} cy={-11} rx={5.5} ry={3.6} fill="#ffffff" /><circle cx={-12} cy={13} r={2.6} fill="#ffffff" />
			<circle r={30} {...trait} strokeWidth={9} />{dessous(c, 38)}</>))}</g>);
		case 6: return (<g>{paire(40, (c) => {const forme = `M ${-c * 32} -4 L ${c * 34} -22 Q ${c * 38} 14 ${c * 18} 22 Q ${-c * 14} 30 ${-c * 28} 16 Z`; return (<>
			<clipPath id={`${id}${c}`}><path d={forme} /></clipPath>
			<path d={forme} fill="#ece8f6" />
			<g clipPath={`url(#${id}${c})`}><polygon points={`${-c * 40},-12 ${c * 40},-30 ${c * 40},-8 ${-c * 40},6`} fill="#7c8496" />
				<circle cx={c * 6 + gx} cy={8 + gy} r={12.5} fill="#2fcfb0" stroke={TRAIT} strokeWidth={3} /><circle cx={c * 6 + gx} cy={8 + gy} r={6} fill={TRAIT} /><circle cx={c * 6 + 5 + gx} cy={3 + gy} r={2.6} fill="#ffffff" /></g>
			<path d={forme} {...trait} strokeWidth={5.5} /><path d={`M ${-c * 34} -3 L ${c * 36} -22`} {...trait} strokeWidth={11} />{dessous(c, 30)}</>);})}</g>);
		case 7: return (<g>{paire(44, (c) => {const forme = `M ${-c * 36} 6 Q ${-c * 38} -28 ${-c * 2} -29 Q ${c * 42} -30 ${c * 42} 2 Q ${c * 42} 30 ${c * 2} 28 Q ${-c * 34} 30 ${-c * 36} 6 Z`; return (<>
			<clipPath id={`${id}${c}`}><path d={forme} /></clipPath>
			<path d={forme} fill="#e3f6f6" />
			<g clipPath={`url(#${id}${c})`}>
				<circle cx={c * 2 + gx} cy={0 + gy} r={18} fill="#c8324a" /><circle cx={c * 2 + gx} cy={0 + gy} r={14.5} fill="#ff5a6e" /><Pac x={c * 2 + gx} y={0 + gy} rx={9} ry={9} fond="#ff5a6e" /></g>
			<ellipse cx={c * 2 + 13 + gx} cy={-13 + gy} rx={5} ry={3.4} fill="#ffffff" /><path d={forme} {...trait} strokeWidth={8} />{dessous(c, 36)}</>);})}</g>);
		case 8: return (<g>{paire(42, (c) => (<>
			<clipPath id={`${id}${c}`}><ellipse cx={0} cy={2} rx={27} ry={30} /></clipPath>
			<g clipPath={`url(#${id}${c})`}><rect x={-40} y={-40} width={80} height={80} fill="#ffffff" /><rect x={-40} y={-40} width={80} height={30} fill="#e3cfe6" />
				<clipPath id={`${id}i${c}`}><ellipse cx={-c * 3 + gx} cy={5 + gy} rx={17} ry={24} /></clipPath>
				<g clipPath={`url(#${id}i${c})`}><rect x={-40} y={-30} width={80} height={28} fill="#2743c9" /><rect x={-40} y={-2} width={80} height={14} fill="#2f8bff" /><rect x={-40} y={12} width={80} height={30} fill="#49e0ff" /></g>
				<path d={`M ${-c * 3 + gx} ${-4 + gy} l 3 6 l 6.5 1 l -4.8 4.6 l 1.2 6.6 l -5.9 -3.2 l -5.9 3.2 l 1.2 -6.6 l -4.8 -4.6 l 6.5 -1 Z`} fill="#ffffff" /></g>
			<path d={`M ${-c * 26} 0 Q ${-c * 22} -32 ${c * 2} -32 Q ${c * 24} -32 ${c * 30} -6`} {...trait} strokeWidth={10.5} />
			<path d={`M ${c * 27} -14 l ${c * 12} -8 M ${c * 14} -30 l ${c * 6} -10`} {...trait} strokeWidth={7} />
			<path d={`M ${-c * 20} 33 Q 0 38 ${c * 22} 31 M ${c * 20} 32 l ${c * 5} 5`} {...trait} strokeWidth={3.5} />
			<path d={`M ${-c * 10} -52 Q ${c * 8} -60 ${c * 24} -50`} stroke="#e08a80" strokeWidth={3.5} fill="none" strokeLinecap="round" /></>))}</g>);
		case 9: return (<g>{paire(40, (c) => {const forme = `M ${-c * 30} -5 L ${c * 32} -9 Q ${c * 30} 18 ${c * 4} 22 Q ${-c * 24} 22 ${-c * 30} -5 Z`; return (<>
			<clipPath id={`${id}${c}`}><path d={forme} /></clipPath>
			<path d={forme} fill="#f1ecff" />
			<g clipPath={`url(#${id}${c})`}><ellipse cx={c * 2 + gx} cy={2 + gy} rx={16} ry={18} fill="#e02a2a" stroke={TRAIT} strokeWidth={4} /><ellipse cx={c * 2 + gx} cy={2 + gy} rx={10} ry={12} fill="#8a1220" /><ellipse cx={c * 2 + gx} cy={2 + gy} rx={5} ry={7} fill={TRAIT} /></g>
			<path d={forme} {...trait} strokeWidth={4.5} /><path d={`M ${-c * 32} -5 L ${c * 34} -9`} {...trait} strokeWidth={9} />
			<path d={`M ${c * 30} -13 l ${c * 12} -6 l ${-c * 4} 11 Z`} fill="#f1ecff" stroke={TRAIT} strokeWidth={3.5} strokeLinejoin="round" />
			<path d={`M ${-c * 16} -24 Q ${c * 8} -30 ${c * 28} -22`} stroke="#d0707a" strokeWidth={3.5} fill="none" strokeLinecap="round" /></>);})}</g>);
		case 10: return (<g>{paire(40, (c) => (<>
			{[[-0.2, -1], [0.75, -0.75], [1.05, 0.1], [0.3, 1.02]].map(([u, v], i) => <path key={i} d={`M ${c * u * 28 - 5} ${v * 28} l ${c * u * 12 + 5} ${v * 13} l ${5 - c * u * 2} ${-v * 2 + 2} Z`} fill="#f1ecff" stroke={TRAIT} strokeWidth={3.5} strokeLinejoin="round" />)}
			<circle r={29} fill="#f1ecff" stroke={TRAIT} strokeWidth={4} />
			<path d={`M ${-c * 27} -10 A 29 29 0 0 ${c > 0 ? 1 : 0} ${c * 27} -10`} {...trait} strokeWidth={8} />
			<ellipse cx={gx} cy={3 + gy} rx={15} ry={19} fill="#2fb4ff" stroke={TRAIT} strokeWidth={4.5} /><ellipse cx={gx} cy={3 + gy} rx={10} ry={14} fill="#1479c9" /><ellipse cx={gx} cy={3 + gy} rx={5.5} ry={9} fill="#ffffff" />
			<path d={`M ${-c * 12} -44 Q ${c * 8} -52 ${c * 24} -42`} stroke="#d0707a" strokeWidth={3.5} fill="none" strokeLinecap="round" /></>))}</g>);
		case 11: return (<g>{paire(27, (c) => (<g transform={`rotate(${-c * 8})`}>
			<path d="M -6 -32 Q 22 -32 21 6 Q 19 33 -4 31 Q -22 29 -19 0 Q -17 -30 -6 -32 Z" fill={TRAIT} stroke={TRAIT} strokeWidth={4} strokeLinejoin="round" />
			<ellipse cx={4 + gx * 0.5} cy={-13 + gy * 0.5} rx={7.5} ry={10.5} fill="#5a7dff" /><circle cx={-6} cy={12} r={3} fill="#ffffff" />
			<path d={`M ${c * 30} -16 Q ${c * 36} 0 ${c * 30} 16`} {...trait} strokeWidth={3.5} /></g>))}</g>);
		default: return (<g>{paire(25, (c) => (<>
			<ellipse rx={25} ry={35} fill="#ffffff" stroke="#a9d8f2" strokeWidth={15} />
			<ellipse rx={25} ry={35} fill="#ffffff" />
			<ellipse rx={32} ry={42} {...trait} strokeWidth={4.5} /><ellipse rx={21} ry={31} {...trait} strokeWidth={3} />
			<Pac x={-2 + gx} y={2 + gy} rx={12} ry={20} fond="#ffffff" /></>), [-1, 1])}</g>);
	}
};

// ---------------------------------------------------------------- expressions des « gros yeux qui se chevauchent »
// (essai du 14/12/2026 d'après la planche « 35 expressions » envoyée par Sacha ; formes redessinées).
// Une expression = paupière du haut (hauteur côté nez, hauteur côté tempe, de -1 en haut de l'œil à 1 en bas ; absente = œil grand ouvert),
// paupière du bas, pupille [dx, dy, taille], sourcils [hauteur, pente] par œil, ou un dessin spécial.
type Paup = [number, number];
type Spec = {haut?: Paup; hautG?: Paup; hautD?: Paup; bas?: number; pup?: [number, number, number]; pupG?: [number, number, number]; pupD?: [number, number, number];
	sG?: [number, number]; sD?: [number, number]; special?: "croix" | "fermes" | "pleurs" | "creux"; cernes?: boolean; taille?: number; bouche: string};
export const EXPRESSIONS: Record<string, Spec> = {
	content: {bouche: "sourire"},
	triste: {haut: [-0.95, -0.2], pup: [-2, 5, 1], bouche: "triste"},
	colère: {haut: [0.05, -0.95], pup: [0, 6, 0.9], bouche: "dents"},
	confus: {hautG: [-0.3, -0.3], sD: [-60, -4], pup: [0, 0, 0.9], bouche: "ligne"},
	sérieux: {haut: [-0.3, -0.3], bouche: "ligne"},
	blasé: {haut: [0, 0], pup: [0, 8, 1], sG: [-50, 0], sD: [-50, 0], bouche: "ligne"},
	fatigué: {haut: [-0.12, -0.12], pup: [0, 8, 1], cernes: true, bouche: "triste"},
	surpris: {pup: [0, 0, 0.42], taille: 1.08, sG: [-62, 2], sD: [-62, 2], bouche: "o"},
	peur: {pup: [0, 2, 0.6], sG: [-58, 9], sD: [-58, 9], taille: 1.05, bouche: "triste"},
	méfiant: {haut: [-0.2, -0.2], bas: 0.5, pup: [6, 2, 0.75], bouche: "ligne"},
	rage: {special: "croix", bouche: "dents"},
	rire: {special: "croix", bouche: "parle"},
	pensif: {special: "fermes", sG: [-40, 3], sD: [-40, 3], bouche: "ligne"},
	pleure: {special: "pleurs", bouche: "triste"},
	excité: {special: "creux", taille: 1.06, sG: [-62, 3], sD: [-62, 3], bouche: "parle"},
	"sûr de lui": {haut: [-0.45, -0.55], sD: [-62, -5], pup: [2, 4, 1], bouche: "malin"},
	fourbe: {haut: [0.1, -0.5], pup: [8, 8, 0.85], bouche: "malin"},
	louche: {pupG: [10, 4, 0.9], pupD: [-16, 4, 0.9], sG: [-58, -3], sD: [-60, 4], bouche: "parle"},
};
export const YeuxExpr: React.FC<{e: string; a?: number; regard?: [number, number]}> = ({e, a = 0, regard = [0, 0]}) => {
	const id = React.useMemo(() => `x${n0++}`, []), sp = EXPRESSIONS[e] ?? EXPRESSIONS.content, [gx, gy] = regard, kF = 1 - a * 0.3, t = sp.taille ?? 1;
	const yeux = [{c: 1 as const, x: 26 * (1 - a * 0.15), rx: 30 * kF * t, ry: 36 * t}, {c: -1 as const, x: -22, rx: 33 * t, ry: 39 * t}]; // celui du fond d'abord
	if (sp.special === "croix") return (<g {...trait} strokeWidth={11}>
		<path d="M -52 -24 L -10 2 L -52 28" /><path d={`M ${56 * kF} -24 L ${14 * kF + 2} 2 L ${56 * kF} 28`} /></g>);
	if (sp.special === "fermes" || sp.special === "pleurs") return (<g>
		{yeux.map(({c, x, rx}) => <g key={c}>
			{sp.special === "pleurs" && <rect x={x - rx * 0.45} y={2} width={rx * 0.9} height={64} rx={6} fill="#4fd0ff" stroke={TRAIT} strokeWidth={3.5} />}
			{sp.special === "pleurs" ? <line x1={x - rx} y1={0} x2={x + rx} y2={0} {...trait} strokeWidth={12} /> : <path d={`M ${x - rx * 0.8} -6 Q ${x} ${26} ${x + rx * 0.8} -6`} {...trait} strokeWidth={6} />}
		</g>)}
		{sp.sG && [-1, 1].map((c) => <path key={c} d={`M ${c * 26 - 12} -44 l 24 ${-c * 2}`} {...trait} strokeWidth={5} />)}
	</g>);
	return (<g>
		{yeux.map(({c, x, rx, ry}) => {
			const h = (c === -1 ? sp.hautG : sp.hautD) ?? sp.haut, [dx, dy, k] = (c === -1 ? sp.pupG : sp.pupD) ?? sp.pup ?? [0, 0, 1];
			const yi = h ? h[0] * ry : -ry - 20, yo = h ? h[1] * ry : -ry - 20, xi = x - c * (rx + 7), xo = x + c * (rx + 7), yb = sp.bas !== undefined ? sp.bas * ry : ry + 20;
			const px = x + 9 * (c === 1 ? kF : 1) + dx + gx, py = 4 + dy + gy;
			return (<g key={c}>
				<clipPath id={`${id}o${c}`}><ellipse cx={x} cy={0} rx={rx} ry={ry} /></clipPath>
				<clipPath id={`${id}p${c}`}><polygon points={`${xi},${yi} ${xo},${yo} ${xo},${yb} ${xi},${yb}`} /></clipPath>
				{/* l'œil entier masque celui du fond, puis seule la partie ouverte est dessinée */}
				{h || sp.bas !== undefined ? <ellipse cx={x} cy={0} rx={rx} ry={ry} fill="#fff3e4" /> : null}
				<g clipPath={`url(#${id}p${c})`}>
					<ellipse cx={x} cy={0} rx={rx} ry={ry} fill="#ffffff" />
					<g clipPath={`url(#${id}o${c})`}>
						<ellipse cx={px} cy={py} rx={13 * k * (c === 1 ? kF : 1) * (sp.special === "creux" ? 1.15 : 1)} ry={19 * k * (sp.special === "creux" ? 1.15 : 1)} fill={TRAIT} />
						{sp.special === "creux" ? <><ellipse cx={px - 2} cy={py - 3} rx={6.5} ry={9.5} fill="#ffffff" /><circle cx={px + 6} cy={py + 9} r={3} fill="#ffffff" /></> : <circle cx={px + 4} cy={py - 8 * k} r={3.4 * k} fill="#ffffff" />}
					</g>
					<ellipse cx={x} cy={0} rx={rx} ry={ry} {...trait} strokeWidth={6.5} />
				</g>
				{h && <line x1={xi} y1={yi} x2={xo} y2={yo} {...trait} strokeWidth={8} />}
				{sp.bas !== undefined && <line x1={xi + c * 5} y1={yb} x2={xo - c * 5} y2={yb} {...trait} strokeWidth={6.5} />}
				{sp.cernes && <path d={`M ${x - rx * 0.8} ${ry * 0.75} Q ${x} ${ry + 16} ${x + rx * 0.8} ${ry * 0.75}`} stroke="#8d6fb0" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.7} />}
			</g>);
		})}
		{([[sp.sG, -1, -24], [sp.sD, 1, 28]] as const).map(([so, c, x]) => so && <path key={c} d={`M ${x - 13} ${so[0] - c * so[1]} Q ${x} ${so[0] - 5} ${x + 13} ${so[0] + c * so[1]}`} {...trait} strokeWidth={5} />)}
	</g>);
};
