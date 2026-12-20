// CHAPITRE 4 « Lina » (lignes 52 à 64), mis en scène le 15/12/2026 sur le gabarit de Chapitre1.tsx.
import React from "react";
import {Acteur, V3, passagersBus} from "./Scene";
import {Etiquette} from "./Ch1";
import {ASSIS, CROISES, HANCHES, HAUSSE, LEVE, MONTRE, POINTE, POINTE_HAUT, SURSAUT, elan, jouer} from "./Anim";
import {Bus, Quartier, Soleil} from "./Monde";
import {Cave, ChambreDuFond, Couloir, Salon} from "./lieux/Maison";
import {C, CH, CO, CV, Colle, ENCRE, Fond, PlanFilm, R, S, SA, Texte, B, cam, gros, lina, moyen, police, pop, toi} from "./aides234";
import {eleve} from "./Univers";

const couloir = (ouverte = false) => () => <Couloir ouverte={ouverte} valeur={100} />;

// ---------------------------------------------------------------- accessoires
/** Une vraie bille : minuscule (0,09 de rayon), très brillante. */
const Bille: React.FC<{p: V3; r?: number}> = ({p, r = 0.09}) => (<group position={p}><S p={[0, r, 0]} r={r} c="#2f8fff" rug={0.05} e={0.35} /><S p={[r * 0.35, r * 1.4, r * 0.7]} r={r * 0.3} c="#ffffff" rug={0.1} e={1} /></group>);
/** Le carnet à spirale (ouvert ou fermé), centré, de largeur 1 ≈ 150 unités de dessin. */
const Carnet: React.FC<{ouvert?: boolean; k?: number}> = ({ouvert = false, k = 1}) => (<g transform={`scale(${k})`} stroke={ENCRE} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round">
	{ouvert ? <><rect x={-150} y={-100} width={140} height={200} rx={8} fill="#fffdf4" /><rect x={10} y={-100} width={140} height={200} rx={8} fill="#fffdf4" /><path d="M -130 -50 h 100 M -130 -10 h 100 M -130 30 h 100 M 30 -50 h 100 M 30 -10 h 100" fill="none" strokeWidth={4} /></>
		: <rect x={-85} y={-110} width={170} height={220} rx={12} fill="#7a4ad0" />}
	{Array.from({length: 8}, (_, i) => <circle key={i} cx={ouvert ? 0 : -85} cy={-84 + i * 24} r={9} fill="#c9ccd6" />)}</g>);
const PotCornichons: React.FC = () => (<g stroke={ENCRE} strokeWidth={9} strokeLinejoin="round">
	<rect x={-70} y={-110} width={140} height={190} rx={30} fill="#d6f0d0" fillOpacity={0.9} /><rect x={-76} y={-140} width={152} height={40} rx={10} fill="#e8343a" />
	{[[-30, -40, 14], [24, -20, -10], [-18, 30, 8], [30, 40, -16]].map(([x, y, r], i) => <rect key={i} x={(x as number) - 14} y={(y as number) - 44} width={28} height={88} rx={14} fill="#4f9d3a" transform={`rotate(${r} ${x} ${y})`} />)}</g>);
const PeseP: React.FC<{p: V3; k?: number; fonte?: number; ecran?: boolean}> = ({p, k = 0.38, fonte = 0, ecran = true}) => (<group position={p} scale={[1 + fonte * 1.1, Math.max(0.03, 1 - fonte * 0.96), 1 + fonte * 1.1]}>
	<R p={[0, 0.07, 0]} s={[2.6 * k, 0.14, 2.2 * k]} c="#e8eef4" a={0.04} r={0.35} />{ecran && <B p={[0, 0.16, 0.75 * k]} s={[1.1 * k, 0.03, 0.4 * k]} c="#14210f" ombre={false} />}
	<B p={[-0.7 * k, 0.16, -0.2 * k]} s={[0.7 * k, 0.03, 1.0 * k]} c="#c9ccd6" ombre={false} /><B p={[0.7 * k, 0.16, -0.2 * k]} s={[0.7 * k, 0.03, 1.0 * k]} c="#c9ccd6" ombre={false} /></group>);
const Etoile: React.FC<{x: number; y: number; r: number; c?: string}> = ({x, y, r, c = "#ffffff"}) => <path d={`M ${x} ${y - r} L ${x + r * 0.28} ${y - r * 0.28} L ${x + r} ${y} L ${x + r * 0.28} ${y + r * 0.28} L ${x} ${y + r} L ${x - r * 0.28} ${y + r * 0.28} L ${x - r} ${y} L ${x - r * 0.28} ${y - r * 0.28} Z`} fill={c} />;
const Fumee: React.FC<{p: V3; t: number}> = ({p, t}) => (<group position={p}>{[0, 1, 2, 3, 4].map((i) => {const a = (t * 0.5 + i * 0.2) % 1;
	return <mesh key={i} position={[Math.sin(i * 2 + t * 2) * 0.5 + a * 0.9, a * 5.5, 0]} scale={0.6 + a * 1.5}><sphereGeometry args={[1, 14, 10]} /><meshBasicMaterial color="#6a6772" transparent opacity={0.85 * (1 - a)} /></mesh>;})}</group>);

// ---------------------------------------------------------------- inserts
const coupe = (dt: number) => {const y = 330 + ((dt * 260) % 800);
	return (<Fond fond="#7ec8ff"><rect y={300} width={1920} height={780} fill="#8a5a34" /><rect y={300} width={1920} height={50} fill="#4fb646" />
		<rect y={520} width={1920} height={200} fill="#6a4426" /><rect y={720} width={1920} height={200} fill="#5a5f6e" /><rect y={920} width={1920} height={160} fill="#e8553a" />
		{[[300, 600], [1500, 640], [700, 800], [1300, 840], [400, 980], [1600, 1000]].map(([x, y2], i) => <ellipse key={i} cx={x} cy={y2} rx={70} ry={26} fill="#00000022" />)}
		<g stroke={ENCRE} strokeWidth={10} strokeLinejoin="round"><rect x={640} y={130} width={640} height={170} fill="#ffe9a8" /><path d="M 620 130 L 960 20 L 1300 130 Z" fill="#e8553a" /><rect x={830} y={170} width={100} height={130} fill="#3f6fd0" /></g>
		<path d="M 700 305 V 1080" stroke="#00000033" strokeWidth={4} strokeDasharray="14 12" />
		<g transform={`translate(700 ${y})`}><circle r={46} fill="#3fa8ff" stroke={ENCRE} strokeWidth={9} /><circle cx={14} cy={-16} r={13} fill="#e8f6ff" /></g>
		{[["- 10 m", 420], ["- 500 m", 650], ["- 3 km", 820], ["- 6 000 km", 1000]].map(([t, yy], i) => <g key={i} transform={`translate(1500 ${yy})`}><Texte x={0} y={0} t={t as string} s={62} c="#fff" trait={10} /></g>)}
		<g transform={`translate(1450 200) scale(${pop(Math.max(0, dt - 0.3))})`}><Texte x={0} y={0} t="ET ELLE DESCEND ENCORE" s={52} c="#ffcc00" trait={12} /></g></Fond>);};
const carnetEcrit = (dt: number) => {const l1 = "EXPÉRIENCE N° 1", l2 = "MON FRÈRE EST BIZARRE", n1 = Math.min(l1.length, Math.floor(dt * 18)), n2 = Math.max(0, Math.min(l2.length, Math.floor((dt - 0.9) * 18)));
	const x1 = -l1.length * 0.31 * 130, x2 = -l2.length * 0.31 * 100;
	return (<Fond fond="#f3d9a8"><g transform="translate(960 560) rotate(-2)"><rect x={-840} y={-420} width={1680} height={840} rx={30} fill="#fffdf4" stroke={ENCRE} strokeWidth={14} />
		{Array.from({length: 8}, (_, i) => <path key={i} d={`M -780 ${-300 + i * 100} H 780`} stroke="#9fd0ff" strokeWidth={6} />)}<path d="M -700 -410 V 410" stroke="#ff9a9a" strokeWidth={6} />
		{Array.from({length: 10}, (_, i) => <circle key={i} cx={-840} cy={-350 + i * 78} r={22} fill="#c9ccd6" stroke={ENCRE} strokeWidth={8} />)}
		<text x={x1} y={-40} fontSize={130} fill="#1f3fb0" {...police} style={{fontStyle: "italic"}}>{l1.slice(0, n1)}</text><text x={x2} y={170} fontSize={100} fill="#1f3fb0" {...police}>{l2.slice(0, n2)}</text></g></Fond>);};
const lcd = (dt: number) => (<Fond fond="#cfe4f2"><g transform="translate(960 600)"><rect x={-640} y={-380} width={1280} height={760} rx={90} fill="#e8eef4" stroke={ENCRE} strokeWidth={16} />
	<rect x={-520} y={-270} width={1040} height={340} rx={26} fill="#14210f" stroke={ENCRE} strokeWidth={12} />
	<text y={-160} textAnchor="middle" fontSize={84} fill="#7dff5a" {...police}>{"UN SEUL".slice(0, Math.floor(dt * 16))}</text><text y={-70} textAnchor="middle" fontSize={84} fill="#7dff5a" {...police}>{"À LA FOIS,".slice(0, Math.max(0, Math.floor((dt - 0.5) * 16)))}</text>
	<text y={20} textAnchor="middle" fontSize={84} fill="#7dff5a" {...police}>{"S.V.P.".slice(0, Math.max(0, Math.floor((dt - 1.0) * 16)))}</text>
	<ellipse cx={-220} cy={230} rx={100} ry={70} fill="#c9ccd6" stroke={ENCRE} strokeWidth={10} /><ellipse cx={220} cy={230} rx={100} ry={70} fill="#c9ccd6" stroke={ENCRE} strokeWidth={10} /></g></Fond>);
const espace = (dt: number) => (<Fond fond="#070b24">{Array.from({length: 60}, (_, i) => <circle key={i} cx={(i * 337) % 1920} cy={(i * 173) % 1080} r={1.5 + (i % 3)} fill="#ffffff" opacity={0.5 + 0.5 * Math.sin(dt * 3 + i)} />)}
	<g transform="translate(960 600)"><circle r={300} fill="#2f7fe0" stroke={ENCRE} strokeWidth={12} /><path d="M -160 -120 q 60 -90 140 -40 q 40 60 -30 100 q -80 40 -110 -60 Z M 60 60 q 90 -30 130 40 q -10 80 -100 60 q -50 -40 -30 -100 Z" fill="#4fb646" /></g>
	<g transform={`translate(960 600) rotate(${dt * 160})`}><ellipse rx={520} ry={190} fill="none" stroke="#ffffff55" strokeWidth={5} strokeDasharray="14 14" /><g transform="translate(520 0) rotate(-20)"><ellipse rx={46} ry={14} fill="#c9ccd6" stroke={ENCRE} strokeWidth={7} /><ellipse cy={-6} rx={34} ry={8} fill="#e8eef4" /></g></g>
	<g transform={`translate(960 120) scale(${pop(Math.max(0, dt - 0.2))})`}><Texte x={0} y={0} t="EN ORBITE" s={120} c="#ffcc00" /></g></Fond>);
const nuit = (dt: number) => {const x = -100 + dt * 700, y = 260 - dt * 80;
	return (<Fond fond="#0b1030">{Array.from({length: 80}, (_, i) => <circle key={i} cx={(i * 251) % 1920} cy={(i * 97) % 620} r={1.6 + (i % 3)} fill="#ffffff" opacity={0.4 + 0.6 * Math.abs(Math.sin(dt * 2 + i))} />)}
		<circle cx={1550} cy={190} r={90} fill="#fff6d0" /><circle cx={1580} cy={170} r={80} fill="#0b1030" />
		<path d={`M ${x - 200} ${y + 30} L ${x} ${y}`} stroke="#ffffff66" strokeWidth={6} strokeLinecap="round" /><circle cx={x} cy={y} r={14} fill="#ffffff" /><circle cx={x} cy={y} r={34} fill="#ffffff44" />
		<rect y={780} width={1920} height={300} fill="#10162e" /><g stroke="#000" strokeWidth={0} fill="#05081a"><rect x={560} y={560} width={760} height={260} /><path d="M 520 570 L 940 380 L 1360 570 Z" /><rect x={1090} y={300} width={60} height={140} /></g>
		<rect x={700} y={640} width={110} height={110} fill="#ffd166" /><rect x={1080} y={640} width={110} height={110} fill="#ffd166" opacity={0.55} /><rect x={900} y={700} width={90} height={120} fill="#3b4a7a" /></Fond>);};
const pourcent = (dt: number) => (<Fond fond="#1e9a5a">
	<g transform="translate(560 540)"><circle r={300} fill="#ffe9a8" stroke={ENCRE} strokeWidth={14} /><path d={`M 0 0 L 0 -300 A 300 300 0 0 1 ${Math.sin(0.4 * Math.PI * Math.min(1, dt * 2)) * 300} ${-Math.cos(0.4 * Math.PI * Math.min(1, dt * 2)) * 300} Z`} fill="#e8343a" stroke={ENCRE} strokeWidth={10} /></g>
	<g transform={`translate(1240 520) scale(${0.5 + 0.5 * pop(Math.max(0, dt - 0.15))}) rotate(-4)`}><Texte x={0} y={0} t="20 %" s={400} c="#ffcc00" trait={28} /></g>
	{[0, 1, 2, 3, 4].map((i) => <g key={i} transform={`translate(${1000 + i * 190} ${860 + Math.sin(dt * 5 + i) * 14})`}><circle r={62} fill="#ffcc00" stroke={ENCRE} strokeWidth={9} /><text y={26} textAnchor="middle" fontSize={78} fill={ENCRE} {...police}>€</text></g>)}</Fond>);

// ---------------------------------------------------------------- caméras
const KX = 1100;
const camPot = cam([1200 + 2.4, 2.3, 10.6], [1200 + 2.4, 1.1, 3.2], 44, {avance: 0.03});
const camFen = cam(CH(0, 2.8, 10), CH(-2, 3.2, -3), 42, {avance: 0.02});
const camBus = cam([31, 2.2, 31], [30, 4.0, 9], 40, {avance: 0.05});
const PANNE: V3 = [28, 0, 9];
const accroupie = (dt: number) => ({jambeDevant: [64, -12] as [number, number], jambeFond: [54, -8] as [number, number], saut: -24, buste: 16, brasDevant: [50, 100 + Math.sin(dt * 12) * 4] as [number, number], mainDevant: "ouverte" as const});

export const CHAPITRE4: PlanFilm[] = [
	// 0 — « Celle qui a tout compris, c'est ta petite sœur. » : Lina surgit du bas du cadre, regard malin
	{l: 52, cam: gros(KX + 1.0, 4, 0.3, 0.8), decor: couloir(true),
		acteurs: (dt) => [lina({pos: CO(1.0, -3.2 * (1 - elan(dt / 0.5)), 4), tour: 0.3, ...jouer([{t: 0, pose: {}, yeux: "ouvert", bouche: "malin", regard: [-8, 0]}, {t: 0.9, pose: {tete: -4}, yeux: "ouvert", bouche: "malin", regard: [9, -1]}], dt)})]},
	// 1 — « Lina. »
	{l: 52, mot: "ta", cam: gros(KX + 1.0, 4, 0.3, 0.8), decor: couloir(true),
		acteurs: (dt) => [lina({pos: CO(1.0, 0, 4), tour: 0.3, parle: false, ...jouer([{t: 0, pose: {tete: -5}, yeux: "ouvert", bouche: "malin"}, {t: 0.4, pose: {tete: 4}, yeux: "blase", bouche: "malin", regard: [-8, 0]}], dt)})],
		insert: (dt) => <Etiquette x={1450} y={880} t="LINA" fond="#2fb7a6" dt={dt} l={520} />},
	// 2 — « Lina. Neuf ans. Un carnet à spirale… » : plan moyen, le carnet à la main, tu es derrière, blasé
	{l: 53, cam: cam(CO(0.6, 1.7, 11.5), CO(0.8, 2.0, 3), 40, {avance: 0.03}), decor: couloir(true),
		acteurs: (dt) => [lina({pos: CO(0.2, 0, 5.0), tour: 0.4, ...jouer([{t: 0, pose: {brasDevant: [30, 86], mainDevant: "ouverte"}, yeux: "blase", bouche: "ligne"}, {t: 0.6, pose: {brasDevant: [30, 92], brasFond: [24, 70], tete: -4}, yeux: "ouvert", bouche: "malin"}], dt)}),
			toi({pos: CO(2.4, 0, 1.6), tour: 0.4, gauche: true, yeux: "blase", bouche: "ligne", pose: {...CROISES, tete: Math.sin(dt * 2) * 2}})],
		insert: (dt) => (<><Colle cam={cam(CO(0.6, 1.7, 11.5), CO(0.8, 2.0, 3), 40, {avance: 0.03})} p={CO(1.0, 1.15, 5.2)} k={0.6}><Carnet k={0.7} /></Colle>{dt < 4 && <Etiquette x={1500} y={190} t="9 ANS" fond="#ffcc00" c={ENCRE} dt={dt} l={480} />}</>)},
	// 3 — « … et aucun respect pour toi. » : elle te toise
	{l: 53, mot: "aucun", cam: cam(CO(-0.4, 1.9, 8.8), CO(0.6, 2.2, 2.5), 38, {avance: 0.03}), decor: couloir(true),
		acteurs: (dt) => [lina({pos: CO(-0.6, 0, 3.6), tour: 0.35, ...jouer([{t: 0, pose: {}, yeux: "blase", bouche: "ligne"}, {t: 0.3, pose: {...CROISES, tete: -8}, yeux: "blase", bouche: "malin", regard: [4, -4]}], dt)}),
			toi({pos: CO(2.8, 0, 2.2), tour: 0.45, gauche: true, yeux: "blase", bouche: "ligne", pose: {brasDevant: [-6, 6], tete: 3}})]},
	// 4 — « Un soir, depuis le couloir, elle a fait… » : gros plan au ras du sol, la main de Lina lâche la bille
	{l: 54, cam: cam(CO(0.9, 0.7, 11.0), CO(0.9, 0.6, 7.9), 42, {avance: 0.02}), decor: couloir(true),
		acteurs: (dt) => [lina({pos: CO(1.9, 0, 8.2), tour: 0.6, gauche: true, ...jouer([{t: 0, pose: {...accroupie(dt), brasDevant: [-6, 14]}, yeux: "blase", bouche: "malin"}, {t: 0.9, d: 0.3, pose: {...accroupie(dt), brasDevant: [-14, 24]}}], dt), pose: {...accroupie(dt), brasDevant: [-8, 16]}})],
		objets: (dt) => <Bille p={CO(1.0 - Math.max(0, dt - 1.0) * 1.6, 0.12, 7.9)} r={0.09} />},
	// 5 — « … elle a fait rouler une bille dans ta chambre. » : la bille roule sur le tapis du couloir (la caméra la suit au ras du sol)
	{l: 54, mot: "rouler", cam: cam(CO(0.3, 0.55, 10.6), CO(0.1, 0.3, -4), 38, {avance: 0.45}), decor: couloir(true),
		objets: (dt) => <Bille p={CO(0.2, 0.1, 8.6 - Math.min(dt, 2.2) * 5.0)} r={0.09} />},
	// 6 — « La bille a traversé le plancher. » : au ras du sol, elle roule vers le trou et tombe
	{l: 55, cam: cam(CH(0.6, 0.75, 6.2), CH(-1.8, 0.1, 1.5), 34, {avance: 0}), decor: () => <ChambreDuFond valeur={100} age="ado" trou />,
		objets: (dt) => {const x = 3.4 - Math.min(dt, 1.2) * 4.0, t2 = Math.max(0, dt - 1.2);
			return <Bille p={CH(x, 0.1 - 14 * t2 * t2, 1.5)} r={0.09} />;}},
	// 7 — « Puis la cave. » : elle tombe par le plafond de la cave
	{l: 55, mot: "Puis", cam: cam(CV(-1.6, 1.45, 4.4), CV(-2.0, 1.38, 1.0), 34, {avance: 0}), decor: () => <Cave trou />,
		acteurs: (dt) => [lina({pos: CV(3.4, 0, 3.0), tour: 0.5, gauche: true, ...jouer([{t: 0, pose: {}, yeux: "ouvert", bouche: "ligne"}, {t: 0.5, pose: {tete: -8}, yeux: "surpris", bouche: "o", regard: [-4, -6]}], dt)})],
		objets: (dt) => {const g = Math.max(0.5, 5.4 - 26 * dt * dt), reb = dt > 0.45 ? Math.abs(Math.sin((dt - 0.45) * 8)) * 0.8 * Math.max(0, 1 - (dt - 0.45) * 1.3) : 0;
			return <Bille p={CV(-2.0 + Math.max(0, dt - 0.9) * 0.4, Math.max(0.3, g + reb), 1.0)} r={0.3} />;}},
	// 8 — « On pense qu'elle descend encore. » : la coupe de terrain
	{l: 55, mot: "On", cam: cam([0, 0, 0], [0, 0, -5], 40), decor: () => null, insert: coupe},
	// 9 — « Elle a écrit dans son carnet… » : Lina écrit
	{l: 56, cam: moyen(KX + 1, 4.4, 0.2, {pos: [KX + 1.2, 1.7, 9.6]}), decor: couloir(true),
		acteurs: (dt) => [lina({pos: CO(1.0, 0, 4.4), tour: 0.4, yeux: "content", bouche: "malin", pose: {brasDevant: [40, 96], brasFond: [34, 80], tete: 8 + Math.sin(dt * 9) * 1.5, buste: 4}})],
		insert: () => <Colle cam={moyen(KX + 1, 4.4, 0.2, {pos: [KX + 1.2, 1.7, 9.6]})} p={CO(1.5, 1.25, 4.6)} k={0.65}><Carnet ouvert k={0.7} /></Colle>},
	// 10 — « Expérience numéro un. Mon frère est bizarre. » : le carnet, en gros
	{l: 56, mot: "expérience", cam: cam([0, 0, 0], [0, 0, -5], 40), decor: () => null, insert: carnetEcrit},
	// 11 — « Expérience numéro deux : le pèse-personne. » : Lina fière, le pèse-personne à ses pieds
	{l: 57, cam: camPot, decor: () => <Salon />,
		acteurs: (dt) => [lina({pos: SA(0.4, 0, 3.0), tour: 0.4, ...jouer([{t: 0, pose: {}, yeux: "content", bouche: "malin"}, {t: 0.6, pose: HANCHES, bouche: "dents"}], dt)}),
			toi({pos: SA(4.4, 0, 3.0), tour: 0.45, gauche: true, yeux: "blase", bouche: "ligne", pose: {brasDevant: [-6, 6], tete: 2}})],
		objets: () => <PeseP p={SA(2.2, 0, 3.0)} />,
		insert: (dt) => <Etiquette x={960} y={180} t="EXPÉRIENCE N° 2" fond="#2fb7a6" dt={dt} l={1060} />},
	// 12 — « Elle te l'a glissé sous les pieds. » : le pèse-personne glisse sous tes pieds
	{l: 57, mot: "Elle", cam: camPot, decor: () => <Salon />,
		acteurs: (dt) => [lina({pos: SA(0.4, 0, 3.0), tour: 0.55, ...jouer([{t: 0, pose: {...accroupie(dt), saut: -22}, yeux: "content", bouche: "malin"}], dt), pose: accroupie(dt)}),
			toi({pos: SA(4.4, 0, 3.0), tour: 0.45, gauche: true, ...jouer([{t: 0, pose: {}, yeux: "ouvert", bouche: "ligne"}, {t: 1.0, pose: {jambeDevant: [-10, 10], tete: 6}, yeux: "surpris", bouche: "o"}], dt)})],
		objets: (dt) => <PeseP p={SA(2.2 + Math.min(1, dt / 0.9) * 2.0, 0, 3.0)} />},
	// 13 — « Il a affiché : un seul à la fois, s'il vous plaît. » : l'écran
	{l: 57, mot: "Il", cam: cam([0, 0, 0], [0, 0, -5], 40), decor: () => null, insert: lcd},
	// 14 — « Puis il a fondu. » : le pèse-personne fond en flaque
	{l: 57, mot: "Puis", cam: cam([1200 + 4.2, 2.0, 11.8], [1200 + 4.2, 1.2, 3.2], 42, {avance: 0}), decor: () => <Salon />,
		acteurs: (dt) => [toi({pos: SA(4.4, 0.0 + 0, 3.0), tour: 0.45, gauche: true, ...jouer([{t: 0, pose: {}, yeux: "ouvert", bouche: "ligne"}, {t: 0.3, pose: SURSAUT, yeux: "surpris", bouche: "o"}], dt)})],
		objets: (dt) => <><PeseP p={SA(4.4, 0, 3.0)} fonte={Math.min(1, dt / 0.7)} />{dt > 0.2 && <C p={SA(4.4, 0.03, 3.0)} r={0.4 + Math.min(1, dt) * 1.8} h={0.05} c="#9aa3b2" n={24} />}</>},
	// 15 — « Expérience numéro trois. » : Lina, le pot dans le dos
	{l: 58, cam: camPot, decor: () => <Salon />,
		acteurs: (dt) => [lina({pos: SA(1.6, 0, 3.2), tour: 0.4, ...jouer([{t: 0, pose: {brasDevant: [-14, 20]}, yeux: "content", bouche: "malin"}, {t: 0.8, pose: {...HANCHES, tete: -4}, bouche: "dents"}], dt)}),
			toi({pos: SA(4.6, 0, 3.0), tour: 0.45, gauche: true, yeux: "blase", bouche: "ligne", pose: {...CROISES}})],
		insert: (dt) => <Etiquette x={960} y={180} t="EXPÉRIENCE N° 3" fond="#2fb7a6" dt={dt} l={1060} />},
	// 16 — « Elle t'a tendu un pot de cornichons. »
	{l: 58, mot: "Elle", cam: camPot, decor: () => <Salon />,
		acteurs: (dt) => [lina({pos: SA(1.6, 0, 3.2), tour: 0.4, parle: false, ...jouer([{t: 0, pose: {}, yeux: "content", bouche: "malin"}, {t: 0.3, d: 0.4, pose: MONTRE}], dt)}),
			toi({pos: SA(4.6, 0, 3.0), tour: 0.45, gauche: true, ...jouer([{t: 0, pose: {}, yeux: "blase", bouche: "ligne"}, {t: 0.8, pose: MONTRE, yeux: "ouvert"}], dt)})],
		insert: (dt) => <Colle cam={camPot} p={SA(2.9, 1.8, 3.4)} k={0.45}><g transform={`translate(0 ${Math.sin(dt * 4) * 6})`}><PotCornichons /></g></Colle>},
	// 17 — « Ouvre-le normalement. Pour une fois. » : Lina parle
	{l: 58, mot: "Ouvre", cam: gros(1200 + 1.6, 3.2, 0.3, 0.82), decor: () => <Salon />,
		acteurs: (dt) => [lina({pos: SA(1.6, 0, 3.2), tour: 0.3, parle: true, ...jouer([{t: 0, pose: {}, yeux: "ouvert"}, {t: 0.4, pose: {brasDevant: [-130, -176], mainDevant: "index"}, yeux: "blase"}], dt)})]},
	// 18 — « Le couvercle est parti par la fenêtre. »
	{l: 59, cam: camFen, decor: () => <ChambreDuFond valeur={100} age="ado" />,
		acteurs: (dt) => [toi({pos: CH(1.8, 0, 1.4), tour: 0.45, ...jouer([{t: 0, pose: {brasDevant: [40, 80]}, yeux: "ouvert", bouche: "ligne"}, {t: 0.6, pose: SURSAUT, yeux: "surpris", bouche: "o", regard: [-8, -4]}], dt)}),
			lina({pos: CH(4.6, 0, 1.8), tour: 0.45, gauche: true, ...jouer([{t: 0, pose: {}, yeux: "ouvert", bouche: "ligne"}, {t: 0.8, pose: POINTE_HAUT, yeux: "content", bouche: "dents"}], dt)})],
		objets: (dt) => {const k = Math.min(1, Math.max(0, (dt - 0.3) / 1.3));
			return <group position={[1000 + 1.0 - 6.2 * k, 2.4 + 2.0 * k, 1.4 - 8.4 * k]} rotation={[dt * 8, 0, dt * 12]}><C p={[0, 0, 0]} r={0.2} h={0.05} c="#c9ccd6" n={20} rug={0.3} /><C p={[0, 0.03, 0]} r={0.17} h={0.02} c="#e8343a" n={20} /></group>;}},
	// 19 — « Il est en orbite. » : l'espace
	{l: 59, mot: "Il", cam: cam([0, 0, 0], [0, 0, -5], 40), decor: () => null, insert: espace},
	// 20 — « Certains soirs, on le voit passer. » : la maison de nuit, un point lumineux
	{l: 59, mot: "Certains", cam: cam([0, 0, 0], [0, 0, -5], 40), decor: () => null, insert: nuit},
	// 21 — « Lina a refermé son carnet. »
	{l: 60, cam: moyen(KX + 1, 4.4, 0.2), decor: couloir(true),
		acteurs: (dt) => [lina({pos: CO(1.0, 0, 4.4), tour: 0.4, ...jouer([{t: 0, pose: {brasDevant: [40, 96], brasFond: [34, 80]}, yeux: "ouvert", bouche: "ligne"}, {t: 0.6, d: 0.3, pose: {brasDevant: [24, 70], brasFond: [18, 60], saut: 4}, yeux: "content", bouche: "malin"}], dt)})],
		insert: (dt) => <Colle cam={moyen(KX + 1, 4.4, 0.2)} p={CO(1.5, 1.25, 4.6)} k={0.65}><Carnet ouvert={dt < 0.5} k={0.7} /></Colle>},
	// 22 — « Elle t'a regardé comme on regarde un ticket gagnant. » : des € dans les yeux
	{l: 60, mot: "Elle", cam: gros(KX + 1.0, 4.4, 0.0, 0.82), decor: couloir(true),
		acteurs: (dt) => [lina({pos: CO(1.0, 0, 4.4), tour: 0.05, yeux: "content", bouche: "dents", pose: {tete: Math.sin(dt * 3) * 2}})],
		insert: (dt) => (<svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}}>
			{[[868, 655], [1052, 655]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y}) scale(${pop(Math.max(0, dt - 0.2)) * (1 + 0.1 * Math.sin(dt * 9))})`}><circle r={44} fill="#ffcc00" stroke={ENCRE} strokeWidth={7} /><text y={20} textAnchor="middle" fontSize={56} fill={ENCRE} {...police}>€</text></g>)}
			{[0, 1, 2, 3, 4, 5].map((i) => <g key={i} transform={`translate(${520 + i * 170} ${300 + Math.sin(dt * 4 + i) * 20}) scale(${pop(Math.max(0, dt - 0.4 - i * 0.05))})`}><Etoile x={0} y={0} r={36} c="#ffcc00" /></g>)}</svg>)},
	// 23 — « À partir de maintenant, je suis ta manageuse. » : Lina, le pouce vers elle
	{l: 61, cam: moyen(KX + 1, 4.4, 0.0, {pos: [KX + 1, 1.9, 10.2]}), decor: couloir(true),
		acteurs: (dt) => [lina({pos: CO(1.0, 0, 4.4), tour: 0.3, parle: true, ...jouer([{t: 0, pose: {}, yeux: "ouvert"}, {t: 0.5, pose: {brasDevant: [-30, 150], mainDevant: "index"}, yeux: "content"}], dt)})]},
	// 24 — « Je prends vingt pour cent. » : 20 %
	{l: 61, mot: "vingt", cam: cam([0, 0, 0], [0, 0, -5], 40), decor: () => null, insert: pourcent},
	// 25 — « Vingt pour cent de quoi ? »
	{l: 62, cam: moyen(KX + 1, 4.4, 0.0), decor: couloir(true),
		acteurs: (dt) => [toi({pos: CO(1.0, 0, 4.4), tour: 0.3, parle: true, ...jouer([{t: 0, pose: {}, yeux: "surpris", bouche: "o"}, {t: 0.3, pose: HAUSSE}], dt)})]},
	// 26 — « De tout. » : Lina, bras croisés
	{l: 63, cam: moyen(KX + 1, 4.4, 0.0), decor: couloir(true),
		acteurs: (dt) => [lina({pos: CO(1.0, 0, 4.4), tour: 0.3, parle: true, ...jouer([{t: 0, pose: {}, yeux: "blase", bouche: "malin"}, {t: 0.1, pose: CROISES}], dt)})]},
	// 27 — « Le lendemain matin, le bus tombait en panne. » : le bus en panne (rappel du chapitre 1)
	{l: 64, cam: camBus, decor: () => <><Soleil cible={[20, 0, 0]} /><Quartier /></>,
		objets: (dt) => <><Bus p={PANNE} passagers={false} /><Fumee p={[38.6, 6.4, 9]} t={dt} /></>,
		acteurs: (dt) => passagersBus(PANNE, [0, 0, 0], 1, (i) => eleve(i + 7), (i) => ({yeux: i % 3 === 1 ? "triste" : "blase", bouche: "ligne"}))},
	// 28 — « Tu connais la suite. » : tu hausses les épaules, face caméra
	{l: 64, mot: "Tu", cam: moyen(12, 12, 0), decor: () => <><Soleil cible={[20, 0, 0]} /><Quartier /></>,
		acteurs: (dt) => [toi({pos: [12, 0, 12], tour: 0.1, ...jouer([{t: 0, pose: {}, yeux: "blase", bouche: "ligne"}, {t: 0.3, pose: HAUSSE, yeux: "blase", bouche: "malin"}], dt)})]},
];
