// « Dans ce monde, chaque mensonge te fait perdre un centimètre » — épisode complet en Three.js, qualité soignée (01/12/2026).
// Voix : episodes/b10-mensonge (Lucas, maman, Clémence). Musique de GTA (outils/musique_gta.py). Une histoire en une vidéo.
// Un plan = {t, lieu, ambiance, cam, jeu} ; les instants viennent des répliques (lignes.json) et des mots (props.json).
import React from "react";
import {AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {Bloom, DepthOfField, EffectComposer, N8AO, SMAA, Vignette} from "@react-three/postprocessing";
import * as THREE from "three";
import {Tenue, mat, usePret} from "./Perso";
import {Place, rbox} from "./Ville";
import {CABINET, CHAMBRE, CLASSE, Cabinet, Chambre, Classe, Plaque, affiche} from "./Lieux";
import {toile} from "./Textures";
import {CLEMENCE, LUCAS} from "./FicheT3";
import {A, C, Cam, Camera, DAME, DOCTEUR, KIDS, MENTEUR, PRINCIPAL, PROF, glisse, marche, razActeurs} from "./CouleurP1";
import {ASSIS, Bulle, MAMAN, PAPA, SA, SALON, Salon} from "./OmbreP1";
import {Ambiance, HabillageChambre, HabillageClasse, HabillageSalon, Lumiere} from "./Habillage";
import props from "../../episodes/b10-mensonge/props.json";
import lignes from "../../episodes/b10-mensonge/lignes.json";
import bouches from "../../episodes/b10-mensonge/bouche.json";

const SLUG = "b10-mensonge";
export const DUREE_MENSONGE = 70.4;
const FIN = 69.9;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const lerp = THREE.MathUtils.lerp;
const k01 = (t: number, a: number, b: number) => THREE.MathUtils.clamp((t - a) / (b - a), 0, 1);
const L = (i: number) => (lignes as {debut: number; fin: number}[])[i].debut;
type Mot = {mot: string; debut: number; fin: number};
const MOTS = props.mots as Mot[];
/** Début du premier mot `m` après l'instant `apres`. */
const W = (m: string, apres = 0) => MOTS.find((x) => x.debut >= apres && x.mot.toLowerCase().startsWith(m))!.debut;
const B = bouches as unknown as Record<string, string>;
/** Énergie de la voix lissée : maximum sur ±2 images (la bouche ne claque plus entre deux syllabes), puis moyenne glissante. */
const brut = (s: string, i: number) => (i >= 0 && i < s.length ? (s.charCodeAt(i) - 48) / 9 : 0);
const energie = (qui: string, t: number) => {
	const s = B[qui]; if (!s) return 0;
	const i = Math.round(t * 30);
	const m = (j: number) => Math.max(brut(s, j - 2), brut(s, j - 1), brut(s, j), brut(s, j + 1), brut(s, j + 2));
	return (m(i - 1) + 2 * m(i) + m(i + 1)) / 4;
};

// ---------------------------------------------------------------- distribution
const MAIRE: Tenue = {...PRINCIPAL, haut: {type: "veste", couleur: "#2f3a5a", couleur2: "#ffffff"}, taille: 0.3};
const CL = (taille: number): Tenue => ({...CLEMENCE, taille});
const VENDEUR = MENTEUR;

// ---------------------------------------------------------------- objets
const toise = (reperes: [number, string, string][]) => toile(`toise-${reperes.map((r) => r.join(",")).join("|")}`, 256, 1024, (g) => {
	g.fillStyle = "#fff8e8"; g.fillRect(0, 0, 256, 1024);
	g.fillStyle = "#2a2a2a";
	for (let i = 0; i <= 200; i += 2) {const y = 1024 - i * 5.12; g.fillRect(0, y - 1, i % 10 ? 40 : 90, i % 10 ? 2 : 4);}
	g.font = "900 44px Outfit"; g.textBaseline = "middle";
	for (const [cm, texte, c] of reperes) {const y = 1024 - cm * 5.12; g.fillStyle = c; g.fillRect(96, y - 3, 160, 6); g.fillText(texte, 100, y - 30);}
});
type Rep = [number, string, string][];
const Toise: React.FC<{pos: [number, number, number]; reperes: Rep; rot?: number}> = ({pos, reperes, rot = 0}) => (
	<group position={pos} rotation={[0, rot, 0]}>
		<Plaque pos={[0, 5.2, 0]} l={1.6} h={10.4} tex={toise(reperes)} cle={`toise-${reperes.map((r) => r[1] + r[0]).join("-")}`} ep={0.12} />
	</group>
);
const Panneau: React.FC<{pos: [number, number, number]; lignes: string[]; fond?: string; encre?: string; l?: number; h?: number; rot?: number}> = ({pos, lignes: ls, fond = "#ffd23a", encre = "#c0392b", l = 5, h = 3, rot = 0}) => (
	<group position={pos} rotation={[0, rot, 0]}>
		<mesh material={mat("#5a3a22", 0.7)} position={[0, 2.6, -0.1]}><cylinderGeometry args={[0.12, 0.12, 5.2, 8]} /></mesh>
		<Plaque pos={[0, 5.6, 0]} l={l} h={h} tex={affiche(ls, fond, encre, 600, Math.round(600 * h / l))} cle={`pan-${ls.join("|")}`} ep={0.1} />
	</group>
);
/** Étiquette rouge « −N » qui jaillit au-dessus d'une tête (k = progression 0 → 1). */
const Moins: React.FC<{pos: THREE.Vector3; texte: string; k: number; s?: number}> = ({pos, texte, k, s = 1}) => {
	if (k <= 0) return null;
	const e = Math.min(1, k * 4), m = 0.6 + 0.4 * (1 - Math.pow(1 - e, 3)) + Math.sin(Math.min(1, k * 4) * Math.PI) * 0.25;
	return <group position={pos.clone().add(V(0, k * 0.8, 0)).toArray()} scale={m * s}>
		<Plaque pos={[0, 0, 0]} l={1.7} h={1.0} tex={affiche([texte], "#ff3030", "#ffffff", 300, 176, false)} cle={`moins-${texte}`} ep={0.06} emis={0.5} />
	</group>;
};
const Estrade: React.FC<{pos: THREE.Vector3}> = ({pos}) => (
	<group position={pos}>
		<mesh geometry={rbox(3.4, 3.2, 2.4, 0.1)} material={mat("#c0453a", 0.7)} position={[0, 1.6, 0]} castShadow receiveShadow />
		<Plaque pos={[0, 1.7, 1.22]} l={2.6} h={1.2} tex={affiche(["MAIRIE"], "#ffffff", "#c0453a", 400, 180, false)} cle="estrade" ep={0.02} />
		<mesh material={mat("#2a2a2a", 0.4)} position={[0.5, 3.9, 0.3]}><cylinderGeometry args={[0.05, 0.05, 1.4, 8]} /></mesh>
		<mesh material={mat("#2a2a2a", 0.4)} position={[0.5, 4.65, 0.3]}><sphereGeometry args={[0.16, 12, 10]} /></mesh>
	</group>
);
const Vase: React.FC<{pos: [number, number, number]; casse?: boolean}> = ({pos, casse}) => (
	<group position={pos}>
		{casse ? [[0, 0], [0.7, 0.3], [-0.6, 0.5], [0.3, -0.6], [-0.4, -0.3]].map(([x, z], i) =>
			<mesh key={i} geometry={rbox(0.55, 0.3, 0.4, 0.08)} material={mat(i % 2 ? "#4fb3ff" : "#ffffff", 0.4)} position={[x, 0.15, z]} rotation={[0.4 * i, i, 0.3]} castShadow />)
			: <mesh material={mat("#4fb3ff", 0.35)} position={[0, 0.9, 0]} castShadow><cylinderGeometry args={[0.45, 0.6, 1.8, 18]} /></mesh>}
	</group>
);
const PorteInt: React.FC<{pos: [number, number, number]}> = ({pos}) => (
	<group position={pos}>
		<mesh geometry={rbox(3.6, 7.2, 0.3, 0.06)} material={mat("#ffffff", 0.6)} position={[0, 3.6, 0]} castShadow />
		<mesh geometry={rbox(3.0, 6.9, 0.25, 0.06)} material={mat("#c99b68", 0.6)} position={[0, 3.45, 0.12]} castShadow />
		<mesh material={mat("#e5b94a", 0.3)} position={[1.15, 3.3, 0.38]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.13, 0.13, 0.3, 12]} /></mesh>
		<mesh geometry={rbox(0.55, 0.14, 0.14, 0.05)} material={mat("#e5b94a", 0.3)} position={[0.95, 3.3, 0.55]} />
	</group>
);
const Velo: React.FC<{pos: THREE.Vector3; lacet?: number; s?: number}> = ({pos, lacet = 90, s = 1}) => (
	<group position={pos.toArray()} rotation={[0, THREE.MathUtils.degToRad(lacet), 0]} scale={s}>
		{[-1.7, 1.7].map((z) => <mesh key={z} material={mat("#2a2a2a", 0.5)} position={[0, 1.35, z]} rotation={[0, Math.PI / 2, 0]} castShadow><torusGeometry args={[1.2, 0.14, 10, 32]} /></mesh>)}
		<mesh geometry={rbox(0.18, 0.18, 3.6, 0.06)} material={mat("#e8473c", 0.4)} position={[0, 2.3, 0]} castShadow />
		<mesh geometry={rbox(0.18, 1.6, 0.18, 0.06)} material={mat("#e8473c", 0.4)} position={[0, 1.8, -0.9]} rotation={[0.35, 0, 0]} castShadow />
		<mesh geometry={rbox(0.18, 1.6, 0.18, 0.06)} material={mat("#e8473c", 0.4)} position={[0, 2.2, 1.5]} rotation={[-0.3, 0, 0]} castShadow />
		<mesh geometry={rbox(0.6, 0.2, 1.0, 0.08)} material={mat("#1a1a1a", 0.6)} position={[0, 3.2, -1.1]} castShadow />
		<mesh geometry={rbox(1.8, 0.14, 0.14, 0.05)} material={mat("#2a2a2a", 0.4)} position={[0, 3.0, 1.75]} castShadow />
	</group>
);
const Projecteurs: React.FC<{t: number}> = ({t}) => (<>
	{[["#ff3df2", -6], ["#3dc8ff", 0], ["#ffe23d", 6]].map(([c, x], i) => (
		<group key={i} position={[x as number, 9, -22]} rotation={[0.5 + Math.sin(t * 2 + i) * 0.25, 0, Math.sin(t * 1.5 + i * 2) * 0.5]}>
			<mesh position={[0, -5, 0]}><coneGeometry args={[2.4, 10, 24, 1, true]} /><meshBasicMaterial color={c as string} transparent opacity={0.18} toneMapped={false} side={THREE.DoubleSide} /></mesh>
			<pointLight color={c as string} intensity={60} distance={30} position={[0, -8, 0]} />
		</group>))}
	<mesh geometry={rbox(12, 1.2, 5, 0.1)} material={mat("#2a2a35", 0.5)} position={[0, 0.6, -22]} receiveShadow castShadow />
	<Plaque pos={[0, 6.5, -24]} l={9} h={2.4} tex={affiche(["CONCERT", "22 H"], "#1a1030", "#ff3df2", 800, 214, false)} cle="concert" ep={0.1} emis={0.8} />
</>);

// ---------------------------------------------------------------- lieux et plans
type Lieu = "place" | "salon" | "chambre" | "classe" | "cabinet";
type Plan = {t: number; lieu: Lieu; amb: Ambiance; cam: (d: number, k: number, t: number) => Cam; jeu: (t: number, d: number, k: number) => React.ReactNode; raclette?: boolean; flash?: boolean};
const CH = (x: number, z: number, y = 0) => V(CHAMBRE[0] + x, y, z);
const CLs = (x: number, z: number, y = 0) => V(CLASSE[0] + x, y, z);
const CB = (x: number, z: number, y = 0) => V(CABINET[0] + x, y, z);
const P_MAIRE = V(0, 3.2, -19);
const TOISE_CH: [number, number, number] = [CHAMBRE[0] + 0.8, 0, -8.85];
const REP_DEBUT: Rep = [[152, "LUCAS", "#7b61e8"], [120, "CLÉMENCE", "#ff5d8f"]];
const REP_FIN: Rep = [[152, "LUCAS", "#7b61e8"], [120, "CLÉMENCE", "#ff5d8f"], [108, "−12 CM", "#ff2020"]];
const P_LU = CH(-0.9, -5.6), P_CL = CH(2.4, -5.6);
const PIG = V(0, 0, -15);

const PLANS: Plan[] = [
	// 0 — la règle : le vendeur ment… et rapetisse
	{t: 0, lieu: "place", amb: "doree", cam: (d, k) => glisse(C(V(3.8, 4.0, -8.6), V(1.6, 3.8, -16), 44, 1.5), C(V(3.4, 4.0, -9.4), V(1.6, 3.8, -16), 42, 1.5), k), jeu: (t, d) => (<>
		<Panneau pos={[-1.8, 0, -20]} lignes={["1 MENSONGE", "= −1 CM"]} l={4.2} h={2.6} rot={0.3} />
		{A(t, {...VENDEUR, taille: lerp(1.06, 0.99, k01(d, 1.0, 1.6))}, {nom: "vendeur", pos: V(1.6, 0, -16), lacet: 30, yeux: d < 1.2 ? "malin" : "choque", bouche: d < 1.1 ? "malin" : "grand_o", ouverts: d > 1.2})}
		{A(t, DAME, {nom: "dame", pos: V(4.8, 0, -15.2), lacet: -110, yeux: "blase", bouche: "ligne"})}
		<Moins pos={V(1.6, 6.0, -16)} texte="−1" k={k01(d, 1.1, 2.4)} />
	</>)},
	// 1 — un vrai centimètre, pour toujours
	{t: L(1), lieu: "place", amb: "doree", cam: (d, k) => glisse(C(V(2.6, 4.6, -9.6), V(1.6, 4.2, -16), 38, 2.5), C(V(2.4, 4.5, -10.4), V(1.6, 4.1, -16), 36, 2.5), k), jeu: (t) => (<>
		{A(t, {...VENDEUR, taille: 0.99}, {nom: "vendeur", pos: V(1.6, 0, -16), lacet: 10, yeux: "triste", bouche: "triste"})}
		<Panneau pos={[-1.8, 0, -20]} lignes={["1 MENSONGE", "= −1 CM"]} l={4.2} h={2.6} rot={0.3} />
	</>)},
	// 2 — le maire : 40 cm, debout sur l'estrade
	{t: L(2), lieu: "place", amb: "doree", cam: (d, k) => glisse(C(V(-1.6, 1.4, -13.6), V(0.2, 4.7, -19), 50, 1.6), C(V(-1.2, 1.6, -14.6), V(0.2, 4.6, -19), 46, 1.6), k), jeu: (t) => (<>
		<Estrade pos={V(0, 0, -19)} />
		{A(t, MAIRE, {nom: "maire", pos: P_MAIRE, lacet: 0, yeux: "determine", bouche: "grand_sourire", a: {brasD: [160, 25], brasG: [40, -10], cou: [-10, 0, 0]}})}
		<Panneau pos={[-2.6, 0, -20.5]} lignes={["−1 CM", "PAR MENSONGE"]} l={3.2} h={2.0} rot={0.25} />
		{[[-5.2, -17.0, 150, 0], [3.8, -16.4, 210, 1], [5.6, -18.4, 230, 2]].map(([x, z, l, i]) => A(t, KIDS[i], {nom: `f${i}`, pos: V(x, 0, z), lacet: l, a: i === 1 ? {brasD: [170, 0]} : {}}))}
	</>)},
	// 3 — papa adore la raclette de maman
	{t: L(3), lieu: "salon", amb: "soir", raclette: true, cam: (d, k) => glisse(C(SA(5.2, 9.5).setY(5.4), SA(7.2, -2.8).setY(3.8), 44, 1.5), C(SA(5.6, 8.0).setY(5.2), SA(7.2, -2.8).setY(4.0), 42, 1.5), k), jeu: (t) => (<>
		{A(t, PAPA, {nom: "papa", pos: SA(7, -4.5), lacet: -10, yeux: "rire", bouche: "grand_sourire", a: {brasD: [155, 10], brasG: [60, -10], cou: [-8, 0, 6]}})}
		{A(t, MAMAN, {nom: "maman", pos: SA(9.9, -4.2), lacet: -40, yeux: "content", bouche: "sourire", a: {brasG: [40, -20]}})}
		{A(t, CL(0.8), {nom: "clem", pos: SA(4.2, -1.0), lacet: 50, yeux: "blase", bouche: "ligne", regard: "droite"})}
		<Bulle pos={SA(6.6, -4.5).setY(7.6)} t={t} t0={L(3)} texte="J'ADORE TA RACLETTE !" />
	</>)},
	// 4 — moins trois
	{t: L(4), lieu: "salon", amb: "soir", raclette: true, cam: (d, k) => glisse(C(SA(7.0, 3.2).setY(5.8), SA(7, -4.5).setY(5.6), 42, 2.5), C(SA(7.0, 2.4).setY(5.8), SA(7, -4.5).setY(5.6), 40, 2.5), k), jeu: (t, d) => (<>
		{A(t, {...PAPA, taille: lerp(1.1, 1.07, k01(d, 0, 0.3))}, {nom: "papa", pos: SA(7, -4.5), lacet: -10, yeux: "gene", bouche: "dents", a: {brasD: [40, 10]}})}
		<Moins pos={SA(7.6, -4.2).setY(6.3)} texte="−3" k={k01(d, 0, 1.2)} s={1.2} />
	</>)},
	// 5 — au collège, on mesure tous les lundis
	{t: L(5), lieu: "classe", amb: "doree", cam: (d, k) => glisse(C(CLs(4.6, 6.2).setY(6.0), CLs(-1.6, -6.4).setY(4.0), 44, 1.5), C(CLs(3.6, 4.6).setY(5.6), CLs(-1.8, -6.4).setY(4.1), 42, 1.5), k), jeu: (t) => (<>
		<Toise pos={[CLASSE[0] - 2, 0, -6.9]} reperes={[[148, "THÉO", "#d8344a"]]} />
		{A(t, KIDS[0], {nom: "theo", pos: CLs(-2, -6.2), lacet: 10, yeux: "neutre", bouche: "ligne"})}
		{A(t, PROF, {nom: "prof", pos: CLs(2.4, -6.4), lacet: -80, yeux: "blase", bouche: "ligne", a: {brasD: [95, -15], brasG: [70, 10]}})}
		{A(t, KIDS[1], {nom: "k1", pos: CLs(4.4, -2.6), lacet: -130})}
		{A(t, KIDS[2], {nom: "k2", pos: CLs(-5.2, -3.0), lacet: 140})}
		{A(t, KIDS[4], {nom: "k4", pos: CLs(-6.8, -4.6), lacet: 120, yeux: "rire"})}
	</>)},
	// 6 — celui qui a rétréci n'a pas fait ses devoirs
	{t: W("celui", L(5)), lieu: "classe", amb: "doree", cam: (d, k) => glisse(C(CLs(-1.6, 0.6).setY(4.9), CLs(-2, -6.2).setY(5.0), 40, 2.5), C(CLs(-1.7, -0.4).setY(4.9), CLs(-2, -6.2).setY(5.0), 38, 2.5), k), jeu: (t, d) => (<>
		<Toise pos={[CLASSE[0] - 2, 0, -6.9]} reperes={[[148, "THÉO", "#d8344a"]]} />
		{A(t, {...KIDS[0], taille: lerp(1, 0.985, k01(d, 0.3, 0.6))}, {nom: "theo", pos: CLs(-2, -6.2), lacet: 10, yeux: "gene", bouche: "dents"})}
		<Moins pos={CLs(-1.6, -5.6).setY(5.9)} texte="−1" k={k01(d, 0.4, 1.6)} />
	</>)},
	// 7 — moi, c'est Lucas
	{t: L(6), lieu: "chambre", amb: "doree", cam: (d, k) => glisse(C(CH(-0.4, 3.4).setY(4.6), CH(-0.9, -5.6).setY(4.4), 40, 2), C(CH(-0.6, 1.6).setY(4.6), CH(-0.9, -5.6).setY(4.5), 38, 2), k), jeu: (t, d) => (<>
		<Toise pos={TOISE_CH} reperes={REP_DEBUT} />
		{A(t, LUCAS, {nom: "lucas", pos: P_LU, lacet: 15, yeux: d > 2.6 ? "malin" : "content", bouche: "sourire", energie: energie("lucas", t), a: d > 2.6 ? {cou: [0, 10, -8]} : {}})}
	</>)},
	// 8 — Clémence, 7 ans, sur la pointe des pieds
	{t: L(7), lieu: "chambre", amb: "doree", cam: (d, k) => glisse(C(CH(0.75, 6.6).setY(3.6), CH(0.75, -6).setY(4.5), 46, 1.5), C(CH(0.75, 5.2).setY(3.5), CH(0.75, -6).setY(4.4), 44, 1.5), k), jeu: (t, d) => (<>
		<Toise pos={TOISE_CH} reperes={REP_DEBUT} />
		{A(t, LUCAS, {nom: "lucas", pos: P_LU, lacet: 15, yeux: "content", bouche: "sourire", a: {brasG: [-20, -20]}})}
		{A(t, CL(0.8), {nom: "clem", pos: P_CL.clone().setY(0.25 + Math.abs(Math.sin(t * 3)) * 0.08), lacet: -15, yeux: "determine", bouche: "grand_sourire", a: {brasD: [-15, 12], brasG: [-15, -12], cou: [-10, 0, 0]}})}
	</>)},
	// 9 — trois bêtises
	{t: L(8), lieu: "chambre", amb: "doree", cam: (d, k) => glisse(C(CH(-0.9, 1.0).setY(4.7), CH(-0.9, -5.6).setY(4.6), 34, 2.5), C(CH(-0.9, 0.0).setY(4.7), CH(-0.9, -5.6).setY(4.6), 32, 2.5), k), jeu: (t) => (<>
		<Toise pos={TOISE_CH} reperes={REP_DEBUT} />
		{A(t, LUCAS, {nom: "lucas", pos: P_LU, lacet: 15, yeux: "malin", bouche: "malin", a: {cou: [0, -8, 6]}})}
	</>)},
	// 10 — le vase de mamie
	{t: L(9), lieu: "salon", amb: "jour", cam: (d, k) => glisse(C(SA(-1.6, 7.6).setY(4.8), SA(-2.8, -3).setY(2.8), 46, 2), C(SA(-1.8, 6.6).setY(4.6), SA(-2.8, -3).setY(2.8), 44, 2), k), jeu: (t) => (<>
		<Vase pos={[SALON[0] - 4.4, 0, -2.4]} casse />
		{A(t, LUCAS, {nom: "lucas", pos: SA(-1.4, -4.2), lacet: 15, yeux: "choque", bouche: "dents", ouverts: true, a: {brasD: [175, 25], brasG: [175, -25]}})}
	</>)},
	// 11 — séché la piscine
	{t: W("piscine", L(9)) - 0.35, lieu: "place", amb: "jour", cam: (d, k) => glisse(C(V(2.2, 4.2, -9.4), V(-0.4, 3.6, -19), 46, 1.5), C(V(2.4, 4.2, -9.8), V(0.2, 3.6, -19), 44, 1.5), k), jeu: (t, d) => (<>
		<Panneau pos={[-4.2, 0, -21.5]} lignes={["PISCINE", "←"]} fond="#7fd0ff" encre="#ffffff" l={3.6} h={2.2} rot={0.2} />
		{A(t, LUCAS, {nom: "lucas", pos: V(-1.6 + d * 1.6, 0, -19), lacet: 55, yeux: "malin", bouche: "sourire", a: marche(t, 22)})}
	</>)},
	// 12 — sorti la nuit, pour un concert
	{t: W("sorti", L(9)) - 0.2, lieu: "place", amb: "nuit", flash: true, cam: (d, k) => glisse(C(V(2.4, 4.0, -8.4), V(0, 4.8, -19), 50, 1.5), C(V(2.0, 3.8, -9.0), V(0, 4.8, -19), 48, 1.5), k), jeu: (t) => (<>
		<Projecteurs t={t} />
		{A(t, LUCAS, {nom: "lucas", pos: V(0, 0, -18.6), lacet: 10, yeux: "rire", bouche: "rire", a: {brasD: [170 + Math.sin(t * 8) * 10, 20], brasG: [170 - Math.sin(t * 8) * 10, -20]}})}
		{[[-3, -18.4, 20], [3.2, -18.0, -20], [-5.6, -20, 30]].map(([x, z, l], i) => A(t, KIDS[i + 3], {nom: `c${i}`, pos: V(x, 0, z), lacet: l, yeux: "rire", a: {brasD: [160 + Math.sin(t * 8 + i) * 12, 10]}}))}
	</>)},
	// 13 — personne ne m'a jamais grondé
	{t: L(10), lieu: "salon", amb: "jour", cam: (d, k) => glisse(C(SA(0, 9).setY(4.6), SA(-1, -4).setY(3.6), 44, 1.8), C(SA(0, 7.6).setY(4.6), SA(-1, -4).setY(3.7), 42, 1.8), k), jeu: (t) => (<>
		{A(t, LUCAS, {nom: "lucas", pos: SA(0.4, -3), lacet: 0, yeux: "content", bouche: "grand_sourire", a: {brasD: [40, 25], cou: [0, 0, -8]}})}
		{A(t, MAMAN, {nom: "maman", pos: SA(-3.8, -5), lacet: 30, yeux: "content", bouche: "sourire"})}
		{A(t, CL(0.8), {nom: "clem", pos: SA(3.4, -5.2), lacet: -30, yeux: "triste", bouche: "ligne", regard: "bas"})}
	</>)},
	// 14 — Clémence commence à rapetisser
	{t: L(11), lieu: "chambre", amb: "doree", cam: (d, k) => glisse(C(CH(1.6, 3.0).setY(3.8), CH(1.6, -6).setY(4.6), 44, 1.5), C(CH(1.6, 2.2).setY(3.6), CH(1.6, -6).setY(4.4), 42, 1.5), k), jeu: (t, d) => (<>
		<Toise pos={TOISE_CH} reperes={REP_DEBUT} />
		{A(t, CL(lerp(0.8, 0.74, k01(d, 0.4, 1.6))), {nom: "clem", pos: P_CL, lacet: -15, yeux: "surpris", bouche: "o", regard: "haut", ouverts: true})}
	</>)},
	// 15 — la poignée de la porte
	{t: L(12), lieu: "salon", amb: "jour", cam: (d, k) => glisse(C(SA(3.8, 0.6).setY(3.4), SA(3.6, -9).setY(3.4), 50, 1.5), C(SA(3.8, -0.4).setY(3.4), SA(3.6, -9).setY(3.4), 48, 1.5), k), jeu: (t) => (<>
		<PorteInt pos={[SALON[0] + 3, 0, -9.7]} />
		{A(t, CL(0.5), {nom: "clem", pos: SA(4.3, -8.0).setY(Math.abs(Math.sin(t * 6)) * 0.25), lacet: 180, yeux: "colere", bouche: "colere", a: {brasD: [150 + Math.sin(t * 9) * 6, 0]}})}
	</>)},
	// 16 — le vélo trop grand
	{t: L(13), lieu: "place", amb: "jour", cam: (d, k) => glisse(C(V(1.2, 3.0, -7.0), V(1.4, 2.4, -15), 50, 1.5), C(V(1.2, 3.0, -7.6), V(1.4, 2.4, -15), 48, 1.5), k), jeu: (t) => (<>
		<Velo pos={V(2.2, 0, -15)} lacet={90} s={1.0} />
		{A(t, CL(0.56), {nom: "clem", pos: V(-0.3, 0, -13.9), lacet: 40, yeux: "blase", bouche: "ligne", regard: "haut"})}
	</>)},
	// 17 — les chaussures de quand j'avais cinq ans
	{t: L(14), lieu: "chambre", amb: "doree", cam: (d, k) => glisse(C(CH(0.4, 4.2).setY(3.8), CH(0.4, -5.6).setY(3.0), 46, 1.5), C(CH(0.4, 3.4).setY(3.6), CH(0.4, -5.6).setY(3.0), 44, 1.5), k), jeu: (t) => (<>
		<Plaque pos={[CHAMBRE[0] + 1.6, 0.5, -3.8]} l={1.6} h={1.0} tex={affiche(["LUCAS", "5 ANS"], "#fff4dc", "#c0453a", 300, 190)} cle="boite5" ep={0.9} />
		{A(t, CL(0.5), {nom: "clem", pos: CH(1.8, -5.6), lacet: 10, yeux: "gene", bouche: "ligne", regard: "bas"})}
		{A(t, LUCAS, {nom: "lucas", pos: CH(-1.4, -6.4), lacet: 30, yeux: "surpris", bouche: "o", regard: "bas", a: {cou: [14, 0, 0]}})}
	</>)},
	// 18 — les docteurs ne comprenaient pas
	{t: L(15), lieu: "cabinet", amb: "jour", cam: (d, k) => glisse(C(CB(1, 9.5).setY(5.2), CB(1, -4).setY(4.0), 48, 1.5), C(CB(1, 8.5).setY(5.2), CB(1, -4).setY(4.0), 46, 1.5), k), jeu: (t) => (<>
		<Plaque pos={[CABINET[0] - 3.2, 6.3, -7.7]} l={5.8} h={6.6} tex={affiche(["PÉDIATRE", "?"], "#ffffff", "#2f5aa8", 500, 560)} cle="pediatre" ep={0.06} />
		<Plaque pos={[CABINET[0] + 4, 7, -7.7]} l={3.4} h={2.4} tex={affiche(["CABINET", "MÉDICAL"], "#ffffff", "#2f5aa8", 600, 420)} cle="cabinet2" ep={0.06} />
		{A(t, CL(0.47), {nom: "clem", pos: CB(1.2, -3.6, 2.85), lacet: 0, yeux: "triste", bouche: "ligne"})}
		{A(t, DOCTEUR, {nom: "doc1", pos: CB(-1.8, -3.0), lacet: 60, yeux: "surpris", bouche: "o", a: {brasD: [165, 20]}})}
		{A(t, {...DOCTEUR, peau: "#f2cdac", cheveux: "#d9a441"}, {nom: "doc2", pos: CB(4.0, -2.8), lacet: -60, yeux: "blase", bouche: "vague", a: {brasG: [150, -30]}})}
	</>)},
	// 19 — moins douze centimètres, en un mois
	{t: L(16), lieu: "chambre", amb: "doree", cam: (d, k) => glisse(C(CH(1.9, 4.2).setY(4.6), CH(1.8, -6).setY(4.6), 44, 1.5), C(CH(1.9, 3.2).setY(4.8), CH(1.8, -6).setY(4.8), 42, 1.5), k), jeu: (t) => (<>
		<Toise pos={TOISE_CH} reperes={REP_FIN} />
		{A(t, CL(0.72), {nom: "clem", pos: P_CL, lacet: -15, yeux: "triste", bouche: "triste"})}
	</>)},
	// 20 — le soir, j'entends maman
	{t: L(17), lieu: "chambre", amb: "soir", cam: (d, k) => glisse(C(CH(-0.6, 3.0).setY(4.6), CH(-0.9, -5.6).setY(4.4), 38, 2), C(CH(-0.6, 2.0).setY(4.6), CH(-0.9, -5.6).setY(4.5), 36, 2), k), jeu: (t) => (<>
		<Toise pos={TOISE_CH} reperes={REP_FIN} />
		{A(t, LUCAS, {nom: "lucas", pos: P_LU, lacet: -10, yeux: "surpris", bouche: "ferme", regard: "droite", a: {brasD: [150, 40], cou: [0, -15, 0]}})}
	</>)},
	// 21 — « Qui a cassé le vase de mamie ? »
	{t: L(18), lieu: "salon", amb: "soir", cam: (d, k) => glisse(C(SA(-1.2, 7.6).setY(4.8), SA(-2.6, -3).setY(4.0), 42, 2), C(SA(-1.4, 6.6).setY(4.8), SA(-2.6, -3).setY(4.1), 40, 2), k), jeu: (t) => (<>
		<Vase pos={[SALON[0] - 4.4, 0, -1.2]} casse />
		{A(t, MAMAN, {nom: "maman", pos: SA(-2.6, -3), lacet: 30, yeux: "colere", bouche: "colere", energie: energie("mere", t), a: {brasD: [85, 5], buste: [6, 0]}})}
	</>)},
	// 22a — « C'est le chat. » en gros plan (on voit ses lèvres)
	{t: L(19) - 0.15, lieu: "salon", amb: "soir", cam: (d, k) => glisse(C(SA(0.9, 2.6).setY(2.9), SA(0.8, -1.4).setY(2.85), 38, 2.5), C(SA(0.9, 2.0).setY(2.9), SA(0.8, -1.4).setY(2.85), 36, 2.5), k), jeu: (t) =>
		A(t, CL(0.6), {nom: "clem", pos: SA(0.8, -1.4), lacet: 5, yeux: "gene", bouche: "ferme", regard: "haut", energie: energie("clemence", t), a: {brasD: [20, 25], brasG: [20, -25]}})},
	// 22 — « C'est le chat. » : la réaction
	{t: L(19) + 0.65, lieu: "salon", amb: "soir", cam: (d, k) => glisse(C(SA(0.6, 10.5).setY(4.6), SA(0.6, -2.6).setY(3.6), 48, 1.8), C(SA(0.7, 8.8).setY(4.4), SA(0.7, -2.0).setY(3.4), 44, 1.8), k), jeu: (t, d) => (<>
		{A(t, MAMAN, {nom: "maman", pos: SA(-2.6, -3), lacet: 40, yeux: "colere", bouche: "colere", a: {brasD: [85, 5], buste: [6, 0], cou: [6, 0, 0]}})}
		{A(t, CL(lerp(0.6, 0.59, k01(d, 0.0, 0.2))), {nom: "clem", pos: SA(0.8, -1.4), lacet: -50, yeux: "gene", bouche: "ligne", regard: "haut", a: {brasD: [20, 25], brasG: [20, -25]}})}
		{A(t, LUCAS, {nom: "lucas", pos: SA(4.2, -5), lacet: -30, yeux: "choque", bouche: "grand_o", ouverts: true, a: {brasD: [175, 25], brasG: [175, -25]}})}
		
		<Moins pos={SA(0.8, -1.4).setY(4.8)} texte="−1" k={k01(d, 0.05, 0.8)} s={0.7} />
	</>)},
	// 23 — on n'a pas de chat
	{t: L(20), lieu: "salon", amb: "soir", cam: () => C(SA(3.4, 0.6).setY(4.7), SA(4.2, -5).setY(4.6), 34, 2.5), jeu: (t) =>
		A(t, LUCAS, {nom: "lucas", pos: SA(4.2, -5), lacet: -10, yeux: "blase", bouche: "ligne", regard: "gauche"})},
	// 24 — elle mentait, pour moi
	{t: L(21), lieu: "salon", amb: "soir", cam: (d, k) => glisse(C(SA(1.4, 2.6).setY(2.6), SA(0.8, -1.4).setY(2.6), 36, 2.5), C(SA(1.3, 1.8).setY(2.6), SA(0.8, -1.4).setY(2.6), 34, 2.5), k), jeu: (t) =>
		A(t, CL(0.59), {nom: "clem", pos: SA(0.8, -1.4), lacet: 10, yeux: "triste", bouche: "triste", regard: "bas", a: {cou: [10, 0, 0]}})},
	// 25 — le vase, la piscine, le concert : douze mensonges
	{t: L(22), lieu: "chambre", amb: "soir", cam: (d, k) => glisse(C(CH(-0.9, 1.0).setY(4.7), CH(-0.9, -5.6).setY(4.8), 38, 2.5), C(CH(-0.9, 0.2).setY(4.7), CH(-0.9, -5.6).setY(4.8), 36, 2.5), k), jeu: (t) => (<>
		{A(t, LUCAS, {nom: "lucas", pos: P_LU, lacet: 15, yeux: "choque", bouche: "o", ouverts: true})}
		</>)},
	// 26 — douze centimètres
	{t: W("12", L(22)), lieu: "chambre", amb: "doree", cam: (d, k) => glisse(C(CH(1.9, 4.2).setY(4.6), CH(1.8, -6).setY(4.6), 44, 1.5), C(CH(1.9, 3.0).setY(4.8), CH(1.8, -6).setY(4.8), 42, 1.5), k), jeu: (t) => (<>
		<Toise pos={TOISE_CH} reperes={REP_FIN} />
		{A(t, CL(0.59), {nom: "clem", pos: P_CL, lacet: -15, yeux: "triste", bouche: "ligne"})}
	</>)},
	// 27 — le lendemain, j'ai tout avoué
	{t: L(23), lieu: "salon", amb: "jour", cam: (d, k) => glisse(C(SA(2.6, 7.8).setY(4.8), SA(-0.6, -4.2).setY(3.9), 46, 1.8), C(SA(2.4, 6.8).setY(4.8), SA(-0.6, -4.2).setY(3.9), 44, 1.8), k), jeu: (t) => (<>
		{A(t, LUCAS, {nom: "lucas", pos: SA(2.6, -1.4), lacet: 220, yeux: "triste", bouche: "triste", a: {cou: [14, 0, 0]}})}
		{A(t, MAMAN, {nom: "maman", pos: SA(-2.6, -5.6), lacet: 30, yeux: "choque", bouche: "grand_o", ouverts: true})}
		{A(t, PAPA, {nom: "papa", pos: SA(0.4, -6.4), lacet: 10, yeux: "colere", bouche: "colere", a: {brasD: [20, -50], brasG: [20, 50]}})}
	</>)},
	// 28 — privé de sortie jusqu'à mes trente ans
	{t: L(24), lieu: "chambre", amb: "jour", cam: (d, k) => glisse(C(CH(-1.2, 3.2).setY(4.4), CH(-1.6, -5).setY(4.4), 42, 1.5), C(CH(-1.2, 2.4).setY(4.4), CH(-1.6, -5).setY(4.4), 40, 1.5), k), jeu: (t) => (<>
		<Plaque pos={[CHAMBRE[0] - 2.2, 7.3, -8.7]} l={4.4} h={2.0} tex={affiche(["PRIVÉ DE SORTIE", "JUSQU'À 30 ANS"], "#fff4dc", "#c0392b", 600, 272)} cle="prive30" ep={0.06} />
		{A(t, LUCAS, {nom: "lucas", pos: CH(-1.6, -5.2), lacet: 5, yeux: "blase", bouche: "ligne"})}
	</>)},
	// 29 — Clémence n'a jamais regrandi
	{t: L(25), lieu: "chambre", amb: "doree", cam: (d, k) => glisse(C(CH(1.6, 3.4).setY(3.6), CH(1.6, -6).setY(4.4), 44, 1.5), C(CH(1.6, 2.6).setY(3.6), CH(1.6, -6).setY(4.4), 42, 1.5), k), jeu: (t) => (<>
		<Toise pos={TOISE_CH} reperes={REP_FIN} />
		{A(t, CL(0.59), {nom: "clem", pos: P_CL, lacet: -15, yeux: "content", bouche: "sourire"})}
	</>)},
	// 30 — alors maintenant, je la porte. Partout.
	{t: L(26), lieu: "place", amb: "doree", cam: (d, k) => glisse(C(V(-1.0, 2.4, -6.0), V(0.5, 4.1, -15), 46, 1.5), C(V(-0.8, 2.6, -7.4), V(0.5, 4.2, -15), 44, 1.5), k), jeu: (t) => (<>
		{A(t, LUCAS, {nom: "lucas", pos: PIG, lacet: 8, yeux: "content", bouche: "sourire", a: {brasD: [-25, 15], brasG: [-25, -15], buste: [6, 0]}})}
		{A(t, CL(0.59), {nom: "clem", pos: V(1.55, 1.95, -15.95), lacet: 8, yeux: "rire", bouche: "grand_sourire", a: {...ASSIS, brasD: [160, 30], brasG: [95, 10]}})}
		{A(t, DAME, {nom: "dame", pos: V(-6, 0, -19), lacet: 40, yeux: "content", bouche: "sourire"})}
		{A(t, KIDS[3], {nom: "k3", pos: V(-3.6, 0, -22), lacet: 20, a: {brasD: [165, 10]}})}
	</>)},
	// 31 — « elle est lourde ? » — non
	{t: L(27), lieu: "place", amb: "doree", cam: (d, k) => glisse(C(V(6.4, 4.0, -7.0), V(1.4, 3.9, -16), 52, 1.5), C(V(6.1, 4.0, -7.6), V(1.4, 3.9, -16), 50, 1.5), k), jeu: (t) => (<>
		{A(t, LUCAS, {nom: "lucas", pos: PIG, lacet: 60, yeux: "content", bouche: "sourire", a: {brasD: [-25, 15], brasG: [-25, -15], buste: [6, 0]}})}
		{A(t, CL(0.59), {nom: "clem", pos: V(1.15, 1.95, -16.3), lacet: 60, yeux: "content", bouche: "sourire", a: {...ASSIS, brasD: [95, 30], brasG: [95, 10]}})}
		{A(t, DAME, {nom: "dame", pos: V(4.2, 0, -17.6), lacet: -50, yeux: "surpris", bouche: "o", a: {brasD: [90, -10]}})}
	</>)},
	// 32 — moins un
	{t: L(28) - 0.15, lieu: "place", amb: "doree", cam: (d, k) => glisse(C(V(0.4, 4.9, -9.4), V(0.2, 4.9, -15), 38, 2.5), C(V(0.4, 4.9, -9.9), V(0.2, 4.9, -15), 36, 2.5), k), jeu: (t, d) => (<>
		{A(t, {...LUCAS, taille: lerp(1, 0.985, k01(d, 0.2, 0.4))}, {nom: "lucas", pos: PIG, lacet: 8, yeux: "malin", bouche: "malin", a: {brasD: [-25, 15], brasG: [-25, -15], cou: [0, 8, 8]}})}
		{A(t, CL(0.59), {nom: "clem", pos: V(1.55, 1.95, -15.95), lacet: 8, yeux: "content", bouche: "sourire", a: {...ASSIS, brasD: [95, 30], brasG: [95, 10]}})}
		<Moins pos={V(-0.6, 5.7, -13.4)} texte="−1" k={k01(d, 0.2, 1.3)} />
	</>)},
];

const planA = (t: number) => {
	let i = 0;
	for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j;
	const fin = i + 1 < PLANS.length ? PLANS[i + 1].t : FIN;
	return {i, k: k01(t, PLANS[i].t, fin), d: t - PLANS[i].t};
};
const CENTRES: Record<Lieu, [number, number, number]> = {place: [0, 0, -4], salon: SALON, chambre: CHAMBRE, classe: CLASSE, cabinet: CABINET};
const Decor: React.FC<{p: Plan}> = ({p}) => {
	if (p.lieu === "place") return <Place />;
	if (p.lieu === "chambre") return <><Chambre nuit={p.amb === "nuit"} /><HabillageChambre /></>;
	if (p.lieu === "classe") return <><Classe tableau={["LUNDI : ON MESURE", "1 MENSONGE = 1 CM"]} /><HabillageClasse /></>;
	if (p.lieu === "cabinet") return <Cabinet />;
	return <><Salon nuit={p.amb === "soir"} heure={p.amb === "soir" ? "19:40" : "16:30"} lampe={p.amb === "soir"} /><HabillageSalon x0={SALON[0]} raclette={p.raclette} /></>;
};
const Scene: React.FC<{t: number}> = ({t}) => {
	const pret = usePret();
	razActeurs();
	const tt = Math.min(t, FIN - 0.01);
	const {i, k, d} = planA(tt);
	const p = PLANS[i];
	const cam = p.cam(d, k, tt);
	return (<>
		<Lumiere ambiance={p.amb} cible={CENTRES[p.lieu]} />
		{p.amb === "nuit" && <pointLight color="#ffffff" intensity={1.1} distance={0} decay={0} position={cam.pos.toArray()} />}
		<Camera c={cam} />
		<Decor p={p} />
		{pret && p.jeu(tt, d, k)}
		<EffectComposer multisampling={0}>
			<N8AO aoRadius={1.6} intensity={2.2} distanceFalloff={0.6} quality="high" />
			<DepthOfField target={cam.cible} focalLength={0.05} bokehScale={cam.flou ?? 0} />
			<Bloom intensity={p.amb === "nuit" ? 0.8 : 0.45} luminanceThreshold={0.82} mipmapBlur />
			<SMAA />
			<Vignette offset={0.35} darkness={p.amb === "nuit" ? 0.6 : 0.45} />
		</EffectComposer>
	</>);
};

// ---------------------------------------------------------------- sous-titres : un mot à la fois, nombres négatifs en rouge
const JAUNES = new Set((props.jaunes as string[]).map((m) => m.toLowerCase()));
const norme = (s: string) => s.toLowerCase().replace(/[^a-zà-ÿ0-9−]/g, "");
const SousTitres: React.FC<{f: number}> = ({f}) => {
	const {fps} = useVideoConfig();
	const t = f / fps;
	let m: Mot | null = null;
	for (const x of MOTS) if (t >= x.debut - 0.03) m = x; else break;
	if (!m || t > m.fin + 0.6) return null;
	const s = interpolate(spring({frame: Math.round((t - m.debut) * fps), fps, config: {damping: 12, stiffness: 260, mass: 0.5}}), [0, 1], [0.75, 1]);
	const n = norme(m.mot);
	const c = m.mot.startsWith("−") ? "#ff4040" : [...JAUNES].some((j) => n.startsWith(norme(j))) ? "#ffd93b" : "#ffffff";
	return (
		<AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: 1180}}>
			<div style={{transform: `scale(${s})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 98, lineHeight: 1, color: c,
				WebkitTextStroke: "14px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", textAlign: "center", maxWidth: 1000}}>{m.mot}</div>
		</AbsoluteFill>
	);
};

const FLASH: [string, number][] = [["VASE", W("vase", L(22))], ["PISCINE", W("piscine", L(22))], ["CONCERT", W("concert", L(22))]];
const Flash: React.FC<{t: number}> = ({t}) => {
	if (t < FLASH[0][1] || t > W("12", L(22))) return null;
	return (<AbsoluteFill>{FLASH.map(([m, t0], i) => {
		if (t < t0) return null;
		const k = Math.min(1, (t - t0) / 0.18);
		return <div key={m} style={{position: "absolute", top: [330, 520, 710][i], left: [90, 520, 160][i], transform: `rotate(${[-8, 6, -4][i]}deg) scale(${0.6 + 0.4 * k})`,
			background: "#ffffff", border: "10px solid #c0392b", borderRadius: 26, padding: "12px 34px", fontFamily: "Outfit", fontWeight: 900, fontSize: 92, color: "#c0392b",
			boxShadow: "0 10px 0 rgba(0,0,0,0.3)"}}>{m}</div>;
	})}</AbsoluteFill>);
};
const POPS = [1.1, L(4), W("rétréci") + 0.1, L(19) + 0.6, L(28) + 0.05];
export const Mensonge: React.FC = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = f / fps;
	return (
		<AbsoluteFill style={{backgroundColor: "#8fd0fb"}}>
			<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>
				<Scene t={t} />
			</ThreeCanvas>
			<Flash t={t} />
			<SousTitres f={f} />
			<Audio src={staticFile(`ep/${SLUG}/voice.mp3`)} />
			<Audio src={staticFile(`ep/${SLUG}/musique.mp3`)} />
			{POPS.map((p, j) => <Sequence key={j} from={Math.round(p * fps)} durationInFrames={20}><Audio src={staticFile("sfx/pop.wav")} volume={0.4} /></Sequence>)}
		</AbsoluteFill>
	);
};

/** Relecture : 3 images par plan (début, milieu, fin), numérotées « plan.n ». */
export const N_RELECTURE_MENSONGE = PLANS.length * 3;
export const RelectureMensonge: React.FC = () => {
	const f = useCurrentFrame();
	const j = Math.floor(f / 3), q = f % 3;
	const a = PLANS[j].t, b = j + 1 < PLANS.length ? PLANS[j + 1].t : FIN;
	const t = a + (b - a) * [0.06, 0.5, 0.94][q];
	return (
		<AbsoluteFill style={{backgroundColor: "#8fd0fb"}}>
			<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>
				<Scene t={t} />
			</ThreeCanvas>
			<div style={{position: "absolute", top: 40, left: 40, fontSize: 80, fontFamily: "Outfit", fontWeight: 900, color: "#fff", WebkitTextStroke: "8px #000", paintOrder: "stroke fill"}}>{j}.{q}</div>
		</AbsoluteFill>
	);
};
