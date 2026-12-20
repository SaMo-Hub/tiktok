// CHAPITRE 3 « Du bout des doigts » (lignes 37 à 51), mis en scène le 15/12/2026 sur le gabarit de Chapitre1.tsx.
import React from "react";
import {Acteur, V3} from "./Scene";
import {Etiquette} from "./Ch1";
import {BOUT_DES_DOIGTS, CROISES, HANCHES, HAUSSE, MONTRE, POINTE, SURSAUT, elan, jouer} from "./Anim";
import {Cantine, CANTINE_X, CourMaternelle, INFIRMERIE_X, Infirmerie, MATERNELLE_X} from "./lieux/College";
import {Couloir, MaisonFamille, Salon} from "./lieux/Maison";
import {CollegeJV, COLLEGE_X, Quartier, Soleil} from "./Monde";
import {B, C, Colle, EcranTexte, ENCRE, Fond, PlanFilm, R, S, SA, Texte, cam, enzo, fig, gros, maire, maman, moyen, police, pop, prof, toi} from "./aides234";

const X = 1400, CX = COLLEGE_X;
const mais = () => <MaisonFamille panneau="aucun" />;
const mat = (arr = false) => () => <CourMaternelle porte={arr ? "arrachee" : "en-place"} />;
const clg = () => <><Soleil cible={[CX, 0, -10]} /><CollegeJV /></>;
const rue = () => <><Soleil cible={[20, 0, 0]} /><Quartier /></>;
const cantine = (tache = false) => () => <Cantine tache={tache} />;

// ---------------------------------------------------------------- accessoires
const Dyna: React.FC<{aiguille?: number; chiffre?: string}> = ({aiguille = -40, chiffre}) => (<g stroke={ENCRE} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round">
	<circle r={150} fill="#d4382a" /><circle r={108} fill="#fbf8ee" /><path d={`M 0 0 L ${Math.sin((aiguille * Math.PI) / 180) * 92} ${-Math.cos((aiguille * Math.PI) / 180) * 92}`} stroke="#d4382a" strokeWidth={9} fill="none" />
	<circle r={10} fill={ENCRE} /><rect x={140} y={-34} width={90} height={68} rx={14} fill="#1c1b22" />{chiffre && <text y={60} textAnchor="middle" fontSize={34} fill={ENCRE} stroke="none" {...police}>{chiffre}</text>}</g>);
const PackEau: React.FC = () => (<g stroke={ENCRE} strokeWidth={8} strokeLinejoin="round">
	<rect x={-130} y={-80} width={260} height={160} rx={16} fill="#9fd8ff" />{[-90, -30, 30, 90].map((x) => <g key={x}><rect x={x - 22} y={-120} width={44} height={50} rx={10} fill="#4fb3ff" /><rect x={x - 12} y={-138} width={24} height={20} rx={6} fill="#ffffff" /></g>)}
	<rect x={-130} y={-10} width={260} height={50} fill="#4fb3ff" stroke="none" /><text y={34} textAnchor="middle" fontSize={44} fill="#fff" stroke="none" {...police}>EAU 9 L</text></g>);
const Sapin: React.FC<{p: V3}> = ({p}) => (<group position={p}>
	<C p={[0, 0.5, 0]} r={0.3} h={1.0} c="#6a4426" n={8} />{[[1.4, 2.6, 2.7], [0.95, 4.0, 2.1], [0.6, 5.2, 1.7]].map(([r, y, h], i) => <C key={i} p={[0, y as number, 0]} r={0.05} rb={r as number} h={h as number} c="#1f8a4a" n={12} rug={0.9} />)}
	<S p={[0, 6.2, 0]} r={0.3} c="#ffcc00" e={0.8} />{[[0.6, 2.2, 0.8, "#e8343a"], [-0.7, 2.8, 0.6, "#4fb3ff"], [0.3, 3.8, 0.7, "#ffcc00"], [-0.4, 4.6, 0.5, "#e8343a"], [0.4, 5.1, 0.4, "#ffffff"]].map(([x, y, z, c], i) => <S key={i} p={[x as number, y as number, z as number]} r={0.2} c={c as string} e={0.6} />)}</group>);
const PorteMat: React.FC<{p: V3; rot?: V3}> = ({p, rot = [0, 0, 0]}) => (<group position={p} rotation={rot}>
	<B p={[0, 0, 0]} s={[1.8, 3.9, 0.15]} c="#ff8a1f" /><S p={[0, 0.9, 0.1]} r={0.4} c="#bfe6ff" s={[1, 1, 0.1]} /><S p={[0.6, -0.2, 0.12]} r={0.12} c="#ffcc00" /></group>);
/** Un figurant qui regarde `vers` (−1 gauche, 1 droite) de travers. */
const regarde = (i: number, p: V3, vers: 1 | -1, extra: Partial<Acteur> = {}): Acteur => fig(i, {pos: p, tour: 0.5, gauche: vers === -1, yeux: "blase", bouche: "ligne", regard: [vers * 9, 0], ...extra});
const crevette = (dt: number) => (<Fond fond="#ff5c8a">
	<g transform={`translate(960 430) scale(${1.5 * pop(dt)}) rotate(${-8 + Math.sin(dt * 7) * 4})`} stroke={ENCRE} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round">
		<path d="M -170 20 q 30 -150 190 -120 q 130 30 120 140 q -10 70 -90 60 q 60 -40 20 -90 q -60 -50 -150 10 q -50 40 -20 90 l -50 30 z" fill="#ff9a6b" />
		{[-60, 0, 60].map((x) => <path key={x} d={`M ${x} -86 q 10 60 -10 116`} fill="none" />)}<path d="M -170 20 l -70 -30 M -170 20 l -76 20" fill="none" /><circle cx={70} cy={-50} r={13} fill={ENCRE} stroke="none" />
		<path d="M 110 -70 q 90 -70 170 -40 M 120 -40 q 90 -20 150 30" fill="none" /></g>
	<Texte x={960} y={930} t="UNE CREVETTE" s={170} /></Fond>);

// ---------------------------------------------------------------- caméras
const camMat = cam([MATERNELLE_X + 1, 2.6, 5.4], [MATERNELLE_X, 2.5, -9], 46, {avance: 0.03});
const camRue = cam([X + 1, 1.6, 12.4], [X, 2.4, 3.6], 40, {avance: 0.04});
const camBras = cam([CX + 24.4, 1.9, 16.6], [CX + 24, 1.9, 11.5], 30, {flou: 5, avance: 0.04});
const INF = INFIRMERIE_X;
const camCantine = cam([CANTINE_X + 0.2, 2.4, 14.6], [CANTINE_X - 3.4, 1.0, 10.4], 40, {avance: 0.03});
const camPacks = cam([9.4, 1.6, 12.6], [9.4, 2.0, 7.6], 42, {avance: 0});

export const CHAPITRE3: PlanFilm[] = [
	// 0 — « Le vrai problème, c'est dehors. » : tu es sur le seuil, face à la rue
	{l: 37, cam: cam([X + 0.4, 1.7, -2.0], [X, 2.4, -9.4], 38, {avance: 0.05}), decor: mais,
		acteurs: (dt) => [toi({pos: [X, 0, -9.0], tour: 0.75, ...jouer([{t: 0, pose: {}, yeux: "blase", bouche: "ligne"}, {t: 0.5, pose: {brasDevant: [-20, 25], tete: -6}, yeux: "ouvert", regard: [8, 0]}, {t: 1.0, pose: BOUT_DES_DOIGTS, yeux: "blase", bouche: "malin"}], dt)})]},
	// 1 — « Dehors, pour toi, tout est cent fois trop léger. » : tu ramasses un caillou
	{l: 38, cam: moyen(X, 3.5, 0.15), decor: mais,
		acteurs: (dt) => [toi({pos: [X - 0.4, 0, 3.4], tour: 0.5, ...jouer([{t: 0, pose: {}, yeux: "blase", bouche: "ligne"}, {t: 0.3, d: 0.4, pose: {buste: 34, brasDevant: [20, 40], tete: 10, jambeDevant: [26, 50]}}, {t: 1.0, d: 0.3, pose: {brasDevant: [30, 70]}, yeux: "ouvert", bouche: "malin"}], dt)})],
		objets: (dt) => <S p={[X + 0.7, dt < 0.9 ? 0.14 : 1.4, 3.6]} r={0.22} c="#8a8f9a" />},
	// 2 — « … tout est cent fois trop léger. » : le caillou part comme une fusée
	{l: 38, mot: "tout", cam: cam([X, 1.0, 11.4], [X + 1, 6.0, 2.5], 52, {avance: 0}), decor: mais,
		acteurs: (dt) => [toi({pos: [X - 0.4, 0, 3.4], tour: 0.3, yeux: "surpris", bouche: "o", regard: [0, -6], pose: {brasDevant: [60, 150], tete: -10, mainDevant: "ouverte"}})],
		objets: (dt) => {const y = 1.4 + 70 * Math.max(0, dt - 0.15) ** 1.7;
			return <><S p={[X + 0.7, y, 3.6]} r={0.22} c="#8a8f9a" /><C p={[X + 0.7, Math.max(0.5, y - 4), 3.6]} r={0.07} h={Math.min(8, y)} c="#ffffff" n={6} /></>;},
		insert: (dt) => dt > 0.5 ? <Etiquette x={960} y={190} t="×100 TROP LÉGER" fond="#e8343a" dt={dt - 0.5} l={1060} /> : null},
	// 3 — « À la maternelle, tu as voulu ouvrir la porte de la classe. » : plan moyen, caméra basse, tu tires la poignée
	{l: 39, cam: cam([MATERNELLE_X + 0.5, 0.9, -3.6], [MATERNELLE_X, 1.2, -7.6], 42, {avance: 0.02}), decor: mat(),
		acteurs: (dt) => [toi({pos: [MATERNELLE_X - 0.2, 0, -7.4], s: 0.45, tour: 0.15, ...jouer([{t: 0, pose: {brasDevant: [-150, -172], tete: -8}, yeux: "ouvert", bouche: "ligne"}, {t: 0.6, d: 0.5, pose: {brasDevant: [-130, -176], buste: -12, saut: 4}, yeux: "colere", bouche: "dents"}], dt)})]},
	// 4 — « Tu es reparti avec. » : la porte sous le bras, tu t'éloignes d'un pas tranquille, le trou béant derrière
	{l: 39, mot: "Tu", cam: cam([MATERNELLE_X + 1.6, 1.0, -1.2], [MATERNELLE_X + 2.0, 1.4, -7.5], 44, {avance: 0.02}), decor: mat(true),
		acteurs: (dt) => [toi({pos: [MATERNELLE_X + 1.2 + dt * 1.4, 0, -4.6], s: 0.45, tour: 0.85, marche: 9, yeux: "blase", bouche: "ligne", pose: {brasDevant: [20, 60], brasFond: [-30, 60], buste: -4}})],
		objets: (dt) => <PorteMat p={[MATERNELLE_X + 0.9 + dt * 1.4, 2.1, -5.2]} rot={[0, 1.25, -0.12]} />},
	// 5 — « Tu as serré la main du directeur. » : la poignée de main
	{l: 40, cam: cam([MATERNELLE_X + 0.4, 1.7, 8.8], [MATERNELLE_X, 2.2, 0.5], 40, {avance: 0.03}), decor: mat(),
		acteurs: (dt) => [toi({pos: [MATERNELLE_X - 1.1, 0, 0.5], s: 0.75, tour: 0.4, ...jouer([{t: 0, pose: {brasDevant: [50, 96], mainDevant: "ouverte"}, yeux: "blase", bouche: "malin"}], dt), }),
			maire({pos: [MATERNELLE_X + 1.2, 0, 0.5], tour: 0.4, gauche: true, ...jouer([{t: 0, pose: {brasDevant: [50, 96], mainDevant: "ouverte"}, yeux: "content", bouche: "sourire"}, {t: 0.7, pose: {brasDevant: [50, 96], saut: 10, tete: 4}, yeux: "colere", bouche: "dents"}], dt)})]},
	// 6 — « Il a gardé un plâtre jusqu'à Noël. » : le bras plié en écharpe, un sapin derrière
	{l: 40, mot: "Il", cam: cam([MATERNELLE_X + 0.4, 1.8, 8.4], [MATERNELLE_X + 0.4, 2.8, 0.5], 40, {avance: 0.03}), decor: () => <><CourMaternelle porte="en-place" /><Sapin p={[MATERNELLE_X + 3.4, 0, -2.4]} /></>,
		acteurs: (dt) => [maire({pos: [MATERNELLE_X - 0.3, 0, 0.5], tour: 0.4, ...jouer([{t: 0, pose: {brasDevant: [10, 100], mainDevant: "poing"}, yeux: "triste", bouche: "triste"}, {t: 0.9, pose: {brasDevant: [10, 100], tete: -6}, yeux: "content", bouche: "sourire"}], dt)})],
		insert: () => (<Colle cam={cam([MATERNELLE_X + 0.4, 1.8, 8.4], [MATERNELLE_X + 0.4, 2.8, 0.5], 40, {avance: 0.03})} p={[MATERNELLE_X + 0.1, 1.75, 0.8]} k={1}>
			<g stroke={ENCRE} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round">
				<path d="M -70 -190 L 130 140" fill="none" stroke="#f4f1ea" strokeWidth={34} /><path d="M -70 -190 L 130 140" fill="none" strokeWidth={4} />
				<path d="M -30 -100 L -30 70 L 230 70" fill="none" stroke={ENCRE} strokeWidth={104} /><path d="M -30 -100 L -30 70 L 230 70" fill="none" stroke="#ffffff" strokeWidth={84} />
				<path d="M 10 -60 v 60 M 10 20 h 60 M 90 40 v 50 M 150 40 v 50" fill="none" stroke="#c9ccd6" strokeWidth={5} /></g></Colle>)},
	// 7 — « À la visite médicale, l'infirmière… » : l'infirmerie, l'infirmière en blouse
	{l: 41, cam: cam([INF - 2.4, 1.7, 9.2], [INF - 2.4, 2.4, 0.8], 40, {avance: 0.03}), decor: () => <Infirmerie />,
		acteurs: (dt) => [prof({nom: "infirmiere", pos: [INF - 0.6, 0, 1.0], tour: 0.4, gauche: true, haut: "#fdfdfd", yeux: "content", bouche: "sourire", pose: {...CROISES, tete: Math.sin(dt * 2) * 3}}),
			toi({pos: [INF - 4.4, 0, 1.2], tour: 0.4, yeux: "blase", bouche: "ligne", pose: {...HANCHES, tete: 2}})]},
	// 8 — « … t'a demandé de serrer un appareil » : elle te tend le dynamomètre
	{l: 41, mot: "t'a", cam: cam([INF - 2.4, 1.7, 8.4], [INF - 2.4, 2.4, 0.8], 40, {avance: 0.03}), decor: () => <Infirmerie />,
		acteurs: (dt) => [prof({nom: "infirmiere", pos: [INF - 0.6, 0, 1.0], tour: 0.4, gauche: true, haut: "#fdfdfd", parle: true, ...jouer([{t: 0, pose: {}, yeux: "content"}, {t: 0.4, pose: MONTRE}], dt)}),
			toi({pos: [INF - 4.4, 0, 1.2], tour: 0.4, ...jouer([{t: 0, pose: {}, yeux: "blase", bouche: "ligne"}, {t: 0.8, pose: {brasDevant: [60, 100], mainDevant: "ouverte"}, yeux: "ouvert"}], dt)})],
		insert: (dt) => <Colle cam={cam([INF - 2.4, 1.7, 8.4], [INF - 2.4, 2.4, 0.8], 40, {avance: 0.03})} p={[INF - 2.4 + 0.2, 1.9, 1.3]} k={0.4}><g transform={`translate(0 ${Math.sin(dt * 5) * 4})`}><Dyna aiguille={-100} /></g></Colle>},
	// 9 — « … serrer » : tes deux mains serrent l'appareil, l'aiguille part à fond, puis l'écran grésille
	{l: 41, mot: "serrer", cam: gros(INF - 2.2, 1.0, 0.1, 0.95), decor: () => <Infirmerie />, insert: (dt) => {const f = Math.floor(dt * 24), a = (i: number) => ((Math.sin((f * 13 + i) * 12.9898) * 43758.5453) % 1 + 1) % 1, gresille = dt > 1.1;
		return (<Fond fond="#8fe3d4"><g transform={`translate(${gresille ? Math.sin(dt * 90) * 6 : Math.sin(dt * 40) * 2.5} 540)`}>
			<g transform="translate(960 0) scale(2.5)"><Dyna aiguille={-100 + 200 * elan(Math.min(1, dt / 0.5))} /></g>
			{gresille && <g clipPath="url(#cadran)"><clipPath id="cadran"><circle cx={960} cy={0} r={265} /></clipPath>{Array.from({length: 46}, (_, i) => <rect key={i} x={700 + a(i) * 520} y={-260 + a(i + 50) * 520} width={30 + a(i + 90) * 160} height={14 + a(i + 130) * 40} fill={["#7dff5a", "#14210f", "#ffffff", "#e8343a"][i % 4]} />)}</g>}
			{[-1, 1].map((k) => <g key={k} transform={`translate(${960 + k * 360} 0) scale(${-k} 1)`} stroke={ENCRE} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round">
				<rect x={-420} y={150} width={360} height={260} rx={40} fill="#ff8a1f" transform="rotate(-18 -240 280)" /><rect x={-150} y={-120} width={230} height={290} rx={90} fill="#ffe0c2" />
				{[-110, -30, 50, 130].map((y, i) => <rect key={i} x={-10} y={y - 38} width={190 - (i % 3 === 0 ? 20 : 0)} height={70} rx={34} fill="#ffe0c2" />)}<rect x={-170} y={-40} width={90} height={120} rx={44} fill="#ffe0c2" /></g>)}
		</g></Fond>);}},
	// 10 — « L'appareil a affiché… » : l'écran du dynamomètre
	{l: 41, mot: "L'appareil", cam: gros(INF, 1, 0, 1), decor: () => null, insert: (dt) => (<Fond fond="#8fe3d4">
		<g transform="translate(560 540) scale(2.6)"><Dyna aiguille={-100 + 200 * elan(Math.min(1, dt / 0.5))} /></g>
		<g transform={`translate(1300 470) scale(${pop(Math.max(0, dt - 0.4))})`}><rect x={-330} y={-130} width={660} height={260} rx={30} fill="#14210f" stroke={ENCRE} strokeWidth={14} />
			<text y={-30} textAnchor="middle" fontSize={64} fill="#7dff5a" {...police}>DÉPANNAGE</text><text y={70} textAnchor="middle" fontSize={86} fill="#7dff5a" {...police}>01 23 45 67 89</text></g></Fond>)},
	// 11 — « … le numéro d'un réparateur. » : l'infirmière effondrée
	{l: 41, mot: "réparateur", cam: cam([INF - 2.4, 1.7, 8.4], [INF - 2.4, 2.4, 0.8], 40, {avance: 0.03}), decor: () => <Infirmerie />,
		acteurs: (dt) => [prof({nom: "infirmiere", pos: [INF - 0.6, 0, 1.0], tour: 0.4, gauche: true, haut: "#fdfdfd", ...jouer([{t: 0, pose: {}, yeux: "ouvert", bouche: "ligne"}, {t: 0.2, pose: SURSAUT, yeux: "surpris", bouche: "o"}], dt)}),
			toi({pos: [INF - 4.4, 0, 1.2], tour: 0.4, yeux: "triste", bouche: "triste", pose: {brasDevant: [-6, 30], brasFond: [6, -20], tete: 6}})]},
	// 12 — « Alors ta mère t'a appris une règle. » : Maman, gros plan, un doigt levé
	{l: 42, cam: gros(SA(2, 0, 2)[0], 2, 0.2, 1.0), decor: () => <Salon />,
		acteurs: (dt) => [maman({pos: SA(2, 0, 2), tour: 0.3, parle: true, ...jouer([{t: 0, pose: {}, yeux: "ouvert"}, {t: 0.5, pose: {brasDevant: [-128, -176], mainDevant: "index"}, yeux: "content"}, {t: 1.5, pose: {brasDevant: [-128, -170], mainDevant: "index", tete: 5}}], dt)})]},
	// 13 — « Dehors, tu fais tout du bout des doigts. »
	{l: 43, cam: cam([0, 0, 0], [0, 0, -5], 40), decor: () => null, insert: (dt) => (<Fond fond="#2b1a6e">
		<g transform={`translate(960 480) scale(${0.6 + 0.4 * pop(dt)})`}><Texte x={0} y={0} t="DU BOUT" s={250} c="#ffffff" /></g><g transform={`translate(960 760) scale(${0.6 + 0.4 * pop(Math.max(0, dt - 0.2))})`}><Texte x={0} y={0} t="DES DOIGTS" s={250} c="#ffcc00" /></g>
		</Fond>)},
	// 14 — « Tu ouvres les portes avec un doigt. » : la porte s'ouvre d'un coup de doigt
	{l: 44, cam: cam([1100.6, 1.7, 0.6], [1100, 2.3, -10], 40, {avance: 0.03}), decor: (dt) => <CouloirOuvert ouverte={dt > 0.85} />,
		acteurs: (dt) => [toi({pos: [1100.4, 0, -6.6], s: 0.9, tour: 0.55, ...jouer([{t: 0, pose: {}, yeux: "blase", bouche: "ligne"}, {t: 0.3, d: 0.4, pose: BOUT_DES_DOIGTS}, {t: 0.9, pose: {...BOUT_DES_DOIGTS, buste: -4}, yeux: "content", bouche: "malin"}], dt)})]},
	// 15 — « Tu portes ton plateau de cantine… » : à bout de bras, en tremblant
	{l: 44, mot: "portes", cam: cam([CANTINE_X - 1.5, 1.7, 14.6], [CANTINE_X - 1.5, 2.1, 8.5], 40, {avance: 0}), decor: cantine(),
		acteurs: (dt) => [toi({pos: [CANTINE_X - 2.6, 0, 8.5], s: 0.9, tour: 0.55, ...jouer([{t: 0, pose: {brasDevant: [70, 86], brasFond: [66, 84], mainDevant: "ouverte", mainFond: "ouverte"}, yeux: "ouvert", bouche: "ligne"}], dt),
			pose: {brasDevant: [70 + Math.sin(dt * 40) * 2.5, 86], brasFond: [66, 84 + Math.sin(dt * 37) * 2.5], mainDevant: "ouverte", mainFond: "ouverte", buste: 6, tete: Math.sin(dt * 30) * 1.5}})],
		insert: (dt) => <Colle cam={cam([CANTINE_X - 1.5, 1.7, 14.6], [CANTINE_X - 1.5, 2.1, 8.5], 40, {avance: 0})} p={[CANTINE_X - 0.5 + Math.sin(dt * 40) * 0.03, 1.5, 8.6]} k={0.5}>
			<g stroke={ENCRE} strokeWidth={8} strokeLinejoin="round"><rect x={-170} y={-12} width={340} height={30} rx={10} fill="#3f8fe0" /><ellipse cx={-70} cy={-24} rx={52} ry={16} fill="#ffe27a" /><ellipse cx={50} cy={-26} rx={44} ry={14} fill="#ff6a3a" /><rect x={100} y={-50} width={36} height={38} rx={8} fill="#bfe6ff" /></g></Colle>},
	// 16 — « … comme si c'était une bombe. » : la goutte de sueur
	{l: 44, mot: "comme", cam: gros(CANTINE_X - 2.6, 8.5, 0.2, 0.95), decor: cantine(),
		acteurs: (dt) => [toi({pos: [CANTINE_X - 2.6, 0, 8.5], s: 0.9, tour: 0.25, yeux: "ouvert", bouche: "ligne", pose: {brasDevant: [60 + Math.sin(dt * 36) * 2, 90], tete: Math.sin(dt * 33) * 1.5}})],
		insert: (dt) => (<svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}}><path transform={`translate(1220 ${300 + ((dt * 260) % 220)})`} d="M 0 -60 q 40 60 40 90 q 0 40 -40 40 q -40 0 -40 -40 q 0 -30 40 -90 z" fill="#7fd0ff" stroke={ENCRE} strokeWidth={8} /></svg>)},
	// 17 — « Tu applaudis sans que tes mains se touchent. » : les mains à 20 cm l'une de l'autre
	{l: 44, mot: "applaudis", cam: moyen(CANTINE_X + 4, 8.5, 0.0), decor: cantine(),
		acteurs: (dt) => [toi({pos: [CANTINE_X + 4, 0, 8.5], s: 0.9, tour: 0.2, yeux: "content", bouche: "sourire", pose: {brasDevant: [-36 + Math.sin(dt * 18) * 5, 70 + Math.sin(dt * 18) * 7], brasFond: [36 - Math.sin(dt * 18) * 5, -70 - Math.sin(dt * 18) * 7], mainDevant: "ouverte", mainFond: "ouverte"}})]},
	// 18 — « Et un garçon qui fait tout du bout des doigts… » : toi vu par les autres, raide
	{l: 45, cam: cam([CX + 2.4, 1.5, 14.5], [CX + 1, 2.7, 0.5], 42, {avance: 0.03}), decor: clg,
		acteurs: (dt) => [toi({pos: [CX - 5.4 + Math.min(dt, 2.4) * 2.2, 0, 6.2], tour: 0.6, marche: 5, yeux: "ouvert", bouche: "ligne", pose: {brasDevant: [-32, -32], brasFond: [32, 32], buste: 2, jambeDevant: [0, 0], mainDevant: "ouverte", mainFond: "ouverte"}}),
			regarde(1, [CX - 3.0, 0, 1.0], 1), regarde(4, [CX - 0.4, 0, 0.4], 1), regarde(6, [CX + 3.4, 0, 0.8], -1), regarde(9, [CX + 6.0, 0, 1.4], -1, {yeux: "ouvert", bouche: "o"}), regarde(2, [CX - 6.2, 0, 1.6], 1, {yeux: "surpris"})]},
	// 19 — « … vu de l'extérieur, ça ressemble à quoi ? » : Enzo ricane
	{l: 45, mot: "ça", cam: gros(CX + 1, 3.2, -0.4, 1.14), decor: clg,
		acteurs: (dt) => [enzo({pos: [CX + 1, 0, 3.2], tour: 0.25, ...jouer([{t: 0, pose: CROISES, yeux: "blase", bouche: "ligne"}, {t: 0.6, pose: {...CROISES, saut: 6}, yeux: "content", bouche: "malin"}], dt)})]},
	// 20 — « À une crevette. »
	{l: 46, cam: cam([0, 0, 0], [0, 0, -5], 40), decor: () => null, insert: crevette},
	// 21 — « C'est Enzo qui a trouvé le surnom. » : à la cantine, petits au premier plan, Enzo te montre du doigt en riant
	{l: 47, cam: camCantine, decor: cantine(),
		acteurs: (dt) => [enzo({pos: [CANTINE_X - 4.6, 0, 10.4], s: 0.62, tour: 0.35, pose: {...POINTE, tete: Math.sin(dt * 9) * 3, saut: Math.abs(Math.sin(dt * 9)) * 8}, yeux: "content", bouche: "dents"}),
			toi({pos: [CANTINE_X - 2.2, 0, 10.8], s: 0.5, tour: 0.4, gauche: true, yeux: "triste", bouche: "triste", pose: {brasDevant: [-10, 10], tete: 8}})]},
	// 22 — « Au CP. » : même plan, le cartouche
	{l: 47, mot: "Au", cam: camCantine, decor: cantine(),
		acteurs: (dt) => [enzo({pos: [CANTINE_X - 4.6, 0, 10.4], s: 0.62, tour: 0.35, yeux: "content", bouche: "dents", pose: {...POINTE, tete: Math.sin(dt * 9) * 3, saut: Math.abs(Math.sin(dt * 9)) * 8}}),
			toi({pos: [CANTINE_X - 2.2, 0, 10.8], s: 0.5, tour: 0.4, gauche: true, yeux: "triste", bouche: "triste", pose: {brasDevant: [-10, 10], tete: 8}})],
		insert: (dt) => <Etiquette x={1450} y={190} t="AU CP" fond="#ffcc00" c={ENCRE} dt={dt} l={520} />},
	// 23 — « … onze minutes à ouvrir ta compote. » : le chrono sur la compote
	{l: 47, mot: "Le", cam: cam([0, 0, 0], [0, 0, -5], 40), decor: () => null, insert: (dt) => {const m = Math.min(11, dt * 7);
		return (<Fond fond="#ffe0b0"><g transform="translate(560 560)" stroke={ENCRE} strokeWidth={10} strokeLinejoin="round"><path d="M -160 -90 L 160 -90 L 130 150 Q 0 190 -130 150 Z" fill="#ffe9c2" /><ellipse cx={0} cy={-90} rx={160} ry={34} fill="#c9ccd6" />
			<path d={`M -150 -90 Q 0 ${-130 - dt * 3} 150 -90`} fill="#e8c9a0" /><text y={70} textAnchor="middle" fontSize={64} fill="#e8343a" stroke="none" {...police}>POMME</text></g>
			<g transform="translate(1260 520)"><circle r={250} fill="#fffdf4" stroke={ENCRE} strokeWidth={16} />{[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => <path key={i} d={`M ${Math.sin(i * 0.5236) * 216} ${-Math.cos(i * 0.5236) * 216} L ${Math.sin(i * 0.5236) * 240} ${-Math.cos(i * 0.5236) * 240}`} stroke={ENCRE} strokeWidth={9} />)}
				<path d={`M 0 0 L ${Math.sin(m * 0.5236 * 5) * 190} ${-Math.cos(m * 0.5236 * 5) * 190}`} stroke="#e8343a" strokeWidth={14} strokeLinecap="round" /><circle r={16} fill={ENCRE} /></g>
			<g transform={`translate(1260 900) scale(${pop(Math.max(0, dt - 0.3))})`}><Texte x={0} y={0} t="11 MIN" s={190} c="#e8343a" /></g></Fond>);}},
	// 24 — « Tu ne voulais pas l'ouvrir trop fort. » : toi, délicat, l'opercule
	{l: 48, cam: gros(CANTINE_X - 1, 9, 0.2, 0.55), decor: cantine(),
		acteurs: (dt) => [toi({pos: [CANTINE_X - 1, 0, 9], s: 0.5, tour: 0.25, yeux: "ouvert", bouche: "ligne", pose: {brasDevant: [40, 100], brasFond: [34, 96], mainDevant: "index", mainFond: "index", tete: 6 + Math.sin(dt * 20) * 1}})],
		insert: (dt) => <Colle cam={gros(CANTINE_X - 1, 9, 0.2, 0.55)} p={[CANTINE_X - 0.3, 0.8, 9.3]} k={0.35}>
			<g stroke={ENCRE} strokeWidth={7} strokeLinejoin="round"><path d="M -80 -50 L 80 -50 L 66 70 Q 0 90 -66 70 Z" fill="#ffe9c2" /><path d={`M -80 -50 L 80 -50 L ${80 + Math.min(1, dt / 1.4) * 40} ${-50 - Math.min(1, dt / 1.4) * 30} L -80 -50 Z`} fill="#c9ccd6" /></g></Colle>},
	// 25 — « La fois d'avant, il y avait eu de la pomme au plafond… » : la compote explose
	{l: 48, mot: "La", cam: gros(CANTINE_X - 1, 9, 0.2, 0.55), decor: cantine(),
		acteurs: (dt) => [toi({pos: [CANTINE_X - 1, 0, 9], s: 0.5, tour: 0.25, ...jouer([{t: 0, pose: {}, yeux: "ouvert", bouche: "ligne"}, {t: 0.3, pose: SURSAUT, yeux: "surpris", bouche: "o"}], dt)})],
		insert: (dt) => (<svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}}><rect width={1920} height={1080} fill="#ffffff" opacity={Math.max(0, 0.9 - dt * 3)} />
			{Array.from({length: 14}, (_, i) => <circle key={i} cx={960 + Math.sin(i * 2.4) * Math.min(1, dt * 3) * (200 + i * 40)} cy={420 - Math.min(1, dt * 3) * (80 + i * 30) + dt * dt * 120} r={40 + (i % 4) * 16} fill="#e8c9a0" stroke={ENCRE} strokeWidth={6} opacity={dt > 0.05 ? 1 : 0} />)}</svg>)},
	// 26 — « … de la pomme au plafond de la cantine. » : tout le monde lève la tête
	{l: 48, mot: "pomme", cam: cam([CANTINE_X - 1, 1.3, 14], [CANTINE_X, 8.0, 0], 62, {avance: 0.03}), decor: cantine(true),
		acteurs: (dt) => [toi({pos: [CANTINE_X - 3.4, 0, 9], tour: 0.2, yeux: "surpris", bouche: "o", regard: [0, -8], pose: {tete: -10, brasDevant: [-20, 20]}}), enzo({pos: [CANTINE_X + 1.0, 0, 9.4], tour: 0.2, yeux: "surpris", bouche: "o", regard: [0, -8], pose: {tete: -10}}),
			fig(3, {pos: [CANTINE_X + 5.2, 0, 8.6], tour: 0.3, yeux: "surpris", bouche: "o", regard: [0, -8], pose: {tete: -10}})]},
	// 27 — « Et le pire, c'est que toi-même, tu y as cru. » : tu regardes tes mains
	{l: 49, cam: gros(CX + 24, 11.5, 0.2, 0.9), decor: clg,
		acteurs: (dt) => [toi({pos: [CX + 24, 0, 11.5], tour: 0.2, ...jouer([{t: 0, pose: {}, yeux: "blase", bouche: "ligne"}, {t: 0.4, d: 0.5, pose: {brasDevant: [-15, 55], brasFond: [15, -55], tete: 14, mainDevant: "ouverte", mainFond: "ouverte"}, yeux: "triste", bouche: "triste"}], dt)})]},
	// 28 — « Tu pensais que tout le monde se retenait. » : toi, blasé, le regard sur les autres
	{l: 50, cam: cam([5, 1.6, 15.4], [4, 2.3, 6], 40, {avance: 0.04}), decor: rue,
		acteurs: (dt) => [toi({pos: [1.2, 0, 8.6], tour: 0.6, yeux: "blase", bouche: "malin", regard: [8, 0], pose: {...CROISES, tete: Math.sin(dt * 2) * 2}})]},
	// 29 — « … faisait semblant d'avoir du mal avec les packs d'eau. » : des passants plies en deux sous des packs énormes
	{l: 50, mot: "Que", cam: camPacks, decor: rue,
		acteurs: (dt) => [toi({pos: [3.6, 0, 9.4], tour: 0.6, yeux: "blase", bouche: "malin", regard: [8, 0], pose: {...CROISES}}),
			fig(2, {pos: [7.4, 0, 7.8], tour: 0.7, yeux: "colere", bouche: "dents", pose: {brasDevant: [66, 96], brasFond: [62, 92], buste: 30 + Math.sin(dt * 12) * 3, tete: 10, jambeDevant: [-10, 10]}}),
			fig(5, {pos: [11.4, 0, 7.6], tour: 0.7, yeux: "triste", bouche: "o", pose: {brasDevant: [66, 96], brasFond: [62, 92], buste: 32 + Math.sin(dt * 11) * 3, tete: 12, jambeDevant: [-10, 10]}})],
		insert: () => <><Colle cam={camPacks} p={[8.0, 1.0, 8.2]} k={0.58}><PackEau /></Colle><Colle cam={camPacks} p={[12.0, 1.0, 8.0]} k={0.58}><PackEau /></Colle></>},
	// 30 — « Tu te trouvais même un peu mou. » : tu regardes ton petit bras
	{l: 51, cam: camBras, decor: clg,
		acteurs: (dt) => [toi({pos: [CX + 24, 0, 11.5], tour: 0, ...jouer([{t: 0, pose: {}, yeux: "blase", bouche: "ligne"}, {t: 0.2, d: 0.5, pose: {brasDevant: [-60, -150], brasFond: [60, 150], mainDevant: "poing", mainFond: "poing", tete: 10}, yeux: "triste", bouche: "triste"}], dt)})]},
];

/** La porte du couloir qui s'ouvre d'un coup (composant local pour animer `ouverte`). */
function CouloirOuvert({ouverte}: {ouverte: boolean}) {return <Couloir ouverte={ouverte} valeur={30} />;}
