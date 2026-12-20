// CHAPITRE 5 « La Crevette » (lignes 65 à 82) : déménagements, bocaux, urgences. Mis en scène le 15/12/2026.
// Gabarit : Chapitre1.tsx. Tous les plans sont calés sur des ancres de la voix ; dt = temps depuis le début du plan.
import React from "react";
import {CamionPoubelle, Elephant, ImmeublePichon, PICHON_X, PONT_X, PontRiviere, ZOO_X, Zoo} from "./lieux/Ailleurs";
import {FETE_X, FeteForaine} from "./lieux/College";
import {MAISON_X, MaisonFamille} from "./lieux/Exterieur";
import {B, C, R, S} from "./lieux/Outils";
import {Quartier, Soleil, Poubelle} from "./Monde";
import {Plein} from "./Ch1";
import {BOUT_DES_DOIGTS, CROISES, HANCHES, HAUSSE, LEVE, MENTON, MONTRE, PANIQUE, POINTE, POINTE_HAUT, SURSAUT, elan, jouer} from "./Anim";
import {Acteur, V3} from "./Scene";
import {PlanFilm, gros, large, moyen} from "./Chapitre1";
import {Bocal, COULPELUCHES, Chariot, Cloche, Coffre, TraineeCloche, ENCRE, Etiquette, Medaille, Peluche, Piano, Texte, eboueur, figurant, forain, lina, maire, pichon, pop, toi, voisin, tete, Fumee} from "./Aides567";

const X = MAISON_X, F = FETE_X, P = PICHON_X, PT = PONT_X, Z = ZOO_X;
const rue = () => <><Soleil cible={[20, 0, 0]} /><Quartier /></>;
const maison = () => <MaisonFamille />;
const fete = () => <FeteForaine />;
const feteP = () => <FeteForaine cloche="partie" />;
const pichonD = () => <ImmeublePichon />;
const pont = () => <PontRiviere />;
const pontR = () => <PontRiviere retourne />;
const jour = (t: string, fond: string, dt: number, c = "#141018") => <Etiquette x={1500} y={170} t={t} fond={fond} c={c} dt={dt} />;
/** Madame Pichon portée à l'horizontale (personnage couché, tête vers la droite). */
const allongee = (pos: V3, a: Partial<Acteur> = {}): Acteur => pichon({pos, couche: 90, tour: 0.5, yeux: "ouvert", bouche: "ligne", ...a});
const Z0 = [0, 0, 0];
const PIANO: V3 = [0.52, 0.8, 0.8];
/** Échelles : bocal 0,5 ; coffre-fort 1,6 ; peluche 0,9 ; médaille 0,45. */
const BOC = 0.45, COF = 0.73, PEL = 0.45;

export const CHAPITRE5: PlanFilm[] = [
	// 0 — « En une semaine, tout le quartier connaît ton nom. » : tu longes le trottoir, des têtes aux fenêtres
	{l: 65, cam: {pos: [32, 2.2, 8.5], vise: [32, 5.0, -6], fov: 46, avance: 0.02}, decor: rue,
		acteurs: (dt) => [toi({pos: [28.6 + dt * 2.4, 0, 1.6], tour: 0.9, marche: 8.5, yeux: "blase", bouche: "ligne"}),
			tete(1, [24.9, 8.5, -10.7], {yeux: "surpris", bouche: "o"}), tete(2, [30, 8.5, -10.7], {yeux: "content", bouche: "sourire"}), tete(3, [35.1, 8.5, -10.7], {yeux: "ouvert", bouche: "dents"}),
			tete(4, [30, 4.0, -10.7], {yeux: "surpris", bouche: "o"}), tete(5, [35.1, 4.0, -10.7], {yeux: "ouvert", bouche: "sourire"}),
			voisin(6, {pos: [37, 0, 1.2], tour: 0.5, gauche: true, yeux: "surpris", bouche: "o", ...jouer([{t: 0, pose: {}}, {t: 0.2, pose: POINTE}], dt)})]},
	// 1 — « … tout le quartier connaît ton nom. » : les voisins te montrent du doigt
	{l: 65, mot: "tout", cam: moyen(32, 3.2, 0, {pos: [32, 1.6, 10.8]}), decor: rue,
		acteurs: (dt) => [voisin(1, {pos: [28.4, 0, 3.4], tour: 0.5, yeux: "surpris", bouche: "o", ...jouer([{t: 0, pose: HANCHES}, {t: 0.2, pose: POINTE}], dt)}),
			voisin(4, {pos: [31.8, 0, 2.9], tour: 0.4, gauche: true, yeux: "content", bouche: "dents", ...jouer([{t: 0, pose: CROISES}, {t: 0.35, pose: POINTE_HAUT}], dt)}),
			voisin(0, {pos: [35.4, 0, 3.4], tour: 0.5, gauche: true, yeux: "ouvert", bouche: "sourire", ...jouer([{t: 0, pose: {}}, {t: 0.5, pose: POINTE}], dt)}),
			toi({pos: [24.6, 0, 3.0], s: 0.9, tour: 0.8, yeux: "blase", bouche: "ligne", pose: {tete: 6}})]},
	// 2 — « Enfin, ton surnom. »
	{l: 66, cam: gros(30, 3), decor: rue, acteurs: (dt) => [toi({pos: [30, 0, 3], tour: 0.2, ...jouer([{t: 0, pose: {}, yeux: "blase", bouche: "ligne"}, {t: 0.6, pose: HAUSSE, yeux: "triste", bouche: "triste"}], dt)})]},
	// 3 — « Lina a fait imprimer des cartes de visite. » : elle en distribue
	{l: 66, mot: "Lina", cam: moyen(22, 2.4, 0, {pos: [22, 1.6, 9.8]}), decor: rue,
		acteurs: (dt) => [lina({pos: [20.2, 0, 2.4], tour: 0.5, yeux: "content", bouche: "sourire", ...jouer([{t: 0, pose: {brasDevant: [-30, 60]}}, {t: 0.5, pose: MONTRE}, {t: 1.3, pose: {brasDevant: [-30, 60]}}], dt)}),
			voisin(2, {pos: [24.0, 0, 2.4], tour: 0.5, gauche: true, yeux: "ouvert", bouche: "ligne", ...jouer([{t: 0, pose: CROISES}, {t: 0.9, pose: MONTRE, bouche: "sourire"}], dt)}),
			voisin(5, {pos: [27.4, 0, 2.8], tour: 0.5, gauche: true, yeux: "ouvert", bouche: "sourire", pose: {brasDevant: [50, 84], mainDevant: "ouverte"}})]},
	// 4 — la carte de visite, en insert
	{l: 66, mot: "La", cam: large(0, 0), decor: () => null, insert: (dt) => (<Plein fond="#2fb7a6">
		<g transform={`translate(960 520) scale(${1.1 * pop(dt)}) rotate(-5)`}><rect x={-520} y={-290} width={1040} height={580} rx={40} fill="#fff8e4" stroke={ENCRE} strokeWidth={14} />
			<rect x={-490} y={-260} width={980} height={520} rx={26} fill="none" stroke="#e8343a" strokeWidth={8} strokeDasharray="26 16" />
			<Texte x={0} y={-60} t="LA CREVETTE" s={170} c="#e8343a" trait={14} />
			<g transform={`translate(0 ${60 + (1 - pop(Math.max(0, dt - 0.6))) * 40}) scale(${pop(Math.max(0, dt - 0.6))})`}><Texte x={0} y={40} t="DÉMÉNAGEMENTS · BOCAUX · URGENCES" s={44} c="#141018" trait={0} /></g>
			<circle cx={-380} cy={190} r={36} fill="#ffcc00" stroke={ENCRE} strokeWidth={8} /><Texte x={-380} y={206} t="☎" s={44} c="#141018" trait={0} /><Texte x={150} y={206} t="06 12 34 56 78" s={52} c="#141018" trait={0} /></g></Plein>)},
	// 5 — « Lundi, madame Pichon. » : l'immeuble, Mme Pichon en bas
	{l: 67, cam: {pos: [P + 5, 0.8, 16], vise: [P + 2, 5, 0], fov: 52, avance: 0.03}, decor: pichonD,
		acteurs: (dt) => [pichon({pos: [P + 3, 0.3, 5.0], s: 1.35, tour: 0.3, yeux: "ouvert", bouche: "sourire", ...jouer([{t: 0, pose: {}}, {t: 0.5, pose: POINTE_HAUT}], dt)})],
		insert: (dt) => jour("LUNDI", "#ffcc00", dt)},
	// 6 — « Quatrième étage, sans ascenseur. » : contre-plongée sur le balcon et le piano
	{l: 67, mot: "Quatrième", cam: {pos: [P + 3, 1.6, 24], vise: [P, 23, 0], fov: 50, avance: 0.04}, decor: pichonD,
		acteurs: () => [], insert: (dt) => <Etiquette x={1440} y={900} t="4ᵉ ÉTAGE" fond="#e8343a" dt={dt} l={620} />},
	// 7 — « Elle veut descendre son piano. »
	{l: 67, mot: "Elle", cam: moyen(P + 3, 6, 0, {pos: [P + 3, 1.6, 14.5]}), decor: pichonD,
		acteurs: (dt) => [pichon({pos: [P + 3, 0.3, 6.0], s: 1.0, tour: 0.4, parle: true, yeux: "triste", ...jouer([{t: 0, pose: MONTRE}, {t: 0.6, pose: {...POINTE_HAUT, tete: -6}}], dt)})]},
	// 8 — « Tu prends le piano sous un bras. » : un piano droit (2,7 × 2,3) sous le bras gauche
	{l: 68, cam: {pos: [P + 4, 1.9, 16], vise: [P + 4, 2.2, 6], fov: 40, avance: 0.02}, decor: pichonD,
		objets: (dt) => <Piano p={[P + 5.7, 0.5 + elan(dt / 0.5) * 0.6, 5.6]} rot={[0, 0.15, 0.05]} s={PIANO} />,
		acteurs: (dt) => [toi({pos: [P + 4.0, 0, 6.2], tour: 0.4, yeux: "blase", bouche: "malin", ...jouer([{t: 0, pose: HANCHES}, {t: 0.15, d: 0.5, pose: {brasFond: [30, -70], brasDevant: [-60, 40], mainFond: "ouverte"}}], dt)})]},
	// 9 — « Madame Pichon sous l'autre, parce qu'elle a mal aux genoux. » : elle, couchée sous le bras droit
	{l: 68, mot: "Madame", cam: {pos: [P + 4, 1.9, 16], vise: [P + 4, 2.2, 6], fov: 40, avance: 0.02}, decor: pichonD,
		objets: () => <Piano p={[P + 5.7, 1.1, 5.6]} rot={[0, 0.15, 0.05]} s={PIANO} />,
		acteurs: (dt) => [toi({pos: [P + 4.0, 0, 6.2], tour: 0.4, yeux: "blase", bouche: "ligne", pose: {brasFond: [30, -70], brasDevant: [-60, 40], mainFond: "ouverte", tete: Math.sin(dt * 3) * 2}}),
			allongee([P + 3.1, 1.0 + elan(dt / 0.5) * 0.2, 6.0], {couche: -90, pose: {tete: 10}, yeux: "triste", bouche: "triste", parle: dt > 0.6})]},
	// 10 — « Et tu descends par le balcon. » : de balcon en balcon, cadre sur deux étages
	{l: 68, mot: "Et", cam: {pos: [P + 4, 16.5, 15], vise: [P + 4, 17.2, 4], fov: 46, avance: 0}, decor: pichonD,
		objets: (dt) => <Piano p={[P + 5.7, 21.2 - dt * 4.6, 4.6]} rot={[0, 0.15, 0.08]} s={PIANO} />,
		acteurs: (dt) => {const y = 20.4 - dt * 4.6; return [toi({pos: [P + 4.0, y, 4.8], tour: 0.5, marche: 7, yeux: "ouvert", bouche: "o", pose: {brasFond: [30, -70], brasDevant: [-60, 40]}}),
			allongee([P + 3.1, y + 1.0, 5.4], {couche: -90, yeux: "surpris", bouche: "o"})];}},
	// 11 — « Mardi, le camion des éboueurs ne démarre pas. »
	{l: 69, cam: {pos: [47, 2.8, 25.5], vise: [48, 3.8, 12], fov: 48, avance: 0.03}, decor: rue, objets: (dt) => <><CamionPoubelle p={[48, 0, 12]} /><Fumee p={[56.3, 6.2, 12]} t={dt} /></>,
		acteurs: (dt) => [eboueur(0, {pos: [41.4, 0, 15.5], tour: 0.5, yeux: "triste", bouche: "ligne", ...jouer([{t: 0, pose: MENTON}, {t: 1.0, pose: HAUSSE}], dt)}),
			eboueur(1, {pos: [53.5, 0, 16.2], tour: 0.5, gauche: true, yeux: "blase", bouche: "ligne", ...jouer([{t: 0, pose: HANCHES}, {t: 0.7, pose: PANIQUE}], dt)})],
		insert: (dt) => jour("MARDI", "#2fb7a6", dt, "#fff")},
	// 12 — « Tu fais toute la tournée à pied. » : le camion sur l'épaule
	{l: 69, mot: "Tu", cam: {pos: [20, 2.8, 22.5], vise: [20, 4.8, 11], fov: 48, avance: 0}, decor: rue, dx: (dt) => -dt * 4.2,
		objets: (dt) => <><CamionPoubelle p={[20 - 3.4 - dt * 4.2, 3.3 + Math.abs(Math.sin(dt * 8.5)) * 0.12, 11]} rot={[0, 0, -1 + Math.sin(dt * 4.25)]} /><Poubelle p={[22.4 - dt * 4.2, 2.5 + Math.abs(Math.sin(dt * 8.5)) * 0.1, 12.4]} /></>,
		acteurs: (dt) => [toi({pos: [20, 0, 13], tour: 0.8, marche: 8.5, yeux: "blase", bouche: "malin", pose: {brasDevant: [-150, -172], mainDevant: "ouverte", brasFond: [60, 120], mainFond: "poing"}}),
			eboueur(0, {pos: [12.8, 0, 15], tour: 0.8, marche: 8.5, yeux: "surpris", bouche: "o"}), eboueur(1, {pos: [10, 0, 15.8], tour: 0.8, marche: 8.5, yeux: "surpris", bouche: "dents"})]},
	// 13 — « Avec le camion. » : les éboueurs ébahis
	{l: 69, mot: "Avec", cam: {pos: [20, 2.2, 22.5], vise: [20, 2.7, 15], fov: 38, avance: 0.02}, decor: rue,
		acteurs: (dt) => [eboueur(0, {pos: [18.0, 0, 15], tour: 0.2, yeux: "surpris", bouche: "o", ...jouer([{t: 0, pose: {}}, {t: 0.2, pose: SURSAUT}], dt)}),
			eboueur(1, {pos: [22.0, 0, 15.4], tour: 0.2, gauche: true, yeux: "surpris", bouche: "dents", ...jouer([{t: 0, pose: {}}, {t: 0.35, pose: {brasDevant: [-128, 170], brasFond: [128, -170], mainDevant: "ouverte", mainFond: "ouverte"}}], dt)})]},
	// 14 — « Mercredi, toute la rue fait la queue devant chez toi. » : la file, un bocal à la main
	{l: 70, cam: {pos: [X - 2.3, 2.4, 13.5], vise: [X - 2.3, 2.8, 3.6], fov: 46, avance: 0.03}, decor: maison,
		acteurs: (dt) => [...[0, 1, 2, 3].map((i) => voisin(i, {pos: [X + 0.6 - i * 2.8, 0, 3.6 + (i % 2) * 0.5], tour: 0.5, gauche: i > 0, yeux: i % 3 ? "ouvert" : "blase", bouche: i % 2 ? "sourire" : "ligne", pose: {brasDevant: [50, 84], mainDevant: "moufle", tete: Math.sin(dt * 2 + i) * 3, buste: Math.sin(dt * 1.6 + i)}})),
			lina({pos: [X + 3.6, 0, 3.8], tour: 0.5, gauche: true, yeux: "content", bouche: "sourire", pose: {brasDevant: [40, 70], mainDevant: "poing"}})],
		objets: () => <>{[0, 1, 2, 3].map((i) => <Bocal key={i} p={[X + 0.6 - i * 2.8 + (i > 0 ? -1.2 : 1.2), 1.3, 3.6 + (i % 2) * 0.5 + 0.3]} c={["#58b84a", "#c8333a", "#e8a02a", "#b06cff"][i % 4]} s={BOC} />)}</>,
		insert: (dt) => jour("MERCREDI", "#e8343a", dt)},
	// 15 — « Avec des bocaux. » : le premier de la file, son bocal dans la main
	{l: 70, mot: "Avec", cam: {pos: [X + 1.4, 2.0, 9.6], vise: [X + 0.4, 2.2, 3.6], fov: 40, avance: 0.03}, decor: maison,
		objets: (dt) => <Bocal p={[X + 0.2, 1.3 + Math.sin(dt * 3) * 0.03, 3.9]} c="#c8333a" s={BOC} />,
		acteurs: (dt) => [voisin(2, {pos: [X - 1.2, 0, 3.6], tour: 0.4, yeux: "ouvert", bouche: "sourire", ...jouer([{t: 0, pose: HANCHES}, {t: 0.2, pose: MONTRE}], dt)}),
			lina({pos: [X + 1.9, 0, 4.4], tour: 0.5, gauche: true, yeux: "ouvert", bouche: "parle", parle: true, pose: {brasDevant: [-70, 30], mainDevant: "poing"}})]},
	// 16 — « Des cornichons. » : gros plan, le bocal dans la main du voisin
	{l: 71, cam: {pos: [X + 3.4, 2.1, 10.2], vise: [X + 3.2, 2.0, 6], fov: 30, flou: 5}, decor: maison,
		objets: (dt) => <group position={[X + 4.45, 1.4, 6.5]} rotation={[0, 0.5 + dt * 0.5, 0]}><Bocal p={[0, 0, 0]} c="#58b84a" s={BOC} couvercle="#ffd23a" /></group>,
		acteurs: () => [voisin(3, {pos: [X + 3.2, 0, 6], s: 0.9, tour: 0.2, yeux: "content", bouche: "dents", pose: {brasDevant: [50, 84], mainDevant: "ouverte"}})],
		insert: (dt) => <Etiquette x={600} y={160} t="CORNICHONS" fond="#58b84a" dt={dt} l={900} />},
	// 17 — « Des confitures de mille neuf cent quatre-vingt-sept. »
	{l: 71, mot: "confitures", cam: {pos: [X + 3.4, 2.1, 10.2], vise: [X + 3.2, 2.0, 6], fov: 30, flou: 5}, decor: maison,
		objets: (dt) => <group position={[X + 2.0, 1.4, 6.5]} rotation={[0, -0.4 - dt * 0.4, 0]}><Bocal p={[0, 0, 0]} c="#7a1f5a" s={BOC} couvercle="#f4f1ea" /></group>,
		acteurs: () => [voisin(4, {pos: [X + 3.2, 0, 6], s: 0.9, tour: 0.2, gauche: true, yeux: "ouvert", bouche: "sourire", pose: {brasDevant: [50, 84], mainDevant: "ouverte"}})],
		insert: (dt) => <Etiquette x={1250} y={160} t="CONFITURE · 1987" fond="#a8307a" dt={dt} l={1000} />},
	// 18 — « Un monsieur a même apporté un coffre-fort… »
	{l: 71, mot: "Un", cam: {pos: [X + 3.2, 2.0, 10], vise: [X + 3.0, 2.0, 3.6], fov: 40, avance: 0.03}, decor: maison,
		objets: () => <Coffre p={[X + 4.0, 0.35, 3.8]} s={COF} rot={-0.3} />,
		acteurs: (dt) => [voisin(2, {pos: [X + 1.6, 0, 4], tour: 0.3, yeux: "triste", bouche: "triste", ...jouer([{t: 0, pose: {buste: 8, brasDevant: [50, 84]}}, {t: 0.8, pose: {...HAUSSE, buste: 8}}], dt)})]},
	// 19 — « … dont il a perdu la clé. »
	{l: 71, mot: "coffre-fort", cam: {pos: [X + 4.6, 1.9, 8.2], vise: [X + 4.4, 1.5, 3.8], fov: 36, flou: 4}, decor: maison,
		objets: (dt) => <Coffre p={[X + 4.2, 0.35, 3.8]} s={COF} rot={-0.3 + Math.sin(dt * 2) * 0.05} />,
		acteurs: () => [voisin(2, {pos: [X + 2.4, 0, 3.8], s: 1.0, tour: 0.3, yeux: "triste", bouche: "triste", pose: HAUSSE})]},
	// 20 — « Tu l'ouvres… » : un doigt
	{l: 72, cam: {pos: [X + 4.6, 2.2, 10.5], vise: [X + 4.4, 1.7, 3.6], fov: 40, avance: 0.03}, decor: maison,
		objets: () => <Coffre p={[X + 5.6, 0.35, 3.8]} s={COF} rot={-0.3} />,
		acteurs: (dt) => [toi({pos: [X + 3.0, 0, 3.8], tour: 0.5, yeux: "blase", bouche: "ligne", ...jouer([{t: 0, pose: HANCHES}, {t: 0.25, pose: BOUT_DES_DOIGTS}], dt)}),
			voisin(2, {pos: [X + 8.0, 0, 4.2], tour: 0.4, gauche: true, yeux: "ouvert", bouche: "ligne", pose: CROISES})]},
	// 21 — « … comme une boîte de thon. » : la porte se replie
	{l: 72, mot: "comme", cam: {pos: [X + 4.8, 2.4, 9.5], vise: [X + 5.0, 1.8, 3.6], fov: 38, avance: 0.02}, decor: maison,
		objets: (dt) => <Coffre p={[X + 5.6, 0.35, 3.8]} s={COF} rot={-0.3} porte={elan(Math.min(1, dt / 0.6))} />,
		acteurs: (dt) => [toi({pos: [X + 3.0, 0, 3.8], tour: 0.5, yeux: "blase", bouche: "malin", pose: BOUT_DES_DOIGTS}),
			voisin(2, {pos: [X + 8.2, 0, 4.4], tour: 0.4, gauche: true, yeux: "surpris", bouche: "o", ...jouer([{t: 0, pose: CROISES}, {t: 0.5, pose: SURSAUT}], dt)})]},
	// 22 — « Jeudi, la fête foraine. »
	{l: 73, cam: {pos: [F + 6, 4.2, 21], vise: [F - 1, 6.0, -8], fov: 56, avance: 0.03}, decor: fete,
		acteurs: (dt) => [toi({pos: [F - 2, 0, 11], tour: 0.3, yeux: "ouvert", bouche: "sourire", pose: {tete: Math.sin(dt * 2) * 3}}), lina({pos: [F - 5.2, 0, 11.3], tour: 0.2, yeux: "content", bouche: "sourire"}),
			figurant(3, {pos: [F + 6, 0, 11.5], tour: 0.5, gauche: true, yeux: "content", bouche: "sourire"}), figurant(5, {pos: [F - 10, 0, 12.6], tour: 0.5, yeux: "ouvert", bouche: "sourire"})],
		insert: (dt) => jour("JEUDI", "#b06cff", dt, "#fff")},
	// 23 — « Le stand du marteau. »
	{l: 73, mot: "stand", cam: {pos: [F + 1.5, 3.4, 11], vise: [F - 0.3, 3.2, -8], fov: 44, avance: 0.04}, decor: fete,
		acteurs: (dt) => [toi({pos: [F - 2.6, 0, 4.0], tour: 0.3, yeux: "ouvert", bouche: "sourire", ...jouer([{t: 0, pose: {}}, {t: 0.4, pose: HANCHES}], dt)}), lina({pos: [F - 6.4, 0, 4.4], tour: 0.2, yeux: "content", bouche: "sourire"})]},
	// 24 — « Celui où il faut faire monter le palet jusqu'à la cloche. » : contre-plongée sur le mât
	{l: 73, mot: "Celui", cam: {pos: [F + 3, 2.2, 12], vise: [F, 11, -9], fov: 52, avance: 0.04}, decor: fete},
	// 25 — « Le forain te regarde. Il rigole. »
	{l: 74, cam: {pos: [F + 1.2, 2.0, 11.4], vise: [F + 0.8, 2.5, 3.2], fov: 40, avance: 0.03}, decor: fete,
		acteurs: (dt) => [forain({pos: [F + 3.6, 0, 3.2], tour: 0.35, gauche: true, yeux: "content", bouche: "dents", pose: {...CROISES, saut: Math.abs(Math.sin(dt * 9)) * 5, buste: Math.sin(dt * 9) * 2}}),
			toi({pos: [F - 2.2, 0, 3.6], s: 0.95, tour: 0.4, yeux: "blase", bouche: "ligne", pose: {tete: 4}})]},
	// 26 — « Vas-y, la crevette. »
	{l: 74, mot: "Vas-y", cam: gros(F + 3.6, 3.2, -0.3, 1.05), decor: fete,
		acteurs: (dt) => [forain({pos: [F + 3.6, 0, 3.2], tour: 0.25, gauche: true, parle: true, yeux: "content", pose: {...CROISES, tete: Math.sin(dt * 8) * 2}})]},
	// 27 — « Tu tapes. » : un doigt levé
	{l: 75, cam: gros(F - 2.4, 3.6, 0.3), decor: fete,
		acteurs: (dt) => [toi({pos: [F - 2.4, 0, 3.6], tour: 0.2, ...jouer([{t: 0, pose: {}, yeux: "blase", bouche: "ligne"}, {t: 0.25, pose: {brasDevant: [-128, -176], mainDevant: "index"}, bouche: "malin"}], dt)})]},
	// 28 — « Du bout des doigts. » : l'index frappe la plaque
	{l: 75, mot: "Du", cam: {pos: [F + 1.0, 2.6, 8.6], vise: [F + 0.4, 2.0, -1.6], fov: 36, avance: 0.03}, decor: fete,
		acteurs: (dt) => [toi({pos: [F - 1.2, 0, 1.0], tour: 0.5, yeux: "blase", bouche: "ligne", ...jouer([{t: 0, pose: {brasDevant: [20, 60], mainDevant: "index"}}, {t: 0.2, d: 0.25, pose: {brasDevant: [55, 96], mainDevant: "index"}}], dt)})]},
	// 29 — « La cloche s'en va. » : elle part en grand, avec traînée et « DING », puis rapetisse
	{l: 76, cam: {pos: [F + 2, 15, 7], vise: [F, 19, -6], fov: 42, avance: 0}, decor: feteP,
		objets: (dt) => {const p: V3 = [F, 15.5 + dt * 4 + dt * dt * 3, -6.2 - dt * dt * 12 - dt * 2]; return (<><Cloche p={p} rot={[0, 0, Math.sin(dt * 14) * 0.25]} s={1.6} /><TraineeCloche p={[p[0], p[1] - 2.2, p[2]]} l={Math.min(8, dt * 18)} /></>);},
		insert: (dt) => <Etiquette x={480} y={260} t="DING !" fond="#ffcc00" c={ENCRE} dt={dt} l={560} />},
	// 30 — « Avec le mât. » : le mât file derrière
	{l: 76, mot: "Avec", cam: {pos: [F + 4, 3, 14], vise: [F, 16, -9], fov: 56, avance: 0.02}, decor: feteP,
		objets: (dt) => <group position={[F, 0.6 + dt * dt * 24 + dt * 3, -6.5]} rotation={[0, 0, dt * 0.5]}><B p={[0, 9.5, -0.5]} s={[6.2, 19, 0.5]} c="#2a2a55" /><B p={[0, 9.2, -0.1]} s={[3.4, 12.1, 0.1]} c="#ffd23a" />{[-3, 3].map((x) => <C key={x} p={[x, 9, 0.2]} r={0.3} h={18} c="#ffd23a" n={10} />)}</group>},
	// 31 — « Avec le stand. » : le stand entier décolle
	{l: 76, mot: "Avec", occ: 2, cam: {pos: [F + 6, 3, 20], vise: [F, 9, -4], fov: 56, avance: 0.02}, decor: feteP,
		objets: (dt) => <group position={[F, 0.3 + dt * dt * 22 + dt * 2, -4]} rotation={[dt * 0.4, dt * 0.8, dt * 0.5]}><R p={[0, 0.3, 0]} s={[11, 0.6, 7.4]} c="#c8333a" a={0.06} /><R p={[0, 1.25, -1.6]} s={[3.2, 1.2, 2.6]} c="#2a4aa8" a={0.1} />
			<B p={[-5.2, 1.6, 3.4]} s={[0.2, 2, 0.2]} c="#ffd23a" /><B p={[5.2, 1.6, 3.4]} s={[0.2, 2, 0.2]} c="#ffd23a" /></group>},
	// 32 — « Le forain te donne toutes les peluches. » : la pile grandit au-dessus de toi
	{l: 77, cam: {pos: [F + 1, 3.2, 11.5], vise: [F, 4.0, 3.4], fov: 50, avance: 0}, decor: feteP,
		objets: (dt) => <>{Array.from({length: Math.min(12, Math.floor(dt * 10))}, (_, i) => <Peluche key={i} p={[F - 2.0 + Math.sin(i * 1.7 + dt * 1.4) * 0.25, 3.2 + i * 0.52, 3.2]} c={COULPELUCHES[i % 8]} s={PEL} licorne={i % 3 === 0} rot={i * 0.7} />)}</>,
		acteurs: (dt) => [toi({pos: [F - 2.0, 0, 3.6], tour: 0.3, yeux: dt > 0.8 ? "surpris" : "blase", bouche: "o", pose: {brasDevant: [-100, -150], brasFond: [100, 150], mainDevant: "ouverte", mainFond: "ouverte", buste: Math.sin(dt * 4) * 2}}),
			forain({pos: [F + 3.4, 0, 3.6], tour: 0.3, gauche: true, yeux: "content", bouche: "sourire", ...jouer([{t: 0, pose: HANCHES}, {t: 0.3, pose: MONTRE}], dt)})]},
	// 33 — « Toutes. » : la pile dépasse
	{l: 77, mot: "Toutes", occ: 2, cam: {pos: [F + 0.6, 4.6, 12.4], vise: [F - 1.4, 5.6, 3.4], fov: 54, avance: 0}, decor: feteP,
		objets: (dt) => <>{Array.from({length: 16}, (_, i) => <Peluche key={i} p={[F - 2.0 + Math.sin(i * 1.7 + dt * 1.4) * (0.15 + i * 0.02), 3.2 + i * 0.52, 3.2]} c={COULPELUCHES[i % 8]} s={PEL} licorne={i % 3 === 0} rot={i * 0.7} />)}</>,
		acteurs: (dt) => [toi({pos: [F - 2.0, 0, 3.6], tour: 0.3, yeux: "surpris", bouche: "o", pose: {brasDevant: [-100, -150], brasFond: [100, 150], mainDevant: "ouverte", mainFond: "ouverte", buste: Math.sin(dt * 5) * 3, saut: Math.abs(Math.sin(dt * 5)) * 3}})]},
	// 34 — « Même celle qu'il serrait dans ses bras. »
	{l: 77, mot: "Même", cam: {pos: [F + 4.2, 2.4, 9], vise: [F + 4.2, 2.0, 3.6], fov: 36, flou: 3}, decor: feteP,
		objets: (dt) => <Peluche p={[F + 4.9, 1.05 + Math.sin(dt * 2) * 0.03, 3.9]} c="#b9783e" s={PEL} />,
		acteurs: (dt) => [forain({pos: [F + 3.2, 0, 3.6], s: 1.0, tour: 0.3, yeux: "triste", bouche: "triste", ...jouer([{t: 0, pose: CROISES}, {t: 0.5, pose: {...MONTRE, tete: 5}}], dt)})]},
	// 35 — « Lina repart avec quarante-deux licornes. » : Lina en plan moyen, le chariot et sa pile dans le cadre
	{l: 78, cam: {pos: [F + 0.4, 2.4, 17.6], vise: [F + 0.4, 2.4, 10], fov: 44, avance: 0}, decor: feteP, dx: (dt) => dt * 2.6,
		objets: (dt) => <Chariot p={[F + 2 - 3.1 + dt * 2.6, 0, 10.2]} n={20} t={dt} />,
		acteurs: (dt) => [lina({pos: [F + 2, 0, 10.4], tour: 0.85, gauche: true, marche: 8.5, yeux: "content", bouche: "sourire", pose: {brasDevant: [-30, 70], mainDevant: "poing"}})]},
	// 36 — « Elle note… » : gros plan de Lina qui écrit
	{l: 78, mot: "Elle", cam: gros(F + 2, 10, 0.2, 0.8), decor: feteP,
		acteurs: (dt) => [lina({pos: [F + 2, 0, 10], tour: 0.2, yeux: "ouvert", bouche: "ligne", ...jouer([{t: 0, pose: {brasDevant: [60, 100], mainDevant: "index"}}, {t: 0.3, pose: {brasDevant: [64 + Math.sin(dt * 14) * 6, 104], mainDevant: "index"}}], dt)})]},
	// 37 — « … vingt pour cent, ça fait huit licornes virgule quatre. » : le carnet
	{l: 78, mot: "vingt", cam: large(0, 0), decor: () => null, insert: (dt) => (<Plein fond="#2fb7a6">
		<g transform={`translate(960 540) scale(${pop(dt)}) rotate(-3)`}><rect x={-560} y={-380} width={1120} height={760} rx={30} fill="#fff8e4" stroke={ENCRE} strokeWidth={14} />
			{[-250, -160, -70, 20, 110, 200, 290].map((y) => <line key={y} x1={-520} x2={520} y1={y} y2={y} stroke="#9bc4e8" strokeWidth={5} />)}<line x1={-440} x2={-440} y1={-370} y2={370} stroke="#e8343a" strokeWidth={5} />
			<g transform={`scale(${pop(Math.max(0, dt - 0.4))})`}><Texte x={0} y={-130} t="20 % =" s={190} c="#141018" trait={0} /></g>
			<g transform={`translate(0 120) scale(${pop(Math.max(0, dt - 1.1))})`}><Texte x={0} y={0} t="8,4 LICORNES" s={150} c="#e8343a" trait={0} /></g></g></Plein>)},
	// 38 — « Vendredi, le maire t'appelle. »
	{l: 79, cam: gros(38, 3), decor: rue, acteurs: (dt) => [maire({pos: [38, 0, 3], tour: 0.25, yeux: "ouvert", bouche: "parle", parle: true, ...jouer([{t: 0, pose: HANCHES}, {t: 0.35, pose: {brasDevant: [-140, 168], brasFond: [20, -80], mainDevant: "poing"}}], dt)})],
		insert: (dt) => jour("VENDREDI", "#ff8a1f", dt)},
	// 39 — « Le vieux pont sur la rivière… » : vu de côté, nous deux au premier plan
	{l: 79, mot: "vieux", cam: {pos: [PT + 31, 6.5, 16], vise: [PT + 17, 5.8, 2], fov: 42, avance: 0.03}, decor: pont,
		acteurs: () => [toi({pos: [PT + 24.5, 5.1, 6.5], tour: 0.7, gauche: true, yeux: "blase", bouche: "ligne"}), maire({pos: [PT + 27.2, 5.1, 6.9], tour: 0.7, gauche: true, yeux: "triste", bouche: "ligne", pose: CROISES})]},
	// 40 — « … est fermé depuis six ans. » : la barrière
	{l: 79, mot: "fermé", cam: {pos: [PT + 27, 7.0, 13], vise: [PT + 20, 7.4, 0], fov: 38, avance: 0.03}, decor: pont,
		acteurs: (dt) => [toi({pos: [PT + 22.4, 5.1, 1.6], tour: 0.85, yeux: "blase", bouche: "ligne"}), maire({pos: [PT + 25.0, 5.1, 1.8], tour: 0.85, yeux: "triste", bouche: "ligne", ...jouer([{t: 0, pose: CROISES}, {t: 0.5, pose: MONTRE}], dt)})],
		insert: (dt) => <Etiquette x={960} y={880} t="FERMÉ DEPUIS 6 ANS" fond="#e8343a" dt={dt} l={1300} />},
	// 41 — « Trop cher à réparer. »
	{l: 79, mot: "Trop", cam: {pos: [PT + 24.4, 7.4, 10.8], vise: [PT + 24.1, 7.4, 6.4], fov: 30, flou: 6}, decor: pontR,
		acteurs: (dt) => [maire({pos: [PT + 24.4, 5.1, 6.4], tour: 0.2, parle: true, ...jouer([{t: 0, pose: {}, yeux: "triste"}, {t: 0.3, pose: HAUSSE}], dt)})]},
	// 42 — « Tu le soulèves. » : dessous, bras levés, la caméra tremble
	{l: 80, cam: {pos: [PT + 4, 1.2, 17], vise: [PT + 4, 4.0, 2], fov: 46, avance: 0}, decor: pont, dx: (dt) => Math.sin(dt * 46) * 0.12 * Math.min(1, dt * 3),
		acteurs: (dt) => [toi({pos: [PT + 4, 0.3, 10], tour: 0.2, yeux: "colere", bouche: "dents", ...jouer([{t: 0, pose: {...HANCHES, buste: 6}}, {t: 0.3, pose: {...LEVE, buste: 4}}], dt)})]},
	// 43 — « Tu le retournes. » : l'effort
	{l: 80, mot: "Tu", occ: 2, cam: gros(PT + 4, 10, 0.2, 0.95), decor: pont, dx: (dt) => Math.sin(dt * 50) * 0.08,
		acteurs: (dt) => [toi({pos: [PT + 4, 0.3, 10], tour: 0.2, yeux: "colere", bouche: "dents", pose: {...LEVE, saut: Math.abs(Math.sin(dt * 12)) * 4}})]},
	// 44 — « Et tu le reposes. » : le pont à l'envers, toi satisfait
	{l: 80, mot: "Et", cam: {pos: [PT + 7, 6.8, 12], vise: [PT + 2, 6.0, 0], fov: 44, avance: 0.03}, decor: pontR,
		acteurs: (dt) => [toi({pos: [PT + 2, 5.1, 3], tour: 0.2, ...jouer([{t: 0, pose: LEVE, yeux: "colere", bouche: "ligne"}, {t: 0.3, pose: HANCHES, yeux: "blase", bouche: "malin"}], dt)})]},
	// 45 — « Le maire veut te remettre une médaille. »
	{l: 81, cam: {pos: [PT + 24, 5.8, 17], vise: [PT + 24, 6.8, 6], fov: 40, avance: 0.03}, decor: pontR,
		objets: () => <Medaille p={[PT + 22.6, 6.7, 6.9]} s={0.3} />,
		acteurs: (dt) => [maire({pos: [PT + 21, 5.1, 6.4], tour: 0.3, yeux: "content", bouche: "sourire", parle: true, ...jouer([{t: 0, pose: HANCHES}, {t: 0.3, pose: MONTRE}], dt)}), toi({pos: [PT + 26.2, 5.1, 6.4], tour: 0.3, gauche: true, yeux: "blase", bouche: "ligne"})]},
	// 46 — « Tu la prends du bout des doigts. »
	{l: 81, mot: "Tu", cam: {pos: [PT + 24.8, 7.4, 11], vise: [PT + 24.4, 7.4, 6.4], fov: 32, flou: 3}, decor: pontR,
		objets: (dt) => <Medaille p={[PT + 22.8 + elan(dt / 0.5) * 0.6, 6.9, 6.9]} s={0.3} />,
		acteurs: (dt) => [toi({pos: [PT + 24.4, 5.1, 6.4], tour: 0.3, gauche: true, yeux: "blase", bouche: "malin", ...jouer([{t: 0, pose: {}}, {t: 0.2, pose: {brasDevant: [40, 84], mainDevant: "index"}}], dt)})]},
	// 47 — « Tu la plies quand même en deux. » : la médaille pliée
	{l: 81, mot: "Tu", occ: 2, cam: {pos: [PT + 25.4, 7.2, 9.9], vise: [PT + 25.4, 6.9, 6.9], fov: 34, flou: 3}, decor: pontR,
		objets: (dt) => <Medaille p={[PT + 25.4, 6.9, 6.9]} s={0.35} pliee={elan(Math.min(1, dt / 0.6)) * 1.1} />,
		acteurs: (dt) => [toi({pos: [PT + 26.8, 5.1, 6.6], tour: 0.2, gauche: true, yeux: "content", bouche: "malin", pose: {brasDevant: [40, 84], mainDevant: "index"}}), maire({pos: [PT + 21.2, 5.1, 6.6], tour: 0.3, yeux: "surpris", bouche: "o", ...jouer([{t: 0, pose: {}}, {t: 0.5, pose: SURSAUT}], dt)})]},
	// 48 — « Samedi, le zoo. »
	{l: 82, cam: {pos: [Z + 8, 3.8, 29], vise: [Z + 6, 3.2, -10], fov: 34, avance: 0.03}, decor: () => <Zoo elephantPos={[Z + 7, 0, -8]} elephantRot={180} />,
		acteurs: (dt) => [toi({pos: [Z + 2.2, 0, 14.6], tour: 0.3, yeux: "blase", bouche: "ligne", pose: {...HANCHES, tete: Math.sin(dt * 2) * 2}}), lina({pos: [Z - 0.4, 0, 13.6], tour: 0.2, yeux: "content", bouche: "sourire"}),
			figurant(5, {pos: [Z + 6.2, 0, 14.8], tour: 0.5, gauche: true, yeux: "ouvert", bouche: "sourire"})],
		insert: (dt) => jour("SAMEDI", "#3f9f6a", dt, "#fff")},
	// 49 — « L'éléphant refuse de monter dans son camion. »
	{l: 82, mot: "L'éléphant", cam: {pos: [Z + 10, 2.8, 28], vise: [Z + 10, 4.2, 12], fov: 40, avance: 0.04}, decor: () => <Zoo elephantPos={[Z + 8, 0, 12]} elephantRot={180} />,
		acteurs: (dt) => [toi({pos: [Z + 12.2, 0, 19.0], tour: 0.5, yeux: "blase", bouche: "ligne", pose: HANCHES}), lina({pos: [Z + 14.8, 0, 19.4], tour: 0.4, gauche: true, yeux: "ouvert", bouche: "ligne", pose: CROISES})]},
	// 50 — « Alors tu le portes. » : l'éléphant décolle, bras levés
	{l: 82, mot: "Alors", cam: {pos: [Z + 11, 2.8, 29], vise: [Z + 8, 4.6, 12], fov: 50, avance: 0.02}, decor: (dt) => <ZooLeve y={elan((dt - 0.3) / 1.1) * 6.2} />,
		acteurs: (dt) => [toi({pos: [Z + 8, 0, 18], tour: 0.2, ...jouer([{t: 0, pose: {...HANCHES, buste: 6}, yeux: "blase", bouche: "ligne"}, {t: 0.3, pose: LEVE, yeux: "colere", bouche: "dents"}], dt)})]},
	{l: 82, mot: "portes", cam: {pos: [Z + 11, 2.8, 29], vise: [Z + 8, 5.4, 12], fov: 50, avance: 0.02}, decor: (dt) => <ZooLeve y={6.2 + Math.sin(dt * 7) * 0.12} />,
		acteurs: (dt) => [toi({pos: [Z + 8, 0, 18], tour: 0.2, yeux: "blase", bouche: "malin", pose: {...LEVE, saut: Math.sin(dt * 7) * 2}})]},
	// 51 — « Il a l'air vexé. » : gros plan sur l'éléphant
	{l: 82, mot: "Il", cam: {pos: [Z + 2, 3.8, 24], vise: [Z + 7, 4.6, 12], fov: 36, flou: 3}, decor: () => <Zoo elephantPos={[Z + 8, 0, 12]} elephantRot={130} />},
	// 52 — « Tu t'excuses. »
	{l: 82, mot: "Tu", occ: 2, cam: gros(Z + 3, 17, 0.4, 1.0), decor: () => <Zoo elephantPos={[Z + 8, 0, 12]} elephantRot={130} />,
		acteurs: (dt) => [toi({pos: [Z + 3, 0, 17], tour: 0.2, parle: true, yeux: "triste", ...jouer([{t: 0, pose: {}}, {t: 0.3, pose: HAUSSE}], dt)})]},
];

/** Le zoo avec l'éléphant soulevé de `y` unités. */
const ZooLeve: React.FC<{y: number}> = ({y}) => <Zoo elephantPos={[Z + 8, 0, 12]} elephantY={y} elephantRot={180} />;
void Z0; void S; void forain; void pichon; void Elephant;
