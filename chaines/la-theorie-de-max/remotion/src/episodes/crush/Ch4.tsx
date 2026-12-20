// Chapitre 4 — Au-dessus de Sami (4:42 → 6:16). Temps absolus calés sur mots.json (¶15 à ¶20).
import React from 'react';
import {Coeur2D} from '../../plat/Plat';
import {BusInterieur} from './decors';
import {CLARA, FIGURANTS, LENA, MAX, SAMI} from './persos';
import {
	Amorce,
	Barre,
	Bulle,
	Cadrages,
	Camera,
	Etiquette,
	FondCarton,
	GrosChiffre,
	GrosPlan,
	CoeurA,
	ENCRE,
	Etincelle,
	Gras,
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
	easeIn,
	easeOut,
	entre,
	fr,
	osc,
	pop,
	useAbs,
	useCadre,
	vis,
} from './kit';
import type {Plan} from './plan';
import type {CleCam} from './kit';

/** Coupes nettes sur un plan « plein » : seulement en 16:9 (en vertical, la toile n'a pas les mêmes coordonnées). */
const Coupes16: React.FC<{coupes: CleCam[]; children: React.ReactNode}> = ({coupes, children}) => {
	const {vertical} = useCadre();
	return vertical ? <>{children}</> : <Cadrages coupes={coupes}>{children}</Cadrages>;
};

const COEUR_D = 'M0,38 C-58,2 -64,-44 -30,-50 C-13,-53 -3,-43 0,-33 C3,-43 13,-53 30,-50 C64,-44 58,2 0,38 Z';

/** Contour de cœur en pointillés : la place vide au-dessus d'une tête. */
const CoeurVide: React.FC<{x: number; y: number; s: number; a?: number; b?: number; c?: string; op?: number}> = ({x, y, s, a = -1e9, b, c = P.encreDouce, op = 1}) => {
	const t = useAbs();
	const v = vis(t, a, b, 0.35);
	if (v <= 0.001) return null;
	return <path transform={`translate(${x} ${y}) scale(${s * v})`} d={COEUR_D} fill="none" stroke={c} strokeWidth={5 / s} strokeDasharray={`${14 / s} ${10 / s}`} strokeLinejoin="round" opacity={op} />;
};

/** Tampon (coche ou croix, ou texte) qui s'écrase sur la case. */
const Tampon: React.FC<{x: number; y: number; ok: boolean; a: number; taille?: number}> = ({x, y, ok, a, taille = 90}) => {
	const t = useAbs();
	const v = pop(t, a, 0.25);
	if (v <= 0.001) return null;
	const c = ok ? '#2FB36A' : '#E5484D';
	return (
		<g transform={`translate(${x} ${y}) scale(${v * (1.6 - 0.6 * Math.min(1, (t - a) / 0.25))}) rotate(-8)`}>
			<circle r={taille * 0.75} fill={P.papier} stroke={c} strokeWidth={12} />
			{ok ? (
				<path d={`M ${-taille * 0.38} 0 L ${-taille * 0.1} ${taille * 0.3} L ${taille * 0.42} ${-taille * 0.32}`} stroke={c} strokeWidth={18} fill="none" strokeLinecap="round" strokeLinejoin="round" />
			) : (
				<path d={`M ${-taille * 0.32} ${-taille * 0.32} L ${taille * 0.32} ${taille * 0.32} M ${taille * 0.32} ${-taille * 0.32} L ${-taille * 0.32} ${taille * 0.32}`} stroke={c} strokeWidth={18} strokeLinecap="round" />
			)}
		</g>
	);
};

// ——— 1. Au-dessus de Sami, rien : « Sami : 0 » ———
const SamiZero: React.FC = () => {
	const t = useAbs();
	const sami = t < 288.1 ? 'neutre' : 'joie';
	return (
		<Scene fond="#BFE3FF">
			<Cadrages
				coupes={[
					[282.5, 940, 560, 1.0],
					[283.3, 1180, 640, 1.7],
					[285.45, 1180, 420, 2.4],
					[286.3, 940, 620, 1.3],
					[288.1, 1180, 640, 2.2],
					[288.9, 700, 640, 2.2],
					[290.25, 1180, 300, 1.9],
					[291.7, 1180, 360, 2.8],
				]}
			>
				{/* la cour : ciel, bâtiment, sol */}
				<rect x={-400} y={-400} width={2720} height={1000} fill="#BFE3FF" />
				<rect x={-400} y={180} width={2720} height={470} fill="#FFE1CC" stroke={ENCRE} strokeWidth={5} />
				{[-200, 160, 520, 1280, 1640, 2000].map((x) => (
					<g key={x}>
						<rect x={x} y={250} width={220} height={150} rx={8} fill={P.ciel} stroke={ENCRE} strokeWidth={5} />
						<line x1={x + 110} x2={x + 110} y1={250} y2={400} stroke={ENCRE} strokeWidth={5} />
					</g>
				))}
				<rect x={860} y={420} width={200} height={230} fill={P.turquoise} stroke={ENCRE} strokeWidth={5} />
				<rect x={-400} y={650} width={2720} height={900} fill="#E7CFA6" />
				<line x1={-400} x2={2320} y1={650} y2={650} stroke={ENCRE} strokeWidth={5} />
				<path d="M 300 120 q 40 -30 80 0 q 40 -30 80 0" stroke={P.papier} strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.9} />
				<PersoA {...MAX} expression={t < 290.3 ? 'neutre' : 'timide'} regard={1} x={700} y={1080} s={1.0} graine={41} />
				<PersoA {...SAMI} expression={sami} regard={-1} brasD={t > 288.2 && t < 290.2 ? [2.5, 0.35 + osc(t, 2.2, 0.25)] : [0.3, 0.15]} x={1180} y={1080} s={1.0} graine={42} />
				{/* la place vide : un contour qui clignote, puis un zéro */}
				<CoeurVide x={1180} y={360} s={1.45} a={285.4} op={0.55 + 0.45 * Math.abs(Math.sin(t * 3))} />
				<Gras x={1180} y={390} texte="0" a={290.6} taille={80} c={P.encreDouce} contour={P.papier} />
				<Pilule x={1180} y={200} texte="Sami : 0" a={290.4} fond={P.encreDouce} taille={48} />
				<Gras x={1180} y={260} texte="?" a={286.2} b={290.2} taille={70} c={P.encreDouce} contour={P.papier} />
				<Etiquette x={1420} y={700} texte="Sami" vers={[1250, 760]} a={283.4} b={285.1} />
				<Etiquette x={1180} y={500} texte="Rien au-dessus" a={285.6} b={286.3} taille={26} />
				<Etiquette x={940} y={360} texte="Ton meilleur pote" a={288.95} b={290.25} taille={26} />
				<Etiquette x={480} y={640} texte="Toi" vers={[620, 640]} a={288.95} b={290.25} />
			</Cadrages>
		</Scene>
	);
};

// ——— 2. Tu choisis tes journées en fonction du nombre ———
const Panneau: React.FC<{x: number; y: number; w: number; h: number; titre: string; a: number; b?: number; fond: string; children: React.ReactNode; idc: string}> = ({x, y, w, h, titre, a, b, fond, children, idc}) => {
	const t = useAbs();
	const v = vis(t, a, b, 0.35);
	if (v <= 0.001) return null;
	return (
		<g transform={`translate(${x + w / 2} ${y + h / 2}) scale(${v}) translate(${-w / 2} ${-h / 2})`}>
			<rect x={10} y={10} width={w} height={h} rx={34} fill={ENCRE} />
			<clipPath id={idc}>
				<rect width={w} height={h} rx={34} />
			</clipPath>
			<rect width={w} height={h} rx={34} fill={fond} />
			<g clipPath={`url(#${idc})`}>{children}</g>
			<rect width={w} height={h} rx={34} fill="none" stroke={ENCRE} strokeWidth={7} />
			<rect x={w / 2 - (titre.length * 22 + 50) / 2} y={-34} width={titre.length * 22 + 50} height={68} rx={34} fill={P.papier} stroke={ENCRE} strokeWidth={6} />
			<text x={w / 2} y={14} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={40} fill={ENCRE}>
				{titre}
			</text>
		</g>
	);
};

const Choix: React.FC = () => {
	const t = useAbs();
	const {W, H, vertical} = useCadre();
	// phase 0 : les jours de la semaine, chacun avec son nombre de cœurs
	const jours = [
		{j: 'LUN', n: 12},
		{j: 'MAR', n: 340},
		{j: 'MER', n: 85},
		{j: 'JEU', n: 2100},
		{j: 'VEN', n: 40},
	];
	const phase0 = t < 297.1;
	// cases des duels : côte à côte en 16:9, empilées en vertical
	const pw = vertical ? W - 120 : (W - 300) / 2;
	const ph = vertical ? (H - 220) / 2 : H - 330;
	const px = (i: number) => (vertical ? 60 : 120 + i * (pw + 60));
	const py = (i: number) => (vertical ? 100 + i * (ph + 60) : 230);
	const sP = vertical ? 0.42 : 0.55;
	const fin1 = 301.5;
	return (
		<Toile fond="#FFF1E2">
			<Coupes16
				coupes={[
					[292.6, 960, 540, 1.0],
					[294.75, 1295, 560, 1.75],
					[297.15, 960, 540, 1.0],
					[299.1, 1395, 600, 1.6],
					[301.55, 960, 540, 1.0],
					[302.8, 1395, 600, 1.6],
				]}
			>
			{phase0 ? (
				<g>
					<Gras x={W / 2} y={vertical ? 170 : 170} texte={vertical ? 'Tes journées…' : 'Tes journées, au nombre de cœurs'} taille={vertical ? 76 : 80} c={P.papier} a={292.8} />
					{vertical ? <Gras x={W / 2} y={260} texte="au nombre de cœurs" taille={68} c={P.rose} a={293.4} /> : null}
					{jours.map((d, i) => {
						const tw = vertical ? W - 200 : 300;
						const th = vertical ? 140 : 380;
						const x = vertical ? 100 : 110 + i * 345;
						const y = vertical ? 320 + i * 165 : 360;
						const a = 293.4 + i * 0.45;
						const v = pop(t, a, 0.3);
						if (v <= 0) return null;
						const best = d.n === 2100;
						const choisi = best && t > 296.3;
						return (
							<g key={i} transform={`translate(${x + tw / 2} ${y + th / 2}) scale(${v * (choisi ? 1 + 0.06 * Math.sin(Math.min(1, (t - 296.3) / 0.3) * Math.PI) : 1)}) translate(${-tw / 2} ${-th / 2})`}>
								<rect x={8} y={8} width={tw} height={th} rx={26} fill={ENCRE} />
								<rect width={tw} height={th} rx={26} fill={choisi ? '#FFE3EE' : P.papier} stroke={choisi ? P.rose : ENCRE} strokeWidth={choisi ? 12 : 6} />
								<text x={vertical ? 60 : tw / 2} y={vertical ? th / 2 + 22 : 80} textAnchor={vertical ? 'start' : 'middle'} fontFamily={POLICE} fontWeight={800} fontSize={60} fill={ENCRE}>
									{d.j}
								</text>
								<Coeur2D x={vertical ? tw / 2 + 40 : tw / 2} y={vertical ? th / 2 : 200} s={vertical ? 0.75 : 1.0} plein={Math.min(1, d.n / 2100 + 0.08)} />
								<text x={vertical ? tw - 50 : tw / 2} y={vertical ? th / 2 + 22 : 330} textAnchor={vertical ? 'end' : 'middle'} fontFamily={POLICE} fontWeight={800} fontSize={54} fill={P.rose}>
									{fr(d.n)}
								</text>
							</g>
						);
					})}
				</g>
			) : null}
			{/* duel 1 : la soirée contre le match de Sami */}
			<Panneau idc="c4p1" x={px(0)} y={py(0)} w={pw} h={ph} titre="La soirée" a={297.2} b={fin1} fond="#3A2E6E">
				{Array.from({length: 9}, (_, k) => (
					<circle key={k} cx={(k + 0.5) * (pw / 9)} cy={40 + (k % 2) * 16} r={14} fill={['#FFD34D', '#FF8FB1', '#9AD4FF'][k % 3]} opacity={0.6 + 0.4 * Math.abs(Math.sin(t * 3 + k))} />
				))}
				<path d={`M 0 40 Q ${pw / 2} 90 ${pw} 40`} stroke={P.papier} strokeWidth={4} fill="none" />
				{[0.2, 0.4, 0.6, 0.8].map((k, i) => (
					<g key={i}>
						<PersoA {...FIGURANTS[i]} expression="joie" regard={i % 2 ? -1 : 1} x={pw * k} y={ph + 40} s={sP} inclin={osc(t, 1.6, 6, i * 0.3)} graine={50 + i} brasD={[2.4, 0.4]} />
						<CoeurA x={pw * k} y={ph + 40 - 712 * sP} s={sP * 1.3} plein={0.5 + 0.5 * alea(i + 3)} a={297.6 + i * 0.15} />
					</g>
				))}
				<Pilule x={pw - 140} y={ph - 70} texte="♥ 214" a={298.2} taille={44} />
			</Panneau>
			<Panneau idc="c4p2" x={px(1)} y={py(1)} w={pw} h={ph} titre="Le match de Sami" a={297.6} b={fin1} fond="#BFE8C9">
				<rect x={0} y={ph * 0.62} width={pw} height={ph} fill="#7BCB7F" />
				{/* cage */}
				<g transform={`translate(${pw * 0.72} ${ph * 0.62})`} fill="none" stroke={P.papier} strokeWidth={8}>
					<path d="M -110 0 L -110 -150 L 110 -150 L 110 0" />
					<path d="M -110 -150 L -80 -120 L -80 0 M 110 -150 L 80 -120 L 80 0" opacity={0.6} />
				</g>
				<PersoA {...SAMI} expression="neutre" regard={-1} x={pw * 0.32} y={ph + 30} s={sP} graine={55} />
				<g transform={`translate(${pw * 0.32 + 90} ${ph - 20})`}>
					<circle r={26} fill={P.papier} stroke={ENCRE} strokeWidth={5} />
					<path d="M -10 -8 L 10 -8 L 14 8 L 0 16 L -14 8 Z" fill={ENCRE} />
				</g>
				<CoeurVide x={pw * 0.32} y={ph + 30 - 712 * sP} s={sP * 1.3} />
				<Pilule x={pw - 120} y={ph - 70} texte="♥ 0" a={298.6} fond={P.encreDouce} taille={44} />
			</Panneau>
			<Tampon x={px(0) + pw - 70} y={py(0) + 70} ok a={298.5} />
			<Tampon x={px(1) + pw - 70} y={py(1) + 70} ok={false} a={300.4} />
			{/* duel 2 : la table de Léna contre la vôtre */}
			<Panneau idc="c4p3" x={px(0)} y={py(0)} w={pw} h={ph} titre="La table de Léna" a={301.6} fond="#FFE3EE">
				<Medaillon x={pw / 2} y={ph * 0.48} r={vertical ? 150 : 190} p={{...LENA, expression: 'joie'}} />
				<CoeurA x={pw / 2 + (vertical ? 200 : 230)} y={ph * 0.48 - (vertical ? 110 : 140)} s={vertical ? 1.0 : 1.2} plein={1} eclat={0.5} />
			</Panneau>
			<Panneau idc="c4p4" x={px(1)} y={py(1)} w={pw} h={ph} titre="Votre table" a={301.9} fond="#DDE3F5">
				<Medaillon x={pw / 2} y={ph * 0.48} r={vertical ? 150 : 190} p={{...SAMI, expression: 'neutre'}} fond="#C9D6F2" />
				<CoeurVide x={pw / 2 + (vertical ? 200 : 230)} y={ph * 0.48 - (vertical ? 110 : 140)} s={vertical ? 1.0 : 1.2} />
			</Panneau>
			{t > 301.6 ? (
				<g>
					<Tampon x={px(0) + pw - 70} y={py(0) + 70} ok a={302.2} />
					<Tampon x={px(1) + pw - 70} y={py(1) + 70} ok={false} a={303.3} />
				</g>
			) : null}
			</Coupes16>
		</Toile>
	);
};

// ——— 3. L'anniversaire : 23 h, le gâteau est fini ———
const Anniversaire: React.FC = () => {
	const t = useAbs();
	const entre1 = entre(t, 304.3, 305.3, easeOut);
	const hAig = (11 / 12) * 360;
	return (
		<Scene fond="#E9C9A6">
			<Cadrages
				coupes={[
					[304.1, 960, 540, 1.0],
					[305.95, 560, 640, 1.8],
					[306.5, 960, 470, 3.0],
					[307.75, 980, 770, 2.4],
					[308.6, 1440, 620, 2.0],
				]}
			>
				<rect x={-400} y={-400} width={2720} height={1100} fill="#E9C9A6" />
				<rect x={-400} y={700} width={2720} height={800} fill="#B98A5E" />
				<line x1={-400} x2={2320} y1={700} y2={700} stroke={ENCRE} strokeWidth={5} />
				{/* fenêtre de nuit */}
				<rect x={1380} y={140} width={360} height={300} rx={10} fill="#232650" stroke={ENCRE} strokeWidth={6} />
				<circle cx={1640} cy={220} r={34} fill="#FFF4C9" />
				<line x1={1560} x2={1560} y1={140} y2={440} stroke={ENCRE} strokeWidth={6} />
				{/* banderole */}
				<path d="M 200 80 Q 960 200 1720 80" stroke={ENCRE} strokeWidth={4} fill="none" />
				{Array.from({length: 12}, (_, i) => {
					const x = 260 + i * 120;
					const y = 80 + Math.sin((i / 11) * Math.PI) * 60;
					return <path key={i} d={`M ${x - 30} ${y} L ${x + 30} ${y} L ${x} ${y + 60} Z`} fill={['#FF4F86', '#FFD34D', '#2FB3A6', '#B79CF0'][i % 4]} stroke={ENCRE} strokeWidth={4} />;
				})}
				<text x={960} y={290} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={44} fill={ENCRE} opacity={0.85}>
					JOYEUX ANNIV SAMI
				</text>
				{/* horloge : 23 h */}
				<g transform={`translate(960 ${430}) scale(${1 + 0.15 * Math.sin(entre(t, 306.4, 306.9) * Math.PI)})`}>
					<circle r={70} fill={P.papier} stroke={ENCRE} strokeWidth={7} />
					{Array.from({length: 12}, (_, i) => (
						<line key={i} x1={Math.sin((i / 12) * 6.283) * 54} y1={-Math.cos((i / 12) * 6.283) * 54} x2={Math.sin((i / 12) * 6.283) * 62} y2={-Math.cos((i / 12) * 6.283) * 62} stroke={ENCRE} strokeWidth={4} />
					))}
					<line x1={0} y1={0} x2={Math.sin((hAig * Math.PI) / 180) * 36} y2={-Math.cos((hAig * Math.PI) / 180) * 36} stroke={ENCRE} strokeWidth={8} strokeLinecap="round" />
					<line x1={0} y1={0} x2={0} y2={-52} stroke={P.rose} strokeWidth={6} strokeLinecap="round" />
					<circle r={7} fill={ENCRE} />
				</g>
				<Pilule x={960} y={560} texte="23:00" a={306.5} fond={ENCRE} taille={40} />
				{/* ballons dégonflés */}
				{[
					[300, 520, '#FF4F86', 0.2],
					[380, 560, '#FFD34D', -0.15],
					[1620, 600, '#2FB3A6', 0.25],
				].map(([x, y, c, r], i) => (
					<g key={i} transform={`translate(${x} ${(y as number) + osc(t, 0.3, 6, i)}) rotate(${(r as number) * 60})`}>
						<ellipse rx={44} ry={36} fill={c as string} stroke={ENCRE} strokeWidth={5} />
						<path d="M 0 36 Q 10 90 -6 150" stroke={ENCRE} strokeWidth={3} fill="none" />
					</g>
				))}
				{/* Sami, bras croisés, à droite */}
				<PersoA {...SAMI} expression="neutre" regard={-1} brasG={[0.45, -1.25]} brasD={[0.45, -1.25]} x={1440} y={1060} s={0.95} graine={43} />
				{/* table et gâteau fini */}
				<rect x={720} y={800} width={520} height={26} fill="#F7F1E6" stroke={ENCRE} strokeWidth={5} />
				<rect x={750} y={826} width={30} height={240} fill={P.boisFonce} stroke={ENCRE} strokeWidth={4} />
				<rect x={1180} y={826} width={30} height={240} fill={P.boisFonce} stroke={ENCRE} strokeWidth={4} />
				<ellipse cx={980} cy={792} rx={150} ry={30} fill={P.papier} stroke={ENCRE} strokeWidth={5} />
				{/* il ne reste que des miettes et une bougie couchée */}
				{Array.from({length: 9}, (_, i) => (
					<circle key={i} cx={900 + alea(i) * 160} cy={786 + alea(i + 9) * 14} r={4 + alea(i + 3) * 4} fill="#8A5A2B" />
				))}
				<g transform="translate(1010 778) rotate(78)">
					<rect x={-5} y={-30} width={10} height={44} rx={4} fill="#9AD4FF" stroke={ENCRE} strokeWidth={3} />
				</g>
				<path d="M 1050 782 L 1078 770 L 1070 790 Z" fill="#FFE7A3" stroke={ENCRE} strokeWidth={3} />
				<Gras x={980} y={720} texte="FINI" a={307.9} taille={50} c={P.papier} rot={-6} />
				{/* Max arrive par la porte, un cadeau à la main */}
				<g transform={`translate(${(1 - entre1) * -360} 0)`}>
					<rect x={140} y={300} width={240} height={420} fill="#8A5A2B" stroke={ENCRE} strokeWidth={6} />
					<PersoA
						{...MAX}
						expression="timide"
						regard={1}
						brasG={[0.45, -1.25]}
						brasD={[0.45, -1.25]}
						x={520}
						y={1060}
						s={0.95}
						graine={44}
						tenu={
							<g transform="translate(0 -250)">
								<rect x={-60} y={-60} width={120} height={90} rx={6} fill={P.rose} stroke={ENCRE} strokeWidth={6} />
								<rect x={-10} y={-60} width={20} height={90} fill="#FFD34D" />
								<path d="M -20 -60 Q -40 -95 0 -66 Q 40 -95 20 -60" fill="none" stroke="#FFD34D" strokeWidth={9} />
							</g>
						}
					/>
				</g>
				<Sueur x={600} y={540} a={305.6} />
				<Etiquette x={1440} y={430} texte="Sami" a={304.3} b={305.9} />
				<Etiquette x={560} y={440} texte="Le cadeau" vers={[520, 590]} a={306.0} b={306.5} taille={26} />
				<Etiquette x={1440} y={420} texte="Il t'a attendu" a={308.65} taille={26} />
			</Cadrages>
		</Scene>
	);
};

// ——— 4. Le parking, de nuit : « tu regardes au-dessus de ma tête » ———
const Parking: React.FC = () => {
	const t = useAbs();
	const regardEnHaut = t > 310.6 && t < 316.0;
	const ligne = vis(t, 310.6, 315.9, 0.6);
	return (
		<Scene fond="#1E2148">
			<defs>
				<linearGradient id="c4nuit" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0%" stopColor="#141633" />
					<stop offset="100%" stopColor="#3A3D6E" />
				</linearGradient>
				<radialGradient id="c4halo" cx="50%" cy="0%" r="100%">
					<stop offset="0%" stopColor="#FFE7A3" stopOpacity={0.75} />
					<stop offset="100%" stopColor="#FFE7A3" stopOpacity={0} />
				</radialGradient>
			</defs>
			<Cadrages
				coupes={[
					[309.3, 960, 560, 1.0],
					[311.0, 1160, 620, 1.9],
					[314.2, 1160, 360, 2.4],
				]}
			>
				<rect x={-400} y={-400} width={2720} height={1100} fill="url(#c4nuit)" />
				{Array.from({length: 26}, (_, i) => (
					<circle key={i} cx={alea(i) * 1920} cy={alea(i + 40) * 380} r={2 + alea(i + 3) * 3} fill="#FFF8E7" opacity={0.4 + 0.5 * Math.abs(Math.sin(t * 0.8 + i))} />
				))}
				{/* lycée en silhouette */}
				<path d="M -400 640 L -400 360 L 300 360 L 300 300 L 700 300 L 700 360 L 2320 360 L 2320 640 Z" fill="#2A2D5E" />
				{[0, 200, 400, 1200, 1400, 1600].map((x) => (
					<rect key={x} x={x - 40} y={420} width={90} height={70} fill={x === 400 ? '#FFE7A3' : '#3A3D6E'} opacity={x === 400 ? 0.8 : 1} />
				))}
				{/* asphalte et lignes de places */}
				<rect x={-400} y={640} width={2720} height={900} fill="#3A3D6E" />
				{[-200, 160, 520, 1400, 1760, 2120].map((x) => (
					<path key={x} d={`M ${x} 1080 L ${x + 60} 660`} stroke="#8C86A8" strokeWidth={8} />
				))}
				{/* voitures garées */}
				{[
					[200, '#5A6FB0'],
					[1720, '#B05A7A'],
				].map(([x, c]) => (
					<g key={x as number} transform={`translate(${x} 700)`}>
						<path d="M -180 0 L -180 -70 Q -150 -80 -110 -82 L -70 -140 L 90 -140 L 130 -82 Q 170 -80 180 -60 L 180 0 Z" fill={c as string} stroke={ENCRE} strokeWidth={5} />
						<path d="M -60 -130 L 80 -130 L 110 -86 L -90 -86 Z" fill="#141633" opacity={0.7} />
						<circle cx={-110} cy={0} r={30} fill={ENCRE} />
						<circle cx={110} cy={0} r={30} fill={ENCRE} />
					</g>
				))}
				{/* lampadaire et son cône de lumière */}
				<path d="M 960 140 L 600 1080 L 1320 1080 Z" fill="url(#c4halo)" />
				<ellipse cx={960} cy={1040} rx={420} ry={70} fill="#FFE7A3" opacity={0.28} />
				<rect x={1290} y={140} width={18} height={920} fill={ENCRE} />
				<path d="M 1299 150 Q 1299 110 1240 110 L 980 110" stroke={ENCRE} strokeWidth={16} fill="none" />
				<path d="M 900 110 L 1020 110 L 1000 150 L 920 150 Z" fill="#FFF4C9" stroke={ENCRE} strokeWidth={5} />
				<PersoA {...MAX} expression={t < 316.0 ? 'neutre' : 'timide'} regard={1} inclin={regardEnHaut ? -7 : 4} x={760} y={1040} s={1.0} graine={45} />
				<PersoA {...SAMI} expression="neutre" regard={-1} x={1160} y={1040} s={1.0} graine={46} parle={[[312.3, 315.6]]} />
				{/* le regard de Max qui glisse vers le vide au-dessus de Sami */}
				{ligne > 0.01 ? (
					<g opacity={Math.min(1, ligne) * 0.85}>
						<path d={`M 800 570 Q 980 330 1160 ${330 - 20 * entre(t, 310.6, 311.6)}`} stroke={P.papier} strokeWidth={6} strokeDasharray="4 18" strokeLinecap="round" fill="none" />
						<CoeurVide x={1160} y={330} s={1.1} c={P.papier} op={0.35 + 0.25 * Math.sin(t * 3)} />
					</g>
				) : null}
				<Bulle x={960} y={150} texte="Quand je te parle, tu regardes au-dessus de ma tête." a={314.2} b={316.6} qx={1130} qy={560} taille={50} n={24} />
				<Etiquette x={960} y={700} texte="Parking · 23:40" a={309.4} b={311.0} />
				<Etiquette x={1160} y={470} texte="Vide" a={314.4} taille={26} />
			</Cadrages>
		</Scene>
	);
};

// ——— 5. Une amitié, ça se construit en heures (Hall, Kansas, 2018) ———
const Heures: React.FC = () => {
	const t = useAbs();
	const {W, vertical} = useCadre();
	const x0 = vertical ? 160 : 420;
	const x1 = vertical ? W - 70 : 1780;
	const ay = vertical ? 540 : 430;
	const X = (h: number) => x0 + ((x1 - x0) * h) / 250;
	const jauge = t < 323.3 ? 0 : t < 327.3 ? entre(t, 323.3, 323.9) * 50 : t < 329.4 ? 50 + entre(t, 327.3, 327.9) * 40 : 90 + entre(t, 329.4, 330.2) * 110;
	const marques = [
		{h: 50, l: 'copain', a: 323.3, c: '#FFD34D'},
		{h: 90, l: 'ami', a: 327.3, c: P.moutarde},
		{h: 200, l: 'ami proche', a: 329.4, c: P.rose},
	];
	const ry1 = vertical ? 780 : 640;
	const ry2 = vertical ? 980 : 840;
	return (
		<Toile fond={P.creme}>
			{vertical ? (
				<g>
					<Gras x={W / 2} y={110} texte="Une amitié, ça se" taille={64} a={317.4} />
					<Gras x={W / 2} y={190} texte="construit en heures" taille={64} c={P.moutarde} a={317.9} />
				</g>
			) : (
				<Gras x={W / 2} y={120} texte="Une amitié, ça se construit en heures" taille={74} a={317.4} />
			)}
			<Reel x={vertical ? 40 : 120} y={vertical ? 260 : 180} source="Hall, université du Kansas, 2018" a={320.3} taille={vertical ? 28 : 34} />
			{/* axe des heures */}
			<g opacity={entre(t, 320.6, 321.2)}>
				<rect x={x0} y={ay} width={x1 - x0} height={44} rx={22} fill={P.papier} stroke={ENCRE} strokeWidth={6} />
				{jauge > 1 ? <rect x={x0 + 6} y={ay + 6} width={Math.max(32, (X(jauge) - x0) - 12)} height={32} rx={16} fill={P.rose} /> : null}
				<text x={x0 - 20} y={ay + 36} textAnchor="end" fontFamily={POLICE} fontWeight={800} fontSize={vertical ? 34 : 40} fill={ENCRE}>
					0 h
				</text>
			</g>
			{marques.map((m, i) => {
				const v = pop(t, m.a, 0.35);
				if (v <= 0) return null;
				const x = X(m.h);
				const haut = vertical && i === 1;
				const ly = haut ? ay + 105 : ay - 40;
				return (
					<g key={i}>
						<line x1={x} x2={x} y1={ay - 14} y2={ay + 58} stroke={ENCRE} strokeWidth={8} strokeLinecap="round" opacity={Math.min(1, v)} />
						<g transform={`translate(${x} ${ly}) scale(${v})`}>
							<text y={0} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={vertical ? 44 : 56} fill={ENCRE}>
								{m.h} h
							</text>
							<text y={vertical ? 40 : 48} textAnchor="middle" fontFamily={POLICE} fontWeight={700} fontSize={vertical ? 28 : 34} fill={P.encreDouce} transform={haut ? '' : `translate(0 ${vertical ? -110 : -128})`}>
								{m.l}
							</text>
						</g>
					</g>
				);
			})}
			{/* Sami et toi : la barre déborde */}
			<Medaillon x={vertical ? 90 : 280} y={ry1 + 45} r={vertical ? 64 : 80} p={{...SAMI, expression: 'joie'}} a={331.2} fond="#C9D6F2" />
			<Barre x={vertical ? 170 : 400} y={ry1} w={(vertical ? W - 170 : 1880) - (vertical ? 170 : 400)} h={90} pct={1} a={331.4} c={P.bleu} label="Sami et toi" taille={vertical ? 38 : 44} />
			{t > 331.6 ? (
				<g transform={`translate(${vertical ? W - 30 : 1870} ${ry1 + 45})`}>
					<path d={`M -40 -40 L 10 0 L -40 40`} stroke={ENCRE} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.5 + 0.5 * Math.sin(t * 6)} />
				</g>
			) : null}
			<Pilule x={vertical ? W / 2 + 80 : 1240} y={ry1 + 45} texte="des milliers d'heures" a={332.7} fond={ENCRE} taille={vertical ? 36 : 44} />
			{/* Léna : un petit trait */}
			<Medaillon x={vertical ? 90 : 280} y={ry2 + 45} r={vertical ? 64 : 80} p={{...LENA, expression: 'neutre'}} a={333.6} />
			<Barre x={vertical ? 170 : 400} y={ry2} w={(vertical ? W - 170 : 1880) - (vertical ? 170 : 400)} h={90} pct={0.08} a={333.9} c={P.lavande} label="Léna et toi" valeur="≈ 20 h" taille={vertical ? 38 : 44} />
		</Toile>
	);
};

// ——— 6. La rumeur : « TRUQUÉ » ———
const Rumeur: React.FC = () => {
	const t = useAbs();
	const {W, H, vertical} = useCadre();
	const partages = 48000 * easeIn(entre(t, 337.4, 344.2, (x) => x));
	const vues = 1200000 * easeIn(entre(t, 337.4, 344.2, (x) => x));
	const tx = vertical ? W / 2 : 700;
	const ty = vertical ? 540 : 560;
	const ts = vertical ? 0.8 : 1.15;
	const vib = t > 337.2 && t < 337.7 ? osc(t, 18, 6) : 0;
	return (
		<Toile fond="#2A2D5E">
			<Coupes16
				coupes={[
					[335.6, 960, 540, 1.0],
					[337.15, 700, 230, 2.0],
					[338.45, 700, 440, 1.45],
					[339.45, 700, 360, 1.9],
					[340.6, 960, 540, 1.0],
					[342.4, 900, 560, 1.15],
				]}
			>
			{/* fond : flèches de partage qui filent */}
			{Array.from({length: 16}, (_, i) => {
				const a = 337.6 + i * 0.35;
				if (t < a) return null;
				const p = ((t - a) * 0.5) % 1;
				const x = tx + (alea(i) - 0.5) * W * 1.2 * p;
				const y = ty - 200 - p * H * 0.5 + alea(i + 5) * 200;
				return (
					<g key={i} transform={`translate(${x} ${y}) scale(${0.6 + alea(i + 2) * 0.6})`} opacity={1 - p}>
						<path d="M -20 10 L 10 -20 L 10 -6 Q 30 -6 34 20 Q 22 4 10 6 L 10 20 Z" fill={P.rose} stroke={ENCRE} strokeWidth={3} />
					</g>
				);
			})}
			<Gras x={vertical ? W / 2 : 1460} y={vertical ? 90 : 200} texte="LA RUMEUR" a={335.8} taille={vertical ? 84 : 96} c={P.rose} />
			<g transform={`translate(${vib} 0)`}>
				<Telephone x={tx} y={ty} s={ts} ecran="#FFFDF8">
					<rect width={360} height={80} fill="#EDE7F7" />
					<circle cx={44} cy={40} r={24} fill={P.encreDouce} />
					<text x={44} y={50} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={30} fill={P.papier}>
						?
					</text>
					<text x={80} y={48} fontFamily={POLICE} fontWeight={800} fontSize={22} fill={ENCRE}>
						@anonyme_du_lycee
					</text>
					{/* la vidéo du montage */}
					<g opacity={pop(t, 337.6, 0.35) > 0 ? 1 : 0}>
						<rect y={84} width={360} height={340} fill="#FCE6C8" />
						<circle cx={180} cy={300} r={70} fill="#F2C39B" stroke={ENCRE} strokeWidth={5} />
						<path d="M 120 250 L 130 210 L 150 238 L 168 200 L 188 236 L 210 204 L 222 240 L 244 218 L 240 262 Q 180 238 120 262 Z" fill="#5B3A22" stroke={ENCRE} strokeWidth={4} />
						<ellipse cx={180} cy={214} rx={84} ry={18} fill={P.papier} stroke={ENCRE} strokeWidth={5} />
						<path d="M 128 212 Q 180 168 232 212 Z" fill="#FFE7A3" stroke={ENCRE} strokeWidth={4} />
						<circle cx={160} cy={300} r={9} fill={ENCRE} />
						<circle cx={200} cy={300} r={9} fill={ENCRE} />
						<path d="M 160 336 Q 180 350 200 336" stroke={ENCRE} strokeWidth={5} fill="none" />
						{/* tampon TRUQUÉ */}
						{t > 340.1 ? (
							<g transform={`translate(180 180) rotate(-14) scale(${pop(t, 340.1, 0.25) * (1.5 - 0.5 * Math.min(1, (t - 340.1) / 0.25))})`}>
								<rect x={-140} y={-40} width={280} height={80} rx={10} fill="none" stroke="#E5484D" strokeWidth={10} />
								<text y={22} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={58} fill="#E5484D">
									TRUQUÉ
								</text>
							</g>
						) : null}
					</g>
					<text x={20} y={470} fontFamily={POLICE} fontWeight={800} fontSize={26} fill={ENCRE} opacity={entre(t, 340.6, 341.0)}>
						Il a PAYÉ des gens
					</text>
					<text x={20} y={506} fontFamily={POLICE} fontWeight={800} fontSize={26} fill={ENCRE} opacity={entre(t, 341.0, 341.4)}>
						pour rire. Partagez !!
					</text>
					<g transform="translate(0 560)">
						<text x={30} y={40} fontFamily={POLICE} fontWeight={800} fontSize={28} fill={P.rose}>
							♥ {fr(vues / 9)}
						</text>
						<text x={200} y={40} fontFamily={POLICE} fontWeight={800} fontSize={28} fill={ENCRE}>
							↗ {fr(partages)}
						</text>
						<text x={30} y={92} fontFamily={POLICE} fontWeight={700} fontSize={24} fill={P.encreDouce}>
							{fr(vues)} vues
						</text>
					</g>
				</Telephone>
			</g>
			{/* compteur de partages géant à côté */}
			<g transform={`translate(${vertical ? W / 2 : 1460} ${vertical ? 990 : 560})`} opacity={entre(t, 338.2, 338.6)}>
				<text y={0} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={vertical ? 100 : 140} fill={P.papier}>
					{fr(partages)}
				</text>
				<text y={vertical ? 56 : 80} textAnchor="middle" fontFamily={POLICE} fontWeight={700} fontSize={vertical ? 40 : 52} fill={P.roseClair}>
					partages
				</text>
			</g>
			{/* « C'est faux. » */}
			{t > 342.4 ? (
				<g transform={`translate(${tx} ${vertical ? 380 : ty}) rotate(-10) scale(${pop(t, 342.4, 0.25) * (1.5 - 0.5 * Math.min(1, (t - 342.4) / 0.25))})`} opacity={1 - 0.45 * entre(t, 343.2, 343.8)}>
					<rect x={-300} y={-70} width={600} height={140} rx={18} fill={P.papier} stroke={P.turquoise} strokeWidth={14} />
					<text y={34} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={92} fill={P.turquoise}>
						C'EST FAUX
					</text>
				</g>
			) : null}
			</Coupes16>
		</Toile>
	);
};

// ——— 7. En une nuit, −30 000 ———
const Nuit: React.FC = () => {
	const t = useAbs();
	const triste = t > 347.8;
	return (
		<Scene fond="#2A2D5E">
			<Cadrages
				coupes={[
					[344.3, 940, 560, 1.0],
					[346.85, 720, 600, 1.8],
					[347.85, 720, 500, 2.6],
				]}
			>
				<rect x={-400} y={-400} width={2720} height={1900} fill="#2A2D5E" />
				{/* fenêtre, lune */}
				<rect x={900} y={120} width={420} height={360} rx={12} fill="#141633" stroke={ENCRE} strokeWidth={7} />
				<circle cx={1220} cy={210} r={46} fill="#FFF4C9" />
				<circle cx={1240} cy={196} r={40} fill="#141633" />
				<line x1={1110} x2={1110} y1={120} y2={480} stroke={ENCRE} strokeWidth={7} />
				<line x1={900} x2={1320} y1={300} y2={300} stroke={ENCRE} strokeWidth={7} />
				{/* lit */}
				<rect x={360} y={560} width={60} height={520} rx={10} fill={P.boisFonce} stroke={ENCRE} strokeWidth={6} />
				<rect x={420} y={780} width={720} height={120} fill={P.bois} stroke={ENCRE} strokeWidth={6} />
				<rect x={430} y={660} width={200} height={110} rx={30} fill={P.papier} stroke={ENCRE} strokeWidth={6} />
				{/* Max assis dans son lit, téléphone à la main, la lumière bleue sur le visage */}
				<PersoA
					{...MAX}
					expression={triste ? 'timide' : 'surpris'}
					regard={0}
					brasG={[0.45, -1.25]}
					brasD={triste ? [0.5, -1.7] : [0.45, -1.25]}
					inclin={triste ? 6 : 0}
					x={720}
					y={1000}
					s={0.95}
					graine={47}
					tenu={
						<g transform="translate(-40 -250)">
							<rect x={-26} y={-44} width={52} height={88} rx={10} fill={ENCRE} />
							<rect x={-20} y={-36} width={40} height={70} rx={6} fill="#9AD4FF" />
						</g>
					}
				/>
				<ellipse cx={720} cy={570} rx={150} ry={120} fill="#9AD4FF" opacity={0.12} />
				<path d="M 430 840 Q 760 800 1140 840 L 1140 1080 L 430 1080 Z" fill="#6E8CD8" stroke={ENCRE} strokeWidth={6} />
				<path d="M 500 900 Q 760 870 1080 900" stroke="#9AB4EC" strokeWidth={10} fill="none" />
				{/* les cœurs s'envolent par la fenêtre et s'éteignent */}
				{Array.from({length: 26}, (_, i) => {
					const a = 344.5 + alea(i) * 3.2;
					if (t < a) return null;
					const p = Math.min(1, (t - a) / 1.6);
					const x = 720 + (1110 - 720) * p + (alea(i + 3) - 0.5) * 300 * p;
					const y = 500 - (500 - 300) * p - Math.sin(p * Math.PI) * 120 + (alea(i + 8) - 0.5) * 180 * p;
					return <Coeur2D key={i} x={x} y={y} s={(0.4 + alea(i + 1) * 0.25) * (1 - 0.7 * p)} plein={(1 - p) * 0.9} />;
				})}
				<Sueur x={820} y={430} a={348.0} />
				<Etiquette x={1110} y={560} texte="3 h du matin" a={344.4} b={345.6} />
				<Etiquette x={980} y={440} texte="Des inconnus" a={346.9} b={347.85} taille={26} />
			</Cadrages>
		</Scene>
	);
};

// ——— 8. Les fausses infos vont plus vite (MIT, 2018) ———
type Noeud = {x: number; y: number; px: number; py: number; a: number};
const arbre = (cx: number, base: number, w: number, h: number, prof: number, delai: number, debut: number, garde: (d: number, i: number) => boolean) => {
	const out: Noeud[] = [];
	const rec = (d: number, i: number, px: number, py: number) => {
		const x = cx - w / 2 + ((i + 0.5) * w) / Math.pow(2, d);
		const y = base - (d * h) / prof;
		const a = debut + d * delai + alea(d * 31 + i) * delai * 0.5;
		out.push({x, y, px, py, a});
		if (d < prof)
			for (const k of [0, 1])
				if (garde(d + 1, i * 2 + k)) rec(d + 1, i * 2 + k, x, y);
	};
	rec(0, 0, cx, base);
	return out;
};

const FaussesInfos: React.FC = () => {
	const t = useAbs();
	const {W, H, vertical} = useCadre();
	const haut = vertical ? 300 : 260;
	const base = vertical ? H - 230 : H - 120;
	const hh = base - haut - 60;
	const bw = vertical ? W / 2 - 40 : 760;
	const cxV = vertical ? W * 0.25 + 10 : 520;
	const cxF = vertical ? W * 0.75 - 10 : 1400;
	const vraie = arbre(cxV, base, bw, hh * 0.5, 3, 1.5, 351.9, (d, i) => d <= 1 || alea(d * 7 + i) > 0.45);
	const fausse = arbre(cxF, base, bw, hh, 5, 0.6, 351.9, (d, i) => d <= 2 || alea(d * 13 + i) > 0.15);
	const fondu = 1 - 0.6 * entre(t, 358.4, 358.9);
	const dessine = (ns: Noeud[], c: string) =>
		ns.map((n, i) => {
			const v = pop(t, n.a, 0.3);
			if (v <= 0) return null;
			const k = Math.min(1, (t - n.a) / 0.3);
			return (
				<g key={i}>
					<line x1={n.px} y1={n.py} x2={n.px + (n.x - n.px) * k} y2={n.py + (n.y - n.py) * k} stroke={ENCRE} strokeWidth={4} />
					<circle cx={n.x} cy={n.y} r={(vertical ? 9 : 12) * v} fill={c} stroke={ENCRE} strokeWidth={3} />
				</g>
			);
		});
	return (
		<Toile fond={P.creme}>
			<Coupes16
				coupes={[
					[349.2, 960, 540, 1.0],
					[354.25, 960, 560, 1.0],
					[355.15, 560, 470, 1.8],
					[356.95, 960, 580, 1.05],
					[358.5, 960, 650, 1.8],
					[359.4, 960, 720, 2.5],
				]}
			>
			<Gras x={W / 2} y={vertical ? 90 : 110} texte={vertical ? 'Vraie info ou fausse ?' : 'Une vraie info contre une fausse'} taille={vertical ? 66 : 74} a={349.4} />
			<Reel x={vertical ? 40 : 120} y={vertical ? 140 : 160} source="Vosoughi, Roy et Aral, MIT, 2018" a={349.6} taille={vertical ? 28 : 34} />
			<g opacity={fondu}>
				{dessine(vraie, P.turquoise)}
				{dessine(fausse, P.rose)}
				<Pilule x={cxV} y={base + 60} texte="Vraie" a={351.4} fond={P.turquoise} taille={44} />
				<Pilule x={cxF} y={base + 60} texte="Fausse" a={351.6} fond={P.rose} taille={44} />
				<text x={W / 2} y={haut - (vertical ? 10 : 30)} textAnchor="middle" fontFamily={POLICE} fontWeight={700} fontSize={vertical ? 30 : 36} fill={P.encreDouce} opacity={entre(t, 351.8, 352.3)}>
					126 000 histoires sur Twitter
				</text>
			</g>
			<Pilule x={cxV} y={vertical ? haut + 140 : haut + 170} texte="Fausse : +70 %" a={355.2} fond={P.rose} taille={vertical ? 44 : 72} />
			<Gras x={cxV} y={vertical ? haut + 240 : haut + 300} texte={vertical ? 'de repartages' : 'de chances d’être repartagée'} taille={vertical ? 40 : 48} a={356.4} c={P.papier} />
			{/* le démenti, que personne ne lit */}
			{t > 358.4 ? (
				<g transform={`translate(${W / 2} ${vertical ? H * 0.58 : H * 0.6}) rotate(${-4 + osc(t, 0.3, 2)}) scale(${pop(t, 358.5, 0.35)})`}>
					<rect x={-230} y={-130} width={460} height={260} rx={14} fill={P.papier} stroke={ENCRE} strokeWidth={7} />
					<text y={-58} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={58} fill={ENCRE}>
						DÉMENTI
					</text>
					<rect x={-170} y={-24} width={340} height={14} rx={7} fill="#D9D3EA" />
					<rect x={-170} y={8} width={280} height={14} rx={7} fill="#D9D3EA" />
					<text y={92} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={44} fill={P.encreDouce}>
						lu par : 0
					</text>
				</g>
			) : null}
			</Coupes16>
		</Toile>
	);
};

// ——— 9. Le bus, lundi : le coup de genou de Clara ———
const Fb = 900;
const pb = (x: number, y: number, z: number): [number, number] => [960 + (x * Fb) / z, 1080 * 0.4 - ((y - 1.35) * Fb) / z];
const polyB = (pts: [number, number, number][]) => pts.map(([x, y, z]) => pb(x, y, z).map((v) => v.toFixed(1)).join(',')).join(' ');

const Bus: React.FC = () => {
	const t = useAbs();
	const {vertical} = useCadre();
	const genoux = [363.6, 364.1];
	const choc = genoux.some((a) => t >= a && t < a + 0.22) ? osc(t, 10, 7) : 0;
	const enColere = t > 367.7;
	const zM = 2.6;
	const [mx, my] = pb(-0.75, 0.15, zM);
	const sM = (Fb / zM / 354) * 0.95;
	const zC = 3.9;
	const [cx, cy] = pb(-0.5, 0.15, zC);
	const sC = (Fb / zC / 354) * 0.95;
	const st = {stroke: ENCRE, strokeWidth: 5, strokeLinejoin: 'round' as const};
	return (
		<Scene fond="#E9E4F5">
			<Cadrages
				coupes={[
					[360.8, 960, 540, 1.0],
					[362.5, 845, 460, 2.1],
					[363.55, 700, 600, 1.7],
					[365.0, 950, 380, 1.25],
					[367.65, 700, 430, 2.2],
					[368.55, 780, 450, 1.35],
				]}
			>
				<BusInterieur
					dehors="ville"
					passagers={[
						{p: {...FIGURANTS[1], expression: 'reveur'}, cote: 1, rang: 2},
						{p: {...FIGURANTS[6], expression: 'neutre', regard: -1}, cote: 1, rang: 4},
						{p: {...FIGURANTS[3], expression: 'joie'}, cote: -1, rang: 5},
						{p: {...FIGURANTS[7], expression: 'neutre'}, cote: 1, rang: 6},
					]}
					enfants={
						<g>
							{/* Clara, derrière Max, penchée vers l'allée */}
							<PersoA {...CLARA} expression={t > 364.9 && t < 367.6 ? 'joie' : 'neutre'} regard={1} x={cx} y={cy + choc * 0.5} s={sC} graine={48} parle={[[365.0, 367.0]]} />
							<CoeurA x={cx} y={cy - 712 * sC} s={sC * 1.3} plein={0.12} pulse={0.2} />
							{/* dossier du siège de Max (le genou de Clara tape dedans) */}
							<polygon points={polyB([[-1.15, 0.45, 3.05], [-0.35, 0.45, 3.05], [-0.35, 1.25, 3.05], [-1.15, 1.25, 3.05]])} transform={`translate(0 ${choc})`} fill="#2F6FC4" {...st} />
							<polygon points={polyB([[-1.09, 1.05, 3.05], [-0.41, 1.05, 3.05], [-0.41, 1.2, 3.05], [-1.09, 1.2, 3.05]])} transform={`translate(0 ${choc})`} fill="#9AD4FF" opacity={0.6} />
							{/* Max */}
							<PersoA {...MAX} expression={enColere ? 'surpris' : 'neutre'} regard={enColere ? 1 : 0} inclin={enColere ? 9 : 0} x={mx} y={my + choc} s={sM} graine={49} />
							{enColere ? <Traits x={mx} y={my - 462 * sM} r={150} n={7} a={367.8} b={370.2} /> : null}
							{/* dossier du rang devant Max */}
							<polygon points={polyB([[-1.15, 0, 2.15], [-0.35, 0, 2.15], [-0.35, 0.62, 2.15], [-1.15, 0.62, 2.15]])} fill="#3A7FD8" {...st} />
							<Gras x={mx + 150} y={my - 300 * sM} texte="POK !" a={363.6} b={364.6} taille={56} c={P.moutarde} rot={-10} />
							<Bulle x={vertical ? 800 : 1080} y={vertical ? 120 : 150} texte="Alors, le Poteau, on paie les gens pour rigoler ?" a={365.0} b={368.0} qx={cx + 40} qy={cy - 400 * sC} taille={46} n={vertical ? 16 : 18} />
						</g>
					}
				/>
				<Etiquette x={960} y={110} texte="Lundi · le bus" a={360.9} b={362.5} />
				<Etiquette x={1030} y={290} texte="Clara" vers={[900, 370]} a={362.55} b={363.55} />
			</Cadrages>
		</Scene>
	);
};

// ——— 10. Son petit cœur est toujours là. Le même. ———
const ClaraCoeur: React.FC = () => {
	const t = useAbs();
	const expr = t < 374.7 ? 'neutre' : 'timide';
	const fant = (k: number, a: number) => {
		const v = vis(t, a, a + 0.9, 0.25);
		return v > 0.01 ? <CoeurVide x={960} y={210} s={1.6 * k} c={P.rose} op={0.7 * Math.min(1, v)} /> : null;
	};
	return (
		<Scene fond="#E9E4F5">
			<Cadrages
				coupes={[
					[370.2, 960, 560, 1.0],
					[372.15, 960, 250, 1.8],
					[374.7, 960, 480, 1.35],
				]}
			>
				<g opacity={0.55}>
					<BusInterieur dehors="ville" passagers={[]} />
				</g>
				<rect x={-400} y={-400} width={2720} height={1900} fill="#E9E4F5" opacity={0.35} />
				<PersoA {...CLARA} expression={expr} regard={0} x={960} y={1290} s={1.5} graine={51} />
				<rect x={520} y={860} width={880} height={300} rx={30} fill="#2F6FC4" stroke={ENCRE} strokeWidth={7} />
				<rect x={560} y={880} width={800} height={40} rx={14} fill="#9AD4FF" opacity={0.6} />
				{fant(1.45, 372.2)}
				{fant(0.6, 372.9)}
				<CoeurA x={960} y={210} s={1.6} plein={0.12} pulse={0.25} />
				<Etincelle x={1120} y={150} a={370.5} r={18} />
				<Etiquette x={960} y={60} texte="Le même" a={373.9} b={374.7} />
			</Cadrages>
		</Scene>
	);
};

// ——— v2 : plans ajoutés pour le découpage rapide ———

/** Parking de nuit, fond simplifié pour le champ-contrechamp. */
const ParkingFond: React.FC = () => {
	const t = useAbs();
	return (
		<g>
			<defs>
				<linearGradient id="c4nuit2" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0%" stopColor="#141633" />
					<stop offset="100%" stopColor="#3A3D6E" />
				</linearGradient>
				<radialGradient id="c4halo2" cx="50%" cy="0%" r="100%">
					<stop offset="0%" stopColor="#FFE7A3" stopOpacity={0.6} />
					<stop offset="100%" stopColor="#FFE7A3" stopOpacity={0} />
				</radialGradient>
			</defs>
			<rect x={-400} y={-400} width={2720} height={1100} fill="url(#c4nuit2)" />
			{Array.from({length: 20}, (_, i) => (
				<circle key={i} cx={alea(i + 60) * 1920} cy={alea(i + 90) * 300} r={2 + alea(i + 3) * 3} fill="#FFF8E7" opacity={0.4 + 0.5 * Math.abs(Math.sin(t * 0.8 + i))} />
			))}
			<path d="M -400 600 L -400 330 L 500 330 L 500 280 L 1100 280 L 1100 330 L 2320 330 L 2320 600 Z" fill="#2A2D5E" />
			<rect x={-400} y={600} width={2720} height={900} fill="#3A3D6E" />
			<path d="M 960 0 L 300 1080 L 1620 1080 Z" fill="url(#c4halo2)" />
		</g>
	);
};

/** Champ : Sami parle, par-dessus l'épaule de Max. */
const ParkingSami: React.FC = () => (
	<Scene fond="#1E2148">
		<ParkingFond />
		<PersoA {...SAMI} expression="neutre" regard={-1} x={1180} y={1240} s={1.5} graine={46} parle={[[312.3, 313.4]]} />
		<Bulle x={1260} y={140} texte="Quand je te parle…" a={312.3} qx={1180} qy={420} taille={52} n={22} />
		<Amorce p={MAX} cote={-1} s={2.3} y={1560} />
	</Scene>
);

/** Contrechamp : Max, les yeux qui montent, par-dessus l'épaule de Sami. */
const ParkingMax: React.FC = () => (
	<Scene fond="#1E2148">
		<ParkingFond />
		<PersoA {...MAX} expression="neutre" regard={1} inclin={-8} x={760} y={1240} s={1.5} graine={45} />
		<Bulle x={700} y={140} texte="…tu regardes au-dessus de ma tête." a={313.45} qx={1500} qy={500} taille={50} n={20} />
		<Amorce p={SAMI} cote={1} s={2.3} y={1560} />
		{/* casquette de Sami vue de dos (la vue de dos ne dessine pas les casquettes) */}
		<path d="M 1462 480 A 258 230 0 0 1 1978 480 Q 1720 520 1462 480 Z" fill={SAMI.acc} stroke={ENCRE} strokeWidth={16} strokeLinejoin="round" />
		<path d="M 1560 470 Q 1720 440 1880 470" stroke={ENCRE} strokeWidth={8} fill="none" opacity={0.35} />
	</Scene>
);

const MaxRaison: React.FC = () => <GrosPlan p={{...MAX, expression: 'timide', regard: -1}} fond="#3A3D6E" cote={-0.3} graine={45} />;

/** Carton titre : « Une amitié, ça se construit en heures ». */
const CartonAmitie: React.FC = () => (
	<Scene fond={P.nuit}>
		<FondCarton />
		<Gras x={960} y={470} texte="Une amitié," taille={130} a={317.4} />
		<Gras x={960} y={640} texte="ça se construit en heures" taille={100} c="#FFC83D" a={318.5} />
	</Scene>
);

/** Souvenir : Max et Sami, des milliers d'heures. */
const Souvenirs: React.FC = () => {
	const t = useAbs();
	return (
		<Scene fond={P.ciel}>
			{Array.from({length: 18}, (_, i) => {
				const an = (i / 18) * Math.PI * 2 + t * 0.15;
				return <path key={i} d={`M 960 520 L ${960 + Math.cos(an) * 2000} ${520 + Math.sin(an) * 2000} L ${960 + Math.cos(an + 0.15) * 2000} ${520 + Math.sin(an + 0.15) * 2000} Z`} fill="#FFFFFF" opacity={0.25} />;
			})}
			<PersoA {...MAX} expression="joie" regard={1} brasD={[2.4, 0.4]} x={720} y={1380} s={1.7} graine={44} />
			<PersoA {...SAMI} expression="joie" regard={-1} brasG={[2.4, 0.4]} x={1200} y={1380} s={1.7} graine={43} />
			<Etiquette x={960} y={110} texte="Des milliers d'heures" a={332.2} taille={40} />
		</Scene>
	);
};

const MaxRien: React.FC = () => <GrosPlan p={{...MAX, expression: 'timide', regard: 0}} fond="#2A2D5E" graine={47} />;

/** Carton : −30 000 en une nuit. */
const CartonTrenteMille: React.FC = () => (
	<Scene fond={P.nuit}>
		<FondCarton />
		<Gras x={560} y={600} texte="−" taille={200} c="#E5484D" a={345.6} />
		<GrosChiffre x={1000} y={600} vers={30000} a={345.6} duree={0.9} c="#E5484D" legende="personnes, en une nuit" />
	</Scene>
);

/** Carton : 126 000 histoires sur Twitter (MIT, 2018). */
const CartonTwitter: React.FC = () => (
	<Scene fond={P.nuit}>
		<FondCarton />
		<Etiquette x={960} y={300} texte="MIT · 2018" a={351.4} taille={40} fond={P.rose} />
		<GrosChiffre x={960} y={620} vers={126000} a={351.85} duree={0.9} legende="histoires sur Twitter" />
	</Scene>
);

export const PLANS: Plan[] = [
	{de: 282.5, C: SamiZero, nom: 'sami-zero', sfx: [[285.4, 'pop', 0.5], [290.4, 'clic']]},
	{
		de: 292.6,
		C: Choix,
		type: 'plein',
		nom: 'choix',
		sfx: [[293.4, 'pop', 0.4], [293.85, 'pop', 0.4], [294.3, 'pop', 0.4], [294.75, 'pop', 0.4], [295.2, 'pop', 0.4], [296.3, 'ding', 0.6], [298.5, 'ding', 0.5], [300.4, 'boum', 0.4], [302.2, 'ding', 0.5], [303.3, 'boum', 0.4]],
	},
	{de: 304.1, C: Anniversaire, nom: 'anniversaire', focus: 960, sfx: [[306.5, 'tic', 0.9], [307.8, 'whoosh', 0.5]]},
	{de: 300.2, C: () => <GrosPlan p={{...SAMI, expression: 'neutre', regard: -1}} fond="#BFE8C9" cote={0.3} graine={55} />, nom: 'sami-match'},
	{de: 301.55, C: Choix, type: 'plein', nom: 'choix-2'},
	{de: 309.3, C: Parking, nom: 'parking', compteur: false, sfx: [[309.4, 'souffle', 0.35]]},
	{de: 312.3, C: ParkingSami, nom: 'parking-champ', compteur: false},
	{de: 313.45, C: ParkingMax, nom: 'parking-contrechamp', compteur: false},
	{de: 314.2, C: Parking, nom: 'parking-vide', compteur: false},
	{de: 316.0, C: MaxRaison, nom: 'max-raison', compteur: false},
	{de: 317.3, C: CartonAmitie, nom: 'carton-amitie', compteur: false},
	{de: 320.1, C: Heures, type: 'plein', nom: 'heures', sfx: [[320.3, 'clic'], [323.3, 'pop'], [327.3, 'pop'], [329.4, 'pop'], [331.4, 'plus', 0.6], [333.9, 'pop', 0.5]]},
	{de: 332.1, C: Souvenirs, nom: 'souvenirs', compteur: false},
	{de: 333.6, C: Heures, type: 'plein', nom: 'heures-lena'},
	{de: 335.6, C: Rumeur, type: 'plein', nom: 'rumeur', sfx: [[337.3, 'vibre'], [340.1, 'boum', 0.6], [342.4, 'ding', 0.7], [343.3, 'vibre', 0.5]]},
	{de: 343.2, C: MaxRien, nom: 'max-rien', compteur: false},
	{de: 344.3, C: Nuit, nom: 'nuit', sfx: [[344.4, 'moins'], [344.6, 'whoosh', 0.4]]},
	{de: 345.55, C: CartonTrenteMille, nom: 'carton-30000', compteur: false},
	{de: 346.85, C: Nuit, nom: 'nuit-2'},
	{de: 349.2, C: FaussesInfos, type: 'plein', nom: 'fausses-infos', sfx: [[349.6, 'clic'], [355.2, 'plus', 0.6], [358.5, 'boum', 0.4]]},
	{de: 351.3, C: CartonTwitter, nom: 'carton-twitter', compteur: false},
	{de: 354.25, C: FaussesInfos, type: 'plein', nom: 'fausses-infos-2'},
	{de: 360.8, C: Bus, nom: 'bus-genou', sfx: [[363.6, 'boum', 0.7], [364.1, 'boum', 0.5], [367.9, 'whoosh', 0.6]]},
	{de: 370.2, C: ClaraCoeur, nom: 'clara-coeur', compteur: false, sfx: [[370.3, 'coeur', 0.6], [372.2, 'pop', 0.4], [372.9, 'pop', 0.4]]},
];
