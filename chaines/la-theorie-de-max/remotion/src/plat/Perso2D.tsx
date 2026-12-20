// Essai « cartoon 2D plat » (06/11/2026) : la même distribution dessinée en SVG.
// Aplats, contour encre épais, un seul pan d'ombre à droite des vêtements, tête ≈ 1/3 de la hauteur,
// membres ronds d'un seul trait qui se plient. Pieds en (0, 0), y vers le bas, hauteur ≈ 620 u.
import React, {useId} from 'react';
import type {Accessoire as Acc3D, Coiffure, Expression, Motif} from '../da/Perso';

// Accessoires du 2D : ceux du 3D, plus le bonnet (ski).
export type Accessoire = Acc3D | 'bonnet';

// Encre bleu nuit : la couleur de contour de la chaîne (distincte de la prune d'autres chaînes).
export const ENCRE = '#1E2148';
const T = 7; // épaisseur du contour

export type Perso2DProps = {
	peau: string;
	haut: string;
	motif?: Motif;
	motif2?: string;
	bas: string;
	chaussures?: string;
	cheveux: string;
	coiffure: Coiffure;
	accessoires?: Accessoire[];
	acc?: string;
	capuche?: boolean;
	expression?: Expression;
	regard?: number; // -1 (gauche) … 1 (droite)
	// bras : écart à l'épaule (rad, depuis la verticale) et pli du coude (rad, vers l'intérieur / le haut)
	brasG?: [number, number];
	brasD?: [number, number];
	inclin?: number; // inclinaison de la tête (deg)
	tenu?: React.ReactNode; // objet tenu, dessiné sous les mains (coordonnées du personnage)
	yeuxFermes?: boolean; // clignement
	ouverture?: number; // bouche qui parle : 0 (fermée) … 1 (grande ouverte) ; remplace la bouche de l'expression
	dos?: boolean; // vu de dos (plans par-dessus l'épaule, champ-contrechamp) : pas de visage, crâne couvert de cheveux
};

// Assombrit une couleur hex (pan d'ombre plat).
export const fonce = (hex: string, k = 0.78) => {
	const n = parseInt(hex.slice(1), 16);
	const r = Math.round(((n >> 16) & 255) * k);
	const g = Math.round(((n >> 8) & 255) * k);
	const b = Math.round((n & 255) * k);
	return `rgb(${r},${g},${b})`;
};

// Trait épais avec contour : on trace d'abord l'encre plus large, puis la couleur.
const Trait: React.FC<{d: string; w: number; c: string}> = ({d, w, c}) => (
	<>
		<path d={d} stroke={ENCRE} strokeWidth={w + 2 * T} strokeLinecap="round" strokeLinejoin="round" fill="none" />
		<path d={d} stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />
	</>
);

// Bras d'un seul trait : épaule → coude → main, courbe qui passe par le coude.
const bras = (sx: number, sy: number, cote: number, [ecart, pli]: [number, number]) => {
	const L1 = 88;
	const L2 = 84;
	const ex = sx + cote * Math.sin(ecart) * L1;
	const ey = sy + Math.cos(ecart) * L1;
	const a2 = ecart + pli;
	const hx = ex + cote * Math.sin(a2) * L2;
	const hy = ey + Math.cos(a2) * L2;
	const cx = 2 * ex - (sx + hx) / 2;
	const cy = 2 * ey - (sy + hy) / 2;
	return {d: `M ${sx} ${sy} Q ${cx} ${cy} ${hx} ${hy}`, main: [hx, hy] as const};
};

const MotifDef: React.FC<{id: string; m: Motif; c: string}> = ({id, m, c}) => {
	if (m === 'rayures')
		return (
			<pattern id={id} width="40" height="44" patternUnits="userSpaceOnUse">
				<rect y="0" width="40" height="18" fill={c} />
			</pattern>
		);
	if (m === 'pois')
		return (
			<pattern id={id} width="40" height="40" patternUnits="userSpaceOnUse">
				<circle cx="10" cy="10" r="6" fill={c} />
				<circle cx="30" cy="30" r="6" fill={c} />
			</pattern>
		);
	if (m === 'etoiles')
		return (
			<pattern id={id} width="52" height="52" patternUnits="userSpaceOnUse">
				<path d="M13 3 L16 11 L24 11 L18 16 L20 24 L13 19 L6 24 L8 16 L2 11 L10 11 Z" fill={c} />
				<path d="M39 29 L42 37 L50 37 L44 42 L46 50 L39 45 L32 50 L34 42 L28 37 L36 37 Z" fill={c} />
			</pattern>
		);
	if (m === 'fleurs')
		return (
			<pattern id={id} width="56" height="56" patternUnits="userSpaceOnUse">
				{[0, 1, 2, 3, 4].map((i) => (
					<circle key={i} cx={16 + Math.cos((i / 5) * 6.28) * 7} cy={16 + Math.sin((i / 5) * 6.28) * 7} r="5.5" fill={c} />
				))}
				<circle cx="16" cy="16" r="4" fill="#FFC83D" />
				{[0, 1, 2, 3, 4].map((i) => (
					<circle key={`b${i}`} cx={44 + Math.cos((i / 5) * 6.28) * 7} cy={44 + Math.sin((i / 5) * 6.28) * 7} r="5.5" fill={c} />
				))}
				<circle cx="44" cy="44" r="4" fill="#FFC83D" />
			</pattern>
		);
	return null;
};

// Position des mains (unités du personnage) pour poser un objet tenu.
export const mains = (brasG: [number, number] = [0.3, 0.15], brasD: [number, number] = [0.3, 0.15]) => ({
	g: bras(-66, -352, -1, brasG).main,
	d: bras(66, -352, 1, brasD).main,
});

const HY = -462; // centre de la tête
const HR = 108; // rayon horizontal de la tête
const HRY = 100;

const Visage: React.FC<{e: Expression; regard: number; peau: string; fermes?: boolean; ouverture?: number}> = ({e, regard, peau, fermes, ouverture}) => {
	const px = regard * 7;
	const oeil = (x: number) => {
		if (fermes && e !== 'joie')
			return <path d={`M ${x - 19} ${HY + 4} Q ${x} ${HY + 16} ${x + 19} ${HY + 4}`} stroke={ENCRE} strokeWidth={8} strokeLinecap="round" fill="none" />;
		if (e === 'joie')
			return <path d={`M ${x - 18} ${HY + 8} Q ${x} ${HY - 16} ${x + 18} ${HY + 8}`} stroke={ENCRE} strokeWidth={8} strokeLinecap="round" fill="none" />;
		const ry = e === 'surpris' ? 30 : 25;
		const pr = e === 'surpris' ? 8 : 13;
		const py = e === 'timide' ? 8 : 2;
		return (
			<g>
				<ellipse cx={x} cy={HY + 2} rx={21} ry={ry} fill="#fff" stroke={ENCRE} strokeWidth={5} />
				<circle cx={x + px} cy={HY + py + 2} r={pr} fill={ENCRE} />
				<circle cx={x + px - 4} cy={HY + py - 4} r={4.5} fill="#fff" />
				{e === 'reveur' ? (
					// paupière mi-close
					<path d={`M ${x - 24} ${HY - 26} L ${x + 24} ${HY - 26} L ${x + 24} ${HY + 2} Q ${x} ${HY - 4} ${x - 24} ${HY + 2} Z`} fill={peau} stroke={ENCRE} strokeWidth={5} strokeLinejoin="round" />
				) : null}
			</g>
		);
	};
	// hauteur des sourcils : [bout intérieur, bout extérieur] (négatif = plus haut)
	const [si, so] = {neutre: [0, 0], joie: [-6, -8], surpris: [-16, -14], timide: [-12, 6], reveur: [-2, -6]}[e];
	const bouche = () => {
		const y = HY + 50;
		if (ouverture !== undefined && ouverture > 0.05)
			return <ellipse cx={0} cy={y + 4} rx={11 + 7 * ouverture} ry={4 + 15 * ouverture} fill="#5A1F35" stroke={ENCRE} strokeWidth={5} />;
		if (e === 'joie')
			return (
				<g>
					<path d={`M -26 ${y - 6} L 26 ${y - 6} Q 26 ${y + 30} 0 ${y + 30} Q -26 ${y + 30} -26 ${y - 6} Z`} fill="#5A1F35" stroke={ENCRE} strokeWidth={5} strokeLinejoin="round" />
					<path d={`M -13 ${y + 22} Q 0 ${y + 8} 13 ${y + 22} Q 0 ${y + 30} -13 ${y + 22} Z`} fill="#FF7A8F" />
				</g>
			);
		if (e === 'surpris') return <ellipse cx={0} cy={y + 6} rx={13} ry={17} fill="#5A1F35" stroke={ENCRE} strokeWidth={5} />;
		if (e === 'neutre') return <path d={`M -14 ${y} L 14 ${y}`} stroke={ENCRE} strokeWidth={6} strokeLinecap="round" />;
		if (e === 'timide') return <path d={`M -14 ${y} Q -7 ${y - 6} 0 ${y} Q 7 ${y + 6} 14 ${y}`} stroke={ENCRE} strokeWidth={6} strokeLinecap="round" fill="none" />;
		return <path d={`M -20 ${y - 4} Q 0 ${y + 16} 20 ${y - 4}`} stroke={ENCRE} strokeWidth={6} strokeLinecap="round" fill="none" />;
	};
	const joues = e === 'timide' || e === 'reveur' || e === 'joie' ? 0.75 : 0.45;
	return (
		<g>
			{[-1, 1].map((s) => (
				<g key={s}>
					<ellipse cx={s * 64} cy={HY + 34} rx={17} ry={10} fill="#FF8FA8" opacity={joues} />
					{oeil(s * 40)}
					<path
						d={`M ${s * 26} ${HY - 42 + si} Q ${s * 41} ${HY - 50 + (si + so) / 2} ${s * 56} ${HY - 44 + so}`}
						stroke={ENCRE}
						strokeWidth={7}
						strokeLinecap="round"
						fill="none"
					/>
				</g>
			))}
			{bouche()}
		</g>
	);
};

// Cheveux : `arriere` = volume derrière la tête, `avant` = frange / dessus, par-dessus la tête et sous le visage.
const Cheveux: React.FC<{c: string; type: Coiffure; couche: 'arriere' | 'avant'}> = ({c, type, couche}) => {
	const st = {fill: c, stroke: ENCRE, strokeWidth: T, strokeLinejoin: 'round' as const};
	const reflet = <path d={`M -50 ${HY - 78} Q -20 ${HY - 92} 10 ${HY - 88}`} stroke="#fff" strokeOpacity={0.35} strokeWidth={8} strokeLinecap="round" fill="none" />;
	if (couche === 'arriere') {
		if (type === 'carre')
			return <path d={`M -128 ${HY - 20} Q -132 ${HY - 118} 0 ${HY - 120} Q 132 ${HY - 118} 128 ${HY - 20} L 124 ${HY + 82} Q 0 ${HY + 96} -124 ${HY + 82} Z`} {...st} />;
		if (type === 'queue')
			return <path d={`M 80 ${HY - 70} Q 190 ${HY - 60} 170 ${HY + 60} Q 150 ${HY + 110} 120 ${HY + 70} Q 150 ${HY} 70 ${HY - 40} Z`} {...st} />;
		if (type === 'boucles')
			return (
				<g>
					{Array.from({length: 13}, (_, i) => {
						const a = Math.PI * (0.95 + (i / 12) * 1.1);
						return <circle key={i} cx={Math.cos(a) * 112} cy={HY - 10 + Math.sin(a) * 104} r={34} {...st} />;
					})}
				</g>
			);
		return null;
	}
	if (type === 'max')
		// épis en éventail, une mèche qui retombe sur le front
		return (
			<g>
				<path
					d={`M -112 ${HY - 8} Q -118 ${HY - 70} -96 ${HY - 92} L -128 ${HY - 112} L -72 ${HY - 112} L -84 ${HY - 160} L -36 ${HY - 124} L -20 ${HY - 176} L 8 ${HY - 128} L 46 ${HY - 170} L 50 ${HY - 118} L 104 ${HY - 138} L 88 ${HY - 92} L 130 ${HY - 84} Q 116 ${HY - 40} 112 ${HY - 8} Q 98 ${HY - 56} 52 ${HY - 66} L 34 ${HY - 34} L 14 ${HY - 66} Q -60 ${HY - 70} -112 ${HY - 8} Z`}
					{...st}
				/>
				{reflet}
			</g>
		);
	if (type === 'boucles')
		return (
			<g>
				{Array.from({length: 9}, (_, i) => {
					const x = -96 + i * 24;
					return <circle key={i} cx={x} cy={HY - 82 - Math.sin((i / 8) * Math.PI) * 26} r={30} {...st} />;
				})}
			</g>
		);
	if (type === 'rase') return <path d={`M -104 ${HY - 30} Q -100 ${HY - 104} 0 ${HY - 106} Q 100 ${HY - 104} 104 ${HY - 30} Q 60 ${HY - 70} 0 ${HY - 72} Q -60 ${HY - 70} -104 ${HY - 30} Z`} {...st} />;
	if (type === 'carre')
		return (
			<g>
				<path d={`M -118 ${HY - 4} Q -122 ${HY - 116} 0 ${HY - 118} Q 122 ${HY - 116} 118 ${HY - 4} L 96 ${HY - 4} L 92 ${HY - 52} L -92 ${HY - 52} L -96 ${HY - 4} Z`} {...st} />
				{reflet}
			</g>
		);
	if (type === 'queue')
		return (
			<g>
				<path d={`M -110 ${HY - 20} Q -112 ${HY - 112} 0 ${HY - 114} Q 112 ${HY - 112} 110 ${HY - 20} Q 70 ${HY - 80} 10 ${HY - 70} Q -50 ${HY - 90} -110 ${HY - 20} Z`} {...st} />
				{reflet}
			</g>
		);
	// courts
	return (
		<g>
			<path d={`M -108 ${HY - 24} Q -110 ${HY - 112} 0 ${HY - 114} Q 110 ${HY - 112} 108 ${HY - 24} Q 90 ${HY - 66} 40 ${HY - 70} L 20 ${HY - 48} L 4 ${HY - 72} Q -60 ${HY - 76} -108 ${HY - 24} Z`} {...st} />
			{reflet}
		</g>
	);
};

const AccessoiresTete: React.FC<{liste: Accessoire[]; c: string}> = ({liste, c}) => (
	<g>
		{liste.includes('lunettes') ? (
			<g fill="none" stroke={ENCRE} strokeWidth={7}>
				<circle cx={-40} cy={HY + 2} r={34} />
				<circle cx={40} cy={HY + 2} r={34} />
				<path d={`M -6 ${HY - 4} Q 0 ${HY - 12} 6 ${HY - 4}`} />
			</g>
		) : null}
		{liste.includes('casquette') ? (
			<g>
				<path d={`M -112 ${HY - 40} Q -110 ${HY - 132} 0 ${HY - 134} Q 110 ${HY - 132} 112 ${HY - 40} Z`} fill={c} stroke={ENCRE} strokeWidth={T} strokeLinejoin="round" />
				<path d={`M -120 ${HY - 44} Q 0 ${HY - 70} 150 ${HY - 34} Q 140 ${HY - 18} 100 ${HY - 22} Q 0 ${HY - 36} -120 ${HY - 30} Z`} fill={fonce(c)} stroke={ENCRE} strokeWidth={T} strokeLinejoin="round" />
			</g>
		) : null}
		{liste.includes('bandeau') ? <path d={`M -112 ${HY - 52} Q 0 ${HY - 92} 112 ${HY - 52}`} stroke={ENCRE} strokeWidth={30} fill="none" strokeLinecap="round" /> : null}
		{liste.includes('bandeau') ? <path d={`M -112 ${HY - 52} Q 0 ${HY - 92} 112 ${HY - 52}`} stroke={c} strokeWidth={17} fill="none" strokeLinecap="round" /> : null}
		{liste.includes('bonnet') ? (
			<g>
				<path d={`M -114 ${HY - 34} Q -116 ${HY - 150} 0 ${HY - 152} Q 116 ${HY - 150} 114 ${HY - 34} Z`} fill={c} stroke={ENCRE} strokeWidth={T} strokeLinejoin="round" />
				<rect x={-122} y={HY - 62} width={244} height={36} rx={16} fill={fonce(c, 0.8)} stroke={ENCRE} strokeWidth={T} />
				<circle cx={0} cy={HY - 160} r={26} fill="#FFFDF8" stroke={ENCRE} strokeWidth={T} />
			</g>
		) : null}
		{liste.includes('barrette') ? <rect x={58} y={HY - 92} width={44} height={16} rx={8} fill={c} stroke={ENCRE} strokeWidth={5} transform={`rotate(-25 80 ${HY - 84})`} /> : null}
	</g>
);

export const Perso2D: React.FC<Perso2DProps & {x?: number; y?: number; s?: number; miroir?: boolean}> = ({
	x = 0,
	y = 0,
	s = 1,
	miroir,
	peau,
	haut,
	motif = 'uni',
	motif2 = '#ffffff',
	bas,
	chaussures = '#FFFDF8',
	cheveux,
	coiffure,
	accessoires = [],
	acc = '#FF5E57',
	capuche = true,
	expression = 'neutre',
	regard = 0,
	brasG = [0.3, 0.15],
	brasD = [0.3, 0.15],
	inclin = 0,
	tenu,
	yeuxFermes,
	ouverture,
	dos,
}) => {
	const id = useId().replace(/:/g, '');
	const corps = 'M -76 -362 Q -84 -230 -70 -200 Q -60 -176 0 -176 Q 60 -176 70 -200 Q 84 -230 76 -362 Q 40 -384 0 -384 Q -40 -384 -76 -362 Z';
	const bg = bras(-66, -352, -1, brasG);
	const bd = bras(66, -352, 1, brasD);
	const tissu = motif === 'uni' ? haut : `url(#m${id})`;
	return (
		<g transform={`translate(${x} ${y}) scale(${miroir ? -s : s} ${s})`}>
			<defs>
				<MotifDef id={`m${id}`} m={motif} c={motif2} />
				<clipPath id={`c${id}`}>
					<path d={corps} />
				</clipPath>
			</defs>
			<ellipse cx={0} cy={4} rx={92} ry={18} fill="rgba(43,29,58,0.16)" />
			{/* jambes et baskets */}
			{[-1, 1].map((c) => (
				<g key={c}>
					<Trait d={`M ${c * 32} -196 L ${c * 36} -34`} w={40} c={bas} />
					<path d={`M ${c * 36 - c * 30} -12 Q ${c * 36 - c * 34} -46 ${c * 36} -46 Q ${c * 36 + c * 44} -46 ${c * 36 + c * 46} -12 Z`} fill={chaussures} stroke={ENCRE} strokeWidth={T} strokeLinejoin="round" />
				</g>
			))}
			{/* bras qui se plient vers l'extérieur : derrière le buste */}
			{brasG[1] >= 0 ? <Trait d={bg.d} w={34} c={haut} /> : null}
			{brasD[1] >= 0 ? <Trait d={bd.d} w={34} c={haut} /> : null}
			{/* buste en haricot + pan d'ombre à droite */}
			<path d={corps} fill={haut} />
			<path d={corps} fill={tissu} />
			<rect x={34} y={-400} width={60} height={240} fill={fonce(haut)} opacity={0.55} clipPath={`url(#c${id})`} />
			<path d={corps} fill="none" stroke={ENCRE} strokeWidth={T} strokeLinejoin="round" />
			{motif === 'bande' ? <rect x={-80} y={-290} width={160} height={34} fill={motif2} stroke={ENCRE} strokeWidth={5} clipPath={`url(#c${id})`} /> : null}
			{capuche && dos ? (
				<path d="M -70 -372 Q -78 -300 0 -292 Q 78 -300 70 -372 Q 40 -404 0 -404 Q -40 -404 -70 -372 Z" fill={fonce(haut, 0.85)} stroke={ENCRE} strokeWidth={T} strokeLinejoin="round" />
			) : null}
			{capuche && !dos ? (
				<g>
					<path d="M -58 -376 Q 0 -340 58 -376 Q 40 -400 0 -400 Q -40 -400 -58 -376 Z" fill={fonce(haut, 0.85)} stroke={ENCRE} strokeWidth={T} strokeLinejoin="round" />
					<path d="M -16 -356 L -18 -306 M 16 -356 L 18 -306" stroke={ENCRE} strokeWidth={14} strokeLinecap="round" />
					<path d="M -16 -356 L -18 -306 M 16 -356 L 18 -306" stroke="#FFFDF8" strokeWidth={6} strokeLinecap="round" />
				</g>
			) : null}
			{accessoires.includes('casque') ? (
				<g>
					<path d="M -74 -372 Q 0 -330 74 -372" stroke={ENCRE} strokeWidth={14} fill="none" strokeLinecap="round" />
					{[-1, 1].map((c) => (
						<g key={c}>
							<ellipse cx={c * 70} cy={-372} rx={26} ry={32} fill="#FFFDF8" stroke={ENCRE} strokeWidth={T} />
							<ellipse cx={c * 70} cy={-372} rx={13} ry={18} fill={acc} />
						</g>
					))}
				</g>
			) : null}
			{/* bras qui se plient vers l'intérieur : devant le buste */}
			{brasG[1] < 0 ? <Trait d={bg.d} w={34} c={haut} /> : null}
			{brasD[1] < 0 ? <Trait d={bd.d} w={34} c={haut} /> : null}
			{tenu}
			{/* mains */}
			<circle cx={bg.main[0]} cy={bg.main[1]} r={22} fill={peau} stroke={ENCRE} strokeWidth={T} />
			<circle cx={bd.main[0]} cy={bd.main[1]} r={22} fill={peau} stroke={ENCRE} strokeWidth={T} />
			{/* tête */}
			{dos ? (
				<g transform={`rotate(${inclin} 0 -380)`}>
					<Cheveux c={cheveux} type={coiffure} couche="arriere" />
					<ellipse cx={0} cy={HY + 62} rx={46} ry={36} fill={peau} stroke={ENCRE} strokeWidth={T} />
					<ellipse cx={-HR + 4} cy={HY + 8} rx={18} ry={26} fill={peau} stroke={ENCRE} strokeWidth={T} />
					<ellipse cx={HR - 4} cy={HY + 8} rx={18} ry={26} fill={peau} stroke={ENCRE} strokeWidth={T} />
					<ellipse cx={0} cy={HY - 4} rx={HR} ry={HRY + 2} fill={cheveux} stroke={ENCRE} strokeWidth={T} />
					<path d={`M -40 ${HY - 60} Q 0 ${HY - 80} 36 ${HY - 50}`} stroke={fonce(cheveux, 0.7)} strokeWidth={8} fill="none" strokeLinecap="round" />
					{accessoires.includes('bonnet') ? <AccessoiresTete liste={['bonnet']} c={acc} /> : null}
				</g>
			) : (
			<g transform={`rotate(${inclin} 0 -380)`}>
				<Cheveux c={cheveux} type={coiffure} couche="arriere" />
				<ellipse cx={0} cy={HY} rx={HR} ry={HRY} fill={peau} stroke={ENCRE} strokeWidth={T} />
				<Cheveux c={cheveux} type={coiffure} couche="avant" />
				<Visage e={expression} regard={regard} peau={peau} fermes={yeuxFermes} ouverture={ouverture} />
				<AccessoiresTete liste={accessoires} c={acc} />
			</g>
			)}
		</g>
	);
};
