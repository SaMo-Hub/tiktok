// Chapitre 5 — Le prix (6:16 → 7:36). Temps absolus calés sur mots.json (¶21 à ¶26).
import React from 'react';
import {mains} from '../../plat/Perso2D';
import {CLARA, FIGURANTS, LENA, MAX, MERE, SAMI} from './persos';
import {
	Amorce,
	Bulle,
	Cadrages,
	CoeurA,
	ENCRE,
	Etincelle,
	Etiquette,
	FondCarton,
	Gras,
	GrosChiffre,
	GrosPlan,
	Main,
	Medaillon,
	P,
	POLICE,
	PersoA,
	Pilule,
	Reel,
	Scene,
	Telephone,
	Toile,
	alea,
	clamp01,
	entre,
	easeOut,
	kf,
	osc,
	pop,
	useAbs,
	useCadre,
} from './kit';
import type {Plan} from './plan';

const st = {stroke: ENCRE, strokeWidth: 5, strokeLinejoin: 'round' as const};

// Carton « C'EST RÉEL » lisible sur le fond signature (la source en clair). (x, y) = centre.
const ReelClair: React.FC<{x: number; y: number; source: string; a: number; taille?: number}> = ({x, y, source, a, taille = 40}) => {
	const t = useAbs();
	const v = pop(t, a, 0.3);
	if (v <= 0.001) return null;
	const w1 = 8.4 * taille * 0.62 + taille * 1.2;
	return (
		<g transform={`translate(${x} ${y}) scale(${v})`}>
			<rect x={-w1 / 2} y={-taille * 1.6} width={w1} height={taille * 1.6} rx={taille * 0.3} fill={P.moutarde} stroke={ENCRE} strokeWidth={5} />
			<text x={0} y={-taille * 0.48} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={taille} fill={ENCRE}>
				C'EST RÉEL
			</text>
			<text x={0} y={taille * 1.1} textAnchor="middle" fontFamily={POLICE} fontWeight={700} fontSize={taille * 0.85} fill={P.papier}>
				{source}
			</text>
		</g>
	);
};

// ——— 1. En cours : Max ne lâche plus le compteur des yeux ———
const Cours: React.FC = () => {
	const t = useAbs();
	const {vertical} = useCadre();
	return (
		<Scene fond="#DDEFE3">
			<Cadrages coupes={[[376.2, 1000, 560, 1.0], [377.0, 1150, 720, 2.0], [378.09, 1000, 560, 1.0]]}>
				<rect x={-300} y={-300} width={2520} height={1000} fill="#DDEFE3" />
				<rect x={-300} y={700} width={2520} height={700} fill="#CDB892" />
				<line x1={-300} x2={2220} y1={700} y2={700} stroke={ENCRE} strokeWidth={5} />
				{/* tableau */}
				<rect x={120} y={110} width={760} height={380} rx={14} fill="#2F5D50" stroke={ENCRE} strokeWidth={8} />
				<text x={500} y={290} textAnchor="middle" fontFamily={POLICE} fontWeight={700} fontSize={84} fill="#F4F0E6" opacity={0.9}>
					x² − 4 = 0
				</text>
				<path d="M 220 380 Q 400 350 560 390" stroke="#F4F0E6" strokeWidth={6} fill="none" opacity={0.7} />
				{/* fenêtre */}
				<rect x={1300} y={110} width={420} height={300} rx={12} fill={P.ciel} stroke={ENCRE} strokeWidth={6} />
				<line x1={1510} x2={1510} y1={110} y2={410} stroke={ENCRE} strokeWidth={6} />
				{/* la prof, au tableau */}
				<PersoA {...FIGURANTS[7]} expression="neutre" regard={-1} brasG={[2.3 + osc(t, 0.7, 0.1), 0.2]} x={300} y={1000} s={0.82} graine={51} parle={[[376.2, 378.6]]} />
				{/* élève du fond */}
				<PersoA {...FIGURANTS[2]} expression="reveur" regard={1} x={830} y={1010} s={0.62} graine={52} />
				<rect x={640} y={790} width={380} height={24} fill="#E7A86A" {...st} />
				<rect x={655} y={814} width={350} height={200} fill="#D99B5B" {...st} />
				{/* Max, au premier rang, les yeux dans le coin de sa vision */}
				<PersoA {...MAX} expression="neutre" regard={-1} inclin={-9} x={1150} y={1210} s={1.0} graine={53} />
				<PersoA {...FIGURANTS[5]} expression="reveur" regard={-1} x={1590} y={1210} s={0.92} graine={54} />
				<rect x={900} y={880} width={1000} height={28} fill="#E7A86A" {...st} />
				<rect x={915} y={908} width={970} height={260} fill="#D99B5B" {...st} />
				<rect x={1500} y={856} width={150} height={26} rx={4} fill={P.papier} {...st} strokeWidth={4} />
				{!vertical ? (
					<path d={`M 1110 740 L 330 90`} stroke={P.rose} strokeWidth={8} strokeDasharray="4 22" strokeLinecap="round" opacity={entre(t, 376.6, 377.1)} />
				) : null}
				<Etiquette x={500} y={560} texte="En cours" a={376.3} />
			</Cadrages>
		</Scene>
	);
};

// ——— 2. À table : la fourchette en l'air ———
const Diner: React.FC = () => {
	const t = useAbs();
	const m = mains([0.3, 0.15], [2.2, 0.6]);
	return (
		<Scene fond="#FFE6C2">
			<Cadrages coupes={[[378.6, 960, 560, 1.1]]}>
				<rect x={-300} y={-300} width={2520} height={1060} fill="#FFE6C2" />
				<rect x={-300} y={-300} width={2520} height={260} fill="#FAD3A3" />
				<rect x={760} y={110} width={400} height={280} rx={12} fill="#2A2A6E" stroke={ENCRE} strokeWidth={6} />
				<circle cx={1060} cy={190} r={36} fill="#FFF4C8" />
				<path d="M 860 40 L 860 110 M 980 40 L 980 110" stroke={ENCRE} strokeWidth={5} />
				<PersoA {...MERE} expression="neutre" regard={1} x={560} y={1180} s={1.0} graine={55} parle={[[378.6, 379.4]]} />
				<PersoA
					{...MAX}
					expression="neutre"
					regard={-1}
					inclin={-10}
					brasD={[2.2, 0.6]}
					x={1360}
					y={1180}
					s={1.0}
					graine={56}
					tenu={
						<g transform={`translate(${m.d[0]} ${m.d[1] + 10}) rotate(-20)`}>
							<rect x={-6} y={-70} width={12} height={90} rx={6} fill="#C9CFE0" stroke={ENCRE} strokeWidth={4} />
							<path d="M -14 -70 L -14 -100 M 0 -70 L 0 -102 M 14 -70 L 14 -100" stroke={ENCRE} strokeWidth={6} strokeLinecap="round" />
							<circle cx={0} cy={-104} r={10} fill="#F2B37A" stroke={ENCRE} strokeWidth={3} />
						</g>
					}
				/>
				<rect x={200} y={860} width={1520} height={30} fill="#F7F1E6" {...st} />
				<rect x={215} y={890} width={1490} height={260} fill="#E5484D" {...st} />
				{[560, 1360].map((x) => (
					<g key={x}>
						<ellipse cx={x} cy={856} rx={90} ry={22} fill={P.papier} {...st} />
						<ellipse cx={x} cy={848} rx={50} ry={12} fill="#7BC47F" />
					</g>
				))}
				<Gras x={1560} y={300} texte="?" a={378.7} taille={90} c={P.moutarde} rot={10} />
				{t > 0 ? null : null}
				<Etiquette x={960} y={470} texte="À table" a={378.65} />
			</Cadrages>
		</Scene>
	);
};

// ——— 3. Au lit : « pourquoi tu fixes le plafond ? » ———
const Chambre: React.FC = () => {
	const t = useAbs();
	const {vertical} = useCadre();
	const porte = entre(t, 380.9, 381.4);
	const nombre = entre(t, 383.6, 384.2);
	return (
		<Scene fond="#2B2E63">
			<Cadrages
				coupes={[
					[379.3, 960, 580, 1.0],
					[381.16, 1400, 400, 1.45],
					[383.58, 600, 690, 2.0],
					[384.16, 820, 300, 1.55],
					[385.07, 1400, 420, 1.6],
					[386.13, 960, 580, 1.0],
				]}
			>
				{/* murs de nuit, plafond, fenêtre et lune */}
				<rect x={-300} y={-300} width={2520} height={1700} fill="#2B2E63" />
				<rect x={-300} y={-300} width={2520} height={500} fill="#353A75" />
				<line x1={-300} x2={2220} y1={200} y2={200} stroke={ENCRE} strokeWidth={6} />
				<rect x={-300} y={880} width={2520} height={500} fill="#3B3A6A" />
				<rect x={120} y={300} width={300} height={260} rx={12} fill="#1B1D3F" stroke={ENCRE} strokeWidth={6} />
				<circle cx={330} cy={380} r={44} fill="#FFF4C8" />
				<circle cx={350} cy={366} r={40} fill="#1B1D3F" />
				{[[170, 340], [220, 470], [390, 500]].map(([x, y], i) => (
					<circle key={i} cx={x} cy={y} r={4} fill="#FFF8E7" opacity={0.6 + 0.4 * Math.sin(t * 3 + i)} />
				))}
				{/* le nombre au plafond, que lui seul voit */}
				{nombre > 0 ? (
					<g opacity={nombre * (0.75 + 0.25 * Math.sin(t * 5))}>
						<ellipse cx={820} cy={110} rx={340} ry={80} fill={P.rose} opacity={0.25} />
						<Gras x={820} y={145} texte="♥ 112 000" taille={110} c="#FFD3E2" contour="#B03A68" />
					</g>
				) : null}
				{/* porte : elle s'ouvre, la mère apparaît */}
				<rect x={1380} y={260} width={330} height={640} fill="#FFD9A0" />
				<g transform={`translate(1380 260) scale(${1 - 0.85 * porte} 1)`}>
					<rect x={0} y={0} width={330} height={640} fill="#C98C62" {...st} />
					<circle cx={290} cy={340} r={14} fill="#FFD34D" {...st} />
				</g>
				{porte > 0.5 ? (
					<PersoA {...MERE} expression={t < 385.1 ? 'neutre' : 'surpris'} regard={t < 385.1 ? -1 : 0} inclin={t > 385.1 ? 8 : 0} x={1545} y={900} s={0.95} graine={57} parle={[[381.3, 383.0]]} />
				) : null}
				<rect x={1370} y={250} width={350} height={650} fill="none" stroke={ENCRE} strokeWidth={8} />
				{/* lit et Max allongé, tête à gauche, regard vers le plafond */}
				<rect x={360} y={560} width={60} height={360} rx={12} fill="#7A4A2A" {...st} />
				<rect x={380} y={770} width={880} height={70} rx={14} fill="#F7F1E6" {...st} />
				<rect x={380} y={840} width={880} height={50} fill="#7A4A2A" {...st} />
				<ellipse cx={560} cy={760} rx={140} ry={40} fill="#FFFDF8" {...st} />
				<g transform="translate(1010 745) rotate(-90)">
					<PersoA {...MAX} expression={t < 383.6 ? 'neutre' : 'surpris'} regard={1} brasG={[0.05, 0]} brasD={[0.05, 0]} x={0} y={0} s={0.95} graine={58} immobile />
				</g>
				<path d="M 680 645 Q 720 625 860 630 L 1230 640 Q 1260 730 1240 815 L 680 815 Z" fill="#B79CF0" {...st} />
				<path d="M 720 660 L 1210 668" stroke="#FFFDF8" strokeWidth={6} opacity={0.5} />
				<Bulle x={vertical ? 1470 : 1180} y={vertical ? 120 : 140} texte="Pourquoi tu fixes le plafond ?" a={381.3} b={383.6} qx={1500} qy={360} taille={46} n={18} />
				<Etiquette x={620} y={470} texte="Au lit · 23:58" a={379.4} b={381.1} />
			</Cadrages>
		</Scene>
	);
};

// ——— 4. 237 notifications par jour (Common Sense Media, 2023), en 5 plans courts ———
const ICONES = [P.rose, P.bleu, P.turquoise, P.moutarde, P.lavande, '#E5484D'];
// Téléphone dont les notifications s'empilent (une toutes les 0,7 s depuis t0), qui vibre à chaque arrivée.
const TelNotifs: React.FC<{x: number; y: number; s: number; t0: number; vitesse?: number}> = ({x, y, s, t0, vitesse = 1.4}) => {
	const t = useAbs();
	const f = Math.max(0, (t - t0) * vitesse);
	const n = Math.min(14, Math.floor(f));
	const recent = f - Math.floor(f);
	const buzz = n > 0 && recent < 0.18 ? osc(t, 14, 4) : 0;
	return (
		<g>
			<Telephone x={x} y={y} s={s} rot={buzz}>
				<rect width={360} height={720} fill="#1E2148" />
				<text x={180} y={70} textAnchor="middle" fontFamily={POLICE} fontWeight={700} fontSize={40} fill="#FFFDF8">
					23:47
				</text>
				{Array.from({length: n}, (_, i) => {
					const age = n - 1 - i;
					const k = age === 0 ? easeOut(clamp01(recent / 0.18)) : 1;
					const yy = 100 + age * 96 - (1 - k) * 90;
					if (yy > 720) return null;
					return (
						<g key={i} transform={`translate(18 ${yy})`} opacity={k}>
							<rect width={324} height={84} rx={18} fill="#FFFDF8" opacity={0.95} />
							<rect x={14} y={16} width={52} height={52} rx={12} fill={ICONES[i % ICONES.length]} />
							<rect x={80} y={20} width={150 + alea(i) * 80} height={14} rx={7} fill="#3A3D6E" />
							<rect x={80} y={46} width={100 + alea(i + 9) * 110} height={12} rx={6} fill="#A39DBF" />
						</g>
					);
				})}
			</Telephone>
			{n > 0 && recent < 0.25 ? (
				<g stroke={ENCRE} strokeWidth={6} strokeLinecap="round">
					<path d={`M ${x - 230 * s} ${y - 120 * s} q -24 20 0 40 q 24 20 0 40`} fill="none" />
					<path d={`M ${x + 230 * s} ${y - 120 * s} q 24 20 0 40 q -24 20 0 40`} fill="none" />
				</g>
			) : null}
		</g>
	);
};

// 4a. Insert main + téléphone qui vibre.
const NotifTel: React.FC = () => (
	<Scene fond={P.roseClair}>
		<TelNotifs x={900} y={560} s={1.25} t0={387.65} vitesse={4} />
		<Main x={1040} y={1010} s={1.5} rot={-12} peau={MAX.peau} manche={MAX.haut} />
		<Etiquette x={1420} y={300} texte="23:47" a={387.7} taille={44} />
	</Scene>
);

// 4b. Les autres ados, accros eux aussi.
const Accros: React.FC = () => (
	<Scene fond={P.nuit}>
		<FondCarton />
		{FIGURANTS.slice(0, 5).map((f, i) => (
			<Medaillon key={i} x={960 + (i - 2) * 250} y={480} r={100} p={{...f, expression: 'surpris', regard: 0}} a={388.6 + i * 0.08} fond={P.roseClair} />
		))}
		<Gras x={960} y={800} texte="ACCROS À UN CHIFFRE" taille={84} c={P.papier} a={388.7} />
	</Scene>
);

// 4c. L'étude.
const Etude: React.FC = () => (
	<Scene fond={P.nuit}>
		<FondCarton />
		<Gras x={960} y={500} texte="2023" taille={230} c="#FFC83D" a={390.0} />
		<Etiquette x={960} y={630} texte="étude américaine" a={391.25} taille={40} />
		<ReelClair x={960} y={860} source="Common Sense Media, 2023" a={390.3} />
	</Scene>
);

// 4d. 11-17 ans, une semaine.
const Panel: React.FC = () => (
	<Scene fond={P.nuit}>
		<FondCarton />
		<TelNotifs x={560} y={560} s={0.95} t0={392.5} vitesse={2.5} />
		<Pilule x={1280} y={420} texte="11-17 ans" a={393.43} fond={P.bleu} taille={76} />
		<Pilule x={1280} y={680} texte="1 semaine" a={394.73} fond={P.turquoise} taille={76} />
	</Scene>
);

// 4e. 237.
const Chiffre237: React.FC = () => (
	<Scene fond={P.nuit}>
		<FondCarton />
		<Gras x={960} y={260} texte="LA MOITIÉ EN REÇOIT AU MOINS" taille={66} c={P.papier} a={396.15} />
		<GrosChiffre x={960} y={650} vers={237} a={397.75} duree={1.0} legende="notifications par jour" taille={280} c={P.rose} />
	</Scene>
);

// ——— 5. La notification de Max ne s'éteint jamais ———
const Insomnie: React.FC = () => {
	const t = useAbs();
	const s = 2.4;
	const hy = 520;
	return (
		<Scene fond="#1B1D3F">
			<defs>
				<radialGradient id="ch5lueur" cx="25%" cy="10%" r="80%">
					<stop offset="0%" stopColor={P.rose} stopOpacity={0.55} />
					<stop offset="100%" stopColor="#1B1D3F" stopOpacity={0} />
				</radialGradient>
			</defs>
			<Cadrages coupes={[[400.1, 960, 560, 1.0], [401.42, 640, 300, 1.5]]}>
				<rect x={-300} y={-300} width={2520} height={1700} fill="#1B1D3F" />
				<ellipse cx={960} cy={1100} rx={900} ry={260} fill="#FFFDF8" opacity={0.12} />
				<PersoA {...MAX} expression="reveur" regard={-1} x={960} y={hy + 462 * s} s={s} graine={59} />
				{/* cernes */}
				{[-1, 1].map((c) => (
					<path key={c} d={`M ${960 + c * 96 - 40} ${hy + 72} Q ${960 + c * 96} ${hy + 96} ${960 + c * 96 + 40} ${hy + 72}`} stroke="#6E5A9E" strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.7} />
				))}
				{/* ondes roses qui partent du coin de sa vision */}
				{[0, 1, 2].map((k) => {
					const ph = ((t - 400.1) * 0.8 + k / 3) % 1;
					return <circle key={k} cx={560} cy={160} r={60 + ph * 520} fill="none" stroke={P.rose} strokeWidth={10} opacity={0.6 * (1 - ph)} />;
				})}
				<Gras x={560} y={190} texte="♥" taille={110} c={P.rose} a={400.2} />
<Etiquette x={1460} y={180} texte="3:00" a={400.25} taille={44} />
			</Cadrages>
			<rect x={-300} y={-300} width={2520} height={1700} fill="url(#ch5lueur)" />
		</Scene>
	);
};

// ——— 6. La rue : les cœurs des passants s'éteignent comme des ampoules ———
type Passant = {f: number; x: number; v: number; plein: number; e?: number};
const Rue: React.FC<{t0: number; passants: Passant[]; coupes: [number, number, number, number][]; kebab?: boolean; etiquette?: [number, number, string, number, number]}> = ({t0, passants, coupes, kebab, etiquette}) => {
	const t = useAbs();
	return (
		<Scene fond="#BFE3FF">
			<Cadrages coupes={coupes}>
				<rect x={-400} y={-400} width={2720} height={1900} fill="#BFE3FF" />
				{/* immeubles */}
				{[-200, 230, 620, 980, 1380, 1760].map((x, i) => {
					const h = 380 + alea(i + 3) * 160;
					const c = ['#F6CDB2', '#FFE1CC', '#E9C9A6', '#F2D2AC', '#FCE6C8', '#E7CFA6'][i];
					return (
						<g key={x}>
							<rect x={x} y={760 - h} width={380} height={h + 60} fill={c} {...st} />
							{Array.from({length: 6}, (_, k) => (
								<rect key={k} x={x + 40 + (k % 3) * 110} y={760 - h + 50 + Math.floor(k / 3) * 120} width={70} height={80} rx={6} fill={P.ciel} {...st} strokeWidth={4} />
							))}
						</g>
					);
				})}
				{kebab ? (
					<g>
						<rect x={250} y={500} width={320} height={80} rx={10} fill="#E5484D" {...st} />
						<text x={410} y={556} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={48} fill={P.papier}>
							KEBAB
						</text>
					</g>
				) : null}
				<rect x={-400} y={760} width={2720} height={240} fill="#D9D2E6" stroke={ENCRE} strokeWidth={5} />
				<rect x={-400} y={1000} width={2720} height={500} fill="#8C86A8" />
				{/* passants qui marchent, et leur cœur */}
				{passants.map((p, i) => {
					const x = p.x + p.v * (t - t0);
					const y = 960;
					const s = 0.56;
					const pas = Math.sin((t - t0) * 6 + i);
					const e = p.e ?? 1e9;
					const avant = t < e - 0.5;
					const vacille = !avant && t < e;
					const allume = avant || (vacille && Math.floor(t * 18) % 2 === 0);
					return (
						<g key={i}>
							<PersoA {...FIGURANTS[p.f]} expression={t > e ? 'neutre' : 'joie'} regard={Math.sign(p.v)} brasG={[0.3 + 0.25 * pas, 0.15]} brasD={[0.3 - 0.25 * pas, 0.15]} x={x} y={y} s={s} graine={60 + i} />
							<g opacity={allume ? 1 : 0.35}>
								<CoeurA x={x} y={y - 712 * s} s={s * 1.4} plein={allume ? p.plein : 0} pulse={allume ? 1 : 0} />
							</g>
							{t > e && t < e + 0.6 ? <circle cx={x} cy={y - 712 * s} r={30 + (t - e) * 120} fill="none" stroke="#A39DBF" strokeWidth={6} opacity={1 - (t - e) / 0.6} /> : null}
						</g>
					);
				})}
				{/* Max au premier plan qui regarde */}
				<PersoA {...MAX} expression="reveur" regard={-1} inclin={-6} x={1660} y={1300} s={1.05} graine={69} />
{etiquette ? <Etiquette x={etiquette[0]} y={etiquette[1]} texte={etiquette[2]} a={etiquette[3]} b={etiquette[4]} /> : null}
			</Cadrages>
		</Scene>
	);
};

const RueA: React.FC = () => (
	<Rue
		t0={403.4}
		kebab
		passants={[
			{f: 0, x: 120, v: 14, plein: 0.9, e: 404.6},
			{f: 1, x: 420, v: 12, plein: 0.7, e: 405.2},
			{f: 2, x: 690, v: -12, plein: 1, e: 405.9},
			{f: 3, x: 960, v: 13, plein: 0.6, e: 406.6},
			{f: 6, x: 1230, v: 11, plein: 0.8, e: 407.4},
			{f: 4, x: 1460, v: -10, plein: 0.5},
		]}
		coupes={[[403.4, 900, 560, 1.0], [405.03, 700, 520, 1.5], [406.31, 1600, 800, 1.8]]}
		etiquette={[700, 330, 'éteints', 405.1, 406.3]}
	/>
);
const RueB: React.FC = () => (
	<Rue
		t0={419.9}
		passants={[
			{f: 5, x: 260, v: 14, plein: 0.8, e: 420.7},
			{f: 7, x: 560, v: 12, plein: 0.6, e: 421.2},
			{f: 1, x: 880, v: -12, plein: 1, e: 421.7},
			{f: 2, x: 1180, v: 10, plein: 0.7, e: 422.2},
		]}
		coupes={[[419.9, 860, 600, 1.15], [421.51, 700, 480, 1.5]]}
		etiquette={[700, 330, 'un par un', 421.6, 423]}
	/>
);

// ——— 7. Combien dure un crush ? (Tennov, 1979), en 4 étapes coupées ———
const Tennov: React.FC<{etape: 1 | 2 | 3 | 4}> = ({etape}) => {
	const t = useAbs();
	const {W, H} = useCadre();
	const ty = 730;
	const x0 = 240;
	const x1 = Math.min(1680, W - 240);
	const mx = (m: number) => x0 + ((x1 - x0) * m) / 36;
	const trace = entre(t, 413.0, 413.8);
	const mois = kf(t, [[416.6, 0], [419.6, 36]]);
	const plein = mois < 18 ? 1 : Math.max(0, 1 - (mois - 18) / 18);
	const graduations: [number, string][] = [[0, 'début'], [6, '6 mois'], [12, '1 an'], [18, '18 mois'], [24, '2 ans'], [36, '3 ans']];
	if (etape === 1)
		return (
			<Toile fond="#FFF4E0">
				<Gras x={W / 2} y={H / 2 - 60} texte="Combien dure un crush ?" taille={120} c={P.papier} a={408.7} />
				<Reel x={W / 2 - 420} y={H / 2 + 60} source="Dorothy Tennov, 1979" a={409.4} taille={52} />
			</Toile>
		);
	if (etape === 2)
		return (
			<Toile fond="#FFF4E0">
				<g transform={`translate(${W / 2} ${H / 2 - 40}) scale(1.45) translate(-960 -330)`}>
					{Array.from({length: 32}, (_, i) => {
						const c = i % 16;
						const l = Math.floor(i / 16);
						const x = 330 + c * 84;
						const y = 290 + l * 80;
						const v = pop(t, 411.1 + i * 0.025, 0.25);
						if (v <= 0) return null;
						const f = FIGURANTS[i % FIGURANTS.length];
						return (
							<g key={i} transform={`translate(${x} ${y}) scale(${v})`}>
								<circle r={30} fill={f.peau} stroke={ENCRE} strokeWidth={4} />
								<path d="M -30 -4 Q -28 -34 0 -34 Q 28 -34 30 -4 Q 14 -18 0 -18 Q -14 -18 -30 -4 Z" fill={f.cheveux} stroke={ENCRE} strokeWidth={3} />
								<circle cx={-10} cy={4} r={4} fill={ENCRE} />
								<circle cx={10} cy={4} r={4} fill={ENCRE} />
								<path d="M -8 16 Q 0 22 8 16" stroke={ENCRE} strokeWidth={3} fill="none" strokeLinecap="round" />
							</g>
						);
					})}
				</g>
				<Gras x={W / 2} y={H - 170} texte="DES CENTAINES DE PERSONNES" taille={80} c={P.papier} a={411.2} />
			</Toile>
		);
	// étapes 3 (gros plan sur le début de la frise) et 4 (la frise entière)
	const zoom = etape === 3 ? `translate(${W / 2} ${H / 2 + 40}) scale(1.6) translate(${-(x0 + 330)} ${-(ty - 140)})` : '';
	return (
		<Toile fond="#FFF4E0">
			<g transform={zoom}>
				<rect x={mx(18)} y={ty - 40} width={(mx(36) - mx(18)) * entre(t, 416.6, 417.2)} height={80} rx={20} fill={P.rose} opacity={0.25} />
				<line x1={x0} y1={ty} x2={x0 + (x1 - x0) * trace} y2={ty} stroke={ENCRE} strokeWidth={10} strokeLinecap="round" />
				{trace > 0.98 ? <path d={`M ${x1 + 6} ${ty} l -30 -22 l 0 44 Z`} fill={ENCRE} /> : null}
				{graduations.map(([m, l], i) =>
					x0 + (x1 - x0) * trace >= mx(m) - 1 ? (
						<g key={i}>
							<line x1={mx(m)} x2={mx(m)} y1={ty - 22} y2={ty + 22} stroke={ENCRE} strokeWidth={8} strokeLinecap="round" />
							<text x={mx(m)} y={ty + 78} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={44} fill={m >= 18 ? P.rose : ENCRE}>
								{l}
							</text>
						</g>
					) : null,
				)}
				{etape === 4 ? <Pilule x={(mx(18) + mx(36)) / 2} y={ty + 200} texte="18 mois → 3 ans" a={417.5} taille={64} /> : null}
				{t > 413.2 ? (
					<g>
						<CoeurA x={mx(mois)} y={ty - 160} s={1.3} plein={plein} a={413.2} eclat={mois < 18 ? 0.4 : 0} pulse={plein} />
						{etape === 3 && t > 414.0
							? [0, 1, 2].map((k) => {
									const an = (t - 414) * 3 + (k * Math.PI * 2) / 3;
									return <CoeurA key={k} x={mx(0) + Math.cos(an) * 110} y={ty - 160 + Math.sin(an) * 70} s={0.35} plein={1} />;
								})
							: null}
						{etape === 3 ? <Pilule x={mx(0) + 330} y={ty - 300} texte="l'état amoureux du début" a={413.3} taille={36} fond={P.lavande} c={ENCRE} /> : null}
					</g>
				) : null}
			</g>
			{etape === 4 ? <Etiquette x={W / 2} y={150} texte="en général" a={416.65} taille={44} /> : null}
		</Toile>
	);
};
const Tennov1: React.FC = () => <Tennov etape={1} />;
const Tennov2: React.FC = () => <Tennov etape={2} />;
const Tennov3: React.FC = () => <Tennov etape={3} />;
const Tennov4: React.FC = () => <Tennov etape={4} />;

// ——— 8. Léna, sur un banc : son cœur, à moitié vide ———
const Banc: React.FC = () => {
	const t = useAbs();
	const passe = t >= 424.3 && t < 427.3;
	const plein = t < 427.3 ? 1 : kf(t, [[427.3, 1], [428.5, 0.5]]);
	const s = 1.08;
	return (
		<Scene fond="#CFEFFF">
			{passe ? (
				<defs>
					<filter id="ch5sepia">
						<feColorMatrix type="matrix" values="0.45 0.45 0.2 0 0.05  0.35 0.45 0.2 0 0.03  0.25 0.3 0.25 0 0  0 0 0 1 0" />
					</filter>
				</defs>
			) : null}
			<Cadrages coupes={[[422.6, 960, 560, 1.0], [423.3, 1170, 470, 1.6], [424.32, 1170, 380, 1.9], [427.27, 1100, 470, 1.35], [429.15, 960, 560, 1.0]]}>
				<g filter={passe ? 'url(#ch5sepia)' : undefined}>
					<rect x={-300} y={-300} width={2520} height={1700} fill="#CFEFFF" />
					<rect x={-300} y={640} width={2520} height={800} fill="#9BD67E" />
					<line x1={-300} x2={2220} y1={640} y2={640} stroke={ENCRE} strokeWidth={5} />
					{[180, 1620].map((x) => (
						<g key={x}>
							<rect x={x - 26} y={360} width={52} height={300} fill="#8A5A2B" {...st} />
							<circle cx={x} cy={300} r={170} fill="#4FBF73" {...st} />
							<circle cx={x - 70} cy={250} r={40} fill="#7ED69A" />
						</g>
					))}
					{/* dossier du banc, derrière eux */}
					{[700, 770, 840].map((y) => (
						<rect key={y} x={480} y={y} width={980} height={46} rx={10} fill="#D99B5B" {...st} />
					))}
					<PersoA {...MAX} expression="neutre" regard={-1} inclin={-10} x={760} y={1220} s={s} graine={70} />
					<PersoA {...LENA} expression={t < 429.2 ? 'timide' : 'neutre'} regard={-1} inclin={t > 431.8 ? 5 : 0} x={1170} y={1220} s={s} graine={71} parle={[[431.8, 434.6]]} />
					{/* planche d'assise, devant eux */}
					<rect x={440} y={990} width={1060} height={50} rx={12} fill="#E7A86A" {...st} />
					<rect x={440} y={1040} width={1060} height={60} fill="#B5763C" {...st} />
				</g>
				<CoeurA x={1170} y={1220 - 712 * s} s={1.45} plein={plein} eclat={passe ? 1 : 0} pulse={plein} />
				<g>
					{passe
						? [0, 1, 2, 3].map((k) => {
								const ph = ((t - 424.3) * 1.2 + k / 4) % 1;
								return <path key={k} transform={`translate(${1170 + (k - 1.5) * 40} ${1220 - 712 * s + 40 + ph * 160})`} d="M 0 -16 Q 12 0 8 8 Q 0 14 -8 8 Q -12 0 0 -16 Z" fill={P.rose} stroke={ENCRE} strokeWidth={3} opacity={1 - ph} />;
							})
						: null}
				</g>
				<Pilule x={1170} y={160} texte="il y a 6 mois" a={424.4} b={427.2} fond={P.moutarde} c={ENCRE} taille={44} />
				<Pilule x={1170} y={160} texte="maintenant" a={427.4} b={429.4} fond={P.encreDouce} taille={44} />
				<Etiquette x={1170} y={1150} texte="Léna" a={422.7} b={424.3} />
			</Cadrages>
		</Scene>
	);
};

// ——— 8b. Contrechamp par-dessus l'épaule de Max : Léna parle ———
const BancChamp: React.FC = () => (
	<Scene fond="#CFEFFF">
		<Cadrages coupes={[[430.21, 960, 560, 1.0], [431.83, 1100, 470, 1.25]]}>
			<rect x={-300} y={-300} width={2520} height={1700} fill="#CFEFFF" />
			<rect x={-300} y={700} width={2520} height={800} fill="#9BD67E" />
			<line x1={-300} x2={2220} y1={700} y2={700} stroke={ENCRE} strokeWidth={5} />
			<rect x={1574} y={420} width={52} height={300} fill="#8A5A2B" {...st} />
			<circle cx={1600} cy={360} r={170} fill="#4FBF73" {...st} />
			{[720, 790].map((y) => (
				<rect key={y} x={700} y={y} width={1200} height={50} rx={10} fill="#D99B5B" {...st} />
			))}
			<PersoA {...LENA} expression="neutre" regard={-1} inclin={5} x={1150} y={1300} s={1.6} graine={74} parle={[[431.8, 434.6]]} />
			<Bulle x={1300} y={170} texte="J'ai l'impression de sortir avec quelqu'un qui pense à autre chose." a={431.8} qx={1170} qy={360} taille={44} n={24} />
			<Amorce p={MAX} cote={-0.71} s={2.0} y={1450} />
		</Cadrages>
	</Scene>
);
const MaxBanc: React.FC = () => <GrosPlan p={{...MAX, expression: 'reveur', regard: 1}} fond="#CFEFFF" cote={-0.4} graine={73} />;

// ——— 9. Cent mille cœurs… et Max mange seul ———
const Seul: React.FC = () => {
	const t = useAbs();
	return (
		<Scene fond={P.mur}>
			<Cadrages coupes={[[435.5, 330, 600, 1.8], [438.56, 980, 560, 1.0]]}>
				<rect x={-300} y={-300} width={2520} height={1000} fill={P.mur} />
				<rect x={-300} y={-300} width={2520} height={380} fill={P.murOmbre} />
				<rect x={-300} y={560} width={2520} height={900} fill={P.sol} />
				<line x1={-300} x2={2220} y1={560} y2={560} stroke={ENCRE} strokeWidth={5} />
				{[160, 620, 1080, 1540].map((x) => (
					<rect key={x} x={x} y={130} width={260} height={150} rx={10} fill={P.ciel} stroke={ENCRE} strokeWidth={5} />
				))}
				{/* au fond, une table pleine qui rit */}
				{[160, 270, 380, 490].map((x, i) => (
					<PersoA key={x} {...FIGURANTS[i + 2]} expression="joie" regard={i % 2 ? -1 : 1} inclin={osc(t, 1.4, 6, i)} x={x} y={710} s={0.4} graine={72 + i} />
				))}
				<rect x={100} y={600} width={460} height={14} fill="#F7F1E6" {...st} strokeWidth={3} />
				<rect x={108} y={614} width={444} height={70} fill={P.turquoise} {...st} strokeWidth={3} />
				{/* la longue table vide, Max tout au bout */}
				<PersoA {...MAX} expression="reveur" regard={0} inclin={-6} x={1180} y={1180} s={0.95} graine={76} />
				<rect x={300} y={850} width={1500} height={30} fill="#F7F1E6" {...st} />
				<rect x={318} y={880} width={1464} height={260} fill={P.turquoise} {...st} />
				<ellipse cx={1180} cy={846} rx={80} ry={20} fill={P.papier} {...st} />
				<ellipse cx={1180 + osc(t, 0.5, 6)} cy={838} rx={40} ry={10} fill="#FFE7A3" />
				<Etiquette x={1180} y={540} texte="seul" a={438.9} vers={[1180, 640]} />
{[420, 620, 820].map((x) => (
					<ellipse key={x} cx={x} cy={1000} rx={70} ry={14} fill="rgba(30,33,72,0.12)" />
				))}
			</Cadrages>
		</Scene>
	);
};

// ——— 10. UN AN PLUS TARD ———
const UnAnPlusTard: React.FC = () => {
	const t = useAbs();
	const {W, H, vertical} = useCadre();
	const k = t < 440.0 ? 0 : t < 440.25 ? 3 - 2 * entre(t, 440.0, 440.25, easeOut) : 1;
	const sec = t > 440.25 && t < 440.6 ? osc(t, 22, 10) : 0;
	return (
		<Toile fond={ENCRE}>
			{Array.from({length: 30}, (_, i) => (
				<circle key={i} cx={alea(i) * W} cy={((alea(i + 40) * H + (t - 439.9) * (60 + alea(i + 3) * 60)) % H)} r={3 + alea(i + 8) * 5} fill="#FFFDF8" opacity={0.5} />
			))}
			{k > 0 ? (
				<g transform={`translate(${W / 2 + sec} ${H / 2}) scale(${k})`}>
					<text textAnchor="middle" y={vertical ? -30 : 40} fontFamily={POLICE} fontWeight={800} fontSize={vertical ? 150 : 190} fill={P.papier} stroke={P.rose} strokeWidth={vertical ? 14 : 18} paintOrder="stroke fill">
						{vertical ? 'UN AN' : 'UN AN PLUS TARD'}
					</text>
					{vertical ? (
						<text textAnchor="middle" y={140} fontFamily={POLICE} fontWeight={800} fontSize={150} fill={P.papier} stroke={P.rose} strokeWidth={14} paintOrder="stroke fill">
							PLUS TARD
						</text>
					) : null}
				</g>
			) : null}
		</Toile>
	);
};

// ——— 11. Le car sur la route de montagne ———
const Car: React.FC = () => {
	const t = useAbs();
	const cx = kf(t, [[441.4, 420], [443.0, 1250]]);
	const roue = (t * 900) % 360;
	return (
		<Scene fond="#9AD4FF">
			<Cadrages coupes={[[441.4, 960, 560, 1.0]]}>
				<rect x={-300} y={-300} width={2520} height={1700} fill="#9AD4FF" />
				<path d="M -300 620 L 200 260 L 420 420 L 760 180 L 1080 470 L 1380 240 L 1700 430 L 2220 220 L 2220 1400 L -300 1400 Z" fill="#8E86C9" {...st} />
				<path d="M 200 260 L 260 330 L 230 320 L 190 350 L 150 310 Z M 760 180 L 840 280 L 800 270 L 760 300 L 710 250 Z M 1380 240 L 1450 320 L 1410 315 L 1370 340 L 1330 300 Z" fill="#FFF4FB" {...st} strokeWidth={4} />
				<path d="M -300 760 Q 600 640 1200 700 Q 1700 750 2220 680 L 2220 1400 L -300 1400 Z" fill="#F4F0FF" {...st} />
				{/* sapins (parallaxe) */}
				{Array.from({length: 9}, (_, i) => {
					const x = ((i * 260 - (t - 441.4) * 160) % 2400 + 2400) % 2400 - 300;
					return <path key={i} d={`M ${x} 640 L ${x + 50} 760 L ${x - 50} 760 Z M ${x} 690 L ${x + 64} 820 L ${x - 64} 820 Z`} fill="#2F7A5A" {...st} strokeWidth={4} />;
				})}
				{/* route */}
				<rect x={-300} y={880} width={2520} height={120} fill="#6E6A8A" {...st} />
				{Array.from({length: 12}, (_, i) => (
					<rect key={i} x={((i * 220 - (t - 441.4) * 200) % 2640 + 2640) % 2640 - 300} y={934} width={110} height={12} rx={6} fill="#FFFDF8" />
				))}
				{/* le car */}
				<g transform={`translate(${cx} ${900 + osc(t, 3, 3)})`}>
					<rect x={-260} y={-200} width={520} height={180} rx={34} fill="#FFD34D" {...st} strokeWidth={6} />
					<rect x={-260} y={-90} width={520} height={30} fill="#E5484D" />
					<rect x={-260} y={-200} width={520} height={180} rx={34} fill="none" {...st} strokeWidth={6} />
					{[-200, -110, -20, 70].map((x) => (
						<rect key={x} x={x} y={-176} width={76} height={66} rx={10} fill={P.ciel} {...st} strokeWidth={4} />
					))}
					<rect x={170} y={-176} width={70} height={120} rx={10} fill={P.ciel} {...st} strokeWidth={4} />
					<text x={-40} y={-30} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={26} fill={ENCRE}>
						VOYAGE SKI · 1ʳᵉ
					</text>
					{[-160, 150].map((x) => (
						<g key={x} transform={`translate(${x} -16) rotate(${roue})`}>
							<circle r={42} fill={ENCRE} />
							<circle r={18} fill="#C9CFE0" />
							<rect x={-3} y={-40} width={6} height={80} fill="#C9CFE0" />
						</g>
					))}
				</g>
			</Cadrages>
			<Pilule x={960} y={140} texte="Voyage au ski" a={441.5} fond={P.bleu} taille={52} />
		</Scene>
	);
};

// ——— 12. Dans le car : Sami loin, Léna avec une autre bande, Clara juste derrière ———
// Intérieur propre à ce chapitre : passagers assis (seule la tête et les épaules dépassent des dossiers).
const Fc = 820;
const H0 = 430;
const CAMH = 1.3;
const pc = (x: number, y: number, z: number): [number, number] => [960 + (x * Fc) / z, H0 - ((y - CAMH) * Fc) / z];
const zRang = (r: number) => 1.9 + r * 1.2;
type Assis = {p: React.ComponentProps<typeof PersoA>; X: number; r: number; coeur?: number; choc?: number[]};

const CarInterieur: React.FC<{assis: Assis[]}> = ({assis}) => {
	const t = useAbs();
	const q = (pts: [number, number, number][]) => pts.map(([x, y, z]) => pc(x, y, z).map((v) => v.toFixed(1)).join(',')).join(' ');
	const Z0 = 1.2;
	const Z1 = 11.5;
	const enChoc = (c?: number[]) => (c ?? []).some((a) => t >= a && t < a + 0.25);
	const defile = (t * 1.6) % 2.4;
	const dossier = (r: number, cote: number, choc: boolean) => {
		const z = zRang(r) + 0.3;
		const x0 = cote < 0 ? -1.25 : 0.3;
		const x1 = cote < 0 ? -0.3 : 1.25;
		const d = choc ? osc(t, 9, 0.02) : 0;
		return (
			<g key={`d${r}${cote}`}>
				<polygon points={q([[x0, 0, z], [x1, 0, z], [x1, 1.0 + d, z], [x0, 1.0 + d, z]])} fill={r % 2 ? '#2F6FC4' : '#3A7FD8'} {...st} />
				<polygon points={q([[x0 + 0.08, 0.82 + d, z], [x1 - 0.08, 0.82 + d, z], [x1 - 0.08, 0.94 + d, z], [x0 + 0.08, 0.94 + d, z]])} fill="#9AD4FF" opacity={0.55} />
			</g>
		);
	};
	const rangs: React.ReactNode[] = [];
	for (let r = 7; r >= 0; r--) {
		for (const a of assis.filter((x) => x.r === r)) {
			const z = zRang(r);
			const [sx, sy] = pc(a.X, -0.1, z);
			const sc = (Fc / z / 354) * 0.95;
			const dy = enChoc(a.choc) ? osc(t, 9, 7 * sc) : 0;
			rangs.push(
				<g key={`p${r}${a.X}`}>
					<PersoA {...a.p} x={sx} y={sy + dy} s={sc} graine={80 + r * 2 + (a.X > 0 ? 1 : 0)} />
					{a.coeur !== undefined ? <CoeurA x={sx} y={sy - 712 * sc} s={sc * 1.25} plein={a.coeur} pulse={0.25} /> : null}
				</g>,
			);
		}
		if (r >= 1)
			for (const c of [-1, 1]) {
				const choc = assis.some((a) => a.r === r && Math.sign(a.X) === c && enChoc(a.choc));
				rangs.push(dossier(r - 1, c, choc));
			}
	}
	return (
		<g>
			<rect x={-400} y={-400} width={2720} height={1900} fill="#DCD5EE" />
			<polygon points={q([[-1.4, 2.3, Z0], [1.4, 2.3, Z0], [1.4, 2.3, Z1], [-1.4, 2.3, Z1]])} fill="#F6F2FF" />
			<polygon points={q([[-1.4, 0, Z0], [1.4, 0, Z0], [1.4, 0, Z1], [-1.4, 0, Z1]])} fill="#8C86A8" />
			<polygon points={q([[-0.28, 0, Z0], [0.28, 0, Z0], [0.28, 0, Z1], [-0.28, 0, Z1]])} fill="#A39DBF" />
			{[-1, 1].map((c) => (
				<g key={c}>
					<polygon points={q([[c * 1.4, 0, Z0], [c * 1.4, 0, Z1], [c * 1.4, 2.3, Z1], [c * 1.4, 2.3, Z0]])} fill="#E9E4F5" />
					<polygon points={q([[c * 1.4, 0.95, Z0], [c * 1.4, 0.95, Z1], [c * 1.4, 1.95, Z1], [c * 1.4, 1.95, Z0]])} fill="#BFE3FF" {...st} />
					{/* montagnes enneigées qui défilent dans les vitres */}
					{Array.from({length: 7}, (_, k) => {
						const z = Z0 + 0.3 + ((k * 1.7 - defile + 24) % 10);
						return z < Z1 - 0.6 ? <polygon key={k} points={q([[c * 1.4, 0.95, z], [c * 1.4, 0.95, z + 1.2], [c * 1.4, 1.6, z + 0.7], [c * 1.4, 1.75, z + 0.5]])} fill="#F4F0FF" stroke="#8E86C9" strokeWidth={3} /> : null;
					})}
					{Array.from({length: 8}, (_, k) => (
						<polyline key={`m${k}`} points={q([[c * 1.4, 0.95, 2 + k * 1.3], [c * 1.4, 1.95, 2 + k * 1.3]])} stroke={ENCRE} strokeWidth={4} />
					))}
				</g>
			))}
			<polygon points={q([[-1.4, 0, Z1], [1.4, 0, Z1], [1.4, 2.3, Z1], [-1.4, 2.3, Z1]])} fill="#E9E4F5" {...st} />
			<polygon points={q([[-1.1, 1.0, Z1], [1.1, 1.0, Z1], [1.1, 1.9, Z1], [-1.1, 1.9, Z1]])} fill="#BFE3FF" {...st} />
			{rangs}
			{/* séparation à l'avant : cache les jambes du premier rang */}
			<polygon points={q([[-1.4, 0, 1.3], [-0.25, 0, 1.3], [-0.25, 0.7, 1.3], [-1.4, 0.7, 1.3]])} fill="#5B5585" {...st} />
		</g>
	);
};

const DansLeCar: React.FC = () => (
	<Scene fond="#DCD5EE">
		<Cadrages
			coupes={[
				[443.0, 1008, 440, 4.2],
				[443.96, 600, 520, 1.6],
				[445.73, 1076, 450, 4.0],
				[446.69, 1070, 460, 3.0],
				[448.03, 700, 480, 1.08],
				[449.51, 780, 430, 2.0],
				[450.15, 700, 600, 1.3],
				[451.8, 770, 330, 1.9],
				[453.08, 780, 290, 2.8],
				[454.3, 770, 330, 1.9],
			]}
		>
			<CarInterieur
				assis={[
					{p: {...MAX, expression: t0expr(), regard: 0}, X: -0.85, r: 0, choc: [450.3, 450.8]},
					{p: {...CLARA, expression: 'joie', regard: -1}, X: -0.68, r: 1, coeur: 0.12, choc: [450.3, 450.8]},
					{p: {...FIGURANTS[1], expression: 'neutre', regard: 1}, X: -0.75, r: 2},
					{p: {...FIGURANTS[5], expression: 'reveur', regard: 1}, X: -0.75, r: 3},
					{p: {...FIGURANTS[2], expression: 'joie', regard: 1}, X: -0.75, r: 4},
					{p: {...LENA, expression: 'joie', regard: -1}, X: 0.95, r: 4},
					{p: {...FIGURANTS[6], expression: 'joie', regard: -1}, X: 1.0, r: 5},
					{p: {...FIGURANTS[0], expression: 'joie', regard: 1}, X: -0.75, r: 5},
					{p: {...FIGURANTS[4], expression: 'neutre', regard: 1}, X: -0.75, r: 6},
					{p: {...SAMI, expression: 'reveur', regard: 1}, X: 0.6, r: 7},
				]}
			/>
		<Etiquette x={1008} y={400} texte="Sami" a={443.1} b={443.96} taille={9} />
		<Etiquette x={1076} y={395} texte="Léna" a={445.75} b={446.69} taille={10} />
		<Etiquette x={780} y={385} texte="Clara" a={449.55} b={450.15} taille={16} />
		<Etiquette x={780} y={225} texte="depuis 1 an" a={455.32} taille={18} />
		</Cadrages>
		<Etincelle x={1400} y={200} a={452.0} r={18} />
	</Scene>
);
const t0expr = () => 'neutre' as const;

export const PLANS: Plan[] = [
	{de: 376.2, C: Cours, nom: 'ch5-cours', sfx: [[376.5, 'plus', 0.5]]},
	{de: 378.6, C: Diner, nom: 'ch5-diner', sfx: [[378.7, 'whoosh', 0.6]]},
	{de: 379.3, C: Chambre, nom: 'ch5-chambre', sfx: [[379.4, 'whoosh', 0.5], [381.0, 'clic', 0.6], [383.7, 'ding', 0.6]]},
	{de: 387.6, C: NotifTel, nom: 'ch5-notif-tel', compteur: false, sfx: [[388.0, 'vibre', 0.5]]},
	{de: 388.56, C: Accros, nom: 'ch5-accros', compteur: false, sfx: [[388.6, 'pop', 0.4]]},
	{de: 389.94, C: Etude, nom: 'ch5-etude', compteur: false, sfx: [[390.0, 'clic', 0.6]]},
	{de: 392.45, C: Panel, nom: 'ch5-panel', compteur: false, sfx: [[392.6, 'vibre', 0.5], [393.5, 'pop', 0.5], [394.8, 'pop', 0.5]]},
	{de: 396.09, C: Chiffre237, nom: 'ch5-237', compteur: false, sfx: [[396.4, 'vibre', 0.5], [398.9, 'ding', 0.7]]},
	{de: 400.1, C: Insomnie, nom: 'ch5-insomnie', sfx: [[400.2, 'coeur', 0.6], [401.4, 'coeur', 0.6]]},
	{de: 403.4, C: RueA, nom: 'ch5-rue-ampoules', sfx: [[404.6, 'clic', 0.4], [405.2, 'clic', 0.4], [405.9, 'clic', 0.4], [406.6, 'clic', 0.4], [407.4, 'clic', 0.4]]},
	{de: 408.6, C: Tennov1, type: 'plein', nom: 'ch5-tennov-titre', sfx: [[409.5, 'clic', 0.6]]},
	{de: 411.12, C: Tennov2, type: 'plein', nom: 'ch5-tennov-centaines', sfx: [[411.2, 'pop', 0.4]]},
	{de: 413.04, C: Tennov3, type: 'plein', nom: 'ch5-tennov-debut', sfx: [[413.2, 'pop', 0.6]]},
	{de: 416.58, C: Tennov4, type: 'plein', nom: 'ch5-tennov-frise', sfx: [[416.6, 'ding', 0.6]]},
	{de: 419.9, C: RueB, nom: 'ch5-rue-paleur', sfx: [[420.7, 'clic', 0.4], [421.2, 'clic', 0.4], [421.7, 'clic', 0.4], [422.2, 'clic', 0.4]]},
	{de: 422.6, C: Banc, nom: 'ch5-banc', sfx: [[424.3, 'whoosh', 0.5], [427.3, 'moins', 0.5]]},
	{de: 430.21, C: BancChamp, nom: 'ch5-banc-champ', sfx: [[431.8, 'pop', 0.5]]},
	{de: 434.6, C: MaxBanc, nom: 'ch5-max-banc'},
	{de: 435.5, C: Seul, nom: 'ch5-seul', sfx: [[436.0, 'rire', 0.25]]},
	{de: 439.9, C: UnAnPlusTard, type: 'plein', nom: 'ch5-un-an', sfx: [[440.0, 'boum', 0.9]]},
	{de: 441.4, C: Car, nom: 'ch5-car', compteur: false, sfx: [[441.5, 'whoosh', 0.7]]},
	{de: 443.0, C: DansLeCar, nom: 'ch5-dans-le-car', sfx: [[443.9, 'whoosh', 0.3], [450.3, 'boum', 0.35], [450.8, 'boum', 0.35], [452.0, 'coeur', 0.5]]},
];
