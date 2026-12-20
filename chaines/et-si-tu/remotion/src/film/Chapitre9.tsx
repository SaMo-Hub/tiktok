// CHAPITRE 9 « La coulée » (lignes 120 à 145) — mis en scène le 15/12/2026 dans le nouveau monde (gabarit : Chapitre1.tsx).
import React from "react";
import {CHAUFFEUR2, PEAU} from "../plat/Troupe2D";
import {Acteur, Cam, V3, passagersBus} from "./Scene";
import {Bus} from "./Monde";
import {eleve} from "./Univers";
import {ENCRE, Etiquette, Texte, police, pop} from "./Ch1";
import {ASSIS, CROISES, HANCHES, HAUSSE, LEVE, MONTRE, PANIQUE, POINTE, POING_LEVE, POUSSE, SURSAUT, elan, jouer as J} from "./Anim";
import {PlanFilm, gros, moyen} from "./Chapitre1";
import {ROUTE_X, SALON_X, SKI_X, RouteCoulee, SalonChalet, StationDeSki} from "./lieux/Ailleurs";
import {SALON, Salon} from "./lieux/Maison";
import {B, R, S} from "./lieux/Outils";
import {Batterie, toiCouche, CAM_PYR, Neige, Secousse, Valise, VAL, Vapeur, Voile, enzo, fig, lina, moniteur, mont, prof, pleinPlan, pyramideActeurs, pyramideObjets, toi} from "./Aides8910";

const CH = SALON_X, SX = SALON[0];
const ease = (x: number) => Math.min(1, Math.max(0, x));
const ski = () => <StationDeSki />;
const route = (c = 0) => () => <RouteCoulee coulee={c} />;
const chalet = (t = 0, a = 0) => <Secousse dt={t} a={a}><SalonChalet /></Secousse>;
const salon = () => <Salon />;
const TX = CH + 9.5, TZ = 11.5;
const camLina: Cam = {pos: [SX + 1.6, 1.8, 6.5], vise: [SX + 1.6, 2.4, 1], fov: 38};
const BOARD: V3 = [SX + 4.0, 0, -0.8];
const XR = ROUTE_X - 110;
const PC = CH - 9; // centre de la pyramide, à gauche du lustre (x = CH)

// ---------------------------------------------------------------- accessoires du chapitre
const NuageSombre: React.FC<{p: V3; k: number}> = ({p, k}) => (<group position={p} scale={k}>{[[0, 0, 40], [42, -6, 34], [-42, -8, 34], [80, -14, 26], [-80, -16, 26], [16, 22, 30], [-20, 20, 28]].map(([x, y, r], i) =>
	<mesh key={i} position={[x, y, 0]} scale={[1.4, 0.75, 0.6]}><sphereGeometry args={[r, 16, 10]} /><meshBasicMaterial color={i > 4 ? "#1d1a2a" : "#34304a"} fog={false} /></mesh>)}</group>);
const Pile: React.FC<{p: V3}> = ({p}) => (<group position={p} rotation={[0.558, 0, 0]}>{Array.from({length: 9}, (_, i) => <B key={i} p={[((i % 3) - 1) * 3.2, 1.6 + Math.floor(i / 3) * 3.2, 0]} s={[3, 3, 3]} c="#ffffff" r={1} />)}
	<B p={[0, 10.6, 0]} s={[0.25, 2.6, 0.25]} c="#6a3b22" /><B p={[0.9, 11.6, 0]} s={[1.8, 1.0, 0.1]} c="#e8343a" /></group>);
const Fourchette: React.FC<{p: V3}> = ({p}) => (<group position={p} scale={1.8}><B p={[0, 0, 0]} s={[1.2, 0.07, 0.16]} c="#d9dde6" r={0.3} /><B p={[0.7, 0, 0]} s={[0.3, 0.07, 0.5]} c="#d9dde6" r={0.3} />{[-0.2, -0.07, 0.07, 0.2].map((z) => <B key={z} p={[1.0, 0, z]} s={[0.4, 0.06, 0.05]} c="#d9dde6" r={0.3} />)}</group>);
const Mouche: React.FC<{t: number}> = ({t}) => <mesh position={[PC + Math.sin(t * 9) * 3, 3.2 + Math.sin(t * 13) * 0.8, 9.8 + Math.cos(t * 9) * 0.6]}><sphereGeometry args={[0.24, 8, 6]} /><meshBasicMaterial color="#141018" /></mesh>;
const Banquette: React.FC = () => <B p={[CH - 24.7, 1.6, 9]} s={[2.6, 3.2, 7.2]} c="#a8683a" />;
const TableauB: React.FC<{p: V3}> = ({p}) => (<group position={p} scale={0.7}>
	{[-2.1, 2.1].map((x) => <B key={x} p={[x, 1.7, 0]} s={[0.18, 3.4, 0.18]} c="#6a4426" />)}
	<R p={[0, 4.0, 0]} s={[5.0, 3.2, 0.2]} c="#8a5a34" a={0.05} /><B p={[0, 4.0, 0.12]} s={[4.7, 2.9, 0.04]} c="#fbf9f1" ombre={false} />
	<B p={[-0.8, 5.0, 0.16]} s={[2.4, 0.24, 0.03]} c="#e8343a" ombre={false} /><B p={[-0.5, 4.4, 0.16]} s={[3.0, 0.24, 0.03]} c="#2f6fb8" ombre={false} /><B p={[-0.9, 3.8, 0.16]} s={[2.2, 0.24, 0.03]} c="#2f6fb8" ombre={false} /></group>);

const ForkInsert: React.FC<{dt: number}> = ({dt}) => {
	const u = Math.max(0, dt - 1.0), chute = Math.min(1, u * 3), y = chute * chute * 330, rot = chute * 70, tr = dt < 1.0 ? Math.sin(dt * 44) * 7 : 0;
	return (<svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}}>
		<defs><linearGradient id="argent" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8a93a3" /><stop offset="0.35" stopColor="#f4f7fb" /><stop offset="0.6" stopColor="#aab3c2" /><stop offset="1" stopColor="#6d7585" /></linearGradient></defs>
		<rect x={700} y={900} width={1220} height={180} fill="#8a5a34" stroke={ENCRE} strokeWidth={10} />
		<g transform={`translate(${1400 + tr} ${760 + y}) rotate(${rot})`} stroke={ENCRE} strokeWidth={9} strokeLinejoin="round">
			<rect x={-26} y={-560} width={52} height={560} rx={22} fill="url(#argent)" />
			<path d="M -110 -560 H 110 V -690 H 78 V -600 H 36 V -700 H 12 V -600 H -12 V -700 H -36 V -600 H -78 V -690 H -110 Z" fill="url(#argent)" />
			<path d="M -80 -640 L -80 -560" stroke="#ffffff" strokeWidth={8} fill="none" />
			{u === 0 && <g><rect x={-86} y={-130} width={172} height={170} rx={70} fill={PEAU} /><rect x={-86} y={-40} width={172} height={30} fill="#d9a878" stroke="none" opacity={0.5} />{[-60, -20, 20, 60].map((x) => <line key={x} x1={x} y1={-100} x2={x} y2={-30} strokeWidth={5} />)}</g>}
		</g>
		{u > 0.3 && <Etiquette x={1000} y={300} t="CLING !" fond="#ffffff" c={ENCRE} dt={u - 0.3} l={600} />}</svg>);
};
// ---------------------------------------------------------------- inserts
const Helico = (dt: number) => (<g stroke={ENCRE} strokeWidth={9} strokeLinejoin="round" transform={`translate(${620 + Math.min(1, dt * 0.6) * 220} 400)`}>
	<ellipse cx={0} cy={0} rx={150} ry={86} fill="#e8343a" /><rect x={-40} y={-60} width={110} height={70} rx={20} fill="#9ad6f7" /><rect x={130} y={-22} width={260} height={30} fill="#e8343a" /><rect x={360} y={-80} width={28} height={90} fill="#e8343a" />
	<line x1={-30} y1={-130} x2={-30} y2={-86} /><g transform={`translate(-30 -130) scale(${Math.cos(dt * 40)} 1)`}><line x1={-260} y1={0} x2={260} y2={0} strokeWidth={14} /></g><line x1={-110} y1={120} x2={110} y2={120} strokeWidth={12} /></g>);
const SecoursCarte = (dt: number) => (<g>{Helico(dt)}<g transform={`translate(1560 300) scale(${pop(Math.max(0, dt - 0.2))})`}><circle r={110} fill="#ffffff" stroke={ENCRE} strokeWidth={9} /><rect x={-24} y={-70} width={48} height={140} fill="#e8343a" /><rect x={-70} y={-24} width={140} height={48} fill="#e8343a" /></g>
	<g transform={`translate(1000 880) scale(${pop(Math.max(0, dt - 0.35))})`}><Texte x={0} y={0} t="DEMAIN SOIR" s={190} c="#ffcc00" /></g><g transform={`translate(1000 700) scale(${pop(dt)})`}><Texte x={0} y={0} t="SECOURS :" s={150} /></g></g>);
const Marmite = (dt: number) => (<g stroke={ENCRE} strokeWidth={10} strokeLinejoin="round"><ellipse cx={960} cy={760} rx={330} ry={60} fill="#3a2a1e" stroke="none" opacity={0.4} /><path d="M 650 460 H 1270 L 1230 740 Q 960 800 690 740 Z" fill="#6b7280" /><ellipse cx={960} cy={460} rx={310} ry={64} fill="#2f8a3a" />
	{[[860, 450, 40], [1000, 470, 50], [1100, 440, 34], [910, 480, 30]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#58b84a" strokeWidth={6} />)}<path d="M 620 500 H 570 M 1300 500 H 1350" fill="none" strokeWidth={26} />
	{[0, 1, 2].map((i) => {const a = (dt * 0.7 + i / 3) % 1; return <ellipse key={i} cx={900 + i * 60 + Math.sin(dt * 3 + i) * 20} cy={380 - a * 240} rx={50} ry={30} fill="#ffffff" stroke="none" opacity={0.7 * (1 - a)} />;})}
	<g transform={`translate(960 930) scale(${pop(Math.max(0, dt - 0.3))})`}><Texte x={0} y={0} t="1 REPAS" s={200} c="#ffcc00" /></g></g>);
const Assiette = (dt: number) => (<g stroke={ENCRE} strokeWidth={10}><ellipse cx={960} cy={560} rx={420} ry={330} fill="#ffffff" /><ellipse cx={960} cy={560} rx={300} ry={230} fill="#ececec" />
	<path d="M 700 560 q 40 -150 260 -170 q 230 20 270 170 q -20 100 -270 110 q -250 -10 -260 -110 Z" fill="#58b84a" />{[[860, 520], [1020, 500], [940, 600], [1100, 580]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={30 + (i % 2) * 14} fill="#3f9f3a" strokeWidth={6} />)}
	<g transform="translate(1480 540) rotate(20)"><rect x={-18} y={-300} width={36} height={420} rx={14} fill="#d9dde6" />{[-24, -8, 8, 24].map((x) => <rect key={x} x={x - 4} y={-400} width={8} height={120} fill="#d9dde6" strokeWidth={5} />)}</g>
	<g transform={`translate(960 930) scale(${pop(Math.max(0, dt - 0.2))})`}><Texte x={0} y={0} t="ÉPINARDS" s={190} c="#58b84a" /></g></g>);
const Schema = (dt: number) => {const s = 1 + 0.04 * Math.sin(dt * 8);
	return (<g stroke={ENCRE} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round"><line x1={150} y1={880} x2={1770} y2={880} strokeWidth={14} />
		<g transform={`translate(900 ${870 - 8 * Math.sin(dt * 8)})`}><path d="M -120 -40 l -30 40 M 60 -80 l 120 80" fill="none" stroke="#31406e" strokeWidth={46} /><rect x={-170} y={-420} width={290} height={380} rx={70} fill="#ff8a1f" transform="rotate(-32 0 -200)" />
			<circle cx={-190} cy={-460} r={105} fill={PEAU} /><circle cx={-215} cy={-470} r={14} fill={ENCRE} stroke="none" /><circle cx={-165} cy={-470} r={14} fill={ENCRE} stroke="none" /><path d="M -225 -420 q 25 -26 60 0" fill="none" strokeWidth={8} /></g>
		<g transform={`translate(1040 ${470 + 6 * Math.sin(dt * 8)}) scale(${s})`}><rect x={-300} y={-170} width={560} height={300} rx={30} fill="#7d8696" /><Texte x={-20} y={50} t="×100" s={210} c="#ffcc00" /></g></g>);};
const Fleche = (dt: number) => (<g stroke={ENCRE} strokeWidth={10} strokeLinejoin="round"><path d={`M 260 520 H ${260 + 1000 * ease(dt * 2)} V 400 L ${260 + 1000 * ease(dt * 2) + 260} 560 L ${260 + 1000 * ease(dt * 2)} 720 V 600 H 260 Z`} fill="#e8343a" />
	<g transform={`translate(960 900) scale(${pop(Math.max(0, dt - 0.25))})`}><Texte x={0} y={0} t="TROUVE DU POIDS" s={190} c="#ffcc00" /></g>
	<g transform={`translate(1560 260) rotate(${-10 + Math.sin(dt * 5) * 5})`}><rect x={-140} y={-24} width={280} height={48} fill="#7d8696" /><rect x={-190} y={-84} width={70} height={168} rx={14} fill="#3a3d48" /><rect x={120} y={-84} width={70} height={168} rx={14} fill="#3a3d48" /></g></g>);
const Crevette = (dt: number) => (<g><g transform={`translate(960 430) scale(1.5) rotate(-8)`} stroke={ENCRE} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round">
	<path d="M -170 20 q 30 -150 190 -120 q 130 30 120 140 q -10 70 -90 60 q 60 -40 20 -90 q -60 -50 -150 10 q -50 40 -20 90 l -50 30 z" fill="#ff9a6b" /><circle cx={70} cy={-50} r={13} fill={ENCRE} stroke="none" /></g>
	<g stroke="#e8343a" strokeWidth={46} strokeLinecap="round" opacity={ease(dt * 4)}><line x1={620} y1={120} x2={620 + 680 * ease(dt * 4)} y2={120 + 620 * ease(dt * 4)} /><line x1={1300} y1={120} x2={1300 - 680 * ease(dt * 4 - 0.5)} y2={120 + 620 * ease(dt * 4 - 0.5)} /></g>
	<Texte x={960} y={930} t="« LA CREVETTE »" s={170} /></g>);

// ---------------------------------------------------------------- scènes réutilisées
/** La classe collée aux fenêtres du chalet. */
const fenetres = (dt: number): Acteur[] => [6.4, 7.8, 9.2, 10.6, 12.0].map((z, i) => fig(i + 3, {pos: [CH - 24.6 + (i % 2) * 0.5, 3.2, z], tour: 0.95, gauche: true, yeux: "surpris", bouche: "o", pose: {...POUSSE, tete: -6 + Math.sin(dt * 9 + i) * 2}}));
const CAM_ENZO_ASSIS = (x: number, z: number, c = 0): Cam => ({pos: [x + c * 1.4, 1.9, z + 4.4], vise: [x + 0.1, 2.0, z], fov: 30, flou: 7});
const PZ = 8;

export const CHAPITRE9: PlanFilm[] = [
	// 120 — « C'est exactement le moment que choisit la montagne pour s'en mêler. »
	{l: 120, cam: {pos: [SKI_X, 1.8, 28], vise: [SKI_X + 4, 14, -20], fov: 50, avance: 0.03}, decor: ski, objets: (dt) => <NuageSombre p={[SKI_X + 10, 95, -260]} k={0.6 + dt * 0.25} />,
		acteurs: (dt) => [0, 1, 2, 3].map((i) => mont(i + 2, {pos: [SKI_X - 9 + i * 4.2, 0, 19 + (i % 2)], tour: 0.3, gauche: i > 1, yeux: "ouvert", bouche: "sourire", pose: {tete: -6, buste: Math.sin(dt * 2 + i) * 1.5}}))},
	{l: 120, mot: "montagne", cam: {pos: [SKI_X, 2, 36], vise: [SKI_X + 8, 70, -260], fov: 52, avance: 0.05}, decor: ski, objets: (dt) => <NuageSombre p={[SKI_X + 10, 95, -260]} k={0.9 + dt * 0.4} />,
		insert: (dt) => <Voile c="#1a1030" o={Math.min(0.35, dt * 0.3)} />},
	// 121 — « Un grondement. Toute la classe se colle aux fenêtres. »
	{l: 121, cam: {pos: [CH + 4, 2.8, 20], vise: [CH, 3.0, 6], fov: 44, avance: 0}, decor: (t) => chalet(t, 0.3),
		acteurs: (dt) => [0, 1, 2, 3, 4].map((i) => fig(i + 3, {pos: [CH - 6 + i * 3.1, 0, 10 + (i % 2) * 1.6], tour: 0.2 + 0.15 * i, yeux: "surpris", bouche: "o", ...J([{t: 0, pose: {}}, {t: 0.1 + i * 0.05, pose: SURSAUT}], dt)})), },
	{l: 121, mot: "Toute", cam: {pos: [CH - 12, 5.2, 9.5], vise: [CH - 24, 5.6, 9], fov: 36, avance: 0}, decor: (t) => chalet(t, 0.2), objets: () => <Banquette />, acteurs: fenetres},
	// 122 — « Une coulée de neige vient de recouvrir la route. La seule route. Avec le car dessous. »
	{l: 122, cam: {pos: [ROUTE_X - 42, 2.6, 20], vise: [ROUTE_X - 20, 3.5, 6], fov: 44, avance: 0.03}, decor: (t) => <RouteCoulee coulee={ease(t / 1.2)} />},
	{l: 122, mot: "seule", cam: {pos: [ROUTE_X - 22, 2.4, 15], vise: [ROUTE_X - 36, 2.6, 6], fov: 40}, decor: route(1),
		acteurs: (dt) => [mont(3, {pos: [ROUTE_X - 27, 0, 9.5], tour: 0.7, gauche: true, yeux: "surpris", bouche: "o", pose: {...HAUSSE, tete: Math.sin(dt * 3) * 2}})]},
	{l: 122, mot: "car", cam: {pos: [ROUTE_X + 10, 5.0, 24], vise: [ROUTE_X + 4, 4.8, 6], fov: 40, avance: 0.02}, decor: route(0.62),
		objets: (dt) => (<><B p={[ROUTE_X + 8, 7.05, 6]} s={[17, 0.8, 3.6]} c="#ffcf2e" /><B p={[ROUTE_X + 8, 6.7, 7.9]} s={[17, 0.3, 0.2]} c="#e0a41a" ombre={false} />
			<B p={[ROUTE_X + 8, 8.8, 6]} s={[0.14, 3.2, 0.14]} c="#3a3d48" /><group position={[ROUTE_X + 8, 10.3, 6]} rotation={[0, Math.sin(dt * 3) * 0.7, 0]}><B p={[0, 0, 0]} s={[2.0, 0.34, 0.1]} c="#e8343a" /><B p={[1.1, 0, 0]} s={[0.5, 0.7, 0.1]} c="#e8343a" /></group>
			<B p={[ROUTE_X + 18.8, 5.3, 8.9]} s={[0.12, 0.12, 1.0]} c="#22232b" /><B p={[ROUTE_X + 18.9, 5.3, 9.5]} s={[0.16, 1.1, 0.75]} c="#22232b" /></>),
		acteurs: (dt) => passagersBus([ROUTE_X + 8, 0.8, 6], [0, 0, -1.9], 1, (i) => eleve(i + 3), (i) => ({yeux: i % 2 ? "triste" : "surpris", bouche: i % 2 ? "triste" : "o", rot: Math.sin(dt * 8 + i) * 4}))},
	// 123 — « Le moniteur fait ses comptes. Les secours arrivent demain soir. Il reste à manger pour un repas. C'est des épinards. »
	{l: 123, cam: moyen(SKI_X, 1, 0.2), decor: ski, acteurs: (dt) => [moniteur({pos: [SKI_X, 0, 1], tour: 0.3, parle: true, ...J([{t: 0, pose: {brasDevant: [-30, 60]}, yeux: "blase", bouche: "ligne"}, {t: 0.5, pose: {brasDevant: [-150, -172], mainDevant: "index"}, yeux: "ouvert"}, {t: 1.1, pose: {brasDevant: [-150, -172], mainDevant: "ouverte"}}], dt)}),
		...[0, 1, 2].map((i) => mont(i + 3, {pos: [SKI_X - 5 + i * 5, 0, -2 - (i % 2)], tour: 0.2, yeux: "ouvert", bouche: "ligne"}))]},
	pleinPlan(123, "#0f2a4a", SecoursCarte, "secours"),
	pleinPlan(123, "#5a3a26", Marmite, "manger"),
	pleinPlan(123, "#f6f3ea", Assiette, "épinards"),
	// 124 — « Panique générale. »
	{l: 124, cam: {pos: [CH + 1, 2.4, 17], vise: [CH, 3.0, 8], fov: 44, avance: 0}, decor: () => chalet(),
		acteurs: (dt) => [0, 1, 2, 3, 4].map((i) => fig(i + 2, {pos: [CH - 5 + i * 2.5 + Math.sin(dt * 5 + i * 2) * 1.5, 0, 8.5 + (i % 3) * 1.3], tour: 0.8, gauche: Math.cos(dt * 5 + i * 2) < 0, marche: 12, yeux: "surpris", bouche: "o", pose: PANIQUE}))},
	// 125 — « Tout le monde se tourne vers toi. Toi, tu n'arrives même plus à soulever ta fourchette. »
	{l: 125, cam: {pos: [CH + 2, 2.2, 18], vise: [CH + 2, 2.8, 10], fov: 44, avance: 0}, decor: () => chalet(),
		acteurs: (dt) => [...[0, 1, 2, 3].map((i) => fig(i + 3, {pos: [CH - 3 + i * 2.6, 0, 9.4 + (i % 2) * 1.5], tour: 0.85 * elan((dt - i * 0.08) / 0.7), yeux: "surpris", bouche: "ligne", pose: i % 2 ? CROISES : HANCHES})),
			toi({pos: [CH + 7.4, 0, 10.4], gauche: true, tour: 0.4, yeux: "surpris", bouche: "o"})]},
	{l: 125, mot: "fourchette", cam: gros(TX, TZ, 0.9, 0.95), decor: () => chalet(), acteurs: (dt) => [toi({pos: [TX + Math.sin(dt * 34) * 0.03, 0, TZ], tour: 0.3, yeux: dt < 1.0 ? "colere" : "blase", bouche: dt < 1.0 ? "dents" : "ligne", pose: {tete: 4}})],
		insert: (dt) => <ForkInsert dt={dt} />},
	// 126 — « Tu rappelles Lina. Elle soupire, comme si c'était évident. »
	{l: 126, cam: moyen(TX, TZ, 0.2), decor: () => chalet(), acteurs: (dt) => [toi({pos: [TX, 0, TZ], tour: 0.4, parle: true, ...J([{t: 0, pose: {}, yeux: "blase", bouche: "parle"}, {t: 0.4, pose: POING_LEVE, yeux: "ouvert", bouche: "parle"}], dt)})]},
	{l: 126, mot: "Elle", cam: gros(SX + 0.5, 3, -0.2, 0.85), decor: salon, acteurs: (dt) => [lina({pos: [SX + 0.5, 0, 3], tour: 0.2, ...J([{t: 0, pose: {}, yeux: "blase", bouche: "ligne"}, {t: 0.4, pose: {tete: -4}, bouche: "o"}, {t: 1.0, pose: {tete: 6}, bouche: "ligne"}], dt)})]},
	// 127 — « La gravité, c'est juste du poids. Ta chambre te pose cent fois ton poids sur le dos. Alors trouve du poids. »
	{l: 127, cam: camLina, decor: salon, objets: () => <TableauB p={BOARD} />, acteurs: (dt) => [lina({pos: [SX + 0.5, 0, 3], tour: 0.4, parle: true, ...J([{t: 0, pose: {}, yeux: "blase", bouche: "parle"}, {t: 0.4, pose: {brasDevant: [60, 100], mainDevant: "index"}}], dt)})]},
	pleinPlan(127, "#fbf9f1", Schema, "Ta"),
	pleinPlan(127, "#fbf9f1", Fleche, "Alors"),
	// 128 — « Tu regardes autour de toi. Vingt-sept élèves. Une prof. Un moniteur. Quarante valises. Un piano, dans le salon du chalet. »
	{l: 128, cam: gros(TX, TZ, 0.2, 0.95), decor: () => chalet(), acteurs: (dt) => [toi({pos: [TX, 0, TZ], ...J([{t: 0, pose: {}, yeux: "ouvert", bouche: "ligne", tour: 0.1, regard: [-10, 0]}, {t: 0.6, d: 0.3, pose: {}, tour: 0.8, regard: [10, 0]}], dt)})]},
	{l: 128, mot: "Vingt", cam: {pos: [CH - 10, 2.6, 17], vise: [CH - 10, 3.0, 4], fov: 42, avance: 0.03}, decor: () => chalet(),
		acteurs: (dt) => Array.from({length: 11}, (_, i) => fig(i + 2, {pos: [CH - 16.5 + (i % 6) * 2.3 + (Math.floor(i / 6)) * 1.1, 0, 8 + Math.floor(i / 6) * 1.8], tour: 0.2 + (i % 3) * 0.1, yeux: i % 3 ? "ouvert" : "content", bouche: "sourire", pose: {tete: Math.sin(dt * 2 + i) * 3, ...(i % 4 === 0 ? CROISES : {})}})),
		insert: (dt) => <Etiquette x={1480} y={190} t="27" fond="#ffcc00" c={ENCRE} dt={dt} l={300} />},
	{l: 128, mot: "prof", cam: moyen(CH - 2, 8, 0.2), decor: () => chalet(), acteurs: (dt) => [prof({pos: [CH - 2, 0, 8], tour: 0.3, ...J([{t: 0, pose: {}, yeux: "ouvert", bouche: "ligne"}, {t: 0.4, pose: {...MONTRE, brasDevant: [-20, 80]}, bouche: "sourire"}], dt)})]},
	{l: 128, mot: "moniteur", cam: {pos: [CH + 14, 1.8, 8], vise: [CH + 20, 2.6, 0], fov: 40}, decor: () => chalet(), acteurs: (dt) => [moniteur({pos: [CH + 19, 0, 1], tour: 0.5, gauche: true, ...J([{t: 0, pose: {}, yeux: "ouvert", bouche: "ligne"}, {t: 0.4, pose: {brasDevant: [-150, -172], mainDevant: "poing"}}], dt)})]},
	{l: 128, mot: "valises", cam: {pos: [CH + 20, 3.2, -4], vise: [CH + 20, 3.8, -16], fov: 40, avance: 0.04}, decor: () => chalet(), insert: (dt) => <Etiquette x={1480} y={190} t="40" fond="#ffcc00" c={ENCRE} dt={dt} l={300} />},
	{l: 128, mot: "piano", cam: {pos: [CH + 9, 2.4, -5], vise: [CH + 9, 1.8, -17], fov: 40, avance: 0.04}, decor: () => chalet(),
		acteurs: (dt) => [fig(7, {pos: [CH + 6.4, 0, -13.8], tour: 0.5, gauche: false, yeux: "content", bouche: "sourire", pose: {brasDevant: [40 + Math.sin(dt * 12) * 10, 90], mainDevant: "ouverte"}})],
		insert: (dt) => <svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}}>{[0, 1, 2].map((i) => <text key={i} x={1000 + i * 150} y={300 - ((dt * 160 + i * 70) % 220)} fontSize={110} fill="#ffcc00" stroke={ENCRE} strokeWidth={6} {...police}>♪</text>)}</svg>},
	// 129 — « Et Enzo. Quatre-vingt-deux kilos de muscles et de mauvaise foi. »
	{l: 129, cam: gros(TX, TZ, 0.2, 1.1), decor: () => chalet(), acteurs: (dt) => [enzo({pos: [TX, 0, TZ], tour: 0.2, pose: {...CROISES, tete: Math.sin(dt * 2) * 2}, yeux: "colere", bouche: "malin"})]},
	{l: 129, mot: "Quatre", cam: moyen(TX, TZ, 0.1), decor: () => chalet(), acteurs: (dt) => [enzo({pos: [TX, 0, TZ], tour: 0.2, ...J([{t: 0, pose: CROISES, yeux: "colere", bouche: "malin"}, {t: 0.3, pose: {brasDevant: [-110, -150], brasFond: [110, 150], mainDevant: "poing", mainFond: "poing"}, bouche: "dents"}], dt)})],
		insert: (dt) => <Etiquette x={1480} y={220} t="82 KG" fond="#e8343a" dt={dt} l={520} />},
	// 130 — « Tu t'allonges par terre, au milieu du salon. Et tu prononces la phrase la plus bizarre de ta vie. »
	{l: 130, cam: {pos: [PC, 2.2, 19], vise: [PC, 2.0, 8], fov: 44, avance: 0}, decor: () => chalet(),
		acteurs: (dt) => [dt < 0.5 ? toi({pos: [PC - 1, 0, 8], tour: 0.4, yeux: "blase", bouche: "ligne", pose: {...HANCHES, buste: -4 * ease(dt * 3)}}) : toiCouche(PC, 8), ...[0, 1, 2].map((i) => fig(i + 4, {pos: [[PC - 6, PC + 4, PC + 7][i], 0, 10.5 + (i % 2) * 1.2], tour: 0.3, yeux: "surpris", bouche: "o"}))]},
	{l: 130, mot: "phrase", cam: {pos: [PC - 1, 1.8, 12.4], vise: [PC - 0.9, 3.2, 8], fov: 34, flou: 6, avance: 0}, decor: () => chalet(), acteurs: () => [toi({pos: [PC - 1, 0, 8], tour: 0.1, parle: true, yeux: "blase", bouche: "parle", pose: {tete: 4}})]},
	// 131 — « Montez tous sur moi. »
	pleinPlan(131, "#e8343a", (dt) => (<g><g transform={`translate(960 400) scale(${pop(dt)}) rotate(${Math.sin(dt * 30) * 1.2})`}><Texte x={0} y={0} t="MONTEZ TOUS" s={250} c="#ffffff" /></g><g transform={`translate(960 760) scale(${pop(Math.max(0, dt - 0.25))})`}><Texte x={0} y={0} t="SUR MOI." s={250} c="#ffcc00" /></g></g>)),
	// 132 — « Silence. »
	{l: 132, cam: {pos: [PC, 2.2, 16], vise: [PC, 2.6, 8], fov: 44, avance: 0.02}, decor: () => chalet(), objets: (dt) => <Mouche t={dt} />,
		acteurs: () => [0, 1, 2, 3, 4, 5].map((i) => fig(i + 3, {pos: [PC - 5.5 + i * 2.2, 0, 9 + (i % 2) * 1.0], tour: 0, calme: true, yeux: "surpris", bouche: i % 2 ? "ligne" : "o"}))},
	// 133 — « Enzo est le premier. Il s'assoit sur ton ventre avec un sourire immense. J'attends ça depuis le CP. »
	{l: 133, cam: {pos: [PC - 1.5, 1.8, 16.2], vise: [PC - 1.5, 2.3, 8], fov: 40, avance: 0}, decor: () => chalet(),
		acteurs: (dt) => [enzo({pos: [PC - 5.5 + Math.min(dt, 1.6) * 2.0, 0, 8.6], tour: 0.85, marche: dt < 1.6 ? 8.5 : undefined, yeux: "content", bouche: "malin"}), toiCouche(PC, 8)]},
	{l: 133, mot: "s'assoit", cam: {pos: [PC, 1.9, 14.6], vise: [PC, 1.7, 8], fov: 38, avance: 0}, decor: () => chalet(), acteurs: (dt) => pyramideActeurs({etage: 0, dt, cx: PC, cz: PZ, arrivee: dt / 0.5})},
	{l: 133, mot: "sourire", cam: CAM_ENZO_ASSIS(PC, PZ, 0.2), decor: () => chalet(), acteurs: (dt) => [enzo({pos: [PC, 1.05 - 1.68, PZ], tour: 0.2, pose: {...ASSIS, brasDevant: [-30, 70]}, yeux: "content", bouche: "dents"})]},
	{l: 133, mot: "J'attends", cam: CAM_ENZO_ASSIS(PC, PZ, -0.2), decor: () => chalet(), acteurs: () => [enzo({pos: [PC, 1.05 - 1.68, PZ], tour: 0.2, parle: true, pose: {...ASSIS, brasDevant: [-30, 70]}, yeux: "ouvert", bouche: "dents"})]},
	// 134 — « Puis la prof. Puis les valises. Puis le piano. Puis toute la classe, en pyramide, jusqu'au plafond. »
	...([[1, undefined], [2, "valises"], [3, "piano"], [4, "toute"]] as [number, string | undefined][]).map(([etage, mot]): PlanFilm => ({l: 134, mot, cam: CAM_PYR(PC, 0, etage), decor: () => chalet(),
		acteurs: (dt) => pyramideActeurs({etage, dt, cx: PC, cz: PZ, arrivee: dt / 0.6}), objets: (dt) => pyramideObjets({etage, dt, cx: PC, cz: PZ, arrivee: dt / 0.6})})),
	// 135 — « Tu passes la nuit comme ça. Écrasé. Heureux. Pour la première fois depuis quatre jours, tu te sens chez toi. »
	{l: 135, cam: CAM_PYR(PC), decor: () => chalet(), acteurs: (dt) => pyramideActeurs({etage: 4, dt, cx: PC, cz: PZ, dort: true}), objets: (dt) => pyramideObjets({etage: 4, dt, cx: PC, cz: PZ}),
		insert: (dt) => (<><Voile c="#0a1240" o={0.5} />
			<svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}}>{[0, 1, 2, 3, 4, 5].map((i) => <text key={i} x={500 + i * 220 + Math.sin(dt * 2 + i) * 20} y={600 - ((dt * 70 + i * 90) % 300)} fontSize={70 + (i % 3) * 22} fill="#ffffff" stroke={ENCRE} strokeWidth={5} {...police} opacity={0.9}>z</text>)}</svg></>)},
	{l: 135, mot: "Écrasé", cam: {pos: [PC - 1.2, 1.5, 12], vise: [PC - 1.2, 1.0, 8], fov: 30, flou: 4, avance: 0}, decor: () => chalet(), acteurs: () => [toiCouche(PC, PZ, {yeux: "content", bouche: "sourire"})], insert: () => <Voile c="#0a1240" o={0.45} />},
	pleinPlan(135, "#0a1240", (dt) => {const n = 0.04 + 0.96 * ease(dt * 0.75); return (<g><Batterie x={960} y={440} niveau={n} s={1.6} fond="#e8e6f6" /><g transform="translate(960 900)"><Texte x={0} y={0} t={`${Math.round(n * 100)} %`} s={240} c="#2fd05a" /></g></g>);}, "première"),
	// 136 — « À six heures du matin, tu ouvres un œil. »
	pleinPlan(136, "#1e6fe0", (dt) => (<g><g transform={`translate(960 480) scale(${0.9 + 0.1 * pop(dt)})`}><rect x={-470} y={-230} width={940} height={460} rx={80} fill="#12162a" stroke={ENCRE} strokeWidth={18} /><text y={96} textAnchor="middle" fontSize={330} fill="#4dff88" {...police}>6:00</text></g>
		<g transform={`translate(960 880) scale(${pop(Math.max(0, dt - 0.5))})`}><Texte x={0} y={0} t="DU MATIN" s={120} c="#ffcc00" /></g></g>)),
	{l: 136, mot: "ouvres", cam: gros(PC, PZ, 0.2, 0.9), decor: () => chalet(), acteurs: (dt) => [toi({pos: [PC, 0, PZ], tour: 0.2, ...J([{t: 0, pose: {}, yeux: "content", bouche: "ligne"}, {t: 0.5, d: 0.2, pose: {tete: 3}, yeux: "surpris", bouche: "o"}], dt)})],
		insert: (dt) => <Voile c="#0a1240" o={Math.max(0.05, 0.4 - dt * 0.3)} />},
	// 137 — « Tu te relèves. Avec la pyramide sur le dos. Sans réveiller personne. »
	{l: 137, cam: CAM_PYR(PC, 2.2), decor: () => chalet(), acteurs: (dt) => pyramideActeurs({etage: 4, dt, h: 2.2 * elan((dt - 0.3) / 0.8), dort: true, debout: dt >= 0.3, cx: PC, cz: PZ}), objets: (dt) => pyramideObjets({etage: 4, dt, h: 2.2 * elan((dt - 0.3) / 0.8), cx: PC, cz: PZ})},
	{l: 137, mot: "Sans", cam: {pos: [PC - 5.6, 9.9, 12.7], vise: [PC - 5.5, 10.0, 8.3], fov: 30, flou: 6}, decor: () => chalet(), acteurs: (dt) => [mont(3, {pos: [PC - 5.6, 5.4 + 2.2, 8.3], tour: 0.2, calme: true, yeux: "content", bouche: "o", pose: {tete: Math.sin(dt * 2) * 3}})],
		insert: (dt) => <Etiquette x={1400} y={230} t="ZZZ…" fond="#ffffff" c={ENCRE} dt={dt} l={420} />},
	// 138 — « Tu sors. Tu poses tes mains sur la coulée de neige. »
	{l: 138, cam: {pos: [ROUTE_X - 23, 1.8, 26], vise: [ROUTE_X - 23, 6.2, 9], fov: 48, avance: 0.02}, decor: route(1), acteurs: (dt) => pyramideActeurs({etage: 4, dt, h: 2.2, dort: true, debout: true, cx: ROUTE_X - 23, cz: 9}), objets: (dt) => pyramideObjets({etage: 4, dt, h: 2.2, cx: ROUTE_X - 23, cz: 9}),
		insert: () => <Voile c="#ff9a6a" o={0.14} />},
	{l: 138, mot: "mains", cam: {pos: [ROUTE_X - 9, 2.2, 14], vise: [ROUTE_X - 15, 2.6, 7], fov: 38}, decor: route(1), acteurs: (dt) => [toi({pos: [ROUTE_X - 16.6, 0, 7], tour: 0.95, yeux: "blase", bouche: "ligne", ...J([{t: 0, pose: {}}, {t: 0.3, pose: POUSSE}], dt)})],
		insert: () => <Voile c="#ff9a6a" o={0.14} />},
	// 139 — « Et tu pousses. Du bout des doigts. »
	{l: 139, cam: {pos: [ROUTE_X - 15.6, 2.3, 12], vise: [ROUTE_X - 16.0, 2.4, 7], fov: 30, flou: 4}, decor: route(1), acteurs: (dt) => [toi({pos: [ROUTE_X - 17, 0, 7], tour: 0.95, yeux: "blase", bouche: "malin", ...J([{t: 0, pose: {}}, {t: 0.25, pose: {brasDevant: [84, 92], mainDevant: "index", buste: 4}}], dt)})]},
	// 140 — « La neige remonte la pente. Toute la pente. Elle se remet en place tout en haut de la montagne. Bien rangée. »
	{l: 140, cam: {pos: [ROUTE_X - 14, 2.6, 22], vise: [ROUTE_X + 4, 4.5, 6], fov: 44, avance: 0.03}, decor: (t) => <RouteCoulee coulee={1 - ease(t / 1.4)} />},
	{l: 140, mot: "Toute", cam: {pos: [ROUTE_X + 8, 30, 62], vise: [ROUTE_X + 8, 70, -110], fov: 42, avance: 0}, decor: (t) => <RouteCoulee coulee={0.45 * (1 - ease(t / 1.2))} />, objets: () => <Pile p={[ROUTE_X + 8, 90.4, -152]} />},
	{l: 140, mot: "Elle", cam: {pos: [ROUTE_X + 8, 60, -70], vise: [ROUTE_X + 8, 90, -152], fov: 40, avance: 0.04}, decor: route(0), objets: () => <Pile p={[ROUTE_X + 8, 90.4, -152]} />},
	{l: 140, mot: "rangée", cam: {pos: [ROUTE_X + 8, 88, -118], vise: [ROUTE_X + 8, 93, -152], fov: 34, avance: 0.04}, decor: route(0), objets: () => <Pile p={[ROUTE_X + 8, 90.4, -152]} />},
	// 141 — « Tu sors le car. Tu le secoues un peu pour enlever la neige, comme un tapis. »
	{l: 141, cam: {pos: [XR + 2, 1.4, 16], vise: [XR, 3.6, 7], fov: 42, avance: 0}, decor: route(0), ...busSecoue(0)},
	{l: 141, mot: "secoues", cam: {pos: [XR + 2, 1.4, 16], vise: [XR, 3.6, 7], fov: 42, avance: 0}, decor: route(0), ...busSecoue(1)},
	{l: 141, mot: "tapis", cam: {pos: [XR + 7, 2.0, 18], vise: [XR + 1, 5.5, 6], fov: 36, avance: 0}, decor: route(0), ...busSecoue(2)},
	// 142 — « Quand la classe se réveille, les valises sont dans la soute et le moteur tourne. »
	{l: 142, cam: {pos: [CH - 6, 2.6, 20], vise: [CH - 8, 2.8, 9], fov: 42, avance: 0.02}, decor: () => chalet(), acteurs: (dt) => [0, 1, 2, 3, 4].map((i) => fig(i + 3, {pos: [CH - 12 + i * 3.1, 0, 9.5 + (i % 2) * 1.5], tour: 0.2 + 0.1 * i,
		...J([{t: 0, pose: {tete: 12, buste: 4}, yeux: "content", bouche: "o"}, {t: 0.3 + i * 0.1, d: 0.5, pose: {...LEVE, brasDevant: [-100, -140], brasFond: [100, 140]}}, {t: 1.0 + i * 0.1, pose: {}, yeux: "ouvert", bouche: "sourire"}], dt)}))},
	{l: 142, mot: "valises", cam: {pos: [SKI_X + 21, 1.8, 27], vise: [SKI_X + 23, 3, 9], fov: 44, avance: 0.02}, decor: ski, objets: (dt) => (<>
		<B p={[SKI_X + 26, 1.8, 11.9]} s={[5.6, 2.1, 0.1]} c="#141018" ombre={false} /><group position={[SKI_X + 26, 2.85, 11.9]} rotation={[-1.25, 0, 0]}><B p={[0, 0, 0.0]} s={[5.6, 0.12, 2.0]} c="#f5b81e" /></group>
		<Valise p={[SKI_X + 24.5, 0.6, 12.4]} c={VAL[1]} s={[1.1, 0.8, 0.45]} /><Valise p={[SKI_X + 27, 0.6, 12.4]} c={VAL[0]} s={[1.1, 0.8, 0.45]} /><Vapeur p={[SKI_X + 11.2, 1.2, 9.2]} t={dt} s={0.9} /></>)},
	// 143 — « Enzo te regarde. Il se racle la gorge. C'est moi qui me suis assis le premier. Techniquement, c'est moi qui t'ai rechargé. »
	{l: 143, cam: gros(SKI_X, 14, 0.3, 1.12), decor: ski, acteurs: (dt) => [enzo({pos: [SKI_X, 0, 14], tour: 0.2, ...J([{t: 0, pose: {}, yeux: "ouvert", bouche: "ligne"}, {t: 0.5, d: 0.2, pose: {brasDevant: [-150, -172], mainDevant: "poing", tete: 6}, yeux: "blase"}], dt)})],
		insert: (dt) => (dt > 0.6 ? <Etiquette x={1450} y={250} t="HRM !" fond="#ffffff" c={ENCRE} dt={dt - 0.6} l={420} /> : null)},
	{l: 143, mot: "moi", cam: gros(SKI_X, 14, -0.3, 1.12), decor: ski, acteurs: (dt) => [enzo({pos: [SKI_X, 0, 14], tour: 0.2, parle: true, ...J([{t: 0, pose: {}, yeux: "ouvert", bouche: "dents"}, {t: 0.3, pose: {brasDevant: [-60, 110], mainDevant: "poing"}, bouche: "malin"}], dt)})]},
	{l: 143, mot: "Techniquement", cam: gros(SKI_X, 14, 0.5, 1.12), decor: ski, acteurs: (dt) => [enzo({pos: [SKI_X, 0, 14], tour: 0.3, parle: true, yeux: "ouvert", bouche: "malin", pose: {tete: Math.sin(dt * 3) * 3, saut: 3}})]},
	// 144 — « Techniquement, oui. »
	{l: 144, cam: gros(SKI_X, 14, 0.2, 0.95), decor: ski, acteurs: () => [toi({pos: [SKI_X, 0, 14], tour: 0.3, parle: true, yeux: "blase", bouche: "malin"})]},
	// 145 — « Depuis ce jour-là, il ne t'appelle plus la crevette. Il dit : mon associé. Lina lui prend quand même trente euros par mois. »
	pleinPlan(145, "#ff5c8a", Crevette),
	{l: 145, mot: "dit", cam: {pos: [SKI_X + 0.8, 1.5, 19.5], vise: [SKI_X + 0.8, 2.3, 13.4], fov: 36}, decor: ski, acteurs: (dt) => [enzo({pos: [SKI_X + 1.5, 0, 13.0], tour: 0.5, gauche: true, yeux: "content", bouche: "dents", pose: {brasDevant: [90, 92], mainDevant: "ouverte"}}), toi({pos: [SKI_X, 0, 13.8], tour: 0.3, yeux: "blase", bouche: "malin", pose: {tete: Math.sin(dt * 2) * 2}})],
		insert: (dt) => <Etiquette x={1450} y={220} t="MON ASSOCIÉ" fond="#ffcc00" c={ENCRE} dt={dt} l={880} />},
	{l: 145, mot: "Lina", cam: moyen(SKI_X, 14, 0.1), decor: ski, acteurs: (dt) => [lina({pos: [Math.min(SKI_X - 3.2, SKI_X - 8 + dt * 12), 0, 14.2], tour: 0.6, marche: dt < 1.3 ? 9 : undefined, yeux: "ouvert", bouche: "malin", ...(dt > 1.3 ? {pose: {...MONTRE, brasDevant: [60, 100]}} : {})}),
		enzo({pos: [SKI_X + 2.6, 0, 14.4], tour: 0.4, gauche: true, yeux: "surpris", bouche: "o", pose: {brasDevant: [40, 100]}}), toi({pos: [SKI_X + 0.6, 0, 13.6], tour: 0.4, yeux: "blase", bouche: "ligne"})]},
	{l: 145, mot: "trente", cam: gros(SKI_X, 14, 0.2, 0.85), decor: ski, acteurs: (dt) => [lina({pos: [SKI_X, 0, 14], tour: 0.3, ...J([{t: 0, pose: {}, yeux: "ouvert", bouche: "malin"}, {t: 0.3, pose: {...MONTRE, brasDevant: [60, 100]}}], dt)})],
		insert: (dt) => <Etiquette x={1400} y={250} t="30 € / MOIS" fond="#2fd05a" c={ENCRE} dt={dt} l={760} />},
];

// Le car qu'on sort de la neige puis qu'on secoue comme un tapis (plans 141 : phase 0 = il monte, 1 = il se secoue, 2 = gros plan).
function busSecoue(phase: number): Pick<PlanFilm, "acteurs" | "objets"> {
	const pos = (dt: number) => {
		const k = phase === 0 ? elan(dt / 0.8) : 1, sec = phase === 0 ? 0 : (phase === 1 ? 9 : 15) * Math.sin(dt * 14);
		return {p: [XR, 1.8 * k, 6] as V3, rot: [0, 180, sec] as V3};
	};
	return {
		acteurs: (dt) => [toi({pos: [XR + 0.6, 0, 7.6], gauche: true, tour: 0.8, yeux: "blase", bouche: "malin", pose: {...LEVE, saut: phase ? Math.abs(Math.sin(dt * 14)) * 4 : 0}}),
			...passagersBus(pos(dt).p, pos(dt).rot, -1, (i) => (i === 6 ? CHAUFFEUR2 : eleve(i + 3)), (i) => (i === 6 ? {yeux: "content", bouche: "o", rot: 12} : {yeux: "surpris", bouche: "o"}))],
		objets: (dt) => (<><Bus p={pos(dt).p} rot={pos(dt).rot} passagers={false} />
			{phase > 0 && Array.from({length: 12}, (_, i) => {const f = ((dt * 1.6 + i * 0.37) % 1); return <Neige key={i} p={[XR - 8 + ((i * 1.7) % 16), 8.2 - f * 8, 6 + ((i % 3) - 1) * 1.4]} r={0.3 + (i % 3) * 0.15} />;})}</>),
	};
}
