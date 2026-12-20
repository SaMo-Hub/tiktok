// Chapitre 6 — Le cœur sous la neige (7:36 → fin). Temps absolus calés sur mots.json (¶27 à ¶35).
import React from 'react';
import {mains} from '../../plat/Perso2D';
import {CLARA, FIGURANTS, LENA, MAX, MONITEUR, SAMI, enSki} from './persos';
import {
	Amorce,
	Bulle,
	Cadrages,
	Camera,
	Etiquette,
	FondCarton,
	GrosChiffre,
	GrosPlan,
	Main,
	CoeurA,
	ENCRE,
	Etincelle,
	Gras,
	P,
	POLICE,
	PersoA,
	PersoAProps,
	Pilule,
	Reel,
	Scene,
	Toile,
	Traits,
	alea,
	clamp01,
	easeIn,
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

// ——— Distribution au ski ———
const MAX_SKI = {...enSki(MAX, '#F4A22D', '#FF5A3C'), accessoires: ['casque' as const]};
const SAMI_SKI = enSki(SAMI, '#3A7FD8', '#E5484D');
const CLARA_SKI = enSki(CLARA, '#2FB3A6', '#FFD34D');
const LENA_SKI = enSki(LENA, '#B79CF0', '#FFD34D');
const FIG_SKI = enSki(FIGURANTS[3], '#4FBF73', '#FF8FB1');

// ——— Outils locaux ———
const COEUR_D = 'M0,38 C-58,2 -64,-44 -30,-50 C-13,-53 -3,-43 0,-33 C3,-43 13,-53 30,-50 C64,-44 58,2 0,38 Z';
const hex = (h: string) => {
	const n = parseInt(h.slice(1), 16);
	return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const mix = (a: string, b: string, k: number) => {
	const A = hex(a);
	const B = hex(b);
	const c = A.map((v, i) => Math.round(v + (B[i] - v) * clamp01(k)));
	return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
};

/** Skieur : personnage animé + skis sous les pieds + bâtons depuis les mains. */
const Skieur: React.FC<PersoAProps & {skis?: string; batons?: boolean}> = ({skis = '#E5484D', batons = true, ...p}) => {
	const {x = 0, y = 0, s = 1, miroir} = p;
	const m = mains(p.brasG ?? [0.3, 0.15], p.brasD ?? [0.3, 0.15]);
	const sx = miroir ? -1 : 1;
	return (
		<g>
			<PersoA {...p} />
			<g transform={`translate(${x} ${y}) scale(${s})`}>
				{[-1, 1].map((c) => (
					<g key={c}>
						<path d={`M ${c * 40 - 95} 6 L ${c * 40 + 85} 6 Q ${c * 40 + 118} 4 ${c * 40 + 112} -20 L ${c * 40 + 96} -8 L ${c * 40 - 95} -8 Z`} fill={skis} stroke={ENCRE} strokeWidth={6} strokeLinejoin="round" />
					</g>
				))}
			</g>
			{batons
				? [m.g, m.d].map(([hx, hy], i) => {
						const x1 = x + sx * hx * s;
						const y1 = y + hy * s;
						const x2 = x + sx * (hx * 1.25) * s;
						const y2 = y + 4 * s;
						return (
							<g key={i}>
								<line x1={x1} y1={y1} x2={x2} y2={y2} stroke={ENCRE} strokeWidth={9 * s} strokeLinecap="round" />
								<line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#C9CFE0" strokeWidth={4 * s} strokeLinecap="round" />
								<ellipse cx={x2 + (x1 < x2 ? -2 : 2)} cy={y2 - 16 * s} rx={14 * s} ry={5 * s} fill="none" stroke={ENCRE} strokeWidth={4 * s} />
							</g>
						);
					})
				: null}
		</g>
	);
};

/** Champ de blocs de neige d'avalanche, dans un rectangle, triés par profondeur. */
const Blocs: React.FC<{x0: number; x1: number; y0: number; y1: number; n: number; graine?: number; taille?: number}> = ({x0, x1, y0, y1, n, graine = 0, taille = 1}) => {
	const blocs = Array.from({length: n}, (_, i) => {
		const k = i + graine * 100;
		const y = y0 + alea(k + 1) * (y1 - y0);
		const prof = 0.55 + 0.7 * ((y - y0) / Math.max(1, y1 - y0));
		return {x: x0 + alea(k) * (x1 - x0), y, r: (34 + alea(k + 2) * 50) * prof * taille, k};
	}).sort((a, b) => a.y - b.y);
	return (
		<g>
			{blocs.map((b) => {
				const pts = Array.from({length: 6}, (_, j) => {
					const a = (j / 6) * Math.PI * 2 + alea(b.k + j) * 0.5;
					const r = b.r * (0.75 + alea(b.k + j + 9) * 0.4);
					return `${(b.x + Math.cos(a) * r * 1.2).toFixed(1)},${(b.y + Math.sin(a) * r * 0.7).toFixed(1)}`;
				}).join(' ');
				return (
					<g key={b.k}>
						<polygon points={pts} fill={alea(b.k + 3) > 0.5 ? '#FFFFFF' : '#F1EAF8'} stroke={ENCRE} strokeWidth={4} strokeLinejoin="round" />
						<ellipse cx={b.x + b.r * 0.3} cy={b.y + b.r * 0.25} rx={b.r * 0.6} ry={b.r * 0.22} fill="#DCD0EC" opacity={0.7} />
					</g>
				);
			})}
		</g>
	);
};

/** Neige qui tombe doucement (surimpression). */
const Flocons: React.FC<{n?: number; vitesse?: number; t0: number}> = ({n = 30, vitesse = 1, t0}) => {
	const t = useAbs();
	return (
		<g>
			{Array.from({length: n}, (_, i) => {
				const x = ((alea(i) * 2200 + osc(t, 0.2, 30, i)) % 2000) - 40;
				const y = ((alea(i + 20) * 1100 + (t - t0) * (30 + alea(i + 5) * 40) * vitesse) % 1150) - 30;
				return <circle key={i} cx={x} cy={y} r={2 + alea(i + 9) * 4} fill="#fff" opacity={0.8} />;
			})}
		</g>
	);
};

/** Ciel de fin d'après-midi + montagnes lointaines. */
const CielSoir: React.FC<{id: string; nuit?: number}> = ({id, nuit = 0}) => (
	<g>
		<defs>
			<linearGradient id={`${id}c`} x1="0" y1="0" x2="0" y2="1">
				<stop offset="0%" stopColor={mix('#6B5BA8', '#1E2148', nuit)} />
				<stop offset="50%" stopColor={mix('#FF9F6B', '#6E4A8E', nuit)} />
				<stop offset="100%" stopColor={mix('#FFD9A8', '#B07AA8', nuit)} />
			</linearGradient>
		</defs>
		<rect x={-400} y={-400} width={2720} height={1900} fill={`url(#${id}c)`} />
		<circle cx={1560} cy={250 + nuit * 200} r={70} fill="#FFE7A3" opacity={1 - nuit} />
		<path d="M -300 420 L 120 230 L 330 340 L 560 180 L 820 360 L 1080 220 L 1340 380 L 1600 240 L 1880 400 L 2220 300 L 2220 700 L -300 700 Z" fill={mix('#B07AA8', '#4A3D7E', nuit)} stroke={ENCRE} strokeWidth={5} strokeLinejoin="round" />
		<path d="M 120 230 L 180 290 L 150 285 L 115 305 L 80 270 Z M 560 180 L 630 260 L 590 255 L 555 280 L 515 240 Z M 1080 220 L 1150 300 L 1110 295 L 1075 318 L 1035 280 Z M 1600 240 L 1665 312 L 1630 306 L 1596 330 L 1560 292 Z" fill="#FFE9E0" stroke={ENCRE} strokeWidth={4} strokeLinejoin="round" />
	</g>
);

// ——— Géométrie de la piste ———
const crete = (x: number) => 360 + x * 0.16;
const PIQUETS = Array.from({length: 8}, (_, k) => ({x: 840 + k * 90, y: 540 + k * 118, h: 70 * (0.6 + k * 0.14)}));
const FAILLE: [number, number][] = [
	[120, 470],
	[230, 492],
	[300, 478],
	[400, 505],
	[490, 496],
	[580, 522],
	[690, 516],
	[820, 545],
];
const PLAQUE = [...FAILLE, [920, 640] as [number, number], [890, 900] as [number, number], [130, 860] as [number, number], [70, 600] as [number, number]];
const GLISSE: [number, number] = [230, 300];
const CLARA_POS = {x: 470, y: 760, s: 0.32};

/** La piste rouge au soleil couchant ; `p` = avancement de l'avalanche (0 = rien, 1 = arrêtée), `faille` = 0..1. */
const Piste: React.FC<{faille?: number; p?: number; groupe?: 'calme' | 'peur'}> = ({faille = 0, p = 0, groupe = 'calme'}) => {
	const t = useAbs();
	const pts = (arr: [number, number][], dx = 0, dy = 0) => arr.map(([x, y]) => `${x + dx},${y + dy}`).join(' ');
	const dx = GLISSE[0] * p;
	const dy = GLISSE[1] * p;
	const enMouvement = p > 0 && p < 1;
	const peur = groupe === 'peur';
	const claraVisible = p < 0.25;
	const clara = (
		<Skieur
			{...CLARA_SKI}
			expression="neutre"
			regard={0}
			inclin={14}
			brasG={[0.05, -0.2]}
			brasD={[0.05, -0.2]}
			x={CLARA_POS.x}
			y={CLARA_POS.y}
			s={CLARA_POS.s}
			graine={31}
			skis="#FFD34D"
			batons={false}
		/>
	);
	return (
		<g>
			<CielSoir id="piste" />
			{/* versant enneigé */}
			<polygon points={`-300,${crete(-300)} 2220,${crete(2220)} 2220,1500 -300,1500`} fill="#FFF1EA" stroke={ENCRE} strokeWidth={5} strokeLinejoin="round" />
			<polygon points={`-300,${crete(-300) + 140} 2220,${crete(2220) + 90} 2220,${crete(2220) + 150} -300,${crete(-300) + 220}`} fill="#FBE0DC" opacity={0.7} />
			{/* piste damée */}
			<polygon points="820,520 1140,548 2220,1050 2220,1500 1480,1500" fill="#FCE9E4" />
			{Array.from({length: 9}, (_, k) => (
				<line key={k} x1={900 + k * 30} y1={560} x2={1500 + k * 90} y2={1500} stroke="#F3D6D2" strokeWidth={3} />
			))}
			{/* piquets rouges (bord de piste) */}
			{PIQUETS.map((q, k) => (
				<g key={k}>
					<rect x={q.x - 5 * (0.6 + k * 0.14)} y={q.y - q.h} width={10 * (0.6 + k * 0.14)} height={q.h} fill="#E5484D" stroke={ENCRE} strokeWidth={3} />
					<rect x={q.x - 5 * (0.6 + k * 0.14)} y={q.y - q.h * 0.62} width={10 * (0.6 + k * 0.14)} height={q.h * 0.18} fill="#FFFDF8" />
				</g>
			))}
			{/* Clara, au-dessus des piquets : devant la plaque tant qu'elle ne bouge pas */}
			{p <= 0 ? null : claraVisible ? clara : null}
			{/* lit de la plaque (mis à nu) puis la plaque qui glisse */}
			{p > 0 ? <polygon points={pts(PLAQUE)} fill="#E9DDEE" stroke={ENCRE} strokeWidth={4} strokeLinejoin="round" /> : null}
			{p < 1 ? (
				<g>
					<polygon points={pts(PLAQUE, dx, dy)} fill="#FFF1EA" stroke={faille > 0 ? ENCRE : 'none'} strokeWidth={faille > 0 ? 4 : 0} strokeLinejoin="round" opacity={p > 0 ? 1 : 0} />
					{enMouvement
						? Array.from({length: 14}, (_, i) => {
								const a = i / 13;
								const bx = 130 + a * 760 + dx + osc(t, 3, 10, i);
								const by = 860 + a * 40 + dy + osc(t, 4, 8, i + 3);
								return <circle key={i} cx={bx + (alea(i + 40) - 0.5) * 60} cy={by - alea(i + 50) * 70} r={30 + alea(i) * 60} fill="#FFFFFF" stroke={ENCRE} strokeWidth={4} />;
							})
						: null}
				</g>
			) : null}
			{p <= 0 ? clara : null}
			{/* la faille qui se dessine */}
			{faille > 0 ? (
				<polyline
					points={pts(FAILLE.slice(0, Math.max(2, Math.ceil(FAILLE.length * faille))))}
					fill="none"
					stroke={ENCRE}
					strokeWidth={7}
					strokeLinejoin="round"
					strokeLinecap="round"
				/>
			) : null}
			{/* nuage de poudreuse */}
			{enMouvement
				? Array.from({length: 18}, (_, i) => {
						const a = i / 17;
						const r = (60 + alea(i + 4) * 70) * (0.6 + p * 1.2);
						return <circle key={i} cx={110 + a * 820 + dx * 1.05} cy={780 + dy - alea(i + 7) * 160 - p * 80} r={r} fill="#FFFFFF" opacity={0.8 * Math.sin(p * Math.PI) + 0.1} />;
					})
				: null}
			{p >= 1 ? <Blocs x0={260} x1={1130} y0={840} y1={1180} n={46} graine={6} /> : null}
			{/* le groupe, en contrebas sur la piste */}
			<Skieur {...FIG_SKI} expression={peur ? 'surpris' : 'joie'} regard={-1} x={1240} y={940} s={0.4} graine={32} skis="#3A7FD8" />
			<Skieur {...LENA_SKI} expression={peur ? 'surpris' : 'neutre'} regard={peur ? -1 : 1} x={1370} y={990} s={0.42} graine={33} skis="#B79CF0" />
			<Skieur {...MONITEUR} expression={peur ? 'surpris' : 'joie'} regard={-1} brasD={peur ? [2.4, 0.3] : [0.3, 0.15]} x={1520} y={940} s={0.44} graine={34} parle={peur ? [] : [[460.9, 462.4]]} />
			<Skieur {...MAX_SKI} expression={peur ? 'surpris' : 'neutre'} regard={-1} x={1660} y={1010} s={0.48} graine={35} skis="#FF5A3C" />
			<Skieur {...SAMI_SKI} expression={peur ? 'surpris' : 'joie'} regard={-1} x={1810} y={970} s={0.45} graine={36} skis="#E5484D" />
		</g>
	);
};

// 1. Dernier jour : la piste rouge, la pause, Clara un peu plus haut.
const PisteSoir: React.FC = () => (
	<Scene fond="#FF9F6B">
		<Cadrages
			coupes={[
				[456.5, 980, 560, 1.0],
				[458.0, 1340, 420, 1.6],
				[459.0, 1080, 700, 1.9],
				[460.9, 1560, 820, 1.75],
				[462.6, 480, 660, 2.6],
				[464.4, 700, 660, 1.5],
			]}
		>
			<Piste />
			<Flocons n={20} vitesse={0.4} t0={456.5} />
			<Etiquette x={1150} y={470} texte="Piste rouge" vers={[1060, 620]} a={459.1} b={460.9} taille={26} />
			<Etiquette x={1520} y={600} texte="Moniteur" vers={[1520, 700]} a={461.0} b={462.6} taille={22} />
			<Etiquette x={470} y={520} texte="Clara" vers={[470, 590]} a={462.7} taille={18} fond={P.turquoise} />
			<Etiquette x={660} y={430} texte="Hors des piquets" vers={[560, 640]} a={464.5} taille={22} />
		</Cadrages>
		<Pilule x={960} y={120} texte="Dernier jour" a={456.6} b={458.0} fond={P.bleu} />
		<Pilule x={960} y={120} texte="Fin d'après-midi · 2 000 m" a={458.0} b={459.0} fond={P.bleu} taille={44} />
	</Scene>
);

// 2a. Un bruit sourd : Max lève la tête.
const BruitSourd: React.FC = () => {
	const t = useAbs();
	return (
		<Scene fond="#FFB07A">
			<CielSoir id="sourd" />
			<Cadrages coupes={[[467.3, 960, 560, 1.0], [468.4, 960, 470, 1.7]]} secousse={8 * (1 - entre(t, 467.4, 468.6))}>
				<PersoA {...MAX_SKI} expression="surpris" regard={-1} inclin={-6} x={960} y={500 + 462 * 2.7} s={2.7} graine={40} />
				<Traits x={960} y={480} r={330} n={8} a={467.4} ep={8} />
				</Cadrages>
			<Gras x={1500} y={260} texte="BOUM…" a={467.5} taille={90} rot={-8} c="#FFE9E0" />
		</Scene>
	);
};

// 2b. La plaque se fend, glisse huit secondes, puis le silence.
const Avalanche: React.FC = () => {
	const t = useAbs();
	const faille = entre(t, 469.4, 470.6, easeOut);
	const p = entre(t, 471.4, 476.6, (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2));
	const sec = t < 470.4 ? 6 * (t > 469.3 ? 1 : 0) : t < 471.4 ? 2 : t < 476.6 ? 14 * (1 - 0.6 * entre(t, 471.4, 476.6)) : 0;
	return (
		<Scene fond="#FF9F6B">
			<Cadrages
				coupes={[
					[469.3, 520, 540, 1.6],
					[471.4, 600, 620, 1.15],
					[472.4, 520, 700, 1.6],
					[474.1, 780, 700, 1.0],
					[475.9, 760, 720, 1.0],
					[477.5, 520, 900, 2.2],
					[479.7, 780, 740, 1.0],
				]}
				secousse={sec}
			>
				<Piste faille={faille} p={p} groupe={t > 469.6 ? 'peur' : 'calme'} />
				<Etiquette x={520} y={420} texte="La plaque" vers={[520, 560]} a={472.5} b={474.1} taille={30} fond="#E5484D" />
				<Etiquette x={520} y={780} texte="Clara ?" vers={[470, 880]} a={478.2} b={479.7} taille={26} fond={P.turquoise} />
			</Cadrages>
			<Pilule x={960} y={110} texte="8 secondes" a={475.9} b={478.5} fond="#E5484D" />
			{t > 476.6 ? <rect x={0} y={0} width={1920} height={1080} fill="#1E2148" opacity={0.12 * entre(t, 476.6, 479.7)} /> : null}
		</Scene>
	);
};

// 3. Le moniteur appelle les secours.
const Moniteur: React.FC = () => {
	const t = useAbs();
	const s = 1.15;
	const bras: [number, number] = [1.9, 1.74];
	const m = mains([0.3, 0.15], bras);
	const tel = [960 + m.d[0] * s, 1200 + m.d[1] * s];
	return (
		<Scene fond="#FFB07A">
			<Cadrages coupes={[[481.5, 960, 560, 1.0], [482.4, 1020, 640, 1.8]]}>
				<CielSoir id="moni" nuit={0.15} />
				<rect x={-300} y={700} width={2520} height={800} fill="#FFF1EA" />
				<line x1={-300} x2={2220} y1={700} y2={700} stroke={ENCRE} strokeWidth={5} />
				<Blocs x0={-100} x1={2020} y0={700} y1={900} n={40} graine={9} taille={0.8} />
				<Skieur {...LENA_SKI} expression="timide" regard={1} x={420} y={1000} s={0.6} graine={41} batons={false} />
				<Skieur {...FIG_SKI} expression="surpris" regard={-1} x={1520} y={980} s={0.58} graine={42} batons={false} />
				<PersoA {...MONITEUR} expression="timide" regard={1} brasD={bras} x={960} y={1200} s={s} graine={43} parle={[[481.6, 486.3]]} />
				<g transform={`translate(${tel[0]} ${tel[1] - 10}) rotate(14)`}>
					<rect x={-18} y={-44} width={36} height={78} rx={8} fill={ENCRE} />
						<rect x={-13} y={-37} width={26} height={60} rx={4} fill="#9AD4FF" />
					</g>
					<Etiquette x={960} y={420} texte="Moniteur" vers={[960, 520]} a={481.6} b={482.4} taille={30} />
					</Cadrages>
			<Pilule x={960} y={110} texte="Secours : 15 min, au mieux" a={481.7} taille={44} fond="#E5484D" />
		</Scene>
	);
};

// 4. La courbe de survie sous une avalanche.
const Courbe: React.FC = () => {
	const t = useAbs();
	const {W, H, vertical} = useCadre();
	const gx = vertical ? 110 : 160;
	const gw = vertical ? W - 180 : 1100;
	const gy = vertical ? 330 : 230;
	const gh = vertical ? 620 : 620;
	const X = (min: number) => gx + (min / 40) * gw;
	const Y = (pct: number) => gy + gh - (pct / 100) * gh;
	const pts: [number, number][] = [
		[0, 93],
		[5, 92.5],
		[10, 91.5],
		[15, 90],
		[18, 84],
		[22, 68],
		[27, 49],
		[31, 39],
		[35, 34],
		[40, 31],
	];
	const prog = entre(t, 489.9, 495.0, (x) => x);
	const nb = Math.max(2, Math.ceil(pts.length * prog));
	const d = pts
		.slice(0, nb)
		.map(([m, p], i) => `${i ? 'L' : 'M'} ${X(m).toFixed(1)} ${Y(p).toFixed(1)}`)
		.join(' ');
	const vert = vis(t, 489.8);
	const tiers = vis(t, 493.4);
	const det = 0; // le détecteur barré a son propre carton (CartonDetecteur)
	return (
		<Toile fond={P.creme}>
			<Reel x={vertical ? 60 : 160} y={vertical ? 50 : 70} source="médecins suisses, 1994-2024" a={489.9} taille={vertical ? 30 : 34} />
			{/* zone des 15 premières minutes */}
			<rect x={X(0)} y={gy} width={(X(15) - X(0)) * vert} height={gh} fill="#2FB36A" opacity={0.16} />
			{/* axes */}
			<line x1={gx} y1={gy + gh} x2={gx + gw} y2={gy + gh} stroke={ENCRE} strokeWidth={6} strokeLinecap="round" />
			<line x1={gx} y1={gy} x2={gx} y2={gy + gh} stroke={ENCRE} strokeWidth={6} strokeLinecap="round" />
			{[0, 15, 35].map((m) => (
				<g key={m}>
					<line x1={X(m)} y1={gy + gh} x2={X(m)} y2={gy + gh + 16} stroke={ENCRE} strokeWidth={5} />
					<text x={X(m)} y={gy + gh + 58} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={vertical ? 34 : 38} fill={ENCRE}>
						{m} min
					</text>
				</g>
			))}
			<text x={gx + gw} y={gy + gh + (vertical ? 110 : 112)} textAnchor="end" fontFamily={POLICE} fontWeight={600} fontSize={vertical ? 30 : 32} fill={P.encreDouce}>
				temps passé sous la neige
			</text>
			<text x={gx + 20} y={gy - 24} fontFamily={POLICE} fontWeight={600} fontSize={vertical ? 30 : 32} fill={P.encreDouce}>
				chances de survie
			</text>
			<path d={d} fill="none" stroke={ENCRE} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
			<path d={d} fill="none" stroke={P.rose} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
			{vert > 0.01 ? (
				<g transform={`translate(${X(7.5)} ${Y(93) + 90}) scale(${vert})`}>
					<text textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={vertical ? 46 : 52} fill="#1F8A4C">
						+ de 9 sur 10
					</text>
				</g>
			) : null}
			{tiers > 0.01 ? (
				<g>
					<circle cx={X(35)} cy={Y(34)} r={22 * tiers} fill={P.rose} stroke={ENCRE} strokeWidth={6} />
					<g transform={`translate(${X(35) - 90} ${Y(34) + 95}) scale(${tiers})`}>
						<text textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={vertical ? 46 : 52} fill="#C2253F">
							≈ 1 sur 3
						</text>
					</g>
				</g>
			) : null}
			{/* pas de détecteur */}
			{det > 0.01 ? (
				<g transform={`translate(${vertical ? W / 2 : 1560} ${vertical ? 1320 : 560}) scale(${det * (vertical ? 0.72 : 1)})`}>
					<rect x={-90} y={-130} width={180} height={260} rx={30} fill="#FFD34D" stroke={ENCRE} strokeWidth={7} />
					<rect x={-60} y={-95} width={120} height={80} rx={10} fill="#2F5D50" stroke={ENCRE} strokeWidth={5} />
					<circle cx={0} cy={50} r={34} fill="#E5484D" stroke={ENCRE} strokeWidth={5} />
					<path d="M -120 -150 L 120 150 M 120 -150 L -120 150" stroke="#E5484D" strokeWidth={22} strokeLinecap="round" />
					<path d="M -120 -150 L 120 150 M 120 -150 L -120 150" stroke={ENCRE} strokeWidth={6} strokeLinecap="round" opacity={0.6} />
					<text y={210} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={44} fill={ENCRE}>
						aucun détecteur
					</text>
				</g>
			) : null}
		</Toile>
	);
};

// 5. Tout le monde fouille au hasard ; toi, tu cherches autre chose.
const Fouille: React.FC = () => {
	const t = useAbs();
	const cherche = t >= 502.2;
	const fouilleur = (p: PersoAProps, x: number, y: number, s: number, g: number) => (
		<g>
			<Skieur {...p} expression="timide" regard={osc(t, 0.4, 1, g)} brasG={[0.5 + osc(t, 1.3, 0.25, g), -0.6]} brasD={[0.5 + osc(t, 1.3, 0.25, g + 0.5), -0.6]} inclin={10} x={x} y={y} s={s} graine={g} />
			<Gras x={x + 40 * s} y={y - 800 * s} texte="?" a={500.7 + (g % 3) * 0.3} taille={110 * s} c={P.papier} />
		</g>
	);
	return (
		<Scene fond="#E89A8A">
			<Cadrages coupes={[[498.9, 960, 560, 1.0], [500.5, 640, 780, 1.55], [501.3, 400, 760, 2.4], [502.2, 1480, 600, 1.35], [503.0, 1480, 660, 2.6], [504.2, 1480, 560, 1.35]]}>
				<CielSoir id="fouille" nuit={0.3} />
				<rect x={-300} y={640} width={2520} height={900} fill="#FFF1EA" />
				<Blocs x0={-100} x1={2020} y0={640} y1={1100} n={60} graine={11} />
				{fouilleur(LENA_SKI, 380, 960, 0.6, 51)}
				{fouilleur(MONITEUR, 700, 900, 0.55, 52)}
				{fouilleur(FIG_SKI, 1020, 990, 0.62, 53)}
				{fouilleur(SAMI_SKI, 260, 860, 0.48, 54)}
				<Skieur {...MAX_SKI} expression={cherche ? 'surpris' : 'timide'} regard={cherche ? osc(t, 0.5, 1) : -1} x={1480} y={1000} s={0.75} graine={55} />
				{cherche ? (
					<g>
						<circle cx={1480 - 40 * 0.75} cy={1000 - 460 * 0.75} r={70 + 20 * Math.sin(t * 5)} fill="none" stroke={P.rose} strokeWidth={6} opacity={0.7} />
						<circle cx={1480 + 40 * 0.75} cy={1000 - 460 * 0.75} r={70 + 20 * Math.sin(t * 5 + 1)} fill="none" stroke={P.rose} strokeWidth={6} opacity={0.7} />
					</g>
				) : null}
				<Gras x={1480} y={330} texte="Rien." a={504.2} taille={80} c="#FFE9E0" />
				<Etiquette x={960} y={300} texte="Aucun détecteur" a={498.9} b={500.5} taille={40} fond="#E5484D" />
				<Etiquette x={640} y={560} texte="Au hasard" a={500.6} b={502.2} taille={30} />
				</Cadrages>
		</Scene>
	);
};

// 6. Vue subjective : un minuscule point rose qui clignote, vingt mètres plus bas.
const VueSubjective: React.FC = () => {
	const t = useAbs();
	const clig = 0.45 + 0.55 * Math.abs(Math.sin(t * (t > 512.6 ? 3.4 : 2.2)));
	const plein = t < 513.6 ? 0.22 : 0.22 - 0.12 * entre(t, 513.6, 514.5);
	return (
		<Scene fond="#F6EBF2">
			<defs>
				<radialGradient id="pov6" cx="50%" cy="50%" r="72%">
					<stop offset="58%" stopColor="#1E2148" stopOpacity={0} />
					<stop offset="100%" stopColor="#1E2148" stopOpacity={0.55} />
				</radialGradient>
			</defs>
			<Cadrages
				coupes={[
					[504.9, 620, 520, 1.25],
					[506.4, 1300, 520, 1.25],
					[507.3, 900, 600, 1.25],
					[508.6, 990, 780, 1.7],
					[510.4, 990, 800, 2.8],
					[512.6, 990, 808, 4.2],
				]}
			>
				<CielSoir id="pov" nuit={0.35} />
				<rect x={-300} y={420} width={2520} height={1100} fill="#FFF1EA" />
				<Blocs x0={-200} x1={2120} y0={420} y1={1180} n={110} graine={14} taille={0.9} />
				<circle cx={990} cy={812} r={36} fill={P.rose} opacity={0.45 * clig} />
				<g opacity={0.35 + 0.65 * clig}>
					<path transform="translate(990 812) scale(0.22)" d={COEUR_D} fill="#FFE3EE" stroke={ENCRE} strokeWidth={10} />
					<clipPath id="pov6k">
						<path transform="translate(990 812) scale(0.22)" d={COEUR_D} />
					</clipPath>
					<rect x={960} y={812 + 8.4 - 19.8 * plein} width={60} height={30} fill={P.rose} clipPath="url(#pov6k)" />
				</g>
				<path d="M 966 826 Q 990 818 1014 826" stroke="#FFF1EA" strokeWidth={5} fill="none" strokeLinecap="round" />
				<Etiquette x={990} y={740} texte="Un cœur" vers={[990, 795]} a={510.5} b={512.6} taille={14} fond={P.rose} />
				</Cadrages>
			<rect x={-200} y={-200} width={2320} height={1480} fill="url(#pov6)" />
			<Gras x={960} y={150} texte="20 m plus bas" a={505.2} b={509.4} taille={70} c="#FFE9E0" />
		</Scene>
	);
};

// 7. « Sami ! Ici ! » — Sami fonce.
const Cri: React.FC = () => {
	const t = useAbs();
	const fonce = entre(t, 519.0, 520.8, easeIn);
	const sx = 520 + fonce * 420;
	const ss = 0.62 + fonce * 0.2;
	return (
		<Scene fond="#E89A8A">
			<Cadrages coupes={[[514.6, 1100, 560, 1.15], [515.6, 1200, 500, 1.3], [519.0, 980, 560, 1.0], [520.3, 900, 700, 1.6]]}>
				<CielSoir id="cri" nuit={0.35} />
				<rect x={-300} y={660} width={2520} height={900} fill="#FFF1EA" />
				<Blocs x0={-100} x1={2020} y0={660} y1={1000} n={50} graine={17} />
				<g transform={`translate(${-fonce * 40} 0)`}>
					<Skieur
						{...SAMI_SKI}
						expression={t < 517.4 ? 'timide' : 'surpris'}
						regard={1}
						x={sx}
						y={1000 + fonce * 40}
						s={ss}
						graine={61}
						brasG={t > 519 ? [0.9, 0.3] : [0.3, 0.15]}
						brasD={t > 519 ? [0.9, 0.3] : [0.3, 0.15]}
					/>
					{t > 519.2 ? (
						<g stroke={ENCRE} strokeWidth={7} strokeLinecap="round">
							{[0, 1, 2].map((k) => (
								<line key={k} x1={sx - 200 - k * 20} y1={1000 - 420 * ss + k * 90} x2={sx - 320 - k * 20} y2={1000 - 420 * ss + k * 90} />
							))}
						</g>
					) : null}
				</g>
				<Skieur {...MAX_SKI} expression="surpris" regard={-1} brasG={[2.6, 0.3]} brasD={[0.4, 0.15]} x={1360} y={1060} s={0.95} graine={62} parle={[[515.6, 517.0]]} />
				<Traits x={1360} y={1060 - 462 * 0.95} r={170} n={8} a={515.6} b={517.2} />
				<Bulle x={1360} y={180} texte="Sami ! Ici !" a={515.6} b={518.8} qx={1330} qy={500} taille={70} />
				<Etiquette x={sx} y={1000 - 560 * ss} texte="Sami" a={519.0} b={520.3} taille={30} fond={P.bleu} />
				</Cadrages>
		</Scene>
	);
};

/** Max et Sami qui creusent derrière un tas de neige ; `rythme` accélère les bras. */
const Creuser: React.FC<{proche?: boolean}> = ({proche}) => {
	const t = useAbs();
	const r = proche ? 2.6 : 2.0;
	const bras = (ph: number): [number, number] => [0.6 + 0.5 * Math.max(0, Math.sin(t * r * Math.PI * 2 + ph)), -1.1 + 0.5 * Math.sin(t * r * Math.PI * 2 + ph)];
	return (
		<g>
			<CielSoir id={proche ? 'creuse2' : 'creuse'} nuit={0.4} />
			<rect x={-300} y={600} width={2520} height={900} fill="#FFF1EA" />
			<Blocs x0={-100} x1={2020} y0={600} y1={820} n={40} graine={19} taille={0.8} />
			<PersoA {...SAMI_SKI} expression="timide" regard={1} brasG={bras(0)} brasD={bras(Math.PI)} inclin={12} x={720} y={1080} s={0.95} graine={71} />
			<PersoA {...MAX_SKI} expression="timide" regard={-1} brasG={bras(Math.PI / 2)} brasD={bras((3 * Math.PI) / 2)} inclin={-12} x={1200} y={1080} s={0.95} graine={72} />
			{/* tas de neige devant eux */}
			<path d="M -300 1500 L -300 1020 Q 300 900 960 930 Q 1600 900 2220 1020 L 2220 1500 Z" fill="#FFFFFF" stroke={ENCRE} strokeWidth={6} strokeLinejoin="round" />
			<ellipse cx={960} cy={965} rx={260} ry={40} fill="#DCD0EC" />
			{/* neige qui gicle */}
			{Array.from({length: 22}, (_, i) => {
				const per = 0.7 + alea(i) * 0.4;
				const ph = ((t + alea(i + 3) * per) % per) / per;
				const dir = i % 2 ? 1 : -1;
				const x = 960 + dir * (60 + ph * (260 + alea(i + 5) * 300));
				const y = 950 - Math.sin(ph * Math.PI) * (260 + alea(i + 8) * 200);
				return <circle key={i} cx={x} cy={y} r={10 + alea(i + 11) * 16} fill="#FFFFFF" stroke={ENCRE} strokeWidth={3} opacity={1 - ph * 0.5} />;
			})}
		</g>
	);
};

// 8a. Ils creusent.
const Creusent: React.FC = () => (
	<Scene fond="#D98A8A">
		<Cadrages coupes={[[521.3, 960, 600, 1.05], [522.6, 1200, 700, 1.8], [523.4, 720, 700, 1.8]]}>
			<Creuser />
			<Etiquette x={960} y={300} texte="Avec les mains" a={521.5} b={522.6} taille={36} />
		</Cadrages>
	</Scene>
);

// 8b. La neige d'avalanche durcit comme du béton.
const Beton: React.FC = () => {
	const t = useAbs();
	const {W, H, vertical} = useCadre();
	const k = entre(t, 525.3, 526.6);
	const y = vertical ? 430 : H / 2 + 10;
	const xa = vertical ? W / 2 : 520;
	const xb = vertical ? W / 2 : 1420;
	const yb = vertical ? 1080 : y;
	return (
		<Toile fond="#E7EEF8">
			<Reel x={vertical ? 60 : 160} y={vertical ? 50 : 70} source="Utah Avalanche Center" a={524.6} taille={vertical ? 30 : 34} />
			{/* flocon */}
			<g transform={`translate(${xa} ${y}) scale(${pop(t, 524.4, 0.4) * (vertical ? 1.05 : 1.45)}) rotate(${t * 20})`}>
				{[0, 1, 2, 3, 4, 5].map((i) => (
					<g key={i} transform={`rotate(${i * 60})`}>
						<line x1={0} y1={0} x2={0} y2={-150} stroke={ENCRE} strokeWidth={22} strokeLinecap="round" />
						<line x1={0} y1={0} x2={0} y2={-150} stroke="#FFFFFF" strokeWidth={12} strokeLinecap="round" />
						<path d="M -40 -110 L 0 -80 L 40 -110" stroke={ENCRE} strokeWidth={10} fill="none" strokeLinecap="round" />
					</g>
				))}
			</g>
			{/* flèche */}
			<Gras x={xa} y={y + (vertical ? 215 : 330)} texte="neige d'avalanche" a={524.6} taille={vertical ? 52 : 60} />
			<Gras x={xb} y={yb + (vertical ? 250 : 330)} texte="une fois arrêtée" a={526.4} taille={vertical ? 52 : 60} c={P.moutarde} />
			<g opacity={k} transform={vertical ? `translate(${W / 2} 790) rotate(90) scale(1.2)` : `translate(${(xa + xb) / 2} ${y}) scale(1.6)`}>
				<path d="M -90 0 L 70 0 M 30 -40 L 80 0 L 30 40" stroke={ENCRE} strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" />
			</g>
			{/* bloc de béton */}
			<g transform={`translate(${xb} ${yb}) scale(${pop(t, 526.2, 0.4) * (vertical ? 1.05 : 1.4)})`}>
				<rect x={-180} y={-150} width={360} height={300} rx={18} fill="#A7AAB8" stroke={ENCRE} strokeWidth={8} />
				{Array.from({length: 14}, (_, i) => (
					<circle key={i} cx={-150 + alea(i) * 300} cy={-120 + alea(i + 30) * 240} r={5 + alea(i + 60) * 8} fill="#8A8D9C" />
				))}
				<text y={20} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={68} fill={P.papier} stroke={ENCRE} strokeWidth={10} paintOrder="stroke fill">
					BÉTON
				</text>
			</g>
		</Toile>
	);
};

// 8c. Seul, on ne s'en sort presque jamais : il faut que quelqu'un creuse.
const CreusentFort: React.FC = () => (
	<Scene fond="#D98A8A">
		<Cadrages coupes={[[528.2, 960, 640, 1.3], [530.6, 960, 700, 1.9]]} secousse={2}>
			<Creuser proche />
		</Cadrages>
		<Pilule x={960} y={110} texte="Seul : presque jamais" a={528.3} b={530.5} fond={P.bleu} />
		<Pilule x={960} y={110} texte="Il faut que quelqu'un creuse" a={530.6} fond="#E5484D" />
	</Scene>
);

// 9. Onze minutes.
const Onze: React.FC = () => {
	const t = useAbs();
	const {W, H, vertical} = useCadre();
	const k = pop(t, 532.4, 0.3);
	return (
		<Toile fond={ENCRE}>
			<circle cx={W / 2} cy={H / 2} r={(vertical ? 380 : 400) * k} fill="none" stroke="#E5484D" strokeWidth={18} strokeDasharray={`${entre(t, 532.4, 533.6) * 2500} 4000`} transform={`rotate(-90 ${W / 2} ${H / 2})`} />
			<text x={W / 2} y={H / 2 + 80} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={(vertical ? 220 : 260) * k} fill={P.papier} style={{fontVariantNumeric: 'tabular-nums'}}>
				11:00
			</text>
		</Toile>
	);
};

// 10. Un gant, une manche, le visage de Clara. Elle tousse. Elle respire. Son cœur se rallume.
const Decouverte: React.FC = () => {
	const t = useAbs();
	const s = 1.5;
	const pieds = 1253;
	const reveil = entre(t, 540.2, 542.0);
	const tousse = t >= 540.2 && t < 541.1;
	const peau = mix('#E4E2F0', CLARA.peau ?? '#f6d9c4', reveil);
	const gant = pop(t, 533.7, 0.35);
	const manche = entre(t, 534.7, 535.4, easeOut);
	const coeur = t < 542.6 ? 0.06 : 0.06 + 0.3 * entre(t, 542.6, 543.6);
	return (
		<Scene fond="#C9B3D6">
			<Cadrages
				coupes={[
					[533.7, 1230, 780, 2.2],
					[534.7, 1160, 780, 1.4],
					[535.7, 960, 560, 1.7],
					[537.8, 960, 650, 2.6],
					[540.2, 960, 600, 1.18],
					[542.4, 960, 520, 1.0],
					[544.2, 960, 220, 2.2],
				]}
				secousse={tousse ? 5 : 0}
			>
				<rect x={-400} y={-400} width={2720} height={1900} fill="#8E7AA8" />
				<g opacity={entre(t, 535.5, 536.3)}>
					<PersoA
						{...CLARA_SKI}
						accessoires={['lunettes']}
						peau={peau}
						expression={tousse ? 'surpris' : t >= 541.1 ? 'reveur' : 'reveur'}
						yeuxFermes={t < 540.2}
						regard={0}
						inclin={-8 + osc(t, 0.3, 2)}
						x={960}
						y={pieds + (tousse ? osc(t, 7, 8) : 0)}
						s={s}
						graine={81}
						immobile
					/>
					{/* poche d'air devant la bouche */}
					<ellipse cx={960} cy={pieds - 400 * s} rx={70 - 25 * reveil} ry={34 - 12 * reveil} fill="#3A3D6E" opacity={0.75 - 0.5 * reveil} />
				</g>
				{/* la neige autour (trou) */}
				<path
					fillRule="evenodd"
					d={`M -400 -400 H 2320 V 1500 H -400 Z M ${960 - 250} ${pieds - 462 * s} a 250 ${235} 0 1 0 500 0 a 250 235 0 1 0 -500 0 Z`}
					fill="#FFF6F2"
					stroke={ENCRE}
					strokeWidth={7}
				/>
				<ellipse cx={960} cy={pieds - 462 * s} rx={255} ry={240} fill="#FFF6F2" opacity={1 - entre(t, 535.4, 536.0)} />
				<Blocs x0={-200} x1={2120} y0={-60} y1={140} n={30} graine={23} taille={1.2} />
				<Blocs x0={-200} x1={500} y0={300} y1={1100} n={14} graine={24} taille={1.2} />
				<Blocs x0={1420} x1={2120} y0={300} y1={1100} n={14} graine={25} taille={1.2} />
				{/* gant puis manche qui sortent de la neige */}
				<g transform={`translate(${1230} ${790})`}>
					<rect x={-40} y={-10} width={80} height={170 * manche} rx={30} fill="#2FB3A6" stroke={ENCRE} strokeWidth={7} transform="rotate(-25)" />
					<g transform={`scale(${gant}) rotate(-25)`}>
						<path d="M -46 10 Q -56 -60 -10 -70 Q 34 -74 44 -20 L 50 -40 Q 66 -40 60 -10 L 46 20 Z" fill="#1F8A80" stroke={ENCRE} strokeWidth={7} strokeLinejoin="round" />
					</g>
				</g>
				{/* les gants de Max et Sami qui dégagent */}
				{[0, 1].map((k) => {
					const x = k ? 1310 + osc(t, 2.4, 30) : 610 + osc(t, 2.4, 30, 0.5);
					const y = 880 + osc(t, 2.4, 24, k * 0.3);
					return <ellipse key={k} cx={x} cy={y} rx={46} ry={38} fill={k ? '#FF5A3C' : '#E5484D'} stroke={ENCRE} strokeWidth={6} opacity={t > 535.5 && t < 541 ? 1 : 0} />;
				})}
				{/* buée de respiration */}
				{t > 541.2
					? [0, 1, 2].map((k) => {
							const ph = ((t - 541.2) / 1.4 + k / 3) % 1;
							return <circle key={k} cx={960 + 40 + ph * 90} cy={pieds - 400 * s - ph * 80} r={14 + ph * 26} fill="#FFFFFF" opacity={0.75 * (1 - ph)} />;
						})
					: null}
				<CoeurA x={960} y={pieds - 712 * s} s={s * 1.1} plein={coeur} pulse={t > 542.6 ? 1 : 0.2} eclat={entre(t, 542.6, 543.4) * (1 - entre(t, 544.5, 545.7) * 0.5)} />
				{t > 542.6 ? <Etincelle x={960 - 170} y={pieds - 712 * s - 40} a={542.9} /> : null}
				{t > 542.6 ? <Etincelle x={960 + 170} y={pieds - 712 * s + 20} a={543.1} r={20} /> : null}
				<Etiquette x={960} y={300} texte="Clara" a={535.8} b={537.8} taille={30} fond={P.turquoise} />
				<Etiquette x={1130} y={620} texte="Poche d'air" vers={[1010, 650]} a={538.0} b={540.2} taille={18} />
				</Cadrages>
			<Gras x={960} y={140} texte="Un gant." a={533.7} b={534.7} taille={80} c="#FFE9E0" />
			<Gras x={960} y={140} texte="Une manche." a={534.7} b={535.7} taille={80} c="#FFE9E0" />
			<Gras x={1450} y={760} texte="Kof ! Kof !" a={540.2} b={541.6} taille={70} rot={-8} c="#FFE9E0" />
		</Scene>
	);
};

// 11. L'hélicoptère ; Sami s'effondre dans la neige à côté de toi.
const Helico: React.FC = () => {
	const t = useAbs();
	const hx = kf(t, [[545.7, 2300], [548.5, 1560]]);
	const hy = 230 + osc(t, 0.5, 14);
	const chute = entre(t, 547.2, 547.9, easeIn);
	const rit = t >= 553.9;
	const tape = t >= 555.5 && t < 556.4;
	const sS = 0.95;
	const sM = 0.95;
	const xS = 720;
	const xM = 1120;
	const yS = 1240 - 200 * (1 - chute);
	return (
		<Scene fond="#B07AA8">
			<Cadrages coupes={[[545.7, 1200, 480, 1.0], [547.2, 940, 640, 1.25], [549.3, 740, 760, 1.9], [550.5, 900, 560, 1.0], [552.6, 1000, 560, 1.15], [555.1, 920, 640, 1.35], [556.7, 1100, 380, 1.6]]}>
				<CielSoir id="helico" nuit={0.55} />
				<rect x={-300} y={720} width={2520} height={900} fill="#FFF1EA" />
				<line x1={-300} x2={2220} y1={720} y2={720} stroke={ENCRE} strokeWidth={5} />
				<Blocs x0={-100} x1={2020} y0={720} y1={860} n={34} graine={27} taille={0.7} />
				{/* Clara sur le brancard, couverture de survie */}
				<g transform="translate(330 820)">
					<rect x={-150} y={-40} width={300} height={70} rx={30} fill="#FFC83D" stroke={ENCRE} strokeWidth={5} />
					{[0, 1, 2, 3].map((k) => (
						<path key={k} d={`M ${-120 + k * 70} -30 l 30 50`} stroke="#FFE7A3" strokeWidth={8} strokeLinecap="round" />
					))}
					<circle cx={-160} cy={-20} r={34} fill={CLARA.peau} stroke={ENCRE} strokeWidth={5} />
					<path d="M -196 -26 Q -190 -66 -150 -60 Q -126 -56 -128 -30" fill={CLARA.cheveux} stroke={ENCRE} strokeWidth={5} />
				</g>
				{/* hélicoptère */}
				<g transform={`translate(${hx} ${hy})`}>
					<rect x={-10} y={-108} width={20} height={40} fill={ENCRE} />
					<ellipse cx={0} cy={-110} rx={260 * Math.abs(Math.sin(t * 40))} ry={10} fill={ENCRE} opacity={0.8} />
					<path d="M 60 -10 L 300 -30 L 320 -70 L 340 -70 L 330 10 L 80 30 Z" fill="#E5484D" stroke={ENCRE} strokeWidth={6} strokeLinejoin="round" />
					<ellipse cx={0} cy={0} rx={130} ry={74} fill="#E5484D" stroke={ENCRE} strokeWidth={7} />
					<path d="M -110 -20 Q -100 -60 -40 -62 L -30 0 L -118 4 Z" fill="#9AD4FF" stroke={ENCRE} strokeWidth={5} />
					<rect x={-20} y={-36} width={70} height={40} rx={8} fill="#FFFDF8" stroke={ENCRE} strokeWidth={4} />
					<path d="M -11 -16 h 22 M 0 -27 v 22" stroke="#E5484D" strokeWidth={6} />
					<path d="M -90 74 L -110 100 L 110 100 M 60 74 L 80 100" stroke={ENCRE} strokeWidth={8} fill="none" strokeLinecap="round" />
				</g>
				{/* Max assis, Sami qui s'effondre à côté */}
				<PersoA {...SAMI_SKI} expression={rit ? 'joie' : chute < 1 ? 'surpris' : 'timide'} regard={1} brasD={tape ? [2.1, -0.5] : [0.4, 0.2]} inclin={rit ? osc(t, 3, 5) : 0} x={xS} y={yS} s={sS} graine={91} parle={[[550.5, 552.4]]} />
				<PersoA {...MAX_SKI} expression={rit ? 'joie' : 'timide'} regard={-1} x={xM} y={1240} s={sM} graine={92} parle={[[552.6, 553.6]]} />
				<path d="M -300 1500 L -300 1010 Q 400 940 960 970 Q 1500 940 2220 1010 L 2220 1500 Z" fill="#FFFFFF" stroke={ENCRE} strokeWidth={6} strokeLinejoin="round" />
				{chute >= 1 && t < 548.5 ? <Traits x={xS} y={1000} r={150} n={7} a={547.9} b={548.6} /> : null}
				{tape ? <Traits x={xM - 70 * sM} y={1240 - 380 * sM} r={50} n={6} a={555.6} b={556.3} ep={5} /> : null}
				<Bulle x={880} y={200} texte="T'as un détecteur dans le cerveau, ou quoi ?" a={550.5} b={552.5} qx={xS + 20} qy={1240 - 560 * sS} n={18} />
				<Bulle x={1000} y={230} texte="Un truc comme ça." a={552.6} b={554.2} qx={xM - 20} qy={1240 - 560 * sM} />
				{/* photo de CP */}
				{t >= 556.6 ? (
					<g transform={`translate(1150 300) rotate(6) scale(${pop(t, 556.7, 0.4)})`}>
						<rect x={-170} y={-150} width={340} height={320} fill={P.papier} stroke={ENCRE} strokeWidth={6} />
						<clipPath id="photocp">
							<rect x={-145} y={-125} width={290} height={230} />
						</clipPath>
						<rect x={-145} y={-125} width={290} height={230} fill="#9AD4FF" />
						<g clipPath="url(#photocp)">
							<rect x={-145} y={60} width={290} height={60} fill="#7CCB7A" />
							<PersoA {...SAMI} accessoires={[]} expression="joie" regard={1} brasD={[2.3, 0.4]} x={-60} y={150} s={0.34} immobile />
							<PersoA {...MAX} accessoires={[]} expression="joie" regard={-1} brasG={[2.3, 0.4]} x={60} y={150} s={0.34} immobile />
						</g>
						<text y={150} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={34} fill={ENCRE}>
							CP
						</text>
					</g>
					) : null}
					<Etiquette x={1560} y={110} texte="Secours" a={545.9} b={547.2} taille={30} fond="#E5484D" />
					<Etiquette x={330} y={700} texte="Clara" vers={[330, 790]} a={547.3} b={549.3} taille={26} fond={P.turquoise} />
					</Cadrages>
					</Scene>
					);
					};

					// 12. Le chalet : « Toi aussi, t'en as un, maintenant. » — « Depuis la sixième. »
const Chalet: React.FC = () => {
	const t = useAbs();
	const xC = 740;
	const xM = 1180;
	const s = 0.95;
	const yP = 1090;
	const regardeHaut = t >= 562.3;
	const sourit = t >= 565.8;
	const fige = t >= 569.5 && t < 570.5;
	const flamme = (k: number) => 1 + osc(t, 2.2 + k * 0.7, 0.12, k);
	const lueur = 0.18 + 0.05 * Math.sin(t * 7) + 0.03 * Math.sin(t * 13);
	return (
		<Scene fond="#7A4A2A">
			<Cadrages
				coupes={[
					[558.0, 900, 560, 1.0],
					[559.1, 960, 620, 1.35],
					[560.7, 740, 640, 1.9],
					[565.8, 960, 580, 1.25],
					[567.1, 1180, 380, 1.6],
					[569.5, 1180, 640, 2.3],
					[573.6, 960, 540, 1.15],
				]}
			>
				{/* murs en planches */}
				<rect x={-400} y={-400} width={2720} height={1900} fill="#C98A55" />
				{Array.from({length: 16}, (_, k) => (
					<line key={k} x1={-400} x2={2320} y1={-40 + k * 70} y2={-40 + k * 70} stroke="#A86E3E" strokeWidth={5} />
				))}
				{/* fenêtre : la nuit, la neige */}
				<g>
					<rect x={1380} y={90} width={360} height={300} rx={10} fill="#2A2A6E" stroke={ENCRE} strokeWidth={8} />
					<line x1={1560} x2={1560} y1={90} y2={390} stroke={ENCRE} strokeWidth={8} />
					<line x1={1380} x2={1740} y1={240} y2={240} stroke={ENCRE} strokeWidth={8} />
					{Array.from({length: 12}, (_, k) => (
						<circle key={k} cx={1395 + ((alea(k) * 330 + osc(t, 0.2, 10, k)) % 330)} cy={100 + ((alea(k + 4) * 280 + (t - 558) * 25) % 280)} r={4} fill="#fff" />
					))}
				</g>
				{/* cheminée */}
				<g>
					<rect x={40} y={180} width={420} height={760} fill="#8A8D9C" stroke={ENCRE} strokeWidth={7} />
					{Array.from({length: 9}, (_, k) => (
						<line key={k} x1={40} x2={460} y1={260 + k * 80} y2={260 + k * 80} stroke="#6E7080" strokeWidth={4} />
					))}
					<rect x={10} y={150} width={480} height={50} fill="#6E4A2E" stroke={ENCRE} strokeWidth={7} />
					<path d="M 110 940 L 110 640 Q 250 540 390 640 L 390 940 Z" fill="#2B1D3A" stroke={ENCRE} strokeWidth={7} />
					{[0, 1, 2].map((k) => (
						<path
							key={k}
							transform={`translate(${200 + k * 50} 930) scale(${0.8 + k * 0.1} ${flamme(k) * (0.8 + k * 0.1)})`}
							d="M -50 0 Q -60 -90 -10 -170 Q 0 -110 20 -120 Q 60 -60 50 0 Z"
							fill={k === 1 ? '#FFC83D' : '#FF8A3D'}
							stroke={ENCRE}
							strokeWidth={5}
							strokeLinejoin="round"
						/>
					))}
					<rect x={130} y={920} width={240} height={26} rx={10} fill="#6E4A2E" stroke={ENCRE} strokeWidth={5} />
				</g>
				{/* dossier du canapé */}
				<rect x={520} y={640} width={900} height={300} rx={60} fill="#E5484D" stroke={ENCRE} strokeWidth={7} />
				{/* Clara dans sa couverture, Max à côté */}
				<PersoA
					{...CLARA}
					expression={sourit ? 'joie' : regardeHaut ? 'reveur' : 'timide'}
					regard={1}
					inclin={regardeHaut ? 10 : 4}
					x={xC}
					y={yP}
					s={s}
					graine={101}
					parle={[[567.1, 569.3], [572.1, 575.4]]}
				/>
				<path
					d={`M ${xC - 150} ${yP - 380 * s} Q ${xC} ${yP - 440 * s} ${xC + 150} ${yP - 380 * s} L ${xC + 170} ${yP - 100} L ${xC - 170} ${yP - 100} Z`}
					fill="#3A7FD8"
					stroke={ENCRE}
					strokeWidth={7}
					strokeLinejoin="round"
				/>
				{[0, 1, 2].map((k) => (
					<line key={k} x1={xC - 160} x2={xC + 160} y1={yP - 300 * s + k * 80} y2={yP - 300 * s + k * 80 + 10} stroke="#9AD4FF" strokeWidth={10} />
				))}
				<PersoA {...MAX} capuche expression={fige ? 'surpris' : t >= 570.5 ? 'surpris' : t >= 572.1 ? 'timide' : 'neutre'} regard={-1} x={xM} y={yP} s={s} graine={102} parle={[[570.5, 572.0]]} immobile={fige} />
				{/* assise du canapé (cache les jambes) */}
				<rect x={480} y={900} width={980} height={260} rx={40} fill="#C83A40" stroke={ENCRE} strokeWidth={7} />
				{/* les cœurs : celui de Clara, et celui qui naît au-dessus de Max */}
				<CoeurA x={xC} y={yP - 712 * s} s={s * 1.2} plein={0.32} pulse={0.6} />
				<CoeurA x={xM} y={yP - 712 * s} s={s * 1.3} plein={0.45} a={567.2} eclat={0.6 * entre(t, 567.3, 568)} />
				{fige ? <Traits x={xM} y={yP - 462 * s} r={150} n={8} a={569.5} b={570.5} /> : null}
				<Gras x={xM + 150} y={yP - 640 * s} texte="!" a={569.5} b={570.6} taille={110} c={P.moutarde} />
				{/* lueur du feu */}
				<rect x={-400} y={-400} width={2720} height={1900} fill="#FF9A3D" opacity={lueur} />
				<Etiquette x={1560} y={460} texte="Le chalet · le soir" a={558.1} b={559.1} taille={44} />
				<Etiquette x={740} y={300} texte="Couverture de survie" vers={[740, 520]} a={560.8} b={562.3} taille={24} fond={P.bleu} />
				</Cadrages>
			<Bulle x={960} y={170} texte="Tiens. Toi aussi, t'en as un, maintenant." a={567.1} b={569.4} qx={xC + 80} qy={420} n={18} />
			<Bulle x={960} y={170} texte="Attends… Tu les vois ?" a={570.5} b={572.0} qx={xM - 60} qy={430} n={18} />
			<Bulle x={960} y={170} texte="Depuis la sixième, le Poteau." a={572.1} b={573.5} qx={xC + 80} qy={420} n={18} />
			<Bulle x={960} y={190} texte="Et le tien, ça fait depuis la sixième que je l'attends." a={573.6} qx={xC + 80} qy={430} n={18} />
		</Scene>
	);
};

// 13. La vallée de nuit, des centaines de petits cœurs. La question.
const Vallee: React.FC = () => {
	const t = useAbs();
	const {W, H, vertical} = useCadre();
	const sol = H * (vertical ? 0.62 : 0.66);
	const chalets = Array.from({length: vertical ? 12 : 18}, (_, i) => ({
		x: (0.04 + 0.92 * alea(i + 3)) * W,
		y: sol + 20 + alea(i + 9) * (H - sol - 120),
		s: 0.6 + alea(i + 15) * 0.6,
	})).sort((a, b) => a.y - b.y);
	return (
		<Toile fond="#1E2148">
			<defs>
				<linearGradient id="vallee6" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0%" stopColor="#141633" />
					<stop offset="100%" stopColor="#4A3D7E" />
				</linearGradient>
			</defs>
			<rect width={W} height={H} fill="url(#vallee6)" />
			<Cadrages coupes={vertical ? [[575.9, 960, 540, 1]] : [[575.9, 960, 540, 1.0], [578.8, 960, 720, 1.5], [580.4, 960, 540, 1.0]]}>
			{Array.from({length: 40}, (_, i) => (
				<circle key={i} cx={alea(i) * W} cy={alea(i + 40) * sol * 0.7} r={1.5 + alea(i + 80) * 2.5} fill="#FFF8E7" opacity={0.5 + 0.5 * Math.sin(t * 2 + i)} />
			))}
			<path d={`M 0 ${sol - 40} L ${W * 0.15} ${sol - 260} L ${W * 0.3} ${sol - 120} L ${W * 0.5} ${sol - 320} L ${W * 0.68} ${sol - 140} L ${W * 0.85} ${sol - 280} L ${W} ${sol - 100} L ${W} ${H} L 0 ${H} Z`} fill="#3A3570" stroke={ENCRE} strokeWidth={5} strokeLinejoin="round" />
			<path d={`M 0 ${sol} Q ${W / 2} ${sol - 60} ${W} ${sol} L ${W} ${H} L 0 ${H} Z`} fill="#D9D2EE" stroke={ENCRE} strokeWidth={5} />
			{chalets.map((c, i) => (
				<g key={i} transform={`translate(${c.x} ${c.y}) scale(${c.s})`}>
					<rect x={-50} y={-50} width={100} height={70} fill="#6E4A2E" stroke={ENCRE} strokeWidth={4} />
					<path d="M -70 -46 L 0 -100 L 70 -46 Z" fill="#F4F0FF" stroke={ENCRE} strokeWidth={4} strokeLinejoin="round" />
					<rect x={-30} y={-30} width={24} height={24} fill="#FFC83D" opacity={0.75 + 0.25 * Math.sin(t * 3 + i)} />
					<rect x={8} y={-30} width={24} height={24} fill="#FFC83D" opacity={0.75 + 0.25 * Math.sin(t * 2.4 + i)} />
				</g>
			))}
			{/* des centaines de petits cœurs qui montent des chalets */}
			{Array.from({length: vertical ? 120 : 160}, (_, i) => {
				const c = chalets[i % chalets.length];
				const vit = 30 + alea(i + 200) * 40;
				const ph = ((t - 575.9) * vit + alea(i + 300) * 600) % 600;
				const x = c.x + osc(t, 0.3, 30, i) + (alea(i + 400) - 0.5) * 120;
				const y = c.y - 80 - ph;
				const sc = 0.12 + alea(i + 500) * 0.18;
				const a = pop(t, 576 + alea(i + 600) * 1.6, 0.4);
				return a > 0.01 ? <path key={i} transform={`translate(${x} ${y}) scale(${sc * a})`} d={COEUR_D} fill={alea(i + 700) > 0.4 ? '#FF4F86' : '#FFB3CC'} stroke={ENCRE} strokeWidth={6} opacity={0.9 * (1 - ph / 650)} /> : null;
			})}
			</Cadrages>
			<Gras x={W / 2} y={vertical ? 230 : 170} texte={vertical ? 'Tu préférerais' : 'Tu préférerais savoir…'} a={576.0} taille={vertical ? 76 : 88} />
			{vertical ? <Gras x={W / 2} y={320} texte="savoir…" a={576.6} taille={76} /> : null}
			<Gras x={W / 2} y={vertical ? 430 : 280} texte="…ou ne jamais savoir ?" a={578.3} taille={vertical ? 76 : 88} c={P.moutarde} />
			<Pilule x={W / 2} y={vertical ? 560 : 400} texte="Réponds en commentaire" a={580.4} taille={vertical ? 44 : 50} />
		</Toile>
	);
};

// 14. Écran de fin : abonne-toi, la prochaine théorie de Max arrive.
const Fin: React.FC = () => {
	const t = useAbs();
	const {W, H, vertical} = useCadre();
	const clic = 584.6;
	const press = t >= clic && t < clic + 0.15 ? 0.9 : 1;
	const abonne = t >= clic;
	const bx = vertical ? W / 2 : 1300;
	const by = vertical ? 560 : 640;
	const curseur = kf(t, [[582.6, 0], [584.4, 1]]);
	const cx = bx + 260 - curseur * 220;
	const cy = by + 240 - curseur * 200;
	const mx = vertical ? W / 2 : 480;
	const my = vertical ? 1480 : 1060;
	const ms = vertical ? 0.95 : 1.1;
	return (
		<Toile fond="#FFE3EE">
			<g transform={`rotate(${t * 5} ${mx} ${my - 400})`}>
				{Array.from({length: 16}, (_, i) => {
					const a = (i / 16) * Math.PI * 2;
					return <path key={i} d={`M ${mx} ${my - 400} L ${mx + Math.cos(a) * 2400} ${my - 400 + Math.sin(a) * 2400} L ${mx + Math.cos(a + 0.12) * 2400} ${my - 400 + Math.sin(a + 0.12) * 2400} Z`} fill="#fff" opacity={0.35} />;
				})}
			</g>
			<PersoA {...MAX} expression="joie" regard={vertical ? 0 : 1} brasD={[2.5 + osc(t, 1.6, 0.25), 0.5]} brasG={[0.3, 0.15]} x={mx} y={my} s={ms} graine={111} />
			<CoeurA x={mx} y={my - 712 * ms} s={ms * 1.3} plein={0.5} />
			<Gras x={vertical ? W / 2 : 1300} y={vertical ? 150 : 210} texte="LA THÉORIE DE MAX" a={581.9} taille={vertical ? 76 : 96} c={P.papier} />
			<Gras x={vertical ? W / 2 : 1300} y={vertical ? 280 : 350} texte="Combien d'autres" a={582.4} taille={vertical ? 64 : 64} c={P.rose} />
			<Gras x={vertical ? W / 2 : 1300} y={vertical ? 360 : 430} texte="voient les cœurs ?" a={582.6} taille={vertical ? 64 : 64} c={P.rose} />
			<g transform={`translate(${bx} ${by}) scale(${pop(t, 583.0, 0.4) * press * (abonne ? 1 + 0.06 * Math.sin(Math.min(1, (t - clic) / 0.4) * Math.PI) : 1)})`}>
				<rect x={-250 + 10} y={-70 + 10} width={500} height={140} rx={70} fill={ENCRE} />
				<rect x={-250} y={-70} width={500} height={140} rx={70} fill={abonne ? P.turquoise : P.rose} stroke={ENCRE} strokeWidth={8} />
				<text y={22} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={62} fill={P.papier}>
					{abonne ? '♥ ABONNÉ !' : "S'ABONNER"}
				</text>
			</g>
			{abonne
				? Array.from({length: 10}, (_, i) => {
						const a = (i / 10) * Math.PI * 2;
						const d = entre(t, clic, clic + 0.6, easeOut) * 260;
						return <path key={i} transform={`translate(${bx + Math.cos(a) * d} ${by + Math.sin(a) * d * 0.6}) scale(${0.3 * (1 - entre(t, clic + 0.6, clic + 1.2))})`} d={COEUR_D} fill={P.rose} stroke={ENCRE} strokeWidth={6} />;
					})
				: null}
			{/* curseur */}
			{t < clic + 1.2 ? (
				<g transform={`translate(${cx} ${cy}) scale(${t >= clic && t < clic + 0.15 ? 0.85 : 1})`} opacity={1 - entre(t, clic + 0.7, clic + 1.2)}>
					<path d="M 0 0 L 0 76 L 20 58 L 36 92 L 52 84 L 36 52 L 62 52 Z" fill={P.papier} stroke={ENCRE} strokeWidth={6} strokeLinejoin="round" />
				</g>
			) : null}
			<Gras x={vertical ? W / 2 : 1300} y={vertical ? 730 : 860} texte="La prochaine théorie arrive…" a={586.2} taille={vertical ? 50 : 54} c={P.papier} />
		</Toile>
	);
};

// ═══════════════ v2 (20/11/2026) : inserts, réactions et cartons du découpage rapide ═══════════════

/** Pastille « C'EST RÉEL » lisible sur fond sombre (la source en clair). */
const ReelClair: React.FC<{x: number; y: number; source: string; a: number; taille?: number}> = ({x, y, source, a, taille = 34}) => {
	const t = useAbs();
	const v = vis(t, a, undefined, 0.35);
	if (v <= 0.001) return null;
	const w1 = 8.4 * taille * 0.62 + taille * 1.2;
	return (
		<g transform={`translate(${x} ${y}) scale(${v})`}>
			<rect x={0} y={0} width={w1} height={taille * 1.6} rx={taille * 0.3} fill={P.moutarde} stroke={P.papier} strokeWidth={4} />
			<text x={w1 / 2} y={taille * 1.12} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={taille} fill={ENCRE}>
				C'EST RÉEL
			</text>
			<text x={w1 + taille * 0.5} y={taille * 1.08} fontFamily={POLICE} fontWeight={700} fontSize={taille * 0.78} fill={P.papier}>
				{source}
			</text>
		</g>
	);
};

/** Silhouette simple pour les cartons (tête + buste). */
const Bonhomme: React.FC<{x: number; y: number; s?: number; c: string; a?: number}> = ({x, y, s = 1, c, a = -1e9}) => {
	const t = useAbs();
	const k = pop(t, a, 0.25);
	if (k <= 0.001) return null;
	return (
		<g transform={`translate(${x} ${y}) scale(${s * k})`}>
			<path d="M -46 70 Q -46 0 0 0 Q 46 0 46 70 Z" fill={c} stroke={ENCRE} strokeWidth={6} strokeLinejoin="round" />
			<circle cx={0} cy={-34} r={30} fill={c} stroke={ENCRE} strokeWidth={6} />
		</g>
	);
};

// 1b. Insert : Clara resserre sa fixation (clic).
const Fixation: React.FC = () => {
	const t = useAbs();
	const levier = entre(t, 465.9, 466.2, easeOut);
	return (
		<Scene fond="#FFF1EA">
			<Cadrages coupes={[[465.4, 960, 560, 1.0]]}>
				<rect x={-200} y={-200} width={2400} height={1500} fill="#FBE0DC" />
				{Array.from({length: 9}, (_, k) => (
					<line key={k} x1={-200} x2={2200} y1={180 + k * 110} y2={140 + k * 110} stroke="#F3D6D2" strokeWidth={4} />
				))}
				{/* ski */}
				<path d="M -100 760 L 1900 700 Q 2020 690 2000 640 L 1960 650 L -100 720 Z" fill="#FFD34D" stroke={ENCRE} strokeWidth={8} strokeLinejoin="round" />
				{/* fixation */}
				<rect x={760} y={640} width={420} height={70} rx={14} fill="#8A8D9C" stroke={ENCRE} strokeWidth={7} />
				{/* chaussure */}
				<path d="M 800 650 L 800 380 Q 800 320 880 320 L 1010 320 Q 1060 320 1070 380 L 1080 520 L 1180 560 Q 1220 580 1210 650 Z" fill="#2FB3A6" stroke={ENCRE} strokeWidth={8} strokeLinejoin="round" />
				{[0, 1, 2].map((k) => (
					<rect key={k} x={820} y={400 + k * 70} width={240} height={26} rx={10} fill="#1F8A80" stroke={ENCRE} strokeWidth={5} />
				))}
				{/* levier arrière qui se rabat */}
				<g transform={`translate(780 660) rotate(${-60 + 60 * levier})`}>
					<rect x={-150} y={-22} width={160} height={44} rx={18} fill="#E5484D" stroke={ENCRE} strokeWidth={7} />
				</g>
				{/* main gantée qui appuie */}
				<Main x={690 - 40 * levier} y={560 + 80 * levier} s={1.3} rot={-70} peau="#1F8A80" manche="#2FB3A6" />
				{levier > 0.95 ? <Traits x={700} y={660} r={90} n={6} a={466.2} b={466.9} ep={6} /> : null}
				<Etiquette x={1500} y={330} texte="Clara · fixations" a={465.5} taille={34} fond={P.turquoise} />
			</Cadrages>
		</Scene>
	);
};

// 2c. Insert : la neige se fend sous tes skis.
const SousSkis: React.FC = () => {
	const t = useAbs();
	const fente = entre(t, 470.35, 470.9, easeOut);
	const pts: [number, number][] = [
		[-100, 760],
		[200, 720],
		[420, 790],
		[640, 740],
		[860, 800],
		[1080, 750],
		[1300, 810],
		[1520, 760],
		[1760, 820],
		[2020, 780],
	];
	const nb = Math.max(2, Math.ceil(pts.length * fente));
	return (
		<Scene fond="#FFF1EA">
			<Cadrages coupes={[[470.3, 960, 560, 1.0]]} secousse={12}>
				<rect x={-200} y={-200} width={2400} height={1500} fill="#FFF1EA" />
				<polyline points={pts.slice(0, nb).map(([x, y]) => `${x},${y}`).join(' ')} fill="none" stroke={ENCRE} strokeWidth={14} strokeLinejoin="round" strokeLinecap="round" />
				{[-1, 1].map((c) => (
					<g key={c} transform={`translate(${960 + c * 170} 0)`}>
						<path d={`M -70 1200 L -40 300 Q -30 220 0 220 Q 30 220 40 300 L 70 1200 Z`} fill="#FF5A3C" stroke={ENCRE} strokeWidth={8} strokeLinejoin="round" />
						<path d="M -110 1200 L -100 760 Q -100 640 0 640 Q 100 640 100 760 L 110 1200 Z" fill="#3A3D6E" stroke={ENCRE} strokeWidth={8} strokeLinejoin="round" />
					</g>
				))}
			</Cadrages>
			<Gras x={1500} y={260} texte="CRAC" a={470.4} taille={110} rot={-8} c="#FFE9E0" />
			<Etiquette x={420} y={160} texte="Sous tes skis" a={470.4} taille={36} fond="#E5484D" />
		</Scene>
	);
};

// Réactions (gros plans d'une seconde environ).
const RxMaxPeur: React.FC = () => (
	<GrosPlan p={{...MAX_SKI, expression: 'surpris', regard: -1}} fond="#FFB07A" rayons cote={-0.35} graine={44}>
		<GrosChiffre x={1430} y={600} de={0} vers={8} a={475.0} duree={0.8} suffixe=" s" legende="ça dure" taille={220} />
	</GrosPlan>
);
const RxMaxQuart: React.FC = () => (
	<GrosPlan p={{...MAX_SKI, expression: 'timide', regard: 1, inclin: 6}} fond="#C9B3D6" cote={-0.4} graine={45}>
		<Etiquette x={1380} y={760} texte="Tout ce qu'on a" a={485.2} taille={44} fond="#E5484D" />
	</GrosPlan>
);
const RxMaxPalit: React.FC = () => (
	<GrosPlan p={{...MAX_SKI, expression: 'surpris', regard: 0}} fond="#3A3D6E" cote={0.35} graine={46}>
		<Etiquette x={500} y={300} texte="Il pâlit" a={513.7} taille={44} fond={P.rose} />
	</GrosPlan>
);
const RxSamiFixe: React.FC = () => (
	<GrosPlan p={{...SAMI_SKI, expression: 'surpris', regard: 1}} fond="#E89A8A" cote={-0.4} graine={63}>
		<Etiquette x={1380} y={300} texte="Une demi-seconde" a={517.9} taille={40} />
	</GrosPlan>
);
const RxMaxRespire: React.FC = () => (
	<GrosPlan p={{...MAX_SKI, expression: 'joie', regard: 1}} fond="#C9B3D6" rayons cote={-0.35} graine={47}>
		<Etiquette x={1420} y={320} texte="Elle respire" a={541.3} taille={44} fond={P.turquoise} />
	</GrosPlan>
);
const RxSamiRit: React.FC = () => {
	const t = useAbs();
	return (
		<GrosPlan p={{...SAMI_SKI, expression: 'joie', regard: -1, inclin: osc(t, 3, 6)}} fond="#B07AA8" rayons cote={0.35} graine={93}>
			<Gras x={520} y={380} texte="HA HA !" a={554.0} taille={110} rot={-8} c="#FFE9E0" />
		</GrosPlan>
	);
};

// 4a. Carton : des médecins suisses.
const CartonSuisses: React.FC = () => {
	const t = useAbs();
	const k = pop(t, 486.5, 0.35);
	return (
		<Scene fond={P.nuit}>
			<FondCarton />
			<ReelClair x={160} y={90} source="médecins suisses, 1994-2024" a={486.5} />
			<g transform={`translate(960 470) scale(${k * 1.6})`}>
				<rect x={-90} y={-90} width={180} height={180} rx={16} fill="#E5484D" stroke={P.papier} strokeWidth={8} />
				<path d="M -18 -55 h 36 v 37 h 37 v 36 h -37 v 37 h -36 v -37 h -37 v -36 h 37 Z" fill={P.papier} />
			</g>
			<Gras x={960} y={850} texte="Des médecins suisses" a={486.7} taille={80} c={P.papier} />
		</Scene>
	);
};

// 4b. Carton : des centaines de personnes ensevelies.
const CartonCentaines: React.FC = () => {
	const t = useAbs();
	return (
		<Scene fond={P.nuit}>
			<FondCarton />
			{Array.from({length: 4}, (_, r) =>
				Array.from({length: 14}, (_, c) => {
					const i = r * 14 + c;
					return <Bonhomme key={i} x={250 + c * 110} y={360 + r * 150} s={0.8} c={alea(i) > 0.5 ? P.lavande : '#9AD4FF'} a={488.0 + alea(i + 20) * 0.9} />;
				}),
			)}
			{/* la neige qui les recouvre */}
			<path d={`M 0 1080 L 0 ${980 - 420 * entre(t, 488.6, 489.4)} Q 960 ${900 - 420 * entre(t, 488.6, 489.4)} 1920 ${980 - 420 * entre(t, 488.6, 489.4)} L 1920 1080 Z`} fill="#FFF1EA" stroke={ENCRE} strokeWidth={6} />
			<Gras x={960} y={180} texte="Des centaines d'ensevelis" a={488.1} taille={76} c={P.papier} />
		</Scene>
	);
};

// 4d. Carton : sortis dans le premier quart d'heure, plus de 9 sur 10 survivent.
const Carton9sur10: React.FC = () => (
	<Scene fond={P.nuit}>
		<FondCarton />
		{Array.from({length: 10}, (_, i) => (
			<Bonhomme key={i} x={330 + i * 140} y={760} s={0.95} c={i < 9 ? '#4ADE80' : '#6E7080'} a={491.4 + i * 0.07} />
		))}
		<GrosChiffre x={960} y={430} de={0} vers={9} a={491.4} duree={0.6} suffixe=" / 10" legende="survivent" c="#4ADE80" />
		<Etiquette x={960} y={950} texte="Sortis en moins de 15 min" a={491.6} taille={40} fond="#1F8A4C" />
	</Scene>
);

// 4f. Carton : vers 35 minutes, à peu près 1 sur 3.
const Carton1sur3: React.FC = () => (
	<Scene fond={P.nuit}>
		<FondCarton />
		{[0, 1, 2].map((i) => (
			<Bonhomme key={i} x={700 + i * 260} y={760} s={1.8} c={i === 0 ? '#FF6B81' : '#6E7080'} a={495.1 + i * 0.12} />
		))}
		<GrosChiffre x={960} y={400} de={1} vers={1} a={495.1} suffixe=" / 3" legende="encore en vie" c="#FF6B81" />
		<Etiquette x={960} y={960} texte="Après 35 min" a={495.3} taille={40} fond="#C2253F" />
	</Scene>
);

// 4g. Carton : personne n'a de détecteur.
const CartonDetecteur: React.FC = () => {
	const t = useAbs();
	const det = pop(t, 497.2, 0.35);
	return (
		<Scene fond={P.nuit}>
			<FondCarton />
			<g transform={`translate(960 470) scale(${det * 1.4})`}>
				<rect x={-90} y={-130} width={180} height={260} rx={30} fill="#FFD34D" stroke={ENCRE} strokeWidth={7} />
				<rect x={-60} y={-95} width={120} height={80} rx={10} fill="#2F5D50" stroke={ENCRE} strokeWidth={5} />
				<circle cx={0} cy={50} r={34} fill="#E5484D" stroke={ENCRE} strokeWidth={5} />
				<path d="M -120 -150 L 120 150 M 120 -150 L -120 150" stroke="#E5484D" strokeWidth={22} strokeLinecap="round" />
			</g>
			<Gras x={960} y={900} texte="Personne n'a de détecteur" a={497.3} taille={76} c={P.papier} />
		</Scene>
	);
};

/** Le chalet en champ-contrechamp, par-dessus l'épaule : `qui` est face caméra, l'autre de dos en amorce. */
const ChaletEpaule: React.FC<{qui: 'clara' | 'max'}> = ({qui}) => {
	const t = useAbs();
	const lueur = 0.16 + 0.05 * Math.sin(t * 7) + 0.03 * Math.sin(t * 13);
	const s = 1.65;
	const x = qui === 'clara' ? 1180 : 760;
	const y = 1380;
	const regardeHaut = t >= 563.4 && t < 570;
	return (
		<Scene fond="#C98A55">
			<Cadrages coupes={qui === 'clara' ? [[562.3, 960, 540, 1.0], [563.6, 1180, 450, 1.5], [572.1, 1100, 520, 1.15]] : [[570.5, 900, 520, 1.1]]}>
				<rect x={-400} y={-400} width={2720} height={1900} fill="#C98A55" />
				{Array.from({length: 16}, (_, k) => (
					<line key={k} x1={-400} x2={2320} y1={-40 + k * 70} y2={-40 + k * 70} stroke="#A86E3E" strokeWidth={5} />
				))}
				<rect x={qui === 'clara' ? 160 : 1380} y={120} width={300} height={260} rx={10} fill="#2A2A6E" stroke={ENCRE} strokeWidth={8} />
				{qui === 'clara' ? (
					<g>
						<PersoA {...CLARA} expression={t >= 572.1 ? 'joie' : regardeHaut ? 'reveur' : 'timide'} regard={-1} inclin={regardeHaut ? 12 : 4} x={x} y={y} s={s} graine={103} parle={[[572.1, 573.5]]} />
						<path d={`M ${x - 230} ${y - 380 * s} Q ${x} ${y - 450 * s} ${x + 230} ${y - 380 * s} L ${x + 260} ${y} L ${x - 260} ${y} Z`} fill="#3A7FD8" stroke={ENCRE} strokeWidth={8} strokeLinejoin="round" />
						<CoeurA x={x} y={y - 712 * s} s={s * 1.1} plein={0.32} pulse={0.6} />
					</g>
				) : (
					<g>
						<PersoA {...MAX} capuche expression="surpris" regard={1} x={x} y={y} s={s} graine={104} parle={[[570.5, 572.0]]} />
						<CoeurA x={x} y={y - 712 * s} s={s * 1.2} plein={0.45} pulse={0.8} />
					</g>
				)}
				<rect x={-400} y={-400} width={2720} height={1900} fill="#FF9A3D" opacity={lueur} />
				{qui === 'clara' ? <Amorce p={MAX} cote={-1} s={2.3} y={1560} /> : <Amorce p={{...CLARA, accessoires: []}} cote={1} s={2.3} y={1560} />}
			</Cadrages>
			{qui === 'clara' ? (
				<>
					<Etiquette x={600} y={160} texte="Elle te regarde" a={562.4} b={563.6} taille={38} />
					<Etiquette x={1180} y={130} texte="Au-dessus de ta tête" a={564.4} b={565.8} taille={34} fond={P.rose} />
					<Bulle x={700} y={180} texte="Depuis la sixième, le Poteau." a={572.1} b={573.6} qx={1060} qy={480} n={18} />
				</>
			) : (
				<Bulle x={1100} y={180} texte="Attends… Tu les vois ?" a={570.5} b={572.1} qx={820} qy={430} n={18} />
			)}
		</Scene>
	);
};
const ChaletClara: React.FC = () => <ChaletEpaule qui="clara" />;
const ChaletMax: React.FC = () => <ChaletEpaule qui="max" />;

export const PLANS: Plan[] = [
	{de: 456.5, C: PisteSoir, nom: 'piste', sfx: [[456.6, 'souffle', 0.6]]},
	{de: 465.4, C: Fixation, nom: 'fixation', sfx: [[466.1, 'clic', 0.7]]},
	{de: 467.3, C: BruitSourd, nom: 'bruit-sourd', sfx: [[467.3, 'boum', 0.9]]},
	{de: 469.3, C: Avalanche, nom: 'avalanche', sfx: [[469.4, 'craque'], [471.3, 'grondement'], [478.0, 'souffle', 0.7]]},
	{de: 470.3, C: SousSkis, nom: 'sous-skis'},
	{de: 471.4, C: Avalanche, nom: 'avalanche-2'},
	{de: 474.9, C: RxMaxPeur, nom: 'rx-max-peur'},
	{de: 475.9, C: Avalanche, nom: 'avalanche-3'},
	{de: 481.5, C: Moniteur, nom: 'moniteur', sfx: [[481.8, 'vibre', 0.4]]},
	{de: 484.2, C: RxMaxQuart, nom: 'rx-max-quart'},
	{de: 486.4, C: CartonSuisses, nom: 'carton-suisses', sfx: [[486.5, 'clic']]},
	{de: 488.0, C: CartonCentaines, nom: 'carton-centaines', sfx: [[488.1, 'pop', 0.5]]},
	{de: 489.8, C: Courbe, type: 'plein', nom: 'courbe-survie', sfx: [[489.9, 'clic', 0.6]]},
	{de: 491.3, C: Carton9sur10, nom: 'carton-9-sur-10', sfx: [[491.4, 'ding', 0.5]]},
	{de: 493.4, C: Courbe, type: 'plein', nom: 'courbe-survie-2'},
	{de: 495.0, C: Carton1sur3, nom: 'carton-1-sur-3', sfx: [[495.1, 'moins', 0.6]]},
	{de: 497.1, C: CartonDetecteur, nom: 'carton-detecteur', sfx: [[497.2, 'boum', 0.5]]},
	{de: 498.9, C: Fouille, nom: 'fouille', sfx: [[504.2, 'souffle', 0.5]]},
	{de: 504.9, C: VueSubjective, nom: 'vue-subjective', sfx: [[510.4, 'coeur', 0.9], [512.6, 'coeur', 0.7]]},
	{de: 513.6, C: RxMaxPalit, nom: 'rx-max-palit'},
	{de: 514.6, C: Cri, nom: 'cri', sfx: [[515.6, 'pop', 0.5], [519.1, 'whoosh']]},
	{de: 517.4, C: RxSamiFixe, nom: 'rx-sami-fixe'},
	{de: 519.0, C: Cri, nom: 'cri-2'},
	{de: 521.3, C: Creusent, nom: 'creusent', sfx: [[521.4, 'glisse', 0.5]]},
	{de: 524.3, C: Beton, type: 'plein', nom: 'beton', sfx: [[524.4, 'clic'], [526.2, 'boum', 0.7]]},
	{de: 528.2, C: CreusentFort, nom: 'creusent-fort', sfx: [[528.3, 'glisse', 0.5], [530.6, 'coeur', 0.5]]},
	{de: 532.4, C: Onze, type: 'plein', nom: 'onze', sfx: [[532.4, 'tic', 1.2]]},
	{de: 533.7, C: Decouverte, nom: 'decouverte', sfx: [[533.7, 'pop', 0.5], [540.2, 'boum', 0.3], [542.6, 'ding', 0.7], [542.7, 'coeur', 0.8]]},
	{de: 541.2, C: RxMaxRespire, nom: 'rx-max-respire'},
	{de: 542.4, C: Decouverte, nom: 'decouverte-2'},
	{de: 545.7, C: Helico, nom: 'helico', sfx: [[545.7, 'helico', 0.7], [547.9, 'boum', 0.5], [555.6, 'pop', 0.5], [556.7, 'clic']]},
	{de: 553.9, C: RxSamiRit, nom: 'rx-sami-rit', sfx: [[554.0, 'rire', 0.4]]},
	{de: 555.1, C: Helico, nom: 'helico-2'},
	{de: 558.0, C: Chalet, nom: 'chalet', sfx: [[567.2, 'pop'], [567.3, 'ding', 0.6], [572.2, 'coeur', 0.5]]},
	{de: 562.3, C: ChaletClara, nom: 'chalet-clara'},
	{de: 565.8, C: Chalet, nom: 'chalet-2'},
	{de: 570.5, C: ChaletMax, nom: 'chalet-max'},
	{de: 572.1, C: ChaletClara, nom: 'chalet-clara-2'},
	{de: 573.6, C: Chalet, nom: 'chalet-3'},
	{de: 575.9, C: Vallee, type: 'plein', nom: 'vallee', sfx: [[580.4, 'pop', 0.6]]},
	{de: 581.8, C: Fin, type: 'plein', nom: 'fin', sfx: [[583.0, 'pop', 0.6], [584.6, 'clic'], [584.7, 'ding', 0.6]]},
];
