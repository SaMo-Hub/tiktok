// « Dans ce monde, les cauchemars n'entrent que dans les chambres sans lumière » — partie 2 (25/11/2026).
// Voix : episodes/b08c-cauchemar-p2. Module commun : Cauchemar.tsx. Repères : CH(x, z, y), comme CouleurP1.
import React from "react";
import * as THREE from "three";
import {A, C, PAPI, PRINCIPAL, bla, face, glisse, secousse, tete} from "./CouleurP1";
import {CLEMENCE, HUGO, LUCAS} from "./FicheT3";
import {Plaque, affiche} from "./Lieux";
import {mat} from "./Perso";
import {rbox} from "./Ville";
import {
	CH, CLEM_ASSISE, CLEM_COUCHEE, Cauchemar, Dessin, EtatK, Fauteuil, Frontale, HU, Histoire, JU, LAPIN, PR, PRISE, PlanK, RU, SA, Tele, V, Zzz,
	doux, fabrique, k01, lerp, pt,
} from "./Cauchemar";
import props from "../../episodes/b08c-cauchemar-p2/props.json";
import bouches from "../../episodes/b08c-cauchemar-p2/bouche.json";

const SLUG = "b08c-cauchemar-p2";
const FIN = 88.4;
export const DUREE_K2 = FIN + 3.2;
const bv = bouches as unknown as Record<string, string>;
const energie = (qui: string, t: number) => {const s = bv[qui]; const i = Math.floor(t * 30); return s && i >= 0 && i < s.length ? (s.charCodeAt(i) - 48) / 9 : 0;};
const S = 0.88;
const K = (t: number, pos: THREE.Vector3, lacet: number, e: EtatK = {}, s = S, g = 0) => <Cauchemar key={`k${g}`} pos={pos} lacet={lacet} t={t} s={s} e={e} graine={g} />;
const assis = {jambeD: -90, jambeG: -90};

// repères de la chambre
const K_P = CH(7.6, 5.4), K_LAC = -120;                  // le cauchemar assis au pied du lit, tourné vers Lucas
const LUC_S = CH(1.2, 0.8, -1.5), L_LAC = 50;             // Lucas assis par terre, qui raconte
const KA = (t: number, e: EtatK = {}) => K(t, K_P, K_LAC, {assis: 1, ...e});
const LUCS = (t: number, p: Partial<Parameters<typeof A>[2]> = {}) => A(t, LUCAS, {nom: "lucas", pos: LUC_S, lacet: L_LAC, yeux: "content", bouche: "ferme", ...p, a: {...assis, ...(p.a ?? {})}});
const C_ASS = (t: number, p: Partial<Parameters<typeof A>[2]> = {}) => A(t, CLEMENCE, {nom: "clemence", pos: CLEM_ASSISE, lacet: -30, yeux: "neutre", bouche: "ligne", ...p, a: {...assis, ...(p.a ?? {})}});
const C_DORT = (t: number, p: Partial<Parameters<typeof A>[2]> = {}) => (<>
	{A(t, CLEMENCE, {nom: "clemence", pos: CLEM_COUCHEE, lacet: 0, couche: true, dort: true, yeux: "neutre", bouche: "ligne", ampl: 0.15, ...p})}
	<mesh geometry={rbox(3.4, 1.15, 3.5, 0.3)} material={mat("#ff8fb1", 0.95)} position={[CH(5.5, 0).x, 2.62, -2.75]} castShadow receiveShadow />
</>);
const TETE_C = CH(5.5, -1.35 - 4.66 * 0.8, 2.45);
/** Dessins d'histoire : [quoi, position, début, fin]. */
type D = [Histoire, THREE.Vector3, number, number, number?];
const dessins = (t: number, liste: D[], rot = -25) => liste.map(([q, p, a, b, taille], i) => <Dessin key={q + i} q={q} pos={p} rot={rot} k={k01(t, a, a + 0.4) * (1 - k01(t, b - 0.4, b))} t={t} taille={taille ?? 2.4} />);
const EAU = pt(K_P, K_LAC, -1.9, 2.75, 3.4);

const PLANS: PlanK[] = [
	// 0 — rappel : la règle, le cauchemar assis, Lucas qui raconte
	{t: 0, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: (d, k) => glisse(C(CH(0.2, 19, 7.0), CH(3.6, 1.5, 4.4), 52), C(CH(0.4, 16.5, 6.6), CH(3.6, 1.5, 4.4), 50), k),
		jeu: (t) => (<>
			{KA(t, {bouche: 0.15})}
			{LUCS(t, {yeux: "determine"})}
			{C_ASS(t, {yeux: "content", bouche: "sourire"})}
			{dessins(t, [["chevalier", CH(3.4, 2.6, 7.0), -1, 99], ["poule", CH(5.6, 3.2, 6.6), -1, 99]])}
		</>)},
	// 1 — cette nuit-là, toute la ville était dans le noir
	{t: 2.67, lieu: "rue", lum: "panne", rue: () => ({fenetres: 0, lampes: 0, pluie: true}), cam: (d, k) => glisse(C(RU(0, 32, 15), RU(0, -8, 5), 50), C(RU(0, 28, 13), RU(0, -8, 5), 48), k), jeu: () => null},
	// 2 — et le cauchemar s'était assis au pied du lit de Clémence (vu de la tête du lit)
	{t: 4.52, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: (d, k) => glisse(C(CH(4.0, -2.4, 5.0), CH(7.4, 5.4, 4.2), 48), C(CH(4.2, -2.0, 4.9), CH(7.4, 5.4, 4.2), 46), k),
		jeu: (t) => (<>{KA(t, {bouche: 0.15, regard: 25})}{C_ASS(t, {lacet: 20, yeux: "content", bouche: "sourire"})}</>)},
	// 3 — il attendait la suite du chevalier
	{t: 6.78, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: (d, k) => glisse(C(pt(K_P, K_LAC, 0.4, 5.6, 9.5), pt(K_P, K_LAC, 0, 4.4, 0), 40, 2), C(pt(K_P, K_LAC, 0.4, 5.4, 8.5), pt(K_P, K_LAC, 0, 4.4, 0), 38, 2), k),
		jeu: (t) => (<>{KA(t, {penche: 14, yeux: "doux", bouche: 0.08})}<Dessin q="chevalier" pos={pt(K_P, K_LAC, -2.4, 6.2, 3.0)} rot={K_LAC} k={1} t={t} taille={1.8} /></>)},
	// 4 — alors j'ai continué
	{t: 9.0, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: (d, k) => glisse(face(LUC_S, L_LAC, 4.4, 0.3, -0.4, 40, 2), face(LUC_S, L_LAC, 3.8, 0.3, -0.3, 38, 2), k),
		jeu: (t) => LUCS(t, {yeux: "determine", energie: energie("lucas", t)})},
	// 5 — le chevalier a fui une poule, puis deux, puis tout un poulailler
	{t: 10.05, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: (d, k) => glisse(C(CH(1.5, 14, 6.6), CH(4.4, 3.0, 6.6), 46), C(CH(1.6, 12.8, 6.6), CH(4.4, 3.0, 6.8), 44), k),
		jeu: (t) => (<>
			{LUCS(t, {energie: energie("lucas", t)})}
			{KA(t, {yeux: "doux", pupille: [0, 1], bouche: 0.1})}
			{dessins(t, [["fuite", CH(3.6, 3.0, 7.0), 10.6, 99, 3.0], ["poule", CH(6.4, 3.4, 8.6), 11.66, 99, 1.6], ["poulailler", CH(1.6, 3.6, 8.8), 12.56, 99, 1.8], ["poule", CH(0.4, 3.4, 6.6), 12.7, 99, 1.4], ["poule", CH(6.8, 3.0, 6.2), 12.8, 99, 1.3]])}
		</>)},
	// 6 — le cauchemar a ri
	{t: 13.35, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: (d, k) => glisse(C(CH(3.4, -0.4, 4.8), CH(7.4, 5.4, 4.0), 48), C(CH(3.8, 0.2, 4.7), CH(7.4, 5.4, 4.0), 46), k),
		jeu: (t) => (<>{KA(t, {yeux: "rire", bouche: 0.35 + 0.45 * Math.abs(Math.sin(t * 9)), secoue: 0.05})}{C_ASS(t, {lacet: 30, yeux: "rire", bouche: "rire"})}</>)},
	// 7 — ça faisait le bruit d'un frigo
	{t: 14.35, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: (d) => {const c = C(pt(K_P, K_LAC, 0.3, 5.4, 7.6), pt(K_P, K_LAC, 0, 4.5, 0), 40, 2); c.pos.add(secousse(d, 0.03)); return c;},
		jeu: (t) => KA(t, {yeux: "rire", bouche: 0.3 + 0.5 * Math.abs(Math.sin(t * 11)), secoue: 0.07, penche: -8})},
	// 8 — dehors, toute la ville se battait dans le noir
	{t: 15.94, lieu: "rue", lum: "panne", rue: () => ({fenetres: 0, lampes: 0, pluie: true}), cam: (d, k) => glisse(C(RU(-2, 20, 7), RU(-2, -6, 4), 50), C(RU(-1, 18, 6.5), RU(-1, -6, 4), 48), k),
		jeu: (t, d) => (<>
			{K(t, RU(-13 + d * 2.2, -4.2), 90, {yeux: "colere", bouche: 0.6}, 0.55, 1)}
			{K(t, RU(2.6, -4.6), -10, {yeux: "rond", bouche: 0.4, brasD: [120, 20], brasG: [120, 20]}, 0.5, 2)}
			{K(t, RU(13, -3.8 + Math.sin(t * 3) * 0.6), -80, {yeux: "colere", bouche: 0.8}, 0.6, 3)}
		</>)},
	// 9 — Papi a raconté son service militaire
	{t: 17.91, lieu: "salon", lum: "panne", cam: (d, k) => glisse(C(SA(3.6, -3.8, 6.4), SA(-1.6, 1.2, 3.6), 46), C(SA(3.2, -3.4, 6.2), SA(-1.6, 1.2, 3.6), 44), k),
		jeu: (t) => (<>
			<Fauteuil pos={SA(-2.5, 2.0)} lacet={135} />
			{A(t, PAPI, {nom: "papi", pos: pt(SA(-2.5, 2.0), 135, 0, 0.4, 0.1), lacet: 135, yeux: "determine", bouche: "a", energie: bla(t, 17.9, 21.4), a: assis})}
			{K(t, SA(0.9, -1.9), -41, {yeux: "ferme", bouche: 0.1, penche: 12}, 0.62)}
		</>)},
	// 10 — son cauchemar est parti en courant
	{t: 19.66, lieu: "salon", lum: "panne", cam: (d, k) => glisse(C(SA(3.6, -3.8, 6.4), SA(-1.0, 1.4, 3.4), 48), C(SA(3.6, -3.8, 6.4), SA(0.6, 2.4, 3.4), 50), k),
		jeu: (t, d) => (<>
			<Fauteuil pos={SA(-2.5, 2.0)} lacet={135} />
			{A(t, PAPI, {nom: "papi", pos: pt(SA(-2.5, 2.0), 135, 0, 0.4, 0.1), lacet: 135, yeux: "determine", bouche: "a", energie: bla(t, 17.9, 21.4), a: assis})}
			{K(t, SA(0.9 + doux(k01(d, 0.2, 1.7)) * 6.5, -1.9 + doux(k01(d, 0.2, 1.7)) * 7.5), d < 0.25 ? -41 : 45, {yeux: "rond", bouche: 0.8, danse: d > 0.25}, 0.62)}
		</>)},
	// 11 — le principal a lu le règlement intérieur à voix haute
	{t: 21.41, lieu: "principal", lum: "panne", cam: (d, k) => glisse(C(PR(-6.8, 16.5, 5.8), PR(0, 2.2, 3.4), 52), C(PR(-6.2, 15.2, 5.6), PR(0, 2.2, 3.4), 50), k),
		jeu: (t) => (<>
			{A(t, PRINCIPAL, {nom: "principal", pos: PR(-2.5, 1.0), lacet: 66, yeux: "determine", bouche: "a", energie: bla(t, 21.5, 23.6), a: {brasD: [70, -6], brasG: [70, -6]}})}
			<Plaque pos={[pt(PR(-2.5, 1.0), 66, 0, 3.6, 1.9).x, 3.6, pt(PR(-2.5, 1.0), 66, 0, 3.6, 1.9).z]} rot={[-15, 66, 0]} l={1.9} h={2.4} tex={affiche(["RÈGLEMENT", "INTÉRIEUR", "art. 1 … 214"], "#ffffff", "#1c1b22", 400, 500)} cle="reglement" ep={0.05} />
			{K(t, PR(2.4, 3.2), -115, {assis: 1, yeux: "rond", bouche: 0.1}, 0.72)}
		</>)},
	// 12 — le sien s'est endormi
	{t: 23.63, lieu: "principal", lum: "panne", cam: (d, k) => glisse(C(PR(-4.4, 5.0, 4.6), PR(2.4, 3.2, 3.2), 44), C(PR(-3.8, 4.8, 4.5), PR(2.4, 3.2, 3.2), 42), k),
		jeu: (t) => (<>
			{K(t, PR(2.4, 3.2), -115, {assis: 1, yeux: "ferme", bouche: 0.1, penche: 22, avance: 8}, 0.72)}
			<Zzz c={PR(2.4, 3.2, 6.0)} t={t} rot={-30} />
		</>)},
	// 13 — Hugo a crié
	{t: 24.97, lieu: "hugo", lum: "panne", cam: (d, k) => {const c = glisse(face(HU(-2.4, 1.6), 60, 4.6, 0.3, -0.6, 42, 2), face(HU(-2.4, 1.6), 60, 4.0, 0.2, -0.5, 40, 2), k); c.pos.add(secousse(d, 0.04)); return c;},
		jeu: (t) => (<>
			{A(t, HUGO, {nom: "hugo", pos: HU(-2.4, 1.6), lacet: 60, yeux: "colere", bouche: "grand_o", ouverts: true, ampl: 0.15})}
			<Frontale tete={tete(HU(-2.4, 1.6))} rot={[0, 60, 0]} allume={0} />
		</>)},
	// 14 — son cauchemar a crié plus fort
	{t: 25.9, lieu: "hugo", lum: "panne", cam: (d) => {const c = C(pt(HU(2.6, 3.4), -110, 0.2, 5.0, 7.5), pt(HU(2.6, 3.4), -110, 0, 4.6, 0), 42, 2); c.pos.add(secousse(d, 0.08)); return c;},
		jeu: (t) => K(t, HU(2.6, 3.4), -110, {yeux: "colere", bouche: 1, langue: true, secoue: 0.06}, 0.8)},
	// 15 — ils ont crié jusqu'à 2 h
	{t: 27.43, lieu: "hugo", lum: "panne", cam: (d, k) => {const c = glisse(C(HU(0.4, 16.5, 6.4), HU(0.4, -0.6, 3.4), 54), C(HU(0.4, 15.0, 6.2), HU(0.4, -0.6, 3.4), 52), k); c.pos.add(secousse(d, 0.03)); return c;},
		jeu: (t) => (<>
			{A(t, HUGO, {nom: "hugo", pos: HU(-2.4, 1.6), lacet: 60, yeux: "colere", bouche: "grand_o", ouverts: true, ampl: 0.15})}
			<Frontale tete={tete(HU(-2.4, 1.6))} rot={[0, 60, 0]} allume={0} />
			{K(t, HU(2.6, 3.4), -110, {yeux: "colere", bouche: 1, secoue: 0.05}, 0.8)}
			<mesh geometry={rbox(1.4, 0.9, 0.5, 0.08)} material={mat("#1c1b22", 0.4)} position={[HU(3.3, -5.4).x, 2.3, -5.4]} />
			<Plaque pos={[HU(3.3, -5.1).x, 2.3, -5.12]} l={1.2} h={0.7} tex={affiche(["2:00"], "#1c1b22", "#ff4a4a", 400, 240, false)} cle="rev200" ep={0.01} emis={0.8} />
		</>)},
	// 16 — les jumelles de la boulangerie ont chanté
	{t: 29.1, lieu: "jumelles", lum: "panne", cam: (d, k) => glisse(C(JU(1.0, 18, 5.8), JU(1.0, 1.6, 3.4), 52), C(JU(1.0, 16.5, 5.6), JU(1.0, 1.6, 3.4), 50), k),
		jeu: (t) => (<>
			{[-3.4, -0.6].map((x, i) => A(t, {peau: "#f2cdac", haut: {type: "tee", couleur: "#ffd23a", motif: "etoile", couleur2: "#ff5d6c"}, bas: {type: "jupe", couleur: "#ff8fb1"}, chaussures: "#ffffff", cheveux: "#b5652b", coiffure: "queue", joues: true, manches: "courtes", taille: 0.86},
				{nom: "jumelle" + i, pos: JU(x, 1.6), lacet: 25, yeux: "content", bouche: "o", energie: bla(t + i * 0.2, 29.1, 32.2)}))}
			{K(t, JU(3.2, 2.4), -30, {danse: true, yeux: "rire", bouche: 0.5}, 0.58, 1)}
			{K(t, JU(6.0, 1.4), -40, {danse: true, yeux: "rire", bouche: 0.5}, 0.55, 2)}
			{[0, 1, 2].map((i) => {const kk = (t * 0.5 + i / 3) % 1; return <Plaque key={i} pos={[JU(-2 + i * 1.2, 0).x, 5.6 + kk * 2.4, 1.6]} rot={[0, 0, Math.sin(t * 3 + i) * 15]} l={0.8} h={0.8} tex={affiche(["♪"], "#ffffff", "#b98bff", 128, 128, false)} cle="note" ep={0.01} />;})}
		</>)},
	// 17 — leurs deux cauchemars ont dansé
	{t: 30.7, lieu: "jumelles", lum: "panne", cam: (d, k) => glisse(C(JU(4.6, 10.5, 4.0), JU(4.6, 1.8, 2.8), 44), C(JU(4.6, 9.6, 3.9), JU(4.6, 1.8, 2.8), 42), k),
		jeu: (t) => (<>{K(t, JU(3.2, 2.4), -30, {danse: true, yeux: "rire", bouche: 0.5}, 0.58, 1)}{K(t, JU(6.0, 1.4), -40, {danse: true, yeux: "rire", bouche: 0.5}, 0.55, 2)}</>)},
	// 18 — moi, j'ai raconté
	{t: 32.18, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: (d, k) => glisse(C(CH(0.0, 17, 6.8), CH(3.8, 1.8, 3.8), 52), C(CH(0.2, 15.5, 6.6), CH(3.8, 1.8, 3.8), 50), k),
		jeu: (t) => (<>{LUCS(t, {yeux: "content", energie: energie("lucas", t)})}{KA(t, {yeux: "doux", bouche: 0.1})}{C_DORT(t)}</>)},
	// 19 — une histoire, puis une autre
	{t: 33.45, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: (d, k) => glisse(C(CH(2.0, 13, 6.8), CH(4.0, 2.6, 7.0), 46), C(CH(2.0, 12, 6.8), CH(4.0, 2.6, 7.2), 44), k),
		jeu: (t) => (<>
			{C_DORT(t)}
			{KA(t, {yeux: "doux", pupille: [0, 1], bouche: 0.1})}
			{dessins(t, [["chevalier", CH(2.6, 2.8, 7.2), 33.4, 34.5], ["cheval", CH(4.6, 3.2, 7.4), 33.8, 35.3], ["epee", CH(6.2, 2.6, 8.0), 34.4, 35.3, 1.6]])}
		</>)},
	// 20 — le dragon allergique au feu
	{t: 35.24, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: (d, k) => glisse(C(CH(2.0, 13, 6.8), CH(4.0, 2.6, 6.6), 46), C(CH(2.0, 12, 6.8), CH(4.0, 2.6, 6.8), 44), k),
		jeu: (t) => (<>{C_DORT(t)}{KA(t, {yeux: "rond", bouche: 0.4, regard: -20})}{dessins(t, [["dragon", CH(3.6, 2.8, 7.2), 35.2, 36.6, 2.8]], -15)}</>)},
	// 21 — la sorcière qui avait le mal de mer sur son balai
	{t: 36.52, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: (d, k) => glisse(C(CH(2.4, 12.5, 6.8), CH(4.2, 2.6, 6.8), 46), C(CH(2.4, 11.6, 6.8), CH(4.2, 2.6, 7.0), 44), k),
		jeu: (t) => (<>{C_DORT(t)}{KA(t, {yeux: "rire", bouche: 0.3, regard: -20})}{dessins(t, [["sorciere", CH(4.2, 2.8, 7.4), 36.5, 38.5, 2.8]], -15)}</>)},
	// 22 — le chevalier, encore
	{t: 38.43, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: (d, k) => glisse(C(pt(K_P, K_LAC, 0.4, 5.6, 9.5), pt(K_P, K_LAC, 0, 4.6, 0), 42, 2), C(pt(K_P, K_LAC, 0.4, 5.5, 8.6), pt(K_P, K_LAC, 0, 4.6, 0), 40, 2), k),
		jeu: (t) => (<>{KA(t, {yeux: "doux", bouche: 0.1, penche: 10})}<Dessin q="chevalier" pos={pt(K_P, K_LAC, 2.2, 6.4, 3.4)} rot={K_LAC} k={k01(t, 38.5, 38.9)} t={t} taille={1.8} /></>)},
	// 23 — chaque fois que je bâillais
	{t: 39.97, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: () => face(LUC_S, L_LAC, 3.8, 0.3, -0.3, 40, 3),
		jeu: (t) => LUCS(t, {yeux: "blase", bouche: t > 40.3 ? "grand_o" : "ligne", ouverts: true})},
	// 24 — le cauchemar grognait
	{t: 40.94, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: (d) => {const c = C(pt(K_P, K_LAC, 0.3, 5.0, 7.2), pt(K_P, K_LAC, 0, 4.6, 0), 40, 2); c.pos.add(secousse(d, 0.04)); return c;},
		jeu: (t) => KA(t, {yeux: "colere", bouche: 0.5, secoue: 0.04, avance: 10})},
	// 25 — à 3 h, il m'a apporté un verre d'eau
	{t: 42.03, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: (d, k) => glisse(C(CH(-1.6, 13.5, 5.8), CH(4.4, 2.6, 3.4), 48), C(CH(-1.2, 12.5, 5.6), CH(4.4, 2.6, 3.4), 46), k),
		jeu: (t, d) => (<>
			{KA(t, {yeux: "doux", bouche: 0.1, brasD: [lerp(8, 75, doux(k01(d, 0, 0.5))), 0], tient: "verre"})}
			{LUCS(t, {yeux: "surpris", bouche: "o", ouverts: true})}
			{C_DORT(t)}
		</>)},
	// 26 — avec une paille
	{t: 44.09, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: (d, k) => glisse(C(pt(K_P, K_LAC, -1.6, 4.0, 7.0), EAU, 36, 2), C(pt(K_P, K_LAC, -1.7, 3.8, 6.2), EAU, 34, 2), k),
		jeu: (t) => KA(t, {yeux: "doux", bouche: 0.1, brasD: [75, 0], tient: "verre"})},
	// 27 — Clémence, elle, dormait
	{t: 45.19, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: (d, k) => glisse(C(CH(6.4, -2.4, 7.6), CH(5.5, -4.8, 2.6), 42), C(CH(6.2, -2.8, 7.2), CH(5.5, -4.9, 2.6), 40), k),
		jeu: (t) => (<>{C_DORT(t)}<Zzz c={TETE_C.clone().add(V(0.6, 0.8, 0))} t={t} rot={-10} /></>)},
	// 28 — enfin, je croyais (un œil s'ouvre)
	{t: 46.68, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: (d, k) => glisse(C(CH(6.0, -3.6, 5.6), CH(5.5, -5.0, 2.6), 38, 2), C(CH(5.9, -3.9, 5.2), CH(5.5, -5.0, 2.6), 36, 2), k),
		jeu: (t) => C_DORT(t, {dort: !(t > 47.0 && t < 47.6), ouverts: t > 47.0 && t < 47.6, yeux: "malin", regard: "gauche"})},
	// 29 — chaque fois que je m'arrêtais, une petite voix disait
	{t: 47.98, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: (d, k) => glisse(C(CH(2.0, 12.5, 6.4), CH(3.8, -1.4, 2.8), 46), C(CH(2.2, 11.4, 6.2), CH(3.8, -1.4, 2.8), 44), k),
		jeu: (t) => (<>{LUCS(t, {lacet: 80, yeux: "neutre", bouche: "ligne"})}{C_DORT(t)}{KA(t, {yeux: "rond", bouche: 0.1, regard: 30})}</>)},
	// 30 — « Et après ? » (les yeux fermés)
	{t: 50.69, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: () => C(CH(5.9, -3.9, 5.0), CH(5.5, -5.0, 2.6), 34, 2),
		jeu: (t) => C_DORT(t, {energie: energie("clemence", t), bouche: "sourire"})},
	// 31 — quarante-sept histoires
	{t: 51.76, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: (d, k) => glisse(C(CH(1.6, 17, 7.6), CH(3.6, 1.0, 6.4), 50), C(CH(1.6, 15.5, 7.4), CH(3.6, 1.0, 6.6), 48), k),
		jeu: (t) => (<>
			{LUCS(t, {yeux: "blase", bouche: "ligne"})}{KA(t, {yeux: "doux", bouche: 0.1})}{C_DORT(t)}
			{(["chevalier", "poule", "cheval", "dragon", "sorciere", "poulailler", "epee", "fuite", "poule", "chevalier", "dragon", "cheval"] as Histoire[]).map((q, i) =>
				<Dessin key={i} q={q} pos={CH(-4 + (i % 6) * 2.4, 1.0 - Math.floor(i / 6) * 3.2, 7.2 + (i % 2) * 1.6)} rot={-10} k={k01(t, 51.8 + i * 0.08, 52.2 + i * 0.08)} t={t} taille={1.5} lumiere={i % 3 === 0} />)}
		</>)},
	// 32 — je n'en avais fini aucune
	{t: 52.83, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: (d, k) => glisse(face(LUC_S, L_LAC, 4.2, 0.3, -0.4, 40, 2), face(LUC_S, L_LAC, 3.6, 0.3, -0.3, 38, 2), k),
		jeu: (t) => LUCS(t, {yeux: "blase", bouche: "ligne", dort: t > 53.4 && t < 53.7, ampl: 0.5, a: {cou: [10, 0, 6]}})},
	// 33 — à 7 h, la lumière est revenue, clic, toute la ville s'est rallumée
	{t: 54.13, lieu: "rue", lum: "aube", rue: (t) => ({fenetres: k01(t, 55.85, 57.0), lampes: 0, etoiles: false}), cam: (d, k) => glisse(C(RU(0, 30, 13), RU(0, -8, 5.5), 50), C(RU(0, 26, 11), RU(0, -8, 5.5), 48), k), jeu: () => null},
	// 34 — Papi a retrouvé son match
	{t: 57.88, lieu: "salon", lum: "aube", cam: (d, k) => glisse(face(pt(SA(-2.5, 2.0), 140, 0, 0.4, 0.1), 140, 5.4, 0.8, 1.4, 44, 2, 1.04), face(pt(SA(-2.5, 2.0), 140, 0, 0.4, 0.1), 140, 4.8, 0.8, 1.2, 42, 2, 1.04), k),
		jeu: (t) => (<>
			<Tele pos={SA(4, -4.5)} lacet={-40} etat="foot" />
			<Fauteuil pos={SA(-2.5, 2.0)} lacet={140} />
			{A(t, PAPI, {nom: "papi", pos: pt(SA(-2.5, 2.0), 140, 0, 0.4, 0.1), lacet: 140, yeux: "rire", bouche: "rire", ouverts: true, a: {...assis, brasD: [150 + Math.sin(t * 9) * 10, 20], brasG: [150 - Math.sin(t * 9) * 10, 20]}})}
		</>)},
	// 35 — Hugo a retrouvé sa voix
	{t: 59.2, lieu: "hugo", lum: "aube", cam: (d, k) => glisse(face(HU(-1.0, 1.6), 20, 5.0, 0.4, 0.4, 42, 2), face(HU(-1.0, 1.6), 20, 4.4, 0.4, 0.3, 40, 2), k),
		jeu: (t) => (<>
			{A(t, HUGO, {nom: "hugo", pos: HU(-1.0, 1.6), lacet: 20, yeux: "content", bouche: "grand_sourire", energie: bla(t, 59.2, 60.6), ampl: 0.15})}
			<Frontale tete={tete(HU(-1.0, 1.6))} rot={[0, 20, 0]} allume={0} />
		</>)},
	// 36 — le cauchemar n'est pas parti
	{t: 60.73, lieu: "chambre", lum: "aube", ch: {branche: false, heure: "7:00"}, cam: (d, k) => glisse(C(CH(0.2, 19.5, 7.0), CH(3.8, 1.6, 4.0), 52), C(CH(0.4, 18, 6.8), CH(3.8, 1.6, 4.0), 50), k),
		jeu: (t) => (<>{KA(t, {yeux: "rond", bouche: 0.1})}{LUCS(t, {yeux: "blase", bouche: "ligne"})}{C_DORT(t)}</>)},
	// 37 — il était toujours là, au pied du lit, en pleine lumière
	{t: 62.19, lieu: "chambre", lum: "aube", ch: {branche: false}, cam: (d, k) => glisse(C(CH(4.0, -1.6, 4.8), CH(7.4, 5.4, 4.0), 46), C(CH(4.3, -1.0, 4.8), CH(7.4, 5.4, 4.0), 44), k),
		jeu: (t) => (<>{KA(t, {yeux: "rond", bouche: 0.1, regard: 30})}</>)},
	// 38 — il n'avait jamais eu peur de la lumière
	{t: 64.97, lieu: "chambre", lum: "aube", ch: {branche: false}, cam: (d, k) => glisse(C(pt(K_P, K_LAC, 0.3, 5.4, 8.6), pt(K_P, K_LAC, 0, 4.5, 0), 40, 2), C(pt(K_P, K_LAC, 0.3, 5.3, 7.8), pt(K_P, K_LAC, 0, 4.5, 0), 38, 2), k),
		jeu: (t) => KA(t, {yeux: "doux", bouche: 0.08})},
	// 39 — il avait peur de rater la fin (il attend, la tête penchée)
	{t: 66.44, lieu: "chambre", lum: "aube", ch: {branche: false}, cam: (d, k) => glisse(C(pt(K_P, K_LAC, 0.2, 5.6, 11.0), pt(K_P, K_LAC, 0, 4.5, 0), 40, 3), C(pt(K_P, K_LAC, 0.2, 5.5, 10.0), pt(K_P, K_LAC, 0, 4.5, 0), 38, 3), k),
		jeu: (t) => KA(t, {yeux: "doux", bouche: 0.08, penche: 18})},
	// 40 — une seule chose ne s'était pas rallumée
	{t: 68.12, lieu: "chambre", lum: "aube", ch: {branche: false}, cam: () => face(LUC_S, L_LAC, 4.0, 0.3, -0.4, 40, 2),
		jeu: (t, d) => LUCS(t, {yeux: "neutre", bouche: "ligne", regard: d > 0.8 ? "gauche" : "centre", a: {cou: [0, lerp(0, 35, doux(k01(d, 0.5, 1.3))), 0]}})},
	// 41 — le lapin
	{t: 69.65, lieu: "chambre", lum: "aube", ch: {branche: false}, cam: (d, k) => glisse(C(LAPIN.clone().add(V(0.9, 1.6, 3.8)), LAPIN.clone().add(V(0, 1.0, 0)), 36, 2), C(LAPIN.clone().add(V(0.7, 1.5, 3.2)), LAPIN.clone().add(V(0, 1.0, 0)), 34, 2), k), jeu: () => null},
	// 42 — il n'était pas en panne (on suit le fil)
	{t: 70.66, lieu: "chambre", lum: "aube", ch: {branche: false}, cam: (d, k) => glisse(C(CH(0.8, -3.9, 4.2), CH(2.3, -6.4, 1.2), 44), C(CH(0.9, -4.4, 3.8), CH(2.4, -7.2, 0.8), 44), k), jeu: () => null},
	// 43 — il était débranché
	{t: 71.68, lieu: "chambre", lum: "aube", ch: {branche: false}, cam: (d, k) => glisse(C(CH(1.1, -6.0, 2.2), CH(2.7, -8.3, 0.45), 52), C(CH(1.2, -6.3, 2.0), CH(2.7, -8.3, 0.45), 48), k), jeu: () => null},
	// 44 — Clémence n'a jamais eu peur du noir
	{t: 73.07, lieu: "chambre", lum: "aube", ch: {branche: false}, cam: (d, k) => glisse(face(CLEM_ASSISE, -30, 4.6, 0.5, 0.5, 40, 2, 0.8), face(CLEM_ASSISE, -30, 4.0, 0.4, 0.4, 38, 2, 0.8), k),
		jeu: (t) => C_ASS(t, {yeux: "content", bouche: "sourire", regard: "gauche"})},
	// 45 — elle avait peur que je m'endorme avant la fin
	{t: 74.74, lieu: "chambre", lum: "aube", ch: {branche: false}, cam: (d, k) => glisse(face(CLEM_ASSISE, -30, 3.6, 0.3, 0.3, 36, 3, 0.8), face(CLEM_ASSISE, -30, 3.1, 0.3, 0.2, 34, 3, 0.8), k),
		jeu: (t) => C_ASS(t, {yeux: "triste", bouche: "sourire"})},
	// 46 — maintenant, tous les soirs, elle débranche le lapin
	{t: 76.95, lieu: "chambre", lum: "nuit", ch: {lampe: true, lapin: true, branche: true}, cam: (d, k) => glisse(C(CH(0.3, -3.2, 4.4), CH(3.0, -7.2, 1.8), 48), C(CH(0.5, -3.6, 4.2), CH(3.0, -7.2, 1.8), 46), k),
		jeu: (t) => A(t, CLEMENCE, {nom: "clemence", pos: CH(4.4, -7.4), lacet: -75, yeux: "malin", bouche: "malin", regard: "droite"})},
	// 46b — clic : la fiche sort de la prise, le lapin s'éteint
	{t: 78.15, lieu: "chambre", lum: "nuit", ch: {lampe: true, lapin: false, branche: false}, cam: (d, k) => glisse(C(CH(0.5, -3.6, 4.2), CH(3.0, -7.4, 1.6), 46), C(CH(0.6, -3.8, 4.1), CH(3.0, -7.4, 1.6), 45), k),
		jeu: (t) => A(t, CLEMENCE, {nom: "clemence", pos: CH(4.4, -7.4), lacet: -20, yeux: "content", bouche: "malin"})},
	// 47 — le cauchemar arrive à 9 h, avec des biscuits
	{t: 79.16, lieu: "chambre", lum: "panne", ch: {branche: false, heure: "21:00", porte: 0}, cam: (d, k) => glisse(C(CH(1.6, 12.5, 5.6), CH(7.4, 4.4, 4.2), 46), C(CH(2.0, 11.6, 5.6), CH(7.4, 4.4, 4.2), 44), k),
		jeu: (t, d) => K(t, CH(lerp(10.2, 8.2, doux(k01(d, 0, 1.0))), 5.2), -100, {yeux: "doux", bouche: 0.12, brasD: [70, 0], tient: "biscuits"})},
	// 48 — Clémence lui a appris à les tremper dans le lait
	{t: 81.7, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: (d, k) => glisse(C(CH(17, 0.4, 7.8), CH(6.0, 1.4, 3.4), 54), C(CH(16.2, 0.4, 7.4), CH(6.0, 1.4, 3.4), 52), k),
		jeu: (t, d) => {
			const tr = Math.max(0, Math.sin(d * 4.2)) * 0.6;
			return (<>
				{A(t, CLEMENCE, {nom: "clemence", pos: CH(5.6, -1.2, 0.55), lacet: 0, yeux: "content", bouche: "sourire", a: assis})}
				{K(t, CH(5.6, 4.8), 180, {assis: 1, yeux: "rire", bouche: 0.15, brasD: [75 - tr * 25, 0], tient: "biscuit"})}
				<mesh material={mat("#ffffff", 0.5)} position={[CH(7.4, 0).x, 2.35, 1.5]}><cylinderGeometry args={[0.7, 0.55, 0.6, 20]} /></mesh>
				<mesh material={mat("#fffbf0", 0.3, 0.2)} position={[CH(7.4, 0).x, 2.62, 1.5]}><cylinderGeometry args={[0.62, 0.62, 0.06, 20]} /></mesh>
			</>);
		}},
	// 49 — et quand je m'arrête, ils disent tous les deux
	{t: 83.56, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: (d, k) => glisse(C(CH(0.0, 16, 7.2), CH(4.0, 0.8, 3.6), 52), C(CH(0.2, 14.8, 7.0), CH(4.0, 0.8, 3.6), 50), k),
		jeu: (t) => (<>
			{LUCS(t, {lacet: 20, yeux: "neutre", bouche: "ligne"})}
			{C_ASS(t, {lacet: -40, yeux: "content", bouche: "ligne"})}
			{K(t, CH(5.6, 4.8), -150, {assis: 1, yeux: "doux", bouche: 0.1, regard: -10})}
		</>)},
	// 50 — « Et après ? » (Clémence)
	{t: 85.19, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: () => face(CLEM_ASSISE, -40, 3.4, 0.3, 0.3, 36, 3, 0.8),
		jeu: (t) => C_ASS(t, {lacet: -40, yeux: "content", bouche: "sourire", energie: energie("clemence", t)})},
	// 51 — « Et après ? » (le cauchemar)
	{t: 85.75, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: () => C(pt(CH(5.6, 4.8), -150, 0.3, 5.2, 8.0), pt(CH(5.6, 4.8), -150, 0, 4.4, 0), 40, 2),
		jeu: (t) => K(t, CH(5.6, 4.8), -150, {assis: 1, yeux: "doux", bouche: 0.12 + energie("cauchemar", t) * 0.8, penche: 12})},
	// 52 — je n'ai toujours pas de fin
	{t: 87.0, lieu: "chambre", lum: "panne", ch: {branche: false}, cam: (d, k) => glisse(face(LUC_S, 20, 4.4, 0.3, 0, 40, 2), face(LUC_S, 20, 3.8, 0.3, 0, 38, 2), k),
		jeu: (t) => (<>{LUCS(t, {lacet: 20, yeux: "blase", bouche: "sourire"})}{dessins(t, [["chevalier", CH(-0.6, 1.4, 6.6), 87.1, 99, 1.6], ["poule", CH(3.0, 1.6, 6.4), 87.3, 99, 1.4]], -5)}</>)},
];

const COULEURS: Record<string, string> = {cauchemar: "#b48cff", cauchemars: "#b48cff", lumière: "#ffd93b", clic: "#ffd93b", noir: "#9d8cd8", lapin: "#ff9ac0",
	chevalier: "#ffd93b", poule: "#ffd93b", poulailler: "#ffd93b", histoire: "#ffd93b", histoires: "#ffd93b", dragon: "#ffd93b", sorcière: "#ffd93b",
	ri: "#ffd93b", frigo: "#9fdcff", crié: "#ff6a5a", grognait: "#ff6a5a", eau: "#7fd0ff", paille: "#ff5d8f", "47": "#ffd93b", rallumée: "#ffd93b",
	débranché: "#ffffff", biscuits: "#d89a4e", lait: "#ffffff", dansé: "#b48cff", chanté: "#b48cff", endormi: "#9fdcff"};

const E = fabrique({
	slug: SLUG, plans: PLANS, fin: FIN, eclairs: [3.0, 16.4, 26.0], emotion: 64.9, couleurs: COULEURS,
	carton: <>TU LE LAISSES <span style={{color: "#b48cff"}}>REVENIR</span> CE SOIR&nbsp;?</>, sousCarton: "A : OUI · B : NON",
	mots: props.mots as {mot: string; debut: number; fin: number}[],
	sons: [
		{f: "k_tonnerre", t: 3.0, v: 0.6}, {f: "pop", t: 10.6, v: 0.3}, {f: "pop", t: 11.66, v: 0.3}, {f: "pop", t: 12.56, v: 0.3}, {f: "k_frigo", t: 13.5, v: 0.6},
		{f: "k_tonnerre", t: 16.4, v: 0.5}, {f: "whoosh", t: 19.9, v: 0.4}, {f: "k_tonnerre", t: 26.0, v: 0.35}, {f: "pop", t: 33.5, v: 0.25}, {f: "pop", t: 33.9, v: 0.25},
		{f: "pop", t: 35.3, v: 0.3}, {f: "pop", t: 36.6, v: 0.3}, {f: "k_grogne", t: 41.1, v: 0.55}, {f: "k_clic", t: 55.85, v: 0.6}, {f: "whoosh", t: 71.7, v: 0.45},
		{f: "k_clic", t: 78.15, v: 0.6},
	],
	coupe: [71.6, 72.8, 74.6],
});
export const CauchemarP2 = E.Ep;
export const ApercuK2 = E.Apercu;
export const N_APERCUS_K2 = E.n;
