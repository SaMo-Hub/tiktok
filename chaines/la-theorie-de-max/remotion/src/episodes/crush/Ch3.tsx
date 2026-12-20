// Chapitre 3 — Le mec de la purée (3:11.8 → 4:42.5). Temps absolus calés sur mots.json (¶10 à ¶14).
// v2 (20/11/2026) : redécoupé au nouveau rythme (cadrages coupés net, gros plans, cartons sur fond signature).
import React from 'react';
import {Perso2D} from '../../plat/Perso2D';
import {Coeur2D} from '../../plat/Plat';
import {Cantine, brasPlateau, plateauDe} from './decors';
import {FIGURANTS, HUMORISTE, LENA, MAX} from './persos';
import {
	Amorce,
	Barre,
	Cadrages,
	type CleCam,
	Etiquette,
	FondCarton,
	GrosChiffre,
	GrosPlan,
	Bulle,
	Camera,
	CoeurA,
	ENCRE,
	Etincelle,
	Gras,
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
	clamp01,
	entre,
	easeOut,
	fr,
	kf,
	osc,
	pop,
	useAbs,
	useCadre,
	vis,
} from './kit';
import type {Plan} from './plan';

// ——— Outils locaux du découpage v2 ———
// Coupes nettes dans un plan « plein » (Toile HTML) : même règle que Cadrages, appliquée par CSS. En vertical, pas de recadrage.
const Zoome: React.FC<{coupes: CleCam[]; children: React.ReactNode}> = ({coupes, children}) => {
	const t = useAbs();
	const {vertical} = useCadre();
	if (vertical) return <>{children}</>;
	let i = 0;
	while (i + 1 < coupes.length && coupes[i + 1][0] <= t) i++;
	const [t0, x, y, z0] = coupes[i];
	const d = t - t0;
	const z = z0 * (1 + 0.05 * (1 - entre(d, 0, 0.25, easeOut)) + 0.02 * clamp01(d / 3));
	return (
		<div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(${960 - x * z}px, ${540 - y * z}px) scale(${z})`}}>
			{children}
		</div>
	);
};

// Badge « C'EST RÉEL » + source en clair (lisible sur le fond signature).
const SourceClaire: React.FC<{x: number; y: number; source: string; a: number; taille?: number}> = ({x, y, source, a, taille = 34}) => {
	const t = useAbs();
	const w1 = 8.4 * taille * 0.62 + taille * 1.2;
	return (
		<g>
			<Reel x={x} y={y} source="" a={a} taille={taille} />
			<text x={x + w1 + taille * 0.5} y={y + taille * 1.08} fontFamily={POLICE} fontWeight={700} fontSize={taille * 0.78} fill={P.papier} opacity={entre(t, a + 0.15, a + 0.45)}>
				{source}
			</text>
		</g>
	);
};

// ——— Objets ———
// Assiette purée-saucisse, centrée en (0, 0) (coordonnées libres, échelle 1 ≈ celle d'un personnage).
const Assiette: React.FC = () => (
	<g>
		<ellipse cx={0} cy={0} rx={74} ry={20} fill={P.papier} stroke={ENCRE} strokeWidth={6} />
		<path d={`M -44 -4 Q -10 -64 30 -6 Z`} fill="#FFE7A3" stroke={ENCRE} strokeWidth={5} strokeLinejoin="round" />
		<rect x={6} y={-30} width={64} height={20} rx={10} fill="#C2553A" stroke={ENCRE} strokeWidth={5} transform="rotate(-12 38 -20)" />
	</g>
);

// L'assiette posée sur la tête d'un personnage dont les pieds sont en (x, y), échelle s.
const AssietteSurTete: React.FC<{x: number; y: number; s: number; rot?: number}> = ({x, y, s, rot = 0}) => (
	<g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot} 0 0)`}>
		<g transform="translate(0 -578)">
			<Assiette />
			{/* purée qui coule */}
			<path d="M -30 14 Q -34 40 -26 52 Q -18 40 -20 16 Z" fill="#FFE7A3" stroke={ENCRE} strokeWidth={4} />
		</g>
	</g>
);

// ——— 1. La glissade : flaque, plateau en l'air, trois pas de danse, l'assiette rattrapée avec la tête ———
const Glissade: React.FC = () => {
	const t = useAbs();
	const s = 1.05;
	const y = 1180;
	// position et inclinaison de Max
	const xBase = kf(t, [
		[191.8, 1760],
		[195.6, 1360],
		[196.3, 1290],
		[198.9, 1290],
		[199.2, 1340],
		[199.5, 1250],
		[199.9, 1330],
		[200.3, 1300],
	]);
	const marche = t < 195.6 ? Math.abs(osc(t, 1.6, 10)) : 0;
	const rot = kf(t, [
		[195.6, 0],
		[195.95, -30],
		[196.6, -20],
		[197.2, 10],
		[197.7, 0],
		[198.9, 0],
		[199.1, 14],
		[199.5, -14],
		[199.9, 14],
		[200.3, 0],
		[201.3, 0],
		[201.45, -6],
		[201.7, 0],
	]);
	const vole = t >= 197.2;
	const pose = t >= 201.3;
	const expression = t < 195.6 ? 'joie' : t < 198.8 ? 'surpris' : t < 201.3 ? 'timide' : 'joie';
	const bras: [number, number] = t < 197.2 ? brasPlateau : t < 198.8 ? [2.5 + osc(t, 3, 0.3), 0.4] : t < 201.3 ? [1.4 + osc(t, 2.4, 0.5), 0.6] : [2.2, 0.3];
	const brasD: [number, number] = t < 197.2 ? brasPlateau : t < 198.8 ? [2.5 + osc(t, 3, 0.3, 0.5), 0.4] : t < 201.3 ? [1.4 + osc(t, 2.4, 0.5, 0.5), 0.6] : [2.2, 0.3];
	// assiette en vol : départ des mains, sommet, puis le dessus de la tête
	const ax = kf(t, [
		[197.2, xBase],
		[198.7, 1200],
		[201.3, 1300],
	]);
	const ay = kf(t, [
		[197.2, y - 330 * s],
		[198.7, 250],
		[201.3, y - 578 * s],
	]);
	const arot = t < 201.3 ? (t - 197.2) * 260 : 0;
	// plateau qui tombe à droite
	const px = kf(t, [[197.2, xBase + 40], [197.9, xBase + 260]]);
	const py = kf(t, [[197.2, y - 330 * s], [197.5, y - 520 * s], [197.9, 1060]]);
	const ambiance = t < 196.0 ? 'normal' : t < 202.5 ? 'fixe' : 'rire';
	return (
		<Scene fond={P.mur}>
			<Cadrages
				coupes={[
					[191.8, 1350, 700, 1.0],
					[194.0, 960, 360, 1.9],
					[195.6, 1250, 690, 1.0],
					[197.2, 1230, 560, 1.4],
					[198.9, 1300, 720, 1.5],
					[201.3, 1300, 620, 2.0],
					[202.5, 1000, 620, 1.0],
				]}
			>
				<Cantine
					menu="purée · saucisse"
					ambiance={ambiance}
					cible={1300}
					placeLibre={false}
					enfants={
						<g>
							{/* la flaque */}
							<ellipse cx={1330} cy={1168} rx={150} ry={26} fill="#9AD4FF" stroke={ENCRE} strokeWidth={5} opacity={t < 197.5 ? 1 : 0.8} />
							<path d="M 1250 1160 q 30 -10 60 0" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
							{/* Max */}
							<g transform={`rotate(${rot} ${xBase} ${y})`}>
								<PersoA
									{...MAX}
									expression={expression}
									regard={t < 195.6 ? -1 : 0}
									brasG={bras}
									brasD={brasD}
									x={xBase}
									y={y - marche}
									s={s}
									tenu={t < 197.2 ? plateauDe('saucisse') : undefined}
									graine={21}
								/>
								{pose ? <AssietteSurTete x={xBase} y={y} s={s} /> : null}
							</g>
							{/* plateau qui tombe et rebondit */}
							{vole ? (
								<g transform={`translate(${px} ${py}) rotate(${(t - 197.2) * 400})`}>
									<path d="M -110 0 L 110 0 L 92 30 L -92 30 Z" fill="#FF8A5B" stroke={ENCRE} strokeWidth={6} strokeLinejoin="round" />
								</g>
							) : null}
							{vole && !pose ? (
								<g transform={`translate(${ax} ${ay}) rotate(${arot}) scale(${s})`}>
									<Assiette />
								</g>
							) : null}
							<Traits x={xBase} y={y - 380 * s} r={260} a={195.7} b={196.8} />
							<Gras x={1130} y={480} texte="1" a={198.9} b={201.3} taille={110} c={P.moutarde} rot={-10} />
							<Gras x={1300} y={420} texte="2" a={199.5} b={201.3} taille={110} c={P.moutarde} />
							<Gras x={1470} y={480} texte="3" a={200.1} b={201.3} taille={110} c={P.moutarde} rot={10} />
							<Etiquette x={1330} y={1060} texte="flaque" vers={[1330, 1150]} a={195.7} b={197.1} />
							<Etiquette x={1560} y={560} texte="sur la tête" vers={[1360, 590]} a={201.5} b={202.5} taille={26} />
							{pose ? (
								<g>
									<Etincelle x={xBase - 170} y={y - 640 * s} a={201.4} />
									<Etincelle x={xBase + 170} y={y - 660 * s} a={201.5} />
									<Traits x={xBase} y={y - 590 * s} r={120} a={201.3} b={202.4} />
								</g>
							) : null}
						</g>
					}
				/>
			</Cadrages>
			<Pilule x={960} y={150} texte="MARDI" a={192.9} b={194.0} taille={56} fond={P.bleu} />
			<Gras x={960} y={200} texte="TA-DAAA !" a={201.4} b={203.0} taille={110} c={P.moutarde} />
			<Gras x={960} y={210} texte="HA HA HA !" a={202.6} taille={100} c={P.rose} rot={-4} />
		</Scene>
	);
};

// ——— 2. Quelqu'un a filmé ———
const Filme: React.FC = () => {
	const t = useAbs();
	const rec = Math.floor(t * 2) % 2 === 0;
	return (
		<Scene fond={P.mur}>
			<g opacity={0.55}>
				<Camera keys={[[203.8, 700, 560, 1.15]]}>
					<Cantine menu="purée · saucisse" ambiance="rire" placeLibre={false} coeurs={false} />
				</Camera>
			</g>
			<rect x={-100} y={-100} width={2200} height={1300} fill={ENCRE} opacity={0.35} />
			<g transform={`translate(0 ${(1 - easeOut(clamp01((t - 203.8) / 0.35))) * 500})`}>
				{/* main qui tient le téléphone */}
				<ellipse cx={1040} cy={1020} rx={120} ry={90} fill="#c98c62" stroke={ENCRE} strokeWidth={7} />
				<Telephone x={960} y={600} s={1.05} rot={-6} ecran={P.mur}>
					<rect x={0} y={430} width={360} height={290} fill={P.sol} />
					<rect x={0} y={420} width={360} height={10} fill={ENCRE} />
					<rect x={40} y={330} width={130} height={80} fill={P.turquoise} stroke={ENCRE} strokeWidth={3} />
					<PersoA {...MAX} expression="joie" brasG={[2.2, 0.3]} brasD={[2.2, 0.3]} x={190} y={700} s={0.5} graine={22} />
					<AssietteSurTete x={190} y={700} s={0.5} />
					{rec ? <circle cx={36} cy={44} r={14} fill="#E5484D" /> : null}
					<text x={60} y={54} fontFamily={POLICE} fontWeight={800} fontSize={30} fill={ENCRE}>
						REC 00:0{Math.min(9, Math.floor((t - 203.8) * 3) + 4)}
					</text>
				</Telephone>
				<ellipse cx={890} cy={1000} rx={60} ry={44} fill="#c98c62" stroke={ENCRE} strokeWidth={7} />
			</g>
		</Scene>
	);
};

// ——— 3. Les vues s'emballent ———
const COMMENTAIRES = ['le mec de la purée 😭', 'LÉGENDE', "il l'a fait exprès ??", 'je regarde en boucle'];
const Vues: React.FC = () => {
	const t = useAbs();
	const {W, H, vertical} = useCadre();
	const vues = t < 207.6 ? kf(t, [[205.4, 0], [206.6, 200000]]) : kf(t, [[207.6, 200000], [208.6, 3000000]]);
	const soir = t < 207.3;
	const telX = vertical ? W / 2 : 540;
	const telY = vertical ? 330 : 560;
	const telS = vertical ? 0.5 : 1.18;
	const colX = vertical ? W / 2 : 1340;
	return (
		<Toile fond={soir ? '#2A2A6E' : '#BFE3FF'}>
			{/* lune ou soleil */}
			{soir ? (
				<g>
					<circle cx={vertical ? 900 : 1780} cy={vertical ? 120 : 150} r={60} fill="#FFF4C9" stroke={ENCRE} strokeWidth={6} />
					<circle cx={vertical ? 925 : 1805} cy={vertical ? 105 : 135} r={52} fill="#2A2A6E" />
					{Array.from({length: 18}, (_, i) => (
						<circle key={i} cx={alea(i) * W} cy={alea(i + 30) * H * 0.5} r={3} fill="#FFF8E7" opacity={0.7} />
					))}
				</g>
			) : (
				<g transform={`translate(${vertical ? 900 : 1780} ${vertical ? 120 : 150}) rotate(${t * 20})`}>
					{Array.from({length: 10}, (_, i) => (
						<line key={i} x1={0} y1={0} x2={Math.cos((i / 10) * 6.28) * 100} y2={Math.sin((i / 10) * 6.28) * 100} stroke="#FFC83D" strokeWidth={10} strokeLinecap="round" />
					))}
					<circle r={62} fill="#FFC83D" stroke={ENCRE} strokeWidth={6} />
				</g>
			)}
			<Telephone x={telX} y={telY} s={telS} ecran={P.papier}>
				<rect x={0} y={60} width={360} height={300} fill={P.mur} />
				<rect x={0} y={290} width={360} height={70} fill={P.sol} />
				<PersoA {...MAX} expression="joie" brasG={[2.2, 0.3]} brasD={[2.2, 0.3]} x={180} y={345} s={0.27} graine={23} />
				<AssietteSurTete x={180} y={345} s={0.27} />
				<circle cx={180} cy={210} r={44} fill={ENCRE} opacity={0.5} />
				<path d="M 166 186 L 200 210 L 166 234 Z" fill={P.papier} />
				<text x={20} y={410} fontFamily={POLICE} fontWeight={800} fontSize={30} fill={ENCRE}>
					MDR la purée
				</text>
				<text x={20} y={452} fontFamily={POLICE} fontWeight={600} fontSize={24} fill={P.encreDouce}>
					{fr(vues)} vues
				</text>
				<rect x={20} y={480} width={320} height={10} rx={5} fill="#EDE7F7" />
				<rect x={20} y={480} width={320 * clamp01((t - 205.1) / 7)} height={10} rx={5} fill={P.rose} />
				{[0, 1, 2].map((i) => (
					<g key={i} opacity={t > 209.6 + i * 0.6 ? 1 : 0}>
						<circle cx={40} cy={540 + i * 60} r={20} fill={[P.lavande, P.turquoise, P.moutarde][i]} />
						<rect x={72} y={528 + i * 60} width={200 - i * 30} height={22} rx={11} fill="#EDE7F7" />
					</g>
				))}
			</Telephone>
			<Pilule x={colX} y={vertical ? 640 : 230} texte={soir ? 'LE SOIR' : 'LE LENDEMAIN'} fond={soir ? P.lavande : P.moutarde} c={ENCRE} taille={vertical ? 44 : 50} />
			<text
				x={colX}
				y={vertical ? 780 : 400}
				textAnchor="middle"
				fontFamily={POLICE}
				fontWeight={800}
				fontSize={vertical ? 110 : 140}
				fill={P.papier}
				stroke={ENCRE}
				strokeWidth={18}
				paintOrder="stroke fill"
				transform={`translate(${colX} ${vertical ? 750 : 360}) scale(${1 + 0.08 * Math.max(0, 1 - Math.abs(t - 208.6) * 4)}) translate(${-colX} ${vertical ? -750 : -360})`}
			>
				{fr(vues)}
			</text>
			<Gras x={colX} y={vertical ? 850 : 490} texte="vues" taille={vertical ? 60 : 70} c={P.rose} />
			{COMMENTAIRES.map((c, i) => {
				const a = 209.6 + i * 0.55;
				const v = pop(t, a, 0.3);
				if (v <= 0 || (vertical && i > 2)) return null;
				const x = vertical ? 90 : 960;
				const y = vertical ? 900 + i * 95 : 600 + i * 105;
				const w = vertical ? 900 : 780;
				return (
					<g key={i} transform={`translate(${x} ${y}) scale(${v})`}>
						<rect x={6} y={6} width={w} height={84} rx={42} fill={ENCRE} />
						<rect width={w} height={84} rx={42} fill={P.papier} stroke={ENCRE} strokeWidth={5} />
						<circle cx={44} cy={42} r={26} fill={[P.lavande, P.turquoise, P.moutarde, P.rose][i]} stroke={ENCRE} strokeWidth={4} />
						<text x={90} y={56} fontFamily={POLICE} fontWeight={800} fontSize={40} fill={ENCRE}>
							{c.replace(' 😭', '')}
						</text>
					</g>
				);
			})}
		</Toile>
	);
};

// « Tout le monde t'appelle le mec de la purée » : coupe sur les commentaires.
const VuesCom: React.FC = () => (
	<Zoome coupes={[[209.4, 1350, 800, 1.45]]}>
		<Vues />
	</Zoome>
);

// ——— 4. Le compteur passe de 12 à 400, puis à 9 000 ———
const CompteurDefile: React.FC = () => {
	const t = useAbs();
	const {W, H, vertical} = useCadre();
	const v = t < 213.0 ? 12 : t < 214.3 ? kf(t, [[213.0, 12], [213.6, 400]]) : kf(t, [[214.3, 400], [214.9, 9000]]);
	const bump = 1 + 0.1 * Math.max(0, 1 - Math.abs(t - 213.6) * 4) + 0.12 * Math.max(0, 1 - Math.abs(t - 214.9) * 4);
	const n = Math.min(60, Math.round(v / 150) + 6);
	const cx = W / 2;
	const cy = H * 0.45;
	return (
		<Toile fond="#FFE3EE">
			{Array.from({length: n}, (_, i) => {
				const x = alea(i + 3) * W;
				const y = ((alea(i + 40) * H + (t - 212.1) * (180 + alea(i) * 220)) % (H + 80)) - 40;
				return <Coeur2D key={i} x={x} y={y} s={0.3 + alea(i + 9) * 0.3} plein={0.4 + alea(i + 2) * 0.6} />;
			})}
			<g transform={`translate(${cx} ${cy}) scale(${(vertical ? 1.0 : 1.4) * bump * pop(t, 212.15, 0.4)})`}>
				<rect x={-330} y={-100} width={660} height={200} rx={100} fill={ENCRE} transform="translate(14 14)" />
				<rect x={-330} y={-100} width={660} height={200} rx={100} fill={P.papier} stroke={ENCRE} strokeWidth={10} />
				<text x={-200} y={52} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={130} fill={P.rose}>
					♥
				</text>
				<text x={60} y={54} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={140} fill={ENCRE}>
					{fr(v)}
				</text>
			</g>
			<Pilule x={cx + (vertical ? 220 : 420)} y={cy - (vertical ? 190 : 230)} texte="+388" a={213.3} b={214.4} fond="#2FB36A" />
			<Pilule x={cx + (vertical ? 220 : 420)} y={cy - (vertical ? 190 : 230)} texte={`+${fr(8600)}`} a={214.6} fond="#2FB36A" />
		</Toile>
	);
};

// Carton : 400 → 9 000 sur le fond signature.
const Carton9000: React.FC = () => (
	<Scene fond={P.nuit}>
		<FondCarton />
		<GrosChiffre x={960} y={560} de={400} vers={9000} a={214.3} duree={0.7} legende="personnes qui craquent pour toi" taille={230} />
		<Pilule x={1440} y={300} texte={`+${fr(8600)}`} a={214.6} fond="#2FB36A" taille={52} />
	</Scene>
);

// ——— 5. La rue : des cœurs partout ———
const Facade: React.FC<{x: number; w: number; h: number; c: string}> = ({x, w, h, c}) => (
	<g>
		<rect x={x} y={640 - h} width={w} height={h} fill={c} stroke={ENCRE} strokeWidth={5} />
		{Array.from({length: Math.floor((h - 120) / 110)}, (_, r) =>
			Array.from({length: Math.floor(w / 110)}, (_, k) => (
				<rect key={`${r}-${k}`} x={x + 30 + k * 110} y={640 - h + 40 + r * 110} width={60} height={70} rx={6} fill="#CDEBFF" stroke={ENCRE} strokeWidth={4} />
			)),
		)}
	</g>
);

const Rue: React.FC = () => {
	const t = useAbs();
	const {vertical} = useCadre();
	const mx = kf(t, [[215.5, 760], [222.6, 1080]]);
	const regard = t < 217.6 ? 0 : t < 218.9 ? -1 : t < 220.0 ? 0.3 : 1;
	const tramX = -(t - 215.5) * 22;
	return (
		<Scene fond="#9AD4FF">
			<Cadrages
				coupes={[
					[215.5, 960, 540, 1.0],
					[216.2, 830, 760, 1.7],
					[217.6, 370, 520, 1.6],
					[218.9, 1050, 480, 1.7],
					[220.0, 1545, 640, 1.45],
					[221.3, 1020, 760, 2.2],
				]}
			>
				<rect x={-400} y={-400} width={2720} height={1100} fill="#9AD4FF" />
				{[[200, 130], [900, 90], [1500, 150]].map(([x, y], i) => (
					<ellipse key={i} cx={x + osc(t, 0.05, 30, i)} cy={y} rx={110} ry={34} fill="#FFFDF8" />
				))}
				<Facade x={-300} w={980} h={520} c="#F2B37A" />
				<Facade x={680} w={700} h={600} c="#B79CF0" />
				<Facade x={1380} w={900} h={540} c="#FFD3A8" />
				{/* route + rails */}
				<rect x={-400} y={600} width={2720} height={110} fill="#8C86A8" />
				<line x1={-400} x2={2320} y1={690} y2={690} stroke="#5A5478" strokeWidth={6} />
				{/* tram */}
				<g transform={`translate(${tramX} 0)`}>
					<rect x={700} y={400} width={860} height={270} rx={40} fill="#2FB3A6" stroke={ENCRE} strokeWidth={7} />
					<rect x={700} y={600} width={860} height={30} fill="#FFFDF8" stroke={ENCRE} strokeWidth={5} />
					{[740, 900, 1060, 1220, 1380].map((x) => (
						<g key={x}>
							<clipPath id={`tram${x}`}>
								<rect x={x} y={430} width={130} height={140} rx={14} />
							</clipPath>
							<rect x={x} y={430} width={130} height={140} rx={14} fill="#CDEBFF" />
							{x === 1060 ? (
								<g clipPath={`url(#tram${x})`}>
									<PersoA {...FIGURANTS[6]} expression="reveur" regard={-1} x={1125} y={740} s={0.4} graine={30} />
								</g>
							) : x === 900 || x === 1380 ? (
								<g clipPath={`url(#tram${x})`}>
									<PersoA {...FIGURANTS[x === 900 ? 3 : 1]} expression="neutre" x={x + 65} y={740} s={0.4} graine={31 + x} />
								</g>
							) : null}
							<rect x={x} y={430} width={130} height={140} rx={14} fill="none" stroke={ENCRE} strokeWidth={5} />
						</g>
					))}
					<CoeurA x={1125} y={400} s={0.6} plein={0.7} a={219.0} />
				</g>
				{/* trottoir */}
				<rect x={-400} y={710} width={2720} height={700} fill="#E9E4F5" />
				<line x1={-400} x2={2320} y1={710} y2={710} stroke={ENCRE} strokeWidth={5} />
				{/* kebab */}
				<rect x={110} y={330} width={520} height={380} fill="#FFFDF8" stroke={ENCRE} strokeWidth={6} />
				{Array.from({length: 8}, (_, i) => (
					<path key={i} d={`M ${110 + i * 65} 330 L ${175 + i * 65} 330 L ${175 + i * 65} 380 Q ${142 + i * 65} 400 ${110 + i * 65} 380 Z`} fill={i % 2 ? '#E5484D' : '#FFFDF8'} stroke={ENCRE} strokeWidth={4} />
				))}
				<rect x={240} y={268} width={260} height={60} rx={12} fill="#E5484D" stroke={ENCRE} strokeWidth={5} />
				<text x={370} y={312} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={42} fill={P.papier}>
					KEBAB
				</text>
				<rect x={150} y={420} width={440} height={220} fill="#FFE7A3" />
				<clipPath id="kebab-vitre">
					<rect x={150} y={380} width={440} height={240} />
				</clipPath>
				<g clipPath="url(#kebab-vitre)">
					<PersoA {...FIGURANTS[2]} expression="reveur" regard={1} x={370} y={900} s={0.72} graine={32} />
				</g>
				<rect x={130} y={600} width={480} height={110} fill="#D99B5B" stroke={ENCRE} strokeWidth={6} />
				<CoeurA x={370} y={900 - 712 * 0.72} s={0.85} plein={0.6} a={217.8} />
				{/* passants du fond */}
				<PersoA {...FIGURANTS[4]} expression="neutre" regard={1} x={1800} y={880} s={0.62} graine={33} />
				<CoeurA x={1800} y={880 - 712 * 0.62} s={0.6} plein={0.4} a={216.7} />
				<PersoA {...FIGURANTS[7]} expression="joie" regard={-1} x={-120} y={880} s={0.62} graine={34} />
				<CoeurA x={-120} y={880 - 712 * 0.62} s={0.6} plein={0.5} a={216.9} />
				{/* deux collégiennes qui chuchotent en montrant du doigt */}
				<PersoA {...FIGURANTS[5]} expression="timide" regard={-1} brasG={[1.75, 0.05]} x={1450} y={1060} s={0.78} graine={35} />
				<PersoA {...FIGURANTS[6]} expression="joie" regard={-1} brasD={[0.4, -2.0]} x={1640} y={1060} s={0.78} graine={36} parle={[[220.6, 221.8]]} />
				<CoeurA x={1450} y={1060 - 712 * 0.78} s={0.8} plein={0.8} a={220.1} />
				<CoeurA x={1640} y={1060 - 712 * 0.78} s={0.8} plein={0.9} a={220.35} />
				<Bulle x={vertical ? 1600 : 1770} y={340} texte="c'est lui !" a={220.7} taille={40} qx={1660} qy={560} />
				{/* Max qui marche */}
				<PersoA {...MAX} expression={t < 216.4 ? 'neutre' : t > 221.3 ? 'timide' : 'surpris'} regard={regard} x={mx} y={1240 - Math.abs(osc(t, 1.4, 12))} s={1.0} graine={37} />
				<Etiquette x={370} y={760} texte="serveuse du kebab" a={217.7} b={218.9} />
				<Etiquette x={1050} y={680} texte="fille du tram" a={219.0} b={220.0} />
				<Etiquette x={1545} y={860} texte="2 collégiennes" a={220.1} b={221.3} />
			</Cadrages>
		</Scene>
	);
};

// ——— 6. Un petit choc dans la poitrine ———
const Choc: React.FC = () => {
	const t = useAbs();
	const chocs = [223.7, 225.3, 226.3];
	const dernier = [...chocs].reverse().find((c) => t >= c) ?? -10;
	const d = t - dernier;
	const k = d >= 0 && d < 0.3 ? 1 + 0.05 * Math.sin((d / 0.3) * Math.PI) : 1;
	// tracé de battement (ECG)
	const pts: string[] = [];
	for (let x = -100; x <= 2020; x += 12) {
		const tx = t - (2020 - x) / 900;
		const pic = chocs.some((c) => Math.abs(tx - c) < 0.05) ? -160 * (1 - Math.abs(tx - chocs.find((c) => Math.abs(tx - c) < 0.05)!) / 0.05) : 0;
		pts.push(`${x},${960 + pic}`);
	}
	return (
		<Scene fond="#FFD3E2">
			<circle cx={960} cy={640} r={300 + 500 * Math.max(0, 1 - d * 2)} fill="#fff" opacity={0.3 * Math.max(0, 1 - d * 2)} />
			<Cadrages
				coupes={[
					[222.6, 960, 560, 1.0],
					[224.6, 960, 640, 1.6],
					[226.9, 960, 450, 1.5],
				]}
			>
				<g transform={`translate(960 ${1240}) scale(${k}) translate(-960 -1240)`}>
					<PersoA {...MAX} expression={d >= 0 && d < 0.6 ? 'surpris' : t > 226.8 ? 'reveur' : 'neutre'} regard={0} brasD={t > 226.6 ? [0.35, -1.75] : [0.3, 0.15]} x={960} y={1260} s={1.9} graine={38} />
				</g>
				{chocs.map((c, i) => (
					<g key={i}>
						<Traits x={960} y={1260 - 300 * 1.9} r={150} a={c} b={c + 0.55} ep={8} />
						<Gras x={1300 + i * 60} y={420 - i * 50} texte="♥ +1" a={c} b={c + 1.2} taille={72} c={P.rose} rot={8} />
					</g>
				))}
				<Etiquette x={640} y={600} texte="la poitrine" vers={[900, 720]} a={225.0} b={226.9} taille={28} />
			</Cadrages>
			<polyline points={pts.join(' ')} fill="none" stroke={P.rose} strokeWidth={10} strokeLinejoin="round" opacity={0.85} />
		</Scene>
	);
};

// ——— 7. UCLA : 32 ados dans un scanner, des photos avec beaucoup ou peu de likes ———
const Photo: React.FC<{x: number; y: number; s: number; likes: string; beaucoup: boolean; a: number; label: string}> = ({x, y, s, likes, beaucoup, a, label}) => {
	const t = useAbs();
	const v = pop(t, a, 0.35);
	if (v <= 0) return null;
	return (
		<g transform={`translate(${x} ${y}) scale(${s * v})`}>
			<rect x={-150 + 8} y={-190 + 8} width={300} height={380} rx={24} fill={ENCRE} />
			<rect x={-150} y={-190} width={300} height={380} rx={24} fill={P.papier} stroke={ENCRE} strokeWidth={6} />
			<rect x={-126} y={-166} width={252} height={230} rx={12} fill={beaucoup ? '#FFD3A8' : '#CDEBFF'} />
			<circle cx={-40} cy={-80} r={34} fill="#FFFDF8" opacity={0.8} />
			<path d="M -126 64 L -40 -20 L 30 40 L 80 0 L 126 50 L 126 64 Z" fill={beaucoup ? P.moutarde : P.bleu} />
			<text x={-120} y={130} fontFamily={POLICE} fontWeight={800} fontSize={50} fill={P.rose}>
				♥
			</text>
			<text x={-70} y={130} fontFamily={POLICE} fontWeight={800} fontSize={50} fill={ENCRE}>
				{likes}
			</text>
			<text x={0} y={250} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={40} fill={ENCRE}>
				{label}
			</text>
		</g>
	);
};

const Scanner: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => {
	const t = useAbs();
	const glisse = entre(t, 232.6, 233.6) * 120;
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			{/* lit et ado allongé (tête dépassant) */}
			<rect x={-380 + glisse} y={70} width={520} height={40} rx={20} fill="#C9CFE0" stroke={ENCRE} strokeWidth={6} />
			<g transform={`translate(${-300 + glisse} 40)`}>
				<circle r={46} fill="#c98c62" stroke={ENCRE} strokeWidth={6} />
				<path d="M -46 -6 Q -40 -52 0 -50 Q 40 -52 46 -6 Q 20 -30 -46 -6 Z" fill="#141414" stroke={ENCRE} strokeWidth={5} />
			</g>
			<rect x={-260 + glisse} y={30} width={300} height={56} rx={28} fill={P.turquoise} stroke={ENCRE} strokeWidth={6} />
			{/* anneau */}
			<circle cx={110} cy={20} r={210} fill="#EDE7F7" stroke={ENCRE} strokeWidth={8} />
			<circle cx={110} cy={20} r={110} fill="#BFB8D6" stroke={ENCRE} strokeWidth={6} />
			<circle cx={110} cy={20} r={210} fill="none" stroke={P.ciel} strokeWidth={10} strokeDasharray={`${40 + osc(t, 1, 20)} 30`} opacity={0.6} />
			<rect x={-40} y={230} width={300} height={40} rx={10} fill="#C9CFE0" stroke={ENCRE} strokeWidth={6} />
			<text x={110} y={-220} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={44} fill={ENCRE}>
				IRM
			</text>
		</g>
	);
};

const Ucla: React.FC = () => {
	const {W, vertical} = useCadre();
	return (
		<Toile fond={P.creme}>
			<Reel x={vertical ? 60 : 70} y={vertical ? 40 : 50} source="Sherman et al., UCLA, 2016" a={228.6} taille={vertical ? 30 : 36} />
			<Scanner x={vertical ? W / 2 - 40 : 520} y={vertical ? 330 : 560} s={vertical ? 0.8 : 1.15} />
			<Pilule x={vertical ? W / 2 : 520} y={vertical ? 600 : 900} texte="32 ados · 13 à 18 ans" a={230.5} fond={P.bleu} taille={vertical ? 42 : 48} />
			<Photo x={vertical ? W / 2 - 220 : 1180} y={vertical ? 860 : 470} s={vertical ? 0.75 : 1.0} likes="12" beaucoup={false} a={234.5} label="peu de likes" />
			<Photo x={vertical ? W / 2 + 220 : 1600} y={vertical ? 860 : 470} s={vertical ? 0.75 : 1.0} likes="1 214" beaucoup a={235.6} label="beaucoup" />
		</Toile>
	);
};

// Cartons UCLA puis coupes dans le schéma.
const UclaTitre: React.FC = () => (
	<Scene fond={P.nuit}>
		<FondCarton />
		<SourceClaire x={120} y={110} source="Sherman et al., UCLA, 2016" a={228.5} taille={38} />
		<Gras x={960} y={620} texte="UCLA" a={228.5} taille={260} c="#FFC83D" />
		<Etiquette x={960} y={780} texte="Los Angeles" a={228.9} taille={34} fond={P.rose} />
	</Scene>
);
const Ucla32: React.FC = () => (
	<Scene fond={P.nuit}>
		<FondCarton />
		<GrosChiffre x={960} y={600} de={0} vers={32} a={230.45} duree={0.5} legende="ados de 13 à 18 ans" taille={260} />
		<Etiquette x={960} y={860} texte="dans un scanner" a={232.0} taille={34} fond={P.turquoise} />
	</Scene>
);
const UclaScanner: React.FC = () => (
	<Zoome coupes={[[232.6, 520, 610, 1.5]]}>
		<Ucla />
	</Zoome>
);
const UclaPhotos: React.FC = () => (
	<Zoome coupes={[[234.4, 1390, 520, 1.5]]}>
		<Ucla />
	</Zoome>
);

// ——— 8. Le noyau accumbens, le chocolat, l'argent ———
const Cerveau: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => {
	const t = useAbs();
	const on = entre(t, 239.6, 240.2);
	const pulse = 1 + osc(t, 1.6, 0.12) * on;
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<path
				d="M -330 40 Q -360 -150 -200 -230 Q -80 -300 60 -270 Q 220 -250 300 -130 Q 360 -30 310 70 Q 290 150 180 160 Q 120 230 20 200 Q -60 240 -140 190 Q -260 200 -300 130 Q -340 100 -330 40 Z"
				fill="#FFC2D4"
				stroke={ENCRE}
				strokeWidth={9}
				strokeLinejoin="round"
			/>
			{/* circonvolutions */}
			<g fill="none" stroke="#E58FAA" strokeWidth={8} strokeLinecap="round">
				<path d="M -250 -120 Q -200 -170 -140 -130 Q -90 -100 -40 -160" />
				<path d="M 20 -210 Q 80 -160 140 -200 Q 200 -220 240 -150" />
				<path d="M -280 20 Q -220 -30 -160 10 Q -110 40 -60 0" />
				<path d="M 160 -60 Q 220 -90 270 -30" />
				<path d="M 60 100 Q 120 60 180 100" />
				<path d="M -200 120 Q -150 90 -100 130" />
			</g>
			{/* cervelet + tronc */}
			<path d="M 150 160 Q 260 170 280 100 Q 300 190 200 230 Q 150 230 150 160 Z" fill="#F59DB8" stroke={ENCRE} strokeWidth={7} />
			<path d="M 60 190 Q 70 280 50 340 L 110 340 Q 120 260 130 190 Z" fill="#F59DB8" stroke={ENCRE} strokeWidth={7} />
			{/* le noyau accumbens */}
			<circle cx={-70} cy={40} r={70 * on * pulse} fill={P.moutarde} opacity={0.45} />
			<circle cx={-70} cy={40} r={32 * pulse} fill={on > 0.5 ? '#FFC83D' : '#E58FAA'} stroke={ENCRE} strokeWidth={6} />
			{on > 0.5
				? Array.from({length: 8}, (_, i) => {
						const a = (i / 8) * Math.PI * 2 + t;
						return <line key={i} x1={-70 + Math.cos(a) * 60} y1={40 + Math.sin(a) * 60} x2={-70 + Math.cos(a) * (90 + osc(t, 2, 10, i))} y2={40 + Math.sin(a) * (90 + osc(t, 2, 10, i))} stroke="#FFC83D" strokeWidth={8} strokeLinecap="round" />;
					})
				: null}
		</g>
	);
};

const Icone: React.FC<{x: number; y: number; type: 'like' | 'chocolat' | 'billet'; a: number; s?: number}> = ({x, y, type, a, s = 1}) => {
	const t = useAbs();
	const v = pop(t, a, 0.35);
	if (v <= 0) return null;
	return (
		<g transform={`translate(${x} ${y}) scale(${v * s}) rotate(${osc(t, 0.5, 4, x)})`}>
			{type === 'like' ? (
				<g>
					<rect x={-100} y={-80} width={200} height={160} rx={36} fill={P.papier} stroke={ENCRE} strokeWidth={7} />
					<Coeur2D x={0} y={6} s={1.0} plein={1} />
				</g>
			) : type === 'chocolat' ? (
				<g>
					<rect x={-120} y={-70} width={240} height={140} rx={14} fill="#7A4A2A" stroke={ENCRE} strokeWidth={7} />
					{[-80, -10, 60].map((cx) => [-35, 25].map((cy) => <rect key={`${cx}${cy}`} x={cx - 25} y={cy - 22} width={58} height={44} rx={6} fill="#8E5A34" stroke={ENCRE} strokeWidth={4} />))}
					<path d="M -120 20 L 120 -10 L 120 70 L -120 70 Z" fill="#E5484D" stroke={ENCRE} strokeWidth={6} strokeLinejoin="round" />
				</g>
			) : (
				<g>
					<rect x={-130} y={-70} width={260} height={140} rx={12} fill="#9FE0B5" stroke={ENCRE} strokeWidth={7} />
					<circle r={40} fill="#5CC488" stroke={ENCRE} strokeWidth={5} />
					<text x={0} y={18} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={52} fill={ENCRE}>
						€
					</text>
				</g>
			)}
		</g>
	);
};

const CerveauPlan: React.FC = () => {
	const t = useAbs();
	const {W, vertical} = useCadre();
	const bx = vertical ? W / 2 : 700;
	const by = vertical ? 360 : 500;
	const bs = vertical ? 0.85 : 1.25;
	const nx = bx - 70 * bs;
	const ny = by + 40 * bs;
	const icones: {type: 'like' | 'chocolat' | 'billet'; a: number; x: number; y: number}[] = vertical
		? [
				{type: 'like', a: 237.7, x: 190, y: 960},
				{type: 'chocolat', a: 245.9, x: 540, y: 980},
				{type: 'billet', a: 247.0, x: 890, y: 960},
			]
		: [
				{type: 'like', a: 237.7, x: 1560, y: 220},
				{type: 'chocolat', a: 245.9, x: 1560, y: 540},
				{type: 'billet', a: 247.0, x: 1560, y: 860},
			];
	return (
		<Toile fond="#FFF1E6">
			<Cerveau x={bx} y={by} s={bs} />
			{icones.map((ic, i) => {
				const p = entre(t, ic.a + 0.2, ic.a + 0.7);
				return p > 0 ? <line key={i} x1={ic.x} y1={ic.y} x2={ic.x + (nx - ic.x) * p * 0.82} y2={ic.y + (ny - ic.y) * p * 0.82} stroke={ENCRE} strokeWidth={7} strokeDasharray="18 14" strokeLinecap="round" /> : null;
			})}
			{icones.map((ic, i) => (
				<Icone key={i} x={ic.x} y={ic.y} type={ic.type} a={ic.a} s={vertical ? 0.8 : 1} />
			))}
			<Pilule x={vertical ? W / 2 : 700} y={vertical ? 690 : 150} texte="noyau accumbens" a={241.0} fond={P.moutarde} c={ENCRE} taille={vertical ? 46 : 52} />
			<Gras x={vertical ? W / 2 : 700} y={vertical ? 800 : 1045} texte="circuit de la récompense" a={242.9} taille={vertical ? 54 : 60} c={P.rose} />
			<Reel x={vertical ? 60 : 60} y={vertical ? 30 : 30} source="UCLA, 2016" a={237.5} b={240.5} taille={vertical ? 28 : 30} />
		</Toile>
	);
};

const CerveauZ: React.FC = () => (
	<Zoome
		coupes={[
			[237.4, 960, 540, 1.0],
			[239.6, 640, 420, 1.6],
			[242.3, 960, 540, 1.0],
			[244.4, 1400, 700, 1.5],
		]}
	>
		<CerveauPlan />
	</Zoome>
);

// ——— 9. Des likes en direct, collés dans ton œil ———
const Oeil: React.FC = () => {
	const t = useAbs();
	const s = 5.2;
	const z = t < 250.2 ? kf(t, [[248.1, 1.0], [250.2, 1.05]]) : 1.6 * (1 + 0.05 * (1 - entre(t - 250.2, 0, 0.25, easeOut)) + 0.02 * clamp01((t - 250.2) / 3));
	const ox = 960;
	const oy = 520;
	return (
		<Scene fond="#FFD3E2">
			<g transform={`translate(${ox} ${oy}) scale(${z}) translate(${-ox} ${-oy})`}>
				<Perso2D {...MAX} expression="surpris" regard={0} x={ox + 40 * s} y={oy + 464 * s} s={s} />
				{/* reflet du compteur dans l'œil */}
				<g transform={`translate(${ox + 30} ${oy - 50}) scale(${pop(t, 248.4, 0.4) * 0.7})`}>
					<rect x={-120} y={-34} width={240} height={68} rx={34} fill={P.papier} stroke={P.rose} strokeWidth={5} opacity={0.92} />
					<text x={0} y={18} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={48} fill={P.rose}>
						♥ {fr(9000 + Math.floor((t - 248.1) * 7))}
					</text>
				</g>
			</g>
			{/* petits cœurs qui filent vers l'œil */}
			{Array.from({length: 14}, (_, i) => {
				const p = ((t - 248.1) * 0.6 + alea(i)) % 1;
				const a = alea(i + 20) * Math.PI * 2;
				const r = 900 * (1 - p);
				return <Coeur2D key={i} x={ox + Math.cos(a) * r} y={oy + Math.sin(a) * r * 0.7} s={0.6 * (1 - p) + 0.15} plein={1} />;
			})}
			<Pilule x={960} y={960} texte="DES LIKES EN DIRECT" a={249.4} taille={58} />
		</Scene>
	);
};

// ——— 10. La soirée chez Léna : deux minutes les yeux dans les yeux ———
const Guirlande: React.FC<{y: number}> = ({y}) => {
	const t = useAbs();
	return (
		<g>
			<path d={`M -200 ${y} Q 240 ${y + 90} 680 ${y} Q 1120 ${y + 90} 1560 ${y} Q 1840 ${y + 70} 2120 ${y}`} stroke={ENCRE} strokeWidth={4} fill="none" />
			{Array.from({length: 22}, (_, i) => {
				const x = -150 + i * 105;
				const ph = ((x + 200) % 880) / 880;
				const yy = y + Math.sin(ph * Math.PI) * 66;
				const on = (Math.floor(t * 3) + i) % 3 !== 0;
				return <circle key={i} cx={x} cy={yy + 12} r={13} fill={['#FFC83D', P.rose, P.ciel, '#9FE0B5'][i % 4]} opacity={on ? 1 : 0.35} stroke={ENCRE} strokeWidth={3} />;
			})}
		</g>
	);
};

const Soiree: React.FC = () => {
	const t = useAbs();
	const {vertical} = useCadre();
	const xm = vertical ? 800 : 740;
	const xl = vertical ? 1120 : 1180;
	const restant = Math.max(0, 120 * (1 - entre(t, 258.0, 262.8, (x) => x)));
	const mm = Math.floor(restant / 60);
	const ss = Math.floor(restant % 60);
	const jeu = t >= 254.6;
	return (
		<Scene fond="#3A2E6E">
			<Cadrages
				coupes={[
					[252.5, 960, 540, 1.0],
					[254.6, 960, 600, 1.3],
					[257.8, 960, 470, 1.2],
					[260.1, 1150, 560, 1.5],
				]}
			>
				<rect x={-400} y={-400} width={2720} height={1150} fill="#3A2E6E" />
				{/* fenêtre de nuit */}
				<rect x={1380} y={140} width={300} height={260} rx={12} fill="#232650" stroke={ENCRE} strokeWidth={6} />
				<circle cx={1600} cy={210} r={34} fill="#FFF4C9" />
				<line x1={1530} x2={1530} y1={140} y2={400} stroke={ENCRE} strokeWidth={6} />
				<Guirlande y={70} />
				{/* spots colorés */}
				{[300, 960, 1620].map((x, i) => (
					<ellipse key={x} cx={x + osc(t, 0.3, 120, i)} cy={820} rx={260} ry={60} fill={[P.rose, P.ciel, P.lavande][i]} opacity={0.25} />
				))}
				<rect x={-400} y={740} width={2720} height={700} fill="#5B4A8E" />
				<line x1={-400} x2={2320} y1={740} y2={740} stroke={ENCRE} strokeWidth={5} />
				{/* canapé */}
				<rect x={260} y={520} width={520} height={160} rx={40} fill="#E5484D" stroke={ENCRE} strokeWidth={6} />
				<rect x={240} y={600} width={560} height={150} rx={30} fill="#C93C41" stroke={ENCRE} strokeWidth={6} />
				{/* les autres qui dansent puis regardent */}
				{[
					{p: FIGURANTS[0], x: 180},
					{p: FIGURANTS[3], x: 420},
					{p: FIGURANTS[5], x: 1500},
					{p: FIGURANTS[1], x: 1740},
				].map((f, i) => (
					<PersoA
						key={i}
						{...f.p}
						expression={jeu ? (t > 260.1 ? 'surpris' : 'joie') : 'joie'}
						regard={jeu ? Math.sign(960 - f.x) : 0}
						inclin={jeu ? 0 : osc(t, 1.2, 10, i)}
						brasG={jeu ? [0.3, 0.15] : [2.2 + osc(t, 1.2, 0.3, i), 0.4]}
						brasD={jeu ? [0.3, 0.15] : [2.2 + osc(t, 1.2, 0.3, i + 0.5), 0.4]}
						x={f.x}
						y={960 + (jeu ? 0 : Math.abs(osc(t, 1.2, 14, i)))}
						s={0.7}
						graine={40 + i}
					/>
				))}
				{/* Max et Léna face à face */}
				<PersoA {...MAX} expression={t > 258.6 && t < 260.1 ? 'timide' : 'neutre'} regard={1} x={xm} y={1200} s={1.0} graine={44} />
				<PersoA {...LENA} expression={!jeu ? 'joie' : t < 260.1 ? 'neutre' : 'reveur'} regard={-1} x={xl} y={1200} s={1.0} graine={45} parle={[[252.6, 253.9]]} />
				<CoeurA x={xl} y={1200 - 712} s={1.3} plein={1} eclat={entre(t, 260.1, 261.4)} />
				{t > 260.3 ? (
					<g>
						<Etincelle x={xl - 140} y={430} a={260.4} />
						<Etincelle x={xl + 140} y={470} a={260.7} r={20} />
					</g>
				) : null}
				<Sueur x={xm + 110} y={680} a={258.6} s={1} />
				{/* ligne de regard */}
				{jeu ? <line x1={xm + 60} y1={1200 - 462} x2={xl - 60} y2={1200 - 462} stroke={P.rose} strokeWidth={6} strokeDasharray="16 14" strokeDashoffset={-t * 60} opacity={entre(t, 256.3, 256.9)} /> : null}
				{/* minuteur */}
				<g transform={`translate(960 ${300}) scale(${pop(t, 257.8, 0.35)})`}>
					<rect x={-150} y={-62} width={300} height={124} rx={30} fill={restant < 20 ? P.rose : P.papier} stroke={ENCRE} strokeWidth={7} />
					<text x={0} y={30} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={84} fill={ENCRE}>
						{mm}:{ss.toString().padStart(2, '0')}
					</text>
				</g>
				<Bulle x={1500} y={260} texte="Viens samedi !" a={252.7} b={254.5} qx={xl + 40} qy={620} taille={48} />
				<Etiquette x={xl} y={1020} texte="Léna" a={252.6} b={254.6} />
				<Etiquette x={1420} y={300} texte="déjà plein" vers={[xl + 90, 470]} a={260.6} taille={28} fond={P.rose} />
			</Cadrages>
			<Pilule x={960} y={140} texte="SAMEDI SOIR" a={252.5} b={254.5} fond={P.lavande} c={ENCRE} taille={52} />
			<Pilule x={960} y={140} texte="INTERDIT DE RIRE" a={255.3} b={258.0} fond={P.moutarde} c={ENCRE} taille={50} />
		</Scene>
	);
};

// Champ-contrechamp : Léna vue par-dessus l'épaule de Max.
const RegardLena: React.FC = () => {
	const t = useAbs();
	return (
		<Scene fond="#3A2E6E">
			<Cadrages coupes={[[255.9, 960, 540, 1.0]]}>
				<Guirlande y={70} />
				<rect x={-400} y={800} width={2720} height={700} fill="#5B4A8E" />
				<line x1={-400} x2={2320} y1={800} y2={800} stroke={ENCRE} strokeWidth={5} />
				<ellipse cx={1200 + osc(t, 0.3, 80)} cy={880} rx={300} ry={60} fill={P.rose} opacity={0.22} />
				<PersoA {...LENA} expression="neutre" regard={-1} x={1180} y={1360} s={1.55} graine={45} />
				<CoeurA x={1180} y={1360 - 712 * 1.55} s={1.6} plein={1} />
				<Etiquette x={600} y={200} texte="dans les yeux" a={256.6} taille={34} fond={P.rose} />
				<Amorce p={MAX} cote={-1} s={2.3} y={1560} />
			</Cadrages>
		</Scene>
	);
};
const GpMax: React.FC = () => (
	<GrosPlan p={{...MAX, expression: 'timide', regard: 1}} fond="#5B4A8E" cote={-0.5} graine={44}>
		<Sueur x={960} y={300} s={2} a={258.7} />
		<Etiquette x={1450} y={200} texte="1:45" a={258.6} taille={44} fond={P.papier} c={ENCRE} />
	</GrosPlan>
);
const GpLena: React.FC = () => (
	<GrosPlan p={{...LENA, expression: 'neutre', regard: -1}} fond="#5B4A8E" cote={0.5} graine={45}>
		<Etiquette x={470} y={200} texte="1:25" a={259.4} taille={44} fond={P.papier} c={ENCRE} />
	</GrosPlan>
);
const Carton1989: React.FC = () => (
	<Scene fond={P.nuit}>
		<FondCarton />
		<SourceClaire x={120} y={110} source="Kellerman, Lewis et Laird, 1989" a={263.1} taille={38} />
		<Gras x={960} y={640} texte="1989" a={263.1} taille={280} c="#FFC83D" />
		<Etiquette x={960} y={800} texte="psychologues américains" a={264.0} taille={34} fond={P.lavande} c={ENCRE} />
	</Scene>
);

// ——— 11. 1989 : deux minutes de regard entre inconnus ———
const Regard1989: React.FC = () => {
	const t = useAbs();
	const {W, vertical} = useCadre();
	const y = vertical ? 560 : 900;
	const s = vertical ? 0.6 : 1.0;
	const x1 = vertical ? 330 : 280;
	const x2 = vertical ? 750 : 760;
	return (
		<Toile fond={P.creme}>
			<Reel x={vertical ? 60 : 70} y={vertical ? 40 : 50} source="Kellerman, Lewis et Laird, 1989" a={263.2} taille={vertical ? 28 : 34} />
			<PersoA {...FIGURANTS[1]} expression="neutre" regard={1} x={x1} y={y} s={s} graine={46} />
			<PersoA {...FIGURANTS[2]} expression="neutre" regard={-1} x={x2} y={y} s={s} graine={47} />
			<line x1={x1 + 50} y1={y - 462 * s} x2={x2 - 50} y2={y - 462 * s} stroke={P.rose} strokeWidth={6} strokeDasharray="16 14" strokeDashoffset={-t * 60} opacity={entre(t, 266.6, 267.2)} />
			<Pilule x={(x1 + x2) / 2} y={y - 700 * s} texte="2 min" a={267.8} fond={ENCRE} taille={48} />
			<Pilule x={(x1 + x2) / 2} y={vertical ? 650 : 1000} texte="deux inconnus" a={266.0} taille={vertical ? 40 : 44} fond={P.lavande} c={ENCRE} />
			<text x={vertical ? 90 : 960} y={vertical ? 760 : 300} fontFamily={POLICE} fontWeight={800} fontSize={vertical ? 46 : 52} fill={ENCRE} opacity={entre(t, 268.8, 269.2)}>
				Affection ressentie
			</text>
			<Barre x={vertical ? 90 : 960} y={vertical ? 840 : 430} w={vertical ? W - 280 : 760} pct={0.38} a={272.2} c={P.bleu} label="Ont regardé ailleurs" taille={vertical ? 38 : 42} />
			<Barre x={vertical ? 90 : 960} y={vertical ? 990 : 660} w={vertical ? W - 280 : 760} pct={0.78} a={270.4} c={P.rose} label="Yeux dans les yeux" taille={vertical ? 38 : 42} />
		</Toile>
	);
};

const Regard1989Z: React.FC = () => (
	<Zoome
		coupes={[
			[264.3, 520, 650, 1.4],
			[266.6, 520, 438, 2.0],
			[268.8, 1340, 520, 1.35],
			[271.7, 960, 540, 1.0],
		]}
	>
		<Regard1989 />
	</Zoome>
);

// ——— 12. Le plateau télé ———
const PlateauTele: React.FC = () => {
	const t = useAbs();
	const {vertical} = useCadre();
	return (
		<Scene fond="#1E2148">
			<Cadrages
				coupes={[
					[273.4, 960, 540, 1.0],
					[274.3, 640, 560, 1.6],
					[275.6, 960, 860, 1.25],
					[276.7, 1180, 520, 2.0],
				]}
			>
				<rect x={-400} y={-400} width={2720} height={1900} fill="#232650" />
				{/* décor du plateau */}
				<rect x={240} y={120} width={1440} height={560} rx={30} fill="#3A3D6E" stroke={ENCRE} strokeWidth={6} />
				{Array.from({length: 9}, (_, i) => (
					<circle key={i} cx={320 + i * 160} cy={180} r={18} fill={(Math.floor(t * 4) + i) % 2 ? '#FFC83D' : P.rose} />
				))}
				<text x={960} y={330} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={96} fill={P.papier} stroke={ENCRE} strokeWidth={10} paintOrder="stroke fill">
					LE GRAND SHOW
				</text>
				{/* projecteurs */}
				{[400, 1520].map((x, i) => (
					<path key={x} d={`M ${x} -60 L ${x + (i ? -420 : 420) - 160} 900 L ${x + (i ? -420 : 420) + 160} 900 Z`} fill="#FFE7A3" opacity={0.18 + 0.05 * Math.sin(t * 2 + i)} />
				))}
				<rect x={-400} y={700} width={2720} height={700} fill="#4A3F7E" />
				<line x1={-400} x2={2320} y1={700} y2={700} stroke={ENCRE} strokeWidth={5} />
				{/* l'humoriste derrière son bureau */}
				<PersoA {...HUMORISTE} expression={t < 275.9 ? 'joie' : 'neutre'} regard={1} x={700} y={950} s={0.9} graine={48} parle={[[274.4, 275.9]]} brasD={t < 275.9 ? [1.2, 0.8] : [0.3, 0.15]} />
				<rect x={480} y={720} width={440} height={200} rx={20} fill="#E5484D" stroke={ENCRE} strokeWidth={6} />
				<rect x={600} y={680} width={50} height={40} rx={8} fill={P.papier} stroke={ENCRE} strokeWidth={5} />
				{/* Max sur le canapé */}
				<rect x={980} y={700} width={420} height={140} rx={40} fill={P.turquoise} stroke={ENCRE} strokeWidth={6} />
				<PersoA {...MAX} expression={t > 276.7 ? 'surpris' : 'joie'} regard={-1} x={1180} y={930} s={0.9} graine={49} />
				<rect x={960} y={790} width={460} height={130} rx={34} fill="#269C90" stroke={ENCRE} strokeWidth={6} />
				{/* le public, en ombres chinoises */}
				{Array.from({length: 12}, (_, i) => (
					<g key={i} transform={`translate(${60 + i * 160} ${1010 + (i % 2) * 20 - Math.abs(osc(t, 2.2, 10, i)) * (t > 275.0 && t < 277 ? 1 : 0)})`}>
						<circle r={60} fill="#141633" />
						<rect x={-80} y={40} width={160} height={120} rx={50} fill="#141633" />
					</g>
				))}
				<Bulle x={420} y={520} texte="Le mec de la purée !" a={274.5} b={276.5} qx={640} qy={560} taille={44} />
				<Etiquette x={930} y={600} texte="humoriste" a={274.4} b={275.6} />
			</Cadrages>
			{/* EN DIRECT */}
			<g transform={`translate(1700 140) scale(${pop(t, 273.6, 0.3)})`}>
				<rect x={-140} y={-40} width={280} height={80} rx={18} fill="#E5484D" stroke={ENCRE} strokeWidth={6} />
				<circle cx={-100} cy={0} r={12} fill={P.papier} opacity={Math.floor(t * 2) % 2 ? 1 : 0.3} />
				<text x={14} y={16} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={40} fill={P.papier}>
					EN DIRECT
				</text>
			</g>
			<Gras x={960} y={vertical ? 330 : 1010} texte={`♥ ${fr(120000)}`} a={277.9} b={279.0} taille={vertical ? 110 : 140} c={P.rose} />
		</Scene>
	);
};

// ——— 13. Les devoirs de maths, un nombre à six chiffres dans le coin de l'œil ———
const Devoirs: React.FC = () => {
	const t = useAbs();
	const {vertical} = useCadre();
	const coin = t > 280.4;
	return (
		<Scene fond="#2A2A6E">
			<Cadrages
				coupes={[
					[279.1, 960, 560, 1.0],
					[280.2, 960, 600, 1.8],
				]}
			>
				<rect x={-400} y={-400} width={2720} height={1150} fill="#3A3D6E" />
				<rect x={1360} y={120} width={340} height={300} rx={12} fill="#232650" stroke={ENCRE} strokeWidth={6} />
				<circle cx={1600} cy={200} r={36} fill="#FFF4C9" />
				<line x1={1530} x2={1530} y1={120} y2={420} stroke={ENCRE} strokeWidth={6} />
				{/* étagère */}
				<rect x={160} y={240} width={420} height={24} fill={P.bois} stroke={ENCRE} strokeWidth={5} />
				{[180, 230, 270, 330, 380].map((x, i) => (
					<rect key={x} x={x} y={150 + (i % 2) * 14} width={40} height={90 - (i % 2) * 14} fill={[P.rose, P.bleu, P.moutarde, P.turquoise, P.lavande][i]} stroke={ENCRE} strokeWidth={4} />
				))}
				{/* lampe : cône de lumière */}
				<path d="M 1240 360 L 900 860 L 1520 860 Z" fill="#FFE7A3" opacity={0.3} />
				<PersoA {...MAX} expression={coin ? 'reveur' : 'neutre'} regard={coin ? -1 : 0} inclin={coin ? -8 : 0} x={960} y={1090} s={1.05} graine={50} />
				{/* bureau */}
				<rect x={360} y={780} width={1200} height={40} fill={P.bois} stroke={ENCRE} strokeWidth={6} />
				<rect x={380} y={820} width={1160} height={300} fill={P.boisFonce} stroke={ENCRE} strokeWidth={6} />
				{/* cahier de maths */}
				<g transform="translate(700 745) rotate(-4)">
					<rect x={-180} y={-60} width={360} height={110} rx={8} fill={P.papier} stroke={ENCRE} strokeWidth={5} />
					<text x={0} y={2} textAnchor="middle" fontFamily={POLICE} fontWeight={700} fontSize={34} fill={P.bleu}>
						x² + 3x − 4 = 0
					</text>
					<text x={0} y={38} textAnchor="middle" fontFamily={POLICE} fontWeight={700} fontSize={26} fill={P.encreDouce}>
						Δ = 9 + 16 = …
					</text>
				</g>
				{/* lampe */}
				<path d="M 1300 780 L 1300 560 L 1200 420" stroke={ENCRE} strokeWidth={12} fill="none" strokeLinecap="round" />
				<path d="M 1140 360 L 1300 400 L 1260 470 Z" fill={P.moutarde} stroke={ENCRE} strokeWidth={6} strokeLinejoin="round" />
				<rect x={1240} y={760} width={120} height={24} rx={10} fill={ENCRE} />
				<Etiquette x={700} y={650} texte="maths" a={279.4} b={280.2} />
			</Cadrages>
			{/* repère vers le compteur, dans le coin (16:9 seulement : en vertical le compteur est ailleurs) */}
			{!vertical && coin ? (
				<g opacity={entre(t, 280.5, 281.0)}>
					<rect x={30} y={22} width={360} height={130} rx={65} fill="none" stroke={P.rose} strokeWidth={8} strokeDasharray="22 14" strokeDashoffset={-t * 80} />
					<path d="M 700 320 Q 520 280 420 170" stroke={P.rose} strokeWidth={8} fill="none" strokeLinecap="round" strokeDasharray="20 16" />
				</g>
			) : null}
		</Scene>
	);
};

export const PLANS: Plan[] = [
	{
		de: 191.8,
		C: Glissade,
		nom: 'glissade',
		sfx: [
			[195.7, 'glisse'],
			[197.2, 'whoosh'],
			[197.9, 'boum', 0.7],
			[198.9, 'pop', 0.5],
			[199.5, 'pop', 0.5],
			[200.1, 'pop', 0.5],
			[201.35, 'boum', 0.5],
			[201.5, 'ding'],
			[202.5, 'rire'],
		],
	},
	{de: 203.8, C: Filme, nom: 'filme', sfx: [[203.9, 'clic']]},
	{de: 205.1, C: Vues, type: 'plein', nom: 'vues', sfx: [[205.2, 'vibre'], [206.0, 'plus', 0.6], [207.6, 'plus', 0.6]]},
	{de: 209.4, C: VuesCom, type: 'plein', nom: 'vues-commentaires', sfx: [[209.6, 'pop', 0.4], [210.2, 'pop', 0.4], [210.8, 'pop', 0.4]]},
	{de: 212.1, C: CompteurDefile, type: 'plein', nom: 'compteur-defile', sfx: [[213.0, 'plus']]},
	{de: 214.3, C: Carton9000, nom: 'carton-9000', compteur: false, sfx: [[214.3, 'plus']]},
	{de: 215.5, C: Rue, nom: 'rue', sfx: [[216.7, 'pop', 0.5], [217.8, 'pop'], [219.0, 'pop'], [220.1, 'pop'], [220.35, 'pop', 0.7]]},
	{de: 222.6, C: Choc, nom: 'choc', compteur: false, sfx: [[223.7, 'coeur'], [225.3, 'coeur'], [226.3, 'coeur', 0.7]]},
	{de: 228.4, C: UclaTitre, nom: 'ucla-titre', compteur: false, sfx: [[228.5, 'clic']]},
	{de: 230.4, C: Ucla32, nom: 'ucla-32', compteur: false, sfx: [[230.45, 'pop', 0.6]]},
	{de: 232.6, C: UclaScanner, type: 'plein', nom: 'ucla-scanner', sfx: [[232.6, 'whoosh', 0.4]]},
	{de: 234.4, C: UclaPhotos, type: 'plein', nom: 'ucla-photos', sfx: [[234.5, 'pop', 0.6], [235.6, 'pop', 0.6]]},
	{de: 237.4, C: CerveauZ, type: 'plein', nom: 'cerveau', sfx: [[239.6, 'ding'], [245.9, 'pop', 0.6], [247.0, 'pop', 0.6]]},
	{de: 248.1, C: Oeil, nom: 'oeil', compteur: false, sfx: [[248.2, 'whoosh', 0.6]]},
	{de: 252.5, C: Soiree, nom: 'soiree'},
	{de: 255.9, C: RegardLena, nom: 'regard-lena'},
	{de: 257.8, C: Soiree, nom: 'soiree-minuteur', sfx: [[257.9, 'tic', 0.7]]},
	{de: 258.6, C: GpMax, nom: 'gp-max'},
	{de: 259.4, C: GpLena, nom: 'gp-lena'},
	{de: 260.1, C: Soiree, nom: 'soiree-coeur', sfx: [[260.1, 'ding'], [260.3, 'coeur', 0.7]]},
	{de: 263.0, C: Carton1989, nom: 'carton-1989', compteur: false, sfx: [[263.1, 'clic']]},
	{de: 264.3, C: Regard1989Z, type: 'plein', nom: 'regard-1989', sfx: [[270.4, 'plus', 0.5]]},
	{de: 273.4, C: PlateauTele, nom: 'plateau-tele', sfx: [[275.0, 'rire', 0.6], [277.9, 'ding', 0.7]]},
	{de: 279.1, C: Devoirs, nom: 'devoirs', sfx: [[280.5, 'tic', 0.5]]},
];
