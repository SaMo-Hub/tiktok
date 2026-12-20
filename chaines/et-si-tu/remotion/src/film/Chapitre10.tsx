// CHAPITRE 10 « Deux cents » (lignes 146 à 158) — mis en scène le 15/12/2026 dans le nouveau monde (gabarit : Chapitre1.tsx).
import React from "react";
import {Acteur, Cam, V3, projeter} from "./Scene";
import {Tete} from "../plat/Heros";
import {PAPY2} from "../plat/Troupe2D";
import {ENCRE, Etiquette, Texte, police, pop} from "./Ch1";
import {CROISES, HANCHES, MONTRE, POINTE, SURSAUT, elan, jouer as J} from "./Anim";
import {PlanFilm, gros, moyen} from "./Chapitre1";
import {CHAMBRE_FOND, COULOIR, ChambreDuFond, Couloir, MAISON_X, MaisonFamille, SALON, Salon} from "./lieux/Maison";
import {B, R, S} from "./lieux/Outils";
import {Crepuscule, Voile, lina, maman, papa, papy, pleinPlan, toi, toiCouche} from "./Aides8910";

const ease = (x: number) => Math.min(1, Math.max(0, x));
const CX = CHAMBRE_FOND[0], KX = COULOIR[0], SX = SALON[0], MX = MAISON_X;
const chambre = (v: number) => () => <ChambreDuFond valeur={v} age="ado" />;
const camLit: Cam = {pos: [CX + 2, 2.4, 3], vise: [CX + 1.5, 1.6, -4.4], fov: 38, avance: 0};
const camMolette: Cam = {pos: [CX + 1.5, 4.0, -1.5], vise: [CX + 1.5, 4.05, -7], fov: 30, avance: 0.05};

// ---------------------------------------------------------------- la famille écrasée : de vrais personnages couchés (`couche`), bras en croix
const ecrase = (a: Acteur, cx: number, cz: number, y: number, dir: -90 | 90 = -90, extra: Partial<Acteur> = {}): Acteur => ({...a, pos: [cx - dir / 90 * 1.7 * a.s, y + 0.35, cz], couche: dir, tour: 0.5, yeux: "surpris", bouche: "o", calme: true, pose: {brasDevant: [90, 90], brasFond: [-90, -90], mainDevant: "ouverte", mainFond: "ouverte"}, ...extra});
const FAM = {papa: papa({pos: [0, 0, 0]}), maman: maman({pos: [0, 0, 0]}), lina: lina({pos: [0, 0, 0]}), papy: papy({pos: [0, 0, 0]})};
const aplatis = (dt: number, qui = ["maman", "papy", "papa", "lina"]): Acteur[] => qui.map((k) => {
	const a = (FAM as Record<string, Acteur>)[k];
	if (k === "papa") return ecrase(a, SX - 2.5, 6.2, 0, -90, {nom: k});
	if (k === "maman") return ecrase(a, SX + 1.8, 4.6, 0, 90, {nom: k});
	if (k === "lina") return ecrase(a, SX - 6.5, 3.2, 0, -90, {nom: k, yeux: "triste"});
	return ecrase(a, SX - 4.3, 2.4, 1.5, -90, {nom: k, yeux: "content", bouche: "dents", parle: true, pose: {brasDevant: [90, 90], brasFond: [-90, -90], mainDevant: "ouverte", mainFond: "ouverte", tete: Math.sin(dt * 3)}});
});
const corps = (): React.ReactNode => <R p={[SX - 8.6, 0.6, 3.1]} s={[1.8, 1.2, 1.6]} c="#ffd84a" a={0.2} />;
const CAM_PAPA: Cam = {pos: [SX - 2.6, 1.0, 10.6], vise: [SX - 3.1, 0.9, 6.2], fov: 30, flou: 6, avance: 0};
const Sueur: React.FC<{cam: Cam; dt: number}> = ({cam, dt}) => {const p = projeter(cam, [SX - 3.5, 1.7, 6.2]), k = (dt * 1.2) % 1;
	return <svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}}><g transform={`translate(${p.x + 70} ${p.y + 190 + k * 50}) scale(${p.u / 280})`} opacity={1 - k * 0.5}><path d="M 0 -40 Q 28 0 20 24 Q 0 46 -20 24 Q -28 0 0 -40 Z" fill="#7fd0ff" stroke={ENCRE} strokeWidth={5} /></g></svg>;};
const camFam: Cam = {pos: [SX - 2.5, 2.6, 11.5], vise: [SX - 2.5, 1.4, 4], fov: 44, avance: 0.03};

// ---------------------------------------------------------------- inserts
const Etiq = (dt: number) => (<g><rect x={0} y={0} width={1920} height={1080} fill="#2b2f55" />{Array.from({length: 11}, (_, i) => {const a = (-150 + (i * 300) / 10) * Math.PI / 180;
	return <g key={i}><line x1={960 + Math.sin(a) * 640} y1={1380 - Math.cos(a) * 640} x2={960 + Math.sin(a) * 700} y2={1380 - Math.cos(a) * 700} stroke="#f4f1ea" strokeWidth={12} /></g>;})}
	<g transform={`translate(960 600) rotate(${-4 + Math.sin(dt * 5) * 0.8}) scale(${0.9 + 0.1 * pop(dt)})`}><rect x={-440} y={-190} width={880} height={380} rx={20} fill="#fff6dc" stroke={ENCRE} strokeWidth={10} /><rect x={-440} y={-190} width={140} height={380} fill="#e8d8b4" opacity={0.7} />
		<text textAnchor="middle" y={95} fontSize={300} fill="#1d2a9c" fontFamily="Outfit, sans-serif" fontWeight={900} transform="skewX(-6)">{"200".slice(0, Math.min(3, Math.floor(dt * 3.2)))}</text><text x={-330} y={-100} fontSize={74} fill="#e8343a" fontFamily="Outfit, sans-serif" fontWeight={900}>×2</text></g>
	<text x={960} y={160} textAnchor="middle" fontSize={96} fill="#ffcc00" stroke={ENCRE} strokeWidth={10} paintOrder="stroke fill" {...police}>APRÈS LE 100…</text></g>);
const Carnet = (dt: number) => {const txt = "EXPÉRIENCE N° 48 — PAPY.", n = Math.min(txt.length, Math.floor(dt * 22));
	return (<g><rect x={300} y={90} width={1320} height={900} rx={26} fill="#fbf7ee" stroke={ENCRE} strokeWidth={12} />{Array.from({length: 9}, (_, i) => <line key={i} x1={360} y1={250 + i * 90} x2={1560} y2={250 + i * 90} stroke="#9ad6f7" strokeWidth={5} />)}
		<line x1={420} y1={110} x2={420} y2={970} stroke="#e8343a" strokeWidth={5} />{Array.from({length: 10}, (_, i) => <circle key={i} cx={330} cy={150 + i * 85} r={14} fill="#3a3d48" />)}
		<text x={470} y={400} fontSize={76} fill="#1d2a9c" fontFamily="Outfit, sans-serif" fontWeight={900}>{txt.slice(0, n)}</text>{n >= txt.length && <g transform={`translate(1500 620) scale(${pop(dt - 1.2)})`}><circle r={70} fill="#ffcc00" stroke={ENCRE} strokeWidth={8} /><text textAnchor="middle" y={28} fontSize={90} {...police} fill={ENCRE}>!</text></g>}
		<g transform={`translate(${470 + n * 40} 460) rotate(-30)`}><rect x={0} y={-12} width={260} height={24} rx={8} fill="#ffcc00" stroke={ENCRE} strokeWidth={6} /></g></g>);};
const PEAUX = "#ffe0c2";
const Pied = (dt: number) => (<g stroke={ENCRE} strokeWidth={12} strokeLinejoin="round" strokeLinecap="round"><rect x={520} y={60} width={260} height={520} fill="#2fb7a6" /><rect x={520} y={380} width={260} height={50} fill="#ffd84a" />
	<path d="M 520 580 H 1080 Q 1420 580 1420 720 Q 1420 820 1260 820 H 520 Z" fill={PEAUX} />{[[1270, 640, 56], [1180, 612, 50], [1090, 604, 46], [1010, 610, 40], [940, 622, 34]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={PEAUX} />)}
	<g transform={`translate(960 940) scale(${pop(Math.max(0, dt - 0.2))})`}><Texte x={0} y={0} t="ORTEIL : 0 MM" s={130} c="#e8343a" /></g></g>);
const Doigt = (dt: number) => (<g stroke={ENCRE} strokeWidth={12} strokeLinejoin="round" strokeLinecap="round"><rect x={180} y={520} width={420} height={330} rx={60} fill="#2fb7a6" /><ellipse cx={880} cy={690} rx={300} ry={150} fill={PEAUX} />
	{[0, 1, 3].map((i) => <rect key={i} x={1060} y={560 + i * 62} width={380} height={52} rx={26} fill={PEAUX} />)}<g transform={`rotate(${-18 * Math.max(0, Math.sin(dt * 12))} 1060 620)`}><rect x={1060} y={500} width={400} height={52} rx={26} fill={PEAUX} /></g>
	<g transform={`translate(960 260) scale(${pop(Math.max(0, dt - 0.2))})`}><Texte x={0} y={0} t="UN SEUL DOIGT" s={130} c="#ffcc00" /></g></g>);
const Ecrit = (dt: number) => (<g stroke={ENCRE} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round"><rect x={520} y={160} width={880} height={720} rx={20} fill="#fbf7ee" />{Array.from({length: 7}, (_, i) => <line key={i} x1={580} y1={290 + i * 85} x2={1340} y2={290 + i * 85} stroke="#9ad6f7" strokeWidth={5} />)}
	<polyline points={Array.from({length: Math.min(30, Math.floor(dt * 24) + 1)}, (_, i) => `${600 + i * 22} ${280 + (i % 2) * 34 + Math.floor(i / 15) * 85}`).join(" ")} fill="none" stroke="#1d2a9c" strokeWidth={9} />
	<g transform={`translate(${600 + Math.min(29, Math.floor(dt * 24)) * 22 % 330 + 40} ${300 + Math.floor(Math.min(29, Math.floor(dt * 24)) / 15) * 85}) rotate(-35)`}><rect x={0} y={-14} width={260} height={28} rx={8} fill="#ffcc00" /></g></g>);
const Final = (dt: number) => (<g><g transform="translate(960 450)"><circle r={330} fill="#2b2f55" stroke={ENCRE} strokeWidth={12} /><circle r={270} fill="#fbf7ee" /><g transform="rotate(-20)"><circle r={130} fill="#e8343a" stroke={ENCRE} strokeWidth={10} /><rect x={-14} y={-250} width={28} height={190} fill="#ffd23a" stroke={ENCRE} strokeWidth={6} /></g>
	<g transform={`scale(${0.95 + 0.1 * pop(dt)}) rotate(${Math.sin(dt * 6) * 4})`}><text textAnchor="middle" y={90} fontSize={430} fill={ENCRE} stroke="#fff" strokeWidth={14} paintOrder="stroke fill" {...police}>?</text></g></g>
	<g transform={`translate(960 930) scale(${pop(Math.max(0, dt - 0.3))})`}><Texte x={0} y={0} t="DIS-LE EN COMMENTAIRE" s={118} c="#ffcc00" /></g></g>);
const Bulle: React.FC<{dt: number}> = ({dt}) => {const y = 760 - Math.min(1, dt * 0.9) * 260, k = Math.min(1, dt * 3);
	return (<svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}}><g transform={`translate(960 ${y}) scale(${k})`}><path d="M -230 -190 H 230 Q 290 -190 290 -130 V 130 Q 290 190 230 190 H 60 L 0 290 L -40 190 H -230 Q -290 190 -290 130 V -130 Q -290 -190 -230 -190 Z" fill="#ffffff" stroke={ENCRE} strokeWidth={10} strokeLinejoin="round" />
		<g transform="translate(0 20) scale(1.35)"><Tete {...PAPY2} joues="" tour={0.3} formeYeux={1} yeux="content" bouche={Math.sin(dt * 14) > 0 ? "dents" : "sourire"} /></g></g></svg>);};
const Onde: React.FC<{dt: number}> = ({dt}) => (<svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}}>{[0, 1, 2].map((i) => {const a = (dt * 0.9 + i / 3) % 1; return <circle key={i} cx={960} cy={880} r={80 + a * 520} fill="none" stroke="#ffcc00" strokeWidth={16 * (1 - a) + 3} opacity={1 - a} />;})}</svg>);

export const CHAPITRE10: PlanFilm[] = [
	// 146 — « Vendredi soir, tu rentres à la maison. Tu montes dans ta chambre. Tu t'écroules sur ton lit. »
	{l: 146, cam: {pos: [MX - 5, 1.6, 12], vise: [MX - 5, 2.4, 4], fov: 40, avance: 0.03}, decor: () => <MaisonFamille />,
		acteurs: (dt) => [toi({pos: [MX - 8 + dt * 2.0, 0, 4], tour: 0.85, marche: 8.5, yeux: "blase", bouche: "ligne", pose: {tete: 4}})],
		insert: (dt) => (<><Crepuscule k={0.9} /><Etiquette x={600} y={180} t="VENDREDI SOIR" fond="#e8343a" dt={dt} l={760} /></>)},
	{l: 146, mot: "montes", cam: {pos: [KX, 2.0, 9.5], vise: [KX, 2.2, -2], fov: 40, avance: 0.03}, decor: () => <Couloir ouverte valeur={30} />,
		acteurs: (dt) => [toi({pos: [KX - 3.4 + dt * 2.6, 0, -2], tour: 0.85, marche: 8.5, yeux: "blase", bouche: "ligne"})]},
	{l: 146, mot: "t'écroules", cam: camLit, decor: chambre(100), acteurs: (dt) => (dt < 0.35 ? [toi({pos: [CX + 1.5, 0, -3.4], tour: 0.3, yeux: "blase", bouche: "ligne", pose: {buste: 8 * ease(dt * 4), tete: 6}})] : [toiCouche(CX + 1.5, -4.1, {yeux: "content", bouche: "sourire"}, 1.15)])},
	// 147 — « Cent fois ton poids. Le bonheur. »
	{l: 147, cam: {pos: [CX + 0.2, 2.6, 2.5], vise: [CX - 0.6, 1.5, -4.2], fov: 30, flou: 4, avance: 0}, decor: chambre(100), acteurs: () => [toiCouche(CX + 1.5, -4.1, {yeux: "content", bouche: "sourire"}, 1.15)],
		insert: (dt) => <Etiquette x={1450} y={220} t="×100" fond="#ffcc00" c={ENCRE} dt={dt} l={420} />},
	// 148 — « Sauf que quelque chose a changé. »
	{l: 148, cam: {pos: [CX - 0.8, 2.4, 2.2], vise: [CX - 0.9, 1.4, -4.2], fov: 26, flou: 4, avance: 0}, decor: chambre(100), acteurs: (dt) => [toiCouche(CX + 1.5, -4.1, {yeux: dt > 0.4 ? "surpris" : "content", bouche: dt > 0.4 ? "o" : "sourire"}, 1.15)]},
	// 149 — « La molette. Elle n'est plus sur cent. »
	{l: 149, cam: camMolette, decor: (t) => <ChambreDuFond valeur={t < 0.6 ? 100 : 103} age="ado" />},
	// 150 — « Quelqu'un a collé une étiquette, juste après le cent. Avec un nouveau chiffre, écrit au feutre. »
	{l: 150, cam: {pos: [CX + 2.4, 4.0, -3.4], vise: [CX + 1.5, 4.0, -7], fov: 26, avance: 0.1}, decor: chambre(103)},
	pleinPlan(150, "#2b2f55", Etiq, "nouveau"),
	// 151 — « Deux cents. »
	{l: 151, cam: {pos: [CX + 1.5, 4.05, -3.6], vise: [CX + 1.5, 4.05, -7], fov: 26, avance: 0.08}, decor: chambre(200), insert: (dt) => (<svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}}><g transform={`translate(960 540) scale(${0.6 + 0.8 * pop(dt)})`}><Texte x={0} y={150} t="200" s={560} c="#ffcc00" trait={30} /></g></svg>)},
	// 152 — « En bas, tu entends la voix de Papy. Ah, il est rentré, le petit ? Je lui ai monté un peu son chauffage. Ça caillait, là-haut. »
	{l: 152, cam: {pos: [KX, 2.9, 15.5], vise: [KX, 2.8, -12], fov: 38, avance: 0.03}, decor: () => <Couloir ouverte valeur={30} />, insert: (dt) => <><Onde dt={dt} /><Bulle dt={dt} /></>},
	{l: 152, mot: "Ah", cam: gros(SX + 1, 3, 0.2, 1.0), decor: () => <Salon />, acteurs: (dt) => [papy({pos: [SX + 1, 0, 3], tour: 0.25, parle: true, yeux: "content", bouche: "sourire", pose: {tete: Math.sin(dt * 3) * 2}})]},
	{l: 152, mot: "Ça", cam: {pos: [SX + 1.6, 1.6, 8.4], vise: [SX + 1, 2.2, 3], fov: 38}, decor: () => <Salon />, acteurs: (dt) => [papy({pos: [SX + 1, 0, 3], tour: 0.4, parle: true, ...J([{t: 0, pose: {}, yeux: "content", bouche: "sourire"}, {t: 0.4, pose: {...MONTRE, brasDevant: [-30, 60]}}, {t: 1.0, pose: {brasDevant: [-40, 70], brasFond: [40, -70]}, yeux: "blase"}], dt)})]},
	// 153 — « Tu descends. Toute la famille est dans le salon, devant la télé. Collée au canapé. Incapable de bouger un orteil. »
	{l: 153, cam: camFam, decor: () => <Salon />, objets: corps, acteurs: (dt) => [...aplatis(dt), toi({pos: [SX - 8.4 + Math.min(dt, 1.4) * 3.2, 0, 7], tour: 0.85, marche: dt < 1.4 ? 8.5 : undefined, yeux: "surpris", bouche: "o"})]},
	{l: 153, mot: "Toute", cam: {pos: [SX - 3, 3.2, 9.5], vise: [SX - 4, 3.0, 2.6], fov: 34, avance: 0.04}, decor: () => <Salon />, objets: corps, acteurs: (dt) => aplatis(dt)},
	{l: 153, mot: "Incapable", cam: CAM_PAPA, decor: () => <Salon />, acteurs: (dt) => aplatis(dt, ["papa"]).map((a) => ({...a, yeux: "colere" as const, bouche: "dents" as const, pos: [a.pos[0] + Math.sin(dt * 30) * 0.03, a.pos[1], a.pos[2]] as V3})),
		insert: (dt) => <Sueur cam={CAM_PAPA} dt={dt} />},
	// 154 — « Parce que Papy a trouvé une deuxième molette. Derrière la télé. »
	{l: 154, cam: {pos: [SX + 1.5, 2.8, 11], vise: [SX + 1.5, 2.7, -7], fov: 38, avance: 0.55}, decor: (t) => <Salon molette={t > 1.3} valeur={200} />},
	{l: 154, mot: "Derrière", cam: {pos: [SX + 1.5, 2.7, -1], vise: [SX + 1.5, 2.6, -7], fov: 28, avance: 0.05}, decor: () => <Salon molette valeur={200} />},
	// 155 — « Il est assis au milieu, tout sourire, aplati comme une crêpe. Ah, on est bien là. Enfin une maison bien chauffée. »
	{l: 155, cam: camFam, decor: () => <Salon />, objets: corps, acteurs: (dt) => aplatis(dt).map((a) => (a.nom === "papy" ? {...a, parle: true, yeux: "content" as const, bouche: "dents" as const} : a))},
	{l: 155, mot: "Ah", cam: {pos: [SX - 5.2, 2.7, 7.5], vise: [SX - 5.6, 2.4, 2.4], fov: 30, flou: 4, avance: 0.03}, decor: () => <Salon />, objets: corps, acteurs: (dt) => aplatis(dt).filter((a) => a.nom === "papy").map((a) => ({...a, parle: true, yeux: "content" as const, bouche: "dents" as const}))},
	{l: 155, mot: "Enfin", cam: camFam, decor: () => <Salon />, objets: corps, acteurs: (dt) => aplatis(dt).map((a) => (a.nom === "papy" ? {...a, parle: true, yeux: "content" as const, bouche: "sourire" as const} : a)),
		insert: (dt) => <Voile c="#ffb347" o={0.12 + 0.05 * Math.sin(dt * 4)} />},
	// 156 — « Et Lina, écrasée contre un coussin, arrive à bouger un doigt. Juste assez pour écrire dans son carnet. »
	{l: 156, cam: {pos: [SX - 5, 1.8, 8.5], vise: [SX - 7.5, 0.9, 3.2], fov: 30, avance: 0.04}, decor: () => <Salon />, objets: corps, acteurs: (dt) => aplatis(dt).filter((a) => a.nom === "lina").map((a) => ({...a, yeux: "triste" as const, bouche: "ligne" as const}))},
	pleinPlan(156, "#f2e3c6", Doigt, "bouger"),
	pleinPlan(156, "#f2e3c6", Ecrit, "écrire"),
	// 157 — « Expérience numéro quarante-huit. Papy. »
	pleinPlan(157, "#2fb7a6", Carnet),
	// 158 — « Et toi, tu la mettrais sur combien, la molette de ta chambre ? Dis-le en commentaire. »
	{l: 158, cam: moyen(CX + 5, -5.5, -0.2, {pos: [CX + 4.4, 2.2, 3.5], vise: [CX + 3.2, 2.8, -5.5], fov: 42}), decor: chambre(100), acteurs: (dt) => [toi({pos: [CX + 4.6, 0, -5.4], tour: 0.5, gauche: true, parle: true, ...J([{t: 0, pose: {}, yeux: "ouvert", bouche: "parle"}, {t: 0.2, pose: {brasDevant: [60, 100], mainDevant: "index"}}, {t: 1.4, d: 0.2, pose: {brasDevant: [-10, 6], brasFond: [10, -6]}, tour: 0.1}, {t: 1.5, pose: {...MONTRE, brasDevant: [40, 90]}, yeux: "blase", bouche: "malin"}], dt)})]},
	pleinPlan(158, "#12162a", Final, "Dis"),
];
