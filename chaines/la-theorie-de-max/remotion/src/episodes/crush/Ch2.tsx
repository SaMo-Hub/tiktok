// Chapitre 2 — Le compteur (1:38 → 3:12). Temps absolus calés sur mots.json (¶6 à ¶9).
import React from 'react';
import {mains} from '../../plat/Perso2D';
import {brasPlateau, plateauDe} from './decors';
import {CLARA, FIGURANTS, MAX} from './persos';
import {
	Bulle,
	Amorce,
	Cadrages,
	CoeurA,
	ENCRE,
	Etincelle,
	Etiquette,
	Gras,
	GrosPlan,
	Medaillon,
	P,
	POLICE,
	PersoA,
	PersoAProps,
	Pilule,
	Reel,
	Scene,
	Sueur,
	Toile,
	Traits,
	alea,
	clamp01,
	easeOut,
	entre,
	kf,
	osc,
	pop,
	useAbs,
	useCadre,
	vis,
} from './kit';
import type {Plan} from './plan';

const F = FIGURANTS;

// ——— Petits éléments locaux ———

type Coupe = [number, number, number, number];

/** Coupes nettes pour un plan « plein » (HTML) : même sémantique que Cadrages, cadre borné à l'image. Horizontal seul. */
const Recadre: React.FC<{coupes: Coupe[]; children: React.ReactNode}> = ({coupes, children}) => {
	const t = useAbs();
	const {vertical} = useCadre();
	if (vertical) return <>{children}</>;
	let i = 0;
	while (i + 1 < coupes.length && coupes[i + 1][0] <= t) i++;
	const [t0, x0, y0, z0] = coupes[i];
	const x = Math.max(960 / z0, Math.min(1920 - 960 / z0, x0));
	const y = Math.max(540 / z0, Math.min(1080 - 540 / z0, y0));
	const d = t - t0;
	const z = z0 * (1 + 0.05 * (1 - entre(d, 0, 0.25, easeOut)) + 0.02 * clamp01(d / 3));
	return (
		<div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(960px, 540px) scale(${z}) translate(${-x}px, ${-y}px)`}}>
			{children}
		</div>
	);
};

/** Calque d'étiquettes en coordonnées d'écran (1920×1080), posé au-dessus d'un plan. */
const Calque: React.FC<{children: React.ReactNode}> = ({children}) => (
	<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none'}}>
		{children}
	</svg>
);

/** Plan composé : un plan existant + ses étiquettes d'écran. */
const avec = (C: React.FC, calque: React.ReactNode): React.FC => {
	const R: React.FC = () => (
		<>
			<C />
			<Calque>{calque}</Calque>
		</>
	);
	return R;
};

/** Flèche verticale (haut = verte, bas = rouge). */
const Fleche: React.FC<{x: number; y: number; haut: boolean; s?: number; a?: number; b?: number}> = ({x, y, haut, s = 1, a = -1e9, b}) => {
	const t = useAbs();
	const v = vis(t, a, b);
	if (v <= 0.001) return null;
	const dy = osc(t, 1.6, 14, haut ? 0 : 0.5);
	return (
		<g transform={`translate(${x} ${y + dy}) scale(${s * v * (haut ? 1 : -1)})`}>
			<path d="M 0 -90 L 70 -10 L 28 -10 L 28 80 L -28 80 L -28 -10 L -70 -10 Z" fill={haut ? '#2FB36A' : '#E5484D'} stroke={ENCRE} strokeWidth={8} strokeLinejoin="round" />
		</g>
	);
};

/** Table vue de face (bureau de classe, table du CDI). */
const Table: React.FC<{x0: number; x1: number; y: number; s: number; c?: string}> = ({x0, x1, y, s, c = P.bois}) => {
	const st = {stroke: ENCRE, strokeWidth: 4, strokeLinejoin: 'round' as const};
	return (
		<g>
			<rect x={x0} y={y} width={x1 - x0} height={22 * s} fill="#F7F1E6" {...st} />
			<rect x={x0 + 10 * s} y={y + 22 * s} width={x1 - x0 - 20 * s} height={250 * s} fill={c} {...st} />
			<rect x={x0 + 10 * s} y={y + 22 * s} width={x1 - x0 - 20 * s} height={18 * s} fill="rgba(30,33,72,0.18)" />
		</g>
	);
};

type Assis = {p: PersoAProps; x: number; coeur?: {plein: number; a: number}};
/** Rangée d'élèves assis derrière une table (on les dessine debout, la table cache le bas). */
const Rangee: React.FC<{y: number; s: number; x0: number; x1: number; eleves: Assis[]; c?: string}> = ({y, s, x0, x1, eleves, c}) => (
	<g>
		{eleves.map((e, i) => (
			<PersoA key={i} graine={i * 5 + Math.round(y)} {...e.p} x={e.x} y={y + 250 * s} s={s} />
		))}
		<Table x0={x0} x1={x1} y={y} s={s} c={c} />
		{eleves.map((e, i) => (e.coeur ? <CoeurA key={`c${i}`} x={e.x} y={y - 470 * s} s={s * 1.3} plein={e.coeur.plein} a={e.coeur.a} /> : null))}
	</g>
);

/** Objet tenu à deux mains devant le buste (calepin, livre), en coordonnées du personnage. */
const Tenu: React.FC<{type: 'calepin' | 'livre'}> = ({type}) => {
	const m = mains(brasPlateau, brasPlateau);
	const cx = (m.g[0] + m.d[0]) / 2;
	const cy = (m.g[1] + m.d[1]) / 2 - 40;
	const st = {stroke: ENCRE, strokeWidth: 6, strokeLinejoin: 'round' as const};
	if (type === 'livre')
		return (
			<g>
				<rect x={cx - 90} y={cy - 70} width={180} height={120} rx={8} fill={P.rose} {...st} />
				<line x1={cx} x2={cx} y1={cy - 70} y2={cy + 50} stroke={ENCRE} strokeWidth={5} />
			</g>
		);
	return (
		<g>
			<rect x={cx - 70} y={cy - 100} width={140} height={170} rx={10} fill="#D99B5B" {...st} />
			<rect x={cx - 56} y={cy - 80} width={112} height={138} fill={P.papier} stroke={ENCRE} strokeWidth={4} />
			{[0, 1, 2, 3].map((k) => (
				<line key={k} x1={cx - 42} x2={cx + 30 - (k % 2) * 20} y1={cy - 55 + k * 28} y2={cy - 55 + k * 28} stroke={P.encreDouce} strokeWidth={5} strokeLinecap="round" />
			))}
			<rect x={cx - 30} y={cy - 112} width={60} height={22} rx={6} fill="#C9CFE0" {...st} strokeWidth={4} />
		</g>
	);
};

/** Fenêtres de bus qui défilent (paysage du matin). Bande de y0 à y1. */
const Fenetres: React.FC<{y0: number; y1: number; vitesse?: number}> = ({y0, y1, vitesse = 320}) => {
	const t = useAbs();
	const h = y1 - y0;
	return (
		<g>
			<rect x={-400} y={y0} width={2720} height={h} fill="#FFD9B0" />
			{Array.from({length: 11}, (_, k) => {
				const x = ((k * 290 + t * vitesse) % 3190) - 500;
				const hh = h * (0.35 + alea(k) * 0.35);
				const c = ['#F2B37A', '#E9A06A', '#F7C897', '#9CCB8E'][k % 4];
				return k % 4 === 3 ? (
					<g key={k}>
						<rect x={x + 60} y={y1 - hh * 0.5} width={16} height={hh * 0.5} fill="#8A5A2B" />
						<circle cx={x + 68} cy={y1 - hh * 0.55} r={hh * 0.32} fill={c} />
					</g>
				) : (
					<g key={k}>
						<rect x={x} y={y1 - hh} width={200} height={hh} fill={c} />
						<path d={`M ${x - 12} ${y1 - hh} L ${x + 100} ${y1 - hh - 60} L ${x + 212} ${y1 - hh} Z`} fill="#D9725B" />
						<rect x={x + 40} y={y1 - hh + 30} width={40} height={40} fill="#FFF4E0" />
						<rect x={x + 120} y={y1 - hh + 30} width={40} height={40} fill="#FFF4E0" />
					</g>
				);
			})}
			{Array.from({length: 8}, (_, j) => (
				<rect key={j} x={-260 + j * 380} y={y0} width={26} height={h} fill="#DCD5EE" stroke={ENCRE} strokeWidth={4} />
			))}
			<rect x={-400} y={y0} width={2720} height={h} fill="none" stroke={ENCRE} strokeWidth={6} />
		</g>
	);
};

// ——— 1. « Très vite, tu comprends que le compteur bouge. » ———
const CompteurBouge: React.FC = () => {
	const t = useAbs();
	return (
		<Scene fond="#FFE3EE">
			<Cadrages coupes={[[98.2, 960, 540, 1.0], [99.1, 960, 440, 1.45], [100.1, 960, 560, 2.0]]}>
				{Array.from({length: 14}, (_, i) => {
					const a = (i / 14) * Math.PI * 2 + t * 0.1;
					return <path key={i} d={`M 960 560 L ${960 + Math.cos(a) * 1600} ${560 + Math.sin(a) * 1600} L ${960 + Math.cos(a + 0.13) * 1600} ${560 + Math.sin(a + 0.13) * 1600} Z`} fill="#fff" opacity={0.25} />;
				})}
				<PersoA {...MAX} expression={t < 99.8 ? 'surpris' : 'joie'} regard={-1} inclin={-6} x={960} y={1438} s={1.9} graine={21} />
				<Fleche x={680} y={300} haut a={99.0} />
				<Fleche x={1240} y={300} haut={false} a={99.4} />
			</Cadrages>
		</Scene>
	);
};

// ——— 2. L'exposé sur Charlemagne ———
const Classe: React.FC = () => {
	const t = useAbs();
	const {vertical} = useCadre();
	const rire = t >= 108.6;
	const bafouille = t >= 104.0 && t < 107.1;
	const craie = '#F4F1E8';
	const barbe = entre(t, 107.4, 108.4, easeOut);
	const eleve = (p: PersoAProps, i: number): PersoAProps => ({
		...p,
		expression: rire ? 'joie' : bafouille ? 'timide' : 'neutre',
		regard: -1,
		inclin: rire ? osc(t, 2.5, 7, i * 0.3) : 0,
	});
	const brasG: [number, number] = bafouille ? [0.35, -1.5] : t >= 107.1 && t < 108.6 ? [2.2, 0.3] : t < 104 ? [2.0, 0.5] : [0.3, 0.15];
	const brasD: [number, number] = bafouille ? [0.35, -1.5] : rire ? [2.4, 0.5] : [0.3, 0.15];
	return (
		<Scene fond="#E3F0DC">
			<Cadrages coupes={[[100.9, 960, 540, 1.0], [102.2, 590, 290, 1.75], [104.0, 1100, 430, 1.6], [107.1, 900, 430, 1.2], [108.4, 820, 320, 2.3], [109.0, 1500, 640, 1.35]]}>
				{/* mur, sol */}
				<rect x={-400} y={-400} width={2720} height={1000} fill="#E3F0DC" />
				<rect x={-400} y={600} width={2720} height={900} fill="#E7CFA6" />
				<line x1={-400} x2={2320} y1={600} y2={600} stroke={ENCRE} strokeWidth={5} />
				{/* tableau noir */}
				<rect x={164} y={94} width={852} height={392} rx={10} fill="#B5763C" stroke={ENCRE} strokeWidth={6} />
				<rect x={180} y={110} width={820} height={360} fill="#2F5D50" stroke={ENCRE} strokeWidth={4} />
				<text x={430} y={190} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={50} fill={craie}>
					CHARLEMAGNE
				</text>
				<text x={430} y={258} textAnchor="middle" fontFamily={POLICE} fontWeight={700} fontSize={40} fill={craie} opacity={0.85}>
					768 – 814
				</text>
				<text x={250} y={330} fontFamily={POLICE} fontWeight={600} fontSize={30} fill={craie} opacity={0.75}>
					• empereur en 800
				</text>
				<text x={250} y={380} fontFamily={POLICE} fontWeight={600} fontSize={30} fill={craie} opacity={0.75}>
					• « à la barbe fleurie »
				</text>
				{/* portrait à la craie */}
				<g fill="none" stroke={craie} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
					<circle cx={820} cy={300} r={68} />
					<path d="M 760 236 L 772 196 L 796 224 L 820 186 L 844 224 L 868 196 L 880 236" />
					<circle cx={798} cy={292} r={5} fill={craie} />
					<circle cx={842} cy={292} r={5} fill={craie} />
					<path d="M 802 322 Q 820 332 838 322" />
					<path
						d="M 756 320 Q 740 380 770 420 Q 790 450 820 446 Q 850 450 870 420 Q 900 380 884 320"
						strokeDasharray={420}
						strokeDashoffset={420 * (1 - barbe)}
						strokeWidth={8}
					/>
				</g>
				{[
					[775, 390, '#FF8FB1'],
					[820, 425, '#FFC83D'],
					[865, 388, '#9AD4FF'],
					[800, 360, '#FFC83D'],
					[845, 352, '#FF8FB1'],
				].map(([x, y, c], i) => (
					<circle key={i} cx={x as number} cy={y as number} r={11 * pop(t, 108.3 + i * 0.08, 0.25)} fill={c as string} stroke={craie} strokeWidth={3} />
				))}
				{/* élèves, tournés vers le tableau */}
				<Rangee
					y={700}
					s={0.5}
					x0={1220}
					x1={1860}
					eleves={[
						{p: eleve(F[0], 0), x: 1340},
						{p: eleve(F[4], 1), x: 1540},
						{p: eleve(F[2], 2), x: 1740},
					]}
				/>
				<Rangee
					y={850}
					s={0.66}
					x0={1160}
					x1={1900}
					eleves={[
						{p: eleve(F[1], 3), x: 1260},
						{p: eleve(F[6], 4), x: 1480},
						{p: eleve(F[7], 5), x: 1720},
					]}
				/>
				{/* Max au tableau */}
				<PersoA
					{...MAX}
					expression={bafouille ? 'timide' : t >= 107.1 ? 'joie' : 'neutre'}
					regard={t >= 107.1 && t < 108.6 ? -1 : 1}
					brasG={brasG}
					brasD={brasD}
					x={1060 + (bafouille ? osc(t, 6, 3) : 0)}
					y={1000}
					s={1.05}
					graine={22}
					parle={[
						[101.0, 103.6],
						[104.4, 105.6],
						[107.2, 108.4],
					]}
				/>
				<Sueur x={1170} y={360} s={1.0} a={104.3} b={107.0} />
				<Bulle x={vertical ? 1100 : 1250} y={230} texte="Charle… Charlema… gne ?" n={vertical ? 12 : 20} a={104.1} b={106.7} qx={1110} qy={330} />
				<Bulle x={vertical ? 900 : 1350} y={vertical ? 170 : 200} texte="Sa barbe fleurie… il l'arrosait ?" n={vertical ? 14 : 18} a={107.2} b={110.1} qx={1100} qy={330} />
				<Gras x={1500} y={480} texte="HA HA HA !" a={108.6} taille={74} rot={-6} c={P.moutarde} />
				{rire ? <Traits x={1500} y={640} r={240} n={8} /> : null}
			</Cadrages>
		</Scene>
	);
};

// ——— 3. Le CDI : changer de place tous les jours ———
const JOURS: {a: number; jour: string; x: number}[] = [
	{a: 113.1, jour: 'LUNDI', x: 410},
	{a: 114.1, jour: 'MARDI', x: 960},
	{a: 115.1, jour: 'MERCREDI', x: 1540},
	{a: 116.1, jour: 'JEUDI', x: 960},
];

const CDI: React.FC<{mode: 'jours' | 'neuf'}> = ({mode}) => {
	const t = useAbs();
	const jourCourant = mode === 'jours' ? [...JOURS].reverse().find((j) => t >= j.a) : null;
	const debout = mode === 'jours' && (!jourCourant || jourCourant.jour === 'JEUDI');
	const assisX = mode === 'neuf' ? 960 : jourCourant && jourCourant.jour !== 'JEUDI' ? jourCourant.x : null;
	const marche = mode === 'neuf' ? 133.2 : 117.2;
	const st = {stroke: ENCRE, strokeWidth: 4};
	const regardVers = (x: number) => {
		const cible = assisX ?? 960;
		return Math.abs(cible - x) < 20 ? 0 : Math.sign(cible - x);
	};
	const eleve = (p: PersoAProps, x: number, coeur?: number): Assis => ({
		p: {...p, expression: t >= marche && coeur !== undefined ? 'reveur' : 'neutre', regard: regardVers(x)},
		x,
		coeur: coeur !== undefined ? {plein: coeur, a: marche + 0.1 + alea(x) * 0.6} : undefined,
	});
	const maxAssis = (x: number): Assis => ({p: {...MAX, expression: t >= marche ? 'joie' : 'neutre', regard: 0}, x});
	const tables: {x0: number; x1: number; eleves: Assis[]}[] = [
		{x0: 120, x1: 680, eleves: [eleve(F[1], 230), ...(assisX === 410 ? [maxAssis(410)] : []), eleve(F[2], 570, 0.35)]},
		{x0: 740, x1: 1180, eleves: [eleve(F[3], 820, 0.6), ...(assisX === 960 ? [maxAssis(960)] : []), eleve(F[6], 1100, mode === 'neuf' ? 0.8 : undefined)]},
		{x0: 1260, x1: 1820, eleves: [eleve(F[5], 1370, 0.45), ...(assisX === 1540 ? [maxAssis(1540)] : []), eleve(F[7], 1710)]},
	];
	return (
		<g>
			<rect x={-400} y={-400} width={2720} height={920} fill="#E2EEFF" />
			<rect x={-400} y={520} width={2720} height={1000} fill="#F2D9B8" />
			<line x1={-400} x2={2320} y1={520} y2={520} stroke={ENCRE} strokeWidth={5} />
			{/* étagères de livres */}
			{[
				[60, 600],
				[1320, 1860],
			].map(([x0, x1], k) => (
				<g key={k}>
					<rect x={x0} y={110} width={x1 - x0} height={410} fill="#B5763C" stroke={ENCRE} strokeWidth={6} />
					{[0, 1, 2].map((r) => (
						<g key={r}>
							<rect x={x0 + 14} y={124 + r * 132} width={x1 - x0 - 28} height={118} fill="#8A5A2B" />
							{Array.from({length: Math.floor((x1 - x0 - 40) / 34)}, (_, b) => {
								const h = 80 + alea(b + r * 17 + k * 50) * 30;
								const c = ['#E5484D', '#3A7FD8', '#FFC83D', '#2FB3A6', '#B79CF0', '#FF8FB1'][Math.floor(alea(b * 3 + r + k) * 6)];
								return <rect key={b} x={x0 + 20 + b * 34} y={124 + r * 132 + 118 - h} width={30} height={h} fill={c} {...st} strokeWidth={3} />;
							})}
						</g>
					))}
				</g>
			))}
			<rect x={700} y={130} width={520} height={260} rx={10} fill={P.ciel} stroke={ENCRE} strokeWidth={6} />
			<line x1={960} x2={960} y1={130} y2={390} stroke={ENCRE} strokeWidth={6} />
			<g transform="translate(960 450)">
				<rect x={-110} y={-36} width={220} height={72} rx={36} fill={P.turquoise} stroke={ENCRE} strokeWidth={6} />
				<text y={18} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={46} fill={P.papier}>
					CDI
				</text>
			</g>
			{tables.map((tb, i) => (
				<Rangee key={i} y={760} s={0.62} x0={tb.x0} x1={tb.x1} eleves={tb.eleves} c="#D99B5B" />
			))}
			{debout ? (
				<PersoA
					{...MAX}
					expression={t >= marche ? 'joie' : 'neutre'}
					regard={0}
					brasG={brasPlateau}
					brasD={brasPlateau}
					x={960}
					y={1130}
					s={0.95}
					graine={23}
					tenu={<Tenu type={jourCourant ? 'livre' : 'calepin'} />}
				/>
			) : null}
			{mode === 'jours' && !jourCourant ? <Pilule x={960} y={250} texte="TEST N° 1 : ÊTRE VU" a={111.6} taille={44} fond={P.bleu} /> : null}
			{JOURS.map((j, i) =>
				mode === 'jours' && jourCourant === j ? <Pilule key={i} x={j.x} y={240} texte={j.jour} a={j.a} taille={50} fond={P.moutarde} c={ENCRE} rot={-4} /> : null,
			)}
			{mode === 'jours' ? <Gras x={960} y={110} texte="ÇA MARCHE !" a={117.3} taille={72} c={P.rose} /> : null}
		</g>
	);
};

const CdiJours: React.FC = () => (
	<Scene fond="#E2EEFF">
		<Cadrages coupes={[[111.2, 960, 560, 1.0], [113.1, 410, 520, 1.55], [114.1, 960, 520, 1.55], [115.1, 1540, 520, 1.55], [116.1, 960, 640, 1.2]]}>
			<CDI mode="jours" />
		</Cadrages>
	</Scene>
);

// ——— 4. L'expérience de l'amphi (Moreland et Beach, 1992) ———
const FILLES = [F[0], F[2], F[6], F[5]];
const VENUES = [
	{n: '0', a: 124.7, pct: 0.3},
	{n: '5', a: 125.2, pct: 0.45},
	{n: '10', a: 125.7, pct: 0.6},
	{n: '15', a: 126.0, pct: 0.8},
];

const Amphi: React.FC = () => {
	const t = useAbs();
	const {W, vertical} = useCadre();
	const cx = vertical ? W / 2 : 490;
	const y0 = vertical ? 260 : 300;
	const pas = vertical ? 58 : 82;
	const w0 = vertical ? 450 : 440;
	const dw = vertical ? 38 : 50;
	const rangs = 7;
	const courbe = (u: number, i: number) => {
		const w = w0 - i * dw;
		const y = y0 + i * pas;
		const x = cx - w + 2 * w * u;
		const yy = y + 4 * (vertical ? 50 : 70) * u * (1 - u) * 0.5 * 2;
		return [x, yy] as const;
	};
	// cartes photo
	const cw = vertical ? 235 : 200;
	const ch = vertical ? 340 : 560;
	const cy = vertical ? 690 : 230;
	const cx0 = vertical ? 30 : 1010;
	const gap = vertical ? 15 : 20;
	const photos = t >= 127.7;
	return (
		<Toile fond={P.creme}>
			<Reel x={vertical ? 30 : 60} y={vertical ? 20 : 40} source="Moreland et Beach, 1992" a={118.8} taille={vertical ? 32 : 40} />
			<Pilule x={vertical ? W / 2 : 1440} y={vertical ? 120 : 150} texte="Venir souvent = plaire" a={119.6} taille={vertical ? 42 : 52} fond={P.bleu} />
			{/* gradins */}
			<g opacity={vertical ? 1 : 1}>
				{Array.from({length: rangs}, (_, i) => {
					const [xa, ya] = courbe(0, i);
					const [xm, ym] = courbe(0.5, i);
					const [xb, yb] = courbe(1, i);
					const qy = 2 * ym - (ya + yb) / 2;
					const d = `M ${xa} ${ya} Q ${xm} ${qy} ${xb} ${yb}`;
					const nTetes = 9 - i;
					return (
						<g key={i}>
							<path d={d} stroke={ENCRE} strokeWidth={vertical ? 34 : 46} fill="none" strokeLinecap="round" />
							<path d={d} stroke={P.bois} strokeWidth={vertical ? 24 : 34} fill="none" strokeLinecap="round" />
							{i > 0
								? Array.from({length: nTetes}, (_, k) => {
										const u = (k + 0.5) / nTetes;
										const [hx, hy] = courbe(u, i);
										return <circle key={k} cx={hx} cy={hy - (vertical ? 20 : 26)} r={vertical ? 12 : 15} fill="#B9B2D6" stroke={ENCRE} strokeWidth={3} />;
									})
								: null}
						</g>
					);
				})}
				{/* les 4 étudiantes, au dernier rang */}
				{[0.14, 0.38, 0.62, 0.86].map((u, k) => {
					const [hx, hy] = courbe(u, 0);
					const v = pop(t, 121.6 + k * 0.15, 0.3);
					return (
						<g key={k}>
							<circle cx={hx} cy={hy - (vertical ? 24 : 30)} r={(vertical ? 18 : 22) * Math.max(0.6, v)} fill={v > 0 ? P.rose : '#B9B2D6'} stroke={ENCRE} strokeWidth={4} />
							<Pilule x={hx} y={hy - (vertical ? 80 : 96)} texte={`${VENUES[k].n}×`} a={VENUES[k].a} taille={vertical ? 32 : 40} fond={P.moutarde} c={ENCRE} />
						</g>
					);
				})}
				{/* l'estrade */}
				<rect x={cx - 120} y={y0 + rangs * pas + (vertical ? 10 : 20)} width={240} height={vertical ? 50 : 60} rx={10} fill={P.turquoise} stroke={ENCRE} strokeWidth={5} />
				<text x={cx} y={y0 + rangs * pas + (vertical ? 45 : 60)} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={vertical ? 28 : 32} fill={P.papier}>
					le prof
				</text>
				<Gras x={cx} y={y0 + rangs * pas + (vertical ? 120 : 150)} texte="fois dans le semestre" a={126.3} taille={vertical ? 44 : 58} c={P.moutarde} />
			</g>
			{/* photos : plus elle est venue, plus on la trouve attirante */}
			{photos
				? VENUES.map((vn, i) => {
						const x = cx0 + i * (cw + gap);
						const v = pop(t, 127.8 + i * 0.12, 0.3);
						const hb = (vertical ? 100 : 200) * vn.pct * entre(t, 129.4 + i * 0.35, 130.2 + i * 0.35, easeOut);
						const bas = cy + ch - 30;
						return (
							<g key={i} transform={`translate(${x + cw / 2} ${cy + ch / 2}) scale(${v}) translate(${-cw / 2} ${-ch / 2})`}>
								<rect x={8} y={8} width={cw} height={ch} rx={22} fill={ENCRE} />
								<rect width={cw} height={ch} rx={22} fill={P.papier} stroke={ENCRE} strokeWidth={6} />
								<Medaillon x={cw / 2} y={vertical ? 80 : 110} r={vertical ? 62 : 72} p={{...FILLES[i], expression: 'neutre'}} fond={P.roseClair} />
								<text x={cw / 2} y={vertical ? 185 : 235} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={vertical ? 34 : 38} fill={ENCRE}>
									{vn.n} fois
								</text>
								<rect x={cw / 2 - 32} y={bas - cy - (vertical ? 100 : 200)} width={64} height={vertical ? 100 : 200} rx={14} fill="#F1E6F7" stroke={ENCRE} strokeWidth={4} />
								{hb > 1 ? <rect x={cw / 2 - 26} y={bas - cy - hb + 0} width={52} height={hb - 6} rx={10} fill={P.rose} /> : null}
							</g>
						);
					})
				: null}
			{photos ? (
				<Gras x={vertical ? W / 2 : cx0 + (4 * cw + 3 * gap) / 2} y={cy + ch + (vertical ? 60 : 70)} texte="jugée attirante ↗" a={131.3} taille={vertical ? 46 : 50} c={P.rose} />
			) : null}
		</Toile>
	);
};

// ——— 5. Le compteur passe à neuf ———
const CdiNeuf: React.FC = () => (
	<Scene fond="#E2EEFF">
		<Cadrages coupes={[[133.2, 960, 600, 1.15], [134.2, 960, 560, 1.7]]}>
			<CDI mode="neuf" />
		</Cadrages>
	</Scene>
);

// ——— 6. 19/20 en maths ———
const Copie: React.FC = () => {
	const t = useAbs();
	const {W, H, vertical} = useCadre();
	const sw = vertical ? 860 : 760;
	const sh = vertical ? 1040 : 900;
	const cx = W / 2;
	const cy = vertical ? 560 : H / 2 + 10;
	const tampon = pop(t, 135.9, 0.3);
	const k = tampon > 0 ? 1 + 1.2 * (1 - entre(t, 135.9, 136.15)) : 0;
	const lignes = ['2x + 3 = 11', 'x = 4', 'f(x) = x² − 1', "f'(x) = 2x", 'Δ = b² − 4ac', 'S = {−1 ; 1}'];
	return (
		<Toile fond="#D99B5B">
			{Array.from({length: 8}, (_, i) => (
				<line key={i} x1={0} x2={W} y1={i * 160 + 40} y2={i * 160 + 70} stroke="#C58447" strokeWidth={10} />
			))}
			<g transform={`translate(${cx} ${cy}) rotate(-3)`}>
				<rect x={-sw / 2 + 14} y={-sh / 2 + 14} width={sw} height={sh} fill={ENCRE} opacity={0.35} />
				<rect x={-sw / 2} y={-sh / 2} width={sw} height={sh} fill={P.papier} stroke={ENCRE} strokeWidth={6} />
				{Array.from({length: 16}, (_, i) => (
					<line key={i} x1={-sw / 2 + 20} x2={sw / 2 - 20} y1={-sh / 2 + 170 + i * 46} y2={-sh / 2 + 170 + i * 46} stroke="#9AD4FF" strokeWidth={2} />
				))}
				<line x1={-sw / 2 + 90} x2={-sw / 2 + 90} y1={-sh / 2} y2={sh / 2} stroke="#FF8FB1" strokeWidth={3} />
				<text x={-sw / 2 + 110} y={-sh / 2 + 80} fontFamily={POLICE} fontWeight={800} fontSize={48} fill={ENCRE}>
					Contrôle de maths
				</text>
				<text x={-sw / 2 + 110} y={-sh / 2 + 130} fontFamily={POLICE} fontWeight={600} fontSize={32} fill={P.encreDouce}>
					Max — 2de B
				</text>
				{lignes.map((l, i) => (
					<text key={i} x={-sw / 2 + 120} y={-sh / 2 + 250 + i * 92} fontFamily={POLICE} fontWeight={600} fontSize={42} fill="#3A3D6E">
						{l}
					</text>
				))}
				{lignes.map((_, i) => (
					<path key={`v${i}`} d={`M ${sw / 2 - 120} ${-sh / 2 + 236 + i * 92} l 14 14 l 26 -30`} stroke="#E5484D" strokeWidth={7} fill="none" strokeLinecap="round" opacity={entre(t, 135.3 + i * 0.08, 135.5 + i * 0.08)} />
				))}
				{tampon > 0 ? (
					<g transform={`translate(${sw / 2 - 200} ${sh / 2 - 130}) rotate(-12) scale(${k})`}>
						<ellipse rx={150} ry={95} fill="none" stroke="#E5484D" strokeWidth={10} />
						<text y={30} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={92} fill="#E5484D">
							19/20
						</text>
					</g>
				) : null}
			</g>
			<Pilule x={cx} y={vertical ? 1180 : H - 80} texte="Meilleure note de la classe !" a={137.1} taille={vertical ? 44 : 46} />
			{tampon > 0 ? <Etincelle x={cx + sw / 2 - 40} y={cy + sh / 2 - 230} a={136.0} /> : null}
		</Toile>
	);
};

// ——— 7. L'escalier du self ———
const Escalier: React.FC = () => {
	const t = useAbs();
	const s = 0.85;
	// trajet de Max : marche, ratage, culbute, atterrissage
	const x = kf(t, [[138.6, 250], [139.5, 440], [140.0, 520], [141.4, 1020], [142.2, 1300]]);
	const y = kf(t, [[138.6, 420], [139.5, 505], [140.0, 540], [141.4, 900], [142.2, 1015]]);
	const rot = kf(t, [[139.6, 0], [140.0, 28], [141.4, 400], [142.2, 720]]) % 360;
	const tombe = t >= 139.7 && t < 142.2;
	const sonne = t >= 142.2;
	const tenuPlateau = t < 141.4;
	// vol du plateau et de la compote
	const vol = entre(t, 141.4, 142.6, (u) => u);
	const px = 1000 + (1460 - 1000) * vol;
	const py = 640 - Math.sin(vol * Math.PI) * 330 + (950 - 640) * vol;
	const cupx = 1000 + (1300 - 1000) * vol;
	const cupy = 640 - Math.sin(vol * Math.PI) * 420 + (1015 - 300 * s - 640) * vol;
	const tache = t >= 142.6;
	const eleves = [
		{p: F[6], x: 1680, y: 960, s: 0.62},
		{p: F[2], x: 1570, y: 1020, s: 0.78},
		{p: F[3], x: 1790, y: 1020, s: 0.78},
	];
	const marches: string[] = ['-400,420', '400,420'];
	for (let i = 0; i < 6; i++) {
		const xa = 400 + i * 150;
		const ya = 505 + i * 85;
		marches.push(`${xa},${ya}`, `${xa + 150},${ya}`);
	}
	marches.push('1300,1015', '2320,1015', '2320,1480', '-400,1480');
	return (
		<Scene fond="#FDEBD3">
			<Cadrages coupes={[[138.6, 480, 330, 1.25], [139.4, 560, 470, 2.0], [140.1, 900, 640, 0.9], [141.4, 1200, 640, 1.15], [142.6, 1300, 760, 1.9], [143.4, 1300, 620, 1.3], [145.6, 1680, 700, 1.4]]}>
				<rect x={-400} y={-400} width={2720} height={1880} fill="#FDEBD3" />
				<g transform="translate(1600 250)">
					<rect x={-150} y={-55} width={300} height={110} rx={12} fill="#2F5D50" stroke={ENCRE} strokeWidth={6} />
					<text y={20} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={54} fill={P.papier}>
						SELF →
					</text>
				</g>
				<polygon points={marches.join(' ')} fill="#D9C2A3" stroke={ENCRE} strokeWidth={5} strokeLinejoin="round" />
				{Array.from({length: 6}, (_, i) => (
					<rect key={i} x={400 + i * 150} y={505 + i * 85} width={150} height={12} fill="#C7AC88" />
				))}
				{/* rampe */}
				<line x1={150} y1={250} x2={1310} y2={850} stroke={ENCRE} strokeWidth={14} strokeLinecap="round" />
				<line x1={150} y1={250} x2={1310} y2={850} stroke="#E5484D" strokeWidth={6} strokeLinecap="round" />
				{[300, 600, 900, 1200].map((rx) => (
					<line key={rx} x1={rx} y1={250 + ((rx - 150) / 1160) * 600} x2={rx} y2={Math.min(1015, rx <= 400 ? 420 : 505 + Math.floor((rx - 400) / 150) * 85)} stroke={ENCRE} strokeWidth={6} />
				))}
				{/* élèves en bas */}
				{eleves.map((e, i) => (
					<g key={i}>
						<PersoA {...e.p} expression={t >= 145.6 ? 'joie' : t >= 140.2 ? 'surpris' : 'neutre'} regard={-1} x={e.x} y={e.y} s={e.s} graine={30 + i} />
						<CoeurA x={e.x} y={e.y - 712 * e.s} s={e.s * 1.2} plein={[0.4, 0.6, 0.5][i]} a={145.7 + i * 0.2} />
					</g>
				))}
				{/* Max */}
				<g transform={`rotate(${rot} ${x} ${y - 310 * s})`}>
					<PersoA
						{...MAX}
						expression={sonne ? (t >= 145.6 ? 'surpris' : 'timide') : tombe ? 'surpris' : 'neutre'}
						yeuxFermes={t >= 144.3 && t < 145.6}
						regard={1}
						brasG={tenuPlateau ? brasPlateau : tombe ? [2.6, 0.3] : [0.5, 0.4]}
						brasD={tenuPlateau ? brasPlateau : tombe ? [2.6, 0.3] : [0.5, 0.4]}
						x={x}
						y={y}
						s={s}
						graine={24}
						immobile={tombe}
						tenu={tenuPlateau ? plateauDe() : undefined}
					/>
				</g>
				{tache ? (
					<path
						transform={`translate(1300 ${1015 - 300 * s}) scale(${pop(t, 142.6, 0.2)})`}
						d="M -60 -20 Q -70 -60 -20 -50 Q 0 -80 30 -50 Q 80 -60 66 -10 Q 90 20 50 40 Q 40 80 0 54 Q -40 80 -56 40 Q -90 20 -60 -20 Z"
						fill="#F2C35B"
						stroke={ENCRE}
						strokeWidth={5}
					/>
				) : null}
				{/* plateau et compote en vol */}
				{t >= 141.4 ? (
					<g>
						<g transform={`translate(${px} ${py}) rotate(${vol * 540})`}>
							<rect x={-130} y={-16} width={260} height={32} rx={8} fill="#FF8A5B" stroke={ENCRE} strokeWidth={6} />
						</g>
						{t < 142.6 ? (
							<g transform={`translate(${cupx} ${cupy}) rotate(${vol * 300})`}>
								<path d="M -30 -30 L 30 -30 L 22 30 L -22 30 Z" fill="#FFFDF8" stroke={ENCRE} strokeWidth={5} />
								<ellipse cx={0} cy={-30} rx={30} ry={8} fill="#F2C35B" stroke={ENCRE} strokeWidth={4} />
							</g>
						) : null}
						<g transform={`translate(${1000 + 600 * entre(t, 141.4, 143.2, easeOut)} ${kf(t, [[141.4, 620], [142.0, 400], [142.6, 990], [143.2, 990]])}) rotate(${t * 400})`}>
							<circle r={24} fill="#E5484D" stroke={ENCRE} strokeWidth={5} />
						</g>
					</g>
				) : null}
				<Gras x={1100} y={720} texte="PLOF !" a={142.6} b={144.2} taille={70} rot={-8} c="#F2C35B" />
				{tombe ? <Traits x={x} y={y - 310 * s} r={260} n={8} /> : null}
				<Sueur x={1380} y={600} s={0.9} a={144.3} b={145.6} />
			</Cadrages>
		</Scene>
	);
};

// ——— 8. L'effet de la gaffe (Aronson, 1966) ———
const Tasse: React.FC<{x: number; y: number; a: number; s?: number}> = ({x, y, a, s = 1}) => {
	const t = useAbs();
	const r = 100 * entre(t, a, a + 0.35, easeOut);
	const flaque = entre(t, a + 0.25, a + 0.8, easeOut);
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			{flaque > 0 ? <ellipse cx={70} cy={42} rx={80 * flaque} ry={16 * flaque} fill="#7A4A2A" stroke={ENCRE} strokeWidth={4} /> : null}
			<g transform={`rotate(${r} 30 40)`}>
				<path d="M -34 -30 L 34 -30 L 28 40 L -28 40 Z" fill={P.papier} stroke={ENCRE} strokeWidth={6} strokeLinejoin="round" />
				<path d="M 34 -14 Q 60 -10 52 14 Q 44 26 30 22" fill="none" stroke={ENCRE} strokeWidth={6} />
				<ellipse cx={0} cy={-30} rx={34} ry={8} fill="#7A4A2A" stroke={ENCRE} strokeWidth={4} />
			</g>
			{t < a ? (
				<g stroke={P.encreDouce} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.6}>
					<path d={`M -10 -44 q 8 -12 0 -24 q -8 -12 0 -24`} />
					<path d={`M 12 -44 q 8 -12 0 -24 q -8 -12 0 -24`} />
				</g>
			) : null}
		</g>
	);
};

const CarteCandidat: React.FC<{x: number; y: number; w: number; h: number; hor: boolean; titre: string; sous: string; p: PersoAProps; a: number; aTasse: number; aFleche: number; haut: boolean}> = ({
	x,
	y,
	w,
	h,
	hor,
	titre,
	sous,
	p,
	a,
	aTasse,
	aFleche,
	haut,
}) => {
	const t = useAbs();
	const v = pop(t, a, 0.35);
	if (v <= 0) return null;
	const mx = hor ? 120 : w / 2 - 150;
	const my = hor ? h / 2 + 10 : 320;
	return (
		<g transform={`translate(${x + w / 2} ${y + h / 2}) scale(${v}) translate(${-w / 2} ${-h / 2})`}>
			<rect x={10} y={10} width={w} height={h} rx={30} fill={ENCRE} />
			<rect width={w} height={h} rx={30} fill={P.papier} stroke={ENCRE} strokeWidth={7} />
			<text x={hor ? 250 : w / 2} y={hor ? 80 : 84} textAnchor={hor ? 'start' : 'middle'} fontFamily={POLICE} fontWeight={800} fontSize={hor ? 46 : 60} fill={ENCRE}>
				{titre}
			</text>
			<text x={hor ? 250 : w / 2} y={hor ? 130 : 142} textAnchor={hor ? 'start' : 'middle'} fontFamily={POLICE} fontWeight={600} fontSize={hor ? 32 : 38} fill={P.encreDouce}>
				{sous}
			</text>
			<Medaillon x={mx} y={my} r={hor ? 90 : 125} p={p} fond={haut ? '#FFF1C9' : '#DDE3F5'} />
			<Tasse x={mx + (hor ? 230 : 175)} y={my + (hor ? 50 : 50)} a={aTasse} s={hor ? 1.2 : 1.2} />
			<Fleche x={hor ? w - 110 : w - 85} y={hor ? h / 2 + 40 : my + 10} haut={haut} a={aFleche} s={hor ? 0.8 : 0.9} />
			<Gras x={hor ? w - 170 : w / 2} y={hor ? h - 30 : h - 60} texte={haut ? '+ sympathique' : '− sympathique'} a={aFleche + 0.2} taille={hor ? 40 : 58} c={haut ? '#2FB36A' : '#E5484D'} />
		</g>
	);
};

const Gaffe: React.FC = () => {
	const t = useAbs();
	const {W, vertical} = useCadre();
	const tourne = t * 3;
	return (
		<Toile fond={P.creme}>
			<Pilule x={W / 2} y={vertical ? 60 : 70} texte="L'effet de la gaffe" a={146.6} taille={vertical ? 44 : 48} />
			<Reel x={vertical ? 30 : 60} y={vertical ? 120 : 140} source="Aronson et al., 1966" a={148.0} taille={vertical ? 30 : 34} />
			{/* le magnétophone */}
			{!vertical || t < 151.5 ? (
				<g transform={`translate(${vertical ? W / 2 : kf(t, [[151.0, 960], [151.6, 1560]])} ${kf(t, [[151.0, 560], [151.6, 210]])}) scale(${pop(t, 148.3, 0.35) * kf(t, [[151.0, 1.8], [151.6, 1]])})`}>
					<rect x={-150} y={-70} width={300} height={140} rx={18} fill={P.lavande} stroke={ENCRE} strokeWidth={6} />
					{[-70, 70].map((rx) => (
						<g key={rx} transform={`translate(${rx} 0) rotate(${tourne * 60})`}>
							<circle r={40} fill={P.papier} stroke={ENCRE} strokeWidth={5} />
							{[0, 120, 240].map((a) => (
								<line key={a} x1={0} y1={0} x2={Math.cos((a * Math.PI) / 180) * 30} y2={Math.sin((a * Math.PI) / 180) * 30} stroke={ENCRE} strokeWidth={5} />
							))}
						</g>
					))}
					{[1, 2].map((k) => (
						<path key={k} d={`M ${-190 - k * 22} -30 Q ${-210 - k * 22} 0 ${-190 - k * 22} 30`} stroke={ENCRE} strokeWidth={5} fill="none" opacity={0.5 + 0.5 * Math.sin(t * 6 + k)} />
					))}
				</g>
			) : null}
			<Gras x={W / 2} y={vertical ? 420 : 330} texte="1966" a={148.0} b={151.2} taille={vertical ? 110 : 130} c={P.moutarde} />
			<CarteCandidat
				x={vertical ? 30 : 160}
				y={vertical ? 230 : 330}
				w={vertical ? W - 60 : 720}
				h={vertical ? 400 : 680}
				hor={vertical}
				titre="Candidat brillant"
				sous="92 % de bonnes réponses"
				p={{...F[7], expression: t >= 155.5 ? 'joie' : t >= 153.5 ? 'timide' : 'neutre'}}
				a={151.5}
				aTasse={153.5}
				aFleche={155.6}
				haut
			/>
			<CarteCandidat
				x={vertical ? 30 : 1040}
				y={vertical ? 680 : 330}
				w={vertical ? W - 60 : 720}
				h={vertical ? 400 : 680}
				hor={vertical}
				titre="Candidat moyen"
				sous="30 % de bonnes réponses"
				p={{...F[1], expression: t >= 159.7 ? 'timide' : 'neutre'}}
				a={158.1}
				aTasse={159.7}
				aFleche={160.6}
				haut={false}
			/>
		</Toile>
	);
};

// ——— 9. « Quand tu es déjà bon, une gaffe te rend humain. » ———
const Humain: React.FC = () => {
	const t = useAbs();
	const s = 1.5;
	const yp = 560 + 462 * s;
	return (
		<Scene fond="#FFE3EE">
			{Array.from({length: 16}, (_, i) => {
				const a = (i / 16) * Math.PI * 2 - t * 0.08;
				return <path key={i} d={`M 960 560 L ${960 + Math.cos(a) * 1600} ${560 + Math.sin(a) * 1600} L ${960 + Math.cos(a + 0.13) * 1600} ${560 + Math.sin(a + 0.13) * 1600} Z`} fill="#fff" opacity={0.25} />;
			})}
			<Cadrages coupes={[[161.7, 960, 560, 1.0], [163.0, 960, 790, 1.8], [163.5, 960, 520, 1.0]]}>
				<PersoA {...MAX} expression="joie" regard={0} inclin={-8} brasD={[2.7, 1.9]} x={960} y={yp} s={s} graine={25} />
				<path
					transform={`translate(960 ${yp - 300 * s}) scale(${s})`}
					d="M -60 -20 Q -70 -60 -20 -50 Q 0 -80 30 -50 Q 80 -60 66 -10 Q 90 20 50 40 Q 40 80 0 54 Q -40 80 -56 40 Q -90 20 -60 -20 Z"
					fill="#F2C35B"
					stroke={ENCRE}
					strokeWidth={5}
				/>
				<CoeurA x={560} y={360} s={1.1} plein={0.6} a={162.4} />
				<CoeurA x={1380} y={300} s={1.0} plein={0.5} a={163.1} />
				<CoeurA x={1450} y={700} s={0.8} plein={0.4} a={163.6} />
				<Gras x={960} y={150} texte="HUMAIN" a={163.5} taille={100} c={P.rose} />
			</Cadrages>
		</Scene>
	);
};

// ——— 10. L'arrêt des Tilleuls ———
const BusCote: React.FC<{bx: number}> = ({bx}) => {
	const t = useAbs();
	const roule = t < 165.8;
	const st = {stroke: ENCRE, strokeWidth: 6, strokeLinejoin: 'round' as const};
	return (
		<g>
			<rect x={bx} y={410} width={1150} height={400} rx={40} fill="#FFC83D" {...st} />
			<rect x={bx} y={410} width={1150} height={60} rx={30} fill={P.papier} {...st} />
			<rect x={bx + 4} y={690} width={1142} height={40} fill="#F4A22D" />
			{/* pare-brise et porte avant (le car roule vers la gauche) */}
			<rect x={bx + 20} y={480} width={60} height={190} rx={14} fill={P.ciel} {...st} />
			<rect x={bx + 100} y={480} width={130} height={320} rx={8} fill="#CDEBFF" {...st} />
			<line x1={bx + 165} x2={bx + 165} y1={480} y2={800} stroke={ENCRE} strokeWidth={5} />
			{Array.from({length: 6}, (_, i) => (
				<rect key={i} x={bx + 260 + i * 145} y={485} width={125} height={150} rx={14} fill={P.ciel} {...st} />
			))}
			{/* Max à sa fenêtre */}
			<Medaillon x={bx + 322} y={565} r={58} p={{...MAX, expression: 'neutre', regard: -1}} fond={P.ciel} />
			<text x={bx + 1050} y={770} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={30} fill={ENCRE}>
				SCOLAIRE
			</text>
			{[bx + 230, bx + 930].map((wx) => (
				<g key={wx} transform={`translate(${wx} 810) rotate(${roule ? t * 500 : 165.8 * 500})`}>
					<circle r={58} fill="#3A3D6E" stroke={ENCRE} strokeWidth={6} />
					<circle r={26} fill="#C9CFE0" stroke={ENCRE} strokeWidth={5} />
					<line x1={-26} x2={26} y1={0} y2={0} stroke={ENCRE} strokeWidth={5} />
				</g>
			))}
		</g>
	);
};

const ArretTilleuls: React.FC = () => {
	const t = useAbs();
	const bx = 760 + (2100 - 760) * (1 - entre(t, 164.3, 165.8, easeOut));
	const cx = kf(t, [[166.0, 160], [168.4, 880]]);
	const marche = t >= 166.0 && t < 168.4;
	const entreBus = entre(t, 168.4, 169.0);
	return (
		<Scene fond="#FFE9D2">
			<defs>
				<linearGradient id="matin2" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0%" stopColor="#FFC9A8" />
					<stop offset="100%" stopColor="#FFF1DD" />
				</linearGradient>
			</defs>
			<Cadrages coupes={[[164.3, 960, 540, 1.0], [166.0, 560, 450, 1.5], [168.1, 860, 640, 1.5], [169.2, 1082, 565, 2.1]]}>
				<rect x={-400} y={-400} width={2720} height={1040} fill="url(#matin2)" />
				<circle cx={1650} cy={170} r={80} fill="#FFE7A3" />
				{Array.from({length: 9}, (_, k) => {
					const x = -200 + k * 290;
					const h = 220 + alea(k + 3) * 160;
					const c = ['#F2B37A', '#E9A06A', '#F7C897', '#D9C2E8'][k % 4];
					return (
						<g key={k}>
							<rect x={x} y={640 - h} width={250} height={h} fill={c} stroke={ENCRE} strokeWidth={4} />
							<path d={`M ${x - 16} ${640 - h} L ${x + 125} ${640 - h - 80} L ${x + 266} ${640 - h} Z`} fill="#D9725B" stroke={ENCRE} strokeWidth={4} strokeLinejoin="round" />
							<rect x={x + 40} y={640 - h + 50} width={50} height={56} fill="#FFF4E0" stroke={ENCRE} strokeWidth={3} />
							<rect x={x + 150} y={640 - h + 50} width={50} height={56} fill="#FFF4E0" stroke={ENCRE} strokeWidth={3} />
						</g>
					);
				})}
				<rect x={-400} y={640} width={2720} height={230} fill="#8C86A8" />
				{Array.from({length: 12}, (_, k) => (
					<rect key={k} x={-300 + k * 220} y={748} width={110} height={12} fill="#F4F0FF" />
				))}
				<BusCote bx={bx} />
				<rect x={-400} y={860} width={2720} height={620} fill="#D8D2E6" stroke={ENCRE} strokeWidth={5} />
				{/* l'arrêt */}
				<line x1={560} x2={560} y1={360} y2={960} stroke={ENCRE} strokeWidth={14} />
				<line x1={560} x2={560} y1={360} y2={960} stroke="#C9CFE0" strokeWidth={6} />
				<g transform="translate(560 330)">
					<rect x={-150} y={-50} width={300} height={100} rx={14} fill={P.turquoise} stroke={ENCRE} strokeWidth={6} />
					<text y={-6} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={24} fill={P.papier}>
						ARRÊT
					</text>
					<text y={30} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={34} fill={P.papier}>
						Les Tilleuls
					</text>
				</g>
				{/* Clara monte */}
				{t >= 166.0 ? (
					<PersoA
						{...CLARA}
						expression="neutre"
						regard={1}
						x={cx}
						y={970 - (marche ? Math.abs(Math.sin(t * 8)) * 14 : 0) - entreBus * 60}
						s={0.72}
						graine={26}
						opacite={1 - entreBus}
					/>
				) : null}
				<Pilule x={cx} y={330} texte="Clara" a={168.1} b={170.0} taille={40} fond={P.turquoise} />
			</Cadrages>
		</Scene>
	);
};

// ——— 11. Dans le bus : Max devant, Clara derrière ———
const BusBanquettes: React.FC<{
	max: Partial<PersoAProps>;
	clara: Partial<PersoAProps>;
	coeur?: {plein: number; a: number};
	coups?: number[];
	enfants?: React.ReactNode;
}> = ({max, clara, coeur, coups = [], enfants}) => {
	const t = useAbs();
	const choc = coups.find((a) => t >= a && t < a + 0.3);
	const k = choc !== undefined ? Math.sin(((t - choc) / 0.3) * Math.PI) : 0;
	const st = {stroke: ENCRE, strokeWidth: 6, strokeLinejoin: 'round' as const};
	return (
		<g>
			<rect x={-400} y={-400} width={2720} height={1880} fill="#E9E4F5" />
			<Fenetres y0={70} y1={330} />
			<rect x={-400} y={330} width={2720} height={30} fill="#DCD5EE" stroke={ENCRE} strokeWidth={4} />
			{/* siège de Clara (derrière elle) */}
			<rect x={800} y={350} width={600} height={500} rx={40} fill="#2F6FC4" {...st} />
			<rect x={960} y={300} width={240} height={90} rx={30} fill="#3A7FD8" {...st} />
			<PersoA {...CLARA} x={1080} y={780} s={0.8} graine={27} {...clara} />
			{coeur ? <CoeurA x={1080} y={780 - 712 * 0.8} s={0.55} plein={coeur.plein} a={coeur.a} pulse={0.2} /> : null}
			{/* genoux de Clara contre le dossier de Max */}
			{[1030, 1130].map((gx) => (
				<ellipse key={gx} cx={gx} cy={612 - k * 22} rx={44} ry={30} fill={CLARA.bas} {...st} />
			))}
			{/* siège de Max (derrière lui) */}
			<g transform={`translate(0 ${k * 8})`}>
				<rect x={340} y={600} width={860} height={560} rx={44} fill="#3A7FD8" {...st} />
				<rect x={360} y={620} width={820} height={30} rx={14} fill="#9AD4FF" opacity={0.5} />
			</g>
			<PersoA {...MAX} x={700} y={1050 + k * 14} s={1.15} graine={28} {...max} inclin={(max.inclin ?? 0) - k * 8} />
			{/* dossier du rang devant (premier plan) */}
			<rect x={140} y={930} width={1240} height={300} rx={50} fill="#2F6FC4" {...st} />
			{choc !== undefined ? <Gras x={1240} y={700} texte="POK" taille={56} c={P.moutarde} rot={10} /> : null}
			{enfants}
		</g>
	);
};

const COUPS = [173.4, 173.9, 174.4, 176.3];

const BusClara: React.FC = () => {
	const t = useAbs();
	const {vertical} = useCadre();
	const tourne = entre(t, 179.3, 179.9);
	return (
		<Scene fond="#E9E4F5">
			<Cadrages coupes={[[170.1, 1080, 420, 1.9], [172.0, 700, 520, 1.7], [173.3, 1080, 600, 1.9], [174.5, 880, 560, 1.0], [178.5, 900, 480, 1.1]]}>
				<BusBanquettes
					max={{expression: t >= 180.9 ? 'surpris' : t >= 172.8 ? 'timide' : 'neutre', regard: t >= 179.3 ? 1 : 0, inclin: 14 * tourne}}
					clara={{expression: t >= 173.3 && t < 175.4 ? 'joie' : 'neutre', regard: -1, parle: [[175.6, 177.5]]}}
					coeur={{plein: 0.12, a: 181.0}}
					coups={COUPS}
					enfants={
						<>
							<Pilule x={1080} y={210} texte="« le Poteau »" a={171.3} b={173.3} taille={44} fond={P.turquoise} />
							<Bulle
								x={vertical ? 900 : 1500}
								y={vertical ? 150 : 180}
								texte="Baisse ta tête, le Poteau, je vois pas la route."
								n={vertical ? 16 : 20}
								taille={vertical ? 48 : 56}
								a={175.6}
								b={178.4}
								qx={1130}
								qy={320}
							/>
						</>
					}
				/>
			</Cadrages>
		</Scene>
	);
};

// ——— 12. Le plus petit cœur ———
const PetitCoeur: React.FC = () => {
	const t = useAbs();
	const st = {stroke: ENCRE, strokeWidth: 6, strokeLinejoin: 'round' as const};
	const s = 1.7;
	return (
		<Scene fond="#E9E4F5">
			<Cadrages coupes={[[181.8, 960, 540, 1.0], [183.4, 960, 310, 2.6], [185.2, 960, 300, 4.0], [186.4, 960, 330, 2.2], [188.4, 960, 600, 1.6]]}>
				<rect x={-400} y={-400} width={2720} height={1880} fill="#E9E4F5" />
				<Fenetres y0={40} y1={300} vitesse={200} />
				<rect x={520} y={360} width={880} height={900} rx={60} fill="#2F6FC4" {...st} />
				<rect x={760} y={300} width={400} height={120} rx={40} fill="#3A7FD8" {...st} />
				<PersoA {...CLARA} expression="neutre" regard={0} x={960} y={600 + 462 * s} s={s} graine={29} />
				<CoeurA x={960} y={300} s={0.4} plein={0.12} a={182.0} pulse={0.15} />
				<rect x={240} y={860} width={1440} height={400} rx={70} fill="#3A7FD8" {...st} />
				<Pilule x={960} y={200} texte="3ᵉ cœur" a={187.5} taille={20} />
				<Gras x={960} y={238} texte="à peine rose" a={185.2} taille={20} c={P.roseClair} />
				<Gras x={960} y={262} texte="ne brille pas" a={186.4} taille={20} c={P.papier} />
			</Cadrages>
		</Scene>
	);
};

// ——— 13. « Tu te dis que c'est un bug » ———
const Bug: React.FC = () => {
	const t = useAbs();
	const {vertical} = useCadre();
	const g = Math.floor(t * 12) % 3;
	const dx = (alea(Math.floor(t * 20)) - 0.5) * 16;
	const bx = vertical ? 1080 : 1300;
	const by = vertical ? 150 : 260;
	return (
		<Scene fond="#E9E4F5">
			<Cadrages coupes={[[189.4, 880, 540, 1.0], [190.1, 1250, 300, 1.7], [190.6, 700, 520, 1.6]]}>
				<BusBanquettes
					max={{expression: 'neutre', regard: -1, brasG: [1.1, 1.3], brasD: [1.1, 1.3], inclin: -6}}
					clara={{expression: 'neutre', regard: -1}}
					coeur={{plein: 0.12, a: -1e9}}
					enfants={
						<>
							<Bulle x={vertical ? 640 : 380} y={200} texte="Un bug." a={189.9} pensee qx={620} qy={380} />
							{t >= 190.0 ? (
								<g>
									<Gras x={bx + dx} y={by} texte="BUG ?" taille={70} c="#FF4F86" contour="transparent" />
									<Gras x={bx - 10 - dx} y={by - 4} texte="BUG ?" taille={70} c="#2FB3A6" contour="transparent" />
									<Gras x={bx - 5 + (g - 1) * 6} y={by - 2} texte="BUG ?" taille={70} c={P.papier} />
								</g>
							) : null}
						</>
					}
				/>
			</Cadrages>
		</Scene>
	);
};

// ——— v2 (20/11/2026) : plans « pleins » recadrés, réactions, contrechamp ———
const AmphiR: React.FC = () => (
	<Recadre
		coupes={[
			[118.3, 960, 540, 1.0],
			[120.2, 490, 330, 1.7],
			[122.9, 960, 540, 1.0],
			[124.7, 490, 280, 2.0],
			[126.3, 640, 720, 1.5],
			[127.7, 1440, 510, 1.6],
			[129.4, 1440, 650, 2.3],
			[131.3, 960, 540, 1.0],
		]}
	>
		<Amphi />
	</Recadre>
);

const CopieR: React.FC = () => (
	<>
		<Recadre coupes={[[135.1, 960, 540, 1.0], [135.9, 1156, 810, 2.0], [137.1, 960, 600, 1.15]]}>
			<Copie />
		</Recadre>
		<Calque>
			<Etiquette x={1700} y={100} texte="Jeudi" a={135.2} taille={40} />
		</Calque>
	</>
);

const GaffeR: React.FC = () => (
	<Recadre
		coupes={[
			[146.4, 960, 200, 1.8],
			[147.9, 960, 540, 1.0],
			[149.4, 960, 560, 1.7],
			[151.4, 520, 640, 1.45],
			[153.3, 545, 680, 2.4],
			[155.5, 520, 640, 1.45],
			[157.9, 1400, 640, 1.45],
			[159.3, 1425, 680, 2.4],
			[160.5, 960, 540, 1.0],
		]}
	>
		<Gaffe />
	</Recadre>
);

/** Réaction en gros plan, avec un cœur à côté de la tête si besoin. */
const reaction = (p: PersoAProps, o: {fond?: string; rayons?: boolean; cote?: number; coeur?: {plein: number; a: number}; etiquette?: {texte: string; a: number; fond?: string}; graine?: number}): React.FC => {
	const R: React.FC = () => {
		const cx = 960 + (o.cote ?? 0) * 420;
		return (
			<GrosPlan p={p} fond={o.fond} rayons={o.rayons} cote={o.cote} graine={o.graine}>
				{o.coeur ? <CoeurA x={cx + (cx > 960 ? -470 : 470)} y={330} s={1.7} plein={o.coeur.plein} a={o.coeur.a} /> : null}
				{o.etiquette ? <Etiquette x={cx + (cx > 960 ? -470 : 470)} y={o.coeur ? 620 : 300} texte={o.etiquette.texte} a={o.etiquette.a} taille={46} fond={o.etiquette.fond} /> : null}
			</GrosPlan>
		);
	};
	return R;
};

const Ennui = reaction({...F[4], expression: 'neutre', regard: 1, inclin: 8}, {fond: '#DDE8D6', cote: 0.5, etiquette: {texte: '−1', a: 105.9, fond: '#E5484D'}, graine: 40});
const Rire = reaction({...F[2], expression: 'joie', regard: -1, inclin: -6}, {fond: '#FFE7A3', rayons: true, cote: -0.5, etiquette: {texte: '+2', a: 110.3, fond: '#2FB36A'}, graine: 41});
const CaMarche = reaction({...F[3], expression: 'reveur', regard: 1}, {fond: P.roseClair, rayons: true, cote: -0.5, coeur: {plein: 0.6, a: 117.3}, etiquette: {texte: 'Ça marche', a: 117.4}, graine: 42});
const Attirante = reaction({...F[1], expression: 'reveur', regard: -1}, {fond: P.roseClair, cote: 0.5, coeur: {plein: 0.7, a: 132.5}, graine: 43});
const Catastrophe = reaction({...MAX, expression: 'timide', yeuxFermes: true, inclin: -6}, {fond: '#FDEBD3', cote: 0, etiquette: {texte: 'La catastrophe ?', a: 144.5}, graine: 44});
const Vexe = reaction({...MAX, expression: 'timide', regard: 1}, {fond: '#E9E4F5', cote: -0.4, graine: 45});
const MaxVoit = reaction({...MAX, expression: 'surpris', regard: 1}, {fond: '#E9E4F5', rayons: true, cote: 0, graine: 46});
const MaxComprend = reaction({...MAX, expression: 'surpris', regard: 1, inclin: 6}, {fond: P.roseClair, rayons: true, cote: -0.5, etiquette: {texte: 'Le 3ᵉ cœur', a: 187.6, fond: P.rose}, graine: 47});

/** Contrechamp dans le bus : Clara parle, Max de dos en amorce. */
const ClaraParle: React.FC = () => {
	const st = {stroke: ENCRE, strokeWidth: 6, strokeLinejoin: 'round' as const};
	const s = 1.5;
	return (
		<Scene fond="#E9E4F5">
			<Cadrages coupes={[[175.6, 1050, 540, 1.0]]}>
				<rect x={-400} y={-400} width={2720} height={1880} fill="#E9E4F5" />
				<Fenetres y0={40} y1={330} vitesse={260} />
				<rect x={760} y={380} width={760} height={900} rx={60} fill="#2F6FC4" {...st} />
				<PersoA {...CLARA} expression="neutre" regard={-1} x={1140} y={620 + 462 * s} s={s} graine={48} parle={[[175.6, 177.4]]} />
				<Bulle x={1450} y={170} texte="Baisse ta tête, le Poteau, je vois pas la route." n={22} taille={50} a={175.6} qx={1260} qy={330} />
				<Amorce p={MAX} cote={-0.72} s={2.3} y={1560} />
			</Cadrages>
		</Scene>
	);
};

export const PLANS: Plan[] = [
	{de: 98.2, C: CompteurBouge, nom: 'compteur-bouge', sfx: [[99.0, 'whoosh', 0.6]]},
	{de: 100.9, C: avec(Classe, <Etiquette x={960} y={90} texte="Lundi · exposé" a={101.0} b={104.0} taille={40} />), nom: 'classe-charlemagne', sfx: [[105.8, 'moins'], [108.6, 'rire'], [110.2, 'plus']]},
	{de: 105.8, C: Ennui, nom: 'reac-ennui'},
	{de: 107.1, C: Classe, nom: 'classe-blague'},
	{de: 110.2, C: Rire, nom: 'reac-rire'},
	{de: 111.2, C: CdiJours, nom: 'cdi-jours', sfx: [[113.1, 'clic', 0.6], [114.1, 'clic', 0.6], [115.1, 'clic', 0.6], [116.1, 'clic', 0.6], [117.3, 'pop'], [117.6, 'pop']]},
	{de: 117.2, C: CaMarche, nom: 'reac-ca-marche'},
	{
		de: 118.3,
		C: AmphiR,
		type: 'plein',
		nom: 'amphi',
		sfx: [[118.8, 'clic'], [121.6, 'pop', 0.5], [124.7, 'tic', 0.5], [125.2, 'tic', 0.5], [125.7, 'tic', 0.5], [126.0, 'tic', 0.5], [127.8, 'clic', 0.6], [129.4, 'plus', 0.5]],
	},
	{de: 132.4, C: Attirante, nom: 'reac-attirante'},
	{de: 133.2, C: CdiNeuf, nom: 'cdi-neuf', sfx: [[133.4, 'plus']]},
	{de: 135.1, C: CopieR, type: 'plein', nom: 'copie-19', sfx: [[135.9, 'ding']]},
	{de: 138.6, C: avec(Escalier, <Etiquette x={960} y={90} texte="Midi · le self" a={138.7} b={140.1} taille={40} />), nom: 'escalier-self', sfx: [[139.7, 'glisse'], [140.4, 'boum', 0.6], [141.4, 'whoosh'], [142.6, 'boum'], [144.4, 'coeur', 0.6], [145.6, 'plus']]},
	{de: 144.3, C: Catastrophe, nom: 'reac-catastrophe'},
	{de: 145.6, C: avec(Escalier, <Etiquette x={1500} y={160} texte="+3" a={145.7} taille={56} fond="#2FB36A" />), nom: 'escalier-coeurs'},
	{de: 146.4, C: GaffeR, type: 'plein', nom: 'gaffe-1966', sfx: [[148.0, 'clic'], [150.3, 'clic', 0.5], [153.5, 'glisse', 0.5], [155.6, 'ding', 0.7], [159.7, 'glisse', 0.5], [160.6, 'moins', 0.6]]},
	{de: 161.7, C: Humain, nom: 'humain', sfx: [[162.4, 'pop'], [163.1, 'pop'], [163.6, 'pop']]},
	{de: 164.3, C: avec(ArretTilleuls, <Etiquette x={1560} y={110} texte="Tous les matins" a={166.0} b={168.1} taille={40} />), nom: 'arret-tilleuls', compteur: false, sfx: [[164.4, 'whoosh', 0.8]]},
	{
		de: 170.1,
		C: avec(
			BusClara,
			<>
				<Etiquette x={960} y={1000} texte="Clara" a={170.2} b={172.0} taille={44} fond={P.turquoise} />
				<Etiquette x={960} y={1000} texte="« Le Poteau »" a={172.0} b={173.3} taille={44} />
			</>,
		),
		nom: 'bus-clara',
		sfx: [...COUPS.map((a): [number, 'boum', number] => [a, 'boum', 0.35]), [181.0, 'pop', 0.5]],
	},
	{de: 175.6, C: ClaraParle, nom: 'contrechamp-clara'},
	{de: 177.4, C: Vexe, nom: 'reac-vexe'},
	{de: 178.5, C: BusClara, nom: 'bus-retourne'},
	{de: 180.9, C: MaxVoit, nom: 'reac-max-voit'},
	{de: 181.8, C: PetitCoeur, nom: 'petit-coeur', sfx: [[182.0, 'pop', 0.4], [184.6, 'coeur', 0.5]]},
	{de: 187.5, C: MaxComprend, nom: 'reac-max-comprend'},
	{de: 188.4, C: avec(PetitCoeur, <Etiquette x={960} y={1000} texte="C'était elle" a={188.5} taille={48} fond={P.rose} />), nom: 'clara-cetait-elle'},
	{de: 189.4, C: Bug, nom: 'bug', sfx: [[190.1, 'clic']]},
];
