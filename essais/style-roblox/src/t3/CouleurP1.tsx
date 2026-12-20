// « Dans ce monde, à 13 ans, ta voix prend une couleur » — partie 1, entièrement en Three.js (23/11/2026).
// Voix : episodes/b03b-voix-couleur-p1 (Lucas, voix du narrateur de GTA 6 ; Clémence). Musique de GTA 6.
// Un plan = {t, lieu, cam, jeu} ; les instants viennent de lignes.json et des mots (props.json).
import React, {useMemo} from "react";
import {AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {useFrame, useThree} from "@react-three/fiber";
import {DepthOfField, EffectComposer, N8AO, SMAA, Vignette} from "@react-three/postprocessing";
import * as THREE from "three";
import {Angles, Perso, PersoProps, Tenue, mat, usePret} from "./Perso";
import {Ciel, Lumieres, Place, Pouf, rbox} from "./Ville";
import {CABINET, CANTINE, CHAMBRE, CLASSE, Cabinet, Cantine, Chambre, Classe, Plaque, affiche, billet, dessin, feutres, nuancier} from "./Lieux";
import {Bouche, Expression, Regard} from "./Visages";
import {BOULANGER, CLEMENCE, HUGO, LUCAS} from "./FicheT3";
import props from "../../episodes/b03b-voix-couleur-p1/props.json";
import bouches from "../../episodes/b03b-voix-couleur-p1/bouche.json";

export const DUREE_C1 = 104.6;
const SLUG = "b03b-voix-couleur-p1";
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const k01 = (t: number, a: number, b: number) => THREE.MathUtils.clamp((t - a) / (b - a), 0, 1);
const doux = (x: number) => x * x * (3 - 2 * x);
const lerp = THREE.MathUtils.lerp;
const rad = THREE.MathUtils.degToRad;

// ---------------------------------------------------------------- couleurs des voix
export const BLEU = "#4fb3ff", ROUGE = "#ff3030", GRIS = "#9c9ca4", CIEL = "#9fdcff", BRIQUE = "#c8553d", MARINE = "#2f5bd6", BLANC = "#ffffff", VIF = "#ff1010";

// ---------------------------------------------------------------- distribution
const T = (peau: string, haut: Tenue["haut"], bas: Tenue["bas"], chaussures: string, cheveux: string, coiffure: Tenue["coiffure"], plus: Partial<Tenue> = {}): Tenue =>
	({peau, haut, bas, chaussures, cheveux, coiffure, ...plus});
export const KIDS: Tenue[] = [
	T("#c68c69", {type: "tee", couleur: "#4cc36a", motif: "eclair", couleur2: "#ffd23a"}, {type: "jean", couleur: "#3d5f9f"}, "#ffffff", "#1e1a18", "bouclee", {manches: "courtes"}),
	T("#f2cdac", {type: "sweat", couleur: "#ff9a3c"}, {type: "jean", couleur: "#2b2f3a"}, "#4fb3ff", "#d9a441", "touffes"),
	T("#a8714f", {type: "tee", couleur: "#4fb3ff", motif: "rayures", couleur2: "#ffffff"}, {type: "pantalon", couleur: "#5b6fd6"}, "#ff8fb1", "#1e1a18", "carre", {joues: true}),
	T("#eab892", {type: "sweat", couleur: "#2fb5a0"}, {type: "jean", couleur: "#3d5f9f"}, "#e8473c", "#6b3d1f", "meche"),
	T("#f2cdac", {type: "tee", couleur: "#ffd23a", motif: "etoile", couleur2: "#ff5d6c"}, {type: "jean", couleur: "#7aa3d6"}, "#ffffff", "#b5652b", "queue", {joues: true, manches: "courtes"}),
	T("#8d5a3b", {type: "sweat", couleur: "#e8473c"}, {type: "jean", couleur: "#2b2f3a"}, "#1a1a1a", "#141414", "raie"),
	T("#f2cdac", {type: "tee", couleur: "#b98bff", motif: "★", couleur2: "#ffffff"}, {type: "jean", couleur: "#3d5f9f"}, "#ffd23a", "#2a1d18", "touffes", {manches: "courtes"}),
	T("#c68c69", {type: "sweat", couleur: "#5b6fd6"}, {type: "pantalon", couleur: "#3a3f4a"}, "#ffffff", "#2a1d18", "carre", {joues: true}),
];
export const PRINCIPAL = T("#eab892", {type: "chemise", couleur: "#ffffff", couleur2: "#c0392b"}, {type: "pantalon", couleur: "#3a3f4a"}, "#1a1a1a", "#8a8a8a", "chauve", {lunettes: true, moustache: "#8a8a8a", taille: 1.12});
export const MENTEUR = T("#f2cdac", {type: "veste", couleur: "#3a4a8a", couleur2: "#ffffff"}, {type: "pantalon", couleur: "#3a4a8a"}, "#1a1a1a", "#d9a441", "raie", {taille: 1.06});
export const DAME = T("#c68c69", {type: "tee", couleur: "#b98bff"}, {type: "pantalon", couleur: "#3a3f4a"}, "#ff8fb1", "#2a1d18", "carre", {taille: 1.05, joues: true});
export const PAPI = T("#f2cdac", {type: "veste", couleur: "#c0905a", couleur2: "#f4f4ea"}, {type: "pantalon", couleur: "#6a6f7a"}, "#5a3a22", "#e8e8e8", "chauve", {lunettes: true, moustache: "#e8e8e8", taille: 1.04});
export const MAMIE = T("#eab892", {type: "tee", couleur: "#ff8fb1"}, {type: "pantalon", couleur: "#5b6fd6"}, "#ffffff", "#d9d9d9", "bouclee", {taille: 1.0, joues: true});
export const DOCTEUR = T("#c68c69", {type: "veste", couleur: "#ffffff", couleur2: "#7fd0ff"}, {type: "pantalon", couleur: "#3a3f4a"}, "#1a1a1a", "#1e1a18", "court", {lunettes: true, taille: 1.08});
export const PROF = T("#f2cdac", {type: "chemise", couleur: "#7fb8e8", couleur2: "#2f5aa8"}, {type: "pantalon", couleur: "#5a4a3a"}, "#1a1a1a", "#6b3d1f", "raie", {lunettes: true, taille: 1.08});
export const CANTINIERE = T("#eab892", {type: "tablier", couleur: "#ff8fb1", couleur2: "#ffffff"}, {type: "pantalon", couleur: "#ffffff"}, "#ffffff", "#b5652b", "carre", {manches: "courtes", taille: 1.06});
export const THEO = T("#eab892", {type: "tee", couleur: "#ff5d6c", motif: "13", couleur2: "#ffffff"}, {type: "jean", couleur: "#3d5f9f"}, "#ffffff", "#d9a441", "meche", {manches: "courtes"});
export const PETIT = T("#f2cdac", {type: "tee", couleur: "#7fd0ff"}, {type: "short", couleur: "#3d5f9f"}, "#ff8fb1", "#3a2418", "touffes", {manches: "courtes", taille: 0.74, joues: true});
export const BEBE = T("#f2cdac", {type: "tee", couleur: "#fff3a0"}, {type: "pantalon", couleur: "#fff3a0"}, "#ffffff", "#d9a441", "court", {taille: 0.42, joues: true});
export const MECHANT = T("#f2cdac", {type: "sweat", couleur: "#3a3f4a"}, {type: "jean", couleur: "#2b2f3a"}, "#e8473c", "#b5652b", "court");

// ---------------------------------------------------------------- jeu
const bouchesVoix = bouches as unknown as Record<string, string>;
const energie = (qui: "lucas" | "clemence", t: number) => {
	const s = bouchesVoix[qui];
	const i = Math.floor(t * 30);
	return i >= 0 && i < s.length ? (s.charCodeAt(i) - 48) / 9 : 0;
};
/** Fausse énergie de parole entre a et b (personnages dont on n'entend pas la voix). */
export const bla = (t: number, a: number, b: number) => (t >= a && t < b ? 0.35 + 0.6 * Math.abs(Math.sin(t * 11.3) * Math.sin(t * 4.1 + 1)) : 0);
export const marche = (t: number, amp = 24, vit = 8): Angles => {
	const s = Math.sin(t * vit);
	return {jambeD: s * amp, jambeG: -s * amp, brasD: [-s * amp * 0.8, 0], brasG: [s * amp * 0.8, 0]};
};
export type P = Partial<Omit<PersoProps, "t">> & {pos: THREE.Vector3; lacet: number};
let compteur = 0;
export const razActeurs = () => {compteur = 0;};
export const A = (t: number, tenue: Tenue, p: P) => {const n = `${p.nom ?? "x"}${compteur++}`; return <Perso key={n} {...({...tenue, ...p, nom: p.nom ?? n, t} as PersoProps)} />;};
export const tete = (pos: THREE.Vector3, taille = 1) => pos.clone().add(V(0, 4.66 * taille, 0));
export const dir = (lacet: number) => V(Math.sin(rad(lacet)), 0, Math.cos(rad(lacet)));
/** Point de la bouche d'un personnage debout, pour faire sortir le nuage. */
export const bouche = (pos: THREE.Vector3, lacet: number, taille = 1) => tete(pos, taille).add(V(0, -0.3 * taille, 0)).add(dir(lacet).multiplyScalar(0.75 * taille));
export const PoufDe: React.FC<{pos: THREE.Vector3; lacet: number; t: number; t0: number; duree?: number; couleur: string; taille?: number; corps?: number; monte?: number; ecart?: number}> =
	({pos, lacet, t, t0, duree = 1.6, couleur, taille = 0.8, corps = 1, monte = 0.3, ecart = 0}) =>
	<Pouf centre={bouche(pos, lacet, corps)} k={(t - t0) / duree} couleur={couleur} taille={taille} dir={dir(lacet + ecart).add(V(0, monte, 0)).normalize()} />;

// ---------------------------------------------------------------- caméras
export type Cam = {pos: THREE.Vector3; cible: THREE.Vector3; fov: number; flou?: number};
export const C = (pos: THREE.Vector3, cible: THREE.Vector3, fov = 45, flou = 0): Cam => ({pos, cible, fov, flou});
export const glisse = (a: Cam, b: Cam, k: number): Cam => {
	const d = doux(k);
	return {pos: a.pos.clone().lerp(b.pos, d), cible: a.cible.clone().lerp(b.cible, d), fov: lerp(a.fov, b.fov, d), flou: lerp(a.flou ?? 0, b.flou ?? 0, d)};
};
/** Caméra face à un personnage : `dist` devant sa tête, `lat` sur le côté (+ = sa gauche), `haut` au-dessus. */
export const face = (pos: THREE.Vector3, lacet: number, dist: number, haut = 0, lat = 0, fov = 40, flou = 3, taille = 1, baisse = 0.2): Cam => {
	const h = tete(pos, taille), d = dir(lacet), cote = V(d.z, 0, -d.x);
	return C(h.clone().add(d.multiplyScalar(dist)).add(V(0, haut, 0)).add(cote.multiplyScalar(lat)), h.clone().add(V(0, -baisse, 0)), fov, flou);
};
export const secousse = (t: number, a: number) => V(Math.sin(t * 91) * a, Math.sin(t * 77 + 1) * a, Math.sin(t * 63 + 2) * a * 0.5);

// ---------------------------------------------------------------- objets
const Gateau: React.FC<{pos: THREE.Vector3}> = ({pos}) => (
	<group position={pos}>
		<mesh material={mat("#fff4f0", 0.8)} position={[0, 0.35, 0]} castShadow><cylinderGeometry args={[0.9, 0.9, 0.7, 28]} /></mesh>
		<mesh material={mat("#ff8fb1", 0.7)} position={[0, 0.74, 0]}><cylinderGeometry args={[0.92, 0.92, 0.12, 28]} /></mesh>
		{[-0.25, 0.25].map((x, i) => (<group key={i} position={[x, 0.8, 0]}>
			<mesh material={mat(i ? "#4fb3ff" : "#ffd23a", 0.5)} position={[0, 0.3, 0]}><cylinderGeometry args={[0.07, 0.07, 0.6, 8]} /></mesh>
			<mesh material={mat("#ffb02e", 0.5, 2.5)} position={[0, 0.7, 0]}><sphereGeometry args={[0.1, 10, 8]} /></mesh>
		</group>))}
		<Plaque pos={[0, 0.35, 0.92]} l={0.8} h={0.45} tex={affiche(["13"], "#ffffff", "#ff4d6d", 256, 150, false)} cle="g13" ep={0.02} />
	</group>
);
export const Seau: React.FC<{pos: THREE.Vector3}> = ({pos}) => (
	<group position={pos}>
		<mesh material={mat("#a9b4bf", 0.35)} castShadow><cylinderGeometry args={[0.75, 0.6, 1.3, 24, 1, true]} /></mesh>
		<mesh material={mat("#8c97a3", 0.4)} position={[0, -0.64, 0]}><cylinderGeometry args={[0.6, 0.6, 0.04, 24]} /></mesh>
		<mesh material={mat("#5a5f66", 0.4)} position={[0, 0.6, 0]} rotation={[0, 0, 0]}><torusGeometry args={[0.75, 0.04, 6, 24, Math.PI]} /></mesh>
		<Plaque pos={[0, 0, 0.72]} l={1.0} h={0.45} tex={affiche(["LUCAS"], "#ffffff", "#1c1b22", 300, 130, false)} cle="seau" ep={0.02} />
	</group>
);
const Poussette: React.FC<{pos: THREE.Vector3; lacet: number}> = ({pos, lacet}) => (
	<group position={pos} rotation={[0, rad(lacet), 0]}>
		<mesh geometry={rbox(2.0, 1.2, 2.8, 0.3)} material={mat("#7fd0ff", 0.6)} position={[0, 1.6, 0]} castShadow />
		<mesh material={mat("#4fb3ff", 0.6)} position={[0, 2.3, -0.8]} rotation={[rad(-30), 0, 0]} castShadow><cylinderGeometry args={[1.0, 1.0, 1.6, 20, 1, true, 0, Math.PI]} /></mesh>
		{[[-0.9, -1], [0.9, -1], [-0.9, 1], [0.9, 1]].map(([x, z], i) => <mesh key={i} material={mat("#2c3340", 0.5)} position={[x, 0.45, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.45, 0.45, 0.2, 20]} /></mesh>)}
	</group>
);
export const Plateau: React.FC<{pos: THREE.Vector3; plein?: boolean}> = ({pos, plein}) => (
	<group position={pos}>
		<mesh geometry={rbox(2.2, 0.12, 1.5, 0.05)} material={mat("#ff9a3c", 0.5)} castShadow />
		<mesh material={mat("#ffffff", 0.4)} position={[0, 0.1, 0]}><cylinderGeometry args={[0.55, 0.5, 0.08, 24]} /></mesh>
		{plein ? Array.from({length: 14}, (_, i) => <mesh key={i} geometry={rbox(0.08, 0.08, 0.5, 0.02)} material={mat("#ffd23a", 0.6)} position={[(i % 5 - 2) * 0.14, 0.2 + Math.floor(i / 5) * 0.08, (i % 3 - 1) * 0.1]} rotation={[0, i, 0]} />)
			: <mesh geometry={rbox(0.08, 0.08, 0.4, 0.02)} material={mat("#ffd23a", 0.6)} position={[0.1, 0.18, 0]} rotation={[0, 0.6, 0]} />}
	</group>
);
export const JeuDePlateau: React.FC<{pos: THREE.Vector3}> = ({pos}) => (
	<group position={pos}>
		<Plaque pos={[0, 0, 0]} rot={[-90, 0, 0]} l={2.4} h={2.4} tex={affiche(["€ €", "RUE DE LA PAIX", "PRISON"], "#e9f5e4", "#2a7a3a", 512, 512)} cle="plateau" ep={0.06} />
		{[[0.5, 0.25], [-0.4, -0.3]].map(([x, z], i) => <mesh key={i} geometry={rbox(0.3, 0.3, 0.3, 0.06)} material={mat("#ffffff", 0.4)} position={[x, 0.2, z]} rotation={[0.3, i, 0.2]} castShadow />)}
		{[[-0.7, 0.6, "#ff5d6c"], [0.8, -0.6, "#4fb3ff"]].map(([x, z, c], i) => <mesh key={i} material={mat(c as string, 0.4)} position={[x as number, 0.25, z as number]}><coneGeometry args={[0.14, 0.4, 12]} /></mesh>)}
	</group>
);
/** Paillettes de fraîcheur (menthe) autour d'une bouche. */
const Fraicheur: React.FC<{c: THREE.Vector3; t: number; k: number}> = ({c, t, k}) => (k <= 0 || k >= 1 ? null : (
	<group position={c}>
		{Array.from({length: 10}, (_, i) => {
			const a = i * 0.63 + t * 2, r = 0.5 + k * 1.6;
			return <mesh key={i} position={[Math.cos(a) * r, Math.sin(a * 1.3) * 0.6 + k, Math.sin(a) * r * 0.5 + 0.4]} rotation={[t * 3, t * 2 + i, 0]} scale={0.14 * (1 - k)}>
				<octahedronGeometry args={[1, 0]} /><meshStandardMaterial color="#d8fff4" emissive="#bff7ff" emissiveIntensity={1.4} /></mesh>;
		})}
	</group>
));

// ---------------------------------------------------------------- les plans
type Lieu = "place" | "chambre" | "chambre_nuit" | "classe" | "cantine" | "cabinet";
type Plan = {t: number; lieu: Lieu; cam: (d: number, k: number, t: number) => Cam; jeu: (t: number, d: number, k: number) => React.ReactNode; filtre?: "tele" | "colere"; r?: number};

// repères de la place
export const COLLEGE = V(0, 0, -19), BOULANGERIE = V(-21.2, 0, -12.6), CAFE = V(27.5, 0, 3), ECOLE = V(19.5, 0, -10.5);
export const fr = (x: number, z: number, base: THREE.Vector3) => base.clone().add(V(x, 0, z));
export const CH = (x: number, z: number, y = 0) => V(CHAMBRE[0] + x, y, z);
export const CL = (x: number, z: number, y = 0) => V(CLASSE[0] + x, y, z);
export const CA = (x: number, z: number, y = 0) => V(CANTINE[0] + x, y, z);
export const CB = (x: number, z: number, y = 0) => V(CABINET[0] + x, y, z);
// la foule devant le collège (arc tourné vers Lucas)
export const L_COL = fr(0, 0, COLLEGE);
export const FOULE = Array.from({length: 8}, (_, i) => {
	const a = rad(-62 + i * (124 / 7));
	const p = L_COL.clone().add(V(Math.sin(a) * 7.5, 0, Math.cos(a) * 7.5 + 0.5));
	return {p, lacet: 180 + THREE.MathUtils.radToDeg(a) * 0.8};
});
export const P_HUGO_COL = fr(4.2, 6.2, COLLEGE);

const PLANS: Plan[] = [
	// 0 — la règle, la place
	{t: 0, lieu: "place", r: 1, cam: (d, k) => glisse(C(V(0, 15, 44), V(0, 3, -8), 50), C(V(2, 9, 26), V(0, 3.5, -10), 50), k),
		jeu: (t) => (<>
			{A(t, KIDS[3], {nom: "pa", pos: V(-6, 0, 5), lacet: 20, a: marche(t), bouche: "a", energie: bla(t, 0.5, 1.4)})}
			<PoufDe pos={V(-6, 0, 5)} lacet={20} t={t} t0={0.7} couleur={BLEU} />
			{A(t, DAME, {nom: "pb", pos: V(7, 0, 0), lacet: -30, energie: bla(t, 1.2, 2)})}
			<PoufDe pos={V(7, 0, 0)} lacet={-30} t={t} t0={1.3} couleur={ROUGE} corps={1.05} />
			{A(t, MENTEUR, {nom: "pc", pos: V(-12, 0, -6), lacet: 60, a: marche(t + 1)})}
			{A(t, KIDS[4], {nom: "pd", pos: V(10, 0, -12), lacet: -120, a: marche(t + 2)})}
		</>)},
	// 1 — l'anniversaire
	{t: 2.237, lieu: "place", cam: (d, k) => glisse(C(V(23.5, 5.4, 5.2), V(27.6, 4.0, 3.2), 40, 2), C(V(24.2, 5.2, 4.6), V(27.8, 4.3, 3.1), 38, 3), k),
		jeu: (t) => (<>
			{A(t, THEO, {nom: "theo", pos: fr(0.8, 0, CAFE), lacet: -90, yeux: t < 3.6 ? "content" : "determine", bouche: t < 3.6 ? "grand_sourire" : "o"})}
			<group position={fr(-1.2, 0, CAFE).toArray()}><mesh geometry={rbox(2.4, 0.2, 2.4, 0.06)} material={mat("#ffffff", 0.6)} position={[0, 2.4, 0]} castShadow receiveShadow /><mesh material={mat("#c0c4cc", 0.4)} position={[0, 1.2, 0]}><cylinderGeometry args={[0.12, 0.12, 2.4, 10]} /></mesh></group>
			<Gateau pos={fr(-1.2, 0, CAFE).add(V(0, 2.5, 0))} />
			{A(t, MAMIE, {nom: "mamie", pos: fr(0.4, 2.6, CAFE), lacet: -120, yeux: "content", bouche: "sourire", a: {brasD: [60 + Math.sin(t * 14) * 10, -15], brasG: [60 - Math.sin(t * 14) * 10, -15]}})}
			{A(t, PAPI, {nom: "papi", pos: fr(0.6, -2.6, CAFE), lacet: -60, yeux: "content", bouche: "grand_sourire"})}
		</>)},
	// 2 — pouf, la couleur sort, pour toujours
	{t: 4.3, lieu: "place", cam: (d, k) => glisse(C(V(21, 4.5, 6.5), V(27.5, 5.2, 3), 44, 0), C(V(19.5, 6, 8), V(26.8, 7.4, 3), 46, 0), k),
		jeu: (t) => (<>
			{A(t, THEO, {nom: "theo", pos: fr(0.8, 0, CAFE), lacet: -90, yeux: "surpris", bouche: t < 5.2 ? "grand_o" : "grand_sourire", ouverts: true})}
			<PoufDe pos={fr(0.8, 0, CAFE)} lacet={-90} t={t} t0={4.42} duree={2.6} couleur={BLEU} taille={1.1} monte={1.6} ecart={-40} />
			<group position={fr(-1.2, 0, CAFE).toArray()}><mesh geometry={rbox(2.4, 0.2, 2.4, 0.06)} material={mat("#ffffff", 0.6)} position={[0, 2.4, 0]} castShadow receiveShadow /></group>
			<Gateau pos={fr(-1.2, 0, CAFE).add(V(0, 2.5, 0))} />
			{A(t, MAMIE, {nom: "mamie", pos: fr(0.4, 2.6, CAFE), lacet: -120, yeux: "choque", bouche: "grand_o", ouverts: true, a: {brasD: [140, 10], brasG: [140, 10]}})}
			{A(t, PAPI, {nom: "papi", pos: fr(0.6, -2.6, CAFE), lacet: -60, yeux: "rire", bouche: "rire", a: {brasD: [150, 20]}})}
		</>)},
	// 3 — bleue si tu es gentil
	{t: 6.768, lieu: "place", cam: () => C(V(-4.6, 4.4, 3.4), V(-4.6, 3.6, -2.0), 44, 2),
		jeu: (t) => (<>
			{A(t, KIDS[2], {nom: "gentille", pos: V(-3, 0, -1.5), lacet: -70, yeux: "content", bouche: "a", energie: bla(t, 6.8, 7.6), a: {brasD: [70, 0], brasG: [70, 0]}})}
			<PoufDe pos={V(-3, 0, -1.5)} lacet={-70} t={t} t0={6.85} couleur={BLEU} taille={0.7} monte={0.8} />
			{A(t, MAMIE, {nom: "vieille", pos: V(-6.2, 0, -2.6), lacet: 70, yeux: "amoureux", bouche: "sourire"})}
			<mesh geometry={rbox(1.2, 1.0, 0.8, 0.15)} material={mat("#c0905a", 0.8)} position={[-4.6, 2.6, -2.0]} castShadow />
		</>)},
	// 4 — rouge si tu es méchant
	{t: 7.93, lieu: "place", cam: () => C(V(2.6, 4.0, 4.0), V(2.4, 3.4, -1.2), 44, 2),
		jeu: (t) => (<>
			{A(t, MECHANT, {nom: "mechant", pos: V(3.6, 0, -1), lacet: -70, yeux: "colere", bouche: "colere", energie: bla(t, 7.95, 8.8), a: {brasD: [90, 0]}})}
			<PoufDe pos={V(3.6, 0, -1)} lacet={-70} t={t} t0={8.0} couleur={ROUGE} taille={0.75} monte={0.8} />
			{A(t, PETIT, {nom: "petit", pos: V(0.6, 0, -1.4), lacet: 110, yeux: "pleure", bouche: "triste"})}
			<mesh material={mat("#ffd23a", 0.5)} position={[2.1, 3.0, -1.2]} castShadow><sphereGeometry args={[0.45, 20, 14]} /></mesh>
		</>)},
	// 5 — le boulanger dit bonjour, pouf bleu ciel
	{t: 9.365, lieu: "place", cam: (d, k) => glisse(face(BOULANGERIE, 70, 3.6, 0.3, 2.2, 44, 1, 1.08, 0.6), face(BOULANGERIE, 70, 3.1, 0.3, 1.9, 42, 1, 1.08, 0.4), k),
		jeu: (t) => (<>
			{A(t, BOULANGER, {nom: "boulanger", pos: BOULANGERIE, lacet: 70, yeux: "content", bouche: "grand_sourire", energie: bla(t, 10.2, 11.2), a: {brasG: [150 + Math.sin(t * 10) * 12, 15]}})}
			<PoufDe pos={BOULANGERIE} lacet={70} t={t} t0={10.53} couleur={CIEL} taille={0.85} corps={1.08} ecart={-45} monte={0.6} />
			{A(t, DAME, {nom: "cliente", pos: fr(4.0, 1.6, BOULANGERIE), lacet: -105, yeux: "content", bouche: "sourire"})}
		</>)},
	// 6 — il fait crédit à tout le monde
	{t: 11.6, lieu: "place", r: 1.0, cam: () => C(fr(0.2, 3.6, BOULANGERIE).add(V(0, 5.0, 0)), fr(4.2, 1.4, BOULANGERIE).add(V(0, 3.8, 0)), 48, 1),
		jeu: (t, d) => (<>
			{A(t, BOULANGER, {nom: "boulanger", pos: BOULANGERIE, lacet: 70, yeux: "content", bouche: "sourire", a: {brasD: [85, 0]}})}
			{A(t, DAME, {nom: "cliente", pos: fr(4.0, 1.6, BOULANGERIE), lacet: -105, yeux: d > 0.4 ? "amoureux" : "gene", bouche: "grand_sourire", a: {brasD: [20, 50], brasG: [20, 50]}})}
			<mesh material={mat("#e6b25e", 0.7)} position={fr(lerp(1.6, 2.6, doux(k01(d, 0, 0.6))), 0.9, BOULANGERIE).add(V(0, 3.1, 0)).toArray()} rotation={[0, 0.4, Math.PI / 2.3]} castShadow><capsuleGeometry args={[0.22, 2.4, 6, 12]} /></mesh>
			<Plaque pos={fr(6.4, 0.2, BOULANGERIE).add(V(0, 2.4, 0)).toArray() as [number, number, number]} rot={[0, -62, -4]} l={2.2} h={2.6} tex={affiche(["CRÉDIT", "OUI ✓", "POUR TOUS"], "#24302a", "#ffffff", 400, 480, false)} cle="ardoise" ep={0.12} />
		</>)},
	// 7 — le principal dit bonjour, rouge brique
	{t: 12.892, lieu: "place", cam: (d, k) => glisse(C(fr(-2.5, 6.5, COLLEGE).add(V(0, 1.6, 0)), fr(0, 0.5, COLLEGE).add(V(0, 5, 0)), 46, 0), C(fr(-1.8, 5.3, COLLEGE).add(V(0, 1.8, 0)), fr(0, 0.5, COLLEGE).add(V(0, 5.2, 0)), 44, 0), k),
		jeu: (t) => (<>
			{A(t, PRINCIPAL, {nom: "principal", pos: fr(0, 0.5, COLLEGE), lacet: 0, yeux: "blase", bouche: "dents", energie: bla(t, 13.6, 14.4), a: {brasD: [10, 6], brasG: [10, 6]}})}
			<PoufDe pos={fr(0, 0.5, COLLEGE)} lacet={0} t={t} t0={14.17} couleur={BRIQUE} taille={0.9} corps={1.12} ecart={35} monte={0.5} />
			{A(t, KIDS[1], {nom: "eleve", pos: fr(2.4, 4.4, COLLEGE), lacet: 210, yeux: "peur", bouche: "vague"})}
		</>)},
	// 8 — deux heures de colle
	{t: 15.4, lieu: "place", cam: () => face(fr(1.6, 4.4, COLLEGE), 20, 3.6, 0.2, 0, 42, 3, 1, 0.8),
		jeu: (t) => (<>
			{A(t, KIDS[1], {nom: "eleve", pos: fr(1.6, 4.4, COLLEGE), lacet: 20, yeux: "pleure", bouche: "triste", a: {brasD: [60, -10], brasG: [60, -10]}})}
			<Plaque pos={fr(1.6, 4.4, COLLEGE).add(dir(20).multiplyScalar(1.6)).add(V(0, 3.4, 0)).toArray() as [number, number, number]} rot={[-10, 20, 0]} l={1.8} h={1.1} tex={affiche(["2 H", "DE COLLE"], "#fff4c8", "#d8344a", 360, 220)} cle="colle" ep={0.02} />
		</>)},
	// 9 — les menteurs sucent des pastilles bleues
	{t: 16.492, lieu: "place", cam: (d, k) => glisse(face(V(-9, 0, 2), 40, 4.2, 0.2, -0.6, 42, 3), face(V(-9, 0, 2), 40, 3.4, 0.1, -0.4, 40, 3), k),
		jeu: (t, d) => (<>
			{A(t, MENTEUR, {nom: "menteur", pos: V(-9, 0, 2), lacet: 40, yeux: d < 1 ? "malin" : "content", bouche: d > 0.8 && d < 1.6 ? "o" : "malin", a: {brasD: [150, -18]}})}
			<Plaque pos={bouche(V(-9, 0, 2), 40, 1.06).add(dir(40).multiplyScalar(0.5)).add(V(-0.5, 0.7, 0)).toArray() as [number, number, number]} rot={[-20, 40, -30]} l={1.0} h={0.6} tex={affiche(["PASTILLES", "BLEUES"], "#4fb3ff", "#ffffff", 300, 180, false)} cle="pastilles" ep={0.2} />
			{Array.from({length: 4}, (_, i) => {const kk = (d * 1.6 + i * 0.25) % 1; return <mesh key={i} material={mat(BLEU, 0.3, 0.6)} position={V(-9, 0, 2).add(dir(40).multiplyScalar(lerp(1.0, 0.7, kk))).add(V(-0.3, lerp(5.2, 4.5, kk), 0)).toArray()}><sphereGeometry args={[0.08, 10, 8]} /></mesh>;})}
		</>)},
	// 10 — ils parlent rouge, avec une haleine fraîche
	{t: 18.9, lieu: "place", cam: () => face(V(-9, 0, 2), 60, 4.2, 0.3, -2.2, 44, 2, 1.06, 0.4),
		jeu: (t) => (<>
			{A(t, MENTEUR, {nom: "menteur", pos: V(-9, 0, 2), lacet: 60, yeux: "content", bouche: "grand_sourire", energie: bla(t, 19.3, 20.8)})}
			<PoufDe pos={V(-9, 0, 2)} lacet={60} t={t} t0={19.6} couleur={ROUGE} taille={0.8} corps={1.06} duree={1.9} ecart={30} monte={1.0} />
			<Fraicheur c={bouche(V(-9, 0, 2), 60, 1.06)} t={t} k={(t - 20.4) / 0.9} />
			{A(t, DAME, {nom: "dame2", pos: V(-5.6, 0, 3.4), lacet: -110, yeux: "blase", bouche: "ligne"})}
		</>)},
	// 11 — papi est bleu marine
	{t: 21.188, lieu: "place", cam: () => face(fr(-1.0, -2.2, CAFE), -60, 3.4, 0.3, 2.4, 42, 3, 1.04),
		jeu: (t) => (<>
			{A(t, PAPI, {nom: "papi", pos: fr(-1.0, -2.2, CAFE), lacet: -60, yeux: "content", bouche: "sourire", energie: bla(t, 21.3, 21.9)})}
			<PoufDe pos={fr(-1.0, -2.2, CAFE)} lacet={-60} t={t} t0={21.55} couleur={MARINE} taille={0.7} corps={1.04} ecart={-45} monte={0.5} />
		</>)},
	// 12 — sauf au Monopoly
	{t: 22.4, lieu: "place", r: 1.2, cam: () => C(fr(-3.2, 6.4, CAFE).add(V(0, 6.2, 0)), fr(-2.4, -0.4, CAFE).add(V(0, 3.4, 0)), 48, 0),
		jeu: (t) => (<>
			<group position={fr(-2.7, -0.3, CAFE).toArray()}><mesh geometry={rbox(3.0, 0.2, 3.0, 0.06)} material={mat("#ffffff", 0.6)} position={[0, 2.4, 0]} castShadow receiveShadow /><mesh material={mat("#c0c4cc", 0.4)} position={[0, 1.2, 0]}><cylinderGeometry args={[0.12, 0.12, 2.4, 10]} /></mesh></group>
			<JeuDePlateau pos={fr(-2.7, -0.3, CAFE).add(V(0, 2.55, 0))} />
			{A(t, PAPI, {nom: "papi", pos: fr(-1.0, -2.2, CAFE), lacet: -60, yeux: "colere", bouche: "colere", energie: bla(t, 22.5, 23.4), a: {brasD: [120 + Math.sin(t * 18) * 15, 10], buste: [12, 0]}})}
			<PoufDe pos={fr(-1.0, -2.2, CAFE)} lacet={-60} t={t} t0={22.6} couleur={ROUGE} taille={1.0} corps={1.04} monte={1.0} ecart={-30} />
			{A(t, MAMIE, {nom: "mamie", pos: fr(-4.6, 1.4, CAFE), lacet: 120, yeux: "choque", bouche: "grand_o", ouverts: true})}
		</>)},
	// 13 — les bébés pleurent en blanc
	{t: 23.723, lieu: "place", r: 1.0, cam: () => C(V(-2.6, 4.4, 10.6), V(-3.6, 3.2, 7.0), 40, 2),
		jeu: (t) => (<>
			<Poussette pos={V(-3.6, 0, 7)} lacet={30} />
			{A(t, BEBE, {nom: "bebe", pos: V(-3.6, 1.45, 7.0), lacet: 30, yeux: "pleure", bouche: "rire", ombre: false})}
			<PoufDe pos={V(-3.6, 1.45, 7.0)} lacet={30} t={t} t0={24.2} couleur={BLANC} taille={0.5} corps={0.42} monte={4} ecart={0} />
		</>)},
	// 14 — personne ne sait pourquoi
	{t: 25.0, lieu: "place", r: 1.2, cam: () => C(V(-1.4, 4.6, 13.5), V(-3.4, 3.8, 7.5), 46, 0),
		jeu: (t, d) => {
			const h = doux(k01(d, 0, 0.35));
			return (<>
				<Poussette pos={V(-3.6, 0, 7)} lacet={30} />
				{A(t, BEBE, {nom: "bebe", pos: V(-3.6, 1.45, 7.0), lacet: 30, yeux: "pleure", bouche: "rire", ombre: false})}
				{A(t, DAME, {nom: "maman", pos: V(-6.2, 0, 8.6), lacet: 70, yeux: "malin", bouche: "malin", a: {brasD: [15 * h, 55 * h], brasG: [15 * h, 55 * h], cou: [0, 0, 12 * h]}})}
				{A(t, MENTEUR, {nom: "passant", pos: V(-0.8, 0, 9.0), lacet: -60, yeux: "blase", bouche: "ligne", a: {brasD: [15 * h, 55 * h], brasG: [15 * h, 55 * h], cou: [0, 0, -12 * h]}})}
			</>);
		}},
	// 15 — moi, c'est Lucas
	{t: 26.213, lieu: "place", cam: (d, k) => glisse(C(V(1.0, 2.0, 13), V(0, 4.0, 4), 44, 1), C(V(0.6, 3.2, 9.4), V(0, 4.4, 4), 40, 2), k),
		jeu: (t, d) => A(t, LUCAS, {nom: "lucas", pos: V(0, 0, 4), lacet: 0, yeux: "content", bouche: "grand_sourire", a: {brasD: [160 + Math.sin(d * 12) * 12, 20]}})},
	// 16 — mardi, j'ai eu treize ans (calendrier)
	{t: 27.3, lieu: "chambre", r: 1.5, cam: (d, k) => glisse(C(CH(-3.2, -4.6, 6.4), CH(-3.2, -8.9, 6.6), 44, 0), C(CH(-3.2, -6.0, 6.5), CH(-3.2, -8.9, 6.6), 40, 0), k), jeu: () => null},
	// 17 — Clémence le réveille à six heures
	{t: 28.568, lieu: "chambre", r: 1.25, cam: (d, k) => glisse(C(CH(0.5, 4.5, 9.5), CH(-4.8, -2.4, 2.4), 44, 1), C(CH(-0.4, 3.6, 8.6), CH(-5.0, -2.4, 2.6), 42, 1), k),
		jeu: (t, d) => (<>
			{A(t, LUCAS, {nom: "lucas", pos: CH(-5.5, -0.4, 2.55), lacet: 0, couche: true, yeux: d < 1 ? "neutre" : "blase", ouverts: d < 1, bouche: "vague", ampl: 0.3})}
			{A(t, CLEMENCE, {nom: "clemence", pos: CH(-2.4, -2.2), lacet: -90, yeux: "rire", bouche: "grand_sourire", a: {brasD: [75, 0], brasG: [75 + Math.sin(t * 16) * 12, 0], buste: [10, 0]}})}
		</>)},
	// 18 — elle tenait déjà ma manche
	{t: 30.4, lieu: "chambre", r: 1.3, cam: () => C(CH(0.0, 7.0, 4.2), CH(-0.3, 1.3, 3.4), 40, 3),
		jeu: (t) => (<>
			{A(t, LUCAS, {nom: "lucas", pos: CH(-1.4, 1.0), lacet: 15, yeux: "blase", bouche: "ligne"})}
			{A(t, CLEMENCE, {nom: "clemence", pos: CH(0.9, 1.6), lacet: -40, yeux: "content", bouche: "sourire", regard: "haut", a: {brasD: [55, 30]}})}
		</>)},
	// 19 — elle fait toujours ça quand je parle
	{t: 32.0, lieu: "chambre", cam: () => C(CH(-0.2, 7.8, 5.0), CH(-0.4, 1.3, 3.9), 40, 2),
		jeu: (t) => (<>
			{A(t, LUCAS, {nom: "lucas", pos: CH(-1.4, 1.0), lacet: 15, yeux: "neutre", bouche: "ferme", energie: bla(t, 32.1, 33.5), regard: "droite"})}
			<PoufDe pos={CH(-1.4, 1.0)} lacet={15} t={t} t0={32.3} couleur={GRIS} taille={0.35} duree={1.2} ecart={-95} monte={0.6} />
			{A(t, CLEMENCE, {nom: "clemence", pos: CH(0.9, 1.6), lacet: -40, yeux: "amoureux", bouche: "sourire", regard: "haut", a: {brasD: [55, 30]}})}
		</>)},
	// 20 — devant le collège, toute la classe attendait
	{t: 33.583, lieu: "place", r: 1.0, cam: (d, k) => glisse(C(fr(0, 15, COLLEGE).add(V(0, 10.5, 0)), L_COL.clone().add(V(0, 2.6, 1)), 44, 0), C(fr(0, 13, COLLEGE).add(V(0, 9.4, 0)), L_COL.clone().add(V(0, 3.0, 1)), 42, 0), k),
		jeu: (t) => (<>
			{A(t, LUCAS, {nom: "lucas", pos: L_COL, lacet: 0, yeux: "peur", bouche: "vague"})}
			{FOULE.map((f, i) => A(t, KIDS[i % KIDS.length], {nom: "k" + i, pos: f.p, lacet: f.lacet, yeux: i % 3 ? "neutre" : "surpris", bouche: i % 2 ? "ferme" : "o", energie: bla(t + i, 33.6 + i * 0.3, 34.2 + i * 0.3)}))}
		</>)},
	// 21 — Hugo avait parié vingt euros sur rouge
	{t: 35.3, lieu: "place", cam: () => face(P_HUGO_COL, 200, 3.8, 0.6, -1.0, 46, 3),
		jeu: (t) => (<>
			{A(t, HUGO, {nom: "hugo", pos: P_HUGO_COL, lacet: 200, yeux: "malin", bouche: "malin", a: {brasG: [15, 150]}})}
			<Plaque pos={P_HUGO_COL.clone().add(V(dir(200).z, 0, -dir(200).x).multiplyScalar(1.25)).add(dir(200).multiplyScalar(0.5)).add(V(0, 6.3, 0)).toArray() as [number, number, number]} rot={[0, 200, 6]} l={1.6} h={0.8} tex={billet()} cle="billet" ep={0.02} />
			{A(t, KIDS[6], {nom: "k6", pos: P_HUGO_COL.clone().add(V(-2.6, 0, -0.9)), lacet: 200, yeux: "content", bouche: "grand_sourire", a: {brasD: [140, 0], brasG: [140, 0]}})}
			<Plaque pos={P_HUGO_COL.clone().add(V(-2.3, 6.6, -1.9)).toArray() as [number, number, number]} rot={[0, 200, 0]} l={2.6} h={1.5} tex={affiche(["PARI", "ROUGE"], "#ffffff", "#e8283c", 420, 240)} cle="pari" ep={0.06} />
		</>)},
	// 22 — j'ai ouvert la bouche
	{t: 37.116, lieu: "place", cam: (d, k) => glisse(face(L_COL, 0, 4.6, 0.1, 0.3, 40, 4), face(L_COL, 0, 3.1, 0, 0.1, 36, 4), k),
		jeu: (t) => A(t, LUCAS, {nom: "lucas", pos: L_COL, lacet: 0, yeux: "peur", bouche: t > 37.45 ? "o" : "vague", ouverts: true, ampl: 0.4})},
	// 23 — pouf
	{t: 38.343, lieu: "place", r: 1.0, cam: () => C(fr(1.0, 14, COLLEGE).add(V(0, 7.8, 0)), L_COL.clone().add(V(0, 4.6, 0)), 44, 0),
		jeu: (t) => (<>
			{A(t, LUCAS, {nom: "lucas", pos: L_COL, lacet: 0, yeux: "surpris", bouche: "grand_o", ouverts: true})}
			<PoufDe pos={L_COL} lacet={0} t={t} t0={38.34} couleur={GRIS} taille={1.0} duree={2.2} monte={1.2} />
			{FOULE.map((f, i) => A(t, KIDS[i % KIDS.length], {nom: "k" + i, pos: f.p, lacet: f.lacet, yeux: "surpris", bouche: "o", ouverts: true, a: {buste: [10, 0]}}))}
		</>)},
	// 24 — gris
	{t: 39.401, lieu: "place", r: 1.4, cam: (d, k) => glisse(face(L_COL, 0, 3.0, 0.2, -1.4, 38, 3), face(L_COL, 0, 2.6, 0.2, -1.2, 36, 3), k),
		jeu: (t) => (<>
			{A(t, LUCAS, {nom: "lucas", pos: L_COL, lacet: 0, yeux: "choque", bouche: "ligne", ouverts: true})}
			<Pouf centre={bouche(L_COL, 0).add(V(1.5, 0.6, 0.2))} k={0.45} couleur={GRIS} taille={0.9} />
		</>)},
	// 25 — ni gentil, ni méchant, rien
	{t: 40.425, lieu: "place", r: 1.3, cam: (d, k) => {const a = FOULE[1].p, b = FOULE[6].p; return glisse(C(a.clone().add(V(0.5, 5, -4.4)), a.clone().add(V(0, 4.6, 0)), 40, 2), C(b.clone().add(V(-0.5, 5, -4.4)), b.clone().add(V(0, 4.6, 0)), 40, 2), k);},
		jeu: (t) => (<>{FOULE.map((f, i) => A(t, KIDS[i % KIDS.length], {nom: "k" + i, pos: f.p, lacet: f.lacet, yeux: (["blase", "malin", "neutre", "blase"] as Expression[])[i % 4], bouche: (["ligne", "malin", "ferme", "ligne"] as Bouche[])[i % 4]}))}</>)},
	// 26 — Hugo a ramassé ses vingt euros
	{t: 42.76, lieu: "place", r: 1.1, cam: () => C(P_HUGO_COL.clone().add(V(1.4, 5.6, -7.0)), P_HUGO_COL.clone().add(V(-0.4, 3.4, -1.0)), 46, 2),
		jeu: (t, d) => (<>
			{A(t, HUGO, {nom: "hugo", pos: P_HUGO_COL, lacet: 140, yeux: "malin", bouche: "grand_sourire", a: {brasD: [70, 0], brasG: [70, 0]}})}
			{A(t, KIDS[0], {nom: "k0", pos: P_HUGO_COL.clone().add(V(-2.9, 0, -2.0)), lacet: 50, yeux: "triste", bouche: "triste", a: {brasD: [70, 0]}})}
			{A(t, KIDS[3], {nom: "k3", pos: P_HUGO_COL.clone().add(V(3.0, 0, -2.2)), lacet: -40, yeux: "triste", bouche: "triste", a: {brasD: [70, 0]}})}
			{[V(-1.6, 3.1, -1.6), V(1.3, 3.1, -1.8)].map((p, i) => {const kk = doux(k01(d, 0.2 + i * 0.5, 0.8 + i * 0.5)); return <Plaque key={i} pos={P_HUGO_COL.clone().add(p.clone().lerp(V(0, 3.2, -1.1), kk)).toArray() as [number, number, number]} rot={[-60, 140, 0]} l={1.4} h={0.7} tex={billet()} cle="billet" ep={0.02} />;})}
		</>)},
	// 27 — il a ri, pouf rouge vif
	{t: 44.4, lieu: "place", cam: () => face(P_HUGO_COL, 200, 3.4, -0.6, 2.0, 44, 2),
		jeu: (t) => (<>
			{A(t, HUGO, {nom: "hugo", pos: P_HUGO_COL, lacet: 200, yeux: "rire", bouche: "rire", a: {brasD: [30, 30], brasG: [30, 30], buste: [-8, 0]}})}
			<PoufDe pos={P_HUGO_COL} lacet={200} t={t} t0={44.91} couleur={VIF} taille={1.15} duree={1.4} monte={1.2} ecart={-55} />
		</>)},
	// 28 — le docteur a dit qu'un gris, ça peut encore changer
	{t: 46.242, lieu: "cabinet", cam: (d, k) => glisse(C(CB(3, 7.5, 5.4), CB(-1.2, -4.0, 4.8), 44, 0), C(CB(2.2, 6.0, 5.4), CB(-1.6, -4.0, 5.0), 42, 0), k),
		jeu: (t) => (<>
			{A(t, DOCTEUR, {nom: "docteur", pos: CB(0.4, -4.6), lacet: 25, yeux: "neutre", bouche: "a", energie: bla(t, 46.3, 47.9), a: {brasD: [150, -20]}})}
			{A(t, LUCAS, {nom: "lucas", pos: CB(4.8, 1.6), lacet: 215, yeux: "neutre", bouche: "ligne"})}
		</>)},
	// 29 — une seule fois
	{t: 47.95, lieu: "cabinet", cam: () => face(CB(0.4, -4.6), 25, 4.0, 0.4, 0.8, 40, 3, 1.08),
		jeu: (t) => A(t, DOCTEUR, {nom: "docteur", pos: CB(0.4, -4.6), lacet: 25, yeux: "determine", bouche: "e", energie: bla(t, 48.0, 48.8), a: {brasG: [165, 4]}})},
	// 30 — après, c'est pour la vie (nuancier)
	{t: 48.9, lieu: "cabinet", cam: (d, k) => glisse(C(CB(-3.2, 0.5, 6.0), CB(-3.2, -7.85, 6.2), 42, 0), C(CB(-2.6, -3.6, 5.2), CB(-2.6, -7.85, 5.0), 40, 0), k), jeu: () => null},
	// 31 — au collège, on m'a appelé la serpillière
	{t: 50.388, lieu: "place", r: 1.0, cam: () => C(L_COL.clone().add(V(0.8, 6.0, -6.4)), L_COL.clone().add(V(0, 3.0, 3)), 50, 0),
		jeu: (t) => (<>
			{A(t, LUCAS, {nom: "lucas", pos: L_COL, lacet: 0, yeux: "triste", bouche: "ligne"})}
			<Plaque pos={L_COL.clone().add(V(0, 3.2, -0.53)).toArray() as [number, number, number]} rot={[0, 180, 4]} l={1.7} h={0.8} tex={affiche(["SERPILLIÈRE"], "#ffffff", "#5a5a62", 512, 220)} cle="serp" ep={0.02} />
			{FOULE.slice(1, 7).map((f, i) => A(t, KIDS[(i + 1) % KIDS.length], {nom: "k" + i, pos: f.p, lacet: f.lacet, yeux: "rire", bouche: "rire", a: {brasD: i % 2 ? [95, 0] : [0, 0]}}))}
		</>)},
	// 32 — Hugo m'a offert un seau
	{t: 52.218, lieu: "classe", r: 1.9, cam: (d, k) => glisse(C(CL(-5.4, 3.0, 5.2), CL(-1.3, -0.4, 3.8), 46, 1), C(CL(-4.8, 2.6, 5.0), CL(-1.3, -0.4, 3.9), 44, 1), k),
		jeu: (t, d) => (<>
			{A(t, LUCAS, {nom: "lucas", pos: CL(0, 1.2), lacet: 218, yeux: d > 0.9 ? "triste" : "neutre", bouche: "ligne"})}
			{A(t, HUGO, {nom: "hugo", pos: CL(-2.6, -2.2), lacet: 37, yeux: "malin", bouche: "grand_sourire", a: {brasD: [80, 0], brasG: [80, 0]}})}
			<Seau pos={CL(-1.5, -1.0, 3.4).lerp(CL(-0.4, 0.0, 2.95), doux(k01(d, 0.3, 1.1)))} />
		</>)},
	// 33 — toute la classe a ri, pouf pouf pouf
	{t: 54.0, lieu: "classe", r: 1.0, cam: (d, k, t) => (t < 54.75 ? C(CL(0, 19, 7.0), CL(0, 7.8, 4.0), 46, 0) : t < 55.12 ? face(CL(-6, 7.6), 0, 6.4, 0.4, 0.8, 44, 2) : t < 55.45 ? face(CL(0, 8.2), 0, 6.4, 0.4, -0.8, 44, 2) : face(CL(6, 7.6), 0, 6.4, 0.4, 0.8, 44, 2)),
		jeu: (t) => (<>
			{[[-6, 7.6, 0, 54.9], [0, 8.2, 2, 55.2], [6, 7.6, 5, 55.52]].map(([x, z, i, t0], j) => (<React.Fragment key={j}>
				{A(t, KIDS[i], {nom: "c" + j, pos: CL(x, z), lacet: 0, yeux: "rire", bouche: "rire", a: {buste: [-10, 0], brasD: [40, 10]}})}
				<PoufDe pos={CL(x, z)} lacet={0} t={t} t0={t0} couleur={ROUGE} taille={0.8} duree={1.5} monte={1.2} ecart={j === 1 ? 75 : -75} />
			</React.Fragment>))}
		</>)},
	// 34 — rouge, rouge, rouge
	{t: 56.1, lieu: "classe", cam: (d, k) => glisse(face(CL(0, 1.2), 0, 4.6, 0.6, 0, 42, 2), face(CL(0, 1.2), 0, 3.8, 0.5, 0, 40, 2), k),
		jeu: (t) => (<>
			{A(t, LUCAS, {nom: "lucas", pos: CL(0, 1.2), lacet: 0, yeux: "blase", bouche: "ligne", a: {brasD: [40, 0]}})}
			<Seau pos={CL(-1.3, 2.4, 2.4)} />
			{[[-2.3, 5.4, 0.2, 56.1], [2.3, 5.2, 0.2, 56.65], [0.2, 7.0, -0.4, 57.12]].map(([x, y, z, t0], i) =>
				<Pouf key={i} centre={CL(x, 1.2 + z, y)} k={Math.min(0.55, (t - t0) / 1.4)} couleur={ROUGE} taille={0.75} dir={V(0, 1, 0)} />)}
		</>)},
	// 35 — à la cantine, les bleus se servent en premier
	{t: 57.871, lieu: "cantine", r: 1.0, cam: (d, k) => glisse(C(CA(-3.5, -14, 5.8), CA(-5, -4.4, 4.4), 46, 0), C(CA(-4.0, -13.4, 5.8), CA(-5.2, -4.4, 4.5), 44, 0), k),
		jeu: (t) => (<>
			{A(t, CANTINIERE, {nom: "cantiniere", pos: CA(-10, -8.4), lacet: 30, yeux: "content", bouche: "grand_sourire", a: {brasD: [80, 0], brasG: [80, 0]}})}
			{[0, 1].map((i) => A(t, KIDS[[2, 4][i]], {nom: "b" + i, pos: CA(-6.5 + i * 3, -4.4), lacet: 180, yeux: "content", bouche: "sourire", energie: bla(t, 58.4 + i * 0.4, 59.2 + i * 0.4), a: {brasD: [70, 0], brasG: [70, 0]}}))}
			{[0, 1].map((i) => <PoufDe key={i} pos={CA(-6.5 + i * 3, -4.4)} lacet={180} t={t} t0={58.6 + i * 0.4} couleur={BLEU} taille={0.6} ecart={i ? 70 : -70} monte={1.0} />)}
			{[0, 1].map((i) => <Plateau key={i} pos={CA(-6.5 + i * 3, -5.6, 3.1)} plein />)}
		</>)},
	// 36 — les rouges se servent tout seuls
	{t: 59.83, lieu: "cantine", r: 1.0, cam: () => C(CA(1.5, -14, 5.8), CA(0.5, -4.3, 4.4), 46, 0),
		jeu: (t) => (<>
			{[0, 1].map((i) => A(t, KIDS[[5, 1][i]], {nom: "r" + i, pos: CA(-1 + i * 3.2, -4.3), lacet: 180, yeux: "malin", bouche: "grand_sourire", energie: bla(t, 59.9, 60.6), a: {brasD: [120 + Math.sin(t * 15 + i) * 15, 0], buste: [18, 0]}}))}
			{[0, 1].map((i) => <PoufDe key={i} pos={CA(-1 + i * 3.2, -4.3)} lacet={180} t={t} t0={59.95 + i * 0.3} couleur={ROUGE} taille={0.6} ecart={i ? 70 : -70} monte={1.0} />)}
			{A(t, CANTINIERE, {nom: "cantiniere", pos: CA(-5, -8.4), lacet: 30, yeux: "choque", bouche: "grand_o", ouverts: true})}
		</>)},
	// 37 — les gris mangent ce qui reste
	{t: 61.21, lieu: "cantine", cam: (d, k) => glisse(C(CA(9, 8.2, 6.2), CA(9, 2.4, 3.4), 40, 2), C(CA(9, 6.8, 5.2), CA(9, 2.4, 3.6), 38, 2), k),
		jeu: (t) => (<>
			{A(t, LUCAS, {nom: "lucas", pos: CA(9, 0.9), lacet: 0, yeux: "triste", bouche: "triste", a: {brasD: [50, 0], brasG: [50, 0]}})}
			<Plateau pos={CA(9, 2.6, 2.6)} />
			<PoufDe pos={CA(9, 0.9)} lacet={0} t={t} t0={61.35} couleur={GRIS} taille={0.35} duree={1} ecart={60} monte={0.8} />
		</>)},
	// 38 — quand je répondais en classe, le prof plissait les yeux
	{t: 62.457, lieu: "classe", cam: (d, k) => (d < 1.45 ? glisse(C(CL(3.5, -1.5, 5.6), CL(0, 4.6, 4.4), 42, 1), C(CL(2.8, 0, 5.4), CL(0, 4.6, 4.4), 42, 1), k * 2) : face(CL(5.5, -9.2), 0, 4.0, 0.2, -0.6, 40, 3, 1.08)),
		jeu: (t) => (<>
			{A(t, LUCAS, {nom: "lucas", pos: CL(0, 4.6), lacet: 180, yeux: "neutre", bouche: "ferme", energie: bla(t, 62.6, 63.6), a: {brasG: [165, 0]}})}
			<PoufDe pos={CL(0, 4.6)} lacet={180} t={t} t0={62.8} couleur={GRIS} taille={0.5} ecart={60} monte={0.6} />
			{A(t, PROF, {nom: "prof", pos: CL(5.5, -9.2), lacet: 0, yeux: t > 63.9 ? "blase" : "neutre", bouche: "ligne", a: {buste: [8, 0]}})}
		</>)},
	// 39 — comme devant une vieille télé (vue du prof)
	{t: 64.9, lieu: "classe", filtre: "tele", cam: () => C(CL(4.6, -5.0, 5.6), CL(0.4, 4.6, 4.4), 34, 0),
		jeu: (t) => (<>
			{A(t, LUCAS, {nom: "lucas", pos: CL(0, 4.6), lacet: 200, yeux: "neutre", bouche: "ferme", energie: bla(t, 64.9, 65.8), a: {brasG: [165, 0]}})}
			<PoufDe pos={CL(0, 4.6)} lacet={200} t={t} t0={64.95} couleur={GRIS} taille={0.5} ecart={60} monte={0.6} />
		</>)},
	// 40 — alors j'ai arrêté de parler
	{t: 65.873, lieu: "classe", cam: (d, k) => glisse(C(CL(0, 11, 6.6), CL(0, 4.6, 4.0), 44, 2), C(CL(0, 9.4, 5.6), CL(0, 4.6, 4.3), 40, 3), k),
		jeu: (t) => (<>
			{A(t, LUCAS, {nom: "lucas", pos: CL(0, 4.6), lacet: 0, yeux: "triste", bouche: "ligne", ampl: 0.5})}
			{[[-6, -1, 0, BLEU], [6, -1, 1, ROUGE], [-6, 4, 2, BLEU], [6, 4, 3, ROUGE]].map(([x, z, i, c], j) => (<React.Fragment key={j}>
				{A(t, KIDS[i as number], {nom: "d" + j, pos: CL(x as number, z as number), lacet: (x as number) < 0 ? 60 : -60, yeux: "content", bouche: "a", energie: bla(t + j, 65.9, 67.4)})}
				<PoufDe pos={CL(x as number, z as number)} lacet={(x as number) < 0 ? 60 : -60} t={t} t0={66.0 + j * 0.3} couleur={c as string} taille={0.55} />
			</React.Fragment>))}
		</>)},
	// 41 — sauf le soir, je lisais des histoires à Clémence
	{t: 67.438, lieu: "chambre_nuit", cam: (d, k) => glisse(C(CH(9, 6.2, 9), CH(3.8, -1.4, 3.0), 44, 1), C(CH(8.4, 5.2, 6.6), CH(3.8, -1.4, 3.4), 40, 2), k),
		jeu: (t) => (<>
			{A(t, CLEMENCE, {nom: "clemence", pos: CH(5.5, -3.0, 0.55), lacet: 0, yeux: "content", bouche: "sourire", a: {jambeD: -90, jambeG: -90}})}
			{A(t, LUCAS, {nom: "lucas", pos: CH(2.0, 0.2, 0.2), lacet: 90, yeux: "content", bouche: "ferme", energie: bla(t, 67.5, 71.0) * 0.6, a: {jambeD: -90, jambeG: -90, brasD: [70, -10], brasG: [70, -10]}})}
			<Plaque pos={CH(3.3, 0.2, 3.45).toArray() as [number, number, number]} rot={[-30, 90, 0]} l={1.6} h={1.1} tex={affiche(["IL ÉTAIT", "UNE FOIS"], "#ff9a3c", "#ffffff", 320, 220)} cle="livre" ep={0.12} />
			<mesh geometry={rbox(1.9, 0.2, 1.9, 0.05)} material={mat("#ff9a3c", 0.6)} position={CH(2.0, 0.2, 1.7).toArray()} castShadow />
			<PoufDe pos={CH(2.0, 0.2, 0.2)} lacet={90} t={t} t0={70.55} couleur={GRIS} taille={0.3} duree={1.1} />
		</>)},
	// 42 — Clémence : ta voix n'est pas grise, elle attend
	{t: 71.426, lieu: "chambre_nuit", cam: (d, k) => glisse(face(CH(5.5, -3.0, 0.55), 0, 3.6, 0.3, -1.0, 40, 3, 0.8), face(CH(5.5, -3.0, 0.55), 0, 3.0, 0.3, -0.8, 38, 3, 0.8), k),
		jeu: (t) => A(t, CLEMENCE, {nom: "clemence", pos: CH(5.5, -3.0, 0.55), lacet: -15, yeux: t > 72.8 ? "content" : "neutre", bouche: "sourire", energie: energie("clemence", t), regard: "gauche", a: {jambeD: -90, jambeG: -90}})},
	// 43 — la seule qui me posait encore des questions
	{t: 74.253, lieu: "chambre_nuit", cam: () => C(CH(3.9, 6.6, 4.8), CH(3.8, -1.2, 3.4), 42, 2),
		jeu: (t) => (<>
			{A(t, CLEMENCE, {nom: "clemence", pos: CH(5.5, -3.0, 0.55), lacet: -25, yeux: "surpris", bouche: "a", energie: bla(t, 74.3, 75.6), regard: "gauche", a: {jambeD: -90, jambeG: -90, brasG: [80 + Math.sin(t * 8) * 10, 10]}})}
			{A(t, LUCAS, {nom: "lucas", pos: CH(2.0, 0.2, 0.2), lacet: 70, yeux: "content", bouche: "sourire", energie: bla(t, 75.9, 77.0) * 0.6, a: {jambeD: -90, jambeG: -90}})}
			<PoufDe pos={CH(2.0, 0.2, 0.2)} lacet={70} t={t} t0={76.1} couleur={GRIS} taille={0.3} duree={1.0} />
		</>)},
	// 44 — elle dessinait tous les soirs le même garçon
	{t: 77.51, lieu: "chambre_nuit", r: 1.2, cam: (d, k) => glisse(C(CH(-3.6, -7.8, 4.8), CH(-0.2, -5.4, 3.9), 46, 2), C(CH(-3.2, -7.8, 4.6), CH(-0.2, -5.5, 3.8), 44, 2), k),
		jeu: (t) => (<>
			{A(t, CLEMENCE, {nom: "clemence", pos: CH(-0.2, -5.0, 0.15), lacet: 180, yeux: "content", bouche: "sourire", regard: "bas", a: {jambeD: -90, jambeG: -90, brasD: [75 + Math.sin(t * 9) * 8, 0], buste: [14, 0]}})}
			<group position={CH(-0.2, -5.0).toArray()} rotation={[0, Math.PI, 0]}><mesh geometry={rbox(1.9, 0.2, 1.9, 0.05)} material={mat("#ff8fb1", 0.6)} position={[0, 1.6, 0]} castShadow /></group>
			<Plaque pos={CH(0.2, -7.0, 2.9).toArray() as [number, number, number]} rot={[-90, 0, 0]} l={1.2} h={1.5} tex={dessin()} cle="dessin" ep={0.02} />
		</>)},
	// 45 — il parlait avec des nuages violets (le dessin)
	{t: 79.6, lieu: "chambre_nuit", cam: (d, k) => glisse(C(CH(0.2, -5.9, 5.0), CH(0.2, -7.0, 2.9), 36, 0), C(CH(0.2, -6.3, 4.4), CH(0.2, -7.0, 2.9), 36, 0), k),
		jeu: () => <Plaque pos={CH(0.2, -7.0, 2.9).toArray() as [number, number, number]} rot={[-90, 0, 0]} l={1.2} h={1.5} tex={dessin()} cle="dessin" ep={0.02} />},
	// 46 — je croyais qu'elle n'avait plus de feutre gris
	{t: 80.577, lieu: "chambre_nuit", cam: (d, k) => glisse(C(CH(-1, -6.0, 4.4), CH(-1, -7.1, 2.86), 40, 0), C(CH(-1, -6.4, 3.9), CH(-1, -7.1, 2.86), 38, 0), k), jeu: () => null},
	// 47 — jeudi, Hugo l'a attendue à la sortie de l'école
	{t: 82.557, lieu: "place", cam: (d, k) => glisse(C(ECOLE.clone().add(V(-1.2, 5.0, 11)), ECOLE.clone().add(V(-1.4, 3.6, 1.0)), 46, 0), C(ECOLE.clone().add(V(-1.6, 4.6, 9)), ECOLE.clone().add(V(-1.8, 3.6, 1.2)), 44, 0), k),
		jeu: (t, d) => (<>
			<Plaque pos={ECOLE.clone().add(V(2.4, 6.0, -2.2)).toArray() as [number, number, number]} rot={[0, -50, 0]} l={4} h={1.2} tex={affiche(["ÉCOLE"], "#ffffff", "#3d63b8", 500, 150)} cle="ecole" ep={0.12} />
			{A(t, HUGO, {nom: "hugo", pos: ECOLE.clone().add(V(-4.2, 0, 1.6)), lacet: 100, yeux: "malin", bouche: "malin", a: {buste: [-6, 0]}})}
			{A(t, CLEMENCE, {nom: "clemence", pos: ECOLE.clone().add(V(lerp(1.4, -1.2, doux(k01(d, 0, 1.8))), 0, lerp(0.4, 1.6, doux(k01(d, 0, 1.8))))), lacet: -100, yeux: "content", bouche: "sourire", a: {...marche(t, 18 * (1 - k01(d, 1.6, 1.9))), brasD: [70, 0], brasG: [70, 0]}})}
			<Plaque pos={ECOLE.clone().add(V(lerp(1.4, -1.2, doux(k01(d, 0, 1.8))) - 1.2, 2.9, lerp(0.4, 1.6, doux(k01(d, 0, 1.8))) - 0.1)).toArray() as [number, number, number]} rot={[0, -100, 0]} l={1.1} h={1.4} tex={dessin()} cle="dessin" ep={0.02} />
		</>)},
	// 48 — il lui a pris son dessin
	{t: 84.559, lieu: "place", cam: () => C(ECOLE.clone().add(V(-2.6, 4.6, 7.2)), ECOLE.clone().add(V(-2.6, 3.8, 1.6)), 42, 2),
		jeu: (t, d) => {
			const kk = doux(k01(d, 0.1, 0.6));
			const pD = ECOLE.clone().add(V(-2.4, 2.9, 1.5)).lerp(ECOLE.clone().add(V(-3.2, 4.2, 1.6)), kk);
			return (<>
				{A(t, HUGO, {nom: "hugo", pos: ECOLE.clone().add(V(-4.2, 0, 1.6)), lacet: 90, yeux: "malin", bouche: "grand_sourire", a: {brasD: [lerp(60, 130, kk), 0]}})}
				{A(t, CLEMENCE, {nom: "clemence", pos: ECOLE.clone().add(V(-1.2, 0, 1.6)), lacet: -90, yeux: kk > 0.5 ? "choque" : "content", bouche: kk > 0.5 ? "grand_o" : "sourire", ouverts: true, a: {brasD: [lerp(70, 110, kk), 0], brasG: [lerp(70, 110, kk), 0]}})}
				<Plaque pos={pD.toArray() as [number, number, number]} rot={[0, -90 + 180 * kk, 0]} l={1.1} h={1.4} tex={dessin()} cle="dessin" ep={0.02} />
			</>);
		}},
	// 49 — le garçon aux nuages violets (dans les mains d'Hugo)
	{t: 85.9, lieu: "place", cam: () => C(ECOLE.clone().add(V(-0.6, 4.6, 2.4)), ECOLE.clone().add(V(-3.2, 4.3, 1.6)), 38, 3),
		jeu: (t) => (<>
			{A(t, HUGO, {nom: "hugo", pos: ECOLE.clone().add(V(-4.2, 0, 1.6)), lacet: 90, yeux: "malin", bouche: "malin", a: {brasD: [130, 0], brasG: [130, 0]}})}
			<Plaque pos={ECOLE.clone().add(V(-3.0, 4.3, 1.6)).toArray() as [number, number, number]} rot={[0, 70, 0]} l={1.1} h={1.4} tex={dessin()} cle="dessin" ep={0.02} />
		</>)},
	// 50 — et il l'a déchiré, devant tout le monde
	{t: 87.101, lieu: "place", cam: (d, k) => glisse(C(ECOLE.clone().add(V(-2.6, 5.2, 9)), ECOLE.clone().add(V(-3.2, 4.0, 1.6)), 44, 0), C(ECOLE.clone().add(V(-2.6, 5.6, 11)), ECOLE.clone().add(V(-3.2, 3.8, 1.6)), 46, 0), k),
		jeu: (t, d) => {
			const kk = doux(k01(d, 0.2, 0.8)), base = ECOLE.clone().add(V(-3.6, 4.4, 2.3));
			return (<>
				{A(t, HUGO, {nom: "hugo", pos: ECOLE.clone().add(V(-4.2, 0, 1.0)), lacet: 25, yeux: "rire", bouche: "rire", a: {brasD: [110, lerp(0, 50, kk)], brasG: [110, lerp(0, 50, kk)]}})}
				{(["g", "d"] as const).map((m, i) => <Plaque key={m} pos={base.clone().add(V((i ? 1 : -1) * (0.3 + 0.9 * kk), -1.6 * Math.max(0, d - 0.9) * Math.max(0, d - 0.9), 0.4)).toArray() as [number, number, number]} rot={[0, 0, (i ? -1 : 1) * 25 * kk + d * 40 * (i ? 1 : -1) * Math.max(0, d - 0.9)]} l={1.1} h={1.4} tex={dessin(m)} cle={"dessin" + m} ep={0.01} />)}
				{[0, 1, 2].map((i) => A(t, KIDS[(i + 2) % KIDS.length], {nom: "t" + i, pos: ECOLE.clone().add(V(-9.8 + i * 2.4, 0, -1.6 - (i % 2) * 1.2)), lacet: 25, yeux: "choque", bouche: "grand_o", ouverts: true}))}
			</>);
		}},
	// 51 — Clémence n'a pas pleuré, elle m'a regardé
	{t: 89.418, lieu: "place", cam: (d, k) => glisse(face(ECOLE.clone().add(V(-1.2, 0, 1.6)), 0, 3.4, 0.1, 0.4, 36, 4, 0.8), face(ECOLE.clone().add(V(-1.2, 0, 1.6)), 0, 2.7, 0.1, 0.2, 34, 4, 0.8), k),
		jeu: (t) => A(t, CLEMENCE, {nom: "clemence", pos: ECOLE.clone().add(V(-1.2, 0, 1.6)), lacet: t > 90.7 ? 0 : -35, yeux: "triste", bouche: "ligne", regard: t > 90.7 ? "centre" : "gauche", ampl: 0.3})},
	// 52 — j'ai senti un truc monter, chaud, énorme
	{t: 91.938, lieu: "place", filtre: "colere", r: 1.3, cam: (d, k) => {const c = glisse(face(L_COL, 0, 4.2, 0.1, 0, 40, 4), face(L_COL, 0, 2.6, 0, 0, 36, 4), k); c.pos.add(secousse(d, d > 1.5 ? 0.06 * (d - 1.5) : 0)); return c;},
		jeu: (t, d) => A(t, LUCAS, {nom: "lucas", pos: L_COL, lacet: 0, yeux: d > 1.0 ? "colere" : "triste", bouche: d > 1.6 ? "colere" : "ligne", ouverts: true, ampl: 0.4 + d * 0.2})},
	// 53 — un gris qui se met en colère, ça ne change qu'une fois (nuancier)
	{t: 94.997, lieu: "cabinet", filtre: "colere", cam: (d, k) => glisse(C(CB(-3.2, 2.4, 6.0), CB(-3.2, -7.85, 6.3), 40, 0), C(CB(-2.4, -3.8, 4.4), CB(-2.4, -7.85, 4.4), 38, 0), k), jeu: () => null},
	// 54 — en rouge, pour la vie
	{t: 97.261, lieu: "place", filtre: "colere", r: 1.3, cam: (d, k) => {const c = face(L_COL, 0, 2.4, 0, 0, 34, 4); c.pos.add(secousse(d, 0.05)); return c;},
		jeu: (t) => A(t, LUCAS, {nom: "lucas", pos: L_COL, lacet: 0, yeux: "colere", bouche: "colere", ouverts: true, ampl: 0.6})},
	// 55 — Hugo souriait, il n'attendait que ça
	{t: 98.954, lieu: "place", filtre: "colere", cam: (d, k) => glisse(face(P_HUGO_COL, 200, 4.0, 0.3, 0.6, 40, 3), face(P_HUGO_COL, 200, 3.2, 0.3, 0.5, 38, 3), k),
		jeu: (t) => A(t, HUGO, {nom: "hugo", pos: P_HUGO_COL, lacet: 200, yeux: "malin", bouche: "malin", a: {brasG: [170, -40], cou: [0, 0, -8]}})},
	// 56 — j'ai ouvert la bouche
	{t: 101.349, lieu: "place", filtre: "colere", r: 1.3, cam: (d, k) => {const c = glisse(face(L_COL, 0, 2.6, 0, 0, 34, 4), face(L_COL, 0, 1.9, -0.1, 0, 32, 4), k); c.pos.add(secousse(d, 0.08)); return c;},
		jeu: (t) => A(t, LUCAS, {nom: "lucas", pos: L_COL, lacet: 0, yeux: "colere", bouche: t > 101.65 ? "grand_o" : "colere", ouverts: true, ampl: 0.6})},
];
const FIN_RECIT = 102.35;

const planA = (t: number) => {
	let i = 0;
	for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j;
	const fin = i + 1 < PLANS.length ? PLANS[i + 1].t : FIN_RECIT;
	return {i, k: k01(t, PLANS[i].t, fin), d: t - PLANS[i].t};
};

// ---------------------------------------------------------------- scène
export const Camera: React.FC<{c: Cam}> = ({c}) => {
	const {camera} = useThree();
	const cam = camera as THREE.PerspectiveCamera;
	const pose = () => {cam.position.copy(c.pos); cam.lookAt(c.cible); cam.fov = c.fov; cam.near = 0.1; cam.far = 900; cam.updateProjectionMatrix();};
	pose();
	useFrame(pose);
	return null;
};
const Decor: React.FC<{lieu: Lieu}> = ({lieu}) => {
	if (lieu === "place") return <Place />;
	if (lieu === "chambre" || lieu === "chambre_nuit") return <Chambre nuit={lieu === "chambre_nuit"} />;
	if (lieu === "classe") return <Classe />;
	if (lieu === "cantine") return <Cantine />;
	return <Cabinet />;
};
const CENTRES: Record<Lieu, [number, number, number]> = {place: [0, 0, -4], chambre: CHAMBRE, chambre_nuit: CHAMBRE, classe: CLASSE, cantine: CANTINE, cabinet: CABINET};

const Scene: React.FC<{t: number}> = ({t}) => {
	const pret = usePret();
	const tt = Math.min(t, FIN_RECIT - 0.01);
	const {i, k, d} = planA(tt);
	const plan = PLANS[i];
	const brut = plan.cam(d, k, tt), r = plan.r ?? 1.6;
	const cam: Cam = {...brut, pos: brut.cible.clone().add(brut.pos.clone().sub(brut.cible).multiplyScalar(r)), fov: brut.fov + 4};
	const nuit = plan.lieu === "chambre_nuit";
	compteur = 0;
	return (
		<>
			<Ciel />
			<Lumieres cible={CENTRES[plan.lieu]} force={nuit ? 0.12 : 1} />
			{nuit && <ambientLight color="#4a5aa8" intensity={0.5} />}
			{plan.filtre === "colere" && <pointLight color="#ff3020" intensity={40 + 60 * Math.min(1, d / 2)} distance={14} position={cam.pos.clone().lerp(cam.cible, 0.6).add(V(0, -1.6, 0)).toArray()} />}
			<Camera c={cam} />
			<Decor lieu={plan.lieu} />
			{pret && plan.jeu(tt, d, k)}
			<EffectComposer multisampling={0}>
				<N8AO aoRadius={1.6} intensity={2.2} distanceFalloff={0.6} quality="high" />
				<DepthOfField target={cam.cible} focalLength={0.05} bokehScale={cam.flou ?? 0} />
				<SMAA />
				<Vignette offset={0.35} darkness={nuit ? 0.6 : 0.35} />
			</EffectComposer>
		</>
	);
};

// ---------------------------------------------------------------- habillage : sous-titres colorés, filtres, carton final
const COULEURS_MOTS: Record<string, string> = {bleue: BLEU, bleu: BLEU, bleus: BLEU, bleues: BLEU, rouge: ROUGE, rouges: ROUGE, gris: "#c4c4cc", grise: "#c4c4cc",
	violets: "#b48cff", violet: "#b48cff", ciel: CIEL, brique: "#e0735a", marine: "#5b86ff", vif: "#ff4040", blanc: "#ffffff"};
type Mot = {mot: string; debut: number; fin: number};
const norme = (s: string) => s.toLowerCase().replace(/[^a-zà-ÿ0-9]/g, "");
const SousTitres: React.FC<{f: number}> = ({f}) => {
	const {fps} = useVideoConfig();
	const t = f / fps;
	const mots = props.mots as Mot[];
	let m: Mot | null = null;
	for (const x of mots) if (t >= x.debut - 0.03) m = x; else break;
	if (!m || t > m.fin + 0.6 || t > FIN_RECIT) return null;
	const depuis = Math.round((t - m.debut) * fps);
	const s = interpolate(spring({frame: depuis, fps, config: {damping: 12, stiffness: 260, mass: 0.5}}), [0, 1], [0.75, 1]);
	const c = COULEURS_MOTS[norme(m.mot)];
	return (
		<AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: 1180}}>
			<div style={{transform: `scale(${s})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 98, lineHeight: 1, color: c ?? "#ffffff",
				WebkitTextStroke: "14px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", textAlign: "center", maxWidth: 1000}}>{m.mot}</div>
		</AbsoluteFill>
	);
};
export const Tele: React.FC = () => (
	<AbsoluteFill style={{pointerEvents: "none"}}>
		<AbsoluteFill style={{background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.28) 0px, rgba(0,0,0,0.28) 3px, rgba(255,255,255,0.05) 3px, rgba(255,255,255,0.05) 7px)"}} />
		<AbsoluteFill style={{boxShadow: "inset 0 0 0 60px #2b2622, inset 0 0 160px 90px rgba(0,0,0,0.85)", borderRadius: 120}} />
	</AbsoluteFill>
);
const Carton: React.FC<{t: number}> = ({t}) => {
	const {fps} = useVideoConfig();
	if (t < FIN_RECIT) return null;
	const pop = spring({frame: Math.round((t - FIN_RECIT) * fps), fps, config: {damping: 11, stiffness: 200, mass: 0.6}});
	const mot = (s: string, c: string) => <span style={{color: c}}>{s}</span>;
	return (
		<AbsoluteFill style={{justifyContent: "center", alignItems: "center", backgroundColor: "rgba(12,10,16,0.72)"}}>
			<div style={{transform: `scale(${interpolate(pop, [0, 1], [0.6, 1])})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 112, lineHeight: 1.12, color: "#ffffff",
				WebkitTextStroke: "14px #0d0d10", paintOrder: "stroke fill", textAlign: "center", maxWidth: 960, textShadow: "0 8px 0 rgba(0,0,0,0.4)"}}>
				TA VOIX, ELLE SERAIT DE QUELLE {mot("CO", BLEU)}{mot("UL", ROUGE)}{mot("EU", "#b48cff")}{mot("R", "#c4c4cc")} ?
			</div>
			<div style={{position: "absolute", bottom: 330, fontFamily: "Outfit", fontWeight: 900, fontSize: 64, color: "#ffd93b", WebkitTextStroke: "10px #0d0d10", paintOrder: "stroke fill",
				opacity: interpolate(t - FIN_RECIT, [0.5, 0.9], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"})}}>PARTIE 2 BIENTÔT</div>
		</AbsoluteFill>
	);
};

/** Instants des « pouf » (bruitage pop). */
const POPS = [0.7, 1.3, 4.42, 6.85, 8.0, 10.53, 14.17, 19.6, 21.55, 22.6, 24.2, 32.3, 38.34, 44.91, 54.9, 55.2, 55.52, 58.6, 59.0, 59.95, 60.25, 62.8, 64.95, 66.0, 66.3, 66.6, 66.9, 70.55, 76.1];

export const CouleurP1: React.FC = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = f / fps;
	const {i, d} = planA(Math.min(t, FIN_RECIT - 0.01));
	const filtre = t < FIN_RECIT ? PLANS[i].filtre : undefined;
	const rouge = filtre === "colere" ? Math.min(0.5, 0.15 + d * 0.12) : 0;
	return (
		<AbsoluteFill style={{backgroundColor: "#8fd0fb"}}>
			<AbsoluteFill style={{filter: filtre === "tele" ? "grayscale(1) contrast(1.15) brightness(1.05)" : t >= FIN_RECIT ? "blur(6px)" : "none"}}>
				<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>
					<Scene t={t} />
				</ThreeCanvas>
			</AbsoluteFill>
			{filtre === "tele" && <Tele />}
			{rouge > 0 && <AbsoluteFill style={{background: `radial-gradient(ellipse at center, rgba(255,40,20,0) 35%, rgba(255,30,10,${rouge}) 100%)`, mixBlendMode: "multiply"}} />}
			<SousTitres f={f} />
			<Carton t={t} />
			<Audio src={staticFile(`ep/${SLUG}/voice.mp3`)} />
			<Audio src={staticFile(`ep/${SLUG}/musique.mp3`)} />
			{POPS.map((p, j) => <Sequence key={j} from={Math.round(p * fps)} durationInFrames={20}><Audio src={staticFile("sfx/pop.wav")} volume={0.35} /></Sequence>)}
			<Sequence from={Math.round(87.34 * fps)} durationInFrames={30}><Audio src={staticFile("sfx/whoosh.wav")} volume={0.45} /></Sequence>
		</AbsoluteFill>
	);
};

/** Aperçu : une image au milieu de chaque plan (pour vérifier les cadrages avant la vidéo). */
export const N_APERCUS = PLANS.length;
export const ApercuC1: React.FC = () => {
	const f = useCurrentFrame();
	const j = Math.min(f, PLANS.length - 1);
	const fin = j + 1 < PLANS.length ? PLANS[j + 1].t : FIN_RECIT;
	const t = (PLANS[j].t + fin) / 2;
	const filtre = PLANS[j].filtre;
	return (
		<AbsoluteFill style={{backgroundColor: "#8fd0fb"}}>
			<AbsoluteFill style={{filter: filtre === "tele" ? "grayscale(1) contrast(1.15)" : "none"}}>
				<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>
					<Scene t={t} />
				</ThreeCanvas>
			</AbsoluteFill>
			{filtre === "tele" && <Tele />}
			<div style={{position: "absolute", top: 40, left: 40, fontSize: 70, fontFamily: "Outfit", fontWeight: 900, color: "#fff", WebkitTextStroke: "8px #000", paintOrder: "stroke fill"}}>{j}</div>
		</AbsoluteFill>
	);
};
