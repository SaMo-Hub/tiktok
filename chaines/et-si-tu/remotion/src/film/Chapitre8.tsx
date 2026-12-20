// CHAPITRE 8 « La batterie » (lignes 106 à 119) — mis en scène le 15/12/2026 dans le nouveau monde (gabarit : Chapitre1.tsx).
import React from "react";
import {CHAUFFEUR2, PEAU} from "../plat/Troupe2D";
import {Heros} from "../plat/Heros";
import {Acteur, Cam, V3, passagersBus, projeter} from "./Scene";
import {Bus, COLLEGE_X as X, CollegeJV, Soleil} from "./Monde";
import {eleve} from "./Univers";
import {ENCRE, Etiquette, Texte, police, pop} from "./Ch1";
import {BOUT_DES_DOIGTS, CROISES, HANCHES, HAUSSE, LEVE, MENTON, MONTRE, POINTE, POINTE_HAUT, POING_LEVE, SURSAUT, elan, jouer as J} from "./Anim";
import {PlanFilm, gros, moyen} from "./Chapitre1";
import {RouteCoulee, SKI_X, ROUTE_X, SALON_X, SalonChalet, StationDeSki} from "./lieux/Ailleurs";
import {SALON, Salon} from "./lieux/Maison";
import {B, R} from "./lieux/Outils";
import {Batterie, Brique, Crepuscule, Neige, Tartiflette, VAL, Valise, Voile, enzo, fig, lina, mont, pleinPlan, toi} from "./Aides8910";

const CH = SALON_X, SX = SALON[0];
const CAM_BOULE: Cam = {pos: [SKI_X + 2, 2, 28], vise: [SKI_X + 5, 14, 4], fov: 46, avance: 0};
const clg = () => <><Soleil cible={[X, 0, -10]} /><CollegeJV /></>;
const ski = () => <StationDeSki />;
const chalet = () => <SalonChalet />;
const route = () => <RouteCoulee coulee={0} />;
const salon = () => <Salon />;
const PLACE: V3 = [X + 38, 0, 7.4];
const busPlace = (porte = 0) => <Bus p={PLACE} passagers={false} porte={porte} />;
const camLina: Cam = {pos: [SX + 1.6, 1.8, 6.5], vise: [SX + 1.6, 2.4, 1], fov: 38};
const BOARD: V3 = [SX + 4.0, 0, -0.8];
const TX = CH + 9.5, TZ = 11.5; // toi, près de la grande table du chalet
const camTable: Cam = {pos: [CH + 9, 2.6, 19], vise: [CH + 12, 2.8, 7], fov: 40};

// ---------------------------------------------------------------- le car porté sur la route de montagne
const XR = ROUTE_X - 110;
const porteBus = (dt: number) => ({p: [XR - 0.5, 1.8 + Math.abs(Math.sin(dt * 8.5)) * 0.12, 6] as V3, rot: [0, 180 + Math.sin(dt * 1.5) * 9, -2 + Math.sin(dt * 4.25) * 0.8] as V3});
const portage = (cam: Cam): Omit<PlanFilm, "l"> => ({cam, decor: route, dx: (dt) => -dt * 4.2,
	acteurs: (dt) => [toi({pos: [XR, 0, 7.6], gauche: true, marche: 8.5, yeux: "blase", bouche: "malin", pose: LEVE, tour: 0.8}),
		...passagersBus(porteBus(dt).p, porteBus(dt).rot, -1, (i) => (i === 6 ? CHAUFFEUR2 : eleve(i + 3)), (i) => (i === 6 ? {yeux: "content", bouche: "o", rot: 14 + Math.sin(dt * 3) * 3, tour: 0.3} : {yeux: i % 2 ? "surpris" : "ouvert", bouche: i % 2 ? "o" : "sourire"}))],
	objets: (dt) => <Bus p={[porteBus(dt).p[0] - dt * 4.2, porteBus(dt).p[1], 6]} rot={porteBus(dt).rot} passagers={false} />});
const tourValises = (dt: number, x: number, z: number, n = 40) => <>{Array.from({length: n}, (_, i) => {const r = Math.floor(i / 5), c = i % 5;
	return <Valise key={i} p={[x + (c - 2) * 1.15 + Math.sin(dt * 3 + r) * 0.06 * r, 3.4 + r * 0.85, z - 0.3]} c={VAL[(i * 3) % 8]} rot={[0, 0, Math.sin(dt * 3 + i) * 0.04]} />;})}</>;

// ---------------------------------------------------------------- inserts
const CarteKm = (dt: number) => {const p = Math.min(1, dt * 1.3); return (<g stroke={ENCRE} strokeWidth={9} strokeLinejoin="round">
	<g transform="translate(330 700)"><rect x={-90} y={-110} width={180} height={130} fill="#ffcc00" /><polygon points="-115,-110 0,-205 115,-110" fill="#e8343a" /><rect x={-24} y={-50} width={48} height={70} fill="#8a5430" /></g>
	<g transform="translate(1570 720)"><polygon points="-270,0 0,-430 270,0" fill="#8a99b8" /><polygon points="-72,-290 0,-430 72,-290 34,-312 0,-278 -34,-308" fill="#ffffff" /></g>
	<path d="M 430 690 Q 950 250 1290 690" fill="none" stroke="#e8343a" strokeWidth={20} strokeLinecap="round" pathLength={1} strokeDasharray={`${p} 2`} />
	<g transform={`translate(${430 + (1290 - 430) * p} ${690 - 440 * 4 * p * (1 - p)}) `}><rect x={-60} y={-40} width={120} height={50} rx={14} fill="#ffcc00" /><circle cx={-34} cy={14} r={16} fill={ENCRE} /><circle cx={34} cy={14} r={16} fill={ENCRE} /></g>
	<g transform={`translate(960 930) scale(${pop(Math.max(0, dt - 0.5))})`}><Texte x={0} y={0} t="800 KM" s={230} c="#ffcc00" /></g></g>);};
const ASTRO = {peau: PEAU, haut: "#2f3a5e", hautType: "veste" as const, bas: "#3a3d48", chaussures: "#2b2b33", cheveux: "#eceef4", coiffure: "couronne" as const, lunettes: "#3a3d48", moustache: "#eceef4"};
const Orbite = (dt: number, label: boolean) => {const a = dt * 1.6 + 3.6, bx = 960 + Math.cos(a) * 640, by = 560 + Math.sin(a) * 250, R = label ? 58 : 50;
	return (<g stroke={ENCRE} strokeWidth={8}>
		{Array.from({length: 60}, (_, i) => <circle key={i} cx={(i * 337) % 1920} cy={(i * 191) % 800} r={2 + (i % 3)} fill="#fff" stroke="none" opacity={0.5 + 0.5 * Math.abs(Math.sin(dt * 3 + i))} />)}
		<circle cx={960} cy={1290} r={520} fill="#2f8fe0" /><path d="M 700 880 q 80 -40 160 -10 q 60 30 20 70 q -100 20 -180 -60 Z M 1060 850 q 120 -30 200 30 q -40 50 -140 40 Z" fill="#58b84a" stroke="none" />
		<ellipse cx={960} cy={560} rx={640} ry={250} fill="none" stroke="#ffffff" strokeWidth={5} strokeDasharray="22 18" />
		{Array.from({length: 9}, (_, k) => {const aa = a - (k + 1) * 0.13; return <circle key={k} cx={960 + Math.cos(aa) * 640} cy={560 + Math.sin(aa) * 250} r={R * (0.85 - k * 0.09)} fill="#ffffff" stroke="none" opacity={0.7 - k * 0.07} />;})}
		<circle cx={bx} cy={by} r={R} fill="#ffffff" />
		<g stroke="#c9d4ea" strokeLinecap="round"><line x1={470} y1={640} x2={780} y2={420} strokeWidth={64} /><line x1={780} y1={420} x2={900} y2={335} strokeWidth={92} /><line x1={440} y1={660} x2={500} y2={618} strokeWidth={80} stroke="#8a99b8" /><line x1={780} y1={720} x2={640} y2={560} strokeWidth={14} stroke="#8a99b8" /></g>
		<Heros {...ASTRO} x={330} y={1060} s={1.12} tour={0.85} yeux="ouvert" bouche="o" ombre ombreDure pose={{brasDevant: [64, 124], brasFond: [50, 110], mainDevant: "ouverte", mainFond: "ouverte", buste: 6, tete: -6}} />
		{label && <g transform={`translate(${Math.min(1480, Math.max(480, bx))} ${by - 130}) scale(${pop(dt)})`}><rect x={-420} y={-66} width={840} height={132} rx={30} fill="#ffcc00" /><Texte x={0} y={34} t="JEAN-MICHEL" s={96} c={ENCRE} trait={0} /></g>}</g>);};
const Chrono = (dt: number) => (<g stroke={ENCRE} strokeWidth={14} strokeLinecap="round"><rect x={900} y={90} width={120} height={70} rx={14} fill="#ffcc00" /><circle cx={960} cy={470} r={290} fill="#ffffff" />
	{Array.from({length: 12}, (_, i) => <line key={i} x1={960 + Math.sin((i * Math.PI) / 6) * 240} y1={470 - Math.cos((i * Math.PI) / 6) * 240} x2={960 + Math.sin((i * Math.PI) / 6) * 270} y2={470 - Math.cos((i * Math.PI) / 6) * 270} strokeWidth={12} />)}
	<g transform={`rotate(${dt * 420} 960 470)`}><line x1={960} y1={470} x2={960} y2={250} stroke="#e8343a" /></g><circle cx={960} cy={470} r={20} fill={ENCRE} />
	<g transform={`translate(960 900) scale(${pop(Math.max(0, dt - 0.3))})`}><Texte x={0} y={0} t="4 MIN" s={250} c="#ffcc00" /></g></g>);
const Interdits = (dt: number) => (<g stroke={ENCRE} strokeWidth={10}>{[0, 1].map((k) => (<g key={k} transform={`translate(${620 + k * 680} 520) scale(${pop(Math.max(0, dt - 0.1 - k * 0.3))})`}><circle r={290} fill="#ffffff" stroke="#e8343a" strokeWidth={44} />
		{k === 0 ? <g stroke={ENCRE}><rect x={-130} y={-120} width={260} height={210} rx={30} fill="#c98a50" /><path d="M -60 -120 v -50 h 120 v 50" fill="none" strokeWidth={22} /></g> : <g><rect x={-190} y={-100} width={380} height={170} rx={34} fill="#ffcf2e" /><rect x={-150} y={-70} width={90} height={60} fill="#9ad6f7" /><rect x={-30} y={-70} width={90} height={60} fill="#9ad6f7" /><circle cx={-110} cy={80} r={34} fill={ENCRE} /><circle cx={110} cy={80} r={34} fill={ENCRE} /></g>}
		<line x1={-205} y1={205} x2={205} y2={-205} stroke="#e8343a" strokeWidth={44} /></g>))}</g>);
const Tableau = (txt: string, dt: number, ico: React.ReactNode) => (<g>
	<rect x={80} y={80} width={1760} height={920} rx={30} fill="#fbf9f1" stroke="#8a5a34" strokeWidth={26} />
	<g transform={`translate(960 780) scale(${pop(dt)})`}><text textAnchor="middle" fontSize={124} fill="#1d2a9c" {...police}>{txt}</text></g>{ico}</g>);
const Branche = (dt: number) => (<g stroke={ENCRE} strokeWidth={12} strokeLinecap="round"><path d="M 420 360 H 640" fill="none" strokeWidth={28} stroke="#555" /><path d="M 330 360 H 400" fill="none" strokeWidth={28} stroke="#555" /><rect x={640} y={310} width={110} height={100} rx={14} fill="#ffcc00" /><rect x={160} y={300} width={170} height={120} rx={22} fill="#e8d8b4" /><line x1={200} y1={340} x2={200} y2={380} /><line x1={290} y1={340} x2={290} y2={380} />
	<g transform={`translate(1250 360) scale(${pop(Math.max(0, dt - 0.4))})`}><Batterie x={0} y={0} niveau={1 - Math.min(1, dt / 1.2) * 0.9} s={0.8} /></g></g>);

// ---------------------------------------------------------------- les plans
export const CHAPITRE8: PlanFilm[] = [
	// 106 — « Mais ta force a un défaut. Et tu le découvres le pire jour possible. »
	{l: 106, cam: moyen(X + 14, 10, 0.15), decor: clg, objets: () => busPlace(),
		acteurs: (dt) => [toi({pos: [X + 14, 0, 10], ...J([{t: 0, pose: {}, yeux: "blase", bouche: "ligne"}, {t: 0.3, pose: HANCHES, yeux: "content", bouche: "malin"}, {t: 1.5, pose: {...HANCHES, tete: -7}}], dt), tour: 0.3})]},
	pleinPlan(106, "#1e6fe0", (dt) => (<g><g opacity={Math.sin(dt * 14) > -0.4 ? 1 : 0.6}><Batterie x={900} y={540} niveau={1} s={1.7} /></g>
		<g transform={`translate(1450 330) scale(${pop(Math.max(0, dt - 0.45))}) rotate(10)`}><Texte x={0} y={0} t="?" s={420} c="#ffcc00" /></g></g>), "découvres"),
	// 107 — « Lundi, départ en classe de neige. Cinq jours. À huit cents kilomètres de ta chambre. »
	{l: 107, cam: {pos: [X + 32, 1.5, 21], vise: [X + 36, 2.4, 11.5], fov: 42, avance: 0.03}, decor: clg, objets: () => <>{busPlace(1)}{[0, 1, 2, 3, 4, 5].map((i) => <Valise key={i} p={[X + 24 + (i % 3) * 1.3, 0, 14.5 + Math.floor(i / 3) * 0.9]} c={VAL[i * 2 % 8]} rot={[0, i * 0.3, 0]} />)}</>,
		acteurs: (dt) => [0, 1, 2, 3, 4].map((i) => fig(i + 3, {pos: [X + 31 + dt * 2.2 - i * 2.6, 0, 11.5 + (i % 2) * 1.2], tour: 0.85, marche: 8.5, yeux: "ouvert", bouche: "sourire"})),
		insert: (dt) => <Etiquette x={430} y={170} t="LUNDI" fond="#e8343a" dt={dt} l={540} />},
	{l: 107, mot: "Cinq", cam: {pos: [X + 49, 1.5, 19], vise: [X + 47.5, 2.2, 11], fov: 42}, decor: clg, objets: (dt) => <>{busPlace(1)}{[0, 1, 2, 3].map((i) => <Valise key={i} p={[X + 50.4 - dt * 2.2 - i * 1.9, 0, 12.6 + (i % 2) * 1.2]} c={VAL[i * 3 % 8]} s={[1.1, 0.8, 0.45]} />)}</>,
		acteurs: (dt) => [0, 1, 2, 3].map((i) => fig(i + 6, {pos: [X + 52 - dt * 2.2 - i * 1.9, 0, 11.4 + (i % 2) * 1.2], tour: 0.85, gauche: true, marche: 8.5, yeux: "ouvert", bouche: i % 2 ? "ligne" : "sourire", pose: {brasDevant: [30, 70], mainDevant: "poing"}}))},
	pleinPlan(107, "#bfe6ff", CarteKm, "huit"),
	// 108 — « Le premier jour, tout va bien. Tu portes les valises… Et le car, dans les virages… »
	{l: 108, cam: moyen(SKI_X - 6, 14, 0.2), decor: ski, dx: (dt) => dt * 3.2,
		acteurs: () => [toi({pos: [SKI_X - 6, 0, 14], tour: 0.85, marche: 8.5, yeux: "content", bouche: "sourire"}), mont(3, {pos: [SKI_X - 10, 0, 15.4], tour: 0.85, marche: 8.5, yeux: "ouvert", bouche: "sourire"}), mont(4, {pos: [SKI_X - 2.6, 0, 16], tour: 0.85, marche: 8.5, yeux: "ouvert", bouche: "ligne"})]},
	{l: 108, mot: "portes", cam: {pos: [SKI_X - 2, 2.2, 22], vise: [SKI_X - 2, 5.0, 13], fov: 48, avance: 0}, decor: ski, objets: (dt) => tourValises(dt, SKI_X - 2, 13),
		acteurs: (dt) => [toi({pos: [SKI_X - 2, 0, 13], tour: 0.15, ...J([{t: 0, pose: {...LEVE, brasDevant: [-150, -170]}, yeux: "blase", bouche: "ligne"}, {t: 0.4, pose: LEVE, yeux: "content", bouche: "malin"}], dt)})]},
	{l: 108, mot: "toute", cam: {pos: [SKI_X - 2, 1.0, 19], vise: [SKI_X - 2, 5.8, 13], fov: 52, avance: 0.1}, decor: ski, objets: (dt) => tourValises(dt, SKI_X - 2, 13),
		acteurs: (dt) => [toi({pos: [SKI_X - 2, 0, 13], tour: 0.15, pose: {...LEVE, saut: Math.sin(dt * 6) * 3}, yeux: "blase", bouche: "malin"})]},
	{l: 108, mot: "car", ...portage({pos: [XR - 1, 1.4, 25], vise: [XR - 2, 4.4, 6], fov: 42, avance: 0})},
	{l: 108, mot: "chauffeur", ...portage({pos: [XR - 7.2, 6.2, 16], vise: [XR - 7.2, 6.1, 8.75], fov: 26, flou: 5, avance: 0}),
		insert: (dt) => <g><Etiquette x={1450} y={230} t="ZZZ" fond="#ffffff" c={ENCRE} dt={Math.max(0, dt - 0.2)} l={360} /></g>},
	// 109 — « Le soir, tu lances une boule de neige. Elle n'est jamais retombée. Les astronomes l'ont appelée Jean-Michel. »
	{l: 109, cam: {pos: [SKI_X, 1.4, 20], vise: [SKI_X + 1, 3.6, 12], fov: 44, avance: 0}, decor: ski,
		objets: (dt) => {const u = Math.max(0, dt - 0.55); return <Neige p={dt < 0.55 ? [SKI_X - 1.2, 2.6, 14.2] : [SKI_X - 1.2 + u * 7, 2.6 + u * 14, 14.2 - u * 4]} r={0.25} />;},
		acteurs: (dt) => [toi({pos: [SKI_X - 3, 0, 14], tour: 0.6, ...J([{t: 0, pose: {brasDevant: [-100, -150], buste: -8}, yeux: "blase", bouche: "ligne"}, {t: 0.5, d: 0.2, pose: {...POINTE_HAUT, buste: 8}, yeux: "content", bouche: "malin"}], dt)})],
		insert: () => <Crepuscule />},
	{l: 109, mot: "Elle", cam: CAM_BOULE, decor: ski,
		insert: (dt) => (<><Crepuscule k={1.5} /><svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}}>{Array.from({length: 40}, (_, i) => <circle key={i} cx={(i * 389) % 1920} cy={(i * 131) % 420} r={2 + (i % 3)} fill="#fff" opacity={0.7 + 0.3 * Math.sin(dt * 4 + i)} />)}
			{/* la boule de neige et sa traînée : dessinées par-dessus le voile du soir (blanc pur, trait d'encre) */}
			{[5, 4, 3, 2, 1, 0].map((k) => {const d = Math.min(0.8, Math.max(0, dt - k * 0.16)), q = projeter(CAM_BOULE, [SKI_X + 3 + d * 3, 8 + d * d * 5 + d * 8, 20 - d * 14]), r = 46 - k * 6;
				return <g key={k} opacity={1 - k * 0.14}><circle cx={q.x} cy={q.y} r={r} fill="#ffffff" stroke={ENCRE} strokeWidth={k === 0 ? 7 : 5} />{k === 0 && <circle cx={q.x - r * 0.3} cy={q.y - r * 0.3} r={r * 0.22} fill="#cfe6ff" />}</g>;})}</svg></>)},
	pleinPlan(109, "#070a22", (dt) => Orbite(dt, false), "astronomes"),
	pleinPlan(109, "#070a22", (dt) => Orbite(dt + 0.6, true), "Jean"),
	// 110 — « Le deuxième jour, tu te sens bizarre. Tout léger. Quand tu éternues, tu recules de trois mètres. »
	{l: 110, cam: moyen(SKI_X, 14, 0.1), decor: ski, acteurs: (dt) => [toi({pos: [SKI_X, 0.6 + Math.sin(dt * 2.6) * 0.35, 14], tour: 0.4, yeux: "surpris", bouche: "o", pose: {brasDevant: [-30, 40 + Math.sin(dt * 2.6) * 14], brasFond: [30, -40 - Math.sin(dt * 2.6) * 14], jambeDevant: [10, -8], jambeFond: [-8, 6]}})]},
	{l: 110, mot: "Tout", cam: gros(SKI_X, 14, 0.2, 0.95), decor: ski, acteurs: (dt) => [toi({pos: [SKI_X, 0.4 + Math.sin(dt * 3) * 0.3, 14], tour: 0.3, yeux: "content", bouche: "sourire", pose: {tete: Math.sin(dt * 3) * 6}})]},
	{l: 110, mot: "Quand", cam: gros(SKI_X, 14, 0, 0.95), decor: ski, acteurs: (dt) => [toi({pos: [SKI_X, 0, 14], tour: 0.2, ...J([{t: 0, pose: {tete: -10, buste: -6}, yeux: "ouvert", bouche: "o"}, {t: 0.7, d: 0.15, pose: {tete: 16, buste: 12}, yeux: "content", bouche: "dents"}], dt)})],
		insert: (dt) => (dt > 0.75 ? <Etiquette x={1380} y={250} t="ATCHOUM !" fond="#ffcc00" c={ENCRE} dt={dt - 0.75} l={760} /> : null)},
	{l: 110, mot: "recules", cam: {pos: [SKI_X, 1.6, 24], vise: [SKI_X, 2.4, 14], fov: 42, avance: 0}, decor: ski,
		objets: (dt) => {const u = 1 - (1 - Math.min(1, dt / 1.1)) ** 3, x = SKI_X + 4 - 9 * u; return <>
			<B p={[(SKI_X + 4 + x) / 2, 0.07, 14.3]} s={[Math.max(0.1, SKI_X + 4 - x), 0.05, 0.9]} c="#9fb2cc" ombre={false} />
			{[0, 1, 2, 3].map((i) => <Neige key={i} p={[x + 1 + i * 0.9, 0.5 + i * 0.25, 14.4]} r={0.7 - i * 0.12} />)}</>;},
		acteurs: (dt) => {const u = 1 - (1 - Math.min(1, dt / 1.1)) ** 3; return [toi({pos: [SKI_X + 4 - 9 * u, 0, 14], tour: 0.8, yeux: "surpris", bouche: "o", pose: {...SURSAUT, buste: -12}})];}},
	// 111 — « Le troisième jour, tu fais un petit saut de joie devant la tartiflette. Tu redescends quatre minutes plus tard. Sur le toit du chalet d'à côté. »
	{l: 111, cam: camTable, decor: chalet, objets: (dt) => <Tartiflette p={[CH + 12.65, 1.55, 7]} t={dt} />,
		acteurs: (dt) => [toi({pos: [TX, 0, TZ], tour: 0.4, ...J([{t: 0, pose: {tete: 4}, yeux: "ouvert", bouche: "sourire"}, {t: 0.6, pose: {tete: -4, buste: 3}, yeux: "content", bouche: "sourire"}], dt)})]},
	{l: 111, mot: "saut", cam: camTable, decor: chalet, objets: (dt) => <Tartiflette p={[CH + 12.65, 1.55, 7]} t={dt} />,
		acteurs: (dt) => [toi({pos: [TX, Math.max(0, dt - 0.4) ** 2 * 26, TZ], tour: 0.4, ...J([{t: 0, pose: {jambeDevant: [-26, 40], jambeFond: [26, -40], buste: 6}, yeux: "content", bouche: "dents"}, {t: 0.3, d: 0.2, pose: LEVE}], dt)})]},
	pleinPlan(111, "#7a3fe0", Chrono, "quatre"),
	{l: 111, mot: "Sur", cam: {pos: [SKI_X + 7, 10, -1], vise: [SKI_X + 4, 13.6, -14.4], fov: 32, avance: 0}, decor: ski,
		acteurs: (dt) => [toi({pos: [SKI_X + 4, 13.4, -14.4], tour: 0.5, yeux: "blase", bouche: "ligne", pose: {jambeDevant: [84 + Math.sin(dt * 3) * 7, 2], jambeFond: [80 - Math.sin(dt * 3) * 7, 4], brasDevant: [20, 60], brasFond: [24, 50]}})]},
	// 112 — « Et le quatrième jour, au petit-déjeuner, tu n'arrives pas à ouvrir ta brique de jus d'orange. »
	{l: 112, cam: camTable, decor: chalet,
		acteurs: (dt) => [toi({pos: [TX, 0, TZ], tour: 0.4, ...J([{t: 0, pose: {...MONTRE, brasDevant: [40, 100]}, yeux: "ouvert", bouche: "sourire"}, {t: 1.0, pose: HAUSSE, yeux: "blase", bouche: "ligne"}], dt)})]},
	pleinPlan(112, "#2fb7a6", (dt) => <Brique dt={dt} tremble={0} />, "ouvrir"),
	// 113 — « Tu forces. Rien. Tu forces à deux mains. Rien. »
	{l: 113, cam: gros(TX, TZ, 0.2, 0.95), decor: chalet, acteurs: (dt) => [toi({pos: [TX + Math.sin(dt * 38) * 0.04, 0, TZ], tour: 0.3, yeux: "colere", bouche: "dents", pose: {tete: Math.sin(dt * 38) * 2}})],
		insert: (dt) => <Etiquette x={1450} y={250} t="NNGH !" fond="#ffffff" c={ENCRE} dt={Math.max(0, dt - 0.2)} l={520} />},
	pleinPlan(113, "#2fb7a6", (dt) => <><Brique dt={dt} tremble={7} mains /><g transform={`translate(960 1000) scale(${pop(Math.max(0, dt - 0.2))})`}><Texte x={0} y={0} t="RIEN." s={120} /></g></>, "Rien"),
	{l: 113, mot: "deux", cam: moyen(TX, TZ, 0.2), decor: chalet, acteurs: (dt) => [toi({pos: [TX + Math.sin(dt * 40) * 0.05, 0, TZ], tour: 0.3, yeux: "colere", bouche: "dents", pose: {brasDevant: [64, 110], brasFond: [-64, -110], mainDevant: "poing", mainFond: "poing", buste: 6 + Math.sin(dt * 40) * 2}})]},
	{l: 113, mot: "Rien", occ: 2, cam: gros(TX, TZ, -0.2, 0.9), decor: chalet, acteurs: (dt) => [toi({pos: [TX, 0, TZ], tour: 0.3, ...J([{t: 0, pose: {tete: -2}, yeux: "colere", bouche: "dents"}, {t: 0.3, pose: {tete: 14, buste: 6}, yeux: "blase", bouche: "ligne"}], dt)})]},
	// 114 — « Enzo te la prend. Il l'ouvre. Avec un seul doigt. En te regardant droit dans les yeux. »
	{l: 114, cam: moyen(TX + 0.5, TZ), decor: chalet, acteurs: (dt) => [toi({pos: [TX - 1.9, 0, TZ], tour: 0.5, ...J([{t: 0, pose: {...MONTRE, brasDevant: [50, 100]}, yeux: "blase", bouche: "ligne"}, {t: 0.7, pose: {brasDevant: [-8, 6]}}], dt)}),
		enzoA(dt)]},
	pleinPlan(114, "#2fb7a6", (dt) => <Brique dt={dt} doigt ouvert={dt > 0.35} mains={false} />, "Il"),
	{l: 114, mot: "regardant", cam: gros(TX, TZ, 0, 1.12), decor: chalet, acteurs: () => [enzoGros()],
		insert: (dt) => <svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}}>{Array.from({length: 12}, (_, i) => {const a = (dt * 1.4 + i * 0.09) % 1; return <ellipse key={i} cx={560 + i * 90 + Math.sin(i) * 30} cy={1080 - a * 520 * (0.6 + (i % 3) * 0.2)} rx={14} ry={24} fill="#ff9d2e" stroke={ENCRE} strokeWidth={5} />;})}</svg>},
	// 115 — « C'est le plus beau jour de sa vie. »
	{l: 115, cam: gros(TX, TZ, 0, 1.12), decor: chalet, acteurs: (dt) => [enzoGros({yeux: "content", bouche: "dents", pose: {tete: Math.sin(dt * 5) * 3}})],
		insert: (dt) => (<svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}}><g transform="translate(960 440)" opacity={0.22}>{Array.from({length: 14}, (_, i) => <polygon key={i} points="0,0 -40,-900 40,-900" fill="#ffee88" transform={`rotate(${i * 25.7 + dt * 20})`} />)}</g>
			{[[300, 250], [1620, 220], [380, 640], [1560, 650]].map(([x, y], i) => <text key={i} x={x} y={y} fontSize={120 + 30 * Math.sin(dt * 6 + i)} textAnchor="middle" fill="#ffee00" stroke={ENCRE} strokeWidth={6}>★</text>)}
			<g transform={`translate(0 0) scale(${pop(dt)})`} style={{transformOrigin: "960px 900px"}}><Texte x={960} y={935} t="LE PLUS BEAU JOUR DE SA VIE" s={96} c="#ffcc00" /></g></svg>)},
	// 116 — « Tu appelles ta manageuse. Elle a déjà compris. Elle a même fait un tableau. »
	{l: 116, cam: moyen(TX, TZ, 0.2), decor: chalet, acteurs: (dt) => [toi({pos: [TX, 0, TZ], tour: 0.4, parle: true, ...J([{t: 0, pose: {}, yeux: "blase", bouche: "parle"}, {t: 0.4, pose: POING_LEVE, yeux: "ouvert", bouche: "parle"}], dt)})]},
	{l: 116, mot: "Elle", cam: camLina, decor: salon, objets: () => <TableauB p={BOARD} />,
		acteurs: (dt) => [lina({pos: [SX + 0.5, 0, 3], tour: 0.3, ...J([{t: 0, pose: {tete: 0}, yeux: "blase", bouche: "ligne"}, {t: 0.5, pose: {tete: 6, brasDevant: [-30, 50], brasFond: [30, -50], mainDevant: "poing"}}], dt)})]},
	{l: 116, mot: "tableau", cam: {pos: [SX + 3.2, 2.0, 8.5], vise: [SX + 3.2, 3.1, 1.0], fov: 38}, decor: salon, objets: () => <TableauB p={BOARD} />,
		acteurs: (dt) => [lina({pos: [SX + 0.9, 0, 2.6], tour: 0.55, ...J([{t: 0, pose: {}, yeux: "ouvert", bouche: "sourire"}, {t: 0.3, pose: {brasDevant: [60, 100], mainDevant: "index"}}], dt)})]},
	// 117 — « Ta force, c'est une batterie. Ta chambre, c'est le chargeur. Loin d'elle, tu te vides. Là, tu es à quatre pour cent. »
	pleinPlan(117, "#fbf9f1", (dt) => Tableau("FORCE = BATTERIE", dt, <Batterie x={960} y={400} niveau={1} s={1.0} />)),
	pleinPlan(117, "#fbf9f1", (dt) => Tableau("CHAMBRE = CHARGEUR", dt, Branche(dt)), "chambre"),
	{l: 117, mot: "Loin", cam: moyen(TX, TZ, 0.2), decor: chalet, acteurs: (dt) => [toi({pos: [TX, 0, TZ], tour: 0.4, ...J([{t: 0, pose: {}, yeux: "blase", bouche: "ligne"}, {t: 0.5, pose: {buste: 8, tete: 16, brasDevant: [-6, 4], brasFond: [6, 2], jambeDevant: [6, -4]}, yeux: "triste", bouche: "triste"}], dt)})],
		insert: (dt) => <svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}}><Batterie x={1560} y={150} niveau={Math.max(0.1, 0.9 - dt * 0.7)} s={0.45} /></svg>},
	pleinPlan(117, "#fbf9f1", (dt) => (<g><g opacity={Math.sin(dt * 12) > -0.3 ? 1 : 0.35}><Batterie x={960} y={440} niveau={0.04} s={1.5} c="#e8343a" /></g><g transform={`translate(960 900) scale(${pop(dt)})`}><Texte x={0} y={0} t="4 %" s={260} c="#e8343a" /></g></g>), "quatre"),
	// 118 — « Et je fais quoi ? »
	{l: 118, cam: gros(TX, TZ, 0.2, 0.95), decor: chalet, acteurs: () => [toi({pos: [TX, 0, TZ], tour: 0.3, parle: true, yeux: "triste", bouche: "triste", pose: {tete: 6}})]},
	// 119 — « Tu économises. Tu ne portes plus rien. Même pas un jugement. »
	{l: 119, cam: camLina, decor: salon, objets: () => <TableauB p={BOARD} />,
		acteurs: (dt) => [lina({pos: [SX + 0.5, 0, 3], tour: 0.4, parle: true, ...J([{t: 0, pose: {}, yeux: "ouvert", bouche: "parle"}, {t: 0.3, pose: {brasDevant: [-150, -172], mainDevant: "index"}}], dt)})]},
	pleinPlan(119, "#fbf9f1", Interdits, "portes"),
	{l: 119, mot: "Même", cam: gros(TX, TZ, 0.2, 0.95), decor: chalet, acteurs: (dt) => [toi({pos: [TX, 0, TZ], tour: 0.3, ...J([{t: 0, pose: {}, yeux: "blase", bouche: "ligne"}, {t: 0.5, pose: {tete: 16, buste: 5}, yeux: "triste", bouche: "triste"}], dt)})]},
];

// ---------------------------------------------------------------- acteurs et accessoires propres au chapitre
function enzoA(dt: number): Acteur {return enzo({pos: [TX + 1.9, 0, TZ], tour: 0.5, gauche: true, ...J([{t: 0, pose: {...MONTRE, brasDevant: [60, 100]}, yeux: "ouvert", bouche: "malin"}, {t: 0.8, pose: CROISES, yeux: "ouvert", bouche: "malin"}], dt)});}
function enzoGros(a: Partial<Acteur> = {}): Acteur {return enzo({pos: [TX, 0, TZ], tour: 0, yeux: "ouvert", bouche: "malin", ...a});}
const TableauB: React.FC<{p: V3}> = ({p}) => (<group position={p} scale={0.7}>
	{[-2.1, 2.1].map((x) => <B key={x} p={[x, 1.7, 0]} s={[0.18, 3.4, 0.18]} c="#6a4426" />)}
	<R p={[0, 4.0, 0]} s={[5.0, 3.2, 0.2]} c="#8a5a34" a={0.05} /><B p={[0, 4.0, 0.12]} s={[4.7, 2.9, 0.04]} c="#fbf9f1" ombre={false} />
	<B p={[-0.8, 5.0, 0.16]} s={[2.4, 0.24, 0.03]} c="#e8343a" ombre={false} /><B p={[-0.5, 4.4, 0.16]} s={[3.0, 0.24, 0.03]} c="#2f6fb8" ombre={false} /><B p={[-0.9, 3.8, 0.16]} s={[2.2, 0.24, 0.03]} c="#2f6fb8" ombre={false} />
	<R p={[1.3, 3.2, 0.16]} s={[1.6, 0.8, 0.04]} c="#ffffff" a={0.1} /><B p={[1.0, 3.2, 0.2]} s={[0.15, 0.55, 0.03]} c="#e8343a" ombre={false} /></group>);
