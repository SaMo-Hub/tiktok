// Chapitre 1 — La table de Léna (0:00 → 1:38). Temps absolus (anciens) calés sur mots.json.
// v2 (20/11/2026) : découpage rapide — un changement d'image par proposition (Cadrages coupés net, gros plans de
// réaction, amorces par-dessus l'épaule, inserts, cartons ≤ 4 s), étiquettes sur la plupart des plans.
import React from 'react';
import {Coeur2D} from '../../plat/Plat';
import {Cantine, brasPlateau, plateauDe} from './decors';
import {FIGURANTS, HUGO, LENA, MAX, SAMI, YASMINE} from './persos';
import {
	Amorce,
	Barre,
	Bulle,
	Cadrages,
	CoeurA,
	ENCRE,
	Etincelle,
	Etiquette,
	FondCarton,
	GrosChiffre,
	GrosPlan,
	Gras,
	Main,
	Medaillon,
	P,
	POLICE,
	PersoA,
	Pilule,
	Reel,
	Scene,
	Sueur,
	Telephone,
	Toile,
	Traits,
	alea,
	entre,
	fr,
	osc,
	pop,
	useAbs,
	useCadre,
} from './kit';
import type {Plan} from './plan';

// Max au premier plan de la cantine, plateau qui tremble.
const MaxPlateau: React.FC<{x?: number; y?: number; s?: number; tremble?: number; expression?: 'timide' | 'surpris' | 'neutre'}> = ({x = 1500, y = 1240, s = 1.25, tremble = 1, expression = 'timide'}) => {
	const t = useAbs();
	return (
		<g>
			<PersoA {...MAX} expression={expression} regard={-1} brasG={brasPlateau} brasD={brasPlateau} inclin={-4} x={x + osc(t, 7, 3 * tremble)} y={y} s={s} tenu={plateauDe()} graine={1} />
			{tremble > 0 ? <Traits x={x} y={y - 380 * s} r={300 * s} n={6} ep={6} /> : null}
		</g>
	);
};

// 1. Ouverture : le plateau qui tremble, 300 élèves, la place libre, Léna, son cœur (cadrages coupés net).
const Ouverture: React.FC = () => {
	const t = useAbs();
	return (
		<Scene fond={P.mur}>
			<Cadrages
				coupes={[
					[0, 1500, 760, 1.6], // Max et son plateau
					[1.3, 1500, 860, 3.0], // le plateau qui tremble
					[2.3, 960, 540, 1.0], // toute la cantine
					[4.3, 760, 640, 2.4], // la place libre
					[6.0, 600, 600, 2.6], // Léna
					[15.2, 560, 500, 2.2], // un petit cœur au-dessus de sa tête
					[17.9, 560, 420, 4.2], // rose, plein à ras bord
					[19.6, 560, 480, 2.6], // et il brille
				]}
			>
				<Cantine coeurLena={{plein: 1, a: 15.3, eclat: entre(t, 19.4, 20.2)}} enfants={<MaxPlateau />} coeurs={t >= 15} />
				<Etiquette x={1720} y={560} texte="toi" a={0.2} b={1.3} vers={[1580, 620]} />
				<Etiquette x={1500} y={770} texte="ça tremble" a={1.4} b={2.3} taille={22} />
				<Etiquette x={560} y={400} texte="300 élèves" a={2.5} b={4.3} taille={40} />
				<Pilule x={785} y={630} texte="1 place" a={4.5} b={6.0} taille={34} />
				<Etiquette x={440} y={500} texte="Léna" a={6.2} b={7.8} taille={26} vers={[520, 560]} />
				<Etiquette x={660} y={350} texte="plein" a={18.5} b={19.6} taille={16} />
			</Cadrages>
			<Etincelle x={420} y={180} a={19.7} />
			<Etincelle x={1500} y={260} a={19.9} r={20} />
		</Scene>
	);
};

// 1b. « … la fille que tout le lycée regarde passer » : Léna traverse le couloir, les têtes se tournent.
const LenaPasse: React.FC = () => {
	const t = useAbs();
	const lx = 380 + (t - 7.8) * 230;
	const eleves = [
		{p: FIGURANTS[0], x: 200, y: 1010, s: 0.95},
		{p: FIGURANTS[2], x: 470, y: 960, s: 0.85},
		{p: FIGURANTS[5], x: 1460, y: 960, s: 0.85},
		{p: FIGURANTS[7], x: 1740, y: 1010, s: 0.95},
	];
	return (
		<Scene fond={P.mur}>
			<Cadrages coupes={[[7.8, 960, 560, 1.0], [9.1, 960, 520, 1.45]]}>
				<rect x={-200} y={-200} width={2320} height={460} fill={P.murOmbre} />
				{Array.from({length: 14}, (_, i) => (
					<rect key={i} x={i * 165 - 200} y={300} width={150} height={420} rx={8} fill={i % 2 ? '#7FB8E8' : '#6FA8DC'} stroke={ENCRE} strokeWidth={5} />
				))}
				<rect x={-200} y={720} width={2320} height={600} fill={P.sol} />
				<line x1={-200} x2={2120} y1={720} y2={720} stroke={ENCRE} strokeWidth={5} />
				{eleves.map((e, i) => (
					<PersoA key={i} {...e.p} expression={t > 8.6 ? 'surpris' : 'neutre'} regard={Math.sign(lx - e.x)} x={e.x} y={e.y} s={e.s} graine={i + 20} />
				))}
				<PersoA {...LENA} expression="reveur" regard={1} x={lx} y={980 + Math.abs(osc(t, 1.6, 10))} s={0.9} graine={4} />
				{[200, 470, 1460, 1740].map((x, i) => (
					<Gras key={i} x={x} y={i % 3 === 0 ? 420 : 470} texte="!" a={8.7 + i * 0.12} taille={60} c={P.rose} />
				))}
				<Etiquette x={lx} y={480} texte="Léna · 1re" a={8.0} taille={30} />
			</Cadrages>
		</Scene>
	);
};

// 1c. « Si tu t'assois là et qu'elle te dit non… » : Max inquiet, en gros plan.
const MaxInquiet: React.FC = () => (
	<GrosPlan p={{...MAX, expression: 'timide', regard: -1, inclin: -4}} fond="#DDE3F5" cote={-0.45}>
		<Sueur x={1020} y={330} s={2.2} a={11.2} />
		<Etiquette x={1420} y={300} texte="et si elle dit non ?" a={11.4} taille={40} />
	</GrosPlan>
);

// 1d. « … demain tout le monde sera au courant » : le râteau qui fait le tour du lycée.
const Rateau: React.FC = () => {
	const t = useAbs();
	const n = Math.round(entre(t, 13.2, 15.0) * 1347);
	return (
		<Scene fond={P.roseClair}>
			<Telephone x={960} y={560} s={1.15} rot={-6}>
				<rect width={360} height={720} fill="#FFFDF8" />
				<rect width={360} height={110} fill={P.rose} />
				<text x={180} y={70} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={30} fill={P.papier}>
					LYCÉE · STORIES
				</text>
				<circle cx={180} cy={260} r={90} fill="#FFE7A3" stroke={ENCRE} strokeWidth={6} />
				<text x={180} y={290} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={90} fill={ENCRE}>
					?!
				</text>
				<text x={180} y={420} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={34} fill={ENCRE}>
					IL S'EST PRIS
				</text>
				<text x={180} y={465} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={34} fill={ENCRE}>
					UN VENT
				</text>
				<text x={180} y={590} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={44} fill={P.rose}>
					↗ {fr(n)}
				</text>
				<text x={180} y={630} textAnchor="middle" fontFamily={POLICE} fontWeight={600} fontSize={24} fill={P.encreDouce}>
					partages
				</text>
			</Telephone>
			<Main x={1130} y={900} s={1.4} rot={-14} peau={FIGURANTS[1].peau} manche={FIGURANTS[1].haut} />
			<Etiquette x={480} y={200} texte="demain" a={12.8} taille={52} />
		</Scene>
	);
};

// 2. Gros plan sur les yeux de Max : il les voit.
const GrosPlanYeux: React.FC = () => {
	const t = useAbs();
	const rot = t * 4;
	return (
		<Scene fond="#FFC6D9">
			<defs>
				<radialGradient id="halo1" cx="50%" cy="45%" r="65%">
					<stop offset="0%" stopColor="#FFE6EF" />
					<stop offset="100%" stopColor="#FFB3CC" />
				</radialGradient>
			</defs>
			<rect x={-200} y={-200} width={2320} height={1480} fill="url(#halo1)" />
			<g transform={`rotate(${rot} 960 500)`}>
				{Array.from({length: 18}, (_, i) => {
					const a = (i / 18) * Math.PI * 2;
					return <path key={i} d={`M 960 500 L ${960 + Math.cos(a) * 1600} ${500 + Math.sin(a) * 1600} L ${960 + Math.cos(a + 0.12) * 1600} ${500 + Math.sin(a + 0.12) * 1600} Z`} fill="#fff" opacity={0.22} />;
				})}
			</g>
			<Cadrages coupes={[[20.7, 960, 560, 1.15], [21.6, 960, 470, 1.7]]}>
				<PersoA {...MAX} expression="surpris" regard={osc(t, 0.6, 0.9)} x={960} y={500 + 462 * 2.9} s={2.9} graine={2} />
				<CoeurA x={330} y={300} s={1.4} plein={1} a={21.0} />
				<CoeurA x={1600} y={280} s={1.0} plein={0.5} a={21.4} />
				<Etincelle x={560} y={200} a={21.0} />
				<Etincelle x={1380} y={160} a={21.5} />
			</Cadrages>
			<Etiquette x={960} y={110} texte="depuis ce matin" a={20.9} taille={40} />
		</Scene>
	);
};

// 2b. « Un cœur au-dessus de chaque personne qui a un crush sur toi » : la cantine et ses cœurs.
const CantineCoeurs: React.FC = () => (
	<Scene fond={P.mur}>
		<Cadrages
			coupes={[
				[22.6, 620, 470, 1.5],
				[24.2, 330, 450, 3.0],
			]}
		>
			<Cantine coeurs placeLibre={false} />
			<Etiquette x={560} y={170} texte="un crush = un cœur" a={22.8} b={24.2} taille={34} />
			<Etiquette x={330} y={300} texte="Yasmine" a={24.4} taille={18} vers={[330, 340]} />
		</Cadrages>
	</Scene>
);

// 2c. « Plus le crush est fort, plus le cœur est plein, et plus il brille » : carton jauge.
const JaugeCoeurs: React.FC = () => {
	const t = useAbs();
	const items = [
		{x: 480, plein: 0.15, a: 25.9, mot: 'un peu'},
		{x: 960, plein: 0.55, a: 26.4, mot: 'beaucoup'},
		{x: 1440, plein: 1, a: 27.1, mot: 'à fond'},
	];
	return (
		<Scene fond={P.nuit}>
			<FondCarton />
			<Gras x={960} y={170} texte="LA FORCE DU CRUSH" a={25.9} taille={64} c={P.papier} />
			{items.map((it, i) => (
				<g key={i}>
					<CoeurA x={it.x} y={560} s={1.6 + i * 0.35} plein={it.plein} a={it.a} eclat={i === 2 ? entre(t, 28.2, 28.8) : 0} pulse={it.plein} />
					<Etiquette x={it.x} y={850} texte={it.mot} a={it.a + 0.1} taille={36} fond={P.rose} />
				</g>
			))}
			<Gras x={1440} y={330} texte="+ ça brille" a={28.3} taille={44} c="#FFC83D" rot={-6} />
		</Scene>
	);
};

// 3. Le compteur se dessine dans un coin de la vision.
const CompteurNait: React.FC = () => {
	const t = useAbs();
	const {W, H, vertical} = useCadre();
	const k = pop(t, 29.6, 0.5);
	const n = Math.min(3, Math.floor(entre(t, 30.8, 32.4) * 3.99));
	const cx = W / 2;
	const cy = H * (vertical ? 0.42 : 0.44);
	return (
		<Toile fond="#FFE3EE">
			<defs>
				<radialGradient id="vision" cx="50%" cy="50%" r="70%">
					<stop offset="60%" stopColor="#FFE3EE" stopOpacity={0} />
					<stop offset="100%" stopColor={P.rose} stopOpacity={0.45} />
				</radialGradient>
			</defs>
			<rect width={W} height={H} fill="url(#vision)" />
			{Array.from({length: 24}, (_, i) => {
				const x = alea(i) * W;
				const y = ((alea(i + 50) * H - (t - 29) * 40 * (0.5 + alea(i + 9))) % H + H) % H;
				return <Coeur2D key={i} x={x} y={y} s={0.25 + alea(i + 3) * 0.2} plein={alea(i + 7)} />;
			})}
			<g transform={`translate(${cx} ${cy}) scale(${k * (vertical ? 1.2 : 1.6 + entre(t, 30.8, 31.2) * 0.3)})`}>
				<rect x={-230} y={-90} width={460} height={180} rx={90} fill={ENCRE} transform="translate(14 14)" />
				<rect x={-230} y={-90} width={460} height={180} rx={90} fill={P.papier} stroke={ENCRE} strokeWidth={10} />
				<text x={-70} y={48} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={130} fill={P.rose}>
					♥
				</text>
				<text x={80} y={50} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={140} fill={ENCRE}>
					{n}
				</text>
			</g>
			<Gras x={cx} y={cy + (vertical ? 260 : 320)} texte="personnes qui craquent pour toi" taille={vertical ? 64 : 84} a={31.8} c={P.papier} />
			<Etiquette x={cx} y={vertical ? 120 : 110} texte="un compteur" a={30.8} taille={44} />
		</Toile>
	);
};

// 3b. « … sur toute la planète, en ce moment » : la planète couverte de petits cœurs.
const Planete: React.FC = () => {
	const t = useAbs();
	return (
		<Scene fond={P.nuit}>
			<FondCarton />
			<g transform={`translate(960 560) scale(${pop(t, 33.0, 0.35)}) rotate(${(t - 33) * 6})`}>
				<circle r={330} fill={P.bleu} stroke={ENCRE} strokeWidth={10} />
				<path d="M -250 -120 Q -180 -220 -60 -200 Q 0 -120 -80 -60 Q -160 0 -220 -40 Z M 40 -60 Q 160 -140 250 -60 Q 260 60 160 120 Q 60 140 40 40 Z M -200 120 Q -100 90 -40 180 Q -80 260 -170 220 Z" fill={P.turquoise} stroke={ENCRE} strokeWidth={8} />
				{Array.from({length: 26}, (_, i) => {
					const an = alea(i) * Math.PI * 2;
					const r = alea(i + 30) * 290;
					return t > 33.2 + alea(i + 60) * 1.6 ? <Coeur2D key={i} x={Math.cos(an) * r} y={Math.sin(an) * r} s={0.22} plein={0.4 + 0.6 * alea(i + 5)} /> : null;
				})}
			</g>
			<Etiquette x={960} y={130} texte="toute la planète" a={33.2} taille={52} fond={P.rose} />
			<Gras x={960} y={1010} texte="EN CE MOMENT" a={34.9} taille={60} c="#FFC83D" />
		</Scene>
	);
};

// 3c. « Ce midi, il affiche trois. »
const CeMidiTrois: React.FC = () => (
	<Scene fond={P.nuit}>
		<FondCarton />
		<Coeur2D x={960} y={430} s={2.6} plein={1} />
		<GrosChiffre x={960} y={760} vers={3} a={36.4} duree={0.5} legende="ce midi" taille={230} />
	</Scene>
);

// 4. « Tu avances. » / « Vas-y. » — plan d'ensemble de la table de Léna.
const TableLena: React.FC = () => {
	const t = useAbs();
	const lenaExpr = t < 40.3 ? 'reveur' : t < 41.5 ? 'surpris' : 'joie';
	return (
		<Scene fond={P.mur}>
			<Cadrages coupes={[[37.9, 1000, 560, 1.0], [41.6, 760, 600, 1.4]]}>
				<rect x={-200} y={-200} width={2320} height={760} fill={P.mur} />
				<rect x={-200} y={-200} width={2320} height={220} fill={P.murOmbre} />
				<rect x={-200} y={560} width={2320} height={800} fill={P.sol} />
				<line x1={-200} x2={2120} y1={560} y2={560} stroke={ENCRE} strokeWidth={5} />
				{[160, 1180].map((x) => (
					<rect key={x} x={x} y={90} width={300} height={170} rx={10} fill={P.ciel} stroke={ENCRE} strokeWidth={5} />
				))}
				<PersoA {...LENA} expression={lenaExpr} regard={1} inclin={t < 40.3 ? 8 : 0} x={700} y={1110} s={1.05} graine={4} parle={[[41.6, 42.4]]} />
				<CoeurA x={700} y={1110 - 712 * 1.05} s={1.4} plein={1} eclat={0.4} />
				<rect x={240} y={830} width={980} height={30} fill="#F7F1E6" stroke={ENCRE} strokeWidth={5} />
				<rect x={258} y={860} width={944} height={260} fill={P.turquoise} stroke={ENCRE} strokeWidth={5} />
				<ellipse cx={700} cy={826} rx={80} ry={20} fill={P.papier} stroke={ENCRE} strokeWidth={5} />
				<ellipse cx={1010} cy={828} rx={60} ry={10} fill={P.rose} opacity={0.3} />
				<g transform={`translate(${(1 - entre(t, 37.9, 38.8)) * 260} 0)`}>
					<MaxPlateau x={1360} y={1010} s={1.12} tremble={t < 41.6 ? 0.6 : 0} expression={t < 41.6 ? 'timide' : 'surpris'} />
				</g>
				<Bulle x={400} y={300} texte="Vas-y." a={41.6} qx={600} qy={400} />
				<Etiquette x={1360} y={300} texte="toi" a={38.0} b={39.2} taille={28} />
			</Cadrages>
		</Scene>
	);
};

// 4b. « Je peux ? » — contrechamp par-dessus l'épaule de Max.
const ChampJePeux: React.FC = () => (
	<Scene fond={P.mur}>
		<rect x={-200} y={-200} width={2320} height={560} fill={P.murOmbre} />
		<rect x={1180} y={90} width={300} height={170} rx={10} fill={P.ciel} stroke={ENCRE} strokeWidth={5} />
		<PersoA {...LENA} expression="reveur" regard={-1} inclin={6} x={1180} y={1330} s={1.55} graine={4} />
		<CoeurA x={1180} y={1330 - 712 * 1.55} s={1.6} plein={1} eclat={0.3} />
		<rect x={600} y={1010} width={1300} height={40} fill="#F7F1E6" stroke={ENCRE} strokeWidth={6} />
		<rect x={620} y={1050} width={1260} height={200} fill={P.turquoise} stroke={ENCRE} strokeWidth={6} />
		<Amorce p={MAX} cote={-1} s={2.3} y={1560} />
		<Bulle x={560} y={160} texte="Je peux ?" a={39.2} qx={380} qy={300} />
	</Scene>
);

// 4c. « Elle lève les yeux. »
const LenaLeve: React.FC = () => {
	const t = useAbs();
	return (
		<GrosPlan p={{...LENA, expression: t < 40.8 ? 'reveur' : 'surpris', regard: 1, inclin: t < 40.8 ? 10 : 0}} fond={P.roseClair} rayons cote={0.35} graine={4}>
			<Etiquette x={560} y={300} texte="Léna" a={40.4} taille={44} />
		</GrosPlan>
	);
};

// 5. Sami lâche sa fourchette.
const SamiFourchette: React.FC = () => {
	const t = useAbs();
	const chute = entre(t, 47.3, 47.9, (x) => x * x);
	return (
		<Scene fond={P.mur}>
			<Cadrages coupes={[[42.7, 960, 560, 1.0], [44.5, 960, 560, 1.75], [47.2, 1150, 720, 2.6]]}>
				<rect x={-200} y={-200} width={2320} height={700} fill={P.murOmbre} />
				<rect x={-200} y={500} width={2320} height={900} fill={P.sol} />
				{[200, 1400].map((x) => (
					<rect key={x} x={x} y={80} width={320} height={180} rx={10} fill={P.ciel} stroke={ENCRE} strokeWidth={5} />
				))}
				<PersoA {...HUGO} expression="neutre" regard={1} x={520} y={1090} s={0.9} graine={6} />
				<PersoA {...SAMI} expression={t < 44.5 ? 'neutre' : 'surpris'} regard={-1} brasD={t < 47.3 ? [0.9, 1.6] : [0.5, 0.4]} x={960} y={1060} s={1.05} graine={7} />
				<rect x={300} y={860} width={1320} height={30} fill="#F7F1E6" stroke={ENCRE} strokeWidth={5} />
				<rect x={318} y={890} width={1284} height={260} fill={P.turquoise} stroke={ENCRE} strokeWidth={5} />
				<g transform={`translate(${1135 + chute * 40} ${560 + chute * 290}) rotate(${-30 + chute * 200})`}>
					<rect x={-6} y={-60} width={12} height={90} rx={6} fill="#C9CFE0" stroke={ENCRE} strokeWidth={4} />
					<path d="M -14 -60 L -14 -90 M 0 -60 L 0 -92 M 14 -60 L 14 -90" stroke={ENCRE} strokeWidth={6} strokeLinecap="round" />
				</g>
				<Gras x={1130} y={840} texte="Cling !" a={47.9} taille={60} rot={-8} c={P.moutarde} />
				<Traits x={960} y={1060 - 462 * 1.05} r={150} a={44.6} b={47} />
				<Etiquette x={960} y={330} texte="Sami · pote depuis le CP" a={44.7} b={47.2} taille={30} fond={P.bleu} />
				<Etiquette x={420} y={200} texte="l'autre bout de la cantine" a={42.9} b={44.5} taille={34} />
			</Cadrages>
		</Scene>
	);
};

// 6. Promesse : populaire, célèbre, un peu malheureux.
const Triptyque: React.FC = () => {
	const t = useAbs();
	const {W, H, vertical} = useCadre();
	const cases = [
		{a: 48.6, titre: 'POPULAIRE', fond: '#FFE3EE', expr: 'joie' as const, coeurs: 5},
		{a: 50.5, titre: 'CÉLÈBRE', fond: '#FFF1C9', expr: 'surpris' as const, coeurs: 0},
		{a: 51.6, titre: 'UN PEU MALHEUREUX', fond: '#DDE3F5', expr: 'reveur' as const, coeurs: 0},
	];
	const cw = vertical ? W - 80 : (W - 160) / 3;
	const ch = vertical ? (H - 120) / 3 : H - 200;
	return (
		<Toile fond={ENCRE}>
			{cases.map((c, i) => {
				const v = pop(t, c.a, 0.35);
				if (v <= 0) return null;
				const x = vertical ? 40 : 40 + i * (cw + 40);
				const y = vertical ? 40 + i * (ch + 20) : 100;
				const id = `trip${i}`;
				const s = vertical ? 0.5 : 0.95;
				return (
					<g key={i} transform={`translate(${x + cw / 2} ${y + ch / 2}) scale(${v}) translate(${-cw / 2} ${-ch / 2})`}>
						<clipPath id={id}>
							<rect width={cw} height={ch} rx={30} />
						</clipPath>
						<rect width={cw} height={ch} rx={30} fill={c.fond} />
						<g clipPath={`url(#${id})`}>
							{i === 1
								? Array.from({length: 8}, (_, k) => {
										const on = Math.floor(t * 6 + k) % 3 === 0;
										return on ? <circle key={k} cx={alea(k) * cw} cy={alea(k + 4) * ch * 0.7} r={30} fill="#fff" opacity={0.9} /> : null;
									})
								: null}
							{i === 2 ? (
								<g>
									<ellipse cx={cw / 2} cy={ch * 0.18} rx={120} ry={45} fill="#9AA3C7" stroke={ENCRE} strokeWidth={5} />
									{Array.from({length: 7}, (_, k) => (
										<line key={k} x1={cw / 2 - 90 + k * 30} x2={cw / 2 - 100 + k * 30} y1={ch * 0.24 + ((t * 300 + k * 40) % 120)} y2={ch * 0.24 + ((t * 300 + k * 40) % 120) + 26} stroke="#3A7FD8" strokeWidth={6} strokeLinecap="round" />
									))}
								</g>
							) : null}
							<PersoA {...MAX} expression={c.expr} regard={0} brasG={i === 0 ? [2.4, 0.4] : [0.3, 0.15]} brasD={i === 0 ? [2.4, 0.4] : [0.3, 0.15]} x={cw / 2} y={ch + (vertical ? 120 : 10)} s={s} graine={i + 10} />
							{Array.from({length: c.coeurs}, (_, k) => (
								<CoeurA key={k} x={cw * (0.15 + 0.17 * k)} y={ch * (0.2 + 0.12 * (k % 2))} s={vertical ? 0.5 : 0.7} plein={0.6 + 0.4 * alea(k)} a={c.a + 0.1 * k} />
							))}
						</g>
						<rect width={cw} height={ch} rx={30} fill="none" stroke={P.papier} strokeWidth={8} />
						<Gras x={cw / 2} y={vertical ? 80 : 110} texte={c.titre} taille={c.titre.length > 12 && !vertical ? 44 : vertical ? 58 : 60} c={P.papier} />
					</g>
				);
			})}
		</Toile>
	);
};

// 7. Dans un an, à 2 000 m : un cœur minuscule au ras de la neige (plan d'émotion, découpé en 3 cadrages).
const Montagne: React.FC = () => {
	const t = useAbs();
	const clignote = 0.55 + 0.45 * Math.abs(Math.sin(t * 2.4));
	return (
		<Scene fond="#2A2A6E">
			<defs>
				<linearGradient id="crepuscule1" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0%" stopColor="#2A2A6E" />
					<stop offset="55%" stopColor="#8E5BA8" />
					<stop offset="100%" stopColor="#FFB27A" />
				</linearGradient>
				<filter id="lueur1" x="-2" y="-2" width="5" height="5">
					<feGaussianBlur stdDeviation="18" />
				</filter>
			</defs>
			<Cadrages coupes={[[53, 960, 540, 1.0], [55.4, 1010, 800, 2.2], [58.6, 1010, 860, 4.2]]}>
				<rect x={-200} y={-200} width={2320} height={1480} fill="url(#crepuscule1)" />
				{[[180, 90], [420, 160], [760, 70], [1100, 130], [1380, 60], [1700, 150], [1820, 60]].map(([x, y], i) => (
					<circle key={i} cx={x} cy={y} r={3 + (i % 3)} fill="#FFF8E7" opacity={0.6 + 0.4 * Math.sin(t * 2 + i)} />
				))}
				<path d="M -200 640 L 260 360 L 420 500 L 640 280 L 900 560 L 1150 330 L 1420 520 L 1650 300 L 2120 560 L 2120 1300 L -200 1300 Z" fill="#6E5A9E" stroke={ENCRE} strokeWidth={5} strokeLinejoin="round" />
				<path d="M 260 360 L 320 430 L 290 420 L 250 450 L 210 410 Z M 640 280 L 720 380 L 680 370 L 640 400 L 590 350 Z M 1150 330 L 1220 410 L 1180 405 L 1140 430 L 1100 390 Z M 1650 300 L 1720 380 L 1680 375 L 1640 400 L 1600 360 Z" fill="#FFF4FB" stroke={ENCRE} strokeWidth={4} strokeLinejoin="round" />
				<path d="M -200 760 Q 600 600 1100 700 Q 1500 780 2120 680 L 2120 1300 L -200 1300 Z" fill="#F4F0FF" stroke={ENCRE} strokeWidth={5} />
				<path d="M -200 880 Q 700 760 1300 850 Q 1650 900 2120 840 L 2120 1300 L -200 1300 Z" fill="#E4DDF7" />
				<circle cx={1010} cy={872} r={46} fill={P.rose} opacity={0.55 * clignote} filter="url(#lueur1)" />
				<Coeur2D x={1010} y={872} s={0.42} plein={0.18 * clignote} />
				<path d="M 960 884 Q 1010 870 1060 884" stroke="#F4F0FF" strokeWidth={10} fill="none" strokeLinecap="round" />
				<Etiquette x={1010} y={760} texte="presque éteint" a={56.5} b={58.6} taille={22} vers={[1010, 850]} />
			</Cadrages>
			{Array.from({length: 40}, (_, i) => {
				const x = (alea(i) * 2100 + osc(t, 0.2, 30, i)) % 1920;
				const y = ((alea(i + 20) * 1080 + (t - 53) * (40 + alea(i + 5) * 50)) % 1100) - 10;
				return <circle key={i} cx={x} cy={y} r={2 + alea(i + 9) * 4} fill="#fff" opacity={0.85} />;
			})}
			<Pilule x={1600} y={140} texte="2 000 m" a={54.0} fond={P.bleu} />
			<Etiquette x={300} y={140} texte="dans un an" a={53.2} taille={40} fond={P.rose} />
		</Scene>
	);
};

// 7b. « Et tu seras le seul à le voir. »
const MaxSeul: React.FC = () => (
	<GrosPlan p={{...MAX, expression: 'neutre', regard: 0}} fond="#2A2A6E" cote={0} zoom={3.1}>
		<Etiquette x={960} y={960} texte="le seul à le voir" a={61.4} taille={46} fond={P.rose} />
	</GrosPlan>
);

// 8. Toute la cantine te regarde… enfin, c'est ce que tu crois.
const CantineFixe: React.FC = () => {
	const t = useAbs();
	const ambiance = t < 68.0 ? 'fixe' : 'assiette';
	return (
		<Scene fond={P.mur}>
			<Cadrages
				coupes={[
					[62.7, 1500, 760, 1.7], // Max, plateau en main
					[65.0, 900, 600, 1.0], // toute la cantine
					[66.3, 560, 560, 2.3], // les visages tournés vers toi
					[67.6, 900, 600, 1.0], // … enfin
				]}
			>
				<Cantine ambiance={ambiance} coeurs={false} placeLibre={false} enfants={<MaxPlateau expression={ambiance === 'fixe' ? 'surpris' : 'timide'} tremble={ambiance === 'fixe' ? 1.3 : 0.2} />} />
				{ambiance === 'fixe'
					? [210, 330, 720, 900, 140, 560, 1010].map((x, i) => <Gras key={i} x={x} y={i < 4 ? 300 : 360} texte="!" a={65.1 + i * 0.1} taille={56} c={P.rose} />)
					: null}
				<Etiquette x={1500} y={480} texte="ton problème" a={63.9} b={65.0} taille={34} />
			</Cadrages>
			<Gras x={960} y={540} texte="PSCHHH…" a={68.0} b={69.6} taille={110} rot={-6} c={P.ciel} />
		</Scene>
	);
};

// Le tee-shirt du chanteur ringard (dessin posé sur le buste de Max).
const TeeShirtChanteur: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
	<g transform={`translate(${x} ${y - 280 * s}) scale(${s * 0.62})`}>
		<circle r={46} fill="#F6D2B5" stroke={ENCRE} strokeWidth={5} />
		<path d="M -50 -10 Q -60 -60 0 -62 Q 60 -60 50 -10 Q 60 30 46 50 L 30 10 Q 0 -30 -30 10 L -46 50 Q -60 30 -50 -10 Z" fill="#8A5A2B" stroke={ENCRE} strokeWidth={5} />
		<path d="M -22 18 Q 0 8 22 18" stroke={ENCRE} strokeWidth={9} strokeLinecap="round" fill="none" />
		<circle cx={-14} cy={-6} r={5} fill={ENCRE} />
		<circle cx={14} cy={-6} r={5} fill={ENCRE} />
	</g>
);

// 9. L'effet projecteur (Cornell, 2000) — découpé : l'étudiant, le tee-shirt, ce qu'il croit, la réalité.
const Projecteur: React.FC = () => {
	const t = useAbs();
	const mx = 380;
	const my = 890;
	const s = 1.05;
	return (
		<Toile fond={P.creme}>
			<Cadrages
				coupes={[
					[69.7, 960, 540, 1.0],
					[73.2, 380, 600, 3.0], // le tee-shirt
					[77.8, 1260, 560, 1.6], // ce qu'il croit
					[80.3, 1200, 720, 2.0], // la réalité
				]}
			>
				<rect x={-200} y={-200} width={2320} height={1480} fill={P.creme} />
				<path d={`M ${mx} -40 L ${mx - 240} ${my - 10} L ${mx + 240} ${my - 10} Z`} fill="#FFE7A3" opacity={0.7 * entre(t, 69.8, 70.4)} />
				<ellipse cx={mx} cy={my - 10} rx={240 * s} ry={36 * s} fill="#FFE7A3" />
				<PersoA {...MAX} motif="uni" haut="#F4A22D" expression={t < 78 ? 'timide' : 'surpris'} regard={1} x={mx} y={my} s={s} graine={12} />
				<TeeShirtChanteur x={mx} y={my} s={s} />
				<Reel x={760} y={250} source="Gilovich et al., Cornell, 2000" a={70.4} taille={34} />
				<Etiquette x={380} y={470} texte="chanteur ringard" a={74.6} taille={16} />
				<Barre x={760} y={430} w={1000} pct={0.5} a={77.9} c={P.moutarde} label="Ce qu'il croit" valeur="50 %" />
				<Barre x={760} y={700} w={1000} pct={0.25} a={80.4} c={P.turquoise} label="La réalité" valeur="≈ 25 %" />
				<text x={760} y={930} fontFamily={POLICE} fontWeight={600} fontSize={30} fill={P.encreDouce} opacity={entre(t, 81, 81.5)}>
					Gens qui ont remarqué le tee-shirt
				</text>
				<Etiquette x={1560} y={650} texte="1 sur 4" a={81.7} taille={30} fond={P.rose} />
			</Cadrages>
		</Toile>
	);
};

// 9b. « … avant d'entrer dans une salle pleine. »
const SallePleine: React.FC = () => {
	const t = useAbs();
	const mx = 1900 - entre(t, 75.9, 76.6) * 260;
	return (
		<Scene fond={P.mur}>
			<rect x={0} y={0} width={1920} height={260} fill={P.murOmbre} />
			<rect x={300} y={90} width={700} height={240} rx={10} fill="#2F5D50" stroke={ENCRE} strokeWidth={6} />
			<rect x={0} y={560} width={1920} height={600} fill={P.sol} />
			{[0, 1].map((r) =>
				FIGURANTS.slice(0, 6).map((f, i) => (
					<PersoA key={`${r}-${i}`} {...f} expression={t > 76.6 ? 'surpris' : 'neutre'} regard={1} x={120 + i * 230 + r * 110} y={r === 0 ? 820 : 1080} s={r === 0 ? 0.62 : 0.8} graine={r * 10 + i} />
				)),
			)}
			<PersoA {...MAX} motif="uni" haut="#F4A22D" expression="timide" regard={-1} x={mx} y={1000} s={0.95} graine={12} />
			<TeeShirtChanteur x={mx} y={1000} s={0.95} />
			<Etiquette x={650} y={210} texte="salle pleine" a={76.5} taille={44} />
		</Scene>
	);
};

// 9c. « On appelle ça l'effet projecteur. »
const CartonProjecteur: React.FC = () => {
	const t = useAbs();
	return (
		<Scene fond={P.nuit}>
			<FondCarton />
			<path d="M 960 -40 L 640 760 L 1280 760 Z" fill="#FFE7A3" opacity={0.25 * entre(t, 82.6, 83.0)} />
			<ellipse cx={960} cy={760} rx={330} ry={50} fill="#FFE7A3" opacity={0.5 * entre(t, 82.6, 83.0)} />
			<Gras x={960} y={470} texte="L'EFFET" a={82.7} taille={110} c={P.papier} />
			<Gras x={960} y={640} texte="PROJECTEUR" a={83.4} taille={150} c="#FFC83D" />
		</Scene>
	);
};

// 10. Les autres pensent surtout à leur assiette.
const CantineAssiette: React.FC = () => (
	<Scene fond={P.mur}>
		<Cadrages coupes={[[84.7, 620, 560, 1.35], [86.0, 330, 620, 2.8]]}>
			<Cantine ambiance="assiette" coeurs={false} placeLibre={false} />
			<Etiquette x={330} y={760} texte="leur assiette" a={86.1} taille={20} />
		</Cadrages>
	</Scene>
);

// 11. Le compteur dit trois : Léna, Yasmine… et le troisième ? (recadré carte par carte)
const TroisCoeurs: React.FC = () => {
	const t = useAbs();
	const {W, vertical} = useCadre();
	const cartes = [
		{a: 89.1, nom: 'Léna', p: {...LENA, expression: 'joie' as const}, plein: 1, n: '1'},
		{a: 91.1, nom: 'Yasmine', sous: "cours d'espagnol", p: {...YASMINE, expression: 'timide' as const}, plein: 0.5, n: '2'},
		{a: 95.6, nom: '???', p: null, plein: 0.1, n: '3'},
	];
	const cw = vertical ? W - 160 : 480;
	const ch = vertical ? 330 : 560;
	const contenu = (
		<g>
			<Gras x={W / 2} y={vertical ? 110 : 130} texte="♥ 3" taille={vertical ? 110 : 120} c={P.rose} a={87.3} />
			{cartes.map((c, i) => {
				const v = pop(t, c.a, 0.35);
				if (v <= 0) return null;
				const x = vertical ? 80 : W / 2 - (3 * cw + 2 * 60) / 2 + i * (cw + 60);
				const y = vertical ? 200 + i * (ch + 40) : 260;
				return (
					<g key={i} transform={`translate(${x + cw / 2} ${y + ch / 2}) scale(${v}) translate(${-cw / 2} ${-ch / 2})`}>
						<rect x={10} y={10} width={cw} height={ch} rx={36} fill={ENCRE} />
						<rect width={cw} height={ch} rx={36} fill={P.papier} stroke={ENCRE} strokeWidth={7} />
						<text x={40} y={vertical ? 80 : 90} fontFamily={POLICE} fontWeight={800} fontSize={64} fill={P.rose}>
							{c.n}
						</text>
						{c.p ? (
							<Medaillon x={vertical ? 190 : cw / 2} y={vertical ? ch / 2 + 10 : 250} r={vertical ? 110 : 130} p={c.p} />
						) : (
							<g>
								<circle cx={vertical ? 190 : cw / 2} cy={vertical ? ch / 2 + 10 : 250} r={vertical ? 110 : 130} fill="#EDE7F7" stroke={ENCRE} strokeWidth={7} strokeDasharray="20 14" />
								<text x={vertical ? 190 : cw / 2} y={(vertical ? ch / 2 + 10 : 250) + 50} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={150} fill={P.encreDouce} opacity={0.7 + 0.3 * Math.sin(t * 4)}>
									?
								</text>
							</g>
						)}
						<CoeurA x={vertical ? cw - 120 : cw - 90} y={vertical ? 90 : 110} s={0.8} plein={c.plein} pulse={c.plein} />
						<text x={vertical ? 340 : cw / 2} y={vertical ? ch / 2 + 20 : 460} textAnchor={vertical ? 'start' : 'middle'} fontFamily={POLICE} fontWeight={800} fontSize={60} fill={ENCRE}>
							{c.nom}
						</text>
						{c.sous ? (
							<text x={vertical ? 340 : cw / 2} y={vertical ? ch / 2 + 75 : 510} textAnchor={vertical ? 'start' : 'middle'} fontFamily={POLICE} fontWeight={600} fontSize={34} fill={P.encreDouce}>
								{c.sous}
							</text>
						) : null}
					</g>
				);
			})}
		</g>
	);
	return (
		<Toile fond="#FFE3EE">
			{vertical ? (
				contenu
			) : (
				<Cadrages
					coupes={[
						[87.2, 960, 540, 1.0],
						[89.1, 420, 540, 1.7], // Léna
						[91.1, 960, 540, 1.7], // Yasmine
						[93.3, 1150, 400, 3.0], // cœur à moitié plein
						[94.8, 960, 540, 1.0],
						[95.6, 1500, 540, 1.7], // le troisième ?
					]}
				>
					<rect x={-200} y={-200} width={2320} height={1480} fill="#FFE3EE" />
					{contenu}
				</Cadrages>
			)}
		</Toile>
	);
};

export const PLANS: Plan[] = [
	{de: 0, C: Ouverture, nom: 'ouverture', sfx: [[0.1, 'souffle', 0.4], [2.3, 'whoosh', 0.6], [4.5, 'pop', 0.6]]},
	{de: 7.8, C: LenaPasse, nom: 'lena-passe', sfx: [[8.7, 'pop', 0.5]]},
	{de: 10.9, C: MaxInquiet, nom: 'max-inquiet', sfx: [[10.9, 'whoosh', 0.5]]},
	{de: 12.7, C: Rateau, nom: 'rateau', sfx: [[12.8, 'vibre', 0.8]]},
	{de: 15.2, C: Ouverture, nom: 'coeur-lena', sfx: [[15.3, 'pop'], [19.6, 'ding', 0.8]]},
	{de: 20.7, C: GrosPlanYeux, nom: 'gros-plan', sfx: [[20.8, 'whoosh'], [21.0, 'pop'], [21.4, 'pop']]},
	{de: 22.6, C: CantineCoeurs, nom: 'cantine-coeurs', sfx: [[22.7, 'pop', 0.6], [24.3, 'pop', 0.6]]},
	{de: 25.9, C: JaugeCoeurs, nom: 'jauge', compteur: false, sfx: [[25.9, 'clic'], [26.4, 'pop'], [27.1, 'pop'], [28.3, 'ding', 0.7]]},
	{de: 29.2, C: CompteurNait, type: 'plein', nom: 'compteur-nait', sfx: [[29.6, 'ding'], [31.0, 'plus', 0.7], [31.6, 'plus', 0.7], [32.2, 'plus', 0.7]]},
	{de: 33.0, C: Planete, nom: 'planete', compteur: false, sfx: [[33.0, 'whoosh', 0.6]]},
	{de: 35.8, C: CeMidiTrois, nom: 'ce-midi-trois', compteur: false, sfx: [[36.4, 'plus', 0.8]]},
	{de: 37.9, C: TableLena, nom: 'table-lena'},
	{de: 39.2, C: ChampJePeux, nom: 'je-peux', sfx: [[39.2, 'pop', 0.6]]},
	{de: 40.3, C: LenaLeve, nom: 'lena-leve', sfx: [[40.4, 'coeur', 0.6]]},
	{de: 41.6, C: TableLena, nom: 'vas-y', sfx: [[41.6, 'pop', 0.6]]},
	{de: 42.7, C: SamiFourchette, nom: 'sami-fourchette', sfx: [[44.5, 'whoosh', 0.5], [47.9, 'tic', 1.2]]},
	{de: 48.5, C: Triptyque, type: 'plein', nom: 'triptyque', sfx: [[48.6, 'clic'], [50.5, 'clic'], [51.6, 'clic']]},
	{de: 53.0, C: Montagne, nom: 'montagne', compteur: false, sfx: [[53.0, 'souffle', 0.9], [55.4, 'coeur', 0.7], [58.6, 'coeur', 0.7]]},
	{de: 61.1, C: MaxSeul, nom: 'max-seul', compteur: false},
	{de: 62.7, C: CantineFixe, nom: 'cantine-fixe', sfx: [[65.0, 'boum', 0.5], [68.0, 'whoosh']]},
	{de: 69.7, C: Projecteur, type: 'plein', nom: 'projecteur', sfx: [[70.4, 'clic'], [73.2, 'whoosh', 0.5]]},
	{de: 75.9, C: SallePleine, nom: 'salle-pleine', compteur: false},
	{de: 77.8, C: Projecteur, type: 'plein', nom: 'projecteur-barres', sfx: [[77.9, 'plus', 0.6], [80.4, 'moins', 0.6]]},
	{de: 82.6, C: CartonProjecteur, nom: 'effet-projecteur', compteur: false, sfx: [[82.7, 'ding', 0.8]]},
	{de: 84.7, C: CantineAssiette, nom: 'cantine-assiette'},
	{de: 87.2, C: TroisCoeurs, type: 'plein', nom: 'trois-coeurs', sfx: [[89.1, 'pop'], [91.1, 'pop'], [95.6, 'pop']]},
];
