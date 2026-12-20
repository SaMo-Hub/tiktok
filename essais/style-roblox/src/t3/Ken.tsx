// « Dans cette ville, chaque fois que tu ken, tu gagnes 100 € » — Dans cette ville, histoire adulte (01/12/2026).
// Personnages adultes uniquement, aucun enfant, aucune mention d'âge minimum, rien de montré : sous-entendus seulement.
// Narrateur Kevin (24 ans, livreur), son coloc Mehdi. Voix : episodes/a20-ken. Structure de Mensonge.tsx (qualité soignée).
import React from "react";
import {AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {Bloom, DepthOfField, EffectComposer, N8AO, SMAA, Vignette} from "@react-three/postprocessing";
import * as THREE from "three";
import {Tenue, mat, usePret} from "./Perso";
import {Place, rbox} from "./Ville";
import {Chaise, Plaque, Table, affiche} from "./Lieux";
import {A, C, Cam, Camera, DAME, MENTEUR, PAPI, PRINCIPAL, PROF, glisse, marche, razActeurs} from "./CouleurP1";
import {MAMAN, PAPA, SA, SALON, Salon} from "./OmbreP1";
import {Ambiance, HabillageSalon, Lumiere} from "./Habillage";
import props from "../../episodes/a20-ken/props.json";
import lignes from "../../episodes/a20-ken/lignes.json";
import bouches from "../../episodes/a20-ken/bouche.json";

const SLUG = "a20-ken";
export const DUREE_KEN = 66.8;
const FIN = 66.3;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const k01 = (t: number, a: number, b: number) => THREE.MathUtils.clamp((t - a) / (b - a), 0, 1);
const rad = THREE.MathUtils.degToRad;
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

// ---------------------------------------------------------------- distribution (adultes)
const KEVIN: Tenue = {peau: "#eab892", haut: {type: "veste", couleur: "#ff6a3d", couleur2: "#ffffff"}, bas: {type: "pantalon", couleur: "#2b2f3a"}, chaussures: "#1a1a1a", cheveux: "#2a1d18", coiffure: "court", taille: 1.08};
const KEVIN_COSTUME: Tenue = {...KEVIN, haut: {type: "veste", couleur: "#1c1f2a", couleur2: "#ffffff"}, bas: {type: "pantalon", couleur: "#1c1f2a"}};
const KEVIN_MAISON: Tenue = {...KEVIN, haut: {type: "sweat", couleur: "#5b6fd6"}, bas: {type: "jean", couleur: "#3d5f9f"}};
const MEHDI: Tenue = {peau: "#a8714f", haut: {type: "sweat", couleur: "#2f3a5a"}, bas: {type: "jean", couleur: "#2b2f3a"}, chaussures: "#ffffff", cheveux: "#141414", coiffure: "bouclee", taille: 1.08};
const INES: Tenue = {peau: "#c68c69", haut: {type: "chemise", couleur: "#ffd23a", couleur2: "#ffffff"}, bas: {type: "jean", couleur: "#2f4f8f"}, chaussures: "#ff8fb1", cheveux: "#2a1d18", coiffure: "queue", taille: 1.03, joues: true};
const FILLE_CAFE: Tenue = {peau: "#f2cdac", haut: {type: "tee", couleur: "#ff5d8f"}, bas: {type: "jupe", couleur: "#2b2f3a"}, chaussures: "#1a1a1a", cheveux: "#d9a441", coiffure: "carre", taille: 1.04, joues: true};
const MAIRE: Tenue = {...PRINCIPAL, haut: {type: "veste", couleur: "#2f3a5a", couleur2: "#ffffff"}};
const MADAME_MAIRE: Tenue = {...DAME, haut: {type: "tee", couleur: "#c0453a"}, taille: 1.04};
const VOISIN: Tenue = {...PAPA};
const VOISINE: Tenue = {...MAMAN, haut: {type: "tee", couleur: "#ff9a3c"}};

// ---------------------------------------------------------------- objets
/** Étiquette « +100 € » verte qui jaillit (k = 0 → 1). */
const Plus: React.FC<{pos: THREE.Vector3; k: number; s?: number; texte?: string}> = ({pos, k, s = 1, texte = "+100 €"}) => {
	if (k <= 0) return null;
	const e = Math.min(1, k * 4), m = 0.6 + 0.4 * (1 - Math.pow(1 - e, 3)) + Math.sin(e * Math.PI) * 0.25;
	return <group position={pos.clone().add(V(0, k * 0.7, 0)).toArray()} scale={m * s}>
		<Plaque pos={[0, 0, 0]} l={2.4} h={1.0} tex={affiche([texte], "#22b35a", "#ffffff", 420, 176, false)} cle={`plus-${texte}`} ep={0.06} emis={0.5} />
	</group>;
};
export const Telephone: React.FC<{pos: THREE.Vector3; lignes: string[]; fond?: string; encre?: string; rot?: [number, number, number]; s?: number}> = ({pos, lignes: ls, fond = "#ffffff", encre = "#1c1b22", rot = [0, 0, 0], s = 1}) => (
	<group position={pos.toArray()} rotation={rot.map(rad) as [number, number, number]} scale={s}>
		<mesh geometry={rbox(1.2, 2.2, 0.14, 0.12)} material={mat("#16151c", 0.3)} />
		<Plaque pos={[0, 0, 0.08]} l={1.04} h={1.95} tex={affiche(ls, fond, encre, 300, 562, false)} cle={`tel-${ls.join("|")}-${fond}`} ep={0.01} emis={0.6} />
	</group>
);
const Piscine: React.FC<{pos: [number, number, number]; rot?: number; l?: number; p?: number; rond?: boolean}> = ({pos, rot = 0, l = 5.4, p = 3.4, rond}) => (
	<group position={pos} rotation={[0, rad(rot), 0]}>
		{rond ? (<>
			<mesh material={mat("#f4f1ea", 0.6)} position={[0, 0.5, 0]} castShadow receiveShadow><cylinderGeometry args={[l / 2, l / 2, 1, 32]} /></mesh>
			<mesh position={[0, 1.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[l / 2 - 0.3, 32]} /><meshStandardMaterial color="#3fc8f2" roughness={0.1} emissive="#1a7fb0" emissiveIntensity={0.25} /></mesh>
			{Array.from({length: 8}, (_, i) => <mesh key={i} material={mat("#ffffff", 0.3)} position={[Math.cos(i) * 0.9, 1.08, Math.sin(i * 1.7) * 0.9]}><sphereGeometry args={[0.12, 8, 6]} /></mesh>)}
		</>) : (<>
			<mesh geometry={rbox(l + 0.6, 0.5, p + 0.6, 0.08)} material={mat("#f4f1ea", 0.6)} position={[0, 0.25, 0]} receiveShadow castShadow />
			<mesh geometry={rbox(l, 0.1, p, 0.02)} position={[0, 0.48, 0]}><meshStandardMaterial color="#3fc8f2" roughness={0.1} emissive="#1a7fb0" emissiveIntensity={0.25} /></mesh>
			<mesh material={mat("#ff5d8f", 0.5)} position={[l / 4, 0.62, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.45, 0.18, 10, 24]} /></mesh>
		</>)}
	</group>
);
export const Voiture: React.FC<{pos: [number, number, number]; rot?: number; couleur?: string}> = ({pos, rot = 0, couleur = "#e0201e"}) => (
	<group position={pos} rotation={[0, rad(rot), 0]}>
		<mesh geometry={rbox(2.6, 0.9, 5.6, 0.35)} material={mat(couleur, 0.25)} position={[0, 0.95, 0]} castShadow receiveShadow />
		<mesh geometry={rbox(2.2, 0.7, 2.4, 0.3)} material={mat("#1c2433", 0.15)} position={[0, 1.65, -0.3]} castShadow />
		{[[-1.3, -1.8], [1.3, -1.8], [-1.3, 1.8], [1.3, 1.8]].map(([x, z], i) => <mesh key={i} material={mat("#1a1a1a", 0.6)} position={[x, 0.5, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.5, 0.5, 0.4, 20]} /></mesh>)}
		{[-0.8, 0.8].map((x) => <mesh key={x} material={mat("#fff6c8", 0.3, 1.2)} position={[x, 1.0, 2.81]}><boxGeometry args={[0.5, 0.2, 0.04]} /></mesh>)}
	</group>
);
export const Scooter: React.FC<{pos: [number, number, number]; rot?: number}> = ({pos, rot = 0}) => (
	<group position={pos} rotation={[0, rad(rot), 0]}>
		{[-1.1, 1.1].map((z) => <mesh key={z} material={mat("#1a1a1a", 0.6)} position={[0, 0.55, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.55, 0.55, 0.35, 20]} /></mesh>)}
		<mesh geometry={rbox(0.9, 0.6, 2.2, 0.25)} material={mat("#4fb3ff", 0.3)} position={[0, 1.1, -0.2]} castShadow />
		<mesh geometry={rbox(0.8, 0.25, 1.1, 0.1)} material={mat("#1a1a1a", 0.6)} position={[0, 1.55, -0.4]} />
		<mesh geometry={rbox(0.25, 1.6, 0.25, 0.08)} material={mat("#4fb3ff", 0.3)} position={[0, 1.6, 1.05]} rotation={[0.25, 0, 0]} castShadow />
		<mesh geometry={rbox(1.5, 0.14, 0.14, 0.05)} material={mat("#2a2a2a", 0.4)} position={[0, 2.4, 1.25]} />
	</group>
);
const Ecran: React.FC<{pos: [number, number, number]; texte?: string[]; rot?: number}> = ({pos, texte = ["MATCH EN DIRECT"], rot = 0}) => (
	<group position={pos} rotation={[0, rad(rot), 0]}>
		<mesh geometry={rbox(6.4, 3.8, 0.3, 0.08)} material={mat("#16151c", 0.3)} />
		<Plaque pos={[0, 0, 0.17]} l={6.0} h={3.4} tex={affiche(texte, "#1f6f3a", "#ffffff", 800, 453, false)} cle={`ecran-${texte.join("|")}`} ep={0.01} emis={0.8} />
	</group>
);
const SacLivraison: React.FC<{pos: THREE.Vector3; lacet: number}> = ({pos, lacet}) => (
	<group position={pos.toArray()} rotation={[0, rad(lacet), 0]}>
		<mesh geometry={rbox(2.0, 2.0, 1.4, 0.12)} material={mat("#22b3a0", 0.6)} position={[0, 3.3 * 1.08, -1.25]} castShadow />
		<Plaque pos={[0, 3.3 * 1.08, -1.97]} rot={[0, 180, 0]} l={1.6} h={0.6} tex={affiche(["LIVRAISON"], "#22b3a0", "#ffffff", 400, 150, false)} cle="sac" ep={0.01} />
	</group>
);
const Montre: React.FC<{pos: THREE.Vector3}> = ({pos}) => (
	<group position={pos.toArray()}>
		<mesh material={mat("#f0c040", 0.2, 0.6)}><torusGeometry args={[0.42, 0.12, 10, 28]} /></mesh>
		<mesh material={mat("#fff6d8", 0.2, 0.3)} position={[0, 0, 0.05]}><circleGeometry args={[0.34, 24]} /></mesh>
		{[0, 1, 2, 3].map((i) => <mesh key={i} material={mat("#fff2a0", 0.1, 2)} position={[Math.cos(i * 1.6) * 0.8, Math.sin(i * 1.6) * 0.8, 0.1]}><octahedronGeometry args={[0.1, 0]} /></mesh>)}
	</group>
);
/** Masque l'enseigne « COLLÈGE » du grand bâtiment de la place : ici, c'est la mairie. */
export const Mairie: React.FC = () => <Plaque pos={[0, 4.6, -25.5]} l={9.6} h={1.9} tex={affiche(["MAIRIE"], "#fff4dc", "#2f5aa8", 700, 140, false)} cle="mairie-ens" ep={0.15} />;
const Volets: React.FC = () => <group position={[-27.6, 0, 2.6]} rotation={[0, rad(85), 0]}>
	<Plaque pos={[-3.6, 6.2, 0.2]} l={2.6} h={2.6} tex={affiche(["", ""], "#4a6fb8", "#4a6fb8", 200, 200, false)} cle="volet1" ep={0.1} />
	<Plaque pos={[3.6, 6.2, 0.2]} l={2.6} h={2.6} tex={affiche(["", ""], "#4a6fb8", "#4a6fb8", 200, 200, false)} cle="volet1" ep={0.1} />
	<Plaque pos={[2.4, 1.0, 1.4]} l={1.3} h={1.6} tex={affiche(["COURRIER"], "#ffd23a", "#2a2a2a", 260, 320, false)} cle="boite" ep={0.9} />
</group>;

// ---------------------------------------------------------------- repères
const VERTE = V(21.2, 0, -12.8);  // devant la maison verte (25, -16, rot -50)
const CAFE_T = V(27.6, 0, 3.4);   // terrasse du café (33, 2, rot -85)
const P_MAIRE = V(-1.5, 0, -19.5);
const ASSIS = {jambeD: -90, jambeG: -90} as const;

type Lieu = "place" | "salon";
type Plan = {t: number; lieu: Lieu; amb: Ambiance; cam: (d: number, k: number) => Cam; jeu: (t: number, d: number, k: number) => React.ReactNode; heure?: string};
const PLANS: Plan[] = [
	// 0 — la règle : les couples rentrent chez eux, les +100 € jaillissent au-dessus des toits
	{t: 0, lieu: "place", amb: "doree", cam: (d, k) => glisse(C(V(14.6, 5.2, 0.6), V(22.6, 6.2, -14.6), 50, 1.2), C(V(14.8, 5.2, -0.4), V(22.6, 6.4, -14.6), 48, 1.2), k), jeu: (t, d) => (<>
		{A(t, VOISIN, {nom: "v1", pos: VERTE.clone().add(V(-0.8 + d * 0.5, 0, 1.2 - d * 0.4)), lacet: 140, yeux: "content", bouche: "sourire", a: marche(t, 16)})}
		{A(t, VOISINE, {nom: "v2", pos: VERTE.clone().add(V(1.6 + d * 0.5, 0, 0.4 - d * 0.4)), lacet: 140, yeux: "amoureux", bouche: "sourire", a: marche(t + 1, 16)})}
		<Plus pos={V(24, 11.5, -14.5)} k={k01(d, 1.4, 2.6)} s={1.4} />
	</>)},
	// 1 — cent euros, direct sur ton compte. Ding.
	{t: L(1), lieu: "place", amb: "doree", cam: (d, k) => glisse(C(V(18.4, 4.8, -7.0), V(21.2, 4.6, -12.8), 40, 2.5), C(V(18.6, 4.8, -7.6), V(21.2, 4.6, -12.8), 38, 2.5), k), jeu: (t) => (<>
		{A(t, VOISIN, {nom: "v1", pos: VERTE, lacet: -25, yeux: t >= W("ding") ? "rire" : "content", bouche: t >= W("ding") ? "grand_sourire" : "sourire", a: {brasD: [80, 15]}})}
		<Telephone pos={VERTE.clone().add(V(-0.9, 4.2, 1.2))} lignes={t >= W("ding") ? ["BANQUE", "+100 €"] : ["BANQUE", "…"]} fond={t >= W("ding") ? "#22b35a" : "#ffffff"} encre={t >= W("ding") ? "#ffffff" : "#1c1b22"} rot={[0, -25, 0]} s={0.7} />
	</>)},
	// 2 — la piscine, le jacuzzi
	{t: L(2), lieu: "place", amb: "doree", cam: (d, k) => glisse(C(V(12.6, 6.4, 0.6), V(20.2, 2.6, -15.4), 50, 1.2), C(V(12.9, 6.4, -0.2), V(20.2, 2.6, -15.4), 48, 1.2), k), jeu: (t, d) => (<>
		<Piscine pos={[20.6, 0, -16.6]} rot={-50} />
		{t >= W("jacuzzi") - 0.1 && <Piscine pos={[16.6, 0, -18.6]} rot={-50} l={3.4} rond />}
		{A(t, VOISIN, {nom: "v1", pos: V(18.8, 0, -13.4), lacet: -130, yeux: "content", bouche: "grand_sourire", a: {brasD: [150, 20]}})}
		{A(t, VOISINE, {nom: "v2", pos: V(22.4, 0, -12.8), lacet: -150, yeux: "content", bouche: "sourire"})}
		<Plus pos={V(23.5, 9.4, -16)} k={k01(d, 0.2, 1.2)} />
		<Plus pos={V(19.5, 10.4, -18.5)} k={k01(d, 1.6, 2.6)} />
	</>)},
	// 3 — celui d'en face : volets fermés depuis mars, les +100 € s'empilent
	{t: L(3), lieu: "place", amb: "doree", cam: (d, k) => glisse(C(V(-17.6, 4.2, 7.2), V(-29, 6.4, 2.2), 48, 1.2), C(V(-18.2, 4.4, 6.6), V(-29, 6.8, 2.2), 46, 1.2), k), jeu: (_t, d) => (<>
		<Volets />
		{[0, 1, 2, 3, 4].map((i) => <Plus key={i} pos={V(-27.6, 9.4 + i * 1.25, 2.6 + (i % 2 ? 0.6 : -0.6))} k={k01(d, 0.2 + i * 0.35, 1.2 + i * 0.35)} s={0.9} />)}
	</>)},
	// 4 — le maire roule en Ferrari, « grâce à son mariage »
	{t: L(4), lieu: "place", amb: "doree", cam: (d, k) => glisse(C(V(3.6, 4.0, -9.8), V(-1.0, 3.4, -20), 48, 1.2), C(V(3.3, 4.0, -10.4), V(-1.0, 3.4, -20), 46, 1.2), k), jeu: (t) => (<>
		<Mairie />
		<Voiture pos={[1.6, 0, -20.4]} rot={90} />
		{A(t, MAIRE, {nom: "maire", pos: P_MAIRE, lacet: 20, yeux: "content", bouche: "grand_sourire", a: {brasD: [60, -30], brasG: [150, -20]}})}
		{A(t, MADAME_MAIRE, {nom: "mme", pos: V(-4.4, 0, -20.6), lacet: 30, yeux: "blase", bouche: "ligne", regard: "droite"})}
	</>)},
	// 5 — personne ne le croit
	{t: L(5), lieu: "place", amb: "doree", cam: (d, k) => glisse(C(V(-3.2, 4.8, -14.6), V(-4.4, 4.8, -20.6), 38, 2.5), C(V(-3.3, 4.8, -15.2), V(-4.4, 4.8, -20.6), 36, 2.5), k), jeu: (t) => (<>
		<Mairie />
		{A(t, MADAME_MAIRE, {nom: "mme", pos: V(-4.4, 0, -20.6), lacet: 10, yeux: "blase", bouche: "ligne"})}
	</>)},
	// 6 — moi, c'est Kevin, livreur
	{t: L(6), lieu: "place", amb: "doree", cam: (d, k) => glisse(C(V(-3.0, 4.6, -10.0), V(-5.6, 4.3, -17.2), 42, 2), C(V(-3.2, 4.6, -10.8), V(-5.6, 4.3, -17.2), 40, 2), k), jeu: (t) => (<>
		<Mairie />
		{A(t, KEVIN, {nom: "kevin", pos: V(-5.6, 0, -17.2), lacet: 20, yeux: "content", bouche: "sourire", energie: energie("kevin", t)})}
		<SacLivraison pos={V(-5.6, 0, -17.2)} lacet={20} />
	</>)},
	// 7 — zéro euro, depuis deux ans
	{t: L(7), lieu: "place", amb: "doree", cam: (d, k) => glisse(C(V(-3.6, 4.8, -11.2), V(-5.2, 4.2, -16.2), 40, 1.0), C(V(-3.8, 4.8, -11.8), V(-5.2, 4.2, -16.2), 38, 1.0), k), jeu: (t) => (<>
		<Mairie />
		{A(t, KEVIN, {nom: "kevin", pos: V(-5.6, 0, -17.2), lacet: 20, yeux: "triste", bouche: "triste", regard: "bas", a: {brasD: [70, 20], cou: [14, 0, 0]}})}
		<Telephone pos={V(-5.0, 3.7, -15.6)} lignes={["MON COMPTE", "0 €"]} fond="#ffffff" encre="#d8344a" rot={[-20, 20, 0]} s={0.8} />
	</>)},
	// 8 — Mehdi : écran géant…
	{t: L(8), lieu: "salon", amb: "jour", cam: (d, k) => glisse(C(SA(2.2, 7.4).setY(4.6), SA(2.6, -7.2).setY(4.2), 48, 1.5), C(SA(2.4, 6.4).setY(4.6), SA(2.6, -7.2).setY(4.2), 46, 1.5), k), jeu: (t) => (<>
		<Ecran pos={[SALON[0] + 4.4, 4.4, -9.6]} />
		{A(t, MEHDI, {nom: "mehdi", pos: SA(0.6, -6.6), lacet: 20, yeux: "content", bouche: "grand_sourire", a: {brasD: [110, 40], brasG: [110, -40]}})}
	</>)},
	// 9 — … un scooter …
	{t: W("scooter", L(8)) - 0.25, lieu: "salon", amb: "jour", cam: (d, k) => glisse(C(SA(1.6, 7.0).setY(4.2), SA(1.2, -6.4).setY(3.2), 46, 1.5), C(SA(1.8, 6.2).setY(4.2), SA(1.2, -6.4).setY(3.2), 44, 1.5), k), jeu: (t) => (<>
		<Ecran pos={[SALON[0] + 4.4, 4.4, -9.6]} />
		<Scooter pos={[SALON[0] + 2.6, 0, -6.2]} rot={-60} />
		{A(t, MEHDI, {nom: "mehdi", pos: SA(-0.6, -6.6), lacet: 25, yeux: "malin", bouche: "sourire", a: {brasD: [60, 30]}})}
	</>)},
	// 10 — … une montre en or
	{t: W("montre", L(8)) - 0.2, lieu: "salon", amb: "jour", cam: (d, k) => glisse(C(SA(-0.8, -0.2).setY(5.0), SA(-0.8, -6.6).setY(5.0), 40, 2.0), C(SA(-0.8, -0.8).setY(5.0), SA(-0.8, -6.6).setY(5.0), 38, 2.0), k), jeu: (t) => (<>
		{A(t, MEHDI, {nom: "mehdi", pos: SA(-0.6, -6.6), lacet: 10, yeux: "malin", bouche: "malin", a: {brasD: [150, 30]}})}
		<Montre pos={SA(-1.3, -5.0).setY(5.2)} />
	</>)},
	// 11 — je lui ai demandé son secret
	{t: L(9), lieu: "salon", amb: "jour", cam: (d, k) => glisse(C(SA(0.0, 9.6).setY(4.8), SA(0.0, -5.2).setY(3.9), 46, 1.8), C(SA(0.0, 8.6).setY(4.8), SA(0.0, -5.2).setY(3.9), 44, 1.8), k), jeu: (t) => (<>
		{A(t, KEVIN_MAISON, {nom: "kevin", pos: SA(-2.4, -4.8), lacet: 50, yeux: "surpris", bouche: "o", a: {brasD: [70, 30]}})}
		{A(t, MEHDI, {nom: "mehdi", pos: SA(2.2, -5.6), lacet: -40, yeux: "malin", bouche: "sourire"})}
	</>)},
	// 12 — « Frère. Tu sors jamais. »
	{t: L(10) - 0.1, lieu: "salon", amb: "jour", cam: (d, k) => glisse(C(SA(1.4, 0.4).setY(5.0), SA(2.2, -5.6).setY(4.9), 38, 2.0), C(SA(1.5, -0.2).setY(5.0), SA(2.2, -5.6).setY(4.9), 36, 2.0), k), jeu: (t) =>
		A(t, MEHDI, {nom: "mehdi", pos: SA(2.2, -5.6), lacet: -15, yeux: "blase", bouche: "ligne", energie: energie("mehdi", t), a: {brasD: [70, 20]}})},
	// 13 — alors j'ai tout essayé
	{t: L(11), lieu: "salon", amb: "jour", cam: (d, k) => glisse(C(SA(-2.0, 1.2).setY(5.0), SA(-2.4, -4.8).setY(4.9), 38, 2.0), C(SA(-2.0, 0.6).setY(5.0), SA(-2.4, -4.8).setY(4.9), 36, 2.0), k), jeu: (t) =>
		A(t, KEVIN_MAISON, {nom: "kevin", pos: SA(-2.4, -4.8), lacet: 10, yeux: "determine", bouche: "ligne", a: {brasD: [40, 30], brasG: [40, -30]}})},
	// 14 — l'appli : trois matchs, trois robots
	{t: L(12), lieu: "salon", amb: "jour", cam: (d, k) => glisse(C(SA(-3.4, 1.4).setY(4.6), SA(-4.0, -5.8).setY(3.9), 46, 1.5), C(SA(-3.5, 0.8).setY(4.6), SA(-4.0, -5.8).setY(3.9), 44, 1.5), k), jeu: (t) => (<>
		{A(t, KEVIN_MAISON, {nom: "kevin", pos: SA(-4.2, -6.2), lacet: 10, yeux: "blase", bouche: "ligne", regard: "bas", a: {...ASSIS, brasD: [60, 15]}})}
		<Telephone pos={SA(-3.2, -4.6).setY(3.2)} lignes={["MATCH ×3", "🤖 🤖 🤖", "ROBOTS"]} fond="#ff5d8f" encre="#ffffff" rot={[-15, 15, 0]} s={0.8} />
	</>)},
	// 15 — une soirée au café : il porte sa veste toute la nuit
	{t: L(13), lieu: "place", amb: "nuit", cam: (d, k) => glisse(C(V(17.4, 4.4, 8.6), V(26.4, 3.8, 2.8), 48, 1.5), C(V(17.8, 4.4, 8.2), V(26.4, 3.8, 2.8), 46, 1.5), k), jeu: (t) => (<>
		{A(t, KEVIN_COSTUME, {nom: "kevin", pos: CAFE_T.clone().add(V(0, 0, 1.6)), lacet: -100, yeux: "blase", bouche: "ligne", a: {brasD: [70, 10], brasG: [70, -10]}})}
		<mesh geometry={rbox(1.8, 1.0, 1.0, 0.25)} material={mat("#ff5d8f", 0.8)} position={CAFE_T.clone().add(V(-1.2, 3.3, 1.6)).toArray()} castShadow />
		{A(t, FILLE_CAFE, {nom: "fille", pos: CAFE_T.clone().add(V(-0.4, 0, -2.0)), lacet: -60, yeux: "rire", bouche: "rire", a: {brasD: [160 + Math.sin(t * 7) * 10, 20]}})}
		{A(t, MENTEUR, {nom: "beau", pos: CAFE_T.clone().add(V(-2.4, 0, -3.4)), lacet: -110, yeux: "malin", bouche: "sourire"})}
	</>)},
	// 16 — un costume : « tu es beau », c'est tout
	{t: L(14), lieu: "salon", amb: "jour", cam: (d, k) => glisse(C(SA(-0.6, 7.6).setY(4.6), SA(-1.2, -4.6).setY(3.9), 44, 1.8), C(SA(-0.6, 6.6).setY(4.6), SA(-1.2, -4.6).setY(3.9), 42, 1.8), k), jeu: (t) => (<>
		{A(t, KEVIN_COSTUME, {nom: "kevin", pos: SA(-2.8, -4.4), lacet: 25, yeux: "determine", bouche: "sourire", a: {brasG: [20, -30]}})}
		{A(t, {...MAMAN, cheveux: "#9a9a9a"}, {nom: "mere", pos: SA(1.0, -5.4), lacet: -40, yeux: "amoureux", bouche: "grand_sourire", a: {brasD: [80, -40], brasG: [80, 40]}})}
	</>)},
	// 17 — Inès lui sourit à la caisse du café
	{t: L(15), lieu: "place", amb: "jour", cam: (d, k) => glisse(C(V(18.6, 4.6, 2.8), V(27.0, 4.2, 2.6), 46, 1.5), C(V(19.2, 4.6, 2.8), V(27.0, 4.2, 2.6), 44, 1.5), k), jeu: (t) => (<>
		{A(t, KEVIN, {nom: "kevin", pos: V(26.2, 0, 1.0), lacet: -20, yeux: "surpris", bouche: "o"})}
		<SacLivraison pos={V(26.2, 0, 1.0)} lacet={-20} />
		{A(t, INES, {nom: "ines", pos: V(27.8, 0, 4.0), lacet: -100, yeux: "amoureux", bouche: "sourire"})}
	</>)},
	// 18 — ils parlent une heure, elle rit à toutes ses blagues (terrasse vue de côté, face à face)
	{t: L(16), lieu: "place", amb: "doree", cam: (d, k) => glisse(C(V(26.0, 5.6, 18.4), V(26.0, 3.6, 6.0), 48, 1.5), C(V(26.0, 5.6, 17.6), V(26.0, 3.6, 6.0), 46, 1.5), k), jeu: (t) => (<>
		<Table pos={[26.0, 0, 6.0]} l={2.4} p={2.4} h={2.4} couleur="#ffffff" />
		{[23.8, 28.2].map((x) => <mesh key={x} geometry={rbox(1.4, 1.6, 1.4, 0.1)} material={mat("#ff8fb1", 0.6)} position={[x, 0.8, 6.0]} castShadow receiveShadow />)}
		{A(t, KEVIN, {nom: "kevin", pos: V(23.8, 0.1, 6.0), lacet: 70, yeux: "content", bouche: "a", a: ASSIS})}
		{A(t, INES, {nom: "ines", pos: V(28.2, 0.1, 6.0), lacet: -70, yeux: "rire", bouche: "rire", a: {...ASSIS, brasD: [70 + Math.sin(t * 8) * 8, 20]}})}
	</>)},
	// 19 — le soir, elle monte chez lui
	{t: L(17), lieu: "salon", amb: "nuit", heure: "21:47", cam: (d, k) => glisse(C(SA(0.4, 9.0).setY(4.6), SA(0.4, -5.0).setY(3.9), 48, 1.8), C(SA(0.4, 8.0).setY(4.6), SA(0.4, -5.0).setY(3.9), 46, 1.8), k), jeu: (t) => (<>
		{A(t, KEVIN_MAISON, {nom: "kevin", pos: SA(-1.8, -4.2), lacet: 30, yeux: "gene", bouche: "dents", a: {brasD: [20, 20]}})}
		{A(t, INES, {nom: "ines", pos: SA(2.6, -5.6), lacet: -30, yeux: "malin", bouche: "sourire"})}
	</>)},
	// 20 — Mario Kart jusqu'à 4 h du matin
	{t: L(18), lieu: "salon", amb: "nuit", heure: "04:00", cam: (d, k) => glisse(C(SA(-4.2, 5.6).setY(4.6), SA(-4.2, -6.2).setY(3.0), 50, 1.5), C(SA(-4.2, 4.6).setY(4.4), SA(-4.2, -6.2).setY(3.0), 48, 1.5), k), jeu: (t) => (<>
		<pointLight color="#7fd0ff" intensity={30} distance={14} decay={1.2} position={SA(-4, 1).setY(3.6).toArray()} />
		{A(t, KEVIN_MAISON, {nom: "kevin", pos: SA(-5.8, -6.2), lacet: 0, yeux: "determine", bouche: "dents", a: {...ASSIS, brasD: [60, 10], brasG: [60, -10]}})}
		{A(t, INES, {nom: "ines", pos: SA(-2.6, -6.2), lacet: 0, yeux: "rire", bouche: "rire", a: {...ASSIS, brasD: [60 + Math.sin(t * 10) * 10, 10], brasG: [60, -10]}})}
	</>)},
	// 21 — le lendemain : zéro euro
	{t: L(19), lieu: "salon", amb: "jour", heure: "09:12", cam: (d, k) => glisse(C(SA(-1.4, 1.2).setY(4.8), SA(-2.0, -4.6).setY(4.4), 42, 1.2), C(SA(-1.5, 0.6).setY(4.8), SA(-2.0, -4.6).setY(4.4), 40, 1.2), k), jeu: (t) => (<>
		{A(t, KEVIN_MAISON, {nom: "kevin", pos: SA(-2.4, -4.8), lacet: 10, yeux: "blase", bouche: "ligne", regard: "bas"})}
		<Telephone pos={SA(-1.7, -3.0).setY(3.9)} lignes={["MON COMPTE", "0 €"]} fond="#ffffff" encre="#d8344a" rot={[-15, 10, 0]} s={0.7} />
	</>)},
	// 22 — mais j'avais son numéro
	{t: L(20), lieu: "salon", amb: "jour", heure: "09:12", cam: (d, k) => glisse(C(SA(-1.4, 1.2).setY(4.8), SA(-2.0, -4.6).setY(4.4), 42, 1.2), C(SA(-1.6, 0.2).setY(4.8), SA(-2.0, -4.6).setY(4.4), 38, 1.2), k), jeu: (t) => (<>
		{A(t, KEVIN_MAISON, {nom: "kevin", pos: SA(-2.4, -4.8), lacet: 10, yeux: "amoureux", bouche: "grand_sourire"})}
		<Telephone pos={SA(-1.7, -3.0).setY(3.9)} lignes={["INÈS ♥", "« ce soir", "revanche ? »"]} fond="#ffe3ec" encre="#c0392b" rot={[-15, 10, 0]} s={0.7} />
	</>)},
	// 23 — et le plus riche de la ville ?
	{t: L(21), lieu: "place", amb: "doree", cam: (d, k) => glisse(C(V(-6.0, 3.6, -10.6), V(-12.4, 2.6, -20), 50, 1.2), C(V(-6.4, 4.0, -11.2), V(-12.4, 3.4, -20), 48, 1.2), k), jeu: () => (<>
		<Voiture pos={[-11.6, 0, -20.6]} rot={60} couleur="#e8b830" />
		<Piscine pos={[-15.8, 0, -18.6]} rot={20} l={3.4} rond />
	</>)},
	// 24 — papi Gérard, 84 ans
	{t: L(22), lieu: "place", amb: "doree", cam: (d, k) => glisse(C(V(-8.0, 4.4, -10.8), V(-12.4, 4.6, -18.4), 46, 1.5), C(V(-8.3, 4.4, -11.4), V(-12.4, 4.6, -18.4), 44, 1.5), k), jeu: (t, d) => (<>
		<Voiture pos={[-9.4, 0, -21.4]} rot={60} couleur="#e8b830" />
		<Piscine pos={[-15.8, 0, -18.6]} rot={20} l={3.4} rond />
		{A(t, PAPI, {nom: "papi", pos: V(-12.6, 0, -18.4), lacet: 30, yeux: "malin", bouche: "malin", a: {brasD: [150, 30], cou: [0, 10, 8]}})}
		{[0, 1, 2].map((i) => <Plus key={i} pos={V(-12.6 + (i - 1) * 1.6, 7.2 + (i % 2) * 0.8, -18.4)} k={k01(d, 0.3 + i * 0.3, 1.3 + i * 0.3)} s={0.8} />)}
	</>)},
	// 25 — personne ne pose de question
	{t: L(23) - 0.1, lieu: "place", amb: "doree", cam: (d, k) => glisse(C(V(-3.9, 4.8, -11.6), V(-5.6, 4.6, -17.2), 40, 2.0), C(V(-4.0, 4.8, -12.0), V(-5.6, 4.6, -17.2), 38, 2.0), k), jeu: (t) => (<>
		<Mairie />
		{A(t, KEVIN, {nom: "kevin", pos: V(-5.6, 0, -17.2), lacet: 20, yeux: "blase", bouche: "ligne", regard: "centre", energie: energie("kevin", t)})}
		<SacLivraison pos={V(-5.6, 0, -17.2)} lacet={20} />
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
		{p.amb === "nuit" && <pointLight color="#ffffff" intensity={1.1} distance={0} decay={0} position={cam.pos.toArray()} />}
		<Camera c={cam} />
		{p.lieu === "place" ? <Place /> : <><Salon nuit={p.amb === "nuit"} heure={p.heure ?? "16:30"} lampe={p.amb === "nuit"} /><HabillageSalon x0={SALON[0]} /></>}
		{pret && p.jeu(tt, d, k)}
		<EffectComposer multisampling={0}>
			<N8AO aoRadius={1.6} intensity={2.2} distanceFalloff={0.6} quality="high" />
			<DepthOfField target={cam.cible} focalLength={0.05} bokehScale={cam.flou ?? 0} />
			<Bloom intensity={p.amb === "nuit" ? 0.7 : 0.45} luminanceThreshold={0.82} mipmapBlur />
			<SMAA />
			<Vignette offset={0.35} darkness={p.amb === "nuit" ? 0.6 : 0.45} />
		</EffectComposer>
	</>);
};

const JAUNES = new Set((props.jaunes as string[]).map((m) => m.toLowerCase()));
const norme = (s: string) => s.toLowerCase().replace(/[^a-zà-ÿ0-9€]/g, "");
const SousTitres: React.FC<{f: number}> = ({f}) => {
	const {fps} = useVideoConfig();
	const t = f / fps;
	let m: Mot | null = null;
	for (const x of MOTS) if (t >= x.debut - 0.03) m = x; else break;
	if (!m || t > m.fin + 0.6) return null;
	const s = interpolate(spring({frame: Math.round((t - m.debut) * fps), fps, config: {damping: 12, stiffness: 260, mass: 0.5}}), [0, 1], [0.75, 1]);
	const n = norme(m.mot);
	const c = n.includes("€") ? "#3ddc6a" : [...JAUNES].some((j) => n.startsWith(norme(j))) ? "#ffd93b" : "#ffffff";
	return (
		<AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: 1180}}>
			<div style={{transform: `scale(${s})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 98, lineHeight: 1, color: c,
				WebkitTextStroke: "14px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", textAlign: "center", maxWidth: 1000}}>{m.mot}</div>
		</AbsoluteFill>
	);
};

const DINGS = [1.4, W("ding"), L(2) + 0.2, L(2) + 1.6, L(3) + 0.2, L(3) + 0.55, L(3) + 0.9, L(22) + 0.3, L(22) + 0.6, L(22) + 0.9];
export const Ken: React.FC = () => {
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
			{DINGS.map((p, j) => <Sequence key={j} from={Math.round(p * fps)} durationInFrames={30}><Audio src={staticFile("sfx/ding.wav")} volume={0.35} /></Sequence>)}
		</AbsoluteFill>
	);
};

export const N_RELECTURE_KEN = PLANS.length * 3;
export const RelectureKen: React.FC = () => {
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
