// CHAPITRE 6 « L'échelle de la crevette » (lignes 83 à 93). Mis en scène le 15/12/2026.
import React from "react";
import {CHAMBRE_FOND, ChambreDuFond, COULOIR, Couloir, SALON, Salon} from "./lieux/Maison";
import {CLASSE_X, DESSOUS_X, SalleDeClasse, SalleDuDessous} from "./lieux/College";
import {Chaise} from "./lieux/Mobilier";
import {B, C, R, S, SacADos} from "./lieux/Outils";
import {Bus, CollegeJV, Quartier, Soleil, COLLEGE_X} from "./Monde";
import {Plein} from "./Ch1";
import {ASSIS, BOUT_DES_DOIGTS, CROISES, HANCHES, LEVE, MENTON, MONTRE, POINTE, SURSAUT, elan, jouer} from "./Anim";
import {Acteur, V3} from "./Scene";
import {PlanFilm, gros, moyen} from "./Chapitre1";
import {BAINS_X, SalleDeBains, Bocal, ENCRE, Etiquette, Grand, Texte, eleve, figurant, lina, maman, pichon, pop, prof, toi, voisin} from "./Aides567";

const CX = CHAMBRE_FOND[0], KX = COULOIR[0], SX = SALON[0], CL = CLASSE_X, DX = DESSOUS_X, X = COLLEGE_X;
const chambre = () => <ChambreDuFond valeur={1} age="ado" />;
const couloir = (ouverte = false) => () => <Couloir ouverte={ouverte} valeur={30} />;
const salon = () => <Salon />;
const rue = () => <><Soleil cible={[20, 0, 0]} /><Quartier /></>;
const clg = () => <><Soleil cible={[X, 0, -10]} /><CollegeJV /></>;
const camCh = (dx = -1): PlanFilm["cam"] => ({pos: [CX + dx, 2.8, 9.5], vise: [CX + dx, 2.7, -3], fov: 40, avance: 0.03});
const niveau = (n: string, fond: string, dt: number) => <Grand t={n} dt={dt} x={250} y={260} s={330} c={fond} />;
/** Un papillon qui bat des ailes. */
const Papillon: React.FC<{p: V3; t: number}> = ({p, t}) => (<group position={p} scale={0.3}>
	{[-1, 1].map((k) => <group key={k} rotation={[0, 0, k * (0.3 + Math.abs(Math.sin(t * 16)) * 0.9)]}><B p={[k * 0.35, 0.1, 0]} s={[0.7, 0.55, 0.04]} c="#ff8a1f" ombre={false} /><B p={[k * 0.3, -0.35, 0]} s={[0.5, 0.4, 0.04]} c="#ffd23a" ombre={false} /></group>)}
	<B p={[0, 0, 0]} s={[0.1, 0.8, 0.1]} c="#141018" ombre={false} /></group>);

export const CHAPITRE6: PlanFilm[] = [
	// 0 — « Mais ta nouvelle vie a un petit inconvénient. »
	{l: 83, cam: camCh(), decor: chambre, acteurs: (dt) => [toi({pos: [CX - 1.4, 0, -1.4], tour: 0.4, ...jouer([{t: 0, pose: {}, yeux: "ouvert", bouche: "sourire"}, {t: 0.5, pose: MENTON, yeux: "blase", bouche: "ligne"}], dt)})]},
	// 1 — « Tu ne peux plus rien faire normalement. » : tu hésites devant une tasse
	{l: 84, cam: {pos: [CX - 1, 2.4, 6.4], vise: [CX - 1.4, 2.4, -1], fov: 36, avance: 0.03}, decor: chambre,
		objets: (dt) => <><R p={[CX + 0.7, 1.1, -0.4]} s={[1.6, 0.14, 1.2]} c="#c99b68" a={0.03} />{[[-0.6, -0.4], [0.6, 0.4], [-0.6, 0.4], [0.6, -0.4]].map(([a, b], i) => <C key={i} p={[CX + 0.7 + a, 0.55, -0.4 + b]} r={0.06} h={1.1} c="#8a5a34" n={6} />)}<group position={[CX + 0.7, 1.17, -0.4]} scale={1.0}><C p={[0, 0.2, 0]} r={0.17} h={0.4} c="#ff5d8f" n={14} /><mesh position={[0.2, 0.2, 0]}><torusGeometry args={[0.1, 0.03, 6, 12]} /><meshStandardMaterial color="#ff5d8f" /></mesh><C p={[0, 0.38, 0]} r={0.15} h={0.03} c="#5a3a22" n={14} /></group></>,
		acteurs: (dt) => [toi({pos: [CX - 1.6, 0, -0.4], tour: 0.5, yeux: "ouvert", bouche: "ligne", ...jouer([{t: 0, pose: {brasDevant: [40, 84], mainDevant: "ouverte"}}, {t: 0.5, pose: {brasDevant: [40, 84], mainDevant: "index"}, yeux: "surpris"}, {t: 1.1, pose: HANCHES, yeux: "triste", bouche: "triste"}], dt)})]},
	// 2 — « … rien. Normalement. » : insert
	{l: 84, mot: "plus", cam: {pos: [0, 0, 0], vise: [0, 0, -1], fov: 40}, decor: () => null, insert: (dt) => (<Plein fond="#ffcc00">
		<g transform={`translate(960 420) scale(${pop(dt)}) rotate(-4)`}><Texte x={0} y={0} t="RIEN." s={300} c="#141018" trait={0} /></g>
		<g transform={`translate(960 780) scale(${pop(Math.max(0, dt - 0.45))}) rotate(3)`}><Texte x={0} y={0} t="NORMALEMENT." s={200} c="#e8343a" trait={14} /></g></Plein>)},
	// 3 — « Tu appuies sur le tube de dentifrice. »
	{l: 85, cam: camCh(), decor: chambre,
		objets: (dt) => <group position={[CX - 0.3, 1.55, -1.0]} rotation={[0, 0, -0.3]}><C p={[0, 0, 0]} r={0.08} h={0.5} c="#ff5c8a" n={10} rot={[0, 0, Math.PI / 2]} /><C p={[0.28, 0, 0]} r={0.045} h={0.1} c="#ffffff" n={8} rot={[0, 0, Math.PI / 2]} /></group>,
		acteurs: (dt) => [toi({pos: [CX - 1.6, 0, -1.0], tour: 0.6, yeux: "blase", bouche: "ligne", ...jouer([{t: 0, pose: {brasDevant: [40, 84], mainDevant: "poing"}}, {t: 0.5, d: 0.2, pose: {brasDevant: [44, 88], mainDevant: "poing", saut: 2}, yeux: "surpris", bouche: "o"}], dt)})]},
	// 4 — « Tout le dentifrice sort d'un coup. » : le jet traverse la pièce
	{l: 85, mot: "Tout", cam: {pos: [CX + 1, 2.6, 9.2], vise: [CX + 1, 2.2, -2], fov: 46, avance: 0.02}, decor: chambre,
		objets: (dt) => {const L = Math.min(13, 4 + dt * 40); return (<><C p={[CX - 1.2 + L / 2, 1.6, -1.0]} r={0.1} h={L} c="#f6fbff" n={10} rot={[0, 0, Math.PI / 2]} /><S p={[CX - 1.2 + L, 1.6, -1.0]} r={0.2 + Math.min(1, dt) * 0.15} c="#f6fbff" /></>);},
		acteurs: (dt) => [toi({pos: [CX - 2.6, 0, -1.0], tour: 0.6, yeux: "surpris", bouche: "o", pose: {brasDevant: [60, 88], mainDevant: "poing", brasFond: [50, 90], mainFond: "poing", saut: Math.abs(Math.sin(dt * 20)) * 3}})]},
	// 5 — « Jusque sur le miroir du voisin. » : chez le voisin, un vrai miroir de salle de bains recouvert de dentifrice
	{l: 85, mot: "Jusque", cam: {pos: [BAINS_X + 1.5, 2.9, 8], vise: [BAINS_X - 0.8, 3.2, -3], fov: 38, avance: 0.02}, decor: () => <SalleDeBains />,
		objets: (dt) => <group position={[BAINS_X + 0.9, 1.7 + Math.sin(dt * 4) * 0.03, 0.9]} rotation={[0, 0, 0.6]}><B p={[0, 0, 0]} s={[0.5, 0.05, 0.05]} c="#2f7fe0" /><B p={[0.3, 0, 0]} s={[0.14, 0.08, 0.08]} c="#ffffff" /></group>,
		acteurs: (dt) => [voisin(1, {pos: [BAINS_X + 2.2, 0, 0.6], tour: 0.4, gauche: true, yeux: "surpris", bouche: "o", ...jouer([{t: 0, pose: {brasDevant: [50, 86], mainDevant: "poing"}}, {t: 0.3, pose: {...SURSAUT, brasDevant: [50, 86], mainDevant: "poing"}}], dt)})]},
	// 6 — « Tu fermes ton cartable. »
	{l: 86, cam: camCh(), decor: chambre, objets: () => <group position={[CX + 1.6, 0, -1.2]} scale={0.8}><SacADos p={[0, 0, 0]} rot={-20} /></group>,
		acteurs: (dt) => [toi({pos: [CX - 1.0, 0, -1.2], tour: 0.5, yeux: "blase", bouche: "ligne", ...jouer([{t: 0, pose: {brasDevant: [50, 90], mainDevant: "index"}}, {t: 0.5, pose: {brasDevant: [64, 100], mainDevant: "index"}}, {t: 0.9, pose: {brasDevant: [40, 84], mainDevant: "index"}, yeux: "ouvert"}], dt)})]},
	// 7 — « La fermeture éclair te reste dans la main. Avec le cartable autour. » : la tirette pincée, le cartable qui pend et se balance
	{l: 86, mot: "fermeture", cam: {pos: [CX + 0.6, 2.4, 7], vise: [CX + 0.6, 1.9, -1], fov: 38, avance: 0.02}, decor: chambre,
		objets: (dt) => <group position={[CX + 0.5, 2.9, -0.8]} rotation={[0, 0, Math.sin(dt * 4.5) * 0.14]}><B p={[0, 0.02, 0]} s={[0.1, 0.18, 0.05]} c="#ffd23a" /><group position={[0, -0.95, 0]} scale={0.8}><SacADos p={[0, 0, 0]} rot={0} /></group></group>,
		acteurs: (dt) => [toi({pos: [CX - 1.2, 0, -1.0], tour: 0.55, ...jouer([{t: 0, pose: {brasDevant: [90, 120], mainDevant: "index"}, yeux: "ouvert", bouche: "ligne"}, {t: 0.5, pose: {brasDevant: [100, 130], mainDevant: "index"}, yeux: "surpris", bouche: "o"}], dt)})]},
	// 8 — « Tu fais un câlin à ta mère. »
	{l: 87, cam: {pos: [SX + 1.5, 3.2, 12.5], vise: [SX + 1.5, 2.6, 2], fov: 38, avance: 0.03}, decor: salon,
		acteurs: (dt) => [toi({pos: [SX + 0.5, 0, 3.4], tour: 0.5, yeux: "content", bouche: "sourire", ...jouer([{t: 0, pose: {brasDevant: [-20, 30]}}, {t: 0.4, pose: {brasDevant: [10, 70], brasFond: [14, 80]}}], dt)}),
			maman({pos: [SX + 2.8, 0, 3.0], tour: 0.5, gauche: true, yeux: "ouvert", bouche: "sourire", ...jouer([{t: 0, pose: {}}, {t: 0.5, pose: {brasDevant: [10, 70], brasFond: [14, 80]}, yeux: "surpris", bouche: "o"}], dt)})]},
	// 9 — « Elle retrouve son souffle au moment du dessert. » : maman toute rouge, aplatie sur sa chaise
	{l: 87, mot: "Elle", cam: {pos: [SX + 2.5, 2.8, 10.5], vise: [SX + 2.5, 2.3, 3], fov: 38, avance: 0.03}, decor: salon,
		objets: (dt) => <><Chaise p={[SX + 1.6, 0, 3.4]} ry={60} c="#e8743a" /><group position={[SX + 4.4, 0, 3.6]}><R p={[0, 1.2, 0]} s={[2.6, 0.2, 2.0]} c="#c99b68" a={0.04} /><C p={[-1.0, 0.65, -0.7]} r={0.1} h={1.3} c="#8a5a34" n={6} /><C p={[1.0, 0.65, 0.7]} r={0.1} h={1.3} c="#8a5a34" n={6} />
			<C p={[0, 1.5, 0]} r={0.55} h={0.3} c="#f7e4c8" n={14} /><S p={[0, 1.8, 0]} r={0.2} c="#d4343a" /></group></>,
		acteurs: (dt) => [maman({pos: [SX + 2.2, 0, 3.4], tour: 0.5, peau: "#ff7a68", yeux: "surpris", bouche: "o", couche: -28, ...jouer([{t: 0, pose: {...ASSIS, buste: 0}}, {t: 0.8, pose: {...ASSIS, brasDevant: [10, 50]}, yeux: "ouvert", bouche: "sourire"}], dt)})]},
	// 10 — « Tu t'assois en cours. »
	{l: 88, cam: {pos: [CL - 0.5, 2.6, 9.5], vise: [CL - 4, 1.4, 2.7], fov: 42, avance: 0.03}, decor: () => <SalleDeClasse />,
		objets: () => <Chaise p={[CL - 6.0, 0, 2.1]} ry={90} c="#3f8fe0" />,
		acteurs: (dt) => [toi({pos: [CL - 5.0, 0, 2.7], tour: 0.5, yeux: "blase", bouche: "ligne", ...jouer([{t: 0, pose: HANCHES}, {t: 0.4, pose: {...ASSIS, saut: 4}}], dt)}), figurant(4, {pos: [CL + 1.0, 0, 3.4], tour: 0.6, gauche: true, yeux: "ouvert", bouche: "ligne"})]},
	// 11 — « Ta chaise s'enfonce dans le sol… » : le trou, ses gravats
	{l: 88, mot: "chaise", cam: {pos: [CL - 0.5, 2.6, 9.5], vise: [CL - 4, 1.4, 2.7], fov: 42, avance: 0.03}, decor: () => <SalleDeClasse trou />,
		acteurs: (dt) => [toi({pos: [CL - 5.0, Math.max(-1.2, -elan(dt / 0.5) * 1.2), 2.7], tour: 0.5, yeux: "surpris", bouche: "o", pose: {...ASSIS, saut: 0}}), figurant(4, {pos: [CL + 3.4, 0, 3.4], tour: 0.6, gauche: true, yeux: "surpris", bouche: "o", ...jouer([{t: 0, pose: {}}, {t: 0.3, pose: SURSAUT}], dt)})]},
	// 12 — « … et tu finis l'heure dans la salle du dessous. » : tu arrives par le plafond, assis
	{l: 88, mot: "dessous", cam: {pos: [DX + 5, 2.2, 10.5], vise: [DX, 3.2, 0.4], fov: 42, avance: 0.03}, decor: () => <SalleDuDessous trou />,
		objets: (dt) => <Chaise p={[DX - 3.6, Math.max(0, 5.2 - dt * dt * 24), 3.0]} ry={90 + dt * 40} c="#3f8fe0" />,
		acteurs: (dt) => [toi({pos: [DX - 3.4, Math.max(0, 6.4 - dt * dt * 24), 3.2], tour: 0.4, yeux: "blase", bouche: "ligne", pose: {...ASSIS, saut: 0}}), prof({pos: [DX + 3.6, 0, 3.4], tour: 0.3, gauche: true, yeux: "surpris", bouche: "o", pose: SURSAUT}),
			figurant(5, {pos: [DX + 8.5, 0, 3.0], tour: 0.5, gauche: true, yeux: "surpris", bouche: "o"})]},
	// 13 — « En espagnol. » : ¡HOLA!
	{l: 88, mot: "espagnol", cam: {pos: [DX + 4.5, 2.8, 12.5], vise: [DX - 0.5, 1.6, 4], fov: 46, avance: 0.03}, decor: () => <SalleDuDessous trou />,
		objets: () => <Chaise p={[DX + 2.6, 0, 7.6]} ry={90} c="#3f8fe0" />,
		acteurs: (dt) => [toi({pos: [DX + 1.4, 0, 8.0], tour: 0.4, yeux: "blase", bouche: "ligne", pose: {...ASSIS, tete: Math.sin(dt * 2) * 2}}), prof({pos: [DX - 3.6, 0, 6.2], tour: 0.4, parle: true, yeux: "surpris", ...jouer([{t: 0, pose: MONTRE}, {t: 0.7, pose: SURSAUT}], dt)}),
			figurant(2, {pos: [DX + 6.4, 0, 7.4], tour: 0.5, gauche: true, yeux: "surpris", bouche: "o"}), figurant(7, {pos: [DX - 8, 0, 8.4], tour: 0.5, yeux: "surpris", bouche: "dents"})],
		insert: (dt) => <Etiquette x={1450} y={180} t="¡HOLA!" fond="#ffcc00" c={ENCRE} dt={dt} l={560} />},
	// 14 — « Toi, tu fais allemand. »
	{l: 88, mot: "Toi", cam: gros(DX + 1.6, 8.0, 0.2, 0.95), decor: () => <SalleDuDessous trou />,
		acteurs: (dt) => [toi({pos: [DX + 1.6, 0, 8.0], tour: 0.2, ...jouer([{t: 0, pose: {}, yeux: "blase", bouche: "ligne"}, {t: 0.5, pose: HAUSSE_P, yeux: "blase", bouche: "malin"}], dt)})]},
	// 15 — « Et tes copains ont arrêté de te taper dans la main. »
	{l: 89, cam: moyen(X + 24, 12, 0, {pos: [X + 24, 1.8, 19.4]}), decor: clg,
		acteurs: (dt) => [toi({pos: [X + 22.2, 0, 12], tour: 0.4, yeux: "blase", bouche: "ligne", pose: {brasDevant: [60, 100], mainDevant: "ouverte", saut: 0}}),
			figurant(3, {pos: [X + 25.6, 0, 12], tour: 0.4, gauche: true, yeux: "content", bouche: "sourire", ...jouer([{t: 0, pose: {brasDevant: [-90, -150], mainDevant: "ouverte"}}, {t: 0.9, pose: {brasDevant: [-150, -172], mainDevant: "ouverte"}}], dt)})]},
	// 16 — « Le dernier a fait trois tours sur lui-même. »
	{l: 89, mot: "dernier", cam: moyen(X + 24, 12, 0, {pos: [X + 24, 1.8, 19.4]}), decor: clg,
		objets: (dt) => <>{[0, 1, 2, 3, 4].map((i) => {const a = dt * 14 + i * 1.26; return <S key={i} p={[X + 25.6 + Math.cos(a) * 1.6, 4.9 + Math.sin(a * 0.5) * 0.4, 12 + Math.sin(a) * 1.0]} r={0.28} c="#ffd23a" e={0.6} />;})}</>,
		acteurs: (dt) => {const a = dt * 18; return [toi({pos: [X + 22.2, 0, 12], tour: 0.4, yeux: "surpris", bouche: "o", pose: {brasDevant: [60, 100], mainDevant: "ouverte"}}),
			figurant(3, {pos: [X + 25.6, 0, 12], tour: Math.abs(Math.sin(a)), gauche: Math.cos(a) > 0, yeux: "surpris", bouche: "o", pose: {brasDevant: [-60, -150], brasFond: [60, 150], saut: 6 + Math.abs(Math.sin(a * 2)) * 4}})];}},
	// 17 — « Alors Lina invente l'échelle de la crevette. »
	{l: 90, cam: {pos: [SX + 1.2, 2.4, 7.4], vise: [SX + 1.2, 3.0, -2], fov: 40, avance: 0.03}, decor: salon,
		objets: () => <group position={[SX + 1.2, 4.2, -2.6]}><B p={[0, 0, 0]} s={[6.4, 4.2, 0.15]} c="#fffef4" />{[-1.2, 0, 1.2].map((y, i) => <B key={i} p={[-1.2 + i * 0.4, y * 0.8, 0.1]} s={[2.4 + i, 0.18, 0.05]} c={["#e8343a", "#ff8a1f", "#58b84a"][i]} ombre={false} />)}</group>,
		acteurs: (dt) => [lina({pos: [SX + 0.2, 0, 2.2], tour: 0.4, yeux: "content", bouche: "parle", parle: true, ...jouer([{t: 0, pose: {brasDevant: [-20, 40]}}, {t: 0.3, pose: {brasDevant: [-150, -172], mainDevant: "index"}}], dt)})],
		insert: (dt) => (<svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}}><g transform={`translate(960 150) scale(${pop(dt)}) rotate(-2)`}><rect x={-850} y={-95} width={1700} height={190} rx={40} fill="#ffcc00" stroke={ENCRE} strokeWidth={12} /><Texte x={0} y={34} t="L'ÉCHELLE DE LA CREVETTE" s={110} c={ENCRE} trait={0} /></g></svg>)},
	// 18 — « Niveau un : tu caresses un papillon. »
	{l: 91, cam: gros(CX - 1, -1, 0.4, 0.95), decor: chambre,
		objets: (dt) => <Papillon p={[CX + 0.4 + Math.sin(dt * 3) * 0.1, 3.0 + Math.sin(dt * 5) * 0.08, -0.4]} t={dt} />,
		acteurs: (dt) => [toi({pos: [CX - 1, 0, -1], tour: 0.5, yeux: "content", bouche: "sourire", ...jouer([{t: 0, pose: {brasDevant: [40, 84], mainDevant: "index"}}, {t: 0.5, pose: {brasDevant: [48, 90], mainDevant: "index"}}], dt)})],
		insert: (dt) => niveau("1", "#58b84a", dt)},
	// 19 — « Niveau deux : tu ouvres une porte. »
	{l: 91, mot: "deux", cam: {pos: [KX, 2.6, 3], vise: [KX, 2.9, -12], fov: 40, avance: 0.03}, decor: (dt) => <Couloir ouverte={dt > 0.5} valeur={30} />,
		acteurs: (dt) => [toi({pos: [KX - 0.2, 0, -6.2], tour: 0.5, yeux: "blase", bouche: "ligne", ...jouer([{t: 0, pose: {brasDevant: [40, 84], mainDevant: "index"}}, {t: 0.4, pose: {brasDevant: [60, 100], mainDevant: "ouverte"}}], dt)})],
		insert: (dt) => niveau("2", "#3f8fe0", dt)},
	// 20 — « Niveau trois : tu ouvres un bocal. »
	{l: 91, mot: "trois", cam: gros(CX - 1, -1, 0.4, 0.95), decor: chambre,
		objets: (dt) => <><Bocal p={[CX + 0.3, 1.3, -0.4]} c="#58b84a" s={0.45} sansCouvercle={dt > 0.55} />{dt > 0.55 && <C p={[CX + 0.3 + (dt - 0.55) * 1.2, 1.9 + (dt - 0.55) * 5 - (dt - 0.55) * (dt - 0.55) * 14, -0.4]} r={0.2} h={0.07} c="#e8343a" n={16} />}</>,
		acteurs: (dt) => [toi({pos: [CX - 1.4, 0, -1], tour: 0.5, yeux: "colere", bouche: "ligne", ...jouer([{t: 0, pose: {brasDevant: [50, 90], mainDevant: "poing"}}, {t: 0.5, pose: {brasDevant: [60, 100], mainDevant: "ouverte"}, yeux: "surpris", bouche: "o"}], dt)})],
		insert: (dt) => niveau("3", "#ffd23a", dt)},
	// 21 — « Niveau dix : tu portes un bus. »
	{l: 91, mot: "dix", cam: {pos: [20, 2.4, 19], vise: [20, 3.2, 11], fov: 44, avance: 0}, decor: rue,
		objets: (dt) => <Bus p={[19.5, 1.9 + Math.abs(Math.sin(dt * 8)) * 0.1, 11]} rot={[0, 0, -1 + Math.sin(dt * 4)]} passagers />,
		acteurs: (dt) => [toi({pos: [20, 0, 12.5], tour: 0.5, yeux: "blase", bouche: "malin", pose: LEVE})],
		insert: (dt) => niveau("10", "#e8343a", dt)},
	// 22 — « Et au-dessus de dix ? »
	{l: 92, cam: gros(CX - 1, -1, 0.3, 0.95), decor: chambre,
		acteurs: (dt) => [toi({pos: [CX - 1, 0, -1], tour: 0.2, parle: true, yeux: "ouvert", ...jouer([{t: 0, pose: {}}, {t: 0.2, pose: {brasDevant: [-128, -176], mainDevant: "index"}}], dt)})]},
	// 23 — « Au-dessus de dix, tu me demandes avant. »
	{l: 93, cam: gros(SX + 1, 2, 0.3, 0.8), decor: salon,
		acteurs: (dt) => [lina({pos: [SX + 1, 0, 2], tour: 0.2, parle: true, yeux: "blase", ...jouer([{t: 0, pose: CROISES}, {t: 0.5, pose: {...POINTE, brasDevant: [56, 90]}}], dt)})]},
];
const HAUSSE_P = {brasDevant: [-48, -118] as [number, number], brasFond: [48, 118] as [number, number], mainDevant: "ouverte" as const, mainFond: "ouverte" as const, saut: 6};
void eleve; void pichon; void R; void BOUT_DES_DOIGTS; void MENTON; void maman; void ({} as Acteur);
