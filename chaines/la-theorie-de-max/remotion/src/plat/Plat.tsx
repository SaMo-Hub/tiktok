// Essai « cartoon 2D plat » : couloir en perspective dessiné en SVG, distribution en 2D, cœurs, compteur.
import React, {useId} from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {ENCRE, Perso2D, Perso2DProps} from './Perso2D';
import {CHLOE, CLARA, HUGO, LENA, MAX, SAMI} from '../da/distribution';
import {POLICE} from '../polices';

const U_PAR_M = 354; // unités du dessin des personnages par mètre (620 u ≈ 1,75 m)

type Proj = (x: number, y: number, z: number) => [number, number];
const projection = (W: number, H: number, F: number, camH: number, hz: number, ox = 0): Proj => (x, y, z) => [
	W / 2 + ox + (x * F) / z,
	H * hz - ((y - camH) * F) / z,
];
const poly = (pts: [number, number][]) => pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ');

const C = {
	mur: '#FFE1CC',
	murOmbre: '#F6CDB2',
	plafond: '#FFF6EA',
	sol: '#D8F3EA',
	solCase: '#BFE8DA',
	casiers: ['#2EC4A6', '#A58BFF'],
	ciel: '#7CC6FF',
	neon: '#FFFDF8',
	bois: '#E7A86A',
};

const Couloir2D: React.FC<{P: Proj}> = ({P}) => {
	const Z0 = 0.6;
	const Z1 = 22;
	const q = (pts: [number, number, number][]) => poly(pts.map(([x, y, z]) => P(x, y, z)));
	const st = {stroke: ENCRE, strokeWidth: 3, strokeLinejoin: 'round' as const};
	const cases: React.ReactNode[] = [];
	for (let i = 0, z = Z0; z < Z1; i++, z += 0.8)
		for (let j = 0; j < 8; j++)
			if ((i + j) % 2)
				cases.push(<polygon key={`${i}-${j}`} points={q([[-2.6 + j * 0.65, 0, z], [-2.6 + (j + 1) * 0.65, 0, z], [-2.6 + (j + 1) * 0.65, 0, z + 0.8], [-2.6 + j * 0.65, 0, z + 0.8]])} fill={C.solCase} />);
	const casiers: React.ReactNode[] = [];
	for (let i = 0, z = 1.0; z < Z1 - 0.6; i++, z += 0.55) {
		const c = C.casiers[Math.floor(i / 5) % 2];
		casiers.push(
			<g key={i}>
				<polygon points={q([[-2.6, 0.05, z], [-2.6, 0.05, z + 0.55], [-2.6, 1.95, z + 0.55], [-2.6, 1.95, z]])} fill={c} {...st} />
				{[1.75, 1.68, 1.61].map((y) => (
					<polyline key={y} points={q([[-2.6, y, z + 0.12], [-2.6, y, z + 0.43]])} stroke={ENCRE} strokeOpacity={0.55} strokeWidth={2.5} />
				))}
				<polygon points={q([[-2.6, 1.0, z + 0.4], [-2.6, 1.0, z + 0.46], [-2.6, 1.15, z + 0.46], [-2.6, 1.15, z + 0.4]])} fill="#FFFDF8" {...st} strokeWidth={2} />
			</g>,
		);
	}
	const trumeaux: React.ReactNode[] = [];
	for (let z = 1.2; z < Z1; z += 2.2)
		trumeaux.push(<polygon key={z} points={q([[2.6, 0.9, z], [2.6, 0.9, z + 0.4], [2.6, 2.5, z + 0.4], [2.6, 2.5, z]])} fill={C.mur} {...st} />);
	const neons = [1.6, 4, 7, 10, 13, 16, 19].map((z) => (
		<polygon key={z} points={q([[-0.35, 3.2, z], [0.35, 3.2, z], [0.35, 3.2, z + 1.1], [-0.35, 3.2, z + 1.1]])} fill={C.neon} {...st} />
	));
	return (
		<g>
			<polygon points={q([[-2.6, 3.2, Z0], [2.6, 3.2, Z0], [2.6, 3.2, Z1], [-2.6, 3.2, Z1]])} fill={C.plafond} />
			{neons}
			<polygon points={q([[-2.6, 0, Z0], [2.6, 0, Z0], [2.6, 0, Z1], [-2.6, 0, Z1]])} fill={C.sol} />
			{cases}
			<polygon points={q([[-2.6, 0, Z0], [-2.6, 0, Z1], [-2.6, 3.2, Z1], [-2.6, 3.2, Z0]])} fill={C.mur} />
			{casiers}
			{/* mur des fenêtres */}
			<polygon points={q([[2.6, 0, Z0], [2.6, 0, Z1], [2.6, 3.2, Z1], [2.6, 3.2, Z0]])} fill={C.murOmbre} />
			<polygon points={q([[2.6, 0.9, Z0], [2.6, 0.9, Z1], [2.6, 2.5, Z1], [2.6, 2.5, Z0]])} fill={C.ciel} {...st} />
			{/* nuages plats dans les vitres */}
			{[3.5, 8, 14].map((z) => (
				<polygon key={z} points={q([[2.6, 2.05, z], [2.6, 2.05, z + 1.2], [2.6, 2.2, z + 1.0], [2.6, 2.2, z + 0.2]])} fill="#FFFDF8" />
			))}
			{trumeaux}
			<polyline points={q([[2.6, 0.9, Z0], [2.6, 0.9, Z1]])} stroke={ENCRE} strokeWidth={3} />
			{/* fond : porte double + SORTIE */}
			<polygon points={q([[-2.6, 0, Z1], [2.6, 0, Z1], [2.6, 3.2, Z1], [-2.6, 3.2, Z1]])} fill={C.mur} {...st} />
			{[-0.9, 0].map((x) => (
				<g key={x}>
					<polygon points={q([[x, 0, Z1], [x + 0.9, 0, Z1], [x + 0.9, 2.1, Z1], [x, 2.1, Z1]])} fill={C.casiers[0]} {...st} />
					<polygon points={q([[x + 0.2, 1.2, Z1], [x + 0.7, 1.2, Z1], [x + 0.7, 1.8, Z1], [x + 0.2, 1.8, Z1]])} fill={C.ciel} {...st} />
				</g>
			))}
			<polygon points={q([[-0.45, 2.35, Z1], [0.45, 2.35, Z1], [0.45, 2.7, Z1], [-0.45, 2.7, Z1]])} fill="#14A85A" {...st} />
			{/* arêtes du couloir */}
			<g stroke={ENCRE} strokeWidth={4} fill="none">
				<polyline points={q([[-2.6, 0, Z0], [-2.6, 0, Z1]])} />
				<polyline points={q([[2.6, 0, Z0], [2.6, 0, Z1]])} />
				<polyline points={q([[-2.6, 3.2, Z0], [-2.6, 3.2, Z1]])} />
				<polyline points={q([[2.6, 3.2, Z0], [2.6, 3.2, Z1]])} />
			</g>
		</g>
	);
};

// Cœur de verre : coque claire, remplissage rose jusqu'au niveau `plein`, halo doux.
export const Coeur2D: React.FC<{x: number; y: number; s: number; plein: number}> = ({x, y, s, plein}) => {
	const id = useId().replace(/:/g, '');
	const d = 'M0,38 C-58,2 -64,-44 -30,-50 C-13,-53 -3,-43 0,-33 C3,-43 13,-53 30,-50 C64,-44 58,2 0,38 Z';
	const haut = 38 - 90 * plein;
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<defs>
				<clipPath id={`k${id}`}>
					<path d={d} />
				</clipPath>
				<filter id={`h${id}`} x="-1" y="-1" width="3" height="3">
					<feGaussianBlur stdDeviation="14" />
				</filter>
			</defs>
			<circle r={58 * (0.5 + plein * 0.6)} fill="#FF7FAA" opacity={0.55 * plein} filter={`url(#h${id})`} />
			<path d={d} fill="#FFE3EE" />
			<rect x={-70} y={haut} width={140} height={100} fill="#FF4F86" clipPath={`url(#k${id})`} />
			<path d="M -36 -30 Q -40 -42 -26 -44" stroke="#fff" strokeWidth={7} strokeLinecap="round" fill="none" opacity={0.8} />
			<path d={d} fill="none" stroke={ENCRE} strokeWidth={6} strokeLinejoin="round" />
		</g>
	);
};

type Place = {p: Perso2DProps; x: number; z: number; coeur?: number; miroir?: boolean};

const Scene2D: React.FC<{W: number; H: number; vertical: boolean}> = ({W, H, vertical}) => {
	const P = vertical ? projection(W, H, 900, 1.5, 0.42) : projection(W, H, 820, 1.45, 0.43);
	const places: Place[] = [
		{p: {...MAX, expression: 'surpris', regard: -1, brasG: [0.25, 0.1], brasD: [0.5, 2.1], inclin: -4}, x: vertical ? 0.35 : 0.95, z: vertical ? 1.85 : 3.3},
		{p: {...LENA, expression: 'timide', regard: 1, brasG: [0.3, -1.7], brasD: [0.3, -1.7], inclin: 6}, x: -1.4, z: 5.6, coeur: 1},
		{p: {...SAMI, expression: 'reveur', regard: -1, inclin: -5}, x: vertical ? -0.35 : 0.1, z: 8.5, coeur: 0.5, miroir: true},
		{p: {...CHLOE, expression: 'neutre'}, x: -1.3, z: 12},
		{p: {...CLARA, expression: 'joie', regard: 1}, x: vertical ? 1.2 : 1.9, z: 14, coeur: 0.3},
		{p: {...HUGO, expression: 'joie', regard: -1}, x: -0.4, z: 14.4, miroir: true},
	];
	const tries = [...places].sort((a, b) => b.z - a.z);
	return (
		<svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
			<Couloir2D P={P} />
			{tries.map((pl, i) => {
				const [sx, sy] = P(pl.x, 0, pl.z);
				const s = (900 / pl.z) / U_PAR_M * (vertical ? 1 : 820 / 900);
				const [hx, hy] = P(pl.x, 2.12, pl.z);
				return (
					<g key={i}>
						<Perso2D {...pl.p} x={sx} y={sy} s={s} miroir={pl.miroir} />
						{pl.coeur !== undefined ? <Coeur2D x={hx} y={hy} s={s * 1.35} plein={pl.coeur} /> : null}
					</g>
				);
			})}
		</svg>
	);
};

export const Plat: React.FC = () => {
	const {width, height} = useVideoConfig();
	const vertical = height > width;
	const u = vertical ? width / 1080 : height / 1080;
	return (
		<AbsoluteFill style={{background: C.mur}}>
			<Scene2D W={width} H={height} vertical={vertical} />
			<div
				style={{
					position: 'absolute',
					left: 48 * u,
					top: (vertical ? 170 : 44) * u,
					display: 'flex',
					alignItems: 'center',
					gap: 14 * u,
					padding: `${10 * u}px ${26 * u}px`,
					borderRadius: 999,
					background: '#FFFDF8',
					border: `${6 * u}px solid ${ENCRE}`,
					boxShadow: `${8 * u}px ${8 * u}px 0 ${ENCRE}`,
					fontFamily: POLICE,
					fontWeight: 800,
					fontSize: 58 * u,
					color: ENCRE,
				}}
			>
				<span style={{color: '#FF4F86', fontSize: 52 * u}}>♥</span>3
			</div>
			{vertical ? (
				<div
					style={{
						position: 'absolute',
						left: 60,
						right: 60,
						top: height * 0.73,
						textAlign: 'center',
						fontFamily: POLICE,
						fontWeight: 800,
						fontSize: 84,
						lineHeight: 1.1,
						color: '#fff',
						WebkitTextStroke: `12px ${ENCRE}`,
						paintOrder: 'stroke fill',
					}}
				>
					Trois personnes ont <span style={{color: '#FFC83D'}}>un crush</span> sur toi.
				</div>
			) : null}
			<div style={{position: 'absolute', right: 24 * u, bottom: 20 * u, fontFamily: POLICE, fontWeight: 700, fontSize: 26 * u, color: '#fff', background: 'rgba(43,29,58,0.7)', padding: `${6 * u}px ${14 * u}px`, borderRadius: 8 * u}}>
				Essai — cartoon 2D plat
			</div>
		</AbsoluteFill>
	);
};

const LIGNE: {nom: string; role: string; p: Perso2DProps}[] = [
	{nom: 'Chloé', role: 'figurante', p: {...CHLOE, expression: 'neutre', regard: 1}},
	{nom: 'Sami', role: 'le meilleur ami', p: {...SAMI, expression: 'joie', brasD: [0.6, 0.9]}},
	{nom: 'Léna', role: 'la table de la cantine', p: {...LENA, expression: 'timide', brasG: [0.3, -1.7], brasD: [0.3, -1.7]}},
	{nom: 'Max', role: 'toi', p: {...MAX, expression: 'joie', brasD: [2.5, 0.5], brasG: [0.3, 0.2]}},
	{nom: 'Clara', role: 'la discrète du bus', p: {...CLARA, expression: 'reveur', regard: -1}},
	{nom: 'Hugo', role: 'figurant', p: {...HUGO, expression: 'surpris', regard: -1}},
];

export const FichePlat: React.FC = () => {
	const {width, height} = useVideoConfig();
	const sol = height * 0.74;
	return (
		<AbsoluteFill style={{background: '#FFF6EA'}}>
			<svg width={width} height={height} style={{position: 'absolute', inset: 0}}>
				<rect x={0} y={sol} width={width} height={height - sol} fill="#FFE1CC" />
				<line x1={0} x2={width} y1={sol} y2={sol} stroke={ENCRE} strokeWidth={5} />
				{LIGNE.map((l, i) => (
					<Perso2D key={l.nom} {...l.p} x={width * (0.11 + i * 0.156)} y={sol + 40} s={0.9} />
				))}
			</svg>
			{LIGNE.map((l, i) => (
				<div key={l.nom} style={{position: 'absolute', left: width * (0.11 + i * 0.156) - 150, top: sol + 80, width: 300, textAlign: 'center', fontFamily: POLICE, color: ENCRE}}>
					<div style={{fontWeight: 800, fontSize: 44}}>{l.nom}</div>
					<div style={{fontWeight: 600, fontSize: 24, opacity: 0.7}}>{l.role}</div>
				</div>
			))}
			<div style={{position: 'absolute', top: 40, width: '100%', textAlign: 'center', fontFamily: POLICE, fontWeight: 800, fontSize: 56, color: ENCRE}}>
				La Théorie de Max — essai 2D plat
			</div>
		</AbsoluteFill>
	);
};
