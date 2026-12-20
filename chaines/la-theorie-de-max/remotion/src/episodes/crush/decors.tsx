// Décors partagés par plusieurs chapitres : cantine, plateau-repas, intérieur du bus.
// Chaque décor est un groupe SVG en coordonnées de scène 1920×1080 (à placer dans <Scene><Camera>…).
import React from 'react';
import {mains} from '../../plat/Perso2D';
import {CHLOE, CLARA, HUGO, LENA, SAMI, YASMINE} from './persos';
import {CoeurA, ENCRE, P, POLICE, PersoA, PersoAProps, alea, osc, useAbs} from './kit';

// ——— Plateau de cantine tenu à deux mains (coordonnées du personnage) ———
export const Plateau: React.FC<{g: readonly [number, number]; d: readonly [number, number]; plat?: 'puree' | 'saucisse'}> = ({g, d, plat = 'puree'}) => {
	const y = (g[1] + d[1]) / 2 - 6;
	const x0 = Math.min(g[0], d[0]) - 70;
	const x1 = Math.max(g[0], d[0]) + 70;
	const st = {stroke: ENCRE, strokeWidth: 6, strokeLinejoin: 'round' as const};
	return (
		<g>
			<path d={`M ${x0} ${y} L ${x1} ${y} L ${x1 - 18} ${y + 30} L ${x0 + 18} ${y + 30} Z`} fill="#FF8A5B" {...st} />
			<path d={`M ${x0 + 8} ${y} L ${x0 + 30} ${y - 46} L ${x1 - 30} ${y - 46} L ${x1 - 8} ${y} Z`} fill="#FFB08A" {...st} />
			<ellipse cx={x0 + 92} cy={y - 24} rx={56} ry={17} fill={P.papier} {...st} />
			<path d={`M ${x0 + 60} ${y - 26} Q ${x0 + 92} ${y - 66} ${x0 + 124} ${y - 26} Z`} fill="#FFE7A3" {...st} />
			{plat === 'saucisse' ? <rect x={x0 + 70} y={y - 52} width={60} height={18} rx={9} fill="#C2553A" {...st} strokeWidth={4} /> : null}
			<rect x={x1 - 96} y={y - 76} width={34} height={52} rx={5} fill="#CDEBFF" {...st} />
			<circle cx={x1 - 36} cy={y - 34} r={18} fill="#E5484D" {...st} />
			<path d={`M ${x1 - 36} ${y - 52} l 4 -12`} stroke={ENCRE} strokeWidth={5} strokeLinecap="round" />
		</g>
	);
};

/** Max qui tient son plateau : bras repliés vers l'intérieur, plateau devant lui. */
export const brasPlateau: [number, number] = [0.45, -1.25];
export const plateauDe = (plat?: 'puree' | 'saucisse') => {
	const m = mains(brasPlateau, brasPlateau);
	return <Plateau g={m.g} d={m.d} plat={plat} />;
};

// ——— Cantine ———
const Table: React.FC<{x0: number; x1: number; y: number; s: number}> = ({x0, x1, y, s}) => {
	const st = {stroke: ENCRE, strokeWidth: 4, strokeLinejoin: 'round' as const};
	return (
		<g>
			<rect x={x0} y={y} width={x1 - x0} height={22 * s} fill="#F7F1E6" {...st} />
			<rect x={x0 + 10 * s} y={y + 22 * s} width={x1 - x0 - 20 * s} height={150 * s} fill={P.turquoise} {...st} />
			<rect x={x0 + 10 * s} y={y + 22 * s} width={x1 - x0 - 20 * s} height={18 * s} fill="rgba(30,33,72,0.18)" />
			<rect x={x0 + 40 * s} y={y + 172 * s} width={x1 - x0 - 80 * s} height={30 * s} fill={P.bois} {...st} />
			<rect x={x0 + 60 * s} y={y + 202 * s} width={x1 - x0 - 120 * s} height={60 * s} fill={P.boisFonce} {...st} />
		</g>
	);
};

/** Assiettes posées sur une table. */
const Assiettes: React.FC<{xs: number[]; y: number; s: number}> = ({xs, y, s}) => (
	<g>
		{xs.map((x, i) => (
			<g key={i}>
				<ellipse cx={x} cy={y + 2} rx={52 * s} ry={14 * s} fill={P.papier} stroke={ENCRE} strokeWidth={4} />
				<ellipse cx={x} cy={y - 4 * s} rx={28 * s} ry={9 * s} fill="#FFE7A3" />
			</g>
		))}
	</g>
);

export type Ambiance = 'normal' | 'fixe' | 'assiette' | 'rire';
type Assis = {p: PersoAProps; x: number};

const Rangee: React.FC<{y: number; s: number; eleves: Assis[]; x0: number; x1: number; ambiance: Ambiance; cible: number}> = ({y, s, eleves, x0, x1, ambiance, cible}) => (
	<g>
		{eleves.map((e, i) => {
			const regard = ambiance === 'fixe' ? Math.sign(cible - e.x) : e.p.regard ?? 0;
			const expression = ambiance === 'fixe' ? 'surpris' : ambiance === 'assiette' ? 'reveur' : ambiance === 'rire' ? 'joie' : e.p.expression;
			const inclin = ambiance === 'rire' ? osc(0, 1, 1) + (i % 2 ? 6 : -6) : e.p.inclin;
			return <PersoA key={i} {...e.p} expression={expression} regard={regard} inclin={inclin} x={e.x} y={y + 250 * s} s={s} graine={i + y} />;
		})}
		<Table x0={x0} x1={x1} y={y} s={s} />
		<Assiettes xs={eleves.map((e) => e.x)} y={y + 4} s={s} />
	</g>
);

/**
 * Cantine vue de face : deux rangées de tables, Léna au premier rang avec une place libre à sa droite.
 * ambiance : 'fixe' = tout le monde regarde Max (yeux ronds) ; 'assiette' = chacun regarde son assiette ; 'rire' = fou rire.
 * coeurs : affiche le cœur plein de Léna et le cœur pâle de Clara (au fond).
 */
export const Cantine: React.FC<{
	ambiance?: Ambiance;
	coeurs?: boolean;
	menu?: string;
	coeurLena?: {plein: number; a?: number; eclat?: number};
	placeLibre?: boolean;
	enfants?: React.ReactNode; // dessinés au premier plan (Max, objets)
	cible?: number; // x vers lequel regardent les élèves en ambiance 'fixe'
}> = ({ambiance = 'normal', coeurs = true, menu = 'purée · poisson', coeurLena = {plein: 1}, placeLibre = true, enfants, cible = 1500}) => (
	<g>
		<rect x={-400} y={-400} width={2720} height={1880} fill={P.mur} />
		<rect x={-400} y={-400} width={2720} height={470} fill={P.murOmbre} />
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
				{menu}
			</text>
		</g>
		<rect x={-400} y={470} width={2720} height={1100} fill={P.sol} />
		<line x1={-400} x2={2320} y1={470} y2={470} stroke={ENCRE} strokeWidth={5} />
		<Rangee
			y={560}
			s={0.42}
			x0={120}
			x1={1060}
			ambiance={ambiance}
			cible={cible}
			eleves={[
				{p: {...HUGO, expression: 'joie', regard: 1}, x: 210},
				{p: {...CHLOE, expression: 'neutre', regard: 1}, x: 330},
				{p: {...CLARA, expression: 'neutre', regard: 1}, x: 720},
				{p: {...SAMI, expression: 'neutre', regard: 1}, x: 900},
			]}
		/>
		<Rangee
			y={700}
			s={0.62}
			x0={40}
			x1={1180}
			ambiance={ambiance}
			cible={cible}
			eleves={[
				{p: {...HUGO, coiffure: 'carre', cheveux: '#7A4A2A', haut: P.bleu, motif: 'uni', expression: 'neutre', regard: 1}, x: 140},
				{p: {...YASMINE, expression: 'joie', regard: 1}, x: 330},
				{p: {...LENA, expression: 'reveur', regard: 1, inclin: 6}, x: 560},
				...(placeLibre ? [] : []),
				{p: {...SAMI, coiffure: 'boucles', accessoires: [], haut: P.moutarde, motif: 'uni', peau: '#F6D2B5', expression: 'neutre', regard: -1}, x: 1010},
			]}
		/>
		{coeurs ? (
			<g>
				<CoeurA x={720} y={560 - 470 * 0.42} s={0.42 * 1.5} plein={0.12} pulse={0.3} />
				<CoeurA x={560} y={700 - 470 * 0.62} s={0.62 * 1.5} plein={coeurLena.plein} a={coeurLena.a} eclat={coeurLena.eclat} />
				<CoeurA x={330} y={700 - 470 * 0.62} s={0.62 * 1.2} plein={0.5} />
			</g>
		) : null}
		{placeLibre ? <ellipse cx={785} cy={700} rx={95} ry={14} fill={P.rose} opacity={0.25} /> : null}
		{enfants}
	</g>
);

// ——— Intérieur du bus (vue dans l'allée, vers l'arrière) ———
// Les sièges sont rangés de part et d'autre de l'allée, en perspective. Les passagers regardent la caméra.
export type Passager = {p: PersoAProps; cote: -1 | 1; rang: number; coeur?: number; secoue?: number[]};
const Fp = 900;
const projBus = (x: number, y: number, z: number): [number, number] => [960 + (x * Fp) / z, 1080 * 0.40 - ((y - 1.35) * Fp) / z];

/** dehors : couleurs du paysage qui défile dans les vitres ('ville' le matin, 'montagne' pour le car). */
export const BusInterieur: React.FC<{passagers: Passager[]; dehors?: 'ville' | 'montagne' | 'nuit'; enfants?: React.ReactNode}> = ({passagers, dehors = 'ville', enfants}) => {
	const t = useAbs();
	const Z0 = 1.2;
	const Z1 = 14;
	const q = (pts: [number, number, number][]) => pts.map(([x, y, z]) => projBus(x, y, z).map((v) => v.toFixed(1)).join(',')).join(' ');
	const st = {stroke: ENCRE, strokeWidth: 4, strokeLinejoin: 'round' as const};
	const ciel = dehors === 'montagne' ? '#BFE3FF' : dehors === 'nuit' ? '#2A2A6E' : '#FFD9B0';
	const defile = (t * 2.2) % 3;
	const rangs = Array.from({length: 9}, (_, i) => 1.9 + i * 1.3);
	const siege = (cote: number, z: number, i: number) => {
		const x0 = cote < 0 ? -1.15 : 0.35;
		const x1 = cote < 0 ? -0.35 : 1.15;
		const c = i % 2 ? '#3A7FD8' : '#2F6FC4';
		return (
			<g key={`${cote}-${z}`}>
				{/* dossier vu de face */}
				<polygon points={q([[x0, 0.45, z], [x1, 0.45, z], [x1, 1.25, z], [x0, 1.25, z]])} fill={c} {...st} />
				<polygon points={q([[x0 + 0.06, 1.05, z], [x1 - 0.06, 1.05, z], [x1 - 0.06, 1.2, z], [x0 + 0.06, 1.2, z]])} fill="#9AD4FF" opacity={0.6} />
			</g>
		);
	};
	// passagers indexés par rang (dessinés entre le dossier de leur siège et celui du rang devant)
	const parRang = new Map<number, Passager[]>();
	for (const pa of passagers) parRang.set(pa.rang, [...(parRang.get(pa.rang) ?? []), pa]);
	const elems: React.ReactNode[] = [];
	for (let i = rangs.length - 1; i >= 0; i--) {
		const z = rangs[i];
		elems.push(<g key={`s${i}`}>{[-1, 1].map((c) => siege(c, z + 0.45, i))}</g>);
		for (const pa of parRang.get(i) ?? []) {
			const xc = pa.cote < 0 ? -0.75 : 0.75;
			const [sx, sy] = projBus(xc, 0.15, z);
			const s = Fp / z / 354 * 0.95;
			const choc = (pa.secoue ?? []).some((a) => t >= a && t < a + 0.25) ? osc(t, 9, 8 * s) : 0;
			elems.push(
				<g key={`p${i}${pa.cote}`}>
					<PersoA {...pa.p} x={sx} y={sy + choc} s={s} graine={i * 3 + pa.cote} />
					{pa.coeur !== undefined ? <CoeurA x={sx} y={sy - 712 * s} s={s * 1.2} plein={pa.coeur} pulse={pa.coeur < 0.2 ? 0.2 : 1} /> : null}
				</g>,
			);
		}
		// dossier du rang devant (cache le bas des passagers)
		elems.push(
			<g key={`d${i}`}>
				{[-1, 1].map((c) => {
					const x0 = c < 0 ? -1.15 : 0.35;
					const x1 = c < 0 ? -0.35 : 1.15;
					const zz = z - 0.5;
					const choc = passagers.some((pa) => pa.rang === i + 1 && pa.cote === c && (pa.secoue ?? []).some((a) => t >= a && t < a + 0.25)) ? osc(t, 9, 0.02) : 0;
					return <polygon key={c} points={q([[x0, 0, zz], [x1, 0, zz], [x1, 0.62 + choc, zz], [x0, 0.62 + choc, zz]])} fill={i % 2 ? '#2F6FC4' : '#3A7FD8'} {...st} />;
				})}
			</g>,
		);
	}
	return (
		<g>
			<rect x={-400} y={-400} width={2720} height={1880} fill="#E9E4F5" />
			{/* plafond, sol, parois */}
			<polygon points={q([[-1.4, 2.4, Z0], [1.4, 2.4, Z0], [1.4, 2.4, Z1], [-1.4, 2.4, Z1]])} fill="#F6F2FF" />
			<polygon points={q([[-1.4, 0, Z0], [1.4, 0, Z0], [1.4, 0, Z1], [-1.4, 0, Z1]])} fill="#8C86A8" />
			<polygon points={q([[-0.3, 0, Z0], [0.3, 0, Z0], [0.3, 0, Z1], [-0.3, 0, Z1]])} fill="#A39DBF" />
			{[-1, 1].map((c) => (
				<g key={c}>
					<polygon points={q([[c * 1.4, 0, Z0], [c * 1.4, 0, Z1], [c * 1.4, 2.4, Z1], [c * 1.4, 2.4, Z0]])} fill="#DCD5EE" />
					<polygon points={q([[c * 1.4, 1.15, Z0], [c * 1.4, 1.15, Z1], [c * 1.4, 2.1, Z1], [c * 1.4, 2.1, Z0]])} fill={ciel} {...st} />
					{/* paysage qui défile : silhouettes */}
					{Array.from({length: 6}, (_, k) => {
						const z = Z0 + ((k * 2.4 + (c > 0 ? 1 : 0) - defile * 0.8 + 30) % 14);
						const h = dehors === 'montagne' ? 0.55 : 0.35 + alea(k + c) * 0.3;
						const col = dehors === 'montagne' ? '#F4F0FF' : dehors === 'nuit' ? '#4A4A8E' : '#F2B37A';
						return z > Z0 + 0.2 && z < Z1 - 0.8 ? (
							<polygon key={k} points={q([[c * 1.4, 1.15, z], [c * 1.4, 1.15, z + 0.9], [c * 1.4, 1.15 + h, z + 0.6], [c * 1.4, 1.15 + h, z + 0.2]])} fill={col} />
						) : null;
					})}
					{Array.from({length: 7}, (_, k) => (
						<polyline key={`m${k}`} points={q([[c * 1.4, 1.15, 2 + k * 1.9], [c * 1.4, 2.1, 2 + k * 1.9]])} stroke={ENCRE} strokeWidth={4} />
					))}
				</g>
			))}
			{/* barres de maintien */}
			{[3, 6.5, 10].map((z) => (
				<polyline key={z} points={q([[-0.32, 2.4, z], [-0.32, 1.3, z]])} stroke="#FFD34D" strokeWidth={8} />
			))}
			<polygon points={q([[-1.4, 0, Z1], [1.4, 0, Z1], [1.4, 2.4, Z1], [-1.4, 2.4, Z1]])} fill="#DCD5EE" {...st} />
			<polygon points={q([[-1.1, 1.15, Z1], [1.1, 1.15, Z1], [1.1, 2.1, Z1], [-1.1, 2.1, Z1]])} fill={ciel} {...st} />
			{elems}
			{enfants}
		</g>
	);
};

/** Point des pieds d'un passager du bus (pour poser une bulle, un effet). */
export const placeBus = (cote: -1 | 1, rang: number) => {
	const z = 1.9 + rang * 1.3;
	const [x, y] = projBus(cote < 0 ? -0.75 : 0.75, 0.15, z);
	return {x, y, s: (Fp / z / 354) * 0.95};
};
