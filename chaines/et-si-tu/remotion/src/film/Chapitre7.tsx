// CHAPITRE 7 « Enzo » (lignes 94 à 105). Mis en scène le 15/12/2026.
import React from "react";
import {CHAMBRE_FOND, ChambreDuFond, COULOIR, Couloir} from "./lieux/Maison";
import {MAISON_X, MaisonFamille} from "./lieux/Exterieur";
import {B, C, R, S} from "./lieux/Outils";
import {Plein} from "./Ch1";
import {BOUT_DES_DOIGTS, CROISES, HANCHES, MONTRE, PANIQUE, POINTE, POUSSE, SURSAUT, elan, jouer} from "./Anim";
import {Acteur, V3} from "./Scene";
import {PlanFilm, gros} from "./Chapitre1";
import {Basket, ChambreEnzo, ENCRE, ENZO_X, Etiquette, Grand, Nuit, Poussiere, Texte, enzo, lina, pop, toi} from "./Aides567";

const CX = CHAMBRE_FOND[0], KX = COULOIR[0], MX = MAISON_X;
const chambre = (v = 1) => () => <ChambreDuFond valeur={v} age="ado" />;
const couloir = (ouverte = false) => () => <Couloir ouverte={ouverte} valeur={30} />;
const maison = () => <MaisonFamille />;
const CAMC: PlanFilm["cam"] = {pos: [KX + 1.2, 2.0, 6.5], vise: [KX, 2.8, -12], fov: 34, avance: 0.03};
const camCh = (dx = -1): PlanFilm["cam"] => ({pos: [CX + dx, 2.8, 9.5], vise: [CX + dx, 2.7, -3], fov: 40, avance: 0.03});
const EX = ENZO_X;
const CAMT: PlanFilm["cam"] = {pos: [CX - 0.6, 1.6, 3.4], vise: [CX - 0.9, 1.6, -1], fov: 30, flou: 7, avance: 0};
const ECROUTE = {brasDevant: [165, 178] as [number, number], brasFond: [150, 168] as [number, number], mainDevant: "ouverte" as const, mainFond: "ouverte" as const};
/** Une tête droite (seule), posée de biais contre le sol. */
const teteSol = (yeux: "surpris" | "triste", dt: number, rx = 0, parle = false): Acteur => ({...enzo({pos: [CX - 0.9, 1.5, -1]}), nom: "enzoTete", teteSeule: true, s: 0.95, tour: 0.5, rot: 72 + Math.sin(dt * 2) * 1, yeux, bouche: yeux === "triste" ? "triste" : "o", regard: [rx, 0], parle});
/** Le sol (moquette) devant la tête : cache le bas de la joue, qui paraît écrasée. */
const Moquette: React.FC = () => (<svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}}><path d="M 0 790 Q 480 760 960 780 T 1920 770 V 1080 H 0 Z" fill="#e8343a" /><path d="M 0 790 Q 480 760 960 780 T 1920 770" fill="none" stroke="#ffe9c4" strokeWidth={14} />{Array.from({length: 22}, (_, i) => <line key={i} x1={i * 90} x2={i * 90 + 30} y1={900} y2={1080} stroke="#c8333a" strokeWidth={10} />)}</svg>);
const PEAU_FATIGUE = "#e6cdb8";
const mot = (t: string, k: number, dt: number) => (<svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}}>
	<g transform={`translate(960 930) scale(${pop(dt)})`}><Texte x={0} y={0} t={t} s={k} c="#fff" trait={20} /></g></svg>);
const crevette = (
	<g stroke={ENCRE} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round">
		<path d="M -170 20 q 30 -150 190 -120 q 130 30 120 140 q -10 70 -90 60 q 60 -40 20 -90 q -60 -50 -150 10 q -50 40 -20 90 l -50 30 z" fill="#ff9a6b" />
		{[-60, 0, 60].map((x) => <path key={x} d={`M ${x} -86 q 10 60 -10 116`} fill="none" />)}
		<path d="M -170 20 l -70 -30 M -170 20 l -76 20" fill="none" /><circle cx={70} cy={-50} r={13} fill={ENCRE} stroke="none" />
		<path d="M 110 -70 q 90 -70 170 -40 M 120 -40 q 90 -20 150 30" fill="none" /></g>);

const linaTete = (nom: string, a: Partial<Acteur>): Acteur => ({...lina({pos: [KX - 4.35, 3.0, -7.2]}), nom, s: 1.5, teteSeule: true, gauche: true, tour: 0.45, ...a});
export const CHAPITRE7: PlanFilm[] = [
	// 0 — « Et Enzo, dans tout ça ? » : sa silhouette
	{l: 94, cam: {pos: [0, 0, 0], vise: [0, 0, -1], fov: 40}, decor: () => null, insert: (dt) => (<Plein fond="#2a1e5a">
		<g transform={`translate(${1500 - Math.min(1, dt * 3) * 80} 560)`} fill="#0d0a18"><ellipse cx={0} cy={-300} rx={130} ry={150} /><path d="M -330 -120 q 330 -90 660 0 l 40 560 h -740 z" /><rect x={-410} y={-120} width={130} height={360} rx={60} /><rect x={280} y={-120} width={130} height={360} rx={60} /></g>
		<g fill="#ff2a2a"><ellipse cx={1450 - Math.min(1, dt * 3) * 80} cy={260} rx={22} ry={12} /><ellipse cx={1530 - Math.min(1, dt * 3) * 80} cy={260} rx={22} ry={12} /></g>
		<g transform={`translate(700 420) scale(${pop(Math.max(0, dt - 0.2))}) rotate(-5)`}><Texte x={0} y={0} t="ET ENZO ?" s={230} c="#ffcc00" /></g></Plein>)},
	// 1 — « Enzo ne dort plus. » : chez lui, de nuit, les yeux grands ouverts
	{l: 95, cam: {pos: [EX - 0.6, 2.8, 3.4], vise: [EX - 2.6, 1.7, -3], fov: 40, avance: 0.03}, decor: () => <ChambreEnzo />,
		acteurs: (dt) => [enzo({pos: [EX - 1.3, 1.65, -3.0], couche: -90, s: 0.9, peau: PEAU_FATIGUE, tour: 0.5, yeux: "surpris", bouche: "ligne", regard: [Math.sin(dt * 3) * 6, 3]})],
		insert: (dt) => <><Nuit force={0.62} /><svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}}><g transform={`translate(1560 900) scale(${pop(dt)})`}><rect x={-170} y={-80} width={340} height={160} rx={24} fill="#12162a" stroke={ENCRE} strokeWidth={10} /><text y={40} textAnchor="middle" fontSize={110} fill="#4dff88" style={{fontFamily: "Outfit", fontWeight: 900}}>{dt % 1 < 0.6 ? "3:12" : "3 12"}</text></g></svg></>},
	// 2 — « Enzo fait deux cents pompes tous les matins depuis la sixième. » : de profil, le corps monte et descend
	{l: 96, cam: {pos: [EX + 0.6, 2.0, 9.5], vise: [EX + 0.6, 1.6, -2], fov: 38, avance: 0.03}, decor: () => <ChambreEnzo />,
		acteurs: (dt) => {const h = (Math.sin(dt * 9) + 1) / 2; return [enzo({pos: [EX - 0.8, 0.35 + h * 0.7, -0.4], couche: 90, tour: 0.5, yeux: "colere", bouche: "dents",
			pose: {brasDevant: [90 - (1 - h) * 38, 90], brasFond: [90 - (1 - h) * 38, 90], mainDevant: "poing", mainFond: "poing", jambeDevant: [0, 0], jambeFond: [0, 0]}})];},
		insert: (dt) => <svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}}><g transform="translate(300 190)"><rect x={-190} y={-110} width={380} height={220} rx={30} fill="#12162a" stroke={ENCRE} strokeWidth={12} /><text y={56} textAnchor="middle" fontSize={170} fill="#4dff88" style={{fontFamily: "Outfit", fontWeight: 900}}>{Math.min(200, Math.floor(dt * 70))}</text></g></svg>},
	// 3 — « Et il vient de se faire doubler par une crevette. » : insert
	{l: 96, mot: "Et", cam: {pos: [0, 0, 0], vise: [0, 0, -1], fov: 40}, decor: () => null, insert: (dt) => (<Plein fond="#ff5c8a">
		<g transform="translate(260 640)" stroke={ENCRE} strokeWidth={10} strokeLinecap="round"><rect x={-40} y={-90} width={30} height={180} rx={10} fill="#8a8f9a" /><rect x={170} y={-90} width={30} height={180} rx={10} fill="#8a8f9a" /><line x1={-10} x2={170} y1={0} y2={0} strokeWidth={22} stroke="#5a5f6a" /></g>
		<g transform={`translate(${-300 + Math.min(1, dt / 0.9) * 1500} 560) scale(0.9)`}>{crevette}</g>
		{[0, 1, 2, 3].map((i) => <line key={i} x1={-100 + Math.min(1, dt / 0.9) * 1500 - 200 - i * 90} x2={-100 + Math.min(1, dt / 0.9) * 1500 - 360 - i * 90} y1={440 + i * 90} y2={440 + i * 90} stroke="#fff" strokeWidth={14} strokeLinecap="round" />)}
		<g transform={`translate(960 190) scale(${pop(Math.max(0, dt - 0.5))})`}><Texte x={0} y={0} t="DOUBLÉ !" s={190} c="#ffcc00" /></g></Plein>)},
	// 4 — « Alors un soir, il sonne chez toi. »
	{l: 97, cam: {pos: [MX + 1, 2.6, 17], vise: [MX + 0.2, 3.6, 0], fov: 40, avance: 0.03}, decor: maison,
		acteurs: (dt) => [enzo({pos: [MX + 0.4, 0, 4.0], tour: 0.2, yeux: "ouvert", bouche: "ligne", ...jouer([{t: 0, pose: CROISES}, {t: 0.5, pose: {brasDevant: [90, 110], mainDevant: "index"}}, {t: 0.7, pose: {brasDevant: [96, 116], mainDevant: "index"}}], dt)})],
		insert: () => <Nuit force={0.6} />},
	// 5 — « Avec un sac de couchage. »
	{l: 97, mot: "Avec", cam: {pos: [MX + 1, 1.9, 11], vise: [MX + 0.6, 2.5, 4], fov: 38, avance: 0.03}, decor: maison,
		objets: () => <group position={[MX - 0.5, 1.6, 3.5]} rotation={[0, 0, 1.25]}><C p={[0, 0, 0]} r={0.25} h={1.2} c="#3f8fe0" n={16} /><C p={[0, 0.6, 0]} r={0.27} h={0.08} c="#1f3fb0" n={16} /><C p={[0, -0.6, 0]} r={0.27} h={0.08} c="#1f3fb0" n={16} /></group>,
		acteurs: (dt) => [enzo({pos: [MX + 0.4, 0, 4.0], tour: 0.3, yeux: "content", bouche: "dents", ...jouer([{t: 0, pose: {brasDevant: [-14, 20]}}, {t: 0.4, pose: {brasDevant: [-30, 30], mainDevant: "poing"}}], dt)})],
		insert: () => <Nuit force={0.6} />},
	// 6 — « Ta sœur m'a tout expliqué. »
	{l: 98, cam: CAMC, decor: couloir(false), acteurs: (dt) => [enzo({pos: [KX - 0.3, 0, -3.0], tour: 0.4, parle: true, yeux: "ouvert", ...jouer([{t: 0, pose: CROISES}, {t: 0.5, pose: HANCHES}], dt)})]},
	// 7 — « Le secret, c'est ta chambre. »
	{l: 98, mot: "Le", cam: CAMC, decor: couloir(false), acteurs: (dt) => [enzo({pos: [KX - 0.3, 0, -3.0], tour: 0.4, parle: true, yeux: "content", bouche: "dents", ...jouer([{t: 0, pose: HANCHES}, {t: 0.2, pose: {...POINTE, brasDevant: [-150, -172]}}], dt)})]},
	// 8 — « Je dors ici. »
	{l: 98, mot: "Je", cam: gros(KX - 0.3, -3.0, 0.2, 1.05), decor: couloir(false), acteurs: (dt) => [enzo({pos: [KX - 0.3, 0, -3.0], tour: 0.2, parle: true, yeux: "content", ...jouer([{t: 0, pose: CROISES}, {t: 0.3, pose: {brasDevant: [60, 96], mainDevant: "index"}}], dt)})]},
	// 9 — « Elle m'a pris dix euros. » : le billet dans la main de Lina
	{l: 98, mot: "Elle", cam: {pos: [0, 0, 0], vise: [0, 0, -1], fov: 40}, decor: () => null, insert: (dt) => (<Plein fond="#2fb7a6">
		<g transform={`translate(960 520) scale(${pop(dt)}) rotate(${-6 + Math.sin(dt * 5) * 2})`}><rect x={-420} y={-210} width={840} height={420} rx={26} fill="#a8e0a0" stroke={ENCRE} strokeWidth={14} /><rect x={-380} y={-170} width={760} height={340} rx={14} fill="none" stroke="#3f8f4a" strokeWidth={8} strokeDasharray="22 12" />
			<circle cx={-250} cy={0} r={90} fill="#8fd08a" stroke="#3f8f4a" strokeWidth={8} /><Texte x={90} y={70} t="10 €" s={230} c="#1f6b30" trait={0} /></g>
		<g transform={`translate(1100 880) scale(${pop(Math.max(0, dt - 0.4))})`}><ellipse cx={0} cy={0} rx={130} ry={70} fill="#ffe0c2" stroke={ENCRE} strokeWidth={10} />{[-70, -25, 25, 70].map((x) => <rect key={x} x={x - 14} y={-130} width={28} height={110} rx={14} fill="#ffe0c2" stroke={ENCRE} strokeWidth={8} />)}</g></Plein>)},
	// 10 — « Tu essaies de le prévenir. » : tu lèves les mains, Enzo avance
	{l: 99, cam: CAMC, decor: couloir(false),
		acteurs: (dt) => [toi({pos: [KX + 1.7, 0, -6.4], tour: 0.2, yeux: "surpris", bouche: "o", ...jouer([{t: 0, pose: HANCHES}, {t: 0.3, pose: {brasDevant: [60, 100], brasFond: [-60, -100], mainDevant: "ouverte", mainFond: "ouverte"}}], dt)}), enzo({pos: [KX - 0.3, 0, -2.6 - dt * 0.5], tour: 0.3, yeux: "content", bouche: "dents", pose: CROISES})]},
	// 11 — « Il te pousse. » : tu recules
	{l: 99, mot: "Il", cam: CAMC, decor: couloir(false),
		acteurs: (dt) => [toi({pos: [KX + 1.7 + elan(dt / 0.5) * 0.6, 0, -6.4 - elan(dt / 0.5) * 1.6], tour: 0.3, yeux: "surpris", bouche: "o", pose: {...SURSAUT, buste: -12}}), enzo({pos: [KX - 0.3, 0, -4.6 - elan(dt / 0.5) * 1.8], tour: 0.3, yeux: "colere", bouche: "dents", pose: {...POUSSE, buste: 14}})]},
	// 12 — « Il entre. » : il franchit la porte
	{l: 99, mot: "Il", occ: 2, cam: CAMC, decor: couloir(true),
		acteurs: (dt) => [toi({pos: [KX - 1.8, 0, -8.8], tour: 0.2, yeux: "surpris", bouche: "o", pose: PANIQUE}), enzo({pos: [KX - 0.3, 0, -6.4 - dt * 4.4], tour: 0.8, marche: 8, yeux: "content", bouche: "dents", pose: {...CROISES, brasDevant: [-10, 10]}})]},
	// 13 — « Il fait un pas. » : gros plan d'UNE basket qui se pose sur la moquette, petit nuage
	{l: 100, cam: {pos: [CX + 2.6, 0.9, 0.6], vise: [CX - 0.2, 0.5, -1.6], fov: 34, avance: 0.02}, decor: chambre(100),
		objets: (dt) => <><Basket p={[CX - 0.6, 1.5 * (1 - elan(Math.min(1, dt / 0.42))), -1.6]} rot={[0, -0.25, 0.1 * (1 - elan(Math.min(1, dt / 0.42)))]} />{dt > 0.4 && <Poussiere p={[CX - 0.3, 0, -1.4]} t={dt - 0.4} s={0.35} />}</>},
	// 14 — « Un seul. » : son visage change
	{l: 101, cam: gros(CX - 1, -1, 0.3, 0.95), decor: chambre(100), acteurs: (dt) => [enzo({pos: [CX - 1, 0, -1], tour: 0.2, yeux: "surpris", bouche: "o", ...jouer([{t: 0, pose: {}, yeux: "ouvert", bouche: "dents"}, {t: 0.2, pose: {tete: -4}, yeux: "surpris", bouche: "o"}], dt)})]},
	// 15 — « Et Enzo découvre ta moquette. » : il s'écrase à plat ventre, bras en croix, nuage de poussière
	{l: 102, cam: {pos: [CX + 1.2, 2.0, 4.2], vise: [CX - 2.8, 0.8, -1.0], fov: 42, avance: 0.02}, decor: chambre(100), objets: (dt) => dt > 0.62 ? <Poussiere p={[CX - 1.2, 0, -1.0]} t={dt - 0.62} s={0.6} /> : null,
		acteurs: (dt) => {const k = dt < 0.3 ? 0 : elan((dt - 0.3) / 0.45); return [enzo({pos: [CX - 3.4, 0.35 * Math.min(1, k), -1.0], couche: 90 * Math.min(1.05, k), tour: 0.5, yeux: dt > 0.7 ? "surpris" : "ouvert", bouche: dt > 0.7 ? "o" : "dents", pose: k < 0.6 ? SURSAUT : ECROUTE})];}},
	// 16 — « De très près. » : une tête posée de biais contre le sol, joue écrasée par la moquette
	{l: 102, mot: "très", cam: CAMT, decor: chambre(100), acteurs: (dt) => [teteSol("surpris", dt)], insert: () => <Moquette />},
	// 17 — « Il ne peut plus lever un doigt. » : à plat ventre, bras en croix
	{l: 103, cam: {pos: [CX + 1.2, 2.2, 4.2], vise: [CX - 2.8, 0.7, -1.0], fov: 42, avance: 0.02}, decor: chambre(100),
		acteurs: () => [enzo({pos: [CX - 3.4, 0.35, -1.0], couche: 90, tour: 0.5, yeux: "surpris", bouche: "ligne", pose: ECROUTE})]},
	// 18 — « Même pas un sourcil. »
	{l: 103, mot: "Même", cam: CAMT, decor: chambre(100), acteurs: (dt) => [teteSol("triste", dt, Math.round(Math.sin(dt * 2)) * 6)], insert: () => <Moquette />},
	// 19 à 23 — « je… crois… que… j'ai… compris. » : les mots s'affichent un par un
	...(["JE…", "CROIS…", "QUE…", "J'AI…", "COMPRIS."] as const).map((m, i): PlanFilm => ({l: 103, mot: ["je", "crois", "que", "j'ai", "compris"][i], cam: CAMT, decor: chambre(100),
		acteurs: (dt) => [teteSol("triste", dt, Math.sin(dt * 3) * 4, true)],
		insert: (dt) => <><Moquette /><svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}}><g transform="translate(960 930)"><Texte x={0} y={0} t={["JE…", "CROIS…", "QUE…", "J'AI…", "COMPRIS."].slice(0, i + 1).join(" ")} s={i < 3 ? 130 : 96} c={i === 4 ? "#ffcc00" : "#fff"} trait={18} /></g></svg></>})),
	// 24 — « Tu le ramasses avec deux doigts… »
	{l: 104, cam: {pos: [CX + 2, 2.8, 9], vise: [CX - 1, 2.0, -1.4], fov: 40, avance: 0.02}, decor: chambre(100),
		acteurs: (dt) => [enzo({pos: [CX + 0.2, 0.35 + elan(dt / 0.6) * 1.6, -1.0], couche: 90, s: 0.9, tour: 0.5, yeux: "triste", bouche: "ligne", pose: {}}), toi({pos: [CX - 1.4, 0, -1.4], tour: 0.5, yeux: "blase", bouche: "malin", ...jouer([{t: 0, pose: HANCHES}, {t: 0.2, pose: BOUT_DES_DOIGTS}, {t: 0.6, pose: {brasDevant: [58, 100], mainDevant: "index"}}], dt)})]},
	// 25 — « … et tu le poses dans le couloir. »
	{l: 104, mot: "poses", cam: CAMC, decor: couloir(false),
		acteurs: (dt) => [enzo({pos: [KX + 0.6, 0.35 + (1 - elan(dt / 0.6)) * 1.6, -3.4], couche: 90, s: 0.9, tour: 0.5, yeux: "triste", bouche: "ligne", pose: {}}), toi({pos: [KX - 0.8, 0, -4.2], tour: 0.5, yeux: "blase", bouche: "malin", ...jouer([{t: 0, pose: {brasDevant: [58, 100], mainDevant: "index"}}, {t: 0.7, pose: HANCHES}], dt)})]},
	// 26 — « Lina passe la tête par sa porte. »
	{l: 105, cam: {pos: [KX + 3, 2.8, 3], vise: [KX - 4.5, 2.8, -6], fov: 42, avance: 0.03}, decor: couloir(false),
		acteurs: (dt) => [enzo({pos: [KX + 0.6, 0.35, -2.0], couche: 90, s: 0.9, tour: 0.5, yeux: "triste", bouche: "ligne", pose: {}}), linaTete("linaTete", {yeux: "ouvert", bouche: "malin", rot: -8 + Math.sin(dt * 3) * 2}),
			toi({pos: [KX - 0.6, 0, -3.0], tour: 0.4, gauche: true, yeux: "blase", bouche: "ligne", ...jouer([{t: 0, pose: HANCHES}, {t: 0.8, pose: {...HANCHES, tete: 6}}], dt)})]},
	// 27 — « Ça, c'était l'essai gratuit. »
	{l: 105, mot: "Ça", cam: {pos: [KX - 0.4, 3.0, 0.5], vise: [KX - 4.4, 3.0, -7], fov: 30, flou: 4, avance: 0.03}, decor: couloir(false),
		acteurs: (dt) => [linaTete("linaTete2", {yeux: "content", bouche: "malin", parle: true, rot: -8 + Math.sin(dt * 5) * 3})]},
	// 28 — « L'abonnement, c'est trente euros par mois. »
	{l: 105, mot: "L'abonnement", cam: {pos: [0, 0, 0], vise: [0, 0, -1], fov: 40}, decor: () => null, insert: (dt) => (<Plein fond="#b06cff">
		<g transform={`translate(960 520) scale(${pop(dt)}) rotate(-3)`}><rect x={-640} y={-300} width={1280} height={600} rx={50} fill="#fff8e4" stroke={ENCRE} strokeWidth={16} />
			<Texte x={0} y={-110} t="ABONNEMENT" s={160} c="#141018" trait={0} />
			<g transform={`scale(${pop(Math.max(0, dt - 0.5))})`}><Texte x={0} y={120} t="30 € / MOIS" s={200} c="#e8343a" trait={0} /></g></g></Plein>)},
];
void B; void S; void R; void MONTRE; void Etiquette; void Grand; void mot; void ({} as V3);
