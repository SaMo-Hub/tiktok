// « Dans mon monde, avoir trop d'aura est interdit » — Dans mon monde, nouveau format (01/12/2026) :
// famille « chiffre au-dessus de la tête », héros aux cheveux roses (Noa) et sa petite sœur Zoé. Voix : episodes/c10-aura.
// Seul le principe vient du modèle (thewhatiflab01) ; gags, personnages et chute sont à nous. Structure de Mensonge.tsx.
import React from "react";
import {AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {Bloom, DepthOfField, EffectComposer, N8AO, SMAA, Vignette} from "@react-three/postprocessing";
import * as THREE from "three";
import {Tenue, mat, usePret} from "./Perso";
import {Place, rbox} from "./Ville";
import {Plaque, affiche} from "./Lieux";
import {CLEMENCE} from "./FicheT3";
import {A, C, Cam, Camera, DAME, KIDS, PAPI, glisse, marche, razActeurs} from "./CouleurP1";
import {MAMAN, PAPA, SA, SALON, Salon} from "./OmbreP1";
import {Ambiance, HabillageSalon, Lumiere} from "./Habillage";
import {Mairie, Telephone, Voiture} from "./Ken";
import props from "../../episodes/c10-aura/props.json";
import lignes from "../../episodes/c10-aura/lignes.json";
import bouches from "../../episodes/c10-aura/bouche.json";

const SLUG = "c10-aura";
export const DUREE_AURA = 67.4;
const FIN = 66.95;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const k01 = (t: number, a: number, b: number) => THREE.MathUtils.clamp((t - a) / (b - a), 0, 1);
const lerp = THREE.MathUtils.lerp;
const L = (i: number) => (lignes as {debut: number}[])[i].debut;
type Mot = {mot: string; debut: number; fin: number};
const MOTS = props.mots as Mot[];
const W = (m: string, apres = 0) => MOTS.find((x) => x.debut >= apres && x.mot.toLowerCase().startsWith(m))!.debut;
const B = bouches as unknown as Record<string, string>;
const brut = (s: string, i: number) => (i >= 0 && i < s.length ? (s.charCodeAt(i) - 48) / 9 : 0);
const energie = (qui: string, t: number) => {
	const s = B[qui]; if (!s) return 0;
	const i = Math.round(t * 30);
	const m = (j: number) => Math.max(brut(s, j - 2), brut(s, j - 1), brut(s, j), brut(s, j + 1), brut(s, j + 2));
	return (m(i - 1) + 2 * m(i) + m(i + 1)) / 4;
};

// ---------------------------------------------------------------- distribution
const NOA: Tenue = {peau: "#f2cdac", haut: {type: "sweat", couleur: "#1c1f2a"}, bas: {type: "jean", couleur: "#3d5f9f"}, chaussures: "#ffffff", cheveux: "#ff6fae", coiffure: "touffes"};
const NOA_PULL: Tenue = {...NOA, haut: {type: "sweat", couleur: "#c0392b", motif: "NOA", couleur2: "#ffffff"}};
const ZOE: Tenue = {...CLEMENCE, cheveux: "#ff6fae", haut: {type: "tee", couleur: "#ffd23a", motif: "etoile", couleur2: "#ff5d8f"}, taille: 0.78};
const PAUL: Tenue = {peau: "#eab892", haut: {type: "chemise", couleur: "#7fb8e8", couleur2: "#2f5aa8"}, bas: {type: "pantalon", couleur: "#5a4a3a"}, chaussures: "#1a1a1a", cheveux: "#5a3a22", coiffure: "raie", moustache: "#5a3a22", taille: 1.08};
const BOULANGERE: Tenue = {peau: "#f2cdac", haut: {type: "tablier", couleur: "#ff8fb1", couleur2: "#ffffff", motif: "PAIN"}, bas: {type: "pantalon", couleur: "#e8e1d0"}, chaussures: "#6a4428", cheveux: "#b5652b", coiffure: "queue", manches: "courtes", taille: 1.04, joues: true};
const AGENT: Tenue = {peau: "#c68c69", haut: {type: "veste", couleur: "#d8ff3a", couleur2: "#2b2f3a"}, bas: {type: "pantalon", couleur: "#2b2f3a"}, chaussures: "#1a1a1a", cheveux: "#141414", coiffure: "court", taille: 1.1};
const AGENT2: Tenue = {...AGENT, peau: "#eab892", cheveux: "#d9a441", coiffure: "carre"};
const SERVEUR: Tenue = {peau: "#a8714f", haut: {type: "tablier", couleur: "#2b2f3a", couleur2: "#ffffff"}, bas: {type: "pantalon", couleur: "#2b2f3a"}, chaussures: "#1a1a1a", cheveux: "#141414", coiffure: "court", taille: 1.08};
const VOISINE: Tenue = {...DAME, haut: {type: "tee", couleur: "#2fb5a0"}};

// ---------------------------------------------------------------- objets
/** Jauge d'aura au-dessus d'une tête : vert sous 90, orange de 90 à 99, rouge à 100 et plus. */
const Jauge: React.FC<{pos: THREE.Vector3; v: number; s?: number}> = ({pos, v, s = 1}) => {
	const n = Math.round(v), txt = n >= 1000000 ? "1 000 000" : n >= 1000 ? `${Math.floor(n / 1000)} ${String(n % 1000).padStart(3, "0")}` : String(n);
	const fond = n >= 100 ? "#ff2a2a" : n >= 90 ? "#ff9a1a" : "#22b35a";
	return <group position={pos.toArray()} scale={s}>
		<Plaque pos={[0, 0, 0]} l={txt.length > 5 ? 3.6 : 1.8} h={0.95} tex={affiche([`✦ ${txt}`], fond, "#ffffff", txt.length > 5 ? 640 : 340, 170, false)} cle={`jauge-${txt}-${fond}`} ep={0.08} emis={0.7} />
	</group>;
};
const tete = (p: THREE.Vector3, taille = 1) => p.clone().add(V(0, 5.9 * taille, 0));
const Bob: React.FC<{pos: THREE.Vector3}> = ({pos}) => (
	<group position={pos.toArray()}>
		<mesh material={mat("#7fd0ff", 0.8)} position={[0, 0.25, 0]}><cylinderGeometry args={[0.7, 0.75, 0.5, 20]} /></mesh>
		<mesh material={mat("#7fd0ff", 0.8)} position={[0, 0.02, 0]}><cylinderGeometry args={[1.05, 1.1, 0.08, 24]} /></mesh>
	</group>
);
/** Petit vent : traits blancs qui tournent autour du héros. */
const Vent: React.FC<{pos: THREE.Vector3; t: number; force?: number}> = ({pos, t, force = 1}) => (
	<group position={pos.toArray()}>
		{Array.from({length: 7}, (_, i) => {
			const a = t * 3 + i * 0.9, r = 1.6 + (i % 3) * 0.4, y = 1.5 + i * 0.6;
			return <mesh key={i} position={[Math.cos(a) * r, y, Math.sin(a) * r]} rotation={[0, -a, 0.2]} scale={force}>
				<boxGeometry args={[0.9, 0.05, 0.05]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.7} toneMapped={false} /></mesh>;
		})}
		{Array.from({length: 4}, (_, i) => <mesh key={`f${i}`} material={mat(i % 2 ? "#6ccc52" : "#ffb02e", 0.6)} position={[Math.cos(t * 2.4 + i * 1.6) * 2.2, 2 + ((t * 1.3 + i) % 3), Math.sin(t * 2.4 + i * 1.6) * 2.2]} rotation={[t * 3, t * 2 + i, 0]}><boxGeometry args={[0.3, 0.04, 0.2]} /></mesh>)}
	</group>
);
/** Étincelles d'aura (clin d'œil, montée de la jauge). */
const Eclats: React.FC<{pos: THREE.Vector3; t: number; k: number; couleur?: string}> = ({pos, t, k, couleur = "#ff9ad0"}) => (k <= 0 ? null : (
	<group position={pos.toArray()}>
		{Array.from({length: 14}, (_, i) => {
			const a = i * 0.45 + t * 1.5, r = 0.6 + k * 3.2 + (i % 3) * 0.3;
			return <mesh key={i} position={[Math.cos(a) * r, Math.sin(a * 1.3) * r * 0.6, Math.sin(a) * r * 0.4]} rotation={[t * 3, t * 2 + i, 0]} scale={0.18 * (1.2 - k * 0.5)}>
				<octahedronGeometry args={[1, 0]} /><meshStandardMaterial color={couleur} emissive={couleur} emissiveIntensity={2.4} /></mesh>;
		})}
	</group>
));
const PanneauLoi: React.FC<{pos: [number, number, number]; lignes: string[]; rot?: number; fond?: string; encre?: string}> = ({pos, lignes: ls, rot = 0, fond = "#ffffff", encre = "#c0392b"}) => (
	<group position={pos} rotation={[0, rot, 0]}>
		<mesh material={mat("#5a3a22", 0.7)} position={[0, 2.6, -0.1]}><cylinderGeometry args={[0.12, 0.12, 5.2, 8]} /></mesh>
		<Plaque pos={[0, 5.6, 0]} l={4.6} h={2.6} tex={affiche(ls, fond, encre, 640, 362)} cle={`loi-${ls.join("|")}`} ep={0.1} />
	</group>
);
/** Grande jauge de la centrale, sur la façade de la mairie. */
const Centrale: React.FC<{v: number; t: number}> = ({v, t}) => (<>
	<Mairie />
	<Plaque pos={[0, 8.6, -25.4]} l={7} h={1.3} tex={affiche(["CENTRALE À AURA"], "#1c1f2a", "#ffd23a", 700, 130, false)} cle="centrale-titre" ep={0.1} emis={0.5} />
	<Jauge pos={V(0, 11.0, -25.2)} v={v} s={1.6} />
	{v >= 100 && <pointLight color="#ff9ad0" intensity={60 + 20 * Math.sin(t * 6)} distance={40} position={[0, 10, -22]} />}
</>);

// ---------------------------------------------------------------- repères
const BOUL = V(-20.6, 0, -12.4);       // devant la boulangerie (-25, -16, rot 50)
const CAFE = V(27.4, 0, 3.2);          // devant le café (33, 2, rot -85)
const P_NOA = V(0, 0, -17);
type Lieu = "place" | "salon";
type Plan = {t: number; lieu: Lieu; amb: Ambiance; cam: (d: number, k: number) => Cam; jeu: (t: number, d: number, k: number) => React.ReactNode; heure?: string; lampe?: boolean};

const FOULE = (t: number, vals: number[]) => [[-2.5, -18.4, 20], [2.6, -18.6, -20], [-3.2, -20.6, 25], [3.4, -21.0, -25]].map(([x, z, l], i) => (
	<React.Fragment key={`fo${i}`}>
		{A(t, [DAME, PAUL, KIDS[1], KIDS[5]][i], {nom: `fo${i}`, pos: V(x, 0, z), lacet: l, a: marche(t + i, 10)})}
		<Jauge pos={tete(V(x, 0, z), [1.05, 1.08, 1, 1][i]).add(V(0, 0.4, 0))} v={vals[i]} s={0.7} />
	</React.Fragment>));

const PLANS: Plan[] = [
	// 0 — la règle, visible dès l'image 0 : le panneau et les jauges
	{t: 0, lieu: "place", amb: "doree", cam: (d, k) => glisse(C(V(0, 4.6, -10.9), V(0, 5.0, -21), 52, 0.8), C(V(0, 4.6, -11.4), V(0, 5.1, -21), 50, 0.8), k), jeu: (t) => (<>
		<Mairie />
		<PanneauLoi pos={[0, 0, -21.6]} lignes={["AURA MAXIMUM", "100"]} />
		{FOULE(t, [12, 37, 64, 21])}
	</>)},
	// 1 — la jauge au-dessus de la tête, la brigade anti-aura
	{t: L(1), lieu: "place", amb: "doree", cam: (d, k) => glisse(C(V(-1.0, 4.4, -9.2), V(-0.8, 4.6, -18.4), 48, 1.2), C(V(-0.9, 4.4, -9.8), V(-0.8, 4.6, -18.4), 46, 1.2), k), jeu: (t, d) => (<>
		<Mairie />
		{A(t, AGENT, {nom: "ag1", pos: V(-2.6 + d * 0.6, 0, -18), lacet: 10, yeux: "determine", bouche: "ligne", a: marche(t, 14)})}
		{A(t, AGENT2, {nom: "ag2", pos: V(0.8 + d * 0.6, 0, -18.6), lacet: 10, yeux: "determine", bouche: "ligne", a: marche(t + 0.5, 14)})}
		<Plaque pos={[-0.9, 8.4, -18.3]} l={5.2} h={1.1} tex={affiche(["BRIGADE ANTI-AURA"], "#d8ff3a", "#1c1f2a", 700, 148, false)} cle="brigade" ep={0.08} emis={0.3} />
	</>)},
	// 2 — Monsieur Paul fait un clin d'œil à la boulangère : 98, bip
	{t: L(2), lieu: "place", amb: "doree", cam: (d, k) => glisse(C(V(-15.6, 4.4, -4.4), V(-21.0, 4.6, -13.0), 44, 1.2), C(V(-16.0, 4.4, -5.2), V(-21.0, 4.6, -13.0), 42, 1.2), k), jeu: (t) => (<>
		{A(t, PAUL, {nom: "paul", pos: BOUL.clone().add(V(1.0, 0, 0.2)), lacet: 0, yeux: t >= W("clin") ? "malin" : "content", bouche: "malin", a: {cou: [0, 0, -8]}})}
		{A(t, BOULANGERE, {nom: "boul", pos: BOUL.clone().add(V(-2.2, 0, 0.6)), lacet: 80, yeux: "amoureux", bouche: "sourire"})}
		<Jauge pos={tete(BOUL.clone().add(V(1.0, 0, 0.2)), 1.08).add(V(0, 0.5, 0))} v={lerp(31, 98, k01(t, W("clin"), W("bip") - 0.2))} />
	</>)},
	// 3 — un bob, pour un mois
	{t: L(3), lieu: "place", amb: "doree", cam: (d, k) => glisse(C(V(-16.6, 5.2, -6.8), V(-19.2, 5.4, -12.0), 40, 2.0), C(V(-16.8, 5.2, -7.4), V(-19.2, 5.4, -12.0), 38, 2.0), k), jeu: (t) => (<>
		{A(t, PAUL, {nom: "paul", pos: BOUL.clone().add(V(1.0, 0, 0.2)), lacet: 25, yeux: "triste", bouche: "triste"})}
		<Bob pos={tete(BOUL.clone().add(V(1.0, 0, 0.2)), 1.08).add(V(0, -0.35, 0))} />
		<Jauge pos={tete(BOUL.clone().add(V(1.0, 0, 0.2)), 1.08).add(V(0, 0.9, 0))} v={12} />
		{A(t, AGENT, {nom: "ag1", pos: BOUL.clone().add(V(3.8, 0, 1.6)), lacet: -100, yeux: "determine", bouche: "ligne", a: {brasD: [80, 10]}})}
	</>)},
	// 4 — la voisine réussit son créneau du premier coup : 101
	{t: L(4), lieu: "place", amb: "doree", cam: (d, k) => glisse(C(V(4.2, 4.6, -9.6), V(0.4, 3.2, -20), 48, 1.2), C(V(3.8, 4.6, -10.4), V(0.4, 3.2, -20), 46, 1.2), k), jeu: (t, d) => (<>
		<Mairie />
		<Voiture pos={[-6.2, 0, -21.4]} rot={90} couleur="#4fb3ff" />
		<Voiture pos={[6.2, 0, -21.4]} rot={90} couleur="#ffd23a" />
		<Voiture pos={[lerp(3.4, 0, k01(d, 0, 1.6)), 0, lerp(-18.6, -21.4, k01(d, 0, 1.6))]} rot={lerp(60, 90, k01(d, 0, 1.6))} couleur="#ff8fb1" />
		{A(t, VOISINE, {nom: "voisine", pos: V(1.2, 0, -17.6), lacet: 20, yeux: d > 1.8 ? "content" : "determine", bouche: d > 1.8 ? "grand_sourire" : "ligne", a: d > 1.8 ? {brasD: [160, 20]} : {}})}
		{d > 1.8 && <Jauge pos={tete(V(1.2, 0, -17.6), 1.05).add(V(0, 0.4, 0))} v={lerp(60, 101, k01(d, 1.8, 2.6))} />}
	</>)},
	// 5 — l'amende : danser seule au mariage de sa cousine
	{t: L(5), lieu: "place", amb: "doree", cam: (d, k) => glisse(C(V(1.6, 4.0, -8.2), V(0.4, 3.8, -16.4), 46, 1.2), C(V(1.4, 4.0, -9.0), V(0.4, 3.8, -16.4), 44, 1.2), k), jeu: (t) => (<>
		<Plaque pos={[0.4, 8.2, -20]} l={5.4} h={1.3} tex={affiche(["♥ MARIAGE ♥"], "#fff4dc", "#c0453a", 700, 168, false)} cle="mariage" ep={0.08} />
		{A(t, VOISINE, {nom: "voisine", pos: V(0.4, Math.abs(Math.sin(t * 5)) * 0.4, -16.4), lacet: 10, yeux: "gene", bouche: "dents", a: {brasD: [150 + Math.sin(t * 7) * 30, 30], brasG: [40 - Math.sin(t * 7) * 30, -20], buste: [Math.sin(t * 5) * 8, 0]}})}
		<Jauge pos={tete(V(0.4, 0, -16.4), 1.05).add(V(0, 0.7, 0))} v={4} />
		{A(t, MAMAN, {nom: "inv1", pos: V(-3.6, 0, -18.6), lacet: 40, yeux: "blase", bouche: "ligne"})}
		{A(t, PAPA, {nom: "inv2", pos: V(4.0, 0, -19.0), lacet: -40, yeux: "blase", bouche: "ligne"})}
	</>)},
	// 6 — tout le monde fait exprès d'être nul : la porte automatique…
	{t: L(6), lieu: "place", amb: "doree", cam: (d, k) => glisse(C(V(30.6, 4.4, 10.4), V(27.4, 3.8, 3.2), 46, 0.5), C(V(30.4, 4.4, 10.0), V(27.6, 3.8, 3.2), 44, 0.5), k), jeu: (t, d) => (<>
		<mesh geometry={rbox(0.15, 5.2, 3.2, 0.04)} position={[29.2, 2.6, 3.2]}><meshStandardMaterial color="#bfe6ff" transparent opacity={0.55} roughness={0.1} /></mesh>
		{A(t, PAUL, {nom: "paul", pos: V(lerp(25.4, 28.0, k01(d, 0.2, 1.6)), 0, 3.2), lacet: d < 1.6 ? 90 : 90, yeux: d > 1.6 ? "choque" : "content", bouche: d > 1.6 ? "dents" : "sourire", a: d < 1.6 ? marche(t, 18) : {buste: [-12, 0], cou: [-15, 0, 0]}})}
		<Bob pos={tete(V(lerp(25.4, 28.0, k01(d, 0.2, 1.6)), 0, 3.2), 1.08).add(V(0, -0.35, 0))} />
		<Jauge pos={tete(V(lerp(25.4, 28.0, k01(d, 0.2, 1.6)), 0, 3.2), 1.08).add(V(0, 0.9, 0))} v={d > 1.6 ? 2 : 12} s={0.8} />
	</>)},
	// 7 — … « vous aussi » au serveur qui dit bon appétit
	{t: W("vous", L(6)) - 0.9, lieu: "place", amb: "doree", cam: (d, k) => glisse(C(V(18.6, 4.6, 1.0), V(26.9, 3.8, 2.8), 46, 1.2), C(V(19.0, 4.6, 1.1), V(26.9, 3.8, 2.8), 44, 1.2), k), jeu: (t) => (<>
		{A(t, SERVEUR, {nom: "serveur", pos: V(27.6, 0, 1.4), lacet: -60, yeux: "content", bouche: "sourire", a: {brasD: [80, 0]}})}
		{A(t, DAME, {nom: "cliente", pos: V(25.8, 0, 4.6), lacet: -120, yeux: "rire", bouche: "grand_sourire"})}
		<Jauge pos={tete(V(25.8, 0, 4.6), 1.05).add(V(0, 0.4, 0))} v={3} s={0.8} />
	</>)},
	// 8 — moi, j'ai un problème
	{t: L(7), lieu: "place", amb: "doree", cam: (d, k) => glisse(C(V(0.8, 4.8, -10.9), V(0, 4.8, -17), 40, 2.0), C(V(0.7, 4.8, -11.4), V(0, 4.8, -17), 38, 2.0), k), jeu: (t) => (<>
		<Mairie />
		{A(t, NOA, {nom: "noa", pos: P_NOA, lacet: 0, yeux: "blase", bouche: "ligne", energie: energie("heros", t)})}
		<Jauge pos={tete(P_NOA).add(V(0, 0.3, 0))} v={99} />
	</>)},
	// 9 — je suis né avec trop d'aura
	{t: L(8), lieu: "place", amb: "doree", cam: (d, k) => glisse(C(V(1.2, 3.0, -9.0), V(0, 4.4, -17), 48, 1.5), C(V(1.0, 2.8, -9.6), V(0, 4.6, -17), 46, 1.5), k), jeu: (t, d) => (<>
		<Mairie />
		{A(t, NOA, {nom: "noa", pos: V(0, 0, lerp(-19, -17.4, k01(d, 0, 1.5))), lacet: 0, yeux: "determine", bouche: "sourire", a: marche(t, 12)})}
		<Vent pos={V(0, 0, lerp(-19, -17.4, k01(d, 0, 1.5)))} t={t} />
		<Jauge pos={tete(V(0, 0, lerp(-19, -17.4, k01(d, 0, 1.5)))).add(V(0, 0.3, 0))} v={99} />
	</>)},
	// 10 — un petit vent me suit, mes cheveux volent
	{t: L(9), lieu: "salon", amb: "jour", cam: (d, k) => glisse(C(SA(-0.4, 7.0).setY(4.6), SA(0.4, -5.6).setY(4.0), 46, 1.5), C(SA(-0.4, 6.0).setY(4.6), SA(0.4, -5.6).setY(4.0), 44, 1.5), k), jeu: (t, d) => (<>
		{A(t, NOA, {nom: "noa", pos: SA(lerp(4.6, 1.0, k01(d, 0, 1.6)), -5.6), lacet: -40, yeux: "content", bouche: "sourire", a: marche(t, 12)})}
		<Vent pos={SA(lerp(4.6, 1.0, k01(d, 0, 1.6)), -5.6)} t={t} />
		{A(t, MAMAN, {nom: "maman", pos: SA(-3.8, -5.0), lacet: 40, yeux: "blase", bouche: "ligne"})}
		{A(t, PAPA, {nom: "papa", pos: SA(-1.4, -7.2), lacet: 20, yeux: "blase", bouche: "ligne"})}
	</>)},
	// 11 — même quand je trébuche
	{t: L(10), lieu: "place", amb: "doree", cam: (d, k) => glisse(C(V(-0.4, 3.8, -10.9), V(-0.6, 3.8, -18.4), 48, 1.5), C(V(-0.4, 3.8, -11.4), V(-0.6, 3.8, -18.4), 46, 1.5), k), jeu: (t, d) => (<>
		<Mairie />
		{A(t, NOA, {nom: "noa", pos: V(-0.6, 0, -18.4), lacet: 20, yeux: "determine", bouche: "sourire", a: {buste: [-18 * k01(d, 0, 0.4), 0], brasD: [100, 40], brasG: [100, -40], jambeD: 30, jambeG: -20}})}
		<Eclats pos={tete(V(-0.6, 0, -18.4)).add(V(0, -2, 0))} t={t} k={k01(d, 0.2, 1.2)} />
		{A(t, BOULANGERE, {nom: "fan1", pos: V(-4.4, 0, -20.6), lacet: 50, yeux: "amoureux", bouche: "grand_o"})}
		{A(t, VOISINE, {nom: "fan2", pos: V(3.4, 0, -21.4), lacet: -40, yeux: "amoureux", bouche: "grand_o"})}
	</>)},
	// 12 — ma jauge ne descend jamais sous 99
	{t: L(11), lieu: "place", amb: "doree", cam: (d, k) => glisse(C(V(0.3, 5.6, -10.9), V(0, 5.6, -17), 40, 2.0), C(V(0.3, 5.6, -11.4), V(0, 5.6, -17), 38, 2.0), k), jeu: (t) => (<>
		<Mairie />
		{A(t, NOA, {nom: "noa", pos: P_NOA, lacet: 0, yeux: "blase", bouche: "ligne", regard: "haut"})}
		<Jauge pos={tete(P_NOA).add(V(0, 0.3, 0))} v={99} s={1.2} />
	</>)},
	// 13 — maman me tricote des pulls à mon prénom
	{t: L(12), lieu: "salon", amb: "jour", cam: (d, k) => glisse(C(SA(-1.0, 7.8).setY(4.6), SA(-1.4, -5.2).setY(3.9), 46, 1.5), C(SA(-1.0, 6.8).setY(4.6), SA(-1.4, -5.2).setY(3.9), 44, 1.5), k), jeu: (t) => (<>
		{A(t, NOA_PULL, {nom: "noa", pos: SA(-2.8, -4.8), lacet: 15, yeux: "blase", bouche: "ligne"})}
		<Jauge pos={tete(SA(-2.8, -4.8)).add(V(0, 0.3, 0))} v={99} s={0.8} />
		{A(t, MAMAN, {nom: "maman", pos: SA(0.8, -5.6), lacet: -40, yeux: "amoureux", bouche: "grand_sourire", a: {brasD: [80, -40], brasG: [80, 40]}})}
	</>)},
	// 14 — papa raconte ses blagues devant mes potes
	{t: W("papa", L(12)) - 0.15, lieu: "salon", amb: "jour", cam: (d, k) => glisse(C(SA(0.4, 8.6).setY(4.6), SA(0.2, -5.2).setY(3.9), 48, 1.5), C(SA(0.4, 7.6).setY(4.6), SA(0.2, -5.2).setY(3.9), 46, 1.5), k), jeu: (t) => (<>
		{A(t, PAPA, {nom: "papa", pos: SA(0.4, -6.4), lacet: 10, yeux: "rire", bouche: "rire", a: {brasD: [150, 20], brasG: [60, -20]}})}
		{A(t, KIDS[0], {nom: "pote1", pos: SA(-3.4, -4.4), lacet: 40, yeux: "gene", bouche: "dents"})}
		{A(t, KIDS[3], {nom: "pote2", pos: SA(3.8, -4.6), lacet: -40, yeux: "blase", bouche: "ligne"})}
		{A(t, NOA_PULL, {nom: "noa", pos: SA(4.6, -2.8), lacet: 200, yeux: "blase", bouche: "ligne"})}
		<Jauge pos={tete(SA(0.4, -6.4), 1.1).add(V(0, 0.4, 0))} v={1} s={0.8} />
	</>)},
	// 15 — seule ma petite sœur Zoé n'a pas peur
	{t: L(13), lieu: "salon", amb: "jour", cam: (d, k) => glisse(C(SA(1.6, 6.4).setY(4.0), SA(1.2, -5.2).setY(3.6), 46, 1.5), C(SA(1.6, 5.4).setY(4.0), SA(1.2, -5.2).setY(3.6), 44, 1.5), k), jeu: (t) => (<>
		{A(t, NOA, {nom: "noa", pos: SA(-0.6, -5.4), lacet: 30, yeux: "content", bouche: "sourire", regard: "bas"})}
		{A(t, ZOE, {nom: "zoe", pos: SA(2.6, -5.0), lacet: -30, yeux: "content", bouche: "grand_sourire", regard: "haut"})}
	</>)},
	// 16 — « T'es le plus stylé du monde. »
	{t: L(14) - 0.1, lieu: "salon", amb: "jour", cam: (d, k) => glisse(C(SA(2.2, 0.6).setY(3.7), SA(2.6, -5.0).setY(3.7), 38, 2.0), C(SA(2.2, 0.1).setY(3.7), SA(2.6, -5.0).setY(3.7), 36, 2.0), k), jeu: (t) =>
		A(t, ZOE, {nom: "zoe", pos: SA(2.6, -5.0), lacet: -5, yeux: "content", bouche: "grand_sourire", energie: energie("zoe", t), a: {brasD: [150, 20]}})},
	// 17 — ne le dis jamais trop fort
	{t: L(15), lieu: "salon", amb: "jour", cam: (d, k) => glisse(C(SA(-0.4, 0.4).setY(4.9), SA(-0.6, -5.4).setY(4.9), 38, 2.0), C(SA(-0.4, -0.1).setY(4.9), SA(-0.6, -5.4).setY(4.9), 36, 2.0), k), jeu: (t) => (<>
		{A(t, NOA, {nom: "noa", pos: SA(-0.6, -5.4), lacet: 10, yeux: "surpris", bouche: "ligne", regard: "droite", a: {brasD: [140, 30]}})}
		<Jauge pos={tete(SA(-0.6, -5.4)).add(V(0, 0.3, 0))} v={lerp(99, 104, k01(t, L(15), L(15) + 1.2))} s={0.8} />
	</>)},
	// 18 — un soir, toute la ville s'est éteinte
	{t: L(16), lieu: "place", amb: "nuit", cam: (d, k) => glisse(C(V(0, 9.8, 8.0), V(0, 4.0, -22), 50, 0.5), C(V(0, 9.6, 6.6), V(0, 4.0, -22), 48, 0.5), k), jeu: (t) => <Centrale v={0} t={t} />},
	// 19 — plus de lumière, plus de chauffage
	{t: L(17), lieu: "salon", amb: "nuit", heure: "--:--", lampe: false, cam: (d, k) => glisse(C(SA(-1.0, 7.6).setY(4.4), SA(-1.4, -5.6).setY(3.8), 46, 1.5), C(SA(-1.0, 6.6).setY(4.4), SA(-1.4, -5.6).setY(3.8), 44, 1.5), k), jeu: (t) => (<>
		{A(t, MAMAN, {nom: "maman", pos: SA(-4.0, -5.6), lacet: 30, yeux: "peur", bouche: "dents", ampl: 1.6})}
		{A(t, PAPA, {nom: "papa", pos: SA(-1.6, -6.6), lacet: 10, yeux: "peur", bouche: "dents", ampl: 1.6, a: {brasD: [70, 10]}})}
		<Telephone pos={SA(-1.0, -5.2).setY(3.6)} lignes={["", "☀", ""]} fond="#fff6c8" encre="#ffb02e" rot={[0, 10, 0]} s={0.5} />
		<pointLight color="#fff2c8" intensity={14} distance={10} decay={1.4} position={SA(-1.0, -4.6).setY(3.8).toArray()} />
		{A(t, NOA, {nom: "noa", pos: SA(1.8, -5.0), lacet: -20, yeux: "surpris", bouche: "o"})}
	</>)},
	// 20 — la centrale marche à l'aura, et la ville est à zéro
	{t: L(18), lieu: "place", amb: "nuit", cam: (d, k) => glisse(C(V(1.6, 4.0, -11.0), V(0, 8.6, -25), 46, 1.0), C(V(1.4, 4.0, -11.8), V(0, 8.8, -25), 44, 1.0), k), jeu: (t) => <Centrale v={0} t={t} />},
	// 21 — Zoé a peur du noir
	{t: L(19), lieu: "salon", amb: "nuit", heure: "--:--", lampe: false, cam: (d, k) => glisse(C(SA(2.4, 0.4).setY(3.7), SA(2.6, -5.0).setY(3.6), 40, 2.0), C(SA(2.4, -0.2).setY(3.7), SA(2.6, -5.0).setY(3.6), 38, 2.0), k), jeu: (t) => (<>
		<pointLight color="#9fb8ff" intensity={6} distance={8} position={SA(2.6, -2.0).setY(4).toArray()} />
		{A(t, ZOE, {nom: "zoe", pos: SA(2.6, -5.0), lacet: -5, yeux: "pleure", bouche: "triste", ampl: 1.6})}
	</>)},
	// 22 — alors j'ai fait la chose la plus interdite du monde
	{t: L(20), lieu: "place", amb: "nuit", cam: (d, k) => glisse(C(V(0.6, 2.4, -9.6), V(0, 4.6, -17), 46, 1.5), C(V(0.5, 2.4, -10.4), V(0, 4.8, -17), 44, 1.5), k), jeu: (t) => (<>
		<Centrale v={0} t={t} />
		{A(t, NOA, {nom: "noa", pos: P_NOA, lacet: 0, yeux: "determine", bouche: "ligne"})}
		<Vent pos={P_NOA} t={t} force={0.8} />
		{A(t, ZOE, {nom: "zoe", pos: V(2.6, 0, -18.4), lacet: -30, yeux: "peur", bouche: "triste"})}
	</>)},
	// 23 — je lui ai fait un clin d'œil
	{t: L(21), lieu: "place", amb: "nuit", cam: (d, k) => glisse(C(V(0.2, 4.9, -11.2), V(0, 4.9, -17), 38, 2.0), C(V(0.2, 4.9, -11.7), V(0, 4.9, -17), 36, 2.0), k), jeu: (t, d) => (<>
		<Centrale v={0} t={t} />
		{A(t, NOA, {nom: "noa", pos: P_NOA, lacet: 0, yeux: d > W("clin", L(21)) - L(21) ? "malin" : "determine", bouche: "malin", a: {cou: [0, 0, -10]}})}
		<Eclats pos={tete(P_NOA).add(V(1.4, 0.2, 0.6))} t={t} k={k01(t, W("clin", L(21)), W("clin", L(21)) + 0.8)} />
	</>)},
	// 24 — 100, 1 000, 1 000 000
	{t: L(22), lieu: "place", amb: "nuit", cam: (d, k) => glisse(C(V(0.8, 3.4, -8.4), V(0, 6.2, -18), 50, 1.0), C(V(0.8, 3.2, -9.4), V(0, 7.2, -20), 50, 1.0), k), jeu: (t, d) => {
		const v = d < 0.6 ? 100 : d < 1.2 ? 1000 : 1000000;
		return (<>
			<Centrale v={v} t={t} />
			{A(t, NOA, {nom: "noa", pos: P_NOA, lacet: 0, yeux: "malin", bouche: "sourire", a: {brasD: [20, 30], brasG: [20, -30]}})}
			<Vent pos={P_NOA} t={t} force={1.4} />
			<Eclats pos={tete(P_NOA).add(V(0, -1.4, 0))} t={t} k={0.4 + 0.6 * k01(d, 0, 2)} />
			<Jauge pos={tete(P_NOA).add(V(0, 0.4, 0))} v={v} s={1.1} />
			<pointLight color="#ff9ad0" intensity={30 + 60 * k01(d, 0, 2)} distance={20} position={tete(P_NOA).add(V(0, 0, 2)).toArray()} />
		</>);
	}},
	// 25 — toutes les lumières se sont rallumées
	{t: L(23), lieu: "place", amb: "soir", cam: (d, k) => glisse(C(V(0, 9.8, 8.0), V(0, 4.0, -22), 50, 0.5), C(V(0, 9.6, 6.6), V(0, 4.0, -22), 48, 0.5), k), jeu: (t) => (<>
		<Centrale v={1000000} t={t} />
		{[[-11, -8], [11, -8], [-11, 8], [11, 8]].map(([x, z], i) => <pointLight key={i} color="#ffd58a" intensity={40} distance={22} position={[x, 7, z]} />)}
	</>)},
	// 26 — le lendemain, la loi a changé
	{t: L(24), lieu: "place", amb: "doree", cam: (d, k) => glisse(C(V(2.0, 4.4, -10.0), V(0, 5.4, -21.5), 46, 1.0), C(V(1.8, 4.4, -10.8), V(0, 5.6, -21.5), 44, 1.0), k), jeu: (t) => (<>
		<Mairie />
		<PanneauLoi pos={[0, 0, -21.5]} lignes={["NOUVELLE LOI", "AURA MINIMUM : 100"]} fond="#fff4dc" encre="#2f5aa8" />
	</>)},
	// 27 — maintenant, c'est interdit d'avoir moins de cent
	{t: L(25), lieu: "place", amb: "doree", cam: (d, k) => glisse(C(V(-15.6, 4.4, -4.4), V(-21.0, 4.6, -13.0), 46, 1.2), C(V(-16.0, 4.4, -5.2), V(-21.0, 4.6, -13.0), 44, 1.2), k), jeu: (t) => (<>
		{A(t, PAUL, {nom: "paul", pos: BOUL.clone().add(V(1.0, 0, 0.2)), lacet: 0, yeux: "malin", bouche: "malin", a: {brasD: [160, 30], cou: [0, 0, -10]}})}
		<Jauge pos={tete(BOUL.clone().add(V(1.0, 0, 0.2)), 1.08).add(V(0, 0.5, 0))} v={112} />
		{A(t, BOULANGERE, {nom: "boul", pos: BOUL.clone().add(V(-2.2, 0, 0.6)), lacet: 80, yeux: "amoureux", bouche: "grand_sourire"})}
		<Jauge pos={tete(BOUL.clone().add(V(-2.2, 0, 0.6)), 1.04).add(V(0, 0.5, 0))} v={130} />
	</>)},
	// 28 — papa a été arrêté le premier
	{t: L(26) - 0.1, lieu: "place", amb: "doree", cam: (d, k) => glisse(C(V(1.4, 4.4, -9.4), V(0, 4.2, -17.4), 46, 1.2), C(V(1.2, 4.4, -10.2), V(0, 4.2, -17.4), 44, 1.2), k), jeu: (t, d) => (<>
		<Mairie />
		{A(t, PAPA, {nom: "papa", pos: V(0, 0, -17.4 - d * 0.6), lacet: 0, yeux: "rire", bouche: "rire", a: {brasD: [-20, 10], brasG: [-20, -10]}})}
		<Jauge pos={tete(V(0, 0, -17.4 - d * 0.6), 1.1).add(V(0, 0.4, 0))} v={3} s={0.9} />
		{A(t, AGENT, {nom: "ag1", pos: V(-2.4, 0, -17.8 - d * 0.6), lacet: 20, yeux: "determine", bouche: "ligne", a: {brasG: [60, -30]}})}
		{A(t, AGENT2, {nom: "ag2", pos: V(2.4, 0, -17.8 - d * 0.6), lacet: -20, yeux: "determine", bouche: "ligne", a: {brasD: [60, 30]}})}
		{A(t, NOA, {nom: "noa", pos: V(-5.2, 0, -15.6), lacet: 30, yeux: "blase", bouche: "ligne", a: {brasD: [170, 0]}})}
	</>)},
];

const planA = (t: number) => {
	let i = 0;
	for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j;
	const fin = i + 1 < PLANS.length ? PLANS[i + 1].t : FIN;
	return {i, k: k01(t, PLANS[i].t, fin), d: t - PLANS[i].t};
};
const Scene: React.FC<{t: number}> = ({t}) => {
	const pret = usePret();
	razActeurs();
	const tt = Math.min(t, FIN - 0.01);
	const {i, k, d} = planA(tt);
	const p = PLANS[i];
	const cam = p.cam(d, k);
	return (<>
		<Lumiere ambiance={p.amb} cible={p.lieu === "salon" ? SALON : [0, 0, -4]} />
		{p.amb === "nuit" && <pointLight color="#ffffff" intensity={1.0} distance={0} decay={0} position={cam.pos.toArray()} />}
		<Camera c={cam} />
		{p.lieu === "place" ? <Place /> : <><Salon nuit={p.amb === "nuit"} heure={p.heure ?? "16:30"} lampe={p.lampe ?? p.amb === "nuit"} /><HabillageSalon x0={SALON[0]} /></>}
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

const JAUNES = new Set((props.jaunes as string[]).map((m) => m.toLowerCase()));
const norme = (s: string) => s.toLowerCase().replace(/[^a-zà-ÿ0-9]/g, "");
const SousTitres: React.FC<{f: number}> = ({f}) => {
	const {fps} = useVideoConfig();
	const t = f / fps;
	let m: Mot | null = null;
	for (const x of MOTS) if (t >= x.debut - 0.03) m = x; else break;
	if (!m || t > m.fin + 0.6) return null;
	const s = interpolate(spring({frame: Math.round((t - m.debut) * fps), fps, config: {damping: 12, stiffness: 260, mass: 0.5}}), [0, 1], [0.75, 1]);
	const n = norme(m.mot);
	const c = /^[0-9]/.test(n) ? "#ff6fae" : [...JAUNES].some((j) => n.startsWith(norme(j))) ? "#ffd93b" : "#ffffff";
	return (
		<AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: 1180}}>
			<div style={{transform: `scale(${s})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 98, lineHeight: 1, color: c,
				WebkitTextStroke: "14px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", textAlign: "center", maxWidth: 1000}}>{m.mot}</div>
		</AbsoluteFill>
	);
};

export const Aura: React.FC = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	return (
		<AbsoluteFill style={{backgroundColor: "#8fd0fb"}}>
			<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>
				<Scene t={f / fps} />
			</ThreeCanvas>
			<SousTitres f={f} />
			<Audio src={staticFile(`ep/${SLUG}/voice.mp3`)} />
			<Audio src={staticFile(`ep/${SLUG}/musique.mp3`)} />
			{[W("bip"), MOTS.find((x) => x.mot.startsWith("101"))?.debut ?? 0].filter((x) => x > 0).map((p, j) => <Sequence key={`b${j}`} from={Math.round(p * fps)} durationInFrames={20}><Audio src={staticFile("sfx/ding.wav")} volume={0.35} /></Sequence>)}
			<Sequence from={Math.round(L(16) * fps)} durationInFrames={40}><Audio src={staticFile("sfx/k_panne.wav")} volume={0.5} /></Sequence>
			<Sequence from={Math.round(W("clin", L(21)) * fps)} durationInFrames={30}><Audio src={staticFile("sfx/whoosh.wav")} volume={0.45} /></Sequence>
			{[0, 0.6, 1.2].map((o, j) => <Sequence key={`p${j}`} from={Math.round((L(22) + o) * fps)} durationInFrames={20}><Audio src={staticFile("sfx/pop.wav")} volume={0.4} /></Sequence>)}
		</AbsoluteFill>
	);
};

export const N_RELECTURE_AURA = PLANS.length * 3;
export const RelectureAura: React.FC = () => {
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
