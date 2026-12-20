// CHAPITRE 2 « La molette » (lignes 14 à 36), mis en scène le 15/12/2026 sur le gabarit de Chapitre1.tsx.
// Un plan = une ancre sur la voix ; dans un plan tout se cale sur `dt` (secondes depuis le début du plan).
import React from "react";
import {Acteur, V3, ancre} from "./Scene";
/** Dans le plan « quand tout pèse cent fois plus lourd… », instant du mot « muscles » (le geste et l'étiquette partent là). */
const MUSCLES = ancre(30, "muscles") - ancre(30, "quand");
import {Tete} from "../plat/Heros";
import {PAPA2, PEAU} from "../plat/Troupe2D";
import {Etiquette} from "./Ch1";
import {ASSIS, CROISES, HANCHES, HAUSSE, LEVE, MONTRE, POINTE, POINTE_HAUT, SURSAUT, coucou, elan, grelotte, jouer} from "./Anim";
import {ChambreDuFond, Cave, Couloir, MaisonFamille, Salon} from "./lieux/Maison";
import {Chat, Peluche, SacADos} from "./lieux/Outils";
import {B, Balance, Bille, C, CH, CO, CV, Cadran, Colle, EcranTexte, Enclume, Fond, ENCRE, Plume, PlanFilm, R, SA, SoleilD, Texte, Thermo, agent, bebe, cam, gros, large, lina, maman, moyen, papa, papy, police, pop, toi, Manche} from "./aides234";

const X = 1400;
const mais = (p?: "avendre" | "vendu") => () => <MaisonFamille panneau={p} />;
const chb = (valeur: number, age: "bebe" | "enfant" | "ado" = "bebe", trou = false) => () => <ChambreDuFond valeur={valeur} age={age} trou={trou} />;
const salon = () => <Salon />;
const couloir = (ouverte = false, valeur = 30) => () => <Couloir ouverte={ouverte} valeur={valeur} />;
/** Plan large de la chambre du fond. */
const chLarge = cam(CH(0.5, 3.0, 16), CH(0.5, 2.9, -3), 40, {avance: 0.04});
/** Plan serré sur la molette (z = distance à la paroi). */
const surMolette = (d = 6.4, avance = 0.1) => cam(CH(1.5, 3.7, -7 + d), CH(1.5, 4.05, -7), 34, {avance});
/** Plan serré : la main de Papy sur la molette (dessin 2D collé au bouton, qui suit la rotation). */
const camMain = cam(CH(1.5, 3.9, -0.6), CH(1.5, 4.0, -7), 36, {avance: 0});
const MainPapy: React.FC<{rot: number}> = ({rot}) => (<g transform={`rotate(${rot})`} stroke={ENCRE} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round">
	<g transform="rotate(-32)"><rect x={-1100} y={-110} width={720} height={230} rx={40} fill="#4f8f4a" /><rect x={-420} y={-96} width={80} height={202} fill="#f2e6c8" />
		<rect x={-340} y={-84} width={330} height={178} rx={60} fill="#f6d6bc" /><path d="M -240 -84 q -10 -66 40 -76 l 120 -4 q 56 8 40 72" fill="#f6d6bc" /><path d="M -170 -160 l 0 70 M -100 -168 l 0 78" fill="none" strokeWidth={7} />
		<rect x={-30} y={-90} width={190} height={74} rx={36} fill="#f6d6bc" /><rect x={-30} y={-14} width={170} height={70} rx={34} fill="#f6d6bc" /><rect x={-30} y={58} width={140} height={60} rx={30} fill="#f6d6bc" /></g></g>);
const papyMain = (dt: number, a = 0.15, b = 0.5): Acteur[] => [];
const vMolette19 = (dt: number) => 1 + 7 * elan((dt - 0.35) / 0.8);
const vMolette27 = (dt: number) => {const x = dt * 2.4, n = Math.floor(x), f = Math.min(1, (x - n) * 3); return 2 + Math.min(4, n + f * f * (3 - 2 * f));};
const mainSurMolette = (rot: (dt: number) => number) => (dt: number) => <Colle cam={camMain} p={CH(1.58, 4.0, -6.7)} k={0.56}><MainPapy rot={rot(dt)} /></Colle>;
const camCrayon = cam(CH(-4.4, 1.3, 2.6), CH(-4.4, 1.3, -2.0), 40, {avance: 0});
const nuage = (dt: number) => [0, 1, 2].map((i) => {const a = Math.min(1, Math.max(0, (dt - i * 0.18) / 0.9));
	return <circle key={i} cx={1000 + i * 60 + a * 160} cy={520 - a * 120 + i * 40} r={30 + a * 70} fill="#ffffff" stroke={ENCRE} strokeWidth={6} opacity={a > 0 && a < 1 ? 0.95 : 0} />;});

export const CHAPITRE2: PlanFilm[] = [
	// 0 — « L'année de ta naissance, tes parents ont acheté une maison. » : Papa et Maman devant, Maman un bébé dans les bras
	{l: 14, cam: moyen(X, 3.5, 0.2), decor: mais("avendre"),
		acteurs: (dt) => [papa({pos: [X - 2.4, 0, 3.5], tour: 0.5, ...jouer([{t: 0, pose: HANCHES, yeux: "ouvert", bouche: "sourire"}, {t: 0.6, pose: {...HANCHES, tete: -4}, yeux: "content"}], dt)}),
			maman({pos: [X + 0.9, 0, 3.4], tour: 0.5, gauche: true, yeux: "content", bouche: "sourire", pose: {brasDevant: [40, 84], brasFond: [36, 70], tete: Math.sin(dt * 2) * 3}}),
			bebe({pos: [X + 0.05, 1.95, 3.0], s: 0.5, gauche: false, yeux: "ouvert", bouche: "o", rot: Math.sin(dt * 3) * 4})]},
	// 1 — « Très grande. » : contre-plongée sur la façade
	{l: 14, mot: "Très", cam: cam([X + 1, 0.4, 11.5], [X + 2, 10.5, -14], 50, {avance: 0.07}), decor: mais("avendre"),
		acteurs: (dt) => [papa({pos: [X - 2.2, 0, 4.5], tour: 0.5, ...jouer([{t: 0, pose: HANCHES}, {t: 0.2, pose: {...LEVE, brasFond: [158, 172]}, yeux: "content", bouche: "sourire"}], dt)}),
			maman({pos: [X + 1.4, 0, 4.6], tour: 0.5, gauche: true, yeux: "surpris", bouche: "o", pose: {brasDevant: [-100, -140], tete: -6}})]},
	// 2 — « Et vraiment pas chère. » : le panneau passe à « vendu », étiquette de prix ridicule
	{l: 14, mot: "pas", cam: cam([X - 2.0, 2.4, 9.4], [X - 6.2, 3.2, -2.6], 38, {avance: 0.03}), decor: mais("vendu"),
		acteurs: (dt) => [papa({pos: [X - 8.4, 0, 1.2], tour: 0.4, ...jouer([{t: 0, pose: {}, yeux: "ouvert", bouche: "sourire"}, {t: 0.25, pose: LEVE, yeux: "content", bouche: "dents"}], dt)})],
		insert: (dt) => <Etiquette x={1450} y={210} t="PRIX : 3 € !" fond="#ffcc00" c={ENCRE} dt={dt} l={760} />},
	// 3 — « L'agent immobilier avait juste dit : » : gros plan, sourire trop large
	{l: 15, cam: gros(1200 + 2, 2, 0.3, 1.06), decor: salon,
		acteurs: (dt) => [agent({pos: SA(2, 0, 2), tour: 0.3, ...jouer([{t: 0, pose: {tete: 0}, yeux: "content", bouche: "dents"}, {t: 0.7, d: 0.6, pose: {tete: -5}}], dt)})]},
	// 4 — « … il y a un petit défaut » : il parle, geste de la main
	{l: 15, mot: "il", cam: moyen(1200 + 2, 2, -0.3), decor: salon,
		acteurs: (dt) => [agent({pos: SA(2, 0, 2), tour: 0.4, parle: true, ...jouer([{t: 0, pose: {}, yeux: "content"}, {t: 0.15, pose: MONTRE, yeux: "ouvert"}, {t: 1.2, pose: {...MONTRE, brasDevant: [66, 110]}, yeux: "content"}], dt)})]},
	// 5 — « … dans la chambre du fond. » : le couloir, la porte au bout
	{l: 15, mot: "chambre", cam: cam(CO(0.2, 1.9, 9.6), CO(0, 2.4, -4), 38, {avance: 0.05}), decor: couloir(false, 1),
		acteurs: (dt) => [agent({pos: CO(-2.0, 0, 3.4), tour: 0.45, parle: true, ...jouer([{t: 0, pose: {}, yeux: "content"}, {t: 0.3, d: 0.4, pose: POINTE, yeux: "content"}], dt)}),
			papa({pos: CO(2.0, 0, 3.4), tour: 0.4, gauche: true, yeux: "ouvert", bouche: "ligne", pose: {tete: Math.sin(dt * 3) * 3}})]},
	// 6 — « Le petit défaut, c'est une molette. » : la chambre vide, un bébé de plus, l'agent qui montre
	{l: 16, cam: cam(CH(0.5, 1.8, 9.4), CH(0.5, 2.2, 0.4), 40, {avance: 0.04}), decor: chb(1),
		acteurs: (dt) => [agent({pos: CH(-2.6, 0, 2.2), tour: 0.5, parle: true, ...jouer([{t: 0, pose: {}, yeux: "content"}, {t: 0.5, pose: POINTE_HAUT}], dt)}),
			papa({pos: CH(3.8, 0, 2.4), tour: 0.5, gauche: true, yeux: "ouvert", bouche: "ligne", pose: {tete: Math.sin(dt * 2.5) * 3}})]},
	// 7 — « Sur le mur. » : plan serré sur la molette
	{l: 16, mot: "Sur", cam: surMolette(6.4, 0.16), decor: chb(1)},
	// 8 — « Graduée de un à cent. » : le cadran
	{l: 16, mot: "Graduée", cam: chLarge, decor: () => null, insert: (dt) => (<Fond fond="#1d2a63"><Cadran v={1 + 99 * Math.min(1, dt / 0.95)} />
		<g transform={`translate(960 130) scale(${pop(dt)})`}><Texte x={0} y={0} t="DE 1 À 100" s={120} c="#ffcc00" /></g></Fond>)},
	// 9 — « Personne n'a jamais su à quoi elle servait. » : Papa et Maman haussent les épaules
	{l: 17, cam: moyen(1000.3, 0.5, 0), decor: chb(1),
		acteurs: (dt) => [papa({pos: CH(-1.8, 0, 0.5), tour: 0.35, ...jouer([{t: 0, pose: {}, yeux: "ouvert", bouche: "ligne"}, {t: 0.5, pose: HAUSSE, yeux: "blase"}, {t: 1.6, pose: HANCHES}], dt)}),
			maman({pos: CH(1.7, 0, 0.5), tour: 0.35, gauche: true, ...jouer([{t: 0, pose: {}, yeux: "ouvert", bouche: "ligne"}, {t: 0.7, pose: HAUSSE, yeux: "blase"}, {t: 1.7, pose: CROISES}], dt)})]},
	// 10 — « Alors ils ont mis ton berceau… » : le berceau sous la molette
	{l: 17, mot: "Alors", cam: cam(CH(1.5, 2.8, 4.6), CH(1.5, 2.9, -6), 38, {avance: 0.04}), decor: chb(1),
		acteurs: (dt) => [bebe({pos: CH(1.5, 1.7, -5.0), s: 0.62, tour: 0.1, yeux: "ouvert", bouche: "o", rot: Math.sin(dt * 2.4) * 5}),
			papa({pos: CH(-1.6, 0, -2.4), tour: 0.4, ...jouer([{t: 0, pose: HANCHES, yeux: "ouvert", bouche: "sourire"}, {t: 0.4, pose: {...HANCHES, brasDevant: [60, 100], mainDevant: "index"}, bouche: "ligne"}], dt)}),
			maman({pos: CH(4.8, 0, -2.4), tour: 0.4, gauche: true, ...jouer([{t: 0, pose: CROISES, yeux: "ouvert", bouche: "ligne"}, {t: 0.6, pose: {...CROISES, tete: 6}, yeux: "content", bouche: "sourire"}], dt)})]},
	// 11 — « … juste en dessous. » : plan large : la molette en haut, le berceau en bas
	{l: 17, mot: "juste", cam: cam(CH(1.5, 2.0, 8.8), CH(1.5, 2.6, -1.5), 42, {avance: 0.04}), decor: chb(1),
		acteurs: (dt) => [bebe({pos: CH(1.5, 1.7, -5.0), s: 0.62, tour: 0.1, yeux: "content", bouche: "sourire", rot: Math.sin(dt * 2.4) * 5}),
			papa({pos: CH(-1.0, 0, 1.0), tour: 0.5, ...jouer([{t: 0, pose: HANCHES, yeux: "content", bouche: "sourire"}, {t: 0.4, pose: POINTE_HAUT}], dt)}),
			maman({pos: CH(4.2, 0, 1.2), tour: 0.5, gauche: true, yeux: "content", bouche: "sourire", pose: {brasDevant: [-12, 8]}})]},
	// 12 — « Et puis il y a Papy René. »
	{l: 18, cam: gros(1202, 2, -0.4, 0.95), decor: salon,
		acteurs: (dt) => [papy({pos: SA(2, 0, 2), tour: 0.3, ...jouer([{t: 0, pose: CROISES, yeux: "blase", bouche: "ligne"}, {t: 0.5, pose: {...CROISES, tete: 7}, yeux: "ouvert", bouche: "sourire"}], dt)})],
		insert: (dt) => <Etiquette x={1420} y={880} t="PAPY RENÉ" fond="#4f8f4a" dt={dt} l={640} />},
	// 13 — « Papy René a toujours froid. » : il grelotte
	{l: 19, cam: moyen(1202, 2, 0.3), decor: salon,
		acteurs: (dt) => [papy({pos: SA(2, 0, 2), tour: 0.45, yeux: "triste", bouche: "triste", pose: grelotte(dt)})]},
	// 14 — « Même en août. » : soleil et thermomètre à 38 °C
	{l: 19, mot: "août", cam: chLarge, decor: () => null, insert: (dt) => (<Fond fond="#5cc8ff">
		<SoleilD x={500} y={330} r={190} rot={dt * 25} /><Thermo x={1000} y={440} niveau={0.2 + 0.7 * elan(Math.min(1, dt / 0.9))} s={1.15} />
		<g transform={`translate(1500 520) scale(${pop(Math.max(0, dt - 0.4))})`}><Texte x={0} y={0} t="38 °C" s={190} c="#ffcc00" /></g></Fond>)},
	// 15 — « Même avec trois gilets. » : Papy sous trois couches
	{l: 19, mot: "trois", cam: moyen(1202, 2, -0.2), decor: salon,
		acteurs: (dt) => [papy({pos: SA(2, 0, 2), tour: 0.45, carrure: 1.38, haut: "#4f8f4a", dessous: "#e8743a", yeux: "triste", bouche: "ligne", pose: {...grelotte(dt), brasDevant: [-30 + Math.sin(dt * 30) * 2, 70], brasFond: [30, -70]}})],
		insert: (dt) => <Etiquette x={1480} y={220} t="× 3 GILETS" fond="#ffcc00" c={ENCRE} dt={dt} l={720} />},
	// 16 — « Le premier hiver, il est entré dans ta chambre. » : Papy entre
	{l: 20, cam: moyen(1000 - 3, 1.2, 0, {pos: [997, 1.7, 8.8]}), decor: chb(1),
		acteurs: (dt) => [papy({pos: CH(-7 + Math.min(dt, 2.0) * 1.6, 0, 1.2), tour: 0.8, marche: dt < 2.0 ? 8 : undefined, yeux: "ouvert", bouche: "sourire"}),
			bebe({pos: CH(1.5, 1.7, -5.0), s: 0.62, tour: 0.1, yeux: "ouvert", bouche: "ligne", rot: Math.sin(dt * 2.4) * 5})]},
	// 17 — « Il a vu la molette. »
	{l: 20, mot: "vu", cam: cam(CH(0.6, 2.2, 6.4), CH(0.8, 3.1, -6), 42, {avance: 0.04}), decor: chb(1),
		acteurs: (dt) => [papy({pos: CH(-0.8, 0, -1.0), tour: 0.55, ...jouer([{t: 0, pose: {}, yeux: "ouvert", bouche: "ligne"}, {t: 0.2, pose: {tete: -9, brasDevant: [20, 40]}, yeux: "surpris", bouche: "o", regard: [2, -3]}], dt)})]},
	// 18 — « Il a dit : ah ! Le thermostat. » : Papy ravi qui parle et montre la molette
	{l: 20, mot: "Il", occ: 2, cam: cam(CH(-3.4, 2.6, 5.8), CH(-1.0, 2.5, 0.5), 33, {flou: 5, avance: 0.03}), decor: chb(1),
		acteurs: (dt) => [papy({pos: CH(-1.6, 0, 0.5), tour: 0.5, parle: true, ...jouer([{t: 0, pose: {}, yeux: "ouvert"}, {t: 0.9, pose: POINTE_HAUT, yeux: "content"}, {t: 2.0, pose: {...POINTE_HAUT, tete: 5}}], dt)})]},
	// 19 — « Et il a tourné d'un cran. » : sa main sur la molette, 1 → 2
	{l: 21, cam: camMain, decor: (dt) => <ChambreDuFond valeur={vMolette19(dt)} age="bebe" />, insert: mainSurMolette((dt) => (vMolette19(dt) - 1) * 4.5)},
	// 20 — « Ce n'était pas le thermostat. »
	{l: 22, cam: chLarge, decor: () => null, insert: (dt) => (<Fond fond="#1b1233"><g transform={`translate(960 540) scale(${0.8 + 0.2 * pop(dt)})`}>
		<circle r={360} fill="none" stroke="#e8343a" strokeWidth={40} /><path d="M -255 -255 L 255 255" stroke="#e8343a" strokeWidth={40} /></g>
		<g transform={`translate(960 470) scale(${0.6 + 0.4 * pop(Math.max(0, dt - 0.1))})`}><Texte x={0} y={0} t="PAS LE" s={190} c="#fff" /></g>
		<g transform={`translate(960 690) scale(${0.6 + 0.4 * pop(Math.max(0, dt - 0.3))})`}><Texte x={0} y={0} t="THERMOSTAT" s={190} c="#ffcc00" /></g></Fond>)},
	// 21 — « C'était la gravité de la pièce. » : la chambre s'affaisse, secousse, « GRAVITÉ ×2 »
	{l: 23, cam: cam(CH(0.8, 1.4, 8.4), CH(0.8, 1.7, -2), 42, {avance: 0.04}), decor: (dt) => {const d = -0.8 * elan((dt - 0.25) / 0.35), sec = Math.max(0, 1 - Math.max(0, dt - 0.25) * 1.4) * (dt > 0.25 ? 1 : 0);
		return <group position={[Math.sin(dt * 55) * 0.12 * sec, d, 0]}><ChambreDuFond valeur={2} age="bebe" /></group>;},
		acteurs: (dt) => {const d = -0.8 * elan((dt - 0.25) / 0.35);
			return [papy({pos: CH(-2.0, d, 2.4), tour: 0.5, ...jouer([{t: 0, pose: HANCHES, yeux: "content", bouche: "sourire"}, {t: 0.3, pose: SURSAUT, yeux: "surpris", bouche: "o"}], dt)}),
				bebe({pos: CH(1.5, 1.7 + d, -5.0), s: 0.62, tour: 0.1, yeux: "surpris", bouche: "o"}), toi({pos: CH(1.6, d * 0.5, 1.6), s: 0.8, tour: 0.4, gauche: true, yeux: "surpris", bouche: "o", pose: {brasDevant: [-30, 30]}})];},
		insert: (dt) => dt > 0.35 ? <Etiquette x={960} y={190} t="POIDS ×2" fond="#e8343a" dt={dt - 0.35} l={900} /> : null},
	// 22 — « À un, tout pèse normal. » : une plume
	{l: 24, cam: chLarge, decor: () => null, insert: (dt) => (<Fond fond="#bfe8ff"><Plume x={960 + Math.sin(dt * 2.2) * 80} y={330 + dt * 150} rot={-18 + Math.sin(dt * 2.2) * 22} s={1.6} />
		<g transform={`translate(960 900) scale(${pop(dt)})`}><Texte x={0} y={0} t="× 1" s={190} c="#ffffff" /></g></Fond>)},
	// 23 — « À deux, tout pèse le double. » : deux plumes, un peu plus vite
	{l: 24, mot: "deux", cam: chLarge, decor: () => null, insert: (dt) => (<Fond fond="#ffe9a8">
		<Plume x={720 + Math.sin(dt * 3) * 50} y={140 + dt * 420} rot={-18 + Math.sin(dt * 3) * 22} s={1.6} /><Plume x={1200 + Math.sin(dt * 3 + 1.4) * 50} y={60 + dt * 440} rot={14 + Math.sin(dt * 3 + 1.4) * 22} s={1.6} />
		<g transform={`translate(960 900) scale(${pop(dt)})`}><Texte x={0} y={0} t="× 2" s={190} c="#ffffff" /></g></Fond>)},
	// 24 — « À cent… » : une enclume énorme qui écrase le cadre
	{l: 24, mot: "cent", cam: chLarge, decor: () => null, insert: (dt) => {const ch = Math.min(1, dt / 0.32), y = -450 + 1040 * ch * ch, apres = Math.max(0, dt - 0.32), sec = Math.max(0, 1 - apres * 2.2) * Math.sin(dt * 80) * 14;
		return (<Fond fond="#ffd27a"><g transform={`translate(0 ${sec})`}>
			<g transform={`translate(960 ${Math.min(y, 640)}) scale(${1.9 + (ch >= 1 ? 0.25 * Math.sin(Math.min(1, apres * 6) * Math.PI) : 0)} ${1.9 - (ch >= 1 ? 0.35 * Math.sin(Math.min(1, apres * 6) * Math.PI) : 0)})`}><Enclume x={0} y={0} s={1} /></g>
			{ch >= 1 && <g transform={`translate(960 940) scale(${pop(apres)})`}><Texte x={0} y={0} t="× 100" s={230} c="#e8343a" /></g>}</g></Fond>);}},
	// 25 — « … tu as compris. » : toi, imperturbable
	{l: 24, mot: "tu", cam: gros(1000.5, 1.4, 0.4, 1), decor: chb(100, "ado"),
		acteurs: (dt) => [toi({pos: CH(0.5, 0, 1.4), tour: 0.3, ...jouer([{t: 0, pose: {}, yeux: "blase", bouche: "ligne"}, {t: 0.3, pose: MONTRE, bouche: "malin"}], dt)})]},
	// 26 — « Chaque hiver, Papy trouvait qu'il faisait frisquet. » : il frissonne dans le couloir
	{l: 25, cam: moyen(1101, 4, -0.3), decor: couloir(false, 20),
		acteurs: (dt) => [papy({pos: CO(0.4, 0, 4), tour: 0.45, yeux: "triste", bouche: "triste", pose: grelotte(dt)}), lina({pos: CO(-2.6, 0, 3.4), tour: 0.4, yeux: "ouvert", bouche: "sourire", pose: {brasFond: [30, -50]}})]},
	// 27 — « Et chaque hiver, il remettait quelques crans. » : la molette monte de 2 à 6
	{l: 25, mot: "Et", cam: camMain, decor: (dt) => <ChambreDuFond valeur={vMolette27(dt)} age="bebe" />, insert: mainSurMolette((dt) => (vMolette27(dt) - 2) * 9)},
	// 28 — « À trois ans, ta chambre était à dix. » : chambre d'enfant, toi tout petit
	{l: 26, cam: cam(CH(-1.2, 1.2, 6.0), CH(-1.2, 1.0, 1.0), 40, {avance: 0.02}), decor: chb(10, "enfant"),
		acteurs: (dt) => [toi({pos: CH(-3.0 + dt * 0.9, 0, 2.6), s: 0.45, tour: 0.7, marche: 5, yeux: "ouvert", bouche: "sourire"})],
		insert: (dt) => <Etiquette x={1500} y={190} t="3 ANS" fond="#ffcc00" c={ENCRE} dt={dt} />},
	// 29 — « … à dix. » : la molette sur 10
	{l: 26, mot: "dix", cam: surMolette(6.2, 0.1), decor: chb(10, "enfant"),
		acteurs: (dt) => [toi({pos: CH(-0.2, 0, -2.2), s: 0.45, tour: 0.3, yeux: "ouvert", bouche: "o", pose: {brasDevant: [150, 170], tete: -8}})]},
	// 30 — « Ton doudou pesait le poids d'un cartable. » : il traîne son doudou, qui laisse un sillon
	{l: 26, mot: "Ton", cam: cam(CH(-0.6, 1.3, 5.8), CH(-0.6, 1.1, 1.0), 40, {avance: 0}), decor: chb(10, "enfant"),
		acteurs: (dt) => [toi({pos: CH(-3.2 + dt * 1.15, 0, 1.0), s: 0.45, tour: 1, marche: 4.5, yeux: "triste", bouche: "ligne", pose: {brasFond: [-70, -50], tete: 6, buste: 10}})],
		objets: (dt) => {const x = -3.2 + dt * 1.15 - 1.5;
			return <><Peluche p={CH(x, 0, 1.4)} c="#c8855a" s={0.9} rot={80} /><R p={CH((x - 3.0) / 2 - 0.2, 0.08, 1.4)} s={[x + 3.0 + 0.4, 0.06, 0.4]} c="#6a4426" a={0.02} /></>;}},
	// 31 — « À sept ans, elle était à trente. » : étiquette, la chambre à 30
	{l: 27, cam: cam(CH(-3.8, 1.8, 2.8), CH(-4.4, 1.6, -2.6), 42, {avance: 0.03}), decor: chb(30, "enfant"),
		acteurs: (dt) => [toi({pos: CH(-4.6, 0, -2.6), s: 0.6, tour: 0.3, yeux: "ouvert", bouche: "ligne", pose: {brasDevant: [60, 110], tete: 6 + Math.sin(dt * 3) * 2}})],
		insert: (dt) => <Etiquette x={1500} y={190} t="7 ANS" fond="#ffcc00" c={ENCRE} dt={dt} />},
	// 32 — « Tu faisais tes devoirs avec un crayon de deux kilos. » : un crayon énorme à deux mains
	{l: 27, mot: "Tu", cam: camCrayon, decor: chb(30, "enfant"),
		acteurs: (dt) => [toi({pos: CH(-4.5, 0, -2.0), s: 0.6, tour: 0.3, yeux: "colere", bouche: "dents", pose: {brasDevant: [60, 100 + Math.sin(dt * 31) * 4], brasFond: [56, 96 + Math.sin(dt * 29) * 4], buste: 18 + Math.sin(dt * 5) * 3, tete: 10 + Math.sin(dt * 27) * 1.5, mainDevant: "poing", mainFond: "poing", jambeDevant: [-8, 8], jambeFond: [10, -6]}})],
		insert: (dt) => (<><Colle cam={camCrayon} p={CH(-4.0, 0.95, -1.9)} dy={0}>
			<g transform={`rotate(${-12 + Math.sin(dt * 31) * 3})`} stroke={ENCRE} strokeWidth={6} strokeLinejoin="round"><rect x={-45} y={-8} width={78} height={16} rx={3} fill="#ffd23a" /><path d="M 33 -8 L 58 0 L 33 8 Z" fill="#f2c9a0" /><path d="M 49 -3 L 58 0 L 49 3 Z" fill="#2a2a33" /><rect x={-45} y={-8} width={12} height={16} rx={3} fill="#ff8fb1" /></g></Colle>
			{dt > 0.5 && <Etiquette x={1480} y={230} t="2 KG" fond="#e8343a" dt={dt - 0.5} l={420} />}</>)},
	// 33 — « À douze ans, soixante-dix. » : la molette à 70
	{l: 28, cam: cam(CH(0.2, 2.5, 8.4), CH(0, 2.3, -2), 42, {avance: 0.04}), decor: chb(70, "enfant"),
		acteurs: (dt) => [toi({pos: CH(-1.2, 0, 1.0), s: 0.85, tour: 0.4, yeux: "blase", bouche: "ligne", pose: {...HANCHES, tete: Math.sin(dt * 2) * 2}})],
		insert: (dt) => <Etiquette x={1500} y={190} t="12 ANS" fond="#ffcc00" c={ENCRE} dt={dt} />},
	// 34 — « Ton oreiller pesait plus lourd que ton père. » : il soulève l'oreiller d'une main
	{l: 28, mot: "oreiller", cam: moyen(1000.2, 1.0, 0.1, {pos: [1000.2, 1.3, 8.6]}), decor: chb(70, "enfant"),
		acteurs: (dt) => [toi({pos: CH(-0.6, 0, 1.0), s: 0.85, tour: 0.35, ...jouer([{t: 0, pose: {brasDevant: [20, 40]}, yeux: "blase", bouche: "ligne"}, {t: 0.2, d: 0.5, pose: {brasDevant: [-152, -172], mainDevant: "ouverte"}, yeux: "blase", bouche: "malin"}], dt)})],
		objets: (dt) => <R p={CH(-1.3, 1.3 + 2.0 * elan((dt - 0.2) / 0.5), 1.0)} s={[1.2, 0.45, 0.8]} c="#fff6dc" a={0.35} rot={[0.1, 0.2, Math.sin(dt * 3) * 0.04]} r={0.9} />},
	// 35 — insert : la balance, l'oreiller contre le père
	{l: 28, mot: "plus", cam: chLarge, decor: () => null, insert: (dt) => (<Fond fond="#ffe9a8"><Balance bras={520} inclin={1.7 * elan(Math.min(1, dt / 0.6))}
		gauche={<g stroke={ENCRE} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round"><rect x={-230} y={-210} width={460} height={200} rx={90} fill="#fff6dc" /><path d="M -190 -150 q 60 30 120 0 M 70 -150 q 60 30 120 0" fill="none" strokeWidth={7} /><text y={-80} textAnchor="middle" fontSize={84} fill="#e8743a" stroke="none" {...police}>OREILLER</text></g>}
		droite={<g><g transform="translate(0 -170) scale(1.2)"><Tete {...PAPA2} peau={PEAU} tour={0} yeux="surpris" bouche="o" /></g>
			<g transform={`translate(0 -400) scale(${pop(Math.max(0, dt - 0.5))})`}><Texte x={0} y={0} t="PAPA" s={110} c="#3f7fe0" /></g></g>} /></Fond>)},
	// 36 — « Et le jour de tes quinze ans… » : l'adolescent, Papy en retrait
	{l: 29, cam: cam(CH(-2.2, 1.9, 7.2), CH(-2.4, 2.0, 0.5), 42, {avance: 0.04}), decor: chb(70, "ado"),
		acteurs: (dt) => [toi({pos: CH(-0.6, 0, 1.6), tour: 0.4, yeux: "blase", bouche: "ligne", pose: {...HANCHES, tete: Math.sin(dt * 2) * 2}}), papy({pos: CH(-4.2, 0, 2.6), tour: 0.6, yeux: "triste", bouche: "triste", pose: grelotte(dt)})],
		insert: (dt) => <Etiquette x={1500} y={190} t="15 ANS" fond="#ffcc00" c={ENCRE} dt={dt} />},
	// 37 — « Papy a soufflé dans ses mains » : gros plan, buée
	{l: 29, mot: "Papy", cam: gros(1000 - 0.5, 1.0, 0.3, 0.95), decor: chb(70, "ado"),
		acteurs: (dt) => [papy({pos: CH(-0.5, 0, 1.0), tour: 0.3, ...jouer([{t: 0, pose: {}, yeux: "triste", bouche: "ligne"}, {t: 0.5, d: 0.45, pose: {brasDevant: [28, 158], brasFond: [-28, -158], mainDevant: "ouverte", mainFond: "ouverte"}, yeux: "content", bouche: "o"}], dt)})],
		insert: (dt) => dt > 0.7 ? <svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}}>{nuage(dt - 0.7)}</svg> : null},
	// 38 — « … et il a tourné la molette à fond. » : sa main sur la molette, 70 → 100
	{l: 29, mot: "tourné", cam: camMain, decor: (dt) => <ChambreDuFond valeur={70 + 30 * elan((dt - 0.15) / 0.8)} age="ado" />, insert: mainSurMolette((dt) => elan((dt - 0.15) / 0.8) * 30 * 1.3)},
	// 39 — « Cent. » : très gros plan de la molette, « 100 » qui tape
	{l: 30, cam: cam(CH(1.5, 4.05, -3.9), CH(1.5, 4.05, -7), 34, {avance: 0.1}), decor: chb(100, "ado"),
		insert: (dt) => <svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}}><g transform={`translate(${1500 + Math.sin(dt * 70) * 8 * Math.max(0, 1 - dt * 3)} ${760 + Math.cos(dt * 60) * 8 * Math.max(0, 1 - dt * 3)}) scale(${0.5 + 0.9 * pop(dt)})`}><Texte x={0} y={0} t="100" s={420} c="#e8343a" trait={26} /></g></svg>},
	// 39 bis — « … tes muscles, eux, deviennent cent fois plus forts. » : il montre ses biceps, étiquette FORCE ×100
	{l: 30, mot: "quand", cam: moyen(1000.6, 1.0, 0.1), decor: chb(100, "ado"),
		acteurs: (dt) => [toi({pos: CH(0.5, 0, 1.0), tour: 0.2, ...jouer([{t: 0, pose: {buste: 6, tete: 6}, yeux: "blase", bouche: "ligne"}, {t: MUSCLES - 0.1, pose: {brasDevant: [-95, -150], brasFond: [95, 150], mainDevant: "poing", mainFond: "poing"}, yeux: "content", bouche: "sourire"}], dt)})],
		insert: (dt) => dt > MUSCLES + 0.3 ? <Etiquette x={960} y={170} t="FORCE ×100" fond="#e8343a" dt={dt - MUSCLES - 0.3} l={820} /> : null},
	// 40 — « Toi, tu n'as jamais rien remarqué. » : tranquille, mains dans les poches
	{l: 31, cam: moyen(1000.6, 1.0, 0.1), decor: chb(100, "ado"),
		acteurs: (dt) => [toi({pos: CH(0.5, 0, 1.0), tour: 0.35, yeux: "blase", bouche: "ligne", ...jouer([{t: 0, pose: {brasDevant: [-6, 6], brasFond: [6, -6], tete: -2}}, {t: 1.0, pose: {brasDevant: [-6, 6], brasFond: [6, -6], tete: 3, jambeDevant: [10, 0]}}], dt)})]},
	// 41 — « Quand tu grandis là-dedans… » : il traverse la chambre sans y penser
	{l: 31, mot: "Quand", cam: cam(CH(0.2, 1.9, 8.2), CH(0.2, 1.8, 2.4), 42, {avance: 0.02}), decor: chb(100, "ado"),
		acteurs: (dt) => [toi({pos: CH(-3.4 + dt * 3.0, 0, 2.4), tour: 0.9, marche: 7, yeux: "blase", bouche: "ligne", pose: {brasDevant: [-8, 8], brasFond: [8, -8]}})]},
	// 42 — « … c'est juste ta chambre. » : haussement d'épaules
	{l: 31, mot: "juste", cam: gros(1000.5, 1.4, 0.4, 1), decor: chb(100, "ado"),
		acteurs: (dt) => [toi({pos: CH(0.5, 0, 1.4), tour: 0.3, parle: false, ...jouer([{t: 0, pose: {}, yeux: "blase", bouche: "ligne"}, {t: 0.15, pose: HAUSSE, bouche: "malin"}], dt)})]},
	// 43 — « Les autres, si. » : la porte fermée, vue du couloir
	{l: 32, cam: cam(CO(0, 2.7, 8.5), CO(0, 2.8, -12), 36, {avance: 0.05}), decor: couloir(false, 100),
		acteurs: (dt) => [maman({pos: CO(2.5, 0, 2.6), tour: 0.45, gauche: true, ...jouer([{t: 0, pose: {}, yeux: "ouvert", bouche: "ligne"}, {t: 0.25, pose: SURSAUT, yeux: "surpris", bouche: "o"}], dt)}),
			papa({pos: CO(-2.4, 0, 3.2), tour: 0.45, ...jouer([{t: 0, pose: {}, yeux: "ouvert", bouche: "ligne"}, {t: 0.4, pose: {...SURSAUT, brasDevant: [-100, -150]}, yeux: "surpris", bouche: "o"}], dt)})]},
	// 44 — « Ta mère n'y est plus entrée depuis tes quatre ans. »
	{l: 33, cam: moyen(1102, 5.5, -0.3), decor: couloir(true, 100),
		acteurs: (dt) => [maman({pos: CO(2.0, 0, 5.5), tour: 0.5, gauche: true, yeux: "triste", ...jouer([{t: 0, pose: CROISES, bouche: "ligne"}, {t: 1.0, pose: {...CROISES, tete: 7}, bouche: "triste"}], dt)})]},
	// 45 — « Elle passe l'aspirateur depuis le couloir… » : le long manche
	{l: 33, mot: "Elle", cam: cam(CO(1.4, 2.5, 11.8), CO(0.8, 2.3, -12), 38, {avance: 0.03}), decor: couloir(true, 100),
		acteurs: (dt) => [maman({pos: CO(3.2, 0, 6.4), tour: 0.55, gauche: true, yeux: "ouvert", bouche: "ligne", pose: {brasDevant: [62, 92], brasFond: [56, 88], buste: 6 + Math.sin(dt * 6) * 3, mainDevant: "poing", mainFond: "poing"}})],
		objets: (dt) => <Manche a={CO(1.9, 1.9, 6.1 + Math.sin(dt * 6) * 0.5)} b={CO(0.1, 1.6, -13.5 + Math.sin(dt * 6) * 0.5)} />},
	// 46 — « … avec un manche de six mètres. » : le manche entre dans la chambre
	{l: 33, mot: "manche", cam: cam(CO(1.2, 2.4, -2), CO(0, 1.7, -14), 42, {avance: 0.03}), decor: couloir(true, 100),
		objets: (dt) => <Manche a={CO(1.9, 1.9, 6.1)} b={CO(0.1, 1.6, -13.2 - Math.min(2, dt * 1.5))} />,
		insert: (dt) => dt > 0.3 ? <Etiquette x={1450} y={210} t="6 MÈTRES" fond="#ffcc00" c={ENCRE} dt={dt - 0.3} l={760} /> : null},
	// 47 — « Ton père a voulu te border, une fois. » : Papa entre
	{l: 34, cam: cam(CH(3.8, 2.0, 9.4), CH(3.4, 1.8, 0), 42, {avance: 0.03}), decor: chb(100, "ado"),
		acteurs: (dt) => [papa({pos: CH(7.4 - Math.min(dt, 1.7) * 2.2, 0, 2.2), tour: 0.8, gauche: true, marche: dt < 1.7 ? 7 : undefined, yeux: "content", bouche: "sourire", pose: {brasDevant: [-30, 30]}}),
			toi({nom: "toilit", pos: CH(2.5, 1.7, -4.5), s: 0.75, couche: -90, tour: 0.5, yeux: "content", bouche: "ligne"})]},
	// 48 — « Il est resté collé à la moquette jusqu'au matin. » : le vrai Papa, à plat sur la moquette, bras en croix ; toi dans ton lit
	{l: 34, mot: "Il", cam: cam(CH(1.0, 2.5, 9.4), CH(1.4, 1.0, -1), 40, {avance: 0}), decor: chb(100, "ado"),
		acteurs: (dt) => [toi({nom: "toilit", pos: CH(2.5, 1.7, -4.5), s: 0.75, couche: -90, tour: 0.5, yeux: "content", bouche: "ligne"}),
			papa({pos: CH(2.6, 0.35 + Math.abs(Math.sin(dt * 8)) * 0.03, 2.6), couche: -90, tour: 0.5, yeux: "surpris", bouche: "o", pose: {brasDevant: [-95, -95], brasFond: [95, 95]}})]},
	// 49 — « Le chat est entré un jour. » : le chat normal entre par la porte et s'arrête au centre
	{l: 35, cam: cam(CH(3.2, 1.7, 8.2), CH(3.2, 0.8, 0.6), 40, {avance: 0}), decor: chb(100, "ado"),
		acteurs: (dt) => [toi({pos: CH(0.2, 0, 1.8), tour: 0.4, ...jouer([{t: 0, pose: {}, yeux: "blase", bouche: "ligne"}, {t: 0.8, pose: {tete: 8}, yeux: "ouvert"}], dt)})],
		objets: (dt) => <group position={CH(8.2 - Math.min(dt * 3.6, 5.0), 0, 0.6)} scale={0.75}><Chat p={[0, 0, 0]} rot={180} c="#ffc83a" /></group>},
	// 50 — « Il est ressorti tout plat. » : la crêpe, qui glisse vers la sortie
	{l: 35, mot: "ressorti", cam: cam(CH(3.2, 1.7, 8.2), CH(3.2, 0.8, 0.6), 40, {avance: 0}), decor: chb(100, "ado"),
		acteurs: (dt) => [toi({pos: CH(0.2, 0, 1.8), tour: 0.4, ...jouer([{t: 0, pose: {}, yeux: "ouvert", bouche: "ligne"}, {t: 0.3, pose: SURSAUT, yeux: "surpris", bouche: "o"}], dt)})],
		objets: (dt) => <group position={CH(3.2 + dt * 1.2, 0, 0.6)} scale={[1.15, 0.08, 1.05]}><Chat p={[0, 0, 0]} rot={180} c="#ffc83a" /></group>},
	// 51 — « Il a mis trois jours à regonfler. » : trois états nets, puis « pop »
	{l: 35, mot: "trois", cam: cam(CH(3.2, 1.7, 8.2), CH(3.2, 0.8, 0.6), 40, {avance: 0}), decor: chb(100, "ado"),
		acteurs: (dt) => [toi({pos: CH(0.2, 0, 1.8), tour: 0.4, yeux: "blase", bouche: "malin", pose: {...CROISES, tete: Math.sin(dt * 2) * 2}})],
		objets: (dt) => {const k = dt < 0.45 ? 0 : elan((dt - 0.45) / 0.35);
			return <group position={CH(3.2, 0, 0.6)} scale={[0.75 * (1.5 - 0.5 * Math.min(1, k)), 0.75 * (0.1 + 0.9 * k), 0.75 * (1.4 - 0.4 * Math.min(1, k))]}><Chat p={[0, 0, 0]} rot={180} c="#ffc83a" /></group>;},
		insert: (dt) => <>{dt < 0.45 && <Etiquette x={1480} y={220} t="3 JOURS" fond="#ffcc00" c={ENCRE} dt={dt} l={620} />}{dt > 0.45 && <Etiquette x={960} y={260} t="POP !" fond="#e8343a" dt={dt - 0.45} l={520} />}</>},
	// 52 — « Et le plancher a été refait quatorze fois. » : le compteur
	{l: 36, cam: chLarge, decor: () => null, insert: (dt) => {const n = Math.min(14, 1 + Math.floor(dt * 9.5)), tape = dt < 1.45 ? 1 : 1 + 0.12 * Math.sin(Math.min(1, (dt - 1.45) * 5) * Math.PI);
		return (<Fond fond="#a8703c">{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={0} y={i * 190 - 20} width={1920} height={176} fill={i % 2 ? "#c99b68" : "#b8844c"} stroke={ENCRE} strokeWidth={8} />)}
			<g transform={`translate(960 330)`}><Texte x={0} y={0} t="PLANCHER N°" s={150} c="#fff" /></g>
			<g transform={`translate(960 760) scale(${tape})`}><Texte x={0} y={0} t={String(n)} s={430} c={n === 14 ? "#e8343a" : "#ffcc00"} trait={26} /></g></Fond>);}},
	// 53 — « … quand tu poses ton cartable… » : le cartable tombe dans le trou
	{l: 36, mot: "Parce", cam: cam(CH(-1.2, 3.0, 11), CH(-1.6, 1.0, 1.5), 40, {avance: 0}), decor: chb(100, "ado", true),
		acteurs: (dt) => [toi({pos: CH(0.2, 0, 1.6), tour: 0.35, gauche: true, ...jouer([{t: 0, pose: {brasDevant: [26, 60]}, yeux: "blase", bouche: "ligne"}, {t: 0.9, d: 0.3, pose: {brasDevant: [8, 14]}, bouche: "malin"}], dt)})],
		objets: (dt) => <SacADos p={CH(-1.3 + Math.min(0, 0) , Math.max(-6, 1.5 - (dt < 1.0 ? 0 : 16 * (dt - 1.0) * (dt - 1.0))), 1.5)} rot={20} />},
	// 54 — « … il descend dire bonjour à la cave. » : il arrive par le plafond de la cave
	{l: 36, mot: "descend", cam: cam(CV(1.5, 2.2, 11.6), CV(-1.5, 2.8, 1.5), 42, {avance: 0}), decor: () => <Cave trou />,
		acteurs: (dt) => [papy({pos: CV(2.8, 0, 3.4), tour: 0.5, gauche: true, ...jouer([{t: 0, pose: {}, yeux: "ouvert", bouche: "ligne"}, {t: 0.5, pose: SURSAUT, yeux: "surpris", bouche: "o"}, {t: 1.2, pose: {brasDevant: [-140, -172], mainDevant: "ouverte"}, yeux: "content", bouche: "sourire"}], dt)})],
		objets: (dt) => {const g = Math.max(0.35, 5.2 - 22 * Math.min(dt, 0.5) * Math.min(dt, 0.5)), reb = dt > 0.5 ? Math.abs(Math.sin((dt - 0.5) * 7)) * 0.9 * Math.max(0, 1 - (dt - 0.5) * 1.4) : 0;
			return <SacADos p={CV(-2.5, g + reb - 0.35, 1.5)} rot={20 + dt * 40} />;}},
];
