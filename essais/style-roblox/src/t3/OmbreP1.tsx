// « Dans ce monde, un jour par an, ton ombre vit ta vie à ta place » — partie 1 (vote A/B), en Three.js (25/11/2026).
// Voix : episodes/b09-ombre-jour-p1. Reprend la distribution, les décors et les outils de CouleurP1.
// Ajouts : le salon-cuisine (x = 900), l'ombre vivante (`silhouette` de Perso), le personnage aplati au sol ou au mur
// (`plat` de Perso + groupe écrasé), l'écran du téléphone, l'écriture au doigt sur le carrelage.
import React from "react";
import {AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {DepthOfField, EffectComposer, N8AO, SMAA, Vignette} from "@react-three/postprocessing";
import * as THREE from "three";
import {Tenue, mat, usePret} from "./Perso";
import {Ciel, Lumieres, Place, rbox} from "./Ville";
import {CHAMBRE, CLASSE, Chaise, Chambre, Classe, Piece, Plaque, Table, affiche, carrelage, matT, papierPeint} from "./Lieux";
import {toile} from "./Textures";
import {CLEMENCE, BOULANGER, HUGO, LUCAS} from "./FicheT3";
import {A, BOULANGERIE, CH, CL, Cam, Camera, C, DAME, KIDS, MAMIE, PAPI, PRINCIPAL, PROF, bla, dir, face, glisse, marche, razActeurs, secousse, tete} from "./CouleurP1";
import props from "../../episodes/b09-ombre-jour-p1/props.json";
import bouches from "../../episodes/b09-ombre-jour-p1/bouche.json";

const SLUG = "b09-ombre-jour-p1";
const FIN_RECIT = 87.4;
export const DUREE_O1 = FIN_RECIT + 3.0;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const k01 = (t: number, a: number, b: number) => THREE.MathUtils.clamp((t - a) / (b - a), 0, 1);
const doux = (x: number) => x * x * (3 - 2 * x);
const lerp = THREE.MathUtils.lerp;
const rad = THREE.MathUtils.degToRad;

// ---------------------------------------------------------------- distribution en plus
const T = (peau: string, haut: Tenue["haut"], bas: Tenue["bas"], chaussures: string, cheveux: string, coiffure: Tenue["coiffure"], plus: Partial<Tenue> = {}): Tenue =>
	({peau, haut, bas, chaussures, cheveux, coiffure, ...plus});
export const MAMAN = T("#f2cdac", {type: "tee", couleur: "#3fbf9b"}, {type: "pantalon", couleur: "#3a3f4a"}, "#ffffff", "#7a4a2a", "carre", {taille: 1.04, joues: true});
export const PAPA = T("#eab892", {type: "chemise", couleur: "#ffb347", couleur2: "#ffffff"}, {type: "jean", couleur: "#2f4f8f"}, "#3a2a1a", "#2a1d18", "court", {taille: 1.1});

// ---------------------------------------------------------------- jeu
const bouchesVoix = bouches as unknown as Record<string, string>;
const energie = (qui: "lucas" | "ombre", t: number) => {
	const s = bouchesVoix[qui];
	const i = Math.floor(t * 30);
	return i >= 0 && i < s.length ? (s.charCodeAt(i) - 48) / 9 : 0;
};
type Jeu = Partial<Parameters<typeof A>[2]>;
/** Point à `d` unités sur la gauche d'un personnage (sa gauche = +x local). */
export const gauche = (pos: THREE.Vector3, lacet: number, d: number) => pos.clone().add(V(Math.cos(rad(lacet)), 0, -Math.sin(rad(lacet))).multiplyScalar(d));
/** Point `d` devant un personnage, à la hauteur y. */
export const devant = (pos: THREE.Vector3, lacet: number, d: number, y: number) => pos.clone().add(dir(lacet).multiplyScalar(d)).setY(pos.y + y);
/** L'ombre vivante, debout ; `s` < 1 l'écrase vers le sol (retour à l'état d'ombre). */
export const Ombre = (t: number, tenue: Tenue, pos: THREE.Vector3, lacet: number, p: Jeu = {}, s = 1) =>
	<group position={pos.toArray()} scale={[1, Math.max(0.02, s), 1]}>{A(t, tenue, {nom: "o" + (p.nom ?? ""), pos: V(0, 0, 0), lacet, silhouette: true, ...p})}</group>;
/** Le vrai propriétaire, plaqué au sol, tout plat (la tête vers -z quand lacet = 0, vers +x quand lacet = -90). */
export const Sol = (t: number, tenue: Tenue, pos: THREE.Vector3, lacet: number, p: Jeu = {}) => {
	const ta = tenue.taille ?? 1;
	return <group position={[pos.x, pos.y + 0.03, pos.z]} rotation={[0, rad(lacet), 0]} scale={[1, 0.12, 1]}>
		{A(t, tenue, {nom: "s" + (p.nom ?? ""), pos: V(0, 0.66 * ta, 0), lacet: 0, couche: true, plat: true, ombre: false, ampl: 0.5, ...p})}
	</group>;
};
/** Le vrai propriétaire plaqué sur un mur du fond (mur face à +z), pieds à la hauteur pos.y. */
export const Mur = (t: number, tenue: Tenue, pos: THREE.Vector3, p: Jeu = {}) =>
	<group position={pos.toArray()} scale={[1, 1, 0.12]}>{A(t, tenue, {nom: "m" + (p.nom ?? ""), pos: V(0, 0, 0.6), lacet: 0, plat: true, ombre: false, ampl: 0.5, ...p})}</group>;
/** Le vrai qui ressort du sol pendant que l'ombre s'y écrase (k de 0 à 1). */
export const Echange = (t: number, tenue: Tenue, pos: THREE.Vector3, lacet: number, k: number, nom: string) => {
	const e = doux(k);
	return (<>
		{e < 0.98 && Ombre(t, tenue, pos, lacet, {nom, yeux: "content"}, 1 - e)}
		{e > 0.3 && <group position={pos.toArray()} scale={[1, Math.max(0.02, (e - 0.3) / 0.7), 1]}>{A(t, tenue, {nom, pos: V(0, 0, 0), lacet, yeux: "surpris", bouche: "o", ouverts: true})}</group>}
		{e > 0.05 && e < 0.95 && <mesh position={[pos.x, 0.04, pos.z]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1.6 * (tenue.taille ?? 1), 28]} /><meshBasicMaterial color="#000000" transparent opacity={0.55 * Math.sin(e * Math.PI)} /></mesh>}
	</>);
};

// ---------------------------------------------------------------- objets et textures
export const ECRIT = "Outfit, Arial Black, sans-serif";
const coeurGeo = (() => {
	const s = new THREE.Shape();
	s.moveTo(0, 0.25); s.bezierCurveTo(0, 0.5, -0.5, 0.5, -0.5, 0.15); s.bezierCurveTo(-0.5, -0.15, 0, -0.3, 0, -0.55);
	s.bezierCurveTo(0, -0.3, 0.5, -0.15, 0.5, 0.15); s.bezierCurveTo(0.5, 0.5, 0, 0.5, 0, 0.25);
	const g = new THREE.ExtrudeGeometry(s, {depth: 0.22, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.07, bevelSegments: 3});
	g.center();
	return g;
})();
export const Coeur: React.FC<{pos: THREE.Vector3; s?: number; rot?: [number, number, number]; couleur?: string}> = ({pos, s = 0.5, rot = [0, 0, 0], couleur = "#e3a04a"}) =>
	<mesh geometry={coeurGeo} material={mat(couleur, 0.55)} position={pos.toArray()} rotation={rot} scale={s} castShadow />;
/** Horloge numérique (texte rouge sur fond noir). */
export const horloge = (h: string) => toile(`horloge-${h}`, 512, 260, (g) => {
	g.fillStyle = "#16151c"; g.beginPath(); g.roundRect(0, 0, 512, 260, 30); g.fill();
	g.fillStyle = "#ff3b3b"; g.shadowColor = "#ff3b3b"; g.shadowBlur = 22; g.font = `900 170px ${ECRIT}`; g.textAlign = "center"; g.textBaseline = "middle";
	g.fillText(h, 256, 140);
});
/** Écran de téléphone : l'ombre parfaite qui mange ses brocolis (« rec » = on filme, « video » = on regarde). */
export const telephone = (mode: "rec" | "video" | "appel") => toile(`tel-${mode}`, 300, 560, (g) => {
	g.fillStyle = "#1b1b22"; g.beginPath(); g.roundRect(0, 0, 300, 560, 40); g.fill();
	g.fillStyle = mode === "appel" ? "#2a3550" : "#f6f1e6"; g.beginPath(); g.roundRect(16, 40, 268, 480, 18); g.fill();
	if (mode === "appel") {
		g.fillStyle = "#ffffff"; g.textAlign = "center"; g.font = `900 34px ${ECRIT}`; g.fillText("APPEL EN COURS", 150, 150);
		g.font = `900 46px ${ECRIT}`; g.fillText("PARENTS", 150, 250); g.fillText("DE HUGO", 150, 305);
		g.fillStyle = "#3ecf6a"; g.beginPath(); g.arc(150, 430, 42, 0, 7); g.fill();
		return;
	}
	// l'ombre : tête et corps noirs, yeux blancs
	g.fillStyle = "#17151d"; g.beginPath(); g.roundRect(100, 150, 100, 92, 22); g.fill(); g.fillRect(90, 246, 120, 130); g.fillRect(96, 376, 44, 90); g.fillRect(160, 376, 44, 90);
	g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(128, 192, 9, 14, 0, 0, 7); g.ellipse(172, 192, 9, 14, 0, 0, 7); g.fill();
	g.strokeStyle = "#ffffff"; g.lineWidth = 5; g.beginPath(); g.arc(150, 212, 14, 0.2, Math.PI - 0.2); g.stroke();
	// brocoli
	g.fillStyle = "#3f9b3a"; for (const [x, y] of [[236, 300], [252, 284], [262, 306], [246, 316]]) {g.beginPath(); g.arc(x, y, 16, 0, 7); g.fill();}
	g.fillStyle = "#8bc970"; g.fillRect(242, 316, 10, 34);
	if (mode === "rec") {
		g.fillStyle = "#ff2b2b"; g.beginPath(); g.arc(46, 74, 12, 0, 7); g.fill();
		g.fillStyle = "#ff2b2b"; g.font = `900 30px ${ECRIT}`; g.textAlign = "left"; g.fillText("REC", 66, 85);
	} else {
		g.fillStyle = "rgba(0,0,0,0.35)"; g.beginPath(); g.arc(150, 300, 56, 0, 7); g.fill();
		g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(132, 268); g.lineTo(132, 332); g.lineTo(184, 300); g.closePath(); g.fill();
		g.fillStyle = "#ffffff"; g.font = `900 26px ${ECRIT}`; g.textAlign = "center"; g.fillText("brocolis.mp4  ♥ 47", 150, 500);
	}
});
/** Le prénom écrit au doigt dans la poussière du carrelage (n lettres visibles). */
const ecriture = (n: number) => toile(`ecriture-${n}`, 640, 280, (g) => {
	g.strokeStyle = "rgba(70,62,58,0.9)"; g.lineWidth = 26; g.lineCap = "round"; g.lineJoin = "round";
	const L: [number, number][][][] = [
		[[[40, 40], [40, 230], [120, 230]]],
		[[[160, 40], [160, 190], [200, 232], [250, 190], [250, 40]]],
		[[[380, 70], [340, 40], [300, 70], [292, 150], [300, 210], [340, 236], [382, 206]]],
		[[[420, 232], [462, 40], [504, 232]], [[436, 160], [490, 160]]],
		[[[612, 66], [580, 40], [540, 58], [544, 118], [600, 150], [610, 206], [570, 236], [532, 214]]],
	];
	L.slice(0, n).forEach((traits) => traits.forEach((tr) => {g.beginPath(); tr.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();}));
});
export const Telephone: React.FC<{pos: THREE.Vector3; rot: [number, number, number]; mode: "rec" | "video" | "appel"; s?: number}> = ({pos, rot, mode, s = 1}) =>
	<Plaque pos={pos.toArray() as [number, number, number]} rot={rot} l={0.62 * s} h={1.16 * s} tex={telephone(mode)} cle={`tel-${mode}`} ep={0.08} emis={0.7} />;
/** Étiquette « MERCI ! » qui saute au-dessus d'une tête. */
export const Bulle: React.FC<{pos: THREE.Vector3; t: number; t0: number; texte: string; rot?: number; couleur?: string}> = ({pos, t, t0, texte, rot = 0, couleur = "#ffffff"}) => {
	if (t < t0) return null;
	const s = Math.min(1, (t - t0) * 6) * (1 + 0.15 * Math.exp(-(t - t0) * 8));
	return <group scale={s} position={pos.toArray()}><Plaque pos={[0, 0, 0]} rot={[0, rot, 0]} l={2.2} h={0.9} tex={affiche([texte], couleur, "#1c1b22", 440, 180)} cle={`bulle-${texte}`} ep={0.08} /></group>;
};
/** Anneaux sur le carrelage, là où la main tape. */
export const Anneaux: React.FC<{pos: THREE.Vector3; t: number; periode?: number}> = ({pos, t, periode = 0.55}) => (
	<group position={[pos.x, 0.06, pos.z]} rotation={[-Math.PI / 2, 0, 0]}>
		{[0, 0.5].map((dec, i) => {const k = ((t / periode) + dec) % 1; return <mesh key={i} scale={0.3 + k * 1.3}><ringGeometry args={[0.85, 1, 32]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.85 * (1 - k)} toneMapped={false} /></mesh>;})}
	</group>
);
export const Givre: React.FC<{pos: THREE.Vector3; t: number}> = ({pos, t}) => (
	<group position={pos.toArray()}>
		{Array.from({length: 9}, (_, i) => {const a = i * 0.7 + t * 1.5, r = 0.4 + (i % 3) * 0.25;
			return <mesh key={i} position={[Math.cos(a) * r, Math.sin(a * 1.3) * 0.4 + (i % 2) * 0.2, Math.sin(a) * r]} rotation={[t * 2, i, 0]} scale={0.09}>
				<octahedronGeometry args={[1, 0]} /><meshStandardMaterial color="#e6f7ff" emissive="#bfeaff" emissiveIntensity={1.2} /></mesh>;})}
	</group>
);
export const Cartes: React.FC<{pos: THREE.Vector3}> = ({pos}) => (
	<group position={pos.toArray()}>
		{["#e8343a", "#2f7fe0", "#36b34a", "#f2c21b"].map((c, i) => <group key={i} position={[i * 0.55 - 0.8, 0.04 + i * 0.012, (i % 2) * 0.25]} rotation={[0, rad(-20 + i * 14), 0]}>
			<mesh geometry={rbox(0.7, 0.03, 1.05, 0.01)} material={mat(c, 0.5)} />
			<mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, rad(30)]} scale={[0.22, 0.38, 1]}><circleGeometry args={[1, 20]} /><meshBasicMaterial color="#ffffff" /></mesh>
		</group>)}
	</group>
);
export const Brocolis: React.FC<{pos: THREE.Vector3; n: number}> = ({pos, n}) => (
	<group position={pos.toArray()}>
		<mesh material={mat("#ffffff", 0.4)}><cylinderGeometry args={[0.75, 0.6, 0.1, 24]} /></mesh>
		{[[-0.3, 0.1], [0.25, -0.2], [0.1, 0.3], [-0.1, -0.3]].slice(0, n).map(([x, z], i) => <group key={i} position={[x, 0.12, z]}>
			<mesh material={mat("#8bc970", 0.7)} position={[0, 0.12, 0]}><cylinderGeometry args={[0.06, 0.08, 0.25, 8]} /></mesh>
			<mesh material={mat("#3f9b3a", 0.8)} position={[0, 0.32, 0]}><sphereGeometry args={[0.2, 12, 10]} /></mesh>
		</group>)}
	</group>
);
const Poubelle: React.FC<{pos: THREE.Vector3}> = ({pos}) => (
	<group position={pos.toArray()}>
		<mesh material={mat("#3f8f4f", 0.5)} position={[0, 1.2, 0]} castShadow receiveShadow><cylinderGeometry args={[0.9, 0.75, 2.4, 20, 1, true]} /></mesh>
		<mesh material={mat("#2c6b3a", 0.5)} position={[0, 0.02, 0]}><cylinderGeometry args={[0.75, 0.75, 0.04, 20]} /></mesh>
		{[[-0.3, 0.1, 20], [0.25, -0.2, -30], [0.0, 0.3, 60]].map(([x, z, r], i) => <Coeur key={i} pos={V(x, 2.25 + i * 0.08, z)} rot={[rad(-70), 0, rad(r)]} s={0.55} />)}
	</group>
);

// ---------------------------------------------------------------- le salon-cuisine (x = 900)
export const SALON: [number, number, number] = [900, 0, 0];
export const SA = (x: number, z: number, y = 0) => V(SALON[0] + x, y, z);
/** Point du salon en (x, y, z), pour les caméras. */
export const S3 = (x: number, y: number, z: number) => V(SALON[0] + x, y, z);
export const Salon: React.FC<{nuit?: boolean; heure?: string; lampe?: boolean}> = ({nuit, heure = "16:30", lampe = true}) => (
	<Piece origine={SALON} l={26} p={20} mur={papierPeint("#f6dcc0", "#efcfa9")} murCle="pp-salon" sol={carrelage("#f4f1ea", "#d9dde3")} solCle="sol-salon" fenetre={nuit ? "nuit" : "jour"}>
		{/* canapé */}
		<mesh geometry={rbox(7.5, 1.5, 2.8, 0.2)} material={mat("#5b7fd6", 0.9)} position={[-4, 0.75, -6.4]} castShadow receiveShadow />
		<mesh geometry={rbox(7.5, 2.6, 0.8, 0.2)} material={mat("#4c6fc4", 0.9)} position={[-4, 1.9, -7.7]} castShadow receiveShadow />
		{[-7.75, -0.25].map((x) => <mesh key={x} geometry={rbox(0.8, 2.2, 2.8, 0.2)} material={mat("#4c6fc4", 0.9)} position={[x, 1.1, -6.4]} castShadow receiveShadow />)}
		{/* table à manger */}
		<Table pos={[7, 0, -2]} l={4.4} p={2.8} h={2.6} couleur="#c99b68" />
		{/* cuisine */}
		<mesh geometry={rbox(7, 2.8, 2.2, 0.08)} material={mat("#e8ecf2", 0.4)} position={[9, 1.4, -8.8]} castShadow receiveShadow />
		<mesh geometry={rbox(7.2, 0.2, 2.4, 0.06)} material={mat("#a7b3c2", 0.3)} position={[9, 2.9, -8.8]} castShadow />
		<mesh geometry={rbox(2.2, 0.12, 1.4, 0.05)} material={mat("#6f7c8c", 0.2)} position={[8.4, 3.0, -8.6]} />
		<mesh material={mat("#c0c8d2", 0.3)} position={[8.4, 3.6, -9.5]}><cylinderGeometry args={[0.08, 0.08, 1.2, 8]} /></mesh>
		<Plaque pos={[9, 6.4, -9.85]} l={4.2} h={1.6} tex={affiche(["CUISINE"], "#ffffff", "#3f8f4f", 520, 200)} cle="cuisine" ep={0.06} />
		{/* lampe sur pied et sa flaque de lumière */}
		<group position={[-9, 0, 1]}>
			<mesh material={mat("#3a3f4a", 0.4)} position={[0, 0.1, 0]}><cylinderGeometry args={[0.6, 0.7, 0.2, 18]} /></mesh>
			<mesh material={mat("#3a3f4a", 0.4)} position={[0, 2.6, 0]}><cylinderGeometry args={[0.08, 0.08, 5, 8]} /></mesh>
			<mesh material={lampe ? mat("#fff2c8", 0.6, 1.4) : mat("#bdb6a4", 0.7)} position={[0, 5.3, 0]}><cylinderGeometry args={[0.55, 1.0, 1.0, 20, 1, true]} /></mesh>
			{lampe && <pointLight color="#ffd58a" intensity={nuit ? 50 : 25} distance={14} decay={1.4} position={[0, 4.6, 0]} />}
			{lampe && <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[2.8, 40]} /><meshBasicMaterial color="#fff0b8" transparent opacity={0.45} toneMapped={false} /></mesh>}
		</group>
		{/* horloge et cadre */}
		<Plaque pos={[0, 7.8, -9.88]} l={3.4} h={1.75} tex={horloge(heure)} cle={`horloge-${heure}`} ep={0.12} emis={0.6} />
		<Plaque pos={[-4, 6.2, -9.9]} l={3.2} h={2.0} tex={affiche(["♥", "FAMILLE"], "#ffd23a", "#c0453a", 500, 320)} cle="famille" ep={0.08} />
		{nuit && <pointLight color="#ffd9a0" intensity={30} distance={30} decay={1.2} position={[0, 9, 2]} />}
		<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 20]} receiveShadow material={matT("sol-salon", carrelage("#f4f1ea", "#d9dde3"), 0.8)}><planeGeometry args={[80, 40]} /></mesh>
		<mesh position={[0, 16.5, -10]} material={matT("pp-salon", papierPeint("#f6dcc0", "#efcfa9"), 0.95)}><planeGeometry args={[40, 11]} /></mesh>
	</Piece>
);
export const P_MAMAN = SA(-5.6, -6.3), P_PAPA = SA(-2.4, -6.3);
export const ASSIS = {jambeD: -90, jambeG: -90} as const;

// ---------------------------------------------------------------- repères
type Lieu = "place" | "place_nuit" | "chambre" | "classe" | "salon" | "salon_nuit";
type Plan = {t: number; lieu: Lieu; cam: (d: number, k: number, t: number) => Cam; jeu: (t: number, d: number, k: number) => React.ReactNode; filtre?: "nuit"; r?: number; heure?: string; tableau?: string[]};
// place : devant le collège (caméras à z ≤ -10,8, derrière les fanions de la place)
const PC = (x: number, z: number) => V(x, 0, z);
const BB = BOULANGERIE;
const P_HUGO = CL(-4.0, -6.6), P_PROF = CL(-0.2, -7.0);
// salon : Clémence plate au milieu, l'ombre debout à sa gauche, Lucas à droite
const S_CLEM_SOL = SA(0.4, 6.2), S_OMBRE = SA(3.4, 2.6), S_LUCAS = SA(-2.6, 3.2);
const ECRIT_POS = S_CLEM_SOL.clone().add(V(-2.9, 0.05, -4.3));
export const TETE_SOL = (p: THREE.Vector3, ta = 0.8) => p.clone().add(V(0, 0.05, -4.3 * ta));
// la ville la nuit : sur la route, quatre échanges
const NUIT = [[BOULANGER, V(-2.6, 0, 40)], [PRINCIPAL, V(2.6, 0, 40)], [HUGO, V(-3.6, 0, 34)], [PAPI, V(3.6, 0, 34)]] as const;

const PLANS: Plan[] = [
	// 0 — la règle : des ombres qui marchent, leurs propriétaires collés au sol
	{t: 0, lieu: "place", r: 1, cam: (d, k) => glisse(C(V(0.4, 9.8, -10.8), V(0, 2.6, -19.4), 54, 1), C(V(0.4, 9.2, -11.0), V(0, 2.8, -19.4), 52, 1), k),
		jeu: (t) => (<>
			{Ombre(t, KIDS[1], PC(-2.6 + t * 0.9, -21.6), 90, {nom: "k1", a: marche(t), yeux: "content", bouche: "sourire"})}
			{Ombre(t, KIDS[4], PC(2.8 - t * 0.7, -22.4), -90, {nom: "k4", a: marche(t + 0.5), yeux: "content", bouche: "sourire"})}
			{Sol(t, KIDS[1], PC(-1.7, -14.4), 0, {nom: "k1", yeux: "choque", bouche: "grand_o", ouverts: true, a: {brasD: [0, 20], brasG: [0, 20]}})}
			{Sol(t, KIDS[4], PC(1.9, -14.0), 0, {nom: "k4", yeux: "colere", bouche: "colere", a: {brasD: [0, 20], brasG: [0, 20]}})}
		</>)},
	// 1 — un garçon : son ombre marche vers nous, lui reste par terre
	{t: 1.49, lieu: "place", r: 1, cam: (d, k) => glisse(C(V(0.8, 5.6, -10.9), V(0, 2.6, -19), 44, 2), C(V(0.8, 5.2, -11.2), V(0, 2.8, -18.6), 42, 2), k),
		jeu: (t, d) => (<>
			{Ombre(t, KIDS[0], PC(-0.6, -20 + d * 1.2), 0, {nom: "k0", a: marche(t), yeux: "content", bouche: "sourire"})}
			{Sol(t, KIDS[0], PC(2.2, -18.6), 20, {nom: "k0", yeux: "choque", bouche: "grand_o", ouverts: true})}
		</>)},
	// 2 — c'est toi qui restes collé par terre
	{t: 2.66, lieu: "place", r: 1, cam: (d, k) => {const h = TETE_SOL(PC(1.5, -15), 1); return glisse(C(h.clone().add(V(0, 7.6, 2.4)), h.clone().add(V(0, 0, 1.4)), 42, 1), C(h.clone().add(V(0, 6.6, 2.2)), h.clone().add(V(0, 0, 1.3)), 40, 1), k);},
		jeu: (t) => Sol(t, KIDS[0], PC(1.5, -15), 0, {nom: "k0", yeux: "choque", bouche: "grand_o", ouverts: true, a: {brasD: [0, 25], brasG: [0, 25]}})},
	// 3 — tout plat (vu au ras du sol)
	{t: 4.69, lieu: "place", r: 1, cam: () => C(PC(4.6, -12.6).setY(2.2), PC(1.4, -17.6).setY(0.1), 40, 2),
		jeu: (t) => Sol(t, KIDS[0], PC(1.5, -15), 0, {nom: "k0", yeux: "triste", bouche: "vague", a: {brasD: [0, 25], brasG: [0, 25]}})},
	// 4 — et tu regardes (son ombre debout à côté de lui)
	{t: 5.33, lieu: "place", r: 1, cam: (d, k) => glisse(C(PC(0.6, -11.0).setY(10.5), PC(0.2, -18.0).setY(1.4), 48, 1), C(PC(0.6, -11.2).setY(9.8), PC(0.2, -18.2).setY(1.6), 46, 1), k),
		jeu: (t) => (<>
			{Sol(t, KIDS[0], PC(1.5, -15), 0, {nom: "k0", yeux: "blase", bouche: "ligne", regard: "gauche", a: {brasD: [0, 25], brasG: [0, 25]}})}
			{Ombre(t, KIDS[0], PC(-1.6, -20.6), 30, {nom: "k0", yeux: "content", bouche: "grand_sourire"})}
		</>)},
	// 5 — à minuit, elle te rend ton corps
	{t: 6.34, lieu: "place_nuit", filtre: "nuit", r: 1, cam: (d, k) => glisse(C(V(0.6, 5.8, -10.9), V(0, 2.4, -18.6), 44, 1), C(V(0.6, 5.4, -11.4), V(0, 2.6, -18.6), 42, 1), k),
		jeu: (t, d) => Echange(t, KIDS[0], PC(0, -18.6), 0, k01(d, 0.2, 1.2), "k0")},
	// 6 — sauf si quelqu'un de ta famille la préfère
	{t: 7.84, lieu: "place", r: 1, cam: (d, k) => glisse(C(V(0, 8.8, -10.9), V(0, 2.4, -18.0), 50, 1), C(V(0, 8.2, -11.2), V(0, 2.6, -18.0), 48, 1), k),
		jeu: (t) => (<>
			{A(t, DAME, {nom: "dame", pos: PC(-1.8, -19.4), lacet: 40, yeux: "amoureux", bouche: "grand_sourire", ouverts: true})}
			{Ombre(t, KIDS[2], PC(1.4, -19.6), -35, {nom: "k2", yeux: "content", bouche: "sourire"})}
			{Sol(t, KIDS[2], PC(0.2, -14.4), 0, {nom: "k2", yeux: "choque", bouche: "grand_o", ouverts: true, a: {brasD: [0, 30], brasG: [0, 30]}})}
		</>)},
	// 7 — l'ombre du boulanger a fait des croissants en forme de cœur
	{t: 9.79, lieu: "place", r: 1, cam: (d, k) => {const m = gauche(BB, 60, -1.2); return glisse(C(m.clone().add(dir(100).multiplyScalar(12.0)).add(V(0, 5.6, 0)), m.clone().add(V(0, 2.4, 0)), 46, 1), C(m.clone().add(dir(100).multiplyScalar(11.0)).add(V(0, 5.2, 0)), m.clone().add(V(0, 2.6, 0)), 44, 1), k);},
		jeu: (t) => (<>
			{Ombre(t, BOULANGER, BB, 60, {nom: "bo", yeux: "content", bouche: "grand_sourire", a: {brasD: [72, 4], brasG: [72, 4]}})}
			<mesh geometry={rbox(2.6, 0.12, 1.5, 0.05)} material={mat("#b8bec8", 0.3)} position={devant(BB, 60, 1.75, 3.7).toArray()} rotation={[0, rad(60), 0]} castShadow />
			{[-0.75, 0, 0.75].map((x, i) => <Coeur key={i} pos={gauche(devant(BB, 60, 1.75, 3.98), 60, x)} rot={[rad(-80), 0, rad(60)]} s={0.62} />)}
			{Sol(t, BOULANGER, gauche(BB, 60, -3.6).add(dir(60).multiplyScalar(3.2)), 60, {nom: "bo", yeux: "choque", bouche: "grand_o", ouverts: true})}
		</>)},
	// 8 — les cœurs, de près
	{t: 11.38, lieu: "place", r: 1, cam: (d, k) => {const c = devant(BB, 60, 1.75, 3.9); return glisse(C(c.clone().add(dir(80).multiplyScalar(3.4)).add(V(0, 2.2, 0)), c, 38, 3), C(c.clone().add(dir(80).multiplyScalar(2.9)).add(V(0, 1.9, 0)), c, 36, 3), k);},
		jeu: (t) => (<>
			{Ombre(t, BOULANGER, BB, 60, {nom: "bo", yeux: "content", bouche: "grand_sourire", a: {brasD: [72, 4], brasG: [72, 4]}})}
			<mesh geometry={rbox(2.6, 0.12, 1.5, 0.05)} material={mat("#b8bec8", 0.3)} position={devant(BB, 60, 1.75, 3.7).toArray()} rotation={[0, rad(60), 0]} castShadow />
			{[-0.75, 0, 0.75].map((x, i) => <Coeur key={i} pos={gauche(devant(BB, 60, 1.75, 3.98), 60, x)} rot={[rad(-80), 0, rad(60)]} s={0.62} />)}
		</>)},
	// 9 — il les a jetés le lendemain
	{t: 12.05, lieu: "place", r: 1, cam: (d, k) => {const m = gauche(BB, 60, -1.4); return glisse(C(m.clone().add(dir(100).multiplyScalar(11.0)).add(V(0, 5.4, 0)), m.clone().add(V(0, 2.8, 0)), 44, 1), C(m.clone().add(dir(100).multiplyScalar(10.2)).add(V(0, 5.2, 0)), m.clone().add(V(0, 3.0, 0)), 42, 1), k);},
		jeu: (t, d) => (<>
			{A(t, BOULANGER, {nom: "bo", pos: BB, lacet: 95, yeux: "blase", bouche: "ligne", regard: "gauche"})}
			<Poubelle pos={gauche(BB, 60, -2.8)} />
			<Coeur pos={gauche(BB, 60, -2.8).add(V(0, lerp(5, 2.5, k01(d, 0, 0.6)), 0))} rot={[t * 3, t * 2, 0]} s={0.55} />
		</>)},
	// 10 — l'ombre du principal a annulé tous les contrôles
	{t: 13.37, lieu: "classe", tableau: ["CONTRÔLES :", "ANNULÉS !"], r: 1, cam: (d, k) => glisse(C(CL(-3.4, 2.6, 7.6), CL(-4.2, -8, 4.2), 50, 1), C(CL(-3.4, 1.6, 7.2), CL(-4.2, -8, 4.4), 48, 1), k),
		jeu: (t) => (<>
			{Ombre(t, PRINCIPAL, CL(-2.6, -8.2), 10, {nom: "pr", yeux: "content", bouche: "grand_sourire", energie: bla(t, 13.4, 14.9)})}
			{Mur(t, PRINCIPAL, CL(-7.4, -10.95, 0.6), {nom: "pr", yeux: "choque", bouche: "grand_o", ouverts: true})}
		</>)},
	// 11 — la classe en délire
	{t: 14.9, lieu: "classe", r: 1, cam: (d, k) => glisse(C(CL(0, -9.6, 9.6), CL(0, 2.2, 1.2), 50, 1), C(CL(0, -9.8, 9.2), CL(0, 2.2, 1.4), 48, 1), k),
		jeu: (t) => (<>{[[-6, 1.8], [-2, 2.6], [2.4, 1.6], [6.2, 2.4]].map(([x, z], i) => A(t, KIDS[[0, 3, 5, 7][i]], {nom: "cl" + i, pos: CL(x, z), lacet: 180 + (i - 1.5) * 8, yeux: "rire", bouche: "rire", a: {buste: [-10, 0]}, ampl: 1.6}))}</>)},
	// 12 — le lendemain, il s'est collé deux heures
	{t: 15.39, lieu: "classe", tableau: ["RETENUE", "M. LE PRINCIPAL : 2 H"], r: 1, cam: (d, k) => glisse(C(CL(-1.2, 5.6, 7.2), CL(-1.4, -8, 3.8), 50, 1), C(CL(-1.4, 4.6, 7.0), CL(-1.4, -8, 3.8), 48, 1), k),
		jeu: (t) => (<>
			<Chaise pos={[CLASSE[0] - 3.2, 0, -8.4]} rot={0} couleur="#4fb3ff" />
			{A(t, PRINCIPAL, {nom: "pr", pos: CL(-3.2, -8.6, 0.2), lacet: 0, yeux: "blase", bouche: "ligne", a: ASSIS})}
		</>)},
	// 13 — l'ombre de Papi a fait la vaisselle
	{t: 17.26, lieu: "salon", r: 1, cam: (d, k) => glisse(C(S3(11.6, 7.4, 4.2), S3(8.2, 2.6, -6.0), 50, 1), C(S3(11.4, 7.0, 3.6), S3(8.2, 2.7, -6.0), 48, 1), k),
		jeu: (t) => (<>
			{Ombre(t, PAPI, SA(8.4, -6.6), 180, {nom: "pa", a: {brasD: [14 + Math.sin(t * 9) * 5, 0], brasG: [14 - Math.sin(t * 9) * 5, 0]}})}
			{[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={SA(7.6 + (i % 3) * 0.5, -8.3 + (i % 2) * 0.3, 3.2 + ((t * 0.6 + i * 0.3) % 1) * 1.4).toArray()} scale={0.24 + (i % 2) * 0.1}><sphereGeometry args={[1, 12, 10]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.85} roughness={0.2} /></mesh>)}
			{A(t, MAMIE, {nom: "ma", pos: SA(5.0, -5.8), lacet: 90, yeux: "amoureux", bouche: "grand_sourire", ouverts: true})}
			{Sol(t, PAPI, SA(10.8, 2.2), -10, {nom: "pa", yeux: "choque", bouche: "grand_o", ouverts: true})}
		</>)},
	// 14 — à minuit, Mamie a hésité
	{t: 18.79, lieu: "salon_nuit", heure: "00:00", r: 1.3, cam: (d, k) => glisse(face(SA(3.8, -3.2), 20, 3.6, 0.4, 0, 40, 3), face(SA(3.8, -3.2), 20, 3.1, 0.4, 0, 38, 3), k),
		jeu: (t) => A(t, MAMIE, {nom: "ma", pos: SA(3.8, -3.2), lacet: 20, yeux: "gene", bouche: "vague", regard: Math.sin(t * 2.4) > 0 ? "gauche" : "droite", a: {cou: [0, Math.sin(t * 2.4) * 18, 0]}})},
	// 15 — longtemps (l'horloge a tourné)
	{t: 20.29, lieu: "salon_nuit", heure: "00:47", r: 1, cam: () => C(S3(4.0, 9.6, 12.0), S3(4.2, 1.8, -2.0), 46, 1),
		jeu: (t) => (<>
			{A(t, MAMIE, {nom: "ma", pos: SA(3.8, -3.2), lacet: 0, yeux: "gene", bouche: "vague", regard: "droite"})}
			{Ombre(t, PAPI, SA(7.2, -3.6), -30, {nom: "pa", yeux: "content", bouche: "sourire"})}
			{Sol(t, PAPI, SA(1.6, 2.2), 0, {nom: "pa", yeux: "peur", bouche: "dents", ouverts: true})}
		</>)},
	// 16 — l'ombre de Hugo a dit merci
	{t: 21.25, lieu: "classe", r: 1, cam: (d, k) => glisse(C(CL(-2.1, 8.6, 7.4), CL(-2.1, -6.2, 2.6), 50, 1), C(CL(-2.1, 7.8, 7.2), CL(-2.1, -6.2, 2.8), 48, 1), k),
		jeu: (t) => (<>
			{Ombre(t, HUGO, P_HUGO, 45, {nom: "hu", energie: bla(t, 22.0, 22.5), a: {buste: [t > 22.0 && t < 22.6 ? 22 : 0, 0]}})}
			{A(t, PROF, {nom: "prof", pos: P_PROF, lacet: -45, yeux: "surpris", bouche: "o", ouverts: true})}
			<Bulle pos={tete(P_HUGO).add(V(0.6, 1.5, 0))} t={t} t0={22.11} texte="MERCI !" />
			{Sol(t, HUGO, CL(-3.0, -1.6), 0, {nom: "hu", yeux: "choque", bouche: "grand_o", ouverts: true})}
		</>)},
	// 17 — trois fois
	{t: 22.72, lieu: "classe", r: 1, cam: () => {const h = tete(P_HUGO); return C(h.clone().add(dir(75).multiplyScalar(8.4)).add(V(0, 1.8, 0)), h.clone().add(V(0, 1.4, 0)), 48, 1);},
		jeu: (t) => (<>
			{Ombre(t, HUGO, P_HUGO, 75, {nom: "hu", energie: bla(t, 22.72, 23.3), a: {buste: [Math.sin(t * 9) > 0 ? 18 : 0, 0]}})}
			<Bulle pos={tete(P_HUGO).add(V(0.2, 1.3, 0))} t={t} t0={22.72} texte="MERCI !" rot={75} />
			<Bulle pos={tete(P_HUGO).add(V(0.2, 2.3, 0))} t={t} t0={22.9} texte="MERCI !" rot={75} couleur="#ffe36b" />
			<Bulle pos={tete(P_HUGO).add(V(0.2, 3.3, 0))} t={t} t0={23.1} texte="MERCI !" rot={75} couleur="#9fe0ff" />
		</>)},
	// 18 — le prof a appelé ses parents
	{t: 23.37, lieu: "classe", r: 1, cam: (d, k) => glisse(C(CL(5.5, -2.6, 4.6), CL(5.5, -7.2, 3.8), 40, 4), C(CL(5.5, -3.2, 4.4), CL(5.5, -7.2, 3.8), 38, 4), k),
		jeu: (t) => (<>
			<Telephone pos={CL(5.5, -6.6, 3.5)} rot={[-12, 0, 0]} mode="appel" s={1.3} />
			{A(t, PROF, {nom: "prof", pos: CL(6.8, -9.4), lacet: 0, yeux: "gene", bouche: "a", energie: bla(t, 23.4, 25.0), taille: 1.08})}
		</>)},
	// 19 — moi, c'est Lucas
	{t: 25.03, lieu: "chambre", r: 1.3, cam: (d, k) => glisse(face(CH(-1, 3), 0, 3.6, 0.3, -0.8, 40, 3), face(CH(-1, 3), 0, 3.1, 0.3, -0.6, 38, 3), k),
		jeu: (t) => A(t, LUCAS, {nom: "lucas", pos: CH(-1, 3), lacet: 0, yeux: "content", bouche: "sourire", energie: energie("lucas", t)})},
	// 20 — mon ombre a rangé ma chambre
	{t: 26.23, lieu: "chambre", r: 1, cam: (d, k) => glisse(C(CH(0, 13.5, 8.6), CH(0, -1, 2.4), 46, 1), C(CH(0, 12.4, 8.2), CH(0, -1, 2.6), 44, 1), k),
		jeu: (t) => (<>
			{Ombre(t, LUCAS, CH(1.4, -0.4), -10, {nom: "lu", yeux: "content", bouche: "grand_sourire"})}
			{Sol(t, LUCAS, CH(-1.4, 6.6), 0, {nom: "lu", yeux: "blase", bouche: "ligne"})}
			{[0, 1, 2].map((i) => <mesh key={i} geometry={rbox(1.6, 0.5, 1.2, 0.05)} material={mat(["#ff8fb1", "#7b61e8", "#ffd23a"][i], 0.6)} position={CH(-2.6, -7.0, 2.85 + i * 0.52).toArray()} castShadow />)}
		</>)},
	// 21 — ma mère a pleuré
	{t: 27.57, lieu: "chambre", r: 1.3, cam: (d, k) => glisse(face(CH(2, 3), -10, 3.6, 0.3, 0.6, 40, 3, 1.04), face(CH(2, 3), -10, 3.0, 0.3, 0.4, 38, 3, 1.04), k),
		jeu: (t) => A(t, MAMAN, {nom: "maman", pos: CH(2, 3), lacet: -10, yeux: "pleure", bouche: "grand_sourire", ouverts: true})},
	// 22 — cette année, c'était le jour de Clémence
	{t: 28.71, lieu: "chambre", r: 1.3, cam: (d, k) => glisse(face(CH(1.2, 3), 0, 3.0, 0.2, 0.6, 38, 3, 0.8), face(CH(1.2, 3), 0, 2.6, 0.2, 0.4, 36, 3, 0.8), k),
		jeu: (t) => A(t, CLEMENCE, {nom: "clemence", pos: CH(1.2, 3), lacet: 0, yeux: "content", bouche: "grand_sourire"})},
	// 23 — ma petite sœur, sept ans
	{t: 30.54, lieu: "chambre", r: 1, cam: (d, k) => glisse(C(CH(0, 13, 4.6), CH(0, 2.6, 3.2), 42, 2), C(CH(0, 12, 4.5), CH(0, 2.6, 3.2), 40, 2), k),
		jeu: (t) => (<>
			{A(t, LUCAS, {nom: "lucas", pos: CH(-1.6, 2.4), lacet: 10, yeux: "content", bouche: "sourire"})}
			{A(t, CLEMENCE, {nom: "clemence", pos: CH(1.5, 2.8), lacet: -15, yeux: "content", bouche: "grand_sourire"})}
		</>)},
	// 24 — le matin, elle s'est retrouvée collée au sol de sa chambre
	{t: 32.2, lieu: "chambre", r: 1, cam: (d, k) => {const h = TETE_SOL(CH(0, 5.6)); return glisse(C(h.clone().add(V(0, 8.4, 3.2)), h.clone().add(V(0, 0, 1.6)), 42, 1), C(h.clone().add(V(0, 7.2, 2.8)), h.clone().add(V(0, 0, 1.5)), 40, 1), k);},
		jeu: (t) => Sol(t, CLEMENCE, CH(0, 5.6), 0, {nom: "cl", yeux: "choque", bouche: "grand_o", ouverts: true, a: {brasD: [0, 30], brasG: [0, 30]}})},
	// 25 — toute plate (au ras du sol)
	{t: 34.53, lieu: "chambre", r: 1, cam: () => C(CH(3.4, 3.4, 1.3), CH(-0.2, 1.6, 0.15), 40, 2),
		jeu: (t) => Sol(t, CLEMENCE, CH(0, 5.6), 0, {nom: "cl", yeux: "triste", bouche: "vague", a: {brasD: [0, 30], brasG: [0, 30]}})},
	// 26 — et son ombre s'est levée
	{t: 35.38, lieu: "chambre", r: 1, cam: (d, k) => glisse(C(CH(0.6, 11.4, 7.2), CH(1.0, 2.6, 1.8), 44, 1), C(CH(0.6, 10.6, 6.6), CH(1.0, 2.6, 2.2), 42, 1), k),
		jeu: (t, d) => (<>
			{Sol(t, CLEMENCE, CH(-0.6, 6.0), 0, {nom: "cl", yeux: "peur", bouche: "grand_o", ouverts: true, a: {brasD: [0, 30], brasG: [0, 30]}})}
			{Ombre(t, CLEMENCE, CH(2.2, 3.4), -15, {nom: "cl", yeux: "neutre", bouche: "ferme"}, doux(k01(d, 0.05, 1.0)))}
		</>)},
	// 27 — elle était parfaite
	{t: 36.69, lieu: "chambre", r: 1.3, cam: (d, k) => glisse(face(CH(2.2, 3.4), -15, 3.0, 0.2, 0, 38, 3, 0.8), face(CH(2.2, 3.4), -15, 2.5, 0.2, 0, 36, 3, 0.8), k),
		jeu: (t) => Ombre(t, CLEMENCE, CH(2.2, 3.4), -15, {nom: "cl", bouche: "grand_sourire"})},
	// 28 — elle a mangé ses brocolis
	{t: 37.86, lieu: "salon", r: 1, cam: (d, k) => glisse(C(S3(6.0, 6.6, 6.4), S3(7.0, 3.0, -3.0), 44, 2), C(S3(6.2, 6.2, 5.6), S3(7.0, 3.1, -3.0), 42, 2), k),
		jeu: (t, d) => (<>
			{Ombre(t, CLEMENCE, SA(6.6, -4.4), 0, {nom: "cl", bouche: d > 0.5 ? "grand_sourire" : "ferme", energie: d < 0.5 ? 0.4 : 0})}
			<Brocolis pos={SA(6.6, -2.6, 2.78)} n={d < 0.4 ? 4 : d < 0.8 ? 2 : 1} />
			{A(t, MAMAN, {nom: "maman", pos: SA(10.4, -1.8), lacet: -110, yeux: "amoureux", bouche: "grand_sourire", ouverts: true})}
		</>)},
	// 29 — elle a dit bonjour à la voisine (devant la boulangerie, caméra côté rue)
	{t: 38.99, lieu: "place", r: 1, cam: (d, k) => {const m = gauche(BB, 60, -1.2); return glisse(C(m.clone().add(dir(100).multiplyScalar(11.4)).add(V(0, 5.2, 0)), m.clone().add(V(0, 2.4, 0)), 46, 1), C(m.clone().add(dir(100).multiplyScalar(10.6)).add(V(0, 5.0, 0)), m.clone().add(V(0, 2.6, 0)), 44, 1), k);},
		jeu: (t, d) => {const m = gauche(BB, 60, -1.2); return (<>
			{Ombre(t, CLEMENCE, gauche(m, 100, -1.9), 140, {nom: "cl", bouche: "grand_sourire", a: {buste: [lerp(0, 24, Math.sin(Math.min(1, d / 0.9) * Math.PI)), 0]}})}
			{A(t, DAME, {nom: "dame", pos: gauche(m, 100, 1.9), lacet: 60, yeux: "surpris", bouche: "grand_sourire", ouverts: true})}
		</>);}},
	// 30 — elle m'a fait un bisou sans que je demande
	{t: 40.32, lieu: "salon", r: 1, cam: (d, k) => glisse(C(S3(-0.8, 4.6, 12.6), S3(-0.8, 3.2, 2.6), 42, 2), C(S3(-0.8, 4.4, 11.6), S3(-0.8, 3.3, 2.6), 40, 2), k),
		jeu: (t, d) => (<>
			{A(t, LUCAS, {nom: "lucas", pos: SA(-2.0, 2.6), lacet: 20, yeux: d > 0.6 ? "surpris" : "neutre", bouche: d > 0.6 ? "o" : "ferme", ouverts: true})}
			{Ombre(t, CLEMENCE, SA(0.4, 2.4), -70, {nom: "cl", a: {buste: [d > 0.3 && d < 1.0 ? 14 : 0, 0]}})}
			{d > 0.6 && <Coeur pos={SA(-1.0, 2.8, 5.2 + (d - 0.6) * 0.8)} s={0.5} couleur="#ff4d7a" />}
		</>)},
	// 31 — maman l'a filmée toute la journée (vue de ses yeux : l'écran qui filme)
	{t: 42.12, lieu: "salon", r: 1, cam: (d, k) => glisse(C(S3(-2.8, 4.8, 2.6), S3(3.6, 3.0, 1.6), 44, 0), C(S3(-2.6, 4.7, 2.5), S3(3.6, 3.1, 1.6), 42, 0), k),
		jeu: (t) => (<>
			<Telephone pos={S3(-0.9, 3.7, 2.45)} rot={[0, -90, 0]} mode="rec" s={0.9} />
			{Ombre(t, CLEMENCE, SA(3.6, 1.4), -95, {nom: "cl", bouche: "grand_sourire"})}
		</>)},
	// 32 — papa a dit : enfin une enfant calme
	{t: 43.68, lieu: "salon", r: 1.3, cam: (d, k) => glisse(face(P_PAPA, 0, 3.8, 0.4, -0.4, 40, 3, 1.1, 1.0), face(P_PAPA, 0, 3.2, 0.4, -0.3, 38, 3, 1.1, 1.0), k),
		jeu: (t) => (<>
			{A(t, PAPA, {nom: "papa", pos: P_PAPA, lacet: 0, yeux: "content", bouche: "sourire", energie: bla(t, 43.9, 45.1), a: ASSIS})}
			{A(t, MAMAN, {nom: "maman", pos: P_MAMAN, lacet: 0, yeux: "content", bouche: "sourire", a: ASSIS})}
		</>)},
	// 33 — par terre, la vraie Clémence me suivait partout
	{t: 45.54, lieu: "salon", r: 1, cam: (d) => C(S3(-3.0 + d * 1.6, 7.0, 13.6), S3(-3.3 + d * 1.6, 1.4, 2.0), 48, 1),
		jeu: (t, d) => (<>
			{A(t, LUCAS, {nom: "lucas", pos: SA(-1.0 + d * 1.6, 2.0), lacet: 90, yeux: "neutre", bouche: "ferme", a: marche(t, 18)})}
			{Sol(t, CLEMENCE, SA(-5.8 + d * 1.6, 2.0), -90, {nom: "cl", yeux: "triste", bouche: "ligne", a: {brasD: [0, 15], brasG: [0, 15]}})}
		</>)},
	// 34 — plate
	{t: 47.55, lieu: "salon", r: 1, cam: () => {const h = TETE_SOL(SA(0.4, 5.6)); return C(h.clone().add(V(0, 5.8, 2.2)), h.clone().add(V(0, 0, 0.9)), 38, 1);},
		jeu: (t) => Sol(t, CLEMENCE, SA(0.4, 5.6), 0, {nom: "cl", yeux: "triste", bouche: "triste", regard: "haut", a: {brasD: [0, 25], brasG: [0, 25]}})},
	// 35 — sur les murs
	{t: 48.21, lieu: "salon", r: 1, cam: () => C(S3(2.6, 4.6, 4.0), S3(2.6, 3.4, -9.2), 46, 1),
		jeu: (t) => (<>
			{Mur(t, CLEMENCE, SA(4.4, -9.94, 1.2), {nom: "cl", yeux: "triste", bouche: "ligne", regard: "gauche"})}
			{A(t, LUCAS, {nom: "lucas", pos: SA(1.2, -7.0), lacet: 15, yeux: "neutre", bouche: "ferme"})}
		</>)},
	// 36 — sous les tables
	{t: 48.9, lieu: "salon", r: 1, cam: () => C(S3(6.4, 1.6, 6.4), S3(7.0, 0.6, -2.0), 44, 1),
		jeu: (t) => (<>
			{Sol(t, CLEMENCE, SA(9.0, -2.0), 90, {nom: "cl", yeux: "triste", bouche: "ligne", regard: "droite"})}
			{A(t, LUCAS, {nom: "lucas", pos: SA(3.2, 0.2), lacet: 70, yeux: "neutre", bouche: "ferme"})}
		</>)},
	// 37 — elle tapait sur le carrelage
	{t: 49.8, lieu: "salon", r: 1, cam: (d, k) => {const h = TETE_SOL(S_CLEM_SOL); return glisse(C(h.clone().add(V(-1.0, 7.4, 3.0)), h.clone().add(V(-1.0, 0, 1.6)), 44, 1), C(h.clone().add(V(-1.0, 6.6, 2.7)), h.clone().add(V(-1.0, 0, 1.5)), 42, 1), k);},
		jeu: (t) => (<>
			{Sol(t, CLEMENCE, S_CLEM_SOL, 0, {nom: "cl", yeux: "colere", bouche: "dents", ouverts: true, a: {brasD: [0, 55 + Math.abs(Math.sin(t * 5.7)) * 25], brasG: [0, 25]}})}
			<Anneaux pos={S_CLEM_SOL.clone().add(V(-2.3, 0, -2.2))} t={t} />
		</>)},
	// 38 — je croyais qu'elle jouait
	{t: 51.02, lieu: "salon", r: 1.3, cam: (d, k) => glisse(face(SA(-2.4, 2.8), 30, 3.8, -0.6, 0, 40, 3), face(SA(-2.4, 2.8), 30, 3.2, -0.6, 0, 38, 3), k),
		jeu: (t) => A(t, LUCAS, {nom: "lucas", pos: SA(-2.4, 2.8), lacet: 30, yeux: "content", bouche: "sourire", regard: "bas", a: {cou: [12, 0, 0]}})},
	// 39 — l'ombre, elle, évitait toutes les lampes
	{t: 52.31, lieu: "salon_nuit", heure: "21:10", r: 1, cam: (d, k) => glisse(C(S3(-7.4, 10.4, 12.6), S3(-8.8, 1.2, 1.4), 50, 1), C(S3(-7.4, 9.8, 12.0), S3(-8.8, 1.4, 1.4), 48, 1), k),
		jeu: (t, d) => {const a = rad(lerp(-70, 50, k01(d, 0, 2.0))), p = SA(-9 + Math.sin(a) * 3.8, 1 + Math.cos(a) * 3.8);
			return Ombre(t, CLEMENCE, p, THREE.MathUtils.radToDeg(a) + 90, {nom: "cl", a: marche(t, 18)});}},
	// 40 — à minuit moins cinq, toute la famille attendait dans le salon
	{t: 54.4, lieu: "salon_nuit", heure: "23:55", r: 1, cam: (d, k) => glisse(C(S3(0.4, 11.4, 19.4), S3(0.2, 2.4, -2.4), 48, 1), C(S3(0.4, 10.6, 18.2), S3(0.2, 2.6, -2.4), 46, 1), k),
		jeu: (t) => (<>
			{A(t, MAMAN, {nom: "maman", pos: P_MAMAN, lacet: 0, yeux: "neutre", bouche: "ferme", a: ASSIS})}
			{A(t, PAPA, {nom: "papa", pos: P_PAPA, lacet: 0, yeux: "neutre", bouche: "ferme", a: ASSIS})}
			{A(t, LUCAS, {nom: "lucas", pos: S_LUCAS, lacet: 15, yeux: "neutre", bouche: "ferme"})}
			{Ombre(t, CLEMENCE, S_OMBRE, -20, {nom: "cl"})}
			{Sol(t, CLEMENCE, S_CLEM_SOL, 0, {nom: "cl", yeux: "peur", bouche: "ligne", ouverts: true})}
		</>)},
	// 41 — minuit
	{t: 56.84, lieu: "salon_nuit", heure: "00:00", r: 1, cam: (d) => {const c = C(S3(0, 7.6, -1.6), S3(0, 7.8, -9.9), 40, 0); c.pos.add(secousse(d, d < 0.4 ? 0.08 : 0)); return c;},
		jeu: () => null},
	// 42 — dans toute la ville, les ombres sont retournées par terre
	{t: 57.58, lieu: "place_nuit", filtre: "nuit", r: 1, cam: (d, k) => glisse(C(V(0, 11, 58), V(0, 2.4, 36), 44, 0), C(V(0, 10, 55), V(0, 2.6, 36), 42, 0), k),
		jeu: (t, d) => (<>{NUIT.map(([te, p], i) => <React.Fragment key={i}>{Echange(t, te as Tenue, p as THREE.Vector3, 0, k01(d, 0.15 + i * 0.3, 0.9 + i * 0.3), "n" + i)}</React.Fragment>)}</>)},
	// 43 — pas celle de Clémence
	{t: 59.91, lieu: "salon_nuit", heure: "00:00", r: 1.3, cam: (d, k) => glisse(face(S_OMBRE, -20, 3.4, 0.2, 0, 38, 3, 0.8), face(S_OMBRE, -20, 2.6, 0.2, 0, 36, 3, 0.8), k),
		jeu: (t) => Ombre(t, CLEMENCE, S_OMBRE, -20, {nom: "cl", ampl: 0.3})},
	// 44 — maman a hésité
	{t: 61.42, lieu: "salon_nuit", heure: "00:01", r: 1.3, cam: (d, k) => glisse(face(P_MAMAN, 0, 3.6, 0.4, 0.4, 40, 3, 1.04, 1.0), face(P_MAMAN, 0, 3.0, 0.4, 0.3, 38, 3, 1.04, 1.0), k),
		jeu: (t) => A(t, MAMAN, {nom: "maman", pos: P_MAMAN, lacet: 0, yeux: "gene", bouche: "vague", regard: Math.sin(t * 2.2) > 0 ? "droite" : "bas", a: ASSIS})},
	// 45 — papa aussi
	{t: 62.51, lieu: "salon_nuit", heure: "00:01", r: 1.3, cam: (d, k) => glisse(face(P_PAPA, 0, 3.6, 0.4, -0.4, 40, 3, 1.1, 1.0), face(P_PAPA, 0, 3.0, 0.4, -0.3, 38, 3, 1.1, 1.0), k),
		jeu: (t) => A(t, PAPA, {nom: "papa", pos: P_PAPA, lacet: 0, yeux: "gene", bouche: "vague", regard: "bas", a: ASSIS})},
	// 46 — ils regardaient la vidéo des brocolis (par-dessus leurs têtes)
	{t: 63.33, lieu: "salon_nuit", heure: "00:02", r: 1, cam: (d, k) => glisse(C(S3(-4, 7.6, -8.8), S3(-4, 3.4, -4.0), 46, 1), C(S3(-4, 7.0, -8.6), S3(-4, 3.4, -4.0), 42, 1), k),
		jeu: (t) => (<>
			{A(t, MAMAN, {nom: "maman", pos: P_MAMAN, lacet: 10, yeux: "amoureux", bouche: "sourire", a: {...ASSIS, cou: [18, 0, 0]}})}
			{A(t, PAPA, {nom: "papa", pos: P_PAPA, lacet: -10, yeux: "amoureux", bouche: "sourire", a: {...ASSIS, brasG: [62, 8], cou: [18, 0, 0]}})}
			<Telephone pos={SA(-3.9, -4.3, 3.7)} rot={[55, 180, 0]} mode="video" s={1.35} />
		</>)},
	// 47 — par terre, la vraie Clémence a écrit avec son doigt
	{t: 65.19, lieu: "salon_nuit", heure: "00:03", r: 1, cam: (d, k) => {const h = TETE_SOL(S_CLEM_SOL); return glisse(C(h.clone().add(V(-1.9, 10.0, 3.8)), h.clone().add(V(-1.9, 0, 1.2)), 48, 1), C(h.clone().add(V(-1.9, 9.2, 3.5)), h.clone().add(V(-1.9, 0, 1.1)), 46, 1), k);},
		jeu: (t, d) => (<>
			{Sol(t, CLEMENCE, S_CLEM_SOL, 0, {nom: "cl", yeux: "pleure", bouche: "triste", ouverts: true, a: {brasD: [0, 62 + Math.sin(t * 6) * 6], brasG: [0, 20]}})}
			<mesh position={ECRIT_POS.toArray()} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[2.2, 0.96]} />
				<meshBasicMaterial map={ecriture(Math.min(5, 1 + Math.floor(d / 0.6)))} transparent depthWrite={false} /></mesh>
		</>)},
	// 48 — mon prénom
	{t: 68.0, lieu: "salon_nuit", heure: "00:03", r: 1, cam: (d, k) => {const c = ECRIT_POS.clone().setY(0); return glisse(C(c.clone().add(V(0, 6.0, 2.0)), c, 40, 1), C(c.clone().add(V(0, 5.4, 1.8)), c, 38, 1), k);},
		jeu: (t) => (<>
			<mesh position={ECRIT_POS.toArray()} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[2.2, 0.96]} />
				<meshBasicMaterial map={ecriture(5)} transparent depthWrite={false} /></mesh>
			{Sol(t, CLEMENCE, S_CLEM_SOL, 0, {nom: "cl", yeux: "pleure", bouche: "triste", ouverts: true, a: {brasD: [0, 62], brasG: [0, 20]}})}
		</>)},
	// 49 — l'ombre m'a pris la main
	{t: 69.0, lieu: "salon_nuit", heure: "00:04", r: 1, cam: () => {const m = S_LUCAS.clone().lerp(gauche(S_LUCAS, 0, 3.2), 0.5); return C(m.clone().add(V(0, 3.6, 13.8)), m.clone().add(V(0, 2.4, 0)), 42, 2);},
		jeu: (t) => (<>
			{A(t, LUCAS, {nom: "lucas", pos: S_LUCAS, lacet: 0, yeux: "surpris", bouche: "o", ouverts: true, a: {brasG: [4, 10]}})}
			{Ombre(t, CLEMENCE, gauche(S_LUCAS, 0, 3.2), 0, {nom: "cl", a: {brasD: [4, 12]}})}
		</>)},
	// 50 — elle était froide
	{t: 70.04, lieu: "salon_nuit", heure: "00:04", r: 1.3, cam: (d, k) => glisse(face(S_LUCAS, 0, 3.4, 0.2, 0.6, 40, 3), face(S_LUCAS, 0, 2.9, 0.2, 0.5, 38, 3), k),
		jeu: (t) => (<>
			{A(t, LUCAS, {nom: "lucas", pos: S_LUCAS, lacet: 0, yeux: "peur", bouche: "dents", ouverts: true, ampl: 1.8, a: {brasG: [4, 10]}})}
			<Givre pos={gauche(S_LUCAS, 0, 1.2).add(V(0, 3.9, 0.7))} t={t} />
		</>)},
	// 51 — elle a dit
	{t: 70.94, lieu: "salon_nuit", heure: "00:04", r: 1.3, cam: (d, k) => glisse(face(gauche(S_LUCAS, 0, 3.0), 0, 3.4, 0.3, 0, 38, 3, 0.8), face(gauche(S_LUCAS, 0, 3.0), 0, 2.8, 0.3, 0, 36, 3, 0.8), k),
		jeu: (t) => Ombre(t, CLEMENCE, gauche(S_LUCAS, 0, 3.0), -15, {nom: "cl", regard: "droite"})},
	// 52 — « Eux, ils ont hésité. »
	{t: 71.77, lieu: "salon_nuit", heure: "00:04", r: 1.3, cam: (d, k) => glisse(face(gauche(S_LUCAS, 0, 3.0), -15, 2.8, 0.2, 0, 36, 4, 0.8), face(gauche(S_LUCAS, 0, 3.0), -15, 2.3, 0.2, 0, 34, 4, 0.8), k),
		jeu: (t) => Ombre(t, CLEMENCE, gauche(S_LUCAS, 0, 3.0), -15, {nom: "cl", energie: energie("ombre", t)})},
	// 53 — « Il reste toi. »
	{t: 73.97, lieu: "salon_nuit", heure: "00:04", r: 1.3, cam: (d, k) => glisse(face(S_LUCAS, 10, 3.0, 0.2, 0.4, 38, 4), face(S_LUCAS, 10, 2.5, 0.2, 0.3, 36, 4), k),
		jeu: (t) => (<>
			{A(t, LUCAS, {nom: "lucas", pos: S_LUCAS, lacet: 10, yeux: "peur", bouche: "ligne", ouverts: true})}
			{Ombre(t, CLEMENCE, gauche(S_LUCAS, 0, 3.0), -15, {nom: "cl", energie: energie("ombre", t)})}
		</>)},
	// 54 — « Choisis. »
	{t: 75.6, lieu: "salon_nuit", heure: "00:05", r: 1.3, cam: (d, k) => glisse(face(gauche(S_LUCAS, 0, 3.0), -15, 2.6, 0.2, 0, 34, 4, 0.8), face(gauche(S_LUCAS, 0, 3.0), -15, 1.9, 0.1, 0, 32, 4, 0.8), k),
		jeu: (t) => Ombre(t, CLEMENCE, gauche(S_LUCAS, 0, 3.0), -15, {nom: "cl", energie: energie("ombre", t), ampl: 0.4})},
	// 55 — une seule pourrait être ma sœur demain matin
	{t: 77.01, lieu: "salon_nuit", heure: "00:05", r: 1, cam: (d, k) => glisse(C(S3(0, 11.6, 20.4), S3(0, 1.8, 3.0), 48, 1), C(S3(0, 10.8, 19.2), S3(0, 2.0, 3.0), 46, 1), k),
		jeu: (t) => (<>
			{A(t, LUCAS, {nom: "lucas", pos: SA(0, 1.6), lacet: 0, yeux: "triste", bouche: "ligne"})}
			{Sol(t, CLEMENCE, SA(-3.6, 6.6), 0, {nom: "cl", yeux: "pleure", bouche: "triste", ouverts: true, a: {brasD: [0, 25], brasG: [0, 25]}})}
			{Ombre(t, CLEMENCE, SA(3.6, 2.6), -15, {nom: "cl", bouche: "sourire"})}
		</>)},
	// 56 — A, la vraie. Celle qui pleure…
	{t: 78.95, lieu: "salon_nuit", heure: "00:05", r: 1, cam: (d, k) => {const h = TETE_SOL(SA(-3.6, 6.6)); return glisse(C(h.clone().add(V(0, 7.6, 3.2)), h.clone().add(V(0, 0, 1.6)), 42, 1), C(h.clone().add(V(0, 6.8, 2.9)), h.clone().add(V(0, 0, 1.5)), 40, 1), k);},
		jeu: (t) => (<>
			{Sol(t, CLEMENCE, SA(-3.6, 6.6), 0, {nom: "cl", yeux: "pleure", bouche: "triste", ouverts: true, a: {brasD: [0, 25], brasG: [0, 25]}})}
			<Plaque pos={SA(-3.6, 1.7, 0.06).toArray() as [number, number, number]} rot={[-90, 0, 0]} l={1.3} h={1.3} tex={affiche(["A"], "#ff8fb1", "#ffffff", 300, 300)} cle="choixA" ep={0.06} />
		</>)},
	// 57 — qui triche au Uno, et qui me pince
	{t: 80.8, lieu: "salon_nuit", heure: "00:05", r: 1, cam: (d, k) => {const c = SA(-3.0, 3.0); return glisse(C(c.clone().add(V(1.6, 5.4, 3.4)), c.clone().add(V(0.4, 0, 0)), 42, 1), C(c.clone().add(V(1.4, 5.0, 3.0)), c.clone().add(V(0.4, 0, 0)), 40, 1), k);},
		jeu: (t) => (<>
			{Sol(t, CLEMENCE, SA(-3.6, 6.6), 0, {nom: "cl", yeux: "malin", bouche: "malin", a: {brasD: [0, 25], brasG: [0, 25]}})}
			<Cartes pos={SA(-1.6, 2.4)} />
		</>)},
	// 58 — B, l'ombre. Parfaite.
	{t: 82.58, lieu: "salon_nuit", heure: "00:05", r: 1.3, cam: (d, k) => glisse(face(SA(3.6, 2.6), -15, 4.4, 0.8, 0, 44, 2, 0.8, 0.0), face(SA(3.6, 2.6), -15, 3.8, 0.7, 0, 42, 2, 0.8, 0.0), k),
		jeu: (t) => (<>
			{Ombre(t, CLEMENCE, SA(3.6, 2.6), -15, {nom: "cl", bouche: "grand_sourire"})}
			<Plaque pos={tete(SA(3.6, 2.6), 0.8).add(V(0, 1.7, 0)).toArray() as [number, number, number]} rot={[0, -15, 0]} l={1.2} h={1.2} tex={affiche(["B"], "#2a2833", "#ffffff", 300, 300)} cle="choixB" ep={0.06} />
		</>)},
	// 59 — pour toujours
	{t: 83.62, lieu: "salon_nuit", heure: "00:05", r: 1.3, cam: (d, k) => glisse(face(SA(3.6, 2.6), -15, 2.6, 0.2, 0, 36, 4, 0.8), face(SA(3.6, 2.6), -15, 2.0, 0.1, 0, 34, 4, 0.8), k),
		jeu: (t) => Ombre(t, CLEMENCE, SA(3.6, 2.6), -15, {nom: "cl", bouche: "grand_sourire", ampl: 0.3})},
	// 60 — toi, tu choisis laquelle ?
	{t: 85.63, lieu: "salon_nuit", heure: "00:06", r: 1, cam: (d, k) => glisse(C(S3(0, 11.0, 20.0), S3(0, 2.0, 3.4), 48, 1), C(S3(0, 10.4, 18.6), S3(0, 2.2, 3.4), 46, 1), k),
		jeu: (t) => (<>
			{A(t, LUCAS, {nom: "lucas", pos: SA(0, 0.4), lacet: 0, yeux: "triste", bouche: "ligne", energie: energie("lucas", t)})}
			{Sol(t, CLEMENCE, SA(-3.6, 6.6), 0, {nom: "cl", yeux: "pleure", bouche: "triste", ouverts: true, a: {brasD: [0, 25], brasG: [0, 25]}})}
			{Ombre(t, CLEMENCE, SA(3.6, 2.6), -15, {nom: "cl", bouche: "sourire"})}
			<Plaque pos={SA(-3.6, 1.5, 0.06).toArray() as [number, number, number]} rot={[-90, 0, 0]} l={1.6} h={1.6} tex={affiche(["A"], "#ff8fb1", "#ffffff", 300, 300)} cle="choixA" ep={0.06} />
			<Plaque pos={tete(SA(3.6, 2.6), 0.8).add(V(0, 1.7, 0)).toArray() as [number, number, number]} rot={[0, -15, 0]} l={1.3} h={1.3} tex={affiche(["B"], "#2a2833", "#ffffff", 300, 300)} cle="choixB" ep={0.06} />
		</>)},
];

const planA = (t: number) => {
	let i = 0;
	for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j;
	const fin = i + 1 < PLANS.length ? PLANS[i + 1].t : FIN_RECIT;
	return {i, k: k01(t, PLANS[i].t, fin), d: t - PLANS[i].t};
};

// ---------------------------------------------------------------- scène
const Decor: React.FC<{lieu: Lieu; heure?: string; tableau?: string[]}> = ({lieu, heure, tableau = ["LUNDI", "7 × 8 = ?"]}) => {
	if (lieu === "place" || lieu === "place_nuit") return <Place />;
	if (lieu === "chambre") return <Chambre />;
	if (lieu === "classe") return (<><Classe />
		<mesh position={[CLASSE[0], 5.5, 11]} rotation={[0, Math.PI, 0]} material={matT("pp-classe", papierPeint("#f4e2b8", "#efd9a6"), 0.95)}><planeGeometry args={[26, 11]} /></mesh>
		<Plaque pos={[CLASSE[0], 6.2, -10.6]} l={11.2} h={4.4} tex={affiche(tableau, "#2f5d46", "#f4f4ea", 1100, 420, false)} cle={`tab-${tableau.join("|")}`} ep={0.1} /></>);
	return <Salon nuit={lieu === "salon_nuit"} heure={heure} />;
};
const CENTRES: Record<Lieu, [number, number, number]> = {place: [0, 0, -4], place_nuit: [0, 0, 20], chambre: CHAMBRE, classe: CLASSE, salon: SALON, salon_nuit: SALON};

const Scene: React.FC<{t: number}> = ({t}) => {
	const pret = usePret();
	const tt = Math.min(t, FIN_RECIT - 0.01);
	const {i, k, d} = planA(tt);
	const plan = PLANS[i];
	const brut = plan.cam(d, k, tt), r = plan.r ?? 1.6;
	const cam: Cam = {...brut, pos: brut.cible.clone().add(brut.pos.clone().sub(brut.cible).multiplyScalar(r)), fov: brut.fov + 4};
	const nuitPlace = plan.lieu === "place_nuit", nuitSalon = plan.lieu === "salon_nuit";
	razActeurs();
	return (
		<>
			<Ciel />
			<Lumieres cible={CENTRES[plan.lieu]} force={nuitPlace ? 0.6 : nuitSalon ? 0.78 : 1} />
			{nuitPlace && <ambientLight color="#6a7ad8" intensity={0.5} />}
			{nuitSalon && <ambientLight color="#ffd9a8" intensity={0.25} />}
			<Camera c={cam} />
			<Decor lieu={plan.lieu} heure={plan.heure} tableau={plan.tableau} />
			{pret && plan.jeu(tt, d, k)}
			<EffectComposer multisampling={0}>
				<N8AO aoRadius={1.6} intensity={2.2} distanceFalloff={0.6} quality="high" />
				<DepthOfField target={cam.cible} focalLength={0.05} bokehScale={cam.flou ?? 0} />
				<SMAA />
				<Vignette offset={0.35} darkness={nuitSalon || nuitPlace ? 0.5 : 0.35} />
			</EffectComposer>
		</>
	);
};

// ---------------------------------------------------------------- habillage
const EMOTION = 59.9;   // à partir d'ici, sous-titres blancs (passage d'émotion)
const COULEURS_MOTS: Record<string, string> = {ombre: "#b9b0e8", lombre: "#b9b0e8", ombres: "#b9b0e8", minuit: "#ffd93b", plat: "#ff9f5a", plate: "#ff9f5a",
	collé: "#ff9f5a", collée: "#ff9f5a", parfaite: "#ffd93b", cœur: "#ff6b8a", brocolis: "#7fdc6a", merci: "#9fe0ff"};
type Mot = {mot: string; debut: number; fin: number};
const norme = (s: string) => s.toLowerCase().replace(/[^a-zà-ÿœ0-9]/g, "");
const SousTitres: React.FC<{f: number}> = ({f}) => {
	const {fps} = useVideoConfig();
	const t = f / fps;
	const mots = props.mots as Mot[];
	let m: Mot | null = null;
	for (const x of mots) if (t >= x.debut - 0.03) m = x; else break;
	if (!m || t > m.fin + 0.6 || t > FIN_RECIT) return null;
	const depuis = Math.round((t - m.debut) * fps);
	const s = interpolate(spring({frame: depuis, fps, config: {damping: 12, stiffness: 260, mass: 0.5}}), [0, 1], [0.75, 1]);
	const c = t < EMOTION ? COULEURS_MOTS[norme(m.mot)] : undefined;
	return (
		<AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: 1180}}>
			<div style={{transform: `scale(${s})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 98, lineHeight: 1, color: c ?? "#ffffff",
				WebkitTextStroke: "14px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", textAlign: "center", maxWidth: 1000}}>{m.mot}</div>
		</AbsoluteFill>
	);
};
const Carton: React.FC<{t: number}> = ({t}) => {
	const {fps} = useVideoConfig();
	if (t < FIN_RECIT) return null;
	const pop = spring({frame: Math.round((t - FIN_RECIT) * fps), fps, config: {damping: 11, stiffness: 200, mass: 0.6}});
	return (
		<AbsoluteFill style={{justifyContent: "center", alignItems: "center", backgroundColor: "rgba(12,10,16,0.72)"}}>
			<div style={{transform: `scale(${interpolate(pop, [0, 1], [0.6, 1])})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 124, lineHeight: 1.12, color: "#ffffff",
				WebkitTextStroke: "14px #0d0d10", paintOrder: "stroke fill", textAlign: "center", maxWidth: 960, textShadow: "0 8px 0 rgba(0,0,0,0.4)"}}>
				TU CHOISIS <span style={{color: "#ffd93b"}}>LAQUELLE</span> ?
			</div>
			<div style={{position: "absolute", bottom: 330, fontFamily: "Outfit", fontWeight: 900, fontSize: 66, color: "#ffffff", WebkitTextStroke: "10px #0d0d10", paintOrder: "stroke fill",
				opacity: interpolate(t - FIN_RECIT, [0.5, 0.9], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"})}}>
				<span style={{color: "#ff8fb1"}}>A : LA VRAIE</span> · <span style={{color: "#b9b0e8"}}>B : L'OMBRE</span>
			</div>
		</AbsoluteFill>
	);
};

const POPS = [22.11, 22.72, 22.9, 23.1, 40.95];
/** Musique coupée sur « Pas celle de Clémence », puis reprise basse. */
const volumeMusique = (f: number) => {
	const t = f / 30;
	if (t >= 59.85 && t < 60.95) return 0;
	if (t >= 60.95) return interpolate(t, [60.95, 62.3], [0, 0.8], {extrapolateRight: "clamp"});
	return 1;
};

export const OmbreP1: React.FC = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = f / fps;
	const {i} = planA(Math.min(t, FIN_RECIT - 0.01));
	const filtre = t < FIN_RECIT ? PLANS[i].filtre : undefined;
	return (
		<AbsoluteFill style={{backgroundColor: "#8fd0fb"}}>
			<AbsoluteFill style={{filter: t >= FIN_RECIT ? "blur(6px)" : "none"}}>
				<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>
					<Scene t={t} />
				</ThreeCanvas>
			</AbsoluteFill>
			{filtre === "nuit" && <AbsoluteFill style={{background: "rgba(40,50,140,0.38)", mixBlendMode: "multiply"}} />}
			<SousTitres f={f} />
			<Carton t={t} />
			<Audio src={staticFile(`ep/${SLUG}/voice.mp3`)} />
			<Audio src={staticFile(`ep/${SLUG}/musique.mp3`)} volume={volumeMusique} />
			{POPS.map((p, j) => <Sequence key={j} from={Math.round(p * fps)} durationInFrames={20}><Audio src={staticFile("sfx/pop.wav")} volume={0.4} /></Sequence>)}
			<Sequence from={Math.round(35.4 * fps)} durationInFrames={30}><Audio src={staticFile("sfx/whoosh.wav")} volume={0.45} /></Sequence>
			<Sequence from={Math.round(56.84 * fps)} durationInFrames={40}><Audio src={staticFile("sfx/ding.wav")} volume={0.5} /></Sequence>
			<Sequence from={Math.round(57.9 * fps)} durationInFrames={30}><Audio src={staticFile("sfx/whoosh.wav")} volume={0.4} /></Sequence>
		</AbsoluteFill>
	);
};

export const N_APERCUS_O1 = PLANS.length;
export const ApercuO1: React.FC = () => {
	const f = useCurrentFrame();
	const j = Math.min(f, PLANS.length - 1);
	const fin = j + 1 < PLANS.length ? PLANS[j + 1].t : FIN_RECIT;
	const t = (PLANS[j].t + fin) / 2;
	const filtre = PLANS[j].filtre;
	return (
		<AbsoluteFill style={{backgroundColor: "#8fd0fb"}}>
			<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>
				<Scene t={t} />
			</ThreeCanvas>
			{filtre === "nuit" && <AbsoluteFill style={{background: "rgba(40,50,140,0.38)", mixBlendMode: "multiply"}} />}
			<div style={{position: "absolute", top: 40, left: 40, fontSize: 70, fontFamily: "Outfit", fontWeight: 900, color: "#fff", WebkitTextStroke: "8px #000", paintOrder: "stroke fill"}}>{j}</div>
		</AbsoluteFill>
	);
};
