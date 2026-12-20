// Miniature YouTube du pilote (1920×1080, à réduire en 1280×720) : Max au centre, plateau en main, yeux écarquillés ;
// trois élèves derrière lui avec des cœurs de tailles différentes, le minuscule cerclé de rouge ; « QUI ?! ».
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Coeur2D} from '../../plat/Plat';
import {brasPlateau, plateauDe} from './decors';
import {CLARA, LENA, MAX, YASMINE} from './persos';
import {ENCRE, P, POLICE, PersoA} from './kit';

export const Miniature: React.FC = () => (
	<AbsoluteFill style={{background: '#FFD3E2'}}>
		<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
			<defs>
				<radialGradient id="mini-fond" cx="50%" cy="40%" r="70%">
					<stop offset="0%" stopColor="#FFF4E0" />
					<stop offset="100%" stopColor="#FF9FC0" />
				</radialGradient>
			</defs>
			<rect width={1920} height={1080} fill="url(#mini-fond)" />
			{Array.from({length: 16}, (_, i) => {
				const a = (i / 16) * Math.PI * 2;
				return <path key={i} d={`M 960 520 L ${960 + Math.cos(a) * 1500} ${520 + Math.sin(a) * 1500} L ${960 + Math.cos(a + 0.13) * 1500} ${520 + Math.sin(a + 0.13) * 1500} Z`} fill="#fff" opacity={0.25} />;
			})}
			{/* les trois élèves derrière */}
			<PersoA {...LENA} expression="reveur" regard={1} x={330} y={1000} s={0.95} immobile />
			<PersoA {...YASMINE} expression="timide" regard={1} x={1590} y={1000} s={0.9} immobile />
			<PersoA {...CLARA} expression="neutre" regard={-1} x={1250} y={760} s={0.62} immobile />
			{/* cœurs : énorme, moyen, minuscule */}
			<circle cx={330} cy={250} r={190} fill={P.rose} opacity={0.25} />
			<Coeur2D x={330} y={260} s={2.6} plein={1} />
			<Coeur2D x={1590} y={290} s={1.6} plein={0.5} />
			<Coeur2D x={1250} y={250} s={0.55} plein={0.12} />
			<ellipse cx={1250} cy={245} rx={85} ry={72} fill="none" stroke="#E5202E" strokeWidth={12} transform="rotate(-12 1250 245)" />
			<path d="M 1480 90 Q 1420 110 1352 190 M 1352 190 L 1356 148 M 1352 190 L 1392 176" stroke="#E5202E" strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
			{/* Max au premier plan */}
			<PersoA {...MAX} expression="surpris" regard={0} brasG={brasPlateau} brasD={brasPlateau} x={960} y={1420} s={1.9} tenu={plateauDe()} immobile />
		</svg>
		<div
			style={{
				position: 'absolute',
				left: 40,
				bottom: 40,
				textAlign: 'left',
				fontFamily: POLICE,
				fontWeight: 800,
				fontSize: 230,
				lineHeight: 1,
				color: P.papier,
				WebkitTextStroke: `34px ${ENCRE}`,
				paintOrder: 'stroke fill',
				transform: 'rotate(-5deg)',
				transformOrigin: 'left bottom',
			}}
		>
			QUI <span style={{color: '#FFC83D'}}>?!</span>
		</div>
	</AbsoluteFill>
);
