// « Dans ce monde, les cauchemars n'entrent que dans les chambres sans lumière » — partie 1 (25/11/2026).
// Voix : episodes/b08b-cauchemar-p1. Module commun : Cauchemar.tsx (créature, chambre, rue, moteur).
import React from "react";
import * as THREE from "three";
import {A, C, COLLEGE, KIDS, MAMIE, MENTEUR, PAPI, PRINCIPAL, PROF, bla, face, glisse, secousse, tete} from "./CouleurP1";
import {BOULANGER, CLEMENCE, HUGO, LUCAS} from "./FicheT3";
import {Lampe, Plaque, affiche} from "./Lieux";
import {mat} from "./Perso";
import {rbox} from "./Ville";
import {
	BO, CH, CLEM_ASSISE, CO, Cauchemar, Dessin, EtatK, Fauteuil, Frontale, HU, Histoire, LAPIN, Lapin, Livre, Odeur, PR, PlanK, RU, Reverbere, SA,
	Telephone, Tele, V, Zzz, doux, fabrique, k01, lerp, pt,
} from "./Cauchemar";
import props from "../../episodes/b08b-cauchemar-p1/props.json";
import bouches from "../../episodes/b08b-cauchemar-p1/bouche.json";

const SLUG = "b08b-cauchemar-p1";
const FIN = 91.4;
export const DUREE_K1 = FIN + 3.2;
const bv = bouches as unknown as Record<string, string>;
const energie = (qui: string, t: number) => {const s = bv[qui]; const i = Math.floor(t * 30); return s && i >= 0 && i < s.length ? (s.charCodeAt(i) - 48) / 9 : 0;};
const S = 0.88;
const K = (t: number, pos: THREE.Vector3, lacet: number, e: EtatK = {}, s = S, g = 0) => <Cauchemar key={`k${g}`} pos={pos} lacet={lacet} t={t} s={s} e={e} graine={g} />;

// repères
const LUC = CH(0.6, 2.2), L_LAC = 60;                    // Lucas debout au milieu de la chambre
const LUC_SOL = CH(1.2, 0.8, -1.5);                       // Lucas assis par terre (face à la caméra)
const CLEM_D = CH(3.0, 3.0);                              // Clémence debout (à droite de Lucas assis)
const K_LEVE = CH(8.6, 4.8), K_COTE = CH(9.6, -4.6), K_PIED = CH(7.6, 5.4);
const PAPI_F = SA(-2.5, 2.0), MAMIE_F = SA(-6.4, -1.4);
const papi = pt(PAPI_F, 140, 0, 0.4, 0.1), mamie = pt(MAMIE_F, 118, 0, 0.4, 0.1);
const PRINC = PR(0, -1.6, 2.45), HUGO_LIT = HU(0, -1.35, 2.45), BOUL_LIT = BO(0, -1.0, 2.45);
const assis = {jambeD: -90, jambeG: -90};
const C_ASS = (t: number, p: Partial<Parameters<typeof A>[2]> = {}) => A(t, CLEMENCE, {nom: "clemence", pos: CLEM_ASSISE, lacet: 0, yeux: "neutre", bouche: "ligne", ...p, a: {...assis, ...(p.a ?? {})}});
const HISTOIRES: [Histoire, THREE.Vector3, number][] = [["chevalier", CH(3.0, 3.0, 6.8), 77.28], ["poule", CH(5.4, 3.6, 6.4), 78.11], ["epee", CH(1.8, 3.8, 8.6), 79.32], ["cheval", CH(4.4, 4.6, 8.9), 79.85], ["poulailler", CH(6.9, 3.4, 8.4), 80.57]];
const histoires = (t: number, fond = 1) => HISTOIRES.map(([q, p, t0]) => <Dessin key={q} q={q} pos={p} rot={-12} k={k01(t, t0, t0 + 0.45) * fond} t={t} taille={q === "epee" ? 1.8 : 2.4} />);

const PLANS: PlanK[] = [
	// 0 — la règle : la rue la nuit, les cauchemars se cognent aux fenêtres allumées, un seul entre par la fenêtre noire
	{t: 0, lieu: "rue", lum: "nuit", rue: () => ({eteintes: [4]}), cam: (d, k) => glisse(C(RU(-8, 20, 7.5), RU(-10, -8, 3.8), 46), C(RU(-9.5, 16, 6.5), RU(-11, -8, 3.6), 44), k),
		jeu: (t, d) => (<>
			{K(t, RU(-10.2, -4.8), 10, {yeux: "colere", brasD: [10, 10], brasG: [10, 10]}, 0.5, 1)}
			{K(t, RU(-15.8, lerp(-2.6, -6.6, doux(k01(d, 0.2, 2.2)))), 180, {leve: lerp(0.5, 0.08, k01(d, 0.2, 1.2))}, 0.5, 2)}
			{K(t, RU(-1.0, -4.6), -20, {yeux: "doux", brasD: [10, 10], brasG: [10, 10]}, 0.45, 3)}
		</>)},
	// 1 — une veilleuse allumée, et ils restent derrière la porte
	{t: 2.67, lieu: "couloir", lum: "nuit", couloirLumiere: true, cam: (d, k) => glisse(C(CO(3.5, 8, 6.2), CO(-4.0, -4.4, 3.4), 46), C(CO(2.6, 6.6, 5.6), CO(-4.2, -4.6, 3.2), 44), k),
		jeu: (t) => K(t, CO(-4.5, -3.4), 180, {regard: 25}, 0.72)},
	// 2 — ils grattent un peu
	{t: 4.88, lieu: "couloir", lum: "nuit", couloirLumiere: true, cam: () => C(CO(1.6, -4.4, 3.8), CO(-3.8, -5.2, 3.4), 40),
		jeu: (t) => K(t, CO(-4.5, -3.4), 180, {brasD: [100 + Math.sin(t * 16) * 12, 6], brasG: [100 - Math.sin(t * 16) * 12, -6], yeux: "doux"}, 0.72)},
	// 3 — et ils repartent
	{t: 5.72, lieu: "couloir", lum: "nuit", couloirLumiere: true, cam: () => C(CO(1.2, 8.5, 5.0), CO(-3.0, -2.0, 3.4), 44),
		jeu: (t, d) => K(t, CO(-4.2 + d * 0.6, -3.4 + d * 1.6), 20, {yeux: "doux", avance: 10, penche: -8, regard: -15}, 0.72)},
	// 4 — clic, tu es tranquille
	{t: 6.81, lieu: "hugo", lum: "nuit", cam: (d, k) => glisse(C(HU(1.2, -3.6, 7.8), HU(0.2, -6.0, 2.6), 40), C(HU(1.0, -3.9, 7.4), HU(0.2, -6.0, 2.6), 38), k),
		jeu: (t) => (<>
			<Lampe pos={[1403.3, 1.8, -5.4]} allumee={t > 6.86} />
			{A(t, KIDS[2], {nom: "petit", pos: HUGO_LIT, lacet: 0, couche: true, dort: t > 7.3, ouverts: t <= 7.3, yeux: "content", bouche: "sourire", ampl: 0.2})}
		</>)},
	// 5 — le principal dort avec un lampadaire dans sa chambre
	{t: 8.37, lieu: "principal", lum: "nuit", cam: (d, k) => glisse(C(PR(3.6, 2.6, 7.6), PR(-1.7, -5.7, 4.2), 52), C(PR(3.3, 2.0, 7.4), PR(-1.7, -5.7, 4.2), 50), k),
		jeu: (t) => (<>
			<Reverbere pos={PR(-3.4, -5.0)} on={1} />
			{A(t, PRINCIPAL, {nom: "principal", pos: PRINC, lacet: 0, couche: true, dort: true, yeux: "neutre", bouche: "sourire", ampl: 0.2})}
			<Zzz c={PR(0.8, -6.6, 3.6)} t={t} />
		</>)},
	// 6 — un vrai. (la plaque de rue sur le poteau)
	{t: 10.51, lieu: "principal", lum: "nuit", cam: () => C(PR(-0.6, 1.6, 4.4), PR(-3.4, -5.0, 3.4), 46),
		jeu: (t) => (<>
			<Reverbere pos={PR(-3.4, -5.0)} on={1} />
			<Plaque pos={[PR(-3.4, -4.75, 4.3).x, 4.3, -4.75]} l={2.2} h={0.75} tex={affiche(["RUE DU COLLÈGE"], "#2f5aa8", "#ffffff", 600, 200)} cle="plaque-rue" ep={0.05} />
			{A(t, PRINCIPAL, {nom: "principal", pos: PRINC, lacet: 0, couche: true, dort: true, yeux: "neutre", bouche: "sourire", ampl: 0.2})}
		</>)},
	// 7 — celui de la rue (il manque un lampadaire)
	{t: 11.17, lieu: "rue", lum: "nuit", rue: () => ({vole: true}), cam: () => C(RU(9.8, 6.5, 3.8), RU(7.4, -5.2, 2.8), 44),
		jeu: (t) => A(t, MENTEUR, {nom: "passant", pos: RU(8.4, -6.0, 0.3), lacet: -56, yeux: "gene", bouche: "vague", regard: "bas"})},
	// 8 — Papi dort avec la télé allumée depuis vingt ans
	{t: 12.22, lieu: "salon", lum: "nuit", cam: (d, k) => (d < 0.85 ? glisse(C(pt(SA(4, -4.5), -40, 0, 3.4, 6.5), pt(SA(4, -4.5), -40, 0, 3.0, 0), 40), C(pt(SA(4, -4.5), -40, 0, 3.4, 5.8), pt(SA(4, -4.5), -40, 0, 3.0, 0), 38), k01(d, 0, 0.85)) : face(papi, 140, 4.8, 0.8, 0.6, 42, 2, 1.04)),
		jeu: (t) => (<>
			<Tele pos={SA(4, -4.5)} lacet={-40} etat="foot" />
			<Fauteuil pos={PAPI_F} lacet={140} />
			{A(t, PAPI, {nom: "papi", pos: papi, lacet: 140, dort: true, yeux: "neutre", bouche: "o", ampl: 0.4, a: {...assis, cou: [12, 0, 10]}})}
			<Zzz c={tete(papi, 1.04).add(V(0.6, 0.8, 0))} t={t} rot={20} />
		</>)},
	// 9 — il dit que c'est pour les cauchemars
	{t: 14.14, lieu: "salon", lum: "nuit", cam: () => face(papi, 140, 4.4, 0.4, 0.8, 40, 2, 1.04),
		jeu: (t) => (<>
			<Tele pos={SA(4, -4.5)} lacet={-40} etat="foot" />
			<Fauteuil pos={PAPI_F} lacet={140} />
			{A(t, PAPI, {nom: "papi", pos: papi, lacet: 140, yeux: "determine", bouche: "a", energie: bla(t, 14.2, 15.4), a: assis})}
		</>)},
	// 10 — Mamie dit que c'est pour le foot
	{t: 15.48, lieu: "salon", lum: "nuit", cam: () => face(mamie, 118, 4.2, 0.3, -0.8, 40, 2),
		jeu: (t) => (<>
			<Tele pos={SA(4, -4.5)} lacet={-40} etat="foot" />
			<Fauteuil pos={MAMIE_F} lacet={118} couleur="#d86a8a" />
			{A(t, MAMIE, {nom: "mamie", pos: mamie, lacet: 118, yeux: "blase", bouche: "ligne", regard: "droite", a: assis})}
		</>)},
	// 11 — le boulanger se lève à 3 h (le réveil)
	{t: 16.95, lieu: "boulanger", lum: "nuit", cam: (d, k) => glisse(C(BO(-3.6, -2.6, 3.3), BO(-3.6, -5.4, 2.4), 36), C(BO(-3.6, -3.1, 3.1), BO(-3.6, -5.4, 2.4), 34), k),
		jeu: () => (<>
			<mesh geometry={rbox(1.4, 0.9, 0.5, 0.08)} material={mat("#1c1b22", 0.4)} position={[BO(-3.6, -5.4).x, 2.3, -5.4]} />
			<Plaque pos={[BO(-3.6, -5.1).x, 2.3, -5.12]} l={1.2} h={0.7} tex={affiche(["3:00"], "#1c1b22", "#ff4a4a", 400, 240, false)} cle="rev300" ep={0.01} emis={0.8} />
		</>)},
	// 12 — debout, déjà en tenue
	{t: 17.73, lieu: "boulanger", lum: "nuit", cam: (d, k) => glisse(face(BO(-1.2, 2.6), 15, 6.0, 0.6, 0.4, 42, 2, 1.08), face(BO(-1.2, 2.6), 15, 5.4, 0.6, 0.4, 40, 2, 1.08), k),
		jeu: (t) => (<>
			<Lampe pos={[1496.4, 1.8, -5.4]} allumee />
			{A(t, BOULANGER, {nom: "boulanger", pos: BO(-1.2, 2.6), lacet: 15, yeux: "content", bouche: "grand_sourire"})}
		</>)},
	// 13 — les cauchemars n'ont jamais eu le temps (un petit cauchemar devant le lit vide)
	{t: 18.48, lieu: "boulanger", lum: "nuit", cam: () => C(BO(1.6, 13, 5.6), BO(0.6, -1.0, 2.6), 44),
		jeu: (t, d) => K(t, BO(1.8, 3.2), -20, {yeux: "doux", brasD: [lerp(8, 25, k01(d, 0.2, 0.6)), lerp(10, 60, k01(d, 0.2, 0.6))], brasG: [lerp(8, 25, k01(d, 0.2, 0.6)), lerp(10, 60, k01(d, 0.2, 0.6))], penche: 12}, 0.55)},
	// 14 — Hugo dort avec une lampe frontale
	{t: 20.04, lieu: "hugo", lum: "nuit", cam: (d, k) => glisse(C(HU(1.4, -3.4, 8.0), HU(0, -5.8, 2.6), 42), C(HU(1.2, -3.8, 7.6), HU(0, -5.9, 2.6), 40), k),
		jeu: (t) => (<>
			{A(t, HUGO, {nom: "hugo", pos: HUGO_LIT, lacet: 0, couche: true, dort: true, yeux: "neutre", bouche: "sourire", ampl: 0.15})}
			<Frontale tete={HUGO_LIT.clone().add(V(0, 0, -4.66))} rot={[-90, 0, 0]} allume={1} />
		</>)},
	// 15 — il ne l'enlève jamais
	{t: 21.7, lieu: "hugo", lum: "nuit", cam: (d, k) => glisse(C(HU(0.9, -4.4, 6.4), HU(0, -6.0, 2.6), 38, 2), C(HU(0.8, -4.7, 6.0), HU(0, -6.0, 2.6), 36, 2), k),
		jeu: (t) => (<>
			{A(t, HUGO, {nom: "hugo", pos: HUGO_LIT, lacet: 0, couche: true, dort: true, yeux: "neutre", bouche: "sourire", ampl: 0.15})}
			<Frontale tete={HUGO_LIT.clone().add(V(0, 0, -4.66))} rot={[-90, 0, 0]} allume={1} />
		</>)},
	// 16 — même sur la photo de classe
	{t: 22.73, lieu: "place", lum: "jour", cam: (d, k) => glisse(C(V(1.5, 3.4, 8.8), V(1.5, 4.3, -6.5), 56), C(V(1.5, 3.4, 8.0), V(1.5, 4.3, -6.5), 54), k),
		jeu: (t) => (<>
			{[-6, -3, 0, 3, 6].map((x, i) => A(t, KIDS[i], {nom: "r" + i, pos: V(x, 0, -8.6), lacet: 0, yeux: "content", bouche: "grand_sourire", ampl: 0.4}))}
			{[-3, 3].map((x, i) => A(t, KIDS[5 + i], {nom: "f" + i, pos: V(x, 0, -5.6), lacet: 0, yeux: t > 23.25 ? "choque" : "content", bouche: t > 23.25 ? "o" : "sourire", ouverts: true, ampl: 0.4}))}
			{A(t, HUGO, {nom: "hugo", pos: V(0, 0, -5.6), lacet: 0, yeux: "content", bouche: "grand_sourire", ampl: 0.15})}
			<Frontale tete={tete(V(0, 0, -5.6))} rot={[0, 0, 0]} allume={1} />
			{A(t, PROF, {nom: "prof", pos: V(8.6, 0, -7.6), lacet: -20, yeux: "content", bouche: "sourire"})}
			<Plaque pos={[-4.2, 2.6, -4.9]} rot={[-8, 0, 0]} l={1.8} h={1.1} tex={affiche(["5ᵉ B", "2026"], "#24302a", "#ffffff", 360, 220, false)} cle="ardoise5b" ep={0.06} />
		</>)},
	// 17 — moi, c'est Lucas
	{t: 24.45, lieu: "chambre", lum: "nuit", ch: {lampe: true, lapin: true, heure: "20:30"}, cam: (d, k) => glisse(face(LUC, 20, 6.4, 0.5, 0, 42, 2), face(LUC, 20, 5.6, 0.5, 0, 40, 2), k),
		jeu: (t) => A(t, LUCAS, {nom: "lucas", pos: LUC, lacet: 20, yeux: "content", bouche: "grand_sourire"})},
	// 18 — ma petite sœur, Clémence
	{t: 25.64, lieu: "chambre", lum: "nuit", ch: {lampe: true, lapin: true}, cam: (d, k) => glisse(face(CLEM_ASSISE, 0, 4.8, 0.6, 0.6, 40, 2, 0.8), face(CLEM_ASSISE, 0, 4.2, 0.6, 0.5, 38, 2, 0.8), k),
		jeu: (t) => C_ASS(t, {yeux: "content", bouche: "grand_sourire"})},
	// 19 — une veilleuse en forme de lapin
	{t: 27.08, lieu: "chambre", lum: "nuit", ch: {lampe: true, lapin: true}, cam: (d, k) => glisse(C(LAPIN.clone().add(V(1.0, 1.8, 4.2)), LAPIN.clone().add(V(0, 1.0, 0)), 36, 2), C(LAPIN.clone().add(V(0.8, 1.7, 3.6)), LAPIN.clone().add(V(0, 1.0, 0)), 34, 2), k),
		jeu: (t) => C_ASS(t, {yeux: "content", bouche: "sourire"})},
	// 20 — tous les soirs, elle me demande une histoire
	{t: 28.34, lieu: "chambre", lum: "nuit", ch: {lampe: true, lapin: true}, cam: (d, k) => glisse(C(CH(2.6, 12.5, 5.4), CH(3.0, -0.8, 2.6), 44), C(CH(2.6, 11.5, 5.2), CH(3.0, -0.8, 2.6), 42), k),
		jeu: (t) => (<>
			{C_ASS(t, {lacet: -40, yeux: "content", bouche: "sourire"})}
			{A(t, LUCAS, {nom: "lucas", pos: LUC_SOL, lacet: 20, yeux: "content", bouche: "a", a: {...assis, brasD: [40, 0], brasG: [40, 0]}})}
			<Livre pos={pt(LUC_SOL, 20, 0, 2.6, 1.3)} rot={[-60, 20, 0]} ouvert />
		</>)},
	// 21 — et tous les soirs, je m'endors avant la fin
	{t: 30.12, lieu: "chambre", lum: "nuit", ch: {lampe: true, lapin: true}, cam: (d, k) => glisse(C(CH(2.2, 10.5, 4.8), CH(2.4, 0.0, 2.4), 42), C(CH(2.2, 9.6, 4.6), CH(2.4, 0.0, 2.4), 40), k),
		jeu: (t) => (<>
			{C_ASS(t, {lacet: -40, yeux: "blase", bouche: "ligne"})}
			{A(t, LUCAS, {nom: "lucas", pos: LUC_SOL, lacet: 20, dort: true, yeux: "neutre", bouche: "o", ampl: 0.4, a: {...assis, cou: [22, 0, 18], brasD: [20, 0], brasG: [20, 0]}})}
			<Livre pos={pt(LUC_SOL, 20, 0, 2.2, 1.3)} rot={[-85, 20, 0]} ouvert />
			<Zzz c={tete(LUC_SOL).add(V(0.5, 0.6, 0.3))} t={t} />
		</>)},
	// 22 — elle me pince
	{t: 32.09, lieu: "chambre", lum: "nuit", ch: {lampe: true, lapin: true}, cam: (d) => {const c = C(CH(2.4, 10.5, 4.4), CH(2.2, 1.4, 2.8), 40); c.pos.add(secousse(d, d < 0.3 ? 0.05 : 0)); return c;},
		jeu: (t, d) => (<>
			{A(t, CLEMENCE, {nom: "clemence", pos: CLEM_D, lacet: -95, yeux: "malin", bouche: "malin", a: {brasD: [lerp(10, 52, k01(d, 0, 0.15)), 0]}})}
			{A(t, LUCAS, {nom: "lucas", pos: LUC_SOL, lacet: 20, yeux: d > 0.12 ? "surpris" : "neutre", dort: d <= 0.12, ouverts: d > 0.12, bouche: d > 0.12 ? "grand_o" : "o", a: {...assis, brasD: [20, 0], brasG: [20, 0]}})}
		</>)},
	// 23 — et elle dit toujours la même chose
	{t: 32.9, lieu: "chambre", lum: "nuit", ch: {lampe: true, lapin: true}, cam: (d, k) => glisse(face(CLEM_D, 25, 4.6, 0.4, 0.4, 40, 2, 0.8), face(CLEM_D, 25, 4.0, 0.4, 0.3, 38, 2, 0.8), k),
		jeu: (t) => A(t, CLEMENCE, {nom: "clemence", pos: CLEM_D, lacet: 25, yeux: "malin", bouche: "malin", regard: "gauche"})},
	// 24 — « Et après ? »
	{t: 34.21, lieu: "chambre", lum: "nuit", ch: {lampe: true, lapin: true}, cam: () => face(CLEM_D, 25, 3.2, 0.2, 0.2, 36, 3, 0.8),
		jeu: (t) => A(t, CLEMENCE, {nom: "clemence", pos: CLEM_D, lacet: 25, yeux: "content", bouche: "sourire", energie: energie("clemence", t)})},
	// 25 — je n'ai jamais su
	{t: 35.28, lieu: "chambre", lum: "nuit", ch: {lampe: true, lapin: true}, cam: () => face(LUC_SOL, 30, 3.8, 0.3, -0.4, 40, 3),
		jeu: (t) => A(t, LUCAS, {nom: "lucas", pos: LUC_SOL, lacet: 30, yeux: "blase", bouche: "ligne", a: assis})},
	// 26 — je n'ai jamais fini une histoire de ma vie (la pile de livres, marque-page au début)
	{t: 36.18, lieu: "chambre", lum: "nuit", ch: {lampe: true, lapin: true}, cam: (d, k) => glisse(C(CH(-1.2, -3.4, 4.9), CH(-1.3, -7.0, 3.4), 38), C(CH(-1.2, -4.0, 4.6), CH(-1.3, -7.0, 3.4), 36), k),
		jeu: () => (<>
			{["#ff9a3c", "#4fb3ff", "#4cc36a", "#b98bff"].map((c, i) => (<group key={i} position={[CH(-1.3, 0).x + (i % 2) * 0.12, 2.86 + i * 0.32, -7.0]} rotation={[0, 0.15 * (i - 1.5), 0]}>
				<mesh geometry={rbox(2.0, 0.3, 1.5, 0.04)} material={mat(c, 0.7)} />
				<mesh geometry={rbox(1.9, 0.26, 1.4, 0.02)} material={mat("#fbf6e8", 0.9)} position={[0.06, 0, 0.02]} />
				<mesh geometry={rbox(0.2, 0.04, 0.7, 0.01)} material={mat("#d8283c", 0.6)} position={[-0.75, 0.05, 0.95]} rotation={[0.6, 0, 0]} />
				<Plaque pos={[0.35, 0.02, 0.78]} rot={[0, 0, 0]} l={0.75} h={0.26} tex={affiche([["p. 3", "p. 2", "p. 5", "p. 1"][i]], "#ffffff", "#d8283c", 200, 70, false)} cle={"pg" + i} ep={0.01} />
			</group>))}
		</>)},
	// 27 — et puis un soir d'orage
	{t: 38.05, lieu: "rue", lum: "nuit", rue: () => ({pluie: true}), cam: (d, k) => glisse(C(RU(-2, 16, 3.6), RU(0, -8, 6.5), 50), C(RU(-1.5, 14, 3.6), RU(0, -8, 6.8), 48), k), jeu: () => null},
	// 28 — grande panne, toute la ville dans le noir
	{t: 39.07, lieu: "rue", lum: "panne", rue: (t) => ({pluie: true, fenetres: 1 - k01(t, 39.2, 40.5), lampes: 1 - k01(t, 39.3, 40.4)}), cam: (d, k) => glisse(C(RU(0, 30, 14), RU(0, -8, 5), 50), C(RU(0, 34, 16), RU(0, -8, 5), 50), k), jeu: () => null},
	// 29 — le boulanger, lui, dormait déjà. Tranquille.
	{t: 41.15, lieu: "boulanger", lum: "panne", cam: (d, k) => glisse(C(BO(1.2, -3.4, 8.0), BO(0, -5.8, 2.6), 42), C(BO(1.0, -3.8, 7.6), BO(0, -5.9, 2.6), 40), k),
		jeu: (t) => (<>
			{A(t, BOULANGER, {nom: "boulanger", pos: BOUL_LIT, lacet: 0, couche: true, dort: true, yeux: "neutre", bouche: "sourire", ampl: 0.2})}
			<Zzz c={BO(1.0, -6.4, 3.8)} t={t} />
		</>)},
	// 30 — le lampadaire du principal s'est éteint
	{t: 43.88, lieu: "principal", lum: "panne", cam: (d, k) => glisse(C(PR(3.6, 2.6, 7.6), PR(-1.7, -5.7, 4.2), 52), C(PR(3.2, 1.8, 7.3), PR(-1.7, -5.7, 4.0), 50), k),
		jeu: (t) => (<>
			<Reverbere pos={PR(-3.4, -5.0)} on={t < 44.95 ? 1 : 0} />
			{A(t, PRINCIPAL, {nom: "principal", pos: PRINC, lacet: 0, couche: true, dort: t < 45.1, ouverts: t >= 45.1, yeux: t < 45.1 ? "neutre" : "peur", bouche: t < 45.1 ? "sourire" : "vague", ampl: 0.2})}
		</>)},
	// 31 — la télé de Papi aussi. Il a hurlé.
	{t: 45.53, lieu: "salon", lum: "panne", cam: (d, k, t) => {const c = face(papi, 140, 4.8, 0.5, 1.4, 42, 2, 1.04); c.pos.add(secousse(d, t > 46.7 ? 0.07 : 0)); return c;},
		jeu: (t) => (<>
			<Tele pos={SA(4, -4.5)} lacet={-40} etat={t < 45.66 ? "foot" : "noir"} />
			<Fauteuil pos={PAPI_F} lacet={140} />
			{A(t, PAPI, {nom: "papi", pos: papi, lacet: 140, yeux: t > 46.69 ? "colere" : t > 45.7 ? "choque" : "content", bouche: t > 46.69 ? "grand_o" : t > 45.7 ? "o" : "sourire", ouverts: t > 45.7, ampl: t > 46.69 ? 0.9 : 0.4, a: assis})}
		</>)},
	// 32 — c'était la mi-temps
	{t: 47.46, lieu: "salon", lum: "panne", cam: (d, k) => glisse(face(mamie, 118, 4.4, 0.3, -0.8, 40, 2), face(mamie, 118, 3.8, 0.3, -0.6, 38, 2), k),
		jeu: (t) => (<>
			<Fauteuil pos={MAMIE_F} lacet={118} couleur="#d86a8a" />
			{A(t, MAMIE, {nom: "mamie", pos: mamie, lacet: 118, yeux: "blase", bouche: "ligne", a: assis})}
		</>)},
	// 33 — la frontale de Hugo a tenu quatre minutes
	{t: 48.55, lieu: "hugo", lum: "panne", cam: (d, k) => glisse(C(HU(3.4, -1.6, 6.6), HU(0, -5.6, 2.6), 40, 1), C(HU(3.0, -2.2, 6.2), HU(0, -5.8, 2.6), 38, 1), k),
		jeu: (t) => {
			const on = t < 49.3 ? 1 : t < 50.0 ? (Math.sin(t * 45) > 0.2 ? 0.7 : 0) : 0;
			return (<>
				{A(t, HUGO, {nom: "hugo", pos: HUGO_LIT, lacet: 0, couche: true, ouverts: true, yeux: t > 50 ? "peur" : "surpris", bouche: t > 50 ? "vague" : "o", ampl: 0.15})}
				<Frontale tete={HUGO_LIT.clone().add(V(0, 0, -4.66))} rot={[-90, 0, 0]} allume={on} />
			</>);
		}},
	// 34 — clic, clic (le lapin ne s'allume plus)
	{t: 50.67, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: (d, k) => glisse(C(LAPIN.clone().add(V(0.7, 1.4, 2.8)), LAPIN.clone().add(V(0, 0.9, 0)), 36, 2), C(LAPIN.clone().add(V(0.5, 1.3, 2.3)), LAPIN.clone().add(V(0, 0.9, 0)), 34, 2), k),
		jeu: (t) => C_ASS(t, {yeux: "neutre", bouche: "ligne"})},
	// 35 — le lapin ne s'allumait plus (Lucas regarde le lapin, Clémence ne bouge pas)
	{t: 52.03, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: (d, k) => glisse(C(CH(3.8, -7.6, 4.8), CH(1.4, -2.8, 3.6), 44), C(CH(3.6, -7.2, 4.6), CH(1.4, -2.8, 3.6), 42), k),
		jeu: (t) => (<>
			{C_ASS(t, {lacet: -40, yeux: "neutre", bouche: "ligne"})}
			{A(t, LUCAS, {nom: "lucas", pos: CH(0.6, -2.6), lacet: 140, yeux: "gene", bouche: "vague"})}
		</>)},
	// 36 — mon téléphone, 1 %
	{t: 53.58, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: (d, k) => glisse(C(pt(LUC, 30, -1.5, 3.45, -0.2), pt(LUC, 30, -1.5, 3.3, 1.55), 40, 1), C(pt(LUC, 30, -1.5, 3.4, 0.2), pt(LUC, 30, -1.5, 3.3, 1.55), 36, 1), k),
		jeu: (t) => (<>
			<Telephone pos={pt(LUC, 30, -1.5, 3.3, 1.55)} rot={[-10, 210, 0]} etat="1" />
		</>)},
	// 37 — il s'est éteint sur la lampe torche
	{t: 54.94, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: (d, k) => glisse(face(LUC, 30, 5.2, 0.4, 0.3, 42, 2), face(LUC, 30, 4.6, 0.3, 0.3, 40, 2), k),
		jeu: (t) => (<>
			{A(t, LUCAS, {nom: "lucas", pos: LUC, lacet: 30, yeux: t > 55.75 ? "choque" : "content", bouche: t > 55.75 ? "o" : "sourire", ouverts: true, a: {brasD: [55, 0]}})}
			<Telephone pos={pt(LUC, 30, -1.5, 3.3, 1.55)} rot={[-10, 30 + 180, 0]} etat={t > 55.05 && t < 55.75 ? "torche" : "noir"} />
		</>)},
	// 38 — sous la porte, quelque chose de noir s'est glissé
	{t: 56.61, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: (d, k) => glisse(C(CH(5.4, 10.2, 1.3), CH(10.4, 5.6, 0.5), 44), C(CH(5.8, 9.8, 1.2), CH(10.2, 5.5, 0.5), 42), k),
		jeu: (t, d) => K(t, CH(lerp(11.6, 8.6, doux(k01(d, 0.1, 1.9))), 5.4), -90, {leve: 0.06}, S)},
	// 39 — un cauchemar (il se lève)
	{t: 59.13, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: (d, k) => glisse(C(CH(1.8, 6.8, 2.6), CH(8.2, 5.0, 4.4), 50), C(CH(1.6, 7.0, 2.4), CH(8.2, 5.0, 5.4), 52), k),
		jeu: (t, d) => K(t, K_LEVE, -90, {leve: lerp(0.06, 1, doux(k01(d, 0, 0.7))), bouche: 0.2}, S)},
	// 40 — grand comme l'armoire (vu de loin, Lucas devant)
	{t: 59.94, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: () => C(CH(-16, 7.0, 4.8), CH(8.6, 0.0, 3.9), 52),
		jeu: (t) => (<>
			{K(t, K_LEVE, -90, {bouche: 0.2}, S)}
			{A(t, LUCAS, {nom: "lucas", pos: LUC, lacet: 90, yeux: "peur", bouche: "vague"})}
			{C_ASS(t, {lacet: 40, yeux: "neutre", bouche: "ligne"})}
		</>)},
	// 41 — avec des dents partout
	{t: 61.03, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: (d, k) => glisse(C(CH(1.6, 5.0, 5.6), CH(8.0, 4.8, 5.4), 40, 1), C(CH(2.4, 4.9, 5.5), CH(8.0, 4.8, 5.2), 38, 1), k),
		jeu: (t, d) => K(t, K_LEVE, -90, {bouche: lerp(0.15, 1, doux(k01(d, 0, 0.5))), yeux: "colere"}, S)},
	// 42 — même sur la langue
	{t: 62.05, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: (d, k) => glisse(C(CH(3.6, 4.8, 5.0), CH(7.4, 4.8, 4.9), 34), C(CH(4.0, 4.8, 4.9), CH(7.4, 4.8, 4.8), 32), k),
		jeu: (t) => K(t, K_LEVE, -90, {bouche: 1, langue: true, yeux: "colere"}, S)},
	// 43 — il sentait le placard et la vieille chaussette
	{t: 63.42, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: (d, k) => glisse(face(LUC, 60, 4.6, 0.3, -0.8, 40, 2), face(LUC, 60, 4.0, 0.3, -0.6, 38, 2), k),
		jeu: (t) => (<>
			{A(t, LUCAS, {nom: "lucas", pos: LUC, lacet: 60, yeux: "gene", bouche: "vague", ouverts: true, a: {cou: [0, -10, 0]}})}
			<Odeur c={pt(LUC, 60, 1.6, 3.0, 0.4)} t={t} n={5} />
			<Odeur c={pt(LUC, 60, -1.7, 2.8, 0.2)} t={t + 0.5} n={4} />
		</>)},
	// 44 — Clémence n'a pas crié
	{t: 65.44, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: (d, k) => glisse(face(CLEM_ASSISE, -30, 4.8, 0.6, 0.6, 40, 2, 0.8), face(CLEM_ASSISE, -30, 4.2, 0.5, 0.5, 38, 2, 0.8), k),
		jeu: (t) => C_ASS(t, {lacet: -30, yeux: "determine", bouche: "ligne"})},
	// 45 — elle m'a juste tendu un livre
	{t: 66.53, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: (d, k) => glisse(C(CH(2.6, 11, 6.4), CH(3.2, -0.6, 3.0), 44), C(CH(2.6, 10, 6.0), CH(3.2, -0.6, 3.0), 42), k),
		jeu: (t, d) => {
			const b = doux(k01(d, 0.1, 0.6));
			return (<>
				{C_ASS(t, {lacet: -43, yeux: "determine", bouche: "ligne", a: {...assis, brasD: [lerp(10, 75, b), 0]}})}
				<Livre pos={pt(CLEM_ASSISE, -43, -1.5, lerp(2.4, 3.6, b), lerp(0.6, 2.0, b), 0.8)} rot={[0, -43, 0]} />
				{A(t, LUCAS, {nom: "lucas", pos: LUC, lacet: 60, yeux: "surpris", bouche: "o", ouverts: true})}
			</>);
		}},
	// 46 — « Lucas. Raconte. »
	{t: 67.98, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: (d, k) => glisse(face(CLEM_ASSISE, -43, 4.0, 0.3, 0.5, 38, 3, 0.8), face(CLEM_ASSISE, -43, 3.5, 0.3, 0.4, 36, 3, 0.8), k),
		jeu: (t) => (<>
			{C_ASS(t, {lacet: -43, yeux: "determine", bouche: "ligne", energie: energie("clemence", t), a: {...assis, brasD: [75, 0]}})}
			<Livre pos={pt(CLEM_ASSISE, -43, -1.5, 3.6, 2.0, 0.8)} rot={[0, -43, 0]} />
		</>)},
	// 47 — il faisait noir, je ne pouvais pas lire
	{t: 70.28, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: (d, k) => glisse(face(LUC, 60, 3.8, -0.5, 0.4, 42, 2, 1, 0.6), face(LUC, 60, 3.4, -0.5, 0.3, 40, 2, 1, 0.6), k),
		jeu: (t) => (<>
			{A(t, LUCAS, {nom: "lucas", pos: LUC, lacet: 60, yeux: "gene", bouche: "vague", regard: "bas", a: {brasD: [45, -8], brasG: [45, -8]}})}
			<Livre pos={pt(LUC, 60, 0, 2.75, 1.55)} rot={[-80, 60, 0]} ouvert />
		</>)},
	// 48 — le cauchemar s'est penché sur son lit
	{t: 72.3, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: (d, k) => glisse(C(CH(1.0, 9.0, 6.6), CH(7.0, -3.6, 4.6), 46), C(CH(1.4, 8.4, 6.4), CH(7.0, -3.6, 4.6), 44), k),
		jeu: (t, d) => (<>
			{K(t, K_COTE, -90, {avance: lerp(5, 28, doux(k01(d, 0, 1.2))), bouche: 0.3}, S)}
			{C_ASS(t, {yeux: "neutre", bouche: "ligne", regard: "droite"})}
		</>)},
	// 49 — ses dents à 10 cm de sa joue
	{t: 73.78, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: (d, k) => glisse(C(CH(2.0, 0.5, 5.0), CH(6.0, -3.8, 4.6), 40, 2), C(CH(2.4, 0.0, 4.9), CH(6.0, -3.8, 4.6), 38, 2), k),
		jeu: (t) => (<>
			{K(t, K_COTE, -90, {avance: 30, bouche: 0.55, yeux: "colere"}, S)}
			{C_ASS(t, {yeux: "determine", bouche: "ligne"})}
		</>)},
	// 50 — alors j'ai inventé
	{t: 75.6, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: (d, k) => glisse(face(LUC, 60, 3.8, 0.3, 0.5, 38, 3), face(LUC, 60, 3.3, 0.3, 0.4, 36, 3), k),
		jeu: (t) => A(t, LUCAS, {nom: "lucas", pos: LUC, lacet: 60, yeux: "determine", bouche: "ligne"})},
	// 51 — il était une fois un chevalier qui avait peur des poules (les dessins apparaissent)
	{t: 76.77, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: (d, k) => glisse(C(CH(0.6, 19, 7.0), CH(3.8, 1.0, 5.0), 50), C(CH(0.8, 17.5, 7.0), CH(3.8, 1.0, 5.2), 48), k),
		jeu: (t) => (<>
			{A(t, LUCAS, {nom: "lucas", pos: LUC, lacet: 60, yeux: "content", bouche: "ferme", energie: energie("lucas", t)})}
			{C_ASS(t, {lacet: -30, yeux: "content", bouche: "sourire"})}
			{K(t, K_PIED, -160, {bouche: 0.2}, S)}
			{histoires(t)}
		</>)},
	// 52 — une épée, un cheval, et un poulailler sous sa fenêtre
	{t: 79.02, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: (d, k) => glisse(C(CH(-4.2, 13.5, 5.6), CH(4.4, 2.6, 6.2), 48), C(CH(-3.8, 12.5, 5.6), CH(4.4, 2.6, 6.4), 46), k),
		jeu: (t) => (<>
			{A(t, LUCAS, {nom: "lucas", pos: LUC, lacet: 60, yeux: "content", bouche: "ferme", energie: energie("lucas", t)})}
			{K(t, K_PIED, -160, {bouche: 0.2, pupille: [0, 1]}, S)}
			{histoires(t)}
		</>)},
	// 53 — le cauchemar s'est arrêté
	{t: 81.91, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: (d, k) => glisse(C(CH(3.6, -2.6, 5.6), CH(7.4, 5.2, 5.6), 42), C(CH(3.9, -2.0, 5.6), CH(7.4, 5.2, 5.6), 40), k),
		jeu: (t) => (<>{K(t, K_PIED, -160, {fige: true, bouche: 0.1, yeux: "rond"}, S)}{histoires(t)}</>)},
	// 54 — il a tourné la tête vers moi
	{t: 83.16, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: () => C(CH(1.4, 2.8, 4.9), CH(7.3, 5.2, 5.8), 40),
		jeu: (t, d) => (<>{K(t, K_PIED, -160, {fige: true, regard: lerp(0, 45, doux(k01(d, 0.1, 0.6))), bouche: 0.1}, S)}{histoires(t)}</>)},
	// 55 — et il s'est assis (boum)
	{t: 84.6, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: (d, k, t) => {const c = C(CH(4.2, -1.4, 4.6), CH(7.6, 5.4, 3.2), 52); c.pos.add(secousse(t, t > 85.0 ? 0.1 * Math.max(0, 1 - (t - 85.0) * 2) : 0)); return c;},
		jeu: (t, d) => (<>
			{K(t, K_PIED, -160, {fige: true, regard: 45, assis: doux(k01(d, 0.15, 0.45)), bouche: 0.1}, S)}
			{A(t, LUCAS, {nom: "lucas", pos: LUC, lacet: 60, yeux: "surpris", bouche: "o", ouverts: true})}
			{histoires(t)}
		</>)},
	// 56 — il écoutait
	{t: 85.88, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: (d, k) => glisse(C(pt(K_PIED, -115, 0.4, 5.6, 10.0), pt(K_PIED, -115, 0, 4.4, 0), 38, 2), C(pt(K_PIED, -115, 0.4, 5.4, 9.0), pt(K_PIED, -115, 0, 4.4, 0), 36, 2), k),
		jeu: (t) => (<>
			{K(t, K_PIED, -160, {regard: 45, assis: 1, penche: 16, yeux: "doux", bouche: 0.08}, S)}
			<Dessin q="chevalier" pos={pt(K_PIED, -115, -2.6, 6.4, 2.4)} rot={-115} k={1} t={t} taille={1.8} />
		</>)},
	// 57 — le problème, c'est que moi, je m'endors toujours avant la fin
	{t: 87.23, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: (d, k) => glisse(face(LUC, 60, 4.4, 0.3, 0.6, 40, 2), face(LUC, 60, 3.8, 0.3, 0.5, 38, 2), k),
		jeu: (t) => (<>
			{A(t, LUCAS, {nom: "lucas", pos: LUC, lacet: 60, yeux: t > 88.3 && t < 89.1 ? "blase" : "neutre", bouche: t > 88.3 && t < 89.1 ? "grand_o" : "ligne", ouverts: true})}
			{histoires(t, 1 - k01(t, 87.4, 89.6) * 0.6)}
		</>)},
	// 58 — et cette nuit, si je m'endormais… (par-dessus l'épaule du cauchemar)
	{t: 89.83, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: (d, k) => glisse(C(pt(K_PIED, -115, -3.6, 7.4, -2.6), tete(LUC), 42, 1), C(pt(K_PIED, -115, -3.0, 7.0, -1.4), tete(LUC), 36, 1), k),
		jeu: (t) => (<>
			{K(t, K_PIED, -160, {regard: 45, assis: 1, penche: 10, yeux: "rond", bouche: 0.08}, S)}
			{A(t, LUCAS, {nom: "lucas", pos: LUC, lacet: 60, yeux: "blase", bouche: "ligne", dort: t > 90.6 && t < 90.9 || t > 91.2, ampl: 0.5, a: {cou: [lerp(0, 14, k01(t, 90.0, 91.3)), 0, 0]}})}
		</>)},
];

const COULEURS: Record<string, string> = {cauchemar: "#b48cff", cauchemars: "#b48cff", lumière: "#ffd93b", veilleuse: "#ffd93b", allumée: "#ffd93b", clic: "#ffd93b",
	lampadaire: "#ffd93b", frontale: "#ffd93b", télé: "#9fdcff", noir: "#9d8cd8", panne: "#ff7a4a", orage: "#9fdcff", lapin: "#ff9ac0", "1%": "#ff4a4a",
	dents: "#ffffff", langue: "#ff6f8f", chaussette: "#9be36a", livre: "#ff9a3c", histoire: "#ffd93b", chevalier: "#ffd93b", poules: "#ffd93b", assis: "#b48cff"};

const E = fabrique({
	slug: SLUG, plans: PLANS, fin: FIN, eclairs: [38.4, 47.95, 57.2, 72.9], emotion: 87.2, couleurs: COULEURS,
	carton: <>TU LUI AURAIS RACONTÉ <span style={{color: "#ffd93b"}}>QUELLE HISTOIRE</span>, TOI ?</>, sousCarton: "PARTIE 2 CE SOIR",
	mots: props.mots as {mot: string; debut: number; fin: number}[], flashs: [23.3],
	sons: [
		{f: "k_clic", t: 6.81, v: 0.5}, {f: "ding", t: 17.0, v: 0.35}, {f: "k_clic", t: 23.28, v: 0.6}, {f: "k_tonnerre", t: 38.4, v: 0.7}, {f: "k_panne", t: 39.2, v: 0.5},
		{f: "k_clic", t: 44.94, v: 0.4}, {f: "k_clic", t: 45.65, v: 0.4}, {f: "k_tonnerre", t: 47.95, v: 0.45}, {f: "k_clic", t: 50.67, v: 0.6}, {f: "k_clic", t: 51.42, v: 0.6},
		{f: "k_panne", t: 55.73, v: 0.35}, {f: "k_tonnerre", t: 57.2, v: 0.6}, {f: "whoosh", t: 59.15, v: 0.45}, {f: "k_grogne", t: 61.1, v: 0.55}, {f: "k_tonnerre", t: 72.9, v: 0.5},
		...HISTOIRES.map(([, , t0]) => ({f: "pop", t: t0, v: 0.3})), {f: "k_boum", t: 85.0, v: 0.8},
	],
	coupe: [84.55, 85.7, 87.4],
});
export const CauchemarP1 = E.Ep;
export const ApercuK1 = E.Apercu;
export const N_APERCUS_K1 = E.n;
