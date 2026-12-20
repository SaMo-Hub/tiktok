// Pilote « Et si tu pouvais voir qui a un crush sur toi ? » — images clés du chapitre 1 (16:9), à valider avant l'animation.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ENCRE, Perso2D, Perso2DProps, mains} from '../../plat/Perso2D';
import {Coeur2D} from '../../plat/Plat';
import {P} from '../../plat/palette';
import {CHLOE, CLARA, HUGO, LENA, MAX, SAMI} from '../../da/distribution';
import {POLICE} from '../../polices';

const W = 1920;
const H = 1080;

// Compteur du pouvoir, en haut à gauche.
export const Compteur: React.FC<{n: string; x?: number; y?: number}> = ({n, x = 48, y = 40}) => (
	<div
		style={{
			position: 'absolute',
			left: x,
			top: y,
			display: 'flex',
			alignItems: 'center',
			gap: 14,
			padding: '8px 28px',
			borderRadius: 999,
			background: P.papier,
			border: `6px solid ${ENCRE}`,
			boxShadow: `8px 8px 0 ${ENCRE}`,
			fontFamily: POLICE,
			fontWeight: 800,
			fontSize: 58,
			color: ENCRE,
		}}
	>
		<span style={{color: P.rose, fontSize: 54}}>♥</span>
		{n}
	</div>
);

// Plateau de cantine tenu à deux mains (coordonnées du personnage).
const Plateau: React.FC<{g: readonly [number, number]; d: readonly [number, number]}> = ({g, d}) => {
	const y = (g[1] + d[1]) / 2 - 6;
	const x0 = Math.min(g[0], d[0]) - 70;
	const x1 = Math.max(g[0], d[0]) + 70;
	const st = {stroke: ENCRE, strokeWidth: 6, strokeLinejoin: 'round' as const};
	return (
		<g>
			<path d={`M ${x0} ${y} L ${x1} ${y} L ${x1 - 18} ${y + 30} L ${x0 + 18} ${y + 30} Z`} fill="#FF8A5B" {...st} />
			<path d={`M ${x0 + 8} ${y} L ${x0 + 30} ${y - 46} L ${x1 - 30} ${y - 46} L ${x1 - 8} ${y} Z`} fill="#FFB08A" {...st} />
			{/* assiette de purée, verre, pomme */}
			<ellipse cx={x0 + 92} cy={y - 24} rx={56} ry={17} fill={P.papier} {...st} />
			<path d={`M ${x0 + 60} ${y - 26} Q ${x0 + 92} ${y - 66} ${x0 + 124} ${y - 26} Z`} fill="#FFE7A3" {...st} />
			<rect x={x1 - 96} y={y - 76} width={34} height={52} rx={5} fill="#CDEBFF" {...st} />
			<circle cx={x1 - 36} cy={y - 34} r={18} fill="#E5484D" {...st} />
			<path d={`M ${x1 - 36} ${y - 52} l 4 -12`} stroke={ENCRE} strokeWidth={5} strokeLinecap="round" />
		</g>
	);
};

// Table de cantine vue de face, à la hauteur `y` (plateau) et à l'échelle `s`.
const Table: React.FC<{x0: number; x1: number; y: number; s: number}> = ({x0, x1, y, s}) => {
	const st = {stroke: ENCRE, strokeWidth: 4, strokeLinejoin: 'round' as const};
	return (
		<g>
			<rect x={x0} y={y} width={x1 - x0} height={22 * s} fill="#F7F1E6" {...st} />
			<rect x={x0 + 10 * s} y={y + 22 * s} width={x1 - x0 - 20 * s} height={150 * s} fill={P.turquoise} {...st} />
			<rect x={x0 + 10 * s} y={y + 22 * s} width={x1 - x0 - 20 * s} height={18 * s} fill="rgba(30,33,72,0.18)" />
			{/* banc devant la table */}
			<rect x={x0 + 40 * s} y={y + 172 * s} width={x1 - x0 - 80 * s} height={30 * s} fill={P.bois} {...st} />
			<rect x={x0 + 60 * s} y={y + 202 * s} width={x1 - x0 - 120 * s} height={60 * s} fill={P.boisFonce} {...st} />
		</g>
	);
};

type Assis = {p: Perso2DProps; x: number};
// Rangée d'élèves assis derrière une table : on les dessine debout, abaissés, la table cache le bas.
const Rangee: React.FC<{y: number; s: number; eleves: Assis[]; x0: number; x1: number; coeurs?: {x: number; plein: number}[]}> = ({y, s, eleves, x0, x1, coeurs = []}) => (
	<g>
		{eleves.map((e, i) => (
			<Perso2D key={i} {...e.p} x={e.x} y={y + 250 * s} s={s} />
		))}
		<Table x0={x0} x1={x1} y={y} s={s} />
		{coeurs.map((c, i) => (
			<Coeur2D key={i} x={c.x} y={y - 470 * s} s={s * 1.5} plein={c.plein} />
		))}
	</g>
);

const Cantine: React.FC = () => {
	const sMax = 1.25;
	const m = mains([0.45, -1.25], [0.45, -1.25]);
	return (
		<svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
			{/* mur, frise, fenêtres hautes, tableau du menu */}
			<rect width={W} height={H} fill={P.mur} />
			<rect y={0} width={W} height={70} fill={P.murOmbre} />
			{[160, 620, 1080, 1540].map((x) => (
				<g key={x}>
					<rect x={x} y={110} width={260} height={150} rx={10} fill={P.ciel} stroke={ENCRE} strokeWidth={5} />
					<line x1={x + 130} x2={x + 130} y1={110} y2={260} stroke={ENCRE} strokeWidth={5} />
					<path d={`M ${x + 30} ${150} q 30 -14 60 0`} stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.8} />
				</g>
			))}
			<g transform="translate(850 300)">
				<rect width={220} height={110} rx={8} fill="#2F5D50" stroke={ENCRE} strokeWidth={6} />
				<text x={110} y={42} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={28} fill={P.papier}>
					MENU
				</text>
				<text x={110} y={80} textAnchor="middle" fontFamily={POLICE} fontWeight={600} fontSize={22} fill="#FFE7A3">
					purée · poisson
				</text>
			</g>
			{/* sol */}
			<rect y={470} width={W} height={H - 470} fill={P.sol} />
			<line x1={0} x2={W} y1={470} y2={470} stroke={ENCRE} strokeWidth={5} />
			{/* rangée du fond */}
			<Rangee
				y={560}
				s={0.42}
				x0={120}
				x1={1060}
				eleves={[
					{p: {...HUGO, expression: 'joie', regard: 1}, x: 210},
					{p: {...CHLOE, expression: 'neutre', regard: 1}, x: 330},
					{p: {...CLARA, expression: 'neutre', regard: 1}, x: 720},
					{p: {...SAMI, expression: 'surpris', regard: 1}, x: 900},
				]}
				coeurs={[{x: 720, plein: 0.12}]}
			/>
			{/* rangée de Léna : une seule place libre, à côté d'elle */}
			<Rangee
				y={700}
				s={0.62}
				x0={40}
				x1={1180}
				eleves={[
					{p: {...HUGO, coiffure: 'carre', cheveux: '#7A4A2A', haut: P.bleu, motif: 'uni', expression: 'neutre', regard: 1}, x: 140},
					{p: {...CHLOE, cheveux: '#2A1A14', haut: P.lavande, motif: 'uni', expression: 'joie', regard: 1}, x: 330},
					{p: {...LENA, expression: 'reveur', regard: 1, inclin: 6}, x: 560},
					{p: {...SAMI, coiffure: 'boucles', accessoires: [], haut: P.moutarde, motif: 'uni', peau: '#F6D2B5', expression: 'neutre', regard: -1}, x: 1010},
				]}
				coeurs={[{x: 560, plein: 1}]}
			/>
			{/* la place libre, mise en valeur */}
			<ellipse cx={785} cy={700} rx={95} ry={14} fill={P.rose} opacity={0.25} />
			{/* Max au premier plan, plateau qui tremble */}
			<g>
				<Perso2D
					{...MAX}
					expression="timide"
					regard={-1}
					brasG={[0.45, -1.25]}
					brasD={[0.45, -1.25]}
					inclin={-4}
					x={1500}
					y={1240}
					s={sMax}
					tenu={<Plateau g={m.g} d={m.d} />}
				/>
				{/* traits de tremblement */}
				{[-1, 1].map((c) => (
					<g key={c} stroke={ENCRE} strokeWidth={6} strokeLinecap="round">
						<line x1={1500 + c * 300} y1={790} x2={1500 + c * 330} y2={770} />
						<line x1={1500 + c * 305} y1={830} x2={1500 + c * 340} y2={830} />
						<line x1={1500 + c * 300} y1={870} x2={1500 + c * 330} y2={890} />
					</g>
				))}
			</g>
		</svg>
	);
};

const GrosPlan: React.FC = () => {
	const coeurs = [
		{x: 330, y: 300, s: 1.1, plein: 1},
		{x: 1560, y: 240, s: 0.8, plein: 0.5},
		{x: 1650, y: 720, s: 0.6, plein: 0.2},
		{x: 250, y: 780, s: 0.7, plein: 0.6},
	];
	return (
		<svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
			<defs>
				<radialGradient id="halo" cx="50%" cy="45%" r="65%">
					<stop offset="0%" stopColor="#FFE6EF" />
					<stop offset="100%" stopColor="#FFB3CC" />
				</radialGradient>
			</defs>
			<rect width={W} height={H} fill="url(#halo)" />
			{/* rayons */}
			{Array.from({length: 18}, (_, i) => {
				const a = (i / 18) * Math.PI * 2;
				return <path key={i} d={`M 960 500 L ${960 + Math.cos(a) * 1400} ${500 + Math.sin(a) * 1400} L ${960 + Math.cos(a + 0.12) * 1400} ${500 + Math.sin(a + 0.12) * 1400} Z`} fill="#fff" opacity={0.22} />;
			})}
			<Perso2D {...MAX} expression="surpris" regard={0} x={960} y={500 + 462 * 2.9} s={2.9} />
			{coeurs.map((c, i) => (
				<Coeur2D key={i} x={c.x} y={c.y} s={c.s * 1.6} plein={c.plein} />
			))}
			{/* étincelles */}
			{[
				[560, 200],
				[1380, 160],
				[1500, 520],
				[420, 560],
			].map(([x, y], i) => (
				<path key={i} d={`M ${x} ${y - 26} L ${x + 7} ${y - 7} L ${x + 26} ${y} L ${x + 7} ${y + 7} L ${x} ${y + 26} L ${x - 7} ${y + 7} L ${x - 26} ${y} L ${x - 7} ${y - 7} Z`} fill={P.papier} stroke={ENCRE} strokeWidth={4} />
			))}
		</svg>
	);
};

const Montagne: React.FC = () => (
	<svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
		<defs>
			<linearGradient id="crepuscule" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0%" stopColor="#2A2A6E" />
				<stop offset="55%" stopColor="#8E5BA8" />
				<stop offset="100%" stopColor="#FFB27A" />
			</linearGradient>
			<filter id="lueur" x="-2" y="-2" width="5" height="5">
				<feGaussianBlur stdDeviation="18" />
			</filter>
		</defs>
		<rect width={W} height={H} fill="url(#crepuscule)" />
		{[
			[180, 90],
			[420, 160],
			[760, 70],
			[1100, 130],
			[1380, 60],
			[1700, 150],
			[1820, 60],
		].map(([x, y], i) => (
			<circle key={i} cx={x} cy={y} r={3 + (i % 3)} fill="#FFF8E7" />
		))}
		{/* chaîne du fond */}
		<path d="M 0 640 L 260 360 L 420 500 L 640 280 L 900 560 L 1150 330 L 1420 520 L 1650 300 L 1920 560 L 1920 1080 L 0 1080 Z" fill="#6E5A9E" stroke={ENCRE} strokeWidth={5} strokeLinejoin="round" />
		<path d="M 260 360 L 320 430 L 290 420 L 250 450 L 210 410 Z M 640 280 L 720 380 L 680 370 L 640 400 L 590 350 Z M 1150 330 L 1220 410 L 1180 405 L 1140 430 L 1100 390 Z M 1650 300 L 1720 380 L 1680 375 L 1640 400 L 1600 360 Z" fill="#FFF4FB" stroke={ENCRE} strokeWidth={4} strokeLinejoin="round" />
		{/* pente enneigée au premier plan */}
		<path d="M 0 760 Q 600 600 1100 700 Q 1500 780 1920 680 L 1920 1080 L 0 1080 Z" fill="#F4F0FF" stroke={ENCRE} strokeWidth={5} />
		<path d="M 0 880 Q 700 760 1300 850 Q 1650 900 1920 840 L 1920 1080 L 0 1080 Z" fill="#E4DDF7" />
		{/* le cœur minuscule, presque éteint, au ras de la neige */}
		<circle cx={1010} cy={872} r={46} fill={P.rose} opacity={0.55} filter="url(#lueur)" />
		<Coeur2D x={1010} y={872} s={0.42} plein={0.18} />
		<path d="M 960 884 Q 1010 870 1060 884" stroke="#F4F0FF" strokeWidth={10} fill="none" strokeLinecap="round" />
	</svg>
);

const Projecteur: React.FC = () => {
	const Barre: React.FC<{y: number; pct: number; label: string; c: string}> = ({y, pct, label, c}) => (
		<g>
			<text x={760} y={y - 22} fontFamily={POLICE} fontWeight={800} fontSize={44} fill={ENCRE}>
				{label}
			</text>
			<rect x={760} y={y} width={1000} height={90} rx={45} fill={P.papier} stroke={ENCRE} strokeWidth={6} />
			<rect x={766} y={y + 6} width={(1000 - 12) * pct} height={78} rx={39} fill={c} />
			<text x={760 + 1000 * pct + 24} y={y + 62} fontFamily={POLICE} fontWeight={800} fontSize={52} fill={ENCRE}>
				{Math.round(pct * 100)} %
			</text>
		</g>
	);
	return (
		<svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
			<rect width={W} height={H} fill={P.creme} />
			{/* cône de projecteur sur Max */}
			<path d="M 380 -40 L 140 880 L 620 880 Z" fill="#FFE7A3" opacity={0.7} />
			<ellipse cx={380} cy={880} rx={240} ry={36} fill="#FFE7A3" />
			<Perso2D {...MAX} expression="timide" regard={1} x={380} y={890} s={1.05} />
			<g transform="translate(760 120)">
				<rect x={0} y={0} width={620} height={96} rx={18} fill={P.rose} stroke={ENCRE} strokeWidth={6} />
				<rect x={10} y={10} width={620} height={96} rx={18} fill="none" />
				<text x={310} y={66} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={52} fill={P.papier}>
					EFFET PROJECTEUR
				</text>
			</g>
			<Barre y={430} pct={0.5} label="Ce que tu crois" c={P.moutarde} />
			<Barre y={700} pct={0.25} label="La réalité" c={P.turquoise} />
			<text x={760} y={900} fontFamily={POLICE} fontWeight={600} fontSize={30} fill={P.encreDouce}>
				Gens qui remarquent ton tee-shirt — université Cornell, 2000
			</text>
		</svg>
	);
};

const Cadre: React.FC<{children: React.ReactNode; compteur?: string}> = ({children, compteur}) => (
	<AbsoluteFill style={{background: P.creme}}>
		{children}
		{compteur ? <Compteur n={compteur} /> : null}
	</AbsoluteFill>
);

export const Ch1A = () => (
	<Cadre compteur="3">
		<Cantine />
	</Cadre>
);
export const Ch1B = () => (
	<Cadre compteur="3">
		<GrosPlan />
	</Cadre>
);
export const Ch1C = () => (
	<Cadre>
		<Montagne />
	</Cadre>
);
export const Ch1D = () => (
	<Cadre>
		<Projecteur />
	</Cadre>
);
